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

import { RESOURCES } from 'sdd:resources';
import {
  createSession, actTime, saveFileName, bulkConfirmText, reviewFileName,
  RECONSIDERING_TEXT, CARRIED_TEXT, STALE_PROMPTS_TEXT, WITHDRAWAL_TEXT, SAVE_REFUSED_TEXT, SAVE_REFUSED_NO_MESSAGE_TEXT, RECONSIDER_NEXT_TEXT,
} from './session.mjs';
import { createProjectView } from './project-view.mjs';

let session = createSession(RESOURCES);
let S = session.state;
let messageText = '';
let dialog = null; // {n, name}
let withdrawalNote = false; // CV-O3 (v0.10): the last single-file save rejected a carried acceptance
// CV-O3 (rc.3 UX review): the last save was refused; shown beside Save SDD, with its reason, until the state changes.
let saveRefusal = null; // {session, at: refusalStamp(), key, code, text}
// CV-O3: the notice holds while nothing has changed since the save: no act, save, checked reply or opened file.
const refusalStamp = () => ({ acts: S.acts.length, pastes: S.pastes.length, schema: S.schemaBytes, previous: S.previousBytes, outcome: S.outcome });
const sameStamp = (a, b) => a.acts === b.acts && a.pastes === b.pastes && a.schema === b.schema && a.previous === b.previous && a.outcome === b.outcome;
/** The single-file page's session id (the review details' file name, CV-O3 v0.10): 12 lowercase alphanumerics. */
const newSessionId = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
let pageSession = newSessionId();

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
  return h('div', { 'data-testid': 'problem-row', class: 'problem-row' },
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

function renderInventory() {
  const inv = S.inventory;
  const out = [];
  const prev = session.previousLine();
  if (prev) {
    out.push(h('p', { class: 'note', 'data-testid': 'previous' }, 'Previous SDD open: ', qOrDash(prev.name), ', ',
      `${prev.m} mapping(s), ${prev.o} open, ${prev.r} retired.`));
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
      sep([q(w.code), q(w.key), h('span', {}, q(w.bytes), ' bytes'), h('span', {}, 'budget ', q(w.budget))], ' · '))));
}

function renderOutcome() {
  const o = session.outcomeView();
  if (!o) { fill('outcome'); return o; }
  fill('outcome',
    o.status ? h('p', { 'data-testid': 'status', class: o.report.status === 'validated' ? 'status ok' : 'status bad' }, o.status) : null,
    o.rows.length ? h('div', { class: 'rows' }, o.rows.map(problemRow)) : null,
    o.canRepair ? h('button', { type: 'button', onclick: onRepair }, 'Build repair prompt') : null);
  return o;
}

const FIELDS = ['recordClass', 'referentClass', 'iceClass', 'relation'];

/**
 * One item of an operator session `op`. `marks` (project mode, prop-006 §3): a ✓, ✗ or ○ before the key and the
 * word `undecided` on an undecided item, so a border color is never the only sign; the single-file page keeps the
 * v1.1 rendering. `readOnly`: no acts (an opened SDD's review, prop-006 §2).
 */
