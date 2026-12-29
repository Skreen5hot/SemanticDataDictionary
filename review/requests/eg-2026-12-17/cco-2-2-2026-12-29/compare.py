"""Term-level comparison of two CCO merged files, and the CCO terms SDD material uses. Writes JSON to argv[3]."""
import json, re, subprocess, sys
from collections import defaultdict
from rdflib import Graph, URIRef, BNode
from rdflib.namespace import RDF, RDFS, OWL

CCO = "https://www.commoncoreontologies.org/"
KINDS = [(OWL.Class, "class"), (OWL.ObjectProperty, "object_property"), (OWL.DatatypeProperty, "datatype_property"),
         (OWL.AnnotationProperty, "annotation_property"), (OWL.NamedIndividual, "individual")]

def load(path):
    g = Graph(); g.parse(path, format="turtle"); return g

def summarize(g):
    terms = {}
    for s in set(g.subjects()):
        if not (isinstance(s, URIRef) and str(s).startswith(CCO + "ont")): continue
        types = set(g.objects(s, RDF.type))
        kind = next((k for t, k in KINDS if t in types), None)
        if kind is None: continue
        labels = sorted(str(l) for l in g.objects(s, RDFS.label) if getattr(l, "language", None) in ("en", None))
        sup = sorted(str(o) for o in g.objects(s, RDFS.subClassOf) if isinstance(o, URIRef))
        def sides(p):
            vals = list(g.objects(s, p))
            return {"named": sorted(str(v) for v in vals if isinstance(v, URIRef)), "anonymous": sum(isinstance(v, BNode) for v in vals)}
        dep = any(str(o).lower() == "true" for o in g.objects(s, OWL.deprecated))
        disj = sorted(str(o) for o in g.objects(s, OWL.disjointWith) if isinstance(o, URIRef))
        terms[str(s)] = {"kind": kind, "label": labels[0] if labels else None, "superclasses": sup,
                         "domain": sides(RDFS.domain), "range": sides(RDFS.range), "deprecated": dep, "disjoint": disj}
    return terms

old, new = summarize(load(sys.argv[1])), summarize(load(sys.argv[2]))
removed = sorted(set(old) - set(new)); added = sorted(set(new) - set(old))
changed = {}
for iri in sorted(set(old) & set(new)):
    d = {k: [old[iri][k], new[iri][k]] for k in old[iri] if old[iri][k] != new[iri][k]}
    if d: changed[iri] = d

# CCO terms used by SDD material (main, read-limits respected).
excl = [':!harness/', ':(exclude,glob)**/judge*', ':(exclude,glob)**/judge*/**', ':(exclude,glob)**/aids/**', ':!tools/lib/',
        ':!tools/oracle/', ':!tools/run-witnesses.mjs', ':(exclude,glob)**/m7/ci-*', ':(exclude,glob)**/m8/ci-*', ':!vendor/', ':!ontology/']
out = subprocess.run(["git", "grep", "-o", "-E", r"cco:ont[0-9]{8}|commoncoreontologies\.org/ont[0-9]{8}", "main", "--", "."] + excl,
                     capture_output=True, text=True, encoding="utf-8").stdout
used = defaultdict(set)
for line in out.splitlines():
    _, path, tok = line.split(":", 2)
    num = re.search(r"ont[0-9]{8}", tok).group(0)
    used[CCO + num].add(path)
def area(p):
    parts = p.split("/"); return "/".join(parts[:2]) if parts[0] in ("fixtures", "review", "src", "communications") else parts[0]
report = {"counts_old": {}, "counts_new": {}, "removed": [], "added_by_kind": defaultdict(int), "changed": {}, "used": {}}
for name, t in (("counts_old", old), ("counts_new", new)):
    c = defaultdict(int)
    for v in t.values(): c[v["kind"]] += 1
    report[name] = dict(c)
for iri in removed: report["removed"].append({"iri": iri, "kind": old[iri]["kind"], "label": old[iri]["label"], "used_in": sorted({area(p) for p in used.get(iri, ())})})
for iri in added: report["added_by_kind"][new[iri]["kind"]] += 1
report["changed"] = {iri: {"label": old[iri]["label"], "kind": old[iri]["kind"], "diff": d, "used_in": sorted({area(p) for p in used.get(iri, ())})} for iri, d in changed.items()}
report["used"] = {iri: {"in_old": iri in old, "in_new": iri in new, "areas": sorted({area(p) for p in ps}), "files": len(ps)} for iri, ps in sorted(used.items())}
json.dump(report, open(sys.argv[3], "w", encoding="utf-8"), indent=1, default=list)
print("old", report["counts_old"]); print("new", report["counts_new"])
print("removed", len(removed), "added", len(added), "changed", len(changed), "used", len(used))
print("used & removed:", [i for i in used if i in old and i not in new])
print("used & not in old:", [i for i in used if i not in old])
cats = defaultdict(int)
for iri, d in changed.items():
    for k in d: cats[k] += 1
print("change categories:", dict(cats))
print("used & changed:", sum(1 for i in changed if i in used))
