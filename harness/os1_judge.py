"""Independent judge for OS-1 (artifact JSON Schemas + SDD SHACL shapes), spec v0.8.

Written by the judge, not the schemas' author. Uses Python `jsonschema` (Draft 2020-12) and pyshacl, neither of which
the author's Node test uses. Checks: every current witness (fixtures/witnesses/**, the NSC ones included) validates
against the schema for its @type; corruptions designed here from the spec (not taken from the author's test) are
rejected; every SDD witness conforms to the SHACL shapes, and SHACL-relevant corruptions do not.

Spec v0.8 (prop-007, R-S16, R-S24, R-S27, R-S34): context sdd-v2.jsonld; schemas inventory-v2, skeleton-v3, sdd-v3,
prompt-set-v2, check-report-v3, rerun-plan-v2; shapes sdd-v3. The Inventory, Skeleton and SDD schemas and the shapes
branch on source.format (Jira input or NSC input).

    python -I harness/os1_judge.py <repo root>        (needs: jsonschema, pyshacl, rdflib)
"""
import copy, glob, json, os, sys
from jsonschema import Draft202012Validator
from rdflib import Graph
from pyshacl import validate

ROOT = sys.argv[1]
J = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
CTX_IRI = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld'
CTX_V1 = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v1.jsonld'
# SDD v0.8: the artifact schema version of each @type.
VERSION = {'inventory': 2, 'skeleton': 3, 'prompt-set': 2, 'check-report': 3, 'rerun-plan': 2, 'sdd': 3}
SCHEMA = {t: J(f'schemas/{f}-v{VERSION[f]}.schema.json') for t, f in [('Inventory', 'inventory'), ('Skeleton', 'skeleton'), ('PromptSet', 'prompt-set'), ('CheckReport', 'check-report'), ('RerunPlan', 'rerun-plan'), ('SemanticDataDictionary', 'sdd')]}
VAL = {t: Draft202012Validator(s) for t, s in SCHEMA.items()}
for s in SCHEMA.values(): Draft202012Validator.check_schema(s)
CTX = J('context/sdd-v2.jsonld')['@context']
SHAPES = Graph().parse(os.path.join(ROOT, 'shapes/sdd-v3.shacl.ttl'), format='turtle')
fails, n = [], 0
def ok(cond, what):
    global n; n += 1
    if not cond: fails.append(what)

# Every schema fixes the bundled context (R-S16): the v0.8 IRI, never the historical one.
for t, s in SCHEMA.items():
    ok(json.dumps(s).count(CTX_IRI) >= 1 and CTX_V1 not in json.dumps(s), f'schema for {t} does not fix the sdd-v2 context')

witnesses = [f for f in sorted(glob.glob(os.path.join(ROOT, 'fixtures/witnesses/**/*.jsonld'), recursive=True)) if 'superseded' not in f]
by_type = {}
for f in witnesses:
    d = json.load(open(f, encoding='utf-8')); t = d.get('@type'); by_type.setdefault(t, []).append((f, d))
    errs = sorted(VAL[t].iter_errors(d), key=str) if t in VAL else ['no schema for @type ' + str(t)]
    ok(not errs, f'witness {os.path.relpath(f, ROOT)} rejected: {str(errs[0])[:160] if errs else ""}')
nsc = [os.path.relpath(f, ROOT).replace(os.sep, '/') for f in witnesses if os.sep + 'nsc' + os.sep in f]
print('witnesses per type:', {t: len(v) for t, v in by_type.items()}, f'(NSC: {len(nsc)})')
ok(len(nsc) >= 20, f'only {len(nsc)} NSC witnesses found')

# The historical (v0.7) artifacts are not current: every superseded/v7 file is rejected by the v0.8 schema for its type.
for f in sorted(glob.glob(os.path.join(ROOT, 'fixtures/witnesses/superseded/v7/**/*.jsonld'), recursive=True)):
    d = json.load(open(f, encoding='utf-8'))
    ok(any(True for _ in VAL[d['@type']].iter_errors(d)), f'v0.7 artifact {os.path.relpath(f, ROOT)} accepted by the v0.8 schema')

