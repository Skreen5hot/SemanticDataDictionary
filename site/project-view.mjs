// site/project-view: the project screen (SDD v1.2 project mode; prop-005 §1–§6 as revised by prop-006). Two panes,
// as in VS Code: a sidebar that always stays (the project's schemas, SDDs and drafts, and its details), and a main
// pane showing the one thing open: a schema, a draft (app.mjs's operator steps) or a saved SDD with its full review,
// read-only. A status bar runs along the bottom. It drives site/project-mode.mjs over a folder the person picked.
//
// The page shows a person's terms: a draft is an unfinished work session, review details are a saved SDD's prompts,
// replies, check reports and (v0.10) acts. The files are unchanged: an SDD's review is found by replaying the work file that
// committed it, never attached and never written (prop-006 §2).
//
// Text rules as in app.mjs: every string from a file (paths, names, codes) is set as text inside a `data-quoted`
// element; everything else is a fixed label.

import { folderAccess, explainFolderError } from '../vendor/edge-project-store/browser/access.mjs';
import { saveFolder, loadFolder } from '../vendor/edge-project-store/browser/handle-store.mjs';
import { browserBackend } from '../vendor/edge-project-store/src/browser-backend.mjs';
import { STAGES } from '../vendor/edge-project-store/src/contract.mjs';
import { openProjectMode, createNewProject, DRAFT_NOT_CONTINUED_TEXT } from './project-mode.mjs';
import { EARLIER_SDD_TEXT } from './session.mjs';

