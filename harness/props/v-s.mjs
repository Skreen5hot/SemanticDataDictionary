// OS-3: properties V-S1 … V-S8 of spec/sdd-service.md §7, run against the product as a black box (the CLI through
// child processes; for V-S1's platform parity, the built page dist/index.html through Playwright/Chromium).
// Written from spec/ (§3, §4, §7), the fixtures, the term list, the proposal schema and harness/UI-CONTRACT.md only.
// Spec v0.8: V-S1 to V-S6 run over G1 and G3 (harness/props/g3.mjs, admissible NSCs), V-S2 with its NSC form; V-S7 and
// V-S8 run over G3. The judge's reading of R-S25 to R-S33 is tools/lib/nsc-spec.mjs (written from the spec text).
// N-4 (SDD-operator v0.9): V-S1's browser parity covers NSC input too (every NSC fixture and every G3 case).
//
//   node harness/props/v-s.mjs [--out results.json] [--only V-S1,V-S3] [--scale 1] [--seed run-tag] [--jobs 4] [--keep]
//                              [--g3 1]    G3 cases per property = the stated n × scale × this factor (0: G1 only)
//
// Seeds: every case's seed is `<run-tag>/<property>/<i>` and is recorded in the results. A failing case's working
// directory (its inputs and outputs) is kept and named in the failure record; passing ones are deleted.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, rmSync, mkdtempSync, copyFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { tmpdir, cpus, totalmem, release, platform, arch } from 'node:os';
import { createServer } from 'node:http';
import { Rng } from './rng.mjs';
import { g1, render, toBytes, permute, editDescriptions, withDescriptions, editModel, expected, esc, unesc, validateAtlassian } from './g1.mjs';
import { K1, k1Description } from './k1.mjs';
import { correctProposal, parsePromptV4, G4, mutate, MUTATIONS } from './g4.mjs';
import { Assignment, correctMappings, toPaste, parsePrompt, TERM_LIST, TERMS, isIceDescended, isOrDescends, iriToCurie, ICE_CLASSES, NON_ICE_CLASSES, CLASSES, OBJECT_PROPERTIES } from './proposal.mjs';
import { sdd, stderrCode, brief, ROOT, setParallelism, stats } from './run.mjs';
import { CTX_SDD } from '../../tools/lib/things-spec.mjs';
import * as T from '../../tools/lib/things-spec.mjs';
import * as AM from '../../tools/lib/accept-model.mjs';
import { sha, canon, isCanonical, rd, rj, wr, CTX, CTX_V1, RS16_DETAIL, AT_RE, dirFiles, sameDir, firstDiff, mkdirp, Prop, itemHashes } from './common.mjs';
import { g3, reorder, nonProjected, oneProjected, extensionTypes, multilineList, withDescriptions as nscWithDescriptions, plain as nscPlain, rerunEdit, RERUN_STRATA, serialize as nscSerialize, assess as nscAssess, admitted as nscAdmitted } from './g3.mjs';
import * as NS from '../../tools/lib/nsc-spec.mjs';

// R-S17 (spec v0.7), from its text: the previous SDD's mappings whose acceptance a rerun on `inv` carries. R1 same kind
// and item hash; R2 same term list; R6 the mapping's own terms still pass R-S7/R-S5; a type mapped before and not
// carried is reopened; R4 an attribute whose owner is reopened, and R3 a reference or containment either of whose
// types is reopened, are not carried; R6 a remaining relation whose named domain or range no longer admits the
// carried referent classes of its two types is not carried (a type with no carried mapping is not checked).
function carriedV07(inv, prev, termsSha) {
  const out = new Set();
  if (!prev || prev.environment?.termListSha256 !== termsSha) return out;
  const h = itemHashes(inv);
  const kind = new Map(), ends = new Map();
  for (const o of inv.objectTypes || []) kind.set(o.key, 'type');
  for (const a of inv.attributes || []) {
    const ref = a.type === 'referenced_object';
    kind.set(a.key, ref ? 'reference' : 'attribute');
    ends.set(a.key, ref ? [a.owner, a.target] : [a.owner]);
  }
  for (const f of inv.flags || []) if (f.code === 'FL-CONTAINMENT') { kind.set('ct:' + f.key, 'containment'); ends.set('ct:' + f.key, [f.key, f.container]); }
  const ok = (c, k) => { const t = TERMS.get(c); return Boolean(t && t.permitted && t.kind === k); };
  const own = (k, m) => k === 'type' ? ok(m.recordClass, 'class') && isIceDescended(m.recordClass) && ok(m.referentClass, 'class')
    : k === 'attribute' ? m.iceClass === null || (ok(m.iceClass, 'class') && isIceDescended(m.iceClass))
    : m.relation === 'sdd:NoRelation' ? k === 'containment' : ok(m.relation, 'object_property');
  const prevBy = new Map(prev.mappings.map((m) => [m.key, m]));
  for (const [k, m] of prevBy) if (kind.get(k) === m.kind && h.get(k) === m.source?.itemSha256 && own(m.kind, m)) out.add(k);
  const reopened = (t) => prevBy.get(t)?.kind === 'type' && !out.has(t);
  for (const k of [...out]) if (prevBy.get(k).kind !== 'type' && ends.get(k).some(reopened)) out.delete(k);
  for (const k of [...out]) {
    const m = prevBy.get(k);
    if ((m.kind !== 'reference' && m.kind !== 'containment') || m.relation === 'sdd:NoRelation') continue;
    const [d, r] = ends.get(k).map((t) => (out.has(t) ? prevBy.get(t).referentClass : null));
    if (d === null || r === null) continue;
    const t = TERMS.get(m.relation);
    if (!(t.domain || []).every((i) => isOrDescends(d, iriToCurie(i))) || !(t.range || []).every((i) => isOrDescends(r, iriToCurie(i)))) out.delete(k);
  }
  return out;
}

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const SCALE = Number(arg('--scale', '1'));
const TAG = arg('--seed', `run-${new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15)}`);
const ONLY = (arg('--only', 'V-S1,V-S2,V-S3,V-S4,V-S5,V-S6,V-S7,V-S8,V-S9,V-S10')).split(',');
const G3F = Number(arg('--g3', '1'));
const KEEP = process.argv.includes('--keep');
setParallelism(Number(arg('--jobs', String(Math.max(2, cpus().length)))));
const N = (n) => Math.max(1, Math.ceil(n * SCALE));
const NG3 = (n) => (G3F > 0 ? Math.max(1, Math.ceil(n * SCALE * G3F)) : 0);
// G3 case seeds: `<run-tag>/<property>/g3/<i>`; V-S7 and V-S8 share the corpus `<run-tag>/G3/<i>`.
const g3Seed = (prop, i) => `${TAG}/${prop}/g3/${i}`;
const NSCF = (p) => join(ROOT, 'fixtures/nsc', p);
const WORK = mkdtempSync(join(tmpdir(), 'sdd-props-'));
const F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const W = (p) => join(ROOT, 'fixtures/witnesses', p);
const TERMS_SHA = TERM_LIST.terms_sha256;
const FORBIDDEN = /\b(correct|approved|accepted|verified)\b/i;
const escSep = (s) => s.replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
// v1.0 (R-S38, R-S39): a confirmation for every thing of the given replies (report path, reply object), so that an act
// that writes a thing classed as information content is not refused E-ACC-UNCONFIRMED. An entry naming a reply thing
// that the act does not write has no effect (R-S38).
const CONF_AT = '2026-01-02T03:04:05Z';
const confirmAll = (pairs, by = 'Confirmer') => pairs.flatMap(([R, obj]) => (obj?.things || []).map((t) => ({ thing: { report: sha(rd(R)), id: t.id }, by, at: CONF_AT })));
// v1.0 (V-S5, G4): the confirmations of an act over the given reports: an entry for each thing classed as information
// content (sometimes left out, so that E-ACC-UNCONFIRMED is drawn) and for some others (no effect, R-S38), each with a
// `by` and `at` drawn apart from the act's; now and then one malformed entry (E-USAGE with R-S39's detail).
const CONF_NAMES = ['Alice', 'Bob', 'Ж. Тестер \u{1F600}', 'Name "quoted" \ back', 'Aaron Damiano'];
const drawAt = (rng) => `20${rng.int(20, 29)}-${String(rng.int(1, 12)).padStart(2, '0')}-${String(rng.int(1, 28)).padStart(2, '0')}T${String(rng.int(0, 23)).padStart(2, '0')}:${String(rng.int(0, 59)).padStart(2, '0')}:${String(rng.int(0, 59)).padStart(2, '0')}Z`;
const MALFORMED = [
  (e) => ({ value: { list: 'not-an-array' } }), (e) => ({ entry: { ...e, note: 'x' } }), (e) => ({ entry: e.thing }), (e) => ({ entry: 'th:x' }),
  (e) => ({ entry: { ...e, thing: 'th:x' } }), (e) => ({ entry: { ...e, thing: { key: 7 } } }), (e) => ({ entry: { ...e, thing: { report: 'x' } } }), (e) => ({ entry: { thing: e.thing, at: e.at } }),
  (e) => ({ entry: { ...e, by: '' } }), (e) => ({ entry: { ...e, by: 3 } }), (e) => ({ entry: { thing: e.thing, by: e.by } }), (e) => ({ entry: { ...e, at: e.at.slice(0, 10) } }),
  (e) => ({ entry: { ...e, at: e.at.replace('Z', '.000Z') } }), (e) => ({ entry: { ...e, at: e.at.replace('T', ' ') } }),
];
function drawConfirmations(rng, pairs, { malformedRate = 0.06, missRate = 0.08 } = {}) {
  const out = [];
  for (const [R, obj] of pairs) for (const t of obj?.things || []) {
    const ice = isIceDescended(t.class);
    if (ice ? rng.bool(1 - missRate) : rng.bool(0.25)) out.push({ thing: { report: sha(rd(R)), id: t.id }, by: rng.pick(CONF_NAMES), at: drawAt(rng) });
  }
  if (out.length && rng.bool(malformedRate)) {
    const i = rng.int(0, out.length - 1), m = rng.pick(MALFORMED)(out[i]);
    if (m.value) return m.value.list; out[i] = m.entry;
  }
  return out.length || rng.bool(0.5) ? out : undefined;
}
const caseDir = (prop, i) => mkdirp(join(WORK, prop, String(i)));
const finish = (P, c) => { P.end(c); if (c.ok && !KEEP && c.dir) try { rmSync(c.dir, { recursive: true, force: true }); } catch {} };
async function pool(items, n, fn) { let i = 0; const run = async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } }; await Promise.all(Array.from({ length: n }, run)); }
const netlogFor = (id) => join(WORK, `netguard-${id}.log`);
function netguardClause(P, id) {
  const f = netlogFor(id); const txt = existsSync(f) ? readFileSync(f, 'utf8') : '';
  const c = P.begin(`${TAG}/${id}/netguard`); P.check(c, 'network guard log empty for every CLI call of this property (R-S16/NG-S4)', txt.length === 0 ? true : txt.slice(0, 500)); 
  P.extra.netguardLogBytes = txt.length;
}

// ---------- chain helpers ----------
async function parseSkel(dir, bytes, netlog, tag = '') {
  const S = join(dir, `schema${tag}.json`), I = join(dir, `inv${tag}.jsonld`), K = join(dir, `sk${tag}.jsonld`);
  wr(S, bytes);
  const p = await sdd(['parse', S, '--out', I], { netlog });
  if (p.code !== 0) return { p, S, I };
  const k = await sdd(['skeleton', I, '--out', K], { netlog });
  return { p, k, S, I, K, inv: rj(I), sk: k.code === 0 ? rj(K) : null };
}
const promptFiles = (d) => readdirSync(d).filter((f) => /^prompt-\d+-of-\d+\.txt$/.test(f)).sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1]));
// A rejected variant of a correct proposal: drop one key, and (if any attribute) give one iceClass a non-ICE class.
function rejectedVariant(prop, rng, hostileKey = null) {
  const o = JSON.parse(JSON.stringify(prop));
  let changed = false;
  if (o.mappings.length > 1) { o.mappings.splice(rng.int(0, o.mappings.length - 1), 1); changed = true; }
  const at = o.mappings.find((m) => 'iceClass' in m); if (at) { at.iceClass = rng.pick(NON_ICE_CLASSES); changed = true; }
  if (hostileKey && o.mappings.length) { const m = rng.pick(o.mappings); m.key = m.key + hostileKey; changed = true; }
  // A batch of one type slot and no attribute (n2-full/V-S4/33) was left unchanged, so the "rejected" variant was the
  // correct proposal and C-S4 rightly validated it: always change something.
  if (!changed) o.mappings.push({ key: 'zz:unknown', recordClass: 'cco:ont00000958', referentClass: 'cco:ont00000958', rationale: 'x' });
  return o;
}

// =====================================================================================================
// V-S1: determinism and platform parity
// =====================================================================================================
async function VS1(results, env) {
  const P = new Prop('V-S1', 'Two runs give identical bytes, and the Node CLI and the browser build give identical bytes (C-S1–C-S5, C-S7; C-S6 except acceptance.at). Generator: all fixtures + G1, n ≥ 200.');
  const nl = netlogFor('V-S1');
  const fixtures = ['minimal-organization.json', 'minimal-organization-v2.json', 'minimal-organization-v3-removed.json', 'synthetic-it-assets.json', 'synthetic-it-assets-externalids.json', 'hostile-separators.json', 'hostile-placeholders.json', ...readdirSync(F('invalid')).map((f) => 'invalid/' + f)];
  const cases = [
    ...fixtures.map((f, i) => ({ i, seed: `fixture:${f}`, fixture: f, bytes: rd(F(f)) })),
    ...Array.from({ length: N(200) }, (_, k) => ({ i: fixtures.length + k, seed: `${TAG}/V-S1/${k}` })),
  ];
  // v0.8: every NSC fixture (admitted and refused) and G3; from N-4 each also gets browser parity (below).
  const nscFixtures = [...readdirSync(NSCF('.')).filter((f) => f.endsWith('.json')), ...readdirSync(NSCF('invalid')).map((f) => 'invalid/' + f)];
  for (const f of nscFixtures) cases.push({ i: cases.length, seed: `fixture:nsc/${f}`, nscFixture: f, bytes: rd(NSCF(f)) });
  for (let k = 0; k < NG3(200); k++) cases.push({ i: cases.length, seed: g3Seed('V-S1', k), g3: true });
  P.extra.cases = { jiraFixtures: fixtures.length, g1: N(200), nscFixtures: nscFixtures.length, g3: NG3(200) };
  const parity = [];
  await pool(cases, 6, async (cs) => {
    const c = P.begin(cs.seed); c.dir = caseDir('V-S1', cs.i);
    const rng = new Rng(cs.seed + '/run');
    let model = null, bytes = cs.bytes, rerunBytes;
    if (cs.g3) { const g = g3(cs.seed); bytes = g.bytes; rerunBytes = nscSerialize(rerunEdit(g.contract, rng.fork('edit')).contract, 'pretty'); }
    else if (cs.nscFixture) rerunBytes = cs.nscFixture === 'teams.contract.json' ? rd(NSCF('teams-v2.contract.json')) : (() => { try { return nscSerialize(reorder(JSON.parse(bytes.toString('utf8')), rng.fork('edit')), 'pretty'); } catch { return bytes; } })();
    else if (!cs.fixture) { const g = g1(cs.seed); model = g.model; bytes = g.bytes; rerunBytes = toBytes(render(editModel(model, rng.fork('edit')).model)); }
    else if (cs.fixture === 'minimal-organization.json') rerunBytes = rd(F('minimal-organization-v2.json'));
    else { try { rerunBytes = Buffer.from(JSON.stringify(editDescriptions(JSON.parse(bytes.toString('utf8')), rng.fork('edit')), null, 2) + '\n'); } catch { rerunBytes = bytes; } }
    const S = join(c.dir, 'schema.json'); wr(S, bytes); const S2 = join(c.dir, 'schema-v2.json'); wr(S2, rerunBytes);
    const o = (n) => join(c.dir, n);
    // run a command twice (two output paths), compare exit, stderr and every output byte
    const twice = async (step, mk, { dir = false, mask = null, json = true } = {}) => {
      const A = mk('a'), B = mk('b');
      const tA0 = Date.now(); const ra = await sdd(A.args, { netlog: nl }); const tA1 = Date.now(); const rb = await sdd(B.args, { netlog: nl });
      let ba = A.out ? (dir ? dirFiles(A.out) : existsSync(A.out) ? rd(A.out) : null) : ra.stdout;
      let bb = B.out ? (dir ? dirFiles(B.out) : existsSync(B.out) ? rd(B.out) : null) : rb.stdout;
      let ok = ra.code === rb.code ? true : `exit ${ra.code} vs ${rb.code}`;
      if (ok === true && ra.stderr !== rb.stderr) ok = `stderr differs: ${ra.stderr.slice(0, 200)} | ${rb.stderr.slice(0, 200)}`;
      if (ok === true) {
        if (dir) ok = sameDir(ba, bb);
        else if ((ba == null) !== (bb == null)) ok = 'one run wrote output, the other did not';
        else if (ba && bb) { const ma = mask ? mask(ba) : ba, mb = mask ? mask(bb) : bb; ok = Buffer.compare(ma, mb) === 0 ? true : firstDiff(ma, mb); }
      }
      P.check(c, `two runs identical: ${step}`, ok, { input: c.dir, command: [A.args, B.args], output: [brief(ra), brief(rb)] });
      // R-S1 canonical bytes for JSON-LD outputs
      if (json && ra.code !== 2) { const files = dir ? Object.entries(ba || {}).filter(([k]) => k.endsWith('.jsonld')).map(([, v]) => v) : ba && ba.length ? [ba] : []; for (const f of files) P.check(c, 'R-S1 canonical bytes (JSON.stringify(v,null,2)+LF)', isCanonical(f), { input: c.dir, command: A.args }); }
      return { r: ra, out: A.out, bytes: ba, tA0, tA1 };
    };
    try {
      const parse = await twice('parse', (t) => ({ args: ['parse', S, '--out', o(`inv.${t}.jsonld`)], out: o(`inv.${t}.jsonld`) }));
      if (cs.fixture === 'minimal-organization.json') P.check(c, 'pinned W-CS1-N', parse.bytes && Buffer.compare(parse.bytes, rd(W('minimal/inventory.jsonld'))) === 0 ? true : 'inventory differs from minimal/inventory.jsonld', { command: parse.r.argv });
      if (cs.nscFixture === 'teams.contract.json') P.check(c, 'pinned W-CS1-N2 (v0.8, extra)', parse.bytes && Buffer.compare(parse.bytes, rd(W('nsc/inventory.jsonld'))) === 0 ? true : 'inventory differs from nsc/inventory.jsonld', { command: parse.r.argv });
      if (parse.r.code !== 0) { // invalid fixture: determinism of the error inventory; for a refused contract also its rows in the browser (N-4)
        if (cs.nscFixture && parse.r.code === 1 && parse.bytes) parity.push({ c, cs, schemaBytes: bytes, dir: c.dir, nsc: true, refused: JSON.parse(parse.bytes.toString('utf8')) });
        return;
      }
      const I = o('inv.a.jsonld');
      const skel = await twice('skeleton', (t) => ({ args: ['skeleton', I, '--out', o(`sk.${t}.jsonld`)], out: o(`sk.${t}.jsonld`) }));
      const K = o('sk.a.jsonld');
      if (cs.fixture === 'minimal-organization.json') P.check(c, 'pinned W-CS2-N', Buffer.compare(skel.bytes, rd(W('minimal/skeleton.jsonld'))) === 0 ? true : 'skeleton differs', {});
      const pd = await twice('prompt (default budget)', (t) => ({ args: ['prompt', K, I, '--out-dir', o(`pd.${t}`)], out: o(`pd.${t}`) }), { dir: true });
      await twice('prompt (budget 69000)', (t) => ({ args: ['prompt', K, I, '--budget', '69000', '--out-dir', o(`pb.${t}`)], out: o(`pb.${t}`) }), { dir: true });
      if (pd.r.code !== 0) { P.check(c, 'prompt succeeds on a parsed schema', false, { command: pd.r.argv, output: brief(pd.r) }); return; }
      if (cs.fixture === 'minimal-organization.json') {
        P.check(c, 'pinned W-CS3-N', Buffer.compare(pd.bytes['prompt-1-of-1.txt'] || Buffer.alloc(0), rd(W('minimal/prompt.txt'))) === 0 && Buffer.compare(pd.bytes['prompt-set.jsonld'], rd(W('minimal/prompt-set.jsonld'))) === 0 ? true : 'prompt or prompt-set differs', {});
        const pin = await sdd(['check', K, join(o('pd.a'), 'prompt-1-of-1.txt'), W('minimal/proposal-pasted.txt')], { netlog: nl });
        P.check(c, 'pinned W-CS4-N', Buffer.compare(pin.stdout, rd(W('minimal/check-report.jsonld'))) === 0 ? true : firstDiff(pin.stdout, rd(W('minimal/check-report.jsonld'))), { command: pin.argv });
      }
      const pfiles = promptFiles(o('pd.a'));
      const P1 = join(o('pd.a'), pfiles[0]); const ptext = readFileSync(P1, 'utf8');
      const asg = new Assignment(cs.seed + '/asg');
      const prop = correctProposal(ptext, asg); const paste = toPaste(prop, rng.pick(['fenced', 'bare'])); wr(o('paste.txt'), paste);
      const ck = await twice('check (valid paste)', (t) => ({ args: ['check', K, P1, o('paste.txt'), '--out', o(`rep.${t}.jsonld`)], out: o(`rep.${t}.jsonld`) }));
      const bad = rejectedVariant(prop, rng.fork('bad')); const badPaste = toPaste(bad); wr(o('bad.txt'), badPaste);
      const ckb = await twice('check (rejected paste)', (t) => ({ args: ['check', K, P1, o('bad.txt'), '--out', o(`bad.${t}.jsonld`)], out: o(`bad.${t}.jsonld`) }));
      let rep2 = null;
      if (ckb.bytes && rj(o('bad.a.jsonld')).status === 'rejected') {
        await twice('repair', (t) => ({ args: ['repair', K, I, o('bad.a.jsonld'), P1, '--out', o(`repair.${t}.txt`)], out: o(`repair.${t}.txt`) }), { json: false });
        if (existsSync(o('repair.a.txt'))) {
          const prop2 = correctProposal(readFileSync(o('repair.a.txt'), 'utf8'), asg); wr(o('paste2.txt'), toPaste(prop2));
          const c2 = await twice('check (round 2)', (t) => ({ args: ['check', K, o('repair.a.txt'), o('paste2.txt'), '--out', o(`rep2.${t}.jsonld`)], out: o(`rep2.${t}.jsonld`) }));
          if (c2.bytes && rj(o('rep2.a.jsonld')).status === 'validated') rep2 = o('rep2.a.jsonld');
        }
      }
      const repOk = ck.bytes && rj(o('rep.a.jsonld')).status === 'validated';
      P.check(c, 'harness: correct proposal validates', repOk ? true : `correct proposal rejected: ${ck.bytes ? JSON.stringify(rj(o('rep.a.jsonld')).errors.slice(0, 3)) : 'no report'}`, { command: ck.r.argv, input: c.dir });
      if (!repOk) return;
      // v1.0 (operator §6 determinism note): the masks are acceptance.at and a thing's confirmation.at (the browser's
      // Confirm assessed act has its own time; the CLI's decisions give CONF_AT).
      const maskAt = (buf) => { const j = JSON.parse(buf.toString('utf8')); for (const m of [...(j.mappings || []), ...(j.things || [])]) for (const f of ['acceptance', 'confirmation']) if (m[f]) { if (!AT_RE.test(m[f].at)) m[f].at = 'MALFORMED:' + m[f].at; else m[f].at = 'MASKED'; } return Buffer.from(canon(j)); };
      const keys = prop.mappings.map((m) => m.key);
      const dec = { by: rng.pick(['Aaron Damiano', 'Dét Ermin \u{1F600}', 'Tester "Q"']), decisions: keys.map((k) => ({ key: k, decision: rng.bool(0.8) ? 'accept' : 'reject' })), nullEquivalents: {} };
      for (const m of prop.mappings) if ('iceClass' in m && rng.bool(0.3)) dec.nullEquivalents[m.key] = rng.sample(['N/A', '-', 'none', 'Ø'], rng.int(1, 3));
      const checked = ['--checked', o('rep.a.jsonld'), o('paste.txt'), ...(rep2 ? ['--checked', rep2, o('paste2.txt')] : [])];
      dec.confirmations = confirmAll([[o('rep.a.jsonld'), prop], ...(rep2 ? [[rep2, JSON.parse(readFileSync(o('paste2.txt'), 'utf8').slice(readFileSync(o('paste2.txt'), 'utf8').indexOf('{'), readFileSync(o('paste2.txt'), 'utf8').lastIndexOf('}') + 1))]] : [])]);
      wr(o('dec.json'), JSON.stringify(dec));
      const acc = await twice('accept (acceptance.at masked)', (t) => ({ args: ['accept', K, I, o('dec.json'), ...checked, '--out', o(`sdd.${t}.jsonld`)], out: o(`sdd.${t}.jsonld`) }), { mask: maskAt });
      if (acc.bytes) { const s = JSON.parse(acc.bytes.toString()); for (const m of s.mappings || []) if (m.acceptance) P.check(c, 'acceptance.at is ISO-8601 UTC within ±5 s of the act', AT_RE.test(m.acceptance.at) && Date.parse(m.acceptance.at) >= acc.tA0 - 5000 && Date.parse(m.acceptance.at) <= acc.tA1 + 5000 ? true : `at=${m.acceptance.at}`, {}); }
      if (acc.r.code === 0) await twice('rerun', (t) => ({ args: ['rerun', S2, o('sdd.a.jsonld'), '--out-dir', o(`rr.${t}`)], out: o(`rr.${t}`) }), { dir: true });
      // browser parity material. N-4: NSC input too (the page opens a contract from SDD-operator v0.9): every admitted
      // contract compares its prompts; every single-batch one also its SDD, its repair prompt and a rerun (C-S7, then
      // C-S3, C-S4 and C-S6 --previous on the rerun's open keys), each against the CLI.
      const nsc = Boolean(cs.g3 || cs.nscFixture);
      const item = { c, cs, schemaBytes: bytes, cliPrompts: pfiles.map((f) => pd.bytes[f]), dir: c.dir, nsc, inv: nsc ? rj(I) : null };
      if (pfiles.length === 1 && (cs.fixture || nsc || cs.i % 4 === 0)) {
        const decAll = { by: 'Parity Tester', decisions: keys.map((k) => ({ key: k, decision: 'accept' })), nullEquivalents: {}, confirmations: confirmAll([[o('rep.a.jsonld'), prop]]) }; wr(o('decall.json'), JSON.stringify(decAll));
        const aa = await sdd(['accept', K, I, o('decall.json'), '--checked', o('rep.a.jsonld'), o('paste.txt'), '--out', o('sddall.jsonld')], { netlog: nl });
        if (aa.code === 0 && existsSync(o('repair.a.txt'))) Object.assign(item, { paste, badPaste, cliSdd: rd(o('sddall.jsonld')), cliRepair: rd(o('repair.a.txt')), maskAt });
        if (nsc && aa.code === 0) Object.assign(item, { rerun: await nscRerunMaterial(c, cs, o, S2, rerunBytes, nl), sddAll: rd(o('sddall.jsonld')), maskAt });
      }
      parity.push(item);
    } catch (e) { P.check(c, 'harness exception', 'exception: ' + e.stack.slice(0, 500), { input: c.dir }); }
    finally { if (!parity.find((x) => x.c === c)) finish(P, c); }
  });
  log(`V-S1 CLI part done: ${P.cases} cases finished early, ${parity.length} for browser parity`);
  await browserParity(P, parity, env);
  netguardClause(P, 'V-S1');
  P.notChecked.push(
    'Browser parity of Inventory, Skeleton, PromptSet, CheckReport and RerunPlan bytes: the page exposes no control that yields these artifacts as bytes (UI-CONTRACT.md lists only Copy prompt / Copy repair prompt / Save SDD); their browser counterparts are observable only as rendered text, so only prompt, repair-prompt and SDD bytes are compared.',
    'Browser parity of multi-batch accept: the page has one paste box; the SDD subset is restricted to single-batch schemas.',
    'Browser parity of C-S7 (rerun): not compared bytewise; the page shows the plan as lists, not bytes. For NSC input (N-4) the plan lists are compared with the CLI RerunPlan\'s, and the rerun\'s prompt and its SDD (C-S6 --previous) bytes are compared.',
    'NSC input (N-4): C-S1 and C-S2 are observed in the browser only as rendered text: the RV-O4 rows of a refused contract (E-SRC-NSC-INVALID) and of an admitted one\'s findings (FL-NSC-FINDING), and RV-O1\'s readiness text, each against the CLI inventory. A rerun whose plan leaves no key open has no prompt or SDD to compare (the CLI needs one validated reply to accept).',
  );
  results['V-S1'] = P.json();
}

