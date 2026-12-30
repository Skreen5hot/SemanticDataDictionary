// Artifact schema test (SDD OS-1). Node, no dependencies. Usage: node src/test/schemas.mjs (from anywhere).
//
// 1. Every current witness (fixtures/witnesses/**/*.jsonld outside superseded/, the NSC ones under nsc/ included)
//    validates against the schema for its @type. SDD v1.0 (prop-008; R-S16, R-S24): schemas/inventory-v2, skeleton-v3,
//    prompt-set-v3, check-report-v4, rerun-plan-v2 and sdd-v4 (.schema.json); an SDD in context sdd-v3.jsonld, every
//    other artifact in sdd-v2.jsonld. Every v0.7 artifact (superseded/v7/) and every version-3 SDD, PromptSet v2 and
//    CheckReport v3 of v0.8.1 (superseded/v8/) MUST fail them.
// 2. Artifacts the core emits but no witness file holds (errored inventories, oversize PromptSet warnings, rejected
//    CheckReports for every R-S21 code family) are produced in-process by src/core and validated too.
// 3. Corrupted artifacts MUST fail.
// 4. shapes/sdd-v4.shacl.ttl: its generated term lists equal those re-derived from ontology/term-list.json. The SHACL
//    engine run is src/test/shacl.py (pySHACL), which validates every version-4 SDD witness against the shapes.
//
// Validation uses the core's own JSON Schema subset (src/core/jsonschema.mjs; v1.0 adds uniqueItems, allOf, anyOf and
// oneOf). The schemas use one keyword it does not implement, `minimum`; a supplementary walker below checks exactly
// that (and uniqueItems again, and the R-S1 key order of closed objects, through allOf and through the anyOf and oneOf
// branches the instance matches). Any other keyword in a schema fails the test.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validate } from '../core/jsonschema.mjs';
import { parseSchema } from '../core/parse.mjs';
import { buildPrompts } from '../core/prompt.mjs';
import { checkProposal, extractAnswer } from '../core/check.mjs';
import { indexTerms } from '../core/terms.mjs';
import { canonicalBytes, cmp } from '../core/canonical.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const P = (...xs) => path.join(ROOT, ...xs);
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const clone = (v) => JSON.parse(JSON.stringify(v));

const TYPES = {
  Inventory: 'inventory',
  Skeleton: 'skeleton',
  PromptSet: 'prompt-set',
  CheckReport: 'check-report',
  RerunPlan: 'rerun-plan',
  SemanticDataDictionary: 'sdd',
};
const VERSION = { inventory: 2, skeleton: 3, 'prompt-set': 3, 'check-report': 4, 'rerun-plan': 2, sdd: 4 }; // SDD v1.0 (prop-008, R-S24)
const SCHEMAS = Object.fromEntries(Object.entries(TYPES).map(([t, n]) => [t, readJson(P('schemas', `${n}-v${VERSION[n]}.schema.json`))]));
const CTX_V1 = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v1.jsonld';
const CTX_V2 = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld';
const CTX_V3 = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v3.jsonld';

let failures = 0;
const fail = (msg) => { failures++; console.log('FAIL ' + msg); };

// ---------- keyword audit ----------
const CORE_KEYWORDS = new Set(['$ref', 'type', 'enum', 'const', 'minLength', 'maxLength', 'pattern', 'required', 'properties',
  'additionalProperties', 'items', 'minItems', 'if', 'then', 'else', 'uniqueItems', 'allOf', 'anyOf', 'oneOf']);
const ANNOTATIONS = new Set(['$schema', '$id', 'title', 'description', '$defs']);
const SUPPLEMENT = new Set(['minimum']);
const used = new Set();
function audit(s, where) {
  if (typeof s === 'boolean') return;
  for (const [k, v] of Object.entries(s)) {
    used.add(k);
    if (!CORE_KEYWORDS.has(k) && !ANNOTATIONS.has(k) && !SUPPLEMENT.has(k)) fail(`${where}: keyword ${k} is neither in the core subset nor in the supplement`);
    if (k === 'properties' || k === '$defs') for (const [n, sub] of Object.entries(v)) audit(sub, `${where}/${k}/${n}`);
    else if (['items', 'additionalProperties', 'if', 'then', 'else'].includes(k) && typeof v === 'object') audit(v, `${where}/${k}`);
    else if (['allOf', 'anyOf', 'oneOf'].includes(k)) v.forEach((sub, i) => audit(sub, `${where}/${k}/${i}`));
  }
}
for (const [t, s] of Object.entries(SCHEMAS)) audit(s, TYPES[t]);

// ---------- supplementary walker: minimum, uniqueItems, closed-object key order ----------
function resolve(root, ref) {
  return ref.slice(2).split('/').reduce((n, p) => n[p.replace(/~1/g, '/').replace(/~0/g, '~')], root);
}
function supplement(root, instance) {
  const errs = [];
  const walk = (s, v, ptr) => {
    if (s === true || s === false || s === undefined) return;
    if (s.$ref) walk(resolve(root, s.$ref), v, ptr);
    if (typeof s.minimum === 'number' && typeof v === 'number' && v < s.minimum) errs.push(`${ptr} minimum`);
    if (s.uniqueItems === true && Array.isArray(v)) {
      const seen = new Set(v.map((x) => JSON.stringify(x)));
      if (seen.size !== v.length) errs.push(`${ptr} uniqueItems`);
    }
    if (s.if !== undefined) {
      const ifOk = validate({ ...s.if, $defs: root.$defs }, v).length === 0;
      walk(ifOk ? s.then : s.else, v, ptr);
    }
    const matches = (sub) => validate({ ...sub, $defs: root.$defs }, v).length === 0;
    for (const sub of s.allOf || []) walk(sub, v, ptr);
    for (const sub of [...(s.anyOf || []), ...(s.oneOf || [])]) if (matches(sub)) walk(sub, v, ptr);
    const isObj = v !== null && typeof v === 'object' && !Array.isArray(v);
    if (isObj && s.properties) {
      if (s.additionalProperties === false) {
        const order = Object.keys(s.properties);
        const idx = Object.keys(v).map((k) => order.indexOf(k)).filter((i) => i >= 0);
        if (idx.some((x, i) => i > 0 && x < idx[i - 1])) errs.push(`${ptr} key order (R-S1)`);
      }
      for (const [k, sub] of Object.entries(s.properties)) if (k in v) walk(sub, v[k], `${ptr}/${k}`);
    }
    if (Array.isArray(v) && s.items !== undefined && typeof s.items === 'object') v.forEach((x, i) => walk(s.items, x, `${ptr}/${i}`));
  };
  walk(root, instance, '');
  return errs;
}

