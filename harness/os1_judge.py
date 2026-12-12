"""Independent judge for OS-1 (artifact JSON Schemas + SDD SHACL shapes), spec v1.0 (prop-008, SDD v3.0.0).

Written by the judge, not the schemas' author. Uses Python `jsonschema` (Draft 2020-12) and pyshacl, neither of which
the author's Node test uses. Checks: every current witness (fixtures/witnesses/**, the NSC ones included) validates
against the schema for its @type; corruptions designed here from the spec (not taken from the author's test) are
rejected; every SDD witness conforms to the SHACL shapes, and SHACL-relevant corruptions do not.

Spec v1.0 (prop-008; R-S13, R-S16, R-S24, R-S36 to R-S42): an SDD is sddVersion 4 in the context sdd-v3.jsonld,
every other artifact keeps sdd-v2.jsonld; schemas inventory-v2, skeleton-v3, sdd-v4, prompt-set-v3, check-report-v4,
rerun-plan-v2 and proposal-v3 (a reply, extracted as R-S13 states); shapes sdd-v4, evaluated through sdd-v3.jsonld.
Extended to v1.0 at M3 by the judge, an agent (Claude) acting at the direction of the registrar, Aaron Damiano, from the
spec text and the issued schemas, shapes and witnesses only (not src/, site/ or the generator). Spec v0.8's checks
(prop-007) are kept where v1.0 keeps their rules.

    python -I harness/os1_judge.py <repo root>        (needs: jsonschema, pyshacl, rdflib)
"""
import copy, glob, json, os, sys
from jsonschema import Draft202012Validator
from rdflib import Graph
from pyshacl import validate

ROOT = sys.argv[1]
J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
CTX_IRI = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld'
CTX_SDD_IRI = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v3.jsonld'
CTX_V1 = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v1.jsonld'
# SDD v1.0: the artifact schema version of each @type (R-S24; the inventory, skeleton and rerun-plan formats do not change).
VERSION = {'inventory': 2, 'skeleton': 3, 'prompt-set': 3, 'check-report': 4, 'rerun-plan': 2, 'sdd': 4}
SCHEMA = {t: J(f'schemas/{f}-v{VERSION[f]}.schema.json') for t, f in [('Inventory', 'inventory'), ('Skeleton', 'skeleton'), ('PromptSet', 'prompt-set'), ('CheckReport', 'check-report'), ('RerunPlan', 'rerun-plan'), ('SemanticDataDictionary', 'sdd')]}
VAL = {t: Draft202012Validator(s) for t, s in SCHEMA.items()}
for s in SCHEMA.values(): Draft202012Validator.check_schema(s)
PROPOSAL = J('schemas/proposal-v3.schema.json'); Draft202012Validator.check_schema(PROPOSAL); VAL_P = Draft202012Validator(PROPOSAL)
CTX = J('context/sdd-v3.jsonld')['@context']   # R-S16 v1.0: an SDD is read in sdd-v3.jsonld
SHAPES = Graph().parse(os.path.join(ROOT, 'shapes/sdd-v4.shacl.ttl'), format='turtle')
fails, n = [], 0
def ok(cond, what):
    global n; n += 1
    if not cond: fails.append(what)

# Every schema fixes the bundled context (R-S16): sdd-v3 for an SDD, sdd-v2 for every other artifact (v1.0), never sdd-v1.
for t, s in SCHEMA.items():
    want = CTX_SDD_IRI if t == 'SemanticDataDictionary' else CTX_IRI
    ok(json.dumps(s).count(want) >= 1 and CTX_V1 not in json.dumps(s), f'schema for {t} does not fix the {want.rsplit("/", 1)[1]} context')
    ok(s.get('properties', {}).get('@context', {}).get('const', want) == want, f'schema for {t}: @context const is not {want}')

witnesses = [f for f in sorted(glob.glob(os.path.join(ROOT, 'fixtures/witnesses/**/*.jsonld'), recursive=True)) if 'superseded' not in f]
by_type = {}
for f in witnesses:
    d = json.load(open(f, encoding='utf-8')); t = d.get('@type'); by_type.setdefault(t, []).append((f, d))
    errs = sorted(VAL[t].iter_errors(d), key=str) if t in VAL else ['no schema for @type ' + str(t)]
    ok(not errs, f'witness {os.path.relpath(f, ROOT)} rejected: {str(errs[0])[:160] if errs else ""}')
nsc = [os.path.relpath(f, ROOT).replace(os.sep, '/') for f in witnesses if os.sep + 'nsc' + os.sep in f]
print('witnesses per type:', {t: len(v) for t, v in by_type.items()}, f'(NSC: {len(nsc)})')
ok(len(nsc) >= 20, f'only {len(nsc)} NSC witnesses found')

