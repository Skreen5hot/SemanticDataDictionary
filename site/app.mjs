// site/app: the view (SDD-operator CV-O1–CV-O3) over site/session.mjs. Reads the clock only for the time of an
// act (acceptance.at at each Accept click) and the download name. No network access of any kind (PR-O2): the
// resources are bundled into the page.
//
// SDD v1.2 (ADR-010): where the browser can open folders, the page works on a project folder (site/project-view.mjs):
// schemas come from the project, each act is recorded in a work session and autosaved, and Save commits the SDD to
// the project. Where it cannot, the page says why and files arrive through file inputs and leave as downloads, as in
// v1.1 (the fallback, prop-005 A4).
//
// Every string copied from an artifact is set as text (never markup) inside an element carrying `data-quoted`
// (RV-O3, RV-O4); every other text is a fixed label or an RV-O1 template.
//
// v0.9 (prop-007 N-4): the input may be a Normalized Source Contract (R-S25). For an admitted one the page shows its
// summary, its readiness line and its findings as rows (PR-O7(b)); none of them disables a control (PR-O7(c)). An input
// that is not admitted opens nothing: no summary, no items, no Build prompt, only its rows (PR-O7(a)).
//
// v0.10 (prop-009): Reconsider and Keep as carried on a carried item, Clear decision on an item decided in this session
// (CV-O2); the stale-prompts notice; R-S35's refusal on save shown in the failing item, with nothing downloaded; Export
// review details beside Save SDD in the single-file page, and the withdrawal notice after a save (CV-O3).
//
// v1.0 (prop-008, PR-O8): things first. Under each validated reply, its things, each block with the type whose referent
// it is and the attributes about it; Confirm assessed, Reject thing, Merge with…, Split… and the Relation chooser;
// Lines per batch; C-S6's refusals about a thing on its block (RV-O4). Locators: harness/UI-CONTRACT.md (v1.0 rows).

import { RESOURCES } from 'sdd:resources';
import {
  createSession, actTime, saveFileName, bulkConfirmText, reviewFileName,
  RECONSIDERING_TEXT, CARRIED_TEXT, STALE_PROMPTS_TEXT, WITHDRAWAL_TEXT, SAVE_REFUSED_TEXT, SAVE_REFUSED_NO_MESSAGE_TEXT, RECONSIDER_NEXT_TEXT,
  SAVE_REFUSED_THING_TEXT, SAVE_REFUSED_THING_NO_MESSAGE_TEXT, SAVE_REFUSED_NO_KEY_TEXT, SAVE_REFUSED_LINK_TEXT,
  replyHeading, REFERENCES_HEADING, LEGACY_REFERENCES_HEADING, CARRIED_HEADING, KEPT_FOR_ACTS_TEXT, START_WITHOUT_NOTE_TEXT, START_WITHOUT_CONFIRM_TEXT,
  thingsHeading, KNOWN_THING_TEXT, aboutRecordHeading, notSaidHeading, ICE_NOTE_TEXT, MERGE_NOTE_TEXT, MERGE_PENDING_TEXT, splitTitle,
  SPLIT_ELSEWHERE_TEXT, CONFIRMED_ELSEWHERE_TEXT, GO_TO_SPLIT_TEXT, GO_TO_CONFIRMATION_TEXT,
  splitFromText, NO_RELATION_TEXT, relationGroupHeadings, RELATION_CLEARED_TEXT, CONFIRMATION_TEXT, REFUSAL_HINT_TEXT,
  RELATION_NOT_CARRIED_TEXT, RELATION_NOTE_TEXT, THING_UNSAVED_TEXT,
  NAME_REQUIRED_TEXT, MERGED_INTO_TEXT, MERGED_FROM_TEXT, SAVE_REFUSED_UNNAMED_TEXT,
} from './session.mjs';
import { createProjectView } from './project-view.mjs';
import {
  cardModel, CONTAINED_HEADING, COLUMNS, DETAILS_SUMMARY, Q, THING_ACTS_NOTE, controlsHeading, text as partsText,
  fieldNames, fieldNameParts, fieldNameList, STRUCTURE_PLANNED, structureSelected, STRUCTURE_LEGEND, ONE_PLANNED_THING, NO_FIELD_IN_SECTION, fieldStatus,
  thingParts, mergeStatus, UNDO_MERGE, UNDO_MERGE_EFFECT, notReadyText, NOT_READY_DIAGNOSTIC_SUMMARY, mergeDialogTitle, MERGE_DIALOG_INTRO,
  choiceFields, inReply, mergeEffect, MERGE_NO_ACCEPT, thingRef, selectedForSaving,
  reopenedDecision, reopenedStatus, undoBlockedText,
} from './card.mjs';
import {
  savedModel, appliesTo as savedCardsApply, savedCardsHeading, relationshipIndexHeading, SAVED_VALUE_TEXT, ACCEPTED_BY_TEXT, CONNECTIONS_HEADING,
  outgoingHeading, incomingHeading, NO_RELATIONSHIPS_TEXT, CONTAINMENT_FIELD_TEXT, ROLE_SUFFIX_TEXT, UNRESOLVED_TEXT, ARROW_TEXT,
  RECORD_CLASS_ROW, REFERENT_ROW, NO_RELATION_LABEL, ACCEPTED_COLUMN, ACCEPTED_BY_TESTID,
} from './saved.mjs';
import { NO_RELATION } from '../src/core/terms.mjs';
import { sourceOf } from '../src/core/carry.mjs';

let session = createSession(RESOURCES);
let S = session.state;
let messageText = '';
let dialog = null; // {n, name}
let thingDialog = null; // v1.0: {kind: 'merge' | 'split', block}
let startDialog = false; // CV-O3 (2026-12-13, OO-8): the confirmation of Start without previous SDD
let returnFocus = null; // CV-O2 (2026-12-13, OO-7): {token, label} of the button a dialog left with Cancel or Escape returns to
let withdrawalNote = false; // CV-O3 (v0.10): the last single-file save rejected a carried acceptance
// CV-O3 (rc.3 UX review): the last save was refused; shown beside Save SDD, with its reason, until the state changes.
let saveRefusal = null; // {session, at: refusalStamp(), place, key, thing, merge, code, message, text, unnamed}
// CV-O3: the notice holds while nothing has changed since the save: no act, save, checked reply or opened file.
const refusalStamp = () => ({ acts: S.acts.length, pastes: S.pastes.length, schema: S.schemaBytes, previous: S.previousBytes, outcome: S.outcome });
const sameStamp = (a, b) => a.acts === b.acts && a.pastes === b.pastes && a.schema === b.schema && a.previous === b.previous && a.outcome === b.outcome;
/** The single-file page's session id (the review details' file name, CV-O3 v0.10): 12 lowercase alphanumerics. */
const newSessionId = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
let pageSession = newSessionId();
/** The view of the last render (CV-O2, 2026-12-19, UAT-3: the Merge dialog reads the review it was opened from). */
let currentView = null;
/**
 * Where focus goes once the next render is done (CV-O2, 2026-12-19, UAT-3): after Merge, the new merge note; after Undo
 * merge, the thing node of the block that showed the merge; after an act on an item, the same control (else the item).
 */
let pendingFocus = null;

// ---------- DOM helpers (text only; no innerHTML anywhere) ----------

function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  return el;
}
const asText = (v) => (typeof v === 'string' ? v : JSON.stringify(v));
/** A merge's id in the page (its two tokens), for the merge note and the refusal's link. */
const mergeId = (a, b) => `${a} ${b}`;
/** A quoted inline element holding artifact text. */
const q = (v, cls) => h('span', { 'data-quoted': true, class: cls ? `q ${cls}` : 'q' }, asText(v));
const qOrDash = (v) => (v === null || v === undefined ? '—' : q(v));
const sep = (list, s) => list.flatMap((x, i) => (i ? [s, x] : [x]));
const $ = (id) => document.getElementById(id);
const fill = (id, ...children) => { const el = $(id); el.replaceChildren(...children.flat(Infinity).filter(Boolean)); return el; };

/**
 * RV-O4: `{code} · {key} · {field or —} · {value or —} · {rule} — {message}`. A row from a contract's validator (v0.9)
 * has `class` too, and its message part is `{class}: {message}`, each part quoted; the tool adds only separators.
 */
function problemRow(row) {
  // CV-O3 (2026-12-18, UAT-1): a row of the save preview carries `data-save-check`.
  return h('div', { 'data-testid': 'problem-row', class: row.saveCheck ? 'problem-row save-check' : 'problem-row', 'data-save-check': row.saveCheck ? true : null },
    sep([qOrDash(row.code), qOrDash(row.key), qOrDash(row.field), qOrDash(row.value), qOrDash(row.rule)], ' · '),
    ' — ', row.class !== undefined ? [qOrDash(row.class), ': '] : null, qOrDash(row.message));
}

/**
 * A flag's value, every leaf quoted: a list item by item, and an object (FL-IDENTITY-CHANGED's `previous` and
 * `current`, v0.9) member by member, each member name quoted beside its value, so that no text is composed from it.
 */
function valueEl(v) {
  if (v === null || v === undefined) return '—';
  if (Array.isArray(v)) return v.length ? sep(v.map(valueEl), ' ') : '—';
  if (typeof v === 'object') {
    const members = Object.entries(v);
    return members.length ? sep(members.map(([k, x]) => h('span', { class: 'flag-field' }, q(k, 'field-name'), ' ', valueEl(x))), ' ') : '—';
  }
  return q(v);
}

function flagEl(flag) {
  const parts = [q(flag.code), qOrDash(flag.key)];
  for (const [k, v] of Object.entries(flag)) {
    if (k === 'code' || k === 'key') continue;
    parts.push(h('span', { class: 'flag-field' }, q(k, 'field-name'), ' ', valueEl(v)));
  }
  return h('li', { 'data-testid': 'flag', class: 'flag' }, sep(parts, ' · '));
}

// ---------- rendering ----------

/**
 * An operator session's opened input: the RV-O1 summary, for a contract its readiness line, its flags, and for a
 * contract `Contract findings ({n})` with one RV-O4 row per finding (PR-O7(b)). Nothing for an input not admitted.
 */
function inventoryParts(op) {
  const summary = op.summary();
  if (summary === null) return [];
  const readiness = op.readiness();
  const findings = op.contractFindings();
  const flags = op.otherFlags();
  return [
    h('p', { 'data-testid': 'summary', class: 'summary' }, summary),
    readiness ? h('p', { 'data-testid': 'readiness', class: 'readiness' }, readiness) : null,
    flags.length ? h('ul', { class: 'flags' }, flags.map(flagEl)) : null,
    findings ? h('div', { 'data-testid': 'contract-findings', class: 'findings' },
      h('h4', {}, findings.heading),
      findings.rows.length ? h('div', { class: 'rows' }, findings.rows.map(problemRow)) : null) : null,
  ];
}

function renderInventory(view) {
  const inv = S.inventory;
  const out = [];
  const prev = session.previousLine();
  if (prev) {
    out.push(h('p', { class: 'note', 'data-testid': 'previous', tabindex: '-1' }, 'Previous SDD open: ', qOrDash(prev.name), ', ',
      `${prev.m} mapping(s), ${prev.o} open, ${prev.r} retired.`));
    // CV-O3, RV-O4 (2026-12-13): the binding refusal's row, directly after the previous-SDD line.
    const o = view ? view.o : session.outcomeView();
    if (o && o.previousRows) out.push(o.previousRows.map(problemRow), view && o.previousRows.some((r) => r.saveCheck) ? previewNoteEl(view.cm.note) : null);
  }
  if (inv) out.push(inventoryParts(session));
  if (S.plan) out.push(renderPlan(S.plan));
  if (inv && (inv.objectTypes.length || inv.attributes.length)) out.push(renderSource(inv));
  fill('inventory', out);
}

function renderPlan(plan) {
  const list = (id, title, keys) => h('div', { class: 'plan-list' },
    h('h4', {}, `${title} (${keys.length})`),
    h('ul', { 'data-testid': id }, keys.map((k) => h('li', {}, q(k)))));
  return h('div', { 'data-testid': 'plan', class: 'plan' },
    h('h3', {}, 'Rerun plan'),
    h('p', { class: 'note' }, 'Unchanged mappings are carried with their original records. Changed and added slots go into the next prompt.'),
    h('div', { class: 'plan-grid' },
      list('plan-unchanged', 'Unchanged', plan.unchanged), list('plan-changed', 'Changed', plan.changed),
      list('plan-added', 'Added', plan.added), list('plan-removed', 'Removed', plan.removed)),
    plan.flags.length ? h('ul', { class: 'flags' }, plan.flags.map(flagEl)) : null);
}

/**
 * The opened input's types and attributes, as source text (RV-O3). A Jira attribute shows its `type`; a contract's
 * (v0.9) its slot kind and `valueKind`, and a reference's `target` or a containment's `child`. The heading names the
 * schema by its `schemaName`, a contract by its `contractId`.
 */
function renderSource(inv) {
  const attrsOf = (t) => inv.attributes.filter((a) => a.owner === t.key);
  const contract = inv.source.format === 'nsc/1.0';
  const kindOf = (a) => (contract ? [q(a.kind), ' ', q(a.valueKind)] : q(a.type));
  const toOf = (a) => a.target ?? (contract ? a.child : null);
  return h('section', { 'aria-label': 'From the source schema', class: 'source' },
    h('h3', {}, 'From the source schema'),
    h('p', {}, qOrDash(contract ? inv.source.contractId : inv.source.schemaName)),
    h('ul', { class: 'source-types' }, inv.objectTypes.map((t) => h('li', {},
      h('div', {}, q(t.name, 'name'), ' ', q(t.key, 'key')),
      t.description ? h('div', { class: 'desc' }, q(t.description)) : null,
      h('ul', {}, attrsOf(t).map((a) => h('li', {},
        q(a.name, 'name'), ' ', kindOf(a), toOf(a) ? [' → ', q(toOf(a))] : null,
        a.description ? [' ', q(a.description, 'desc')] : null)))))));
}

function renderBatches() {
  const { prompts, warnings } = session.batches();
  fill('batches',
    session.promptsStale() ? h('p', { 'data-testid': 'prompts-stale', class: 'note stale' }, STALE_PROMPTS_TEXT) : null,
    prompts.map((p) => {
      const repair = p.kind === 'repair';
      return h('div', { 'data-testid': 'batch', class: repair ? 'batch repair' : 'batch' },
        repair ? [h('span', { class: 'tag' }, `Repair prompt, round ${p.round}`), ' · '] : null,
        h('span', { class: 'batch-label' }, `Batch ${p.index} of ${p.count}`),
        ' · ',
        h('code', { class: 'hash', title: 'sha256 (first 8 hex characters)' }, p.sha256.slice(0, 8)),
        ' · ',
        h('span', { class: 'bytes' }, `${p.bytes.length} bytes`),
        ' ',
        h('button', { type: 'button', onclick: () => copyPrompt(p.id) }, repair ? 'Copy repair prompt' : 'Copy prompt'));
    }),
    warnings.map((w) => h('div', { 'data-testid': 'prompt-warning', class: 'prompt-warning' },
      sep([q(w.code), q(w.key), ...(w.code === 'W-PROMPT-LINES'
        ? [h('span', {}, q(w.lines), ' lines'), h('span', {}, 'lines per batch ', q(w.maxLines))]
        : [h('span', {}, q(w.bytes), ' bytes'), h('span', {}, 'budget ', q(w.budget))])], ' · '))));
}