function check(doc) {
  const schema = SCHEMAS[doc && doc['@type']];
  if (!schema) return [`no schema for @type ${doc && doc['@type']}`];
  return [...validate(schema, doc).map((e) => `${e.pointer} ${e.keyword} ${JSON.stringify(e.detail)}`), ...supplement(schema, doc)];
}

const counts = {};
const tally = (group, type) => { const k = `${group} ${type}`; counts[k] = (counts[k] || 0) + 1; };
// Optional: SDD_SCHEMA_DUMP=<dir> writes every case (pass/<n>.json, fail/<n>.json) for cross-checking with another validator.
const DUMP = process.env.SDD_SCHEMA_DUMP;
let dumped = 0;
const dump = (kind, label, doc) => {
  if (!DUMP) return;
  fs.mkdirSync(path.join(DUMP, kind), { recursive: true });
  fs.writeFileSync(path.join(DUMP, kind, `${dumped++}.json`), JSON.stringify({ label, doc }));
};
function mustPass(label, doc, group) {
  dump('pass', label, doc);
  const errs = check(doc);
  if (errs.length) fail(`${label}: ${errs.slice(0, 3).join('; ')}`);
  else tally(group, doc['@type']);
}

// ---------- 1. witnesses ----------
const witnessFiles = [];
(function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'superseded') scan(p); } else if (e.name.endsWith('.jsonld')) witnessFiles.push(p);
  }
})(P('fixtures', 'witnesses'));
for (const f of witnessFiles.sort()) {
  const bytes = fs.readFileSync(f);
  const doc = JSON.parse(bytes.toString('utf8'));
  if (Buffer.compare(Buffer.from(canonicalBytes(doc)), bytes) !== 0) fail(`${path.relative(ROOT, f)} is not R-S1 canonical bytes`);
  mustPass(path.relative(ROOT, f), doc, 'witness');
}
// v0.7 artifacts (context sdd-v1, sddVersion 2, Skeletons without source) are historical: none validates now.
let historical = 0;
for (const f of fs.readdirSync(P('fixtures', 'witnesses', 'superseded', 'v7'), { recursive: true }).filter((x) => String(x).endsWith('.jsonld'))) {
  const doc = readJson(P('fixtures', 'witnesses', 'superseded', 'v7', String(f)));
  if (check(doc).length === 0) fail(`v0.7 artifact superseded/v7/${f} validates against the v1.0 schema`); else historical++;
}
// v0.8.1 artifacts whose format v1.0 changed (SDD v3, PromptSet v2, CheckReport v3) are historical too (R-S24).
let historical8 = 0;
for (const f of fs.readdirSync(P('fixtures', 'witnesses', 'superseded', 'v8'), { recursive: true }).filter((x) => String(x).endsWith('.jsonld'))) {
  const doc = readJson(P('fixtures', 'witnesses', 'superseded', 'v8', String(f)));
  if (!['SemanticDataDictionary', 'PromptSet', 'CheckReport'].includes(doc['@type'])) continue;
  if (check(doc).length === 0) fail(`v0.8.1 artifact superseded/v8/${f} validates against the v1.0 schema`); else historical8++;
}

// ---------- 2. derived artifacts produced by the core ----------
const termList = readJson(P('ontology', 'term-list.json'));
const terms = indexTerms(termList);
const template = fs.readFileSync(P('spec', 'prompt-template-v4.txt'), 'utf8'); // R-S11 (v1.0)
const proposalSchema = readJson(P('schemas', 'proposal-v3.schema.json'));
const atlassian = readJson(P('vendor', 'atlassian', 'assets-import-schema-2021_09_15.json'));
const W = (p) => fs.readFileSync(P('fixtures', 'witnesses', p));

// 2a. errored inventories: every invalid fixture. (v0.8, R-S25 N-2 ruling: bytes that are not JSON are E-USAGE, exit 2,
// with no Inventory, for either format (W-CS1-Δ25, W-CS7-Δ14). No Inventory from non-JSON bytes is an artifact any
// more, so none is derived here; tools/run-witnesses.mjs judges the refusal through the CLI.)
const invalidDir = P('fixtures', 'jira-assets', 'invalid');
for (const f of fs.readdirSync(invalidDir).filter((x) => x.endsWith('.json')).sort()) {
  const inv = parseSchema(fs.readFileSync(path.join(invalidDir, f)), atlassian);
  if (inv.errors.length === 0) fail(`invalid/${f} parsed without errors`);
  mustPass(`errored inventory from invalid/${f}`, inv, 'derived');
}
for (const f of ['hostile-separators.json', 'synthetic-it-assets.json', 'minimal-organization-v3-removed.json']) {
  mustPass(`inventory from ${f}`, parseSchema(fs.readFileSync(P('fixtures', 'jira-assets', f)), atlassian), 'derived');
}

// 2b. PromptSets: oversize warnings (W-CS3-Δ4), two batches (W-CS3-Δ2), a key subset (W-CS3-Δ3).
const fullSk = W('full/skeleton.jsonld'), fullInv = W('full/inventory.jsonld');
const minSk = W('minimal/skeleton.jsonld'), minInv = W('minimal/inventory.jsonld');
const ps = (o) => buildPrompts({ template, terms, ...o }).promptSet;
const DT = 4805; // Δ_T (v1.0, R-S12)
const DC = -1839; // Δ_C (v1.1, the CCO 2.2 CATALOGUE; SDD §11, The CCO 2.2 move): W-CS3-Δ2's and W-CS3-Δ4's budgets move by it
const oversize = ps({ skeletonBytes: fullSk, inventoryBytes: fullInv, budget: 63700 + DT + DC });
if (oversize.warnings.length !== 5) fail('budget 63700 + Δ_T + Δ_C should give 5 W-PROMPT-OVERSIZE warnings');
mustPass('PromptSet budget 63700 + Δ_T + Δ_C', oversize, 'derived');
mustPass('PromptSet budget 69000 + Δ_T + Δ_C', ps({ skeletonBytes: fullSk, inventoryBytes: fullInv, budget: 69000 + DT + DC }), 'derived');
mustPass('PromptSet --keys', ps({ skeletonBytes: minSk, inventoryBytes: minInv, keys: ['at:Organization/Cost Center'] }), 'derived');
const lines8 = ps({ skeletonBytes: fullSk, inventoryBytes: fullInv, maxLines: 8 });
if (lines8.warnings.length !== 1 || lines8.warnings[0].code !== 'W-PROMPT-LINES') fail('--max-lines 8 should give one W-PROMPT-LINES');
mustPass('PromptSet --max-lines 8 (W-PROMPT-LINES)', lines8, 'derived');
const both = ps({ skeletonBytes: fullSk, inventoryBytes: fullInv, budget: 63700 + DT + DC, maxLines: 8 });
if (!both.warnings.some((w) => w.code === 'W-PROMPT-LINES') || !both.warnings.some((w) => w.code === 'W-PROMPT-OVERSIZE')) fail('both limits: both warnings');
mustPass('PromptSet both limits (W-PROMPT-OVERSIZE and W-PROMPT-LINES)', both, 'derived');
mustPass('PromptSet --previous', ps({ skeletonBytes: minSk, inventoryBytes: minInv, previousBytes: W('minimal/sdd-things.jsonld') }), 'derived');