# The historical artifacts are not current: every superseded/v7 file is rejected by the v1.0 schema for its type, and so
# is every superseded/v8 file of a type whose format v1.0 changes (SDD, CheckReport, PromptSet). A superseded/v8 file of a
# type whose format is unchanged (RerunPlan: re-issued only because the SDD bytes it cites changed) is still valid.
CHANGED = {'SemanticDataDictionary', 'CheckReport', 'PromptSet'}
for gen in ('v7', 'v8'):
    files = sorted(glob.glob(os.path.join(ROOT, f'fixtures/witnesses/superseded/{gen}/**/*.jsonld'), recursive=True))
    ok(files, f'no superseded/{gen} artifacts found')
    for f in files:
        d = json.load(open(f, encoding='utf-8')); rel = os.path.relpath(f, ROOT)
        bad = any(True for _ in VAL[d['@type']].iter_errors(d))
        if gen == 'v7' or d['@type'] in CHANGED: ok(bad, f'{gen} artifact {rel} accepted by the v1.0 schema for {d["@type"]}')
        else: ok(not bad, f'{gen} artifact {rel} ({d["@type"]}, format unchanged in v1.0) rejected by the v1.0 schema')

# Proposals (R-S13 v1.0): the object is taken from the paste (the whole paste trimmed if it is one JSON object, else the
# one ```json fenced block) and validated against proposal-v3. A witness reply is schema-valid exactly when the witness
# CheckReport describing it (matched by proposalSha256) has no E-CHK-SHAPE; every current reply has such a report or is
# a W-CS4 input whose stated outcome has no E-CHK-SHAPE. Every superseded reply (no things) is rejected.
import hashlib, re
def extract(text):
    t = text.strip()
    try:
        o = json.loads(t)
        if isinstance(o, dict): return o
    except ValueError: pass
    blocks = re.findall(r'```json\n(.*?)\n```', text, re.S)
    if len(blocks) != 1: return None
    try:
        o = json.loads(blocks[0]); return o if isinstance(o, dict) else None
    except ValueError: return None
reports_by_proposal = {}
for f, d in [(f, json.load(open(f, encoding='utf-8'))) for f in witnesses]:
    if d.get('@type') == 'CheckReport': reports_by_proposal.setdefault(d['proposalSha256'], []).append(d)
props = sorted(glob.glob(os.path.join(ROOT, 'fixtures/witnesses/**/*proposal*.txt'), recursive=True))
current = [f for f in props if 'superseded' not in f]; old = [f for f in props if 'superseded' in f]
ok(len(current) >= 30 and old, f'proposal witnesses: {len(current)} current, {len(old)} superseded')
for f in current:
    b = open(f, 'rb').read(); rel = os.path.relpath(f, ROOT); o = extract(b.decode('utf-8'))
    reps = reports_by_proposal.get(hashlib.sha256(b).hexdigest(), [])
    if o is None:
        ok(all(any(e['code'] == 'E-CHK-JSON' for e in (r['errors'] or [])) for r in reps), f'proposal {rel}: no JSON object can be extracted (R-S13) but a report does not say E-CHK-JSON')
        continue
    errs = sorted(VAL_P.iter_errors(o), key=str)
    shape = any(any(e['code'] == 'E-CHK-SHAPE' for e in (r['errors'] or [])) for r in reps)
    ok(bool(errs) == shape, f'proposal {rel}: proposal-v3 says {"invalid: " + str(errs[0])[:140] if errs else "valid"}, its report says {"E-CHK-SHAPE" if shape else "no E-CHK-SHAPE"}')
for f in old:
    o = extract(open(f, encoding='utf-8').read())
    ok(o is None or any(True for _ in VAL_P.iter_errors(o)), f'superseded reply {os.path.relpath(f, ROOT)} accepted by proposal-v3')
# Corruptions of a reply, from R-S13, R-S36, R-S37 (the proposal-v3 shape) and R-S10 (valueProperty is no field).
PTH = 'fixtures/witnesses/minimal/proposal-things.txt'
pbase = extract(open(os.path.join(ROOT, PTH), encoding='utf-8').read())
pattr = lambda d: next(m for m in d['mappings'] if 'iceClass' in m)
for fn, what in [
    (lambda d: d.pop('things'), 'reply without things (R-S13 v1.0, R-S36)'),
    (lambda d: d.update({'things': {}}), 'things not an array (R-S36)'),
    (lambda d: d['mappings'][0].update({'confidence': 0.9}), 'extra member on a mapping'),
    (lambda d: pattr(d).update({'valueProperty': 'cco:ont00001765'}), 'valueProperty on an attribute (R-S10, R-S13)'),
    (lambda d: d.update({'mappings': {}}), 'mappings not an array (W-CS4-Delta14)'),
]:
    d = copy.deepcopy(pbase); fn(d); ok(any(True for _ in VAL_P.iter_errors(d)), f'proposal-v3: corruption accepted: {what}')
d = copy.deepcopy(pbase); d = {k: d[k] for k in ['mappings', 'things', 'batch', 'skeletonSha256']}
ok(not list(VAL_P.iter_errors(d)), 'proposal-v3: a reply with mappings before things rejected (R-S13: order is not checked, W-CS4-Delta39)')
ok(not list(VAL_P.iter_errors(dict(pbase, things=[]))), 'proposal-v3: a reply with no things rejected (R-S36: possibly empty)')

def rejects(t, d, what):
    ok(any(True for _ in VAL[t].iter_errors(d)), f'{t}: corruption accepted: {what}')
def mut(t, path, fn, what):
    d = copy.deepcopy(J(path)); fn(d); rejects(t, d, what)

