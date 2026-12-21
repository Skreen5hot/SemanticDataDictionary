// site/session: the operator session (SDD-operator §6) over the unchanged core. Pure: no DOM, network, clock or
// randomness. The view supplies bytes, the person's acts and the time of each act; every artifact comes from
// src/core exactly as the CLI makes it (same functions, same canonical bytes).
//
// v0.9 (prop-007 N-4): every opened input is read by C-S1's reader (R-S25: a Jira Assets import schema or a Normalized
// Source Contract, told apart by the core's format detection), and a previous SDD by C-S7, for either format.
//
// v0.10 (prop-009, CV-O2, CV-O3): a carried acceptance can be reconsidered (its key is open for Build prompt until it
// is decided again; a type brings its carried references and containments), a decision made in this session can be
// cleared, and the save applies SDD R-S35 to the SDD it would write. Every CV-O2 act is logged with the name in Your
// name at the act and its time, for the review details (`sdd-relay-material/2`).
//
// v1.0 (prop-008, PR-O8, CV-O2, CV-O3): things first. Under each validated reply the review shows its things, each with
// the type whose referent it is and the attributes about it; Confirm assessed, Reject thing, Merge with…, Split… and
// the per-attribute Relation are acts, held per skeleton like decisions (RV-O2). Prompts take Lines per batch and, with
// a previous SDD open, list its things (`previous:`). The save gives C-S6 each act with its own reply, name and time,
// the Confirm assessed acts as `confirmations`, the merges, splits and relations, the previous SDD the prompts name as
// `--known` (SDD R-S18), and writes SDD version 4. Review details are `sdd-relay-material/3`.
//
// State (§6): schema/inventory/skeleton, prompts[], pastes[] and reports[] (append-only),
// decisions{skeletonSha -> {key -> record}}, reconsidered{skeletonSha -> keys}, cleared{skeletonSha -> keys},
// acceptorName, nullEquivalents{key -> text}, acts[] (append-only), savedFiles[]; v1.0, per skeleton: confirmations
// {token -> {by, at}}, merges[{a, b, by, at}], splits[{thing, attributes, by, at}], relations{key -> curie}. Only the
// CV-O2 methods (setName, decide, acceptAll, setNullEquivalents, reconsider, keepCarried, clearDecision, confirmThing,
// clearConfirmation, mergeThings, clearMerge, splitThing, clearSplit, setRelation, rejectThing) write them (RV-O2).
//
// A thing is named in the session by a token: `r{reportId}:{id}` for a thing of a reply (reportId the index of its
// check report in this session), `k:{key}` for a thing of the previous SDD (a known thing). C-S6 is given SDD R-S39's
// references for them: {report: sha256 of the check report, id} and {key}.

import { canonicalBytes, fromUtf8, utf8, sha256Hex, toU8, cmp, NSC_FORMAT } from '../src/core/canonical.mjs';
import { parseInput, detectFormat } from '../src/core/parse.mjs';
import { buildSkeleton, buildSlots, DomainError, UsageError } from '../src/core/skeleton.mjs';
import { buildPrompts, DEFAULT_BUDGET, DEFAULT_MAX_LINES } from '../src/core/prompt.mjs';
import { checkProposal, extractAnswer } from '../src/core/check.mjs';
import { buildRepairPrompt } from '../src/core/repair.mjs';
import { indexTerms, NO_RELATION } from '../src/core/terms.mjs';
import { acceptMappings, readPrevious, relationRangeFailure } from '../src/core/accept.mjs';
import { rerunPlan } from '../src/core/rerun.mjs';
import { sourceOf, namesThing, carryPrevious } from '../src/core/carry.mjs';

/** RV-O1 status texts. */
export const VALIDATED_TEXT =
  'Validated: structure, coverage, terms and categories checked. Meaning not yet reviewed: accept or reject each mapping.';
export const rejectedText = (n) => `Rejected: ${n} problem(s). Nothing from this reply can be used.`;
export const bulkConfirmText = (n, name) => `Accept all ${n} validated mappings as ${name}?`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** RV-O1 summary template. */
export const summaryText = (t, a, r, f) =>
  `${plural(t, 'object type')} · ${plural(a, 'attribute')} · ${plural(r, 'reference')} · ${plural(f, 'flag')}`;
/** RV-O1 summary template for a contract (v0.9). */
export const contractSummaryText = (t, a, r, f) =>
  `${t} ${t === 1 ? 'entity' : 'entities'} · ${plural(a, 'attribute')} · ${plural(r, 'reference')} · ${plural(f, 'flag')}`;
/** RV-O1 readiness texts (v0.9), from the inventory's `source.readiness`. */
export const READY_TEXT = 'Ready for execution.';
export const NOT_READY_TEXT = 'Not ready for execution. This does not block review.';
/** RV-O1 heading above a contract's findings (v0.9); `n` is the number of FL-NSC-FINDING flags. */
export const findingsHeading = (n) => `Contract findings (${n})`;
/**
 * CV-O2 texts (v0.10), each around the carried acceptor's name, which the view quotes: [before, after]. A reconsidered
 * carried item with no decision in this session; a carried item whose decision in this session was cleared.
 */
export const RECONSIDERING_TEXT = ['Reconsidering. The acceptance by ', ' from the previous SDD is what will be saved unless you decide again.'];
export const CARRIED_TEXT = ['Carried. The acceptance by ', ' from the previous SDD is what will be saved.'];
/** CV-O2 (v0.10): prompts built before a Reconsider act no longer cover every open item. */
export const STALE_PROMPTS_TEXT = 'The prompts no longer cover every open item. Build them again.';
/** CV-O3 (v0.10): after a save in which a carried acceptance was rejected. */
export const WITHDRAWAL_TEXT = 'The SDD does not record withdrawals. Keep the review details: Export review details.';
/**
 * CV-O3 (v0.10, revised on the registrar's rc.3 review): the save refused because the SDD it built does not record the
 * decisions held, on the item named (the view quotes its key): [before, after]. Nothing is saved; the session is unchanged.
 */
export const NOT_RECORDED_TEXT = ['This save would not record your decisions as made, on ', '. Nothing was saved, and your decisions are kept.'];
/**
 * CV-O3 (rc.3 UX review): beside Save SDD after a refused save that names an item, around its key and code:
 * [before key, between key and code, after code]. The link beside it reads `Go to {key}`.
 */
export const SAVE_REFUSED_TEXT = ['Nothing was saved. ', ': ', ' (', '; its row is on the item.)'];
/** CV-O3: the same, for a refusal row with no message. */
export const SAVE_REFUSED_NO_MESSAGE_TEXT = ['Nothing was saved. ', ' has a problem (', '); its row is on the item.'];
/**
 * CV-O3 (2026-12-13, the registrar's review of eb3de95, point 3; OO-3 closed): a refused save that names a thing key
 * (E-ACC-UNCONFIRMED, E-ACC-THING-ACT): [before key, between key and message, between message and code, after code];
 * with no message, [before key, between key and code, after code]. The link reads `Go to {key}`.
 */
export const SAVE_REFUSED_THING_TEXT = ['Nothing was saved. ', ': ', ' (', '; its row is on the thing.)'];
export const SAVE_REFUSED_THING_NO_MESSAGE_TEXT = ['Nothing was saved. ', ' has a problem (', '); its row is on the thing.'];
/**
 * CV-O3 (2026-12-13): a refused save with no key, around its message and code: [before message, between message and
 * code, after code], by where its row is (a merge, a split, beside the previous SDD, or nowhere), and the link's text.
 */
export const SAVE_REFUSED_NO_KEY_TEXT = {
  merge: ['Nothing was saved. ', ' (', '; its row is on the merge.)'],
  split: ['Nothing was saved. ', ' (', '; its row is on the split.)'],
  previous: ['Nothing was saved. ', ' (', '; its row is beside the previous SDD.)'],
  none: ['Nothing was saved. ', ' (', ').'],
};
export const SAVE_REFUSED_LINK_TEXT = { merge: 'Go to the merge', split: 'Go to the split', previous: 'Go to the previous SDD' };
/**
 * CV-O2 (rc.3 UX review): in 4. Decide while a reconsidered item has no decision and no validated reply covers it.
 */
export const RECONSIDER_NEXT_TEXT = 'A reconsidered item needs a new reply before you can decide it again. In 2. Prompt, press Build prompt: it makes a replacement prompt for the reconsidered items. Paste the reply in 3. Reply and press Check reply; then Accept or Reject the item here.';
/** The review details' format (CV-O3, CV-O4; v1.0): prompts, replies, check reports and the acts, v1.0's included. */
export const RELAY_MATERIAL_FORMAT = 'sdd-relay-material/3';

/** RV-O1 (v1.0) texts of the things review. */
export const thingsHeading = (n) => `Things (${n})`;
export const KNOWN_THING_TEXT = 'Known from the previous SDD';
export const aboutRecordHeading = (n) => `About the record (${n})`;
export const notSaidHeading = (n) => `Not said (${n})`;
export const ICE_NOTE_TEXT = 'Information content: assess its evidence and rationale, then confirm.';
export const mergeTitle = (id) => `Merge ${id} with`;
/** `{a} and {b} will be saved as {survivor}.` around its three names, which the view quotes. */
export const MERGE_NOTE_TEXT = ['', ' and ', ' will be saved as ', '.'];
/**
 * RV-O1 (2026-12-14, the registrar's review of c9204a6, Q-M7-3, option B): the merge note while the saved survivor is
 * undetermined, `{a} and {b} are to be merged; the key they will be saved as is not yet determined.`, around its two
 * names, which the view quotes. It names no key.
 */
export const MERGE_PENDING_TEXT = ['', ' and ', ' are to be merged; the key they will be saved as is not yet determined.'];
/**
 * RV-O1 (2026-12-14, Q-M7-1, option A, widened): in a section other than the one where a split or a Confirm assessed of
 * a known thing was made, around {thing} and {h}, which the view quotes; and the links beside them.
 */
export const SPLIT_ELSEWHERE_TEXT = ['The split of ', ' is on its block in Reply ', '.'];
export const CONFIRMED_ELSEWHERE_TEXT = ['The confirmation of ', ' is on its block in Reply ', '.'];
export const GO_TO_SPLIT_TEXT = 'Go to the split';
export const GO_TO_CONFIRMATION_TEXT = 'Go to the confirmation';
export const splitTitle = (id) => `Split ${id}`;
export const splitFromText = (id) => `Split from ${id}`;
export const NO_RELATION_TEXT = 'No relation';
export const relationGroupHeadings = (a, b, c) => [`Admitted by domain and range (${a})`, `Admitted only with an Agent warning (${b})`, `No domain or range, nothing checked (${c})`];
/** Around the key, which the view quotes. */
export const RELATION_CLEARED_TEXT = ['The relation for ', ' was cleared: it no longer fits.'];
/** Around the name, which the view quotes. */
export const CONFIRMATION_TEXT = ['Evidence and rationale assessed by ', '. This records a review of them; it identifies no individual.'];
export const EARLIER_SDD_TEXT = 'This SDD was saved by an earlier release (sddVersion 3). A new SDD from it reopens every item: no acceptance in it is carried, and every item must be decided again.';
export const DRAFT_V3_TEXT = "This draft was started by an earlier release (sdd-work/3, SDD v2.0.0-rc.3 to v2.x) and cannot be continued here. To finish it, open the project with that release's own page; or discard it and start a new SDD from its schema.";
export const REFUSAL_HINT_TEXT = 'A rejected type takes the thing it is about with it. Decide the attributes about that thing as well: Reject thing does so in one act.';
/** Around {key}, {curie} and {label}, which the view quotes. */
export const RELATION_NOT_CARRIED_TEXT = ['Accepting ', " again saves no relation unless you choose one: the previous SDD's relation ", ' (', ') is not carried into a new acceptance.'];
/** Around {curie} and {label}. */
export const RELATION_NOTE_TEXT = ['', ' (', ') names no domain or range, so the tool checked nothing about the things it connects; that it is offered does not mean it has the right meaning.'];
export const THING_UNSAVED_TEXT = 'No item of this reply is about this thing, so it will not be saved.';
/**
 * CV-O2 (2026-12-13, the registrar's review of eb3de95, points 3 and 6; OO-4, OO-5 closed): a validated reply's section
 * heading, `Reply {h} · batch {b} · round {r}` ({h} the first 8 hexadecimal digits of its check report's sha256, which
 * `quote` wraps), as parts; the heading of its references and containments; the carried items no reply covers; and a
 * section kept only for the acts made on its things.
 */
export const replyHeading = (sha256, batch, round, quote = (x) => x) => ['Reply ', quote(sha256.slice(0, 8)), ` · batch ${batch} · round ${round}`];
// CV-O2, RV-O1 (2026-12-18, UAT-1, D1): a section's reference items are under `References`, and its containments are in
// their contained types' cards (`Contained types`, site/card.mjs). The read-only review of a saved SDD (CV-O4) is unchanged
// by that revision and keeps the earlier heading.
export const REFERENCES_HEADING = 'References';
export const LEGACY_REFERENCES_HEADING = 'References and containments';
export const CARRIED_HEADING = 'Carried from the previous SDD';
/** CV-O3 (2026-12-13, OO-8): under a Build prompt refused for SDD R-S41, and the confirmation of Start without previous SDD. */
export const START_WITHOUT_NOTE_TEXT = 'This previous SDD was made from another source, so no prompt can name it. Start without previous SDD starts a fresh review of this source: nothing is carried from it, and every item is open.';
export const START_WITHOUT_CONFIRM_TEXT = "Starting without the previous SDD clears this session's replies, decisions and acts. Nothing from them has been saved. Export review details first to keep them.";
// CV-O2 (2026-12-19, UAT-3): the merge's Clear decision is labelled Undo merge, so the text names both.
export const KEPT_FOR_ACTS_TEXT = "This reply's items are now shown under a later reply. This section stays because an act below was made on its things; Undo merge or Clear decision removes that act.";

/** CV-O2 (2026-12-14, Q-D3): what a session act that needs a name answers when Your name is empty. */
export const NAME_FIRST_TEXT = 'Type your name first.';
/**
 * RV-O1 (2026-12-14, the registrar's ruling on Q-D3, option A): while Your name is empty, beside the controls it turns
 * off (CV-O2).
 */
export const NAME_REQUIRED_TEXT = 'Type your name in Your name first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge, Split and Reject thing are off until then.';
/**
 * RV-O1 (2026-12-14, the registrar's ruling on J-M6-6, option C): in a later reply, a known thing merged away, around
 * {thing}, {id} and {h}, which the view quotes; and a known survivor shown in a reply other than the merge's, around
 * {id}, {h}, {thing} and {h}. The link beside each reads `Go to the merge`.
 */
export const MERGED_INTO_TEXT = ['', ' is merged into ', ' of Reply ', ' and will be saved with it.'];
export const MERGED_FROM_TEXT = ['', ' of Reply ', ' is merged into ', '; the merge is on its block in Reply ', '.'];
/**
 * CV-O3, RV-O1 (2026-12-14, the registrar's ruling on Q-D3, option A): a save refused because an act it would record was
 * made with no name (an act an earlier page recorded): around {act} and {target}, which the view quotes.
 */
export const SAVE_REFUSED_UNNAMED_TEXT = ['Nothing was saved. A ', ' act was made with no name (', '), and an SDD records who made each decision. Clear it and make it again with your name.'];
export const unnamedRefusalText = (act, target) => SAVE_REFUSED_UNNAMED_TEXT[0] + act + SAVE_REFUSED_UNNAMED_TEXT[1] + target + SAVE_REFUSED_UNNAMED_TEXT[2];

/** Thing tokens (see the header). */
export const replyToken = (reportId, id) => `r${reportId}:${id}`;
export const knownToken = (key) => `k:${key}`;
export function parseToken(t) {
  if (typeof t !== 'string') return null;
  if (t.startsWith('k:')) return { known: true, key: t.slice(2) };
  const m = /^r([0-9]+):(.+)$/.exec(t);
  return m ? { known: false, reportId: Number(m[1]), id: m[2] } : null;
}

// Refusals whose core error carries no message (R-S21 defines none): fixed tool texts.
const FIXED_MESSAGES = {
  'E-PROMPT-BUDGET': 'The budget is smaller than a prompt with no DATA lines.',
  'E-SKEL-ERRORED': 'The schema has source errors, so no skeleton can be made.',
};

/** A refusal (DomainError / UsageError) as an RV-O4 row {code, key, field, value, rule, message}. */
export function refusalRow(e) {
  if (e instanceof DomainError) {
    const x = e.extra || {};
    return {
      code: e.code, key: x.key ?? null, field: x.field ?? null, value: x.value ?? null, rule: x.rule ?? null,
      message: x.message ?? FIXED_MESSAGES[e.code] ?? null,
    };
  }
  if (e instanceof UsageError) return { code: e.code, key: null, field: null, value: null, rule: null, message: e.detail ?? null };
  throw e;
}

/**
 * RV-O4 row text (the view renders the same parts, each artifact part as a quoted element). A row from a contract's
 * validator (v0.9) also has `class`: its message part is `{class}: {message}`, the `: ` being the tool's separator.
 */
export function rowText(row) {
  const part = (v) => (v === null || v === undefined ? '—' : typeof v === 'string' ? v : JSON.stringify(v));
  const message = row.class !== undefined ? `${part(row.class)}: ${part(row.message)}` : part(row.message);
  return [row.code, row.key, row.field, row.value, row.rule].map(part).join(' · ') + ' — ' + message;
}

/**
 * An Inventory source error as an RV-O4 row: R-S3 for a Jira schema; for a contract that is not admitted (v0.9),
 * `E-SRC-NSC-INVALID · — · {nscCode} · {path or —} · R-S25 — {class}: {message}`, every part copied from the inventory.
 */
function sourceErrorRow(err) {
  if (err.code === 'E-SRC-NSC-INVALID') {
    return { code: err.code, key: null, field: err.nscCode ?? null, value: err.path ?? null, rule: 'R-S25', class: err.class ?? null, message: err.message ?? null };
  }
  return {
    code: err.code, key: err.key ?? null, field: err.keyword ?? null,
    value: err.value !== undefined ? err.value : err.detail ?? null,
    rule: 'R-S3', message: err.pointer ? err.pointer : null,
  };
}

/**
 * An admitted contract's finding (FL-NSC-FINDING, R-S30) as an RV-O4 row (v0.9):
 * `FL-NSC-FINDING · {key or —} · {nscCode} · {path or —} · R-S30 — {class}: {message}`, every part copied from the inventory.
 */
export function findingRow(flag) {
  return { code: flag.code, key: flag.key ?? null, field: flag.nscCode ?? null, value: flag.path ?? null, rule: 'R-S30', class: flag.class ?? null, message: flag.message ?? null };
}

/** CV-O2 null-equivalents entry: comma-separated, each value trimmed, empty values dropped (sorted by C-S6 on save). */
export function parseNullEquivalents(text) {
  return String(text).split(',').map((s) => s.trim()).filter((s) => s.length > 0);
}

/** UTC time of an act, whole seconds, as C-S6 records it. */
export function actTime(date) {
  return date.toISOString().replace(/\.[0-9]{3}Z$/, 'Z');
}
/** CV-O3 download name for a save at `date`. */
export function saveFileName(date) {
  return `sdd-${actTime(date).replace(/[-:]/g, '')}.jsonld`;
}
/** CV-O3 (v0.10) download name of a session's review details. */
export const reviewFileName = (session) => `sdd-review-${session}.json`;

/**
 * The act log (v0.10, `sdd-relay-material/2` `acts`) of a work file's recorded acts ([method, ...args]), for a session
 * whose engine kept none (sdd-work/1, and sdd-work/2 replayed by rc.2's engine): each CV-O2 act with the name typed
 * before it and its time, in order. It lists the acts as recorded, including any the session refused.
 */
export function actsFromWork(workActs) {
  let by = '';
  const out = [];
  for (const [method, ...a] of workActs || []) {
    if (method === 'setName') by = String(a[0]);
    else if (method === 'decide') out.push({ act: 'decide', key: a[0], decision: a[1], by, at: a[2] });
    else if (method === 'acceptAll') out.push({ act: 'acceptAll', n: a[0], by, at: a[1] });
    else if (method === 'setNullEquivalents') out.push({ act: 'setNullEquivalents', key: a[0], text: a[1] });
    else if (method === 'reconsider' || method === 'keepCarried' || method === 'clearDecision') out.push({ act: method, key: a[0], by, at: a[1] });
  }
  return out;
}

