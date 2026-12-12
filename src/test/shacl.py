# SHACL check of SemanticDataDictionary artifacts (SDD OS-1, R-S24; v1.0: shapes/sdd-v4.shacl.ttl). Python 3, rdflib and
# pySHACL. Usage: python src/test/shacl.py   (from anywhere). Exit 0 when every case behaves as stated.
#
# 1. Every version-4 SDD witness (fixtures/witnesses/**/*.jsonld outside superseded/, @type SemanticDataDictionary)
#    conforms to shapes/sdd-v4.shacl.ttl. Each file is read as JSON-LD with its @context replaced by the bundled
#    context/sdd-v3.jsonld (R-S16: the context is never dereferenced over the network).
# 2. Corruptions the shapes state (R-S5, R-S7, R-S24, R-S38, R-S42) do not conform.
# The JSON Schema half of OS-1 is src/test/schemas.mjs.

import copy
import glob
import json
import os
import sys

from pyshacl import validate
from rdflib import Graph

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CTX_IRI = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v3.jsonld'
with open(os.path.join(ROOT, 'context', 'sdd-v3.jsonld'), encoding='utf-8') as f:
    CONTEXT = json.load(f)['@context']
SHAPES = Graph().parse(os.path.join(ROOT, 'shapes', 'sdd-v4.shacl.ttl'), format='turtle')


def data_graph(doc):
    if doc.get('@context') != CTX_IRI:
        raise ValueError('not in the bundled context sdd-v3.jsonld: %r' % doc.get('@context'))
    local = dict(doc)
    local['@context'] = CONTEXT
    return Graph().parse(data=json.dumps(local), format='json-ld')


def conforms(doc):
    ok, _, text = validate(data_graph(doc), shacl_graph=SHAPES, inference='none', advanced=False)
    return ok, text


# W-CS7-Δ6's previous SDD is minimal/sdd.jsonld with Name's iceClass replaced by cco:ont00001180 (Organization, no
# information content): it is a witness input built not to pass the current checks (R-S17's R6), so it must NOT conform.
EXPECTED_NONCONFORMING = {os.path.join('minimal', 'sdd-recheck-previous.jsonld')}

failures = 0
witnesses = []
for path in sorted(glob.glob(os.path.join(ROOT, 'fixtures', 'witnesses', '**', '*.jsonld'), recursive=True)):
    if os.sep + 'superseded' + os.sep in path:
        continue
    with open(path, encoding='utf-8') as f:
        doc = json.load(f)
    if doc.get('@type') != 'SemanticDataDictionary':
        continue
    witnesses.append(path)
    ok, text = conforms(doc)
    rel = os.path.relpath(path, os.path.join(ROOT, 'fixtures', 'witnesses'))
    if rel in EXPECTED_NONCONFORMING:
        if ok:
            failures += 1
            print('FAIL %s conforms, but its Name iceClass is not information content (R-S5)' % rel)
        continue
    if not ok:
        failures += 1
        print('FAIL %s does not conform:\n%s' % (os.path.relpath(path, ROOT), text[:1500]))


def load(rel):
    with open(os.path.join(ROOT, 'fixtures', 'witnesses', rel), encoding='utf-8') as f:
        return json.load(f)


def corrupt(label, rel, fn):
    d = copy.deepcopy(load(rel))
    fn(d)
    return label, d


def thing(d, key):
    return next(t for t in d['things'] if t['key'] == key)


def mapping(d, key):
    return next(m for m in d['mappings'] if m['key'] == key)


CC = 'th:at:Organization/Cost Center'
corruptions = [
    corrupt('sddVersion 3 (R-S24)', 'minimal/sdd.jsonld', lambda d: d.update(sddVersion=3)),
    corrupt('thing class not a permitted class (R-S7)', 'minimal/sdd-things.jsonld', lambda d: thing(d, CC).update({'class': 'cco:ont99999999'})),
    corrupt('thing class an object property (R-S7)', 'minimal/sdd-things.jsonld', lambda d: thing(d, CC).update({'class': 'cco:ont00001808'})),
    corrupt('information content thing without confirmation (R-S38)', 'minimal/sdd-thing-ice.jsonld', lambda d: thing(d, CC).update(confirmation=None)),
    corrupt('confirmation on a thing not information content (R-S38)', 'minimal/sdd-things.jsonld',
            lambda d: thing(d, CC).update(confirmation={'by': 'Aaron Damiano', 'at': '2026-10-27T18:00:00Z'})),
    corrupt('attribute role off the list (R-S37)', 'minimal/sdd-things.jsonld', lambda d: mapping(d, 'at:Organization/Name').update(role='names')),
    corrupt('attribute relation sdd:NoRelation (R-S42)', 'minimal/sdd-things.jsonld', lambda d: mapping(d, 'at:Organization/Cost Center').update(relation='sdd:NoRelation')),
    corrupt('attribute relation not a permitted object property (R-S42)', 'minimal/sdd-things.jsonld',
            lambda d: mapping(d, 'at:Organization/Cost Center').update(relation='cco:ont00001180')),
    corrupt('thing key neither a type key nor th: (R-S39)', 'minimal/sdd-things.jsonld', lambda d: thing(d, CC).update(key='x:Cost Center')),
    corrupt('recordClass not information content (R-S5)', 'minimal/sdd.jsonld', lambda d: mapping(d, 'ot:Organization').update(recordClass='cco:ont00001180')),
]
caught = 0
for label, doc in corruptions:
    ok, _ = conforms(doc)
    if ok:
        failures += 1
        print('FAIL corruption conforms: %s' % label)
    else:
        caught += 1

print('SDD witnesses checked against shapes/sdd-v4.shacl.ttl: %d (%d of them expected not to conform); corruptions not conforming: %d/%d'
      % (len(witnesses), len(EXPECTED_NONCONFORMING), caught, len(corruptions)))
print('PASS' if failures == 0 else '%d FAILURE(S)' % failures)
sys.exit(0 if failures == 0 else 1)
