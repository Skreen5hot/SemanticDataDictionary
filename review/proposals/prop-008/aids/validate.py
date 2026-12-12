# prop-008 M2: validate every file gen.cjs wrote (review/proposals/prop-008/aids/gen-manifest.json) against its schema,
# and every SDD v4 against shapes/sdd-v4.shacl.ttl. The context IRI is never fetched: an SDD's @context is replaced by
# the local context/sdd-v3.jsonld object before expansion (as verify-context.py does).
#
#   python review/proposals/prop-008/aids/validate.py [--no-shacl]
#
# Artifacts are dispatched by @type (and, for an SDD, sddVersion): Inventory -> inventory-v2, Skeleton -> skeleton-v3,
# PromptSet -> prompt-set-v3, CheckReport -> check-report-v4, RerunPlan -> rerun-plan-v2, SemanticDataDictionary -> sdd-v4.
# A proposal file (the pasted reply) is validated against proposal-v3 when its text is one JSON value; the files that
# are witnesses of a malformed reply are listed as expected failures (the generator asserts their codes).
import json, os, sys
sys.stdout.reconfigure(encoding="utf-8")
from jsonschema import Draft202012Validator
from jsonschema.validators import validator_for

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..', '..'))
P = lambda *a: os.path.join(ROOT, *a)
manifest = json.load(open(os.path.join(HERE, 'gen-manifest.json'), encoding='utf8'))

def schema(name):
    s = json.load(open(P('schemas', name + '.schema.json'), encoding='utf8'))
    return validator_for(s, default=Draft202012Validator)(s)

BY_TYPE = {'Inventory': 'inventory-v2', 'Skeleton': 'skeleton-v3', 'PromptSet': 'prompt-set-v3', 'CheckReport': 'check-report-v4', 'RerunPlan': 'rerun-plan-v2'}
V = {n: schema(n) for n in list(BY_TYPE.values()) + ['sdd-v4', 'proposal-v3']}
CTX = {n: P('context', n) for n in ('sdd-v2.jsonld', 'sdd-v3.jsonld')}
BASE = 'https://skreen5hot.github.io/SemanticDataDictionary/context/'

# W-CS7-Δ6's input is minimal/sdd.jsonld with Name's iceClass replaced by Organization, which is not information
# content: it is meant not to conform (R-S17 R6 reads it); every other SDD must.
EXPECT_SHACL_FAIL = {'fixtures/witnesses/minimal/sdd-recheck-previous.jsonld'}
counts, fails, sdds = {}, [], []
for w in manifest['written']:
    rel = w['file']
    if not rel.startswith('fixtures/witnesses/'):
        continue
    text = open(P(rel), encoding='utf8').read()
    if rel.endswith('.jsonld'):
        d = json.loads(text)
        t = d.get('@type')
        name = 'sdd-v4' if t == 'SemanticDataDictionary' else BY_TYPE.get(t)
        if name is None:
            fails.append((rel, 'unknown @type ' + repr(t)))
            continue
        want = BASE + ('sdd-v3.jsonld' if name == 'sdd-v4' else 'sdd-v2.jsonld')
        if d.get('@context') != want:
            fails.append((rel, 'context ' + repr(d.get('@context'))))
        errs = sorted(V[name].iter_errors(d), key=lambda e: list(e.path))
        counts[name] = counts.get(name, 0) + 1
        if errs:
            fails.append((rel, name + ': ' + '; '.join(f'{list(e.path)} {e.message[:160]}' for e in errs[:3])))
        if name == 'sdd-v4':
            sdds.append((rel, d))
    elif '/proposal' in rel or '/bad-proposal' in rel:
        try:
            d = json.loads(text)
        except ValueError:
            counts['proposal (not one JSON value)'] = counts.get('proposal (not one JSON value)', 0) + 1
            print('proposal not one JSON value (a witness of R-S13/E-CHK-JSON or a fenced paste):', rel)
            continue
        errs = list(V['proposal-v3'].iter_errors(d))
        counts['proposal-v3'] = counts.get('proposal-v3', 0) + 1
        if errs:
            print('proposal not valid against proposal-v3 (expected only of malformed-reply witnesses):', rel, '|', errs[0].message[:120])
            counts['proposal-v3 (invalid)'] = counts.get('proposal-v3 (invalid)', 0) + 1

print('schema validation:', json.dumps(counts, sort_keys=True))
if '--no-shacl' not in sys.argv:
    from rdflib import Graph, Namespace
    from pyshacl import validate
    SH = Graph().parse(P('shapes', 'sdd-v4.shacl.ttl'), format='turtle')
    ctx3 = json.load(open(CTX['sdd-v3.jsonld'], encoding='utf8'))['@context']
    S = Namespace('http://www.w3.org/ns/shacl#')
    ok = 0
    for rel, d in sdds:
        d = dict(d); d['@context'] = ctx3
        g = Graph().parse(data=json.dumps(d), format='json-ld')
        conf, rg, _ = validate(g, shacl_graph=SH, inference='none')
        if conf != (rel in EXPECT_SHACL_FAIL):
            ok += 1
            if rel in EXPECT_SHACL_FAIL:
                print('does not conform, as W-CS7-Δ6 intends:', rel)
        else:
            res = [{k: str(rg.value(r, S[k])) for k in ['focusNode', 'resultPath', 'value', 'resultMessage']} for r in rg.subjects(predicate=None, object=S.ValidationResult)]
            fails.append((rel, 'SHACL: ' + json.dumps(res[:2])))
    print(f'shapes: {ok} of {len(sdds)} SDD v4 files as expected against shapes/sdd-v4.shacl.ttl ({len(sdds) - len(EXPECT_SHACL_FAIL)} conform)')
for rel, why in fails:
    print('FAIL', rel, why)
print('ok' if not fails else f'{len(fails)} failures')
sys.exit(1 if fails else 0)
