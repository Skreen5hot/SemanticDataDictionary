#!/usr/bin/env python3
"""Screen every file under review/ for private filesystem paths (review/PROTOCOL.md section 3).

The mailbox (tools/review_mailbox.py) screens each message before delivery. This tool screens the rest of
review/: proposals, evidence, requests and snapshots. Run it before committing anything under review/.

What it screens, for each file under review/:
  - the bytes staged in git's index, which are what the next commit holds;
  - the working-copy bytes, where the file exists and differs from the index;
  - with --untracked, the working-copy bytes of each file git would add.

Paths the builder may not read (section 2) are excluded when git lists the files, so the tool never receives
their names, and again by a second filter before any bytes are read. The protocol's one exception, the UI contract,
is kept, unless a restricted folder lies above it. Each version of a file named in the legacy list passes only while its bytes match the digest recorded there
(ARCH-2026-12-29-002). Text is decoded as UTF-8, or as UTF-16 where it has a byte-order mark or the shape of UTF-16.
Other content holding NUL bytes is counted as binary and is not screened.

Output names files and versions only. It never repeats the text that matched.

Usage:
  python -B tools/review_data_check.py [--untracked] [--legacy FILE]

Exit codes: 0 clean, 1 a file failed, 2 usage error.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

# The same pattern as PRIVATE_PATH_RE in tools/review_mailbox.py (a test checks that they stay equal).
PRIVATE_PATH_RE = re.compile(r"(?<![A-Za-z])[A-Za-z]:[\\/]+\w|[\\/]+Users[\\/]+\w|[\\/]+home[\\/]+\w|OneDrive[\\/]|AppData[\\/]",
                             re.I)
# Environment variables that stand for a folder are generic, not private paths: the protocol's own start command
# uses $env:LOCALAPPDATA\sdd-review-trigger. Each is replaced by a space, so that a path written right after one
# keeps the boundary that the pattern needs (REV-2026-12-29-012, RV-03).
ENV_FOLDER_RE = re.compile(r"\$env:[A-Za-z_]+[\\/]|%[A-Za-z_]+%[\\/]", re.I)

DEFAULT_LEGACY = "tools/review_data_legacy.json"

# Section 2's read limits, as git pathspecs below review/. Each applies at any depth, so a snapshot of a restricted
# file (review/snapshots/<id>/<path>) is excluded too.
_RESTRICTED_GLOBS = (
    "**/harness/**",
    "**/tools/run-witnesses.mjs",
    "**/tools/lib/**",
    "**/tools/oracle/**",
    "**/aids/**",
    "**/judge*",
    "**/judge*/**",
    "**/m7/ci-*",
    "**/m7/ci-*/**",
    "**/m8/ci-*",
    "**/m8/ci-*/**",
)
EXCLUDE_PATHSPECS = tuple(f":(exclude,glob)review/{g}" for g in _RESTRICTED_GLOBS)
# The exception in section 2, listed by a query of its own because the harness exclusion would otherwise remove it.
# That query keeps every other exclusion: the exception permits the contract, not a restricted folder above it.
UI_CONTRACT_PATHSPEC = ":(glob)review/**/harness/UI-CONTRACT.md"
# A harness folder above the contract's own one still restricts it, so the contract query keeps the harness
# exclusion for any path with a folder below a harness folder (REV-2026-12-29-015).
NESTED_HARNESS_PATHSPEC = ":(exclude,glob)review/**/harness/*/**"
_QUERIES = (
    ("review/", *EXCLUDE_PATHSPECS),
    (UI_CONTRACT_PATHSPEC, NESTED_HARNESS_PATHSPEC,
     *(s for s in EXCLUDE_PATHSPECS if s != ":(exclude,glob)review/**/harness/**")),
)


def restricted(path: str) -> bool:
    """True for a path the builder may not read (PROTOCOL.md section 2), at any depth."""
    parts = path.split("/")
    for i, seg in enumerate(parts):
        rest = parts[i + 1:]
        if seg.startswith("judge") or seg == "aids":
            return True
        if seg == "harness" and rest != ["UI-CONTRACT.md"]:
            return True
        if seg == "tools" and rest and (rest[0] in ("lib", "oracle") and len(rest) > 1 or rest == ["run-witnesses.mjs"]):
            return True
        if seg in ("m7", "m8") and rest and rest[0].startswith("ci-"):
            return True
    return False


def decode(data: bytes) -> str | None:
    """The text of a file, or None if it is binary."""
    for bom, enc in ((b"\xef\xbb\xbf", "utf-8"), (b"\xff\xfe", "utf-16-le"), (b"\xfe\xff", "utf-16-be")):
        if data.startswith(bom):
            return data[len(bom):].decode(enc, "replace")
    if b"\0" not in data:
        return data.decode("utf-8", "replace")
    if len(data) >= 4 and len(data) % 2 == 0:
        even, odd = data[0::2], data[1::2]
        if odd.count(0) > 0.9 * len(odd) and even.count(0) < 0.1 * len(even):
            return data.decode("utf-16-le", "replace")
        if even.count(0) > 0.9 * len(even) and odd.count(0) < 0.1 * len(odd):
            return data.decode("utf-16-be", "replace")
    return None


def private_path_in(text: str) -> bool:
    return PRIVATE_PATH_RE.search(ENV_FOLDER_RE.sub(" ", text)) is not None


def _git(repo: Path, *args: str, stdin: bytes | None = None) -> bytes:
    return subprocess.run(["git", "-C", str(repo), *args], input=stdin, capture_output=True, check=True).stdout


def _split(out: bytes) -> list[str]:
    return [p for p in out.decode("utf-8").split("\0") if p]


def index_entries(repo: Path) -> dict[str, str]:
    """path -> blob id for every file staged under review/ that the builder may read."""
    entries = {}
    for spec in _QUERIES:
        for line in _split(_git(repo, "ls-files", "-s", "-z", "--", *spec)):
            meta, path = line.split("\t", 1)
            mode, blob, _stage = meta.split()
            if mode != "160000" and not restricted(path):     # not a submodule; second filter, before any read
                entries[path] = blob
    return entries


def untracked_files(repo: Path) -> list[str]:
    out = []
    for spec in _QUERIES:
        out += _split(_git(repo, "ls-files", "-z", "--others", "--exclude-standard", "--", *spec))
    return sorted({p for p in out if not restricted(p)})       # second filter, before any read


def read_blobs(repo: Path, blobs: list[str]) -> dict[str, bytes]:
    if not blobs:
        return {}
    out = _git(repo, "cat-file", "--batch", stdin=("\n".join(blobs) + "\n").encode())
    result, pos = {}, 0
    for blob in blobs:
        nl = out.index(b"\n", pos)
        _, _, size = out[pos:nl].decode().split()
        start = nl + 1
        result[blob] = out[start:start + int(size)]
        pos = start + int(size) + 1
    return result


def load_legacy(path: Path) -> dict[str, str]:
    if not path.is_file():
        return {}
    data = json.loads(path.read_text(encoding="utf-8"))
    files = data.get("files")
    if not isinstance(files, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in files.items()):
        raise ValueError("legacy list: 'files' must map paths to SHA-256 digests")
    return files


def check(repo: Path, untracked: bool = False, legacy: dict[str, str] | None = None) -> dict:
    """Screen review/. Returns failures as (path, version) pairs and counts."""
    legacy = legacy or {}
    result = {"failed": [], "screened": 0, "legacy": 0, "binary": []}

    def screen(rel: str, version: str, data: bytes):
        if legacy.get(rel) == hashlib.sha256(data).hexdigest():
            result["legacy"] += 1
            return
        text = decode(data)
        if text is None:
            result["binary"].append((rel, version))
            return
        result["screened"] += 1
        if private_path_in(text):
            result["failed"].append((rel, version))

    staged = {rel: blob for rel, blob in index_entries(repo).items() if not restricted(rel)}
    blobs = read_blobs(repo, sorted(set(staged.values())))
    for rel, blob in sorted(staged.items()):
        data = blobs[blob]
        screen(rel, "index", data)
        p = repo / rel
        if p.is_file():
            wt = p.read_bytes()
            if wt != data:
                screen(rel, "working-tree", wt)
    if untracked:
        for rel in untracked_files(repo):
            if not restricted(rel) and rel not in staged and (repo / rel).is_file():
                screen(rel, "untracked", (repo / rel).read_bytes())
    return result


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--untracked", action="store_true", help="also screen files git would add")
    ap.add_argument("--legacy", default=DEFAULT_LEGACY, help=f"legacy list (default {DEFAULT_LEGACY})")
    ap.add_argument("--repo", default=".", help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    repo = Path(a.repo).resolve()
    try:
        legacy = load_legacy(repo / a.legacy)
        r = check(repo, a.untracked, legacy)
    except (OSError, ValueError, subprocess.CalledProcessError) as e:
        print(f"error: {type(e).__name__}", file=sys.stderr)
        return 2
    for rel, version in r["failed"]:
        print(f"private-path  {rel}  ({version})")
    for rel, version in r["binary"]:
        print(f"binary, not screened  {rel}  ({version})")
    status = "FAIL" if r["failed"] else "ok"
    print(f"{status}: {r['screened']} version(s) screened, {r['legacy']} legacy version(s) unchanged, "
          f"{len(r['binary'])} binary, {len(r['failed'])} with a private path")
    return 1 if r["failed"] else 0


if __name__ == "__main__":
    sys.exit(main())
