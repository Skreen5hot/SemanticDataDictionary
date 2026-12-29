"""Term-level comparison of two CCO merged files.

Usage: python -I compare.py OLD.ttl NEW.ttl OUT.json

For each term in CCO's namespace, by OWL type, it compares: one English label, named direct superclasses, named
rdfs:domain and rdfs:range and the number of anonymous ones, owl:deprecated, and named owl:disjointWith. It does not
compare other axioms, the content of anonymous class expressions, or other annotations (graphdiff.py compares whole
graphs). The report records both files' SHA-256, counts by kind, removed and added terms, changed terms, how each
named domain or range changed, and the domain-and-range aggregates of CCO's object properties.
"""
import hashlib, json, sys
from collections import Counter, defaultdict
from rdflib import Graph, URIRef, BNode
from rdflib.namespace import RDF, RDFS, OWL

CCO = "https://www.commoncoreontologies.org/"
KINDS = [(OWL.Class, "class"), (OWL.ObjectProperty, "object_property"), (OWL.DatatypeProperty, "datatype_property"),
         (OWL.AnnotationProperty, "annotation_property"), (OWL.NamedIndividual, "individual")]

def summarize(path):
    g = Graph(); g.parse(path, format="turtle")
    terms = {}
    for s in set(g.subjects()):
        if not (isinstance(s, URIRef) and str(s).startswith(CCO + "ont")):
            continue
        types = set(g.objects(s, RDF.type))
        kind = next((k for t, k in KINDS if t in types), None)
        if kind is None:
            continue
        labels = sorted(str(l) for l in g.objects(s, RDFS.label) if getattr(l, "language", None) in ("en", None))
        def sides(p):
            vals = list(g.objects(s, p))
            return {"named": sorted(str(v) for v in vals if isinstance(v, URIRef)),
                    "anonymous": sum(isinstance(v, BNode) for v in vals)}
        terms[str(s)] = {"kind": kind, "label": labels[0] if labels else None,
                         "superclasses": sorted(str(o) for o in g.objects(s, RDFS.subClassOf) if isinstance(o, URIRef)),
                         "domain": sides(RDFS.domain), "range": sides(RDFS.range),
                         "deprecated": any(str(o).lower() == "true" for o in g.objects(s, OWL.deprecated)),
                         "disjoint": sorted(str(o) for o in g.objects(s, OWL.disjointWith) if isinstance(o, URIRef))}
    return terms

def side_change(a, b):
    if a == b: return None
    if not a["named"] and b["named"]: return "gained"
    if a["named"] and not b["named"]: return "lost"
    if a["named"] and b["named"]: return "replaced"
    return "other"

def aggregates(terms):
    c = Counter()
    for t in terms.values():
        if t["kind"] != "object_property": continue
        nd, nr = bool(t["domain"]["named"]), bool(t["range"]["named"])
        c["object_properties"] += 1; c["named_domain"] += nd; c["named_range"] += nr
        c["both_named"] += nd and nr; c["neither_named"] += (not nd and not nr)
        c["anonymous_side"] += bool(t["domain"]["anonymous"] or t["range"]["anonymous"])
    return dict(c)

old_path, new_path, out = sys.argv[1:4]
old, new = summarize(old_path), summarize(new_path)
removed, added = sorted(set(old) - set(new)), sorted(set(new) - set(old))
changed, sides = {}, defaultdict(lambda: defaultdict(list))
for iri in sorted(set(old) & set(new)):
    d = {k: [old[iri][k], new[iri][k]] for k in old[iri] if old[iri][k] != new[iri][k]}
    if not d: continue
    changed[iri] = {"label": old[iri]["label"], "kind": old[iri]["kind"], "diff": d}
    for k in ("domain", "range"):
        if k in d:
            sides[k][side_change(*d[k])].append(iri)
count = lambda t: dict(Counter(v["kind"] for v in t.values()))
report = {
    "old": {"sha256": hashlib.sha256(open(old_path, "rb").read()).hexdigest(), "counts": count(old),
            "object_property_aggregates": aggregates(old)},
    "new": {"sha256": hashlib.sha256(open(new_path, "rb").read()).hexdigest(), "counts": count(new),
            "object_property_aggregates": aggregates(new)},
    "removed": [{"iri": i, "kind": old[i]["kind"], "label": old[i]["label"]} for i in removed],
    "added": [{"iri": i, "kind": new[i]["kind"], "label": new[i]["label"]} for i in added],
    "changed": changed,
    "change_categories": dict(Counter(k for c in changed.values() for k in c["diff"])),
    "domain_range_changes": {k: {kind: {"sides": len(v), "terms": sorted(v)} for kind, v in sorted(sides[k].items())}
                             for k in ("domain", "range")},
}
gp = {kind: sorted(set(sides["domain"].get(kind, [])) | set(sides["range"].get(kind, []))) for kind in ("gained", "replaced", "lost", "other")}
report["domain_range_changes"]["properties"] = {kind: len(v) for kind, v in gp.items()}
json.dump(report, open(out, "w", encoding="utf-8", newline="\n"), indent=1)
print(json.dumps({k: report[k] for k in ("change_categories",)}), json.dumps(report["old"]["object_property_aggregates"]),
      json.dumps(report["new"]["object_property_aggregates"]))
print({k: {kind: v["sides"] for kind, v in report["domain_range_changes"][k].items()} for k in ("domain", "range")},
      report["domain_range_changes"]["properties"])