# Corruptions derived from the spec text (R-S2, R-S3, R-S5, R-S9, R-S14, R-S15, R-S16, R-S18, R-S19, R-S21, R-S24).
SDD = 'fixtures/witnesses/minimal/sdd.jsonld'; REP = 'fixtures/witnesses/minimal/check-report.jsonld'; BAD = 'fixtures/witnesses/minimal/bad-check-report.jsonld'
INV = 'fixtures/witnesses/minimal/inventory.jsonld'; SK = 'fixtures/witnesses/minimal/skeleton.jsonld'; PLAN = 'fixtures/witnesses/minimal/rerun-plan.jsonld'; PS = 'fixtures/witnesses/minimal/prompt-set.jsonld'
attr = lambda d: next(m for m in d['mappings'] if m['kind'] == 'attribute')
agent = lambda d: next(w for w in d['warnings'] if w['code'] == 'W-CHK-RANGE-AGENT')
for t, p, fn, what in [
    ('SemanticDataDictionary', SDD, lambda d: d.update({'@context': 'https://example.org/ctx.jsonld'}), 'foreign @context (R-S16)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'@context': CTX_V1}), 'historical @context sdd-v1 (R-S16, v0.8)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'@context': CTX_IRI}), 'an SDD in the sdd-v2 context (R-S16, v1.0)'),
    ('SemanticDataDictionary', SDD, lambda d: d['environment'].update({'contextIri': CTX_V1}), 'environment.contextIri sdd-v1 (v0.8)'),
    ('SemanticDataDictionary', SDD, lambda d: d['environment'].update({'contextIri': CTX_IRI}), 'environment.contextIri sdd-v2 (v1.0)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'sddVersion': 3}), 'sddVersion 3 (R-S24, v1.0)'),
    ('SemanticDataDictionary', SDD, lambda d: d.pop('things'), 'things missing (R-S36)'),
    ('SemanticDataDictionary', SDD, lambda d: d.pop('retiredThings'), 'retiredThings missing (R-S40)'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].pop('confirmation'), 'thing without a confirmation member (R-S38: null when none)'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].pop('splitFrom'), 'thing without splitFrom (R-S39)'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].pop('acceptance'), 'thing without acceptance (R-S39)'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].update({'mergedInto': None}), 'a current thing with mergedInto (R-S39: only a retired thing)'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].update({'confirmation': {'by': 'Aaron Damiano', 'at': '2026-10-27 18:00:00'}}), 'confirmation.at not in the SDD form (R-S38)'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].update({'confirmation': {'by': '', 'at': '2026-10-27T18:00:00Z'}}), 'confirmation with an empty by (R-S38)'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].update({'confirmation': {'thing': 't1', 'by': 'Aaron Damiano', 'at': '2026-10-27T18:00:00Z'}}), 'confirmation with the decisions entry\'s thing (R-S38: {by, at})'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].update({'key': 'Organization'}), 'thing key without a key prefix (R-S39)'),
    ('SemanticDataDictionary', SDD, lambda d: d['things'][0].update({'evidence': []}), 'thing with no evidence (R-S36)'),
    ('SemanticDataDictionary', SDD, lambda d: d['retiredThings'].append(dict(copy.deepcopy(d['things'][0]), key='th:at:Organization/Name')), 'retired thing without mergedInto (R-S39)'),
    ('SemanticDataDictionary', SDD, lambda d: d['mappings'][0].update({'referent': 't1'}), 'type mapping with a referent member (v4: the referent is a thing key)'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).pop('about'), 'attribute mapping without about (R-S37)'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).pop('role'), 'attribute mapping without role (R-S37)'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).update({'role': 'names'}), 'role outside designates/prescribes/describes (R-S37)'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).pop('relation'), 'attribute mapping without relation (R-S42: null when none)'),
    ('SemanticDataDictionary', SDD, lambda d: d.pop('absenceKinds'), 'absenceKinds missing (R-S15)'),
    ('SemanticDataDictionary', SDD, lambda d: d['absenceKinds'].remove('empty_array'), 'absenceKinds without empty_array, the v0.7 list (R-S15, v0.8)'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).pop('nullEquivalents'), 'attribute without nullEquivalents (R-S15)'),
    ('SemanticDataDictionary', SDD, lambda d: d['mappings'][0].pop('acceptance'), 'mapping without acceptance (R-S18)'),
    ('SemanticDataDictionary', SDD, lambda d: d['mappings'][0]['acceptance'].update({'at': '2026-10-27 18:00'}), 'malformed acceptance.at'),
    ('SemanticDataDictionary', SDD, lambda d: d['mappings'][0]['provenance'].update({'promptSha256': 'XYZ'}), 'bad sha256'),
    ('SemanticDataDictionary', SDD, lambda d: d['mappings'][0].update({'confidence': 0.9}), 'extra field on a mapping'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).update({'datatype': 'xsd:integer'}), 'datatype not the R-S9 value for text'),
    ('SemanticDataDictionary', SDD, lambda d: d['mappings'][0].update({'key': 'Organization'}), 'key without ot:/at:/ct: prefix (R-S2)'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).update({'valueProperty': 'cco:ont00001765'}), 'valueProperty on an attribute mapping (R-S9, v0.5)'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).pop('iceClass'), 'attribute mapping without an iceClass member (R-S5)'),
    ('SemanticDataDictionary', SDD, lambda d: attr(d).update({'iceClass': ''}), 'iceClass neither a CURIE nor null (R-S5)'),
    ('SemanticDataDictionary', SDD, lambda d: d['mappings'][0].update({'referentClass': None}), 'null referentClass (only iceClass may be null, R-S5)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'sddVersion': 1}), 'sddVersion 1 (R-S24)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'sddVersion': 2}), 'sddVersion 2 (R-S24, v0.8)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'sddVersion': '4'}), 'sddVersion "4" (R-S24)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'entities': []}), 'a Jira SDD with an entities snapshot (R-S33 is NSC input only)'),
    ('CheckReport', REP, lambda d: d.update({'@context': CTX_V1}), 'historical @context sdd-v1 (R-S16, v0.8)'),
    ('CheckReport', REP, lambda d: d.update({'@context': CTX_SDD_IRI}), 'the SDD\'s context sdd-v3 on a CheckReport (R-S16, v1.0, W-CS2-Delta6)'),
    ('CheckReport', REP, lambda d: d.pop('previousSddSha256'), 'previousSddSha256 missing (R-S18, R-S41)'),
    ('CheckReport', REP, lambda d: d.update({'previousSddSha256': 'none'}), 'previousSddSha256 neither a sha256 nor null'),
    ('CheckReport', 'fixtures/witnesses/full/check-report-agent.jsonld', lambda d: agent(d).pop('message'), 'W-CHK-RANGE-AGENT without message (R-S21)'),
    ('CheckReport', 'fixtures/witnesses/full/check-report-agent.jsonld', lambda d: d.update({'errors': [dict(agent(d))], 'status': 'rejected'}), 'W-CHK-RANGE-AGENT as an error (R-S8: a warning)'),
    ('CheckReport', REP, lambda d: d.update({'status': 'rejected'}), 'rejected with no errors (R-S14)'),
    ('CheckReport', BAD, lambda d: d.update({'status': 'validated'}), 'validated with errors (R-S14)'),
    ('CheckReport', BAD, lambda d: d['errors'][0].pop('message'), 'error without message (R-S21)'),
    ('CheckReport', BAD, lambda d: d['errors'][0].update({'code': 'E-CHK-MADE-UP'}), 'unknown error code'),
    ('CheckReport', REP, lambda d: d.update({'round': 0}), 'round 0'),
    ('Inventory', INV, lambda d: d.update({'@context': CTX_V1}), 'historical @context sdd-v1 (R-S16, v0.8)'),
    ('Inventory', INV, lambda d: d.update({'@context': CTX_SDD_IRI}), 'the SDD\'s context sdd-v3 on an Inventory (R-S16, W-CS2-Delta6)'),
    ('Skeleton', SK, lambda d: d.update({'@context': CTX_SDD_IRI}), 'the SDD\'s context sdd-v3 on a Skeleton (R-S16)'),
    ('RerunPlan', PLAN, lambda d: d.update({'@context': CTX_SDD_IRI}), 'the SDD\'s context sdd-v3 on a RerunPlan (R-S16)'),
    ('Inventory', INV, lambda d: d['errors'].append({'code': 'E-SRC-DUP-TYPE', 'key': 'ot:Organization'}), 'errors with non-empty objectTypes (R-S3)'),
    ('Inventory', INV, lambda d: d['source'].update({'identification': 'guess'}), 'identification outside name/externalId/mixed (R-S2)'),
    ('Inventory', INV, lambda d: d.update({'@type': 'Skeleton'}), 'wrong @type'),
    ('Skeleton', SK, lambda d: d['slots'][0].update({'kind': 'table'}), 'unknown slot kind'),
    ('Skeleton', SK, lambda d: d.pop('slots'), 'slots missing'),
    ('Skeleton', SK, lambda d: next(s for s in d['slots'] if s['kind'] == 'attribute').update({'valueProperty': 'cco:ont00001765'}), 'valueProperty on an attribute slot (R-S9, v0.5)'),
    ('Skeleton', SK, lambda d: d.pop('source'), 'Skeleton without source (R-S34, v0.8)'),
    ('Skeleton', SK, lambda d: d['source'].update({'contractId': 'nsc:x:1'}), 'Jira Skeleton source with a contractId (R-S34)'),
    ('Skeleton', SK, lambda d: next(s for s in d['slots'] if s['kind'] == 'attribute').update({'valueKind': 'string'}), 'Jira slot with valueKind (R-S34)'),
    ('RerunPlan', PLAN, lambda d: d.pop('removed'), 'removed missing'),
    ('RerunPlan', PLAN, lambda d: d['flags'].append({'code': 'FL-TERMS-CHANGED', 'key': None}), 'FL-TERMS-CHANGED without previous/current (R-S19)'),
    ('PromptSet', PS, lambda d: d.update({'@type': 'PromptSets'}), 'wrong @type'),
    ('PromptSet', PS, lambda d: d.update({'@context': CTX_V1}), 'historical @context sdd-v1 (R-S16, v0.8)'),
    ('PromptSet', PS, lambda d: d.update({'@context': CTX_SDD_IRI}), 'the SDD\'s context sdd-v3 on a PromptSet (R-S16)'),
    ('PromptSet', PS, lambda d: d.pop('previousSddSha256'), 'previousSddSha256 missing (R-S41)'),
    ('PromptSet', PS, lambda d: d.pop('maxLines'), 'maxLines missing (R-S12 v1.0)'),
    ('PromptSet', PS, lambda d: d['prompts'][0].pop('lines'), 'prompt entry without lines (R-S12 v1.0)'),
    ('PromptSet', PS, lambda d: d.update({'maxLines': 0}), 'maxLines 0 (R-S12: a positive limit)'),
]: mut(t, p, fn, what)