function renderOutcome(o, view) {
  const saveRows = view ? view.o.saveRows : [];
  if (!o && !saveRows.length) { fill('outcome'); return o; }
  fill('outcome',
    o && o.status ? h('p', { 'data-testid': 'status', class: o.report.status === 'validated' ? 'status ok' : 'status bad' }, o.status) : null,
    o && o.rows.length ? h('div', { class: 'rows' }, o.rows.map(problemRow)) : null,
    // CV-O3 (2026-12-18): a row of the save preview with no place of its own, with the preview note.
    saveRows.length ? h('div', { class: 'rows' }, saveRows.map(problemRow), previewNoteEl(view.cm.note)) : null,
    // CV-O3 (2026-12-13, OO-8): a Build prompt refused for a previous SDD of another source offers a way on.
    session.canStartWithoutPrevious() ? h('div', { 'data-testid': 'start-without-previous-note', class: 'note' }, START_WITHOUT_NOTE_TEXT, ' ',
      h('button', { type: 'button', onclick: onStartWithout }, 'Start without previous SDD')) : null,
    o && o.canRepair ? h('button', { type: 'button', onclick: onRepair }, 'Build repair prompt') : null);
  return o;
}

const FIELDS = ['recordClass', 'referentClass', 'iceClass', 'relation'];
/** View-only (no session state, no act): Null-equivalents text typed and not yet committed, by item key. */
const neTyped = new Map();

/**
 * One item of an operator session `op`. `marks` (project mode, prop-006 §3): a ✓, ✗ or ○ before the key and the
 * word `undecided` on an undecided item, so a border color is never the only sign; the single-file page keeps the
 * v1.1 rendering. `readOnly`: no acts (an opened SDD's review, prop-006 §2).
 */
function itemEl(op, it, { readOnly = false, itemRows = new Map(), marks = false, nameFor = null, relLine = null } = {}) {
  const m = it.mapping || (it.decision && it.decision.carried ? it.decision.record : null);
  const d = it.decision ? it.decision.decision : null;
  const by = q(it.decision?.by ?? '—');
  // CV-O2 (v0.10): a carried acceptance being reconsidered, or whose decision in this session was cleared, says that it
  // is what will be saved; otherwise the decision and its name.
  const decisionText = !it.decision ? []
    : it.decision.carried && it.reopened ? P(reopenedDecision(it.reopened, it.decision.by, saveLabel()))
      : it.decision.carried && it.decision.cleared ? [CARRIED_TEXT[0], by, CARRIED_TEXT[1]]
        : it.decision.carried && it.decision.reconsidered ? [RECONSIDERING_TEXT[0], by, RECONSIDERING_TEXT[1]]
          : [d === 'accept' ? 'Accepted by ' : 'Rejected by ', by];
  const acts = readOnly ? [] : [
    it.canDecide ? h('button', { type: 'button', class: 'accept', ...needsName(nameFor), onclick: () => act(it.key, 'accept') }, 'Accept') : null,
    it.canDecide ? h('button', { type: 'button', class: 'reject', ...needsName(nameFor), onclick: () => act(it.key, 'reject') }, 'Reject') : null,
    it.canReconsider ? h('button', { type: 'button', onclick: () => itemAct('reconsider', it.key) }, 'Reconsider') : null,
    it.canKeep ? h('button', { type: 'button', onclick: () => itemAct('keepCarried', it.key) }, 'Keep as carried') : null,
    it.canClear ? h('button', { type: 'button', onclick: () => itemAct('clearDecision', it.key) }, 'Clear decision') : null,
    it.canDecide && it.kind === 'attribute' ? h('label', { class: 'ne' }, 'Null-equivalents ',
      h('input', { type: 'text', 'aria-label': 'Null-equivalents', autocomplete: 'off', spellcheck: 'false', placeholder: 'e.g. N/A, -',
        // V-O1 (2026-12-13, W-PRO1-Δ24, Δ25, W-PRJ-Δ15): one act per committed entry: the field's change (leaving it
        // with Tab or a click, or Enter), at the time of that commit, with the name in Your name then. Typing records
        // nothing and changes no session state; what is typed and not yet committed is kept by the view only, so that a
        // re-render does not lose it. Each committed entry is its own act; entries are never folded together.
        value: neTyped.get(it.key) ?? it.nullEquivalentsText,
        oninput: (e) => { neTyped.set(it.key, e.target.value); },
        onchange: (e) => { neTyped.delete(it.key); doAct('setNullEquivalents', it.key, e.target.value, actTime(new Date())); } })) : null,
  ].filter(Boolean);
  return h('div', { 'data-testid': 'item', 'data-key': it.key, class: `item ${it.reopened ? 'reopened' : d ?? 'undecided'}${it.reconsidered ? ' reconsidered' : ''}`, 'data-undecided': marks && !d ? true : null,
    'data-reconsidered': it.reconsidered ? true : null, 'data-reopened': it.reopened ? it.reopened.kind : null, tabindex: marks ? '-1' : null },
    // CV-O4 (2026-12-19, UAT-2, UAT2-Q5): in the review of a saved SDD, a reference or containment item shows first its
    // relationship row's text, built from the relation the item shows, with the same links.
    relLine && (it.kind === 'reference' || it.kind === 'containment') ? relLine(it.key, it.kind, m ? m.relation : undefined, itemSource(op, it)) : null,
    h('div', { class: 'item-head' },
      marks ? h('span', { class: `mark ${it.reopened ? 'reopened' : d ?? 'undecided'}`, 'aria-hidden': 'true' }, it.reopened ? '○' : d === 'accept' ? '✓' : d === 'reject' ? '✗' : '○') : null,
      q(it.key, 'key'), ' ', q(it.kind, 'kind'),
      // CV-O2 (v0.10): an undecided item reads `undecided` (in the single-file page too, e.g. after Clear decision).
      !d && (marks || !readOnly) ? h('span', { class: 'undecided-label', 'data-testid': 'undecided' }, 'undecided') : null,
      marks && it.decision && it.decision.carried ? h('span', { class: 'carried', 'data-testid': 'carried' }, 'carried from the previous SDD') : null,
      h('span', { 'data-testid': 'decision', class: 'decision' }, decisionText)),
    m ? h('div', { role: 'region', 'aria-label': "From the LLM's reply", class: 'reply' },
      h('div', { class: 'reply-label' }, "From the LLM's reply"),
      FIELDS.filter((f) => typeof m[f] === 'string' || (f === 'iceClass' && m[f] === null)).map((f) => {
        // RV-O1 (v0.5): a null iceClass is shown with a fixed text, never as an empty or missing field.
        if (m[f] === null) return h('div', { class: 'field', 'data-testid': 'none-asserted' }, q(f, 'field-name'), ' — none asserted');
        const label = op.terms.label(m[f]);
        return h('div', { class: 'field' }, q(f, 'field-name'), ' ', q(m[f]), label ? [' ', q(label, 'label')] : null);
      }),
      typeof m.rationale === 'string' ? h('p', { 'data-quoted': true, class: 'q rationale' }, m.rationale) : null) : null,
    it.notCarried ? h('p', { 'data-testid': 'relation-not-carried', class: 'note' }, RELATION_NOT_CARRIED_TEXT[0], q(it.notCarried.key),
      RELATION_NOT_CARRIED_TEXT[1], q(it.notCarried.curie), RELATION_NOT_CARRIED_TEXT[2], q(it.notCarried.label ?? '—'), RELATION_NOT_CARRIED_TEXT[3]) : null,
    relationEl(op, it, readOnly),
    acts.length ? h('div', { class: 'acts' }, acts) : null,
    (itemRows.get(it.key) || []).map((row) => [problemRow(row),
      row.code === 'E-ACC-ABOUT' ? h('p', { 'data-testid': 'refusal-hint', class: 'note' }, REFUSAL_HINT_TEXT) : null]));
}

/** The C-S6 `source` of an item's slot in its session's inventory, or null (UAT-2: an item's ends for a key the SDD does not map). */
function itemSource(op, it) {
  try { return it.slot && op.state && op.state.inventory ? sourceOf(it.slot, op.state.inventory).source : null; } catch { return null; }
}

/** CV-O2 (v1.0, SDD R-S42): the Relation chooser, on an attribute about a thing other than its owning type's referent. */
function relationEl(op, it, readOnly) {
  const r = it.relation;
  if (!r) return null;
  const cleared = r.cleared ? h('p', { 'data-testid': 'relation-cleared', class: 'note' }, RELATION_CLEARED_TEXT[0], q(it.key), RELATION_CLEARED_TEXT[1]) : null;
  if (!r.groups) return cleared;
  const note = r.unchecked ? h('p', { 'data-testid': 'relation-note', class: 'note' },
    RELATION_NOTE_TEXT[0], q(r.effective), RELATION_NOTE_TEXT[1], q(op.terms.label(r.effective) ?? '—'), RELATION_NOTE_TEXT[2]) : null;
  if (readOnly) return [cleared, note];
  const heads = relationGroupHeadings(r.groups.a.length, r.groups.b.length, r.groups.c.length);
  const opt = (c) => {
    const o = h('option', { value: c }, `${c} (${op.terms.label(c) ?? '—'})`);
    if (c === r.effective) o.selected = true;
    return o;
  };
  const none = h('option', { value: '' }, NO_RELATION_TEXT);
  if (r.effective === null) none.selected = true;
  const select = h('select', { 'aria-label': 'Relation', onchange: (e) => thingAct('setRelation', it.key, e.target.value) },
    none, [r.groups.a, r.groups.b, r.groups.c].map((list, i) => h('optgroup', { label: heads[i] }, list.map(opt))));
  return [h('label', { class: 'relation' }, 'Relation ', select), cleared, note];
}

// ---------- the mapping card (CV-O2, CV-O3, 2026-12-18, UAT-1; site/card.mjs; UI-CONTRACT *UAT-1, the mapping card*) ----------

/** Parts of site/card.mjs as nodes: fixed text as text, every quoted part a quoted element (RV-O3). */
const P = (parts) => (parts === null || parts === undefined ? null
  : (Array.isArray(parts) ? parts.flat(Infinity) : [parts]).filter((x) => x !== null && x !== undefined && x !== false).map((x) => (typeof x === 'string' ? x : q(x.q))));
/** A Go to link: brings its target into view and focuses it; an item's details open (CV-O2). It records no act. */
const goLink = (label, target, testid) => h('a', { href: '#', 'data-testid': testid, onclick: (e) => { e.preventDefault(); goTo(target); } }, P(label));
const goToKey = (key, testid) => goLink(['Go to ', Q(key)], { key }, testid);
/** View-only: the items whose details are open (CV-O2: closed by default; kept open across re-renders; no session state). */
const detailsOpen = new Set();
/**
 * View-only (CV-O2, 2026-12-19, UAT-3): the items whose review is open, the thing blocks whose details are open (by
 * `{report} {token}`) and the merges whose details are open (by merge id). Closed when first shown; an open one stays
 * open across acts and previews until it is closed. No session state: opening or closing records nothing.
 */
const reviewOpen = new Set();
const thingDetailsOpen = new Set();
const mergeDetailsOpen = new Set();
/** A `<details>` whose open state is kept in `set` under `key` across renders. */
const keptDetails = (set, key, attrs, ...children) => h('details', { ...attrs, open: set.has(key) ? true : null,
  ontoggle: (e) => { if (e.target.open) set.add(key); else set.delete(key); } }, ...children);
/** An id for an element of an item (its effect lines), from its key (which may hold spaces). */
const idFor = (prefix, key, k = '') => `${prefix}-${encodeURIComponent(key)}${k ? `-${k}` : ''}`;
/**
 * CV-O2 (2026-12-19, UAT-3): opens an item's review (and, for Go to, its details), brings the item into view and
 * focuses it. Records nothing.
 */
function openItem(key, { details = false } = {}) {
  const el = [...document.querySelectorAll('[data-testid="item"]')].find((x) => x.getAttribute('data-key') === key);
  if (!el) return null;
  const rv = el.querySelector(':scope > [data-testid="item-review"]');
  if (rv) { rv.open = true; reviewOpen.add(key); }
  if (details) {
    const det = el.querySelector('[data-testid="item-details"]');
    if (det) { det.open = true; detailsOpen.add(key); }
  }
  el.setAttribute('tabindex', '-1');
  el.scrollIntoView({ block: 'center' });
  el.focus();
  return el;
}
const previewNoteEl = (note) => (note ? h('p', { 'data-testid': 'preview-note', class: 'note preview-note' }, note) : null);

/** CV-O2: the comparison, one row per decided value, three columns (LLM recommends, Previous SDD, Selected for saving). */
function valuesEl(m) {
  return h('table', { 'data-testid': 'values', class: 'values' },
    h('thead', {}, h('tr', {}, h('td', {}), COLUMNS.map(([c, label]) => h('th', { scope: 'col', 'data-column': c, class: `col-${c}` }, label)))),
    h('tbody', {}, m.rows.map((r) => h('tr', { 'data-testid': 'value-row', 'data-row': r.row },
      h('th', { scope: 'row' }, r.name),
      COLUMNS.map(([c]) => h('td', { 'data-column': c, class: `col-${c}` },
        h('div', { 'data-testid': 'value', class: 'value' }, P(r[c].value)),
        r[c].source ? h('div', { 'data-testid': 'value-source', class: 'value-source' }, P(r[c].source)) : null))))));
}

/** CV-O2: a reference's or containment's relation line, and the class line of each end type, with Go to. */
function lineEl(m) {
  if (!m.line) return null;
  return [relationLineEl(m), endTypesEl(m)];
}
const relationLineEl = (m) => (m.line ? h('p', { 'data-testid': 'relation-line', class: 'relation-line' }, P(m.line.text)) : null);
/** CV-O2 (2026-12-19, UAT-3): the lines under the relation line, with their links: in the item's review. */
const endTypesEl = (m) => (m.line ? m.line.ends.map((e) => h('p', { 'data-testid': 'end-type', 'data-key': e.key, class: 'end-type' }, P(e.text), ' ', goToKey(e.key, 'go-to-type'))) : null);