// 2c. CheckReports, one per R-S21 code family, from mutated pastes against the minimal prompt.
const minPrompt = W('minimal/prompt.txt');
const goodAnswer = extractAnswer(W('minimal/proposal-pasted.txt').toString('utf8'));
const report = (paste, sk = minSk, prompt = minPrompt) =>
  checkProposal({ skeletonBytes: sk, promptBytes: prompt, pasteBytes: new TextEncoder().encode(paste), proposalSchema, terms });
const withAnswer = (f) => { const a = clone(goodAnswer); f(a); return JSON.stringify(a); };
const m = (a, key) => a.mappings.find((x) => x.key === key);
const reportCases = [
  ['E-CHK-JSON', 'no JSON here'],
  ['E-CHK-SHAPE', withAnswer((a) => { a.mappings = {}; })],
  ['E-CHK-SKELETON', withAnswer((a) => { a.skeletonSha256 = '0'.repeat(64); })],
  ['E-CHK-BATCH', withAnswer((a) => { a.batch = '2/2'; })],
  ['E-CHK-DUPLICATE+E-CHK-UNKNOWN-KEY', withAnswer((a) => { a.mappings.push(clone(m(a, 'at:Organization/Name')), { key: 'at:Organization/Budget', iceClass: 'cco:ont00001014', rationale: 'x' }); })],
  ['E-CHK-MISSING', withAnswer((a) => { a.mappings = a.mappings.filter((x) => x.key !== 'at:Organization/Cost Center'); })],
  ['E-CHK-TERM', withAnswer((a) => { m(a, 'at:Organization/Name').iceClass = 'cco:ont99999999'; })],
  ['E-CHK-KIND', withAnswer((a) => { m(a, 'at:Organization/Name').iceClass = 'cco:ont00001808'; })],
  ['E-CHK-CATEGORY', withAnswer((a) => { m(a, 'ot:Organization').recordClass = 'cco:ont00001180'; })],
  ['E-CHK-HUMAN-FIELD', withAnswer((a) => { m(a, 'at:Organization/Cost Center').nullEquivalents = ['N/A']; })],
  ['E-CHK-FIELDS', withAnswer((a) => { delete m(a, 'at:Organization/Name').role; })],
  ['W-CHK-GENERIC', withAnswer((a) => { m(a, 'ot:Organization').referentClass = 'bfo:BFO_0000001'; a.things[0].class = 'bfo:BFO_0000001'; })],
  ['W-CHK-GENERIC+W-CHK-THING-ICE', withAnswer((a) => { m(a, 'ot:Organization').referentClass = 'cco:ont00000958'; a.things[0].class = 'cco:ont00000958'; })],
  ['W-CHK-GENERIC (iceClass)', withAnswer((a) => { m(a, 'at:Organization/Name').iceClass = 'cco:ont00000958'; })],
  // v1.0 (R-S36, R-S37, R-S10)
  ['E-CHK-THING-ID', withAnswer((a) => { a.things.push(clone(a.things[0])); })],
  ['E-CHK-EVIDENCE', withAnswer((a) => { a.things[0].evidence = ['at:Organization/Budget']; })],
  ['E-CHK-REFERENT', withAnswer((a) => { m(a, 'ot:Organization').referent = 't7'; })],
  ['E-CHK-REFERENT-CLASS', withAnswer((a) => { a.things[0].class = 'cco:ont00001262'; })],
  ['E-CHK-ABOUT', withAnswer((a) => { m(a, 'at:Organization/Name').about = 't9'; })],
  ['E-CHK-ROLE', withAnswer((a) => { m(a, 'at:Organization/Name').about = 'record'; })],
  ['E-CHK-HUMAN-FIELD (relation)', withAnswer((a) => { m(a, 'at:Organization/Name').relation = 'bfo:BFO_0000178'; })],
  ['E-CHK-KIND (class)', withAnswer((a) => { a.things[0].class = 'cco:ont00001808'; })],
  ['E-CHK-TERM (class)', withAnswer((a) => { a.things[0].class = 'cco:ont99999999'; })],
];
for (const [label, paste] of reportCases) {
  const r = report(paste);
  const codes = [...r.errors, ...r.warnings].map((e) => e.code).join(',');
  if (!label.split(' ')[0].split('+').every((c) => codes.split(',').includes(c))) fail(`${label}: report codes ${codes}`);
  mustPass(`CheckReport ${label}`, r, 'derived');
}
// 2c''. v1.0 reports that need another prompt: a known referent (previousSddSha256 set), the Agent warning, ranges.
{
  const known = report(W('full/proposal-server-known.txt').toString('utf8'), fullSk, W('full/prompt-server.txt'));
  if (known.status !== 'validated' || typeof known.previousSddSha256 !== 'string') fail('known referent report');
  mustPass('CheckReport with previousSddSha256 (known referent)', known, 'derived');
  const fullPrompt = W('full/prompt.txt');
  const fv = extractAnswer(W('full/proposal-valid.txt').toString('utf8'));
  const fcase = (label, f) => {
    const a = clone(fv); f(a);
    const r = report(JSON.stringify(a), fullSk, fullPrompt);
    const codes = [...r.errors, ...r.warnings].map((e) => e.code);
    if (!label.split('+').every((c) => codes.includes(c))) fail(`full ${label}: report codes ${codes.join(',')}`);
    mustPass(`CheckReport (full) ${label}`, r, 'derived');
  };
  // W-CS4-Δ33 (v1.1, Q-CCO-1 option B): uses, not receives, which CCO 2.2 gives a range that Organization fails.
  fcase('W-CHK-RANGE-AGENT+W-CHK-THING-ICE', (a) => { m(a, 'at:Person/Department').relation = 'cco:ont00001813'; });
  fcase('E-CHK-RANGE', (a) => { m(a, 'at:Person/Department').relation = 'cco:ont00001984'; });
  fcase('E-CHK-CATEGORY', (a) => { m(a, 'ot:Organization').recordClass = 'cco:ont00001180'; });
  fcase('E-CHK-KIND', (a) => { m(a, 'ct:ot:Hard Drive').relation = 'bfo:BFO_0000001'; });
  const batch2 = report(W('full/proposal-batch2.txt').toString('utf8'), fullSk, W('full/prompt-2-of-2.txt'));
  if (!batch2.warnings.some((w) => w.code === 'W-CHK-RANGE-UNRESOLVED')) fail('batch 2: W-CHK-RANGE-UNRESOLVED');
  mustPass('CheckReport W-CHK-RANGE-UNRESOLVED', batch2, 'derived');
}
// 2c'. (rc.3) The same keyed codes on NSC input: their keys are stableIds (R-S27), which check-report-v3 admits for
// E-CHK-CATEGORY, E-CHK-RANGE, W-CHK-GENERIC, W-CHK-ICE-REFERENT and W-CHK-RANGE-UNRESOLVED as it does for Jira keys.
{
  const nscCase = (label, dir, f, keys = null) => {
    const sk = W(`nsc/skeleton${dir}.jsonld`), inv = W(`nsc/inventory${dir}.jsonld`);
    const good = extractAnswer(W(`nsc/proposal${dir === '' ? '-pasted' : dir}.txt`).toString('utf8'));
    const { prompts } = buildPrompts({ skeletonBytes: sk, inventoryBytes: inv, template, terms, keys });
    const a = clone(good);
    if (keys) { a.mappings = a.mappings.filter((x) => keys.includes(x.key)); a.batch = '1/1'; }
    f(a);
    const r = report(JSON.stringify(a), sk, prompts[0].bytes);
    const codes = [...r.errors, ...r.warnings].map((e) => e.code);
    if (!label.split('+').every((c) => codes.includes(c))) fail(`NSC ${label}: report codes ${codes.join(',')}`);
    const keyed = [...r.errors, ...r.warnings].filter((e) => label.split('+').includes(e.code));
    if (!keyed.every((e) => /^(ent|att):/.test(e.key))) fail(`NSC ${label}: expected NSC keys, got ${keyed.map((e) => e.key).join(',')}`);
    mustPass(`CheckReport (NSC) ${label}`, r, 'derived');
  };
  // The one-entity contract (ent:#), as the registrar's report reproduced it.
  // v1.0: a warning on a referent's class is the thing's (key t1); W-CHK-GENERIC keyed by an NSC key is on recordClass or iceClass.
  nscCase('W-CHK-GENERIC', '', (a) => { m(a, 'ent:#').recordClass = 'cco:ont00000958'; });
  nscCase('W-CHK-GENERIC', '', (a) => { m(a, 'att:#/Team%20Name').iceClass = 'cco:ont00000958'; });
  nscCase('E-CHK-CATEGORY', '', (a) => { m(a, 'ent:#').recordClass = 'cco:ont00001180'; });
  // Two entities with a reference (att:team/lead, Team -> Person).
  nscCase('E-CHK-CATEGORY', '-two-entities', (a) => { m(a, 'att:team/name').iceClass = 'cco:ont00001180'; });
  // member part of (bfo:BFO_0000129): domain and range material entity; a process (bfo:BFO_0000015) fails the range.
  nscCase('E-CHK-RANGE', '-two-entities', (a) => {
    m(a, 'att:team/lead').relation = 'bfo:BFO_0000129';
    const p = m(a, 'ent:person'); p.referentClass = 'bfo:BFO_0000015'; a.things.find((t) => t.id === p.referent).class = 'bfo:BFO_0000015';
  });
  nscCase('W-CHK-RANGE-UNRESOLVED', '-two-entities', (a) => { m(a, 'att:team/lead').relation = 'bfo:BFO_0000129'; }, ['att:team/lead']);
}
// W-CS4-Δ10 (all-BFO injection on the full fixture: CATEGORY, KIND, GENERIC at scale).
{
  const { prompts } = buildPrompts({ skeletonBytes: fullSk, inventoryBytes: fullInv, template, terms });
  const skSha = readJson(P('fixtures', 'witnesses', 'full', 'check-report-valid.jsonld')).skeletonSha256;
  const slots = JSON.parse(fullSk.toString('utf8')).slots;
  const types = slots.filter((s) => s.kind === 'type').map((s) => s.key);
  const idOf = (k) => `t${types.indexOf(k) + 1}`;
  const ownerOf = new Map(JSON.parse(fullInv.toString('utf8')).attributes.map((x) => [x.key, x.owner]));
  const things = types.map((k) => ({ id: idOf(k), class: 'bfo:BFO_0000001', label: k, evidence: [k], rationale: 'x' }));
  const mapping = (s) => (s.kind === 'type' ? { key: s.key, referent: idOf(s.key), recordClass: 'bfo:BFO_0000001', referentClass: 'bfo:BFO_0000001', rationale: 'x' }
    : s.kind === 'attribute' ? { key: s.key, about: idOf(ownerOf.get(s.key)), role: 'describes', iceClass: 'bfo:BFO_0000001', rationale: 'x' }
      : { key: s.key, relation: 'bfo:BFO_0000001', rationale: 'x' });
  const ans = { skeletonSha256: skSha, batch: '1/1', things, mappings: slots.map(mapping) };
  const r = report(JSON.stringify(ans), fullSk, prompts[0].bytes);
  if (r.errors.length !== 52 || r.warnings.length !== 10) fail(`W-CS4-Δ10 gives ${r.errors.length} errors, ${r.warnings.length} warnings`);
  mustPass('CheckReport all-BFO injection', r, 'derived');
}

