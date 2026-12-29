"""Tests for tools/review_data_check.py. Run: python -B -m unittest tools.test_review_data_check"""

import contextlib
import hashlib
import io
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import review_data_check as dc  # noqa: E402

MARKER = "C:\\Users\\someone\\private.txt"


class Repo:
    def __init__(self, root: Path):
        self.root = root
        subprocess.run(["git", "init", "-q", str(root)], check=True)

    def write(self, rel: str, data: str | bytes, add: bool = True):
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

    def run_main(self, *args):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = dc.main(["--repo", str(self.repo.root), *args])
        return code, out.getvalue()

    def test_clean_files_pass(self):
        self.repo.write("review/proposals/p/spec.md", "Runs were made in a scratch folder outside the repository.\n")
        self.assertEqual(self.run_main()[0], 0)

    def test_private_paths_fail(self):
        for i, text in enumerate([MARKER, "C:/Users/x/y", "C:\\\\Users\\\\x", "/home/x/y", "/Users/x", "a\\AppData\\b",
                                  "file:///C:/work/x", "OneDrive/Documents"]):
            self.repo.write(f"review/f{i}.md", f"see {text}\n")
        failed, screened, _ = dc.check(self.repo.root)
        self.assertEqual(screened, 8)
        self.assertEqual(len(failed), 8)

    def test_output_names_the_file_never_the_text(self):
        self.repo.write("review/a.md", f"path {MARKER}\n")
        code, out = self.run_main()
        self.assertEqual(code, 1)
        self.assertIn("private-path  review/a.md", out)
        self.assertNotIn("someone", out)
        self.assertNotIn("Users", out)

    def test_urls_and_environment_variables_pass(self):
        self.repo.write("review/a.md", "https://github.com/x/y and $env:LOCALAPPDATA\\sdd-review-trigger and "
                        "%LOCALAPPDATA%\\Programs and $env:USERPROFILE\\.vscode\n")
        self.assertEqual(self.run_main()[0], 0)

    def test_only_review_is_screened(self):
        self.repo.write("tools/x.py", f"# {MARKER}\n")
        self.assertEqual(dc.check(self.repo.root)[0], [])

    def test_untracked_files_need_the_flag(self):
        self.repo.write("review/new.md", f"{MARKER}\n", add=False)
        self.assertEqual(dc.check(self.repo.root)[0], [])
        self.assertEqual(dc.check(self.repo.root, untracked=True)[0], ["review/new.md"])

    def test_restricted_paths_are_not_read(self):
        for rel in ["review/proposals/p/judge-m4/a.json", "review/judge.md", "review/proposals/p/aids/a.py",
                    "review/proposals/p/m7/ci-1/a.log", "review/proposals/p/m8/ci-2/a.log"]:
            self.repo.write(rel, f"{MARKER}\n")
            self.assertTrue(dc.restricted(rel), rel)
        self.assertFalse(dc.restricted("review/proposals/p/m8/mutants/a.log"))
        self.assertFalse(dc.restricted("review/proposals/p/m8/r19-ci/a.log"))
        self.assertEqual(dc.check(self.repo.root), ([], 0, 0))

    def test_binary_files_are_skipped(self):
        self.repo.write("review/a.bin", b"\0" + MARKER.encode())
        self.assertEqual(dc.check(self.repo.root)[0], [])

    def test_legacy_file_passes_only_while_unchanged(self):
        p = self.repo.write("review/old.log", f"{MARKER}\n")
        digest = hashlib.sha256(p.read_bytes()).hexdigest()
        self.repo.write("tools/review_data_legacy.json", json.dumps({"files": {"review/old.log": digest}}), add=False)
        code, out = self.run_main()
        self.assertEqual(code, 0)
        self.assertIn("1 legacy file(s) unchanged", out)
        p.write_text(f"{MARKER}\nmore\n", encoding="utf-8")
        self.assertEqual(self.run_main()[0], 1)

    def test_malformed_legacy_list_is_a_usage_error(self):
        self.repo.write("tools/review_data_legacy.json", json.dumps({"files": ["review/old.log"]}), add=False)
        self.assertEqual(self.run_main()[0], 2)

    def test_pattern_matches_the_mailbox(self):
        try:
            import review_mailbox
        except ImportError:                 # the mailbox needs PyYAML
            self.skipTest("review_mailbox needs PyYAML")
        self.assertEqual(dc.PRIVATE_PATH_RE.pattern, review_mailbox.PRIVATE_PATH_RE.pattern)
        self.assertEqual(dc.PRIVATE_PATH_RE.flags, review_mailbox.PRIVATE_PATH_RE.flags)


if __name__ == "__main__":
    unittest.main()