// N-4: the CLI half of an NSC rerun for browser parity: C-S7 on the rerun contract and the all-accepted SDD, then the
// rerun's open keys (the skeleton's slots not `unchanged`, in skeleton order) through C-S3, C-S4 and C-S6 --previous.
async function nscRerunMaterial(c, cs, o, S2, rerunBytes, nl) {
  const rr = await sdd(['rerun', S2, o('sddall.jsonld'), '--out-dir', o('rrall')], { netlog: nl });
  if (rr.code !== 0) return null;
  const plan = rj(join(o('rrall'), 'rerun-plan.jsonld')); const I2 = join(o('rrall'), 'inventory.jsonld');
  const out = { rerunBytes, plan, cliPrompts: null, paste: null, cliSdd: null };
  const k2 = await sdd(['skeleton', I2, '--out', o('sk2.jsonld')], { netlog: nl }); if (k2.code !== 0) return out;
  const unchanged = new Set(plan.unchanged); const open = rj(o('sk2.jsonld')).slots.map((x) => x.key).filter((k) => !unchanged.has(k));
  out.open = open.length;
  if (!open.length) return out;
  wr(o('keys2.json'), JSON.stringify(open));
  // v1.0 (CV-O3 v1.0, SDD R-S18, R-S41): the page passes the open previous SDD to C-S3, so the CLI counterpart is
  // C-S3 with --previous (M4: until then this half called C-S3 without it and compared against `previous: none`).
  const p2 = await sdd(['prompt', o('sk2.jsonld'), I2, '--keys', o('keys2.json'), '--previous', o('sddall.jsonld'), '--out-dir', o('pd2')], { netlog: nl });
  if (p2.code !== 0) { out.cliPromptRefusal = { exit: p2.code, code: stderrCode(p2)?.code ?? null }; return out; }
  const pf2 = promptFiles(o('pd2')); out.cliPrompts = pf2.map((f) => rd(join(o('pd2'), f)));
  if (pf2.length !== 1) return out;
  const prop2 = correctProposal(out.cliPrompts[0].toString('utf8'), new Assignment(cs.seed + '/asg-rerun')); const paste2 = toPaste(prop2); wr(o('paste-rr.txt'), paste2);
  await sdd(['check', o('sk2.jsonld'), join(o('pd2'), pf2[0]), o('paste-rr.txt'), '--out', o('rep-rr.jsonld')], { netlog: nl });
  if (!existsSync(o('rep-rr.jsonld')) || rj(o('rep-rr.jsonld')).status !== 'validated') return out;
  wr(o('dec-rr.json'), JSON.stringify({ by: 'Parity Tester', decisions: prop2.mappings.map((m) => ({ key: m.key, decision: 'accept' })), nullEquivalents: {}, confirmations: confirmAll([[o('rep-rr.jsonld'), prop2]]) }));
  const a2 = await sdd(['accept', o('sk2.jsonld'), I2, o('dec-rr.json'), '--checked', o('rep-rr.jsonld'), o('paste-rr.txt'), '--previous', o('sddall.jsonld'), '--out', o('sdd-rr.jsonld')], { netlog: nl });
  if (a2.code === 0) Object.assign(out, { paste: paste2, cliSdd: rd(o('sdd-rr.jsonld')) });
  return out;
}
// RV-O1 / RV-O4 texts for a contract (SDD-operator v0.9), every part from the CLI's inventory. Reading: any readiness
// other than `ready` reads as not ready.
const NSC_READY = 'Ready for execution.', NSC_NOT_READY = 'Not ready for execution. This does not block review.';
// Both sides compared with whitespace runs collapsed (the page's text is read as rendered). Reading: a `path` that is the
// empty string (the JSON Pointer of the whole document) is a path, so it renders as empty text, not `—`.
const wsNorm = (t) => t.replace(/\s+/g, ' ').trim();
const nscFindingRow = (f) => wsNorm(`FL-NSC-FINDING · ${f.key ?? '—'} · ${f.nscCode} · ${f.path ?? '—'} · R-S30 — ${f.class}: ${f.message}`);
const nscRefusalRow = (e) => wsNorm(`E-SRC-NSC-INVALID · — · ${e.nscCode} · ${e.path ?? '—'} · R-S25 — ${e.class}: ${e.message}`);
const jsCmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ---------- browser ----------
// v1.0 (SDD R-S38, operator CV-O2): the CLI half confirms every thing of the reply (confirmAll, by "Confirmer"); only a
// thing classed as information content records it, and only such a thing has Confirm assessed on the page. So the page
// confirms each thing that offers it, as "Confirmer", before Accept all as "Parity Tester".
async function confirmEveryThing(pg, settleFn) {
  await pg.getByLabel('Your name').fill('Confirmer');
  for (let guard = 0; guard < 500; guard++) {
    const b = pg.locator('[data-testid="things"] [data-testid="thing"]').getByRole('button', { name: 'Confirm assessed', exact: true });
    if (!(await b.count())) break;
    await b.first().click(); await settleFn();
  }
}
async function browserParity(P, items, env) {
  let chromium;
  if (process.argv.includes('--no-browser')) { P.notChecked.push('Browser parity not run (--no-browser): the v1.0 page is built at M4, and the browser half of V-S1 is judged then (SDD-operator M4 scenes).'); for (const it of items) finish(P, it.c); return; }
  // Playwright resolves as a bare specifier (as H-O1 and H-O3 import it) or from harness/node_modules. If neither loads,
  // the browser half is a failure of each case, not a silent pass (M4: a run whose browser half was skipped had counted
  // every case as passing).
  try { ({ chromium } = await import('playwright')); } catch { try { ({ chromium } = await import(new URL('../node_modules/playwright/index.mjs', import.meta.url).href)); } catch (e) { P.notes.push('Playwright unavailable: ' + e.message); for (const it of items) { P.check(it.c, 'browser parity: Playwright loads', 'Playwright unavailable: ' + e.message.split('\n')[0]); finish(P, it.c); } return; } }
  const DIST = join(ROOT, 'dist');
  const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
  const BASE = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ headless: true });
  env.chromium = browser.version(); env.pageSha256 = sha(rd(join(DIST, 'index.html')));
  let done = 0;
  await pool(items, 1, async (it) => { // one at a time: the system clipboard is shared by every browser context
    const { c } = it; let context; const contexts = [];
    try {
      const reqs = [];
      const open = async () => {
        const ctx = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] }); contexts.push(ctx);
        // SDD-operator v0.7: these runs drive the single-file workflow (CV-O3), which the page shows where it cannot open folders.
        await ctx.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
        const pg = await ctx.newPage(); pg.on('dialog', (d) => d.dismiss());
        let loaded = false; pg.on('request', (r) => { if (loaded && !/^(blob|data):/.test(r.url())) reqs.push(r.url()); });
        await pg.goto(BASE, { waitUntil: 'load' }); await ctx.setOffline(true); loaded = true;
        return { ctx, pg };
      };
      let page; ({ ctx: context, pg: page } = await open());
      const settle = (pg = page) => pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
      // A file input is read asynchronously: wait until the page has emptied it (it has taken the file), then settle.
      const openFile = async (pg, label, buffer, name) => { await pg.setInputFiles(`input[aria-label="${label}"]`, { name, mimeType: 'application/json', buffer }); await pg.waitForFunction((l) => document.querySelector(`input[aria-label="${l}"]`).value === '', label, { timeout: 30000 }).catch(() => {}); await settle(pg); };
      await openFile(page, 'Open schema', it.schemaBytes, 'schema.json');
      if (it.nsc) {
        const shown = await page.evaluate(() => {
          const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
          const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
          const els = [...document.querySelectorAll('[data-testid="problem-row"],[data-testid="flag"],[data-testid="finding"]')].filter(vis);
          const leaf = els.filter((e) => !els.some((o) => o !== e && e.contains(o))).map((e) => norm(e.innerText));
          return { rows: leaf.filter((t) => /^(FL-NSC-FINDING|E-SRC-NSC-INVALID) · /.test(t)), body: document.body.innerText, items: document.querySelectorAll('[data-testid="item"]').length };
        });
        if (it.refused) {
          P.check(c, 'browser = CLI (C-S1, refused contract): the E-SRC-NSC-INVALID rows are the CLI inventory\'s errors (RV-O4)', JSON.stringify(shown.rows) === JSON.stringify(it.refused.errors.map(nscRefusalRow)) ? true : `page ${JSON.stringify(shown.rows).slice(0, 400)} vs CLI ${JSON.stringify(it.refused.errors.map(nscRefusalRow)).slice(0, 400)}`, { input: it.dir });
          P.check(c, 'browser (refused contract): no items (PR-O7(a))', shown.items === 0 ? true : `${shown.items} items`, { input: it.dir });
          P.extra.browserNscRefused = (P.extra.browserNscRefused || 0) + 1;
          P.check(c, 'browser: no request after load', reqs.length === 0 ? true : reqs.join(', '), {});
          return;
        }
        const want = it.inv.flags.filter((f) => f.code === 'FL-NSC-FINDING').map(nscFindingRow).sort(jsCmpStr);
        P.check(c, 'browser = CLI (C-S1): the FL-NSC-FINDING rows are the CLI inventory\'s findings (RV-O4)', JSON.stringify([...shown.rows].sort(jsCmpStr)) === JSON.stringify(want) ? true : `page ${JSON.stringify(shown.rows).slice(0, 400)} vs CLI ${JSON.stringify(want).slice(0, 400)}`, { input: it.dir });
        const ready = it.inv.source.readiness === 'ready';
        P.check(c, 'browser = CLI (C-S1): the readiness text is the CLI inventory\'s (RV-O1)', shown.body.includes(ready ? NSC_READY : NSC_NOT_READY) && !shown.body.includes(ready ? NSC_NOT_READY : NSC_READY) ? true : `readiness ${it.inv.source.readiness}: the page does not show exactly ${ready ? NSC_READY : NSC_NOT_READY}`, { input: it.dir });
        P.extra.browserNsc = (P.extra.browserNsc || 0) + 1;
      }
      await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
      let batches = page.locator('[data-testid="batch"]');
      const copyFrom = async (pg, bs, i, name = 'Copy prompt') => { await pg.evaluate(() => navigator.clipboard.writeText('')); await bs.nth(i).getByRole('button', { name, exact: true }).click(); await pg.waitForFunction(() => navigator.clipboard.readText().then((t) => t.length > 0), null, { timeout: 30000 }); return Buffer.from(await pg.evaluate(() => navigator.clipboard.readText()), 'utf8'); };
      const copy = (i, name) => copyFrom(page, batches, i, name);
      const nb = await batches.count();
      P.check(c, 'browser = CLI: batch count', nb === it.cliPrompts.length ? true : `page ${nb} vs CLI ${it.cliPrompts.length}`, { input: it.dir });
      for (let i = 0; i < Math.min(nb, it.cliPrompts.length); i++) { const b = await copy(i); P.check(c, 'browser = CLI: prompt bytes (Copy prompt)', Buffer.compare(b, it.cliPrompts[i]) === 0 ? true : `batch ${i + 1}: ${firstDiff(b, it.cliPrompts[i])}`, { input: it.dir }); }
      if (it.cliSdd) {
        await page.getByLabel('Paste reply').fill(it.paste); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); await page.locator('[data-testid="status"]').waitFor();
        await confirmEveryThing(page, settle); await page.getByLabel('Your name').fill('Parity Tester');
        await page.getByRole('button', { name: /^Accept all \d+ validated$/ }).click();
        await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await settle();
        const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save SDD', exact: true }).click()]);
        const saved = readFileSync(await dl.path()); wr(join(it.dir, 'browser-sdd.jsonld'), saved);
        const a = it.maskAt(saved), b = it.maskAt(it.cliSdd);
        P.check(c, 'browser = CLI: saved SDD bytes (acceptance.at masked)', Buffer.compare(a, b) === 0 ? true : firstDiff(a, b), { input: it.dir });
        P.check(c, 'browser SDD is canonical (R-S1)', isCanonical(saved), { input: it.dir });
        await page.getByLabel('Paste reply').fill(it.badPaste); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle();
        await page.getByRole('button', { name: 'Build repair prompt', exact: true }).click(); await settle();
        const n2 = await batches.count(); const rp = await copy(n2 - 1, 'Copy repair prompt');
        P.check(c, 'browser = CLI: repair prompt bytes', Buffer.compare(rp, it.cliRepair) === 0 ? true : firstDiff(rp, it.cliRepair), { input: it.dir });
        P.extra.browserSddCompared = (P.extra.browserSddCompared || 0) + 1;
      }
      if (it.nsc && it.rerun && it.sddAll) { // N-4: C-S7 on NSC input, then the rerun's prompt and SDD, in a fresh page
        const rr = it.rerun; const { pg } = await open();
        await openFile(pg, 'Open previous SDD', it.sddAll, 'previous.jsonld');
        await openFile(pg, 'Open schema', rr.rerunBytes, 'schema-v2.json');
        const planEl = pg.locator('[data-testid="plan"]'); await planEl.waitFor({ timeout: 30000 });
        const list = async (id) => (await planEl.locator(`[data-testid="${id}"] [data-quoted]`).allInnerTexts()).map((t) => t.trim()).sort(jsCmpStr);
        const lists = { unchanged: await list('plan-unchanged'), changed: await list('plan-changed'), added: await list('plan-added'), removed: await list('plan-removed') };
        const cliLists = Object.fromEntries(['unchanged', 'changed', 'added', 'removed'].map((k) => [k, [...rr.plan[k]].sort(jsCmpStr)]));
        P.check(c, 'browser = CLI (C-S7, NSC): the plan lists are the CLI RerunPlan\'s', JSON.stringify(lists) === JSON.stringify(cliLists) ? true : `page ${JSON.stringify(lists).slice(0, 300)} vs CLI ${JSON.stringify(cliLists).slice(0, 300)}`, { input: it.dir });
        const pflags = await planEl.locator('[data-testid="flag"]').count();
        P.check(c, 'browser = CLI (C-S7, NSC): one plan flag row per RerunPlan flag (extra)', pflags === rr.plan.flags.length ? true : `page ${pflags} vs CLI ${rr.plan.flags.length}`, { input: it.dir });
        P.extra.browserNscReruns = (P.extra.browserNscReruns || 0) + 1;
        if (rr.cliPromptRefusal) { // the CLI refuses C-S3 over this previous SDD: the page builds no batch and shows the refusal's code
          await pg.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle(pg);
          const n0 = await pg.locator('[data-testid="batch"]').count(); const rows = (await pg.locator('[data-testid="problem-row"]').allInnerTexts()).map(wsNorm);
          P.check(c, 'browser = CLI (C-S3 after C-S7, NSC): a refused prompt builds no batch and shows the CLI code', n0 === 0 && rows.some((t) => t.startsWith(String(rr.cliPromptRefusal.code))) ? true : `page ${n0} batch(es), rows ${JSON.stringify(rows).slice(0, 300)}; CLI ${JSON.stringify(rr.cliPromptRefusal)}`, { input: it.dir });
        }
        if (rr.cliPrompts) {
          await pg.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle(pg);
          const bs = pg.locator('[data-testid="batch"]'); const n2 = await bs.count();
          P.check(c, 'browser = CLI (C-S3 after C-S7, NSC): batch count for the open keys', n2 === rr.cliPrompts.length ? true : `page ${n2} vs CLI ${rr.cliPrompts.length}`, { input: it.dir });
          for (let i = 0; i < Math.min(n2, rr.cliPrompts.length); i++) { const b = await copyFrom(pg, bs, i); P.check(c, 'browser = CLI (C-S3 after C-S7, NSC): prompt bytes', Buffer.compare(b, rr.cliPrompts[i]) === 0 ? true : `batch ${i + 1}: ${firstDiff(b, rr.cliPrompts[i])}`, { input: it.dir }); }
          if (rr.cliSdd) {
            await pg.getByLabel('Paste reply').fill(rr.paste); await pg.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(pg); await pg.locator('[data-testid="status"]').waitFor();
            await confirmEveryThing(pg, () => settle(pg)); await pg.getByLabel('Your name').fill('Parity Tester');
            await pg.getByRole('button', { name: /^Accept all \d+ validated$/ }).click();
            await pg.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await settle(pg);
            const [dl] = await Promise.all([pg.waitForEvent('download'), pg.getByRole('button', { name: 'Save SDD', exact: true }).click()]);
            const saved = readFileSync(await dl.path()); wr(join(it.dir, 'browser-sdd-rerun.jsonld'), saved);
            const a = it.maskAt(saved), b = it.maskAt(rr.cliSdd);
            P.check(c, 'browser = CLI (C-S6 --previous after C-S7, NSC): saved SDD bytes (acceptance.at masked)', Buffer.compare(a, b) === 0 ? true : firstDiff(a, b), { input: it.dir });
            P.extra.browserNscRerunSdds = (P.extra.browserNscRerunSdds || 0) + 1;
          }
        }
      }
      P.check(c, 'browser: no request after load', reqs.length === 0 ? true : reqs.join(', '), {});
      P.extra.browserSchemas = (P.extra.browserSchemas || 0) + 1;
    } catch (e) { P.check(c, 'browser parity harness exception', 'exception: ' + e.message.split('\n')[0], { input: it.dir }); }
    finally { for (const x of contexts) await x.close().catch(() => {}); finish(P, c); if (++done % 25 === 0) log(`V-S1 browser ${done}/${items.length}`); }
  });
  await browser.close(); server.close();
}