export function createSession({ termList, template, proposalSchema, atlassianSchema }) {
  const terms = indexTerms(termList);

  const s = {
    schemaBytes: null, inventory: null, inventoryBytes: null,
    skeleton: null, skeletonBytes: null, skeletonSha: null,
    previousBytes: null, previous: null, plan: null,
    prompts: [], // {id, kind: 'prompt'|'repair', setId, batch, index, count, round, text, bytes, sha256, skeletonSha}
    promptSets: [], // {id, promptIds, warnings, skeletonSha}
    repairIds: [], // repair prompts built since the last prompt set
    recency: [], // prompt ids, most recently built or copied last
    pastes: [], // Uint8Array, append-only
    reports: [], // {id, report, reportBytes, pasteIdx, promptId, answer}, append-only
    decisions: new Map(), // skeletonSha -> Map(key -> {decision, by, at, reportId}); RV-O2: one skeleton's acts never touch another's
    reconsidered: new Map(), // skeletonSha -> Set(key): carried acceptances being reconsidered (v0.10)
    cleared: new Map(), // skeletonSha -> Set(key): carried items whose decision in this session was cleared (v0.10)
    acceptorName: '',
    // A work file's acts replayed (project mode): an act an earlier page recorded with no name is held as it was made,
    // so that the save can refuse it (CV-O3, 2026-12-14); a person's act needs a name (CV-O2).
    replaying: false,
    nullEquivalents: new Map(), // key -> entered text
    acts: [], // the CV-O2 acts, in order, each with the name at the act and its time (v0.10), append-only
    // v1.0, each per skeleton (RV-O2): skeletonSha -> ...
    // 2026-12-14 (Q-M7-1, option A, widened): every act on a thing keeps the section it was made in (`section`, the
    // report id of the reply whose block's control was pressed).
    confirmations: new Map(), // -> Map(token -> {by, at, section}): the latest Confirm assessed act on each thing
    merges: new Map(), // -> [{a, b, by, at, section}] (tokens; section the reply whose block it was made on), in act order
    splits: new Map(), // -> [{thing, attributes, by, at, section}] (token, sorted keys), in act order
    relations: new Map(), // -> Map(attribute key -> CURIE)
    // 2026-12-14 (CV-O2, W-PRO8-Δ23): the relations a change of the review cleared with no act (V-O1's exception); each
    // item says so until a Relation act on it.
    relationsCleared: new Map(), // -> Set(attribute key)
    savedFiles: [],
    outcome: null, // {kind: 'check', reportId} | {kind: 'refusal', rows}
  };

  const refuse = (rows) => { s.outcome = { kind: 'refusal', rows }; return { rows }; };

  // ---------- CV-O3: files ----------

  function loadSchema(bytes, previousBytes) {
    let inventory = null, plan = null, rows = null, previousRefused = false;
    if (previousBytes) {
      try {
        ({ inventory, plan } = rerunPlan({ schemaBytes: bytes, previousBytes, atlassianSchema, terms }));
      } catch (e) {
        // C-S7 refuses the pair (for example a previous SDD from another source format, R-S17): the previous SDD is
        // set aside and the input is read alone (the row says why).
        rows = [refusalRow(e)];
        previousRefused = true;
      }
    }
    if (!inventory) inventory = parseInput(bytes, atlassianSchema); // C-S1, R-S25 (detection already passed)
    const inventoryBytes = canonicalBytes(inventory);
    let skeleton = null, skeletonBytes = null;
    if (inventory.errors.length === 0) {
      skeleton = buildSkeleton(inventoryBytes, terms.termsSha256);
      skeletonBytes = canonicalBytes(skeleton);
    } else {
      rows = [...(rows || []), ...inventory.errors.map(sourceErrorRow)];
    }
    return { inventory, inventoryBytes, skeleton, skeletonBytes, plan, rows, previousRefused };
  }

  /**
   * Open a schema or a contract (C-S1; R-S25 tells them apart). With a previous SDD open, this is C-S7 (rerun plan).
   * Bytes that are neither format are refused with E-USAGE and the core's detail (RV-O4); a refused file changes nothing.
   */
  function openSchema(bytes) {
    bytes = toU8(bytes);
    try {
      detectFormat(bytes);
    } catch (e) {
      return refuse([refusalRow(e)]);
    }
    const r = loadSchema(bytes, s.previousBytes);
    s.schemaBytes = bytes;
    s.inventory = r.inventory;
    s.inventoryBytes = r.inventoryBytes;
    s.skeleton = r.skeleton;
    s.skeletonBytes = r.skeletonBytes;
    s.skeletonSha = r.skeletonBytes ? sha256Hex(r.skeletonBytes) : null;
    s.plan = r.plan;
    if (r.previousRefused) {
      // The previous SDD cannot be used with this schema: it is set aside (the refusal row says why).
      s.previousBytes = null;
      s.previous = null;
    }
    s.outcome = r.rows ? { kind: 'refusal', rows: r.rows } : null;
    return { rows: r.rows || [] };
  }

  /**
   * Open a previous SDD of either source format (R-S16: a foreign @context is refused, never fetched; R-S24). With an
   * input open, this is C-S7, which refuses a previous SDD from another source format (E-USAGE, R-S17) with its own
   * detail. A refused file changes nothing.
   */
  function openPrevious(bytes) {
    bytes = toU8(bytes);
    let previous, plan = null;
    try {
      previous = readPrevious(bytes);
      if (s.schemaBytes && s.inventory) {
        plan = rerunPlan({ schemaBytes: s.schemaBytes, previousBytes: bytes, atlassianSchema, terms }).plan;
      }
    } catch (e) {
      return refuse([refusalRow(e)]);
    }
    s.previousBytes = bytes;
    s.previous = previous;
    s.plan = plan;
    s.outcome = null;
    return { rows: [] };
  }

  /**
   * CV-O3 (2026-12-13, the registrar's review of eb3de95, point 6; OO-8 closed): Start without previous SDD, offered
   * after a Build prompt refused because the open previous SDD is of another source format or contract (SDD R-S41).
   * It closes the previous SDD (the previous-SDD line and the rerun plan go; every item is undecided; the schema stays
   * open; prompts built next name no previous SDD) and clears the session's prompts, replies, decisions and acts.
   * `startWithoutNeedsConfirm`: the session holds a checked reply, a decision or an act, so the page asks first.
   */
  function canStartWithoutPrevious() {
    const set = s.promptSets.length ? s.promptSets[s.promptSets.length - 1] : null;
    return Boolean(s.previous && set && set.refused && set.otherSource && set.skeletonSha === s.skeletonSha && s.outcome && s.outcome.kind === 'refusal');
  }
  function startWithoutNeedsConfirm() {
    const any = (m) => [...m.values()].some((x) => (x instanceof Map || x instanceof Set || Array.isArray(x) ? (x.size ?? x.length) > 0 : true));
    return s.reports.length > 0 || any(s.decisions) || s.acts.some((a) => a.act !== 'setNullEquivalents') || any(s.merges) || any(s.splits) || any(s.confirmations);
  }
  function startWithoutPrevious() {
    if (!s.previous) return { message: 'No previous SDD is open.' };
    s.previousBytes = null;
    s.previous = null;
    s.plan = null;
    if (s.schemaBytes) {
      const r = loadSchema(s.schemaBytes, null);
      s.inventory = r.inventory;
      s.inventoryBytes = r.inventoryBytes;
      s.skeleton = r.skeleton;
      s.skeletonBytes = r.skeletonBytes;
      s.skeletonSha = r.skeletonBytes ? sha256Hex(r.skeletonBytes) : null;
    }
    s.prompts = []; s.promptSets = []; s.repairIds = []; s.recency = []; s.pastes = []; s.reports = [];
    s.decisions = new Map(); s.reconsidered = new Map(); s.cleared = new Map(); s.nullEquivalents = new Map(); s.acts = [];
    s.confirmations = new Map(); s.merges = new Map(); s.splits = new Map(); s.relations = new Map(); s.relationsCleared = new Map();
    s.outcome = null;
    return { ok: true };
  }

  // ---------- derived views ----------

  const slots = () => (s.skeleton ? s.skeleton.slots : []);
  const reportOf = (id) => s.reports[id];
  const current = (r) => s.skeletonSha !== null && r.report.skeletonSha256 === s.skeletonSha;

  /** Carried mappings (R-S17): the plan's unchanged keys, with their records from the previous SDD. */
  function carried() {
    const out = new Map();
    if (!s.plan || !s.previous) return out;
    const byKey = new Map(s.previous.mappings.map((m) => [m.key, m]));
    for (const k of s.plan.unchanged) if (byKey.has(k)) out.set(k, byKey.get(k));
    return out;
  }

  /** The decisions held under the current skeleton (RV-O2). Others are kept as they are, neither shown nor saved. */
  const held = () => (s.skeletonSha !== null && s.decisions.get(s.skeletonSha)) || new Map();
  /** The current skeleton's decisions, for an act to write (created on the first act under that skeleton). */
  function heldForAct() {
    if (!s.decisions.has(s.skeletonSha)) s.decisions.set(s.skeletonSha, new Map());
    return s.decisions.get(s.skeletonSha);
  }

  /** A per-skeleton set (reconsidered, cleared) under the current skeleton; `forAct` creates it. */
  const keySet = (map, forAct = false) => {
    if (s.skeletonSha === null) return new Set();
    if (forAct && !map.has(s.skeletonSha)) map.set(s.skeletonSha, new Set());
    return map.get(s.skeletonSha) || new Set();
  };
  /** Keys of carried acceptances being reconsidered under the current skeleton (only carried keys count). */
  function reconsideredKeys() {
    const carry = carried();
    return new Set([...keySet(s.reconsidered)].filter((k) => carry.has(k)));
  }

  /** Decisions that apply to the current skeleton (each is bound to the report it was made on). */
  function effectiveDecision(key) {
    const d = held().get(key);
    if (!d) return null;
    const r = reportOf(d.reportId);
    return r && current(r) ? d : null;
  }

  function mappingIn(reportId, key) {
    const a = reportOf(reportId).answer;
    return a && Array.isArray(a.mappings) ? a.mappings.find((m) => m && m.key === key) : undefined;
  }

  /**
   * v1.0 (J-M4-2): SDD R-S39 names a reply's thing by its check report's sha256 and its id (`{report, id}`), so two
   * validated reports with the same bytes (the same reply pasted again for the same prompt) are one reply: the page
   * names it, its things and the acts held on them by the first such report. A different reply is another reply.
   */
  function sameReply(i) {
    const r = s.reports[i];
    if (!r || r.report.status !== 'validated') return i;
    for (let j = 0; j < i; j++) if (s.reports[j].sha256 === r.sha256) return j;
    return i;
  }

  /**
   * The latest validated reply that covers `key` (CV-O2): replies are ordered by when each was first checked, the order
   * of their sections. CV-O2 (2026-12-13): "Pasting and checking the same reply again is not an act and changes nothing:
   * no second section …". So a second check of an earlier reply does not make it the latest: it moves no item to its
   * section and changes no reply an act takes (J-M6-4). Until now the second check counted as the latest.
   */
  function latestValidatedFor(key) {
    for (let i = s.reports.length - 1; i >= 0; i--) {
      const r = s.reports[i];
      if (sameReply(i) === i && current(r) && r.report.status === 'validated' && mappingIn(i, key)) return i;
    }
    return null;
  }

  /** The proposal an item shows (and an act on it binds to). */
  function proposalReportFor(key) {
    const d = effectiveDecision(key);
    if (d && d.decision === 'accept') return d.reportId;
    return latestValidatedFor(key);
  }

  /**
   * The items shown. v0.10: a carried item is decidable (Accept, Reject) only while it is reconsidered and a validated
   * reply covers it; `decision.reconsidered` and `decision.cleared` choose its text (CV-O2). `canReconsider` on a carried
   * item not reconsidered; `canKeep` on a reconsidered item with no decision in this session; `canClear` on an item
   * decided in this session.
   */
  function items(model = null) {
    const carry = carried();
    const rec = reconsideredKeys();
    const clr = keySet(s.cleared);
    // 2026-12-20 (Q-M8-13, option A): a reopened carried attribute counts as open and, covered by a validated reply, is
    // decided as a reconsidered one with no decision is (Accept, Reject; not Accept all, PR-O1(a)).
    const ro = reopenedMap(model);
    const out = [];
    for (const slot of slots()) {
      const key = slot.key;
      const d = effectiveDecision(key);
      const reportId = proposalReportFor(key);
      const c = carry.get(key);
      if (!d && reportId === null && !c) continue;
      const reconsidered = rec.has(key);
      const reopened = !d && c ? ro.get(key) ?? null : null;
      let decision = null;
      if (d) decision = { decision: d.decision, by: d.by, carried: false };
      else if (c) decision = { decision: 'accept', by: c.acceptance && c.acceptance.by, carried: true, record: c, reconsidered, cleared: clr.has(key), reopened: reopened ? reopened.kind : null };
      out.push({
        key, kind: slot.kind, slot,
        reportId, mapping: reportId === null ? null : mappingIn(reportId, key),
        decision,
        carriedRecord: c ?? null,
        reconsidered,
        canDecide: reportId !== null && (!c || reconsidered || Boolean(d) || reopened !== null),
        reopened,
        canReconsider: Boolean(c) && !reconsidered,
        canKeep: reconsidered && !d,
        canClear: Boolean(d),
        // CV-O2 **Controls and effect lines** (2026-12-20, second settlement, S4, option B): on a carried item with a
        // decision in this session, whether Clear decision would leave it reopened ({kind, …}), or null.
        reopenedOnClear: d && c && slot.kind === 'attribute' ? reopenedAfterClear(key) : null,
        nullEquivalentsText: s.nullEquivalents.get(key) ?? '',
      });
    }
    return out;
  }

  /**
   * 2026-12-20 (second settlement, S4): whether a carried attribute decided in this session would be reopened once its
   * decision were cleared (reopenedIn, on the thing model of the state that Clear decision would leave: a decision can
   * change which merges are determined). Read only: the session's decisions are put back exactly as they were.
   */
  function reopenedAfterClear(key) {
    if (s.skeletonSha === null || (mergesHeld().length === 0 && splitsHeld().length === 0)) return null;
    const c = carried().get(key);
    const m = held();
    if (!c || !m.has(key)) return null;
    const entries = [...m];
    m.delete(key);
    try {
      return reopenedIn(thingModel(), key, c);
    } finally {
      m.clear();
      for (const [k, v] of entries) m.set(k, v);
    }
  }

  /**
   * Keys still open (C-S3 `--keys` for Build prompt): slots that are neither carried nor accepted in this session.
   * v0.10: a reconsidered carried key with no acceptance in this session counts as open.
   */
  function openKeys() {
    const carry = carried();
    const rec = reconsideredKeys();
    const ro = reopenedMap(); // 2026-12-20 (Q-M8-13, option A): a reopened carried attribute counts as open
    return slots().map((x) => x.key).filter((k) => {
      const d = effectiveDecision(k);
      if (d && d.decision === 'accept') return false;
      return !(carry.has(k) && !d && !rec.has(k) && !ro.has(k));
    });
  }

  /**
   * CV-O2 (v0.10): prompts were built for the current skeleton, and some open key is neither in the latest prompt set
   * nor covered by a validated reply (a Reconsider act since the prompts were built).
   */
  function promptsStale() {
    const set = s.promptSets.length ? s.promptSets[s.promptSets.length - 1] : null;
    if (!set || set.skeletonSha !== s.skeletonSha || set.refused) return false;
    const inSet = new Set(set.keys);
    return openKeys().some((k) => !inSet.has(k) && latestValidatedFor(k) === null);
  }

  /** CV-O2 (rc.3 UX review): reconsidered keys with no decision in this session that no validated reply covers. */
  function reconsiderPending() {
    return [...reconsideredKeys()].filter((k) => !effectiveDecision(k) && latestValidatedFor(k) === null);
  }

  // ---------- v1.0: things (PR-O8, CV-O2) ----------

  /** A per-skeleton value under the current skeleton (RV-O2); `forAct` creates it. */
  function perSkeleton(map, make, forAct = false) {
    if (s.skeletonSha === null) return make();
    if (!map.has(s.skeletonSha)) {
      if (!forAct) return make();
      map.set(s.skeletonSha, make());
    }
    return map.get(s.skeletonSha);
  }
  const confirmationsHeld = (forAct = false) => perSkeleton(s.confirmations, () => new Map(), forAct);
  const mergesHeld = (forAct = false) => perSkeleton(s.merges, () => [], forAct);
  const splitsHeld = (forAct = false) => perSkeleton(s.splits, () => [], forAct);
  const relationsHeld = (forAct = false) => perSkeleton(s.relations, () => new Map(), forAct);
  const relationsClearedHeld = (forAct = false) => perSkeleton(s.relationsCleared, () => new Set(), forAct);
  const typeKeys = () => new Set(slots().filter((x) => x.kind === 'type').map((x) => x.key));
  const validatedAnswer = (id) => {
    const r = s.reports[id];
    return r && current(r) && r.report.status === 'validated' && r.answer && Array.isArray(r.answer.things) ? r.answer : null;
  };

  /** What a token names: a thing of a validated reply of the current skeleton, or a thing of the previous SDD. */
  function thingInfo(token) {
    const t = parseToken(token);
    if (!t) return null;
    const tk = typeKeys();
    if (t.known) {
      const rec = s.previous ? s.previous.things.find((x) => x.key === t.key) : undefined;
      if (!rec) return null;
      return {
        token, known: true, key: t.key, name: t.key, class: rec.class, label: rec.label, evidence: [...new Set(rec.evidence)].sort(cmp),
        evidenceOrder: rec.evidence, rationale: rec.rationale, referentOf: tk.has(t.key) ? t.key : null, at: rec.acceptance.at,
        actReferentOf: tk.has(t.key) ? t.key : null,
      };
    }
    const a = validatedAnswer(t.reportId);
    const th = a ? a.things.find((x) => x && x.id === t.id) : undefined;
    if (!th) return null;
    const ev = [...new Set(th.evidence)].sort(cmp);
    const ref = a.mappings.find((m) => m && tk.has(m.key) && m.referent === t.id);
    return {
      token, known: false, reportId: t.reportId, id: t.id, name: t.id, class: th.class, label: th.label, evidence: ev,
      evidenceOrder: th.evidence, rationale: th.rationale, referentOf: ref ? ref.key : null, actReferentOf: actReferentOf(t, ref), candidate: 'th:' + ev[0],
      reportSha: s.reports[t.reportId].sha256,
    };
  }

  /**
   * J-M7-1: whether a reply thing is a **referent** for SDD R-S39's survivor rule (1), as the save's act will make it
   * (its type's key, or null). R-S39: "For each type mapping accepted in this act, its referent thing is written keyed
   * by the type's key"; "A thing that is not a referent is keyed `th:` + the first of its evidence keys"; and a
   * `{report, id}` reference names a thing of the act if "a mapping accepted in this act names that reply thing, as its
   * `about` or as the referent of a type accepted from that report". So:
   *   - its type accepted in this session on its reply: a referent (the type's key);
   *   - else, an attribute accepted in this session on its reply about it: the act writes it as a thing that is **not**
   *     a referent (null), whatever its reply says of its type (undecided, or accepted on another reply);
   *   - else the act does not write it at all, and the page shows what its reply proposes: the referent of the type the
   *     reply names (W-PRO8-Δ16: a merge made before the type is accepted reads `… will be saved as ot:Organization.`).
   * Until J-M7-1 the page took the reply's proposal in every case, so a merge of a type's reply referent, whose type was
   * undecided, with another thing of the act predicted the wrong survivor, and the save gave CV-O3's not-recorded text.
   */
  function actReferentOf(t, ref) {
    if (!ref) return null;
    const r = sameReply(t.reportId);
    const onReply = (k) => { const d = effectiveDecision(k); return d && d.decision === 'accept' && sameReply(d.reportId) === r ? d : null; };
    if (onReply(ref.key)) return ref.key;
    const written = slots().some((x) => { if (x.kind !== 'attribute') return false; const d = onReply(x.key); const m = d ? mappingIn(d.reportId, x.key) : null; return Boolean(m && m.about === t.id); });
    return written ? null : ref.key;
  }

  /** SDD R-S39's thing reference for a token. */
  function refOf(token) {
    const t = parseToken(token);
    return t.known ? { key: t.key } : { report: s.reports[t.reportId].sha256, id: t.id };
  }

  /**
   * SDD R-S39's survivor rules **applied to the replies as proposed** (CV-O2, 2026-12-14, Q-M7-3, option B): the thing
   * whose block shows a merge while its saved survivor is undetermined. (1) a referent: a reply's thing that its own
   * reply gives as a type's `referent`, or a known thing keyed by a type's key; (2) a thing of the previous SDD over a
   * new one; (3) the earlier `acceptance.at` there, then key; (4) the earlier candidate key, then report sha256, then id.
   * Two referents: the earlier key (which block then shows the merge is Q-M8-2; the page keeps this). Once the survivor
   * is determined, the act's own rules decide it (thingModel, actThings). Until this revision the rules were applied to
   * the act's referents throughout (J-M7-1), and the note named their survivor's key before the save could write it.
   */
  function survivorOf(A, B) {
    const ra = A.referentOf !== null, rb = B.referentOf !== null;
    if (ra !== rb) return ra ? A : B;
    if (ra) return cmp(A.referentOf, B.referentOf) <= 0 ? A : B;
    if (A.known !== B.known) return A.known ? A : B;
    if (A.known) {
      const c = cmp(A.at, B.at);
      if (c !== 0) return c < 0 ? A : B;
      return cmp(A.key, B.key) <= 0 ? A : B;
    }
    const c = cmp(A.candidate, B.candidate) || cmp(A.reportSha, B.reportSha) || cmp(A.id, B.id);
    return c <= 0 ? A : B;
  }

  /**
   * CV-O2 (2026-12-14, the registrar's review of c9204a6, Q-M7-2, option A, with the registrar's clarification): the
   * proposal currently shown for an item. For an item accepted in this session, that of the reply it was accepted on
   * ({reportId, mapping}); else, for a carried item decided by its carried record (not reconsidered, or reconsidered with
   * no decision in this session and covered by no validated reply), its carried record ({carried}); else that of the
   * latest validated reply that covers it, a rejected item included; else null.
   * 2026-12-20 (Q-M8-13, option A; CV-O3 **A carried item that a merge or split reopens**): a carried attribute that a
   * merge or split reopens is shown, while a validated reply covers it, as a reconsidered one with no decision is: that
   * reply's proposal. `model` is the thing model when the caller has one (thingModel), so that it is not made again.
   */
  function shownProposal(key, model = null) {
    const d = effectiveDecision(key);
    if (d && d.decision === 'accept') return { reportId: d.reportId, mapping: mappingIn(d.reportId, key) };
    const c = carried().get(key);
    const R = latestValidatedFor(key);
    if (c && !d && (!reconsideredKeys().has(key) || R === null) && !(R !== null && reopenedOf(key, model) !== null)) return { carried: c };
    return R === null ? null : { reportId: R, mapping: mappingIn(R, key) };
  }

  /**
   * 2026-12-20 (the registrar's decision round, Q-M8-13, option A, with merges and splits; CV-O3 **A carried item that
   * a merge or split reopens**): a carried attribute with no decision in this session (reconsidered or not, a cleared
   * decision included) is **reopened** while SDD R-S39, applying the session's merges and splits as a save made now
   * gives them, moves it to `open`: its carried record is about a known thing that a merge takes away, the survivor being
   * determined (an undetermined merge reopens nothing: the save is refused), or a split moves it. The merge takes
   * precedence. Returns {kind: 'merge' | 'split', thing, survivor} (thing faces: label and class, read only), or null.
   */
  function reopenedIn(model, key, rec) {
    const face = (tok) => {
      const i = tok === null ? null : model.info(tok);
      return i ? { label: i.label, class: i.class, classLabel: terms.label(i.class) ?? i.class } : { label: tok === null ? '—' : parseToken(tok)?.key ?? tok, class: null, classLabel: '—' };
    };
    const t = namesThing(rec.about) ? knownToken(rec.about) : null;
    if (t !== null) {
      const r = model.find(t);
      if (r !== t && !model.undetermined(r)) return { kind: 'merge', thing: face(t), survivor: face(r) };
    }
    // 2026-12-21 (fourth settlement, V2, the judge's AP-Q1; CV-O3): a split reopens only a carried attribute that SDD
    // R-S39 lets it move, one whose carried record is about the thing split in the SDD a save made now writes, after the
    // session's merges: the known thing it names is in the split thing's group, or is the key the save gives that thing
    // (a reply's thing written as a type's referent). One about `record`, about nothing or about another thing is not
    // reopened: R-S39 refuses the split (E-ACC-THING-ACT), and it keeps its carried presentation. Until this revision
    // every carried attribute a split moved was reopened, and one about `record` read `… is about — (—) …`.
    if (t !== null && model.splits.some((x) => x.attributes.includes(key) && (model.find(t) === x.rep || model.savedKey(x.rep) === rec.about))) {
      return { kind: 'split', thing: face(t), survivor: null };
    }
    return null;
  }

  /** The reopened carried attributes (reopenedIn), key -> {kind, thing, survivor}; empty while no merge or split is held. */
  function reopenedMap(model = null) {
    const out = new Map();
    if (s.skeletonSha === null || (mergesHeld().length === 0 && splitsHeld().length === 0)) return out;
    const carry = carried();
    let m = model;
    for (const slot of slots()) {
      if (slot.kind !== 'attribute' || !carry.has(slot.key) || effectiveDecision(slot.key)) continue;
      m = m ?? thingModel();
      const r = reopenedIn(m, slot.key, carry.get(slot.key));
      if (r !== null) out.set(slot.key, r);
    }
    return out;
  }

  /** Whether one carried attribute is reopened (reopenedIn), or null. */
  function reopenedOf(key, model = null) {
    if (s.skeletonSha === null || (mergesHeld().length === 0 && splitsHeld().length === 0)) return null;
    const slot = slots().find((x) => x.key === key);
    const c = carried().get(key);
    if (!slot || slot.kind !== 'attribute' || !c || effectiveDecision(key)) return null;
    return reopenedIn(model ?? thingModel(), key, c);
  }

  /**
   * J-M8-16 (CV-O2 Order): the thing an attribute's proposal currently shown (`shownProposal`) is about, as a token, for
   * the field order of a merge's block: a known thing for a carried record about one; that reply's thing or a known
   * thing for a reply's proposal; `fallback` (the section's reply's) when no proposal is shown or it names no thing.
   */
  function shownAboutToken(key, fallback, model = null) {
    const p = shownProposal(key, model);
    if (p && p.carried) return namesThing(p.carried.about) ? knownToken(p.carried.about) : fallback;
    if (p && p.mapping) return namesThing(p.mapping.about) ? tokenIn(p.reportId, p.mapping.about) : fallback;
    return fallback;
  }

  /** The token of a thing a reply's mapping names (`referent` or `about`): a thing of that reply, else a known thing. */
  function tokenIn(reportId, v) {
    const a = validatedAnswer(reportId);
    return a && a.things.some((t) => t && t.id === v) ? replyToken(reportId, v) : knownToken(v);
  }

  /**
   * CV-O2 (2026-12-14): a type's **effective referent**, the referent of the proposal currently shown for it, as a
   * token: the thing the reply it was accepted on gives as its `referent`; for an unchanged carried mapping, the known
   * thing keyed by the type's key; else the thing the latest validated reply that covers it gives. Null if none.
   */
  function effectiveReferent(typeKey) {
    const p = shownProposal(typeKey);
    if (!p) return null;
    if (p.carried) return knownToken(typeKey);
    return p.mapping && typeof p.mapping.referent === 'string' ? tokenIn(p.reportId, p.mapping.referent) : null;
  }

  /** SDD R-S40: what the previous SDD carries into a save under this skeleton (core/carry), cached per pair. */
  let carryCache = null;
  function carriedThings() {
    if (!s.previous || !s.inventory || !s.skeleton) return { things: new Map(), retiredThings: [] };
    if (!carryCache || carryCache.previous !== s.previous || carryCache.inventory !== s.inventory) {
      carryCache = { previous: s.previous, inventory: s.inventory, value: carryPrevious({ slots: buildSlots(s.inventory), inventory: s.inventory, previous: s.previous, terms }) };
    }
    return carryCache.value;
  }

  /**
   * CV-O2 (2026-12-14, Q-M7-3, option B): the things the save made now would write **before its merges and splits**,
   * as C-S6 builds them (SDD R-S39 *Construction* and *Keys*, steps 1 to 3 of core/things): the things the previous SDD
   * carries; each type accepted in this session keys its referent by the type's key; each attribute accepted in this
   * session writes the thing it is about, a reply's thing as a new thing and a known thing named again; the referent of
   * a type this session rejects is not written (F3); then the new things are keyed, `th:` + the first evidence key,
   * `#n` while taken. `judge(token)` is how SDD R-S39 resolves a thing reference against them: {key} when it names a
   * thing of the act, else {fail: 'unresolved'} or, for a rejected type's referent, {fail: 'rejected'}. The merge note
   * names a key only through this, so it is the key the save writes (W-PRO8-Δ23).
   */
  function actThings() {
    const tk = typeKeys();
    const decided = new Map();
    for (const slot of slots()) { const d = effectiveDecision(slot.key); if (d) decided.set(slot.key, d); }
    const carry = carriedThings();
    const prevByKey = new Map((s.previous ? s.previous.things : []).map((t) => [t.key, t]));
    const entries = new Map(); // key -> {key, previous, takesAct, referent, at | candidate, reportSha, id, token}
    const ofPrevious = (rec, takesAct) => ({ key: rec.key, previous: true, takesAct, referent: tk.has(rec.key), at: rec.acceptance ? rec.acceptance.at : '' });
    for (const [k, rec] of carry.things) entries.set(k, ofPrevious(rec, false));
    const tokenKey = new Map(); // reply token -> key
    const reaccepted = new Set();
    const reaccept = (key) => { reaccepted.add(key); const rec = prevByKey.get(key); if (rec) entries.set(key, ofPrevious(rec, true)); };
    const newEntry = (reportId, th, key, referent) => ({
      key, previous: false, takesAct: true, referent, candidate: 'th:' + [...new Set(th.evidence)].sort(cmp)[0],
      reportSha: s.reports[reportId].sha256, id: th.id, token: replyToken(reportId, th.id),
    });
    const thingOf = (reportId, id) => { const a = validatedAnswer(reportId); return a ? a.things.find((x) => x && x.id === id) : undefined; };
    // F3: the referent of a type rejected in this session: a known thing keyed by its key, or a thing a reply gives as
    // its `referent`.
    const rejectedType = (token) => {
      const t = parseToken(token);
      if (!t) return null;
      if (t.known) return tk.has(t.key) && decided.get(t.key)?.decision === 'reject' ? t.key : null;
      for (const [k, d] of decided) if (d.decision === 'reject' && tk.has(k) && mappingIn(t.reportId, k)?.referent === t.id) return k;
      return null;
    };
    // 1. Referents of the types accepted in this session.
    for (const slot of slots()) {
      const d = decided.get(slot.key);
      if (slot.kind !== 'type' || !d || d.decision !== 'accept') continue;
      const m = mappingIn(d.reportId, slot.key);
      const th = m ? thingOf(d.reportId, m.referent) : undefined;
      if (th) { entries.set(slot.key, newEntry(d.reportId, th, slot.key, true)); tokenKey.set(replyToken(d.reportId, th.id), slot.key); } else reaccept(slot.key);
    }
    // 2. The things the attributes accepted in this session are about.
    const pending = new Map();
    for (const slot of slots()) {
      const d = decided.get(slot.key);
      if (slot.kind !== 'attribute' || !d || d.decision !== 'accept') continue;
      const m = mappingIn(d.reportId, slot.key);
      if (!m || !namesThing(m.about)) continue;
      const tok = tokenIn(d.reportId, m.about);
      if (rejectedType(tok) !== null) continue;
      if (parseToken(tok).known) { const e = entries.get(m.about); if (!e || !e.takesAct) reaccept(m.about); continue; }
      if (!tokenKey.has(tok) && !pending.has(tok)) pending.set(tok, newEntry(d.reportId, thingOf(d.reportId, m.about), null, false));
    }
    // 3. Keys: a key is taken by a thing already keyed or one kept in retiredThings.
    const retired = [...(s.previous ? s.previous.retiredThings : []), ...carry.retiredThings.filter((t) => !reaccepted.has(t.key))];
    const taken = new Set([...entries.keys(), ...retired.filter((t) => !tk.has(t.key)).map((t) => t.key)]);
    for (const e of [...pending.values()].sort((x, y) => cmp(x.candidate, y.candidate) || cmp(x.reportSha, y.reportSha) || cmp(x.id, y.id))) {
      let k = e.candidate;
      for (let n = 2; taken.has(k); n++) k = `${e.candidate}#${n}`;
      e.key = k;
      taken.add(k);
      entries.set(k, e);
      tokenKey.set(e.token, k);
    }
    const prevWritten = new Set([...entries.values()].filter((e) => e.previous).map((e) => e.key));
    const keyOf = (token) => {
      const t = parseToken(token);
      if (!t) return undefined;
      return t.known ? (prevWritten.has(t.key) ? t.key : undefined) : tokenKey.get(token);
    };
    const judge = (token) => {
      const r = rejectedType(token);
      if (r !== null) return { fail: 'rejected', key: r };
      const k = keyOf(token);
      return k === undefined ? { fail: 'unresolved' } : { key: k };
    };
    return { entries, keyOf, judge, taken };
  }

  /** SDD R-S39's survivor of two things of the act (actThings' entries), as C-S6 decides it: rules (1) to (4). */
  function actSurvivor(A, B) {
    if (A.referent !== B.referent) return A.referent ? A : B;
    if (A.previous !== B.previous) return A.previous ? A : B;
    if (A.previous) {
      const c = cmp(A.at, B.at);
      if (c !== 0) return c < 0 ? A : B;
      return cmp(A.key, B.key) <= 0 ? A : B;
    }
    const c = cmp(A.candidate, B.candidate) || cmp(A.reportSha, B.reportSha) || cmp(A.id, B.id);
    return c <= 0 ? A : B;
  }

  /**
   * The keys SDD R-S39 gives the new things of a reply if every mapping of it were accepted in one act (for the page's
   * texts only; the save takes C-S6's own): referents their type's key, the others `th:` + their first evidence key,
   * `#n` while taken. (J-M7-1 follow-up) A thing its reply gives a type as referent is keyed as a referent only while
   * it is one of the act (`actReferentOf`): one that an attribute accepted on its reply is about, its type not
   * accepted on that reply, is written `th:` + its first evidence key, and so is keyed here.
   */
  function predictedKeys(reportId) {
    const a = validatedAnswer(reportId);
    const out = new Map();
    if (!a) return out;
    const tk = typeKeys();
    const ids = new Set(a.things.map((t) => t.id));
    const taken = new Set();
    const referents = new Set();
    for (const m of a.mappings) {
      if (!m) continue;
      if (tk.has(m.key)) {
        taken.add(m.key);
        if (ids.has(m.referent) && thingInfo(replyToken(reportId, m.referent))?.actReferentOf === null) continue;
        referents.add(m.referent);
        if (ids.has(m.referent)) out.set(m.referent, m.key);
      } else if (namesThing(m.about) && !ids.has(m.about)) taken.add(m.about);
    }
    if (s.previous) for (const t of [...s.previous.things, ...s.previous.retiredThings]) taken.add(t.key);
    const seen = new Set();
    const pending = [];
    for (const t of a.things) {
      if (seen.has(t.id) || referents.has(t.id) || !a.mappings.some((m) => m && m.about === t.id)) continue;
      seen.add(t.id);
      pending.push({ id: t.id, candidate: 'th:' + [...new Set(t.evidence)].sort(cmp)[0] });
    }
    pending.sort((x, y) => cmp(x.candidate, y.candidate) || cmp(x.id, y.id));
    for (const p of pending) {
      let k = p.candidate;
      for (let n = 2; taken.has(k); n++) k = `${p.candidate}#${n}`;
      taken.add(k);
      out.set(p.id, k);
    }
    return out;
  }

  /**
   * The things as the session's acts leave them: merges (union, the survivor R-S39's), splits (each a block of its own,
   * token `s{n}`), and for each the class, label and evidence the SDD is to hold.
   */
  function thingModel() {
    const cache = new Map();
    const info = (tok) => {
      if (!cache.has(tok)) cache.set(tok, thingInfo(tok));
      return cache.get(tok);
    };
    const parent = new Map();
    const find = (t) => { while (parent.has(t)) t = parent.get(t); return t; };
    const merges = [];
    // CV-O2 (2026-12-14, Q-M7-3, option B): a merge's saved survivor is **determined** when both its references resolve
    // to things the save made now writes before its merges (actThings) and they are not the referents of two types; its
    // survivor is then the act's (R-S39's rules by the decisions held) and the note names the key the save writes. Else
    // it is undetermined: the merge is shown on the thing R-S39's rules keep for the replies as proposed (survivorOf),
    // the note names no key, and every later merge into that thing is undetermined too (`pending`). The page shows a
    // determined merge on its act's survivor's block, which may be another block than while undetermined (Q-M8-2: the
    // builder kept the behaviour the page had, the survivor's block, as the brief directs).
    const act = actThings();
    const pending = new Set();
    for (const m of mergesHeld()) {
      if (!info(m.a) || !info(m.b)) continue;
      const ra = find(m.a), rb = find(m.b);
      if (ra === rb) continue;
      const ka = act.keyOf(ra), kb = act.keyOf(rb);
      const A = ka === undefined ? null : act.entries.get(ka), B = kb === undefined ? null : act.entries.get(kb);
      const determined = Boolean(A && B) && ka !== kb && !(A.referent && B.referent) && !pending.has(ra) && !pending.has(rb) &&
        !act.judge(m.a).fail && !act.judge(m.b).fail;
      const S = determined ? (actSurvivor(A, B) === A ? info(ra) : info(rb)) : survivorOf(info(ra), info(rb));
      const away = S.token === ra ? rb : ra;
      parent.set(away, S.token);
      if (!determined) pending.add(S.token);
      merges.push({ ...m, survivor: S.token, away, determined, survivorKey: determined ? (S.token === ra ? ka : kb) : null });
    }
    // CV-O2 (clarified 2026-12-15 on the judge's Task K question K-Q2): a chain of merges (a survivor merged again by a
    // later merge) is determined only while every merge of it is: a save writes the first merge's things as the thing
    // that survives the chain, so while any merge of the chain is undetermined (a pair of two referents included),
    // every note of the chain reads the neutral text. Until this revision an earlier merge kept its key when a later
    // merge of its chain was undetermined. Where the earlier notes are shown is Q-M8-2 (extended), open: unchanged,
    // on the block of the thing that survives the chain.
    const openChains = new Set(merges.filter((m) => !m.determined).map((m) => find(m.survivor)));
    for (const m of merges) {
      if (m.determined && openChains.has(find(m.survivor))) { m.determined = false; m.survivorKey = null; }
    }
    for (const r of openChains) pending.add(r);
    const merged = new Set(merges.flatMap((m) => [m.a, m.b]));
    const members = (rep) => [...new Set([rep, ...[...merged].filter((t) => find(t) === rep)])];
    const splits = [];
    splitsHeld().forEach((sp, i) => {
      if (info(sp.thing)) splits.push({ ...sp, index: i, rep: find(sp.thing), token: `s${i}` });
    });
    const splitOf = (tok) => splits.find((x) => x.token === tok);
    // J-M8-17 (2026-12-20; SDD R-S39 *Split* and *Keys*): the key each split's new thing is written as, as C-S6 gives it:
    // `th:` + its first moved attribute in key order, then `#n` (smallest n >= 2) while a thing of the act holds that key
    // after the merges and the earlier splits, or retiredThings does. A new thing merged away holds no key, so its key is
    // free; a known one merged away is kept in retiredThings, so its key stays taken. Until this revision the split was
    // given the plain candidate even when a known thing held it, so a row about that known thing went on the split block.
    const splitKeys = new Map();
    {
      const taken = new Set(act.taken);
      for (const m of merges) { const k = act.keyOf(m.away); if (k !== undefined && !act.entries.get(k).previous) taken.delete(k); }
      for (const sp of splits) {
        const c = 'th:' + [...sp.attributes].sort(cmp)[0];
        let k = c;
        for (let n = 2; taken.has(k); n++) k = `${c}#${n}`;
        taken.add(k);
        splitKeys.set(sp.token, k);
      }
    }
    // CV-O2 *The planned structure*, Order (2026-12-19, UAT3-B1 settled): a merge's **thing order** is the group of the
    // thing chosen in its dialog (`b`), then the group of the thing whose Merge with... was pressed (`a`), a thing
    // already listed not listed again; a thing's group is the thing order of the latest earlier merge, not undone,
    // that holds it, else the thing alone. It depends only on the merges held, in the order made: no decision,
    // survivor, save or block placement changes it.
    const thingOrders = [];
    merges.forEach((m, i) => {
      const group = (t) => { for (let j = i - 1; j >= 0; j--) if (thingOrders[j].includes(t)) return thingOrders[j]; return [t]; };
      const o = [];
      for (const t of [...group(m.b), ...group(m.a)]) if (!o.includes(t)) o.push(t);
      thingOrders.push(o);
    });
    /** A block's (or a thing's) thing order: that of the latest merge whose thing order holds `tok`, else `tok` alone. */
    const thingOrderOf = (tok) => { for (let j = thingOrders.length - 1; j >= 0; j--) if (thingOrders[j].includes(tok)) return thingOrders[j]; return [tok]; };
    const keyCache = new Map();
    const model = {
      info, find, merges, splits, members, splitOf, thingOrders, thingOrderOf,
      /** Whether `tok` survives a merge whose saved survivor is undetermined (CV-O2, Q-M7-3 option B). */
      undetermined: (tok) => pending.has(tok),
      /** Whether `tok` survives any merge (it has members other than itself). */
      merged: (tok) => merges.some((m) => find(m.survivor) === tok),
      /** The effective thing of an attribute about `baseTok`: a split block that moved it, else the merge survivor. */
      effOfAttr(key, baseTok) {
        const rep = find(baseTok);
        const sp = splits.find((x) => x.rep === rep && x.attributes.includes(key));
        return sp ? sp.token : rep;
      },
      /** Whether the save made now writes a thing for `eff` before its merges and splits (actThings: SDD R-S39 *Keys*). */
      written: (eff) => act.keyOf(eff) !== undefined,
      /** The key the SDD is expected to write for an effective thing (texts and the Relation chooser). */
      savedKey(eff) {
        const sp = splitOf(eff);
        if (sp) return splitKeys.get(sp.token);
        const i = info(eff);
        if (!i) return null;
        // 2026-12-14 (Q-M7-3, option B): a thing the save made now writes is given the key that save assigns it.
        if (!pending.has(eff)) { const k = act.keyOf(eff); if (k !== undefined) return k; }
        // J-M7-1 follow-up: the key the save writes (CV-O2: the merge note says which thing survives, and the Relation
        // chooser is offered on an attribute about a thing other than its owning type's referent): a reply thing is
        // keyed by its type's key only while it is a referent of the act.
        if (i.actReferentOf !== null) return i.actReferentOf;
        if (i.known) return i.key;
        if (!keyCache.has(i.reportId)) keyCache.set(i.reportId, predictedKeys(i.reportId));
        return keyCache.get(i.reportId).get(i.id) ?? i.candidate;
      },
      /** Class, label and evidence the SDD is to hold for an effective thing; `tokens` are those a confirmation may name. */
      expected(eff) {
        const sp = splitOf(eff);
        if (sp) {
          const o = info(sp.rep);
          return { class: o.class, label: o.label, evidence: [...sp.attributes].sort(cmp), tokens: members(sp.rep) };
        }
        const S = info(eff);
        const ev = new Set();
        for (const t of members(eff)) for (const e of info(t).evidence) ev.add(e);
        for (const x of splits) if (x.rep === eff) for (const a of x.attributes) ev.delete(a);
        return { class: S.class, label: S.label, evidence: [...ev].sort(cmp), tokens: members(eff) };
      },
      /** The Confirm assessed act that covers an effective thing (the latest on any of its tokens), with its token. */
      confirmation(eff) {
        let best = null;
        const held = confirmationsHeld();
        for (const t of model.expected(eff).tokens) {
          const c = held.get(t);
          if (c && (!best || cmp(c.at, best.at) >= 0)) best = { ...c, token: t };
        }
        return best;
      },
      /** A carried attribute that a merge or split reopens (C-S6 does not re-point a carried mapping). */
      reopensCarried(key, record) {
        if (splits.some((x) => x.attributes.includes(key))) return true;
        if (!namesThing(record.about)) return false;
        const t = knownToken(record.about);
        return merged.has(t) && find(t) !== t;
      },
    };
    // CV-O2 (Q-M7-3, option B; the judge's J-M8-3, 2026-12-15): a determined note names "exactly the key that a save made
    // now writes for the thing that survives", and an undetermined one "names no key that a save would write". A save
    // writes the survivor only while a mapping it holds names it after the merges and splits (SDD R-S39 *Construction*,
    // step 7: a thing no mapping names is not written). A carried attribute about the thing merged away is not re-pointed
    // and is written open (SDD R-S39 *Merge*), so a merge whose only namer is such an item leaves the survivor named by
    // nothing. The chain of such a survivor then reads the neutral text, as an undetermined chain does. Until this
    // revision the note named the survivor's key whenever both things resolved, although the save wrote no thing with it.
    // *(Clarified 2026-12-15, N-Q3: any determined survivor, or chain, that a save would not write to `things` reads the
    // neutral text.)* Step 7 exactly: a referent (a type's key) is written only while its type's mapping is written
    // (accepted in this session, or carried with no decision), whatever names it; any other thing while a mapping names it.
    const names = savedNames(model);
    const typeHeld = (k) => { const d = effectiveDecision(k); return d ? d.decision === 'accept' : carried().has(k); };
    const writes = (r) => {
      const k = act.keyOf(r);
      const e = k === undefined ? undefined : act.entries.get(k);
      return e && e.referent ? typeHeld(e.key) : names.has(r);
    };
    // J-M8-14 (2026-12-20): such a survivor is still **determined** (N-Q3: "Such a survivor is determined, and R-S39's
    // rules choose it as they choose any other"); only its note reads the neutral text. So the Relation chooser, which
    // follows the determined rule ("while the survivor is determined and is that type's referent in the save"), does
    // not count it as undetermined: `undetermined` is the set before this step. Until this revision a merge whose
    // determined survivor no accepted mapping named after the splits took away every chooser from the attributes about
    // the type's effective referent merged into it, as if undetermined, while the merge was shown on the determined
    // survivor's block. The key texts read (savedKey) are unchanged.
    const open = new Set(pending);
    model.undetermined = (tok) => open.has(tok);
    const unwritten = new Set(merges.filter((m) => m.determined && !writes(find(m.survivor))).map((m) => find(m.survivor)));
    for (const m of merges) if (m.determined && unwritten.has(find(m.survivor))) { m.determined = false; m.survivorKey = null; }
    for (const r of unwritten) pending.add(r);
    return model;
  }

  /**
   * The things a save made now names by an attribute mapping it writes, after the session's merges and splits, as
   * effective tokens: the thing each attribute accepted in this session is about (re-pointed by the merges and splits),
   * and the thing each carried attribute with no decision is about, unless a merge or split reopens it (SDD R-S39: a
   * carried mapping is not re-pointed). A referent is written by its type's mapping alone (thingModel).
   */
  function savedNames(model) {
    const out = new Set();
    const carry = carried();
    for (const slot of slots()) {
      if (slot.kind !== 'attribute') continue;
      const d = effectiveDecision(slot.key);
      if (d && d.decision === 'accept') {
        const mapping = mappingIn(d.reportId, slot.key);
        const base = mapping ? baseTokenOf({ key: slot.key, kind: slot.kind, reportId: d.reportId, mapping }) : undefined;
        if (typeof base !== 'string' || base === 'record') continue;
        out.add(model.effOfAttr(slot.key, base));
      } else if (!d && carry.has(slot.key)) {
        const rec = carry.get(slot.key);
        if (namesThing(rec.about) && !model.reopensCarried(slot.key, rec)) out.add(model.find(knownToken(rec.about)));
      }
    }
    return out;
  }

  /** Base thing token an item's shown mapping names: a type's referent, an attribute's `about` (or 'record' / null). */
  function baseTokenOf(it) {
    const a = validatedAnswer(it.reportId);
    if (!a || !it.mapping) return undefined;
    const ids = new Set(a.things.map((t) => t.id));
    const tok = (v) => (ids.has(v) ? replyToken(it.reportId, v) : knownToken(v));
    if (it.kind === 'type') return tok(it.mapping.referent);
    if (it.kind === 'attribute') return namesThing(it.mapping.about) ? tok(it.mapping.about) : it.mapping.about;
    return undefined;
  }

  const relationCache = new Map();
  /** SDD R-S42's three groups of candidates for a domain-side class `d` and a range-side class `r`, each by CURIE. */
  function relationGroups(d, r) {
    const k = `${d}\u0000${r}`;
    if (relationCache.has(k)) return relationCache.get(k);
    const a = [], b = [], c = [];
    for (const t of terms.catalogue().props) {
      if (t.curie === NO_RELATION) continue;
      const named = (t.domain && t.domain.length) || (t.range && t.range.length);
      if (!named) { c.push(t.curie); continue; }
      const j = terms.judgeRelation(t, d, r);
      if (j.status === 'pass') a.push(t.curie);
      else if (j.status === 'agent') b.push(t.curie);
    }
    const out = { a, b, c, all: new Set([...a, ...b, ...c]) };
    relationCache.set(k, out);
    return out;
  }

  /**
   * The review under each validated reply (CV-O2, v1.0): `groups`, one per reply that items are shown on, each with its
   * things (reply order, then the known things it names), the items about each, `About the record`, `Not said` and the
   * reference and containment items; `loose`, the items no validated reply shows (carried items).
   */
  function review(o = outcomeView()) {
    const model = thingModel();
    const its = items(model);
    const byKey = new Map(its.map((it) => [it.key, it]));
    const byReport = new Map();
    const loose = [];
    for (const it of its) {
      if (it.reportId === null || !it.mapping || !validatedAnswer(it.reportId)) { loose.push(it); continue; }
      if (!byReport.has(it.reportId)) byReport.set(it.reportId, []);
      byReport.get(it.reportId).push(it);
    }
    const tk = typeKeys();
    const thingRows = o ? o.thingRows : new Map();
    const mergeRows = o && o.mergeRows ? o.mergeRows : new Map();
    const relations = relationsHeld();
    const relationsCleared = relationsClearedHeld();
    /** The known things (previous SDD keys) a validated reply names, in mapping order. */
    const knownNamedBy = (R) => {
      const a = validatedAnswer(R);
      const ids = new Set(a.things.map((t) => t.id));
      const out = [];
      for (const m of a.mappings) {
        if (!m) continue;
        const v = tk.has(m.key) ? m.referent : namesThing(m.about) ? m.about : null;
        if (typeof v === 'string' && !ids.has(v) && !out.includes(v)) out.push(v);
      }
      return out;
    };
    // CV-O2 (2026-12-14, the registrar's review of c9204a6, Q-M7-1, option A, widened to splits and confirmations): a
    // merge, a split or a Confirm assessed is **made in** the section of the block whose control was pressed (its
    // `section`). That section is shown while the act stands, whether the act names that reply's own things or known
    // things by key; when no item is shown with it, it reads the kept-for-acts text and holds the blocks the acts made in
    // it name (kept: R -> their block tokens): a merge's survivor, a split's `Split from` block, a confirmed thing. Until
    // this revision a section was kept only for an act that named one of its own reply's things, and a known thing's act
    // moved to the latest reply that named it (the judge's V-O session 60).
    const valid = (R) => Number.isInteger(R) && sameReply(R) === R && validatedAnswer(R) !== null;
    const kept = new Map();
    const forced = new Map(); // R -> the blocks a section with items shows for the acts made in it
    const anchor = (R, tok) => {
      if (byReport.has(R) && !kept.has(R)) { if (!forced.has(R)) forced.set(R, new Set()); forced.get(R).add(tok); return; }
      if (!byReport.has(R)) { byReport.set(R, []); kept.set(R, new Set()); }
      kept.get(R).add(tok);
    };
    // CV-O2 (clarified 2026-12-15 on the judge's M-Q1, J-M8-2, and on the builder's variant, N-Q2): a section shows no
    // block marked as another reply's thing. In section R a thing is shown by the thing its merges lead to, as far as the
    // merge that puts it into another reply's thing (`localRoot`): a known thing that a merge made in a later section
    // took into that reply's thing is shown by its key, one block holding R's items about it and about the things merged
    // into it, and it is the authoritative block of the merges made in R that it survives (their notes, the chain's text,
    // and their Clear decision). A merge or a Confirm assessed made in R keeps R by that thing, never by the other reply's
    // survivor. Until this revision R was given the survivor's block, marked with the other reply's id and R's report:
    // for a confirmation (J-M8-2, fixed the same day) and for a merge (N-Q2).
    const takenBy = (tok) => model.merges.find((m) => m.away === tok) ?? null;
    const otherReply = (tok, R) => { const t = parseToken(tok); return Boolean(t && !t.known && sameReply(t.reportId) !== R); };
    const localRoot = (R, tok) => {
      let t = tok;
      for (let m = takenBy(t); m && !otherReply(m.survivor, R); m = takenBy(t)) t = m.survivor;
      return t;
    };
    for (const m of model.merges) if (valid(m.section)) anchor(m.section, localRoot(m.section, m.survivor));
    for (const sp of model.splits) if (valid(sp.section)) anchor(sp.section, sp.token);
    for (const [tok, c] of confirmationsHeld()) if (model.info(tok) && valid(c.section)) anchor(c.section, localRoot(c.section, tok));
    // v1.0 (J-M4-2; RV-O2, V-O1): an act a work file of an earlier page recorded with no section keeps the rule of that
    // page: while it is held on a thing of a validated reply that no item is now shown under, that reply's things are
    // still shown; a known thing holding such an act is shown under the latest reply that names it.
    {
      const shown = new Set();
      for (const R of byReport.keys()) {
        if (kept.has(R)) continue;
        for (const t of validatedAnswer(R).things) shown.add(replyToken(R, t.id));
        for (const k of knownNamedBy(R)) shown.add(knownToken(k));
      }
      const legacy = [...[...confirmationsHeld()].filter(([, c]) => !valid(c.section)).map(([t]) => t),
        ...model.merges.filter((m) => !valid(m.section)).flatMap((m) => [m.a, m.b]), ...model.splits.filter((x) => !valid(x.section)).map((x) => x.thing)];
      for (const tok of new Set(legacy)) {
        if (shown.has(tok) || !model.info(tok)) continue;
        const t = parseToken(tok);
        let R = null;
        if (!t.known) R = t.reportId;
        else for (let i = s.reports.length - 1; i >= 0 && R === null; i--) if (sameReply(i) === i && validatedAnswer(i) && knownNamedBy(i).includes(t.key)) R = i;
        if (R === null) continue;
        if (!byReport.has(R)) { byReport.set(R, []); kept.set(R, new Set()); }
        if (kept.has(R)) {
          const k = kept.get(R);
          for (const sp of model.splits) if (sp.thing === tok && !valid(sp.section)) k.add(sp.token);
          if (confirmationsHeld().has(tok) || model.merges.some((m) => m.a === tok || m.b === tok)) k.add(model.find(tok));
          continue;
        }
        for (const x of validatedAnswer(R).things) shown.add(replyToken(R, x.id));
        for (const k of knownNamedBy(R)) shown.add(knownToken(k));
      }
    }
    // CV-O2 (2026-12-14, the registrar's ruling on J-M6-6, option C): the survivor's block in the section where a merge
    // was made is its authoritative block, the only one with the merge note, its Clear decision and any confirmation. A
    // later reply that names a known thing merged away shows it by its key, with that reply's items about it, `{thing} is
    // merged into {id} of Reply {h} …` and Go to the merge, and no act or confirmation of its own; a known survivor shown
    // in another reply says `{id} of Reply {h} is merged into {thing} …`.
    const rawOrder = (R) => (kept.has(R) ? [...kept.get(R)]
      : [...validatedAnswer(R).things.map((t) => model.find(replyToken(R, t.id))), ...knownNamedBy(R).map((k) => model.find(knownToken(k))),
        ...(forced.get(R) || [])]);
    const auth = new Map(); // merge -> the report id of its section, or null when no section shows its survivor
    for (const m of model.merges) {
      const root = model.find(m.survivor);
      let R = valid(m.section) && byReport.has(m.section) ? m.section : null;
      if (R === null) for (const X of [...byReport.keys()].sort((x, y) => y - x)) if (rawOrder(X).includes(root)) { R = X; break; }
      auth.set(m, R);
    }
    const h8 = (R) => s.reports[R].sha256.slice(0, 8);
    // CV-O2 (2026-12-20, the registrar's decision round, P-Q1): the first split, in the order made, that depends on each
    // merge, with the fields it moved that the merge brought, and the section of its authoritative block.
    const blockedBy = new Map();
    for (const m of model.merges) {
      const dep = dependentSplit(model, m);
      blockedBy.set(m, dep === null ? null : { fields: dep.keys.map(fieldOf), token: dep.split.token, report: valid(dep.split.section) ? s.reports[dep.split.section].sha256 : null });
    }
    /**
     * CV-O2 (2026-12-19, UAT-3): a thing as the page names it to a person: its label and class (the reply's, or the
     * previous SDD's for a known thing), whether it is known, and its id or key and reply for the details. Read only.
     */
    const thingFace = (tok) => {
      const i = model.info(tok);
      if (!i) return { token: tok, name: parseToken(tok)?.key ?? tok, label: null, class: null, classLabel: null, known: false, evidence: [], rationale: null, reportSha: null };
      return { token: tok, name: i.name, label: i.label, class: i.class, classLabel: terms.label(i.class), known: i.known, evidence: i.evidenceOrder, rationale: i.rationale,
        reportSha: i.known ? null : i.reportSha };
    };
    const groups = [];
    for (const R of [...byReport.keys()].sort((x, y) => x - y)) {
      const a = validatedAnswer(R);
      const knownNamed = knownNamedBy(R);
      // The survivors this section shows a block for: its own things' and those of the known things it names, but for a
      // known thing merged away by a merge made in another section.
      const survivorsHere = new Set([...a.things.map((t) => localRoot(R, replyToken(R, t.id))), ...(forced.get(R) || []),
        ...knownNamedBy(R).filter((k) => { const m = takenBy(knownToken(k)); return !m || auth.get(m) === null || auth.get(m) === R; }).map((k) => localRoot(R, knownToken(k)))]);
      /**
       * The block a known thing this reply names is shown in: its survivor's; but its own, when a merge made in another
       * section took it away and this section shows no block for the survivor (CV-O2, 2026-12-14, Q-M7-1: the removal
       * clause governs every section that shows a block for the survivor).
       */
      const placeKnown = (tok) => {
        const m = takenBy(tok);
        const L = localRoot(R, tok);
        return m && auth.get(m) !== null && auth.get(m) !== R && !survivorsHere.has(L) ? tok : L;
      };
      const place = (tok) => (parseToken(tok)?.known ? placeKnown(tok) : localRoot(R, tok));
      const replyIds = [...new Set(a.things.map((t) => t.id))];
      const named = new Set();
      for (const m of a.mappings) {
        if (!m) continue;
        if (tk.has(m.key)) named.add(m.referent); else if (namesThing(m.about)) named.add(m.about);
      }
      const blocks = new Map(); // token -> block
      const order = [];
      const blockFor = (tok) => {
        if (blocks.has(tok)) return blocks.get(tok);
        const sp = model.splitOf(tok);
        const i = model.info(sp ? sp.rep : tok);
        const awayBy = !sp && model.find(tok) !== tok ? takenBy(tok) : null;
        // The merges whose survivor this section shows by this block (N-Q2: as far as a merge into another reply's thing).
        const notes = model.merges.filter((m) => localRoot(R, m.survivor) === tok);
        const here = (m) => auth.get(m) === null || auth.get(m) === R;
        // CV-O2 (2026-12-14, Q-M7-1, widened): a split made in another section is shown here only with the moved
        // attributes shown with this reply, in a block that says where the split is and offers no act.
        const elsewhere = sp && valid(sp.section) && sp.section !== R ? sp.section : null;
        const b = {
          token: tok, reportId: R, reportSha: s.reports[R].sha256, split: sp ? { from: model.info(sp.rep).name, thing: sp.thing, attributes: sp.attributes, rep: sp.rep } : null,
          known: !sp && Boolean(i && i.known), name: i ? i.name : parseToken(tok)?.key ?? tok,
          class: i ? i.class : null, classLabel: i ? terms.label(i.class) : null,
          label: i ? i.label : null, evidence: i ? i.evidenceOrder : [], rationale: i ? i.rationale : null,
          items: [], rows: thingRows.get(tok) || [],
          unsaved: Boolean(!sp && i && !i.known && i.reportId === R && !named.has(i.id)),
          // CV-O2 (2026-12-14, Q-M7-3, option B): the note names the key the save writes only while it is determined.
          mergeNotes: notes.filter(here).map((m) => ({
            a: model.info(m.a).name, b: model.info(m.b).name, determined: m.determined, survivor: m.determined ? model.savedKey(model.find(m.survivor)) : null,
            tokens: [m.a, m.b], rows: mergeRows.get(`${m.a} ${m.b}`) || [],
            // P-Q1 (2026-12-20): while a split depends on the merge, Undo merge is disabled, with this split's fields.
            blocked: blockedBy.get(m) ?? null,
            // CV-O2 (2026-12-19, UAT-3, The planned structure): the two things of the merge, as their replies (or the
            // previous SDD) give them, for the figure and the merge's details. Read only.
            things: [m.a, m.b].map(thingFace),
          })),
          // J-M8-5 (2026-12-16): each pointer carries the report of the section its text names (`report`), so that its Go to
          // focuses the authoritative note, block or confirmation there, not a copy another section shows.
          splitElsewhere: elsewhere !== null ? { thing: model.info(sp.rep).name, h: h8(elsewhere), report: s.reports[elsewhere].sha256, token: sp.token } : null,
          mergedFrom: notes.filter((m) => !here(m)).map((m) => ({ id: model.info(m.away).name, thing: i ? i.name : tok, h: h8(auth.get(m)), report: s.reports[auth.get(m)].sha256, tokens: [m.a, m.b] })),
          mergedInto: awayBy && !here(awayBy) ? { thing: i.name, id: model.info(model.find(tok)).name, h: h8(auth.get(awayBy)), report: s.reports[auth.get(awayBy)].sha256, tokens: [awayBy.a, awayBy.b] } : null,
        };
        // A block that only shows another section's merge or split offers no act and holds no confirmation or row of its own.
        b.passive = Boolean(b.mergedInto) || (b.mergedFrom.length > 0 && b.mergeNotes.length === 0) || Boolean(b.splitElsewhere);
        if (b.passive) b.rows = [];
        const exp = i && !b.passive ? model.expected(tok) : null;
        b.ice = Boolean(exp && terms.isIce(exp.class));
        b.confirmation = exp ? model.confirmation(tok) : null;
        b.confirmToken = sp ? sp.thing : tok;
        // CV-O2 (2026-12-14, Q-M7-1, widened): a Confirm assessed made in another section is held there; this block shows
        // no confirmation, no ICE note and no Confirm assessed, and says where it is, unless it is the authoritative block
        // of a merge, which holds any confirmation of either thing.
        // 2026-12-20 (the registrar's decision round, Q-M8-7, option A): a known survivor of merges made in two sections
        // (a block that holds one merge's note and points to another) is an ordinary block of its section; its
        // confirmation is shown only on its block in the section where Confirm assessed was made, and every other block of
        // it says where. A merge made in one section keeps the clause above (W-PRO8-Δ16).
        const twoSections = b.known && b.mergeNotes.length > 0 && b.mergedFrom.length > 0;
        b.confirmedElsewhere = null;
        if (b.confirmation && valid(b.confirmation.section) && b.confirmation.section !== R && (b.mergeNotes.length === 0 || twoSections)) {
          b.confirmedElsewhere = { thing: model.info(b.confirmation.token).name, h: h8(b.confirmation.section), report: s.reports[b.confirmation.section].sha256, token: b.confirmation.token };
          b.confirmation = null;
          b.ice = false;
        }
        blocks.set(tok, b);
        return b;
      };
      if (kept.has(R)) {
        for (const t of kept.get(R)) if (!model.splitOf(t)) order.push(t);
        for (const t of kept.get(R)) if (model.splitOf(t)) blockFor(t);
      } else {
        for (const id of replyIds) order.push(localRoot(R, replyToken(R, id)));
        for (const k of knownNamed) order.push(placeKnown(knownToken(k)));
        for (const t of forced.get(R) || []) if (!model.splitOf(t) && !order.includes(t)) order.push(t);
        // CV-O2 (2026-12-14, Q-M7-1, widened): a split's authoritative block stays in the section where it was made, even
        // when it holds no item; another section shows a block for it only with the moved attributes shown there (the
        // items place it), so no empty duplicate. J-M4-2: a split an earlier page recorded with no section is shown, as
        // then, with the thing it was split from.
        for (const sp of model.splits) if (valid(sp.section) ? sp.section === R : order.includes(sp.rep)) blockFor(sp.token);
      }
      const record = [], notSaid = [], others = [];
      // CV-O2: a relation chosen for an attribute that the reply shown now says is about the record or about nothing no
      // longer fits; the page says it was cleared rather than hiding it.
      // 2026-12-14 (W-PRO8-Δ23): a choice that a change of the review cleared (settleRelations) is said until the next
      // Relation act on the item.
      const clearedRelation = (it) => {
        const chosen = relations.get(it.key) ?? null;
        it.relation = chosen === null && !relationsCleared.has(it.key) ? null : { groups: null, chosen, effective: null, cleared: true, unchecked: false };
      };
      for (const it of byReport.get(R)) {
        const base = baseTokenOf(it);
        if (it.kind === 'type') {
          blockFor(place(base)).items.push(it);
        } else if (it.kind === 'attribute') {
          if (base === 'record') { clearedRelation(it); record.push(it); continue; }
          if (base === null || base === undefined) { clearedRelation(it); notSaid.push(it); continue; }
          const eff = model.effOfAttr(it.key, base);
          const owner = sourceOf(it.slot, s.inventory).source.owner;
          it.thing = eff;
          // CV-O2 (2026-12-19, UAT-3): the thing the proposal shown says it is about, before a merge re-points it (the
          // figure's order).
          // J-M8-16 (2026-12-20; CV-O2 Order, The proposal shown for an item): the proposal *currently shown* for the
          // item, as `shownProposal` gives it, not the reply of the section it is listed in: for a carried item not
          // reconsidered, its carried record, so a reply that also puts it elsewhere does not move it in the order.
          // Until this revision it was always the section's reply's `about` (`base`). Where it is shown is unchanged.
          it.aboutToken = shownAboutToken(it.key, base, model);
          // CV-O2 (2026-12-14, Q-M7-3, option B): an attribute about a merged thing whose saved survivor is undetermined
          // has the chooser unless the thing that shows the merge is its owning type's effective referent; otherwise the
          // chooser is offered when the key the save writes for its thing is not the owning type's key.
          const fits = !model.splitOf(eff) && model.undetermined(eff)
            ? model.find(effectiveReferent(owner) ?? '') !== eff
            : model.savedKey(eff) !== owner;
          if (fits && model.info(model.splitOf(eff) ? model.splitOf(eff).rep : eff)) {
            const d = currentReferentClass(owner);
            const g = relationGroups(d, model.expected(eff).class);
            const chosen = relations.get(it.key) ?? null;
            const effective = chosen !== null && g.all.has(chosen) ? chosen : null;
            const cleared = effective === null && (chosen !== null || relationsCleared.has(it.key));
            it.relation = { groups: g, chosen, effective, cleared, unchecked: effective !== null && g.c.includes(effective) };
          } else {
            clearedRelation(it);
          }
          // N-Q2: an item about a thing this section shows short of a merge into another reply's thing is held there.
          const local = place(base);
          blockFor(local === base && model.find(base) !== base ? base : local !== model.find(base) && !model.splitOf(eff) ? local : eff).items.push(it);
        } else {
          others.push(it);
        }
      }
      // Blocks in reply order, then known things; each split block after the block it was split from.
      const seq = [];
      for (const t of [...order, ...blocks.keys()]) {
        if (model.splitOf(t) || seq.includes(t)) continue;
        seq.push(t);
        for (const sp of model.splits) if (sp.rep === t && blocks.has(sp.token)) seq.push(sp.token);
      }
      for (const sp of model.splits) if (blocks.has(sp.token) && !seq.includes(sp.token)) seq.push(sp.token);
      const list = seq.map(blockFor);
      for (const b of list) {
        b.items.sort((x, y) => (x.kind === 'type' ? 0 : 1) - (y.kind === 'type' ? 0 : 1));
        const attrs = b.items.filter((x) => x.kind === 'attribute');
        b.splitCandidates = b.split ? [] : attrs.map((x) => x.key);
        b.canSplit = !b.split && attrs.length >= 2;
        // The choices are filled in once every section's blocks are known (below).
        b.mergeOptions = [];
        b.face = b.split ? null : thingFace(b.token);
        // CV-O2, Order (UAT3-B1 settled): the block's thing order, and each choice's (its group if Merge were pressed now).
        b.order = model.thingOrderOf(b.token).map(thingFace);
      }
      const rep = s.reports[R].report;
      groups.push({
        reportId: R, reportSha: s.reports[R].sha256, batch: rep.batch, round: rep.round, keptForActs: kept.has(R),
        thingsCount: a.things.length + knownNamed.length,
        blocks: list,
        record: { n: a.mappings.filter((m) => m && !tk.has(m.key) && m.about === 'record').length, items: record },
        notSaid: { n: a.mappings.filter((m) => m && !tk.has(m.key) && 'about' in m && m.about === null).length, items: notSaid },
        others,
      });
    }
    // CV-O2 **Merge with…, readable**: the choices are filled in once every section's blocks are known. (2026-12-20,
    // second settlement, S2, option A, widened them to the reply things of every shown section; retired below.)
    // 2026-12-21 (fourth settlement, V1, the orchestrator's decision: S2 reversed to B): the reply things are those of
    // the block's own section only; no thing of another reply section is a choice (merges across reply sections are a
    // version 3 limitation, §15). The known things are listed as before.
    {
      const knownThings = (s.previous ? s.previous.things : []).map((t) => knownToken(t.key)).filter((t) => model.find(t) === t);
      for (const g of groups) {
        const replyThings = [];
        for (const x of g.blocks) if (!x.split && !x.known && model.find(x.token) === x.token && !replyThings.includes(x.token)) replyThings.push(x.token);
        for (const b of g.blocks) {
          if (b.split) continue;
          const own = (t) => t === b.token || t === model.find(b.token);
          b.mergeOptions = [...replyThings, ...knownThings].filter((t) => !own(t))
            .map((t) => ({ token: t, name: parseToken(t)?.known ? parseToken(t).key : model.info(t).name, ...thingFace(t), order: model.thingOrderOf(t) }));
        }
      }
    }
    // J-M8-6 (2026-12-17; Q-M8-12 (ii), placement A2, kept): a merge's authoritative block holds any confirmation of either
    // thing, so a confirmation made in one section may be shown only on that block, in another. A pointer's `{h}` names a
    // section whose block shows the confirmation, and its Go to focuses it there (CV-O2 (iii)): the section where it was
    // made while that shows it; else the pointer's own section if that shows it, else the first that does. Until this
    // revision a pointer always named the section where the act was made, which then showed no confirmation.
    const showing = new Map(); // confirmation token -> the report ids whose sections show it
    for (const g of groups) for (const b of g.blocks) if (b.confirmation) showing.set(b.confirmation.token, [...(showing.get(b.confirmation.token) || []), g.reportId]);
    for (const g of groups) {
      for (const b of g.blocks) {
        const p = b.confirmedElsewhere;
        const at = p ? showing.get(p.token) || [] : [];
        if (!p || at.length === 0 || at.some((R) => s.reports[R].sha256 === p.report)) continue;
        const R = at.includes(g.reportId) ? g.reportId : at[0];
        b.confirmedElsewhere = { ...p, h: h8(R), report: s.reports[R].sha256 };
      }
    }
    placeThingRows(groups, thingRows, model, auth, valid);
    for (const it of [...loose, ...groups.flatMap((g) => [...g.blocks.flatMap((b) => b.items), ...g.record.items, ...g.notSaid.items, ...g.others])]) {
      it.notCarried = relationNotCarried(it);
    }
    // CV-O2 (2026-12-13, OO-5): the carried items no validated reply covers, in skeleton order, under their own heading.
    const carriedItems = loose.filter((it) => it.carriedRecord !== null);
    return { groups, loose: loose.filter((it) => it.carriedRecord === null), carried: carriedItems, model };
  }

  /**
   * CV-O2 (2026-12-20, the registrar's decision round, P-Q1): the first split, in the order made, that **depends on** the
   * merge M of the thing model: it stands, was made after M, and moved at least one attribute that M brought to the
   * thing it splits, an attribute whose proposal currently shown has as its `about` a thing that, were M undone, would not
   * be in one group with the thing the split splits (the groups of the merges held but M). {split, keys} (the moved keys
   * M brought, in skeleton order), or null. "Made after" is the order of the acts (`seq`); a split held with no `seq`
   * (none is) is judged by its time.
   */
  function dependentSplit(model, M) {
    const after = (sp) => (Number.isInteger(sp.seq) && Number.isInteger(M.seq) ? sp.seq > M.seq : cmp(sp.at ?? '', M.at ?? '') >= 0);
    const later = model.splits.filter(after);
    if (later.length === 0) return null;
    const parent = new Map();
    const f = (t) => { while (parent.has(t)) t = parent.get(t); return t; };
    for (const m of model.merges) if (m !== M) { const a = f(m.a), b = f(m.b); if (a !== b) parent.set(a, b); }
    const order = slots().map((x) => x.key);
    for (const sp of later) {
      const keys = sp.attributes.filter((k) => { const tok = shownAboutToken(k, null, model); return tok !== null && f(tok) !== f(sp.thing); });
      if (keys.length) return { split: sp, keys: keys.sort((x, y) => order.indexOf(x) - order.indexOf(y)) };
    }
    return null;
  }

  /** An attribute's source name and its owning type's name, {key, name, type} (CV-O2's field lists). */
  function fieldOf(key) {
    const slot = slots().find((x) => x.key === key);
    const src = slot ? sourceOf(slot, s.inventory).source : {};
    return { key, name: src.name ?? key, type: (s.inventory.objectTypes.find((t) => t.key === src.owner)?.name) ?? src.owner ?? '' };
  }

  /**
   * CV-O2 (2026-12-13, the registrar's review of eb3de95, point 4): a type's current referentClass, the domain side of
   * an attribute's relation. 2026-12-20 (the registrar's decision round, Q-M8-4, option A: one rule, the effective
   * referent's): that of the proposal currently shown for it (shownProposal): the reply it was accepted on in this
   * session; its carried record, for a carried type decided by it (not reconsidered, or reconsidered with no decision in
   * this session, a cleared decision included, and covered by no validated reply); else the latest validated reply that
   * covers it; else null (the domain is not judged, SDD R-S35, R-S42). Until this revision a carried type that was
   * reconsidered, had no decision and was covered by no validated reply gave null, although the save carries its record.
   */
  function currentReferentClass(typeKey) {
    const p = shownProposal(typeKey);
    if (!p) return null;
    if (p.carried) return p.carried.referentClass ?? null;
    return p.mapping ? p.mapping.referentClass ?? null : null;
  }

  /**
   * CV-O2 (v1.0, SDD R-S42): an attribute whose previous SDD's mapping had a relation, with no decision in this session:
   * {key, curie, label} for `Accepting {key} again saves no relation…`, else null. A carried item keeps its relation.
   */
  function relationNotCarried(it) {
    if (it.kind !== 'attribute' || !s.previous || !it.canDecide || effectiveDecision(it.key)) return null;
    const p = s.previous.mappings.find((m) => m.key === it.key);
    if (!p || typeof p.relation !== 'string') return null;
    return { key: it.key, curie: p.relation, label: terms.label(p.relation) };
  }

  /**
   * CV-O2, V-O1's one exception (2026-12-13; widened 2026-12-14, W-PRO8-Δ23): a chosen relation that a later reply, a
   * merge or a decision that changes a merge's survivor makes unavailable is cleared, with no act: removed from the
   * relations held, so that a chooser that comes back reads `No relation` (the cleared choice is not restored), and the
   * item says `The relation for {key} was cleared: it no longer fits.` until a Relation act on it. Run after every
   * session method that can change the review (never inside a review).
   */
  function settleRelations() {
    if (s.skeletonSha === null) return;
    const held = relationsHeld();
    if (held.size === 0) return;
    for (const g of review(null).groups) {
      for (const it of [...g.blocks.flatMap((b) => b.items), ...g.record.items, ...g.notSaid.items]) {
        if (!it.relation || it.relation.chosen === null || it.relation.effective !== null || !held.has(it.key)) continue;
        held.delete(it.key);
        relationsClearedHeld(true).add(it.key);
      }
    }
  }

  /** The relation each attribute is to be saved with (the chosen one while it still fits), by key. */
  function relationsForSave() {
    const out = new Map();
    for (const g of review(null).groups) {
      for (const b of g.blocks) for (const it of b.items) if (it.relation && it.relation.effective) out.set(it.key, it.relation.effective);
    }
    return out;
  }

  const isContract = () => Boolean(s.inventory && s.inventory.source && s.inventory.source.format === NSC_FORMAT);
  /** An input was opened but not admitted (source errors; for a contract, R-S25): it opens nothing. */
  const notAdmitted = () => Boolean(s.inventory && s.inventory.errors.length > 0);

  /**
   * RV-O1 summary (S-O5). Jira: object types, attributes, references (`referenced_object` attributes), flags. A
   * contract (v0.9): entities, attribute slots, reference slots (R-S26 kinds; a containment is counted by its
   * FL-CONTAINMENT flag, as for Jira), flags. None for an input that was not admitted (PR-O7(a)).
   */
  function summary() {
    const inv = s.inventory;
    if (!inv || notAdmitted()) return null;
    if (isContract()) {
      const count = (kind) => inv.attributes.filter((a) => a.kind === kind).length;
      return contractSummaryText(inv.objectTypes.length, count('attribute'), count('reference'), inv.flags.length);
    }
    const refs = inv.attributes.filter((a) => a.type === 'referenced_object').length;
    return summaryText(inv.objectTypes.length, inv.attributes.length - refs, refs, inv.flags.length);
  }

  /** RV-O1 readiness line for an admitted contract (from `source.readiness`), else null (PR-O7(b)). */
  function readiness() {
    if (!isContract() || notAdmitted()) return null;
    return s.inventory.source.readiness === 'ready' ? READY_TEXT : NOT_READY_TEXT;
  }

  /**
   * An admitted contract's findings (PR-O7(b)): {heading, rows}, one RV-O4 row per FL-NSC-FINDING flag in inventory
   * order; null for any other input. They never change a control or a decision (PR-O7(c)).
   */
  function contractFindings() {
    if (!isContract() || notAdmitted()) return null;
    const rows = s.inventory.flags.filter((f) => f.code === 'FL-NSC-FINDING').map(findingRow);
    return { heading: findingsHeading(rows.length), rows };
  }

  /** The inventory's flags other than a contract's findings (which are rows, above). */
  const otherFlags = () => (s.inventory ? s.inventory.flags.filter((f) => f.code !== 'FL-NSC-FINDING') : []);

  /**
   * RV-O1 previous-SDD line parts: {name, m, o, r}; `name` is `source.schemaName`, or for an SDD from a contract its
   * `source.contractId` (v0.9).
   */
  function previousLine() {
    const p = s.previous;
    if (!p) return null;
    const name = p.source.format === NSC_FORMAT ? p.source.contractId : p.source.schemaName;
    return { name: name ?? null, m: p.mappings.length, o: p.open.length, r: p.retired.length };
  }

  const push = (map, k, row) => { if (!map.has(k)) map.set(k, []); map.get(k).push(row); };
  /** A C-S6 refusal row that names a thing key (RV-O4; S-Q3, 2026-12-18). */
  const thingKeyed = (r) => Boolean(r && r.key !== null && r.key !== undefined && (r.code === 'E-ACC-UNCONFIRMED' || r.code === 'E-ACC-THING-ACT'));

  /**
   * RV-O4 (S-Q2, 2026-12-18; the judge's J-M8-8 and J-M8-9): a C-S6 row on a thing key is on exactly one block of that
   * thing. When an act that names the thing stands, on that act's authoritative block (CV-O2, *Where an act on a thing is
   * made*), the first in the order the save gives acts: merges in the order made, then splits, then confirmations; else on
   * the thing's block in the last section, in page order, that shows one. A pointer block (`Split from` elsewhere, a merge
   * pointer; `passive`) never holds it. Until this revision the row went on every block of the token it was placed under,
   * so a known thing shown in two sections had it twice (J-M8-8), and a thing shown by no block of that token, as a
   * rejected type's referent in a reply no section shows while a later reply's split names it, had it nowhere (J-M8-9).
   * The thing is the one the save keys `{key}`: the token the row was placed under, the things merged with it, and every
   * thing whose saved key is `{key}`. Changes `groups`' block rows in place.
   *
   * J-M8-15 (2026-12-20; RV-O4, SDD R-S39 *Keys*, R-S40 *Named again*): "whose saved key is `{key}`" counts a reply's
   * thing only while the save writes it. `savedKey` gives a thing the save does not write the key its reply would
   * propose (its type's key, or `th:` + its first evidence key), for the page's texts. That key names no thing of the
   * save: a key R-S39 gives is held by one thing, and a known thing named again keeps its own. Until this revision such
   * a thing of a later reply, whose first evidence was a known thing's, took the row about the known thing (the last
   * section in page order wins), and Go to and the notice's target followed the row there. A known thing, a split and a
   * thing the save writes are matched by `savedKey`, as before.
   */
  function placeThingRows(groups, thingRows, model, auth, valid) {
    const keyOf = (t) => {
      const e = model.splitOf(t) ? t : model.find(t);
      const i = model.splitOf(e) ? null : model.info(e);
      return i && !i.known && !model.written(e) ? null : model.savedKey(e);
    };
    const blocks = groups.flatMap((g) => g.blocks.filter((b) => !b.passive).map((b) => ({ R: g.reportId, b })));
    for (const [tok, list] of thingRows) {
      const own = (list || []).filter(thingKeyed);
      if (own.length === 0) continue;
      const K = own[0].key;
      const root = model.splitOf(tok) ? tok : model.find(tok);
      const isThing = (t) => t === tok || (!model.splitOf(t) && model.find(t) === root) || keyOf(t) === K;
      const first = (R, pred) => (R !== null && R !== undefined ? blocks.find((x) => x.R === R && pred(x.b)) : null) ?? blocks.find((x) => pred(x.b)) ?? null;
      let at = null;
      for (const m of model.merges) {
        if (at) break;
        if (isThing(m.a) || isThing(m.b)) at = first(auth.get(m), (b) => b.mergeNotes.some((n) => n.tokens[0] === m.a && n.tokens[1] === m.b));
      }
      for (const sp of model.splits) {
        if (at) break;
        if (isThing(sp.thing) || isThing(sp.token)) at = first(valid(sp.section) ? sp.section : null, (b) => b.token === sp.token);
      }
      for (const [ct, c] of confirmationsHeld()) {
        if (at) break;
        if (isThing(ct)) at = first(valid(c.section) ? c.section : null, (b) => Boolean(b.confirmation) && b.confirmation.token === ct);
      }
      if (!at) at = [...blocks].reverse().find((x) => isThing(x.b.token)) ?? null;
      if (!at) continue;
      const mine = new Set(own);
      for (const x of blocks) if (x.b.rows.some((r) => mine.has(r))) x.b.rows = x.b.rows.filter((r) => !mine.has(r));
      at.b.rows = [...at.b.rows, ...own];
    }
  }

  /**
   * Where the rows of a refusal go (CV-O3, RV-O4): a refusal on save (C-S6, e.g. R-S35's E-ACC-RANGE; CV-O3 v0.10) on the
   * item it names; v1.0 (RV-O4): one about a thing (E-ACC-UNCONFIRMED, E-ACC-THING-ACT) on that thing's block; 2026-12-13
   * (CV-O3, RV-O4): a refusal with no key on the merge it fails on, or beside the previous-SDD line. `o` is
   * {rows, onItems, things, place}. 2026-12-18 (UAT-1): the save preview's rows are placed by the same rule.
   */
  function placeRefusal(o) {
    const itemRows = new Map();
    const thingRows = new Map();
    const mergeRows = new Map();
    const previousRows = [];
    const rows = [];
    const shown = o.onItems ? new Set(items().map((it) => it.key)) : new Set();
    const model = o.things ? thingModel() : null;
    const place = o.place || {};
    o.rows.forEach((r, i) => {
      const tok = o.things ? o.things[i] : null;
      if (tok) push(thingRows, model.splitOf(tok) ? tok : model.find(tok), r);
      else if (place.kind === 'merge') push(mergeRows, `${place.merge.a} ${place.merge.b}`, r);
      else if (place.kind === 'previous' && s.previous) previousRows.push(r);
      // S-Q3 (2026-12-18): a row on a thing key names no item, even when the key equals a mapping's key.
      else if (thingKeyed(r)) rows.push(r);
      else if (r.key !== null && shown.has(r.key)) push(itemRows, r.key, r);
      else rows.push(r);
    });
    return { rows, itemRows, thingRows, mergeRows, previousRows };
  }

  function outcomeView() {
    if (!s.outcome) return null;
    if (s.outcome.kind === 'refusal') return { status: null, ...placeRefusal(s.outcome), report: null };
    const r = reportOf(s.outcome.reportId);
    const rep = r.report;
    const itemRows = new Map();
    const thingRows = new Map();
    const rows = [...rep.errors];
    if (rep.status === 'validated') {
      // v1.0 (RV-O4): a warning whose key is a thing id of this reply is shown on that thing's block. The reply is named
      // by the first report with its bytes (sameReply).
      const R = sameReply(s.outcome.reportId);
      const ids = new Set(r.answer && Array.isArray(r.answer.things) ? r.answer.things.map((t) => t.id) : []);
      const model = ids.size ? thingModel() : null;
      const blocksShown = ids.size > 0 && review(null).groups.some((g) => g.reportId === R);
      for (const w of rep.warnings) {
        if (w.key !== null && ids.has(w.key) && blocksShown) {
          push(thingRows, model.find(replyToken(R, w.key)), w);
        } else if (w.key !== null && proposalReportFor(w.key) === R) {
          if (!itemRows.has(w.key)) itemRows.set(w.key, []);
          itemRows.get(w.key).push(w);
        } else rows.push(w);
      }
    } else rows.push(...rep.warnings);
    return {
      status: rep.status === 'validated' ? VALIDATED_TEXT : rejectedText(rep.errors.length),
      rows, itemRows, thingRows, report: rep, reportId: s.outcome.reportId,
      canRepair: rep.status === 'rejected',
    };
  }

  function batches() {
    const set = s.promptSets.length ? s.promptSets[s.promptSets.length - 1] : null;
    const list = [];
    if (set && set.skeletonSha === s.skeletonSha) for (const id of set.promptIds) list.push(s.prompts[id]);
    for (const id of s.repairIds) if (s.prompts[id].skeletonSha === s.skeletonSha) list.push(s.prompts[id]);
    return { prompts: list, warnings: set && set.skeletonSha === s.skeletonSha ? set.warnings : [] };
  }

  // ---------- CV-O1: relay ----------

  function addPrompt(p) {
    p.id = s.prompts.length;
    s.prompts.push(p);
    s.recency.push(p.id);
    return p;
  }

  /**
   * Build prompt(s) for the open keys. `budgetText` empty = the default (R-S12). v1.0: `linesText` is Lines per batch
   * (R-S12's `--max-lines`), empty = 120; any other text that is not a positive integer is refused by C-S3 (E-USAGE).
   * With a previous SDD open the prompts list its things and name it (`previous:`, R-S41).
   */
  function buildPromptSet(budgetText = '', linesText = '') {
    if (!s.skeleton) return { message: 'Open a schema first.' };
    let budget = DEFAULT_BUDGET;
    const bt = String(budgetText).trim();
    if (bt !== '') {
      if (!/^[1-9][0-9]*$/.test(bt)) return { message: 'The budget must be a whole number of bytes, greater than 0.' };
      budget = Number(bt);
    }
    const lt = String(linesText ?? '').trim();
    const maxLines = lt === '' ? DEFAULT_MAX_LINES : /^[0-9]+$/.test(lt) ? Number(lt) : Number.NaN;
    const open = openKeys();
    if (open.length === 0) return { message: 'No open slots: there is nothing to put in a prompt.' };
    const keys = open.length === slots().length ? null : open;
    let result;
    try {
      result = buildPrompts({ skeletonBytes: s.skeletonBytes, inventoryBytes: s.inventoryBytes, keys, budget, maxLines, previousBytes: s.previousBytes, template, terms });
    } catch (e) {
      // v1.0 (CV-O3): a refused build builds nothing, and no batch is shown until the next build.
      const row = refusalRow(e);
      // CV-O3 (2026-12-13, OO-8): a previous SDD of another source format or contract (SDD R-S41) cannot be named by any
      // prompt; the page then offers Start without previous SDD.
      const otherSource = row.code === 'E-USAGE' && typeof row.message === 'string' && /^the previous SDD was made from another (source format|contract) /.test(row.message);
      s.promptSets.push({ id: s.promptSets.length, promptIds: [], warnings: [], skeletonSha: s.skeletonSha, promptSet: null, keys: open, refused: true, otherSource });
      s.repairIds = [];
      return refuse([row]);
    }
    const setId = s.promptSets.length;
    const n = result.prompts.length;
    const ids = result.prompts.map((p, i) => addPrompt({
      kind: 'prompt', setId, batch: p.batch, index: i + 1, count: n, round: 1,
      text: p.text, bytes: p.bytes, sha256: p.sha256, skeletonSha: s.skeletonSha,
    }).id);
    s.promptSets.push({ id: setId, promptIds: ids, warnings: result.promptSet.warnings, skeletonSha: s.skeletonSha, promptSet: result.promptSet, keys: open });
    s.repairIds = [];
    return { prompts: ids.map((id) => s.prompts[id]) };
  }

  /** Copying a prompt makes it the one the next paste answers (unless the paste names another batch). */
  function activate(promptId) {
    const i = s.recency.lastIndexOf(promptId);
    if (i >= 0) s.recency.splice(i, 1);
    s.recency.push(promptId);
    return s.prompts[promptId];
  }

  /**
   * CV-O1 (2026-12-14, the registrar's ruling on Q-D2, option A): a paste is checked against the **current prompt** of
   * its batch: of the prompts made since the latest Build prompt (that set and the repair prompts built since for its
   * batches), the latest for that batch (copying one makes it the latest). A prompt a later Build prompt replaced, and a
   * repair prompt built from one, is never used. A paste whose batch no current prompt has (or that names none) is
   * checked against the current prompt of batch 1, which gives C-S4's E-CHK-BATCH row. Until now every prompt of the
   * skeleton was a candidate, so a paste was checked against a replaced prompt with its batch label (the judge's Q-D2).
   */
  function targetPrompt(answer) {
    const currentIds = new Set(batches().prompts.map((p) => p.id));
    const live = s.recency.filter((id) => currentIds.has(id));
    if (live.length === 0) return null;
    const batch = answer && typeof answer.batch === 'string' ? answer.batch : null;
    const latestWhere = (test) => { for (let i = live.length - 1; i >= 0; i--) if (test(s.prompts[live[i]])) return s.prompts[live[i]]; return null; };
    return (batch !== null ? latestWhere((p) => p.batch === batch) : null) ?? latestWhere((p) => p.index === 1) ?? s.prompts[live[live.length - 1]];
  }

  /** Check a pasted reply (C-S4). Appends the paste and its report; changes no decision (PR-O3, RV-O2). */
  function checkPaste(text) {
    if (!s.skeleton) return { message: 'Open a schema first.' };
    const pasteBytes = utf8(String(text));
    const answer = extractAnswer(fromUtf8(pasteBytes));
    const prompt = targetPrompt(answer);
    if (!prompt) return { message: 'Build a prompt first.' };
    let report;
    try {
      report = checkProposal({ skeletonBytes: s.skeletonBytes, promptBytes: prompt.bytes, pasteBytes, proposalSchema, terms });
    } catch (e) {
      return refuse([refusalRow(e)]);
    }
    const pasteIdx = s.pastes.length;
    s.pastes.push(pasteBytes);
    const id = s.reports.length;
    const reportBytes = canonicalBytes(report);
    s.reports.push({ id, report, reportBytes, sha256: sha256Hex(reportBytes), pasteIdx, promptId: prompt.id, answer: report.status === 'validated' ? answer : null });
    s.outcome = { kind: 'check', reportId: id };
    return { report, reportId: id };
  }

  /** Build the repair prompt (C-S5) for the rejected report on screen. */
  function buildRepair() {
    const o = s.outcome;
    if (!o || o.kind !== 'check') return { message: 'There is no rejected reply to repair.' };
    const r = reportOf(o.reportId);
    if (r.report.status !== 'rejected') return { message: 'There is no rejected reply to repair.' };
    const prompt = s.prompts[r.promptId];
    let out;
    try {
      out = buildRepairPrompt({ skeletonBytes: s.skeletonBytes, inventoryBytes: s.inventoryBytes, reportBytes: r.reportBytes, promptBytes: prompt.bytes, template, terms });
    } catch (e) {
      return refuse([refusalRow(e)]);
    }
    const p = addPrompt({
      kind: 'repair', setId: prompt.setId, batch: out.batch, index: prompt.index, count: prompt.count, round: out.round,
      text: out.text, bytes: out.bytes, sha256: sha256Hex(out.bytes), skeletonSha: s.skeletonSha,
    });
    s.repairIds.push(p.id);
    return { prompt: p };
  }

  // ---------- CV-O2: decide (the only writers of decisions, acceptorName, nullEquivalents) ----------

  /** V-O1 (2026-12-13): a Clear decision act names the act it clears, by its index in the acts. */
  function lastActIndex(test) {
    for (let i = s.acts.length - 1; i >= 0; i--) if (test(s.acts[i])) return i;
    return null;
  }

  function setName(name) {
    s.acceptorName = String(name);
  }

  /**
   * CV-O2 (2026-12-14, the registrar's ruling on Q-D3, option A): Accept, Reject, Accept all, Confirm assessed, Merge,
   * Split and Reject thing need a name; Reconsider, Keep as carried, Clear decision, a Relation choice and a
   * null-equivalents entry do not. A replayed work file's acts are taken as they were made.
   */
  const nameReady = () => s.replaying || s.acceptorName.trim().length > 0;

  /** Per-item Accept / Reject. `at` is the time of this click (YYYY-MM-DDTHH:MM:SSZ). */
  function decide(key, decision, at) {
    if (decision !== 'accept' && decision !== 'reject') throw new TypeError('decision');
    if (!nameReady()) return { message: NAME_FIRST_TEXT };
    const reportId = proposalReportFor(key);
    if (reportId === null) return { message: 'This item has no validated mapping to decide on.' };
    const prev = effectiveDecision(key);
    // v0.10 (PR-O1(a)): a carried acceptance is decided again only after Reconsider.
    if (!prev && carried().has(key) && !reconsideredKeys().has(key) && reopenedOf(key) === null) return { message: 'This mapping is carried from the previous SDD. Reconsider it first.' };
    if (prev && prev.decision === decision && prev.by === s.acceptorName && prev.reportId === reportId) return { unchanged: true };
    heldForAct().set(key, { decision, by: s.acceptorName, at, reportId });
    keySet(s.cleared).delete(key);
    // V-O1 (2026-12-13): the act names the reply it was made on.
    s.acts.push({ act: 'decide', key, decision, report: s.reports[reportId].sha256, by: s.acceptorName, at });
    return { ok: true };
  }

  /**
   * CV-O2 (v0.10) Reconsider, on a carried item: its key counts as open for Build prompt until it is decided again; the
   * carried record is what will be saved unless it is. A type brings every carried reference and containment that
   * connects it (owner or target; contained type or container), not its attributes. The name may be empty.
   */
  function reconsider(key, at) {
    const carry = carried();
    if (!carry.has(key)) return { message: 'Only a mapping carried from the previous SDD can be reconsidered.' };
    const rec = reconsideredKeys();
    if (rec.has(key)) return { unchanged: true };
    const keys = [key];
    const slot = slots().find((x) => x.key === key);
    if (slot.kind === 'type') {
      for (const x of slots()) {
        if ((x.kind !== 'reference' && x.kind !== 'containment') || !carry.has(x.key) || rec.has(x.key)) continue;
        const src = sourceOf(x, s.inventory).source;
        const sides = x.kind === 'containment' ? [src.child, src.container] : [src.owner, src.target];
        if (sides.includes(key)) keys.push(x.key);
      }
    }
    const set = keySet(s.reconsidered, true);
    const clr = keySet(s.cleared);
    for (const k of keys) { set.add(k); clr.delete(k); }
    s.acts.push({ act: 'reconsider', key, keys, by: s.acceptorName, at });
    return { ok: true, keys };
  }

  /** CV-O2 (v0.10) Keep as carried: undoes Reconsider on an item with no decision in this session (that item only). */
  function keepCarried(key, at) {
    if (!reconsideredKeys().has(key)) return { message: 'This mapping is not being reconsidered.' };
    if (effectiveDecision(key)) return { message: 'Clear the decision on this item first.' };
    keySet(s.reconsidered).delete(key);
    keySet(s.cleared).delete(key);
    s.acts.push({ act: 'keepCarried', key, by: s.acceptorName, at });
    return { ok: true };
  }

  /**
   * CV-O2 (v0.10) Clear decision, on an item decided in this session: removes that decision. A carried item then reads
   * that its earlier acceptance is what will be saved; any other item is undecided again (Accept all N counts it).
   */
  function clearDecision(key, at) {
    const d = effectiveDecision(key);
    if (!d) return { message: 'This item has no decision in this session to clear.' };
    held().delete(key);
    if (carried().has(key)) keySet(s.cleared, true).add(key);
    s.acts.push({ act: 'clearDecision', key, decision: d.decision, clears: lastActIndex((a) => (a.act === 'decide' && a.key === key) || (a.act === 'acceptAll' && a.keys.includes(key))), by: s.acceptorName, at });
    return { ok: true };
  }

  /**
   * Items the bulk act would accept: validated and undecided. A carried mapping is decided: it keeps its original
   * acceptance record (PR-O1(a), SDD R-S17), so the bulk act neither counts it in N nor re-accepts it.
   */
  function bulkKeys() {
    return items().filter((it) => it.canDecide && !it.decision).map((it) => it.key);
  }

  /** Accept all N validated (after the person confirms). `n` must be the N the person was shown. */
  function acceptAll(n, at) {
    if (!nameReady()) return { message: NAME_FIRST_TEXT };
    const keys = bulkKeys();
    if (keys.length !== n) return { message: 'The list changed; nothing was done.' };
    const h = keys.length ? heldForAct() : null;
    for (const k of keys) h.set(k, { decision: 'accept', by: s.acceptorName, at, reportId: proposalReportFor(k) });
    if (keys.length) s.acts.push({ act: 'acceptAll', keys, reports: keys.map((k) => s.reports[h.get(k).reportId].sha256), by: s.acceptorName, at });
    return { ok: true, keys };
  }

  /**
   * CV-O2 null-equivalents entry. V-O1 (2026-12-13, "Acts as performed"; J-M6-1, J-M6-2; W-PRO1-Δ24, Δ25): each
   * committed entry (the view calls this on the field's change: Tab, a click elsewhere, Enter; never per keystroke) is
   * its own act, in order, with the name in Your name at the act (which may be empty, as for Reconsider; the entry is
   * not refused without a name) and the time of the commit; two entries in a row on one item are two acts. Until now
   * the log kept only the last of a run on one item and recorded neither name nor time.
   */
  function setNullEquivalents(key, text, at) {
    // CV-O2 (2026-12-14): a commit whose text equals the text at the last commit (or as shown) is no act.
    if (String(text) === (s.nullEquivalents.get(key) ?? '')) return { unchanged: true };
    s.nullEquivalents.set(key, String(text));
    s.acts.push({ act: 'setNullEquivalents', key, text: String(text), by: s.acceptorName, at });
    return { ok: true };
  }

  // ---------- CV-O2 (v1.0): acts on things ----------

  const NO_THING = { message: 'There is no such thing in this review.' };

  /**
   * Confirm assessed (SDD R-S38): on a thing classed as information content, the name in Your name and the time of the
   * click, saved as the thing's `confirmation` whoever accepts it and whenever. One per thing, the latest; a click that
   * repeats it by the same name changes nothing.
   */
  function confirmThing(token, at, section = null) {
    if (!nameReady()) return { message: NAME_FIRST_TEXT };
    const model = thingModel();
    if (!model.info(token)) return NO_THING;
    if (!terms.isIce(model.expected(model.find(token)).class)) return { message: 'Only a thing classed as information content is confirmed.' };
    const held = confirmationsHeld();
    const prev = held.get(token);
    if (prev && prev.by === s.acceptorName) return { unchanged: true };
    // CV-O2 (2026-12-14, Q-M7-1, widened): made in the section of the block whose Confirm assessed was pressed (the view
    // gives it); without one (a work file of an earlier page), that of the thing's first block.
    confirmationsHeld(true).set(token, { by: s.acceptorName, at, section: sectionOf(token, section) });
    s.acts.push({ act: 'confirm', thing: refOf(token), by: s.acceptorName, at });
    return { ok: true };
  }

  /** Clear decision on a Confirm assessed act. */
  function clearConfirmation(token, at) {
    const held = confirmationsHeld();
    if (!held.has(token)) return { message: 'This thing has no Confirm assessed act to clear.' };
    held.delete(token);
    const ref = refOf(token);
    s.acts.push({ act: 'clearConfirmation', thing: ref, clears: lastActIndex((a) => a.act === 'confirm' && JSON.stringify(a.thing) === JSON.stringify(ref)), by: s.acceptorName, at });
    return { ok: true };
  }

  /**
   * Merge with… (SDD R-S39): `a` the thing the dialog was opened on, `b` the one chosen. CV-O2 (2026-12-14, J-M6-6): a
   * merge is made in the section of the block whose Merge with… was pressed: `section` (the view gives it), else the
   * reply of `a`, else of `b`, when a reply thing (a work file of an earlier page gives none).
   */
  function mergeThings(a, b, at, section = null) {
    if (!nameReady()) return { message: NAME_FIRST_TEXT };
    const model = thingModel();
    if (!model.info(a) || !model.info(b)) return NO_THING;
    if (model.find(a) === model.find(b)) return { message: 'These things are already merged.' };
    const replyOf = (tok) => { const t = parseToken(tok); return t && !t.known ? sameReply(t.reportId) : null; };
    const where = Number.isInteger(section) && validatedAnswer(section) ? sameReply(section) : replyOf(a) ?? replyOf(b) ?? sectionOf(a, null);
    mergesHeld(true).push({ a, b, by: s.acceptorName, at, section: where, seq: s.acts.length });
    s.acts.push({ act: 'merge', things: [refOf(a), refOf(b)], by: s.acceptorName, at });
    return { ok: true };
  }

  /** Clear decision on a merge: undoes it. */
  function clearMerge(a, b, at) {
    const list = mergesHeld();
    const i = list.findIndex((m) => m.a === a && m.b === b);
    if (i < 0) return { message: 'There is no such merge to clear.' };
    list.splice(i, 1);
    const things = [refOf(a), refOf(b)];
    s.acts.push({ act: 'clearMerge', things, clears: lastActIndex((x) => x.act === 'merge' && JSON.stringify(x.things) === JSON.stringify(things)), by: s.acceptorName, at });
    return { ok: true };
  }

  /**
   * The section an act on a thing is made in (CV-O2, 2026-12-14, Q-M7-1, widened): `section` when it is a validated reply
   * of the current skeleton (the view gives the section of the block whose control was pressed); else, for an act of a
   * work file an earlier page wrote, the section of the thing's first block; else null.
   */
  function sectionOf(token, section) {
    if (Number.isInteger(section) && validatedAnswer(section)) return sameReply(section);
    const b = blockOf(token);
    return b ? b.reportId : null;
  }

  /**
   * The block a thing token heads in the review (its merge survivor's), or null: in the section of reply `section` when
   * given (J-M7-2: a known thing has a block in each section that names it), else the first.
   */
  function blockOf(token, section = null) {
    const { groups, model } = review(null);
    const t = model.splitOf(token) ? token : model.find(token);
    const R = Number.isInteger(section) && validatedAnswer(section) ? sameReply(section) : null;
    for (const g of groups) if (R === null || g.reportId === R) for (const b of g.blocks) if (b.token === t) return b;
    return null;
  }

  /**
   * Split… (SDD R-S39): some but not all of the attributes about the thing move to a thing of their own. CV-O2: the
   * dialog "lists those attributes as checkboxes; **Split** is enabled only when some but not all are checked" and "the
   * moved attributes are shown under a new block `Split from {id}`"; whether the split can be saved is C-S6's, at the
   * save (CV-O3, R-S39: a proper subset "of the attributes about the thing in the SDD being written"). J-M7-2: the
   * act is judged against the block whose Split… was pressed, `section` (the view gives it, as for Merge with…), so
   * against exactly the attributes its dialog listed. Until J-M7-2 it was judged against the thing's first block in
   * any section: for a known thing shown in two sections, a split made in the later one was refused here with a text
   * RV-O1 does not have. Without `section` (an act of an earlier page's work file) the first block, as then.
   */
  function splitThing(token, attributes, at, section = null) {
    if (!nameReady()) return { message: NAME_FIRST_TEXT };
    const b = blockOf(token, section);
    if (!b || b.split) return NO_THING;
    const moved = [...new Set(attributes)].sort(cmp);
    if (moved.length === 0 || moved.length >= b.splitCandidates.length || !moved.every((k) => b.splitCandidates.includes(k))) {
      return { message: 'Choose some but not all of the attributes about this thing.' };
    }
    // CV-O2 (2026-12-14, Q-M7-1, widened): the split is made in the section of the block it was judged against.
    splitsHeld(true).push({ thing: b.token, attributes: moved, by: s.acceptorName, at, section: b.reportId, seq: s.acts.length });
    s.acts.push({ act: 'split', thing: refOf(b.token), attributes: moved, by: s.acceptorName, at });
    return { ok: true };
  }

  /** Clear decision on a split: undoes it. */
  function clearSplit(token, attributes, at) {
    const list = splitsHeld();
    const want = JSON.stringify([...attributes].sort(cmp));
    const i = list.findIndex((x) => x.thing === token && JSON.stringify(x.attributes) === want);
    if (i < 0) return { message: 'There is no such split to clear.' };
    list.splice(i, 1);
    const ref = refOf(token);
    s.acts.push({ act: 'clearSplit', thing: ref, attributes: JSON.parse(want), clears: lastActIndex((x) => x.act === 'split' && JSON.stringify(x.thing) === JSON.stringify(ref) && JSON.stringify(x.attributes) === want), by: s.acceptorName, at });
    return { ok: true };
  }

  /** Relation (SDD R-S42): a candidate of the attribute's chooser, or '' / null for No relation. */
  function setRelation(key, curie, at) {
    const value = curie === '' || curie === null || curie === undefined ? null : String(curie);
    const { groups } = review(null);
    const it = groups.flatMap((g) => g.blocks.flatMap((b) => b.items)).find((x) => x.key === key);
    if (!it || !it.relation || !it.relation.groups) return { message: 'This item has no Relation chooser.' };
    if (value !== null && !it.relation.groups.all.has(value)) return { message: 'This relation is not among the candidates.' };
    const held = relationsHeld();
    if ((held.get(key) ?? null) === value) return { unchanged: true };
    if (value === null) held.delete(key); else relationsHeld(true).set(key, value);
    relationsClearedHeld().delete(key);
    s.acts.push({ act: 'relation', key, relation: value, by: s.acceptorName, at });
    return { ok: true };
  }

  /**
   * Reject thing (CV-O2, v1.0; scope revised 2026-12-13 on the registrar's review of eb3de95, point 4; 2026-12-14 on the
   * review of c9204a6: the effective referent and the scope across sections). On a thing T it
   * reaches (a) the type whose effective referent T is, (b) the attributes currently about T (after merges, about T or a thing
   * merged into it; after a split of T, not those moved), and each carried item the previous SDD holds about it (the
   * thing a reply's type takes again, or a known thing): one that a validated reply covers is reconsidered and
   * rejected; one that none covers is reconsidered, so that it counts as open for Build prompt; and (c) when T is a
   * type's referent, every reference and containment one of whose ends is that type, which is reconsidered, never
   * rejected: a carried one not yet reconsidered is reconsidered, one decided in this session has its decision cleared,
   * one with neither is left as it is. Its acts are those per-item acts, in the key order of their items.
   */
  function rejectThing(token, at) {
    if (!nameReady()) return { message: NAME_FIRST_TEXT };
    const model = thingModel();
    const t = model.splitOf(token) ? token : model.find(token);
    if (!model.splitOf(t) && !model.info(t)) return NO_THING;
    // CV-O2 (2026-12-14, the registrar's review of c9204a6, J-M7-3): the scope is computed from the current assignments
    // of every item of the review, whatever section shows it, never from the items of the block whose Reject thing was
    // pressed or of the first block that names T. A known thing is one thing in every section (its token is its key); a
    // reply's thing is named by its report and id. Until this revision the scope was the first block's items, so on a
    // known thing shown in two sections the attributes shown in the other were missed (the registrar's reproduction).
    // Q-M7-2 (option A, with the registrar's clarification): (a) and (c) only when T is the type's effective referent,
    // the referent of the proposal currently shown for it, never a thing another reply gave as its referent.
    const carry = carried();
    const tk = typeKeys();
    /** An attribute about the thing `base` is about T once the session's merges and splits are applied. */
    const onT = (base, key) => model.effOfAttr(key, base) === t;
    const keys = new Set();
    // (a) The types whose effective referent T is.
    for (const k of tk) { const r = effectiveReferent(k); if (r !== null && !model.splitOf(t) && model.find(r) === t) keys.add(k); }
    // CV-O2 (clarified 2026-12-14 on the judge's Task J question 2): an attribute that a split of T moved to its new
    // thing is outside T's scope, even when the previous SDD held it about T (or about the type whose effective
    // referent T is); Reject thing on the split's block reaches it instead. Until this revision the carried clause
    // below still took it, when its carried record was about T's type.
    const movedFromT = (key) => !model.splitOf(t) && model.splits.some((sp) => sp.rep === t && sp.attributes.includes(key));
    // CV-O2 (2026-12-20, the registrar's decision round, Q-M8-6, option C: **Reject thing follows what would be saved**):
    // (b) reaches exactly the attributes that a save made now would write about T or about a thing merged into T. An
    // attribute decided in this session counts by the reply it was decided on (so an acceptance that puts it about another
    // thing is kept); a carried attribute with no decision in this session (reconsidered or not, a cleared decision
    // included) counts by its carried record, whatever a covering reply proposes; a carried attribute that a merge or
    // split reopens is written to `open`, about no thing, and is not reached (the orchestrator's settlement 4); any other
    // item (a rejected one, or one neither decided nor carried) counts by the proposal currently shown, as before. Until
    // this revision the carried record's clause applied to every carried attribute, so Reject thing on T rejected an
    // acceptance made in this session about another thing (Q-M8-6's option A).
    const reopened = reopenedMap(model);
    for (const slot of slots()) {
      if (slot.kind !== 'attribute' || movedFromT(slot.key) || reopened.has(slot.key)) continue;
      const d = effectiveDecision(slot.key);
      const c = carry.get(slot.key);
      if (c && !d) {
        // A carried attribute about a known thing T (or merged into T), or about a type's referent (the known thing keyed
        // by the type's key) when T is that known thing or that type's effective referent, is about T.
        if (!namesThing(c.about)) continue;
        if (onT(knownToken(c.about), slot.key) || (tk.has(c.about) && keys.has(c.about) && !model.splitOf(t))) keys.add(slot.key);
        continue;
      }
      // The proposal currently shown: for an attribute accepted in this session, the reply it was accepted on.
      const p = shownProposal(slot.key, model);
      let base = null;
      if (p && p.carried) base = namesThing(p.carried.about) ? knownToken(p.carried.about) : null;
      else if (p && p.mapping && namesThing(p.mapping.about)) base = tokenIn(p.reportId, p.mapping.about);
      if (base !== null && onT(base, slot.key)) keys.add(slot.key);
    }
    // (c) The types whose referent T is, and the references and containments that connect them.
    const types = new Set(slots().filter((x) => x.kind === 'type' && keys.has(x.key)).map((x) => x.key));
    const connected = new Set();
    for (const x of slots()) {
      if ((x.kind !== 'reference' && x.kind !== 'containment') || keys.has(x.key)) continue;
      const src = sourceOf(x, s.inventory).source;
      const sides = x.kind === 'containment' ? [src.child, src.container] : [src.owner, src.target];
      if (sides.some((k) => types.has(k))) connected.add(x.key);
    }
    const done = [];
    for (const k of [...keys, ...connected].sort(cmp)) {
      if (connected.has(k)) {
        if (effectiveDecision(k)) clearDecision(k, at);
        else if (carry.has(k) && !reconsideredKeys().has(k)) reconsider(k, at);
        continue;
      }
      const covered = proposalReportFor(k) !== null;
      if (carry.has(k) && !effectiveDecision(k) && !reconsideredKeys().has(k)) reconsider(k, at);
      if (covered) {
        const r = decide(k, 'reject', at);
        if (r.ok || r.unchanged) done.push(k);
      }
    }
    return { ok: true, keys: done };
  }

  // ---------- CV-O3: save ----------

  /**
   * The SDD for the session's decisions and acts (C-S6, SDD version 4), in **one** act (CV-O3; SDD R-S43, revised
   * 2026-12-13 on the registrar's review of eb3de95, point 2): `--previous` the open previous SDD, the SDD the prompts
   * name (so it is also the known SDD, and no `--known` is given); `--checked` every validated reply that a held
   * decision or act names, once each, in the order checked; each decision with the `report` of the reply it was decided
   * on and the `by` and `at` of its act; each merge, split and Confirm assessed act with its own name and time; the
   * relations chosen and the null-equivalents. So decisions made on several replies at several times are saved as
   * made. C-S6's refusal is the save's, with its own code, key and message (SDD R-S18's order), placed as CV-O3 says
   * (`place`). The SDD written is then compared with what the session holds (notRecorded): a difference is a defect
   * check, which no valid combination of decisions reaches (V-O1 counts it as a failure).
   */
  function buildSdd() {
    if (!s.skeleton) return { message: 'Open a schema first.' };
    const model = thingModel();
    const relations = relationsForSave();
    const effective = [];
    for (const slot of slots()) { const d = effectiveDecision(slot.key); if (d) effective.push({ key: slot.key, ...d }); }

    const carry = carried();
    const final = finalMappings(model);
    const withdrawn = effective.filter((d) => d.decision === 'reject' && carry.has(d.key)).map((d) => d.key);

    // CV-O3 (2026-12-14, the registrar's ruling on Q-D3, option A): attribution is never invented. An act the save would
    // record that was made with no name is refused, never filled in with the saver's name or the save's time.
    const unnamed = unnamedAct(effective, model);
    if (unnamed !== null) return { message: unnamedRefusalText(unnamed.act, unnamed.target), unnamed };

    const act = saveAct(effective, model, relations);
    if (act === null) return { message: 'Check a reply that validates before saving.' };
    const r = applyAct(act);
    if (r.error) {
      const out = refusalOf(r.error, act, effective, model);
      // CV-O3 (2026-12-19, UAT-3): whether this refusal is A merge not ready to save. Read only; the refusal is unchanged.
      const notReady = mergeNotReady(out.rows[0], act, model);
      return notReady ? { ...out, notReady } : out;
    }
    const unrecorded = notRecorded(r.value, final, model, relations);
    if (unrecorded !== null) return notRecordedRefusal(unrecorded);
    return { bytes: canonicalBytes(r.value), value: r.value, withdrawn };
  }

  /**
   * What will be saved (CV-O3), key -> mapping: each key accepted in this session (its reply's mapping, with its kind) and
   * each carried key not decided in it (its carried record), unless a merge or split reopens it. buildSdd's own reading,
   * also read by the mapping card (2026-12-18, `Selected for saving`) and by D4.
   */
  function finalMappings(model = thingModel()) {
    const carry = carried();
    const final = new Map();
    for (const slot of slots()) {
      const d = effectiveDecision(slot.key);
      if (d && d.decision === 'accept') final.set(slot.key, { ...mappingIn(d.reportId, slot.key), kind: slot.kind });
      else if (!d && carry.has(slot.key) && !(slot.kind === 'attribute' && model.reopensCarried(slot.key, carry.get(slot.key)))) final.set(slot.key, carry.get(slot.key));
    }
    return final;
  }

  /**
   * CV-O3 (2026-12-18, UAT-1, D3 with the registrar's clarification 3): the save preview. It is buildSdd itself, the code
   * a press of Save runs, on the state as it is: an act held with no name, C-S6's one act with every refusal in SDD R-S18's
   * order (R-S35 included), and the not-recorded check. It writes nothing and changes nothing in the session: buildSdd
   * reads the session and returns its outcome (its only other input is the clock, for the SDD's own time, which the
   * preview drops with the bytes). The view never commits a Null-equivalents entry for it (only a save does, CV-O2), and a
   * save never uses a preview's result: it calls buildSdd again (app.mjs onSave). Returns null with no schema open; else
   * {saves: true}, or {saves: false, code, key, message, row, rows, things, place, unnamed, unrecorded, text}: the first
   * refusal, as the save would show it.
   */
  function preview() {
    if (!s.skeleton) return null;
    const r = buildSdd();
    if (r.bytes) return { saves: true };
    const row = r.rows ? r.rows[0] : null;
    return {
      saves: false, code: row ? row.code : null, key: row ? row.key : r.unrecorded ?? (r.unnamed && r.unnamed.place.kind === 'item' ? r.unnamed.place.key : null),
      message: row ? row.message ?? null : null, row, rows: r.rows ?? null, things: r.things ?? null, place: r.place ?? (r.unnamed ? r.unnamed.place : null),
      unnamed: r.unnamed ?? null, unrecorded: r.unrecorded ?? null, notRecorded: 'unrecorded' in r, text: r.message ?? null,
      notReady: r.notReady ?? null,
    };
  }

  /** Where the preview's row goes (CV-O3, *Where the outcome is shown*): as a refused save's row. Empty when none. */
  function previewPlacement(p = preview()) {
    if (!p || p.saves || !p.rows) return { rows: [], itemRows: new Map(), thingRows: new Map(), mergeRows: new Map(), previousRows: [] };
    return placeRefusal({ rows: p.rows, onItems: true, things: p.things, place: p.place });
  }

  /**
   * SDD R-S35's check of one reference or containment `key` alone, against the types of the SDD a save made now would
   * write (`final`), by C-S6's own function (relationRangeFailure): {key, relation, side, type, referentClass, what}, or
   * null when it passes, is exempt or is not in that SDD.
   */
  function rangeFailureOf(key, final) {
    const m = final.get(key);
    if (!m) return null;
    const mappings = new Map([...final].filter(([, x]) => x.kind === 'type'));
    mappings.set(key, m);
    const f = relationRangeFailure({ slots: slots(), inventory: s.inventory, mappings, terms });
    return f && f.key === key ? f : null;
  }

  /**
   * CV-O3 (2026-12-18, UAT-1, D4): for E-ACC-RANGE on the reference or containment `key`, its cause (the type R-S35's
   * message names, with its referentClass in the SDD a save would write) and the other references and containments of
   * that SDD blocked by the same cause: each judged alone by R-S8 with its Agent rule, as R-S35 applies it and by the
   * same code; listed when it fails and the type its message would name is the cause type. Key order (code units).
   * The page's own reading: it writes nothing and is never saved. {cause, related} or null.
   */
  function sameCause(key) {
    const kindOf = slotKind(key);
    if (kindOf !== 'reference' && kindOf !== 'containment') return null;
    const final = finalMappings();
    const cause = rangeFailureOf(key, final);
    if (!cause) return null;
    const related = [];
    for (const slot of slots()) {
      if ((slot.kind !== 'reference' && slot.kind !== 'containment') || slot.key === key) continue;
      const m = final.get(slot.key);
      if (!m || typeof m.relation !== 'string' || m.relation === NO_RELATION) continue;
      const src = sourceOf(slot, s.inventory).source;
      const [a, b] = slot.kind === 'containment' ? [src.child, src.container] : [src.owner, src.target];
      if (!final.has(a) || !final.has(b)) continue;
      const f = rangeFailureOf(slot.key, final);
      if (f && f.type === cause.type) related.push(slot.key);
    }
    related.sort(cmp);
    return { cause, related };
  }

  /**
   * What the mapping card (CV-O2, 2026-12-18; site/card.mjs) reads from the session, all derived: the review (`rv`), the
   * SDD a save made now would write (`final`), the relations it would save, the decisions held, the previous SDD's
   * mappings and things, the replies' things, the source names, and the save preview with its placement. Reading it
   * changes nothing.
   */
  function cardBasis(rv = review(), p = preview()) {
    const all = [...rv.loose, ...rv.carried, ...rv.groups.flatMap((g) => [...g.blocks.flatMap((b) => b.items), ...g.record.items, ...g.notSaid.items, ...g.others])];
    const relations = new Map();
    for (const g of rv.groups) for (const b of g.blocks) for (const it of b.items) if (it.relation && it.relation.effective) relations.set(it.key, it.relation.effective);
    const prevByKey = new Map(s.previous ? s.previous.mappings.map((m) => [m.key, m]) : []);
    const prevThings = new Map(s.previous ? [...s.previous.things, ...(s.previous.retiredThings || [])].map((t) => [t.key, t]) : []);
    return {
      rv, items: new Map(all.map((it) => [it.key, it])), final: finalMappings(rv.model), relations,
      previousOpen: Boolean(s.previous), prevByKey, prevThings,
      decision: (k) => effectiveDecision(k), slots: slots(), slotOf: new Map(slots().map((x) => [x.key, x])),
      source: (slot) => sourceOf(slot, s.inventory).source,
      typeName: (k) => (s.inventory && s.inventory.objectTypes.find((t) => t.key === k)?.name) ?? k,
      reply: (R) => ({ h: s.reports[R].sha256.slice(0, 8), sha: s.reports[R].sha256, batch: s.reports[R].report.batch, round: s.reports[R].report.round }),
      thingIn: (R, v) => {
        const a = R === null || R === undefined ? null : validatedAnswer(R);
        const t = a ? a.things.find((x) => x.id === v) : null;
        if (t) return { label: t.label, class: t.class };
        const k = prevThings.get(v);
        return k ? { label: k.label, class: k.class } : null;
      },
      preview: p, placement: previewPlacement(p),
      sameCause: (k) => sameCause(k),
      terms,
    };
  }

  /**
   * CV-O3 (2026-12-14): the first act the save would record with a name (Accept, Confirm assessed, Merge, Split) that
   * was made with none, in the order C-S6 reads the decisions (SDD R-S43: decisions, merges, splits, confirmations), as
   * {act, target, place}; or null. A Reject held with no name is saved (no SDD records who rejected).
   */
  function unnamedAct(effective, model) {
    const nameless = (x) => typeof x.by !== 'string' || x.by.length === 0;
    for (const d of effective) if (d.decision === 'accept' && nameless(d)) return { act: 'Accept', target: d.key, place: { kind: 'item', key: d.key } };
    for (const m of model.merges) {
      if (nameless(m)) return { act: 'Merge', target: `${model.info(m.a).name} and ${model.info(m.b).name}`, place: { kind: 'merge', merge: m } };
    }
    for (const sp of model.splits) if (nameless(sp)) return { act: 'Split', target: model.info(sp.rep).name, place: { kind: 'split', token: sp.token } };
    for (const [tok, c] of confirmationsHeld()) {
      if (model.info(tok) && nameless(c)) return { act: 'Confirm assessed', target: model.info(tok).name, place: { kind: 'thing', token: model.find(tok), key: model.info(tok).name } };
    }
    return null;
  }

  /**
   * SDD R-S43's one act for the save (see buildSdd): {reports (report ids, in the order checked), decisions (S-O3's
   * object)}; null when there is nothing to save on (no validated reply). CV-O3 (2026-12-14): every decision, merge,
   * split and confirmation carries the name and time it was made with (unnamedAct refuses one with none first), so
   * none takes the decisions' own `by`; that `by`, which C-S6 requires, is the latest act's name, never the saver's.
   */
  function saveAct(effective, model, relations) {
    const ids = new Set(effective.map((d) => d.reportId));
    const replyOf = (tok) => { const t = parseToken(tok); return t && !t.known && model.info(tok) ? sameReply(t.reportId) : null; };
    const note = (tok) => { const r = replyOf(tok); if (r !== null) ids.add(r); };
    for (const m of model.merges) { note(m.a); note(m.b); }
    for (const sp of model.splits) note(sp.thing);
    const conf = [];
    for (const [tok, c] of confirmationsHeld()) {
      if (!model.info(tok)) continue;
      note(tok);
      conf.push({ thing: refOf(tok), by: c.by, at: c.at });
    }
    if (ids.size === 0) {
      const v = latestValidated();
      if (v === null) return null;
      ids.add(v);
    }
    const attributed = (x) => (typeof x.by === 'string' && x.by.length > 0 ? { by: x.by, at: x.at } : {});
    // A split names the thing it was made on; a reference that names no thing of the act is replaced by one of its
    // merge's that does, if any (SDD R-S39 follows a merge to its survivor).
    const named = new Set(effective.filter((d) => d.decision === 'accept').map(tokenNamedBy).filter((t) => t !== null));
    const prevThings = new Set(s.previous ? s.previous.things.map((t) => t.key) : []);
    const names = (tok) => { const t = parseToken(tok); return t.known ? prevThings.has(t.key) : named.has(tok); };
    const splitRef = (sp) => refOf([sp.thing, sp.rep, ...model.members(sp.rep)].find(names) ?? sp.thing);
    const ne = {};
    const rel = {};
    for (const d of effective) {
      if (d.decision !== 'accept' || slotKind(d.key) !== 'attribute') continue;
      const values = parseNullEquivalents(s.nullEquivalents.get(d.key) ?? '');
      if (values.length) ne[d.key] = values;
      if (relations.has(d.key)) rel[d.key] = relations.get(d.key);
    }
    const namedActs = [...effective, ...model.merges, ...model.splits, ...conf].filter((x) => typeof x.by === 'string' && x.by.length > 0);
    const latest = namedActs.reduce((x, d) => (x === null || cmp(d.at, x.at) > 0 ? d : x), null);
    const by = latest ? latest.by : '-';
    return {
      reports: [...ids].sort((a, b) => a - b),
      decisions: {
        by,
        decisions: effective.map((d) => ({ key: d.key, decision: d.decision, report: s.reports[d.reportId].sha256, ...attributed(d) })),
        nullEquivalents: ne, relations: rel, confirmations: conf,
        merges: model.merges.map((m) => ({ pair: [refOf(m.a), refOf(m.b)], ...attributed(m) })).map((m) => (m.by ? m : m.pair)),
        splits: model.splits.map((sp) => ({ thing: splitRef(sp), attributes: sp.attributes, ...attributed(sp) })),
      },
    };
  }

  /** C-S6 on one act (saveAct's), at the time of the save. Returns {value} or {error}. */
  function applyAct(act, decisions = act.decisions) {
    try {
      const value = acceptMappings({
        skeletonBytes: s.skeletonBytes, inventoryBytes: s.inventoryBytes, decisionsBytes: utf8(JSON.stringify(decisions)),
        checked: act.reports.map((r) => ({ reportBytes: s.reports[r].reportBytes, pasteBytes: s.pastes[s.reports[r].pasteIdx] })),
        previousBytes: s.previousBytes || undefined, terms, at: actTime(new Date()),
      });
      return { value };
    } catch (e) {
      if (!(e instanceof DomainError) && !(e instanceof UsageError)) throw e;
      return { error: e };
    }
  }

  /**
   * CV-O3 and RV-O4 (2026-12-13): a C-S6 refusal of the save, as the row and where it goes (`place`): a refusal that
   * names a thing key (E-ACC-UNCONFIRMED, E-ACC-THING-ACT) on that thing's block; E-ACC-THING-ACT with no key on the
   * first failing act, merges in the order made, then splits; the binding (E-ACC-MISMATCH with no key, SDD R-S18) beside
   * the previous-SDD line; any other refusal with a key on its item; else nowhere.
   */
  function refusalOf(error, act, effective, model) {
    const row = refusalRow(error);
    const fresh = new Set(effective.filter((d) => d.decision === 'accept').map(tokenNamedBy).filter((t) => t !== null));
    if (row.code === 'E-ACC-UNCONFIRMED' || (row.code === 'E-ACC-THING-ACT' && row.key !== null)) {
      // RV-O4 (S-Q2, 2026-12-18; J-M8-9): E-ACC-THING-ACT on a key fails on a merge or split that names the thing; the
      // row is placed under that act (its survivor, or its split's token), whose authoritative block holds it. The thing
      // a decision names may be shown by no block (a rejected type's referent in a reply no section shows).
      const at = row.code === 'E-ACC-THING-ACT' ? firstFailingAct(act, row.key) : null;
      const tok = at && at.kind === 'split' ? (model.splits.find((x) => x.index === at.index) ?? model.splits[at.index]).token
        : at && at.kind === 'merge' ? model.find(model.merges[at.index].survivor) : thingTokenFor(row, effective, fresh, model);
      // S-Q3 (2026-12-18): it names the thing, never an item, even when its key equals a mapping's key.
      return { rows: [row], things: [tok], place: { kind: 'thing' } };
    }
    if (row.code === 'E-ACC-THING-ACT') {
      const at = firstFailingAct(act);
      if (at && at.kind === 'merge') return { rows: [row], things: [null], place: { kind: 'merge', merge: model.merges[at.index] } };
      if (at && at.kind === 'split') return { rows: [row], things: [model.splits[at.index].token], place: { kind: 'split', token: model.splits[at.index].token } };
      return { rows: [row], things: [null], place: { kind: null } };
    }
    if (row.code === 'E-ACC-MISMATCH' && row.key === null && row.rule === 'R-S18' && typeof row.value === 'string' && /^[0-9a-f]{64}$/.test(row.value) &&
        s.reports.some((r) => r.report.previousSddSha256 === row.value)) {
      return { rows: [row], things: [null], place: { kind: 'previous' } };
    }
    return { rows: [row], things: [null], place: { kind: row.key !== null ? 'item' : null } };
  }

  /**
   * CV-O3 (2026-12-19, UAT-3, **A merge not ready to save**): the page's reading of SDD R-S39 over the state, for the
   * save's refusal `row` of the act `act`. It holds exactly when (a) the refusal is E-ACC-THING-ACT and the first act
   * R-S39 refuses, in the save's order (merges as made, then splits), is a merge M; (b) at least one of M's references
   * is unresolved (it names no thing the save writes before its merges and splits); (c) neither names the referent of a
   * type rejected in this session (F3); and (d) each unresolved thing could be named by accepting an attribute item not
   * now accepted, whose proposal currently shown gives that thing as its `about`. Returns null, or {id, a, b, keyed,
   * fields: [{key, name, type}]}: the fields to review, those of the thing whose block shows M first, each thing's in
   * skeleton order. It records, writes and changes nothing; the refusal and its row are the save's, unchanged.
   */
  function mergeNotReady(row, act, model) {
    if (!row || row.code !== 'E-ACC-THING-ACT') return null;
    const d = act.decisions;
    // (a) The first act R-S39 refuses: each merge tried with the ones before it, with no split or confirmation.
    let i = -1;
    for (let j = 0; j < d.merges.length && i < 0; j++) {
      const r = applyAct(act, { ...d, merges: d.merges.slice(0, j + 1), splits: [], confirmations: [] });
      if (r.error && r.error.code === 'E-ACC-THING-ACT') i = j;
    }
    if (i < 0) return null;
    const M = model.merges[i];
    if (!M) return null;
    const at = actThings();
    const judged = [M.a, M.b].map((t) => ({ token: t, j: at.judge(t) }));
    if (judged.some((x) => x.j.fail === 'rejected')) return null; // (c)
    if (!judged.some((x) => x.j.fail === 'unresolved')) return null; // (b): R-S39's third key rule decides it
    // CV-O3 (UAT3-B1 settled, 2026-12-19): the fields to review in M's field order (M's thing order).
    const order = (model.thingOrders[i] || [M.b, M.a]).filter((t) => t === M.a || t === M.b);
    const same = (x, y) => {
      const p = parseToken(x), q = parseToken(y);
      if (!p || !q || p.known !== q.known) return false;
      return p.known ? p.key === q.key : sameReply(p.reportId) === sameReply(q.reportId) && p.id === q.id;
    };
    const fields = [];
    for (const tok of order) {
      if (judged.find((x) => x.token === tok).j.fail !== 'unresolved') continue;
      const mine = [];
      for (const slot of slots()) {
        if (slot.kind !== 'attribute') continue;
        const e = effectiveDecision(slot.key);
        if (e && e.decision === 'accept') continue;
        const p = shownProposal(slot.key);
        if (!p || p.carried || !Number.isInteger(p.reportId) || !p.mapping || !namesThing(p.mapping.about)) continue;
        if (!same(tokenIn(p.reportId, p.mapping.about), tok)) continue;
        const src = sourceOf(slot, s.inventory).source;
        mine.push({ key: slot.key, name: src.name ?? slot.key, type: (s.inventory.objectTypes.find((t) => t.key === src.owner)?.name) ?? src.owner });
      }
      if (mine.length === 0) return null; // (d)
      fields.push(...mine);
    }
    return { id: `${M.a} ${M.b}`, a: M.a, b: M.b, keyed: row.key !== null && row.key !== undefined, fields };
  }

  /**
   * The first act of a save that C-S6 refuses E-ACC-THING-ACT with no key: the merges in the order made, then the
   * splits, each tried with the ones before it ({kind, index}), or null.
   */
  function firstFailingAct(act, key = null) {
    const d = act.decisions;
    // 2026-12-18 (S-Q2, J-M8-9): with `key`, the first act C-S6 refuses with E-ACC-THING-ACT on that key.
    const thingActNull = (r) => r.error && r.error.code === 'E-ACC-THING-ACT' && (r.error.extra?.key ?? null) === key;
    for (let i = 0; i < d.merges.length; i++) {
      if (thingActNull(applyAct(act, { ...d, merges: d.merges.slice(0, i + 1), splits: [], confirmations: [] }))) return { kind: 'merge', index: i };
    }
    for (let i = 0; i < d.splits.length; i++) {
      if (thingActNull(applyAct(act, { ...d, splits: d.splits.slice(0, i + 1), confirmations: [] }))) return { kind: 'split', index: i };
    }
    return null;
  }

  /**
   * CV-O3's not-recorded text, on `key` (null when the difference is on no item): the SDD C-S6 wrote does not record
   * what the session holds. A check against a defect: no valid combination of decisions reaches it (V-O1).
   */
  function notRecordedRefusal(key) {
    return { message: NOT_RECORDED_TEXT.join(key ?? 'the things'), unrecorded: key };
  }

  /** The thing token a decision's mapping names (a type's referent, an attribute's `about`), or null. */
  function tokenNamedBy(d) {
    const p = mappingIn(d.reportId, d.key);
    if (!p) return null;
    const k = slotKind(d.key);
    const v = k === 'type' ? p.referent : k === 'attribute' && namesThing(p.about) ? p.about : null;
    if (v === null) return null;
    const a = validatedAnswer(d.reportId);
    return a && a.things.some((t) => t.id === v) ? replyToken(d.reportId, v) : knownToken(v);
  }

  function slotKind(key) {
    const x = slots().find((y) => y.key === key);
    return x ? x.kind : null;
  }

  /**
   * RV-O4 (v1.0): the thing a C-S6 refusal about a thing (E-ACC-UNCONFIRMED, E-ACC-THING-ACT) concerns, by the key SDD
   * R-S39 assigned it: a type's referent, a known thing, a key an earlier step gave, or a new thing of the failing step
   * whose candidate key it is.
   */
  function thingTokenFor(row, effective, fresh, model) {
    if ((row.code !== 'E-ACC-UNCONFIRMED' && row.code !== 'E-ACC-THING-ACT') || row.key === null) return null;
    const key = row.key;
    if (typeKeys().has(key)) {
      // A type's referent, or (SDD R-S39, F3) the referent of a type this act rejects.
      const d = effective.find((x) => x.key === key);
      const t = d ? tokenNamedBy(d) : null;
      if (t) return model.find(t);
    }
    for (const sp of model.splits) if (model.savedKey(sp.token) === key) return sp.token;
    for (const tok of fresh) { const e = model.find(tok); if (model.savedKey(e) === key) return e; }
    // J-M8-17 (2026-12-20; SDD R-S39 *Keys*): a known thing's key names the known thing. R-S39 never gives a new thing a
    // key a thing of the previous SDD holds (carried, or kept in retiredThings), so a split or new thing whose candidate
    // is that key is written `#n` and is not this thing. Until this revision the candidate fallbacks below came first,
    // and a split whose first moved attribute was a known thing's first evidence took the known thing's row.
    if (s.previous && s.previous.things.some((t) => t.key === key)) return model.find(knownToken(key));
    const base = key.replace(/#[0-9]+$/, '');
    for (const sp of model.splits) if ('th:' + sp.attributes[0] === base) return sp.token;
    for (const tok of fresh) {
      const i = model.info(tok);
      if (i && !i.known && i.candidate === base) return model.find(tok);
    }
    return null;
  }

  /**
   * CV-O3 (rc.3 review; v1.0): the first slot, in skeleton order, at which the SDD `value` does not record what the
   * session holds, or null. An accepted key must be saved with its reply's classes, role and rationale, the relation
   * chosen for it (else null), its own report, name and time; a carried key byte-identical; every other key open. v1.0:
   * the items the session shows about one thing name one thing of the SDD, and items about different things different
   * ones; each such thing has the class, label and evidence the session's merges and splits give it, and, if it is
   * information content, the Confirm assessed act on it as its `confirmation`.
   */
  function notRecorded(value, final, model, relations) {
    const saved = new Map(value.mappings.map((m) => [m.key, m]));
    const open = new Set(value.open);
    const FIELDS = ['recordClass', 'referentClass', 'iceClass', 'role', 'rationale'];
    for (const slot of slots()) {
      const key = slot.key;
      const m = saved.get(key);
      const d = effectiveDecision(key);
      if (d && d.decision === 'accept') {
        const r = s.reports[d.reportId].report;
        const p = mappingIn(d.reportId, key);
        if (!m || open.has(key) || m.acceptance.by !== d.by || m.acceptance.at !== d.at || m.provenance.proposalSha256 !== r.proposalSha256 ||
            m.provenance.batch !== r.batch || m.provenance.round !== r.round || FIELDS.some((f) => f in p && m[f] !== p[f])) return key;
        if (slot.kind === 'attribute' && m.relation !== (relations.get(key) ?? null)) return key;
        if ((slot.kind === 'reference' || slot.kind === 'containment') && m.relation !== p.relation) return key;
      } else if (final.has(key)) {
        if (!m || open.has(key) || JSON.stringify(m) !== JSON.stringify(final.get(key))) return key;
      } else if (m || !open.has(key)) {
        return key;
      }
    }
    // Things.
    const thingByKey = new Map(value.things.map((t) => [t.key, t]));
    const keyOfEff = new Map();
    const effOfKey = new Map();
    for (const slot of slots()) {
      const d = effectiveDecision(slot.key);
      if (!d || d.decision !== 'accept' || (slot.kind !== 'type' && slot.kind !== 'attribute')) continue;
      const it = { key: slot.key, kind: slot.kind, reportId: d.reportId, mapping: mappingIn(d.reportId, slot.key) };
      const base = baseTokenOf(it);
      const m = saved.get(slot.key);
      if (slot.kind === 'attribute' && !namesThing(it.mapping.about)) {
        if (m.about !== it.mapping.about) return slot.key;
        continue;
      }
      if (base === undefined) continue;
      const eff = slot.kind === 'type' ? model.find(base) : model.effOfAttr(slot.key, base);
      const savedKey = slot.kind === 'type' ? slot.key : m.about;
      if (keyOfEff.has(eff) ? keyOfEff.get(eff) !== savedKey : effOfKey.has(savedKey) && effOfKey.get(savedKey) !== eff) return slot.key;
      keyOfEff.set(eff, savedKey);
      effOfKey.set(savedKey, eff);
      const t = thingByKey.get(savedKey);
      if (!t) return slot.key;
      const exp = model.expected(eff);
      if (t.class !== exp.class || t.label !== exp.label || JSON.stringify(t.evidence) !== JSON.stringify(exp.evidence)) return slot.key;
      if (terms.isIce(t.class)) {
        const c = model.confirmation(eff);
        if (!c || !t.confirmation || t.confirmation.by !== c.by || t.confirmation.at !== c.at) return slot.key;
      }
    }
    return null;
  }

  /**
   * The session's review details (CV-O3; v1.0 `sdd-relay-material/3`): its prompts, the pasted replies, the check
   * reports and the CV-O2 acts with their names and times, v1.0's acts on things included. `extra` (the session id) comes first; `basis` names the
   * opened files by sha256 (the schema or contract, and the previous SDD or null).
   */
  function reviewDetails(extra = {}) {
    return {
      format: RELAY_MATERIAL_FORMAT, ...extra,
      basis: {
        structure: s.schemaBytes ? { sha256: sha256Hex(s.schemaBytes) } : null,
        previous: s.previousBytes ? { sha256: sha256Hex(s.previousBytes) } : null,
      },
      prompts: s.prompts.map((p) => ({ kind: p.kind, batch: p.batch, round: p.round, sha256: p.sha256, text: p.text })),
      replies: s.pastes.map((b) => fromUtf8(b)),
      checkReports: s.reports.map((r) => r.report),
      acts: s.acts.map((a) => ({ ...a })),
    };
  }

  /** The latest validated reply, by first check (CV-O2; J-M6-4: a reply checked again is not made the latest). */
  function latestValidated() {
    for (let i = s.reports.length - 1; i >= 0; i--) if (sameReply(i) === i && current(s.reports[i]) && s.reports[i].report.status === 'validated') return i;
    return null;
  }

  function recordSaved(name, bytes) {
    s.savedFiles.push({ name, sha256: sha256Hex(bytes) });
  }

  // The session methods that can change the review settle the relations held after they run (settleRelations).
  const settling = (fn) => (...args) => { const r = fn(...args); settleRelations(); return r; };
  return {
    state: s, terms,
    openSchema: settling(openSchema), openPrevious: settling(openPrevious), canStartWithoutPrevious, startWithoutNeedsConfirm, startWithoutPrevious,
    summary, readiness, contractFindings, otherFlags, previousLine, isContract, notAdmitted, items, carried, openKeys, outcomeView, batches,
    promptsStale, reconsiderPending,
    buildPromptSet, activate, checkPaste: settling(checkPaste), buildRepair,
    setName, decide: settling(decide), bulkKeys, acceptAll: settling(acceptAll), setNullEquivalents, reconsider: settling(reconsider),
    keepCarried: settling(keepCarried), clearDecision: settling(clearDecision),
    review, confirmThing: settling(confirmThing), clearConfirmation: settling(clearConfirmation), mergeThings: settling(mergeThings),
    clearMerge: settling(clearMerge), splitThing: settling(splitThing), clearSplit: settling(clearSplit), setRelation, rejectThing: settling(rejectThing),
    buildSdd, recordSaved, reviewDetails,
    // 2026-12-18 (UAT-1): the save preview (CV-O3) and what the mapping card reads (CV-O2); none of them changes anything.
    preview, previewPlacement, sameCause, cardBasis,
  };
}
