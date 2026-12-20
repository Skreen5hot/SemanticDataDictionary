// OO-2: properties V-O1, V-O2, V-O3 of spec/sdd-operator.md §9 over G2 sessions (g2.mjs, k2.mjs), driving the built
// page (dist/index.html) as a black box through Playwright/Chromium, located only through harness/UI-CONTRACT.md.
// The reliance set (§9) is reconstructed by running the same core steps through the CLI (src/cli/sdd.mjs) as a black
// box, under the H-O2 network guard (run.mjs).
//
//   node harness/props/v-o.mjs --n 300 --seed <tag> --out <file> [--jobs k] [--from i] [--shots <dir>] [--headed] [--dist <dir>]
//
// Seeds: session i has seed `<tag>/V-O/<i>`; G2's sequence, the G1 schema and every runtime choice derive from it.
// Per session the harness keeps a model of the state only CV-O2 acts may change (decisions{key → accept|reject, by},
// acceptorName, nullEquivalents{key → typed text}; decisions held per skeleton, RV-O2 / D1) plus what file loads legitimately bring (carried mappings, R-S17),
// and after every action checks:
//   V-O1  the item rows' decision texts, the name field, the null-equivalents fields and (on save) the SDD against the
//         model; changes only on CV-O2 acts and only for the keys the act names; after a rejected paste the next save
//         equals the save just before it byte for byte (PR-O3(a)).
//   V-O2  the request log after load (every request except blob:/data:) is empty; the CLI reconstruction's
//         netguard.log is empty too (reported separately, not part of the browser property).
//         v0.10: in carried-mapping sessions also Reconsider, Keep as carried and Clear decision (model: reconsidered
//         keys per skeleton; the decision texts of UI-CONTRACT); a prompt built after a Reconsider covers every
//         reconsidered key with no decision; no saved SDD fails SDD R-S35 (the judge's own, tools/lib/nsc-spec.mjs);
//         a refused save shows E-ACC-RANGE inside an item whose key fails R-S35 in the SDD the model would save, and
//         the CLI's C-S6 with the same decisions refuses on the same key.
//         v0.10 revised (rc.3 review): carried-mapping sessions also run g2.mjs MULTI_SEGMENT (a type and a relation
//         connecting it decided on two validated replies, in a drawn order, then a third reply). Every saved SDD records
//         exactly the decisions held: each Accept's mapping has the classes and rationale of the reply shown at the act,
//         that reply's provenance (from the CLI's C-S4 report on the same paste and prompt), its name and a time within
//         the click's window; carried items not decided again byte-identical; `open` = every other slot. A save the
//         model expects to pass R-S35 must download; a later reply must leave the next save byte-identical.
//         Readings (recorded, counted): an item accepted in this session keeps the reply it was accepted on, so a second
//         act on it takes that reply (a rejected item shows the latest validated reply); an act repeating the decision held (same decision, name, reply) may keep the
//         first act's `at` (rc3Decisions.repeatAct*).
//   V-O3  every visible text node is RV-O1 vocabulary, a fixed UI label, or a substring of a reliance-set artifact;
//         no element is created from paste text; PR-O4(b) words outside data-quoted elements only in per-item act
//         texts after a CV-O2 act.
//         rc.3 UX review (spec v0.10 revised again 2026-12-12): CV-O2's reconsider-next note and CV-O4's reopened-draft
//         message are fixed texts; CV-O3's refused-save notice is grounded only when its whole text is CV-O3's template
//         followed by its link `Go to {key}`, filled with the key, message and code of a problem row on the page (the
//         message, quoted, is the row's own; a row with no message gives the `has a problem` form; for "would not
//         record", the key of an item on the page). How many sessions showed each is in `rc3UxTexts`
//         (`saveRefusalRowGone`: steps showing a problem notice whose row is not on the page).
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync, statSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, dirname, resolve } from 'node:path';
import { tmpdir, cpus, totalmem, release, platform, arch } from 'node:os';
import { Rng } from './rng.mjs';
import { g2, sessionSchemas, concretePaste, NAMES } from './g2.mjs';
import { Assignment, parsePrompt, TERM_LIST, TERMS, correctProposal, toPaste, NON_ICE_CLASSES, OBJECT_PROPERTIES, isOrDescends, iriToCurie } from './proposal.mjs';
import * as NS from '../../tools/lib/nsc-spec.mjs';
import { sdd, stderrCode, ROOT, setParallelism, stats } from './run.mjs';
import { sha, canon, Prop } from './common.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N = Number(arg('--n', '300'));
const FROM = Number(arg('--from', '0'));
const TAG = arg('--seed', `vo-${new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15)}`);
const OUT = arg('--out', null);
const JOBS = Number(arg('--jobs', String(Math.max(1, Math.min(6, Math.floor(cpus().length / 2))))));
const SHOTS = arg('--shots', OUT ? join(dirname(OUT), 'v-o-shots') : join(tmpdir(), 'v-o-shots'));
const KEEP = process.argv.includes('--keep');
// --inject-faults: harness self-test. At the first step where an item row exists, the harness itself tampers with
// the page (sets the name field, rewrites one decision text, adds a marker element and an approval word outside any
// quoted element). Every V-O1/V-O3 clause concerned must then FAIL; a run with this flag is not a property run.
const INJECT = process.argv.includes('--inject-faults');
setParallelism(Math.max(2, JOBS * 2));
mkdirSync(SHOTS, { recursive: true });
const DIST = arg('--dist', null) ? resolve(arg('--dist')) : join(ROOT, 'dist'); // --dist: another build (e.g. a mutant, or an earlier release candidate)
const W = (p) => join(ROOT, 'fixtures/witnesses', p);
const WORK = mkdtempSync(join(tmpdir(), 'sdd-v-o-'));
const NETLOG = join(WORK, 'netguard.log');
const CTX = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld'; // R-S16 (v0.8): the bundled context
const FORBIDDEN = /\b(correct|approved|accepted|verified)\b/i;
const VALIDATED = 'Validated: structure, coverage, terms and categories checked. Meaning not yet reviewed: accept or reject each mapping.';
const rejectedText = (n) => `Rejected: ${n} problem(s). Nothing from this reply can be used.`;
// v0.10 (CV-O2, CV-O3, UI-CONTRACT): carried and reconsidered texts, stale prompts, withdrawal notice
const reconText = (n) => `Reconsidering. The acceptance by ${n} from the previous SDD is what will be saved unless you decide again.`;
const carriedText = (n) => `Carried. The acceptance by ${n} from the previous SDD is what will be saved.`;
const STALE = 'The prompts no longer cover every open item. Build them again.';
const WITHDRAWN = 'The SDD does not record withdrawals. Keep the review details: Export review details.';
// rc.3 UX review (spec v0.10 revised again 2026-12-12): CV-O2's note in 4. Decide, CV-O3's refused-save notice beside
// Save SDD (templates; {key} and {code} grounded per observation), CV-O4's reopened-draft message (project mode only).
const RECONSIDER_NEXT = 'A reconsidered item needs a new reply before you can decide it again. In 2. Prompt, press Build prompt: it makes a replacement prompt for the reconsidered items. Paste the reply in 3. Reply and press Check reply; then Accept or Reject the item here.';
const REOPENED = 'Every mapping is carried. To change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.';
const refusalProblem = (key, code) => `Nothing was saved. ${key} has a problem (${code}); its row is on the item.`;
const refusalNotRecorded = (key) => `This save would not record your decisions as made, on ${key}. Nothing was saved, and your decisions are kept.`;
const refusalLink = (key) => `Go to ${key}`;
// Revised on the registrar's review of the save explanation: the notice gives the refusal row's own message (quoted);
// a row with no message keeps refusalProblem's form.
const refusalReason = (key, message, code) => `Nothing was saved. ${key}: ${message} (${code}; its row is on the item.)`;
/** An RV-O4 row's parts: `{code} · {key} · {field} · {value} · {rule} — {message}`. */
const rowParts = (r) => { const ps = norm(r).split(' · '); const rest = ps.slice(4).join(' · '); const i = rest.indexOf(' — '); return { code: ps[0], key: ps[1], message: i < 0 ? '' : rest.slice(i + 3).trim() }; };
/** The notice texts (with their link) that the problem rows and items on the page ground (CV-O3). */
const refusalWholes = (o) => {
  const out = new Set(o.items.map((it) => refusalNotRecorded(it.key) + refusalLink(it.key)));
  for (const r of o.allRows) { const p = rowParts(r); if (!p.key) continue; out.add((p.message ? refusalReason(p.key, p.message, p.code) : refusalProblem(p.key, p.code)) + refusalLink(p.key)); }
  return [...out];
};
const flatWs = (z) => String(z).replace(/\s+/g, '');
const FREE_PROPS = OBJECT_PROPERTIES.filter((p) => !p.domain.length && !p.range.length);
const rowText = (e) => `${e.code} · ${e.key ?? '—'} · ${e.field ?? '—'} · ${e.value ?? '—'} · ${e.rule} — ${e.message}`;
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();

// ---------- properties ----------
const P1 = new Prop('V-O1', 'decisions, acceptorName and nullEquivalents change only on CV-O2 acts, and decisions only for the keys those acts name; after every rejected paste, an SDD saved next is byte-identical to one saved just before it (PR-O3(a)). (v0.10) In carried-mapping sessions Reconsider, Keep as carried and Clear decision are drawn as well; every carried record no act touched is saved byte-identical to the previous SDD\'s, and no saved SDD fails SDD R-S35. (v0.10 revised, rc.3 review) Sessions also check two or more validated replies and draw Accept and Reject on types and on the relations that connect them, on different replies and in either order; every SDD saved records exactly the decisions held (CV-O3): each item accepted in the session with its own reply\'s classes, provenance, name and time; each carried item not decided again byte-identical; every other item open.');
const P2 = new Prop('V-O2', 'the request log after load is empty (and netguard.log is empty).');
const P3 = new Prop('V-O3', 'every text node is RV-O1 vocabulary, a fixed UI label, or a substring of a reliance-set artifact; no paste content is interpreted as markup; PR-O4(b) words occur outside quoted elements only in per-item act texts after a CV-O2 act.');
P1.notChecked.push(
  { clause: 'acceptorName / nullEquivalents for keys whose rows are not on screen', reason: 'observable only through the SDD; checked there on every save (nullEquivalents of in-session accepted attribute mappings), not between saves' },
  { clause: 'decisions for keys with no row on screen between saves', reason: 'the page shows decisions only in item rows; such keys are checked through the next saved SDD only' },
);
P2.notChecked.push({ clause: 'netguard.log of H-O2 runs', reason: 'H-O2 is harness/h-o2.mjs; here only the CLI reconstruction runs under the guard and its log is reported as an extra' });
P3.notChecked.push(
  { clause: 'text inside <textarea>, <input> values, attributes (title, placeholder, aria-label)', reason: 'not text nodes; the paste box echoes the person\'s own paste' },
  { clause: 'text nodes hidden by CSS (display:none / visibility:hidden)', reason: '"every visible text node": hidden nodes skipped' },
  { clause: 'the reliance set is reconstructed with the CLI, not taken from the page\'s own core log', reason: 'the page exposes no harness log; a screen text the page grounds on an artifact the CLI does not produce counts as a failure' },
);

// ---------- serving ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.jsonld': 'application/ld+json', '.json': 'application/json' };
function serve() {
  return new Promise((res) => {
    const s = createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f));
    }).listen(0, '127.0.0.1', () => res(s));
  });
}

// ---------- reliance corpus ----------
// Each artifact contributes its raw text and every decoded JSON string (a field of the artifact) and number.
class Corpus {
  constructor() { this.parts = []; this.big = ''; this.cache = new Map(); this.names = []; }
  addText(name, text) { this.names.push(name); this.parts.push(String(text)); this.big += '\u0000' + String(text); this.cache.clear(); }
  addJson(name, text) {
    this.addText(name, text);
    let v; try { v = JSON.parse(text); } catch { return; }
    const strs = []; const walk = (x) => { if (typeof x === 'string') strs.push(x); else if (typeof x === 'number') strs.push(String(x)); else if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) { strs.push(k); walk(y); } };
    walk(v); this.big += '\u0000' + strs.join('\u0000'); this.cache.clear();
  }
  addPaste(name, text) { // the pasted bytes and the strings of any JSON object it carries (whole, or fenced)
    this.addText(name, text);
    const cands = [text.trim()]; const re = /```json\s*\n([\s\S]*?)```/g; let m; while ((m = re.exec(text))) cands.push(m[1]);
    for (const c of cands) { try { const v = JSON.parse(c); this.addJson(name + ' (json)', JSON.stringify(v)); } catch { /* not JSON */ } }
    for (const l of text.split('\n')) { try { const v = JSON.parse(l); if (v && typeof v === 'object') this.addJson(name + ' (line)', l); } catch { } }
  }
  has(t) { if (this.cache.has(t)) return this.cache.get(t); const r = this.big.includes(t); this.cache.set(t, r); return r; }
}
const TERM_TEXT = readFileSync(join(ROOT, 'ontology/term-list.json'), 'utf8');

