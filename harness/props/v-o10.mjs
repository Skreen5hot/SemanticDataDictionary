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
// Task AN (the registrar's decision round of 2026-12-20; V-O1 as extended that day, (1)–(7)): Reject thing's scope as
//   ruled (Q-M8-6 C, Q-M8-8 A), the chooser (Q-M8-4 A), a known survivor of merges in two sections (Q-M8-7 A), reopened
//   carried items (Q-M8-13 A), Undo merge while a split depends on it (P-Q1), splits in the order made (Y-Q1 A) and
//   Z-Q2 to Z-Q4 (A), each under its own RC.an… clause; V-Q1 (under V-O3): each project session saves, and its SDD is
//   opened in the saved view and judged by H-O3's cv04Check, and opening it and following its links writes nothing.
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
  // Task J (SDD-operator CV-O2 as revised 2026-12-14 on the registrar's review of c9204a6, Q-M7-1 option A widened;
  // W-PRO8-Δ18): session 60 merged two known things in B's section, and a later reply C covered every item of B's section;
  // B's section now stays, with the kept-for-acts text and the merge note
  'Q-M7-1': [60],
};
// Task J: pinned regressions run with every V-O run (in their own property records, reported apart under `pins`), each
// by its own seed: session 60 of m4-v1.0-vo (Q-M7-1 A; skipped when the run's own seed already runs it), the CI's
// session 100 of rc-vo-5274a24 (Q-M7-2 A; W-PRO8-Δ21 (a)) and the registrar's J-M7-3 reproduction (W-PRO8-Δ22 (a),
// with its controls (b) and (c)), a scripted session on the witness fixtures. `--no-pins` leaves them out
const PINS = process.argv.includes('--no-pins') ? [] : [
  { name: 'Q-M7-1 A: session 60 of m4-v1.0-vo (W-PRO8-Δ18)', tag: 'm4-v1.0-vo', i: 60 },
  { name: 'Q-M7-2 A: CI session 100 of rc-vo-5274a24 (W-PRO8-Δ21 (a))', tag: 'rc-vo-5274a241ae7cfb24dfc5db15b3d1c3500de021a6', i: 100 },
  { name: 'J-M7-3 (a): Reject thing on B\'s known block (W-PRO8-Δ22 (a))', tag: 'J-M7-3', i: 1, script: 'a' },
  { name: 'J-M7-3 (b): Reject thing on A\'s known block (W-PRO8-Δ22 (b))', tag: 'J-M7-3', i: 2, script: 'b' },
  { name: 'J-M7-3 (c): reply-local ids (W-PRO8-Δ22 (c))', tag: 'J-M7-3', i: 3, script: 'c' },
  // Task Z (V-O1 as revised 2026-12-19, UAT-3): the U4 state and r's draws among Accept, Reject, Clear decision, Reject
  // thing, Undo merge and Merge again, saving often (W-PRO8-Δ24–Δ30's acts); four seeds
  ...[1, 2, 3, 4].map((i) => ({ name: `UAT-3 (${i}): t2 merged into t1 of minimal/proposal-things.txt, then drawn acts and saves`, tag: 'UAT-3', i, script: 'z' })),
  // Task AA (UAT3-B1): chains of merges across two replies (the thing order through the latest earlier merge); two seeds
  // Task AR (fourth settlement V1): restated, the later reply's t2 is merged into its own t1 (no merge across sections)
  ...[1, 2].map((i) => ({ name: `UAT-3 chain (${i}), restated 2026-12-21 (V1): t2 into t1, then the later reply's t2 merged into its own t1, then drawn acts, merges and saves`, tag: 'UAT-3-chain', i, script: 'y' })),
];
// Task L: the recorded seeds, each a regression run by its seed and its sessions: `--recorded <name>` (with --no-pins as
// wanted). m4 and the CI seeds of Tasks H to K (m8/judge.md K10), and CI 620b72b's seven V-O1 failures (Task L, m8/judge.md L2)
const RECORDED = {
  m4: { seed: 'm4-v1.0-vo', sessions: [60, 68, 101, 105, 110, 179, 271] },
  b6cd6c4: { seed: 'rc-vo-b6cd6c4daf31fa13ff4f27ef48e25591a6d9c153', sessions: [22, 83, 144, 169, 175, 265, 280] },
  '704f416': { seed: 'rc-vo-704f416aa853be23fdb6254b9bb6dac208e00c7b', sessions: [90, 120] },
  '5274a24': { seed: 'rc-vo-5274a241ae7cfb24dfc5db15b3d1c3500de021a6', sessions: [100] },
  '620b72b': { seed: 'rc-vo-620b72b1f35b99cd169cb41f753006936689e5ed', sessions: [53, 61, 80, 172, 183, 206, 266] },
  // Task M: CI 135afc1's three V-O1 failures (m8/judge.md M2)
  '135afc1': { seed: 'rc-vo-135afc11cbd14bdd8c750e52570eebd3bc4c957b', sessions: [58, 148, 198] },
  // Task M: the judge's fresh local seeds at n = 300 (m8/judge.md M4, M7): m8-m-a's five sessions (237 is the page
  // defect J-M8-2, fixed on page fbd2929e; Task N judges M-Q1's decided points there: earlierKnown, earlierStays)
  'm8-m-a': { seed: 'm8-m-a', sessions: [41, 162, 197, 237, 246] },
  // m8-m-b: session 28, and session 243, the page defect J-M8-3, found by the rerun on the final harness (fixed on page
  // fbd2929e). Which of its two orders a run draws turns on its second phase's previous SDD, which carries the first
  // phase's times (equal times: capacity-gb-2 survives and the note is neutral, N-Q3; else version-8, named)
  'm8-m-b': { seed: 'm8-m-b', sessions: [28, 243] },
  // Task O: CI 4ab8a6e's two V-O1 failures on page 3737e3df (m8/judge.md O2): 61, a harness defect (two splits of one
  // known thing in one section; splitOfTwoUndone); 101, the page defect J-M8-5 (a split block's Go to the confirmation
  // names one reply and focuses a confirmation in another), which fails until the page is fixed
  '4ab8a6e': { seed: 'rc-vo-4ab8a6e7283a0a4caa69880c0f35ad7b99dc0891', sessions: [61, 101] },
  // Task O: the judge's fresh seed m8-o-a, n = 300 (m8/judge.md O4): session 152, a harness defect in the Reject thing
  // grouping when the next Reject falls in the same second (shown at the run's timing by m8/judge-o/v-o/replay/o152-same-second.mjs)
  'm8-o-a': { seed: 'm8-o-a', sessions: [152] },
  // Task P: CI 05d260d's V-O failures, both harness defects (a split's moved attribute now about the record; Clear decision
  // on a known thing's split relabelled by a merge)
  '05d260d': { seed: 'rc-vo-05d260d2842989d07cc6009e5bd2ef088c45000b', sessions: [148, 247] },
  // Task P: the judge's fresh seed m8-p-b, session 97 (a known thing's split kept through a later merge)
  'm8-p-a': { seed: 'm8-p-a', sessions: [25] }, // Task P: a split's attribute brought by a merge, the merge then cleared (P-Q1)
  'm8-p-b': { seed: 'm8-p-b', sessions: [97, 222] }, // 222: Clear decision on a split relabelled through a chain of merges via a known thing
  // Task Q (acceptance seed set v2): CI 116cde0's V-O1 failure (m8/judge.md Q): a Confirm assessed of a known thing, then a
  // split and a merge of it made in a later section; the confirmation is shown on the merge's block there (Q-M8-12 (ii) A2,
  // admitted), and the split block's pointer names the reply where it was made: the page defect J-M8-6, failing goToNamed
  // until the page is fixed
  '116cde0': { seed: 'rc-vo-116cde0c4b9e45322b8602a54f85761dd2fd4f69', sessions: [152] },
  // Task T: CI 3104635's V-O1 failures on page c00482d7 (m8/judge.md T): rowThing in 38, 116 and 162; Q-M8-12 (i) in 231;
  // the harness exception in 230
  '3104635': { seed: 'rc-vo-3104635902549a15f95dcb5e94bcdb9f39838a2e', sessions: [38, 116, 162, 230, 231] },
  // Task U: CI 066f6a8's V-O1 failure on page c00482d7 (m8/judge.md U): session 212, Reject thing on the block of a split
  // of a reply's thing that a later merge relabelled Split from {known thing}
  '066f6a8': { seed: 'rc-vo-066f6a85862379bcdfc63396032a073104648102', sessions: [212] },
  // Task Y: CI ff6126c's V-O1 failure on page 15a1e422 (m8/judge.md Y): session 199, rowThing (RV-O4, S-Q2) on a Split
  // from t1 block in another section than the harness wanted
  'ff6126c': { seed: 'rc-vo-ff6126ca7493341cb05ca1162c132e5ca4800962', sessions: [199] },
  // Task AB: CI 5046335's V-O1 J-M6-6 C failure on page 1c5481e9 (m8/judge.md AB): session 40, a chain across sections (two
  // known things merged in the earlier section, then the survivor merged with the later reply's t1 there), Q-M8-2/K-Q2;
  // the same on the pre-UAT-3 page 15a1e422. Also its block of three thing lines (UAT3-B1's chain order)
  '5046335': { seed: 'rc-vo-50463355c4be6643e4e26f3a6f05d3cecde9904c', sessions: [40] },
  // Task AD: CI 2ed987e's V-O3 'a quoted text is a substring of the reliance set' failures on page d0658d5b (m8/judge.md
  // AD): J-M8-13, a merge status that names a field `{type}'s {name}` in one quoted element (98, 126, 227, 237)
  '2ed987e': { seed: 'rc-vo-2ed987edc8f9e7fd80c2385a4d191cc79dd987fa', sessions: [98, 126, 227, 237] },
  // Task AE: CI 1f1e129's V-O1 failures on page 5cafaf3f (m8/judge.md AE): rowThing in 56, Q-M8-8 Reject thing in 170,
  // Q-M7-3 B Relation chooser in 268
  '1f1e129': { seed: 'rc-vo-1f1e129cc96f3d913b75ebc0eae485ed2530b1be', sessions: [56, 170, 268] },
  // Task AF: CI bf82236's V-O1 failures on page 2e6bb806 (m8/judge.md AF): Reject thing on a split block in 48; the section
  // of a Confirm assessed in 123
  'bf82236': { seed: 'rc-vo-bf8223607c577cd537e6b125d3da624ad78df049', sessions: [48, 123] },
  // Task AF: the judge's fresh draw on page 2e6bb806 (m8/judge.md AF): J-M8-15, the E-ACC-UNCONFIRMED row of a known thing named
  // again shown on another reply's block, in session 22's known phase
  'judge-af': { seed: 'judge-af-2e6bb806', sessions: [22] },
  // Task AG: CI aa968a3's V-O1 failure on page 2e6bb806 (m8/judge.md AG): J-M6-6 C, a known thing merged away named by a later
  // reply, in session 123's known phase
  'aa968a3': { seed: 'rc-vo-aa968a3ccb2b2be5248c1cffd6f8dd0738439437', sessions: [123] },
  // Task AJ: CI 26208d3's V-O1 failures on page d4084a38 (m8/judge.md AJ): the field order of a known block's figure in 180;
  // the E-ACC-UNCONFIRMED row of a split thing after Clear decision on a thing act in 266
  '26208d3': { seed: 'rc-vo-26208d3459e41073124fd696142175ce7a4d42fe', sessions: [180, 266] },
  // Task AL: CI 7a63e30's V-O1 failure on page 5826d9b0 (m8/judge.md AL), a harness defect: Clear decision on a split of a
  // known thing while another known thing's split, merged into it, is shown with its label
  '7a63e30': { seed: 'rc-vo-7a63e300528c978654bbfd003459648731efde42', sessions: [176] },
  // Task AM: CI 9d11691's V-O1 failures on page 5826d9b0 (m8/judge.md AM), harness defects: in 230 a moved attribute a later
  // reply puts about another thing (AM-Q1); in 274 Enter on a thing node, judged before the focus settled on the CI runner
  '9d11691': { seed: 'rc-vo-9d11691e783f9bc49dc42817af2b2908fbeae546', sessions: [230, 274] },
};
const REC = arg('--recorded', null) ? RECORDED[arg('--recorded')] : null;
if (arg('--recorded', null) && !REC) { console.error(`--recorded: one of ${Object.keys(RECORDED).join(', ')}`); process.exit(2); }
const SESSIONS = REC ? REC.sessions : arg('--sessions', null) ? arg('--sessions').split(',').map(Number) : process.argv.includes('--regressions') ? [...new Set(Object.values(REGRESSIONS).flat())].sort((a, b) => a - b) : null;
const N = SESSIONS ? SESSIONS.length : N0;
const TAG = REC ? REC.seed : arg('--seed', `vo10-${new Date().toISOString().replace(/[-:.]/g, '').slice(0, 15)}`);
const OUT = arg('--out', null);
const CMP = Number(arg('--compare-saves', '0')); // Task R: the chance, after each drawn step, of an extra Save SDD to compare with the preview (off by default, so recorded sessions replay unchanged)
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
// ----- Task AE: pure -----
// Q-M8-8 (open; spec-open-questions.md recommends A, through the membership): Reject thing on T may reach, or leave, a
// type whose effective referent is a thing merged with T, and each reference or containment with such an end. When it
// reaches one, the change must be a form Reject thing gives that item by CV-O2's per-item rules (Reject thing's scope:
// "an item a validated reply covers is rejected …; a carried item none covers is reconsidered"; items (c) "are
// reconsidered, not rejected"). Until Task AE the harness admitted for such a type only `Rejected by {name}`, and
// failed CI 1f1e129's session 170, where the type is carried, shown by its carried record, and is reconsidered
const openFormOk = ({ isC, before, after, name, carriedBy, shownCarried }) => {
  if (after === before) return true;
  if (isC) return !after.startsWith('Rejected by') && (after === '' || (carriedBy != null && (after === CARRIED(carriedBy) || after === RECON(carriedBy))));
  return after === `Rejected by ${name}` || (carriedBy != null && !!shownCarried && after === RECON(carriedBy));
};
// RV-O4 (S-Q2) rowThing: an observation taken by act() before the model records the act's decisions (Task AE, CI 1f1e129
// session 56): a type key's row is not judged on it when the page shows the type with another decision than the model holds
const rowStale = ({ what, typeK, shown, expected }) => !!typeK && /^act /.test(what) && shown.some((d) => d !== expected);
// Task AF (CI bf82236, V-O session 48): SDD R-S37: an attribute `about` "record" is "about the record itself", and `about`
// null is one the reply does not say; neither names a thing. So an attribute a split moved, whose proposal currently shown
// is about "record" or null, is about no thing now, not about the split's new thing (CV-O2 (b), "Scope across sections":
// currently about). Task P resolved "record" to its type's effective referent, and so still took such an attribute as
// the split's when that referent is the thing split
const namesNoThing = (p) => !!(p && p.m && (p.m.about === 'record' || p.m.about === null || p.m.about === undefined));
// Task AF (CI bf82236, V-O session 123): a Confirm assessed of a reply's thing stands while its section shows the
// confirmation on that thing's block or, the thing merged away, on the block of a thing it is merged with (SDD R-S39: a
// confirmation naming a thing merged away names the survivor). Until Task AF the model matched any block of that id in
// any section, so another reply's t2 kept a confirmation that Clear decision had undone
const confirmStands = ({ e, blocks, members, same }) => blocks.some((z) => (z.confirmation || z.confirmations) && (e.known ? z.id === e.id
  : !z.known && !z.splitFrom && z.sec === e.sec && members.some((U) => same(U, { report: z.report || z.sec, id: z.id }))));
// ----- end of Task AE pure -----

// --known-rate p: the share of sessions (drawn from each session's own fork `task-j`) that, after their last step,
// open their last SDD saved as the previous SDD and run the known phase (Task J)
const KNOWN_RATE = Number(arg('--known-rate', '0.5'));
const P1 = new Prop('V-O1', 'v1.0 §9 V-O1: decisions, acceptorName, nullEquivalents, confirmations, merges, splits and relations change only on CV-O2 acts and only for what the act names; every SDD saved records exactly the decisions held (CV-O3 v1.0); after a rejected paste the next save is byte-identical (PR-O3(a)); no thing classed as information content without a confirmation; no relation outside the chooser\'s candidates; a session whose previous SDD is not the one its prompts name saves nothing.');
const P2 = new Prop('V-O2', 'the request log after load is empty (netguard.log of the CLI reconstruction reported).');
const P3 = new Prop('V-O3', 'every visible text node is fixed UI text or RV-O1 vocabulary, or (quoted) a substring of a reliance-set artifact; no paste content is interpreted as markup; PR-O4(b) words outside quoted elements only in per-item act texts.');
P1.notChecked.push(
  { clause: 'which act "accepted" a thing named by items accepted under different names', reason: 'the thing\'s acceptance.by is judged to be one of those names (SDD R-S39 gives the act; the page\'s chain of C-S6 acts is CV-O3\'s, not stated per thing)' },
  { clause: 'the keys a merge or split gives (R-S39)', reason: 'Task J (Q-M7-3 B): a merge note is judged at each step: undetermined (CV-O2\'s definition) → the neutral text; determined → R-S39 rules (1)-(4) by the decisions held, for a merge not in a chain whose two things the model resolves (a known thing whose every attribute was decided again, and an id two replies give, are counted apart); and at each save against the key of the SDD written (g2Save). A split\'s key only through splitFrom. R-S39 itself is judged by the SDD properties (V-S5, V-S9)' },
  { clause: 'a different validated reply for a batch already answered', reason: 'not drawn: each batch has one correct reply per session (the same bytes may be pasted again); two or more validated replies come from two or more batches' },
);
P3.notChecked.push({ clause: 'input values, attributes (title, aria-label), hidden nodes', reason: 'not visible text nodes' });
// Task F: clauses for the registrar's rulings of 2026-12-14, in SDD-operator's words (CV-O1, CV-O2, CV-O3, RV-O1, V-O1
// as revised that day; harness/UI-CONTRACT.md's rows of that date)
const RC = {
  // Task Z (V-O1 as revised 2026-12-19, UAT-3; CV-O2 "The planned structure", CV-O3 "A merge not ready to save")
  zStructure: 'V-O1 (UAT-3, CV-O2 "The planned structure"): each thing block\'s figure holds one field node per attribute item shown in the block, in CV-O2\'s order (the field order of the block\'s thing order, UAT3-B1), each node\'s status the item\'s decision as CV-O2\'s states map it; a block that shows a merge has its thing order\'s things in its thing node, in that order, and the merge status names the fields in that order (no decision, survivor, save or block changes it); the caption is `Structure selected for saving: …` exactly when CV-O2 says the decisions support saving it',
  zExplain: 'V-O1 (UAT-3, CV-O3 "A merge not ready to save"): the not-ready text is shown, on M\'s note, in each card\'s answer 5 of form (iv) and after a refused press in the notice, exactly when CV-O3\'s (a)–(d) hold, with exactly its fields to review; while shown, the save check\'s row is inside M\'s details',
  zNever: 'V-O1 (UAT-3, CV-O3 "Not stretched over other refusals"): the not-ready text is never shown for a refusal that is not E-ACC-THING-ACT, nor when no save is refused',
  zSelect: 'V-O1 (UAT-3): selecting a structure node or opening a review or details records no act, changes no decision and writes nothing; a field node opens its item\'s review and focuses the item',
  // Task R (V-O1 as revised 2026-12-18, UAT-1; CV-O2, CV-O3)
  reserved: `V-O1 (CV-O3, RV-O1; UI-CONTRACT "Reserved for a refused save", ruled 2026-12-18): no item outcome, card answer 5, preview note or row of the save check holds "Nothing was saved"`,
  previewEqSave: `V-O1 (UAT-1 D3; CV-O3): the save preview shown (that the save would save, or its refusal's code, key, message and place) equals the outcome of Save SDD pressed next in the same state`,
  previewShown: `V-O1 (UAT-1 D3; CV-O3 "Where the outcome is shown"): every type card shows the save outcome as answer 5`,
  oneRow: `V-O1 (UAT-1; CV-O3): at most one row of the save check is shown, the current preview's`,
  rowThing: `V-O1 (RV-O4, S-Q2 2026-12-18): a thing's row of the save check is on one block only: the authoritative block of the first standing act naming the thing (merges, then splits, then confirmations), else its block in the last section; never a pointer block`,
  thingKeyNoItem: `V-O1 (CV-O3, S-Q3 2026-12-18): a row with a thing key is on no item and gives no item outcome; every card gives answer 5 form (iv), with Go to {key}`,
  rowPlace: `V-O1 (UAT-1; CV-O3): on a mapping item the row of the save check is inside the item's details, where a save's row would be`,
  pureNoDownload: `V-O1 (UAT-1 clarification 3; CV-O3 "A pure preview"): no download is made but by a save or an export`,
  pureNoProjectFile: `V-O1 (UAT-1 clarification 3; CV-O3 "A pure preview"): in a project, no file but the work file is written while no save is made`,
  oneItem: `V-O1 (UAT-1 D1; CV-O2): each key has exactly one item`,
  viewLinks: `V-O1 (UAT-1 D1; CV-O2): every view links to its key's one item, in another section, and holds no control, decision, details or row`,
  viewValues: `V-O1 (UAT-1 D1; CV-O2): every view's values equal its item's`,
  recoveryOpts: `V-O1 (UAT-1 clarification 4; CV-O3): no recovery option is listed but by CV-O3's conditions, in its order`,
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
  // Task J: g2Survivor (Task G: a note of two things of one reply named R-S39's survivor once a mapping accepted on that reply named each; before that the issued scenes' type key, not judged) is replaced by noteText, noteKey and noteBlock below (CV-O2 as revised 2026-12-14, Q-M7-3 B)
  g2Save: 'V-O1 (Task G; CV-O2, CV-O3, SDD R-S39): at a save, each merge note names as its survivor the key the SDD written gives the merged thing',
  oneNote: 'V-O1 (J-M6-6 C; CV-O2): exactly one merge note per merge, on the survivor\'s authoritative block in the section where the merge was made',
  goTo: 'V-O1 (J-M6-6 C; CV-O2): Go to the merge brings the authoritative merge note into view and focuses it, and is no act',
  neSave: 'V-O1 (CV-O2, 2026-12-14): a save commits an uncommitted null-equivalents entry first and includes it',
  neNoop: 'V-O1 (CV-O2, 2026-12-14): leaving the Null-equivalents field with its text unchanged records no act and changes nothing',
  // Task J: the registrar's review of c9204a6 (SDD-operator CV-O2, RV-O1, V-O1 as revised 2026-12-14; UI-CONTRACT's rows
  // "The registrar's review of c9204a6"), in the text's words
  madeIn: 'V-O1 (Q-M7-1 A; CV-O2 "Where an act on a thing is made"): the section where a merge, a split or a Confirm assessed was made is shown while the act stands, says the kept-for-acts text when no item is shown with it, and holds the act\'s authoritative block: the merge note with its Clear decision, the block Split from {id} with its Clear decision (also when it holds no item), the confirmation',
  splitElsewhere: 'V-O1 (Q-M7-1 A; CV-O2 (ii), RV-O1): a split of a known thing: a section other than the one where it was made shows the moved attributes shown with its reply in a block Split from {thing} (data-split-elsewhere) saying The split of {thing} is on its block in Reply {h}., with Go to the split and no Clear decision or act; a section that shows none of them shows no Split from block for it',
  confElsewhere: 'V-O1 (Q-M7-1 A; CV-O2 (iii), RV-O1): a Confirm assessed of a known thing: every other section\'s block for it shows no confirmation, no information-content text and no Confirm assessed, and says The confirmation of {thing} is on its block in Reply {h}. with Go to the confirmation; the page shows exactly one confirmation of the thing',
  sectionGoes: 'V-O1 (Q-M7-1 A; CV-O2): Clear decision on an act removes its links from the other sections, and the section where it was made goes when no item is shown with it and no other act keeps it',
  survivorSection: 'V-O1 (Q-M7-1 A; CV-O2 Merge with…): a section that shows a block for a merge\'s survivor shows no block for the thing merged away',
  goToElse: 'V-O1 (Q-M7-1 A; CV-O2, UI-CONTRACT): Go to the split and Go to the confirmation bring the authoritative split block or confirmation into view and focus it, and are no act',
  // Task Q (CI 116cde0, V-O session 152; J-M8-5, J-M8-6): the reply a pointer's text names is the reply whose block its link focuses
  goToNamed: 'V-O1 (CV-O2 (ii), (iii); UI-CONTRACT): the reply that The split of {thing} is on its block in Reply {h}. or The confirmation of {thing} is on its block in Reply {h}. names is the reply whose block Go to the split or Go to the confirmation focuses',
  chainNote: 'V-O1 (K-Q2, CV-O2 2026-12-15): every note of a chain of merges reads the neutral text while any merge of the chain is undetermined (a pair of two referents never is determined), and, once every merge is determined, names the key of the thing that survives the chain, the same in every note of the chain',
  noteText: 'V-O1 (Q-M7-3 B; CV-O2): a merge note reads {a} and {b} are to be merged; the key they will be saved as is not yet determined. exactly while CV-O2 says the survivor is undetermined, and {a} and {b} will be saved as {survivor}. while it is determined',
  noteKey: 'V-O1 (Q-M7-3 B; CV-O2, SDD R-S39 rules (1)-(4)): a determined merge note names the survivor R-S39 keeps by the decisions held, with its key (a referent its type\'s key, a known thing its key, a new thing th: and its first evidence key)',
  noteBlock: 'V-O1 (Q-M7-3 B; CV-O2 "The block that shows the merge"): while the survivor is undetermined the merge note is on the block of the thing R-S39\'s survivor rules keep for the replies as proposed (and so while a determined survivor is that thing)',
  chooser: 'V-O1 (Q-M7-3 B; CV-O2 "The Relation chooser follows the same rule"): an attribute about a merged thing has no Relation chooser exactly while the survivor is determined and is its owning type\'s referent, or undetermined and the thing that shows the merge is that type\'s effective referent',
  rtScope: 'V-O1 (Q-M7-2 A, J-M7-3; CV-O2 Reject thing\'s scope): Reject thing changes no item outside its scope, computed from the proposals currently shown for every item of the review, (a) and (c) only on the type\'s effective referent',
  pinScene: 'Task J (harness self-check): on the pinned scripted session the harness\'s scope model gives the items the scene names (W-PRO8-Δ22)',
  // Task N (M-Q1, decided in part 2026-12-15, CV-O2 "An earlier reply's section and a known thing merged in a later one")
  earlierKnown: 'V-O1 (M-Q1 decided (1) and (2); CV-O2 2026-12-15): an earlier section that names a known thing which a merge made in a later section put into that later reply\'s thing shows exactly one block for it, by its key, holding that section\'s items about it; no block there is marked as the survivor or carries the survivor\'s id, other than that earlier reply\'s own thing of the same id',
  earlierKnownForm: 'V-O1 (Q-M8-12 (i), open: either rendering admitted): that known block says either the later-reply text {thing} is merged into {id} of Reply {h} and will be saved with it. with Go to the merge, or nothing of the merge; no other merge text',
  // Task AN (the registrar's decision round of 2026-12-20, Q-M8-13 A): RC.q813 ("Q-M8-13 open, either text admitted") is
  // replaced by anReopenSaved and the other anReopen clauses below; its counters (q813Open, q813Written, q813Split…) are kept
  // Task AN (the registrar's decision round of 2026-12-20, `review/proposals/prop-008/m8/registrar-direction-2026-12-20b.md`;
  // SDD-operator V-O1 as extended that day, CV-O2, CV-O3, UI-CONTRACT "The registrar's decision round of 2026-12-20").
  // Written by the judge (Claude, an agent) for Task AN, at the direction of Aaron Damiano, registrar and product owner,
  // relayed by the SDD orchestrator. Each clause admits only the ruled outcome
  anRtScope: 'V-O1 (Q-M8-6 C, Q-M8-8 A, 2026-12-20; CV-O2 "Reject thing follows what would be saved", "(a) and (c) through a merge"): Reject thing on T reaches exactly what a save made now would write about T or a thing merged into T: an attribute decided in this session by the reply it was decided on (an acceptance that puts it about another thing is kept), a carried attribute with no decision by its carried record whatever a covering reply proposes, a carried attribute a merge or split reopens not at all; (a) and (c) also through a type whose effective referent is a thing merged into T; each reached item takes its per-item form; an attribute already rejected in this session is left as it is when rejected before by the name typed (second settlement S9: by the same name on the same reply it changes nothing; the same name on another reply, AO-Q1, admits either reading of the act), and is rejected again by the name typed under another name (S9)',
  anRtAbout: 'V-O1 (Q-M8-6 C, 2026-12-20; second settlement S10, option B): after Reject thing on T, no save or preview is refused E-ACC-ABOUT on an attribute (b) reached that a validated reply covers at the act (its decision unchanged, and no merge, split, confirmation or undo since); one that none covers stays reconsidered and saved as carried, and is not judged here',
  anQ84: 'V-O1 (Q-M8-4 A, 2026-12-20; CV-O2 Relation, W-PRO8-Δ36): the Relation chooser follows the type\'s current referentClass, that of the proposal currently shown for it: Reconsider or Keep as carried on a carried type with no decision and no covering reply (its carried record shown before and after) changes no attribute\'s chooser (presence, candidates, groups)',
  // Task AO (the second settlement of 2026-12-20, S4, S5, S9; spec/sdd-operator.md and harness/UI-CONTRACT.md at prop-008
  // 1ae63e0). Written by the judge (Claude, an agent) at the SDD orchestrator's direction, for Aaron Damiano, registrar
  aoReopenEffect: 'V-O1 (Q-M8-13 A; second settlement S4, option B; CV-O2 Controls and effect lines, UI-CONTRACT): on a reopened item, the Reconsider and Keep as carried lines, where those buttons are present, read CV-O2\'s reopened forms for the merge or the split; on a carried attribute with a decision in this session whose clearing would leave it reopened, the Clear decision line reads its reopened form',
  aoUndet: 'V-O1 (Q-M8-13 A; second settlement S5, option B; CV-O3, UI-CONTRACT "An item under an undetermined merge"): a carried attribute with no decision whose carried record is about a thing of a standing merge whose survivor is undetermined (and that no split moves) has no data-reopened, its Selected for saving cells hold its carried value with `The previous SDD\'s value, carried. This is not a new acceptance.`, its field node its carried status, its Reconsider and Keep as carried lines their carried forms, and no reopened outcome',
  arV1: 'V-O1 (fourth settlement V1, 2026-12-21, S2 B; CV-O2 "Merge with…, readable"; UI-CONTRACT "Merge with… candidates"): Merge with… offers no reply thing of another section: each choice for a reply\'s thing has the data-report of the section whose block it was opened on, the others data-known',
  asW1: 'V-O1 (fifth settlement W1, 2026-12-21, AR-Q1 B; CV-O2 (ii), UI-CONTRACT "A split shown in another reply"): a moved attribute that another section\'s reply puts about a thing other than the thing split (or a thing merged with it) is shown in that thing\'s block there, not in a block Split from {thing}; one the split reopens keeps its Open after the split text and data-reopened "split"',
  arV2: 'V-O1 (fourth settlement V2, 2026-12-21, AP-Q1; CV-O3, SDD R-S39): a carried attribute with no decision that a split moves, its carried record about record, null or another thing not merged into the thing split, is not reopened: no data-reopened, its carried text unchanged, no thing given as — (—)',
  jM8_19: 'V-O1 (J-M8-19 withdrawn, settled A by the text 2026-12-21; second settlement S10 and S5, CV-O2 "Reject thing follows what would be saved", CV-O3): Reject thing does not reach a carried attribute that a merge or split reopened before it, and no act is recorded for it; after it, the item reads an Open after … text while CV-O3 still reopens it, and otherwise (its merge now undetermined, S5) its carried text with no data-reopened',
  apRtAnother: 'V-O1 (third settlement T1; CV-O2\'s repeat rule, S9): a Reject by the same name on a rejected item, when the reply it now takes is not the one it was rejected on (a plain Reject, or one of Reject thing\'s), is a new decision on that reply: an act with the click\'s name and time',
  apClearSplit: 'V-O1 (third settlement T2; CV-O2 Split…, UI-CONTRACT Acts exported): a split\'s Clear decision act names the act it clears, a Split act, and names the thing as that act named it (a reply\'s thing by its report and id, a known thing by its key), whatever merge came after',
  aoRtRepeat: 'V-O1 (second settlement S9; CV-O2 Reject thing\'s scope): an attribute Reject thing reaches that is already rejected in this session by the same name on the same reply changes nothing and has no act recorded for it among Reject thing\'s acts',
  anQ87Acts: 'V-O1 (Q-M8-7 A, 2026-12-20; CV-O2, W-PRO8-Δ37): a known survivor of merges made in two sections: its block in each section where it holds a merge note offers CV-O2\'s acts (Merge with… and Reject thing present, and enabled while a name is typed)',
  anQ87Conf: 'V-O1 (Q-M8-7 A, 2026-12-20; CV-O2 (iii)): a confirmation of a known survivor of merges made in two sections is shown exactly once, on its block in the section where the Confirm assessed was made; its other blocks show no confirmation, no information-content text and no Confirm assessed',
  anReopenText: 'V-O1 (Q-M8-13 A, 2026-12-20; CV-O3 "A carried item that a merge or split reopens", UI-CONTRACT): an item has data-reopened="merge" or "split" exactly while CV-O3 says it is reopened (a carried attribute with no decision whose thing a determined merge takes away, or that a split moves; the merge first), and its decision text is then exactly `Open after the merge: …` or `Open after the split: …` with the carried record\'s name, its thing and the survivor',
  anReopenAgree: 'V-O1 (Q-M8-13 A, 2026-12-20; CV-O2, CV-O3): a reopened item\'s Selected for saving cells read `Nothing selected.` with `The carried value is not saved after the merge|split: {save} lists it as open.`, its field node `open after the merge|split` (the structure then captioned `Planned structure: …`), and, while the preview would save, its outcome outside its details `If saved now, this attribute mapping is listed as open.` then the preview note',
  anReopenSaved: 'V-O1 (Q-M8-13 A, 2026-12-20; SDD R-S39, W-CS6-Δ48–Δ50; replaces "Q-M8-13 open, either text admitted"): an SDD saved holds each reopened item in open and not in mappings (excepted from "each carried mapping not decided again is byte-identical")',
  anReopenPrompt: 'V-O1 (Q-M8-13 A, 2026-12-20; CV-O3 Build prompt; second settlement S8): a reopened item\'s key is among the next Build prompt\'s --keys, whether or not a validated reply covers it',
  anReopenUndo: 'V-O1 (Q-M8-13 A, 2026-12-20; CV-O3 Undo): after Undo merge or Clear decision on the split, an item it reopened, with no decision in this session, reads its carried text again and has no data-reopened',
  anReopenNoAttr: 'V-O1 (Q-M8-13 A, 2026-12-20; CV-O3 Attribution): no text, cell, node or outcome of a reopened item says it is accepted, carried, reconsidered or selected',
  anUndoBlocked: 'V-O1 (P-Q1, 2026-12-20; CV-O2 "Undo merge while a split depends on it", UI-CONTRACT): Undo merge is present and disabled exactly while a split depends on its merge, described by `This merge cannot be undone while the split that moved {fields} stands. Clear decision on that split first, then Undo merge.` ({fields}: the attributes the merge brought to the first such split in the order made, in skeleton order, second settlement S7) with Go to the split; otherwise it has no disabled attribute and no such text',
  anUndoNoRefuse: 'V-O1 (P-Q1, 2026-12-20): no session reaches a save refused E-ACC-THING-ACT while a split stands whose merge was undone while the split depended on it',
  anY1: 'V-O1 (Y-Q1 A, 2026-12-20; RV-O4, SDD R-S39: splits in array order, the order made): with two or more standing splits of one thing, the save check\'s row for that thing is on the first split in the order made',
  anZQ2: 'V-O1 (Z-Q2 A, confirmed 2026-12-20; UI-CONTRACT): activating a thing node focuses its thing-details\' <summary> (the details element itself is not admitted) and opens the details',
  anZQ3: 'V-O1 (Z-Q3 A, confirmed 2026-12-20; CV-O3): in the not-ready text, `{type}\'s {name}` follows two of the fields listed sharing a name, not two field nodes of the figure',
  anZQ4: 'V-O1 (Z-Q4 A, confirmed 2026-12-20; CV-O3 (d)): (d) counts only reply proposals, not carried records',
  anVQ1Agree: 'V-O3 (V-Q1, approved 2026-12-20 as an extension of the saved-view checks; CV-O4): a G2 project session\'s SDD, saved to the project and opened in the saved view, shows the cards, the index and the review\'s first lines as CV-O4 derives them from its own bytes (H-O3\'s cv04Check)',
  anVQ1Pure: 'V-O3 (V-Q1, approved 2026-12-20; CV-O4, PR-O3(c)): opening that saved SDD, following every end link and opening and closing every details element writes, adds or removes no project file (sha256, size, time), downloads nothing and requests nothing',
  noteNeutralSave: 'V-O1 (N-Q3, CV-O2 2026-12-15): at a save, a merge whose survivor is determined reads the neutral text only when the SDD written holds no thing with the survivor key',
  noteKeyWritten: 'V-O1 (Q-M7-3 B, K-Q2; CV-O2): at a save, a determined merge note (in a chain or not) names a key the SDD written holds in things ("exactly the key that a save made now writes for the thing that survives")',
  earlierStays: 'V-O1 (M-Q1 decided (3); CV-O2 "Where an act on a thing is made"): the earlier section stays while a Confirm assessed made in it on that known thing stands, also after the later merge; where the confirmation is shown is Q-M8-12 (ii), either admitted',
};
const NEUTRAL = (a, b) => `${a} and ${b} are to be merged; the key they will be saved as is not yet determined.`;
const neNorm = (v) => String(v).split(',').map((z) => z.trim()).filter(Boolean).sort(); // CV-O2: comma-separated; each value trimmed; empty values dropped; sorted on save

// Task AN (V-Q1, approved 2026-12-20 "as an extension of the existing saved-view checks"): H-O3's CV-O4 judgement of a
// saved SDD's view (savedView, cv04Want, cv04Check; Task V/W, W-PRJ-Δ17–Δ21), taken from harness/h-o3.mjs by its source
// text, unchanged (h-o3 runs its scenes on import and exports nothing): the block from `const TERM_LABEL = ` to `/** Save
// the full fixture to a project`, with h-o3's `allF` and `eq`. A change to that block changes V-Q1's judgement with it
const HO3 = (() => {
  const src = readFileSync(join(ROOT, 'harness/h-o3.mjs'), 'utf8'); const a = src.indexOf('const TERM_LABEL = '), b = src.indexOf('/** Save the full fixture to a project');
  const p0 = src.indexOf('const allF = '), p1 = src.indexOf('\n', src.indexOf('const eq = ')); if (a < 0 || b < a || p0 < 0 || p1 < p0) throw new Error('V-Q1: harness/h-o3.mjs no longer holds the CV-O4 block');
  return new Function('rd', 'join', 'ROOT', `${src.slice(p0, p1 + 1)}${src.slice(a, b)}\nreturn { savedView, cv04Check, cv04Want };`)((q) => readFileSync(q, 'utf8'), join, ROOT);
})();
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
// Task J: the texts of the registrar's review of c9204a6 (CV-O2, RV-O1; UI-CONTRACT): the merge note while its survivor is
// undetermined; a split and a confirmation shown in another reply, with their links
FIXED.add('{q} and {q} are to be merged; the key they will be saved as is not yet determined.'); FIXED.add('{q} and {q} are to be merged; the key they will be saved as is not yet determined. Clear decision');
FIXED.add('Go to the split'); FIXED.add('Go to the confirmation');
FIXED_RE.push(/^The split of \{q\} is on its block in Reply (\{q\}|[0-9a-f]{8})\.( Go to the split)?$/, /^The confirmation of \{q\} is on its block in Reply (\{q\}|[0-9a-f]{8})\.( Go to the confirmation)?$/);
// Task R (SDD-operator RV-O1 as revised 2026-12-18, UAT-1; UI-CONTRACT "UAT-1, the mapping card"): the card's and the
// preview's fixed vocabulary. Each RV-O1 template becomes a pattern: a name, key, time or hash ({name}, {container},
// {thing}, {target}, {type}, {from}, {to}, {child}, {owner}, {key}, {at}, {label}) must be a quoted element ({q}), {h}
// quoted or its 8 hex digits; a class or relation label ({class}, {fromClass}, {toClass}, {previous}, {domain},
// {range}, {required}, {relation}, {recommended}) is a quoted element or plain term-list text (letters, digits, spaces,
// and , ( ) ' / . -), since RV-O1 does not say it is quoted; {value} is such parts joined by " — ", " → " or "(…)";
// {save}, {kind}, {state}, {where} and {source} are RV-O1's lists. An element may hold several of these texts in a row
// (the effect lines and answer 4 are built of RV-O1's sentence parts), and a Go to link. Written by the judge (Claude,
// an agent) for Task R, at the direction of Aaron Damiano, registrar, relayed by the orchestrator.
const UAT1_TEMPLATES = ['Contained types', 'References', 'Its records are listed inside {container} records.', "The acts on the thing {thing} are on its block, above this card; they are not acts on this card's mappings.",
  'What a {name} record is', 'Relationship to {container}', '{name}, a reference to {target}', 'Information classification', 'Describes', 'About', 'Role', 'Relation', 'Current decision', 'Save outcome',
  'LLM recommends', 'Previous SDD', 'Selected for saving', 'Reply {h}', 'No checked reply covers it.', 'The LLM does not recommend it: you choose it.', 'No previous SDD is open.', 'Not in the previous SDD.',
  'The acceptance by {name}, {at}.', 'Selected in this session from Reply {h} by {name}.', "The previous SDD's value, carried. This is not a new acceptance.", 'Nothing selected.',
  'Rejected in this session by {name}. {save} lists it as open.', '{save} lists it as open.', 'None asserted', 'None', 'names or identifies it', 'states a fact about it', 'says what should be done with it',
  'The record itself', 'Not said', '{label} ({class})', '{from} ({fromClass}) — {relation} → {to} ({toClass})', '(recommended, not selected)', '{class}, recommended', 'no class selected', "{name}'s class:",
  '{class}, selected in this session from Reply {h}.', '{class}, carried from the previous SDD.', '{class}, recommended in Reply {h}, not selected.', 'No class is selected.', 'The previous SDD has {class}.',
  'Details: keys, terms and provenance', 'Decide this {kind} only', 'Selects for saving the classification and referent recommended in Reply {h}, as your acceptance.',
  'Selects for saving the classification, the thing and the role recommended in Reply {h}, as your acceptance.', 'Selects for saving the relation recommended in Reply {h}, {relation}, as your acceptance.',
  'It takes the place of the carried value.', 'Choose it only if no relation holds.', 'Nothing is written until {save}, which then also records the thing it describes.', 'Nothing is written until {save}.',
  'Selects nothing for this {kind}: {save} lists it as open.', 'It does not record the carried value.', 'Attributes about the thing it describes must then be decided as well.',
  "Undoes your decision in this session: the previous SDD's value, with its acceptance, is selected again.", 'Undoes your decision in this session: the {kind} is undecided again.',
  'Stops reconsidering: the carried value, with its acceptance, stays selected, and what {save} records does not change.',
  'Opens this {kind} for a new decision. Next: build a replacement prompt, then check the reply. Until you decide, the carried value stays selected.',
  'The carried references and containments that connect it are reconsidered with it.', "This {kind}'s controls are {where}.", 'Recommended in Reply {h}: {value}', 'Selected: {value}',
  'Carried from the previous SDD: the acceptance by {name}, {at}. This is not a new acceptance.', 'Type mapping: {state}.', 'Containment: {state}.',
  "Preview: worked out with Save's own validation after your last change. Nothing is written, no decision is recorded, and no name or time changes. {save} validates again.",
  'Save blocked by this {kind}.', 'Save is also blocked by this {kind}, by the same cause as {key}.',
  '"{relation}" relates {domain} to {range}. {type}\'s selected class, {class}, is not {required}, so "{from} — {relation} → {to}" cannot be saved.', 'What to review, in this order:',
  "1. First, review {type}'s classification: it is {class}, {source}.", "If {class} is not what you meant, Clear decision on {type}'s type mapping: it goes back to the previous SDD's {previous}, and this relation is checked against that.",
  "If {class} is not what you meant, decide {type}'s type mapping again.", "2. If {type}'s class stays {class}, this {kind} must be decided again, because \"{relation}\" cannot hold:",
  'Reject it: nothing is recorded for it, and {save} lists it as open for a later decision.',
  "Or Accept Reply {h}'s No relation, but only if you judge that no relation holds between {from} and the {to} that lists it. That is a statement of meaning, not a way to pass the check.",
  "Or Accept Reply {h}'s \"{recommended}\", but only if \"{from} — {recommended} → {to}\" is what you mean. That is a statement of meaning, not a way to pass the check.",
  'Reconsider it to decide it again. Next: build a replacement prompt, then check the reply.', 'It needs a new reply first: build a replacement prompt, then check the reply.', 'Also blocked by the same cause:',
  "{child}'s relationship to {container}", "{owner}'s {name}", 'Deciding only this {kind} does not unblock them.', "Save blocked by this card's {kind}.",
  "Save blocked: {key} cannot be saved with this type's selected class, {class}.", "Save blocked: this card's {kind} is blocked by the same cause as {key}.",
  'Save is blocked elsewhere; nothing is saved until that is decided.', 'If saved now, the {kind} is recorded as you selected it.', 'If saved now, the {kind} is recorded as carried from the previous SDD.',
  'If saved now, the {kind} is listed as open.', 'No preview yet: {save} is not available.', 'Go to {key}', 'Go to the merge', 'Go to the split', 'Go to the previous SDD',
  // Task S: CV-O3 "The save outcome on a card" (i): "`Save blocked by this card's {kind}.`, then, for E-ACC-RANGE on its
  // containment, the cause sentence above, and otherwise the refusal's message (quoted)"; UI-CONTRACT puts both in
  // `outcome-text` ("CV-O3's text"), so they may share one text node.
  "Save blocked by this card's {kind}. {message}",
  // RV-O1 as of e855ff7 (UAT1-Q5 option A): a preview's forms of the page's two refusals whose save texts hold "Nothing was saved"
  'A {act} act was made with no name ({target}), and an SDD records who made each decision. Clear it and make it again with your name.',
  'This save would not record your decisions as made, on {key}.',
  // Task AN (Q-M8-13 A, 2026-12-20; CV-O2 The value comparison, CV-O3 "In the save preview"; UI-CONTRACT): a reopened item's
  // cell source and its outcome
  'The carried value is not saved after the merge: {save} lists it as open.', 'The carried value is not saved after the split: {save} lists it as open.', 'If saved now, this {kind} is listed as open.',
  // Task AO (second settlement S4, option B; CV-O2 Controls and effect lines, RV-O1): the reopened forms of the Reconsider,
  // Keep as carried and Clear decision lines, for the merge and the split
  ...['merge', 'split'].flatMap((h) => { const u = h === 'merge' ? 'the merge is undone' : 'the split is cleared';
    return [`Marks this {kind} for a new decision. Nothing changes while the ${h} stands: {save} lists this {kind} as open. If ${u} before you decide, the carried value is what will be saved unless you decide again, and the next Build prompt includes it.`,
      `Stops reconsidering. Nothing changes while the ${h} stands: {save} lists this {kind} as open, and the next Build prompt includes it. If ${u} before you decide, the carried value, with its acceptance, is saved again.`,
      `Undoes your decision in this session. While the ${h} stands, the carried value is not saved: {save} lists this {kind} as open.`]; })];
const UAT1_RE = (() => {
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Task S: a class or relation in a relation line may carry RV-O1's `{class}, recommended` and ` (recommended, not
  // selected)`, or be `no class selected` (RV-O1, 2026-12-18; W-PRO1-Δ32 (4)'s line), with the class itself quoted.
  // On the registrar's direction of 2026-12-18 (5: "Do not broadly permit arbitrary page text"): a class or
  // relation label is quoted (CV-O2: "Every name, label, key, CURIE and time shown is a quoted element (RV-O3)"); the
  // unquoted forms are RV-O1's own `No relation` and `anything` only.
  const Q = '\\{q\\}', H = '(?:\\{q\\}|[0-9a-f]{8})', CL = "(?:(?:\\{q\\}|No relation|anything)(?:, recommended)?(?: \\(recommended, not selected\\))?|no class selected)", V = `(?:${CL}(?: — ${CL}| → ${CL}| \\(${CL}\\))*)`;
  const SAVE = '(?:Save SDD to project|Save SDD|\\{q\\})', KIND = '(?:type mapping|containment|reference|attribute mapping|attribute|mapping)';
  const STATE = `(?:undecided|selected in this session from Reply ${H} by ${Q}|rejected in this session by ${Q}|carried from the previous SDD, reconsidered|carried from the previous SDD)`;
  const WHERE = `(?:in Reply ${H}|under Carried from the previous SDD|among the items no checked reply covers)`, SOURCE = `(?:selected in this session from Reply ${H}|carried from the previous SDD)`;
  const PH = { h: H, save: SAVE, kind: KIND, state: STATE, where: WHERE, source: SOURCE, act: '(?:Accept all|Accept|Reject thing|Reject|Confirm assessed|Merge|Split)', target: Q, value: V, n: '\\d+' };
  for (const k of ['name', 'container', 'thing', 'target', 'type', 'from', 'to', 'child', 'owner', 'key', 'at', 'label', 'message']) PH[k] = Q;
  for (const k of ['class', 'fromClass', 'toClass', 'previous', 'domain', 'range', 'required', 'relation', 'recommended']) PH[k] = CL;
  const one = (t) => esc(t).replace(/\\\{(\w+)\\\}/g, (m, k) => PH[k] || m);
  const alt = UAT1_TEMPLATES.map(one).join('|');
  return new RegExp(`^(?:${alt})(?: ?(?:${alt}))*$`);
})();
FIXED_RE.push(UAT1_RE);
// Task S, brought to S-Q1 (prop-008 546bab6; CV-O2 "Details", RV-O1, UI-CONTRACT "Details"): the item details' lines are
// exactly RV-O1's nine templates: `Key: {key}` · `Owner: {key}` · `Target: {key}` · `Child: {key}` · `Container: {key}` ·
// `Selector: {selector}` · `{row}: LLM recommends {value} · Previous SDD {value} · Selected for saving {value}` ·
// `Previous SDD {object}.{member}: {value}` · `—`, with `Reply {h} · batch {b} · round {r}`. "In these lines `{value}` is a
// quoted element, the value as the artifact holds it … and `—`, not quoted, for a cell that holds no value": so a value is
// one quoted element ({q}) or `—`; a key or selector is a quoted element (CV-O2: "Every name, label, key, CURIE and time
// shown is a quoted element"). `{object}` is `provenance` or `acceptance` (the members "of its `provenance` and then of its
// `acceptance`"). Direction 5: nothing else is admitted. Until 546bab6 the judge admitted the comparison lines with a value
// `{q} ({q})` and the owner/target lines as quoted pairs (Task S, before S-Q1), and the `Key` line was J-M8-7.
// S-Q1 follow-up (prop-008 f1168fb, CV-O2 Details, UI-CONTRACT Details): "a class or a relation as `{curie} ({label})`,
// where the CURIE and the label are two quoted elements … and ` (` and `)` are not quoted; `sdd:NoRelation` as
// `sdd:NoRelation (No relation)`, the CURIE quoted and `No relation` RV-O1's text, not quoted". So the rows that hold a
// class or relation (Information classification, Describes, Relation; CV-O2's row names) admit `{q} ({q})` besides `{q}`
// (a null, quoted) and `—`; Relation alone admits `{q} (No relation)`; About and Role, a thing, `record`, a role or a
// null, admit `{q}` and `—` only. That the pair is the CURIE and its term-list label, and that `(No relation)` follows
// `sdd:NoRelation` only, is checked on the detail lines themselves (detailPairs, in v3). From e07c93b until f1168fb the
// judge required the pair as one quoted element.
{
  const V = '(?:—|\\{q\\})', VC = '(?:—|\\{q\\}|\\{q\\} \\(\\{q\\}\\))', VR = '(?:—|\\{q\\}|\\{q\\} \\(\\{q\\}\\)|\\{q\\} \\(No relation\\))';
  FIXED_RE.push(
    /^(?:Key|Owner|Target|Child|Container|Selector): \{q\}$/,
    new RegExp(`^(?:Information classification|Describes): LLM recommends ${VC} · Previous SDD ${VC} · Selected for saving ${VC}$`),
    new RegExp(`^Relation: LLM recommends ${VR} · Previous SDD ${VR} · Selected for saving ${VR}$`),
    new RegExp(`^(?:About|Role): LLM recommends ${V} · Previous SDD ${V} · Selected for saving ${V}$`),
    new RegExp(`^Previous SDD (?:provenance|acceptance)\\.[A-Za-z][A-Za-z0-9]*: \\{q\\}$`),
    /^—$/,
    /^Reply (?:\{q\}|[0-9a-f]{8}) · batch \{q\} · round \{q\}$/, // RV-O1's provenance template, its values quoted
  );
}
// Task Z (SDD-operator CV-O2 "The planned structure", CV-O3 "A merge not ready to save", RV-O1 as revised 2026-12-19;
// UI-CONTRACT "UAT-3, merge clarity"): the texts UAT-3 adds and the two it replaces (kept-for-acts, thing-acts-note), each
// exactly the spec's; a name, label, class label, key or hash quoted ({q}; `{h}` quoted or its 8 hex digits), a list of
// field names CV-O2's `{a}, {b} and {c}` of names `{name}` or `{type}'s {name}`. Nothing else is admitted (direction 5 of
// 2026-12-18). Written by the judge (Claude, an agent) for Task Z, at the direction of Aaron Damiano, registrar and
// product owner, relayed by the SDD orchestrator.
for (const m of ['Planned structure: the decisions below do not yet support saving it.', 'Each line shows which thing a source field describes. It adds no ontology relation.',
  'One planned thing:', 'No field about this thing is shown in this section.', 'carried from the previous SDD', 'carried from the previous SDD, reconsidered',
  'Merge planned: these two proposed things will be one thing.', 'Undo merge',
  'Undoes the merge: the two things and their fields are shown apart again. Your Accept and Reject decisions on the fields do not change.',
  "Details: the save check's diagnostic", 'Merge only if both are the same thing. Sharing a class alone does not make two things the same thing.',
  'Merging accepts no mapping. You still decide each field on its own.', 'No field is shown with it.',
  // Task AA: `merged-thing`'s line (UI-CONTRACT "The merge note's text"): the id or key, quoted, then the class as `{curie} ({label})`
  '{q} {q} ({q})',
  "The acts on this thing are on its block, above this card; they are not acts on this card's mappings.",
  "This reply's items are now shown under a later reply. This section stays because an act below was made on its things; Undo merge or Clear decision removes that act."]) FIXED.add(m);
const Z_TPL = (() => {
  const Q = '\\{q\\}', H = '(?:\\{q\\}|[0-9a-f]{8})', N = `${Q}(?:'s ${Q})?`, F = `${N}(?:(?:, ${N})* and ${N})?`, FS = `${N}(?:, ${N})* and ${N}`, D = `${Q} \\(${Q}\\)`;
  const SAVE = '(?:Save SDD to project|Save SDD|\\{q\\})';
  const NR = `This merge is not ready to save\\. Review the (?:${FS} mappings|${N} mapping), or undo the merge\\.`;
  const DIAG = `(?:${Q} \\(${Q}; its row is on the merge\\.\\)|${Q}: ${Q} \\(${Q}; its row is on the thing\\.\\))`;
  return [
    new RegExp(`^Structure selected for saving: nothing is written until ${SAVE}\\.$`),
    new RegExp(`^(?:selected for saving by|rejected by) ${Q}$`),
    new RegExp(`^${Q}'s ${Q}$`),
    new RegExp(`^Merge planned: ${FS} will describe the same (?:${Q}|thing)\\.$`),
    new RegExp(`^${NR}$`),
    new RegExp(`^Nothing was saved\\. ${NR}(?: Go to the merge)?(?: Details: the save check's diagnostic(?: ${DIAG})?)?$`),
    new RegExp(`^${DIAG}$`),
    new RegExp(`^Merge ${D} with$`), new RegExp(`^Fields: ${F}$`), new RegExp(`^In Reply ${H}$`),
    new RegExp(`^Merging says that ${D} and ${D} are the same thing\\.(?: ${FS} will then describe one thing\\.)?$`),
    new RegExp(`^(?:This thing|Choice \\d+): ${Q}(?: of Reply ${H})?$`),
  ];
})();
FIXED_RE.push(...Z_TPL);
// Task AN (the registrar's decision round of 2026-12-20; CV-O2, CV-O3, RV-O1, UI-CONTRACT): a reopened item's decision text
// (`{name}`, the label and the class each quoted), its field node's status, and Undo merge's blocked text (names quoted, as
// CV-O2's lists of field names), each exactly the spec's
{
  const Q = '\\{q\\}', N = `${Q}(?:'s ${Q})?`, F = `${N}(?:(?:, ${N})* and ${N})?`, SAVE = '(?:Save SDD to project|Save SDD|\\{q\\})';
  FIXED_RE.push(new RegExp(`^Open after the merge: the previous SDD's acceptance by ${Q} is about ${Q} \\(${Q}\\), which the merge puts into ${Q} \\(${Q}\\)\\. A carried mapping is saved only as it was, so ${SAVE} lists this item as open\\. It is included in the next Build prompt: decide it on a reply that covers it, or undo the merge to keep the carried acceptance\\.$`),
    new RegExp(`^Open after the split: the previous SDD's acceptance by ${Q} is about ${Q} \\(${Q}\\), and the split moves this field to a new thing\\. A carried mapping is saved only as it was, so ${SAVE} lists this item as open\\. It is included in the next Build prompt: decide it on a reply that covers it, or clear the split to keep the carried acceptance\\.$`),
    new RegExp(`^This merge cannot be undone while the split that moved ${F} stands\\. Clear decision on that split first, then Undo merge\\.(?: Go to the split)?$`));
  for (const m of ['open after the merge', 'open after the split']) FIXED.add(m);
}
// ----- Task Z: V-O1's UAT-3 clauses, pure (SDD-operator V-O1 as revised 2026-12-19, "The structure" and "The merge
// explanation"; CV-O2 "The planned structure"; CV-O3 "A merge not ready to save"). The judge's own model of CV-O3's cause,
// written from CV-O3's text: the session supplies R-S39's view of each merge's two things (resolved, a referent, the
// referent of a rejected type) and each attribute item's state, and these functions say what the page must show. Written
// by the judge (Claude, an agent) for Task Z, at the direction of Aaron Damiano, registrar and product owner, relayed by
// the SDD orchestrator. The self-test (review/proposals/prop-008/m8/judge-z/selftest) slices this block, from this marker
// to its end marker. -----
const ZV = {
  CARRIED: 'carried from the previous SDD', RECON: 'carried from the previous SDD, reconsidered', ONE: 'One planned thing:', EMPTY: 'No field about this thing is shown in this section.',
  PLANNED: 'Planned structure: the decisions below do not yet support saving it.', SELECTED: (save) => `Structure selected for saving: nothing is written until ${save}.`,
  LEGEND: 'Each line shows which thing a source field describes. It adds no ontology relation.', NR_PREFIX: 'This merge is not ready to save.', DIAG: "Details: the save check's diagnostic",
};
/** CV-O2's lists: `{a} and {b}`, `{a}, {b} and {c}`, no comma before `and`. */
const zvJoin = (xs) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
/** CV-O3's text for its fields to review. */
const zvNotReady = (fields) => (fields.length === 1 ? `This merge is not ready to save. Review the ${fields[0]} mapping, or undo the merge.` : `This merge is not ready to save. Review the ${zvJoin(fields)} mappings, or undo the merge.`);
/** CV-O2's status of a field node from its item's state: `d` the decision made in this session ({d, by}) or null;
 *  `carried` whether a carried record decides it; `recon` reconsidered (a cleared decision included). */
const zvStatus = ({ d, carried, recon }) => (d ? (d.d === 'accept' ? `selected for saving by ${d.by}` : `rejected by ${d.by}`) : carried ? (recon ? ZV.RECON : ZV.CARRIED) : 'undecided');
/** "Selected for saving": accepted in this session, or carried with no decision in this session. */
const zvSelected = ({ d, carried }) => (d ? d.d === 'accept' : !!carried);
/** Source names of `keys`, `{type}'s {name}` for each name two of `among` share (`names`: key → [name, owner's name]). */
const zvNames = (keys, among, names) => { const nm = (k) => names.get(k)?.[0] ?? k; const n = (k) => among.filter((x) => nm(x) === nm(k)).length;
  return keys.map((k) => (n(k) > 1 ? `${names.get(k)?.[1] ?? '?'}'s ${nm(k)}` : nm(k))); };
/** Task AA (CV-O2 "Order", UAT3-B1, settled (clarification), 2026-12-19): each merge's thing order. `merges` are the
 *  merges made and not undone, in the order made, each { pressed, chosen } (the things the act names). A merge's thing
 *  order is the chosen thing's group, then the pressed thing's, a thing listed once; a thing's group is the thing order
 *  of the latest earlier merge whose order holds it, else the thing alone. */
function zvThingOrders(merges, same) {
  const orders = [];
  merges.forEach((m, i) => { const group = (T) => { for (let j = i - 1; j >= 0; j--) if (orders[j].some((u) => same(u, T))) return orders[j]; return [T]; };
    const out = []; for (const T of [...group(m.chosen), ...group(m.pressed)]) if (!out.some((u) => same(u, T))) out.push(T); orders.push(out); });
  return orders;
}
/** A block's thing order: that of the latest merge whose thing order holds its thing `T`; with none, [T]. */
const zvBlockOrder = (T, orders, same) => { for (let j = orders.length - 1; j >= 0; j--) if (orders[j].some((u) => same(u, T))) return orders[j]; return [T]; };
/** A thing order's field order: for each thing in turn, the attribute items about it (`attrs` in skeleton order, each
 *  { key, about }: the `about` of the proposal currently shown). */
const zvFieldOrder = (order, attrs, same) => order.flatMap((T) => attrs.filter((a) => a.about && same(a.about, T)).map((a) => a.key));
/** CV-O3 (a)–(d) over the session's state `st`:
 *  st.code: the code of the current refusal (the preview's, or the save's), or null;
 *  st.merges: the merges in the order made, each { things: [A, B] (a thing or 'ambiguous'), views: [vA, vB] (R-S39's view
 *   of each: { res, ref, rejType }, or null), order: its thing order (zvThingOrders; Task AA, UAT3-B1) };
 *  st.splitsOrConfirms: how many splits and confirmations stand; st.unmodelled: a merge the session could not model;
 *  st.attrs: every attribute item, in skeleton order: { key, accepted (in this session), about: the thing its currently
 *   shown proposal's `about` names, when that proposal is a reply's (an Accept takes it), else null };
 *  same(u, v): one thing.
 *  Returns { judged, holds, why, m (the index of M), fields (keys, CV-O3's order) }. */
function zvCause(st) {
  if (st.code !== 'E-ACC-THING-ACT') return { judged: true, holds: false, why: 'model-free: the refusal is not E-ACC-THING-ACT', free: true };
  if (st.unmodelled) return { judged: false, why: 'a merge the session did not model' };
  if (st.merges.some((e) => e.things.some((t) => !t || t === 'ambiguous'))) return { judged: false, why: 'a merge whose other thing is ambiguous' };
  for (let i = 0; i < st.merges.length; i++) for (let j = i + 1; j < st.merges.length; j++) if (st.merges[i].things.some((u) => st.merges[j].things.some((v) => st.same(u, v)))) return { judged: false, why: 'a chain of merges (R-S39 merges in order; not modelled)' };
  if (st.merges.some((e) => e.views.some((v) => !v))) return { judged: false, why: "a merge's thing R-S39's view does not know" };
  // R-S39 refuses a merge when a reference is unresolved (first key rule), names a rejected type's referent (F3), or both
  // are referents (third key rule): CV-O3's own list of the causes
  const refused = (e) => e.views.some((v) => !v.res) || e.views.some((v) => v.rejType) || e.views.every((v) => v.ref);
  const m = st.merges.findIndex(refused);
  if (m < 0) return st.splitsOrConfirms ? { judged: true, holds: false, why: '(a): no merge is refused, so the act refused is a split or confirmation' } : { judged: false, why: 'E-ACC-THING-ACT with no act the model refuses' };
  const e = st.merges[m]; const un = e.things.filter((t, k) => !e.views[k].res);
  if (!un.length) return { judged: true, holds: false, m, why: '(b): both references resolve' };
  if (e.views.some((v) => v.rejType)) return { judged: true, holds: false, m, why: "(c): a reference names a rejected type's referent" };
  const per = un.map((T) => st.attrs.filter((a) => !a.accepted && a.about && st.same(a.about, T)).map((a) => a.key));
  if (per.some((ks) => !ks.length)) return { judged: true, holds: false, m, why: '(d): an unresolved thing no Accept on an attribute item would name' };
  // Task AA (UAT3-B1): the fields to review in M's field order (its thing order: the chosen thing's group, then the
  // pressed thing's), no longer the thing whose block shows M first
  const order = e.order || [];
  if (!un.every((T) => order.some((u) => st.same(u, T)))) return { judged: false, m, why: "M's thing order does not hold its unresolved things" };
  const fields = order.flatMap((T) => { const k = un.findIndex((u) => st.same(u, T)); return k < 0 ? [] : per[k]; });
  return { judged: true, holds: true, m, fields, why: '(a)–(d) hold' };
}
/** V-O1 "The structure" on one figure. `want`: { keys (CV-O2's order), status(k), selected(k), names (key → shown name),
 *  merged (the block shows one merge), mergedMany (more than one: not judged), caption (the text it must read) }.
 *  Returns the problems found ([] when none). */
function zvFigure(f, want) {
  const bad = [];
  if (!f.fig) return ['no structure figure in the block'];
  if (!f.first) bad.push('the structure is not the <figure> that is the block\'s first element');
  if (f.legend !== ZV.LEGEND) bad.push(`legend ${JSON.stringify(f.legend)}`);
  if (f.thingTag !== 'BUTTON') bad.push(`the thing node is ${f.thingTag ? `a ${f.thingTag}` : 'absent'}, not a button`);
  const keys = f.fields.map((x) => x.key);
  if (JSON.stringify(keys) !== JSON.stringify(want.keys)) bad.push(`field nodes ${JSON.stringify(keys)}; want ${JSON.stringify(want.keys)} (one per attribute item in the block, CV-O2's order)`);
  for (const x of f.fields) { if (x.tag !== 'BUTTON') bad.push(`the field node ${x.key} is a ${x.tag}, not a button`);
    if (!want.keys.includes(x.key)) continue; const st = want.status(x.key), nm = want.names.get(x.key);
    if (x.status !== st) bad.push(`${x.key}: status ${JSON.stringify(x.status)}; its item's decision reads ${JSON.stringify(st)}`);
    if (x.name !== nm) bad.push(`${x.key}: name ${JSON.stringify(x.name)}; want ${JSON.stringify(nm)}`);
    // Task AA: the aria-label holds the label as written (line breaks, tabs, U+2029); the line is read with its white space
    // collapsed, so the accessible name is compared the same way (as every other text of RV-O1)
    if (f.lines[0] && (x.aria ?? '').replace(/\s+/g, ' ').trim() !== `${nm}: ${st}. Describes ${f.lines[0]}.`) bad.push(`${x.key}: accessible name ${JSON.stringify(x.aria)}`); }
  if (f.links !== f.fields.length) bad.push(`${f.links} structure links for ${f.fields.length} field nodes`);
  if (!want.keys.length && f.empty !== ZV.EMPTY) bad.push(`no field node and the empty text reads ${JSON.stringify(f.empty)}`);
  if (want.keys.length && f.empty !== null) bad.push('the empty text with field nodes');
  // Task AA (UAT3-B1): a block that shows a merge reads `One planned thing:` and one line per thing of its thing order, in
  // that order (`want.lines`: the descriptions, or null when the model cannot word them: then their number, `want.nLines`)
  // Task AB: `nLines` null: the model has no thing order for the block (a chain it cannot place): at least two lines
  const linesOk = (n) => (want.lines ? JSON.stringify(f.lines) === JSON.stringify(want.lines) : n === null ? f.lines.length >= 2 : f.lines.length === n);
  if (!want.mergedMany) { if (want.merged && (f.merged !== ZV.ONE || !linesOk(want.nLines === undefined ? 2 : want.nLines))) bad.push(`a block that shows a merge: ${JSON.stringify([f.merged, f.lines])}; want "One planned thing:" and ${want.lines ? JSON.stringify(want.lines) : want.nLines === null ? 'at least 2 lines' : `${want.nLines ?? 2} lines`} (the block's thing order)`);
    if (!want.merged && (f.merged !== null || !linesOk(1))) bad.push(`a block that shows no merge: ${JSON.stringify([f.merged, f.lines])}; want ${want.lines ? JSON.stringify(want.lines) : 'one line'}`); }
  if (f.caption !== want.caption) bad.push(`caption ${JSON.stringify(f.caption)}; want ${JSON.stringify(want.caption)}`);
  return bad;
}
/** V-O1 "The merge explanation" on an observation. `c` zvCause's result; `notes` each merge note { z: { notReady, rowIn } };
 *  `iM` the index in `notes` of M's note (when c.holds); `nr` the text it must read; `cards` [{ outcome, link }];
 *  `notice` (after a refused press only, else undefined); `rows` the rows of the save check shown; `nrCount` how many
 *  times the page holds the not-ready sentence. Returns the problems found. */
function zvExplain(c, { notes, iM, nr, cards, notice, rows, nrCount }) {
  const bad = [];
  if (c.holds) {
    notes.forEach((n, i) => { if (i === iM) { if (n.z.notReady !== nr) bad.push(`M's note: ${JSON.stringify(n.z.notReady)}; want ${JSON.stringify(nr)}`); if (rows && rows.length === 1 && !n.z.rowIn) bad.push("the save check's row is not inside M's details"); }
      else if (n.z.notReady !== null) bad.push(`another merge's note reads ${JSON.stringify(n.z.notReady)}`); });
    for (const k of cards) if (k.outcome !== nr || k.link !== 'Go to the merge') bad.push(`a card's answer 5: ${JSON.stringify([k.outcome, k.link])}; want ${JSON.stringify([nr, 'Go to the merge'])}`);
    if (notice !== undefined) { const N = notice; if (!N || N.text !== `Nothing was saved. ${nr}` || N.link !== 'Go to the merge' || !N.details || N.details.tag !== 'DETAILS' || N.details.summary !== ZV.DIAG || !N.details.diag) bad.push(`the notice ${JSON.stringify(N)}; want "Nothing was saved. ${nr}", Go to the merge and its diagnostic details`); }
    const want = 1 + cards.length + (notice ? 1 : 0); if (nrCount < want) bad.push(`the not-ready sentence is on the page ${nrCount} time(s); want at least ${want}`);
  } else {
    notes.forEach((n) => { if (n.z.notReady !== null) bad.push(`a merge note reads ${JSON.stringify(n.z.notReady)} (${c.why})`); });
    for (const k of cards) if ((k.outcome || '').includes(ZV.NR_PREFIX)) bad.push(`a card's answer 5 reads ${JSON.stringify(k.outcome)} (${c.why})`);
    if (notice && ((notice.text || '').includes(ZV.NR_PREFIX) || notice.details)) bad.push(`the notice ${JSON.stringify(notice)} (${c.why}): another refusal keeps its own text, with no diagnostic details`);
    if (nrCount) bad.push(`the not-ready sentence is on the page ${nrCount} time(s) (${c.why})`);
  }
  return bad;
}
// ----- end of Task Z V-O1 clauses -----
const fixedOk = (tpl, staticTexts) => FIXED.has(tpl) || staticTexts.has(tpl) || FIXED_RE.some((re) => re.test(tpl));

// ---------- the page, observed ----------
async function observe(page) {
  return page.evaluate(() => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
    const vis = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
    const tpl = (el) => { const c = el.cloneNode(true); for (const x of c.querySelectorAll('[data-testid="problem-row"], [data-testid="preview-note"]')) x.remove(); /* Task R: the preview note is judged as its own element (§13 preamble, clarified 2026-12-18) */ for (const q of c.querySelectorAll('[data-quoted]')) q.replaceWith('{q}'); for (const x of c.querySelectorAll('select, textarea, input, script, style')) x.remove(); return norm(el.hasAttribute('data-quoted') ? '{q}' : c.textContent); };
    const blockRef = (b) => (b ? (b.hasAttribute('data-split-from') ? `split:${b.dataset.report ?? ''}|${b.getAttribute('data-split-from')}|${b.dataset.thing ?? ''}` : b.hasAttribute('data-known') ? `known:${b.dataset.thing}` : `${b.dataset.report}|${b.dataset.thing}`) : null);
    const own = (b, sel) => [...b.querySelectorAll(sel)].filter((e) => e.closest('[data-testid="thing"]') === b);
    const items = [...document.querySelectorAll('[data-testid="item"]')].filter(vis).map((it, idx) => {
      const sel = it.querySelector('select[aria-label="Relation"]'); const ne = it.querySelector('input[aria-label="Null-equivalents"]');
      const btn = (n) => [...it.querySelectorAll('button')].some((b) => norm(b.textContent) === n && !b.disabled && vis(b));
      return { idx, key: it.dataset.key, dec: norm(it.querySelector('[data-testid="decision"]')?.textContent), block: blockRef(it.closest('[data-testid="thing"]')), sec: it.closest('[data-testid="reply"]')?.dataset.report ?? null, section: it.closest('[data-testid="about-record"]') ? 'record' : it.closest('[data-testid="not-said"]') ? 'not-said' : null,
        acts: { accept: btn('Accept'), reject: btn('Reject'), clear: btn('Clear decision'), reconsider: btn('Reconsider'), keep: btn('Keep as carried') },
        chooser: sel ? { value: sel.value, options: [...sel.options].map((o) => o.value), groups: [...sel.querySelectorAll('optgroup')].map((g) => `${g.label}:${g.children.length}`) /* Task AN (Q-M8-4) */ } : null, ne: ne ? ne.value : null, cleared: !!it.querySelector('[data-testid="relation-cleared"]'),
        rows: [...it.querySelectorAll('[data-testid="problem-row"]')].map((r) => norm(r.textContent)),
        // Task AN (Q-M8-13 A; UI-CONTRACT "A reopened carried item", "Its outcome in the save preview"): data-reopened, and the
        // item's outcome outside its details (its head, and whether the preview note follows it)
        reopened: it.getAttribute('data-reopened'),
        // Task AO (second settlement S4, S5; UI-CONTRACT "Controls and effect lines"): the item's own effect lines, by data-for
        effects: Object.fromEntries([...it.querySelectorAll('[data-testid="effect"][data-for]')].filter((e) => e.closest('[data-testid="item"]') === it).map((e) => [e.dataset.for, norm(e.textContent)])),
        outcome: (() => { const oc = [...it.querySelectorAll('[data-testid="item-outcome"]')].find((x) => !x.closest('[data-testid="item-details"]')); if (!oc) return null; const h = oc.querySelector('[data-testid="outcome-head"]'), n = oc.querySelector('[data-testid="preview-note"]');
          return { head: h ? norm(h.textContent) : null, noteAfter: !!(h && n && (h.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)) }; })() };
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
      allButtons: own(b, 'button').filter((x) => vis(x) && !x.closest('[data-testid="item"]')).map((x) => norm(x.textContent)),
      // Task J (UI-CONTRACT, the registrar's review of c9204a6): a split or a confirmation shown in another reply
      splitElsewhere: b.hasAttribute('data-split-elsewhere'), splitElsewhereNote: own(b, '[data-testid="split-elsewhere-note"]').filter(vis).map((e) => norm(e.textContent)), goToSplit: own(b, '[data-testid="go-to-split"]').filter(vis).map((e) => norm(e.textContent)),
      confirmedElsewhereNote: own(b, '[data-testid="confirmed-elsewhere-note"]').filter(vis).map((e) => norm(e.textContent)), goToConfirmation: own(b, '[data-testid="go-to-confirmation"]').filter(vis).map((e) => norm(e.textContent)),
      iceNote: own(b, '[data-testid="thing-ice-note"]').filter(vis).length, iceText: own(b, '*').some((e) => vis(e) && [...e.childNodes].some((x) => x.nodeType === 3 && norm(x.nodeValue) === 'Information content: assess its evidence and rationale, then confirm.')), confirmations: own(b, '[data-testid="confirmation"]').filter(vis).length })).filter((b) => b.vis);
    const UNDO_ACT = document.querySelector('[data-testid="merge-note"] [data-testid="merge-note-text"]') ? 'Undo merge' : 'Clear decision';
    const mergeNotes = [...document.querySelectorAll('[data-testid="merge-note"]')].filter(vis).map((e) => { /* Task Z (§13 reading (2); UI-CONTRACT UAT-3): the note's text is in merge-note-text, inside merge-details; a page without it is read as before */ const c = (e.querySelector('[data-testid="merge-note-text"]') || e).cloneNode(true); for (const x of c.querySelectorAll('[data-testid="problem-row"], [data-testid="preview-note"]')) x.remove(); /* Task R: and the preview note (§13 preamble, clarified 2026-12-18) */ /* a refusal row placed on the merge (CV-O3) is not the note */ const tb = e.closest('[data-testid="thing"]'); return { text: norm(c.textContent.replace(/Clear decision\s*$/, '')), quoted: [...c.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)), sec: e.closest('[data-testid="reply"]')?.dataset.report ?? null,
      /* Task J: the block that shows the note (CV-O2 "The block that shows the merge"), and its Clear decision */ blk: tb ? { id: tb.dataset.thing ?? null, known: tb.hasAttribute('data-known'), report: tb.dataset.report ?? null, splitFrom: tb.getAttribute('data-split-from') } : null, clear: [...e.querySelectorAll('button')].some((x) => norm(x.textContent) === UNDO_ACT && vis(x)) /* Task Z (§13 reading (3)): Undo merge is the merge's Clear decision */,
      /* Task Z (UI-CONTRACT UAT-3): the merge status, the not-ready text, whether the save check's row is in the merge's details, and the structure's field keys on its block */
      z: { status: norm(e.querySelector('[data-testid="merge-status"]')?.textContent) || null, notReady: e.querySelector('[data-testid="merge-not-ready"]') ? norm(e.querySelector('[data-testid="merge-not-ready"]').textContent) : null,
        rowIn: !!e.querySelector('[data-testid="merge-details"] [data-testid="problem-row"][data-save-check]'), figKeys: tb ? [...tb.querySelectorAll('[data-testid="structure-field"]')].filter((x) => x.closest('[data-testid="thing"]') === tb).map((x) => x.dataset.key) : [] },
      /* Task AN (P-Q1; UI-CONTRACT "Undo merge while a split depends on it"): Undo merge's disabled attribute, and the blocked text (its link apart), its quoted names, its link, and whether the button's description names it */
      undoOff: [...e.querySelectorAll('button')].some((x) => norm(x.textContent) === 'Undo merge' && x.hasAttribute('disabled')),
      blocked: (() => { const bl = e.querySelector('[data-testid="undo-merge-blocked"]'); if (!bl) return null; const c2 = bl.cloneNode(true); for (const x of c2.querySelectorAll('[data-testid="undo-merge-blocked-link"]')) x.remove(); const btn = [...e.querySelectorAll('button')].find((x) => norm(x.textContent) === 'Undo merge');
        const ln = e.querySelector('[data-testid="undo-merge-blocked-link"]'); const eff = e.querySelector('[data-testid="effect"][data-for="undo-merge"]');
        return { text: norm(c2.textContent), quoted: [...c2.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)), link: ln ? norm(ln.textContent) : null, described: !!(btn && bl.id && (btn.getAttribute('aria-describedby') || '').split(/\s+/).includes(bl.id)), afterEffect: !!(eff && (eff.compareDocumentPosition(bl) & Node.DOCUMENT_POSITION_FOLLOWING)) }; })() }; });
    // Task Z (UI-CONTRACT "UAT-3, merge clarity"): each shown block's structure, the refused-save notice's parts, and how
    // many times the not-ready text is on the page
    const zobs = (() => {
      const T = (e) => (e ? norm(e.textContent) : null); const allB = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')];
      const figs = allB.filter(vis).map((b) => { const f = [...b.querySelectorAll('[data-testid="structure"]')].find((x) => x.closest('[data-testid="thing"]') === b) || null; const q = (sel) => (f ? f.querySelector(sel) : null); const tn = q('[data-testid="structure-thing"]');
        return { j: allB.indexOf(b), ref: blockRef(b), fig: !!f, first: !!f && b.firstElementChild === f && f.tagName === 'FIGURE', caption: T(q('[data-testid="structure-caption"]')), legend: T(q('[data-testid="structure-legend"]')),
          thingTag: tn ? tn.tagName : null, merged: T(q('[data-testid="structure-merged"]')), lines: f ? [...f.querySelectorAll('[data-testid="structure-thing-line"]')].map(T) : [], empty: T(q('[data-testid="structure-empty"]')),
          fields: f ? [...f.querySelectorAll('[data-testid="structure-field"]')].map((x) => ({ key: x.dataset.key ?? null, tag: x.tagName, name: T(x.querySelector('[data-testid="structure-field-name"]')), status: T(x.querySelector('[data-testid="structure-field-status"]')), aria: x.getAttribute('aria-label') })) : [],
          links: f ? f.querySelectorAll('[data-testid="structure-link"]').length : 0 }; });
      const sr = [...document.querySelectorAll('[data-testid="save-refusal"]')].filter(vis)[0] || null;
      const notice = sr ? (() => { const c = sr.cloneNode(true); for (const x of c.querySelectorAll('[data-testid="save-refusal-link"], [data-testid="save-refusal-details"]')) x.remove(); const d = sr.querySelector('[data-testid="save-refusal-details"]');
        return { text: T(c), link: T(sr.querySelector('[data-testid="save-refusal-link"]')), details: d ? { tag: d.tagName, summary: T(d.querySelector(':scope > summary')), diag: T(d.querySelector('[data-testid="save-refusal-diagnostic"]')) } : null }; })() : null;
      return { figs, notice, nrCount: (document.body.textContent.match(/This merge is not ready to save\./g) || []).length };
    })();
    // Task J: each reply section shown, whether it says the kept-for-acts text, and how many items are shown with it
    const sections = [...document.querySelectorAll('[data-testid="reply"]')].filter(vis).map((e) => ({ h: e.dataset.report || '', kept: [...e.querySelectorAll('[data-testid="kept-for-acts"]')].some(vis), items: [...e.querySelectorAll('[data-testid="item"]')].filter(vis).length }));
    // Task F (Q-D3, option A; CV-O2, RV-O1; UI-CONTRACT 2026-12-14): the name-required texts, and every decide control
    // (disabled ones included) with what describes it; the controls that stay allowed unnamed, likewise
    const described = (x) => (x.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)).filter(Boolean);
    const nrOf = (x) => described(x).filter((d) => d.matches('[data-testid="name-required"]')).map((d) => norm(d.textContent));
    const GATED = ['Accept', 'Reject', 'Confirm assessed', 'Merge with…', 'Split…', 'Reject thing']; const ALLOWED = ['Reconsider', 'Keep as carried', 'Clear decision', 'Undo merge']; /* Task Z: CV-O2, Undo merge is allowed with Your name empty (W-PRO8-Δ28 (b)) */
    const ctlAll = [...document.querySelectorAll('button')].filter((x) => vis(x) && !x.closest('[role="dialog"]'));
    const gate = { required: [...document.querySelectorAll('[data-testid="name-required"]')].filter(vis).map((e) => { const rp = e.closest('[data-testid="reply"]'); const prev = e.previousElementSibling; return { text: norm(e.textContent), reply: rp ? (rp.dataset.report || '') : null, afterHeading: !!(rp && prev && prev.matches('[data-testid="reply-heading"]')) }; }),
      replies: [...document.querySelectorAll('[data-testid="reply"]')].filter(vis).map((e) => e.dataset.report || ''),
      gated: ctlAll.map((x, gi) => ({ x, gi, t: norm(x.textContent) })).filter(({ t }) => GATED.includes(t) || /^Accept all \d+ validated$/.test(t)).map(({ x, gi, t }) => ({ gi, t, disabled: x.disabled, nr: nrOf(x), where: x.closest('[data-testid="item"]')?.dataset.key ?? x.closest('[data-testid="thing"]')?.dataset.thing ?? null })),
      allowed: [...ctlAll.filter((x) => ALLOWED.includes(norm(x.textContent))), ...[...document.querySelectorAll('select[aria-label="Relation"], input[aria-label="Null-equivalents"]')].filter(vis)].map((x) => ({ t: x.tagName === 'BUTTON' ? norm(x.textContent) : x.getAttribute('aria-label'), disabled: x.disabled, nr: nrOf(x) })) };
    // Task R (UI-CONTRACT "UAT-1, the mapping card"): the rows of the save check, each card's answer 5, the views, each
    // key's items and values, and each item outcome's recovery options with the item's controls. Read with textContent,
    // so that a row inside closed details counts (SDD-operator §13 preamble, 2026-12-18).
    const uat = (() => {
      const T = (e) => (e ? norm(e.textContent) : null);
      const secOf = (e) => e.closest('[data-testid="reply"]')?.dataset.report ?? (e.closest('[data-testid="carried"]') ? 'carried' : 'other');
      const valuesOf = (root) => { const t = root.querySelector('table[data-testid="values"]'); if (!t) return null;
        return [...t.querySelectorAll('[data-testid="value-row"]')].map((tr) => [tr.dataset.row ?? null, ...[...tr.querySelectorAll('td[data-column]')].map((td) => [td.dataset.column, T(td.querySelector('[data-testid="value"]')), T(td.querySelector('[data-testid="value-source"]'))])]); };
      const itemEls = [...document.querySelectorAll('[data-testid="item"]')].filter(vis);
      const itemCount = {}, itemSec = {}, itemValues = {};
      for (const it of itemEls) { const k = it.dataset.key; itemCount[k] = (itemCount[k] || 0) + 1; itemSec[k] = secOf(it); itemValues[k] = valuesOf(it); }
      const saveRows = [...document.querySelectorAll('[data-testid="problem-row"][data-save-check]')].map((r) => ({ text: T(r), item: r.closest('[data-testid="item"]')?.dataset.key ?? null, inDetails: !!r.closest('[data-testid="item-details"]'),
        /* Task S, S-Q2 and S-Q3 (546bab6; RV-O4, CV-O3, UI-CONTRACT "A row of the save check"): for a row with a thing key, every
           block that stands for the thing (its own blocks, its split blocks, a block whose merge note names it), in page order,
           with the acts held there (a merge note, a split block or a confirmation with its Clear decision) and whether it is a
           pointer block (data-split-elsewhere, data-merged-into); and the item outcomes on the page */
        thingRow: (() => { const m = /^(E-ACC-UNCONFIRMED|E-ACC-THING-ACT) · (.+?) · /.exec(T(r) || ''); if (!m || m[2] === '—') return null; const K = m[2];
          const all = [...document.querySelectorAll('[data-testid="thing"]')]; const clear = (e) => !!e && [...e.querySelectorAll('button')].some((x) => norm(x.textContent) === 'Clear decision');
          const own = (b, sel) => [...b.querySelectorAll(sel)].filter((x) => x.closest('[data-testid="thing"]') === b);
          const at = r.closest('[data-testid="thing"]');
          /* a type's referent (SDD R-S39 keys it by the type's key): the block that holds the item K, and the split blocks
             of that block's thing in the same section (a reply's thing ids are its own) */
          const ref = all.filter((b) => own(b, '[data-testid="item"]').some((it) => it.dataset.key === K));
          const refSplit = (b) => ref.some((x) => b !== x && secOf(b) === secOf(x) && x.dataset.thing != null && b.getAttribute('data-split-from') === x.dataset.thing);
          const cand = all.filter((b) => b.dataset.thing === K || b.getAttribute('data-split-from') === K || ref.includes(b) || refSplit(b) || own(b, '[data-testid="merge-note"]').some((n) => [...(n.querySelector('[data-testid="merge-note-text"]') || n).querySelectorAll('[data-quoted]')].some((q) => norm(q.textContent) === K)));
          return { code: m[1], key: K, onItem: !!r.closest('[data-testid="item"]'), at: at ? cand.indexOf(at) : -2, rowBlk: at ? { sec: at.closest('[data-testid="reply"]')?.dataset.report ?? null, id: at.dataset.thing ?? null, splitFrom: at.getAttribute('data-split-from'), known: at.hasAttribute('data-known') } : null, byItem: ref.length > 0 && !all.some((b) => b.dataset.thing === K), itemOutcomes: document.querySelectorAll('[data-testid="item-outcome"]').length,
            blocks: cand.map((b) => ({ id: b.dataset.thing ?? null, sec: secOf(b), merge: own(b, '[data-testid="merge-note"]').some((n) => [...n.querySelectorAll('button')].some((x) => ['Undo merge', 'Clear decision'].includes(norm(x.textContent)))) /* Task Z: Undo merge */, split: (b.getAttribute('data-split-from') === K || refSplit(b)) && !b.hasAttribute('data-split-elsewhere') && clear(b),
              conf: (b.dataset.thing === K || ref.includes(b)) && own(b, '[data-testid="confirmation"]').some(clear), pointer: b.hasAttribute('data-split-elsewhere') || b.hasAttribute('data-merged-into') })) }; })(),
        /* Task S: its place, for the record (diagnostic only) */ place: (() => { const m = r.closest('[data-testid="merge-note"]'), b = r.closest('[data-testid="thing"]'); return `${secOf(r)}|${m ? 'merge-note|' : ''}${b ? `thing:${b.dataset.thing ?? ''}${b.hasAttribute('data-known') ? ':known' : ''}${b.hasAttribute('data-split-from') ? ':split' : ''}` : r.closest('[data-testid="item"]') ? 'item' : (r.parentElement?.dataset.testid || r.parentElement?.tagName || '')}`; })() }));
      const cards = [...document.querySelectorAll('[data-testid="type-card"]')].filter(vis).map((c) => { const a = [...c.querySelectorAll('[data-testid="answer"][data-answer="outcome"]')].find((x) => x.closest('[data-testid="type-card"]') === c);
        return { key: c.dataset.key, sec: secOf(c), outcome: a ? norm([...a.querySelectorAll('[data-testid="outcome-text"]')].map((x) => { const y = x.cloneNode(true); y.querySelectorAll('[data-testid="outcome-link"]').forEach((z) => z.remove()); return y.textContent; }).join(' ')) : null, message: a ? norm(a.querySelector('[data-testid="outcome-message"]')?.textContent) || null : null, link: a ? norm(a.querySelector('[data-testid="outcome-link"]')?.textContent) || null : null }; });
      const views = [...document.querySelectorAll('[data-testid="mapping-view"]')].filter(vis).map((v) => ({ key: v.dataset.key, sec: secOf(v), go: T(v.querySelector('[data-testid="go-to-controls"]')),
        buttons: v.querySelectorAll('button').length, decision: !!v.querySelector('[data-testid="decision"]'), details: !!v.querySelector('[data-testid="item-details"]'), rows: v.querySelectorAll('[data-testid="problem-row"]').length,
        isItem: v.matches('[data-testid="item"]') || !!v.closest('[data-testid="item"]'), endTypes: v.querySelectorAll('[data-testid="end-type"]').length, values: valuesOf(v) }));
      const recovery = itemEls.filter((it) => it.querySelector('[data-testid="item-outcome"] [data-testid="recovery-option"]')).map((it) => { const has = (n) => [...it.querySelectorAll('[data-testid="controls"] button')].some((b) => norm(b.textContent) === n);
        return { key: it.dataset.key, options: [...it.querySelectorAll('[data-testid="item-outcome"] [data-testid="recovery-option"]')].map((e) => e.dataset.option ?? null), has: { reject: has('Reject'), accept: has('Accept'), reconsider: has('Reconsider') },
          reconsidered: /^Reconsidering\./.test(norm(it.querySelector('[data-testid="decision"]')?.textContent)) }; });
      const typeItemsOut = itemEls.filter((it) => /^ot:/.test(it.dataset.key || '') && !it.closest('[data-testid="type-card"]')).map((it) => `${it.dataset.key}@${secOf(it)}`); // Task S, diagnostic
      // Task S (UI-CONTRACT "Reserved for a refused save", ruled 2026-12-18, UAT1-Q5 option A): "no item-outcome, card answer,
      // preview-note or data-save-check row holds them"
      const reserved = [...document.querySelectorAll('[data-testid="item-outcome"], [data-testid="answer"][data-answer="outcome"], [data-testid="preview-note"], [data-testid="problem-row"][data-save-check]')].map(T).filter((x) => x.includes('Nothing was saved'));
      return { saveRows, cards, views, itemCount, itemSec, itemValues, recovery, typeItemsOut, reserved, typeItems: itemEls.filter((it) => /^(ot|ct):/.test(it.dataset.key || '')).length, itemKeys: itemEls.slice(0, 6).map((it) => `${it.dataset.key}@${secOf(it)}`) };
    })();
    const texts = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement; if (!el || el.closest('script, style, textarea, select, option')) continue; if (!n.nodeValue.trim() || !vis(el)) continue;
      const q = el.closest('[data-quoted]');
      texts.push(q ? { q: true, t: norm(q.textContent), raw: n.nodeValue, row: !!el.closest('[data-testid="problem-row"], [data-testid="save-refusal"], [data-testid="outcome-message"], [data-testid="item-outcome"], [data-testid="answer"][data-answer="outcome"]') } : { q: false, t: tpl(el), dec: !!el.closest('[data-testid="decision"]'), raw: n.nodeValue, html: (el.closest('[data-testid]') || el).outerHTML.slice(0, 400) });
    }
    // S-Q1 follow-up (prop-008 f1168fb; CV-O2 Details, UI-CONTRACT Details): in a detail line, a class or relation
    // `{curie} ({label})` is two quoted elements with ` (` and `)` unquoted; `sdd:NoRelation (No relation)` quotes the CURIE
    // alone. Each line as a run of quoted elements and the unquoted text between them; the pairs and the NoRelation values.
    const detailPairs = [];
    for (const line of document.querySelectorAll('[data-testid="detail-line"]')) {
      const out = []; const tok = (node) => { for (const c of node.childNodes) { if (c.nodeType === 1 && c.hasAttribute('data-quoted')) out.push({ q: norm(c.textContent) }); else if (c.nodeType === 1) tok(c); else if (c.nodeType === 3) { const l = out[out.length - 1]; if (l && 't' in l) l.t += c.nodeValue; else out.push({ t: c.nodeValue }); } } };
      tok(line);
      for (let i = 0; i < out.length; i++) { if (out[i].q == null) continue; const n1 = out[i + 1];
        if (n1 && 't' in n1 && n1.t.replace(/\s+/g, ' ') === ' (' && out[i + 2]?.q != null && (out[i + 3] == null || ('t' in out[i + 3] && out[i + 3].t.startsWith(')')))) detailPairs.push({ curie: out[i].q, label: out[i + 2].q, line: norm(line.textContent).slice(0, 160) });
        else if (n1 && 't' in n1 && /^ \(No relation\)/.test(n1.t.replace(/\s+/g, ' '))) detailPairs.push({ noRel: out[i].q, line: norm(line.textContent).slice(0, 160) }); }
    }
    const st = document.querySelector('[data-testid="status"]'); const nameEl = document.querySelector('input[aria-label="Your name"]');
    const refusal = [...document.querySelectorAll('[data-testid="save-refusal"]')].filter(vis).map((e) => norm(e.textContent));
    return { undoName: UNDO_ACT, zobs, uat, items, blocks, mergeNotes, sections, gate, texts, detailPairs, name: nameEl ? nameEl.value : null, status: st && vis(st) ? norm(st.textContent) : null, batches: document.querySelectorAll('[data-testid="batch"]').length,
      rows: [...document.querySelectorAll('[data-testid="problem-row"]')].filter(vis).map((r) => norm(r.textContent)), refusal,
      bulk: [...document.querySelectorAll('button')].filter((b) => vis(b) && /^Accept all \d+ validated$/.test(norm(b.textContent)) && !b.disabled).map((b) => norm(b.textContent)),
      marks: document.querySelectorAll('[data-k2mark]').length, srcMarks: document.querySelectorAll('[data-k2src]').length, pwned: !!window.__k2pwned || !!window.__k2srcpwned,
      handlers: document.querySelectorAll('[onerror], [onload], a[href^="javascript:"]').length };
  });
}
/** The state V-O1 holds still across a non-act: per key (decision text, chooser value, null-equivalents), per thing its
 *  confirmation, the merge notes, the splits, the name. */
const stateOf = (o) => ({ name: o.name, items: Object.fromEntries(o.items.map((i) => [i.key, { dec: i.dec, rel: i.chooser ? i.chooser.value : null, ne: i.ne, cl: i.cleared }])),
  conf: o.blocks.filter((b) => !b.splitFrom && !b.known).reduce((m, b) => { m[b.ref] = m[b.ref] ?? b.confirmation; return m; }, {}), merges: [...new Set(o.mergeNotes.map(pairKey))].sort(), splits: splitRefs(o) });
/** Task J (Q-M7-3 B: the note's text changes with the decisions held, "the merge act does not change"): a merge is told by
 *  its pair `{a} and {b}`, the note's first two names, not by its text */
const pairKey = (n) => ((n.quoted || []).length >= 2 ? `${n.quoted[0]}|${n.quoted[1]}` : n.text);
/** A split is identified by its act's thing reference (SDD R-S39): {report, id} for a thing of a reply, {key} for a known
 *  thing. A known thing is shown under each reply's section that shows it, and its split block with it (that section's
 *  data-report): one act, counted once (the most any one section shows). */
const splitRefs = (o) => { const known = new Set(o.blocks.filter((b) => b.known).map((b) => b.id)); const out = []; const perK = new Map();
  for (const b of o.blocks.filter((z) => z.splitFrom && !z.splitElsewhere)) { if (known.has(b.splitFrom)) { const m = perK.get(b.splitFrom) || new Map(); m.set(b.report, (m.get(b.report) || 0) + 1); perK.set(b.splitFrom, m); } else out.push(`${b.report ?? ''}|${b.splitFrom}`); }
  // Task K (CI 704f416 session 90): pointer blocks are marked data-split-elsewhere (CV-O2 (ii)), so each split of a known
  // thing has one authoritative block, in the section where it was made; two splits of one known thing made in two
  // sections are two blocks in two sections. Until Task K the most any one section showed was counted, which counted
  // such a pair once, and "a split is recorded as a split block" failed on the second
  for (const [K, m] of perK) for (let n = 0; n < [...m.values()].reduce((a, v) => a + v, 0); n++) out.push(`key:${K}`);
  return out.sort(); };

// ---------- one session ----------
const sessions = []; let done = 0;
// Task J: a session runs under its own seed tag (a pinned regression may name another than the run's) and records into the
// properties given (the pins' own); `script` names a scripted session (J-M7-3, W-PRO8-Δ22) instead of G2's draws
const MAIN = { P1, P2, P3 };
async function runSession(i, browser, opts = {}) {
  const { P1, P2, P3 } = opts.props || MAIN; const SCRIPT = opts.script || null;
  const seed = `${opts.tag || TAG}/V-O/${i}${SCRIPT ? `/script-${SCRIPT}` : ''}`; const r = new Rng(seed); const carriedSession = !SCRIPT && i % 10 === 0; const PROJECT = !SCRIPT && PROJ_EVERY > 0 && !carriedSession && i % PROJ_EVERY === PROJ_EVERY - 1;
  const c1 = P1.begin(seed), c2 = P2.begin(seed), c3 = P3.begin(seed);
  // Task P (m8-p-b session 1, m8-p-d session 3; V-O3): a pin and a run's session of the same index shared one work
  // directory, so the run's `sdd prompt --out-dir` met the pin's (E-OUT-EXISTS) and the reliance set took the pin's
  // PromptSet. A pin's directory is now its own
  const dir = join(WORK, opts.props ? `pin-${i}${SCRIPT ? `-${SCRIPT}` : ''}` : String(i)); mkdirSync(dir, { recursive: true }); let fileN = 0; const f = (n) => join(dir, `${fileN++}-${n}`);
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
  // ---- Task R (V-O1 as revised 2026-12-18, UAT-1: "The preview", "The card"; CV-O3 "The save preview (D3)", "A pure
  // preview (clarification 3)"; UI-CONTRACT "UAT-1, the mapping card"). Written by the judge (Claude, an agent) for Task
  // R, at the direction of Aaron Damiano, registrar, relayed by the orchestrator.
  // Every download, with its time; saveNow and exportNow open the windows in which a download may come ("no download is
  // made … but by a save or an export"). A late download of a save (its 2.5 s wait passed) is given 3 s more.
  const dlSeen = [], dlWins = [];
  page.on('download', (d) => { dlSeen.push({ t: Date.now(), name: d.suggestedFilename() }); });
  const strayDownloads = () => dlSeen.filter((d) => !dlWins.some((w) => d.t >= w.t0 && d.t <= (w.t1 ?? Date.now()) + 3000));
  /** The preview as shown (CV-O3): the rows of the save check, answer 5 of every type card, and its kind. */
  const previewOf = (ob) => {
    const outs = ob.uat.cards.map((c) => c.outcome);
    const kind = !ob.uat.cards.length ? 'no-card' : outs.every((t) => /^No preview yet: /.test(t || '')) ? 'none'
      : ob.uat.saveRows.length ? 'refuse' : outs.every((t) => /^If saved now, /.test(t || '')) ? 'save'
        : outs.some((t) => /^Save (blocked|is blocked elsewhere)/.test(t || '')) ? 'refuse-no-row' : 'unclear';
    return { kind, rows: ob.uat.saveRows, outs, msgs: ob.uat.cards.map((c) => c.message), links: ob.uat.cards.map((c) => c.link) };
  };
  const rowParts = (t) => { const m = /^(E-[A-Z-]+) · (.*?) · /.exec(t || ''); return m ? { code: m[1], key: m[2] } : null; };
  /** D1 and the card (V-O1 "The card"), and at most one row of the save check (V-O1 "The preview"), on an observation. */
  const cardChecks = (ob, what) => {
    const U = ob.uat; if (!U) return;
    // Task AN (Q-M8-6 C; V-O1 (1) of 2026-12-20): no preview or save refused E-ACC-ABOUT on an attribute (b) reached, while
    // its decision is the one Reject thing left and no merge, split, confirmation or undo has come since
    if (M.anReached?.size) { const live = [...M.anReached].filter(([k, v]) => v.prev === M.prev && v.ta === (M.anThingActs || 0) && ob.items.some((it) => it.key === k && it.dec === v.dec));
      if (live.length) { anc('rtAboutJudged'); const hit = U.saveRows.map((r) => rowParts(r.text)).filter((p) => p && p.code === 'E-ACC-ABOUT' && live.some(([k]) => k === p.key));
        ok(P1, c1, RC.anRtAbout, !hit.length, `${what}: ${hit.map((p) => `${p.code} on ${p.key}, which Reject thing reached at step ${M.anReached.get(p.key).step} (it reads ${JSON.stringify(M.anReached.get(p.key).dec)})`).join('; ')}`); } }
    ok(P1, c1, RC.reserved, !(U.reserved || []).length, `${what}: ${JSON.stringify(U.reserved).slice(0, 300)}`);
    ok(P1, c1, RC.oneRow, U.saveRows.length <= 1, `${what}: ${U.saveRows.length} rows of the save check: ${JSON.stringify(U.saveRows).slice(0, 1500)}`);
    if (U.saveRows.length === 1) { const r0 = U.saveRows[0]; ok(P1, c1, RC.rowPlace, !r0.item || r0.inDetails, `${what}: the row of the save check on ${r0.item} is not inside its details`); }
    // Task S, S-Q2 and S-Q3 (546bab6): judged on the one row, when it has a thing key
    if (U.saveRows.length === 1 && U.saveRows[0].thingRow) { const x = U.saveRows[0].thingRow; const B = x.blocks;
      // Task T (CI 3104635 sessions 38, 116, 162): a type key K names "the referent of a type this act rejects", and SDD
      // R-S39 (F3) refuses a merge or split naming the thing any reply gives as that type's referent ({report, id}), so the
      // acts that name K's thing are found by the model, in every section, not only in the section that shows K's item
      // (until Task T the harness looked only there, and wanted a later section's split or confirmation where the page,
      // rightly, put the row on the first merge made). RV-O4 (S-Q2): the authoritative block of the first act that names
      // the thing, in the order the save gives acts: merges in the order made, then splits, then confirmations.
      // (a type key with no block of its own, a known thing's: its referent is a reply thing in each reply, found through the
      // replies, whether or not a block there holds the type's item)
      // A new thing's key th:{first evidence key} (R-S39 *Keys*) likewise names a reply thing, whose block carries its reply-local
      // id: judged here when exactly one reply thing of the session has that first evidence key (a key with a #n suffix, or
      // several such things, are not judged). Until Task T such rows were counted, not judged ("no block found for the key").
      const thRefs = (K) => { if (!/^th:/.test(K) || /#\d+$/.test(K)) return null; const r = []; for (const [h, rp] of M.rpBySha) for (const t of rp.obj.things || []) if (t && Array.isArray(t.evidence) && t.evidence.length && [...t.evidence].sort()[0] === K.slice(3)) r.push({ report: h, id: t.id }); return r.length === 1 ? r : null; };
      const typeK = typeSlots.has(x.key) && !ob.blocks.some((b) => b.id === x.key); const thK = !typeK && !ob.blocks.some((b) => b.id === x.key) ? thRefs(x.key) : null;
      // the observation of a thing act is taken before the model records that act (M.made), so it is not judged here; the
      // next observation is
      if ((typeK || thK) && /^act (merge|split|confirm|clearConfirm|clearThingAct|rejectThing)\b/.test(what)) { ex.rowThingUnjudged = (ex.rowThingUnjudged || 0) + 1; ex.rowThingUnjudgedWhy ||= {}; ex.rowThingUnjudgedWhy['the thing act just made, not yet modelled'] = (ex.rowThingUnjudgedWhy['the thing act just made, not yet modelled'] || 0) + 1; }
      // Task AE (CI 1f1e129, V-O session 56): the observation of a decision act (Accept all, there) is likewise taken before the
      // model records the decisions it made. When it changed the type's own decision, the model still held the type
      // undecided, so the harness took F3's every-reply referents and wanted the first merge of another reply's t2, where the
      // page rightly put the row on the split block of the reply the type was just accepted on (Task Y). Not judged here;
      // the next observation is
      else if (rowStale({ what, typeK, shown: ob.items.filter((it) => it.key === x.key).map((it) => it.dec), expected: expectDec(x.key) })) { ex.rowThingUnjudged = (ex.rowThingUnjudged || 0) + 1; ex.rowThingUnjudgedWhy ||= {}; ex.rowThingUnjudgedWhy['the type\'s decision act just made, not yet modelled'] = (ex.rowThingUnjudgedWhy['the type\'s decision act just made, not yet modelled'] || 0) + 1; }
      else if (typeK || thK) {
        const K = x.key; const refIn = (h) => { const m = (M.rpBySha.get(h)?.obj.mappings || []).find((z) => z && z.key === K); return m && isTid(m.referent) ? m.referent : null; };
        // Task Y (CI ff6126c, V-O session 199): a type accepted in this session names one thing, the referent its accepted
        // reply gives (SDD R-S39, Construction: "its referent thing is written keyed by the type's key", from that reply; R-S39:
        // the same id in another report is another thing). Every reply's referent is the thing only for F3, a type this act
        // rejects ("the thing H's reply gives as that type's referent"), Task T's case. Until Task Y the harness took every
        // reply's referent whatever the type's decision, and wanted the block of a split of another reply's t1 (counted)
        const dK = typeK ? M.dec.get(K) : null; const accK = !!(dK && dK.d === 'accept' && dK.reply?.rp?.sha);
        if (accK) ex.rowThingAcceptedType = (ex.rowThingAcceptedType || 0) + 1;
        const refs = typeK ? (accK ? (isTid(dK.reply.m?.referent) ? [{ report: dK.reply.rp.sha, id: dK.reply.m.referent }] : []) : [...M.rpBySha.keys()].map((h) => ({ report: h, id: refIn(h) })).filter((r) => r.id)) : thK;
        const isRef = (report, id) => refs.some((r) => r.report === report && r.id === id);
        const namesT = (t) => !!t && t !== 'ambiguous' && (t.known ? t.known === K : !!t.report && isRef(t.report, t.id));
        const acts = M.made.filter((e) => (e.kind === 'merge' ? mergeThings(e).some(namesT) : e.kind === 'split' ? (e.known ? e.from === K : isRef(e.sec, e.from)) : e.kind === 'confirm' ? (e.known ? e.id === K : isRef(e.report, e.id)) : false));
        const first = ['merge', 'split', 'confirm'].map((k) => acts.find((e) => e.kind === k)).find(Boolean);
        const amb = M.made.some((e) => e.kind === 'merge' && mergeThings(e).includes('ambiguous'));
        let wantB = null;
        if (first?.kind === 'merge') { const ns = ob.mergeNotes.filter((n) => n.sec === first.sec && pairKey(n) === first.P && n.blk); if (ns.length === 1) wantB = { sec: ns[0].sec, id: ns[0].blk.id, splitFrom: ns[0].blk.splitFrom ?? null }; }
        else if (first?.kind === 'split') { const bs = ob.blocks.filter((b) => b.sec === first.sec && b.splitFrom === first.from && !b.splitElsewhere && !b.mergedInto); if (bs.length === 1) wantB = { sec: bs[0].sec, id: bs[0].id ?? null, splitFrom: bs[0].splitFrom }; }
        else if (first?.kind === 'confirm') { const bs = ob.blocks.filter((b) => b.sec === first.sec && b.id === first.id && !b.splitFrom && !!b.known === !!first.known); if (bs.length === 1) wantB = { sec: bs[0].sec, id: bs[0].id ?? null, splitFrom: null }; }
        // no act: a th: key's one reply thing is shown on its reply's block (the last section that shows one, as there is one)
        else if (!first && thK) { const bs = ob.blocks.filter((b) => b.sec === thK[0].report && b.id === thK[0].id && !b.known && !b.splitFrom && !b.splitElsewhere && !b.mergedInto); if (bs.length === 1) wantB = { sec: bs[0].sec, id: bs[0].id, splitFrom: null }; }
        if (!wantB || amb) { ex.rowThingUnjudged = (ex.rowThingUnjudged || 0) + 1; const why = amb ? 'a merge whose other thing is ambiguous' : !first ? 'no act naming the thing modelled' : `${first.kind}: its authoritative block not found`; ex.rowThingUnjudgedWhy ||= {}; ex.rowThingUnjudgedWhy[why] = (ex.rowThingUnjudgedWhy[why] || 0) + 1; }
        else { const r = x.rowBlk; const okR = !!r && r.sec === wantB.sec && (r.id ?? null) === (wantB.id ?? null) && (r.splitFrom ?? null) === (wantB.splitFrom ?? null); const detR = `${what}: ${x.code} on ${K}: the row is on ${JSON.stringify(r)}; the first act naming its thing (in any reply, R-S39 F3) is ${first ? `${first.desc || first.kind} (step ${first.step})` : 'none, so its reply thing\'s own block'}; want ${JSON.stringify(wantB)}`;
          ok(P1, c1, RC.rowThing, okR, detR);
          // Task AN (Y-Q1 A, 2026-12-20: splits apply in the order made): with two or more splits naming the thing, the row is on the first made
          if (first?.kind === 'split' && acts.filter((z) => z.kind === 'split').length >= 2) { anc('y1Judged'); ok(P1, c1, RC.anY1, okR, `${detR} (splits naming it, in the order made: ${acts.filter((z) => z.kind === 'split').map((z) => `${z.desc} at step ${z.step}`).join('; ')})`); } }
        ex.rowThingByActs = (ex.rowThingByActs || 0) + 1;
      } else {
      const only = (f) => { const i = B.map((b, j) => (f(b) ? j : -1)).filter((j) => j >= 0); return i.length === 1 ? i[0] : i.length > 1 ? 'many' : null; };
      let want = only((b) => b.merge); if (want === null) want = only((b) => b.split); if (want === null) want = only((b) => b.conf);
      // a type's referent found only through its item: its blocks in later sections (which show no item) are not known to
      // the harness, so the last-section rule is not judged for it; the act rules above are
      if (want === null && !x.byItem) { const np = B.map((b, j) => (b.pointer ? -1 : j)).filter((j) => j >= 0); want = np.length ? np[np.length - 1] : null; }
      if (want === 'many' || want === null) { ex.rowThingUnjudged = (ex.rowThingUnjudged || 0) + 1; const why = want === 'many' ? 'several blocks hold one kind of act' : x.byItem ? 'a referent with no act, found through its item' : B.length ? 'only pointer blocks' : 'no block found for the key'; ex.rowThingUnjudgedWhy ||= {}; ex.rowThingUnjudgedWhy[why] = (ex.rowThingUnjudgedWhy[why] || 0) + 1; }
      else ok(P1, c1, RC.rowThing, x.at === want && !B[x.at]?.pointer, `${what}: ${x.code} on ${x.key}: the row is on block ${x.at} (${U.saveRows[0].place}) of ${JSON.stringify(B).slice(0, 500)}; want block ${want}`);
      }
      // Task Z (CV-O3 "A merge not ready to save" (ii), 2026-12-19): while the not-ready text is shown, form (iv) holds it with
      // Go to the merge; whether it should be shown is V-O1's merge explanation (zChecks)
      const bad = U.cards.filter((c) => !((c.outcome === 'Save is blocked elsewhere; nothing is saved until that is decided.' && c.link === `Go to ${x.key}`) || ((c.outcome || '').startsWith(ZV.NR_PREFIX) && c.link === 'Go to the merge')));
      ok(P1, c1, RC.thingKeyNoItem, !x.onItem && !x.itemOutcomes && !bad.length, `${what}: ${x.code} on ${x.key}: on an item ${x.onItem}; item outcomes ${x.itemOutcomes}; cards not (iv) with Go to ${x.key}: ${JSON.stringify(bad.map((c) => [c.key, c.outcome, c.link])).slice(0, 400)}`); }
    // Task S: CV-O3 shows the outcome "On every type card, as answer 5", and a card holds a type mapping and its containment
    // (CV-O2, D1); a page that shows only attribute items (a known phase with only attributes reconsidered) has no card to
    // show it on. Until Task S this clause required a card whenever any item was shown (a harness defect).
    if (!U.typeItems && !U.cards.length) ex.previewNoTypeItem = (ex.previewNoTypeItem || 0) + 1;
    else if (ob.items.length) ok(P1, c1, RC.previewShown, U.cards.length > 0 && U.cards.every((c) => c.outcome !== null), `${what}: ${U.cards.length} type cards; answer 5 missing on ${JSON.stringify(U.cards.filter((c) => c.outcome === null).map((c) => c.key))}; type items outside a card ${JSON.stringify(U.typeItemsOut).slice(0, 200)}; items ${JSON.stringify(U.itemKeys).slice(0, 200)}`);
    const dup = Object.entries(U.itemCount).filter(([, n]) => n !== 1);
    ok(P1, c1, RC.oneItem, dup.length === 0, `${what}: keys with other than one item: ${JSON.stringify(dup)}`);
    for (const v of U.views) {
      ok(P1, c1, RC.viewLinks, v.go === `Go to ${v.key}` && v.buttons === 0 && !v.endTypes && !v.decision && !v.details && !v.rows && !v.isItem && (U.itemCount[v.key] || 0) === 1 && v.sec !== U.itemSec[v.key],
        `${what}: the view of ${v.key}: ${JSON.stringify({ go: v.go, buttons: v.buttons, decision: v.decision, details: v.details, rows: v.rows, endTypes: v.endTypes, isItem: v.isItem, items: U.itemCount[v.key] || 0, sec: v.sec, itemSec: U.itemSec[v.key] })}`);
      ok(P1, c1, RC.viewValues, JSON.stringify(v.values) === JSON.stringify(U.itemValues[v.key] ?? null), `${what}: the view of ${v.key}: values ${JSON.stringify(v.values).slice(0, 300)}; its item's ${JSON.stringify(U.itemValues[v.key]).slice(0, 300)}`);
    }
    for (const x of U.recovery) {
      const bad = [];
      if (x.options.includes('reject') !== x.has.reject) bad.push(`Reject it: ${x.options.includes('reject') ? 'listed without' : 'not listed with'} Reject on the item`);
      if (x.options.includes('reconsider') !== x.has.reconsider) bad.push(`Reconsider it: ${x.options.includes('reconsider') ? 'listed without' : 'not listed with'} Reconsider on the item`);
      if (x.options.includes('accept') && !x.has.accept) bad.push('Or Accept: listed without Accept on the item');
      if (x.options.includes('new-reply') && !x.reconsidered) bad.push('It needs a new reply first: listed on an item not reconsidered');
      const order = ['reject', 'accept', 'reconsider', 'new-reply']; const idx = x.options.map((o_) => order.indexOf(o_));
      if (idx.some((v, j) => v < 0 || (j && v <= idx[j - 1]))) bad.push(`options out of CV-O3's order: ${JSON.stringify(x.options)}`);
      ok(P1, c1, RC.recoveryOpts, !bad.length, `${what}: ${x.key}: ${bad.join('; ')}`);
    }
  };
  /** V-O1 "The preview": the preview shown before a press of Save SDD against that press's outcome. */
  const previewVsSave = (pv, bytes, after, what) => {
    ex.previewKinds = { ...(ex.previewKinds || {}), [pv.kind]: ((ex.previewKinds || {})[pv.kind] || 0) + 1 };
    if (pv.kind === 'no-card') { fail(P1, c1, RC.previewEqSave, `${what}: no type card, so no preview is shown before Save SDD`); return; }
    if (pv.kind === 'none') { ok(P1, c1, RC.previewEqSave, !bytes, `${what}: answer 5 read "No preview yet", yet Save SDD downloaded an SDD`); return; }
    if (bytes) { ok(P1, c1, RC.previewEqSave, pv.kind === 'save', `${what}: Save SDD downloaded an SDD; the preview before it: ${pv.kind}, rows ${JSON.stringify(pv.rows).slice(0, 300)}, outcomes ${JSON.stringify(pv.outs).slice(0, 300)}`); return; }
    if (pv.kind === 'refuse-no-row') { // CV-O3 (clarified 2026-12-18): a refusal with no place has no row; each card's answer 5 holds its message, quoted, and no link; the notice gives it with no link
      const m0 = pv.msgs[0]; const notice_ = after.refusal[0] || '';
      ok(P1, c1, RC.previewEqSave, !!m0 && pv.outs.every((t) => t === 'Save is blocked elsewhere; nothing is saved until that is decided.') && pv.msgs.every((m) => m === m0) && pv.links.every((l) => !l) && notice_.includes(m0) && !after.uat.saveRows.length,
        `${what}: Save SDD saved nothing; after the press, rows of the save check ${JSON.stringify(after.uat.saveRows.map((r) => [r.text.slice(0, 40), r.place])).slice(0, 200)}; the preview before it showed no row: outcomes ${JSON.stringify(pv.outs).slice(0, 200)}, messages ${JSON.stringify(pv.msgs).slice(0, 200)}, links ${JSON.stringify(pv.links).slice(0, 100)}; the notice ${JSON.stringify(notice_).slice(0, 200)}`); return; }
    // Task S: a row with no key (`—`, e.g. E-ACC-THING-ACT on a merge) has a notice that names none (CV-O3 "Nothing was saved. {message} ({code}; its row is on the merge.)")
    const want = pv.rows[0]; const got = after.uat.saveRows[0]; const rp = rowParts(want?.text); const notice = after.refusal[0] || '';
    ok(P1, c1, RC.previewEqSave, pv.kind === 'refuse' && !!got && got.text === want.text && got.item === want.item && got.inDetails === want.inDetails && got.place === want.place /* V-O1 (e855ff7): "and its place" */ && (!rp || (notice.includes(rp.code) && (rp.key === '—' || notice.includes(rp.key)))),
      `${what}: Save SDD saved nothing; the preview before it: ${pv.kind}, row ${JSON.stringify(want)}; after the press: row ${JSON.stringify(got)}, notice ${JSON.stringify(notice).slice(0, 300)}`);
  };

  // ---- Task Z (V-O1 as revised 2026-12-19, "The structure" and "The merge explanation"): the session's state handed to
  // the pure clauses above (zvCause, zvFigure, zvExplain). Judged after every step (v3's places, when the model holds every
  // act made) and at every press of Save SDD; an act's own observation is taken before the model records it, so not there.
  const zNames = () => { if (M.zNames) return M.zNames; const m = new Map(); try { const inv = JSON.parse(invText); const tn = new Map((inv.objectTypes || []).map((t) => [t.key, t.name])); for (const a of inv.attributes || []) m.set(a.key, [a.name, tn.get(a.owner) ?? a.owner]); } catch { } return (M.zNames = m); };
  const zAttr = (k) => skel.slots.some((x) => x.key === k && x.kind === 'attribute');
  const zItemState = (k) => { const d = M.dec.get(k) || null; const cm = carriedOf(k); return { d, carried: !!(cm && cm.acceptance), recon: isRecon(k) }; };
  const zBlockThing = (b) => (b.splitFrom || b.mergedInto || b.splitElsewhere ? null : b.known ? { known: b.id } : b.report && b.id ? { report: b.report, id: b.id } : null);
  /** Task AA (UAT3-B1): the thing orders of the merges made and not undone (M.made drops an undone merge), or null when
   *  a merge's things are not both known to the model. mergeThings gives [the pressed block's thing, the chosen thing]. */
  const zOrders = () => { const ms = M.made.filter((e) => e.kind === 'merge').map((e) => mergeThings(e)); if (M.mergeUnmodelled || ms.some((th) => th.some((t) => !t || t === 'ambiguous'))) return null;
    return zvThingOrders(ms.map(([a, b]) => ({ pressed: a, chosen: b })), sameThing); };
  const zDesc = (T) => { if (T.known) { const t = (M.prev?.things || []).find((x) => x.key === T.known); return t ? `${t.label} (${termLabel(t.class) ?? t.class})` : null; } const t = replyThing(T.report, T.id); return t ? `${t.label} (${termLabel(t.class) ?? t.class})` : null; };
  const zCls = (T) => { if (T.known) { const t = (M.prev?.things || []).find((x) => x.key === T.known); return t ? termLabel(t.class) ?? t.class : null; } const t = replyThing(T.report, T.id); return t ? termLabel(t.class) ?? t.class : null; };
  const zState = (ob, code) => {
    const merges = M.made.filter((e) => e.kind === 'merge'); const orders = zOrders();
    return { code, unmodelled: !!M.mergeUnmodelled, splitsOrConfirms: M.made.filter((e) => e.kind !== 'merge').length, same: sameThing,
      merges: merges.map((e) => { const th = mergeThings(e); const ok_ = th.every((t) => t && t !== 'ambiguous'); const ns = ob.mergeNotes.filter((n) => n.sec === e.sec && pairKey(n) === e.P && n.blk);
        const bt = ns.length === 1 ? (ns[0].blk.known ? { known: ns[0].blk.id } : ns[0].blk.splitFrom ? null : { report: ns[0].blk.report ?? ns[0].sec, id: ns[0].blk.id }) : null;
        return { e, things: th, views: ok_ ? th.map((t) => { const v = heldView(t); return v && v.res !== '?' ? v : null; }) : [null, null], order: orders ? orders[merges.indexOf(e)] : null, note: ns.length === 1 ? ob.mergeNotes.indexOf(ns[0]) : -1 }; }),
      attrs: slotKeys.filter(zAttr).map((k) => { const p = proposalOf(k); const a = p && p.kind === 'reply' ? thingOfRef(p.m.about, p.rp) : null; return { key: k, accepted: M.dec.get(k)?.d === 'accept', about: a }; }) };
  };
  const zChecks = (ob, what, press) => {
    if (!ob.zobs) return; const Z = ob.zobs; ex.zChecked = (ex.zChecked || 0) + 1;
    // The structure, block by block
    const pv = previewOf(ob); const save = PROJECT ? 'Save SDD to project' : 'Save SDD'; const rmZ = reopenModel(); // Task AN
    for (const b of ob.blocks) { const f = Z.figs.find((x) => x.j === b.j);
      // Task AA: Z.figs holds every shown block, with fig false when it has no structure (zvFigure then fails it); a block
      // is passed over only when it is not shown, and a shown block missing from Z.figs is itself a failure, never a skip
      if (!f) { if (b.vis) ok(P1, c1, RC.zStructure, false, `${what}: block ${b.ref}: shown, but not observed (harness)`); continue; }
      const keys0 = b.items.filter(zAttr); const T = zBlockThing(b); const nMerge = b.ownMergeNotes;
      let keys = [...keys0].sort((x, y) => slotKeys.indexOf(x) - slotKeys.indexOf(y)); let lines = null, nLines = nMerge >= 1 ? 2 : 1, mergedMany = nMerge > 1;
      // Task AA (CV-O2 "Order", UAT3-B1): the block's thing order (that of the latest merge holding its thing) gives its
      // field order and, on a block that shows a merge, its thing lines; no decision, survivor, save or block changes it
      const orders = zOrders();
      if (T && orders) { const bo = zvBlockOrder(T, orders, sameThing); const attrs = slotKeys.filter(zAttr).map((k) => ({ key: k, about: aboutNow(k) }));
        const fo = zvFieldOrder(bo, attrs, sameThing).filter((k) => keys0.includes(k));
        if (fo.length === keys0.length) keys = fo; else { ex.zOrderUnjudged = (ex.zOrderUnjudged || 0) + 1; keys = f.fields.length === keys0.length && f.fields.every((x) => keys0.includes(x.key)) ? f.fields.map((x) => x.key) : keys; }
        const ds = (nMerge >= 1 ? bo : [T]).map(zDesc); if (ds.every(Boolean)) lines = ds.map((d) => d.replace(/\s+/g, ' ').trim()); nLines = nMerge >= 1 ? bo.length : 1; mergedMany = false;
        // the merge status's {fields}: the figure's field nodes in this order; {class}: the class label all its things have
        if (nMerge === 1) { const n_ = ob.mergeNotes.find((m) => m.blk && m.sec === b.sec && m.blk.id === b.id && !!m.blk.known === !!b.known && !m.blk.splitFrom); const cls = [...new Set(bo.map(zCls))];
          const nm = zvNames(keys, keys, zNames()); const wantS = nm.length < 2 ? 'Merge planned: these two proposed things will be one thing.' : `Merge planned: ${zvJoin(nm)} will describe the same ${cls.length === 1 && cls[0] ? cls[0] : 'thing'}.`;
          if (n_ && n_.z.status !== null) ok(P1, c1, RC.zStructure, n_.z.status === wantS, `${what}: block ${b.ref}: the merge status ${JSON.stringify(n_.z.status)}; want ${JSON.stringify(wantS)} (the merge's field order)`); } }
      else if (nMerge >= 1) { ex.zOrderUnjudged = (ex.zOrderUnjudged || 0) + 1; nLines = null; /* Task AB: no order modelled (CI 5046335 s40, a chain across sections): the number of lines is not judged beyond two */ keys = f.fields.length === keys0.length && f.fields.every((x) => keys0.includes(x.key)) ? f.fields.map((x) => x.key) : keys; }
      const names = new Map(zvNames(keys, keys, zNames()).map((n, i) => [keys[i], n]));
      // Task AN (Q-M8-13 A; CV-O2 The planned structure, CV-O3): a reopened item's node reads `open after the merge|split`
      // and is not selected; a block holding one is judged under anReopenAgree, one holding an item whose reopening the
      // model does not know is not judged (counted)
      const reo = keys.filter((k) => reoKind(rmZ, k)); if (keys.some((k) => rmZ.get(k)?.kind === 'unknown')) { anc('figReopenUnknown'); continue; }
      const typeSel = b.items.filter((k) => typeSlots.has(k)).some((k) => zvSelected(zItemState(k)));
      const sel = pv.kind === 'save' && keys.every((k) => !reo.includes(k) && zvSelected(zItemState(k))) && (keys.length > 0 || typeSel);
      const bad = zvFigure(f, { keys, status: (k) => (reo.includes(k) ? `open after the ${reoKind(rmZ, k)}` : zvStatus(zItemState(k))), names, merged: nMerge >= 1, mergedMany, lines, nLines, caption: sel ? ZV.SELECTED(save) : ZV.PLANNED });
      ok(P1, c1, reo.length ? RC.anReopenAgree : RC.zStructure, !bad.length, `${what}: block ${b.ref} (${b.sec?.slice(0, 8) ?? '—'})${reo.length ? ` holding the reopened ${JSON.stringify(reo)}` : ''}: ${bad.join('; ').slice(0, 900)}`); }
    // The merge explanation
    const row = pv.rows.length === 1 ? rowParts(pv.rows[0].text) : null;
    const st = zState(ob, row ? row.code : null); const c = zvCause(st);
    if (!c.judged) { ex.zExplainUnjudged = (ex.zExplainUnjudged || 0) + 1; ex.zExplainUnjudgedWhy ||= {}; ex.zExplainUnjudgedWhy[c.why] = (ex.zExplainUnjudgedWhy[c.why] || 0) + 1;
      // unjudged by the model: still, the text never stands for a refusal that is not E-ACC-THING-ACT (judged above), and shown at most on one note
      ok(P1, c1, RC.zExplain, ob.mergeNotes.filter((n) => n.z.notReady !== null).length <= 1, `${what}: the not-ready text on ${ob.mergeNotes.filter((n) => n.z.notReady !== null).length} notes`); return; }
    let nr = null, iM = -1, anZ3 = false;
    // Task AN (Z-Q4 A, confirmed 2026-12-20; CV-O3 (d): only reply proposals count): where counting carried records as well
    // would change CV-O3's outcome, the outcome here is the ruled one, recorded under RC.anZQ4
    const cB = zvCause({ ...st, attrs: slotKeys.filter(zAttr).map((k) => ({ key: k, accepted: M.dec.get(k)?.d === 'accept', about: aboutNow(k) })) });
    const anZ4 = c.judged && cB.judged && (c.holds !== cB.holds || JSON.stringify(c.fields || null) !== JSON.stringify(cB.fields || null)); if (anZ4) anc('zq4Differs');
    if (c.holds) { const e = st.merges[c.m]; iM = e.note; nr = zvNotReady(zvNames(c.fields, c.fields, zNames()));
      // Z-Q3: CV-O3 names a field `{type}'s {name}` "where two share a name"; read as two of the fields to review. Where the
      // other reading (two field nodes of M's figure) differs, the fields are not judged (counted)
      // Task AN (Z-Q3 A, confirmed 2026-12-20): the fields listed decide; no longer the page's reading of the two. Where the
      // readings differ the outcome is judged under RC.anZQ3 (and not under zExplain, whose result the ruling does not change)
      const alt = iM >= 0 ? zvNotReady(zvNames(c.fields, ob.mergeNotes[iM].z.figKeys.length ? ob.mergeNotes[iM].z.figKeys : c.fields, zNames())) : nr;
      if (alt !== nr) { ex.zFieldNamesUnjudged = (ex.zFieldNamesUnjudged || 0) + 1; anZ3 = true; }
      if (iM < 0) { ex.zExplainUnjudged = (ex.zExplainUnjudged || 0) + 1; ex.zExplainUnjudgedWhy ||= {}; ex.zExplainUnjudgedWhy["M's note not found"] = (ex.zExplainUnjudgedWhy["M's note not found"] || 0) + 1; return; }
      ex.zHolds = (ex.zHolds || 0) + 1; } else ex.zNotHolds = { ...(ex.zNotHolds || {}), [c.why]: ((ex.zNotHolds || {})[c.why] || 0) + 1 };
    const bad = zvExplain(c, { notes: ob.mergeNotes, iM, nr, cards: ob.uat.cards, notice: press ? Z.notice : undefined, rows: pv.rows, nrCount: Z.nrCount });
    const zDet = `${what}: ${c.why}${c.holds ? ` (M: ${st.merges[c.m].e.desc || st.merges[c.m].e.P}, fields ${JSON.stringify(c.fields)})` : ''}: ${bad.join('; ').slice(0, 900)}`;
    if (anZ3) { anc('zq3Judged'); ok(P1, c1, RC.anZQ3, !bad.length, zDet); } else ok(P1, c1, c.free ? RC.zNever : RC.zExplain, !bad.length, zDet);
    if (anZ4) { anc('zq4Judged'); ok(P1, c1, RC.anZQ4, !bad.length, `${zDet} (counting carried records would give: ${cB.why}${cB.holds ? `, fields ${JSON.stringify(cB.fields)}` : ''})`); }
  };
  // ---- the schema and its CLI reliance (inventory, skeleton)
  // Task J: a scripted session opens the witness fixtures its scene names (W-PRO8-Δ22)
  const SCR = SCRIPT ? { a: { schema: 'fixtures/jira-assets/minimal-organization-v2.json', prev: 'fixtures/witnesses/minimal/sdd-things.jsonld' }, b: { schema: 'fixtures/jira-assets/minimal-organization-v2.json', prev: 'fixtures/witnesses/minimal/sdd-things.jsonld' }, c: { schema: 'fixtures/jira-assets/minimal-organization.json', prev: null }, z: { schema: 'fixtures/jira-assets/minimal-organization.json', prev: null }, y: { schema: 'fixtures/jira-assets/minimal-organization.json', prev: null } }[SCRIPT] : null;
  const g = SCRIPT ? null : g1(`${seed}/g1`, { maxTypes: r.pick([1, 2, 3, 4]) });
  const hostileSchema = !SCRIPT && !carriedSession && r.bool(0.15);
  const schemaBytes = SCRIPT ? Buffer.from(readFileSync(join(ROOT, SCR.schema), 'utf8').split('\r\n').join('\n')) : hostileSchema ? Buffer.from(JSON.stringify(k2Schema(g.schema, r.fork('k2')), null, 2) + '\n') : g.bytes;
  const S = f('schema.json'); writeFileSync(S, schemaBytes); corpus.addJson(schemaBytes.toString('utf8'));
  const pr = await sdd(['parse', S], { netlog: NETLOG }); const invText = pr.stdout.toString('utf8'); corpus.addJson(invText);
  const I = f('inventory.jsonld'); writeFileSync(I, invText);
  const sk = await sdd(['skeleton', I], { netlog: NETLOG }); const K = f('skeleton.jsonld'); writeFileSync(K, sk.stdout); corpus.addJson(sk.stdout.toString('utf8'));
  let skel; try { skel = JSON.parse(sk.stdout.toString('utf8')); } catch { skel = null; }
  if (pr.code !== 0 || !skel) { await context.close(); ex.notes.push('schema refused by the CLI; session skipped'); P1.end(c1); P2.end(c2); P3.end(c3); return { seed, skipped: true, ex }; }
  const slotKeys = skel.slots.map((s) => s.key); const typeSlots = new Set(skel.slots.filter((s) => s.kind === 'type').map((s) => s.key));
  // a reference's ends (owner, target) and a containment's (contained type, container), from the inventory (R-S4)
  const ENDS = new Map(); try { const inv = JSON.parse(invText); for (const a of inv.attributes || []) if (a.type === 'referenced_object') ENDS.set(a.key, [a.owner, a.target]); for (const fl of inv.flags || []) if (fl.code === 'FL-CONTAINMENT') ENDS.set('ct:' + fl.key, [fl.key, fl.container]); } catch { }
  // Task J: an attribute's owning type (CV-O2 Relation: "its owning type's referent"), from the inventory
  const OWNER = new Map(); try { const inv = JSON.parse(invText); for (const a of inv.attributes || []) if (a.owner) OWNER.set(a.key, a.owner); } catch { }
  const asg = new Assignment(`${seed}/asg`, { iceReferentRate: 0.1 }); const g4 = new G4(asg, { iceThingRate: 0.3, hostileLabelRate: 0.25 });

  // ---- the model
  const M = { name: '', dec: new Map(), conf: new Map(), rel: new Map(), relOptions: new Map(), ne: new Map(), prompts: [], replies: new Map(), lastSave: null, actSinceSave: true, rejectedSinceSave: false, prev: null, prevText: null, lostConf: new Map(), confHist: [], recon: new Set(), cleared: new Set(), latest: new Map(), thingActs: 0, mismatch: false, savedShas: [], savedNames: [], mergeSec: new Map(), neAtSave: null, rpBySha: new Map(), made: [], changed: new Set() };
  const rn = r.fork('task-f');
  const rcmp = r.fork('task-r'); // Task R: extra presses of Save SDD to compare with the preview (--compare-saves), a fork so r's draws are unchanged
  const rz = r.fork('task-z'); // Task Z's own draws (selecting a structure node): a fork, so r's, rj's and rn's draws are unchanged
  const rj = r.fork('task-j'); // Task J's own draws (the known phase, its saves): a fork, so r's draws and the sessions they make are unchanged
 // Task F's own draws (unnamed attempts, Go to the merge, how a null-equivalents entry is committed): a fork, so the draws of r, and the sessions they make, are unchanged
  const batchOf = (key) => M.prompts.findIndex((p) => p.keys.includes(key));
  // CV-O2 (clarified 2026-12-12): an item accepted in this session takes the reply it was accepted on; any other the
  // latest validated reply that covers it
  const apPrior = (key) => { const o_ = M.dec.get(key); return o_ ? { d: o_.d, by: o_.by, rp: o_.reply?.rp?.sha ?? null } : null; }; // Task AP (T1)
  const replyOfKey = (key) => { const d = M.dec.get(key); if (d && d.d === 'accept' && d.reply) return d.reply; return M.latest.get(key) || null; };
  // Task J: a slot the schema changed since the previous SDD (W-PRO8-Δ18, Δ22: `Changed (1)`, Cost Center) is not carried
  const carriedOf = (key) => (M.prev && !M.changed.has(key) ? (M.prev.mappings || []).find((m) => m.key === key) : null);
  const expectDec = (key) => { const d = M.dec.get(key); if (d) return `${d.d === 'accept' ? 'Accepted' : 'Rejected'} by ${d.by}`; const cm = carriedOf(key); if (!cm || !cm.acceptance) return ''; if (M.recon.has(key)) return RECON(cm.acceptance.by); if (M.cleared.has(key)) return CARRIED(cm.acceptance.by); return `Accepted by ${cm.acceptance.by}`; };
  // ---- Task J: CV-O2 as revised 2026-12-14 (Q-M7-2, option A, with the registrar's clarification; J-M7-3). "The proposal
  // currently shown for an item is: for an item accepted in this session, that of the reply it was accepted on; else, for
  // a carried item decided by its carried record (not reconsidered, or reconsidered with no decision in this session and
  // covered by no validated reply of this session), its carried record, from the previous SDD; else that of the latest
  // validated reply that covers it (the reply it is shown with, above), a rejected item included."
  const isTid = (x) => typeof x === 'string' && /^t\d+$/.test(x);
  // Task K phase 2a (K-Q1, decided 2026-12-15, CV-O2 Clear decision): a carried item reconsidered, decided in this session
  // and then cleared (`Carried. …`) is still reconsidered: "Clear decision removes that decision, and nothing more". Until
  // then the harness read such an item as no longer reconsidered (V-O sessions 68, 78, 208). M.cleared keeps the text apart
  const isRecon = (key) => M.recon.has(key) || M.cleared.has(key);
  const proposalOf = (key) => {
    const d = M.dec.get(key); if (d && d.d === 'accept' && d.reply) return { kind: 'reply', rp: d.reply.rp, m: d.reply.m };
    const cm = carriedOf(key); if (cm && !d && (!isRecon(key) || !M.latest.has(key))) return { kind: 'carried', m: cm };
    const l = M.latest.get(key); if (l) return { kind: 'reply', rp: l.rp, m: l.m };
    return cm ? { kind: 'carried', m: cm } : null; };
  // a thing: a reply's {report, id} (SDD R-S39: "the same id in another report is another thing"), or a known thing {known: key}
  const thingOfRef = (ref, rp) => (typeof ref !== 'string' || ref === 'record' ? null : isTid(ref) ? { report: rp ? rp.sha : null, id: ref } : { known: ref });
  const sameThing = (u, T) => !!u && !!T && (T.known ? u.known === T.known : !u.known && u.report === T.report && u.id === T.id);
  const thingName = (T) => (!T ? 'none' : T.known ? T.known : `${T.id} of ${String(T.report).slice(0, 8)}`);
  // "A type's effective referent is the referent of the proposal currently shown for it: if it is accepted, the thing the
  // reply it was accepted on gives as its `referent`; for an unchanged carried mapping, the known thing keyed by the type's
  // key, from the previous SDD; else the thing that the latest validated reply that covers it gives as its `referent`."
  const effRef = (X) => { const p = proposalOf(X); if (!p) return null; if (p.kind === 'carried') return { known: X }; return thingOfRef(p.m.referent, p.rp); };
  // "An attribute is currently about T when the proposal currently shown for it has T as its `about`"; "a carried attribute
  // about a type's referent, the known thing keyed by the type's key, is about T when T is that known thing or is that
  // type's effective referent"
  const aboutNow = (k) => { const p = proposalOf(k); if (!p) return null; return thingOfRef(p.m.about, p.kind === 'reply' ? p.rp : null); };
  const isAboutT = (k, T) => { const p = proposalOf(k); const u = aboutNow(k); if (sameThing(u, T)) return true; return !!(p && p.kind === 'carried' && u && u.known && typeSlots.has(u.known) && sameThing(effRef(u.known), T)); };
  /** Reject thing's scope on block b (CV-O2, Reject thing's scope (a), (b), (c), as revised 2026-12-14): computed from the
   *  proposals currently shown for every item of the review, never from the block's items. Items (a) and (b) are rejected,
   *  a carried one decided by its carried record and covered by no validated reply reconsidered instead; (c) reconsidered. */
  // Task K (CV-O2 (b), "or about a thing merged into T (the survivor's membership)"): the things merged with T by the
  // merges standing, transitively; `unknown` when a merge of the session is not modelled or its chosen thing is not
  // resolved (then the membership is not reconstructed and Task J's lenient form applies)
  const membersOf = (T) => { const mem = [T]; let unknown = !!M.mergeUnmodelled; const es = M.made.filter((e) => e.kind === 'merge').map(mergeThings);
    if (es.some((pr) => !pr[1] || pr[1] === 'ambiguous')) unknown = true;
    for (let grew = true; grew;) { grew = false; for (const pr of es) { if (!pr[1] || pr[1] === 'ambiguous') continue; const a = mem.some((u) => sameThing(pr[0], u)), c = mem.some((u) => sameThing(pr[1], u)); if (a && !c) { mem.push(pr[1]); grew = true; } else if (c && !a) { mem.push(pr[0]); grew = true; } } }
    return { mem, unknown }; };
  // the thing a split act split: a known thing by its key; a reply's thing by its report and id, kept at a relabel (Task U)
  const splitThing = (z) => (z.known ? { known: z.from } : z.thing || { report: z.sec, id: z.from });
  function rtScope(b, blocks) {
    const ab = new Set(), typesT = new Set(), viaPrev = new Map(), typesM = new Set(), open86 = new Map(), open88 = new Map(); let unknownMembers = false;
    if (b.splitFrom) { // a split's new thing: the attributes the split moved, wherever shown (a split's new thing is no type's referent)
      // the split whose new thing this block is: the split act (M.made) whose moved attributes hold the block's items; two
      // splits of one thing are two new things, so the attributes of another Split from {id} block are not reached
      const cands = M.made.filter((z) => z.kind === 'split' && z.from === b.splitFrom && (isTid(b.splitFrom) ? z.sec === b.sec : true));
      const e = b.items.length ? cands.find((z) => b.items.every((k) => z.moved.includes(k))) : cands.length === 1 ? cands[0] : null;
      if (cands.length > 1) ex.rtTwoSplitsOfOneThing = (ex.rtTwoSplitsOfOneThing || 0) + 1;
      // Task K: "the attributes currently about" the split's new thing (CV-O2 (b), "Scope across sections": currently about
      // = the proposal currently shown has the thing as its about, after the session's merges and splits). A split of T
      // moves the attributes about T; one the split moved whose proposal currently shown is a later reply's, about another
      // thing (a reply's id is one thing only within its report), is no longer about T, so not about the split's new thing
      // (V-O session 132; until Task K the harness reached every attribute the act named, wherever and however shown)
      // Task U (CI 066f6a8, V-O session 212): a split the page relabelled after a merge (Task L) is the split of its own
      // thing (splitThing), not of a thing named by the label in the split's report: until Task U a label that is a known
      // thing's key gave a thing that is none, so every attribute the split moved was taken as moved elsewhere (counted)
      const F = e ? splitThing(e) : null; if (e && e.thing && !isTid(e.from)) ex.rtSplitOfRelabelled = (ex.rtSplitOfRelabelled || 0) + 1;
      // (a split of the survivor of a merge moves attributes about the thing merged into it as well: V-O session 223)
      const FM = F ? membersOf(F).mem : [];
      // Task P (CI 05d260d, V-O session 148): a moved attribute whose proposal currently shown says `about: record` is about
      // its type's effective referent (CV-O2 (b): currently about); until Task P `record` resolved to no thing, so such an
      // attribute was still taken as about the split's new thing (counted, rtSplitMovedToRecord)
      const aboutNowR = (k) => { const p = proposalOf(k); if (p && p.m && p.m.about === 'record' && OWNER.has(k)) return effRef(OWNER.get(k)); return aboutNow(k); };
      for (const k of e ? e.moved : b.items) { if (F && namesNoThing(proposalOf(k))) { ex.rtSplitMovedToNoThing = (ex.rtSplitMovedToNoThing || 0) + 1; continue; } const u = F ? aboutNowR(k) : null; if (u && !FM.some((U) => sameThing(u, U) || isAboutT(k, U))) { ex.rtSplitMovedElsewhere = (ex.rtSplitMovedElsewhere || 0) + 1; if (!aboutNow(k)) ex.rtSplitMovedToRecord = (ex.rtSplitMovedToRecord || 0) + 1; continue; } ab.add(k); }
    } else if (b.id) {
      const T = b.known ? { known: b.id } : { report: b.report, id: b.id };
      const mb = membersOf(T); const members = mb.mem; unknownMembers = mb.unknown;
      // (b): "after a split of T, not the attributes moved to the split's new thing". Task K: a split of T (or of a thing
      // merged with T), not of any thing: an attribute a split of another thing moved is judged as any other (until Task K
      // every Split from block's items were left out, which hid Q-M8-6's state 1 behind another thing's split)
      const splitOfMember = (z) => members.some((U) => (U.known ? z.splitFrom === U.known : z.splitFrom === U.id && z.sec === U.report));
      const moved = new Set(blocks.filter((z) => z.splitFrom && splitOfMember(z)).flatMap((z) => z.items));
      // Task K (the answer to the judge's Task J question 2, CV-O2 2026-12-14 "The scope and the carried items"): an attribute
      // that a split of T (or of a thing merged with T) moved is outside T's scope wherever it is shown, also when the
      // previous SDD held it about T
      for (const z of M.made) if (z.kind === 'split' && members.some((U) => sameThing(splitThing(z), U))) for (const k of z.moved) moved.add(k); // (Task U: by the split's own thing)
      for (const X of slotKeys) if (typeSlots.has(X)) { const u = effRef(X); if (sameThing(u, T)) typesT.add(X); else if (u && members.some((U) => sameThing(u, U))) typesM.add(X); } // (a); typesM: Q-M8-8
      for (const k of slotKeys) if (!typeSlots.has(k) && !moved.has(k) && members.some((U) => isAboutT(k, U))) ab.add(k); // (b), with the survivor's membership
      // and "each carried item the previous SDD holds about the thing (the thing a reply's type takes again, or a known
      // thing): a carried item that a validated reply of this session covers is reconsidered and rejected" (CV-O2, Reject
      // thing, 2026-12-12, standing beside (b)'s restatement of 2026-12-14: "a carried attribute about a type's referent, the
      // known thing keyed by the type's key, is about T when T is that known thing or is that type's effective referent"):
      // an attribute whose previous SDD's mapping is about T is reached whatever the reply now shown for it says
      for (const k of slotKeys) { const cm = carriedOf(k); if (typeSlots.has(k) || moved.has(k) || !cm || typeof cm.about !== 'string' || cm.about === 'record') continue; if (sameThing({ known: cm.about }, T) || (typeSlots.has(cm.about) && sameThing(effRef(cm.about), T))) { if (!ab.has(k)) { ex.rtPrevAbout = (ex.rtPrevAbout || 0) + 1; const p = proposalOf(k); viaPrev.set(k, `${M.dec.get(k) ? M.dec.get(k).d + 'ed in this session' : M.recon.has(k) ? 'reconsidered' : 'carried'}; the proposal shown is ${p?.kind === 'reply' ? `reply ${p.rp.sha.slice(0, 8)}'s, about ${p.m.about}` : 'its carried record'}`); } ab.add(k); } }
      for (const X of typesT) ab.add(X);
      // Task K, Q-M8-6 (open): a carried attribute whose proposal shown (a reply's) puts it about another thing than its
      // carried record does, in state 1 (accepted in this session on that reply) with T its carried record's thing, or in
      // state 2 (reconsidered, undecided, covered by that reply) with T either thing: either outcome is admitted
      for (const k of slotKeys) { if (typeSlots.has(k) || moved.has(k)) continue; const cm = carriedOf(k); if (!cm || typeof cm.about !== 'string' || cm.about === 'record') continue;
        const p = proposalOf(k); if (!p || p.kind !== 'reply') continue; const d = M.dec.get(k);
        const s1 = !!(d && d.d === 'accept' && d.reply), s2 = !d && isRecon(k) && M.latest.has(k); if (!s1 && !s2) continue;
        const carriedT = members.some((U) => sameThing({ known: cm.about }, U) || (typeSlots.has(cm.about) && sameThing(effRef(cm.about), U)));
        const shownT = members.some((U) => sameThing(aboutNow(k), U));
        if ((s1 && carriedT && !shownT) || (s2 && carriedT !== shownT)) { open86.set(k, s1 ? 'state 1, T its carried record\'s thing' : `state 2, T its ${carriedT ? 'carried record\'s' : 'shown proposal\'s'} thing`); ab.delete(k); viaPrev.delete(k); } }
      // Task K, Q-M8-8 (open): a type whose effective referent is a thing merged with T (not T), and each reference or
      // containment one of whose ends is such a type and none of whose ends is a type of T: either outcome is admitted
      for (const X of typesM) { open88.set(X, 'a type whose effective referent is merged with T'); ab.delete(X); }
      for (const k of slotKeys) if ((ENDS.get(k) || []).some((e) => typesM.has(e)) && !(ENDS.get(k) || []).some((e) => typesT.has(e))) { open88.set(k, 'a reference or containment with an end such a type'); ab.delete(k); }
    }
    const scopeC = new Set(slotKeys.filter((k) => (ENDS.get(k) || []).some((e) => typesT.has(e)))); // (c), only when T is the type's effective referent
    for (const k of scopeC) ab.delete(k);
    const its = new Set(), carriedAbout = new Set();
    for (const k of ab) { const p = proposalOf(k); if (!p) continue; if (p.kind === 'carried' && !M.latest.has(k)) carriedAbout.add(k); else if (p.kind === 'carried') carriedAbout.add(k); else its.add(k); }

    return { its, carriedAbout, scopeC, typesT, viaPrev, open86, open88, unknownMembers };
  }
  // ---- Task AN (the registrar's decision round of 2026-12-20; SDD-operator V-O1 as extended that day, (1)–(7); CV-O2,
  // CV-O3; UI-CONTRACT "The registrar's decision round of 2026-12-20"). Written by the judge (Claude, an agent) for Task
  // AN, at the direction of Aaron Damiano, registrar and product owner, relayed by the SDD orchestrator. The old model's
  // clauses keep judging the keys and states where the ruling leaves them as they were; what a ruling decides is judged
  // under the RC.an… clauses, which admit only the ruled outcome, and the model then follows the page there
  const anc = (k, n = 1) => { ex.an ||= {}; ex.an[k] = (ex.an[k] || 0) + n; };
  const SAVE_NAME = () => (PROJECT ? 'Save SDD to project' : 'Save SDD');
  /** Task AN (Q-M8-13 A; CV-O3 "A carried item that a merge or split reopens"): key → { kind: 'merge', W, S, e } |
   *  { kind: 'split', W, e } | { kind: 'unknown', why } for each carried attribute with no decision in this session
   *  (reconsidered or not, a cleared decision included) that R-S39, applying the merges and splits standing, moves to open:
   *  its carried record is about the thing a determined merge takes away (the merge's text first), or a split moves it.
   *  A merge in a chain, one whose thing R-S39's view does not know, a merge the session did not model, and a split of
   *  another thing than the carried record's (a reply's thing, a relabelled split) are 'unknown': not judged, counted. */
  function reopenModel() {
    const out = new Map(); out.v2 = new Set();
    // Task AR (fourth settlement V2, AP-Q1): a carried attribute with no decision whose carried record is about `record` or
    // null, moved by a split, is not reopened (R-S39 never moves it to open: it is not about the thing split)
    for (const k of slotKeys) { if (!zAttr(k) || M.dec.has(k)) continue; const cm = carriedOf(k); if (!cm || !cm.acceptance || (typeof cm.about === 'string' && cm.about !== 'record')) continue;
      if (M.made.some((z) => z.kind === 'split' && z.moved.includes(k))) out.v2.add(k); }
    const cands = slotKeys.filter((k) => { if (!zAttr(k) || M.dec.has(k)) return false; const cm = carriedOf(k); return !!(cm && cm.acceptance && typeof cm.about === 'string' && cm.about !== 'record'); });
    if (!cands.length) return out;
    const ents = M.made.filter((e) => e.kind === 'merge'); const away = new Map(), unsureK = new Set(), undetK = new Map(); let unsureAll = !!M.mergeUnmodelled; out.undet = new Map(); // Task AO (S5): key → the undetermined merge
    for (const e of ents) { const [A, B] = mergeThings(e); if (!A || !B || B === 'ambiguous') { unsureAll = true; continue; }
      const mark = () => { for (const T of [A, B]) if (T.known) unsureK.add(T.known); };
      if (ents.some((z) => z !== e && mergeThings(z).some((u) => u && u !== 'ambiguous' && (sameThing(u, A) || sameThing(u, B))))) { mark(); continue; }
      const vA = heldView(A), vB = heldView(B); if (!vA || !vB || vA.res === '?' || vB.res === '?') { mark(); continue; }
      if (vA.rejType || vB.rejType || vA.res !== true || vB.res !== true || (vA.ref && vB.ref)) { for (const T of [A, B]) if (T.known) undetK.set(T.known, e); if (vA.rejType || vB.rejType) out.rejTypeUndet = (out.rejTypeUndet || 0) + 1; continue; } // undetermined: not reopened, the carried text stays, recorded for S5. Task AR (J-M8-19 withdrawn, settled A by the text, 2026-12-21): a rejected type's referent is not written, so its reference does not resolve and the survivor is undetermined (CV-O2); S5 applies to it as well. Until Task AR it was F3's alone, its carried presentation not judged
      const S = vA.ref !== vB.ref ? (vA.ref ? A : B) : ruleNotRef(A, B, vA, vB, candKey); const W = S === A ? B : A; if (W.known) away.set(W.known, { W, S, e }); }
    for (const k of cands) { const K = carriedOf(k).about;
      if (unsureAll) { out.set(k, { kind: 'unknown', why: 'a merge the session did not model' }); continue; }
      if (away.has(K)) { out.set(k, { kind: 'merge', ...away.get(K) }); continue; }
      if (unsureK.has(K)) { out.set(k, { kind: 'unknown', why: 'a merge of its thing in a chain, or not known to R-S39\'s view' }); continue; }
      const sp = M.made.filter((z) => z.kind === 'split' && z.moved.includes(k)); if (!sp.length) { if (undetK.has(K)) out.undet.set(k, undetK.get(K)); continue; }
      const own = sp.filter((z) => z.known && !z.thing && z.from === K);
      if (own.length === 1 && sp.length === 1) { out.set(k, { kind: 'split', W: { known: K }, e: own[0] }); continue; }
      // Task AR (fourth settlement V2): a split of another thing, into which no merge of the session puts the carried record's
      // thing, does not reopen it (R-S39 refuses to move it; the save is refused on that split). Until Task AR: unknown
      // (19c068c2, 116cde0 session 152: a reply's t1 that is, or that a reply gives as, the referent of the type K: a save made
      // now may write it as K, the thing the carried record is about. That case stays 'unknown', counted, as before Task AR)
      if (!own.length && sp.length === 1) { const mb = membersOf(splitThing(sp[0]));
        const refK = typeSlots.has(K) && (mb.mem.some((u) => sameThing(effRef(K), u)) || [...M.rpBySha.values()].some((rp) => (rp.obj.mappings || []).some((m) => m.key === K && mb.mem.some((u) => sameThing(thingOfRef(m.referent, rp), u)))));
        if (refK) { out.v2RefK = (out.v2RefK || 0) + 1; anc('arV2RefK'); }
        else if (!mb.unknown && !mb.mem.some((U) => sameThing({ known: K }, U))) { out.v2.add(k); continue; } }
      out.set(k, { kind: 'unknown', why: own.length ? 'two splits move it' : 'a split of another thing than its carried record\'s moves it' }); }
    return out;
  }
  const reoKind = (rm, k) => { const r = rm.get(k); return r && r.kind !== 'unknown' ? r.kind : null; };
  /** CV-O3's exact text for a reopened item, or null when a thing's description is not known to the model. */
  const reopenText = (k, r) => { const n = carriedOf(k).acceptance.by; const th = zDesc(r.W); if (!th) return null; const save = SAVE_NAME();
    if (r.kind === 'merge') { const sv = zDesc(r.S); if (!sv) return null; return norm(`Open after the merge: the previous SDD's acceptance by ${n} is about ${th}, which the merge puts into ${sv}. A carried mapping is saved only as it was, so ${save} lists this item as open. It is included in the next Build prompt: decide it on a reply that covers it, or undo the merge to keep the carried acceptance.`); }
    return norm(`Open after the split: the previous SDD's acceptance by ${n} is about ${th}, and the split moves this field to a new thing. A carried mapping is saved only as it was, so ${save} lists this item as open. It is included in the next Build prompt: decide it on a reply that covers it, or clear the split to keep the carried acceptance.`); };
  /** Task AN (Q-M8-13 A): the item clauses at an observation that decTextsOk judges: the text and data-reopened (exactly
   *  while reopened), the cells, node and outcome (they agree), and no attribution. Returns the keys the old clause "the
   *  decisions shown are exactly those held" passes over (reopened, or unknown to the model). */
  function anReopenItems(obs, what) {
    const rm = reopenModel(); const skip = new Set(); const pv = previewOf(obs); const save = SAVE_NAME();
    for (const it of obs.items) { const r = rm.get(it.key);
      if (r && r.kind === 'unknown') { skip.add(it.key); anc('reopenUnknown'); continue; }
      if (!r) { if (zAttr(it.key)) ok(P1, c1, RC.anReopenText, !it.reopened && !/^Open after the (merge|split):/.test(it.dec), `${what}: ${it.key}, not reopened (${M.dec.has(it.key) ? 'decided in this session' : carriedOf(it.key) ? 'carried, its thing taken by no determined merge and moved by no split' : 'not carried'}), has data-reopened ${JSON.stringify(it.reopened)} and reads ${JSON.stringify(it.dec)}`); continue; }
      skip.add(it.key); anc('reopenReached'); const want = reopenText(it.key, r); const kind = r.kind;
      const why = kind === 'merge' ? `its carried record is about ${thingName(r.W)}, which the merge at step ${r.e.step} (${r.e.desc}) puts into ${thingName(r.S)}` : `the split at step ${r.e.step} (${r.e.desc}) moves it`;
      if (!want) anc('reopenTextUnworded');
      ok(P1, c1, RC.anReopenText, it.reopened === kind && (want ? it.dec === want : it.dec.startsWith(`Open after the ${kind}: `)), `${what}: ${it.key} is reopened (${why}): data-reopened ${JSON.stringify(it.reopened)}, want ${JSON.stringify(kind)}; it reads ${JSON.stringify(it.dec)}${want ? `, want ${JSON.stringify(want)}` : ''}`);
      const bad = []; const vals = obs.uat?.itemValues?.[it.key] || null; const wantSrc = `The carried value is not saved after the ${kind}: ${save} lists it as open.`;
      const sel = (vals || []).flatMap((row) => row.slice(1).filter((c) => c[0] === 'selected'));
      if (!sel.length) bad.push('no Selected for saving cell'); for (const c of sel) if (c[1] !== 'Nothing selected.' || c[2] !== wantSrc) bad.push(`a Selected for saving cell ${JSON.stringify([c[1], c[2]])}, want ${JSON.stringify(['Nothing selected.', wantSrc])}`);
      const node = (obs.zobs?.figs || []).flatMap((f) => f.fields).find((x) => x.key === it.key);
      if (node && (node.status !== `open after the ${kind}` || !(node.aria || '').replace(/\s+/g, ' ').includes(`: open after the ${kind}. Describes `))) bad.push(`its field node ${JSON.stringify([node.status, node.aria])}, want the status "open after the ${kind}"`);
      if (pv.kind === 'save') { const oc = it.outcome; if (!oc || oc.head !== 'If saved now, this attribute mapping is listed as open.' || !oc.noteAfter) bad.push(`its outcome outside its details ${JSON.stringify(oc)}, want "If saved now, this attribute mapping is listed as open." then the preview note`); }
      ok(P1, c1, RC.anReopenAgree, !bad.length, `${what}: ${it.key} (reopened: ${why}): ${bad.join('; ')}`);
      const attr = [];
      if (/^(Accepted by|Rejected by|Carried\.|Reconsidering\.)/.test(it.dec)) attr.push(`it reads ${JSON.stringify(it.dec)}`);
      for (const c of sel) if (c[1] !== 'Nothing selected.') attr.push(`a Selected for saving cell reads ${JSON.stringify(c[1])} (${JSON.stringify(c[2])})`);
      if (node && /^(selected for saving|carried from the previous SDD)/.test(node.status || '')) attr.push(`its field node reads ${JSON.stringify(node.status)}`);
      if (it.outcome && /recorded (as you selected it|as carried)/.test(it.outcome.head || '')) attr.push(`its outcome reads ${JSON.stringify(it.outcome.head)}`);
      ok(P1, c1, RC.anReopenNoAttr, !attr.length, `${what}: ${it.key} (reopened: ${why}): ${attr.join('; ')}`);
      // Task AO (second settlement S4, option B): its Reconsider and Keep as carried lines, where those buttons are present
      { const ef = it.effects || {}; const b4 = [];
        for (const [f, w] of [['reconsider', aoLine('recon', kind)], ['keep', aoLine('keep', kind)]]) if (f in ef && ef[f] !== w) b4.push(`its ${f} line ${JSON.stringify(ef[f])}, want ${JSON.stringify(w)}`);
        if ('reconsider' in ef || 'keep' in ef) { anc('aoEffectReopenedJudged'); ok(P1, c1, RC.aoReopenEffect, !b4.length, `${what}: ${it.key} (reopened: ${why}): ${b4.join('; ')}`); } } }
    // Task AO (S4): Clear decision on a carried attribute with a decision in this session whose clearing would leave it
    // reopened (the model recomputed with that decision removed, so a decision that determines a merge counts as it should)
    if (M.made.some((z) => z.kind === 'merge' || z.kind === 'split')) for (const it of obs.items) { const k = it.key; const cm = carriedOf(k);
      if (!zAttr(k) || !M.dec.has(k) || !it.effects || !('clear' in it.effects) || !cm || !cm.acceptance || typeof cm.about !== 'string' || cm.about === 'record') continue;
      const r = aoIfCleared(k); if (!r) continue; if (r.kind === 'unknown') { anc('aoClearUnknown'); continue; } anc('aoClearJudged');
      ok(P1, c1, RC.aoReopenEffect, it.effects.clear === aoLine('clear', r.kind), `${what}: ${k}, ${M.dec.get(k).d === 'accept' ? 'accepted' : 'rejected'} in this session, would be reopened by the ${r.kind} at step ${r.e.step} (${r.e.desc}) were its decision cleared: its Clear decision line ${JSON.stringify(it.effects.clear)}, want ${JSON.stringify(aoLine('clear', r.kind))}`); }
    // Task AR (fourth settlement V2, AP-Q1): a carried attribute with no decision that a split moves, though R-S39 refuses to
    // move it (its carried record about `record`, null, or another thing not merged into the thing split): not reopened,
    // its carried text unchanged, no `— (—)`
    for (const it of obs.items) { if (!rm.v2?.has(it.key)) continue; anc('arV2Judged'); const k = it.key; const want = expectDec(k); const bad = [];
      if (it.reopened) bad.push(`data-reopened ${JSON.stringify(it.reopened)}`); if (it.dec !== want) bad.push(`it reads ${JSON.stringify(it.dec)}, want ${JSON.stringify(want)}`);
      if (/— \(—\)/.test(it.dec || '')) bad.push('a thing given as — (—)');
      ok(P1, c1, RC.arV2, !bad.length, `${what}: ${k} (carried about ${JSON.stringify(carriedOf(k).about)}; moved by the split ${M.made.filter((z) => z.kind === 'split' && z.moved.includes(k)).map((z) => z.desc).join(', ')}): ${bad.join('; ')}`);
      skip.add(k); }
    // Task AO (second settlement S5, option B): a carried attribute with no decision about a thing of an undetermined merge
    for (const it of obs.items) { const e = rm.undet?.get(it.key); if (!e || rm.has(it.key)) continue; anc('aoUndetJudged'); const k = it.key; const bad = [];
      if (it.reopened) bad.push(`data-reopened ${JSON.stringify(it.reopened)}`);
      const sel = (obs.uat?.itemValues?.[k] || []).flatMap((row) => row.slice(1).filter((c) => c[0] === 'selected'));
      if (!sel.length) bad.push('no Selected for saving cell'); for (const c of sel) if (c[1] === 'Nothing selected.' || c[2] !== AO_CARRIED_SRC) bad.push(`a Selected for saving cell ${JSON.stringify([c[1], c[2]])}, want the carried value with ${JSON.stringify(AO_CARRIED_SRC)}`);
      const node = (obs.zobs?.figs || []).flatMap((f) => f.fields).find((x) => x.key === k); const wantSt = isRecon(k) ? ZV.RECON : ZV.CARRIED;
      if (node && node.status !== wantSt) bad.push(`its field node ${JSON.stringify(node.status)}, want ${JSON.stringify(wantSt)}`);
      const ef = it.effects || {}; for (const [f, w] of [['reconsider', AO_RECON_CARRIED], ['keep', AO_KEEP_CARRIED()]]) if (f in ef && ef[f] !== w) bad.push(`its ${f} line ${JSON.stringify(ef[f])}, want ${JSON.stringify(w)}`);
      if (it.outcome && it.outcome.head === 'If saved now, this attribute mapping is listed as open.') bad.push(`its outcome ${JSON.stringify(it.outcome.head)}`);
      ok(P1, c1, RC.aoUndet, !bad.length, `${what}: ${k}, carried with no decision, about ${carriedOf(k).about}, a thing of the merge ${e.desc} at step ${e.step}, whose survivor is undetermined: ${bad.join('; ')}`); }
    return skip;
  }
  // Task AO (second settlement S4, option B; CV-O2 Controls and effect lines): the reopened lines, and the carried ones
  const aoLine = (which, how) => { const save = SAVE_NAME(); const u = how === 'merge' ? 'the merge is undone' : 'the split is cleared';
    if (which === 'recon') return `Marks this attribute mapping for a new decision. Nothing changes while the ${how} stands: ${save} lists this attribute mapping as open. If ${u} before you decide, the carried value is what will be saved unless you decide again, and the next Build prompt includes it.`;
    if (which === 'keep') return `Stops reconsidering. Nothing changes while the ${how} stands: ${save} lists this attribute mapping as open, and the next Build prompt includes it. If ${u} before you decide, the carried value, with its acceptance, is saved again.`;
    return `Undoes your decision in this session. While the ${how} stands, the carried value is not saved: ${save} lists this attribute mapping as open.`; };
  const AO_RECON_CARRIED = 'Opens this attribute mapping for a new decision. Next: build a replacement prompt, then check the reply. Until you decide, the carried value stays selected.';
  const AO_KEEP_CARRIED = () => `Stops reconsidering: the carried value, with its acceptance, stays selected, and what ${SAVE_NAME()} records does not change.`;
  const AO_CARRIED_SRC = "The previous SDD's value, carried. This is not a new acceptance.";
  /** Task AO (S4): the reopening an item with a decision would have were that decision cleared (null when none). */
  const aoIfCleared = (k) => { const keep = M.dec; M.dec = new Map([...keep].filter(([x]) => x !== k)); try { return reopenModel().get(k) || null; } finally { M.dec = keep; } };
  /** Task AN (Q-M8-13 A, CV-O3 Undo): after Undo merge or Clear decision on a split, each item the act ended the reopening of,
   *  with no decision in this session, reads its carried text again with no data-reopened. `rm0` the model before the act. */
  function anUndone(rm0, what) {
    const rm1 = reopenModel();
    for (const [k, r] of rm0) { if (r.kind === 'unknown' || M.dec.has(k) || rm1.has(k)) continue; const it = o.items.find((z) => z.key === k); if (!it) continue; anc('undoneJudged');
      ok(P1, c1, RC.anReopenUndo, !it.reopened && it.dec === expectDec(k), `${what}: ${k}, reopened by the ${r.kind} before the act and no longer, reads ${JSON.stringify(it.dec)} (data-reopened ${JSON.stringify(it.reopened)}); want ${JSON.stringify(expectDec(k))}`); }
  }
  /** Task AN (P-Q1; CV-O2 "Undo merge while a split depends on it"): the splits that depend on merge e, in the order made,
   *  each with the attributes e brought to it, or null when a merge is not modelled. A split depends on e when it stands,
   *  was made after e, and moved an attribute whose proposal currently shown is about a thing that, were e undone, would
   *  not be in one group with the thing the split splits (groups by the merges made and not undone). */
  function anDeps(e) {
    if (M.mergeUnmodelled) return null; const ms = M.made.filter((z) => z.kind === 'merge'); const pairs = ms.map(mergeThings);
    if (pairs.some((p) => !p[0] || !p[1] || p[1] === 'ambiguous')) return null;
    const others = pairs.filter((p, i) => ms[i] !== e);
    const group = (T) => { const mem = [T]; for (let grew = true; grew;) { grew = false; for (const [a, b] of others) { const ia = mem.some((u) => sameThing(u, a)), ib = mem.some((u) => sameThing(u, b)); if (ia && !ib) { mem.push(b); grew = true; } else if (ib && !ia) { mem.push(a); grew = true; } } } return mem; };
    const iE = M.made.indexOf(e); const out = [];
    for (const z of M.made) { if (z.kind !== 'split' || M.made.indexOf(z) < iE) continue; const g = group(splitThing(z));
      const brought = z.moved.filter((k) => { const u = aboutNow(k); return !!u && !g.some((U) => sameThing(U, u)); }); if (brought.length) out.push({ z, brought }); }
    return out;
  }
  /** Task AN: around an Undo merge or a split's Clear decision: the reopened items and each merge's dependent splits before
   *  it; after it, a split whose merge was undone while it depended on it is marked (RC.anUndoNoRefuse at the saves), and
   *  the items whose reopening ended are judged (RC.anReopenUndo). */
  const anBeforeUndo = () => ({ rm: reopenModel(), deps: new Map(M.made.filter((z) => z.kind === 'merge').map((z) => [z, anDeps(z)])) });
  const anAfterUndo = (pre, e, what) => { if (e && e.kind === 'merge') { const d = pre.deps.get(e); if (d && d.length) { anc('undoneWithDependentSplit'); for (const x of d) x.z.anOrphan = true; } } anUndone(pre.rm, what); };
  const anPerms = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => anPerms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
  /** Task AN: the merge notes' Undo merge (P-Q1), and the known survivors of merges made in two sections (Q-M8-7 A). */
  function anNoteChecks(obs, what) {
    for (const n of obs.mergeNotes) { const e = M.made.find((z) => z.kind === 'merge' && z.P === pairKey(n) && z.sec === n.sec); if (!e) { anc('undoNoModel'); continue; }
      const deps = anDeps(e); if (!deps) { anc('undoUnknown'); continue; } anc('undoJudged'); if (deps.length) anc('undoDepends');
      const bad = [];
      if (n.undoOff !== deps.length > 0) bad.push(`Undo merge is ${n.undoOff ? 'disabled' : 'enabled'}`);
      if (deps.length) { const d = deps[0]; const sk = slotKeys.filter((k) => d.brought.includes(k)); /* Task AO (S7): skeleton order */ const names = zvNames(sk, sk, zNames()); const B = n.blocked;
        const g = B && /^This merge cannot be undone while the split that moved (.+) stands\. Clear decision on that split first, then Undo merge\.$/.exec(B.text);
        if (!B) bad.push('no undo-merge-blocked text');
        else { if (!g || g[1] !== zvJoin(names)) bad.push(`the text ${JSON.stringify(B.text)}, want the fields ${JSON.stringify(names)}, in skeleton order (second settlement S7), in CV-O2's sentence`);
          if (B.link !== 'Go to the split') bad.push(`the link ${JSON.stringify(B.link)}`); if (!B.described) bad.push('Undo merge is not described by it'); if (!B.afterEffect) bad.push('it is not after the effect line'); } }
      else if (n.blocked) bad.push(`the blocked text ${JSON.stringify(n.blocked.text)} with no split depending on the merge`);
      ok(P1, c1, RC.anUndoBlocked, !bad.length, `${what}: the merge ${e.desc} made in reply ${e.sec.slice(0, 8)} at step ${e.step}: ${deps.length ? `the split ${deps[0].z.desc} (step ${deps[0].z.step}) depends on it, through ${JSON.stringify(deps[0].brought)}` : 'no split depends on it'}: ${bad.join('; ')}`); }
    // Q-M8-7 A: its block in each section where it holds a merge note offers CV-O2's acts
    for (const K of anSurvivors2(obs)) for (const b of obs.blocks.filter((z) => z.known && z.id === K && !z.splitFrom && !z.mergedInto && obs.mergeNotes.some((n) => n.sec === z.sec && n.blk && n.blk.known && n.blk.id === K))) {
      anc('q87ActsJudged'); const miss = ['Merge with…', 'Reject thing'].filter((t) => !b.allButtons.includes(t) || (M.name && !b.buttons.includes(t)));
      ok(P1, c1, RC.anQ87Acts, !miss.length, `${what}: the known survivor ${K}, merges shown on its blocks in ${JSON.stringify([...new Set(obs.mergeNotes.filter((n) => n.blk && n.blk.known && n.blk.id === K).map((n) => n.sec?.slice(0, 8)))])}: its block in reply ${b.sec?.slice(0, 8)} ${M.name ? 'offers no enabled' : 'has no'} ${JSON.stringify(miss)} (buttons ${JSON.stringify(b.allButtons)})`); }
  }
  /** The known things that hold a merge note on their blocks in two or more sections (Q-M8-7's state). */
  const anSurvivors2 = (obs) => { const per = new Map(); for (const n of obs.mergeNotes) if (n.blk && n.blk.known && !n.blk.splitFrom) per.set(n.blk.id, new Set([...(per.get(n.blk.id) || []), n.sec])); return [...per].filter(([, s]) => s.size >= 2).map(([K]) => K); };
  /** Task AN (Q-M8-6 C, Q-M8-8 A; CV-O2 "Reject thing follows what would be saved"): Reject thing's scope on block b as
   *  ruled. Returns the items rejected (its), reconsidered (recon), (c), those whose reopening the model does not know
   *  (unsure), and the attributes (b) reaches. Not computed (null) when the membership is unknown (Task J's lenient form). */
  function rtScopeAN(b, blocks) {
    const rm = reopenModel(); const its = new Set(), recon = new Set(), c = new Set(), unsure = new Set(), bReach = new Set(), already = new Set(); const typesA = new Set();
    const noDecCarried = (k) => { const cm = carriedOf(k); return !M.dec.has(k) && !!(cm && cm.acceptance); };
    const place = (k) => { if (noDecCarried(k) && !M.latest.has(k)) recon.add(k); else its.add(k); };
    if (b.splitFrom) { const old = rtScope(b, blocks); // the split's new thing: (b) as before, but a carried attribute with no decision is about its carried record's thing, never the new thing
      for (const k of [...old.its, ...old.carriedAbout]) { if (zAttr(k) && noDecCarried(k)) continue; bReach.add(k); place(k); }
      return { its, recon, c, unsure, bReach, typesA, unknownMembers: old.unknownMembers }; }
    if (!b.id) return null;
    const T = b.known ? { known: b.id } : { report: b.report, id: b.id }; const mb = membersOf(T); if (mb.unknown) return { unknownMembers: true };
    const members = mb.mem; const isMem = (u) => !!u && members.some((U) => sameThing(u, U));
    const splitOfMember = (z) => members.some((U) => (U.known ? z.splitFrom === U.known : z.splitFrom === U.id && z.sec === U.report));
    const moved = new Set(blocks.filter((z) => z.splitFrom && splitOfMember(z)).flatMap((z) => z.items));
    for (const z of M.made) if (z.kind === 'split' && members.some((U) => sameThing(splitThing(z), U))) for (const k of z.moved) moved.add(k);
    for (const X of slotKeys) if (typeSlots.has(X) && isMem(effRef(X))) typesA.add(X); // (a), through a merge as well (Q-M8-8 A)
    for (const k of slotKeys) if ((ENDS.get(k) || []).some((x) => typesA.has(x))) c.add(k); // (c), likewise
    const carriedAboutMem = (cm) => typeof cm.about === 'string' && cm.about !== 'record' && (isMem({ known: cm.about }) || (typeSlots.has(cm.about) && isMem(effRef(cm.about))));
    for (const k of slotKeys) { if (typeSlots.has(k) || moved.has(k) || c.has(k)) continue;
      if (noDecCarried(k) && zAttr(k)) { const r = rm.get(k); if (!carriedAboutMem(carriedOf(k))) continue; if (r && r.kind === 'unknown') { unsure.add(k); continue; } if (r) continue; bReach.add(k); place(k); continue; } // by its carried record; a reopened one is written open, not reached
      // Task AR (T1 harness fix, scope from the wrong reply): a decided attribute is about what the proposal currently shown
      // for it says (CV-O2 "The proposal shown for an item"): an accepted one, the reply it was accepted on; a rejected one,
      // the latest validated reply that covers it ("a rejected item included"). Until Task AR a rejected item's `about` was
      // taken from the reply it was rejected on, so Reject thing on an earlier section's reply thing was taken to reach it
      // (judge-ap s47, s50, s63; bf82236 s123's S9 case: m8/judge-ap/defects)
      const d = M.dec.get(k); const sh = d && d.reply ? (d.d === 'accept' ? d.reply : (M.latest.get(k) || d.reply)) : null; if (d && d.d === 'reject' && sh && sh !== d.reply && sh.rp?.sha !== d.reply.rp?.sha) anc('arRejectedAboutLatest');
      const about = sh ? thingOfRef(sh.m?.about, sh.rp) : null;
      if (d && d.reply ? isMem(about) : members.some((U) => isAboutT(k, U))) { if (d && d.d === 'reject') { already.add(k); continue; } bReach.add(k); place(k); } } // already rejected: a save writes nothing for it (Task AN: left, or rejected again)
    for (const X of typesA) place(X);
    return { its, recon, c, unsure, bReach, already, typesA, unknownMembers: false };
  }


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
  // S-Q1 follow-up (f1168fb, CV-O2 Details): a class or relation in the details is two quoted elements, "the CURIE as the SDD
  // or reply holds it and the label as the term list gives it"; never one quoted element for the pair, "which no artifact
  // holds" (so the one-element form admitted from e07c93b is gone: such a quote is not reliance-set text and fails below).
  const RC_PAIR = 'V-O3 (CV-O2 Details, S-Q1 follow-up 2026-12-18): in a detail line, a class or relation is its CURIE and the term list\'s label for it, two quoted elements; `(No relation)` follows `sdd:NoRelation` only';
  const v3 = (obs) => {
    zChecks(obs, `step ${step}`); // Task Z: V-O1's UAT-3 clauses, the model holding every act made
    if (PROJECT) return; // V-O3 is judged on the file-mode sessions; a project session's tree and status texts are not in its fixed list
    for (const t of obs.texts) {
      if (t.q) { if (!corpus.has(t.t) && !corpus.has(t.raw) && !thingKeysIn(t.t) && !corpus.has(norm(t.raw)) && !(t.row && (cs6Grounded(t.t) || PAGE_MESSAGES.includes(t.t) || /^(E-ACC-[A-Z-]+|R-S\d+)$/.test(t.t)))) { ex.quotedMissing[t.t.slice(0, 120)] = (ex.quotedMissing[t.t.slice(0, 120)] || 0) + 1; fail(P3, c3, 'a quoted text is a substring of the reliance set', t.t.slice(0, 200)); } else pass(P3, c3, 'a quoted text is a substring of the reliance set'); continue; }
      if (!fixedOk(t.t, staticTexts) && !grounded(t)) { ex.unknown[t.t.slice(0, 200)] = (ex.unknown[t.t.slice(0, 200)] || 0) + 1; ex.unknownHtml[t.t.slice(0, 200)] ||= t.html; fail(P3, c3, 'an unquoted text is fixed UI text or RV-O1 vocabulary', t.t.slice(0, 200)); } else pass(P3, c3, 'an unquoted text is fixed UI text or RV-O1 vocabulary');
      if (FORBIDDEN.test(t.raw)) ok(P3, c3, 'PR-O4(b) words outside quoted elements only in decision texts', t.dec, t.t);
    }
    for (const d of obs.detailPairs || []) {
      if ('noRel' in d) ok(P3, c3, RC_PAIR, d.noRel === 'sdd:NoRelation', `(No relation) after ${d.noRel}: ${d.line}`);
      else ok(P3, c3, RC_PAIR, corpus.has(d.curie) && termLabel(d.curie) === d.label, `${d.curie} (${d.label}): the term list's label is ${JSON.stringify(termLabel(d.curie) ?? null)}: ${d.line}`);
    }
    ok(P3, c3, 'no element created from a paste (markup)', obs.marks === 0 && obs.srcMarks === 0 && !obs.pwned && obs.handlers === 0, { marks: obs.marks, srcMarks: obs.srcMarks, pwned: obs.pwned, handlers: obs.handlers });
  };
  const decTextsOk = (obs, what) => {
    const anSkip = anReopenItems(obs, what); // Task AN (Q-M8-13 A): a reopened item's text is judged there; an item whose reopening the model does not know, nowhere (counted)
    anNoteChecks(obs, what); // Task AN (P-Q1, Q-M8-7 A)
    for (const it of obs.items) { if (anSkip.has(it.key)) { anc('oldDecTextPassedOver'); continue; } const want = expectDec(it.key); ok(P1, c1, 'the decisions shown are exactly those held', it.dec === want, `${what}: ${it.key} reads ${JSON.stringify(it.dec)}, held ${JSON.stringify(want)}`); }
    ok(P1, c1, 'acceptorName changes only on the name act', obs.name === M.name, `${what}: name field ${JSON.stringify(obs.name)}, held ${JSON.stringify(M.name)}`);
    for (const it of obs.items) if (it.chooser) { const want = M.rel.get(it.key) ?? ''; ok(P1, c1, 'relations change only on the Relation act', it.chooser.value === want || (want !== '' && it.chooser.value === '' && it.cleared), `${what}: ${it.key} chooser ${JSON.stringify(it.chooser.value)}, held ${JSON.stringify(want)}; the model's last clearing of it: ${M.relGone?.get(it.key) ?? 'none'}; carried relation ${JSON.stringify(carriedOf(it.key)?.relation ?? null)}; decision ${JSON.stringify(it.dec)}`); if (want !== '' && it.chooser.value === '' && it.cleared) M.rel.delete(it.key); }
    for (const [ref, shown] of Object.entries(stateOf(obs).conf)) { const c = M.conf.get(ref); const want = c ? CONFIRMED(c.by) : null; if (want || shown) ok(P1, c1, 'confirmations change only on Confirm assessed', shown === want, `${what}: ${ref} confirmation ${JSON.stringify(shown)}, held ${JSON.stringify(want)}`); }
    adopt(obs, `check ${what}`);
    rulingsCheck(obs, what); noteJudge(obs, what);
  };
  // Task F: the registrar's rulings of 2026-12-14, judged at every observation that decTextsOk judges
  // the merge's pair and its survivor's name: a determined note names it (`{a} and {b} will be saved as {survivor}.`); an
  // undetermined one (Q-M7-3 B) names none, and its survivor is the thing whose block shows it (CV-O2 "The block that shows
  // the merge"; UI-CONTRACT: "the note is inside the thing block CV-O2 names")
  const chainNotPlaced = new Set(); // Task N: the chain notes pairOf does not place (counted once per text)
  const pairOf = (n) => { const q = n.quoted || []; if (q.length < 2) return null; const [a, b] = q; const bid = n.blk?.id;
    if (q.length === 2) { if (bid !== a && bid !== b) return null; return { away: bid === a ? b : a, surv: bid, sv: null, sec: n.sec }; }
    const sv = q[2]; let away, surv; if (bid === a || bid === b) { surv = bid; away = bid === a ? b : a; } else if (sv === a || sv === b) { surv = sv; away = sv === a ? b : a; }
    // Task N (V-O m8-n-b session 113): a determined note shown on a block that is neither of its two things, whose key is
    // neither's, and one of whose things another standing merge made in the same section also names, is a chain's note
    // (there: th:…/a~1b~0c with t3, then with t1, both notes on t1's block, both saved as t1's type's key). Until Task N the
    // reply's thing was taken as its survivor (t3), and the known thing's merged-into note in a later reply, which names the
    // chain's block (t1), failed. Which {id} that note names in a chain is Q-M8-2 as extended (K-Q2): not placed, counted
    else if (M.made.some((z) => z.kind === 'merge' && z.sec === n.sec && !([z.aId, z.bId].includes(a) && [z.aId, z.bId].includes(b)) && [z.aId, z.bId].some((u) => u === a || u === b))) { if (!chainNotPlaced.has(n.text)) { chainNotPlaced.add(n.text); ex.chainNoteNotPlaced = (ex.chainNoteNotPlaced || 0) + 1; } return null; }
    else if (/^t\d+$/.test(a) !== /^t\d+$/.test(b)) { surv = /^t\d+$/.test(a) ? a : b; away = surv === a ? b : a; } else return null; return { away, surv, sv, sec: n.sec }; };
  // Task G (G2) judged a note of two things of one reply by R-S39 rules (1) and (4) once a mapping accepted on that reply
  // named each thing, and took the issued scenes' type key before that (not judged). Task J replaces it by CV-O2 as revised
  // 2026-12-14 (Q-M7-3, option B): "A merge's saved survivor is determined when a save made now would write both things the
  // merge names as things of its act before its merges and splits, and SDD R-S39's survivor rules tell them apart: each of
  // the two references resolves (SDD R-S39: a reply's thing when an item accepted in this session on that reply names it,
  // as its `about` or as its `referent`; a known thing when the save carries it or an item accepted in this session names
  // it again), and the two are not the referents of two types. The survivor is then the thing those rules keep by the
  // decisions held (a referent being the referent of a type accepted in this session, or of a carried type the save
  // carries), with the key R-S39 assigns it. Otherwise the survivor is undetermined." SDD R-S39 *Merge*: "(1) a referent
  // survives a thing that is not one, … a referent's key being its type's; (2) a thing of the previous SDD survives a new
  // one; (3) of two things of the previous SDD, the one whose `acceptance.at` is earlier …, then the one whose key is
  // earlier in key order; (4) of two new things, the one earlier in key-assignment order: the earlier candidate key, then
  // the earlier report sha256, then the earlier id"; *Keys*: "A thing that is not a referent is keyed `th:` + the first of
  // its evidence keys in key order" (`#n` appended when taken: a `#n` suffix is admitted after a candidate key).
  const heldNotes = (obs) => obs.mergeNotes.map((n) => { const q = n.quoted || []; return q.length >= 3 ? { n, a: q[0], b: q[1], S: q[2] } : null; }).filter(Boolean);
  const chained = (all, x) => all.some((y) => y !== x && [y.a, y.b].some((z) => (z === x.a || z === x.b) && (!isTid(z) || y.n.sec === x.n.sec)));
  const replyThing = (sec, id) => (M.rpBySha.get(sec)?.obj?.things || []).find((t) => t.id === id) || null;
  const firstKey = (ev) => [...ev].sort()[0];
  const accOn = (k, report) => { const d = M.dec.get(k); return d?.d === 'accept' && d.reply?.rp?.sha === report; };
  // a merge act's two things: the block whose Merge with… was pressed, and the thing chosen (the dialog's label: an id or a key)
  // the chosen thing: the dialog's radio value names a reply's thing as `r<k>:<id>`, k the k-th reply checked since the page
  // loaded (as the work file's tokens), else by the label alone (an id two replies give is then ambiguous)
  const mergeThings = (e) => { const A = e.aKnown ? { known: e.aId } : { report: e.aReport, id: e.aId };
    if (e.bRef) return [A, e.bRef.known ? { known: e.bId } : e.bRef.report ? { report: e.bRef.report, id: e.bId } : 'ambiguous']; // Task Z: the dialog names the chosen thing's reply (data-report) or the previous SDD (data-known)
    if (!isTid(e.bId)) return [A, { known: e.bId }];
    { const g = /^r(\d+):(.+)$/.exec(e.bValue || ''); if (g && g[2] === e.bId) { const z = pasteLog[(M.pasteBase || 0) + Number(g[1])]; if (z?.sha) return [A, { report: z.sha, id: e.bId }]; } }
    const cands = [...M.rpBySha.values()].filter((rp) => (rp.obj.things || []).some((t) => t.id === e.bId) && !(rp.sha === A.report && e.bId === A.id)).map((rp) => rp.sha);
    return [A, cands.length === 1 ? { report: cands[0], id: e.bId } : cands.includes(e.sec) && cands.length > 1 ? 'ambiguous' : cands.length ? 'ambiguous' : null]; };
  // R-S39's view of a thing by the decisions held: does it resolve, is it a referent, and its key as a referent
  function heldView(t) {
    if (!t.known) { const rp = M.rpBySha.get(t.report); if (!rp) return null; const ms = (rp.obj.mappings || []).filter(Boolean);
      const refM = ms.find((m) => m.referent === t.id && accOn(m.key, t.report));
      const rejType = ms.some((m) => m.referent === t.id && M.dec.get(m.key)?.d === 'reject');
      return { res: ms.some((m) => (m.about === t.id || m.referent === t.id) && accOn(m.key, t.report)), ref: !!refM, key: refM ? refM.key : null, rejType, ev: replyThing(t.report, t.id)?.evidence }; }
    const K = t.known; const accNamed = [...M.dec.values()].some((d) => d.d === 'accept' && d.reply?.m && (d.reply.m.about === K || d.reply.m.referent === K));
    const isType = typeSlots.has(K); const carriedType = isType && !!carriedOf(K) && !M.dec.has(K);
    const refAcc = [...M.dec.entries()].some(([k, d]) => d.d === 'accept' && typeSlots.has(k) && d.reply?.m?.referent === K);
    const rejType = isType && M.dec.get(K)?.d === 'reject';
    let res = accNamed || carriedType;
    // Task N (N-Q3, decided 2026-12-15): "the save carries it" is SDD R-S40's carried, judged before R-S39's merges and
    // splits, not "writes it to things": a thing (not a referent) is carried iff at least one attribute about it is still
    // a slot and every such attribute satisfies R-S17's R1 to R7 for itself (here: carriedOf, the slot unchanged), whether or
    // not that attribute is decided again in this session. Until Task N a thing whose every attribute was decided again
    // was not judged ('?', noteUncertain)
    if (!res && !isType) { const about = (M.prev?.mappings || []).filter((m) => m.about === K); const slots = about.filter((m) => slotKeys.includes(m.key));
      if ((M.prev?.things || []).some((x) => x.key === K) && slots.length && slots.every((m) => carriedOf(m.key))) res = true; }
    return { res, ref: carriedType || refAcc, key: K, rejType, at: (M.prev?.things || []).find((x) => x.key === K)?.acceptance?.at ?? null };
  }
  // R-S39 rules (2)-(4) between two things neither of which (1) tells apart; `cand` the candidate key of a new thing
  const ruleNotRef = (A, B, vA, vB, cand) => {
    if (!!A.known !== !!B.known) return A.known ? A : B; // (2)
    if (A.known) { const x = String(vA.at ?? ''), y = String(vB.at ?? ''); if (x !== y) return x < y ? A : B; return A.known < B.known ? A : B; } // (3)
    const cA = cand(A), cB = cand(B); if (cA !== cB) return cA < cB ? A : B; if (A.report !== B.report) return A.report < B.report ? A : B; return A.id < B.id ? A : B; }; // (4)
  const candKey = (T) => { const ev = replyThing(T.report, T.id)?.evidence; return Array.isArray(ev) && ev.length ? 'th:' + firstKey(ev) : null; };
  function noteJudge(obs, what) {
    const entries = M.made.filter((e) => e.kind === 'merge');
    // Task K phase 2a (K-Q2, decided 2026-12-15): a chain of merges (merges sharing a thing) is judged as a whole. Each
    // merge's determination is the single merge's (both references resolve, not two referents); every note of the chain
    // reads the neutral text while any is undetermined, and once all are, names one key, the same in every note of the
    // chain. Which key that is (the survivor of the chain, R-S39 Merge in array order) is not computed: counted
    // (chainKeyNotComputed). Which block holds an earlier merge's note, and the pointer's {id}, are Q-M8-2: not judged
    const chainOf = (e) => { const comp = [e]; for (let grew = true; grew;) { grew = false; for (const z of entries) { if (comp.includes(z)) continue; const tz = mergeThings(z).filter((u) => u && u !== 'ambiguous'); if (comp.some((c) => mergeThings(c).some((u) => u && u !== 'ambiguous' && tz.some((v) => sameThing(u, v))))) { comp.push(z); grew = true; } } } return comp; };
    const chainKeys = new Map();
    for (const n of obs.mergeNotes) {
      const q = n.quoted || []; const e = entries.find((z) => z.P === pairKey(n) && z.sec === n.sec);
      if (!e) { ex.noteNoModel = (ex.noteNoModel || 0) + 1; continue; }
      const [A, B] = mergeThings(e);
      if (!B || B === 'ambiguous') { ex.noteAmbiguous = (ex.noteAmbiguous || 0) + 1; continue; } // the dialog's label names an id that two replies give
      if (entries.some((z) => z !== e && mergeThings(z).some((u) => u && u !== 'ambiguous' && (sameThing(u, A) || sameThing(u, B))))) {
        const comp = chainOf(e);
        const why = []; const st = comp.map((z) => { const [x, y] = mergeThings(z); if (!x || !y || y === 'ambiguous') return null; const vx = heldView(x), vy = heldView(y); if (!vx || !vy || vx.res === '?' || vy.res === '?' || vx.rejType || vy.rejType) return null;
          why.push(vx.res !== true || vy.res !== true ? `${[[x, vx], [y, vy]].filter(([, v]) => v.res !== true).map(([u]) => thingName(u)).join(' and ')} does not resolve` : vx.ref && vy.ref ? 'two referents' : '');
          return vx.res === true && vy.res === true && !(vx.ref && vy.ref); });
        if (st.some((v) => v === null)) { ex.noteChain = (ex.noteChain || 0) + 1; continue; } // a merge of the chain not modelled or uncertain: not judged
        const q = n.quoted || []; const [a, b] = q; const allDet = st.every(Boolean); const steps = comp.map((z) => z.step).join(',');
        if (!allDet) { ex.chainNeutralJudged = (ex.chainNeutralJudged || 0) + 1;
          ok(P1, c1, RC.chainNote, n.text === NEUTRAL(a, b), `${what}: the note ${JSON.stringify(n.text)} in reply ${(n.sec || '').slice(0, 8)}, of a chain of ${comp.length} merges (steps ${steps}) of which ${st.filter((v) => !v).length} undetermined (${comp.map((z, i) => `${mergeThings(z).map((u) => thingName(u)).join(' + ')}: ${st[i] ? 'determined' : `undetermined, ${why[i]}`}`).join('; ')}): want ${JSON.stringify(NEUTRAL(a, b))}`); }
        else if (n.text === NEUTRAL(a, b) && comp.every((z) => obs.mergeNotes.some((m) => pairKey(m) === z.P && (m.quoted || []).length === 2))) { ex.chainNeutralAllDetermined = (ex.chainNeutralAllDetermined || 0) + 1; } // Task N (N-Q3): every note of a chain whose survivor a save made now would not write reads neutral; the chain's survivor is not computed, so this is counted, not judged
        else { ex.chainDeterminedJudged = (ex.chainDeterminedJudged || 0) + 1; ex.chainKeyNotComputed = (ex.chainKeyNotComputed || 0) + 1;
          const form = q.length === 3 && n.text === `${a} and ${b} will be saved as ${q[2]}.`;
          ok(P1, c1, RC.chainNote, form, `${what}: the note ${JSON.stringify(n.text)} of a chain of ${comp.length} merges (steps ${steps}), every one determined: want \`{a} and {b} will be saved as {survivor}.\``);
          if (form) { const ck = comp.map((z) => z.step).sort().join(','); (chainKeys.get(ck) || chainKeys.set(ck, new Set()).get(ck)).add(q[2]); } }
        continue; }
      const vA = heldView(A), vB = heldView(B);
      if (!vA || !vB) { ex.noteNoModel = (ex.noteNoModel || 0) + 1; continue; }
      if (vA.rejType || vB.rejType) { ex.noteRejectedType = (ex.noteRejectedType || 0) + 1; continue; } // F3 (E-ACC-THING-ACT at the save): not a survivor question
      if (vA.res === '?' || vB.res === '?') { ex.noteUncertain = (ex.noteUncertain || 0) + 1; continue; }
      const determined = vA.res === true && vB.res === true && !(vA.ref && vB.ref);
      const [a, b] = q; const want = determined ? null : NEUTRAL(a, b);
      ex[determined ? 'noteDetermined' : 'noteUndetermined'] = (ex[determined ? 'noteDetermined' : 'noteUndetermined'] || 0) + 1;
      // Task N (N-Q3, CV-O2 2026-12-15): a determined survivor that a save made now would not write to `things` gets the
      // neutral text. Whether it would is judged at the save (noteNeutralSave), so here a determined merge may read either
      const neutralDet = determined && n.text === NEUTRAL(a, b); if (neutralDet) ex.noteNeutralDetermined = (ex.noteNeutralDetermined || 0) + 1;
      const textOk = determined ? (q.length === 3 && n.text === `${a} and ${b} will be saved as ${q[2]}.`) || neutralDet : n.text === want;
      const namesOf = (T) => (T.known ? [...M.dec.entries()].filter(([, d]) => d.reply?.m && (d.reply.m.about === T.known || d.reply.m.referent === T.known)).map(([k, d]) => `${k} ${d.d}ed`) : (M.rpBySha.get(T.report)?.obj.mappings || []).filter((m) => m && (m.about === T.id || m.referent === T.id)).map((m) => `${m.key} ${M.dec.get(m.key) ? `${M.dec.get(m.key).d}ed on ${M.dec.get(m.key).reply?.rp?.sha?.slice(0, 8)}` : 'undecided'}`));
      ok(P1, c1, RC.noteText, textOk, `${what}: [mappings naming ${thingName(A)}: ${namesOf(A).join(', ') || 'none'}; naming ${thingName(B)}: ${namesOf(B).join(', ') || 'none'}] the note ${JSON.stringify(n.text)} in reply ${(n.sec || '').slice(0, 8)} (the merge of ${thingName(A)} and ${thingName(B)} at step ${e.step}): the survivor is
 ${determined ? 'determined' : `undetermined (${vA.res ? '' : `${thingName(A)} does not resolve; `}${vB.res ? '' : `${thingName(B)} does not resolve; `}${vA.ref && vB.ref ? 'both are referents of types' : ''})`.replace(/; \)$/, ')')}, want ${determined ? '`… will be saved as {survivor}.`' : JSON.stringify(want)}`);
      let S = null, why = '';
      if (determined) {
        if (vA.ref !== vB.ref) { S = vA.ref ? A : B; why = `rule (1): ${thingName(S)} is a referent`; }
        else { S = ruleNotRef(A, B, vA, vB, candKey); why = A.known && B.known ? 'rule (3)' : A.known || B.known ? 'rule (2)' : 'rule (4)'; }
        const vS = S === A ? vA : vB; const exp = S.known ? S.known : vS.ref ? vS.key : candKey(S);
        if (textOk && !neutralDet && exp) { ex.noteKeyJudged = (ex.noteKeyJudged || 0) + 1; ok(P1, c1, RC.noteKey, q[2] === exp || (!S.known && !vS.ref && q[2].startsWith(exp + '#')), `${what}: the note ${JSON.stringify(n.text)} in reply ${(n.sec || '').slice(0, 8)} names ${q[2]}; R-S39 gives ${exp} (${why}; ${thingName(A)} ${vA.ref ? 'referent' : 'not a referent'}, ${thingName(B)} ${vB.ref ? 'referent' : 'not a referent'})`); }
      }
      // the block that shows the merge: while undetermined, the thing R-S39's rules keep "applied to the replies as proposed"
      const propRef = (T) => (T.known ? typeSlots.has(T.known) : (M.rpBySha.get(T.report)?.obj.mappings || []).some((m) => m && m.referent === T.id));
      const pA = propRef(A), pB = propRef(B);
      if (pA && pB) { ex.noteQ82 = (ex.noteQ82 || 0) + 1; } // a pair of two referents: Q-M8-2, not judged
      else {
        const P = pA !== pB ? (pA ? A : B) : ruleNotRef(A, B, heldView(A), heldView(B), (T) => candKey(T));
        if (determined && !sameThing(S, P)) ex.noteQ82 = (ex.noteQ82 || 0) + 1; // a determined survivor that is another thing: Q-M8-2, found by data-testid alone
        else { ex.noteBlockJudged = (ex.noteBlockJudged || 0) + 1; const bk = n.blk;
          const on = bk && (P.known ? bk.known && bk.id === P.known : !bk.known && bk.id === P.id && bk.report === P.report && !bk.splitFrom);
          ok(P1, c1, RC.noteBlock, !!on, `${what}: the note ${JSON.stringify(n.text)} (merge made in reply ${(n.sec || '').slice(0, 8)}) is on the block ${bk ? `${bk.known ? 'known ' : ''}${bk.id}${bk.report && !bk.known ? ` of ${bk.report.slice(0, 8)}` : ''}${bk.splitFrom ? ` (Split from ${bk.splitFrom})` : ''}` : 'none'}; R-S39 applied to the replies as proposed keeps ${thingName(P)}`); }
      }
      // the Relation chooser on an attribute about either thing (two things of one reply, shown in that reply's section)
      if (!A.known && !B.known && A.report === B.report && A.report === n.sec) {
        const blkT = n.blk ? (n.blk.known ? { known: n.blk.id } : { report: n.blk.report, id: n.blk.id }) : null;
        for (const it of obs.items) { const k = it.key; if (it.sec !== n.sec || typeSlots.has(k) || ENDS.has(k) || !OWNER.has(k)) continue; if (!(it.dec === '' || it.dec.startsWith('Accepted by'))) continue;
          const p = proposalOf(k); if (!p || p.kind !== 'reply' || p.rp.sha !== n.sec || (p.m.about !== A.id && p.m.about !== B.id)) continue;
          const X = OWNER.get(k); if (M.dec.get(X)?.d === 'reject') continue;
          // Task K (V-O sessions 58, 101, 126, 177, 271): an attribute a split of A or B moved (a split of the thing that shows
          // the merge may move an attribute about the other) is about the split's new thing, not about a merged
          // thing, and "a split's new thing is no type's referent" (CV-O2 (b)), so it has the chooser (Relation: "per attribute
          // whose about names a thing other than its owning type's referent"). Until Task K the harness judged it by the
          // merge's rule, as if about A or B (Task J's 275 "should have no chooser" included such attributes)
          if (M.made.some((z) => z.kind === 'split' && !z.known && z.sec === n.sec && (z.from === A.id || z.from === B.id) && z.moved.includes(k))) { ex.chooserSplitMoved = (ex.chooserSplitMoved || 0) + 1;
            ok(P1, c1, "V-O1 (CV-O2 Split…, Relation): an attribute a split moved, about the split's new thing (no type's referent), has the Relation chooser", !!it.chooser, `${what}: ${k} (moved by a split of ${A.id} or ${B.id} in reply ${n.sec.slice(0, 8)}, owned by ${X}) has no Relation chooser`); continue; }
          // Task K (V-O sessions 22, 91, 93, 164): a pair of two referents as proposed, undetermined. Which block shows such a
          // merge is Q-M8-2 (open), and the chooser's rule turns on "the thing that shows the merge": not judged, counted
          // (K-Q3, answered 2026-12-15: open under Q-M8-2 as extended; either chooser outcome admitted)
          if (!determined && pA && pB) { ex.chooserQ82 ||= {}; const kk = `about ${sameThing(effRef(X), blkT) ? 'the' : 'not the'} thing that shows the merge: ${it.chooser ? 'chooser' : 'no chooser'}`; ex.chooserQ82[kk] = (ex.chooserQ82[kk] || 0) + 1; continue; }
          const none = determined ? (S && !S.known && (S === A ? vA : vB).ref && (S === A ? vA : vB).key === X) : sameThing(effRef(X), blkT);
          ex.chooserJudged = (ex.chooserJudged || 0) + 1;
          ok(P1, c1, RC.chooser, !!it.chooser === !none, `${what}: ${k} (about ${p.m.about}, owned by ${X}) ${it.chooser ? 'has' : 'has no'} the Relation chooser; the merge of ${A.id} and ${B.id} in reply ${n.sec.slice(0, 8)} is ${determined ? `determined, survivor ${thingName(S)}${none ? `, ${X}'s referent` : ''}` : `undetermined, shown on ${n.blk?.id}${none ? `, ${X}'s effective referent` : `; ${X}'s effective referent is ${thingName(effRef(X))}`}`}: want ${none ? 'none' : 'the chooser'}`); }
      }
    }
    for (const [ck, keys] of chainKeys) ok(P1, c1, RC.chainNote, keys.size === 1, `${what}: the determined notes of the chain of merges made at steps ${ck} name ${keys.size} keys ${JSON.stringify([...keys])}; want one, the chain survivor's`);
  }
  // At a save that downloads: each held merge note names as its survivor the key the SDD written gives the thing that
  // holds the union of both things' evidence (R-S39: "the survivor keeps its key … and takes the sorted union of both
  // evidences"). Not judged when no single written thing holds that union (a split moved evidence away, or neither thing
  // is named by a mapping and so is not written), or for a chain of merges.
  function noteVsSave(J, what) {
    const all = heldNotes(o); const things = J.things || [];
    // Task N (N-Q3, CV-O2 2026-12-15): a merge (not in a chain) whose survivor is determined reads the neutral text only when
    // the save does not write the survivor's key to `things` (it moves it to `retiredThings`, or drops it). Judged when the
    // survivor's key is exact: a known thing's key, or a referent's (its type's key); a new thing's `#n` is not computed
    const entries = M.made.filter((e) => e.kind === 'merge');
    for (const n of o.mergeNotes) { const q = n.quoted || []; if (q.length !== 2 || n.text !== NEUTRAL(q[0], q[1])) continue;
      const e = entries.find((z) => z.P === pairKey(n) && z.sec === n.sec); if (!e) continue; const [A, B] = mergeThings(e); if (!A || !B || B === 'ambiguous') continue;
      if (entries.some((z) => z !== e && mergeThings(z).some((u) => u && u !== 'ambiguous' && (sameThing(u, A) || sameThing(u, B))))) continue; // a chain: its survivor is not computed
      const vA = heldView(A), vB = heldView(B); if (!vA || !vB || vA.rejType || vB.rejType || vA.res !== true || vB.res !== true || (vA.ref && vB.ref)) continue;
      const S = vA.ref !== vB.ref ? (vA.ref ? A : B) : ruleNotRef(A, B, vA, vB, candKey); const vS = S === A ? vA : vB; const exp = S.known ? S.known : vS.ref ? vS.key : null;
      if (!exp) { ex.noteNeutralSaveNotJudged = (ex.noteNeutralSaveNotJudged || 0) + 1; continue; }
      ex.noteNeutralSaveJudged = (ex.noteNeutralSaveJudged || 0) + 1; if ((J.retiredThings || []).some((t) => t.key === exp)) ex.noteNeutralSurvivorRetired = (ex.noteNeutralSurvivorRetired || 0) + 1;
      ok(P1, c1, RC.noteNeutralSave, !things.some((t) => t.key === exp), `${what}: the note ${JSON.stringify(n.text)} in reply ${(n.sec || '').slice(0, 8)} is neutral, but its survivor is determined (${thingName(S)}, key ${exp}) and the SDD saved writes ${exp} to things`); }
    // Task N (J-M8-3; CV-O2, Q-M7-3 B: "`{survivor}` exactly the key that a save made now writes for the thing that
    // survives"; K-Q2 for a chain): a determined note, in a chain or not, names a key that the SDD written holds in
    // `things`. Until Task N the save was compared with a note only through the thing holding both evidences, which found
    // J-M8-3 by the coincidence of the reply's thing holding both; this states the clause directly. A neutral note names no
    // key and is not judged here
    for (const x of all) { ex.noteKeyWrittenJudged = (ex.noteKeyWrittenJudged || 0) + 1;
      ok(P1, c1, RC.noteKeyWritten, things.some((t) => t.key === x.S), `${what}: the note ${JSON.stringify(x.n.text)} in reply ${(x.n.sec || '').slice(0, 8)} names ${x.S}; the SDD saved writes no thing with that key (things ${JSON.stringify(things.map((t) => t.key)).slice(0, 400)}; retiredThings ${JSON.stringify((J.retiredThings || []).map((t) => t.key)).slice(0, 300)})`); }
    for (const x of all) {
      if (chained(all, x)) { ex.g2SaveNotJudged = (ex.g2SaveNotJudged || 0) + 1; continue; }
      const evOf = (id) => (isTid(id) ? replyThing(x.n.sec, id)?.evidence : ((M.prev?.things || []).find((t) => t.key === id)?.evidence));
      const ea = evOf(x.a), eb = evOf(x.b);
      if (!Array.isArray(ea) || !Array.isArray(eb)) { ex.g2SaveNotJudged = (ex.g2SaveNotJudged || 0) + 1; continue; }
      const E = [...new Set([...ea, ...eb])];
      const T = things.filter((t) => Array.isArray(t.evidence) && E.every((k) => t.evidence.includes(k)));
      if (T.length !== 1) { ex.g2SaveNotJudged = (ex.g2SaveNotJudged || 0) + 1; continue; }
      // Task N (N-Q3): "Look the key up in the saved things, not by evidence" (the orchestrator, on the spec delegate's
      // answer). The evidence comparison found J-M8-3 only because the reply's own thing held both evidences; it is no longer
      // a judgement, only counted when it disagrees (noteKeyWritten above states the clause)
      ex.g2SaveJudged = (ex.g2SaveJudged || 0) + 1; if (T[0].key !== x.S) ex.g2EvidenceDisagrees = (ex.g2EvidenceDisagrees || 0) + 1;
      if (false) ok(P1, c1, RC.g2Save, T[0].key === x.S, `${what}: the note ${JSON.stringify(x.n.text)} in reply ${(x.n.sec || '').slice(0, 8)} names ${x.S}; the SDD saved writes the merged thing (evidence ${JSON.stringify(T[0].evidence)}) as ${T[0].key}`);
    }
  }
  // ---- Task J: CV-O2 as revised 2026-12-14 (Q-M7-1, option A, widened to splits and confirmations): "A merge, a split
  // or a Confirm assessed is made in the section of the block whose Merge with…, Split… or Confirm assessed was pressed.
  // That section is shown while the act stands, whether the act names that reply's own things or known things by key; when
  // no item is shown with it, it says the kept-for-acts text above and holds the blocks the acts made in it name. The act's
  // authoritative block is in that section and holds the act's note and its Clear decision". M.made holds the acts that
  // stand, each with the section where it was made; a judgement that fails is made once per act and clause (its later
  // observations are counted, not failed again)
  const pasteOrder = (h) => pasteLog.findIndex((z) => z.sha === h); // Task N: the order a reply was first checked in (its section's place)
  const inMerge = (e0) => M.made.some((z) => z.kind === 'merge' && z !== e0 && [z.aId, z.bId].includes(e0.kind === 'split' ? e0.from : e0.id));
  const failOnce = (e, key, clause, cond, detail) => { e.failed ||= new Set(); if (e.failed.has(key)) { if (!cond) ex.madeRepeatFail = (ex.madeRepeatFail || 0) + 1; return; } if (!ok(P1, c1, clause, cond, detail)) e.failed.add(key); };
  function madeInCheck(obs, what) {
    const secs = new Map((obs.sections || []).map((s) => [s.h, s])); const shown = JSON.stringify((obs.sections || []).map((z) => `${z.h.slice(0, 8)}${z.kept ? '(kept)' : ''}:${z.items}`));
    for (const e of M.made) {
      // Task N (M-Q1 decided (3)): a Confirm assessed made in a section on a known thing that a merge made in a later section
      // took away: the section stays while the act stands (items shown with it, or the kept-for-acts text). Where its
      // confirmation is shown is Q-M8-12 (ii): either admitted, counted (q812Conf)
      if (e.kind === 'confirm' && e.known && inMerge(e)) { const later = M.made.filter((z) => z.kind === 'merge' && [z.aId, z.bId].includes(e.id) && z.sec !== e.sec && pasteOrder(z.sec) > pasteOrder(e.sec));
        if (later.length) { const s = secs.get(e.sec); const bad = []; if (!s) bad.push('the section is not shown'); else if (!s.items && !s.kept) bad.push('no item is shown with it and it does not say the kept-for-acts text');
          ex.earlierStaysJudged = (ex.earlierStaysJudged || 0) + 1;
          const here = obs.blocks.some((z) => z.sec === e.sec && z.known && z.id === e.id && z.confirmation); ex.q812Conf ||= {}; const kk = here ? 'A1 (on its block where made)' : 'elsewhere (A2: on the merge\'s block)'; ex.q812Conf[kk] = (ex.q812Conf[kk] || 0) + 1;
          failOnce(e, 'earlierStays', RC.earlierStays, !bad.length, `${what}: the Confirm assessed of ${e.id} made in reply ${e.sec.slice(0, 8)} at step ${e.step}, ${e.id} merged in reply ${later[0].sec.slice(0, 8)} at step ${later[0].step}: ${bad.join('; ')}; the sections shown ${shown}`); } }
      // Task P (P-Q2, open): a known thing's split whose thing a merge took away: where another section shows its moved
      // attributes, in a block Split from (CV-O2 (ii)) or on the merged-away thing's block (Q-M8-12 (i) A), counted only
      if (e.kind === 'split' && e.known && inMerge(e)) { const mv = new Set(e.moved); for (const it of obs.items || []) { if (it.sec === e.sec || !mv.has(it.key)) continue; const inSplit = obs.blocks.some((z) => z.sec === it.sec && z.splitFrom && z.items.includes(it.key)); ex.pq2SplitMergedAway ||= {}; const kk = inSplit ? 'in a block Split from' : 'not in a split block'; ex.pq2SplitMergedAway[kk] = (ex.pq2SplitMergedAway[kk] || 0) + 1; } }
      // Task AN (Q-M8-7 A, 2026-12-20): a Confirm assessed of a known survivor of merges made in two sections is shown once,
      // where it was made; its other blocks hold no confirmation, no information-content text and no Confirm assessed. What
      // those blocks say of it (the confirmed-elsewhere pointer) is not judged (counted)
      if (e.kind === 'confirm' && e.known && anSurvivors2(obs).includes(e.id)) { anc('q87ConfJudged'); const bad = [];
        const confs = obs.blocks.filter((z) => z.known && z.id === e.id && !z.splitFrom && (z.confirmation || z.confirmations)); if (confs.length !== 1 || confs[0].sec !== e.sec) bad.push(`${confs.length} confirmation(s) of it, in ${JSON.stringify(confs.map((z) => z.sec?.slice(0, 8)))}`);
        for (const z of obs.blocks.filter((y) => y.known && y.id === e.id && !y.splitFrom && y.sec !== e.sec)) { if (z.iceNote || z.iceText) bad.push(`its block in reply ${z.sec?.slice(0, 8)} shows the information-content text`); if (z.allButtons.includes('Confirm assessed')) bad.push(`its block in reply ${z.sec?.slice(0, 8)} offers Confirm assessed`); if (z.confirmedElsewhereNote.length) anc('q87ConfPointerShown'); }
        failOnce(e, 'an87', RC.anQ87Conf, !bad.length, `${what}: the Confirm assessed of ${e.id} made in reply ${e.sec.slice(0, 8)} at step ${e.step}, ${e.id} the survivor of merges shown in two sections: ${bad.join('; ')}`); }
      if (e.kind !== 'merge' && inMerge(e)) { ex.madeInNotJudged = (ex.madeInNotJudged || 0) + 1; continue; } // a split or confirmation of a thing merged: where it shows is the merge's
      const s = secs.get(e.sec); const bad = [];
      if (!s) bad.push('the section is not shown');
      else {
        if (!s.items && !s.kept) bad.push('no item is shown with it and it does not say the kept-for-acts text');
        if (e.kind === 'merge') { const ns = obs.mergeNotes.filter((n) => n.sec === e.sec && pairKey(n) === e.P); if (ns.length !== 1 || !ns[0].clear) bad.push(`${ns.length} merge note(s) of ${e.P.replace('|', ' and ')} there${ns.length === 1 ? ', with no Clear decision' : ''}`); }
        if (e.kind === 'split') { const bs = obs.blocks.filter((z) => z.sec === e.sec && z.splitFrom === e.from && !z.splitElsewhere); if (!bs.length) bad.push(`no block Split from ${e.from} there`); else if (!bs.some((z) => z.allButtons.includes('Clear decision'))) bad.push(`its block Split from ${e.from} has no Clear decision`); }
        if (e.kind === 'confirm') { const bs = obs.blocks.filter((z) => z.sec === e.sec && !z.splitFrom && (e.known ? z.known && z.id === e.id : !z.known && z.report === e.report && z.id === e.id)); if (!bs.some((z) => z.confirmation)) bad.push(`no confirmation on ${e.id}'s block there (${bs.length} block(s) for it)`); }
      }
      if (s && !s.items) ex.madeInKeptJudged = (ex.madeInKeptJudged || 0) + 1;
      failOnce(e, 'madeIn', RC.madeIn, !bad.length, `${what}: the ${e.kind} ${e.desc} made in reply ${e.sec.slice(0, 8)} at step ${e.step}: ${bad.join('; ')}; the sections shown ${shown}`);
      if (e.kind === 'split' && e.known) { const moved = new Set(e.moved); const h8 = e.sec.slice(0, 8);
        for (const s2 of obs.sections || []) { if (s2.h === e.sec) continue;
          // Task K (CI 704f416 session 90): the rules are per act ("Where an act on a thing is made"). Another split of the
          // same known thing made in s2 has its authoritative block there, and a pointer block naming another section is that
          // other split's: neither is this split's block in s2
          const otherHere = M.made.some((z) => z !== e && z.kind === 'split' && z.known && z.from === e.from && z.sec === s2.h);
          const otherSecs = new Set(M.made.filter((z) => z !== e && z.kind === 'split' && z.known && z.from === e.from && z.sec !== e.sec).map((z) => z.sec.slice(0, 8)));
          // Task M (CI 135afc1, V-O session 148): another split of the same known thing made in the same section has a block of
          // its own in s2, with the same label and note (CV-O2 (ii): per split); the two are told apart by the attributes moved
          const sameSec = M.made.some((z) => z !== e && z.kind === 'split' && z.known && z.from === e.from && z.sec === e.sec);
          const mine = (z) => (z.splitElsewhere ? !(z.splitElsewhereNote.length === 1 && [...otherSecs].some((h) => z.splitElsewhereNote[0].includes(`in Reply ${h}.`))) : !otherHere) && (!sameSec || z.items.some((k) => moved.has(k)));
          if (sameSec) ex.splitTwoInOneSection = (ex.splitTwoInOneSection || 0) + 1;
          if (otherHere || otherSecs.size) ex.splitTwoSections = (ex.splitTwoSections || 0) + 1;
          const bs = obs.blocks.filter((z) => z.sec === s2.h && z.splitFrom === e.from && mine(z)); // Task AM (CI 9d11691, V-O session 230): a split of the known thing K acts on the attributes about K (SDD R-S39 Split:
          // "a proper, non-empty subset of the attributes about the thing"). A moved attribute whose proposal shown with s2's
          // reply puts it about another thing (not K, nor a thing merged with K) is not about K there, so the split does not
          // apply to it in s2: (ii) gives it no block Split from K (Task K's reading for a reply's thing, V-O session 132).
          // The text does not say this for a known thing (AM-Q1): such an attribute is counted apart (splitElsewhereAboutOther), not judged
          const FMk = membersOf({ known: e.from }).mem;
          const aboutOther = (k) => { const p = proposalOf(k); const u = p && p.m && p.m.about === 'record' && OWNER.has(k) ? effRef(OWNER.get(k)) : aboutNow(k); return !!u && !FMk.some((U) => sameThing(u, U) || isAboutT(k, U)); };
          // Task AS (fifth settlement W1, 2026-12-21: the judge's AR-Q1, option B; CV-O2 (ii)): (ii) governs a moved attribute
          // that s2's reply puts about the thing split. One that s2's reply puts about another thing (not K, nor a thing merged
          // with K) is shown in that thing's block, by the base placement, whether or not the split still moves it; a reopened
          // one keeps its Open after the split text there (asW1). Until Task AS: counted apart (arReopenedShownElsewhere, AR-Q1)
          const rmS = reopenModel(); const rp2 = M.rpBySha.get(s2.h);
          const w1Of = (k) => { const m = (rp2?.obj?.mappings || []).find((x) => x.key === k); if (!m) return null; const u = thingOfRef(m.about, rp2); return u && !FMk.some((U) => sameThing(u, U)) ? u : null; };
          for (const it of obs.items) { if (it.sec !== s2.h || !moved.has(it.key)) continue; const u = w1Of(it.key); if (!u) continue; anc('asW1Judged');
            const bk = obs.blocks.find((z) => z.sec === s2.h && (z.items || []).includes(it.key)); const r = rmS.get(it.key); const reo = !!r && r.kind === 'split'; const bad = [];
            if (!bk) bad.push('no block holds it'); else if (bk.splitFrom) bad.push(`it is in a block Split from ${bk.splitFrom}`); else if (u.known ? !(bk.known && bk.id === u.known) : bk.known || bk.id !== u.id) bad.push(`it is in the block of ${bk.known ? bk.id : `${bk.id} (reply)`}, want ${thingName(u)}`);
            if (reo && !(it.reopened === 'split' && /^Open after the split:/.test(it.dec))) bad.push(`reopened by the split, it reads ${JSON.stringify(it.dec).slice(0, 120)} with data-reopened ${JSON.stringify(it.reopened)}`);
            if (r && r.kind === 'unknown') anc('asW1ReopenUnknown');
            ok(P1, c1, RC.asW1, !bad.length, `${what}: ${it.key}, moved by the split of ${e.from} made in reply ${h8} at step ${e.step}, put by reply ${s2.h.slice(0, 8)} about ${thingName(u)}${reo ? ', reopened' : ''}: ${bad.join('; ')}`); }
          const here = obs.items.filter((it) => it.sec === s2.h && moved.has(it.key) && !w1Of(it.key) && !(aboutOther(it.key) && (ex.splitElsewhereAboutOther = (ex.splitElsewhereAboutOther || 0) + 1))).map((it) => it.key); const bad2 = [];
          if (!here.length) { if (bs.length) bad2.push(`${bs.length} block(s) Split from ${e.from} holding ${JSON.stringify(bs.map((z) => z.items))}, though the section shows none of the moved attributes`); }
          else { ex.splitElsewhereJudged = (ex.splitElsewhereJudged || 0) + 1; if (bs.length !== 1) bad2.push(`${bs.length} block(s) Split from ${e.from} for the moved attributes ${JSON.stringify(here)} [Task AR detail: ${here.map((k) => { const p = proposalOf(k); const at = obs.blocks.filter((z) => z.sec === s2.h && z.items.includes(k)).map((z) => z.splitFrom ? `Split from ${z.splitFrom}` : `${z.known ? 'known ' : ''}${z.id}`); return `${k}: proposal shown ${p ? `${p.kind}${p.rp ? ` ${p.rp.sha.slice(0, 8)}` : ''} about ${JSON.stringify(p.m?.about)}` : 'none'}, now about ${thingName(aboutNow(k))}; model: ${M.dec.has(k) ? `decided ${M.dec.get(k).d}` : isRecon(k) ? 'reconsidered, no decision' : M.cleared.has(k) ? 'cleared' : 'carried, not reconsidered'}; the page reads ${JSON.stringify(obs.items.find((it) => it.key === k && it.sec === s2.h)?.dec ?? null)}; shown in s2 on ${JSON.stringify(at)}`; }).join('; ')}]`);
            for (const z of bs) { const want = `The split of ${e.from} is on its block in Reply ${h8}.`;
              if (!z.splitElsewhere) bad2.push('the block has no data-split-elsewhere');
              if (z.splitElsewhereNote.length !== 1 || z.splitElsewhereNote[0].replace(/\s*Go to the split$/, '') !== want) bad2.push(`note ${JSON.stringify(z.splitElsewhereNote)}, want ${JSON.stringify(want)}`);
              if (!z.goToSplit.includes('Go to the split')) bad2.push('no Go to the split');
              const acts = z.allButtons.filter((t) => ['Clear decision', 'Confirm assessed', 'Merge with…', 'Split…', 'Reject thing'].includes(t)); if (acts.length) bad2.push(`buttons ${JSON.stringify(acts)}`);
              const miss = here.filter((k) => !z.items.includes(k)); if (miss.length) bad2.push(`the moved attributes ${JSON.stringify(miss)} shown with this reply are not in it`); } }
          failOnce(e, `else|${s2.h}`, RC.splitElsewhere, !bad2.length, `${what}: the split of ${e.from} made in reply ${h8} at step ${e.step} (moving ${JSON.stringify(e.moved)}), in reply ${s2.h.slice(0, 8)}: ${bad2.join('; ')}`); } }
      if (e.kind === 'confirm' && e.known) { const h8 = e.sec.slice(0, 8);
        const confs = obs.blocks.filter((z) => z.known && z.id === e.id && !z.splitFrom && (z.confirmation || z.confirmations));
        failOnce(e, 'one', RC.confElsewhere, confs.length === 1 && confs[0].sec === e.sec, `${what}: the Confirm assessed of ${e.id} made in reply ${h8} at step ${e.step}: ${confs.length} confirmation(s) of it, in ${JSON.stringify(confs.map((z) => z.sec?.slice(0, 8)))}`);
        for (const z of obs.blocks.filter((z) => z.known && z.id === e.id && !z.splitFrom && z.sec !== e.sec)) { if (z.mergedIntoNote.length || z.mergedFromNote.length) continue;
          ex.confElsewhereJudged = (ex.confElsewhereJudged || 0) + 1; const want = `The confirmation of ${e.id} is on its block in Reply ${h8}.`; const bad2 = [];
          if (z.confirmation || z.confirmations) bad2.push('it shows a confirmation'); if (z.iceNote || z.iceText) bad2.push('it shows the information-content text'); if (z.allButtons.includes('Confirm assessed')) bad2.push('it offers Confirm assessed');
          if (z.confirmedElsewhereNote.length !== 1 || z.confirmedElsewhereNote[0].replace(/\s*Go to the confirmation$/, '') !== want) bad2.push(`note ${JSON.stringify(z.confirmedElsewhereNote)}, want ${JSON.stringify(want)}`);
          if (!z.goToConfirmation.includes('Go to the confirmation')) bad2.push('no Go to the confirmation');
          failOnce(e, `else|${z.sec}`, RC.confElsewhere, !bad2.length, `${what}: the Confirm assessed of ${e.id} made in reply ${h8} at step ${e.step}; its block in reply ${z.sec?.slice(0, 8)}: ${bad2.join('; ')}`); } }
    }
  }
  // after Clear decision on an act made in a section: "Clear decision on the act removes it and these links, and the other
  // sections show the thing's blocks as they would without the act; the section where it was made then goes when no item
  // is shown with it and no other act keeps it". Another act keeps it when it was made there, or when it names one of its
  // things (CV-O2, the same reply and another reply); a merge note naming an id of that reply is taken to (not judged)
  function afterClear(e, what) {
    const s = (o.sections || []).find((z) => z.h === e.sec); const bad = [];
    // Task AL (CI 7a63e30, V-O session 176): a standing split of another known thing that a standing merge takes into
    // e.from is shown as `Split from {e.from}` (Q-M8-11 A; Task P keeps it in the model under its own key). Its block is that
    // split's, not one left by the split cleared: CV-O2, "a merge or a split stands until its Clear decision". Such a block
    // (its section the other split's; its items, if any, moved by it) is not judged here (counted, splitClearOtherJoined)
    const joinedOther = (y) => M.made.some((x) => x !== e && x.kind === 'split' && x.known && x.from !== e.from && x.sec === y.sec && y.items.every((k) => x.moved.includes(k))
      && (o.mergeNotes.some((n) => (n.quoted || []).slice(0, 2).includes(x.from) && (n.quoted || []).slice(0, 2).includes(e.from)) || membersOf({ known: x.from }).mem.some((U) => U.known && U.known === e.from)));
    if (e.kind === 'split' && e.known && !M.made.some((z) => z.kind === 'split' && z.from === e.from)) { const all = o.blocks.filter((z) => z.splitFrom === e.from); const left = all.filter((z) => !joinedOther(z)); if (all.length > left.length) ex.splitClearOtherJoined = (ex.splitClearOtherJoined || 0) + 1; if (left.length) bad.push(`${left.length} block(s) Split from ${e.from} remain, in ${JSON.stringify(left.map((z) => z.sec?.slice(0, 8)))}`); }
    if (e.kind === 'confirm' && e.known && !M.made.some((z) => z.kind === 'confirm' && z.known && z.id === e.id)) { const left = o.blocks.filter((z) => z.known && z.id === e.id && (z.confirmedElsewhereNote.length || z.goToConfirmation.length)); if (left.length) bad.push(`${left.length} block(s) of ${e.id} still say where its confirmation is`); }
    if (s && !s.items) {
      const ids = new Set((M.rpBySha.get(e.sec)?.obj.things || []).map((t) => t.id));
      const keeps = M.made.some((z) => z.sec === e.sec) || o.mergeNotes.some((n) => n.sec === e.sec || (n.quoted || []).some((q) => ids.has(q))) || o.blocks.some((z) => z.sec === e.sec && (z.confirmation || (z.splitFrom && !z.splitElsewhere)));
      if (keeps) ex.sectionGoesNotJudged = (ex.sectionGoesNotJudged || 0) + 1; else bad.push(`its section (reply ${e.sec.slice(0, 8)}) is still shown, with no item and no act made in it${s.kept ? ', saying the kept-for-acts text' : ''}`);
    }
    ex.sectionGoesJudged = (ex.sectionGoesJudged || 0) + 1;
    ok(P1, c1, RC.sectionGoes, !bad.length, `${what}: Clear decision on the ${e.kind} ${e.desc} made in reply ${e.sec.slice(0, 8)} at step ${e.step}: ${bad.join('; ')}`);
  }
  // the model of the acts that stand: registered at the act, removed at its Clear decision; an act whose note or block the
  // page no longer shows anywhere after another act is dropped (counted: the act that took it is judged where it happened)
  const madeDesc = (e) => (e.kind === 'merge' ? e.P.replace('|', ' and ') : e.kind === 'split' ? `of ${e.from} (${e.moved.join(', ')})` : `of ${e.id}`);
  function reconcileMade() {
    for (const e of [...M.made]) { let there = e.kind === 'merge' ? o.mergeNotes.some((n) => pairKey(n) === e.P) : e.kind === 'split' ? o.blocks.some((z) => z.splitFrom === e.from) : confirmStands({ e, blocks: o.blocks, members: e.known ? [] : membersOf({ report: e.report || e.sec, id: e.id }).mem, same: sameThing });
      // Task L (CI 620b72b, V-O sessions 172, 206, 266): a split of a reply's thing that a later merge takes away is shown
      // as `Split from {survivor}`, its block in the section where it was made, with the attributes it moved. It is the same
      // split (CV-O2: a merge or a split stands until its Clear decision), and its moved attributes are about its new thing,
      // not about a merged thing; the model follows the page's label (counted, splitRelabelled). Until Task L the harness
      // dropped the split, and then judged its moved attributes by the merge's chooser rule
      // Task M (m8-m-b V-O session 28): also when the block holds no item, its moved attributes being shown with a later
      // reply that covers them (the section kept for the act): then it is the block labelled with the thing that a merge
      // made in this section paired with the thing split, and no other split of the model has that label there
      if (!there && e.kind === 'split' && !e.known) { const paired = (y) => o.mergeNotes.some((n) => n.sec === e.sec && (n.quoted || []).slice(0, 2).includes(e.from) && (n.quoted || []).slice(0, 2).includes(y.splitFrom));
        const z = o.blocks.find((y) => y.splitFrom && y.splitFrom !== e.from && !y.splitElsewhere && y.sec === e.sec && (y.items.length ? y.items.every((k) => e.moved.includes(k)) : paired(y) && !M.made.some((x) => x !== e && x.kind === 'split' && x.sec === e.sec && x.from === y.splitFrom))); // Task M (CI 135afc1, V-O session 198): also when another split of the session already has that label (the moved attributes tell them apart)
        // Task U (CI 066f6a8, V-O session 212): the split's own thing (the reply's thing split) is kept; the label is not a
        // thing of the split's report, and a known thing's key read as a reply's id named no thing at all (e.thing)
        if (z) { e.thing ||= { report: e.sec, id: e.from }; if (isTid(e.from) && !isTid(z.splitFrom)) (M.relabelledKnown ||= new Map()).set(`${e.sec}|${z.splitFrom}`, [...e.moved]); e.from = z.splitFrom; e.desc = madeDesc(e); there = true; ex.splitRelabelled = (ex.splitRelabelled || 0) + 1; } }
      // Task P (m8-p-b V-O session 97): a split of a known thing K that a later merge takes into another thing is shown as
      // `Split from {survivor}`, its block in the section where it was made (Q-M8-11, A). It is the same split, standing
      // until its Clear decision; until Task P the model dropped it (no block `Split from K` was left), and Reject thing on
      // the survivor then reached the attributes it moved. It is kept, under its own key, while a merge note pairs K with
      // the label's thing, or a standing merge of the model joins them (counted, knownSplitKeptThroughMerge); where its
      // moved attributes are shown in other sections is then not judged (a split of a thing merged: P-Q2, open)
      if (!there && e.kind === 'split' && e.known) { const mem = membersOf({ known: e.from }).mem;
        const joined = (y) => o.mergeNotes.some((n) => (n.quoted || []).slice(0, 2).includes(e.from) && (n.quoted || []).slice(0, 2).includes(y.splitFrom)) || mem.some((U) => U.known && U.known === y.splitFrom);
        if (o.blocks.some((y) => y.splitFrom && y.splitFrom !== e.from && !y.splitElsewhere && y.sec === e.sec && joined(y))) { there = true; ex.knownSplitKeptThroughMerge = (ex.knownSplitKeptThroughMerge || 0) + 1; } }
      // Task N (Q-M8-12 (ii), open: either placement admitted): a Confirm assessed of a known thing K that a standing merge
      // made in another section takes away may be shown on that merge's authoritative block (A2, the page on 8bad6d02 and fbd2929e) instead
      // of K's block where it was made (A1). The act stands either way (M-Q1 decided (3)); until Task N the model dropped it
      // under A2 (madeGone), and so never judged that its section stays
      // (the merge note is looked up on the page: at the merge act itself this runs before the merge enters M.made)
      if (!there && e.kind === 'confirm' && e.known) {
        if (o.mergeNotes.some((n) => n.sec !== e.sec && (n.quoted || []).slice(0, 2).includes(e.id) && n.blk && o.blocks.some((y) => y.sec === n.sec && y.id === n.blk.id && !!y.known === !!n.blk.known && (y.known || y.report === n.blk.report) && y.confirmation))) { there = true; ex.q812ConfOnMergeBlock = (ex.q812ConfOnMergeBlock || 0) + 1; } }
      if (!there) { M.made.splice(M.made.indexOf(e), 1); ex.madeGone = (ex.madeGone || 0) + 1; } }
  }
  // Task L: the thing a pointer names: `{id} of Reply {h} is merged into {survivor}; the merge is on its block in Reply {h}.`
  // or `{id} is merged into {survivor} of Reply {h} and will be saved with it.` (UI-CONTRACT; CV-O2)
  const ptrId = (t) => { let m = /^(.+?) of Reply [0-9a-f]{8} is merged into .+?; the merge is on its block in Reply [0-9a-f]{8}\./.exec(t); if (m) return m[1]; m = /^(.+?) is merged into .+? of Reply [0-9a-f]{8} and will be saved with it\./.exec(t); return m ? m[1] : null; };
  // a merge note linked to the thing `bid` by another merge note that names `bid` and one of the note's two things (a chain)
  const chainLinked = (obs, bid, n) => { const q = (n.quoted || []).slice(0, 2); return obs.mergeNotes.some((m) => m !== n && (m.quoted || []).slice(0, 2).includes(bid) && (m.quoted || []).slice(0, 2).some((x) => x !== bid && q.includes(x))); };
  const chainPointerNote = (obs, b) => { const ids = [...b.mergedFromNote, ...b.mergedIntoNote].map(ptrId).filter(Boolean); return obs.mergeNotes.some((n) => n.sec !== b.sec && ids.some((x) => (n.quoted || []).slice(0, 2).includes(x)) && chainLinked(obs, b.id, n)); };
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
    // Task J: a merge is told by its pair (`{a} and {b}`), since its note's text changes with the decisions held (Q-M7-3 B)
    { const per = new Map(); for (const n of obs.mergeNotes) per.set(pairKey(n), [...(per.get(pairKey(n)) || []), n.sec]);
      // the note's text names ids only, and ids repeat across replies: two merges of the same ids in two sections are two
      // notes; one merge is one note, in the section where it was made (M.mergeSec: text → the sections of its merge acts)
      for (const [t, secs] of per) { const made = M.mergeSec.get(t); const twice = secs.filter((h, i) => secs.indexOf(h) !== i); const elsewhere = made ? secs.filter((h) => !made.has(h)) : [];
        ok(P1, c1, RC.oneNote, !twice.length && !elsewhere.length, `${what}: the merge note ${JSON.stringify(t)} shown ${secs.length} time(s), in ${JSON.stringify(secs.map((h) => h?.slice(0, 8)))}${made ? `; its merge was made in ${JSON.stringify([...made].map((h) => h?.slice(0, 8)))}` : ''}; the sections shown: ${JSON.stringify((g.replies || []).map((h) => h?.slice(0, 8)))}`); } }
    // a known thing merged away (`{thing} is merged into {id} of Reply {h} and will be saved with it.`), and a known survivor
    // (`{id} of Reply {h} is merged into {thing}; the merge is on its block in Reply {h}.`), in sections other than the merge's
    const NOACT = ['Confirm assessed', 'Merge with…', 'Split…', 'Reject thing'];
    // Task J (Q-M7-1 A; CV-O2): "This clause governs every section that shows a block for the survivor, also when that
    // section's reply names the known thing merged away: no block is shown there for the thing merged away … The clause that
    // follows applies only in a section that shows no block for the survivor."
    // a pair of two referents as proposed (a known thing keyed by a type's key; a reply's thing its reply gives as a type's
    // referent) has no survivor under R-S39 (Q-M8-2, open: "A pair of two referents has no survivor under R-S39, as
    // proposed or as decided"): which block is the survivor's, and so the removal clause and the pointers, are not judged
    const refAsProposed = (id, sec) => (isTid(id) ? (M.rpBySha.get(sec)?.obj.mappings || []).some((m) => m && m.referent === id) : typeSlots.has(id));
    const twoRefs = (pr) => refAsProposed(pr.surv, pr.sec) && refAsProposed(pr.away, pr.sec);
    const survIn = (pr, h) => (isTid(pr.surv) ? h === pr.sec : obs.blocks.some((z) => z.sec === h && z.known && z.id === pr.surv && !z.splitFrom));
    for (const n of obs.mergeNotes) { const pr = pairOf(n); if (!pr) continue; if (twoRefs(pr)) { ex.q82TwoRefs = (ex.q82TwoRefs || 0) + 1; continue; }
      for (const h of g.replies) { if (!survIn(pr, h)) continue;
        const away = obs.blocks.filter((z) => z.sec === h && !z.splitFrom && (isTid(pr.away) ? !z.known && z.id === pr.away && z.report === n.sec : z.known && z.id === pr.away));
        ok(P1, c1, RC.survivorSection, !away.length, `${what}: reply ${h.slice(0, 8)} shows a block for ${pr.surv}, the survivor of the merge ${JSON.stringify(n.text)} made in reply ${(n.sec || '').slice(0, 8)}, and ${away.length} block(s) for ${pr.away}, merged away, holding ${JSON.stringify(away.map((z) => z.items))}`); } }
    for (const n of obs.mergeNotes) { const pr = pairOf(n); if (!pr || twoRefs(pr)) continue; const h = (n.sec || '').slice(0, 8);
      const later = (h) => (g.replies.indexOf(h) > g.replies.indexOf(n.sec)); // UI-CONTRACT: the merged-into block is "inside a later reply"; the merged-from block "inside a reply other than the one where the merge was made"
      for (const b of obs.blocks.filter((z) => z.known && z.sec !== n.sec && ((z.id === pr.away && later(z.sec) && !survIn(pr, z.sec)) || z.id === pr.surv))) {
        const into = b.id === pr.away; const want = into ? `${pr.away} is merged into ${pr.surv} of Reply ${h} and will be saved with it.` : `${pr.away} of Reply ${h} is merged into ${pr.surv}; the merge is on its block in Reply ${h}.`;
        let notes = into ? b.mergedIntoNote : b.mergedFromNote; const strip = (t) => t.replace(/\s*Go to the merge$/, '');
        const bad = []; const nSurv = into ? 1 : obs.mergeNotes.filter((z) => { const p2 = pairOf(z); return p2 && !twoRefs(p2) && p2.surv === pr.surv && z.sec !== b.sec; }).length;
        // Task M (m8-m-a V-O sessions 41, 162, 197): CV-O2's rules "are per merge", so a known survivor's block in another
        // section says one pointer per merge into it made elsewhere, also for a merge this check does not judge: a pair of
        // two referents (Q-M8-2: which block is the survivor's is open; sessions 41 and 162) or a chain's earlier merge,
        // whose note pairOf cannot place (Q-M8-2 as extended, K-Q2; session 197). Until Task M such pointers counted
        // against "one pointer per merge judged". A pointer is set aside (counted, pointerNotJudged) only when a merge note
        // of the section its text names holds the pointer's thing and is not judged here; the pointer for this merge stays judged
        // Task N (V-O m8-n-b session 45): a pointer whose {id} is the thing merged away by another JUDGED merge into the same
        // survivor is that merge's pointer, also when an unjudged note of a chain (here start-0 with start-0#2) quotes the
        // same {id}; until Task N it was set aside, and the judged merges then lacked a pointer ("one pointer per merge")
        const judgedPtr = (id, hm) => obs.mergeNotes.some((w) => { const p2 = pairOf(w); return p2 && !twoRefs(p2) && p2.surv === pr.surv && p2.away === id && w.sec !== b.sec && (w.sec || '').startsWith(hm); });
        const notJudged = (t) => { if (strip(t) === want) return false; const id = ptrId(t), hm = /of Reply ([0-9a-f]{8}) is merged into /.exec(t)?.[1]; if (!id || !hm) return false; if (judgedPtr(id, hm)) { ex.pointerOfJudgedInChain = (ex.pointerOfJudgedInChain || 0) + 1; return false; }
          return obs.mergeNotes.some((z) => z.sec !== b.sec && (z.sec || '').startsWith(hm) && (z.quoted || []).slice(0, 2).includes(id) && (() => { const p2 = pairOf(z); return !p2 || twoRefs(p2) || p2.surv !== pr.surv; })()); };
        if (!into) { const nj = notes.filter(notJudged); if (nj.length) { ex.pointerNotJudged = (ex.pointerNotJudged || 0) + nj.length; notes = notes.filter((t) => !notJudged(t)); } }
        if (!into && !isTid(pr.away)) { ex.q85Wording = (ex.q85Wording || 0) + 1; if (!notes.length) bad.push('no merged-from note'); } // Q-M8-5: the wording for a known thing merged away is open
        else if (notes.length !== nSurv || !notes.map(strip).includes(want)) bad.push(`note ${JSON.stringify(notes)}, want ${JSON.stringify(want)}${nSurv > 1 ? ` among ${nSurv} pointers (one per merge into ${pr.surv})` : ''}`);
        if (!b.goToMerge.includes('Go to the merge')) bad.push('no Go to the merge');
        if (into && b.mergedInto !== pr.surv) bad.push(`data-merged-into ${JSON.stringify(b.mergedInto)}, want ${JSON.stringify(pr.surv)}`);
        // a known survivor of merges made in two sections: its block in the other section is that merge's authoritative
        // block, with the note and the acts CV-O2 gives it there, and the pointer for this merge; CV-O2 does not say what such
        // a block holds ("that block holds no merge note … and offers no act of its own" and "The act's authoritative block is
        // in that section and holds the act's note and its Clear decision" both apply): not judged, counted
        const ownHere = !into && obs.mergeNotes.some((z) => z.sec === b.sec && z.blk && z.blk.known && z.blk.id === b.id);
        // Task K (the answer to the judge's Task J question 3, CV-O2 2026-12-14): the rules are per merge. Such a block holds
        // the note and Clear decision of each merge made in its section, and the pointer for the other merge (judged above);
        // whether it offers acts, and where a confirmation of the survivor is shown, is Q-M8-7: either admitted, counted
        if (ownHere) { ex.knownSurvivorTwoSections = (ex.knownSurvivorTwoSections || 0) + 1;
          for (const z of obs.mergeNotes.filter((y) => y.sec === b.sec && y.blk && y.blk.known && y.blk.id === b.id)) { const made = M.mergeSec.get(pairKey(z));
            if (made && !made.has(b.sec)) bad.push(`the merge note ${JSON.stringify(z.text)} on it, a merge not made in this section`); if (!z.clear) bad.push(`the merge note ${JSON.stringify(z.text)} without its Clear decision`); }
          ex.q87 ||= {}; const kk = `acts ${b.allButtons.some((t) => NOACT.includes(t)) ? 'offered' : 'not offered'}, confirmation ${b.confirmation ? 'shown' : 'not shown'}`; ex.q87[kk] = (ex.q87[kk] || 0) + 1; }
        else { if (b.ownMergeNotes || b.confirmation) bad.push(`${b.ownMergeNotes} merge note(s), confirmation ${JSON.stringify(b.confirmation)}`);
          const acts = b.allButtons.filter((t) => NOACT.includes(t)); if (acts.length) bad.push(`acts offered ${JSON.stringify(acts)}`); }
        ok(P1, c1, into ? RC.mergedInto : RC.mergedFrom, !bad.length, `${what}: the known block ${b.id} in reply ${b.sec?.slice(0, 8)} (the merge ${JSON.stringify(n.text)} in ${h}): ${bad.join('; ')}`);
      } }
    // a reply other than the merge's that names the known thing (a mapping's `about` or `referent` is its key) and whose
    // section shows items it says about it: that section shows the known block by its key (merged away: only in a later
    // reply), not a block of its own (J-M6-6: session 110 showed it as the later reply's t1)
    for (const n of obs.mergeNotes) { const pr = pairOf(n); if (!pr) continue;
      if (twoRefs(pr)) continue;
      for (const [key, into] of [[pr.away, true], [pr.surv, false]]) { if (/^t\d+$/.test(key)) continue;
        for (const h of g.replies) { if (h === n.sec || (into && !(g.replies.indexOf(h) > g.replies.indexOf(n.sec))) || (into && survIn(pr, h))) continue; const rp = M.rpBySha.get(h); if (!rp) continue;
          const about = new Set((rp.obj.mappings || []).filter((m) => m.about === key || m.referent === key).map((m) => m.key)); if (!about.size || !obs.blocks.some((b) => b.sec === h && b.items.some((k) => about.has(k)))) continue;
          // Task AB (CI 5046335 session 40): a chain across sections. A merge MADE IN section h also holds the known thing (here
          // M1 put code-1#2 into the known code-1 in the earlier section; M2, made in this later section, merged its t1 with
          // code-1). Two per-merge rules then meet in h: M1's (a block by the key, with M1's pointer) and M2's (the block that
          // shows M2 holds both things' items). Where a chain's notes and pointers are shown, and what a pointer names, is
          // Q-M8-2 as extended by K-Q2 (open): not judged here, counted (chainAcrossSections)
          // Task AG (CI aa968a3 session 123): the chain's link may be the merge's OTHER thing. There M1, made in the earlier section,
          // put the known th:at:Scan Event 0/Name into the known ot:object-type~1scan-event-0-0 (key, the thing merged away here),
          // and M2, made in this later section, merged its t1 with ot:object-type~1scan-event-0-0, M1's other thing, not key. Until
          // AG only a merge in h naming key itself was set aside, so this chain was judged by M1's rule alone. It is the same
          // case as AB's, left open by Q-M8-2 as extended (K-Q2); M2 is also a pair of two referents (Q-M8-2, K-Q3): not judged,
          // counted (chainAcrossSectionsByLink)
          const linkOf = (x) => obs.mergeNotes.some((z) => z !== n && z.sec === h && (() => { const p2 = pairOf(z); return p2 ? p2.surv === x || p2.away === x : (z.quoted || []).slice(0, 2).includes(x); })());
          if (obs.mergeNotes.some((z) => z !== n && z.sec === h && (() => { const p2 = pairOf(z); return p2 ? p2.surv === key || p2.away === key : (z.quoted || []).slice(0, 2).includes(key); })())) { ex.chainAcrossSections = (ex.chainAcrossSections || 0) + 1; continue; }
          if (linkOf(into ? pr.surv : pr.away)) { ex.chainAcrossSectionsByLink = (ex.chainAcrossSectionsByLink || 0) + 1; continue; }
          ok(P1, c1, into ? RC.mergedInto : RC.mergedFrom, obs.blocks.some((b) => b.sec === h && b.known && b.id === key), `${what}: reply ${h.slice(0, 8)} names ${key} (${into ? 'merged into' : 'the survivor of'} ${JSON.stringify(n.text)} in reply ${n.sec?.slice(0, 8)}) and shows its items ${JSON.stringify([...about])}, with no known block ${key}; its blocks: ${JSON.stringify(obs.blocks.filter((b) => b.sec === h).map((b) => [b.id, b.known ? 'known' : '', b.items]))}`); } } }
    // Task N (M-Q1, answered 2026-12-15: decided (1) and (2); Q-M8-12 open): an EARLIER section than the merge's that names
    // the known thing K a later section's merge put into that later reply's thing S (K merged away, S a reply's id). Until
    // Task N the harness judged this only through `dup` (J-M8-2: two blocks with one report and one id), since the text
    // spoke only of a later reply. Decided (1): the section shows K's block by its key, holding that section's items about
    // K; (2) exactly one block there stands for K, and none is marked as the survivor or carries S's id ("a thing's block is
    // told apart by its section and its report"; "never marked as another reply's thing"), the earlier reply's own thing of
    // that id being another thing. Q-M8-12 (i), what K's block says of the merge and whether it offers acts: either
    // rendering admitted (A: the later-reply text with Go to the merge; B: nothing of the merge), counted (q812Form).
    // (Until Task N's second pass a pair of two referents was left out here.)
    // Task N, N-Q2 (decided 2026-12-15 by M-Q1 (1), (2) and Q-M7-1 A): the same holds when the earlier section h also made a
    // merge of its own that K survives as proposed (K a type's key, the other thing T no referent as proposed): K's one block
    // there holds that merge's note with its Clear decision, and h's items about K and about T. A pair of two referents in
    // the later merge (K a type's key, S its reply's referent) is judged too: which block shows it is Q-M8-2, so K's block
    // in h may also say a pointer to that merge (counted q812TwoRefs), but nothing in h stands for S. A merge of h's own that
    // K does not survive as proposed is a chain whose earlier note's block is Q-M8-2 as extended: not judged (counted)
    for (const n of obs.mergeNotes) { const q2 = (n.quoted || []).slice(0, 2); if (q2.length < 2) continue;
      const ks = q2.filter((x) => !isTid(x)), ts = q2.filter(isTid); if (ks.length !== 1 || ts.length !== 1) continue;
      const K = ks[0], S = ts[0], pr = pairOf(n); const two = typeSlots.has(K) && refAsProposed(S, n.sec);
      if (!two && (!pr || pr.surv !== S)) continue; // K the survivor (the known-survivor clause, judged above), or not placed
      const iN = g.replies.indexOf(n.sec), hm = (n.sec || '').slice(0, 8);
      for (const h of g.replies) { if (!(g.replies.indexOf(h) < iN)) continue; const rp = M.rpBySha.get(h); if (!rp) continue;
        const own = obs.mergeNotes.filter((m) => m.sec === h && (m.quoted || []).slice(0, 2).includes(K)); const Kset = new Set([K]); let ownOk = true;
        for (const m of own) { const t = (m.quoted || []).slice(0, 2).find((x) => x !== K); if (!t || !typeSlots.has(K) || (isTid(t) ? refAsProposed(t, h) : typeSlots.has(t))) { ownOk = false; break; } Kset.add(t); }
        if (!ownOk) { ex.earlierOwnMergeNotJudged = (ex.earlierOwnMergeNotJudged || 0) + 1; continue; }
        const about = new Set((rp.obj.mappings || []).filter((m) => m && (Kset.has(m.about) || Kset.has(m.referent))).map((m) => m.key));
        const shownHere = obs.items.filter((it) => it.sec === h && about.has(it.key));
        if (!shownHere.length && !own.length) { if (about.size) ex.earlierKnownNoItem = (ex.earlierKnownNoItem || 0) + 1; continue; }
        ex.earlierKnownJudged = (ex.earlierKnownJudged || 0) + 1; if (own.length) ex.earlierOwnMergeJudged = (ex.earlierOwnMergeJudged || 0) + 1; if (two) ex.q812TwoRefs = (ex.q812TwoRefs || 0) + 1; const bad = [];
        const kb = obs.blocks.filter((z) => z.sec === h && z.known && z.id === K && !z.splitFrom);
        if (kb.length !== 1) bad.push(`${kb.length} known block(s) ${K}`);
        // the items about K (and T) shown in a thing block of this section are in K's block (items outside any block, or in
        // a Split from block, are not judged here)
        const strayIn = shownHere.filter((it) => it.block && !it.block.startsWith('split:') && it.block !== `known:${K}`);
        if (strayIn.length) bad.push(`items about ${[...Kset].join(' or ')} shown in other blocks: ${JSON.stringify(strayIn.map((it) => [it.key, it.block?.replace(/[0-9a-f]{56}\|/, '|')]))}`);
        for (const m of own) if (!(m.blk && m.blk.known && m.blk.id === K && !m.blk.splitFrom) || !m.clear) bad.push(`the merge note ${JSON.stringify(m.text)} made here is on ${m.blk ? `${m.blk.known ? 'known ' : ''}${m.blk.id}${m.blk.report && !m.blk.known ? ` of ${m.blk.report.slice(0, 8)}` : ''}` : 'no block'}${m.clear ? '' : ', with no Clear decision'}, not on ${K}'s known block`);
        const ownS = (rp.obj.things || []).some((t) => t.id === S);
        const sBlocks = obs.blocks.filter((z) => z.sec === h && !z.known && !z.splitFrom && z.id === S);
        if (sBlocks.length > (ownS ? 1 : 0) || sBlocks.some((z) => z.report !== h)) bad.push(`${sBlocks.length} block(s) with data-thing ${JSON.stringify(S)} (reports ${JSON.stringify(sBlocks.map((z) => (z.report || '').slice(0, 8)))}); this reply ${ownS ? 'has one thing' : 'has no thing'} of that id`);
        const otherRep = obs.blocks.filter((z) => z.sec === h && !z.known && !z.splitFrom && z.report === n.sec && n.sec !== h);
        if (otherRep.length) bad.push(`block(s) ${JSON.stringify(otherRep.map((z) => z.id))} with the later reply's report`);
        const asSurv = obs.blocks.filter((z) => z.sec === h && z.mergedFromNote.some((t) => ptrId(t) === K));
        if (asSurv.length) bad.push(`block(s) ${JSON.stringify(asSurv.map((z) => z.id))} say the survivor's pointer ${JSON.stringify(asSurv.flatMap((z) => z.mergedFromNote))}`);
        ok(P1, c1, RC.earlierKnown, !bad.length, `${what}: reply ${h.slice(0, 8)}, earlier than the merge ${JSON.stringify(n.text)} made in reply ${hm} (${K} with its ${S}${two ? ', two referents' : ''})${own.length ? `, with its own merge(s) ${JSON.stringify(own.map((m) => m.text))}` : ''}, shows items ${JSON.stringify(shownHere.map((it) => it.key))}: ${bad.join('; ')}; its blocks: ${JSON.stringify(obs.blocks.filter((z) => z.sec === h).map((z) => [z.id, z.known ? 'known' : (z.report || '').slice(0, 8), z.items, [...z.mergedIntoNote, ...z.mergedFromNote], z.ownMergeNotes]))}`);
        for (const b of kb) { const want = `${K} is merged into ${S} of Reply ${hm} and will be saved with it.`; const strip = (t) => t.replace(/\s*Go to the merge$/, '');
          // Task T (CI 3104635 session 231): K's block also says one pointer per other merge into K made elsewhere, which CV-O2
          // requires there ("Every other section that shows a block for that known thing … says `{id} of Reply {h} is merged
          // into {thing}; …`", per merge) and the known-survivor clause judges. Only the pointers to this merge's S are this
          // clause's; another is set aside (counted, q812OtherPointers) only when a merge note of the section it names holds
          // its thing and K. Until Task T any second pointer failed here
          const otherPtr = (t) => { const g = /^(.+?) of Reply ([0-9a-f]{8}) is merged into (.+?); the merge is on its block in Reply \2\.$/.exec(strip(t)); return !!g && g[1] !== S && g[3] === K && obs.mergeNotes.some((z) => (z.sec || '').startsWith(g[2]) && (z.quoted || []).slice(0, 2).includes(g[1]) && (z.quoted || []).slice(0, 2).includes(K)); };
          const fromHere = b.mergedFromNote.filter((t) => !otherPtr(t)); if (fromHere.length < b.mergedFromNote.length) ex.q812OtherPointers = (ex.q812OtherPointers || 0) + 1;
          const textA = b.mergedIntoNote.length === 1 && strip(b.mergedIntoNote[0]) === want && b.goToMerge.includes('Go to the merge') && !fromHere.length;
          const textB = !b.mergedIntoNote.length && !fromHere.length;
          // two referents: Q-M8-2 (which block shows the later merge) also admits the known-survivor pointer for it
          const textP = two && !b.mergedIntoNote.length && fromHere.length === 1 && strip(fromHere[0]) === `${S} of Reply ${hm} is merged into ${K}; the merge is on its block in Reply ${hm}.` && b.goToMerge.includes('Go to the merge');
          const acts = b.allButtons.some((t) => NOACT.includes(t)); const conf = b.confirmation ? 'confirmation on it' : (b.confirmedElsewhereNote.length ? 'confirmation pointer' : 'no confirmation');
          ex.q812Form ||= {}; const kk = `${textA ? 'A (merged-into text)' : textB ? 'B (no merge text)' : textP ? 'Q-M8-2 (survivor pointer)' : 'other'}, acts ${acts ? 'offered' : 'not offered'}, ${conf}${own.length ? ', with its own merge' : ''}`; ex.q812Form[kk] = (ex.q812Form[kk] || 0) + 1;
          ok(P1, c1, RC.earlierKnownForm, textA || textB || textP, `${what}: the known block ${K} in reply ${h.slice(0, 8)}, earlier than the merge made in reply ${hm}: ${JSON.stringify([...b.mergedIntoNote, ...b.mergedFromNote])}${b.goToMerge.length ? '' : ', no Go to the merge'}; want ${JSON.stringify(want)} with Go to the merge, or no merge text${two ? ', or (two referents, Q-M8-2) the survivor pointer' : ''}`); } } }
    for (const b of obs.blocks.filter((z) => z.mergedIntoNote.length || z.mergedFromNote.length || z.mergedInto !== null)) // a block the page marks so, whatever note the harness found
      if (!obs.mergeNotes.some((n) => { const pr = pairOf(n); return pr && n.sec !== b.sec && (b.id === pr.away || b.id === pr.surv); })) {
        // Task K (V-O session 32): a chain of merges (a thing merged into a thing that is then merged away) puts the first
        // merge's note on a third block, the inner survivor's, where pairOf cannot tell its survivor; the note names the
        // thing all the same. Chains are not judged (noteChain; the text does not say which thing such a pointer names):
        // counted apart, not failed
        // (K-Q2, answered 2026-12-15: the block of an earlier merge's note and the pointer's {id} are Q-M8-2, either admitted)
        if (obs.mergeNotes.some((n) => n.sec !== b.sec && !pairOf(n) && (n.quoted || []).slice(0, 2).includes(b.id))) { ex.mergeChainPointer = (ex.mergeChainPointer || 0) + 1; continue; }
        // Task L (CI 620b72b, V-O session 183): the pointer of a chain's survivor names the thing an earlier merge of the chain
        // took away ({id} of Reply {h} is merged into {survivor}), and that merge's note names {id} and the thing it was
        // merged with, not the survivor. Q-M8-2 as extended (K-Q2): admitted when a note in another section names the
        // pointer's {id} and is linked to the block's thing by another merge note of the chain; counted, not judged
        if (chainPointerNote(obs, b)) { ex.mergeChainPointer = (ex.mergeChainPointer || 0) + 1; continue; }
        fail(P1, c1, b.mergedFromNote.length ? RC.mergedFrom : RC.mergedInto, `${what}: the block ${b.id} in reply ${b.sec?.slice(0, 8)} reads ${JSON.stringify([...b.mergedIntoNote, ...b.mergedFromNote])}, but no merge note in another section names it`); }
    madeInCheck(obs, what); // Task J (Q-M7-1 A)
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
    // Task AN (Q-M8-13 A, CV-O3: an item is reopened "while" R-S39, applying the merges and splits as a save made now gives
    // them, moves it to open): a decision on another item can determine or undetermine a merge, so an item's text may turn
    // to or from `Open after …` with no act naming it. That change is judged by anReopenText, not here (counted)
    // Task AR (7a63e30 session 176): also from one Open after text to another (a Reject thing that leaves a merge undetermined,
    // S5, while a split still moves the item: the merge's text gives way to the split's), judged by anReopenText as well
    const OA = /^Open after the (merge|split):/; const reoT = (x, y) => OA.test(x.dec) !== OA.test(y.dec) || (OA.test(x.dec) && OA.test(y.dec) && x.dec !== y.dec);
    if (allow.act) { // an act: decisions only for the keys it names; other changes (relations, confirmations, merges, splits) counted
      for (const [k, x] of Object.entries(a.items)) { const y = b.items[k]; if (!y || allow.keys.has(k)) continue; if (reoT(x, y)) { ex.an ||= {}; ex.an.reopenTextChangedByAct = (ex.an.reopenTextChangedByAct || 0) + 1; continue; } ok(P1, c1, 'an act changes decisions only for the keys it names', x.dec === y.dec, `${what}: ${k} ${JSON.stringify(x.dec)} → ${JSON.stringify(y.dec)}`); if (x.rel !== null && y.rel !== null && x.rel !== y.rel) ex.actSideEffects[`${allow.act}:relation`] = (ex.actSideEffects[`${allow.act}:relation`] || 0) + 1; }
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
  const saveNow = async () => { const w_ = { t0: Date.now(), t1: null }; dlWins.push(w_); try { return await saveNow0(); } finally { w_.t1 = Date.now(); } };
  const saveNow0 = async () => { rec.push({ t: 'save' }); let dl = null; const h = (d) => { dl = d; }; page.on('download', h); await page.getByRole('button', { name: 'Save SDD', exact: true }).click(); await settle(); const t0 = Date.now(); while (!dl && Date.now() - t0 < 2500) await page.waitForTimeout(100); page.off('download', h); if (!dl) return null; M.savedNames.push(dl.suggestedFilename()); return readFileSync(await dl.path()); };

  async function buildAndCopy(lines) {
    rec.push({ t: 'build', lines });
    const before = stateOf(o); const rmB = reopenModel(); // Task AN (Q-M8-13 A): the items reopened when Build prompt is pressed
    await page.getByLabel('Lines per batch', { exact: true }).fill(lines ? String(lines) : ''); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
    const nb = await page.locator('[data-testid="batch"]').count(); M.prompts = []; M.replies = new Map();
    for (let b = 0; b < nb; b++) {
      const text = await copyPrompt(b); const p = parsePromptV4(text); const P = f(`prompt-${allPrompts.length}.txt`); /* Task F: one file per prompt built; before, `prompt-${b}.txt` was written again at each build, so a replaced prompt's file held its replacement */ writeFileSync(P, text); corpus.addText(text); for (const l of [...p.dataLines, ...p.knownLines]) corpus.addJson(l);
      M.prompts.push({ text, path: P, keys: p.data.map((d) => d.key), known: p.known, previous: p.previous, batch: p.batch });
      allPrompts.push({ sha: sha(Buffer.from(text, 'utf8')), bytes: Buffer.byteLength(text, 'utf8'), path: P, batch: b, nb });
    }
    { // reliance: the CLI's C-S3 PromptSet for the same inputs (its warnings, e.g. W-PROMPT-LINES, are shown by the page)
      const od = f('promptset'); const args = ['prompt', K, I, ...(lines ? ['--max-lines', String(lines)] : []), ...(M.prevPath ? ['--previous', M.prevPath] : []), '--out-dir', od];
      // Task P (m8-p-b V-O session 1, m8-p-d session 3): V-O3 found the page's quoted W-PROMPT-LINES missing from the reliance
      // set from step 0. The call is retried once when it exits non-zero or writes no PromptSet, and the failure is recorded
      // (notes; counted, reliancePromptRetried); the note showed the cause, E-OUT-EXISTS (a pin's work directory, fixed above)
      let pr = await sdd(args, { netlog: NETLOG });
      if (pr.code !== 0 || !existsSync(join(od, 'prompt-set.jsonld'))) { ex.reliancePromptRetried = (ex.reliancePromptRetried || 0) + 1; ex.notes.push(`reliance sdd prompt: exit ${pr.code}, PromptSet ${existsSync(join(od, 'prompt-set.jsonld')) ? 'written' : 'absent'}, stderr ${JSON.stringify((pr.stderr || '').slice(0, 300))}; retried`); pr = await sdd(args, { netlog: NETLOG }); }
      corpus.addText(pr.stdout.toString('utf8')); corpus.addText(pr.stderr || '');
      for (const fn of ['prompt-set.jsonld']) { const fp = join(od, fn); if (existsSync(fp)) corpus.addJson(readFileSync(fp, 'utf8')); }
    }
    o = await observe(page); sameState(before, stateOf(o), 'build/copy');
    // Task AN (Q-M8-13 A; CV-O3 Build prompt: "It counts as open for Build prompt (C-S3 --keys), as a reconsidered item
    // does"): each reopened key is in the prompts built. One a validated reply already covers is counted apart (whether
    // C-S3's --keys hold a covered open item is not what the ruling adds), with whether the prompts hold it
    { const keys = new Set(M.prompts.flatMap((p) => p.keys));
      for (const [k, r] of rmB) { if (r.kind === 'unknown') continue; if (M.latest.has(k)) anc(`promptCoveredReopened ${keys.has(k) ? 'in the prompts' : 'not in the prompts'}`); /* Task AO (S8): judged as well */ anc('promptJudged');
        ok(P1, c1, RC.anReopenPrompt, keys.has(k), `Build prompt at step ${step}: ${k}, reopened by the ${r.kind} (${r.e.desc} at step ${r.e.step}), is not among the prompts' keys (${M.prompts.length} batch(es): ${JSON.stringify([...keys]).slice(0, 300)})`); } }
    return nb;
  }
  // Task J: opts.fmt, a paste style other than r's draw (a later reply: the same answer as another paste, so a different
  // reply naming the same known things); opts.fresh, never the same reply again; kind 'fixed' pastes opts.text (a witness file)
  const fmtPaste = (obj, fmt) => (fmt === 'indent4' ? JSON.stringify(obj, null, 4) + '\n' : fmt === 'note' ? 'Reply follows.\n\n```json\n' + JSON.stringify(obj, null, 2) + '\n```\n' : toPaste(obj, fmt));
  async function paste(b, kind, opts = {}) {
    const pmt = M.prompts[b]; if (!pmt) return;
    const valid = kind === 'fixed' ? null : g4.reply(pmt.text); let text, expect = null, cls = kind;
    const earlier = pasteLog.filter((z) => z.sha && z.b === b);
    let ckPrompt = pmt.path; // the prompt the CLI checks the reply against (reliance): the current prompt of its batch
    let replaced = false;
    // the same reply checked again (CV-O2): an earlier validated paste's exact text. Task F (Q-D2, option A; CV-O1 as revised
    // 2026-12-14: "A reply is checked against the current prompt of its batch: the last one built for that batch. A reply
    // made for a prompt that has since been replaced is checked against its replacement, and is validated only if it
    // passes that check"). Before: "which prompt the page checks it against is not stated" and the harness accepted the
    // CLI's verdict on any prompt built in the session (counted as againSupersededValidated); now it is checked against the
    // current prompt only, and the verdict is not assumed (expect null: the CLI on the current prompt decides)
    if (kind === 'fixed') { text = opts.text; expect = 'validated'; }
    else if (kind === 'valid' && !opts.fresh && earlier.length && r.bool(0.25)) { const z = r.pick(earlier); text = z.text; expect = null; cls = 'again'; replaced = z.pmtText !== pmt.text; }
    else if (kind === 'valid') { text = opts.fmt ? fmtPaste(valid, opts.fmt) : toPaste(valid, r.pick(['fenced', 'bare', 'compact'])); expect = 'validated'; }
    else if (kind === 'mutated') { const mu = mutate(valid, parsePromptV4(pmt.text), r, r.pick(MUTATIONS)); if (!mu) return paste(b, 'valid'); text = toPaste(mu.reply); expect = 'rejected'; cls = `mutated:${mu.what.split(' ')[0]}`; }
    else if (kind === 'decides') { // v1.0 K2: thing-level decision-like members (R-S10)
      const x = JSON.parse(JSON.stringify(valid)); const w = r.pick(['confirmation', 'mergedInto', 'relation', 'acceptance']);
      if (w === 'relation') { const a = x.mappings.find((m) => 'about' in m); if (!a) return paste(b, 'valid'); a.relation = 'bfo:BFO_0000178'; }
      else if (!x.things.length) return paste(b, 'valid'); else { const t = r.pick(x.things); t[w] = w === 'mergedInto' ? 't1' : { by: 'Mallory', at: '2026-01-01T00:00:00Z' }; }
      text = toPaste(x); expect = 'rejected'; cls = `decides:${w}`;
    } else { const k = k2Paste(r, valid); text = k.text; expect = k.expect === 'either' ? null : k.expect; cls = `k2:${k.id}`; }
    ex.pastes[cls] = (ex.pastes[cls] || 0) + 1; corpus.addPaste(text);
    // Task M (m8-m-a V-O session 246): CV-O1 (Q-D2, option A): "A paste is checked (SDD C-S4) against the **current prompt** of
    // the reply's `batch` … A paste whose `batch` no current prompt has is rejected with C-S4's E-CHK-BATCH row against the
    // current prompt of batch 1." Until Task M the CLI's reliance check took the prompt of the batch the session pasted for,
    // so a reply made for a replaced prompt set (`2/3` after a rebuild into two batches) was checked against batch 2/2 while
    // the page, as the text says, checks it against batch 1/2; the page's E-CHK-BATCH message then was not in the corpus
    { const lab = /"batch"\s*:\s*"([^"]*)"/.exec(text)?.[1];
      if (lab !== undefined && pmt.batch != null && lab !== pmt.batch) { const cur = M.prompts.find((z) => z.batch === lab); ckPrompt = (cur || M.prompts[0]).path; if (!cur) ex.batchNoCurrent = (ex.batchNoCurrent || 0) + 1; } }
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
    // Task T (CI 3104635 session 230): "the same reply checked again" is a reply checked earlier on this page, since the
    // last load (startOver loads the page afresh and resets the model's replies). Until Task T the harness also counted a
    // reply checked in an earlier phase, so the known phase's first paste of such a reply set no M.latest, an Accept on it
    // was modelled with no reply, and judgeSdd threw on the save
    const sameReply = !!shaR && rep.status === 'validated' && pasteLog.slice(M.pasteBase || 0, -1).some((z) => z.sha === shaR);
    if (shaR && rep.status === 'validated' && !sameReply && pasteLog.slice(0, M.pasteBase || 0).some((z) => z.sha === shaR)) ex.sameReplyEarlierPhase = (ex.sameReplyEarlierPhase || 0) + 1;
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
      // Task L (CI 620b72b, V-O session 80): a different reply every key of which is accepted in this session on another
      // reply has no item shown with it (CV-O2: "an item accepted in this session with the reply it was accepted on").
      // Whether its section is shown is the judge's question L-Q1 (open): either outcome admitted, counted (lQ1); the verdict
      // is still judged against the CLI on the current prompt
      const cov = validated && !sameReply ? (answerOf(text)?.mappings || []).filter(Boolean).map((m) => m.key) : [];
      const noItem = cov.length > 0 && cov.every((k) => { const d = M.dec.get(k); return d?.d === 'accept' && d.reply?.rp?.sha && d.reply.rp.sha !== shaC && o.items.some((it) => it.key === k && it.sec && it.sec !== shaC); });
      if (noItem) { ex.lQ1 ||= {}; const kk = shown.includes(shaC) ? 'its section shown' : 'no section'; ex.lQ1[kk] = (ex.lQ1[kk] || 0) + 1; }
      ok(P1, c1, RC.current, !!rep && validated === (rep.status === 'validated') && (!validated || shown.includes(shaC) || (sameReply && !sec0) || noItem), `${cls}${replaced ? ' (a reply made for a prompt since replaced)' : ''}: page ${o.status}, the CLI on the current prompt of batch ${b + 1} ${rep?.status ?? 'none'}${validated && !shown.includes(shaC) && !(sameReply && !sec0) ? `; no section shows that check's report ${shaC?.slice(0, 8)} (shown ${JSON.stringify(shown.map((h) => h.slice(0, 8)))})` : ''}${rep?.reliance ? `; the CLI on each prompt built in the session: ${rep.reliance}` : ''}`); }
    sameState(before, stateOf(o), `paste ${cls}`);
    if (validated && rep && rep.status === 'validated') {
      const obj = cls === 'valid' ? JSON.parse(JSON.stringify(valid)) : answerOf(text);
      if (obj && Array.isArray(obj.mappings)) { const rp = { obj, text, rep, repText, sha: sha(Buffer.from(repText)) }; M.replies.set(bEff, rp); M.rpBySha.set(rp.sha, rp); if (pasteLog.length) pasteLog.at(-1).sha = rp.sha; if (!sameReply) for (const m of obj.mappings) M.latest.set(m.key, { rp, m }); } // Task E: the same reply checked again "changes nothing" (CV-O2): the replies keep the order in which they were first checked, and an undecided item stays with "the latest validated reply that covers it" (W-PRO1-Δ26)
    } else { M.rejectedSinceSave = true; }
    if (validated) knownCoverage(); // Task J
    trace.push({ t: 'paste', b, cls, status: o.status });
  }
  // V-O1: "Cancel or Escape on a dialog ... record no act". The dismissal is judged here (nothing changed) and by the next
  // export's comparison (no act in its place: the order clause)
  async function dialogDismiss(d, what, R = r) {
    const s0 = stateOf(o); const how = R.bool(0.5) ? 'Escape' : 'Cancel'; rec.push({ t: 'dlgDismiss', how, what });
    if (how === 'Escape') await page.keyboard.press('Escape'); else await d.getByRole('button', { name: 'Cancel', exact: true }).click();
    await settle(); o = await observe(page); const s1 = stateOf(o); const open = await d.isVisible().catch(() => false);
    ok(P1, c1, AC.cancel, !open && JSON.stringify([s0.items, s0.conf, s0.merges, s0.splits]) === JSON.stringify([s1.items, s1.conf, s1.merges, s1.splits]), `${how} on the ${what} dialog: ${open ? 'the dialog is still open' : 'the state changed'}`);
    ex.dismissals = (ex.dismissals || 0) + 1; trace.push({ t: 'dlgDismiss', how, what });
  }
  // V-O1's one exception: a chosen relation a later reply or a merge makes unavailable is cleared, with CV-O2's text and no act
  // Task J (CV-O2 as revised 2026-12-14, Merge with…: "When a decision changes this, the chooser comes or goes, and a choice
  // it held is cleared, with `The relation for {key} was cleared: it no longer fits.` and no act"): after an act (allowGone),
  // an item whose decision the act left as it was and whose chooser went, with a choice, must say so as well
  async function relClearedCheck(before, after, what, allowGone = false) {
    for (const [k, y] of Object.entries(after.items)) { const x = before.items[k]; if (!x || !x.rel) continue; const gone = allowGone && y.rel === null && x.dec === y.dec; if (y.rel !== '' && !gone) continue; // the chooser is still there, its choice gone (or, after an act, the chooser went)
      const shown = await page.evaluate(({ k }) => [...document.querySelectorAll('[data-testid="item"]')].filter((e) => e.dataset.key === k).some((e) => [...e.querySelectorAll('[data-testid="relation-cleared"]')].some((t) => t.textContent.replace(/\s+/g, ' ').trim() === `The relation for ${k} was cleared: it no longer fits.`)), { k });
      ok(P1, c1, AC.relCleared, shown, `${what}: the relation ${x.rel} of ${k} was cleared with no relation-cleared text`); M.rel.delete(k); (M.relGone ||= new Map()).set(k, `${what} (${x.rel}: ${y.rel === null ? "the chooser went" : "the chooser emptied"}, relation-cleared text ${shown ? "shown" : "not shown"})`); }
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
    // Task L: the pointer whose Go to the merge is pressed (the first of the block's), read before the click (no act)
    const ptr = await page.evaluate(({ j }) => { const el = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')][j]; const a = el && [...el.querySelectorAll('[data-testid="go-to-merge"]')].find((x) => x.closest('[data-testid="thing"]') === el); const n = a && a.closest('[data-testid="merged-from-note"], [data-testid="merged-into-note"]'); return n ? n.textContent.replace(/\s+/g, ' ').trim() : null; }, { j: b.j });
    const done_ = await markClick(({ j }) => { const el = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')][j]; if (!el) return false; const a = [...el.querySelectorAll('[data-testid="go-to-merge"]')].find((x) => x.closest('[data-testid="thing"]') === el); if (!a) return false; a.setAttribute('data-vo-go', ''); return true; }, { j: b.j });
    if (!done_) return;
    await page.waitForTimeout(300); // a smooth scroll ends
    const f = await page.evaluate(() => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const a = document.activeElement; const n = a && a.closest('[data-testid="merge-note"]'); if (!n) return { inNote: false, at: a ? `${a.tagName}${a.getAttribute('data-testid') ? `[${a.getAttribute('data-testid')}]` : ''}` : null };
      const r = n.getBoundingClientRect(); return { inNote: true, quoted: [...(n.querySelector('[data-testid="merge-note-text"]') || n).querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)) /* Task Z: the note's text */, sec: n.closest('[data-testid="reply"]')?.dataset.report ?? null, inView: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }; });
    o = await observe(page);
    // Task L (CI 620b72b, V-O sessions 53, 61): in a chain of merges the pointer names the thing an earlier merge of the
    // chain took away, and its Go to the merge brings that merge's note, which names the pointer's {id} and not the block's
    // thing. Which note and which {id} are Q-M8-2 as extended (K-Q2): admitted when the note focused names the pointer's
    // {id} and is linked to the block's thing by another merge note (counted, goToChain); still judged: the focus in a merge
    // note, in another section, in view
    const pid = ptr ? ptrId(ptr) : null; const chainGo = f.inNote && !f.quoted.includes(b.id) && pid && f.quoted.includes(pid) && chainLinked(o, b.id, { quoted: f.quoted });
    if (chainGo) ex.goToChain = (ex.goToChain || 0) + 1;
    ok(P1, c1, RC.goTo, f.inNote && (f.quoted.includes(b.id) || chainGo) && f.sec !== b.sec && f.inView, `${what}: Go to the merge on ${b.id} in reply ${b.sec?.slice(0, 8)}${ptr ? ` (pointer ${JSON.stringify(ptr)})` : ''}: ${f.inNote ? `the focus is in the merge note naming ${JSON.stringify(f.quoted)} in reply ${f.sec?.slice(0, 8)}${f.inView ? '' : ', out of view'}` : `the focus is on ${f.at}, not in a merge note`}`);
    sameState(before, stateOf(o), `${what}: Go to the merge`);
  }
  // Task Z (V-O1 as revised 2026-12-19: "selecting a node, opening a details element … record no act, change no decision
  // and write nothing"; CV-O2 "Selecting a node"): a structure node pressed by click, Enter or Space. A field node opens its
  // item's review and focuses the item; the thing node opens the block's details and focuses them (their summary, or the
  // details element: Z-Q2). Any act the page recorded shows at the next export (V-O1 acts as performed).
  async function zSelect(what) {
    const L = () => page.locator('[data-testid="structure-field"], [data-testid="structure-thing"]').filter({ visible: true }); const n = await L().count(); if (!n) return;
    const k = rz.int(0, n - 1); const how = rz.pick(['click', 'Enter', 'Space']); const before = stateOf(o); const p0 = performed.length; rec.push({ t: 'zSelect', k, how });
    const loc = L().nth(k); const info = await loc.evaluate((e) => ({ field: e.dataset.testid === 'structure-field', key: e.dataset.key ?? null }));
    // Task AM (CI 9d11691, V-O session 274, not reproduced: 11 runs on three pages, and 4 with the CPU slowed 4 and 8 times):
    // on the CI runner the focus was on BODY after Enter on a thing node, so the node or the details had left the DOM. CV-O2
    // (Selecting a node) sets no time, and V-O1 judges what selecting does, not how fast: the key is pressed only once the
    // node holds the focus (focused again once if a render took it, counted zRefocused), and the state is read until it
    // holds, for up to 2 s (counted zSelectLate). A page that leaves the focus elsewhere still fails
    if (how === 'click') await loc.click(); else { await loc.focus(); if (!(await loc.evaluate((e) => e === document.activeElement))) { ex.zRefocused = (ex.zRefocused || 0) + 1; await loc.focus(); } await page.keyboard.press(how); } await settle(); await page.waitForTimeout(150);
    const zGood = (x) => (info.field ? x.itemFocused && x.reviewOpen && x.itemInView : x.detailsFocused && x.detailsOpen);
    const zProbe = () => page.evaluate(({ key }) => { const a = document.activeElement; const it = key ? [...document.querySelectorAll('[data-testid="item"]')].find((x) => x.dataset.key === key) : null;
      const td = a && a.closest('[data-testid="thing-details"]'); const r_ = it ? it.getBoundingClientRect() : null;
      return { itemFocused: !!it && it === a, reviewOpen: !!it && !!it.querySelector('[data-testid="item-review"]')?.hasAttribute('open'), itemInView: !!r_ && r_.bottom > 0 && r_.top < innerHeight,
        detailsFocused: !!td && (a === td || a === td.querySelector(':scope > summary')), summaryFocused: !!td && a === td.querySelector(':scope > summary') /* Task AN (Z-Q2 A) */, detailsOpen: !!td && td.hasAttribute('open'), at: a ? `${a.tagName}[${a.dataset?.testid ?? ''}]` : null }; }, { key: info.key });
    let f = await zProbe(); if (!zGood(f)) { for (let t = 0; t < 20 && !zGood(f); t++) { await page.waitForTimeout(100); f = await zProbe(); } if (zGood(f)) ex.zSelectLate = (ex.zSelectLate || 0) + 1; }
    o = await observe(page); ex.zSelects = (ex.zSelects || 0) + 1;
    ok(P1, c1, RC.zSelect, performed.length === p0 && zGood(f), `${what}: ${how} on ${info.field ? `the field node ${info.key}` : 'a thing node'}: ${JSON.stringify(f)}`);
    // Task AN (Z-Q2 A, confirmed 2026-12-20; UI-CONTRACT "The thing node's focus"): the <summary>, the details element itself not admitted
    if (!info.field) { anc('zq2Judged'); ok(P1, c1, RC.anZQ2, f.summaryFocused && f.detailsOpen, `${what}: ${how} on a thing node: ${JSON.stringify(f)}`); }
    sameState(before, stateOf(o), `${what}: selecting a structure node (${how})`);
  }
  // an act on items: returns after observing; `targets` are the keys allowed to change
  async function act(kind, fn, targets, extra = {}) {
    const before = stateOf(o); const bo = o; const by = M.name; const r0 = rec.length; const tc = Date.now(); const done_ = await fn(); const t1 = Date.now();
    if (!done_) return null;
    // Task F: a null-equivalents act has "the time of the commit" (CV-O2, 2026-12-14): its window starts at the commit (the
    // Tab, Enter or save), not at the first keystroke
    const t0 = typeof done_ === 'object' && done_.tCommit ? done_.tCommit : tc;
    o = await observe(page); ex.acts[kind] = (ex.acts[kind] || 0) + 1; M.actSinceSave = true; trace.push({ t: kind, ...extra });
    // Task AN (Q-M8-6 C): a later thing act (this one included, before its checks) ends what RC.anRtAbout judges (the state Reject thing left)
    if (['merge', 'split', 'confirm', 'clearConfirm', 'clearThingAct'].includes(kind)) M.anThingActs = (M.anThingActs || 0) + 1;
    cardChecks(o, `act ${kind}`); // Task R
    performed.push({ kind, extra, by, t0, t1, before, after: stateOf(o), bo, ao: o, rec: rec.slice(r0), targets, step });
    const after = stateOf(o);
    sameState(before, after, `act ${kind}`, { act: kind, keys: targets, thing: extra.thingAct, conf: extra.conf });
    if (kind !== 'relation') await relClearedCheck(before, after, `act ${kind}`, true); // Task J: any act (before: a merge only)
    if (['merge', 'split', 'confirm', 'clearConfirm', 'clearThingAct', 'rejectThing'].includes(kind)) reconcileMade();

    adopt(o, `act ${kind}`);
    // Task AN (Q-M8-4 A, 2026-12-20; CV-O2 Relation: "A type's current referentClass is that of the proposal currently
    // shown for it"): Reconsider or Keep as carried on a carried type with no decision and no covering reply leaves its
    // proposal shown its carried record, so no attribute's chooser changes (metamorphic: before and after the act)
    if (kind === 'reconsider' || kind === 'keep') { const X = extra.key ?? [...rec.slice(r0)].reverse().find((z) => z.t === 'item')?.key;
      if (X && typeSlots.has(X) && !M.dec.has(X) && !M.latest.has(X) && carriedOf(X)?.acceptance) { const sig = (ob) => new Map(ob.items.filter((it) => zAttr(it.key)).map((it) => [it.key, JSON.stringify(it.chooser ? [it.chooser.options, it.chooser.groups] : null)]));
        const s0 = sig(bo), s1 = sig(o);
        // Task AO: W-PRO8-Δ36's state needs an attribute showing the Relation chooser before the act. Task AN judged the clause
        // without an attribute of that type showing one, so its 146 passes compared no such chooser (vacuous); now such an act is
        // counted (q84NoChooser), not judged
        if (![...s0].some(([k, v]) => v !== 'null' && OWNER.get(k) === X)) anc('q84NoChooser'); else { anc('q84Judged');
        const ch = [...s0].filter(([k, v]) => s1.has(k) && s1.get(k) !== v).map(([k, v]) => `${k}: ${v.slice(0, 160)} → ${s1.get(k).slice(0, 160)}`);
        ok(P1, c1, RC.anQ84, !ch.length, `${kind} on the carried type ${X} (no decision, covered by no reply; its carried referentClass ${carriedOf(X).referentClass}) at step ${step}: choosers changed: ${ch.join(' | ').slice(0, 700)}`); } } }
    if (kind === 'rejectThing') for (const [k, y] of Object.entries(after.items)) { const x = before.items[k]; if (!x || x.dec === y.dec || targets.has(k) || extra.reoPre?.has(k)) continue; // reached beyond the targets (counted above): the model follows
      if (y.dec === `Rejected by ${M.name}`) { const src = replyOfKey(k); M.dec.set(k, { d: 'reject', by: M.name, t0, t1, reply: src && { rp: src.rp, m: src.m } }); if (carriedOf(k)) { M.recon.add(k); M.cleared.delete(k); } }
      else if (carriedOf(k) && y.dec === RECON(carriedOf(k).acceptance.by)) { M.dec.delete(k); M.recon.add(k); M.cleared.delete(k); } }
    return { t0, t1, before, after };
  }
  // ---- the thing acts, as functions (Task J: the random part calls them with r, its draws in the order they were made
  // before; the known phase and the scripted sessions call them with their own draws)
  const madeOf = (b) => (b.known ? { id: b.id, known: true, report: null } : { id: b.id, known: false, report: b.report });
  const knownShownIn = (id) => new Set(o.blocks.filter((z) => z.known && z.id === id).map((z) => z.sec)).size;
  const countKnownAct = (kind, b) => { if (!b.known) return; ex.knownActs = { ...(ex.knownActs || {}), [kind]: ((ex.knownActs || {})[kind] || 0) + 1 }; if (knownShownIn(b.id) >= 2) ex.knownActsMultiSection = { ...(ex.knownActsMultiSection || {}), [kind]: ((ex.knownActsMultiSection || {})[kind] || 0) + 1 }; };
  async function doConfirm(b) {
    countKnownAct('confirm', b);
    const w = await act('confirm', () => blockButton(b.ref, 'Confirm assessed', b.j), new Set(), { conf: new Set([b.ref]), ref: b.ref });
    if (w) { M.conf.set(b.ref, { by: M.name, t0: w.t0, t1: w.t1, cls: termCls(b.cls) }); M.confHist.push({ by: M.name, t0: w.t0, t1: w.t1 });
      // Task AS (judge-ar-19c068c2 session 113): each Confirm assessed act stands until a Clear decision names it, per thing,
      // whatever merges are made (CV-O2: "Clear decision undoes it"; V-O1: confirmations change only for what the act names)
      if (!b.splitFrom && b.id) (M.confActs ||= new Map()).set(b.ref, { by: M.name, t0: w.t0, t1: w.t1, thing: b.known ? { known: b.id } : { report: b.report, id: b.id } });
      if (!b.splitFrom && b.id && b.sec) { const m = madeOf(b); for (const z of M.made.filter((z) => z.kind === 'confirm' && z.id === m.id && z.known === m.known && z.report === m.report)) M.made.splice(M.made.indexOf(z), 1); // "The session holds one Confirm assessed act per thing, the latest"
        const e = { kind: 'confirm', sec: b.sec, ...m, step }; e.desc = madeDesc(e); M.made.push(e); } }
    return w;
  }
  async function doClearConfirm(b) {
    const anPre = anBeforeUndo(); // Task AN
    const w = await act('clearConfirm', () => blockButton(b.ref, 'Clear decision', b.j), new Set(), { conf: new Set([b.ref]), ref: b.ref });
    if (w) { M.conf.delete(b.ref);
      // Task AS (judge-ar-19c068c2 session 113): a merge's authoritative block "alone holds … any confirmation of either thing"
      // (CV-O2). With both things confirmed it shows one; its Clear decision undoes that act only (the export's
      // clearConfirmation names it), and the other thing's Confirm assessed act still stands, so the block shows it next.
      // Until Task AS the model keyed confirmations by block alone, and took the block as unconfirmed after the clear
      if (M.confActs && !b.splitFrom && b.id) { const T = b.known ? { known: b.id } : { report: b.report, id: b.id }; const mb = membersOf(T);
        if (!mb.unknown) { const own = [...M.confActs].filter(([, a]) => a.thing && mb.mem.some((u) => sameThing(a.thing, u)));
          const gone = own.find(([, a]) => CONFIRMED(a.by) === b.confirmation) ?? (own.length === 1 ? own[0] : null); if (gone) M.confActs.delete(gone[0]);
          const rest = own.filter((x) => x !== gone).sort((x, y) => y[1].t0 - x[1].t0);
          if (gone && rest.length) { M.conf.set(b.ref, { by: rest[0][1].by, t0: rest[0][1].t0, t1: rest[0][1].t1 }); anc('asConfStandsAfterClear'); } } }
      // Task O (CI 4ab8a6e, V-O session 61): two splits of one known thing made in one section show two blocks with one ref,
      // and the Clear decision pressed undoes the split whose block it is. Until Task O a split was taken as undone only when
      // no block Split from that thing stayed in the section, so with two splits neither left the model, and the attributes
      // of the one undone were still taken as split (a block elsewhere wanted; Reject thing's scope computed without them).
      // Now, failing that, the split undone is the one of them whose moved attributes no block Split from that thing holds
      // after the act, in any section (the pressed block may hold none: there its section was kept for the acts, and the
      // moved attributes were shown with a later reply), when exactly one is (counted, splitOfTwoUndone)
      const splitGone = (z) => !o.blocks.some((y) => y.splitFrom === b.splitFrom && z.moved.some((k) => y.items.includes(k)));
      const e = b.splitFrom ? (M.made.find((z) => z.kind === 'split' && z.sec === b.sec && z.from === b.splitFrom && !o.blocks.some((y) => y.sec === b.sec && y.splitFrom === b.splitFrom && !y.splitElsewhere))
          || (() => { const c = M.made.filter((z) => z.kind === 'split' && z.sec === b.sec && z.from === b.splitFrom && splitGone(z)); if (c.length === 1) { ex.splitOfTwoUndone = (ex.splitOfTwoUndone || 0) + 1; return c[0]; } return undefined; })())
        : M.made.find((z) => z.kind === 'confirm' && z.id === b.id && z.known === !!b.known && (b.known || z.report === b.report));
      if (e) { M.made.splice(M.made.indexOf(e), 1); afterClear(e, `step ${step}`); }
      if (b.splitFrom) anAfterUndo(anPre, e, `step ${step}: Clear decision on a split`); } // Task AN (Q-M8-13 A, CV-O3 Undo)
    return w;
  }
  async function doMerge(b, R, items, blocks, pickJ = null) {
    countKnownAct('merge', b);
    rec.push({ t: 'mergeOn', sec: b.sec, ref: b.ref, j: b.j }); const notes0 = o.mergeNotes.map(pairKey); let picked = null, pickedValue = null, pickedRef = null;
    const w = await act('merge', async () => { if (!(await blockButton(b.ref, 'Merge with…', b.j))) return false; const d = page.locator('[data-testid="dialog-merge"]'); const radios = d.locator('input[type="radio"]'); const nR = await radios.count(); if (nR && R.bool(0.15)) { await dialogDismiss(d, 'merge', R); return false; } if (!nR) { ex.emptyMergeDialogs = (ex.emptyMergeDialogs || 0) + 1; rec.push({ t: 'dlgCancel' }); await d.getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); return false; }
      // Task AR (fourth settlement V1, S2 B): the dialog offers the block's own section's reply things and the known things;
      // a reply thing of another section is judged (arV1) and never drawn. On a page that offers none, the draws are those
      // made before Task AR, one for one; on one that does, the draw is made among the choices V1 allows
      const meta = await radios.evaluateAll((rs) => rs.map((e) => [e.getAttribute('data-thing'), e.getAttribute('data-report'), e.hasAttribute('data-known')]));
      const foreign = meta.map((m, i) => (!m[2] && m[1] && b.sec && m[1] !== b.sec ? i : -1)).filter((i) => i >= 0); const allowed = meta.map((_, i) => i).filter((i) => !foreign.includes(i));
      ok(P1, c1, RC.arV1, !foreign.length, `Merge with… on ${b.known ? 'the known block ' : ''}${b.id ?? b.ref} in reply ${b.sec?.slice(0, 8)} at step ${step}: choices of another section ${JSON.stringify(foreign.map((i) => [meta[i][0], String(meta[i][1]).slice(0, 8)]))}`);
      if (foreign.length) anc('arV1Foreign');
      if (!allowed.length) { ex.arV1OnlyForeign = (ex.arV1OnlyForeign || 0) + 1; rec.push({ t: 'dlgCancel' }); await d.getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); return false; }
      { let j = pickJ ? await pickJ(radios, nR) : foreign.length ? allowed[R.int(0, allowed.length - 1)] : R.int(0, nR - 1);
        if (foreign.includes(j)) { anc('arV1Redrawn'); j = allowed[R.int(0, allowed.length - 1)]; } picked = await radios.nth(j).evaluate((e) => e.getAttribute('data-thing') ?? (e.closest('label')?.textContent || e.getAttribute('aria-label') || e.value || '').replace(/\s+/g, ' ').trim()); pickedValue = await radios.nth(j).getAttribute('value'); pickedRef = await radios.nth(j).evaluate((e) => (e.hasAttribute('data-thing') ? { report: e.getAttribute('data-report'), known: e.hasAttribute('data-known') } : null)); /* Task Z (§13 reading (4); UI-CONTRACT dialog-merge): the choice's thing is its data-thing, with data-report or data-known */ rec.push({ t: 'mergePick', j, label: picked }); await radios.nth(j).check(); } rec.push({ t: 'mergeGo' }); await d.getByRole('button', { name: 'Merge', exact: true }).click(); await settle(); return true; }, new Set(items.map((z) => z.key)), { relMayClear: true, thingAct: true, conf: new Set(blocks.map((z) => z.ref)) });
    if (w) { const notes1 = o.mergeNotes.map(pairKey), cnt = (xs, t) => xs.filter((x) => x === t).length; for (const t of new Set(notes1)) if (cnt(notes1, t) > cnt(notes0, t) || !notes0.includes(t)) M.mergeSec.set(t, new Set([...(M.mergeSec.get(t) || []), b.sec])); } // Task F: a second merge with the same note text (ids repeat across replies: session 101) is counted by the notes it adds, not by a new text // Task F (J-M6-6 C): the section whose Merge with… was pressed // Task J: by its pair
    if (w) { M.thingActs++; const bU = new Set(w.before.merges), aU = new Set(w.after.merges); if (aU.size === bU.size) ex.mergeWithoutNewNote = (ex.mergeWithoutNewNote || 0) + 1; ok(P1, c1, 'a merge is recorded as a merge note', aU.size >= 1, `merge notes ${JSON.stringify(w.before.merges)} → ${JSON.stringify(w.after.merges)}`); for (const [k, v] of Object.entries(w.after.items)) { const b0 = w.before.items[k]; if (b0) { const apReo = (a_, b_) => /^Open after the (merge|split): /.test(a_ || '') || /^Open after the (merge|split): /.test(b_ || ''); if (b0.dec !== v.dec && apReo(b0.dec, v.dec)) { anc('apReopenExempt merge'); continue; } ok(P1, c1, 'a merge changes no decision', b0.dec === v.dec, `${k}: ${b0.dec} → ${v.dec}`); } } // Task AP: a reopening is judged by anReopenText
      // Task J: the merge stands, made in the section of the block whose Merge with… was pressed (CV-O2)
      if (b.id && !b.splitFrom && picked && b.sec) { const m = madeOf(b); const e = { kind: 'merge', sec: b.sec, P: `${b.id}|${picked}`, aId: m.id, aKnown: m.known, aReport: m.report, bId: picked, bValue: pickedValue, bRef: pickedRef, step }; e.desc = madeDesc(e); M.made.push(e); if (!o.mergeNotes.some((n) => pairKey(n) === e.P)) ex.mergeNoteNotByPair = (ex.mergeNoteNotByPair || 0) + 1; }
      else { ex.mergeNotModelled = (ex.mergeNotModelled || 0) + 1; M.mergeUnmodelled = true; } }
    return w;
  }
  async function doSplit(b, R, items) {
    countKnownAct('split', b); let splitPicked = null;
    const w = await act('split', async () => { if (!(await blockButton(b.ref, 'Split…', b.j))) return false; const d = page.locator('[data-testid="dialog-split"]'); const boxes = d.locator('input[type="checkbox"]'); const nB = await boxes.count(); if (nB >= 2 && R.bool(0.15)) { await dialogDismiss(d, 'split', R); return false; } if (nB < 2) { rec.push({ t: 'dlgCancel' }); await d.getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); return false; } const k = R.int(1, nB - 1); const js = R.sample([...Array(nB).keys()], k); splitPicked = await Promise.all(js.map((j) => boxes.nth(j).evaluate(lbl))); rec.push({ t: 'splitPick', js, labels: splitPicked }); for (const j of js) await boxes.nth(j).check(); rec.push({ t: 'splitGo' }); await d.getByRole('button', { name: 'Split', exact: true }).click(); await settle(); return true; }, new Set(items.map((z) => z.key)), { relMayClear: true, thingAct: true, conf: new Set(o.blocks.map((z) => z.ref)) });
    if (w) { M.thingActs++; ok(P1, c1, 'a split is recorded as a split block', w.after.splits.length === w.before.splits.length + 1, `splits ${JSON.stringify(w.before.splits)} → ${JSON.stringify(w.after.splits)}`);
      // CV-O2 Split: "the moved attributes are shown under a new block `Split from {id}`" (the checkbox labels are the keys)
      { const want = JSON.stringify([...splitPicked].sort()); ok(P1, c1, 'a split shows the moved attributes under a new block Split from {id} (CV-O2)', o.blocks.some((z) => z.splitFrom && JSON.stringify([...z.items].sort()) === want), `moved ${want}; split blocks ${JSON.stringify(o.blocks.filter((z) => z.splitFrom).map((z) => z.items))}`); } for (const [k, v] of Object.entries(w.after.items)) { const b0 = w.before.items[k]; if (b0) { const apReo = (a_, b_) => /^Open after the (merge|split): /.test(a_ || '') || /^Open after the (merge|split): /.test(b_ || ''); if (b0.dec !== v.dec && apReo(b0.dec, v.dec)) { anc('apReopenExempt split'); continue; } ok(P1, c1, 'a split changes no decision', b0.dec === v.dec, `${k}: ${b0.dec} → ${v.dec}`); } } // Task AP: a reopening is judged by anReopenText
      // Task J: the split stands, made in the section of the block whose Split… was pressed (CV-O2); its block is told by the thing split
      const want = JSON.stringify([...splitPicked].sort()); const nb = o.blocks.find((z) => z.splitFrom && !z.splitElsewhere && z.sec === b.sec && JSON.stringify([...z.items].sort()) === want) || o.blocks.find((z) => z.splitFrom && JSON.stringify([...z.items].sort()) === want);
      const from = nb ? nb.splitFrom : b.splitFrom ? null : b.id;
      if (from && b.sec && !b.splitFrom) { const e = { kind: 'split', sec: b.sec, from, known: !isTid(from), moved: [...splitPicked].sort(), step }; e.desc = madeDesc(e); M.made.push(e); } else ex.splitNotModelled = (ex.splitNotModelled || 0) + 1; }
    return w;
  }
  // Reject thing (CV-O2, Reject thing's scope as revised 2026-12-14). Before (Task E to I): an item named the thing when
  // replyOfKey (the reply it was accepted on, else the latest validated reply that covers it) gave it as its referent or
  // about, and the block's own items were in reach; a carried item was reached through the types whose referent the thing
  // is. Task J follows the text: the scope is computed from the proposal currently shown for every item (a carried item
  // decided by its carried record shows that record), (a) and (c) only when the thing is the type's effective referent,
  // never from the block's items. `scene`: on a scripted session, the items its scene names (checked against the model)
  // the model's view of an item, for a Reject thing failure's detail
  const scopeInfo = (k, bl = o.blocks) => { const p = proposalOf(k); const cm = (M.prev?.mappings || []).find((m) => m.key === k); const l = M.latest.get(k);
    return `decision ${M.dec.get(k) ? `${M.dec.get(k).d} on ${M.dec.get(k).reply?.rp?.sha?.slice(0, 8)} (about ${M.dec.get(k).reply?.m?.about}, referent ${M.dec.get(k).reply?.m?.referent})` : 'none'}; reconsidered ${isRecon(k)}${M.cleared.has(k) ? " (cleared)" : ""}; carried record ${cm ? `about ${cm.about}${cm.referent ? `, referent ${cm.referent}` : ''}` : 'none'}; latest reply ${l ? `${l.rp.sha.slice(0, 8)} about ${l.m.about}${l.m.referent ? `, referent ${l.m.referent}` : ''}` : 'none'}; proposal shown ${p ? p.kind : 'none'}; owner ${OWNER.get(k) ?? '-'}; in split blocks before the act ${JSON.stringify(bl.filter((z) => z.splitFrom && z.items.includes(k)).map((z) => [z.splitFrom, z.sec?.slice(0, 8), !!z.splitElsewhere]))}`; };
  async function doRejectThing(b, items, blocks, scene = null) {
    countKnownAct('rejectThing', b);
    const { its, carriedAbout, scopeC, typesT, viaPrev, open86, open88, unknownMembers } = rtScope(b, blocks);
    if (scene) ok(P1, c1, RC.pinScene, JSON.stringify([...its].sort()) === JSON.stringify([...scene.rej].sort()) && JSON.stringify([...carriedAbout].sort()) === JSON.stringify([...(scene.recon || [])].sort()) && JSON.stringify([...scopeC].sort()) === JSON.stringify([...(scene.c || [])].sort()), `${scene.what}: the model reaches ${JSON.stringify({ rejected: [...its], reconsidered: [...carriedAbout], c: [...scopeC] })}; the scene names ${JSON.stringify(scene)}`);
    // after a merge in the session the items that name the thing include those about the things merged into it; which
    // they are is R-S39's, not reconstructed: then every item may change, but only to Reject thing's two forms
    // Task K: the membership is now reconstructed from the merges standing (membersOf), so (b) is judged through a merge;
    // only when a merge is not modelled does Task J's lenient form remain (counted)
    const anyMerge = stateOf(o).merges.length > 0; const throughMerge = anyMerge && unknownMembers;
    if (anyMerge) { if (unknownMembers) ex.rtMembershipUnknown = (ex.rtMembershipUnknown || 0) + 1; else ex.rtMembershipJudged = (ex.rtMembershipJudged || 0) + 1; }
    if (throughMerge) for (const it of items) if (!its.has(it.key) && !scopeC.has(it.key)) carriedAbout.add(it.key);
    // CV-O2 Reject thing's scope (c) (lines 201-209 of spec/sdd-operator.md): "when T is a type's effective referent, every
    // reference and containment item one of whose ends is that type … Items (c) are reconsidered, not rejected: a carried
    // one not yet reconsidered is reconsidered; one with a decision in this session has it cleared, as Clear decision does".
    // Through a merge the membership is not reconstructed (above); (c)'s clearing form is admitted only for a reference or
    // containment item one of whose ends is a type whose effective referent is T or a thing merged with T in this session
    const Tb = b.splitFrom ? null : b.known ? { known: b.id } : { report: b.report, id: b.id };
    const mergedWithT = (u) => !!Tb && M.made.some((e) => e.kind === 'merge' && (() => { const pr = mergeThings(e); return pr[1] && pr[1] !== 'ambiguous' && pr.some((z) => sameThing(z, Tb)) && pr.some((z) => sameThing(z, u)); })());
    const endOfT = (k) => (ENDS.get(k) || []).some((X) => typeSlots.has(X) && (() => { const u = effRef(X); return !!u && (sameThing(u, Tb) || mergedWithT(u)); })());
    const recon0 = new Set(M.recon), dec0 = new Set(M.dec.keys()), cleared0 = new Set(M.cleared);
    const shown0 = new Map([...open86.keys(), ...open88.keys()].map((k) => [k, proposalOf(k)?.kind])); // Task AE: the proposal shown before the act
    // Task AN (Q-M8-6 C, Q-M8-8 A, 2026-12-20): the scope as ruled (rtScopeAN). Each key whose outcome the ruling makes
    // other than the old model's (its form: rejected, reconsidered, (c), or left; and every key the old model left open, the
    // either-outcome admissions of Task K and AE, now removed) leaves the old sets and is judged under RC.anRtScope by the
    // ruled form alone; the model then follows the page there. Through an unknown membership (Task J's lenient form) the
    // ruled scope is not computed (counted)
    const AN = throughMerge ? null : rtScopeAN(b, blocks); const anRuled = new Map(); const aoCovered = new Set([...M.latest.keys()]); // Task AO (S10): covered at the act
    const aoAlready = new Map(); // Task AO (S9): key → { by: the earlier rejection's name, same: whether Reject thing takes the reply it was rejected on }
    if (!AN || AN.unknownMembers) anc('rtScopeNotComputed');
    else { const catO = (k) => (its.has(k) ? 'reject' : carriedAbout.has(k) ? (M.latest.has(k) ? 'reject' : 'recon') : scopeC.has(k) ? 'c' : open86.has(k) || open88.has(k) ? 'open' : 'none');
      const catN = (k) => (AN.already?.has(k) ? 'already' : AN.its.has(k) ? 'reject' : AN.recon.has(k) ? 'recon' : AN.c.has(k) ? 'c' : AN.unsure.has(k) ? 'unsure' : 'none');
      for (const k of slotKeys) { const x = catO(k), y = catN(k); if (x !== y) anRuled.set(k, { old: x, now: y }); }
      for (const k of anRuled.keys()) { its.delete(k); carriedAbout.delete(k); scopeC.delete(k); open86.delete(k); open88.delete(k); viaPrev.delete(k); } }
    // Task AR (J-M8-19 withdrawn, settled A): the items reopened before the act are reached by no Reject thing (S10). They
    // are taken out of every scope set and judged after the act by the reopened condition applied again (S5), below
    const rmPre = reopenModel(); const reoPre = new Set([...rmPre].filter(([, r]) => r && r.kind !== 'unknown').map(([k]) => k));
    // (066f6a8 session 212 on 19c068c2: an item the page shows reopened, whose reopening the model leaves 'unknown', e.g. a merge
    // with a thing a split made) Such an item is reached by no Reject thing either (S3, S10); judged after the act in the looser form
    for (const it of o.items) if (zAttr(it.key) && !M.dec.has(it.key) && !reoPre.has(it.key) && /^Open after the (merge|split):/.test(it.dec)) { reoPre.add(it.key); anc('arReopenedPageOnly'); }
    for (const k of reoPre) { if (its.has(k) || carriedAbout.has(k) || scopeC.has(k) || (anRuled.has(k) && anRuled.get(k).now !== 'none')) anc('arReopenedInScope'); its.delete(k); carriedAbout.delete(k); scopeC.delete(k); open86.delete(k); open88.delete(k); anRuled.delete(k); viaPrev.delete(k); }
    const tgt = new Set([...its, ...carriedAbout, ...scopeC, ...open86.keys(), ...open88.keys(), ...anRuled.keys()]);
    const w = await act('rejectThing', () => blockButton(b.ref, 'Reject thing', b.j), tgt, { ref: b.ref, items: [...its], carried: [...carriedAbout], scopeC: [...scopeC], throughMerge, thingAct: true, reoPre });
    if (w) for (const [k, cat] of anRuled) { const a = w.after.items[k], b0 = w.before.items[k]; if (!a || !b0) { anc('rtRuledNotShown'); continue; } const cm = carriedOf(k); const n = cat.now; let good, want;
      if (n === 'reject') { want = `Rejected by ${M.name}`; good = a.dec === want; }
      else if (n === 'recon') { want = RECON(cm.acceptance.by); good = a.dec === want; }
      else if (n === 'c') { const w0 = dec0.has(k) ? null : cm && cm.acceptance && !recon0.has(k) && !cleared0.has(k) ? RECON(cm.acceptance.by) : b0.dec; want = w0 === null ? '(its decision in this session cleared)' : w0; good = !(a.dec.startsWith('Rejected by') && a.dec !== b0.dec) && (w0 === null ? !/^(Accepted|Rejected) by /.test(a.dec) : a.dec === w0); }
      else if (n === 'already') { const d0 = M.dec.get(k); const src = replyOfKey(k); const same = !!d0 && d0.by === M.name; aoAlready.set(k, { by: d0?.by, same, sameReply: !!(same && d0.reply && src && d0.reply.rp === src.rp) });
        // Task AO (second settlement S9): by the same name it changes nothing; under another name it is rejected again with the name typed
        want = same ? b0.dec : `Rejected by ${M.name}`; good = a.dec === want; anc(`aoAlready ${same ? (aoAlready.get(k).sameReply ? 'same name, same reply' : 'same name, another reply') : 'another name'}`); }
      else if (n === 'unsure') { want = '(unchanged, or its per-item form: its reopening is not modelled)'; good = openFormOk({ isC: false, before: b0.dec, after: a.dec, name: M.name, carriedBy: cm?.acceptance?.by ?? null, shownCarried: true }); }
      else { want = b0.dec; good = a.dec === b0.dec; }
      anc(`rtRuled ${cat.old}→${n}, page ${a.dec === b0.dec ? 'leaves it' : 'changes it'}`);
      ok(P1, c1, RC.anRtScope, good, `Reject thing on ${b.known ? 'the known block ' : ''}${b.id ?? `Split from ${b.splitFrom}`} in reply ${b.sec?.slice(0, 8)} at step ${step}: ${k} (old model: ${cat.old}; as ruled: ${n}): ${JSON.stringify(b0.dec)} → ${JSON.stringify(a.dec)}, want ${JSON.stringify(want)} [${scopeInfo(k, blocks)}]`);
      if (a.dec !== b0.dec) { if (a.dec.startsWith('Rejected by')) { const src = replyOfKey(k); M.dec.set(k, { d: 'reject', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); if (cm) { M.recon.add(k); M.cleared.delete(k); } }
        else { M.dec.delete(k); if (cm && cm.acceptance && a.dec === RECON(cm.acceptance.by)) { M.recon.add(k); M.cleared.delete(k); } else if (cm) { M.recon.delete(k); M.cleared.add(k); } }
        const pe = performed[performed.length - 1]; if (pe && pe.kind === 'rejectThing' && pe.extra) { if (a.dec.startsWith('Rejected by')) (pe.extra.items ||= []).push(k); else (pe.extra.scopeC ||= []).push(k); } }
      // Task AR (T1 harness fix, the stale reply): by the same name on another reply the item is rejected again on the reply
      // it now takes (third settlement T1), though its text reads the same; the model now moves it there, with the click's
      // time. Until Task AR it kept the old reply, so the next repeat on that same reply was taken for "another reply"
      // (b6cd6c4 s83, 1f1e129 s268: m8/judge-ap/defects)
      else if (n === 'already' && aoAlready.get(k)?.same && !aoAlready.get(k).sameReply && a.dec === `Rejected by ${M.name}`) { const src = replyOfKey(k); M.dec.set(k, { d: 'reject', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); anc('arT1Moved'); } }
    // Task AN (Q-M8-6 C): the attributes (b) reached, with their decision after the act (RC.anRtAbout, at cardChecks)
    if (w && aoAlready.size) { const pe = performed[performed.length - 1]; if (pe && pe.kind === 'rejectThing' && pe.extra) pe.extra.aoAlready = aoAlready; } // Task AO (S9): judged with the acts
    if (w && AN && !AN.unknownMembers) for (const k of AN.bReach) { const a = w.after.items[k]; if (a && zAttr(k)) { if (!aoCovered.has(k)) { anc('rtAboutUncovered'); continue; } /* Task AO (S10, option B): only an attribute a validated reply covers at the act */ (M.anReached ||= new Map()).set(k, { dec: a.dec, prev: M.prev, step, ta: M.anThingActs || 0 }); } }
    if (w && !throughMerge) { const out = Object.keys(w.after.items).filter((k) => w.before.items[k] && w.after.items[k].dec !== w.before.items[k].dec && !tgt.has(k) && !reoPre.has(k));
      ok(P1, c1, RC.rtScope, !out.length, `Reject thing on ${b.known ? 'the known block ' : ''}${b.id ?? `Split from ${b.splitFrom}`} in reply ${b.sec?.slice(0, 8)} at step ${step}: outside its scope ${JSON.stringify(out.map((k) => [k, w.before.items[k].dec, w.after.items[k].dec, scopeInfo(k, blocks)]))}; the scope ${JSON.stringify({ rejected: [...its], reconsidered: [...carriedAbout], c: [...scopeC] })}; the types whose effective referent it is ${JSON.stringify([...typesT])}; the effective referents ${JSON.stringify(slotKeys.filter((X) => typeSlots.has(X)).map((X) => [X, thingName(effRef(X))]))}`); }
    // Task K: the open states (Q-M8-6, Q-M8-8): either outcome admitted, counted apart; a change is only to a form
    // Reject thing gives (a reached attribute or type rejected; a reached reference or containment reconsidered or cleared)
    if (w) for (const [k, why] of [...open86, ...open88]) { const a = w.after.items[k], b0 = w.before.items[k]; if (!a || !b0) continue; const q = open86.has(k) ? 'Q-M8-6' : 'Q-M8-8';
      const isC = q === 'Q-M8-8' && !typeSlots.has(k); const cm = carriedOf(k);
      const reached = a.dec !== b0.dec; const formOk = openFormOk({ isC, before: b0.dec, after: a.dec, name: M.name, carriedBy: cm ? cm.acceptance.by : null, shownCarried: shown0.get(k) === 'carried' });
      ex.openScope ||= {}; const kk = `${q} (${why}): page ${reached ? 'reaches it' : 'leaves it'}`; ex.openScope[kk] = (ex.openScope[kk] || 0) + 1;
      ok(P1, c1, `Reject thing changes an item left open by ${q} only to a form Reject thing gives, or not at all`, formOk, `${k}: ${JSON.stringify(b0.dec)} → ${JSON.stringify(a.dec)} (${why}; Reject thing on ${b.known ? 'the known block ' : ''}${b.id} in reply ${b.sec?.slice(0, 8)} at step ${step}; ${scopeInfo(k, blocks)})`);
      if (reached && formOk) { if (a.dec.startsWith('Rejected by')) { const src = replyOfKey(k); M.dec.set(k, { d: 'reject', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); if (cm) { M.recon.add(k); M.cleared.delete(k); } }
        else { M.dec.delete(k); if (cm && a.dec === RECON(cm.acceptance.by)) { M.recon.add(k); M.cleared.delete(k); } else if (cm) { M.recon.delete(k); M.cleared.add(k); } }
        const pe = performed[performed.length - 1]; if (pe && pe.kind === 'rejectThing' && pe.extra) { if (a.dec.startsWith('Rejected by')) (pe.extra.items ||= []).push(k); else (pe.extra.scopeC ||= []).push(k); } } }
    if (w && scopeC.size) { ex.rejectThingScopeC = (ex.rejectThingScopeC || 0) + 1; ex.rejectThingScopeCItems = (ex.rejectThingScopeCItems || 0) + scopeC.size; }
    if (w) for (const k of scopeC) { const a = w.after.items[k], b0 = w.before.items[k]; if (!a || !b0) continue; const cm = carriedOf(k);
      const want = dec0.has(k) ? null /* cleared, as Clear decision does */ : cm && !recon0.has(k) && !cleared0.has(k) ? RECON(cm.acceptance.by) : b0.dec;
      ok(P1, c1, AC.scopeC, !(a.dec.startsWith('Rejected by') && a.dec !== b0.dec) && (want === null ? !/^(Accepted|Rejected) by /.test(a.dec) : a.dec === want), `${k} (an end is ${[...typesT].join(', ')}): ${JSON.stringify(b0.dec)} → ${JSON.stringify(a.dec)}${want === null ? ', want its session decision cleared' : `, want ${JSON.stringify(want)}`}`);
      if (a.dec !== b0.dec) { if (cm && a.dec === RECON(cm.acceptance.by)) { M.dec.delete(k); M.recon.add(k); M.cleared.delete(k); } else { M.dec.delete(k); if (cm) { M.recon.delete(k); M.cleared.add(k); } } } }
    if (w && (w.after.merges.length < w.before.merges.length || w.after.splits.length < w.before.splits.length)) ex.rejectThingUndidMergeOrSplit = (ex.rejectThingUndidMergeOrSplit || 0) + 1;
    if (w && throughMerge) { ex.rejectThroughMerge = (ex.rejectThroughMerge || 0) + 1; for (const k of [...carriedAbout]) { const a = w.after.items[k], b0 = w.before.items[k]; if (!a || !b0 || a.dec === b0.dec) { carriedAbout.delete(k); continue; }
        // a reference or containment item (an end is a type) may be (c) through the merge's membership: (c)'s form is "a carried
        // one not yet reconsidered is reconsidered; one with a decision in this session has it cleared, as Clear decision does"
        if (ENDS.has(k) && endOfT(k) && !a.dec.startsWith('Rejected by') && (a.dec === '' || (carriedOf(k) && (a.dec === CARRIED(carriedOf(k).acceptance.by) || a.dec === RECON(carriedOf(k).acceptance.by))))) { ex.rejectThroughMergeC = (ex.rejectThroughMergeC || 0) + 1; carriedAbout.delete(k); const pe = performed[performed.length - 1]; if (pe && pe.kind === 'rejectThing' && pe.extra) (pe.extra.scopeC ||= []).push(k); const cm = carriedOf(k); M.dec.delete(k); if (cm && a.dec === RECON(cm.acceptance.by)) { M.recon.add(k); M.cleared.delete(k); } else if (cm) { M.recon.delete(k); M.cleared.add(k); } continue; }
        ok(P1, c1, 'Reject thing changes an item only to Rejected or Reconsidering', a.dec === `Rejected by ${M.name}` || (carriedOf(k) && a.dec === RECON(carriedOf(k).acceptance.by)), `${k}: ${b0.dec} → ${a.dec} (Reject thing on ${b.known ? 'the known block ' : ''}${b.id ?? `Split from ${b.splitFrom}`} in reply ${b.sec?.slice(0, 8)}; ends ${JSON.stringify((ENDS.get(k) || []).map((X) => [X, typeSlots.has(X) ? thingName(effRef(X)) : '-']))}; merges ${JSON.stringify(M.made.filter((e) => e.kind === 'merge').map((e) => mergeThings(e).map((z) => (z && z !== 'ambiguous' ? thingName(z) : String(z)))))})`); } }
    if (w) { M.thingActs++; for (const it of o.items) {
      const covered = M.latest.has(it.key);
      if (its.has(it.key) || (carriedAbout.has(it.key) && (throughMerge ? it.dec.startsWith('Rejected by') : covered))) { if (viaPrev.has(it.key)) { const kk = `${viaPrev.get(it.key).split(';')[0]}: page ${it.dec === `Rejected by ${M.name}` ? 'rejects' : 'does not reject'}`; ex.rtPrevOutcome ||= {}; ex.rtPrevOutcome[kk] = (ex.rtPrevOutcome[kk] || 0) + 1; }
        ok(P1, c1, 'Reject thing rejects the items about the thing', it.dec === `Rejected by ${M.name}`, `${it.key}: ${JSON.stringify(it.dec)} (shown with reply ${it.sec?.slice(0, 8)}; Reject thing on ${b.known ? 'the known block ' : ''}${b.id ?? `Split from ${b.splitFrom}`} in reply ${b.sec?.slice(0, 8)} at step ${step}) [${viaPrev.has(it.key) ? `the previous SDD holds it about the thing; ${viaPrev.get(it.key)}` : its.has(it.key) ? 'in (a)/(b)' : 'a carried item about the thing a validated reply covers'}; before the act ${JSON.stringify(w.before.items[it.key]?.dec)}; ${scopeInfo(it.key, blocks)}]`); const src = replyOfKey(it.key); const old = M.dec.get(it.key); if (!(old && old.d === 'reject' && old.by === M.name && old.reply?.rp === src?.rp)) M.dec.set(it.key, { d: 'reject', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); if (carriedOf(it.key)) { M.recon.add(it.key); M.cleared.delete(it.key); } }
      else if (carriedAbout.has(it.key)) { M.dec.delete(it.key); M.recon.add(it.key); M.cleared.delete(it.key); ok(P1, c1, 'Reject thing reconsiders a carried item about the thing that no validated reply covers', it.dec === RECON(carriedOf(it.key).acceptance.by), `${it.key}: ${it.dec}`); }
    } }
    // Task AR (J-M8-19 withdrawn, settled A by the text): an item reopened before the act keeps its decisions (no act names it),
    // and after the act the reopened condition is applied again to the decisions now held. Still reopened: an Open after …
    // text (its exact text is anReopenText's). No longer reopened (e.g. the act rejected the type a known thing of the merge is
    // the referent of, so the survivor is undetermined, S5): its carried text, no data-reopened (its cells and node: aoUndet)
    if (w && reoPre.size) { const rmPost = reopenModel();
      for (const k of reoPre) { const a = w.after.items[k], b0 = w.before.items[k]; if (!a || !b0) continue; const r0 = rmPre.get(k), r1 = rmPost.get(k); const it = o.items.find((z) => z.key === k); const OAx = /^Open after the (merge|split):/;
        if (!r0 || r0.kind === 'unknown' || (r1 && r1.kind === 'unknown')) { anc('arJ19Loose'); const good = OAx.test(a.dec) || (a.dec === expectDec(k) && !it?.reopened);
          ok(P1, c1, RC.jM8_19, good, `Reject thing on ${b.known ? 'the known block ' : ''}${b.id ?? `Split from ${b.splitFrom}`} in reply ${b.sec?.slice(0, 8)} at step ${step}: ${k}, shown reopened before the act (its reopening ${r0 ? 'not modelled' : 'not in the model'}): ${JSON.stringify(b0.dec).slice(0, 120)} → ${JSON.stringify(a.dec).slice(0, 120)}, want an Open after … text or its carried text ${JSON.stringify(expectDec(k)).slice(0, 120)}`); continue; }
        const still = !!r1; anc(`arJ19 ${still ? 'still reopened' : 'no longer reopened'}`);
        const want = still ? '(an Open after … text)' : expectDec(k); const good = still ? OAx.test(a.dec) : a.dec === want && !it?.reopened;
        ok(P1, c1, RC.jM8_19, good, `Reject thing on ${b.known ? 'the known block ' : ''}${b.id ?? `Split from ${b.splitFrom}`} in reply ${b.sec?.slice(0, 8)} at step ${step}: ${k}, reopened before the act by the ${r0.kind} (${r0.e?.desc ?? ''}), ${still ? 'still reopened' : `no longer reopened${rmPost.undet?.has(k) ? ' (its merge undetermined, S5)' : ''}`}: ${JSON.stringify(b0.dec).slice(0, 120)} → ${JSON.stringify(a.dec).slice(0, 120)}${it?.reopened ? ` data-reopened ${JSON.stringify(it.reopened)}` : ''}, want ${JSON.stringify(want).slice(0, 120)}`); } }
    return w;
  }

  // ---- the session's steps
  const savedFiles = [];
  // Export review details (CV-O3): the downloaded sdd-review-{session}.json, parsed; null when nothing downloads
  const exportNow = async () => { const w_ = { t0: Date.now(), t1: null }; dlWins.push(w_); try { return await exportNow0(); } finally { w_.t1 = Date.now(); } };
  const exportNow0 = async () => { rec.push({ t: 'export' }); const b = page.getByRole('button', { name: 'Export review details', exact: true }); if (!(await b.count()) || !(await b.first().isEnabled())) return { missing: true }; let dl = null; const h = (d) => { dl = d; }; page.on('download', h); await b.first().click(); await settle(); const t0 = Date.now(); while (!dl && Date.now() - t0 < 2500) await page.waitForTimeout(100); page.off('download', h); if (!dl) return null; const bytes = readFileSync(await dl.path()); const P = f('review.json'); writeFileSync(P, bytes); try { return { name: dl.suggestedFilename(), x: JSON.parse(bytes.toString('utf8')), path: P }; } catch { return { name: dl.suggestedFilename(), x: null, path: P }; } };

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
    // Task AP (third settlement T1): a Reject by the same name on a rejected item that now takes another reply is a new
    // decision with an act (judged by apRtAnother); on the same reply a repeat may or may not be recorded, as before
    if (k === 'accept' || k === 'reject') { const want = `${k === 'accept' ? 'Accepted' : 'Rejected'} by ${p.by}`; const same = B[x.key]?.dec === want; const t1 = k === 'reject' && same && x.prior?.d === 'reject' && x.prior.by === p.by && !!x.rp && x.prior.rp !== x.rp; return A[x.key]?.dec === want ? one(/^decide$/, [x.key, k], { opt: same, ...(t1 ? { t1: `${x.key}, rejected by ${JSON.stringify(p.by)} on reply ${String(x.prior.rp).slice(0, 8)}, now on ${x.rp.slice(0, 8)}` } : {}) }) : []; }
    if (k === 'acceptAllCancel') return [];
    if (k === 'acceptAll') { const ch = Object.keys(A).filter((key) => A[key].dec === `Accepted by ${p.by}` && B[key]?.dec !== A[key].dec); return ch.length ? one(/^acceptAll$/i, ch, { exactKeys: ch }) : []; }
    if (k === 'clear') { const w = decWord(B[x.key]?.dec); return one(/^clear ?decision$/i, [x.key, ...(w ? [w] : [])], { clearing: true }); }
    const ref = x.ref ?? [...(x.conf || [])][0] ?? '';
    // a split block shows the thing it was split from; after a merge it shows the survivor, and the act may name the thing
    // merged into it: the id is judged up to the merges exported before the act (`viaMerge`)
    // Task F (CI's rc-vo session 280): a split of a known thing (`split:<report>|<key>|`, its `from` a key, not `tN`) is named
    // by that key (V-O1: "a thing by report and id, or by key"; R-S38: a confirmation of the thing split covers the thing the
    // split makes), not by the section's report
    // Task M (V-O m8-m-b session 28): a split of a reply's thing that a merge into a known thing relabels `Split from {key}`
    // (Q-M8-11, either admitted) is still that split: its acts name the thing split (by report and id) and its moved
    // attributes, not the key (SDD R-S39: a split is saved as made); judged by the split's moved attributes (the block may hold none)
    const relabelled = (r) => r.startsWith('split:') && !!M.relabelledKnown?.has(`${splitParts(r).rep}|${splitParts(r).from}`);
    const knownSplit = (r) => r.startsWith('split:') && !/^t\d+$/.test(splitParts(r).from) && !relabelled(r);
    const sp = ref.startsWith('split:') && !knownSplit(ref) && !relabelled(ref) ? { viaMerge: refParts(ref)[1] } : {}; const mustOf = (r) => (relabelled(r) ? (M.relabelledKnown.get(`${splitParts(r).rep}|${splitParts(r).from}`) || []) : knownSplit(r) ? [splitParts(r).from] : r.startsWith('split:') ? [refParts(r)[0]] : refParts(r));
    if (k === 'confirm') return one(/^confirm$/, mustOf(ref), sp);
    // a confirmation is shown on the block of the thing that survives the merges (R-S38: an entry naming a thing merged into
    // the survivor covers it), so the Clear decision pressed on t1's block may clear the Confirm assessed act that named
    // t2, merged into t1 (Task D, session 37): the act cleared is judged by `clears`, and its thing up to the merges
    if (k === 'clearConfirm' && ref.startsWith('known:') && !splitUndone(p, ref)) return one(/^clear ?confirm(ation)?$/i, [], { clearing: true, viaMergeK: `k:${refParts(ref)[0]}`, clearsKind: /^confirm$/ });
    // Task P (CI 05d260d, V-O session 247): a split of a known thing that a later merge into another known thing took away
    // shows its block as `Split from {survivor}`; its Clear decision's act names the thing split, as the split was made
    // (SDD R-S39), or the survivor: judged up to the merges exported before it, as for a confirmation (counted,
    // clearSplitKnownViaMerge). Until Task P the act had to name the survivor's key
    if (k === 'clearConfirm' && knownSplit(ref) && splitUndone(p, ref)) return one(/^clear ?split$/i, [], { clearing: true, viaMergeK: `k:${splitParts(ref).from}`, viaMergeKCount: 'clearSplitKnownViaMerge' });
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
  // Task N (V-O m8-n-a session 7): a known survivor's block holds the confirmation of a known thing merged into it (CV-O2,
  // Merge with…: "any confirmation of either thing"), so its Clear decision may clear the Confirm assessed act that named
  // that thing. Until Task N the merge class was followed only from a reply's thing (Task D session 37, CI rc-vo 169); these
  // name known things by key ('k:' + key in the export, the bare key in the work file)
  const knownKeys = () => new Set((M.prev?.things || []).map((t) => t.key));
  const idsOfExportK = (a) => (Array.isArray(a.things) ? a.things.map((t) => (t?.id ? t.id : t?.key ? `k:${t.key}` : null)).filter(Boolean) : []);
  const idsOfWorkK = (a) => { const kk = knownKeys(); return a.slice(1).filter((z) => typeof z === 'string' && (/^r\d+:/.test(z) || kk.has(z))); };
  /** Compares the exported acts with `performed`; one failure per export, at the first disagreement. */
  function actsAgree(acts, what) {
    if (!Array.isArray(acts)) { fail(P1, c1, AC.order, `${what}: the export has no acts array`); return; }
    let i = 0; const ctx = (j) => JSON.stringify(acts.slice(Math.max(0, j - 1), j + 2)).slice(0, 500);
    for (const p of performed) {
      for (const e of expectFor(p)) {
        if (e.group) { // Reject thing: "as one act per item" — a decide (reject) per item it rejected, a reconsider per carried item it reconsidered
          // Task AR (J-M8-19 withdrawn, settled A): an item reopened before the act is reached by no Reject thing; a change of its
          // text is the reopened condition applied again (S5), with no act, judged by RC.jM8_19 at the act
          const ch = Object.keys(p.after.items).filter((key) => p.after.items[key].dec !== p.before.items[key]?.dec && !p.extra.reoPre?.has(key));
          // an item this act left as it was (already rejected by the same name) is in reach: the page may or may not record
          // its per-item act. Its act is the group's only while the group's acts stay in key order ("recorded in the key order
          // of their items"); one out of that order, in the same second, is the next action's (Task E, session 105). Task F:
          // the earlier rule (not when the next action decides that item) failed CI's rc-vo session 83, where the page
          // recorded the group's act for the item and none for the next Reject, which changed nothing (no act). Items the act
          // changed are always the group's, so a page that records them out of key order still fails the key-order clause.
          const reach = new Set([...ch, ...Object.keys(p.after.items).filter((key) => p.after.items[key].dec === `Rejected by ${p.by}`)]);
          const chSet = new Set(ch); let lastRejKey = null;
          const got = [], taken = new Set(); // reconsiders, and a reject per item, each item once: an Accept made just after, in the same second, is not taken (sessions 91, 226, 291)
          // Task M (CI 135afc1, V-O session 58): an act for an item this act left as it was is the group's only when it carries the
          // act's name (CV-O2: each act carries the name in Your name at the act); an act by another name, in the same second,
          // is a later action's. Until Task M a later Reject thing's acts, by another name, were taken by a Reject thing that changed nothing
          // Task O (V-O m8-o-a session 152): a reject for an item this act changed is the group's only when the act left it
          // rejected; an item it changed otherwise (here a carried accept cleared by (c), or a reconsider) has its own act in
          // the group, and a Reject of that item in the same second is the next action's. Until Task O such a Reject was
          // taken by the group, and the next action's act was then missing
          const isRecon = (a) => /^reconsider$/i.test(kindOf(a)) || (/^clearDecision$/i.test(kindOf(a)) && (p.extra.scopeC || []).includes(a.key)), isRej = (a) => /^decide$/i.test(kindOf(a)) && strsOf(a).includes('reject') && strsOf(a).some((z) => reach.has(z) && !taken.has(z) && (chSet.has(z) ? p.after.items[z]?.dec === `Rejected by ${p.by}` : (a.by === p.by && (lastRejKey === null || lastRejKey < z))));
          while (i < acts.length && (isRecon(acts[i]) || isRej(acts[i])) && strsOf(acts[i]).some((z) => reach.has(z)) && inWindow(acts[i], p.t0, p.t1)) { if (!isRecon(acts[i])) strsOf(acts[i]).filter((z) => reach.has(z)).forEach((z) => { taken.add(z); lastRejKey = z; }); got.push(acts[i++]); }
          const decided = new Set(got.filter((a) => /^decide$/.test(kindOf(a)) && strsOf(a).includes('reject')).flatMap((a) => strsOf(a).filter((z) => reach.has(z))));
          const recon = new Set(got.filter((a) => /^reconsider$/i.test(kindOf(a))).flatMap((a) => strsOf(a).filter((z) => reach.has(z))));
          const missR = ch.filter((key) => p.after.items[key].dec === `Rejected by ${p.by}` && !decided.has(key)), missC = ch.filter((key) => p.after.items[key].dec.startsWith('Reconsidering.') && !recon.has(key) && !decided.has(key));
          const clearedK = new Set(got.filter((a) => /^clearDecision$/i.test(kindOf(a))).map((a) => a.key));
          const missX = ch.filter((key) => (p.extra.scopeC || []).includes(key) && !p.after.items[key].dec.startsWith('Reconsidering.') && !p.after.items[key].dec.startsWith('Rejected by') && !clearedK.has(key));
          if (missR.length || missC.length || missX.length) { fail(P1, c1, AC.order, `${what}: Reject thing at step ${p.step} rejected ${JSON.stringify(missR)}, reconsidered ${JSON.stringify(missC)} and cleared ${JSON.stringify(missX)} with no act exported for them; exported here ${ctx(i)}`); return; }
          // Task AO (second settlement S9): an item already rejected by the same name on the same reply has no act among the
          // group's; by the same name on another reply (AO-Q1) either is admitted, counted
          for (const [k, v] of p.extra.aoAlready || []) { if (!v.same) continue; const has = got.some((a) => /^decide$/i.test(kindOf(a)) && strsOf(a).includes(k));
            if (v.sameReply) okOnce(p, `aoRep ${k}`, RC.aoRtRepeat, !has, `${what}: Reject thing at step ${p.step}: ${k}, already rejected by ${JSON.stringify(v.by)} on the reply it takes, ${has ? 'has an act among its acts' : 'has none'}`);
            else if (!(judged.get(p) || new Set()).has(`aoQ1 ${k}|count`)) { (judged.get(p) || judged.set(p, new Set()).get(p)).add(`aoQ1 ${k}|count`); anc(`aoQ1 same name, another reply: ${has ? 'act recorded' : 'no act'}`);
              okOnce(p, `apRt ${k}`, RC.apRtAnother, has, `${what}: Reject thing at step ${p.step}: ${k}, already rejected by ${JSON.stringify(v.by)} on another reply than the one it takes now, has no act among its acts (third settlement T1)`); } }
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
        if (e.t1) { const has = !!(a && e.re.test(kindOf(a)) && e.must.every((z) => strsOf(a).includes(z)) && a.by === p.by && inWindow(a, p.t0, p.t1)); anc(`apT1 plain Reject, same name, another reply: ${has ? 'act recorded' : 'no act'}`); okOnce(p, 'apT1', RC.apRtAnother, has, `${what}: Reject at step ${p.step} on ${e.t1}: no act with its name and the click's time in its place; context ${ctx(i)}`); if (!has) continue; } // Task AP (T1)
        if (e.opt && !(a && e.re.test(kindOf(a)) && e.must.every((z) => strsOf(a).includes(z)) && !('relationIs' in e && 'relation' in a && (a.relation ?? null) !== e.relationIs) && a.by === p.by && inWindow(a, p.t0, p.t1))) continue;
        if (!a || !e.re.test(kindOf(a))) {
          fail(P1, c1, e.clearing ? AC.clear : AC.order, `${what}: ${p.kind} at step ${p.step} (${JSON.stringify(e.must).slice(0, 200)}) by ${JSON.stringify(p.by)}: ${a ? `the act exported in its place is ${JSON.stringify(a).slice(0, 300)}` : 'no act exported for it (the export ends)'}; context ${ctx(i)}`); return;
        }
        let apOk = false; if (/^clear ?split$/i.test(kindOf(a))) { const c_ = Number.isInteger(a.clears) ? acts[a.clears] : null; const isSplit = !!c_ && /^split$/i.test(kindOf(c_)); const same = isSplit && JSON.stringify(a.thing) === JSON.stringify(c_.thing); // Task AP (third settlement T2)
          const viaKnown = isSplit && c_.thing && c_.thing.id && acts.slice(a.clears + 1, i).some((m) => /^merge$/i.test(kindOf(m)) && JSON.stringify(m).includes(JSON.stringify(c_.thing.id)) && /"key":/.test(JSON.stringify(m)));
          apOk = same; if (viaKnown) anc('apT2Reached'); anc(`apT2 clearSplit ${viaKnown ? 'after a merge with a known thing' : 'other'}: ${same ? 'as made' : 'renamed'}`);
          okOnce(p, 'apT2', RC.apClearSplit, same, `${what}: ${p.kind} at step ${p.step}: the exported act ${JSON.stringify(a).slice(0, 300)} ${isSplit ? `names ${JSON.stringify(a.thing)}; the Split act it clears (${a.clears}) names ${JSON.stringify(c_.thing)}` : `clears ${JSON.stringify(a.clears)}, which is not a Split act: ${JSON.stringify(c_).slice(0, 200)}`}${viaKnown ? ' (a merge with a known thing came between)' : ''}`); }
        const S = strsOf(a); const miss = e.must.filter((z) => !S.includes(z));
        // Task P (m8-p-b V-O session 222): the merges are followed through known things too (t2 merged with a known thing
        // that is merged with t1: a chain); until Task P a known thing (`{key}`) broke the chain (counted, viaMergeThroughKnown)
        if (e.viaMerge && !(a.thing && [...mergeClass(acts.slice(0, i), e.viaMerge, idsOfExportK)].includes(a.thing.id))) miss.push(`${e.viaMerge} (or a thing merged with it)`);
        else if (e.viaMerge && a.thing && a.thing.id !== e.viaMerge && ![...mergeClass(acts.slice(0, i), e.viaMerge, idsOfExport)].includes(a.thing.id)) ex.viaMergeThroughKnown = (ex.viaMergeThroughKnown || 0) + 1;
        if (e.viaMergeK && !(a.thing && mergeClass(acts.slice(0, i), e.viaMergeK, idsOfExportK).has(a.thing.id ? a.thing.id : `k:${a.thing.key}`))) miss.push(`${e.viaMergeK.slice(2)} (or a thing merged with it)`); if (e.viaMergeK && a.thing && a.thing.key !== e.viaMergeK.slice(2)) { const cn = e.viaMergeKCount || 'clearConfirmViaKnownMerge'; ex[cn] = (ex[cn] || 0) + 1; }
        // Task AP (third settlement T2): a clearSplit that names the Split act it clears, and that act's thing as made, is right
        // whatever a later merge did to the split block's label; the merge-class reading above is superseded for it (J-M8-18
        // withdrawn: session 103's split was made on the known thing's block, and the model took the relabelled block for t4)
        if (apOk && miss.length) { anc('apT2 supersedes the merge-class reading'); miss.length = 0; }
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
  // Task R: the project's files other than the work file, with their sizes and times (CV-O3 "A pure preview": no project file)
  const projOther = () => page.evaluate(async () => { try { const out = []; const walk = async (d, pre) => { for await (const [n, h] of d.entries()) { const q = pre ? `${pre}/${n}` : n; if (h.kind === 'directory') { if (q !== 'sdd/work') await walk(h, q); continue; } const f = await h.getFile(); out.push(`${q} ${f.size} ${f.lastModified}`); } };
    await walk(await (await navigator.storage.getDirectory()).getDirectoryHandle('V-O project'), ''); return out.sort().join(' | '); } catch (e) { return String(e); } });
  const readWork = () => page.evaluate(async () => { try { const d = await (await (await (await navigator.storage.getDirectory()).getDirectoryHandle('V-O project')).getDirectoryHandle('sdd')).getDirectoryHandle('work'); const out = []; for await (const [n, h] of d.entries()) if (h.kind === 'file') out.push([n, await (await h.getFile()).text()]); return out; } catch (e) { return String(e); } });
  async function workCheck(what) {
    await page.waitForTimeout(300); // autosave is one save at a time (CV-O4)
    { const nw = await projOther(); if (M.projOther0 === undefined) M.projOther0 = nw; else ok(P1, c1, RC.pureNoProjectFile, nw === M.projOther0, `${what}: the project's files other than the work file changed with no save: ${String(nw).slice(0, 300)}`); } // Task R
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
    if (k === 'clearConfirm') return splitUndone(p, ref) ? one(/^clearSplit/i, tk, { clearing: true, ...sp }) : one(/^clearConfirm/i, ref.startsWith('split:') ? tk : [], { clearing: true, ...(ref.startsWith('split:') ? sp : ref.startsWith('known:') ? { viaMergeW: tk[0] } : { viaMerge: tk[0] }) });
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
      const full = a && e.re.test(String(a[0])) && e.must.every((z) => strsOf(a).includes(z)) && (e.count === undefined || a.includes(e.count)) && (!('relationIs' in e) || ((a[2] === '' ? null : a[2]) ?? null) === e.relationIs) && (!e.viaMerge || mergeClass(seq.slice(0, i).map((z) => z.a), e.viaMerge, idsOfWork).has(a[1])) && (!e.viaMergeW || mergeClass(seq.slice(0, i).map((z) => z.a), e.viaMergeW, idsOfWorkK).has(a[1]));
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
    if (dropRe && Array.isArray(e.x.acts)) { const nd = e.x.acts.filter((a) => dropRe.test(kindOf(a))).length; if (nd) { ex.controlExportsWithDroppedActs = (ex.controlExportsWithDroppedActs || 0) + 1; ex.controlDroppedActs = (ex.controlDroppedActs || 0) + nd; } }
    actsAgree(dropRe && Array.isArray(e.x.acts) ? e.x.acts.filter((a) => !dropRe.test(kindOf(a))) : e.x.acts, what); ex.exportsChecked = (ex.exportsChecked || 0) + 1;
  }
  async function save(what, pre) { // pre: the bytes of a save already made (Task F: a save made inside a null-equivalents act)
    if (PROJECT) { await workCheck(`work file at save ${what}`); return null; } // a project session is not saved: saving ends its draft
    const pv = pre === undefined ? previewOf(o) : null; // Task R: the preview shown before the press (a save inside a null-equivalents act commits first: compared below with the preview after the commit, V-O1 as of e855ff7)
    const before = stateOf(o); const bytes = pre !== undefined ? pre : await saveNow(); o = await observe(page);
    // Task AN (P-Q1; V-O1 (5) of 2026-12-20): a split whose merge was undone while it depended on it (an enabled Undo merge
    // pressed) leaves no save refused E-ACC-THING-ACT
    { const orph = M.made.filter((z) => z.kind === 'split' && z.anOrphan); if (orph.length) { anc('undoOrphanSaves'); const code = bytes ? null : ((o.rows.find((x) => /^E-[A-Z-]+/.test(x)) || o.refusal[0] || '').match(/E-[A-Z-]+/)?.[0] || null);
      ok(P1, c1, RC.anUndoNoRefuse, code !== 'E-ACC-THING-ACT', `save ${what}: refused E-ACC-THING-ACT with the split(s) ${orph.map((z) => `${z.desc} (step ${z.step})`).join('; ')} standing, whose merge was undone while they depended on it`); } }
    // V-O1 (e855ff7): "A {save} pressed while a null-equivalents entry is uncommitted commits it first, as an act (CV-O2), and its
    // outcome is compared with the preview of the state after that commit, never with the preview shown while the entry was
    // uncommitted; sessions that leave an entry uncommitted and save are compared so." The press changes no state but the
    // commit, so the preview shown after it is that state's.
    if (pv) previewVsSave(pv, bytes, o, `save ${what}`); else { previewVsSave(previewOf(o), bytes, o, `save ${what} (the preview after the commit)`); ex.previewAfterCommit = (ex.previewAfterCommit || 0) + 1; }
    cardChecks(o, `save ${what}`);
    zChecks(o, `save ${what}`, !bytes); // Task Z: and, after a refused press, the notice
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
    // Task N (Q-M8-13, open; the orchestrator's direction on N-Q1): SDD R-S39 *Merge*: "A carried attribute about the other
    // thing is not re-pointed … it moves to open" (W-CS6-Δ48). For a standing merge (not in a chain) whose survivor is
    // determined and whose thing taken away is a known thing, a carried attribute about that thing, not decided in this
    // session: a save that writes it open is admitted, counted (q813Open); a save that writes its carried record is not
    // (q813Written fails). The item's carried text while the merge stands is admitted (the decision texts are unchanged).
    // A split's moved carried attribute (W-CS6-Δ50) is counted only (q813SplitOpen, q813SplitWritten)
    const away813 = new Map();
    { const ents = M.made.filter((e) => e.kind === 'merge');
      for (const e of ents) { const [A, B] = mergeThings(e); if (!A || !B || B === 'ambiguous') continue;
        if (ents.some((z) => z !== e && mergeThings(z).some((u) => u && u !== 'ambiguous' && (sameThing(u, A) || sameThing(u, B))))) continue;
        const vA = heldView(A), vB = heldView(B); if (!vA || !vB || vA.rejType || vB.rejType || vA.res !== true || vB.res !== true || (vA.ref && vB.ref)) continue;
        const S = vA.ref !== vB.ref ? (vA.ref ? A : B) : ruleNotRef(A, B, vA, vB, candKey); const W = S === A ? B : A; if (W.known) away813.set(W.known, `${thingName(W)} merged into ${thingName(S)} at step ${e.step}`); } }
    const split813 = new Set(M.made.filter((e) => e.kind === 'split' && e.known).flatMap((e) => e.moved));
    // Task AN (Q-M8-13 A, 2026-12-20): RC.q813 is replaced by RC.anReopenSaved, judged on the reopened items of the model
    // (reopenModel: a merge's, as away813, or a split's); the old counters are kept
    const rmS = reopenModel();
    for (const k of slotKeys) {
      const d = M.dec.get(k); const cm = carriedOf(k);
      if (!d && cm && typeof cm.about === 'string' && away813.has(cm.about)) { if (ms.has(k)) ex.q813Written = (ex.q813Written || 0) + 1; else if ((J.open || []).includes(k)) ex.q813Open = (ex.q813Open || 0) + 1; }
      if (!d && cm && split813.has(k)) { if (ms.has(k)) ex.q813SplitWritten = (ex.q813SplitWritten || 0) + 1; else ex.q813SplitOpen = (ex.q813SplitOpen || 0) + 1; }
      { const r = rmS.get(k); if (r && r.kind === 'unknown') { anc('savedReopenUnknown'); continue; }
        if (r) { anc('savedReopenJudged'); ok(P1, c1, RC.anReopenSaved, !ms.has(k) && (J.open || []).includes(k), `${what}: carried ${k}, reopened by the ${r.kind} ${r.e.desc} (step ${r.e.step})${r.kind === 'merge' ? `, its thing ${thingName(r.W)} put into ${thingName(r.S)}` : ''}, is ${ms.has(k) ? `written: ${String(JSON.stringify(ms.get(k))).slice(0, 300)}` : 'not in open'}`); continue; } }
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

  // ---- Task J: Go to the split and Go to the confirmation (CV-O2 (ii), (iii): "which brings the authoritative `Split from`
  // block into view and focuses it", "which brings the authoritative confirmation into view and focuses it"); no act
  async function goToElse(what) {
    const cands = o.blocks.filter((b) => b.goToSplit.length || b.goToConfirmation.length); if (!cands.length) return;
    const b = rj.pick(cands); const kind = b.goToSplit.length ? 'split' : 'confirmation'; const before = stateOf(o); ex.goToElse = (ex.goToElse || 0) + 1; rec.push({ t: 'goToElse', ref: b.ref, j: b.j, kind }); trace.push({ t: 'goToElse', id: b.id ?? b.splitFrom, kind });
    const done_ = await markClick(({ j, kind }) => { const el = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')][j]; if (!el) return false; const a = [...el.querySelectorAll(`[data-testid="go-to-${kind}"]`)].find((x) => x.closest('[data-testid="thing"]') === el); if (!a) return false; a.setAttribute('data-vo-go', ''); return true; }, { j: b.j, kind });
    if (!done_) return;
    await page.waitForTimeout(300);
    const fz = await page.evaluate(({ kind }) => { const a = document.activeElement; const tgt = a && (kind === 'split' ? a.closest('[data-testid="thing"][data-split-from]') : a.closest('[data-testid="confirmation"]')); if (!tgt) return { ok: false, at: a ? `${a.tagName}${a.getAttribute('data-testid') ? `[${a.getAttribute('data-testid')}]` : ''}` : null };
      const th = kind === 'split' ? tgt : tgt.closest('[data-testid="thing"]'); const r = tgt.getBoundingClientRect();
      return { ok: true, from: th?.getAttribute('data-split-from') ?? null, thing: th?.dataset.thing ?? null, known: !!th?.hasAttribute('data-known'), elsewhere: !!th?.hasAttribute('data-split-elsewhere'), sec: th?.closest('[data-testid="reply"]')?.dataset.report ?? null, inView: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }; }, { kind });
    o = await observe(page);
    // Task M (CI 135afc1, V-O session 148): a split block of a known thing may say where the thing's confirmation is (R-S38:
    // a confirmation naming the thing split covers the thing the split makes); its Go to the confirmation brings the known
    // thing's confirmation (the block has no data-thing: it is named by its Split from key)
    // Task Q (CI 116cde0, V-O session 152): Q-M8-12 (ii) admits either placement of a Confirm assessed made in one section
    // once a merge made in another stands; A2 puts it on the merge's authoritative block (also Q-M8-7's open case). When
    // that merge was made in the pointer's own section, the confirmation the link brings is in that same section: admitted
    // there, and counted (q812GoToSameSection)
    const id_ = b.id ?? b.splitFrom;
    const a2Same = kind === 'confirmation' && fz.ok && fz.sec === b.sec && M.made.some((z) => z.kind === 'merge' && z.sec === b.sec && [z.aId, z.bId].includes(id_)) && M.made.some((z) => z.kind === 'confirm' && z.known && z.id === id_ && z.sec !== b.sec);
    if (a2Same) ex.q812GoToSameSection = (ex.q812GoToSameSection || 0) + 1;
    const want = kind === 'split' ? fz.ok && fz.from === b.splitFrom && !fz.elsewhere && fz.sec !== b.sec && fz.inView : fz.ok && fz.known && fz.thing === id_ && (fz.sec !== b.sec || a2Same) && fz.inView;
    // Task AN (Q-M8-7 A, 2026-12-20): for a known survivor of merges made in two sections the admission does not hold (its
    // confirmation is shown once, where it was made, CV-O2 (iii)): such a case is judged under RC.anQ87Conf, not goToElse
    if (a2Same && anSurvivors2(o).includes(id_)) { anc('q87GoToJudged'); ok(P1, c1, RC.anQ87Conf, false, `${what}: Go to the confirmation on ${id_} in reply ${b.sec?.slice(0, 8)} brings a confirmation in the same section (${JSON.stringify(fz)}); ${id_} is the survivor of merges shown in two sections`); }
    else ok(P1, c1, RC.goToElse, want, `${what}: Go to the ${kind} on ${id_} in reply ${b.sec?.slice(0, 8)}: ${fz.ok ? `the focus is in ${JSON.stringify(fz)}` : `the focus is on ${fz.at}`}`);
    // Task Q: the pointer's text and its link agree (CV-O2 (ii), (iii): the text names Reply {h}, the link brings the
    // authoritative block or confirmation; J-M8-5, J-M8-6). Judged when the text names one reply and the focus is on a target
    const noteT = (kind === 'split' ? b.splitElsewhereNote : b.confirmedElsewhereNote)[0] || ''; const named = [...noteT.matchAll(/in Reply ([0-9a-f]{8})./g)].pop()?.[1] ?? null;
    if (named && fz.ok) { ex.goToNamedJudged = (ex.goToNamedJudged || 0) + 1; ok(P1, c1, RC.goToNamed, (fz.sec || '').startsWith(named), `${what}: Go to the ${kind} on ${id_} in reply ${b.sec?.slice(0, 8)} says ${JSON.stringify(noteT)}, naming Reply ${named}; the focus is in reply ${fz.sec?.slice(0, 8)}`); } else ex.goToNamedNotJudged = (ex.goToNamedNotJudged || 0) + 1;
    sameState(before, stateOf(o), `${what}: Go to the ${kind}`);
  }
  // ---- Task J: a new phase over a previous SDD, as the carried prefix does: reload, open it and the same schema
  async function startOver(A, prevName = 'previous.jsonld') {
    await load(); staticTexts = new Set([...staticTexts, ...(await observe(page)).texts.filter((t) => !t.q).map((t) => t.t)]);
    Object.assign(M, { phaseStart: performed.length, name: '', dec: new Map(), conf: new Map(), rel: new Map(), ne: new Map(), prompts: [], replies: new Map(), lastSave: null, actSinceSave: true, rejectedSinceSave: false, prev: A ? JSON.parse(A) : null, prevText: A, prevPath: A ? (() => { const pp = f('previous.jsonld'); writeFileSync(pp, A); return pp; })() : null, recon: new Set(), cleared: new Set(), latest: new Map(), thingActs: 0, savedShas: M.savedShas, savedNames: M.savedNames, mergeSec: new Map(), neAtSave: null, rpBySha: new Map(), made: [], mismatch: false, pasteBase: pasteLog.length });
    if (A) { corpus.addJson(A); await setFiles('input[aria-label="Open previous SDD"]', { name: prevName, mimeType: 'application/ld+json', buffer: Buffer.from(A) }); await settle(); }
    await setFiles('input[aria-label="Open schema"]', { name: 'schema.json', mimeType: 'application/json', buffer: schemaBytes }); await settle(); o = await observe(page);
  }
  // coverage (Task J): a known thing named by two or more validated replies; a section that holds no item but an act made in it
  function knownCoverage() {
    const per = new Map(); for (const rp of M.rpBySha.values()) for (const m of rp.obj.mappings || []) for (const ref of [m?.about, m?.referent]) if (typeof ref === 'string' && ref !== 'record' && !isTid(ref)) per.set(ref, new Set([...(per.get(ref) || []), rp.sha]));
    if ([...per.values()].some((s) => s.size >= 2)) ex.knownInTwoReplies = 1;
    if (new Set(o.blocks.filter((z) => z.known).map((z) => z.id)).size && [...new Set(o.blocks.filter((z) => z.known).map((z) => z.id))].some((id) => knownShownIn(id) >= 2)) ex.knownBlockInTwoSections = (ex.knownBlockInTwoSections || 0) + 1;
    for (const e of M.made) { const s = (o.sections || []).find((z) => z.h === e.sec); if (!s || !s.items) ex.madeSectionEmptied = { ...(ex.madeSectionEmptied || {}), [e.kind]: ((ex.madeSectionEmptied || {})[e.kind] || 0) + 1 }; }
  }
  // ---- Task J: the known phase (SDD-operator V-O1 as revised 2026-12-14: "Sessions also check two or more validated
  // replies that name the same known things and draw, on those known things, a merge of two known things, a split and a
  // Confirm assessed, each followed by a later reply that covers every item of the section where it was made … Reject
  // thing is drawn … on known things shown in several sections"). After its last step, a session opens its last SDD saved
  // as the previous SDD, so that its things are KNOWN in the prompts; reconsiders most carried items, builds the prompts,
  // pastes a reply per batch, then draws (rj) acts on known blocks, later replies (another paste of the same answer: a
  // different reply that names the same known things), decisions, clearings and saves
  async function knownPhase(A) {
    step = 'known'; rec.push({ t: 'step', step }); ex.knownPhase = 1;
    await startOver(A); decTextsOk(o, 'known phase opening'); v3(o);
    if (!(M.prev?.things || []).length) { ex.knownNoThings = 1; return; }
    await setName(rj.pick(NAMES));
    for (let guard = 0; guard < 4; guard++) { const keys = o.items.filter((x) => x.acts.reconsider && !M.recon.has(x.key)).map((x) => x.key); if (!keys.length) break;
      for (const key of keys) { if (!rj.bool(0.85)) continue; const it = o.items.find((z) => z.key === key && z.acts.reconsider); if (!it) continue;
        const w = await act('reconsider', () => itemButton(it.idx, 'Reconsider'), new Set(slotKeys), { key }); if (w) for (const x of o.items) if (x.dec.startsWith('Reconsidering.')) { M.recon.add(x.key); M.cleared.delete(x.key); } } }
    decTextsOk(o, 'known phase reconsidered');
    if (!M.recon.size) { ex.knownNothingOpen = 1; return; }
    const FMTS = ['fenced', 'bare', 'compact', 'indent4', 'note'];
    await buildAndCopy(rj.pick(['', '', '', 2, 3]));
    for (let b = 0; b < M.prompts.length; b++) await paste(b, 'valid', { fmt: rj.pick(FMTS), fresh: true });
    knownCoverage(); decTextsOk(o, 'known phase replies'); v3(o);
    // some items decided on these replies first, so that a later reply leaves them where they were accepted and shows the
    // rest: a known thing's block in two sections (W-PRO8-Δ22's shape)
    if (rj.bool(0.6)) for (const key of o.items.filter((z) => z.acts.accept).map((z) => z.key)) { if (!rj.bool(0.35)) continue; const it = o.items.find((z) => z.key === key && z.acts.accept); if (!it) continue; const src = replyOfKey(key);
      const w = await act('accept', () => itemButton(it.idx, 'Accept'), new Set([key]), { key, rp: src?.rp?.sha }); if (w) { M.dec.set(key, { d: 'accept', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); M.cleared.delete(key); } }
    decTextsOk(o, 'known phase first decisions');
    const len = rj.int(6, 14); const knownOnly = (bs) => bs.filter((z) => z.known && !z.splitFrom);
    for (let s = 0; s < len; s++) { step = `known ${s}`; rec.push({ t: 'step', step }); ex.knownSteps = (ex.knownSteps || 0) + 1;
      const x = rj.next(); const items = o.items, blocks = o.blocks;
      const pickBlock = (btn) => { const k = knownOnly(blocks).filter((z) => z.buttons.includes(btn)); const all = blocks.filter((z) => z.buttons.includes(btn)); return k.length && rj.bool(0.85) ? rj.pick(k) : all.length ? rj.pick(all) : null; };
      if (x < 0.2) { const b = rj.int(0, Math.max(0, M.prompts.length - 1)); await paste(b, 'valid', { fmt: rj.pick(FMTS), fresh: true }); ex.knownLaterPastes = (ex.knownLaterPastes || 0) + 1; knownCoverage(); }
      else if (x < 0.34) { const b = pickBlock('Merge with…'); if (b) await doMerge(b, rj, items, blocks, async (radios, nR) => { const labels = await radios.evaluateAll((rs) => rs.map((e) => (e.hasAttribute('data-thing') ? (e.hasAttribute('data-known') ? `known:${e.getAttribute('data-thing')}` : 't0') : (e.closest('label')?.textContent || e.getAttribute('aria-label') || e.value || '').replace(/\s+/g, ' ').trim()))); /* Task Z: a known choice by data-known */ const kn = labels.map((l, j) => [l, j]).filter(([l]) => !/^t\d+$/.test(l)); return kn.length && rj.bool(0.8) ? rj.pick(kn)[1] : rj.int(0, nR - 1); }); }
      else if (x < 0.46) { const b = pickBlock('Split…'); if (b) await doSplit(b, rj, items); }
      else if (x < 0.56) { const b = pickBlock('Confirm assessed'); if (b) await doConfirm(b); }
      else if (x < 0.66) { const b = pickBlock('Reject thing'); if (b) await doRejectThing(b, items, blocks); }
      else if (x < 0.80) { const c = items.filter((it) => it.acts.accept || it.acts.reject); if (c.length) { const it = rj.pick(c); const d = it.acts.accept && (!it.acts.reject || rj.bool(0.75)) ? 'accept' : 'reject'; const src = replyOfKey(it.key);
          const w = await act(d, () => itemButton(it.idx, d === 'accept' ? 'Accept' : 'Reject'), new Set([it.key]), { key: it.key, rp: src?.rp?.sha, prior: apPrior(it.key) });
          if (w) { const old = M.dec.get(it.key); if (!(old && old.d === d && old.by === M.name && old.reply?.rp === src?.rp)) M.dec.set(it.key, { d, by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); M.cleared.delete(it.key); } } }
      else if (x < 0.85) { const c = items.filter((it) => it.acts.clear); if (c.length) { const it = rj.pick(c); const w = await act('clear', () => itemButton(it.idx, 'Clear decision'), new Set([it.key]), { key: it.key }); if (w) { M.dec.delete(it.key); if (carriedOf(it.key)) { M.recon.delete(it.key); M.cleared.add(it.key); } } } }
      else if (x < 0.93) { // Clear decision on an act made in a section: its merge note, its authoritative split block, its confirmation
        const c = [...o.blocks.filter((z) => z.confirmation && !z.splitFrom).map((z) => ['conf', z]), ...o.blocks.filter((z) => z.splitFrom && !z.splitElsewhere && z.allButtons.includes('Clear decision') && !z.confirmation).map((z) => ['split', z]), ...o.mergeNotes.filter((n) => n.clear && !n.undoOff /* Task AN (P-Q1): a disabled Undo merge is not pressable */).map((n) => ['merge', n])];
        if (c.length) { const [kind, z] = rj.pick(c);
          if (kind !== 'merge') await doClearConfirm(z);
          else { let cleared_ = null; const idx = o.mergeNotes.indexOf(z); const anPre = anBeforeUndo(); const w = await act('clearThingAct', async () => { const btn = page.locator('[data-testid="merge-note"]').filter({ visible: true }).nth(idx).getByRole('button', { name: o.undoName, exact: true }); /* Task Z: Undo merge */ rec.push({ t: 'clearThingAct', merge: true, nth: idx }); cleared_ = { pair: pairKey(z), sec: z.sec }; await btn.click(); await settle(); return true; }, new Set(slotKeys), { relMayClear: true, thingAct: true, conf: new Set(o.blocks.map((y) => y.ref)) });
            if (w && cleared_) { const e = M.made.find((y) => y.kind === 'merge' && y.P === cleared_.pair && y.sec === cleared_.sec); if (e) { M.made.splice(M.made.indexOf(e), 1); afterClear(e, `known step ${s}`); anAfterUndo(anPre, e, `known step ${s}: Undo merge`);
              // Task P (m8-p-a V-O session 25): "Clear decision on the act removes it … and the other sections show the thing's
              // blocks as they would without the act" (CV-O2). A standing split of one of the merge's things that moved an
              // attribute only the merge brought no longer moves it: the page shows it on its own thing's block again, in no
              // block Split from. The model's split keeps only the attributes some block Split from its thing still holds, or
              // that no block shows (counted, clearMergeSplitShrunk; what the act record then says is P-Q1)
              }
              { const pr = cleared_.pair.split('|'); for (const z of M.made) { if (z.kind !== 'split' || !pr.includes(z.from)) continue;
                const gone = z.moved.filter((k) => !o.blocks.some((y) => y.splitFrom && y.items.includes(k)) && o.blocks.some((y) => !y.splitFrom && y.items.includes(k)));
                if (gone.length) { z.moved = z.moved.filter((k) => !gone.includes(k)); z.desc = madeDesc(z); ex.clearMergeSplitShrunk = (ex.clearMergeSplitShrunk || 0) + 1; } } } } } } }
      else await save(`known step ${s}`); // "sessions save to check it" (V-O1): a determined note's key against the SDD written
      decTextsOk(o, `known step ${s}`); if (rj.bool(0.3)) await goToMerge(`known step ${s}`); if (rj.bool(0.4)) await goToElse(`known step ${s}`); v3(o);
    }
    await exportCheck('export at the end of the known phase');
    await save('known phase final');
  }
  // ---- Task J: the registrar's J-M7-3 reproduction and its controls, scripted (W-PRO8-Δ22 (a), (b), (c)), judged by V-O1's
  // clauses (the scope, the acts as performed, the decisions held); RC.pinScene checks that the model gives the items the
  // scene names
  async function runScript() {
    // the fixtures' bytes as committed (LF; .gitattributes keeps fixtures/** byte-exact): a Windows checkout of this worktree
    // holds them with CRLF, which would change every sha256 (the `previous:` line, the reports)
    const lf = (t) => t.split('\r\n').join('\n');
    const FX = (n) => lf(readFileSync(join(ROOT, 'fixtures/witnesses/minimal', n), 'utf8')); const NAME = 'Aaron Damiano';
    const A = SCR.prev ? lf(readFileSync(join(ROOT, SCR.prev), 'utf8')) : null;
    await startOver(A, 'sdd-things.jsonld');
    // W-PRO8-Δ18, Δ22: minimal-organization-v2.json changes Cost Center (`Changed (1)`): its previous mapping is not carried
    if (A) M.changed = new Set(['at:Organization/Cost Center']);
    decTextsOk(o, 'opening'); await setName(NAME);
    const decide = async (key, d) => { const it = o.items.find((z) => z.key === key && z.acts[d]); if (!it) { fail(P1, c1, RC.pinScene, `${key}: no ${d} offered (${o.items.find((z) => z.key === key)?.dec})`); return null; } const src = replyOfKey(key);
      const w = await act(d, () => itemButton(it.idx, d === 'accept' ? 'Accept' : 'Reject'), new Set([key]), { key, rp: src?.rp?.sha }); if (w) { M.dec.set(key, { d, by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); M.cleared.delete(key); } decTextsOk(o, `${d} ${key}`); return w; };
    const clear = async (key) => { const it = o.items.find((z) => z.key === key && z.acts.clear); if (!it) { fail(P1, c1, RC.pinScene, `${key}: no Clear decision offered`); return; } const w = await act('clear', () => itemButton(it.idx, 'Clear decision'), new Set([key]), { key }); if (w) { M.dec.delete(key); if (carriedOf(key)) { M.recon.delete(key); M.cleared.add(key); } } decTextsOk(o, `clear ${key}`); };
    const reconsider = async (key) => { const it = o.items.find((z) => z.key === key && z.acts.reconsider); if (!it) { fail(P1, c1, RC.pinScene, `${key}: no Reconsider offered`); return; } const w = await act('reconsider', () => itemButton(it.idx, 'Reconsider'), new Set(slotKeys), { key }); if (w) for (const x of o.items) if (x.dec.startsWith('Reconsidering.')) { M.recon.add(x.key); M.cleared.delete(x.key); } decTextsOk(o, `reconsider ${key}`); };
    const rejectOn = async (pred, label, scene) => { const b = o.blocks.find(pred); if (!b && scene.absentOk) { ex.sceneBlockAbsent = (ex.sceneBlockAbsent || 0) + 1; ex.notes.push(`${label}: the block is not shown (${scene.absentOk})`); return; } if (!b) { fail(P1, c1, RC.pinScene, `${label}: no such block shown; the blocks ${JSON.stringify(o.blocks.map((z) => [z.sec?.slice(0, 8), z.id, z.known ? 'known' : '', z.items]))}`); return; } step = label; await doRejectThing(b, o.items, o.blocks, { ...scene, what: label }); decTextsOk(o, label); v3(o); };
    if (SCRIPT === 'z' || SCRIPT === 'y') { await zScript(FX, decide, clear, SCRIPT === 'y'); return; }
    if (SCRIPT !== 'c') {
      await reconsider('ot:Organization'); await reconsider('at:Organization/Name');
      await buildAndCopy('');
      ok(P1, c1, RC.pinScene, M.prompts.length === 1 && M.prompts[0].text === FX('prompt-org-name-cc-known.txt'), `the prompt built is not minimal/prompt-org-name-cc-known.txt (${M.prompts.length} batch(es))`);
      await paste(0, 'fixed', { text: FX('proposal-org-name-cc-known-a.txt') }); const hA = pasteLog.at(-1).sha;
      await decide('at:Organization/Name', 'accept');
      await paste(0, 'fixed', { text: FX('proposal-org-name-cc-known-b.txt') }); const hB = pasteLog.at(-1).sha;
      decTextsOk(o, 'after B'); v3(o);
      const h = SCRIPT === 'a' ? hB : hA;
      await rejectOn((z) => z.known && z.id === 'th:at:Organization/Cost Center' && z.sec === h && !z.splitFrom, `Reject thing on ${SCRIPT === 'a' ? "B's" : "A's"} known block th:at:Organization/Cost Center`, { rej: ['at:Organization/Cost Center', 'at:Organization/Name'] });
      await exportCheck(`W-PRO8-Δ22 (${SCRIPT}) export`);
    } else {
      await buildAndCopy('');
      await paste(0, 'fixed', { text: FX('proposal-things.txt') }); const hA = pasteLog.at(-1).sha;
      await decide('at:Organization/Name', 'accept');
      await paste(0, 'fixed', { text: FX('proposal-things-mappings-first.txt') }); const hB = pasteLog.at(-1).sha;
      decTextsOk(o, 'after B'); v3(o);
      const on = (h, id) => (z) => !z.known && !z.splitFrom && z.sec === h && z.report === h && z.id === id;
      await rejectOn(on(hB, 't1'), "Reject thing on B's t1", { rej: ['ot:Organization'] });
      await clear('ot:Organization');
      await rejectOn(on(hB, 't2'), "Reject thing on B's t2", { rej: ['at:Organization/Cost Center'] });
      await clear('at:Organization/Cost Center');
      await rejectOn(on(hA, 't1'), "Reject thing on A's t1", { rej: ['at:Organization/Name'] });
      // Task K: W-PRO8-Δ22 (c) as corrected 2026-12-14 (the judge's Task J question 4) ends with the export; the step on
      // A's t2, and "no act for the last Reject thing", are dropped
      await exportCheck('W-PRO8-Δ22 (c) export');
    }
  }
  // ---- Task Z (V-O1 as revised 2026-12-19: "Sessions draw merges among a reply's things …, then Accept, Reject and Clear
  // decision on the things' items, Reject thing on either thing, and Undo merge, and press {save} in states where the text
  // is and is not shown"): the U4 state (minimal/proposal-things.txt, t2 merged into t1), then r's draws among those acts,
  // saving often; judged by every V-O1 clause, the UAT-3 ones included, at every step and save, and the acts at the export
  // Task AA (UAT3-B1, CV-O2 "Order": "chains go through the latest earlier merge holding the thing"): with `chain`, a later
  // reply (minimal/proposal-things-mappings-first.txt, the same ids) is checked after the first merge, and its t2 is merged
  // with the earlier reply's t2 (merged away), else t1, else any choice; later merges are drawn on any block and choice
  async function zScript(FX, decide, clear, chain = false) {
    await buildAndCopy('');
    await paste(0, 'fixed', { text: FX('proposal-things.txt') }); const h = pasteLog.at(-1).sha; decTextsOk(o, 'UAT-3 opening'); v3(o);
    const blk = (id) => o.blocks.find((z) => !z.known && !z.splitFrom && z.report === h && z.id === id);
    const pickT1 = async (radios, nR) => { const ids = await radios.evaluateAll((rs) => rs.map((e) => e.getAttribute('data-thing'))); const j = ids.indexOf('t1'); return j >= 0 ? j : r.int(0, nR - 1); };
    const mergeIn = async () => { const b = r.bool(0.8) ? blk('t2') : blk('t1'); if (b && b.buttons.includes('Merge with…')) await doMerge(b, r, o.items, o.blocks, b.id === 't2' ? pickT1 : null); };
    const undo = async () => { const z = o.mergeNotes.find((n) => n.clear && !n.undoOff /* Task AN (P-Q1) */); if (!z) return; let cleared_ = null; const idx = o.mergeNotes.indexOf(z); const anPre = anBeforeUndo();
      const w = await act('clearThingAct', async () => { const btn = page.locator('[data-testid="merge-note"]').filter({ visible: true }).nth(idx).getByRole('button', { name: o.undoName, exact: true }); rec.push({ t: 'clearThingAct', merge: true, nth: idx }); cleared_ = { pair: pairKey(z), sec: z.sec }; await btn.click(); await settle(); return true; }, new Set(slotKeys), { relMayClear: true, thingAct: true, conf: new Set(o.blocks.map((y) => y.ref)) });
      if (w && cleared_) { const e = M.made.find((y) => y.kind === 'merge' && y.P === cleared_.pair && y.sec === cleared_.sec); if (e) { M.made.splice(M.made.indexOf(e), 1); afterClear(e, `UAT-3 step ${step}`); anAfterUndo(anPre, e, `UAT-3 step ${step}: Undo merge`); } } };
    await setName(r.bool(0.85) ? 'Aaron Damiano' : r.pick(NAMES)); await mergeIn(); decTextsOk(o, 'UAT-3 merge'); v3(o); await save('UAT-3 after the merge');
    let mergeAny = null;
    if (chain) {
      await paste(0, 'fixed', { text: FX('proposal-things-mappings-first.txt') }); const hB = pasteLog.at(-1).sha; decTextsOk(o, 'UAT-3 chain: the later reply'); v3(o);
      // Task AR (fourth settlement V1): the earlier reply's things are no longer choices in the later reply's section, so the
      // second merge, restated, is the later reply's t2 into its own t1 (the choice V1 offers); a chain through the earlier
      // merge is not reachable on these fixtures under V1. On a page that still offers the earlier reply's things, the
      // choice is the same (the earlier ones are judged by arV1 and not drawn)
      const pickEarlier = async (radios, nR) => { const cs = await radios.evaluateAll((rs) => rs.map((e) => [e.getAttribute('data-thing'), e.getAttribute('data-report')])); const j = cs.findIndex(([t, rp]) => t === 't1' && rp === hB); if (j >= 0) return j; ex.zChainNoOwnT1 = (ex.zChainNoOwnT1 || 0) + 1; return r.int(0, nR - 1); };
      const bB = o.blocks.find((z) => !z.known && !z.splitFrom && z.report === hB && z.id === 't2' && z.buttons.includes('Merge with…')) || o.blocks.find((z) => z.sec === hB && z.buttons.includes('Merge with…'));
      if (!M.name) await setName('Aaron Damiano');
      if (bB) await doMerge(bB, { ...r, bool: () => false, int: r.int.bind(r) }, o.items, o.blocks, pickEarlier); else ex.zChainNoBlock = (ex.zChainNoBlock || 0) + 1;
      ex.zChainMerges = (ex.zChainMerges || 0) + M.made.filter((e) => e.kind === 'merge').length; decTextsOk(o, 'UAT-3 chain: the second merge'); v3(o); await save('UAT-3 chain: after the second merge');
      mergeAny = async () => { const c = o.blocks.filter((z) => z.buttons.includes('Merge with…')); if (c.length) await doMerge(r.pick(c), r, o.items, o.blocks); };
    }
    const KEYS_ = ['at:Organization/Name', 'at:Organization/Cost Center', 'ot:Organization'];
    for (let s_ = 0; s_ < 16; s_++) { step = `UAT-3 ${s_}`; rec.push({ t: 'step', step }); const x = r.next();
      if (x < 0.34) { const k = r.pick(KEYS_); const it = o.items.find((z) => z.key === k); const d = r.bool(0.7) ? 'accept' : 'reject'; const old = M.dec.get(k);
        // the same decision again by the same name is no new decision (its time stays; the main phase's rule): not drawn
        if (it && it.acts[d] && !(old && old.d === d && old.by === M.name)) await decide(k, d); }
      else if (x < 0.48) { const c = o.items.filter((z) => z.acts.clear); if (c.length) await clear(r.pick(c).key); }
      else if (x < 0.56) { const c = o.blocks.filter((b) => b.buttons.includes('Reject thing')); if (c.length) { if (!M.name) await setName('Aaron Damiano'); await doRejectThing(r.pick(c), o.items, o.blocks); } }
      else if (x < 0.70) await undo();
      else if (x < 0.82) { if (mergeAny) await mergeAny(); else if (!o.mergeNotes.length) await mergeIn(); }
      else if (x < 0.86) await setName(r.bool(0.5) ? '' : 'Aaron Damiano');
      decTextsOk(o, step); if (rz.bool(0.3)) await zSelect(step); v3(o);
      if (r.bool(0.6)) await save(step);
    }
    await exportCheck('UAT-3 export'); await save('UAT-3 final');
  }
  // Task AN: the file-mode recovery, as a function of its draws (R), so that V-Q1's project sessions recover with their own
  // fork (task-an) and file mode keeps r's draws (recovery(r)). A disabled control is not pressable (P-Q1): the selectors
  // pass over a disabled Undo merge, and the split's Clear decision, enabled, is pressed instead
  async function recovery(R) {
    step = 'recovery';
    if (!M.name) await setName(R.pick(NAMES));
    for (let guard = 0; guard < 20; guard++) { let cleared_ = null; const n0 = await page.locator('[data-testid="merge-note"] button:not([disabled]), [data-testid="thing"][data-split-from] > button:not([disabled]), [data-testid="thing"][data-split-from] button:not([disabled])').filter({ hasText: /^\s*(Clear decision|Undo merge)\s*$/ }).count(); /* Task Z: Undo merge on a merge note */ if (!n0) break; const anPre = anBeforeUndo(); await act('clearThingAct', async () => { const btn = page.locator('[data-testid="merge-note"] button:not([disabled]), [data-testid="thing"][data-split-from] button:not([disabled])').filter({ hasText: /^\s*(Clear decision|Undo merge)\s*$/ }).first(); const what_ = await btn.evaluate((b) => { const n = b.closest('[data-testid="merge-note"]'); const th = b.closest('[data-testid="thing"]'); return { merge: !!n, pair: n ? [...(n.querySelector('[data-testid="merge-note-text"]') || n).querySelectorAll('[data-quoted]')].slice(0, 2).map((q) => q.textContent.replace(/\s+/g, ' ').trim()).join('|') : null, sec: b.closest('[data-testid="reply"]')?.dataset.report ?? null, from: th?.getAttribute('data-split-from') ?? null }; }); rec.push({ t: 'clearThingAct', merge: what_.merge }); cleared_ = what_; await btn.click(); await settle(); return true; }, new Set(slotKeys), { relMayClear: true, thingAct: true, conf: new Set(o.blocks.map((z) => z.ref)) });
      if (cleared_) { const c_ = cleared_; const e = M.made.find((z) => (c_.merge ? z.kind === 'merge' && z.P === c_.pair : z.kind === 'split' && z.from === c_.from) && z.sec === c_.sec); if (e) { M.made.splice(M.made.indexOf(e), 1); afterClear(e, 'recovery'); } anAfterUndo(anPre, e, 'recovery'); } }
    for (const it of o.items) if (it.acts.clear && it.dec.startsWith('Rejected')) { const w = await act('clear', () => itemButton(it.idx, 'Clear decision'), new Set([it.key]), { key: it.key }); if (w) { M.dec.delete(it.key); if (carriedOf(it.key)) { M.recon.delete(it.key); M.cleared.add(it.key); } } }
    for (const bl of o.blocks) if (bl.buttons.includes('Confirm assessed') && !bl.confirmation) await doConfirm(bl);
    if (o.bulk.length) { const n = Number(o.bulk[0].match(/\d+/)[0]); const undec = new Set(o.items.filter((it) => it.dec === '' && it.acts.accept).map((it) => it.key)); const w = await act('acceptAll', async () => { rec.push({ t: 'bulk' }); await page.getByRole('button', { name: o.bulk[0], exact: true }).click(); rec.push({ t: 'dialog', name: 'Confirm' }); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await settle(); return true; }, undec); if (w) { const changed = o.items.filter((it) => undec.has(it.key) && it.dec === `Accepted by ${M.name}`); ok(P1, c1, 'Accept all N decides exactly N undecided items', changed.length === n, `bulk ${n}: ${changed.length}`); for (const it of changed) { const src = replyOfKey(it.key); M.dec.set(it.key, { d: 'accept', by: M.name, t0: w.t0, t1: w.t1, reply: src && { rp: src.rp, m: src.m } }); } } }
    decTextsOk(o, 'recovery'); v3(o);
  }
  // ---- Task AN: V-Q1 (the registrar's decision round of 2026-12-20: "Approve V-Q1 as an extension of the existing
  // saved-view checks"; CV-O4, PR-O3(c)). Until Task AN no G2 session saved in project mode (save() returns before the
  // press) and none opened a saved SDD in the saved view: only H-O3's fixed scenes W-PRJ-Δ17–Δ21 judged that view (CV-O4's
  // cards, index and first lines by cv04Check, on the full/ fixture; purity in W-PRJ-Δ19). Now each G2 project session,
  // after its last step and work-file check, saves to the project (recovering first, with its own fork task-an, when the
  // preview would not save), opens the saved SDD again from the project tree, judges the view by H-O3's cv04Check against
  // the bytes saved, then follows every end link and opens and closes every details element, and judges that nothing was
  // written, downloaded or requested
  async function vq1() {
    const ran = r.fork('task-an'); step = 'V-Q1'; rec.push({ t: 'step', step });
    if (previewOf(o).kind !== 'save') { anc('vq1Recovered'); await recovery(ran); await workCheck('work file after the V-Q1 recovery'); }
    const pk = previewOf(o).kind; if (pk !== 'save') { anc(`vq1NotSavable ${pk}`); return; }
    await page.waitForFunction(() => /^Draft saved/.test(document.querySelector('[data-testid="work-status"]')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {});
    rec.push({ t: 'saveToProject' }); await page.getByRole('button', { name: 'Save SDD to project', exact: true }).click();
    let path = null; try { await page.waitForFunction(() => /^Saved to the project: sdd\//.test(document.querySelector('[data-testid="message"]')?.textContent ?? '') && /^SDD · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), null, { timeout: 15000 }); await settle(); path = (await page.locator('[data-testid="message"]').innerText()).replace('Saved to the project: ', '').trim(); } catch { }
    if (!path) { anc('vq1NotCommitted'); ex.notes.push(`V-Q1: Save SDD to project did not commit: ${JSON.stringify(await page.locator('[data-testid="message"]').innerText().catch(() => null))}`); return; }
    anc('vq1Saves');
    const text = await page.evaluate(async (pth) => { let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('V-O project'); const ps = pth.split('/'); for (const x of ps.slice(0, -1)) d = await d.getDirectoryHandle(x); return (await (await d.getFileHandle(ps.at(-1))).getFile()).text(); }, path);
    let J; try { J = JSON.parse(text); } catch { fail(P3, c3, RC.anVQ1Agree, `V-Q1: the SDD saved at ${path} is not JSON`); return; } corpus.addJson(text);
    const snap = () => page.evaluate(async () => { const out = {}; const walk = async (dir, pre) => { for await (const [n, hd] of dir.entries()) { const q = pre ? `${pre}/${n}` : n; if (hd.kind === 'directory') { out[`${q}/`] = 'dir'; await walk(hd, q); continue; } const f = await hd.getFile(); const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer())); out[q] = `${[...d].map((x) => x.toString(16).padStart(2, '0')).join('')} ${f.size} ${f.lastModified}`; } };
      await walk(await (await navigator.storage.getDirectory()).getDirectoryHandle('V-O project'), ''); return JSON.stringify(Object.fromEntries(Object.entries(out).sort())); });
    await page.waitForTimeout(1500); const s0 = await snap();
    // open it again, as a person does (W-PRJ-Δ19): a new load, Open project folder, the SDD in the tree
    await load(); const req0 = requests.length, dl0 = dlSeen.length;
    await page.getByRole('button', { name: 'Open project folder', exact: true }).click(); await page.locator('[data-testid="tree"], [data-testid="not-a-project"]').first().waitFor({ timeout: 10000 }); await settle();
    const tree = page.getByRole('navigation', { name: 'Project' }).getByRole('tree', { name: 'Project' });
    const earlier = tree.locator('[data-testid="earlier"]'); if ((await earlier.count()) && (await earlier.first().getAttribute('aria-expanded')) === 'false') { await earlier.first().click(); await settle(); }
    const row = tree.locator(`[data-testid="sdd"][data-key="${path}"]`); if (!(await row.count())) { fail(P3, c3, RC.anVQ1Agree, `V-Q1: no tree row for the SDD saved at ${path}`); return; }
    await row.first().click(); await page.locator('[data-testid="read-only"]').waitFor({ timeout: 10000 }).catch(() => {}); await settle();
    // savedView reads every text with its white space collapsed (as RV-O1's texts are read); a G4 label holding a line or
    // paragraph separator (its hostile labels) is compared so: the SDD's thing labels, collapsed, in a copy given to cv04Check
    const Jv = JSON.parse(text); for (const t of [...(Jv.things || []), ...(Jv.retiredThings || [])]) if (t && typeof t.label === 'string' && t.label !== norm(t.label)) { t.label = norm(t.label); anc('vq1LabelCollapsed'); }
    const v = await HO3.savedView({ p: page }); let res = HO3.cv04Check(v, Jv, `V-Q1 (${path})`, { form: 'review' });
    // cv04Check takes "a reference or containment" from the SDD's mappings (its fixture has every one mapped); UI-CONTRACT
    // (A review item's relationship line) gives a rel-text to each reference and containment item, saved or not: an item
    // the inventory makes a reference or containment (ENDS) and the SDD does not map as one is not held against the page
    if (res !== true) { const rest = String(res).split(' | ').filter((m) => { const x = /: the item (.+) \(not a reference or containment\) has a rel-text$/.exec(m); if (!x || !ENDS.has(x[1])) return true;
      const mp = (J.mappings || []).find((q) => q.key === x[1]); anc(`vq1RelItemNotMapped ${mp ? `in mappings as ${mp.kind}` : (J.open || []).some((q) => (q?.key ?? q) === x[1]) ? 'in open' : 'neither'}`); return false; });
      res = rest.length ? rest.join(' | ') : true; }
    ok(P3, c3, RC.anVQ1Agree, res === true, String(res).slice(0, 900));
    const links = page.locator('main a[data-testid="rel-end"]'); const nL = await links.count(); let followed = 0;
    for (let k = 0; k < nL; k++) { try { await links.nth(k).click({ timeout: 5000 }); followed++; await settle(); } catch { anc('vq1LinkNotClickable'); } }
    const det = page.locator('main details'); const nD = await det.count(); let toggled = 0;
    for (let k = 0; k < nD; k++) { const sm = det.nth(k).locator(':scope > summary'); if (await sm.isVisible().catch(() => false)) { await sm.click({ timeout: 5000 }).catch(() => {}); toggled++; } }
    for (let k = nD - 1; k >= 0; k--) { const d = det.nth(k); if ((await d.getAttribute('open').catch(() => null)) !== null && (await d.locator(':scope > summary').isVisible().catch(() => false))) await d.locator(':scope > summary').click({ timeout: 5000 }).catch(() => {}); }
    await settle(); await page.waitForTimeout(1500); const s1 = await snap();
    anc('vq1Links', followed); anc('vq1Details', toggled);
    const nreq = requests.slice(req0), ndl = dlSeen.slice(dl0);
    ok(P3, c3, RC.anVQ1Pure, s1 === s0 && !nreq.length && !ndl.length, `V-Q1 (${path}; ${followed} of ${nL} end links followed, ${toggled} details opened and closed): ${s1 === s0 ? '' : `the project's files changed: ${JSON.stringify(Object.entries(JSON.parse(s1)).filter(([k, x]) => JSON.parse(s0)[k] !== x).concat(Object.keys(JSON.parse(s0)).filter((k) => !(k in JSON.parse(s1))).map((k) => [k, 'removed']))).slice(0, 400)}; `}${nreq.length ? `requests ${JSON.stringify(nreq.slice(0, 5))}; ` : ''}${ndl.length ? `downloads ${JSON.stringify(ndl)}` : ''}`);
  }
  const label = (b) => { const ps = M.prompts.length; return ps; };
  try {
    if (SCRIPT) { await runScript(); ok(P2, c2, 'the request log after load is empty', requests.length === 0, requests.slice(0, 5).join(', ')); P1.end(c1); P2.end(c2); P3.end(c3); return { seed, ok: c1.ok && c2.ok && c3.ok, trace, ex, script: SCRIPT, slots: slotKeys.length, batches: M.prompts.length }; }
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
        Object.assign(M, { phaseStart: performed.length, name: '', dec: new Map(), conf: new Map(), rel: new Map(), ne: new Map(), prompts: [], replies: new Map(), lastSave: null, actSinceSave: true, rejectedSinceSave: false, prev: JSON.parse(A), prevText: A, prevPath: (() => { const pp = f('previous.jsonld'); writeFileSync(pp, A); return pp; })(), recon: new Set(), cleared: new Set(), latest: new Map(), thingActs: 0, savedShas: M.savedShas, savedNames: M.savedNames, mergeSec: new Map(), neAtSave: null, rpBySha: new Map(), made: [], pasteBase: pasteLog.length });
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
          const src = replyOfKey(it.key); const w = await act(d, () => itemButton(it.idx, d === 'accept' ? 'Accept' : 'Reject'), new Set([it.key]), { key: it.key, rp: src?.rp?.sha, prior: apPrior(it.key) });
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
        if (c.length && (!cc.length || r.bool(0.8))) { const b = r.pick(c); await doConfirm(b); }
        else if (cc.length) { const b = r.pick(cc); await doClearConfirm(b); }
      } else if (x < 0.68) { // Relation
        const c = items.filter((it) => it.chooser); if (c.length) { const it = r.pick(c); const v = r.bool(0.15) ? '' : r.pick(it.chooser.options);
          const w = await act('relation', async () => { rec.push({ t: 'relation', key: it.key, nth: o.items.filter((z) => z.idx < it.idx && z.key === it.key).length, v }); await page.locator('[data-testid="item"]').filter({ visible: true }).nth(it.idx).locator('select[aria-label="Relation"]').selectOption(v); await settle(); return true; }, new Set([it.key]), { key: it.key, v });
          if (w) { if (v) { M.rel.set(it.key, v); M.relOptions.set(it.key, it.chooser.options.filter(Boolean)); } else M.rel.delete(it.key); const d = M.dec.get(it.key); if (d) d.relAtSave = v || null; } }
      } else if (x < 0.71) { // Merge with… (drawn at 3%: most merges of two type referents are refused, R-S39)
        await nameFirst();
        const c = blocks.filter((b) => b.buttons.includes('Merge with…')); if (c.length) { const b = r.pick(c); await doMerge(b, r, items, blocks); }
      } else if (x < 0.76) { // Split…
        // Task F (Q-D3 A; CV-O2 as revised 2026-12-14: "While Your name is empty, … Split… … are disabled"): the draws of
        // Accept, Accept all, Confirm assessed, Merge with… and Reject thing type a name first; Split… did not, and session
        // 68 split with Your name empty (an act with by ""). Now, with Your name empty, the draw is an attempt: Split… must
        // be disabled and described by the name-required text, and pressing it changes nothing (RC.attempt)
        if (!M.name) await unnamedAttempt(`step ${step} (Split…)`, 'Split…');
        else { const c = blocks.filter((b) => b.buttons.includes('Split…')); if (c.length) { const b = r.pick(c); await doSplit(b, r, items); } }
      } else if (x < 0.80) { // Reject thing
        await nameFirst();
        const c = blocks.filter((b) => b.buttons.includes('Reject thing')); if (c.length) { const b = r.pick(c); await doRejectThing(b, items, blocks); }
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
      if (CMP > 0 && !M.mismatch && !PROJECT && rcmp.bool(CMP)) await save(`compare at step ${step}`); // Task R: V-O1 "sessions press it after drawn actions to compare"
      if (!M.mismatch && rn.bool(0.3)) await goToMerge(`step ${step}`); // Task F (J-M6-6 C)
      if (!M.mismatch && rj.bool(0.3)) await goToElse(`step ${step}`); // Task J (Q-M7-1 A): rj's draw, so r's and rn's are unchanged
      if (!M.mismatch && rz.bool(0.15)) await zSelect(`step ${step}`); // Task Z: rz's draw

      v3(o);
    }
    if (!M.mismatch && !PROJECT) {
      let fin = await save('final');
      if (!fin) { // recovery: undo merges and splits, clear rejected items, confirm every thing classed as information content, accept all
        await recovery(r);
        fin = await save('final (recovered)'); if (fin) ex.saves.recovered = (ex.saves.recovered || 0) + 1;
      }
    }
    await exportCheck('export at the end');
    { const st_ = strayDownloads(); ok(P1, c1, RC.pureNoDownload, st_.length === 0, `downloads outside a save or an export: ${JSON.stringify(st_).slice(0, 300)}`); } // Task R
    if (PROJECT) await workCheck('work file at the end');
    if (PROJECT && !M.mismatch) await vq1(); // Task AN (V-Q1): the project session saves, and its SDD is opened in the saved view
    // Task J: the known phase (rj: a share of the file-mode sessions whose last save downloaded)
    if (!PROJECT && !M.mismatch && M.lastSave && rj.bool(KNOWN_RATE)) await knownPhase(M.lastSave);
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
// Task J: the pinned regressions, in their own property records (a pin already in this run, same seed, is that session)
const PP = { P1: new Prop('V-O1 (pins)', P1.statement), P2: new Prop('V-O2 (pins)', P2.statement), P3: new Prop('V-O3 (pins)', P3.statement) };
const inRun = (pin) => !pin.script && pin.tag === TAG && (SESSIONS ? SESSIONS.includes(pin.i) : pin.i >= FROM && pin.i < FROM + N);
const pinQueue = PINS.filter((pin) => !inRun(pin)); const pinSessions = [];
async function worker() {
  const browser = await chromium.launch({ headless: true }); env.chromium = browser.version(); // one browser per worker: the clipboard is per browser
  try { while (pinQueue.length) { const pin = pinQueue.shift(); const s = await runSession(pin.i, browser, { tag: pin.tag, script: pin.script, props: PP }); pinSessions.push({ ...s, pin: pin.name }); console.log(`pin ${pin.name}: ${s.ok ? 'pass' : s.crashed ? `crashed: ${s.error}` : 'FAIL'}`); }
    while (queue ? queue.length : next < FROM + N) { const i = queue ? queue.shift() : next++; const s = await runSession(i, browser); sessions.push(s); done++; if (done % 10 === 0) { console.log(`${done}/${N}  V-O1 ${P1.casePass}/${P1.cases}  V-O2 ${P2.casePass}/${P2.cases}  V-O3 ${P3.casePass}/${P3.cases}  ${Math.round((Date.now() - t0) / 1000)} s`); if (OUT) write(false); } } }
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
    counts: { ...Object.fromEntries(['exportsChecked', 'workFilesChecked', 'dismissals', 'rejectThingScopeC', 'rejectThingScopeCItems', 'rejectThroughMerge', 'sameReplyAfterItsSectionWent', 'pasteForReplacedPrompt', 'pasteForReplacedPromptValidated', 'g2NoteJudged', 'g2NoteNotJudged', 'g2NoteNoWrite', 'g2UnacceptedType', 'g2TwoReferents', 'g2RejectedType', 'g2SaveJudged', 'g2SaveNotJudged', 'nullEqUnchanged', 'nullEqNoop', 'nullEqBySave', 'unnamedAttempts', 'goToMerge', 'goToElse', 'noteDetermined', 'noteUndetermined', 'noteKeyJudged', 'noteBlockJudged', 'noteQ82', 'noteChain', 'noteAmbiguous', 'noteUncertain', 'noteRejectedType', 'noteNoModel', 'chooserJudged', 'madeInKeptJudged', 'madeInNotJudged', 'madeRepeatFail', 'madeGone', 'splitElsewhereJudged', 'splitElsewhereAboutOther', 'confElsewhereJudged', 'sectionGoesJudged', 'sectionGoesNotJudged', 'mergeNotModelled', 'splitNotModelled', 'mergeNoteNotByPair', 'rtPrevAbout', 'q82TwoRefs', 'q85Wording', 'sceneBlockAbsent', 'knownCoverageChecks', 'knownSurvivorTwoSections', 'rtTwoSplitsOfOneThing', 'rejectThroughMergeC', 'rtMembershipJudged', 'rtMembershipUnknown', 'rtSplitMovedElsewhere', 'rtSplitOfRelabelled', 'rowThingAcceptedType', 'mergeChainPointer', 'chooserSplitMoved', 'splitTwoSections', 'chainNeutralJudged', 'chainDeterminedJudged', 'chainKeyNotComputed', 'splitRelabelled', 'goToChain', 'splitTwoInOneSection', 'batchNoCurrent', 'pointerNotJudged', 'q812TwoRefs', 'earlierKnownJudged', 'earlierKnownNoItem', 'earlierStaysJudged', 'q812ConfOnMergeBlock', 'noteKeyWrittenJudged', 'earlierOwnMergeNotJudged', 'earlierOwnMergeJudged', 'noteNeutralDetermined', 'chainNeutralAllDetermined', 'noteNeutralSaveJudged', 'noteNeutralSaveNotJudged', 'noteNeutralSurvivorRetired', 'g2EvidenceDisagrees', 'q813Open', 'q813Written', 'q813SplitOpen', 'q813SplitWritten', 'clearConfirmViaKnownMerge', 'pointerOfJudgedInChain', 'chainNoteNotPlaced', 'splitOfTwoUndone', 'rtSplitMovedToRecord', 'clearSplitKnownViaMerge', 'knownSplitKeptThroughMerge', 'viaMergeThroughKnown', 'reliancePromptRetried', 'clearMergeSplitShrunk', 'q812GoToSameSection', 'goToNamedJudged', 'goToNamedNotJudged', 'zChecked', 'zHolds', 'zSelects', 'zExplainUnjudged', 'zFieldNamesUnjudged', 'zOrderUnjudged'].map((k) => [k, sessions.reduce((a, s) => a + (s.ex?.[k] || 0), 0)])), zNotHolds: sum((s) => s.ex?.zNotHolds), zExplainUnjudgedWhy: sum((s) => s.ex?.zExplainUnjudgedWhy), zHoldsSessions: sessions.filter((s) => s.ex?.zHolds).map((s) => Number(s.seed.split('/').pop())), rtPrevOutcome: sum((s) => s.ex?.rtPrevOutcome), chooserQ82: sum((s) => s.ex?.chooserQ82), lQ1: sum((s) => s.ex?.lQ1), q812Form: sum((s) => s.ex?.q812Form), rowThingUnjudgedWhy: sum((s) => s.ex?.rowThingUnjudgedWhy), q812Conf: sum((s) => s.ex?.q812Conf), pq2SplitMergedAway: sum((s) => s.ex?.pq2SplitMergedAway), pq2Sessions: sessions.filter((s) => s.ex?.pq2SplitMergedAway).map((s) => Number(s.seed.split('/').pop())),
      // Task K: the open states, counted apart (Q-M8-6, Q-M8-8 by outcome; Q-M8-7 by what the block offers), with their sessions
      an: sum((s) => s.ex?.an), anSessions: Object.fromEntries(['reopenReached', 'undoDepends', 'q87ActsJudged', 'q87ConfJudged', 'q84Judged', 'y1Judged', 'zq3Judged', 'zq4Judged', 'vq1Saves', 'undoOrphanSaves', 'rtAboutJudged'].map((k) => [k, sessions.filter((s) => s.ex?.an?.[k]).map((s) => Number(s.seed.split('/').pop()))])), // Task AN
      openScope: sum((s) => s.ex?.openScope), openScopeSessions: sessions.filter((s) => s.ex?.openScope).map((s) => Number(s.seed.split('/').pop())), q87: sum((s) => s.ex?.q87), q87Sessions: sessions.filter((s) => s.ex?.q87).map((s) => Number(s.seed.split('/').pop())), carriedSessions: sessions.filter((s) => s.carriedSession).length, carriedMappingsVerified: sessions.reduce((a, s) => a + (s.ex?.carriedVerified || 0), 0), mappingsChecked: sessions.reduce((a, s) => a + (s.ex?.mappingsChecked || 0), 0), thingsChecked: sessions.reduce((a, s) => a + (s.ex?.thingsChecked || 0), 0), thingsFromReply: sessions.reduce((a, s) => a + (s.ex?.thingsFromReply || 0), 0), multiBatchSessions: sessions.filter((s) => (s.batches || 0) >= 2).length, crashed: sessions.filter((s) => s.crashed).length },
    regressions: Object.fromEntries(Object.entries(REGRESSIONS).map(([k, ids]) => { const ran = sessions.filter((s) => ids.includes(Number(s.seed.split('/').pop()))); return [k, { sessions: ids.length, ran: ran.length, failing: ran.filter((s) => !s.ok).map((s) => Number(s.seed.split('/').pop())).sort((a, b) => a - b) }]; })),
    // Task J: the known things (V-O1 as revised 2026-12-14): how often the sessions reach them
    known: { sessionsWithKnownPhase: sessions.filter((s) => s.ex?.knownPhase).length, sessionsWithAKnownThingInTwoReplies: sessions.filter((s) => s.ex?.knownInTwoReplies).length, knownSteps: sessions.reduce((a, s) => a + (s.ex?.knownSteps || 0), 0),
      observationsWithAKnownBlockInTwoSections: sessions.reduce((a, s) => a + (s.ex?.knownBlockInTwoSections || 0), 0), actsOnKnownBlocks: sum((s) => s.ex?.knownActs), actsOnAKnownThingShownInTwoOrMoreSections: sum((s) => s.ex?.knownActsMultiSection),
      sessionsWithAnActOnAKnownThingShownInTwoOrMoreSections: sessions.filter((s) => Object.keys(s.ex?.knownActsMultiSection || {}).length).length, observationsOfAnActWhoseSectionShowsNoItem: sum((s) => s.ex?.madeSectionEmptied),
      sessionsWithAnActWhoseSectionShowsNoItem: sessions.filter((s) => Object.keys(s.ex?.madeSectionEmptied || {}).length).length },
    pins: { properties: [PP.P1.json(), PP.P2.json(), PP.P3.json()], sessions: pinSessions.map((s) => ({ pin: s.pin, seed: s.seed, ok: s.ok, crashed: s.crashed, error: s.error, trace: (s.trace || []).slice(0, 80), observations: Object.fromEntries(Object.entries(s.ex || {}).filter(([, v]) => typeof v === 'number')) })), inRun: PINS.filter(inRun).map((pin) => ({ pin: pin.name, seed: `${pin.tag}/V-O/${pin.i}`, ok: sessions.find((s) => s.seed === `${pin.tag}/V-O/${pin.i}`)?.ok ?? null })) },
    sessions: sessions.map((s) => ({ seed: s.seed, ok: s.ok, crashed: s.crashed, error: s.error, slots: s.slots, batches: s.batches, carried: s.carriedSession, notes: s.ex?.notes, controlDroppedActs: s.ex?.controlDroppedActs, actsByKind: s.ex?.acts, trace: (s.trace || []).slice(0, 60) })) }, null, 1) + '\n');
}
await cs6Messages();
await Promise.all(Array.from({ length: JOBS }, worker));
server.close(); if (OUT) write(true);
for (const P of [PP.P1, PP.P2, PP.P3]) for (const [k, v] of Object.entries(P.clauses)) if (v.fail) console.log(`  ${P.id}  FAIL  ${k}: ${v.pass} pass, ${v.fail} fail`);
console.log(`\nV-O1 ${P1.casePass}/${P1.cases} · V-O2 ${P2.casePass}/${P2.cases} · V-O3 ${P3.casePass}/${P3.cases} · crashed ${sessions.filter((s) => s.crashed).length} · ${Math.round((Date.now() - t0) / 1000)} s · CLI calls ${stats.calls}`);
for (const P of [P1, P2, P3]) for (const [k, v] of Object.entries(P.clauses)) console.log(`  ${P.id}  ${v.fail ? 'FAIL' : 'pass'}  ${k}: ${v.pass} pass, ${v.fail} fail`);
process.exit(P1.caseFail + P2.caseFail + P3.caseFail + PP.P1.caseFail + PP.P2.caseFail + PP.P3.caseFail ? 1 : 0);