/** CV-O3: the save outcome on an item, the preview note last. */
function itemOutcomeEl(o) {
  if (!o) return null;
  const r = o.recovery, rel = o.related;
  return h('div', { 'data-testid': 'item-outcome', class: 'item-outcome' },
    // UI-CONTRACT *The item's outcome*: the head carries its link (D4's `Go to {key}`); `recovery` holds its heading as
    // its own text, then step 1 and step 2 as children; step 2 holds its first sentence, then its options.
    h('p', { 'data-testid': 'outcome-head', class: 'outcome-head' }, P(o.head), o.link ? [' ', goToKey(o.link, 'outcome-link')] : null),
    o.cause ? h('p', { 'data-testid': 'blocked-cause' }, P(o.cause)) : null,
    r ? h('div', { 'data-testid': 'recovery', class: 'recovery' },
      r.heading,
      h('p', { 'data-testid': 'recovery-review' }, P(r.review), ' ', goToKey(r.link, 'recovery-link')),
      h('div', { 'data-testid': 'recovery-decide' }, P(r.decide),
        r.options.length ? h('ul', {}, r.options.map((x) => h('li', { 'data-testid': 'recovery-option', 'data-option': x.option }, P(x.text)))) : null)) : null,
    rel ? h('div', { 'data-testid': 'related-blocks', class: 'related-blocks' },
      h('p', {}, rel.heading),
      h('ul', {}, rel.blocks.map((b) => h('li', { 'data-testid': 'related-block', 'data-key': b.key }, P(b.text), ' ', goToKey(b.key, 'related-link')))),
      h('p', { 'data-testid': 'related-note' }, rel.note)) : null,
    o.message ? h('p', { 'data-testid': 'outcome-message' }, P(o.message)) : null,
    o.hint ? h('p', { 'data-testid': 'refusal-hint', class: 'note' }, REFUSAL_HINT_TEXT) : null,
    previewNoteEl(o.note));
}

/** CV-O2: the details of an item, closed by default: keys, terms, the reply's own fields, provenance, the save check's row. */
function detailsEl(op, it, m, saveRows) {
  const d = m.details;
  const raw = (v) => (v === null || v === undefined ? '—' : P(v));
  const el = h('details', { 'data-testid': 'item-details', class: 'item-details', open: detailsOpen.has(it.key) ? true : null,
    ontoggle: (e) => { if (e.target.open) detailsOpen.add(it.key); else detailsOpen.delete(it.key); } },
  h('summary', {}, DETAILS_SUMMARY),
  // CV-O2 Details, RV-O1 (S-Q1, 2026-12-18; UI-CONTRACT Details): one fixed line each, in this order, each a detail-line;
  // every value one quoted element as the artifact holds it (`null` included), `—` unquoted for a cell with no value.
  // Until this revision the key had an unlisted label and the previous SDD's mapping was one sentence that dropped members.
  h('p', { class: 'detail', 'data-testid': 'detail-line' }, 'Key: ', q(it.key, 'key')),
  d.ends.map(([name, v]) => h('p', { class: 'detail', 'data-testid': 'detail-line' }, name, ': ', raw(v))),
  d.raw.map((x) => h('p', { class: 'detail', 'data-testid': 'detail-line' }, x.name, ': LLM recommends ', raw(x.llm), ' · Previous SDD ', raw(x.previous), ' · Selected for saving ', raw(x.selected))),
  d.reply ? h('p', { class: 'detail', 'data-testid': 'detail-line' }, 'Reply ', q(d.reply.sha, 'hash'), ' · batch ', q(d.reply.batch), ' · round ', q(d.reply.round)) : null,
  // CV-O2 Details (the orchestrator's direction, 2026-12-18): only `{value}` is a quoted element; `{object}.{member}` is
  // template text.
  d.previous.map(([o, k, v]) => h('p', { class: 'detail', 'data-testid': 'detail-line' }, `Previous SDD ${o}.${k}: `, P(v))),
  replyRegionEl(op, it),
  saveRows.map(problemRow));
  return el;
}

// ---------- UAT-2 (2026-12-19): what a saved SDD records, in cards (CV-O4; UI-CONTRACT UAT-2) ----------

/** The bundled term list's index, for the saved view (read from the SDD's bytes and the term list alone). */
let savedTermsIndex = null;
const savedTerms = () => (savedTermsIndex ??= createSession(RESOURCES).terms);

/** A value in a saved details line, as UAT-1's details write it: a class or relation as `{curie} ({label})`, two quoted elements; anything else quoted, as held. */
function savedHeldEl(v) {
  if (v === NO_RELATION) return [q(v), ` (${NO_RELATION_LABEL})`];
  const l = typeof v === 'string' ? savedTerms().label(v) : null;
  return l ? [q(v), ' (', q(l), ')'] : q(typeof v === 'string' ? v : JSON.stringify(v));
}
const savedLine = (...parts) => h('p', { class: 'detail', 'data-testid': 'detail-line' }, ...parts);
/** `Saved {object}.{member}: {value}` lines, in the order the SDD holds the members; `{object}.{member}` is template text. */
const savedMembers = (prefix, obj) => (obj && typeof obj === 'object' ? Object.entries(obj).map(([k, v]) => savedLine(`${prefix}.${k}: `, savedHeldEl(v))) : []);
const savedLabelEl = (c) => { const l = savedTerms().label(c); return q(l ?? c ?? '—'); };

/** CV-O4: a node's name (its `source.name`; `{name} ({key})` when two type mappings share it), quoted. */
const nodeNameEl = (n) => (n.dup ? [q(n.name), ' (', q(n.key), ')'] : q(n.name));

/** Brings a saved card into view and focuses it, as Go to links do (CV-O3); it records nothing. */
function focusSavedCard(key) {
  const el = [...document.querySelectorAll('[data-testid="saved-card"]')].find((x) => x.getAttribute('data-key') === key);
  if (!el) return;
  // Its start, so its title is in view even when the card is taller than the window (its scroll-margin keeps it clear).
  el.scrollIntoView({ block: 'start' });
  el.focus({ preventScroll: true });
}

/** An end: a link to its node's card, or, unresolved, `{key} (not resolved: this SDD has no type mapping for it)` and no link. */
function relEndEl(end, which) {
  if (end.node) {
    return h('a', { href: '#', class: 'rel-end', 'data-testid': 'rel-end', 'data-end': which, 'data-node': end.node.key,
      onclick: (e) => { e.preventDefault(); focusSavedCard(end.node.key); } }, nodeNameEl(end.node));
  }
  return h('span', { class: 'rel-end unresolved', 'data-testid': 'rel-end', 'data-end': which, 'data-unresolved': true, 'data-node': end.key ?? '' },
    q(end.key ?? '—'), UNRESOLVED_TEXT);
}

/** `{field}: {source} → {relation} → {target}{suffix}` (CV-O4): names, labels and keys quoted; the rest is the page's. */
function relTextEl(row) {
  const rel = row.relation === NO_RELATION ? NO_RELATION_LABEL : savedLabelEl(row.relation);
  return h('p', { class: 'rel-text', 'data-testid': 'rel-text' },
    row.kind === 'containment' ? CONTAINMENT_FIELD_TEXT : q(row.field ?? '—'), ': ',
    relEndEl(row.from, 'source'), ARROW_TEXT, rel, ARROW_TEXT, relEndEl(row.to, 'target'),
    row.suffix !== null ? [ROLE_SUFFIX_TEXT[0], q(row.suffix), ROLE_SUFFIX_TEXT[1]] : null);
}

/** `Accepted by`: `{name}, {at}`, exactly as the SDD's `acceptance` holds them. */
const acceptedByEl = (a) => h('span', { class: ACCEPTED_BY_TESTID, 'data-testid': ACCEPTED_BY_TESTID }, a ? [q(a.by ?? '—'), ', ', q(a.at ?? '—')] : '—');

/** A relationship row, the same on a card and in the index: its text, Accepted by and its own details. */
function relRowEl(row) {
  const m = row.mapping;
  const s = m.source ?? {};
  const ref = row.kind === 'reference';
  return h('div', { class: 'rel-row', 'data-testid': 'rel-row', 'data-key': row.key, 'data-kind': row.kind },
    relTextEl(row), acceptedByEl(m.acceptance),
    h('details', { class: 'item-details', 'data-testid': 'rel-details' }, h('summary', {}, DETAILS_SUMMARY),
      savedLine('Key: ', q(row.key, 'key')),
      ref ? [savedLine('Owner: ', savedHeldEl(s.owner)), savedLine('Target: ', savedHeldEl(s.target))]
        : [savedLine('Child: ', savedHeldEl(s.child)), savedLine('Container: ', savedHeldEl(s.container))],
      !ref && 'selector' in s ? savedLine('Selector: ', savedHeldEl(s.selector)) : null,
      !ref && 'attribute' in s ? savedLine('Attribute: ', savedHeldEl(s.attribute)) : null,
      savedLine('Saved relation: ', savedHeldEl(m.relation)),
      savedMembers('Saved provenance', m.provenance), savedMembers('Saved acceptance', m.acceptance)));
}

/** A saved card (CV-O4): no control, only the end links and the details. */
function savedCardEl(n, M) {
  const m = n.mapping;
  const t = n.thing;
  const out = M.outgoing(n.key), inc = M.incoming(n.key);
  const valueRow = (row, name, value) => h('tr', { 'data-testid': 'saved-value-row', 'data-row': row },
    h('th', { scope: 'row' }, name),
    h('td', { 'data-column': 'saved' }, h('span', { 'data-testid': 'saved-value' }, value)),
    h('td', { 'data-column': ACCEPTED_COLUMN }, acceptedByEl(m.acceptance)));
  return h('div', { class: 'saved-card', 'data-testid': 'saved-card', 'data-key': n.key, tabindex: '-1' },
    h('h4', { class: 'saved-card-title', 'data-testid': 'saved-card-title' }, nodeNameEl(n)),
    h('table', { class: 'saved-values', 'data-testid': 'saved-values' },
      h('thead', {}, h('tr', {}, h('td', {}), h('th', { 'data-column': 'saved', scope: 'col' }, SAVED_VALUE_TEXT), h('th', { 'data-column': ACCEPTED_COLUMN, scope: 'col' }, ACCEPTED_BY_TEXT))),
      h('tbody', {},
        valueRow('recordClass', RECORD_CLASS_ROW, savedLabelEl(m.recordClass)),
        valueRow('referent', REFERENT_ROW, [t ? q(t.label) : '—', ' (', savedLabelEl(m.referentClass), ')']))),
    h('div', { class: 'connections', 'data-testid': 'connections' },
      h('h5', { 'data-testid': 'connections-heading' }, CONNECTIONS_HEADING),
      out.length ? h('div', { 'data-testid': 'outgoing' }, h('h6', {}, outgoingHeading(out.length)), out.map(relRowEl)) : null,
      inc.length ? h('div', { 'data-testid': 'incoming' }, h('h6', {}, incomingHeading(inc.length)), inc.map(relRowEl)) : null,
      !out.length && !inc.length ? h('p', { 'data-testid': 'no-relationships' }, NO_RELATIONSHIPS_TEXT) : null),
    h('details', { class: 'item-details', 'data-testid': 'saved-card-details' }, h('summary', {}, DETAILS_SUMMARY),
      savedLine('Key: ', q(n.key, 'key')),
      savedLine('Saved recordClass: ', savedHeldEl(m.recordClass)), savedLine('Saved referentClass: ', savedHeldEl(m.referentClass)),
      savedMembers('Saved provenance', m.provenance), savedMembers('Saved acceptance', m.acceptance),
      t ? [savedLine('Saved thing key: ', savedHeldEl(t.key)), savedLine('Saved thing class: ', savedHeldEl(t.class)), savedLine('Saved thing label: ', savedHeldEl(t.label)),
        savedMembers('Saved thing acceptance', t.acceptance),
        t.confirmation === null || t.confirmation === undefined ? savedLine('Saved thing confirmation: ', q('null')) : savedMembers('Saved thing confirmation', t.confirmation)] : null));
}

/**
 * The saved view of an opened SDD (CV-O4, **What a saved SDD records, in cards**), or null for an SDD of an earlier
 * version (UAT2-Q2): {sections: the saved cards, then the relationship index; relLine(key, kind, relation, source): the
 * row text a review item shows as its first line (UAT2-Q5)}. Built from the SDD's value and the term list alone.
 */
function savedView(sdd) {
  if (!savedCardsApply(sdd)) return null;
  const M = savedModel(sdd, savedTerms());
  return {
    sections: [
      h('section', { class: 'saved-cards', 'data-testid': 'saved-cards' },
        h('h3', { 'data-testid': 'saved-cards-heading' }, savedCardsHeading(M.nodes.length)), M.nodes.map((n) => savedCardEl(n, M))),
      h('section', { class: 'relationship-index', 'data-testid': 'relationship-index' },
        h('h3', { 'data-testid': 'relationship-index-heading' }, relationshipIndexHeading(M.rows.length)), M.rows.map(relRowEl)),
    ],
    relLine: (key, kind, relation, source) => relTextEl(M.rowFor(key, kind, relation, source)),
  };
}

/** The fields of the LLM's reply for an item, as source text (RV-O1 v0.5), with its rationale. */
function replyRegionEl(op, it) {
  const m = it.mapping || (it.decision && it.decision.carried ? it.decision.record : null);
  if (!m) return null;
  return h('div', { role: 'region', 'aria-label': "From the LLM's reply", class: 'reply' },
    h('div', { class: 'reply-label' }, "From the LLM's reply"),
    FIELDS.filter((f) => typeof m[f] === 'string' || (f === 'iceClass' && m[f] === null)).map((f) => {
      if (m[f] === null) return h('div', { class: 'field', 'data-testid': 'none-asserted' }, q(f, 'field-name'), ' — none asserted');
      const label = op.terms.label(m[f]);
      return h('div', { class: 'field' }, q(f, 'field-name'), ' ', q(m[f]), label ? [' ', q(label, 'label')] : null);
    }),
    typeof m.rationale === 'string' ? h('p', { 'data-quoted': true, class: 'q rationale' }, m.rationale) : null);
}

/**
 * CV-O2 (2026-12-18): one item, the one authoritative set of controls for its key. 2026-12-19 (UAT-3, *The mapping
 * review*): in view, its title, relation line, decision, the Relation chooser and its texts, the null-equivalents entry,
 * `Decide this {kind} only` with its controls, the check's rows and its outcome; in its review (a `<details>` whose summary
 * is the title, closed when first shown, kept open across renders until closed): the comparison, the end-type lines, the
 * effect line of each present control (each control's accessible description) and the item's details.
 */