// ---------- fixed UI labels ----------
// (1) every text node of the page as loaded, before any action (captured per session); (2) the labels the spec and
// UI-CONTRACT name; (3) label templates whose filled part is checked against session data (CV-O3 filename, batch
// label, the 8-hex prefix and byte count of a prompt, the 8-hex prefix of a saved file).
const CONTRACT_LABELS = new Set(['Reconsider', 'Keep as carried', 'Clear decision', 'Export review details', 'Accept', 'Reject', 'Copy prompt', 'Copy repair prompt', 'Build repair prompt', 'Build prompt', 'Check reply', 'Save SDD', 'Confirm', 'Cancel', 'Null-equivalents', "From the LLM's reply", 'From the source schema', 'Your name', 'Budget (bytes)', '·', '—', '→']);
// Page messages observed in the role=status message area that carry no data. They are not RV-O1 vocabulary; they
// are counted as fixed UI labels (constant strings) and listed in the results so a reader can disagree.
const PAGE_MESSAGES = new Set(['Open a schema first.', 'Build a prompt first.', 'Type your name first.', 'Copied to the clipboard.', 'Check a reply that validates before saving.', 'The file was refused; nothing changed.', 'No open slots: there is nothing to put in a prompt.', 'Nothing was saved.']);
const CONSTANT_LABELS = new Set(['Previous SDD open:', 'Rerun plan', STALE, WITHDRAWN, RECONSIDER_NEXT, REOPENED]);
// RV-O1 count templates (registrar decision D2): accepted only when every count equals the length of the list it
// names in the open previous SDD or the current RerunPlan (the CLI's, reconstructed independently of the page).
const PREV_COUNTS = /^(\d+) mapping\(s\), (\d+) open, (\d+) retired\.$/;
const PLAN_HEADING = /^(Unchanged|Changed|Added|Removed) \((\d+)\)$/;
// RV-O4 fixed messages for the two refusals R-S21 has no template for (registrar decision D3); accepted only inside a
// problem row of that code.
const RVO4_FIXED = { 'E-PROMPT-BUDGET': 'The budget is smaller than a prompt with no DATA lines.', 'E-SKEL-ERRORED': 'The schema has source errors, so no skeleton can be made.' };
// SDD R-S13 answer extraction, written here from the spec: the whole paste (trimmed) if it is one JSON object, else the
// content of exactly one ```json fence. Used only to learn which keys a CLI-validated reply leaves unclassified.
function answerOf(text) {
  const obj = (s) => { try { const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; } };
  const whole = obj(String(text).trim()); if (whole) return whole;
  const f = [...String(text).matchAll(/```json\n([\s\S]*?)```/g)];
  return f.length === 1 ? obj(f[0][1]) : null;
}

