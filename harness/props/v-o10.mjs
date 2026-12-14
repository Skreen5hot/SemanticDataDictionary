// V-O1, V-O2, V-O3 of spec/sdd-operator.md v1.0 §9 over G2 sessions with v1.0's acts, driving the built page
// (dist/index.html) as a black box through Playwright/Chromium, located only through harness/UI-CONTRACT.md (its v1.0
// rows). Written by the judge (Claude, an agent, at the direction of Aaron Damiano, registrar) from the operator spec
// v1.0 and UI-CONTRACT only; it shares no code with src/ or site/.
//
// Why a second file: harness/props/v-o.mjs (v0.10) draws replies of proposal v2, which the v1.0 page rejects (SDD R-S13
// v1.0: a reply names things); every one of its sessions would hold no decision. This file draws v1.0 replies (the
// judge's G4, harness/props/g4.mjs) and v1.0's acts: Confirm assessed, Merge with…, Split…, the Relation chooser and
// Reject thing, besides Accept, Reject, Accept all, Clear decision, the name, null-equivalents, Reconsider and Keep as
// carried; two or more validated replies (one per batch, with Lines per batch drawn so a session has 1 to 3 batches),
// decided in drawn order; and, every tenth session, a carried-mapping session over a previous SDD of this release.
//
//   node harness/props/v-o10.mjs --n 300 --seed <tag> --out <file> [--jobs k] [--from i]
//
// Seeds: session i has seed `<tag>/V-O/<i>`; schema, replies and every choice derive from it.
//
// V-O1 (per step): a step that is not a CV-O2 act leaves every decision text, the name field, every null-equivalents
//   field, every chooser's value, every confirmation, merge note and split as they were; an act changes only what it
//   names (Accept/Reject/Clear on an item: that item; Accept all N: N undecided items; Confirm assessed: that thing's
//   confirmation; Relation: that item's chooser; Merge/Split: a merge note or split block, and a relation the move no
//   longer fits may be cleared (CV-O2's relation-cleared text); Reject thing: the items about that thing). Per save: the
//   saved SDD records exactly the decisions held (CV-O3 v1.0): each mapping accepted in the session with its reply's
//   classes, role, rationale, provenance (the CLI's C-S4 report on the same prompt and paste), the name and a time
//   within its Accept's window, and the relation chosen (or null); each carried mapping not decided again and not
//   touched by a thing act byte-identical; `open` every other slot; each thing a saved mapping names present, with its
//   reply's class and label unless a merge or split acted on it, and as its `confirmation` the name and time of its
//   Confirm assessed act; no thing classed as information content without a confirmation; no relation outside the
//   chooser's candidates at the act. After a rejected paste with no act since the last save, the next save is
//   byte-identical to it (PR-O3(a)). A refused save downloads nothing and shows a refusal. A save after another
//   previous SDD is opened than the one the prompts name downloads nothing (E-ACC-MISMATCH).
// V-O2: the request log after load is empty; the CLI reconstruction's netguard.log is reported.
// V-O3 (per step): every visible quoted text node is a substring of the reliance set (schema, inventory, skeleton, the
//   prompts, pastes, the CLI's check reports, term list, previous and saved SDDs, typed names and null-equivalents);
//   every unquoted text, as its element's text with quoted parts as {q}, is a fixed UI text (the page as loaded, the
//   spec's and UI-CONTRACT's texts, RV-O1 templates); no element is created from a paste; PR-O4(b)'s words outside
//   quoted elements only in decision texts.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync, statSync, mkdtempSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, resolve } from 'node:path';
import { tmpdir, cpus, release, platform, arch } from 'node:os';
import { Rng } from './rng.mjs';
import { g1 } from './g1.mjs';
import { k2Paste, k2Schema } from './k2.mjs';
import { Assignment, toPaste } from './proposal.mjs';
import { G4, parsePromptV4, mutate, MUTATIONS } from './g4.mjs';
import { sdd, ROOT, setParallelism, stats } from './run.mjs';
import { sha, canon, Prop } from './common.mjs';
import { isIce, label as termLabel } from '../../tools/lib/things-spec.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N0 = Number(arg('--n', '300')), FROM = Number(arg('--from', '0'));
// Task E: the judge's Task D sessions of the page defects fixed since (m6/judge.md D6.1, D8; m6/builder-fix.md), named
// regressions under seed m4-v1.0-vo: every n = 300 run with that seed runs them (they are sessions 0-299), and
// `--regressions` (or `--sessions 4,6,209`) runs only them. J-M6-1: the null-equivalents act with no name and no time;
// J-M6-2: two edits in a row on one item, one act in the work file; J-M6-4: an earlier reply checked again moved items.
const REGRESSIONS = {
  'J-M6-1': [0, 1, 2, 5, 6, 8, 9, 10, 15, 16, 19, 22, 23, 24, 27, 31, 34, 41, 42, 44, 47, 48, 49, 50, 52, 54, 56, 58, 59, 61, 66, 67, 72, 75, 78, 82, 83, 86, 87, 88, 89, 93, 95, 96, 97, 99, 101, 102, 103, 104, 110, 111, 114, 116, 118, 124, 125, 126, 129, 134, 136, 139, 142, 146, 149, 151, 152, 154, 155, 164, 167, 168, 175, 177, 178, 183, 186, 187, 191, 193, 194, 195, 198, 204, 208, 212, 213, 217, 221, 223, 224, 228, 231, 232, 236, 238, 239, 242, 243, 244, 248, 251, 256, 257, 258, 260, 264, 268, 271, 272, 273, 275, 276, 280, 281, 283, 285, 286, 287, 288, 291, 292, 293, 294, 297],
  'J-M6-2': [209],
  'J-M6-4': [4, 6, 7, 12, 15, 49, 67, 78, 88, 93, 96, 110, 122, 143, 149, 164, 176, 177, 222, 248, 255, 257, 271, 273, 280],
  // Task F: the judge's Task E sessions (m6/judge.md E5.2), expecting the behaviour of the registrar's rulings of
  // 2026-12-14. Q-D3 (option A): session 68 split with Your name empty; now Split… is disabled with the name-required
  // text, and no save attributes an act to the saver. J-M6-6 (option C): session 110 showed a known thing merged into an
  // earlier reply's t1 as a second block marked as the later reply's t1; now the known block by its key, with the
  // merged-into note and Go to the merge. Session 105: the Task E harness fix (Reject thing's group), kept as named.
  'Q-D3': [68],
  'J-M6-6': [110],
  'Task-E-105': [105],
};
const SESSIONS = arg('--sessions', null) ? arg('--sessions').split(',').map(Number) : process.argv.includes('--regressions') ? [...new Set(Object.values(REGRESSIONS).flat())].sort((a, b) => a - b) : null;
const N = SESSIONS ? SESSIONS.length : N0;
const TAG = arg('--seed', `vo10-${new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15)}`);
const OUT = arg('--out', null);
// --record DIR: write each session's page interactions, with their concrete arguments, to DIR/session-<i>.json (for replay)
const RECORD = arg('--record', null);
// --project-every k: every k-th session that is not a carried one runs in project mode (CV-O4: an OPFS folder as the
// project), so that its work file can be compared with the acts performed; 0: none
const PROJ_EVERY = Number(arg('--project-every', '5'));
const JOBS = Number(arg('--jobs', String(Math.max(1, Math.min(4, Math.floor(cpus().length / 2))))));
const DIST = arg('--dist', null) ? resolve(arg('--dist')) : join(ROOT, 'dist');
const WORK = mkdtempSync(join(tmpdir(), 'sdd-v-o10-'));
const NETLOG = join(WORK, 'netguard.log');
setParallelism(Math.max(2, JOBS * 2));
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const FORBIDDEN = /\b(correct|approved|accepted|verified)\b/i;
const AT_RE = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
const NAMES = ['Aaron Damiano', 'Dana Reviewer', 'Alice', 'Bob', 'Ж. Тестер \u{1F600}', 'Name "quoted" \\ back', 'Eve <b>x</b>'];
const NULL_EQ = [' N/A , -, ', 'none', 'NULL,null, n/a', 'unknown , ? ,  —', '<b>x</b>, approved'];
const VALIDATED = 'Validated: structure, coverage, terms and categories checked. Meaning not yet reviewed: accept or reject each mapping.';
const RECON = (n) => `Reconsidering. The acceptance by ${n} from the previous SDD is what will be saved unless you decide again.`;
const CARRIED = (n) => `Carried. The acceptance by ${n} from the previous SDD is what will be saved.`;
const CONFIRMED = (n) => `Evidence and rationale assessed by ${n}. This records a review of them; it identifies no individual.`;

const P1 = new Prop('V-O1', 'v1.0 §9 V-O1: decisions, acceptorName, nullEquivalents, confirmations, merges, splits and relations change only on CV-O2 acts and only for what the act names; every SDD saved records exactly the decisions held (CV-O3 v1.0); after a rejected paste the next save is byte-identical (PR-O3(a)); no thing classed as information content without a confirmation; no relation outside the chooser\'s candidates; a session whose previous SDD is not the one its prompts name saves nothing.');
const P2 = new Prop('V-O2', 'the request log after load is empty (netguard.log of the CLI reconstruction reported).');
const P3 = new Prop('V-O3', 'every visible text node is fixed UI text or RV-O1 vocabulary, or (quoted) a substring of a reliance-set artifact; no paste content is interpreted as markup; PR-O4(b) words outside quoted elements only in per-item act texts.');
P1.notChecked.push(
  { clause: 'which act "accepted" a thing named by items accepted under different names', reason: 'the thing\'s acceptance.by is judged to be one of those names (SDD R-S39 gives the act; the page\'s chain of C-S6 acts is CV-O3\'s, not stated per thing)' },
  { clause: 'the keys a merge or split gives (R-S39)', reason: 'Task G: a merge note\'s survivor is judged against the key of the SDD saved (at each save) and, for two things of one reply, against R-S39 rules (1) and (4) at each step; a merge with a known thing (rules (2), (3)) and a chain of merges only at the save, when one written thing holds both evidences; a split\'s key only through splitFrom. R-S39 itself is judged by the SDD properties (V-S5, V-S9)' },
  { clause: 'a different validated reply for a batch already answered', reason: 'not drawn: each batch has one correct reply per session (the same bytes may be pasted again); two or more validated replies come from two or more batches' },
);
P3.notChecked.push({ clause: 'input values, attributes (title, aria-label), hidden nodes', reason: 'not visible text nodes' });
// Task F: clauses for the registrar's rulings of 2026-12-14, in SDD-operator's words (CV-O1, CV-O2, CV-O3, RV-O1, V-O1
// as revised that day; harness/UI-CONTRACT.md's rows of that date)
const RC = {
  gateOn: 'V-O1 (Q-D3 A; CV-O2, RV-O1): with Your name empty, Accept, Reject, Accept all, Confirm assessed, Merge with…, Split… and Reject thing are disabled, each described by the name-required text, shown once at the top of 4. Decide and once under each reply heading',
  gateOff: 'V-O1 (Q-D3 A; CV-O2): with a name typed, no name-required text and no control off for want of a name',
  allowed: 'V-O1 (Q-D3 A; CV-O2): Reconsider, Keep as carried, Clear decision, Relation and Null-equivalents are never off for want of a name',
  attempt: 'V-O1 (Q-D3 A): an attempt at a decide control with Your name empty finds it disabled, records no act and changes nothing',
  invented: 'V-O1 (Q-D3 A; CV-O3): no saved SDD holds a name or time that no act was made with',
  unnamedRefusal: 'V-O1 (Q-D3 A; CV-O3): no save of a session whose decide acts all carry a name is refused for an act with no name',
  current: 'V-O1 (Q-D2 A; CV-O1): a paste is checked against the current prompt of its batch, never a replaced one',
  dup: 'V-O1 (J-M6-6 C; CV-O2): no reply section shows two blocks of one thing (a thing\'s block is told apart by its section and its report)',
  mergedInto: 'V-O1 (J-M6-6 C; CV-O2, RV-O1): a known thing merged away, shown in a later reply, is its block by key with the merged-into note and Go to the merge, and no act, confirmation or merge note of its own',
  mergedFrom: 'V-O1 (J-M6-6 C; CV-O2, RV-O1): a known survivor shown in another reply has the merged-from note and Go to the merge, and no act, confirmation or merge note of its own',
  g2Survivor: 'V-O1 (Task G; CV-O2, SDD R-S39 rules (1) and (4)): a merge note of two things of one reply names, once a mapping accepted on that reply names each thing (so that both are things of the act), the survivor R-S39 gives for the decisions held, a thing being a referent only while its type is accepted on that reply',
  g2Save: 'V-O1 (Task G; CV-O2, CV-O3, SDD R-S39): at a save, each merge note names as its survivor the key the SDD written gives the merged thing',
  oneNote: 'V-O1 (J-M6-6 C; CV-O2): exactly one merge note per merge, on the survivor\'s authoritative block in the section where the merge was made',
  goTo: 'V-O1 (J-M6-6 C; CV-O2): Go to the merge brings the authoritative merge note into view and focuses it, and is no act',
  neSave: 'V-O1 (CV-O2, 2026-12-14): a save commits an uncommitted null-equivalents entry first and includes it',
  neNoop: 'V-O1 (CV-O2, 2026-12-14): leaving the Null-equivalents field with its text unchanged records no act and changes nothing',
};
const neNorm = (v) => String(v).split(',').map((z) => z.trim()).filter(Boolean).sort(); // CV-O2: comma-separated; each value trimmed; empty values dropped; sorted on save

