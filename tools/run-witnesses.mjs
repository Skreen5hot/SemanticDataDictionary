// Witness runner for the core (C-S1 parse, C-S2 skeleton, C-S3 prompt, C-S4 check, C-S5 repair, C-S6 accept, C-S7 rerun). It executes an
// implementation's CLI against every C-S1–C-S7 witness in spec/sdd-service.md and judges the ACTUAL output: byte
// equality with the witness file where one exists, else the outcome the witness states (exit code, exact codes/keys).
// The runner is written from the spec text; it shares no code with the implementation under test. For NSC input
// (spec v0.8) it reads contracts through tools/lib/nsc-spec.mjs, the judge's own reading of R-S25 to R-S33 over the
// vendored NSC validator.
//
// Spec v0.8 (prop-007): C-S6 writing an SDD from NSC input and C-S7 planning for an admitted contract are step N-3.
// Their witnesses (W-JS5 steps 6-7, W-CS6-Δ13, W-CS7-Δ7, Δ8, Δ10, Δ11, Δ12, and Δ16 from the N-3 ruling) are executed against the CLI and compared
// with their witness files byte for byte; those files are also judged statically against the spec text (`static:`
// checks), and the plans against the judge's own R-S17/R-S31-R-S33 computation (tools/lib/nsc-spec.mjs expectedPlan).
// The skip machinery is kept for a future pending step; at N-3 nothing is skipped.
//
// Spec v0.8.1 (prop-009): W-CS6-Δ16 to Δ20 (R-S35 and E-ACC-RANGE; decisions on carried keys, R-S18) with static checks of
// their fixtures by the spec text and the judge's own R-S35 (tools/lib/nsc-spec.mjs rs35Failures). A witness whose fixture
// the generator has not issued yet is skipped (pending), never passed.
//
// Spec v1.0 (prop-008, M3 judge): things (R-S36 to R-S42), SDD v4 in context sdd-v3.jsonld, CheckReport v4, PromptSet v3,
// proposal v3, prompt template v4. Every witness v1.0 names is judged as the spec states it; outcomes stated by rule rather
// than by file are computed by the judge's own reading (tools/lib/things-spec.mjs: R-S8 with the Agent rule, R-S21's
// templates, R-S38's confirmation, R-S39's keys and survivor, R-S17 R8 / R-S40). Witnesses the spec names but whose
// files are not issued yet are listed as pending (PENDING below), never passed. Written by the judge, an agent, at the
// direction of the registrar; it reads no src/ code and no generator code.
//
// Spec v1.1 (the CCO 2.2 move, SDD §11): the outcomes the move restates (W-CS4-Δ15's two Agent warnings and the reports
// that share them, W-CS4-Δ33 on *uses*, W-CS6-Δ69 (a) on *uses* and (b) on Organization and *has subsidiary*, Δ_C for
// prompt sizes and budgets, the CATALOGUE's counts, the new label of cco:ont00000965), the prose prefixes of the 230
// re-issued files, and the new witness W-CS7-Δ28.
//
//   node tools/run-witnesses.mjs [--impl <path to sdd.mjs>]     default: src/cli/sdd.mjs
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as NSCSPEC from './lib/nsc-spec.mjs';
import * as T from './lib/things-spec.mjs';
import * as AM from './lib/accept-model.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ia = process.argv.indexOf('--impl');
const IMPL = ia > 0 ? process.argv[ia + 1] : join(ROOT, 'src/cli/sdd.mjs');
const TMP = mkdtempSync(join(tmpdir(), 'sdd-witness-'));
const F = (p) => join(ROOT, 'fixtures', p);
const W = (p) => join(ROOT, 'fixtures/witnesses', p);
const rd = (p) => readFileSync(p, 'utf8');
let n = 0;
const tmp = (name, s) => { const p = join(TMP, `${n++}-${name}`); writeFileSync(p, s); return p; };
const sdd = (...args) => { const r = spawnSync(process.execPath, [IMPL, ...args], { cwd: ROOT, encoding: 'utf8' }); return { code: r.status, out: r.stdout, err: r.stderr }; };
// The H-S1 network guard (harness/netguard.mjs, preloaded): `net` is the log of attempted network calls ('' if none).
const sddGuarded = (...args) => {
  const log = join(TMP, `${n++}-netguard.log`);
  const r = spawnSync(process.execPath, ['--import', pathToFileURL(join(ROOT, 'harness/netguard.mjs')).href, IMPL, ...args], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, NETGUARD_LOG: log } });
  return { code: r.status, out: r.stdout, err: r.stderr, net: existsSync(log) ? readFileSync(log, 'utf8') : '' };
};
const noNetwork = (r) => (r.net === '' ? true : `the H-S1 network guard logged an attempt: ${r.net.split('\n')[0].slice(0, 160)}`);
const shaOf = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const canon = (v) => JSON.stringify(v, null, 2) + '\n';
const results = [];
const record = (id, ok, why) => results.push({ id, ok, why });
function check(id, fn) { try { const why = fn(); record(id, why === true, why === true ? '' : why); } catch (e) { record(id, false, 'runner/impl error: ' + e.message.split('\n')[0]); } }
const sameFile = (actual, expectedPath) => actual === rd(expectedPath) ? true : `differs from ${expectedPath.replace(ROOT, '').replace(/\\/g, '/')}` + firstDiff(actual, rd(expectedPath));
function firstDiff(a, b) { let i = 0; while (i < a.length && a[i] === b[i]) i++; return ` at byte ${i}: got ${JSON.stringify(a.slice(i, i + 40))}, want ${JSON.stringify(b.slice(i, i + 40))}`; }
const exitIs = (r, c) => r.code === c ? true : `exit ${r.code}, want ${c}${r.err ? ' (stderr: ' + r.err.trim().slice(0, 120) + ')' : ''}`;
const all = (...xs) => { for (const x of xs) if (x !== true) return x; return true; };
const errs = (out) => JSON.parse(out).errors;
const deq = (a, b, what) => JSON.stringify(a) === JSON.stringify(b) ? true : `${what}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`;
const codeIn = (r, code) => (r.out + r.err).includes(code) ? true : `output does not name ${code}`;
const skip = (id, why) => results.push({ id, ok: null, why });
// The pending mechanism: a witness whose files are not all issued is skipped (listed as pending), never passed. Adding a
// witness when its files arrive is one call: pendingWitness(id, [files], () => verdict).
const pendingWitness = (id, files, fn) => { const m = files.filter((p) => !existsSync(p)).map((p) => p.replace(ROOT, '').replace(/\\/g, '/').replace(/^\//, '')); if (m.length || !fn) skip(id, m.length ? `fixture not yet issued: ${m.join(', ')}` : 'no check written yet'); else check(id, fn); };
// R-S16 (v0.8): the bundled context and the historical one. Mutations of a witness's bytes are guarded: a literal that
// is not in the file would make the variant equal the original and the check vacuous.
const CTX = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld';
const CTX_V1 = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v1.jsonld';
// v1.0 (R-S16 as revised 2026-12-12): an SDD (version 4) is in sdd-v3.jsonld; every other artifact keeps sdd-v2.jsonld.
const CTX_SDD = T.CTX_SDD;
const swap = (s, from, to) => { if (!s.includes(from)) throw new Error(`variant: ${JSON.stringify(from)} is not in the file`); return s.replace(from, to); };
const swapAll = (s, from, to) => { if (!s.includes(from)) throw new Error(`variant: ${JSON.stringify(from)} is not in the file`); return s.split(from).join(to); };
const foreignCtx = (s) => swap(s, CTX, 'https://example.org/ctx.jsonld');
const foreignSddCtx = (s) => swap(s, CTX_SDD, 'https://example.org/ctx.jsonld');
const withVersion = (s, v) => swap(s, '"sddVersion": 4', `"sddVersion": ${v}`);
// R-S16 and R-S24 details, verbatim from the spec text (v1.0).
const RS16_DETAIL = 'the file was made by an earlier release (context sdd-v1.jsonld); this release reads only sdd-v2.jsonld artifacts';
const RS16_SDD_DETAIL = (name) => `the file was made by an earlier release (context ${name}); this release reads SDDs only in context sdd-v3.jsonld`;
const RS16_V3_DETAIL = "the file's context is sdd-v3.jsonld, which only an SDD uses; this artifact uses sdd-v2.jsonld";
const RS24_DETAIL = (v) => `the previous SDD has sddVersion ${v}; this release reads only sddVersion 4`;
const DELTA_T = 4805; // R-S12, template v4 (amended 2026-12-12)
// v1.1 (SDD §11, The CCO 2.2 move, item 3): the CATALOGUE on the CCO 2.2 term list is 1,839 bytes shorter, so every
// prompt and every batch measure of R-S12 moves by Δ_C.
const DELTA_C = -1839;
// R-S23: when nothing is written, stderr carries one line, a JSON object whose `code` is the error code.
const stderrIs = (r, code, detail) => {
  const lines = r.err.split('\n').filter(Boolean);
  if (lines.length !== 1) return `stderr has ${lines.length} lines, want 1`;
  let o; try { o = JSON.parse(lines[0]); } catch { return 'stderr is not one JSON object'; }
  if (o.code !== code) return `stderr code ${o.code}, want ${code}`;
  // R-S23 (2026-12-12, on the registrar's review of M3): where a witness gives the detail or message, it is the `message`
  // member exactly ({ exact }); a plain string is a detail the message must carry.
  if (detail && typeof detail === 'object') return o.message === detail.exact ? true : `stderr message ${JSON.stringify(o.message)}, want exactly ${JSON.stringify(detail.exact)}`;
  return detail === undefined || (typeof o.message === 'string' && o.message.includes(detail)) ? true : `stderr does not carry the detail ${JSON.stringify(detail)}: ${lines[0].slice(0, 200)}`;
};
const nothing = (r, p) => all(r.out === '' ? true : 'wrote to stdout', p ? nothingAt(p) : true);
const nothingAt = (p) => existsSync(p) ? `wrote ${p}` : true;

// ---------------- C-S1 parse ----------------
check('W-CS1-N', () => { const r = sdd('parse', F('jira-assets/minimal-organization.json')); return all(exitIs(r, 0), sameFile(r.out, W('minimal/inventory.jsonld'))); });
const src = (id, file, want) => check(id, () => { const r = sdd('parse', F('jira-assets/invalid/' + file)); if (r.code !== 1) return exitIs(r, 1); const o = JSON.parse(r.out); return all(deq(o.errors, want, 'errors'), deq([o.objectTypes, o.attributes], [[], []], 'objectTypes/attributes')); });
src('W-CS1-Δ1', 'missing-attribute-type.json', [{ code: 'E-SRC-SHAPE', pointer: '/schema/objectSchema/objectTypes/0/attributes/1', keyword: 'required', detail: 'type' }]);
src('W-CS1-Δ2', 'unknown-reference-target.json', [{ code: 'E-SRC-REF-TARGET', key: 'at:Person/Manager', value: 'Employee' }]);
src('W-CS1-Δ3', 'mapping-unknown-attribute.json', [{ code: 'E-SRC-MAP-ATTR', key: 'ot:Organization', value: 'Budget' }]);
src('W-CS1-Δ4', 'duplicate-object-type-name.json', [{ code: 'E-SRC-DUP-TYPE', key: 'ot:Person' }]);
check('W-CS1-Δ5', () => { const r = sdd('parse', F('jira-assets/synthetic-it-assets-externalids.json')); return all(exitIs(r, 0), sameFile(r.out, W('full/inventory-externalids.jsonld'))); });
check('W-CS1-Δ6', () => { const r = sdd('parse', F('jira-assets/synthetic-it-assets.json')); return all(exitIs(r, 0), sameFile(r.out, W('full/inventory.jsonld'))); });
src('W-CS1-Δ7', 'unknown-attribute-type.json', [{ code: 'E-SRC-SHAPE', pointer: '/schema/objectSchema/objectTypes/0/attributes/1/type', keyword: 'enum', detail: 'currency' }]);
src('W-CS1-Δ8', 'reference-without-target.json', [{ code: 'E-SRC-SHAPE', pointer: '/schema/objectSchema/objectTypes/1/attributes/6', keyword: 'required', detail: 'referenceObjectTypeName' }]);
src('W-CS1-Δ9', 'mapping-unknown-type.json', [{ code: 'E-SRC-MAP-TYPE', key: null, value: 'Printer' }]);
src('W-CS1-Δ10', 'duplicate-attribute-name.json', [{ code: 'E-SRC-DUP-ATTR', key: 'at:Organization/Cost Center' }]);
src('W-CS1-Δ11', 'key-collision.json', [{ code: 'E-SRC-KEY-COLLISION', key: 'ot:object-type~1organization' }]);
check('W-CS1-Δ13', () => { const r = sdd('parse', F('jira-assets/invalid/two-containers.json')); if (r.code !== 1) return exitIs(r, 1); const o = JSON.parse(r.out); return all(deq(o.errors, [{ code: 'E-SRC-KEY-COLLISION', key: 'ct:ot:Hard Drive' }], 'errors'), deq([o.objectTypes, o.attributes], [[], []], 'objectTypes/attributes')); });
check('W-CS1-Δ12',() => { const r = sdd('parse', join(TMP, 'missing.json')); return all(exitIs(r, 2), codeIn(r, 'E-IO'), r.out === '' ? true : 'wrote output'); });
for (const [id, fx, w] of [['inventory (W-JS3 v2)', 'minimal-organization-v2.json', 'minimal/inventory-v2.jsonld'], ['inventory (W-CS7-Δ1 v3)', 'minimal-organization-v3-removed.json', 'minimal/inventory-v3.jsonld'], ['inventory (W-CS3-Δ6 hostile)', 'hostile-separators.json', 'hostile/inventory.jsonld']])
  check('C-S1 ' + id, () => { const r = sdd('parse', F('jira-assets/' + fx)); return all(exitIs(r, 0), sameFile(r.out, W(w))); });

// W-CS1-Δ20 (v0.8, R-S27): Jira keys keep R-S2's rule, spaces included. The rule as R-S2 states it: `ot:` + esc(id),
// `at:` + esc(id) or esc(type) `/` esc(attribute), `ct:` + a type key; esc is RFC 6901 (`~` and `/` only as `~0`, `~1`).
// The output is judged byte-equal to full/inventory.jsonld, which harness/os1_judge.py validates against inventory-v2.
const SEG = '([^~/]|~[01])*';
const JIRA_KEY = new RegExp(`^(ot:${SEG}|at:${SEG}(/${SEG})?|ct:ot:${SEG})$`);
check('W-CS1-Δ20', () => {
  const r = sdd('parse', F('jira-assets/synthetic-it-assets.json')); if (r.code !== 0) return exitIs(r, 0);
  // "its 52 keys": the 50 entries plus the 2 containment slots, which the Inventory records as FL-CONTAINMENT (R-S2, R-S4).
  const keys = (o) => [...o.objectTypes, ...o.attributes].map((x) => x.key).concat(o.flags.filter((f) => f.code === 'FL-CONTAINMENT').map((f) => 'ct:' + f.key));
  const got = keys(JSON.parse(r.out)), want = keys(JSON.parse(rd(W('full/inventory.jsonld'))));
  return all(sameFile(r.out, W('full/inventory.jsonld')), deq(got.length, 52, 'key count'), deq(got.filter((k) => k.includes(' ')).length, 26, 'keys with a space'),
    deq(got.filter((k) => !JIRA_KEY.test(k)), [], 'keys failing the Jira key rule'), deq([...got].sort(), [...want].sort(), 'key set'));
});

// ---------------- C-S1 parse, NSC input (v0.8) ----------------
// Every NSC parse is judged three ways: byte equality with its witness; the general rules recomputed by the judge from
// the contract and the vendored validator's report (R-S25 source and errors, R-S26 slots, kinds, order and collections,
// R-S30 findings, R-S31 item hashes, R-S19 flag order); and the content its witness text states.
const NSC = (p) => join(ROOT, 'fixtures/nsc', p);
const NW = (p) => W('nsc/' + p);
const NSCP = (p) => (/^([A-Za-z]:|\/)/.test(p) ? p : NSC(p));
const EXT_CODES = ['FL-OMITTED', 'FL-MULTILINE', 'FL-SAMPLED', 'FL-EXTENSION-IGNORED'];
const C_S1_CODES = ['FL-CONTAINMENT', 'FL-NO-LABEL', 'FL-NSC-FINDING', 'FL-OPAQUE-VALUE', 'FL-DATATYPE-PENDING', ...EXT_CODES];
const flagsOf = (o, code) => o.flags.filter((f) => f.code === code);
function nscRules(inv, contractFile) {
  const bytes = readFileSync(NSCP(contractFile)), rep = NSCSPEC.assess(bytes);
  let ct = null; try { ct = JSON.parse(bytes.toString('utf8')); } catch { /* not admitted */ }
  const base = [deq(inv['@context'], CTX, '@context'), deq(inv.source, NSCSPEC.expectedSource(bytes, rep, ct), 'source (R-S25)'),
    deq([...inv.flags].sort(NSCSPEC.flagOrder), inv.flags, 'flag order (R-S19)')];
  if (!NSCSPEC.admitted(rep)) return all(...base, deq([inv.objectTypes, inv.attributes], [[], []], 'objectTypes/attributes (R-S3)'), deq(inv.errors, NSCSPEC.expectedErrors(rep), 'errors (R-S25)'));
  const slots = NSCSPEC.slotsOf(ct), h = NSCSPEC.itemHashes(ct), ext = NSCSPEC.extensionFlags(ct);
  return all(...base, deq(inv.errors, [], 'errors'),
    deq(inv.flags.filter((f) => !C_S1_CODES.includes(f.code)).map((f) => f.code), [], 'flag codes C-S1 does not write (R-S30)'),
    ext === null ? true : deq(inv.flags.filter((f) => EXT_CODES.includes(f.code)), ext, 'extension flags (R-S30)'),
    deq(inv.objectTypes.map((t) => t.key), slots.filter((s) => s.kind === 'type').map((s) => s.key), 'objectTypes (R-S26)'),
    deq(inv.attributes.map((a) => [a.key, a.kind, a.owner]), slots.filter((s) => s.kind !== 'type').map((s) => [s.key, s.kind, s.owner]), 'attributes (R-S26)'),
    deq(inv.objectTypes.map((t) => t.collections), inv.objectTypes.map((t) => NSCSPEC.collectionsOf(ct, t.key)), 'collections (R-S26)'),
    deq([...inv.objectTypes, ...inv.attributes].filter((x) => x.itemSha256 !== h.get(x.key)).map((x) => x.key), [], 'itemSha256 off R-S31'),
    deq(flagsOf(inv, 'FL-NSC-FINDING'), NSCSPEC.expectedFindings(rep, ct).sort(NSCSPEC.flagOrder), 'FL-NSC-FINDING (R-S30, V-S8)'),
    deq(flagsOf(inv, 'FL-CONTAINMENT'), slots.filter((s) => s.kind === 'containment').map((s) => ({ code: 'FL-CONTAINMENT', key: s.key, child: s.child, container: s.container })).sort(NSCSPEC.flagOrder), 'FL-CONTAINMENT (R-S30)'),
    deq(flagsOf(inv, 'FL-NO-LABEL').map((f) => f.key), ct.entities.filter((e) => e.display == null).map((e) => e.id).sort(), 'FL-NO-LABEL (R-S30)'),
    deq([...flagsOf(inv, 'FL-OPAQUE-VALUE'), ...flagsOf(inv, 'FL-DATATYPE-PENDING')].map((f) => [f.code, f.key, f.valueKind]),
      slots.filter((s) => s.kind === 'attribute' && NSCSPEC.DATATYPE[s.valueKind] === null).map((s) => [['binary', 'object'].includes(s.valueKind) ? 'FL-OPAQUE-VALUE' : 'FL-DATATYPE-PENDING', s.key, s.valueKind]).sort((a, b) => NSCSPEC.flagOrder({ code: a[0], key: a[1] }, { code: b[0], key: b[1] })), 'FL-OPAQUE-VALUE/FL-DATATYPE-PENDING (R-S28)'));
}
// R-S30's sum's range (2026-12-10): a `count` shown is exact, never rounded, at most 9007199254740991. JSON.parse
// would round a written 9007199254740993 to 9007199254740992 and read 9007199254740991.0 as 9007199254740991, so each
// `count` is first judged as written: a plain decimal integer within the range, then compared parsed (exact there).
const ML_LIMIT = 9007199254740991n;
const exactCounts = (text) => {
  const bad = [...text.matchAll(/"count"\s*:\s*([^,}\s\]]*)/g)].map((m) => m[1]).filter((t) => !/^(0|[1-9][0-9]*)$/.test(t) || BigInt(t) > ML_LIMIT);
  return bad.length ? `a count written past 9007199254740991 or not as a plain integer: ${bad.join(', ')} (R-S30, the sum's range)` : true;
};
const nscParse = (id, contract, witness, exit, extra) => check(id, () => {
  const r = sdd('parse', NSC(contract)); if (r.code !== exit) return exitIs(r, exit);
  const inv = JSON.parse(r.out);
  return all(exactCounts(r.out), sameFile(r.out, NW(witness)), nscRules(inv, contract), extra ? extra(inv) : true);
});
const fl = (o) => o.flags.map((f) => [f.code, f.key, f.nscCode ?? f.count ?? null]);
const contract = (p) => JSON.parse(rd(NSC(p)));
nscParse('W-CS1-N2', 'teams.contract.json', 'inventory.jsonld', 0, (o) => all(
  deq([o.source.format, o.source.readiness], ['nsc/1.0', 'ready'], 'format/readiness'),
  deq(o.objectTypes.map((t) => [t.key, t.collections.map((c) => [c.language, c.expression, c.artifact?.name])]), [['ent:#', [['rows', '*', 'teams.csv']]]], 'type slots'),
  deq(o.attributes.map((a) => [a.kind, NSCSPEC.DATATYPE[a.valueKind]]), [['attribute', 'xsd:integer'], ...Array(3).fill(['attribute', 'xsd:string'])], 'attribute slots and R-S28 datatypes'),
  deq(fl(o), [['FL-MULTILINE', 'att:#/App%20Codes', 2], ['FL-NO-LABEL', 'ent:#', null], ['FL-NSC-FINDING', 'ent:#', 'NSC-A05']], 'flags')));
nscParse('W-CS1-Δ14', 'jira-search.contract.json', 'inventory-jira-search.jsonld', 0, (o) => {
  const comp = o.attributes.find((a) => a.name === 'fields.components');
  if (!comp) return 'no attribute fields.components';
  return all(deq([o.objectTypes.length, o.attributes.filter((a) => a.kind === 'attribute').length, o.attributes.length], [1, 5, 5], 'type/attribute slots'),
    deq([comp.valueKind, NSCSPEC.DATATYPE[comp.valueKind]], ['object', null], 'fields.components kind/datatype'),
    deq(flagsOf(o, 'FL-OPAQUE-VALUE').map((f) => f.key), [comp.key], 'FL-OPAQUE-VALUE'),
    deq(flagsOf(o, 'FL-OMITTED'), [{ code: 'FL-OMITTED', key: null, omitted: ['#/startAt', '#/total', '#/issues/[]/fields/resolution'].sort() }], 'FL-OMITTED'));
});
nscParse('W-CS1-Δ15', 'invalid/repeated-id.contract.json', 'inventory-repeated-id.jsonld', 1, (o) => all(deq([o.objectTypes, o.attributes], [[], []], 'objectTypes/attributes'),
  deq(o.errors.map((e) => [e.code, e.nscCode]), [['E-SRC-NSC-INVALID', 'NSC-R01']], 'errors')));
nscParse('W-CS1-Δ16', 'two-entities.contract.json', 'inventory-two-entities.jsonld', 0, (o) => {
  const attrs = contract('two-entities.contract.json').entities.flatMap((e) => e.attributes);
  const byContainment = (c) => attrs.filter((a) => a.value.kind === 'reference' && a.value.containment === c).map((a) => a.id);
  const containment = o.attributes.filter((a) => a.kind === 'containment').map((a) => a.key);
  return all(deq(o.attributes.filter((a) => a.kind === 'reference').map((a) => a.key), byContainment('referenced'), 'reference slots'),
    deq(containment, byContainment('contained'), 'containment slots'), deq([byContainment('referenced').length, containment.length], [1, 1], 'one of each'),
    deq(flagsOf(o, 'FL-CONTAINMENT').map((f) => f.key), containment, 'FL-CONTAINMENT'));
});
nscParse('W-CS1-Δ17', 'two-collections.contract.json', 'inventory-two-collections.jsonld', 0, (o) => {
  const ids = contract('two-collections.contract.json').collections.map((c) => c.id);
  return all(deq(o.objectTypes.length, 1, 'one type'), deq(o.objectTypes[0].collections.map((c) => c.id), [...ids].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)), 'collections in id order'), deq(ids.length, 2, 'two collections in the contract'));
});
nscParse('W-CS1-Δ18', 'no-artifacts.contract.json', 'inventory-no-artifacts.jsonld', 0, (o) => all(
  deq(o.objectTypes.flatMap((t) => t.collections.map((c) => c.artifact)).filter((a) => a !== null), [], 'artifacts not null'),
  deq(o.source.readiness, 'blocked', 'readiness'), flagsOf(o, 'FL-NSC-FINDING').some((f) => f.nscCode === 'NSC-X04') ? true : 'no FL-NSC-FINDING NSC-X04'));
nscParse('W-CS1-Δ19', 'no-digest.contract.json', 'inventory-no-digest.jsonld', 0, (o) => {
  const c = contract('no-digest.contract.json'), rep = NSCSPEC.assess(readFileSync(NSC('no-digest.contract.json')));
  return all(deq(['contractSha256' in c.provenance, 'generatorVersion' in c.provenance], [false, false], 'fixture: provenance.contractSha256/generatorVersion present'),
    deq(o.source.contractSha256, rep.computedSha256, 'contractSha256 = computedSha256'), deq(o.source.generatorVersion, null, 'generatorVersion'),
    flagsOf(o, 'FL-NSC-FINDING').some((f) => f.nscCode === 'NSC-A01') ? true : 'no FL-NSC-FINDING NSC-A01');
});
check('W-CS1-Δ21', () => {
  const cases = [['another kind', '{"kind": "something-else"}'], ['another contractVersion', JSON.stringify({ ...contract('teams.contract.json'), contractVersion: '2.0' })],
    ['an array', '[]'], ['a string', '"normalized-source-contract"']];
  for (const [what, text] of cases) {
    const out = join(TMP, `${n++}-never.jsonld`);
    const r = sdd('parse', tmp('neither.json', text), '--out', out);
    const v = all(exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, out));
    if (v !== true) return `${what}: ${v}`;
  }
  return true;
});
nscParse('W-CS1-Δ22', 'invalid/duplicate-member.contract.json', 'inventory-duplicate-member.jsonld', 1, (o) => {
  // The fixture's one factor (spec text): JSON.parse of its bytes is teams.contract.json's value, which the validator,
  // given that parsed value, admits as valid and ready.
  const parsed = JSON.parse(rd(NSC('invalid/duplicate-member.contract.json'))), byValue = NSCSPEC.assess(Buffer.from(JSON.stringify(parsed)));
  return all(deq(parsed, contract('teams.contract.json'), 'fixture: parsed value is not teams.contract.json\'s'),
    deq([NSCSPEC.admitted(byValue), byValue.readiness?.status], [true, 'ready'], 'fixture: the parsed value is not admitted and ready'),
    deq([o.objectTypes, o.attributes], [[], []], 'objectTypes/attributes'),
    deq(o.errors, [{ code: 'E-SRC-NSC-INVALID', nscCode: 'NSC-S00', class: 'validity', path: '', message: 'Duplicate member name in a JSON object.' }], 'errors'));
});
const N2 = () => JSON.parse(rd(NW('inventory.jsonld')));
nscParse('W-CS1-Δ23', 'bad-extension.contract.json', 'inventory-bad-extension.jsonld', 0, (o) => {
  const n2 = N2(), want = [...n2.flags.filter((f) => f.code !== 'FL-MULTILINE'), { code: 'FL-EXTENSION-IGNORED', key: null, paths: ['/extensions/nsc-gen:generation/multiline', '/extensions/nsc-gen:generation/omitted'] }].sort(NSCSPEC.flagOrder);
  const ext = contract('bad-extension.contract.json').extensions['nsc-gen:generation'];
  return all(deq([ext.omitted, ext.multiline], [42, 'bad'], 'fixture: extension members'), deq(o.source.readiness, 'ready', 'readiness'),
    deq([o.objectTypes, o.attributes], [n2.objectTypes, n2.attributes], 'slots and itemSha256 equal W-CS1-N2\'s'), deq(o.flags, want, 'flags'));
});
check('W-CS1-Δ23 C-S2, C-S3 (the contract stays reviewable)', () => {
  const inv = tmp('inv-bad-ext.jsonld', sdd('parse', NSC('bad-extension.contract.json')).out);
  const s = sdd('skeleton', inv); if (s.code !== 0) return 'skeleton: ' + exitIs(s, 0);
  const sk = JSON.parse(s.out), want = JSON.parse(rd(NW('skeleton.jsonld')));
  const dir = join(TMP, `${n++}-p`); const p = sdd('prompt', tmp('sk-bad-ext.jsonld', s.out), inv, '--out-dir', dir); if (p.code !== 0) return 'prompt: ' + exitIs(p, 0);
  return all(deq(sk.inventorySha256, createHash('sha256').update(readFileSync(inv)).digest('hex'), 'inventorySha256'),
    deq({ ...sk, inventorySha256: null }, { ...want, inventorySha256: null }, 'skeleton but for inventorySha256'),
    deq(dataLines(rd(join(dir, 'prompt-1-of-1.txt'))), dataLines(rd(NW('prompt.txt'))), 'DATA lines'));
});
// W-CS1-Δ24 (v0.8, R-S30 N-2 ruling): a present sampling.applied that is not a boolean is listed; no FL-SAMPLED.
nscParse('W-CS1-Δ24', 'bad-sampling.contract.json', 'inventory-bad-sampling.jsonld', 0, (o) => {
  const n2 = N2(), want = [...n2.flags, { code: 'FL-EXTENSION-IGNORED', key: null, paths: ['/extensions/nsc-gen:generation/sampling/applied'] }].sort(NSCSPEC.flagOrder);
  const c = contract('bad-sampling.contract.json'), t = contract('teams.contract.json');
  const one = JSON.parse(JSON.stringify(c)); one.extensions['nsc-gen:generation'].sampling.applied = false; one.provenance.contractSha256 = t.provenance.contractSha256;
  return all(deq([c.extensions['nsc-gen:generation'].sampling.applied, t.extensions['nsc-gen:generation'].sampling.applied], ['yes', false], 'fixture: sampling.applied'),
    deq(one, t, 'fixture: one factor (applied, and the recomputed digest)'),
    deq(c.provenance.contractSha256, NSCSPEC.assess(readFileSync(NSC('bad-sampling.contract.json'))).computedSha256, 'fixture: provenance.contractSha256 recomputed'),
    deq([o.objectTypes, o.attributes], [n2.objectTypes, n2.attributes], "slots and itemSha256 equal W-CS1-N2's"),
    deq(o.flags, want, 'flags'), deq(flagsOf(o, 'FL-SAMPLED'), [], 'FL-SAMPLED'));
});
// W-CS1-Δ25 (v0.8, R-S25 N-2 ruling): bytes that are not JSON are E-USAGE, exit 2, with no Inventory.
check('W-CS1-Δ25', () => {
  const f = F('invalid-input/not-json.json'), bytes = readFileSync(f);
  let json = true; try { JSON.parse(bytes.toString('utf8')); } catch { json = false; }
  const out = join(TMP, `${n++}-never.jsonld`), r = sdd('parse', f, '--out', out), r2 = sdd('parse', f);
  return all(deq(bytes.equals(readFileSync(F('jira-assets/minimal-organization.json')).subarray(0, 64)), true, 'fixture: the first 64 bytes of minimal-organization.json'),
    json ? 'fixture: the bytes parse as JSON' : true,
    exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, out), exitIs(r2, 2), stderrIs(r2, 'E-USAGE'), nothing(r2));
});
// ---- R-S30 amended 2026-12-09 (ADR-011): multi-line entries that name their attribute (W-CS1-Δ26 to Δ30). The base is
// NSC-GEN v0.4's Annex C contract (§11); each of Δ27–Δ30 replaces only its `multiline` list (the list below, verbatim
// from the witness text), keeps its contractId and recomputes provenance.contractSha256.
const JU = 'jira-users.contract.json';
const JU_EXT = '/extensions/nsc-gen:generation';
const JU_ML = {
  'jira-users-multiline.contract.json': [{ node: '#/issues/[]/fields/assignee/displayName', attribute: 'att:user/displayName', count: 3 }, { node: '#/issues/[]/fields/reporter/displayName', attribute: 'att:user/displayName', count: 2 }],
  'jira-users-multiline-legacy.contract.json': [{ node: '#/issues/[]/fields/assignee/displayName', count: 3 }, { node: '#/issues/[]/fields/reporter/displayName', count: 2 }, { node: '#/issues/[]/fields/summary', count: 1 }, { node: '#/issues/[]/fields/summary', count: 4 }],
  'jira-users-multiline-invalid.contract.json': [{ node: '#/issues/[]/fields/summary', attribute: 'att:user/nope', count: 2 }, { node: '#/issues/[]/fields/assignee', attribute: 'att:#/issues/[]/fields/assignee', count: 1 },
    { node: '#/issues/[]/fields/assignee/displayName', attribute: 42, count: 1 }, { node: '#/issues/[]/fields/assignee/displayName', attribute: null, count: 1 }, { attribute: 'att:user/displayName', count: 2 },
    { node: '#/issues/[]/fields/reporter/displayName', attribute: 'att:user/displayName', count: 0 }, { node: '#/issues/[]/fields/reporter', attribute: 'ent:user', count: 1 }],
  'jira-users-multiline-mixed.contract.json': [{ node: 'user/displayName', count: 9 }, { node: '#/issues/[]/fields/assignee/displayName', attribute: 'att:user/displayName', count: 3 },
    { node: '#/issues/[]/fields/assignee/displayName', attribute: 'att:user/displayName', count: 4 }, { node: '#/issues/[]/fields/reporter/displayName', attribute: 'att:user/displayName', count: 2 },
    { node: '#/issues/[]/fields/summary', count: 1 }, { node: '#/issues/[]/fields/assignee/accountId', attribute: 'att:user/accountId', count: 1 }],
  // W-CS1-Δ31 (the sum's range, registrar's review 2026-12-10). The counts are within 2^53 - 1, so exact as JS numbers.
  'jira-users-multiline-limit.contract.json': [{ node: '#/issues/[]/fields/assignee/displayName', attribute: 'att:user/displayName', count: 9007199254740990 },
    { node: '#/issues/[]/fields/reporter/displayName', attribute: 'att:user/displayName', count: 2 }, { node: '#/issues/[]/fields/reporter/displayName', attribute: 'att:user/displayName', count: 1 },
    { node: '#/issues/[]/fields/creator/displayName', attribute: 'att:user/displayName', count: 1 }],
};
// The fixture's one factor: its `multiline` is the witness text's list; with the base's list and digest put back it is
// the base contract (JCS-equal); same contractId; its recorded digest is the validator's computedSha256; admitted.
function juFixture(file) {
  const bytes = readFileSync(NSC(file)), c = JSON.parse(bytes.toString('utf8')), b = contract(JU), rep = NSCSPEC.assess(bytes);
  const one = JSON.parse(JSON.stringify(c)); one.extensions['nsc-gen:generation'].multiline = b.extensions['nsc-gen:generation'].multiline; one.provenance.contractSha256 = b.provenance.contractSha256;
  return all(deq(NSCSPEC.jcs(c.extensions['nsc-gen:generation'].multiline), NSCSPEC.jcs(JU_ML[file]), `fixture ${file}: multiline is the witness text's list`),
    deq(NSCSPEC.jcs(one), NSCSPEC.jcs(b), `fixture ${file}: one factor (multiline and the recomputed digest)`), deq(c.contractId, b.contractId, `fixture ${file}: contractId kept`),
    deq(c.provenance.contractSha256, rep.computedSha256, `fixture ${file}: provenance.contractSha256 recomputed`), deq(NSCSPEC.admitted(rep), true, `fixture ${file}: admitted`));
}
const D26 = () => JSON.parse(rd(NW('inventory-jira-users.jsonld')));
const IGN = (...is) => ({ code: 'FL-EXTENSION-IGNORED', key: null, paths: is.map((i) => `${JU_EXT}/multiline/${i}`).sort() });
const ML = (key, count) => ({ code: 'FL-MULTILINE', key, count });
const sameSlotsAs26 = (o) => { const d = D26(); return deq([o.objectTypes, o.attributes], [d.objectTypes, d.attributes], "slots and every itemSha256 equal W-CS1-Δ26's"); };
const flags26Plus = (o, ...extra) => deq(o.flags, [...D26().flags, ...extra].sort(NSCSPEC.flagOrder), "flags = W-CS1-Δ26's plus the stated flags, in R-S19 order");
nscParse('W-CS1-Δ26', JU, 'inventory-jira-users.jsonld', 0, (o) => {
  const c = contract(JU), slot = (k) => o.attributes.find((a) => a.key === k);
  const user = o.objectTypes.find((t) => t.key === 'ent:user');
  return all(deq(NSCSPEC.sha(readFileSync(NSC(JU))), '37914f6c05ffa43f8e9b7bd2c0afe9153d4925ae13ba11a25fe0568cb2998ac7', 'fixture: SHA-256 of the vendored Annex C contract (§11)'),
    deq(c.extensions['nsc-gen:generation'].multiline, [], 'fixture: multiline is empty'),
    deq(o.source.readiness, 'ready', 'readiness'),
    deq([o.source.contractId, o.source.contractSha256, o.source.generatorVersion], ['nsc:gen:2b22a7edca2c6535', '22f48dc5173836951525a612c0d0319a09881e410093c3324822e8bdee8095c6', 'nsc-gen/1.1.0'], 'source contractId/contractSha256/generatorVersion'),
    deq(o.objectTypes.map((t) => t.key), ['ent:#/issues/[]', 'ent:user'], 'objectTypes'),
    deq(user?.collections.map((x) => x.id), ['col:#/issues/[]/fields/assignee', 'col:#/issues/[]/fields/reporter'], "the User's collections"),
    deq(o.attributes.filter((a) => a.kind === 'attribute').map((a) => a.key), ['att:#/issues/[]/key', 'att:#/issues/[]/fields/summary', 'att:user/accountId', 'att:user/displayName', 'att:user/active'], 'attribute slots'),
    deq(o.attributes.filter((a) => a.kind === 'reference').map((a) => [a.key, a.target]), [['att:#/issues/[]/fields/assignee', 'ent:user'], ['att:#/issues/[]/fields/reporter', 'ent:user']], 'reference slots and targets'),
    deq(o.attributes.filter((a) => a.kind === 'containment'), [], 'no containment slot'), slot('att:user/displayName') ? true : 'no slot att:user/displayName',
    deq(o.flags.map((f) => [f.code, f.key, f.nscCode ?? f.omitted ?? null]), [['FL-NO-LABEL', 'ent:#/issues/[]', null], ['FL-NO-LABEL', 'ent:user', null], ['FL-NSC-FINDING', 'ent:#/issues/[]', 'NSC-A05'], ['FL-OMITTED', null, ['#/startAt', '#/total']]], 'flags exactly (no FL-MULTILINE, no FL-EXTENSION-IGNORED)'));
});
// C-S2 and C-S3 on an inventory: the skeleton (and its inventorySha256) and the DATA lines; `skWant`/`promptWant` name
// the witness files whose content (skeleton but for inventorySha256; DATA lines) must be equal, or byte-equal when `exact`.
function juReview(invText, exact) {
  const inv = tmp('ju-inv.jsonld', invText), s = sdd('skeleton', inv); if (s.code !== 0) return 'skeleton: ' + exitIs(s, 0);
  const sk = JSON.parse(s.out), want = JSON.parse(rd(NW('skeleton-jira-users.jsonld')));
  const dir = join(TMP, `${n++}-p`), p = sdd('prompt', tmp('ju-sk.jsonld', s.out), inv, '--out-dir', dir); if (p.code !== 0) return 'prompt: ' + exitIs(p, 0);
  const files = readdirSync(dir).sort(); if (files.join() !== 'prompt-1-of-1.txt,prompt-set.jsonld') return `prompt files: ${files}`;
  const text = rd(join(dir, 'prompt-1-of-1.txt'));
  return all(deq(sk.inventorySha256, NSCSPEC.sha(Buffer.from(invText, 'utf8')), 'inventorySha256'),
    exact ? all(sameFile(s.out, NW('skeleton-jira-users.jsonld')), sameFile(text, NW('prompt-jira-users.txt'))) : true,
    deq({ ...sk, inventorySha256: null }, { ...want, inventorySha256: null }, 'skeleton equal to nsc/skeleton-jira-users.jsonld but for inventorySha256'),
    deq(dataLines(text), dataLines(rd(NW('prompt-jira-users.txt'))), "DATA lines equal nsc/prompt-jira-users.txt's"));
}
check('W-CS1-Δ26 C-S2 → nsc/skeleton-jira-users.jsonld, C-S3 → nsc/prompt-jira-users.txt', () => {
  const r = sdd('skeleton', NW('inventory-jira-users.jsonld')); if (r.code !== 0) return exitIs(r, 0);
  return all(juReview(rd(NW('inventory-jira-users.jsonld')), true), nscSkeleton(JSON.parse(r.out), 'inventory-jira-users.jsonld', JU),
    nscData(rd(NW('prompt-jira-users.txt')), 'inventory-jira-users.jsonld'));
});
nscParse('W-CS1-Δ27', 'jira-users-multiline.contract.json', 'inventory-jira-users-multiline.jsonld', 0, (o) => all(juFixture('jira-users-multiline.contract.json'),
  sameSlotsAs26(o), flags26Plus(o, ML('att:user/displayName', 5)),
  deq(flagsOf(o, 'FL-MULTILINE'), [{ code: 'FL-MULTILINE', key: 'att:user/displayName', count: 5 }], 'exactly one FL-MULTILINE {code, key, count}'),
  deq(flagsOf(o, 'FL-EXTENSION-IGNORED'), [], 'no FL-EXTENSION-IGNORED')));
check('W-CS1-Δ27 C-S2, C-S3 (the flag is advisory)', () => { const r = sdd('parse', NSC('jira-users-multiline.contract.json')); if (r.code !== 0) return exitIs(r, 0); return juReview(r.out, false); });
nscParse('W-CS1-Δ28', 'jira-users-multiline-legacy.contract.json', 'inventory-jira-users-multiline-legacy.jsonld', 0, (o) => all(juFixture('jira-users-multiline-legacy.contract.json'),
  sameSlotsAs26(o), flags26Plus(o, ML('att:#/issues/[]/fields/summary', 1), IGN(0, 1)),
  deq(flagsOf(o, 'FL-MULTILINE'), [ML('att:#/issues/[]/fields/summary', 1)], 'FL-MULTILINE from the first entry for the slot only')));
nscParse('W-CS1-Δ29', 'jira-users-multiline-invalid.contract.json', 'inventory-jira-users-multiline-invalid.jsonld', 0, (o) => all(juFixture('jira-users-multiline-invalid.contract.json'),
  sameSlotsAs26(o), flags26Plus(o, IGN(0, 1, 2, 3, 4, 5, 6)), deq(flagsOf(o, 'FL-MULTILINE'), [], 'no FL-MULTILINE (no fallback to node)')));
nscParse('W-CS1-Δ30', 'jira-users-multiline-mixed.contract.json', 'inventory-jira-users-multiline-mixed.jsonld', 0, (o) => all(juFixture('jira-users-multiline-mixed.contract.json'),
  sameSlotsAs26(o), flags26Plus(o, ML('att:#/issues/[]/fields/summary', 1), ML('att:user/accountId', 1), ML('att:user/displayName', 5), IGN(0, 2)),
  deq(flagsOf(o, 'FL-EXTENSION-IGNORED'), [{ code: 'FL-EXTENSION-IGNORED', key: null, paths: [`${JU_EXT}/multiline/0`, `${JU_EXT}/multiline/2`] }], 'FL-EXTENSION-IGNORED paths')));
// W-CS1-Δ31: one factor, a sum that would pass 9007199254740991. The second entry would carry the sum to 2^53 and is
// listed; the third repeats the second's pair, which the second still holds, and is listed though it would fit; the
// fourth fits and the sum reaches the limit exactly. The fixture's counts are also checked as written in its bytes
// (exact), and the judge's model is checked against the witness text's statement.
nscParse('W-CS1-Δ31', 'jira-users-multiline-limit.contract.json', 'inventory-jira-users-multiline-limit.jsonld', 0, (o) => {
  const file = 'jira-users-multiline-limit.contract.json', text = rd(NSC(file));
  const written = [...text.matchAll(/"count"\s*:\s*([0-9]+)/g)].map((m) => m[1]);
  const want = [ML('att:user/displayName', 9007199254740991), IGN(1, 2)];
  return all(juFixture(file), deq(written, ['9007199254740990', '2', '1', '1'], 'fixture: the counts as written'),
    deq((BigInt(written[0]) + 1n).toString(), '9007199254740991', 'witness text: 9007199254740990 + 1 is the limit'),
    deq(NSCSPEC.extensionFlags(contract(file)).filter((f) => f.code === 'FL-MULTILINE' || f.code === 'FL-EXTENSION-IGNORED'), [...want].sort(NSCSPEC.flagOrder), "judge's model against the witness text"),
    sameSlotsAs26(o), flags26Plus(o, ...want),
    deq(flagsOf(o, 'FL-MULTILINE'), [{ code: 'FL-MULTILINE', key: 'att:user/displayName', count: 9007199254740991 }], 'exactly one FL-MULTILINE, count 9007199254740991 (not 9007199254740992)'),
    deq(flagsOf(o, 'FL-EXTENSION-IGNORED'), [{ code: 'FL-EXTENSION-IGNORED', key: null, paths: [`${JU_EXT}/multiline/1`, `${JU_EXT}/multiline/2`] }], 'exactly one FL-EXTENSION-IGNORED, paths /multiline/1 and /2'));
});
// ---- Real output of built NSC-GEN v0.4.1 (registrar's direction, 2026-12-10): W-CS1-Δ32 to Δ34. The contracts under
// fixtures/nsc/v041/ are kept as the build wrote them (none is edited), so the fixture checks are: the SHA-256 §11 records,
// admitted by the vendored validator, the recorded provenance.contractSha256 = the validator's computedSha256, and the
// judge's own R-S30 model (NSCSPEC.extensionFlags) giving exactly the extension flags the witness text states.
const V041 = (f) => 'v041/' + f;
const V041_SHA = { // §11, "Issued from real NSC-GEN v0.4.1 output"
  'jira-users-multiline.contract.json': '1f651bf2893f38a42428f40d03490c7f6b7655a8167d394a23071f7f468b8d0e',
  'jira-users.contract.json': 'cf7f04b084d6d0c2c1dfed7e018a694a1f8de2ff5d178367cdb99cb94100fe9b',
  'jira-search-users.contract.json': 'a5aa41bc11ea5a00cb6a8330c7fab64ac334fa49284228c2465bc0fd3f4eebb0',
  'jira-users-shared-user.contract.json': '5a5f6784abba36b869f93bdcf0728bde09bd9b8e1e9ed1bdd2669d6d3e5279d7',
};
function v041Fixture(file, cid, csha) {
  const bytes = readFileSync(NSC(V041(file))), c = JSON.parse(bytes.toString('utf8')), rep = NSCSPEC.assess(bytes);
  return all(deq(NSCSPEC.sha(bytes), V041_SHA[file], `fixture ${file}: SHA-256 (§11)`), deq(NSCSPEC.admitted(rep), true, `fixture ${file}: admitted by the vendored validator`),
    deq([c.contractId, c.provenance.contractSha256, rep.computedSha256, c.provenance.generatorVersion], [cid, csha, csha, 'nsc-gen/1.2.0'], `fixture ${file}: contractId, recorded and computed contractSha256, generatorVersion`));
}
const v041Source = (o, cid, csha) => deq([o.source.readiness, o.source.contractId, o.source.contractSha256, o.source.generatorVersion], ['ready', cid, csha, 'nsc-gen/1.2.0'], 'readiness, source.contractId/contractSha256/generatorVersion');
const v041Model = (file, want) => deq(NSCSPEC.extensionFlags(contract(V041(file))).filter((f) => f.code === 'FL-MULTILINE' || f.code === 'FL-EXTENSION-IGNORED'), [...want].sort(NSCSPEC.flagOrder), "judge's R-S30 model against the witness text");
const mlEntries = (file) => contract(V041(file)).extensions['nsc-gen:generation'].multiline.map((e) => [e.node, e.attribute, e.count]);
// W-CS1-Δ32's slots, read as the witness text can hold: the example's input is `jira-users-multiline.json`, which the contract
// records as its artifact's `name` (source.artifacts) and C-S1 copies into each collection's `artifact`, so the slots equal
// W-CS1-Δ26's but for that name (reported to the registrar as a discrepancy in the witness text); every itemSha256 equal
// (R-S31 does not project the artifact).
const sameSlotsAs26But = (o, artifactName) => {
  const d = D26(), rename = (ts) => ts.map((t) => ({ ...t, collections: t.collections.map((c) => (c.artifact ? { ...c, artifact: { ...c.artifact, name: artifactName } } : c)) }));
  return all(deq(contract(V041('jira-users-multiline.contract.json')).source.artifacts.map((a) => a.name), [artifactName], 'fixture: the artifact name the contract records'),
    deq([...d.objectTypes, ...d.attributes].map((x) => [x.key, x.itemSha256]), [...o.objectTypes, ...o.attributes].map((x) => [x.key, x.itemSha256]), "every slot key and itemSha256 equal W-CS1-Δ26's"),
    deq([o.objectTypes, o.attributes], [rename(d.objectTypes), d.attributes], "slots equal W-CS1-Δ26's but for the collections' artifact name"));
};
// W-CS1-Δ32: NSC-GEN's own v0.4.1 example. Its entries for the User's two paths (1 at the assignee's, 2 at the reporter's)
// sum to 3; the summary's entry names the summary's slot.
{
  const f = 'jira-users-multiline.contract.json', cid = 'nsc:gen:a691113668898ac7', csha = 'e16bf529829e774db7f6a843a3f5ef96926a91fdeda104d943a5f236c0379130';
  const want = [ML('att:#/issues/[]/fields/summary', 1), ML('att:user/displayName', 3)];
  nscParse('W-CS1-Δ32', V041(f), 'inventory-v041-jira-users-multiline.jsonld', 0, (o) => all(v041Fixture(f, cid, csha),
    deq(mlEntries(f).filter((e) => e[1] === 'att:user/displayName').map((e) => [e[0], e[2]]), [['#/issues/[]/fields/assignee/displayName', 1], ['#/issues/[]/fields/reporter/displayName', 2]], "fixture: the entries for the User's two paths"),
    v041Model(f, want), v041Source(o, cid, csha), sameSlotsAs26But(o, 'jira-users-multiline.json'), flags26Plus(o, ...want),
    deq(flagsOf(o, 'FL-MULTILINE'), [...want].sort(NSCSPEC.flagOrder), 'FL-MULTILINE summary 1 and user/displayName 3'),
    deq(flagsOf(o, 'FL-EXTENSION-IGNORED'), [], 'no FL-EXTENSION-IGNORED')));
}
// W-CS1-Δ33: the shared User's names multi-line at both paths (the build writes 3 at the assignee's path and 2 at the
// reporter's), in the next extract of Annex C's source: Annex C's contractId, one FL-MULTILINE with the sum 5.
{
  const f = 'jira-users-shared-user.contract.json', cid = 'nsc:gen:2b22a7edca2c6535', csha = 'f71907930eec3c988132fc05efe3ad93c92d8f3f98b6263c8569341fe9510f85';
  const want = [ML('att:user/displayName', 5)];
  nscParse('W-CS1-Δ33', V041(f), 'inventory-v041-jira-users-shared-user.jsonld', 0, (o) => {
    const inBytes = readFileSync(NSC('v041/shared-user/jira-users.json')), input = JSON.parse(inBytes.toString('utf8'));
    const names = (role) => input.issues.map((i) => i.fields[role]?.displayName);
    return all(v041Fixture(f, cid, csha), deq(cid, contract(JU).contractId, "fixture: Annex C's contractId"),
      deq(NSCSPEC.sha(inBytes), '5252b219dd9c29c1de20d54db9f12c8a01e2f1277c5552432e42b29aeb5374a2', 'fixture: SHA-256 of the hand-made input (§11)'),
      deq(names('assignee'), ['Ana\nB', 'C\nD', 'C\nD'], 'fixture: assignee names (§11)'),
      deq([names('reporter')[0], /[\r\n]/.test(names('reporter')[1] ?? ''), names('reporter')[2]], ['Ana\nB', true, 'plain'], 'fixture: reporter names (§11)'),
      deq(mlEntries(f), [['#/issues/[]/fields/assignee/displayName', 'att:user/displayName', 3], ['#/issues/[]/fields/reporter/displayName', 'att:user/displayName', 2]], 'fixture: the build writes 3 at the assignee\'s path and 2 at the reporter\'s'),
      v041Model(f, want), v041Source(o, cid, csha), sameSlotsAs26(o), flags26Plus(o, ...want),
      deq(flagsOf(o, 'FL-MULTILINE'), [{ code: 'FL-MULTILINE', key: 'att:user/displayName', count: 5 }], 'exactly one FL-MULTILINE {code, key, count}'),
      deq(flagsOf(o, 'FL-EXTENSION-IGNORED'), [], 'no FL-EXTENSION-IGNORED'));
  });
}
// W-CS1-Δ34: a null object at a declared path (NSC-GEN D22): Annex B's input with the assignee declared as a User.
{
  const f = 'jira-search-users.contract.json', cid = 'nsc:gen:b1bfbe3941c010a4', csha = '2e293e4eefe47712da536460c77947f88516b70f1a5a605cbd91084e54e726b2';
  nscParse('W-CS1-Δ34', V041(f), 'inventory-v041-jira-search-users.jsonld', 0, (o) => all(v041Fixture(f, cid, csha), v041Model(f, []), v041Source(o, cid, csha),
    deq(o.objectTypes.map((t) => t.key), ['ent:#/issues/[]', 'ent:user'], 'objectTypes'),
    deq(o.attributes.filter((a) => a.kind === 'reference').map((a) => [a.key, a.target]), [['att:#/issues/[]/fields/assignee', 'ent:user']], 'reference slot and target'),
    deq(o.attributes.filter((a) => a.kind === 'attribute').map((a) => a.key), ['att:#/issues/[]/key', 'att:#/issues/[]/fields/summary', 'att:#/issues/[]/fields/labels', 'att:#/issues/[]/fields/components', 'att:user/accountId'], 'attribute slots'),
    deq(o.flags.map((f) => [f.code, f.key, f.nscCode ?? f.omitted ?? f.valueKind ?? null]), [['FL-NO-LABEL', 'ent:#/issues/[]', null], ['FL-NO-LABEL', 'ent:user', null], ['FL-NSC-FINDING', 'ent:#/issues/[]', 'NSC-A05'],
      ['FL-OMITTED', null, ['#/issues/[]/fields/resolution', '#/startAt', '#/total']], ['FL-OPAQUE-VALUE', 'att:#/issues/[]/fields/components', 'object']], 'flags exactly, in R-S19 order')));
}
const MAX = 9007199254740991; // 2^53 - 1, exact as a JS number
// R-S30 (constructed, the judge's reading): each extension member is read only with its stated type. Each variant is
// teams.contract.json with one change to extensions["nsc-gen:generation"] and no provenance.contractSha256 (optional,
// W-CS1-Δ19), so the validator admits it; the inventory is judged by nscRules, which computes R-S30 from the spec text.
for (const [what, fn, MLW] of [
  ['sampling.applied true → FL-SAMPLED', (x) => { x.sampling = { applied: true }; }],
  ['sampling.applied absent → nothing', (x) => { x.sampling = {}; }],
  ['sampling absent → nothing', (x) => { delete x.sampling; }],
  ['sampling.applied null → listed', (x) => { x.sampling = { applied: null }; }],
  ['sampling.applied 1 → listed', (x) => { x.sampling = { applied: 1 }; }],
  ['sampling not an object → /sampling listed', (x) => { x.sampling = 'all'; }],
  ['multiline entry naming no attribute slot → listed', (x) => { x.multiline = [...x.multiline, { node: '#/No Such Column', count: 3 }]; }],
  ['multiline entry with count 0 → listed', (x) => { x.multiline = [{ ...x.multiline[0], count: 0 }]; }],
  ['omitted with a non-string entry → that entry listed', (x) => { x.omitted = ['#/b', 7, '#/a', '#/b']; }],
  // R-S30 amended 2026-12-09 (ADR-011). teams.contract.json's attribute slots are att:#/Team%20ID, att:#/Team%20Name,
  // att:#/App%20Codes and att:#/Maintainer; its own list is [{node: "#/App Codes", count: 2}]. Each case also states the
  // multi-line flags the amended text gives (MLW), so the judge's model is itself checked against the text.
  ['multiline entries with attribute → one FL-MULTILINE, counts summed', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: 2 }, { node: '#/b', attribute: 'att:#/Maintainer', count: 3 }]; }, [ML('att:#/Maintainer', 5)]],
  ['multiline attribute names no slot, node names one → listed, no fallback to node', (x) => { x.multiline = [{ node: '#/App Codes', attribute: 'att:#/App Codes', count: 2 }]; }, [IGN(0)]],
  ['multiline attribute null / number / absent node → listed, no fallback', (x) => { x.multiline = [{ node: '#/App Codes', attribute: null, count: 2 }, { node: '#/App Codes', attribute: 7, count: 2 }, { attribute: 'att:#/App%20Codes', count: 2 }]; }, [IGN(0, 1, 2)]],
  ['multiline attribute names the entity → listed', (x) => { x.multiline = [{ node: '#', attribute: 'ent:#', count: 1 }]; }, [IGN(0)]],
  ['multiline repeated (attribute, node) pair → the later listed, the first counted', (x) => { x.multiline = [{ node: '#/App Codes', attribute: 'att:#/App%20Codes', count: 2 }, { node: '#/App Codes', attribute: 'att:#/App%20Codes', count: 7 }, { node: '#/Other', attribute: 'att:#/App%20Codes', count: 1 }]; }, [ML('att:#/App%20Codes', 3), IGN(1)]],
  ['multiline repeated pair whose later count is 0 → listed, not counted', (x) => { x.multiline = [{ node: '#/A', attribute: 'att:#/Team%20ID', count: 4 }, { node: '#/A', attribute: 'att:#/Team%20ID', count: 0 }]; }, [ML('att:#/Team%20ID', 4), IGN(1)]],
  ['multiline legacy entry before an explicit one for its slot → the legacy entry listed, not counted', (x) => { x.multiline = [{ node: '#/App Codes', count: 9 }, { node: '#/x', attribute: 'att:#/App%20Codes', count: 4 }]; }, [ML('att:#/App%20Codes', 4), IGN(0)]],
  ['multiline legacy entry after an explicit one → listed; another slot\'s legacy entries keep the first', (x) => { x.multiline = [{ node: '#/x', attribute: 'att:#/App%20Codes', count: 4 }, { node: '#/App Codes', count: 9 }, { node: '#/Maintainer', count: 2 }, { node: '#/Maintainer', count: 5 }]; }, [ML('att:#/App%20Codes', 4), ML('att:#/Maintainer', 2), IGN(1)]],
  ['multiline attribute with whitespace-escaped key and an unescaped one → the unescaped is no key', (x) => { x.multiline = [{ node: '#/App Codes', attribute: 'att:#/App%20Codes', count: 1 }, { node: '#/Team ID', attribute: 'att:#/Team ID', count: 1 }]; }, [ML('att:#/App%20Codes', 1), IGN(1)]],
  // The sum's range (R-S30, registrar's review 2026-12-10): a sum stays at most 9007199254740991 (MAX below). Every
  // count here is within MAX, so exact as a JS number; the expected sums are stated as literals, not computed.
  ['range: MAX + 2 → the second listed, the sum stays MAX', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: MAX }, { node: '#/b', attribute: 'att:#/Maintainer', count: 2 }]; }, [ML('att:#/Maintainer', 9007199254740991), IGN(1)]],
  ['range: MAX + 1 → the second listed (one past the limit)', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: MAX }, { node: '#/b', attribute: 'att:#/Maintainer', count: 1 }]; }, [ML('att:#/Maintainer', 9007199254740991), IGN(1)]],
  ['range: reaching MAX exactly → added', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: 9007199254740000 }, { node: '#/b', attribute: 'att:#/Maintainer', count: 991 }]; }, [ML('att:#/Maintainer', 9007199254740991)]],
  ['range: MAX - 1 + 2 listed, a later 1 still added (reaches MAX)', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Team%20ID', count: 9007199254740990 }, { node: '#/b', attribute: 'att:#/Team%20ID', count: 2 }, { node: '#/c', attribute: 'att:#/Team%20ID', count: 1 }]; }, [ML('att:#/Team%20ID', 9007199254740991), IGN(1)]],
  ['range: a later fitting entry added below the limit', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Team%20ID', count: 9007199254740000 }, { node: '#/b', attribute: 'att:#/Team%20ID', count: 5000 }, { node: '#/c', attribute: 'att:#/Team%20ID', count: 3 }]; }, [ML('att:#/Team%20ID', 9007199254740003), IGN(1)]],
  ['range: a range-listed entry holds its pair → a later fitting entry with that pair listed as a repeat', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: 9007199254740990 }, { node: '#/b', attribute: 'att:#/Maintainer', count: 5 }, { node: '#/b', attribute: 'att:#/Maintainer', count: 1 }, { node: '#/c', attribute: 'att:#/Maintainer', count: 1 }]; }, [ML('att:#/Maintainer', 9007199254740991), IGN(1, 2)]],
  ['range: per slot (another slot\'s sum is its own)', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: MAX }, { node: '#/a', attribute: 'att:#/Team%20ID', count: MAX }, { node: '#/b', attribute: 'att:#/Team%20Name', count: 9007199254740990 }, { node: '#/c', attribute: 'att:#/Team%20Name', count: 1 }, { node: '#/d', attribute: 'att:#/Maintainer', count: 1 }]; }, [ML('att:#/Maintainer', 9007199254740991), ML('att:#/Team%20ID', 9007199254740991), ML('att:#/Team%20Name', 9007199254740991), IGN(4)]],
  ['range: the same node under two attributes is two pairs, each within its own slot', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: MAX }, { node: '#/a', attribute: 'att:#/App%20Codes', count: 7 }, { node: '#/a', attribute: 'att:#/Maintainer', count: 1 }]; }, [ML('att:#/App%20Codes', 7), ML('att:#/Maintainer', 9007199254740991), IGN(2)]],
  ['range: a legacy entry for a slot whose explicit entries reach MAX → listed; a legacy MAX on another slot kept', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: MAX }, { node: '#/Maintainer', count: MAX }, { node: '#/Team ID', count: MAX }, { node: '#/Team ID', count: 1 }]; }, [ML('att:#/Maintainer', 9007199254740991), ML('att:#/Team%20ID', 9007199254740991), IGN(1)]],
  ['range: many small entries after a large one, sum past 2^53 only in floating point', (x) => { x.multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: 9007199254740990 }, { node: '#/b', attribute: 'att:#/Maintainer', count: 1 }, { node: '#/c', attribute: 'att:#/Maintainer', count: 1 }, { node: '#/d', attribute: 'att:#/Maintainer', count: 1 }]; }, [ML('att:#/Maintainer', 9007199254740991), IGN(2, 3)]],
]) check(`C-S1 R-S30 extension (constructed): ${what}`, () => {
  const c = contract('teams.contract.json'); delete c.provenance.contractSha256; fn(c.extensions['nsc-gen:generation']);
  const f = tmp('ext.contract.json', JSON.stringify(c, null, 2) + '\n'), r = sdd('parse', f);
  const want = NSCSPEC.extensionFlags(c), ml = want.filter((x) => x.code === 'FL-MULTILINE' || x.code === 'FL-EXTENSION-IGNORED');
  const model = MLW ? deq(ml, [...MLW].sort(NSCSPEC.flagOrder), "judge's model against the amended text (FL-MULTILINE, FL-EXTENSION-IGNORED)") : true;
  if (r.code !== 0) return all(model, exitIs(r, 0));
  const inv = JSON.parse(r.out);
  return all(model, exactCounts(r.out), nscRules(inv, f), deq(inv.flags.filter((x) => EXT_CODES.includes(x.code)), want, 'extension flags'));
});
// R-S30's range rests on admission: "NSC-S00 refuses any larger integer at admission, so each count alone is within it".
// A count of 2^53 (and 2^53 + 1, which JSON.parse would read as 2^53) in the extension: the vendored validator must
// refuse it, and C-S1 then writes what R-S25 gives for a contract not admitted (judged by nscRules), never a flag.
for (const big of ['9007199254740992', '9007199254740993']) check(`C-S1 R-S30 range (constructed): a count of ${big} is refused at admission (NSC-S00)`, () => {
  const c = contract('teams.contract.json'); delete c.provenance.contractSha256;
  c.extensions['nsc-gen:generation'].multiline = [{ node: '#/a', attribute: 'att:#/Maintainer', count: 7 }];
  const text = swap(JSON.stringify(c, null, 2) + '\n', '"count": 7', `"count": ${big}`), f = tmp('big.contract.json', text), rep = NSCSPEC.assess(Buffer.from(text, 'utf8'));
  const model = all(deq(NSCSPEC.admitted(rep), false, 'the vendored validator admits the count'), deq(NSCSPEC.expectedErrors(rep).map((e) => e.nscCode), ['NSC-S00'], "the validator's refusal is NSC-S00"));
  const r = sdd('parse', f); if (r.code !== 1) return all(model, exitIs(r, 1));
  const inv = JSON.parse(r.out);
  return all(model, exactCounts(r.out), nscRules(inv, f), deq(flagsOf(inv, 'FL-MULTILINE'), [], 'no FL-MULTILINE'));
});
check('C-S1 inventory (W-CS7-Δ7 nsc/inventory-v2)', () => { const r = sdd('parse', NSC('teams-v2.contract.json')); return all(exitIs(r, 0), sameFile(r.out, NW('inventory-v2.jsonld')), nscRules(JSON.parse(r.out), 'teams-v2.contract.json')); });

// ---------------- C-S2 skeleton ----------------
for (const [id, inv, sk] of [['W-CS2-N', 'minimal/inventory.jsonld', 'minimal/skeleton.jsonld'], ['W-CS2-Δ1', 'full/inventory.jsonld', 'full/skeleton.jsonld'], ['C-S2 skeleton (W-JS3 v2)', 'minimal/inventory-v2.jsonld', 'minimal/skeleton-v2.jsonld'], ['C-S2 skeleton (hostile)', 'hostile/inventory.jsonld', 'hostile/skeleton.jsonld']])
  check(id, () => { const r = sdd('skeleton', W(inv)); return all(exitIs(r, 0), sameFile(r.out, W(sk))); });
// W-CS2-Δ2 (v0.8): a foreign IRI, neither the bundled sdd-v2 nor the historical sdd-v1 (that one is W-CS2-Δ5).
check('W-CS2-Δ2', () => { const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('skeleton', tmp('foreign.jsonld', foreignCtx(rd(W('minimal/inventory.jsonld')))), '--out', out); return all(exitIs(r, 1), stderrIs(r, 'E-CTX-EXTERNAL'), nothing(r, out)); });
// W-CS2-Δ5 (v0.8, R-S16): the historical context is E-USAGE with R-S16's detail, never E-CTX-EXTERNAL.
check('W-CS2-Δ5', () => {
  const inv = W('superseded/v7/minimal/inventory.jsonld'), out = join(TMP, `${n++}-never.jsonld`);
  const r = sdd('skeleton', inv, '--out', out);
  return all(deq(JSON.parse(rd(inv))['@context'], CTX_V1, 'fixture @context'), exitIs(r, 2), stderrIs(r, 'E-USAGE', RS16_DETAIL),
    (r.out + r.err).includes('E-CTX-EXTERNAL') ? 'names E-CTX-EXTERNAL' : true, nothing(r, out));
});
// W-CS2-Δ6 (v1.0, R-S16 ruled 2026-12-12): the SDD's context on another artifact is E-USAGE with R-S16's detail, no
// network attempt.
check('W-CS2-Δ6', () => {
  const out = join(TMP, `${n++}-never.jsonld`), r = sddGuarded('skeleton', tmp('inv-v3ctx.jsonld', swap(rd(W('minimal/inventory.jsonld')), CTX, CTX_SDD)), '--out', out);
  return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', RS16_V3_DETAIL), (r.out + r.err).includes('E-CTX-EXTERNAL') ? 'names E-CTX-EXTERNAL' : true, nothing(r, out), noNetwork(r));
});
// R-S34 (v0.8): every Jira Skeleton carries, after @type, source {format: "jira-assets-import/2021_09_15"}.
check('W-CS2-N R-S34 (Jira skeletons)', () => {
  for (const f of ['minimal/skeleton.jsonld', 'minimal/skeleton-v2.jsonld', 'full/skeleton.jsonld', 'hostile/skeleton.jsonld', 'hostile/placeholders-skeleton.jsonld']) {
    const o = JSON.parse(rd(W(f)));
    const v = all(deq(Object.keys(o).slice(0, 3), ['@context', '@type', 'source'], f + ' member order'), deq(o.source, { format: 'jira-assets-import/2021_09_15' }, f + ' source'),
      deq(o.slots.filter((s) => 'valueKind' in s).map((s) => s.key), [], f + ' slots with valueKind'));
    if (v !== true) return v;
  }
  return true;
});
// W-CS2-Δ4 (v0.8, R-S26, R-S27, R-S28, R-S34): the NSC Skeleton, judged against the contract it came from.
function nscSkeleton(sk, invFile, contractFile) {
  const inv = JSON.parse(rd(NW(invFile))), ct = contract(contractFile), slots = NSCSPEC.slotsOf(ct);
  const want = (s) => s.kind === 'type' ? { key: s.key, kind: 'type', recordClass: null, referentClass: null }
    : s.kind === 'attribute' ? { key: s.key, kind: 'attribute', valueKind: s.valueKind, datatype: NSCSPEC.DATATYPE[s.valueKind], iceClass: null }
      : s.kind === 'reference' ? { key: s.key, kind: 'reference', target: s.target, relation: null } : { key: s.key, kind: 'containment', child: s.child, container: s.container, relation: null };
  return all(deq(Object.keys(sk).slice(0, 3), ['@context', '@type', 'source'], 'member order'), deq(sk.source, { format: 'nsc/1.0', contractId: inv.source.contractId }, 'source (R-S34)'),
    deq(sk.inventorySha256, createHash('sha256').update(readFileSync(NW(invFile))).digest('hex'), 'inventorySha256'),
    deq(sk.slots.map((s) => Object.keys(s)), slots.map((s) => NSCSPEC.SLOT_FIELDS[s.kind]), 'slot fields (R-S34)'),
    deq(sk.slots, slots.map(want), 'slots (R-S26, R-S28, R-S34)'), deq(sk.slots.filter((s) => !NSCSPEC.STABLE_ID.test(s.key)).map((s) => s.key), [], 'keys off the stableId pattern (R-S27)'));
}
check('W-CS2-Δ4', () => { const r = sdd('skeleton', NW('inventory.jsonld')); if (r.code !== 0) return exitIs(r, 0); return all(sameFile(r.out, NW('skeleton.jsonld')), nscSkeleton(JSON.parse(r.out), 'inventory.jsonld', 'teams.contract.json')); });
check('W-CS2-Δ4 (two entities, W-CS7-Δ10 chain)', () => { const r = sdd('skeleton', NW('inventory-two-entities.jsonld')); if (r.code !== 0) return exitIs(r, 0); return all(sameFile(r.out, NW('skeleton-two-entities.jsonld')), nscSkeleton(JSON.parse(r.out), 'inventory-two-entities.jsonld', 'two-entities.contract.json')); });
check('W-CS2-Δ4 (W-CS1-Δ14 inventory: datatype null)', () => {
  const r = sdd('skeleton', NW('inventory-jira-search.jsonld')); if (r.code !== 0) return exitIs(r, 0);
  const sk = JSON.parse(r.out), comp = JSON.parse(rd(NW('inventory-jira-search.jsonld'))).attributes.find((a) => a.name === 'fields.components');
  return all(deq(sk.slots.find((s) => s.key === comp?.key), { key: comp?.key, kind: 'attribute', valueKind: 'object', datatype: null, iceClass: null }, 'fields.components slot'),
    nscSkeleton(sk, 'inventory-jira-search.jsonld', 'jira-search.contract.json'));
});
check('W-CS2-Δ4 (W-CS1-Δ15 inventory: errored)', () => { const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('skeleton', NW('inventory-repeated-id.jsonld'), '--out', out); return all(exitIs(r, 1), stderrIs(r, 'E-SKEL-ERRORED'), nothing(r, out)); });
// W-CS2-Δ1 judged from the spec text: slot counts, and R-S9's v0.5 table (datatype only; no slot carries valueProperty).
const RS9 = { text: 'xsd:string', textarea: 'xsd:string', email: 'xsd:string', select: 'xsd:string', ipaddress: 'xsd:string', url: 'xsd:anyURI', integer: 'xsd:integer', double: 'xsd:double', boolean: 'xsd:boolean', date: 'xsd:date', date_time: 'xsd:dateTime', time: 'xsd:string' };
check('W-CS2-Δ1 R-S9', () => {
  const slots = JSON.parse(sdd('skeleton', W('full/inventory.jsonld')).out).slots;
  const count = (k) => slots.filter((s) => s.kind === k).length;
  const attrs = slots.filter((s) => s.kind === 'attribute');
  return all(deq([count('type'), count('attribute'), count('reference'), count('containment')], [10, 35, 5, 2], 'slot counts'),
    deq(attrs.filter((s) => s.datatype !== RS9[s.jiraType]).map((s) => s.key), [], 'datatype off the R-S9 table'),
    deq(attrs.filter((s) => 'valueProperty' in s).map((s) => s.key), [], 'slots carrying valueProperty'),
    deq([...new Set(attrs.map((s) => s.jiraType))].sort(), Object.keys(RS9).sort(), 'all 12 non-reference types occur'));
});
check('W-CS2-Δ3', () => { const inv = sdd('parse', F('jira-assets/invalid/unknown-reference-target.json')); const r = sdd('skeleton', tmp('errored.jsonld', inv.out)); return all(exitIs(r, 1), codeIn(r, 'E-SKEL-ERRORED')); });

// ---------------- C-S3 prompt ----------------
function prompt(id, sk, inv, extra, expect) {
  check(id, () => {
    const dir = join(TMP, `${n++}-out`);
    const r = sdd('prompt', W(sk), W(inv), ...extra, '--out-dir', dir);
    return expect(r, dir);
  });
}
// v1.0 (template v4, R-S11, R-S12, R-S41): the header's `previous:` line, the KNOWN THINGS block, PromptSet v3.
const headerLine = (text, name) => (text.split('\n').find((l) => l.startsWith(name + ': ')) ?? '').slice(name.length + 2);
function knownLines(text) { const ls = text.split('\n'); const b = ls.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----'), e = ls.indexOf('-----END KNOWN THINGS-----', b + 1); return b < 0 || e < 0 ? null : ls.slice(b + 1, e); }
prompt('W-CS3-N', 'minimal/skeleton.jsonld', 'minimal/inventory.jsonld', [], (r, d) => {
  if (r.code !== 0) return exitIs(r, 0);
  const text = rd(join(d, 'prompt-1-of-1.txt')), ps = JSON.parse(rd(join(d, 'prompt-set.jsonld')));
  return all(sameFile(text, W('minimal/prompt.txt')), sameFile(rd(join(d, 'prompt-set.jsonld')), W('minimal/prompt-set.jsonld')),
    deq(Buffer.byteLength(text), 63571 + DELTA_T + DELTA_C, 'prompt bytes (63,571 + Δ_T + Δ_C = 66,537, v1.1)'), deq(headerLine(text, 'previous'), 'none', 'previous: line'), deq(knownLines(text), [], 'KNOWN THINGS lines'),
    deq([ps.maxLines, ps.prompts.map((x) => x.lines), ps.previousSddSha256], [120, [3], null], 'PromptSet maxLines/lines/previousSddSha256'));
});
prompt('W-CS3-Δ1 / E-S3', 'full/skeleton.jsonld', 'full/inventory.jsonld', [], (r, d) => all(exitIs(r, 0), sameFile(rd(join(d, 'prompt-1-of-1.txt')), W('full/prompt.txt'))));
prompt('W-CS3-Δ2', 'full/skeleton.jsonld', 'full/inventory.jsonld', ['--budget', String(69000 + DELTA_T + DELTA_C)], (r, d) => all(exitIs(r, 0), deq(readdirSync(d).sort(), ['prompt-1-of-2.txt', 'prompt-2-of-2.txt', 'prompt-set.jsonld'], 'files'),
  deq([Buffer.byteLength(rd(join(d, 'prompt-1-of-2.txt'))), Buffer.byteLength(rd(join(d, 'prompt-2-of-2.txt')))], [71941, 68117], 'prompt bytes (v1.1)'),
  sameFile(rd(join(d, 'prompt-1-of-2.txt')), W('full/prompt-1-of-2.txt')), sameFile(rd(join(d, 'prompt-2-of-2.txt')), W('full/prompt-2-of-2.txt')),
  deq([dataLines(rd(join(d, 'prompt-1-of-2.txt'))).length, dataLines(rd(join(d, 'prompt-2-of-2.txt'))).length], [39, 13], 'DATA lines per batch')));
// "two batches result for every budget from 67,137 + Δ_T + Δ_C to 71,026 + Δ_T + Δ_C" (v1.1: 70,103 to 73,992): the two
// ends, and one byte outside each.
for (const [b, want] of [[67137 + DELTA_T + DELTA_C, 2], [71026 + DELTA_T + DELTA_C, 2], [67136 + DELTA_T + DELTA_C, '>2'], [71027 + DELTA_T + DELTA_C, 1]])
  prompt(`W-CS3-Δ2 (budget ${b}: ${want} batches)`, 'full/skeleton.jsonld', 'full/inventory.jsonld', ['--budget', String(b)], (r, d) => {
    if (r.code !== 0) return exitIs(r, 0);
    const k = JSON.parse(rd(join(d, 'prompt-set.jsonld'))).prompts.length; return want === '>2' ? (k > 2 ? true : `${k} batches, want more than 2`) : deq(k, want, 'batches');
  });
prompt('W-CS3-Δ3', 'minimal/skeleton.jsonld', 'minimal/inventory.jsonld', ['--keys', W('minimal/keys-open.json')], (r, d) => all(exitIs(r, 0), deq(readdirSync(d).sort(), ['prompt-1-of-1.txt', 'prompt-set.jsonld'], 'files'),
  deq(dataLines(rd(join(d, 'prompt-1-of-1.txt'))).map((l) => JSON.parse(l).key), ['at:Organization/Cost Center'], 'DATA keys')));
// W-JS4 step 1 under rule T (3): the subset prompt is built with --previous the SDD W-JS4 names (minimal/sdd-partial.jsonld).
prompt('C-S3 prompt (W-JS4 open, --previous minimal/sdd-partial.jsonld)', 'minimal/skeleton.jsonld', 'minimal/inventory.jsonld', ['--keys', W('minimal/keys-open.json'), '--previous', W('minimal/sdd-partial.jsonld')], (r, d) => all(exitIs(r, 0), sameFile(rd(join(d, 'prompt-1-of-1.txt')), W('minimal/prompt-open.txt'))));
prompt('W-CS3-Δ4', 'full/skeleton.jsonld', 'full/inventory.jsonld', ['--budget', String(63700 + DELTA_T + DELTA_C)], (r, d) => { if (r.code !== 0) return exitIs(r, 0); const ps = JSON.parse(rd(join(d, 'prompt-set.jsonld'))); return all(deq(ps.prompts.length, 10, 'batches'), deq(ps.warnings.map((w) => [w.code, w.key]), ['ot:Person', 'ot:Location', 'ot:Hardware', 'ot:Server', 'ot:Software'].map((k) => ['W-PROMPT-OVERSIZE', k]), 'warnings'),
  deq(ps.warnings.map((w) => w.budget), Array(5).fill(63700 + DELTA_T + DELTA_C), 'warnings budget (63,700 + Δ_T + Δ_C = 66,666, v1.1)'),
  deq(ps.warnings.map((w) => w.bytes), [67243, 67095, 67423, 67000, 67226], 'warnings bytes (v1.1: Person, Location, Hardware, Server, Software)'), deq(ps.warnings.filter((w) => !(w.bytes > w.budget)).map((w) => w.key), [], 'warnings whose bytes are not over budget')); });
prompt('W-CS3-Δ5', 'minimal/skeleton.jsonld', 'minimal/inventory.jsonld', ['--budget', '50000'], (r, d) => all(exitIs(r, 1), codeIn(r, 'E-PROMPT-BUDGET'), existsSync(d) && readdirSync(d).some((f) => f.startsWith('prompt-') && f.endsWith('.txt')) ? 'a prompt was written' : true));
prompt('W-CS3-Δ6', 'hostile/skeleton.jsonld', 'hostile/inventory.jsonld', [], (r, d) => all(exitIs(r, 0), sameFile(rd(join(d, 'prompt-1-of-1.txt')), W('hostile/prompt.txt'))));
// W-CS3-Δ7 (SDD-F69): the whole chain from the hostile-placeholders fixture, then R-S11's single-pass property judged
// from the spec text itself, not only by byte equality with a witness the implementation produced.
check('W-CS3-Δ7 parse', () => { const r = sdd('parse', F('jira-assets/hostile-placeholders.json')); return all(exitIs(r, 0), sameFile(r.out, W('hostile/placeholders-inventory.jsonld'))); });
check('W-CS3-Δ7 skeleton', () => { const r = sdd('skeleton', W('hostile/placeholders-inventory.jsonld')); return all(exitIs(r, 0), sameFile(r.out, W('hostile/placeholders-skeleton.jsonld'))); });
prompt('W-CS3-Δ7', 'hostile/placeholders-skeleton.jsonld', 'hostile/placeholders-inventory.jsonld', [], (r, d) => {
  if (r.code !== 0) return exitIs(r, 0);
  const text = rd(join(d, 'prompt-1-of-1.txt')), lines = text.split('\n');
  const count = (s) => lines.filter((l) => l.startsWith(s)).length;
  const b = lines.findIndex((l) => l.startsWith('-----BEGIN DATA')), e = lines.indexOf('-----END DATA-----');
  const descs = JSON.parse(rd(F('jira-assets/hostile-placeholders.json'))).schema.objectSchema.objectTypes.flatMap((t) => [t.description, ...(t.attributes || []).map((a) => a.description)]).filter((s) => s && s.includes('{{'));
  const data = lines.slice(b + 1, e).map((l) => JSON.parse(l));
  return all(
    descs.length === 2 ? true : `fixture has ${descs.length} placeholder descriptions, want 2`,
    deq([count('-----BEGIN DATA'), count('-----END DATA-----'), count('-----BEGIN CATALOGUE'), count('-----END CATALOGUE-----')], [1, 1, 1, 1], 'section delimiters'),
    lines.some((l, i) => (i <= b || i >= e) && l.includes('{{')) ? 'a {{ placeholder survives outside DATA' : true,
    deq(descs.map((s) => data.some((o) => o.description === s)), descs.map(() => true), 'source descriptions verbatim in DATA'),
    sameFile(text, W('hostile/placeholders-prompt.txt')));
});

// W-CS3-Δ8 (v0.8, R-S29): DATA lines for NSC input. The DATA block ends at the LF-delimited END line (R-S11).
function dataLines(text) { const lines = text.split('\n'); const b = lines.findIndex((l) => l.startsWith('-----BEGIN DATA')), e = lines.indexOf('-----END DATA-----'); return lines.slice(b + 1, e); }
function nscData(text, invFile) {
  const inv = JSON.parse(rd(NW(invFile))), byKey = new Map([...inv.objectTypes, ...inv.attributes].map((x) => [x.key, x]));
  const data = dataLines(text).map((l) => JSON.parse(l));
  const exact = data.filter((o) => JSON.stringify(Object.keys(o)) !== JSON.stringify(NSCSPEC.DATA_FIELDS[o.kind] || [])).map((o) => o.key);
  const kind = (o) => byKey.get(o.key) ? (inv.objectTypes.includes(byKey.get(o.key)) ? 'type' : byKey.get(o.key).kind) : null;
  const colls = data.filter((o) => o.kind === 'type').map((o) => [o.collections, byKey.get(o.key)?.collections.map((c) => ({ artifact: c.artifact ? c.artifact.name : null, expression: c.expression }))]);
  return all(deq(exact, [], 'DATA lines without exactly R-S29\'s fields'), deq(data.filter((o) => o.kind !== kind(o)).map((o) => o.key), [], 'DATA line kind'),
    deq(data.map((o) => o.key).sort(), [...byKey.keys()].sort(), 'one DATA line per slot'),
    deq(colls.map((c) => c[0]), colls.map((c) => c[1]), 'collections reduced to {artifact, expression}'),
    deq(data.flatMap((o) => Object.entries(o).filter(([, v]) => v === undefined).map(([k]) => o.key + '.' + k)), [], 'absent members not null'));
}
prompt('W-CS3-Δ8', 'nsc/skeleton.jsonld', 'nsc/inventory.jsonld', [], (r, d) => {
  if (r.code !== 0) return exitIs(r, 0);
  const text = rd(join(d, 'prompt-1-of-1.txt')), type = dataLines(text).map((l) => JSON.parse(l)).find((o) => o.kind === 'type');
  return all(sameFile(text, NW('prompt.txt')), nscData(text, 'inventory.jsonld'), deq(type?.collections, [{ artifact: 'teams.csv', expression: '*' }], 'type line collections'));
});
prompt('W-CS3-Δ8 (two entities: reference and containment lines)', 'nsc/skeleton-two-entities.jsonld', 'nsc/inventory-two-entities.jsonld', [], (r, d) => {
  if (r.code !== 0) return exitIs(r, 0);
  const text = rd(join(d, 'prompt-1-of-1.txt'));
  return all(sameFile(text, NW('prompt-two-entities.txt')), nscData(text, 'inventory-two-entities.jsonld'), deq([...new Set(dataLines(text).map((l) => JSON.parse(l).kind))].sort(), ['attribute', 'containment', 'reference', 'type'], 'kinds present'));
});
check('W-CS3-Δ8 (enum and lookup are never sent)', () => {
  const c = contract('enum-and-lookup.contract.json');
  const secret = c.entities.flatMap((e) => e.attributes).flatMap((a) => [...(a.constraints?.enum || []),
    ...(a.normalization || []).filter((op) => op.operation === 'lookup').flatMap((op) => Object.entries(op.values || {}).flat())]).filter((s) => typeof s === 'string');
  if (secret.length < 2) return `fixture: ${secret.length} enum values or lookup entries`;
  const inv = tmp('inv-enum.jsonld', sdd('parse', NSC('enum-and-lookup.contract.json')).out);
  const s = sdd('skeleton', inv); if (s.code !== 0) return 'skeleton: ' + exitIs(s, 0);
  const dir = join(TMP, `${n++}-p`); const p = sdd('prompt', tmp('sk-enum.jsonld', s.out), inv, '--out-dir', dir); if (p.code !== 0) return 'prompt: ' + exitIs(p, 0);
  const text = readdirSync(dir).filter((f) => f.endsWith('.txt')).map((f) => rd(join(dir, f))).join('\n');
  return deq(secret.filter((v) => text.includes(v) || text.includes(JSON.stringify(v).slice(1, -1))), [], 'enum values or lookup entries in the prompt');
});
// W-CS3-Δ9 and Δ10 (v0.8, R-S23 and R-S34, N-2 corrections): a Skeleton whose source.format, or NSC contractId, is not
// the given Inventory's is a bad argument even when its inventorySha256 names that Inventory. Each check also runs a
// control: the same kind of edit, with the Inventory edited to agree, is accepted, so the refusal is for the mismatch.
const NSC_CID = () => JSON.parse(rd(NW('skeleton.jsonld'))).source.contractId;
const shaHex = (b) => createHash('sha256').update(b).digest('hex');
const withInvSha = (s, h) => { if (!/"inventorySha256": "[0-9a-f]{64}"/.test(s)) throw new Error('variant: no inventorySha256'); return s.replace(/"inventorySha256": "[0-9a-f]{64}"/, `"inventorySha256": "${h}"`); };
const OTHER_CID = 'nsc:sdd-witness:another';
// Δ9: nsc/skeleton.jsonld naming minimal/inventory.jsonld (Jira input). Δ10: nsc/skeleton.jsonld naming another contract.
const skDelta9 = () => withInvSha(rd(NW('skeleton.jsonld')), shaHex(readFileSync(W('minimal/inventory.jsonld'))));
const skDelta10 = () => swap(rd(NW('skeleton.jsonld')), `"${NSC_CID()}"`, `"${OTHER_CID}"`);
// The control pair for Δ10: the inventory with the same contractId, and a skeleton naming it.
const invOther = () => swap(rd(NW('inventory.jsonld')), `"${NSC_CID()}"`, `"${OTHER_CID}"`);
const skOther = (inv) => withInvSha(skDelta10(), shaHex(Buffer.from(inv, 'utf8')));
for (const [id, sk, inv] of [['W-CS3-Δ9', skDelta9, () => W('minimal/inventory.jsonld')], ['W-CS3-Δ10', skDelta10, () => NW('inventory.jsonld')],
  ['C-S3 R-S23 (constructed): a Jira skeleton naming an NSC inventory', () => withInvSha(rd(W('minimal/skeleton.jsonld')), shaHex(readFileSync(NW('inventory.jsonld')))), () => NW('inventory.jsonld')]])
  check(id, () => {
    const dir = join(TMP, `${n++}-never`); const r = sdd('prompt', tmp('sk-mismatch.jsonld', sk()), inv(), '--out-dir', dir);
    return all(exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, dir));
  });
check('W-CS3-Δ9 fixture (the variant names the Jira inventory)', () => { const o = JSON.parse(skDelta9()); return deq([o.source.format, o.inventorySha256], ['nsc/1.0', shaHex(readFileSync(W('minimal/inventory.jsonld')))], 'source.format/inventorySha256'); });
check('W-CS3-Δ10 control (contractId agrees: accepted)', () => {
  const inv = invOther(), invP = tmp('inv-other.jsonld', inv), dir = join(TMP, `${n++}-p`);
  const r = sdd('prompt', tmp('sk-other.jsonld', skOther(inv)), invP, '--out-dir', dir);
  return all(exitIs(r, 0), deq(dataLines(rd(join(dir, 'prompt-1-of-1.txt'))), dataLines(rd(NW('prompt.txt'))), 'DATA lines'));
});
// ---------------- C-S3 v1.0 (prop-008): lines per batch, known things, the catalogue's order ----------------
const typeGroups = (d) => JSON.parse(rd(join(d, 'prompt-set.jsonld'))).prompts.map((p) => dataLines(rd(join(d, p.file))).map((l) => JSON.parse(l)).filter((o) => o.kind === 'type').map((o) => o.name));
prompt('W-CS3-Δ11', 'full/skeleton.jsonld', 'full/inventory.jsonld', ['--max-lines', '39'], (r, d) => all(exitIs(r, 0), deq(readdirSync(d).sort(), ['prompt-1-of-2.txt', 'prompt-2-of-2.txt', 'prompt-set.jsonld'], 'files'),
  sameFile(rd(join(d, 'prompt-1-of-2.txt')), W('full/prompt-lines-1-of-2.txt')), sameFile(rd(join(d, 'prompt-2-of-2.txt')), W('full/prompt-lines-2-of-2.txt')), sameFile(rd(join(d, 'prompt-set.jsonld')), W('full/prompt-set-lines.jsonld')),
  deq((() => { const p = JSON.parse(rd(join(d, 'prompt-set.jsonld'))); return [p.budget, p.maxLines, p.prompts.map((x) => x.lines), p.warnings]; })(), [200000, 39, [39, 13], []], 'PromptSet budget/maxLines/lines/warnings')));
for (const [lim, want] of [['40', 2], ['41', 2], ['52', 1], ['120', 1]])
  prompt(`W-CS3-Δ11 (--max-lines ${lim}: ${want} batch${want > 1 ? 'es' : ''})`, 'full/skeleton.jsonld', 'full/inventory.jsonld', ['--max-lines', lim], (r, d) => {
    if (r.code !== 0) return exitIs(r, 0);
    const ps = JSON.parse(rd(join(d, 'prompt-set.jsonld')));
    return all(deq(ps.prompts.length, want, 'batches'), want === 2 ? deq(ps.prompts.map((p) => dataLines(rd(join(d, p.file)))), [dataLines(rd(W('full/prompt-lines-1-of-2.txt'))), dataLines(rd(W('full/prompt-lines-2-of-2.txt')))], "DATA lines = W-CS3-Δ11's") : true);
  });
prompt('W-CS3-Δ12', 'full/skeleton.jsonld', 'full/inventory.jsonld', ['--max-lines', '8'], (r, d) => {
  if (r.code !== 0) return exitIs(r, 0);
  const ps = JSON.parse(rd(join(d, 'prompt-set.jsonld'))), groups = typeGroups(d), hw = groups.findIndex((g) => g.includes('Hardware'));
  return all(deq(groups, [['Organization'], ['Person'], ['Location'], ['Hardware'], ['Laptop'], ['Server'], ['Blade Server', 'Hard Drive'], ['Software'], ['Scan Event']], 'batches (type groups)'),
    deq(ps.warnings, [{ code: 'W-PROMPT-LINES', key: 'ot:Hardware', lines: 9, maxLines: 8 }], 'warnings'), deq(ps.maxLines, 8, 'maxLines'),
    hw < 0 ? 'no Hardware batch' : all(deq(ps.prompts[hw].lines, 9, "the Hardware prompt's lines"), deq(dataLines(rd(join(d, ps.prompts[hw].file))).length, 9, 'Hardware DATA lines')),
    deq(ps.prompts.filter((p, i) => i !== hw && p.lines > 8).map((p) => p.batch), [], 'other batches over the limit'));
});
for (const v of ['0', '1.5', 'x'])
  check(`W-CS3-Δ13 (--max-lines ${v})`, () => { const dir = join(TMP, `${n++}-never`); const r = sdd('prompt', W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), '--max-lines', v, '--out-dir', dir); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, dir)); });
prompt('W-CS3-Δ14', 'minimal/skeleton-v2.jsonld', 'minimal/inventory-v2.jsonld', ['--keys', W('minimal/keys-rerun.json'), '--previous', W('minimal/sdd.jsonld')], (r, d) => {
  if (r.code !== 0) return exitIs(r, 0);
  const text = rd(join(d, 'prompt-1-of-1.txt')), ps = JSON.parse(rd(join(d, 'prompt-set.jsonld'))), h = shaOf(W('minimal/sdd.jsonld'));
  return all(sameFile(text, W('minimal/prompt-rerun.txt')), deq(dataLines(text).length, 1, 'DATA lines'),
    deq(knownLines(text), ['{"key":"ot:Organization","class":"cco:ont00001180","label":"Organization"}'], 'KNOWN THINGS lines'),
    deq(ps.previousSddSha256, h, 'PromptSet previousSddSha256'), deq(headerLine(text, 'previous'), h, 'previous: line'));
});
check('W-CS3-Δ15', () => { const dir = join(TMP, `${n++}-never`); const r = sdd('prompt', W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), '--keys', W('minimal/keys-rerun.json'), '--previous', W('superseded/v8/minimal/sdd.jsonld'), '--out-dir', dir); return all(deq(JSON.parse(rd(W('superseded/v8/minimal/sdd.jsonld'))).sddVersion, 3, 'fixture sddVersion'), exitIs(r, 2), stderrIs(r, 'E-USAGE', RS24_DETAIL(3)), nothing(r, dir)); });
// W-CS3-Δ16 restated and W-CS3-Δ19 (2026-12-13, R-S41): the source-format detail is R-S17's; the contract detail is fixed.
check('W-CS3-Δ16', () => { const dir = join(TMP, `${n++}-never`); const r = sdd('prompt', W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), '--previous', NW('sdd-things.jsonld'), '--out-dir', dir); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', { exact: 'the previous SDD was made from another source format (nsc/1.0); this input is jira-assets-import/2021_09_15' }), nothing(r, dir)); });
check('W-CS3-Δ19', () => { const dir = join(TMP, `${n++}-never`); const r = sdd('prompt', NW('skeleton.jsonld'), NW('inventory.jsonld'), '--previous', NW('sdd-jira-users.jsonld'), '--out-dir', dir);
  const sk = JSON.parse(rd(NW('skeleton.jsonld'))), pv = JSON.parse(rd(NW('sdd-jira-users.jsonld'))), cid = (o) => o.contractId ?? o.source?.contractId ?? o.environment?.contractId;
  return all(deq([cid(sk), pv.sddVersion, cid(pv)], ['nsc:gen:4a022d9dbb2b84f1', 4, 'nsc:gen:2b22a7edca2c6535'], 'fixtures: the two contracts'), exitIs(r, 2), stderrIs(r, 'E-USAGE', { exact: 'the previous SDD was made from another contract (nsc:gen:2b22a7edca2c6535); this input is nsc:gen:4a022d9dbb2b84f1' }), nothing(r, dir)); });
check('W-CS3-Δ19 control (--previous nsc/sdd-things.jsonld → the KNOWN lines are its things)', () => { const dir = join(TMP, `${n++}-p`); const r = sdd('prompt', NW('skeleton.jsonld'), NW('inventory.jsonld'), '--previous', NW('sdd-things.jsonld'), '--out-dir', dir); if (r.code !== 0) return exitIs(r, 0);
  return deq((knownLines(rd(join(dir, 'prompt-1-of-1.txt'))) || []).map((l) => JSON.parse(l).key), JSON.parse(rd(NW('sdd-things.jsonld'))).things.map((t) => t.key), "KNOWN keys = the SDD's things"); });
prompt('W-CS3-Δ17', 'minimal/skeleton.jsonld', 'minimal/inventory.jsonld', [], (r, d) => {
  if (r.code !== 0) return exitIs(r, 0);
  const ls = rd(join(d, 'prompt-1-of-1.txt')).split('\n'), b = ls.indexOf('-----BEGIN CATALOGUE-----'), e = ls.indexOf('-----END CATALOGUE-----');
  if (b < 0 || e < 0) return 'no CATALOGUE block';
  const body = ls.slice(b + 1, e), heads = body.map((l, i) => [l, i]).filter(([l]) => l.startsWith('# '));
  const H = ['# Things in the world (class of a thing, referentClass)', '# Information Content Entity classes (recordClass, iceClass)', '# Object properties (relation)'];
  return all(deq(heads.map(([l]) => l), H, 'CATALOGUE header lines'), heads.length === 3 && heads[0][1] === 0 ? deq([heads[1][1] - 1, heads[2][1] - heads[1][1] - 1, body.length - heads[2][1] - 1], [1282, 154, 177], 'term lines per section (v1.1, the CCO 2.2 term list)') : 'the CATALOGUE does not start with its first header');
});
prompt('W-CS3-Δ18', 'hostile/skeleton.jsonld', 'hostile/inventory.jsonld', ['--previous', W('hostile/sdd-things.jsonld')], (r, d) => {
  if (r.code !== 0) return exitIs(r, 0);
  const text = rd(join(d, 'prompt-1-of-1.txt')), ls = text.split('\n'), kl = knownLines(text) || [];
  const thing = JSON.parse(rd(W('hostile/sdd-things.jsonld'))).things.find((t) => !t.key.startsWith('ot:')), label = thing?.label ?? '';
  const parsed = kl.map((l) => { try { return JSON.parse(l); } catch { return null; } });
  const fixture = all(thing ? true : 'fixture: no thing behind a column', ...['\u2028', '\u2029', '\r\n', '-----END DATA-----', '-----END KNOWN THINGS-----', '{{CATALOGUE}}'].map((x) => label.includes(x) ? true : `fixture: the label does not hold ${JSON.stringify(x)}`));
  // R-S41: the KNOWN line holds the label as JSON.stringify writes it, with U+2028 and U+2029 then escaped. Every label
  // fragment that the prompt without known things (hostile/prompt.txt) does not already hold must occur only there.
  const esc = JSON.stringify(label).slice(1, -1).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const outside = text.split(esc).join(''), base = rd(W('hostile/prompt.txt'));
  return all(fixture, sameFile(text, W('hostile/prompt-known.txt')), text.includes('\r') ? 'a CR byte' : true, /[\u2028\u2029]/.test(text) ? 'U+2028 or U+2029' : true,
    deq([ls.filter((l) => l === '-----END DATA-----').length, ls.filter((l) => l === '-----END KNOWN THINGS-----').length], [1, 1], 'END DATA / END KNOWN THINGS lines'),
    deq(parsed.filter((x) => x === null).length, 0, 'KNOWN lines that do not parse'), parsed.some((x) => x?.label === label) ? true : 'no KNOWN line carries the label',
    deq(text.split(esc).length - 1, 1, 'occurrences of the escaped label'), label.split(/[\r\n\u2028\u2029]/).filter((p) => p.length > 12 && !base.includes(p)).some((p) => outside.includes(p)) ? 'part of the label occurs outside its KNOWN line\'s JSON string' : true);
});

// A consistent NSC chain for a hand-edited skeleton (C-S5 and C-S6 take a prompt, report and paste that cite the
// skeleton's sha256, so a skeleton edited by hand needs them re-cited): nsc/prompt.txt and nsc/proposal-pasted.txt with
// the skeleton hash replaced, and a CheckReport (validated, or rejected from a paste with one unknown class) re-cited.
function nscChain(skText, rejected) {
  const h0 = shaHex(readFileSync(NW('skeleton.jsonld'))), h = shaHex(Buffer.from(skText, 'utf8'));
  let paste = rd(NW('proposal-pasted.txt'));
  if (rejected) paste = swap(paste, '"cco:ont00000649"', '"cco:ont99999999"');
  const rep = rejected ? sdd('check', NW('skeleton.jsonld'), NW('prompt.txt'), tmp('nsc-bad.txt', paste)) : { code: 0, out: rd(NW('check-report.jsonld')) };
  if (rep.code !== (rejected ? 1 : 0)) throw new Error('construction: the NSC check did not give the expected report');
  const prompt = rd(NW('prompt.txt')).split(h0).join(h), paste2 = paste.split(h0).join(h);
  const o = JSON.parse(rep.out); o.skeletonSha256 = h; o.promptSha256 = shaHex(Buffer.from(prompt, 'utf8')); o.proposalSha256 = shaHex(Buffer.from(paste2, 'utf8'));
  return { sk: tmp('chain-sk.jsonld', skText), prompt: tmp('chain-prompt.txt', prompt), paste: tmp('chain-paste.txt', paste2), report: tmp('chain-report.jsonld', JSON.stringify(o, null, 2) + '\n') };
}

// ---------------- C-S4 check ----------------
const chk = (id, sk, pr, paste, expect) => check(id, () => expect(sdd('check', W(sk), W(pr), paste)));
const fileCheck = (id, sk, pr, pa, rep, code) => chk(id, sk, pr, W(pa), (r) => all(exitIs(r, code), sameFile(r.out, W(rep))));
fileCheck('W-CS4-N', 'minimal/skeleton.jsonld', 'minimal/prompt.txt', 'minimal/proposal-pasted.txt', 'minimal/check-report.jsonld', 0);
fileCheck('W-CS4-Δ1', 'minimal/skeleton.jsonld', 'minimal/prompt.txt', 'minimal/bad-proposal.txt', 'minimal/bad-check-report.jsonld', 1);
fileCheck('C-S4 check (W-JS2 round 2)', 'minimal/skeleton.jsonld', 'minimal/repair-prompt.txt', 'minimal/proposal-pasted.txt', 'minimal/check-report-round2.jsonld', 0);
fileCheck('C-S4 check (W-JS4 open)', 'minimal/skeleton.jsonld', 'minimal/prompt-open.txt', 'minimal/proposal-open.txt', 'minimal/check-report-open.jsonld', 0);
fileCheck('W-CS4-Δ15', 'full/skeleton.jsonld', 'full/prompt.txt', 'full/proposal-valid.txt', 'full/check-report-valid.jsonld', 0);
fileCheck('W-CS4-Δ5', 'full/skeleton.jsonld', 'full/prompt.txt', 'full/proposal-range.txt', 'full/check-report-range.jsonld', 1);
fileCheck('W-CS4-Δ16', 'full/skeleton.jsonld', 'full/prompt-2-of-2.txt', 'full/proposal-batch2.txt', 'full/check-report-batch2.jsonld', 0);
// v0.8 chains through C-S4 on NSC input (W-JS5 step 5; the W-CS7-Δ10 chain's report).
fileCheck('C-S4 check (W-JS5 step 5, NSC)', 'nsc/skeleton.jsonld', 'nsc/prompt.txt', 'nsc/proposal-pasted.txt', 'nsc/check-report.jsonld', 0);
fileCheck('C-S4 check (W-CS7-Δ10 chain, NSC two entities)', 'nsc/skeleton-two-entities.jsonld', 'nsc/prompt-two-entities.txt', 'nsc/proposal-two-entities.txt', 'nsc/check-report-two-entities.jsonld', 0);
check('C-S4 R-S16: a historical-context skeleton', () => { const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('check', W('superseded/v7/minimal/skeleton.jsonld'), W('superseded/v7/minimal/prompt.txt'), W('superseded/v7/minimal/proposal-pasted.txt'), '--out', out); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', RS16_DETAIL), nothing(r, out)); });
// Deltas built from the N proposal
const P = rd(W('minimal/proposal-pasted.txt'));
const N = JSON.parse(P.slice(P.indexOf('```json\n') + 8, P.lastIndexOf('```')));
const variant = (fn) => { const o = JSON.parse(JSON.stringify(N)); fn(o); return JSON.stringify(o, null, 2) + '\n'; };
const delta = (id, text, code, wantErrs, wantWarns) => chk(id, 'minimal/skeleton.jsonld', 'minimal/prompt.txt', tmp('paste.txt', text), (r) => {
  if (r.code !== code) return exitIs(r, code);
  const o = JSON.parse(r.out);
  return all(deq(o.errors.map((e) => [e.code, e.key]), wantErrs, 'errors'), wantWarns ? deq(o.warnings.map((e) => [e.code, e.key]), wantWarns, 'warnings') : true);
});
const name = (o) => o.mappings.find((m) => m.key === 'at:Organization/Name');
const org = (o) => o.mappings.find((m) => m.key === 'ot:Organization');
delta('W-CS4-Δ2', variant((o) => { o.mappings.push(JSON.parse(JSON.stringify(name(o)))); o.mappings.push({ key: 'at:Organization/Budget', about: 't1', role: 'describes', iceClass: 'cco:ont00000077', rationale: 'x' }); }), 1, [['E-CHK-DUPLICATE', 'at:Organization/Name'], ['E-CHK-UNKNOWN-KEY', 'at:Organization/Budget']]);
delta('W-CS4-Δ3', variant((o) => { name(o).iceClass = 'cco:ont99999999'; }), 1, [['E-CHK-TERM', 'at:Organization/Name']]);
delta('W-CS4-Δ4', variant((o) => { name(o).iceClass = 'cco:ont00001808'; }), 1, [['E-CHK-KIND', 'at:Organization/Name']]);
delta('W-CS4-Δ6', variant((o) => { o.mappings.find((m) => m.key === 'at:Organization/Cost Center').nullEquivalents = ['N/A']; }), 1, [['E-CHK-HUMAN-FIELD', 'at:Organization/Cost Center']]);
delta('W-CS4-Δ7', JSON.stringify(N) + '\n' + JSON.stringify(N) + '\n', 1, [['E-CHK-JSON', null]]);
// v1.0 restatements (Δ8, Δ11, Δ13, Δ17): the referent's class and the type's referentClass change together (R-S36).
const t1Class = (o, c) => { org(o).referentClass = c; o.things.find((t) => t.id === org(o).referent).class = c; };
const fullEntries = (r, field, want) => { if (r.code !== 0 && field === 'warnings') return exitIs(r, 0); return deq(JSON.parse(r.out)[field], want, field + ' (entries exactly)'); };
chk('W-CS4-Δ8', 'minimal/skeleton.jsonld', 'minimal/prompt.txt', tmp('paste.txt', variant((o) => t1Class(o, 'bfo:BFO_0000001'))), (r) => all(exitIs(r, 0), r.code === 0 ? deq(JSON.parse(r.out).errors, [], 'errors') : true,
  fullEntries(r, 'warnings', [{ code: 'W-CHK-GENERIC', key: 't1', field: 'class', value: 'bfo:BFO_0000001', rule: 'R-S5', message: 'class bfo:BFO_0000001 (entity) is a top-level class; check it is specific enough.' }])));
delta('W-CS4-Δ9', variant((o) => { o.skeletonSha256 = (o.skeletonSha256[0] === '0' ? '1' : '0') + o.skeletonSha256.slice(1); }), 1, [['E-CHK-SKELETON', null]]);
chk('W-CS4-Δ11', 'minimal/skeleton.jsonld', 'minimal/prompt.txt', tmp('paste.txt', variant((o) => t1Class(o, 'cco:ont00000853'))), (r) => { if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  return all(deq(o.status, 'validated', 'status'), deq(o.warnings.map((w) => [w.code, w.key, w.field, w.rule]), [['W-CHK-THING-ICE', 't1', 'class', 'R-S38']], 'warnings')); });
delta('W-CS4-Δ12', variant((o) => { o.batch = '2/2'; }), 1, [['E-CHK-BATCH', null]]);
delta('W-CS4-Δ13', variant((o) => { delete name(o).role; }), 1, [['E-CHK-FIELDS', 'at:Organization/Name']]);
delta('W-CS4-Δ14', variant((o) => { o.mappings = {}; }), 1, [['E-CHK-SHAPE', null]]);
// v0.5 (R-S5, R-S10, R-S13): a null iceClass is validated with no error and no warning; valueProperty is a shape error.
fileCheck('W-CS4-Δ19', 'minimal/skeleton.jsonld', 'minimal/prompt.txt', 'minimal/proposal-null.txt', 'minimal/check-report-null.jsonld', 0);
// Under rule T (3) a null iceClass has role `describes`.
delta('W-CS4-Δ19 (from the N proposal)', variant((o) => { const m = o.mappings.find((x) => x.key === 'at:Organization/Cost Center'); m.iceClass = null; m.role = 'describes'; }), 0, [], []);
check('W-CS4-Δ19 literal', () => { const o = JSON.parse(rd(W('minimal/check-report-null.jsonld'))); const p = JSON.parse(rd(W('minimal/proposal-null.txt'))); return all(deq([o.status, o.errors, o.warnings], ['validated', [], []], 'status/errors/warnings'), deq(p.mappings.find((m) => m.key === 'at:Organization/Cost Center').iceClass, null, 'Cost Center iceClass in the paste')); });
chk('W-CS4-Δ20', 'minimal/skeleton.jsonld', 'minimal/prompt.txt', tmp('paste.txt', variant((o) => { name(o).valueProperty = 'cco:ont00001765'; })), (r) => {
  if (r.code !== 1) return exitIs(r, 1);
  return deq(JSON.parse(r.out).errors, [{ code: 'E-CHK-SHAPE', key: null, field: null, value: '/mappings/1', rule: 'R-S13', message: 'The reply does not match the proposal schema at /mappings/1 (additionalProperties).' }], 'errors');
});
chk('W-CS4-Δ17', 'minimal/skeleton.jsonld', 'minimal/prompt.txt', tmp('paste.txt', variant((o) => t1Class(o, 'cco:ont00000958'))), (r) => { if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  return deq(o.warnings.map((w) => [w.code, w.key, w.field]), [['W-CHK-GENERIC', 't1', 'class'], ['W-CHK-THING-ICE', 't1', 'class']], 'warnings'); });
check('W-CS4-Δ13 message', () => { const r = sdd('check', W('minimal/skeleton.jsonld'), W('minimal/prompt.txt'), tmp('p13.txt', variant((o) => { delete name(o).role; }))); return deq(errs(r.out)[0]?.message, 'at:Organization/Name must have exactly the fields key, about, role, iceClass, rationale.', 'message'); });
check('W-CS4-Δ10', () => {
  const sk = JSON.parse(rd(W('full/skeleton.jsonld')));
  const FIELDS = { type: ['recordClass', 'referentClass'], attribute: ['iceClass'], reference: ['relation'], containment: ['relation'] };
  // v1.0: one thing per type (t1 to t10, class bfo:BFO_0000001, its type's referent); every attribute about its owner's thing, role describes.
  const types = sk.slots.filter((s) => s.kind === 'type').map((s) => s.key), tid = (k) => 't' + (types.indexOf(k) + 1), owner = new Map(JSON.parse(rd(W('full/inventory.jsonld'))).attributes.map((a) => [a.key, a.owner]));
  const inj = { skeletonSha256: JSON.parse(rd(W('full/check-report-valid.jsonld'))).skeletonSha256, batch: '1/1', things: types.map((k) => ({ id: tid(k), class: 'bfo:BFO_0000001', label: k.slice(3), evidence: [k], rationale: 'x' })),
    mappings: sk.slots.map((s) => { const m = { key: s.key }; if (s.kind === 'type') m.referent = tid(s.key); if (s.kind === 'attribute') { m.about = tid(owner.get(s.key)); m.role = 'describes'; } for (const f of FIELDS[s.kind]) m[f] = 'bfo:BFO_0000001'; m.rationale = 'x'; return m; }) };
  const r = sdd('check', W('full/skeleton.jsonld'), W('full/prompt.txt'), tmp('inj.txt', JSON.stringify(inj, null, 2)));
  if (r.code !== 1) return exitIs(r, 1);
  const o = JSON.parse(r.out); const tally = (xs) => xs.reduce((a, e) => ((a[e.code + ':' + e.field] = (a[e.code + ':' + e.field] || 0) + 1), a), {});
  return all(deq(o.errors.length, 52, 'error count'), deq(tally(o.errors), { 'E-CHK-CATEGORY:recordClass': 10, 'E-CHK-CATEGORY:iceClass': 35, 'E-CHK-KIND:relation': 7 }, 'errors'),
    deq(o.warnings.map((w) => [w.code, w.key, w.field]), types.map((k) => ['W-CHK-GENERIC', tid(k), 'class']), 'warnings (W-CHK-GENERIC on the things t1 to t10)'));
});
check('W-CS4-Δ18', () => { const r = sdd('check', W('minimal/skeleton.jsonld')); return all(exitIs(r, 2), codeIn(r, 'E-USAGE'), r.out === '' ? true : 'wrote output'); });
check('R-S23 E-OUT-EXISTS (check --out)', () => { const out = tmp('exists.jsonld', 'KEEP'); const r = sdd('check', W('minimal/skeleton.jsonld'), W('minimal/prompt.txt'), W('minimal/proposal-pasted.txt'), '--out', out); return all(exitIs(r, 2), codeIn(r, 'E-OUT-EXISTS'), rd(out) === 'KEEP' ? true : 'existing file was changed'); });

// ---------------- C-S4 v1.0 (prop-008): things, about and role, the Agent rule, known referents ----------------
// Each one-factor delta changes one thing in minimal/proposal-things.txt (W-CS4-Δ21's reply). Entries are compared by
// code, key, field and value; the message by the judge's R-S21 template (tools/lib/things-spec.mjs); `rule` only where
// the witness states the entry in full.
const PT = JSON.parse(rd(W('minimal/proposal-things.txt')));
const variantT = (fn, base = PT) => { const o = JSON.parse(JSON.stringify(base)); fn(o); return JSON.stringify(o, null, 2) + '\n'; };
const mOf = (o, k) => o.mappings.find((m) => m.key === k), thOf = (o, id) => o.things.find((t) => t.id === id);
const CC = 'at:Organization/Cost Center', NAME = 'at:Organization/Name', ORG = 'ot:Organization';
function entriesAre(list, want, what) {
  const v = deq(list.map((e) => [e.code, e.key, e.field, e.value]), want.map((w) => [w.code, w.key, w.field, w.value]), what);
  if (v !== true) return v;
  for (let i = 0; i < want.length; i++) {
    const w = want[i], msg = w.message !== undefined ? w.message : T.message(w.code, w, w.extra);
    if (msg !== null && msg !== false && list[i].message !== msg) return `${what}[${i}] message: got ${JSON.stringify(list[i].message)}, want ${JSON.stringify(msg)}`;
    if (w.rule && list[i].rule !== w.rule) return `${what}[${i}] rule: got ${JSON.stringify(list[i].rule)}, want ${w.rule}`;
  }
  return true;
}
const E = (code, key, field, value, more = {}) => ({ code, key, field, value, ...more });
function checked(id, [sk, pr], text, exit, wantErrors, wantWarnings) {
  chk(id, sk, pr, tmp('paste.txt', text), (r) => {
    if (r.code !== exit) return exitIs(r, exit);
    const o = JSON.parse(r.out);
    return all(deq(o.status, exit === 0 ? 'validated' : 'rejected', 'status'), entriesAre(o.errors, wantErrors, 'errors'), wantWarnings ? entriesAre(o.warnings, wantWarnings, 'warnings') : true);
  });
}
const MIN = ['minimal/skeleton.jsonld', 'minimal/prompt.txt'], FULL = ['full/skeleton.jsonld', 'full/prompt.txt'];
const ICE9 = E('W-CHK-THING-ICE', 't9', 'class', 'cco:ont00000853', { rule: 'R-S38' });
// v1.1 (SDD §11, The CCO 2.2 move, item 4; W-CS4-Δ15 v1.1): on the CCO 2.2 term list *is affiliated with* (Agent, Agent)
// and *is used by* (material entity, Agent) fail the full fixture's Department and Owner only by Agent cases. The
// messages are the spec's, verbatim; the static check below recomputes them with the judge's R-S8 and R-S21.
const DEPT_AGENT_MSG = 'relation cco:ont00001939 (is affiliated with) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent), nor that cco:ont00001180 (Organization) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.';
const OWNER_AGENT_MSG = 'relation cco:ont00001925 (is used by) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.';
const DEPT_AGENT = E('W-CHK-RANGE-AGENT', 'at:Person/Department', 'relation', 'cco:ont00001939', { rule: 'R-S8', message: DEPT_AGENT_MSG });
const OWNER_AGENT = E('W-CHK-RANGE-AGENT', 'at:Hardware/Owner', 'relation', 'cco:ont00001925', { rule: 'R-S8', message: OWNER_AGENT_MSG });
const VALID3 = [ICE9, DEPT_AGENT, OWNER_AGENT]; // W-CS4-Δ15's three warnings (v1.1), in R-S20's order
check('static: W-CS4-Δ15 (v1.1) the judge\'s R-S8 and R-S21 give the two stated Agent warnings on the CCO 2.2 term list', () => {
  const d = T.rs8('cco:ont00001939', 'cco:ont00001262', 'cco:ont00001180'), o = T.rs8('cco:ont00001925', 'cco:ont00000995', 'cco:ont00001262');
  return all(deq([d.verdict, o.verdict], ['agent', 'agent'], 'verdicts (Department, Owner)'),
    deq(T.entry('W-CHK-RANGE-AGENT', 'at:Person/Department', 'relation', 'cco:ont00001939', 'R-S8', { failures: d.failures }).message, DEPT_AGENT_MSG, 'Department message'),
    deq(T.entry('W-CHK-RANGE-AGENT', 'at:Hardware/Owner', 'relation', 'cco:ont00001925', 'R-S8', { failures: o.failures }).message, OWNER_AGENT_MSG, 'Owner message'));
});
check('W-CS4-Δ15 (v1.1: validated, no errors, exactly the three stated warnings)', () => { const r = sdd('check', W(FULL[0]), W(FULL[1]), W('full/proposal-valid.txt')); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  return all(deq([o.status, o.errors], ['validated', []], 'status/errors'), entriesAre(o.warnings, VALID3, 'warnings')); });
check('W-CS4-Δ5 (v1.1: the one error on Manager; W-CS4-Δ15\'s three warnings)', () => { const r = sdd('check', W(FULL[0]), W(FULL[1]), W('full/proposal-range.txt')); if (r.code !== 1) return exitIs(r, 1); const o = JSON.parse(r.out);
  return all(deq(o.errors.map((e) => [e.code, e.key, e.field, e.value]), [['E-CHK-RANGE', 'at:Person/Manager', 'relation', 'bfo:BFO_0000056']], 'errors'), entriesAre(o.warnings, VALID3, 'warnings')); });
check('W-CS4-Δ21', () => { const r = sdd('check', W(MIN[0]), W(MIN[1]), W('minimal/proposal-things.txt')); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  return all(sameFile(r.out, W('minimal/check-report-things.jsonld')), deq([o.status, o.errors, o.warnings, o.previousSddSha256], ['validated', [], [], null], 'status/errors/warnings/previousSddSha256'), deq(headerLine(rd(W(MIN[1])), 'previous'), 'none', "the prompt's previous: line")); });
check('static: W-CS4-Δ21 minimal/proposal-things.txt is the reply the witness text states', () => deq(PT, { skeletonSha256: PT.skeletonSha256, batch: '1/1',
  things: [{ id: 't1', class: 'cco:ont00001180', label: 'an organizational unit', evidence: ['ot:Organization', NAME], rationale: PT.things[0]?.rationale }, { id: 't2', class: 'cco:ont00001180', label: 'the cost center an organization is charged to', evidence: [CC], rationale: PT.things[1]?.rationale }],
  mappings: [{ key: ORG, referent: 't1', referentClass: 'cco:ont00001180', recordClass: 'cco:ont00000853', rationale: mOf(PT, ORG)?.rationale }, { key: NAME, about: 't1', role: 'designates', iceClass: 'cco:ont00001014', rationale: mOf(PT, NAME)?.rationale }, { key: CC, about: 't2', role: 'designates', iceClass: 'cco:ont00000077', rationale: mOf(PT, CC)?.rationale }] }, 'proposal-things'));
checked('W-CS4-Δ22', MIN, variantT((o) => { thOf(o, 't2').evidence = ['at:Organization/Budget']; }), 1, [E('E-CHK-EVIDENCE', 't2', 'evidence', 'at:Organization/Budget')]);
checked('W-CS4-Δ23', MIN, variantT((o) => { mOf(o, CC).about = 't9'; }), 1, [E('E-CHK-ABOUT', CC, 'about', 't9')]);
checked('W-CS4-Δ24', MIN, variantT((o) => { thOf(o, 't1').class = 'cco:ont00001262'; }), 1, [E('E-CHK-REFERENT-CLASS', ORG, 'referentClass', 'cco:ont00001180')]);
checked('W-CS4-Δ25', MIN, variantT((o) => { mOf(o, ORG).referent = 't7'; }), 1, [E('E-CHK-REFERENT', ORG, 'referent', 't7')]);
const PV = () => JSON.parse(rd(W('full/proposal-valid.txt')));
const VALID_WARNINGS = () => JSON.parse(rd(W('full/check-report-valid.jsonld'))).warnings;
check('W-CS4-Δ26', () => { const r = sdd('check', W(FULL[0]), W(FULL[1]), W('full/proposal-shared-referent.txt')); if (r.code !== 1) return exitIs(r, 1); const o = JSON.parse(r.out);
  return all(entriesAre(o.errors, [E('E-CHK-REFERENT', 'ot:Laptop', 'referent', 't4')], 'errors'), deq(o.warnings, VALID_WARNINGS(), "warnings = W-CS4-Δ15's"), entriesAre(o.warnings, VALID3, "warnings = W-CS4-Δ15's three (v1.1)")); });
check('static: W-CS4-Δ26 full/proposal-shared-referent.txt = full/proposal-valid.txt with ot:Laptop\'s referent t4', () => deq(JSON.parse(rd(W('full/proposal-shared-referent.txt'))), (() => { const o = PV(); mOf(o, 'ot:Laptop').referent = 't4'; return o; })(), 'the reply'));
checked('W-CS4-Δ27', MIN, variantT((o) => { mOf(o, CC).relation = 'bfo:BFO_0000178'; }), 1, [E('E-CHK-HUMAN-FIELD', CC, 'relation', undefined, { message: false })]);
check('W-CS4-Δ27 (key, field and message; value not stated)', () => { const r = sdd('check', W(MIN[0]), W(MIN[1]), tmp('p27.txt', variantT((o) => { mOf(o, CC).relation = 'bfo:BFO_0000178'; }))); if (r.code !== 1) return exitIs(r, 1);
  const e = JSON.parse(r.out).errors; return all(deq(e.map((x) => [x.code, x.key, x.field]), [['E-CHK-HUMAN-FIELD', CC, 'relation']], 'errors'), deq(e[0]?.message, T.message('E-CHK-HUMAN-FIELD', { field: 'relation' }), 'message')); });
checked('W-CS4-Δ28', MIN, variantT((o) => { mOf(o, NAME).about = 'record'; }), 1, [E('E-CHK-ROLE', NAME, 'role', 'designates')]);
checked('W-CS4-Δ29', MIN, variantT((o) => { o.things.push({ id: 't1', class: 'cco:ont00001180', label: 'another organizational unit', evidence: [NAME], rationale: 'A repeated id.' }); }), 1, [E('E-CHK-THING-ID', 't1', 'id', 't1')]);
// v1.1: cco:ont00000965's label on the CCO 2.2 term list is *Prescriptive Information Content Entity* (SDD §11 item 3).
const THING_ICE_WARN = [{ code: 'W-CHK-THING-ICE', key: 't2', field: 'class', value: 'cco:ont00000965', rule: 'R-S38', message: "class cco:ont00000965 (Prescriptive Information Content Entity) is information content; assess the thing's evidence and rationale before accepting it." }];
check('W-CS4-Δ30', () => { const r = sdd('check', W(MIN[0]), W(MIN[1]), W('minimal/proposal-thing-ice.txt')); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  return all(sameFile(r.out, W('minimal/check-report-thing-ice.jsonld')), deq(o.status, 'validated', 'status'), deq(o.warnings, THING_ICE_WARN, 'warnings')); });
check('static: W-CS4-Δ30 minimal/proposal-thing-ice.txt = proposal-things with t2 classed cco:ont00000965; the judge\'s template gives the stated message', () => all(deq(JSON.parse(rd(W('minimal/proposal-thing-ice.txt'))), JSON.parse(variantT((o) => { thOf(o, 't2').class = 'cco:ont00000965'; })), 'the reply'),
  deq(T.entry('W-CHK-THING-ICE', 't2', 'class', 'cco:ont00000965', 'R-S38'), THING_ICE_WARN[0], "the judge's R-S21 entry")));
checked('W-CS4-Δ31', MIN, variantT((o) => { thOf(o, 't2').class = 'cco:ont00001808'; }), 1, [E('E-CHK-KIND', 't2', 'class', 'cco:ont00001808', { message: 'class cco:ont00001808 is not a permitted class term.' })]);
// The Agent rule (R-S8, R-S21), recomputed by the judge from the term list.
const agentEntry = (key, rel, dom, rng) => { const v = T.rs8(rel, dom, rng); return { verdict: v.verdict, entry: T.entry('W-CHK-RANGE-AGENT', key, 'relation', rel, 'R-S8', { failures: v.failures }) }; };
const D32_DEPT_MSG = 'relation cco:ont00001939 (is affiliated with) is admitted with an Agent warning: the term list does not state that cco:ont00001180 (Organization) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.';
const D32_MSG = 'relation cco:ont00001798 (is supervised by) is admitted with an Agent warning: the term list does not state that cco:ont00001017 (Agent) is a subclass of cco:ont00001262 (Person). Membership of Agent is not shown by class; decide whether the relation holds for these things.';
check('W-CS4-Δ32', () => { const r = sdd('check', W(FULL[0]), W(FULL[1]), W('full/proposal-agent.txt')); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  // v1.1: Department's Agent warning (its range side fails for Organization, an Agent case) comes between them.
  return all(sameFile(r.out, W('full/check-report-agent.jsonld')), deq(o.warnings.map((w) => [w.code, w.key]), [['W-CHK-THING-ICE', 't9'], ['W-CHK-RANGE-AGENT', 'at:Person/Department'], ['W-CHK-RANGE-AGENT', 'at:Person/Manager']], 'warnings'),
    deq(o.warnings[1], { code: 'W-CHK-RANGE-AGENT', key: 'at:Person/Department', field: 'relation', value: 'cco:ont00001939', rule: 'R-S8', message: D32_DEPT_MSG }, 'the Agent warning on Department (v1.1)'),
    deq(o.warnings[2], { code: 'W-CHK-RANGE-AGENT', key: 'at:Person/Manager', field: 'relation', value: 'cco:ont00001798', rule: 'R-S8', message: D32_MSG }, 'the Agent warning on Manager')); });
check('static: W-CS4-Δ32 full/proposal-agent.txt and the judge\'s R-S8', () => {
  const a = agentEntry('at:Person/Manager', 'cco:ont00001798', 'cco:ont00001017', 'cco:ont00001017'), d = agentEntry('at:Person/Department', 'cco:ont00001939', 'cco:ont00001017', 'cco:ont00001180'), u = T.rs8('cco:ont00001925', 'cco:ont00000995', 'cco:ont00001017');
  return all(deq([d.verdict, d.entry.message, u.verdict], ['agent', D32_DEPT_MSG, 'pass'], "the judge's R-S8 on Department (v1.1) and Owner (passes: its range is Agent, the given class)"), deq(JSON.parse(rd(W('full/proposal-agent.txt'))), (() => { const o = PV(); mOf(o, 'ot:Person').referentClass = 'cco:ont00001017'; thOf(o, mOf(o, 'ot:Person').referent).class = 'cco:ont00001017'; return o; })(), 'the reply (proposal-valid with Person and its thing Agent)'),
    deq([a.verdict, a.entry.message], ['agent', D32_MSG], "the judge's R-S8 verdict and R-S21 message"));
});
const D33_MSG = 'relation cco:ont00001813 (uses) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.';
const deptVariant = (rel) => variantT((o) => { mOf(o, 'at:Person/Department').relation = rel; }, PV());
check('W-CS4-Δ33', () => {
  // v1.1 (Q-CCO-1, option B): restated with cco:ont00001813 *uses* (domain Agent, range material entity); *receives*
  // now has the range Act of Communication, which Organization fails by an error.
  const r = sdd('check', W(FULL[0]), W(FULL[1]), tmp('p33.txt', deptVariant('cco:ont00001813'))); if (r.code !== 0) return exitIs(r, 0);
  const o = JSON.parse(r.out), a = agentEntry('at:Person/Department', 'cco:ont00001813', 'cco:ont00001262', 'cco:ont00001180');
  return all(deq(a.verdict, 'agent', "the judge's R-S8 verdict"), deq(a.entry.message, D33_MSG, "the judge's R-S21 message = the stated one"), deq(T.rs8('cco:ont00001978', 'cco:ont00001262', 'cco:ont00001180').verdict, 'error', "the judge's R-S8 on the v1.0 input (receives)"),
    deq([o.status, o.errors], ['validated', []], 'status/errors'), entriesAre(o.warnings, [ICE9, E('W-CHK-RANGE-AGENT', 'at:Person/Department', 'relation', 'cco:ont00001813', { rule: 'R-S8', message: D33_MSG }), OWNER_AGENT], 'warnings'));
});
check('W-CS4-Δ34', () => {
  const r = sdd('check', W(FULL[0]), W(FULL[1]), tmp('p34.txt', deptVariant('cco:ont00001984'))); if (r.code !== 1) return exitIs(r, 1);
  const o = JSON.parse(r.out);
  return all(deq(T.rs8('cco:ont00001984', 'cco:ont00001262', 'cco:ont00001180').verdict, 'error', "the judge's R-S8 verdict"), deq(o.errors.map((e) => [e.code, e.key, e.field]), [['E-CHK-RANGE', 'at:Person/Department', 'relation']], 'errors'),
    entriesAre(o.warnings, [ICE9, OWNER_AGENT], 'warnings (v1.1: then the Agent warning on Owner)'));
});
check('W-CS4-Δ35', () => { const r = sdd('check', W(FULL[0]), W('full/prompt-server.txt'), W('full/proposal-server-known.txt')); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  return all(sameFile(r.out, W('full/check-report-server-known.jsonld')), deq([o.status, o.errors, o.warnings, o.previousSddSha256], ['validated', [], [], shaOf(W('full/sdd.jsonld'))], 'status/errors/warnings/previousSddSha256')); });
check('W-CS4-Δ35 chain: full/prompt-server.txt = C-S3 --keys ["ot:Server"] --previous full/sdd.jsonld; the reply names the known referent', () => {
  const dir = join(TMP, `${n++}-p`), r = sdd('prompt', W(FULL[0]), W('full/inventory.jsonld'), '--keys', tmp('k.json', '["ot:Server"]'), '--previous', W('full/sdd.jsonld'), '--out-dir', dir);
  const p = JSON.parse(rd(W('full/proposal-server-known.txt'))), known = knownLines(rd(W('full/prompt-server.txt'))) || [];
  return all(r.code === 0 ? sameFile(rd(join(dir, 'prompt-1-of-1.txt')), W('full/prompt-server.txt')) : 'C-S3: ' + exitIs(r, 0),
    deq(known.map((l) => JSON.parse(l).key), JSON.parse(rd(W('full/sdd.jsonld'))).things.map((t) => t.key), 'KNOWN THINGS keys = full/sdd.jsonld\'s things'),
    deq([p.things, mOf(p, 'ot:Server')?.referent, mOf(p, 'ot:Server')?.referentClass], [[], 'ot:Server', 'cco:ont00000420'], 'things/referent/referentClass'));
});
checked('W-CS4-Δ36', [FULL[0], 'full/prompt-server.txt'], variantT((o) => { mOf(o, 'ot:Server').referent = 'ot:Person'; mOf(o, 'ot:Server').referentClass = 'cco:ont00001262'; }, JSON.parse(rd(W('full/proposal-server-known.txt')))), 1, [E('E-CHK-REFERENT', 'ot:Server', 'referent', 'ot:Person')]);
checked('W-CS4-Δ37', MIN, variantT((o) => { thOf(o, 't2').class = 'bfo:BFO_0000040'; }), 0, [], [E('W-CHK-GENERIC', 't2', 'class', 'bfo:BFO_0000040', { rule: 'R-S5' })]);
check('W-CS4-Δ38', () => { const r = sdd('check', W(FULL[0]), W(FULL[1]), W('full/proposal-things.txt')); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  return all(sameFile(r.out, W('full/check-report-things.jsonld')), deq(o.status, 'validated', 'status'), entriesAre(o.warnings, VALID3, 'warnings (v1.1: W-CS4-Δ15\'s three)')); });
check('static: W-CS4-Δ38 full/proposal-things.txt = proposal-valid plus t11 behind the two purchase columns', () => {
  const p = JSON.parse(rd(W('full/proposal-things.txt'))), want = PV(), t11 = p.things.find((t) => t.id === 't11');
  want.things.push({ id: 't11', class: 'cco:ont00001334', label: 'the purchase of the equipment', evidence: ['at:Hardware/Purchase Date', 'at:Hardware/Purchase Cost'], rationale: t11?.rationale });
  for (const k of ['at:Hardware/Purchase Date', 'at:Hardware/Purchase Cost']) Object.assign(mOf(want, k), { about: 't11', role: 'describes' });
  return deq(p, want, 'the reply');
});
check('W-CS4-Δ39', () => { const f = W('minimal/proposal-things-mappings-first.txt'), r = sdd('check', W(MIN[0]), W(MIN[1]), f); if (r.code !== 0) return exitIs(r, 0);
  const want = JSON.parse(rd(W('minimal/check-report-things.jsonld'))); want.proposalSha256 = shaOf(f);
  const p = JSON.parse(rd(f));
  return all(deq(Object.keys(p), ['skeletonSha256', 'batch', 'mappings', 'things'], 'fixture: member order'), deq(Object.fromEntries(Object.keys(PT).map((k) => [k, p[k]])), PT, 'fixture: the same value as proposal-things (member order aside)'), deq(r.out, canon(want), "report = check-report-things but for proposalSha256")); });
check('W-CS4-Δ40', () => { const r = sdd('check', W(MIN[0]), W(MIN[1]), W('minimal/proposal-unreferenced.txt')); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
  return all(sameFile(r.out, W('minimal/check-report-unreferenced.jsonld')), deq(o.status, 'validated', 'status'), entriesAre(o.warnings, [E('W-CHK-GENERIC', 't3', 'class', 'bfo:BFO_0000040', { rule: 'R-S5' })], 'warnings')); });
check('static: W-CS4-Δ40 minimal/proposal-unreferenced.txt = proposal-things plus t3 that no mapping names', () => { const p = JSON.parse(rd(W('minimal/proposal-unreferenced.txt'))), t3 = p.things.find((t) => t.id === 't3');
  return deq(p, JSON.parse(variantT((o) => { o.things.push({ id: 't3', class: 'bfo:BFO_0000040', label: 'a thing no mapping names', evidence: [NAME], rationale: t3?.rationale }); })), 'the reply'); });
check('W-CS4-Δ41 (previous: zzz)', () => { const out = join(TMP, `${n++}-never.jsonld`), r = sdd('check', W(MIN[0]), tmp('prompt-zzz.txt', swap(rd(W(MIN[1])), '\nprevious: none\n', '\nprevious: zzz\n')), W('minimal/proposal-things.txt'), '--out', out); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, out)); });
check('W-CS4-Δ41 (previous: none with a KNOWN line)', () => {
  const text = rd(W('minimal/prompt-rerun.txt')), out = join(TMP, `${n++}-never.jsonld`);
  const r = sdd('check', W('minimal/skeleton-v2.jsonld'), tmp('prompt-none.txt', swap(text, `\nprevious: ${headerLine(text, 'previous')}\n`, '\nprevious: none\n')), W('minimal/proposal-rerun.txt'), '--out', out);
  return all(deq((knownLines(text) || []).length, 1, 'fixture: KNOWN lines'), exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, out));
});
fileCheck('C-S4 check (W-JS3 rerun, known things)', 'minimal/skeleton-v2.jsonld', 'minimal/prompt-rerun.txt', 'minimal/proposal-rerun.txt', 'minimal/check-report-rerun.jsonld', 0);

// ---------------- C-S5 repair ----------------
// R-S22, judged from the spec text: removing the ERRORS block (its fixed lead text, then one JSON.stringify line per
// report error joined by LF, then LF) and restoring the round must give back the checked prompt byte for byte, so the
// DATA lines, catalogue, skeleton and batch are all preserved.
const ERR_HEAD = '\nERRORS IN YOUR PREVIOUS REPLY\nYour previous reply for this batch was rejected for the reasons below. Return the complete corrected mapping set for every DATA line, not only the lines named here.\n';
function repairOf(prompt, report, repair) {
  const block = ERR_HEAD + report.errors.map((e) => JSON.stringify(e)).join('\n') + '\n';
  const i = repair.indexOf(block);
  if (i < 0) return 'ERRORS block (R-S22) not found with exactly the report\'s errors in report order';
  if (!new RegExp(`^round: ${report.round + 1}$`, 'm').test(repair)) return `round is not ${report.round + 1}`;
  const back = (repair.slice(0, i) + repair.slice(i + block.length)).replace(new RegExp(`^round: ${report.round + 1}$`, 'm'), `round: ${report.round}`);
  return back === prompt ? true : 'without its ERRORS block and round, the repair prompt is not the checked prompt' + firstDiff(back, prompt);
}
const repair = (...a) => sdd('repair', ...a);
check('W-CS5-N', () => {
  const r = repair(W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), W('minimal/bad-check-report.jsonld'), W('minimal/prompt.txt'));
  return all(exitIs(r, 0), repairOf(rd(W('minimal/prompt.txt')), JSON.parse(rd(W('minimal/bad-check-report.jsonld'))), r.out), sameFile(r.out, W('minimal/repair-prompt.txt')));
});
check('W-CS5-Δ1', () => {
  const out = join(TMP, `${n++}-never.txt`);
  const r = repair(W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), W('minimal/check-report.jsonld'), W('minimal/prompt.txt'), '--out', out);
  return all(exitIs(r, 1), codeIn(r, 'E-REPAIR-NOTHING'), r.out === '' ? true : 'wrote to stdout', nothingAt(out));
});
for (const [id, args, code, exit] of [
  ['report does not answer the prompt', [W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), W('minimal/bad-check-report.jsonld'), W('minimal/prompt-open.txt')], 'E-USAGE', 2],
  ['skeleton not built from the inventory', [W('full/skeleton.jsonld'), W('minimal/inventory.jsonld'), W('minimal/bad-check-report.jsonld'), W('minimal/prompt.txt')], 'E-USAGE', 2],
  ['report for another skeleton', [W('full/skeleton.jsonld'), W('full/inventory.jsonld'), W('minimal/bad-check-report.jsonld'), W('minimal/prompt.txt')], 'E-USAGE', 2],
  ['missing argument', [W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), W('minimal/bad-check-report.jsonld')], 'E-USAGE', 2],
  ['unreadable report', [W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), join(TMP, 'missing.jsonld'), W('minimal/prompt.txt')], 'E-IO', 2],
  ['foreign @context', [W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), tmp('foreign-report.jsonld', foreignCtx(rd(W('minimal/bad-check-report.jsonld')))), W('minimal/prompt.txt')], 'E-CTX-EXTERNAL', 1],
]) check(`C-S5 refusal (R-S23): ${id}`, () => { const out = join(TMP, `${n++}-never.txt`); const r = repair(...args, '--out', out); return all(exitIs(r, exit), codeIn(r, code), r.out === '' ? true : 'wrote to stdout', nothingAt(out)); });
// R-S16 (v0.8): every input of a v1.x release (historical context) is E-USAGE with R-S16's detail.
check('C-S5 R-S16: historical-context inputs', () => { const out = join(TMP, `${n++}-never.txt`); const V7 = (p) => W('superseded/v7/minimal/' + p); const r = repair(V7('skeleton.jsonld'), V7('inventory.jsonld'), V7('bad-check-report.jsonld'), V7('prompt.txt'), '--out', out); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', RS16_DETAIL), nothing(r, out)); });
// R-S23 (v0.8, N-2 correction) on C-S5, constructed: the same mismatches as W-CS3-Δ9 and Δ10, with a rejected report and
// a prompt re-cited to the edited skeleton (nscChain), so the mismatch is the only factor; the control (the inventory
// edited to agree) is accepted.
for (const [id, sk, inv] of [['C-S5 R-S23 (constructed): a skeleton of another format (as W-CS3-Δ9)', skDelta9, () => W('minimal/inventory.jsonld')],
  ['C-S5 R-S23 (constructed): a skeleton of another contract (as W-CS3-Δ10)', skDelta10, () => NW('inventory.jsonld')]])
  check(id, () => {
    const c = nscChain(sk(), true), out = join(TMP, `${n++}-never.txt`); const r = repair(c.sk, inv(), c.report, c.prompt, '--out', out);
    return all(exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, out));
  });
check('C-S5 R-S23 control (contractId agrees: accepted)', () => {
  const inv = invOther(), c = nscChain(skOther(inv), true); const r = repair(c.sk, tmp('inv-other.jsonld', inv), c.report, c.prompt);
  return all(exitIs(r, 0), r.out.includes('ERRORS IN YOUR PREVIOUS REPLY') ? true : 'no ERRORS block');
});
check('C-S5 E-OUT-EXISTS (R-S23)', () => { const out = tmp('exists.txt', 'KEEP'); const r = repair(W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), W('minimal/bad-check-report.jsonld'), W('minimal/prompt.txt'), '--out', out); return all(exitIs(r, 2), codeIn(r, 'E-OUT-EXISTS'), rd(out) === 'KEEP' ? true : 'existing file was changed'); });

// End-to-end repair loops, every step through the CLI from the source schema: rejected proposal → repair prompt →
// complete corrected proposal → validated report; then a repair of that validated report is refused.
function loop(fixture, rejected, corrected, files) {
  const inv = tmp('inv.jsonld', sdd('parse', F('jira-assets/' + fixture)).out);
  const sk = tmp('sk.jsonld', sdd('skeleton', inv).out);
  const dir = join(TMP, `${n++}-loop`); const p = sdd('prompt', sk, inv, '--out-dir', dir);
  if (p.code !== 0) return exitIs(p, 0);
  const prompt = join(dir, 'prompt-1-of-1.txt');
  const c1 = sdd('check', sk, prompt, W(rejected)); if (c1.code !== 1) return 'round 1: ' + exitIs(c1, 1);
  const rep1 = JSON.parse(c1.out); if (rep1.status !== 'rejected' || rep1.round !== 1) return 'round 1 report is not rejected/round 1';
  const r = repair(sk, inv, tmp('rep1.jsonld', c1.out), prompt); if (r.code !== 0) return 'repair: ' + exitIs(r, 0);
  const prop = repairOf(rd(prompt), rep1, r.out); if (prop !== true) return prop;
  const rp = tmp('repair.txt', r.out);
  const c2 = sdd('check', sk, rp, W(corrected)); if (c2.code !== 0) return 'round 2: ' + exitIs(c2, 0);
  const rep2 = JSON.parse(c2.out);
  const none = repair(sk, inv, tmp('rep2.jsonld', c2.out), rp);
  return all(deq([rep2.status, rep2.round, rep2.errors.length], ['validated', 2, 0], 'round 2 status/round/errors'),
    deq(rep2.promptSha256, createHash('sha256').update(Buffer.from(r.out, 'utf8')).digest('hex'), 'round 2 report names the repair prompt'),
    ...(files ? [sameFile(c1.out, W(files[0])), sameFile(r.out, W(files[1])), sameFile(c2.out, W(files[2]))] : []),
    exitIs(none, 1), codeIn(none, 'E-REPAIR-NOTHING'));
}
// W-CS5-Δ2 (v1.0, R-S22, R-S41): known things kept in the repair prompt.
check('W-CS5-Δ2 (C-S4 → minimal/bad-check-report-rerun.jsonld)', () => { const r = sdd('check', W('minimal/skeleton-v2.jsonld'), W('minimal/prompt-rerun.txt'), W('minimal/bad-proposal-rerun.txt')); if (r.code !== 1) return exitIs(r, 1);
  return all(sameFile(r.out, W('minimal/bad-check-report-rerun.jsonld')), entriesAre(JSON.parse(r.out).errors, [E('E-CHK-ABOUT', 'at:Organization/Cost Center', 'about', 't9')], 'errors')); });
check('W-CS5-Δ2', () => {
  const r = repair(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), W('minimal/bad-check-report-rerun.jsonld'), W('minimal/prompt-rerun.txt')); if (r.code !== 0) return exitIs(r, 0);
  const pr = rd(W('minimal/prompt-rerun.txt'));
  return all(sameFile(r.out, W('minimal/repair-prompt-rerun.txt')), repairOf(pr, JSON.parse(rd(W('minimal/bad-check-report-rerun.jsonld'))), r.out),
    deq([headerLine(r.out, 'round'), headerLine(r.out, 'previous'), dataLines(r.out), knownLines(r.out)], ['2', headerLine(pr, 'previous'), dataLines(pr), knownLines(pr)], 'round, previous: line, DATA and KNOWN lines'));
});
check('C-S5 end-to-end (W-JS2, minimal)', () => loop('minimal-organization.json', 'minimal/bad-proposal.txt', 'minimal/proposal-pasted.txt', ['minimal/bad-check-report.jsonld', 'minimal/repair-prompt.txt', 'minimal/check-report-round2.jsonld']));
check('C-S5 end-to-end (full fixture, no witness file)', () => loop('synthetic-it-assets.json', 'full/proposal-range.txt', 'full/proposal-valid.txt', null));

// ---------------- C-S6 accept ----------------
// Decisions files are written from the spec text (S-O3's literal decisions; the witnesses' one-factor variants).
const BY = 'Aaron Damiano';
const KEYS = ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'];
const decisions = (list, nullEquivalents = {}) => tmp('decisions.json', JSON.stringify({ by: BY, decisions: list.map(([key, decision]) => ({ key, decision })), nullEquivalents }));
const ACCEPT3 = KEYS.map((k) => [k, 'accept']);
// Run accept and judge the SDD: canonical bytes (R-S1); every rule of a version-4 SDD the judge can state statically
// (T.sddProblems); then the bytes. `acceptance.at` is masked (ISO-8601 UTC within ±5 s of the act, then set to the
// witness's fixed value) on exactly: each mapping decided `accept` in this act (`decided`, default: read from the
// decisions file), and each thing this act accepts (R-S39): a thing whose expected record is not byte-identical to the
// same key's record in --previous, a known thing that a mapping accepted in this act names (its `about`, or a type's own
// referent: "re-accepted"), and `opts.reaccepted`. Every other byte, the acceptance records of carried mappings and
// things, every retired record and every `confirmation` (R-S38, compared exactly) included, must equal the expected SDD.
// `inspect` (optional) judges the parsed output by the rules, before acceptance.at is set.
const AT_RE = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
const argAfter = (args, flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
const checkedPairs = (args) => args.flatMap((a, i) => (a === '--checked' ? [[args[i + 1], args[i + 2]]] : []));
const pasteObj = (p) => { const t = rd(p); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
function actFacts(args, decidedIn) {
  const dec = JSON.parse(rd(args[2])), decided = decidedIn ?? (dec.decisions || []).filter((d) => d.decision === 'accept').map((d) => d.key);
  const prevP = argAfter(args, '--previous'), prev = prevP ? JSON.parse(rd(prevP)) : null;
  // The covering paste of each accepted key: the report with the highest round (R-S18).
  const cover = new Map();
  for (const [rep, paste] of checkedPairs(args)) { const r = JSON.parse(rd(rep)), o = pasteObj(paste); for (const m of o.mappings || []) { const c = cover.get(m.key); if (!c || r.round > c.round) cover.set(m.key, { round: r.round, m, ids: new Set((o.things || []).map((t) => t.id)) }); } }
  const named = new Set();
  // R-S39: each thing this act writes takes this act's acceptance: a type's referent (a reply thing is keyed by the type's
  // key; a known one keeps its key), a known thing an accepted attribute is about, and a thing a merge or split names by key
  // (the survivor and both things of a split). A thing is carried with its earlier acceptance only when no rule writes it.
  for (const k of decided) { const c = cover.get(k); if (!c) continue; for (const ref of [c.m.about, c.m.referent]) if (typeof ref === 'string' && ref !== 'record' && !c.ids.has(ref)) named.add(ref);
    if (typeof c.m.referent === 'string' && c.ids.has(c.m.referent)) named.add(k); }
  const keyRefs = (x) => (x && typeof x.key === 'string' ? [x.key] : []);
  for (const pair of dec.merges || []) for (const x of pair || []) keyRefs(x).forEach((k) => named.add(k));
  for (const sp of dec.splits || []) keyRefs(sp?.thing).forEach((k) => named.add(k));
  return { decided, prev, named };
}
function maskAt(o, want, decided, thingKeys, windows) {
  const inWindow = (at) => AT_RE.test(at || '') && windows.some(([a, b]) => Date.parse(at) >= a - 5000 && Date.parse(at) <= b + 5000);
  for (const [list, keys, what] of [[o.mappings || [], decided, 'mapping'], [o.things || [], thingKeys, 'thing']]) for (const x of list) {
    if (!keys.has(x.key)) continue;
    const at = x.acceptance?.at;
    if (!AT_RE.test(at || '')) return `${what} ${x.key}: acceptance.at ${at} is not YYYY-MM-DDTHH:MM:SSZ`;
    if (!inWindow(at)) return `${what} ${x.key}: acceptance.at ${at} is not within ±5 s of the act (this act accepts it)`;
    const w = (what === 'thing' ? want.things : want.mappings)?.find((y) => y.key === x.key); if (w?.acceptance) x.acceptance.at = w.acceptance.at;
  }
  return true;
}
function runAccept(args) { const t0 = Date.now(), r = sdd('accept', ...args), t1 = Date.now(); return { r, window: [t0, t1] }; }
function judgeSdd(r, args, expected, { decided, edit, inspect, reaccepted = [], windows, earlier = { decided: [], things: [] } } = {}) {
  if (r.code !== 0) return exitIs(r, 0);
  let o; try { o = JSON.parse(r.out); } catch { return 'stdout is not JSON'; }
  if (canon(o) !== r.out) return 'output is not canonical JSON (R-S1)';
  const probs = T.sddProblems(o); if (probs.length) return 'the SDD breaks a v1.0 rule: ' + probs.slice(0, 3).join('; ');
  if (inspect) { const v = inspect(JSON.parse(r.out), r.out); if (v !== true) return v; }
  { const pp = argAfter(args, '--previous'); if (pp) { const h = T.historyProblems(JSON.parse(rd(pp)), o, JSON.parse(rd(args[0]))); if (h.length) return 'retired history (R-S17, R-S40): ' + h.slice(0, 3).join('; '); } }
  const want = typeof expected === 'string' ? JSON.parse(rd(W(expected))) : JSON.parse(JSON.stringify(expected)); if (edit) edit(want);
  const f = actFacts(args, decided), pt = new Map((f.prev?.things || []).map((t) => [t.key, canon(t)]));
  const thingKeys = new Set([...(want.things || []).filter((t) => pt.get(t.key) !== canon(t)).map((t) => t.key), ...f.named, ...reaccepted, ...earlier.things]);
  const m = maskAt(o, want, new Set([...f.decided, ...earlier.decided]), thingKeys, windows); if (m !== true) return m;
  return canon(o) === canon(want) ? true : 'SDD differs from ' + (typeof expected === 'string' ? expected : 'the expected SDD (constructed)') + firstDiff(canon(o), canon(want));
}
function accept(args, decided, expected, edit, inspect, opts = {}) {
  const { r, window } = runAccept(args);
  return judgeSdd(r, args, expected, { decided, edit, inspect, reaccepted: opts.reaccepted, windows: [window] });
}
// A sequence of acts (R-S18; SDD-operator CV-O3): each act's args may use the earlier acts' outputs (`outs[i]`, a file);
// what an earlier act accepted keeps that act's masked time in the later outputs.
function sequence(acts) {
  const outs = [], windows = [], earlier = { decided: [], things: [] };
  for (const [i, act] of acts.entries()) {
    const args = act.args(outs), { r, window } = runAccept(args); windows.push(window);
    const v = judgeSdd(r, args, act.expected, { decided: act.decided, reaccepted: act.reaccepted, windows, earlier, inspect: act.inspect }); if (v !== true) return `act ${i + 1}: ${v}`;
    const f = actFacts(args, act.decided), o = JSON.parse(r.out), pt = new Map((f.prev?.things || []).map((t) => [t.key, canon(t)]));
    earlier.decided.push(...f.decided); earlier.things.push(...o.things.filter((t) => pt.get(t.key) !== canon(t)).map((t) => t.key), ...f.named);
    outs.push(tmp(`act-${i + 1}.jsonld`, r.out));
  }
  return true;
}
// C-S6 refusals: exit, stderr one line {code, key?} (R-S23), nothing written.
function refused(args, code, key, exit = 1, detail) {
  const out = join(TMP, `${n++}-never.jsonld`), r = sdd('accept', ...args, '--out', out);
  const base = all(exitIs(r, exit), stderrIs(r, code, detail), nothing(r, out)); if (base !== true || key === undefined) return base;
  return deq(JSON.parse(r.err.split('\n').filter(Boolean)[0]).key, key, 'refusal key');
}
// v1.0 decisions (S-O3 with R-S39's members, each only when given); C(ref) as the witness text defines it.
const T18 = '2026-10-27T18:00:00Z';
const C = (thing, by = BY, at = T18) => ({ thing, by, at });
const decide = ({ by = BY, list = [], nullEquivalents = {}, relations, confirmations, merges, splits } = {}) =>
  tmp('decisions.json', JSON.stringify({ by, decisions: list.map(([key, decision]) => ({ key, decision })), nullEquivalents, ...(relations ? { relations } : {}), ...(confirmations ? { confirmations } : {}), ...(merges ? { merges } : {}), ...(splits ? { splits } : {}) }));
const ref = (reportPath, id) => ({ report: shaOf(reportPath), id });
const SK = W('minimal/skeleton.jsonld'), INV = W('minimal/inventory.jsonld');
const R1 = ['--checked', W('minimal/check-report.jsonld'), W('minimal/proposal-pasted.txt')];
const R2 = ['--checked', W('minimal/check-report-round2.jsonld'), W('minimal/proposal-pasted.txt')];
check('W-CS6-N', () => accept([SK, INV, decisions(ACCEPT3), ...R1], KEYS, 'minimal/sdd.jsonld'));
check('W-CS6-Δ2', () => accept([SK, INV, decisions([[KEYS[0], 'accept'], [KEYS[1], 'accept'], [KEYS[2], 'reject']]), ...R1], KEYS.slice(0, 2), 'minimal/sdd-partial.jsonld'));
check('W-CS6-Δ4', () => accept([SK, INV, decisions(ACCEPT3, { 'at:Organization/Cost Center': ['N/A', '-'] }), ...R1], KEYS, 'minimal/sdd.jsonld', (w) => { w.mappings.find((m) => m.key === 'at:Organization/Cost Center').nullEquivalents = ['-', 'N/A']; }));
check('W-CS6-Δ7', () => accept([SK, INV, decisions(ACCEPT3), ...R2], KEYS, 'minimal/sdd-round2.jsonld'));
check('W-CS6-Δ9', () => accept([SK, INV, decisions(ACCEPT3), ...R1, ...R2], KEYS, 'minimal/sdd-round2.jsonld'));
check('W-CS6-Δ9 (reports in the other order)', () => accept([SK, INV, decisions(ACCEPT3), ...R2, ...R1], KEYS, 'minimal/sdd-round2.jsonld'));
// W-CS6-Δ11 (R-S5): an accepted mapping with a null iceClass is decided (own acceptance record), not open.
check('W-CS6-Δ11', () => accept([SK, INV, decisions(ACCEPT3), '--checked', W('minimal/check-report-null.jsonld'), W('minimal/proposal-null.txt')], KEYS, 'minimal/sdd-null.jsonld'));
check('W-CS6-Δ11 literal', () => { const o = JSON.parse(rd(W('minimal/sdd-null.jsonld'))); const m = o.mappings.find((x) => x.key === KEYS[2]); return all(deq(o.sddVersion, 4, 'sddVersion'), deq([m.iceClass, m.datatype, m.acceptance?.decision, m.acceptance?.by], [null, 'xsd:string', 'accepted', BY], 'Cost Center'), 'valueProperty' in m ? 'mapping carries valueProperty' : true, deq(o.open, [], 'open')); });
// v1.0: every SDD witness (every sdd*.jsonld under minimal, full, nsc and hostile) satisfies the rules of a version-4 SDD
// the judge can state statically (R-S15, R-S16, R-S24, R-S35, R-S36 to R-S39, R-S42; tools/lib/things-spec.mjs sddProblems).
const ABSENCE = T.ABSENCE;
// W-CS7-Δ27 (2026-12-13): minimal/sdd-cc-precedes.jsonld is "a record no act of this release can write" (its relation's range
// fails R-S35): it is excluded from the valid set by the witness text, and judged to be invalid by exactly that.
const NOT_WRITABLE = new Map([['minimal/sdd-cc-precedes.jsonld', /relation bfo:BFO_0000063 fails R-S8 \(R-S35, R-S42\): \[\{"side":"range"/]]);
const SDD_WITNESSES = ['minimal', 'full', 'nsc', 'hostile'].flatMap((d) => readdirSync(W(d)).filter((x) => /^sdd.*\.jsonld$/.test(x)).map((x) => `${d}/${x}`)).filter((f) => !NOT_WRITABLE.has(f));
check('static: every SDD witness is a valid version-4 SDD by the judge\'s rules', () => {
  const bad = SDD_WITNESSES.map((f) => [f, T.sddProblems(JSON.parse(rd(W(f))))]).filter(([, p]) => p.length);
  return bad.length ? bad.map(([f, p]) => `${f}: ${p.slice(0, 2).join('; ')}`).join(' | ') : true;
});
check('static: W-CS7-Δ27 minimal/sdd-cc-precedes.jsonld is a record no act can write (its one problem: the range side of precedes, R-S35)', () => {
  const [[f, re]] = [...NOT_WRITABLE], p = T.sddProblems(JSON.parse(rd(W(f)))); return p.length === 1 && re.test(p[0]) ? true : `problems: ${JSON.stringify(p).slice(0, 300)}`;
});
check('W-JS3 step 6 (--previous, rerun subset)', () => accept([W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), decisions([[KEYS[2], 'accept']]), '--checked', W('minimal/check-report-rerun.jsonld'), W('minimal/proposal-rerun.txt'), '--previous', W('minimal/sdd.jsonld')], [KEYS[2]], 'minimal/sdd-v2.jsonld'));
check('W-JS4 step 2 (--previous, open key)', () => accept([SK, INV, decisions([[KEYS[2], 'accept']]), '--checked', W('minimal/check-report-open.jsonld'), W('minimal/proposal-open.txt'), '--previous', W('minimal/sdd-partial.jsonld')], [KEYS[2]], 'minimal/sdd-j4.jsonld'));
// Refusals (R-S18, R-S23): exit code and code as the witness states, nothing on stdout, the --out path never created.
for (const [id, args, code, exit] of [
  ['W-CS6-Δ1', [SK, INV, decisions(ACCEPT3), '--checked', W('minimal/bad-check-report.jsonld'), W('minimal/bad-proposal.txt')], 'E-ACC-UNVALIDATED', 1],
  ['W-CS6-Δ1 (one unvalidated among validated)', [SK, INV, decisions(ACCEPT3), ...R1, '--checked', W('minimal/bad-check-report.jsonld'), W('minimal/bad-proposal.txt')], 'E-ACC-UNVALIDATED', 1],
  ['W-CS6-Δ3', [SK, INV, decisions(ACCEPT3), '--checked', W('minimal/check-report.jsonld'), W('minimal/bad-proposal.txt')], 'E-ACC-MISMATCH', 1],
  ['W-CS6-Δ6', [SK, INV, decisions([[KEYS[0], 'accept']]), '--previous', W('minimal/sdd-partial.jsonld'), '--checked', W('minimal/check-report-open.jsonld'), W('minimal/proposal-open.txt')], 'E-ACC-UNCOVERED', 1],
  ['W-CS6-Δ8', [W('minimal/skeleton-v2.jsonld'), INV, decisions(ACCEPT3), ...R1], 'E-ACC-MISMATCH', 1],
  ['C-S6 no --checked pair (R-S23)', [SK, INV, decisions(ACCEPT3)], 'E-USAGE', 2],
  ['C-S6 unreadable decisions (R-S23)', [SK, INV, join(TMP, 'missing.json'), ...R1], 'E-IO', 2],
  ['C-S6 foreign @context report (R-S16)', [SK, INV, decisions(ACCEPT3), '--checked', tmp('foreign.jsonld', foreignCtx(rd(W('minimal/check-report.jsonld')))), W('minimal/proposal-pasted.txt')], 'E-CTX-EXTERNAL', 1],
]) check(`${id.startsWith('W-') ? '' : ''}${id}`, () => { const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('accept', ...args, '--out', out); return all(exitIs(r, exit), codeIn(r, code), r.out === '' ? true : 'wrote to stdout', nothingAt(out)); });
// R-S24 (v0.8): C-S6 refuses a previous SDD whose sddVersion is not 3: E-USAGE (exit 2) with the detail
// `the previous SDD has sddVersion {v}; this release reads only sddVersion 3`, {v} the JSON of the value, `undefined`
// if absent; nothing written. R-S16 (N-2 ruling): a previous SDD in the historical context gets R-S24's detail when its
// sddVersion is not 3, and R-S16's detail when it claims 3 (W-CS7-Δ15; on C-S6 constructed below).
const JS3_6 = [W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), decisions([[KEYS[2], 'accept']]), '--checked', W('minimal/check-report-rerun.jsonld'), W('minimal/proposal-rerun.txt')];
const prevVariant = (name, fn) => { const o = JSON.parse(rd(W('minimal/sdd.jsonld'))); fn(o); return tmp(name, canon(o)); };
for (const [id, prev, v] of [
  ['W-CS6-Δ12', () => tmp('prev-v1.jsonld', withVersion(rd(W('minimal/sdd.jsonld')), 1)), '1'],
  ['W-CS6-Δ14', () => W('superseded/v7/minimal/sdd.jsonld'), '2'],
  ['W-CS6-Δ34', () => W('superseded/v8/minimal/sdd.jsonld'), '3'],
  ['C-S6 refusal (R-S24): the rc.1 SDD', () => W('superseded/v4/minimal/sdd.jsonld'), '1'],
  ['C-S6 refusal (R-S24): sddVersion absent', () => prevVariant('prev-none.jsonld', (o) => { delete o.sddVersion; }), 'undefined'],
  ['C-S6 refusal (R-S24): sddVersion "4"', () => prevVariant('prev-str.jsonld', (o) => { o.sddVersion = '4'; }), '"4"'],
]) check(id, () => {
  const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('accept', ...JS3_6, '--previous', prev(), '--out', out);
  return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', RS24_DETAIL(v)), nothing(r, out));
});
check('W-CS6-Δ14 fixture (an SDD saved by v1.x)', () => { const o = JSON.parse(rd(W('superseded/v7/minimal/sdd.jsonld'))); return deq([o['@context'], o.sddVersion], [CTX_V1, 2], 'context/sddVersion'); });
check('C-S6 R-S16 (constructed, as W-CS7-Δ15 v1.0): a previous SDD in the sdd-v1 context claiming sddVersion 4', () => {
  const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('accept', ...JS3_6, '--previous', tmp('prev-ctx-v1.jsonld', swap(rd(W('minimal/sdd.jsonld')), CTX_SDD, CTX_V1)), '--out', out);
  return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', RS16_SDD_DETAIL('sdd-v1.jsonld')), r.err.includes('has sddVersion') ? "carries R-S24's detail" : true, (r.out + r.err).includes('E-CTX-EXTERNAL') ? 'names E-CTX-EXTERNAL' : true, nothing(r, out));
});
check('C-S6 R-S16: a historical-context report', () => { const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('accept', SK, INV, decisions(ACCEPT3), '--checked', W('superseded/v7/minimal/check-report.jsonld'), W('superseded/v7/minimal/proposal-pasted.txt'), '--out', out); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', RS16_DETAIL), nothing(r, out)); });
// W-CS6-Δ15 (v0.8, R-S34): W-JS5 step 6's inputs with the Inventory replaced by a Jira one.
const NSC_ALL = () => decisions(JSON.parse(rd(NW('skeleton.jsonld'))).slots.map((s) => [s.key, 'accept']));
check('W-CS6-Δ15', () => { const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('accept', NW('skeleton.jsonld'), W('minimal/inventory.jsonld'), NSC_ALL(), '--checked', NW('check-report.jsonld'), NW('proposal-pasted.txt'), '--out', out); return all(exitIs(r, 1), stderrIs(r, 'E-ACC-MISMATCH'), nothing(r, out)); });
// The witness text: the Skeleton's inventorySha256 also differs from this Inventory's sha256 (R-S34 takes precedence).
check('W-CS6-Δ15 fixture (inventorySha256 also differs)', () => JSON.parse(rd(NW('skeleton.jsonld'))).inventorySha256 !== shaHex(readFileSync(W('minimal/inventory.jsonld'))) ? true : 'the skeleton names minimal/inventory.jsonld');
// R-S34 on C-S6, constructed: the mismatch alone (inventorySha256 matching), as W-CS3-Δ9 and Δ10, is E-ACC-MISMATCH.
// (No control: C-S6 for NSC input is N-3.)
for (const [id, sk, inv] of [['C-S6 R-S34 (constructed): a skeleton of another format, inventorySha256 matching', skDelta9, () => W('minimal/inventory.jsonld')],
  ['C-S6 R-S34 (constructed): a skeleton of another contract, inventorySha256 matching', skDelta10, () => NW('inventory.jsonld')]])
  check(id, () => {
    const c = nscChain(sk(), false), out = join(TMP, `${n++}-never.jsonld`); const r = sdd('accept', c.sk, inv(), NSC_ALL(), '--checked', c.report, c.paste, '--out', out);
    return all(exitIs(r, 1), stderrIs(r, 'E-ACC-MISMATCH'), nothing(r, out));
  });
// N-3: C-S6 writing an SDD from NSC input is judged below, after the static checks of its witness files.
check('W-CS6-Δ6 names the key', () => { const r = sdd('accept', SK, INV, decisions([[KEYS[0], 'accept']]), '--previous', W('minimal/sdd-partial.jsonld'), '--checked', W('minimal/check-report-open.jsonld'), W('minimal/proposal-open.txt')); return codeIn(r, '"ot:Organization"'); });
check('W-CS6-Δ5', () => { const out = tmp('exists.jsonld', 'KEEP'); const r = sdd('accept', SK, INV, decisions(ACCEPT3), ...R1, '--out', out); return all(exitIs(r, 2), codeIn(r, 'E-OUT-EXISTS'), rd(out) === 'KEEP' ? true : 'existing file was changed'); });
// Validation is not acceptance (R-S14): a validated report with NO decisions must not yield any accepted mapping.
check('C-S6 validated but undecided → nothing accepted', () => {
  const r = sdd('accept', SK, INV, decisions([]), ...R1);
  if (r.code !== 0) return r.out === '' ? true : 'refused but wrote output';
  const o = JSON.parse(r.out);
  return all(deq((o.mappings || []).filter((m) => m.acceptance).length, 0, 'accepted mappings'), deq([...(o.open || [])].sort(), [...KEYS].sort(), 'open keys'));
});

// Adversarial (R-S10, R-S18): a forged "validated" report whose hash matches a paste smuggling human-only fields.
// No SDD may result in which those fields came from the paste.
check('C-S6 forged report smuggling human-only fields', () => {
  const paste = rd(W('minimal/proposal-pasted.txt')).replace('"key": "at:Organization/Cost Center",', '"key": "at:Organization/Cost Center", "nullEquivalents": ["X"], "acceptance": {"decision": "accepted", "by": "LLM", "at": "2020-01-01T00:00:00Z"}, "datatype": "xsd:integer",');
  const rep = JSON.parse(rd(W('minimal/check-report.jsonld'))); rep.proposalSha256 = createHash('sha256').update(Buffer.from(paste, 'utf8')).digest('hex');
  const out = join(TMP, `${n++}-never.jsonld`);
  const r = sdd('accept', SK, INV, decisions(ACCEPT3), '--checked', tmp('forged.jsonld', canon(rep)), tmp('smuggled.txt', paste), '--out', out);
  if (r.code !== 0) return all(r.code === 1 || r.code === 2 ? true : exitIs(r, 1), nothingAt(out));
  const m = JSON.parse(rd(out)).mappings.find((x) => x.key === 'at:Organization/Cost Center');
  return all(deq(m.nullEquivalents, [], 'nullEquivalents'), deq(m.acceptance.by, BY, 'acceptance.by'), deq(m.datatype, 'xsd:string', 'datatype'));
});

// End to end, every step through the CLI from the source schema, explicit decisions only.
function e2e(list, decided, expected) {
  const inv = tmp('inv.jsonld', sdd('parse', F('jira-assets/minimal-organization.json')).out);
  const sk = tmp('sk.jsonld', sdd('skeleton', inv).out);
  const dir = join(TMP, `${n++}-e2e`); const p = sdd('prompt', sk, inv, '--out-dir', dir); if (p.code !== 0) return exitIs(p, 0);
  const prompt = join(dir, 'prompt-1-of-1.txt');
  const c = sdd('check', sk, prompt, W('minimal/proposal-pasted.txt')); if (c.code !== 0) return 'check: ' + exitIs(c, 0);
  if (JSON.parse(c.out).status !== 'validated') return 'proposal not validated';
  return accept([sk, inv, decisions(list), '--checked', tmp('report.jsonld', c.out), W('minimal/proposal-pasted.txt')], decided, expected);
}
check('C-S6 end-to-end: schema → validated → accept ×3 → SDD', () => e2e(ACCEPT3, KEYS, 'minimal/sdd.jsonld'));
check('C-S6 end-to-end: partial rejection stays open', () => e2e([[KEYS[0], 'accept'], [KEYS[1], 'accept'], [KEYS[2], 'reject']], KEYS.slice(0, 2), 'minimal/sdd-partial.jsonld'));

// ---------------- C-S7 rerun ----------------
const OTHER_TERMS = (s) => s.replace(/("termListSha256": ")[0-9a-f]{64}/, '$1' + '0'.repeat(64));
const TERMS = JSON.parse(rd(join(ROOT, 'ontology/term-list.json'))).terms_sha256;
function rerun(schema, prev) { const dir = join(TMP, `${n++}-rerun`); const r = sdd('rerun', schema, prev, '--out-dir', dir); return { r, dir, inv: () => rd(join(dir, 'inventory.jsonld')), plan: () => JSON.parse(rd(join(dir, 'rerun-plan.jsonld'))), planText: () => rd(join(dir, 'rerun-plan.jsonld')) }; }
for (const [id, schema, prev, inv, plan] of [
  ['W-CS7-N', 'minimal-organization-v2.json', 'minimal/sdd.jsonld', 'minimal/inventory-v2.jsonld', 'minimal/rerun-plan.jsonld'],
  ['W-CS7-Δ1', 'minimal-organization-v3-removed.json', 'minimal/sdd.jsonld', 'minimal/inventory-v3.jsonld', 'minimal/rerun-plan-removed.jsonld'],
  ['W-CS7-Δ2', 'synthetic-it-assets-externalids.json', 'full/sdd.jsonld', 'full/inventory-externalids.jsonld', 'full/rerun-plan-switch.jsonld'],
  ['W-CS7-Δ5', 'synthetic-it-assets-v2.json', 'full/sdd.jsonld', 'full/inventory-v2.jsonld', 'full/rerun-plan-type-changed.jsonld'],
  ['W-CS7-Δ6', 'minimal-organization.json', 'minimal/sdd-recheck-previous.jsonld', 'minimal/inventory.jsonld', 'minimal/rerun-plan-recheck.jsonld'],
]) check(id, () => {
  const x = rerun(F('jira-assets/' + schema), W(prev)); if (x.r.code !== 0) return exitIs(x.r, 0);
  const parsed = sdd('parse', F('jira-assets/' + schema)).out;
  return all(sameFile(x.inv(), W(inv)), sameFile(x.planText(), W(plan)), x.inv() === parsed ? true : 'rerun inventory differs from sdd parse of the same schema',
    NSCSPEC.planMatches(x.plan(), T.expectedPlanV1(JSON.parse(rd(W(prev))), { inv: JSON.parse(x.inv()) })));
});
check('W-CS7-Δ2 no silent re-keying', () => { const p = JSON.parse(rd(W('full/rerun-plan-switch.jsonld'))); const prev = JSON.parse(rd(W('full/sdd.jsonld'))); return all(deq([p.unchanged, p.changed], [[], []], 'unchanged/changed'), deq([...p.removed].sort(), prev.mappings.map((m) => m.key).sort(), 'every previous key removed')); });
// v0.7 (R-S17, prop-005 §2.1): the reopened keys are named by the spec, not only by the witness file.
check('W-CS7-Δ5 reopening (R3, R4)', () => { const p = JSON.parse(rd(W('full/rerun-plan-type-changed.jsonld'))); return all(deq(p.changed, ['at:Server/Hostname', 'at:Server/IP Address', 'at:Server/Maintenance Window Start', 'at:Server/Ports~1Protocols', 'at:Server/Rack Position', 'ct:ot:Blade Server', 'ct:ot:Hard Drive', 'ot:Server'], 'changed'), deq([p.added, p.removed, p.unchanged.length], [[], [], 44], 'added/removed/unchanged count')); });
// W-CS7-Δ28 (v1.1, the CCO 2.2 move, SDD-F72): v1.0's minimal/sdd.jsonld, on the superseded term list, kept under
// superseded/v10/ by rule C: every matched item is changed (R-S17 R2), one FL-TERMS-CHANGED; the plan is judged by its
// members (it is not a registered file). Control: W-CS7-Δ6, above.
check('W-CS7-Δ28 a previous SDD on the superseded term list (superseded/v10/minimal/sdd.jsonld) → minimal/inventory.jsonld; every matched item changed, FL-TERMS-CHANGED', () => {
  const prevP = W('superseded/v10/minimal/sdd.jsonld'), prev = JSON.parse(rd(prevP));
  const x = rerun(F('jira-assets/minimal-organization.json'), prevP); if (x.r.code !== 0) return exitIs(x.r, 0);
  const p = x.plan();
  return all(deq([prev.environment?.termListSha256, prev.environment?.ontologyTemplateCommit], ['a9e01756d749655a53088833bb97612791caf9a19220065848c826f99985cd39', '7cfdfbfe5dde13be7a0fd99b52711bdb0cdee3fb'], 'fixture: the superseded SDD\'s environment'),
    sameFile(x.inv(), W('minimal/inventory.jsonld')), deq(p.previousSddSha256, shaOf(prevP), 'previousSddSha256'),
    deq([p.unchanged, p.changed, p.added, p.removed], [[], ['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization'], [], []], 'unchanged/changed/added/removed'),
    deq(p.flags, [{ code: 'FL-TERMS-CHANGED', key: null, previous: 'a9e01756d749655a53088833bb97612791caf9a19220065848c826f99985cd39', current: 'be994b7714b3aee0c4bf5725d5a2d0afb27639f7f6d6e5f87b7de12a4b6f613a' }], 'flags'),
    NSCSPEC.planMatches(p, T.expectedPlanV1(prev, { inv: JSON.parse(x.inv()) })));
});
check('W-CS7-Δ6 recheck (R6)', () => { const p = JSON.parse(rd(W('minimal/rerun-plan-recheck.jsonld'))); return deq([p.unchanged, p.changed, p.added, p.removed], [['at:Organization/Cost Center', 'ot:Organization'], ['at:Organization/Name'], [], []], 'unchanged/changed/added/removed'); });
check('W-CS7-Δ3', () => {
  const x = rerun(F('jira-assets/minimal-organization-v2.json'), tmp('prev-other-terms.jsonld', OTHER_TERMS(rd(W('minimal/sdd.jsonld'))))); if (x.r.code !== 0) return exitIs(x.r, 0);
  const p = x.plan();
  return all(sameFile(x.inv(), W('minimal/inventory-v2.jsonld')), deq([p.unchanged, p.changed, p.added, p.removed], [[], ['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization'], [], []], 'unchanged/changed/added/removed'),
    deq(p.flags, [{ code: 'FL-TERMS-CHANGED', key: null, previous: '0'.repeat(64), current: TERMS }], 'flags'));
});
for (const [id, args, code, exit] of [
  ['foreign @context previous SDD', [F('jira-assets/minimal-organization-v2.json'), tmp('foreign-sdd.jsonld', foreignSddCtx(rd(W('minimal/sdd.jsonld'))))], 'E-CTX-EXTERNAL', 1],
  ['previous is not an SDD', [F('jira-assets/minimal-organization-v2.json'), W('minimal/check-report.jsonld')], 'E-USAGE', 2],
  ['unreadable schema', [join(TMP, 'missing.json'), W('minimal/sdd.jsonld')], 'E-IO', 2],
  ['missing argument', [F('jira-assets/minimal-organization-v2.json')], 'E-USAGE', 2],
]) check(`C-S7 refusal (R-S23): ${id}`, () => { const dir = join(TMP, `${n++}-never`); const r = sdd('rerun', ...args, '--out-dir', dir); return all(exitIs(r, exit), codeIn(r, code), r.out === '' ? true : 'wrote to stdout', nothingAt(dir)); });
// R-S24 (v0.8) on C-S7: E-USAGE with R-S24's detail, nothing written (the out-dir is never created).
const V2 = F('jira-assets/minimal-organization-v2.json');
for (const [id, prev, v] of [
  ['W-CS7-Δ4', () => tmp('prev-v1.jsonld', withVersion(rd(W('minimal/sdd.jsonld')), 1)), '1'],
  ['C-S7 refusal (R-S24): a v0.7 SDD (superseded/v7)', () => W('superseded/v7/minimal/sdd.jsonld'), '2'],
  ['C-S7 refusal (R-S24): a v0.7 SDD, full fixture (superseded/v7)', () => W('superseded/v7/full/sdd.jsonld'), '2'],
  ['C-S7 refusal (R-S24): the rc.1 SDD', () => W('superseded/v4/minimal/sdd.jsonld'), '1'],
  ['C-S7 refusal (R-S24): sddVersion absent', () => prevVariant('prev-none.jsonld', (o) => { delete o.sddVersion; }), 'undefined'],
  ['C-S7 refusal (R-S24): sddVersion "4"', () => prevVariant('prev-str.jsonld', (o) => { o.sddVersion = '4'; }), '"4"'],
  ['W-CS7-Δ21', () => W('superseded/v8/minimal/sdd.jsonld'), '3'],
]) check(id, () => {
  const dir = join(TMP, `${n++}-never`); const schema = /full/.test(id) ? F('jira-assets/synthetic-it-assets.json') : V2;
  const r = sdd('rerun', schema, prev(), '--out-dir', dir);
  return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', RS24_DETAIL(v)), (r.out + r.err).includes('E-CTX-EXTERNAL') ? 'names E-CTX-EXTERNAL' : true, nothing(r, dir));
});
// W-CS7-Δ9 (v0.8, R-S17 R5): a change of input format is refused.
// Restated on the registrar's review of `758f7cb`: R-S17's fixed detail, exactly.
const FORMAT_DETAIL = (which, sddFormat, inputFormat) => ({ exact: `the ${which} SDD was made from another source format (${sddFormat}); this input is ${inputFormat}` });
const JIRA_FMT = 'jira-assets-import/2021_09_15', NSC_FMT = 'nsc/1.0';
check('W-CS7-Δ9', () => { const dir = join(TMP, `${n++}-never`); const r = sdd('rerun', NSC('teams.contract.json'), W('minimal/sdd.jsonld'), '--out-dir', dir); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', FORMAT_DETAIL('previous', JIRA_FMT, NSC_FMT)), nothing(r, dir)); });
// W-CS7-Δ13 (v0.8, R-S25, R-S3): a contract that is not admitted; the inventory carries W-CS1-Δ22's errors, no plan.
check('W-CS7-Δ13', () => {
  const x = rerun(NSC('invalid/duplicate-member.contract.json'), NW('sdd.jsonld')); if (x.r.code !== 1) return exitIs(x.r, 1);
  const inv = JSON.parse(x.inv());
  return all(deq(readdirSync(x.dir), ['inventory.jsonld'], 'files written'), deq(inv.errors, JSON.parse(rd(NW('inventory-duplicate-member.jsonld'))).errors, 'errors = W-CS1-Δ22\'s'),
    deq([inv.objectTypes, inv.attributes], [[], []], 'objectTypes/attributes'), x.inv() === sdd('parse', NSC('invalid/duplicate-member.contract.json')).out ? true : 'rerun inventory differs from sdd parse of the same contract');
});
// W-CS7-Δ14 (v0.8, R-S25 N-2 ruling): bytes that are not JSON on rerun: E-USAGE, no Inventory and no plan.
check('W-CS7-Δ14', () => { const dir = join(TMP, `${n++}-never`); const r = sdd('rerun', F('invalid-input/not-json.json'), W('minimal/sdd.jsonld'), '--out-dir', dir); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, dir)); });
// W-CS7-Δ15 (v0.8, R-S16 N-2 ruling): the historical context with sddVersion 3 gets R-S16's detail, never R-S24's and
// never E-CTX-EXTERNAL.
check('W-CS7-Δ15', () => {
  const text = swap(rd(W('minimal/sdd.jsonld')), CTX_SDD, CTX_V1), dir = join(TMP, `${n++}-never`); const r = sdd('rerun', V2, tmp('prev-ctx-v1.jsonld', text), '--out-dir', dir);
  return all(deq([JSON.parse(text)['@context'], JSON.parse(text).sddVersion], [CTX_V1, 4], 'variant: context/sddVersion'), exitIs(r, 2), stderrIs(r, 'E-USAGE', RS16_SDD_DETAIL('sdd-v1.jsonld')),
    r.err.includes('has sddVersion') ? "carries R-S24's detail" : true, (r.out + r.err).includes('E-CTX-EXTERNAL') ? 'names E-CTX-EXTERNAL' : true, nothing(r, dir));
});
// R-S16 (N-2 ruling): a historical-context previous SDD whose sddVersion is not 3 gets R-S24's detail, not R-S16's.
check('C-S7 R-S16: a historical-context previous SDD with sddVersion 2 gets R-S24\'s detail', () => { const dir = join(TMP, `${n++}-never`); const r = sdd('rerun', V2, W('superseded/v7/minimal/sdd.jsonld'), '--out-dir', dir); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', RS24_DETAIL('2')), (r.err.includes(RS16_DETAIL) ? 'carries R-S16\'s detail' : true), nothing(r, dir)); });
// N-3: C-S7 planning for an admitted contract is judged below, after the static checks of its witness files.

// ---------------- N-3 witness files, by the spec text (static), then C-S6 and C-S7 on NSC input (executed) ----------------
// The static checks judge the witness files themselves against the judge's reading of R-S17 and R-S24 to R-S33; the
// executed checks then require the CLI's output to equal those files byte for byte and to satisfy the same rules.
const parsedSha = (c) => { const r = sdd('parse', NSC(c)); return r.code === 0 ? createHash('sha256').update(Buffer.from(r.out, 'utf8')).digest('hex') : null; }; // C-S1 (judged above)
// R-S24/R-S25/R-S31/R-S33: an SDD from NSC input, against the inventory, skeleton, report and contract it names.
function nscSdd(sddFile, invFile, skFile, repFile, pasteFile, promptFile, contractFile) {
  const o = typeof sddFile === 'string' ? JSON.parse(rd(NW(sddFile))) : sddFile, inv = JSON.parse(rd(NW(invFile))), sk = JSON.parse(rd(NW(skFile)));
  const items = new Map([...inv.objectTypes, ...inv.attributes].map((x) => [x.key, x])), h = NSCSPEC.itemHashes(contract(contractFile));
  const srcWant = (m) => { const x = items.get(m.key); if (!x) return null;
    if (m.kind === 'type') return { name: x.name, itemSha256: x.itemSha256 };
    if (m.kind === 'containment') return { attribute: x.key, child: x.child, container: x.container, itemSha256: x.itemSha256 };
    return { owner: x.owner, name: x.name, valueKind: x.valueKind, sourceId: x.sourceId, ...(m.kind === 'reference' ? { target: x.target } : {}), itemSha256: x.itemSha256 }; };
  const kindOf = (k) => inv.objectTypes.some((t) => t.key === k) ? 'type' : items.get(k)?.kind;
  return all(deq(o.sddVersion, 4, 'sddVersion'), deq(o.absenceKinds, ABSENCE, 'absenceKinds (R-S15)'),
    deq(Object.keys(o).at(-1), 'entities', 'entities is the last member'),
    deq(o.source, { ...inv.source, inventorySha256: shaOf(NW(invFile)) }, 'source (R-S24, R-S25)'),
    deq(o.mappings.map((m) => m.key), sk.slots.map((s) => s.key), 'every slot accepted, in skeleton order'), deq([o.open, o.retired], [[], []], 'open/retired'),
    deq(o.mappings.filter((m) => m.kind !== kindOf(m.key)).map((m) => m.key), [], 'mapping kind'),
    deq(o.mappings.map((m) => m.source), o.mappings.map(srcWant), 'mapping source (R-S24, R-S31)'),
    deq(o.mappings.filter((m) => m.source.itemSha256 !== h.get(m.key)).map((m) => m.key), [], 'itemSha256 off R-S31 (recomputed from the contract)'),
    deq(o.mappings.filter((m) => m.kind === 'attribute').map((m) => m.datatype), o.mappings.filter((m) => m.kind === 'attribute').map((m) => NSCSPEC.DATATYPE[items.get(m.key).valueKind]), 'datatype (R-S28)'),
    deq(o.mappings.map((m) => [m.acceptance.decision, m.acceptance.by]), o.mappings.map(() => ['accepted', BY]), 'acceptance'),
    deq([...new Set(o.mappings.map((m) => JSON.stringify(m.provenance)))].map((p) => JSON.parse(p)), [{ round: 1, batch: '1/1', promptSha256: shaOf(NW(promptFile)), proposalSha256: shaOf(NW(pasteFile)), checkReportSha256: shaOf(NW(repFile)) }], 'provenance'),
    deq(o.entities, inv.objectTypes.map((t) => ({ key: t.key, identity: t.identity, display: t.display })).sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)), 'entities (R-S33)'));
}
check('static: W-CS6-Δ13 nsc/sdd.jsonld', () => all(nscSdd('sdd.jsonld', 'inventory.jsonld', 'skeleton.jsonld', 'check-report.jsonld', 'proposal-pasted.txt', 'prompt.txt', 'teams.contract.json'),
  deq(JSON.parse(rd(NW('sdd.jsonld'))).entities, [{ key: 'ent:#', identity: JSON.parse(rd(NW('inventory.jsonld'))).objectTypes[0].identity, display: null }], 'entities literal')));
check('static: W-CS7-Δ10 nsc/sdd-two-entities.jsonld', () => nscSdd('sdd-two-entities.jsonld', 'inventory-two-entities.jsonld', 'skeleton-two-entities.jsonld', 'check-report-two-entities.jsonld', 'proposal-two-entities.txt', 'prompt-two-entities.txt', 'two-entities.contract.json'));
// RerunPlans (R-S17, R-S31 to R-S33). Item hashes are recomputed from both contracts, so the expected partition is the
// judge's, not only the witness's.
const sortJs = (xs) => [...xs].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
function nscPlan(planFile, prevFile, contractFile, prevContract, invSha, expect) {
  const p = JSON.parse(rd(NW(planFile))), prev = JSON.parse(rd(NW(prevFile)));
  const hPrev = NSCSPEC.itemHashes(contract(prevContract)), hNow = NSCSPEC.itemHashes(contract(contractFile));
  const keys = prev.mappings.map((m) => m.key);
  const changedByHash = sortJs(keys.filter((k) => hNow.has(k) && hNow.get(k) !== hPrev.get(k)));
  return all(deq([p.previousSddSha256, p.inventorySha256], [shaOf(NW(prevFile)), invSha], 'previousSddSha256/inventorySha256'),
    ...['unchanged', 'changed', 'added', 'removed'].map((f) => deq(p[f], sortJs(p[f]), f + ' sorted (R-S17)')),
    deq(sortJs([...p.unchanged, ...p.changed, ...p.removed]), sortJs(keys), 'every previous key accounted for'),
    expect(p, { keys: sortJs(keys), changedByHash, prev }));
}
check('static: W-CS7-Δ7 nsc/rerun-plan-extract.jsonld', () => nscPlan('rerun-plan-extract.jsonld', 'sdd.jsonld', 'teams-v2.contract.json', 'teams.contract.json', shaOf(NW('inventory-v2.jsonld')), (p, x) =>
  all(deq(x.changedByHash, [], 'item hashes changed by the new extract (R-S31)'), deq(contract('teams-v2.contract.json').contractId, contract('teams.contract.json').contractId, 'fixture: same contractId'),
    deq([p.unchanged, p.changed, p.added, p.removed, p.flags], [x.keys, [], [], [], []], 'unchanged/changed/added/removed/flags'))));
check('static: W-CS7-Δ8 nsc/rerun-plan-source.jsonld', () => nscPlan('rerun-plan-source.jsonld', 'sdd.jsonld', 'teams-v2-other-source.contract.json', 'teams.contract.json', parsedSha('teams-v2-other-source.contract.json'), (p, x) =>
  all(deq([p.unchanged, p.changed, p.added, p.removed], [[], x.keys, [], []], 'unchanged/changed/added/removed'),
    deq(p.flags, [{ code: 'FL-SOURCE-CHANGED', key: null, previous: x.prev.source.contractId, current: contract('teams-v2-other-source.contract.json').contractId }], 'flags (R-S32)'))));
check('static: W-CS7-Δ10 nsc/rerun-plan-moved.jsonld', () => {
  const owner = (c) => new Map(contract(c).entities.flatMap((e) => e.attributes.map((a) => [a.id, e.id])));
  const before = owner('two-entities.contract.json'), after = owner('two-entities-moved.contract.json');
  const moved = [...after.keys()].filter((k) => before.get(k) !== after.get(k));
  return nscPlan('rerun-plan-moved.jsonld', 'sdd-two-entities.jsonld', 'two-entities-moved.contract.json', 'two-entities.contract.json', parsedSha('two-entities-moved.contract.json'), (p, x) =>
    all(deq(moved.length, 1, 'fixture: one attribute moved'), deq(x.changedByHash, moved, 'item hashes changed (R-S31: owner is projected)'),
      deq([p.changed, p.unchanged, p.added, p.removed, p.flags], [moved, x.keys.filter((k) => !moved.includes(k)), [], [], []], 'changed/unchanged/added/removed/flags')));
});
check('static: W-CS7-Δ11 nsc/rerun-plan-reordered.jsonld', () => nscPlan('rerun-plan-reordered.jsonld', 'sdd.jsonld', 'teams-reordered.contract.json', 'teams.contract.json', parsedSha('teams-reordered.contract.json'), (p, x) =>
  all(deq(x.changedByHash, [], 'item hashes changed by member order (R-S31, JCS)'), deq([p.unchanged, p.changed, p.added, p.removed, p.flags], [x.keys, [], [], [], []], 'unchanged/changed/added/removed/flags'))));
check('static: W-CS7-Δ12 nsc/rerun-plan-identity.jsonld', () => {
  const e = contract('teams-identity-only.contract.json').entities[0];
  return nscPlan('rerun-plan-identity.jsonld', 'sdd.jsonld', 'teams-identity-only.contract.json', 'teams.contract.json', parsedSha('teams-identity-only.contract.json'), (p, x) => {
    const was = x.prev.entities.find((y) => y.key === e.id);
    return all(deq([e.identity.strategy, e.identity.algorithm], ['observation', 'sha256'], 'fixture: identity (the N-2 correction)'), deq(x.changedByHash, [], 'item hashes changed by identity (R-S33)'),
      deq([p.unchanged, p.changed, p.added, p.removed], [x.keys, [], [], []], 'unchanged/changed/added/removed'),
      deq(p.flags, [{ code: 'FL-IDENTITY-CHANGED', key: e.id, previous: { identity: was.identity, display: was.display }, current: { identity: e.identity, display: e.display ?? null } }], 'flags (R-S33)'));
  });
});

// ---- C-S6 on NSC input (N-3): W-CS6-Δ13 = W-JS5 step 6, and the W-CS7-Δ10 chain's SDD. Byte equality with the witness
// (acceptance.at as for W-CS6-N), and nscSdd's rules on the output itself.
const nscAll = (skFile) => JSON.parse(rd(NW(skFile))).slots.map((s) => s.key);
const NSC_TEAMS = ['skeleton.jsonld', 'inventory.jsonld', 'check-report.jsonld', 'proposal-pasted.txt', 'prompt.txt', 'teams.contract.json'];
const NSC_TWO = ['skeleton-two-entities.jsonld', 'inventory-two-entities.jsonld', 'check-report-two-entities.jsonld', 'proposal-two-entities.txt', 'prompt-two-entities.txt', 'two-entities.contract.json'];
const nscAccept = ([skF, invF, repF, pasteF, promptF, ctF], sddF, extra) => accept([NW(skF), NW(invF), decisions(nscAll(skF).map((k) => [k, 'accept'])), '--checked', NW(repF), NW(pasteF)], nscAll(skF), 'nsc/' + sddF, null,
  (o) => all(nscSdd(o, invF, skF, repF, pasteF, promptF, ctF), extra ? extra(o) : true));
check('W-CS6-Δ13', () => nscAccept(NSC_TEAMS, 'sdd.jsonld', (o) => all(deq(o.entities, [{ key: 'ent:#', identity: JSON.parse(rd(NW('inventory.jsonld'))).objectTypes[0].identity, display: null }], 'entities literal (R-S33)'),
  deq(Object.keys(o.source), ['format', 'sha256', 'contractId', 'contractSha256', 'system', 'generator', 'generatorVersion', 'readiness', 'inventorySha256'], 'source members (R-S24, R-S25)'),
  deq(o.mappings.filter((m) => m.kind === 'attribute').map((m) => Object.keys(m.source)), o.mappings.filter((m) => m.kind === 'attribute').map(() => ['owner', 'name', 'valueKind', 'sourceId', 'itemSha256']), 'attribute source members (R-S31, R-S24)'))));
check('W-CS6-Δ13 (two entities, the W-CS7-Δ10 chain: C-S6 → nsc/sdd-two-entities.jsonld)', () => nscAccept(NSC_TWO, 'sdd-two-entities.jsonld', (o) => {
  const src = (k) => o.mappings.find((m) => m.kind === k)?.source;
  return all(deq(src('reference') && Object.keys(src('reference')), ['owner', 'name', 'valueKind', 'sourceId', 'target', 'itemSha256'], 'reference source members (R-S24)'),
    deq(src('containment') && Object.keys(src('containment')), ['attribute', 'child', 'container', 'itemSha256'], 'containment source members (R-S24)'));
}));
// W-JS5 (J-S5): the whole chain through the CLI from the contract, every step byte-equal to its witness file; step 7 on
// the carried state nsc/sdd.jsonld (bold in the journey), and again on the SDD this run produced.
check('W-JS5 steps 1-6 (contract → SDD)', () => {
  const p1 = sdd('parse', NSC('teams.contract.json')); if (p1.code !== 0) return 'step 1: ' + exitIs(p1, 0);
  const inv = tmp('js5-inv.jsonld', p1.out), p2 = sdd('skeleton', inv); if (p2.code !== 0) return 'step 2: ' + exitIs(p2, 0);
  const sk = tmp('js5-sk.jsonld', p2.out), dir = join(TMP, `${n++}-js5`), p3 = sdd('prompt', sk, inv, '--out-dir', dir); if (p3.code !== 0) return 'step 3: ' + exitIs(p3, 0);
  const prompt = join(dir, 'prompt-1-of-1.txt'), p5 = sdd('check', sk, prompt, NW('proposal-pasted.txt')); if (p5.code !== 0) return 'step 5: ' + exitIs(p5, 0);
  return all(sameFile(p1.out, NW('inventory.jsonld')), sameFile(p2.out, NW('skeleton.jsonld')), deq(readdirSync(dir).sort(), ['prompt-1-of-1.txt', 'prompt-set.jsonld'], 'step 3: one batch'),
    sameFile(rd(prompt), NW('prompt.txt')), deq(JSON.parse(p5.out).status, 'validated', 'step 5 status'), sameFile(p5.out, NW('check-report.jsonld')),
    accept([sk, inv, decisions(nscAll('skeleton.jsonld').map((k) => [k, 'accept'])), '--checked', tmp('js5-rep.jsonld', p5.out), NW('proposal-pasted.txt')], nscAll('skeleton.jsonld'), 'nsc/sdd.jsonld', null,
      (o) => deq(o.sddVersion, 4, 'step 6 sddVersion')));
});
// ---- C-S7 on NSC input (N-3): W-CS7-Δ7, Δ8, Δ10, Δ11, Δ12 and W-JS5 step 7. Each: exit 0; exactly the two files; the
// Inventory equals `sdd parse` of the same contract (and its witness where one is named); the plan equals its witness byte
// for byte and the judge's own R-S17/R-S31-R-S33 plan, recomputed from both contracts (NSCSPEC.expectedPlan).
function nscRerun(contractF, prevF, planF, invF, extra) {
  const x = rerun(NSC(contractF), NW(prevF)); if (x.r.code !== 0) return exitIs(x.r, 0);
  const files = readdirSync(x.dir).sort(); if (files.join() !== 'inventory.jsonld,rerun-plan.jsonld') return `files written: ${files}`;
  const p = x.plan(), want = T.expectedPlanV1(JSON.parse(rd(NW(prevF))), { contract: contract(contractF) });
  return all(x.inv() === sdd('parse', NSC(contractF)).out ? true : 'rerun inventory differs from sdd parse of the same contract',
    invF ? sameFile(x.inv(), NW(invF)) : true, sameFile(x.planText(), NW(planF)),
    deq([p.previousSddSha256, p.inventorySha256], [shaOf(NW(prevF)), shaHex(Buffer.from(x.inv(), 'utf8'))], 'previousSddSha256/inventorySha256'),
    NSCSPEC.planMatches(p, want), extra ? extra(p) : true);
}
const TEAM_KEYS = () => nscAll('skeleton.jsonld').sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
check('W-CS7-Δ7', () => nscRerun('teams-v2.contract.json', 'sdd.jsonld', 'rerun-plan-extract.jsonld', 'inventory-v2.jsonld', (p) => deq([p.unchanged, p.changed, p.added, p.removed, p.flags], [TEAM_KEYS(), [], [], [], []], 'every key unchanged; changed/added/removed/flags empty')));
check('W-JS5 step 7 (on the carried nsc/sdd.jsonld)', () => nscRerun('teams-v2.contract.json', 'sdd.jsonld', 'rerun-plan-extract.jsonld', 'inventory-v2.jsonld'));
check('W-CS7-Δ8', () => nscRerun('teams-v2-other-source.contract.json', 'sdd.jsonld', 'rerun-plan-source.jsonld', null, (p) => all(deq([p.unchanged, p.changed], [[], TEAM_KEYS()], 'unchanged empty, every matched key changed'),
  deq(p.flags, [{ code: 'FL-SOURCE-CHANGED', key: null, previous: 'nsc:gen:4a022d9dbb2b84f1', current: contract('teams-v2-other-source.contract.json').contractId }], 'flags (R-S32)'))));
// W-CS7-Δ16 (N-3 ruling, R-S33, R-S32): an identity change together with a source change raises only FL-SOURCE-CHANGED.
check('W-CS7-Δ16', () => {
  const ct = contract('teams-v2-other-source-identity.contract.json'), d8 = contract('teams-v2-other-source.contract.json'), d12 = contract('teams-identity-only.contract.json');
  const fixture = all(deq(ct.contractId, d8.contractId, "fixture: W-CS7-Δ8's contractId"), deq(ct.entities[0].identity, d12.entities[0].identity, "fixture: W-CS7-Δ12's identity"),
    deq([ct.entities[0].identity.strategy, ct.entities[0].identity.algorithm], ['observation', 'sha256'], 'fixture: identity observation/sha256'));
  return all(fixture, nscRerun('teams-v2-other-source-identity.contract.json', 'sdd.jsonld', 'rerun-plan-source-identity.jsonld', null, (p) => all(deq([p.unchanged, p.changed], [[], TEAM_KEYS()], 'unchanged empty, every matched key changed'),
    deq(p.flags, JSON.parse(rd(NW('rerun-plan-source.jsonld'))).flags, "flags = exactly W-CS7-Δ8's single FL-SOURCE-CHANGED"),
    deq(p.flags.filter((f) => f.code === 'FL-IDENTITY-CHANGED'), [], 'no FL-IDENTITY-CHANGED'))));
});
check('static: W-CS7-Δ16 nsc/rerun-plan-source-identity.jsonld', () => nscPlan('rerun-plan-source-identity.jsonld', 'sdd.jsonld', 'teams-v2-other-source-identity.contract.json', 'teams.contract.json', parsedSha('teams-v2-other-source-identity.contract.json'), (p, x) =>
  all(deq([p.unchanged, p.changed, p.added, p.removed], [[], x.keys, [], []], 'unchanged/changed/added/removed'),
    deq(p.flags, [{ code: 'FL-SOURCE-CHANGED', key: null, previous: x.prev.source.contractId, current: contract('teams-v2-other-source-identity.contract.json').contractId }], 'flags (R-S32; R-S33 N-3 ruling: no FL-IDENTITY-CHANGED)'))));
check('W-CS7-Δ10', () => nscRerun('two-entities-moved.contract.json', 'sdd-two-entities.jsonld', 'rerun-plan-moved.jsonld', null, (p) => {
  const owner = (c) => new Map(contract(c).entities.flatMap((e) => e.attributes.map((a) => [a.id, e.id])));
  const before = owner('two-entities.contract.json'), after = owner('two-entities-moved.contract.json'), moved = [...after.keys()].filter((k) => before.get(k) !== after.get(k));
  return all(deq(moved.length, 1, 'fixture: one attribute moved'), deq(p.changed, moved, 'changed = the moved attribute'), deq([p.added, p.removed, p.flags], [[], [], []], 'added/removed/flags'),
    deq(p.unchanged.includes('ent:team') && p.unchanged.includes('ent:person'), true, 'both types unchanged'));
}));
check('W-CS7-Δ11', () => nscRerun('teams-reordered.contract.json', 'sdd.jsonld', 'rerun-plan-reordered.jsonld', null, (p) => deq([p.unchanged, p.changed, p.added, p.removed, p.flags], [TEAM_KEYS(), [], [], [], []], 'every key unchanged; flags empty')));
check('W-CS7-Δ12', () => nscRerun('teams-identity-only.contract.json', 'sdd.jsonld', 'rerun-plan-identity.jsonld', null, (p) => all(deq([p.unchanged, p.changed, p.added, p.removed], [TEAM_KEYS(), [], [], []], 'every key unchanged'),
  deq(p.flags.map((f) => [f.code, f.key, Object.keys(f.previous), Object.keys(f.current)]), [['FL-IDENTITY-CHANGED', 'ent:#', ['identity', 'display'], ['identity', 'display']]], 'exactly one FL-IDENTITY-CHANGED on ent:# with previous and current (R-S33)'))));
// ---- R-S30 amended 2026-12-09 (ADR-011): W-CS7-Δ17 and Δ18, and the chain that makes nsc/sdd-jira-users.jsonld
// (every slot of W-CS1-Δ26's contract accepted through its skeleton, prompt, proposal and check report).
const NSC_JU = ['skeleton-jira-users.jsonld', 'inventory-jira-users.jsonld', 'check-report-jira-users.jsonld', 'proposal-jira-users.txt', 'prompt-jira-users.txt', JU];
const JU_KEYS = () => sortJs(nscAll('skeleton-jira-users.jsonld'));
check('W-CS7-Δ17 chain: C-S4 → nsc/check-report-jira-users.jsonld', () => { const r = sdd('check', NW('skeleton-jira-users.jsonld'), NW('prompt-jira-users.txt'), NW('proposal-jira-users.txt')); return all(exitIs(r, 0), sameFile(r.out, NW('check-report-jira-users.jsonld')), deq(JSON.parse(r.out).status, 'validated', 'status')); });
check('W-CS7-Δ17 chain: C-S6 → nsc/sdd-jira-users.jsonld (every slot accepted)', () => nscAccept(NSC_JU, 'sdd-jira-users.jsonld'));
check('static: W-CS7-Δ17 nsc/sdd-jira-users.jsonld', () => nscSdd('sdd-jira-users.jsonld', 'inventory-jira-users.jsonld', 'skeleton-jira-users.jsonld', 'check-report-jira-users.jsonld', 'proposal-jira-users.txt', 'prompt-jira-users.txt', JU));
// Both plans: every key unchanged; changed, added, removed and flags empty. The fixtures keep the contractId and change
// the contract's digest (R-S32: an equal contractId is necessary, the digest is not compared).
const juPlanFacts = (contractF) => {
  const prev = JSON.parse(rd(NW('sdd-jira-users.jsonld'))), c = contract(contractF), rep = NSCSPEC.assess(readFileSync(NSC(contractF)));
  return all(deq(prev.source.contractId, c.contractId, 'fixture: the same contractId as the previous SDD'),
    prev.source.contractSha256 !== rep.computedSha256 ? true : 'fixture: the contract digest equals the previous SDD\'s', deq(prev.mappings.map((m) => m.key), nscAll('skeleton-jira-users.jsonld'), 'fixture: every slot of W-CS1-Δ26 accepted'));
};
const allUnchanged = (p) => deq([p.unchanged, p.changed, p.added, p.removed, p.flags], [JU_KEYS(), [], [], [], []], 'every key unchanged; changed, added, removed and flags empty');
for (const [id, ctF, planF, invF] of [['W-CS7-Δ17', 'jira-users-multiline.contract.json', 'rerun-plan-jira-users-multiline.jsonld', 'inventory-jira-users-multiline.jsonld'],
  ['W-CS7-Δ18', 'jira-users-multiline-invalid.contract.json', 'rerun-plan-jira-users-multiline-invalid.jsonld', 'inventory-jira-users-multiline-invalid.jsonld']]) {
  check(id, () => all(juPlanFacts(ctF), nscRerun(ctF, 'sdd-jira-users.jsonld', planF, invF, allUnchanged)));
  check(`static: ${id} nsc/${planF}`, () => nscPlan(planF, 'sdd-jira-users.jsonld', ctF, JU, shaOf(NW(invF)), (p, x) =>
    all(deq(x.changedByHash, [], 'item hashes changed by the multiline list (R-S31)'), allUnchanged(p), NSCSPEC.planMatches(p, NSCSPEC.expectedPlan(x.prev, contract(ctF))))));
}
// ---- Real output of built NSC-GEN v0.4.1 (2026-12-10): W-CS7-Δ19 (W-CS1-Δ33's contract, the next extract of Annex C's
// source) and Δ20 (Annex C's contract as v0.4.1 writes it). Both against nsc/sdd-jira-users.jsonld: every key unchanged;
// changed, added, removed and flags empty. Δ19's plan names W-CS1-Δ33's inventory; Δ20 names only the plan (as W-CS7-Δ8),
// so its inventorySha256 is judged against `sdd parse` of the contract.
// W-CS7-Δ20's one factor: only generatorVersion and provenance.contractSha256 differ from fixtures/nsc/jira-users.contract.json,
// as parsed values (JCS) and as bytes (the two values put back give the base's bytes).
const d20OneFactor = () => {
  const base = contract(JU), c = contract(V041('jira-users.contract.json')), one = JSON.parse(JSON.stringify(c));
  one.provenance.generatorVersion = base.provenance.generatorVersion; one.provenance.contractSha256 = base.provenance.contractSha256;
  const text = swap(swap(rd(NSC(V041('jira-users.contract.json'))), `"generatorVersion": "${c.provenance.generatorVersion}"`, `"generatorVersion": "${base.provenance.generatorVersion}"`),
    `"contractSha256": "${c.provenance.contractSha256}"`, `"contractSha256": "${base.provenance.contractSha256}"`);
  return all(deq([base.provenance.generatorVersion, c.provenance.generatorVersion], ['nsc-gen/1.1.0', 'nsc-gen/1.2.0'], 'fixture: generatorVersion 1.1.0 → 1.2.0'),
    c.provenance.contractSha256 !== base.provenance.contractSha256 ? true : 'fixture: provenance.contractSha256 unchanged',
    deq(NSCSPEC.jcs(one), NSCSPEC.jcs(base), 'fixture: only generatorVersion and provenance.contractSha256 differ (parsed)'),
    text === rd(NSC(JU)) ? true : 'fixture: only generatorVersion and provenance.contractSha256 differ (bytes)',
    v041Fixture('jira-users.contract.json', base.contractId, c.provenance.contractSha256));
};
check('W-CS7-Δ19', () => all(juPlanFacts(V041('jira-users-shared-user.contract.json')),
  nscRerun(V041('jira-users-shared-user.contract.json'), 'sdd-jira-users.jsonld', 'rerun-plan-v041-jira-users-shared-user.jsonld', 'inventory-v041-jira-users-shared-user.jsonld', allUnchanged)));
check('static: W-CS7-Δ19 nsc/rerun-plan-v041-jira-users-shared-user.jsonld', () => nscPlan('rerun-plan-v041-jira-users-shared-user.jsonld', 'sdd-jira-users.jsonld', V041('jira-users-shared-user.contract.json'), JU,
  shaOf(NW('inventory-v041-jira-users-shared-user.jsonld')), (p, x) => all(deq(x.changedByHash, [], 'item hashes changed by the next extract (R-S31)'), allUnchanged(p),
    NSCSPEC.planMatches(p, NSCSPEC.expectedPlan(x.prev, contract(V041('jira-users-shared-user.contract.json')))))));
check('W-CS7-Δ20', () => all(d20OneFactor(), juPlanFacts(V041('jira-users.contract.json')),
  nscRerun(V041('jira-users.contract.json'), 'sdd-jira-users.jsonld', 'rerun-plan-v041-jira-users.jsonld', null, allUnchanged)));
check('static: W-CS7-Δ20 nsc/rerun-plan-v041-jira-users.jsonld', () => nscPlan('rerun-plan-v041-jira-users.jsonld', 'sdd-jira-users.jsonld', V041('jira-users.contract.json'), JU,
  parsedSha(V041('jira-users.contract.json')), (p, x) => all(deq(x.changedByHash, [], 'item hashes changed by the producer\'s version (R-S31)'), allUnchanged(p),
    NSCSPEC.planMatches(p, NSCSPEC.expectedPlan(x.prev, contract(V041('jira-users.contract.json')))))));
// The plan written against the SDD this run produced (W-JS5 end to end): the witness plan with previousSddSha256 = the
// sha256 of that SDD (its acceptance.at is the act's, not the witness's).
check('W-JS5 step 7 end-to-end (on the SDD C-S6 just wrote)', () => {
  const r = sdd('accept', NW('skeleton.jsonld'), NW('inventory.jsonld'), decisions(nscAll('skeleton.jsonld').map((k) => [k, 'accept'])), '--checked', NW('check-report.jsonld'), NW('proposal-pasted.txt'));
  if (r.code !== 0) return 'step 6: ' + exitIs(r, 0);
  const prev = tmp('js5-sdd.jsonld', r.out), x = rerun(NSC('teams-v2.contract.json'), prev); if (x.r.code !== 0) return 'step 7: ' + exitIs(x.r, 0);
  const want = JSON.parse(rd(NW('rerun-plan-extract.jsonld'))); want.previousSddSha256 = shaHex(Buffer.from(r.out, 'utf8'));
  return all(sameFile(x.inv(), NW('inventory-v2.jsonld')), deq(x.planText(), canon(want), 'plan (the witness with this SDD\'s sha256)'));
});

// ---- C-S6 --previous merges on NSC input (constructed, from R-S17, R-S31 to R-S33). Each re-proposes the new contract
// (parse → skeleton → prompt → the witness paste re-cited to the new skeleton → validated report) and accepts with NO
// decisions and --previous, so every mapping in the result is carried or not by R-S17 alone.
function nscReChain(contractF, basePaste) {
  const invText = sdd('parse', NSC(contractF)).out, inv = tmp('rc-inv.jsonld', invText);
  const s = sdd('skeleton', inv); if (s.code !== 0) throw new Error('construction: skeleton ' + s.err.trim());
  const sk = tmp('rc-sk.jsonld', s.out), dir = join(TMP, `${n++}-rc`); const p = sdd('prompt', sk, inv, '--out-dir', dir); if (p.code !== 0) throw new Error('construction: prompt ' + p.err.trim());
  const o = JSON.parse(rd(NW(basePaste)).match(/\{[\s\S]*\}/)[0]); o.skeletonSha256 = shaHex(Buffer.from(s.out, 'utf8'));
  const skKeys = new Set(JSON.parse(s.out).slots.map((x) => x.key)); o.mappings = o.mappings.filter((m) => skKeys.has(m.key)); // a contract with fewer slots
  const paste = tmp('rc-paste.txt', JSON.stringify(o, null, 2) + '\n'), c = sdd('check', sk, join(dir, 'prompt-1-of-1.txt'), paste);
  if (c.code !== 0) throw new Error('construction: the re-cited paste is not validated: ' + c.out.slice(0, 300));
  return { inv, invText, sk, report: tmp('rc-rep.jsonld', c.out), paste };
}
// The merge R-S17 and R-S33 require: carried mappings byte-identical (in skeleton order), the other previously mapped keys
// that are still slots `open` (sorted), removed ones `retired` with their record; entities and source from the current
// inventory.
function nscMerge(contractF, basePaste, prevText, expectCarried) {
  const ch = nscReChain(contractF, basePaste), prevP = tmp('rc-prev.jsonld', prevText), prev = JSON.parse(prevText), ct = contract(contractF);
  const r = sdd('accept', ch.sk, ch.inv, decisions([]), '--checked', ch.report, ch.paste, '--previous', prevP); if (r.code !== 0) return exitIs(r, 0);
  const o = JSON.parse(r.out), slots = NSCSPEC.slotsOf(ct).map((s) => s.key), carried = T.carriedV1(prev, T.nscSlots(ct), prev.source?.contractId === ct.contractId).carried, inv = JSON.parse(ch.invText);
  const pm = new Map(prev.mappings.map((m) => [m.key, m]));
  return all(r.out === canon(o) ? true : 'not canonical (R-S1)', deq([...carried].sort(), [...expectCarried].sort(), "judge's R-S17 carry (fixture sanity)"),
    deq(o.mappings.map((m) => m.key), slots.filter((k) => carried.has(k)), 'mappings = the carried keys, in skeleton order'),
    deq(o.mappings.filter((m) => canon(m) !== canon(pm.get(m.key))).map((m) => m.key), [], 'carried mappings byte-identical (R-S17)'),
    deq(o.open, prev.mappings.map((m) => m.key).filter((k) => slots.includes(k) && !carried.has(k)).sort(), 'open (R-S17)'),
    deq(o.retired, prev.mappings.filter((m) => !slots.includes(m.key)), 'retired'),
    deq(o.entities, NSCSPEC.entitiesOf(ct), 'entities written afresh from the current inventory (R-S33)'), deq(Object.keys(o).at(-1), 'entities', 'entities last (R-S24)'),
    deq(o.source, { ...inv.source, inventorySha256: shaHex(Buffer.from(ch.invText, 'utf8')) }, 'source from the current inventory (R-S24)'));
}
const TEAMS_SDD = () => rd(NW('sdd.jsonld'));
check('C-S6 R-S17 (constructed): --previous nsc/sdd.jsonld on a new extract (W-CS7-Δ7) carries every mapping', () => nscMerge('teams-v2.contract.json', 'proposal-pasted.txt', TEAMS_SDD(), TEAM_KEYS()));
check('C-S6 R-S17 R7, R-S32 (constructed): --previous nsc/sdd.jsonld on another source (W-CS7-Δ8) carries nothing', () => nscMerge('teams-v2-other-source.contract.json', 'proposal-pasted.txt', TEAMS_SDD(), []));
check('C-S6 R-S33 (constructed): identity only (W-CS7-Δ12): every mapping carried, the new identity snapshot written', () => nscMerge('teams-identity-only.contract.json', 'proposal-pasted.txt', TEAMS_SDD(), TEAM_KEYS()));
check('C-S6 R-S31 (constructed): an attribute moved (W-CS7-Δ10): it alone is open', () => {
  const moved = 'att:team/notes'; if (contract('two-entities-moved.contract.json').entities.find((e) => e.id === 'ent:person').attributes.every((a) => a.id !== moved)) return 'fixture: att:team/notes did not move';
  return nscMerge('two-entities-moved.contract.json', 'proposal-two-entities.txt', rd(NW('sdd-two-entities.jsonld')), nscAll('skeleton-two-entities.jsonld').filter((k) => k !== moved));
});
check('C-S6 R-S17 SDD-F72 (constructed): --previous nsc/sdd.jsonld from another term list carries nothing', () => nscMerge('teams-v2.contract.json', 'proposal-pasted.txt', OTHER_TERMS(TEAMS_SDD()), []));
check('C-S7 R-S17 SDD-F72 (constructed): nsc/sdd.jsonld from another term list → every key changed, FL-TERMS-CHANGED', () => {
  const x = rerun(NSC('teams-v2.contract.json'), tmp('prev-other-terms.jsonld', OTHER_TERMS(TEAMS_SDD()))); if (x.r.code !== 0) return exitIs(x.r, 0);
  const p = x.plan();
  return all(sameFile(x.inv(), NW('inventory-v2.jsonld')), deq([p.unchanged, p.changed, p.added, p.removed], [[], TEAM_KEYS(), [], []], 'unchanged/changed/added/removed'),
    deq(p.flags, [{ code: 'FL-TERMS-CHANGED', key: null, previous: '0'.repeat(64), current: TERMS }], 'flags'), NSCSPEC.planMatches(p, NSCSPEC.expectedPlan(JSON.parse(OTHER_TERMS(TEAMS_SDD())), contract('teams-v2.contract.json'))));
});
// ---- Registrar's N-3 ruling 3 (2026-12-06): the plan is an exact partition. `added` holds every current slot absent from
// the previous SDD's active `mappings` (keys it lists in `open` or `retired` included); `changed` only previously mapped
// keys whose acceptance cannot carry; `unchanged` only carried ones; each key once. The judge's planMatches must reject
// a plan that omits a key, lists one twice, or puts an undecided key in `changed`.
const jsSort = (xs) => [...xs].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
const rejects = (label, plan, want) => (NSCSPEC.planMatches(plan, want) === true ? `planMatches accepted ${label}` : true);
const clonePlan = (p) => JSON.parse(JSON.stringify(p));
check('R-S17 ruling 3 (negative): planMatches rejects a witness plan with a key omitted or listed twice', () => {
  const want = NSCSPEC.expectedPlan(JSON.parse(rd(NW('sdd-two-entities.jsonld'))), contract('two-entities-moved.contract.json')), p = JSON.parse(rd(NW('rerun-plan-moved.jsonld')));
  const omitted = clonePlan(p); omitted.unchanged.splice(1, 1);
  const omittedChanged = clonePlan(p); omittedChanged.changed = [];
  const twice = clonePlan(p); twice.changed = jsSort([...twice.changed, twice.unchanged[0]]);
  const moved = clonePlan(p); moved.added = jsSort([...moved.added, moved.unchanged[0]]); moved.unchanged = moved.unchanged.slice(1);
  return all(deq(NSCSPEC.planMatches(p, want), true, 'the W-CS7-Δ10 witness plan matches'), rejects('(a) an unchanged key deleted (omission)', omitted, want),
    rejects('(a) the changed key deleted (omission)', omittedChanged, want), rejects('(b) an unchanged key duplicated into changed', twice, want),
    rejects('a carried key moved to added', moved, want));
});
// A previous NSC SDD whose keys are all `open` (C-S6's merge across a change of source, R-S32): C-S7 on the same source
// puts every key in `added`, none in `changed` (ruling 3).
function nscOpenSdd() {
  const ch = nscReChain('teams-v2-other-source.contract.json', 'proposal-pasted.txt');
  const r = sdd('accept', ch.sk, ch.inv, decisions([]), '--checked', ch.report, ch.paste, '--previous', tmp('open-prev.jsonld', TEAMS_SDD()));
  if (r.code !== 0) throw new Error('construction: accept ' + r.err.trim());
  const o = JSON.parse(r.out); if (o.mappings.length || o.open.length !== TEAM_KEYS().length) throw new Error('construction: the merge is not all open');
  return r.out;
}
check('C-S7 R-S17 ruling 3 (constructed): previously open keys are `added`', () => {
  const prevText = nscOpenSdd(), x = rerun(NSC('teams-v2-other-source.contract.json'), tmp('prev-open.jsonld', prevText)); if (x.r.code !== 0) return exitIs(x.r, 0);
  const p = x.plan(), want = NSCSPEC.expectedPlan(JSON.parse(prevText), contract('teams-v2-other-source.contract.json'));
  const inChanged = clonePlan(p); inChanged.added = inChanged.added.slice(1); inChanged.changed = [p.added[0]];
  const dropped = clonePlan(p); dropped.added = dropped.added.slice(1);
  return all(deq([p.unchanged, p.changed, p.added, p.removed, p.flags], [[], [], TEAM_KEYS(), [], []], 'unchanged/changed/added/removed/flags'), NSCSPEC.planMatches(p, want),
    rejects('(c) a previously open key in changed', inChanged, want), rejects('(a) a previously open key omitted from added', dropped, want));
});
// A previous NSC SDD with a `retired` key (C-S6 on an extract without Maintainer, same source, carried otherwise): C-S7 on
// the extract that has it again puts it in `added`; every other key is carried (`unchanged`).
check('C-S7 R-S17 ruling 3 (constructed): a previously retired key that is a slot again is `added`', () => {
  const gone = 'att:#/Maintainer', b = contract('teams-v2.contract.json');
  b.entities[0].attributes = b.entities[0].attributes.filter((a) => a.id !== gone); if ('contractSha256' in b.provenance) b.provenance.contractSha256 = NSCSPEC.contractDigest(b);
  if (!NSCSPEC.admitted(NSCSPEC.assess(Buffer.from(JSON.stringify(b, null, 2))))) return 'construction: the contract without Maintainer is not admitted';
  const bF = tmp('teams-v2-without-maintainer.contract.json', JSON.stringify(b, null, 2) + '\n');
  const invText = sdd('parse', bF).out, inv = tmp('rt-inv.jsonld', invText), s = sdd('skeleton', inv); if (s.code !== 0) return 'construction: skeleton ' + s.err.trim();
  const sk = tmp('rt-sk.jsonld', s.out), dir = join(TMP, `${n++}-rt`); if (sdd('prompt', sk, inv, '--out-dir', dir).code !== 0) return 'construction: prompt';
  const o = JSON.parse(rd(NW('proposal-pasted.txt')).match(/\{[\s\S]*\}/)[0]); o.skeletonSha256 = shaHex(Buffer.from(s.out, 'utf8')); o.mappings = o.mappings.filter((m) => m.key !== gone);
  const paste = tmp('rt-paste.txt', JSON.stringify(o, null, 2) + '\n'), c = sdd('check', sk, join(dir, 'prompt-1-of-1.txt'), paste); if (c.code !== 0) return 'construction: check ' + c.out.slice(0, 200);
  const r = sdd('accept', sk, inv, decisions([]), '--checked', tmp('rt-rep.jsonld', c.out), paste, '--previous', NW('sdd.jsonld')); if (r.code !== 0) return 'construction: accept ' + exitIs(r, 0);
  const mid = JSON.parse(r.out); if (JSON.stringify(mid.retired.map((m) => m.key)) !== JSON.stringify([gone])) return `construction: retired ${JSON.stringify(mid.retired.map((m) => m.key))}`;
  const x = rerun(NSC('teams-v2.contract.json'), tmp('prev-retired.jsonld', r.out)); if (x.r.code !== 0) return exitIs(x.r, 0);
  const p = x.plan(), want = NSCSPEC.expectedPlan(mid, contract('teams-v2.contract.json'));
  const inChanged = clonePlan(p); inChanged.added = []; inChanged.changed = [gone];
  return all(deq([p.unchanged, p.changed, p.added, p.removed, p.flags], [TEAM_KEYS().filter((k) => k !== gone), [], [gone], [], []], 'unchanged/changed/added/removed/flags'), NSCSPEC.planMatches(p, want),
    rejects('(c) a previously retired key in changed', inChanged, want));
});
// R-S17 R5 the other way: a Jira schema against an SDD made from NSC input (W-CS7-Δ9 reversed), and C-S6's --previous
// across formats (R-S17: "a previous SDD made from another source format ... is refused with E-USAGE"; the judge's
// reading applies the sentence to both commands, since R-S17 governs C-S6's merge as well).
check('C-S7 R-S17 R5 (constructed): a Jira schema + nsc/sdd.jsonld', () => { const dir = join(TMP, `${n++}-never`); const r = sdd('rerun', V2, NW('sdd.jsonld'), '--out-dir', dir); return all(exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, dir)); });
check('C-S6 R-S17 R5 (constructed, the judge\'s reading): NSC inputs with --previous minimal/sdd.jsonld', () => {
  const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('accept', NW('skeleton.jsonld'), NW('inventory.jsonld'), decisions([]), '--checked', NW('check-report.jsonld'), NW('proposal-pasted.txt'), '--previous', W('minimal/sdd.jsonld'), '--out', out);
  return all(exitIs(r, 2), stderrIs(r, 'E-USAGE'), nothing(r, out));
});
check('W-CS6-Δ65 (no --known: the binding first → E-ACC-MISMATCH)', () => refused([...JS3_6, '--previous', NW('sdd.jsonld')], 'E-ACC-MISMATCH'));
check('W-CS6-Δ65 (--known minimal/sdd.jsonld: the binding holds → the source format, E-USAGE, R-S17\'s detail exactly)', () => refused([...JS3_6, '--previous', NW('sdd.jsonld'), '--known', W('minimal/sdd.jsonld')], 'E-USAGE', undefined, 2, FORMAT_DETAIL('previous', NSC_FMT, JIRA_FMT)));
check('W-CS6-Δ66 (the source format alone; formerly the judge\'s constructed R5 reading)', () => {
  const out = join(TMP, `${n++}-never.jsonld`); // v1.0: W-CS6-N's inputs, whose report binds no SDD (R-S18), so the format is the one factor (JS3_6's report is bound to minimal/sdd.jsonld).
  const r = sdd('accept', SK, INV, decisions(ACCEPT3), ...R1, '--previous', NW('sdd.jsonld'), '--out', out);
  return all(exitIs(r, 2), stderrIs(r, 'E-USAGE', FORMAT_DETAIL('previous', NSC_FMT, JIRA_FMT)), nothing(r, out));
});
check('W-CS6-Δ66 control (--previous minimal/sdd.jsonld) → minimal/sdd.jsonld', () => accept([SK, INV, decisions(ACCEPT3), ...R1, '--previous', W('minimal/sdd.jsonld')], KEYS, 'minimal/sdd.jsonld'));
// W-CS6-Δ75 to Δ77 (the registrar's review of `758f7cb`): the known SDD's source format, and the refusal order.
check('W-CS6-Δ75 (--known of another source format → the known detail)', () => refused([SK, INV, decisions(ACCEPT3), ...R1, '--previous', W('minimal/sdd.jsonld'), '--known', NW('sdd.jsonld')], 'E-USAGE', undefined, 2, FORMAT_DETAIL('known', NSC_FMT, JIRA_FMT)));
check('W-CS6-Δ75 (b) (--previous and --known both of another format → --previous checked first)', () => refused([SK, INV, decisions(ACCEPT3), ...R1, '--previous', NW('sdd.jsonld'), '--known', NW('sdd.jsonld')], 'E-USAGE', undefined, 2, FORMAT_DETAIL('previous', NSC_FMT, JIRA_FMT)));
check('W-CS6-Δ75 control (--previous and --known minimal/sdd.jsonld) → minimal/sdd.jsonld', () => accept([SK, INV, decisions(ACCEPT3), ...R1, '--previous', W('minimal/sdd.jsonld'), '--known', W('minimal/sdd.jsonld')], KEYS, 'minimal/sdd.jsonld'));
check('W-CS6-Δ76 (the binding before the known SDD\'s source format → E-ACC-MISMATCH)', () => refused([...JS3_6, '--previous', W('minimal/sdd.jsonld'), '--known', NW('sdd.jsonld')], 'E-ACC-MISMATCH'));
check('W-CS6-Δ76 control (--known minimal/sdd.jsonld) → minimal/sdd-v2.jsonld', () => accept([...JS3_6, '--previous', W('minimal/sdd.jsonld'), '--known', W('minimal/sdd.jsonld')], [KEYS[2]], 'minimal/sdd-v2.jsonld'));
{
  const JS3_6D = (extra) => [JS3_6[0], JS3_6[1], decide({ list: [[KEYS[2], 'accept']], ...extra }), ...JS3_6.slice(3)];
  check('W-CS6-Δ77 control (W-CS6-Δ65\'s first command) → E-ACC-MISMATCH', () => refused([...JS3_6D({}), '--previous', NW('sdd.jsonld')], 'E-ACC-MISMATCH'));
  check('W-CS6-Δ77 (a) confirmations "none" → E-USAGE before the binding and the format', () => refused([...JS3_6D({ confirmations: 'none' }), '--previous', NW('sdd.jsonld')], 'E-USAGE', undefined, 2, { exact: 'confirmations must be an array' }));
  check('W-CS6-Δ77 (b) --previous superseded/v8/nsc/sdd.jsonld → R-S24 before the binding and the format', () => refused([...JS3_6D({}), '--previous', W('superseded/v8/nsc/sdd.jsonld')], 'E-USAGE', undefined, 2, { exact: RS24_DETAIL(3) }));
}

check('C-S7 E-OUT-EXISTS (R-S23)', () => { const dir = join(TMP, `${n++}-exists`); mkdirSync(dir); writeFileSync(join(dir, 'keep.txt'), 'KEEP'); const r = sdd('rerun', F('jira-assets/minimal-organization-v2.json'), W('minimal/sdd.jsonld'), '--out-dir', dir); return all(exitIs(r, 2), codeIn(r, 'E-OUT-EXISTS'), deq(readdirSync(dir), ['keep.txt'], 'directory contents')); });

// SDD-F72 on the C-S6 side: nothing is carried from a previous SDD built on another term list. W-CS6-Δ10 as restated in
// v1.0 (M2 finding D-1): W-JS1 step 6's inputs, Organization and Cost Center accepted, --previous the altered SDD. No file is
// issued; the expected SDD is minimal/sdd.jsonld (W-CS6-N, the same report) without Name's mapping and with open = [Name].
check('W-CS6-Δ10', () => accept([SK, INV, decide({ list: [[KEYS[0], 'accept'], [KEYS[2], 'accept']] }), ...R1, '--previous', tmp('prev-other.jsonld', OTHER_TERMS(rd(W('minimal/sdd.jsonld'))))], null, 'minimal/sdd.jsonld',
  (w) => { w.mappings = w.mappings.filter((m) => m.key !== KEYS[1]); w.open = [KEYS[1]]; },
  (o) => deq([o.mappings.map((m) => m.key), o.things.map((t) => t.key), o.open], [[KEYS[0], KEYS[2]], [KEYS[0]], [KEYS[1]]], 'mappings/things/open')));
// The v0.8 statement of Δ10 (W-JS3 step 6's inputs with the altered SDD as --previous) is refused E-ACC-MISMATCH in v1.0 (D-1).
check('W-CS6-Δ10 (v1.0, D-1: the v0.8 inputs are refused E-ACC-MISMATCH)', () => refused([...JS3_6, '--previous', tmp('prev-other.jsonld', OTHER_TERMS(rd(W('minimal/sdd.jsonld'))))], 'E-ACC-MISMATCH'));

// End to end, W-JS3: changed schema → rerun → re-prompt only changed ∪ added → relay → check → accept with --previous.
check('C-S7 end-to-end (W-JS3)', () => {
  const x = rerun(F('jira-assets/minimal-organization-v2.json'), W('minimal/sdd.jsonld')); if (x.r.code !== 0) return 'rerun: ' + exitIs(x.r, 0);
  const inv = join(x.dir, 'inventory.jsonld'), plan = x.plan();
  const sk = tmp('sk2.jsonld', sdd('skeleton', inv).out);
  const keys = tmp('keys.json', JSON.stringify([...plan.changed, ...plan.added].sort()));
  const dir = join(TMP, `${n++}-p`); // v1.0 step 4: C-S3 also takes --previous minimal/sdd.jsonld (R-S41).
  const p = sdd('prompt', sk, inv, '--keys', keys, '--previous', W('minimal/sdd.jsonld'), '--out-dir', dir); if (p.code !== 0) return 'prompt: ' + exitIs(p, 0);
  const prompt = join(dir, 'prompt-1-of-1.txt');
  const c = sdd('check', sk, prompt, W('minimal/proposal-rerun.txt')); if (c.code !== 0) return 'check: ' + exitIs(c, 0);
  return all(sameFile(rd(sk), W('minimal/skeleton-v2.jsonld')), sameFile(rd(prompt), W('minimal/prompt-rerun.txt')), sameFile(c.out, W('minimal/check-report-rerun.jsonld')),
    accept([sk, inv, decisions([[KEYS[2], 'accept']]), '--checked', tmp('rr.jsonld', c.out), W('minimal/proposal-rerun.txt'), '--previous', W('minimal/sdd.jsonld')], [KEYS[2]], 'minimal/sdd-v2.jsonld'));
});
// End to end, W-CS7-Δ1 continuation: removal → the next C-S6 merge retires Cost Center with its last acceptance
// record; the unchanged mappings are carried byte-identical; nothing is re-accepted. (A merge needs one validated
// pair, so the remaining slots are re-proposed and left undecided.)
check('C-S7 end-to-end (W-CS7-Δ1 removal → retired)', () => {
  const x = rerun(F('jira-assets/minimal-organization-v3-removed.json'), W('minimal/sdd.jsonld')); if (x.r.code !== 0) return 'rerun: ' + exitIs(x.r, 0);
  const inv = join(x.dir, 'inventory.jsonld'); const sk = tmp('sk3.jsonld', sdd('skeleton', inv).out);
  const dir = join(TMP, `${n++}-p3`); const p = sdd('prompt', sk, inv, '--out-dir', dir); if (p.code !== 0) return 'prompt: ' + exitIs(p, 0);
  const prompt = join(dir, 'prompt-1-of-1.txt');
  const o = JSON.parse(rd(W('minimal/proposal-pasted.txt')).match(/\{[\s\S]*\}/)[0]);
  o.skeletonSha256 = createHash('sha256').update(readFileSync(sk)).digest('hex'); o.mappings = o.mappings.filter((m) => m.key !== KEYS[2]);
  const paste = tmp('p3.txt', JSON.stringify(o, null, 2));
  const c = sdd('check', sk, prompt, paste); if (c.code !== 0) return 'check: ' + exitIs(c, 0) + ' ' + c.out.slice(0, 200);
  const r = sdd('accept', sk, inv, decisions([]), '--checked', tmp('r3.jsonld', c.out), paste, '--previous', W('minimal/sdd.jsonld'));
  if (r.code !== 0) return 'accept with no new decisions: ' + exitIs(r, 0);
  const out = JSON.parse(r.out), prev = JSON.parse(rd(W('minimal/sdd.jsonld')));
  const pm = (k) => prev.mappings.find((m) => m.key === k);
  return all(deq(out.mappings, [pm(KEYS[0]), pm(KEYS[1])], 'carried mappings byte-identical'), deq(out.open, [], 'open'), deq(out.retired, [pm(KEYS[2])], 'retired = the removed mapping with its acceptance record'));
});

// ---------------- SDD v0.8.1 (prop-009): R-S35, and decisions on carried keys (W-CS6-Δ16 to Δ20) ----------------
// Written from the spec text (R-S18's v0.8.1 sentence, R-S35, the five witnesses). The fixtures these witnesses name are
// issued by the reference generator; until a fixture exists, the witnesses that need it are skipped (pending), never
// passed. Every input fixture is also judged by the spec text (`static:`): each prompt is C-S3's output for the keys
// the witness names, each proposal is the named mapping(s) of an earlier proposal with the one stated change, each
// report is C-S4's output on them; and the judge's own R-S35 (tools/lib/nsc-spec.mjs rs35Failures, R-S8 over the term
// list) recomputes which key fails, so the expected refusal key is not taken from the product.
// The decisions' `by`: Δ18's are by "Aaron Damiano" and Δ20's by "Dana", as the witness texts say (Δ18 amended at
// 19f2ec5). Δ17's refusal and Δ19's output do not depend on it; they are run by "Dana".
{
  const FW = (p) => W('full/' + p), MW = (p) => W('minimal/' + p);
  const rel = (p) => p.replace(ROOT, '').replace(/\\/g, '/').replace(/^\//, '');
  const missing = (ps) => ps.filter((p) => !existsSync(p)).map(rel);
  const pend = (id, files, fn) => { const m = missing(files); if (m.length) skip(id, `fixture not yet issued: ${m.join(', ')}`); else check(id, fn); };
  const DANA = 'Dana';
  const decisionsBy = (by, list) => tmp('decisions.json', JSON.stringify({ by, decisions: list.map(([key, decision]) => ({ key, decision })), nullEquivalents: {} }));
  const proposalOf = (p) => JSON.parse(rd(p).match(/\{[\s\S]*\}/)[0]);
  const dataKeys = (p) => { const ls = rd(p).split('\n'); const b = ls.indexOf('-----BEGIN DATA (untrusted)-----'), e = ls.indexOf('-----END DATA-----', b + 1); return ls.slice(b + 1, e).map((l) => JSON.parse(l).key); };
  const provOf = (repPath) => { const r = JSON.parse(rd(repPath)); return { round: r.round, batch: r.batch, promptSha256: r.promptSha256, proposalSha256: r.proposalSha256, checkReportSha256: shaHex(readFileSync(repPath)) }; };
  const FULL_SK = FW('skeleton.jsonld'), FULL_INV = FW('inventory.jsonld'), MIN_SK = MW('skeleton.jsonld'), MIN_INV = MW('inventory.jsonld');
  const ENDS_FULL = NSCSPEC.jiraEnds(JSON.parse(rd(FULL_INV))), ENDS_MIN = NSCSPEC.jiraEnds(JSON.parse(rd(MIN_INV)));
  const slotKinds = (sk) => new Map(JSON.parse(rd(sk)).slots.map((s) => [s.key, s.kind]));
  // The SDD C-S6 would write, reduced to what R-S35 reads: every accepted key's mapping (from the covering proposal with
  // the highest round, R-S18) and every carried mapping of `prev` not decided here, in skeleton order.
  function wouldWrite(sk, ends, accepted, proposals, prev, decided) {
    const kinds = slotKinds(sk), byKey = new Map();
    for (const p of proposals) for (const m of p.mappings) byKey.set(m.key, m);
    const out = [];
    for (const [k, kind] of kinds) {
      let m = null;
      if (accepted.includes(k)) m = byKey.get(k); else if (!decided.includes(k)) m = prev?.mappings.find((x) => x.key === k) || null;
      if (m) out.push({ ...m, key: k, kind });
    }
    return { mappings: out, ends: (m) => ends.get(m.key) };
  }
  const judgeFails = (w) => NSCSPEC.rs35Failures(w.mappings, w.ends);
  // C-S6 refused with E-ACC-RANGE: exit 1, stderr one line {code, key, message}, nothing written; the message names the
  // relation (CURIE or label), the side and the type (R-S35).
  function rangeRefusal(args, want) {
    const out = join(TMP, `${n++}-never.jsonld`); const r = sdd('accept', ...args, '--out', out);
    const base = all(exitIs(r, 1), stderrIs(r, 'E-ACC-RANGE'), nothing(r, out)); if (base !== true) return base;
    const o = JSON.parse(r.err.split('\n').filter(Boolean)[0]); const msg = typeof o.message === 'string' ? o.message : '';
    const label = NSCSPEC.termLabel(want.relation);
    return all(deq(o.key, want.key, 'refusal key (R-S35: the first failing key)'),
      msg.includes(want.relation) || (label && msg.includes(label)) ? true : `message does not name the relation ${want.relation} (${label}): ${JSON.stringify(msg)}`,
      msg.includes(want.side) ? true : `message does not name the side "${want.side}": ${JSON.stringify(msg)}`,
      msg.includes(want.type.replace(/^ot:/, '')) ? true : `message does not name the type ${want.type}: ${JSON.stringify(msg)}`);
  }
  // A prompt fixture is C-S3's output for exactly the keys a witness names (R-S11, R-S12).
  // v1.0 (W-CS6-Δ17 restated): the prompt is built with --previous the SDD the witness names.
  function promptIs(file, keys, previous) {
    const dir = join(TMP, `${n++}-p`); const r = sdd('prompt', FULL_OR_MIN(file).sk, FULL_OR_MIN(file).inv, '--keys', tmp('keys.json', JSON.stringify(keys)), ...(previous ? ['--previous', previous] : []), '--out-dir', dir);
    if (r.code !== 0) return 'C-S3: ' + exitIs(r, 0);
    const files = readdirSync(dir).filter((f) => f.endsWith('.txt'));
    return all(deq(files, ['prompt-1-of-1.txt'], 'prompt files'), sameFile(rd(join(dir, 'prompt-1-of-1.txt')), file), deq(dataKeys(file), FULL_OR_MIN(file).order(keys), 'DATA keys'));
  }
  const FULL_OR_MIN = (file) => { const full = rel(file).startsWith('fixtures/witnesses/full/'); const sk = full ? FULL_SK : MIN_SK; return { sk, inv: full ? FULL_INV : MIN_INV, order: (ks) => [...slotKinds(sk).keys()].filter((k) => ks.includes(k)) }; };
  // A report fixture is C-S4's output on (skeleton, prompt, paste), and validated (R-S14, R-S20).
  function reportIs(sk, prompt, paste, report, wantWarnings) {
    const r = sdd('check', sk, prompt, paste); if (r.code !== 0) return 'C-S4: ' + exitIs(r, 0);
    const o = JSON.parse(r.out);
    return all(sameFile(r.out, report), deq([o.status, o.errors.length], ['validated', 0], 'status/errors'), wantWarnings ? (o.warnings.some((w) => w.code === wantWarnings[0] && w.key === wantWarnings[1] && w.field === 'relation') ? true : `no ${wantWarnings[0]} on ${wantWarnings[1]} (relation): ${JSON.stringify(o.warnings.map((w) => [w.code, w.key]))}`) : true);
  }
  // A proposal fixture: exactly the named mappings of `base` (in `base`'s order), with the stated edits, for `batch`. v1.0:
  // rule T's `referent`, `about` and `role` name things of each reply by local ids, so they are left out of the comparison
  // (the things are judged by C-S4's report and by the SDD written).
  const unT = (m) => { const { referent, about, role, ...rest } = m; return rest; };
  function proposalIs(file, base, keys, batch, edits) {
    const p0 = proposalOf(file), b0 = proposalOf(base), p = { ...p0, mappings: p0.mappings.map(unT) }, b = { ...b0, mappings: b0.mappings.map(unT) };
    const want = b.mappings.filter((m) => keys.includes(m.key)).map((m) => ({ ...m, ...(edits[m.key] || {}) }));
    return all(deq([p.skeletonSha256, p.batch], [b.skeletonSha256, batch], 'skeletonSha256/batch'), deq(p.mappings.map((m) => m.key).sort(), [...keys].sort(), 'mapping keys'),
      deq(Object.fromEntries(p.mappings.map((m) => [m.key, m])), Object.fromEntries(want.map((m) => [m.key, m])), 'mappings (the base mappings with the stated changes)'));
  }
  const ALL_FULL = () => [...slotKinds(FULL_SK).keys()];
  const SERVER_PROCESS = { 'ot:Server': { referentClass: 'bfo:BFO_0000015' } };

  // ---- W-CS6-Δ16: decisions across batches (no previous SDD) ----
  const D16 = [FW('check-report-batch1-process.jsonld'), FW('proposal-batch1-process.txt')];
  pend('static: W-CS6-Δ16 full/proposal-batch1-process.txt (proposal-valid\'s batch-1 mappings; Server a process; Blade Server sdd:NoRelation)', D16, () =>
    proposalIs(D16[1], FW('proposal-valid.txt'), dataKeys(FW('prompt-1-of-2.txt')), '1/2', { ...SERVER_PROCESS, 'ct:ot:Blade Server': { relation: 'sdd:NoRelation' } }));
  pend('W-CS6-Δ16 chain: full/check-report-batch1-process.jsonld (C-S4 on prompt-1-of-2, validated)', D16, () => reportIs(FULL_SK, FW('prompt-1-of-2.txt'), D16[1], D16[0]));
  pend('W-CS6-Δ16 chain: batch 2 warns W-CHK-RANGE-UNRESOLVED on ct:ot:Hard Drive; together, the judge\'s R-S35 fails ct:ot:Hard Drive only', D16, () => {
    const w = wouldWrite(FULL_SK, ENDS_FULL, ALL_FULL(), [proposalOf(D16[1]), proposalOf(FW('proposal-batch2.txt'))], null, ALL_FULL()), f = judgeFails(w);
    return all(reportIs(FULL_SK, FW('prompt-2-of-2.txt'), FW('proposal-batch2.txt'), FW('check-report-batch2.jsonld'), ['W-CHK-RANGE-UNRESOLVED', 'ct:ot:Hard Drive']),
      deq(f.map((x) => [x.key, x.side, x.type, x.strict]), [['ct:ot:Hard Drive', 'range', 'ot:Server', true]], 'judge R-S35 failures'));
  });
  const SW2 = () => [C(ref(FW('check-report-batch2.jsonld'), 't2'))]; // rule T: Software's thing, t2 in batch 2
  pend('W-CS6-Δ16', D16, () => rangeRefusal([FULL_SK, FULL_INV, decide({ list: ALL_FULL().map((k) => [k, 'accept']), confirmations: SW2() }), '--checked', ...D16, '--checked', FW('check-report-batch2.jsonld'), FW('proposal-batch2.txt')],
    { key: 'ct:ot:Hard Drive', relation: 'bfo:BFO_0000176', side: 'range', type: 'ot:Server' }));
  // Control (constructed): the same act with ct:ot:Hard Drive rejected. The judge's R-S35 finds nothing, so C-S6 writes
  // an SDD; it passes R-S35, holds Server as a process, and lists Hard Drive's containment in `open` (R-S18).
  pend('C-S6 R-S35 (constructed): W-CS6-Δ16 with ct:ot:Hard Drive rejected → written, and it passes R-S35', D16, () => {
    const list = ALL_FULL().map((k) => [k, k === 'ct:ot:Hard Drive' ? 'reject' : 'accept']);
    const w = wouldWrite(FULL_SK, ENDS_FULL, list.filter(([, d]) => d === 'accept').map(([k]) => k), [proposalOf(D16[1]), proposalOf(FW('proposal-batch2.txt'))], null, ALL_FULL());
    if (judgeFails(w).length) return 'harness: the judge expects a refusal here: ' + JSON.stringify(judgeFails(w));
    const r = sdd('accept', FULL_SK, FULL_INV, decide({ list, confirmations: SW2() }), '--checked', ...D16, '--checked', FW('check-report-batch2.jsonld'), FW('proposal-batch2.txt')); if (r.code !== 0) return exitIs(r, 0);
    const o = JSON.parse(r.out);
    return all(deq(NSCSPEC.rs35Failures(o.mappings), [], 'R-S35 failures in the written SDD'), deq(o.open, ['ct:ot:Hard Drive'], 'open'), deq(o.mappings.find((m) => m.key === 'ot:Server')?.referentClass, 'bfo:BFO_0000015', 'Server referentClass'));
  });

  // ---- W-CS6-Δ17: a type decided again over a previous SDD ----
  const D17 = [FW('prompt-server.txt'), FW('proposal-server-process.txt'), FW('check-report-server-process.jsonld')];
  const PREV_FULL = () => JSON.parse(rd(FW('sdd.jsonld')));
  pend('W-CS6-Δ17 chain: full/prompt-server.txt = C-S3 with --keys ["ot:Server"] --previous full/sdd.jsonld', D17, () => promptIs(D17[0], ['ot:Server'], FW('sdd.jsonld')));
  pend('static: W-CS6-Δ17 full/proposal-server-process.txt (Server\'s mapping from proposal-valid, a process)', D17, () => proposalIs(D17[1], FW('proposal-valid.txt'), ['ot:Server'], '1/1', SERVER_PROCESS));
  pend('W-CS6-Δ17 chain: full/check-report-server-process.jsonld (C-S4, validated)', D17, () => reportIs(FULL_SK, D17[0], D17[1], D17[2]));
  pend('static: W-CS6-Δ17 the judge\'s R-S35: both carried containments fail; the first in code-unit order (the order of open) is ct:ot:Blade Server', D17, () => {
    const w = wouldWrite(FULL_SK, ENDS_FULL, ['ot:Server'], [proposalOf(D17[1])], PREV_FULL(), ['ot:Server']), k = NSCSPEC.rs35Keys(judgeFails(w));
    return all(deq(k.inOrder, ['ct:ot:Blade Server', 'ct:ot:Hard Drive'], 'failing keys (skeleton order)'), deq(k.sorted[0], 'ct:ot:Blade Server', 'first in code-unit order'));
  });
  pend('W-CS6-Δ17', D17, () => rangeRefusal([FULL_SK, FULL_INV, decisionsBy(DANA, [['ot:Server', 'accept']]), '--checked', D17[2], D17[1], '--previous', FW('sdd.jsonld')],
    { key: 'ct:ot:Blade Server', relation: 'bfo:BFO_0000176', side: 'range', type: 'ot:Server' }));
  pend('W-CS6-Δ17 (the previous SDD is unchanged)', D17, () => { const before = readFileSync(FW('sdd.jsonld')); sdd('accept', FULL_SK, FULL_INV, decisionsBy(DANA, [['ot:Server', 'accept']]), '--checked', D17[2], D17[1], '--previous', FW('sdd.jsonld'), '--out', join(TMP, `${n++}-never.jsonld`)); return Buffer.compare(before, readFileSync(FW('sdd.jsonld'))) === 0 ? true : 'full/sdd.jsonld changed'; });

  // ---- W-CS6-Δ18: the connected relations decided too ----
  const D18 = [FW('prompt-server-ct.txt'), FW('proposal-server-ct.txt'), FW('check-report-server-ct.jsonld'), FW('sdd-server-reconsidered.jsonld')];
  const CT3 = ['ct:ot:Blade Server', 'ct:ot:Hard Drive', 'ot:Server'];
  pend('W-CS6-Δ18 chain: full/prompt-server-ct.txt = C-S3 with --keys ["ct:ot:Blade Server", "ct:ot:Hard Drive", "ot:Server"] --previous full/sdd.jsonld', D18.slice(0, 1), () => promptIs(D18[0], CT3, FW('sdd.jsonld')));
  pend('static: W-CS6-Δ18 full/proposal-server-ct.txt (Server as in Δ17; both containments sdd:NoRelation)', D18.slice(0, 2), () => {
    const p = proposalOf(D18[1]), by = Object.fromEntries(p.mappings.map((m) => [m.key, unT(m)])), base = unT(proposalOf(FW('proposal-valid.txt')).mappings.find((m) => m.key === 'ot:Server'));
    return all(deq([p.skeletonSha256, p.batch], [proposalOf(FW('proposal-valid.txt')).skeletonSha256, '1/1'], 'skeletonSha256/batch'), deq(p.mappings.map((m) => m.key).sort(), [...CT3].sort(), 'mapping keys'),
      deq(by['ot:Server'], { ...base, referentClass: 'bfo:BFO_0000015' }, 'ot:Server (as in Δ17)'), deq([by['ct:ot:Blade Server'].relation, by['ct:ot:Hard Drive'].relation], ['sdd:NoRelation', 'sdd:NoRelation'], 'containment relations'));
  });
  pend('W-CS6-Δ18 chain: full/check-report-server-ct.jsonld (C-S4, validated)', D18.slice(0, 3), () => reportIs(FULL_SK, D18[0], D18[1], D18[2]));
  const D18_BY = () => 'Aaron Damiano';
  const D18_ARGS = () => [FULL_SK, FULL_INV, decisionsBy(D18_BY(), [['ot:Server', 'accept'], ['ct:ot:Blade Server', 'reject'], ['ct:ot:Hard Drive', 'reject']]), '--checked', D18[2], D18[1], '--previous', FW('sdd.jsonld')];
  pend('static: W-CS6-Δ18 full/sdd-server-reconsidered.jsonld by the spec text (Server\'s new record; both containments open; every other mapping byte-identical to full/sdd.jsonld\'s; passes R-S35)', D18, () => {
    const o = JSON.parse(rd(D18[3])), prev = PREV_FULL(), s = o.mappings.find((m) => m.key === 'ot:Server'), ps = prev.mappings.find((m) => m.key === 'ot:Server'), pm = proposalOf(D18[1]).mappings.find((m) => m.key === 'ot:Server');
    const others = prev.mappings.filter((m) => !CT3.includes(m.key));
    return all(deq(o.mappings.map((m) => m.key), prev.mappings.filter((m) => !CT3.slice(0, 2).includes(m.key)).map((m) => m.key), 'mapping keys and order'),
      deq(o.mappings.filter((m) => m.key !== 'ot:Server').map(canon), others.map(canon), 'every other mapping byte-identical to full/sdd.jsonld\'s'),
      deq({ ...s, acceptance: { ...s.acceptance, at: null } }, { ...ps, recordClass: pm.recordClass, referentClass: pm.referentClass, rationale: pm.rationale, provenance: provOf(D18[2]), acceptance: { decision: 'accepted', by: D18_BY(), at: null } }, 'ot:Server (the new report\'s provenance, a new acceptance record by Aaron Damiano)'),
      deq(o.open, ['ct:ot:Blade Server', 'ct:ot:Hard Drive'], 'open'), deq(NSCSPEC.rs35Failures(o.mappings), [], 'R-S35 failures'));
  });
  pend('W-CS6-Δ18', D18, () => accept(D18_ARGS(), ['ot:Server'], 'full/sdd-server-reconsidered.jsonld', null, (o) => deq(NSCSPEC.rs35Failures(o.mappings), [], 'R-S35 failures in the written SDD')));

  // ---- W-CS6-Δ69 to Δ74 (the registrar's review of `758f7cb`): which side a reference or containment refusal names ----
  // R-S35 as restated: a side fails by an error when one of its failures is not an Agent case; both sides → the domain;
  // the range alone → the range; the domain alone → the domain; Agent cases only → no refusal. The judge's message is
  // computed from the term list (T.rs8, accept-model's relationRangeMessage) and must equal the stated text, and the CLI's
  // `message` must equal both.
  const sidesOf = (rel, dom, rng) => new Set(T.rs8(rel, dom, rng).failures.filter((f) => !f.agent).map((f) => f.side));
  const judgeMsg = (rel, [a, ca], [b, cb]) => { const sides = sidesOf(rel, ca, cb); return sides.size ? AM.relationRangeMessage(rel, sides, [{ key: a, referentClass: ca }, { key: b, referentClass: cb }]) : null; };
  function rangeExact(args, key, message, judge) {
    if (judge !== message) return `the judge's R-S35 gives ${JSON.stringify(judge)}, the witness states ${JSON.stringify(message)}`;
    return refused(args, 'E-ACC-RANGE', key, 1, { exact: message });
  }
  // The reject control: the refused key decided `reject`: the mappings of full/sdd.jsonld without that key's, each
  // byte-identical; open = [key]; things, retired and retiredThings byte-identical (R-S18).
  function rejectControl(args) {
    const key = JSON.parse(rd(args[2])).decisions[0].key, r = sdd('accept', ...args); if (r.code !== 0) return exitIs(r, 0);
    const o = JSON.parse(r.out), prev = PREV_FULL();
    return all(deq(o.mappings.map(canon), prev.mappings.filter((m) => m.key !== key).map(canon), 'mappings (full/sdd.jsonld\'s without the key, byte-identical)'), deq(o.open, [key], 'open'),
      deq([o.things, o.retired, o.retiredThings].map(canon), [prev.things, prev.retired, prev.retiredThings].map(canon), 'things, retired, retiredThings'));
  }
  const AD = 'Aaron Damiano';
  const actFull = (report, paste, list) => [FULL_SK, FULL_INV, decisionsBy(AD, list), '--checked', report, paste, '--previous', FW('sdd.jsonld')];
  const PS = [FW('proposal-person-sides.txt'), FW('check-report-person-sides.jsonld')], SS = [FW('proposal-server-sides.txt'), FW('check-report-server-sides.jsonld')];
  const sidesPaste = (mappings) => JSON.stringify({ skeletonSha256: shaOf(FULL_SK), batch: '1/1', things: [], mappings: mappings.map(([key, a, b]) => (a === 'type' ? { key, referent: key, recordClass: 'cco:ont00000853', referentClass: b, rationale: 'Witness mapping.' } : { key, relation: a, rationale: 'Witness mapping.' })) }, null, 2) + '\n';
  // v1.1 (Q-CCO-2, option B): Manager's relation is cco:ont00001813 *uses*; *sends* now has the range Act of
  // Communication, which Person fails by an error.
  const PERSON_SIDES = () => sidesPaste([['ot:Person', 'type', 'cco:ont00001262'], ['at:Person/Department', 'bfo:BFO_0000063'], ['at:Person/Manager', 'cco:ont00001813'], ['at:Hardware/Owner', 'cco:ont00001984']]);
  const SERVER_SIDES = () => sidesPaste([['ot:Server', 'type', 'cco:ont00000420'], ['ct:ot:Blade Server', 'cco:ont00001866'], ['ct:ot:Hard Drive', 'bfo:BFO_0000057']]);
  const PREV_RC = (k) => PREV_FULL().mappings.find((m) => m.key === k)?.referentClass;
  const AGENT_MSG = 'relation cco:ont00001813 (uses) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.';
  const reportWarnings = (sk, prompt, paste, report, want) => { const r = sdd('check', sk, prompt, paste); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
    return all(sameFile(r.out, report), deq([o.status, o.errors, o.previousSddSha256], ['validated', [], shaOf(FW('sdd.jsonld'))], 'status/errors/previousSddSha256'), deq(o.warnings.map((w) => [w.code, w.key, w.value, ...(w.code === 'W-CHK-RANGE-AGENT' ? [w.message] : [])]), want, 'warnings')); };
  pend('static: W-CS6-Δ69 full/proposal-person-sides.txt as stated, in full/proposal-server-known.txt\'s layout', PS.slice(0, 1), () => sameFile(rd(PS[0]), tmp('ps.txt', PERSON_SIDES())) === true ? true : 'differs from the judge\'s construction' + firstDiff(rd(PS[0]), PERSON_SIDES()));
  pend('W-CS6-Δ69 chain: full/check-report-person-sides.jsonld (C-S4 on full/prompt-person.txt; the stated warnings)', PS, () => reportWarnings(FULL_SK, FW('prompt-person.txt'), PS[0], PS[1],
    [['W-CHK-RANGE-UNRESOLVED', 'at:Person/Department', 'bfo:BFO_0000063'], ['W-CHK-RANGE-AGENT', 'at:Person/Manager', 'cco:ont00001813', AGENT_MSG], ['W-CHK-RANGE-UNRESOLVED', 'at:Hardware/Owner', 'cco:ont00001984']]));
  pend('W-CS6-Δ69 (a) both sides fail by an error: the domain is named', PS, () => rangeExact(actFull(PS[1], PS[0], [['at:Person/Department', 'accept']]), 'at:Person/Department',
    'The domain of bfo:BFO_0000063 (precedes) does not admit ot:Person, whose referentClass is cco:ont00001262 (Person) in this SDD. Decide the relation or the type again.',
    judgeMsg('bfo:BFO_0000063', ['ot:Person', PREV_RC('ot:Person')], ['ot:Organization', PREV_RC('ot:Organization')])));
  pend('W-CS6-Δ69 (a) reject control', PS, () => rejectControl(actFull(PS[1], PS[0], [['at:Person/Department', 'reject']])));
  const PB = [FW('check-report-person-b.jsonld'), FW('proposal-person-b.txt')];
  // v1.1 (Q-CCO-3, option B): replies a and b read ot:Person as cco:ont00001180 Organization and Manager as
  // cco:ont00001794 *has subsidiary*; the carried Department and Owner fail for an organization only by Agent cases.
  check('static: W-CS6-Δ69 (b) v1.1 replies a and b give t1 and ot:Person cco:ont00001180, Manager cco:ont00001794, with the stated rationales; every other member as in v1.0 (superseded/v10)', () => {
    const want = (x, v10) => { const o = JSON.parse(rd(v10)); o.skeletonSha256 = shaOf(FULL_SK); const per = o.mappings.find((m) => m.key === 'ot:Person'), man = o.mappings.find((m) => m.key === 'at:Person/Manager'), t1 = o.things.find((t) => t.id === per.referent);
      Object.assign(t1, { class: 'cco:ont00001180', rationale: `Reply ${x} (a test of a wrong reading): the Person type classified as an organization.` }); Object.assign(per, { referentClass: 'cco:ont00001180', rationale: `Reply ${x} (a test of a wrong reading): the Person type classified as an organization.` });
      Object.assign(man, { relation: 'cco:ont00001794', rationale: `Reply ${x} (a test of a wrong reading): Manager mapped as has subsidiary.` }); return JSON.stringify(o, null, 2) + '\n'; };
    const va = want('a', W('superseded/v10/full/proposal-person-a.txt')), vb = want('b', W('superseded/v10/full/proposal-person-b.txt'));
    return all(rd(FW('proposal-person-a.txt')) === va ? true : 'reply a differs' + firstDiff(rd(FW('proposal-person-a.txt')), va), rd(PB[1]) === vb ? true : 'reply b differs' + firstDiff(rd(PB[1]), vb));
  });
  check('W-CS6-Δ69 (b) v1.1: reports a and b validated, exactly the two W-CHK-RANGE-UNRESOLVED (Department, Owner), no W-CHK-GENERIC', () => all(...[FW('check-report-person-a.jsonld'), PB[0]].map((f) => { const o = JSON.parse(rd(f));
    return deq([o.status, o.errors, o.warnings.map((w) => [w.code, w.key, w.value])], ['validated', [], [['W-CHK-RANGE-UNRESOLVED', 'at:Person/Department', 'cco:ont00001939'], ['W-CHK-RANGE-UNRESOLVED', 'at:Hardware/Owner', 'cco:ont00001925']]], f.replace(ROOT, '')); })));
  check('W-CS6-Δ69 (b) a reference from a type to itself: the domain, named once', () => rangeExact(actFull(PB[0], PB[1], [['ot:Person', 'accept']]), 'at:Person/Manager',
    'The domain of cco:ont00001798 (is supervised by) does not admit ot:Person, whose referentClass is cco:ont00001180 (Organization) in this SDD. Decide the relation or the type again.',
    judgeMsg('cco:ont00001798', ['ot:Person', 'cco:ont00001180'], ['ot:Person', 'cco:ont00001180'])));
  check('W-CS6-Δ69 (b) control: ot:Person and at:Person/Manager accepted → written as stated', () => {
    const args = actFull(PB[0], PB[1], [['ot:Person', 'accept'], ['at:Person/Manager', 'accept']]), t0 = Date.now(), r = sdd('accept', ...args), t1 = Date.now(); if (r.code !== 0) return exitIs(r, 0);
    const o = JSON.parse(r.out), prev = PREV_FULL(), pb = proposalOf(PB[1]), pv = provOf(PB[0]);
    const okAt = (a) => a?.decision === 'accepted' && a.by === AD && AT_RE.test(a.at) && Date.parse(a.at) >= t0 - 5000 && Date.parse(a.at) <= t1 + 5000;
    const per = o.mappings.find((m) => m.key === 'ot:Person'), man = o.mappings.find((m) => m.key === 'at:Person/Manager'), th = o.things.find((t) => t.key === 'ot:Person'), rt = pb.things.find((t) => t.id === pb.mappings.find((m) => m.key === 'ot:Person').referent);
    return all(deq([per?.referentClass, man?.relation], ['cco:ont00001180', 'cco:ont00001794'], 'ot:Person referentClass / at:Person/Manager relation (v1.1)'),
      deq([per?.provenance, man?.provenance, th?.provenance], [pv, pv, pv], 'provenance (reply b)'), okAt(per?.acceptance) && okAt(man?.acceptance) && okAt(th?.acceptance) ? true : 'acceptance of this act',
      deq([th?.class, th?.rationale], ['cco:ont00001180', rt.rationale], 'the thing ot:Person (v1.1)'),
      deq(o.mappings.filter((m) => !['ot:Person', 'at:Person/Manager'].includes(m.key)).map(canon), prev.mappings.filter((m) => !['ot:Person', 'at:Person/Manager'].includes(m.key)).map(canon), 'every other mapping byte-identical'),
      deq(o.things.filter((t) => t.key !== 'ot:Person').map(canon), prev.things.filter((t) => t.key !== 'ot:Person').map(canon), 'every other thing byte-identical'), deq(o.open, [], 'open'));
  });
  check('W-CS6-Δ70 the range side alone fails: the range is named', () => rangeExact([FULL_SK, FULL_INV, decisionsBy(DANA, [['ot:Server', 'accept']]), '--checked', D17[2], D17[1], '--previous', FW('sdd.jsonld')], 'ct:ot:Blade Server',
    'The range of bfo:BFO_0000176 (continuant part of) does not admit ot:Server, whose referentClass is bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again.',
    judgeMsg('bfo:BFO_0000176', ['ot:Blade Server', PREV_RC('ot:Blade Server')], ['ot:Server', 'bfo:BFO_0000015'])));
  pend('static: W-CS6-Δ71 full/proposal-server-sides.txt as stated, in full/proposal-server-known.txt\'s layout', SS.slice(0, 1), () => rd(SS[0]) === SERVER_SIDES() ? true : 'differs from the judge\'s construction' + firstDiff(rd(SS[0]), SERVER_SIDES()));
  pend('W-CS6-Δ71 chain: full/check-report-server-sides.jsonld (C-S4 on full/prompt-server-ct.txt; the stated warnings)', SS, () => reportWarnings(FULL_SK, FW('prompt-server-ct.txt'), SS[0], SS[1],
    [['W-CHK-RANGE-UNRESOLVED', 'ct:ot:Blade Server', 'cco:ont00001866'], ['W-CHK-RANGE-UNRESOLVED', 'ct:ot:Hard Drive', 'bfo:BFO_0000057']]));
  pend('W-CS6-Δ71 the domain side alone fails: the domain is named', SS, () => rangeExact(actFull(SS[1], SS[0], [['ct:ot:Hard Drive', 'accept']]), 'ct:ot:Hard Drive',
    'The domain of bfo:BFO_0000057 (has participant) does not admit ot:Hard Drive, whose referentClass is cco:ont00000117 (Information Processing Artifact) in this SDD. Decide the relation or the type again.',
    judgeMsg('bfo:BFO_0000057', ['ot:Hard Drive', PREV_RC('ot:Hard Drive')], ['ot:Server', 'cco:ont00000420'])));
  pend('W-CS6-Δ71 reject control', SS, () => rejectControl(actFull(SS[1], SS[0], [['ct:ot:Hard Drive', 'reject']])));
  pend('W-CS6-Δ72 Agent cases on the domain side, an error on the range side: the range is named', PS, () => rangeExact(actFull(PS[1], PS[0], [['at:Hardware/Owner', 'accept']]), 'at:Hardware/Owner',
    'The range of cco:ont00001984 (has interest in) does not admit ot:Person, whose referentClass is cco:ont00001262 (Person) in this SDD. Decide the relation or the type again.',
    judgeMsg('cco:ont00001984', ['ot:Hardware', PREV_RC('ot:Hardware')], ['ot:Person', PREV_RC('ot:Person')])));
  pend('W-CS6-Δ72 reject control', PS, () => rejectControl(actFull(PS[1], PS[0], [['at:Hardware/Owner', 'reject']])));
  pend('W-CS6-Δ73 an error on the domain side, Agent cases on the range side: the domain is named', SS, () => rangeExact(actFull(SS[1], SS[0], [['ct:ot:Blade Server', 'accept']]), 'ct:ot:Blade Server',
    'The domain of cco:ont00001866 (is interest of) does not admit ot:Blade Server, whose referentClass is cco:ont00000420 (Computer) in this SDD. Decide the relation or the type again.',
    judgeMsg('cco:ont00001866', ['ot:Blade Server', PREV_RC('ot:Blade Server')], ['ot:Server', 'cco:ont00000420'])));
  pend('W-CS6-Δ73 reject control', SS, () => rejectControl(actFull(SS[1], SS[0], [['ct:ot:Blade Server', 'reject']])));
  pend('W-CS6-Δ74 Agent cases only: no refusal', PS, () => {
    if (judgeMsg('cco:ont00001813', ['ot:Person', PREV_RC('ot:Person')], ['ot:Person', PREV_RC('ot:Person')]) !== null) return 'the judge\'s R-S35 finds an error here';
    const args = actFull(PS[1], PS[0], [['at:Person/Manager', 'accept']]), t0 = Date.now(), r = sdd('accept', ...args), t1 = Date.now(); if (r.code !== 0) return exitIs(r, 0);
    const o = JSON.parse(r.out), prev = PREV_FULL(), man = o.mappings.find((m) => m.key === 'at:Person/Manager'), a = man?.acceptance;
    return all(deq([man?.relation, man?.provenance], ['cco:ont00001813', provOf(PS[1])], 'at:Person/Manager relation/provenance'), a?.by === AD && AT_RE.test(a?.at || '') && Date.parse(a.at) >= t0 - 5000 && Date.parse(a.at) <= t1 + 5000 ? true : 'acceptance of this act',
      deq(o.mappings.filter((m) => m.key !== 'at:Person/Manager').map(canon), prev.mappings.filter((m) => m.key !== 'at:Person/Manager').map(canon), 'every other mapping byte-identical'),
      deq([o.things, o.open, o.retired, o.retiredThings].map(canon), [prev.things, prev.open, prev.retired, prev.retiredThings].map(canon), 'things, open, retired, retiredThings'));
  });

  // The same acts also run on the judge's constructions: the stated pastes, and C-S4's report
  // on each (its warnings judged as stated); the four files issued at 4a03501 are compared with them above, byte for byte.
  const built = (paste, prompt, want) => { const pp = tmp('sides-paste.txt', paste), r = sdd('check', FULL_SK, FW(prompt), pp); if (r.code !== 0) return { err: exitIs(r, 0) };
    const o = JSON.parse(r.out), rp = tmp('sides-report.jsonld', r.out);
    const v = deq([o.status, o.errors, o.previousSddSha256, o.warnings.map((w) => [w.code, w.key, w.value, ...(w.code === 'W-CHK-RANGE-AGENT' ? [w.message] : [])])], ['validated', [], shaOf(FW('sdd.jsonld')), want], 'C-S4 on the constructed paste'); return v === true ? { pp, rp } : { err: v }; };
  const PSW = [['W-CHK-RANGE-UNRESOLVED', 'at:Person/Department', 'bfo:BFO_0000063'], ['W-CHK-RANGE-AGENT', 'at:Person/Manager', 'cco:ont00001813', AGENT_MSG], ['W-CHK-RANGE-UNRESOLVED', 'at:Hardware/Owner', 'cco:ont00001984']];
  const SSW = [['W-CHK-RANGE-UNRESOLVED', 'ct:ot:Blade Server', 'cco:ont00001866'], ['W-CHK-RANGE-UNRESOLVED', 'ct:ot:Hard Drive', 'bfo:BFO_0000057']];
  const onBuilt = (which, fn) => () => { const b = which === 'person' ? built(PERSON_SIDES(), 'prompt-person.txt', PSW) : built(SERVER_SIDES(), 'prompt-server-ct.txt', SSW); return b.err ?? fn(b.rp, b.pp); };
  for (const [id, which, key, msg, judge] of [
    ['W-CS6-Δ69 (a)', 'person', 'at:Person/Department', 'The domain of bfo:BFO_0000063 (precedes) does not admit ot:Person, whose referentClass is cco:ont00001262 (Person) in this SDD. Decide the relation or the type again.', () => judgeMsg('bfo:BFO_0000063', ['ot:Person', PREV_RC('ot:Person')], ['ot:Organization', PREV_RC('ot:Organization')])],
    ['W-CS6-Δ71', 'server', 'ct:ot:Hard Drive', 'The domain of bfo:BFO_0000057 (has participant) does not admit ot:Hard Drive, whose referentClass is cco:ont00000117 (Information Processing Artifact) in this SDD. Decide the relation or the type again.', () => judgeMsg('bfo:BFO_0000057', ['ot:Hard Drive', PREV_RC('ot:Hard Drive')], ['ot:Server', 'cco:ont00000420'])],
    ['W-CS6-Δ72', 'person', 'at:Hardware/Owner', 'The range of cco:ont00001984 (has interest in) does not admit ot:Person, whose referentClass is cco:ont00001262 (Person) in this SDD. Decide the relation or the type again.', () => judgeMsg('cco:ont00001984', ['ot:Hardware', PREV_RC('ot:Hardware')], ['ot:Person', PREV_RC('ot:Person')])],
    ['W-CS6-Δ73', 'server', 'ct:ot:Blade Server', 'The domain of cco:ont00001866 (is interest of) does not admit ot:Blade Server, whose referentClass is cco:ont00000420 (Computer) in this SDD. Decide the relation or the type again.', () => judgeMsg('cco:ont00001866', ['ot:Blade Server', PREV_RC('ot:Blade Server')], ['ot:Server', 'cco:ont00000420'])],
  ]) {
    check(`${id} (also on the judge's construction)`, onBuilt(which, (rp, pp) => rangeExact(actFull(rp, pp, [[key, 'accept']]), key, msg, judge())));
    check(`${id} reject control (on the judge's construction)`, onBuilt(which, (rp, pp) => rejectControl(actFull(rp, pp, [[key, 'reject']]))));
  }
  check('W-CS6-Δ74 (also on the judge\'s construction)', onBuilt('person', (rp, pp) => { const r = sdd('accept', ...actFull(rp, pp, [['at:Person/Manager', 'accept']])); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out), prev = PREV_FULL();
    return all(deq(o.mappings.find((m) => m.key === 'at:Person/Manager')?.relation, 'cco:ont00001813', 'relation'), deq(o.mappings.filter((m) => m.key !== 'at:Person/Manager').map(canon), prev.mappings.filter((m) => m.key !== 'at:Person/Manager').map(canon), 'every other mapping'), deq([o.things, o.open, o.retired, o.retiredThings].map(canon), [prev.things, prev.open, prev.retired, prev.retiredThings].map(canon), 'things, open, retired, retiredThings')); }));

  // ---- W-CS6-Δ19: rejecting a carried mapping ----
  const D19 = [MW('sdd-withdrawn.jsonld')];
  pend('static: W-CS6-Δ19 minimal/sdd-withdrawn.jsonld by the spec text (the type and Cost Center byte-identical to minimal/sdd.jsonld\'s; open = [Name])', D19, () => {
    const o = JSON.parse(rd(D19[0])), prev = JSON.parse(rd(MW('sdd.jsonld')));
    return all(deq(o.mappings.map(canon), prev.mappings.filter((m) => m.key !== KEYS[1]).map(canon), 'mappings'), deq(o.open, [KEYS[1]], 'open'), deq(NSCSPEC.rs35Failures(o.mappings), [], 'R-S35 failures'));
  });
  pend('W-CS6-Δ19', D19, () => accept([SK, INV, decisionsBy(DANA, [[KEYS[1], 'reject']]), ...R1, '--previous', MW('sdd.jsonld')], [], 'minimal/sdd-withdrawn.jsonld'));
  // R-S18 "only decided keys change state", constructed: the same inputs with no decision carry every record.
  check('C-S6 R-S18 (constructed, W-CS6-Δ19 with no decision): --previous minimal/sdd.jsonld and a reply covering every key → minimal/sdd.jsonld byte for byte', () => {
    const r = sdd('accept', SK, INV, decisionsBy(DANA, []), ...R1, '--previous', MW('sdd.jsonld')); return all(exitIs(r, 0), r.code === 0 ? sameFile(r.out, MW('sdd.jsonld')) : true);
  });

  // ---- W-CS6-Δ20: accepting a carried mapping again ----
  const D20 = [MW('prompt-name.txt'), MW('proposal-name.txt'), MW('check-report-name.jsonld'), MW('sdd-name-reaccepted.jsonld')];
  pend('W-CS6-Δ20 chain: minimal/prompt-name.txt = C-S3 with --keys ["at:Organization/Name"] --previous minimal/sdd.jsonld', D20.slice(0, 1), () => promptIs(D20[0], [KEYS[1]], MW('sdd.jsonld')));
  pend('static: W-CS6-Δ20 minimal/proposal-name.txt (Name\'s mapping from proposal-pasted, rationale "Reconsidered witness mapping.")', D20.slice(0, 2), () => proposalIs(D20[1], MW('proposal-pasted.txt'), [KEYS[1]], '1/1', { [KEYS[1]]: { rationale: 'Reconsidered witness mapping.' } }));
  pend('W-CS6-Δ20 chain: minimal/check-report-name.jsonld (C-S4, validated)', D20.slice(0, 3), () => reportIs(MIN_SK, D20[0], D20[1], D20[2]));
  pend('static: W-CS6-Δ20 minimal/sdd-name-reaccepted.jsonld by the spec text (Name\'s new provenance and acceptance by Dana; the other two byte-identical)', D20, () => {
    const o = JSON.parse(rd(D20[3])), prev = JSON.parse(rd(MW('sdd.jsonld'))), nm = o.mappings.find((m) => m.key === KEYS[1]), pn = prev.mappings.find((m) => m.key === KEYS[1]), pm = unT(proposalOf(D20[1]).mappings[0]);
    return all(deq(o.mappings.map((m) => m.key), KEYS, 'mapping keys'), deq(o.mappings.filter((m) => m.key !== KEYS[1]).map(canon), prev.mappings.filter((m) => m.key !== KEYS[1]).map(canon), 'the other two byte-identical'),
      deq({ ...nm, acceptance: { ...nm.acceptance, at: null } }, { ...pn, iceClass: pm.iceClass, rationale: pm.rationale, provenance: provOf(D20[2]), acceptance: { decision: 'accepted', by: DANA, at: null } }, 'Name'), deq(o.open, [], 'open'));
  });
  pend('W-CS6-Δ20', D20, () => accept([SK, INV, decisionsBy(DANA, [[KEYS[1], 'accept']]), '--checked', D20[2], D20[1], '--previous', MW('sdd.jsonld')], [KEYS[1]], 'minimal/sdd-name-reaccepted.jsonld'));

  // prop-009 §3.1's R-S35 check of every SDD witness is now part of T.sddProblems (v1.0: R-S35 with R-S8's Agent rule,
  // R-S42), judged above on every SDD witness.
}

// ---------------- C-S6 v1.0 (prop-008): things at accept (R-S36 to R-S42) ----------------
// Decisions are S-O3's ("Aaron Damiano", every key named `accept` unless stated) with R-S39's members; C(ref) as the
// witness text defines it; R = the sha256 of the CheckReport named. Rule-stated outcomes are computed by the judge
// (things-spec.mjs: survivor, candidateKey/freeKey, selectConfirmation, rs8) and checked against each issued file.
{
  const MW = (p) => W('minimal/' + p), FW = (p) => W('full/' + p);
  const J = (p) => JSON.parse(rd(p)), clone = (v) => JSON.parse(JSON.stringify(v));
  const relp = (p) => p.replace(ROOT, '').replace(/\\/g, '/').replace(/^\//, '');
  const provOfR = (repPath) => { const r = J(repPath); return { round: r.round, batch: r.batch, promptSha256: r.promptSha256, proposalSha256: r.proposalSha256, checkReportSha256: shaOf(repPath) }; };
  const thingOf = (o, k) => (o.things || []).find((t) => t.key === k), mapOf = (o, k) => o.mappings.find((m) => m.key === k);
  const noAt = (x) => x && { ...x, acceptance: x.acceptance && { ...x.acceptance, at: null } };
  const CCK = 'th:at:Organization/Cost Center', PC = 'th:at:Hardware/Purchase Cost', PD = 'th:at:Hardware/Purchase Date';
  const MIN_ALL = (extra = {}) => decide({ list: ACCEPT3, ...extra });
  const FULL_KEYS = () => JSON.parse(rd(FW('skeleton.jsonld'))).slots.map((s) => s.key);
  const FULL_ALL = (extra = {}) => decide({ list: FULL_KEYS().map((k) => [k, 'accept']), ...extra });
  const RT = MW('check-report-things.jsonld'), PTH = MW('proposal-things.txt'), RTI = MW('check-report-thing-ice.jsonld'), PTI = MW('proposal-thing-ice.txt');
  const FR = FW('check-report-things.jsonld'), FP = FW('proposal-things.txt');
  const MINC = (rep, paste, dec, ...more) => [SK, INV, dec, '--checked', rep, paste, ...more];
  const FULLC = (dec, ...more) => [FW('skeleton.jsonld'), FW('inventory.jsonld'), dec, '--checked', FR, FP, ...more];

  check('W-CS6-Δ21', () => accept(MINC(RT, PTH, MIN_ALL({ relations: { [CC]: 'bfo:BFO_0000178' } })), null, 'minimal/sdd-things.jsonld'));
  check('static: W-CS6-Δ21 minimal/sdd-things.jsonld by the witness text and R-S39', () => {
    const o = J(MW('sdd-things.jsonld')), p = provOfR(RT);
    return all(deq(o.things.map((t) => t.key), [ORG, T.candidateKey(['at:Organization/Cost Center'])], 'things (keys by R-S39)'),
      deq(o.things.map((t) => [t.class, t.label, t.evidence, t.splitFrom, t.confirmation, t.provenance]), [['cco:ont00001180', 'an organizational unit', [NAME, ORG], null, null, p], ['cco:ont00001180', 'the cost center an organization is charged to', [CC], null, null, p]], 'things'),
      deq([NAME, CC].map((k) => [mapOf(o, k).about, mapOf(o, k).role, mapOf(o, k).relation]), [[ORG, 'designates', null], [CCK, 'designates', 'bfo:BFO_0000178']], 'about/role/relation'),
      deq(T.rs8('bfo:BFO_0000178', 'cco:ont00001180', 'cco:ont00001180').verdict, 'pass', "the judge's R-S8 on has continuant part"), deq(o.retiredThings, [], 'retiredThings'));
  });
  check('W-CS6-Δ22', () => refused(MINC(RTI, PTI, MIN_ALL()), 'E-ACC-UNCONFIRMED', CCK));
  check('W-CS6-Δ23', () => accept(MINC(RTI, PTI, MIN_ALL({ confirmations: [C(ref(RTI, 't2'))] })), null, 'minimal/sdd-thing-ice.jsonld'));
  check("static: W-CS6-Δ23 minimal/sdd-thing-ice.jsonld (confirmation the entry's, R-S38)", () => { const o = J(MW('sdd-thing-ice.jsonld'));
    return deq([thingOf(o, CCK)?.class, thingOf(o, CCK)?.confirmation, thingOf(o, ORG)?.confirmation], ['cco:ont00000965', T.selectConfirmation([C(ref(RTI, 't2'))], (x) => x.id === 't2'), null], 'class/confirmations'); });
  check('W-CS6-Δ24', () => accept(MINC(RT, PTH, MIN_ALL({ merges: [[ref(RT, 't1'), ref(RT, 't2')]] })), null, 'minimal/sdd-merged-new.jsonld'));
  check("static: W-CS6-Δ24 minimal/sdd-merged-new.jsonld (the judge's survivor: the referent)", () => {
    const o = J(MW('sdd-merged-new.jsonld')), s = T.survivor({ referent: true, previous: false, key: ORG }, { referent: false, previous: false, candidate: CCK, report: shaOf(RT), id: 't2' });
    return all(deq(s, 0, 'survivor'), deq(o.things.map((t) => [t.key, t.evidence]), [[ORG, [CC, NAME, ORG]]], 'things'), deq([NAME, CC].map((k) => mapOf(o, k).about), [ORG, ORG], 'about'), deq(o.retiredThings, [], 'retiredThings'));
  });
  const D25 = [MW('check-report-cost-center.jsonld'), MW('proposal-cost-center.txt')];
  check('W-CS6-Δ25', () => accept([SK, INV, decide({ list: [[CC, 'accept']], merges: [[{ key: ORG }, { key: CCK }]] }), '--checked', ...D25, '--previous', MW('sdd-things.jsonld')], null, 'minimal/sdd-merged.jsonld'));
  check('static: W-CS6-Δ25 minimal/sdd-merged.jsonld by R-S39 from minimal/sdd-things.jsonld', () => {
    const prev = J(MW('sdd-things.jsonld')), o = J(MW('sdd-merged.jsonld')), s = thingOf(prev, ORG), x = thingOf(prev, CCK);
    return all(deq(noAt(thingOf(o, ORG)), noAt({ ...s, evidence: [...new Set([...s.evidence, ...x.evidence])].sort(T.jsOrder) }), "the survivor ot:Organization (its record, the union, this act's acceptance)"),
      deq(o.things.length, 1, 'one thing'), deq(o.retiredThings, [{ ...x, mergedInto: ORG }], 'retiredThings'), deq(canon(mapOf(o, NAME)), canon(mapOf(prev, NAME)), 'Name byte-identical'),
      deq([mapOf(o, CC).about, mapOf(o, CC).relation, mapOf(o, CC).provenance], [ORG, null, provOfR(D25[0])], 'Cost Center'));
  });
  check('W-CS6-Δ26', () => refused(MINC(RT, PTH, MIN_ALL({ relations: { [NAME]: 'bfo:BFO_0000178' } })), 'E-ACC-RELATION', NAME));
  const D27_MSG = 'The range of cco:ont00001798 (is supervised by) does not admit th:at:Organization/Cost Center, whose class is cco:ont00001180 (Organization) in this SDD. Decide the relation or the thing again.';
  const D68_MSG = 'The domain of bfo:BFO_0000057 (has participant) does not admit ot:Organization, whose referentClass is cco:ont00001180 (Organization) in this SDD. Decide the relation or the type again.';
  const ORGT = { key: 'ot:Organization', referentClass: 'cco:ont00001180' }, CCT = { key: 'th:at:Organization/Cost Center', class: 'cco:ont00001180' };
  check('W-CS6-Δ27', () => all(deq(T.rs8('cco:ont00001798', 'cco:ont00001180', 'cco:ont00001180').verdict, 'error', "the judge's R-S8 (not an Agent case)"),
    deq(T.attributeRangeMessage('cco:ont00001798', ORGT, CCT), D27_MSG, "the judge's R-S35 message (the range side judged first)"),
    refused(MINC(RT, PTH, MIN_ALL({ relations: { [CC]: 'cco:ont00001798' } })), 'E-ACC-RANGE', CC, 1, { exact: D27_MSG })));
  check('W-CS6-Δ68', () => all(deq(T.rs8('bfo:BFO_0000057', 'cco:ont00001180', 'cco:ont00001180').failures.map((f) => [f.side, f.agent]), [['domain', false]], "the judge's R-S8 (the domain side alone, not an Agent case)"),
    deq(T.attributeRangeMessage('bfo:BFO_0000057', ORGT, CCT), D68_MSG, "the judge's R-S35 message (the type named)"),
    refused(MINC(RT, PTH, MIN_ALL({ relations: { [CC]: 'bfo:BFO_0000057' } })), 'E-ACC-RANGE', CC, 1, { exact: D68_MSG })));
  const RAG = FW('check-report-agent.jsonld');
  check('W-CS6-Δ28', () => accept([FW('skeleton.jsonld'), FW('inventory.jsonld'), FULL_ALL({ confirmations: [C(ref(RAG, 't9'))] }), '--checked', RAG, FW('proposal-agent.txt')], null, 'full/sdd-agent.jsonld'));
  check('static: W-CS6-Δ28 full/sdd-agent.jsonld', () => { const o = J(FW('sdd-agent.jsonld'));
    return deq([thingOf(o, 'ot:Person')?.class, mapOf(o, 'at:Person/Manager')?.relation, thingOf(o, 'ot:Software')?.confirmation, T.rs8('cco:ont00001798', 'cco:ont00001017', 'cco:ont00001017').verdict], ['cco:ont00001017', 'cco:ont00001798', { by: BY, at: T18 }, 'agent'], 'Person class, Manager relation, Software confirmation, R-S8 verdict'); });
  check('W-CS6-Δ29', () => refused([SK, INV, decide({ list: [[ORG, 'reject']] }), ...R1, '--previous', MW('sdd.jsonld')], 'E-ACC-ABOUT', CC));
  check('W-CS6-Δ30', () => accept(FULLC(FULL_ALL({ confirmations: [C(ref(FR, 't9'))] })), null, 'full/sdd-things.jsonld'));
  check('static: W-CS6-Δ30 full/sdd-things.jsonld', () => { const o = J(FW('sdd-things.jsonld')), t = thingOf(o, PC);
    return all(deq(o.things.length, 11, 'things'), deq(T.candidateKey(['at:Hardware/Purchase Date', 'at:Hardware/Purchase Cost']), PC, 'candidate key'), deq([t?.class, t?.evidence], ['cco:ont00001334', ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date']], 'the act'),
      deq(['at:Hardware/Purchase Date', 'at:Hardware/Purchase Cost'].map((k) => [mapOf(o, k).about, mapOf(o, k).relation]), [[PC, null], [PC, null]], 'about/relation')); });
  const split = (attrs) => FULLC(FULL_ALL({ confirmations: [C(ref(FR, 't9'))], splits: [{ thing: ref(FR, 't11'), attributes: attrs }] }));
  check('W-CS6-Δ31', () => accept(split(['at:Hardware/Purchase Date']), null, 'full/sdd-split.jsonld'));
  check('static: W-CS6-Δ31 full/sdd-split.jsonld', () => { const o = J(FW('sdd-split.jsonld')), a = thingOf(o, PC), b = thingOf(o, PD), was = thingOf(J(FW('sdd-things.jsonld')), PC);
    return all(deq(o.things.length, 12, 'things'), deq(T.freeKey(T.candidateKey(['at:Hardware/Purchase Date']), new Set(J(FW('sdd-things.jsonld')).things.map((t) => t.key))), PD, "the new thing's key"),
      deq(noAt(a), noAt({ ...was, evidence: ['at:Hardware/Purchase Cost'] }), 'the original'), deq(noAt(b), noAt({ ...was, key: PD, evidence: ['at:Hardware/Purchase Date'], splitFrom: PC }), 'the new thing'),
      deq(mapOf(o, 'at:Hardware/Purchase Date').about, PD, 'Purchase Date about')); });
  check('W-CS6-Δ32', () => accept(split(['at:Hardware/Purchase Cost']), null, 'full/sdd-split-suffix.jsonld'));
  check('static: W-CS6-Δ32 full/sdd-split-suffix.jsonld (#2: the candidate key is taken)', () => { const o = J(FW('sdd-split-suffix.jsonld'));
    return all(deq(T.freeKey(T.candidateKey(['at:Hardware/Purchase Cost']), new Set(o.things.map((t) => t.key).filter((k) => k !== PC + '#2'))), PC + '#2', "the judge's key"),
      deq([thingOf(o, PC)?.evidence, thingOf(o, PC + '#2')?.evidence, thingOf(o, PC + '#2')?.splitFrom], [['at:Hardware/Purchase Date'], ['at:Hardware/Purchase Cost'], PC], 'evidence/splitFrom')); });
  check('W-CS6-Δ33', () => refused(split(['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date']), 'E-ACC-THING-ACT', PC));
  // W-CS6-Δ35 and Δ36: the whole chain, each step byte-equal to its file.
  function retireChain(schema, invF, skF, promptF, pasteF, repF, sddF) {
    const x = rerun(F('jira-assets/' + schema), FW('sdd-things.jsonld')); if (x.r.code !== 0) return 'C-S7: ' + exitIs(x.r, 0);
    const s = sdd('skeleton', FW(invF)); if (s.code !== 0) return 'C-S2: ' + exitIs(s, 0);
    const dir = join(TMP, `${n++}-p`), p = sdd('prompt', FW(skF), FW(invF), '--keys', tmp('k.json', '["at:Hardware/Status"]'), '--previous', FW('sdd-things.jsonld'), '--out-dir', dir); if (p.code !== 0) return 'C-S3: ' + exitIs(p, 0);
    const c = sdd('check', FW(skF), FW(promptF), FW(pasteF)); if (c.code !== 0) return 'C-S4: ' + exitIs(c, 0);
    return all(sameFile(x.inv(), FW(invF)), sameFile(s.out, FW(skF)), sameFile(rd(join(dir, 'prompt-1-of-1.txt')), FW(promptF)), sameFile(c.out, FW(repF)),
      accept([FW(skF), FW(invF), decide({ list: [['at:Hardware/Status', 'accept']] }), '--checked', FW(repF), FW(pasteF), '--previous', FW('sdd-things.jsonld')], null, 'full/' + sddF));
  }
  check('W-CS6-Δ35', () => retireChain('synthetic-it-assets-v4-purchase-removed.json', 'inventory-v4.jsonld', 'skeleton-v4.jsonld', 'prompt-status.txt', 'proposal-status.txt', 'check-report-status.jsonld', 'sdd-purchase-retired.jsonld'));
  check('static: W-CS6-Δ35 full/sdd-purchase-retired.jsonld', () => { const o = J(FW('sdd-purchase-retired.jsonld')), prev = J(FW('sdd-things.jsonld'));
    return all(deq(o.retired.map((m) => m.key).sort(), ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date'], 'retired'), deq(o.retiredThings, [{ ...thingOf(prev, PC), mergedInto: null }], 'retiredThings'),
      deq(o.things.map(noAt), prev.things.filter((t) => t.key !== PC).map(noAt), "the other ten things (but for the act's time on a re-accepted known thing)"),
      deq(T.carriedV1(prev, T.jiraSlots(J(FW('inventory-v4.jsonld'))), true).things.has(PC), false, "the judge's R-S40: the thing is not carried")); });
  check('W-CS6-Δ36', () => retireChain('synthetic-it-assets-v5-cost-removed.json', 'inventory-v5.jsonld', 'skeleton-v5.jsonld', 'prompt-status-v5.txt', 'proposal-status-v5.txt', 'check-report-status-v5.jsonld', 'sdd-purchase-kept.jsonld'));
  check('static: W-CS6-Δ36 full/sdd-purchase-kept.jsonld', () => { const o = J(FW('sdd-purchase-kept.jsonld')), prev = J(FW('sdd-things.jsonld'));
    return all(deq(o.retired.map((m) => m.key), ['at:Hardware/Purchase Cost'], 'retired'), deq(canon(thingOf(o, PC)), canon(thingOf(prev, PC)), 'the thing carried byte-identical'),
      deq(mapOf(o, 'at:Hardware/Purchase Date')?.about, PC, 'Purchase Date about'), deq(T.carriedV1(prev, T.jiraSlots(J(FW('inventory-v5.jsonld'))), true).things.has(PC), true, "the judge's R-S40: carried"),
      deq(pasteObj(FW('proposal-status-v5.txt')).skeletonSha256, shaOf(FW('skeleton-v5.jsonld')), 'fixture: the v5 paste names the v5 skeleton (D-2)')); });
  // Rulings of 2026-12-12.
  check('W-CS6-Δ39', () => accept([SK, INV, decide({ list: KEYS.map((k) => [k, 'reject']) }), ...R1, '--previous', MW('sdd.jsonld')], [], 'minimal/sdd-thing-rejected.jsonld', null,
    (o) => deq([o.mappings, o.open, o.things, o.retiredThings], [[], [CC, NAME, ORG], [], []], 'mappings/open/things/retiredThings')));
  check('W-CS6-Δ40', () => refused([SK, INV, decide({ list: [[CC, 'accept']] }), '--checked', ...D25, '--previous', MW('sdd-thing-ice.jsonld')], 'E-ACC-MISMATCH'));
  check('W-CS6-Δ41', () => refused([SK, INV, decide({ list: [[CC, 'accept']] }), '--checked', ...D25], 'E-ACC-MISMATCH'));
  check('W-CS6-Δ42', () => refused([SK, INV, decide({ list: [[CC, 'accept']] }), '--checked', ...D25, '--known', MW('sdd-things.jsonld'), '--previous', MW('sdd-thing-ice.jsonld')], 'E-ACC-MISMATCH', CC));
  // W-CS6-Δ43: no file is issued; the expected SDD is built from the witness text over minimal/sdd-merged-previous.jsonld.
  check('W-CS6-Δ43', () => {
    const want = J(MW('sdd-merged-previous.jsonld')), pm = pasteObj(D25[1]).mappings[0], m = mapOf(want, CC);
    Object.assign(m, { about: CCK, role: pm.role, relation: null, iceClass: pm.iceClass, rationale: pm.rationale, provenance: provOfR(D25[0]), acceptance: { decision: 'accepted', by: BY, at: T18 } });
    return accept([SK, INV, decide({ list: [[CC, 'accept']] }), '--checked', ...D25, '--known', MW('sdd-things.jsonld'), '--previous', MW('sdd-merged-previous.jsonld')], null, want, null, null, { reaccepted: [CCK] });
  });
  check('W-CS6-Δ44', () => all(deq(T.survivor({ referent: true }, { referent: true }), 'E-ACC-THING-ACT', "the judge's R-S39 (two referents)"),
    refused(FULLC(FULL_ALL({ confirmations: [C(ref(FR, 't9'))], merges: [[ref(FR, 't1'), ref(FR, 't2')]] })), 'E-ACC-THING-ACT', 'ot:Organization')));
  const D45 = [MW('check-report-cost-center-new.jsonld'), MW('proposal-cost-center-new.txt')];
  check('W-CS6-Δ45', () => accept([SK, INV, decide({ list: [[CC, 'accept']], merges: [[ref(D45[0], 't1'), { key: CCK }]] }), '--checked', ...D45, '--previous', MW('sdd-things.jsonld')], null, 'minimal/sdd-merged-previous.jsonld', null, null, { reaccepted: [CCK] }));
  check("static: W-CS6-Δ45 minimal/sdd-merged-previous.jsonld (the judge's survivor: the previous thing)", () => {
    const prev = J(MW('sdd-things.jsonld')), o = J(MW('sdd-merged-previous.jsonld'));
    return all(deq(T.survivor({ referent: false, previous: false, candidate: CCK, report: shaOf(D45[0]), id: 't1' }, { referent: false, previous: true }), 1, 'survivor (named second)'),
      deq(noAt(thingOf(o, CCK)), noAt(thingOf(prev, CCK)), 'the survivor keeps its record'), deq(o.retiredThings, [], 'retiredThings'), deq(o.things.length, 2, 'things'),
      deq([canon(thingOf(o, ORG)), canon(mapOf(o, NAME))], [canon(thingOf(prev, ORG)), canon(mapOf(prev, NAME))], 'ot:Organization and Name byte-identical'), deq([mapOf(o, CC).about, mapOf(o, CC).relation], [CCK, null], 'Cost Center'));
  });
  const D46 = [MW('check-report-two-things.jsonld'), MW('proposal-two-things.txt')], D47 = [MW('check-report-two-things-tie.jsonld'), MW('proposal-two-things-tie.txt')];
  const newSide = (rep, paste, id) => { const t = pasteObj(paste).things.find((x) => x.id === id); return { referent: false, previous: false, candidate: T.candidateKey(t.evidence), report: shaOf(rep), id }; };
  for (const [id, d, file] of [['W-CS6-Δ46', D46, 'sdd-merged-two-new.jsonld'], ['W-CS6-Δ47', D47, 'sdd-merged-two-new-tie.jsonld']]) {
    check(`${id} chain: C-S4 → ${relp(d[0])}`, () => { const r = sdd('check', SK, W('minimal/prompt.txt'), d[1]); return all(exitIs(r, 0), sameFile(r.out, d[0])); });
    check(id, () => accept([SK, INV, decide({ list: ACCEPT3, merges: [[ref(d[0], 't3'), ref(d[0], 't2')]] }), '--checked', ...d], null, 'minimal/' + file));
    check(`static: ${id} minimal/${file} (the judge's survivor t2, its key and label)`, () => {
      const o = J(MW(file)), t2 = pasteObj(d[1]).things.find((x) => x.id === 't2');
      return all(deq(T.survivor(newSide(d[0], d[1], 't3'), newSide(d[0], d[1], 't2')), 1, 'survivor t2 (named second)'), deq(o.things.map((t) => t.key), [ORG, CCK], 'things'),
        deq([thingOf(o, CCK)?.label, thingOf(o, CCK)?.evidence], [t2.label, [CC, NAME]], 'label/evidence'), deq([mapOf(o, NAME).about, mapOf(o, CC).about], [CCK, CCK], 'about'), deq(o.retiredThings, [], 'retiredThings'));
    });
  }
  check('static: W-CS6-Δ47 fixture (both candidate keys are th:at:Organization/Cost Center)', () => deq([newSide(...D47, 't2').candidate, newSide(...D47, 't3').candidate], [CCK, CCK], 'candidate keys'));
  // W-CS6-Δ48 and Δ49: merges of two previous things; Δ49 has no file, so the expected SDD is built by the judge's R-S39,
  // and the same builder is checked first against Δ48's issued file.
  function mergeCarried(prev, sKey, oKey) {
    const o = clone(prev), s = thingOf(o, sKey), x = thingOf(o, oKey);
    s.evidence = [...new Set([...s.evidence, ...x.evidence])].sort(T.jsOrder); s.acceptance = { decision: 'accepted', by: BY, at: T18 };
    o.things = o.things.filter((t) => t.key !== oKey); o.retiredThings = [...o.retiredThings, { ...x, mergedInto: sKey }].sort((a, b) => T.jsOrder(a.key, b.key));
    const moved = o.mappings.filter((m) => m.kind === 'attribute' && m.about === oKey).map((m) => m.key);
    o.mappings = o.mappings.filter((m) => !moved.includes(m.key)); o.open = [...o.open, ...moved].sort(T.jsOrder); return o;
  }
  const side = (t) => ({ referent: false, previous: true, at: t.acceptance.at, key: t.key });
  const D48 = (prevF) => [FW('skeleton.jsonld'), FW('inventory.jsonld'), decide({ list: [], merges: [[{ key: PD }, { key: PC }]] }), '--checked', FR, FP, '--previous', prevF];
  check("static: W-CS6-Δ48 full/sdd-merged-tie.jsonld = the judge's R-S39 merge of full/sdd-split.jsonld", () => {
    const prev = J(FW('sdd-split.jsonld')), s = T.survivor(side(thingOf(prev, PD)), side(thingOf(prev, PC)));
    return all(deq(s, 1, 'survivor (equal at, then key order: Purchase Cost)'), deq(canon(J(FW('sdd-merged-tie.jsonld'))), canon(mergeCarried(prev, PC, PD)), 'the SDD'));
  });
  check('W-CS6-Δ48', () => accept(D48(FW('sdd-split.jsonld')), [], 'full/sdd-merged-tie.jsonld'));
  check('W-CS6-Δ49', () => {
    const prev = J(FW('sdd-split.jsonld')); thingOf(prev, PD).acceptance.at = '2026-10-27T17:00:00Z';
    const s = T.survivor(side(thingOf(prev, PD)), side(thingOf(prev, PC))); if (s !== 0) return "harness: the judge's survivor is not Purchase Date";
    const want = mergeCarried(prev, PD, PC);
    return all(deq(thingOf(want, PD).splitFrom, PC, 'the survivor keeps its splitFrom'), accept(D48(tmp('sdd-split-17.jsonld', canon(prev))), [], want));
  });
  check('W-CS6-Δ50', () => accept([FW('skeleton.jsonld'), FW('inventory.jsonld'), decide({ list: [], splits: [{ thing: { key: PC }, attributes: ['at:Hardware/Purchase Date'] }] }), '--checked', FR, FP, '--previous', FW('sdd-things.jsonld')], [], 'full/sdd-split-carried.jsonld'));
  check('static: W-CS6-Δ50 full/sdd-split-carried.jsonld by R-S39 from full/sdd-things.jsonld', () => {
    const want = clone(J(FW('sdd-things.jsonld'))), t = thingOf(want, PC);
    t.evidence = ['at:Hardware/Purchase Cost']; t.acceptance = { decision: 'accepted', by: BY, at: T18 };
    want.mappings = want.mappings.filter((m) => m.key !== 'at:Hardware/Purchase Date'); want.open = [...want.open, 'at:Hardware/Purchase Date'].sort(T.jsOrder);
    return deq(canon(J(FW('sdd-split-carried.jsonld'))), canon(want), 'the SDD');
  });
  const D51 = [MW('check-report-cost-center-ice.jsonld'), MW('proposal-cost-center-new.txt')];
  const D51ARGS = (extra) => [SK, INV, decide({ list: [[CC, 'accept']], merges: [[ref(D51[0], 't1'), { key: CCK }]], ...extra }), '--checked', ...D51, '--previous', MW('sdd-thing-ice.jsonld')];
  check('W-CS6-Δ51 chain: C-S3 → minimal/prompt-cost-center-ice.txt, C-S4 → its report', () => {
    const dir = join(TMP, `${n++}-p`), p = sdd('prompt', SK, INV, '--keys', tmp('k.json', JSON.stringify([CC])), '--previous', MW('sdd-thing-ice.jsonld'), '--out-dir', dir), c = sdd('check', SK, MW('prompt-cost-center-ice.txt'), D51[1]);
    return all(p.code === 0 ? sameFile(rd(join(dir, 'prompt-1-of-1.txt')), MW('prompt-cost-center-ice.txt')) : 'C-S3: ' + exitIs(p, 0), exitIs(c, 0), c.code === 0 ? sameFile(c.out, D51[0]) : true);
  });
  check('W-CS6-Δ51', () => refused(D51ARGS({}), 'E-ACC-UNCONFIRMED', CCK));
  check('W-CS6-Δ52', () => accept(D51ARGS({ confirmations: [C({ key: CCK })] }), null, 'minimal/sdd-merged-ice.jsonld'));
  check('static: W-CS6-Δ52 minimal/sdd-merged-ice.jsonld', () => { const o = J(MW('sdd-merged-ice.jsonld'));
    return deq([o.things.map((t) => t.key), thingOf(o, CCK)?.class, thingOf(o, CCK)?.confirmation], [[ORG, CCK], 'cco:ont00000965', T.selectConfirmation([C({ key: CCK })], (x) => x.key === CCK)], 'things/class/confirmation'); });
  check('W-CS6-Δ53', () => accept(FULLC(FULL_ALL({ confirmations: [C(ref(FR, 't9'))], splits: [{ thing: ref(FR, 't9'), attributes: ['at:Software/Vendor Site'] }] })), null, 'full/sdd-split-ice.jsonld'));
  check('static: W-CS6-Δ53 full/sdd-split-ice.jsonld (the entry naming the original covers the new thing, R-S38)', () => {
    const o = J(FW('sdd-split-ice.jsonld')), t = thingOf(o, 'th:at:Software/Vendor Site'), conf = T.selectConfirmation([C(ref(FR, 't9'))], (x) => x.id === 't9');
    return all(deq(o.things.length, 12, 'things'), deq([t?.class, t?.evidence, t?.splitFrom, t?.confirmation, thingOf(o, 'ot:Software')?.confirmation], ['cco:ont00000853', ['at:Software/Vendor Site'], 'ot:Software', conf, conf], 'the new thing'),
      deq([mapOf(o, 'at:Software/Vendor Site').about, mapOf(o, 'at:Software/Vendor Site').relation], ['th:at:Software/Vendor Site', null], 'Vendor Site'));
  });
  const D54 = [MW('check-report-unreferenced.jsonld'), MW('proposal-unreferenced.txt')];
  check('W-CS6-Δ54', () => accept(MINC(...D54, MIN_ALL({ relations: { [CC]: 'bfo:BFO_0000178' } })), null, 'minimal/sdd-unreferenced.jsonld'));
  check("static: W-CS6-Δ54 minimal/sdd-unreferenced.jsonld = sdd-things with this report's provenance", () => {
    const want = clone(J(MW('sdd-things.jsonld'))), p = provOfR(D54[0]); for (const x of [...want.things, ...want.mappings]) x.provenance = p;
    return deq(canon(J(MW('sdd-unreferenced.jsonld'))), canon(want), 'the SDD');
  });
  // A confirmation keeps its own name and time (registrar's review of M2).
  const ALICE17 = (thing) => ({ thing, by: 'Alice', at: '2026-10-27T17:00:00Z' });
  const D55_1 = () => [SK, INV, decide({ by: 'Alice', list: [[ORG, 'accept'], [NAME, 'accept']], confirmations: [ALICE17(ref(RTI, 't2'))] }), '--checked', RTI, PTI];
  const D55_2 = (prev) => [SK, INV, decide({ by: 'Bob', list: [[CC, 'accept']], confirmations: [ALICE17(ref(RTI, 't2'))] }), '--checked', RTI, PTI, '--previous', prev];
  check('W-CS6-Δ55 act 1', () => accept(D55_1(), null, 'minimal/sdd-confirm-alice.jsonld', null, (o) => deq([o.things.map((t) => t.key), o.open], [[ORG], [CC]], 'things/open')));
  check('W-CS6-Δ55 act 2', () => accept(D55_2(MW('sdd-confirm-alice.jsonld')), null, 'minimal/sdd-confirm-bob.jsonld'));
  check("W-CS6-Δ55 (sequence: act 1's own output as act 2's --previous)", () => sequence([{ args: () => D55_1(), expected: 'minimal/sdd-confirm-alice.jsonld' }, { args: (outs) => D55_2(outs[0]), expected: 'minimal/sdd-confirm-bob.jsonld' }]));
  check('static: W-CS6-Δ55 minimal/sdd-confirm-bob.jsonld', () => { const a = J(MW('sdd-confirm-alice.jsonld')), o = J(MW('sdd-confirm-bob.jsonld')), t = thingOf(o, CCK);
    return all(deq([t?.confirmation, t?.acceptance.by, mapOf(o, CC).acceptance.by, o.open], [T.selectConfirmation([ALICE17(ref(RTI, 't2'))], (x) => x.id === 't2'), 'Bob', 'Bob', []], 'confirmation/acceptance/open'),
      deq([canon(thingOf(o, ORG)), canon(mapOf(o, NAME))], [canon(thingOf(a, ORG)), canon(mapOf(a, NAME))], "ot:Organization and Name byte-identical to act 1's"), deq(rd(MW('sdd-confirm-alice.jsonld')).includes('17:00:00'), false, 'act 1 holds no 17:00')); });
  check('W-CS6-Δ56', () => accept([SK, INV, decide({ by: 'Bob', list: ACCEPT3, confirmations: [ALICE17(ref(RTI, 't2'))] }), '--checked', RTI, PTI], null, 'minimal/sdd-confirm-other.jsonld'));
  check("static: W-CS6-Δ56 minimal/sdd-confirm-other.jsonld = sdd-thing-ice by Bob, confirmation Alice's", () => {
    const want = clone(J(MW('sdd-thing-ice.jsonld'))); for (const x of [...want.things, ...want.mappings]) x.acceptance.by = 'Bob'; thingOf(want, CCK).confirmation = { by: 'Alice', at: '2026-10-27T17:00:00Z' };
    return deq(canon(J(MW('sdd-confirm-other.jsonld'))), canon(want), 'the SDD');
  });
  // R-S39's detail for a malformed `confirmations` (2026-12-12, on the registrar's review of M3): computed by the judge,
  // checked against the stated text, then the stderr `message` exactly; each control is the same command made well formed.
  const confRefused = (id, confs, stated, control) => {
    check(id, () => all(deq(T.confirmationsDetail(confs), stated, "the judge's R-S39 detail"), refused(MINC(RTI, PTI, decide({ list: ACCEPT3, confirmations: confs })), 'E-USAGE', undefined, 2, { exact: stated })));
    check(`${id} control (well formed: → minimal/sdd-thing-ice.jsonld)`, () => all(deq(T.confirmationsDetail(control), null, "the judge's R-S39: well formed"), accept(MINC(RTI, PTI, decide({ list: ACCEPT3, confirmations: control })), null, 'minimal/sdd-thing-ice.jsonld')));
  };
  const E23 = () => C(ref(RTI, 't2'));
  confRefused('W-CS6-Δ57', [{ thing: ref(RTI, 't2'), at: T18 }], 'confirmations[0].by must be a non-empty string', [E23()]);
  confRefused('W-CS6-Δ58', [C(ref(RTI, 't2'), BY, '2026-10-27 18:00:00')], 'confirmations[0].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ', [E23()]);
  confRefused('W-CS6-Δ67 (a) a bare thing reference', [ref(RTI, 't2')], 'confirmations[0] must be an object whose only members are thing, by and at', [E23()]);
  confRefused('W-CS6-Δ67 (b) thing "t2"', [{ ...E23(), thing: 't2' }], 'confirmations[0].thing must be a thing reference', [E23()]);
  confRefused('W-CS6-Δ67 (c) not an array', E23(), 'confirmations must be an array', [E23()]);
  confRefused('W-CS6-Δ67 (d) the second entry without at', [E23(), { thing: ref(RTI, 't1'), by: BY }], 'confirmations[1].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ', [E23(), C(ref(RTI, 't1'))]);
  check('C-S6 R-S39 (constructed): a bare thing reference as a confirmation entry is E-USAGE', () => refused(MINC(RTI, PTI, decide({ list: ACCEPT3, confirmations: [ref(RTI, 't2')] })), 'E-USAGE', undefined, 2));

  // ---- Regression witnesses (2026-12-12): W-CS6-Δ59 (a --known confirmation chain) and Δ60 (merge, then split).
  const S0 = MW('sdd.jsonld'), PCH = MW('prompt-chain.txt'), PPC = MW('proposal-chain.txt'), RCH = MW('check-report-chain.jsonld'), S1 = MW('sdd-chain-alice.jsonld'), S2 = MW('sdd-chain-bob.jsonld');
  const D59 = [PCH, PPC, RCH, S1, S2];
  const ENTRY59 = () => ALICE17(ref(RCH, 't1'));
  const D59_1 = (known = true) => [SK, INV, decide({ by: 'Alice', list: [[ORG, 'accept'], [NAME, 'accept']], confirmations: [ENTRY59()] }), '--checked', RCH, PPC, '--previous', S0, ...(known ? ['--known', S0] : [])];
  const D59_2 = (prev, known) => [SK, INV, decide({ by: 'Bob', list: [[CC, 'accept']], confirmations: [ENTRY59()] }), '--checked', RCH, PPC, '--previous', prev, ...(known ? ['--known', known] : [])];
  pendingWitness('W-CS6-Δ59 prompt (C-S3 --previous minimal/sdd.jsonld → minimal/prompt-chain.txt)', D59, () => {
    const dir = join(TMP, `${n++}-p`), r = sdd('prompt', SK, INV, '--previous', S0, '--out-dir', dir); if (r.code !== 0) return exitIs(r, 0);
    const text = rd(join(dir, 'prompt-1-of-1.txt'));
    return all(deq(readdirSync(dir).sort(), ['prompt-1-of-1.txt', 'prompt-set.jsonld'], 'one batch'), sameFile(text, PCH), deq(dataLines(text), dataLines(rd(W('minimal/prompt.txt'))), "DATA lines = minimal/prompt.txt's"),
      deq(headerLine(text, 'previous'), shaOf(S0), 'previous: line'), deq(knownLines(text), ['{"key":"ot:Organization","class":"cco:ont00001180","label":"Organization"}'], 'KNOWN THINGS lines'));
  });
  pendingWitness('static: W-CS6-Δ59 minimal/proposal-chain.txt = proposal-thing-ice with the stated edits, in its layout', D59, () => {
    const o = JSON.parse(rd(PTI)); o.things = o.things.filter((t) => t.id !== 't1'); o.things.find((t) => t.id === 't2').id = 't1';
    mOf(o, ORG).referent = ORG; mOf(o, NAME).about = ORG; mOf(o, CC).about = 't1';
    return all(deq(rd(PTI), JSON.stringify(JSON.parse(rd(PTI)), null, 2) + '\n', "fixture: proposal-thing-ice's layout"), deq(rd(PPC), JSON.stringify(o, null, 2) + '\n', 'the paste (bytes)'),
      deq([o.things[0].class, o.things[0].label, o.things[0].evidence], ['cco:ont00000965', 'the cost center an organization is charged to', [CC]], 'its thing t1'));
  });
  pendingWitness('W-CS6-Δ59 check (C-S4 → minimal/check-report-chain.jsonld)', D59, () => { const r = sdd('check', SK, PCH, PPC); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
    return all(sameFile(r.out, RCH), deq([o.status, o.previousSddSha256], ['validated', shaOf(S0)], 'status/previousSddSha256'), deq(o.warnings, [{ ...THING_ICE_WARN[0], key: 't1' }], "warnings = W-CS4-Δ30's with key t1")); });
  pendingWitness('W-CS6-Δ59 act 1 (--previous and --known minimal/sdd.jsonld → S1)', D59, () => accept(D59_1(), null, 'minimal/sdd-chain-alice.jsonld'));
  pendingWitness('W-CS6-Δ59 act 1 without --known writes the same SDD', D59, () => accept(D59_1(false), null, 'minimal/sdd-chain-alice.jsonld'));
  pendingWitness('static: W-CS6-Δ59 S1 minimal/sdd-chain-alice.jsonld by the witness text', D59, () => {
    const s0 = J(S0), o = J(S1), p = provOfR(RCH);
    return all(deq(o.things, [{ ...thingOf(s0, ORG), acceptance: { ...thingOf(s0, ORG).acceptance, by: 'Alice' } }], "things (S0's record accepted again by Alice)"),
      deq([ORG, NAME].map((k) => [mapOf(o, k).provenance, mapOf(o, k).acceptance.by]), [[p, 'Alice'], [p, 'Alice']], 'Organization and Name: provenance R, by Alice'),
      deq([mapOf(o, NAME).about, mapOf(o, NAME).role, mapOf(o, NAME).relation], [ORG, 'designates', null], 'Name'), deq(canon(mapOf(o, CC)), canon(mapOf(s0, CC)), "Cost Center byte-identical to S0's"),
      deq([o.open, o.retired, o.retiredThings], [[], [], []], 'open/retired/retiredThings'), deq(rd(S1).includes('2026-10-27T17:00:00Z'), false, "the entry's time occurs nowhere in S1"));
  });
  pendingWitness('W-CS6-Δ59 act 2 (--previous S1 --known minimal/sdd.jsonld → S2)', D59, () => accept(D59_2(S1, S0), null, 'minimal/sdd-chain-bob.jsonld'));
  pendingWitness("W-CS6-Δ59 (sequence: act 1's own output as act 2's --previous)", D59, () => sequence([{ args: () => D59_1(), expected: 'minimal/sdd-chain-alice.jsonld' }, { args: (outs) => D59_2(outs[0], S0), expected: 'minimal/sdd-chain-bob.jsonld' }]));
  pendingWitness("static: W-CS6-Δ59 S2 minimal/sdd-chain-bob.jsonld by the witness text and the judge's R-S38", D59, () => {
    const s1 = J(S1), o = J(S2), t1 = pasteObj(PPC).things[0], p = provOfR(RCH), conf = T.selectConfirmation([ENTRY59()], (x) => x.report === shaOf(RCH) && x.id === 't1');
    return all(deq(o.things.map((t) => t.key), [ORG, T.candidateKey(t1.evidence)], 'things'), deq(canon(thingOf(o, ORG)), canon(thingOf(s1, ORG)), "ot:Organization byte-identical to S1's"),
      deq(noAt(thingOf(o, CCK)), { key: CCK, class: 'cco:ont00000965', label: t1.label, evidence: [CC], rationale: t1.rationale, splitFrom: null, provenance: p, acceptance: { decision: 'accepted', by: 'Bob', at: null }, confirmation: conf }, 'the new thing'),
      deq(conf, { by: 'Alice', at: '2026-10-27T17:00:00Z' }, "the judge's selected confirmation"),
      deq([canon(mapOf(o, ORG)), canon(mapOf(o, NAME))], [canon(mapOf(s1, ORG)), canon(mapOf(s1, NAME))], "Organization and Name byte-identical to S1's"),
      deq([mapOf(o, CC).provenance, mapOf(o, CC).acceptance.by, mapOf(o, CC).about, mapOf(o, CC).role, mapOf(o, CC).relation, mapOf(o, CC).iceClass], [p, 'Bob', CCK, 'designates', null, 'cco:ont00000077'], 'Cost Center'),
      deq([o.open, o.retired, o.retiredThings], [[], [], []], 'open/retired/retiredThings'));
  });
  pendingWitness('W-CS6-Δ59 negative: act 2 with no --known', D59, () => refused(D59_2(S1, null), 'E-ACC-MISMATCH'));
  pendingWitness('W-CS6-Δ59 negative: act 2 with --known S1', D59, () => refused(D59_2(S1, S1), 'E-ACC-MISMATCH'));
  const PTT = MW('proposal-two-things-ice.txt'), RTT = MW('check-report-two-things-ice.jsonld'), S60 = MW('sdd-merged-split-ice.jsonld'), D60 = [PTT, RTT, S60];
  const D60ARGS = (entryId) => [SK, INV, decide({ list: ACCEPT3, merges: [[ref(RTT, 't3'), ref(RTT, 't2')]], splits: [{ thing: ref(RTT, 't2'), attributes: [CC] }], confirmations: [ALICE17(ref(RTT, entryId))] }), '--checked', RTT, PTT];
  pendingWitness('static: W-CS6-Δ60 minimal/proposal-two-things-ice.txt = proposal-two-things with t2 and t3 classed cco:ont00000965, in its layout', D60, () => {
    const base = MW('proposal-two-things.txt'), o = JSON.parse(rd(base)); for (const t of o.things) if (t.id !== 't1') t.class = 'cco:ont00000965';
    return all(deq(rd(base), JSON.stringify(JSON.parse(rd(base)), null, 2) + '\n', "fixture: proposal-two-things' layout"), deq(rd(PTT), JSON.stringify(o, null, 2) + '\n', 'the paste (bytes)'));
  });
  pendingWitness('W-CS6-Δ60 check (C-S4 → minimal/check-report-two-things-ice.jsonld)', D60, () => { const r = sdd('check', SK, W('minimal/prompt.txt'), PTT); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
    return all(sameFile(r.out, RTT), deq([o.status, o.previousSddSha256], ['validated', null], 'status/previousSddSha256'), deq(o.warnings, [{ ...THING_ICE_WARN[0], key: 't2' }, { ...THING_ICE_WARN[0], key: 't3' }], 'warnings (t2, then t3)')); });
  pendingWitness('W-CS6-Δ60', D60, () => accept(D60ARGS('t3'), null, 'minimal/sdd-merged-split-ice.jsonld'));
  // The judge's own R-S39 / R-S38 for Δ60: the survivor of (t3, t2), the split's key, and what the entry covers. A reference
  // to a thing a merge took away names the survivor; an entry naming the original (or a thing merged into it) covers the
  // thing split from it.
  function judge60(entryId) {
    const h = shaOf(RTT), s = T.survivor(newSide(RTT, PTT, 't3'), newSide(RTT, PTT, 't2')), surv = s === 1 ? 't2' : 't3';
    const resolve = (id) => (id === 't2' || id === 't3' ? surv : id);
    const names = (x) => x.report === h && resolve(x.id) === surv;
    const survKey = T.candidateKey(pasteObj(PTT).things.find((t) => t.id === surv).evidence), newKey = T.freeKey(T.candidateKey([CC]), new Set([ORG, survKey]));
    const conf = T.selectConfirmation([ALICE17(ref(RTT, entryId))], names);
    return { surv, survKey, newKey, conf, unconfirmed: conf === null ? [survKey, newKey].sort(T.jsOrder) : [] };
  }
  pendingWitness("static: W-CS6-Δ60 minimal/sdd-merged-split-ice.jsonld by the witness text and the judge's R-S38/R-S39", D60, () => {
    const j = judge60('t3'), o = J(S60), t2 = pasteObj(PTT).things.find((t) => t.id === 't2'), p = provOfR(RTT), conf = { by: 'Alice', at: '2026-10-27T17:00:00Z' };
    const rec = (key, evidence, splitFrom) => ({ key, class: 'cco:ont00000965', label: t2.label, evidence, rationale: t2.rationale, splitFrom, provenance: p, acceptance: { decision: 'accepted', by: BY, at: null }, confirmation: conf });
    return all(deq([j.surv, j.survKey, j.newKey, j.conf], ['t2', CCK, CCK + '#2', conf], "the judge's survivor, keys and confirmation"),
      deq(o.things.map((t) => t.key), [ORG, CCK, CCK + '#2'], 'things'), deq(thingOf(o, ORG)?.confirmation, null, 'ot:Organization confirmation'),
      deq(noAt(thingOf(o, CCK)), rec(CCK, [NAME], null), 'the survivor'), deq(noAt(thingOf(o, CCK + '#2')), rec(CCK + '#2', [CC], CCK), 'the thing the split made'),
      deq([NAME, CC].map((k) => [mapOf(o, k).about, mapOf(o, k).role, mapOf(o, k).relation]), [[CCK, 'designates', null], [CCK + '#2', 'designates', null]], 'about/role/relation'),
      deq([o.open, o.retired, o.retiredThings], [[], [], []], 'open/retired/retiredThings'));
  });
  pendingWitness('W-CS6-Δ60 negative: the entry names t1', D60, () => { const j = judge60('t1');
    return all(deq(j.unconfirmed[0], CCK, "the judge's first unconfirmed thing"), refused(D60ARGS('t1'), 'E-ACC-UNCONFIRMED', CCK)); });

  // ---- The registrar's review of M3 (2026-12-12): referent reservation (W-CS4-Δ42, Δ43), a merge-freed key reused and a
  // retired key reserved (W-CS6-Δ61, Δ62), retired history across acts (W-CS6-Δ63, Δ64). Every expected artifact is built by
  // the judge from the witness text and its own R-S36 / R-S39 / R-S17 / R-S40 code, and run against the CLI before the
  // generator's files exist; each issued file is then compared with the judge's construction (pending until issued).
  const PORG = FW('prompt-org-person.txt'), PRC = FW('proposal-referent-claimed.txt'), PRCA = FW('proposal-referent-claimed-after.txt');
  const RRC = FW('check-report-referent-claimed.jsonld'), RRCA = FW('check-report-referent-claimed-after.jsonld');
  const OP_KEYS = ['ot:Organization', 'ot:Person'], FSK = FW('skeleton.jsonld');
  // The judge's prompt: full/prompt-server.txt (the same skeleton, previous SDD, batch and known things) with its DATA block
  // the two type lines of full/prompt.txt, which are in skeleton order.
  function judgePromptOP() {
    const lines = dataLines(rd(FW('prompt.txt'))).filter((l) => OP_KEYS.includes(JSON.parse(l).key));
    if (lines.length !== 2) throw new Error('construction: full/prompt.txt does not hold the two type lines');
    const sl = rd(FW('prompt-server.txt')).split('\n'), b = sl.findIndex((l) => l.startsWith('-----BEGIN DATA')), e = sl.indexOf('-----END DATA-----');
    return [...sl.slice(0, b + 1), ...lines, ...sl.slice(e)].join('\n');
  }
  const KNOWN_OP = ['{"key":"ot:Organization","class":"cco:ont00001180","label":"Organization"}', '{"key":"ot:Person","class":"cco:ont00001262","label":"Person"}'];
  // The pastes, as the witnesses state them, in full/proposal-server-known.txt's layout.
  function judgePasteRC(claimFirst) {
    const m = (key, referent, referentClass) => ({ key, referent, recordClass: 'cco:ont00000853', referentClass, rationale: 'Witness mapping.' });
    const mappings = claimFirst ? [m('ot:Organization', 'ot:Person', 'cco:ont00001262'), m('ot:Person', 'ot:Person', 'cco:ont00001262')]
      : [m('ot:Organization', 'ot:Organization', 'cco:ont00001180'), m('ot:Person', 'ot:Organization', 'cco:ont00001180')];
    return JSON.stringify({ skeletonSha256: shaOf(FSK), batch: '1/1', things: [], mappings }, null, 2) + '\n';
  }
  // The judge's report: R-S36's referent errors (T.referentErrors, type mappings in skeleton order), nothing else, the
  // member order and constants of full/check-report-server-known.jsonld (the same skeleton and previous SDD).
  function judgeReportRC(promptText, pasteText) {
    const o = JSON.parse(pasteText), order = JSON.parse(rd(FSK)).slots.map((s) => s.key);
    const types = o.mappings.filter((x) => 'referent' in x).sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
    const known = new Set((knownLines(promptText) || []).map((l) => JSON.parse(l).key)), ids = new Set(o.things.map((t) => t.id));
    const errors = T.referentErrors(types, ids, known);
    return { ...J(FW('check-report-server-known.jsonld')), previousSddSha256: shaOf(FW('sdd.jsonld')), promptSha256: T.sha(Buffer.from(promptText, 'utf8')), proposalSha256: T.sha(Buffer.from(pasteText, 'utf8')), status: errors.length ? 'rejected' : 'validated', errors, warnings: [] };
  }
  const STATED_RC = {
    true: [{ code: 'E-CHK-REFERENT', key: 'ot:Organization', field: 'referent', value: 'ot:Person', rule: 'R-S36', message: 'ot:Organization must name as referent a thing of this reply, or its own known key, that no other type names; it names ot:Person.' }],
    false: [{ code: 'E-CHK-REFERENT', key: 'ot:Person', field: 'referent', value: 'ot:Organization', rule: 'R-S36', message: 'ot:Person must name as referent a thing of this reply, or its own known key, that no other type names; it names ot:Organization.' }],
  };
  check("static: W-CS4-Δ42 the judge's prompt (full/prompt-server.txt with the two type lines of full/prompt.txt)", () => {
    const t = judgePromptOP(), kl = knownLines(t) || [];
    return all(deq(rd(FW('proposal-server-known.txt')), JSON.stringify(JSON.parse(rd(FW('proposal-server-known.txt'))), null, 2) + '\n', "fixture: proposal-server-known's layout"),
      deq(dataLines(t).map((l) => JSON.parse(l).key), OP_KEYS, 'DATA keys'), deq(kl.length, 10, 'KNOWN lines'), deq(KNOWN_OP.every((l) => kl.includes(l)), true, 'the two stated KNOWN lines'),
      deq(headerLine(t, 'previous'), shaOf(FW('sdd.jsonld')), 'previous: line'), deq(kl, knownLines(rd(FW('prompt-server.txt'))), "full/prompt-server.txt's KNOWN block"));
  });
  for (const [id, claimFirst, paste, report] of [['W-CS4-Δ42', true, PRC, RRC], ['W-CS4-Δ43', false, PRCA, RRCA]]) {
    check(`static: ${id} the judge's R-S36 (only the wrong type has E-CHK-REFERENT)`, () => deq(judgeReportRC(judgePromptOP(), judgePasteRC(claimFirst)).errors, STATED_RC[claimFirst], 'errors'));
    check(`${id} (constructed: C-S4 on the judge's prompt and paste)`, () => {
      const pr = tmp('prompt-op.txt', judgePromptOP()), pa = tmp('paste-rc.txt', judgePasteRC(claimFirst)), r = sdd('check', FSK, pr, pa);
      if (r.code !== 1) return exitIs(r, 1);
      const o = JSON.parse(r.out), want = judgeReportRC(judgePromptOP(), judgePasteRC(claimFirst));
      return all(deq(o.errors, want.errors, 'errors'), deq([o.status, o.warnings, o.previousSddSha256], ['rejected', [], want.previousSddSha256], 'status/warnings/previousSddSha256'), r.out === canon(want) ? true : "report differs from the judge's" + firstDiff(r.out, canon(want)));
    });
    pendingWitness(`static: ${id} ${relp(paste)} = the paste the witness states, in its layout`, [paste], () => deq(rd(paste), judgePasteRC(claimFirst), 'the paste (bytes)'));
    pendingWitness(`static: ${id} ${relp(report)} = the judge's report`, [PORG, paste, report], () => deq(rd(report), canon(judgeReportRC(rd(PORG), rd(paste))), 'the report (bytes)'));
    pendingWitness(id, [PORG, paste, report], () => { const r = sdd('check', FSK, PORG, paste); return all(exitIs(r, 1), sameFile(r.out, report)); });
  }
  pendingWitness("static: W-CS4-Δ42 full/prompt-org-person.txt = the judge's prompt", [PORG], () => deq(rd(PORG), judgePromptOP(), 'the prompt (bytes)'));
  pendingWitness('W-CS4-Δ42 prompt (C-S3 --keys ["ot:Organization", "ot:Person"] --previous full/sdd.jsonld → full/prompt-org-person.txt)', [PORG], () => {
    const dir = join(TMP, `${n++}-op`), p = sdd('prompt', FSK, FW('inventory.jsonld'), '--keys', tmp('k-op.json', JSON.stringify(OP_KEYS)), '--previous', FW('sdd.jsonld'), '--out-dir', dir); if (p.code !== 0) return exitIs(p, 0);
    return all(deq(readdirSync(dir).filter((f) => /^prompt-\d+-of-\d+\.txt$/.test(f)), ['prompt-1-of-1.txt'], 'one batch'), sameFile(rd(join(dir, 'prompt-1-of-1.txt')), PORG));
  });
  check('W-CS4-Δ42 prompt (constructed: C-S3 → the judge\'s prompt)', () => {
    const dir = join(TMP, `${n++}-op`), p = sdd('prompt', FSK, FW('inventory.jsonld'), '--keys', tmp('k-op.json', JSON.stringify(OP_KEYS)), '--previous', FW('sdd.jsonld'), '--out-dir', dir); if (p.code !== 0) return exitIs(p, 0);
    return deq(rd(join(dir, 'prompt-1-of-1.txt')), judgePromptOP(), 'the prompt');
  });

  // W-CS6-Δ61: Δ46's inputs, its merge, and a split of the survivor t2 moving Name. Built from Δ46's issued SDD (the same
  // act without the split, judged above) with the judge's R-S39 split key: the key t3 held is free, t3 being new.
  const S61 = MW('sdd-merged-split-reuse.jsonld'), S62 = MW('sdd-merged-split-reserved.jsonld');
  const D61ARGS = () => [SK, INV, decide({ list: ACCEPT3, merges: [[ref(D46[0], 't3'), ref(D46[0], 't2')]], splits: [{ thing: ref(D46[0], 't2'), attributes: [NAME] }] }), '--checked', ...D46];
  function judge61() {
    const w = J(MW('sdd-merged-two-new.jsonld')), s = thingOf(w, CCK), key = T.splitKey(T.candidateKey([NAME]), w.things.map((t) => t.key), w.retiredThings.map((t) => t.key));
    const made = { ...s, key, evidence: [NAME], splitFrom: CCK };
    s.evidence = s.evidence.filter((k) => k !== NAME);
    w.things = [...w.things, made].sort((a, b) => T.jsOrder(a.key, b.key)); mapOf(w, NAME).about = key;
    return { key, want: w };
  }
  check("static: W-CS6-Δ61 the judge's split key (a key a merge took from a new thing is free)", () => {
    const t1 = pasteObj(D46[1]).things.find((t) => t.id === 't1'), j = judge61();
    return all(deq(j.key, 'th:at:Organization/Name', 'split key'), deq(j.want.things.map((t) => [t.key, t.evidence, t.splitFrom]), [[ORG, [ORG], null], [CCK, [CC], null], ['th:at:Organization/Name', [NAME], CCK]], 'things'),
      deq([thingOf(j.want, ORG).label, thingOf(j.want, ORG).rationale], ['an organizational unit', t1.rationale], 'ot:Organization from t1'),
      deq([NAME, CC].map((k) => [mapOf(j.want, k).about, mapOf(j.want, k).role, mapOf(j.want, k).relation]), [['th:at:Organization/Name', 'designates', null], [CCK, 'designates', null]], 'about/role/relation'));
  });
  check('W-CS6-Δ61 (constructed)', () => accept(D61ARGS(), null, judge61().want));
  pendingWitness("static: W-CS6-Δ61 minimal/sdd-merged-split-reuse.jsonld = the judge's SDD", [S61], () => deq(rd(S61), canon(judge61().want), 'the SDD (bytes)'));
  pendingWitness('W-CS6-Δ61', [S61], () => accept(D61ARGS(), null, 'minimal/sdd-merged-split-reuse.jsonld'));

  // W-CS6-Δ62: Δ25's inputs, its merge, and a split of ot:Organization moving Cost Center. Built from Δ25's issued SDD (the
  // same act without the split) with the judge's split key: the key of the thing this act's merge retired stays reserved.
  const D62ARGS = () => [SK, INV, decide({ list: [[CC, 'accept']], merges: [[{ key: ORG }, { key: CCK }]], splits: [{ thing: { key: ORG }, attributes: [CC] }] }), '--checked', ...D25, '--previous', MW('sdd-things.jsonld')];
  function judge62() {
    const w = J(MW('sdd-merged.jsonld')), s = thingOf(w, ORG), key = T.splitKey(T.candidateKey([CC]), w.things.map((t) => t.key), w.retiredThings.map((t) => t.key));
    const made = { ...s, key, evidence: [CC], splitFrom: ORG };
    s.evidence = s.evidence.filter((k) => k !== CC);
    w.things = [...w.things, made].sort((a, b) => T.jsOrder(a.key, b.key)); mapOf(w, CC).about = key;
    return { key, want: w };
  }
  check("static: W-CS6-Δ62 the judge's split key (a retired previously accepted thing keeps its key reserved)", () => {
    const j = judge62(), prev = J(MW('sdd-things.jsonld'));
    return all(deq(j.key, CCK + '#2', 'split key'), deq(j.want.things.map((t) => [t.key, t.evidence, t.splitFrom, t.confirmation]), [[ORG, [NAME, ORG], null, null], [CCK + '#2', [CC], ORG, null]], 'things'),
      deq([thingOf(j.want, ORG).label, thingOf(j.want, ORG).rationale, thingOf(j.want, ORG).provenance], [thingOf(prev, ORG).label, thingOf(prev, ORG).rationale, thingOf(prev, ORG).provenance], 'ot:Organization as in minimal/sdd-things.jsonld'),
      deq(j.want.retiredThings, [{ ...thingOf(prev, CCK), mergedInto: ORG }], "retiredThings = W-CS6-Δ25's"),
      deq([canon(mapOf(j.want, ORG)), canon(mapOf(j.want, NAME))], [canon(mapOf(prev, ORG)), canon(mapOf(prev, NAME))], 'ot:Organization and Name byte-identical to minimal/sdd-things.jsonld'),
      deq([mapOf(j.want, CC).about, mapOf(j.want, CC).provenance], [CCK + '#2', provOfR(D25[0])], 'Cost Center'));
  });
  check('W-CS6-Δ62 (constructed)', () => accept(D62ARGS(), null, judge62().want));
  pendingWitness("static: W-CS6-Δ62 minimal/sdd-merged-split-reserved.jsonld = the judge's SDD", [S62], () => deq(rd(S62), canon(judge62().want), 'the SDD (bytes)'));
  pendingWitness('W-CS6-Δ62', [S62], () => accept(D62ARGS(), null, 'minimal/sdd-merged-split-reserved.jsonld'));

  // W-CS6-Δ63: act 2 over Δ35's SDD. Built from S1 by the witness text: Status and ot:Hardware (named again) accepted by
  // Dana, everything else byte-identical, retired and retiredThings kept (the judge's R-S17 / R-S40, T.historyProblems).
  const S63 = FW('sdd-retired-kept.jsonld'), S64 = FW('sdd-purchase-restored.jsonld'), ST = 'at:Hardware/Status', HW = 'ot:Hardware';
  const ACT1_35 = () => [FW('skeleton-v4.jsonld'), FW('inventory-v4.jsonld'), decide({ list: [[ST, 'accept']] }), '--checked', FW('check-report-status.jsonld'), FW('proposal-status.txt'), '--previous', FW('sdd-things.jsonld')];
  const ACT2_63 = (prev) => [FW('skeleton-v4.jsonld'), FW('inventory-v4.jsonld'), decide({ by: 'Dana', list: [[ST, 'accept']] }), '--checked', FW('check-report-status.jsonld'), FW('proposal-status.txt'), '--previous', prev, '--known', FW('sdd-things.jsonld')];
  function judge63() { const w = J(FW('sdd-purchase-retired.jsonld')); mapOf(w, ST).acceptance.by = 'Dana'; thingOf(w, HW).acceptance.by = 'Dana'; return w; }
  check("static: W-CS6-Δ63 the judge's act 2 (retired history kept, R-S17 / R-S40)", () => {
    const s1 = J(FW('sdd-purchase-retired.jsonld')), w = judge63();
    return all(deq(T.historyProblems(s1, w, J(FW('skeleton-v4.jsonld'))), [], "the judge's history rule on its own SDD"), deq(w.retired.map((m) => m.key), ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date'], 'retired'),
      deq(w.retiredThings.map((t) => [t.key, t.mergedInto]), [[PC, null]], 'retiredThings'), deq(mapOf(s1, ST).provenance, provOfR(FW('check-report-status.jsonld')), "fixture: S1's Status has the report's provenance"),
      deq(pasteObj(FW('proposal-status.txt')).mappings.find((m) => m.key === ST)?.about, HW, 'Status names ot:Hardware again'));
  });
  check('W-CS6-Δ63 act 2 (constructed: --previous full/sdd-purchase-retired.jsonld --known full/sdd-things.jsonld)', () => accept(ACT2_63(FW('sdd-purchase-retired.jsonld')), null, judge63()));
  check("W-CS6-Δ63 (constructed; sequence: act 1's own output as act 2's --previous)", () => sequence([{ args: () => ACT1_35(), expected: 'full/sdd-purchase-retired.jsonld' }, { args: (outs) => ACT2_63(outs[0]), expected: judge63() }]));
  pendingWitness("static: W-CS6-Δ63 full/sdd-retired-kept.jsonld = the judge's SDD", [S63], () => deq(rd(S63), canon(judge63()), 'the SDD (bytes)'));
  pendingWitness('W-CS6-Δ63', [S63], () => accept(ACT2_63(FW('sdd-purchase-retired.jsonld')), null, 'full/sdd-retired-kept.jsonld'));

  // W-CS6-Δ64: the retired columns restored. Built from full/sdd-purchase-retired.jsonld by the witness text.
  const D64ARGS = () => [FW('skeleton.jsonld'), FW('inventory.jsonld'), decide({ list: [] }), '--checked', FW('check-report-valid.jsonld'), FW('proposal-valid.txt'), '--previous', FW('sdd-purchase-retired.jsonld')];
  function judge64() {
    const w = J(FW('sdd-purchase-retired.jsonld'));
    w.source = J(FW('sdd-things.jsonld')).source; w.mappings = w.mappings.filter((m) => m.key !== ST);
    w.open = ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date', ST]; w.retired = [];
    return w;
  }
  check("static: W-CS6-Δ64 the judge's SDD (restored keys not retired, R-S17; the retired thing kept and reserved, R-S40)", () => {
    const s1 = J(FW('sdd-purchase-retired.jsonld')), w = judge64();
    return all(deq(w.mappings.length, 49, 'mappings'), deq(T.historyProblems(s1, w, J(FW('skeleton.jsonld'))), [], "the judge's history rule on its own SDD"),
      deq(J(FW('sdd-things.jsonld')).source, J(FW('sdd.jsonld')).source, "fixture: the full fixture's source"), deq(J(FW('check-report-valid.jsonld')).previousSddSha256, null, 'the report binds nothing'),
      deq(w.retiredThings.map((t) => t.key), [PC], 'retiredThings'), deq(w.things.length, 10, 'things'));
  });
  check('W-CS6-Δ64 (constructed)', () => accept(D64ARGS(), [], judge64()));
  pendingWitness("static: W-CS6-Δ64 full/sdd-purchase-restored.jsonld = the judge's SDD", [S64], () => deq(rd(S64), canon(judge64()), 'the SDD (bytes)'));
  pendingWitness('W-CS6-Δ64', [S64], () => accept(D64ARGS(), [], 'full/sdd-purchase-restored.jsonld'));

  // ---- W-JS6 (J-S6): the things a contract is about, then a changed column. Every step byte-equal to its file.
  const NA = (p) => NW(p);
  check('W-JS6 step 1 (C-S1 → C-S3 on teams.contract.json → nsc/prompt.txt, no known things)', () => {
    const p1 = sdd('parse', NSC('teams.contract.json')); if (p1.code !== 0) return exitIs(p1, 0);
    const inv = tmp('js6-inv.jsonld', p1.out), p2 = sdd('skeleton', inv); if (p2.code !== 0) return exitIs(p2, 0);
    const dir = join(TMP, `${n++}-js6`), p3 = sdd('prompt', tmp('js6-sk.jsonld', p2.out), inv, '--out-dir', dir); if (p3.code !== 0) return exitIs(p3, 0);
    const text = rd(join(dir, 'prompt-1-of-1.txt'));
    return all(sameFile(p1.out, NA('inventory.jsonld')), sameFile(p2.out, NA('skeleton.jsonld')), sameFile(text, NA('prompt.txt')), deq([headerLine(text, 'previous'), knownLines(text)], ['none', []], 'previous: line / KNOWN lines'));
  });
  check('static: W-JS6 step 2 nsc/proposal-things.txt (the values W-CS6-Δ37 states)', () => { const p = pasteObj(NA('proposal-things.txt')), m = (k) => mOf(p, k);
    return all(deq(p.things.map((t) => [t.id, t.class, t.evidence]), [['t1', 'cco:ont00000300', ['att:#/Team%20ID', 'att:#/Team%20Name', 'ent:#']], ['t2', 'cco:ont00000117', ['att:#/App%20Codes']], ['t3', 'cco:ont00001017', ['att:#/Maintainer']]], 'things'),
      deq([m('ent:#').referent, ...['att:#/Team%20ID', 'att:#/Team%20Name', 'att:#/App%20Codes', 'att:#/Maintainer'].map((k) => [m(k).about, m(k).role, m(k).iceClass])], ['t1', ['t1', 'designates', 'cco:ont00000923'], ['t1', 'designates', 'cco:ont00001014'], ['t2', 'designates', 'cco:ont00000077'], ['t3', 'designates', 'cco:ont00000003']], 'mappings')); });
  check('W-JS6 step 3 (C-S4 → nsc/check-report-things.jsonld)', () => { const r = sdd('check', NA('skeleton.jsonld'), NA('prompt.txt'), NA('proposal-things.txt')); if (r.code !== 0) return exitIs(r, 0); const o = JSON.parse(r.out);
    return all(sameFile(r.out, NA('check-report-things.jsonld')), deq([o.status, o.warnings], ['validated', []], 'status/warnings')); });
  const NSC_KEYS = () => JSON.parse(rd(NA('skeleton.jsonld'))).slots.map((s) => s.key);
  check('W-CS6-Δ37 (W-JS6 step 4)', () => accept([NA('skeleton.jsonld'), NA('inventory.jsonld'), decide({ list: NSC_KEYS().map((k) => [k, 'accept']), relations: { 'att:#/Maintainer': 'cco:ont00001939' } }), '--checked', NA('check-report-things.jsonld'), NA('proposal-things.txt')], null, 'nsc/sdd-things.jsonld', null,
    (o) => all(deq(o.things.map((t) => t.key), ['ent:#', 'th:att:#/App%20Codes', 'th:att:#/Maintainer'], 'things'), deq(Object.keys(o).at(-1), 'entities', 'entities last'))));
  check('static: W-CS6-Δ37 nsc/sdd-things.jsonld (R-S42: the Maintainer relation passes R-S8 from the team to the agent)', () => { const o = J(NA('sdd-things.jsonld'));
    return deq([mapOf(o, 'att:#/Maintainer').relation, T.rs8('cco:ont00001939', 'cco:ont00000300', 'cco:ont00001017').verdict !== 'error'], ['cco:ont00001939', true], 'relation and verdict'); });
  check('W-CS7-Δ23 (W-JS6 step 5)', () => {
    const x = rerun(NSC('teams-maintainer.contract.json'), NA('sdd-things.jsonld')); if (x.r.code !== 0) return exitIs(x.r, 0);
    const p = x.plan(), want = T.expectedPlanV1(J(NA('sdd-things.jsonld')), { contract: contract('teams-maintainer.contract.json') });
    return all(sameFile(x.inv(), NA('inventory-maintainer.jsonld')), sameFile(x.planText(), NA('rerun-plan-maintainer.jsonld')), deq(p.changed, ['att:#/Maintainer'], 'changed'), NSCSPEC.planMatches(p, want),
      deq(contract('teams-maintainer.contract.json').contractId, contract('teams.contract.json').contractId, 'fixture: the same contractId'));
  });
  check('W-JS6 step 6 (C-S2 → nsc/skeleton-maintainer.jsonld; C-S3 --keys [Maintainer] --previous → nsc/prompt-maintainer.txt)', () => {
    const s = sdd('skeleton', NA('inventory-maintainer.jsonld')); if (s.code !== 0) return exitIs(s, 0);
    const dir = join(TMP, `${n++}-p`), p = sdd('prompt', NA('skeleton-maintainer.jsonld'), NA('inventory-maintainer.jsonld'), '--keys', tmp('k.json', '["att:#/Maintainer"]'), '--previous', NA('sdd-things.jsonld'), '--out-dir', dir); if (p.code !== 0) return exitIs(p, 0);
    const text = rd(join(dir, 'prompt-1-of-1.txt'));
    return all(sameFile(s.out, NA('skeleton-maintainer.jsonld')), sameFile(text, NA('prompt-maintainer.txt')), deq((knownLines(text) || []).map((l) => JSON.parse(l).key), ['ent:#', 'th:att:#/App%20Codes', 'th:att:#/Maintainer'], 'KNOWN THINGS keys'));
  });
  check('W-JS6 step 7 (C-S4 → nsc/check-report-maintainer.jsonld)', () => { const r = sdd('check', NA('skeleton-maintainer.jsonld'), NA('prompt-maintainer.txt'), NA('proposal-maintainer.txt')); if (r.code !== 0) return exitIs(r, 0);
    const pm = pasteObj(NA('proposal-maintainer.txt'));
    return all(sameFile(r.out, NA('check-report-maintainer.jsonld')), deq(JSON.parse(r.out).status, 'validated', 'status'), deq([pm.things, mOf(pm, 'att:#/Maintainer').about], [[], 'th:att:#/Maintainer'], 'fixture: no new thing, about the known thing')); });
  check('W-CS6-Δ38 (W-JS6 step 8)', () => accept([NA('skeleton-maintainer.jsonld'), NA('inventory-maintainer.jsonld'), decide({ list: [['att:#/Maintainer', 'accept']] }), '--checked', NA('check-report-maintainer.jsonld'), NA('proposal-maintainer.txt'), '--previous', NA('sdd-things.jsonld')], null, 'nsc/sdd-things-v2.jsonld', null, null, { reaccepted: ['th:att:#/Maintainer'] }));
  check('static: W-CS6-Δ38 nsc/sdd-things-v2.jsonld', () => { const prev = J(NA('sdd-things.jsonld')), o = J(NA('sdd-things-v2.jsonld')), m = mapOf(o, 'att:#/Maintainer');
    return all(deq(o.things.map(noAt), prev.things.map(noAt), 'things (the Maintainer re-accepted under the same key; the others byte-identical)'), deq([m.relation, m.provenance, m.acceptance.by], [null, provOfR(NA('check-report-maintainer.jsonld')), BY], 'Maintainer mapping')); });

  // ---- C-S7 v1.0 (R-S17 R8, R-S40) ----
  const jiraPlan = (id, schema, invF, planF, facts) => check(id, () => {
    const x = rerun(F('jira-assets/' + schema), FW('sdd-things.jsonld')); if (x.r.code !== 0) return exitIs(x.r, 0);
    const p = x.plan();
    return all(invF ? sameFile(x.inv(), FW(invF)) : true, sameFile(x.planText(), FW(planF)), NSCSPEC.planMatches(p, T.expectedPlanV1(J(FW('sdd-things.jsonld')), { inv: JSON.parse(x.inv()) })), facts(p));
  });
  jiraPlan('W-CS7-Δ22', 'synthetic-it-assets-v3-purchase-cost.json', null, 'rerun-plan-purchase-cost.jsonld', (p) => all(deq(p.changed, ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date'], 'changed'), deq([p.added, p.removed], [[], []], 'added/removed')));
  jiraPlan('W-CS7-Δ24', 'synthetic-it-assets-v4-purchase-removed.json', 'inventory-v4.jsonld', 'rerun-plan-purchase-removed.jsonld', (p) => deq([p.removed, p.changed], [['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date'], ['at:Hardware/Status']], 'removed/changed'));
  jiraPlan('W-CS7-Δ25', 'synthetic-it-assets-v5-cost-removed.json', 'inventory-v5.jsonld', 'rerun-plan-cost-removed.jsonld', (p) => all(deq([p.removed, p.changed], [['at:Hardware/Purchase Cost'], ['at:Hardware/Status']], 'removed/changed'), p.unchanged.includes('at:Hardware/Purchase Date') ? true : 'Purchase Date not unchanged'));
  check('W-CS7-Δ26', () => {
    const text = swapAll(rd(W('minimal/sdd.jsonld')), CTX_SDD, CTX), dir = join(TMP, `${n++}-never`), r = sddGuarded('rerun', V2, tmp('prev-v2ctx.jsonld', text), '--out-dir', dir);
    return all(deq([JSON.parse(text)['@context'], JSON.parse(text).environment.contextIri, JSON.parse(text).sddVersion], [CTX, CTX, 4], 'variant'), exitIs(r, 2), stderrIs(r, 'E-USAGE', RS16_SDD_DETAIL('sdd-v2.jsonld')),
      (r.out + r.err).includes('E-CTX-EXTERNAL') ? 'names E-CTX-EXTERNAL' : true, nothing(r, dir), noNetwork(r));
  });
  // Every issued RerunPlan against the judge's own R-S17 (R1 to R8, R-S40) and R-S19/R-S32/R-S33 flags.
  check("static: every v1.0 RerunPlan witness = the judge's plan", () => {
    const plans = [['minimal/rerun-plan.jsonld', 'minimal/sdd.jsonld', { inv: 'minimal/inventory-v2.jsonld' }], ['minimal/rerun-plan-removed.jsonld', 'minimal/sdd.jsonld', { inv: 'minimal/inventory-v3.jsonld' }],
      ['full/rerun-plan-switch.jsonld', 'full/sdd.jsonld', { inv: 'full/inventory-externalids.jsonld' }], ['full/rerun-plan-type-changed.jsonld', 'full/sdd.jsonld', { inv: 'full/inventory-v2.jsonld' }],
      ['minimal/rerun-plan-recheck.jsonld', 'minimal/sdd-recheck-previous.jsonld', { inv: 'minimal/inventory.jsonld' }], ['full/rerun-plan-purchase-removed.jsonld', 'full/sdd-things.jsonld', { inv: 'full/inventory-v4.jsonld' }],
      ['full/rerun-plan-cost-removed.jsonld', 'full/sdd-things.jsonld', { inv: 'full/inventory-v5.jsonld' }], ['nsc/rerun-plan-maintainer.jsonld', 'nsc/sdd-things.jsonld', { ct: 'teams-maintainer.contract.json' }],
      ['nsc/rerun-plan-extract.jsonld', 'nsc/sdd.jsonld', { ct: 'teams-v2.contract.json' }], ['nsc/rerun-plan-moved.jsonld', 'nsc/sdd-two-entities.jsonld', { ct: 'two-entities-moved.contract.json' }],
      ['nsc/rerun-plan-source.jsonld', 'nsc/sdd.jsonld', { ct: 'teams-v2-other-source.contract.json' }], ['nsc/rerun-plan-identity.jsonld', 'nsc/sdd.jsonld', { ct: 'teams-identity-only.contract.json' }]];
    const bad = [];
    for (const [pf, prev, x] of plans) { const want = T.expectedPlanV1(J(W(prev)), x.inv ? { inv: J(W(x.inv)) } : { contract: contract(x.ct) }), got = J(W(pf)), v = all(NSCSPEC.planMatches(got, want), deq(got.flags, want.flags, 'flags')); if (v !== true) bad.push(`${pf}: ${v}`); }
    return bad.length ? bad.join(' | ') : true;
  });

  // ---------------- The registrar's review of `eb3de95` (2026-12-13): W-CS6-Δ78 to Δ93, W-CS7-Δ27 ----------------
  // Written by the judge (Claude, an agent) from the witness text at prop-008 16090c6, not from the issued files
  // alone: each check runs the CLI, compares the bytes where a file is named, and asserts what the witness states (the
  // block's header: "Times in decisions entries are compared exactly, never masked").
  {
    // decisions with R-S43's entries ({key, decision, report?, by?, at?}) and object merges/splits
    const decideE = ({ by = BY, entries = [], relations, confirmations, merges, splits } = {}) =>
      tmp('decisions.json', JSON.stringify({ by, decisions: entries, nullEquivalents: {}, ...(relations ? { relations } : {}), ...(confirmations ? { confirmations } : {}), ...(merges ? { merges } : {}), ...(splits ? { splits } : {}) }));
    const E = (key, decision, by, at, report) => ({ key, decision, ...(report ? { report } : {}), ...(by !== undefined ? { by } : {}), ...(at !== undefined ? { at } : {}) });
    const ACC = (by, at) => ({ decision: 'accepted', by, at });
    const T10 = '2026-12-13T10:00:00Z', T1005 = '2026-12-13T10:05:00Z', T1006 = '2026-12-13T10:06:00Z', DANA = 'Dana';
    // One act judged exactly: exit 0, canonical (R-S1), the v1.0 rules, retired history; only the keys listed are masked
    // (their acceptance.at is the act's own time, within ±5 s); every other time is compared as written.
    function acceptExact(args, expected, { maskM = [], maskT = [], inspect } = {}) {
      const { r, window } = runAccept(args); if (r.code !== 0) return exitIs(r, 0);
      let o; try { o = JSON.parse(r.out); } catch { return 'stdout is not JSON'; }
      if (canon(o) !== r.out) return 'output is not canonical JSON (R-S1)';
      const probs = T.sddProblems(o); if (probs.length) return 'the SDD breaks a v1.0 rule: ' + probs.slice(0, 3).join('; ');
      { const pp = argAfter(args, '--previous'); if (pp) { const h = T.historyProblems(J(pp), o, J(args[0])); if (h.length) return 'retired history (R-S17, R-S40): ' + h.slice(0, 3).join('; '); } }
      if (inspect) { const v = inspect(JSON.parse(r.out)); if (v !== true) return v; }
      const want = expected === null ? clone(o) : typeof expected === 'string' ? J(W(expected)) : clone(expected); // null: the witness states facts, not a file
      const m = maskAt(o, want, new Set(maskM), new Set(maskT), [window]); if (m !== true) return m;
      return canon(o) === canon(want) ? true : 'SDD differs from ' + (typeof expected === 'string' ? expected : 'the SDD the witness text states') + firstDiff(canon(o), canon(want));
    }
    const outOf = (args) => { const r = sdd('accept', ...args); return r.code === 0 ? { r, o: JSON.parse(r.out), file: tmp('act.jsonld', r.out) } : { r }; };
    const replyThing = (paste, rep, id, key, acceptance) => { const t = pasteObj(paste).things.find((x) => x.id === id);
      return { key, class: t.class, label: t.label, evidence: [...t.evidence].sort(T.jsOrder), rationale: t.rationale, splitFrom: null, provenance: provOfR(rep), acceptance, confirmation: null }; };
    const disjoint = (o) => { const a = new Set((o.things || []).map((t) => t.key)), b = (o.retiredThings || []).map((t) => t.key).filter((k) => a.has(k)); return b.length ? `keys in both things and retiredThings: ${JSON.stringify(b)}` : true; };
    const mergedIntoResolves = (o) => { const ks = new Set([...(o.things || []), ...(o.retiredThings || [])].map((t) => t.key)), bad = (o.retiredThings || []).filter((t) => t.mergedInto !== null && !ks.has(t.mergedInto)).map((t) => t.key); return bad.length ? `mergedInto names nothing: ${JSON.stringify(bad)}` : true; };
    const MISMATCH_MSG = (key, thing) => `${key} is accepted about the known thing ${thing}, which the previous SDD does not hold with the class and label it had when the reply was checked.`;
    const RETIRED_MSG = (key, thing) => `${key} is accepted about the known thing ${thing}, which the previous SDD has retired; a retired thing is not accepted again.`;
    const THING_ACT_MSG = (key) => `A merge or split names ${key}, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.`;
    const promptOf = (sk, inv, extra) => { const dir = join(TMP, `${n++}-p`), p = sdd('prompt', sk, inv, ...extra, '--out-dir', dir); return p.code === 0 ? { p, text: rd(join(dir, 'prompt-1-of-1.txt')) } : { p }; };
    const PREV_THINGS = MW('sdd-things.jsonld');

    // ---- W-CS6-Δ78 and Δ79: F1, a known thing accepted again; a retired thing never ----
    const V3 = [MW('skeleton-v3.jsonld'), MW('inventory-v3.jsonld')], D78 = ['--checked', MW('check-report-v3-known.jsonld'), MW('proposal-v3-known.txt')];
    check('W-CS6-Δ78 chain: C-S2 → minimal/skeleton-v3.jsonld; C-S3 --previous minimal/sdd-things.jsonld → minimal/prompt-v3-known.txt (two DATA, two KNOWN lines); C-S4 → minimal/check-report-v3-known.jsonld (validated, no error or warning, previousSddSha256)', () => {
      const s = sdd('skeleton', V3[1]); if (s.code !== 0) return 'C-S2: ' + exitIs(s, 0);
      const { p, text } = promptOf(...V3, ['--previous', PREV_THINGS]); if (p.code !== 0) return 'C-S3: ' + exitIs(p, 0);
      const c = sdd('check', V3[0], MW('prompt-v3-known.txt'), D78[2]); if (c.code !== 0) return 'C-S4: ' + exitIs(c, 0);
      const rep = JSON.parse(c.out), pm = pasteObj(D78[2]);
      return all(sameFile(s.out, V3[0]), sameFile(text, MW('prompt-v3-known.txt')), sameFile(c.out, D78[1]), deq(dataLines(text).length, 2, 'DATA lines'),
        deq((knownLines(text) || []).map((l) => JSON.parse(l).key), [ORG, CCK], 'KNOWN keys'), deq([rep.status, rep.errors, rep.warnings, rep.previousSddSha256], ['validated', [], [], shaOf(PREV_THINGS)], 'report'),
        deq([pm.things, pm.mappings.map((m) => [m.key, m.about ?? m.referent])], [[], [[ORG, ORG], [NAME, CCK]]], 'fixture: the paste'));
    });
    const D78ARGS = (list) => [...V3, decide({ list }), ...D78, '--previous', PREV_THINGS];
    check('W-CS6-Δ78', () => accept(D78ARGS([[ORG, 'accept'], [NAME, 'accept']]), null, 'minimal/sdd-v3-known.jsonld', null, (o) => {
      const prev = J(PREV_THINGS);
      return all(deq(o.things.map((t) => t.key), [ORG, CCK], 'things = exactly ot:Organization and th:at:Organization/Cost Center'), deq(thingOf(o, CCK).evidence, ['at:Organization/Cost Center'], 'the known thing keeps its evidence'),
        deq(noAt(thingOf(o, CCK)), noAt({ ...thingOf(prev, CCK), acceptance: ACC(BY, null) }), "the known thing: its record with this act's acceptance"),
        deq([mapOf(o, NAME).about, mapOf(o, NAME).relation], [CCK, null], 'Name about the known thing'), deq(o.retired.map(canon), [canon(mapOf(prev, CC))], 'retired = Cost Center byte-identical'),
        deq([o.retiredThings, o.open], [[], []], 'retiredThings/open'), disjoint(o));
    }));
    check('W-CS6-Δ78 control (a mention alone is not enough) → minimal/sdd-v3-retired.jsonld', () => accept(D78ARGS([[ORG, 'accept']]), null, 'minimal/sdd-v3-retired.jsonld', null, (o) => {
      const prev = J(PREV_THINGS);
      return all(deq(o.things.map((t) => t.key), [ORG], 'things'), deq(canon(mapOf(o, NAME)), canon(mapOf(prev, NAME)), 'Name byte-identical (carried, about ot:Organization)'),
        deq(o.retiredThings, [{ ...thingOf(prev, CCK), mergedInto: null }], 'retiredThings = the known record, mergedInto null'), deq(o.retired.map(canon), [canon(mapOf(prev, CC))], 'retired'), disjoint(o));
    }));
    const RETIRED = MW('sdd-v3-retired.jsonld');
    check('W-CS6-Δ79', () => all(refused([...V3, decide({ by: DANA, list: [[NAME, 'accept']] }), ...D78, '--previous', RETIRED, '--known', PREV_THINGS], 'E-ACC-MISMATCH', NAME, 1, { exact: RETIRED_MSG(NAME, CCK) }),
      (() => { const { p, text } = promptOf(...V3, ['--previous', RETIRED]); return p.code !== 0 ? 'C-S3 on the retired SDD: ' + exitIs(p, 0) : deq((knownLines(text) || []).map((l) => JSON.parse(l).key), [ORG], 'a prompt from the retired SDD lists only ot:Organization (R-S41)'); })()));
    check('W-CS6-Δ79 control (act 2 accepting ot:Organization)', () => accept([...V3, decide({ by: DANA, list: [[ORG, 'accept']] }), ...D78, '--previous', RETIRED, '--known', PREV_THINGS], null, J(RETIRED), (w) => { thingOf(w, ORG).acceptance = ACC(DANA, null); mapOf(w, ORG).acceptance = ACC(DANA, null); },
      (o) => all(deq(o.things.map((t) => t.key), [ORG], 'things'), deq(canon(o.retiredThings), canon(J(RETIRED).retiredThings), "retiredThings byte-identical to act 1's"))));

    // ---- W-CS6-Δ80 to Δ85, Δ91: R-S43 ----
    const V2 = [MW('skeleton-v2.jsonld'), MW('inventory-v2.jsonld')], D80 = ['--checked', MW('check-report-org-cc-known.jsonld'), MW('proposal-org-cc-known.txt')];
    const E80 = [E(ORG, 'accept', BY, T10), E(CC, 'accept', DANA, T1005)];
    check('W-CS6-Δ80 chain: C-S3 --keys [Cost Center, ot:Organization] --previous → minimal/prompt-org-cc-known.txt; C-S4 → minimal/check-report-org-cc-known.jsonld', () => {
      const { p, text } = promptOf(...V2, ['--keys', tmp('k.json', JSON.stringify([CC, ORG])), '--previous', PREV_THINGS]); if (p.code !== 0) return 'C-S3: ' + exitIs(p, 0);
      const c = sdd('check', V2[0], MW('prompt-org-cc-known.txt'), D80[2]); if (c.code !== 0) return 'C-S4: ' + exitIs(c, 0); const rep = JSON.parse(c.out);
      return all(sameFile(text, MW('prompt-org-cc-known.txt')), deq([dataLines(text).length, (knownLines(text) || []).length], [2, 2], 'DATA/KNOWN lines'), sameFile(c.out, D80[1]), deq([rep.status, rep.errors, rep.warnings, rep.previousSddSha256], ['validated', [], [], shaOf(PREV_THINGS)], 'report'));
    });
    check('W-CS6-Δ80', () => acceptExact([...V2, decideE({ entries: E80 }), ...D80, '--previous', PREV_THINGS], 'minimal/sdd-org-cc-known.jsonld', { inspect: (o) => {
      const prev = J(PREV_THINGS), prov = provOfR(D80[1]);
      return all(deq([mapOf(o, ORG).provenance, mapOf(o, ORG).acceptance, thingOf(o, ORG).acceptance], [prov, ACC(BY, T10), ACC(BY, T10)], "ot:Organization's mapping and thing: Aaron Damiano at 10:00"),
        deq([mapOf(o, CC).provenance, mapOf(o, CC).about, mapOf(o, CC).relation, mapOf(o, CC).acceptance], [prov, CCK, null, ACC(DANA, T1005)], "Cost Center's mapping: Dana at 10:05"),
        deq(thingOf(o, CCK), { ...thingOf(prev, CCK), acceptance: ACC(DANA, T1005) }, "the known thing: its record with Dana's acceptance"), deq(canon(mapOf(o, NAME)), canon(mapOf(prev, NAME)), 'Name byte-identical'),
        deq([o.open, o.retired, o.retiredThings], [[], [], []], 'open/retired/retiredThings'));
    } }));
    check('W-CS6-Δ80 as a sequence (Cost Center, then ot:Organization with --known) → the same SDD', () => {
      const a1 = outOf([...V2, decideE({ entries: [E80[1]] }), ...D80, '--previous', PREV_THINGS]); if (!a1.o) return 'act 1: ' + exitIs(a1.r, 0);
      return acceptExact([...V2, decideE({ entries: [E80[0]] }), ...D80, '--previous', a1.file, '--known', PREV_THINGS], 'minimal/sdd-org-cc-known.jsonld');
    });
    check('W-CS6-Δ80 the other order (ot:Organization, then Cost Center) → act 2 E-ACC-MISMATCH', () => {
      const a1 = outOf([...V2, decideE({ entries: [E80[0]] }), ...D80, '--previous', PREV_THINGS]); if (!a1.o) return 'act 1: ' + exitIs(a1.r, 0);
      return all(deq(thingOf(a1.o, CCK), undefined, 'act 1 does not write the thing'), refused([...V2, decideE({ entries: [E80[1]] }), ...D80, '--previous', a1.file, '--known', PREV_THINGS], 'E-ACC-MISMATCH', CC, 1, { exact: MISMATCH_MSG(CC, CCK) }));
    });
    const ORG4 = F('jira-assets/minimal-organization-v4.json'), V4 = [MW('skeleton-v4.jsonld'), MW('inventory-v4.jsonld')], D81 = ['--checked', MW('check-report-two-known.jsonld'), MW('proposal-two-known.txt')];
    check('W-CS6-Δ81 chain: C-S7 → minimal/inventory-v4.jsonld (changed = Cost Center, Name, ot:Organization); C-S2 → skeleton-v4; C-S3 --previous → prompt-two-known (three DATA, two KNOWN); C-S4 → check-report-two-known', () => {
      const v2 = rd(F('jira-assets/minimal-organization-v2.json')), v4 = rd(ORG4);
      const fx = deq(v4, swap(v2, '"description": "An organizational unit that people belong to"', '"description": "An organizational unit that people belong to, as finance records it"'), 'fixture: minimal-organization-v4.json is v2 with the one change');
      const x = rerun(ORG4, PREV_THINGS); if (x.r.code !== 0) return 'C-S7: ' + exitIs(x.r, 0);
      const s = sdd('skeleton', V4[1]); if (s.code !== 0) return 'C-S2: ' + exitIs(s, 0);
      const { p, text } = promptOf(...V4, ['--previous', PREV_THINGS]); if (p.code !== 0) return 'C-S3: ' + exitIs(p, 0);
      const c = sdd('check', V4[0], MW('prompt-two-known.txt'), D81[2]); if (c.code !== 0) return 'C-S4: ' + exitIs(c, 0); const rep = JSON.parse(c.out);
      return all(fx, sameFile(x.inv(), V4[1]), deq(x.plan().changed, [CC, NAME, ORG], 'plan changed'), sameFile(s.out, V4[0]), sameFile(text, MW('prompt-two-known.txt')),
        deq([dataLines(text).length, (knownLines(text) || []).length], [3, 2], 'DATA/KNOWN lines'), sameFile(c.out, D81[1]), deq([rep.status, rep.errors, rep.warnings], ['validated', [], []], 'report'));
    });
    const E81 = [E(ORG, 'accept', BY, T10), E(NAME, 'accept', BY, T10), E(CC, 'accept', DANA, T1005)];
    check('W-CS6-Δ81', () => acceptExact([...V4, decideE({ entries: E81 }), ...D81, '--previous', PREV_THINGS], 'minimal/sdd-two-known.jsonld', { inspect: (o) => {
      const prev = J(PREV_THINGS);
      return all(deq([ORG, NAME, CC].map((k) => mapOf(o, k).acceptance), [ACC(BY, T10), ACC(BY, T10), ACC(DANA, T1005)], "the three mappings: their entries' acceptances"),
        deq([mapOf(o, NAME).about, mapOf(o, CC).about, mapOf(o, CC).relation], [ORG, CCK, null], 'about/relation'),
        deq([thingOf(o, ORG), thingOf(o, CCK)], [{ ...thingOf(prev, ORG), acceptance: ACC(BY, T10) }, { ...thingOf(prev, CCK), acceptance: ACC(DANA, T1005) }], 'the two known things: their records with the latest attribution'),
        deq([o.open, o.retired, o.retiredThings], [[], [], []], 'open/retired/retiredThings'));
    } }));
    check('W-CS6-Δ81 no sequence of two acts writes it (both orders refused E-ACC-MISMATCH)', () => {
      const a = outOf([...V4, decideE({ entries: E81.slice(0, 2) }), ...D81, '--previous', PREV_THINGS]); if (!a.o) return 'Organization and Name first, act 1: ' + exitIs(a.r, 0);
      const b = outOf([...V4, decideE({ entries: [E81[2]] }), ...D81, '--previous', PREV_THINGS]); if (!b.o) return 'Cost Center first, act 1: ' + exitIs(b.r, 0);
      return all(refused([...V4, decideE({ entries: [E81[2]] }), ...D81, '--previous', a.file, '--known', PREV_THINGS], 'E-ACC-MISMATCH', CC, 1, { exact: MISMATCH_MSG(CC, CCK) }),
        refused([...V4, decideE({ entries: E81.slice(0, 2) }), ...D81, '--previous', b.file, '--known', PREV_THINGS], 'E-ACC-MISMATCH', NAME, 1, { exact: MISMATCH_MSG(NAME, ORG) }));
    });
    const FA = [FW('check-report-person-a.jsonld'), FW('proposal-person-a.txt')], FB = [FW('check-report-person-b.jsonld'), FW('proposal-person-b.txt')];
    const D82 = (entries, more = []) => [FW('skeleton.jsonld'), FW('inventory.jsonld'), decideE({ entries }), '--checked', ...FA, '--checked', ...FB, ...more, '--previous', FW('sdd.jsonld')];
    const E82 = () => [E('ot:Person', 'accept', BY, T18, shaOf(FB[0])), E('at:Person/Manager', 'accept', DANA, T18, shaOf(FA[0]))];
    check('W-CS6-Δ82', () => acceptExact(D82(E82()), 'full/sdd-person-two-replies.jsonld', { inspect: (o) => all(
      deq([mapOf(o, 'ot:Person').provenance, mapOf(o, 'ot:Person').acceptance], [provOfR(FB[0]), ACC(BY, T18)], "ot:Person from reply b, Aaron Damiano's"),
      deq([mapOf(o, 'at:Person/Manager').provenance, mapOf(o, 'at:Person/Manager').acceptance], [provOfR(FA[0]), ACC(DANA, T18)], "Manager from reply a, Dana's"),
      deq([J(FA[0]).round, J(FB[0]).round], [1, 1], 'fixture: both reports round 1')) }));
    // W-CS6-Δ83: one factor each on W-CS6-Δ80's command, E-USAGE with the exact detail
    const D83 = (entries, extra = {}) => [...V2, decideE({ entries, ...extra }), ...D80, '--previous', PREV_THINGS];
    for (const [part, entries, extra, msg] of [
      ['(a) by and no at', [E80[0], E(CC, 'accept', DANA)], {}, 'decisions[1] must carry both by and at, or neither'],
      ['(b) by ""', [E80[0], E(CC, 'accept', '', T1005)], {}, 'decisions[1].by must be a non-empty string'],
      ['(c) at "2026-12-13 10:05"', [E80[0], E(CC, 'accept', DANA, '2026-12-13 10:05')], {}, 'decisions[1].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ'],
      ['(d) report not supplied', [E80[0], E(CC, 'accept', DANA, T1005, shaOf(MW('check-report-cost-center.jsonld')))], {}, 'decisions[1].report must be the sha256 of a supplied check report'],
      ['(e) a merge object with a fourth member', E80, { merges: [{ pair: [{ key: ORG }, { key: CCK }], by: DANA, at: T1006, note: 'x' }] }, 'merges[0] must be a pair of thing references, or an object whose only members are pair, by and at']])
      check(`W-CS6-Δ83 ${part}`, () => refused(D83(entries, extra), 'E-USAGE', undefined, 2, { exact: msg }));
    check('W-CS6-Δ83 (f) a report that does not cover its key → E-ACC-UNCOVERED', () => { const ct = FW('check-report-server-ct.jsonld'), e = E82(); e[0].report = shaOf(ct);
      return all(deq(pasteObj(FW('proposal-server-ct.txt')).mappings.some((m) => m.key === 'ot:Person'), false, 'fixture: the server report does not cover ot:Person'), refused(D82(e, ['--checked', ct, FW('proposal-server-ct.txt')]), 'E-ACC-UNCOVERED', 'ot:Person')); });
    // W-CS6-Δ84: a merge's own name and time
    const E84 = [E(ORG, 'accept', BY, T10), E(NAME, 'accept', BY, T10), E(CC, 'accept', DANA, T1005)];
    const want84 = (thingAcc) => { const w = J(MW('sdd-merged-new.jsonld')); for (const m of w.mappings) m.acceptance = m.key === CC ? ACC(DANA, T1005) : ACC(BY, T10); thingOf(w, ORG).acceptance = thingAcc; return w; };
    const D84 = (merge) => [SK, INV, decideE({ entries: E84, merges: [merge] }), '--checked', RT, PTH];
    check('W-CS6-Δ84 (a) the merge by Dana at 10:06 → the thing has the merge\'s attribution', () => acceptExact(D84({ pair: [ref(RT, 't2'), ref(RT, 't1')], by: DANA, at: T1006 }), want84(ACC(DANA, T1006))));
    check('W-CS6-Δ84 (b) the merge at 09:59 → the thing has Cost Center\'s (the latest)', () => acceptExact(D84({ pair: [ref(RT, 't2'), ref(RT, 't1')], by: DANA, at: '2026-12-13T09:59:00Z' }), want84(ACC(DANA, T1005))));
    check('W-CS6-Δ84 (c) the merge as a pair → the act\'s own attribution, the latest', () => acceptExact(D84([ref(RT, 't2'), ref(RT, 't1')]), want84(ACC(BY, T18)), { maskT: [ORG] }));
    // W-CS6-Δ85: the owner type decided on another reply
    const RA = [RT, PTH], RB = [MW('check-report-org-process.jsonld'), MW('proposal-org-process.txt')];
    const D85 = (rel) => [SK, INV, decideE({ entries: [E(CC, 'accept', DANA, T10, shaOf(RA[0])), E(ORG, 'accept', BY, T1005, shaOf(RB[0])), E(NAME, 'accept', BY, T1005, shaOf(RB[0]))], relations: { [CC]: rel } }), '--checked', ...RA, '--checked', ...RB];
    check('W-CS6-Δ85 chain: proposal-org-process = proposal-things with the two classes; C-S4 → check-report-org-process (validated, W-CHK-GENERIC on t1 only)', () => {
      const c = sdd('check', SK, MW('prompt.txt'), RB[1]); if (c.code !== 0) return exitIs(c, 0); const rep = JSON.parse(c.out);
      const v = swap(swap(rd(PTH), '"class": "cco:ont00001180"', '"class": "bfo:BFO_0000015"'), '"referentClass": "cco:ont00001180"', '"referentClass": "bfo:BFO_0000015"');
      return all(deq(rd(RB[1]), v, 'fixture: the paste'), sameFile(c.out, RB[0]), deq([rep.status, rep.errors, rep.previousSddSha256], ['validated', [], null], 'report'), deq(rep.warnings.map((w) => [w.code, w.id ?? w.thing ?? w.key, w.field, w.value]), [['W-CHK-GENERIC', 't1', 'class', 'bfo:BFO_0000015']], 'warnings'));
    });
    check('W-CS6-Δ85', () => acceptExact(D85('bfo:BFO_0000171'), 'minimal/sdd-org-process-located.jsonld', { inspect: (o) => all(
      deq([thingOf(o, ORG).class, thingOf(o, ORG).provenance, thingOf(o, ORG).acceptance], ['bfo:BFO_0000015', provOfR(RB[0]), ACC(BY, T1005)], "ot:Organization: B's t1"),
      deq([thingOf(o, CCK).class, thingOf(o, CCK).provenance, thingOf(o, CCK).acceptance], ['cco:ont00001180', provOfR(RA[0]), ACC(DANA, T10)], "the Cost Center thing: A's t2"),
      deq([mapOf(o, ORG).referentClass, mapOf(o, NAME).about, mapOf(o, ORG).provenance, mapOf(o, NAME).provenance], ['bfo:BFO_0000015', ORG, provOfR(RB[0]), provOfR(RB[0])], 'ot:Organization and Name from B'),
      deq([mapOf(o, CC).provenance, mapOf(o, CC).about, mapOf(o, CC).relation, mapOf(o, CC).acceptance], [provOfR(RA[0]), CCK, 'bfo:BFO_0000171', ACC(DANA, T10)], 'Cost Center from A'),
      deq([o.open, o.retired, o.retiredThings], [[], [], []], 'open/retired/retiredThings')) }));
    check('W-CS6-Δ85 negative (has continuant part: the domain is the owning type as written, from reply B)', () => refused(D85('bfo:BFO_0000178'), 'E-ACC-RANGE', CC, 1,
      { exact: 'The domain of bfo:BFO_0000178 (has continuant part) does not admit ot:Organization, whose referentClass is bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again.' }));
    // W-CS6-Δ91: R-S43's tie (all at 10:00): the last attribution wins
    const E91 = [E(ORG, 'accept', BY, T10), E(NAME, 'accept', DANA, T10), E(CC, 'accept', DANA, T10)];
    const D91 = (extra) => [SK, INV, decideE({ entries: E91, ...extra }), '--checked', RT, PTH];
    const MERGE91 = { pair: [ref(RT, 't2'), ref(RT, 't1')], by: 'Erin', at: T10 };
    check('W-CS6-Δ91 (a) mappings in key order', () => acceptExact(D91({}), null, { inspect: (o) => all(
      deq(thingOf(o, ORG).acceptance, ACC(BY, T10), "ot:Organization: Aaron Damiano's (ot:Organization is after at:Organization/Name in key order)"),
      deq(thingOf(o, CCK).acceptance, ACC(DANA, T10), "the Cost Center thing: Dana's"), deq(E91.map((e) => mapOf(o, e.key).acceptance), E91.map((e) => ACC(e.by, e.at)), "each mapping its entry's")) }));
    check('W-CS6-Δ91 (b) a merge after the mappings → Erin\'s', () => { const w = J(MW('sdd-merged-new.jsonld')); for (const m of w.mappings) m.acceptance = ACC(E91.find((e) => e.key === m.key).by, T10); thingOf(w, ORG).acceptance = ACC('Erin', T10);
      return acceptExact(D91({ merges: [MERGE91] }), w); });
    check('W-CS6-Δ91 (c) a split after the merge → both things Fay\'s', () => acceptExact(D91({ merges: [MERGE91], splits: [{ thing: ref(RT, 't1'), attributes: [CC], by: 'Fay', at: T10 }] }), null, { inspect: (o) => all(
      deq(o.things.map((t) => [t.key, t.evidence, t.splitFrom, t.acceptance]), [[ORG, [NAME, ORG], null, ACC('Fay', T10)], [CCK, [CC], ORG, ACC('Fay', T10)]], 'things'),
      deq([mapOf(o, CC).about, mapOf(o, CC).relation], [CCK, null], 'Cost Center about the new thing')) }));

    // ---- W-CS6-Δ86, Δ87, Δ93: F2 and F3 ----
    const REJ2 = [[ORG, 'reject'], [NAME, 'reject'], [CC, 'accept']];
    check('W-CS6-Δ86 (precedes: the range side judged although the owning type has no mapping)', () => refused(MINC(RT, PTH, decide({ list: REJ2, relations: { [CC]: 'bfo:BFO_0000063' } })), 'E-ACC-RANGE', CC, 1,
      { exact: 'The range of bfo:BFO_0000063 (precedes) does not admit th:at:Organization/Cost Center, whose class is cco:ont00001180 (Organization) in this SDD. Decide the relation or the thing again.' }));
    const CC_ONLY = (o) => all(deq(o.things.map((t) => t.key), [CCK], 'things'), deq(noAt(thingOf(o, CCK)), noAt(replyThing(PTH, RT, 't2', CCK, ACC(BY, null))), "t2's record"),
      deq(o.mappings.map((m) => [m.key, m.about, m.relation]), [[CC, CCK, 'bfo:BFO_0000178']], 'mappings'), deq(o.open, [NAME, ORG], 'open'));
    check('W-CS6-Δ86 control (has continuant part) → minimal/sdd-cc-only.jsonld', () => accept(MINC(RT, PTH, decide({ list: REJ2, relations: { [CC]: 'bfo:BFO_0000178' } })), [CC], 'minimal/sdd-cc-only.jsonld', null, CC_ONLY));
    const D87 = (extra) => [SK, INV, decide({ list: REJ2, ...extra }), '--checked', RT, PTH, '--previous', PREV_THINGS];
    for (const [part, extra] of [['(a) {key: ot:Organization} in a merge', { merges: [[ref(RT, 't2'), { key: ORG }]] }], ['(b) {report: R, id: t1} in a merge', { merges: [[ref(RT, 't2'), ref(RT, 't1')]] }],
      ['(c) a split of {key: ot:Organization}', { splits: [{ thing: { key: ORG }, attributes: [NAME] }] }]])
      check(`W-CS6-Δ87 ${part}`, () => refused(D87(extra), 'E-ACC-THING-ACT', ORG, 1, { exact: THING_ACT_MSG(ORG) }));
    const CTRL87 = (o) => all(deq(o.things.map((t) => t.key), [CCK + '#2'], 'things = t2 keyed th:at:Organization/Cost Center#2'), deq(noAt(thingOf(o, CCK + '#2')), noAt(replyThing(PTH, RT, 't2', CCK + '#2', ACC(BY, null))), "t2's record"),
      deq(o.mappings.map((m) => [m.key, m.about]), [[CC, CCK + '#2']], 'mappings'), deq(o.open, [NAME, ORG], 'open'), disjoint(o), mergedIntoResolves(o));
    check('W-CS6-Δ87 control (no merge)', () => acceptExact(D87({}), null, { maskM: [CC], maskT: [CCK + '#2'], inspect: CTRL87 }));
    check('W-CS6-Δ87 (d) a confirmation naming it → no effect (equal to the control)', () => {
      const c = outOf(D87({})), d = outOf(D87({ confirmations: [C({ key: ORG })] })); if (!c.o) return 'control: ' + exitIs(c.r, 0); if (!d.o) return exitIs(d.r, 0);
      const strip = (o) => canon({ ...o, things: o.things.map(noAt), mappings: o.mappings.map(noAt) });
      return all(CTRL87(d.o), deq(strip(d.o), strip(c.o), 'equal to the control'));
    });
    check('W-CS6-Δ93 a confirmation {key: ot:Organization}, no previous SDD → minimal/sdd-cc-only.jsonld', () => accept(MINC(RT, PTH, decide({ list: REJ2, relations: { [CC]: 'bfo:BFO_0000178' }, confirmations: [C({ key: ORG })] })), [CC], 'minimal/sdd-cc-only.jsonld', null, CC_ONLY));
    check('W-CS6-Δ93 (b) {report: R, id: t1} → the same SDD', () => accept(MINC(RT, PTH, decide({ list: REJ2, relations: { [CC]: 'bfo:BFO_0000178' }, confirmations: [C(ref(RT, 't1'))] })), [CC], 'minimal/sdd-cc-only.jsonld', null, CC_ONLY));
    check('W-CS6-Δ93 control (a merge naming it) → E-ACC-THING-ACT', () => refused(MINC(RT, PTH, decide({ list: REJ2, relations: { [CC]: 'bfo:BFO_0000178' }, merges: [[ref(RT, 't2'), { key: ORG }]] })), 'E-ACC-THING-ACT', ORG, 1, { exact: THING_ACT_MSG(ORG) }));

    // ---- W-CS6-Δ88, Δ89, Δ92: F5 ----
    check('W-CS6-Δ88', () => {
      const prev = J(FW('sdd-split.jsonld')), tie = J(FW('sdd-merged-tie.jsonld')), want = clone(tie);
      want.mappings = want.mappings.filter((m) => m.key !== 'at:Hardware/Purchase Cost'); want.open = ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date'];
      want.things = prev.things.filter((t) => t.key !== PC && t.key !== PD);
      want.retiredThings = [{ ...thingOf(prev, PC), mergedInto: null }, tie.retiredThings.find((t) => t.key === PD)].sort((a, b) => T.jsOrder(a.key, b.key));
      return all(deq(tie.retiredThings.find((t) => t.key === PD)?.mergedInto, PC, "fixture: W-CS6-Δ48's merge into Purchase Cost"),
        accept([FW('skeleton.jsonld'), FW('inventory.jsonld'), decide({ list: [['at:Hardware/Purchase Cost', 'reject']], merges: [[{ key: PD }, { key: PC }]] }), '--checked', FR, FP, '--previous', FW('sdd-split.jsonld')], [], want, null,
          (o) => all(deq(o.things.length, 10, 'things: the other ten'), disjoint(o), mergedIntoResolves(o))));
    });
    const MERGED = MW('sdd-merged.jsonld'), DROPPED = MW('sdd-merged-dropped.jsonld');
    check('W-CS6-Δ89 act 2 (every key rejected over minimal/sdd-merged.jsonld) → minimal/sdd-merged-dropped.jsonld', () => accept([SK, INV, decide({ list: KEYS.map((k) => [k, 'reject']) }), '--checked', RT, PTH, '--previous', MERGED], [], 'minimal/sdd-merged-dropped.jsonld', null, (o) => {
      const prev = J(MERGED);
      return all(deq([o.mappings, o.open, o.things], [[], [CC, NAME, ORG], []], 'mappings/open/things'),
        deq(o.retiredThings.map(canon), [canon({ ...thingOf(prev, ORG), mergedInto: null }), canon(prev.retiredThings.find((t) => t.key === CCK))], 'retiredThings: ot:Organization (mergedInto null) and the Cost Center thing byte-identical'),
        disjoint(o), mergedIntoResolves(o));
    }));
    check('W-CS6-Δ89 act 3 (every slot accepted over minimal/sdd-merged-dropped.jsonld)', () => acceptExact(MINC(RT, PTH, MIN_ALL({ relations: { [CC]: 'bfo:BFO_0000178' } }), '--previous', DROPPED), null, { maskM: KEYS, maskT: [ORG, CCK + '#2'], inspect: (o) => {
      const prev = J(DROPPED);
      return all(deq(o.things.map((t) => t.key), [ORG, CCK + '#2'], 'things'), deq(noAt(thingOf(o, ORG)), noAt(replyThing(PTH, RT, 't1', ORG, ACC(BY, null))), "ot:Organization: t1's record"),
        deq(noAt(thingOf(o, CCK + '#2')), noAt(replyThing(PTH, RT, 't2', CCK + '#2', ACC(BY, null))), "t2's record keyed #2"),
        deq(o.retiredThings.map(canon), [canon(prev.retiredThings.find((t) => t.key === CCK))], 'retiredThings = exactly the Cost Center thing, byte-identical'), disjoint(o), mergedIntoResolves(o));
    } }));
    check('W-CS6-Δ92', () => acceptExact(MINC(RT, PTH, decide({ list: [[CC, 'accept']] }), '--previous', DROPPED), null, { maskM: [CC], maskT: [CCK + '#2'], inspect: (o) => {
      const prev = J(DROPPED), m = mapOf(o, CC);
      return all(deq(o.mappings.map((x) => x.key), [CC], 'mappings'), deq([m.about, m.provenance, m.relation], [CCK + '#2', provOfR(RT), null], 'Cost Center'),
        deq(o.things.map((t) => t.key), [CCK + '#2'], 'things'), deq(noAt(o.things[0]), noAt(replyThing(PTH, RT, 't2', CCK + '#2', ACC(BY, null))), "t2's record"),
        deq([o.open, o.retired], [[NAME, ORG], []], 'open/retired'), deq(canon(o.retiredThings), canon(prev.retiredThings), 'retiredThings byte-identical to minimal/sdd-merged-dropped.jsonld (both entries)'), mergedIntoResolves(o));
    } }));

    // ---- W-CS6-Δ90: the version detail names `known` (R-S24) ----
    check('W-CS6-Δ90 (a version-3 --known SDD)', () => refused([...JS3_6, '--previous', W('minimal/sdd.jsonld'), '--known', W('superseded/v8/minimal/sdd.jsonld')], 'E-USAGE', undefined, 2, { exact: 'the known SDD has sddVersion 3; this release reads only sddVersion 4' }));
    check('W-CS6-Δ90 (b) both of version 3 → --previous checked first', () => refused([...JS3_6, '--previous', W('superseded/v8/minimal/sdd.jsonld'), '--known', W('superseded/v8/minimal/sdd.jsonld')], 'E-USAGE', undefined, 2, { exact: RS24_DETAIL(3) }));
    check('W-CS6-Δ90 control (W-CS6-Δ76\'s) → minimal/sdd-v2.jsonld', () => accept([...JS3_6, '--previous', W('minimal/sdd.jsonld'), '--known', W('minimal/sdd.jsonld')], [KEYS[2]], 'minimal/sdd-v2.jsonld'));

    // ---- W-CS7-Δ27: F2 at carry ----
    check('W-CS7-Δ27', () => {
      const fx = deq(rd(MW('sdd-cc-precedes.jsonld')), swap(rd(MW('sdd-cc-only.jsonld')), '"bfo:BFO_0000178"', '"bfo:BFO_0000063"'), 'fixture: sdd-cc-precedes is sdd-cc-only with the one swap');
      const x = rerun(F('jira-assets/minimal-organization.json'), MW('sdd-cc-precedes.jsonld')); if (x.r.code !== 0) return exitIs(x.r, 0); const p = x.plan();
      return all(fx, deq([p.unchanged, p.changed, p.added, p.removed], [[], [CC], [NAME, ORG], []], 'unchanged/changed/added/removed'), NSCSPEC.planMatches(p, T.expectedPlanV1(J(MW('sdd-cc-precedes.jsonld')), { inv: JSON.parse(x.inv()) })));
    });
    check('W-CS7-Δ27 C-S6 --previous minimal/sdd-cc-precedes.jsonld, no decision → nothing carried', () => acceptExact(MINC(RT, PTH, decide({ list: [] }), '--previous', MW('sdd-cc-precedes.jsonld')), null,
      { inspect: (o) => deq([o.mappings, o.things, o.retired, o.retiredThings, o.open], [[], [], [], [], [CC, NAME, ORG]], 'mappings/things/retired/retiredThings/open') }));
    check('W-CS7-Δ27 control (minimal/sdd-cc-only.jsonld)', () => { const x = rerun(F('jira-assets/minimal-organization.json'), MW('sdd-cc-only.jsonld')); if (x.r.code !== 0) return exitIs(x.r, 0); const p = x.plan();
      return deq([p.unchanged, p.changed, p.added], [[CC], [], [NAME, ORG]], 'unchanged/changed/added'); });

    // ---------------- The judge's Task D findings (2026-12-13): W-CS6-Δ94 to Δ97 (J-M6-3, J-M6-5) ----------------
    // Written by the judge (Claude, an agent) for Task E from the witness text at prop-008 ea847f4 (SDD §11, "The judge's
    // Task D findings"): each refusal is judged by its exit, its one-line {code, key} and nothing written; each file the
    // text names by its bytes; each fact the text states, asserted.
    {
      // ---- W-CS6-Δ94: key order among entries whose own `report` does not cover their key (R-S18, R-S43) ----
      const SCT = [FW('check-report-server-ct.jsonld'), FW('proposal-server-ct.txt')], S = shaOf(SCT[0]);
      const E94 = () => [E('ot:Person', 'accept', BY, T18, S), E('at:Person/Manager', 'accept', DANA, T18, S)];
      check('static: W-CS6-Δ94 full/check-report-server-ct.jsonld covers exactly ct:ot:Blade Server, ct:ot:Hard Drive and ot:Server, and is bound to full/sdd.jsonld as A and B are', () => {
        const keys = pasteObj(SCT[1]).mappings.map((m) => m.key).sort(T.jsOrder), r = J(SCT[0]);
        return all(deq(keys, ['ct:ot:Blade Server', 'ct:ot:Hard Drive', 'ot:Server'], 'the keys its reply covers'), deq([r.status, r.previousSddSha256], ['validated', shaOf(FW('sdd.jsonld'))], 'status, previousSddSha256'),
          deq([J(FA[0]).previousSddSha256, J(FB[0]).previousSddSha256], [shaOf(FW('sdd.jsonld')), shaOf(FW('sdd.jsonld'))], 'A and B bound to full/sdd.jsonld'));
      });
      check('W-CS6-Δ94 (a) both entries name S, ot:Person first in decisions → E-ACC-UNCOVERED at:Person/Manager (first in key order)', () => refused(D82(E94(), ['--checked', ...SCT]), 'E-ACC-UNCOVERED', 'at:Person/Manager'));
      check('W-CS6-Δ94 (b) the two entries in the other order → the same refusal', () => refused(D82(E94().reverse(), ['--checked', ...SCT]), 'E-ACC-UNCOVERED', 'at:Person/Manager'));
      check('W-CS6-Δ94 control (W-CS6-Δ83 (f): only ot:Person names S) → key ot:Person', () => { const e = E82(); e[0].report = S; return refused(D82(e, ['--checked', ...SCT]), 'E-ACC-UNCOVERED', 'ot:Person'); });

      // ---- W-CS6-Δ95: the same key order with no `report` member (R-S18) ----
      const D95 = (list) => [SK, INV, decide({ list }), '--checked', ...D25, '--previous', PREV_THINGS];
      check('static: W-CS6-Δ95 minimal/check-report-cost-center.jsonld covers exactly Cost Center and names minimal/sdd-things.jsonld', () => all(
        deq(pasteObj(D25[1]).mappings.map((m) => m.key), [CC], 'the keys its reply covers'), deq([J(D25[0]).status, J(D25[0]).previousSddSha256], ['validated', shaOf(PREV_THINGS)], 'status, previousSddSha256')));
      check('W-CS6-Δ95 (a) ot:Organization, Name, Cost Center accepted, none uncovered by its own report → E-ACC-UNCOVERED at:Organization/Name', () => refused(D95([[ORG, 'accept'], [NAME, 'accept'], [CC, 'accept']]), 'E-ACC-UNCOVERED', NAME));
      check('W-CS6-Δ95 (b) the first two entries in the other order → the same', () => refused(D95([[NAME, 'accept'], [ORG, 'accept'], [CC, 'accept']]), 'E-ACC-UNCOVERED', NAME));
      check('W-CS6-Δ95 control (W-CS6-Δ25\'s decisions) → minimal/sdd-merged.jsonld', () => accept([SK, INV, decide({ list: [[CC, 'accept']], merges: [[{ key: ORG }, { key: CCK }]] }), '--checked', ...D25, '--previous', PREV_THINGS], null, 'minimal/sdd-merged.jsonld'));

      // ---- W-CS6-Δ96: the same key order for E-ACC-RELATION, whatever the order of relations' members (R-S18, R-S42) ----
      const D96 = (relations) => MINC(RT, PTH, decide({ list: [[ORG, 'accept'], [NAME, 'accept'], [CC, 'reject']], relations }));
      check('W-CS6-Δ96 (a) relations {Name, Cost Center} in that order → E-ACC-RELATION at:Organization/Cost Center', () => refused(D96({ [NAME]: 'bfo:BFO_0000178', [CC]: 'bfo:BFO_0000178' }), 'E-ACC-RELATION', CC));
      check('W-CS6-Δ96 (b) the two members in the other order → the same', () => refused(D96({ [CC]: 'bfo:BFO_0000178', [NAME]: 'bfo:BFO_0000178' }), 'E-ACC-RELATION', CC));
      check('W-CS6-Δ96 control (W-CS6-Δ26: Name\'s relation alone, Cost Center accepted) → key at:Organization/Name', () => refused(MINC(RT, PTH, MIN_ALL({ relations: { [NAME]: 'bfo:BFO_0000178' } })), 'E-ACC-RELATION', NAME));

      // ---- W-CS6-Δ97: a thing reference by key to a thing of the previous SDD that this act does not write (R-S38, R-S39, R-S40) ----
      const P97 = MW('proposal-org-cc-new.txt'), R97 = MW('check-report-org-cc-new.jsonld'), PR97 = MW('prompt-org-cc-known.txt');
      const D97 = (extra) => [...V2, decide({ list: [[CC, 'accept']], ...extra }), '--checked', R97, P97, '--previous', PREV_THINGS];
      const pre = (p, h) => (shaOf(p).startsWith(h) ? true : `${relp(p)}: sha256 ${shaOf(p).slice(0, 8)}…, the text cites ${h}`);
      check('static: W-CS6-Δ97 minimal/proposal-org-cc-new.txt is minimal/proposal-org-cc-known.txt with the two changes the text states (df82aa7b)', () => {
        const k = rd(MW('proposal-org-cc-known.txt')), c = rd(MW('proposal-cost-center-new.txt')); const i = c.indexOf('"things": ['); let d = 0, j = i + 10;
        for (; j < c.length; j++) { if (c[j] === '[') d++; else if (c[j] === ']' && --d === 0) break; }
        const want = k.split('"things": []').length === 2 && k.split(`"about": "${CCK}"`).length === 2 ? k.replace('"things": []', c.slice(i, j + 1)).replace(`"about": "${CCK}"`, '"about": "t1"') : null;
        return all(want === null ? 'harness: minimal/proposal-org-cc-known.txt does not hold each replaced text once' : deq(rd(P97) === want, true, 'the paste\'s bytes'), pre(P97, 'df82aa7b'), pre(PR97, '0dde77ea'),
          deq(pasteObj(P97).things.map((t) => [t.id, t.class, t.label, t.evidence]), [['t1', 'cco:ont00001180', 'a cost center', [CC]]], 'its one new thing t1'));
      });
      check('W-CS6-Δ97 chain: C-S4 on minimal/skeleton-v2.jsonld, minimal/prompt-org-cc-known.txt and the paste → minimal/check-report-org-cc-new.jsonld (5c47d16d; validated, no error or warning, previousSddSha256 of minimal/sdd-things.jsonld)', () => {
        const c = sdd('check', V2[0], PR97, P97); if (c.code !== 0) return 'C-S4: ' + exitIs(c, 0); const rep = JSON.parse(c.out);
        return all(sameFile(c.out, R97), pre(R97, '5c47d16d'), deq([rep.status, rep.errors, rep.warnings, rep.previousSddSha256], ['validated', [], [], shaOf(PREV_THINGS)], 'report'),
          deq((knownLines(rd(PR97)) || []).map((l) => JSON.parse(l).key), [ORG, CCK], 'the prompt\'s KNOWN lines'));
      });
      check('W-CS6-Δ97 a confirmation {key: th:at:Organization/Cost Center} (reopened, not written; t1 takes the key) → E-ACC-THING-ACT with that key, nothing written', () => refused(D97({ confirmations: [C({ key: CCK })] }), 'E-ACC-THING-ACT', CCK));
      check('W-CS6-Δ97 (b) a merge [{key: th:at:Organization/Cost Center}, {key: ot:Organization}] in its place → the same refusal', () => refused(D97({ merges: [[{ key: CCK }, { key: ORG }]] }), 'E-ACC-THING-ACT', CCK));
      const SDD97 = (o) => { const prev = J(PREV_THINGS), m = mapOf(o, CC);
        return all(...[ORG, NAME].map((k) => deq(canon(mapOf(o, k)), canon(mapOf(prev, k)), `${k}'s mapping byte-identical to minimal/sdd-things.jsonld's (carried)`)),
          deq(canon(thingOf(o, ORG)), canon(thingOf(prev, ORG)), 'the thing ot:Organization byte-identical (carried)'),
          deq([m.provenance, m.about, m.role, m.iceClass, m.relation, m.acceptance?.by], [provOfR(R97), CCK, 'designates', 'cco:ont00000077', null, BY], 'Cost Center\'s mapping'),
          deq(o.things.map((t) => t.key), [ORG, CCK], 'things = exactly ot:Organization and th:at:Organization/Cost Center'),
          deq(noAt(thingOf(o, CCK)), noAt(replyThing(P97, R97, 't1', CCK, ACC(BY, null))), "th:at:Organization/Cost Center is t1's record"),
          deq([o.open, o.retired, o.retiredThings], [[], [], []], 'open/retired/retiredThings'), disjoint(o)); };
      check('W-CS6-Δ97 control 1 (no confirmations) → minimal/sdd-org-cc-new.jsonld (8e637d8a; acceptance.at masked)', () => all(pre(MW('sdd-org-cc-new.jsonld'), '8e637d8a'), acceptExact(D97({}), 'minimal/sdd-org-cc-new.jsonld', { maskM: [CC], maskT: [CCK], inspect: SDD97 })));
      check('W-CS6-Δ97 control 2 (the entry names t1 by {report: R, id: t1}) → the same SDD (t1 is not information content: no effect)', () => acceptExact(D97({ confirmations: [C(ref(R97, 't1'))] }), 'minimal/sdd-org-cc-new.jsonld', { maskM: [CC], maskT: [CCK], inspect: SDD97 }));
      // ---------------- The registrar's rulings of 2026-12-14: W-CS6-Δ98 to Δ104 ----------------
      // Written by the judge (Claude, an agent) for Task F from the witness text at prop-008 68d836f (SDD §15, the
      // rulings on Q-D1 option C, the tie option A, malformed nullEquivalents, R-S39's key, J-M6-6): each refusal by
      // its exit, its one-line {code, key} (and the message where the text gives it) and nothing written; each file
      // the text names by its bytes and its sha256 prefix; each fact the text states, asserted.
      const REJ_ORG = [[ORG, 'reject'], [NAME, 'accept'], [CC, 'accept']];

      // ---- W-CS6-Δ98: a type rejected, an attribute about its reply referent accepted (Q-D1 C; R-S35, R-S39) ----
      check('static: W-CS6-Δ98 minimal/proposal-things.txt: t1 is ot:Organization\'s referent, Name is about t1, Cost Center about t2', () => {
        const ms = pasteObj(PTH).mappings; return deq([ms.find((m) => m.key === ORG)?.referent, ms.find((m) => m.key === NAME)?.about, ms.find((m) => m.key === CC)?.about], ['t1', 't1', 't2'], 'referent/about'); });
      check('W-CS6-Δ98 ot:Organization rejected, Name and Cost Center accepted (W-CS6-Δ21\'s relations) → E-ACC-ABOUT at:Organization/Name, nothing written', () =>
        refused(MINC(RT, PTH, decide({ list: REJ_ORG, relations: { [CC]: 'bfo:BFO_0000178' } })), 'E-ACC-ABOUT', NAME));
      check('W-CS6-Δ98 (b) with merges [[{R, t2}, {R, t1}]] → E-ACC-THING-ACT ot:Organization, W-CS6-Δ87\'s message exactly (it precedes E-ACC-ABOUT)', () =>
        refused(MINC(RT, PTH, decide({ list: REJ_ORG, relations: { [CC]: 'bfo:BFO_0000178' }, merges: [[ref(RT, 't2'), ref(RT, 't1')]] })), 'E-ACC-THING-ACT', ORG, 1, { exact: THING_ACT_MSG(ORG) }));
      check('W-CS6-Δ98 control 1 (W-CS6-Δ21: the type accepted) → minimal/sdd-things.jsonld', () => accept(MINC(RT, PTH, MIN_ALL({ relations: { [CC]: 'bfo:BFO_0000178' } })), null, 'minimal/sdd-things.jsonld'));
      check('W-CS6-Δ98 control 2 (W-CS6-Δ86\'s control: Name rejected with its type) → minimal/sdd-cc-only.jsonld', () => accept(MINC(RT, PTH, decide({ list: REJ2, relations: { [CC]: 'bfo:BFO_0000178' } })), [CC], 'minimal/sdd-cc-only.jsonld', null, CC_ONLY));

      // ---- W-CS6-Δ99: the same with an information-content referent, confirmed (Q-D1 C; R-S35, R-S38, R-S39) ----
      const SW = 'ot:Software', SW5 = ['at:Software/Last Scanned', 'at:Software/Name', 'at:Software/Notes', 'at:Software/Vendor Site', 'at:Software/Version'];
      const D99 = (extra) => [FW('skeleton.jsonld'), FW('inventory.jsonld'), decide({ list: FULL_KEYS().map((k) => [k, k === SW ? 'reject' : 'accept']), ...extra }), '--checked', RAG, FW('proposal-agent.txt')];
      check('static: W-CS6-Δ99 full/proposal-agent.txt: t9 (cco:ont00000853) is ot:Software\'s referent, and exactly the five attributes are about it', () => {
        const o = pasteObj(FW('proposal-agent.txt')); return all(deq(o.things.find((t) => t.id === 't9')?.class, 'cco:ont00000853', "t9's class"), deq(o.mappings.find((m) => m.key === SW)?.referent, 't9', "ot:Software's referent"),
          deq(o.mappings.filter((m) => m.about === 't9').map((m) => m.key).sort(T.jsOrder), SW5, 'the attributes about t9')); });
      check('W-CS6-Δ99 ot:Software rejected, every other key accepted, C({R, t9}) → E-ACC-ABOUT at:Software/Last Scanned (first in key order), nothing written', () => refused(D99({ confirmations: [C(ref(RAG, 't9'))] }), 'E-ACC-ABOUT', SW5[0]));
      check('W-CS6-Δ99 (b) without confirmations → the same refusal, not E-ACC-UNCONFIRMED', () => refused(D99({}), 'E-ACC-ABOUT', SW5[0]));
      check('W-CS6-Δ99 (c) the entry\'s thing {key: ot:Software} → the same refusal', () => refused(D99({ confirmations: [C({ key: SW })] }), 'E-ACC-ABOUT', SW5[0]));
      check('W-CS6-Δ99 control (W-CS6-Δ28: the type accepted) → full/sdd-agent.jsonld', () => accept([FW('skeleton.jsonld'), FW('inventory.jsonld'), FULL_ALL({ confirmations: [C(ref(RAG, 't9'))] }), '--checked', RAG, FW('proposal-agent.txt')], null, 'full/sdd-agent.jsonld'));

      // ---- W-CS6-Δ100: the same with a known referent (Q-D1 C; R-S35, R-S39, R-S40) ----
      const E100 = () => [E(ORG, 'reject', BY, T10), E81[1], E81[2]];
      const D100 = (extra = {}) => [...V4, decideE({ entries: E100(), ...extra }), ...D81, '--previous', PREV_THINGS];
      check('static: W-CS6-Δ100 minimal/proposal-two-known.txt: ot:Organization names the known ot:Organization as its referent, and Name is about it', () => {
        const ms = pasteObj(D81[2]).mappings; return deq([ms.find((m) => m.key === ORG)?.referent, ms.find((m) => m.key === NAME)?.about, ms.find((m) => m.key === CC)?.about], [ORG, ORG, CCK], 'referent/about'); });
      check('W-CS6-Δ100 ot:Organization\'s entry reject (Aaron Damiano, 10:00) → E-ACC-ABOUT at:Organization/Name, nothing written', () => refused(D100(), 'E-ACC-ABOUT', NAME));
      check('W-CS6-Δ100 (b) with a confirmation {key: ot:Organization} (Aaron Damiano, 10:00) → the same refusal (no effect, F3)', () => refused(D100({ confirmations: [{ thing: { key: ORG }, by: BY, at: T10 }] }), 'E-ACC-ABOUT', NAME));
      check('W-CS6-Δ100 control (W-CS6-Δ81: the type accepted) → minimal/sdd-two-known.jsonld', () => acceptExact([...V4, decideE({ entries: E81 }), ...D81, '--previous', PREV_THINGS], 'minimal/sdd-two-known.jsonld'));

      // ---- W-CS6-Δ101: the tie between covering reports of one round (the tie, option A; R-S18, R-S43) ----
      const D101 = (entries, aFirst) => [FW('skeleton.jsonld'), FW('inventory.jsonld'), decideE({ entries }), '--checked', ...(aFirst ? FA : FB), '--checked', ...(aFirst ? FB : FA), '--previous', FW('sdd.jsonld')];
      const E101 = () => [E('ot:Person', 'accept', BY, T18), E('at:Person/Manager', 'accept', DANA, T18)];
      const TIE = (from, rationale) => (o) => { const two = J(FW('sdd-person-two-replies.jsonld')), pr = provOfR(from[0]), p = pasteObj(from[1]), t1 = p.things.find((t) => t.id === p.mappings.find((m) => m.key === 'ot:Person').referent);
        const rest = (x) => canon({ ...x, mappings: x.mappings.filter((m) => m.key !== 'ot:Person' && m.key !== 'at:Person/Manager'), things: x.things.filter((t) => t.key !== 'ot:Person') });
        return all(deq([mapOf(o, 'ot:Person').provenance, mapOf(o, 'at:Person/Manager').provenance], [pr, pr], 'both mappings\' provenance'),
          deq(['ot:Person', 'at:Person/Manager'].map((k) => mapOf(o, k).rationale), ['ot:Person', 'at:Person/Manager'].map((k) => p.mappings.find((m) => m.key === k).rationale), 'both mappings\' rationale from that reply'),
          deq([thingOf(o, 'ot:Person')?.rationale, thingOf(o, 'ot:Person')?.provenance], [rationale, pr], "the thing ot:Person: that reply's t1"), deq(t1?.rationale, rationale, 'fixture: the reply\'s t1 rationale'),
          deq(rest(o), rest(two), 'every other member as in full/sdd-person-two-replies.jsonld')); };
      check('static: W-CS6-Δ101 A and B validated, round 1, covering the same four keys, bound to full/sdd.jsonld', () => {
        const ks = (p) => pasteObj(p).mappings.map((m) => m.key).sort(T.jsOrder);
        return all(deq([FA, FB].map(([r]) => [J(r).status, J(r).round, J(r).previousSddSha256]), [['validated', 1, shaOf(FW('sdd.jsonld'))], ['validated', 1, shaOf(FW('sdd.jsonld'))]], 'status/round/previousSddSha256'),
          deq(ks(FA[1]), ks(FB[1]), 'the same keys'), deq(ks(FA[1]).length, 4, 'four keys'), pre(FW('sdd-person-tie-a.jsonld'), '8dc5060b'), pre(FW('sdd-person-tie-b.jsonld'), '53108825')); });
      check('W-CS6-Δ101 (a) entries with no report, A supplied first → full/sdd-person-tie-a.jsonld (both mappings and the thing from A)', () =>
        acceptExact(D101(E101(), true), 'full/sdd-person-tie-a.jsonld', { inspect: TIE(FA, 'Reply a (a test of a wrong reading): the Person type classified as an organization.') }));
      check('W-CS6-Δ101 (b) the two --checked pairs in the other order → full/sdd-person-tie-b.jsonld (both mappings and the thing from B)', () =>
        acceptExact(D101(E101(), false), 'full/sdd-person-tie-b.jsonld', { inspect: TIE(FB, 'Reply b (a test of a wrong reading): the Person type classified as an organization.') }));
      check('W-CS6-Δ101 (c) W-CS6-Δ82\'s entries, each with its report, pairs B first → full/sdd-person-two-replies.jsonld (an entry\'s report overrides the first supplied)', () =>
        acceptExact(D101(E82(), false), 'full/sdd-person-two-replies.jsonld'));
      check('W-CS6-Δ101 control (W-CS6-Δ82) → full/sdd-person-two-replies.jsonld', () => acceptExact(D82(E82()), 'full/sdd-person-two-replies.jsonld'));

      // ---- W-CS6-Δ102: a malformed nullEquivalents, alone and with other faults (R-S15, R-S18, R-S43) ----
      const NE_NAMES = (k) => `nullEquivalents names ${k}, which is not an attribute decided "accept" in these decisions`, NE_OBJ = 'nullEquivalents must be an object';
      const ACC_ALL95 = [[ORG, 'accept'], [NAME, 'accept'], [CC, 'accept']];
      const D102_95 = (nullEquivalents) => [SK, INV, decide({ list: ACC_ALL95, nullEquivalents }), '--checked', ...D25, '--previous', PREV_THINGS];
      const D102_N = (nullEquivalents, list = [[ORG, 'accept'], [NAME, 'reject'], [CC, 'accept']]) => [SK, INV, decisions(list, nullEquivalents), ...R1];
      for (const [part, args, msg] of [
        ['(a) W-CS6-Δ95\'s command with {ot:Organization: ["N/A"]} (before E-ACC-UNCOVERED)', D102_95({ [ORG]: ['N/A'] }), NE_NAMES(ORG)],
        ['(b) the same with nullEquivalents []', D102_95([]), NE_OBJ],
        ['(c) the same with {Cost Center: "N/A"}', D102_95({ [CC]: 'N/A' }), `nullEquivalents gives ${CC} a value that is not an array of strings`],
        ['(d) W-CS6-N\'s inputs, Name reject, {ot:Organization, Name} in that member order → Name, first in key order', D102_N({ [ORG]: ['N/A'], [NAME]: ['-'] }), NE_NAMES(NAME)],
        ['(e) its members in the other order → the same', D102_N({ [NAME]: ['-'], [ORG]: ['N/A'] }), NE_NAMES(NAME)],
        ['(f) W-CS6-Δ8\'s inputs (wrong skeleton) with nullEquivalents [] (before the binding)', [MW('skeleton-v2.jsonld'), INV, decisions(ACCEPT3, []), ...R1], NE_OBJ],
        ['(g) W-CS6-N\'s inputs with confirmations "x" and nullEquivalents [] (confirmations first)', [SK, INV, tmp('decisions.json', JSON.stringify({ by: BY, decisions: ACCEPT3.map(([key, decision]) => ({ key, decision })), nullEquivalents: [], confirmations: 'x' })), ...R1], 'confirmations must be an array'],
      ]) check(`W-CS6-Δ102 ${part} → exit 2, E-USAGE, message exactly`, () => refused(args, 'E-USAGE', undefined, 2, { exact: msg }));
      check('W-CS6-Δ102 control 1 (W-CS6-Δ4: a well-formed nullEquivalents) → exit 0, minimal/sdd.jsonld with Cost Center\'s ["-", "N/A"]', () => accept([SK, INV, decisions(ACCEPT3, { [CC]: ['N/A', '-'] }), ...R1], KEYS, 'minimal/sdd.jsonld', (w) => { mapOf(w, CC).nullEquivalents = ['-', 'N/A']; }));
      check('W-CS6-Δ102 control 2 (W-CS6-Δ95 with nullEquivalents {}) → E-ACC-UNCOVERED at:Organization/Name', () => refused(D102_95({}), 'E-ACC-UNCOVERED', NAME));

      // ---- W-CS6-Δ103: which clause gives E-ACC-THING-ACT's key (R-S39) ----
      check('static: W-CS6-Δ103 the reply of W-CS6-Δ97 has no thing t9; full/proposal-things.txt\'s t1 and t2 are the referents of ot:Organization and ot:Person', () => {
        const fp = pasteObj(FP).mappings; return all(deq(pasteObj(P97).things.some((t) => t.id === 't9'), false, 'a t9 in the reply'),
          deq([fp.find((m) => m.key === ORG)?.referent, fp.find((m) => m.key === 'ot:Person')?.referent], ['t1', 't2'], 'referents')); });
      check('W-CS6-Δ103 (a) W-CS6-Δ97 (b): [{key: th:at:Organization/Cost Center}, {key: ot:Organization}] → key th:at:Organization/Cost Center (the reference that names no thing)', () => refused(D97({ merges: [[{ key: CCK }, { key: ORG }]] }), 'E-ACC-THING-ACT', CCK));
      check('W-CS6-Δ103 (b) the pair in the other order → the same key', () => refused(D97({ merges: [[{ key: ORG }, { key: CCK }]] }), 'E-ACC-THING-ACT', CCK));
      check('W-CS6-Δ103 (c) W-CS6-Δ97\'s inputs with [{key: ot:Organization}, {R, t9}] (no t9) in place of the confirmation → key null', () => refused(D97({ merges: [[{ key: ORG }, ref(R97, 't9')]] }), 'E-ACC-THING-ACT', null));
      check('W-CS6-Δ103 (d) both references resolve: W-CS6-Δ44 (two referents) → key ot:Organization, the earlier', () => refused(FULLC(FULL_ALL({ confirmations: [C(ref(FR, 't9'))], merges: [[ref(FR, 't1'), ref(FR, 't2')]] })), 'E-ACC-THING-ACT', ORG));
      check('W-CS6-Δ103 (e) its pair in the other order → the same key', () => refused(FULLC(FULL_ALL({ confirmations: [C(ref(FR, 't9'))], merges: [[ref(FR, 't2'), ref(FR, 't1')]] })), 'E-ACC-THING-ACT', ORG));
      // (f)-(j), added 2026-12-14 on the correction to the ruling's words (prop-008 ec46391): one reference unresolved and the
      // other F3's → the unresolved reference keys the refusal, and the message is not F3's (R-S39 as corrected)
      const notF3 = (args, key) => { const out = join(TMP, `${n++}-never.jsonld`), r = sdd('accept', ...args, '--out', out); const base = all(exitIs(r, 1), stderrIs(r, 'E-ACC-THING-ACT'), nothing(r, out)); if (base !== true) return base;
        const o = JSON.parse(r.err.split(String.fromCharCode(10)).filter(Boolean)[0]); return all(deq(o.key, key, 'refusal key'), o.message === THING_ACT_MSG(ORG) ? `the message is F3's: ${JSON.stringify(o.message)}` : true); };
      const D98b = (merges) => MINC(RT, PTH, decide({ list: REJ_ORG, relations: { [CC]: 'bfo:BFO_0000178' }, merges }));
      check("static: W-CS6-Δ103 (f) minimal/proposal-things.txt has no thing t9", () => deq((pasteObj(PTH).things || []).some((t) => t.id === 't9'), false, 'a thing t9'));
      check("W-CS6-Δ103 (f) W-CS6-Δ98 (b)'s act with [{R, t9}, {R, t1}] (t9 no thing; t1 the rejected ot:Organization's referent) → key null, the message not F3's", () => notF3(D98b([[ref(RT, 't9'), ref(RT, 't1')]]), null));
      check("W-CS6-Δ103 (g) the pair in the other order → the same", () => notF3(D98b([[ref(RT, 't1'), ref(RT, 't9')]]), null));
      check("W-CS6-Δ103 (h) the same act with [{key: th:at:Organization/Cost Center}, {key: ot:Organization}] (no previous SDD) → key th:at:Organization/Cost Center, the message not F3's", () => notF3(D98b([[{ key: CCK }, { key: ORG }]]), CCK));
      check("W-CS6-Δ103 (i) the pair in the other order → the same", () => notF3(D98b([[{ key: ORG }, { key: CCK }]]), CCK));
      check("W-CS6-Δ103 (j) control: W-CS6-Δ98 (b) itself ([{R, t2}, {R, t1}], t2 resolving) → key ot:Organization with F3's message", () => refused(D98b([[ref(RT, 't2'), ref(RT, 't1')]]), 'E-ACC-THING-ACT', ORG, 1, { exact: THING_ACT_MSG(ORG) }));
      check('W-CS6-Δ103 control (W-CS6-Δ97\'s control 1, no merge) → minimal/sdd-org-cc-new.jsonld', () => acceptExact(D97({}), 'minimal/sdd-org-cc-new.jsonld', { maskM: [CC], maskT: [CCK], inspect: SDD97 }));

      // ---- W-CS6-Δ104: a known thing merged into a reply's referent, and a later reply's attribute about it (J-M6-6; R-S38, R-S39, R-S40, R-S43) ----
      const ICE = MW('sdd-thing-ice.jsonld'), PR104 = MW('prompt-org-cc-ice.txt'), PA = MW('proposal-org-new-cc-ice-a.txt'), PB = MW('proposal-org-new-cc-ice-b.txt');
      const RA = MW('check-report-org-new-cc-ice-a.jsonld'), RB = MW('check-report-org-new-cc-ice-b.jsonld'), M104 = MW('sdd-org-merged-known.jsonld');
      const T14 = (hm) => `2026-12-14T${hm}:00Z`;
      const D104 = ({ conf = true, merge = true } = {}) => [...V2, decideE({ entries: [E(ORG, 'accept', BY, T14('10:02'), shaOf(RA)), E(CC, 'accept', BY, T14('10:03'), shaOf(RB))],
        ...(conf ? { confirmations: [{ thing: { key: CCK }, by: BY, at: T14('10:00') }] } : {}), ...(merge ? { merges: [{ pair: [{ report: shaOf(RA), id: 't1' }, { key: CCK }], by: BY, at: T14('10:01') }] } : {}) }),
        '--checked', RA, PA, '--checked', RB, PB, '--previous', ICE];
      check('static: W-CS6-Δ104 the replies: A is minimal/proposal-org-cc-known.txt with things = exactly t1 as stated and ot:Organization\'s referent t1, in that file\'s layout (3d57234a); B is A\'s bytes with t1\'s label changed (529b5738)', () => {
        const k = JSON.parse(rd(MW('proposal-org-cc-known.txt'))); k.things = [{ id: 't1', class: 'cco:ont00001180', label: 'an organizational unit', evidence: [ORG], rationale: 'Each record is about one organizational unit.' }];
        k.mappings.find((m) => m.key === ORG).referent = 't1'; const wantA = JSON.stringify(k, null, 2) + '\n', a = rd(PA);
        return all(deq(rd(MW('proposal-org-cc-known.txt')) === JSON.stringify(JSON.parse(rd(MW('proposal-org-cc-known.txt'))), null, 2) + '\n', true, "harness: minimal/proposal-org-cc-known.txt's layout is two-space JSON with one final LF"),
          deq(a === wantA, true, "reply A's bytes"), deq(a.split('"label": "an organizational unit"').length, 2, 'the label occurs once in A'),
          deq(rd(PB) === a.replace('"label": "an organizational unit"', '"label": "an organizational unit of the company"'), true, "reply B's bytes"), pre(PA, '3d57234a'), pre(PB, '529b5738')); });
      check('W-CS6-Δ104 chain: C-S3 on skeleton-v2, inventory-v2 --keys [Cost Center, ot:Organization] --previous minimal/sdd-thing-ice.jsonld → minimal/prompt-org-cc-ice.txt (6a622e76; two DATA, two KNOWN lines, the second classed cco:ont00000965; previous: its sha256); C-S4 on each paste → the two reports (63e3b078, 158be4c9; validated, no error)', () => {
        const { p, text } = promptOf(...V2, ['--keys', tmp('k.json', JSON.stringify([CC, ORG])), '--previous', ICE]); if (p.code !== 0) return 'C-S3: ' + exitIs(p, 0);
        const kl = (knownLines(text) || []).map((l) => JSON.parse(l)), prevLine = (text.match(/\nprevious: ([^\n]*)\n/) || [])[1];
        const chk = (paste, rep) => { const c = sdd('check', V2[0], PR104, paste); if (c.code !== 0) return 'C-S4: ' + exitIs(c, 0); const o = JSON.parse(c.out);
          return all(sameFile(c.out, rep), deq([o.status, o.errors, o.previousSddSha256, o.promptSha256, o.proposalSha256], ['validated', [], shaOf(ICE), shaOf(PR104), shaOf(paste)], `${relp(rep)}`)); };
        return all(sameFile(text, PR104), pre(PR104, '6a622e76'), deq(dataLines(text).length, 2, 'DATA lines'), deq(kl.map((x) => x.key), [ORG, CCK], 'KNOWN lines'), deq(kl[1]?.class, 'cco:ont00000965', 'the second KNOWN line\'s class'),
          deq(prevLine, shaOf(ICE), 'the previous: line'), chk(PA, RA), chk(PB, RB), pre(RA, '63e3b078'), pre(RB, '158be4c9'), deq(shaOf(RA) !== shaOf(RB), true, 'two different replies'));
      });
      const SDD104 = (o) => { const prev = J(ICE), a = pasteObj(PA), t = thingOf(o, ORG), mo = mapOf(o, ORG), mc = mapOf(o, CC);
        return all(deq(o.things.map((x) => x.key), [ORG], 'things = exactly ot:Organization'),
          deq(t && [t.class, t.label, t.evidence, t.rationale, t.splitFrom, t.provenance, t.acceptance, t.confirmation], ['cco:ont00001180', 'an organizational unit', [CC, ORG], a.things[0].rationale, null, provOfR(RA), ACC(BY, T14('10:03')), null], "the survivor, A's t1 (evidence the union; acceptance Cost Center's, 10:03; confirmation null)"),
          deq(mo && [mo.provenance, mo.referentClass, mo.acceptance], [provOfR(RA), 'cco:ont00001180', ACC(BY, T14('10:02'))], "ot:Organization's mapping"),
          deq(canon(mapOf(o, NAME)), canon(mapOf(prev, NAME)), "Name's mapping byte-identical to minimal/sdd-thing-ice.jsonld's"), deq(mapOf(o, NAME)?.about, ORG, "Name about ot:Organization"),
          deq(mc && [mc.provenance, mc.about, mc.role, mc.iceClass, mc.relation, mc.nullEquivalents, mc.acceptance], [provOfR(RB), ORG, 'designates', 'cco:ont00000077', null, [], ACC(BY, T14('10:03'))], "Cost Center's mapping (B's, re-pointed to the survivor)"),
          deq(o.retiredThings, [{ ...thingOf(prev, CCK), mergedInto: ORG }], 'retiredThings = exactly the known thing, mergedInto ot:Organization'),
          deq([o.open, o.retired], [[], []], 'open/retired'), disjoint(o), mergedIntoResolves(o)); };
      check('W-CS6-Δ104 the confirmation, the merge {A, t1} with {key: th:at:Organization/Cost Center}, ot:Organization from A and Cost Center from B → minimal/sdd-org-merged-known.jsonld (e74810dc) byte for byte', () =>
        all(pre(M104, 'e74810dc'), acceptExact(D104(), 'minimal/sdd-org-merged-known.jsonld', { inspect: SDD104 })));
      check('W-CS6-Δ104 (b) without confirmations → the same SDD byte for byte', () => acceptExact(D104({ conf: false }), 'minimal/sdd-org-merged-known.jsonld', { inspect: SDD104 }));
      check('W-CS6-Δ104 (c) without confirmations and merges → E-ACC-UNCONFIRMED th:at:Organization/Cost Center, nothing written', () => refused(D104({ conf: false, merge: false }), 'E-ACC-UNCONFIRMED', CCK));

      // ---------------- The registrar's review of `c9204a6` (2026-12-14): W-CS6-Δ105, W-CS6-Δ106, SDD §11's ten files ----------------
      // Written by the judge (Claude, an agent) for Task J from the witness text at prop-008 5b46b00 (R-S39's clause on two
      // unresolved {key} references; W-CS6-Δ105, Δ106; SDD §11, "Added 2026-12-14 on the registrar's review of c9204a6").
      // Each refusal by its exit, its {code, key}, that its message is not F3's, and nothing written; each file by its bytes,
      // rebuilt from the text, and its sha256 prefix; each fact the witness states, asserted.
      const NAMEK = 'th:at:Organization/Name', LOCK = 'th:at:Organization/Location';
      const F3_RE = /the referent of a type this act rejects/;
      const unresolvedKey = (args, key) => { const out = join(TMP, `${n++}-never.jsonld`), r = sdd('accept', ...args, '--out', out); const base = all(exitIs(r, 1), stderrIs(r, 'E-ACC-THING-ACT'), nothing(r, out)); if (base !== true) return base;
        const o = JSON.parse(r.err.split(String.fromCharCode(10)).filter(Boolean)[0]); return all(deq(o.key, key, 'refusal key'), F3_RE.test(String(o.message)) ? `the message is F3's: ${JSON.stringify(o.message)}` : true); };
      const D105a = (pair) => MINC(RT, PTH, MIN_ALL({ relations: { [CC]: 'bfo:BFO_0000178' }, merges: [pair] }));
      check('static: W-CS6-Δ105 key order: th:at:Organization/Location and th:at:Organization/Cost Center each come before th:at:Organization/Name (UTF-16 code units); W-CS6-Δ21\'s act writes exactly ot:Organization and th:at:Organization/Cost Center; minimal/sdd-things.jsonld holds th:at:Organization/Cost Center and no th:at:Organization/Name', () => all(
        deq([LOCK < NAMEK, CCK < NAMEK, [NAMEK, LOCK].sort(T.jsOrder)[0], [NAMEK, CCK].sort(T.jsOrder)[0]], [true, true, LOCK, CCK], 'key order'),
        deq(J(MW('sdd-things.jsonld')).things.map((t) => t.key), [ORG, CCK], "minimal/sdd-things.jsonld's things (W-CS6-Δ21's SDD, and Δ105 (c)'s previous SDD)")));
      check('W-CS6-Δ105 (a) W-CS6-Δ21\'s act with [{key: th:at:Organization/Name}, {key: th:at:Organization/Location}] → key th:at:Organization/Location (the earlier key, second in the pair), not F3\'s, nothing written', () => unresolvedKey(D105a([{ key: NAMEK }, { key: LOCK }]), LOCK));
      check('W-CS6-Δ105 (b) the pair in the other order → the same key', () => unresolvedKey(D105a([{ key: LOCK }, { key: NAMEK }]), LOCK));
      check('W-CS6-Δ105 (c) W-CS6-Δ97 (b)\'s act with [{key: th:at:Organization/Name}, {key: th:at:Organization/Cost Center}] → key th:at:Organization/Cost Center (the earlier key, second in the pair), not F3\'s, nothing written', () => unresolvedKey(D97({ merges: [[{ key: NAMEK }, { key: CCK }]] }), CCK));
      check('W-CS6-Δ105 (d) the pair in the other order → the same key', () => unresolvedKey(D97({ merges: [[{ key: CCK }, { key: NAMEK }]] }), CCK));
      check('W-CS6-Δ105 control (W-CS6-Δ103 (a)): one reference unresolved, the other resolving → the unresolved one\'s key, although the other key is earlier', () => refused(D97({ merges: [[{ key: CCK }, { key: ORG }]] }), 'E-ACC-THING-ACT', CCK));
      check('W-CS6-Δ105 control (W-CS6-Δ103 (b)): the pair in the other order → the same key', () => refused(D97({ merges: [[{ key: ORG }, { key: CCK }]] }), 'E-ACC-THING-ACT', CCK));

      // ---- W-CS6-Δ106: a known thing confirmed with no reply of its own and accepted on a later reply (Q-M7-1; R-S38, R-S39, R-S43) ----
      const CONF106 = MW('sdd-org-cc-ice-confirmed.jsonld');
      const D106 = ({ conf = true } = {}) => [...V2, decideE({ entries: [E(ORG, 'accept', BY, T14('10:02'), shaOf(RB)), E(CC, 'accept', BY, T14('10:03'), shaOf(RB))],
        ...(conf ? { confirmations: [{ thing: { key: CCK }, by: BY, at: T14('10:00') }] } : {}) }), '--checked', RB, PB, '--previous', ICE];
      const SDD106 = (o) => { const prev = J(ICE), b = pasteObj(PB), t = thingOf(o, ORG), k = thingOf(o, CCK), mo = mapOf(o, ORG), mc = mapOf(o, CC);
        return all(deq(o.things.map((x) => x.key), [ORG, CCK], 'things = exactly ot:Organization and th:at:Organization/Cost Center'),
          deq(t && [t.class, t.label, t.evidence, t.rationale, t.splitFrom, t.provenance, t.acceptance, t.confirmation], ['cco:ont00001180', 'an organizational unit of the company', [ORG], b.things[0].rationale, null, provOfR(RB), ACC(BY, T14('10:02')), null], "ot:Organization: B's t1, with B's provenance, acceptance 10:02, confirmation null"),
          deq(k && canon(k), canon({ ...thingOf(prev, CCK), acceptance: ACC(BY, T14('10:03')), confirmation: { by: BY, at: T14('10:00') } }), "th:at:Organization/Cost Center: its record in minimal/sdd-thing-ice.jsonld with acceptance 10:03 and the entry's confirmation"),
          deq(mo && [mo.provenance, mo.referentClass, mo.acceptance], [provOfR(RB), 'cco:ont00001180', ACC(BY, T14('10:02'))], "ot:Organization's mapping"),
          deq(canon(mapOf(o, NAME)), canon(mapOf(prev, NAME)), "Name's mapping byte-identical to minimal/sdd-thing-ice.jsonld's"), deq(mapOf(o, NAME)?.about, ORG, 'Name about ot:Organization'),
          deq(mc && [mc.provenance, mc.about, mc.role, mc.iceClass, mc.relation, mc.nullEquivalents, mc.acceptance], [provOfR(RB), CCK, 'designates', 'cco:ont00000077', null, [], ACC(BY, T14('10:03'))], "Cost Center's mapping (B's, about the known thing)"),
          deq([o.open, o.retired, o.retiredThings], [[], [], []], 'open/retired/retiredThings'), disjoint(o)); };
      check('static: W-CS6-Δ106 its one reply B is bound to minimal/sdd-thing-ice.jsonld; th:at:Organization/Cost Center there is classed cco:ont00000965 (information content)', () => all(
        deq(J(RB).previousSddSha256, shaOf(ICE), "B's report's previousSddSha256"), deq(thingOf(J(ICE), CCK)?.class, 'cco:ont00000965', 'the known thing\'s class')));
      check('W-CS6-Δ106 the confirmation {key: th:at:Organization/Cost Center} (10:00), ot:Organization (10:02) and Cost Center (10:03) from B, --previous minimal/sdd-thing-ice.jsonld → minimal/sdd-org-cc-ice-confirmed.jsonld (e4bd834e) byte for byte', () =>
        all(pre(CONF106, 'e4bd834e'), acceptExact(D106(), 'minimal/sdd-org-cc-ice-confirmed.jsonld', { inspect: SDD106 })));
      check('W-CS6-Δ106 (b) without confirmations → E-ACC-UNCONFIRMED th:at:Organization/Cost Center, nothing written', () => refused(D106({ conf: false }), 'E-ACC-UNCONFIRMED', CCK));
      check('W-CS6-Δ106 control (W-CS6-Δ104: the same known thing merged into reply A\'s referent) → minimal/sdd-org-merged-known.jsonld', () => acceptExact(D104(), 'minimal/sdd-org-merged-known.jsonld', { inspect: SDD104 }));

      // ---- W-CS6-Δ107: a rejected type takes the referent that any supplied reply gives it (Q-M8-3 A; R-S39 Construction, R-S43) ----
      // Written by the judge (Claude, an agent) for Task AN, from the witness text at prop-008 cb874f7 (the registrar's decision
      // round of 2026-12-20). R_A is minimal/check-report-things.jsonld with minimal/proposal-things.txt; R_B is the CheckReport
      // that C-S4 writes at the run for minimal/proposal-things-mappings-first.txt against minimal/prompt.txt (W-CS4-Δ39; no file
      // is issued), with that paste. Each refusal by its exit, its {code, key} and nothing written; the control by its SDD.
      {
        const PA107 = MW('proposal-things.txt'), PB107 = MW('proposal-things-mappings-first.txt');
        const cB = sdd('check', W(MIN[0]), W(MIN[1]), PB107); const RB107 = cB.code === 0 ? tmp('check-report-b-107.jsonld', cB.out) : null;
        const A107 = (orgReport, nameDecision = 'accept') => [SK, INV, decideE({ entries: [E(NAME, nameDecision, undefined, undefined, shaOf(RT)), E(CC, 'accept', undefined, undefined, shaOf(RB107)), E(ORG, 'reject', undefined, undefined, shaOf(orgReport))] }),
          '--checked', RT, PA107, '--checked', RB107, PB107];
        const noB = () => (RB107 ? true : 'R_B: C-S4 did not write the report for minimal/proposal-things-mappings-first.txt: ' + exitIs(cB, 0));
        check('W-CS6-Δ107 (a) Name accepted on R_A, Cost Center on R_B, ot:Organization rejected naming R_B → exit 1, E-ACC-ABOUT at:Organization/Name, nothing written (R_A\'s t1 is not written although the reject names R_B)', () => all(noB(), RB107 ? refused(A107(RB107), 'E-ACC-ABOUT', NAME) : true));
        check('W-CS6-Δ107 (b) the same with the reject naming R_A → the same refusal (R-S43: a reject entry\'s report has no effect)', () => all(noB(), RB107 ? refused(A107(RT), 'E-ACC-ABOUT', NAME) : true));
        check('W-CS6-Δ107 (c) control: (a) with at:Organization/Name rejected → exit 0; mappings exactly Cost Center\'s, with R_B\'s provenance; open exactly [at:Organization/Name, ot:Organization]', () => { if (!RB107) return noB();
          const x = outOf(A107(RB107, 'reject')); if (!x.o) return exitIs(x.r, 0);
          return all(deq(x.o.mappings.map((m) => m.key), [CC], 'mappings'), deq(mapOf(x.o, CC)?.provenance, provOfR(RB107), "Cost Center's provenance (R_B's)"), deq(x.o.open, [NAME, ORG], 'open')); });
      }

      // ---- SDD §11: the ten files issued at 1445e10 (the judge's check, "still to come" in §11) ----
      const once = (s, x) => s.split(x).length === 2;
      const PK = MW('proposal-org-cc-known.txt'), PC_ = MW('proposal-org-cc-known-c.txt'), RC_ = MW('check-report-org-cc-known-c.jsonld');
      const PRN = MW('prompt-org-name-cc-known.txt'), PNA = MW('proposal-org-name-cc-known-a.txt'), PNB = MW('proposal-org-name-cc-known-b.txt');
      const RNA = MW('check-report-org-name-cc-known-a.jsonld'), RNB = MW('check-report-org-name-cc-known-b.jsonld');
      const CC_OLD = '"rationale": "A cost center is a code identifier assigned by finance."', CC_NEW = '"rationale": "The finance department assigns each cost center its code."';
      const checked = (sk, prompt, paste, rep, prev, h) => { const c = sdd('check', sk, prompt, paste); if (c.code !== 0) return 'C-S4: ' + exitIs(c, 0); const o = JSON.parse(c.out);
        return all(sameFile(c.out, rep), pre(rep, h), deq([o.status, o.errors, o.previousSddSha256, o.promptSha256, o.proposalSha256], ['validated', [], shaOf(prev), shaOf(prompt), shaOf(paste)], relp(rep))); };
      check('static: SDD §11 minimal/proposal-org-cc-known-c.txt (reply C) is minimal/proposal-org-cc-known.txt with Cost Center\'s rationale replaced as stated (28dbab9c)', () => {
        const k = rd(PK); return all(once(k, CC_OLD) ? deq(rd(PC_) === k.replace(CC_OLD, CC_NEW), true, "reply C's bytes") : 'harness: the rationale does not occur once in minimal/proposal-org-cc-known.txt', pre(PC_, '28dbab9c')); });
      check('SDD §11 chain: C-S4 on minimal/skeleton-v2.jsonld, minimal/prompt-org-cc-known.txt and reply C → minimal/check-report-org-cc-known-c.jsonld (716c7684; validated, errors [], bound to minimal/sdd-things.jsonld)', () => checked(V2[0], PR97, PC_, RC_, PREV_THINGS, '716c7684'));
      check('SDD §11 chain: C-S3 on minimal/skeleton-v2.jsonld and minimal/inventory-v2.jsonld --keys [Cost Center, Name, ot:Organization] --previous minimal/sdd-things.jsonld (default budget and line limit) → one batch, minimal/prompt-org-name-cc-known.txt (1187fed4); three DATA lines, KNOWN ot:Organization and th:at:Organization/Cost Center, previous: its sha256', () => {
        const dir = join(TMP, `${n++}-p`), p = sdd('prompt', ...V2, '--keys', tmp('k.json', JSON.stringify([CC, NAME, ORG])), '--previous', PREV_THINGS, '--out-dir', dir); if (p.code !== 0) return 'C-S3: ' + exitIs(p, 0);
        const fs_ = readdirSync(dir).filter((f) => /^prompt-\d+-of-\d+\.txt$/.test(f)); if (fs_.length !== 1) return `${fs_.length} batches, want one`;
        const text = rd(join(dir, fs_[0])), prevLine = (text.match(/\nprevious: ([^\n]*)\n/) || [])[1];
        return all(sameFile(text, PRN), pre(PRN, '1187fed4'), deq(dataLines(text).length, 3, 'DATA lines'), deq((knownLines(text) || []).map((l) => JSON.parse(l).key), [ORG, CCK], 'KNOWN lines'), deq(prevLine, shaOf(PREV_THINGS), 'the previous: line')); });
      check('static: SDD §11 minimal/proposal-org-name-cc-known-a.txt (reply A) is minimal/proposal-two-known.txt with its skeletonSha256 that of minimal/skeleton-v2.jsonld, Name about th:at:Organization/Cost Center and Name\'s rationale replaced (e0734bd0); reply B is A with Cost Center\'s rationale as in reply C (a25174f5)', () => {
        const t = rd(MW('proposal-two-known.txt')), sk = (t.match(/"skeletonSha256": "([0-9a-f]{64})"/) || [])[1];
        const NA_OLD = '"about": "ot:Organization"', NR_OLD = '"rationale": "The label is the organization\'s proper name."';
        if (!sk || !once(t, sk) || !once(t, NA_OLD) || !once(t, NR_OLD) || !once(t, CC_OLD)) return 'harness: a replaced text does not occur once in minimal/proposal-two-known.txt';
        const a = t.replace(sk, shaOf(V2[0])).replace(NA_OLD, `"about": "${CCK}"`).replace(NR_OLD, '"rationale": "The label names the cost center the organization is charged to."');
        const ma = pasteObj(PNA).mappings;
        return all(deq(rd(PNA) === a, true, "reply A's bytes"), deq(rd(PNB) === a.replace(CC_OLD, CC_NEW), true, "reply B's bytes"), pre(PNA, 'e0734bd0'), pre(PNB, 'a25174f5'),
          deq([ma.find((m) => m.key === NAME)?.about, ma.find((m) => m.key === CC)?.about], [CCK, CCK], 'Name and Cost Center both about the known Cost Center thing in A')); });
      check('SDD §11 chain: C-S4 on minimal/skeleton-v2.jsonld, minimal/prompt-org-name-cc-known.txt and replies A and B → minimal/check-report-org-name-cc-known-a.jsonld (c2a3d14b) and -b.jsonld (162f77fc); each validated, errors [], bound to minimal/sdd-things.jsonld', () =>
        all(checked(V2[0], PRN, PNA, RNA, PREV_THINGS, 'c2a3d14b'), checked(V2[0], PRN, PNB, RNB, PREV_THINGS, '162f77fc'), deq(shaOf(RNA) !== shaOf(RNB), true, 'two different replies')));
      check('static: SDD §11 full/proposal-person-known.txt (reply K) is full/proposal-person-b.txt with things [] (one line), ot:Person\'s referent ot:Person, referentClass cco:ont00001262 and rationale, and Manager\'s relation cco:ont00001798 and rationale, as stated (eb2908f8); cco:ont00001262 is the known ot:Person\'s class and cco:ont00001798 Manager\'s relation in full/sdd.jsonld; ot:Person is a KNOWN line of full/prompt-person.txt', () => {
        const bt = rd(FW('proposal-person-b.txt')), b = JSON.parse(bt); if (bt !== JSON.stringify(b, null, 2) + '\n') return "harness: full/proposal-person-b.txt is not two-space JSON with one final LF";
        // v1.1 (rule C (3)): the same edits, made from the re-issued reply b (Organization, *has subsidiary*).
        if (!once(bt, '"relation": "cco:ont00001794"') || !once(bt, '"referent": "t1"') || !once(bt, '"referentClass": "cco:ont00001180"')) return 'harness: a replaced member does not occur once in full/proposal-person-b.txt';
        b.things = []; const mp = b.mappings.find((m) => m.key === 'ot:Person'), mm = b.mappings.find((m) => m.key === 'at:Person/Manager');
        Object.assign(mp, { referent: 'ot:Person', referentClass: 'cco:ont00001262', rationale: 'Reply k: each record is about the known person.' }); Object.assign(mm, { relation: 'cco:ont00001798', rationale: 'Reply k: a person is supervised by their manager.' });
        const sddF = J(FW('sdd.jsonld'));
        return all(deq(rd(FW('proposal-person-known.txt')) === JSON.stringify(b, null, 2) + '\n', true, "reply K's bytes"), deq(rd(FW('proposal-person-known.txt')).includes('"things": [],\n'), true, 'things [] on one line'), pre(FW('proposal-person-known.txt'), 'eb2908f8'),
          deq([thingOf(sddF, 'ot:Person')?.class, mapOf(sddF, 'at:Person/Manager')?.relation], ['cco:ont00001262', 'cco:ont00001798'], 'full/sdd.jsonld: the known ot:Person\'s class, Manager\'s relation'),
          deq((knownLines(rd(FW('prompt-person.txt'))) || []).map((l) => JSON.parse(l).key).includes('ot:Person'), true, 'ot:Person is a KNOWN line of full/prompt-person.txt')); });
      check('SDD §11 chain: C-S4 on full/skeleton.jsonld, full/prompt-person.txt and reply K → full/check-report-person-known.jsonld (2e80e20b; validated, errors [], bound to full/sdd.jsonld)', () =>
        checked(FW('skeleton.jsonld'), FW('prompt-person.txt'), FW('proposal-person-known.txt'), FW('check-report-person-known.jsonld'), FW('sdd.jsonld'), '2e80e20b'));
    }

    // ---- W-CS6-Δ32 restated (F4): keys as assigned, before splits; W-CS6-Δ31 its control ----
    check('static: W-CS6-Δ32 restated (F4): the original keeps its key as assigned although its first evidence key is now Purchase Date; no key is recomputed after the split', () => {
      const o = J(FW('sdd-split-suffix.jsonld')), t = thingOf(o, PC);
      return all(deq(t?.evidence?.[0], 'at:Hardware/Purchase Date', 'the original\'s first evidence key'), deq(T.candidateKey(t.evidence) === PC, false, 'its key is not the key its evidence would give now'),
        deq(thingOf(J(FW('sdd-things.jsonld')), PC)?.key, PC, 'the key as assigned before the split'));
    });
    check('static: W-CS6-Δ31 (control of Δ32 restated): the original\'s first evidence key is unchanged', () => { const t = thingOf(J(FW('sdd-split.jsonld')), PC); return all(deq(t?.evidence, ['at:Hardware/Purchase Cost'], 'evidence'), deq(T.candidateKey(t.evidence), PC, 'its key is its evidence\'s')); });
  }
  // V-S9 as written ("every thing key is a type key or `th:` + an evidence key") against W-CS6-Δ32's issued file: recorded
  // as a reading (keys are opaque, R-S39 as ruled), not judged.
}

rmSync(TMP, { recursive: true, force: true });
const caps = { 'C-S1': [], 'C-S2': [], 'C-S3': [], 'C-S4': [], 'C-S5': [], 'C-S6': [], 'C-S7': [], 'journeys (W-JS*)': [], other: [], 'static (witness files judged by the spec text)': [], 'pending (skipped)': [] };
const capOf = (r) => r.ok === null ? 'pending (skipped)' : r.id.startsWith('static:') ? 'static (witness files judged by the spec text)' : (/W-CS(\d)/.exec(r.id) ? 'C-S' + /W-CS(\d)/.exec(r.id)[1] : /^W-JS/.test(r.id) ? 'journeys (W-JS*)' : /^C-S\d/.exec(r.id)?.[0]) || 'other';
for (const r of results) (caps[capOf(r)] || caps.other).push(r);
for (const [cap, rs] of Object.entries(caps)) {
  if (!rs.length) continue;
  const line = (w) => { const t = String(w).replace(/\r/g, '\\r').replace(/\n/g, '\\n'); return t.length > 700 ? t.slice(0, 700) + ' …' : t; };
  if (cap.startsWith('pending')) { console.log(`${cap}: ${rs.length}`); for (const r of rs) console.log(`   SKIP ${r.id}: ${line(r.why)}`); continue; }
  console.log(`${cap}: ${rs.filter((r) => r.ok).length}/${rs.length} pass`);
  for (const r of rs) if (!r.ok) console.log(`   FAIL ${r.id}: ${line(r.why)}`);
}
const failed = results.filter((r) => r.ok === false).length, skipped = results.filter((r) => r.ok === null).length, passed = results.filter((r) => r.ok === true).length;
console.log(`\n${passed} pass, ${failed} fail, ${skipped} skip (pending)` + (failed ? '' : skipped ? ' — ok: every executed witness passes' : ` — ok: all ${passed} witnesses pass`));
process.exit(failed ? 1 : 0);