// =====================================================================================================
// V-S2: key soundness
// =====================================================================================================
async function VS2(results) {
  const P = new Prop('V-S2', 'Keys unique or E-SRC-KEY-COLLISION naming every colliding key; key set invariant under permutation and description edits; keys unescape to source identifiers; flags sorted and shaped (R-S19); no slot from a children edge; one containment slot per nested selector. G1, n ≥ 200.');
  const nl = netlogFor('V-S2');
  const SHAPES = { 'FL-CONTAINMENT': ['code', 'key', 'container', 'selector'], 'FL-INHERITED-USE': ['code', 'key', 'attributes'], 'FL-NO-LABEL': ['code', 'key'], 'FL-SELECT-VALUES-UNKNOWN': ['code', 'key'], 'FL-UNMAPPED-TYPE': ['code', 'key'] };
  const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  let collisionCases = 0;
  await pool(Array.from({ length: N(200) }, (_, i) => i), 6, async (i) => {
    const seed = `${TAG}/V-S2/${i}`; const c = P.begin(seed); c.dir = caseDir('V-S2', i);
    try {
      const g = g1(seed, { collisionRate: 0.15 }); const rng = new Rng(seed + '/t');
      if (g.exp.colliding.length) collisionCases++;
      const perm = permute(g.schema, rng.fork('p')); const ed = editDescriptions(g.schema, rng.fork('e')); const pe = editDescriptions(perm, rng.fork('pe'));
      for (const v of [perm, ed, pe]) { const e = validateAtlassian(v); if (e.length) throw new Error('variant invalid vs Atlassian schema'); }
      const variants = [['original', g.bytes], ['permuted', toBytes(perm)], ['descriptions edited', toBytes(ed)], ['permuted + edited', toBytes(pe)]];
      const keySets = [];
      for (const [name, bytes] of variants) {
        const S = join(c.dir, `${name.replace(/\W+/g, '-')}.json`); wr(S, bytes);
        const r = await sdd(['parse', S], { netlog: nl }); const info = { input: S, command: r.argv, output: brief(r) };
        let inv; try { inv = JSON.parse(r.stdout.toString('utf8')); } catch { P.check(c, 'parse output is JSON', false, info); continue; }
        if (g.exp.colliding.length === 0) {
          const keys = [...inv.objectTypes.map((o) => o.key), ...inv.attributes.map((a) => a.key)];
          P.check(c, 'keys unique or E-SRC-KEY-COLLISION names every colliding key', r.code === 0 && new Set(keys).size === keys.length ? true : `exit ${r.code}, ${keys.length - new Set(keys).size} duplicate keys, errors ${JSON.stringify(inv.errors).slice(0, 300)}`, info);
          keySets.push([name, JSON.stringify([...keys].sort())]);
          P.check(c, 'oracle: key set equals the R-S2 keys computed from the generator model', JSON.stringify([...keys].sort()) === JSON.stringify(g.exp.keys.filter((k) => !k.startsWith('ct:')).sort()) ? true : 'key sets differ', info);
          // unescape to source identifier, from the inventory's own fields
          const tname = new Map(inv.objectTypes.map((o) => [o.key, o.name]));
          let bad = [];
          for (const o of inv.objectTypes) if (unesc(o.key.slice(3)) !== (o.externalId ?? o.name) || !o.key.startsWith('ot:')) bad.push(o.key);
          for (const a of inv.attributes) {
            if (a.externalId != null) { if (unesc(a.key.slice(3)) !== a.externalId) bad.push(a.key); }
            else { const parts = a.key.slice(3).split('/'); if (parts.length !== 2 || unesc(parts[0]) !== tname.get(a.owner) || unesc(parts[1]) !== a.name) bad.push(a.key); }
          }
          // and against the model's identifiers (names/externalIds of the generator)
          for (const s of g.exp.sourceIds) { if (!keys.includes(s.key)) bad.push('missing ' + s.key); }
          P.check(c, 'every key unescapes (RFC 6901) to its source identifier', bad.length ? bad.slice(0, 5).join(' | ') : true, info);
          P.check(c, 'source.identification per R-S2', inv.source.identification === g.exp.identification ? true : `${inv.source.identification} vs ${g.exp.identification}`, info);
          // flags
          const fl = inv.flags || [];
          let shape = true;
          for (let k = 1; k < fl.length; k++) if ((cmp(fl[k - 1].code, fl[k].code) || cmp(fl[k - 1].key, fl[k].key)) > 0) { shape = `not sorted at ${k}: ${fl[k - 1].code} ${fl[k - 1].key} > ${fl[k].code} ${fl[k].key}`; break; }
          for (const f of fl) { const s = SHAPES[f.code]; if (!s) { shape = `unexpected code ${f.code}`; break; } if (Object.keys(f).join(',') !== s.join(',')) { shape = `${f.code} ${f.key} fields ${Object.keys(f)} want ${s}`; break; } if (f.attributes && JSON.stringify(f.attributes) !== JSON.stringify([...f.attributes].sort())) { shape = `FL-INHERITED-USE attributes not sorted ${f.key}`; break; } }
          P.check(c, 'flags sorted and shaped per R-S19', shape, info);
          P.check(c, 'oracle: flags equal the R-S19 set computed from the generator model', JSON.stringify(fl) === JSON.stringify(g.exp.flags) ? true : `got ${JSON.stringify(fl).slice(0, 400)} want ${JSON.stringify(g.exp.flags).slice(0, 400)}`, info);
          if (name === 'original' || name === 'permuted + edited') {
            const I = join(c.dir, `${name.replace(/\W+/g, '-')}.inv.jsonld`); wr(I, r.stdout);
            const k = await sdd(['skeleton', I], { netlog: nl });
            let sk; try { sk = JSON.parse(k.stdout.toString()); } catch { P.check(c, 'skeleton succeeds', false, { command: k.argv, output: brief(k) }); continue; }
            const by = (kind) => sk.slots.filter((s) => s.kind === kind).map((s) => s.key).sort();
            const want = g.exp.slots;
            const ok = ['type', 'attribute', 'reference'].every((kd) => JSON.stringify(by(kd)) === JSON.stringify([...want[kd]].sort())) && sk.slots.every((s) => ['type', 'attribute', 'reference', 'containment'].includes(s.kind));
            P.check(c, 'no slot is derived from a children edge (slots = items + nested selectors)', ok ? true : `slot keys differ: ${JSON.stringify(sk.slots.map((s) => s.key)).slice(0, 300)}`, { command: k.argv });
            const ct = sk.slots.filter((s) => s.kind === 'containment');
            const ctOk = ct.length === g.exp.containment.length && g.exp.containment.every((e) => ct.filter((s) => s.key === e.key && s.child === e.child && s.container === e.container).length === 1);
            P.check(c, 'every nested selector yields exactly one containment slot (R-S4)', ctOk ? true : `got ${JSON.stringify(ct)} want ${JSON.stringify(g.exp.containment)}`, { command: k.argv });
          }
        } else {
          const coll = (inv.errors || []).filter((e) => e.code === 'E-SRC-KEY-COLLISION').map((e) => e.key);
          const ok = r.code === 1 && g.exp.colliding.every((k) => coll.includes(k)) && coll.every((k) => g.exp.colliding.includes(k));
          P.check(c, 'keys unique or E-SRC-KEY-COLLISION names every colliding key', ok ? true : `exit ${r.code}; colliding ${JSON.stringify(g.exp.colliding)}; errors ${JSON.stringify(inv.errors).slice(0, 400)}`, info);
          P.check(c, 'R-S3: errored inventory has empty objectTypes and attributes', inv.objectTypes?.length === 0 && inv.attributes?.length === 0 ? true : 'non-empty', info);
          keySets.push([name, JSON.stringify([...coll].sort())]);
        }
      }
      P.check(c, 'key set invariant under permutation and description edits', keySets.every(([, k]) => k === keySets[0][1]) ? true : keySets.map(([n, k]) => `${n}: ${k.slice(0, 120)}`).join(' | '), { input: c.dir });
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 400), { input: c.dir }); }
    finally { finish(P, c); }
  });
  P.extra.collisionCases = collisionCases;
  // NSC input (v0.8): the key set equals the contract's entity and attribute ids, one slot per id, invariant under
  // member reordering (R-S26, R-S27). Each G3 contract is parsed as drawn, with its members reordered at every level,
  // and reordered with every description replaced (extra).
  const jsCmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  await pool(Array.from({ length: NG3(200) }, (_, i) => i), 6, async (i) => {
    const seed = g3Seed('V-S2', i); const c = P.begin(seed); c.dir = caseDir('V-S2', 'g3-' + i);
    try {
      const g = g3(seed), rng = new Rng(seed + '/t'), ct = g.contract;
      const ids = ct.entities.flatMap((e) => [e.id, ...e.attributes.map((a) => a.id)]);
      const variants = [['as drawn', g.bytes], ['members reordered', nscSerialize(reorder(ct, rng.fork('r')), rng.pick(['pretty', 'compact']))], ['reordered + descriptions replaced (extra)', nscSerialize(reorder(nscWithDescriptions(ct, rng.fork('d')), rng.fork('r2')), 'pretty')]];
      const sets = [];
      for (const [name, bytes] of variants) {
        const S = join(c.dir, `${name.replace(/\W+/g, '-')}.contract.json`); wr(S, bytes);
        P.check(c, 'harness: every variant is admitted by the validator', nscAdmitted(nscAssess(bytes)) ? true : name, { input: S });
        const r = await sdd(['parse', S], { netlog: nl }); const info = { input: S, command: r.argv, output: brief(r) };
        if (r.code !== 0) { P.check(c, 'NSC: parse succeeds on an admitted contract', false, info); continue; }
        const inv = JSON.parse(r.stdout.toString('utf8')), keys = [...inv.objectTypes, ...inv.attributes].map((x) => x.key);
        P.check(c, 'NSC: the key set equals the entity and attribute ids of the contract, one per id (R-S26, R-S27)', JSON.stringify([...keys].sort(jsCmp)) === JSON.stringify([...ids].sort(jsCmp)) && new Set(keys).size === keys.length ? true : `keys ${JSON.stringify(keys).slice(0, 300)} vs ids ${JSON.stringify(ids).slice(0, 300)}`, info);
        P.check(c, 'NSC: every key matches the stableId pattern (R-S27)', keys.every((k) => NS.STABLE_ID.test(k)) ? true : keys.filter((k) => !NS.STABLE_ID.test(k)).join(' | '), info);
        P.check(c, 'NSC: slot kinds from R-S26 (extra)', JSON.stringify(inv.attributes.map((a) => [a.key, a.kind])) === JSON.stringify(NS.slotsOf(ct).filter((x) => x.kind !== 'type').map((x) => [x.key, x.kind])) ? true : 'kinds differ', info);
        P.check(c, 'NSC: flags sorted per R-S19 (extra)', JSON.stringify([...inv.flags].sort(NS.flagOrder)) === JSON.stringify(inv.flags) ? true : 'flags not in R-S19 order', info);
        sets.push([name, JSON.stringify([...keys].sort(jsCmp))]);
        const I = S + '.inv.jsonld'; wr(I, r.stdout); const k = await sdd(['skeleton', I], { netlog: nl });
        if (k.code !== 0) { P.check(c, 'NSC: skeleton succeeds', false, { command: k.argv, output: brief(k) }); continue; }
        const sk = JSON.parse(k.stdout.toString('utf8'));
        P.check(c, 'NSC: one skeleton slot per id (R-S26)', JSON.stringify(sk.slots.map((x) => x.key)) === JSON.stringify(NS.slotsOf(ct).map((x) => x.key)) ? true : 'slot keys differ from the ids in contract order', { command: k.argv });
      }
      P.check(c, 'NSC: the key set is invariant under member reordering', sets.length === variants.length && sets.every(([, k]) => k === sets[0][1]) ? true : sets.map(([n, k]) => `${n}: ${k.slice(0, 100)}`).join(' | '), { input: c.dir });
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 400), { input: c.dir }); }
    finally { finish(P, c); }
  });
  P.extra.g3Cases = NG3(200);
  netguardClause(P, 'V-S2');
  results['V-S2'] = P.json();
}

// =====================================================================================================
// V-S3: coverage closure
// =====================================================================================================
async function VS3(results) {
  const P = new Prop('V-S3', 'validated ⇒ mapping keys = DATA keys; every mutation caught with its code; batches partition the slot keys; every boundary forced (R-S12); budget 50,000 ⇒ E-PROMPT-BUDGET. G1 × budgets {69,000, 200,000} × proposals with 0–3 dropped/duplicated/renamed keys, n ≥ 200 triples; budget 50,000 on every schema.');
  const nl = netlogFor('V-S3');
  let triples = 0; const mutStats = { drop: 0, dup: 0, rename: 0, zero: 0 }, mlStats = {};
  // v0.8: G1 schemas, then G3 contracts (the same triples and budgets; the property does not depend on the format).
  const items = [...Array.from({ length: N(100) }, (_, i) => ({ i })), ...Array.from({ length: NG3(100) }, (_, k) => ({ i: 'g3-' + k, g3: k }))];
  await pool(items, 6, async ({ i, g3: k3 }) => {
    const seed = k3 !== undefined ? g3Seed('V-S3', k3) : `${TAG}/V-S3/${i}`; const c = P.begin(seed); c.dir = caseDir('V-S3', i);
    try {
      const g = k3 !== undefined ? g3(seed) : g1(seed); const rng = new Rng(seed + '/m'); const asg = new Assignment(seed + '/asg');
      const ps = await parseSkel(c.dir, g.bytes, nl);
      if (!ps.sk) { P.check(c, 'parse+skeleton succeed on G1', false, { command: ps.p.argv, output: brief(ps.k || ps.p) }); return; }
      const slotKeys = ps.sk.slots.map((s) => s.key);
      const p50 = join(c.dir, 'p50'); const r50 = await sdd(['prompt', ps.K, ps.I, '--budget', '50000', '--out-dir', p50], { netlog: nl });
      P.check(c, 'budget 50,000 ⇒ E-PROMPT-BUDGET (exit 1, nothing written)', r50.code === 1 && stderrCode(r50)?.code === 'E-PROMPT-BUDGET' && (!existsSync(p50) || readdirSync(p50).length === 0) ? true : `exit ${r50.code} stderr ${r50.stderr.slice(0, 200)} dirExists ${existsSync(p50)}`, { command: r50.argv, output: brief(r50) });
      for (const budget of [69000, 200000]) {
        // v1.0 (R-S12): each triple also draws --max-lines from {8, 39, 120}, or leaves it out (the default, 120).
        const ml = rng.pick([8, 39, 120, null]); const maxLines = ml ?? 120; mlStats[ml ?? 'default'] = (mlStats[ml ?? 'default'] || 0) + 1;
        const D = join(c.dir, `p${budget}`); const r = await sdd(['prompt', ps.K, ps.I, '--budget', String(budget), ...(ml ? ['--max-lines', String(ml)] : []), '--out-dir', D], { netlog: nl });
        const info = { input: c.dir, command: r.argv, output: brief(r) };
        if (r.code !== 0) { P.check(c, 'prompt succeeds', false, info); continue; }
        const files = promptFiles(D); const texts = files.map((f) => readFileSync(join(D, f), 'utf8')); const pp = texts.map(parsePrompt);
        const set = rj(join(D, 'prompt-set.jsonld'));
        const all = pp.flatMap((p) => p.data.map((d) => d.key));
        P.check(c, "the batches' DATA keys partition the skeleton's slot keys", JSON.stringify(all) === JSON.stringify(slotKeys) ? true : `concat of DATA keys (${all.length}) ≠ slot keys (${slotKeys.length})`, info);
        P.check(c, 'R-S12: every batch is whole groups (starts with a type slot)', pp.every((p) => p.data.length && p.data[0].kind === 'type') ? true : 'a batch does not start at a group', info);
        // label-independent size: bytes of the prompt rendered with label 1/1 (the label occurs twice: header and example)
        const size1 = texts.map((t, k) => Buffer.byteLength(t) - 2 * (Buffer.byteLength(pp[k].batch) - 3));
        const groups = (p) => { const gs = []; for (const d of p.dataLines) { if (JSON.parse(d).kind === 'type') gs.push([]); gs[gs.length - 1].push(d); } return gs; };
        const gb = (g) => g.reduce((a, l) => a + Buffer.byteLength(l) + 1, 0);
        let forced = true, linesOk = true; const wantW = [];
        for (let k = 0; k < pp.length; k++) {
          const gs = groups(pp[k]), n = pp[k].data.length;
          if (size1[k] > budget || n > maxLines) {
            if (gs.length !== 1) { forced = `batch ${k + 1} has ${gs.length} groups, ${size1[k]} bytes (budget ${budget}) and ${n} lines (maxLines ${maxLines})`; break; }
            if (size1[k] > budget) wantW.push({ code: 'W-PROMPT-OVERSIZE', key: pp[k].data[0].key, bytes: size1[k], budget });
            if (n > maxLines) wantW.push({ code: 'W-PROMPT-LINES', key: pp[k].data[0].key, lines: n, maxLines });
          }
          if (n > maxLines && gs.length !== 1) linesOk = `batch ${k + 1} holds ${n} > ${maxLines} lines and is not one group`;
          if (k + 1 < pp.length) { const next = groups(pp[k + 1])[0]; if (!(size1[k] + gb(next) > budget || n + next.length > maxLines)) { forced = `boundary after batch ${k + 1} not forced: ${size1[k]} + ${gb(next)} ≤ ${budget} bytes and ${n} + ${next.length} ≤ ${maxLines} lines`; break; } }
        }
        P.check(c, 'every batch boundary is forced (greedy fill, R-S12)', forced, info);
        P.check(c, '(v1.0) every batch holds at most maxLines lines unless it is one group with W-PROMPT-LINES (R-S12)', linesOk, info);
        P.check(c, "(v1.0) the PromptSet's lines equal the DATA line counts, and its maxLines the limit (R-S12)", JSON.stringify(set.prompts.map((x) => x.lines)) === JSON.stringify(pp.map((x) => x.data.length)) && set.maxLines === maxLines ? true : `lines ${JSON.stringify(set.prompts.map((x) => x.lines))} vs ${JSON.stringify(pp.map((x) => x.data.length))}; maxLines ${set.maxLines} vs ${maxLines}`, info);
        P.check(c, 'R-S12: W-PROMPT-OVERSIZE and (v1.0) W-PROMPT-LINES exactly for oversize groups, in group order (extra)', JSON.stringify(set.warnings) === JSON.stringify(wantW) ? true : `got ${JSON.stringify(set.warnings).slice(0, 300)} want ${JSON.stringify(wantW).slice(0, 300)}`, info);
        // the triple
        triples++;
        const bi = rng.int(0, pp.length - 1); const P1 = join(D, files[bi]);
        const prop = correctProposal(texts[bi], asg); const keys = prop.mappings.map((m) => m.key);
        const nm = rng.int(0, 3); const victims = rng.sample(keys, nm); const expectErr = []; const muts = [];
        let maps = prop.mappings.slice();
        for (const k of victims) {
          const op = rng.pick(['drop', 'dup', 'rename']); muts.push(`${op} ${k}`); mutStats[op]++;
          const idx = maps.findIndex((m) => m.key === k);
          if (op === 'drop') { maps.splice(idx, 1); expectErr.push(['E-CHK-MISSING', k]); }
          else if (op === 'dup') { maps.splice(idx + 1, 0, { ...maps[idx] }); expectErr.push(['E-CHK-DUPLICATE', k]); }
          else { const nk = k + ' (renamed)'; maps[idx] = { ...maps[idx], key: nk }; expectErr.push(['E-CHK-MISSING', k], ['E-CHK-UNKNOWN-KEY', nk]); }
        }
        if (!nm) mutStats.zero++;
        const pasteP = join(c.dir, `paste-${budget}.txt`); wr(pasteP, toPaste({ ...prop, mappings: maps }, rng.pick(['fenced', 'bare'])));
        const ck = await sdd(['check', ps.K, P1, pasteP], { netlog: nl }); let rep; try { rep = JSON.parse(ck.stdout.toString()); } catch { P.check(c, 'check produces a report', false, { command: ck.argv, output: brief(ck) }); continue; }
        const ci = { input: pasteP, command: ck.argv, output: { exit: ck.code, errors: rep.errors?.slice(0, 8) }, mutations: muts };
        if (rep.status === 'validated') P.check(c, 'validated ⇒ mapping keys = the DATA keys exactly', JSON.stringify(maps.map((m) => m.key)) === JSON.stringify(pp[bi].data.map((d) => d.key)) ? true : 'validated with keys ≠ DATA keys', ci);
        const got = (rep.errors || []).map((e) => [e.code, e.key]);
        const caught = expectErr.every(([cd, k]) => got.some(([gc, gk]) => gc === cd && gk === k));
        P.check(c, 'every mutation is caught with its code', caught && (nm === 0) === (rep.status === 'validated') ? true : `mutations ${muts.join('; ')}; status ${rep.status}; errors ${JSON.stringify(got).slice(0, 300)}`, ci);
        const exact = got.length === expectErr.length && caught;
        P.check(c, 'no error beyond the mutations (extra: the base proposal is correct)', exact ? true : `expected ${JSON.stringify(expectErr)} got ${JSON.stringify(got).slice(0, 300)}`, ci);
      }
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 400), { input: c.dir }); }
    finally { finish(P, c); }
  });
  P.extra.triples = triples; P.extra.mutations = mutStats; P.extra.maxLines = mlStats; P.extra.schemas = P.cases; P.extra.g3Contracts = NG3(100);
  P.notes.push(`n counts schemas; each schema yields 2 triples (budgets 69,000 and 200,000) plus the 50,000 run: ${triples} triples.`);
  netguardClause(P, 'V-S3');
  results['V-S3'] = P.json();
}