def rejects(t, d, what):
    ok(any(True for _ in VAL[t].iter_errors(d)), f'{t}: corruption accepted: {what}')
def mut(t, path, fn, what):
    d = copy.deepcopy(J(path)); fn(d); rejects(t, d, what)

# Corruptions derived from the spec text (R-S2, R-S3, R-S5, R-S9, R-S14, R-S15, R-S16, R-S18, R-S19, R-S21, R-S24).
SDD = 'fixtures/witnesses/minimal/sdd.jsonld'; REP = 'fixtures/witnesses/minimal/check-report.jsonld'; BAD = 'fixtures/witnesses/minimal/bad-check-report.jsonld'
INV = 'fixtures/witnesses/minimal/inventory.jsonld'; SK = 'fixtures/witnesses/minimal/skeleton.jsonld'; PLAN = 'fixtures/witnesses/minimal/rerun-plan.jsonld'; PS = 'fixtures/witnesses/minimal/prompt-set.jsonld'
attr = lambda d: next(m for m in d['mappings'] if m['kind'] == 'attribute')
for t, p, fn, what in [
    ('SemanticDataDictionary', SDD, lambda d: d.update({'@context': 'https://example.org/ctx.jsonld'}), 'foreign @context (R-S16)'),
    ('SemanticDataDictionary', SDD, lambda d: d.update({'@context': CTX_V1}), 'historical @context sdd-v1 (R-S16, v0.8)'),
    ('SemanticDataDictionary', SDD, lambda d: d['environment'].update({'contextIri': CTX_V1}), 'environment.contextIri sdd-v1 (v0.8)'),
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
    ('SemanticDataDictionary', SDD, lambda d: d.update({'entities': []}), 'a Jira SDD with an entities snapshot (R-S33 is NSC input only)'),
    ('CheckReport', REP, lambda d: d.update({'@context': CTX_V1}), 'historical @context sdd-v1 (R-S16, v0.8)'),
    ('CheckReport', REP, lambda d: d.update({'status': 'rejected'}), 'rejected with no errors (R-S14)'),
    ('CheckReport', BAD, lambda d: d.update({'status': 'validated'}), 'validated with errors (R-S14)'),
    ('CheckReport', BAD, lambda d: d['errors'][0].pop('message'), 'error without message (R-S21)'),
    ('CheckReport', BAD, lambda d: d['errors'][0].update({'code': 'E-CHK-MADE-UP'}), 'unknown error code'),
    ('CheckReport', REP, lambda d: d.update({'round': 0}), 'round 0'),
    ('Inventory', INV, lambda d: d.update({'@context': CTX_V1}), 'historical @context sdd-v1 (R-S16, v0.8)'),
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
ok(not list(VAL['SemanticDataDictionary'].iter_errors(retired_nsc)), 'an NSC SDD with a retired mapping (R-S17 merge) rejected by sdd-v3')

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
# W-CS7-Δ6 (spec v0.7, unchanged in v0.8): "minimal/sdd.jsonld with the Name mapping's iceClass replaced by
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
    (lambda d: d['absenceKinds'].remove('empty_array'), 'absenceKinds without empty_array (R-S15, v0.8)'),
    (lambda d: d['environment'].update({'contextIri': CTX_V1}), 'environment.contextIri sdd-v1 (v0.8)'),
    (lambda d: d.update({'entities': copy.deepcopy(J(NSDD)['entities'])}), 'a Jira SDD with an entities snapshot (R-S33)'),
]:
    d = copy.deepcopy(base); fn(d); ok(not shacl(d), f'SHACL: corruption conforms: {what}')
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
    (nbase2, lambda d: kind('containment')(d)['source'].pop('attribute'), 'NSC containment source without attribute (R-S24)'),
    (nbase2, lambda d: kind('reference')(d).update({'relation': 'cco:ont00001180'}), 'NSC relation not an object property (R-S7)'),
]:
    d = copy.deepcopy(b); fn(d); ok(not shacl(d), f'SHACL: corruption conforms: {what}')

print(f'{n} checks, {len(fails)} failed')
for f in fails: print('FAIL', f)
sys.exit(1 if fails else 0)