function cardItemEl(op, it, opts) {
  const { cm, marks = false, nameFor = null, itemRows = new Map() } = opts;
  const m = cm.items.get(it.key);
  const d = it.decision ? it.decision.decision : null;
  const by = q(it.decision?.by ?? '—');
  // CV-O3 (2026-12-20, Q-M8-13, option A): a carried item that a merge or split reopens reads `Open after …`.
  const decisionText = !it.decision ? []
    : it.decision.carried && it.reopened ? P(reopenedDecision(it.reopened, it.decision.by, saveLabel()))
      : it.decision.carried && it.decision.cleared ? [CARRIED_TEXT[0], by, CARRIED_TEXT[1]]
        : it.decision.carried && it.decision.reconsidered ? [RECONSIDERING_TEXT[0], by, RECONSIDERING_TEXT[1]]
          : [d === 'accept' ? 'Accepted by ' : 'Rejected by ', by];
  const rows = (itemRows.get(it.key) || []).filter((r) => !(opts.notReady && r.saveCheck));
  const saveRows = rows.filter((r) => r.saveCheck);
  const checkRows = rows.filter((r) => !r.saveCheck);
  const effId = (k) => idFor('effect', it.key, k);
  const eff = (k) => (m.effects[k] ? h('p', { 'data-testid': 'effect', 'data-for': k, id: effId(k), class: 'effect' }, P(m.effects[k])) : null);
  /** A control's attributes: its accessible description names its effect line, and the name-required text while disabled. */
  const described = (k, extra = {}) => {
    const ids = [m.effects[k] ? effId(k) : null, extra['aria-describedby'] ?? null].filter(Boolean);
    return { ...extra, 'aria-describedby': ids.length ? ids.join(' ') : null };
  };
  const present = [];
  const ctl = (k, make) => { present.push(k); return make(); };
  const controls = [
    it.canDecide ? ctl('accept', () => h('button', { type: 'button', class: 'accept', ...described('accept', needsName(nameFor)), onclick: () => act(it.key, 'accept') }, 'Accept')) : null,
    it.canDecide ? ctl('reject', () => h('button', { type: 'button', class: 'reject', ...described('reject', needsName(nameFor)), onclick: () => act(it.key, 'reject') }, 'Reject')) : null,
    it.canReconsider ? ctl('reconsider', () => h('button', { type: 'button', class: 'secondary', ...described('reconsider'), onclick: () => itemAct('reconsider', it.key, 'Reconsider') }, 'Reconsider')) : null,
    it.canKeep ? ctl('keep', () => h('button', { type: 'button', class: 'secondary', ...described('keep'), onclick: () => itemAct('keepCarried', it.key, 'Keep as carried') }, 'Keep as carried')) : null,
    it.canClear ? ctl('clear', () => h('button', { type: 'button', ...described('clear'), onclick: () => itemAct('clearDecision', it.key, 'Clear decision') }, 'Clear decision')) : null,
    it.canDecide && it.kind === 'attribute' ? h('label', { class: 'ne' }, 'Null-equivalents ',
      h('input', { type: 'text', 'aria-label': 'Null-equivalents', autocomplete: 'off', spellcheck: 'false', placeholder: 'e.g. N/A, -',
        // V-O1 (2026-12-13): one act per committed entry; typing records nothing (see itemEl).
        value: neTyped.get(it.key) ?? it.nullEquivalentsText,
        oninput: (e) => { neTyped.set(it.key, e.target.value); },
        onchange: (e) => { neTyped.delete(it.key); doAct('setNullEquivalents', it.key, e.target.value, actTime(new Date())); } })) : null,
  ].filter(Boolean);
  const effects = present.map(eff).filter(Boolean);
  // CV-O3 (2026-12-20, Q-M8-13): a reopened item is not styled or marked as accepted: it is saved open.
  return h('div', { 'data-testid': 'item', 'data-key': it.key, class: `item card-item ${it.reopened ? 'reopened' : d ?? 'undecided'}${it.reconsidered ? ' reconsidered' : ''}`, 'data-undecided': marks && !d ? true : null,
    'data-reconsidered': it.reconsidered ? true : null, 'data-reopened': it.reopened ? it.reopened.kind : null, tabindex: '-1' },
  keptDetails(reviewOpen, it.key, { 'data-testid': 'item-review', class: 'item-review' },
    h('summary', { 'data-testid': 'item-title', class: 'item-title' }, h('h4', { class: 'item-title-text' }, P(m.title))),
    h('div', { class: 'item-review-body' },
      valuesEl(m),
      endTypesEl(m),
      effects.length ? h('div', { class: 'effects' }, effects) : null,
      detailsEl(op, it, m, saveRows))),
  relationLineEl(m),
  h('div', { 'data-testid': 'controls', class: 'item-controls' },
    h('h5', { 'data-testid': 'controls-heading', class: 'controls-heading' }, controlsHeading(m.kindText)),
    h('div', { class: 'item-head' },
      marks ? h('span', { class: `mark ${it.reopened ? 'reopened' : d ?? 'undecided'}`, 'aria-hidden': 'true' }, it.reopened ? '○' : d === 'accept' ? '✓' : d === 'reject' ? '✗' : '○') : null,
      !d ? h('span', { class: 'undecided-label', 'data-testid': 'undecided' }, 'undecided') : null,
      marks && it.decision && it.decision.carried ? h('span', { class: 'carried', 'data-testid': 'carried' }, 'carried from the previous SDD') : null,
      h('span', { 'data-testid': 'decision', class: 'decision' }, decisionText)),
    it.notCarried ? h('p', { 'data-testid': 'relation-not-carried', class: 'note' }, RELATION_NOT_CARRIED_TEXT[0], q(it.notCarried.key),
      RELATION_NOT_CARRIED_TEXT[1], q(it.notCarried.curie), RELATION_NOT_CARRIED_TEXT[2], q(it.notCarried.label ?? '—'), RELATION_NOT_CARRIED_TEXT[3]) : null,
    relationEl(op, it, false),
    controls.length ? h('div', { class: 'acts' }, controls) : null),
  checkRows.map(problemRow),
  itemOutcomeEl(m.outcome));
}

/** CV-O2 (D1): a view of an item whose controls are in another section: its comparison, no control, and where they are. */
function viewEl(cm, key) {
  const m = cm.items.get(key);
  return h('div', { 'data-testid': 'mapping-view', 'data-key': key, class: 'mapping-view' },
    h('h4', { 'data-testid': 'item-title', class: 'item-title' }, P(m.title)),
    valuesEl(m),
    // CV-O2 (D1): for a containment, its relation line, as the item shows it.
    m.line ? h('p', { 'data-testid': 'relation-line', class: 'relation-line' }, P(m.line.text)) : null,
    h('p', { class: 'view-where' }, h('span', { 'data-testid': 'view-pointer' }, P(m.pointer)), ' ', goToKey(key, 'go-to-controls')));
}

/** CV-O2: a type card's five answers (the glance). */
function glanceEl(card) {
  return h('div', { 'data-testid': 'glance', class: 'glance' }, card.answers.map((a) => h('div', { 'data-testid': 'answer', 'data-answer': a.answer, class: 'answer' },
    h('span', { 'data-testid': 'answer-label', class: 'answer-label' }, P(a.label)), ' ',
    a.answer === 'outcome' ? [h('span', { 'data-testid': 'outcome-text' }, P(a.text)), a.message ? [' ', h('span', { 'data-testid': 'outcome-message' }, P(a.message))] : null,
      a.link ? [' ', goLink(a.link.label, a.link.target, 'outcome-link')] : null, previewNoteEl(a.note)]
      : a.answer === 'decision' ? h('span', {}, P(a.text))
        : [a.recommended ? h('span', { 'data-testid': 'answer-recommended', class: 'answer-recommended' }, P(a.recommended)) : null,
          a.selected ? [a.recommended ? ' ' : null, h('span', { 'data-testid': 'answer-selected', class: 'answer-selected' }, P(a.selected)), ' ',
            h('span', { 'data-testid': 'value-source', class: 'value-source' }, P(a.source))] : null,
          a.nothing ? [a.recommended ? ' ' : null, h('span', { 'data-testid': 'answer-nothing', class: 'answer-nothing' }, a.nothing)] : null])));
}

/** CV-O2: a type card: its title, containment line, the five answers, then its type's and containment's items or views. */
function typeCardEl(op, c, opts, block = null) {
  const card = opts.cm.cards.get(c.type);
  return h('div', { 'data-testid': 'type-card', 'data-key': c.type, class: 'type-card' },
    h('h4', { 'data-testid': 'card-title', class: 'card-title' }, P(card.title)),
    card.contained ? h('p', { 'data-testid': 'card-contained', class: 'card-contained' }, P(card.contained)) : null,
    block ? h('p', { 'data-testid': 'thing-acts-note', class: 'note' }, THING_ACTS_NOTE) : null,
    glanceEl(card),
    c.members.map((x) => (x.view ? viewEl(opts.cm, x.key) : cardItemEl(op, itemOf(opts, x.key), opts))));
}
const itemOf = (opts, key) => opts.byKey.get(key);

/**
 * The review of the live session with mapping cards (CV-O2, 2026-12-18, D1): under each validated reply its things, each
 * thing's block holding the type cards of the types whose referent it is, then the attributes about it; `About the
 * record`, `Not said`; `Contained types` (the cards of the types whose containment this reply covers and whose type it
 * does not); `References`. Then `Carried from the previous SDD` and the items no checked reply covers, as cards.
 */
function cardReviewEl(op, rv, opts) {
  const cm = opts.cm;
  const one = (k, o) => cardItemEl(op, itemOf(o, k), o);
  const listed = (list, o) => list.map((x) => (x.card ? typeCardEl(op, x.card, o) : one(x.item, o)));
  return [
    rv.groups.map((g, gi) => {
      const cg = cm.sections.groups[gi];
      const go = { ...opts, nameFor: `name-required-${g.reportId}` };
      return h('section', { 'data-testid': 'reply', class: 'reply-group', 'data-report': g.reportSha },
        h('h3', { 'data-testid': 'reply-heading', class: 'reply-heading' }, replyHeading(g.reportSha, g.batch, g.round, (x) => q(x))),
        nameRequiredEl(go.nameFor),
        g.keptForActs ? h('p', { 'data-testid': 'kept-for-acts', class: 'note' }, KEPT_FOR_ACTS_TEXT) : null,
        h('div', { 'data-testid': 'things', 'data-report': g.reportSha, class: 'things' },
          h('h3', { 'data-testid': 'things-heading' }, thingsHeading(g.thingsCount)),
          g.blocks.map((b, bi) => thingEl(op, b, { ...go, block: cg.blocks[bi] }))),
        g.record.n || g.record.items.length ? h('div', { 'data-testid': 'about-record', class: 'about-group' },
          h('h3', {}, aboutRecordHeading(g.record.n)), cg.record.map((k) => one(k, go))) : null,
        g.notSaid.n || g.notSaid.items.length ? h('div', { 'data-testid': 'not-said', class: 'about-group' },
          h('h3', {}, notSaidHeading(g.notSaid.n)), cg.notSaid.map((k) => one(k, go))) : null,
        cg.contained.length ? h('div', { 'data-testid': 'contained', class: 'about-group' },
          h('h3', {}, CONTAINED_HEADING), cg.contained.map((c) => typeCardEl(op, c, go))) : null,
        cg.references.length ? h('div', { 'data-testid': 'references', class: 'about-group' },
          h('h3', {}, REFERENCES_HEADING), cg.references.map((k) => one(k, go))) : null);
    }),
    cm.sections.carried.length ? h('section', { 'data-testid': 'carried', class: 'carried-group' },
      h('h3', {}, CARRIED_HEADING), listed(cm.sections.carried, opts)) : null,
    listed(cm.sections.loose, opts),
  ];
}

/**
 * CV-O2, RV-O1 (2026-12-14, the registrar's ruling on Q-D3, option A): while Your name is empty, Accept, Reject, Accept
 * all, Confirm assessed, Merge with…, Split… and Reject thing are disabled, each described by the `name-required` text
 * of its place (`nameFor`, that element's id). Reconsider, Keep as carried, Clear decision, Relation and Null-equivalents
 * never are.
 */
const nameMissing = () => S.acceptorName.trim().length === 0;
const needsName = (nameFor) => (nameMissing() ? { disabled: true, 'aria-describedby': nameFor ?? 'name-required' } : {});
const nameRequiredEl = (id) => (nameMissing() ? h('p', { 'data-testid': 'name-required', id, class: 'note name-required' }, NAME_REQUIRED_TEXT) : null);

/**
 * CV-O2 (2026-12-14, J-M6-6): Go to the merge, from a block that shows a merge made in another section: brings the
 * authoritative merge note into view and focuses it.
 */
function goToMergeEl(tokens, report) {
  return h('a', { href: '#', 'data-testid': 'go-to-merge', onclick: (e) => { e.preventDefault(); goTo({ place: 'merge', merge: mergeId(tokens[0], tokens[1]), report }); } }, 'Go to the merge');
}

/**
 * CV-O2 (2026-12-14, Q-M7-1, widened): Go to the split and Go to the confirmation, from a block in another section: bring
 * the authoritative `Split from` block, or the confirmation, into view and focus it.
 */
function goToSplitEl(token, report) {
  return h('a', { href: '#', 'data-testid': 'go-to-split', onclick: (e) => { e.preventDefault(); goTo({ place: 'split-made', thing: token, report }); } }, GO_TO_SPLIT_TEXT);
}
function goToConfirmationEl(token, report) {
  return h('a', { href: '#', 'data-testid': 'go-to-confirmation', onclick: (e) => { e.preventDefault(); goTo({ place: 'confirmation', thing: token, report }); } }, GO_TO_CONFIRMATION_TEXT);
}

/** RV-O1 (v1.0): `{class} ({label})`, each quoted. */
const classEl = (op, c) => [q(c), ' (', q(op.terms.label(c) ?? '—'), ')'];

/**
 * A thing's block (CV-O2, v1.0): its id (or key and `Known from the previous SDD`), class, what the reply says of it,
 * its rows, Confirm assessed, the merges it survives, its acts, then the items about it.
 */