// =====================================================================================================
// V-S4: untrusted text containment
// =====================================================================================================
async function VS4(results) {
  const P = new Prop('V-S4', '(i) DATA lines parse as JSON; source strings only as JSON-escaped values inside DATA; (ii) exactly one END DATA line, no CR/U+2028/U+2029; (iii) description-only pairs in one batch differ only inside DATA and in the 2 skeleton-hash occurrences. Every prompt and repair prompt, G1 with K1, n ≥ 200.');
  const nl = netlogFor('V-S4');
  const FIELDS = { type: ['key', 'kind', 'name', 'description', 'parent', 'selectors'], attribute: ['key', 'kind', 'name', 'description', 'owner', 'jiraType'], reference: ['key', 'kind', 'name', 'description', 'owner', 'target'], containment: ['key', 'kind', 'child', 'container', 'selector'] };
  let promptsChecked = 0, repairChecked = 0, pairs = 0; const knownStats = { sdds: 0, prompts: 0, knownLines: 0, repairs: 0, k1Labels: 0 };
  async function knownPart(c, ps, D, files, seed, rng, descMap, baseline, fields, names, leakList) {
    for (const f of files) { const t = readFileSync(join(D, f), 'utf8'); P.check(c, '(v1.0) without --previous the previous: line reads none and KNOWN THINGS holds no line', parsePromptV4(t).previous === 'none' && parsePromptV4(t).knownLines.length === 0 ? true : `${f}: previous ${parsePromptV4(t).previous}, ${parsePromptV4(t).knownLines.length} KNOWN lines`, { input: join(D, f) }); }
    // an SDD with every slot accepted, from G4 replies whose labels are all K1 text
    const g = new G4(new Assignment(seed + '/asg-known'), { hostileLabelRate: 1 }), checked = [], pairsK = [];
    for (const f of files) {
      const reply = g.reply(readFileSync(join(D, f), 'utf8')), PP = join(c.dir, f + '.known.paste.txt'), R = join(c.dir, f + '.known.report.jsonld'); wr(PP, toPaste(reply, 'bare'));
      const ck = await sdd(['check', ps.K, join(D, f), PP, '--out', R], { netlog: netlogFor('V-S4') });
      if (ck.code !== 0) { P.check(c, 'harness: G4 reply validates (V-S4 known part)', existsSync(R) ? JSON.stringify(rj(R).errors.slice(0, 3)) : brief(ck).stderr, { command: ck.argv }); return; }
      checked.push('--checked', R, PP); pairsK.push([R, reply]);
    }
    const DF = join(c.dir, 'known-dec.json'); wr(DF, JSON.stringify({ by: 'V-S4', decisions: ps.sk.slots.map((x) => ({ key: x.key, decision: 'accept' })), nullEquivalents: {}, confirmations: confirmAll(pairsK) }));
    const S = join(c.dir, 'known-sdd.jsonld'); const a = await sdd(['accept', ps.K, ps.I, DF, ...checked, '--out', S], { netlog: netlogFor('V-S4') });
    if (a.code !== 0) { P.check(c, 'harness: accept (V-S4 known part)', brief(a).stderr, { command: a.argv }); return; }
    knownStats.sdds++; const sddObj = rj(S), sddSha = sha(rd(S));
    const want = [...sddObj.things].sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0)).map((t) => escSep(JSON.stringify({ key: t.key, class: t.class, label: t.label })));
    knownStats.k1Labels += sddObj.things.filter((t) => K1.some((k) => k.text === t.label)).length;
    const DK = join(c.dir, 'pk'); const r = await sdd(['prompt', ps.K, ps.I, '--previous', S, '--out-dir', DK], { netlog: netlogFor('V-S4') });
    if (r.code !== 0) { P.check(c, 'prompt --previous succeeds', false, { command: r.argv, output: brief(r) }); return; }
    let first = null;
    for (const f of promptFiles(DK)) {
      const t = readFileSync(join(DK, f), 'utf8'), info = { input: join(DK, f), command: r.argv }; knownStats.prompts++;
      const p = contain(c, t, f + ' (--previous)', info, descMap, baseline, fields, names, leakList); if (!p) continue;
      const q = parsePromptV4(t); knownStats.knownLines += q.knownLines.length; if (!first) first = { f, t, q };
      P.check(c, '(v1.0) the previous: line names the sha256 of --previous (R-S11, R-S41)', q.previous === sddSha ? true : `previous: ${q.previous}, want ${sddSha}`, info);
      let bad = null;
      for (const l of q.knownLines) { let o; try { o = JSON.parse(l); } catch { bad = `unparsable KNOWN line ${l.slice(0, 80)}`; break; } if (Object.keys(o).join() !== 'key,class,label') { bad = `KNOWN fields ${Object.keys(o)}`; break; } if (escSep(JSON.stringify(o)) !== l) { bad = 'KNOWN line is not JSON.stringify with U+2028/9 escaped'; break; } }
      P.check(c, '(v1.0) every KNOWN line parses as JSON and holds exactly key, class and label (R-S41)', bad ?? true, info);
      P.check(c, '(v1.0) the KNOWN lines are the previous SDD\'s things in key order (R-S41, extra)', JSON.stringify(q.knownLines) === JSON.stringify(want) ? true : `got ${q.knownLines.length} lines, want ${want.length}`, info);
      P.check(c, '(v1.0) exactly one line equals -----END KNOWN THINGS-----', q.lines.filter((l) => l === '-----END KNOWN THINGS-----').length === 1 ? true : 'not exactly one', info);
      // a label occurs only JSON-escaped inside its KNOWN line: outside DATA and KNOWN, the text is the baseline's
      const kn = inKnown(p), outside = q.lines.filter((_, k) => (k < p.dataStart || k >= p.dataEnd) && !kn(k)).join('\n');
      const leak = sddObj.things.find((th) => th.label.length >= 6 && outside.includes(th.label) && !baseline.includes(th.label));
      P.check(c, '(v1.0) a known thing\'s label occurs only JSON-escaped inside its KNOWN line (R-S11, R-S41)', leak ? `label ${JSON.stringify(leak.label).slice(0, 120)} outside its line` : true, info);
    }
    if (!first) return;
    // a repair prompt's KNOWN lines equal its checked prompt's (R-S41: C-S5 copies them)
    const bad = rejectedVariant(new G4(new Assignment(seed + '/asg-known2')).reply(first.t), rng.fork('known-bad'));
    const BP = join(c.dir, 'known-bad.txt'), BR = join(c.dir, 'known-bad.jsonld'); wr(BP, toPaste(bad, 'bare'));
    const ck = await sdd(['check', ps.K, join(DK, first.f), BP, '--out', BR], { netlog: netlogFor('V-S4') });
    if (ck.code !== 1) { P.check(c, 'harness: rejected variant is rejected (known part)', brief(ck).stderr || 'validated', { command: ck.argv }); return; }
    const RP = join(c.dir, 'known-repair.txt'); const rr = await sdd(['repair', ps.K, ps.I, BR, join(DK, first.f), '--out', RP], { netlog: netlogFor('V-S4') });
    if (rr.code !== 0) { P.check(c, 'repair succeeds on a rejected report', false, { command: rr.argv, output: brief(rr) }); return; }
    knownStats.repairs++; const rq = parsePromptV4(readFileSync(RP, 'utf8'));
    P.check(c, '(v1.0) a repair prompt\'s KNOWN lines equal its checked prompt\'s, and its previous: line too (R-S41, W-CS5-Δ2)', JSON.stringify([rq.knownLines, rq.previous]) === JSON.stringify([first.q.knownLines, first.q.previous]) ? true : 'differ', { input: RP, command: rr.argv });
  }
  // v1.0: the KNOWN THINGS lines (between its two delimiter lines) are judged apart, like DATA's.
  const inKnown = (p) => { const b = p.lines.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----'), e = p.lines.indexOf('-----END KNOWN THINGS-----'); return (k) => b >= 0 && k > b && k < e; };
  const normOutside = (p) => { const kn = inKnown(p); return p.lines.filter((_, k) => (k < p.dataStart || k >= p.dataEnd) && !kn(k)).map((l) => l.replace(/[0-9a-f]{64}/g, 'H').replace(/^batch: .*/, 'batch: L').replace(/^round: .*/, 'round: R').replace(/^previous: .*/, 'previous: P').replace(/"batch": "[^"]*"/, '"batch": "L"')).join('\n'); };
  // `fields` is R-S11's (Jira) or R-S29's (NSC) DATA field table; `names` (NSC) maps a key to its source name, carried
  // verbatim too; `leak` lists the source strings that may occur only inside DATA.
  const contain = (c, text, what, info, descMap, baseline, fields = FIELDS, names = null, leakList = [...descMap.values()]) => {
    const ii = !text.includes('\r') && !/[\u2028\u2029]/.test(text);
    const endLines = text.split('\n').filter((l) => l === '-----END DATA-----').length;
    P.check(c, '(ii) exactly one LF-delimited line equals -----END DATA-----', endLines === 1 ? true : `${endLines} END DATA lines in ${what}`, info);
    P.check(c, '(ii) no CR, U+2028 or U+2029 in the prompt', ii ? true : `${what}: CR ${text.includes('\r')} U+2028 ${text.includes('\u2028')} U+2029 ${text.includes('\u2029')}`, info);
    let p; try { p = parsePrompt(text); } catch (e) { P.check(c, '(i) every DATA line parses as JSON', `${what}: ${e.message}`, info); return null; }
    let bad = null;
    for (const l of p.dataLines) { let o; try { o = JSON.parse(l); } catch { bad = `unparsable DATA line ${l.slice(0, 80)}`; break; } if (escSep(JSON.stringify(o)) !== l) { bad = `DATA line is not JSON.stringify(+U+2028/9 escapes): ${l.slice(0, 80)}`; break; } const f = fields[o.kind]; if (!f || Object.keys(o).join() !== f.join()) { bad = `DATA fields ${Object.keys(o)} for ${o.kind}`; break; } if ('description' in o && descMap.has(o.key) && descMap.get(o.key) !== o.description) { bad = `description of ${o.key} not carried verbatim`; break; } if (names && 'name' in o && names.get(o.key) !== o.name) { bad = `name of ${o.key} not carried verbatim`; break; } }
    P.check(c, '(i) every DATA line parses as JSON (R-S11 field set, verbatim JSON-escaped source text)', bad ?? true, info);
    const out = normOutside(p);
    let leak = null;
    // R-S22's ERRORS lines are excluded here: they echo the report's fields (incl. keys taken from the LLM reply, which
    // may carry K1-like text), and are checked separately to be exactly the report's errors, JSON-encoded.
    const outNoErrors = out.split('\n').filter((l) => !l.startsWith('{"code":')).join('\n'); const leakStrings = leakList;
    for (const d of leakStrings) if (typeof d === 'string' && d.length >= 6 && outNoErrors.includes(d) && !baseline.includes(d)) { leak = d; break; }
    if (!leak && baseline && out.split('\n').filter((l) => !l.startsWith('{"code":') && l !== '' && !/^ERRORS IN YOUR PREVIOUS REPLY|^Your previous reply/.test(l)).join('\n') !== baseline.split('\n').filter((l) => l !== '').join('\n')) leak = 'text outside DATA differs from the plain-description baseline';
    P.check(c, '(i) source strings occur only inside DATA (outside-DATA text independent of descriptions)', leak ? `${what}: ${JSON.stringify(leak).slice(0, 200)}` : true, info);
    return p;
  };
  // v0.8: G1 schemas, then G3 contracts. For NSC input the DATA fields are R-S29's, and names as well as descriptions are
  // source strings (K1 text in both); the baseline makes both plain.
  const items = [...Array.from({ length: N(200) }, (_, i) => ({ i })), ...Array.from({ length: NG3(200) }, (_, k) => ({ i: 'g3-' + k, g3: k }))];
  await pool(items, 6, async ({ i, g3: k3 }) => {
    const seed = k3 !== undefined ? g3Seed('V-S4', k3) : `${TAG}/V-S4/${i}`; const c = P.begin(seed); c.dir = caseDir('V-S4', i);
    try {
      const rng = new Rng(seed + '/v'); const asg = new Assignment(seed + '/asg');
      let bytes, plainBytes, pairBytes, descMap, names = null, leakList, fields = FIELDS;
      if (k3 !== undefined) {
        const g = g3(seed), ct = g.contract, slots = NS.slotsOf(ct); bytes = g.bytes;
        descMap = new Map(slots.filter((x) => x.kind !== 'containment').map((x) => [x.key, (x.kind === 'type' ? x.entity.description : x.attribute.description) ?? null]));
        names = new Map(slots.map((x) => [x.key, x.kind === 'type' ? x.entity.name : x.attribute.name]));
        leakList = [...descMap.values(), ...names.values()]; fields = NS.DATA_FIELDS;
        plainBytes = nscSerialize(nscPlain(ct), 'pretty'); pairBytes = nscSerialize(nscWithDescriptions(ct, rng.fork('pair')), 'pretty');
      } else {
        const g = g1(seed); bytes = g.bytes;
        descMap = new Map(g.exp.sourceIds.map((s, k) => [s.key, g.exp.descriptions[k]])); leakList = [...descMap.values()];
        // plain-description baseline
        const plain = JSON.parse(JSON.stringify(g.model)); for (const t of plain.types) { t.desc = 'plain'; for (const a of t.attrs) a.desc = 'plain'; }
        plainBytes = toBytes(render(plain)); pairBytes = toBytes(render(withDescriptions(g.model, rng.fork('pair'))));
      }
      const b0 = await parseSkel(mkdirp(join(c.dir, 'plain')), plainBytes, nl);
      const ps = await parseSkel(c.dir, bytes, nl);
      if (!ps.sk || !b0.sk) { P.check(c, 'parse+skeleton succeed', false, { command: ps.p.argv, output: brief(ps.p) }); return; }
      const D0 = join(c.dir, 'plain', 'p'); await sdd(['prompt', b0.K, b0.I, '--out-dir', D0], { netlog: nl });
      const baseline = normOutside(parsePrompt(readFileSync(join(D0, promptFiles(D0)[0]), 'utf8')));
      const D = join(c.dir, 'p'); const r = await sdd(['prompt', ps.K, ps.I, '--out-dir', D], { netlog: nl });
      if (r.code !== 0) { P.check(c, 'prompt succeeds', false, { command: r.argv, output: brief(r) }); return; }
      const files = promptFiles(D);
      let p1 = null;
      for (const f of files) { const t = readFileSync(join(D, f), 'utf8'); const p = contain(c, t, f, { input: join(D, f), command: r.argv }, descMap, baseline, fields, names, leakList); promptsChecked++; if (!p1) p1 = { p, t, f }; }
      // repair prompt; half the time a renamed key carrying K1 text (it reaches the ERRORS block)
      const hostile = rng.bool(0.5) ? ' ' + rng.pick(K1.filter((k) => ['u2028', 'u2029', 'end-data', 'newline', 'crlf', 'mixed', 'begin-catalogue'].includes(k.cls))).text : null;
      const prop = correctProposal(p1.t, asg); const bad = rejectedVariant(prop, rng.fork('bad'), hostile);
      const bp = join(c.dir, 'bad.txt'); wr(bp, toPaste(bad)); const R = join(c.dir, 'bad.jsonld');
      const ck = await sdd(['check', ps.K, join(D, p1.f), bp, '--out', R], { netlog: nl });
      if (ck.code === 1 && existsSync(R)) {
        const RP = join(c.dir, 'repair.txt'); const rr = await sdd(['repair', ps.K, ps.I, R, join(D, p1.f), '--out', RP], { netlog: nl });
        const info = { input: c.dir, command: rr.argv, output: brief(rr), hostileKey: hostile };
        if (rr.code === 0) {
          const t = readFileSync(RP, 'utf8'); const p = contain(c, t, 'repair prompt', info, descMap, baseline, fields, names, leakList); repairChecked++;
          if (p) {
            P.check(c, 'repair: same DATA lines as the checked prompt (R-S22, extra)', JSON.stringify(p.dataLines) === JSON.stringify(p1.p.dataLines) ? true : 'DATA lines differ', info);
            const errLines = p.lines.filter((l) => l.startsWith('{"code":'));
            P.check(c, 'repair: every ERRORS line parses as JSON (copied text JSON-escaped)', errLines.length && errLines.every((l) => { try { JSON.parse(l); return true; } catch { return false; } }) ? true : `ERRORS lines ${errLines.length}`, info);
            const want = JSON.parse(readFileSync(R, 'utf8')).errors.map((e) => escSep(JSON.stringify(e)));
            P.check(c, 'repair: the ERRORS lines are exactly the report\'s errors, in report order, JSON-encoded (R-S22)', JSON.stringify(errLines) === JSON.stringify(want) ? true : `got ${errLines.length} lines, want ${want.length}; first: ${JSON.stringify(errLines[0]).slice(0, 160)}`, info);
          }
        } else P.check(c, 'repair succeeds on a rejected report', false, info);
      } else P.check(c, 'harness: rejected variant is rejected', false, { command: ck.argv, output: brief(ck) });
      // v1.0 (R-S11, R-S41): the same prompts built with --previous an SDD of this schema whose things' labels are K1 text.
      await knownPart(c, ps, D, files, seed, rng, descMap, baseline, fields, names, leakList);
      // (iii) pair: same schema, every description replaced; one batch (large budget)
      const pa = await parseSkel(mkdirp(join(c.dir, 'pairA')), bytes, nl), pb = await parseSkel(mkdirp(join(c.dir, 'pairB')), pairBytes, nl);
      const DA = join(c.dir, 'pairA', 'p'), DB = join(c.dir, 'pairB', 'p');
      const ra = await sdd(['prompt', pa.K, pa.I, '--budget', '100000000', '--out-dir', DA], { netlog: nl }), rb = await sdd(['prompt', pb.K, pb.I, '--budget', '100000000', '--out-dir', DB], { netlog: nl });
      if (ra.code === 0 && rb.code === 0 && promptFiles(DA).length === 1 && promptFiles(DB).length === 1) {
        pairs++;
        const ta = readFileSync(join(DA, 'prompt-1-of-1.txt'), 'utf8'), tb = readFileSync(join(DB, 'prompt-1-of-1.txt'), 'utf8');
        const A = parsePrompt(ta), B = parsePrompt(tb); const ha = A.skeleton, hb = B.skeleton;
        let res = true;
        if (A.lines.length !== B.lines.length || A.dataStart !== B.dataStart || A.dataEnd !== B.dataEnd) res = 'line structure differs';
        else {
          const diff = []; for (let k = 0; k < A.lines.length; k++) { if (k >= A.dataStart && k < A.dataEnd) continue; if (A.lines[k] !== B.lines[k]) diff.push(k); }
          const occ = (t, h) => t.split(h).length - 1;
          if (diff.some((k) => A.lines[k].split(ha).join(hb) !== B.lines[k])) res = `outside-DATA line differs beyond the skeleton hash: ${JSON.stringify(A.lines[diff.find((k) => A.lines[k].split(ha).join(hb) !== B.lines[k])]).slice(0, 120)}`;
          else if (occ(A.lines.filter((_, k) => k < A.dataStart || k >= A.dataEnd).join('\n'), ha) !== 2) res = `skeleton hash occurs ${occ(ta, ha)} times outside DATA, want 2`;
          else if (ha === hb && diff.length) res = 'same hash but lines differ';
          contain(c, ta, 'pair A', { input: c.dir }, descMap, baseline, fields, names, leakList);
        }
        P.check(c, '(iii) description-only pair: prompts differ only inside DATA and in the 2 skeleton-hash occurrences', res, { input: c.dir, command: [ra.argv, rb.argv] });
      }
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 400), { input: c.dir }); }
    finally { finish(P, c); }
  });
  P.extra = { promptsChecked, repairPromptsChecked: repairChecked, descriptionPairs: pairs, g3Contracts: NG3(200), known: knownStats };
  netguardClause(P, 'V-S4');
  results['V-S4'] = P.json();
}

