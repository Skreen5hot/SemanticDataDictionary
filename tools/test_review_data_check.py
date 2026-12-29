"""Tests for tools/review_data_check.py. Run: python -B -m unittest tools.test_review_data_check

Every repository here is a temporary one with synthetic files. Restricted names occur only as synthetic paths in
those repositories, never as the project's own.
"""

import contextlib
import hashlib
import io
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import review_data_check as dc  # noqa: E402

MARKER = "C:\\Users\\someone\\private.txt"
RESTRICTED = [
    "review/proposals/p/judge-m4/a.json",
    "review/judge.md",
    "review/proposals/p/aids/a.py",
    "review/proposals/p/m7/ci-1/a.log",
    "review/proposals/p/m8/ci-2/a.log",
    "review/snapshots/BLD-2026-01-01-001/harness/a.mjs",
    "review/snapshots/BLD-2026-01-01-001/tools/lib/a.mjs",
    "review/snapshots/BLD-2026-01-01-001/tools/oracle/a.py",
    "review/snapshots/BLD-2026-01-01-001/tools/run-witnesses.mjs",
]
UI_CONTRACT = "review/snapshots/BLD-2026-01-01-001/harness/UI-CONTRACT.md"
# The contract's name beneath a folder that section 2 restricts on its own account.
CONTRACT_UNDER_RESTRICTED = [
    "review/proposals/p/judge-m4/harness/UI-CONTRACT.md",
    "review/snapshots/BLD-2026-01-01-001/aids/harness/UI-CONTRACT.md",
    "review/proposals/p/m8/ci-3/harness/UI-CONTRACT.md",
    "review/snapshots/BLD-2026-01-01-001/tools/lib/harness/UI-CONTRACT.md",
    "review/proposals/example/harness/nested/harness/UI-CONTRACT.md",
    "review/snapshots/BLD-2026-01-01-001/harness/harness/UI-CONTRACT.md",
]


class Repo:
    def __init__(self, root: Path):
        self.root = root
        subprocess.run(["git", "init", "-q", str(root)], check=True)
        subprocess.run(["git", "-C", str(root), "config", "core.autocrlf", "false"], check=True)

    def write(self, rel: str, data, add: bool = True):
        p = self.root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data.encode("utf-8") if isinstance(data, str) else data)
        if add:
            subprocess.run(["git", "-C", str(self.root), "add", "--", rel], check=True)
        return p


class ReviewDataCheckTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.repo = Repo(Path(self._tmp.name))

    def tearDown(self):
        self._tmp.cleanup()

    def failed(self, **kw):
        return dc.check(self.repo.root, **kw)["failed"]

    def run_main(self, *args):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = dc.main(["--repo", str(self.repo.root), *args])
        return code, out.getvalue()

    # --- the pattern -------------------------------------------------------------------------------------------

    def test_clean_files_pass(self):
        self.repo.write("review/proposals/p/spec.md", "Runs were made in a scratch folder outside the repository.\n")
        self.assertEqual(self.run_main()[0], 0)

    def test_private_paths_fail(self):
        texts = [MARKER, "C:/Users/x/y", "C:\\\\Users\\\\x", "/home/x/y", "/Users/x", "a\\AppData\\b",
                 "file:///C:/work/x", "OneDrive/Documents"]
        for i, text in enumerate(texts):
            self.repo.write(f"review/f{i}.md", f"see {text}\n")
        r = dc.check(self.repo.root)
        self.assertEqual(r["screened"], len(texts))
        self.assertEqual(len(r["failed"]), len(texts))

    def test_output_names_the_file_never_the_text(self):
        self.repo.write("review/a.md", f"path {MARKER}\n")
        code, out = self.run_main()
        self.assertEqual(code, 1)
        self.assertIn("private-path  review/a.md  (index)", out)
        self.assertNotIn("someone", out)
        self.assertNotIn("Users", out)

    def test_urls_and_environment_variables_pass(self):
        self.repo.write("review/a.md", "https://github.com/x/y and $env:LOCALAPPDATA\\sdd-review-trigger and "
                        "%LOCALAPPDATA%\\Programs and $env:USERPROFILE\\.vscode\n")
        self.assertEqual(self.run_main()[0], 0)

    def test_a_path_after_an_environment_variable_is_still_found(self):        # RV-03
        text = "word$env:TEMP\\" + "C:\\Users\\someone\\x"
        self.assertTrue(dc.PRIVATE_PATH_RE.search(text))
        self.assertTrue(dc.private_path_in(text))
        self.assertTrue(dc.private_path_in("x%TEMP%\\C:/Users/someone/x"))
        self.assertFalse(dc.private_path_in("word$env:TEMP\\folder"))

    def test_pattern_matches_the_mailbox(self):
        try:
            import review_mailbox
        except ImportError:                 # the mailbox needs PyYAML
            self.skipTest("review_mailbox needs PyYAML")
        self.assertEqual(dc.PRIVATE_PATH_RE.pattern, review_mailbox.PRIVATE_PATH_RE.pattern)
        self.assertEqual(dc.PRIVATE_PATH_RE.flags, review_mailbox.PRIVATE_PATH_RE.flags)

    # --- encodings (RV-04) -------------------------------------------------------------------------------------

    def test_utf16_text_is_screened(self):
        self.repo.write("review/bom.log", b"\xff\xfe" + f"see {MARKER}\r\n".encode("utf-16-le"))
        self.repo.write("review/nobom.log", f"see {MARKER}\r\n".encode("utf-16-le"))
        self.repo.write("review/be.log", b"\xfe\xff" + f"see {MARKER}\n".encode("utf-16-be"))
        self.assertEqual(sorted(p for p, _ in self.failed()), ["review/be.log", "review/bom.log", "review/nobom.log"])

    def test_binary_files_are_reported_not_screened(self):
        self.repo.write("review/a.bin", b"\x89PNG\0\x01\x02" + MARKER.encode())
        r = dc.check(self.repo.root)
        self.assertEqual(r["failed"], [])
        self.assertEqual(r["binary"], [("review/a.bin", "index")])
        self.assertIn("binary, not screened  review/a.bin", self.run_main()[1])

    # --- what is screened (RV-02) ------------------------------------------------------------------------------

    def test_only_review_is_screened(self):
        self.repo.write("tools/x.py", f"# {MARKER}\n")
        self.assertEqual(self.failed(), [])

    def test_staged_bytes_are_screened_when_the_working_copy_is_clean(self):
        p = self.repo.write("review/a.md", f"{MARKER}\n")
        p.write_text("clean now\n", encoding="utf-8")                  # only the working copy changes
        self.assertEqual(self.failed(), [("review/a.md", "index")])

    def test_working_copy_is_screened_when_it_differs_from_the_index(self):
        p = self.repo.write("review/a.md", "clean\n")
        p.write_text(f"{MARKER}\n", encoding="utf-8")
        self.assertEqual(self.failed(), [("review/a.md", "working-tree")])

    def test_staged_file_missing_from_the_working_copy_is_screened(self):
        p = self.repo.write("review/a.md", f"{MARKER}\n")
        p.unlink()
        self.assertEqual(self.failed(), [("review/a.md", "index")])

    def test_untracked_files_need_the_flag(self):
        self.repo.write("review/new.md", f"{MARKER}\n", add=False)
        self.assertEqual(self.failed(), [])
        self.assertEqual(self.failed(untracked=True), [("review/new.md", "untracked")])

    # --- the legacy list ---------------------------------------------------------------------------------------

    def legacy_file(self):
        p = self.repo.write("review/old.log", f"{MARKER}\n")
        digest = hashlib.sha256(p.read_bytes()).hexdigest()
        self.repo.write("tools/review_data_legacy.json", json.dumps({"files": {"review/old.log": digest}}), add=False)
        return p

    def test_legacy_file_passes_only_while_unchanged(self):
        p = self.legacy_file()
        code, out = self.run_main()
        self.assertEqual(code, 0)
        self.assertIn("1 legacy version(s) unchanged", out)
        p.write_text(f"{MARKER}\nmore\n", encoding="utf-8")
        self.assertEqual(self.run_main()[0], 1)

    def test_a_staged_legacy_change_is_not_hidden_by_the_working_copy(self):
        p = self.legacy_file()
        original = p.read_bytes()
        self.repo.write("review/old.log", f"{MARKER}\nchanged\n")            # staged
        p.write_bytes(original)                                         # working copy restored
        self.assertEqual(self.failed(legacy=dc.load_legacy(self.repo.root / dc.DEFAULT_LEGACY)),
                         [("review/old.log", "index")])

    def test_malformed_legacy_list_is_a_usage_error(self):
        self.repo.write("tools/review_data_legacy.json", json.dumps({"files": ["review/old.log"]}), add=False)
        self.assertEqual(self.run_main()[0], 2)

    # --- read limits (RV-01) -----------------------------------------------------------------------------------

    def test_restricted_paths(self):
        for rel in RESTRICTED + CONTRACT_UNDER_RESTRICTED:
            self.assertTrue(dc.restricted(rel), rel)
        for rel in [UI_CONTRACT, "review/proposals/p/m8/mutants/a.log", "review/proposals/p/m8/r19-ci/a.log",
                    "review/snapshots/X/tools/review_mailbox.py", "review/proposals/p/tools/liberal.md"]:
            self.assertFalse(dc.restricted(rel), rel)

    def test_restricted_paths_are_never_listed_or_read(self):
        for rel in RESTRICTED:
            self.repo.write(rel, f"{MARKER}\n")
            if not rel.endswith("run-witnesses.mjs"):        # that restriction names one file
                self.repo.write(rel + ".untracked", f"{MARKER}\n", add=False)
        for rel in CONTRACT_UNDER_RESTRICTED:
            self.repo.write(rel, f"{MARKER}\n")
        self.repo.write(UI_CONTRACT, "contract\n")
        listed = list(dc.index_entries(self.repo.root)) + dc.untracked_files(self.repo.root)
        self.assertEqual(listed, [UI_CONTRACT])
        read = []
        real_read_bytes = Path.read_bytes
        with mock.patch.object(Path, "read_bytes", lambda self: read.append(str(self)) or real_read_bytes(self)):
            r = dc.check(self.repo.root, untracked=True)
        self.assertEqual(r["failed"], [])
        self.assertEqual(r["screened"], 1)
        self.assertFalse([p for p in read if dc.restricted(Path(p).relative_to(self.repo.root).as_posix())])

    def test_rejected_candidates_are_never_read(self):
        """Mocked enumeration offers restricted names; neither their blobs nor their files are read."""
        self.repo.write("review/ok.md", "clean\n")
        ok_blob = dc.index_entries(self.repo.root)["review/ok.md"]
        offered = {rel: "0" * 40 for rel in RESTRICTED + CONTRACT_UNDER_RESTRICTED}
        offered["review/ok.md"] = ok_blob
        requested, read = [], []
        real_read_blobs, real_read_bytes = dc.read_blobs, Path.read_bytes

        def spy_blobs(repo, blobs):
            requested.extend(blobs)
            return real_read_blobs(repo, blobs)

        def spy_bytes(path):
            read.append(Path(path).relative_to(self.repo.root).as_posix())
            return real_read_bytes(path)

        with mock.patch.object(dc, "index_entries", lambda repo: dict(offered)), \
                mock.patch.object(dc, "untracked_files", lambda repo: sorted(offered)), \
                mock.patch.object(dc, "read_blobs", spy_blobs), \
                mock.patch.object(Path, "read_bytes", spy_bytes), \
                mock.patch.object(Path, "is_file", lambda self: True):
            r = dc.check(self.repo.root, untracked=True)
        self.assertEqual(requested, [ok_blob])
        self.assertEqual(read, ["review/ok.md"])
        self.assertEqual(r["screened"], 1)


    def test_every_enumeration_query_keeps_the_contract_bounded(self):
        """Mocked git: both enumerations pass each query with every exclusion the contract query needs."""
        calls = []
        with mock.patch.object(dc, "_git", lambda repo, *args, **kw: calls.append(args) or b""):
            dc.index_entries(self.repo.root)
            dc.untracked_files(self.repo.root)
        contract_calls = [c for c in calls if dc.UI_CONTRACT_PATHSPEC in c]
        self.assertEqual(len(calls), 4)
        self.assertEqual(len(contract_calls), 2)
        self.assertEqual(sum("--others" in c for c in contract_calls), 1)
        for c in contract_calls:
            self.assertIn(dc.NESTED_HARNESS_PATHSPEC, c)
            for spec in dc.EXCLUDE_PATHSPECS:
                if spec != ":(exclude,glob)review/**/harness/**":
                    self.assertIn(spec, c)
        for c in calls:
            if dc.UI_CONTRACT_PATHSPEC not in c:
                self.assertTrue(set(dc.EXCLUDE_PATHSPECS) <= set(c))


if __name__ == "__main__":
    unittest.main()