function thingEl(op, b, opts) {
  // CV-O2 (2026-12-19, UAT-3, The planned structure): a draft review's block. The view of a saved SDD keeps its rendering.
  if (opts.cm && opts.block && !opts.readOnly) return draftThingEl(op, b, opts);
  const readOnly = opts.readOnly;
  const quoted = (tag, testid, v) => h(tag, { 'data-testid': testid, 'data-quoted': true, class: 'q' }, v);
  const T = MERGE_NOTE_TEXT;
  const passive = Boolean(b.passive);
  const elsewhere = b.splitElsewhere || null;
  return h('div', {
    'data-testid': 'thing', 'data-thing': b.split ? null : b.name, 'data-report': b.reportSha, 'data-known': b.known ? true : null,
    'data-split-from': b.split ? b.split.from : null, 'data-token': b.token, 'data-merged-into': b.mergedInto ? b.mergedInto.id : null,
    'data-split-elsewhere': elsewhere ? true : null,
    tabindex: '-1', class: b.split ? 'thing split' : 'thing',
  },
  h('div', { class: 'thing-head' },
    b.split ? h('span', { 'data-testid': 'split-from' }, 'Split from ', q(b.split.from)) : quoted('span', 'thing-id', b.name),
    b.known ? [' ', h('span', { 'data-testid': 'thing-known', class: 'tag' }, KNOWN_THING_TEXT)] : null,
    b.class ? [' ', h('span', { 'data-testid': 'thing-class' }, classEl(op, b.class))] : null),
  // CV-O2 (2026-12-14, Q-M7-1, widened): a split made in another section: where it is, and no act of its own.
  elsewhere ? h('p', { 'data-testid': 'split-elsewhere-note', class: 'note' }, SPLIT_ELSEWHERE_TEXT[0], q(elsewhere.thing), SPLIT_ELSEWHERE_TEXT[1], q(elsewhere.h),
    SPLIT_ELSEWHERE_TEXT[2], readOnly ? null : [' ', goToSplitEl(elsewhere.token, elsewhere.report)]) : null,
  b.split && !readOnly && !elsewhere ? h('div', { class: 'acts' }, h('button', { type: 'button', onclick: () => thingAct('clearSplit', b.split.thing, b.split.attributes) }, 'Clear decision')) : null,
  !b.split && !b.known && b.label !== null ? h('div', { role: 'region', 'aria-label': "From the LLM's reply", class: 'reply' },
    h('div', { class: 'reply-label' }, "From the LLM's reply"),
    h('div', { class: 'field' }, quoted('span', 'thing-label', b.label)),
    h('div', { class: 'field', 'data-testid': 'thing-evidence' }, sep(b.evidence.map((e) => q(e)), ' ')),
    h('p', { 'data-testid': 'thing-rationale', 'data-quoted': true, class: 'q rationale' }, b.rationale)) : null,
  b.unsaved ? h('p', { 'data-testid': 'thing-unsaved', class: 'note' }, THING_UNSAVED_TEXT) : null,
  // CV-O2 (2026-12-14, J-M6-6): a merge made in another section, said here, with a link to its note.
  b.mergedInto ? h('p', { 'data-testid': 'merged-into-note', class: 'note' }, MERGED_INTO_TEXT[0], q(b.mergedInto.thing), MERGED_INTO_TEXT[1], q(b.mergedInto.id),
    MERGED_INTO_TEXT[2], q(b.mergedInto.h), MERGED_INTO_TEXT[3], readOnly ? null : [' ', goToMergeEl(b.mergedInto.tokens, b.mergedInto.report)]) : null,
  (b.mergedFrom || []).map((m) => h('p', { 'data-testid': 'merged-from-note', class: 'note' }, MERGED_FROM_TEXT[0], q(m.id), MERGED_FROM_TEXT[1], q(m.h),
    MERGED_FROM_TEXT[2], q(m.thing), MERGED_FROM_TEXT[3], q(m.h), MERGED_FROM_TEXT[4], readOnly ? null : [' ', goToMergeEl(m.tokens, m.report)])),
  b.rows.map(problemRow),
  // CV-O3 (2026-12-18): a row of the save preview, with the preview note.
  b.rows.some((r) => r.saveCheck) && opts.cm ? previewNoteEl(opts.cm.note) : null,
  b.ice ? h('p', { 'data-testid': 'thing-ice-note', class: 'note' }, ICE_NOTE_TEXT) : null,
  b.confirmation ? h('p', { 'data-testid': 'confirmation', 'data-confirmed': b.confirmation.token, tabindex: '-1', class: 'note confirmation' }, CONFIRMATION_TEXT[0], q(b.confirmation.by), CONFIRMATION_TEXT[1],
    readOnly ? null : [' ', h('button', { type: 'button', onclick: () => thingAct('clearConfirmation', b.confirmation.token) }, 'Clear decision')]) : null,
  // CV-O2 (2026-12-14, Q-M7-1, widened): a Confirm assessed made in another section: where it is.
  b.confirmedElsewhere ? h('p', { 'data-testid': 'confirmed-elsewhere-note', class: 'note' }, CONFIRMED_ELSEWHERE_TEXT[0], q(b.confirmedElsewhere.thing),
    CONFIRMED_ELSEWHERE_TEXT[1], q(b.confirmedElsewhere.h), CONFIRMED_ELSEWHERE_TEXT[2], readOnly ? null : [' ', goToConfirmationEl(b.confirmedElsewhere.token, b.confirmedElsewhere.report)]) : null,
  // CV-O2 (2026-12-14, Q-M7-3, option B): the key only once the save's survivor is determined; until then the neutral text.
  b.mergeNotes.map((m) => h('div', { 'data-testid': 'merge-note', 'data-merge': mergeId(m.tokens[0], m.tokens[1]), tabindex: '-1', class: 'note' },
    m.determined ? [T[0], q(m.a), T[1], q(m.b), T[2], q(m.survivor), T[3]] : [MERGE_PENDING_TEXT[0], q(m.a), MERGE_PENDING_TEXT[1], q(m.b), MERGE_PENDING_TEXT[2]],
    readOnly ? null : [' ', h('button', { type: 'button', onclick: () => thingAct('clearMerge', m.tokens[0], m.tokens[1]) }, 'Clear decision')],
    (m.rows || []).map(problemRow), (m.rows || []).some((r) => r.saveCheck) && opts.cm ? previewNoteEl(opts.cm.note) : null)),
  readOnly || passive ? null : h('div', { class: 'acts' },
    // CV-O2 (2026-12-14, Q-M7-1, widened): the confirmation is made in this block's section.
    b.ice && !b.confirmation ? h('button', { type: 'button', ...needsName(opts.nameFor), onclick: () => { const r = doAct('confirmThing', b.confirmToken, actTime(new Date()), b.reportId); say(r.message || ''); render(); } }, 'Confirm assessed') : null,
    h('button', { type: 'button', class: 'reject', ...needsName(opts.nameFor), onclick: () => thingAct('rejectThing', b.token) }, 'Reject thing'),
    !b.split ? h('button', { type: 'button', ...needsName(opts.nameFor), onclick: () => { thingDialog = { kind: 'merge', block: b }; render(); } }, 'Merge with…') : null,
    b.canSplit ? h('button', { type: 'button', ...needsName(opts.nameFor), onclick: () => { thingDialog = { kind: 'split', block: b }; render(); } }, 'Split…') : null),
  // CV-O2 (2026-12-18, D1): the type cards of the types whose referent this thing is, then the attributes about it.
  h('div', { class: 'thing-items' }, opts.cm && opts.block
    ? [opts.block.cards.map((c) => typeCardEl(op, c, opts, b)), opts.block.items.map((k) => cardItemEl(op, itemOf(opts, k), opts))]
    : b.items.map((it) => itemEl(op, it, opts))));
}

/** CV-O2 (2026-12-19, UAT-3): a field node's state, read from its item's decision as CV-O2 states it. */
function fieldState(it) {
  if (it.decision && !it.decision.carried) return { state: it.decision.decision === 'accept' ? 'selected' : 'rejected', by: it.decision.by };
  // CV-O2 (2026-12-20, Q-M8-13, option A): a carried item that a merge or split reopens, in place of either carried status.
  if (it.decision && it.decision.carried && it.reopened) return { state: `open-${it.reopened.kind}`, by: null, reopened: it.reopened.kind };
  if (it.decision && it.decision.carried) return { state: it.reconsidered ? 'reconsidered' : 'carried', by: null };
  return { state: 'undecided', by: null };
}
/** A field node's status for fieldState's state. */
const fieldStatusOf = (st) => (st.reopened ? reopenedStatus(st.reopened) : fieldStatus(st.state, st.by));
/** The name of the save button, as the page shows it (single-file page or project mode). */
const saveLabel = () => (project.mode === 'project' ? 'Save SDD to project' : 'Save SDD');

/** The thing node's or the dialog's `{label} ({class})` for a thing face (session `thingFace`), quoted parts. */
const faceParts = (f) => thingParts(f.label, f.classLabel);

/**
 * CV-O2 (2026-12-19, UAT-3, **The planned structure**): a thing block of a draft review. It begins with the figure (the
 * thing node and one field node per attribute item shown in the block, each joined to it by a line); the thing's id or
 * key, its class's CURIE and `From the LLM's reply` are in the block's details; the merge's place (status, the not-ready
 * text, Undo merge, its details) is beside the figure. Every other element stays in view, in its place, as before.
 */