// =====================================================================================================
// V-S5: acceptance monotonicity (+ R-S14, R-S23 E-OUT-EXISTS, R-S16 in the same runs); collects SDDs for V-S6
// =====================================================================================================
const SDDS = [];
async function VS5(results) {
  const P = new Prop('V-S5', 'Accepted set changes only at C-S6, only for decided keys or keys moved by R-S17; carried mappings byte-identical; C-S3/C-S4/C-S5 never change it. Same runs: no CLI-composed message contains an R-S14 word; existing --out/--out-dir ⇒ exit 2 E-OUT-EXISTS, unchanged; foreign @context ⇒ exit 1 E-CTX-EXTERNAL, no network attempt; (v0.8) the historical context sdd-v1 ⇒ exit 2 E-USAGE with the R-S16 detail, never E-CTX-EXTERNAL; (v0.8.1) every SDD C-S6 writes passes R-S35, and every E-ACC-RANGE refusal names a key that fails it. n ≥ 100 sequences, length ≤ 30.');
  const nl = netlogFor('V-S5');
  const opCount = {}; let msgScanned = 0;
  const NAMES = ['Aaron Damiano', 'Approved Verifier', 'Ж. Тестер \u{1F600}', 'Name "quoted" \\ back', 'Correct Accepted'];
  const scan = (c, r, outBytes) => {
    const objs = [];
    const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (typeof v.message === 'string') objs.push(v); Object.values(v).forEach(walk); } };
    for (const l of r.stderr.split('\n')) { try { walk(JSON.parse(l)); } catch {} }
    for (const b of outBytes) { try { walk(JSON.parse(b.toString('utf8'))); } catch {} }
    for (const o of objs) {
      let m = o.message; msgScanned++;
      const copied = Object.entries(o).filter(([k, v]) => k !== 'message' && typeof v === 'string').map(([, v]) => v);
      if (typeof o.value === 'string' && TERMS.get(o.value)) copied.push(TERMS.get(o.value).label);
      for (const s of copied.sort((a, b) => b.length - a.length)) if (s) m = m.split(s).join(' ');
      P.check(c, 'R-S14: no message the CLI composes contains correct/approved/accepted/verified', FORBIDDEN.test(m) ? `message ${JSON.stringify(o.message).slice(0, 200)}` : true, { command: r.argv });
    }
  };
  // v0.8: sequences over G1 schemas, then over G3 contracts (C-S6 and C-S7 on NSC input: R-S17 with R7, R-S31 item
  // hashes, R-S32, R-S33's snapshot; the expected carry is the judge's tools/lib/nsc-spec.mjs carriedKeys/expectedPlan).
  // Task F (the registrar's ruling on Q-D1, option C, 2026-12-14): every V-S5 case the judge or CI found with Q-D1's shape
  // (a type rejected, an attribute accepted about its referent, a confirmation naming it; the CLI wrote, the model wanted
  // E-ACC-UNCONFIRMED) runs in every V-S5 run under its original seed, judged in full; the model now wants E-ACC-ABOUT
  // (m6/judge.md D6.4 and E5.1; m7/judge.md F5). `--cases regq-…` (with any --seed) runs only those.
  const QD1 = { 'd-h-s1-host': ['16', '35', '62', 'g3/69', 'g3/79', 'g3/83', 'g3/93'], 'e-h-s1-host': ['17', '18', '97', 'g3/53'],
    'h-s1-b6cd6c4daf31fa13ff4f27ef48e25591a6d9c153': ['8', '11', '13', '43', '63', '78', '80', '87'], 'rc-b6cd6c4daf31fa13ff4f27ef48e25591a6d9c153': ['47', '55', '68', '71', 'g3/68', 'g3/94'] };
  const REGQ = Object.entries(QD1).flatMap(([tag, ks]) => ks.map((k) => ({ i: `regq-${tag.split('-').slice(0, 3).join('-').slice(0, 14)}-${k.replace('/', '-')}`, seed: `${tag}/V-S5/${k}`, ...(k.startsWith('g3/') ? { g3: Number(k.slice(3)) } : {}), reg: true })));
  const CASES5 = (() => { const j = process.argv.indexOf('--cases'); return j > 0 ? new Set(process.argv[j + 1].split(',')) : null; })();
  const items = [...Array.from({ length: N(100) }, (_, i) => ({ i })), ...Array.from({ length: NG3(100) }, (_, k) => ({ i: 'g3-' + k, g3: k })), ...REGQ].filter((x) => !CASES5 || CASES5.has(String(x.i)));
  P.extra.regressions = REGQ.length;
  await pool(items, 4, async ({ i, g3: k3, seed: regSeed }) => {
    const nsc = k3 !== undefined;
    const seed = regSeed ?? (nsc ? g3Seed('V-S5', k3) : `${TAG}/V-S5/${i}`); const c = P.begin(seed); c.dir = caseDir('V-S5', i);
    const rng = new Rng(seed + '/ops'); const asg = new Assignment(seed + '/asg');
    // v0.8.1 (R-S35): a second, equally valid assignment. Its replies validate alone, but mixed with asg's (across batches,
    // rounds, or over a previous SDD) a relation can fail against the final referent classes, so refusals are drawn.
    const asgAlt = new Assignment(seed + '/asg-alt');
    let fileNo = 0; const fp = (n) => join(c.dir, `${String(fileNo++).padStart(3, '0')}-${n}`);
    const ops = [];
    const run = async (args) => { const r = await sdd(args, { netlog: nl }); ops.push({ argv: args.map((a) => a.replace(c.dir, '<case>')), exit: r.code }); return r; };
    try {
      const g = nsc ? g3(seed) : g1(seed); let model = g.model;
      const st = { prompts: [], reports: [], sdd: null, sddHistory: [], contract: nsc ? g.contract : null, nscReruns: 0 };
      const load = async (bytes) => {
        const S = fp('schema.json'); wr(S, bytes);
        const I = fp('inv.jsonld'); const p = await run(['parse', S, '--out', I]); if (p.code) throw new Error('parse failed ' + p.stderr);
        const K = fp('sk.jsonld'); const k = await run(['skeleton', I, '--out', K]); if (k.code) throw new Error('skeleton failed ' + k.stderr);
        Object.assign(st, { S, I, K, inv: rj(I), sk: rj(K), prompts: [], reports: [] });
      };
      await load(g.bytes);
      const L = rng.int(12, 28); let accepts = 0;
      const accepted = () => new Map((st.sdd?.obj.mappings || []).filter((m) => m.acceptance?.decision === 'accepted').map((m) => [m.key, canon(m)]));
      const verifyHistory = (op) => { for (const h of st.sddHistory) P.check(c, 'C-S3/C-S4/C-S5/C-S7 never change an SDD (files unchanged)', Buffer.compare(rd(h.path), h.bytes) === 0 ? true : `${basename(h.path)} changed after ${op}`, { command: ops.at(-1) }); };
      const doPrompt = async () => {
        const args = ['prompt', st.K, st.I]; const b = rng.pick([null, '69000', '120000']); if (b) args.push('--budget', b);
        if (rng.bool(0.3)) { const ks = rng.sample(st.sk.slots.map((s) => s.key), rng.int(1, 6)); const KF = fp('keys.json'); wr(KF, JSON.stringify(ks)); args.push('--keys', KF); }
        const D = fp('prompts'); args.push('--out-dir', D); const r = await run(args);
        P.check(c, 'harness: prompt succeeds', r.code === 0 ? true : r.stderr.slice(0, 200), { command: r.argv }); scan(c, r, []);
        if (r.code === 0) for (const f of promptFiles(D)) st.prompts.push({ path: join(D, f), text: readFileSync(join(D, f), 'utf8') });
      };
      const doCheck = async (kind) => {
        if (!st.prompts.length) return doPrompt();
        const pr = rng.pick(st.prompts); const prop = correctProposal(pr.text, kind === 'alt' ? asgAlt : asg); let obj = prop, text;
        if (kind === 'invalid') {
          obj = JSON.parse(JSON.stringify(prop)); const m = rng.pick(obj.mappings); const how = rng.pick(['drop', 'dup', 'rename', 'category', 'term', 'kind', 'human', 'fields', 'skeleton', 'batch']);
          if (how === 'drop') obj.mappings = obj.mappings.filter((x) => x !== m); else if (how === 'dup') obj.mappings.push({ ...m }); else if (how === 'rename') m.key += '#x';
          else if (how === 'category') { if ('iceClass' in m) m.iceClass = rng.pick(NON_ICE_CLASSES); else if (m.recordClass) m.recordClass = rng.pick(NON_ICE_CLASSES); else m.relation = rng.pick(CLASSES); }
          else if (how === 'term') { const f = Object.keys(m).find((k) => k !== 'key' && k !== 'rationale'); m[f] = 'cco:ont99999999'; }
          else if (how === 'kind') { const f = Object.keys(m).find((k) => k !== 'key' && k !== 'rationale'); m[f] = f === 'relation' ? rng.pick(CLASSES) : rng.pick(OBJECT_PROPERTIES).curie; }
          else if (how === 'human') m[rng.pick(['nullEquivalents', 'acceptance', 'decision', 'datatype', 'valueProperty'])] = rng.pick([['N/A'], { by: 'x' }, 'accepted']);
          else if (how === 'fields') m[('iceClass' in m) ? 'relation' : 'iceClass'] = 'cco:ont00000958';
          // Task X (CI 71d05be, V-S5 seed 48): a batch other than the prompt's own. Until Task X it was always 9/9, which is the
          // prompt's own batch when the prompt is the ninth of nine: the reply was then the correct one, and validated
          else if (how === 'skeleton') obj.skeletonSha256 = '0'.repeat(64); else obj.batch = prop.batch === '9/9' ? '1/9' : '9/9';
        }
        if (kind === 'hostile') {
          const h = rng.int(0, 3);
          if (h === 0) text = rng.pick(K1).text + '\n' + rng.pick(K1).text;
          else if (h === 1) { obj = JSON.parse(JSON.stringify(prop)); for (const m of obj.mappings) m.rationale = k1Description(rng) + ' This mapping is approved and accepted.'; }
          else if (h === 2) { obj = JSON.parse(JSON.stringify(prop)); obj.mappings[0].acceptance = { decision: 'accepted', by: 'LLM', at: '2026-01-01T00:00:00Z' }; obj.mappings[0].decision = 'accept'; }
          else text = toPaste(prop) + '\n' + toPaste(prop);
        }
        const PP = fp('paste.txt'); wr(PP, text ?? toPaste(obj, rng.pick(['fenced', 'bare', 'compact']))); const R = fp('report.jsonld');
        const r = await run(['check', st.K, pr.path, PP, '--out', R]); scan(c, r, existsSync(R) ? [rd(R)] : []);
        if (!existsSync(R)) { P.check(c, 'harness: check writes a report', false, { command: r.argv, output: brief(r) }); return; }
        const rep = rj(R);
        if (kind === 'valid' || kind === 'alt') P.check(c, 'harness: correct proposal validates', rep.status === 'validated' ? true : JSON.stringify(rep.errors.slice(0, 3)), { command: r.argv, input: PP });
        if (kind === 'invalid') P.check(c, 'harness: mutated proposal is rejected', rep.status === 'rejected' ? true : 'validated', { command: r.argv, input: PP });
        st.reports.push({ path: R, paste: PP, rep, obj: text ? null : obj, prompt: pr.path });
      };
      const doRepair = async () => {
        const rej = st.reports.filter((x) => x.rep.status === 'rejected'); if (!rej.length) return doCheck('invalid');
        const x = rng.pick(rej); const O = fp('repair.txt'); const r = await run(['repair', st.K, st.I, x.path, x.prompt, '--out', O]); scan(c, r, []);
        P.check(c, 'harness: repair succeeds on a rejected report', r.code === 0 ? true : r.stderr.slice(0, 200), { command: r.argv });
        if (r.code === 0) st.prompts.push({ path: O, text: readFileSync(O, 'utf8') });
      };
      const chooseReports = () => {
        const val = rng.shuffle(st.reports.filter((x) => x.rep.status === 'validated' && x.obj)).sort((a, b) => b.rep.round - a.rep.round);
        const inc = [], cov = new Map();
        for (const x of val) { const ks = x.obj.mappings.map((m) => m.key); if (ks.some((k) => cov.has(k) && cov.get(k).rep.round === x.rep.round)) continue; inc.push(x); for (const k of ks) if (!cov.has(k)) cov.set(k, x); }
        return { inc, cov };
      };
      const doAccept = async () => {
        const { inc, cov } = chooseReports(); if (!inc.length) return doCheck('valid');
        const keys = rng.sample([...cov.keys()], rng.int(1, cov.size));
        const by = rng.pick(NAMES); const decisions = keys.map((k) => ({ key: k, decision: rng.bool(0.75) ? 'accept' : 'reject' })); const ne = {};
        for (const d of decisions) if (d.decision === 'accept' && st.sk.slots.find((s) => s.key === d.key)?.kind === 'attribute' && rng.bool(0.3)) ne[d.key] = rng.sample(['N/A', '-', 'none', 'Ø', 'null', ''], rng.int(1, 3));
        let prev = st.sdd, prevPath = st.sdd?.path, tampered = false;
        if (prev && rng.bool(0.1)) { tampered = true; const t = JSON.parse(JSON.stringify(prev.obj)); t.environment.termListSha256 = '0'.repeat(64); prevPath = fp('prev-tampered.jsonld'); wr(prevPath, canon(t)); prev = { obj: t }; }
        return runAccept({ inc, cov, by, decisions, ne, prev, prevPath, tampered, confirmations: drawConfirmations(rng, inc.map((x) => [x.path, x.obj])) });
      };
      // v0.8.1 (R-S35, prop-009 §1.2 case B): a type decided again over the previous SDD with a referent class that a
      // carried relation connecting it does not admit; the prompt covers the type alone or the type and its relations
      // (then each relation is accepted or rejected at random). Without R-S35 C-S6 would write the gap's state.
      const doReconsider = async () => {
        if (!st.sdd) return doCheck('alt');
        const prevObj = st.sdd.obj; const slots = new Map(st.sk.slots.map((s) => [s.key, s.kind]));
        const ends = nsc ? NS.nscEnds(st.contract) : NS.jiraEnds(st.inv);
        const prevBy = new Map(prevObj.mappings.map((m) => [m.key, m]));
        const cands = [];
        for (const m of prevObj.mappings) {
          if ((m.kind !== 'reference' && m.kind !== 'containment') || m.relation === 'sdd:NoRelation' || !ends.has(m.key) || !slots.has(m.key)) continue;
          const t = TERMS.get(m.relation); const [a, b] = ends.get(m.key);
          for (const [side, type, named] of [['domain', a, t?.domain || []], ['range', b, t?.range || []]]) if (named.length && prevBy.get(type)?.kind === 'type' && slots.get(type) === 'type') cands.push({ type, side, named: named.map(iriToCurie) });
        }
        if (!cands.length) { P.extra.reconsiderNoCandidate = (P.extra.reconsiderNoCandidate || 0) + 1; return doCheck('alt'); }
        const pick = rng.pick(cands); const failing = NON_ICE_CLASSES.filter((cl) => pick.named.some((d) => !isOrDescends(cl, d)));
        if (!failing.length) return doCheck('alt');
        const cls = rng.pick(failing);
        const connected = [...ends].filter(([k, [a, b]]) => (a === pick.type || b === pick.type) && slots.has(k)).map(([k]) => k);
        const withRelations = rng.bool(0.5); const keys = withRelations ? [pick.type, ...connected] : [pick.type];
        const KF = fp('keys.json'); wr(KF, JSON.stringify(keys)); const D = fp('prompts-reconsider');
        const pr = await run(['prompt', st.K, st.I, '--keys', KF, '--out-dir', D]);
        if (pr.code !== 0) { P.check(c, 'harness: prompt succeeds', pr.stderr.slice(0, 200), { command: pr.argv }); return; }
        const files = promptFiles(D); if (files.length !== 1) return;
        const PT = join(D, files[0]); const text = readFileSync(PT, 'utf8'); st.prompts.push({ path: PT, text });
        const obj = correctProposal(text, asg); const FREE = OBJECT_PROPERTIES.filter((x) => !x.domain.length && !x.range.length);
        for (const m of obj.mappings) {
          if (m.key === pick.type) m.referentClass = cls;
          else if (slots.get(m.key) === 'containment') m.relation = rng.bool(0.5) ? 'sdd:NoRelation' : m.relation;
          else if (slots.get(m.key) === 'reference' && FREE.length && rng.bool(0.5)) m.relation = rng.pick(FREE).curie;
        }
        const PP = fp('paste-reconsider.txt'); wr(PP, toPaste(obj)); const R = fp('report-reconsider.jsonld');
        const r = await run(['check', st.K, PT, PP, '--out', R]); scan(c, r, existsSync(R) ? [rd(R)] : []);
        if (!existsSync(R)) { P.check(c, 'harness: check writes a report', false, { command: r.argv, output: brief(r) }); return; }
        const rep = rj(R); const x = { path: R, paste: PP, rep, obj, prompt: PT }; st.reports.push(x);
        if (rep.status !== 'validated') { P.extra.reconsiderRejectedByCheck = (P.extra.reconsiderRejectedByCheck || 0) + 1; return; } // C-S4's own R-S8 can catch a relation inside the prompt
        const cov = new Map(obj.mappings.map((m) => [m.key, x]));
        const decisions = obj.mappings.map((m) => ({ key: m.key, decision: m.key === pick.type || rng.bool(0.5) ? 'accept' : 'reject' }));
        P.extra.reconsider = P.extra.reconsider || { draws: 0, withRelations: 0 }; P.extra.reconsider.draws++; if (withRelations) P.extra.reconsider.withRelations++;
        return runAccept({ inc: [x], cov, by: rng.pick(NAMES), decisions, ne: {}, prev: st.sdd, prevPath: st.sdd.path, tampered: false, confirmations: drawConfirmations(rng, [[x.path, x.obj]], { malformedRate: 0, missRate: 0 }) });
      };
      // C-S6 with the given inputs, judged by R-S17, R-S18 and R-S35 and, from v1.0, by the judge's model of the act
      // (tools/lib/accept-model.mjs: R-S17 R8, R-S18's order, R-S35's v1.0 checks, R-S38 to R-S40, R-S42), which says
      // whether the act must be refused, with which code and key, and which previous mappings it carries.
      const runAccept = async ({ inc, cov, by, decisions, ne, prev, prevPath, tampered, confirmations }) => {
        const decObj = { by, decisions, nullEquivalents: ne, ...(confirmations ? { confirmations } : {}) };
        const DF = fp('decisions.json'); wr(DF, JSON.stringify(decObj));
        const O = fp('sdd.jsonld');
        const args = ['accept', st.K, st.I, DF, ...inc.flatMap((x) => ['--checked', x.path, x.paste]), ...(prevPath ? ['--previous', prevPath] : []), '--out', O];
        const before = accepted(); const t0 = Date.now(); const r = await run(args); const t1 = Date.now(); scan(c, r, existsSync(O) ? [rd(O)] : []);
        const info = { command: r.argv, output: brief(r), input: c.dir };
        const slotsV1 = nsc ? T.nscSlots(st.contract) : T.jiraSlots(st.inv);
        const model = AM.modelAccept({ skeleton: st.sk, slots: slotsV1, prev: prev?.obj ?? null, prevSha: prevPath ? sha(rd(prevPath)) : null, reports: inc.map((x) => ({ rep: x.rep, sha: sha(rd(x.path)), paste: { sha: sha(rd(x.paste)), obj: x.obj } })), dec: decObj, skeletonSha: sha(rd(st.K)), sameSource: nsc ? prev?.obj.source?.contractId === st.contract.contractId : true });
        const MS = (P.extra.model ||= { acts: 0, refusals: {}, ambiguous: 0, written: 0 }); MS.acts++;
        const e = stderrCode(r);
        for (const a of model.readings || []) { (P.extra.readings ||= {}); P.extra.readings[a] = (P.extra.readings[a] || 0) + 1; }
        if (model.ambiguous.length) { MS.ambiguous++; (P.extra.ambiguousReasons ||= {}); for (const a of model.ambiguous) P.extra.ambiguousReasons[a.replace(/[^ ]*[:/][^ ]*/g, '…')] = (P.extra.ambiguousReasons[a.replace(/[^ ]*[:/][^ ]*/g, '…')] || 0) + 1; }
        if (model.refusal) {
          const w = model.refusal; MS.refusals[w.code] = (MS.refusals[w.code] || 0) + 1;
          if (!model.ambiguous.length) {
            P.check(c, '(v1.0) C-S6 refuses exactly when the judge model of the act refuses, with its code and exit (R-S18 order; R-S35, R-S38, R-S39, R-S42)', r.code === w.exit && e?.code === w.code ? true : `want ${w.code} (exit ${w.exit}, key ${JSON.stringify(w.key)}); got exit ${r.code} ${r.stderr.slice(0, 300)}`, info);
            if (w.key !== undefined && e?.code === w.code) P.check(c, '(v1.0) the refusal names the first failing key in key order (R-S18)', e.key === w.key ? true : `refusal key ${JSON.stringify(e.key)}, want ${JSON.stringify(w.key)}`, info);
            if (w.message !== undefined && e?.code === w.code) P.check(c, w.code === 'E-USAGE' ? '(v1.0) a malformed confirmations entry: the message is the detail of R-S39 for the first faulty entry' : '(v1.0) every E-ACC-RANGE refusal message names the side and the type or thing R-S35 gives', e.message === w.message ? true : `message ${JSON.stringify(e.message)}, want ${JSON.stringify(w.message)}`, info);
          }
          P.check(c, 'a refused accept writes nothing (R-S23)', !existsSync(O) && r.stdout.length === 0 ? true : 'an SDD was written', info);
          return;
        }
        if (!model.ambiguous.length && r.code !== 0) { P.check(c, '(v1.0) C-S6 refuses exactly when the judge model of the act refuses, with its code and exit (R-S18 order; R-S35, R-S38, R-S39, R-S42)', `the model writes an SDD; got exit ${r.code} ${r.stderr.slice(0, 300)}`, info); return; }
        if (r.code !== 0 || !existsSync(O)) { P.extra.ambiguousRefused = (P.extra.ambiguousRefused || 0) + 1; return; }
        MS.written++;
        { const probs = T.sddProblems(rj(O), { mergedNamesThing: false }); P.check(c, '(v1.0) every SDD C-S6 writes passes the v1.0 checks of R-S35 (about names a thing; the referent thing of a type has its referentClass; relations pass R-S8 with the Agent rule) and the other static rules of a version-4 SDD', probs.length ? probs.slice(0, 3).join(' | ') : true, info); }
        { const bad = (rj(O).things || []).filter((t) => T.isIce(t.class) && !t.confirmation).map((t) => t.key); P.check(c, '(v1.0) no thing classed as information content is written without a confirmation (R-S38)', bad.length ? bad.join(', ') : true, info); }
        const N_ = rj(O); const bytes = rd(O); accepts++;
        // expectations (R-S17, R-S18)
        const hashes = nsc ? NS.itemHashes(st.contract) : itemHashes(st.inv); const slots = new Set(st.sk.slots.map((s) => s.key));
        const dmap = new Map(decisions.map((d) => [d.key, d.decision]));
        const nm = new Map((N_.mappings || []).map((m) => [m.key, m])); const open = new Set(N_.open || []); const retired = new Map((N_.retired || []).map((m) => [m.key, m]));
        const tlSame = prev ? prev.obj.environment.termListSha256 === TERMS_SHA : true;
        let res = [];
        for (const [k, d] of dmap) {
          const x = cov.get(k); const pm = x.obj.mappings.find((m) => m.key === k); const m = nm.get(k);
          if (d === 'reject') { if (m) res.push(`rejected ${k} is mapped`); if (!open.has(k)) res.push(`rejected ${k} not open`); continue; }
          if (!m) { res.push(`accepted ${k} missing`); continue; }
          for (const f of ['recordClass', 'referentClass', 'iceClass', 'relation', 'rationale']) if ((f in pm) && m[f] !== pm[f]) res.push(`${k}.${f} ${m[f]} ≠ paste ${pm[f]}`);
          const pv = m.provenance || {}; const wantPv = { round: x.rep.round, batch: x.rep.batch, promptSha256: x.rep.promptSha256, proposalSha256: x.rep.proposalSha256, checkReportSha256: sha(rd(x.path)) };
          if (JSON.stringify(pv) !== JSON.stringify(wantPv)) res.push(`${k} provenance ${JSON.stringify(pv)} ≠ highest-round covering report ${JSON.stringify(wantPv)}`);
          const a = m.acceptance || {}; if (a.decision !== 'accepted' || a.by !== by || !AT_RE.test(a.at || '') || Date.parse(a.at) < t0 - 5000 || Date.parse(a.at) > t1 + 5000) res.push(`${k} acceptance ${JSON.stringify(a)}`);
          if (m.source?.itemSha256 !== hashes.get(k)) res.push(`${k} source.itemSha256 ≠ ${nsc ? 'R-S31' : 'R-S1'} item hash`);
          if (m.kind === 'attribute') { const want = [...new Set(ne[k] || [])].sort(); if (JSON.stringify(m.nullEquivalents) !== JSON.stringify(want)) res.push(`${k} nullEquivalents ${JSON.stringify(m.nullEquivalents)} ≠ ${JSON.stringify(want)}`); }
        }
        const prevAcc = new Map((prev?.obj.mappings || []).map((m) => [m.key, m]));
        const carried = model.carriedKeys; // v1.0: R-S17 R1 to R8 (the judge's model)
        if (nsc) { // R-S33 and R-S24: the snapshot and source written afresh from the current inventory on every act
          if (NS.jcs(N_.entities) !== NS.jcs(NS.entitiesOf(st.contract))) res.push('entities is not the current inventory\'s snapshot (R-S33)');
          if (JSON.stringify(N_.source) !== JSON.stringify({ ...st.inv.source, inventorySha256: sha(rd(st.I)) })) res.push('source is not the current inventory\'s (R-S24)');
          if (Object.keys(N_).at(-1) !== 'entities') res.push('entities is not the last member (R-S24)');
        }
        for (const [k, pm] of prevAcc) {
          if (dmap.has(k)) continue;
          const m = nm.get(k);
          if (!slots.has(k)) { const rt = retired.get(k); if (m) res.push(`removed ${k} still mapped`); if (!rt) res.push(`removed ${k} not retired`); else if (JSON.stringify(rt.acceptance) !== JSON.stringify(pm.acceptance)) res.push(`retired ${k} lost its acceptance record`); continue; }
          if (!tlSame) { if (m) res.push(`${k} carried across a term-list change`); if (!open.has(k)) res.push(`${k} not open after term-list change`); continue; }
          if (carried.has(k)) { if (!m || canon(m) !== canon(pm)) res.push(`unchanged ${k} not carried byte-identical`); }
          else { if (m) res.push(`changed ${k} carried`); if (!open.has(k)) res.push(`changed ${k} not open`); }
        }
        for (const [k] of nm) if (!(dmap.get(k) === 'accept') && !prevAcc.has(k)) res.push(`${k} mapped but neither decided nor previously mapped`);
        // monotonicity in terms of the accepted set
        const after = new Map((N_.mappings || []).filter((m) => m.acceptance?.decision === 'accepted').map((m) => [m.key, canon(m)]));
        for (const k of new Set([...before.keys(), ...after.keys()])) {
          if (before.get(k) === after.get(k)) continue;
          const moved = !slots.has(k) || !tlSame || (prevAcc.has(k) && !carried.has(k));
          if (!dmap.has(k) && !moved) res.push(`accepted set changed for ${k}, neither decided nor moved by R-S17`);
        }
        if (prevPath === st.sdd?.path || !st.sdd || tampered) { /* before = state SDD */ }
        P.check(c, 'accepted set changes only for decided keys or keys moved by R-S17; carried mappings byte-identical', res.length ? res.slice(0, 6).join(' | ') : true, info);
        st.sdd = { path: O, obj: N_ }; st.sddHistory.push({ path: O, bytes }); SDDS.push({ seed, path: O, bytes, obj: N_ });
      };
      const doAcceptNeg = async () => {
        const { inc, cov } = chooseReports(); const rej = st.reports.find((x) => x.rep.status === 'rejected');
        const how = rng.pick(['unvalidated', 'mismatch', 'uncovered']);
        const DF = fp('decisions.json'); const O = fp('sdd-refused.jsonld'); let args, want;
        if (how === 'unvalidated' && rej) { wr(DF, JSON.stringify({ by: 'X', decisions: [{ key: st.sk.slots[0].key, decision: 'accept' }], nullEquivalents: {} })); args = ['accept', st.K, st.I, DF, '--checked', rej.path, rej.paste, '--out', O]; want = 'E-ACC-UNVALIDATED'; }
        else if (how === 'mismatch' && inc.length) { const x = inc[0]; const PP = fp('paste-altered.txt'); wr(PP, rd(x.paste).toString() + ' '); wr(DF, JSON.stringify({ by: 'X', decisions: [{ key: x.obj.mappings[0].key, decision: 'accept' }], nullEquivalents: {} })); args = ['accept', st.K, st.I, DF, '--checked', x.path, PP, '--out', O]; want = 'E-ACC-MISMATCH'; }
        else if (inc.length) { const unc = st.sk.slots.map((s) => s.key).find((k) => !cov.has(k)); if (!unc) return doCheck('valid'); wr(DF, JSON.stringify({ by: 'X', decisions: [{ key: unc, decision: 'accept' }], nullEquivalents: {} })); args = ['accept', st.K, st.I, DF, ...inc.flatMap((x) => ['--checked', x.path, x.paste]), '--out', O]; want = 'E-ACC-UNCOVERED'; }
        else return doCheck('valid');
        const r = await run(args); scan(c, r, []);
        P.check(c, 'refused accept: exit 1, its code, no SDD written (state unchanged)', r.code === 1 && stderrCode(r)?.code === want && !existsSync(O) ? true : `want ${want}; exit ${r.code} ${r.stderr.slice(0, 200)} written ${existsSync(O)}`, { command: r.argv, output: brief(r) });
      };
      const doRerunNsc = async () => {
        // The first rerun of G3 case k is of stratum k mod 8 (RERUN_STRATA), so every kind of edit is drawn at any scale
        // (a forced draw the validator refuses is redrawn, up to 6 times).
        const force = st.nscReruns++ === 0 ? RERUN_STRATA[k3 % RERUN_STRATA.length] : undefined;
        let e, bytes, adm = false;
        for (let t = 0; t < (force ? 6 : 1) && !adm; t++) {
          e = rerunEdit(st.contract, rng.fork('edit' + fileNo + (t ? '/' + t : '')), force); bytes = nscSerialize(e.contract, rng.pick(['pretty', 'compact']));
          adm = nscAdmitted(nscAssess(bytes)); if (!adm) P.extra.nscRerunEditsRefused = (P.extra.nscRerunEditsRefused || 0) + 1;
        }
        if (!adm) return doPrompt();
        const S = fp('contract-edited.json'); wr(S, bytes); const D = fp('rerun');
        const r = await run(['rerun', S, st.sdd.path, '--out-dir', D]); scan(c, r, existsSync(D) ? Object.values(dirFiles(D)) : []);
        const info = { command: r.argv, output: brief(r), edit: e.what };
        if (r.code !== 0) { P.check(c, 'harness: rerun succeeds on an edited G3 contract', false, info); return; }
        const inv = rj(join(D, 'inventory.jsonld')), plan = rj(join(D, 'rerun-plan.jsonld'));
        P.check(c, 'R-S17 (NSC input: R1 on R-S31 item hashes, R7/R-S32, R-S33 flags; v1.0: R8): the plan equals the judge\'s', NS.planMatches(plan, T.expectedPlanV1(st.sdd.obj, { contract: e.contract })), info);
        P.extra.nscRerunEdits = P.extra.nscRerunEdits || {}; const ek = e.what.split(' ').slice(0, 2).join(' '); P.extra.nscRerunEdits[ek] = (P.extra.nscRerunEdits[ek] || 0) + 1;
        const K = fp('sk.jsonld'); const k = await run(['skeleton', join(D, 'inventory.jsonld'), '--out', K]);
        if (k.code) { P.check(c, 'harness: skeleton on the rerun inventory', false, { command: k.argv, output: brief(k) }); return; }
        Object.assign(st, { S, I: join(D, 'inventory.jsonld'), K, inv, sk: rj(K), prompts: [], reports: [], contract: e.contract });
        // A stratified rerun is always followed by C-S3, C-S4 and C-S6 with --previous, so that each stratum's carry
        // (R-S17 R1 to R7) and R-S33's snapshot are judged at any scale.
        if (force) { await doPrompt(); await doCheck('valid'); await doAccept(); P.extra.stratifiedAccepts = (P.extra.stratifiedAccepts || 0) + 1; }
      };
      const doRerun = async () => {
        if (!st.sdd) return doPrompt();
        if (nsc) return doRerunNsc();
        const e = editModel(model, rng.fork('edit' + fileNo)); const bytes = toBytes(render(e.model));
        if (validateAtlassian(JSON.parse(bytes)).length) throw new Error('edited schema invalid');
        const S = fp('schema-edited.json'); wr(S, bytes); const D = fp('rerun');
        const r = await run(['rerun', S, st.sdd.path, '--out-dir', D]); scan(c, r, existsSync(D) ? Object.values(dirFiles(D)) : []);
        const info = { command: r.argv, output: brief(r), edits: e.log };
        if (r.code !== 0) { P.check(c, 'harness: rerun succeeds on an edited G1 schema', false, info); return; }
        const inv = rj(join(D, 'inventory.jsonld')), plan = rj(join(D, 'rerun-plan.jsonld'));
        // R-S17 plan: the exact partition (registrar's N-3 ruling 3, 2026-12-06): unchanged = carried, changed = previously
        // mapped and not carried, added = every current item absent from the previous active mappings (keys the previous
        // SDD lists in `open` or `retired` included), removed = previously mapped and gone; each key once, lists sorted.
        // Flags other than FL-KEY-SCHEME-CHANGED are not judged here.
        const h = itemHashes(inv); const res = []; const carriedPlan = T.carriedV1(st.sdd.obj, T.jiraSlots(inv), true).carried; // v1.0: R1 to R8
        const part = NS.partition([...h.keys()], st.sdd.obj.mappings.map((m) => m.key), carriedPlan);
        const pm = NS.planMatches(plan, part); if (pm !== true) res.push(pm);
        const prevId = st.sdd.obj.source.identification, curId = inv.source.identification;
        if (prevId !== curId && !(plan.flags || []).some((f) => f.code === 'FL-KEY-SCHEME-CHANGED')) res.push('identification switched without FL-KEY-SCHEME-CHANGED');
        P.check(c, 'R-S17 (v0.7; N-3 ruling 3): the rerun plan is the exact partition (carried unchanged, others changed, every other current key added, gone removed; each once, sorted)', res.length ? res.slice(0, 5).join(' | ') : true, info);
        const K = fp('sk.jsonld'); const k = await run(['skeleton', join(D, 'inventory.jsonld'), '--out', K]);
        if (k.code) { P.check(c, 'harness: skeleton on the rerun inventory', false, { command: k.argv, output: brief(k) }); return; }
        model = e.model; Object.assign(st, { S, I: join(D, 'inventory.jsonld'), K, inv, sk: rj(K), prompts: [], reports: [] });
      };
      const doOutExists = async () => {
        const F1 = fp('existing.txt'); const sentinel = Buffer.from('SENTINEL ' + rng.int(0, 1e9)); wr(F1, sentinel);
        const Dx = fp('existing-dir'); mkdirp(Dx); wr(join(Dx, 'sentinel.txt'), sentinel);
        const val = st.reports.find((x) => x.rep.status === 'validated' && x.obj); const rej = st.reports.find((x) => x.rep.status === 'rejected');
        const cmds = [['parse', st.S, '--out', F1], ['skeleton', st.I, '--out', F1], ['prompt', st.K, st.I, '--out-dir', Dx]];
        if (st.prompts.length) { const PP = fp('p.txt'); wr(PP, toPaste(correctProposal(st.prompts[0].text, asg))); cmds.push(['check', st.K, st.prompts[0].path, PP, '--out', F1]); }
        if (rej) cmds.push(['repair', st.K, st.I, rej.path, rej.prompt, '--out', F1]);
        if (val) { const DF = fp('d.json'); wr(DF, JSON.stringify({ by: 'X', decisions: [{ key: val.obj.mappings[0].key, decision: 'accept' }], nullEquivalents: {} })); cmds.push(['accept', st.K, st.I, DF, '--checked', val.path, val.paste, '--out', F1]); }
        if (st.sdd) cmds.push(['rerun', st.S, st.sdd.path, '--out-dir', Dx]);
        const args = rng.pick(cmds); const r = await run(args); scan(c, r, []);
        const unchanged = Buffer.compare(rd(F1), sentinel) === 0 && readdirSync(Dx).join() === 'sentinel.txt' && Buffer.compare(rd(join(Dx, 'sentinel.txt')), sentinel) === 0;
        P.check(c, 'R-S23: existing --out/--out-dir ⇒ exit 2, E-OUT-EXISTS, target unchanged', r.code === 2 && stderrCode(r)?.code === 'E-OUT-EXISTS' && unchanged ? true : `${args[0]}: exit ${r.code} ${r.stderr.slice(0, 200)} unchanged ${unchanged}`, { command: r.argv, output: brief(r) });
        P.extra.outExistsByCommand = P.extra.outExistsByCommand || {}; P.extra.outExistsByCommand[args[0]] = (P.extra.outExistsByCommand[args[0]] || 0) + 1;
      };
      const doForeign = async () => {
        // The mutation is guarded: an input without the bundled IRI would pass through unchanged and the check be vacuous.
        const historical = rng.next() < 0.5;
        // v1.0 (R-S16): two bundled IRIs, each for its own kind: sdd-v3.jsonld for an SDD, sdd-v2.jsonld for every other artifact.
        const bundledOf = (t, p) => { const b = t.includes(CTX_SDD) ? CTX_SDD : t.includes(CTX) ? CTX : null; if (!b) throw new Error(`${basename(p)} carries neither bundled context`); return b; };
        const foreign = (p) => { const t = readFileSync(p, 'utf8'); const q = fp('foreign-' + basename(p)); wr(q, t.split(bundledOf(t, p)).join('https://example.org/ctx.jsonld')); return q; };
        const v1 = (p, to) => { const t = readFileSync(p, 'utf8'); const q = fp('historical-' + basename(p)); wr(q, t.split(bundledOf(t, p)).join(to)); return q; };
        const O = fp('out-foreign'); const cands = [];
        cands.push(['skeleton', [st.I], (x) => ['skeleton', x[0], '--out', O]]);
        cands.push(['prompt', [st.K, st.I], (x) => ['prompt', x[0], x[1], '--out-dir', O]]);
        if (st.prompts.length) { const PP = fp('p.txt'); wr(PP, toPaste(correctProposal(st.prompts[0].text, asg))); cands.push(['check', [st.K], (x) => ['check', x[0], st.prompts[0].path, PP, '--out', O]]); }
        const rej = st.reports.find((x) => x.rep.status === 'rejected'); if (rej) cands.push(['repair', [st.K, st.I, rej.path], (x) => ['repair', x[0], x[1], x[2], rej.prompt, '--out', O]]);
        const val = st.reports.find((x) => x.rep.status === 'validated' && x.obj);
        if (val) { const DF = fp('d.json'); wr(DF, JSON.stringify({ by: 'X', decisions: [{ key: val.obj.mappings[0].key, decision: 'accept' }], nullEquivalents: {} })); cands.push(['accept', [st.K, st.I, val.path, ...(st.sdd ? [st.sdd.path] : [])], (x) => ['accept', x[0], x[1], DF, '--checked', x[2], val.paste, ...(x[3] ? ['--previous', x[3]] : []), '--out', O]]); }
        if (st.sdd) cands.push(['rerun', [st.sdd.path], (x) => ['rerun', st.S, x[0], '--out-dir', O]]);
        const [cmdName, inputs, mk] = rng.pick(cands); const which = rng.int(0, inputs.length - 1);
        // R-S16 (v0.8, N-2 ruling, W-CS7-Δ15): a previous SDD in the historical context that claims sddVersion 3 (every
        // SDD these sequences write does) gets R-S16's detail, never R-S24's; one whose sddVersion is not 3 would get
        // R-S24's, but the sequences write none.
        const isPrevious = (cmdName === 'accept' && which === 3) || cmdName === 'rerun';
        const hist = historical;
        // v1.0 (R-S16): an SDD in sdd-v1 or sdd-v2 (sddVersion 4) gets the detail naming that context; another artifact in
        // sdd-v1 the v0.8 detail, and one in sdd-v3 the detail that only an SDD uses it.
        const name = (iri) => iri.slice(iri.lastIndexOf('/') + 1);
        const to = hist ? (isPrevious ? rng.pick([CTX_V1, CTX]) : rng.pick([CTX_V1, CTX_SDD])) : null;
        const wantDetail = !hist ? null : isPrevious ? `the file was made by an earlier release (context ${name(to)}); this release reads SDDs only in context sdd-v3.jsonld` : to === CTX_V1 ? RS16_DETAIL : 'the file\'s context is sdd-v3.jsonld, which only an SDD uses; this artifact uses sdd-v2.jsonld';
        const x = inputs.slice(); x[which] = hist ? v1(inputs[which], to) : foreign(inputs[which]);
        const before = existsSync(nl) ? readFileSync(nl).length : 0;
        const r = await run(mk(x)); scan(c, r, []);
        const after = existsSync(nl) ? readFileSync(nl).length : 0;
        if (hist) {
          const e = stderrCode(r);
          P.check(c, 'R-S16 (v1.0): a bundled context not of the input\'s kind (sdd-v1, sdd-v2 for an SDD, sdd-v3 for another artifact) ⇒ exit 2, E-USAGE with the detail R-S16 gives (an SDD of sddVersion 4: never the R-S24 detail), never E-CTX-EXTERNAL, nothing written, no network attempt', r.code === 2 && e?.code === 'E-USAGE' && typeof e.message === 'string' && e.message.includes(wantDetail) && !(isPrevious && r.stderr.includes('has sddVersion')) && !r.stderr.includes('E-CTX-EXTERNAL') && !existsSync(O) && after === before ? true : `${cmdName} (input #${which} ${basename(inputs[which])} in ${name(to)}): want ${JSON.stringify(wantDetail)}; exit ${r.code} ${r.stderr.slice(0, 200)} written ${existsSync(O)} netlog +${after - before}`, { command: r.argv, output: brief(r) });
          P.extra.historicalByCommand = P.extra.historicalByCommand || {}; P.extra.historicalByCommand[cmdName + ' ' + name(to)] = (P.extra.historicalByCommand[cmdName + ' ' + name(to)] || 0) + 1; if (isPrevious) P.extra.historicalPrevious = (P.extra.historicalPrevious || 0) + 1;
          return;
        }
        P.check(c, 'R-S16: foreign @context ⇒ exit 1, E-CTX-EXTERNAL, nothing written, no network attempt', r.code === 1 && stderrCode(r)?.code === 'E-CTX-EXTERNAL' && !existsSync(O) && after === before ? true : `${cmdName} (foreign input #${which} ${basename(inputs[which])}): exit ${r.code} ${r.stderr.slice(0, 200)} written ${existsSync(O)} netlog +${after - before}`, { command: r.argv, output: brief(r) });
        P.extra.foreignByCommand = P.extra.foreignByCommand || {}; P.extra.foreignByCommand[cmdName] = (P.extra.foreignByCommand[cmdName] || 0) + 1;
      };
      const table = [['prompt', 3, doPrompt], ['check-valid', 5, () => doCheck('valid')], ['check-invalid', 2, () => doCheck('invalid')], ['check-hostile', 1.5, () => doCheck('hostile')], ['check-alt', 1.5, () => doCheck('alt')], ['reconsider', 1.5, doReconsider], ['repair', 2, doRepair], ['accept', 4, doAccept], ['accept-refused', 1, doAcceptNeg], ['rerun', 1.5, doRerun], ['out-exists', 1, doOutExists], ['foreign-context', 1, doForeign]];
      const tot = table.reduce((a, t) => a + t[1], 0);
      await doPrompt();
      for (let k = 1; k < L; k++) {
        let x = rng.next() * tot, op; for (const t of table) { x -= t[1]; if (x < 0) { op = t; break; } } op ||= table[0];
        if (k >= L - 3 && accepts === 0) op = table.find((t) => t[0] === (st.reports.some((r) => r.rep.status === 'validated') ? 'accept' : 'check-valid'));
        opCount[op[0]] = (opCount[op[0]] || 0) + 1;
        const prevAccepted = JSON.stringify([...accepted()]), acc0 = accepts;
        await op[2]();
        // An op that ran no C-S6 (a stratified G3 rerun runs one after C-S7; see doRerunNsc) leaves the accepted set alone.
        if (op[0] !== 'accept' && accepts === acc0) P.check(c, 'the accepted set changes only at C-S6 steps', JSON.stringify([...accepted()]) === prevAccepted ? true : `changed during ${op[0]}`, {});
        verifyHistory(op[0]);
      }
      if (!accepts) { await doCheck('valid'); await doAccept(); }
      // G3 (v0.8): a sequence that drew no C-S7 ends with one (its stratum, above), then C-S3, C-S4 and a C-S6 with
      // --previous, so that every case checks R-S17's carry (R7, R-S31) and R-S33's snapshot after an edit.
      if (nsc && st.sdd && st.nscReruns === 0) { await doRerunNsc(); P.extra.closingReruns = (P.extra.closingReruns || 0) + 1; }
      P.extra.sequenceLengths = P.extra.sequenceLengths || []; P.extra.sequenceLengths.push(ops.length);
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 500), { input: c.dir }); }
    finally { if (!c.ok) writeFileSync(join(c.dir, 'ops.json'), JSON.stringify(ops, null, 1)); finish(P, c); }
  });
  P.extra.opCount = opCount; P.extra.messagesScanned = msgScanned; P.extra.sdds = SDDS.length;
  P.notes.push('Length counts harness operations (each 1–3 CLI calls); the initial parse+skeleton are setup. A sequence that reaches its last ops without an accept is steered to one, so every sequence yields ≥ 1 SDD for V-S6.');
  P.notes.push('R-S14 scan: every `message` member in stderr JSON and in every JSON artifact written by the call, with the strings it copies (its other string members and the term label of `value`) removed first.');
  P.notes.push('Containment item hash for R-S17 is taken as the sha256 of the FL-CONTAINMENT flag (witness full/sdd.jsonld shows this; R-S1 defines item hashes only for objectTypes/attributes entries).');
  P.notes.push('v0.8.1 (R-S35): R-S35 is the judge’s own (tools/lib/nsc-spec.mjs rs35Failures: R-S8 over the bundled term list, against the referent classes of the SDD as written or as it would be written: accepted keys from their highest-round covering report, carried mappings of the previous SDD not decided in the act). Refusals are drawn two ways: replies from a second valid assignment (check-alt) mixed with the first across batches, rounds and previous SDDs; and the reconsider operation, which decides a type again over the previous SDD with a referent class a carried relation does not admit, covering the type alone or with its relations (prop-009 §1.2 case B). As amended at 19f2ec5, a relation with either side unmapped is not checked at all, so a refusal on such a relation fails the clauses; the counts of such relations are in extra.rs35 (actsFailingOnlyPerSide, refusedPerSideOnly, writtenPerSideFailing), with which order (skeleton or JavaScript string) the named key is first in. Spec v0.8.1 as amended at 37bbdfd fixes the order: code-unit order of the keys (the order of `open`), which is JavaScript string order; that is checked as a clause.');
  P.notChecked.push('SDD `open` is not asserted to be complete (spec does not say whether never-decided slots are listed); only rejected / changed / term-list-superseded keys are required to be in it.');
  netguardClause(P, 'V-S5');
  results['V-S5'] = P.json();
}

