// V-S9: thing identity and carry (SDD-service v1.0 §7), and the v1.0 clauses of V-S5 that need G4's sequences (the known
// binding, confirmations, malformed entries, the range messages). Written by the judge (an agent) from
// spec/sdd-service.md v1.0 only; the CLI is run as a black box.
//
// A case is a sequence of C-S3, C-S4, C-S6 and C-S7 over one G1 schema (or G3 contract) with schema changes as V-S5's
// (edits, removals, and restorations of an earlier schema). Replies are G4's (harness/props/g4.mjs), correct or mutated;
// decisions draw relations from R-S42's groups, confirmations, merges by every branch of R-S39's survivor rule and splits.
// Each act is judged two ways: against the judge's model of C-S6 (tools/lib/accept-model.mjs), and by V-S9's clauses
// stated directly on the SDDs the sequence writes, which need no model.
import { readFileSync, existsSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { Rng } from './rng.mjs';
import { g1, render, toBytes, editModel, validateAtlassian, esc } from './g1.mjs';
import { g3, rerunEdit, serialize as nscSerialize, assess as nscAssess, admitted as nscAdmitted } from './g3.mjs';
import { Assignment, toPaste, NON_ICE_CLASSES } from './proposal.mjs';
import { G4, mutate, MUTATIONS, parsePromptV4 } from './g4.mjs';
import { sdd, stderrCode, brief, ROOT } from './run.mjs';
import { sha, canon, rd, rj, wr, mkdirp, Prop } from './common.mjs';
import * as T from '../../tools/lib/things-spec.mjs';
import * as AM from '../../tools/lib/accept-model.mjs';

const TL_PROPS = JSON.parse(readFileSync(new URL('../../ontology/term-list.json', import.meta.url), 'utf8')).terms.filter((t) => t.permitted && t.kind === 'object_property');
const AT_RE = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
const jsOrder = T.jsOrder;
const CONF_NAMES = ['Alice', 'Bob', 'Ж. Тестер \u{1F600}', 'Name "quoted" \\ back', 'Aaron Damiano', 'Dana'];
const ACT_NAMES = ['Aaron Damiano', 'Dana', 'Carol "C"', 'Δ Reviewer'];
// Task J (V-S9 and H-S1 as amended 2026-12-14 on the registrar's review of c9204a6, §5: "reproducible from the seed
// alone"): in the reproducible mode the own attributions (`by`, `at`) of entries, merges and splits are drawn from years
// 2020-2025, before any run, so that no comparison with an act's own time (R-S43's latest attribution, rule (3)) can
// depend on the clock. `drawAt` (2020-2029) is kept for confirmations and the legacy regressions.
const drawOwnAt = (rng) => `20${rng.int(20, 25)}-${String(rng.int(1, 12)).padStart(2, '0')}-${String(rng.int(1, 28)).padStart(2, '0')}T${String(rng.int(0, 23)).padStart(2, '0')}:${String(rng.int(0, 59)).padStart(2, '0')}:${String(rng.int(0, 59)).padStart(2, '0')}Z`;
// V-S9 default time: a fixed subset of the case indices, independent of the seed (one in five: at the stated n, 20 of the
// 100 G1 sequences and 6 of the 30 G3 sequences, 26 of 130, so at least 10 and at least one in ten).
const isDefaultTime = (i, k3) => (k3 !== undefined ? k3 % 5 === 4 : typeof i === 'number' && i % 5 === 4);
// The saved inputs of the CI failure m7/ci-704f416, V-S9 g3/17, as the judge's Task H kept them (the CI artifact holds no
// case inputs), pinned by sha256, and the act that failed there.
const CI704_DIR = 'review/proposals/prop-008/m7/judge-h/vs9-g3-17/case-inputs';
const CI704_FILES = {
  '012-sdd.jsonld': 'e1d554a5a76ac4ee44f046f0a7b2603fa257f785ffc6d1b3abfa9452ce07ac88', '013-contract.json': '3939454fb7ab5d49f389244b77fa3bf0ec6ed74e73fc7fad16563cf1218cd22a',
  '014-rerun/inventory.jsonld': '20efa5dea051319fec78b5291d9e0b025704990a68c8afb7b14aef6c6957f3a5', '015-sk.jsonld': 'b1e707de0254ef1792ad45cb1d778852ad196dea44ba5021838e13f82caeacf3',
  '018-paste.txt': 'b1d499974983ec921078ed9984b909eae92fc417dfe01acd49805eef171ffc85', '019-report.jsonld': '9c2c965ff79ff37078735093bba937f3869792da46ed063795b02cb6417f924e',
  '023-sdd.jsonld': 'b00327a37e163865ee4ddec81eae75da5933f314e48e392fb7dafe453b579adc', '026-decisions.json': 'fb84eb84e55210cbf5e2c85e5a4fff59754d3c2b62ae44c3c2e92e4b30fa7aad',
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const drawAt = (rng) => `20${rng.int(20, 29)}-${String(rng.int(1, 12)).padStart(2, '0')}-${String(rng.int(1, 28)).padStart(2, '0')}T${String(rng.int(0, 23)).padStart(2, '0')}:${String(rng.int(0, 59)).padStart(2, '0')}:${String(rng.int(0, 59)).padStart(2, '0')}Z`;
const MALFORMED = [
  (e) => ({ whole: 'none' }), (e) => ({ whole: e }), (e) => ({ entry: { ...e, note: 'x' } }), (e) => ({ entry: e.thing }), (e) => ({ entry: { ...e, thing: 'th:x' } }),
  (e) => ({ entry: { ...e, thing: { key: 7 } } }), (e) => ({ entry: { ...e, thing: { report: 'x' } } }), (e) => ({ entry: { thing: e.thing, at: e.at } }), (e) => ({ entry: { ...e, by: '' } }),
  (e) => ({ entry: { thing: e.thing, by: e.by } }), (e) => ({ entry: { ...e, at: e.at.slice(0, 10) } }), (e) => ({ entry: { ...e, at: e.at.replace('Z', '+00:00') } }),
];
// R-S42's three candidate groups for (owner referentClass, thing class), and the error relations.
function relationGroups(dom, rng_) {
  const g = { a: [], b: [], c: [], err: [] };
  for (const p of TL_PROPS) {
    const named = (p.domain || []).length + (p.range || []).length, v = T.rs8(p.curie, dom, rng_).verdict;
    if (!named) g.c.push(p.curie); else if (v === 'pass') g.a.push(p.curie); else if (v === 'agent') g.b.push(p.curie); else g.err.push(p.curie);
  }
  return g;
}
const BRANCHES = ['referent+non', 'two-referents', 'previous+new', 'two-previous-equal-at', 'two-previous-different-at', 'two-new-different-candidate', 'two-new-equal-candidate', 'chain', 'same-thing-twice', 'bad-reference'];

export async function VS9(results, ctx) {
  const { N, TAG, caseDir, netlogFor, netguardClause, finish, log, pool } = ctx;
  const P0 = new Prop('V-S9', 'Every thing key is, when first written, a type key or th: + one of its evidence keys, with at most one #n suffix, and opaque afterwards; no key of things is in retiredThings and no key is reassigned; a carried thing is byte-identical; a thing is carried iff R-S40 says so, its attributes changed otherwise (R8); merges leave R-S39\'s survivor (the same for either order) and retire a previously accepted loser with mergedInto; a split\'s new thing has splitFrom and only the moved keys; a carried attribute about a thing merged away or moved is open; every thing taking the act\'s acceptance and classed as information content has the confirmation R-S38 selects; no key is written that the act assigned to a thing it did not write; source names ending #2 and #10; a split in a merge\'s act taking the merged-away key (new: that key; previous: with #n); retired history kept across acts and restorations (R-S17, R-S40). Sequences of C-S3, C-S4, C-S6 and C-S7 over G4, n ≥ 100.');
  const P5 = new Prop('V-S5', '(v1.0, G4 sequences) the known binding (substituted, dropped or changed previous SDDs; a later act without --known or with the wrong one: E-ACC-MISMATCH), confirmations (R-S38\'s entry; malformed entries E-USAGE with R-S39\'s detail), E-ACC-RANGE messages, R-S35\'s v1.0 checks on every SDD written.');
  // V-S6's 2026-12-13 clauses (R-S43's attributions) on the SDDs of these sequences: merged into V-S6's results when V-S6 ran
  const P6 = new Prop('V-S6', '(v1.0, G4 sequences) every acceptance of a mapping or a thing is {decision, by, at} with a non-empty by and an at of the fixed form, whichever attribution it comes from (R-S43); no other date or time.');
  // Task J: the set *V-S9 default time* is reported apart (V-S9 as amended 2026-12-14: "A run reports the two sets apart")
  const PD = new Prop('V-S9 default time', "V-S9 (2026-12-14) default times: the same property over a separate, named set of sequences that leave some entries, merges and splits without their own by and at, so that they take the act's (R-S43); judged on the SDD as written: each acceptance.at taken from the act has the fixed form and lies within the command's run, from its start to its exit (UTC, to the second); every attribution that falls back to the act in one act has the same at; rule (3) from the acceptance.at values the previous SDD holds. Draws a function of the seed alone.");
  // per-set figures and digests (Task J): sequences, acts, refusals, own attributions, fallbacks, survivors by rule
  const setStat = () => ({ sequences: 0, acts: 0, refused: 0, written: 0, ownAttributions: 0, fallbackAttributions: 0, actsWithFallback: 0, acceptancesFromAct: 0, survivors: { 'rule (1) referent': 0, 'rule (2) previous over new': 0, 'rule (3) different at': 0, 'rule (3) equal at': 0, 'rule (4) new': 0 }, mergesTwoUnresolvedKeys: 0, mergesQM81: 0, digests: {} });
  const sets = { own: setStat(), dflt: setStat() };
  const DATE_RE = /\d{4}-\d{2}-\d{2}|\d{2}:\d{2}:\d{2}|T\d{2}:\d{2}/;
  // copied text and keys, exempt from the date scan as in V-S6 (harness/props/v-s.mjs)
  const DATE_EXEMPT = new Set(['at', 'by', 'rationale', 'name', 'key', 'owner', 'target', 'child', 'container', 'externalId', 'selector', 'attribute', 'components', 'contractId', 'sourceId', 'system', 'open', 'label', 'evidence', 'about', 'splitFrom', 'mergedInto']);
  const nl = netlogFor('V-S9');
  const stats = { attributions: { decisions: 0, reports: 0, uncovered: 0, merges: 0, splits: 0, malformed: 0 }, f3: { merge: 0, split: 0, confirmation: 0, reportForm: 0 }, regressions: 0, branches: Object.fromEntries(BRANCHES.map((b) => [b, 0])), splits: { valid: 0, invalid: 0, takesMergedNewKey: 0, takesMergedPreviousKeyWithSuffix: 0, inMergeAct: 0, ofCarried: 0 }, acts: 0, written: 0, refusals: {}, ambiguous: {}, readings: {}, keyFromMovedEvidence: 0, mergedIntoDangling: 0, mutations: {}, swapChecks: 0, reopenedReturned: 0, restorations: 0, reruns: 0, hashNames: 0, variants: {}, known: { bound: 0, withKnown: 0 }, confirmations: { entries: 0, earlierAct: 0, duplicates: 0, mergedOnly: 0, malformed: 0 }, relations: { a: 0, b: 0, c: 0, err: 0, misplaced: 0 } };
  // --cases 3,43,g3-5,reg-3 (with --seed): run only those cases (seeds are per case)
  const CASES = (() => { const j = process.argv.indexOf('--cases'); return j > 0 ? new Set(process.argv[j + 1].split(',')) : null; })();
  // Named regressions, run in every V-S9 run under their original seeds, with the generator of that run (no draws added
  // since: `m6` off): the judge's full H-S1 at 92fb46c found M5-NOTES F1 (a key both in things and retiredThings, a
  // retired key keying a thing again) in m6-h-s1-host/V-S9/3, /43 and /60 (m6/judge.md §4.1; Task D3).
  const REGRESSIONS = ['m6-h-s1-host/V-S9/3', 'm6-h-s1-host/V-S9/43', 'm6-h-s1-host/V-S9/60'].map((sd) => ({ i: 'reg-' + sd.split('/').pop(), seed: sd, reg: true }));
  // Task E: the judge's Task D cases of the two service defects fixed since (m6/judge.md D6.4, D8; m6/builder-fix.md), run
  // under their original seeds with the generator of that run (`m6` on): J-M6-3 (R-S18's key order) in d-h-s1-host/V-S9/5,
  // /6, /7, /11, /12, /49, /57, /63, /64, /81, /85, /93, /96, and J-M6-5 (a thing reference by key, R-S39) in /97. Which
  // act of a case reaches the defect can move between runs (the CLI's outputs carry the act's time), so each case is
  // judged in full, as any V-S9 case is.
  REGRESSIONS.push(...[5, 6, 7, 11, 12, 49, 57, 63, 64, 81, 85, 93, 96, 97].map((k) => ({ i: 'regd-' + k, seed: `d-h-s1-host/V-S9/${k}`, reg: true, regM6: true })));
  // Task F (the ruling on Q-D1, option C): CI's V-S9 cases of Q-D1's shape on b6cd6c4 (m7/judge.md F5), under their seeds
  // with the generator of that run (`m6` on); with regd-64 and regd-96 above, the model now wants E-ACC-ABOUT
  for (const [tag, ks] of [['h-s1-b6cd6c4daf31fa13ff4f27ef48e25591a6d9c153', ['4', '15', '74', '97', 'g3/15', 'g3/18', 'g3/25']], ['rc-b6cd6c4daf31fa13ff4f27ef48e25591a6d9c153', ['50']]])
    REGRESSIONS.push(...ks.map((k) => ({ i: `regq-${tag.slice(0, 4).replace(/-$/, '')}-${k.replace('/', '-')}`, seed: `${tag}/V-S9/${k}`, ...(k.startsWith('g3/') ? { g3: Number(k.slice(3)) } : {}), reg: true, regM6: true })));
  // Task J: the saved inputs of the CI failure m7/ci-704f416 V-S9 g3/17, replayed from their bytes on every run (V-S9 as
  // amended 2026-12-14, *Regressions*)
  REGRESSIONS.push({ i: 'reg-ci704-g3-17', seed: 'ci-704f416/V-S9/g3/17 (saved inputs)', reg: true, replay: true });
  // Task L: CI's V-S9 cases on 620b72b that the sequence-wide retired-key check failed (m8/judge.md L2), under their seeds
  // in the reproducible mode they were drawn in (regR; at: their index there, for the default-time set)
  REGRESSIONS.push(...[67, 73].map((k) => ({ i: 'regl-620b-' + k, seed: `h-s1-620b72b1f35b99cd169cb41f753006936689e5ed/V-S9/${k}`, reg: true, regR: true, at: k })));
  const items = [...Array.from({ length: N(100) }, (_, i) => ({ i })), ...Array.from({ length: N(30) }, (_, k) => ({ i: 'g3-' + k, g3: k })), ...REGRESSIONS].filter((x) => !CASES || CASES.has(String(x.i)));
  await pool(items, 4, async ({ i, g3: k3, seed: regSeed, reg, regM6, regR, at, replay }) => {
    if (replay) return replayCi704(i, regSeed);
    const nsc = k3 !== undefined, seed = regSeed ?? (nsc ? `${TAG}/V-S9/g3/${k3}` : `${TAG}/V-S9/${i}`);
    // Task J (V-S9 and H-S1 as amended 2026-12-14): every case but the named regressions runs in the reproducible mode (R):
    // its draws are a function of its seed alone. The named regressions keep the code paths of the generator of their run
    // (so that their seeds still give their original draws), including the run-wide branch counts below.
    const R = !reg || !!regR, dflt = R && isDefaultTime(at ?? i, k3), P = dflt ? PD : P0, S9 = R ? (dflt ? sets.dflt : sets.own) : null;
    if (S9) S9.sequences++;
    // R: the "rarest branch first" order of merge draws counts the branches of this case only (the run-wide counts are
    // shared by the cases running at once, so a case's draws depended on scheduling)
    const branchCount = R ? Object.fromEntries(BRANCHES.map((b) => [b, 0])) : stats.branches;
    // R: the draws as made (argv, and the inputs the harness writes, with every 64-hex sha of a report written in this case
    // replaced by its ordinal), digested per case; the outputs' bytes digested apart
    const drawLog = [], reportOrd = new Map();
    // 2026-12-13 (the registrar's review of `eb3de95`): draws for R-S43's attributions and F3's references, from their own
    // stream so that every earlier draw of a seed is unchanged; off for the named regressions
    const m6 = !reg || !!regM6 || !!regR, rng6 = new Rng(seed + '/m6');
    const c = P.begin(seed); c.dir = caseDir('V-S9', i); const c5 = P5.begin(seed), c6 = P6.begin(seed); if (reg) stats.regressions++;
    const rng = new Rng(seed + '/ops'), asg = new Assignment(seed + '/asg', { iceReferentRate: 0.12 }), asgAlt = new Assignment(seed + '/asg-alt', { iceReferentRate: 0.12 });
    const g4 = new G4(asg, { iceThingRate: 0.3 }), g4alt = new G4(asgAlt, { iceThingRate: 0.3 });
    let fileNo = 0; const fp = (n) => join(c.dir, `${String(fileNo++).padStart(3, '0')}-${n}`);
    const normText = (t) => t.split(c.dir).join('<case>').split(c.dir.replace(/\\/g, '/')).join('<case>').split(c.dir.replace(/\\/g, '\\\\')).join('<case>');
    const normHex = (t) => normText(t).replace(/[0-9a-f]{64}/g, (h) => (reportOrd.has(h) ? `R${reportOrd.get(h)}` : 'H'));
    const INPUT_RE = /-(decisions|decisions-swapped|keys)\.json$|-paste\.txt$|-schema\.json$|-contract\.json$/;
    let lastEnd = 0;
    // r.runWindow: the command's own run (its start, taken after the parallelism semaphore, to its exit), for V-S9's
    // default-time clause; r.window, as before, from the call
    const ops = []; const run = async (args) => { const t0 = Date.now(); const r = await sdd(args, { netlog: nl }); const t1 = Date.now(); r.window = [t0, t1]; r.runWindow = [t1 - Math.ceil(r.ms), t1]; lastEnd = t1; ops.push({ argv: args.map((a) => String(a).replace(c.dir, '<case>')), exit: r.code });
      // Task L: a path in the case directory is digested with / on every OS (the draws digest of CI's Linux run and of a
      // replay on Windows then compare)
      if (R) drawLog.push({ argv: args.map((a) => { const t = normText(String(a)); return t.startsWith('<case>') ? t.split(String.fromCharCode(92)).join('/') : t; }), inputs: args.filter((a) => typeof a === 'string' && INPUT_RE.test(a) && existsSync(a)).map((a) => normHex(readFileSync(a, 'utf8'))) });
      return r; };
    // V-S9 default time: before an act, wait until the clock is in a later second than the end of this case's last
    // command, so that the act's own time is strictly later than every earlier act's and the same for every fallback in
    // the act; rule (3) and R-S43's latest attribution then order fallbacks by the act order alone, a function of the seed
    const nextSecond = async () => { const s0 = Math.floor(lastEnd / 1000); while (Math.floor(Date.now() / 1000) <= s0) await sleep(Math.max(5, (s0 + 1) * 1000 - Date.now() + 5)); };
    const firstWritten = new Map(), reopened = new Map(); // V-S9's sequence-wide facts
    // Task L (CI 620b72b, V-S9 67 and 73): the keys retired in the lineage of each SDD written, by its path: the SDD's own
    // `retiredThings` and those of the SDDs it was written from through --previous. An act without --previous starts a new
    // SDD, and an act from an earlier SDD starts a branch: neither holds the retirements of another branch (R-S40: "The
    // previous SDD's `retiredThings` are kept"; V-S9: "a key in the previous SDD's `retiredThings` is never assigned")
    const retiredLine = new Map();
    try {
      // ---- the source: G1 with some names ending in #2 and #10 (R-S39: keys are opaque), or G3
      let model = null, contract = null, bytes;
      if (nsc) { const g = g3(seed); contract = g.contract; bytes = g.bytes; }
      else {
        const g = g1(seed); model = g.model;
        for (const t of model.types) for (const a of t.attrs) if (rng.bool(0.12)) {
          const nn = a.name + rng.pick([' #2', '#2', '#10', ' #10']); if (t.attrs.some((x) => x.name === nn)) continue;
          for (const u of model.types) if (u.mapping) for (const am of u.mapping.attrMaps) if (am.owner === t.id && am.name === a.name) am.name = nn;
          a.name = nn; stats.hashNames++;
        }
        bytes = toBytes(render(model)); if (validateAtlassian(JSON.parse(bytes)).length) throw new Error('renamed schema invalid');
      }
      const history = [nsc ? { contract } : { model }];
      const st = { prompts: [], reports: [], cur: null, sdds: [] };
      const load = async (S, I) => {
        const K = fp('sk.jsonld'); const k = await run(['skeleton', I, '--out', K]); if (k.code) throw new Error('skeleton: ' + k.stderr.slice(0, 200));
        Object.assign(st, { S, I, K, inv: rj(I), sk: rj(K), prompts: [], reports: [] });
      };
      { const S = fp('schema.json'); wr(S, bytes); const I = fp('inv.jsonld'); const p = await run(['parse', S, '--out', I]); if (p.code) throw new Error('parse: ' + p.stderr.slice(0, 200)); await load(S, I); }
      const slotsV1 = () => (nsc ? T.nscSlots(contract) : T.jiraSlots(st.inv));
      // ---- C-S3
      const doPrompt = async (opts = {}) => {
        const args = ['prompt', st.K, st.I]; const same = !nsc || !st.cur || st.cur.obj.source?.contractId === contract.contractId; const prev = st.cur && same && (opts.previous ?? rng.bool(0.85)) ? st.cur : null;
        if (prev) args.push('--previous', prev.path);
        const ml = rng.pick([null, null, 8, 39]); if (ml) args.push('--max-lines', String(ml));
        if (opts.keys || rng.bool(0.3)) { const sl = new Set(st.sk.slots.map((s) => s.key)), open = st.cur ? st.cur.obj.open.filter((k) => sl.has(k)) : []; const ks = opts.keys ?? (open.length && rng.bool(0.6) ? open : rng.sample([...sl], rng.int(1, 8))); const KF = fp('keys.json'); wr(KF, JSON.stringify(ks)); args.push('--keys', KF); }
        const D = fp('prompts'); args.push('--out-dir', D); const r = await run(args);
        if (r.code) { P.check(c, 'harness: prompt succeeds', r.stderr.slice(0, 300), { command: r.argv }); return; }
        for (const f of readdirSync(D).filter((x) => /^prompt-\d+-of-\d+\.txt$/.test(x))) {
          const text = readFileSync(join(D, f), 'utf8'), q = parsePromptV4(text);
          P5.check(c5, '(v1.0) a prompt\'s previous: line names the sha256 of --previous, or none (R-S11, R-S41)', q.previous === (prev ? prev.sha : 'none') ? true : `previous: ${q.previous}`, { command: r.argv });
          st.prompts.push({ path: join(D, f), text, q, bound: prev });
        }
      };
      // ---- C-S4: G4's correct reply, or one of G4's mutations
      const doCheck = async (mutation) => {
        if (!st.prompts.length) return doPrompt();
        const pr = rng.pick(st.prompts.slice(-4)); const gen = !mutation && rng.bool(0.15) ? g4alt : g4;
        let obj = gen.reply(pr.text), m = null;
        if (mutation) { const kinds = rng.shuffle(MUTATIONS); for (const kd of kinds) { m = mutate(obj, pr.q, rng, kd); if (m) break; } if (!m) return; obj = m.reply; stats.mutations[m.what] = (stats.mutations[m.what] || 0) + 1; }
        const PP = fp('paste.txt'); wr(PP, toPaste(obj, rng.pick(['fenced', 'bare', 'compact']))); const R = fp('report.jsonld');
        const r = await run(['check', st.K, pr.path, PP, '--out', R]);
        if (!existsSync(R)) { P.check(c, 'harness: check writes a report', brief(r).stderr, { command: r.argv }); return; }
        const rep = rj(R), info = { command: r.argv, input: PP }; { const h = sha(rd(R)); if (!reportOrd.has(h)) reportOrd.set(h, reportOrd.size); }
        P5.check(c5, '(v1.0) the CheckReport records the prompt\'s previous SDD (previousSddSha256, R-S41)', rep.previousSddSha256 === (pr.bound ? pr.bound.sha : null) ? true : `previousSddSha256 ${rep.previousSddSha256}`, info);
        if (!mutation) {
          P.check(c, 'G4: a correct reply with things validates (R-S36, R-S37)', rep.status === 'validated' ? true : JSON.stringify(rep.errors.slice(0, 3)), info);
          if (rep.status === 'validated') st.reports.push({ path: R, paste: PP, rep, obj, prompt: pr });
          return;
        }
        const got = rep.errors.map((e) => [e.code, e.key]);
        const has = ([cd, k]) => got.some(([a, b]) => a === cd && b === k);
        P.check(c, 'G4 mutations (R-S36, R-S37): each is rejected with its code on its key', rep.status === 'rejected' && m.expect.every(has) ? true : `${m.what}: status ${rep.status}, errors ${JSON.stringify(got).slice(0, 300)}, want ${JSON.stringify(m.expect)}`, info);
        if (m.absent) P.check(c, 'R-S36 (M3 review): a referent is reserved only by a type whose referent check passes; only the wrong type has E-CHK-REFERENT', m.absent.every((x) => !has(x)) ? true : `${m.what}: ${JSON.stringify(m.absent)} present in ${JSON.stringify(got).slice(0, 300)}`, info);
      };
      // ---- C-S6
      const pickReports = () => {
        const val = st.reports.filter((x) => x.rep.status === 'validated');
        if (!val.length) return null;
        const bindings = [...new Set(val.map((x) => x.prompt.bound?.sha ?? null))];
        const B = rng.pick(bindings.filter((b) => b !== null).length && rng.bool(0.8) ? bindings.filter((b) => b !== null) : bindings);
        const pool_ = rng.shuffle(val.filter((x) => (x.prompt.bound?.sha ?? null) === B || (x.prompt.bound?.sha ?? null) === null)).sort((a, b) => b.rep.round - a.rep.round);
        const inc = [], cov = new Map();
        for (const x of pool_) { const ks = x.obj.mappings.map((mm) => mm.key); if (ks.some((k) => cov.has(k) && cov.get(k).rep.round === x.rep.round)) continue; inc.push(x); for (const k of ks) if (!cov.has(k)) cov.set(k, x); if (inc.length >= 3) break; }
        const bound = inc.map((x) => x.prompt.bound).find(Boolean) ?? null;
        return { inc, cov, bound };
      };
      const isoS = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, 'Z');
      const modelOf = (inc, dec, prev, known, win = null) => AM.modelAccept({ skeleton: st.sk, slots: slotsV1(), prev: prev?.obj ?? null, prevSha: prev?.sha ?? null, known: known?.obj ?? null, knownSha: known?.sha ?? null, reports: inc.map((x) => ({ rep: x.rep, sha: sha(rd(x.path)), paste: { sha: sha(rd(x.paste)), obj: x.obj } })), dec, skeletonSha: sha(rd(st.K)), sameSource: nsc ? prev?.obj.source?.contractId === contract.contractId : true, actAt: win ? isoS(win[0] - 1000) : null, actAtMax: win ? isoS(win[1] + 1000) : null });
      const doAccept = async (variant = null) => {
        const pk = pickReports(); if (!pk) return doCheck(false);
        const { inc, cov, bound } = pk;
        let prev = st.cur, known = bound && st.cur && bound.sha !== st.cur.sha ? bound : null;
        if (bound) stats.known.bound++;
        const keys = rng.sample([...cov.keys()], rng.int(1, cov.size));
        const decisions = keys.map((k) => ({ key: k, decision: rng.bool(0.8) ? 'accept' : 'reject' }));
        // R-S43: entries with their own report, name and time (a report that covers the key; now and then, on an accepted
        // key, one that does not: E-ACC-UNCOVERED)
        // R (Task J): outside the default-time set every entry decided accept carries its own by and at; in it, each
        // independently carries none with probability 1/2 (it takes the act's); a reject, as before, now and then
        const ownAtt = () => (dflt ? rng6.bool(0.5) : true);
        if (m6) for (const d of decisions) {
          if (R) { if (d.decision === 'accept' ? ownAtt() : rng6.bool(0.5)) { d.by = rng6.pick([...ACT_NAMES, ...CONF_NAMES]); d.at = drawOwnAt(rng6); stats.attributions.decisions++; S9.ownAttributions++; } else if (d.decision === 'accept') S9.fallbackAttributions++; }
          else if (rng6.bool(0.5)) { d.by = rng6.pick([...ACT_NAMES, ...CONF_NAMES]); d.at = drawAt(rng6); stats.attributions.decisions++; }
          if (rng6.bool(0.4)) {
            const covering = inc.filter((x) => x.obj.mappings.some((mm) => mm.key === d.key)), other = inc.filter((x) => !covering.includes(x));
            const x = d.decision === 'accept' && other.length && rng6.bool(0.05) ? (stats.attributions.uncovered++, rng6.pick(other)) : rng6.pick(covering);
            if (x) { d.report = sha(rd(x.path)); stats.attributions.reports++; }
          }
        }
        const dec = { by: rng.pick(ACT_NAMES), decisions, nullEquivalents: {} };
        // the things this act writes before merges and splits (the model on the decisions alone)
        const base = modelOf(inc, { ...dec, confirmations: [] }, prev, known);
        const pre = base.preMerge || [];
        // relations (R-S42's groups; some misplaced, some errors)
        const relations = {}; const typeCls = (t) => { const cv = cov.get(t); const d = decisions.find((x) => x.key === t); if (d?.decision === 'accept') return cv.obj.mappings.find((mm) => mm.key === t)?.referentClass; return st.cur?.obj.mappings.find((mm) => mm.key === t)?.referentClass ?? null; };
        for (const d of decisions) {
          if (d.decision !== 'accept' || !rng.bool(0.3)) continue;
          const slot = slotsV1().find((s) => s.key === d.key); if (slot?.kind !== 'attribute') continue;
          const th = pre.find((x) => x.attrs.some((a) => a.key === d.key));
          if (!th || th.key === slot.ends[0]) { if (rng.bool(0.15)) { relations[d.key] = rng.pick(TL_PROPS).curie; stats.relations.misplaced++; } continue; }
          const g = relationGroups(typeCls(slot.ends[0]), th.class); const grp = rng.pick(['a', 'a', 'b', 'c', 'c', 'err'].filter((x) => g[x].length)); if (!grp) continue;
          relations[d.key] = rng.pick(g[grp]); stats.relations[grp]++;
        }
        if (Object.keys(relations).length) dec.relations = relations;
        // merges by branch
        const merges = [], mergedAway = new Map(), drawnBranches = [];
        if (pre.length >= 2 && rng.bool(0.5)) {
          const nM = rng.int(1, 3);
          for (let j = 0; j < nM; j++) {
            const live = pre.filter((x) => x.ref && !mergedAway.has(x.key));
            const pairs = { 'referent+non': [], 'two-referents': [], 'previous+new': [], 'two-previous-equal-at': [], 'two-previous-different-at': [], 'two-new-different-candidate': [], 'two-new-equal-candidate': [] };
            for (let a = 0; a < live.length; a++) for (let b = a + 1; b < live.length; b++) {
              const A = live[a], B = live[b];
              if (A.referent && B.referent) pairs['two-referents'].push([A, B]); else if (A.referent || B.referent) pairs['referent+non'].push([A, B]);
              else if (A.prevThing !== B.prevThing) pairs['previous+new'].push([A, B]);
              else if (A.prevThing) pairs[A.at === B.at ? 'two-previous-equal-at' : 'two-previous-different-at'].push([A, B]);
              else pairs[A.candidate === B.candidate ? 'two-new-equal-candidate' : 'two-new-different-candidate'].push([A, B]);
            }
            const avail = Object.keys(pairs).filter((b) => pairs[b].length && (b !== 'two-referents' || rng.bool(0.25)));
            const extra = merges.length ? ['chain', 'same-thing-twice'] : []; if (rng.bool(R ? 0.08 : 0.04)) extra.push('bad-reference');
            const all = [...avail, ...extra.filter(() => rng.bool(0.3))]; if (!all.length) break;
            // the rarest branch first, so that every branch is drawn
            const br = all.sort((x, y) => branchCount[x] - branchCount[y])[0]; if (R) branchCount[br]++; stats.branches[br]++; drawnBranches.push(br);
            if (br === 'chain') { const [x, y] = merges.at(-1); const third = live.find((t) => !t.referent || !live.some((u) => u.referent && (u.ref === x || u.ref === y))); if (!third) continue; merges.push(rng.bool(0.5) ? [x, third.ref] : [third.ref, y]); continue; }
            if (br === 'same-thing-twice') { merges.push(merges.at(-1).slice().reverse()); continue; }
            // R (Task J; R-S39 as revised 2026-12-14, W-CS6-Δ105): half the time, two references by key that name no thing
            // of the act, in a drawn order (the earlier key in key order keys the refusal)
            if (br === 'bad-reference' && R && rng.bool(0.5)) { const two = [{ key: 'th:zz:no-such-thing' }, { key: 'th:zz:no-such-other' }]; merges.push(rng.bool(0.5) ? two : two.reverse()); continue; }
            if (br === 'bad-reference') { merges.push([rng.bool(0.5) ? { key: 'th:zz:no-such-thing' } : { report: 'f'.repeat(64), id: 't1' }, rng.pick(live).ref]); continue; }
            const [A, B] = rng.pick(pairs[br]); const pair = rng.bool(0.5) ? [A.ref, B.ref] : [B.ref, A.ref]; merges.push(pair);
            if (!A.referent || !B.referent) mergedAway.set(rng.bool(0.5) ? A.key : B.key, true);
          }
        }
        if (merges.length) dec.merges = merges;
        // splits: proper subsets of a thing's attributes; a merge's survivor split so that the new thing's candidate key is
        // the key of the thing merged away (R-S39, M3 review); invalid ones now and then
        const splits = [];
        if (rng.bool(0.4)) {
          const nS = rng.int(1, 2);
          for (let j = 0; j < nS; j++) {
            let cand = null;
            if (merges.length && rng.bool(0.6)) { // the survivor of a merge, moving the loser's candidate key
              for (const [x, y] of merges) {
                const X = pre.find((t) => JSON.stringify(t.ref) === JSON.stringify(x)), Y = pre.find((t) => JSON.stringify(t.ref) === JSON.stringify(y)); if (!X || !Y) continue;
                const attrs = [...X.attrs, ...Y.attrs].filter((a) => !a.carried).map((a) => a.key);
                for (const [S_, L_] of [[X, Y], [Y, X]]) { const e = L_.key.startsWith('th:') ? L_.key.slice(3).replace(/#\d+$/, '') : null; if (e && attrs.includes(e) && attrs.length >= 2) cand = { thing: S_.ref, attributes: [e, ...rng.sample(attrs.filter((k) => k !== e && k > e), rng.int(0, 1))], survivorOrLoser: true }; }
                if (cand) break;
              }
            }
            if (!cand) { const t = rng.pick(pre.filter((x) => x.ref && x.attrs.length >= 2)); if (!t) break; const ks = t.attrs.map((a) => a.key); cand = { thing: t.ref, attributes: rng.sample(ks, rng.int(1, ks.length - 1)) }; if (t.attrs.some((a) => a.carried)) stats.splits.ofCarried++; }
            if (rng.bool(0.08)) { const t = pre.find((x) => JSON.stringify(x.ref) === JSON.stringify(cand.thing)); if (t) cand = { thing: cand.thing, attributes: t.attrs.map((a) => a.key) }; stats.splits.invalid++; } else stats.splits.valid++;
            if (merges.length) stats.splits.inMergeAct++;
            splits.push({ thing: cand.thing, attributes: cand.attributes });
          }
        }
        if (splits.length) dec.splits = splits;
        // confirmations: each thing classed as information content (sometimes left out), some others; `by` and `at`
        // drawn apart from the act's; duplicates with later and equal `at`; for a merge with a survivor classed as
        // information content, sometimes only an entry naming the thing merged away (W-CS6-Δ60)
        const conf = [];
        for (const t of pre) {
          if (!t.ref) continue;
          if (t.ice ? rng.bool(0.93) : rng.bool(0.15)) {
            const e = { thing: t.ref, by: rng.pick(CONF_NAMES), at: drawAt(rng) }; conf.push(e);
            if (rng.bool(0.15)) { conf.push({ thing: t.ref, by: rng.pick(CONF_NAMES), at: rng.bool(0.5) ? e.at : drawAt(rng) }); stats.confirmations.duplicates++; }
          }
        }
        for (const [x, y] of merges) if (rng.bool(0.3)) { const ix = conf.findIndex((e) => JSON.stringify(e.thing) === JSON.stringify(x)); if (ix >= 0) { conf.splice(ix, 1); stats.confirmations.mergedOnly++; } if (!conf.some((e) => JSON.stringify(e.thing) === JSON.stringify(y))) conf.push({ thing: y, by: rng.pick(CONF_NAMES), at: drawAt(rng) }); }
        // an entry given in an earlier act (the earlier SDD's things) and again here: no effect where not written
        if (st.cur && rng.bool(0.3)) for (const t of rng.sample(st.cur.obj.things.filter((x) => T.isIce(x.class)), 2)) if (pre.some((x) => x.key === t.key && x.prevThing)) { conf.push({ thing: { key: t.key }, by: rng.pick(CONF_NAMES), at: drawAt(rng) }); stats.confirmations.earlierAct++; }
        stats.confirmations.entries += conf.length;
        dec.confirmations = rng.shuffle(conf);
        if (dec.confirmations.length && rng.bool(0.04)) { const ix = rng.int(0, dec.confirmations.length - 1), mf = rng.pick(MALFORMED)(dec.confirmations[ix]); if ('whole' in mf) dec.confirmations = mf.whole; else dec.confirmations[ix] = mf.entry; stats.confirmations.malformed++; }
        if (m6) {
          // R-S43: merges as {pair, by, at} and splits with by and at, now and then
          // R (Task J): every merge and split carries its own by and at (in the default-time set, each with probability 1/2)
          const attMerge = (pr) => (R ? ownAtt() : rng6.bool(0.4)) ? (stats.attributions.merges++, S9 && S9.ownAttributions++, { pair: pr, by: rng6.pick([...ACT_NAMES, ...CONF_NAMES]), at: (R ? drawOwnAt : drawAt)(rng6) }) : (S9 && S9.fallbackAttributions++, pr);
          const attSplit = (sp) => { if (R ? ownAtt() : rng6.bool(0.4)) { sp.by = rng6.pick([...ACT_NAMES, ...CONF_NAMES]); sp.at = (R ? drawOwnAt : drawAt)(rng6); stats.attributions.splits++; if (S9) S9.ownAttributions++; } else if (S9) S9.fallbackAttributions++; };
          if (dec.merges) dec.merges = dec.merges.map(attMerge);
          if (dec.splits) for (const sp of dec.splits) attSplit(sp);
          // F3 (R-S39): a merge, a split or a confirmation naming the referent thing of a type this act rejects, as {key} or
          // as the {report, id} the type's reply gives as its referent
          const rejTypes = decisions.filter((d) => d.decision === 'reject' && st.sk.slots.find((x) => x.key === d.key)?.kind === 'type').map((d) => d.key);
          if (rejTypes.length && rng6.bool(0.2)) {
            const K = rng6.pick(rejTypes), refs = [{ key: K }];
            for (const x of inc) { const mm = x.obj.mappings.find((y) => y.key === K); if (mm && (x.obj.things || []).some((t) => t.id === mm.referent)) refs.push({ report: sha(rd(x.path)), id: mm.referent }); }
            const ref = rng6.pick(refs), live = pre.filter((x) => x.ref && x.key !== K), form = rng6.pick(['merge', 'split', 'confirmation']);
            if (form === 'merge' && live.length) { const pr = rng6.bool(0.5) ? [ref, rng6.pick(live).ref] : [rng6.pick(live).ref, ref]; (dec.merges ||= []).push(R ? attMerge(pr) : pr); stats.f3.merge++; }
            else if (form === 'split') { const ats = st.sk.slots.filter((x) => x.kind === 'attribute').map((x) => x.key); if (ats.length) { const sp = { thing: ref, attributes: rng6.sample(ats, 1) }; if (R) attSplit(sp); (dec.splits ||= []).push(sp); stats.f3.split++; } }
            else { if (!Array.isArray(dec.confirmations)) dec.confirmations = []; dec.confirmations.push({ thing: ref, by: rng6.pick(CONF_NAMES), at: drawAt(rng6) }); stats.f3.confirmation++; }
            if (ref.key === undefined) stats.f3.reportForm++;
          }
          // R-S43: a malformed attribution, now and then (E-USAGE with R-S43's detail)
          if (rng6.bool(0.05)) {
            const faults = [];
            const ds = dec.decisions; if (ds.length) faults.push(() => { const d = rng6.pick(ds); d.by = 'X'; delete d.at; }, () => { const d = rng6.pick(ds); d.by = ''; d.at = drawAt(rng6); }, () => { const d = rng6.pick(ds); d.by = 'X'; d.at = '2026-12-13'; }, () => { rng6.pick(ds).report = 'f'.repeat(64); });
            if (dec.merges?.length) faults.push(() => { const j = rng6.int(0, dec.merges.length - 1), m = dec.merges[j], pr = T.pairOf(m); dec.merges[j] = { pair: pr, by: 'X', at: drawAt(rng6), note: 'x' }; }, () => { const j = rng6.int(0, dec.merges.length - 1); dec.merges[j] = { pair: T.pairOf(dec.merges[j]), at: drawAt(rng6) }; }, () => { const j = rng6.int(0, dec.merges.length - 1); dec.merges[j] = { pair: T.pairOf(dec.merges[j]), by: '', at: drawAt(rng6) }; }, () => { const j = rng6.int(0, dec.merges.length - 1); dec.merges[j] = { pair: T.pairOf(dec.merges[j]), by: 'X', at: '2026-12-13T10:00:00+00:00' }; });
            if (dec.splits?.length) faults.push(() => { const sp = rng6.pick(dec.splits); delete sp.by; sp.at = drawAt(rng6); }, () => { const sp = rng6.pick(dec.splits); sp.by = ''; sp.at = drawAt(rng6); }, () => { const sp = rng6.pick(dec.splits); sp.by = 'X'; sp.at = 'yesterday'; });
            rng6.pick(faults)(); stats.attributions.malformed++;
          }
        }
        // V-S5's binding variants (R-S18): the previous SDD substituted, dropped, changed; --known left out or wrong
        let args_prev = prev, args_known = known;
        if (variant) {
          stats.variants[variant] = (stats.variants[variant] || 0) + 1;
          if (variant === 'drop-previous') { args_prev = null; args_known = null; }
          else if (variant === 'substitute') { const o = st.sdds.filter((x) => x.sha !== bound?.sha); if (!o.length) return; args_prev = rng.pick(o); args_known = null; }
          else if (variant === 'no-known') args_known = null;
          else if (variant === 'wrong-known') { const o = st.sdds.filter((x) => x.sha !== bound?.sha); if (!o.length) return; args_known = rng.pick(o); }
          else if (variant === 'changed-class' && prev) {
            const o = JSON.parse(JSON.stringify(prev.obj)); const t = rng.pick(o.things); if (!t) return;
            t.class = rng.pick(NON_ICE_CLASSES.filter((x) => x !== t.class)); t.confirmation = null; for (const mm of o.mappings) if (mm.kind === 'type' && mm.key === t.key) mm.referentClass = t.class;
            const p2 = fp('prev-changed.jsonld'); wr(p2, canon(o)); args_prev = { path: p2, obj: o, sha: sha(rd(p2)) }; args_known = bound ?? prev;
          }
        }
        if (args_known) stats.known.withKnown++;
        const DF = fp('decisions.json'); wr(DF, JSON.stringify(dec)); const O = fp('sdd.jsonld');
        const args = ['accept', st.K, st.I, DF, ...inc.flatMap((x) => ['--checked', x.path, x.paste]), ...(args_prev ? ['--previous', args_prev.path] : []), ...(args_known ? ['--known', args_known.path] : []), '--out', O];
        if (dflt) await nextSecond();
        const r = await run(args); const info = { command: r.argv, output: brief(r), input: c.dir };
        const model = modelOf(inc, dec, args_prev, args_known, r.window);
        const judged = judgeAct(c, c5, r, O, model, dec, args_prev, info, !variant, inc);
        stats.acts++;
        if (S9) {
          S9.acts++; if (judged.written) S9.written++; else S9.refused++;
          // merges with two references by key that resolve to no thing written before merges (W-CS6-Δ105's shape), and
          // the shape Q-M8-1 leaves open (the model flags it)
          const preKeys = new Set(pre.filter((x) => x.ref).map((x) => x.key));
          for (const m of dec.merges || []) { const pr = T.pairOf(m); if (Array.isArray(pr) && pr.length === 2 && pr.every((x) => x && typeof x.key === 'string' && !preKeys.has(x.key)) && pr[0].key !== pr[1].key) S9.mergesTwoUnresolvedKeys++; }
          if (model.ambiguous.some((a) => /Q-M8-1/.test(a))) S9.mergesQM81++;
          if (judged.written) for (const b of drawnBranches) { const rule = { 'referent+non': 'rule (1) referent', 'previous+new': 'rule (2) previous over new', 'two-previous-different-at': 'rule (3) different at', 'two-previous-equal-at': 'rule (3) equal at', 'two-new-different-candidate': 'rule (4) new', 'two-new-equal-candidate': 'rule (4) new' }[b]; if (rule) S9.survivors[rule]++; }
          if (judged.written) judgeTimes(c, r, O, dec, [args_prev, args_known], info);
        }
        if (judged.written) {
          const o = rj(O); st.cur = { path: O, obj: o, sha: sha(rd(O)) }; st.sdds.push(st.cur); stats.written++;
          // the survivor is the same for either order: the same act with every pair reversed
          if (merges.length && model.ambiguous.length === 0) {
            const dec2 = { ...dec, merges: dec.merges.map((p) => (Array.isArray(p) ? p.slice().reverse() : { ...p, pair: p.pair.slice().reverse() })) }; const DF2 = fp('decisions-swapped.json'); wr(DF2, JSON.stringify(dec2)); const O2 = fp('sdd-swapped.jsonld');
            const r2 = await run([...args.slice(0, 3), DF2, ...args.slice(4, -2), '--out', O2]); stats.swapChecks++;
            const mask = (b) => { const x = JSON.parse(b); for (const t of [...x.things, ...x.mappings]) if (t.acceptance && AT_RE.test(t.acceptance.at) && Date.parse(t.acceptance.at) >= r.window[0] - 5000) t.acceptance.at = 'ACT'; return canon(x); };
            P.check(c, 'R-S39: the survivor is the same for either order (the act with every merge pair reversed writes the same SDD)', r2.code === 0 && existsSync(O2) && mask(readFileSync(O2, 'utf8')) === mask(readFileSync(O, 'utf8')) ? true : `reversed: exit ${r2.code} ${r2.stderr.slice(0, 200)}`, { command: r2.argv });
          }
        }
      };
      // Task J (V-S9 as amended 2026-12-14): the act's own time in the SDD as written. An acceptance is taken from the act
      // when it is neither an attribution of the act's own (an entry's, a merge's or a split's by and at) nor an acceptance
      // that the previous or known SDD holds (a carried record). Outside the default-time set there is none, so no byte
      // depends on the time of the act; in it, each has the fixed form, the act's by, a time within the command's run (UTC,
      // to the second: the run's start and exit truncated to the second, no slack), and all of them one `at`.
      function judgeTimes(c, r, O, dec, prevs, info) {
        const o = rj(O), k = (a) => `${a.by}\u0000${a.at}`;
        const own = (e) => e && typeof e === 'object' && !Array.isArray(e) && typeof e.by === 'string' && typeof e.at === 'string';
        const ownSet = new Set([...(dec.decisions || []), ...(dec.merges || []), ...(dec.splits || [])].filter(own).map(k));
        const before = new Set(prevs.filter(Boolean).flatMap((p) => [...p.obj.mappings, ...p.obj.retired, ...p.obj.things, ...p.obj.retiredThings]).map((x) => x.acceptance).filter(Boolean).map(k));
        const fromAct = [...o.mappings, ...o.retired, ...o.things, ...o.retiredThings].filter((x) => x.acceptance && !ownSet.has(k(x.acceptance)) && !before.has(k(x.acceptance)));
        if (!dflt) { P.check(c, 'V-S9 (2026-12-14, reproducible from the seed alone): every accepted entry, merge and split carries its own by and at, and no acceptance written takes the act\'s time (R-S43)', fromAct.length ? `taken from the act: ${fromAct.slice(0, 3).map((x) => `${x.key} ${JSON.stringify(x.acceptance)}`).join(' | ')}` : true, info); return; }
        if (!fromAct.length) return;
        S9.actsWithFallback++; S9.acceptancesFromAct += fromAct.length;
        const s0 = Math.floor(r.runWindow[0] / 1000), s1 = Math.floor(r.runWindow[1] / 1000);
        const bad = fromAct.filter((x) => { const a = x.acceptance; if (!AT_RE.test(a.at) || a.by !== dec.by) return true; const t = Math.floor(Date.parse(a.at) / 1000); return t < s0 || t > s1; });
        P.check(c, 'V-S9 default time: each acceptance.at taken from the act has the fixed form, the act\'s by, and lies within the command\'s run, from its start to its exit (UTC, to the second)', bad.length ? `${bad.slice(0, 3).map((x) => `${x.key} ${JSON.stringify(x.acceptance)}`).join(' | ')}; run ${new Date(s0 * 1000).toISOString()} – ${new Date(s1 * 1000).toISOString()}` : true, info);
        const ats = [...new Set(fromAct.map((x) => x.acceptance.at))];
        P.check(c, 'V-S9 default time: every attribution that falls back to the act in one act has the same at', ats.length === 1 ? true : `several: ${ats.slice(0, 4).join(', ')}`, info);
      }
      // judge one act: the model, then V-S9's clauses stated on the SDD itself
      function judgeAct(c, c5, r, O, model, dec, prev, info, record, inc = []) {
        const e = stderrCode(r);
        for (const a of model.readings || []) stats.readings[a] = (stats.readings[a] || 0) + 1;
        for (const a of model.ambiguous) { const k = a.replace(/[^ ]*[:/][^ ]*/g, '…'); stats.ambiguous[k] = (stats.ambiguous[k] || 0) + 1; }
        if (model.refusal && model.ambiguous.length) { if (r.code !== 0) { P.check(c, 'a refused act writes nothing (R-S23)', !existsSync(O) && r.stdout.length === 0 ? true : 'written', info); return { written: false }; } }
        else if (model.refusal) {
          const w = model.refusal; stats.refusals[w.code] = (stats.refusals[w.code] || 0) + 1;
          const PX = ['E-ACC-MISMATCH', 'E-USAGE'].includes(w.code) ? P5 : P, cx = PX === P5 ? c5 : c;
          if (!model.ambiguous.length) {
            PX.check(cx, '(model) C-S6 refuses exactly when the judge model refuses, with its code and exit (R-S18 order)', r.code === w.exit && e?.code === w.code ? true : `want ${w.code} (exit ${w.exit}, key ${JSON.stringify(w.key)}); got exit ${r.code} ${r.stderr.slice(0, 300)}`, info);
            if (w.key !== undefined && e?.code === w.code) PX.check(cx, '(model) the refusal names the first failing key in key order (R-S18, R-S39)', e.key === w.key ? true : `key ${JSON.stringify(e.key)}, want ${JSON.stringify(w.key)}`, info);
            // the message each refusal's rule fixes: R-S39's and R-S43's details, R-S18's per-key messages (2026-12-13: the
            // retired thing), R-S39's for a reference to a rejected type's referent (F3), R-S35's range messages
            const MSG = { attribution: [P5, c5, '(v1.0) a malformed attribution is refused E-USAGE with R-S43\'s detail for the first fault (decisions, then merges, then splits, then confirmations)'], confirmation: [P5, c5, '(v1.0) a malformed confirmations entry is refused with the detail of R-S39 for the first faulty entry'],
              retired: [P5, c5, 'each later act that names a known thing an earlier act retired is refused E-ACC-MISMATCH with R-S18\'s retired message'], 'per-key': [P5, c5, '(v1.0) a later act naming a known thing changed in --previous is refused E-ACC-MISMATCH with R-S18\'s per-key message'],
              F3: [P, c, 'every merge or split that names the referent of a type rejected in the act is refused E-ACC-THING-ACT with the type\'s key (R-S39), and R-S39\'s message'] };
            if (w.message !== undefined && e?.code === w.code) { const [PM, cm, name] = MSG[w.why] ?? [P5, c5, '(v1.0) every E-ACC-RANGE message names the side and the type or thing R-S35 gives']; PM.check(cm, name, e.message === w.message && (w.why !== 'F3' || e.key === w.key) ? true : `message ${JSON.stringify(e.message)} (key ${JSON.stringify(e.key)}), want ${JSON.stringify(w.message)}`, info); }
          }
          P.check(c, 'a refused act writes nothing (R-S23)', !existsSync(O) && r.stdout.length === 0 ? true : 'written', info);
          return { written: false };
        }
        if (r.code !== 0 || !existsSync(O)) {
          if (!model.ambiguous.length) P.check(c, '(model) C-S6 refuses exactly when the judge model refuses, with its code and exit (R-S18 order)', `the model writes an SDD; got exit ${r.code} ${r.stderr.slice(0, 300)}`, info);
          return { written: false };
        }
        const o = rj(O);
        // ---- clauses on the SDD itself (no model)
        const probs = T.sddProblems(o, { mergedNamesThing: false }).filter((x) => !/key form/.test(x));
        P5.check(c5, '(v1.0) every SDD written passes R-S35\'s v1.0 checks and the static rules of a version-4 SDD (R-S24, R-S36 to R-S39, R-S42)', probs.length ? probs.slice(0, 3).join(' | ') : true, info);
        if (prev) { const h = T.historyProblems(prev.obj, o, st.sk); P.check(c, 'R-S17, R-S40: the previous SDD\'s retired and retiredThings are kept byte-identical except a key that is a slot (a type slot) again', h.length ? h.slice(0, 3).join(' | ') : true, info); }
        const typeKeys = new Set(st.sk.slots.filter((s) => s.kind === 'type').map((s) => s.key));
        const inWin = (a) => a && AT_RE.test(a.at) && Date.parse(a.at) >= r.window[0] - 5000 && Date.parse(a.at) <= r.window[1] + 5000 && a.by === dec.by;
        // R-S43: the act's attributions: its own (the decisions' by, a time in its window), each decisions entry's, each
        // merge's and each split's
        const own = (e) => e && typeof e === 'object' && !Array.isArray(e) && typeof e.by === 'string' && typeof e.at === 'string';
        const atts = [...(dec.decisions || []), ...(dec.merges || []), ...(dec.splits || [])].filter(own).map((e) => ({ by: e.by, at: e.at }));
        const isActAtt = (a) => a && (inWin(a) || atts.some((x) => x.by === a.by && x.at === a.at));
        // a thing taking this act's acceptance: one of the act's attributions, and not its previous record unchanged (an act
        // a second after another by the same person would otherwise be confused with it)
        const prevT = new Map((prev?.obj.things || []).map((t) => [t.key, canon(t)]));
        const actAcc = (t) => isActAtt(t.acceptance) && prevT.get(t.key) !== canon(t);
        const keyBad = [];
        const retiredEver = new Set(prev ? [...(retiredLine.get(prev.path) || []), ...(prev.obj.retiredThings || []).map((t) => t.key)] : []);
        for (const t of o.things) {
          if (!firstWritten.has(t.key)) {
            firstWritten.set(t.key, t.evidence);
            // a split of the act that first writes the thing may move its first evidence key away (R-S39 keeps the key when
            // the evidence moves); the keys moved to things split from it in this act count as its evidence here
            const fits = (evs) => evs.some((ev) => t.key === 'th:' + ev || new RegExp('^' + ('th:' + ev).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '#([2-9]|[1-9][0-9]+)$').test(t.key));
            const moved = o.things.filter((x) => x.splitFrom === t.key && actAcc(x)).flatMap((x) => x.evidence);
            const ok = typeKeys.has(t.key) || fits(t.evidence) || fits(moved);
            if (ok && !typeKeys.has(t.key) && !fits(t.evidence)) stats.keyFromMovedEvidence++;
            if (!ok) keyBad.push(`${t.key} (evidence ${JSON.stringify(t.evidence)})`);
          }
          if (retiredEver.has(t.key) && !typeKeys.has(t.key)) keyBad.push(`${t.key} was retired and keys a thing again`);
        }
        P.check(c, 'every thing key is, when first written, a type key or th: + one of its evidence keys with at most one #n suffix, and a retired key is never assigned again (R-S39, R-S40)', keyBad.length ? keyBad.slice(0, 3).join(' | ') : true, info);
        // ---- 2026-12-13 (the registrar's review of `eb3de95`), V-S9's added text, judged on the SDD written
        { const tk = new Set(o.things.map((t) => t.key)), both = o.retiredThings.filter((t) => tk.has(t.key)).map((t) => t.key);
          P.check(c, '`things` and `retiredThings` are disjoint in every SDD written (R-S40; V-S9)', both.length ? `in both: ${both.join(', ')}` : true, info);
          const rk = new Set(o.retiredThings.map((t) => t.key)), dang = o.retiredThings.filter((t) => t.mergedInto !== null && !tk.has(t.mergedInto) && !rk.has(t.mergedInto)).map((t) => `${t.key} → ${t.mergedInto}`);
          P.check(c, 'every `mergedInto` names a key of the `things` or the `retiredThings` of the same SDD (R-S39, R-S40, merge history resolves)', dang.length ? dang.join(', ') : true, info);
          // a known thing named again by a mapping accepted in the act is in `things` with its key (R-S40, *named again*):
          // a type whose reply referent is its own key, or an attribute whose reply `about` names a known thing (one merged
          // away in this act is in retiredThings with `mergedInto` its survivor)
          const named = [];
          for (const d of dec.decisions || []) {
            if (!d || d.decision !== 'accept' || !o.mappings.some((m) => m.key === d.key && isActAtt(m.acceptance))) continue;
            const x = typeof d.report === 'string' ? inc.find((y) => sha(rd(y.path)) === d.report) : [...inc].sort((p_, q_) => q_.rep.round - p_.rep.round).find((y) => y.obj.mappings.some((mm) => mm.key === d.key));
            const mm = x?.obj.mappings.find((y) => y.key === d.key); if (!mm) continue; const ids = new Set((x.obj.things || []).map((t) => t.id));
            const k = mm.referent === d.key ? d.key : typeof mm.about === 'string' && mm.about !== 'record' && !ids.has(mm.about) ? mm.about : null;
            if (k && (prev?.obj.things || []).some((t) => t.key === k)) named.push(k);
          }
          const nb = [...new Set(named)].filter((k) => !tk.has(k) && !o.retiredThings.some((t) => t.key === k && t.mergedInto !== null));
          if (named.length) { stats.namedAgain = (stats.namedAgain || 0) + 1; P.check(c, 'a known thing named again by a mapping accepted in the act is in `things` with its key (R-S40, named again; F1)', nb.length ? `not in things: ${nb.join(', ')}` : true, info); }
          // F4: a key holds as assigned before splits: the thing a split of this act is applied to keeps its key (W-CS6-Δ32)
          const orig = [...new Set(o.things.filter((t) => t.splitFrom && actAcc(t) && !(prev?.obj.things || []).some((p_) => p_.key === t.key)).map((t) => t.splitFrom))];
          if (orig.length) P.check(c, 'every key holds as assigned before splits: the thing a split is applied to keeps its key (R-S39, F4; W-CS6-Δ32)', orig.filter((k) => !tk.has(k)).length ? `split from ${orig.filter((k) => !tk.has(k)).join(', ')}, not in things` : true, info);
        }
        // R-S43, model-free: every mapping accepted in this act has its entry's by and at, or the act's when it has none
        { const bad = [];
          for (const d of dec.decisions || []) { if (!d || d.decision !== 'accept') continue; const m = o.mappings.find((x) => x.key === d.key); if (!m) continue;
            const want = own(d) ? { decision: 'accepted', by: d.by, at: d.at } : null;
            if (want ? canon(m.acceptance) !== canon(want) : !(inWin(m.acceptance) && m.acceptance.decision === 'accepted')) bad.push(`${d.key}: ${JSON.stringify(m.acceptance)}, want ${want ? JSON.stringify(want) : 'the act\'s'}`); }
          if ((dec.decisions || []).some((d) => d?.decision === 'accept')) P5.check(c5, '(v1.0) every mapping accepted has its entry\'s attribution, or the act\'s when the entry has none (R-S43)', bad.length ? bad.slice(0, 3).join(' | ') : true, info); }
        // V-S6 (2026-12-13): every acceptance of a mapping or a thing is {decision, by, at} with a non-empty by and an at of
        // the fixed form, whether the act's or an entry's, a merge's or a split's (R-S43); no other date or time
        { const bad = [];
          for (const x of [...o.mappings, ...o.retired, ...o.things, ...o.retiredThings]) { const a = x.acceptance; if (!(a && Object.keys(a).sort().join(',') === 'at,by,decision' && a.decision === 'accepted' && typeof a.by === 'string' && a.by.length > 0 && AT_RE.test(a.at))) bad.push(`${x.key} ${JSON.stringify(a)}`); }
          P6.check(c6, '(v1.0) every acceptance of a mapping or a thing is {decision, by, at} with a non-empty by and an at of the fixed form (R-S43)', bad.length ? bad.slice(0, 3).join(' | ') : true, info);
          const dates = []; const walk = (v, k) => { if (typeof v === 'string') { if (!DATE_EXEMPT.has(k) && DATE_RE.test(v)) dates.push(`${k}=${v}`); } else if (Array.isArray(v)) v.forEach((y) => walk(y, k)); else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) walk(vv, kk); };
          walk(o, ''); P6.check(c6, 'no ISO-8601 date/time value except acceptance.at, confirmation.at and copied text (R-S9; R-S43: the attributions of merges and splits only as the acceptance of the things they bear on)', dates.length ? dates.slice(0, 3).join(' | ') : true, info); }
        { // a thing this act retires by a merge names a survivor that may itself be dropped, no mapping naming it (R-S39):
          // the spec allows it, so it is counted (M5 notes), not judged
          const before = new Set((prev?.obj.retiredThings || []).map((t) => t.key)), tk = new Set(o.things.map((t) => t.key)), rk = new Set(o.retiredThings.map((t) => t.key));
          stats.mergedIntoDangling += o.retiredThings.filter((t) => !before.has(t.key) && t.mergedInto !== null && !tk.has(t.mergedInto) && !rk.has(t.mergedInto)).length;
        }
        retiredLine.set(O, new Set([...retiredEver, ...o.retiredThings.map((t) => t.key)]));
        if (prev) { // a thing not accepted in this act is carried byte-identical
          const pt = new Map(prev.obj.things.map((t) => [t.key, t])); const bad = [];
          for (const t of o.things) if (!actAcc(t) && canon(t) !== canon(pt.get(t.key) ?? null)) bad.push(t.key);
          P.check(c, 'a carried thing is byte-identical to its previous record (R-S40)', bad.length ? bad.join(', ') : true, info);
          for (const t of prev.obj.things) if (!o.things.some((x) => x.key === t.key) && !o.retiredThings.some((x) => x.key === t.key)) reopened.set(t.key, [...t.evidence].sort(jsOrder)[0]);
          for (const [k, ev] of reopened) { const t = o.things.find((x) => x.key === k); if (t && actAcc(t) && [...t.evidence].sort(jsOrder)[0] === ev) { stats.reopenedReturned++; reopened.delete(k); } }
        }
        { // confirmations: every thing this act accepts and classes as information content has an entry's by and at
          const entries = Array.isArray(dec.confirmations) ? dec.confirmations : []; const bad = [];
          for (const t of o.things) if (actAcc(t) && T.isIce(t.class) && !(t.confirmation && entries.some((x) => x.by === t.confirmation.by && x.at === t.confirmation.at))) bad.push(`${t.key} ${JSON.stringify(t.confirmation)}`);
          P5.check(c5, '(v1.0) every confirmation written is the by and at of a decisions entry, never the act\'s own unless an entry\'s are the same (R-S38)', bad.length ? bad.slice(0, 3).join(' | ') : true, info);
        }
        for (const sp of dec.splits || []) for (const t of o.things.filter((x) => x.splitFrom && actAcc(x))) {
          if (JSON.stringify(t.evidence) === JSON.stringify([...(sp.attributes || [])].sort(jsOrder))) { const base = 'th:' + t.evidence[0]; if (t.key === base && (dec.merges || []).length) stats.splits.takesMergedNewKey++; if (t.key.startsWith(base + '#') && o.retiredThings.some((x) => x.key === base && x.mergedInto)) stats.splits.takesMergedPreviousKeyWithSuffix++; }
        }
        if (model.ambiguous.length) return { written: true };
        // ---- the model
        const diffs = [];
        // R-S43: a thing written with this act's acceptance has the latest attribution that bears on it (judged in its own
        // clause; the model's comparison then reads the model's acceptance)
        const accBad = [];
        const mask = (t) => { if (!model.actThings.has(t.key)) return t; const mt = model.things.find((x) => x.key === t.key); if (!mt) return t;
          const ok = mt.acceptance.at === 'ACT' ? inWin(t.acceptance) && t.acceptance.by === mt.acceptance.by : canon(t.acceptance) === canon(mt.acceptance);
          if (!ok) accBad.push(`thing ${t.key}: acceptance ${JSON.stringify(t.acceptance)}, want ${mt.acceptance.at === 'ACT' ? `the act's (${JSON.stringify(mt.acceptance.by)})` : JSON.stringify(mt.acceptance)}`);
          return { ...t, acceptance: mt.acceptance }; };
        const gotThings = o.things.map(mask);
        if (model.actThings.size) P5.check(c5, '(v1.0) every thing written with the act\'s acceptance has the latest attribution that bears on it (R-S43; of equal times the last: mappings in key order, then merges, then splits)', accBad.length ? accBad.slice(0, 3).join(' | ') : true, info);
        if (canon(gotThings) !== canon(model.things)) {
          const gk = gotThings.map((t) => t.key).join(', '), wk = model.things.map((t) => t.key).join(', ');
          if (gk !== wk) diffs.push(`thing keys [${gk}] ≠ model [${wk}]`);
          else for (let q = 0; q < gotThings.length; q++) if (canon(gotThings[q]) !== canon(model.things[q])) { const a = gotThings[q], b = model.things[q]; diffs.push(`thing ${a.key}: ${Object.keys(b).filter((f) => JSON.stringify(a[f]) !== JSON.stringify(b[f])).map((f) => `${f} ${JSON.stringify(a[f])} ≠ ${JSON.stringify(b[f])}`).join('; ')}`); }
        }
        if (canon(o.retiredThings) !== canon(model.retiredThings)) diffs.push(`retiredThings [${o.retiredThings.map((t) => t.key)}] ≠ model [${model.retiredThings.map((t) => t.key)}]${o.retiredThings.length === model.retiredThings.length ? ' (records differ)' : ''}`);
        if (JSON.stringify(o.mappings.map((m) => m.key).sort(jsOrder)) !== JSON.stringify([...model.mappingKeys].sort(jsOrder))) diffs.push(`mapping keys differ: got ${o.mappings.length}, model ${model.mappingKeys.length}`);
        if (JSON.stringify(o.open) !== JSON.stringify(model.open)) diffs.push(`open ${JSON.stringify(o.open).slice(0, 200)} ≠ model ${JSON.stringify(model.open).slice(0, 200)}`);
        if (canon(o.retired) !== canon(model.retired)) diffs.push('retired differs from the model');
        for (const m of o.mappings) {
          if (model.carriedKeys.has(m.key)) { if (canon(m) !== canon(model.carriedRecords.get(m.key))) diffs.push(`carried ${m.key} not byte-identical`); continue; }
          const a = model.attrs.get(m.key); if (a && JSON.stringify([m.about, m.role, m.relation]) !== JSON.stringify([a.about, a.role, a.relation])) diffs.push(`${m.key}: about/role/relation ${JSON.stringify([m.about, m.role, m.relation])} ≠ model ${JSON.stringify([a.about, a.role, a.relation])}`);
          const cv = model.acceptedCover.get(m.key);
          if (cv) { const ma = cv.acceptance; if (ma && (ma.at === 'ACT' ? !inWin(m.acceptance) : canon(m.acceptance) !== canon(ma))) diffs.push(`${m.key}: acceptance ${JSON.stringify(m.acceptance)} is not the model's ${JSON.stringify(ma)}`); const pv = { round: cv.r.rep.round, batch: cv.r.rep.batch, promptSha256: cv.r.rep.promptSha256, proposalSha256: cv.r.rep.proposalSha256, checkReportSha256: cv.r.sha }; if (canon(m.provenance) !== canon(pv)) diffs.push(`${m.key}: provenance not its covering report's`); }
        }
        P.check(c, '(model) the SDD written is the judge model\'s: things (keys, survivors, splits, confirmations, carried records), retiredThings, mappings, about/role/relation, open and retired (R-S17, R-S38 to R-S40, R-S42)', diffs.length ? diffs.slice(0, 4).join(' | ') : true, info);
        return { written: true };
      };
      // ---- C-S7: an edited schema, or an earlier one restored
      const doRerun = async (restore = false) => {
        if (!st.cur) return doPrompt();
        let nb, nmodel = model, ncontract = contract, what;
        if (restore) { const h = history.filter((x) => (nsc ? x.contract !== contract : x.model !== model)); if (!h.length) return; const x = rng.pick(h); nmodel = x.model; ncontract = x.contract; what = 'restore'; stats.restorations++; }
        else if (nsc) { let e, adm = false; for (let t = 0; t < 4 && !adm; t++) { e = rerunEdit(contract, rng.fork('edit' + fileNo + '/' + t)); adm = nscAdmitted(nscAssess(nscSerialize(e.contract, 'pretty'))); } if (!adm) return; ncontract = e.contract; what = e.what; }
        else { const e = editModel(model, rng.fork('edit' + fileNo)); nmodel = e.model; what = e.log.join('; '); }
        nb = nsc ? nscSerialize(ncontract, 'pretty') : toBytes(render(nmodel));
        const S = fp(nsc ? 'contract.json' : 'schema.json'); wr(S, nb); const D = fp('rerun');
        const r = await run(['rerun', S, st.cur.path, '--out-dir', D]); stats.reruns++;
        if (r.code) { P.check(c, 'harness: rerun succeeds', r.stderr.slice(0, 300), { command: r.argv, what }); return; }
        const inv = rj(join(D, 'inventory.jsonld')), plan = rj(join(D, 'rerun-plan.jsonld'));
        const want = T.expectedPlanV1(st.cur.obj, nsc ? { contract: ncontract } : { inv });
        P.check(c, 'C-S7: the plan is R-S17\'s with R8 (an attribute about a thing not carried by R-S40 is changed)', (() => { const x = ['unchanged', 'changed', 'added', 'removed'].filter((k) => JSON.stringify(plan[k]) !== JSON.stringify(want[k])); return x.length ? `${x.join(', ')} differ: ${x.map((k) => `${k} got ${JSON.stringify(plan[k]).slice(0, 150)} want ${JSON.stringify(want[k]).slice(0, 150)}`).join(' | ')}` : true; })(), { command: r.argv, what });
        model = nmodel; contract = ncontract; if (!history.some((x) => (nsc ? x.contract === contract : x.model === model))) history.push(nsc ? { contract } : { model });
        await load(S, join(D, 'inventory.jsonld'));
        // a rerun is followed by C-S3 over its open keys, C-S4 and C-S6 with --previous, so that R-S40 is judged at C-S6
        await doPrompt({ previous: true }); await doCheck(false); await doAccept();
      };
      const table = [['prompt', 3, () => doPrompt()], ['check', 5, () => doCheck(false)], ['check-mutated', 1.5, () => doCheck(true)], ['accept', 6, () => doAccept()], ['accept-variant', 1.2, () => doAccept(rng.pick(['drop-previous', 'substitute', 'no-known', 'wrong-known', 'changed-class']))], ['rerun', 1.5, () => doRerun(false)], ['restore', 0.8, () => doRerun(true)]];
      const tot = table.reduce((a, t) => a + t[1], 0); const L = rng.int(10, 20);
      await doPrompt(); await doCheck(false); await doAccept();
      for (let k = 0; k < L; k++) { let x = rng.next() * tot, op = table[0]; for (const t of table) { x -= t[1]; if (x < 0) { op = t; break; } } await op[2](); }
      P.extra.sequenceLengths = P.extra.sequenceLengths || []; P.extra.sequenceLengths.push(ops.length);
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 600), { input: c.dir }); }
    finally {
      // Task J: this case's digests, before its directory is removed: the draws (argv and the inputs the harness wrote,
      // normalised as above) and every output byte (every file of the case, the case directory's path replaced)
      if (R) { const files = []; const walk = (d, rel) => { for (const f of readdirSync(d).sort()) { const pth = join(d, f), rp = rel ? `${rel}/${f}` : f; if (statSync(pth).isDirectory()) walk(pth, rp); else if (rp !== 'ops.json') files.push([rp, normText(readFileSync(pth, 'utf8'))]); } };
        try { walk(c.dir, ''); } catch { /* the digest is then of what was found */ }
        S9.digests[String(i)] = { draws: sha(JSON.stringify(drawLog)), outputs: sha(JSON.stringify(files)), commands: drawLog.length }; }
      if (!c.ok || !c5.ok || !c6.ok || process.argv.includes('--keep')) writeFileSync(join(c.dir, 'ops.json'), JSON.stringify(ops, null, 1)); P5.end(c5); P6.end(c6); finish(P, c); }
  });
  // ---- Task J: the replay of the CI failure's saved inputs (m7/ci-704f416, V-S9 g3/17; V-S9 *Regressions*)
  async function replayCi704(i, seed) {
    const c = P0.begin(seed); c.dir = caseDir('V-S9', i); stats.regressions++;
    const f = (n) => join(ROOT, CI704_DIR, n), info = { input: CI704_DIR };
    try {
      const drift = Object.entries(CI704_FILES).filter(([n, h]) => !existsSync(f(n)) || sha(rd(f(n))) !== h).map(([n]) => n);
      if (drift.length) { P0.check(c, 'harness: the saved inputs of ci-704f416 V-S9 g3/17 are the pinned bytes', `missing or changed: ${drift.join(', ')}`, info); return; }
      const O = join(c.dir, 'h-out.jsonld'), t0 = Date.now();
      const r = await sdd(['accept', f('015-sk.jsonld'), f('014-rerun/inventory.jsonld'), f('026-decisions.json'), '--checked', f('019-report.jsonld'), f('018-paste.txt'), '--previous', f('023-sdd.jsonld'), '--known', f('012-sdd.jsonld'), '--out', O], { netlog: nl });
      const win = [t0, Date.now()], isoS = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, 'Z'), e = stderrCode(r);
      const answer = (txt) => { try { return JSON.parse(txt.trim()); } catch { const m = [...txt.matchAll(/```json\n([\s\S]*?)```/g)]; return JSON.parse(m[0][1]); } };
      const model = AM.modelAccept({ skeleton: rj(f('015-sk.jsonld')), slots: T.nscSlots(rj(f('013-contract.json'))), prev: rj(f('023-sdd.jsonld')), prevSha: sha(rd(f('023-sdd.jsonld'))), known: rj(f('012-sdd.jsonld')), knownSha: sha(rd(f('012-sdd.jsonld'))),
        reports: [{ rep: rj(f('019-report.jsonld')), sha: sha(rd(f('019-report.jsonld'))), paste: { sha: sha(rd(f('018-paste.txt'))), obj: answer(readFileSync(f('018-paste.txt'), 'utf8')) } }], dec: rj(f('026-decisions.json')), skeletonSha: sha(rd(f('015-sk.jsonld'))), sameSource: true, actAt: isoS(win[0] - 1000), actAtMax: isoS(win[1] + 1000) });
      const w = model.refusal;
      P0.check(c, 'regression ci-704f416 V-S9 g3/17 (saved inputs): the judge model refuses E-USAGE, exit 2 (a split whose attributes is [] is a malformed decision, R-S39, R-S18)', w && w.code === 'E-USAGE' && w.exit === 2 && !model.ambiguous.length ? true : `model ${JSON.stringify(w)} ambiguous ${JSON.stringify(model.ambiguous)}`, info);
      P0.check(c, '(model) C-S6 refuses exactly when the judge model refuses, with its code and exit (R-S18 order)', w && r.code === w.exit && e?.code === w.code ? true : `want ${JSON.stringify(w)}; got exit ${r.code} ${r.stderr.slice(0, 300)}`, info);
      P0.check(c, 'a refused act writes nothing (R-S23)', !existsSync(O) && r.stdout.length === 0 ? true : 'written', info);
    } catch (x) { P0.check(c, 'harness exception', x.stack.slice(0, 600), info); }
    finally { finish(P0, c); }
  }
  // ---- Task J: the two sets reported apart, each with its figures and a digest of its draws (and, for the set with own
  // attributions, of its outputs): sha256 over the case digests in case order
  for (const [k, Pp] of [['own', P0], ['dflt', PD]]) {
    const S = sets[k], ids = Object.keys(S.digests).sort((a, b) => (a.startsWith('g3-') - b.startsWith('g3-')) || (Number(a.replace('g3-', '')) - Number(b.replace('g3-', ''))));
    S.digestDraws = sha(ids.map((x) => `${x} ${S.digests[x].draws}`).join('\n')); S.digestOutputs = sha(ids.map((x) => `${x} ${S.digests[x].outputs}`).join('\n')); S.digestCases = ids.length;
    Pp.extra.set = S;
  }
  { const nAll = sets.own.sequences + sets.dflt.sequences; PD.notes.push(`The set V-S9 default time: case indices i with i mod 5 = 4 (G1 and G3 alike), ${sets.dflt.sequences} of ${nAll} sequences (at least 10 and at least one in ten at the stated n).`);
    if (!CASES && (sets.dflt.sequences < 10 || sets.dflt.sequences * 10 < nAll)) PD.incomplete.push(`V-S9 default time: ${sets.dflt.sequences} of ${nAll} sequences, below V-S9's at least 10 and one in ten`); }
  P0.notes.push('Task J: every case but the named regressions is reproducible from its seed alone (V-S9, H-S1 as amended 2026-12-14): own attributions on every accepted entry, merge and split, drawn before any run; branch balancing per case. n counts these sequences, the named regressions and the replay of ci-704f416 V-S9 g3/17\'s saved inputs; the default-time sequences are reported apart, as \'V-S9 default time\'.');
  const P = P0;
  P.extra.stats = stats;
  P.notes.push('Each act is judged against the judge\'s model of C-S6 (tools/lib/accept-model.mjs, from R-S17, R-S18, R-S35, R-S38 to R-S40 and R-S42), and by the clauses stated on the SDD alone. An act the model flags as ambiguous (a case the text leaves open; counts in extra.stats.ambiguous) is judged only by the latter.');
  netguardClause(P, 'V-S9');
  results['V-S9'] = P.json();
  if (sets.dflt.sequences || PD.cases) { netguardClause(PD, 'V-S9'); results['V-S9 default time'] = PD.json(); }
  // V-S5's v1.0 clauses from the same sequences: merged into V-S5's results when V-S5 ran in this process
  const j5 = P5.json(); j5.id = 'V-S5';
  if (results['V-S5']) { const r5 = results['V-S5']; r5.n += j5.n; r5.pass += j5.pass; r5.fail += j5.fail; for (const [k, v] of Object.entries(j5.clauses)) r5.clauses[k] = v; r5.failures.push(...j5.failures); r5.seeds.push(...j5.seeds); r5.notes.push('v1.0: the G4 sequences of V-S9 also judge V-S5\'s v1.0 clauses (the known binding, confirmations, malformed entries, range messages); they add their cases here.'); }
  else results['V-S5 (v1.0, G4 sequences)'] = { ...j5, id: 'V-S5 (v1.0, G4 sequences)' };
  const j6 = P6.json(); j6.id = 'V-S6';
  if (results['V-S6']) { const r6 = results['V-S6']; r6.n += j6.n; r6.pass += j6.pass; r6.fail += j6.fail; for (const [k, v] of Object.entries(j6.clauses)) r6.clauses[k] = v; r6.failures.push(...j6.failures); r6.seeds.push(...j6.seeds); r6.notes.push('2026-12-13: the G4 sequences of V-S9 also judge V-S6 R-S43 clauses on their SDDs; they add their cases here.'); }
  else results['V-S6 (v1.0, G4 sequences)'] = { ...j6, id: 'V-S6 (v1.0, G4 sequences)' };
}
