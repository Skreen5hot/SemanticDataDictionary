import json, re, subprocess, sys
from collections import defaultdict
CCO = "https://www.commoncoreontologies.org/"
r = json.load(open(sys.argv[1], encoding="utf-8"))
excl = [':!harness/', ':(exclude,glob)**/judge*', ':(exclude,glob)**/judge*/**', ':(exclude,glob)**/aids/**', ':!tools/lib/',
        ':!tools/oracle/', ':!tools/run-witnesses.mjs', ':(exclude,glob)**/m7/ci-*', ':(exclude,glob)**/m8/ci-*', ':!vendor/', ':!ontology/']
out = subprocess.run(["git", "grep", "-o", "-E", r"cco:ont[0-9]{8}|commoncoreontologies\.org/ont[0-9]{8}", "main", "--", "."] + excl,
                     capture_output=True, text=True, encoding="utf-8").stdout
per_file = defaultdict(set)
for line in out.splitlines():
    _, path, tok = line.split(":", 2)
    per_file[path].add(CCO + re.search(r"ont[0-9]{8}", tok).group(0))
full = {p for p, s in per_file.items() if len(s) > 300}
print("full-list files:", len(full), sorted({p.split('/')[0] + '/' + (p.split('/')[1] if '/' in p else '') for p in full}))
removed = {x["iri"]: x for x in r["removed"]}
changed = r["changed"]
hits = defaultdict(lambda: defaultdict(set))
for p, s in per_file.items():
    if p in full: continue
    for iri in s:
        if iri in removed: hits["removed"][iri].add(p)
        elif iri in changed: hits["changed"][iri].add(p)
def area(p):
    parts = p.split("/"); return "/".join(parts[:3]) if parts[0] in ("review",) else "/".join(parts[:2])
for cat in ("removed", "changed"):
    print(f"\n== {cat} terms used outside full lists: {len(hits[cat])}")
    for iri, ps in sorted(hits[cat].items(), key=lambda kv: -len(kv[1])):
        meta = removed.get(iri) or changed.get(iri)
        diff = "" if cat == "removed" else " ".join(sorted(changed[iri]["diff"]))
        print(f"{iri[len(CCO):]}  {meta['kind'][:6]}  {meta['label']!r:40} {diff:22} files={len(ps)} {sorted({area(p) for p in ps})[:6]}")