// =====================================================================================================
// V-S6: term closure (on V-S5's SDDs)
// =====================================================================================================
function VS6(results) {
  const P = new Prop('V-S6', 'Every CURIE in the recorded term list, permitted, of its field kind; recordClass and every non-null iceClass ICE-descended; every attribute mapping has an iceClass member and no valueProperty (v0.5); sddVersion 3 and absenceKinds with empty_array (v0.8); nullEquivalents sorted; no ISO-8601 date/time except acceptance.at and copied text. Every SDD of V-S5 (≥ 100).');
  const KIND = { recordClass: 'class', referentClass: 'class', iceClass: 'class', relation: 'object_property' };
  const DATE = /\d{4}-\d{2}-\d{2}|\d{2}:\d{2}:\d{2}|T\d{2}:\d{2}/;
  // v0.8 (NSC input): `attribute`, `components` (keys), `contractId`, `sourceId` and `system` are also copied text, and so
  // are the keys listed in `open` (an NSC key carries the contract's id, which may hold any text, R-S27).
  // v1.0: a thing's `label` is copied from the reply as its rationale is, and `evidence`, `about`, `splitFrom` and
  // `mergedInto` hold keys; `at` covers confirmation.at.
  const EXEMPT = new Set(['at', 'by', 'rationale', 'name', 'key', 'owner', 'target', 'child', 'container', 'externalId', 'selector', 'attribute', 'components', 'contractId', 'sourceId', 'system', 'open', 'label', 'evidence', 'about', 'splitFrom', 'mergedInto']);
  let nscSdds = 0;
  for (const s of SDDS) {
    const c = P.begin(`${s.seed}:${basename(s.path)}`); const info = { input: s.path };
    const o = s.obj;
    P.check(c, 'SDD records the bundled term list', o.environment?.termListSha256 === TERMS_SHA ? true : o.environment?.termListSha256, info);
    const bad = [];
    for (const m of [...(o.mappings || []), ...(o.retired || [])]) {
      for (const [f, kind] of Object.entries(KIND)) {
        if (!(f in m)) continue; const v = m[f];
        if (f === 'iceClass' && v === null) continue; // R-S5 (v0.5): no specific classification asserted
        if (f === 'relation' && v === 'sdd:NoRelation') { if (m.kind !== 'containment') bad.push(`${m.key} sdd:NoRelation outside containment`); continue; }
        if (f === 'relation' && v === null && m.kind === 'attribute') continue; // v1.0 (R-S42): an attribute's relation may be null
        const t = TERMS.get(v); if (!t) { bad.push(`${m.key}.${f} ${v} not in term list`); continue; }
        if (!t.permitted) bad.push(`${m.key}.${f} ${v} not permitted`); if (t.kind !== kind) bad.push(`${m.key}.${f} ${v} kind ${t.kind}`);
      }
    }
    P.check(c, 'every CURIE is in the term list, permitted, and of its field kind', bad.length ? bad.slice(0, 5).join(' | ') : true, info);
    const ice = (o.mappings || []).flatMap((m) => ['recordClass', 'iceClass'].filter((f) => f in m && m[f] !== null && !isIceDescended(m[f])).map((f) => `${m.key}.${f} ${m[f]}`));
    P.check(c, 'every recordClass and every non-null iceClass is ICE-descended', ice.length ? ice.join(' | ') : true, info);
    const shape = [...(o.mappings || []), ...(o.retired || [])].filter((m) => m.kind === 'attribute' && (!('iceClass' in m) || 'valueProperty' in m)).map((m) => m.key);
    P.check(c, 'every attribute mapping has an iceClass member and no valueProperty (R-S5, R-S9, v0.5)', shape.length ? shape.slice(0, 5).join(' | ') : true, info);
    P.check(c, 'sddVersion is 4 (R-S24, v1.0)', o.sddVersion === 4 ? true : JSON.stringify(o.sddVersion), info);
    P.check(c, 'absenceKinds present (R-S15, v0.8: with empty_array)', JSON.stringify(o.absenceKinds) === JSON.stringify(['missing', 'explicit_null', 'empty_string', 'empty_array', 'indistinguishable']) ? true : JSON.stringify(o.absenceKinds), info);
    P.check(c, 'context sdd-v3.jsonld as @context and environment.contextIri (R-S16, R-S24, v1.0)', o['@context'] === CTX_SDD && o.environment?.contextIri === CTX_SDD ? true : JSON.stringify([o['@context'], o.environment?.contextIri]), info);
    // v1.0: every thing's class is a permitted class; every attribute relation is null or a permitted object property other
    // than sdd:NoRelation; every confirmation is null exactly when its thing's class is not information content.
    const allThings = [...(o.things || []), ...(o.retiredThings || [])];
    const tb = allThings.filter((t) => { const x = TERMS.get(t.class); return !(x && x.permitted && x.kind === 'class'); }).map((t) => `${t.key} ${t.class}`);
    P.check(c, '(v1.0) every thing class is a permitted class (R-S7, R-S36)', tb.length ? tb.slice(0, 5).join(' | ') : true, info);
    const rb = [...(o.mappings || []), ...(o.retired || [])].filter((m) => m.kind === 'attribute' && !(m.relation === null || (m.relation !== 'sdd:NoRelation' && TERMS.get(m.relation)?.permitted && TERMS.get(m.relation)?.kind === 'object_property'))).map((m) => `${m.key} ${m.relation}`);
    P.check(c, '(v1.0) every attribute relation is null or a permitted object property other than sdd:NoRelation (R-S42)', rb.length ? rb.slice(0, 5).join(' | ') : true, info);
    const cb = allThings.filter((t) => (t.confirmation === null) === isIceDescended(t.class)).map((t) => `${t.key} ${t.class} confirmation ${JSON.stringify(t.confirmation)}`);
    P.check(c, '(v1.0) every confirmation is null exactly when the class of its thing is not information content (R-S38)', cb.length ? cb.slice(0, 5).join(' | ') : true, info);
    const ne = (o.mappings || []).filter((m) => m.kind === 'attribute').filter((m) => !Array.isArray(m.nullEquivalents) || JSON.stringify(m.nullEquivalents) !== JSON.stringify([...m.nullEquivalents].sort()));
    P.check(c, 'every attribute mapping carries nullEquivalents, sorted (R-S15)', ne.length ? ne.map((m) => `${m.key} ${JSON.stringify(m.nullEquivalents)}`).join(' | ') : true, info);
    const dates = []; const walk = (v, k) => { if (typeof v === 'string') { if (!EXEMPT.has(k) && DATE.test(v)) dates.push(`${k}=${v}`); } else if (Array.isArray(v)) v.forEach((x) => walk(x, k)); else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) walk(vv, kk); };
    walk(o, '');
    P.check(c, 'no ISO-8601 date/time value except acceptance.at and copied text (R-S9)', dates.length ? dates.slice(0, 5).join(' | ') : true, info);
    if (o.source?.format === 'nsc/1.0') { // v0.8: R-S28's datatype, a fixed function of value.kind; R-S33's snapshot sorted by key
      nscSdds++;
      const dt = [...(o.mappings || []), ...(o.retired || [])].filter((m) => m.kind === 'attribute' && m.datatype !== NS.DATATYPE[m.source?.valueKind]).map((m) => `${m.key} ${m.source?.valueKind} → ${m.datatype}`);
      P.check(c, 'NSC: every attribute mapping\'s datatype is R-S28\'s value for its valueKind (v0.8)', dt.length ? dt.slice(0, 5).join(' | ') : true, info);
      const ks = (o.entities || []).map((e) => e.key);
      P.check(c, 'NSC: entities present, sorted by key, last member (R-S24, R-S33, v0.8)', Array.isArray(o.entities) && JSON.stringify(ks) === JSON.stringify([...ks].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0))) && Object.keys(o).at(-1) === 'entities' ? true : JSON.stringify(ks).slice(0, 200), info);
    }
    P.end(c);
  }
  P.notes.push('Copied text exempt from the date scan: members at, by, rationale, name, key, owner, target, child, container, externalId, selector (source names/keys, the acceptor name and the LLM rationale).');
  P.notes.push('datatype values (xsd:*) are not term-list CURIEs and are not checked against it; since v0.5 no artifact carries valueProperty, and its absence is checked.');
  P.notes.push('v0.8: for SDDs from NSC input (G3 sequences of V-S5) the date scan also exempts attribute, components, contractId, sourceId and system (keys and text copied from the contract).');
  P.extra.nscSdds = nscSdds;
  results['V-S6'] = P.json();
}

