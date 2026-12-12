# prop-008, ruling 10 (2026-12-12): how context/sdd-v3.jsonld expands "class", checked with rdflib against the LOCAL
# context files (the IRI is never fetched: each document's @context is replaced by the file's own "@context" object).
#
#   python review/proposals/prop-008/aids/verify-context.py
#
# (1) In a version-4 SDD sample, a thing's class "cco:ont00001262" must expand to the IRI
#     https://www.commoncoreontologies.org/ont00001262 (a URIRef), in things and in retiredThings.
# (2) A mapping's referentClass must expand as it does under sdd-v2.jsonld (an IRI).
# (3) A "class" outside a thing must stay a literal: no SDD has one, so the check reads the NSC inventory witness
#     (FL-NSC-FINDING's validator class "advisory") under sdd-v3.jsonld as well as under its own sdd-v2.jsonld.
# (4) For contrast, the same SDD under sdd-v2.jsonld gives a thing's class as a literal.
import json, os
from rdflib import Graph, Literal, Namespace, URIRef

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..')
SDD = Namespace('https://skreen5hot.github.io/SemanticDataDictionary/ns#')
BASE = 'https://skreen5hot.github.io/SemanticDataDictionary/context/'
ctx = {n: json.load(open(os.path.join(ROOT, 'context', n), encoding='utf8'))['@context'] for n in ('sdd-v2.jsonld', 'sdd-v3.jsonld')}

def graph(doc, name):
    d = dict(doc)
    d['@context'] = ctx[name]
    return Graph().parse(data=json.dumps(d), format='json-ld')

def record(key, cls):
    return {'key': key, 'class': cls, 'label': 'a person', 'evidence': [key], 'rationale': 'r', 'splitFrom': None,
            'provenance': {'round': 1, 'batch': '1/1', 'promptSha256': '0' * 64, 'proposalSha256': '0' * 64, 'checkReportSha256': '0' * 64},
            'acceptance': {'decision': 'accepted', 'by': 'A', 'at': '2026-10-27T18:00:00Z'}, 'confirmation': None}

retired = record('th:at:Person/Manager', 'cco:ont00001262')
retired['mergedInto'] = 'ot:Person'
sdd = {'@context': BASE + 'sdd-v3.jsonld', '@type': 'SemanticDataDictionary', 'sddVersion': 4,
       'things': [record('ot:Person', 'cco:ont00001262')],
       'mappings': [{'key': 'ot:Person', 'kind': 'type', 'recordClass': 'cco:ont00000853', 'referentClass': 'cco:ont00001262'}],
       'retiredThings': [retired]}
inventory = json.load(open(os.path.join(ROOT, 'fixtures/witnesses/nsc/inventory.jsonld'), encoding='utf8'))

def show(label, g, p):
    for o in sorted(g.objects(None, p), key=str):
        print(f'{label}: {p.n3(g.namespace_manager)} -> {type(o).__name__} {o.n3()}')

PERSON = URIRef('https://www.commoncoreontologies.org/ont00001262')
for name in ('sdd-v3.jsonld', 'sdd-v2.jsonld'):
    g = graph(sdd, name)
    show(f'SDD v4 sample under {name}', g, SDD['class'])
    show(f'SDD v4 sample under {name}', g, SDD.referentClass)
g3 = graph(sdd, 'sdd-v3.jsonld')
assert set(g3.objects(None, SDD['class'])) == {PERSON}, 'thing class is not the IRI under sdd-v3'
assert len(list(g3.subject_objects(SDD['class']))) == 2, 'things and retiredThings: two class triples'
assert set(g3.objects(None, SDD.referentClass)) == {PERSON} == set(graph(sdd, 'sdd-v2.jsonld').objects(None, SDD.referentClass))
assert set(graph(sdd, 'sdd-v2.jsonld').objects(None, SDD['class'])) == {Literal('cco:ont00001262')}
for name in ('sdd-v3.jsonld', 'sdd-v2.jsonld'):
    g = graph(inventory, name)
    show(f'nsc/inventory.jsonld under {name}', g, SDD['class'])
    assert set(g.objects(None, SDD['class'])) == {Literal('advisory')}, 'a class outside a thing must stay a literal'
print('ok: a thing class is an IRI under sdd-v3.jsonld; referentClass unchanged; a class outside a thing stays a literal')
