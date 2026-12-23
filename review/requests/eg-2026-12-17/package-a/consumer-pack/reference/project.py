"""Reference projection of the pack's SDD format 4 dictionary (PROJECTION.md v0.1), and a negative control.

Usage: python -I project.py <pack-dir> <out.nt> [--owner-as-target | --reversed-relation | --ownership-moved |
       --invented-relations]

--owner-as-target writes the negative control: a consumer that reads format 4 but ignores things, about, role and
relation, and treats every value as designating the record's subject. --reversed-relation writes the second
control: P1 to P5 correct, but each chosen relation written from the thing to the record's subject.
--ownership-moved: a value about another thing is put in a new record about that thing (its structural owner
rewritten). --invented-relations: the record's subject is linked to every thing with no chosen relation by a
default property. Needs rdflib. Written by Claude, an agent.
"""
import csv, json, sys
from pathlib import Path
from rdflib import Graph, Literal, Namespace, URIRef, RDF

CCO = Namespace('https://www.commoncoreontologies.org/')
OBO = Namespace('http://purl.obolibrary.org/obo/')
SDDP = Namespace('https://skreen5hot.github.io/SemanticDataDictionary/ns/projection#')
EX = 'urn:sdd-pack:'
ROLE = {'designates': CCO.ont00001916, 'describes': CCO.ont00001982, 'prescribes': CCO.ont00001942}
IS_ABOUT, HAS_TEXT_VALUE = CCO.ont00001808, CCO.ont00001765


def iri(curie):
    prefix, local = curie.split(':', 1)
    return {'cco': CCO, 'bfo': OBO, 'obo': OBO}[prefix][local]


def main(pack, out, mode=None):
    owner_as_target, reversed_relation = mode == '--owner-as-target', mode == '--reversed-relation'
    sdd = json.loads((pack / 'inputs/sdd.jsonld').read_text(encoding='utf-8'))
    contract = json.loads((pack / 'inputs/roster.contract.json').read_text(encoding='utf-8'))
    with (pack / 'inputs/roster.csv').open(encoding='utf-8', newline='') as f:
        rows = list(csv.DictReader(f))
    things = {t['key']: t for t in sdd['things']}
    tmap = next(m for m in sdd['mappings'] if m['kind'] == 'type' and m['key'] == 'ent:#')
    amaps = [m for m in sdd['mappings'] if m['kind'] == 'attribute' and m['source']['owner'] == 'ent:#']
    entity = next(e for e in contract['entities'] if e['id'] == 'ent:#')
    column = {a['id']: a['source']['locator']['expression'] for a in entity['attributes']}
    id_col = column[entity['identity']['components'][0]]
    g = Graph()
    for row in rows:
        rid = row[id_col]
        R, S = URIRef(f'{EX}record/{rid}'), URIRef(f'{EX}record/{rid}/subject')
        g.add((R, RDF.type, iri(tmap['recordClass'])))
        g.add((R, IS_ABOUT, S))
        g.add((S, RDF.type, iri(tmap['referentClass'])))
        for i, m in enumerate(amaps):
            value = row.get(column[m['key']], '')
            if value == '':
                continue  # the contract's absence: emptyString is no-value
            V = URIRef(f'{EX}record/{rid}/value/{i}')
            g.add((V, HAS_TEXT_VALUE, Literal(value)))
            if mode == '--ownership-moved' and m['about'] not in (None, 'record', 'ent:#'):
                R2 = URIRef(f'{EX}record/{rid}/moved/{i}')
                g.add((R2, IS_ABOUT, URIRef(f'{EX}record/{rid}/thing/{sorted(things).index(m["about"])}')))
                g.add((V, SDDP.inRecord, R2))
            else:
                g.add((V, SDDP.inRecord, R))
            if m.get('iceClass'):
                g.add((V, RDF.type, iri(m['iceClass'])))
            if owner_as_target:
                g.add((V, CCO.ont00001916, S))  # the defect: every value designates the record's subject
                continue
            about = m['about']
            if about in (None, 'record'):
                continue
            if about == 'ent:#':
                X = S
            else:
                X = URIRef(f'{EX}record/{rid}/thing/{sorted(things).index(about)}')  # one node per record and thing
                g.add((X, RDF.type, iri(things[about]['class'])))
            g.add((V, ROLE[m['role']], X))
            if not m.get('relation') and X != S and mode == '--invented-relations':
                g.add((S, OBO.BFO_0000057, X))
            if m.get('relation'):
                g.add((X, iri(m['relation']), S) if reversed_relation else (S, iri(m['relation']), X))
    g.bind('cco', CCO); g.bind('obo', OBO); g.bind('sddp', SDDP)
    data = g.serialize(format='nt', encoding='utf-8')
    Path(out).write_bytes(b''.join(sorted(data.splitlines(keepends=True))))


if __name__ == '__main__':
    main(Path(sys.argv[1]), sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