function draftThingEl(op, b, opts) {
  const cm = opts.cm;
  const nr = opts.notReady || null;
  const quoted = (tag, testid, v) => h(tag, { 'data-testid': testid, 'data-quoted': true, class: 'q' }, v);
  const T = MERGE_NOTE_TEXT;
  const passive = Boolean(b.passive);
  const elsewhere = b.splitElsewhere || null;
  const save = project.mode === 'project' ? 'Save SDD to project' : 'Save SDD';
  const blockKey = `${b.reportSha} ${b.token}`;
  // CV-O2, Order (2026-12-19, UAT3-B1 settled): the block's thing order (session: the latest merge, not undone, whose
  // thing order holds the block's thing; else the thing alone). On a block that shows a merge the node names every
  // thing of it in that order; else the block's own thing. No decision, survivor or block placement changes it.
  const own = { token: b.token, label: b.label, class: b.class, classLabel: b.class ? op.terms.label(b.class) : null, known: Boolean(b.known) };
  const order = Array.isArray(b.order) && b.order.length ? b.order : [own];
  const merged = b.mergeNotes.length > 0;
  const things = merged ? order : [own];
  // The field nodes: the attribute items shown in the block in the thing order's field order: for each thing in turn,
  // the items about it (by the proposal shown, before the merge re-points it), each in skeleton order.
  const keys = (opts.block ? opts.block.items : []).filter((k) => opts.byKey.get(k)?.kind === 'attribute');
  const ownRank = Math.max(0, order.findIndex((t) => t.token === b.token));
  const rank = (k) => { const i = order.findIndex((t) => t.token === opts.byKey.get(k).aboutToken); return i < 0 ? ownRank : i; };
  const ordered = keys.map((k, i) => ({ k, i, r: rank(k) })).sort((x, y) => x.r - y.r || x.i - y.i).map((x) => x.k);
  const fields = ordered.map((k) => ({ key: k, name: cm.items.get(k).name, type: cm.items.get(k).typeName }));
  const names = fieldNames(fields);
  const dupName = (f, i) => names[i] !== f.name;
  const thingText = partsText(faceParts(things[0]));
  // The caption: selected for saving only while a preview would save, every field node's item is selected for saving,
  // and the figure has a field node or the block's type item is selected for saving.
  // J-M8-11 (2026-12-19): "selected for saving" is CV-O2's: accepted in this session, or carried with no decision in
  // this session (a carried item reconsidered, or its decision cleared, included), read from the same state as the
  // field node's status.
  const selected = (k) => { const it = opts.byKey.get(k); if (!it) return selectedForSaving(cm.items.get(k)?.selection); const st = fieldState(it).state; return st === 'selected' || st === 'carried' || st === 'reconsidered'; };
  const typeSelected = (opts.block ? opts.block.cards : []).some((c) => selected(c.type));
  const supports = Boolean(cm.preview && cm.preview.saves) && fields.every((f) => selected(f.key)) && (fields.length > 0 || typeSelected);
  const openThing = () => {
    const el = [...document.querySelectorAll('[data-testid="thing"]')].find((x) => x.getAttribute('data-token') === b.token && x.getAttribute('data-report') === b.reportSha);
    if (!el) return;
    thingDetailsOpen.add(blockKey);
    const det = el.querySelector(':scope > [data-testid="thing-details"]');
    if (det) det.open = true;
    for (const md of el.querySelectorAll('[data-testid="merge-details"]')) { md.open = true; mergeDetailsOpen.add(md.closest('[data-testid="merge-note"]').getAttribute('data-merge')); }
    const sum = det ? det.querySelector(':scope > summary') : null;
    if (sum) sum.focus();
  };
  const figure = h('figure', { 'data-testid': 'structure', class: 'structure' },
    h('figcaption', { class: 'structure-head' },
      h('p', { 'data-testid': 'structure-caption', class: `structure-caption${supports ? ' selected' : ''}` }, supports ? structureSelected(save) : STRUCTURE_PLANNED),
      h('p', { 'data-testid': 'structure-legend', class: 'structure-legend' }, STRUCTURE_LEGEND)),
    h('div', { class: 'structure-graph' },
      h('button', { type: 'button', 'data-testid': 'structure-thing', class: `structure-thing${merged ? ' merged' : ''}`, onclick: openThing },
        merged ? h('span', { 'data-testid': 'structure-merged', class: 'structure-merged' }, ONE_PLANNED_THING) : null,
        // UI-CONTRACT structure-thing (2026-12-19, the orchestrator's reading after the judge's run on 1c5481e9): each line
        // is exactly `{label} ({class})`; a known thing's `thing-known` is its own element in the node, after its line.
        things.map((t) => [' ', h('span', { 'data-testid': 'structure-thing-line', class: 'structure-thing-line' }, P(faceParts(t))),
          t.known ? [' ', h('span', { 'data-testid': 'thing-known', class: 'tag' }, KNOWN_THING_TEXT)] : null])),
      fields.length
        ? h('div', { class: 'structure-fields' }, fields.map((f, i) => {
          const st = fieldState(opts.byKey.get(f.key));
          const status = fieldStatusOf(st);
          return h('div', { class: 'structure-branch' },
            h('span', { 'data-testid': 'structure-link', class: 'structure-link', 'aria-hidden': 'true' }),
            h('button', { type: 'button', 'data-testid': 'structure-field', 'data-key': f.key, class: `structure-field ${st.state}`,
              'aria-label': `${names[i]}: ${partsText(status)}. Describes ${thingText}.`, onclick: () => openItem(f.key) },
            h('span', { 'data-testid': 'structure-field-name', class: 'structure-field-name' }, P(fieldNameParts(f, dupName(f, i)))), ' ',
            h('span', { 'data-testid': 'structure-field-status', class: 'structure-field-status' }, P(status))));
        }))
        : h('p', { 'data-testid': 'structure-empty', class: 'structure-empty' }, NO_FIELD_IN_SECTION)));
  // The merge's place (CV-O2 *The merge, in the primary view*).
  const classes = new Set(things.map((t) => t.class));
  const statusClass = classes.size === 1 && things[0].classLabel ? things[0].classLabel : null;
  const noteEl = (m) => {
    const id = mergeId(m.tokens[0], m.tokens[1]);
    const mine = nr && nr.id === id ? nr : null;
    const rows = (m.rows || []).filter((r) => !(nr && r.saveCheck));
    const away = (m.things || []).find((t) => t.token !== b.token) ?? (m.things || [])[1] ?? null;
    const undoId = idFor('effect-undo-merge', id);
    // CV-O2 (2026-12-20, the registrar's decision round, P-Q1): while a split depends on the merge, Undo merge is present
    // and disabled; after its effect line, the reason (its accessible description too) and Go to the split.
    const blocked = m.blocked || null;
    const blockedId = idFor('undo-merge-blocked', id);
    return h('div', { 'data-testid': 'merge-note', 'data-merge': id, tabindex: '-1', class: 'note merge-note' },
      h('p', { 'data-testid': 'merge-status', class: 'merge-status' }, P(mergeStatus(fieldNameList(fields), statusClass))),
      mine ? [h('p', { 'data-testid': 'merge-not-ready', class: 'merge-not-ready' }, P(notReadyText(mine.fields))), previewNoteEl(cm.note)] : null,
      rows.map(problemRow), rows.some((r) => r.saveCheck) ? previewNoteEl(cm.note) : null,
      h('div', { class: 'control' },
        h('button', { type: 'button', 'aria-describedby': blocked ? `${undoId} ${blockedId}` : undoId, disabled: blocked ? true : null, onclick: () => {
          if (blocked) return; // a press of the disabled button records nothing
          pendingFocus = { kind: 'thing-node', token: b.token, report: b.reportSha };
          thingAct('clearMerge', m.tokens[0], m.tokens[1]);
        } }, UNDO_MERGE),
        h('p', { 'data-testid': 'effect', 'data-for': 'undo-merge', id: undoId, class: 'effect' }, UNDO_MERGE_EFFECT),
        blocked ? [h('p', { 'data-testid': 'undo-merge-blocked', id: blockedId, class: 'note undo-merge-blocked' }, P(undoBlockedText(blocked.fields))),
          h('a', { href: '#', 'data-testid': 'undo-merge-blocked-link', class: 'undo-merge-blocked-link', onclick: (e) => { e.preventDefault(); goTo({ place: 'split-made', thing: blocked.token, report: blocked.report }); } }, GO_TO_SPLIT_TEXT)] : null),
      keptDetails(mergeDetailsOpen, id, { 'data-testid': 'merge-details', class: 'merge-details' },
        h('summary', {}, DETAILS_SUMMARY),
        h('p', { 'data-testid': 'merge-note-text', class: 'detail' },
          m.determined ? [T[0], q(m.a), T[1], q(m.b), T[2], q(m.survivor), T[3]] : [MERGE_PENDING_TEXT[0], q(m.a), MERGE_PENDING_TEXT[1], q(m.b), MERGE_PENDING_TEXT[2]]),
        // UI-CONTRACT "The merge note's text" (J-M8-12, 2026-12-19): merged-thing holds the merged-away thing's id or key
        // (quoted) and its class as `{curie} ({label})`, and for a reply's thing its region; nothing more. A known thing's
        // `thing-known` is its own element, after merged-thing, as on the thing node (§22.2).
        away ? h('div', { 'data-testid': 'merged-thing', class: 'merged-thing' },
          h('p', { class: 'detail' }, q(away.name), away.class ? [' ', classEl(op, away.class)] : null),
          !away.known && away.label !== null ? replyThingRegion(away) : null) : null,
        away && away.known ? h('p', { class: 'detail' }, h('span', { 'data-testid': 'thing-known', class: 'tag' }, KNOWN_THING_TEXT)) : null,
        mine ? mine.rows.map(problemRow) : null));
  };
  // The block's own rows; a save-check row moves into M's details while the merge is not ready to save.
  const ownRows = b.rows.filter((r) => !(nr && r.saveCheck));
  return h('div', {
    'data-testid': 'thing', 'data-thing': b.split ? null : b.name, 'data-report': b.reportSha, 'data-known': b.known ? true : null,
    'data-split-from': b.split ? b.split.from : null, 'data-token': b.token, 'data-merged-into': b.mergedInto ? b.mergedInto.id : null,
    'data-split-elsewhere': elsewhere ? true : null,
    tabindex: '-1', class: `thing draft${b.split ? ' split' : ''}${merged ? ' has-merge' : ''}`,
  },
  figure,
  keptDetails(thingDetailsOpen, blockKey, { 'data-testid': 'thing-details', class: 'thing-details' },
    h('summary', {}, DETAILS_SUMMARY),
    h('p', { class: 'detail' }, b.split ? null : [quoted('span', 'thing-id', b.name), ' '], b.class ? h('span', { 'data-testid': 'thing-class' }, classEl(op, b.class)) : null),
    !b.split && !b.known && b.label !== null ? replyThingRegion(b, quoted) : null),
  merged ? h('div', { class: 'merge-place' }, b.mergeNotes.map(noteEl)) : null,
  b.split ? h('div', { class: 'thing-head' }, h('span', { 'data-testid': 'split-from' }, 'Split from ', q(b.split.from))) : null,
  // CV-O2 (2026-12-14, Q-M7-1, widened): a split made in another section: where it is, and no act of its own.
  elsewhere ? h('p', { 'data-testid': 'split-elsewhere-note', class: 'note' }, SPLIT_ELSEWHERE_TEXT[0], q(elsewhere.thing), SPLIT_ELSEWHERE_TEXT[1], q(elsewhere.h),
    SPLIT_ELSEWHERE_TEXT[2], ' ', goToSplitEl(elsewhere.token, elsewhere.report)) : null,
  b.split && !elsewhere ? h('div', { class: 'acts' }, h('button', { type: 'button', onclick: () => thingAct('clearSplit', b.split.thing, b.split.attributes) }, 'Clear decision')) : null,
  b.unsaved ? h('p', { 'data-testid': 'thing-unsaved', class: 'note' }, THING_UNSAVED_TEXT) : null,
  b.mergedInto ? h('p', { 'data-testid': 'merged-into-note', class: 'note' }, MERGED_INTO_TEXT[0], q(b.mergedInto.thing), MERGED_INTO_TEXT[1], q(b.mergedInto.id),
    MERGED_INTO_TEXT[2], q(b.mergedInto.h), MERGED_INTO_TEXT[3], ' ', goToMergeEl(b.mergedInto.tokens, b.mergedInto.report)) : null,
  (b.mergedFrom || []).map((m) => h('p', { 'data-testid': 'merged-from-note', class: 'note' }, MERGED_FROM_TEXT[0], q(m.id), MERGED_FROM_TEXT[1], q(m.h),
    MERGED_FROM_TEXT[2], q(m.thing), MERGED_FROM_TEXT[3], q(m.h), MERGED_FROM_TEXT[4], ' ', goToMergeEl(m.tokens, m.report))),
  ownRows.map(problemRow),
  ownRows.some((r) => r.saveCheck) ? previewNoteEl(cm.note) : null,
  b.ice ? h('p', { 'data-testid': 'thing-ice-note', class: 'note' }, ICE_NOTE_TEXT) : null,
  b.confirmation ? h('p', { 'data-testid': 'confirmation', 'data-confirmed': b.confirmation.token, tabindex: '-1', class: 'note confirmation' }, CONFIRMATION_TEXT[0], q(b.confirmation.by), CONFIRMATION_TEXT[1],
    ' ', h('button', { type: 'button', onclick: () => thingAct('clearConfirmation', b.confirmation.token) }, 'Clear decision')) : null,
  b.confirmedElsewhere ? h('p', { 'data-testid': 'confirmed-elsewhere-note', class: 'note' }, CONFIRMED_ELSEWHERE_TEXT[0], q(b.confirmedElsewhere.thing),
    CONFIRMED_ELSEWHERE_TEXT[1], q(b.confirmedElsewhere.h), CONFIRMED_ELSEWHERE_TEXT[2], ' ', goToConfirmationEl(b.confirmedElsewhere.token, b.confirmedElsewhere.report)) : null,
  passive ? null : h('div', { class: 'acts' },
    b.ice && !b.confirmation ? h('button', { type: 'button', ...needsName(opts.nameFor), onclick: () => { const r = doAct('confirmThing', b.confirmToken, actTime(new Date()), b.reportId); say(r.message || ''); render(); } }, 'Confirm assessed') : null,
    h('button', { type: 'button', class: 'reject', ...needsName(opts.nameFor), onclick: () => thingAct('rejectThing', b.token) }, 'Reject thing'),
    !b.split ? h('button', { type: 'button', ...needsName(opts.nameFor), onclick: () => { thingDialog = { kind: 'merge', block: b, selected: null }; render(); } }, 'Merge with…') : null,
    b.canSplit ? h('button', { type: 'button', ...needsName(opts.nameFor), onclick: () => { thingDialog = { kind: 'split', block: b }; render(); } }, 'Split…') : null),
  h('div', { class: 'thing-items' },
    opts.block.cards.map((c) => typeCardEl(op, c, opts, b)), opts.block.items.map((k) => cardItemEl(op, itemOf(opts, k), opts))));
}

/** A thing's `From the LLM's reply` region (its label, evidence keys and rationale): the LLM's proposal, which no act changes. */
function replyThingRegion(t, quotedEl = (tag, testid, v) => h(tag, { 'data-testid': testid, 'data-quoted': true, class: 'q' }, v)) {
  return h('div', { role: 'region', 'aria-label': "From the LLM's reply", class: 'reply' },
    h('div', { class: 'reply-label' }, "From the LLM's reply"),
    h('div', { class: 'field' }, quotedEl('span', 'thing-label', t.label)),
    h('div', { class: 'field', 'data-testid': 'thing-evidence' }, sep((t.evidence || []).map((e) => q(e)), ' ')),
    h('p', { 'data-testid': 'thing-rationale', 'data-quoted': true, class: 'q rationale' }, t.rationale));
}

/**
 * The review of an operator session `op` (CV-O2): under each validated reply its things, `About the record`, `Not said`
 * and the reference and containment items; then the items no validated reply shows. An engine with no things (a pinned
 * earlier engine) lists its items.
 */
function reviewEl(op, o, opts) {
  if (typeof op.review !== 'function') return op.items().map((it) => itemEl(op, it, opts));
  const rv = op.review(o);
  return [
    rv.groups.map((g) => { const go = { ...opts, nameFor: `name-required-${g.reportId}` }; return h('section', { 'data-testid': 'reply', class: 'reply-group', 'data-report': g.reportSha },
      // CV-O2 (2026-12-13, OO-4): each validated reply in its own section, in the order checked.
      h('h3', { 'data-testid': 'reply-heading', class: 'reply-heading' }, replyHeading(g.reportSha, g.batch, g.round, (x) => q(x))),
      // CV-O2 (2026-12-14, Q-D3): directly after the heading, while Your name is empty.
      opts.readOnly ? null : nameRequiredEl(go.nameFor),
      g.keptForActs ? h('p', { 'data-testid': 'kept-for-acts', class: 'note' }, KEPT_FOR_ACTS_TEXT) : null,
      h('div', { 'data-testid': 'things', 'data-report': g.reportSha, class: 'things' },
        h('h3', { 'data-testid': 'things-heading' }, thingsHeading(g.thingsCount)),
        g.blocks.map((b) => thingEl(op, b, go))),
      g.record.n || g.record.items.length ? h('div', { 'data-testid': 'about-record', class: 'about-group' },
        h('h3', {}, aboutRecordHeading(g.record.n)), g.record.items.map((it) => itemEl(op, it, go))) : null,
      g.notSaid.n || g.notSaid.items.length ? h('div', { 'data-testid': 'not-said', class: 'about-group' },
        h('h3', {}, notSaidHeading(g.notSaid.n)), g.notSaid.items.map((it) => itemEl(op, it, go))) : null,
      // CV-O2 (2026-12-13, OO-5): the reference and containment items shown with this reply.
      g.others.length ? h('div', { 'data-testid': 'references', class: 'about-group' },
        // CV-O4: the review of an opened SDD keeps its rendering (the old engine's too), with its heading.
        h('h3', {}, LEGACY_REFERENCES_HEADING), g.others.map((it) => itemEl(op, it, go))) : null); }),
    rv.carried && rv.carried.length ? h('section', { 'data-testid': 'carried', class: 'carried-group' },
      h('h3', {}, CARRIED_HEADING), rv.carried.map((it) => itemEl(op, it, opts))) : null,
    rv.loose.map((it) => itemEl(op, it, opts)),
  ];
}

function renderItems(o, view) {
  const itemRows = o ? o.itemRows : new Map();
  const n = session.bulkKeys().length;
  const marks = project.mode === 'project' && project.live;
  // CV-O2 (2026-12-14, Q-D3): at the top of 4. Decide, beside Accept all N validated, while Your name is empty.
  const shown = session.items().length > 0;
  fill('bulk', n > 0 ? h('button', { type: 'button', ...needsName('name-required'), onclick: () => openDialog(n) }, `Accept all ${n} validated`) : null,
    shown ? nameRequiredEl('name-required') : null);
  fill('items',
    session.reconsiderPending().length ? h('p', { 'data-testid': 'reconsider-next', class: 'note' }, RECONSIDER_NEXT_TEXT) : null,
    view ? cardReviewEl(session, view.rv, { itemRows, marks, cm: view.cm, byKey: view.byKey, notReady: view.notReady }) : reviewEl(session, o, { itemRows, marks }));
}

/** Rows of the save preview, marked as the save check's (CV-O3, 2026-12-18). */
const saveCheckRows = (rows) => rows.map((r) => ({ ...r, saveCheck: true }));
const joinRows = (a, b) => {
  const out = new Map([...(a || new Map())].map(([k, v]) => [k, [...v]]));
  for (const [k, v] of b) out.set(k, [...(out.get(k) || []), ...saveCheckRows(v)]);
  return out;
};

/**
 * CV-O3 (2026-12-18, UAT-1, D3): the save preview, made at each render from the state as it is, by Save's own code
 * (session.preview, buildSdd): never through an act, so nothing is recorded, autosaved or written; a Null-equivalents
 * entry typed and not committed stays uncommitted. Its rows are placed as a refused save's (the item, a thing's block, a
 * merge note, the previous-SDD line or the outcome area), each marked `data-save-check`, beside the check's own rows.
 * Null where no SDD can be saved from here (no live project, or a session engine without the card).
 */
function makeView(o) {
  if (typeof session.cardBasis !== 'function' || (project.mode === 'project' && !project.live)) return null;
  const p = session.preview();
  const pl = session.previewPlacement(p);
  const base = o || { status: null, rows: [], itemRows: new Map(), thingRows: new Map(), mergeRows: new Map(), previousRows: [], report: null };
  const merged = { ...base, itemRows: joinRows(base.itemRows, pl.itemRows), thingRows: joinRows(base.thingRows, pl.thingRows), mergeRows: joinRows(base.mergeRows, pl.mergeRows),
    previousRows: [...(base.previousRows || []), ...saveCheckRows(pl.previousRows)] };
  const rv = session.review(merged);
  const basis = session.cardBasis(rv, p);
  const cm = cardModel(session, { save: project.mode === 'project' ? 'Save SDD to project' : 'Save SDD', basis });
  merged.saveRows = saveCheckRows(cm.outsideRows);
  // CV-O3 (2026-12-19, UAT-3): A merge not ready to save, with the save check's row, which then goes into M's details.
  const notReady = p && !p.saves && p.notReady ? { ...p.notReady, rows: saveCheckRows(p.rows || []) } : null;
  if (notReady) merged.saveRows = [];
  return { o: merged, rv, cm, byKey: basis.items, notReady };
}

/**
 * CV-O3 (rc.3 UX review): moves to the item a refused save names, and focuses it; v1.0: or to the thing's block;
 * 2026-12-13: or to the merge note, the split's block or the previous-SDD line its row is on.
 */
