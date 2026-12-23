"""Run the pack's numbered queries on a graph and compare with expected.json.

Usage: python -I run-queries.py <pack-dir> <graph-file> [<rdf-format>]   (needs rdflib; format guessed from the extension)
Prints one line per query: id, result, expected, PASS or FAIL. Exit 0 when every required query passes.
"""
import json, sys
from pathlib import Path
from rdflib import Graph
from rdflib.util import guess_format

pack, graph = Path(sys.argv[1]), sys.argv[2]
g = Graph(); g.parse(graph, format=sys.argv[3] if len(sys.argv) > 3 else guess_format(graph))
ok = True
for e in json.loads((pack / 'expected.json').read_text(encoding='utf-8')):
    got = bool(g.query((pack / 'queries' / f"{e['id']}.rq").read_text(encoding='utf-8')).askAnswer)
    verdict = 'PASS' if got == e['expected'] else ('FAIL' if e['required'] else 'DIFFERS (informational)')
    ok &= got == e['expected'] or not e['required']
    print(f"{e['id']}  result={str(got).lower():5}  expected={str(e['expected']).lower():5}  {verdict}")
print('ALL REQUIRED PASS' if ok else 'SOME REQUIRED FAIL')
sys.exit(0 if ok else 1)