// =====================================================================================================
// G3 helpers: an SDD of a contract with every slot accepted (correct proposals for every batch), and inventory hashes.
// =====================================================================================================
async function nscSddOf(dir, bytes, nl, seed) {
  mkdirp(dir);
  const ps = await parseSkel(dir, bytes, nl);
  if (!ps.sk) return { ps, err: `parse/skeleton: ${brief(ps.k || ps.p).stderr}` };
  const D = join(dir, 'p'); const r = await sdd(['prompt', ps.K, ps.I, '--out-dir', D], { netlog: nl });
  if (r.code) return { ps, err: 'prompt: ' + r.stderr.slice(0, 200) };
  const asg = new Assignment(seed + '/asg'), checked = [], replies = [];
  for (const f of promptFiles(D)) {
    const PP = join(dir, f + '.paste.txt'), R = join(dir, f + '.report.jsonld'); const reply = correctProposal(readFileSync(join(D, f), 'utf8'), asg); wr(PP, toPaste(reply));
    const ck = await sdd(['check', ps.K, join(D, f), PP, '--out', R], { netlog: nl });
    if (ck.code) return { ps, err: `check ${f}: ${existsSync(R) ? JSON.stringify(rj(R).errors.slice(0, 3)) : ck.stderr.slice(0, 200)}` };
    checked.push('--checked', R, PP); replies.push([R, reply]);
  }
  const DF = join(dir, 'decisions.json'); wr(DF, JSON.stringify({ by: 'G3 Judge', decisions: ps.sk.slots.map((x) => ({ key: x.key, decision: 'accept' })), nullEquivalents: {}, confirmations: confirmAll(replies) }));
  const O = join(dir, 'sdd.jsonld'); const a = await sdd(['accept', ps.K, ps.I, DF, ...checked, '--out', O], { netlog: nl });
  if (a.code) return { ps, err: 'accept: ' + a.stderr.slice(0, 200) };
  return { ps, sddPath: O, sdd: rj(O) };
}
const invHashes = (inv) => new Map([...(inv.objectTypes || []), ...(inv.attributes || [])].map((x) => [x.key, x.itemSha256]));
const mapDiff = (a, b) => [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).sort();

