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
import { buildSkeleton, DomainError, UsageError } from '../src/core/skeleton.mjs';
import { buildPrompts, DEFAULT_BUDGET, DEFAULT_MAX_LINES } from '../src/core/prompt.mjs';
import { checkProposal, extractAnswer } from '../src/core/check.mjs';
import { buildRepairPrompt } from '../src/core/repair.mjs';
import { indexTerms, NO_RELATION } from '../src/core/terms.mjs';
import { acceptMappings, readPrevious, relationRangeFailure, rangeRefusal } from '../src/core/accept.mjs';
import { rerunPlan } from '../src/core/rerun.mjs';
import { sourceOf, carryPrevious, namesThing } from '../src/core/carry.mjs';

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
    nullEquivalents: new Map(), // key -> entered text
    acts: [], // the CV-O2 acts, in order, each with the name at the act and its time (v0.10), append-only
    // v1.0, each per skeleton (RV-O2): skeletonSha -> ...
    confirmations: new Map(), // -> Map(token -> {by, at}): the latest Confirm assessed act on each thing
    merges: new Map(), // -> [{a, b, by, at}] (tokens), in act order
    splits: new Map(), // -> [{thing, attributes, by, at}] (token, sorted keys), in act order
    relations: new Map(), // -> Map(attribute key -> CURIE)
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

  function latestValidatedFor(key) {
    for (let i = s.reports.length - 1; i >= 0; i--) {
      const r = s.reports[i];
      if (current(r) && r.report.status === 'validated' && mappingIn(i, key)) return sameReply(i);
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
  function items() {
    const carry = carried();
    const rec = reconsideredKeys();
    const clr = keySet(s.cleared);
    const out = [];
    for (const slot of slots()) {
      const key = slot.key;
      const d = effectiveDecision(key);
      const reportId = proposalReportFor(key);
      const c = carry.get(key);
      if (!d && reportId === null && !c) continue;
      const reconsidered = rec.has(key);
      let decision = null;
      if (d) decision = { decision: d.decision, by: d.by, carried: false };
      else if (c) decision = { decision: 'accept', by: c.acceptance && c.acceptance.by, carried: true, record: c, reconsidered, cleared: clr.has(key) };
      out.push({
        key, kind: slot.kind, slot,
        reportId, mapping: reportId === null ? null : mappingIn(reportId, key),
        decision,
        carriedRecord: c ?? null,
        reconsidered,
        canDecide: reportId !== null && (!c || reconsidered || Boolean(d)),
        canReconsider: Boolean(c) && !reconsidered,
        canKeep: reconsidered && !d,
        canClear: Boolean(d),
        nullEquivalentsText: s.nullEquivalents.get(key) ?? '',
      });
    }
    return out;
  }

  /**
   * Keys still open (C-S3 `--keys` for Build prompt): slots that are neither carried nor accepted in this session.
   * v0.10: a reconsidered carried key with no acceptance in this session counts as open.
   */
  function openKeys() {
    const carry = carried();
    const rec = reconsideredKeys();
    return slots().map((x) => x.key).filter((k) => {
      const d = effectiveDecision(k);
      if (d && d.decision === 'accept') return false;
      return !(carry.has(k) && !d && !rec.has(k));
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
      };
    }
    const a = validatedAnswer(t.reportId);
    const th = a ? a.things.find((x) => x && x.id === t.id) : undefined;
    if (!th) return null;
    const ev = [...new Set(th.evidence)].sort(cmp);
    const ref = a.mappings.find((m) => m && tk.has(m.key) && m.referent === t.id);
    return {
      token, known: false, reportId: t.reportId, id: t.id, name: t.id, class: th.class, label: th.label, evidence: ev,
      evidenceOrder: th.evidence, rationale: th.rationale, referentOf: ref ? ref.key : null, candidate: 'th:' + ev[0],
      reportSha: s.reports[t.reportId].sha256,
    };
  }

  /** SDD R-S39's thing reference for a token. */
  function refOf(token) {
    const t = parseToken(token);
    return t.known ? { key: t.key } : { report: s.reports[t.reportId].sha256, id: t.id };
  }

  /**
   * SDD R-S39's survivor of a merge, as C-S6 chooses it: (1) a referent; (2) a thing of the previous SDD over a new one;
   * (3) the earlier acceptance, then key; (4) the earlier candidate key, then report sha256, then id. Two referents
   * cannot be merged (C-S6 refuses it, E-ACC-THING-ACT): the earlier key is named here.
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
   * The keys SDD R-S39 gives the new things of a reply if every mapping of it were accepted in one act (for the page's
   * texts only; the save takes C-S6's own): referents their type's key, the others `th:` + their first evidence key,
   * `#n` while taken.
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
      if (tk.has(m.key)) { taken.add(m.key); referents.add(m.referent); if (ids.has(m.referent)) out.set(m.referent, m.key); } else if (namesThing(m.about) && !ids.has(m.about)) taken.add(m.about);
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
    for (const m of mergesHeld()) {
      if (!info(m.a) || !info(m.b)) continue;
      const ra = find(m.a), rb = find(m.b);
      if (ra === rb) continue;
      const S = survivorOf(info(ra), info(rb));
      parent.set(S.token === ra ? rb : ra, S.token);
      merges.push({ ...m, survivor: S.token });
    }
    const merged = new Set(merges.flatMap((m) => [m.a, m.b]));
    const members = (rep) => [...new Set([rep, ...[...merged].filter((t) => find(t) === rep)])];
    const splits = [];
    splitsHeld().forEach((sp, i) => {
      if (info(sp.thing)) splits.push({ ...sp, index: i, rep: find(sp.thing), token: `s${i}` });
    });
    const splitOf = (tok) => splits.find((x) => x.token === tok);
    const keyCache = new Map();
    const model = {
      info, find, merges, splits, members, splitOf,
      /** The effective thing of an attribute about `baseTok`: a split block that moved it, else the merge survivor. */
      effOfAttr(key, baseTok) {
        const rep = find(baseTok);
        const sp = splits.find((x) => x.rep === rep && x.attributes.includes(key));
        return sp ? sp.token : rep;
      },
      /** The key the SDD is expected to write for an effective thing (texts and the Relation chooser). */
      savedKey(eff) {
        const sp = splitOf(eff);
        if (sp) return 'th:' + [...sp.attributes].sort(cmp)[0];
        const i = info(eff);
        if (!i) return null;
        if (i.referentOf !== null) return i.referentOf;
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
    return model;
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
    const its = items();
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
    const relations = relationsHeld();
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
    // v1.0 (J-M4-2; RV-O2, V-O1): a paste never removes or hides an act on a thing. While a Confirm assessed, Merge or
    // Split act is held on a thing of a validated reply that no item is now shown under (a later, different reply
    // covers its items), that reply's things are still shown, with the act and its Clear decision. A known thing
    // holding an act is shown under the latest reply that names it.
    {
      const shown = new Set();
      for (const R of byReport.keys()) {
        for (const t of validatedAnswer(R).things) shown.add(replyToken(R, t.id));
        for (const k of knownNamedBy(R)) shown.add(knownToken(k));
      }
      const acted = new Set([...confirmationsHeld().keys(), ...mergesHeld().flatMap((m) => [m.a, m.b]), ...splitsHeld().map((x) => x.thing)]);
      for (const tok of acted) {
        if (shown.has(tok) || !model.info(tok)) continue;
        const t = parseToken(tok);
        let R = null;
        if (!t.known) R = t.reportId;
        else for (let i = s.reports.length - 1; i >= 0 && R === null; i--) if (sameReply(i) === i && validatedAnswer(i) && knownNamedBy(i).includes(t.key)) R = i;
        if (R === null) continue;
        if (!byReport.has(R)) byReport.set(R, []);
        for (const x of validatedAnswer(R).things) shown.add(replyToken(R, x.id));
        for (const k of knownNamedBy(R)) shown.add(knownToken(k));
      }
    }
    const groups = [];
    for (const R of [...byReport.keys()].sort((x, y) => x - y)) {
      const a = validatedAnswer(R);
      const knownNamed = knownNamedBy(R);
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
        const b = {
          token: tok, reportId: R, reportSha: s.reports[R].sha256, split: sp ? { from: model.info(sp.rep).name, thing: sp.thing, attributes: sp.attributes, rep: sp.rep } : null,
          known: !sp && Boolean(i && i.known), name: i ? i.name : parseToken(tok)?.key ?? tok,
          class: i ? i.class : null, classLabel: i ? terms.label(i.class) : null,
          label: i ? i.label : null, evidence: i ? i.evidenceOrder : [], rationale: i ? i.rationale : null,
          items: [], rows: thingRows.get(tok) || [],
          unsaved: Boolean(!sp && i && !i.known && i.reportId === R && !named.has(i.id)),
          mergeNotes: model.merges.filter((m) => m.survivor === tok).map((m) => ({
            a: model.info(m.a).name, b: model.info(m.b).name, survivor: model.savedKey(tok), tokens: [m.a, m.b],
          })),
        };
        const exp = i ? model.expected(tok) : null;
        b.ice = Boolean(exp && terms.isIce(exp.class));
        b.confirmation = exp ? model.confirmation(tok) : null;
        b.confirmToken = sp ? sp.thing : tok;
        blocks.set(tok, b);
        return b;
      };
      for (const id of replyIds) order.push(model.find(replyToken(R, id)));
      for (const k of knownNamed) order.push(model.find(knownToken(k)));
      // J-M4-2: a split is shown with the thing it was split from, even when no item about it is shown here.
      for (const sp of model.splits) if (order.includes(sp.rep)) blockFor(sp.token);
      const record = [], notSaid = [], others = [];
      // CV-O2: a relation chosen for an attribute that the reply shown now says is about the record or about nothing no
      // longer fits; the page says it was cleared rather than hiding it.
      const clearedRelation = (it) => {
        const chosen = relations.get(it.key) ?? null;
        it.relation = chosen === null ? null : { groups: null, chosen, effective: null, cleared: true, unchecked: false };
      };
      for (const it of byReport.get(R)) {
        const base = baseTokenOf(it);
        if (it.kind === 'type') {
          blockFor(model.find(base)).items.push(it);
        } else if (it.kind === 'attribute') {
          if (base === 'record') { clearedRelation(it); record.push(it); continue; }
          if (base === null || base === undefined) { clearedRelation(it); notSaid.push(it); continue; }
          const eff = model.effOfAttr(it.key, base);
          const owner = sourceOf(it.slot, s.inventory).source.owner;
          it.thing = eff;
          const saved = model.savedKey(eff);
          if (saved !== owner && model.info(model.splitOf(eff) ? model.splitOf(eff).rep : eff)) {
            const ownerIt = byKey.get(owner);
            const om = ownerIt ? (ownerIt.mapping || ownerIt.carriedRecord) : carried().get(owner);
            const d = om ? om.referentClass : null;
            const g = relationGroups(d, model.expected(eff).class);
            const chosen = relations.get(it.key) ?? null;
            const effective = chosen !== null && g.all.has(chosen) ? chosen : null;
            it.relation = { groups: g, chosen, effective, cleared: chosen !== null && effective === null, unchecked: effective !== null && g.c.includes(effective) };
          } else {
            clearedRelation(it);
          }
          blockFor(eff).items.push(it);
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
        b.mergeOptions = b.split ? [] : [
          ...list.filter((x) => !x.split && x.token !== b.token && !x.known).map((x) => ({ token: x.token, name: x.name })),
          ...(s.previous ? s.previous.things : []).map((t) => knownToken(t.key)).filter((t) => model.find(t) !== b.token && t !== b.token)
            .filter((t) => model.find(t) === t).map((t) => ({ token: t, name: parseToken(t).key })),
        ];
      }
      groups.push({
        reportId: R, reportSha: s.reports[R].sha256,
        thingsCount: a.things.length + knownNamed.length,
        blocks: list,
        record: { n: a.mappings.filter((m) => m && !tk.has(m.key) && m.about === 'record').length, items: record },
        notSaid: { n: a.mappings.filter((m) => m && !tk.has(m.key) && 'about' in m && m.about === null).length, items: notSaid },
        others,
      });
    }
    for (const it of [...loose, ...groups.flatMap((g) => [...g.blocks.flatMap((b) => b.items), ...g.record.items, ...g.notSaid.items, ...g.others])]) {
      it.notCarried = relationNotCarried(it);
    }
    return { groups, loose, model };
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

  function outcomeView() {
    if (!s.outcome) return null;
    const push = (map, k, row) => { if (!map.has(k)) map.set(k, []); map.get(k).push(row); };
    if (s.outcome.kind === 'refusal') {
      // A refusal on save (C-S6, e.g. R-S35's E-ACC-RANGE; CV-O3 v0.10) is shown on the item it names; v1.0 (RV-O4): one
      // about a thing (E-ACC-UNCONFIRMED, E-ACC-THING-ACT) on that thing's block.
      const itemRows = new Map();
      const thingRows = new Map();
      const rows = [];
      const shown = s.outcome.onItems ? new Set(items().map((it) => it.key)) : new Set();
      const model = s.outcome.things ? thingModel() : null;
      s.outcome.rows.forEach((r, i) => {
        const tok = s.outcome.things ? s.outcome.things[i] : null;
        if (tok) push(thingRows, model.splitOf(tok) ? tok : model.find(tok), r);
        else if (r.key !== null && shown.has(r.key)) push(itemRows, r.key, r);
        else rows.push(r);
      });
      return { status: null, rows, itemRows, thingRows, report: null };
    }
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
      s.promptSets.push({ id: s.promptSets.length, promptIds: [], warnings: [], skeletonSha: s.skeletonSha, promptSet: null, keys: open, refused: true });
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

  function targetPrompt(answer) {
    const live = s.recency.filter((id) => s.prompts[id].skeletonSha === s.skeletonSha);
    if (live.length === 0) return null;
    const batch = answer && typeof answer.batch === 'string' ? answer.batch : null;
    if (batch !== null) {
      for (let i = live.length - 1; i >= 0; i--) if (s.prompts[live[i]].batch === batch) return s.prompts[live[i]];
    }
    return s.prompts[live[live.length - 1]];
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

  function setName(name) {
    s.acceptorName = String(name);
  }

  const nameReady = () => s.acceptorName.trim().length > 0;

  /** Per-item Accept / Reject. `at` is the time of this click (YYYY-MM-DDTHH:MM:SSZ). */
  function decide(key, decision, at) {
    if (decision !== 'accept' && decision !== 'reject') throw new TypeError('decision');
    if (!nameReady()) return { message: 'Type your name first.' };
    const reportId = proposalReportFor(key);
    if (reportId === null) return { message: 'This item has no validated mapping to decide on.' };
    const prev = effectiveDecision(key);
    // v0.10 (PR-O1(a)): a carried acceptance is decided again only after Reconsider.
    if (!prev && carried().has(key) && !reconsideredKeys().has(key)) return { message: 'This mapping is carried from the previous SDD. Reconsider it first.' };
    if (prev && prev.decision === decision && prev.by === s.acceptorName && prev.reportId === reportId) return { unchanged: true };
    heldForAct().set(key, { decision, by: s.acceptorName, at, reportId });
    keySet(s.cleared).delete(key);
    s.acts.push({ act: 'decide', key, decision, by: s.acceptorName, at });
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
    s.acts.push({ act: 'clearDecision', key, decision: d.decision, by: s.acceptorName, at });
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
    if (!nameReady()) return { message: 'Type your name first.' };
    const keys = bulkKeys();
    if (keys.length !== n) return { message: 'The list changed; nothing was done.' };
    const h = keys.length ? heldForAct() : null;
    for (const k of keys) h.set(k, { decision: 'accept', by: s.acceptorName, at, reportId: proposalReportFor(k) });
    if (keys.length) s.acts.push({ act: 'acceptAll', keys, by: s.acceptorName, at });
    return { ok: true, keys };
  }

  function setNullEquivalents(key, text) {
    s.nullEquivalents.set(key, String(text));
    // Typing is one act per keystroke; the log keeps the last of a run on the same item.
    const last = s.acts.at(-1);
    if (last && last.act === 'setNullEquivalents' && last.key === key) s.acts.pop();
    s.acts.push({ act: 'setNullEquivalents', key, text: String(text) });
  }

  // ---------- CV-O2 (v1.0): acts on things ----------

  const NO_THING = { message: 'There is no such thing in this review.' };

  /**
   * Confirm assessed (SDD R-S38): on a thing classed as information content, the name in Your name and the time of the
   * click, saved as the thing's `confirmation` whoever accepts it and whenever. One per thing, the latest; a click that
   * repeats it by the same name changes nothing.
   */
  function confirmThing(token, at) {
    if (!nameReady()) return { message: 'Type your name first.' };
    const model = thingModel();
    if (!model.info(token)) return NO_THING;
    if (!terms.isIce(model.expected(model.find(token)).class)) return { message: 'Only a thing classed as information content is confirmed.' };
    const held = confirmationsHeld();
    const prev = held.get(token);
    if (prev && prev.by === s.acceptorName) return { unchanged: true };
    confirmationsHeld(true).set(token, { by: s.acceptorName, at });
    s.acts.push({ act: 'confirm', thing: refOf(token), by: s.acceptorName, at });
    return { ok: true };
  }

  /** Clear decision on a Confirm assessed act. */
  function clearConfirmation(token, at) {
    const held = confirmationsHeld();
    if (!held.has(token)) return { message: 'This thing has no Confirm assessed act to clear.' };
    held.delete(token);
    s.acts.push({ act: 'clearConfirmation', thing: refOf(token), by: s.acceptorName, at });
    return { ok: true };
  }

  /** Merge with… (SDD R-S39): `a` the thing the dialog was opened on, `b` the one chosen. */
  function mergeThings(a, b, at) {
    const model = thingModel();
    if (!model.info(a) || !model.info(b)) return NO_THING;
    if (model.find(a) === model.find(b)) return { message: 'These things are already merged.' };
    mergesHeld(true).push({ a, b, by: s.acceptorName, at });
    s.acts.push({ act: 'merge', things: [refOf(a), refOf(b)], by: s.acceptorName, at });
    return { ok: true };
  }

  /** Clear decision on a merge: undoes it. */
  function clearMerge(a, b, at) {
    const list = mergesHeld();
    const i = list.findIndex((m) => m.a === a && m.b === b);
    if (i < 0) return { message: 'There is no such merge to clear.' };
    list.splice(i, 1);
    s.acts.push({ act: 'clearMerge', things: [refOf(a), refOf(b)], by: s.acceptorName, at });
    return { ok: true };
  }

  /** The block a thing token heads in the review (its merge survivor's), or null. */
  function blockOf(token) {
    const { groups, model } = review(null);
    const t = model.splitOf(token) ? token : model.find(token);
    for (const g of groups) for (const b of g.blocks) if (b.token === t) return b;
    return null;
  }

  /** Split… (SDD R-S39): some but not all of the attributes about the thing move to a thing of their own. */
  function splitThing(token, attributes, at) {
    const b = blockOf(token);
    if (!b || b.split) return NO_THING;
    const moved = [...new Set(attributes)].sort(cmp);
    if (moved.length === 0 || moved.length >= b.splitCandidates.length || !moved.every((k) => b.splitCandidates.includes(k))) {
      return { message: 'Choose some but not all of the attributes about this thing.' };
    }
    splitsHeld(true).push({ thing: b.token, attributes: moved, by: s.acceptorName, at });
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
    s.acts.push({ act: 'clearSplit', thing: refOf(token), attributes: JSON.parse(want), by: s.acceptorName, at });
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
    s.acts.push({ act: 'relation', key, relation: value, by: s.acceptorName, at });
    return { ok: true };
  }

  /**
   * Reject thing (CV-O2, v1.0): rejects, as one act per item, every item of the review about the thing (its type, the
   * attributes about it) and each carried item the previous SDD holds about it (the thing a reply's type takes again,
   * or a known thing): one that a validated reply covers is reconsidered and rejected; one that none covers is
   * reconsidered, so that it counts as open for Build prompt. It holds no state of its own.
   */
  function rejectThing(token, at) {
    if (!nameReady()) return { message: 'Type your name first.' };
    const { groups, model } = review(null);
    const t = model.splitOf(token) ? token : model.find(token);
    const block = groups.flatMap((g) => g.blocks).find((b) => b.token === t);
    if (!block) return NO_THING;
    const keys = block.items.map((it) => it.key);
    // The previous SDD's keys of the thing: its known tokens, and the type keys whose referent it is.
    const prevKeys = new Set();
    const toks = model.splitOf(t) ? [] : model.members(t);
    for (const x of toks) {
      const i = model.info(x);
      if (!i) continue;
      if (i.known) prevKeys.add(i.key);
      if (i.referentOf !== null) prevKeys.add(i.referentOf);
    }
    const carry = carried();
    for (const slot of slots()) {
      const c = carry.get(slot.key);
      if (!c || keys.includes(slot.key)) continue;
      if ((slot.kind === 'type' && prevKeys.has(slot.key)) || (slot.kind === 'attribute' && namesThing(c.about) && prevKeys.has(c.about))) keys.push(slot.key);
    }
    const done = [];
    for (const k of slots().map((x) => x.key).filter((x) => keys.includes(x))) {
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

  const CONFIRMATION_PLACEHOLDER = { by: '-', at: '1970-01-01T00:00:00Z' };

  /**
   * The SDD for the session's acts (C-S6, SDD version 4). Each act is applied with the report it was made on, its own
   * name and its own click time: decisions are grouped by (report, name, time), one C-S6 act each, folded in order, each
   * step taking the previous step's SDD as `--previous` (the first step the opened previous SDD) and, v1.0, the opened
   * previous SDD, which the prompts name, as `--known` (SDD R-S18). Every act that holds a type decision is applied
   * first, its types with its attributes (rc.3 review: so that every relation is applied after the referent classes are
   * final, and, v1.0, so that a rejected type and the attributes about its thing are one act); the reference and
   * containment decisions, and attributes given a relation, after them.
   *
   * v1.0: each step's decisions carry the Confirm assessed acts it can name (each with its own name and time), the
   * merges and splits it writes the things of, and the relations of the attributes it accepts. A reply thing that an
   * earlier step wrote is merged into the key that step gave it, so it keeps one key (SDD R-S39: the survivor, a thing
   * of the step's previous SDD, takes the step's acceptance). The refusals come in SDD R-S18's order; the SDD built is
   * compared with what the session holds (CV-O3), and any difference refuses the save.
   *
   * M6 (the registrar's review of eb3de95, point 2: fix the page's save sequence). The decisions are first given to C-S6
   * as one act (wholeAct): its refusal is the save's. Then the sequence: each act also carries the decisions of the acts
   * after it (scaffoldOf), so every intermediate SDD already holds the things and classes the later acts need (a known
   * thing a later act names stays in its previous SDD, SDD R-S18; no relation is judged by R-S17's R6 against a class a
   * later act changes); a merge that retires a thing of the previous SDD is applied first (placeMerges) and a split last
   * among the acts naming its thing (placeSplits). The SDD saved is the sequence's, each decision with its own reply,
   * name and time; it must equal C-S6's one act in everything but the acceptance records, else nothing is saved.
   */
  function buildSdd() {
    if (!s.skeleton) return { message: 'Open a schema first.' };
    const slotKind = new Map(slots().map((x) => [x.key, x.kind]));
    const slotOrder = new Map(slots().map((x, i) => [x.key, i]));
    const effective = [];
    for (const [key, d] of held()) if (slotKind.has(key) && effectiveDecision(key)) effective.push({ key, ...d });
    const model = thingModel();
    const relations = relationsForSave();

    // What will be saved (CV-O3): each key accepted in this session (its reply's mapping) and each carried key not
    // decided in it (its carried record), unless a merge or split reopens it.
    const carry = carried();
    const final = new Map();
    for (const slot of slots()) {
      const d = effectiveDecision(slot.key);
      if (d && d.decision === 'accept') final.set(slot.key, { ...mappingIn(d.reportId, slot.key), kind: slot.kind });
      else if (!d && carry.has(slot.key) && !(slot.kind === 'attribute' && model.reopensCarried(slot.key, carry.get(slot.key)))) final.set(slot.key, carry.get(slot.key));
    }
    const withdrawn = effective.filter((d) => d.decision === 'reject' && carry.has(d.key)).map((d) => d.key);

    const acts = new Map();
    for (const d of effective) {
      const g = JSON.stringify([d.reportId, d.by, d.at]);
      if (!acts.has(g)) acts.set(g, { reportId: d.reportId, by: d.by, at: d.at, decisions: [] });
      acts.get(g).decisions.push(d);
    }
    const steps = [];
    for (const g of acts.values()) {
      const late = (d) => { const k = slotKind.get(d.key); return k === 'reference' || k === 'containment' || (k === 'attribute' && relations.has(d.key) && d.decision === 'accept'); };
      if (g.decisions.some((d) => slotKind.get(d.key) === 'type')) {
        const first = g.decisions.filter((d) => !late(d));
        const after = g.decisions.filter(late);
        steps.push({ ...g, rank: 0, decisions: first });
        if (after.length) steps.push({ ...g, rank: 1, decisions: after });
      } else steps.push({ ...g, rank: 1 });
    }
    steps.sort((a, b) => a.rank - b.rank || a.reportId - b.reportId || cmp(a.at, b.at) || cmp(a.by, b.by));
    for (const st of steps) st.decisions.sort((a, b) => slotOrder.get(a.key) - slotOrder.get(b.key));
    if (steps.length === 0) {
      const v = latestValidated();
      if (v === null) return { message: 'Check a reply that validates before saving.' };
      steps.push({ reportId: v, by: '-', at: '1970-01-01T00:00:00Z', decisions: [], rank: 1 });
    }

    const decided = steps.some((st) => st.decisions.length > 0);

    // M6 (the registrar's review of eb3de95, point 2): C-S6's verdict on the decisions held as one whole. Every decision
    // in one act, each on the reply it was made on, with the opened previous SDD as `--previous` (so as the known SDD),
    // the Confirm assessed acts, merges, splits and relations: what `sdd accept` gives for the same decisions. Its
    // refusal is the save's, with C-S6's own code, key and message (SDD R-S18's order). Not formed when no one act can
    // give each decided key the mapping of the reply it was decided on (SDD R-S18: the covering report with the highest
    // round, the first in argument order on a tie); the sequence's own refusals then stand.
    const whole = decided ? wholeAct(steps, model, relations) : null;
    if (whole && whole.error) {
      const row = refusalRow(whole.error);
      return { rows: [row], things: [thingTokenFor(row, whole, model)] };
    }
    // A merge or split is one act's effect (SDD R-S39). A merge that retires a thing of the previous SDD keeps that SDD's
    // record and no later act can name the thing (R-S18): the decisions naming it must be in one act, applied first. A
    // moved carried attribute is not re-pointed: the attributes a split moves that this session accepts must be accepted
    // in one act, applied after every other act that names the thing split. Otherwise no sequence of acts, each with its
    // own name and time, records these decisions, and nothing is saved.
    const merged = placeMerges(steps, model);
    if (merged.across) return notRecordedRefusal(merged.across, 'merge-across-acts');
    const placed = placeSplits(steps, model);
    if (placed.across) return notRecordedRefusal(placed.across, 'split-across-acts');
    if (merged.step && steps[0] !== merged.step) return notRecordedRefusal(merged.step.decisions[0].key, 'merge-across-acts');

    const real = fold(steps, model, relations, false);
    let failure = real.error ? real : null;
    if (failure && whole) {
      // C-S6 accepts these decisions as one act, so the refusal is the sequence's, not the decisions': the save says
      // so on the key the failing act names (else its first decision), and nothing is saved.
      return notRecordedRefusal(failure.error.extra?.key ?? failure.step.decisions[0]?.key ?? null, 'sequence');
    }
    if (failure && failure.error.code === 'E-ACC-UNCONFIRMED') {
      // E-ACC-UNCONFIRMED is C-S6's last refusal: a refusal that precedes it in SDD R-S18's order is shown first.
      const probe = fold(steps, model, relations, true);
      if (probe.error) failure = probe;
      else {
        const f = rangeOf(probe.value);
        if (f) return { rows: [refusalRow(rangeRefusal(f, terms))], things: [null] };
      }
    }
    if (failure) {
      const row = refusalRow(failure.error);
      return { rows: [row], things: [thingTokenFor(row, failure, model)] };
    }
    if (!whole) {
      const f = rangeOf(real.value) ?? reopenedRange(real, final);
      if (f) return { rows: [refusalRow(rangeRefusal(f, terms))], things: [null] };
    }
    const unrecorded = notRecorded(real.value, final, model, relations);
    if (unrecorded !== null) return notRecordedRefusal(unrecorded, 'differs');
    if (whole) {
      const k = differsFromWhole(real.value, whole.value);
      if (k !== undefined) return notRecordedRefusal(k, 'differs-from-whole');
    }
    return { bytes: real.bytes, value: real.value, withdrawn };
  }

  /**
   * CV-O3's refusal that the SDD would not record the decisions as made, on `key` (null when the difference is on no
   * item). `reason` says why, for the view and the tests: 'differs' (the SDD built differs from what the session holds),
   * 'differs-from-whole' (it differs from C-S6's one act over the same decisions in more than the acceptance records),
   * 'sequence' (an act of the sequence was refused although C-S6 accepts the decisions as one act), 'split-across-acts'
   * (a split's attributes were accepted in different acts).
   * TODO(M6, spec delegate): the recovery text for each reason goes here (the registrar's point 2: "invalid combinations
   * must give a specific reason and recovery path"); until it is written, the existing CV-O3 text is shown.
   */
  function notRecordedRefusal(key, reason) {
    return { message: NOT_RECORDED_TEXT.join(key ?? 'the things'), unrecorded: key, reason };
  }

  /**
   * The first slot key, in skeleton order, at which `value` differs from C-S6's one act `whole` in anything but the
   * `acceptance` of a mapping or a thing (each act gives its own); `null` for a difference on no item (a thing no item
   * names, `retired`, `retiredThings`); `undefined` when they are the same.
   */
  function differsFromWhole(value, whole) {
    const strip = (x) => JSON.stringify({ ...x, acceptance: null });
    const a = new Map(value.mappings.map((m) => [m.key, strip(m)]));
    const b = new Map(whole.mappings.map((m) => [m.key, strip(m)]));
    const openA = new Set(value.open), openB = new Set(whole.open);
    const thA = new Map(value.things.map((t) => [t.key, strip(t)]));
    const thB = new Map(whole.things.map((t) => [t.key, strip(t)]));
    const thingDiffers = (k) => k !== null && thA.get(k) !== thB.get(k);
    for (const slot of slots()) {
      const k = slot.key;
      if (a.get(k) !== b.get(k) || openA.has(k) !== openB.has(k)) return k;
      const m = value.mappings.find((x) => x.key === k);
      if (m && ((m.kind === 'type' && thingDiffers(k)) || (m.kind === 'attribute' && namesThing(m.about) && thingDiffers(m.about)))) return k;
    }
    const rest = (v) => JSON.stringify([v.things.map((t) => t.key), v.retired, v.retiredThings]);
    if ([...thA.keys()].some(thingDiffers) || [...thB.keys()].some(thingDiffers) || rest(value) !== rest(whole)) return null;
    return undefined;
  }

  /**
   * When no one act gives C-S6's verdict: a carried key the session holds (`final`) that the sequence left open because
   * an intermediate SDD did not hold its relation against the classes decided (SDD R-S17 R6 reopened it in the next
   * act). SDD R-S35's failure for that key in the last intermediate SDD that held it, or null.
   */
  function reopenedRange(real, final) {
    const saved = new Set(real.value.mappings.map((m) => m.key));
    for (const slot of slots()) {
      if (slot.kind === 'type' || !final.has(slot.key) || saved.has(slot.key) || effectiveDecision(slot.key)) continue;
      for (let i = real.values.length - 1; i >= 0; i--) {
        const v = real.values[i];
        if (!v.mappings.some((m) => m.key === slot.key)) continue;
        const f = relationRangeFailure({
          slots: [slot], inventory: s.inventory, mappings: new Map(v.mappings.map((m) => [m.key, m])), terms,
          things: new Map(v.things.map((t) => [t.key, t])),
        });
        if (f) return f;
        break;
      }
    }
    return null;
  }

  /** SDD R-S35's first failing relation of an SDD, against its own referent classes and things, or null. */
  function rangeOf(value) {
    return relationRangeFailure({
      slots: slots(), inventory: s.inventory, mappings: new Map(value.mappings.map((m) => [m.key, m])), terms,
      things: new Map(value.things.map((t) => [t.key, t])),
    });
  }

  /** The thing token a decision's mapping names (a type's referent, an attribute's `about`), or null. */
  function tokenNamedBy(d) {
    const p = mappingIn(d.reportId, d.key);
    if (!p) return null;
    const k = slotKind(d.key);
    const v = k === 'type' ? p.referent : k === 'attribute' && namesThing(p.about) ? p.about : null;
    if (v === null) return null;
    return validatedAnswer(d.reportId).things.some((t) => t.id === v) ? replyToken(d.reportId, v) : knownToken(v);
  }

  /**
   * SDD R-S18's covering report, made to agree with the decisions: the order of the `--checked` pairs in which each
   * decided key's mapping comes from the reply it was decided on (the covering report is the one with the highest
   * round, the first in argument order on a tie), or null when no order does. Reports are given once each, in
   * reportId order where the decisions leave it free.
   */
  function orderReports(decisions) {
    const ids = [...new Set(decisions.map((d) => d.reportId))].sort((a, b) => a - b);
    const round = (r) => s.reports[r].report.round;
    const before = new Map(ids.map((r) => [r, new Set()])); // r -> the reports that must follow it
    for (const d of decisions) {
      for (const o of ids) {
        if (o === d.reportId || !mappingIn(o, d.key)) continue;
        if (round(o) > round(d.reportId)) return null;
        if (round(o) === round(d.reportId)) before.get(d.reportId).add(o);
      }
    }
    const out = [];
    const left = new Set(ids);
    while (left.size) {
      const next = [...left].find((r) => ![...left].some((o) => o !== r && before.get(o).has(r)));
      if (next === undefined) return null;
      out.push(next);
      left.delete(next);
    }
    return out;
  }

  /**
   * M6: the decisions each act of the sequence also carries (the scaffold): those of the steps after it, each on its
   * own reply, as far as one act can give each its reply's mapping (orderReports). With them, every act writes the
   * things, referent classes and relations the later acts decide, so no act's previous SDD lacks a known thing a later
   * act names (SDD R-S18's binding), and SDD R-S17's R6 judges no relation against a class a later act changes. Each
   * scaffolded decision is decided again in its own act, with its own name and time, which is the one the SDD keeps.
   */
  function scaffoldOf(steps, i) {
    const out = [];
    let all = [...steps[i].decisions];
    for (const st of steps.slice(i + 1)) {
      for (const d of st.decisions) {
        if (orderReports([...all, d]) === null) continue;
        all = [...all, d];
        out.push(d);
      }
    }
    return out;
  }

  /**
   * M6: C-S6 over every decision held, as one act (see buildSdd). Its `by` and `at` are the first step's: they are never
   * saved. Returns {value} or {error, step, fresh, keyOf}, or null when no one act can carry the decisions as made.
   */
  function wholeAct(steps, model, relations) {
    const all = steps.flatMap((st) => st.decisions);
    const reports = orderReports(all);
    if (reports === null) return null;
    const inAct = new Set(reports);
    const fresh = new Set(all.filter((d) => d.decision === 'accept').map(tokenNamedBy).filter((t) => t !== null));
    const prevThings = new Set(s.previous ? s.previous.things.map((t) => t.key) : []);
    const ref = (tok) => {
      const t = parseToken(tok);
      if (t.known) return prevThings.has(t.key) ? { key: t.key } : null;
      return inAct.has(t.reportId) ? { report: s.reports[t.reportId].sha256, id: t.id } : null;
    };
    const firstRef = (toks) => { for (const t of toks) { const r = ref(t); if (r) return r; } return null; };
    const merges = model.merges.map((m) => [ref(m.a) ?? refOf(m.a), ref(m.b) ?? refOf(m.b)]);
    const splits = model.splits.map((sp) => ({ thing: firstRef([sp.rep, ...model.members(sp.rep)]) ?? refOf(sp.rep), attributes: sp.attributes }));
    const conf = [];
    for (const [tok, c] of confirmationsHeld()) { const r = ref(tok); if (r) conf.push({ thing: r, by: c.by, at: c.at }); }
    const st = { reportId: reports[0], by: steps[0].by, at: steps[0].at, decisions: all };
    try {
      const value = acceptMappings({
        skeletonBytes: s.skeletonBytes, inventoryBytes: s.inventoryBytes,
        decisionsBytes: utf8(JSON.stringify(decisionsFor(st.by, all, relations, conf, merges, splits))),
        checked: reports.map((r) => ({ reportBytes: s.reports[r].reportBytes, pasteBytes: s.pastes[s.reports[r].pasteIdx] })),
        previousBytes: s.previousBytes || undefined, terms, at: st.at,
      });
      return { value };
    } catch (e) {
      if (!(e instanceof DomainError) && !(e instanceof UsageError)) throw e;
      return { error: e, step: st, fresh, keyOf: new Map() };
    }
  }

  /** S-O3's decisions for one C-S6 act: its decisions, the null-equivalents and relations of the attributes it accepts. */
  function decisionsFor(by, decisions, relations, confirmations, merges, splits) {
    const ne = {};
    const rel = {};
    for (const d of decisions) {
      if (d.decision !== 'accept' || slotKind(d.key) !== 'attribute') continue;
      const values = parseNullEquivalents(s.nullEquivalents.get(d.key) ?? '');
      if (values.length) ne[d.key] = values;
      if (relations.has(d.key)) rel[d.key] = relations.get(d.key);
    }
    return { by, decisions: decisions.map((d) => ({ key: d.key, decision: d.decision })), nullEquivalents: ne, relations: rel, confirmations, merges, splits };
  }

  /**
   * M6 (SDD R-S39: a split is applied in one act, and a moved carried attribute is not re-pointed): each split is applied
   * in the step that accepts the attributes it moves, and that step is moved after every other step that names a thing
   * of the split's merge (a later act naming it again would give its evidence back). Mutates `steps`. Returns
   * {across: key} when a split's accepted attributes are in more than one step: the first of them, in skeleton order,
   * not in the step of the first.
   */
  function placeSplits(steps, model) {
    const order = new Map(slots().map((x, i) => [x.key, i]));
    for (let round = 0; round <= steps.length; round++) {
      let moved = false;
      for (const sp of model.splits) {
        const owner = new Map();
        steps.forEach((st, i) => { for (const d of st.decisions) if (d.decision === 'accept' && sp.attributes.includes(d.key)) owner.set(d.key, i); });
        if (owner.size === 0) continue;
        const keys = [...owner.keys()].sort((a, b) => order.get(a) - order.get(b));
        const k = owner.get(keys[0]);
        const other = keys.find((x) => owner.get(x) !== k);
        if (other !== undefined) return { across: other };
        const members = new Set([sp.rep, ...model.members(sp.rep)].map((t) => model.find(t)));
        let last = -1;
        steps.forEach((st, i) => {
          if (st.decisions.some((d) => d.decision === 'accept' && !sp.attributes.includes(d.key) && (() => { const t = tokenNamedBy(d); return t !== null && members.has(model.find(t)); })())) last = i;
        });
        if (last > k) { steps.splice(last, 0, steps.splice(k, 1)[0]); moved = true; }
      }
      if (!moved) return {};
    }
    return {};
  }

  /**
   * M6 (SDD R-S39, R-S18): a merge that retires a thing of the previous SDD is applied in the first act, whose previous
   * SDD is the opened one, so that the thing retired keeps that SDD's record and the survivor is the one C-S6 chooses
   * from it (rule 3); no later act may name the thing retired. So the decisions accepted about such things must be in
   * one step, which is moved first. Mutates `steps`. Returns {step} (the step moved first, if any), or {across: key}
   * when they are in more than one step: the first decision, in skeleton order, of a step other than the first such.
   */
  function placeMerges(steps, model) {
    const losers = new Set(model.merges.flatMap((m) => [m.a, m.b]).filter((tok) => parseToken(tok).known && model.find(tok) !== tok));
    if (losers.size === 0) return {};
    const owners = [];
    steps.forEach((st, i) => { if (st.decisions.some((d) => d.decision === 'accept' && losers.has(tokenNamedBy(d)))) owners.push(i); });
    if (owners.length === 0) return {};
    if (owners.length > 1) {
      const order = new Map(slots().map((x, n) => [x.key, n]));
      const later = owners.slice(1).flatMap((i) => steps[i].decisions.filter((d) => d.decision === 'accept' && losers.has(tokenNamedBy(d))));
      return { across: later.sort((x, y) => order.get(x.key) - order.get(y.key))[0].key };
    }
    const [st] = steps.splice(owners[0], 1);
    steps.unshift(st);
    return { step: st };
  }

  /**
   * Applies the steps through C-S6, each act with its own decisions and its scaffold (scaffoldOf). `probe`: every step
   * confirms every thing it can name (a placeholder name and time), so that the refusals before E-ACC-UNCONFIRMED can
   * be found; its SDD is never saved. Returns {value, bytes, values} (`values` every act's SDD, in order) or
   * {error, step, fresh, keyOf}.
   */
  function fold(steps, model, relations, probe) {
    let prevValue = s.previous;
    let prevBytes = s.previousBytes || undefined;
    const knownBytes = s.previousBytes || undefined;
    const keyOf = new Map(); // token -> the key an earlier step gave its thing
    const mergeApplied = new Set();
    const tk = typeKeys();
    // A split is applied in the step that accepts the attributes it moves (placeSplits), else in the last.
    const stepOfKey = new Map();
    steps.forEach((st, i) => { for (const d of st.decisions) if (d.decision === 'accept') stepOfKey.set(d.key, i); });
    const splitStep = model.splits.map((sp) => Math.max(-1, ...sp.attributes.map((k) => stepOfKey.get(k) ?? -1)));
    const last = steps.length - 1;
    const confirmations = probe ? null : [...confirmationsHeld()];
    const values = [];
    const order = new Map(slots().map((x, n) => [x.key, n]));
    let value;
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      const own = new Set(st.decisions.map((d) => d.key));
      const all = [...st.decisions, ...scaffoldOf(steps, i)].sort((a, b) => order.get(a.key) - order.get(b.key));
      // A step with no decision (a save with none) is applied on the latest validated reply, as before.
      const ordered = all.length ? orderReports(all) : null;
      const reports = ordered && ordered.length ? ordered : [st.reportId];
      const inAct = new Set(reports);
      const H = (r) => s.reports[r].sha256;
      const fresh = new Set();
      for (const d of all) {
        if (d.decision !== 'accept') continue;
        const t = tokenNamedBy(d);
        if (t !== null) fresh.add(t);
      }
      const prevThings = new Set(prevValue ? prevValue.things.map((t) => t.key) : []);
      const carriedThings = prevValue ? carryPrevious({ slots: slots(), inventory: s.inventory, previous: prevValue, terms }).things : new Map();
      const written = (k) => carriedThings.has(k) || fresh.has(knownToken(k));
      const resolve = (tok) => {
        const t = parseToken(tok);
        if (!t.known && inAct.has(t.reportId) && fresh.has(tok)) return { report: H(t.reportId), id: t.id };
        const k = keyOf.get(tok) ?? (t.known ? t.key : undefined);
        return k !== undefined && written(k) ? { key: k } : null;
      };
      const resolveClass = (tok) => {
        for (const m of [tok, ...model.members(model.find(tok))]) { const r = resolve(m); if (r) return r; }
        return null;
      };
      const fallback = (tok) => refOf(tok);

      const merges = [];
      for (const tok of fresh) {
        const t = parseToken(tok);
        const k = keyOf.get(tok);
        if (!t.known && k !== undefined && carriedThings.has(k)) merges.push([{ report: H(t.reportId), id: t.id }, { key: k }]);
      }
      model.merges.forEach((m, j) => {
        if (mergeApplied.has(j)) return;
        const ra = resolve(m.a), rb = resolve(m.b);
        if ((ra && rb && (fresh.has(m.a) || fresh.has(m.b))) || i === last) {
          merges.push([ra ?? fallback(m.a), rb ?? fallback(m.b)]);
          mergeApplied.add(j);
        }
      });
      const splits = [];
      const movedHere = new Set();
      model.splits.forEach((sp, j) => {
        if (splitStep[j] !== i && !(splitStep[j] === -1 && i === last)) return;
        splits.push({ thing: resolveClass(sp.rep) ?? fallback(sp.rep), attributes: sp.attributes });
        for (const a of sp.attributes) movedHere.add(a);
      });
      const conf = [];
      if (probe) {
        for (const r of reports) for (const t of validatedAnswer(r).things) conf.push({ thing: { report: H(r), id: t.id }, ...CONFIRMATION_PLACEHOLDER });
        for (const k of prevThings) conf.push({ thing: { key: k }, ...CONFIRMATION_PLACEHOLDER });
      } else {
        for (const [tok, c] of confirmations) {
          const t = parseToken(tok);
          let ref = null;
          const k = keyOf.get(tok) ?? (t.known ? t.key : undefined);
          if (!t.known && inAct.has(t.reportId) && (fresh.has(tok) || k === undefined || !prevThings.has(k))) ref = { report: H(t.reportId), id: t.id };
          else if (k !== undefined && prevThings.has(k)) ref = { key: k };
          if (ref) conf.push({ thing: ref, by: c.by, at: c.at });
        }
      }
      const decisions = decisionsFor(st.by, all, relations, conf, merges, splits);
      try {
        value = acceptMappings({
          skeletonBytes: s.skeletonBytes, inventoryBytes: s.inventoryBytes, decisionsBytes: utf8(JSON.stringify(decisions)),
          checked: reports.map((r) => ({ reportBytes: s.reports[r].reportBytes, pasteBytes: s.pastes[s.reports[r].pasteIdx] })),
          previousBytes: prevBytes, knownBytes, terms, at: st.at, checkRelations: false,
        });
      } catch (e) {
        if (!(e instanceof DomainError) && !(e instanceof UsageError)) throw e;
        // The step's own decisions are what a refusal is shown for: a scaffolded key is named by its own act.
        return { error: e, step: { ...st, decisions: all, own }, fresh, keyOf };
      }
      // The keys this act gave its things, for the acts after it.
      const saved = new Map(value.mappings.map((m) => [m.key, m]));
      for (const d of all) {
        if (d.decision !== 'accept') continue;
        const tok = tokenNamedBy(d);
        if (tok === null) continue;
        if (tk.has(d.key)) keyOf.set(tok, d.key);
        else if (!movedHere.has(d.key) && saved.get(d.key)) keyOf.set(tok, saved.get(d.key).about);
      }
      const thingKeys = new Set(value.things.map((t) => t.key));
      for (const [j, m] of model.merges.entries()) {
        if (!mergeApplied.has(j)) continue;
        const ka = keyOf.get(m.a) ?? (parseToken(m.a).known ? parseToken(m.a).key : undefined);
        const kb = keyOf.get(m.b) ?? (parseToken(m.b).known ? parseToken(m.b).key : undefined);
        const k = [ka, kb].find((x) => x !== undefined && thingKeys.has(x));
        if (k !== undefined) { keyOf.set(m.a, k); keyOf.set(m.b, k); }
      }
      values.push(value);
      prevValue = value;
      prevBytes = canonicalBytes(value);
    }
    return { value, bytes: prevBytes, values };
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
  function thingTokenFor(row, failure, model) {
    if ((row.code !== 'E-ACC-UNCONFIRMED' && row.code !== 'E-ACC-THING-ACT') || row.key === null) return null;
    const key = row.key;
    const st = failure.step;
    if (typeKeys().has(key)) {
      // M6: an act may carry decisions on several replies (the scaffold, the whole act): each is read on its own.
      const d = st.decisions.find((x) => x.key === key);
      if (d) return model.find(tokenNamedBy(d));
    }
    for (const [tok, k] of failure.keyOf) if (k === key) return model.find(tok);
    const base = key.replace(/#[0-9]+$/, '');
    for (const sp of model.splits) if ('th:' + sp.attributes[0] === base) return sp.token;
    for (const tok of failure.fresh) {
      const i = model.info(tok);
      if (i && !i.known && i.candidate === base) return model.find(tok);
    }
    if (s.previous && s.previous.things.some((t) => t.key === key)) return model.find(knownToken(key));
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

  function latestValidated() {
    for (let i = s.reports.length - 1; i >= 0; i--) if (current(s.reports[i]) && s.reports[i].report.status === 'validated') return sameReply(i);
    return null;
  }

  function recordSaved(name, bytes) {
    s.savedFiles.push({ name, sha256: sha256Hex(bytes) });
  }

  return {
    state: s, terms,
    openSchema, openPrevious,
    summary, readiness, contractFindings, otherFlags, previousLine, isContract, notAdmitted, items, carried, openKeys, outcomeView, batches,
    promptsStale, reconsiderPending,
    buildPromptSet, activate, checkPaste, buildRepair,
    setName, decide, bulkKeys, acceptAll, setNullEquivalents, reconsider, keepCarried, clearDecision,
    review, confirmThing, clearConfirmation, mergeThings, clearMerge, splitThing, clearSplit, setRelation, rejectThing,
    buildSdd, recordSaved, reviewDetails,
  };
}