function goTo(r) {
  // J-M8-5 (2026-12-16; CV-O2, Where an act on a thing is made (iii)): a pointer that names a section (`report`, its
  // `Reply {h}`) focuses the authoritative note, block or confirmation in that section, never a copy another section
  // shows. Should that section show none (a case the builder reports for a ruling, Q-M8-12 (ii)), the first on the page,
  // as before.
  /** The thing block that holds the row of the save check (not inside an item), if any. */
  const rowBlock = (scope) => [...scope.querySelectorAll('[data-save-check]')].filter((x) => !x.closest('[data-testid="item"]'))
    .map((x) => x.closest('[data-testid="thing"]')).find(Boolean) ?? null;
  const target = (scope) => {
    const all = (sel) => [...scope.querySelectorAll(sel)];
    return r.place === 'previous' ? document.querySelector('[data-testid="previous"]')
      : r.place === 'merge' ? all('[data-testid="merge-note"]').find((x) => x.getAttribute('data-merge') === r.merge)
        // CV-O2 (2026-12-14): the authoritative Split from block, and the authoritative confirmation.
        : r.place === 'split-made' ? all('[data-testid="thing"]').find((x) => x.getAttribute('data-token') === r.thing && !x.hasAttribute('data-split-elsewhere'))
        : r.place === 'confirmation' ? all('[data-testid="confirmation"]').find((x) => x.getAttribute('data-confirmed') === r.thing)
        : r.place === 'split' && r.thing ? all('[data-testid="thing"]').find((x) => x.getAttribute('data-token') === r.thing && !x.hasAttribute('data-split-elsewhere'))
        // RV-O4 (S-Q2, 2026-12-18; J-M8-8, J-M8-9): a refusal on a thing key goes to the one block that holds its row,
        // which may be another section's block of the thing, or an act's authoritative block; else, as before, by token.
        : r.place === 'thing' ? rowBlock(scope) ?? all('[data-testid="thing"]').find((x) => x.getAttribute('data-token') === r.thing)
        : r.thing ? all('[data-testid="thing"]').find((x) => x.getAttribute('data-token') === r.thing)
          : all('[data-testid="item"]').find((x) => x.getAttribute('data-key') === r.key);
  };
  const section = r.report ? [...document.querySelectorAll('[data-testid="reply"]')].find((x) => x.getAttribute('data-report') === r.report) : null;
  const el = (section ? target(section) : null) ?? target(document);
  if (!el) return;
  // CV-O2 (2026-12-18): Go to an item opens its details; 2026-12-19 (UAT-3): and its review, which holds them.
  if (el.getAttribute('data-testid') === 'item') {
    const key = el.getAttribute('data-key');
    const rv = el.querySelector(':scope > [data-testid="item-review"]');
    if (rv) { rv.open = true; reviewOpen.add(key); }
    const det = el.querySelector(':scope > [data-testid="item-details"]') ?? (rv ? rv.querySelector('[data-testid="item-details"]') : null);
    if (det) { det.open = true; detailsOpen.add(key); }
  }
  el.setAttribute('tabindex', '-1');
  el.scrollIntoView({ block: 'center' });
  el.focus();
}

function refusalEl() {
  const r = saveRefusal;
  if (!r || r.session !== session || !sameStamp(r.at, refusalStamp())) return null;
  const go = (...text) => h('a', { href: '#', 'data-testid': 'save-refusal-link', onclick: (e) => { e.preventDefault(); goTo(r); } }, ...text);
  // CV-O3 (2026-12-13): every key in the notice, the one in the link included, is a quoted element.
  const keyed = r.key !== null && r.key !== undefined;
  const link = keyed ? go('Go to ', q(r.key))
    : SAVE_REFUSED_LINK_TEXT[r.place] && r.code ? go(SAVE_REFUSED_LINK_TEXT[r.place]) : null;
  // The refusal's own reason (the row's message, quoted), then its code; the row itself stays where the notice says.
  const reason = () => h('span', { 'data-quoted': true, class: 'q', 'data-testid': 'save-refusal-reason' }, r.message);
  // CV-O3 (2026-12-14, Q-D3): an act the save would record was made with no name.
  if (r.unnamed) {
    const U = SAVE_REFUSED_UNNAMED_TEXT;
    const ul = r.place === 'merge' ? go('Go to the merge') : r.place === 'split' ? go('Go to the split') : go('Go to ', q(r.key));
    return h('p', { 'data-testid': 'save-refusal', role: 'alert', class: 'note refusal' },
      h('span', { 'data-testid': 'save-refusal-reason' }, U[0], r.unnamed.act, U[1], q(r.unnamed.target), U[2]), ' ', ul);
  }
  const onThing = r.place === 'thing';
  const T = onThing ? SAVE_REFUSED_THING_TEXT : SAVE_REFUSED_TEXT, N = onThing ? SAVE_REFUSED_THING_NO_MESSAGE_TEXT : SAVE_REFUSED_NO_MESSAGE_TEXT;
  const K = SAVE_REFUSED_NO_KEY_TEXT[SAVE_REFUSED_NO_KEY_TEXT[r.place] ? r.place : 'none'];
  const body = !r.code ? (keyed ? notRecordedEl(r.text, r.key) : [r.text])
    : !keyed ? [K[0], r.message !== null ? reason() : '—', K[1], q(r.code), K[2]]
      : r.message ? [T[0], q(r.key), T[1], reason(), T[2], q(r.code), T[3]]
        : [N[0], q(r.key), N[1], q(r.code), N[2]];
  if (r.notReady) {
    // CV-O3 (2026-12-19, UAT-3, A merge not ready to save): `Nothing was saved. ` and the merge's text, with Go to the
    // merge; the original diagnostic (the notice's text after `Nothing was saved. `) in closed details under it.
    const toMerge = h('a', { href: '#', 'data-testid': 'save-refusal-link', onclick: (e) => { e.preventDefault(); goTo({ place: 'merge', merge: r.notReady.id }); } }, 'Go to the merge');
    return h('div', { 'data-testid': 'save-refusal', role: 'alert', class: 'note refusal' },
      h('p', { class: 'refusal-text' }, body[0], P(notReadyText(r.notReady.fields)), ' ', toMerge),
      h('details', { 'data-testid': 'save-refusal-details', class: 'refusal-details' },
        h('summary', {}, NOT_READY_DIAGNOSTIC_SUMMARY),
        h('p', { 'data-testid': 'save-refusal-diagnostic' }, body.slice(1))));
  }
  return h('p', { 'data-testid': 'save-refusal', role: 'alert', class: 'note refusal' }, body, link ? [' ', link] : null);
}

/** CV-O3: the not-recorded text, its key quoted. */
function notRecordedEl(text, key) {
  const i = text.indexOf(key);
  return i < 0 ? [text] : [text.slice(0, i), q(key), text.slice(i + key.length)];
}

function renderSaved() {
  fill('saved',
    refusalEl(),
    withdrawalNote && project.mode !== 'project' ? h('p', { 'data-testid': 'withdrawal-note', class: 'note withdrawal' }, WITHDRAWAL_TEXT) : null,
    S.savedFiles.length ? h('ul', {}, S.savedFiles.map((f) => h('li', {}, f.name, ' ', h('code', { class: 'hash' }, f.sha256.slice(0, 8))))) : null);
}

/** CV-O2 (v1.0): the Merge with… and Split… dialogs. */
function thingDialogEl() {
  const { kind, block: b } = thingDialog;
  const close = () => closeThingDialog();
  if (kind === 'merge') return mergeDialogEl(b);
  const n = b.splitCandidates.length;
  const update = () => {
    const k = document.querySelectorAll('[data-testid="dialog-split"] input[type=checkbox]:checked').length;
    document.getElementById('tdialog-go').disabled = k === 0 || k === n;
  };
  const boxes = b.splitCandidates.map((k) => h('label', { class: 'choice' }, h('input', { type: 'checkbox', value: k, 'aria-label': k, onchange: update }), ' ', q(k)));
  const go = () => {
    const keys = [...document.querySelectorAll('[data-testid="dialog-split"] input[type=checkbox]:checked')].map((x) => x.value);
    thingDialog = null;
    // J-M7-2: the split is judged against this block's attributes, those the dialog listed (its section's).
    const r = doAct('splitThing', b.token, keys, actTime(new Date()), b.reportId);
    say(r.message || '');
    render();
  };
  return h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tdialog-title', 'data-testid': 'dialog-split', class: 'dialog' },
    h('p', { id: 'tdialog-title' }, splitTitle(b.name)),
    h('div', { class: 'choices' }, boxes),
    h('div', { class: 'acts' }, h('button', { type: 'button', id: 'tdialog-go', disabled: true, onclick: go }, 'Split'), h('button', { type: 'button', onclick: close }, 'Cancel')));
}

/**
 * CV-O2 (2026-12-19, UAT-3, **Merge with…, readable**): the Merge dialog, titled `Merge {thing} with`. Each choice (the
 * candidates as before) is labelled by its thing, its fields, `Known from the previous SDD` or `In Reply {h}`; while a
 * choice is selected the dialog says what the merge will mean; ids and keys are in its details. Merge, Cancel, Escape
 * and what Merge records are as before.
 */
function mergeDialogEl(b) {
  const V = currentView;
  const groups = V ? V.rv.groups : [];
  const multi = groups.length > 1;
  const order = new Map(session.items().map((it, i) => [it.key, i]));
  /** The attribute items currently about a thing, wherever shown, in skeleton order, as [{name, type}]. */
  const fieldsOf = (tok) => {
    const list = [];
    for (const g of groups) for (const bl of g.blocks) for (const it of bl.items) if (it.kind === 'attribute' && it.thing === tok && !list.includes(it)) list.push(it);
    list.sort((x, y) => (order.get(x.key) ?? 0) - (order.get(y.key) ?? 0));
    return list.map((it) => ({ key: it.key, name: V.cm.items.get(it.key)?.name ?? it.key, type: V.cm.items.get(it.key)?.typeName ?? '' }));
  };
  /**
   * CV-O2, Order (UAT3-B1 settled): a group's fields in its field order: for each thing of the group's thing order, the
   * attribute items currently about the group (wherever shown) whose shown proposal is about that thing, in skeleton
   * order; any other item about the group after them.
   */
  const groupFields = (tok, orderToks) => {
    const all = [];
    for (const g of groups) for (const bl of g.blocks) for (const it of bl.items) if (it.kind === 'attribute' && it.thing === tok && !all.includes(it)) all.push(it);
    const rank = (it) => { const i = orderToks.indexOf(it.aboutToken); return i < 0 ? orderToks.length : i; };
    all.sort((x, y) => rank(x) - rank(y) || (order.get(x.key) ?? 0) - (order.get(y.key) ?? 0));
    return all.map((it) => ({ key: it.key, name: V.cm.items.get(it.key)?.name ?? it.key, type: V.cm.items.get(it.key)?.typeName ?? '' }));
  };
  const selfOrder = (b.order || []).map((t) => t.token);
  const self = b.face;
  const selfParts = faceParts(self);
  const choices = b.mergeOptions.map((x) => ({ ...x, fields: fieldsOf(x.token) }));
  const effectHost = h('div', { id: 'tdialog-effect', class: 'dialog-effect', 'aria-live': 'polite' });
  const showEffect = (token) => {
    const x = choices.find((c) => c.token === token);
    if (!x) { effectHost.replaceChildren(); return; }
    // The field order the merge would have if Merge were pressed now: the chosen thing's group, then this thing's.
    const seq = [...groupFields(x.token, x.order || [x.token]), ...groupFields(b.token, selfOrder.length ? selfOrder : [b.token])];
    const names = fieldNameList(seq.filter((f, i) => seq.findIndex((g) => g.key === f.key) === i));
    effectHost.replaceChildren(h('p', { 'data-testid': 'dialog-merge-effect', class: 'dialog-merge-effect' }, P(mergeEffect(selfParts, faceParts(x), names))));
  };
  const radios = choices.map((x) => {
    const names = fieldNameList(x.fields);
    const input = h('input', { type: 'radio', name: 'merge-with', value: x.token, 'data-thing': x.name, 'data-report': x.known ? null : x.reportSha, 'data-known': x.known ? true : null,
      onchange: () => { thingDialog.selected = x.token; showEffect(x.token); } });
    if (thingDialog.selected === x.token) input.checked = true;
    return h('div', { 'data-testid': 'merge-choice', class: 'merge-choice' },
      h('label', { class: 'choice' }, input,
        h('span', { class: 'choice-body' },
          h('span', { 'data-testid': 'choice-thing', class: 'choice-thing' }, P(faceParts(x))), ' ',
          h('span', { 'data-testid': 'choice-fields', class: 'choice-fields' }, P(choiceFields(names))),
          x.known ? [' ', h('span', { 'data-testid': 'thing-known', class: 'tag' }, KNOWN_THING_TEXT)] : null,
          multi && !x.known ? [' ', h('span', { 'data-testid': 'choice-reply', class: 'choice-reply' }, P(inReply((x.reportSha ?? '').slice(0, 8))))] : null)));
  });
  if (thingDialog.selected) showEffect(thingDialog.selected);
  const go = () => {
    const c = document.querySelector('[data-testid="dialog-merge"] input[type=radio]:checked');
    if (!c) return;
    thingDialog = null;
    // CV-O2 (2026-12-14, J-M6-6): the merge is made in the section of this block. 2026-12-19 (UAT-3): focus then moves
    // to the new merge note.
    const r = doAct('mergeThings', b.token, c.value, actTime(new Date()), b.reportId);
    say(r.message || '');
    if (r.ok) pendingFocus = { kind: 'merge-note', merge: mergeId(b.token, c.value) };
    render();
  };
  return h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tdialog-title', 'data-testid': 'dialog-merge', class: 'dialog dialog-merge' },
    h('p', { id: 'tdialog-title', class: 'dialog-title' }, P(mergeDialogTitle(selfParts))),
    h('p', { 'data-testid': 'dialog-merge-intro', class: 'dialog-merge-intro' }, MERGE_DIALOG_INTRO),
    h('div', { class: 'choices', role: 'radiogroup', 'aria-labelledby': 'tdialog-title' }, radios),
    effectHost,
    h('p', { 'data-testid': 'dialog-merge-no-accept', class: 'dialog-merge-no-accept' }, MERGE_NO_ACCEPT),
    h('div', { class: 'acts' }, h('button', { type: 'button', id: 'tdialog-go', onclick: go }, 'Merge'), h('button', { type: 'button', onclick: () => closeThingDialog() }, 'Cancel')),
    // Its details come after the buttons, so that Tab from a choice reaches Merge (UAT-3, check 8).
    h('details', { 'data-testid': 'dialog-merge-details', class: 'dialog-merge-details' },
      h('summary', {}, DETAILS_SUMMARY),
      h('p', { class: 'detail', 'data-testid': 'detail-line' }, 'This thing: ', P(thingRef(self))),
      choices.map((x, i) => h('p', { class: 'detail', 'data-testid': 'detail-line' }, `Choice ${i + 1}: `, P(thingRef(x))))));
}