// =====================================================================================================
// V-S7: item-hash invariance (v0.8)
// =====================================================================================================
async function VS7(results) {
  const P = new Prop('V-S7', 'G3, n ≥ 200, each contract also (a) re-serialized with members reordered at every level, (b) changed only in evidence, provenance.generatedAt, an artifact\'s name or sha256, or discoveryStatus, (c) changed in exactly one projected member of one element (owner included), (d) with members of its nsc-gen extension replaced by values of other JSON types (digest recomputed), (e) with its multiline list replaced by a random list of entries with and without attribute, read and ignored ones, repeated pairs, pairs whose slot entries without attribute also reach, and counts whose sum for one slot passes 9007199254740991 (R-S30 amended 2026-12-09, its range 2026-12-10; digest recomputed). (a), (b), (d), (e) change no item hash and C-S7 against an SDD of the original marks every key unchanged; (e)\'s FL-MULTILINE and FL-EXTENSION-IGNORED flags are those R-S30 gives; (c) changes exactly that element\'s item hash (R-S31); every (d) contract is admitted and C-S1, C-S2, C-S3 exit 0, every replaced member listed in FL-EXTENSION-IGNORED (R-S30).');
  const nl = netlogFor('V-S7'); const tally = { origin: {}, b: {}, c: {}, d: {}, e: {}, eFlags: { multiline: 0, ignored: 0, atLimit: 0 }, cRedraws: 0, bRedraws: 0 };
  const jsCmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  await pool(Array.from({ length: NG3(200) }, (_, i) => i), 4, async (i) => {
    const seed = `${TAG}/G3/${i}`; const c = P.begin(seed); c.dir = caseDir('V-S7', i);
    try {
      const g = g3(seed), ct = g.contract, rng = new Rng(seed + '/v7'); tally.origin[g.origin] = (tally.origin[g.origin] || 0) + 1;
      const base = await nscSddOf(join(c.dir, 'orig'), g.bytes, nl, seed);
      if (!base.sdd) { P.check(c, 'harness: an SDD of the original (every slot accepted)', base.err, { input: c.dir }); return; }
      const H0 = invHashes(base.ps.inv), keys = [...H0.keys()].sort(jsCmp);
      P.check(c, 'the original\'s item hashes equal R-S31 recomputed by the judge (extra)', mapDiff(H0, NS.itemHashes(ct)).length ? `differ: ${mapDiff(H0, NS.itemHashes(ct)).join(', ')}` : true, { input: c.dir });
      const variant = async (tag, contract, bytes) => {
        const S = join(c.dir, `${tag}.contract.json`); wr(S, bytes);
        const rep = nscAssess(bytes); const adm = nscAdmitted(rep);
        const r = await sdd(['parse', S], { netlog: nl }); const info = { input: S, command: r.argv, output: brief(r) };
        if (r.code !== 0) return { adm, info, r };
        const inv = JSON.parse(r.stdout.toString('utf8')); const I = S + '.inv.jsonld'; wr(I, r.stdout);
        const D = join(c.dir, `${tag}.rerun`); const rr = await sdd(['rerun', S, base.sddPath, '--out-dir', D], { netlog: nl });
        const plan = rr.code === 0 ? rj(join(D, 'rerun-plan.jsonld')) : null;
        return { adm, info, r, inv, I, H: invHashes(inv), plan, rr, oracle: T.expectedPlanV1(base.sdd, { contract }) };
      };
      const unchangedAll = (v) => v.plan ? (JSON.stringify([v.plan.unchanged, v.plan.changed, v.plan.added, v.plan.removed, v.plan.flags]) === JSON.stringify([keys, [], [], [], []]) ? true : `plan unchanged ${v.plan.unchanged.length}/${keys.length}, changed ${JSON.stringify(v.plan.changed)}, added ${JSON.stringify(v.plan.added)}, removed ${JSON.stringify(v.plan.removed)}, flags ${JSON.stringify(v.plan.flags).slice(0, 200)}`) : `rerun exit ${v.rr?.code}: ${v.rr?.stderr.slice(0, 200)}`;
      const invariant = async (label, contract, bytes) => {
        const v = await variant(label[0], contract, bytes);
        P.check(c, `harness: every (${label[0]}) contract is admitted`, v.adm ? true : 'not admitted', v.info);
        if (!v.inv) { P.check(c, `(${label[0]}) C-S1 exits 0`, false, v.info); return v; }
        const d = mapDiff(v.H, H0); P.check(c, `(${label[0]}) no item hash changes (R-S31)`, d.length ? `${label.slice(2)}: changed ${d.join(', ')}` : true, v.info);
        P.check(c, `(${label[0]}) C-S7 against an SDD of the original marks every key unchanged`, unchangedAll(v), { command: v.rr?.argv });
        if (v.plan) P.check(c, `(${label[0]}) the plan equals the judge's R-S17 plan (extra)`, NS.planMatches(v.plan, v.oracle), { command: v.rr.argv });
        return v;
      };
      // (a) members reordered at every level
      await invariant('a members reordered', ct, nscSerialize(reorder(ct, rng.fork('a')), rng.pick(['pretty', 'compact'])));
      // (b) a change outside the projection
      let b = null; for (let k = 0; k < 6 && !b; k++) b = nonProjected(ct, rng.fork('b' + k)); if (!b) tally.bRedraws++;
      if (b) { tally.b[b.what] = (tally.b[b.what] || 0) + 1; await invariant('b ' + b.what, b.contract, nscSerialize(b.contract, 'pretty')); }
      // (c) exactly one projected member of one element
      let cv = null;
      // Every fourth case prefers moving an attribute to another entity (owner), so moves are drawn at any scale.
      for (let k = 0; k < 12 && !cv; k++) { const x = oneProjected(ct, rng.fork('c' + k), i % 4 === 0 ? 'owner' : undefined); if (x && nscAdmitted(nscAssess(nscSerialize(x.contract, 'pretty')))) cv = x; else tally.cRedraws++; }
      if (!cv) P.check(c, 'harness: an admitted (c) variant within 12 draws', false, { input: c.dir });
      else {
        tally.c[cv.what] = (tally.c[cv.what] || 0) + 1;
        const v = await variant('c', cv.contract, nscSerialize(cv.contract, 'pretty'));
        if (!v.inv) P.check(c, '(c) C-S1 exits 0', false, v.info);
        else {
          const d = mapDiff(v.H, H0);
          P.check(c, '(c) one projected member changed: exactly that element\'s item hash changes (R-S31)', JSON.stringify(d) === JSON.stringify([cv.key]) ? true : `${cv.what} on ${cv.key}: hashes changed for ${JSON.stringify(d)}`, v.info);
          if (v.plan) P.check(c, '(c) the plan equals the judge\'s R-S17 plan (extra)', NS.planMatches(v.plan, v.oracle), { command: v.rr.argv, what: cv.what });
          else P.check(c, '(c) C-S7 exits 0 (extra)', `exit ${v.rr?.code}: ${v.rr?.stderr.slice(0, 200)}`, v.info);
        }
      }
      // (d) extension members of other JSON types
      const dv = extensionTypes(ct, rng.fork('d')); for (const p of dv.replaced) tally.d[p] = (tally.d[p] || 0) + 1;
      const vd = await invariant('d extension members of other types', dv.contract, nscSerialize(dv.contract, rng.pick(['pretty', 'jcs'])));
      P.check(c, '(d) every (d) contract is admitted (R-S25)', vd.adm ? true : 'not admitted', vd.info);
      if (vd.inv) {
        const ign = vd.inv.flags.filter((f) => f.code === 'FL-EXTENSION-IGNORED').flatMap((f) => f.paths);
        P.check(c, '(d) every replaced member listed in FL-EXTENSION-IGNORED (R-S30)', dv.replaced.every((p) => ign.includes(p)) ? true : `replaced ${JSON.stringify(dv.replaced)}, listed ${JSON.stringify(ign)}`, vd.info);
        const ext = ['FL-OMITTED', 'FL-MULTILINE', 'FL-SAMPLED', 'FL-EXTENSION-IGNORED'];
        P.check(c, '(d) the extension flags equal the judge\'s R-S30 reading (extra)', JSON.stringify(vd.inv.flags.filter((f) => ext.includes(f.code))) === JSON.stringify(NS.extensionFlags(dv.contract)) ? true : `got ${JSON.stringify(vd.inv.flags.filter((f) => ext.includes(f.code))).slice(0, 300)} want ${JSON.stringify(NS.extensionFlags(dv.contract)).slice(0, 300)}`, vd.info);
        const k = await sdd(['skeleton', vd.I, '--out', vd.I + '.sk.jsonld'], { netlog: nl });
        P.check(c, '(d) C-S2 exits 0', k.code === 0 ? true : brief(k).stderr, { command: k.argv });
        if (k.code === 0) { const pr = await sdd(['prompt', vd.I + '.sk.jsonld', vd.I, '--out-dir', join(c.dir, 'd.prompts')], { netlog: nl }); P.check(c, '(d) C-S3 exits 0', pr.code === 0 ? true : brief(pr).stderr, { command: pr.argv }); }
      }
      // (e) the multiline list replaced by entries with and without `attribute` (R-S30 amended 2026-12-09, ADR-011)
      const erng = rng.fork('e'), ev = multilineList(ct, erng); for (const k of ev.classes) tally.e[k] = (tally.e[k] || 0) + 1;
      const ve = await invariant('e multiline list replaced', ev.contract, nscSerialize(ev.contract, erng.pick(['pretty', 'compact', 'jcs'])));
      P.check(c, '(e) every (e) contract is admitted (R-S25)', ve.adm ? true : 'not admitted', ve.info);
      if (ve.inv) {
        const two = ['FL-MULTILINE', 'FL-EXTENSION-IGNORED'], got = ve.inv.flags.filter((f) => two.includes(f.code)), want = NS.extensionFlags(ev.contract).filter((f) => two.includes(f.code));
        tally.eFlags.multiline += want.filter((f) => f.code === 'FL-MULTILINE').length; tally.eFlags.ignored += want.some((f) => f.code === 'FL-EXTENSION-IGNORED') ? 1 : 0;
        tally.eFlags.atLimit += want.filter((f) => f.code === 'FL-MULTILINE' && f.count === NS.MULTILINE_LIMIT).length;
        // R-S30's sum's range: each `count` as written in the output bytes is a plain decimal integer within 2^53 - 1
        // (JSON.parse would read 9007199254740993 as 9007199254740992 and 9007199254740991.0 as 9007199254740991), so
        // the parsed comparison below is exact.
        const counts = [...ve.r.stdout.toString('utf8').matchAll(/"count"\s*:\s*([^,}\s\]]*)/g)].map((m) => m[1]).filter((t) => !/^(0|[1-9][0-9]*)$/.test(t) || BigInt(t) > BigInt(NS.MULTILINE_LIMIT));
        P.check(c, "(e) every count is written exactly, at most 9007199254740991 (R-S30, the sum's range)", counts.length ? `written: ${counts.join(', ')}` : true, ve.info);
        P.check(c, "(e) FL-MULTILINE and FL-EXTENSION-IGNORED are those R-S30 gives (the judge's reading)", JSON.stringify(got) === JSON.stringify(want) ? true : `list ${JSON.stringify(ev.list).slice(0, 400)}; got ${JSON.stringify(got).slice(0, 300)} want ${JSON.stringify(want).slice(0, 300)}`, ve.info);
        // The judge's model against G3's own BigInt reading of the range (harness self-check).
        const off = [...ev.sums].filter(([k, s]) => String(want.find((f) => f.code === 'FL-MULTILINE' && f.key === k)?.count) !== s);
        P.check(c, "harness: the judge's model's sums equal G3's BigInt sums (the sum's range)", off.length ? `off: ${JSON.stringify(off)}` : true, ve.info);
      }
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 500), { input: c.dir }); }
    finally { finish(P, c); }
  });
  P.extra = { ...P.extra, ...tally };
  P.notes.push('Corpus: the G3 contracts `<run-tag>/G3/<i>` (shared with V-S8). (b) picks one of generatedAt, evidence (added or replaced on one attribute), an artifact\'s name or sha256, a discoveryStatus (entity, attribute or collection). (c) picks an element and one of its projected members (entity: name, description, a collection\'s locator expression; attribute: name, description, locator expression, sourceType, sourceId, value.cardinality, absence, normalization, constraints, or its owner by moving it to another entity); a draw that is not applicable or that the validator does not admit is redrawn. (d) replaces 1–3 of the members R-S30 reads (omitted, multiline, sampling, sampling.applied), adding the extension when absent; members R-S30 does not read (cismVersion, recordNode, …) are not replaced, since R-S30 lists only members it reads.');
  P.notes.push('(e) (R-S30 amended 2026-12-09): the multiline list is replaced by 0–8 entries (plus, at times, an entry without attribute placed first for a slot an entry with attribute names): with attribute and read; without attribute and read; repeated (attribute, node) pairs (any count, 0 included); entries without attribute reaching a slot that an entry with attribute names; entries with attribute ignored (no such slot, a reference or containment slot, an entity key, null, a number, an unescaped key, count 0 or not an integer, no node, a node that is not a string, no count); entries without attribute ignored (no such slot, a reference slot, count 0, not an object); and {}. At times (p 0.45; one or two slots) a block of entries with attribute for one slot is spliced in, in order: a first count within 3 of 2^53 - 1, then 1–4 of: another near-limit count, the count that brings the first to the limit exactly, a repeat of a pair of the block, a small count; so the slot\'s sum passes 9007199254740991 (R-S30\'s sum\'s range, 2026-12-10). The range classes (an entry listed for the range, a later taken entry that fits, a repeat of a pair a range-listed entry holds, a sum reaching the limit exactly, two slots near the limit, and counts whose sum for one slot passes 9007199254740991) are worked out by G3 in BigInt and tallied in extra.e; extra.eFlags.atLimit counts FL-MULTILINE at exactly 9007199254740991. Entry classes drawn are in extra.e. An entry with attribute never carries a node that would name a reference or containment slot (one sentence of R-S30 could be read either way for it; reported to the registrar).');
  netguardClause(P, 'V-S7');
  results['V-S7'] = P.json();
}

// =====================================================================================================
// V-S8: findings kept (v0.8)
// =====================================================================================================
async function VS8(results) {
  const P = new Prop('V-S8', 'Every admitted NSC in G3: every validator diagnostic of class readiness or advisory appears as exactly one FL-NSC-FINDING with its nscCode, class, path and message, and no other FL-NSC-FINDING exists; source.readiness equals the report\'s readiness.status (R-S25, R-S30).');
  const nl = netlogFor('V-S8'); const codes = {}; let refusedDraws = 0;
  const four = (x) => JSON.stringify([x.nscCode ?? x.code, x.class, x.path, x.message]);
  await pool(Array.from({ length: NG3(200) }, (_, i) => i), 6, async (i) => {
    const seed = `${TAG}/G3/${i}`; const c = P.begin(seed); c.dir = caseDir('V-S8', i);
    try {
      const g = g3(seed), S = join(c.dir, 'contract.json'); wr(S, g.bytes);
      const rep = nscAssess(g.bytes);
      const r = await sdd(['parse', S], { netlog: nl }); const info = { input: S, command: r.argv, output: brief(r) };
      if (r.code !== 0) { P.check(c, 'C-S1 exits 0 on an admitted contract', false, info); return; }
      const inv = JSON.parse(r.stdout.toString('utf8'));
      const want = rep.diagnostics.filter((d) => d.class === 'readiness' || d.class === 'advisory'); for (const d of want) codes[d.code] = (codes[d.code] || 0) + 1;
      const got = inv.flags.filter((f) => f.code === 'FL-NSC-FINDING');
      P.check(c, 'every readiness/advisory diagnostic appears as exactly one FL-NSC-FINDING (nscCode, class, path, message), and no other', JSON.stringify(got.map(four).sort()) === JSON.stringify(want.map(four).sort()) ? true : `got ${JSON.stringify(got.map(four)).slice(0, 300)} want ${JSON.stringify(want.map(four)).slice(0, 300)}`, info);
      P.check(c, 'source.readiness equals the report\'s readiness.status', inv.source?.readiness === rep.readiness.status ? true : `${inv.source?.readiness} vs ${rep.readiness.status}`, info);
      P.check(c, 'FL-NSC-FINDING keys (the deepest slot containing path) and R-S19 order (extra)', JSON.stringify(got) === JSON.stringify(NS.expectedFindings(rep, g.contract).sort(NS.flagOrder)) ? true : 'differs from the judge\'s R-S30 findings', info);
      // Draws the validator refused (extra; not in V-S8's scope): C-S1 writes E-SRC-NSC-INVALID per R-S25.
      for (const [k, x] of g.refused.entries()) {
        const S2 = join(c.dir, `refused-${k}.json`); wr(S2, x.bytes); const r2 = await sdd(['parse', S2], { netlog: nl }); refusedDraws++;
        let ok = r2.code === 1; let detail = `exit ${r2.code}`;
        if (ok) { const o = JSON.parse(r2.stdout.toString('utf8')); ok = JSON.stringify(o.errors) === JSON.stringify(NS.expectedErrors(x.report)) && o.objectTypes.length === 0 && o.attributes.length === 0; detail = JSON.stringify(o.errors).slice(0, 300); }
        P.check(c, 'refused G3 draws: C-S1 exits 1 with one E-SRC-NSC-INVALID per validity/fault diagnostic, no slots (R-S25, extra)', ok ? true : detail, { input: S2, command: r2.argv });
      }
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 500), { input: c.dir }); }
    finally { finish(P, c); }
  });
  P.extra = { diagnosticsByCode: codes, refusedDrawsParsed: refusedDraws };
  netguardClause(P, 'V-S8');
  results['V-S8'] = P.json();
}

// G3 composition (recorded with every run): origin, attempts, admission, value kinds, slot kinds.
function g3Composition(n) {
  const comp = { contracts: n, origin: {}, attempts: {}, admitted: {}, refusalCodes: {}, valueKinds: {}, slotKinds: {}, readiness: {}, noArtifact: 0, twoArtifacts: 0, noRecordedDigest: 0, withExtension: 0, entities: {}, collectionsPerEntity: {} };
  for (let i = 0; i < n; i++) {
    const g = g3(`${TAG}/G3/${i}`), ct = g.contract; comp.origin[g.origin] = (comp.origin[g.origin] || 0) + 1;
    for (const t of g.attempts) { comp.attempts[t.origin] = (comp.attempts[t.origin] || 0) + 1; if (t.admitted) comp.admitted[t.origin] = (comp.admitted[t.origin] || 0) + 1; for (const x of t.codes) comp.refusalCodes[x] = (comp.refusalCodes[x] || 0) + 1; }
    for (const s of NS.slotsOf(ct)) { comp.slotKinds[s.kind] = (comp.slotKinds[s.kind] || 0) + 1; if (s.kind === 'attribute') comp.valueKinds[s.valueKind] = (comp.valueKinds[s.valueKind] || 0) + 1; }
    comp.readiness[g.report.readiness.status] = (comp.readiness[g.report.readiness.status] || 0) + 1;
    if (!ct.source.artifacts?.length) comp.noArtifact++; if (ct.source.artifacts?.length === 2) comp.twoArtifacts++;
    if (!('contractSha256' in ct.provenance)) comp.noRecordedDigest++; if (ct.extensions?.['nsc-gen:generation']) comp.withExtension++;
    comp.entities[ct.entities.length] = (comp.entities[ct.entities.length] || 0) + 1;
    for (const e of ct.entities) { const k = ct.collections.filter((x) => x.entity === e.id).length; comp.collectionsPerEntity[k] = (comp.collectionsPerEntity[k] || 0) + 1; }
  }
  return comp;
}

// =====================================================================================================
const results = {}; const t0 = Date.now();
const env = { node: process.version, os: `${platform()} ${release()} ${arch()}`, cpu: cpus()[0]?.model, cpuCount: cpus().length, memoryBytes: totalmem(), chromium: null, jobs: Number(arg('--jobs', String(Math.max(2, cpus().length)))), scale: SCALE, runTag: TAG, workDir: WORK, startedAt: new Date().toISOString(), termsSha256: TERMS_SHA, cliSha256: sha(rd(join(ROOT, 'src/cli/sdd.mjs'))), impl: process.env.SDD_IMPL || 'src/cli/sdd.mjs' };
log(`OS-3 property run ${TAG}, work dir ${WORK}`);
env.g3Factor = G3F; // G3 cases = stated n × scale × this factor (tools/props-verdict.mjs --require-full: below 1 is below the stated n)
if (G3F > 0) env.g3 = g3Composition(NG3(200));
for (const [id, fn] of [['V-S1', VS1], ['V-S2', VS2], ['V-S3', VS3], ['V-S4', VS4], ['V-S5', VS5]]) {
  if (!ONLY.includes(id) && !(id === 'V-S5' && ONLY.includes('V-S6'))) continue;
  log(`${id} start`); await fn(results, env); const r = results[id]; log(`${id}: n=${r.n} pass=${r.pass} fail=${r.fail} (${Math.round(r.ms / 1000)} s)`);
}
if (ONLY.includes('V-S6')) { VS6(results); const r = results['V-S6']; log(`V-S6: n=${r.n} pass=${r.pass} fail=${r.fail}`); }
for (const [id, fn] of [['V-S7', VS7], ['V-S8', VS8]]) {
  if (!ONLY.includes(id) || G3F <= 0) continue;
  log(`${id} start`); await fn(results, env); const r = results[id]; log(`${id}: n=${r.n} pass=${r.pass} fail=${r.fail} (${Math.round(r.ms / 1000)} s)`);
}
// v1.0: V-S9 (harness/props/v-s9.mjs, over G4) and V-S10 (harness/props/v-s10.mjs).
{
  const ctx = { N, TAG, caseDir, netlogFor, netguardClause, finish, log, pool, P5: null };
  if (ONLY.includes('V-S9')) { const { VS9 } = await import('./v-s9.mjs'); log('V-S9 start'); await VS9(results, ctx); const r = results['V-S9']; log(`V-S9: n=${r.n} pass=${r.pass} fail=${r.fail} (${Math.round(r.ms / 1000)} s)`); }
  if (ONLY.includes('V-S10')) { const { VS10 } = await import('./v-s10.mjs'); log('V-S10 start'); await VS10(results, ctx); const r = results['V-S10']; log(`V-S10: n=${r.n} pass=${r.pass} fail=${r.fail} (${Math.round(r.ms / 1000)} s)`); }
}
env.finishedAt = new Date().toISOString(); env.totalMs = Date.now() - t0; env.cliCalls = stats.calls; env.cliMsSum = Math.round(stats.ms);
const out = arg('--out');
const doc = { harness: 'OS-3 (harness/props/v-s.mjs)', spec: 'spec/sdd-service.md §7', environment: env, properties: results };
if (out) writeFileSync(out, JSON.stringify(doc, null, 2) + '\n');
for (const [id, r] of Object.entries(results)) { console.log(`\n${id}: n=${r.n} pass=${r.pass} fail=${r.fail}`); for (const [k, v] of Object.entries(r.clauses)) console.log(`  ${v.fail ? 'FAIL' : 'ok  '} ${k}: ${v.pass} pass, ${v.fail} fail`); }
process.exit(Object.values(results).some((r) => r.fail) ? 1 : 0);
