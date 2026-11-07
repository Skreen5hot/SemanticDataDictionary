// site/project-view: the project panel of the page (SDD v1.2 project mode, prop-005 §1–§6). It renders into
// #project and drives site/project-mode.mjs over a folder the person picked. The operator steps below the panel are
// app.mjs's, unchanged: this module only tells app.mjs which operator session is live and routes the acts that
// change it through the work session, so each one is recorded and autosaved.
//
// Text rules as in app.mjs: every string from a file (paths, names, codes) is set as text inside a `data-quoted`
// element; everything else is a fixed label.

import { folderAccess, explainFolderError } from '../vendor/edge-project-store/browser/access.mjs';
import { saveFolder, loadFolder } from '../vendor/edge-project-store/browser/handle-store.mjs';
import { browserBackend } from '../vendor/edge-project-store/src/browser-backend.mjs';
import { STAGES } from '../vendor/edge-project-store/src/contract.mjs';
import { openProjectMode, createNewProject } from './project-mode.mjs';

const HANDLE_KEY = 'sdd-project-folder';
const WRITE_LABELS = ['SDD', 'record', 'revision'];
export const REMOVE_TEXT = 'This discards the prompts, replies and check reports of this session. The SDD keeps only their hashes.';
const DEEP_HINT = 'The project folder is probably too deep: browsers on Windows cannot write long paths, so keep the folder\'s own path under about 140 characters.';

const time = (d) => d.toISOString().slice(11, 19);
const randomId = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return [...bytes].map((b) => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
};

/**
 * Creates the panel. `ui` is app.mjs's toolkit: {h, q, fill, render, say, setSession(op), resources, download}.
 * Returns {mode, act(method, ...args), save(), renderPanel(), beforeUnload()}.
 */