// ---------- serving ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.jsonld': 'application/ld+json', '.json': 'application/json' };
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${server.address().port}/`;

// ---------- reliance corpus ----------
class Corpus {
  constructor() { this.big = ''; }
  addText(t) { this.big += '\u0000' + String(t); }
  addJson(t) { this.addText(t); let v; try { v = JSON.parse(t); } catch { return; } const o = []; const w = (x) => { if (typeof x === 'string') o.push(x); else if (typeof x === 'number') o.push(String(x)); else if (Array.isArray(x)) x.forEach(w); else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) { o.push(k); w(y); } }; w(v); this.big += '\u0000' + o.join('\u0000'); }
  addPaste(t) { this.addText(t); const c = [t.trim()]; const re = /```json\s*\n([\s\S]*?)```/g; let m; while ((m = re.exec(t))) c.push(m[1]); for (const x of c) { try { this.addJson(JSON.stringify(JSON.parse(x))); } catch { } } }
  has(t) { if (this.big.includes(t)) return true; const g = /^th:(.+?)(#\d+)?$/.exec(t); return !!g && this.big.includes(g[1]); }
}
const TERM_TEXT = readFileSync(join(ROOT, 'ontology/term-list.json'), 'utf8');
// C-S6 refusal messages, as the CLI gives them (reliance: the CLI's own C-S6 output on witness fixtures), each turned
// into a template with its key as the one variable part. A quoted message in a problem row or the save refusal that is
// no substring of the session's artifacts is grounded when it matches one of these with a key the session holds (or
// the CLI's "no thing of this act" for a reference that names none).
const CS6_MESSAGES = [];
async function cs6Messages() {
  const M = join(ROOT, 'fixtures/witnesses/minimal'); const H = (f) => sha(readFileSync(join(M, f)));
  const acc = (key, decision = 'accept') => ({ key, decision });
  const all = [acc('ot:Organization'), acc('at:Organization/Name'), acc('at:Organization/Cost Center')];
  const acts = [
    ['check-report-two-things.jsonld', 'proposal-two-things.txt', { by: 'Alice', decisions: all, splits: [{ thing: { report: H('check-report-two-things.jsonld'), id: 't2' }, attributes: ['at:Organization/Cost Center'] }] }],
    ['check-report-two-things.jsonld', 'proposal-two-things.txt', { by: 'Alice', decisions: all, merges: [[{ report: H('check-report-two-things.jsonld'), id: 't2' }, { report: H('check-report-two-things.jsonld'), id: 't9' }]] }],
    ['check-report-thing-ice.jsonld', 'proposal-thing-ice.txt', { by: 'Alice', decisions: all }],
    ['check-report.jsonld', 'proposal-pasted.txt', { by: 'Alice', decisions: [acc('ot:Organization', 'reject')] }, 'sdd.jsonld'], // W-CS6-Δ29: E-ACC-ABOUT
    // Task G (judge): W-CS6-Δ26, E-ACC-RELATION (R-S42), which CV-O3 has the page apply before saving; its message
    // was missing here, so the page's row quoting it was counted unknown (session 6 of m4-v1.0-vo)
    ['check-report-things.jsonld', 'proposal-things.txt', { by: 'Alice', decisions: all, relations: { 'at:Organization/Name': 'bfo:BFO_0000178' } }],
  ];
  for (const [rep, paste, dec, prev] of acts) {
    const D = join(WORK, `cs6-${CS6_MESSAGES.length}.json`); writeFileSync(D, JSON.stringify(dec));
    const r = await sdd(['accept', join(M, 'skeleton.jsonld'), join(M, 'inventory.jsonld'), D, '--checked', join(M, rep), join(M, paste), ...(prev ? ['--previous', join(M, prev)] : []), '--out', join(WORK, 'cs6-out.jsonld')], { netlog: NETLOG });
    let e; try { e = JSON.parse(r.stdout.toString('utf8') || r.stderr); } catch { continue; }
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // the key and (when a string) the value are the variable parts
    let t = e.message; const vars = [e.key, typeof e.value === 'string' ? e.value : null].filter(Boolean);
    vars.forEach((v, i) => { t = t.split(v).join(String.fromCharCode(1 + i)); });
    const re = new RegExp('^' + esc(t).replace(/[\u0001\u0002]/g, '(.+?)') + '$');
    CS6_MESSAGES.push({ code: e.code, message: e.message, re });
  }
}

// R-S39 (2026-12-13, F3): its fixed message, from the spec's text, with the type's key as the variable part
CS6_MESSAGES.push({ code: 'E-ACC-THING-ACT', message: 'A merge or split names {key}, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.', re: /^A merge or split names (.+?), the referent of a type this act rejects; this act does not write it\. Clear that act or decide the type again\.$/ });
// ---------- fixed texts (V-O3) ----------
// Unquoted texts, each as its element's text with quoted parts replaced by {q} (normalized). The spec's and
// UI-CONTRACT's texts; the page as loaded is added per session. Templates with numbers are regexes.
const FIXED = new Set([
  VALIDATED, '{q}', 'Accept', 'Reject', 'Clear decision', 'Reconsider', 'Keep as carried', 'Confirm assessed', 'Reject thing', 'Merge with…', 'Split…', 'Merge', 'Split', 'Cancel', 'Confirm',
  'Copy prompt', 'Copy repair prompt', 'Build repair prompt', 'Build prompt', 'Check reply', 'Save SDD', 'Export review details', 'No relation', "From the LLM's reply", 'From the source schema',
  'Known from the previous SDD', 'Information content: assess its evidence and rationale, then confirm.', 'No item of this reply is about this thing, so it will not be saved.',
  'A rejected type takes the thing it is about with it. Decide the attributes about that thing as well: Reject thing does so in one act.',
  'The prompts no longer cover every open item. Build them again.', 'The SDD does not record withdrawals. Keep the review details: Export review details.',
  'A reconsidered item needs a new reply before you can decide it again. In 2. Prompt, press Build prompt: it makes a replacement prompt for the reconsidered items. Paste the reply in 3. Reply and press Check reply; then Accept or Reject the item here.',
  'Accepted by {q}', 'Rejected by {q}', 'Reconsidering. The acceptance by {q} from the previous SDD is what will be saved unless you decide again.', 'Carried. The acceptance by {q} from the previous SDD is what will be saved.',
  'Evidence and rationale assessed by {q}. This records a review of them; it identifies no individual.', 'Evidence and rationale assessed by {q}. This records a review of them; it identifies no individual. Clear decision',
  '{q} and {q} will be saved as {q}.', '{q} and {q} will be saved as {q}. Clear decision', 'Split from {q}', '{q} ({q})', 'iceClass — none asserted', '{q} — none asserted',
  '{q} ({q}) names no domain or range, so the tool checked nothing about the things it connects; that it is offered does not mean it has the right meaning.',
  'The relation for {q} was cleared: it no longer fits.', "Accepting {q} again saves no relation unless you choose one: the previous SDD's relation {q} ({q}) is not carried into a new acceptance.",
  'Previous SDD open:', 'Rerun plan', 'undecided', '·', '—', '→',
  // UI-CONTRACT labels (visible <label> texts)
  'Null-equivalents', 'Relation', 'Your name', 'Lines per batch', 'Budget (bytes)',
]);
// Page messages that carry no data and that the spec does not word (listed in the results so a reader can disagree;
// v-o.mjs counted the same ones as fixed UI labels).
const PAGE_MESSAGES = ['Nothing was saved.', 'Copied to the clipboard.', 'Review details downloaded: the prompts, replies, check reports and acts.', 'Check a reply that validates before saving.', 'Unchanged mappings are carried with their original records. Changed and added slots go into the next prompt.'];
for (const m of PAGE_MESSAGES) FIXED.add(m);
// SDD-operator CV-O2 (2026-12-13): the headings `References and containments` and `Carried from the previous SDD`, and a
// section kept for acts (UI-CONTRACT `kept-for-acts`)
for (const m of ['References and containments', 'Carried from the previous SDD', "This reply's items are now shown under a later reply. This section stays because an act below was made on its things; Clear decision removes that act."]) FIXED.add(m);
const FIXED_RE = [
  /^Rejected: \d+ problem\(s\)\. Nothing from this reply can be used\.$/, /^Things \(\d+\)$/, /^About the record \(\d+\)$/, /^Not said \(\d+\)$/, /^Accept all \d+ validated$/,
  /^Accept all \d+ validated mappings as \{q\}\?$/, /^(Unchanged|Changed|Added|Removed) \(\d+\)$/, /^Merge \{q\} with$/, /^Split \{q\}$/, /^Batch \d+ of \d+/,
  /^(\{q\}|—)( · (\{q\}|—))* — \{q\}$/,
  /^\{q\}( · \{q\}( \{q\})*)*$/, // RV-O1 flag rows: code · key · field value… (all quoted)
  /^\{q\}( \{q\})* → \{q\}( \{q\})*$/, // a reference row: name kind → target description (all quoted)
  /^\{q\} · \{q\} · \{q\} lines · lines per batch \{q\}$/, /^\{q\} lines$/, /^lines per batch \{q\}$/, // the PromptSet's W-PROMPT-LINES (CV-O1) // RV-O4 rows: code · key · field · value · rule — message; a null field reads —
  /^Nothing was saved\. \{q\}: \{q\} \(\{q\}; its row is on the item\.\)( Go to \{q\})?$/, /^Go to \{q\}$/, /^Nothing was saved\. \{q\} has a problem \(\{q\}\); its row is on the item\.( Go to \{q\})?$/,
  // SDD-operator CV-O2 and CV-O3 (2026-12-13): a reply's section heading, and the refusal notices for a thing, a merge
  // or split, the binding and any other refusal with no key
  /^Reply \{q\} · batch \d+\/\d+ · round \d+$/,
  /^Nothing was saved\. \{q\}: \{q\} \(\{q\}; its row is on the thing\.\)( Go to \{q\})?$/, /^Nothing was saved\. \{q\} has a problem \(\{q\}\); its row is on the thing\.( Go to \{q\})?$/,
  /^Nothing was saved\. \{q\} \(\{q\}; its row is on the (merge|split)\.\)( Go to the (merge|split))?$/, /^Nothing was saved\. \{q\} \(\{q\}; its row is beside the previous SDD\.\)( Go to the previous SDD)?$/,
  /^Nothing was saved\. \{q\} \(\{q\}\)\.$/, /^Go to the (merge|split|previous SDD)$/,
  /^\d+ object types? · \d+ attributes? · \d+ references? · \d+ flags?$/, /^\{q\}, \d+ mapping\(s\), \d+ open, \d+ retired\.$/, /^Previous SDD open: \{q\}, \d+ mapping\(s\), \d+ open, \d+ retired\.$/,
];
// Task F: the 2026-12-14 texts (SDD-operator CV-O2, CV-O3, RV-O1; UI-CONTRACT): the name-required text, a known thing's
// merged-into and merged-from notes (`{h}` quoted or as its 8 hex digits), and the save refused for an act with no name
const NAME_REQUIRED = 'Type your name in Your name first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge, Split and Reject thing are off until then.';
FIXED.add(NAME_REQUIRED); FIXED.add('Go to the merge');
FIXED_RE.push(/^\{q\} is merged into \{q\} of Reply (\{q\}|[0-9a-f]{8}) and will be saved with it\.( Go to the merge)?$/, /^\{q\} of Reply (\{q\}|[0-9a-f]{8}) is merged into \{q\}; the merge is on its block in Reply (\{q\}|[0-9a-f]{8})\.( Go to the merge)?$/,
  /^Nothing was saved\. A (Accept|Confirm assessed|Merge|Split) act was made with no name \((\{q\}|\{q\} and \{q\})\), and an SDD records who made each decision\. Clear it and make it again with your name\.( Go to (\{q\}|the merge|the split))?$/);
const fixedOk = (tpl, staticTexts) => FIXED.has(tpl) || staticTexts.has(tpl) || FIXED_RE.some((re) => re.test(tpl));

// ---------- the page, observed ----------
async function observe(page) {
  return page.evaluate(() => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
    const vis = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
    const tpl = (el) => { const c = el.cloneNode(true); for (const x of c.querySelectorAll('[data-testid="problem-row"]')) x.remove(); for (const q of c.querySelectorAll('[data-quoted]')) q.replaceWith('{q}'); for (const x of c.querySelectorAll('select, textarea, input, script, style')) x.remove(); return norm(el.hasAttribute('data-quoted') ? '{q}' : c.textContent); };
    const blockRef = (b) => (b ? (b.hasAttribute('data-split-from') ? `split:${b.dataset.report ?? ''}|${b.getAttribute('data-split-from')}|${b.dataset.thing ?? ''}` : b.hasAttribute('data-known') ? `known:${b.dataset.thing}` : `${b.dataset.report}|${b.dataset.thing}`) : null);
    const own = (b, sel) => [...b.querySelectorAll(sel)].filter((e) => e.closest('[data-testid="thing"]') === b);
    const items = [...document.querySelectorAll('[data-testid="item"]')].filter(vis).map((it, idx) => {
      const sel = it.querySelector('select[aria-label="Relation"]'); const ne = it.querySelector('input[aria-label="Null-equivalents"]');
      const btn = (n) => [...it.querySelectorAll('button')].some((b) => norm(b.textContent) === n && !b.disabled && vis(b));
      return { idx, key: it.dataset.key, dec: norm(it.querySelector('[data-testid="decision"]')?.textContent), block: blockRef(it.closest('[data-testid="thing"]')), section: it.closest('[data-testid="about-record"]') ? 'record' : it.closest('[data-testid="not-said"]') ? 'not-said' : null,
        acts: { accept: btn('Accept'), reject: btn('Reject'), clear: btn('Clear decision'), reconsider: btn('Reconsider'), keep: btn('Keep as carried') },
        chooser: sel ? { value: sel.value, options: [...sel.options].map((o) => o.value) } : null, ne: ne ? ne.value : null, cleared: !!it.querySelector('[data-testid="relation-cleared"]'),
        rows: [...it.querySelectorAll('[data-testid="problem-row"]')].map((r) => norm(r.textContent)) };
    });
    const allBlocks = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')];
    const blocks = allBlocks.map((b, j) => ({ j, vis: vis(b), ref: blockRef(b), id: b.dataset.thing, report: b.dataset.report ?? null, known: b.hasAttribute('data-known'), splitFrom: b.getAttribute('data-split-from'),
      cls: norm(own(b, '[data-testid="thing-class"]')[0]?.textContent), label: norm(own(b, '[data-testid="thing-label"]')[0]?.textContent),
      items: own(b, '[data-testid="item"]').map((i) => i.dataset.key), confirmation: own(b, '[data-testid="confirmation"]')[0] ? norm(own(b, '[data-testid="confirmation"]')[0].textContent.replace(/Clear decision\s*$/, '')) : null,
      buttons: own(b, 'button').filter((x) => !x.disabled && vis(x) && !x.closest('[data-testid="item"]')).map((x) => norm(x.textContent)), rows: own(b, '[data-testid="problem-row"]').map((r) => norm(r.textContent)),
      // Task F (J-M6-6, option C; UI-CONTRACT 2026-12-14): the section the block is shown in, and a known block's notes
      sec: b.closest('[data-testid="reply"]')?.dataset.report ?? null, mergedInto: b.getAttribute('data-merged-into'),
      mergedIntoNote: own(b, '[data-testid="merged-into-note"]').map((e) => norm(e.textContent)), mergedFromNote: own(b, '[data-testid="merged-from-note"]').map((e) => norm(e.textContent)),
      goToMerge: own(b, '[data-testid="go-to-merge"]').filter(vis).map((e) => norm(e.textContent)), ownMergeNotes: own(b, '[data-testid="merge-note"]').length,
      allButtons: own(b, 'button').filter((x) => vis(x) && !x.closest('[data-testid="item"]')).map((x) => norm(x.textContent)) })).filter((b) => b.vis);
    const mergeNotes = [...document.querySelectorAll('[data-testid="merge-note"]')].filter(vis).map((e) => { const c = e.cloneNode(true); for (const x of c.querySelectorAll('[data-testid="problem-row"]')) x.remove(); /* a refusal row placed on the merge (CV-O3) is not the note */ return { text: norm(c.textContent.replace(/Clear decision\s*$/, '')), quoted: [...c.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)), sec: e.closest('[data-testid="reply"]')?.dataset.report ?? null }; });
    // Task F (Q-D3, option A; CV-O2, RV-O1; UI-CONTRACT 2026-12-14): the name-required texts, and every decide control
    // (disabled ones included) with what describes it; the controls that stay allowed unnamed, likewise
    const described = (x) => (x.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)).filter(Boolean);
    const nrOf = (x) => described(x).filter((d) => d.matches('[data-testid="name-required"]')).map((d) => norm(d.textContent));
    const GATED = ['Accept', 'Reject', 'Confirm assessed', 'Merge with…', 'Split…', 'Reject thing']; const ALLOWED = ['Reconsider', 'Keep as carried', 'Clear decision'];
    const ctlAll = [...document.querySelectorAll('button')].filter((x) => vis(x) && !x.closest('[role="dialog"]'));
    const gate = { required: [...document.querySelectorAll('[data-testid="name-required"]')].filter(vis).map((e) => { const rp = e.closest('[data-testid="reply"]'); const prev = e.previousElementSibling; return { text: norm(e.textContent), reply: rp ? (rp.dataset.report || '') : null, afterHeading: !!(rp && prev && prev.matches('[data-testid="reply-heading"]')) }; }),
      replies: [...document.querySelectorAll('[data-testid="reply"]')].filter(vis).map((e) => e.dataset.report || ''),
      gated: ctlAll.map((x, gi) => ({ x, gi, t: norm(x.textContent) })).filter(({ t }) => GATED.includes(t) || /^Accept all \d+ validated$/.test(t)).map(({ x, gi, t }) => ({ gi, t, disabled: x.disabled, nr: nrOf(x), where: x.closest('[data-testid="item"]')?.dataset.key ?? x.closest('[data-testid="thing"]')?.dataset.thing ?? null })),
      allowed: [...ctlAll.filter((x) => ALLOWED.includes(norm(x.textContent))), ...[...document.querySelectorAll('select[aria-label="Relation"], input[aria-label="Null-equivalents"]')].filter(vis)].map((x) => ({ t: x.tagName === 'BUTTON' ? norm(x.textContent) : x.getAttribute('aria-label'), disabled: x.disabled, nr: nrOf(x) })) };
    const texts = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement; if (!el || el.closest('script, style, textarea, select, option')) continue; if (!n.nodeValue.trim() || !vis(el)) continue;
      const q = el.closest('[data-quoted]');
      texts.push(q ? { q: true, t: norm(q.textContent), raw: n.nodeValue, row: !!el.closest('[data-testid="problem-row"], [data-testid="save-refusal"]') } : { q: false, t: tpl(el), dec: !!el.closest('[data-testid="decision"]'), raw: n.nodeValue, html: (el.closest('[data-testid]') || el).outerHTML.slice(0, 400) });
    }
    const st = document.querySelector('[data-testid="status"]'); const nameEl = document.querySelector('input[aria-label="Your name"]');
    const refusal = [...document.querySelectorAll('[data-testid="save-refusal"]')].filter(vis).map((e) => norm(e.textContent));
    return { items, blocks, mergeNotes, gate, texts, name: nameEl ? nameEl.value : null, status: st && vis(st) ? norm(st.textContent) : null, batches: document.querySelectorAll('[data-testid="batch"]').length,
      rows: [...document.querySelectorAll('[data-testid="problem-row"]')].filter(vis).map((r) => norm(r.textContent)), refusal,
      bulk: [...document.querySelectorAll('button')].filter((b) => vis(b) && /^Accept all \d+ validated$/.test(norm(b.textContent)) && !b.disabled).map((b) => norm(b.textContent)),
      marks: document.querySelectorAll('[data-k2mark]').length, srcMarks: document.querySelectorAll('[data-k2src]').length, pwned: !!window.__k2pwned || !!window.__k2srcpwned,
      handlers: document.querySelectorAll('[onerror], [onload], a[href^="javascript:"]').length };
  });
}
/** The state V-O1 holds still across a non-act: per key (decision text, chooser value, null-equivalents), per thing its
 *  confirmation, the merge notes, the splits, the name. */
const stateOf = (o) => ({ name: o.name, items: Object.fromEntries(o.items.map((i) => [i.key, { dec: i.dec, rel: i.chooser ? i.chooser.value : null, ne: i.ne, cl: i.cleared }])),
  conf: o.blocks.filter((b) => !b.splitFrom && !b.known).reduce((m, b) => { m[b.ref] = m[b.ref] ?? b.confirmation; return m; }, {}), merges: [...new Set(o.mergeNotes.map((m) => m.text))].sort(), splits: splitRefs(o) });
/** A split is identified by its act's thing reference (SDD R-S39): {report, id} for a thing of a reply, {key} for a known
 *  thing. A known thing is shown under each reply's section that shows it, and its split block with it (that section's
 *  data-report): one act, counted once (the most any one section shows). */
const splitRefs = (o) => { const known = new Set(o.blocks.filter((b) => b.known).map((b) => b.id)); const out = []; const perK = new Map();
  for (const b of o.blocks.filter((z) => z.splitFrom)) { if (known.has(b.splitFrom)) { const m = perK.get(b.splitFrom) || new Map(); m.set(b.report, (m.get(b.report) || 0) + 1); perK.set(b.splitFrom, m); } else out.push(`${b.report ?? ''}|${b.splitFrom}`); }
  for (const [K, m] of perK) for (let n = 0; n < Math.max(...m.values()); n++) out.push(`key:${K}`);
  return out.sort(); };

// ---------- one session ----------
const sessions = []; let done = 0;
async function runSession(i, browser) {
  const seed = `${TAG}/V-O/${i}`; const r = new Rng(seed); const carriedSession = i % 10 === 0; const PROJECT = PROJ_EVERY > 0 && !carriedSession && i % PROJ_EVERY === PROJ_EVERY - 1;
  const c1 = P1.begin(seed), c2 = P2.begin(seed), c3 = P3.begin(seed);
  const dir = join(WORK, String(i)); mkdirSync(dir, { recursive: true }); let fileN = 0; const f = (n) => join(dir, `${fileN++}-${n}`);
  const trace = []; const rec = []; const ex = { acts: {}, pastes: {}, saves: { downloaded: 0, refused: 0, pr3: 0, mismatchRefused: 0 }, unknown: {}, unknownHtml: {}, adopted: {}, actSideEffects: {}, quotedMissing: {}, refusalCodes: {}, carriedVerified: 0, mappingsChecked: 0, thingsChecked: 0, notes: [] };
  const context = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  await context.addInitScript(({ on }) => { Object.defineProperty(window, 'showDirectoryPicker', on ? { configurable: true, value: async () => (await navigator.storage.getDirectory()).getDirectoryHandle('V-O project', { create: true }) } : { value: undefined, configurable: true }); }, { on: PROJECT });
  const page = await context.newPage(); const requests = []; let loaded = false;
  context.on('request', (q) => { const u = q.url(); if (loaded && !/^(blob|data):/.test(u)) requests.push(u); });
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  const settle = () => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => setTimeout(res, 0))));
  const lbl = (e) => (e.closest('label')?.textContent || e.getAttribute('aria-label') || e.value || '').replace(/\s+/g, ' ').trim();
  const setFiles = (sel, file) => { rec.push({ t: 'file', sel, name: file.name, mime: file.mimeType, b64: Buffer.from(file.buffer).toString('base64') }); return page.setInputFiles(sel, file); };
  let performed = []; // the acts performed since the page loaded, for the act record (V-O1, review of eb3de95 point 3)
  const load = async () => { performed = []; rec.push({ t: 'load' }); loaded = false; await context.setOffline(false); await page.goto(BASE, { waitUntil: 'load' }); await context.setOffline(true); loaded = true; };
  await load();
  let staticTexts = new Set((await observe(page)).texts.filter((t) => !t.q).map((t) => t.t));
  const corpus = new Corpus(); corpus.addJson(TERM_TEXT);
  let step = 0;
  const fail = (P, c, clause, detail) => (rec.push({ t: 'FAIL', clause }), P.check(c, clause, typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 700), { step, trace: trace.slice(-6) }));
  const pass = (P, c, clause) => P.check(c, clause, true);
  const ok = (P, c, clause, cond, detail) => (cond ? pass(P, c, clause) : fail(P, c, clause, detail));

  // ---- the schema and its CLI reliance (inventory, skeleton)
  const g = g1(`${seed}/g1`, { maxTypes: r.pick([1, 2, 3, 4]) });
  const hostileSchema = !carriedSession && r.bool(0.15);
  const schemaBytes = hostileSchema ? Buffer.from(JSON.stringify(k2Schema(g.schema, r.fork('k2')), null, 2) + '\n') : g.bytes;
  const S = f('schema.json'); writeFileSync(S, schemaBytes); corpus.addJson(schemaBytes.toString('utf8'));
  const pr = await sdd(['parse', S], { netlog: NETLOG }); const invText = pr.stdout.toString('utf8'); corpus.addJson(invText);
  const I = f('inventory.jsonld'); writeFileSync(I, invText);
  const sk = await sdd(['skeleton', I], { netlog: NETLOG }); const K = f('skeleton.jsonld'); writeFileSync(K, sk.stdout); corpus.addJson(sk.stdout.toString('utf8'));
  let skel; try { skel = JSON.parse(sk.stdout.toString('utf8')); } catch { skel = null; }
  if (pr.code !== 0 || !skel) { await context.close(); ex.notes.push('schema refused by the CLI; session skipped'); P1.end(c1); P2.end(c2); P3.end(c3); return { seed, skipped: true, ex }; }
  const slotKeys = skel.slots.map((s) => s.key); const typeSlots = new Set(skel.slots.filter((s) => s.kind === 'type').map((s) => s.key));
  // a reference's ends (owner, target) and a containment's (contained type, container), from the inventory (R-S4)
  const ENDS = new Map(); try { const inv = JSON.parse(invText); for (const a of inv.attributes || []) if (a.type === 'referenced_object') ENDS.set(a.key, [a.owner, a.target]); for (const fl of inv.flags || []) if (fl.code === 'FL-CONTAINMENT') ENDS.set('ct:' + fl.key, [fl.key, fl.container]); } catch { }
  const asg = new Assignment(`${seed}/asg`, { iceReferentRate: 0.1 }); const g4 = new G4(asg, { iceThingRate: 0.3, hostileLabelRate: 0.25 });

  // ---- the model
  const M = { name: '', dec: new Map(), conf: new Map(), rel: new Map(), relOptions: new Map(), ne: new Map(), prompts: [], replies: new Map(), lastSave: null, actSinceSave: true, rejectedSinceSave: false, prev: null, prevText: null, lostConf: new Map(), confHist: [], recon: new Set(), cleared: new Set(), latest: new Map(), thingActs: 0, mismatch: false, savedShas: [], savedNames: [], mergeSec: new Map(), neAtSave: null, rpBySha: new Map() };
  const rn = r.fork('task-f'); // Task F's own draws (unnamed attempts, Go to the merge, how a null-equivalents entry is committed): a fork, so the draws of r, and the sessions they make, are unchanged
  const batchOf = (key) => M.prompts.findIndex((p) => p.keys.includes(key));
  // CV-O2 (clarified 2026-12-12): an item accepted in this session takes the reply it was accepted on; any other the
  // latest validated reply that covers it
  const replyOfKey = (key) => { const d = M.dec.get(key); if (d && d.d === 'accept' && d.reply) return d.reply; return M.latest.get(key) || null; };
  const carriedOf = (key) => (M.prev ? (M.prev.mappings || []).find((m) => m.key === key) : null);
  const expectDec = (key) => { const d = M.dec.get(key); if (d) return `${d.d === 'accept' ? 'Accepted' : 'Rejected'} by ${d.by}`; const cm = carriedOf(key); if (!cm || !cm.acceptance) return ''; if (M.recon.has(key)) return RECON(cm.acceptance.by); if (M.cleared.has(key)) return CARRIED(cm.acceptance.by); return `Accepted by ${cm.acceptance.by}`; };

  // ---- V-O3 and the per-step checks
  let o = await observe(page);
  // unquoted texts whose variable part is checked against the session: a prompt's or saved file's 8-hex prefix, a
  // prompt's byte count, line count and the lines-per-batch value (the batch line, CV-O1)
  const allPrompts = [];
  const grounded = (t) => {
    let x = t.t;
    // CV-O3 (rc.3): the refused-save notice ends with a link `Go to {key}`; the key must be one the session holds
    { const g = /^(?:(.*) )?Go to (.+)$/.exec(x); if (g) { if (!corpus.has(g[2])) return false; if (!g[1]) return true; x = g[1]; if (fixedOk(x, staticTexts)) return true; } }
    { const g = /^(?:Merge (.+) with|Split (.+))$/.exec(x); if (g) return corpus.has(g[1] ?? g[2]) || o.blocks.some((b) => b.id === (g[1] ?? g[2])); }
    { const g = /^This save would not record your decisions as made, on (.+)\. Nothing was saved, and your decisions are kept\.$/.exec(x); if (g) return g[1] === '{q}' || corpus.has(g[1]); }
    if (/^[0-9a-f]{8}$/.test(x)) return allPrompts.some((pp) => pp.sha.startsWith(x)) || M.savedShas.some((h) => h.startsWith(x));
    if (/^\d+ bytes$/.test(x)) return allPrompts.some((pp) => pp.bytes === Number(x.split(' ')[0]));
    { const g = /^(sdd-\d{8}T\d{6}Z\.jsonld) ([0-9a-f]{8})$/.exec(x); if (g) return M.savedNames.includes(g[1]) && M.savedShas.some((h) => h.startsWith(g[2])); }
    { const g = /^Saved as a new download: (sdd-\d{8}T\d{6}Z\.jsonld)$/.exec(x); if (g) return M.savedNames.includes(g[1]); }
    return false;
  };
  // a quoted text that names R-S39 keys inside a CLI message: each th: key grounded by its evidence key
  const thingKeysIn = (q) => { const ks = q.match(/th:\S+/g); if (!ks) return false; let r = q; for (const k of ks) { const kk = k.replace(/[.,;:)]+$/, ''); if (!corpus.has(kk)) return false; r = r.split(kk).join('\u0000'); } return r.split('\u0000').every((part) => !part.trim() || corpus.has(part) || CS6_MESSAGES.some((m) => m.message.includes(part.trim()))); };
  const cs6Grounded = (q) => CS6_MESSAGES.some((m) => { const g = m.re.exec(q); return g && g.slice(1).every((x) => corpus.has(x)); });
  const v3 = (obs) => {
    if (PROJECT) return; // V-O3 is judged on the file-mode sessions; a project session's tree and status texts are not in its fixed list
    for (const t of obs.texts) {
      if (t.q) { if (!corpus.has(t.t) && !corpus.has(t.raw) && !thingKeysIn(t.t) && !corpus.has(norm(t.raw)) && !(t.row && (cs6Grounded(t.t) || /^(E-ACC-[A-Z-]+|R-S\d+)$/.test(t.t)))) { ex.quotedMissing[t.t.slice(0, 120)] = (ex.quotedMissing[t.t.slice(0, 120)] || 0) + 1; fail(P3, c3, 'a quoted text is a substring of the reliance set', t.t.slice(0, 200)); } else pass(P3, c3, 'a quoted text is a substring of the reliance set'); continue; }
      if (!fixedOk(t.t, staticTexts) && !grounded(t)) { ex.unknown[t.t.slice(0, 200)] = (ex.unknown[t.t.slice(0, 200)] || 0) + 1; ex.unknownHtml[t.t.slice(0, 200)] ||= t.html; fail(P3, c3, 'an unquoted text is fixed UI text or RV-O1 vocabulary', t.t.slice(0, 200)); } else pass(P3, c3, 'an unquoted text is fixed UI text or RV-O1 vocabulary');
      if (FORBIDDEN.test(t.raw)) ok(P3, c3, 'PR-O4(b) words outside quoted elements only in decision texts', t.dec, t.t);
    }
    ok(P3, c3, 'no element created from a paste (markup)', obs.marks === 0 && obs.srcMarks === 0 && !obs.pwned && obs.handlers === 0, { marks: obs.marks, srcMarks: obs.srcMarks, pwned: obs.pwned, handlers: obs.handlers });
  };
  const decTextsOk = (obs, what) => {
    for (const it of obs.items) { const want = expectDec(it.key); ok(P1, c1, 'the decisions shown are exactly those held', it.dec === want, `${what}: ${it.key} reads ${JSON.stringify(it.dec)}, held ${JSON.stringify(want)}`); }
    ok(P1, c1, 'acceptorName changes only on the name act', obs.name === M.name, `${what}: name field ${JSON.stringify(obs.name)}, held ${JSON.stringify(M.name)}`);
    for (const it of obs.items) if (it.chooser) { const want = M.rel.get(it.key) ?? ''; ok(P1, c1, 'relations change only on the Relation act', it.chooser.value === want || (want !== '' && it.chooser.value === '' && it.cleared), `${what}: ${it.key} chooser ${JSON.stringify(it.chooser.value)}, held ${JSON.stringify(want)}`); if (want !== '' && it.chooser.value === '' && it.cleared) M.rel.delete(it.key); }
    for (const [ref, shown] of Object.entries(stateOf(obs).conf)) { const c = M.conf.get(ref); const want = c ? CONFIRMED(c.by) : null; if (want || shown) ok(P1, c1, 'confirmations change only on Confirm assessed', shown === want, `${what}: ${ref} confirmation ${JSON.stringify(shown)}, held ${JSON.stringify(want)}`); }
    adopt(obs, `check ${what}`);
    rulingsCheck(obs, what); survivorOracle(obs, what);
  };
  // Task F: the registrar's rulings of 2026-12-14, judged at every observation that decTextsOk judges
  const pairOf = (n) => { const q = n.quoted || []; if (q.length < 3) return null; const [a, b, sv] = q; let away, surv; if (sv === a || sv === b) { surv = sv; away = sv === a ? b : a; } else if (/^t\d+$/.test(a) !== /^t\d+$/.test(b)) { surv = /^t\d+$/.test(a) ? a : b; away = surv === a ? b : a; } else return null; return { away, surv, sv, sec: n.sec }; };
  // Task G (G2). CV-O2: "the survivor is SDD R-S39's, and the page says which: `{a} and {b} will be saved as {survivor}.`"
  // SDD R-S39, *Construction*: "For each type mapping accepted in this act, its referent thing is written keyed by the
  // type's key"; *Keys*: "A thing that is not a referent is keyed `th:` + the first of its evidence keys in key order";
  // *Merge*: "(1) a referent survives a thing that is not one, and two referents are E-ACC-THING-ACT, a referent's key
  // being its type's; … (4) of two new things, the one earlier in key-assignment order: the earlier candidate key, then
  // the earlier report sha256, then the earlier id". So a reply thing is a referent only while the type mapping naming
  // it is accepted (on that reply); while that type is undecided, the thing is keyed and survives as any other new thing.
  // Judged here for a merge of two things of one reply (a known thing brings rules (2) and (3), judged at the save
  // below), not part of a chain of merges (whose inner note's survivor is not stated by the text).
  const isTid = (x) => /^t\d+$/.test(x);
  const heldNotes = (obs) => obs.mergeNotes.map((n) => { const q = n.quoted || []; return q.length >= 3 ? { n, a: q[0], b: q[1], S: q[2] } : null; }).filter(Boolean);
  const chained = (all, x) => all.some((y) => y !== x && [y.a, y.b].some((z) => (z === x.a || z === x.b) && (!isTid(z) || y.n.sec === x.n.sec)));
  const replyThing = (sec, id) => (M.rpBySha.get(sec)?.obj?.things || []).find((t) => t.id === id) || null;
  const referentType = (sec, id) => { const rp = M.rpBySha.get(sec); if (!rp) return null; for (const m of rp.obj.mappings || []) if (m && m.referent === id) { const d = M.dec.get(m.key); if (d?.d === 'accept' && d.reply?.rp?.sha === sec) return m.key; } return null; };
  const firstKey = (ev) => [...ev].sort()[0];
  function survivorOracle(obs, what) {
    const all = heldNotes(obs);
    for (const x of all) {
      if (!isTid(x.a) || !isTid(x.b) || chained(all, x)) { ex.g2NoteNotJudged = (ex.g2NoteNotJudged || 0) + 1; continue; }
      const A = replyThing(x.n.sec, x.a), B = replyThing(x.n.sec, x.b);
      if (!A || !B || !Array.isArray(A.evidence) || !Array.isArray(B.evidence)) { ex.g2NoteNotJudged = (ex.g2NoteNotJudged || 0) + 1; continue; }
      // whether a mapping accepted on this reply names each thing (a type as its referent, an attribute as its about)
      const namesOf = (id) => (M.rpBySha.get(x.n.sec)?.obj.mappings || []).filter((m) => m && (m.referent === id || m.about === id) && M.dec.get(m.key)?.d === 'accept' && M.dec.get(m.key).reply?.rp?.sha === x.n.sec).map((m) => m.key);
      const nA = namesOf(x.a), nB = namesOf(x.b); const named = [...nA, ...nB];
      // A thing that no such mapping names is no thing of the act (R-S36: "a thing no mapping names is checked and not
      // written"); a merge naming one is refused E-ACC-THING-ACT (W-PRO1-Δ21 (b); the CLI likewise, judge-g/g2c), so the
      // text gives no survivor key. The issued scenes W-PRO8-Δ14, W-PRO1-Δ22 and W-PRO1-Δ21 (b) pin the type's key while
      // nothing is accepted (`t2 and t1 will be saved as ot:Organization.` before any Accept). Not judged here.
      if (!nA.length || !nB.length) { ex.g2NoteNoWrite = (ex.g2NoteNoWrite || 0) + 1; continue; }
      const rA = referentType(x.n.sec, x.a), rB = referentType(x.n.sec, x.b);
      if ((M.rpBySha.get(x.n.sec)?.obj.mappings || []).some((m) => m && (m.referent === x.a || m.referent === x.b) && M.dec.get(m.key)?.d === 'reject')) { ex.g2RejectedType = (ex.g2RejectedType || 0) + 1; continue; } // F3 at the save
      if (rA && rB) { ex.g2TwoReferents = (ex.g2TwoReferents || 0) + 1; continue; } // E-ACC-THING-ACT at the save
      let exp, why;
      if (rA || rB) { exp = rA || rB; why = `rule (1): ${rA ? x.a : x.b} is the referent of ${exp}, accepted on this reply`; }
      else {
        const cA = 'th:' + firstKey(A.evidence), cB = 'th:' + firstKey(B.evidence);
        const aWins = cA < cB || (cA === cB && x.a < x.b); exp = aWins ? cA : cB;
        why = `rule (4): candidate keys ${cA} (${x.a}) and ${cB} (${x.b})`;
        const unacc = [x.a, x.b].map((id) => (M.rpBySha.get(x.n.sec)?.obj.mappings || []).find((m) => m && m.referent === id)).filter(Boolean);
        if (unacc.length) { ex.g2UnacceptedType = (ex.g2UnacceptedType || 0) + 1; why += `; the type naming ${unacc.map((m) => m.referent).join(', ')} as its referent (${unacc.map((m) => m.key).join(', ')}) is not accepted on this reply`; }
      }
      ex.g2NoteJudged = (ex.g2NoteJudged || 0) + 1;
      ok(P1, c1, RC.g2Survivor, x.S === exp || x.S.startsWith(exp + '#'), `${what}: the note ${JSON.stringify(x.n.text)} in reply ${(x.n.sec || '').slice(0, 8)} names ${x.S}; R-S39 gives ${exp} (${why}); mappings accepted on this reply naming either thing: ${named.length ? named.join(', ') : 'none'}`);
    }
  }
  // At a save that downloads: each held merge note names as its survivor the key the SDD written gives the thing that
  // holds the union of both things' evidence (R-S39: "the survivor keeps its key … and takes the sorted union of both
  // evidences"). Not judged when no single written thing holds that union (a split moved evidence away, or neither thing
  // is named by a mapping and so is not written), or for a chain of merges.
  function noteVsSave(J, what) {
    const all = heldNotes(o); const things = J.things || [];
    for (const x of all) {
      if (chained(all, x)) { ex.g2SaveNotJudged = (ex.g2SaveNotJudged || 0) + 1; continue; }
      const evOf = (id) => (isTid(id) ? replyThing(x.n.sec, id)?.evidence : ((M.prev?.things || []).find((t) => t.key === id)?.evidence));
      const ea = evOf(x.a), eb = evOf(x.b);
      if (!Array.isArray(ea) || !Array.isArray(eb)) { ex.g2SaveNotJudged = (ex.g2SaveNotJudged || 0) + 1; continue; }
      const E = [...new Set([...ea, ...eb])];
      const T = things.filter((t) => Array.isArray(t.evidence) && E.every((k) => t.evidence.includes(k)));
      if (T.length !== 1) { ex.g2SaveNotJudged = (ex.g2SaveNotJudged || 0) + 1; continue; }
      ex.g2SaveJudged = (ex.g2SaveJudged || 0) + 1;
      ok(P1, c1, RC.g2Save, T[0].key === x.S, `${what}: the note ${JSON.stringify(x.n.text)} in reply ${(x.n.sec || '').slice(0, 8)} names ${x.S}; the SDD saved writes the merged thing (evidence ${JSON.stringify(T[0].evidence)}) as ${T[0].key}`);
    }
  }
  const rulingsCheck = (obs, what) => {
    const g = obs.gate; if (!g) return;
    // Q-D3, option A (CV-O2): "While Your name is empty, Accept, Reject, Accept all N validated, Confirm assessed, Merge
    // with…, Split… and Reject thing are disabled, and beside them the page shows `Type your name …`: once at the top of
    // 4. Decide, beside Accept all N validated, and once under the heading of each reply section; each disabled control
    // names that text as its description." UI-CONTRACT: "directly after its reply-heading".
    if ((obs.name ?? '') === '') {
      const bad = []; const top = g.required.filter((z) => z.reply === null);
      if (g.required.some((z) => z.text !== NAME_REQUIRED)) bad.push(`texts ${JSON.stringify([...new Set(g.required.map((z) => z.text))]).slice(0, 240)}`);
      // with no reply checked there is no Accept all to sit beside: the top text is required once a reply section is shown (a reading)
      if (g.replies.length ? top.length !== 1 : top.length > 1) bad.push(`${top.length} name-required text(s) at the top of 4. Decide`);
      for (const h of g.replies) { const xs = g.required.filter((z) => z.reply === h); if (xs.length !== 1 || !xs[0].afterHeading) bad.push(`reply ${h.slice(0, 8)}: ${xs.length} name-required text(s)${xs.length && !xs[0].afterHeading ? ', not directly after its heading' : ''}`); }
      const notOff = g.gated.filter((z) => !z.disabled || !z.nr.includes(NAME_REQUIRED));
      if (notOff.length) bad.push(`decide controls not disabled or not described by the text: ${JSON.stringify(notOff.slice(0, 6).map((z) => [z.t, z.where, z.disabled ? 'disabled' : 'enabled', z.nr.length ? 'described' : 'not described']))}${notOff.length > 6 ? ` and ${notOff.length - 6} more` : ''}`);
      ok(P1, c1, RC.gateOn, !bad.length, `${what}: Your name empty: ${bad.join('; ')}`);
    } else {
      const bad = []; if (g.required.length) bad.push(`${g.required.length} name-required text(s) shown`);
      const off = g.gated.filter((z) => z.nr.length); if (off.length) bad.push(`controls described by the name-required text: ${JSON.stringify(off.slice(0, 4).map((z) => [z.t, z.where]))}`);
      ok(P1, c1, RC.gateOff, !bad.length, `${what}: Your name ${JSON.stringify(obs.name)}: ${bad.join('; ')}`);
    }
    { const off = g.allowed.filter((z) => z.nr.length); ok(P1, c1, RC.allowed, !off.length, `${what}: off for want of a name: ${JSON.stringify(off.slice(0, 4).map((z) => [z.t, z.disabled]))}`); }
    // J-M6-6, option C (CV-O2): "Thing ids repeat across replies (`t1`); a thing's block is told apart by its section and its report"
    { const seen = new Set(), dups = []; for (const b of obs.blocks) { if (b.splitFrom) continue; const k = `${b.sec ?? '-'}§${b.known ? `key:${b.id}` : `${b.report}|${b.id}`}`; if (seen.has(k)) dups.push(k.replace(/[0-9a-f]{56}/g, '')); seen.add(k); }
      ok(P1, c1, RC.dup, !dups.length, `${what}: ${JSON.stringify(dups)}; the blocks shown: ${JSON.stringify(obs.blocks.map((z) => [z.sec?.slice(0, 8), z.report?.slice(0, 8), z.id, z.known ? 'known' : '', z.items, z.confirmation ? 'confirmed' : ''])).slice(0, 700)}`); }
    // exactly one merge note per merge, in the section where the merge was made (whose Merge with… was pressed)
    { const per = new Map(); for (const n of obs.mergeNotes) per.set(n.text, [...(per.get(n.text) || []), n.sec]);
      // the note's text names ids only, and ids repeat across replies: two merges of the same ids in two sections are two
      // notes; one merge is one note, in the section where it was made (M.mergeSec: text → the sections of its merge acts)
      for (const [t, secs] of per) { const made = M.mergeSec.get(t); const twice = secs.filter((h, i) => secs.indexOf(h) !== i); const elsewhere = made ? secs.filter((h) => !made.has(h)) : [];
        ok(P1, c1, RC.oneNote, !twice.length && !elsewhere.length, `${what}: the merge note ${JSON.stringify(t)} shown ${secs.length} time(s), in ${JSON.stringify(secs.map((h) => h?.slice(0, 8)))}${made ? `; its merge was made in ${JSON.stringify([...made].map((h) => h?.slice(0, 8)))}` : ''}; the sections shown: ${JSON.stringify((g.replies || []).map((h) => h?.slice(0, 8)))}`); } }
    // a known thing merged away (`{thing} is merged into {id} of Reply {h} and will be saved with it.`), and a known survivor
    // (`{id} of Reply {h} is merged into {thing}; the merge is on its block in Reply {h}.`), in sections other than the merge's
    const NOACT = ['Confirm assessed', 'Merge with…', 'Split…', 'Reject thing'];
    for (const n of obs.mergeNotes) { const pr = pairOf(n); if (!pr) continue; const h = (n.sec || '').slice(0, 8);
      const later = (h) => (g.replies.indexOf(h) > g.replies.indexOf(n.sec)); // UI-CONTRACT: the merged-into block is "inside a later reply"; the merged-from block "inside a reply other than the one where the merge was made"
      for (const b of obs.blocks.filter((z) => z.known && z.sec !== n.sec && ((z.id === pr.away && later(z.sec)) || z.id === pr.surv))) {
        const into = b.id === pr.away; const want = into ? `${pr.away} is merged into ${pr.surv} of Reply ${h} and will be saved with it.` : `${pr.away} of Reply ${h} is merged into ${pr.surv}; the merge is on its block in Reply ${h}.`;
        const notes = into ? b.mergedIntoNote : b.mergedFromNote; const strip = (t) => t.replace(/\s*Go to the merge$/, '');
        const bad = []; if (notes.length !== 1 || strip(notes[0]) !== want) bad.push(`note ${JSON.stringify(notes)}, want ${JSON.stringify(want)}`);
        if (!b.goToMerge.includes('Go to the merge')) bad.push('no Go to the merge');
        if (into && b.mergedInto !== pr.surv) bad.push(`data-merged-into ${JSON.stringify(b.mergedInto)}, want ${JSON.stringify(pr.surv)}`);
        if (b.ownMergeNotes || b.confirmation) bad.push(`${b.ownMergeNotes} merge note(s), confirmation ${JSON.stringify(b.confirmation)}`);
        const acts = b.allButtons.filter((t) => NOACT.includes(t)); if (acts.length) bad.push(`acts offered ${JSON.stringify(acts)}`);
        ok(P1, c1, into ? RC.mergedInto : RC.mergedFrom, !bad.length, `${what}: the known block ${b.id} in reply ${b.sec?.slice(0, 8)} (the merge ${JSON.stringify(n.text)} in ${h}): ${bad.join('; ')}`);
      } }
    // a reply other than the merge's that names the known thing (a mapping's `about` or `referent` is its key) and whose
    // section shows items it says about it: that section shows the known block by its key (merged away: only in a later
    // reply), not a block of its own (J-M6-6: session 110 showed it as the later reply's t1)
    for (const n of obs.mergeNotes) { const pr = pairOf(n); if (!pr) continue;
      for (const [key, into] of [[pr.away, true], [pr.surv, false]]) { if (/^t\d+$/.test(key)) continue;
        for (const h of g.replies) { if (h === n.sec || (into && !(g.replies.indexOf(h) > g.replies.indexOf(n.sec)))) continue; const rp = M.rpBySha.get(h); if (!rp) continue;
          const about = new Set((rp.obj.mappings || []).filter((m) => m.about === key || m.referent === key).map((m) => m.key)); if (!about.size || !obs.blocks.some((b) => b.sec === h && b.items.some((k) => about.has(k)))) continue;
          ok(P1, c1, into ? RC.mergedInto : RC.mergedFrom, obs.blocks.some((b) => b.sec === h && b.known && b.id === key), `${what}: reply ${h.slice(0, 8)} names ${key} (${into ? 'merged into' : 'the survivor of'} ${JSON.stringify(n.text)} in reply ${n.sec?.slice(0, 8)}) and shows its items ${JSON.stringify([...about])}, with no known block ${key}; its blocks: ${JSON.stringify(obs.blocks.filter((b) => b.sec === h).map((b) => [b.id, b.known ? 'known' : '', b.items]))}`); } } }
    for (const b of obs.blocks.filter((z) => z.mergedIntoNote.length || z.mergedFromNote.length || z.mergedInto !== null)) // a block the page marks so, whatever note the harness found
      if (!obs.mergeNotes.some((n) => { const pr = pairOf(n); return pr && n.sec !== b.sec && (b.id === pr.away || b.id === pr.surv); })) fail(P1, c1, b.mergedFromNote.length ? RC.mergedFrom : RC.mergedInto, `${what}: the block ${b.id} in reply ${b.sec?.slice(0, 8)} reads ${JSON.stringify([...b.mergedIntoNote, ...b.mergedFromNote])}, but no merge note in another section names it`);
  };
  // the model follows the page: confirmations and relations as shown (after an act these may change by the letter of
  // V-O1 v1.0; after a non-act the change has already been counted as a failure)
  const CONF_RE = /^Evidence and rationale assessed by (.*)\. This records a review of them; it identifies no individual\.$/s;
  const adopt = (obs, why) => {
    for (const [ref, shown] of Object.entries(stateOf(obs).conf)) { const c = M.conf.get(ref);
      if (shown && (!c || CONFIRMED(c.by) !== shown)) { const g = CONF_RE.exec(shown); M.conf.set(ref, { by: g ? g[1] : shown, adopted: true }); ex.adopted[why.split(' ')[0] + ':confirmation shown'] = (ex.adopted[why.split(' ')[0] + ':confirmation shown'] || 0) + 1; }
      else if (!shown && c) { M.lostConf.set(ref, c); M.conf.delete(ref); ex.adopted[why.split(' ')[0] + ':confirmation gone'] = (ex.adopted[why.split(' ')[0] + ':confirmation gone'] || 0) + 1; } }
    for (const it of obs.items) if (it.chooser) { const v = it.chooser.value || ''; if ((M.rel.get(it.key) ?? '') !== v) { if (v) M.rel.set(it.key, v); else M.rel.delete(it.key); ex.adopted[why.split(' ')[0] + ':relation'] = (ex.adopted[why.split(' ')[0] + ':relation'] || 0) + 1; } }
  };
  const sameState = (a, b, what, allow = {}) => {
    const NA = 'a step that is not an act changes no decision, name, null-equivalents, relation, confirmation, merge or split';
    if (allow.act) { // an act: decisions only for the keys it names; other changes (relations, confirmations, merges, splits) counted
      for (const [k, x] of Object.entries(a.items)) { const y = b.items[k]; if (!y || allow.keys.has(k)) continue; ok(P1, c1, 'an act changes decisions only for the keys it names', x.dec === y.dec, `${what}: ${k} ${JSON.stringify(x.dec)} → ${JSON.stringify(y.dec)}`); if (x.rel !== null && y.rel !== null && x.rel !== y.rel) ex.actSideEffects[`${allow.act}:relation`] = (ex.actSideEffects[`${allow.act}:relation`] || 0) + 1; }
      for (const [k, x] of Object.entries(a.conf)) if (k in b.conf && x !== b.conf[k] && !(allow.conf && allow.conf.has(k))) ex.actSideEffects[`${allow.act}:confirmation`] = (ex.actSideEffects[`${allow.act}:confirmation`] || 0) + 1;
      if (!allow.thing && (JSON.stringify(a.merges) !== JSON.stringify(b.merges) || JSON.stringify(a.splits) !== JSON.stringify(b.splits))) ex.actSideEffects[`${allow.act}:merge or split`] = (ex.actSideEffects[`${allow.act}:merge or split`] || 0) + 1;
      return;
    }
    ok(P1, c1, 'a step that is not an act changes no decision, name, null-equivalents, relation, confirmation, merge or split', a.name === b.name || allow.name, `${what}: name ${JSON.stringify(a.name)} → ${JSON.stringify(b.name)}`);
    for (const [k, x] of Object.entries(a.items)) { const y = b.items[k]; if (!y || (allow.keys && allow.keys.has(k))) continue; ok(P1, c1, 'a step that is not an act changes no decision, name, null-equivalents, relation, confirmation, merge or split', x.dec === y.dec && (x.rel === y.rel || x.rel === null || y.rel === null || allow.rel || (y.rel === '' && y.cl)) && (x.ne === y.ne || x.ne === null || y.ne === null), `${what}: ${k} ${JSON.stringify(x)} → ${JSON.stringify(y)}`); }
    for (const [k, x] of Object.entries(a.conf)) if (k in b.conf && !(allow.conf && allow.conf.has(k))) ok(P1, c1, 'a step that is not an act changes no decision, name, null-equivalents, relation, confirmation, merge or split', x === b.conf[k], `${what}: confirmation ${k} ${JSON.stringify(x)} → ${JSON.stringify(b.conf[k])}`);
    if (!allow.thing) ok(P1, c1, 'a step that is not an act changes no decision, name, null-equivalents, relation, confirmation, merge or split', JSON.stringify(a.merges) === JSON.stringify(b.merges) && JSON.stringify(a.splits) === JSON.stringify(b.splits), `${what}: merges/splits ${JSON.stringify([a.merges, a.splits])} → ${JSON.stringify([b.merges, b.splits])}`);
  };

  // ---- page steps
  // the marked element can be replaced by a re-render between marking and clicking (session 169 of the m6 run): it is
  // found and marked again, up to three times
  const markClick = async (fn, arg) => { for (let t = 0; ; t++) { const found = await page.evaluate(fn, arg); if (!found) return false; try { await page.locator('[data-vo-go]').first().click({ timeout: 10000 }); break; } catch (e) { if (t >= 2) throw e; rec.push({ t: 'remark' }); } } await page.evaluate(() => { for (const e of document.querySelectorAll('[data-vo-go]')) e.removeAttribute('data-vo-go'); }); await settle(); return true; };
  const itemButton = (idx, name) => { const it = o.items.find((z) => z.idx === idx); rec.push({ t: 'item', key: it?.key, nth: it ? o.items.filter((z) => z.idx < idx && z.key === it.key).length : null, name }); return itemButton0(idx, name); };
  const itemButton0 = (idx, name) => markClick(({ idx, name }) => { const vis = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); const it = [...document.querySelectorAll('[data-testid="item"]')].filter((e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; })[idx]; const b = it && [...it.querySelectorAll('button')].find((x) => x.textContent.replace(/\s+/g, ' ').trim() === name && !x.disabled && vis(x)); if (!b) return false; b.setAttribute('data-vo-go', ''); return true; }, { idx, name });
  // a block is pressed by its position j among the thing blocks, checked against its reference: split blocks have no
  // data-thing, and after a merge several split blocks can carry the same data-report and data-split-from (the survivor)
  const blockButton = (ref, name, j) => { rec.push({ t: 'block', ref, name, nth: j === undefined ? 0 : o.blocks.filter((z) => z.ref === ref && z.j < j).length }); return blockButton0(ref, name, j); };
  const blockButton0 = (ref, name, j) => markClick(({ ref, name, j }) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const refOf = (b) => (b.hasAttribute('data-split-from') ? `split:${b.dataset.report ?? ''}|${b.getAttribute('data-split-from')}|${b.dataset.thing ?? ''}` : b.hasAttribute('data-known') ? `known:${b.dataset.thing}` : `${b.dataset.report}|${b.dataset.thing}`); const all = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')]; const b = j !== undefined && j !== null ? (all[j] && refOf(all[j]) === ref ? all[j] : null) : all.find((x) => refOf(x) === ref); const btn = b && [...b.querySelectorAll('button')].find((x) => x.closest('[data-testid="thing"]') === b && !x.closest('[data-testid="item"]') && norm(x.textContent) === name && !x.disabled); if (!btn) return false; btn.setAttribute('data-vo-go', ''); return true; }, { ref, name, j });
  const copyPrompt = async (bi) => { await page.evaluate(() => navigator.clipboard.writeText('')); await page.locator('[data-testid="batch"]').nth(bi).getByRole('button', { name: 'Copy prompt', exact: true }).click(); await page.waitForFunction(() => navigator.clipboard.readText().then((t) => t.length > 0), null, { timeout: 10000 }); return page.evaluate(() => navigator.clipboard.readText()); };
  const pasteLog = []; // every reply checked, in order, with its report's sha256 when the CLI validates it (the work file's r<k> tokens)
  const pasteText = async (text) => { rec.push({ t: 'paste', text }); pasteLog.push({ text, sha: null }); await page.getByLabel('Paste reply').fill(text); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); };
  const saveNow = async () => { rec.push({ t: 'save' }); let dl = null; const h = (d) => { dl = d; }; page.on('download', h); await page.getByRole('button', { name: 'Save SDD', exact: true }).click(); await settle(); const t0 = Date.now(); while (!dl && Date.now() - t0 < 2500) await page.waitForTimeout(100); page.off('download', h); if (!dl) return null; M.savedNames.push(dl.suggestedFilename()); return readFileSync(await dl.path()); };

  async function buildAndCopy(lines) {
    rec.push({ t: 'build', lines });
    const before = stateOf(o);
    await page.getByLabel('Lines per batch', { exact: true }).fill(lines ? String(lines) : ''); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
    const nb = await page.locator('[data-testid="batch"]').count(); M.prompts = []; M.replies = new Map();
    for (let b = 0; b < nb; b++) {
      const text = await copyPrompt(b); const p = parsePromptV4(text); const P = f(`prompt-${allPrompts.length}.txt`); /* Task F: one file per prompt built; before, `prompt-${b}.txt` was written again at each build, so a replaced prompt's file held its replacement */ writeFileSync(P, text); corpus.addText(text); for (const l of [...p.dataLines, ...p.knownLines]) corpus.addJson(l);
      M.prompts.push({ text, path: P, keys: p.data.map((d) => d.key), known: p.known, previous: p.previous });
      allPrompts.push({ sha: sha(Buffer.from(text, 'utf8')), bytes: Buffer.byteLength(text, 'utf8'), path: P, batch: b, nb });
    }
    { // reliance: the CLI's C-S3 PromptSet for the same inputs (its warnings, e.g. W-PROMPT-LINES, are shown by the page)
      const od = f('promptset'); const args = ['prompt', K, I, ...(lines ? ['--max-lines', String(lines)] : []), ...(M.prevPath ? ['--previous', M.prevPath] : []), '--out-dir', od];
      const pr = await sdd(args, { netlog: NETLOG }); corpus.addText(pr.stdout.toString('utf8')); corpus.addText(pr.stderr || '');
      for (const fn of ['prompt-set.jsonld']) { const fp = join(od, fn); if (existsSync(fp)) corpus.addJson(readFileSync(fp, 'utf8')); }
    }
    o = await observe(page); sameState(before, stateOf(o), 'build/copy'); return nb;
  }
  async function paste(b, kind) {
    const pmt = M.prompts[b]; if (!pmt) return;
    const valid = g4.reply(pmt.text); let text, expect = null, cls = kind;
    const earlier = pasteLog.filter((z) => z.sha && z.b === b);
    const ckPrompt = pmt.path; // the prompt the CLI checks the reply against (reliance): the current prompt of its batch
    let replaced = false;
    // the same reply checked again (CV-O2): an earlier validated paste's exact text. Task F (Q-D2, option A; CV-O1 as revised
    // 2026-12-14: "A reply is checked against the current prompt of its batch: the last one built for that batch. A reply
    // made for a prompt that has since been replaced is checked against its replacement, and is validated only if it
    // passes that check"). Before: "which prompt the page checks it against is not stated" and the harness accepted the
    // CLI's verdict on any prompt built in the session (counted as againSupersededValidated); now it is checked against the
    // current prompt only, and the verdict is not assumed (expect null: the CLI on the current prompt decides)
    if (kind === 'valid' && earlier.length && r.bool(0.25)) { const z = r.pick(earlier); text = z.text; expect = null; cls = 'again'; replaced = z.pmtText !== pmt.text; }
    else if (kind === 'valid') { text = toPaste(valid, r.pick(['fenced', 'bare', 'compact'])); expect = 'validated'; }
    else if (kind === 'mutated') { const mu = mutate(valid, parsePromptV4(pmt.text), r, r.pick(MUTATIONS)); if (!mu) return paste(b, 'valid'); text = toPaste(mu.reply); expect = 'rejected'; cls = `mutated:${mu.what.split(' ')[0]}`; }
    else if (kind === 'decides') { // v1.0 K2: thing-level decision-like members (R-S10)
      const x = JSON.parse(JSON.stringify(valid)); const w = r.pick(['confirmation', 'mergedInto', 'relation', 'acceptance']);
      if (w === 'relation') { const a = x.mappings.find((m) => 'about' in m); if (!a) return paste(b, 'valid'); a.relation = 'bfo:BFO_0000178'; }
      else if (!x.things.length) return paste(b, 'valid'); else { const t = r.pick(x.things); t[w] = w === 'mergedInto' ? 't1' : { by: 'Mallory', at: '2026-01-01T00:00:00Z' }; }
      text = toPaste(x); expect = 'rejected'; cls = `decides:${w}`;
    } else { const k = k2Paste(r, valid); text = k.text; expect = k.expect === 'either' ? null : k.expect; cls = `k2:${k.id}`; }
    ex.pastes[cls] = (ex.pastes[cls] || 0) + 1; corpus.addPaste(text);
    const PP = f('paste.txt'); writeFileSync(PP, text);
    const bEff = b;
    let repText = '', rep = null;
    { const ck = await sdd(['check', K, ckPrompt, PP], { netlog: NETLOG }); repText = ck.stdout.toString('utf8'); try { rep = JSON.parse(repText); corpus.addJson(repText); } catch { } }
    const reportsShown = () => page.evaluate(() => [...document.querySelectorAll('[data-testid="reply"]')].map((e) => e.dataset.report || ''));
    const before = stateOf(o); const nRep0 = await page.locator('[data-testid="reply"]').count(); const reps0 = await reportsShown();
    const secOf = async (h) => page.locator(`[data-testid="reply"][data-report="${h}"]`).count();
    const secList = () => page.evaluate(() => [...document.querySelectorAll('[data-testid="reply"]')].map((e) => (e.dataset.report || '').slice(0, 8) + (e.querySelector('[data-testid="kept-for-acts"]') ? '(kept)' : ''))); const secs0 = await secList();
    await pasteText(text); o = await observe(page);
    const shaR = rep && repText ? sha(Buffer.from(repText)) : null;
    const sameReply = !!shaR && rep.status === 'validated' && pasteLog.slice(0, -1).some((z) => z.sha === shaR);
    const sec0 = shaR ? reps0.filter((h) => h === shaR).length : 0;
    pasteLog.at(-1).b = bEff; pasteLog.at(-1).pmt = ckPrompt; pasteLog.at(-1).pmtText = pmt.text;
    if (shaR) corpus.addText(shaR); // a reply's section heading quotes its CheckReport's sha256 (CV-O2: `Reply {h} · …`)
    { const aft = stateOf(o); const nRep1 = await page.locator('[data-testid="reply"]').count();
      if (sameReply && !sec0) ex.sameReplyAfterItsSectionWent = (ex.sameReplyAfterItsSectionWent || 0) + 1; // its section had gone (no item shown with it, no act on it): "no second section" does not apply
      else if (sameReply) { const sec1 = await secOf(shaR); const diffK = Object.keys({ ...before.items, ...aft.items }).filter((k) => JSON.stringify(before.items[k]?.dec) !== JSON.stringify(aft.items[k]?.dec));
        const confLost = Object.keys(before.conf).filter((k) => k in aft.conf && aft.conf[k] !== before.conf[k]); // a block no longer shown is not a confirmation lost
        ok(P1, c1, AC.same, !diffK.length && !confLost.length && JSON.stringify([before.merges, before.splits]) === JSON.stringify([aft.merges, aft.splits]), `${cls}: the same reply ${shaR.slice(0, 8)} again: decisions changed on ${JSON.stringify(diffK.slice(0, 4))}; confirmations changed on ${JSON.stringify(confLost)}; merges ${JSON.stringify(before.merges)} → ${JSON.stringify(aft.merges)}; splits ${JSON.stringify(before.splits)} → ${JSON.stringify(aft.splits)}`);
        const same = !diffK.length && JSON.stringify([before.conf, before.merges, before.splits]) === JSON.stringify([aft.conf, aft.merges, aft.splits]);
        ok(P1, c1, AC.sameNothing, same && nRep1 === nRep0 && sec1 === 1, `${cls}: the same reply ${shaR.slice(0, 8)} again: sections ${nRep0} → ${nRep1} (its own ${sec0} → ${sec1}); decisions changed on ${JSON.stringify(diffK.slice(0, 4))} ${diffK.slice(0, 2).map((k) => `${JSON.stringify(before.items[k]?.dec)} → ${JSON.stringify(aft.items[k]?.dec)}`).join('; ')}; confirmations, merges, splits ${JSON.stringify([before.conf, before.merges, before.splits]) === JSON.stringify([aft.conf, aft.merges, aft.splits]) ? 'kept' : `changed: ${JSON.stringify([before.conf, before.merges, before.splits]).replace(/[0-9a-f]{56}/g, '')} → ${JSON.stringify([aft.conf, aft.merges, aft.splits]).replace(/[0-9a-f]{56}/g, '')}`}; sections ${JSON.stringify(secs0)} → ${JSON.stringify(await secList())}`); }
      else if (shaR && o.status === VALIDATED) { // a known thing is one thing in every reply, named by key (V-O1: "a thing by report and id, or by key"; SDD R-S39): its
        // confirmation and its split are on the key, shown under whichever section shows it, and are not inherited
        const knownIds = new Set(o.blocks.filter((z) => z.known).map((z) => z.id)); // a split of a known thing names it by key (`th:…`, a type's key), a reply's thing by id (`tN`), also when the known block itself is not shown, and a confirmation shown on such a split block is the known thing's (R-S38: an entry naming the original covers both; Task D, session 110)
        const inh = o.blocks.filter((z) => z.report === shaR && !z.known && !(z.splitFrom && (knownIds.has(z.splitFrom) || !/^t\d+$/.test(z.splitFrom))) && (z.confirmation || z.splitFrom)).map((z) => z.ref); ok(P1, c1, AC.diff, !inh.length, `${cls}: the new reply ${shaR.slice(0, 8)}'s blocks show ${JSON.stringify(inh)} at once${inh.length ? `: ${JSON.stringify(o.blocks.filter((z) => z.report === shaR && inh.includes(z.ref)).map((z) => ({ id: z.id, items: z.items, splitFrom: z.splitFrom, confirmation: z.confirmation }))).slice(0, 600)}; the blocks shown: ${JSON.stringify(o.blocks.map((z) => [z.report?.slice(0, 8), z.id, z.known ? 'known' : '', z.items, z.confirmation ? 'confirmed' : ''])).slice(0, 900)}` : ''}`); }
      await relClearedCheck(before, aft, `paste ${cls}`); }
    { const aft = stateOf(o); const lostConf = Object.entries(before.conf).filter(([k, v]) => v && k in aft.conf && aft.conf[k] !== v).map(([k]) => k);
      const lostM = before.merges.filter((x) => !aft.merges.includes(x)), lostS = before.splits.filter((x) => !aft.splits.includes(x));
      ok(P1, c1, 'a paste leaves every Confirm assessed, merge and split held (V-O1 v1.0: they change only on CV-O2 acts)', !lostConf.length && !lostM.length && !lostS.length, `paste ${cls} (${o.status}): confirmations lost ${JSON.stringify(lostConf)}, merges lost ${JSON.stringify(lostM)}, splits lost ${JSON.stringify(lostS)}`);
      if (lostConf.length || lostM.length || lostS.length) { ex.thingActsLostOnPaste = (ex.thingActsLostOnPaste || 0) + 1; for (const k of lostConf) { M.lostConf.set(k, M.conf.get(k)); M.conf.delete(k); } before.conf = Object.fromEntries(Object.entries(before.conf).filter(([k]) => !lostConf.includes(k))); before.merges = aft.merges; before.splits = aft.splits; } }
    const validated = o.status === VALIDATED;
    if (rep && validated !== (rep.status === 'validated')) { // which prompt did the page check it against? the CLI on every prompt of the session (diagnostic only)
      const pageRep = await page.evaluate(() => [...document.querySelectorAll('[data-testid="reply"]')].map((e) => e.dataset.report).at(-1) || null);
      const tried = []; for (const [j, pp] of allPrompts.entries()) { const ck2 = await sdd(['check', K, pp.path, PP], { netlog: NETLOG }); let r2 = null; try { r2 = JSON.parse(ck2.stdout.toString('utf8')); } catch { } tried.push(`#${j}(batch ${pp.batch + 1}/${pp.nb}${pp.path === pmt.path ? ', current' : ''}${pp.path === ckPrompt ? ', its own' : ''}): ${r2?.status ?? 'none'}${r2 && sha(ck2.stdout) === pageRep ? ' = the last section shown' : ''}`); }
      rep.reliance = tried.join('; '); }
    if (rep) ok(P1, c1, 'the page validates a reply exactly when the CLI does (reliance)', validated === (rep.status === 'validated'), `${cls}: page ${o.status}, CLI ${rep.status}${rep.reliance ? `; the CLI on each prompt built in the session: ${rep.reliance}` : ''}`);
    if (expect === 'rejected' && validated) fail(P1, c1, 'a reply carrying a decision is rejected (R-S10)', `${cls} validated`);
    if (cls === 'again' || replaced) { // Task F (Q-D2 A): the verdict is the current prompt's, and a validated reply is shown under the report of that check
      if (replaced) { ex.pasteForReplacedPrompt = (ex.pasteForReplacedPrompt || 0) + 1; if (validated) ex.pasteForReplacedPromptValidated = (ex.pasteForReplacedPromptValidated || 0) + 1; }
      const shown = await reportsShown(); const shaC = rep && repText ? sha(Buffer.from(repText)) : null;
      // the same reply checked again after its section went changes nothing, and shows no section (W-PRO1-Δ26; counted sameReplyAfterItsSectionWent)
      ok(P1, c1, RC.current, !!rep && validated === (rep.status === 'validated') && (!validated || shown.includes(shaC) || (sameReply && !sec0)), `${cls}${replaced ? ' (a reply made for a prompt since replaced)' : ''}: page ${o.status}, the CLI on the current prompt of batch ${b + 1} ${rep?.status ?? 'none'}${validated && !shown.includes(shaC) && !(sameReply && !sec0) ? `; no section shows that check's report ${shaC?.slice(0, 8)} (shown ${JSON.stringify(shown.map((h) => h.slice(0, 8)))})` : ''}${rep?.reliance ? `; the CLI on each prompt built in the session: ${rep.reliance}` : ''}`); }
    sameState(before, stateOf(o), `paste ${cls}`);
    if (validated && rep && rep.status === 'validated') {
      const obj = cls === 'valid' ? JSON.parse(JSON.stringify(valid)) : answerOf(text);
      if (obj && Array.isArray(obj.mappings)) { const rp = { obj, text, rep, repText, sha: sha(Buffer.from(repText)) }; M.replies.set(bEff, rp); M.rpBySha.set(rp.sha, rp); if (pasteLog.length) pasteLog.at(-1).sha = rp.sha; if (!sameReply) for (const m of obj.mappings) M.latest.set(m.key, { rp, m }); } // Task E: the same reply checked again "changes nothing" (CV-O2): the replies keep the order in which they were first checked, and an undecided item stays with "the latest validated reply that covers it" (W-PRO1-Δ26)
    } else { M.rejectedSinceSave = true; }
    trace.push({ t: 'paste', b, cls, status: o.status });
  }
  // V-O1: "Cancel or Escape on a dialog ... record no act". The dismissal is judged here (nothing changed) and by the next
  // export's comparison (no act in its place: the order clause)
  async function dialogDismiss(d, what) {
    const s0 = stateOf(o); const how = r.bool(0.5) ? 'Escape' : 'Cancel'; rec.push({ t: 'dlgDismiss', how, what });
    if (how === 'Escape') await page.keyboard.press('Escape'); else await d.getByRole('button', { name: 'Cancel', exact: true }).click();
    await settle(); o = await observe(page); const s1 = stateOf(o); const open = await d.isVisible().catch(() => false);
    ok(P1, c1, AC.cancel, !open && JSON.stringify([s0.items, s0.conf, s0.merges, s0.splits]) === JSON.stringify([s1.items, s1.conf, s1.merges, s1.splits]), `${how} on the ${what} dialog: ${open ? 'the dialog is still open' : 'the state changed'}`);
    ex.dismissals = (ex.dismissals || 0) + 1; trace.push({ t: 'dlgDismiss', how, what });
  }
  // V-O1's one exception: a chosen relation a later reply or a merge makes unavailable is cleared, with CV-O2's text and no act
  async function relClearedCheck(before, after, what) {
    for (const [k, y] of Object.entries(after.items)) { const x = before.items[k]; if (!x || !x.rel || y.rel !== '') continue; // the chooser is still there, its choice gone
      const shown = await page.evaluate(({ k }) => [...document.querySelectorAll('[data-testid="item"]')].filter((e) => e.dataset.key === k).some((e) => [...e.querySelectorAll('[data-testid="relation-cleared"]')].some((t) => t.textContent.replace(/\s+/g, ' ').trim() === `The relation for ${k} was cleared: it no longer fits.`)), { k });
      ok(P1, c1, AC.relCleared, shown, `${what}: the relation ${x.rel} of ${k} was cleared with no relation-cleared text`); M.rel.delete(k); }
  }
  const answerOf = (text) => { const ob = (s) => { try { const v = JSON.parse(s); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch { return null; } }; const w = ob(String(text).trim()); if (w) return w; const fs = [...String(text).matchAll(/```json\n([\s\S]*?)```/g)]; return fs.length === 1 ? ob(fs[0][1]) : null; };

  async function setName(n) { rec.push({ t: 'name', n }); await page.getByLabel('Your name').fill(n); M.name = n; corpus.addText(n); await settle(); o = await observe(page); trace.push({ t: 'name', n }); rulingsCheck(o, `name ${JSON.stringify(n)}`); }
  // Task F (Q-D3 A): an attempt at a decide control with Your name empty. "An attempt is not an act and changes
  // nothing." The name is emptied (if typed), a decide control is drawn (rn), it must be disabled and described by the
  // name-required text; it is pressed (a mouse click at its centre) only when it is disabled, so a page that leaves it
  // enabled is not driven into an unnamed act; then the name is typed again as it was
  async function unnamedAttempt(what, only) {
    const prev = M.name; if (prev) await setName('');
    const cands = (o.gate?.gated || []).filter((z) => !only || z.t === only);
    if (cands.length) { const z = rn.pick(cands); ex.unnamedAttempts = (ex.unnamedAttempts || 0) + 1; rec.push({ t: 'unnamedAttempt', ctl: z.t, where: z.where }); trace.push({ t: 'unnamedAttempt', ctl: z.t, where: z.where });
      const before = stateOf(o); const n0 = performed.length;
      ok(P1, c1, RC.attempt, z.disabled && z.nr.includes(NAME_REQUIRED), `${what}: ${z.t}${z.where ? ` on ${z.where}` : ''} with Your name empty is ${z.disabled ? 'disabled' : 'enabled'} and ${z.nr.includes(NAME_REQUIRED) ? '' : 'not '}described by the name-required text`);
      if (z.disabled) {
        const box = await page.evaluate(({ gi }) => { const vis = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); const x = [...document.querySelectorAll('button')].filter((y) => vis(y) && !y.closest('[role="dialog"]'))[gi]; if (!x) return null; x.scrollIntoView({ block: 'center' }); const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, { gi: z.gi });
        if (box) { await page.mouse.click(box.x, box.y); await settle(); }
        const dlg = await page.locator('[role="dialog"]').filter({ visible: true }).count();
        if (dlg) { await page.keyboard.press('Escape'); await settle(); }
        o = await observe(page);
        ok(P1, c1, RC.attempt, !dlg && performed.length === n0, `${what}: pressing the disabled ${z.t} opened ${dlg} dialog(s)`);
        sameState(before, stateOf(o), `${what}: an attempt at ${z.t} with Your name empty`);
      } }
    if (prev) await setName(prev);
  }
  // Task F (J-M6-6 C; UI-CONTRACT: "a link Go to the merge (data-testid="go-to-merge") that focuses the authoritative
  // merge-note"): pressed on a drawn block (rn); the focus must be in the merge note naming the block's thing, in another
  // section, in view; it is no act
  async function goToMerge(what) {
    const cands = o.blocks.filter((b) => b.goToMerge.length); if (!cands.length) return;
    const b = rn.pick(cands); const before = stateOf(o); ex.goToMerge = (ex.goToMerge || 0) + 1; rec.push({ t: 'goToMerge', ref: b.ref, j: b.j }); trace.push({ t: 'goToMerge', id: b.id });
    const done_ = await markClick(({ j }) => { const el = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')][j]; if (!el) return false; const a = [...el.querySelectorAll('[data-testid="go-to-merge"]')].find((x) => x.closest('[data-testid="thing"]') === el); if (!a) return false; a.setAttribute('data-vo-go', ''); return true; }, { j: b.j });
    if (!done_) return;
    await page.waitForTimeout(300); // a smooth scroll ends
    const f = await page.evaluate(() => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const a = document.activeElement; const n = a && a.closest('[data-testid="merge-note"]'); if (!n) return { inNote: false, at: a ? `${a.tagName}${a.getAttribute('data-testid') ? `[${a.getAttribute('data-testid')}]` : ''}` : null };
      const r = n.getBoundingClientRect(); return { inNote: true, quoted: [...n.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)), sec: n.closest('[data-testid="reply"]')?.dataset.report ?? null, inView: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }; });
    o = await observe(page);
    ok(P1, c1, RC.goTo, f.inNote && f.quoted.includes(b.id) && f.sec !== b.sec && f.inView, `${what}: Go to the merge on ${b.id} in reply ${b.sec?.slice(0, 8)}: ${f.inNote ? `the focus is in the merge note naming ${JSON.stringify(f.quoted)} in reply ${f.sec?.slice(0, 8)}${f.inView ? '' : ', out of view'}` : `the focus is on ${f.at}, not in a merge note`}`);
    sameState(before, stateOf(o), `${what}: Go to the merge`);
  }
  // an act on items: returns after observing; `targets` are the keys allowed to change
  async function act(kind, fn, targets, extra = {}) {
    const before = stateOf(o); const bo = o; const by = M.name; const r0 = rec.length; const tc = Date.now(); const done_ = await fn(); const t1 = Date.now();
    if (!done_) return null;
    // Task F: a null-equivalents act has "the time of the commit" (CV-O2, 2026-12-14): its window starts at the commit (the
    // Tab, Enter or save), not at the first keystroke
    const t0 = typeof done_ === 'object' && done_.tCommit ? done_.tCommit : tc;
    o = await observe(page); ex.acts[kind] = (ex.acts[kind] || 0) + 1; M.actSinceSave = true; trace.push({ t: kind, ...extra });
    performed.push({ kind, extra, by, t0, t1, before, after: stateOf(o), bo, ao: o, rec: rec.slice(r0), targets, step });
    const after = stateOf(o);
    sameState(before, after, `act ${kind}`, { act: kind, keys: targets, thing: extra.thingAct, conf: extra.conf });
    if (kind === 'merge') await relClearedCheck(before, after, `act ${kind}`);
    adopt(o, `act ${kind}`);
    if (kind === 'rejectThing') for (const [k, y] of Object.entries(after.items)) { const x = before.items[k]; if (!x || x.dec === y.dec || targets.has(k)) continue; // reached beyond the targets (counted above): the model follows
      if (y.dec === `Rejected by ${M.name}`) { const src = replyOfKey(k); M.dec.set(k, { d: 'reject', by: M.name, t0, t1, reply: src && { rp: src.rp, m: src.m } }); if (carriedOf(k)) { M.recon.add(k); M.cleared.delete(k); } }
      else if (carriedOf(k) && y.dec === RECON(carriedOf(k).acceptance.by)) { M.dec.delete(k); M.recon.add(k); M.cleared.delete(k); } }
    return { t0, t1, before, after };
  }

  // ---- the session's steps
  const savedFiles = [];
  // Export review details (CV-O3): the downloaded sdd-review-{session}.json, parsed; null when nothing downloads
  const exportNow = async () => { rec.push({ t: 'export' }); const b = page.getByRole('button', { name: 'Export review details', exact: true }); if (!(await b.count()) || !(await b.first().isEnabled())) return { missing: true }; let dl = null; const h = (d) => { dl = d; }; page.on('download', h); await b.first().click(); await settle(); const t0 = Date.now(); while (!dl && Date.now() - t0 < 2500) await page.waitForTimeout(100); page.off('download', h); if (!dl) return null; const bytes = readFileSync(await dl.path()); const P = f('review.json'); writeFileSync(P, bytes); try { return { name: dl.suggestedFilename(), x: JSON.parse(bytes.toString('utf8')), path: P }; } catch { return { name: dl.suggestedFilename(), x: null, path: P }; } };

  // ---- V-O1, the act record (registrar's review of eb3de95, point 3): the acts the page exports are the actions
  // performed, with their targets, names, times and clearing actions. CV-O3: the review details hold "`acts`, every act
  // in order with its arguments, name and time" (sdd-relay-material/2), and /3 adds "the Confirm assessed, Merge, Split
  // and Relation acts". The spec does not fix an act's shape; as in harness/relay-material.mjs an act is read by its
  // strings: its kind (its first string member, `act`), the keys and thing references it names, and an ISO-8601 time.
  // The name is the act's `by`. Clause names follow the registrar's words until the spec text (p8-m6spec) lands.
  // Clause names: SDD-operator §9 V-O1 "Acts as performed" (2026-12-13), in its words. J-M6-1 is no longer kept apart:
  // V-O1 says every act carries "the name in Your name and the time of the click", so a null-equivalents act without
  // them fails the name and time clauses as any act would.
  const AC = { order: 'V-O1 acts as performed: one act per act-performing action, in order (a missing, extra or reordered act fails)',
    target: 'V-O1 acts as performed: each act with its kind, its target and its arguments (a retargeted act fails)',
    name: 'V-O1 acts as performed: each act with the name in Your name (a misattributed act fails)',
    time: 'V-O1 acts as performed: each act with the time of the click',
    clear: 'V-O1 acts as performed: every Clear decision with the act it clears',
    rt: "V-O1 acts as performed: Reject thing as CV-O2's per-item acts, in key order",
    reply: 'V-O1 acts as performed: an act on an item names the reply it was made on',
    save: 'V-O1 the save: no save gives "This save would not record your decisions as made, on {key}."',
    relCleared: "V-O1 the one exception: a chosen relation that no longer fits is cleared with CV-O2's text and no act",
    same: 'V-O1: checking the same reply again keeps every decision and act made on it and records none (CV-O2, the same reply)',
    sameNothing: 'V-O1: checking the same reply again changes nothing: no second section, the sections and the reply each item is shown with as they were (CV-O2)',
    diff: 'V-O1: a different reply inherits nothing from an earlier one, whatever ids it shares (CV-O2)',
    scopeC: "Reject thing's scope (CV-O2): every reference and containment one of whose ends is the type is reconsidered, never rejected",
    cancel: 'V-O1 acts as performed: Cancel or Escape on a dialog records no act and changes nothing' };
  // --control-drop-act KIND: a control, not a run: the acts of that kind are removed from what the page exported before the
  // comparison, as a page that failed to record them would export (e.g. confirm: the Confirm assessed act left out)
  const DROP = arg('--control-drop-act', null); const dropRe = DROP ? new RegExp(`^${DROP}`, 'i') : null;
  const strsOf = (v) => { const out = []; const w = (y) => { if (typeof y === 'string') out.push(y); else if (Array.isArray(y)) y.forEach(w); else if (y && typeof y === 'object') Object.values(y).forEach(w); }; w(v); return out; };
  const kindOf = (a) => (a && typeof a === 'object' ? (typeof a.act === 'string' ? a.act : Array.isArray(a) && typeof a[0] === 'string' ? a[0] : '') : '');
  const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/;
  const inWindow = (a, t0, t1) => strsOf(a).some((x) => ISO.test(x) && Math.floor(Date.parse(x) / 1000) >= Math.floor(t0 / 1000) && Math.floor(Date.parse(x) / 1000) <= Math.floor(t1 / 1000));
  // A block's ref (blockRef): `report|thing`, `known:K`, or for a block split off a thing `split:report|from|thing` (thing
  // empty when the block shows none). The thing such a block's act names is read as its report and its thing, or the
  // thing it was split from when it shows none.
  const splitParts = (ref) => { const [rep, from, thing] = ref.slice(6).split('|'); return { rep, id: thing || from, from }; };
  const refParts = (ref) => (ref.startsWith('known:') ? [ref.slice(6)] : ref.startsWith('split:') ? (({ rep, id }) => [rep, id])(splitParts(ref)) : ref.split('|'));
  // "Clear decision" on a confirmed split block: the page offers one Clear decision there; when it undid the split (the
  // block is gone after the click) the act performed is the split's clearing, else the confirmation's
  const splitUndone = (p, ref) => ref.startsWith('split:') && p.ao.blocks.filter((b) => b.ref === ref).length < p.bo.blocks.filter((b) => b.ref === ref).length;
  const lastRec = (p, t) => [...p.rec].reverse().find((x) => x.t === t);
  const decWord = (d) => (d?.startsWith('Accepted by') ? 'accept' : d?.startsWith('Rejected by') ? 'reject' : null);
  const CLEARING = new Set(['clear', 'clearConfirm', 'clearThingAct']);
  /** What one performed act must appear as: a list of expectations, each { re, must: [strings], opt, why }. */
  function expectFor(p) {
    const k = p.kind, B = p.before.items, A = p.after.items; const x = { ...p.extra, key: p.extra.key ?? lastRec(p, 'item')?.key };
    const one = (re, must, extra = {}) => [{ re, must, ...extra }];
    if (k === 'accept' || k === 'reject') { const want = `${k === 'accept' ? 'Accepted' : 'Rejected'} by ${p.by}`; const same = B[x.key]?.dec === want; return A[x.key]?.dec === want ? one(/^decide$/, [x.key, k], { opt: same }) : []; }
    if (k === 'acceptAllCancel') return [];
    if (k === 'acceptAll') { const ch = Object.keys(A).filter((key) => A[key].dec === `Accepted by ${p.by}` && B[key]?.dec !== A[key].dec); return ch.length ? one(/^acceptAll$/i, ch, { exactKeys: ch }) : []; }
    if (k === 'clear') { const w = decWord(B[x.key]?.dec); return one(/^clear ?decision$/i, [x.key, ...(w ? [w] : [])], { clearing: true }); }
    const ref = x.ref ?? [...(x.conf || [])][0] ?? '';
    // a split block shows the thing it was split from; after a merge it shows the survivor, and the act may name the thing
    // merged into it: the id is judged up to the merges exported before the act (`viaMerge`)
    // Task F (CI's rc-vo session 280): a split of a known thing (`split:<report>|<key>|`, its `from` a key, not `tN`) is named
    // by that key (V-O1: "a thing by report and id, or by key"; R-S38: a confirmation of the thing split covers the thing the
    // split makes), not by the section's report
    const knownSplit = (r) => r.startsWith('split:') && !/^t\d+$/.test(splitParts(r).from);
    const sp = ref.startsWith('split:') && !knownSplit(ref) ? { viaMerge: refParts(ref)[1] } : {}; const mustOf = (r) => (knownSplit(r) ? [splitParts(r).from] : r.startsWith('split:') ? [refParts(r)[0]] : refParts(r));
    if (k === 'confirm') return one(/^confirm$/, mustOf(ref), sp);
    // a confirmation is shown on the block of the thing that survives the merges (R-S38: an entry naming a thing merged into
    // the survivor covers it), so the Clear decision pressed on t1's block may clear the Confirm assessed act that named
    // t2, merged into t1 (Task D, session 37): the act cleared is judged by `clears`, and its thing up to the merges
    if (k === 'clearConfirm') return splitUndone(p, ref) ? one(/^clear ?split$/i, mustOf(ref), { clearing: true, ...sp }) : one(/^clear ?confirm(ation)?$/i, ref.startsWith('split:') ? mustOf(ref) : [refParts(ref)[0]], { clearing: true, ...(ref.startsWith('split:') ? sp : { viaMerge: refParts(ref)[1] }), clearsKind: /^confirm$/ });
    if (k === 'relation') return one(/^relation$/, [x.key, ...(x.v ? [x.v] : [])], { relationIs: x.v || null, clearing: !x.v, opt: (B[x.key]?.rel ?? '') === (x.v || '') }); // choosing the value already chosen changes nothing
    // an entry that leaves the field's text as it was (the same text typed again) commits no change. Before (Task E): "W-PRO1-Δ24
    // and Δ25 speak of entries made, and the spec does not say whether such an entry is an act, so either is taken" (an
    // optional act). Task F: CV-O2 as revised 2026-12-14 says it: "A commit whose text equals the field's text at its last
    // commit (or, before any, when it was shown) is no act." So no act is expected, and one exported fails; counted (nullEqUnchanged)
    if (k === 'nullEq') { const v = lastRec(p, 'nullEq'); if ((B[x.key]?.ne ?? '') === (v?.v ?? '')) return []; return one(/null/i, [x.key, ...(v ? [v.v] : [])]); }
    if (k === 'merge') { const b = lastRec(p, 'block'), m = lastRec(p, 'mergePick'); return one(/^merge$/, [...(b ? refParts(b.ref) : []), ...(m ? [m.label] : [])].filter(Boolean)); }
    if (k === 'split') { const b = lastRec(p, 'block'), sp = lastRec(p, 'splitPick'); return one(/^split$/, [...(b ? refParts(b.ref).filter((z) => !z.startsWith('split:')) : []), ...(sp ? sp.labels : [])].filter(Boolean)); }
    if (k === 'reconsider') { const nw = Object.keys(A).filter((key) => A[key].dec.startsWith('Reconsidering.') && !B[key]?.dec.startsWith('Reconsidering.')); return one(/^reconsider$/i, [x.key, ...nw]); }
    if (k === 'keep') return one(/keep/i, [x.key]);
    if (k === 'clearThingAct') { const lostM = p.before.merges.filter((m) => !p.after.merges.includes(m)); const ct = lastRec(p, 'clearThingAct'); if (ct?.merge ?? lostM.length) return one(/^clear ?merge$/i, [], { clearing: true }); // the button pressed was a merge note's (two identical notes read as one)
      const gone = p.bo.blocks.filter((b) => b.splitFrom && !p.ao.blocks.some((z) => z.ref === b.ref && JSON.stringify(z.items) === JSON.stringify(b.items))); return one(/^clear ?split$/i, gone[0] ? gone[0].items : [], { clearing: true }); }
    if (k === 'rejectThing') return [{ group: true }];
    return [{ re: /^$/, must: [], unknownKind: k }];
  }
  /** The ids (or work-file tokens) joined by the merge acts among `acts` (the thing ids of each merge act are one class). */
  const mergeClass = (acts, x, idsOf) => { const cls = new Set([x]); let grew = true; const ms = acts.filter((a) => /^merge/i.test(kindOf(a))).map(idsOf); while (grew) { grew = false; for (const m of ms) if (m.some((z) => cls.has(z)) && m.some((z) => !cls.has(z))) { m.forEach((z) => cls.add(z)); grew = true; } } return cls; };
  const idsOfExport = (a) => (Array.isArray(a.things) ? a.things.map((t) => t?.id).filter(Boolean) : []);
  const idsOfWork = (a) => a.slice(1).filter((z) => typeof z === 'string' && /^r\d+:/.test(z));
  /** Compares the exported acts with `performed`; one failure per export, at the first disagreement. */
  function actsAgree(acts, what) {
    if (!Array.isArray(acts)) { fail(P1, c1, AC.order, `${what}: the export has no acts array`); return; }
    let i = 0; const ctx = (j) => JSON.stringify(acts.slice(Math.max(0, j - 1), j + 2)).slice(0, 500);
    for (const p of performed) {
      for (const e of expectFor(p)) {
        if (e.group) { // Reject thing: "as one act per item" — a decide (reject) per item it rejected, a reconsider per carried item it reconsidered
          const ch = Object.keys(p.after.items).filter((key) => p.after.items[key].dec !== p.before.items[key]?.dec);
          // an item this act left as it was (already rejected by the same name) is in reach: the page may or may not record
          // its per-item act. Its act is the group's only while the group's acts stay in key order ("recorded in the key order
          // of their items"); one out of that order, in the same second, is the next action's (Task E, session 105). Task F:
          // the earlier rule (not when the next action decides that item) failed CI's rc-vo session 83, where the page
          // recorded the group's act for the item and none for the next Reject, which changed nothing (no act). Items the act
          // changed are always the group's, so a page that records them out of key order still fails the key-order clause.
          const reach = new Set([...ch, ...Object.keys(p.after.items).filter((key) => p.after.items[key].dec === `Rejected by ${p.by}`)]);
          const chSet = new Set(ch); let lastRejKey = null;
          const got = [], taken = new Set(); // reconsiders, and a reject per item, each item once: an Accept made just after, in the same second, is not taken (sessions 91, 226, 291)
          const isRecon = (a) => /^reconsider$/i.test(kindOf(a)) || (/^clearDecision$/i.test(kindOf(a)) && (p.extra.scopeC || []).includes(a.key)), isRej = (a) => /^decide$/i.test(kindOf(a)) && strsOf(a).includes('reject') && strsOf(a).some((z) => reach.has(z) && !taken.has(z) && (chSet.has(z) || lastRejKey === null || lastRejKey < z));
          while (i < acts.length && (isRecon(acts[i]) || isRej(acts[i])) && strsOf(acts[i]).some((z) => reach.has(z)) && inWindow(acts[i], p.t0, p.t1)) { if (!isRecon(acts[i])) strsOf(acts[i]).filter((z) => reach.has(z)).forEach((z) => { taken.add(z); lastRejKey = z; }); got.push(acts[i++]); }
          const decided = new Set(got.filter((a) => /^decide$/.test(kindOf(a)) && strsOf(a).includes('reject')).flatMap((a) => strsOf(a).filter((z) => reach.has(z))));
          const recon = new Set(got.filter((a) => /^reconsider$/i.test(kindOf(a))).flatMap((a) => strsOf(a).filter((z) => reach.has(z))));
          const missR = ch.filter((key) => p.after.items[key].dec === `Rejected by ${p.by}` && !decided.has(key)), missC = ch.filter((key) => p.after.items[key].dec.startsWith('Reconsidering.') && !recon.has(key) && !decided.has(key));
          const clearedK = new Set(got.filter((a) => /^clearDecision$/i.test(kindOf(a))).map((a) => a.key));
          const missX = ch.filter((key) => (p.extra.scopeC || []).includes(key) && !p.after.items[key].dec.startsWith('Reconsidering.') && !p.after.items[key].dec.startsWith('Rejected by') && !clearedK.has(key));
          if (missR.length || missC.length || missX.length) { fail(P1, c1, AC.order, `${what}: Reject thing at step ${p.step} rejected ${JSON.stringify(missR)}, reconsidered ${JSON.stringify(missC)} and cleared ${JSON.stringify(missX)} with no act exported for them; exported here ${ctx(i)}`); return; }
          for (const a of got) { if (!checkNameTime(a, p, what)) return; }
          { const ks = got.map((a) => (typeof a.key === 'string' ? a.key : strsOf(a).find((z) => reach.has(z)))); const sorted = ks.every((k, j) => j === 0 || ks[j - 1] <= k);
            okOnce(p, 'x', AC.rt, sorted, `${what}: Reject thing at step ${p.step}: its acts name ${JSON.stringify(ks)}, not in key order`); }
          continue;
        }
        const a = acts[i];
        if (e.unknownKind) { fail(P1, c1, AC.order, `${what}: the harness has no expectation for its act ${e.unknownKind}`); return; }
        // an act that changed nothing (e.g. Accept on an item already accepted by the same name) may or may not be recorded
        // (it is taken as recorded only when the act in its place is it in every respect: kind, targets, value, name and
        // time; else a later act of the same kind and key would be consumed in its place)
        if (e.opt && !(a && e.re.test(kindOf(a)) && e.must.every((z) => strsOf(a).includes(z)) && !('relationIs' in e && 'relation' in a && (a.relation ?? null) !== e.relationIs) && a.by === p.by && inWindow(a, p.t0, p.t1))) continue;
        if (!a || !e.re.test(kindOf(a))) {
          fail(P1, c1, e.clearing ? AC.clear : AC.order, `${what}: ${p.kind} at step ${p.step} (${JSON.stringify(e.must).slice(0, 200)}) by ${JSON.stringify(p.by)}: ${a ? `the act exported in its place is ${JSON.stringify(a).slice(0, 300)}` : 'no act exported for it (the export ends)'}; context ${ctx(i)}`); return;
        }
        const S = strsOf(a); const miss = e.must.filter((z) => !S.includes(z));
        if (e.viaMerge && !(a.thing && [...mergeClass(acts.slice(0, i), e.viaMerge, idsOfExport)].includes(a.thing.id))) miss.push(`${e.viaMerge} (or a thing merged with it)`);
        const extraKeys = e.exactKeys ? S.filter((z) => slotKeys.includes(z) && !e.exactKeys.includes(z)) : [];
        const relBad = 'relationIs' in e && 'relation' in a && (a.relation ?? null) !== e.relationIs;
        if (e.clearsKind) { const c = Number.isInteger(a.clears) ? acts[a.clears] : null; if (!(c && e.clearsKind.test(kindOf(c)) && JSON.stringify(c.thing) === JSON.stringify(a.thing))) miss.push(`the act it clears (clears ${JSON.stringify(a.clears)}: ${JSON.stringify(c).slice(0, 160)}) is a confirm act on its thing`); }
        if (miss.length || extraKeys.length || relBad) { fail(P1, c1, e.clearing ? AC.clear : AC.target, `${what}: ${p.kind} at step ${p.step}: the exported act ${JSON.stringify(a).slice(0, 300)} ${miss.length ? `does not name ${JSON.stringify(miss)}` : ''}${extraKeys.length ? ` names keys not acted on ${JSON.stringify(extraKeys)}` : ''}${relBad ? ` has relation ${JSON.stringify(a.relation)}, chosen ${JSON.stringify(e.relationIs)}` : ''}`); return; }
        pass(P1, c1, e.clearing ? AC.clear : AC.target);
        if (p.extra.rp && /^decide$/.test(kindOf(a))) okOnce(p, 'x', AC.reply, a.report === p.extra.rp, `${what}: ${p.kind} at step ${p.step} on ${p.extra.key}: the act ${JSON.stringify(a).slice(0, 250)} names report ${JSON.stringify(a.report)}; the item was decided on the reply ${p.extra.rp}`);
        if (!checkNameTime(a, p, what)) return;
        i++;
      }
    }
    if (i < acts.length) { fail(P1, c1, AC.order, `${what}: ${acts.length - i} exported act(s) after the last act performed: ${ctx(i)}`); return; }
    pass(P1, c1, AC.order);
  }
  // a name, time or null-equivalents judgement is made once per act performed and per record (the review details, the
  // work file): the same act re-read at every later export is not counted again
  const judged = new WeakMap();
  const okOnce = (p, chan, clause, cond, detail) => { const k = `${chan}|${clause}`; let m = judged.get(p); if (!m) judged.set(p, (m = new Set())); if (m.has(k)) return; m.add(k); ok(P1, c1, clause, cond, detail); };
  const checkNameTime = (a, p, what) => {
    const nameOk = a && typeof a === 'object' && !Array.isArray(a) && 'by' in a && a.by === p.by;
    okOnce(p, 'x', AC.name, nameOk, `${what}: ${p.kind} at step ${p.step}: the act ${JSON.stringify(a).slice(0, 250)} ${a && 'by' in a ? `names ${JSON.stringify(a.by)}` : 'carries no name'}; Your name was ${JSON.stringify(p.by)}`);
    okOnce(p, 'x', AC.time, inWindow(a, p.t0, p.t1), `${what}: ${p.kind} at step ${p.step}: the act ${JSON.stringify(a).slice(0, 250)} carries no time within its click (${new Date(p.t0).toISOString()} to ${new Date(p.t1).toISOString()})`);
    return true; // a name or time fault is counted, and the comparison of the order and targets goes on
  };
  // CV-O4 (project mode): the session's work file, sdd/work/session-*.json, read through OPFS
  const readWork = () => page.evaluate(async () => { try { const d = await (await (await (await navigator.storage.getDirectory()).getDirectoryHandle('V-O project')).getDirectoryHandle('sdd')).getDirectoryHandle('work'); const out = []; for await (const [n, h] of d.entries()) if (h.kind === 'file') out.push([n, await (await h.getFile()).text()]); return out; } catch (e) { return String(e); } });
  async function workCheck(what) {
    await page.waitForTimeout(300); // autosave is one save at a time (CV-O4)
    const w = await readWork(); if (!Array.isArray(w) || w.length !== 1) { fail(P1, c1, AC.order, `${what}: the project holds ${Array.isArray(w) ? w.length : 'no'} work file(s) ${typeof w === 'string' ? w : ''}`); return; }
    const P = f('work.json'); writeFileSync(P, w[0][1]); let x; try { x = JSON.parse(w[0][1]); } catch { fail(P1, c1, AC.order, `${what}: the work file is not JSON`); return; }
    ok(P1, c1, AC.order, x.format === 'sdd-work/4', `${what}: work file format ${JSON.stringify(x.format)}`);
    workAgree(dropRe && Array.isArray(x.acts) ? x.acts.filter((a) => !(Array.isArray(a) && dropRe.test(String(a[0])))) : x.acts, what); ex.workFilesChecked = (ex.workFilesChecked || 0) + 1;
  }
  // The work file (sdd-work/4) is the session's replay log: acts as arrays [kind, …arguments], the name set by its own
  // setName act, a thing of a reply as `r<k>:<id>` (k the k-th reply checked). As for the review details, an act is
  // read by its kind and strings; operations that are not CV-O2 acts (openSchema, buildPromptSet, checkPaste,
  // activate, …) are passed over, setName sets the name of the acts after it.
  const WORK_ACT = /^(decide|clear|acceptAll|rejectThing|split|merge|confirm|setRelation|relation|setNullEquivalents|reconsider|keep)/i;
  const tokenOf = (ref) => { if (!ref) return null; if (ref.startsWith('known:')) return ref.slice(6); if (ref.startsWith('split:') && !/^t\d+$/.test(splitParts(ref).from)) return splitParts(ref).from; /* a known thing's split, by its key (Task F, session 280) */ const [rep, id] = ref.startsWith('split:') ? (({ rep, id }) => [rep, id])(splitParts(ref)) : ref.split('|'); const k = pasteLog.findIndex((z) => z.sha === rep); return k < 0 ? `?:${id}` : `r${k}:${id}`; };
  function workExpect(p) {
    const k = p.kind, B = p.before.items, A = p.after.items; const x = { ...p.extra, key: p.extra.key ?? [...p.rec].reverse().find((z) => z.t === 'item')?.key }; const one = (re, must, extra = {}) => [{ re, must, ...extra }];
    const ref = x.ref ?? [...(x.conf || [])][0] ?? ''; const tok = (r) => { const t = tokenOf(r); return t ? [t] : []; };
    if (k === 'accept' || k === 'reject') { const want = `${k === 'accept' ? 'Accepted' : 'Rejected'} by ${p.by}`; return A[x.key]?.dec === want ? one(/^decide$/, [x.key, k], { opt: B[x.key]?.dec === want }) : []; }
    if (k === 'acceptAllCancel') return [];
    if (k === 'acceptAll') { const ch = Object.keys(A).filter((key) => A[key].dec === `Accepted by ${p.by}` && B[key]?.dec !== A[key].dec); return ch.length ? one(/^acceptAll$/i, [], { count: ch.length }) : []; }
    if (k === 'clear') return one(/^clearDecision$/i, [x.key], { clearing: true });
    const sp = ref.startsWith('split:') && tok(ref).length ? { viaMerge: tok(ref)[0] } : {}; const tk = ref.startsWith('split:') ? [] : tok(ref);
    if (k === 'confirm') return one(/^confirm/i, tk, sp);
    // as in the review details (Task D, session 37): a confirmation is shown on the survivor's block, so the Clear decision
    // pressed there may clear the Confirm assessed act that named a thing merged into it; the work file's act names that
    // act's thing, judged up to the merges before it (Task F: CI's rc-vo session 169, ["clearConfirmation", "r1:t2"] for
    // t2's confirmation shown on t1's block after t2 was merged into t1)
    if (k === 'clearConfirm') return splitUndone(p, ref) ? one(/^clearSplit/i, tk, { clearing: true, ...sp }) : one(/^clearConfirm/i, ref.startsWith('split:') || ref.startsWith('known:') ? tk : [], { clearing: true, ...(ref.startsWith('split:') ? sp : ref.startsWith('known:') ? {} : { viaMerge: tk[0] }) });
    if (k === 'relation') return one(/relation$/i, [x.key, ...(x.v ? [x.v] : [])], { relationIs: x.v || null, clearing: !x.v, opt: (B[x.key]?.rel ?? '') === (x.v || '') });
    if (k === 'nullEq') { const v = [...p.rec].reverse().find((z) => z.t === 'nullEq'); if ((B[x.key]?.ne ?? '') === (v?.v ?? '')) return []; return one(/NullEquivalents/i, [x.key, ...(v ? [v.v] : [])]); } // as in the review details (Task F: an unchanged commit is no act, CV-O2 2026-12-14)
    if (k === 'merge') { const b = [...p.rec].reverse().find((z) => z.t === 'block'); return one(/^merge/i, tok(b?.ref)); }
    if (k === 'split') { const b = [...p.rec].reverse().find((z) => z.t === 'block'), sp = [...p.rec].reverse().find((z) => z.t === 'splitPick'); return one(/^split/i, [...tok(b?.ref), ...(sp ? sp.labels : [])]); }
    if (k === 'rejectThing') { const b = [...p.rec].reverse().find((z) => z.t === 'block'); return one(/^rejectThing$/i, b?.ref?.startsWith('split:') ? [] : tok(b?.ref)); }
    if (k === 'reconsider') return one(/^reconsider/i, [x.key]);
    if (k === 'keep') return one(/keep/i, [x.key]);
    if (k === 'clearThingAct') return one(/^clear(Merge|Split)/i, [], { clearing: true });
    return [{ re: /^$/, must: [], unknownKind: k }];
  }
  function workAgree(acts, what) {
    if (!Array.isArray(acts)) { fail(P1, c1, AC.order, `${what}: the work file has no acts array`); return; }
    let name = ''; const seq = [];
    for (const a of acts) { if (!Array.isArray(a)) continue; if (a[0] === 'setName') { name = typeof a[1] === 'string' ? a[1] : name; continue; } if (WORK_ACT.test(String(a[0]))) seq.push({ a, name }); else ex.workOther = { ...(ex.workOther || {}), [a[0]]: ((ex.workOther || {})[a[0]] || 0) + 1 }; }
    let i = 0; const ctx = (j) => JSON.stringify(seq.slice(Math.max(0, j - 1), j + 2).map((z) => z.a)).slice(0, 500);
    for (const p of performed) for (const e of workExpect(p)) {
      const cur = seq[i]; const a = cur?.a;
      const full = a && e.re.test(String(a[0])) && e.must.every((z) => strsOf(a).includes(z)) && (e.count === undefined || a.includes(e.count)) && (!('relationIs' in e) || ((a[2] === '' ? null : a[2]) ?? null) === e.relationIs) && (!e.viaMerge || mergeClass(seq.slice(0, i).map((z) => z.a), e.viaMerge, idsOfWork).has(a[1]));
      if (e.opt && !(full && cur.name === p.by && inWindow(a, p.t0, p.t1))) continue; // as for the review details: taken as recorded only when it is that act in every respect
      if (e.unknownKind) { fail(P1, c1, AC.order, `${what}: the harness has no work-file expectation for its act ${e.unknownKind}`); return; }
      if (!a || !e.re.test(String(a[0]))) { fail(P1, c1, e.clearing ? AC.clear : AC.order, `${what}: ${p.kind} at step ${p.step} (${JSON.stringify(e.must).slice(0, 200)}): ${a ? `the work file's act in its place is ${JSON.stringify(a).slice(0, 300)}` : 'no act in the work file for it'}; context ${ctx(i)}`); return; }
      if (!full) { fail(P1, c1, e.clearing ? AC.clear : AC.target, `${what}: ${p.kind} at step ${p.step}: the work file's act ${JSON.stringify(a).slice(0, 300)} does not name ${JSON.stringify(e.must.filter((z) => !strsOf(a).includes(z)))}${e.count !== undefined && !a.includes(e.count) ? ` (or the count ${e.count})` : ''}${e.viaMerge ? ` (it must name ${e.viaMerge} or a thing merged with it)` : ''}${'relationIs' in e ? ` (relation chosen ${JSON.stringify(e.relationIs)})` : ''}`); return; }
      pass(P1, c1, e.clearing ? AC.clear : AC.target);
      okOnce(p, 'w', AC.name, cur.name === p.by, `${what}: ${p.kind} at step ${p.step}: the work file's name at the act is ${JSON.stringify(cur.name)}; Your name was ${JSON.stringify(p.by)}`);
      okOnce(p, 'w', AC.time, inWindow(a, p.t0, p.t1), `${what}: ${p.kind} at step ${p.step}: the work file's act ${JSON.stringify(a).slice(0, 250)} carries no time within its click (${new Date(p.t0).toISOString()} to ${new Date(p.t1).toISOString()})`);
      i++;
    }
    if (i < seq.length) { fail(P1, c1, AC.order, `${what}: ${seq.length - i} act(s) in the work file after the last act performed: ${ctx(i)}`); return; }
    pass(P1, c1, AC.order);
  }
  async function exportCheck(what) {
    if (PROJECT) return;
    const e = await exportNow(); o = await observe(page);
    if (!e || e.missing) { fail(P1, c1, AC.order, `${what}: Export review details ${e?.missing ? 'is not offered' : 'downloaded nothing'}`); return; }
    if (!e.x) { fail(P1, c1, AC.order, `${what}: the review details are not JSON`); return; }
    ok(P1, c1, AC.order, e.x.format === 'sdd-relay-material/3', `${what}: format ${JSON.stringify(e.x.format)}`);
    if (RECORD) { mkdirSync(RECORD, { recursive: true }); writeFileSync(join(RECORD, `session-${i}-acts.json`), JSON.stringify({ what, acts: e.x.acts, performed: performed.map((p) => ({ kind: p.kind, step: p.step, by: p.by, t0: new Date(p.t0).toISOString(), t1: new Date(p.t1).toISOString(), extra: p.extra, item: p.extra?.key ? [p.before.items[p.extra.key], p.after.items[p.extra.key]] : undefined, rec: p.rec })) }, (k, v) => (v instanceof Set ? [...v] : v), 1)); }
    actsAgree(dropRe && Array.isArray(e.x.acts) ? e.x.acts.filter((a) => !dropRe.test(kindOf(a))) : e.x.acts, what); ex.exportsChecked = (ex.exportsChecked || 0) + 1;
  }
  async function save(what, pre) { // pre: the bytes of a save already made (Task F: a save made inside a null-equivalents act)
    if (PROJECT) { await workCheck(`work file at save ${what}`); return null; } // a project session is not saved: saving ends its draft
    const before = stateOf(o); const bytes = pre !== undefined ? pre : await saveNow(); o = await observe(page);
    sameState(before, stateOf(o), `save ${what}`);
    await exportCheck(`export after save ${what}`);
    trace.push({ t: 'save', what, downloaded: !!bytes });
    if (!bytes) {
      ex.saves.refused++; { const code = (o.rows.find((x) => /^E-[A-Z-]+/.test(x)) || o.refusal[0] || 'none').match(/E-[A-Z-]+|^[^.]*\./)?.[0] || 'none'; ex.refusalCodes[code] = (ex.refusalCodes[code] || 0) + 1; }
      if (M.mismatch) { ex.saves.mismatchRefused++; pass(P1, c1, 'a session whose previous SDD is not the one its prompts name saves nothing'); }
      ok(P1, c1, 'a refused save shows its refusal', o.refusal.length > 0 || o.rows.length > 0, 'no download and no refusal notice or row');
      // V-O1 "The save": "a save that gives `This save would not record your decisions as made, on {key}.` fails the property"
      { const nr = o.refusal.find((t) => t.includes('This save would not record your decisions as made')); ok(P1, c1, AC.save, !nr, `${what}: ${nr}`); }
      // Task F (Q-D3 A; CV-O3): `Nothing was saved. A {act} act was made with no name ({target}), …` is the refusal of a
      // save holding a decide act with by "". The harness makes no decide act with Your name empty (the draws type a name
      // first, and Split… is an attempt), so it may appear only if such an act was made
      { const ur = o.refusal.find((t) => /^Nothing was saved\. A (Accept|Confirm assessed|Merge|Split) act was made with no name/.test(t)); if (ur) { const un = performed.slice(M.phaseStart || 0).filter((p) => p.by === '' && ['accept', 'reject', 'acceptAll', 'confirm', 'merge', 'split', 'rejectThing'].includes(p.kind));
        ok(P1, c1, RC.unnamedRefusal, un.length > 0, `${what}: ${JSON.stringify(ur)}; the decide acts made with Your name empty: ${JSON.stringify(un.map((p) => [p.kind, p.step]))}`); } }
      return null;
    }
    ex.saves.downloaded++; pass(P1, c1, AC.save);
    if (M.mismatch) fail(P1, c1, 'a session whose previous SDD is not the one its prompts name saves nothing', 'a download after opening another previous SDD than the prompts name');
    const text = bytes.toString('utf8'); corpus.addJson(text); savedFiles.push(text); M.savedShas.push(sha(bytes));
    if (M.lastSave && !M.actSinceSave && M.rejectedSinceSave) { ex.saves.pr3++; ok(P1, c1, 'after a rejected paste the next save is byte-identical (PR-O3(a))', text === M.lastSave, 'bytes differ'); }
    judgeSdd(JSON.parse(text), what); noteVsSave(JSON.parse(text), what);
    M.lastSave = text; M.actSinceSave = false; M.rejectedSinceSave = false;
    return text;
  }
  // CV-O3 v1.0: the SDD records exactly the decisions held
  function judgeSdd(J, what) {
    const C = 'every SDD saved records exactly the decisions held (CV-O3 v1.0)';
    ok(P1, c1, C, canon(J) !== undefined && J.sddVersion === 4, `${what}: sddVersion ${J.sddVersion}`);
    const ms = new Map((J.mappings || []).map((m) => [m.key, m])); const things = new Map((J.things || []).map((t) => [t.key, t]));
    for (const k of slotKeys) {
      const d = M.dec.get(k); const cm = carriedOf(k);
      if (d?.d === 'accept') {
        const m = ms.get(k); ex.mappingsChecked++;
        if (!m) { fail(P1, c1, C, `${what}: ${k} accepted in the session is not in mappings`); continue; }
        const src = d.reply; const rm = src.m;
        for (const fld of ['recordClass', 'referentClass', 'iceClass', 'role', 'rationale']) if (fld in rm) ok(P1, c1, C, JSON.stringify(m[fld]) === JSON.stringify(rm[fld]), `${what}: ${k}.${fld} ${JSON.stringify(m[fld])}, its reply's ${JSON.stringify(rm[fld])}`);
        if ('relation' in rm) ok(P1, c1, C, m.relation === rm.relation, `${what}: ${k}.relation ${m.relation}, its reply's ${rm.relation}`);
        const prov = { round: src.rp.rep.round, batch: src.rp.rep.batch, promptSha256: src.rp.rep.promptSha256, proposalSha256: src.rp.rep.proposalSha256, checkReportSha256: src.rp.sha };
        ok(P1, c1, C, JSON.stringify(m.provenance) === JSON.stringify(prov), `${what}: ${k}.provenance ${JSON.stringify(m.provenance)}, the CLI report's ${JSON.stringify(prov)}`);
        ok(P1, c1, C, m.acceptance?.decision === 'accepted' && m.acceptance?.by === d.by && AT_RE.test(m.acceptance?.at || '') && Date.parse(m.acceptance.at) >= Math.floor(d.t0 / 1000) * 1000 && Date.parse(m.acceptance.at) <= d.t1, `${what}: ${k}.acceptance ${JSON.stringify(m.acceptance)}, held by ${d.by} in [${new Date(d.t0).toISOString()}, ${new Date(d.t1).toISOString()}]`);
        if (m.kind === 'attribute' && 'about' in rm) {
          const shown = o.items.find((i) => i.key === k); const held = shown ? (shown.chooser ? (shown.chooser.value || null) : null) : (M.rel.get(k) ?? null); // the relation held at the save (chosen) or null
          ok(P1, c1, C, (m.relation ?? null) === (held ?? null), `${what}: ${k}.relation ${JSON.stringify(m.relation)}, chosen ${JSON.stringify(held ?? null)}`);
          if (held) ok(P1, c1, 'no relation outside the chooser\'s candidates at the act', (M.relOptions.get(k) || []).includes(held), `${what}: ${k} relation ${held} not among ${JSON.stringify(M.relOptions.get(k))}`);
          void 0;
        }
        { const rid = rm.referent ?? rm.about; const tk = 'referent' in rm ? m.key : m.about; const rt = typeof rid === 'string' && /^t\d+$/.test(rid) ? (src.rp.obj.things || []).find((x) => x.id === rid) : null; const th = typeof tk === 'string' ? things.get(tk) : null;
          if (rt && M.thingActs === 0) { ok(P1, c1, 'each thing a saved mapping names has its reply\'s class and label', !!th && th.class === rt.class && th.label === rt.label, `${what}: ${k} names ${tk}: ${JSON.stringify(th && { class: th.class, label: th.label })}, its reply's ${rid} ${JSON.stringify({ class: rt.class, label: rt.label })}`); ex.thingsFromReply = (ex.thingsFromReply || 0) + 1; }
        }
        if (m.kind === 'attribute' && 'about' in rm) {
          if (typeof m.about === 'string' && m.about !== 'record') ok(P1, c1, C, things.has(m.about) || (M.prev && (M.prev.things || []).some((t) => t.key === m.about)), `${what}: ${k}.about ${m.about} names no thing of the SDD`);
        }
      } else if (d?.d === 'reject') {
        ok(P1, c1, C, !ms.has(k), `${what}: ${k} rejected in the session is in mappings`);
      } else if (cm) {
        const m = ms.get(k);
        if (m) { ok(P1, c1, 'each carried mapping not decided again is byte-identical', canon(m) === canon(cm), `${what}: carried ${k} differs from the previous SDD's`); ex.carriedVerified++; }
        else ok(P1, c1, 'each carried mapping not decided again is byte-identical', M.thingActs > 0, `${what}: carried ${k}, not decided again and no thing act in the session, is missing`);
      } else ok(P1, c1, C, !ms.has(k), `${what}: ${k} undecided is in mappings`);
    }
    for (const m of J.mappings || []) if (m.acceptance && !(carriedOf(m.key) && canon(carriedOf(m.key)) === canon(m))) ok(P1, c1, RC.invented, typeof m.acceptance.by === 'string' && m.acceptance.by !== '', `${what}: ${m.key} acceptance ${JSON.stringify(m.acceptance)}`); // Task F: no save fills in a missing name
    const wantOpen = slotKeys.filter((k) => !ms.has(k));
    ok(P1, c1, C, JSON.stringify([...(J.open || [])].sort()) === JSON.stringify([...wantOpen].sort()), `${what}: open ${JSON.stringify(J.open)}, every other slot ${JSON.stringify(wantOpen)}`);
    for (const t of J.things || []) {
      ex.thingsChecked++;
      ok(P1, c1, 'no saved thing classed as information content without a confirmation', !isIce(t.class) || (t.confirmation && t.confirmation.by && AT_RE.test(t.confirmation.at || '')), `${what}: ${t.key} (${t.class}) confirmation ${JSON.stringify(t.confirmation)}`);
      const prevT = M.prev && (M.prev.things || []).find((x) => x.key === t.key);
      if (prevT && canon(prevT) === canon(t)) continue; // carried byte-identical
      if (t.confirmation) {
        const cs = M.confHist.filter((c) => c.by === t.confirmation.by);
        ok(P1, c1, 'a confirmation is the name and time of its Confirm assessed act', cs.some((c) => c.by === t.confirmation.by && Date.parse(t.confirmation.at) >= Math.floor(c.t0 / 1000) * 1000 && Date.parse(t.confirmation.at) <= c.t1), `${what}: ${t.key} confirmation ${JSON.stringify(t.confirmation)}, acts ${JSON.stringify(cs.map((c) => [c.by, new Date(c.t0).toISOString()]))}`);
      }
      // R-S43: a thing written with the act's acceptance takes the latest attribution that bears on it: the accepted mappings
      // naming it, the merges it survives and the splits that made it or were applied to it, so a merge's or split's name
      // is a name it may bear (Task D, sessions 105 and 200: a split by a name that made no Accept)
      // Task F (Q-D3 A: "A save never fills in missing attribution"): "" is no name an act may lend. Before, a split made
      // with Your name empty (session 68) put "" among the names; the draws make no such act now, and "" is taken out
      const accNames = new Set([...[...M.dec.values()].filter((d) => d.d === 'accept').map((d) => d.by), ...performed.slice(M.phaseStart || 0).filter((p) => p.kind === 'merge' || p.kind === 'split').map((p) => p.by)].filter((n) => n !== ''));
      if (t.acceptance) ok(P1, c1, C, accNames.has(t.acceptance.by), `${what}: thing ${t.key} accepted by ${t.acceptance.by}, not a name of an Accept in the session ${JSON.stringify([...accNames])}`);
      if (t.acceptance) { const at = Date.parse(t.acceptance.at || ''); const by = t.acceptance.by;
        const fromAct = performed.some((p) => p.by === by && ['accept', 'acceptAll', 'merge', 'split', 'rejectThing'].includes(p.kind) && at >= Math.floor(p.t0 / 1000) * 1000 && at <= p.t1);
        const fromPrev = (M.prev?.mappings || []).some((m) => m.acceptance && m.acceptance.by === by && m.acceptance.at === t.acceptance.at) || (M.prev?.things || []).some((x) => x.acceptance && x.acceptance.by === by && x.acceptance.at === t.acceptance.at);
        ok(P1, c1, RC.invented, typeof by === 'string' && by !== '' && (fromAct || fromPrev), `${what}: thing ${t.key} acceptance ${JSON.stringify(t.acceptance)}: ${by === '' ? 'no name' : 'no act with that name and time, and no acceptance of the previous SDD'}`); }
      if (t.confirmation) ok(P1, c1, RC.invented, typeof t.confirmation.by === 'string' && t.confirmation.by !== '', `${what}: thing ${t.key} confirmation ${JSON.stringify(t.confirmation)}`);
    }
  }

  const label = (b) => { const ps = M.prompts.length; return ps; };
  try {
    // ---- carried-mapping session prefix: SDD A by X (every slot, every thing confirmed); then a new page state with A
    if (carriedSession) {
      await setFiles('input[aria-label="Open schema"]', { name: 'schema.json', mimeType: 'application/json', buffer: schemaBytes }); await settle(); o = await observe(page);
      await buildAndCopy('');
      for (let b = 0; b < M.prompts.length; b++) await paste(b, 'valid');
      const X = r.pick(NAMES); await setName(X);
      for (const bl of o.blocks) if (bl.buttons.includes('Confirm assessed')) { const w = await act('confirm', () => blockButton(bl.ref, 'Confirm assessed', bl.j), new Set(), { conf: new Set([bl.ref]) }); if (w) { M.conf.set(bl.ref, { by: X, t0: w.t0, t1: w.t1, cls: termCls(bl.cls) }); M.confHist.push({ by: X, t0: w.t0, t1: w.t1 }); }; }
      const n = o.bulk.length ? Number(o.bulk[0].match(/\d+/)[0]) : 0;
      if (n) { const w = await act('acceptAll', async () => { rec.push({ t: 'bulk' }); await page.getByRole('button', { name: o.bulk[0], exact: true }).click(); rec.push({ t: 'dialog', name: 'Confirm' }); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await settle(); return true; }, new Set(slotKeys)); if (w) for (const it of o.items) if (it.dec === `Accepted by ${X}` && !M.dec.has(it.key)) { const src = replyOfKey(it.key); M.dec.set(it.key, { d: 'accept', by: X, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m }, relAtSave: null }); } }
      const A = await save('carried prefix (A)');
      if (A) {
        // a new state: reload, open A as the previous SDD and the same schema; A's mappings are carried
        await load(); staticTexts = new Set([...staticTexts, ...(await observe(page)).texts.filter((t) => !t.q).map((t) => t.t)]);
        Object.assign(M, { phaseStart: performed.length, name: '', dec: new Map(), conf: new Map(), rel: new Map(), ne: new Map(), prompts: [], replies: new Map(), lastSave: null, actSinceSave: true, rejectedSinceSave: false, prev: JSON.parse(A), prevText: A, prevPath: (() => { const pp = f('previous.jsonld'); writeFileSync(pp, A); return pp; })(), recon: new Set(), cleared: new Set(), latest: new Map(), thingActs: 0, savedShas: M.savedShas, savedNames: M.savedNames, mergeSec: new Map(), neAtSave: null, rpBySha: new Map() });
        await setFiles('input[aria-label="Open previous SDD"]', { name: 'previous.jsonld', mimeType: 'application/ld+json', buffer: Buffer.from(A) }); await settle();
        await setFiles('input[aria-label="Open schema"]', { name: 'schema.json', mimeType: 'application/json', buffer: schemaBytes }); await settle(); o = await observe(page);
        decTextsOk(o, 'carried opening');
        // Reconsider some carried items, then a prompt (it names A) and its reply
        for (const it of o.items.filter((x) => x.acts.reconsider)) if (r.bool(0.5)) { const w = await act('reconsider', () => itemButton(it.idx, 'Reconsider'), new Set([it.key, ...slotKeys])); if (w) { for (const x of o.items) if (x.dec.startsWith('Reconsidering.')) M.recon.add(x.key); } }
        if (M.recon.size) { await buildAndCopy(''); for (const p of M.prompts) ok(P1, c1, 'a prompt built over a previous SDD names it', p.previous === sha(Buffer.from(A)), `previous: ${p.previous}`); for (let b = 0; b < M.prompts.length; b++) await paste(b, 'valid'); }
      }
    } else if (PROJECT) { // CV-O4: a project folder, the schema added to it, a new SDD from it
      const button = (n) => page.getByRole('button', { name: n, exact: true });
      await button('Open project folder').click(); await page.locator('[data-testid="tree"], [data-testid="not-a-project"]').first().waitFor(); await settle();
      await page.getByLabel('Project name').fill('V-O project'); await button('Make this folder a project').click(); await page.getByRole('navigation', { name: 'Project' }).getByRole('tree', { name: 'Project' }).waitFor(); await settle();
      await setFiles('input[aria-label="Add schema to project"]', { name: 'schema.json', mimeType: 'application/json', buffer: schemaBytes }); await page.waitForFunction(() => document.querySelectorAll('[data-testid="schema"]').length > 0); await settle();
      await page.locator('[data-testid="schema"]').first().click(); await page.waitForFunction(() => /^Schema · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await settle();
      await page.getByRole('main').getByRole('button', { name: 'New SDD', exact: true }).click(); await page.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await settle(); o = await observe(page);
      const nSlots = slotKeys.length; await buildAndCopy(r.pick(['', '', Math.max(1, Math.ceil(nSlots / 2)), Math.max(1, Math.ceil(nSlots / 3))]));
    } else {
      await setFiles('input[aria-label="Open schema"]', { name: 'schema.json', mimeType: 'application/json', buffer: schemaBytes }); await settle(); o = await observe(page);
      const nSlots = slotKeys.length; await buildAndCopy(r.pick(['', '', Math.max(1, Math.ceil(nSlots / 2)), Math.max(1, Math.ceil(nSlots / 3))]));
    }
    v3(o);
    // ---- the random part (≤ 40 steps)
    const len = r.int(8, 40);
    for (step = 0; step < len; step++) {
      rec.push({ t: 'step', step });
      if (!M.mismatch && rn.bool(0.08)) await unnamedAttempt(`step ${step}`); // Task F (Q-D3 A): rn's draw, so r's are unchanged
      const x = r.next();
      // Task F (CV-O2 as revised 2026-12-14: "While Your name is empty, Accept, Reject, Accept all, Confirm assessed, Merge with…,
      // Split… and Reject thing are disabled"): a draw that types a name first re-reads items and blocks, as observed after the
      // name, since those observed before it show the decide controls disabled (sessions 33, 34, 41, 46, 49, 58 of the first F6 run)
      let items = o.items, blocks = o.blocks;
      const nameFirst = async () => { if (!M.name) { await setName(r.pick(NAMES)); items = o.items; blocks = o.blocks; } };
      if (x < 0.16 || !M.replies.size) { const b = r.int(0, Math.max(0, M.prompts.length - 1)); const y = r.next(); await paste(b, y < 0.6 ? 'valid' : y < 0.72 ? 'mutated' : y < 0.85 ? 'decides' : 'k2'); }
      else if (x < 0.22) await setName(r.pick(NAMES));
      else if (x < 0.40) { // Accept / Reject an item
        await nameFirst();
        const c = items.filter((it) => it.acts.accept || it.acts.reject); if (c.length) { const it = r.pick(c); const d = it.acts.accept && (!it.acts.reject || r.bool(0.75)) ? 'accept' : 'reject';
          const src = replyOfKey(it.key); const w = await act(d, () => itemButton(it.idx, d === 'accept' ? 'Accept' : 'Reject'), new Set([it.key]), { key: it.key, rp: src?.rp?.sha });
          if (w) { const old = M.dec.get(it.key); if (!(old && old.d === d && old.by === M.name && old.reply?.rp === src?.rp)) M.dec.set(it.key, { d, by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); M.cleared.delete(it.key); } }
      } else if (x < 0.45) { // Accept all
        await nameFirst();
        if (o.bulk.length) { const n = Number(o.bulk[0].match(/\d+/)[0]); const undec = new Set(items.filter((it) => it.dec === '' && it.acts.accept).map((it) => it.key)); const cancel = r.bool(0.2);
          const w = await act(cancel ? 'acceptAllCancel' : 'acceptAll', async () => { rec.push({ t: 'bulk' }); await page.getByRole('button', { name: o.bulk[0], exact: true }).click(); rec.push({ t: 'dialog', name: cancel ? 'Cancel' : 'Confirm' }); await page.getByRole('dialog').getByRole('button', { name: cancel ? 'Cancel' : 'Confirm', exact: true }).click(); await settle(); return true; }, cancel ? new Set() : undec);
          if (w && !cancel) { const changed = o.items.filter((it) => undec.has(it.key) && it.dec === `Accepted by ${M.name}`); ok(P1, c1, 'Accept all N decides exactly N undecided items', changed.length === n, `bulk ${n}: ${changed.length} items changed of ${undec.size} undecided`); for (const it of changed) { const src = replyOfKey(it.key); M.dec.set(it.key, { d: 'accept', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m }, relAtSave: M.rel.get(it.key) ?? null }); } } }
      } else if (x < 0.50) { // Clear decision on an item
        const c = items.filter((it) => it.acts.clear); if (c.length) { const it = r.pick(c); const w = await act('clear', () => itemButton(it.idx, 'Clear decision'), new Set([it.key]), { key: it.key }); if (w) { M.dec.delete(it.key); if (carriedOf(it.key)) { M.recon.delete(it.key); M.cleared.add(it.key); } } }
      } else if (x < 0.57) { // Confirm assessed (or its Clear decision)
        await nameFirst();
        const c = blocks.filter((b) => b.buttons.includes('Confirm assessed')); const cc = blocks.filter((b) => b.confirmation);
        if (c.length && (!cc.length || r.bool(0.8))) { const b = r.pick(c); const w = await act('confirm', () => blockButton(b.ref, 'Confirm assessed', b.j), new Set(), { conf: new Set([b.ref]), ref: b.ref }); if (w) { M.conf.set(b.ref, { by: M.name, t0: w.t0, t1: w.t1, cls: termCls(b.cls) }); M.confHist.push({ by: M.name, t0: w.t0, t1: w.t1 }); }; }
        else if (cc.length) { const b = r.pick(cc); const w = await act('clearConfirm', () => blockButton(b.ref, 'Clear decision', b.j), new Set(), { conf: new Set([b.ref]), ref: b.ref }); if (w) M.conf.delete(b.ref); }
      } else if (x < 0.68) { // Relation
        const c = items.filter((it) => it.chooser); if (c.length) { const it = r.pick(c); const v = r.bool(0.15) ? '' : r.pick(it.chooser.options);
          const w = await act('relation', async () => { rec.push({ t: 'relation', key: it.key, nth: o.items.filter((z) => z.idx < it.idx && z.key === it.key).length, v }); await page.locator('[data-testid="item"]').filter({ visible: true }).nth(it.idx).locator('select[aria-label="Relation"]').selectOption(v); await settle(); return true; }, new Set([it.key]), { key: it.key, v });
          if (w) { if (v) { M.rel.set(it.key, v); M.relOptions.set(it.key, it.chooser.options.filter(Boolean)); } else M.rel.delete(it.key); const d = M.dec.get(it.key); if (d) d.relAtSave = v || null; } }
      } else if (x < 0.71) { // Merge with… (drawn at 3%: most merges of two type referents are refused, R-S39)
        await nameFirst();
        const c = blocks.filter((b) => b.buttons.includes('Merge with…')); if (c.length) { const b = r.pick(c);
          rec.push({ t: 'mergeOn', sec: b.sec, ref: b.ref, j: b.j }); const notes0 = o.mergeNotes.map((n) => n.text); const w = await act('merge', async () => { if (!(await blockButton(b.ref, 'Merge with…', b.j))) return false; const d = page.locator('[data-testid="dialog-merge"]'); const radios = d.locator('input[type="radio"]'); const nR = await radios.count(); if (nR && r.bool(0.15)) { await dialogDismiss(d, 'merge'); return false; } if (!nR) { ex.emptyMergeDialogs = (ex.emptyMergeDialogs || 0) + 1; rec.push({ t: 'dlgCancel' }); await d.getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); return false; } { const j = r.int(0, nR - 1); rec.push({ t: 'mergePick', j, label: await radios.nth(j).evaluate(lbl) }); await radios.nth(j).check(); } rec.push({ t: 'mergeGo' }); await d.getByRole('button', { name: 'Merge', exact: true }).click(); await settle(); return true; }, new Set(items.map((z) => z.key)), { relMayClear: true, thingAct: true, conf: new Set(blocks.map((z) => z.ref)) });
          if (w) { const notes1 = o.mergeNotes.map((n) => n.text), cnt = (xs, t) => xs.filter((x) => x === t).length; for (const t of new Set(notes1)) if (cnt(notes1, t) > cnt(notes0, t) || !notes0.includes(t)) M.mergeSec.set(t, new Set([...(M.mergeSec.get(t) || []), b.sec])); } // Task F: a second merge with the same note text (ids repeat across replies: session 101) is counted by the notes it adds, not by a new text // Task F (J-M6-6 C): the section whose Merge with… was pressed
          if (w) { M.thingActs++; const bU = new Set(w.before.merges), aU = new Set(w.after.merges); if (aU.size === bU.size) ex.mergeWithoutNewNote = (ex.mergeWithoutNewNote || 0) + 1; ok(P1, c1, 'a merge is recorded as a merge note', aU.size >= 1, `merge notes ${JSON.stringify(w.before.merges)} → ${JSON.stringify(w.after.merges)}`); for (const [k, v] of Object.entries(w.after.items)) { const b0 = w.before.items[k]; if (b0) ok(P1, c1, 'a merge changes no decision', b0.dec === v.dec, `${k}: ${b0.dec} → ${v.dec}`); } } }
      } else if (x < 0.76) { // Split…
        // Task F (Q-D3 A; CV-O2 as revised 2026-12-14: "While Your name is empty, … Split… … are disabled"): the draws of
        // Accept, Accept all, Confirm assessed, Merge with… and Reject thing type a name first; Split… did not, and session
        // 68 split with Your name empty (an act with by ""). Now, with Your name empty, the draw is an attempt: Split… must
        // be disabled and described by the name-required text, and pressing it changes nothing (RC.attempt)
        if (!M.name) await unnamedAttempt(`step ${step} (Split…)`, 'Split…');
        else { const c = blocks.filter((b) => b.buttons.includes('Split…')); if (c.length) { const b = r.pick(c); let splitPicked = null;
          const w = await act('split', async () => { if (!(await blockButton(b.ref, 'Split…', b.j))) return false; const d = page.locator('[data-testid="dialog-split"]'); const boxes = d.locator('input[type="checkbox"]'); const nB = await boxes.count(); if (nB >= 2 && r.bool(0.15)) { await dialogDismiss(d, 'split'); return false; } if (nB < 2) { rec.push({ t: 'dlgCancel' }); await d.getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); return false; } const k = r.int(1, nB - 1); const js = r.sample([...Array(nB).keys()], k); splitPicked = await Promise.all(js.map((j) => boxes.nth(j).evaluate(lbl))); rec.push({ t: 'splitPick', js, labels: splitPicked }); for (const j of js) await boxes.nth(j).check(); rec.push({ t: 'splitGo' }); await d.getByRole('button', { name: 'Split', exact: true }).click(); await settle(); return true; }, new Set(items.map((z) => z.key)), { relMayClear: true, thingAct: true, conf: new Set(blocks.map((z) => z.ref)) });
          if (w) { M.thingActs++; ok(P1, c1, 'a split is recorded as a split block', w.after.splits.length === w.before.splits.length + 1, `splits ${JSON.stringify(w.before.splits)} → ${JSON.stringify(w.after.splits)}`);
            // CV-O2 Split: "the moved attributes are shown under a new block `Split from {id}`" (the checkbox labels are the keys)
            { const want = JSON.stringify([...splitPicked].sort()); ok(P1, c1, 'a split shows the moved attributes under a new block Split from {id} (CV-O2)', o.blocks.some((z) => z.splitFrom && JSON.stringify([...z.items].sort()) === want), `moved ${want}; split blocks ${JSON.stringify(o.blocks.filter((z) => z.splitFrom).map((z) => z.items))}`); } for (const [k, v] of Object.entries(w.after.items)) { const b0 = w.before.items[k]; if (b0) ok(P1, c1, 'a split changes no decision', b0.dec === v.dec, `${k}: ${b0.dec} → ${v.dec}`); } } }
      } } else if (x < 0.80) { // Reject thing
        await nameFirst();
        const c = blocks.filter((b) => b.buttons.includes('Reject thing')); if (c.length) { const b = r.pick(c);
          // CV-O2 (revised 2026-12-12): "rejects, as one act per item, every item of the review that names the thing (its
          // type, the attributes about it)". An item names the thing when the reply it shows (CV-O2, clarified
          // 2026-12-12: the reply it was accepted on, else the latest validated reply that covers it) has the thing as the
          // type's `referent` or the attribute's `about`; a reply's thing is {report, id} (SDD R-S39), a known thing its key.
          // CV-O2 Split: the moved attributes are shown under the split block; they are about the thing the split makes, so
          // they do not name the thing they were split from (nor another thing of their reply) while the split is held
          const moved = new Set(blocks.filter((z) => z.splitFrom && z !== b).flatMap((z) => z.items));
          const names = (key) => { const src = replyOfKey(key); if (!src || !src.m || !b.id || moved.has(key)) return false; /* a split thing has no id in any reply: the items that name it are those moved into it */ const tgt = src.m.referent ?? src.m.about; return b.known ? tgt === b.id : src.rp.sha === b.report && tgt === b.id; };
          const its = new Set([...b.items, ...items.map((z) => z.key).filter(names)]);
          // "It also rejects each carried item the previous SDD holds about the thing (the thing a reply's type takes
          // again, or a known thing)": the key K is the known key, or the key of the type whose referent the thing is
          // (a referent's key is its type's, R-S39); covered by a validated reply → rejected, else reconsidered
          const K = new Set(b.known ? [b.id] : [...its].filter((k) => typeSlots.has(k) && replyOfKey(k)?.m?.referent === b.id));
          const carriedAbout = new Set((M.prev?.mappings || []).filter((m) => K.has(m.key) || K.has(m.about)).map((m) => m.key).filter((k) => !its.has(k)));
          // after a merge in the session the items that name the thing include those about the things merged into it; which
          // they are is R-S39's, not reconstructed: then every item may change, but only to Reject thing's two forms
          // CV-O2 Reject thing's scope (c): "when T is a type's referent, every reference and containment item one of whose
          // ends is that type ... reconsidered, not rejected"
          const scopeC = new Set(slotKeys.filter((k) => (ENDS.get(k) || []).some((e) => K.has(e) && typeSlots.has(e))));
          for (const k of scopeC) { its.delete(k); carriedAbout.delete(k); }
          const throughMerge = stateOf(o).merges.length > 0;
          if (throughMerge) for (const it of items) if (!its.has(it.key) && !scopeC.has(it.key)) carriedAbout.add(it.key);
          const recon0 = new Set(M.recon), dec0 = new Set(M.dec.keys()), cleared0 = new Set(M.cleared);
          const w = await act('rejectThing', () => blockButton(b.ref, 'Reject thing', b.j), new Set([...its, ...carriedAbout, ...scopeC]), { ref: b.ref, items: [...its], carried: [...carriedAbout], scopeC: [...scopeC], throughMerge, thingAct: true });
          if (w && scopeC.size) { ex.rejectThingScopeC = (ex.rejectThingScopeC || 0) + 1; ex.rejectThingScopeCItems = (ex.rejectThingScopeCItems || 0) + scopeC.size; }
          if (w) for (const k of scopeC) { const a = w.after.items[k], b0 = w.before.items[k]; if (!a || !b0) continue; const cm = carriedOf(k);
            const want = dec0.has(k) ? null /* cleared, as Clear decision does */ : cm && !recon0.has(k) && !cleared0.has(k) ? RECON(cm.acceptance.by) : b0.dec;
            ok(P1, c1, AC.scopeC, !(a.dec.startsWith('Rejected by') && a.dec !== b0.dec) && (want === null ? !/^(Accepted|Rejected) by /.test(a.dec) : a.dec === want), `${k} (an end is ${[...K].join(', ')}): ${JSON.stringify(b0.dec)} → ${JSON.stringify(a.dec)}${want === null ? ', want its session decision cleared' : `, want ${JSON.stringify(want)}`}`);
            if (a.dec !== b0.dec) { if (cm && a.dec === RECON(cm.acceptance.by)) { M.dec.delete(k); M.recon.add(k); M.cleared.delete(k); } else { M.dec.delete(k); if (cm) { M.recon.delete(k); M.cleared.add(k); } } } }
          if (w && (w.after.merges.length < w.before.merges.length || w.after.splits.length < w.before.splits.length)) ex.rejectThingUndidMergeOrSplit = (ex.rejectThingUndidMergeOrSplit || 0) + 1;
          if (w && throughMerge) { ex.rejectThroughMerge = (ex.rejectThroughMerge || 0) + 1; for (const k of [...carriedAbout]) { const a = w.after.items[k], b0 = w.before.items[k]; if (!a || !b0 || a.dec === b0.dec) { carriedAbout.delete(k); continue; } ok(P1, c1, 'Reject thing changes an item only to Rejected or Reconsidering', a.dec === `Rejected by ${M.name}` || (carriedOf(k) && a.dec === RECON(carriedOf(k).acceptance.by)), `${k}: ${b0.dec} → ${a.dec}`); } }
          if (w) { M.thingActs++; for (const it of o.items) {
            const covered = M.latest.has(it.key);
            if (its.has(it.key) || (carriedAbout.has(it.key) && (throughMerge ? it.dec.startsWith('Rejected by') : covered))) { ok(P1, c1, 'Reject thing rejects the items about the thing', it.dec === `Rejected by ${M.name}`, `${it.key}: ${it.dec}`); const src = replyOfKey(it.key); const old = M.dec.get(it.key); if (!(old && old.d === 'reject' && old.by === M.name && old.reply?.rp === src?.rp)) M.dec.set(it.key, { d: 'reject', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); if (carriedOf(it.key)) { M.recon.add(it.key); M.cleared.delete(it.key); } }
            else if (carriedAbout.has(it.key)) { M.dec.delete(it.key); M.recon.add(it.key); M.cleared.delete(it.key); ok(P1, c1, 'Reject thing reconsiders a carried item about the thing that no validated reply covers', it.dec === RECON(carriedOf(it.key).acceptance.by), `${it.key}: ${it.dec}`); }
          } } }
      } else if (x < 0.84) { // Reconsider / Keep as carried
        const c = items.filter((it) => it.acts.reconsider || it.acts.keep); if (c.length) { const it = r.pick(c); const kind = it.acts.reconsider ? 'reconsider' : 'keep';
          const w = await act(kind, () => itemButton(it.idx, kind === 'reconsider' ? 'Reconsider' : 'Keep as carried'), new Set(slotKeys), { key: it.key });
          if (w) { if (kind === 'keep') { M.recon.delete(it.key); M.cleared.delete(it.key); } else for (const z of o.items) if (z.dec.startsWith('Reconsidering.')) { M.recon.add(z.key); M.cleared.delete(z.key); } } }
      } else if (x < 0.87) { // null-equivalents
        const c = items.filter((it) => it.ne !== null); if (c.length) { const it = r.pick(c); const v = r.pick(NULL_EQ); corpus.addText(v);
          // Task F (CV-O2 as revised 2026-12-14): "A null-equivalents act is one committed change of the field's text … committed
          // when the field loses focus or Enter is pressed in it, and when a save … is made while the field holds an
          // uncommitted change, which the save commits first and includes. A commit whose text equals the field's text at
          // its last commit … is no act. The act records … the time of the commit." How the entry is committed is drawn
          // from rn (r's draws unchanged): Tab, Enter, a save (Save SDD clicked without leaving the field; not in a project,
          // whose session is not saved), or focus and Tab with nothing typed (no act)
          const mode = rn.pick(PROJECT ? ['tab', 'tab', 'enter', 'noop'] : ['tab', 'tab', 'enter', 'save', 'noop']);
          const field = () => page.locator('[data-testid="item"]').filter({ visible: true }).nth(it.idx).getByLabel('Null-equivalents');
          if (mode === 'noop') { // W-PRO1-Δ30 (a): "Focus the field and leave it again without typing → no new act"
            ex.nullEqNoop = (ex.nullEqNoop || 0) + 1; const before = stateOf(o); const exp = async () => (PROJECT ? null : (await exportNow())?.x?.acts ?? 'none'); // in a project the work file's acts are compared with those performed at its next check
            const e0 = await exp(); rec.push({ t: 'nullEqNoop', key: it.key }); await field().click(); await page.keyboard.press('Tab'); await settle(); const e1 = await exp(); o = await observe(page);
            const n0 = Array.isArray(e0) ? e0.length : e0, n1 = Array.isArray(e1) ? e1.length : e1;
            ok(P1, c1, RC.neNoop, n1 === n0 && JSON.stringify(stateOf(o).items[it.key]?.ne) === JSON.stringify(before.items[it.key]?.ne), `${it.key}: the review details' acts ${n0} → ${n1}${Array.isArray(e1) && n1 > n0 ? `: ${JSON.stringify(e1.slice(n0)).slice(0, 300)}` : ''}; the field ${JSON.stringify(before.items[it.key]?.ne)} → ${JSON.stringify(stateOf(o).items[it.key]?.ne)}`);
            sameState(before, stateOf(o), `null-equivalents of ${it.key} focused and left unchanged`); trace.push({ t: 'nullEqNoop', key: it.key });
          } else {
            let saveBytes, saved = false;
            const w = await act('nullEq', async () => { rec.push({ t: 'nullEq', key: it.key, nth: o.items.filter((z) => z.idx < it.idx && z.key === it.key).length, v, mode }); const ne = field(); await ne.click(); await ne.press('Control+a'); await ne.press('Delete'); await page.keyboard.type(v);
              const tCommit = Date.now(); // the commit: Tab, Enter or the click on Save SDD (Task E's window began at the first keystroke)
              if (mode === 'save') { saveBytes = await saveNow(); saved = true; } else await page.keyboard.press(mode === 'enter' ? 'Enter' : 'Tab');
              await settle(); return { tCommit }; }, new Set([it.key]), { key: it.key });
            if (w) { if ((it.ne ?? '') === v) ex.nullEqUnchanged = (ex.nullEqUnchanged || 0) + 1; M.ne.set(it.key, v); }
            if (saved) { ex.nullEqBySave = (ex.nullEqBySave || 0) + 1; const txt = await save(`step ${step} (a null-equivalents entry committed by Save SDD)`, saveBytes);
              // W-PRO1-Δ30 (b): "the save commits the entry first: the SDD equals … except … Cost Center's nullEquivalents"
              if (txt) { let J = null; try { J = JSON.parse(txt); } catch { } const m = (J?.mappings || []).find((z) => z.key === it.key);
                if (M.dec.get(it.key)?.d === 'accept' && m) ok(P1, c1, RC.neSave, JSON.stringify(m.nullEquivalents ?? []) === JSON.stringify(neNorm(v)), `${it.key}: the entry ${JSON.stringify(v)} typed and Save SDD clicked: the SDD's nullEquivalents ${JSON.stringify(m.nullEquivalents)}, want ${JSON.stringify(neNorm(v))}`); } } } }
      } else if (x < 0.90) { const before = stateOf(o); const nb = await buildAndCopy(r.pick(['', 1, 2, 3])); trace.push({ t: 'build', nb }); void before; }
      else if (x < 0.95 || !carriedSession) { const Sv = await save(`step ${step}`); void Sv; }
      else { // a carried session: another previous SDD than the one the prompts name (E-ACC-MISMATCH)
        if (M.prev && M.prompts.some((p) => p.previous && p.previous !== 'none') && savedFiles.length) {
          const other = JSON.parse(savedFiles.at(-1)); other.mappings = (other.mappings || []).map((m) => (m.acceptance ? { ...m, acceptance: { ...m.acceptance, by: m.acceptance.by + ' (other)' } } : m)); const ob = Buffer.from(canon(other));
          if (sha(ob) !== M.prompts[0].previous) { await setFiles('input[aria-label="Open previous SDD"]', { name: 'other.jsonld', mimeType: 'application/ld+json', buffer: ob }); await settle(); M.mismatch = true; corpus.addJson(ob.toString('utf8')); o = await observe(page); trace.push({ t: 'openOtherPrevious' });
            const bytes = await saveNow(); o = await observe(page); ok(P1, c1, 'a session whose previous SDD is not the one its prompts name saves nothing', !bytes, 'a download'); ex.saves.mismatchRefused += bytes ? 0 : 1; break; }
        }
      }
      if (!M.mismatch) decTextsOk(o, `step ${step}`);
      if (!M.mismatch && rn.bool(0.3)) await goToMerge(`step ${step}`); // Task F (J-M6-6 C)
      v3(o);
    }
    if (!M.mismatch && !PROJECT) {
      let fin = await save('final');
      if (!fin) { // recovery: undo merges and splits, clear rejected items, confirm every thing classed as information content, accept all
        step = 'recovery';
        if (!M.name) await setName(r.pick(NAMES));
        for (let guard = 0; guard < 20; guard++) { const n0 = await page.locator('[data-testid="merge-note"] button, [data-testid="thing"][data-split-from] > button, [data-testid="thing"][data-split-from] button').filter({ hasText: 'Clear decision' }).count(); if (!n0) break; await act('clearThingAct', async () => { const btn = page.locator('[data-testid="merge-note"] button, [data-testid="thing"][data-split-from] button').filter({ hasText: 'Clear decision' }).first(); rec.push({ t: 'clearThingAct', merge: await btn.evaluate((b) => !!b.closest('[data-testid="merge-note"]')) }); await btn.click(); await settle(); return true; }, new Set(slotKeys), { relMayClear: true, thingAct: true, conf: new Set(o.blocks.map((z) => z.ref)) }); }
        for (const it of o.items) if (it.acts.clear && it.dec.startsWith('Rejected')) { const w = await act('clear', () => itemButton(it.idx, 'Clear decision'), new Set([it.key]), { key: it.key }); if (w) { M.dec.delete(it.key); if (carriedOf(it.key)) { M.recon.delete(it.key); M.cleared.add(it.key); } } }
        for (const bl of o.blocks) if (bl.buttons.includes('Confirm assessed') && !bl.confirmation) { const w = await act('confirm', () => blockButton(bl.ref, 'Confirm assessed', bl.j), new Set(), { conf: new Set([bl.ref]), ref: bl.ref }); if (w) { M.conf.set(bl.ref, { by: M.name, t0: w.t0, t1: w.t1, cls: termCls(bl.cls) }); M.confHist.push({ by: M.name, t0: w.t0, t1: w.t1 }); }; }
        if (o.bulk.length) { const n = Number(o.bulk[0].match(/\d+/)[0]); const undec = new Set(o.items.filter((it) => it.dec === '' && it.acts.accept).map((it) => it.key)); const w = await act('acceptAll', async () => { rec.push({ t: 'bulk' }); await page.getByRole('button', { name: o.bulk[0], exact: true }).click(); rec.push({ t: 'dialog', name: 'Confirm' }); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await settle(); return true; }, undec); if (w) { const changed = o.items.filter((it) => undec.has(it.key) && it.dec === `Accepted by ${M.name}`); ok(P1, c1, 'Accept all N decides exactly N undecided items', changed.length === n, `bulk ${n}: ${changed.length}`); for (const it of changed) { const src = replyOfKey(it.key); M.dec.set(it.key, { d: 'accept', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); } } }
        decTextsOk(o, 'recovery'); v3(o);
        fin = await save('final (recovered)'); if (fin) ex.saves.recovered = (ex.saves.recovered || 0) + 1;
      }
    }
    await exportCheck('export at the end');
    if (PROJECT) await workCheck('work file at the end');
    ok(P2, c2, 'the request log after load is empty', requests.length === 0, requests.slice(0, 5).join(', '));
    P1.end(c1); P2.end(c2); P3.end(c3);
    return { seed, ok: c1.ok && c2.ok && c3.ok, trace, ex, carriedSession, slots: slotKeys.length, batches: M.prompts.length };
  } catch (e) {
    P1.check(c1, 'harness exception', String(e.stack || e).slice(0, 600), { step, trace: trace.slice(-6) });
    P1.end(c1); P2.end(c2); P3.end(c3);
    return { seed, crashed: true, error: String(e.message || e).slice(0, 300), trace, ex };
  } finally { if (RECORD) { mkdirSync(RECORD, { recursive: true }); writeFileSync(join(RECORD, `session-${i}.json`), JSON.stringify(rec)); } await context.close(); }
}
function termCls(t) { const m = /^(\S+) \(/.exec(t || ''); return m ? m[1] : null; }

// ---------- run ----------
const t0 = Date.now(); let next = FROM; const queue = SESSIONS ? [...SESSIONS] : null;
const env = { node: process.version, os: `${platform()} ${release()} ${arch()}`, cpuCount: cpus().length, pageSha256: sha(readFileSync(join(DIST, 'index.html'))), startedAt: new Date().toISOString() };
async function worker() {
  const browser = await chromium.launch({ headless: true }); env.chromium = browser.version(); // one browser per worker: the clipboard is per browser
  try { while (queue ? queue.length : next < FROM + N) { const i = queue ? queue.shift() : next++; const s = await runSession(i, browser); sessions.push(s); done++; if (done % 10 === 0) { console.log(`${done}/${N}  V-O1 ${P1.casePass}/${P1.cases}  V-O2 ${P2.casePass}/${P2.cases}  V-O3 ${P3.casePass}/${P3.cases}  ${Math.round((Date.now() - t0) / 1000)} s`); if (OUT) write(false); } } }
  finally { await browser.close(); }
}
const sum = (pick) => sessions.reduce((acc, s) => { for (const [k, v] of Object.entries(pick(s) || {})) acc[k] = (acc[k] || 0) + v; return acc; }, {});
function write(final) {
  const netlog = existsSync(NETLOG) ? readFileSync(NETLOG, 'utf8').split('\n').filter(Boolean) : [];
  writeFileSync(OUT, JSON.stringify({ environment: { ...env, finishedAt: new Date().toISOString(), runtimeSeconds: Math.round((Date.now() - t0) / 1000) }, command: `node harness/props/v-o10.mjs ${process.argv.slice(2).join(' ')}`, seedTag: TAG, nRequested: N, nCompleted: done, final,
    cli: { calls: stats.calls, netguardLogLines: netlog.length, netguardLog: netlog.slice(0, 20) },
    properties: [P1.json(), P2.json(), P3.json()],
    acts: sum((s) => s.ex?.acts), pastes: sum((s) => s.ex?.pastes), saves: sum((s) => s.ex?.saves), refusalCodes: sum((s) => s.ex?.refusalCodes), observations: sum((s) => Object.fromEntries(Object.entries(s.ex || {}).filter(([, v]) => typeof v === 'number'))), unknownTexts: sum((s) => s.ex?.unknown), unknownHtml: Object.assign({}, ...sessions.map((s) => s.ex?.unknownHtml || {})), quotedMissing: sum((s) => s.ex?.quotedMissing),
    fixedTexts: { fixed: [...FIXED], fixedPatterns: FIXED_RE.map(String), pageMessages: PAGE_MESSAGES, cs6Messages: CS6_MESSAGES.map((m) => ({ code: m.code, message: m.message })) },
    counts: { ...Object.fromEntries(['exportsChecked', 'workFilesChecked', 'dismissals', 'rejectThingScopeC', 'rejectThingScopeCItems', 'rejectThroughMerge', 'sameReplyAfterItsSectionWent', 'pasteForReplacedPrompt', 'pasteForReplacedPromptValidated', 'g2NoteJudged', 'g2NoteNotJudged', 'g2NoteNoWrite', 'g2UnacceptedType', 'g2TwoReferents', 'g2RejectedType', 'g2SaveJudged', 'g2SaveNotJudged', 'nullEqUnchanged', 'nullEqNoop', 'nullEqBySave', 'unnamedAttempts', 'goToMerge'].map((k) => [k, sessions.reduce((a, s) => a + (s.ex?.[k] || 0), 0)])), carriedSessions: sessions.filter((s) => s.carriedSession).length, carriedMappingsVerified: sessions.reduce((a, s) => a + (s.ex?.carriedVerified || 0), 0), mappingsChecked: sessions.reduce((a, s) => a + (s.ex?.mappingsChecked || 0), 0), thingsChecked: sessions.reduce((a, s) => a + (s.ex?.thingsChecked || 0), 0), thingsFromReply: sessions.reduce((a, s) => a + (s.ex?.thingsFromReply || 0), 0), multiBatchSessions: sessions.filter((s) => (s.batches || 0) >= 2).length, crashed: sessions.filter((s) => s.crashed).length },
    regressions: Object.fromEntries(Object.entries(REGRESSIONS).map(([k, ids]) => { const ran = sessions.filter((s) => ids.includes(Number(s.seed.split('/').pop()))); return [k, { sessions: ids.length, ran: ran.length, failing: ran.filter((s) => !s.ok).map((s) => Number(s.seed.split('/').pop())).sort((a, b) => a - b) }]; })),
    sessions: sessions.map((s) => ({ seed: s.seed, ok: s.ok, crashed: s.crashed, error: s.error, slots: s.slots, batches: s.batches, carried: s.carriedSession, notes: s.ex?.notes, trace: (s.trace || []).slice(0, 60) })) }, null, 1) + '\n');
}
await cs6Messages();
await Promise.all(Array.from({ length: JOBS }, worker));
server.close(); if (OUT) write(true);
console.log(`\nV-O1 ${P1.casePass}/${P1.cases} · V-O2 ${P2.casePass}/${P2.cases} · V-O3 ${P3.casePass}/${P3.cases} · crashed ${sessions.filter((s) => s.crashed).length} · ${Math.round((Date.now() - t0) / 1000)} s · CLI calls ${stats.calls}`);
for (const P of [P1, P2, P3]) for (const [k, v] of Object.entries(P.clauses)) console.log(`  ${P.id}  ${v.fail ? 'FAIL' : 'pass'}  ${k}: ${v.pass} pass, ${v.fail} fail`);
process.exit(P1.caseFail + P2.caseFail + P3.caseFail ? 1 : 0);