function itemEl(op, it, { readOnly = false, itemRows = new Map(), marks = false } = {}) {
  const m = it.mapping || (it.decision && it.decision.carried ? it.decision.record : null);
  const d = it.decision ? it.decision.decision : null;
  const by = q(it.decision?.by ?? '—');
  // CV-O2 (v0.10): a carried acceptance being reconsidered, or whose decision in this session was cleared, says that it
  // is what will be saved; otherwise the decision and its name.
  const decisionText = !it.decision ? []
    : it.decision.carried && it.decision.cleared ? [CARRIED_TEXT[0], by, CARRIED_TEXT[1]]
      : it.decision.carried && it.decision.reconsidered ? [RECONSIDERING_TEXT[0], by, RECONSIDERING_TEXT[1]]
        : [d === 'accept' ? 'Accepted by ' : 'Rejected by ', by];
  const acts = readOnly ? [] : [
    it.canDecide ? h('button', { type: 'button', class: 'accept', onclick: () => act(it.key, 'accept') }, 'Accept') : null,
    it.canDecide ? h('button', { type: 'button', class: 'reject', onclick: () => act(it.key, 'reject') }, 'Reject') : null,
    it.canReconsider ? h('button', { type: 'button', onclick: () => itemAct('reconsider', it.key) }, 'Reconsider') : null,
    it.canKeep ? h('button', { type: 'button', onclick: () => itemAct('keepCarried', it.key) }, 'Keep as carried') : null,
    it.canClear ? h('button', { type: 'button', onclick: () => itemAct('clearDecision', it.key) }, 'Clear decision') : null,
    it.canDecide && it.kind === 'attribute' ? h('label', { class: 'ne' }, 'Null-equivalents ',
      h('input', { type: 'text', 'aria-label': 'Null-equivalents', autocomplete: 'off', spellcheck: 'false', placeholder: 'e.g. N/A, -',
        value: it.nullEquivalentsText, oninput: (e) => doAct('setNullEquivalents', it.key, e.target.value) })) : null,
  ].filter(Boolean);
  return h('div', { 'data-testid': 'item', 'data-key': it.key, class: `item ${d ?? 'undecided'}${it.reconsidered ? ' reconsidered' : ''}`, 'data-undecided': marks && !d ? true : null,
    'data-reconsidered': it.reconsidered ? true : null, tabindex: marks ? '-1' : null },
    h('div', { class: 'item-head' },
      marks ? h('span', { class: `mark ${d ?? 'undecided'}`, 'aria-hidden': 'true' }, d === 'accept' ? '✓' : d === 'reject' ? '✗' : '○') : null,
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
    acts.length ? h('div', { class: 'acts' }, acts) : null,
    (itemRows.get(it.key) || []).map(problemRow));
}

function renderItems(o) {
  const items = session.items();
  const itemRows = o ? o.itemRows : new Map();
  const n = session.bulkKeys().length;
  const marks = project.mode === 'project' && project.live;
  fill('bulk', n > 0 ? h('button', { type: 'button', onclick: () => openDialog(n) }, `Accept all ${n} validated`) : null);
  fill('items',
    session.reconsiderPending().length ? h('p', { 'data-testid': 'reconsider-next', class: 'note' }, RECONSIDER_NEXT_TEXT) : null,
    items.map((it) => itemEl(session, it, { itemRows, marks })));
}

/** CV-O3 (rc.3 UX review): moves to the item a refused save names, and focuses it. */
function goToItem(key) {
  const el = [...document.querySelectorAll('[data-testid="item"]')].find((x) => x.getAttribute('data-key') === key);
  if (!el) return;
  el.setAttribute('tabindex', '-1');
  el.scrollIntoView({ block: 'center' });
  el.focus();
}

function refusalEl() {
  const r = saveRefusal;
  if (!r || r.session !== session || !sameStamp(r.at, refusalStamp())) return null;
  const link = r.key ? h('a', { href: '#', 'data-testid': 'save-refusal-link', onclick: (e) => { e.preventDefault(); goToItem(r.key); } }, `Go to ${r.key}`) : null;
  // The refusal's own reason (the row's message, quoted), then its code; the row itself stays on the item.
  const T = SAVE_REFUSED_TEXT, N = SAVE_REFUSED_NO_MESSAGE_TEXT;
  const body = !r.code ? [r.text]
    : r.message ? [T[0], q(r.key), T[1], h('span', { 'data-quoted': true, class: 'q', 'data-testid': 'save-refusal-reason' }, r.message), T[2], q(r.code), T[3]]
      : [N[0], q(r.key), N[1], q(r.code), N[2]];
  return h('p', { 'data-testid': 'save-refusal', role: 'alert', class: 'note refusal' }, body, link ? [' ', link] : null);
}

function renderSaved() {
  fill('saved',
    refusalEl(),
    withdrawalNote && project.mode !== 'project' ? h('p', { 'data-testid': 'withdrawal-note', class: 'note withdrawal' }, WITHDRAWAL_TEXT) : null,
    S.savedFiles.length ? h('ul', {}, S.savedFiles.map((f) => h('li', {}, f.name, ' ', h('code', { class: 'hash' }, f.sha256.slice(0, 8))))) : null);
}

function renderDialog() {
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
  renderInventory();
  renderBatches();
  const o = renderOutcome();
  renderItems(o);
  renderSaved();
  renderDialog();
  $('message').textContent = messageText;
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
  const r = doAct('buildPromptSet', $('budget').value);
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
  render();
}

/** CV-O2 (v0.10): Reconsider, Keep as carried, Clear decision, each recorded with the name at the act and its time. */
function itemAct(method, key) {
  const r = doAct(method, key, actTime(new Date()));
  say(r.message || '');
  render();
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
  const r = session.buildSdd();
  if (!r.bytes) {
    say(r.message || 'Nothing was saved.');
    // CV-O3 (v0.10): a C-S6 refusal (R-S35's E-ACC-RANGE) is shown on the item it names; nothing is downloaded.
    if (r.rows) S.outcome = { kind: 'refusal', rows: r.rows, onItems: true };
    // rc.3 UX review: and beside Save SDD, with a link to that item.
    const row = r.rows && r.rows[0];
    saveRefusal = { session, at: refusalStamp(), key: row?.key ?? r.unrecorded ?? null, code: row?.key ? row.code : null, message: row?.key ? row.message ?? null : null, text: r.message || 'Nothing was saved.' };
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

/** CV-O3 (v0.10): the single-file session's review details, `sdd-relay-material/2`, as a download. */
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
  $('name').addEventListener('input', (e) => doAct('setName', e.target.value));
  $('save').addEventListener('click', onSave);
  $('export-review').addEventListener('click', onExportReview);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dialog) { dialog = null; render(); }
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
  itemsView: (op) => op.items().map((it) => itemEl(op, it, { readOnly: true, marks: true })),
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