const HANDLE_KEY = 'sdd-project-folder';
const WRITE_LABELS = ['SDD', 'record', 'revision'];
export const REMOVE_TEXT = 'This removes the review details of this SDD: its prompts, replies and check reports. The SDD itself is kept, and keeps their hashes.';
export const DISCARD_TEXT = 'This discards the draft and every decision in it. Nothing from it has been saved to the project.';
/** CV-O4 (rc.3 UX review): New SDD from this, disabled only when no version of the SDD's schema is in the project. */
export const NO_RERUN_TEXT = 'The schema this SDD was made from is not in this project. Add it to start a new SDD from this one.';
/** CV-O4 (rc.3 UX review): a draft started from an SDD on the same version of its schema, by either route. */
export const REOPENED_TEXT = 'Every mapping is carried. To change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.';
const NO_REVIEW_TEXT = 'The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.';
const MISMATCH_TEXT = 'Review details were found, but they don\'t rebuild this SDD. This shows what the SDD records.';
const CONFLICT_TEXT = 'This project has two current SDDs, saved on two PCs. Choose the one to keep.';
const DEEP_HINT = 'The project folder is probably too deep: browsers on Windows cannot write long paths, so keep the folder\'s own path under about 140 characters.';
const FINDING_TEXT = {
  'D1-INPUT-GONE': 'The schema this draft started from is no longer in the project.',
  'D1-INPUT-SUPERSEDED': 'The schema this draft started from is no longer current in its stage.',
  'D1-INPUT-OUT-OF-DATE': 'The schema this draft started from is out of date.',
  'D1-NEWER-INPUT': 'Its schema has a newer version.',
  'D2-HEADS-MOVED': 'A newer SDD was saved since this draft started.',
  'D5-TOOL-CHANGED': 'This draft was started by another version of SDD or under another term list: every mapping will be reopened (R-S17).',
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const time = (d) => d.toISOString().slice(11, 19);
const pad = (n) => String(n).padStart(2, '0');
/** `7 Nov 10:45`, in the page's local time. */
const when = (iso) => { if (!iso) return '—'; const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
/** `10:45` today, else `7 Nov`. */
const short = (iso) => { if (!iso) return ''; const d = new Date(iso); const t = new Date(); return d.toDateString() === t.toDateString() ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const ver = (v) => (v && v > 1 ? `v${v}` : '');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const randomId = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return [...bytes].map((b) => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
};

/**
 * Creates the project screen. `ui` is app.mjs's toolkit: {h, q, fill, render, say, setSession(op), resources,
 * download, problemRow, itemsView(op), sourceView(bytes)}.
 */
export function createProjectView(ui) {
  const { h, q, fill } = ui;
  const access = folderAccess(globalThis);
  const st = {
    handle: null, pm: null, report: null, schemas: [], sdds: [], conflicted: false, drafts: [], unreadable: [],
    work: null, findings: [], notProject: false, error: '', remembered: null, workStatus: '', saving: null, dialog: null,
    open: null, // {kind: 'schema' | 'sdd' | 'draft' | 'unreadable', key}
    view: null, // what the main pane shows for st.open (an opened SDD, a schema's bytes, a draft's copies)
    menu: null, // {key, items: [{label, run, disabled, title}], x, y}
    collapsed: { schemas: false, sdds: false, earlier: true, details: true },
    focus: null, // the tree row that holds the tab stop
  };
  let writes = 0;
  const fail = (e) => e?.code ?? e?.name ?? 'error';

  // ---------- opening a folder ----------

  async function openHandle(handle) {
    st.error = ''; st.notProject = false;
    const backend = browserBackend(handle);
    try {
      st.pm = await openProjectMode(backend, {
        randomId, resources: ui.resources,
        removeWork: async (name) => { const work = await (await handle.getDirectoryHandle('sdd')).getDirectoryHandle('work'); await work.removeEntry(name); },
        onWrite: () => { writes += 1; if (st.saving) { st.saving = { n: writes, label: WRITE_LABELS[writes - 1] ?? 'file' }; ui.render(); } },
      });
    } catch (e) {
      if (e?.code === 'NOT-A-PROJECT') { st.handle = handle; st.notProject = true; ui.render(); return; }
      st.error = `The folder could not be opened as a project (${fail(e)}).`;
      ui.render();
      return;
    }
    st.handle = handle;
    st.open = null; st.view = null;
    if (st.work) { st.work = null; ui.setSession(null); }
    try { await saveFolder(HANDLE_KEY, handle); } catch { /* remembering is a convenience (M2-b) */ }
    await refresh();
  }

  async function onOpenFolder() {
    let handle;
    try { handle = await globalThis.showDirectoryPicker({ mode: 'readwrite', id: 'sdd-project' }); } catch (e) {
      st.error = explainFolderError(e).message; ui.render(); return;
    }
    await openHandle(handle);
  }

  async function onReopen() {
    const handle = st.remembered.handle;
    try {
      const p = await handle.requestPermission({ mode: 'readwrite' });
      if (p !== 'granted') { st.error = 'Permission to use the folder was not given.'; ui.render(); return; }
    } catch (e) { st.error = explainFolderError(e).message; ui.render(); return; }
    await openHandle(handle);
  }

  async function onMakeProject() {
    const name = document.getElementById('project-name').value.trim() || st.handle.name;
    try { await createNewProject(browserBackend(st.handle), { id: `urn:uuid:${crypto.randomUUID()}`, name }); } catch (e) {
      st.error = `The folder could not be made a project (${fail(e)}).`; ui.render(); return;
    }
    await openHandle(st.handle);
  }

  /** Reads the folder again (⟳, and after every change this page makes). Only reads. */
  async function refresh() {
    st.report = await st.pm.evaluate();
    st.schemas = await st.pm.listSchemas(st.report);
    ({ sdds: st.sdds, conflicted: st.conflicted } = await st.pm.listSdds(st.report));
    ({ drafts: st.drafts, unreadable: st.unreadable } = await st.pm.listDrafts(st.report));
    st.findings = st.work ? st.pm.staleness(st.work.doc, st.report) : [];
    if (st.open?.kind === 'sdd' && !st.sdds.some((x) => x.path === st.open.key)) { st.open = null; st.view = null; }
    ui.render();
  }

  // ---------- what a row names ----------

  const schemaOf = (path) => st.schemas.find((s) => s.path === path) ?? null;
  const sddOf = (path) => st.sdds.find((s) => s.path === path) ?? null;
  const draftOf = (id) => st.drafts.find((d) => d.id === id) ?? null;
  const schemaTitle = (s) => [q(s?.name ?? s?.path ?? '—'), s && ver(s.version) ? ` ${ver(s.version)}` : ''];
  const liveCounts = () => {
    const op = st.work.op;
    const slots = op.state.skeleton ? op.state.skeleton.slots.length : 0;
    const decided = op.items().filter((it) => it.decision).length;
    return { slots, decided, undecided: slots - decided };
  };
  /** A draft's figures: the live session's when it is the one open, else as last saved. */
  const draftFigures = (d) => (st.work && st.work.doc.session === d.id ? { ...d, ...liveCounts(), findings: st.findings } : d);
  const draftWarnings = (d) => [
    ...(d.diverged ? ['This draft was saved on two PCs.'] : []),
    ...(d.error ? [`This draft cannot be continued now (${d.error}).`] : []),
    ...d.findings.map((f) => FINDING_TEXT[f.code] ?? f.code),
  ];
  const sddWarnings = (s) => (st.conflicted && s.head ? [CONFLICT_TEXT] : []);

  // ---------- acts ----------

  async function onAddSchema(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const bytes = new Uint8Array(await f.arrayBuffer());
    e.target.value = '';
    // v0.9 (N-4): a contract is added as kind `nsc`, a Jira schema as kind `schema` (R-S25); bytes that are neither are
    // refused with the core's E-USAGE detail, and nothing is written.
    try { const a = await st.pm.addSchema(bytes); ui.say(`Added to the project: ${a.path}`); await refresh(); openRow('schema', a.path); } catch (err) {
      ui.say(err?.code === 'E-USAGE' ? `The schema was not added (E-USAGE: ${err.message}).` : `The schema was not added (${fail(err)}).`); await refresh();
    }
  }

  async function begin(work, message) {
    st.work = work;
    ui.setSession(work.op);
    st.workStatus = work.lastWritten ? `Draft saved ${time(new Date())}` : '';
    st.open = { kind: 'draft', key: work.doc.session };
    st.view = null;
    ui.say(message);
    await refresh();
  }

  async function onStart(input, previous) {
    // CV-O4: the SDD's own schema version, or a copy of it with the same bytes (every mapping is then carried).
    const own = previous ? sddOf(previous.path)?.schema : null;
    const same = Boolean(own && (own.path === input.path || (own.sha256 && own.sha256 === input.sha256)));
    try {
      const work = await st.pm.startSession({ input, previous });
      // CV-O4 (v1.0): over a version-3 SDD the rerun carries nothing, as New SDD from this does: the draft says so
      // (EARLIER_SDD_TEXT) and the message is New SDD from this's, never the carried text (J-M4-1).
      const earlier = Boolean(work.doc.basis.earlierSdd);
      await begin(work, earlier || !previous ? 'New SDD started.' : same ? REOPENED_TEXT : 'Rerun started: unchanged mappings are carried; the rest go into the next prompt.');
    } catch (e) {
      ui.say(`The draft could not start (${fail(e)}: ${e?.message ?? ''}).`); ui.render();
    }
  }

  async function onNewFrom(entry) {
    if (!st.pm.rerunTarget(entry)) return;
    const same = st.pm.rerunTarget(entry) === entry.schema?.path || Boolean(entry.schema?.sha256 && entry.schema.sha256 === entry.schema.newestSha256);
    // CV-O4 (v1.0): from a version-3 SDD nothing is carried; the draft says so (EARLIER_SDD_TEXT).
    const earlier = entry.sddVersion === 3;
    try { await begin(await st.pm.newSddFrom(entry), earlier ? 'New SDD started.' : same ? REOPENED_TEXT : 'Rerun started: unchanged mappings are carried; the rest go into the next prompt.'); } catch (e) {
      ui.say(`The draft could not start (${fail(e)}).`); ui.render();
    }
  }

  async function onContinue(file) {
    try { await begin(await st.pm.resumeSession(file), ''); } catch (e) {
      ui.say(e?.code === 'BASIS-GONE' || e?.code === 'EARLIER-FORMAT' ? `This draft cannot be continued: ${e.message}.` : `The draft could not be continued (${fail(e)}).`); ui.render();
    }
  }

  /** Opens a row in the main pane (a click, or Enter). A draft that is not diverged is continued at once. */
  async function openRow(kind, key) {
    st.menu = null;
    if (st.work && !(kind === 'draft' && st.work.doc.session === key) && (st.work.lastError || st.work.stopped || st.saving)) {
      ui.say('This draft has decisions that are not saved yet. Save them (or Save as a new draft) before opening something else.'); ui.render(); return;
    }
    if (kind === 'draft') {
      if (st.work && st.work.doc.session === key) { st.open = { kind, key }; st.view = null; ui.render(); return; }
      const d = draftOf(key);
      if (!d) return;
      if (st.work) { st.work = null; ui.setSession(null); }
      // CV-O4 (v1.0): an earlier release's draft is shown with why it cannot be continued, and Discard draft; nothing is
      // replayed into a live session and nothing is written.
      if (!d.diverged && !d.error && d.resumable) { await onContinue(d.files[0]); return; }
      st.open = { kind, key }; st.view = { draft: d }; ui.render(); return;
    }
    if (st.work) { st.work = null; ui.setSession(null); } // the draft stays in sdd/work/; its row continues it
    st.open = { kind, key };
    st.view = null;
    if (kind === 'schema') {
      try { st.view = { bytes: await st.pm.readArtifact(st.report, key) }; } catch (e) { st.view = { error: fail(e) }; }
    } else if (kind === 'sdd') {
      try { st.view = { opened: await st.pm.openSdd(key, st.report) }; } catch (e) { st.view = { error: fail(e) }; }
    }
    ui.render();
  }

  function onDownloadSdd(path) {
    const v = st.view?.opened?.path === path ? st.view.opened : null;
    const go = (bytes) => { ui.download(path.split('/').at(-1), bytes); ui.say(`Downloaded ${path.split('/').at(-1)}.`); ui.render(); };
    if (v) go(v.bytes);
    else st.pm.readArtifact(st.report, path).then(go, (e) => { ui.say(`The SDD could not be read (${fail(e)}).`); ui.render(); });
  }

  function exportReview(op, session) {
    const material = st.pm.relayMaterial({ op, doc: session });
    ui.download(`sdd-review-${session.session}.json`, new TextEncoder().encode(JSON.stringify(material, null, 2) + '\n'), 'application/json');
    ui.say('Review details downloaded: the prompts, replies, check reports and acts.');
    ui.render();
  }

  async function confirmRemove() {
    const { path } = st.dialog;
    st.dialog = null;
    try { const n = await st.pm.removeReview(path); ui.say(n.length ? 'Review details removed. The SDD is kept.' : 'There were no review details to remove.'); } catch (e) { ui.say(`The review details were not removed (${fail(e)}).`); }
    await refresh();
    if (st.open?.kind === 'sdd' && st.open.key === path) await openRow('sdd', path);
  }

  async function confirmDiscard() {
    const { id } = st.dialog;
    st.dialog = null;
    if (st.work && st.work.doc.session === id) { st.work = null; ui.setSession(null); }
    try { await st.pm.discardDraft(id); ui.say('Draft discarded.'); } catch (e) { ui.say(`The draft was not discarded (${fail(e)}).`); }
    if (st.open?.kind === 'draft' && st.open.key === id) { st.open = null; st.view = null; }
    await refresh();
  }

  async function onKeep(path) {
    try { await st.pm.mergeChoice(path, st.report.stages.sdd.heads); ui.say(`Kept ${path}; the project has one current SDD again.`); } catch (e) {
      ui.say(e?.code === 'HEADS-CHANGED' ? 'Another SDD arrived while you were choosing. Nothing was changed; choose again.' : `Nothing was changed (${fail(e)}).`);
    }
    await refresh();
    if (st.open?.kind === 'sdd') await openRow('sdd', st.open.key);
  }

  function nextUndecided() {
    const els = [...document.querySelectorAll('[data-testid="item"][data-undecided]')];
    if (!els.length) return;
    const at = document.activeElement?.closest?.('[data-testid="item"]');
    const el = els.find((x) => at && (at.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING)) ?? els[0];
    // CV-O2 (2026-12-19, UAT-3): Next undecided opens the item's review (its toggle keeps it open across renders).
    const review = el.querySelector(':scope > [data-testid="item-review"]');
    if (review) review.open = true;
    el.scrollIntoView({ block: 'center' });
    el.focus();
  }

  // ---------- acts and autosave (§3) ----------

  function autosave() {
    const w = st.work;
    st.workStatus = 'Saving draft…';
    w.save().then(() => {
      if (w !== st.work) return;
      if (w.stopped) st.workStatus = 'Draft not saved: this draft was saved from another page or PC. Use Save as a new draft, or reopen the folder to see theirs.';
      else if (w.lastError) st.workStatus = `Draft not saved (${fail(w.lastError)}). Your decisions are kept in this page; the next act tries again.`;
      else st.workStatus = `Draft saved ${time(new Date())}`;
      ui.render();
    });
  }

  function act(method, ...args) {
    const r = st.work.act(method, ...args);
    autosave();
    return r;
  }

  function onForkSession() {
    const w = st.work.forkAsNew();
    st.work = w;
    st.open = { kind: 'draft', key: w.doc.session };
    autosave();
    refresh();
  }

  // ---------- save to the project (§2, §4 D2, §6) ----------

  async function save(sddBytes) {
    const report = await st.pm.evaluate();
    const now = report.stages.sdd.heads.map((p) => p.split('-').at(-1).replace('.jsonld', '')).sort();
    const basis = st.work.doc.basis.heads;
    if (now.join() !== basis.join()) { st.dialog = { kind: 'heads', sddBytes, now, current: report.stages.sdd.current }; ui.render(); return; }
    await commit(sddBytes, basis);
  }

  async function commit(sddBytes, confirmedHeads) {
    writes = 0;
    st.saving = { n: 0, label: '' };
    ui.render();
    let saved = null;
    try {
      const out = await st.pm.commitSdd(st.work, { sddBytes, confirmedHeads });
      saved = out.sdd.path;
      ui.say(out.superseded.length
        ? `Saved to the project: ${out.sdd.path}. Another SDD was saved while this one was being written (revision ${out.superseded.join(', ')}), and this save superseded it. Use New SDD from this on it if both should count.`
        : `Saved to the project: ${out.sdd.path}`);
    } catch (e) {
      if (e?.code === 'D2-HEADS-MOVED' && e.detail?.now) {
        // Another SDD arrived after the person confirmed: nothing was written; ask again, naming it (D2).
        st.saving = null;
        st.dialog = { kind: 'heads', sddBytes, now: e.detail.now, current: e.detail.current ?? [] };
        await refresh();
        return;
      }
      const why = {
        'D2-HEADS-MOVED': 'Another SDD was saved to this project since you started. Press Save again to choose.',
        'REFUSED-CONFLICTED': 'Two SDDs were saved from the same state, for example on two PCs. Choose which one to keep in the sidebar, then save again.',
        'REFUSED-UNEVALUABLE': 'A file in the project cannot be read, often a OneDrive file not downloaded while offline. Reconnect, wait for OneDrive, and save again.',
        'STAGE-CHANGED': 'Another SDD was saved while this one was being written. Nothing of yours became current. Press Save again to see it.',
      }[e?.code];
      ui.say(why ?? `Nothing was made current (${fail(e)}). ${writes ? `${writes} of 3 files were written; pressing Save again completes the save.` : ''}`);
    }
    st.saving = null;
    if (saved) {
      // The draft is now a saved SDD: it is closed, and the SDD opens with its review (prop-006 §2).
      st.work = null; ui.setSession(null);
      await refresh();
      await openRow('sdd', saved);
      return;
    }
    await refresh();
  }

  // ---------- menus ----------

  function rowActions(kind, key) {
    if (kind === 'schema') {
      const s = schemaOf(key);
      const previous = st.pm.currentSdd(st.report);
      return [
        { label: 'New SDD', run: () => onStart(s, null) },
        { label: 'Rerun from current SDD', run: () => onStart(s, previous), disabled: !previous, title: previous ? null : 'There is no single current SDD to rerun from.' },
      ];
    }
    if (kind === 'draft') {
      const d = draftOf(key);
      return [
        ...(d?.diverged ? d.files.map((f) => ({ label: `Continue with ${f.name}`, run: () => onContinue(f) })) : []),
        { label: 'Discard draft', run: () => { st.dialog = { kind: 'discard', id: key }; ui.render(); } },
      ];
    }
    if (kind === 'sdd') {
      const s = sddOf(key);
      const target = s && st.pm.rerunTarget(s);
      return [
        { label: 'New SDD from this', run: () => onNewFrom(s), disabled: !target, title: target ? null : NO_RERUN_TEXT },
        { label: 'Download SDD', run: () => onDownloadSdd(key) },
        ...(st.conflicted && s?.head ? [{ label: 'Keep this SDD', run: () => onKeep(key) }] : []),
      ];
    }
    return [];
  }

  function openMenu(items, anchor, key = null) {
    const r = anchor.getBoundingClientRect();
    st.menu = { items, key, x: Math.min(r.left + 16, globalThis.innerWidth - 240), y: Math.min(r.bottom, globalThis.innerHeight - 40 * items.length - 16), back: anchor.id || null };
    ui.render();
  }
  function closeMenu() {
    const back = st.menu?.back;
    st.menu = null; ui.render();
    if (back) document.getElementById(back)?.focus();
  }

  function renderMenu() {
    const m = st.menu;
    if (!m) { fill('menu-host'); return; }
    const host = fill('menu-host', h('div', { class: 'menu', role: 'menu', 'data-testid': 'menu', style: `left:${m.x}px;top:${m.y}px`,
      onkeydown: (e) => {
        const btns = [...e.currentTarget.querySelectorAll('button:not(:disabled)')];
        const i = btns.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { btns[(i + 1) % btns.length]?.focus(); e.preventDefault(); }
        else if (e.key === 'ArrowUp') { btns[(i - 1 + btns.length) % btns.length]?.focus(); e.preventDefault(); }
        else if (e.key === 'Escape' || e.key === 'Tab') { closeMenu(); e.preventDefault(); }
      } },
    m.items.map((it) => h('button', { type: 'button', role: 'menuitem', disabled: it.disabled, title: it.title, onclick: () => { st.menu = null; it.run(); } }, it.label))));
    host.querySelector('button:not(:disabled)')?.focus();
  }

  // ---------- the sidebar ----------

  function sectionRow(id, title, extras = [], warn = false) {
    const open = !st.collapsed[id];
    return h('div', { class: 'sec', role: 'treeitem', 'aria-level': '1', 'aria-expanded': String(open), id: `row-sec-${id}`, 'data-row': `sec:${id}`, 'data-testid': `section-${id}`,
      onclick: (e) => { if (e.target.closest('.icon-btn')) return; st.collapsed[id] = open; st.focus = `sec:${id}`; ui.render(); } },
    h('span', { class: 'twisty', 'aria-hidden': 'true' }, open ? '▾' : '▸'), h('span', { class: 'grow' }, title),
    warn && !open ? h('span', { class: 'warn', title: 'Something in this section needs attention.' }, '⚠') : null,
    extras);
  }

  /** One tree row. `parts`: {ico, label (nodes), light (text), badge, warns: [text], sr (screen-reader text)}. */
  function row(kind, key, { ico, label, light, badge, warns = [], sr, depth = 1, tip, testid, hover = [] }) {
    const id = `row-${kind}-${key.replace(/[^A-Za-z0-9_-]/g, '_')}`;
    const selected = st.open && st.open.kind === kind && st.open.key === key;
    return h('div', { class: 'row', role: 'treeitem', id, 'aria-level': String(depth + 1), 'aria-selected': String(Boolean(selected)), style: `--depth:${depth}`,
      'data-row': `${kind}:${key}`, 'data-testid': testid, 'data-key': key, title: [tip, ...warns].filter(Boolean).join('\n'),
      onclick: (e) => { if (e.target.closest('.icon-btn')) return; st.focus = `${kind}:${key}`; openRow(kind, key); },
      oncontextmenu: (e) => { e.preventDefault(); st.focus = `${kind}:${key}`; openMenu(rowActions(kind, key), e.currentTarget, key); } },
    h('span', { class: 'ico', 'aria-hidden': 'true' }, ico), h('span', { class: 'label' }, label),
    light ? h('span', { class: 'light', 'aria-hidden': sr ? 'true' : null }, light) : null, sr ? h('span', { class: 'sr' }, sr) : null,
    h('span', { class: 'tail' },
      h('span', { class: 'hover-acts' }, hover.map((x) => h('button', { type: 'button', class: 'icon-btn', tabindex: '-1', 'aria-label': x.label, title: x.title ?? x.label, disabled: x.disabled, onclick: x.run }, x.icon))),
      badge ? h('span', { class: 'badge', 'data-testid': 'badge' }, badge) : null,
      warns.length ? h('span', { class: 'warn', 'data-testid': 'warning' }, '⚠', h('span', { class: 'sr' }, warns.join(' '))) : null));
  }

  function schemaRow(s) {
    return row('schema', s.path, {
      ico: '◇', label: q(s.name ?? s.path), light: [ver(s.version), short(s.addedAt)].filter(Boolean).join(' · '), tip: s.path, testid: 'schema',
      hover: [{ icon: '+', label: 'New SDD', run: () => onStart(s, null) }],
    });
  }

  function draftRow(d0) {
    const d = draftFigures(d0);
    const s = schemaOf(d.schemaPath);
    // Q2 (registrar ruling): ○ n for undecided items, with a text label for screen readers; ⚠ only for a problem.
    return row('draft', d.id, {
      ico: '✎', label: q(d.name ?? s?.name ?? d.schemaPath), light: [ver(s?.version), d.slots ? `○ ${d.undecided}` : ''].filter(Boolean).join(' · '),
      sr: d.slots ? `${d.undecided} undecided` : null, warns: draftWarnings(d), tip: `sdd/work/${d.files[0].name}`, testid: 'draft',
      hover: [{ icon: '×', label: 'Discard draft', run: () => { st.dialog = { kind: 'discard', id: d.id }; ui.render(); } }],
    });
  }

  function sddRow(s, depth = 1) {
    const target = st.pm.rerunTarget(s);
    return row('sdd', s.path, {
      ico: '▣', label: q(s.name ?? s.path), light: [ver(s.schema?.version), short(s.savedAt), s.acceptors[0] ?? ''].filter(Boolean).join(' · '),
      badge: s.current ? 'current' : null, warns: sddWarnings(s), tip: s.path, depth, testid: 'sdd',
      hover: [{ icon: '⤓', label: 'Download SDD', run: () => onDownloadSdd(s.path) },
        { icon: '+', label: 'New SDD from this', title: target ? 'New SDD from this' : NO_RERUN_TEXT, disabled: !target, run: () => onNewFrom(s) }],
    });
  }

  function renderSidebar() {
    const nav = document.getElementById('sidebar');
    if (!st.pm || !st.report) { nav.hidden = true; nav.replaceChildren(); return; }
    nav.hidden = false;
    const r = st.report;
    const tops = st.conflicted ? st.sdds.filter((x) => x.head) : st.sdds.filter((x) => x.current);
    const earlier = st.sdds.filter((x) => !tops.includes(x));
    const anyWarn = (list) => list.some((x) => x.length);
    const sddWarn = anyWarn(st.drafts.map((d) => draftWarnings(draftFigures(d)))) || st.conflicted || st.unreadable.length > 0;
    const errors = r.diagnostics.filter((d) => d.code.startsWith('E-'));
    const tree = h('div', { role: 'tree', 'aria-label': 'Project', class: 'tree', 'data-testid': 'tree', onkeydown: onTreeKey },
      sectionRow('schemas', 'Schemas', [
        h('label', { class: 'icon-btn', title: 'Add schema', 'aria-label': 'Add schema' }, '+', h('input', { type: 'file', 'aria-label': 'Add schema to project', accept: '.json,application/json', tabindex: '-1', onchange: onAddSchema })),
        h('button', { type: 'button', class: 'icon-btn', tabindex: '-1', title: 'Refresh: read the folder again', 'aria-label': 'Refresh', onclick: () => refresh() }, '⟳'),
      ]),
      st.collapsed.schemas ? null : h('div', { role: 'group' }, st.schemas.length ? st.schemas.map(schemaRow)
        : h('div', { class: 'details' }, 'Add a schema to start. (Normalized schemas will be offered once SDD reads the Schema service\'s format.)')),
      sectionRow('sdds', 'SDDs', [
        h('button', { type: 'button', class: 'icon-btn', tabindex: '-1', id: 'new-sdd-menu', title: 'New SDD', 'aria-label': 'New SDD', disabled: !st.schemas.length,
          onclick: (e) => openMenu(st.schemas.map((s) => ({ label: `From ${s.name ?? s.path}${ver(s.version) ? ` ${ver(s.version)}` : ''}`, run: () => onStart(s, null) })), e.currentTarget) }, '+'),
      ], sddWarn),
      st.collapsed.sdds ? null : h('div', { role: 'group' },
        st.drafts.map(draftRow),
        st.unreadable.map((u) => row('unreadable', u.name, { ico: '✎', label: q(u.name), warns: [`A draft cannot be read now (${u.error}). It can be continued once OneDrive has downloaded it.`], tip: `sdd/work/${u.name}`, testid: 'draft-unreadable' })),
        tops.map((s) => sddRow(s)),
        earlier.length ? [
          h('div', { class: 'row', role: 'treeitem', 'aria-level': '2', 'aria-expanded': String(!st.collapsed.earlier), id: 'row-earlier', 'data-row': 'sec:earlier', 'data-testid': 'earlier', style: '--depth:2',
            onclick: () => { st.collapsed.earlier = !st.collapsed.earlier; st.focus = 'sec:earlier'; ui.render(); } },
          h('span', { class: 'twisty', 'aria-hidden': 'true' }, st.collapsed.earlier ? '▸' : '▾'), h('span', { class: 'light' }, `earlier (${earlier.length})`)),
          st.collapsed.earlier ? null : h('div', { role: 'group' }, earlier.map((s) => sddRow(s, 2))),
        ] : null,
        !st.drafts.length && !st.sdds.length && !st.unreadable.length ? h('div', { class: 'details' }, 'No SDDs yet.') : null),
      sectionRow('details', 'Project details', [], errors.length > 0),
      st.collapsed.details ? null : h('div', { class: 'details', 'data-testid': 'project-details' },
        h('div', { 'data-testid': 'project-open' }, 'Folder ', q(st.handle.name), ' · ', q(st.pm.projectId), ' · guarantee ', q(st.pm.level)),
        h('ul', { class: 'stages' }, STAGES.map((x) => h('li', { 'data-testid': 'stage', 'data-stage': x.stage }, q(x.stage), ' ', q(r.stages[x.stage].status), r.stages[x.stage].heads.length ? ` · ${r.stages[x.stage].heads.length} head(s)` : ''))),
        errors.map((d) => h('div', { 'data-testid': 'problem-row', class: 'problem-row' }, q(d.code), ' · ', q(d.path ?? '—'), d.error ? [' · ', q(d.error)] : null, d.error === 'NotFoundError' ? [' — ', DEEP_HINT] : null))));
    nav.replaceChildren(
      h('div', { class: 'side-head' }, h('span', { class: 'grow', 'data-testid': 'project-name' }, q(st.handle.name)),
        h('button', { type: 'button', class: 'icon-btn', id: 'project-menu', 'aria-label': 'Project menu', title: 'More', onclick: (e) => openMenu([{ label: 'Open another folder', run: onOpenFolder }], e.currentTarget) }, '⋯')),
      tree);
    // The tree has one tab stop (roving tabindex), on the open row or the first row.
    const rows = [...tree.querySelectorAll('[role="treeitem"]')];
    const want = st.focus ?? (st.open ? `${st.open.kind}:${st.open.key}` : null);
    const stop = rows.find((x) => x.dataset.row === want) ?? rows[0];
    for (const x of rows) x.tabIndex = x === stop ? 0 : -1;
    if (st.focusNow) { st.focusNow = false; stop?.focus(); }
  }

  /** The tree's keyboard (prop-006 change 7): arrows move, → and ← expand and collapse, Enter opens, Menu or Shift+F10 shows the row's actions. */
  function onTreeKey(e) {
    const rows = [...e.currentTarget.querySelectorAll('[role="treeitem"]')];
    const cur = e.target.closest('[role="treeitem"]');
    const i = rows.indexOf(cur);
    if (i < 0) return;
    const [kind, ...rest] = cur.dataset.row.split(':');
    const key = rest.join(':');
    const move = (j) => { const x = rows[Math.max(0, Math.min(rows.length - 1, j))]; st.focus = x.dataset.row; for (const y of rows) y.tabIndex = y === x ? 0 : -1; x.focus(); };
    const expandable = cur.hasAttribute('aria-expanded');
    const sectionId = kind === 'sec' ? key : null;
    if (e.key === 'ArrowDown') move(i + 1);
    else if (e.key === 'ArrowUp') move(i - 1);
    else if (e.key === 'Home') move(0);
    else if (e.key === 'End') move(rows.length - 1);
    else if (e.key === 'ArrowRight' && expandable) {
      if (st.collapsed[sectionId]) { st.collapsed[sectionId] = false; st.focus = cur.dataset.row; st.focusNow = true; ui.render(); } else move(i + 1);
    } else if (e.key === 'ArrowLeft') {
      if (expandable && !st.collapsed[sectionId]) { st.collapsed[sectionId] = true; st.focus = cur.dataset.row; st.focusNow = true; ui.render(); }
      else { for (let j = i - 1; j >= 0; j--) if (rows[j].hasAttribute('aria-expanded') && Number(rows[j].getAttribute('aria-level')) < Number(cur.getAttribute('aria-level'))) { move(j); break; } }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (expandable) { st.collapsed[sectionId] = !st.collapsed[sectionId]; st.focus = cur.dataset.row; st.focusNow = true; ui.render(); } else { st.focus = cur.dataset.row; openRow(kind, key); }
    } else if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
      if (!expandable) openMenu(rowActions(kind, key), cur, key);
    } else return;
    e.preventDefault();
  }

  // ---------- the main pane ----------

  function paneHead(kindLabel, title, { readOnly = false, meta = [], buttons = [], more = null, warns = [] } = {}) {
    return h('div', { class: 'pane-head', 'data-testid': 'pane-head' },
      h('div', { class: 'pane-title' }, h('h2', { id: 'pane-title', 'data-testid': 'pane-title' }, `${kindLabel} · `, title),
        readOnly ? h('span', { class: 'badge', 'data-testid': 'read-only' }, '🔒 read-only') : null, h('span', { class: 'grow' }),
        more && more.length ? h('button', { type: 'button', class: 'icon-btn', id: 'pane-menu', 'aria-label': 'More actions', title: 'More', onclick: (e) => openMenu(more, e.currentTarget) }, '⋯') : null),
      meta.length ? h('div', { class: 'pane-meta' }, meta) : null,
      warns.map((w) => h('p', { class: 'pane-warn', 'data-testid': 'finding' }, h('span', { class: 'ico', 'aria-hidden': 'true' }, '⚠ '), w)),
      buttons.length ? h('div', { class: 'controls' }, buttons) : null);
  }

  function schemaPane() {
    const s = schemaOf(st.open.key);
    const previous = st.pm.currentSdd(st.report);
    return [
      paneHead('Schema', schemaTitle(s), {
        meta: [`Added ${when(s?.addedAt)}`, ' · ', q(st.open.key)],
        buttons: [h('button', { type: 'button', onclick: () => onStart(s, null) }, 'New SDD'),
          h('button', { type: 'button', disabled: !previous, title: previous ? null : 'There is no single current SDD to rerun from.', onclick: () => onStart(s, previous) }, 'Rerun from current SDD')],
      }),
      st.view?.error ? h('p', { class: 'banner' }, `The schema could not be read (${st.view.error}).`) : st.view?.bytes ? ui.sourceView(st.view.bytes) : null,
    ];
  }

  function draftPane() {
    if (st.work && st.work.doc.session === st.open.key) {
      const s = schemaOf(st.work.doc.basis.structure.path);
      const c = liveCounts();
      return [paneHead('Draft', schemaTitle(s), {
        meta: [`Last saved ${when(st.work.doc.savedAt)}`, ' · ', h('span', { 'data-testid': 'decided' }, `${c.decided} of ${c.slots} decided`),
          h('button', { type: 'button', disabled: !c.undecided, onclick: nextUndecided }, 'Next undecided')],
        warns: st.findings.map((f) => FINDING_TEXT[f.code] ?? f.code),
        buttons: st.work.stopped ? [h('button', { type: 'button', onclick: onForkSession }, 'Save as a new draft')] : [],
        more: [{ label: 'Export review details', run: () => exportReview(st.work.op, st.work.doc) }, { label: 'Discard draft', run: () => { st.dialog = { kind: 'discard', id: st.open.key }; ui.render(); } }],
      }),
      // CV-O4 (v1.0): a new SDD from a version-3 SDD carries nothing from it.
      st.work.doc.basis.earlierSdd ? h('p', { 'data-testid': 'earlier-release-sdd', class: 'note' }, EARLIER_SDD_TEXT) : null];
    }
    const d = st.view?.draft ?? draftOf(st.open.key);
    if (!d) return [h('p', { class: 'note' }, 'This draft is no longer in the project.')];
    const s = schemaOf(d.schemaPath);
    if (!d.resumable) {
      return [paneHead('Draft', schemaTitle(s), {
        warns: draftWarnings(d),
        buttons: [h('button', { type: 'button', class: 'reject', onclick: () => { st.dialog = { kind: 'discard', id: d.id }; ui.render(); } }, 'Discard draft')],
      }), h('p', { 'data-testid': 'draft-not-continued', class: 'note' }, DRAFT_NOT_CONTINUED_TEXT[d.files[0].doc.format] ?? DRAFT_NOT_CONTINUED_TEXT['sdd-work/1'])];
    }
    return [paneHead('Draft', schemaTitle(s), {
      warns: draftWarnings(d),
      meta: d.diverged ? ['Choose one copy to continue; the other is kept until you discard the draft. Nothing is merged.'] : [],
      buttons: [...(d.diverged && !d.error ? d.files.map((f) => h('span', { class: 'acts', 'data-testid': 'draft-copy' }, q(f.name), ` · ${f.doc.acts.length} acts${f.copy ? ' · a synchronized copy' : ''} `, h('button', { type: 'button', onclick: () => onContinue(f) }, 'Continue with this one'))) : []),
        h('button', { type: 'button', class: 'reject', onclick: () => { st.dialog = { kind: 'discard', id: d.id }; ui.render(); } }, 'Discard draft')],
    })];
  }

  /** `sv`: the saved view of a version-4 SDD (CV-O4, UAT-2), or null; its review items then show their row first. */
  function reviewBody(op, sv = null) {
    const S = op.state;
    return [
      h('div', { class: 'review-part', 'data-testid': 'review-prompts' }, h('h3', {}, `Prompts (${S.prompts.length})`),
        S.prompts.map((p) => h('details', {}, h('summary', {}, p.kind === 'repair' ? `Repair prompt, round ${p.round}` : `Batch ${p.index} of ${p.count}`, ' · ', h('code', { class: 'hash' }, p.sha256.slice(0, 8))), h('pre', { 'data-quoted': true, class: 'q' }, p.text)))),
      h('div', { class: 'review-part', 'data-testid': 'review-replies' }, h('h3', {}, `Replies and checks (${S.reports.length})`),
        S.reports.map((r, i) => h('details', {}, h('summary', {}, `Reply ${i + 1} · `, r.report.status === 'validated' ? 'validated' : `rejected: ${r.report.errors.length} problem(s)`),
          h('pre', { 'data-quoted': true, class: 'q' }, new TextDecoder().decode(S.pastes[r.pasteIdx])),
          [...r.report.errors, ...r.report.warnings].map(ui.problemRow)))),
      h('div', { class: 'review-part' }, h('h3', {}, 'Items'), h('div', { 'data-testid': 'review-items' }, ui.itemsView(op, sv ? sv.relLine : null))),
    ];
  }

  function sddOnlyBody(sdd, sv = null) {
    return [h('div', { class: 'review-part', 'data-testid': 'review-items' }, (sdd.mappings ?? []).map((m) => h('div', { class: 'item accept', 'data-testid': 'item', 'data-key': m.key },
      // CV-O4 (2026-12-19, UAT-2): a reference or containment mapping shows first its relationship row's text.
      sv && (m.kind === 'reference' || m.kind === 'containment') ? sv.relLine(m.key, m.kind, m.relation, m.source) : null,
      h('div', { class: 'item-head' }, h('span', { class: 'mark accept', 'aria-hidden': 'true' }, '✓'), q(m.key, 'key'), ' ', q(m.kind, 'kind'),
        h('span', { class: 'decision', 'data-testid': 'decision' }, m.acceptance ? ['Accepted by ', q(m.acceptance.by ?? '—'), ' · ', q(m.acceptance.at ?? '—')] : '')),
      h('div', { class: 'reply' }, ['recordClass', 'referentClass', 'iceClass', 'relation'].filter((f) => f in m).map((f) => h('div', { class: 'field' }, q(f, 'field-name'), ' ', m[f] === null ? '— none asserted' : q(m[f]))),
        typeof m.rationale === 'string' ? h('p', { 'data-quoted': true, class: 'q rationale' }, m.rationale) : null))))];
  }

  function sddPane() {
    const s = sddOf(st.open.key);
    const o = st.view?.opened;
    const target = s && st.pm.rerunTarget(s);
    const head = paneHead('SDD', [q(s?.name ?? st.open.key), s && ver(s.schema?.version) ? ` ${ver(s.schema.version)}` : ''], {
      readOnly: true,
      meta: [`Saved ${when(s?.savedAt)}`, s?.acceptors.length ? [' by ', q(s.acceptors.join(', '))] : null, ' ',
        s?.current ? h('span', { class: 'badge', 'data-testid': 'badge' }, 'current') : st.conflicted && s?.head ? null : h('span', { class: 'light', 'data-testid': 'badge' }, 'earlier')],
      warns: s ? sddWarnings(s) : [],
      buttons: [h('button', { type: 'button', onclick: () => onDownloadSdd(st.open.key) }, 'Download SDD'),
        h('button', { type: 'button', disabled: !target, title: target ? null : NO_RERUN_TEXT, 'data-testid': 'new-from', onclick: () => onNewFrom(s) }, 'New SDD from this'),
        ...(st.conflicted && s?.head ? [h('button', { type: 'button', onclick: () => onKeep(st.open.key) }, 'Keep this SDD')] : [])],
      more: o?.review ? [{ label: 'Export review details', run: () => exportReview(o.review.op, o.review.file.doc) },
        { label: 'Remove review details', run: () => { st.dialog = { kind: 'remove', path: st.open.key, review: o.review }; ui.render(); } }]
        : o?.found ? [{ label: 'Remove review details', run: () => { st.dialog = { kind: 'remove', path: st.open.key, review: null }; ui.render(); } }] : [],
    });
    if (st.view?.error) return [head, h('p', { class: 'banner' }, `The SDD could not be read (${st.view.error}).`)];
    if (!o) return [head];
    // CV-O4 (2026-12-19, UAT-2): a version-4 SDD's saved cards and relationship index, from its own bytes, after the
    // header (and the text that says the view shows what the SDD records) and before the review; none for an earlier one.
    const sv = ui.savedView ? ui.savedView(o.sdd) : null;
    if (o.review) {
      return [head, o.copies ? h('p', { class: 'note', 'data-testid': 'review-copies' }, `This review is also kept in ${o.copies} other ${o.copies === 1 ? 'copy' : 'copies'}.`) : null,
        sv ? sv.sections : null, h('div', { 'data-testid': 'review' }, reviewBody(o.review.op, sv))];
    }
    return [head, h('p', { class: 'note', 'data-testid': 'sdd-only' }, o.mismatch ? MISMATCH_TEXT : NO_REVIEW_TEXT), sv ? sv.sections : null, sddOnlyBody(o.sdd, sv)];
  }

  function renderPane() {
    const pane = document.getElementById('pane');
    const main = document.getElementById('main');
    if (!st.pm || !st.report) { pane.replaceChildren(); main.removeAttribute('aria-labelledby'); return; }
    let body;
    if (!st.open) body = [paneHead('Project', q(st.handle.name)), h('p', { class: 'note' }, st.schemas.length ? 'Open a schema, an SDD or a draft from the sidebar.' : 'Add a schema with + under Schemas to start.')];
    else if (st.open.kind === 'schema') body = schemaPane();
    else if (st.open.kind === 'draft') body = draftPane();
    else if (st.open.kind === 'sdd') body = sddPane();
    else body = [paneHead('Draft', q(st.open.key), { warns: ['A draft cannot be read now. It can be continued once OneDrive has downloaded it.'] })];
    fill('pane', st.error ? h('p', { 'data-testid': 'project-error', class: 'banner' }, st.error) : null, body);
    main.setAttribute('aria-labelledby', 'pane-title');
  }

  function renderStatus() {
    const bar = document.getElementById('statusbar');
    if (!st.pm || !st.report) { bar.hidden = true; bar.replaceChildren(); return; }
    bar.hidden = false;
    const right = st.saving
      ? h('span', { 'data-testid': 'saving' }, st.saving.n ? `Saving to the project: ${st.saving.n} of 3 (${st.saving.label})…` : 'Saving to the project…')
      : h('span', { 'data-testid': 'work-status' }, st.work ? st.workStatus || 'Draft open' : 'nothing unsaved');
    bar.replaceChildren(
      h('span', { 'data-testid': 'status-left' }, q(st.handle.name), ` · ${plural(st.schemas.length, 'schema')}, ${plural(st.sdds.length, 'SDD')}, ${plural(st.drafts.length, 'draft')}`),
      h('span', { role: 'status', 'aria-live': 'polite' }, right));
  }

  // ---------- rendering ----------

  function renderPanel() {
    const open = Boolean(st.pm && st.report);
    document.body.classList.toggle('project-open', open);
    document.getElementById('project-section').hidden = open;
    let body;
    if (!access.available) {
      body = [h('p', { 'data-testid': 'no-folder-access', class: 'banner' }, access.message),
        h('p', { class: 'note' }, 'Without a project: open and save single files below. Nothing is recorded in a project.')];
    } else if (!open) {
      body = [
        h('div', { class: 'controls' },
          h('button', { type: 'button', onclick: onOpenFolder }, 'Open project folder'),
          st.remembered ? h('button', { type: 'button', onclick: onReopen }, 'Reopen ', q(st.remembered.handle.name)) : null),
        st.notProject ? h('div', { class: 'controls', 'data-testid': 'not-a-project' }, 'This folder is not a project yet. ',
          h('label', {}, 'Project name ', h('input', { type: 'text', id: 'project-name', 'aria-label': 'Project name', autocomplete: 'off' })),
          h('button', { type: 'button', onclick: onMakeProject }, 'Make this folder a project')) : null,
      ];
    } else body = [];
    fill('project', body, !open && st.error ? h('p', { 'data-testid': 'project-error', class: 'banner' }, st.error) : null);
    renderSidebar();
    renderPane();
    renderStatus();
    renderMenu();
    renderDialog();
  }

  function renderDialog() {
    const d = st.dialog;
    if (!d) { fill('pdialog-host'); return; }
    const close = () => { st.dialog = null; ui.render(); };
    let text, confirm, label, extra = null;
    if (d.kind === 'remove') {
      text = [REMOVE_TEXT]; confirm = confirmRemove; label = 'Remove';
      if (d.review) extra = h('button', { type: 'button', class: 'reject', onclick: () => exportReview(d.review.op, d.review.file.doc) }, 'Export review details');
    } else if (d.kind === 'discard') {
      text = [DISCARD_TEXT]; confirm = confirmDiscard; label = 'Discard';
    } else {
      text = ['Another SDD was saved to this project since you started: ', ...d.current.map((p) => q(p)), '. Saving now makes yours current instead, and it will no longer be current. To keep both, cancel and use New SDD from this on it.'];
      confirm = () => { const x = st.dialog; st.dialog = null; commit(x.sddBytes, x.now); }; label = 'Save anyway';
    }
    fill('pdialog-host', h('div', { class: 'backdrop' }, h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pdialog-text', class: 'dialog', 'data-testid': `dialog-${d.kind}`,
      onkeydown: (e) => { if (e.key === 'Escape') close(); } },
      h('p', { id: 'pdialog-text' }, text),
      h('div', { class: 'acts' }, extra,
        h('button', { type: 'button', id: 'pdialog-confirm', onclick: confirm }, label),
        h('button', { type: 'button', onclick: close }, 'Cancel')))));
    document.getElementById('pdialog-confirm')?.focus();
  }

  document.addEventListener('mousedown', (e) => { if (st.menu && !e.target.closest('.menu')) { st.menu = null; ui.render(); } });

  if (access.available) {
    loadFolder(HANDLE_KEY).then((x) => { if (x && x.handle) { st.remembered = x; ui.render(); } }, () => {});
  }

  return {
    mode: access.available ? 'project' : 'files',
    get live() { return Boolean(st.work); },
    act, save, renderPanel,
    /** Unsaved work: ask before the page closes (§3). */
    beforeUnload: () => Boolean(st.work && (st.workStatus.startsWith('Saving') || st.work.lastError || st.saving)),
  };
}