// 2d. SDD variants C-S6 can emit (W-CS6-Δ4 null-equivalents, R-S17 retired, containment sdd:NoRelation).
{
  const sdd = readJson(P('fixtures', 'witnesses', 'minimal', 'sdd.jsonld'));
  const a = clone(sdd); a.mappings[2].nullEquivalents = ['-', 'N/A']; mustPass('SDD with nullEquivalents', a, 'derived');
  const b = clone(sdd); b.retired = [b.mappings.pop()]; mustPass('SDD with a retired mapping', b, 'derived');
  const c = readJson(P('fixtures', 'witnesses', 'full', 'sdd.jsonld')); c.mappings.find((x) => x.kind === 'containment').relation = 'sdd:NoRelation';
  mustPass('SDD with containment sdd:NoRelation', c, 'derived');
  // v1.0: about "record" and null with a null role; a thing retired by removal (mergedInto null).
  const e = clone(sdd); Object.assign(e.mappings[1], { about: 'record', role: null }); Object.assign(e.mappings[2], { about: null, role: null });
  mustPass('SDD with about record and null', e, 'derived');
  const f = clone(sdd); f.retiredThings = [{ ...f.things[0], mergedInto: null }]; mustPass('SDD with a retired thing', f, 'derived');
}

// ---------- 3. corruptions MUST fail ----------
const base = (p) => readJson(P('fixtures', 'witnesses', p));
const corrupt = (label, file, f) => { const d = base(file); f(d); return [label, d]; };
const find = (arr, pred) => arr.find(pred);
const corruptions = [
  // every type
  ...Object.entries({ Inventory: 'minimal/inventory.jsonld', Skeleton: 'minimal/skeleton.jsonld', PromptSet: 'minimal/prompt-set.jsonld',
    CheckReport: 'minimal/check-report.jsonld', RerunPlan: 'minimal/rerun-plan.jsonld', SemanticDataDictionary: 'minimal/sdd.jsonld' })
    .flatMap(([t, file]) => [
      corrupt(`${t}: foreign @context`, file, (d) => { d['@context'] = 'https://example.org/ctx'; }),
      corrupt(`${t}: historical @context sdd-v1 (R-S16, v0.8)`, file, (d) => { d['@context'] = CTX_V1; }),
      corrupt(`${t}: the other kind's context (R-S16, v1.0)`, file, (d) => { d['@context'] = d['@context'] === CTX_V3 ? CTX_V2 : CTX_V3; }),
      corrupt(`${t}: extra top-level member`, file, (d) => { d.extra = 1; }),
      corrupt(`${t}: missing member`, file, (d) => { delete d[Object.keys(d)[2]]; }),
      corrupt(`${t}: key order`, file, (d) => { const k = Object.keys(d)[2]; const v = d[k]; delete d[k]; d[k] = v; }),
    ]),
  // Inventory
  corrupt('Inventory: wrong @type', 'minimal/inventory.jsonld', (d) => { d['@type'] = 'Skeleton'; d.flags = 1; }),
  corrupt('Inventory: errors with objectTypes', 'minimal/inventory.jsonld', (d) => { d.errors.push({ code: 'E-SRC-DUP-TYPE', key: 'ot:Organization' }); }),
  corrupt('Inventory: unknown error code', 'minimal/inventory.jsonld', (d) => { d.objectTypes = []; d.attributes = []; d.errors.push({ code: 'E-SRC-OTHER', key: 'ot:X' }); }),
  corrupt('Inventory: E-SRC-SHAPE without pointer', 'minimal/inventory.jsonld', (d) => { d.objectTypes = []; d.attributes = []; d.errors.push({ code: 'E-SRC-SHAPE', keyword: 'required', detail: 'type' }); }),
  // N-4 (SDD §11 note on inventory-v2): C-S1 no longer writes E-SRC-SHAPE `keyword` `json` (R-S25: E-USAGE), and the page reads every input through C-S1.
  corrupt('Inventory: E-SRC-SHAPE keyword json (N-4)', 'minimal/inventory.jsonld', (d) => { d.objectTypes = []; d.attributes = []; d.errors.push({ code: 'E-SRC-SHAPE', pointer: '', keyword: 'json', detail: null }); }),
  corrupt('Inventory: bad source sha256', 'minimal/inventory.jsonld', (d) => { d.source.sha256 = d.source.sha256.toUpperCase(); }),
  corrupt('Inventory: unknown jira type', 'minimal/inventory.jsonld', (d) => { d.attributes[0].type = 'currency'; }),
  corrupt('Inventory: target on non-reference', 'minimal/inventory.jsonld', (d) => { d.attributes[0].target = 'ot:Organization'; }),
  corrupt('Inventory: key without prefix', 'minimal/inventory.jsonld', (d) => { d.objectTypes[0].key = 'Organization'; }),
  corrupt('Inventory: unescaped / in type key', 'minimal/inventory.jsonld', (d) => { d.objectTypes[0].key = 'ot:A/B'; }),
  corrupt('Inventory: externalId under name identification', 'minimal/inventory.jsonld', (d) => { d.attributes[0].externalId = 'x'; }),
  corrupt('Inventory: duplicate locator', 'minimal/inventory.jsonld', (d) => { d.attributes[0].locators.push('name'); }),
  corrupt('Inventory: C-S7 flag in inventory', 'minimal/inventory.jsonld', (d) => { d.flags.push({ code: 'FL-TERMS-CHANGED', key: null, previous: '0'.repeat(64), current: '0'.repeat(64) }); }),
  corrupt('Inventory: FL-CONTAINMENT without selector', 'full/inventory.jsonld', (d) => { delete find(d.flags, (f) => f.code === 'FL-CONTAINMENT').selector; }),
  corrupt('Inventory: FL-INHERITED-USE empty', 'full/inventory.jsonld', (d) => { find(d.flags, (f) => f.code === 'FL-INHERITED-USE').attributes = []; }),
  // Skeleton
  corrupt('Skeleton: meaning field pre-filled', 'minimal/skeleton.jsonld', (d) => { d.slots[0].recordClass = 'cco:ont00000853'; }),
  corrupt('Skeleton: datatype not by jira type', 'minimal/skeleton.jsonld', (d) => { d.slots[1].datatype = 'xsd:integer'; }),
  corrupt('Skeleton: valueProperty present (v0.5, R-S9)', 'minimal/skeleton.jsonld', (d) => { d.slots[1].valueProperty = 'cco:ont00001765'; }),
  corrupt('Skeleton: iceClass pre-filled', 'minimal/skeleton.jsonld', (d) => { d.slots[1].iceClass = 'cco:ont00001014'; }),
  corrupt('Skeleton: unknown kind', 'minimal/skeleton.jsonld', (d) => { d.slots[0].kind = 'thing'; }),
  corrupt('Skeleton: attribute slot with type key', 'minimal/skeleton.jsonld', (d) => { d.slots[1].key = 'ot:Name'; }),
  corrupt('Skeleton: containment key without ct:', 'full/skeleton.jsonld', (d) => { find(d.slots, (s) => s.kind === 'containment').key = 'ot:Hard Drive'; }),
  corrupt('Skeleton: reference slot for a referenced_object attribute slot', 'full/skeleton.jsonld', (d) => { find(d.slots, (s) => s.kind === 'attribute').jiraType = 'referenced_object'; }),
  // PromptSet
  corrupt('PromptSet: round 2', 'minimal/prompt-set.jsonld', (d) => { d.round = 2; }),
  corrupt('PromptSet: budget 0', 'minimal/prompt-set.jsonld', (d) => { d.budget = 0; }),
  corrupt('PromptSet: no prompts', 'minimal/prompt-set.jsonld', (d) => { d.prompts = []; }),
  corrupt('PromptSet: bad batch label', 'minimal/prompt-set.jsonld', (d) => { d.prompts[0].batch = '0/1'; }),
  corrupt('PromptSet: bad file name', 'minimal/prompt-set.jsonld', (d) => { d.prompts[0].file = 'prompt.txt'; }),
  corrupt('PromptSet: fractional bytes', 'minimal/prompt-set.jsonld', (d) => { d.prompts[0].bytes = 1.5; }),
  corrupt('PromptSet: unknown warning', 'minimal/prompt-set.jsonld', (d) => { d.warnings.push({ code: 'W-OTHER', key: 'ot:Organization', bytes: 1, budget: 1 }); }),
  // CheckReport
  corrupt('CheckReport: validated with errors', 'minimal/bad-check-report.jsonld', (d) => { d.status = 'validated'; }),
  corrupt('CheckReport: rejected without errors', 'minimal/check-report.jsonld', (d) => { d.status = 'rejected'; }),
  corrupt('CheckReport: status accepted (R-S14)', 'minimal/check-report.jsonld', (d) => { d.status = 'accepted'; }),
  corrupt('CheckReport: round 0', 'minimal/check-report.jsonld', (d) => { d.round = 0; }),
  corrupt('CheckReport: error without message', 'minimal/bad-check-report.jsonld', (d) => { delete d.errors[0].message; }),
  corrupt('CheckReport: wrong rule for code', 'minimal/bad-check-report.jsonld', (d) => { d.errors[1].rule = 'R-S7'; }),
  corrupt('CheckReport: message off template', 'minimal/bad-check-report.jsonld', (d) => { d.errors[1].message = 'iceClass is wrong.'; }),
  corrupt('CheckReport: message says correct', 'minimal/bad-check-report.jsonld', (d) => { d.errors[0].message = 'Slot at:Organization/Cost Center is correct.'; }),
  corrupt('CheckReport: CATEGORY on referentClass', 'minimal/bad-check-report.jsonld', (d) => { d.errors[1].field = 'referentClass'; }),
  corrupt('CheckReport: MISSING with a field', 'minimal/bad-check-report.jsonld', (d) => { d.errors[0].field = 'iceClass'; }),
  corrupt('CheckReport: unknown error code', 'minimal/bad-check-report.jsonld', (d) => { d.errors[0].code = 'E-CHK-OTHER'; }),
  corrupt('CheckReport: warning code in errors', 'minimal/bad-check-report.jsonld', (d) => { d.errors[1].code = 'W-CHK-GENERIC'; }),
  corrupt('CheckReport: refusal code in errors', 'minimal/bad-check-report.jsonld', (d) => { d.errors[0].code = 'E-CTX-EXTERNAL'; }),
  corrupt('CheckReport: THING-ICE on recordClass', 'full/check-report-valid.jsonld', (d) => { d.warnings[0].field = 'recordClass'; }),
  corrupt('CheckReport: THING-ICE keyed by a slot key', 'full/check-report-valid.jsonld', (d) => { d.warnings[0].key = 'ot:Software'; }),
  corrupt('CheckReport: no previousSddSha256 (v1.0)', 'minimal/check-report.jsonld', (d) => { delete d.previousSddSha256; }),
  corrupt('CheckReport: previousSddSha256 "none"', 'minimal/check-report.jsonld', (d) => { d.previousSddSha256 = 'none'; }),
  corrupt('CheckReport: ABOUT on field role', 'minimal/bad-check-report-rerun.jsonld', (d) => { d.errors[0].field = 'role'; }),
  corrupt('CheckReport: RANGE-AGENT rule R-S35', 'full/check-report-agent.jsonld', (d) => { d.warnings[1].rule = 'R-S35'; }),
  corrupt('PromptSet: no maxLines (v1.0)', 'minimal/prompt-set.jsonld', (d) => { delete d.maxLines; }),
  corrupt('PromptSet: prompt without lines', 'minimal/prompt-set.jsonld', (d) => { delete d.prompts[0].lines; }),
  corrupt('PromptSet: W-PROMPT-LINES without maxLines', 'full/prompt-set-lines.jsonld', (d) => { d.warnings.push({ code: 'W-PROMPT-LINES', key: 'ot:Hardware', lines: 9 }); }),
  corrupt('CheckReport: warning value not a CURIE', 'full/check-report-valid.jsonld', (d) => { d.warnings[0].value = 'Organization'; }),
  // RerunPlan
  corrupt('RerunPlan: duplicate key', 'minimal/rerun-plan.jsonld', (d) => { d.unchanged.push('ot:Organization'); }),
  corrupt('RerunPlan: malformed key', 'minimal/rerun-plan.jsonld', (d) => { d.changed.push('Cost Center'); }),
  corrupt('RerunPlan: flag with key', 'full/rerun-plan-switch.jsonld', (d) => { d.flags[0].key = 'ot:Organization'; }),
  corrupt('RerunPlan: scheme flag with hashes', 'full/rerun-plan-switch.jsonld', (d) => { d.flags[0].previous = '0'.repeat(64); }),
  corrupt('RerunPlan: inventory flag', 'minimal/rerun-plan.jsonld', (d) => { d.flags.push({ code: 'FL-NO-LABEL', key: 'ot:Organization' }); }),
  corrupt('RerunPlan: terms flag with identification', 'minimal/rerun-plan.jsonld', (d) => { d.flags.push({ code: 'FL-TERMS-CHANGED', key: null, previous: 'name', current: 'externalId' }); }),
  // SemanticDataDictionary
  corrupt('SDD: sddVersion 1 (R-S24)', 'minimal/sdd.jsonld', (d) => { d.sddVersion = 1; }),
  corrupt('SDD: sddVersion 2 (R-S24, v0.8)', 'minimal/sdd.jsonld', (d) => { d.sddVersion = 2; }),
  corrupt('SDD: sddVersion 3 (R-S24, v1.0)', 'minimal/sdd.jsonld', (d) => { d.sddVersion = 3; }),
  corrupt('SDD: no things (v1.0)', 'minimal/sdd.jsonld', (d) => { delete d.things; }),
  corrupt('SDD: no retiredThings (v1.0)', 'minimal/sdd.jsonld', (d) => { delete d.retiredThings; }),
  corrupt('SDD: thing without confirmation member', 'minimal/sdd-things.jsonld', (d) => { delete d.things[1].confirmation; }),
  corrupt('SDD: thing key neither a type key nor th:', 'minimal/sdd-things.jsonld', (d) => { d.things[1].key = 'x:Cost Center'; }),
  corrupt('SDD: thing with empty evidence', 'minimal/sdd-things.jsonld', (d) => { d.things[1].evidence = []; }),
  corrupt('SDD: thing class not a CURIE', 'minimal/sdd-things.jsonld', (d) => { d.things[1].class = 'Organization'; }),
  corrupt('SDD: thing with the reply id', 'minimal/sdd-things.jsonld', (d) => { d.things[1].id = 't2'; }),
  corrupt('SDD: confirmation without by', 'minimal/sdd-thing-ice.jsonld', (d) => { delete d.things[1].confirmation.by; }),
  corrupt('SDD: confirmation at not UTC seconds', 'minimal/sdd-thing-ice.jsonld', (d) => { d.things[1].confirmation.at = '2026-10-27 18:00:00'; }),
  corrupt('SDD: retired thing without mergedInto', 'minimal/sdd-merged.jsonld', (d) => { delete d.retiredThings[0].mergedInto; }),
  corrupt('SDD: live thing with mergedInto', 'minimal/sdd-things.jsonld', (d) => { d.things[0].mergedInto = null; }),
  corrupt('SDD: attribute without about (v1.0)', 'minimal/sdd-things.jsonld', (d) => { delete d.mappings[1].about; }),
  corrupt('SDD: attribute without role (v1.0)', 'minimal/sdd-things.jsonld', (d) => { delete d.mappings[1].role; }),
  corrupt('SDD: attribute role off the list', 'minimal/sdd-things.jsonld', (d) => { d.mappings[1].role = 'names'; }),
  corrupt('SDD: attribute relation sdd:NoRelation (R-S42)', 'minimal/sdd-things.jsonld', (d) => { d.mappings[2].relation = 'sdd:NoRelation'; }),
  corrupt('SDD: things after mappings (R-S24 order)', 'minimal/sdd-things.jsonld', (d) => { const t = d.things; delete d.things; const r = { ...d }; for (const k of Object.keys(d)) delete d[k]; Object.assign(d, r); d.things = t; }),
  corrupt('SDD: absenceKinds without empty_array (R-S15, v0.8)', 'minimal/sdd.jsonld', (d) => { d.absenceKinds = d.absenceKinds.filter((k) => k !== 'empty_array'); }),
  corrupt('SDD: Jira SDD with entities (R-S33)', 'minimal/sdd.jsonld', (d) => { d.entities = []; }),
  // NSC input (v0.8): R-S24 to R-S34
  corrupt('SDD (NSC): no entities (R-S33)', 'nsc/sdd.jsonld', (d) => { delete d.entities; }),
  corrupt('SDD (NSC): Jira source (R-S24)', 'nsc/sdd.jsonld', (d) => { d.source = base('minimal/sdd.jsonld').source; }),
  corrupt('SDD (NSC): attribute source of the Jira shape (R-S24)', 'nsc/sdd.jsonld', (d) => { d.mappings[1].source = base('minimal/sdd.jsonld').mappings[1].source; }),
  corrupt('SDD (NSC): attribute source without valueKind (R-S24)', 'nsc/sdd.jsonld', (d) => { delete d.mappings[1].source.valueKind; }),
  corrupt('SDD (NSC): datatype off R-S28', 'nsc/sdd.jsonld', (d) => { d.mappings[1].datatype = 'xsd:string'; }),
  corrupt('SDD (NSC): key off stableId (R-S27)', 'nsc/sdd.jsonld', (d) => { d.mappings[1].key = 'att #/Team ID'; }),
  corrupt('SDD (NSC): entities before retired (R-S24 order)', 'nsc/sdd.jsonld', (d) => { const r = d.retired; delete d.retired; d.retired = r; }),
  corrupt('SDD (NSC): containment source without attribute (R-S24)', 'nsc/sdd-two-entities.jsonld', (d) => { delete find(d.mappings, (x) => x.kind === 'containment').source.attribute; }),
  corrupt('Skeleton (NSC): no contractId (R-S34)', 'nsc/skeleton.jsonld', (d) => { delete d.source.contractId; }),
  corrupt('Skeleton (NSC): slot with jiraType (R-S34)', 'nsc/skeleton.jsonld', (d) => { d.slots[1].jiraType = 'text'; }),
  corrupt('Skeleton: Jira source with contractId (R-S34)', 'minimal/skeleton.jsonld', (d) => { d.source.contractId = 'nsc:x:1'; }),
  corrupt('Skeleton: no source (R-S34)', 'minimal/skeleton.jsonld', (d) => { delete d.source; }),
  corrupt('Inventory (NSC): errors with objectTypes (R-S25)', 'nsc/inventory.jsonld', (d) => { d.errors.push(base('nsc/inventory-repeated-id.jsonld').errors[0]); }),
  corrupt('Inventory (NSC): FL-NSC-FINDING without nscCode (R-S30)', 'nsc/inventory.jsonld', (d) => { delete find(d.flags, (f) => f.code === 'FL-NSC-FINDING').nscCode; }),
  corrupt('RerunPlan (NSC): FL-SOURCE-CHANGED with a key (R-S32)', 'nsc/rerun-plan-source.jsonld', (d) => { d.flags[0].key = 'ent:#'; }),
  corrupt('SDD: valueProperty present (v0.5, R-S9)', 'minimal/sdd.jsonld', (d) => { d.mappings[1].valueProperty = 'cco:ont00001765'; }),
  corrupt('SDD: attribute without iceClass member (R-S5)', 'minimal/sdd-null.jsonld', (d) => { delete find(d.mappings, (x) => x.key === 'at:Organization/Cost Center').iceClass; }),
  corrupt('SDD: iceClass not a CURIE or null', 'minimal/sdd-null.jsonld', (d) => { find(d.mappings, (x) => x.key === 'at:Organization/Cost Center').iceClass = 'none'; }),
  corrupt('SDD: type mapping with null referentClass', 'minimal/sdd.jsonld', (d) => { d.mappings[0].referentClass = null; }),
  corrupt('SDD: absenceKinds reordered', 'minimal/sdd.jsonld', (d) => { d.absenceKinds.reverse(); }),
  corrupt('SDD: absenceKinds short', 'minimal/sdd.jsonld', (d) => { d.absenceKinds.pop(); }),
  corrupt('SDD: decision rejected', 'minimal/sdd.jsonld', (d) => { d.mappings[0].acceptance.decision = 'rejected'; }),
  corrupt('SDD: at with offset', 'minimal/sdd.jsonld', (d) => { d.mappings[0].acceptance.at = '2026-10-27T18:00:00+01:00'; }),
  corrupt('SDD: at with milliseconds', 'minimal/sdd.jsonld', (d) => { d.mappings[0].acceptance.at = '2026-10-27T18:00:00.000Z'; }),
  corrupt('SDD: at month 13', 'minimal/sdd.jsonld', (d) => { d.mappings[0].acceptance.at = '2026-13-27T18:00:00Z'; }),
  corrupt('SDD: by empty', 'minimal/sdd.jsonld', (d) => { d.mappings[0].acceptance.by = ''; }),
  corrupt('SDD: no acceptance', 'minimal/sdd.jsonld', (d) => { delete d.mappings[0].acceptance; }),
  corrupt('SDD: type mapping with iceClass', 'minimal/sdd.jsonld', (d) => { d.mappings[0].iceClass = 'cco:ont00001014'; }),
  corrupt('SDD: attribute without nullEquivalents', 'minimal/sdd.jsonld', (d) => { delete d.mappings[1].nullEquivalents; }),
  corrupt('SDD: duplicate nullEquivalents', 'minimal/sdd.jsonld', (d) => { d.mappings[1].nullEquivalents = ['-', '-']; }),
  corrupt('SDD: datatype not by jira type', 'minimal/sdd.jsonld', (d) => { d.mappings[1].datatype = 'xsd:date'; }),
  corrupt('SDD: class not a CURIE', 'minimal/sdd.jsonld', (d) => { d.mappings[0].referentClass = 'Organization'; }),
  corrupt('SDD: reference sdd:NoRelation', 'full/sdd.jsonld', (d) => { find(d.mappings, (x) => x.kind === 'reference').relation = 'sdd:NoRelation'; }),
  corrupt('SDD: provenance round 0', 'minimal/sdd.jsonld', (d) => { d.mappings[0].provenance.round = 0; }),
  corrupt('SDD: externalId under name identification', 'minimal/sdd.jsonld', (d) => { d.mappings[0].source.externalId = 'x'; }),
  corrupt('SDD: retired entry not a mapping', 'minimal/sdd.jsonld', (d) => { d.retired.push({ key: 'ot:X' }); }),
  corrupt('SDD: open duplicate', 'minimal/sdd-partial.jsonld', (d) => { d.open.push(d.open[0]); }),
  corrupt('SDD: commit not 40 hex', 'minimal/sdd.jsonld', (d) => { d.environment.ontologyTemplateCommit = 'main'; }),
];
let caught = 0;
for (const [label, doc] of corruptions) {
  dump('fail', label, doc);
  if (check(doc).length === 0) fail(`corruption passed: ${label}`);
  else caught++;
}