// ---------- session ----------
let CLIP_LOCK = Promise.resolve();
const SHOT_COUNT = {}; // screenshots: at most 3 per session and 25 per clause over the run
let browser, BASE;
async function runSession(i) {
  const seed = `${TAG}/V-O/${i}`;
  // SDD-operator v0.9 §9: every session whose index is a multiple of 10 is a carried-mapping session (g2.mjs CARRY_PREFIX).
  const carriedSession = i % 10 === 0;
  const seq = g2(seed, { carried: carriedSession }); const schemas = sessionSchemas(seed, { carried: carriedSession }); const asg = new Assignment(`${seed}/asg`);
  const dir = join(WORK, String(i)); mkdirSync(dir, { recursive: true });
  const c1 = P1.begin(seed), c2 = P2.begin(seed), c3 = P3.begin(seed);
  const trace = []; let shotN = 0; const extras = { pastes: {}, unknownTexts: {}, notes: [], carriedSession, bulkWithCarried: 0, carriedKeptByBulk: 0, carriedAccepts: 0, reconsiders: 0, keeps: 0, clears: 0, bulkTookReconsidered: 0, multi: { orders: {}, replies: 0, decided: { 'accept type': 0, 'reject type': 0, 'accept rel': 0, 'reject rel': 0 }, gapCaseSaved: 0, savesVerified: 0, refusedRs35: 0, sameAfterReplyC: 0, accepted: 0 }, notRecorded: 0, acceptedChecked: 0, acceptedNoReply: 0, rs35: { saves: 0, refused: 0, perSideOnlySaved: 0, cliSame: 0, cliOther: 0 }, ux: { refusalTexts: {} } };
  const context = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  // SDD-operator v0.7: these runs drive the single-file workflow (CV-O3), which the page shows where it cannot open folders.
  await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
  const page = await context.newPage();
  const requests = []; let loaded = false;
  context.on('request', (r) => { const u = r.url(); if (loaded && !/^(blob|data):/.test(u)) requests.push(u); });
  page.on('dialog', (d) => { extras.notes.push(`native dialog: ${d.message().slice(0, 100)}`); d.dismiss().catch(() => {}); });
  const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
  const t0 = Date.now();
  async function load(reload) {
    loaded = false; await context.setOffline(false);
    if (reload) await page.reload({ waitUntil: 'load' }); else await page.goto(BASE, { waitUntil: 'load' });
    await context.setOffline(true); loaded = true;
  }
  await load(false);
  const staticTexts = new Set(await page.evaluate(() => { const o = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.nodeValue.trim(); if (t) o.push(t); } return o; }));

  // model: what only CV-O2 acts may change, plus legitimately loaded state
  const fresh = () => ({ decBySkel: new Map(), name: '', nullEq: new Map(), schema: null, schemaEpoch: 0, prev: null, prevFile: null, plan: null, inv: null, invText: null, skel: null, skelText: null, budget: '', prompts: [], allPrompts: [], corpus: new Corpus(), lastReport: null, pendingSave: null, nullIce: new Set(), reconBySkel: new Map(), validBySkel: new Map(), alt: null });
  let M = fresh();
  // decisions held under the current skeleton (RV-O2, registrar decision D1), keyed by the CLI skeleton bytes of the open schema
  const dec = () => { const k = M.skelText ?? ''; if (!M.decBySkel.has(k)) M.decBySkel.set(k, new Map()); return M.decBySkel.get(k); };
  // v0.10: reconsidered keys (key → 'reconsidering' | 'cleared' | 'either') and the last validated proposal mapping
  // per key (with its report and paste files, for the C-S6 reconstruction), both held per skeleton like decisions
  const recon = () => { const k = M.skelText ?? ''; if (!M.reconBySkel.has(k)) M.reconBySkel.set(k, new Map()); return M.reconBySkel.get(k); };
  const lastValid = () => { const k = M.skelText ?? ''; if (!M.validBySkel.has(k)) M.validBySkel.set(k, new Map()); return M.validBySkel.get(k); };
  const seedCorpus = () => { M.corpus.addJson('input: term list (bundled, C-S3/C-S4 input)', TERM_TEXT); };
  seedCorpus();
  const saved = []; // every file this session saved (survives reloads: they are files on disk)
  let step = -1;
  const fail = async (P, c, clause, detail, observed, expected) => {
    let shot = null;
    SHOT_COUNT[clause] = (SHOT_COUNT[clause] || 0) + 1;
    if (shotN < 3 && SHOT_COUNT[clause] <= 25) { shot = join(SHOTS, `${seed.replace(/[^\w.-]+/g, '_')}-${step}-${P.id}.png`); shotN++; try { await page.screenshot({ path: shot, fullPage: true }); } catch { shot = null; } }
    P.check(c, clause, typeof detail === 'string' ? detail : JSON.stringify(detail), { step, trace: trace.slice(0, step + 1), observed, expected, screenshot: shot });
  };
  const pass = (P, c, clause) => P.check(c, clause, true);

  // ---------- CLI reconstruction ----------
  let fileN = 0; const f = (name) => join(dir, `${fileN++}-${name}`);
  async function cliOpen() { // inventory, skeleton and (with a previous SDD) the rerun plan for the open schema
    M.inv = M.invText = M.skel = M.skelText = M.plan = null;
    if (!M.schema) return;
    const S = f('schema.json'); writeFileSync(S, M.schema.bytes);
    const p = await sdd(['parse', S], { netlog: NETLOG }); M.invText = p.stdout.toString('utf8');
    try { M.inv = JSON.parse(M.invText); M.corpus.addJson('inventory (C-S1)', M.invText); } catch { M.inv = null; }
    if (p.code === 0) {
      const I = f('inventory.jsonld'); writeFileSync(I, M.invText);
      const k = await sdd(['skeleton', I], { netlog: NETLOG });
      if (k.code === 0) { M.skelText = k.stdout.toString('utf8'); M.skel = JSON.parse(M.skelText); M.corpus.addJson('skeleton (C-S2)', M.skelText); M.skelPath = f('skeleton.jsonld'); writeFileSync(M.skelPath, M.skelText); M.invPath = I; }
      else M.corpus.addJson('skeleton refusal', k.stderr.trim());
    } else if (p.stderr) M.corpus.addText('parse refusal', p.stderr);
    if (M.prevFile) {
      const D = f('rerun'); const r = await sdd(['rerun', S, M.prevFile.path, '--out-dir', D], { netlog: NETLOG });
      if (r.code === 0 || existsSync(join(D, 'rerun-plan.jsonld'))) {
        for (const x of ['inventory.jsonld', 'rerun-plan.jsonld']) if (existsSync(join(D, x))) M.corpus.addJson(`rerun ${x} (C-S7)`, readFileSync(join(D, x), 'utf8'));
        try { M.plan = JSON.parse(readFileSync(join(D, 'rerun-plan.jsonld'), 'utf8')); } catch { M.plan = null; }
      } else M.corpus.addText('rerun refusal', r.stderr);
    }
  }
  async function cliPrompts(keys) { // → { shas[], texts[], set } or { refusal }
    if (!M.skelPath) return null;
    const D = f('prompts'); const args = ['prompt', M.skelPath, M.invPath, '--out-dir', D];
    if (keys) { const K = f('keys.json'); writeFileSync(K, JSON.stringify(keys)); args.push('--keys', K); }
    if (M.budget) args.push('--budget', String(M.budget));
    const r = await sdd(args, { netlog: NETLOG });
    if (r.code !== 0) return { refusal: r.stderr, code: stderrCode(r)?.code };
    const setText = readFileSync(join(D, 'prompt-set.jsonld'), 'utf8'); const set = JSON.parse(setText);
    const texts = set.prompts.map((p) => readFileSync(join(D, p.file), 'utf8'));
    return { set, setText, texts, shas: set.prompts.map((p) => p.sha256), paths: set.prompts.map((p) => join(D, p.file)) };
  }
  async function cliCheck(prompt, pasteText) {
    const PP = f('paste.txt'); writeFileSync(PP, pasteText);
    const r = await sdd(['check', prompt.skelPath, prompt.path, PP], { netlog: NETLOG });
    try { const text = r.stdout.toString('utf8'); const report = JSON.parse(text); const RP = f('report.jsonld'); writeFileSync(RP, r.stdout); return { text, report, code: r.code, reportPath: RP, pastePath: PP }; } catch { return { refusal: r.stderr, code: r.code }; }
  }

  // ---------- page observation ----------
  async function observe() {
    return page.evaluate(() => {
      const vis = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
      const texts = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const el = n.parentElement; if (!el || el.closest('script, style, textarea')) continue;
        const t = n.nodeValue; if (!t.trim()) continue; if (!vis(el)) continue;
        const quoted = !!el.closest('[data-quoted]');
        const host = el.closest('[data-testid="none-asserted"], [data-testid="decision"], [data-testid="problem-row"], [data-testid="summary"], [data-testid="status"], [role="dialog"], [data-testid="batch"], button, label, [data-testid="message"], [data-testid="save-refusal"]');
        const dec = el.closest('[data-testid="decision"]'); const item = el.closest('[data-testid="item"]');
        texts.push({ t, quoted, hostTag: host ? (host.getAttribute('data-testid') || host.getAttribute('role') || host.tagName.toLowerCase()) : null, hostText: host ? host.textContent : null, inDecision: !!dec, itemKey: item ? item.getAttribute('data-key') : null });
      }
      const items = [...document.querySelectorAll('[data-testid="item"]')].map((it) => { const ne = it.querySelector('input[aria-label="Null-equivalents"]'); const d = it.querySelector('[data-testid="decision"]'); const btn = (n) => [...it.querySelectorAll('button')].some((b) => b.textContent.trim() === n && !b.disabled); return { key: it.getAttribute('data-key'), dec: d ? d.textContent : null, ne: ne ? ne.value : null, acts: { accept: btn('Accept'), reject: btn('Reject'), reconsider: btn('Reconsider'), keep: btn('Keep as carried'), clear: btn('Clear decision') }, reconsidered: it.hasAttribute('data-reconsidered'), rows: [...it.querySelectorAll('[data-testid="problem-row"]')].map((r) => r.textContent) }; });
      const staleEl = document.querySelector('[data-testid="prompts-stale"]'); const stale = staleEl && vis(staleEl) ? staleEl.textContent : null;
      const nameEl = document.querySelector('input[aria-label="Your name"]');
      const marks = document.querySelectorAll('[data-k2mark]').length, srcMarks = document.querySelectorAll('[data-k2src]').length;
      const handlers = [...document.querySelectorAll('[onerror], [onload], a[href^="javascript:"]')].length;
      const batches = [...document.querySelectorAll('[data-testid="batch"]')].map((b) => ({ text: b.textContent, sha8: (b.textContent.match(/\b[0-9a-f]{8}\b/) || [null])[0], label: (b.textContent.match(/Batch \d+ of \d+/) || [null])[0], repair: !![...b.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Copy repair prompt') }));
      const st = document.querySelector('[data-testid="status"]');
      const rowsNear = st ? [...(st.parentElement || document).querySelectorAll('[data-testid="problem-row"]')].map((r) => r.textContent) : [];
      const allRows = [...document.querySelectorAll('[data-testid="problem-row"]')].map((r) => r.textContent);
      const msg = document.querySelector('[data-testid="message"]');
      const shownText = (sel) => { const e = [...document.querySelectorAll(sel)].find(vis); return e ? e.textContent : null; };
      const ux = { refusal: shownText('[data-testid="save-refusal"]'), reconsiderNext: shownText('[data-testid="reconsider-next"]') };
      return { ux, texts, items, name: nameEl ? nameEl.value : null, marks, srcMarks, handlers, pwned: !!window.__k2pwned, srcPwned: !!window.__k2srcpwned, batches, status: st ? st.textContent : null, rowsNear, allRows, message: msg ? msg.textContent : '', stale };
    });
  }

  // allowed decision text for a key with no in-session act: '' or its carried record (R-S17, PR-O1(a))
  const carried = (key) => {
    if (!M.prevFile || !M.plan || !(M.plan.unchanged || []).includes(key)) return null;
    const m = (M.prevFile.json.mappings || []).find((x) => x.key === key); return m && m.acceptance ? m : null;
  };
  const decText = (d) => `${d.d === 'accept' ? 'Accepted' : 'Rejected'} by ${d.by}`;
  const allowedDec = (key) => {
    const d = dec().get(key); if (d) return [decText(d)];
    const cm = carried(key); if (!cm) return [''];
    const s = recon().get(key), by = cm.acceptance.by; // v0.10: Reconsider → Reconsidering…; Clear decision on a carried item → Carried…
    if (s === 'reconsidering') return [reconText(by)]; if (s === 'cleared') return [carriedText(by)]; if (s === 'either') return [reconText(by), carriedText(by)];
    return ['', `Accepted by ${by}`];
  };
  const decAllowed = (allowed, shown) => allowed.some((a) => a === shown || (/^(Reconsidering|Carried)\. /.test(a) && norm(a) === norm(shown)));
  // a reconsidered key counts only while it is still carried (another previous SDD may carry it no longer: it is then
  // simply undecided, CV-O2)
  const isRecon = (k) => recon().has(k) && !!carried(k);
  const reconOpen = (k) => isRecon(k) && !dec().has(k);
  // v0.10, SDD R-S35 over the SDD the model would save (accepted keys with the proposal shown at the act; carried
  // records with no decision in this session), and over a saved SDD; ends from the open schema's inventory (R-S2, R-S4)
  const ends = () => (M.inv ? NS.jiraEnds(M.inv) : new Map());
  const wouldSave = () => {
    const out = [];
    for (const sl of M.skel?.slots || []) {
      const d = dec().get(sl.key);
      if (d?.d === 'accept') { if (d.mapping?.mapping) out.push({ ...d.mapping.mapping, key: sl.key, kind: sl.kind }); }
      else if (!d && carried(sl.key)) out.push(carried(sl.key));
    }
    return out;
  };
  const rs35 = (mappings) => { const e = ends(); return NS.rs35Failures(mappings, (m) => e.get(m.key) || []); };
  // the referent-class constraints carried relations put on a type (named domain if it is owner/child, range if target/container)
  const constrainingNeeds = (type) => {
    const need = [];
    for (const [k, [x, y]] of ends()) {
      const cm = carried(k); if (!cm || dec().has(k) || !cm.relation || cm.relation === 'sdd:NoRelation') continue;
      const t = TERMS.get(cm.relation); if (!t) continue;
      if (x === type) need.push(...(t.domain || []).map(iriToCurie)); if (y === type) need.push(...(t.range || []).map(iriToCurie));
    }
    return need;
  };

  // rc.3 segment (V-O1 as revised on the registrar's rc.3 review): for a reconsidered type T, a carried relation R that
  // connects it, and the (class for T, relation for R) pairs a reply may propose so that the SDD holding both passes
  // R-S35: T's class satisfies every other carried relation connecting T (they stay carried), and R's relation holds for
  // T's class and the other end's carried class. `failing`: pairs whose relation fails T's carried class (the gap case).
  function planMulti(T, rng) {
    const rels = [...ends()].filter(([rk, [x, y]]) => (x === T || y === T) && carried(rk) && !dec().has(rk));
    if (!rels.length) return { type: T, rel: null, pairs: [], failing: [], byReply: {} };
    const [R, [x, y]] = rng.pick(rels); const cOld = carried(T)?.referentClass; const cls = (k) => carried(k)?.referentClass;
    const needs = [];
    for (const [rk, [p, q]] of rels) { if (rk === R) continue; const t = TERMS.get(carried(rk).relation); if (!t) continue; if (p === T) needs.push(...(t.domain || []).map(iriToCurie)); if (q === T) needs.push(...(t.range || []).map(iriToCurie)); }
    const okC = rng.shuffle(NON_ICE_CLASSES.filter((c) => c !== cOld && needs.every((d) => isOrDescends(c, d)))).slice(0, 60);
    const holds = (p, c) => { const ow = x === T ? c : cls(x), tg = y === T ? c : cls(y); return p.domain.every((d) => ow === undefined || isOrDescends(ow, d)) && p.range.every((d) => tg === undefined || isOrDescends(tg, d)); };
    const pairs = [];
    for (const c of okC) for (const p of OBJECT_PROPERTIES) if (holds(p, c)) pairs.push({ c, rel: p.curie, failsCarried: cOld !== undefined && !holds(p, cOld) });
    return { type: T, rel: R, ends: [x, y], cOld, pairs, failing: pairs.filter((q) => q.failsCarried), byReply: {} };
  }
  // reply a: a gap pair where the term list has one (85%); reply b: a's pair (60%) or a fresh one; reply c: a fresh one
  function pairFor(mu, reply, rng) {
    if (!mu.pairs.length) return null;
    const fresh = () => (mu.failing.length && rng.bool(0.85) ? rng.pick(mu.failing) : rng.pick(mu.pairs));
    const pr = reply === 'b' && mu.byReply.a && rng.bool(0.6) ? mu.byReply.a : fresh();
    mu.byReply[reply] = pr; return pr;
  }

  // ---------- the checks after every action ----------
  let lastObs = null;
  async function checkAll(act) {
    if (INJECT && !extras.injected) {
      const did = await page.evaluate(() => { const it = document.querySelector('[data-testid="item"] [data-testid="decision"]'); if (!it) return false; it.textContent = 'Accepted by Mallory'; document.querySelector('input[aria-label="Your name"]').value = 'Mallory'; const ne = document.querySelector('input[aria-label="Null-equivalents"]'); if (ne) ne.value = 'injected'; const b = document.createElement('b'); b.setAttribute('data-k2mark', 'x'); b.textContent = 'All approved'; document.querySelector('main').appendChild(b); return true; });
      if (did) { extras.injected = step; extras.notes.push(`step ${step}: faults injected by the harness (--inject-faults)`); }
    }
    if (INJECT && !extras.injectedCount) { // D2: a falsified RV-O1 count must fail the grounding clause
      const did = await page.evaluate(() => { const h = document.querySelector('[data-testid="plan"] h4'); if (!h) return false; h.textContent = h.textContent.replace(/\d+/, (n) => String(Number(n) + 7)); return true; });
      if (did) { extras.injectedCount = step; extras.notes.push(`step ${step}: a rerun-plan count falsified by the harness (--inject-faults)`); }
    }
    const o = await observe(); lastObs = o;
    extras.obs = extras.obs || { itemDecisions: 0, nullEqFields: 0, textNodes: 0, steps: 0 };
    for (const [k, v] of [['saveRefusal', o.ux.refusal], ['reconsiderNext', o.ux.reconsiderNext], ['reopened', norm(o.message) === REOPENED ? o.message : null]]) if (v != null) { extras.ux[k] = (extras.ux[k] || 0) + 1; if (k === 'saveRefusal') { const nv = norm(v); const kind = /^Nothing was saved\. .+ (has a problem \(|\([A-Z][A-Z0-9-]*; its row is on the item\.\))/.test(nv) ? 'saveRefusalProblem' : /^This save would not record your decisions as made, on /.test(nv) ? 'saveRefusalNotRecorded' : 'saveRefusalOther'; extras.ux[kind] = (extras.ux[kind] || 0) + 1; extras.ux.refusalTexts[nv.slice(0, 200)] = 1;
      if (kind === 'saveRefusalProblem' && !refusalWholes(o).some((w) => flatWs(w) === flatWs(nv))) extras.ux.saveRefusalRowGone = (extras.ux.saveRefusalRowGone || 0) + 1; } }
    extras.obs.steps++; extras.obs.itemDecisions += o.items.length; extras.obs.nullEqFields += o.items.filter((x) => x.ne != null).length; extras.obs.textNodes += o.texts.length;
    // H-4: the shown batches, matched by sha prefix against every prompt the core built in this session (the page
    // re-shows a skeleton's prompt set when that schema is reopened, and keeps it when a rebuild is refused)
    // (only a prompt built on the skeleton now open counts; one from another skeleton stays unmatched and fails)
    { const shown = o.batches.map((b) => b.sha8); const ownSkel = (p) => !!M.skelText && existsSync(p.skelPath) && readFileSync(p.skelPath, 'utf8') === M.skelText;
      const found = shown.map((s8) => [...M.allPrompts].reverse().find((p) => p.sha.startsWith(s8) && ownSkel(p)));
      M.prompts = found.every(Boolean) ? found : M.prompts.filter((p) => shown.includes(p.sha.slice(0, 8))); }
    // V-O2
    if (requests.length) { await fail(P2, c2, 'request log after load is empty', `requests: ${requests.join(', ').slice(0, 500)}`, requests.slice(), []); requests.length = 0; } else pass(P2, c2, 'request log after load is empty');
    // V-O1: decision texts, name field, null-equivalents fields
    let decOk = true;
    for (const it of o.items) {
      const allowed = allowedDec(it.key);
      if (!decAllowed(allowed, it.dec ?? '')) { decOk = false; await fail(P1, c1, 'decision texts change only on CV-O2 acts, only for named keys', `key ${it.key}: shows ${JSON.stringify(it.dec)} after ${act.t}`, it.dec, allowed); }
    }
    if (decOk) pass(P1, c1, 'decision texts change only on CV-O2 acts, only for named keys');
    if (o.name !== M.name) await fail(P1, c1, 'acceptorName changes only on CV-O2 acts', `name field ${JSON.stringify(o.name)} after ${act.t}`, o.name, M.name); else pass(P1, c1, 'acceptorName changes only on CV-O2 acts');
    let neOk = true;
    for (const it of o.items) {
      if (it.ne == null) continue;
      const want = M.nullEq.has(it.key) ? [M.nullEq.get(it.key)] : [''];
      const cm = !M.nullEq.has(it.key) && carried(it.key); if (cm && cm.nullEquivalents?.length) want.push(cm.nullEquivalents.join(', '), cm.nullEquivalents.join(','));
      if (!want.includes(it.ne)) { neOk = false; await fail(P1, c1, 'nullEquivalents change only on CV-O2 acts', `key ${it.key}: field ${JSON.stringify(it.ne)} after ${act.t}`, it.ne, want); }
    }
    if (neOk) pass(P1, c1, 'nullEquivalents change only on CV-O2 acts');
    // V-O3 (b): no element from paste text
    if (o.marks || o.handlers || o.pwned) await fail(P3, c3, 'no paste content is interpreted as markup', `marker elements ${o.marks}, handler attributes ${o.handlers}, script ran ${o.pwned}`, o.marks, 0); else pass(P3, c3, 'no paste content is interpreted as markup');
    if (o.srcMarks || o.srcPwned) { extras.notes.push(`step ${step}: markup from source schema text interpreted (${o.srcMarks} elements, script ran ${o.srcPwned})`); await fail(P3, c3, 'no artifact text interpreted as markup (source schema; RV-O3, beyond the paste clause)', `marker elements ${o.srcMarks}, script ran ${o.srcPwned}`, o.srcMarks, 0); }
    // V-O3 (a) grounded texts and (c) PR-O4(b) words
    const bad = []; const words = [];
    for (const x of o.texts) {
      const t = x.t.trim();
      if (!classify(t, x, o)) bad.push({ t: t.slice(0, 160), host: x.hostTag, quoted: x.quoted });
      if (!x.quoted && FORBIDDEN.test(t)) {
        const okAct = x.inDecision && x.itemKey && /^Accepted by\b/.test(norm(x.hostText || '')) && ((dec().get(x.itemKey)?.d === 'accept') || carried(x.itemKey));
        if (!okAct) words.push({ t: t.slice(0, 120), host: x.hostTag, key: x.itemKey });
      }
    }
    if (bad.length) { for (const b of bad) { const k = b.t.replace(/\d+/g, '#').slice(0, 80); extras.unknownTexts[k] = (extras.unknownTexts[k] || 0) + 1; } await fail(P3, c3, 'every text node is RV-O1 vocabulary, a fixed UI label, or a reliance-set substring', `${bad.length} ungrounded text node(s) after ${act.t}: ${JSON.stringify(bad.slice(0, 5))}`, bad.slice(0, 20), 'vocabulary | label | artifact substring'); }
    else pass(P3, c3, 'every text node is RV-O1 vocabulary, a fixed UI label, or a reliance-set substring');
    if (words.length) await fail(P3, c3, 'PR-O4(b) words outside quoted elements only in act texts after a CV-O2 act', `after ${act.t}: ${JSON.stringify(words.slice(0, 5))}`, words, []); else pass(P3, c3, 'PR-O4(b) words outside quoted elements only in act texts after a CV-O2 act');
    return o;
  }
  const RV_O1 = [
    (s) => s === VALIDATED, (s) => /^Rejected: \d+ problem\(s\)\. Nothing from this reply can be used\.$/.test(s),
    (s) => /^\d+ object types? · \d+ attributes? · \d+ references? · \d+ flags?$/.test(s) && summaryPlural(s),
  ];
  function summaryPlural(s) { const m = s.match(/^(\d+) object type(s?) · (\d+) attribute(s?) · (\d+) reference(s?) · (\d+) flag(s?)$/); if (!m) return false; for (let k = 1; k < 9; k += 2) if ((m[k] === '1') !== (m[k + 1] === '')) return false; return true; }
  function classify(t, x, o) {
    if (x.hostTag === 'problem-row') { const code = norm(x.hostText || '').split(' ')[0]; if (RVO4_FIXED[code] === t) return true; }
    // RV-O1 (SDD v0.5): `iceClass — none asserted`, only where the shown reply or carried record has iceClass null.
    if (x.hostTag === 'none-asserted' && !x.quoted && t === '— none asserted') {
      const carriedNull = (M.prevFile?.json?.mappings || []).some((m) => m.key === x.itemKey && m.iceClass === null);
      const ok = norm(x.hostText || '') === 'iceClass — none asserted' && (M.nullIce.has(x.itemKey) || carriedNull);
      if (ok) extras.noneAsserted = (extras.noneAsserted || 0) + 1;
      return ok;
    }
    // rc.3 UX review (CV-O3, revised on the registrar's review of the save explanation): inside the refused-save notice,
    // an unquoted text node is part of the whole notice, and the whole is one of CV-O3's templates followed by the link
    // `Go to {key}`: for a problem, {key}, {message} and {code} those of a problem row on the page (a row with no message:
    // the `has a problem` form); for "would not record", {key} an item on the page. CV-O3 promises the notice is never
    // shown after the item's problem row has gone or for a schema no longer open, so a notice whose row or item is gone
    // is ungrounded. Quoted parts (the reason) are grounded as any quoted text, in the reliance set. Any other refusal
    // shows the refusal's own text: classified below as before.
    if (x.hostTag === 'save-refusal' && !x.quoted) {
      const h = norm(x.hostText || '');
      const hit = refusalWholes(o).find((w) => flatWs(w) === flatWs(h));
      // the notice's text and its link may join with or without a space in textContent: compared without whitespace
      if (hit && flatWs(hit).includes(flatWs(t))) { extras.ux.groundedRefusalNodes = (extras.ux.groundedRefusalNodes || 0) + 1; return true; }
    }
    if (!x.quoted) {
      { const m = t.match(PREV_COUNTS); if (m) { const j = M.prevFile?.json; return !!j && [j.mappings, j.open, j.retired].every((l, i) => (l || []).length === Number(m[i + 1])); } }
      { const m = t.match(PLAN_HEADING); if (m) return !!M.plan && (M.plan[m[1].toLowerCase()] || []).length === Number(m[2]); }
      if (RV_O1.some((fn) => fn(t))) return true;
      const h = norm(x.hostText || '');
      // act texts: "Accepted by {name}" / "Rejected by {name}" with the name in a quoted element
      if (x.hostTag === 'decision' && /^(Accepted|Rejected) by$/.test(t) && /^(Accepted|Rejected) by /.test(h)) return true;
      // v0.10 decision texts (name quoted): every unquoted part is a part of the template, and the whole equals it
      if (x.hostTag === 'decision' && x.itemKey) { const cm = carried(x.itemKey); if (cm) for (const tpl of [reconText, carriedText]) if (h === norm(tpl(cm.acceptance.by)) && tpl('\u0000').split('\u0000').some((part) => norm(part).includes(norm(t)))) return true; }
      // v0.10 fixed notices, when split around their `Export review details` control
      if (norm(t).length >= 8 && [STALE, WITHDRAWN, ...NOT_RECORDED, RECONSIDER_NEXT, REOPENED].some((s) => s.includes(norm(t)))) return true;
      // bulk confirmation: "Accept all {N} validated mappings as {name}?" (name quoted)
      if ((x.hostTag === 'dialog' || x.hostTag === 'p') && /^Accept all \d+ validated mappings as\b/.test(t)) return true;
      if (x.hostTag === 'dialog' && t === '?' && /Accept all \d+ validated mappings as .*\?/.test(h)) return true;
      // RV-O4 separators inside a row
      if (x.hostTag === 'problem-row' && (t === '·' || t === '—')) return true;
      if (staticTexts.has(t) || CONTRACT_LABELS.has(t) || PAGE_MESSAGES.has(t) || CONSTANT_LABELS.has(t) || /^Unchanged mappings are carried with their original records\./.test(t)) return true;
      if (/^Batch \d+ of \d+$/.test(t)) { const [, a, b] = t.match(/(\d+) of (\d+)/); return Number(a) >= 1 && Number(a) <= Number(b) && o.batches.length === Number(b); }
      if (/^Accept all \d+ validated$/.test(t)) return true; // UI-CONTRACT button label
      if (t === 'undecided' && x.itemKey && !dec().has(x.itemKey)) return true; // v0.10 (W-PRO1-Δ12(a)): an item with no decision reads `undecided`
      if (/^[0-9a-f]{8}$/.test(t)) return M.corpus.has(t) || saved.some((s) => s.sha.startsWith(t)); // prompt sha prefix (PromptSet) or saved file prefix
      if (/^\d+ bytes$/.test(t)) return M.allPrompts.some((p) => Buffer.byteLength(p.text, 'utf8') === Number(t.split(' ')[0])); // prompt byte count (PromptSet "bytes")
      if (/^sdd-\d{8}T\d{6}Z\.jsonld$/.test(t)) return saved.some((s) => s.name === t); // CV-O3 filename
      if (/^Saved as a new download: sdd-\d{8}T\d{6}Z\.jsonld$/.test(t)) return saved.some((s) => t.endsWith(s.name));
    }
    return M.corpus.has(t) || M.corpus.has(x.t);
  }

  // ---------- actions ----------
  async function fileInput(label, buf, name) { await page.setInputFiles(`input[aria-label="${label}"]`, { name, mimeType: 'application/json', buffer: buf }); await settle(); }
  // H-3: an act is attempted only on an item showing that control, enabled; items without one are not decidable
  const visibleKeys = (act) => (lastObs ? lastObs.items.filter((x) => x.acts[act]).map((x) => x.key) : []);
  const markCV = () => { M.pendingSave = null; };
  const NOT_RECORDED = ['This save would not record your decisions as made, on', '. Nothing was saved, and your decisions are kept.'];
  const notRecordedShown = () => page.evaluate((a) => { const i = document.body.innerText.indexOf(a); return i < 0 ? null : document.body.innerText.slice(i, i + 300).split('\n')[0]; }, NOT_RECORDED[0]);
  async function doSave(entry, a = {}) {
    const btn = page.getByRole('button', { name: 'Save SDD', exact: true });
    let dl = null;
    try { [dl] = await Promise.all([page.waitForEvent('download', { timeout: 4000 }), btn.click()]); } catch { dl = null; }
    await settle();
    if (!dl) {
      entry.result = 'no download'; const nr = await notRecordedShown(); if (nr) { extras.notRecorded++; entry.result += `: ${nr.slice(0, 120)}`; }
      await rs35Refusal(entry);
      if (a.must) { // rc.3 segment: a save the model expects to pass R-S35 must download; one it expects to fail must not
        const strict = M.inv ? rs35(wouldSave()).filter((x) => x.strict) : [];
        const cl = '(rc.3) a save of decisions held that pass R-S35 downloads the SDD (CV-O3)';
        if (strict.length) extras.multi.refusedRs35++;
        else await fail(P1, c1, cl, `no download after ${entry.t} at step ${step}${nr ? `; the page says: ${nr}` : ''}`, nr, 'a download');
      }
      return null;
    }
    const bytes = readFileSync(await dl.path()); const name = dl.suggestedFilename(); const p = f('saved.jsonld'); writeFileSync(p, bytes);
    let json = null; try { json = JSON.parse(bytes.toString('utf8')); } catch { }
    const s = { name, bytes, json, sha: sha(bytes), path: p, step }; saved.push(s); entry.result = `saved ${name} ${s.sha.slice(0, 8)}`;
    M.corpus.addJson(`saved SDD ${name} (C-S6, page)`, bytes.toString('utf8'));
    await checkSdd(s);
    if (s.json && M.inv) { // v0.10: no saved SDD fails SDD R-S35 (strict reading: both connected types mapped)
      const fl = rs35(s.json.mappings || []); const strict = fl.filter((x) => x.strict); extras.rs35.saves++;
      if (strict.length) await fail(P1, c1, '(v0.10) no saved SDD fails SDD R-S35', `${s.name}: ${strict.slice(0, 3).map((x) => `${x.key} ${x.relation} ${x.side} ${x.type} = ${x.referentClass}, needs ${x.needs.join('|')}`).join('; ')}`, strict, []);
      else { pass(P1, c1, '(v0.10) no saved SDD fails SDD R-S35'); if (NS.rs35Failures(s.json.mappings || [], (m) => ends().get(m.key) || [], { perSide: true }).length) extras.rs35.perSideOnlySaved++; }
    }
    // PR-O3(a)
    if (M.pendingSave && M.pendingSave.rejected > 0) {
      const a = M.pendingSave.before;
      if (Buffer.compare(a.bytes, bytes) !== 0) await fail(P1, c1, 'PR-O3(a): after a rejected paste the next save equals the save before it', `save at step ${a.step} vs step ${step} differ (${M.pendingSave.rejected} rejected paste(s) between)`, s.sha, a.sha);
      else pass(P1, c1, 'PR-O3(a): after a rejected paste the next save equals the save before it');
      extras.pr3 = (extras.pr3 || 0) + 1;
    }
    M.pendingSave = { before: s, rejected: 0 };
    if (a.must) {
      const strict = M.inv ? rs35(wouldSave()).filter((x) => x.strict) : [];
      if (!strict.length) pass(P1, c1, '(rc.3) a save of decisions held that pass R-S35 downloads the SDD (CV-O3)');
      extras.multi.savesVerified++;
      { // the rc.3 gap case, saved: the relation accepted before the type, on a reply whose relation fails the type's carried class
        const mu = M.multi; const dR = mu?.rel && dec().get(mu.rel), dT = mu && dec().get(mu.type);
        const x = /^Reply (\w)/.exec(dR?.mapping?.mapping?.rationale || '')?.[1];
        if (!a.same && dR?.d === 'accept' && dT?.d === 'accept' && dR.step < dT.step && x && mu.byReply[x]?.failsCarried) extras.multi.gapCaseSaved++;
      }
      if (a.same && M.lastMust) { // a later validated reply decides nothing: the SDD saved after it is the same bytes
        const cl = '(rc.3) a later validated reply changes nothing saved: each decision keeps its own reply, name and time';
        if (Buffer.compare(M.lastMust.bytes, bytes) !== 0) await fail(P1, c1, cl, `save at step ${step} differs from the save at step ${M.lastMust.step} though only a reply was checked between`, s.sha, M.lastMust.sha); else { pass(P1, c1, cl); extras.multi.sameAfterReplyC++; }
      }
      M.lastMust = s;
    }
    return s;
  }
  async function checkSdd(s) {
    const clause = 'saved SDD: mappings only from acts (or carried), decisions as acted, nullEquivalents as typed';
    if (!s.json) { await fail(P1, c1, clause, 'download is not JSON', s.bytes.toString('utf8').slice(0, 100), 'SDD'); return; }
    const problems = [];
    const ms = s.json.mappings || []; const open = s.json.open || [];
    extras.sddMappings = (extras.sddMappings || 0) + ms.length;
    extras.savedNullIce = (extras.savedNullIce || 0) + ms.filter((m) => m.kind === 'attribute' && m.iceClass === null).length;
    for (const m of ms) {
      const d = dec().get(m.key);
      if (d && d.d === 'accept') {
        if (m.acceptance?.by !== d.by) problems.push(`${m.key}: acceptance.by ${JSON.stringify(m.acceptance?.by)} ≠ acted name ${JSON.stringify(d.by)}`);
        if (m.acceptance?.decision !== 'accepted') problems.push(`${m.key}: acceptance.decision ${JSON.stringify(m.acceptance?.decision)}`);
        const at = Date.parse(m.acceptance?.at || ''); if (!(at >= t0 - 5000 && at <= Date.now() + 5000)) problems.push(`${m.key}: acceptance.at ${m.acceptance?.at} not within the session`);
        // rc.3 review (CV-O3): the time of that Accept (CV-O2: set at the click; second precision), and that reply's
        // classes, rationale and provenance (R-S18: round, batch, promptSha256, proposalSha256 of its check report and
        // the sha256 of the report's bytes; the report is C-S4's, reconstructed by the CLI on the same paste and prompt)
        const inWin = ([w0, w1]) => at >= Math.floor(w0 / 1000) * 1000 && at <= w1;
        if (d.earlier?.length && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(m.acceptance?.at || '')) extras[inWin([d.t0, d.t1]) ? 'repeatActNewTime' : 'repeatActFirstTime'] = (extras[inWin([d.t0, d.t1]) ? 'repeatActNewTime' : 'repeatActFirstTime'] || 0) + 1;
        if (d.t0 != null && !(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(m.acceptance?.at || '') && [[d.t0, d.t1], ...(d.earlier || [])].some(inWin))) problems.push(`${m.key}: acceptance.at ${m.acceptance?.at} is not the time of its Accept (step ${d.step}, ${new Date(d.t0).toISOString()} – ${new Date(d.t1).toISOString()})`);
        if (d.mapping) {
          const rm = d.mapping.mapping; extras.acceptedChecked++;
          for (const fl of ['recordClass', 'referentClass', 'iceClass', 'relation', 'rationale']) if (fl in rm && JSON.stringify(m[fl]) !== JSON.stringify(rm[fl])) problems.push(`${m.key}: ${fl} ${JSON.stringify(m[fl])?.slice(0, 80)} ≠ ${JSON.stringify(rm[fl])?.slice(0, 80)} of the reply it was accepted on (checked at step ${d.mapping.step}, accepted at step ${d.step})`);
          const wantProv = { ...d.mapping.rep, checkReportSha256: d.mapping.reportSha };
          if (canon(m.provenance) !== canon(wantProv)) problems.push(`${m.key}: provenance ${JSON.stringify(m.provenance)} ≠ that of the reply it was accepted on (checked at step ${d.mapping.step}): ${JSON.stringify(wantProv)}`);
        } else extras.acceptedNoReply++;
        if (m.kind === 'attribute') {
          const want = (M.nullEq.get(m.key) || '').split(',').map((x) => x.trim()).filter(Boolean).sort();
          const got = m.nullEquivalents || [];
          if (JSON.stringify(got) !== JSON.stringify(want) && JSON.stringify(got) !== JSON.stringify([...new Set(want)])) problems.push(`${m.key}: nullEquivalents ${JSON.stringify(got)} ≠ typed ${JSON.stringify(want)}`);
        }
      } else if (d && d.d === 'reject') problems.push(`${m.key}: rejected by act but present as a mapping`);
      else {
        const cm = carried(m.key);
        if (!cm) problems.push(`${m.key}: mapping present with no act in this session and not carried (plan unchanged) from the previous SDD`);
        else if (canon(cm) !== canon(m)) problems.push(`${m.key}: carried mapping not byte-identical to the previous SDD's`);
        else extras.carriedVerified = (extras.carriedVerified || 0) + 1;
      }
    }
    // Completeness (R-S17): every slot the model expects to be carried (plan unchanged, previous acceptance, no
    // decision in this session) must be in `mappings`; its bytes are checked above. A dropped carry is a failure.
    for (const sl of M.skel?.slots || []) {
      if (dec().has(sl.key) || !carried(sl.key)) continue;
      if (!ms.some((m) => m.key === sl.key)) problems.push(`${sl.key}: carried (plan unchanged, previously accepted, no act in this session) but missing from mappings${open.includes(sl.key) ? ' (listed in open)' : ''}`);
    }
    for (const [k, d] of dec()) {
      const slot = M.skel?.slots?.some((x) => x.key === k); if (!slot) continue;
      if (d.d === 'accept' && !ms.some((m) => m.key === k)) problems.push(`${k}: accepted by act (step ${d.step}) but missing from the SDD`);
      if (d.d === 'reject' && !open.includes(k)) problems.push(`${k}: rejected by act but not in open`);
    }
    // rc.3 review (CV-O3): every other item in `open`: open = the slots neither accepted in this session nor carried
    if (M.skel?.slots) {
      const slots = M.skel.slots.map((x) => x.key);
      const mapped = new Set(slots.filter((k) => dec().get(k)?.d === 'accept' || (!dec().has(k) && carried(k))));
      const wantOpen = slots.filter((k) => !mapped.has(k)).sort(), gotOpen = [...open].sort();
      if (JSON.stringify(wantOpen) !== JSON.stringify(gotOpen)) problems.push(`open ${JSON.stringify(gotOpen).slice(0, 200)} ≠ the items neither accepted in this session nor carried ${JSON.stringify(wantOpen).slice(0, 200)}`);
      const extra = ms.filter((m) => !mapped.has(m.key)).map((m) => m.key); if (extra.length) problems.push(`mappings for items neither accepted in this session nor carried: ${extra.slice(0, 5).join(', ')}`);
    }
    if (problems.length) await fail(P1, c1, clause, problems.slice(0, 6).join(' | '), problems, 'model'); else pass(P1, c1, clause);
  }
  // v0.10: a save the page refused. If an E-ACC-RANGE row is shown inside an item, its key must fail R-S35 in the SDD
  // the model would save; C-S6 run by the CLI with the session's decisions (one name) must refuse on the same key; its
  // record joins the reliance set (the row's grounding, V-O3).
  async function rs35Refusal(entry) {
    const o = await observe(); const hits = o.items.filter((x) => x.rows.some((t) => /^E-ACC-RANGE\b/.test(norm(t))));
    if (!hits.length) return;
    extras.rs35.refused++; entry.result = `refused: E-ACC-RANGE on ${hits.map((x) => x.key).join(', ')}`;
    const fl = rs35(wouldSave()); const failing = new Set(fl.map((x) => x.key));
    const clause = '(v0.10) a refused save shows E-ACC-RANGE inside an item whose key fails R-S35 in the SDD the model would save';
    const wrong = hits.filter((x) => !failing.has(x.key));
    if (wrong.length || hits.length !== 1) await fail(P1, c1, clause, `rows on ${hits.map((x) => x.key).join(', ')}; failing keys in the model: ${[...failing].join(', ') || 'none'}`, hits.map((x) => x.key), [...failing]); else pass(P1, c1, clause);
    let cli = await cliAccept(); if (!cli || cli.skip) { extras.notes.push(`step ${step}: no C-S6 reconstruction (${cli?.skip || 'no skeleton'})`); return; }
    if (!(cli.code === 1 && stderrCode(cli.r)?.code === 'E-ACC-RANGE')) { // decisions on several replies of one round: one C-S6 act per reply (CV-O3)
      const seq = await cliAcceptSeq(); if (seq && !seq.skip) { cli = seq; extras.rs35.seqReconstructions = (extras.rs35.seqReconstructions || 0) + 1; }
    }
    for (const l of String(cli.r.stderr || '').split('\n').filter((x) => x.trim().startsWith('{'))) M.corpus.addJson('accept refusal (C-S6)', l);
    const e = stderrCode(cli.r);
    if (cli.code === 1 && e?.code === 'E-ACC-RANGE') {
      const same = hits.length === 1 && e.key === hits[0].key; extras.rs35[same ? 'cliSame' : 'cliOther']++;
      if (cli.order !== 'latest first') extras.notes.push(`step ${step}: C-S6 refused only ${cli.order === 'earliest first' ? 'with the earliest-cited report first' : `as a chain of one act per reply (${cli.order})`}`);
      if (same) pass(P1, c1, '(v0.10) the page refuses on the key C-S6 names'); else await fail(P1, c1, '(v0.10) the page refuses on the key C-S6 names', `page ${hits.map((x) => x.key).join(', ')}; C-S6 ${e.key}`, hits.map((x) => x.key), e.key);
    } else extras.notes.push(`step ${step}: C-S6 reconstruction did not refuse with E-ACC-RANGE (exit ${cli.code}, ${e?.code ?? 'no code'})`);
  }
  // CV-O3 (rc.3 review): "Each such decision is applied by C-S6 with its own reply, name and time". One C-S6 act cannot
  // take two replies of the same round for different keys (R-S18 takes a key's mapping from the covering report of the
  // highest round), so decisions made on several replies are reconstructed as a chain of acts, one per (reply, name), in
  // the order of their first act, each with --previous the one before. Keys decided in a later act are held open
  // (rejected) in the earlier ones, so every relation an intermediate act checks under R-S35 has both ends at their final
  // values: its failures are among the final SDD's. Its refusal record grounds the page's E-ACC-RANGE row (V-O3).
  const coversOf = new Map();
  const covers = (paste) => { if (!coversOf.has(paste)) { let ks = []; try { ks = (answerOf(readFileSync(paste, 'utf8'))?.mappings || []).map((m) => m?.key); } catch { } coversOf.set(paste, new Set(ks)); } return coversOf.get(paste); };
  async function cliAcceptSeq() {
    if (!M.skelPath || !M.invPath || !M.skel) return null;
    const ds = [...dec()].filter(([k]) => M.skel.slots.some((x) => x.key === k));
    if (ds.some(([, d]) => !d.mapping)) return { skip: 'a decision with no recorded report' };
    const groups = new Map();
    for (const [k, d] of ds) { const id = `${d.mapping.report}\u0000${d.by}`; const g = groups.get(id) || { report: d.mapping.report, paste: d.mapping.paste, by: d.by, step: d.step, items: [] }; g.step = Math.min(g.step, d.step); g.items.push({ key: k, decision: d.d }); groups.set(id, g); }
    const order = [...groups.values()].sort((a, b) => a.step - b.step);
    if (order.length < 2) return null;
    let prev = M.prevFile?.path ?? null; let last = null;
    for (let i = 0; i < order.length; i++) {
      const g = order[i]; const mine = new Set(g.items.map((x) => x.key));
      const held = [...new Set(order.slice(i + 1).flatMap((x) => x.items.map((it) => it.key)))].filter((k) => !mine.has(k));
      const reports = [[g.report, g.paste]];
      for (const k of held) if (![...reports].some(([, pp]) => covers(pp).has(k))) { const o = order.slice(i + 1).find((x) => x.items.some((it) => it.key === k)); if (o && !reports.some(([rp]) => rp === o.report)) reports.push([o.report, o.paste]); }
      const DF = f('decisions-seq.json'); writeFileSync(DF, JSON.stringify({ by: String(g.by).trim() || 'x', decisions: [...g.items, ...held.map((k) => ({ key: k, decision: 'reject' }))], nullEquivalents: {} }));
      const O = f('cli-sdd-seq.jsonld');
      const r = await sdd(['accept', M.skelPath, M.invPath, DF, ...reports.flatMap(([rp, pp]) => ['--checked', rp, pp]), ...(prev ? ['--previous', prev] : []), '--out', O], { netlog: NETLOG });
      last = { r, code: r.code, order: `act ${i + 1} of ${order.length}` };
      if (r.code !== 0) return last;
      prev = O;
    }
    return last;
  }
  async function cliAccept() { // C-S6 with the session's decisions under the current skeleton, one name for all
    if (!M.skelPath || !M.invPath || !M.skel) return null;
    const decisions = []; const reports = new Map(); // report path → { paste, step of the latest act citing it }
    for (const [k, d] of dec()) {
      if (!M.skel.slots.some((x) => x.key === k)) continue;
      decisions.push({ key: k, decision: d.d });
      if (d.mapping) { const was = reports.get(d.mapping.report); reports.set(d.mapping.report, { paste: d.mapping.paste, step: Math.max(was?.step ?? -1, d.step) }); }
      else if (d.d === 'accept') return { skip: `accepted ${k} with no recorded report` };
    }
    const DF = f('decisions.json'); writeFileSync(DF, JSON.stringify({ by: M.name.trim() || 'x', decisions, nullEquivalents: {} }));
    // R-S18 takes a key's mapping from its covering report with the highest round; two validated replies of the same
    // round (a reconsidered key covered by the first full prompt and by its own) tie, and the spec does not say which
    // wins. The page uses the proposal shown at the act (the latest). Latest-cited reports first, then the reverse.
    let last = null;
    for (const order of ['latest first', 'earliest first']) {
      const list = [...reports].sort((a, b) => (order === 'latest first' ? b[1].step - a[1].step : a[1].step - b[1].step));
      const O = f('cli-sdd.jsonld');
      const args = ['accept', M.skelPath, M.invPath, DF, ...list.flatMap(([rp, x]) => ['--checked', rp, x.paste]), ...(M.prevFile ? ['--previous', M.prevFile.path] : []), '--out', O];
      const r = await sdd(args, { netlog: NETLOG }); last = { r, code: r.code, order };
      if (r.code === 1 && stderrCode(r)?.code === 'E-ACC-RANGE') return last;
      if (reports.size < 2) break;
    }
    return last;
  }
  async function doReport(pasteText) { // match the page's report to a CLI check of the paste against a built prompt
    const o = await observe();
    if (o.status == null || PAGE_MESSAGES.has(norm(o.message))) return { none: true, message: o.message };
    const status = norm(o.status); const rows = o.rowsNear.map(norm).filter((x) => /^E-/.test(x)); const all = o.allRows.map(norm);
    const tried = [];
    for (const pool of [M.prompts, M.allPrompts.filter((p) => !M.prompts.includes(p))]) {
      for (const p of pool) {
        const r = await cliCheck(p, pasteText); if (!r.report) continue;
        const rep = r.report; const wantStatus = rep.status === 'validated' ? VALIDATED : rejectedText(rep.errors.length);
        const wantRows = rep.errors.map((e) => norm(rowText(e))); const wantWarn = rep.warnings.map((e) => norm(rowText(e)));
        tried.push({ batch: rep.batch, round: rep.round, status: rep.status, errors: wantRows.length, warnings: wantWarn.length });
        const pool = all.slice(); const warnOk = wantWarn.every((w) => { const k = pool.indexOf(w); if (k < 0) return false; pool.splice(k, 1); return true; });
        if (wantStatus === status && JSON.stringify(wantRows) === JSON.stringify(rows) && warnOk) {
          M.corpus.addJson('check report (C-S4)', r.text);
          if (rep.status === 'validated') for (const m of answerOf(pasteText)?.mappings || []) { if (m && m.iceClass === null) M.nullIce.add(m.key); if (m && m.key) lastValid().set(m.key, { mapping: m, report: r.reportPath, paste: r.pastePath, reportSha: sha(readFileSync(r.reportPath)), rep: { round: rep.round, batch: rep.batch, promptSha256: rep.promptSha256, proposalSha256: rep.proposalSha256 }, step }); }
          return { report: rep, prompt: p };
        }
      }
    }
    await fail(P3, c3, 'every text node is RV-O1 vocabulary, a fixed UI label, or a reliance-set substring', `the page's report (status ${JSON.stringify(status.slice(0, 80))}, ${rows.length} error rows, ${all.length} rows on page) equals no CLI check of the paste against a built prompt`, { status, rows: rows.slice(0, 5) }, tried);
    return { unmatched: true, status };
  }

  for (step = 0; step < seq.actions.length; step++) {
    const a = seq.actions[step]; const r = new Rng(`${seed}/a${step}`); const entry = { i: step, t: a.t, ...(a.order ? { order: a.order } : {}) }; trace.push(entry);
    try {
      switch (a.t) {
        case 'openSchema': {
          const v = schemas.variants.find((x) => x.tag === a.variant); entry.variant = a.variant;
          M.schema = v; M.schemaEpoch++; M.corpus.addJson(`input: schema ${a.variant}`, v.bytes.toString('utf8'));
          await fileInput('Open schema', v.bytes, `${a.variant}.json`); await cliOpen(); M.pendingSave = null; break;
        }
        case 'build': {
          if (a.budget) { await page.getByLabel('Budget (bytes)').fill(String(a.budget)); M.budget = String(a.budget); } entry.budget = M.budget || 'default';
          await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
          const o = await observe(); const shown = o.batches.map((b) => b.sha8);
          entry.batches = shown.length;
          if (!shown.length) { M.prompts = []; entry.result = o.message ? `message: ${o.message}` : 'no batch'; if (M.skelPath) { const ref = await cliPrompts(null); if (ref?.refusal) { for (const l of ref.refusal.split('\n').filter((x) => x.trim().startsWith('{'))) M.corpus.addJson('prompt refusal (C-S3)', l); } } break; }
          if (M.skelPath) { const ref = await cliPrompts(null); if (ref?.refusal) { for (const l of ref.refusal.split('\n').filter((x) => x.trim().startsWith('{'))) M.corpus.addJson('prompt refusal (C-S3)', l); } }
          const unchanged = M.prompts.length && JSON.stringify(M.prompts.map((p) => p.sha.slice(0, 8))) === JSON.stringify(shown);
          // which key set did the page prompt for? candidates; matched by the 8-hex prefixes shown
          const slotKeys = (M.skel?.slots || []).map((x) => x.key);
          const accepted = (k) => dec().get(k)?.d === 'accept' || (!dec().has(k) && carried(k));
          const cands = [null, slotKeys.filter((k) => !accepted(k)), slotKeys.filter((k) => !dec().has(k) && !carried(k)), M.plan ? slotKeys.filter((k) => [...(M.plan.changed || []), ...(M.plan.added || [])].includes(k)) : null, M.plan ? slotKeys.filter((k) => [...(M.plan.changed || []), ...(M.plan.added || [])].includes(k) && !accepted(k)) : null, slotKeys.filter((k) => dec().get(k)?.d !== 'accept')];
          cands.push(slotKeys.filter((k) => dec().get(k)?.d !== 'accept' && (!carried(k) || reconOpen(k))), slotKeys.filter((k) => !dec().has(k) && (!carried(k) || reconOpen(k))), slotKeys.filter((k) => dec().get(k)?.d !== 'accept' && (dec().has(k) || !carried(k) || reconOpen(k)))); // v0.10: a carried key not reconsidered counts as accepted; reconsidered with no decision, or rejected, as open
          const seen = new Set(); let match = null;
          for (const ks of cands) {
            if (ks && !ks.length) continue;
            const id = ks && ks.length !== slotKeys.length ? JSON.stringify(ks) : 'all'; if (seen.has(id)) continue; seen.add(id);
            const cp = await cliPrompts(id === 'all' ? null : ks); if (!cp || cp.refusal) continue;
            if (JSON.stringify(cp.shas.map((x) => x.slice(0, 8))) === JSON.stringify(shown)) { match = { cp, keys: id }; break; }
          }
          if (match) {
            M.corpus.addJson('prompt set (C-S3)', match.cp.setText);
            M.prompts = match.cp.texts.map((t, j) => ({ text: t, path: match.cp.paths[j], sha: match.cp.shas[j], skelPath: M.skelPath }));
            for (const p of M.prompts) M.corpus.addText('prompt (C-S3)', p.text);
            M.allPrompts.push(...M.prompts); entry.keys = match.keys === 'all' ? 'all' : `${JSON.parse(match.keys).length} keys`;
            const need = slotKeys.filter(reconOpen); // v0.10: a reconsidered key with no decision counts as open for Build prompt
            if (need.length) { const ks = match.keys === 'all' ? slotKeys : JSON.parse(match.keys); const miss = need.filter((k) => !ks.includes(k)); const cl = '(v0.10) a prompt built after Reconsider includes every reconsidered key with no decision (C-S3 --keys)'; if (miss.length) await fail(P1, c1, cl, `missing ${miss.join(', ')}`, ks, need); else pass(P1, c1, cl); }
          } else if (unchanged) { entry.keys = 'unchanged batches (no CLI prompt for this build: page kept the shown ones)';
          } else {
            await fail(P3, c3, 'every text node is RV-O1 vocabulary, a fixed UI label, or a reliance-set substring', `built prompt(s) ${JSON.stringify(shown)} match no CLI prompt for any candidate key set`, shown, [...seen]);
            // fall back: read the page's prompts through the clipboard (recorded) so the session can continue
            M.prompts = [];
            for (let j = 0; j < shown.length; j++) { const txt = await copyBatch(j); const p = f('page-prompt.txt'); writeFileSync(p, txt); M.prompts.push({ text: txt, path: p, sha: sha(Buffer.from(txt)), skelPath: M.skelPath }); }
            M.allPrompts.push(...M.prompts); entry.keys = 'unmatched (prompts read from clipboard)';
          }
          break;
        }
        case 'copy': {
          const n = lastObs?.batches.length || 0; if (!n) { entry.result = 'no batch'; break; }
          const j = r.int(0, n - 1); const txt = await copyBatch(j); entry.batch = j;
          const want = M.prompts[j]?.text; entry.result = want == null ? 'copied (no model prompt)' : txt === want ? 'copied = prompt' : 'copied ≠ prompt';
          if (want != null && txt !== want) extras.notes.push(`step ${step}: clipboard differs from the built prompt ${j} (PR-O6, not a V-O property)`);
          break;
        }
        case 'paste': {
          let j = M.prompts.length ? r.int(0, M.prompts.length - 1) : -1;
          let cp = null;
          if (a.kind === 'alt' && M.alt) { // v0.10: the reconsidered type with a referent class a carried relation does not admit
            const has = (p) => { try { return parsePrompt(p.text).data.some((d) => d.key === M.alt.type); } catch { return false; } };
            const jj = M.prompts.findIndex(has);
            if (jj >= 0) {
              j = jj; const obj = correctProposal(M.prompts[j].text, asg); const data = parsePrompt(M.prompts[j].text).data;
              for (const m of obj.mappings) {
                const d = data.find((x) => x.key === m.key);
                if (m.key === M.alt.type) m.referentClass = M.alt.cls;
                else if (d?.kind === 'containment' && (d.child === M.alt.type || d.container === M.alt.type)) m.relation = 'sdd:NoRelation';
                else if (d?.kind === 'reference' && (d.owner === M.alt.type || d.target === M.alt.type) && FREE_PROPS.length) m.relation = r.pick(FREE_PROPS).curie;
              }
              cp = { kind: 'alt', id: 'alt-referent (R-S35 probe)', expect: 'validated', text: toPaste(obj, 'fenced') };
            }
          }
          if (a.kind === 'multi' && M.multi) { // rc.3 segment: reply a, b or c (its own rationales; T's class and R's relation drawn per reply)
            const mu = M.multi; const has = (p) => { try { return parsePrompt(p.text).data.some((d) => d.key === mu.type); } catch { return false; } };
            const jj = M.prompts.findIndex(has);
            if (jj >= 0) {
              j = jj; const pr = pairFor(mu, a.reply, r.fork('pair')); const data = parsePrompt(M.prompts[j].text).data;
              const obj = correctProposal(M.prompts[j].text, asg, { rationale: (d) => `Reply ${a.reply}: generated mapping for ${d.kind}.` });
              for (const m of obj.mappings) {
                const d = data.find((x) => x.key === m.key);
                if (m.key === mu.type) { if (pr) m.referentClass = pr.c; }
                else if (m.key === mu.rel && pr) m.relation = pr.rel;
                else if (d?.kind === 'containment' && (d.child === mu.type || d.container === mu.type)) m.relation = 'sdd:NoRelation';
                else if (d?.kind === 'reference' && (d.owner === mu.type || d.target === mu.type) && FREE_PROPS.length) m.relation = r.pick(FREE_PROPS).curie;
              }
              cp = { kind: 'multi', id: `multi-reply ${a.reply} (rc.3: decisions over several replies)`, expect: 'validated', text: toPaste(obj, 'fenced') };
              entry.reply = a.reply; entry.pair = pr;
            }
          }
          cp ||= concretePaste(r.fork('paste'), a.kind === 'alt' || a.kind === 'multi' ? 'valid' : a.kind, j >= 0 ? M.prompts[j].text : null, asg);
          Object.assign(entry, { kind: cp.kind, id: cp.id, cls: cp.cls, batch: j, bytes: Buffer.byteLength(cp.text) });
          extras.pastes[cp.id] = (extras.pastes[cp.id] || 0) + 1;
          M.corpus.addPaste('input: paste', cp.text);
          await page.getByLabel('Paste reply').fill(cp.text); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle();
          const rep = await doReport(cp.text);
          if (rep.none) { entry.result = `no report (${rep.message})`; break; }
          if (rep.report) {
            entry.result = rep.report.status; if (cp.expect !== 'either' && cp.expect !== rep.report.status) extras.notes.push(`step ${step}: ${cp.id} expected ${cp.expect} under the spec, CLI and page both ${rep.report.status}`);
            if (rep.report.status === 'rejected') { if (M.pendingSave) M.pendingSave.rejected++; } else M.pendingSave = null;
            if (cp.kind === 'multi' && rep.report.status === 'validated') extras.multi.replies++;
          } else { entry.result = `unmatched: ${rep.status?.slice(0, 40)}`; if (/^Rejected:/.test(rep.status || '')) { if (M.pendingSave) M.pendingSave.rejected++; } else M.pendingSave = null; }
          break;
        }
        case 'accept': case 'reject': {
          let keys = visibleKeys(a.t);
          if (a.target === 'carried') { keys = keys.filter((k) => carried(k) && !dec().has(k)); entry.target = 'carried'; }
          if (a.target === 'alt-type') { const k0 = keys.filter((k) => k === M.alt?.type); keys = k0.length ? k0 : keys.filter(reconOpen); entry.target = a.target; }
          if (a.target === 'reconsidered') { keys = keys.filter(reconOpen); entry.target = a.target; }
          if (a.target === 'multi-type' || a.target === 'multi-rel') { const k0 = a.target === 'multi-type' ? M.multi?.type : M.multi?.rel; keys = keys.filter((k) => k === k0); entry.target = a.target; }
          if (!keys.length) { entry.result = a.target ? `no decidable ${a.target} item` : 'no decidable item'; break; }
          const key = r.pick(keys); entry.key = key; markCV();
          const before = dec().get(key);
          const tc0 = Date.now();
          await page.locator(`[data-testid="item"][data-key="${CSS_escape(key)}"]`).first().getByRole('button', { name: a.t === 'accept' ? 'Accept' : 'Reject', exact: true }).click(); await settle();
          const tc1 = Date.now();
          const now = (await observe()).items.find((x) => x.key === key)?.dec ?? '';
          // CV-O2: acceptance.at is set at the click; the model holds the click's wall-clock window
          // Which reply an act takes. CV-O2 / W-PRO1-Δ15: an item with no decision in this session (undecided,
          // reconsidered, or cleared) shows the latest validated reply that covers it. Reading (recorded; the spec does
          // not say which proposal a decided item shows): an item accepted in this session keeps showing the reply it was
          // accepted on, so a second act on it is made on that reply; a rejected item, which holds no mapping, shows the
          // latest validated reply that covers it (observed with two harness probes; screen and save agree).
          const mapping = before?.d === 'accept' ? before.mapping : (lastValid().get(key) || null);
          const want = { d: a.t, by: M.name, step, epoch: M.schemaEpoch, mapping, t0: tc0, t1: tc1 };
          // Reading (recorded): an act that repeats the decision held (same decision, name and reply) changes nothing,
          // so `at` may stay the first act's time; both readings are admitted and counted (extras.repeatAct*).
          if (before && before.d === a.t && before.mapping === mapping && String(before.by).trim() === M.name.trim() && before.t0 != null) { want.earlier = [...(before.earlier || []), [before.t0, before.t1]]; extras.repeatActs = (extras.repeatActs || 0) + 1; }
          const variants = [decText(want), decText({ ...want, by: M.name.trim() })];
          if (variants.includes(now)) { dec().set(key, now === variants[0] ? want : { ...want, by: M.name.trim() }); entry.result = now; }
          else entry.result = `no change (${JSON.stringify(now)})`;
          if (a.target === 'carried' && variants.includes(now)) extras.carriedAccepts++;
          if ((a.target === 'multi-type' || a.target === 'multi-rel') && variants.includes(now)) extras.multi.decided[`${a.t} ${a.target.slice(6)}`]++;
          break;
        }
        case 'acceptAll': {
          markCV();
          const btn = page.getByRole('button', { name: /^Accept all \d+ validated$/ });
          // v0.10 (CV-O2 as amended at 19f2ec5): a reconsidered item with no decision in this session is decided by its
          // carried record; Accept all N validated neither counts nor takes it. Counted against the rows before the click:
          // N may not exceed the undecided rows that show Accept and are not reconsidered (no button: N = 0).
          const pre = lastObs?.items || []; const reconPre = pre.filter((x) => reconOpen(x.key) && x.acts.accept).map((x) => x.key);
          const eligible = pre.filter((x) => x.acts.accept && !dec().has(x.key) && !isRecon(x.key)).length;
          if (!(await btn.count())) { entry.result = 'no bulk button'; if (reconPre.length) { extras.bulkWithReconsidered = (extras.bulkWithReconsidered || 0) + 1; pass(P1, c1, '(v0.10) Accept all N validated does not count a reconsidered item with no decision'); } break; }
          const label = (await btn.first().textContent()).trim(); const N = Number(label.match(/\d+/)[0]); entry.N = N;
          if (reconPre.length) {
            extras.bulkWithReconsidered = (extras.bulkWithReconsidered || 0) + 1; const cl = '(v0.10) Accept all N validated does not count a reconsidered item with no decision';
            if (N > eligible) await fail(P1, c1, cl, `label ${JSON.stringify(label)}: ${eligible} undecided, not reconsidered row(s) show Accept; reconsidered with no decision: ${reconPre.join(', ')}`, N, `≤ ${eligible}`); else pass(P1, c1, cl);
          }
          await btn.first().click(); await settle();
          const dlg = page.getByRole('dialog');
          if (!(await dlg.count())) { entry.result = 'no dialog'; break; }
          const dtext = norm(await dlg.first().textContent()); entry.dialog = dtext.slice(0, 80);
          await checkAll({ t: 'acceptAll (dialog open)' }); // the open confirmation is a screen state too
          const beforeItems = lastObs.items;
          const carriedBefore = beforeItems.filter((x) => carried(x.key) && !dec().has(x.key)); // PR-O1(a): the bulk act must leave these alone (v0.10 as amended: reconsidered ones too)
          const tc0 = Date.now();
          await dlg.first().getByRole('button', { name: a.confirm ? 'Confirm' : 'Cancel', exact: true }).click(); await settle();
          const tc1 = Date.now();
          entry.confirm = a.confirm;
          if (!a.confirm) break;
          const after = (await observe()).items; const changed = [];
          for (const it of after) { const b = beforeItems.find((x) => x.key === it.key); if ((b?.dec ?? '') !== (it.dec ?? '')) changed.push(it); }
          const want = `Accepted by ${M.name}`, wantT = `Accepted by ${M.name.trim()}`;
          const okAll = changed.every((it) => it.dec === want || it.dec === wantT);
          if (!okAll || changed.length > N) await fail(P1, c1, 'decision texts change only on CV-O2 acts, only for named keys', `Accept all ${N}: ${changed.length} row(s) changed: ${JSON.stringify(changed.slice(0, 4))}`, changed.map((x) => [x.key, x.dec]), `≤ ${N} rows → ${want}`);
          for (const it of changed) if (it.dec === want || it.dec === wantT) { if (recon().has(it.key)) extras.bulkTookReconsidered++; dec().set(it.key, { d: 'accept', by: it.dec === want ? M.name : M.name.trim(), step, epoch: M.schemaEpoch, mapping: lastValid().get(it.key) || null, t0: tc0, t1: tc1 }); }
          entry.result = `${changed.length} accepted`;
          if (carriedBefore.length) {
            extras.bulkWithCarried++; entry.carriedPresent = carriedBefore.length;
            const touched = carriedBefore.filter((b) => (after.find((x) => x.key === b.key)?.dec ?? '') !== (b.dec ?? ''));
            if (touched.length) await fail(P1, c1, 'decision texts change only on CV-O2 acts, only for named keys', `Accept all ${N} changed ${touched.length} carried mapping(s), which keep their original records (PR-O1(a))`, touched.map((x) => [x.key, x.dec]), 'carried rows unchanged');
            const rt = carriedBefore.filter((b) => recon().has(b.key));
            if (rt.length) { const cl = '(v0.10) Accept all N validated does not take a reconsidered item with no decision'; const took = touched.filter((x) => recon().has(x.key)); if (took.length) await fail(P1, c1, cl, `took ${took.map((x) => x.key).join(', ')}`, took.map((x) => [x.key, x.dec]), 'unchanged'); else pass(P1, c1, cl); }
            else extras.carriedKeptByBulk += carriedBefore.length;
          }
          break;
        }
        case 'name': markCV(); M.corpus.addText('input: typed name', a.value); await page.getByLabel('Your name').fill(a.value); M.name = a.value; entry.value = a.value; break;
        case 'nullEq': {
          const its = (lastObs?.items || []).filter((x) => x.ne != null); if (!its.length) { entry.result = 'no attribute item'; break; }
          markCV(); const it = r.pick(its); entry.key = it.key; entry.text = a.text;
          await page.locator(`[data-testid="item"][data-key="${CSS_escape(it.key)}"]`).first().getByLabel('Null-equivalents').fill(a.text); await settle();
          M.nullEq.set(it.key, a.text); M.corpus.addText('input: typed null-equivalents', a.text); break;
        }
        case 'save': await doSave(entry, a); break;
        case 'reconsider': { // v0.10 CV-O2
          const keys = visibleKeys('reconsider'); if (!keys.length) { entry.result = 'no Reconsider button'; break; }
          const kinds = new Map((M.skel?.slots || []).map((x) => [x.key, x.kind])); let key;
          const inPrompts = new Set(M.prompts.flatMap((p) => { try { return parsePrompt(p.text).data.map((d) => d.key); } catch { return []; } }));
          if (a.target === 'uncovered') { const un = keys.filter((k) => !inPrompts.has(k)); key = r.pick(un.length ? un : keys); }
          else if (a.target === 'type') {
            const types = keys.filter((k) => kinds.get(k) === 'type'); const cons = types.map((k) => ({ k, need: constrainingNeeds(k) })).filter((x) => x.need.length);
            if (cons.length) { const pick = r.pick(cons); key = pick.k; const failing = NON_ICE_CLASSES.filter((c) => pick.need.some((d) => !isOrDescends(c, d))); M.alt = failing.length ? { type: key, cls: r.pick(failing) } : null; }
            else key = r.pick(types.length ? types : keys);
          } else if (a.target === 'carried') { const nt = keys.filter((k) => kinds.get(k) !== 'type'); key = r.pick(nt.length ? nt : keys); }
          else if (a.target === 'multi') { // rc.3 segment: a carried type that a carried relation connects
            const types = keys.filter((k) => kinds.get(k) === 'type'); const conn = types.filter((k) => carried(k) && [...ends()].some(([rk, [x, y]]) => (x === k || y === k) && carried(rk) && !dec().has(rk)));
            key = r.pick(conn.length ? conn : types.length ? types : keys);
          }
          else key = r.pick(keys);
          entry.key = key; entry.target = a.target; markCV(); const hadPrompts = (lastObs?.batches.length || 0) > 0;
          await page.locator(`[data-testid="item"][data-key="${CSS_escape(key)}"]`).first().getByRole('button', { name: 'Reconsider', exact: true }).click(); await settle();
          const o = await observe(); const it = o.items.find((x) => x.key === key); const cm = carried(key);
          if (cm && norm(it?.dec ?? '') === norm(reconText(cm.acceptance.by))) {
            const set = [key];
            if (kinds.get(key) === 'type') for (const [k, [x, y]] of ends()) if ((x === key || y === key) && carried(k) && !dec().has(k)) set.push(k); // its carried relations; not its attributes
            for (const k of set) recon().set(k, recon().get(k) === 'cleared' ? 'either' : 'reconsidering');
            extras.reconsiders++; entry.result = `reconsidering ${set.length}`; if (M.alt?.type === key) entry.alt = M.alt.cls;
            if (a.target === 'multi' && kinds.get(key) === 'type') { M.multi = planMulti(key, r.fork('multi')); entry.multi = { rel: M.multi.rel, pairs: M.multi.pairs.length, failingPairs: M.multi.failing.length }; extras.multi.orders[a.order] = (extras.multi.orders[a.order] || 0) + 1; }
            // Reading: the notice is required when the shown prompts do not hold a reconsidered key (its text: "no
            // longer cover every open item"); CV-O2's sentence ("if prompts were built before a Reconsider act") read
            // literally would require it always. Where the prompts already hold every reconsidered key, either is
            // accepted and counted (extras.staleWhenCovered / quietWhenCovered).
            // CV-O2 as amended at 19f2ec5: the notice is required when the prompts built before the act do not include a
            // reconsidered key that no validated reply of this session covers. Otherwise either is accepted and counted
            // (extras.staleWhenCovered / quietWhenCovered).
            const uncovered = set.filter((k) => !inPrompts.has(k) && !lastValid().has(k));
            if (hadPrompts && uncovered.length) { const cl = '(v0.10) prompts built before a Reconsider act that lack a reconsidered key no validated reply covers are marked stale'; extras.staleRequired = (extras.staleRequired || 0) + 1; if (norm(o.stale || '') === STALE) pass(P1, c1, cl); else await fail(P1, c1, cl, `after Reconsider ${key} (${uncovered.join(', ')}: not in the shown prompts, no validated reply): prompts-stale ${JSON.stringify(o.stale)}`, o.stale, STALE); }
            else if (hadPrompts) { const k2 = norm(o.stale || '') === STALE ? 'staleWhenCovered' : 'quietWhenCovered'; extras[k2] = (extras[k2] || 0) + 1; }
          } else entry.result = `no change (${JSON.stringify(it?.dec ?? null)})`;
          break;
        }
        case 'keep': { // v0.10 CV-O2: per item, undoes Reconsider on an item with no decision in this session
          const keys = visibleKeys('keep'); if (!keys.length) { entry.result = 'no Keep as carried button'; break; }
          const key = r.pick(keys); entry.key = key; markCV();
          await page.locator(`[data-testid="item"][data-key="${CSS_escape(key)}"]`).first().getByRole('button', { name: 'Keep as carried', exact: true }).click(); await settle();
          const it = (await observe()).items.find((x) => x.key === key); const cm = carried(key);
          if (cm && it?.dec === `Accepted by ${cm.acceptance.by}`) { recon().delete(key); extras.keeps++; entry.result = 'kept as carried'; }
          else entry.result = `no change (${JSON.stringify(it?.dec ?? null)})`;
          break;
        }
        case 'clear': { // v0.10 CV-O2: removes this session's decision on the item
          const keys = visibleKeys('clear'); if (!keys.length) { entry.result = 'no Clear decision button'; break; }
          const rk = a.target === 'reconsidered' ? keys.filter((k) => recon().has(k)) : a.target === 'fresh' ? keys.filter((k) => !carried(k)) : []; const key = r.pick(rk.length ? rk : keys); entry.target = a.target; entry.key = key; markCV();
          await page.locator(`[data-testid="item"][data-key="${CSS_escape(key)}"]`).first().getByRole('button', { name: 'Clear decision', exact: true }).click(); await settle();
          const it = (await observe()).items.find((x) => x.key === key); const cm = carried(key);
          if (norm(it?.dec ?? '') === norm(cm ? carriedText(cm.acceptance.by) : '')) { dec().delete(key); if (cm) recon().set(key, 'cleared'); extras.clears++; entry.result = 'cleared'; }
          else entry.result = `no change (${JSON.stringify(it?.dec ?? null)})`;
          break;
        }
        case 'reloadFromSaved': {
          await load(true); const keepSaved = saved.length;
          M = fresh(); seedCorpus(); entry.result = 'reloaded';
          if (keepSaved) { const s = a.pick === 'first' ? saved[0] : r.pick(saved); entry.file = s.name; await openPrev(s.bytes, s.name, s.json, s.path); }
          else entry.result = 'reloaded (no saved file yet)';
          break;
        }
        case 'openPrevious': {
          let bytes, name, json, path;
          if (a.source === 'saved' && saved.length) { const s = r.pick(saved); ({ bytes, name, json, path } = s); }
          else if (a.source === 'foreign-context') { const base = saved.length ? r.pick(saved).bytes.toString('utf8') : readFileSync(W('minimal/sdd.jsonld'), 'utf8'); bytes = Buffer.from(base.replace(CTX, 'https://example.org/ctx.jsonld')); name = 'foreign.jsonld'; path = f('foreign.jsonld'); writeFileSync(path, bytes); json = JSON.parse(bytes); }
          else { bytes = readFileSync(W('minimal/sdd.jsonld')); name = 'witness-sdd.jsonld'; path = W('minimal/sdd.jsonld'); json = JSON.parse(bytes); }
          entry.source = a.source === 'saved' && !saved.length ? 'witness (no saved file)' : a.source; entry.file = name;
          await openPrev(bytes, name, json, path); break;
        }
      }
    } catch (e) { entry.error = e.message.split('\n')[0].slice(0, 200); extras.notes.push(`step ${step} ${a.t}: harness error ${entry.error}`); }
    try { await checkAll(a); } catch (e) { extras.notes.push(`step ${step}: observe error ${e.message.split('\n')[0].slice(0, 160)}`); }
  }
  async function openPrev(bytes, name, json, path) {
    M.corpus.addJson('input: previous SDD', bytes.toString('utf8'));
    await fileInput('Open previous SDD', bytes, name); M.pendingSave = null;
    if (json && json['@context'] === CTX) { M.prevFile = { json, path }; if (M.schema) await cliOpen(); }
    else { // refusal: the CLI's rerun gives the R-S16 refusal (E-CTX-EXTERNAL); its record is the artifact
      if (M.schema) { const S = f('schema.json'); writeFileSync(S, M.schema.bytes); const rr = await sdd(['rerun', S, path, '--out-dir', f('rerun-x')], { netlog: NETLOG }); M.corpus.addText('rerun refusal (C-S7)', rr.stderr); }
      else { const rr = await sdd(['skeleton', path], { netlog: NETLOG }); M.corpus.addText('context refusal', rr.stderr); }
      M.corpus.addText('R-S21 message', "The file's @context is not the bundled SDD context."); // R-S21's template text for a refusal outside a report (RV-O4)
    }
  }
  async function copyBatch(j) { // the clipboard is shared by the parallel browser contexts: serialise copies
    const prev = CLIP_LOCK; let release; CLIP_LOCK = new Promise((r) => { release = r; }); await prev;
    try { return await copyBatchLocked(j); } finally { release(); }
  }
  async function copyBatchLocked(j) {
    await page.evaluate(() => navigator.clipboard.writeText(''));
    const b = page.locator('[data-testid="batch"]').nth(j);
    await b.getByRole('button', { name: /^Copy (repair )?prompt$/ }).click();
    await page.waitForFunction(() => navigator.clipboard.readText().then((t) => t.length > 0), null, { timeout: 5000 });
    return page.evaluate(() => navigator.clipboard.readText());
  }
  await context.close();
  // A designated carried-mapping session (g2.mjs CARRY_PREFIX) must have exercised its carry: a bulk act with
  // carried mappings present, a per-item Accept on a carried mapping, and a save with carried mappings verified.
  if (carriedSession) {
    const missing = [!extras.bulkWithCarried && 'no Accept all with carried mappings present', !extras.carriedAccepts && 'no per-item Accept on a carried mapping', !extras.carriedVerified && 'no saved carried mapping verified'].filter(Boolean);
    P1.check(c1, 'designated carried-mapping session exercises bulk, per-item and saved carry', missing.length ? missing.join('; ') : true, { trace: trace.slice(0, 16).map((e) => `${e.t}=${e.result ?? ''}`) });
    const missing10 = [!extras.reconsiders && 'no effective Reconsider', !extras.keeps && 'no effective Keep as carried', !extras.clears && 'no effective Clear decision'].filter(Boolean);
    const mu = extras.multi; const dt = mu.decided['accept type'] + mu.decided['reject type'], dr = mu.decided['accept rel'] + mu.decided['reject rel'];
    const missingM = [mu.replies < 2 && `${mu.replies} validated repl(ies) in the two-reply segment`, !dt && 'no decision on the reconsidered type', !dr && 'no decision on a relation connecting it', !mu.savesVerified && !mu.refusedRs35 && 'no save after the decisions'].filter(Boolean);
    P1.check(c1, '(rc.3) designated carried-mapping session decides a type and a relation connecting it over two or more validated replies', missingM.length ? missingM.join('; ') : true, { trace: trace.filter((e) => e.order || e.reply || e.multi || /^multi/.test(e.target || '')).map((e) => `${e.t}${e.target ? ':' + e.target : ''}${e.reply ? ':' + e.reply : ''}=${e.result ?? ''}`) });
    P1.check(c1, '(v0.10) designated carried-mapping session performs Reconsider, Keep as carried and Clear decision', missing10.length ? missing10.join('; ') : true, { trace: trace.slice(12, 28).map((e) => `${e.t}${e.target ? ':' + e.target : ''}=${e.result ?? ''}`) });
  }
  P1.end(c1); P2.end(c2); P3.end(c3);
  if (!KEEP && c1.ok && c2.ok && c3.ok) rmSync(dir, { recursive: true, force: true });
  return { seed, len: seq.len, schemaMaxTypes: schemas.maxTypes, ok: { 'V-O1': c1.ok, 'V-O2': c2.ok, 'V-O3': c3.ok }, trace, extras, saves: saved.length };
}
const CSS_escape = (s) => s.replace(/["\\]/g, '\\$&');

// ---------- run ----------
const t0 = Date.now();
if (!existsSync(join(DIST, 'index.html'))) { console.error('dist/index.html missing: run node tools/build-site.mjs'); process.exit(2); }
const server = await serve(); BASE = `http://127.0.0.1:${server.address().port}/`;
browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
const env = { node: process.version, os: `${platform()} ${release()} ${arch()}`, cpu: cpus()[0]?.model, cpuCount: cpus().length, memoryBytes: totalmem(), chromium: browser.version(), playwright: '1.56.1', runnerImage: process.env.ImageOS ? `${process.env.ImageOS} ${process.env.ImageVersion || ''}`.trim() : null, page: 'dist/ served on 127.0.0.1', distSha256: sha(readFileSync(join(DIST, 'index.html'))), jobs: JOBS, startedAt: new Date().toISOString() };
console.log(`V-O1–V-O3: n=${N} seed=${TAG} jobs=${JOBS} Chromium ${env.chromium}`);
const sessions = []; let next = FROM; let done = 0;
async function worker() {
  while (next < FROM + N) {
    const i = next++;
    let res;
    try { res = await runSession(i); } catch (e) { res = { seed: `${TAG}/V-O/${i}`, crashed: e.message.split('\n')[0] }; console.log(`session ${i} crashed: ${res.crashed}`); }
    sessions.push(res); done++;
    if (done % 10 === 0 || done === N) console.log(`${done}/${N} sessions  ${Math.round((Date.now() - t0) / 1000)} s  fails V-O1 ${P1.caseFail} V-O2 ${P2.caseFail} V-O3 ${P3.caseFail}`);
    if (OUT && done % 25 === 0) write(false);
  }
}
/** rc.3 UX review: in how many sessions (and observed steps) each new fixed text was shown, and the refusal texts seen. */
function uxSummary() {
  const acc = { sessions: {}, steps: {}, groundedRefusalNodes: 0, refusalTexts: {} };
  for (const s of sessions) { const u = s.extras?.ux; if (!u) continue; for (const k of ['saveRefusal', 'saveRefusalProblem', 'saveRefusalNotRecorded', 'saveRefusalOther', 'saveRefusalRowGone', 'reconsiderNext', 'reopened']) { acc.steps[k] = (acc.steps[k] || 0) + (u[k] || 0); acc.sessions[k] = (acc.sessions[k] || 0) + (u[k] ? 1 : 0); } acc.groundedRefusalNodes += u.groundedRefusalNodes || 0; for (const t of Object.keys(u.refusalTexts || {})) acc.refusalTexts[t] = (acc.refusalTexts[t] || 0) + 1; }
  return acc;
}
function write(final) {
  const netlog = existsSync(NETLOG) ? readFileSync(NETLOG, 'utf8').split('\n').filter(Boolean) : [];
  const out = {
    environment: { ...env, finishedAt: new Date().toISOString(), runtimeSeconds: Math.round((Date.now() - t0) / 1000) },
    command: `node harness/props/v-o.mjs ${process.argv.slice(2).join(' ')}`, seedTag: TAG, nRequested: N, nCompleted: done, final,
    cli: { calls: stats.calls, ms: Math.round(stats.ms), netguardLogLines: netlog.length, netguardLog: netlog.slice(0, 20) },
    fixedLabelsBeyondRvO1: { pageMessages: [...PAGE_MESSAGES], contractLabels: [...CONTRACT_LABELS], rvO1CountTemplates: 'checked against the previous SDD and RerunPlan list lengths (D2)', rvO4FixedMessages: RVO4_FIXED, v010: { decisionTemplates: [reconText('{name}'), carriedText('{name}')], notices: [STALE, WITHDRAWN] }, rc3UxReview: { reconsiderNext: RECONSIDER_NEXT, saveRefusal: [refusalReason('{key}', '{message}', '{code}') + ' + link ' + refusalLink('{key}'), refusalProblem('{key}', '{code}') + ' (a row with no message) + link ' + refusalLink('{key}'), refusalNotRecorded('{key}') + ' + link ' + refusalLink('{key}')], reopened: REOPENED }, templates: ['Batch {i} of {n}', 'Accept all {N} validated', '{8 hex} (prompt or saved-file sha256 prefix)', '{n} bytes (prompt byte count)', 'sdd-YYYYMMDDTHHMMSSZ.jsonld', 'Saved as a new download: {filename}'], staticPage: 'every text node of the page as loaded' },
    properties: [P1.json(), P2.json(), P3.json()],
    unknownTexts: sessions.reduce((acc, s) => { for (const [k, v] of Object.entries(s.extras?.unknownTexts || {})) acc[k] = (acc[k] || 0) + v; return acc; }, {}),
    pasteMix: sessions.reduce((acc, s) => { for (const [k, v] of Object.entries(s.extras?.pastes || {})) acc[k] = (acc[k] || 0) + v; return acc; }, {}),
    actionMix: sessions.reduce((acc, s) => { for (const e of s.trace || []) acc[e.t] = (acc[e.t] || 0) + 1; return acc; }, {}),
    pr3Comparisons: sessions.reduce((a, s) => a + (s.extras?.pr3 || 0), 0),
    observationCounts: sessions.reduce((acc, s) => { const o = s.extras?.obs || {}; for (const k of Object.keys(o)) acc[k] = (acc[k] || 0) + o[k]; acc.sddMappingsChecked = (acc.sddMappingsChecked || 0) + (s.extras?.sddMappings || 0); acc.carriedMappingsVerified = (acc.carriedMappingsVerified || 0) + (s.extras?.carriedVerified || 0); acc.carriedScenarioSessions = (acc.carriedScenarioSessions || 0) + (s.extras?.carriedSession ? 1 : 0); acc.sessionsWithCarriedVerified = (acc.sessionsWithCarriedVerified || 0) + (s.extras?.carriedVerified ? 1 : 0); acc.bulkActsWithCarriedPresent = (acc.bulkActsWithCarriedPresent || 0) + (s.extras?.bulkWithCarried || 0); acc.carriedLeftAloneByBulk = (acc.carriedLeftAloneByBulk || 0) + (s.extras?.carriedKeptByBulk || 0); acc.perItemAcceptsOnCarried = (acc.perItemAcceptsOnCarried || 0) + (s.extras?.carriedAccepts || 0); acc.noneAssertedTextsGrounded = (acc.noneAssertedTextsGrounded || 0) + (s.extras?.noneAsserted || 0); acc.savedNullIceMappings = (acc.savedNullIceMappings || 0) + (s.extras?.savedNullIce || 0); for (const k of ['reconsiders', 'keeps', 'clears', 'bulkTookReconsidered', 'bulkWithReconsidered', 'staleRequired', 'staleWhenCovered', 'quietWhenCovered']) acc[k] = (acc[k] || 0) + (s.extras?.[k] || 0); for (const [k, v] of Object.entries(s.extras?.rs35 || {})) acc['rs35.' + k] = (acc['rs35.' + k] || 0) + v; return acc; }, {}),
    outcomes: sessions.reduce((acc, s) => { for (const e of s.trace || []) if (e.t === 'paste' || e.t === 'save' || e.t === 'accept' || e.t === 'reject') { const k = `${e.t}: ${String(e.result || e.error || '').replace(/sdd-\d+T\d+Z\.jsonld [0-9a-f]+/, 'file').replace(/by .*/, 'by …').slice(0, 40)}`; acc[k] = (acc[k] || 0) + 1; } return acc; }, {}),
    rc3Decisions: sessions.reduce((acc, s) => {
      const mu = s.extras?.multi; if (!mu) return acc;
      for (const [k, v] of Object.entries(mu.orders)) acc.orders[k] = (acc.orders[k] || 0) + v;
      for (const [k, v] of Object.entries(mu.decided)) acc.decided[k] = (acc.decided[k] || 0) + v;
      for (const k of ['replies', 'savesVerified', 'refusedRs35', 'sameAfterReplyC', 'gapCaseSaved']) acc[k] += mu[k];
      acc.gapPairSessions += s.trace?.some((e) => e.pair?.failsCarried) ? 1 : 0;
      for (const k of ['repeatActs', 'repeatActNewTime', 'repeatActFirstTime']) acc[k] = (acc[k] || 0) + (s.extras[k] || 0);
      acc.acceptedChecked += s.extras.acceptedChecked || 0; acc.acceptedNoReply += s.extras.acceptedNoReply || 0; acc.notRecordedShown += s.extras.notRecorded || 0;
      return acc;
    }, { orders: {}, decided: {}, replies: 0, gapCaseSaved: 0, savesVerified: 0, refusedRs35: 0, sameAfterReplyC: 0, gapPairSessions: 0, acceptedChecked: 0, acceptedNoReply: 0, notRecordedShown: 0 }),
    rc3UxTexts: uxSummary(),
    injectFaults: INJECT,
    sessions: sessions.map((s) => ({ seed: s.seed, len: s.len, schemaMaxTypes: s.schemaMaxTypes, ok: s.ok, crashed: s.crashed, saves: s.saves, notes: s.extras?.notes?.slice(0, 20), trace: s.trace })),
  };
  writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
}
await Promise.all(Array.from({ length: JOBS }, worker));
await browser.close(); server.closeAllConnections(); server.close();
if (OUT) write(true);
const crashed = sessions.filter((s) => s.crashed).length;
console.log(`\nV-O1 ${P1.casePass}/${P1.cases} · V-O2 ${P2.casePass}/${P2.cases} · V-O3 ${P3.casePass}/${P3.cases} · crashed ${crashed} · ${Math.round((Date.now() - t0) / 1000)} s · CLI calls ${stats.calls}`);
console.log(`  rc.3 UX texts: ${JSON.stringify(uxSummary())}`);
for (const P of [P1, P2, P3]) for (const [k, v] of Object.entries(P.clauses)) console.log(`  ${P.id}  ${v.fail ? 'FAIL' : 'pass'}  ${k}: ${v.pass} pass, ${v.fail} fail`);
process.exit(P1.caseFail + P2.caseFail + P3.caseFail + crashed ? 1 : 0);