# NSC input (v0.8): corruptions of the NSC witnesses, from R-S24 to R-S34.
NSDD = 'fixtures/witnesses/nsc/sdd.jsonld'; NSDD2 = 'fixtures/witnesses/nsc/sdd-two-entities.jsonld'; NINV = 'fixtures/witnesses/nsc/inventory.jsonld'
NINV2 = 'fixtures/witnesses/nsc/inventory-two-entities.jsonld'; NERR = 'fixtures/witnesses/nsc/inventory-repeated-id.jsonld'; NSK = 'fixtures/witnesses/nsc/skeleton.jsonld'
NSK2 = 'fixtures/witnesses/nsc/skeleton-two-entities.jsonld'; NPLAN_SRC = 'fixtures/witnesses/nsc/rerun-plan-source.jsonld'; NPLAN_ID = 'fixtures/witnesses/nsc/rerun-plan-identity.jsonld'
NREP = 'fixtures/witnesses/nsc/check-report.jsonld'
kind = lambda k: (lambda d: next(m for m in d['mappings'] if m['kind'] == k))
slot = lambda k: (lambda d: next(s for s in d['slots'] if s['kind'] == k))
jira_source = J(SDD)['source']
for t, p, fn, what in [
    ('SemanticDataDictionary', NSDD, lambda d: d.pop('entities'), 'NSC SDD without entities (R-S24, R-S33)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['entities'][0].pop('identity'), 'entities entry without identity (R-S33)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['entities'][0].update({'name': 'row'}), 'entities entry with an extra member (R-S33)'),
    ('SemanticDataDictionary', NSDD, lambda d: d.update({'source': copy.deepcopy(jira_source)}), 'NSC SDD with a Jira source (R-S24)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['source'].pop('contractId'), 'NSC source without contractId (R-S25)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['source'].pop('inventorySha256'), 'NSC source without inventorySha256 (R-S24)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['source'].update({'readiness': 'unknown'}), 'readiness outside ready/blocked (R-S25)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['source'].update({'identification': 'name'}), 'NSC source with Jira identification (R-S24)'),
    ('SemanticDataDictionary', NSDD, lambda d: d.update({'sddVersion': 2}), 'NSC SDD with sddVersion 2 (R-S24)'),
    ('SemanticDataDictionary', NSDD, lambda d: d.update({'sddVersion': 3}), 'NSC SDD with sddVersion 3 (R-S24, v1.0)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['things'][0].update({'key': 'th:ent #'}), 'NSC thing key off the stableId pattern (R-S27, R-S39)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['absenceKinds'].remove('empty_array'), 'NSC SDD without empty_array (R-S15)'),
    ('SemanticDataDictionary', NSDD, lambda d: kind('attribute')(d)['source'].pop('valueKind'), 'attribute mapping source without valueKind (R-S24)'),
    ('SemanticDataDictionary', NSDD, lambda d: kind('attribute')(d)['source'].pop('sourceId'), 'attribute mapping source without sourceId (R-S24: null when absent)'),
    ('SemanticDataDictionary', NSDD, lambda d: kind('attribute')(d).update({'source': {'name': 'Team ID', 'itemSha256': kind('attribute')(d)['source']['itemSha256']}}), 'attribute mapping source of a type mapping\'s shape (R-S24)'),
    ('SemanticDataDictionary', NSDD, lambda d: kind('attribute')(d).update({'source': copy.deepcopy(J(SDD)['mappings'][1]['source'])}), 'attribute mapping source of the Jira shape (R-S24)'),
    ('SemanticDataDictionary', NSDD, lambda d: kind('type')(d)['source'].update({'owner': 'ent:#'}), 'type mapping source with owner (R-S24)'),
    ('SemanticDataDictionary', NSDD, lambda d: kind('attribute')(d).update({'jiraType': 'text'}), 'NSC attribute mapping with jiraType'),
    ('SemanticDataDictionary', NSDD, lambda d: kind('attribute')(d).update({'datatype': 'xsd:string'}), 'datatype off R-S28 (integer valueKind as xsd:string)'),
    ('SemanticDataDictionary', NSDD, lambda d: kind('attribute')(d).update({'key': 'att #/Team ID'}), 'key off NSC stableId (R-S27)'),
    ('SemanticDataDictionary', NSDD, lambda d: d.update({'open': ['ent #']}), 'open key off NSC stableId (R-S27)'),
    ('SemanticDataDictionary', NSDD2, lambda d: kind('reference')(d)['source'].pop('target'), 'reference mapping source without target (R-S24)'),
    ('SemanticDataDictionary', NSDD2, lambda d: kind('containment')(d)['source'].pop('attribute'), 'containment mapping source without attribute (R-S24)'),
    ('SemanticDataDictionary', NSDD2, lambda d: kind('containment')(d).update({'source': copy.deepcopy(kind('reference')(d)['source'])}), 'containment mapping source of the reference shape (R-S24)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'source': copy.deepcopy(J(NSDD)['source']), 'entities': copy.deepcopy(J(NSDD)['entities'])}), 'Jira mappings under an NSC source (R-S24)'),
    ('Inventory', NINV, lambda d: d['errors'].append({'code': 'E-SRC-NSC-INVALID', 'nscCode': 'NSC-R01', 'class': 'validity', 'path': '', 'message': 'x'}), 'NSC errors with non-empty objectTypes (R-S25, R-S3)'),
    ('Inventory', NERR, lambda d: d['errors'][0].pop('nscCode'), 'E-SRC-NSC-INVALID without nscCode (R-S25)'),
    ('Inventory', NERR, lambda d: d['source'].pop('system'), 'refused contract source without system: null (R-S25)'),
    ('Inventory', NINV, lambda d: d['source'].update({'format': 'nsc/2.0'}), 'unknown NSC format (R-S25)'),
    ('Inventory', NINV, lambda d: d['source'].pop('contractSha256'), 'NSC source without contractSha256 (R-S25)'),
    ('Inventory', NINV, lambda d: next(f for f in d['flags'] if f['code'] == 'FL-NSC-FINDING').pop('nscCode'), 'FL-NSC-FINDING without nscCode (R-S30)'),
    ('Inventory', NINV, lambda d: d['flags'].append({'code': 'FL-INHERITED-USE', 'key': 'ent:#', 'attributes': ['x']}), 'a Jira-only flag on NSC input (R-S19)'),
    ('Inventory', NINV, lambda d: d['objectTypes'][0].pop('collections'), 'NSC type entry without collections (R-S26)'),
    ('Inventory', NINV, lambda d: d['attributes'][0].update({'type': 'text'}), 'NSC attribute entry with a Jira type (R-S26)'),
    ('Inventory', NINV2, lambda d: next(a for a in d['attributes'] if a['kind'] == 'reference').pop('target'), 'NSC reference entry without target (R-S26)'),
    ('Skeleton', NSK, lambda d: d['source'].pop('contractId'), 'NSC Skeleton source without contractId (R-S34)'),
    ('Skeleton', NSK, lambda d: slot('attribute')(d).update({'jiraType': 'text'}), 'NSC slot with jiraType (R-S34)'),
    ('Skeleton', NSK, lambda d: slot('attribute')(d).pop('valueKind'), 'NSC attribute slot without valueKind (R-S34)'),
    ('Skeleton', NSK, lambda d: slot('attribute')(d).update({'datatype': 'xsd:string'}), 'NSC slot datatype off R-S28 (integer as xsd:string)'),
    ('Skeleton', NSK, lambda d: slot('type')(d).update({'recordClass': 'cco:ont00000853'}), 'NSC meaning field pre-filled (R-S34)'),
    ('Skeleton', NSK, lambda d: slot('attribute')(d).update({'key': 'att #/Team ID'}), 'NSC slot key off stableId (R-S27)'),
    ('Skeleton', NSK2, lambda d: slot('containment')(d).pop('container'), 'NSC containment slot without container (R-S34)'),
    ('Skeleton', NSK, lambda d: d['source'].update({'format': 'jira-assets-import/2021_09_15'}), 'NSC slots under a Jira Skeleton source (R-S34)'),
    ('RerunPlan', NPLAN_SRC, lambda d: d['flags'][0].update({'key': 'ent:#'}), 'FL-SOURCE-CHANGED with a key (R-S32)'),
    ('RerunPlan', NPLAN_SRC, lambda d: d['flags'][0].pop('current'), 'FL-SOURCE-CHANGED without current (R-S32)'),
    ('RerunPlan', NPLAN_ID, lambda d: d['flags'][0].update({'key': None}), 'FL-IDENTITY-CHANGED without a key (R-S33)'),
    ('RerunPlan', NPLAN_ID, lambda d: d['flags'][0]['current'].pop('display'), 'FL-IDENTITY-CHANGED current without display (R-S33)'),
    ('CheckReport', NREP, lambda d: d.update({'status': 'accepted'}), 'NSC report status accepted (R-S14)'),
]: mut(t, p, fn, what)

# N-3 (C-S6 and C-S7 on NSC input): the plans with FL-SOURCE-CHANGED and FL-IDENTITY-CHANGED, and the entities snapshot.
NPLAN_EXT = 'fixtures/witnesses/nsc/rerun-plan-extract.jsonld'
for t, p, fn, what in [
    ('RerunPlan', NPLAN_ID, lambda d: d['flags'][0]['previous'].pop('identity'), 'FL-IDENTITY-CHANGED previous without identity (R-S33: each {identity, display})'),
    ('RerunPlan', NPLAN_ID, lambda d: d['flags'][0]['current'].update({'name': 'row'}), 'FL-IDENTITY-CHANGED current with an extra member (R-S33)'),
    ('RerunPlan', NPLAN_SRC, lambda d: d['flags'][0].update({'previous': 42}), 'FL-SOURCE-CHANGED previous not a contractId (R-S32)'),
    ('RerunPlan', NPLAN_SRC, lambda d: d['flags'][0].update({'current': 'not a stable id'}), 'FL-SOURCE-CHANGED current off the stableId pattern (R-S27, R-S32)'),
    ('RerunPlan', NPLAN_EXT, lambda d: d['unchanged'].append('att #/x'), 'NSC plan key off the stableId pattern (R-S27)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['entities'][0].update({'display': 'att:#/Team%20Name'}), 'entities display neither the contract object nor null (R-S33)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['entities'][0].update({'key': 'ent #'}), 'entities key off the stableId pattern (R-S27, R-S33)'),
    ('SemanticDataDictionary', NSDD, lambda d: d['entities'].append(copy.deepcopy(d['entities'][0])), 'entities with one entity twice (R-S33: one per entity)'),
]: mut(t, p, fn, what)
# The shape C-S6's --previous merge writes for NSC input (R-S17): a mapping moved to `retired` with its record is valid.
retired_nsc = J(NSDD); retired_nsc['retired'] = [retired_nsc['mappings'].pop(1)]
ok(not list(VAL['SemanticDataDictionary'].iter_errors(retired_nsc)), 'an NSC SDD with a retired mapping (R-S17 merge) rejected by sdd-v4')

# R-S30 (N-2 ruling, W-CS1-Δ24): the FL-EXTENSION-IGNORED of nsc/inventory-bad-sampling.jsonld keeps its shape.
NBS = 'fixtures/witnesses/nsc/inventory-bad-sampling.jsonld'
ign = lambda d: next(f for f in d['flags'] if f['code'] == 'FL-EXTENSION-IGNORED')
for fn, what in [
    (lambda d: ign(d).update({'key': 'ent:#'}), 'FL-EXTENSION-IGNORED with a key (R-S30)'),
    (lambda d: ign(d).update({'paths': []}), 'FL-EXTENSION-IGNORED with no paths (R-S30)'),
    (lambda d: ign(d).update({'paths': ['/extensions/other:x/sampling/applied']}), 'FL-EXTENSION-IGNORED path outside nsc-gen:generation (R-S30)'),
]: mut('Inventory', NBS, fn, what)
ok(ign(J(NBS))['paths'] == ['/extensions/nsc-gen:generation/sampling/applied'], 'W-CS1-Δ24: paths are not exactly sampling/applied')

# W-CS3-Δ9 and Δ10 (N-2 corrections): the Skeleton variants are still valid against skeleton-v3; the refusal is R-S23's,
# never the schema's.
import hashlib
d9 = J(NSK); d9['inventorySha256'] = hashlib.sha256(open(os.path.join(ROOT, INV), 'rb').read()).hexdigest()
ok(not list(VAL['Skeleton'].iter_errors(d9)), 'W-CS3-Δ9 variant rejected by skeleton-v3 (the witness says it is valid)')
d10 = J(NSK); d10['source']['contractId'] = 'nsc:sdd-witness:another'
ok(not list(VAL['Skeleton'].iter_errors(d10)), 'W-CS3-Δ10 variant rejected by skeleton-v3')

# SHACL: every SDD witness conforms, except those the spec defines as invalid input; spec-derived graph-level
# corruptions do not.
def shacl(d):
    d = copy.deepcopy(d); d['@context'] = CTX
    g = Graph().parse(data=json.dumps(d), format='json-ld')
    return validate(g, shacl_graph=SHAPES, inference='none')[0]
base = J(SDD)
# W-CS7-Δ6 (spec v0.7, unchanged in v0.8 and v1.0; the file is re-issued as a version-4 SDD by rule T): "minimal/sdd.jsonld with the Name mapping's iceClass replaced by
# cco:ont00001180, Organization, which is not information content". A previous SDD that fails the current checks (R-S17),
# so it must be exactly that document and must not conform (R-S5). Its JSON Schema validity is unaffected (a CURIE).
def recheck_previous():
    d = copy.deepcopy(base)
    next(m for m in d['mappings'] if m['key'] == 'at:Organization/Name')['iceClass'] = 'cco:ont00001180'
    return d
INVALID_BY_SPEC = {'fixtures/witnesses/minimal/sdd-recheck-previous.jsonld': ('W-CS7-Delta6', recheck_previous)}
for f, d in by_type.get('SemanticDataDictionary', []):
    rel = os.path.relpath(f, ROOT).replace(os.sep, '/')
    if rel in INVALID_BY_SPEC:
        wid, build = INVALID_BY_SPEC[rel]
        ok(d == build(), f'SHACL: witness {rel} is not the document {wid} describes')
        ok(not shacl(d), f'SHACL: witness {rel} conforms, but {wid} defines it as invalid (R-S5)')
    else:
        ok(shacl(d), f'SHACL: witness {rel} does not conform')
ok(all(os.path.exists(os.path.join(ROOT, p)) for p in INVALID_BY_SPEC), 'SHACL: a witness the spec defines as invalid is missing')
ok(any('/nsc/' in os.path.relpath(f, ROOT).replace(os.sep, '/') for f, _ in by_type.get('SemanticDataDictionary', [])), 'SHACL: no NSC SDD witness checked')
for fn, what in [
    (lambda d: d['mappings'][0].update({'recordClass': 'cco:ont00001180'}), 'recordClass not an ICE class (R-S5)'),
    (lambda d: attr(d).update({'iceClass': 'cco:ont99999999'}), 'iceClass not in the term list (R-S6)'),
    (lambda d: d['mappings'][0].pop('acceptance'), 'mapping without acceptance'),
    (lambda d: d.update({'open': [d['mappings'][0]['key']]}), 'a key both mapped and open'),
    (lambda d: d['mappings'][0]['acceptance'].update({'decision': 'approved'}), 'decision outside the enumeration'),
    (lambda d: attr(d).update({'valueProperty': 'cco:ont00001765'}), 'a sdd:valueProperty triple (closed attribute shape, v0.5)'),
    (lambda d: d.update({'sddVersion': 1}), 'sddVersion 1 (R-S24)'),
    (lambda d: d.update({'sddVersion': 2}), 'sddVersion 2 (R-S24, v0.8)'),
    (lambda d: d.update({'sddVersion': 3}), 'sddVersion 3 (R-S24, v1.0)'),
    (lambda d: d['absenceKinds'].remove('empty_array'), 'absenceKinds without empty_array (R-S15, v0.8)'),
    (lambda d: d['environment'].update({'contextIri': CTX_V1}), 'environment.contextIri sdd-v1 (v0.8)'),
    (lambda d: d['environment'].update({'contextIri': CTX_IRI}), 'environment.contextIri sdd-v2 (v1.0)'),
    (lambda d: d['things'][0].update({'class': 'cco:ont99999999'}), 'thing class not in the term list (R-S36)'),
    (lambda d: d['things'][0].update({'confirmation': {'by': 'Aaron Damiano', 'at': '2026-10-27T18:00:00Z'}}), 'a thing not classed as information content with a confirmation (R-S38)'),
    (lambda d: d['things'][0].update({'class': 'cco:ont00000853'}), 'a thing classed as information content without a confirmation (R-S38)'),
    (lambda d: d['things'][0]['acceptance'].update({'decision': 'approved'}), 'thing decision outside the enumeration'),
    (lambda d: attr(d).update({'role': 'names'}), 'role outside designates/prescribes/describes (R-S37)'),
    (lambda d: attr(d).update({'relation': 'cco:ont00001180'}), 'attribute relation not an object property (R-S42)'),
    (lambda d: d.update({'entities': copy.deepcopy(J(NSDD)['entities'])}), 'a Jira SDD with an entities snapshot (R-S33)'),
]:
    d = copy.deepcopy(base); fn(d); ok(not shacl(d), f'SHACL: corruption conforms: {what}')
# R-S38 positively: a thing classed as information content with its confirmation conforms (W-CS6-Delta23's shape).
d = copy.deepcopy(base); d['things'][0].update({'class': 'cco:ont00000853', 'confirmation': {'by': 'Aaron Damiano', 'at': '2026-10-27T18:00:00Z'}})
ok(shacl(d), 'SHACL: an information-content thing with its confirmation does not conform (R-S38)')
ok(any(t.get('confirmation') for _, w in by_type.get('SemanticDataDictionary', []) for t in w['things'] + w['retiredThings']), 'SHACL: no SDD witness with a confirmation checked')
ok(any(w['retiredThings'] for _, w in by_type.get('SemanticDataDictionary', [])), 'SHACL: no SDD witness with retiredThings checked')
nbase = J(NSDD); nbase2 = J(NSDD2)
ok(shacl(retired_nsc), 'SHACL: an NSC SDD with a retired mapping (R-S17 merge) does not conform')
for b, fn, what in [
    (nbase, lambda d: d.pop('entities'), 'NSC SDD without entities (R-S33)'),
    (nbase, lambda d: d.update({'source': copy.deepcopy(jira_source)}), 'NSC SDD with a Jira source (R-S24)'),
    (nbase, lambda d: kind('attribute')(d)['source'].pop('valueKind'), 'NSC attribute mapping source without valueKind (R-S24)'),
    (nbase, lambda d: kind('attribute')(d).update({'source': copy.deepcopy(J(SDD)['mappings'][1]['source'])}), 'NSC attribute mapping source of the Jira shape (R-S24)'),
    (nbase, lambda d: kind('attribute')(d).update({'iceClass': 'cco:ont00001180'}), 'NSC iceClass not an ICE class (R-S5)'),
    (nbase, lambda d: kind('type')(d).update({'referentClass': 'cco:ont99999999'}), 'NSC referentClass not in the term list (R-S7)'),
    (nbase, lambda d: kind('attribute')(d).update({'key': 'att #/Team ID'}), 'NSC key off stableId (R-S27)'),
    (nbase, lambda d: d.update({'sddVersion': 2}), 'NSC sddVersion 2 (R-S24)'),
    (nbase, lambda d: d.update({'sddVersion': 3}), 'NSC sddVersion 3 (R-S24, v1.0)'),
    (nbase, lambda d: d['things'][0].update({'class': 'cco:ont99999999'}), 'NSC thing class not in the term list (R-S36)'),
    (nbase2, lambda d: kind('containment')(d)['source'].pop('attribute'), 'NSC containment source without attribute (R-S24)'),
    (nbase2, lambda d: kind('reference')(d).update({'relation': 'cco:ont00001180'}), 'NSC relation not an object property (R-S7)'),
]:
    d = copy.deepcopy(b); fn(d); ok(not shacl(d), f'SHACL: corruption conforms: {what}')

print(f'{n} checks, {len(fails)} failed')
for f in fails: print('FAIL', f)
sys.exit(1 if fails else 0)