// ---------- 4. SHACL term lists match the term list ----------
{
  const ttl = fs.readFileSync(P('shapes', 'sdd-v4.shacl.ttl'), 'utf8');
  const generated = (name) => {
    const mm = ttl.match(new RegExp(`# BEGIN GENERATED ${name} \\((\\d+)\\)\\n[\\s\\S]*?sh:in \\(([\\s\\S]*?)\\) \\.\\n# END GENERATED ${name}`));
    if (!mm) { fail(`shapes: no generated list ${name}`); return []; }
    return mm[2].split(/\s+/).filter(Boolean);
  };
  const permitted = termList.terms.filter((t) => t.permitted);
  const classes = permitted.filter((t) => t.kind === 'class').map((t) => t.curie).sort(cmp);
  const want = {
    InformationContentEntityClass: classes.filter((c) => terms.isIce(c)),
    PermittedClass: classes,
    PermittedObjectProperty: permitted.filter((t) => t.kind === 'object_property').map((t) => t.curie).sort(cmp),
  };
  for (const [name, list] of Object.entries(want)) {
    const got = generated(name);
    if (JSON.stringify(got) !== JSON.stringify(list)) fail(`shapes: ${name} differs from the term list (${got.length} vs ${list.length})`);
    else console.log(`shapes: ${name} = ${list.length} terms, matches ontology/term-list.json`);
  }
  if (!ttl.includes(`sh:hasValue "${termList.terms_sha256}"`)) fail('shapes: termListSha256 pin differs from the term list');
  if (!ttl.includes(`sh:hasValue "${termList.ontology_template_commit}"`)) fail('shapes: ontologyTemplateCommit pin differs');
  if (/\bsh:sparql\b|\bsh:SPARQL/.test(ttl)) fail('shapes: SPARQL constraint present (SHACL Core only)');
}

// ---------- report ----------
for (const [k, n] of Object.entries(counts).sort()) console.log(`valid: ${k} = ${n}`);
console.log(`witness files: ${witnessFiles.length}; v0.7 artifacts rejected: ${historical}; v0.8.1 SDDs, PromptSets and CheckReports rejected: ${historical8}; corruptions rejected: ${caught}/${corruptions.length}`);
console.log(`keywords used: ${[...used].sort().join(' ')} (supplement-checked: ${[...SUPPLEMENT].join(', ')})`);
console.log(failures === 0 ? 'PASS' : `${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
