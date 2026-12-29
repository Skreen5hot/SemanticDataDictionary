"""Where SDD's material uses the CCO terms that compare.py reports as removed or changed.

Usage: python -I usage.py COMMIT REPORT.json OUT.json   (run from the repository root)

It searches the tree at COMMIT with `git grep`, with section 2's read limits applied at every depth (readlimits.py)
and the pinned ontology inputs set aside. Files that name more than 300 distinct CCO terms list nearly every
permitted term (SHACL shapes, prompts); they are counted, and set aside from the per-term results.
"""
import json, re, subprocess, sys
from collections import defaultdict
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import readlimits  # noqa: E402

CCO = "https://www.commoncoreontologies.org/"
commit, report_path, out = sys.argv[1:4]
commit = subprocess.run(["git", "rev-parse", commit], capture_output=True, text=True, check=True).stdout.strip()
r = json.load(open(report_path, encoding="utf-8"))
grep = subprocess.run(["git", "grep", "-o", "-E", r"cco:ont[0-9]{8}|commoncoreontologies\.org/ont[0-9]{8}", commit, "--",
                       ".", *readlimits.EXCLUDES, *readlimits.NOT_USAGE], capture_output=True, text=True, encoding="utf-8")
if grep.returncode not in (0, 1):
    sys.exit("git grep failed")
per_file = defaultdict(set)
for line in grep.stdout.splitlines():
    _, path, tok = line.split(":", 2)
    per_file[path].add(CCO + re.search(r"ont[0-9]{8}", tok).group(0))
full = sorted(p for p, s in per_file.items() if len(s) > 300)
def area(p):
    parts = p.split("/")
    return "/".join(parts[:3]) if parts[0] == "review" else "/".join(parts[:2])
removed = {x["iri"]: x for x in r["removed"]}
deprecated = {i for i, c in r["changed"].items() if "deprecated" in c["diff"]}
result = {"commit": commit, "report_sha256": None, "files_searched": len(per_file), "full_list_files": len(full),
          "full_list_areas": sorted({area(p) for p in full}), "removed_used": {}, "changed_used": {}}
import hashlib
result["report_sha256"] = hashlib.sha256(open(report_path, "rb").read()).hexdigest()
for iri in sorted(set(removed) | set(r["changed"])):
    files = sorted(p for p, s in per_file.items() if iri in s and p not in set(full))
    if not files: continue
    entry = {"label": (removed.get(iri) or r["changed"][iri])["label"], "files": len(files),
             "areas": sorted({area(p) for p in files})}
    if iri in r["changed"]:
        entry["changes"] = sorted(r["changed"][iri]["diff"])
    result["removed_used" if iri in removed else "changed_used"][iri] = entry
json.dump(result, open(out, "w", encoding="utf-8", newline="\n"), indent=1)
print("commit", commit, "files", len(per_file), "full lists", len(full))
print("removed terms used:", len(result["removed_used"]), "areas", sorted({a for e in result["removed_used"].values() for a in e["areas"]}))
print("changed terms used:", len(result["changed_used"]))
print("deprecated used:", {i[len(CCO):]: e["areas"] for i, e in result["changed_used"].items() if i in deprecated})