/** CV-O2 (2026-12-13, OO-7): Cancel or Escape closes the Merge or Split dialog with no act; focus returns to its button. */
function closeThingDialog() {
  if (!thingDialog) return;
  returnFocus = { token: thingDialog.block.token, label: thingDialog.kind === 'merge' ? 'Merge with…' : 'Split…' };
  thingDialog = null;
  render();
  const blockEl = [...document.querySelectorAll('[data-testid="thing"]')].find((x) => x.getAttribute('data-token') === returnFocus.token);
  const btn = blockEl ? [...blockEl.querySelectorAll(':scope > .acts > button')].find((b) => b.textContent === returnFocus.label) : null;
  returnFocus = null;
  if (btn) btn.focus();
}

/** CV-O3 (2026-12-13, OO-8): Start without previous SDD, after the confirmation when the session holds anything. */
function onStartWithout() {
  if (session.startWithoutNeedsConfirm() && !startDialog) { startDialog = true; render(); return; }
  startDialog = false;
  session.startWithoutPrevious();
  saveRefusal = null;
  say('Started without the previous SDD.');
  render();
}

function renderDialog() {
  if (startDialog) {
    fill('dialog-host', h('div', { class: 'backdrop' }, h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'sdialog-text', 'data-testid': 'dialog-start-without', class: 'dialog' },
      h('p', { id: 'sdialog-text' }, START_WITHOUT_CONFIRM_TEXT),
      h('div', { class: 'acts' },
        h('button', { type: 'button', id: 'sdialog-export', onclick: () => { onExportReview(); } }, 'Export review details'),
        h('button', { type: 'button', onclick: onStartWithout }, 'Start without previous SDD'),
        h('button', { type: 'button', onclick: () => { startDialog = false; render(); } }, 'Cancel')))));
    const first = document.getElementById('sdialog-export');
    if (first && !first.contains(document.activeElement) && !document.querySelector('[data-testid="dialog-start-without"]').contains(document.activeElement)) first.focus();
    return;
  }
  if (thingDialog) {
    fill('dialog-host', h('div', { class: 'backdrop' }, thingDialogEl()));
    const first = document.querySelector('#dialog-host input:checked') ?? document.querySelector('#dialog-host input');
    if (first) first.focus();
    return;
  }
  if (!dialog) { fill('dialog-host'); return; }
  const text = bulkConfirmText(dialog.n, '\u0000').split('\u0000');
  const el = h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dialog-text', class: 'dialog' },
    h('p', { id: 'dialog-text' }, text[0], q(dialog.name), text[1]),
    h('div', { class: 'acts' },
      h('button', { type: 'button', id: 'dialog-confirm', onclick: confirmBulk }, 'Confirm'),
      h('button', { type: 'button', onclick: () => { dialog = null; render(); } }, 'Cancel')));
  fill('dialog-host', h('div', { class: 'backdrop' }, el));
  const c = document.getElementById('dialog-confirm');
  if (c) c.focus();
}

function render() {
  project.renderPanel();
  const inProject = project.mode === 'project';
  $('files-controls').hidden = inProject;
  // prop-006: in project mode the operator steps are the main pane of an open draft, and nothing else.
  $('draft-steps').hidden = inProject && !project.live;
  $('save').textContent = inProject ? 'Save SDD to project' : 'Save SDD';
  // CV-O3 (v0.10): Export review details beside Save SDD in the single-file page; a project keeps them (More actions).
  $('export-review').hidden = inProject;
  // PR-O7(a): an input that is not admitted opens nothing, so no prompt can be built from it. Readiness and findings
  // never hide or disable a control (PR-O7(c)).
  $('prompt-controls').hidden = session.notAdmitted();
  const o = session.outcomeView();
  const view = makeView(o);
  currentView = view;
  renderInventory(view);
  renderBatches();
  renderOutcome(o, view);
  renderItems(view ? view.o : o, view);
  renderSaved();
  renderDialog();
  $('message').textContent = messageText;
  if (!thingDialog && !dialog && !startDialog) applyPendingFocus();
}

function say(text) {
  messageText = text || '';
}

// ---------- acts ----------

async function readFile(input) {
  const f = input.files && input.files[0];
  if (!f) return null;
  const buf = new Uint8Array(await f.arrayBuffer());
  input.value = '';
  return buf;
}

async function onOpenSchema(e) {
  const bytes = await readFile(e.target);
  if (!bytes) return;
  session.openSchema(bytes);
  withdrawalNote = false;
  say('');
  render();
}

async function onOpenPrevious(e) {
  const bytes = await readFile(e.target);
  if (!bytes) return;
  const r = session.openPrevious(bytes);
  say(r.rows && r.rows.length ? 'The file was refused; nothing changed.' : '');
  render();
}

/** Acts that change the operator session go through the work session in project mode (recorded, autosaved). */
function doAct(method, ...args) {
  return project.live ? project.act(method, ...args) : session[method](...args);
}

function onBuild() {
  const r = doAct('buildPromptSet', $('budget').value, $('max-lines').value);
  say(r.message || '');
  render();
}

// PR-O6(a): the clipboard must hold the prompt's exact bytes. The async Clipboard API is used, except on Windows:
// there Chromium's async writeText / ClipboardItem write every LF as CRLF (measured: readText returns CR LF pairs
// for a text with LF only), while a copy event whose clipboardData is set explicitly keeps the bytes. Each path
// falls back to the other if the browser refuses it.
const WINDOWS = /win/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '');

function copyViaEvent(text) {
  let set = false;
  const onCopy = (e) => { e.clipboardData.setData('text/plain', text); e.preventDefault(); set = true; };
  document.addEventListener('copy', onCopy);
  try {
    document.execCommand('copy');
  } catch {
    set = false;
  } finally {
    document.removeEventListener('copy', onCopy);
  }
  return set;
}

function copyViaAsyncApi(text) {
  try {
    return navigator.clipboard.writeText(text).then(() => true, () => false);
  } catch {
    return Promise.resolve(false);
  }
}

function copyPrompt(id) {
  const p = doAct('activate', id);
  const done = (ok) => { say(ok ? 'Copied to the clipboard.' : 'The browser did not allow copying to the clipboard.'); render(); };
  if (WINDOWS) {
    if (copyViaEvent(p.text)) done(true);
    else copyViaAsyncApi(p.text).then(done);
    return;
  }
  copyViaAsyncApi(p.text).then((ok) => done(ok || copyViaEvent(p.text)));
}

function onCheck() {
  const r = doAct('checkPaste', $('paste').value);
  say(r.message || '');
  render();
}

function onRepair() {
  const r = doAct('buildRepair');
  say(r.message || '');
  render();
}

function act(key, decision) {
  const r = doAct('decide', key, decision, actTime(new Date()));
  say(r.message || '');
  // CV-O2 (2026-12-19, UAT-3, check 8): focus stays on the control, so a keyboard user goes on from where they were.
  pendingFocus = { kind: 'item-control', key, label: decision === 'accept' ? 'Accept' : 'Reject' };
  render();
}

/** CV-O2 (v1.0): an act on a thing or a relation, recorded with the name at the act and its time. */
function thingAct(method, ...args) {
  const r = doAct(method, ...args, actTime(new Date()));
  say(r.message || '');
  render();
}

/** CV-O2 (v0.10): Reconsider, Keep as carried, Clear decision, each recorded with the name at the act and its time. */
function itemAct(method, key, label = null) {
  const r = doAct(method, key, actTime(new Date()));
  say(r.message || '');
  if (label) pendingFocus = { kind: 'item-control', key, label };
  render();
}

/** CV-O2 (2026-12-19, UAT-3): moves focus as the last act asked (pendingFocus), once its render is done. Records nothing. */
function applyPendingFocus() {
  const f = pendingFocus;
  pendingFocus = null;
  if (!f) return;
  const all = (sel) => [...document.querySelectorAll(sel)];
  if (f.kind === 'merge-note') {
    const el = all('[data-testid="merge-note"]').find((x) => x.getAttribute('data-merge') === f.merge);
    if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); }
  } else if (f.kind === 'thing-node') {
    const blocks = all('[data-testid="thing"]').filter((x) => x.getAttribute('data-token') === f.token);
    const el = blocks.find((x) => x.getAttribute('data-report') === f.report) ?? blocks[0];
    const node = el ? el.querySelector(':scope > [data-testid="structure"] [data-testid="structure-thing"]') : null;
    if (node) { node.scrollIntoView({ block: 'center' }); node.focus({ preventScroll: true }); }
  } else if (f.kind === 'item-control') {
    const it = all('[data-testid="item"]').find((x) => x.getAttribute('data-key') === f.key);
    if (!it) return;
    const b = [...it.querySelectorAll('[data-testid="controls"] button')].find((x) => x.textContent === f.label && !x.disabled);
    (b ?? it).focus({ preventScroll: true });
  }
}

function openDialog(n) {
  const name = S.acceptorName;
  if (name.trim().length === 0) { say('Type your name first.'); render(); return; }
  dialog = { n, name };
  render();
}

function confirmBulk() {
  if (!dialog) return;
  const r = doAct('acceptAll', dialog.n, actTime(new Date()));
  dialog = null;
  say(r.message || '');
  render();
}

function download(name, bytes, type = 'application/ld+json') {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const a = h('a', { download: name, style: 'display:none' });
  a.href = url;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function onSave() {
  if (project.mode === 'project' && !project.live) { say('Open a project folder, then start or resume an SDD first.'); render(); return; }
  // CV-O2, CV-O3 (2026-12-14): a save commits a Null-equivalents entry typed and not yet committed, first, as one act.
  const at = actTime(new Date());
  for (const input of document.querySelectorAll('input[aria-label="Null-equivalents"]')) {
    const key = input.closest('[data-testid="item"]')?.getAttribute('data-key');
    if (!key || !neTyped.has(key)) continue;
    neTyped.delete(key);
    doAct('setNullEquivalents', key, input.value, at);
  }
  const r = session.buildSdd();
  if (!r.bytes && r.unnamed) {
    // CV-O3 (2026-12-14, Q-D3): the act with no name, beside Save SDD, with a link to it; nothing is saved.
    const u = r.unnamed;
    saveRefusal = {
      session, at: refusalStamp(), place: u.place.kind, key: u.place.kind === 'item' ? u.place.key : u.place.kind === 'thing' ? u.place.key : null,
      thing: u.place.token ?? null, merge: u.place.kind === 'merge' ? mergeId(u.place.merge.a, u.place.merge.b) : null,
      code: null, message: null, text: r.message, unnamed: u,
    };
    say(r.message);
    render();
    return;
  }
  if (!r.bytes) {
    say(r.message || 'Nothing was saved.');
    // CV-O3 (2026-12-18, UAT-1): a C-S6 refusal's row is the save preview's, already where it fails (made from this
    // same state at the render); the refused save adds no second copy and replaces no outcome. Nothing is downloaded.
    // rc.3 UX review: and beside Save SDD, with a link to where its row is (CV-O3, 2026-12-13: an item, a thing's
    // block, a merge note, a split's block or the previous-SDD line).
    const row = r.rows && r.rows[0];
    const place = r.place ? r.place.kind : null;
    saveRefusal = {
      session, at: refusalStamp(), place, key: row ? row.key : r.unrecorded ?? null, thing: (r.things && r.things[0]) ?? null,
      merge: place === 'merge' ? mergeId(r.place.merge.a, r.place.merge.b) : null,
      code: row ? row.code : null, message: row ? row.message ?? null : null, text: r.message || 'Nothing was saved.',
      notReady: r.notReady ?? null,
    };
    render();
    return;
  }
  saveRefusal = null;
  if (S.outcome && S.outcome.onItems) S.outcome = null; // an earlier refusal on save no longer holds
  if (project.mode === 'project') { project.save(r.bytes); return; }
  const name = saveFileName(new Date());
  download(name, r.bytes);
  session.recordSaved(name, r.bytes);
  withdrawalNote = r.withdrawn.length > 0;
  say(`Saved as a new download: ${name}`);
  render();
}

/** CV-O3 (v0.10; v1.0: `sdd-relay-material/3`, its acts on things included): the single-file session's review details, as a download. */
function onExportReview() {
  const material = session.reviewDetails({ session: pageSession });
  download(reviewFileName(pageSession), new TextEncoder().encode(JSON.stringify(material, null, 2) + '\n'), 'application/json');
  say('Review details downloaded: the prompts, replies, check reports and acts.');
  render();
}

function init() {
  $('open-schema').addEventListener('change', onOpenSchema);
  $('open-previous').addEventListener('change', onOpenPrevious);
  $('build').addEventListener('click', onBuild);
  $('check').addEventListener('click', onCheck);
  // CV-O2 (2026-12-14, Q-D3): the controls that need a name follow it as it is typed or cleared.
  $('name').addEventListener('input', (e) => { doAct('setName', e.target.value); render(); });
  $('save').addEventListener('click', onSave);
  $('export-review').addEventListener('click', onExportReview);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && thingDialog) { closeThingDialog(); return; }
    if (e.key === 'Escape' && (dialog || startDialog)) { dialog = null; startDialog = false; render(); }
  });
  // The name field starts empty and is never filled by the tool (PR-O1(c)).
  $('name').value = '';
  window.addEventListener('beforeunload', (e) => { if (project.beforeUnload()) { e.preventDefault(); e.returnValue = ''; } });
  render();
}

// The project panel (ADR-010). A resumed session brings its own operator state, including the acceptor's name the
// person typed in it; a new session starts with the name field empty, as the page does (PR-O1(c)).
const project = createProjectView({
  h, q, fill, render, say, download, resources: RESOURCES, problemRow,
  /** An opened SDD's review (prop-006 §2): every item of a replayed session, read-only, with its mark. */
  itemsView: (op, relLine = null) => reviewEl(op, null, { readOnly: true, marks: true, relLine }),
  /** CV-O4 (2026-12-19, UAT-2): the saved cards and the relationship index of a version-4 SDD, or null. */
  savedView,
  /**
   * A schema's or contract's types and attributes, as the Open step shows them (prop-006 §1.2); for a contract its
   * readiness and findings too, and for an input that is not admitted its rows only (PR-O7).
   */
  sourceView(bytes) {
    const op = createSession(RESOURCES);
    op.openSchema(bytes);
    const inv = op.state.inventory;
    const o = op.outcomeView();
    return [
      o && o.rows.length ? h('div', { class: 'rows' }, o.rows.map(problemRow)) : null,
      inventoryParts(op),
      inv && (inv.objectTypes.length || inv.attributes.length) ? renderSource(inv) : null,
    ];
  },
  setSession(op) {
    session = op ?? createSession(RESOURCES);
    S = session.state;
    $('name').value = S.acceptorName;
    $('paste').value = '';
  },
});

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
