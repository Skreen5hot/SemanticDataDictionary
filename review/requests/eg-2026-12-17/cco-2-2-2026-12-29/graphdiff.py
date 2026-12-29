"""Full RDF graph difference between two Turtle files, up to blank-node renaming (rdflib.compare).

Usage: python -I graphdiff.py A.ttl B.ttl OUT.json
Writes each file's SHA-256 and triple count, whether the graphs are isomorphic, and the triples found only in A
and only in B, counted by predicate, with the differing triples listed in N-Triples form.
"""
import hashlib, json, sys
from collections import Counter
from rdflib import Graph
from rdflib.compare import to_isomorphic, graph_diff

def load(p):
    g = Graph(); g.parse(p, format="turtle"); return g

a_path, b_path, out = sys.argv[1:4]
a, b = load(a_path), load(b_path)
ia, ib = to_isomorphic(a), to_isomorphic(b)
both, only_a, only_b = graph_diff(ia, ib)
def nt(g): return sorted(f"{s.n3()} {p.n3()} {o.n3()} ." for s, p, o in g)
def by_pred(g): return dict(sorted(Counter(str(p) for _, p, _ in g).items()))
report = {
    "a": {"sha256": hashlib.sha256(open(a_path, "rb").read()).hexdigest(), "triples": len(a)},
    "b": {"sha256": hashlib.sha256(open(b_path, "rb").read()).hexdigest(), "triples": len(b)},
    "isomorphic": ia == ib,
    "in_both": len(both),
    "only_in_a": {"count": len(only_a), "by_predicate": by_pred(only_a), "triples": nt(only_a)},
    "only_in_b": {"count": len(only_b), "by_predicate": by_pred(only_b), "triples": nt(only_b)},
}
json.dump(report, open(out, "w", encoding="utf-8", newline="\n"), indent=1)
print(json.dumps({k: (v if not isinstance(v, dict) or "triples" not in v or isinstance(v["triples"], int) else {"count": v["count"], "by_predicate": v["by_predicate"]}) for k, v in report.items()}, indent=1))
