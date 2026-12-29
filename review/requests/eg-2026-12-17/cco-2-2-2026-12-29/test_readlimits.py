"""Checks that readlimits.EXCLUDES keeps every synthetic restricted path out of git's results, at any depth.

Run: python -I test_readlimits.py  (uses a temporary repository with synthetic files only)
"""
import subprocess, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import readlimits  # noqa: E402

PREFIXES = ["", "review/snapshots/BLD-2026-01-01-001/", "review/proposals/p/"]
RESTRICTED = ["harness/a.mjs", "harness/UI-CONTRACT.md", "tools/run-witnesses.mjs", "tools/lib/a.mjs",
              "tools/oracle/a.py", "aids/a.py", "judge.md", "judge-m4/a.json", "m7/ci-1/a.log", "m7/ci-file.log",
              "m8/ci-2/a.log", "m8/ci-file.log"]
ALLOWED = ["tools/review_mailbox.py", "m8/mutants/a.log", "m8/r19-ci/a.log", "proposals/x.md"]

class ReadLimitsTest(unittest.TestCase):
    def test_excludes_at_every_depth(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            subprocess.run(["git", "init", "-q", d], check=True)
            subprocess.run(["git", "-C", d, "config", "core.autocrlf", "false"], check=True)
            paths = [p + r for p in PREFIXES for r in RESTRICTED + ALLOWED]
            for rel in paths:
                f = root / rel
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_text("cco:ont00000001\n", encoding="utf-8")
            subprocess.run(["git", "-C", d, "add", "-A"], check=True)
            subprocess.run(["git", "-C", d, "-c", "user.name=t", "-c", "user.email=t@example.invalid",
                            "commit", "-q", "-m", "t"], check=True)
            out = subprocess.run(["git", "-C", d, "grep", "-l", "cco:ont", "HEAD", "--", ".", *readlimits.EXCLUDES],
                                 capture_output=True, text=True).stdout.split()
            found = sorted(x.split(":", 1)[1] for x in out)
            self.assertEqual(found, sorted(p + r for p in PREFIXES for r in ALLOWED))

if __name__ == "__main__":
    unittest.main()