export function createProjectView(ui) {
  const { h, q, fill } = ui;
  const access = folderAccess(globalThis);
  const st = {
    handle: null, pm: null, report: null, sessions: [], unreadable: [], work: null, findings: [],
    notProject: false, error: '', remembered: null, workStatus: '', saving: null, dialog: null,
  };
  let writes = 0;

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
      st.error = `The folder could not be opened as a project (${e?.code ?? e?.name ?? 'error'}).`;
      ui.render();
      return;
    }
    st.handle = handle;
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
      st.error = `The folder could not be made a project (${e?.code ?? e?.name ?? 'error'}).`; ui.render(); return;
    }
    await openHandle(st.handle);
  }

  async function refresh() {
    st.report = await st.pm.evaluate();
    ({ sessions: st.sessions, unreadable: st.unreadable } = await st.pm.listSessions());
    st.findings = st.work ? st.pm.staleness(st.work.doc, st.report) : [];
    ui.render();
  }

  // ---------- inputs and sessions ----------

  async function onAddSchema(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const bytes = new Uint8Array(await f.arrayBuffer());
    e.target.value = '';
    try { const a = await st.pm.addSchema(bytes); ui.say(`Added to the project: ${a.path}`); } catch (err) { ui.say(`The schema was not added (${err?.code ?? err?.name ?? 'error'}).`); }
    await refresh();
  }

  async function begin(work) {
    st.work = work;
    ui.setSession(work.op);
    st.workStatus = work.lastWritten ? 'Work saved' : '';
    await refresh();
  }

  async function onStart(input, previous) {
    try { await begin(await st.pm.startSession({ input, previous })); ui.say(previous ? 'Rerun started: unchanged mappings are carried; the rest go into the next prompt.' : 'New SDD started.'); } catch (e) {
      ui.say(`The session could not start (${e?.code ?? e?.name ?? 'error'}: ${e?.message ?? ''}).`);
    }
    ui.render();
  }

  async function onResume(file) {
    try { await begin(await st.pm.resumeSession(file)); ui.say('Session resumed.'); } catch (e) {
      ui.say(e?.code === 'BASIS-GONE' ? `This session cannot be resumed: ${e.message}.` : `The session could not be resumed (${e?.code ?? e?.name ?? 'error'}).`);
    }
    ui.render();
  }

  function onExport(file) {
    // The relay material is in the acts; replaying them (without making the session live) rebuilds it exactly.
    st.pm.resumeSession(file).then((w) => {
      ui.download(`sdd-relay-${file.doc.session}.json`, new TextEncoder().encode(JSON.stringify(st.pm.relayMaterial(w), null, 2) + '\n'), 'application/json');
      ui.say('Relay material downloaded: the prompts, replies and check reports of this session.');
      ui.render();
    }, (e) => { ui.say(`The relay material could not be exported (${e?.code ?? e?.name ?? 'error'}).`); ui.render(); });
  }

  function onRemove(file) { st.dialog = { kind: 'remove', file }; ui.render(); }

  async function confirmRemove() {
    const { file } = st.dialog;
    st.dialog = null;
    try { await st.pm.removeSession(file.name); ui.say('Session removed.'); } catch (e) { ui.say(`The session was not removed (${e?.code ?? e?.name ?? 'error'}).`); }
    if (st.work && st.work.name === file.name) { st.work = null; ui.setSession(null); }
    await refresh();
  }

  async function onKeep(path) {
    try { await st.pm.mergeChoice(path); ui.say(`Kept ${path}; the SDD stage has one head again.`); } catch (e) { ui.say(`Nothing was changed (${e?.code ?? e?.name ?? 'error'}).`); }
    await refresh();
  }

  // ---------- acts and autosave (§3) ----------

  function autosave() {
    const w = st.work;
    st.workStatus = 'Saving work…';
    w.save().then(() => {
      if (w !== st.work) return;
      if (w.stopped) st.workStatus = 'Work not saved: this session was saved from another page or PC. Use Save as a new session, or reopen the folder to see theirs.';
      else if (w.lastError) st.workStatus = `Work not saved (${w.lastError.code ?? w.lastError.name ?? 'error'}). Your decisions are kept in this page; the next act tries again. You can also export the work.`;
      else st.workStatus = `Work saved ${time(new Date())}`;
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
    try {
      const out = await st.pm.commitSdd(st.work, { sddBytes, confirmedHeads });
      ui.say(out.superseded.length
        ? `Saved to the project: ${out.sdd.path}. Another SDD was saved while this one was being written (revision ${out.superseded.join(', ')}), and this save superseded it. Rerun with it as the previous SDD if both should count.`
        : `Saved to the project: ${out.sdd.path}`);
    } catch (e) {
      const why = {
        'D2-HEADS-MOVED': 'Another SDD was saved to this project since you started. Press Save again to choose.',
        'REFUSED-CONFLICTED': 'Two SDDs were saved from the same state, for example on two PCs. Choose which one to keep in the project panel, then save again.',
        'REFUSED-UNEVALUABLE': 'A file in the project cannot be read, often a OneDrive file not downloaded while offline. Reconnect, wait for OneDrive, and save again.',
        'STAGE-CHANGED': 'Another SDD was saved while this one was being written. Nothing of yours became current. Press Save again to see it.',
      }[e?.code];
      ui.say(why ?? `Nothing was made current (${e?.code ?? e?.name ?? 'error'}). ${writes ? `${writes} of 3 files were written; pressing Save again completes the save.` : ''}`);
    }
    st.saving = null;
    await refresh();
  }

  // ---------- rendering ----------

  const stageLine = (s) => h('li', { 'data-testid': 'stage', 'data-stage': s }, q(s), ' ', q(st.report.stages[s].status), st.report.stages[s].heads.length ? ` · ${st.report.stages[s].heads.length} head(s)` : '');
  const FINDING_TEXT = {
    'D1-INPUT-GONE': 'The schema this session started from is no longer in the project.',
    'D1-INPUT-SUPERSEDED': 'The schema this session started from is no longer current in its stage.',
    'D1-INPUT-OUT-OF-DATE': 'The schema this session started from is out of date.',
    'D1-NEWER-INPUT': 'A newer schema is in the project. Start a rerun from it to carry your accepted mappings over.',
    'D2-HEADS-MOVED': 'Another SDD was saved to this project since this session started. Saving will ask before superseding it.',
    'D5-TOOL-CHANGED': 'This session was started by another version of SDD or under another term list: every mapping will be reopened (R-S17).',
  };

  function renderSessions() {
    if (!st.sessions.length && !st.unreadable.length) return null;
    return h('div', { 'data-testid': 'sessions' }, h('h3', {}, 'Work sessions'),
      st.unreadable.map((u) => h('p', { 'data-testid': 'session-unreadable', class: 'note' }, q(u.name), ' cannot be read now (', q(u.error), '): it may not be available offline. It can be resumed once OneDrive has downloaded it.')),
      h('ul', {}, st.sessions.map((s) => h('li', { 'data-testid': 'session', 'data-session': s.id },
        s.status === 'committed' ? 'Saved to the project · ' : 'Unfinished · ', q(s.savedAt ?? '—'), ' · ', q(s.files[0].doc.basis.structure.path),
        s.diverged ? h('p', { class: 'note', 'data-testid': 'diverged' }, 'This session was saved on two PCs. Choose one to continue; the other is kept until you remove it. Nothing is merged.') : null,
        s.files.map((f) => h('div', { class: 'acts' },
          s.diverged ? [q(f.name), ` · ${f.doc.acts.length} acts${f.copy ? ' · a synchronized copy' : ''} `] : null,
          s.status !== 'committed' ? h('button', { type: 'button', onclick: () => onResume(f) }, s.diverged ? 'Continue with this one' : 'Resume') : null,
          h('button', { type: 'button', onclick: () => onExport(f) }, 'Export relay material'),
          h('button', { type: 'button', onclick: () => onRemove(f) }, 'Remove session')))))));
  }

  function renderConflict() {
    const s = st.report.stages.sdd;
    if (s.status !== 'conflicted') return null;
    return h('div', { 'data-testid': 'conflict', class: 'note' }, 'Two SDDs were saved from the same state (two PCs, or two pages without a shared lock). Choose the one to keep:',
      h('ul', {}, s.current.map((p) => h('li', {}, q(p), ' ', h('button', { type: 'button', onclick: () => onKeep(p) }, 'Keep this SDD')))));
  }

  function renderProject() {
    const r = st.report;
    const cands = st.pm.candidates(r);
    const previous = st.pm.currentSdd(r);
    const errors = r.diagnostics.filter((d) => d.code.startsWith('E-'));
    return [
      h('p', { 'data-testid': 'project-open' }, 'Project ', q(st.handle.name), ' · ', q(st.pm.projectId)),
      h('ul', { class: 'stages' }, STAGES.map((x) => stageLine(x.stage))),
      errors.length ? h('div', { class: 'rows' }, errors.map((d) => h('div', { 'data-testid': 'problem-row', class: 'problem-row' }, q(d.code), ' · ', q(d.path ?? '—'), d.error ? [' · ', q(d.error)] : null,
        d.error === 'NotFoundError' ? [' — ', DEEP_HINT] : null))) : null,
      renderConflict(),
      h('div', { class: 'controls' }, h('label', { class: 'file' }, 'Add schema to project ', h('input', { type: 'file', 'aria-label': 'Add schema to project', accept: '.json,application/json', onchange: onAddSchema }))),
      cands.length ? h('ul', { 'data-testid': 'inputs' }, cands.map((c) => h('li', {}, q(c.path), c.current === false ? ' (not current)' : '',
        ' ', h('button', { type: 'button', onclick: () => onStart(c, previous) }, previous ? 'Rerun from this schema' : 'Start a new SDD from this schema')))) :
        h('p', { class: 'note' }, 'Add the schema to the project to start. (Normalized schemas will be offered here once SDD reads the Schema service\'s format.)'),
      renderSessions(),
      st.work ? h('div', { 'data-testid': 'current-session', class: 'note' }, 'Working on ', q(st.work.doc.basis.structure.path),
        st.work.doc.basis.previous ? [' (rerun of ', q(st.work.doc.basis.previous.path), ')'] : null,
        h('div', { 'data-testid': 'work-status' }, st.workStatus),
        st.work.stopped ? h('button', { type: 'button', onclick: onForkSession }, 'Save as a new session') : null,
        st.findings.map((f) => h('p', { 'data-testid': 'finding', 'data-code': f.code }, FINDING_TEXT[f.code] ?? f.code))) : null,
      st.saving ? h('p', { 'data-testid': 'saving', role: 'status' }, st.saving.n ? `Saving to the project: ${st.saving.n} of 3 (${st.saving.label})…` : 'Saving to the project…') : null,
    ];
  }

  function renderPanel() {
    let body;
    if (!access.available) {
      body = [h('p', { 'data-testid': 'no-folder-access', class: 'banner' }, access.message),
        h('p', { class: 'note' }, 'Without a project: open and save single files below. Nothing is recorded in a project.')];
    } else if (!st.pm) {
      body = [
        h('div', { class: 'controls' },
          h('button', { type: 'button', onclick: onOpenFolder }, 'Open project folder'),
          st.remembered ? h('button', { type: 'button', onclick: onReopen }, 'Reopen ', q(st.remembered.handle.name)) : null),
        st.notProject ? h('div', { class: 'controls', 'data-testid': 'not-a-project' }, 'This folder is not a project yet. ',
          h('label', {}, 'Project name ', h('input', { type: 'text', id: 'project-name', 'aria-label': 'Project name', autocomplete: 'off' })),
          h('button', { type: 'button', onclick: onMakeProject }, 'Make this folder a project')) : null,
      ];
    } else body = renderProject();
    fill('project', body, st.error ? h('p', { 'data-testid': 'project-error', class: 'banner' }, st.error) : null);
    renderDialog();
  }

  function renderDialog() {
    const d = st.dialog;
    if (!d) { fill('pdialog-host'); return; }
    const close = () => { st.dialog = null; ui.render(); };
    const text = d.kind === 'remove'
      ? [REMOVE_TEXT]
      : ['Another SDD was saved to this project since you started: ', ...d.current.map((p) => q(p)), '. Saving now makes yours current instead, and it will no longer be current. To keep both, cancel and start a rerun from the project panel with it as the previous SDD.'];
    const confirm = d.kind === 'remove' ? confirmRemove : () => { const x = st.dialog; st.dialog = null; commit(x.sddBytes, x.now); };
    fill('pdialog-host', h('div', { class: 'backdrop' }, h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pdialog-text', class: 'dialog', 'data-testid': `dialog-${d.kind}` },
      h('p', { id: 'pdialog-text' }, text),
      h('div', { class: 'acts' },
        h('button', { type: 'button', id: 'pdialog-confirm', onclick: confirm }, d.kind === 'remove' ? 'Remove' : 'Save anyway'),
        h('button', { type: 'button', onclick: close }, 'Cancel')))));
    document.getElementById('pdialog-confirm')?.focus();
  }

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
