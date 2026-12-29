#!/usr/bin/env python3
"""Screen every file under review/ for private filesystem paths (review/PROTOCOL.md section 3).

The mailbox (tools/review_mailbox.py) screens each message before delivery. This tool screens the rest of
review/: proposals, evidence, requests and snapshots. It reads the files git tracks under review/, and, with
--untracked, the files git would add. Run it before committing anything under review/.

It skips paths the builder may not read (section 2): any path segment that starts with "judge", any "aids"
segment, and "m7/ci-*" or "m8/ci-*". It skips binary files. A file named in the legacy list passes only while its
bytes match the digest recorded there (ARCH-2026-12-29-002). Any change to it brings it back under the screen.

Output names files only. It never repeats the text that matched.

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
# uses $env:LOCALAPPDATA\sdd-review-trigger. They are removed before the screen.
ENV_FOLDER_RE = re.compile(r"\$env:[A-Za-z_]+[\\/]|%[A-Za-z_]+%[\\/]", re.I)

DEFAULT_LEGACY = "tools/review_data_legacy.json"


def restricted(path: str) -> bool:
    """True for a path the builder may not read (PROTOCOL.md section 2)."""
    parts = path.split("/")
    for i, seg in enumerate(parts):
        if seg.lower().startswith("judge") or seg == "aids":
            return True
        if seg in ("m7", "m8") and i + 1 < len(parts) and parts[i + 1].startswith("ci-"):
            return True
    return parts[0] == "harness"


def private_path_in(data: bytes) -> bool:
    if b"\0" in data:
        return False                      # binary: not screened
    text = ENV_FOLDER_RE.sub("", data.decode("utf-8", "replace"))
    return PRIVATE_PATH_RE.search(text) is not None


def git_files(repo: Path, untracked: bool) -> list[str]:
    args = ["git", "-C", str(repo), "ls-files", "-z"]
    if untracked:
        args += ["--cached", "--others", "--exclude-standard"]
    args += ["--", "review/"]
    out = subprocess.run(args, capture_output=True, check=True).stdout
    return sorted({p for p in out.decode("utf-8").split("\0") if p})


def load_legacy(path: Path) -> dict[str, str]:
    if not path.is_file():
        return {}
    data = json.loads(path.read_text(encoding="utf-8"))
    files = data.get("files")
    if not isinstance(files, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in files.items()):
        raise ValueError("legacy list: 'files' must map paths to SHA-256 digests")
    return files


def check(repo: Path, untracked: bool = False, legacy: dict[str, str] | None = None) -> tuple[list[str], int, int]:
    """Return (failed paths, files screened, legacy files passed)."""
    legacy = legacy or {}
    failed, screened, kept = [], 0, 0
    for rel in git_files(repo, untracked):
        if restricted(rel):
            continue
        p = repo / rel
        if not p.is_file():
            continue                      # deleted in the working tree
        data = p.read_bytes()
        if legacy.get(rel) == hashlib.sha256(data).hexdigest():
            kept += 1
            continue
        screened += 1
        if private_path_in(data):
            failed.append(rel)
    return failed, screened, kept


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--untracked", action="store_true", help="also screen files git would add")
    ap.add_argument("--legacy", default=DEFAULT_LEGACY, help=f"legacy list (default {DEFAULT_LEGACY})")
    ap.add_argument("--repo", default=".", help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    repo = Path(a.repo).resolve()
    try:
        legacy = load_legacy(repo / a.legacy)
        failed, screened, kept = check(repo, a.untracked, legacy)
    except (OSError, ValueError, subprocess.CalledProcessError) as e:
        print(f"error: {type(e).__name__}", file=sys.stderr)
        return 2
    for rel in failed:
        print(f"private-path  {rel}")
    status = "FAIL" if failed else "ok"
    print(f"{status}: {screened} file(s) screened, {kept} legacy file(s) unchanged, {len(failed)} with a private path")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
