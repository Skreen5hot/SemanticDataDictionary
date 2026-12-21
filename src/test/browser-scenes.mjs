// Browser scenes (M4): drives dist/index.html (build it first: node tools/build-site.mjs) in headless Chrome or Edge over
// the DevTools protocol, with no dependency, as a browser without folder access (the single-file page, CV-O4). It
// performs W-PRO8-N, Δ1 to Δ4, Δ9, W-PRO6-Δ3 and W-PRO2-Δ4 through the page's controls and checks harness/UI-CONTRACT.md's
// v1.0 locators and the downloaded SDDs against the witnesses (at masked).
// The judge's M4 findings: J-M4-2 (a paste never removes or hides an act on a thing) on the single-file page; J-M4-1
// (Rerun from current SDD over a version-3 SDD) in project mode, the page served from http://127.0.0.1 with a folder
// in the origin's private file system standing in for the folder picker, loaded from src/test/fixtures/v200-build-project.json.
// Usage: node src/test/browser-scenes.mjs [chrome.exe]   (from the repository root; CHROME may name the browser)
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CHROME = process.argv[2] || process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
if (!CHROME) { console.log('no Chrome or Edge found: skipped'); process.exit(0); }
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'sdd-browser-'));
const PORT = 9337;
const W = (p) => path.join(ROOT, 'fixtures', 'witnesses', p);
const DL = path.join(WORK, 'dl');
fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(DL, { recursive: true });
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(WORK, 'profile')}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, seq = 0, pageSession = null;
const pending = new Map();
/** Every download the browser reports, in order: {guid, url, name, state, step}. */
const downloads = [];
let stepName = 'load';
async function connect() {
  let version = null;
  for (let i = 0; i < 100 && !version; i++) {
    try { version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); } catch { await wait(100); }
  }
  ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { const { res, rej } = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); return; }
    if (d.method === 'Browser.downloadWillBegin') downloads.push({ guid: d.params.guid, url: d.params.url, name: d.params.suggestedFilename, state: 'begun', step: stepName });
    if (d.method === 'Browser.downloadProgress') { const x = downloads.find((y) => y.guid === d.params.guid); if (x && d.params.state !== 'inProgress') x.state = d.params.state; }
  });
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
  const { targetInfos } = await send('Target.getTargets');
  const page = targetInfos.find((x) => x.type === 'page');
  pageSession = (await send('Target.attachToTarget', { targetId: page.targetId, flatten: true })).sessionId;
  return send;
}
let send;
const cdp = (method, params = {}) => send(method, params, pageSession);
const cdpBrowser = (method, params = {}) => send(method, params);
async function ev(expr) {
  const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || JSON.stringify(r.exceptionDetails));
  return r.result.value;
}
/** Waits until `expr` (page code returning a value) is truthy: the page's own state, polled; fails after `ms`. */
async function waitFor(expr, what, ms = 15000) {
  const t0 = Date.now();
  for (;;) {
    const v = await ev(`${HELPERS} ${expr}`);
    if (v) return v;
    if (Date.now() - t0 > ms) throw new Error(`timed out waiting for ${what}`);
    await wait(25);
  }
}
/** Waits until every download the browser has reported is finished (completed or canceled). */
async function downloadsSettled(ms = 15000) {
  const t0 = Date.now();
  while (downloads.some((d) => d.state === 'begun')) {
    if (Date.now() - t0 > ms) throw new Error(`downloads not finished: ${JSON.stringify(downloads)}`);
    await wait(25);
  }
}
async function setFile(selector, file, ready, what) {
  const doc = await cdp('DOM.getDocument', { depth: -1 });
  const { nodeId } = await cdp('DOM.querySelector', { nodeId: doc.root.nodeId, selector });
  await cdp('DOM.setFileInputFiles', { nodeId, files: [file] });
  await waitFor(ready, what); // the page reads the file asynchronously (onOpenSchema, onOpenPrevious)
}
const HELPERS = `
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const btn = (name, r = document) => $$('button', r).find((b) => b.textContent.trim() === name);
  const click = (name, r = document) => { const b = btn(name, r); if (!b) throw new Error('no button ' + name); b.click(); };
  const setVal = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  const item = (k) => document.querySelector('[data-testid="item"][data-key="' + CSS.escape(k) + '"]');
  const thing = (id) => document.querySelector('[data-testid="thing"][data-thing="' + CSS.escape(id) + '"]');
  const txt = (el) => el ? el.textContent.replace(/\\s+/g, ' ').trim() : null;
  // 2026-12-18 (UAT-1; CV-O3 *Where the outcome is shown*): a merge note holds the save preview's row and the preview
  // note when the preview refuses on it; the note's own text is read without them.
  // 2026-12-19 (UAT-3, the §13 preamble's reading (2)): "the note reads" reads the note's text, now in the merge's
  // details (merge-note-text); the merge note is the merge's place, with its status and Undo merge.
  const noteTxt = (el) => (el ? txt(el.querySelector('[data-testid="merge-note-text"]')) : null);
  // Reading (4): a choice of the Merge dialog is found by its thing (data-thing), no longer by its label.
  const choice = (d, id) => $$('input[type="radio"]', d).find((x) => x.dataset.thing === id);
  // A block's own buttons: not an item's, a merge note's, a confirmation's or its structure's nodes (UAT-3).
  const ownButtons = (b, more = []) => $$('button', b).filter((x) => !x.closest('[data-testid="item"]') && !x.closest('[data-testid="merge-note"]') && !x.closest('[data-testid="confirmation"]') &&
    !x.closest('[data-testid="structure"]') && !more.some((m) => x.closest(m))).map((x) => x.textContent.trim());
`;
const results = [];
const check = (name, ok, why = '') => { results.push({ name, ok: Boolean(ok), why }); };
const mask = (t) => t.replace(/"at": "[0-9TZ:-]+"/g, '"at": "MASK"');
/** CV-O2 (2026-12-14, Q-D3): name-required's text. */
const NAME_REQUIRED = 'Type your name in Your name first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge, Split and Reject thing are off until then.';
const PAGE = 'file:///' + path.join(ROOT, 'dist', 'index.html').split(path.sep).join('/');
/** The downloads each successful save (or Export review details) made: the run checks at the end that there are no others. */
const saves = [];
/** The http server of the J-M4-1 scene (project mode needs a secure context with a folder). */
let server = null;
async function fresh(step, url = PAGE, ready = "Boolean(btn('Build prompt')) && Boolean(btn('Save SDD'))") {
  await downloadsSettled();
  stepName = step;
  await ev('window.__leaving = true;').catch(() => {});
  await cdp('Page.navigate', { url });
  await waitFor(`return !window.__leaving && document.readyState === 'complete' && ${ready};`, 'the page to load');
}
/**
 * Save SDD: waits for the page's own answer (its message naming the download, or the refusal notice), then for the
 * downloads the browser reports for this click, all finished. Returns {refused, text, count}.
 */
async function save() {
  await downloadsSettled();
  const start = downloads.length;
  const m0 = await ev(`${HELPERS} return txt(document.querySelector('[data-testid="message"]'));`);
  await ev(`${HELPERS} click('Save SDD');`);
  const said = await waitFor(`const m = txt(document.querySelector('[data-testid="message"]'));
    if (m !== ${JSON.stringify(m0)} && m && m.startsWith('Saved as a new download: ')) return m;
    return document.querySelector('[data-testid="save-refusal"]') ? '(refused)' : null;`, 'the page to answer Save SDD');
  if (said === '(refused)') return { refused: true, text: null, count: downloads.length - start };
  const name = said.slice('Saved as a new download: '.length);
  const t0 = Date.now();
  while (downloads.length === start && Date.now() - t0 < 15000) await wait(25);
  await downloadsSettled();
  const mine = downloads.slice(start);
  saves.push(...mine.map((d) => d.guid));
  const d = mine[0];
  const ok = mine.length === 1 && d.name === name && d.state === 'completed';
  return { refused: false, text: ok ? fs.readFileSync(path.join(DL, d.guid), 'utf8') : null, count: mine.length, why: JSON.stringify(mine) };
}
async function relayMinimal(paste) {
  await setFile('input[aria-label="Open schema"]', path.join(ROOT, 'fixtures', 'jira-assets', 'minimal-organization.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
  await ev(`${HELPERS} click('Build prompt');`);
  await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
  await ev(`${HELPERS} setVal(document.querySelector('textarea[aria-label="Paste reply"]'), ${JSON.stringify(fs.readFileSync(W(paste), 'utf8'))}); click('Check reply');`);
  await waitFor("return txt(document.querySelector('[data-testid=\"status\"]'));", 'the check status');
}
const typeName = (n) => ev(`${HELPERS} setVal(document.querySelector('input[aria-label="Your name"]'), ${JSON.stringify(n)});`);
const acceptAll3 = () => ev(`${HELPERS} for (const k of ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center']) click('Accept', item(k));`);

try {
  send = await connect();
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  // A browser without folder access (as Firefox): the single-file page (CV-O4), whose controls the scenes use.
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'delete Window.prototype.showDirectoryPicker; delete window.showDirectoryPicker;' });
  // Each download is saved under its guid and reported by events, so every step counts its own downloads.
  await cdpBrowser('Browser.setDownloadBehavior', { behavior: 'allowAndName', downloadPath: DL, eventsEnabled: true });

  // W-PRO8-N
  await fresh('W-PRO8-N');
  await relayMinimal('minimal/proposal-things.txt');
  const n = await ev(`${HELPERS}
    const things = document.querySelector('[data-testid="things"]');
    const heading = document.querySelector('[data-testid="things-heading"]');
    const items = $$('[data-testid="item"]');
    const precedes = items.every((it) => heading.compareDocumentPosition(it) & Node.DOCUMENT_POSITION_FOLLOWING);
    const t1 = thing('t1'), t2 = thing('t2');
    const region = t1 && t1.querySelector('[aria-label="From the LLM\\'s reply"]');
    const keysPerItem = {}; for (const it of items) keysPerItem[it.dataset.key] = (keysPerItem[it.dataset.key] || 0) + 1;
    const sel = item('at:Organization/Cost Center').querySelector('select[aria-label="Relation"]');
    return {
      status: txt(document.querySelector('[data-testid="status"]')), rows: $$('[data-testid="problem-row"]').length,
      heading: txt(heading), precedes, inThings: Boolean(things && things.contains(heading)),
      t1id: txt(t1 && t1.querySelector('[data-testid="thing-id"]')), t1class: txt(t1 && t1.querySelector('[data-testid="thing-class"]')),
      t1label: txt(region && region.querySelector('[data-testid="thing-label"]')),
      t1evidence: region ? $$('[data-quoted]', region.querySelector('[data-testid="thing-evidence"]')).map(txt) : null,
      t1rationale: Boolean(region && region.querySelector('[data-testid="thing-rationale"]')),
      t1items: t1 ? $$('[data-testid="item"]', t1).map((x) => x.dataset.key) : null,
      t2items: t2 ? $$('[data-testid="item"]', t2).map((x) => x.dataset.key) : null,
      report: t1 && t1.dataset.report,
      onePerKey: Object.values(keysPerItem).every((c) => c === 1),
      nameSelect: Boolean(item('at:Organization/Name').querySelector('select[aria-label="Relation"]')),
      sel0: sel && sel.options[0].text, sel0v: sel && sel.options[0].value, selSel: sel && sel.selectedIndex,
      groups: sel ? $$('optgroup', sel).map((g) => g.label) : null,
      opt178: sel ? $$('option', sel).find((o) => o.value === 'bfo:BFO_0000178')?.text : null,
      in1798: sel ? $$('option', sel).some((o) => o.value === 'cco:ont00001798') : null,
      sortedGroups: sel ? $$('optgroup', sel).every((g) => { const v = $$('option', g).map((o) => o.value); return v.join() === [...v].sort().join(); }) : null,
    };`);
  check('W-PRO8-N status validated, no row', n.status && n.status.startsWith('Validated:') && n.rows === 0, JSON.stringify([n.status, n.rows]));
  check('W-PRO8-N Things (2) heading inside things, before every item', n.heading === 'Things (2)' && n.precedes && n.inThings, JSON.stringify(n));
  check('W-PRO8-N t1 id, class, label, evidence, rationale', n.t1id === 't1' && n.t1class === 'cco:ont00001180 (Organization)' && n.t1label === 'an organizational unit' && JSON.stringify(n.t1evidence) === JSON.stringify(['ot:Organization', 'at:Organization/Name']) && n.t1rationale, JSON.stringify(n));
  check('W-PRO8-N items under t1 and t2; one item per key; data-report is 64 hex', JSON.stringify(n.t1items) === JSON.stringify(['ot:Organization', 'at:Organization/Name']) && JSON.stringify(n.t2items) === JSON.stringify(['at:Organization/Cost Center']) && n.onePerKey && /^[0-9a-f]{64}$/.test(n.report || ''), JSON.stringify(n));
  check('W-PRO8-Δ4 Relation chooser on Cost Center only; No relation first (value "") selected; group labels; option text; 1798 absent; CURIE order', !n.nameSelect && n.sel0 === 'No relation' && n.sel0v === '' && n.selSel === 0 && JSON.stringify(n.groups) === JSON.stringify(['Admitted by domain and range (12)', 'Admitted only with an Agent warning (4)', 'No domain or range, nothing checked (104)']) && n.opt178 === 'bfo:BFO_0000178 (has continuant part)' && n.in1798 === false && n.sortedGroups, JSON.stringify(n));
  await typeName('Aaron Damiano');
  await acceptAll3();
  const note = await ev(`${HELPERS}
    const sel = () => item('at:Organization/Cost Center').querySelector('select[aria-label="Relation"]');
    const s = sel(); s.value = 'bfo:BFO_0000171'; s.dispatchEvent(new Event('change', { bubbles: true }));
    const a = txt(item('at:Organization/Cost Center').querySelector('[data-testid="relation-note"]'));
    const s2 = sel(); s2.value = 'bfo:BFO_0000178'; s2.dispatchEvent(new Event('change', { bubbles: true }));
    const b = item('at:Organization/Cost Center').querySelector('[data-testid="relation-note"]');
    return { a, b: Boolean(b), held: sel().value, decisions: $$('[data-testid="decision"]').map(txt) };`);
  check('W-PRO8-Δ4 relation-note for 171, none for 178; the option selected is the relation held', note.a === 'bfo:BFO_0000171 (located in) names no domain or range, so the tool checked nothing about the things it connects; that it is offered does not mean it has the right meaning.' && !note.b && note.held === 'bfo:BFO_0000178', JSON.stringify(note));
  check('W-PRO8-N Accepted by Aaron Damiano x3', note.decisions.filter((d) => d === 'Accepted by Aaron Damiano').length === 3, JSON.stringify(note.decisions));
  const sddN = await save();
  check('W-PRO8-N Save SDD -> one download, minimal/sdd-things.jsonld except at', sddN.text && mask(sddN.text) === mask(fs.readFileSync(W('minimal/sdd-things.jsonld'), 'utf8')), sddN.text ? 'differs' : sddN.why);

  // W-PRO8-Δ1
  await fresh('W-PRO8-Δ1');
  await relayMinimal('minimal/proposal-thing-ice.txt');
  const d1 = await ev(`${HELPERS}
    const t2 = thing('t2');
    return { rows: $$('[data-testid="problem-row"]').map((r) => [txt(r), Boolean(t2.contains(r))]), note: txt(t2.querySelector('[data-testid="thing-ice-note"]')), conf: Boolean(btn('Confirm assessed', t2)) };`);
  check('W-PRO8-Δ1 one W-CHK-THING-ICE row on t2; the ICE note; Confirm assessed', d1.rows.length === 1 && d1.rows[0][1] && d1.rows[0][0] === "W-CHK-THING-ICE · t2 · class · cco:ont00000965 · R-S38 — class cco:ont00000965 (Directive Information Content Entity) is information content; assess the thing's evidence and rationale before accepting it." && d1.note === 'Information content: assess its evidence and rationale, then confirm.' && d1.conf, JSON.stringify(d1));
  await typeName('Aaron Damiano');
  await acceptAll3();
  const refused1 = await save();
  const r1 = await ev(`${HELPERS}
    const t2 = thing('t2');
    const rows = $$('[data-testid="problem-row"]', t2).map(txt);
    const refusal = document.querySelector('[data-testid="save-refusal"]');
    const link = document.querySelector('[data-testid="save-refusal-link"]');
    let focused = null;
    if (link) { link.click(); focused = document.activeElement && (document.activeElement.closest('[data-testid="thing"]') || document.activeElement).getAttribute('data-thing'); }
    return { rows, refusal: txt(refusal), link: txt(link), focused };`);
  check('W-PRO8-Δ1 refused save: nothing downloaded; E-ACC-UNCONFIRMED row on t2 with key th:at:Organization/Cost Center', refused1.refused && refused1.count === 0 && r1.rows.some((x) => x.startsWith('E-ACC-UNCONFIRMED · th:at:Organization/Cost Center ·')), JSON.stringify(r1));
  check('Reading: the refused-save notice for a thing key; Go to focuses the thing block', r1.refusal && r1.link === 'Go to th:at:Organization/Cost Center' && r1.focused === 't2', JSON.stringify(r1));
  await ev(`${HELPERS} click('Confirm assessed', thing('t2'));`);
  const c1 = await ev(`${HELPERS} return txt(thing('t2').querySelector('[data-testid="confirmation"]')) + '|' + Boolean(btn('Clear decision', thing('t2').querySelector('[data-testid="confirmation"]')));`);
  check('W-PRO8-Δ1 confirmation text with Clear decision', c1 === 'Evidence and rationale assessed by Aaron Damiano. This records a review of them; it identifies no individual. Clear decision|true' || c1.startsWith('Evidence and rationale assessed by Aaron Damiano. This records a review of them; it identifies no individual.'), c1);
  const sddD1 = await save();
  check('W-PRO8-Δ1 Save SDD -> one download, minimal/sdd-thing-ice.jsonld except at', sddD1.text && mask(sddD1.text) === mask(fs.readFileSync(W('minimal/sdd-thing-ice.jsonld'), 'utf8')), sddD1.text ? 'differs' : sddD1.why);

  // W-PRO8-Δ2
  await fresh('W-PRO8-Δ2');
  await relayMinimal('minimal/proposal-things.txt');
  await typeName('Aaron Damiano');
  await acceptAll3();
  const m0 = await ev(`${HELPERS}
    click('Merge with…', thing('t2'));
    const d = document.querySelector('[data-testid="dialog-merge"]');
    const radios = $$('input[type="radio"]', d);
    const name = d.getAttribute('aria-label') || txt(document.getElementById(d.getAttribute('aria-labelledby')));
    // Restated 2026-12-19 (UAT-3, the §13 preamble's readings (2)-(4)): the dialog is titled by t2's description, its one
    // choice is t1's (by data-thing), the note's text is read in its details, and its Clear decision is Undo merge.
    const res = { role: d.getAttribute('role'), name, radios: radios.map((r) => r.dataset.thing), cancel: Boolean(btn('Cancel', d)) };
    radios[0].click(); click('Merge', d);
    const note = document.querySelector('[data-testid="merge-note"]');
    res.note = noteTxt(note);
    res.noteInThings = Boolean(note && note.closest('[data-testid="things"]'));
    res.noteClear = Boolean(note && btn('Undo merge', note) && !btn('Clear decision', note));
    res.ccUnderT1 = Boolean(thing('t1') && thing('t1').contains(item('at:Organization/Cost Center')));
    res.ccSelect = Boolean(item('at:Organization/Cost Center').querySelector('select[aria-label="Relation"]'));
    res.t2 = Boolean(thing('t2'));
    return res;`);
  check('W-PRO8-Δ2 dialog Merge t2 with: one radio (t1), Cancel', m0.role === 'dialog' && m0.name === 'Merge the cost center an organization is charged to (Organization) with' && JSON.stringify(m0.radios) === JSON.stringify(['t1']) && m0.cancel, JSON.stringify(m0));
  check('W-PRO8-Δ2 merge-note in things with Clear decision; Cost Center under t1 with no chooser', m0.note && m0.note.startsWith('t2 and t1 will be saved as ot:Organization.') && m0.noteInThings && m0.noteClear && m0.ccUnderT1 && !m0.ccSelect, JSON.stringify(m0));
  const sddD2 = await save();
  check('W-PRO8-Δ2 Save SDD -> one download, minimal/sdd-merged-new.jsonld except at', sddD2.text && mask(sddD2.text) === mask(fs.readFileSync(W('minimal/sdd-merged-new.jsonld'), 'utf8')), sddD2.text ? 'differs' : sddD2.why);

  // W-PRO8-Δ3 (dialog only, then the save)
  await fresh('W-PRO8-Δ3');
  await setFile('input[aria-label="Open schema"]', path.join(ROOT, 'fixtures', 'jira-assets', 'synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
  await ev(`${HELPERS} click('Build prompt');`);
  await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
  await ev(`${HELPERS} setVal(document.querySelector('textarea[aria-label="Paste reply"]'), ${JSON.stringify(fs.readFileSync(W('full/proposal-things.txt'), 'utf8'))}); click('Check reply');`);
  await waitFor("return txt(document.querySelector('[data-testid=\"status\"]'));", 'the check status');
  // CV-O2 (2026-12-14, Q-D3): Split… needs a name.
  await typeName('Aaron Damiano');
  const s3 = await ev(`${HELPERS}
    click('Split…', thing('t11'));
    const d = document.querySelector('[data-testid="dialog-split"]');
    const boxes = $$('input[type="checkbox"]', d);
    const split = btn('Split', d);
    const states = [split.disabled];
    const pd = boxes.find((b) => (b.getAttribute('aria-label') || '') === 'at:Hardware/Purchase Date');
    const pc = boxes.find((b) => (b.getAttribute('aria-label') || '') === 'at:Hardware/Purchase Cost');
    pd.click(); states.push(split.disabled); pc.click(); states.push(split.disabled); pc.click(); states.push(split.disabled);
    const name = d.getAttribute('aria-label') || txt(document.getElementById(d.getAttribute('aria-labelledby')));
    split.click();
    const b = document.querySelector('[data-testid="thing"][data-split-from="t11"]');
    return { name, boxes: boxes.map((x) => x.getAttribute('aria-label')), states, from: txt(b && b.querySelector('[data-testid="split-from"]')), items: b ? $$('[data-testid="item"]', b).map((x) => x.dataset.key) : null, clear: Boolean(b && btn('Clear decision', b)), t9conf: Boolean(btn('Confirm assessed', thing('t9'))) };`);
  check('W-PRO8-Δ3 Split t11: two checkboxes; Split disabled with none and with both; split block Split from t11 holding Purchase Date, with Clear decision', s3.name === 'Split t11' && s3.boxes.length === 2 && JSON.stringify(s3.states) === JSON.stringify([true, false, true, false]) && s3.from === 'Split from t11' && JSON.stringify(s3.items) === JSON.stringify(['at:Hardware/Purchase Date']) && s3.clear && s3.t9conf, JSON.stringify(s3));
  await typeName('Aaron Damiano');
  await ev(`${HELPERS} click('Confirm assessed', thing('t9')); const b = $$('button').find((x) => /^Accept all \\d+ validated$/.test(x.textContent.trim())); window.__bulk = b.textContent.trim(); b.click(); const d = $$('[role="dialog"]').find((x) => btn('Confirm', x)); click('Confirm', d);`);
  const bulk = await ev(`return window.__bulk;`);
  const sddD3 = await save();
  check('W-PRO8-Δ3 Accept all 52 validated; Save SDD -> one download, full/sdd-split.jsonld except at', bulk === 'Accept all 52 validated' && sddD3.text && mask(sddD3.text) === mask(fs.readFileSync(W('full/sdd-split.jsonld'), 'utf8')), `${bulk} ${sddD3.text ? 'differs' : sddD3.why}`);

  // W-PRO6-Δ3 and W-PRO2-Δ4
  await fresh('W-PRO6-Δ3');
  await setFile('input[aria-label="Open schema"]', path.join(ROOT, 'fixtures', 'jira-assets', 'synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
  const l = await ev(`${HELPERS}
    setVal(document.querySelector('input[aria-label="Lines per batch"]'), '39'); click('Build prompt');
    const a = $$('[data-testid="batch"]').map(txt);
    setVal(document.querySelector('input[aria-label="Lines per batch"]'), '0'); click('Build prompt');
    return { a, rows: $$('[data-testid="problem-row"]').map(txt), batches: $$('[data-testid="batch"]').length };`);
  check('W-PRO6-Δ3 39 -> Batch 1 of 2, Batch 2 of 2; 0 -> one E-USAGE row and no batch', l.a.length === 2 && l.a[0].includes('Batch 1 of 2') && l.a[1].includes('Batch 2 of 2') && l.rows.length === 1 && l.rows[0] === 'E-USAGE · — · — · — · — — --max-lines must be a positive integer' && l.batches === 0, JSON.stringify(l));
  await fresh('W-PRO2-Δ4');
  await setFile('input[aria-label="Open schema"]', path.join(ROOT, 'fixtures', 'jira-assets', 'minimal-organization.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
  await setFile('input[aria-label="Open previous SDD"]', W('superseded/v8/minimal/sdd.jsonld'), "return $$('[data-testid=\"problem-row\"]').length > 0;", 'the refusal row');
  const p2 = await ev(`${HELPERS} return { rows: $$('[data-testid="problem-row"]').map(txt), accepted: $$('[data-testid="decision"]').some((d) => txt(d).startsWith('Accepted by')) };`);
  check('W-PRO2-Δ4 one E-USAGE row with R-S24\'s detail; nothing carried', p2.rows.length === 1 && p2.rows[0] === 'E-USAGE · — · — · — · — — the previous SDD has sddVersion 3; this release reads only sddVersion 4' && !p2.accepted, JSON.stringify(p2));

  // W-PRO8-Δ9 (t3 unsaved)
  await fresh('W-PRO8-Δ9');
  await relayMinimal('minimal/proposal-unreferenced.txt');
  const u = await ev(`${HELPERS} return { heading: txt(document.querySelector('[data-testid="things-heading"]')), unsaved: $$('[data-testid="thing-unsaved"]').map((x) => x.closest('[data-testid="thing"]').dataset.thing), t3class: txt(thing('t3').querySelector('[data-testid="thing-class"]')), t3rows: $$('[data-testid="problem-row"]', thing('t3')).length };`);
  check('W-PRO8-Δ9 Things (3); thing-unsaved on t3 only; t3 class; one row', u.heading === 'Things (3)' && JSON.stringify(u.unsaved) === JSON.stringify(['t3']) && u.t3class === 'bfo:BFO_0000040 (material entity)' && u.t3rows === 1, JSON.stringify(u));

  // ---------- J-M4-2 (V-O1 v1.0, RV-O2, CV-O2, CV-O3): a paste never removes or hides an act on a thing ----------
  // Pasting the same reply again (the same bytes, for the same prompt) gives the same CheckReport, and SDD R-S39 names a
  // reply's thing by its report's sha256 and its id: the same things, and every act held on them stays shown and saved.
  // Each scene ends with Accept all and Save SDD, and the SDD is compared with the one the same acts give without the
  // second paste (a witness where one exists).
  const paste = (file) => ev(`${HELPERS} setVal(document.querySelector('textarea[aria-label="Paste reply"]'), ${JSON.stringify(fs.readFileSync(W(file), 'utf8'))}); click('Check reply');`);
  const bulkAccept = () => ev(`${HELPERS} const b = $$('button').find((x) => /^Accept all \\d+ validated$/.test(x.textContent.trim())); if (!b) return null;
    const label = b.textContent.trim(); b.click(); click('Confirm', $$('[role="dialog"]').find((x) => btn('Confirm', x))); return label;`);
  const SECTIONS = `$$('[data-testid="things"]').map((x) => x.dataset.report)`;
  const ONE_PER_KEY = `(() => { const n = {}; for (const it of $$('[data-testid="item"]')) n[it.dataset.key] = (n[it.dataset.key] || 0) + 1; return Object.values(n).every((c) => c === 1); })()`;
  const thingsOf = (sddText) => JSON.parse(sddText).things;

  // Split… on t1 (proposal-pasted: t1 is about Name and Cost Center), then the same reply again.
  const SPLIT_T1 = `click('Split…', thing('t1')); const d = document.querySelector('[data-testid="dialog-split"]');
    $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === 'at:Organization/Name').click(); click('Split', d);`;
  const SPLIT_STATE = `const b = document.querySelector('[data-testid="thing"][data-split-from="t1"]');
    return { sections: ${SECTIONS}, from: txt(b && b.querySelector('[data-testid="split-from"]')), items: b ? $$('[data-testid="item"]', b).map((x) => x.dataset.key) : null,
      clear: Boolean(b && btn('Clear decision', b)), onePerKey: ${ONE_PER_KEY} };`;
  await fresh('J-M4-2 split, control');
  await relayMinimal('minimal/proposal-pasted.txt');
  await typeName('Aaron Damiano');
  await ev(`${HELPERS} ${SPLIT_T1}`);
  await bulkAccept();
  const splitControl = await save();
  await fresh('J-M4-2 split');
  await relayMinimal('minimal/proposal-pasted.txt');
  await typeName('Aaron Damiano');
  await ev(`${HELPERS} ${SPLIT_T1}`);
  const sp0 = await ev(`${HELPERS} ${SPLIT_STATE}`);
  await paste('minimal/proposal-pasted.txt');
  const sp1 = await ev(`${HELPERS} ${SPLIT_STATE}`);
  check('J-M4-2 split: after the same reply again, one things section; Split from t1 still holds Name, with Clear decision', sp0.from === 'Split from t1' && JSON.stringify(sp1) === JSON.stringify(sp0) && sp1.sections.length === 1 && JSON.stringify(sp1.items) === JSON.stringify(['at:Organization/Name']) && sp1.clear && sp1.onePerKey, JSON.stringify([sp0, sp1]));
  const spBulk = await bulkAccept();
  const spSave = await save();
  const spThing = spSave.text ? thingsOf(spSave.text).find((t) => t.splitFrom !== null) : null;
  check('J-M4-2 split: Accept all 3; Save SDD downloads the SDD the split gives without the second paste (at masked), Name split from ot:Organization', spBulk === 'Accept all 3 validated' && !spSave.refused && splitControl.text && spSave.text && mask(spSave.text) === mask(splitControl.text) && spThing && spThing.splitFrom === 'ot:Organization' && JSON.stringify(spThing.evidence) === JSON.stringify(['at:Organization/Name']), JSON.stringify({ spBulk, refused: spSave.refused, control: Boolean(splitControl.text), spThing }));

  // Merge t2 with t1 (proposal-things), then the same reply again: W-PRO8-Δ2's SDD.
  const MERGE_STATE = `const note = document.querySelector('[data-testid="merge-note"]');
    return { sections: ${SECTIONS}, note: noteTxt(note), inThings: Boolean(note && note.closest('[data-testid="things"]')), clear: Boolean(note && btn('Undo merge', note)),
      ccUnderT1: Boolean(thing('t1') && thing('t1').contains(item('at:Organization/Cost Center'))), t2: Boolean(thing('t2')), onePerKey: ${ONE_PER_KEY} };`;
  await fresh('J-M4-2 merge');
  await relayMinimal('minimal/proposal-things.txt');
  await typeName('Aaron Damiano');
  await ev(`${HELPERS} click('Merge with…', thing('t2')); const d = document.querySelector('[data-testid="dialog-merge"]'); $$('input[type="radio"]', d)[0].click(); click('Merge', d);`);
  const mg0 = await ev(`${HELPERS} ${MERGE_STATE}`);
  await paste('minimal/proposal-things.txt');
  const mg1 = await ev(`${HELPERS} ${MERGE_STATE}`);
  check('J-M4-2 merge: after the same reply again, one things section; the merge note still in things, with Clear decision; Cost Center under t1; no t2 block', mg0.note && mg0.note.startsWith('t2 and t1 are to be merged; the key they will be saved as is not yet determined.') && JSON.stringify(mg1) === JSON.stringify(mg0) && mg1.sections.length === 1 && mg1.inThings && mg1.clear && mg1.ccUnderT1 && !mg1.t2 && mg1.onePerKey, JSON.stringify([mg0, mg1]));
  const mgBulk = await bulkAccept();
  const mgSave = await save();
  check('J-M4-2 merge: Accept all 3; Save SDD downloads minimal/sdd-merged-new.jsonld except at', mgBulk === 'Accept all 3 validated' && !mgSave.refused && mgSave.text && mask(mgSave.text) === mask(fs.readFileSync(W('minimal/sdd-merged-new.jsonld'), 'utf8')), JSON.stringify({ mgBulk, refused: mgSave.refused, text: mgSave.text ? 'differs' : mgSave.why }));

  // Confirm assessed on t2 (proposal-thing-ice), then the same reply again: W-PRO8-Δ1's SDD.
  const CONF_STATE = `const t2 = thing('t2'); const c = t2 && t2.querySelector('[data-testid="confirmation"]');
    return { sections: ${SECTIONS}, conf: txt(c), clear: Boolean(c && btn('Clear decision', c)), confirmButton: Boolean(t2 && btn('Confirm assessed', t2)), onePerKey: ${ONE_PER_KEY} };`;
  const CONF_TEXT = 'Evidence and rationale assessed by Aaron Damiano. This records a review of them; it identifies no individual.';
  await fresh('J-M4-2 confirm');
  await relayMinimal('minimal/proposal-thing-ice.txt');
  await typeName('Aaron Damiano');
  await ev(`${HELPERS} click('Confirm assessed', thing('t2'));`);
  const cf0 = await ev(`${HELPERS} ${CONF_STATE}`);
  await paste('minimal/proposal-thing-ice.txt');
  const cf1 = await ev(`${HELPERS} ${CONF_STATE}`);
  check('J-M4-2 confirm: after the same reply again, one things section; t2 still shows the confirmation with Clear decision, and no Confirm assessed', cf0.conf && cf0.conf.startsWith(CONF_TEXT) && JSON.stringify(cf1) === JSON.stringify(cf0) && cf1.sections.length === 1 && cf1.clear && !cf1.confirmButton && cf1.onePerKey, JSON.stringify([cf0, cf1]));
  const cfBulk = await bulkAccept();
  const cfSave = await save();
  check('J-M4-2 confirm: Accept all 3; Save SDD downloads minimal/sdd-thing-ice.jsonld except at (no E-ACC-UNCONFIRMED)', cfBulk === 'Accept all 3 validated' && !cfSave.refused && cfSave.text && mask(cfSave.text) === mask(fs.readFileSync(W('minimal/sdd-thing-ice.jsonld'), 'utf8')), JSON.stringify({ cfBulk, refused: cfSave.refused, text: cfSave.text ? 'differs' : cfSave.why }));

  // Confirm assessed, a rejected paste, then the valid reply again: the confirmation is shown throughout and saved.
  await fresh('J-M4-2 rejected then valid');
  await relayMinimal('minimal/proposal-thing-ice.txt');
  await typeName('Aaron Damiano');
  await ev(`${HELPERS} click('Confirm assessed', thing('t2'));`);
  await paste('minimal/bad-proposal.txt');
  const rv1 = await ev(`${HELPERS} const s = txt(document.querySelector('[data-testid="status"]')); return { status: s, ...(() => { ${CONF_STATE} })() };`);
  await paste('minimal/proposal-thing-ice.txt');
  const rv2 = await ev(`${HELPERS} const s = txt(document.querySelector('[data-testid="status"]')); return { status: s, ...(() => { ${CONF_STATE} })() };`);
  check('J-M4-2 rejected then valid: the confirmation is shown while the rejected reply is, and after the valid reply again (one things section)', rv1.status && rv1.status.startsWith('Rejected: ') && rv1.conf && rv1.conf.startsWith(CONF_TEXT) && rv2.status && rv2.status.startsWith('Validated: ') && rv2.conf && rv2.conf.startsWith(CONF_TEXT) && rv2.sections.length === 1 && rv2.clear && rv2.onePerKey, JSON.stringify([rv1, rv2]));
  const rvBulk = await bulkAccept();
  const rvSave = await save();
  check('J-M4-2 rejected then valid: Accept all 3; Save SDD downloads minimal/sdd-thing-ice.jsonld except at', rvBulk === 'Accept all 3 validated' && !rvSave.refused && rvSave.text && mask(rvSave.text) === mask(fs.readFileSync(W('minimal/sdd-thing-ice.jsonld'), 'utf8')), JSON.stringify({ rvBulk, refused: rvSave.refused, text: rvSave.text ? 'differs' : rvSave.why }));

  // A different reply: the earlier reply's things stay shown with the act held on them (reading: acts are held on
  // SDD R-S39's thing references, which are per reply); the new reply's t2 is another thing, not information content,
  // so the save is W-PRO8-N's SDD and the earlier confirmation names no thing written (R-S38: no effect).
  await fresh('J-M4-2 a different reply');
  await relayMinimal('minimal/proposal-thing-ice.txt');
  await typeName('Aaron Damiano');
  await ev(`${HELPERS} click('Confirm assessed', thing('t2'));`);
  const first = await ev(`${HELPERS} return ${SECTIONS};`);
  await paste('minimal/proposal-things.txt');
  const dr = await ev(`${HELPERS} const secs = $$('[data-testid="things"]');
    const blk = (s, id) => s && s.querySelector('[data-testid="thing"][data-thing="' + id + '"]');
    const old = secs.find((x) => x.dataset.report === ${JSON.stringify(first[0])}); const now = secs.find((x) => x.dataset.report !== ${JSON.stringify(first[0])});
    const c = blk(old, 't2') && blk(old, 't2').querySelector('[data-testid="confirmation"]');
    return { sections: secs.map((x) => x.dataset.report), conf: txt(c), clear: Boolean(c && btn('Clear decision', c)),
      newItems: now ? $$('[data-testid="item"]', now.closest('.reply-group') || now).map((x) => x.dataset.key) : null,
      newConf: Boolean(now && now.querySelector('[data-testid="confirmation"]')), onePerKey: ${ONE_PER_KEY} };`);
  check('J-M4-2 a different reply: the earlier reply\'s things section stays, t2 with its confirmation and Clear decision; the new reply\'s section holds the 3 items', first.length === 1 && dr.sections.length === 2 && dr.sections[0] === first[0] && dr.conf && dr.conf.startsWith(CONF_TEXT) && dr.clear && dr.newItems && dr.newItems.length === 3 && !dr.newConf && dr.onePerKey, JSON.stringify([first, dr]));
  const drBulk = await bulkAccept();
  // W-PRO8-N's relation, so that the SDD is that witness.
  await ev(`${HELPERS} const s = item('at:Organization/Cost Center').querySelector('select[aria-label="Relation"]'); s.value = 'bfo:BFO_0000178'; s.dispatchEvent(new Event('change', { bubbles: true }));`);
  const drSave = await save();
  check('J-M4-2 a different reply: Accept all 3, Relation bfo:BFO_0000178 on Cost Center; Save SDD downloads minimal/sdd-things.jsonld except at', drBulk === 'Accept all 3 validated' && !drSave.refused && drSave.text && mask(drSave.text) === mask(fs.readFileSync(W('minimal/sdd-things.jsonld'), 'utf8')), JSON.stringify({ drBulk, refused: drSave.refused, text: drSave.text ? 'differs' : drSave.why }));

  // A relation chosen on an attribute that is then rejected keeps its choice when the same reply is pasted again.
  await fresh('J-M4-2 relation on a rejected item');
  await relayMinimal('minimal/proposal-things.txt');
  await typeName('Aaron Damiano');
  const REL_STATE = `const it = item('at:Organization/Cost Center'); const sel = it.querySelector('select[aria-label="Relation"]');
    return { sections: ${SECTIONS}, value: sel && sel.value, cleared: Boolean(it.querySelector('[data-testid="relation-cleared"]')), decision: txt(it.querySelector('[data-testid="decision"]')) };`;
  await ev(`${HELPERS} const s = item('at:Organization/Cost Center').querySelector('select[aria-label="Relation"]'); s.value = 'bfo:BFO_0000178'; s.dispatchEvent(new Event('change', { bubbles: true })); click('Reject', item('at:Organization/Cost Center'));`);
  const rl0 = await ev(`${HELPERS} ${REL_STATE}`);
  await paste('minimal/proposal-things.txt');
  const rl1 = await ev(`${HELPERS} ${REL_STATE}`);
  check('J-M4-2 relation on a rejected item: after the same reply again, the chooser still shows bfo:BFO_0000178, nothing cleared', rl0.value === 'bfo:BFO_0000178' && rl0.decision === 'Rejected by Aaron Damiano' && JSON.stringify(rl1) === JSON.stringify(rl0) && !rl1.cleared, JSON.stringify([rl0, rl1]));

  // ---------- M6 (the registrar's review of eb3de95, points 2 and 3): the one-act save (SDD R-S43), through the page's controls ----------
  // Each scene's SDD is compared, `at` masked, with what `sdd` (src/cli) gives for the same decisions as ONE act: parse,
  // skeleton, prompt (with --previous), check, then accept with each decision's report, name and time (R-S43). The CLI's
  // times follow the order of the page's clicks; a click whose time must differ from the one before waits until the
  // page's clock has passed to the next second. The replies, schemas and SDDs are the issued M6 fixtures (p8-m6gen,
  // merged on prop-008 at ed93b47); a saved SDD is also compared, at masked, with its witness file where the scene names one.
  const CLI_DIR = path.join(WORK, 'cli');
  fs.mkdirSync(CLI_DIR, { recursive: true });
  let cliN = 0;
  const sdd = (...args) => spawnSync(process.execPath, [path.join(ROOT, 'src', 'cli', 'sdd.mjs'), ...args], { encoding: 'utf8' });
  const SCHEMA = (s) => (path.isAbsolute(s) ? s : path.join(ROOT, 'fixtures', 'jira-assets', s));
  /** The CLI's inputs for a schema, a previous SDD (or null) and the prompt's keys (null: every open key): {d, sk, inv, prompt, previous}. */
  const cliInputs = (schema, previous, keys) => {
    const d = path.join(CLI_DIR, String(++cliN));
    fs.mkdirSync(d);
    const inv = path.join(d, 'inventory.jsonld'), sk = path.join(d, 'skeleton.jsonld'), k = path.join(d, 'keys.json');
    sdd('parse', SCHEMA(schema), '--out', inv);
    sdd('skeleton', inv, '--out', sk);
    if (keys) fs.writeFileSync(k, JSON.stringify(keys));
    const pd = path.join(d, 'prompts');
    sdd('prompt', sk, inv, ...(keys ? ['--keys', k] : []), ...(previous ? ['--previous', W(previous)] : []), '--out-dir', pd);
    return { d, sk, inv, prompt: path.join(pd, fs.readdirSync(pd).find((f) => f.startsWith('prompt-1-'))), previous: previous ? W(previous) : null };
  };
  /** `sdd check` of a reply against the inputs' prompt: {report, paste, sha}. */
  const cliCheck = (x, replyText) => {
    const paste = path.join(x.d, `paste-${++cliN}.txt`), report = path.join(x.d, `report-${cliN}.jsonld`);
    fs.writeFileSync(paste, replyText);
    sdd('check', x.sk, x.prompt, paste, '--out', report);
    return { report, paste, sha: createHash('sha256').update(fs.readFileSync(report)).digest('hex') };
  };
  /** `sdd accept` as one act: {text} or {refusal}. */
  const cliOne = (x, checked, decisions) => {
    const dec = path.join(x.d, `decisions-${++cliN}.json`), out = path.join(x.d, `sdd-${cliN}.jsonld`);
    fs.writeFileSync(dec, JSON.stringify(decisions));
    const r = sdd('accept', x.sk, x.inv, dec, ...checked.flatMap((c) => ['--checked', c.report, c.paste]), ...(x.previous ? ['--previous', x.previous] : []), '--out', out);
    if (r.status !== 0) return { refusal: JSON.parse(r.stderr.trim().split('\n').at(-1)) };
    return { text: fs.readFileSync(out, 'utf8') };
  };
  /** A clock for the CLI's decisions: T(i) in click order. */
  const T = (i) => `2026-12-13T10:${String(i).padStart(2, '0')}:00Z`;
  const E = (key, c, by, at, decision = 'accept') => ({ key, decision, report: c.sha, by, at });
  const skeletonOf = (x) => createHash('sha256').update(fs.readFileSync(x.sk)).digest('hex');
  const replyOf = (x, things, mappings) => JSON.stringify({ skeletonSha256: skeletonOf(x), batch: '1/1', things, mappings }, null, 2);
  const ORGK = 'ot:Organization', NAMEK = 'at:Organization/Name', CCK = 'at:Organization/Cost Center', CCT = 'th:at:Organization/Cost Center';
  const ORG_M = { key: ORGK, referent: ORGK, referentClass: 'cco:ont00001180', recordClass: 'cco:ont00000853', rationale: 'The Assets object is a descriptive record about an organization.' };
  const CC_M = { key: CCK, about: CCT, role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A cost center is a code identifier assigned by finance.' };
  const NAME_M = { key: NAMEK, about: ORGK, role: 'designates', iceClass: 'cco:ont00001014', rationale: "The label is the organization's proper name." };
  /** Opens `previous` (if any) and `schema`, Reconsiders `keys`, and builds the prompt. */
  async function rerunInPage(previous, schema, keys) {
    if (previous) await setFile('input[aria-label="Open previous SDD"]', W(previous), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA(schema), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    for (const k of keys) await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(k)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
  }
  /** Check reply is synchronous (onCheck): the status is the new paste's when the click returns. */
  async function pasteText(t) {
    await ev(`${HELPERS} setVal(document.querySelector('textarea[aria-label="Paste reply"]'), ${JSON.stringify(t)}); click('Check reply');`);
    return waitFor("return txt(document.querySelector('[data-testid=\"status\"]'));", 'the check status');
  }
  /** Waits until the page's clock is in a later second than when called, so that the next click has a time of its own. */
  async function nextSecond() {
    const t0 = await ev('return new Date().toISOString().slice(0, 19);');
    await waitFor(`return new Date().toISOString().slice(0, 19) > ${JSON.stringify(t0)};`, 'the next second');
  }
  /** Runs page code and returns the page clock's window around it: [start of its second, end]. */
  async function timed(code) {
    const w = await ev(`${HELPERS} const t0 = new Date().toISOString().slice(0, 19) + 'Z'; ${code}; return [t0, new Date().toISOString()];`);
    return w;
  }
  /** Opens another previous SDD over the open one: waits until the page has drawn the previous-SDD line again (the line
   * names the schema, the same for both files, so the old element is marked). */
  async function reopenPrevious(file) {
    await ev(`document.querySelector('[data-testid="previous"]').__old = true;`);
    await setFile('input[aria-label="Open previous SDD"]', W(file), "const p = document.querySelector('[data-testid=\"previous\"]'); return p && !p.__old;", 'the previous SDD ' + file);
  }
  const within = (at, w) => typeof at === 'string' && Date.parse(at) >= Date.parse(w[0]) && Date.parse(at) <= Date.parse(w[1]);
  const acceptIn = (k) => timed(`click('Accept', item(${JSON.stringify(k)}))`);
  const mergeIn = (from, to) => timed(`click('Merge with…', thing(${JSON.stringify(from)})); const d = document.querySelector('[data-testid="dialog-merge"]');
    $$('input[type="radio"]', d).find((x) => x.dataset.thing === ${JSON.stringify(to)}).click(); click('Merge', d)`);
  const refusalState = () => ev(`${HELPERS} const n = document.querySelector('[data-testid="save-refusal"]'); return { notice: txt(n), reason: txt(document.querySelector('[data-testid="save-refusal-reason"]')),
    link: txt(document.querySelector('[data-testid="save-refusal-link"]')), quoted: n ? $$('[data-quoted]', n).map(txt) : [],
    rows: $$('[data-testid="problem-row"]').map((r) => [(r.closest('[data-testid="merge-note"]') ? 'merge' : null) ?? r.closest('[data-testid="item"]')?.dataset.key ?? r.closest('[data-testid="thing"]')?.dataset.thing ?? null, txt(r)]) };`);
  /** Clicks Go to and reports what has the focus and whether it is in the viewport. */
  const goToState = () => ev(`${HELPERS} window.scrollTo(0, 0); document.querySelector('[data-testid="save-refusal-link"]').click(); const a = document.activeElement;
    const r = a.getBoundingClientRect(); return { testid: a.dataset.testid || null, thing: a.dataset.thing || null, merge: a.dataset.merge || null, inView: r.bottom > 0 && r.top < innerHeight };`);
  const parsed = (t) => JSON.parse(t);
  const mapOf = (t, k) => parsed(t).mappings.find((m) => m.key === k);
  const thingOf = (t, k) => parsed(t).things.find((m) => m.key === k);
  const noAcceptance = (t) => JSON.stringify(parsed(t), (k, v) => (k === 'acceptance' ? undefined : v));
  const witnessOr = (file, fn) => fn(fs.readFileSync(W(file), 'utf8'));

  // W-PRO1-Δ18 (a) and (b): the registrar's sequence, a known thing decided again by two people at two times.
  const d18 = async (step, first) => {
    await fresh(step);
    const x = cliInputs('minimal-organization-v2.json', 'minimal/sdd-things.jsonld', [CCK, ORGK]);
    const r = fs.readFileSync(W('minimal/proposal-org-cc-known.txt'), 'utf8');
    const c = cliCheck(x, r);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const plan = await ev(`${HELPERS} const u = document.querySelector('[data-testid="plan-changed"]'); return u ? txt(u.previousElementSibling) : null;`);
    const built = await exportOf(`document.getElementById('export-review').click();`);
    const promptOk = Boolean(built.prompts && built.prompts.length === 1 && built.prompts[0].text === fs.readFileSync(W('minimal/prompt-org-cc-known.txt'), 'utf8'));
    const status = await pasteText(r);
    const steps = first === 'org' ? [['Aaron Damiano', ORGK], ['Dana', CCK]] : [['Dana', CCK], ['Aaron Damiano', ORGK]];
    const w = {};
    await typeName(steps[0][0]);
    w[steps[0][1]] = await acceptIn(steps[0][1]);
    await nextSecond();
    await typeName(steps[1][0]);
    w[steps[1][1]] = await acceptIn(steps[1][1]);
    const decided = await ev(`${HELPERS} return [txt(item(${JSON.stringify(ORGK)}).querySelector('[data-testid="decision"]')), txt(item(${JSON.stringify(CCK)}).querySelector('[data-testid="decision"]'))];`);
    return { x, c, status, steps, w, decided, promptOk, plan };
  };
  const d18cli = (x, c, steps) => cliOne(x, [c], { by: steps[1][0], decisions: [E(ORGK, c, 'Aaron Damiano', T(steps[0][1] === ORGK ? 1 : 2)), E(CCK, c, 'Dana', T(steps[0][1] === CCK ? 1 : 2))] });
  const d18a = await d18('W-PRO1-Δ18 (a)', 'org');
  const out18a = await save();
  const want18a = d18cli(d18a.x, d18a.c, d18a.steps);
  {
    const t = out18a.text;
    check('W-PRO1-Δ18 (a) the registrar\'s sequence: Reconsider ot:Organization; Aaron Damiano accepts it, Dana Cost Center a second later; Save SDD -> one download, the CLI\'s one act (at masked); each mapping and thing by its accepter, at within its click\'s window, Dana\'s the later; Name byte-identical to sdd-things',
      d18a.plan === 'Changed (1)' && d18a.promptOk && d18a.status.startsWith('Validated:') && !out18a.refused && t && want18a.text && mask(t) === mask(want18a.text) &&
      mapOf(t, ORGK).acceptance.by === 'Aaron Damiano' && thingOf(t, ORGK).acceptance.by === 'Aaron Damiano' && mapOf(t, CCK).acceptance.by === 'Dana' && thingOf(t, CCT).acceptance.by === 'Dana' &&
      within(mapOf(t, ORGK).acceptance.at, d18a.w[ORGK]) && within(mapOf(t, CCK).acceptance.at, d18a.w[CCK]) && mapOf(t, ORGK).acceptance.at < mapOf(t, CCK).acceptance.at &&
      JSON.stringify(mapOf(t, NAMEK)) === JSON.stringify(mapOf(fs.readFileSync(W('minimal/sdd-things.jsonld'), 'utf8'), NAMEK)) &&
      witnessOr('minimal/sdd-org-cc-known.jsonld', (f) => mask(t) === mask(f)),
      JSON.stringify({ plan: d18a.plan, promptOk: d18a.promptOk, status: d18a.status, decided: d18a.decided, refused: out18a.refused, text: t ? 'differs' : out18a.why, want: want18a.refusal, w: d18a.w }));
  }
  const d18b = await d18('W-PRO1-Δ18 (b)', 'cc');
  const out18b = await save();
  const want18b = d18cli(d18b.x, d18b.c, d18b.steps);
  check('W-PRO1-Δ18 (b) the other order (Cost Center by Dana first) -> one download, the CLI\'s one act, and the same SDD as (a) except at',
    !out18b.refused && out18b.text && want18b.text && mask(out18b.text) === mask(want18b.text) && out18a.text && mask(out18b.text) === mask(out18a.text),
    JSON.stringify({ refused: out18b.refused, text: out18b.text ? 'differs' : out18b.why, want: want18b.refusal }));

  // W-PRO1-Δ23 (b): the binding's refusal beside the previous SDD, then the right previous SDD again.
  {
    const s = await d18('W-PRO1-Δ23 (b)', 'org');
    await reopenPrevious('minimal/sdd.jsonld');
    const kept = await ev(`${HELPERS} return $$('[data-testid="decision"]').map(txt).filter((d) => /^Accepted by (Aaron Damiano|Dana)$/.test(d));`);
    const out = await save();
    const st = await refusalState();
    const beside = await ev(`${HELPERS} const p = document.querySelector('[data-testid="previous"]'); const n = p && p.nextElementSibling; return n && n.dataset.testid === 'problem-row' ? txt(n) : null;`);
    const go = st.link ? await goToState() : null;
    const msg = 'Check report 1 was made against the known things of the SDD d23460ac091dd9b7a859855034b82ffd032ff3c69686d4eb0a45ef279471af75, which is not the known SDD of this act.';
    check('W-PRO1-Δ23 (b) W-PRO1-Δ18\'s Accepts, then minimal/sdd.jsonld as the previous SDD (both decisions kept); Save SDD -> nothing downloaded; E-ACC-MISMATCH beside the previous-SDD line; the notice exactly; Go to the previous SDD focuses the line',
      kept.length >= 2 && out.refused && out.count === 0 && beside && beside.startsWith('E-ACC-MISMATCH') &&
      st.notice === `Nothing was saved. ${msg} (E-ACC-MISMATCH; its row is beside the previous SDD.) Go to the previous SDD` && st.link === 'Go to the previous SDD' && go && go.testid === 'previous' && go.inView,
      JSON.stringify({ kept, out, st, beside, go }));
    await reopenPrevious('minimal/sdd-things.jsonld');
    const gone = await ev(`${HELPERS} return !document.querySelector('[data-testid="save-refusal"]') && !$$('[data-testid="problem-row"]').some((r) => txt(r).startsWith('E-ACC-MISMATCH'));`);
    const again = await save();
    check('W-PRO1-Δ23 (b) sdd-things again -> the notice and the row are gone; Save SDD -> W-PRO1-Δ18 (a)\'s SDD except at',
      gone && !again.refused && again.text && out18a.text && mask(again.text) === mask(out18a.text), JSON.stringify({ gone, refused: again.refused, text: again.text ? 'differs' : again.why }));
  }

  // W-PRO1-Δ19 (a) and (b): two known things decided at different times (minimal-organization-v4.json, the issued schema).
  const V4F = SCHEMA('minimal-organization-v4.json');
  let out19a = null;
  for (const [step, first] of [['W-PRO1-Δ19 (a)', 'aaron'], ['W-PRO1-Δ19 (b)', 'dana']]) {
    await fresh(step);
    const x = cliInputs(V4F, 'minimal/sdd-things.jsonld', null);
    const r = fs.readFileSync(W('minimal/proposal-two-known.txt'), 'utf8');
    const c = cliCheck(x, r);
    await rerunInPage('minimal/sdd-things.jsonld', V4F, []);
    const plan = await ev(`${HELPERS} const u = document.querySelector('[data-testid="plan-changed"]'); return u ? txt(u.previousElementSibling) : null;`);
    const status = await pasteText(r);
    const w = {};
    const aaron = async () => { await typeName('Aaron Damiano'); w[ORGK] = await acceptIn(ORGK); w[NAMEK] = await acceptIn(NAMEK); };
    const dana = async () => { await typeName('Dana'); w[CCK] = await acceptIn(CCK); };
    if (first === 'aaron') { await aaron(); await nextSecond(); await dana(); } else { await dana(); await nextSecond(); await aaron(); }
    const out = await save();
    const ta = first === 'aaron' ? T(1) : T(2), td = first === 'aaron' ? T(2) : T(1);
    const want = cliOne(x, [c], { by: first === 'aaron' ? 'Dana' : 'Aaron Damiano', decisions: [E(ORGK, c, 'Aaron Damiano', ta), E(NAMEK, c, 'Aaron Damiano', ta), E(CCK, c, 'Dana', td)] });
    const t = out.text;
    if (first === 'aaron') out19a = t;
    check(`${step} sdd-things, then minimal-organization-v4 (${plan}); ${first === 'aaron' ? 'Aaron Damiano accepts ot:Organization and Name, Dana Cost Center a second later' : 'Dana accepts Cost Center, Aaron Damiano the others a second later'}; Save SDD -> one download, the CLI's one act (at masked), each at within its click's window${first === 'dana' ? ', the same SDD as (a) except at' : ''}`,
      plan === 'Changed (3)' && status.startsWith('Validated:') && !out.refused && t && want.text && mask(t) === mask(want.text) && [ORGK, NAMEK, CCK].every((k) => within(mapOf(t, k).acceptance.at, w[k])) &&
      (first === 'aaron' || (out19a && mask(t) === mask(out19a))) && witnessOr('minimal/sdd-two-known.jsonld', (f) => mask(t) === mask(f)),
      JSON.stringify({ plan, status, refused: out.refused, text: t ? 'differs' : out.why, want: want.refusal }));
  }

  // W-PRO1-Δ20 (a) and (b): an attribute relation whose owning type is decided on another reply. Reply B
  // is minimal/proposal-org-process.txt: proposal-things with t1 and the type read as a process.
  const PROP_A = fs.readFileSync(W('minimal/proposal-things.txt'), 'utf8');
  const PROP_B = fs.readFileSync(W('minimal/proposal-org-process.txt'), 'utf8');
  let out20a = null;
  for (const [step, rel] of [['W-PRO1-Δ20 (a)', 'bfo:BFO_0000171'], ['W-PRO1-Δ20 (b)', 'bfo:BFO_0000178']]) {
    await fresh(step);
    const x = cliInputs('minimal-organization.json', null, null);
    const ca = cliCheck(x, PROP_A), cb = cliCheck(x, PROP_B);
    await relayMinimal('minimal/proposal-things.txt');
    const statusA = await ev(`${HELPERS} return txt(document.querySelector('[data-testid="status"]'));`);
    await typeName('Dana');
    await acceptIn(CCK);
    const noteA = await ev(`${HELPERS} const s = item(${JSON.stringify(CCK)}).querySelector('select[aria-label="Relation"]'); s.value = ${JSON.stringify(rel)}; s.dispatchEvent(new Event('change', { bubbles: true }));
      return txt(item(${JSON.stringify(CCK)}).querySelector('[data-testid="relation-note"]'));`);
    const statusB = await pasteText(PROP_B);
    const shown = await ev(`${HELPERS} const secs = $$('[data-testid="reply"]'); const where = (k) => secs.findIndex((s) => s.contains(item(k)));
      const it = item(${JSON.stringify(CCK)}); const sel = it.querySelector('select[aria-label="Relation"]');
      return { sections: secs.length, org: where(${JSON.stringify(ORGK)}), name: where(${JSON.stringify(NAMEK)}), cc: where(${JSON.stringify(CCK)}),
        rows: $$('[data-testid="problem-row"]').map(txt), value: sel && sel.value, chosen: sel && sel.options[sel.selectedIndex].text, cleared: txt(it.querySelector('[data-testid="relation-cleared"]')) };`);
    await nextSecond();
    await typeName('Aaron Damiano');
    await acceptIn(ORGK);
    await acceptIn(NAMEK);
    const out = await save();
    const want = cliOne(x, [ca, cb], { by: 'Aaron Damiano', decisions: [E(ORGK, cb, 'Aaron Damiano', T(2)), E(NAMEK, cb, 'Aaron Damiano', T(2)), E(CCK, ca, 'Dana', T(1))], ...(rel === 'bfo:BFO_0000171' ? { relations: { [CCK]: rel } } : {}) });
    const t = out.text;
    if (rel === 'bfo:BFO_0000171') {
      out20a = t;
      check('W-PRO1-Δ20 (a) reply A; Dana accepts Cost Center, chooses bfo:BFO_0000171 (its note); reply B (one W-CHK-GENERIC row, B\'s section after A\'s, ot:Organization and Name under B, Cost Center under A with bfo:BFO_0000171); Aaron Damiano accepts the type and Name; Save SDD -> the CLI\'s one act (at masked)',
        statusA.startsWith('Validated:') && statusB.startsWith('Validated:') && noteA && noteA.startsWith('bfo:BFO_0000171 (located in) names no domain or range') &&
        shown.sections === 2 && shown.org === 1 && shown.name === 1 && shown.cc === 0 && shown.rows.length === 1 && shown.rows[0].startsWith('W-CHK-GENERIC · t1') && shown.value === rel &&
        !out.refused && t && want.text && mask(t) === mask(want.text) && mapOf(t, CCK).relation === rel && witnessOr('minimal/sdd-org-process-located.jsonld', (f) => mask(t) === mask(f)),
        JSON.stringify({ statusA, statusB, noteA, shown, refused: out.refused, text: t ? 'differs' : out.why, want: want.refusal }));
    } else {
      const strip = (s) => { const v = parsed(s); v.mappings.find((m) => m.key === CCK).relation = null; return mask(JSON.stringify(v, null, 2)); };
      check('W-PRO1-Δ20 (b) bfo:BFO_0000178 chosen on A; on the paste of B the type\'s referentClass is B\'s process: Cost Center says the relation was cleared, its chooser reads No relation; Save SDD -> the CLI\'s one act with relation null, (a)\'s SDD but for the relation',
        shown.cleared === `The relation for ${CCK} was cleared: it no longer fits.` && shown.value === '' && shown.chosen === 'No relation' &&
        !out.refused && t && want.text && mask(t) === mask(want.text) && mapOf(t, CCK).relation === null && out20a && strip(out20a) === mask(JSON.stringify(parsed(t), null, 2)),
        JSON.stringify({ shown, refused: out.refused, text: t ? 'differs' : out.why, want: want.refusal }));
    }
  }

  // W-PRO1-Δ21 (a): a merge among decisions made at several times; the thing takes the latest attribution (the merge).
  await fresh('W-PRO1-Δ21 (a)');
  {
    const x = cliInputs('minimal-organization.json', null, null);
    const c = cliCheck(x, PROP_A);
    await relayMinimal('minimal/proposal-things.txt');
    const status = await ev(`${HELPERS} return txt(document.querySelector('[data-testid="status"]'));`);
    await typeName('Aaron Damiano');
    const w = {};
    w[ORGK] = await acceptIn(ORGK);
    w[NAMEK] = await acceptIn(NAMEK);
    await nextSecond();
    await typeName('Dana');
    w[CCK] = await acceptIn(CCK);
    await nextSecond();
    const wm = await mergeIn('t2', 't1');
    const note = await ev(`${HELPERS} const n = document.querySelector('[data-testid="merge-note"]'); return { text: noteTxt(n), onT1: Boolean(n && thing('t1') && thing('t1').contains(n)) };`);
    const out = await save();
    const want = cliOne(x, [c], { by: 'Dana', decisions: [E(ORGK, c, 'Aaron Damiano', T(1)), E(NAMEK, c, 'Aaron Damiano', T(1)), E(CCK, c, 'Dana', T(2))],
      merges: [{ pair: [{ report: c.sha, id: 't2' }, { report: c.sha, id: 't1' }], by: 'Dana', at: T(3) }] });
    const t = out.text;
    check('W-PRO1-Δ21 (a) Aaron Damiano accepts ot:Organization and Name, Dana Cost Center, then merges t2 with t1 (the note on t1); Save SDD -> the CLI\'s one act (at masked); minimal/sdd-merged-new.jsonld but for acceptance; the thing ot:Organization by Dana at the Merge click',
      status.startsWith('Validated:') && note.text && note.text.startsWith('t2 and t1 will be saved as ot:Organization.') && note.onT1 &&
      !out.refused && t && want.text && mask(t) === mask(want.text) && noAcceptance(t) === noAcceptance(fs.readFileSync(W('minimal/sdd-merged-new.jsonld'), 'utf8')) &&
      mapOf(t, ORGK).acceptance.by === 'Aaron Damiano' && mapOf(t, NAMEK).acceptance.by === 'Aaron Damiano' && mapOf(t, CCK).acceptance.by === 'Dana' &&
      thingOf(t, ORGK).acceptance.by === 'Dana' && within(thingOf(t, ORGK).acceptance.at, wm),
      JSON.stringify({ status, note, refused: out.refused, text: t ? 'differs' : out.why, want: want.refusal, thing: t && thingOf(t, ORGK) }));
  }

  // W-PRO1-Δ21 (b): a merge whose things are not saved (reply B takes every item): refused, the row on the merge note.
  await fresh('W-PRO1-Δ21 (b)');
  {
    const PROP_B2 = fs.readFileSync(W('minimal/proposal-things-mappings-first.txt'), 'utf8');
    const x = cliInputs('minimal-organization.json', null, null);
    const cb = cliCheck(x, PROP_B2);
    await relayMinimal('minimal/proposal-things.txt');
    await typeName('Aaron Damiano');
    await mergeIn('t2', 't1');
    const statusB = await pasteText(PROP_B2);
    const shown = await ev(`${HELPERS} const secs = $$('[data-testid="reply"]'); const [a, b] = secs;
      return { sections: secs.length, kept: a ? txt(a.querySelector('[data-testid="kept-for-acts"]')) : null, keptB: Boolean(b && b.querySelector('[data-testid="kept-for-acts"]')),
        noteInA: Boolean(a && a.querySelector('[data-testid="merge-note"]')), noteInB: Boolean(b && b.querySelector('[data-testid="merge-note"]')),
        itemsInB: b ? $$('[data-testid="item"]', b).map((x) => x.dataset.key) : null, itemsInA: a ? $$('[data-testid="item"]', a).length : null };`);
    await acceptAll3();
    const out = await save();
    const st = await refusalState();
    const go = st.link ? await goToState() : null;
    check('W-PRO1-Δ21 (b) merge on reply A, then reply B (another reply with the same ids): every item under B; A\'s section stays with the kept-for-acts note and the merge note; Accept x3; Save SDD -> nothing downloaded; E-ACC-THING-ACT (key —) on the merge note; the notice exactly; Go to the merge focuses the note',
      statusB.startsWith('Validated:') && shown.sections === 2 && shown.kept === "This reply's items are now shown under a later reply. This section stays because an act below was made on its things; Undo merge or Clear decision removes that act." && !shown.keptB &&
      shown.noteInA && !shown.noteInB && shown.itemsInB && shown.itemsInB.length === 3 && shown.itemsInA === 0 &&
      out.refused && out.count === 0 && st.rows.some(([w, r]) => w === 'merge' && r.startsWith('E-ACC-THING-ACT · — ·')) &&
      st.notice === 'Nothing was saved. A merge, split or confirmation of these decisions names no thing of this act in a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the merge.) Go to the merge' &&
      st.link === 'Go to the merge' && go && go.testid === 'merge-note' && go.inView,
      JSON.stringify({ statusB, shown, out, st, go }));
    await ev(`${HELPERS} click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const after = await ev(`${HELPERS} return { sections: $$('[data-testid="reply"]').length, notice: Boolean(document.querySelector('[data-testid="save-refusal"]')) };`);
    const again = await save();
    const t = again.text;
    check('W-PRO1-Δ21 (b) Clear decision on the merge note -> A\'s section and the notice are gone; Save SDD -> things ot:Organization and th:at:Organization/Cost Center (B\'s), every mapping B\'s provenance, Cost Center\'s relation null, open empty',
      after.sections === 1 && !after.notice && !again.refused && t && JSON.stringify(parsed(t).things.map((y) => y.key)) === JSON.stringify([ORGK, CCT]) &&
      parsed(t).mappings.every((m) => m.provenance && JSON.stringify(m.provenance).includes(cb.sha)) && mapOf(t, CCK).relation === null && parsed(t).open.length === 0,
      JSON.stringify({ after, refused: again.refused, text: t ? JSON.stringify(parsed(t).things.map((y) => y.key)) : again.why }));
  }

  // W-PRO1-Δ22: the same reply checked again keeps its acts.
  await fresh('W-PRO1-Δ22');
  {
    await relayMinimal('minimal/proposal-things.txt');
    await typeName('Aaron Damiano');
    await mergeIn('t2', 't1');
    const status = await pasteText(PROP_A);
    const st = await ev(`${HELPERS} const n = document.querySelector('[data-testid="merge-note"]');
      return { sections: $$('[data-testid="reply"]').length, note: noteTxt(n), onT1: Boolean(n && thing('t1') && thing('t1').contains(n)), kept: Boolean(document.querySelector('[data-testid="kept-for-acts"]')) };`);
    await acceptAll3();
    const out = await save();
    check('W-PRO1-Δ22 merge, then the same reply checked again -> one reply section, the merge note still on t1, no kept-for-acts note; Accept x3; Save SDD -> minimal/sdd-merged-new.jsonld except at',
      status.startsWith('Validated:') && st.sections === 1 && st.note && st.note.startsWith('t2 and t1 are to be merged; the key they will be saved as is not yet determined.') && st.onT1 && !st.kept &&
      !out.refused && out.text && mask(out.text) === mask(fs.readFileSync(W('minimal/sdd-merged-new.jsonld'), 'utf8')),
      JSON.stringify({ status, st, refused: out.refused, text: out.text ? 'differs' : out.why }));
  }

  // W-PRO1-Δ23 (a): a refused save's reason for a thing (W-PRO8-Δ1's first Save SDD).
  await fresh('W-PRO1-Δ23 (a)');
  {
    await relayMinimal('minimal/proposal-thing-ice.txt');
    await typeName('Aaron Damiano');
    await acceptAll3();
    const out = await save();
    const st = await refusalState();
    const go = st.link ? await goToState() : null;
    const quotedKey = await ev(`${HELPERS} const l = document.querySelector('[data-testid="save-refusal-link"]'); return $$('[data-quoted]', l).map(txt);`);
    await ev(`${HELPERS} click('Confirm assessed', thing('t2'));`);
    const gone = await ev(`return !document.querySelector('[data-testid="save-refusal"]');`);
    check('W-PRO1-Δ23 (a) W-PRO8-Δ1 to its first Save SDD -> the notice exactly, the key quoted in it and in the link; Go to focuses t2\'s block in the viewport; Confirm assessed -> the notice is gone',
      out.refused && out.count === 0 &&
      st.notice === `Nothing was saved. ${CCT}: The thing ${CCT} is classed as information content; confirm that its evidence and rationale were assessed before accepting it. (E-ACC-UNCONFIRMED; its row is on the thing.) Go to ${CCT}` &&
      st.link === `Go to ${CCT}` && st.quoted[0] === CCT && JSON.stringify(quotedKey) === JSON.stringify([CCT]) && go && go.thing === 't2' && go.inView && gone,
      JSON.stringify({ out, st, go, quotedKey, gone }));
  }

  /** Export review details (`code` clicks it): waits for the page's one download and returns the material it holds. */
  async function exportOf(code) {
    await downloadsSettled();
    const start = downloads.length;
    await ev(`${HELPERS} ${code}`);
    const t0 = Date.now();
    while (downloads.length === start && Date.now() - t0 < 15000) await wait(25);
    await downloadsSettled();
    const mine = downloads.slice(start);
    saves.push(...mine.map((d) => d.guid));
    return mine.length === 1 && mine[0].state === 'completed' ? JSON.parse(fs.readFileSync(path.join(DL, mine[0].guid), 'utf8')) : { count: mine.length };
  }
  const escape = () => ev(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));`);
  const focusedButton = () => ev(`const a = document.activeElement; return a && a.tagName === 'BUTTON' ? [a.textContent.trim(), a.closest('[data-testid="thing"]')?.dataset.thing ?? null] : null;`);

  // W-PRO8-Δ14: Reject thing after a merge; the merge dialog's Cancel and Escape.
  await fresh('W-PRO8-Δ14');
  {
    await relayMinimal('minimal/proposal-things.txt');
    await typeName('Aaron Damiano');
    const STATE = `return { note: Boolean(document.querySelector('[data-testid="merge-note"]')), t2: Boolean(thing('t2')), cc: Boolean(thing('t2') && thing('t2').contains(item('at:Organization/Cost Center'))), dialog: Boolean(document.querySelector('[data-testid="dialog-merge"]')) };`;
    const s0 = await ev(`${HELPERS} ${STATE}`);
    await ev(`${HELPERS} click('Merge with…', thing('t2')); const d = document.querySelector('[data-testid="dialog-merge"]'); $$('input[type="radio"]', d)[0].click(); click('Cancel', d);`);
    const s1 = await ev(`${HELPERS} ${STATE}`);
    const f1 = await focusedButton();
    await ev(`${HELPERS} click('Merge with…', thing('t2')); const d = document.querySelector('[data-testid="dialog-merge"]'); $$('input[type="radio"]', d)[0].click();`);
    await escape();
    const s2 = await ev(`${HELPERS} ${STATE}`);
    const f2 = await focusedButton();
    await mergeIn('t2', 't1');
    const s3 = await ev(`${HELPERS} const n = document.querySelector('[data-testid="merge-note"]'); return { note: noteTxt(n), onT1: Boolean(n && thing('t1').contains(n)), clear: Boolean(n && btn('Undo merge', n)), t2: Boolean(thing('t2')) };`);
    const material = await exportOf(`click('Export review details');`);
    await ev(`${HELPERS} click('Reject thing', thing('t1'));`);
    const texts = await ev(`${HELPERS} return ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'].map((k) => txt(item(k).querySelector('[data-testid="decision"]')));`);
    const out = await save();
    const st = await refusalState();
    check('W-PRO8-Δ14 Merge with… then Cancel, then Escape -> the dialog closes, no merge note, t2 and Cost Center unchanged, focus back on Merge with…; Merge -> the note and Clear decision on t1, t2 gone; the export\'s acts hold one merge',
      JSON.stringify(s1) === JSON.stringify(s0) && JSON.stringify(s2) === JSON.stringify(s0) && s0.t2 && s0.cc && !s0.note && !s0.dialog &&
      JSON.stringify(f1) === JSON.stringify(['Merge with…', 't2']) && JSON.stringify(f2) === JSON.stringify(['Merge with…', 't2']) &&
      s3.note && s3.note.startsWith('t2 and t1 are to be merged; the key they will be saved as is not yet determined.') && s3.onT1 && s3.clear && !s3.t2 &&
      material.acts && JSON.stringify(material.acts.map((a) => a.act)) === JSON.stringify(['merge']),
      JSON.stringify({ s0, s1, s2, f1, f2, s3, acts: material.acts || material }));
    check('W-PRO8-Δ14 Reject thing on t1 -> the three items Rejected by Aaron Damiano; Save SDD -> nothing downloaded; E-ACC-THING-ACT (key —) on the merge note; the notice exactly, with Go to the merge',
      JSON.stringify(texts) === JSON.stringify(Array(3).fill('Rejected by Aaron Damiano')) && out.refused && out.count === 0 && st.rows.some(([w, r]) => w === 'merge' && r.startsWith('E-ACC-THING-ACT · — ·')) &&
      st.notice === 'Nothing was saved. A merge, split or confirmation of these decisions names no thing of this act in a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the merge.) Go to the merge',
      JSON.stringify({ texts, out, st }));
    await ev(`${HELPERS} click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const back = await ev(`${HELPERS} return { t2: Boolean(thing('t2')), cc: txt(item('at:Organization/Cost Center').querySelector('[data-testid="decision"]')), under: Boolean(thing('t2') && thing('t2').contains(item('at:Organization/Cost Center'))) };`);
    const again = await save();
    const v = again.text ? JSON.parse(again.text) : null;
    check('W-PRO8-Δ14 Clear decision on the merge note -> t2\'s block back, Cost Center under it still Rejected by Aaron Damiano; Save SDD -> mappings [], things [], open all three keys',
      back.t2 && back.under && back.cc === 'Rejected by Aaron Damiano' && v && v.mappings.length === 0 && v.things.length === 0 && JSON.stringify([...v.open].sort()) === JSON.stringify([CCK, NAMEK, ORGK].sort()),
      JSON.stringify({ back, refused: again.refused, v: v && { m: v.mappings.length, t: v.things.length, open: v.open } }));
  }

  // W-PRO8-Δ15: Reject thing after a split; the split dialog's Cancel and Escape.
  await fresh('W-PRO8-Δ15');
  {
    await setFile('input[aria-label="Open schema"]', path.join(ROOT, 'fixtures', 'jira-assets', 'synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    await pasteText(fs.readFileSync(W('full/proposal-things.txt'), 'utf8'));
    // CV-O2 (2026-12-14, Q-D3): Split… needs a name.
    const unnamedSplit = await ev(`${HELPERS} const b = btn('Split…', thing('t11')); b.click(); const d = document.getElementById(b.getAttribute('aria-describedby') || '');
      return [b.disabled, d ? d.dataset.testid : null, txt(d), Boolean(document.querySelector('[data-testid="dialog-split"]'))];`);
    check('W-PRO1-Δ28 Your name empty: Split… on t11 is disabled, described by name-required, and opens nothing', JSON.stringify(unnamedSplit) === JSON.stringify([true, 'name-required', NAME_REQUIRED, false]), JSON.stringify(unnamedSplit));
    await typeName('Aaron Damiano');
    const PD = 'at:Hardware/Purchase Date', PC = 'at:Hardware/Purchase Cost';
    const OPEN = `click('Split…', thing('t11')); const d = document.querySelector('[data-testid="dialog-split"]'); $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === ${JSON.stringify(PD)}).click();`;
    const SPLIT = `return { block: Boolean(document.querySelector('[data-testid="thing"][data-split-from="t11"]')), dialog: Boolean(document.querySelector('[data-testid="dialog-split"]')) };`;
    await ev(`${HELPERS} ${OPEN} click('Cancel', d);`);
    const c1 = await ev(`${HELPERS} ${SPLIT}`);
    const f1 = await focusedButton();
    await ev(`${HELPERS} ${OPEN}`);
    await escape();
    const c2 = await ev(`${HELPERS} ${SPLIT}`);
    const f2 = await focusedButton();
    await ev(`${HELPERS} ${OPEN} click('Split', d);`);
    await typeName('Aaron Damiano');
    const DEC = `return $$('[data-testid="item"]').filter((x) => txt(x.querySelector('[data-testid="decision"]'))).map((x) => [x.dataset.key, txt(x.querySelector('[data-testid="decision"]'))]);`;
    await ev(`${HELPERS} click('Reject thing', thing('t11'));`);
    const d1 = await ev(`${HELPERS} ${DEC}`);
    await ev(`${HELPERS} click('Reject thing', document.querySelector('[data-testid="thing"][data-split-from="t11"]'));`);
    const d2 = await ev(`${HELPERS} ${DEC}`);
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(PC)})); click('Clear decision', item(${JSON.stringify(PD)})); click('Confirm assessed', thing('t9'));`);
    const bulk = await ev(`${HELPERS} const b = $$('button').find((x) => /^Accept all \\d+ validated$/.test(x.textContent.trim())); const l = b.textContent.trim(); b.click(); click('Confirm', $$('[role="dialog"]').find((x) => btn('Confirm', x))); return l;`);
    const out = await save();
    check('W-PRO8-Δ15 Split… then Cancel, then Escape -> no split block, focus back on Split…; Split; Reject thing on t11 -> Purchase Cost rejected only; on the split block -> Purchase Date rejected; Clear each, Confirm t9, Accept all 52; Save SDD -> full/sdd-split.jsonld except at',
      !c1.block && !c1.dialog && !c2.block && !c2.dialog && JSON.stringify(f1) === JSON.stringify(['Split…', 't11']) && JSON.stringify(f2) === JSON.stringify(['Split…', 't11']) &&
      JSON.stringify(d1) === JSON.stringify([[PC, 'Rejected by Aaron Damiano']]) && JSON.stringify(d2.sort()) === JSON.stringify([[PC, 'Rejected by Aaron Damiano'], [PD, 'Rejected by Aaron Damiano']].sort()) &&
      bulk === 'Accept all 52 validated' && !out.refused && out.text && mask(out.text) === mask(fs.readFileSync(W('full/sdd-split.jsonld'), 'utf8')),
      JSON.stringify({ c1, c2, f1, f2, d1, d2, bulk, refused: out.refused, text: out.text ? 'differs' : out.why }));
  }

  // W-PRO7-Δ2 (b): Start without previous SDD with a decision held: the dialog, Cancel, Escape, Export, Start.
  await fresh('W-PRO7-Δ2 (b)');
  {
    const NSCF = (p) => path.join(ROOT, 'fixtures', 'nsc', p);
    await setFile('input[aria-label="Open previous SDD"]', W('nsc/sdd-things.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', NSCF('teams-maintainer.contract.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the contract summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    await pasteText(fs.readFileSync(W('nsc/proposal-maintainer.txt'), 'utf8'));
    await typeName('Aaron Damiano');
    const KEY = 'att:#/Maintainer';
    await acceptIn(KEY);
    await reopenPrevious('nsc/sdd-jira-users.jsonld');
    // 2026-12-18 (UAT-1; CV-O3 *Where the outcome is shown*, clarified 2026-12-18; W-PRO7-Δ2's dated note): before any
    // Save SDD the preview refuses with E-ACC-MISMATCH; its row is beside the previous-SDD line, followed by the preview
    // note; the notice beside Save SDD is not shown; each card's Save outcome links to the previous SDD.
    const pre = await ev(`${HELPERS} const prev = document.querySelector('[data-testid="previous"]'); const rows = $$('[data-save-check]');
      const after = prev ? [prev.nextElementSibling, prev.nextElementSibling && prev.nextElementSibling.nextElementSibling] : [];
      return { rows: rows.map(txt), next: after.map((x) => x ? (x.hasAttribute('data-save-check') ? 'row' : x.dataset.testid) : null),
        notice: Boolean(document.querySelector('[data-testid="save-refusal"]')),
        outs: $$('[data-testid="answer"][data-answer="outcome"]').map((a) => [txt(a.querySelector('[data-testid="outcome-text"]')), txt(a.querySelector('[data-testid="outcome-link"]')), Boolean(a.querySelector('[data-testid="outcome-message"]'))]) };`);
    check('W-PRO7-Δ2 (b) (CV-O3, clarified 2026-12-18) before any Save SDD: the preview\'s E-ACC-MISMATCH row directly after the previous-SDD line, then the preview note; no notice beside Save SDD; any card\'s Save outcome reads blocked elsewhere with Go to the previous SDD and no message (this contract\'s review shows no type card)',
      pre.rows.length === 1 && pre.rows[0].startsWith('E-ACC-MISMATCH · — · — · ') && JSON.stringify(pre.next) === JSON.stringify(['row', 'preview-note']) && !pre.notice &&
      pre.outs.every(([t, l, m]) => t === 'Save is blocked elsewhere; nothing is saved until that is decided.' && l === 'Go to the previous SDD' && !m),
      JSON.stringify(pre));
    const held = await ev(`${HELPERS} return txt(item(${JSON.stringify(KEY)}).querySelector('[data-testid="decision"]'));`);
    await ev(`${HELPERS} click('Build prompt');`);
    // Restated 2026-12-18 (UAT-1; CV-O3 *The save preview*): the page also shows the save preview's row (marked
    // data-save-check); the rows of this scene are the others.
    const r = await waitFor(`const n = document.querySelector('[data-testid="start-without-previous-note"]'); return n ? { note: txt(n), rows: $$('[data-testid="problem-row"]:not([data-save-check])').map(txt), batches: $$('[data-testid="batch"]').length } : null;`, 'the start-without note');
    const DLG = `return { dialog: txt(document.querySelector('[data-testid="dialog-start-without"]')), previous: Boolean(document.querySelector('[data-testid="previous"]')), held: txt(item(${JSON.stringify(KEY)})?.querySelector('[data-testid="decision"]')) };`;
    await ev(`${HELPERS} click('Start without previous SDD', document.querySelector('[data-testid="start-without-previous-note"]'));`);
    const o1 = await ev(`${HELPERS} ${DLG}`);
    await ev(`${HELPERS} click('Cancel', document.querySelector('[data-testid="dialog-start-without"]'));`);
    const o2 = await ev(`${HELPERS} ${DLG}`);
    await ev(`${HELPERS} click('Start without previous SDD', document.querySelector('[data-testid="start-without-previous-note"]'));`);
    await escape();
    const o3 = await ev(`${HELPERS} ${DLG}`);
    await ev(`${HELPERS} click('Start without previous SDD', document.querySelector('[data-testid="start-without-previous-note"]'));`);
    const material = await exportOf(`click('Export review details', document.querySelector('[data-testid="dialog-start-without"]'));`);
    const o4 = await ev(`${HELPERS} ${DLG}`);
    await ev(`${HELPERS} click('Start without previous SDD', document.querySelector('[data-testid="dialog-start-without"]'));`);
    const o5 = await ev(`${HELPERS} return { dialog: Boolean(document.querySelector('[data-testid="dialog-start-without"]')), previous: Boolean(document.querySelector('[data-testid="previous"]')), item: txt(item(${JSON.stringify(KEY)})?.querySelector('[data-testid="decision"]') ?? null), replies: $$('[data-testid="reply"]').length };`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor(`return $$('[data-testid="batch"]').length > 0;`, 'a batch');
    const after = await exportOf(`document.getElementById('export-review').click();`);
    const batch = after.prompts ? after.prompts.map((p) => p.text).join('\n') : null;
    const CONFIRM = "Starting without the previous SDD clears this session's replies, decisions and acts. Nothing from them has been saved. Export review details first to keep them.";
    check('W-PRO7-Δ2 (b) Accept Maintainer, then nsc/sdd-jira-users as the previous SDD (Maintainer kept); Build prompt -> E-USAGE, no batch, the note and button; Start without -> the dialog (Cancel, Escape: nothing changes); Export review details -> its acts hold the Accept, the dialog open; Start without -> the previous SDD, the decision and the replies gone; Build prompt -> previous: none',
      held === 'Accepted by Aaron Damiano' && r.rows.filter((x) => x.startsWith('E-')).length === 1 && r.rows.some((x) => x.startsWith('E-USAGE · — ·') && x.includes('the previous SDD was made from another contract (')) && r.batches === 0 &&
      r.note === 'This previous SDD was made from another source, so no prompt can name it. Start without previous SDD starts a fresh review of this source: nothing is carried from it, and every item is open. Start without previous SDD' &&
      o1.dialog && o1.dialog.startsWith(CONFIRM) && !o2.dialog && o2.previous && o2.held === held && !o3.dialog && o3.previous && o3.held === held &&
      material.acts && material.acts.some((a) => a.act === 'decide' && a.key === KEY) && o4.dialog && o4.dialog.startsWith(CONFIRM) &&
      !o5.dialog && !o5.previous && o5.item === null && o5.replies === 0 && after.prompts && after.prompts.length === 1 && /^previous: none$/m.test(batch),
      JSON.stringify({ held, r, o1, o2, o3, acts: material.acts || material, o4, o5, batch: batch && batch.slice(0, 300) }));
  }

  // The reply sections (UI-CONTRACT 2026-12-13: reply, reply-heading, references, carried) and W-PRO8-Δ12 through the page.
  await fresh('W-PRO8-Δ12');
  {
    await setFile('input[aria-label="Open previous SDD"]', W('full/sdd.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', path.join(ROOT, 'fixtures', 'jira-assets', 'synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Reconsider', item('ot:Person'));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const status = await pasteText(fs.readFileSync(W('full/proposal-person-a.txt'), 'utf8'));
    const REFS = ['at:Hardware/Owner', 'at:Person/Department', 'at:Person/Manager'];
    const sec = await ev(`${HELPERS} const secs = $$('[data-testid="reply"]'); const r = secs[0]; const h = r && r.querySelector('[data-testid="reply-heading"]');
      const refs = r && r.querySelector('[data-testid="references"]'); const car = document.querySelector('[data-testid="carried"]');
      const kids = r ? [...r.children].map((x) => x.dataset.testid).filter((x) => ['things', 'about-record', 'not-said', 'references'].includes(x)) : null;
      const n = {}; for (const it of $$('[data-testid="item"]')) n[it.dataset.key] = (n[it.dataset.key] || 0) + 1;
      return { count: secs.length, report: r && r.dataset.report, heading: txt(h), quoted: h ? $$('[data-quoted]', h).map(txt) : null, kids,
        refsHeading: refs ? txt(refs.querySelector('h1, h2, h3, h4, h5')) : null, refItems: refs ? $$('[data-testid="item"]', refs).map((x) => x.dataset.key).sort() : null,
        carriedHeading: car ? txt(car.querySelector('h1, h2, h3, h4, h5')) : null, carriedAfter: Boolean(car && secs.every((x) => x.compareDocumentPosition(car) & Node.DOCUMENT_POSITION_FOLLOWING)),
        carriedItems: car ? $$('[data-testid="item"]', car).map((x) => x.dataset.key) : null, onePerKey: Object.values(n).every((c) => c === 1) };`);
    const slotOrder = JSON.parse(fs.readFileSync(W('full/skeleton.jsonld'), 'utf8')).slots.map((x) => x.key);
    // Restated 2026-12-18 (UAT-1; RV-O1, UI-CONTRACT *References*): the heading reads `References` (until then `References and containments`).
    check('UI-CONTRACT reply sections: one reply with data-report its sha256; heading Reply {h} · batch 1/1 · round 1 (the batch and round of its report), {h} quoted; things before references; references (heading References, restated 2026-12-18) holds the three references; carried after every reply, in skeleton order; one item per key',
      status.startsWith('Validated:') && sec.count === 1 && /^[0-9a-f]{64}$/.test(sec.report || '') && sec.heading === `Reply ${sec.report.slice(0, 8)} · batch 1/1 · round 1` && JSON.stringify(sec.quoted) === JSON.stringify([sec.report.slice(0, 8)]) &&
      sec.kids && sec.kids[0] === 'things' && sec.kids.at(-1) === 'references' && sec.refsHeading === 'References' && JSON.stringify(sec.refItems) === JSON.stringify(REFS) &&
      // Restated 2026-12-18 (UAT-1; CV-O2 *Where a card sits*, D1): a containment is in its type's card, after the type's
      // item; the other carried items are in skeleton order.
      sec.carriedHeading === 'Carried from the previous SDD' && sec.carriedAfter && sec.carriedItems.length > 0 &&
      JSON.stringify(sec.carriedItems.filter((k) => !k.startsWith('ct:'))) === JSON.stringify(sec.carriedItems.filter((k) => !k.startsWith('ct:')).sort((a, b) => slotOrder.indexOf(a) - slotOrder.indexOf(b))) &&
      sec.carriedItems.every((k, i) => !k.startsWith('ct:') || sec.carriedItems[i - 1] === k.slice(3)) && sec.onePerKey,
      JSON.stringify(sec));
    await typeName('Dana');
    await acceptIn('at:Person/Manager');
    await typeName('Aaron Damiano');
    await ev(`${HELPERS} click('Reject thing', thing('t1'));`);
    const ATTRS = ['at:Person/Active', 'at:Person/Email', 'at:Person/Employee Number', 'at:Person/Full Name', 'at:Person/Start Date'];
    const RECON = 'Reconsidering. The acceptance by Aaron Damiano from the previous SDD is what will be saved unless you decide again.';
    const st = await ev(`${HELPERS} const d = (k) => txt(item(k).querySelector('[data-testid="decision"]'));
      return { person: d('ot:Person'), attrs: ${JSON.stringify(ATTRS)}.map(d), refs: ['at:Person/Department', 'at:Hardware/Owner'].map(d), manager: d('at:Person/Manager'),
        stale: txt(document.querySelector('[data-testid="prompts-stale"]')), rejectedRefs: ${JSON.stringify(REFS)}.filter((k) => /^Rejected by/.test(d(k) || '')) };`);
    const out = await save();
    const rs = await refusalState();
    check('W-PRO8-Δ12 Dana accepts Manager; Aaron Damiano Reject thing on t1 -> ot:Person rejected; the five attributes and the other references Reconsidering; Manager Carried; the prompts stale; no reference rejected; Save SDD -> nothing downloaded; E-ACC-ABOUT on at:Person/Active with the hint; the notice exactly',
      st.person === 'Rejected by Aaron Damiano' && st.attrs.every((x) => x === RECON) && st.refs.every((x) => x === RECON) &&
      st.manager === 'Carried. The acceptance by Aaron Damiano from the previous SDD is what will be saved.' && st.stale === 'The prompts no longer cover every open item. Build them again.' && st.rejectedRefs.length === 0 &&
      out.refused && out.count === 0 && rs.rows.some(([k, r]) => k === 'at:Person/Active' && r.startsWith('E-ACC-ABOUT · at:Person/Active ·')) &&
      rs.notice === 'Nothing was saved. at:Person/Active: at:Person/Active is about ot:Person, which is not a thing of the SDD this act would write. Decide it again. (E-ACC-ABOUT; its row is on the item.) Go to at:Person/Active',
      JSON.stringify({ st, out, rs }));
  }

  // ---------- The judge's M6 findings on 16090c6 (V-O1, CV-O2): the builder's own scenes ----------
  // J-M6-1, J-M6-2: each null-equivalents edit is its own act, with the name in Your name and the time of the edit.
  await fresh('J-M6-1 / J-M6-2');
  {
    await relayMinimal('minimal/proposal-pasted.txt');
    await typeName('Aaron Damiano');
    await acceptAll3();
    /**
     * As a person enters it (W-PRO1-Δ24, Δ25): focus the item's Null-equivalents field, select what it holds, type the
     * entry key by key (one input event each), then leave the field with Tab. Returns the page clock's window from the
     * first keystroke to leaving the field.
     */
    const enter = async (k, v) => {
      const w0 = await ev(`${HELPERS} const el = item(${JSON.stringify(k)}).querySelector('input[aria-label="Null-equivalents"]'); el.focus(); el.select(); return new Date().toISOString().slice(0, 19) + 'Z';`);
      for (const ch of v) await cdp('Input.insertText', { text: ch });
      const typed = await ev(`return document.activeElement && document.activeElement.getAttribute('aria-label') === 'Null-equivalents' ? document.activeElement.value : null;`);
      for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
      const left = await ev(`return document.activeElement ? document.activeElement.getAttribute('aria-label') !== 'Null-equivalents' : true;`);
      return { w: [w0, await ev('return new Date().toISOString();')], typed, left };
    };
    await nextSecond();
    const e1 = await enter(CCK, ' N/A , -, ');
    await nextSecond();
    const e2 = await enter(CCK, 'TBD, N/A');
    await typeName('Dana');
    const e3 = await enter(NAMEK, 'none');
    const material = await exportOf(`click('Export review details');`);
    const acts = (material.acts || []).filter((a) => a.act === 'setNullEquivalents');
    const accepts = (material.acts || []).filter((a) => a.act === 'decide');
    const out = await save();
    const v = out.text ? JSON.parse(out.text) : null;
    check('J-M6-1 / J-M6-2 (W-PRO1-Δ24, Δ25) two entries typed into the Null-equivalents field of Cost Center, each left with Tab, then one into that of Name after Your name changed to Dana -> Export review details holds exactly three null-equivalents acts (one per entry, not per keystroke), in order, each with its key, entry, the name in Your name and a time within the window of its entry; the Accepts keep Aaron Damiano; Save SDD -> Cost Center ["N/A", "TBD"], Name ["none"]',
      [e1, e2, e3].every((e) => e.left) && e1.typed === ' N/A , -, ' && e2.typed === 'TBD, N/A' &&
      acts.length === 3 && JSON.stringify(acts.map((a) => [a.key, a.text, a.by])) === JSON.stringify([[CCK, ' N/A , -, ', 'Aaron Damiano'], [CCK, 'TBD, N/A', 'Aaron Damiano'], [NAMEK, 'none', 'Dana']]) &&
      within(acts[0].at, e1.w) && within(acts[1].at, e2.w) && within(acts[2].at, e3.w) && acts[0].at < acts[1].at && accepts.every((a) => a.by === 'Aaron Damiano' && a.at < acts[0].at) &&
      !out.refused && v && JSON.stringify(v.mappings.find((m) => m.key === CCK).nullEquivalents) === JSON.stringify(['N/A', 'TBD']) && JSON.stringify(v.mappings.find((m) => m.key === NAMEK).nullEquivalents) === JSON.stringify(['none']),
      JSON.stringify({ acts: material.acts || material, e1, e2, e3, refused: out.refused }));
  }

  // J-M6-4: checking an earlier reply again changes no section and no reply an Accept takes (CV-O2).
  await fresh('J-M6-4');
  {
    await relayMinimal('minimal/proposal-things.txt');
    await typeName('Dana');
    await acceptIn(CCK);
    await pasteText(PROP_B);
    const SECTIONS = `return $$('[data-testid="reply"]').map((r) => [r.dataset.report, Boolean(r.querySelector('[data-testid="kept-for-acts"]')), $$('[data-testid="item"]', r).map((i) => i.dataset.key)]);`;
    const before = await ev(`${HELPERS} ${SECTIONS}`);
    const status = await pasteText(PROP_A);
    const after = await ev(`${HELPERS} ${SECTIONS}`);
    await typeName('Aaron Damiano');
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(ORGK)})); click('Accept', item(${JSON.stringify(NAMEK)}));`);
    const material = await exportOf(`click('Export review details');`);
    const decides = (material.acts || []).filter((a) => a.act === 'decide');
    const reportB = before.length === 2 ? before[1][0] : null;
    check('J-M6-4 reply A (Dana accepts Cost Center), reply B, then A checked again -> the same two sections with the same items (Organization and Name stay under B); no act for the check; Accept Organization and Name take B',
      status.startsWith('Validated:') && before.length === 2 && JSON.stringify(after) === JSON.stringify(before) &&
      JSON.stringify(before.map((x) => x[2].sort())) === JSON.stringify([[CCK], [NAMEK, ORGK].sort()]) &&
      JSON.stringify(decides.map((a) => [a.key, a.report === reportB])) === JSON.stringify([[CCK, false], [ORGK, true], [NAMEK, true]]),
      JSON.stringify({ status, before, after, decides }));
  }

  // W-PRO1-Δ26 as the spec states it (2026-12-13): reply B is proposal-things-mappings-first; Name accepted on B before
  // A is checked again; the SDD compared with a session without the second check.
  const delta26 = async (again) => {
    await relayMinimal('minimal/proposal-things.txt');
    await typeName('Aaron Damiano');
    await acceptIn(CCK);
    await pasteText(fs.readFileSync(W('minimal/proposal-things-mappings-first.txt'), 'utf8'));
    await acceptIn(NAMEK);
    const STATE = `return { sections: $$('[data-testid="reply"]').map((r) => [r.dataset.report, $$('[data-testid="item"]', r).map((i) => [i.dataset.key, txt(i.querySelector('[data-testid="decision"]'))])]),
      kept: $$('[data-testid="kept-for-acts"]').length };`;
    const before = await ev(`${HELPERS} ${STATE}`);
    const status = again ? await pasteText(PROP_A) : null;
    const after = await ev(`${HELPERS} ${STATE}`);
    const m1 = await exportOf(`click('Export review details');`);
    await acceptIn(ORGK);
    const m2 = await exportOf(`click('Export review details');`);
    const out = await save();
    return { before, after, status, m1, m2, out };
  };
  await fresh('W-PRO1-Δ26');
  {
    const x = await delta26(true);
    await fresh('W-PRO1-Δ26 control');
    const y = await delta26(false);
    const [A, B] = x.before.sections.map((s) => s[0]);
    const v = x.out.text ? JSON.parse(x.out.text) : null;
    const provOf = (k) => v && JSON.stringify(v.mappings.find((m) => m.key === k).provenance);
    const d1 = (x.m1.acts || []).map((a) => [a.act, a.key, a.report]);
    const d2 = (x.m2.acts || []).map((a) => [a.act, a.key, a.report]);
    check('W-PRO1-Δ26 A, Accept Cost Center, B (mappings first), Accept Name, A checked again -> two sections A then B, unchanged (Cost Center in A, Name and ot:Organization in B), no kept-for-acts; the acts the two Accepts only; Accept ot:Organization takes B; Save SDD -> Organization and Name with B\'s provenance, Cost Center with A\'s, open empty; equal to the session without the second check except at',
      x.status && x.status.startsWith('Validated:') && x.before.sections.length === 2 && JSON.stringify(x.after) === JSON.stringify(x.before) && x.after.kept === 0 &&
      JSON.stringify(x.before.sections.map((s) => s[1].map((i) => i[0]).sort())) === JSON.stringify([[CCK], [NAMEK, ORGK]]) &&
      JSON.stringify(d1) === JSON.stringify([['decide', CCK, A], ['decide', NAMEK, B]]) && JSON.stringify(d2.slice(2)) === JSON.stringify([['decide', ORGK, B]]) &&
      v && provOf(ORGK).includes(B) && provOf(NAMEK).includes(B) && provOf(CCK).includes(A) && v.open.length === 0 &&
      y.out.text && mask(x.out.text) === mask(y.out.text),
      JSON.stringify({ before: x.before, after: x.after, d1, d2, refused: x.out.refused }));
  }

  // ---------- The registrar's rulings of 2026-12-14 (SDD-operator W-PRO1-Δ28, Δ30, Δ31, W-PRO8-Δ16, Δ17) ----------
  const NAMED_BUTTONS = `$$('button').filter((b) => ['Accept', 'Reject', 'Confirm assessed', 'Merge with…', 'Split…', 'Reject thing'].includes(b.textContent.trim()) || /^Accept all \\d+ validated$/.test(b.textContent.trim()))`;
  const NAME_STATE = `const req = $$('[data-testid="name-required"]');
    const buttons = ${NAMED_BUTTONS}.map((b) => [b.textContent.trim(), b.disabled, (b.getAttribute('aria-describedby') || '').split(' ').some((id) => id && document.getElementById(id)?.dataset.testid === 'name-required')]);
    return { texts: req.map(txt), top: req.some((r) => r.closest('#bulk')), underHeadings: $$('[data-testid="reply"]').map((r) => { const h = r.querySelector('[data-testid="reply-heading"]'); return Boolean(h && h.nextElementSibling && h.nextElementSibling.dataset.testid === 'name-required'); }),
      buttons, decisions: $$('[data-testid="item"]').map((x) => [x.dataset.key, txt(x.querySelector('[data-testid="decision"]'))]), notes: $$('[data-testid="merge-note"]').length };`;
  // W-PRO1-Δ28 (Q-D3): the decide controls are disabled, with the text, while Your name is empty.
  // Restated 2026-12-19 (UAT-3, CV-O2; UI-CONTRACT "The mapping review"): aria-describedby is a list naming the
  // control's effect and, while disabled, name-required; the check reads the list, not one id.
  await fresh('W-PRO1-Δ28');
  {
    await relayMinimal('minimal/proposal-things.txt');
    const n0 = await ev(`${HELPERS} ${NAME_STATE}`);
    // Clicking a disabled control does nothing.
    await ev(`${HELPERS} for (const b of ${NAMED_BUTTONS}) b.click();`);
    const n1 = await ev(`${HELPERS} ${NAME_STATE}`);
    await typeName('Aaron Damiano');
    const n2 = await ev(`${HELPERS} ${NAME_STATE}`);
    await acceptIn(CCK);
    await typeName('');
    const n3 = await ev(`${HELPERS} ${NAME_STATE}`);
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(CCK)}));`);
    const cleared = await ev(`${HELPERS} return txt(item(${JSON.stringify(CCK)}).querySelector('[data-testid="undecided"]'));`);
    const material = await exportOf(`click('Export review details');`);
    const acts = (material.acts || []).map((a) => [a.act, a.key ?? null, a.by]);
    check('W-PRO1-Δ28 Your name empty: name-required exactly, at the top of 4. Decide and directly under the reply heading; every Accept, Reject, Accept all, Merge with… and Reject thing disabled (Split…: W-PRO8-Δ15), described by it; clicks do nothing; a name enables them; cleared again, they are disabled and Cost Center keeps Accepted by Aaron Damiano; Clear decision unnamed',
      n0.texts.length === 2 && n0.texts.every((t) => t === NAME_REQUIRED) && n0.top && JSON.stringify(n0.underHeadings) === JSON.stringify([true]) &&
      n0.buttons.length >= 9 && n0.buttons.every(([, d, desc]) => d && desc) && n0.buttons.some(([b]) => /^Accept all/.test(b)) && n0.buttons.some(([b]) => b === 'Merge with…') &&
      JSON.stringify(n1.decisions) === JSON.stringify(n0.decisions) && n1.notes === 0 &&
      n2.texts.length === 0 && n2.buttons.every(([, d, desc]) => !d && !desc) &&
      n3.texts.length === 2 && n3.buttons.every(([, d]) => d) && n3.decisions.find(([k]) => k === CCK)[1] === 'Accepted by Aaron Damiano' &&
      cleared === 'undecided' && JSON.stringify(acts) === JSON.stringify([['decide', CCK, 'Aaron Damiano'], ['clearDecision', CCK, '']]),
      JSON.stringify({ n0, n1, n2, n3, cleared, acts }));
  }

  // W-PRO1-Δ30 (a) and (b): one act per committed entry; a save commits an entry typed and not yet committed.
  await fresh('W-PRO1-Δ30');
  {
    await relayMinimal('minimal/proposal-pasted.txt');
    await typeName('Aaron Damiano');
    await acceptAll3();
    const field = `item(${JSON.stringify(CCK)}).querySelector('input[aria-label="Null-equivalents"]')`;
    const typeIn = async (v) => {
      const w0 = await ev(`${HELPERS} const el = ${field}; el.focus(); el.select(); return new Date().toISOString().slice(0, 19) + 'Z';`);
      for (const ch of v) await cdp('Input.insertText', { text: ch });
      return w0;
    };
    const tab = async () => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 }); };
    await nextSecond();
    const w0 = await typeIn(' N/A , -, ');
    await tab();
    const wa = [w0, await ev('return new Date().toISOString();')];
    // Focus the field and leave it again without typing: no act.
    await ev(`${HELPERS} ${field}.focus();`);
    await tab();
    const ma = await exportOf(`click('Export review details');`);
    await nextSecond();
    const w1 = await typeIn('TBD, N/A');
    const held = await ev(`return document.activeElement && document.activeElement.getAttribute('aria-label') === 'Null-equivalents' ? document.activeElement.value : null;`);
    const out = await save(); // Save SDD's click() does not move the focus: the save itself commits the entry
    const wb = [w1, await ev('return new Date().toISOString();')];
    const mb = await exportOf(`click('Export review details');`);
    const ne = (m) => (m.acts || []).filter((a) => a.act === 'setNullEquivalents');
    const v = out.text ? JSON.parse(out.text) : null;
    const base = JSON.parse(fs.readFileSync(W('minimal/sdd.jsonld'), 'utf8'));
    const strip = (x) => JSON.stringify(x, (k, y) => (k === 'at' ? undefined : k === 'nullEquivalents' ? [] : y));
    check('W-PRO1-Δ30 (a) typed key by key and left with Tab -> exactly one null-equivalents act, with the entry, Aaron Damiano and a time in the window; focus and leave again -> none; (b) typed, then Save SDD -> the save commits it first: Cost Center ["N/A", "TBD"], the rest minimal/sdd.jsonld; exactly two acts, the second TBD, N/A in the window to the save',
      JSON.stringify(ne(ma).map((a) => [a.key, a.text, a.by])) === JSON.stringify([[CCK, ' N/A , -, ', 'Aaron Damiano']]) && within(ne(ma)[0].at, wa) &&
      held === 'TBD, N/A' && !out.refused && v && JSON.stringify(v.mappings.find((m) => m.key === CCK).nullEquivalents) === JSON.stringify(['N/A', 'TBD']) && strip(v) === strip(base) &&
      JSON.stringify(ne(mb).map((a) => [a.key, a.text, a.by])) === JSON.stringify([[CCK, ' N/A , -, ', 'Aaron Damiano'], [CCK, 'TBD, N/A', 'Aaron Damiano']]) && within(ne(mb)[1].at, wb),
      JSON.stringify({ a: ne(ma), b: ne(mb), held, refused: out.refused }));
  }

  // W-PRO1-Δ31 (Q-D1 C): Reject the type alone -> E-ACC-ABOUT on Name with the hint; Reject thing recovers.
  await fresh('W-PRO1-Δ31');
  {
    await relayMinimal('minimal/proposal-things.txt');
    await typeName('Aaron Damiano');
    await ev(`${HELPERS} click('Reject', item(${JSON.stringify(ORGK)})); click('Accept', item(${JSON.stringify(NAMEK)})); click('Accept', item(${JSON.stringify(CCK)}));`);
    const out = await save();
    const rs = await refusalState();
    // Restated 2026-12-18 (UAT-1; CV-O3 *The outcome on an item*, RV-O4): the row is inside Name's details and the hint in
    // its outcome, outside the details (until then the hint directly followed the row).
    const hint = await ev(`${HELPERS} const it = item(${JSON.stringify(NAMEK)}); const r = $$('[data-testid="problem-row"]', it)[0]; const o = it.querySelector('[data-testid="item-outcome"]'); const h = o && o.querySelector('[data-testid="refusal-hint"]');
      return [Boolean(r && r.closest('[data-testid="item-details"]') && r.hasAttribute('data-save-check')), Boolean(h && !h.closest('[data-testid="item-details"]')), h ? txt(h) : null];`);
    await ev(`${HELPERS} click('Reject thing', thing('t1'));`);
    const nameText = await ev(`${HELPERS} return txt(item(${JSON.stringify(NAMEK)}).querySelector('[data-testid="decision"]'));`);
    const out2 = await save();
    const v = out2.text ? JSON.parse(out2.text) : null;
    check('W-PRO1-Δ31 (restated 2026-12-18) Reject ot:Organization, Accept Name and Cost Center; Save SDD -> nothing downloaded; E-ACC-ABOUT on Name inside its details, the hint in its outcome; the notice names Name and E-ACC-ABOUT with Go to; Reject thing on t1 -> Name Rejected; Save SDD -> Cost Center\'s thing and mapping only',
      out.refused && out.count === 0 && rs.rows.some(([k, r]) => k === NAMEK && r.startsWith(`E-ACC-ABOUT · ${NAMEK} ·`)) &&
      JSON.stringify(hint) === JSON.stringify([true, true, 'A rejected type takes the thing it is about with it. Decide the attributes about that thing as well: Reject thing does so in one act.']) &&
      rs.notice && rs.notice.includes(NAMEK) && rs.notice.includes('(E-ACC-ABOUT;') && rs.link === `Go to ${NAMEK}` &&
      nameText === 'Rejected by Aaron Damiano' && v && JSON.stringify(v.things.map((t) => t.key)) === JSON.stringify([CCT]) &&
      JSON.stringify(v.mappings.map((m) => [m.key, m.relation])) === JSON.stringify([[CCK, null]]) && JSON.stringify(v.open) === JSON.stringify([NAMEK, ORGK]),
      JSON.stringify({ out, rs, hint, nameText, v }));
  }

  // W-PRO8-Δ16 (J-M6-6): a later reply names a known thing merged into an earlier reply's thing.
  await fresh('W-PRO8-Δ16');
  {
    await rerunInPage('minimal/sdd-thing-ice.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const sA = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-a.txt'), 'utf8'));
    const a0 = await ev(`${HELPERS} return $$('[data-testid="thing"]').map((b) => [b.dataset.thing, b.hasAttribute('data-known'), txt(b.querySelector('[data-testid="thing-ice-note"]'))]);`);
    await typeName('Aaron Damiano');
    await ev(`${HELPERS} click('Confirm assessed', thing(${JSON.stringify(CCT)}));`);
    await nextSecond();
    await mergeIn('t1', CCT);
    await nextSecond();
    await acceptIn(ORGK);
    await nextSecond();
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-b.txt'), 'utf8'));
    const st = await ev(`${HELPERS} const secs = $$('[data-testid="reply"]');
      const blocks = (s) => $$('[data-testid="thing"]', s).map((b) => ({ thing: b.dataset.thing, report: b.dataset.report === s.dataset.report, known: b.hasAttribute('data-known'), into: b.dataset.mergedInto ?? null,
        items: $$('[data-testid="item"]', b).map((i) => i.dataset.key), note: txt(b.querySelector('[data-testid="merged-into-note"]')), link: Boolean(b.querySelector('[data-testid="go-to-merge"]')),
        mergeNotes: $$('[data-testid="merge-note"]', b).length, conf: Boolean(b.querySelector('[data-testid="confirmation"]')),
        buttons: ownButtons(b) }));
      return { reports: secs.map((s) => s.dataset.report), a: blocks(secs[0]), b: secs[1] ? blocks(secs[1]) : null, notes: $$('[data-testid="merge-note"]').length };`);
    const go = await ev(`${HELPERS} window.scrollTo(0, document.body.scrollHeight); $$('[data-testid="reply"]')[1].querySelector('[data-testid="go-to-merge"]').click(); const a = document.activeElement; const r = a.getBoundingClientRect();
      return { testid: a.dataset.testid || null, inA: a.closest('[data-testid="reply"]') === $$('[data-testid="reply"]')[0], inView: r.bottom > 0 && r.top < innerHeight };`);
    await nextSecond();
    await acceptIn(CCK);
    const ccPlace = await ev(`${HELPERS} return [item(${JSON.stringify(CCK)}).closest('[data-testid="reply"]') === $$('[data-testid="reply"]')[1], txt(item(${JSON.stringify(CCK)}).querySelector('[data-testid="decision"]'))];`);
    const material = await exportOf(`click('Export review details');`);
    const acts = (material.acts || []).map((a) => a.act);
    const out = await save();
    const hA = st.reports[0] ? st.reports[0].slice(0, 8) : '';
    const bKnown = st.b && st.b[1];
    check('W-PRO8-Δ16 A: t1 and the known block; Confirm, Merge, Accept; B: exactly two blocks, B\'s t1 (no item) and the known block by its key with the merged-into note, data-merged-into t1 and Go to the merge, Cost Center, no act, note or confirmation; one merge note on the page, in A with the confirmation; Go to the merge focuses it; Accept Cost Center stays in B; Save SDD -> minimal/sdd-org-merged-known.jsonld except at',
      sA.startsWith('Validated:') && sB.startsWith('Validated:') && JSON.stringify(a0) === JSON.stringify([['t1', false, null], [CCT, true, 'Information content: assess its evidence and rationale, then confirm.']]) &&
      st.a.length === 1 && st.a[0].thing === 't1' && st.a[0].mergeNotes === 1 && st.a[0].conf && JSON.stringify(st.a[0].items) === JSON.stringify([ORGK]) && st.notes === 1 &&
      st.b && st.b.length === 2 && st.b[0].thing === 't1' && st.b[0].report && st.b[0].items.length === 0 && st.b[0].mergeNotes === 0 && !st.b[0].conf &&
      bKnown.thing === CCT && bKnown.known && bKnown.into === 't1' && JSON.stringify(bKnown.items) === JSON.stringify([CCK]) && bKnown.link && bKnown.mergeNotes === 0 && !bKnown.conf && bKnown.buttons.length === 0 &&
      bKnown.note === `${CCT} is merged into t1 of Reply ${hA} and will be saved with it. Go to the merge` &&
      go.testid === 'merge-note' && go.inA && go.inView && ccPlace[0] && ccPlace[1] === 'Accepted by Aaron Damiano' &&
      JSON.stringify(acts) === JSON.stringify(['reconsider', 'confirm', 'merge', 'decide', 'decide']) &&
      !out.refused && out.text && mask(out.text) === mask(fs.readFileSync(W('minimal/sdd-org-merged-known.jsonld'), 'utf8')),
      JSON.stringify({ a0, st, go, ccPlace, acts, refused: out.refused, text: out.text ? 'differs' : out.why }));
  }

  // W-PRO8-Δ17 (J-M6-6): a reply's new thing merged into a known thing, and that known thing in a later reply.
  await fresh('W-PRO8-Δ17');
  {
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    await pasteText(fs.readFileSync(W('minimal/proposal-org-cc-new.txt'), 'utf8'));
    await typeName('Aaron Damiano');
    await mergeIn('t1', CCT);
    const n0 = await ev(`${HELPERS} return { t1: Boolean(thing('t1')), note: noteTxt(document.querySelector('[data-testid="merge-note"]')) };`);
    await nextSecond();
    await pasteText(fs.readFileSync(W('minimal/proposal-org-cc-known.txt'), 'utf8'));
    const st = await ev(`${HELPERS} const secs = $$('[data-testid="reply"]'); const k = secs[1] && $$('[data-testid="thing"]', secs[1]).find((b) => b.dataset.thing === ${JSON.stringify(CCT)});
      const n = $$('[data-testid="thing"]', secs[0]).find((b) => b.dataset.thing === ${JSON.stringify(CCT)});
      return { kept: Boolean(secs[0].querySelector('[data-testid="kept-for-acts"]')), nNote: Boolean(n && n.querySelector('[data-testid="merge-note"]')), from: txt(k && k.querySelector('[data-testid="merged-from-note"]')),
        kItems: k ? $$('[data-testid="item"]', k).map((i) => i.dataset.key) : null, kNotes: k ? $$('[data-testid="merge-note"]', k).length : null, kConf: Boolean(k && k.querySelector('[data-testid="confirmation"]')),
        kButtons: k ? ownButtons(k).map((x) => x.textContent.trim()) : null, /* restated 2026-12-19 (UAT-3): the planned structure's field buttons are not the block's acts */ hN: secs[0].dataset.report.slice(0, 8) };`);
    const go = await ev(`${HELPERS} $$('[data-testid="reply"]')[1].querySelector('[data-testid="go-to-merge"]').click(); const a = document.activeElement; return [a.dataset.testid || null, a.closest('[data-testid="reply"]') === $$('[data-testid="reply"]')[0]];`);
    await ev(`${HELPERS} click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const after = await ev(`${HELPERS} return { sections: $$('[data-testid="reply"]').length, from: $$('[data-testid="merged-from-note"]').length, links: $$('[data-testid="go-to-merge"]').length };`);
    check('W-PRO8-Δ17 the merge on N: the known block with the note, t1 gone; K pasted: N kept with the authoritative note; K\'s known block holds Cost Center and says t1 of Reply {hN} is merged into it, with Go to the merge, no note, confirmation or act; Go to the merge focuses N\'s note; Clear decision -> N gone, K\'s text and link gone',
      !n0.t1 && n0.note && n0.note.startsWith(`t1 and ${CCT} are to be merged; the key they will be saved as is not yet determined.`) && st.kept && st.nNote &&
      st.from === `t1 of Reply ${st.hN} is merged into ${CCT}; the merge is on its block in Reply ${st.hN}. Go to the merge` &&
      JSON.stringify(st.kItems) === JSON.stringify([CCK]) && st.kNotes === 0 && !st.kConf && st.kButtons.length === 0 &&
      JSON.stringify(go) === JSON.stringify(['merge-note', true]) && after.sections === 1 && after.from === 0 && after.links === 0,
      JSON.stringify({ n0, st, go, after }));
  }

  // ---------- J-M7-1 (the judge's V-O1 session 175): a valid workflow refused at save ----------
  // The judge's inputs (review/proposals/prop-008/m7/j-m7-1/) and steps 1 to 16, through the page's controls. Reply A's
  // t1 is the referent its reply gives ot:Contract 0, which is never accepted; so the act's survivor of t1 and t2 is
  // t2 (SDD R-S39 rule (4)), and on pages 96c1b02e and 9d48efce Save SDD gave CV-O3's not-recorded text on Email.
  await fresh('J-M7-1');
  {
    const J = path.join(ROOT, 'review', 'proposals', 'prop-008', 'm7', 'j-m7-1');
    const P = (n) => fs.readFileSync(path.join(J, `paste-${n}.txt`), 'utf8');
    const NM = 'Ж. Тестер 😀';
    const K = (a) => `at:Contract 0/${a}`;
    const GR = 'th:at:Contract 0/Größe';
    await setFile('input[aria-label="Open schema"]', path.join(J, 'schema.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const sections = () => ev(`${HELPERS} return $$('[data-testid="reply"]').map((g) => [g.dataset.report.slice(0, 8), $$('[data-testid="item"]', g).map((x) => x.dataset.key).sort()]);`);
    const st = [];
    st.push(await pasteText(P(1)));
    st.push(await pasteText(P(2)));
    st.push(await pasteText(P(3)));
    const RA = await ev(`${HELPERS} const g = $$('[data-testid="reply"]'); return g.length === 1 ? g[0].dataset.report : null;`);
    await typeName(NM);
    const blockIn = (id) => `document.querySelector('[data-testid="thing"][data-thing="${id}"][data-report="${RA}"]')`;
    await ev(`${HELPERS} click('Merge with…', ${blockIn('t1')}); const d = document.querySelector('[data-testid="dialog-merge"]');
      choice(d, 't2').click(); click('Merge', d);`);
    await ev(`${HELPERS} const el = item(${JSON.stringify(K('Cost~0Center'))}).querySelector('input[aria-label="Null-equivalents"]'); el.focus(); el.select();`);
    for (const ch of 'unknown , ? ,  —') await cdp('Input.insertText', { text: ch });
    for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    const before4 = await sections();
    st.push(await pasteText(P(4)));
    const after4 = await sections();
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(K('Serial Number'))}));`);
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(K('Email'))}));`);
    await typeName('');
    const gate = await ev(`${HELPERS} const b = btn('Reject', item(${JSON.stringify(K('Start'))})); const d = b.disabled; b.click(); return [d, txt(item(${JSON.stringify(K('Start'))}).querySelector('[data-testid="decision"]'))];`);
    await typeName(NM);
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(K('IP Address'))}));`);
    st.push(await pasteText(P(5)));
    st.push(await pasteText(P(6)));
    const view = await ev(`${HELPERS} const note = $$('[data-testid="merge-note"]');
      return { sections: $$('[data-testid="reply"]').map((g) => [g.dataset.report.slice(0, 8), $$('[data-testid="item"]', g).map((x) => x.dataset.key).sort()]),
        notes: note.map((n) => [n.closest('[data-testid="reply"]').dataset.report.slice(0, 8), n.closest('[data-testid="thing"]').dataset.thing, $$('[data-quoted]', n.querySelector('[data-testid="merge-note-text"]')).map(txt)]), // restated 2026-12-19 (UAT-3, CV-O2): the note's own text, not the status or details
        decisions: [${JSON.stringify(K('Serial Number'))}, ${JSON.stringify(K('Email'))}, ${JSON.stringify(K('IP Address'))}].map((k) => txt(item(k).querySelector('[data-testid="decision"]'))) };`);
    const material = await exportOf(`click('Export review details');`);
    const out = await save();
    const refusal = out.refused ? await ev(`${HELPERS} return txt(document.querySelector('[data-testid="save-refusal"]'));`) : null;
    const v = out.text ? JSON.parse(out.text) : null;
    const hA = (RA || '').slice(0, 8);
    const acts = (material.acts || []).map((a) => [a.act, a.key ?? null, a.report ? a.report.slice(0, 8) : null, a.things ? a.things.map((t) => `${t.report.slice(0, 8)}:${t.id}`) : null, a.by]);
    check('J-M7-1 (V-O1 session 175) the judge\'s steps through the page: paste-1 and paste-2 rejected, paste-3 (A) validated; Merge with… on A\'s t1, t2; a null-equivalents entry left with Tab; paste-4 the same reply (nothing changes); Accept Serial Number and Email; Reject disabled with Your name empty (Start stays undecided); Accept IP Address; paste-5 the same reply, paste-6 another (C) -> sections A then C, the three Accepts shown with A, the other 11 items with C; A\'s merge note on t2: t1 and t2 will be saved as th:at:Contract 0/Größe; the acts as performed; Save SDD saves (not the not-recorded text): one thing th:at:Contract 0/Größe, class cco:ont00000465, Email and IP Address about it, Serial Number with its relation',
      st[0].startsWith('Rejected') && st[1].startsWith('Rejected') && [2, 3, 4, 5].every((i) => st[i].startsWith('Validated:')) && hA === '0d46676a' &&
      JSON.stringify(after4) === JSON.stringify(before4) && gate[0] === true && gate[1] === '' &&
      view.sections.length === 2 && view.sections[0][0] === hA && view.sections[1][0] !== hA &&
      JSON.stringify(view.sections[0][1]) === JSON.stringify([K('Email'), K('IP Address'), K('Serial Number')]) && view.sections[1][1].length === 11 && !view.sections[1][1].some((k) => view.sections[0][1].includes(k)) &&
      JSON.stringify(view.notes) === JSON.stringify([[hA, 't2', ['t1', 't2', GR]]]) && view.decisions.every((d) => d === `Accepted by ${NM}`) &&
      JSON.stringify(acts) === JSON.stringify([['merge', null, null, [`${hA}:t1`, `${hA}:t2`], NM], ['setNullEquivalents', K('Cost~0Center'), null, null, NM],
        ['decide', K('Serial Number'), hA, null, NM], ['decide', K('Email'), hA, null, NM], ['decide', K('IP Address'), hA, null, NM]]) &&
      !out.refused && v && JSON.stringify(v.things.map((t) => [t.key, t.class, t.label])) === JSON.stringify([[GR, 'cco:ont00000465', 'the purchase of it']]) &&
      JSON.stringify(v.mappings.map((m) => [m.key, m.about ?? null, m.relation ?? null, m.acceptance.by])) === JSON.stringify([[K('Email'), GR, null, NM], [K('IP Address'), GR, null, NM], [K('Serial Number'), null, 'cco:ont00001803', NM]]),
      JSON.stringify({ st, RA, before4, after4, gate, view, acts, refused: out.refused, refusal, things: v && v.things, mappings: v && v.mappings }));
  }

  // The builder's open point after J-M7-1 (m7/builder-fix.md §6): t1, no referent of the act (ot:Contract 0 not
  // accepted), survives a merge by R-S39 rule (4). The judge's paste-6 with t2's evidence cut to Status.
  await fresh('J-M7-1 follow-up');
  {
    const J = path.join(ROOT, 'review', 'proposals', 'prop-008', 'm7', 'j-m7-1');
    const reply = JSON.parse(fs.readFileSync(path.join(J, 'paste-6.txt'), 'utf8'));
    reply.things.find((t) => t.id === 't2').evidence = ['at:Contract 0/Status'];
    const NM = 'Ж. Тестер 😀';
    const K = (a) => `at:Contract 0/${a}`;
    const IPK = 'th:at:Contract 0/IP Address';
    await setFile('input[aria-label="Open schema"]', path.join(J, 'schema.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st = await pasteText(JSON.stringify(reply, null, 2));
    await typeName(NM);
    await ev(`${HELPERS} click('Merge with…', thing('t1')); const d = document.querySelector('[data-testid="dialog-merge"]');
      choice(d, 't2').click(); click('Merge', d);`);
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(K('Email'))})); click('Accept', item(${JSON.stringify(K('IP Address'))}));`);
    const view = await ev(`${HELPERS} const note = $$('[data-testid="merge-note"]');
      const sel = (k) => item(k).querySelector('select[aria-label="Relation"]');
      const s = sel(${JSON.stringify(K('IP Address'))}); const opt = s ? $$('option', s).find((o) => o.value) : null;
      if (opt) { s.value = opt.value; s.dispatchEvent(new Event('change', { bubbles: true })); }
      return { notes: note.map((n) => [n.closest('[data-testid="thing"]').dataset.thing, $$('[data-quoted]', n.querySelector('[data-testid="merge-note-text"]')).map(txt)]), // restated 2026-12-19 (UAT-3, CV-O2): the note's own text, not the status or details
        selects: [Boolean(sel(${JSON.stringify(K('Email'))})), Boolean(s)], chosen: opt ? opt.value : null, held: sel(${JSON.stringify(K('IP Address'))})?.value ?? null };`);
    const out = await save();
    const v = out.text ? JSON.parse(out.text) : null;
    check('J-M7-1 follow-up: Merge with… t1, t2 and Accept Email and IP Address, ot:Contract 0 undecided (t1 survives by R-S39 rule (4)) -> the note on t1 names th:at:Contract 0/IP Address; Email and IP Address show the Relation chooser; a relation chosen on IP Address -> Save SDD holds th:at:Contract 0/IP Address with it',
      st.startsWith('Validated:') && JSON.stringify(view.notes) === JSON.stringify([['t1', ['t1', 't2', IPK]]]) && JSON.stringify(view.selects) === JSON.stringify([true, true]) &&
      view.chosen && view.held === view.chosen && !out.refused && v && JSON.stringify(v.things.map((t) => t.key)) === JSON.stringify([IPK]) &&
      JSON.stringify(v.mappings.map((m) => [m.key, m.about, m.relation])) === JSON.stringify([[K('Email'), IPK, null], [K('IP Address'), IPK, view.chosen]]),
      JSON.stringify({ st, view, refused: out.refused, things: v && v.things.map((t) => t.key), mappings: v && v.mappings.map((m) => [m.key, m.about, m.relation]) }));
  }

  // ---------- J-M7-2 (the judge's V-O sessions 120 and 90, CI 704f416): Split… on a known thing's block in a later section ----------
  // The judge's inputs (review/proposals/prop-008/m7/j-m7-2/) and the README's 10 steps, through the page's controls.
  await fresh('J-M7-2');
  {
    const J = path.join(ROOT, 'review', 'proposals', 'prop-008', 'm7', 'j-m7-2');
    const REC = ['at:object-type-attribute~1gro-e-0~1ip-address-2-6', 'at:Größe 0/Cost~0Center 2', 'at:object-type-attribute~1gro-e-0~1ip-address-0',
      'at:object-type-attribute~1gro-e-0~1purchase-date-1', 'at:object-type-attribute~1gro-e-0~1ip-address-3-12', 'at:Größe 0/Start', 'at:object-type-attribute~1gro-e-0~1code-2',
      'at:Größe 0/Cost~0Center', 'at:object-type-attribute~1gro-e-0~1owner-3', 'at:object-type-attribute~1ticket-1~1email-2-8', 'at:Ticket 1/Größe',
      'at:object-type-attribute~1ticket-1~1cost-center-2-10', 'ct:ot:object-type~1ticket-1-1'];
    const G0 = 'ot:Größe 0', START = 'at:Größe 0/Start', CC = 'at:Größe 0/Cost~0Center', IP26 = 'at:object-type-attribute~1gro-e-0~1ip-address-2-6';
    await setFile('input[aria-label="Open previous SDD"]', path.join(J, 'previous-sdd.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', path.join(J, 'schema.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    for (const k of REC) await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(k)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st1 = await pasteText(fs.readFileSync(path.join(J, 'paste-1.txt'), 'utf8'));
    await typeName('Bob');
    await ev(`${HELPERS} click('Keep as carried', item('ct:ot:object-type~1ticket-1-1'));`);
    await ev(`${HELPERS} click('Accept', item('at:object-type-attribute~1gro-e-0~1purchase-date-1'));`);
    await ev(`${HELPERS} click('Keep as carried', item(${JSON.stringify(IP26)}));`);
    await ev(`${HELPERS} click('Accept', item('at:Ticket 1/Größe'));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st2 = await pasteText(fs.readFileSync(path.join(J, 'paste-2.txt'), 'utf8'));
    await typeName('Dana Reviewer');
    const G0_BLOCKS = `$$('[data-testid="reply"]').map((g) => [g.dataset.report.slice(0, 8), $$('[data-testid="thing"]', g).filter((b) => b.dataset.thing === ${JSON.stringify(G0)} || txt(b.querySelector('[data-testid="split-from"]')) === ${JSON.stringify('Split from ' + G0)})
      .map((b) => [b.dataset.thing ? 'known' : 'split', $$('[data-testid="item"]', b).map((x) => x.dataset.key)])])`;
    const before = await ev(`${HELPERS} return ${G0_BLOCKS};`);
    const R2 = await ev(`${HELPERS} const g = $$('[data-testid="reply"]'); return g.length === 2 ? g[1].dataset.report : null;`);
    const dlg = await ev(`${HELPERS} const b = $$('[data-testid="thing"]').find((x) => x.dataset.thing === ${JSON.stringify(G0)} && x.dataset.report === ${JSON.stringify(R2)});
      click('Split…', b); const d = document.querySelector('[data-testid="dialog-split"]');
      const boxes = $$('input[type="checkbox"]', d).map((x) => x.getAttribute('aria-label'));
      $$('input[type="checkbox"]', d).find((x) => x.getAttribute('aria-label') === ${JSON.stringify(CC)}).click();
      const enabled = !document.getElementById('tdialog-go').disabled; click('Split', d);
      return { boxes, enabled, open: Boolean(document.querySelector('[data-testid="dialog-split"]')), message: txt(document.querySelector('[data-testid="message"]')) };`);
    const after = await ev(`${HELPERS} return ${G0_BLOCKS};`);
    const material = await exportOf(`click('Export review details');`);
    const splits = (material.acts || []).filter((a) => a.act === 'split');
    const out = await save();
    const h1 = before[0] && before[0][0], h2 = (R2 || '').slice(0, 8);
    check('J-M7-2 (V-O session 120) the judge\'s steps through the page: Split… on ot:Größe 0\'s block in reply 2\'s section lists Start and Cost~Center; Cost~Center checked, Split enabled, Split -> no status text; reply 2\'s section shows Split from ot:Größe 0 holding Cost~Center and ot:Größe 0 holding Start, reply 1\'s block unchanged; Export review details holds the split act (Dana Reviewer); Save SDD saves',
      st1.startsWith('Validated:') && st2.startsWith('Validated:') &&
      JSON.stringify(before) === JSON.stringify([[h1, [['known', [IP26]]]], [h2, [['known', [START, CC]]]]]) &&
      JSON.stringify(dlg.boxes) === JSON.stringify([START, CC]) && dlg.enabled && !dlg.open && !dlg.message &&
      JSON.stringify(after) === JSON.stringify([[h1, [['known', [IP26]]]], [h2, [['known', [START]], ['split', [CC]]]]]) &&
      splits.length === 1 && JSON.stringify(splits[0].thing) === JSON.stringify({ key: G0 }) && JSON.stringify(splits[0].attributes) === JSON.stringify([CC]) && splits[0].by === 'Dana Reviewer' &&
      !out.refused && Boolean(out.text),
      JSON.stringify({ st1, st2, before, dlg, after, splits, refused: out.refused }));
  }

  // ---------- M8 (2026-12-14, the registrar's review of c9204a6: Q-M7-1 A widened, Q-M7-2 A, J-M7-3, Q-M7-3 B) ----------
  const PEND = (a, b) => `${a} and ${b} are to be merged; the key they will be saved as is not yet determined.`;
  const ND = 'Aaron Damiano';
  /** Each reply section: its report's 8 hex digits, kept-for-acts, and each block's name, items, notes, texts and controls. */
  const M8_SECTIONS = `$$('[data-testid="reply"]').map((g) => ({ h: g.dataset.report.slice(0, 8), kept: Boolean(g.querySelector('[data-testid="kept-for-acts"]')),
    blocks: $$('[data-testid="thing"]', g).map((b) => ({ name: b.dataset.thing ?? 'Split from ' + b.dataset.splitFrom, items: $$('[data-testid="item"]', b).map((i) => i.dataset.key),
      notes: $$('[data-testid="merge-note"]', b).map((n) => noteTxt(n).replace(/ Clear decision$/, '')),
      from: txt(b.querySelector('[data-testid="merged-from-note"]')), splitAt: txt(b.querySelector('[data-testid="split-elsewhere-note"]')),
      confAt: txt(b.querySelector('[data-testid="confirmed-elsewhere-note"]')), conf: Boolean(b.querySelector('[data-testid="confirmation"]')), ice: Boolean(b.querySelector('[data-testid="thing-ice-note"]')),
      buttons: $$('button', b).filter((x) => !x.closest('[data-testid="item"]') && !x.closest('[data-testid="structure"]')).map((x) => x.textContent.trim() + (x.disabled ? ' (disabled)' : '')) })) }))`;
  // Restated 2026-12-19 (UAT-3, CV-O2 The planned structure): the structure's buttons are navigation, not the block's acts.
  const sectionsOf = () => ev(`${HELPERS} return ${M8_SECTIONS};`);
  /** Clicks the link `testid` in section `i` and reports the focused element: its testid, section and whether it is in view. */
  const goFrom = (i, testid) => ev(`${HELPERS} window.scrollTo(0, document.body.scrollHeight); $$('[data-testid="reply"]')[${i}].querySelector('[data-testid="${testid}"]').click(); const a = document.activeElement; const r = a.getBoundingClientRect();
    return { testid: a.dataset.testid || null, split: a.dataset.splitFrom || null, elsewhere: a.hasAttribute('data-split-elsewhere'), section: $$('[data-testid="reply"]').indexOf(a.closest('[data-testid="reply"]')), inView: r.bottom > 0 && r.top < innerHeight };`);
  const decisionOf = (k) => ev(`${HELPERS} return txt(item(${JSON.stringify(k)})?.querySelector('[data-testid="decision"]'));`);
  /** The block `name` in section `i` (page code). */
  const blockAt = (i, name) => `$$('[data-testid="thing"]', $$('[data-testid="reply"]')[${i}]).find((b) => (b.dataset.thing ?? 'Split from ' + b.dataset.splitFrom) === ${JSON.stringify(name)})`;

  // W-PRO8-Δ18: a merge of two known things in reply B, then reply C covering every item of B.
  await fresh('W-PRO8-Δ18');
  try {
    await typeName(ND);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-cc-known.txt'), 'utf8'));
    await nextSecond();
    await mergeIn(CCT, ORGK);
    const one = await sectionsOf();
    await nextSecond();
    const sC = await pasteText(fs.readFileSync(W('minimal/proposal-org-cc-known-c.txt'), 'utf8'));
    const two = await sectionsOf();
    const notes = await ev(`${HELPERS} return $$('[data-testid="merge-note"]').length;`);
    const go = await goFrom(1, 'go-to-merge');
    await nextSecond();
    await acceptIn(CCK);
    const acc = [await decisionOf(CCK), await ev(`${HELPERS} return item(${JSON.stringify(CCK)}).closest('[data-testid="reply"]') === $$('[data-testid="reply"]')[1];`), (await sectionsOf())[0].blocks[0].notes];
    await nextSecond();
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(CCK)}));`);
    const clr = (await sectionsOf())[0].blocks[0].notes;
    const material = await exportOf(`click('Export review details');`);
    const acts = (material.acts || []).map((a) => [a.act, a.key ?? a.things ?? null, a.by]);
    await ev(`${HELPERS} click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const after = await sectionsOf();
    const hB = two[0] ? two[0].h : '', hC = two[1] ? two[1].h : '';
    const P = PEND(CCT, ORGK);
    const want2 = [{ h: hB, kept: true, blocks: [{ name: ORGK, items: [], notes: [P], from: null, splitAt: null, confAt: null, conf: false, ice: false, buttons: ['Undo merge', 'Reject thing', 'Merge with…'] }] }, // restated 2026-12-19 (UAT-3, reading (5)): the merge note's control is Undo merge
      { h: hC, kept: false, blocks: [{ name: ORGK, items: [ORGK, CCK], notes: [], from: `${CCT} of Reply ${hB} is merged into ${ORGK}; the merge is on its block in Reply ${hB}. Go to the merge`, splitAt: null, confAt: null, conf: false, ice: false, buttons: [] }] }];
    check('W-PRO8-Δ18 merge of the two known things on B: the note on B\'s ot:Organization block, undetermined; C pasted: B kept with the note, C\'s block says where the merge is with Go to the merge and no act; one note; Go to focuses it; Accept Cost Center (on C) determines the note, Clear decision undoes it; the acts; Clear decision on the merge removes B',
      sB.startsWith('Validated:') && sC.startsWith('Validated:') && one.length === 1 && JSON.stringify(one[0].blocks.map((b) => [b.name, b.items, b.notes])) === JSON.stringify([[ORGK, [ORGK, CCK], [P]]]) &&
      JSON.stringify(two) === JSON.stringify(want2) && notes === 1 && go.testid === 'merge-note' && go.section === 0 && go.inView &&
      JSON.stringify(acc) === JSON.stringify([`Accepted by ${ND}`, true, [`${CCT} and ${ORGK} will be saved as ${ORGK}.`]]) && JSON.stringify(clr) === JSON.stringify([P]) &&
      JSON.stringify(acts) === JSON.stringify([['reconsider', ORGK, ND], ['merge', [{ key: CCT }, { key: ORGK }], ND], ['decide', CCK, ND], ['clearDecision', CCK, ND]]) &&
      after.length === 1 && after[0].h === hC && JSON.stringify(after[0].blocks.map((b) => [b.name, b.items, b.from])) === JSON.stringify([[ORGK, [ORGK], null], [CCT, [CCK], null]]),
      JSON.stringify({ sB, sC, one, two, notes, go, acc, clr, acts, after }));
  } catch (e) { check('W-PRO8-Δ18 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ19: a split of a known thing, then a later reply.
  const splitCc = () => ev(`${HELPERS} click('Split…', thing(${JSON.stringify(CCT)})); const d = document.querySelector('[data-testid="dialog-split"]');
    $$('input[type="checkbox"]', d).find((x) => x.getAttribute('aria-label') === ${JSON.stringify(CCK)}).click(); click('Split', d);`);
  const SF = `Split from ${CCT}`;
  const blockRow = (name, items, extra = {}) => ({ name, items, notes: [], from: null, splitAt: null, confAt: null, conf: false, ice: false, ...extra });
  const noButtons = (s) => s.map((g) => ({ h: g.h, kept: g.kept, blocks: g.blocks.map(({ buttons, ...b }) => b) }));
  await fresh('W-PRO8-Δ19 (a)');
  try {
    await typeName(ND);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK, NAMEK]);
    const sA = await pasteText(fs.readFileSync(W('minimal/proposal-org-name-cc-known-a.txt'), 'utf8'));
    await nextSecond();
    await splitCc();
    const one = await sectionsOf();
    await nextSecond();
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-name-cc-known-b.txt'), 'utf8'));
    const two = await sectionsOf();
    const count = await ev(`${HELPERS} return $$('[data-testid="split-from"]').filter((x) => txt(x) === ${JSON.stringify(SF)}).length;`);
    const go = await goFrom(1, 'go-to-split');
    await nextSecond();
    await ev(`${HELPERS} click('Clear decision', ${blockAt(0, SF)});`);
    const after = await sectionsOf();
    const material = await exportOf(`click('Export review details');`);
    const acts = (material.acts || []).map((a) => [a.act, a.key ?? a.thing ?? null, a.attributes ?? null, a.by]);
    const hA = two[0] ? two[0].h : '';
    check('W-PRO8-Δ19 (a) split of the known thing on A: Split from block with Cost Center; B pasted: A kept with the split block (no item, Clear decision); B\'s Split from block holds Cost Center, says where the split is with Go to the split, no act; exactly two Split from blocks; Go to focuses A\'s; Clear decision on A\'s -> A and B\'s Split from block gone; the acts',
      sA.startsWith('Validated:') && sB.startsWith('Validated:') &&
      JSON.stringify(noButtons(one)) === JSON.stringify([{ h: hA, kept: false, blocks: [blockRow(ORGK, [ORGK]), blockRow(CCT, [NAMEK]), blockRow(SF, [CCK])] }]) &&
      JSON.stringify(noButtons(two)) === JSON.stringify([{ h: hA, kept: true, blocks: [blockRow(SF, [])] }, { h: two[1] && two[1].h, kept: false, blocks: [blockRow(ORGK, [ORGK]), blockRow(CCT, [NAMEK]), blockRow(SF, [CCK], { splitAt: `The split of ${CCT} is on its block in Reply ${hA}. Go to the split` })] }]) &&
      JSON.stringify(two[0].blocks[0].buttons) === JSON.stringify(['Clear decision', 'Reject thing']) && two[1].blocks[2].buttons.length === 0 &&
      count === 2 && go.split === CCT && !go.elsewhere && go.section === 0 && go.inView &&
      after.length === 1 && JSON.stringify(noButtons(after)[0].blocks) === JSON.stringify([blockRow(ORGK, [ORGK]), blockRow(CCT, [NAMEK, CCK])]) &&
      JSON.stringify(acts) === JSON.stringify([['reconsider', ORGK, null, ND], ['reconsider', NAMEK, null, ND], ['split', { key: CCT }, [CCK], ND], ['clearSplit', { key: CCT }, [CCK], ND]]),
      JSON.stringify({ sA, sB, one, two, count, go, after, acts }));
  } catch (e) { check('W-PRO8-Δ19 (a) (driver)', false, e.stack || String(e)); }
  await fresh('W-PRO8-Δ19 (b)');
  try {
    await typeName(ND);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK, NAMEK]);
    await pasteText(fs.readFileSync(W('minimal/proposal-org-name-cc-known-a.txt'), 'utf8'));
    await splitCc();
    await acceptIn(CCK);
    await nextSecond();
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-name-cc-known-b.txt'), 'utf8'));
    const st = await sectionsOf();
    const cc = await decisionOf(CCK);
    const a = st[0], b = st[1];
    check('W-PRO8-Δ19 (b) no empty duplicate: Cost Center accepted on A\'s Split from block stays there, A not kept-for-acts; B has no Split from block and no split text; B\'s known block holds Name only',
      sB.startsWith('Validated:') && a && !a.kept && a.blocks.some((x) => x.name === SF && JSON.stringify(x.items) === JSON.stringify([CCK])) && cc === `Accepted by ${ND}` &&
      b && !b.blocks.some((x) => x.name === SF || x.splitAt) && b.blocks.some((x) => x.name === CCT && JSON.stringify(x.items) === JSON.stringify([NAMEK])),
      JSON.stringify({ sB, st, cc }));
  } catch (e) { check('W-PRO8-Δ19 (b) (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ20: a Confirm assessed of a known thing shown in two replies.
  const iceTwo = async () => {
    await typeName(ND);
    await rerunInPage('minimal/sdd-thing-ice.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const sA = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-a.txt'), 'utf8'));
    const a0 = (await sectionsOf())[0].blocks.find((x) => x.name === CCT);
    await nextSecond();
    const wC = await timed(`click('Confirm assessed', thing(${JSON.stringify(CCT)}))`);
    const conf = await ev(`${HELPERS} return txt(document.querySelector('[data-testid="confirmation"]'));`);
    await nextSecond();
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-b.txt'), 'utf8'));
    return { sA, sB, a0, wC, conf };
  };
  await fresh('W-PRO8-Δ20 (a)');
  try {
    const { sA, sB, a0, wC, conf } = await iceTwo();
    const st = await sectionsOf();
    const count = await ev(`${HELPERS} return $$('[data-testid="confirmation"]').length;`);
    const go = await goFrom(1, 'go-to-confirmation');
    await nextSecond();
    await acceptIn(ORGK);
    await nextSecond();
    await acceptIn(CCK);
    const RB = await ev(`${HELPERS} return $$('[data-testid="reply"]')[1].dataset.report;`);
    const material = await exportOf(`click('Export review details');`);
    const acts = (material.acts || []).map((a) => [a.act, a.key ?? a.thing ?? null, a.report ?? null]);
    const out = await save();
    const hA = st[0] ? st[0].h : '';
    const cAt = out.text ? thingOf(out.text, CCT)?.confirmation?.at : null;
    check('W-PRO8-Δ20 (a) Confirm assessed on A\'s known block; B pasted: A kept with the confirmation; B\'s known block says where it is with Go to the confirmation, no ICE note, no Confirm assessed; one confirmation; Go to focuses it; Accept x2 on B; Save SDD -> minimal/sdd-org-cc-ice-confirmed.jsonld except at; the acts',
      sA.startsWith('Validated:') && sB.startsWith('Validated:') && a0 && a0.ice && a0.buttons.includes('Confirm assessed') &&
      conf === `Evidence and rationale assessed by ${ND}. This records a review of them; it identifies no individual. Clear decision` &&
      st.length === 2 && st[0].kept && JSON.stringify(st[0].blocks.map((x) => [x.name, x.items, x.conf])) === JSON.stringify([[CCT, [], true]]) &&
      JSON.stringify(st[1].blocks.map((x) => [x.name, x.items, x.conf, x.ice, x.confAt, x.buttons.includes('Confirm assessed')])) === JSON.stringify([['t1', [ORGK], false, false, null, false], [CCT, [CCK], false, false, `The confirmation of ${CCT} is on its block in Reply ${hA}. Go to the confirmation`, false]]) &&
      count === 1 && go.testid === 'confirmation' && go.section === 0 && go.inView &&
      JSON.stringify(acts) === JSON.stringify([['reconsider', ORGK, null], ['confirm', { key: CCT }, null], ['decide', ORGK, RB], ['decide', CCK, RB]]) &&
      !out.refused && out.text && mask(out.text) === mask(fs.readFileSync(W('minimal/sdd-org-cc-ice-confirmed.jsonld'), 'utf8')) && within(cAt, wC),
      JSON.stringify({ sA, sB, a0, conf, st, count, go, acts, refused: out.refused, cAt, wC }));
  } catch (e) { check('W-PRO8-Δ20 (a) (driver)', false, e.stack || String(e)); }
  await fresh('W-PRO8-Δ20 (b)');
  try {
    await iceTwo();
    await ev(`${HELPERS} click('Clear decision', document.querySelector('[data-testid="confirmation"]'));`);
    const st = await sectionsOf();
    await acceptIn(ORGK);
    await acceptIn(CCK);
    const out = await save();
    const rs = await refusalState();
    const kb = st[0] && st[0].blocks.find((x) => x.name === CCT);
    check('W-PRO8-Δ20 (b) Clear decision on A\'s confirmation -> A gone; B\'s known block has the ICE note and Confirm assessed, enabled, no text or link; Accept x2; Save SDD -> nothing downloaded; E-ACC-UNCONFIRMED on th:at:Organization/Cost Center, on B\'s known block',
      st.length === 1 && kb && kb.ice && kb.buttons.includes('Confirm assessed') && !kb.confAt &&
      out.refused && out.count === 0 && rs.rows.some(([w, t]) => w === CCT && t.startsWith(`E-ACC-UNCONFIRMED · ${CCT}`)),
      JSON.stringify({ st, out, rs }));
  } catch (e) { check('W-PRO8-Δ20 (b) (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ21 (a): Reject thing reaches the type only on its effective referent.
  await fresh('W-PRO8-Δ21 (a)');
  try {
    await rerunInPage('full/sdd.jsonld', 'synthetic-it-assets.json', ['ot:Person']);
    const sA = await pasteText(fs.readFileSync(W('full/proposal-person-a.txt'), 'utf8'));
    await typeName('Dana');
    await acceptIn('at:Person/Manager');
    const sK = await pasteText(fs.readFileSync(W('full/proposal-person-known.txt'), 'utf8'));
    await typeName(ND);
    const DEC = `$$('[data-testid="item"]').map((i) => [i.dataset.key, txt(i.querySelector('[data-testid="decision"]'))])`;
    const STALE = "Boolean($$('*').find((x) => x.children.length === 0 && txt(x) === 'The prompts no longer cover every open item. Build them again.'))";
    const before = await ev(`${HELPERS} return [${DEC}, ${STALE}];`);
    const n0 = ((await exportOf(`click('Export review details');`)).acts || []).length;
    await ev(`${HELPERS} click('Reject thing', ${blockAt(0, 't1')});`);
    const same1 = await ev(`${HELPERS} return [${DEC}, ${STALE}];`);
    const n1 = ((await exportOf(`click('Export review details');`)).acts || []).length;
    await ev(`${HELPERS} click('Reject thing', ${blockAt(1, 'ot:Person')});`);
    const after = await ev(`${HELPERS} return [${STALE}];`);
    const person = await decisionOf('ot:Person'), manager = await decisionOf('at:Person/Manager');
    const acts = ((await exportOf(`click('Export review details');`)).acts || []).slice(n0).map((a) => [a.act, a.key]);
    check('W-PRO8-Δ21 (a) K gives the known ot:Person: Reject thing on A\'s t1 changes nothing and makes no act; on K\'s known block: ot:Person rejected, the stale-prompts text, Manager cleared to the Carried text; W-PRO8-Δ12\'s acts',
      sA.startsWith('Validated:') && sK.startsWith('Validated:') && JSON.stringify(same1) === JSON.stringify(before) && !before[1] && n1 === n0 &&
      after[0] && person === `Rejected by ${ND}` && manager === `Carried. The acceptance by ${ND} from the previous SDD is what will be saved.` &&
      JSON.stringify(acts) === JSON.stringify([['reconsider', 'at:Person/Active'], ['reconsider', 'at:Person/Email'], ['reconsider', 'at:Person/Employee Number'], ['reconsider', 'at:Person/Full Name'], ['clearDecision', 'at:Person/Manager'], ['reconsider', 'at:Person/Start Date'], ['decide', 'ot:Person']]),
      JSON.stringify({ sA, sK, before, same1, n0, n1, after, person, manager, acts }));
  } catch (e) { check('W-PRO8-Δ21 (a) (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ22 (a): the registrar's reproduction (J-M7-3).
  await fresh('W-PRO8-Δ22 (a)');
  try {
    await typeName(ND);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK, NAMEK]);
    await pasteText(fs.readFileSync(W('minimal/proposal-org-name-cc-known-a.txt'), 'utf8'));
    await acceptIn(NAMEK);
    await nextSecond();
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-name-cc-known-b.txt'), 'utf8'));
    const org0 = await decisionOf(ORGK);
    const n0 = ((await exportOf(`click('Export review details');`)).acts || []).length;
    await ev(`${HELPERS} click('Reject thing', ${blockAt(1, CCT)});`);
    const texts = [await decisionOf(NAMEK), await decisionOf(CCK), await decisionOf(ORGK)];
    const acts = ((await exportOf(`click('Export review details');`)).acts || []).slice(n0).map((a) => [a.act, a.key, a.decision]);
    check('W-PRO8-Δ22 (a) Name accepted on A; B pasted; Reject thing on B\'s known block th:at:Organization/Cost Center -> Name and Cost Center Rejected by Aaron Damiano, ot:Organization still reconsidering; the two acts in key order',
      sB.startsWith('Validated:') && JSON.stringify(texts) === JSON.stringify([`Rejected by ${ND}`, `Rejected by ${ND}`, org0]) && org0 && org0.startsWith('Reconsidering.') &&
      JSON.stringify(acts) === JSON.stringify([['decide', CCK, 'reject'], ['decide', NAMEK, 'reject']]),
      JSON.stringify({ sB, org0, texts, acts }));
  } catch (e) { check('W-PRO8-Δ22 (a) (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ22 (c), corrected 2026-12-14 on the judge's Task J question 4 (the step on A's t2 dropped).
  await fresh('W-PRO8-Δ22 (c)');
  try {
    await relayMinimal('minimal/proposal-things.txt');
    await typeName(ND);
    await acceptIn(NAMEK);
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-things-mappings-first.txt'), 'utf8'));
    const where = await ev(`${HELPERS} const sec = (k) => $$('[data-testid="reply"]').indexOf(item(k).closest('[data-testid="reply"]')); return [sec(${JSON.stringify(NAMEK)}), sec(${JSON.stringify(ORGK)}), sec(${JSON.stringify(CCK)})];`);
    const n0 = ((await exportOf(`click('Export review details');`)).acts || []).length;
    const st = async () => [await decisionOf(ORGK), await decisionOf(NAMEK), await decisionOf(CCK)];
    await ev(`${HELPERS} click('Reject thing', ${blockAt(1, 't1')});`);
    const s1 = await st();
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(ORGK)}));`);
    await ev(`${HELPERS} click('Reject thing', ${blockAt(1, 't2')});`);
    const s2 = await st();
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(CCK)}));`);
    await ev(`${HELPERS} click('Reject thing', ${blockAt(0, 't1')});`);
    const s3 = await st();
    const acts = ((await exportOf(`click('Export review details');`)).acts || []).slice(n0).map((a) => [a.act, a.key, a.decision]);
    const RJ = `Rejected by ${ND}`, AC = `Accepted by ${ND}`;
    check('W-PRO8-Δ22 (c) reply-local ids (corrected 2026-12-14: the step on A\'s t2 dropped): Reject thing on B\'s t1 -> ot:Organization only; on B\'s t2 -> Cost Center only; on A\'s t1 -> Name only; the export\'s acts after the Accept of Name',
      sB.startsWith('Validated:') && JSON.stringify(where) === JSON.stringify([0, 1, 1]) &&
      JSON.stringify(s1) === JSON.stringify([RJ, AC, '']) && JSON.stringify(s2) === JSON.stringify(['', AC, RJ]) && JSON.stringify(s3) === JSON.stringify(['', RJ, '']) &&
      JSON.stringify(acts) === JSON.stringify([['decide', ORGK, 'reject'], ['clearDecision', ORGK, 'reject'], ['decide', CCK, 'reject'], ['clearDecision', CCK, 'reject'], ['decide', NAMEK, 'reject']]),
      JSON.stringify({ sB, where, s1, s2, s3, acts }));
  } catch (e) { check('W-PRO8-Δ22 (c) (driver)', false, e.stack || String(e)); }

  // ---------- The judge's Task J questions (2026-12-14), as the spec delegate answered them in CV-O2 ----------
  const ORG_NEW = (() => { const r = JSON.parse(fs.readFileSync(W('minimal/proposal-org-cc-new.txt'), 'utf8'));
    r.things = [{ id: 't1', class: 'cco:ont00001180', label: 'an organizational unit', evidence: [ORGK], rationale: 'Each record is about one organizational unit.' }];
    r.mappings = [{ ...ORG_M, referent: 't1' }, { ...NAME_M, about: 't1' }, { ...CC_M, about: 't1' }];
    return JSON.stringify(r, null, 2); })();
  await fresh('Task J question 2');
  try {
    await typeName(ND);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK, NAMEK]);
    const sR = await pasteText(ORG_NEW);
    await ev(`${HELPERS} click('Split…', thing('t1')); const d = document.querySelector('[data-testid="dialog-split"]');
      $$('input[type="checkbox"]', d).find((x) => x.getAttribute('aria-label') === ${JSON.stringify(NAMEK)}).click(); click('Split', d);`);
    const name0 = await decisionOf(NAMEK);
    await ev(`${HELPERS} click('Reject thing', thing('t1'));`);
    const s1 = [await decisionOf(ORGK), await decisionOf(NAMEK), await decisionOf(CCK)];
    await ev(`${HELPERS} click('Reject thing', ${blockAt(0, 'Split from t1')});`);
    const s2 = await decisionOf(NAMEK);
    const RJ = `Rejected by ${ND}`;
    // Restated 2026-12-20 (the registrar's decision round, Q-M8-6 C with Q-M8-13 A; question 3 of builder.md §23): Name,
    // carried with no decision and moved by the split, is reopened (`Open after the split: …`), so neither Reject thing
    // reaches it. Until this revision it read the Reconsidering text and the Split from block's Reject thing rejected it.
    check('Task J question 2 (CV-O2, clarified 2026-12-14; restated 2026-12-20): Name, carried about ot:Organization and put about t1 by the reply, split from t1 -> Open after the split; Reject thing on t1 -> ot:Organization and Cost Center rejected, Name unchanged; Reject thing on the Split from block -> Name still unchanged (reopened, not reached)',
      sR.startsWith('Validated:') && name0 && name0.startsWith('Open after the split: ') && JSON.stringify(s1) === JSON.stringify([RJ, name0, RJ]) && s2 === name0,
      JSON.stringify({ sR, name0, s1, s2 }));
  } catch (e) { check('Task J question 2 (driver)', false, e.stack || String(e)); }
  await fresh('Task J question 3');
  try {
    await typeName(ND);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const N = fs.readFileSync(W('minimal/proposal-org-cc-new.txt'), 'utf8');
    const sN = await pasteText(N);
    await mergeIn('t1', CCT);
    await nextSecond();
    const sN2 = await pasteText(N.replace('"a cost center"', '"a finance cost center"'));
    await mergeIn('t1', CCT);
    const st = await sectionsOf();
    const hN = st[0] ? st[0].h : '', hN2 = st[1] ? st[1].h : '';
    const P = PEND('t1', CCT);
    const blk = (g) => g && g.blocks.filter((b) => b.name === CCT).map((b) => [b.items, b.notes, b.from, b.buttons.includes('Undo merge')]); // restated 2026-12-19 (UAT-3, reading (5)): Undo merge
    const count = await ev(`${HELPERS} return $$('[data-testid="merge-note"]').length;`);
    const go = await goFrom(1, 'go-to-merge');
    check('Task J question 3 (CV-O2, clarified 2026-12-14): the known survivor of a merge made in N and one made in N2: in each section its block holds that section\'s merge note and Clear decision and the pointer to the other merge; two notes; Go to the merge from N2 focuses N\'s note',
      sN.startsWith('Validated:') && sN2.startsWith('Validated:') && st.length === 2 && st[0].kept && !st[1].kept &&
      JSON.stringify(blk(st[0])) === JSON.stringify([[[], [P], `t1 of Reply ${hN2} is merged into ${CCT}; the merge is on its block in Reply ${hN2}. Go to the merge`, true]]) &&
      JSON.stringify(blk(st[1])) === JSON.stringify([[[CCK], [P], `t1 of Reply ${hN} is merged into ${CCT}; the merge is on its block in Reply ${hN}. Go to the merge`, true]]) &&
      !st[1].blocks.some((b) => b.name === 't1') && count === 2 && go.testid === 'merge-note' && go.section === 0 && go.inView,
      JSON.stringify({ sN, sN2, st, count, go }));
  } catch (e) { check('Task J question 3 (driver)', false, e.stack || String(e)); }

  // ---------- The judge's Task K question K-Q2 (2026-12-15): a chain of merges ----------
  await fresh('Task K question K-Q2');
  try {
    await typeName(ND);
    await rerunInPage('full/sdd-things.jsonld', 'synthetic-it-assets.json', ['ot:Person']);
    const sA = await pasteText(fs.readFileSync(W('full/proposal-person-a.txt'), 'utf8'));
    await acceptIn('ot:Person');
    const PC = 'th:at:Hardware/Purchase Cost';
    const NOTES = `$$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, noteTxt(n).replace(/ Clear decision$/, '')])`;
    await mergeIn('t1', PC);
    const one = await ev(`${HELPERS} return ${NOTES};`);
    await mergeIn('t1', 'ot:Hardware');
    const two = await ev(`${HELPERS} return ${NOTES};`);
    await ev(`${HELPERS} click('Undo merge', $$('[data-testid="merge-note"]')[1]);`);
    const back = await ev(`${HELPERS} return ${NOTES};`);
    const FIRST = `t1 and ${PC} will be saved as ot:Person.`;
    check('Task K question K-Q2 (CV-O2, clarified 2026-12-15): t1 (ot:Person\'s accepted referent) merged with the known th:at:Hardware/Purchase Cost -> saved as ot:Person; then t1 merged with the known ot:Hardware (two referents) -> both notes of the chain read the neutral text, on the block of the thing that survives the chain, ot:Hardware (Q-M8-2, open: the current behaviour); Clear decision on the second -> the first names ot:Person again',
      sA.startsWith('Validated:') && JSON.stringify(one) === JSON.stringify([['t1', FIRST]]) &&
      JSON.stringify(two) === JSON.stringify([['ot:Hardware', PEND('t1', PC)], ['ot:Hardware', PEND('t1', 'ot:Hardware')]]) && JSON.stringify(back) === JSON.stringify(one),
      JSON.stringify({ sA, one, two, back }));
  } catch (e) { check('Task K question K-Q2 (driver)', false, e.stack || String(e)); }

  // ---------- The judge's bug report J-M8-1 (2026-12-15): its seven steps ----------
  await fresh('J-M8-1');
  try {
    const J = path.join(ROOT, 'review', 'proposals', 'prop-008', 'm8', 'j-m8-1');
    await setFile('input[aria-label="Open schema"]', path.join(J, 'schema.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} setVal(document.querySelector('input[aria-label="Lines per batch"]'), '6'); click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const sR = await pasteText(fs.readFileSync(path.join(J, 'paste-1.txt'), 'utf8'));
    await typeName('Bob');
    await acceptIn('ot:Ticket 0');
    await acceptIn('at:Ticket 0/IP Address');
    const NOTES = `$$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, noteTxt(n).replace(/ Clear decision$/, '')])`;
    await mergeIn('t3', 't1');
    const one = await ev(`${HELPERS} return ${NOTES};`);
    await mergeIn('t2', 't1');
    const two = await ev(`${HELPERS} return ${NOTES};`);
    check('J-M8-1 (CV-O2, a chain of merges): t3 merged into t1 -> saved as ot:Ticket 0; then t2 (named by no accepted item) merged into t1 -> both notes of the chain read the neutral text, on the block of t1',
      sR.startsWith('Validated:') && JSON.stringify(one) === JSON.stringify([['t1', 't3 and t1 will be saved as ot:Ticket 0.']]) &&
      JSON.stringify(two) === JSON.stringify([['t1', PEND('t3', 't1')], ['t1', PEND('t2', 't1')]]),
      JSON.stringify({ sR, one, two }));
  } catch (e) { check('J-M8-1 (driver)', false, e.stack || String(e)); }

  // ---------- The judge's bug report J-M8-2 (2026-12-15; CV-O2 clarified the same day on M-Q1) ----------
  await fresh('J-M8-2');
  try {
    await typeName(ND);
    await rerunInPage('minimal/sdd-thing-ice.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const sA = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-a.txt'), 'utf8'));
    await ev(`${HELPERS} click('Confirm assessed', thing(${JSON.stringify(CCT)}));`);
    await nextSecond();
    await acceptIn(CCK);
    await nextSecond();
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-b.txt'), 'utf8'));
    await nextSecond();
    await ev(`${HELPERS} click('Merge with…', ${blockAt(1, 't1')}); const d = document.querySelector('[data-testid="dialog-merge"]');
      $$('input[type="radio"]', d).find((x) => x.dataset.thing === ${JSON.stringify(CCT)}).click(); click('Merge', d);`);
    const st = await ev(`${HELPERS} return $$('[data-testid="reply"]').map((g) => ({ h: g.dataset.report.slice(0, 8), blocks: $$('[data-testid="thing"]', g).map((b) => ({ thing: b.dataset.thing,
      own: b.dataset.report === g.dataset.report, known: b.hasAttribute('data-known'), into: b.dataset.mergedInto ?? null, items: $$('[data-testid="item"]', b).map((i) => i.dataset.key),
      note: txt(b.querySelector('[data-testid="merged-into-note"]')), from: txt(b.querySelector('[data-testid="merged-from-note"]')), notes: $$('[data-testid="merge-note"]', b).length,
      conf: Boolean(b.querySelector('[data-testid="confirmation"]')),
      buttons: ownButtons(b) })) }));`);
    const hB = st[1] ? st[1].h : '';
    const a = st[0] ? st[0].blocks : [];
    const k = a.find((b) => b.thing === CCT);
    check('J-M8-2 (CV-O2, clarified 2026-12-15 on M-Q1): Confirm assessed and Accept Cost Center in A, then in B Merge with… on t1 choosing the known thing -> A shows exactly two blocks, its own t1 (no item) and the known block by its key holding Cost Center, with the merged-into text and Go to the merge and no act (Q-M8-12 (i), open: the current behaviour); nothing in A is marked t1 but A\'s own; B\'s t1 holds the merge note and the confirmation (Q-M8-12 (ii), open: the current behaviour)',
      sA.startsWith('Validated:') && sB.startsWith('Validated:') && st.length === 2 && a.length === 2 && a.filter((b) => b.thing === 't1').length === 1 &&
      a[0].thing === 't1' && a[0].own && a[0].items.length === 0 && a[0].from === null && a[0].notes === 0 &&
      k && k.known && k.own && k.into === 't1' && JSON.stringify(k.items) === JSON.stringify([CCK]) && k.note === `${CCT} is merged into t1 of Reply ${hB} and will be saved with it. Go to the merge` &&
      k.notes === 0 && !k.conf && k.buttons.length === 0 &&
      st[1].blocks.length === 1 && st[1].blocks[0].thing === 't1' && st[1].blocks[0].notes === 1 && st[1].blocks[0].conf && JSON.stringify(st[1].blocks[0].items) === JSON.stringify([ORGK]),
      JSON.stringify({ sA, sB, st }));
  } catch (e) { check('J-M8-2 (driver)', false, e.stack || String(e)); }

  // ---------- The judge's bug report J-M8-3 (2026-12-15): its seven steps ----------
  await fresh('J-M8-3');
  try {
    const J3 = path.join(ROOT, 'review', 'proposals', 'prop-008', 'm8', 'j-m8-3');
    const P3 = 'at:object-type-attribute~1ports-protocols-0~1';
    const K3 = (x) => P3 + x, V8T = 'th:' + K3('version-8'), CAPT = 'th:' + K3('capacity-gb-2');
    await setFile('input[aria-label="Open previous SDD"]', path.join(J3, 'previous.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', path.join(J3, 'schema.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await typeName(ND);
    for (const x of ['version-8', 'name-11', 'start-4']) await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(K3(x))}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const s1 = await pasteText(fs.readFileSync(path.join(J3, 'paste-1.txt'), 'utf8'));
    for (const x of ['code-7', 'label-9', 'email-5', 'start-4', 'ip-address-1', 'a-b-c-3']) await acceptIn(K3(x));
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(K3('label-9'))}));`);
    const s2 = await pasteText(fs.readFileSync(path.join(J3, 'paste-2.txt'), 'utf8'));
    await ev(`${HELPERS} click('Merge with…', ${blockAt(1, V8T)}); const d = document.querySelector('[data-testid="dialog-merge"]');
      $$('input[type="radio"]', d).find((x) => x.dataset.thing === ${JSON.stringify(CAPT)}).click(); click('Merge', d);`);
    const notes = await ev(`${HELPERS} return $$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, noteTxt(n).replace(/ Clear decision$/, '')]);`);
    const out = await save();
    const v = out.text ? JSON.parse(out.text) : null;
    check('J-M8-3 (CV-O2, Q-M7-3 option B): in the second reply\'s section, Merge with… on the known th:…version-8 choosing th:…capacity-gb-2 -> the note reads the neutral text (a save made now writes no thing keyed th:…capacity-gb-2); Save SDD writes Version open, as SDD R-S39 says of a carried attribute about the thing merged away',
      s1.startsWith('Validated:') && s2.startsWith('Validated:') && JSON.stringify(notes) === JSON.stringify([[CAPT, PEND(V8T, CAPT)]]) &&
      !out.refused && v && v.open.includes(K3('version-8')) && !v.things.some((t) => t.key === CAPT),
      JSON.stringify({ s1, s2, notes, refused: out.refused, open: v && v.open, things: v && v.things.map((t) => t.key) }));
  } catch (e) { check('J-M8-3 (driver)', false, e.stack || String(e)); }

  // ---------- The J-M8-2 variant made by merges (N-Q2, decided 2026-12-15) ----------
  /** Merge with… on the block `from` of section `i`, choosing `to`. */
  const mergeAt = (i, from, to) => ev(`${HELPERS} click('Merge with…', ${blockAt(i, from)}); const d = document.querySelector('[data-testid="dialog-merge"]');
    $$('input[type="radio"]', d).find((x) => x.dataset.thing === ${JSON.stringify(to)}).click(); click('Merge', d);`);
  const NQ2_STATE = `$$('[data-testid="reply"]').map((g) => ({ h: g.dataset.report.slice(0, 8), blocks: $$('[data-testid="thing"]', g).map((b) => ({ thing: b.dataset.thing,
      own: b.dataset.report === g.dataset.report, known: b.hasAttribute('data-known'), into: b.dataset.mergedInto ?? null, items: $$('[data-testid="item"]', b).map((i) => i.dataset.key),
      intoNote: txt(b.querySelector('[data-testid="merged-into-note"]')), from: $$('[data-testid="merged-from-note"]', b).map(txt),
      notes: $$('[data-testid="merge-note"]', b).map((n) => noteTxt(n)),
      buttons: $$('button', b).filter((x) => !x.closest('[data-testid="item"]') && !x.closest('[data-testid="merge-note"]') && !x.closest('[data-testid="merged-into-note"]') && !x.closest('[data-testid="merged-from-note"]') && !x.closest('[data-testid="structure"]')).map((x) => x.textContent.trim()) })) }))`; // restated 2026-12-19 (UAT-3): structure buttons excluded
  for (const second of [true, false]) {
    const name = second ? 'N-Q2' : 'N-Q2 control';
    await fresh(name);
    try {
      await typeName(ND);
      await rerunInPage('minimal/sdd-thing-ice.jsonld', 'minimal-organization-v2.json', [ORGK]);
      const sA = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-a.txt'), 'utf8'));
      await nextSecond();
      await mergeAt(0, CCT, ORGK);
      await nextSecond();
      await acceptIn(CCK);
      await nextSecond();
      const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-b.txt'), 'utf8'));
      await nextSecond();
      if (second) await mergeAt(1, 't1', ORGK);
      const st = await ev(`${HELPERS} return ${NQ2_STATE};`);
      const hB = st[1] ? st[1].h : '';
      const a = st[0] ? st[0].blocks : [];
      if (second) {
        await ev(`${HELPERS} click('Undo merge', $$('[data-testid="merge-note"]', ${blockAt(0, ORGK)})[0]);`);
        const after = await ev(`${HELPERS} return $$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="reply"]') === $$('[data-testid="reply"]')[1], noteTxt(n)]);`);
        check('N-Q2 (CV-O2, decided 2026-12-15; the J-M8-2 variant made by merges): in A, Merge with… on the known Cost Center thing choosing ot:Organization, Accept Cost Center; in B, Merge with… on t1 choosing ot:Organization -> A shows exactly two blocks, its own t1 (no item) and ot:Organization by its key (data-known, A\'s report) holding Cost Center, the first merge\'s note in the chain\'s neutral text with Clear decision, and the merged-into text with Go to the merge and no other act (Q-M8-12 (i), open: the current behaviour); nothing in A is marked t1 but A\'s own; Clear decision there leaves only B\'s note',
          sA.startsWith('Validated:') && sB.startsWith('Validated:') && st.length === 2 && a.length === 2 && a.filter((b) => b.thing === 't1').length === 1 &&
          a[0].thing === 't1' && a[0].own && !a[0].known && a[0].items.length === 0 && a[0].notes.length === 0 &&
          a[1].thing === ORGK && a[1].known && a[1].own && a[1].into === 't1' && JSON.stringify(a[1].items) === JSON.stringify([CCK]) &&
          JSON.stringify(a[1].notes) === JSON.stringify([PEND(CCT, ORGK)]) /* restated 2026-12-19 (UAT-3): the note's text, Undo merge apart */ &&
          a[1].intoNote === `${ORGK} is merged into t1 of Reply ${hB} and will be saved with it. Go to the merge` && a[1].buttons.length === 0 &&
          st[1].blocks.length === 1 && st[1].blocks[0].thing === 't1' && JSON.stringify(st[1].blocks[0].notes) === JSON.stringify([PEND('t1', ORGK)]) &&
          JSON.stringify(after) === JSON.stringify([[true, PEND('t1', ORGK)]]),
          JSON.stringify({ sA, sB, st, after }));
      } else {
        check('N-Q2 control (no merge in B): A shows its own t1 and ot:Organization by its key holding Cost Center and the first merge\'s note, determined, with its acts',
          sA.startsWith('Validated:') && sB.startsWith('Validated:') && a.length === 2 && a[0].thing === 't1' && a[1].thing === ORGK && a[1].known && a[1].own && a[1].into === null &&
          JSON.stringify(a[1].items) === JSON.stringify([CCK]) && JSON.stringify(a[1].notes) === JSON.stringify([`${CCT} and ${ORGK} will be saved as ${ORGK}.`]) /* restated 2026-12-19 (UAT-3) */ && a[1].buttons.includes('Merge with…'),
          JSON.stringify({ sA, sB, st }));
      }
    } catch (e) { check(`${name} (driver)`, false, e.stack || String(e)); }
  }

  // ---------- The judge's bug report J-M8-5 (2026-12-16): every Go to pointer focuses its target in the section it names ----------
  /** Clicks each Go to link of the page in turn: its kind, its section, the section its note names, and what it focused. */
  const followPointers = async () => {
    const n = await ev(`${HELPERS} return $$('[data-testid="go-to-merge"], [data-testid="go-to-split"], [data-testid="go-to-confirmation"]').length;`);
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push(await ev(`${HELPERS} const l = $$('[data-testid="go-to-merge"], [data-testid="go-to-split"], [data-testid="go-to-confirmation"]')[${i}];
        const names = [...txt(l.parentElement).matchAll(/Reply ([0-9a-f]{8})/g)].map((m) => m[1]).at(-1) ?? null;
        const from = l.closest('[data-testid="reply"]').dataset.report.slice(0, 8);
        window.scrollTo(0, 0); l.click(); const a = document.activeElement; const r = a.getBoundingClientRect();
        const want = { 'go-to-merge': 'merge-note', 'go-to-split': 'thing', 'go-to-confirmation': 'confirmation' }[l.dataset.testid];
        const at = a.closest('[data-testid="reply"]')?.dataset.report.slice(0, 8) ?? null;
        return { kind: l.dataset.testid, from, names, focused: a.dataset.testid || null, at, inView: r.bottom > 0 && r.top < innerHeight,
          ok: names !== null && at === names && a.dataset.testid === want && (want !== 'thing' || a.hasAttribute('data-split-from')) && r.bottom > 0 && r.top < innerHeight };`));
    }
    return out;
  };
  for (const confirm of [true, false]) {
    const name = confirm ? 'J-M8-5' : 'J-M8-5 control';
    await fresh(name);
    try {
      const J5 = path.join(ROOT, 'review', 'proposals', 'prop-008', 'm8', 'j-m8-5');
      const DC = 'ot:Data "Center" 0', SV = 'ot:Server 1', N2 = 'th:at:Server 1/Notes 2';
      await setFile('input[aria-label="Open previous SDD"]', path.join(J5, 'previous.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
      await setFile('input[aria-label="Open schema"]', path.join(J5, 'schema.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
      await typeName(ND);
      for (const k of [DC, 'at:Data "Center" 0/Purchase Date', 'at:Data "Center" 0/a~1b~0c', 'at:Data "Center" 0/Active', 'at:Data "Center" 0/Capacity GB', 'at:Data "Center" 0/Label 🏷',
        'at:Data "Center" 0/a~1b~0c 2', 'at:Data "Center" 0/Version', 'at:Data "Center" 0/Status', 'at:Data "Center" 0/Cost~0Center', SV, 'at:Server 1/Email', 'at:Server 1/Capacity GB 2',
        'at:Data "Center" 0/Owner', 'at:Server 1/Capacity GB 3', 'at:Server 1/Notes 2', 'at:Data "Center" 0/Notes']) await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(k)}));`);
      await ev(`${HELPERS} setVal(document.querySelector('input[aria-label="Lines per batch"]'), '3'); click('Build prompt');`);
      await waitFor("return $$('[data-testid=\"batch\"]').length === 2;", 'two batches');
      const sX = await pasteText(fs.readFileSync(path.join(J5, 'reply-x.txt'), 'utf8'));
      await nextSecond();
      const sY = await pasteText(fs.readFileSync(path.join(J5, 'reply-y.txt'), 'utf8'));
      await nextSecond();
      if (confirm) { await ev(`${HELPERS} click('Confirm assessed', ${blockAt(1, SV)});`); await nextSecond(); }
      await mergeAt(0, N2, DC);
      await nextSecond();
      await mergeAt(1, SV, DC);
      await nextSecond();
      {
        await ev(`${HELPERS} click('Split…', ${blockAt(0, DC)}); const d = document.querySelector('[data-testid="dialog-split"]');
          $$('input[type="checkbox"]', d).find((x) => txt(x.closest('label')).endsWith('a~1b~0c 2')).click(); click('Split', d);`);
      }
      const hs = await ev(`${HELPERS} return $$('[data-testid="reply"]').map((g) => g.dataset.report.slice(0, 8));`);
      const ps = await followPointers();
      const conf = ps.find((p) => p.kind === 'go-to-confirmation');
      const shownIn = await ev(`${HELPERS} return $$('[data-testid="confirmation"]').map((c) => c.closest('[data-testid="reply"]').dataset.report.slice(0, 8));`);
      check(confirm
        ? 'J-M8-5 (CV-O2, Where an act on a thing is made (iii)): Confirm assessed on ot:Server 1 in Y; in X a merge into ot:Data "Center" 0; in Y ot:Server 1 merged with it; in X Split… of it -> the Split from block\'s Go to the confirmation names Y and focuses the confirmation in Y\'s section; every Go to the merge, the split and the confirmation on the page focuses its target in the section its text names'
        : 'J-M8-5 control (the same steps without Confirm assessed): each Go to the merge, in X and in Y, focuses the merge note in the section its text names',
        // Restated 2026-12-20 (the registrar's decision round, Q-M8-7, option A): ot:Data "Center" 0 is a known survivor of
        // merges made in X and in Y, so its confirmation (made in Y, on ot:Server 1) is shown only on Y's block; X's block
        // now says where it is, with its own Go to the confirmation (a fourth pointer). Until this revision X's block,
        // the merge's authoritative block there, showed the confirmation too.
        sX.startsWith('Validated:') && sY.startsWith('Validated:') && hs.length === 2 && ps.length === (confirm ? 4 : 2) && ps.every((p) => p.ok) &&
        (confirm ? conf && conf.from === hs[0] && conf.names === hs[1] && shownIn.length === 1 && shownIn[0] === hs[1] : !conf && shownIn.length === 0),
        JSON.stringify({ sX, sY, hs, ps, shownIn }));
    } catch (e) { check(`${name} (driver)`, false, e.stack || String(e)); }
  }

  // ---------- The judge's bug report J-M8-6 (2026-12-17): a merge takes a known thing's confirmation onto its block ----------
  // Q-M8-12 (ii), placement A2 (kept): the confirmation made in A is shown on the merge's block in B, so the Split from
  // block in B names B, and its Go to the confirmation focuses it there (CV-O2 (iii)). The control (no merge) names A.
  for (const order of ['split-merge', 'merge-split', 'no-merge']) {
    const name = { 'split-merge': 'J-M8-6', 'merge-split': 'J-M8-6 merge first', 'no-merge': 'J-M8-6 control' }[order];
    await fresh(name);
    try {
      const J6 = path.join(ROOT, 'review', 'proposals', 'prop-008', 'm8', 'j-m8-6');
      const L4 = 'th:at:object-type-attribute~1contract-1~1label-4', C1 = 'at:object-type-attribute~1contract-1~1';
      await setFile('input[aria-label="Open previous SDD"]', path.join(J6, 'previous.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
      await setFile('input[aria-label="Open schema"]', path.join(J6, 'schema.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
      await typeName('Name "quoted" \\ back');
      for (const k of ['ot:object-type~1contract-1-1', ...['name-3', 'label-4', 'purchase-date-5', 'ip-address-6', 'email-7', 'serial-number-2'].map((x) => C1 + x)]) await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(k)}));`);
      await ev(`${HELPERS} setVal(document.querySelector('input[aria-label="Lines per batch"]'), '2'); click('Build prompt');`);
      await waitFor("return $$('[data-testid=\"batch\"]').length === 4;", 'four batches');
      const reply = (n) => pasteText(fs.readFileSync(path.join(J6, `reply-${n}.txt`), 'utf8'));
      const sections = () => ev(`${HELPERS} return $$('[data-testid="reply"]').map((g) => g.dataset.report.slice(0, 8));`);
      const st = [];
      for (const n of [1, 2, 3, 4]) st.push(await reply(n));
      for (const k of ['contract-1~1name-3', 'contract-1~1label-4', 'contract-1~1purchase-date-5', 'contract-1~1notes-2-22', 'rack-2~1url-12', 'rack-2~1a-b-c-9', 'rack-2~1cost-center-2-11', 'rack-2~1notes-2-15',
        'rack-2~1a-b-c-2-25', 'hardware-3-3', 'hardware-3~1name-2-17', 'hardware-3~1serial-number-3-20', 'hardware-3~1notes-3-16', 'hardware-3~1email-2-18', 'hardware-3~1email-3-26', 'hardware-3~1label-2-27']) {
        await acceptIn(k === 'hardware-3-3' ? 'ot:object-type~1hardware-3-3' : `at:object-type-attribute~1${k}`);
      }
      const h0 = await sections();
      st.push(await reply(5));
      const hA = (await sections()).find((h) => !h0.includes(h));
      const L4in = (h) => `$$('[data-testid="thing"][data-known]', $$('[data-testid="reply"]').find((g) => g.dataset.report.startsWith(${JSON.stringify(h)}))).find((b) => b.dataset.thing === ${JSON.stringify(L4)})`;
      await nextSecond();
      await ev(`${HELPERS} click('Confirm assessed', ${L4in(hA)});`);
      const h1 = await sections();
      st.push(await reply(6));
      const hB = (await sections()).find((h) => !h1.includes(h));
      st.push(await reply(7), await reply(8));
      const split = async () => { await nextSecond(); await ev(`${HELPERS} click('Split…', ${L4in(hB)}); const d = document.querySelector('[data-testid="dialog-split"]');
        $$('input[type="checkbox"]', d).find((x) => txt(x.closest('label')).startsWith(${JSON.stringify(C1 + 'serial-number-2')})).click(); click('Split', d);`); };
      const merge = async () => { await nextSecond(); await ev(`${HELPERS} click('Merge with…', ${L4in(hB)}); const d = document.querySelector('[data-testid="dialog-merge"]');
        choice(d, 't2').click(); click('Merge', d);`); };
      if (order === 'merge-split') { await merge(); await split(); } else { await split(); if (order !== 'no-merge') await merge(); }
      const confs = await ev(`${HELPERS} return $$('[data-testid="confirmation"]').map((c) => c.closest('[data-testid="reply"]').dataset.report.slice(0, 8));`);
      const ps = await followPointers();
      const fromSplit = ps.filter((p) => p.kind === 'go-to-confirmation' && p.from === hB);
      const where = order === 'no-merge' ? hA : hB;
      check(order === 'no-merge'
        ? 'J-M8-6 control (CV-O2 (iii); no merge): Confirm assessed on the known L4 in A; in B Split… of L4 -> the one confirmation stays in A; every Go to the confirmation, the split block\'s included, names A and focuses it there'
        : `J-M8-6 (CV-O2 (iii); Q-M8-12 (ii) A2): Confirm assessed on the known L4 in A; in B ${order === 'split-merge' ? 'Split… of L4, then Merge with… t2' : 'Merge with… t2, then Split… of L4'} -> the one confirmation is on B's merge block; B's Split from block's Go to the confirmation names B and focuses it there; every Go to on the page focuses its target in the section its text names, and none names A for the confirmation`,
        st.length === 8 && st.every((x) => x.startsWith('Validated:')) && hA && hB && JSON.stringify(confs) === JSON.stringify([where]) &&
        ps.length > 0 && ps.every((p) => p.ok) && fromSplit.length >= 1 && fromSplit.every((p) => p.names === where) &&
        (order === 'no-merge' || !ps.some((p) => p.kind === 'go-to-confirmation' && p.names === hA)),
        JSON.stringify({ st, hA, hB, confs, ps }));
    } catch (e) { check(`${name} (driver)`, false, e.stack || String(e)); }
  }

  // W-PRO8-Δ23: the merge note before and after its survivor is determined, and a relation cleared (V-O1's exception).
  await fresh('W-PRO8-Δ23');
  try {
    await relayMinimal('minimal/proposal-things.txt');
    await typeName(ND);
    const NOTE = `$$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, noteTxt(n).replace(/ Clear decision$/, '')])`;
    const REL = `[${JSON.stringify(NAMEK)}, ${JSON.stringify(CCK)}].map((k) => { const s = item(k).querySelector('select[aria-label="Relation"]'); return s ? (s.disabled ? 'disabled' : txt(s.selectedOptions[0])) : null; })`;
    const CLEARED = `txt(item(${JSON.stringify(CCK)}).querySelector('[data-testid="relation-cleared"]'))`;
    const state = () => ev(`${HELPERS} return { notes: ${NOTE}, rel: ${REL}, cleared: ${CLEARED} };`);
    const P = PEND('t2', 't1'), AS_CC = `t2 and t1 will be saved as ${CCT}.`, AS_ORG = 't2 and t1 will be saved as ot:Organization.';
    await mergeIn('t2', 't1');
    const s1 = await ev(`${HELPERS} return { t2: Boolean(thing('t2')), cc: item(${JSON.stringify(CCK)}).closest('[data-testid="thing"]').dataset.thing };`);
    const st1 = await state();
    await acceptIn(NAMEK);
    const st1b = await state();
    await acceptIn(CCK);
    const st2 = await state();
    const first = await ev(`${HELPERS} const s = item(${JSON.stringify(CCK)}).querySelector('select[aria-label="Relation"]'); const o = s && [...s.options].find((x) => x.value === 'bfo:BFO_0000178');
      return Boolean(o && o.parentElement.tagName === 'OPTGROUP' && o.parentElement === s.querySelector('optgroup'));`);
    await ev(`${HELPERS} setVal(item(${JSON.stringify(CCK)}).querySelector('select[aria-label="Relation"]'), 'bfo:BFO_0000178');`);
    const chosen = await state();
    await acceptIn(ORGK);
    const st3 = await state();
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(ORGK)}));`);
    const st4 = await state();
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(CCK)}));`);
    const st5 = await state();
    const material = await exportOf(`click('Export review details');`);
    const acts = (material.acts || []).map((a) => [a.act, a.key ?? null, a.relation ?? a.decision ?? null]);
    await acceptIn(ORGK);
    await acceptIn(CCK);
    const st6 = await state();
    const out = await save();
    const CLR = `The relation for ${CCK} was cleared: it no longer fits.`;
    check('W-PRO8-Δ23 (1) Merge t2 with t1 -> the undetermined note on t1, no chooser; Accept Name -> unchanged; (2) Accept Cost Center -> saved as th:at:Organization/Cost Center, both choosers No relation; bfo:BFO_0000178 in the first group chosen; (3) Accept ot:Organization -> saved as ot:Organization, no chooser, Cost Center says the relation was cleared; (4) Clear decision -> the choosers back at No relation; (5) the undetermined text; the acts, no act clearing the relation; (6) Save SDD -> minimal/sdd-merged-new.jsonld except at',
      !s1.t2 && s1.cc === 't1' && JSON.stringify(st1) === JSON.stringify({ notes: [['t1', P]], rel: [null, null], cleared: null }) && JSON.stringify(st1b) === JSON.stringify(st1) &&
      JSON.stringify(st2.notes.map((x) => x[1])) === JSON.stringify([AS_CC]) && JSON.stringify(st2.rel) === JSON.stringify(['No relation', 'No relation']) && first &&
      Boolean(chosen.rel[1] && chosen.rel[1].startsWith('bfo:BFO_0000178')) &&
      JSON.stringify(st3) === JSON.stringify({ notes: [['t1', AS_ORG]], rel: [null, null], cleared: CLR }) &&
      JSON.stringify(st4.notes.map((x) => x[1])) === JSON.stringify([AS_CC]) && JSON.stringify(st4.rel) === JSON.stringify(['No relation', 'No relation']) &&
      JSON.stringify(st5.notes.map((x) => x[1])) === JSON.stringify([P]) &&
      JSON.stringify(acts) === JSON.stringify([['merge', null, null], ['decide', NAMEK, 'accept'], ['decide', CCK, 'accept'], ['relation', CCK, 'bfo:BFO_0000178'], ['decide', ORGK, 'accept'], ['clearDecision', ORGK, 'accept'], ['clearDecision', CCK, 'accept']]) &&
      JSON.stringify(st6.notes.map((x) => x[1])) === JSON.stringify([AS_ORG]) &&
      !out.refused && Boolean(out.text) && mask(out.text) === mask(fs.readFileSync(W('minimal/sdd-merged-new.jsonld'), 'utf8')) && mapOf(out.text, CCK).relation === null,
      JSON.stringify({ s1, st1, st1b, st2, first, chosen, st3, st4, st5, acts, st6, refused: out.refused }));
  } catch (e) { check('W-PRO8-Δ23 (driver)', false, e.stack || String(e)); }

  // ---------- The loose scene texts (2026-12-14, the registrar's review of c9204a6, §5): each control absent, present
  // and disabled, or present and enabled, as the restated scenes say ----------
  /** The state of button `name` in item `k` (or in the page when k is null): 'absent', 'disabled' or 'enabled'. */
  const CTL = `const ctl = (k, name) => { const r = k === null ? document : item(k); const b = r && $$('button', r).find((x) => x.textContent.trim() === name); return !b ? 'absent' : b.disabled ? 'disabled' : 'enabled'; };`;
  const ctlOf = (pairs) => ev(`${HELPERS} ${CTL} return ${JSON.stringify(pairs)}.map(([k, n]) => ctl(k, n));`);
  const BULK = `(() => { const b = $$('button').find((x) => x.textContent.trim().startsWith('Accept all')); return b ? [b.textContent.trim(), b.disabled ? 'disabled' : 'enabled'] : null; })()`;
  await fresh('restated W-PRO1-Δ8');
  try {
    await relayMinimal('minimal/proposal-pasted.txt');
    const b0 = await ev(`${HELPERS} return ${BULK};`);
    await setFile('input[aria-label="Open previous SDD"]', W('minimal/sdd-partial.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    const b1 = await ev(`${HELPERS} return ${BULK};`);
    await typeName('Dana');
    const b2 = await ev(`${HELPERS} return ${BULK};`);
    check('restated W-PRO1-Δ8: the bulk control Accept all 3 validated, present and disabled with Your name empty; Accept all 1 validated, still disabled, after the previous SDD; enabled once "Dana" is typed',
      JSON.stringify([b0, b1, b2]) === JSON.stringify([['Accept all 3 validated', 'disabled'], ['Accept all 1 validated', 'disabled'], ['Accept all 1 validated', 'enabled']]), JSON.stringify([b0, b1, b2]));
  } catch (e) { check('restated W-PRO1-Δ8 (driver)', false, e.stack || String(e)); }
  await fresh('restated W-PRO1-Δ9, Δ12 (c)');
  try {
    await setFile('input[aria-label="Open previous SDD"]', W('minimal/sdd.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA('minimal-organization.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    const KEYS3 = [ORGK, NAMEK, CCK];
    const c0 = await ctlOf(KEYS3.flatMap((k) => [[k, 'Reconsider'], [k, 'Accept'], [k, 'Reject']]));
    await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(NAMEK)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st = await pasteText(fs.readFileSync(W('minimal/proposal-name.txt'), 'utf8'));
    const c1 = await ctlOf([[NAMEK, 'Accept'], [NAMEK, 'Reject'], [NAMEK, 'Keep as carried']]);
    const described = await ev(`${HELPERS} return $$('button', item(${JSON.stringify(NAMEK)})).filter((b) => ['Accept', 'Reject'].includes(b.textContent.trim())).every((b) => (b.getAttribute('aria-describedby') || '').split(' ').some((id) => { const d = id && document.getElementById(id); return Boolean(d) && d.dataset.testid === 'name-required' && txt(d) === ${JSON.stringify(NAME_REQUIRED)}; }));`); // restated 2026-12-19 (UAT-3): aria-describedby lists the effect and name-required
    await ev(`${HELPERS} click('Keep as carried', item(${JSON.stringify(NAMEK)}));`);
    const c2 = await ctlOf([[NAMEK, 'Reconsider'], [NAMEK, 'Accept'], [NAMEK, 'Reject']]);
    const t2 = await decisionOf(NAMEK);
    check('restated W-PRO1-Δ9: the 3 carried items with Reconsider present and enabled, Accept and Reject absent; Name reconsidered and covered: Accept and Reject present and disabled (Your name empty), described by the name-required text; restated W-PRO1-Δ12 (c): Keep as carried -> Reconsider present and enabled, Accept and Reject absent',
      st.startsWith('Validated:') && JSON.stringify(c0) === JSON.stringify(Array(3).fill(['enabled', 'absent', 'absent']).flat()) &&
      JSON.stringify(c1) === JSON.stringify(['disabled', 'disabled', 'enabled']) && described &&
      JSON.stringify(c2) === JSON.stringify(['enabled', 'absent', 'absent']) && t2 === 'Accepted by Aaron Damiano',
      JSON.stringify({ st, c0, c1, described, c2, t2 }));
  } catch (e) { check('restated W-PRO1-Δ9, Δ12 (c) (driver)', false, e.stack || String(e)); }
  await fresh('restated W-PRO1-Δ27, W-PRO8-N, W-PRO8-Δ1');
  try {
    await typeName(ND);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const PK = fs.readFileSync(W('minimal/proposal-org-cc-known.txt'), 'utf8');
    await pasteText(PK);
    await acceptIn(ORGK);
    await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(NAMEK)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st27 = await pasteText(PK);
    const cc27 = await ctlOf([[CCK, 'Accept']]);
    await fresh('restated W-PRO8-N');
    await relayMinimal('minimal/proposal-things.txt');
    const rel = await ev(`${HELPERS} return [${JSON.stringify(NAMEK)}, ${JSON.stringify(CCK)}].map((k) => { const s = item(k).querySelector('select[aria-label="Relation"]'); return !s ? 'absent' : s.disabled ? 'disabled' : 'enabled'; });`);
    await fresh('restated W-PRO8-Δ1');
    await relayMinimal('minimal/proposal-thing-ice.txt');
    const conf = await ev(`${HELPERS} ${CTL} return ctl(null, 'Confirm assessed');`);
    check('restated W-PRO1-Δ27: Cost Center covered by R has Accept, present and enabled; restated W-PRO8-N and Δ4: Cost Center\'s Relation chooser present and enabled with Your name empty, Name\'s absent; restated W-PRO8-Δ1: Confirm assessed present and disabled with Your name empty',
      !st27.startsWith('Validated:') && JSON.stringify(cc27) === JSON.stringify(['enabled']) && JSON.stringify(rel) === JSON.stringify(['absent', 'enabled']) && conf === 'disabled',
      JSON.stringify({ st27, cc27, rel, conf }));
  } catch (e) { check('restated W-PRO1-Δ27, W-PRO8-N, W-PRO8-Δ1 (driver)', false, e.stack || String(e)); }

  // ---------- UAT-1, the mapping card (2026-12-18; CV-O2 *The mapping card*, CV-O3 the save preview, related blocks and
  // recovery; RV-O1, RV-O4, V-O1; scenes W-PRO1-Δ32 to Δ37; harness/UI-CONTRACT.md, *UAT-1, the mapping card*) ----------
  const PREVIEW_NOTE = "Preview: worked out with Save's own validation after your last change. Nothing is written, no decision is recorded, and no name or time changes. Save SDD validates again.";
  const RANGE_MSG = (k) => `The range of bfo:BFO_0000176 (continuant part of) does not admit ot:Server, whose referentClass is bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again.`;
  const BSK = 'ot:Blade Server', CBS = 'ct:ot:Blade Server', HDK = 'ot:Hard Drive', CHD = 'ct:ot:Hard Drive', SRV = 'ot:Server';
  const CAUSE = (from) => `"continuant part of" relates continuant to continuant. Server's selected class, process, is not continuant, so "${from} — continuant part of → Server" cannot be saved.`;
  const CARRIED_SRC = 'Carried from the previous SDD: the acceptance by Aaron Damiano, 2026-10-27T18:00:00Z. This is not a new acceptance.';
  const PREV_SRC = 'The acceptance by Aaron Damiano, 2026-10-27T18:00:00Z.';
  const CARRIED_CELL = "The previous SDD's value, carried. This is not a new acceptance.";
  /** Page code: reads a card, an item or a view as the locators give them (texts whitespace-collapsed). */
  const CARD = `
    const section = (sel) => sel === 'carried' ? document.querySelector('[data-testid="carried"]') : $$('[data-testid="reply"]').find((x) => x.dataset.report.startsWith(sel));
    const cardIn = (sec, k) => (sec ? $$('[data-testid="type-card"]', sec).find((c) => c.dataset.key === k) : null) || null;
    const viewIn = (el, k) => (el ? $$('[data-testid="mapping-view"]', el).find((c) => c.dataset.key === k) : null) || null;
    const cellsOf = (el) => $$('[data-testid="value-row"]', el).map((r) => [r.dataset.row, txt(r.querySelector('th')), ...['llm', 'previous', 'selected'].map((c) => {
      const td = r.querySelector('td[data-column="' + c + '"]'); return td ? [txt(td.querySelector('[data-testid="value"]')), txt(td.querySelector('[data-testid="value-source"]'))] : null; })]);
    const headsOf = (el) => { const t = el.querySelector('[data-testid="values"]'); return t ? $$('thead th[data-column]', t).map((x) => [x.dataset.column, txt(x)]) : null; };
    const answersOf = (card) => card && card.querySelector('[data-testid="glance"]') ? $$('[data-testid="answer"]', card.querySelector('[data-testid="glance"]')).map((a) => ({ answer: a.dataset.answer,
      label: txt(a.querySelector('[data-testid="answer-label"]')), recommended: txt(a.querySelector('[data-testid="answer-recommended"]')), selected: txt(a.querySelector('[data-testid="answer-selected"]')),
      source: txt(a.querySelector('[data-testid="value-source"]')), nothing: txt(a.querySelector('[data-testid="answer-nothing"]')), text: txt(a),
      outcome: txt(a.querySelector('[data-testid="outcome-text"]')), link: txt(a.querySelector('[data-testid="outcome-link"]')), note: txt(a.querySelector('[data-testid="preview-note"]')) })) : null;
    const outcomeOf = (el) => { const o = el.querySelector('[data-testid="item-outcome"]'); if (!o) return null; const rec = o.querySelector('[data-testid="recovery"]'); const rel = o.querySelector('[data-testid="related-blocks"]');
      // UI-CONTRACT *The item's outcome* (2026-12-18): the head carries D4's link; recovery's heading is its own text, with
      // step 1 and step 2 as its children; step 2 holds its first sentence, then its options.
      const own = (el) => (el ? [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\\s+/g, ' ').trim() : null);
      const without = (el, sel) => { if (!el) return null; const c = el.cloneNode(true); for (const x of c.querySelectorAll(sel)) x.replaceWith(); return txt(c); };
      const dec = rec && rec.querySelector(':scope > [data-testid="recovery-decide"]');
      return { head: txt(o.querySelector('[data-testid="outcome-head"]')), link: txt(o.querySelector('[data-testid="outcome-link"]')), headLink: Boolean(o.querySelector('[data-testid="outcome-head"] > [data-testid="outcome-link"]')),
        cause: txt(o.querySelector('[data-testid="blocked-cause"]')),
        recovery: rec ? { heading: own(rec), review: txt(rec.querySelector(':scope > [data-testid="recovery-review"]')), link: txt(rec.querySelector('[data-testid="recovery-link"]')),
          decide: without(dec, '[data-testid="recovery-option"]'), options: $$('[data-testid="recovery-option"]', rec).map((x) => [x.dataset.option, txt(x)]),
          inDecide: dec ? $$('[data-testid="recovery-option"]', dec).length : 0 } : null,
        related: rel ? { text: txt(rel), blocks: $$('[data-testid="related-block"]', rel).map((x) => [x.dataset.key, txt(x)]), note: txt(rel.querySelector('[data-testid="related-note"]')) } : null,
        message: txt(o.querySelector('[data-testid="outcome-message"]')), hint: txt(o.querySelector('[data-testid="refusal-hint"]')), note: txt(o.querySelector('[data-testid="preview-note"]')), last: o.lastElementChild ? o.lastElementChild.dataset.testid : null }; };
    const snap = (el) => el && ({ title: txt(el.querySelector('[data-testid="item-title"]')), heads: headsOf(el), cells: cellsOf(el),
      effects: Object.fromEntries($$('[data-testid="effect"]', el).map((x) => [x.dataset.for, txt(x)])),
      line: txt(el.querySelector('[data-testid="relation-line"]')), ends: $$('[data-testid="end-type"]', el).map((x) => [x.dataset.key, txt(x)]),
      controlsHeading: txt(el.querySelector('[data-testid="controls-heading"]')), decision: txt(el.querySelector('[data-testid="decision"]')),
      details: (() => { const d = el.querySelector('[data-testid="item-details"]'); return d ? { open: d.hasAttribute('open'), summary: txt(d.querySelector('summary')), text: txt(d),
        region: Boolean(d.querySelector('[aria-label="From the LLM\\'s reply"]')), rows: $$('[data-testid="problem-row"]', d).map((r) => [r.hasAttribute('data-save-check'), txt(r)]) } : null; })(),
      rowsOutside: $$('[data-testid="problem-row"]', el).filter((r) => !r.closest('[data-testid="item-details"]')).map(txt),
      outcome: outcomeOf(el), pointer: txt(el.querySelector('[data-testid="view-pointer"]')), goControls: txt(el.querySelector('[data-testid="go-to-controls"]')),
      buttons: $$('button', el).map((b) => [b.textContent.trim(), b.disabled ? 'disabled' : 'enabled']), testid: el.dataset.testid });
    const saveRows = () => $$('[data-testid="problem-row"][data-save-check]').map((r) => [r.closest('[data-testid="item"]')?.dataset.key ?? r.closest('[data-testid="thing"]')?.dataset.thing ?? null, txt(r)]);
    const cardMembers = (card) => card ? $$('[data-testid="item"], [data-testid="mapping-view"]', card).map((x) => [x.dataset.testid, x.dataset.key]) : null;
  `;
  const cardState = (code) => ev(`${HELPERS} ${CARD} ${code}`);
  /** W-PRO1-Δ33's steps to state 2; returns what the steps on the way show. */
  async function uatState2() {
    await setFile('input[aria-label="Open previous SDD"]', W('full/sdd.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await typeName(ND);
    const tRec = await timed(`click('Reconsider', item(${JSON.stringify(SRV)}))`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const batch = await ev(`${HELPERS} return $$('[data-testid="batch"]').map((b) => txt(b.querySelector('.hash')));`);
    const status = await pasteText(fs.readFileSync(W('full/proposal-server-ct.txt'), 'utf8'));
    const heading = await ev(`${HELPERS} return $$('[data-testid="reply-heading"]').map(txt);`);
    const tAcc = await acceptIn(SRV);
    const afterAccept = await cardState(`return { rows: saveRows(), details: snap(item(${JSON.stringify(CBS)})).details };`);
    const saved = await save();
    const notice = await refusalState();
    const tRej = await timed(`click('Reject', item(${JSON.stringify(CBS)}))`);
    const tClr = await timed(`click('Clear decision', item(${JSON.stringify(CBS)}))`);
    return { tRec, tAcc, tRej, tClr, batch, status, heading, afterAccept, saved, notice };
  }

  // W-PRO1-Δ16 (restated 2026-12-18 on the registrar's direction for Task S, distinctions 1 and 2; CV-O3): W-PRO1-Δ13 to
  // its first Save SDD. (a) The notice; with the details closed, the readable reason outside them; opened, the one row
  // of the save check; the check report's row on t1's block, outside any details; the link. (b1) The same reply checked
  // again clears the notice; (b2) the state is still refused, so the preview still shows the reason and the row.
  const RECON = 'Reconsidering. The acceptance by Aaron Damiano from the previous SDD is what will be saved unless you decide again.';
  async function d13ToSave() {
    await setFile('input[aria-label="Open previous SDD"]', W('full/sdd.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await typeName(ND);
    await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(SRV)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    await pasteText(fs.readFileSync(W('full/proposal-server-ct.txt'), 'utf8'));
    await acceptIn(SRV);
    return save();
  }
  const D16 = `const it = item(${JSON.stringify(CBS)}); const det = it.querySelector('[data-testid="item-details"]');
    const t1 = thing('t1');
    return { notice: txt(document.querySelector('[data-testid="save-refusal"]')), open: det ? det.hasAttribute('open') : null, outcome: outcomeOf(it),
      saveRows: $$('[data-save-check]').map((r) => [r.closest('[data-testid="item"]')?.dataset.key ?? null, Boolean(r.closest('[data-testid="item-details"]')), txt(r)]),
      t1rows: t1 ? $$('[data-testid="problem-row"]:not([data-save-check])', t1).map((r) => [txt(r).split(' · ')[0], Boolean(r.closest('[data-testid="item-details"]'))]) : null,
      decisions: [${JSON.stringify([SRV, CBS, CHD])}].flat().map((k) => txt(item(k).querySelector('[data-testid="decision"]'))),
      // CV-O3, RV-O1 (ruled 2026-12-18, UAT1-Q5 option A; UI-CONTRACT *Reserved for a refused save*).
      reserved: $$('[data-testid="item-outcome"], [data-testid="answer"], [data-testid="preview-note"], [data-save-check]').filter((x) => txt(x).includes('Nothing was saved')).length };`;
  await fresh('W-PRO1-Δ16');
  try {
    const sv = await d13ToSave();
    const a = await cardState(D16);
    await ev(`${HELPERS} item(${JSON.stringify(CBS)}).querySelector('[data-testid="item-details"] > summary').click();`);
    const opened = await cardState(`const d = item(${JSON.stringify(CBS)}).querySelector('[data-testid="item-details"]'); return { open: d.hasAttribute('open'), rows: $$('[data-save-check]', d).map(txt) };`);
    await ev(`${HELPERS} item(${JSON.stringify(CBS)}).querySelector('[data-testid="item-details"] > summary').click();`);
    const go = await cardState(`window.scrollTo(0, 0); document.querySelector('[data-testid="save-refusal-link"]').click(); const f = document.activeElement; const r = f.getBoundingClientRect();
      return { key: f.dataset.key || null, inView: r.bottom > 0 && r.top < innerHeight, open: Boolean(f.querySelector(':scope > [data-testid="item-review"][open] > * [data-testid="item-details"][open], :scope > [data-testid="item-review"][open] > [data-testid="item-details"][open]') /* restated 2026-12-19 (UAT-3, UI-CONTRACT "The mapping review"): item-details is nested in the opened item-review */) };`);
    const ROW = `E-ACC-RANGE · ${CBS} · relation · bfo:BFO_0000176 · R-S35 — ${RANGE_MSG()}`;
    check('W-PRO1-Δ16 (a) (restated 2026-12-18, Task S distinction 1) refused: the notice; details closed, the outcome outside them reads Save blocked by this containment., the cause and the preview note last; opened, they hold the one save-check row with the notice\'s message; W-CHK-GENERIC on t1, outside any details; decisions unchanged; no outcome, answer, preview note or save-check row holds Nothing was saved (UAT1-Q5 A); the link focuses the item, details open',
      sv.refused && sv.count === 0 && a.notice === `Nothing was saved. ${CBS}: ${RANGE_MSG()} (E-ACC-RANGE; its row is on the item.) Go to ${CBS}` &&
      a.open === false && a.outcome && a.outcome.head === 'Save blocked by this containment.' && a.outcome.cause === CAUSE('Blade Server') && a.outcome.note === PREVIEW_NOTE && a.outcome.last === 'preview-note' &&
      JSON.stringify(a.saveRows) === JSON.stringify([[CBS, true, ROW]]) && opened.open && JSON.stringify(opened.rows) === JSON.stringify([ROW]) &&
      a.t1rows && JSON.stringify(a.t1rows) === JSON.stringify([['W-CHK-GENERIC', false]]) &&
      JSON.stringify(a.decisions) === JSON.stringify(['Accepted by Aaron Damiano', RECON, RECON]) && a.reserved === 0 && go.key === CBS && go.inView && go.open,
      JSON.stringify({ sv, a, opened, go }));
    await ev(`${HELPERS} click('Reject', item(${JSON.stringify(CBS)}));`);
    const rj = await cardState(`return { notice: Boolean(document.querySelector('[data-testid="save-refusal"]')), rows: saveRows().map((r) => r[0]) };`);
    check('W-PRO1-Δ16 (a) Reject ct:ot:Blade Server -> the notice is gone; the one save-check row is now on ct:ot:Hard Drive',
      !rj.notice && JSON.stringify(rj.rows) === JSON.stringify([CHD]), JSON.stringify(rj));
  } catch (e) { check('W-PRO1-Δ16 (a) (driver)', false, e.stack || String(e)); }
  await fresh('W-PRO1-Δ16 (b)');
  try {
    const sv = await d13ToSave();
    await pasteText(fs.readFileSync(W('full/proposal-server-ct.txt'), 'utf8'));
    const b = await cardState(D16);
    check('W-PRO1-Δ16 (b) (restated 2026-12-18, Task S distinction 2) the same reply checked again: (b1) the refused-save notice is gone; (b2) the state is still refused: the outcome on ct:ot:Blade Server and its one save-check row, in its details, remain',
      sv.refused && b.notice === null && b.outcome && b.outcome.head === 'Save blocked by this containment.' && b.outcome.note === PREVIEW_NOTE &&
      b.saveRows.length === 1 && b.saveRows[0][0] === CBS && b.saveRows[0][1] && b.reserved === 0,
      JSON.stringify(b));
  } catch (e) { check('W-PRO1-Δ16 (b) (driver)', false, e.stack || String(e)); }

  // ---------- The judge's bug reports J-M8-7, J-M8-8 and J-M8-9, and S-Q1 to S-Q3 (2026-12-18) ----------
  // Every row of the save check on the page: [section index or null, the block (data-thing, or Split from {id}), known].
  const ROWS_AT = `return $$('[data-save-check]').map((r) => { const b = r.closest('[data-testid="thing"]'); const sec = r.closest('[data-testid="reply"]');
    return [sec ? $$('[data-testid="reply"]').indexOf(sec) : null, b ? (b.dataset.thing ?? 'Split from ' + b.dataset.splitFrom) : null, b ? b.hasAttribute('data-known') : null, txt(r).split(' · ').slice(0, 2).join(' · ')]; });`;
  const FOCUSED = `const f = document.activeElement; const r = f.getBoundingClientRect(); const sec = f.closest('[data-testid="reply"]');
    return { testid: f.dataset.testid || null, block: f.dataset.thing ?? (f.dataset.splitFrom ? 'Split from ' + f.dataset.splitFrom : null), sec: sec ? $$('[data-testid="reply"]').indexOf(sec) : null,
      row: Boolean(f.querySelector('[data-save-check]')), inView: r.bottom > 0 && r.top < innerHeight };`;
  // J-M8-7, S-Q1 (CV-O2 Details; RV-O1; UI-CONTRACT Details): the details' fixed lines, in order, each a detail-line;
  // every {value} a quoted element as the artifact holds it, null as the quoted `null`, an empty cell `—` unquoted.
  const DETAIL_LINES = (k) => `const d = item(${JSON.stringify(k)}).querySelector('[data-testid="item-details"]');
    return $$('[data-testid="detail-line"]', d).map((l) => { const c = l.cloneNode(true); for (const x of c.querySelectorAll('[data-quoted]')) x.replaceWith('');
      return [txt(l), c.textContent.replace(/\\s+/g, ' ').trim(), $$('[data-quoted]', l).filter((x) => !x.parentElement.closest('[data-quoted]')).map(txt)]; });`;
  await fresh('J-M8-7');
  try {
    await setFile('input[aria-label="Open previous SDD"]', W('minimal/sdd-things.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA('minimal-organization-v2.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    const org = await ev(`${HELPERS} ${DETAIL_LINES(ORGK)}`);
    const prev = JSON.parse(fs.readFileSync(W('minimal/sdd-things.jsonld'), 'utf8')).mappings.find((m) => m.key === ORGK);
    const members = ['provenance', 'acceptance'].flatMap((o) => Object.entries(prev[o]).map(([k, v]) => [`Previous SDD ${o}.${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`, `Previous SDD ${o}.${k}:`, [typeof v === 'string' ? v : JSON.stringify(v)]]));
    // A class as `{curie} ({label})`, its CURIE and its label each a quoted element (as everywhere on the page).
    const DICE = ['cco:ont00000853', 'Descriptive Information Content Entity'], ORGC = ['cco:ont00001180', 'Organization'];
    const T2 = ([c, l]) => `${c} (${l})`;
    const want = [['Key: ot:Organization', 'Key:', [ORGK]],
      [`Information classification: LLM recommends — · Previous SDD ${T2(DICE)} · Selected for saving ${T2(DICE)}`, 'Information classification: LLM recommends — · Previous SDD () · Selected for saving ()', [...DICE, ...DICE]],
      [`Describes: LLM recommends — · Previous SDD ${T2(ORGC)} · Selected for saving ${T2(ORGC)}`, 'Describes: LLM recommends — · Previous SDD () · Selected for saving ()', [...ORGC, ...ORGC]], ...members];
    check('J-M8-7 (S-Q1, 2026-12-18; CV-O2 Details, RV-O1) ot:Organization\'s details: Key: {key}; one line per comparison row; then Previous SDD {object}.{member}: {value} for every member of provenance, then acceptance, in the SDD\'s order; each a detail-line, every value quoted (a class: its CURIE and its label each), — unquoted',
      JSON.stringify(org) === JSON.stringify(want), JSON.stringify({ org, want }));
  } catch (e) { check('J-M8-7 (driver)', false, e.stack || String(e)); }
  await fresh('J-M8-7 null');
  try {
    await setFile('input[aria-label="Open schema"]', SCHEMA('minimal-organization.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    await pasteText(fs.readFileSync(W('minimal/proposal-null.txt'), 'utf8'));
    const cc = await ev(`${HELPERS} ${DETAIL_LINES(CCK)}`);
    const ice = cc.find((l) => l[0].startsWith('Information classification:'));
    check('J-M8-7 (S-Q1) a null the reply holds is the quoted value null, not the bare word; Key: {key} first; the reply\'s provenance line; no Previous SDD member line with no previous SDD',
      cc[0] && cc[0][0] === `Key: ${CCK}` && ice && ice[0] === 'Information classification: LLM recommends null · Previous SDD — · Selected for saving —' && JSON.stringify(ice[2]) === JSON.stringify(['null']) &&
      ice[1] === 'Information classification: LLM recommends · Previous SDD — · Selected for saving —' && cc.some((l) => /^Reply [0-9a-f]+ · batch 1\/1 · round 1$/.test(l[0])) && !cc.some((l) => l[0].startsWith('Previous SDD ')),
      JSON.stringify(cc));
  } catch (e) { check('J-M8-7 null (driver)', false, e.stack || String(e)); }
  await fresh('J-M8-7 ends');
  try {
    await setFile('input[aria-label="Open previous SDD"]', W('full/sdd.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    const ct = await ev(`${HELPERS} ${DETAIL_LINES('ct:ot:Blade Server')}`);
    const heads = ct.map((l) => l[0].split(':')[0]);
    check('J-M8-7 (S-Q1) a containment\'s details: Key, then Child, Container and Selector, one line each, values quoted; then the comparison rows; then the previous SDD\'s members',
      JSON.stringify(heads.slice(0, 4)) === JSON.stringify(['Key', 'Child', 'Container', 'Selector']) && ct[1][0] === 'Child: ot:Blade Server' && ct[2][0] === 'Container: ot:Server' &&
      ct.slice(1, 4).every((l) => l[2].length === 1) && ct.slice(4).some((l) => l[0].startsWith('Previous SDD provenance.round: ')) && ct.at(-1)[0].startsWith('Previous SDD acceptance.'),
      JSON.stringify(ct));
  } catch (e) { check('J-M8-7 ends (driver)', false, e.stack || String(e)); }

  // J-M8-8 (RV-O4 and S-Q2, 2026-12-18; CV-O3 Nothing stale; V-O1; UI-CONTRACT One row of the save check): the judge's steps.
  await fresh('J-M8-8');
  try {
    await rerunInPage('minimal/sdd-thing-ice.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const sA = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-a.txt'), 'utf8'));
    await typeName('Aaron Damiano');
    await acceptIn(CCK);
    const r2 = await ev(`${HELPERS} ${ROWS_AT}`);
    const sB = await pasteText(fs.readFileSync(W('minimal/proposal-org-new-cc-ice-b.txt'), 'utf8'));
    const r3 = await ev(`${HELPERS} ${ROWS_AT}`);
    await acceptIn(ORGK);
    const r4 = await ev(`${HELPERS} ${ROWS_AT}`);
    const sv = await save();
    const r5 = await ev(`${HELPERS} ${ROWS_AT}`);
    const go = await ev(`${HELPERS} window.scrollTo(0, 0); const l = document.querySelector('[data-testid="save-refusal-link"]'); if (!l) return {}; l.click(); ${FOCUSED}`);
    const ROW = ['E-ACC-UNCONFIRMED · ' + CCT];
    check('J-M8-8 (S-Q2) the known thing in A and in B, E-ACC-UNCONFIRMED: one row of the save check at every step, on A\'s known block, then on B\'s (the last section; no act names it); refused, the same one row; Go to focuses B\'s known block',
      sA.startsWith('Validated:') && sB.startsWith('Validated:') && JSON.stringify(r2) === JSON.stringify([[0, CCT, true, ...ROW]]) &&
      JSON.stringify(r3) === JSON.stringify([[1, CCT, true, ...ROW]]) && JSON.stringify(r4) === JSON.stringify(r3) && sv.refused && sv.count === 0 && JSON.stringify(r5) === JSON.stringify(r3) &&
      go.testid === 'thing' && go.block === CCT && go.sec === 1 && go.row && go.inView,
      JSON.stringify({ r2, r3, r4, sv, r5, go }));
  } catch (e) { check('J-M8-8 (driver)', false, e.stack || String(e)); }

  // J-M8-9 (RV-O4 and S-Q2, 2026-12-18; CV-O3; V-O1) and S-Q3, in small (session 265's shape): Reject thing on reply A's
  // referent of ot:Laptop; reply B, a different reply naming the same things; Split… of that referent in B.
  await fresh('J-M8-9');
  try {
    await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const A = fs.readFileSync(W('full/proposal-things.txt'), 'utf8');
    const sA = await pasteText(A);
    await typeName('Aaron Damiano');
    await ev(`${HELPERS} click('Reject thing', thing('t5'));`);
    const sB = await pasteText(A.replace('"Witness mapping."', '"Witness mapping, B."'));
    await ev(`${HELPERS} const secs = $$('[data-testid="reply"]'); const t5 = $$('[data-testid="thing"]', secs.at(-1)).find((b) => b.dataset.thing === 't5'); click('Split…', t5);
      const d = document.querySelector('[data-testid="dialog-split"]'); $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === 'at:Laptop/Encrypted').click(); click('Split', d);`);
    const STATE = `const secs = $$('[data-testid="reply"]'); const card = $$('[data-testid="type-card"]').find((c) => c.dataset.key === 'ot:Laptop');
      const out = card ? (answersOf(card) || []).find((a) => a.answer === 'outcome') : null;
      return { secs: secs.length, rows: (() => { ${ROWS_AT} })(), outcomes: $$('[data-testid="item-outcome"]').map((o) => o.closest('[data-testid="item"]').dataset.key), out: out ? [out.outcome, out.link] : null };`;
    const pre = await cardState(STATE);
    const sv = await save();
    const notice = await ev(`${HELPERS} return txt(document.querySelector('[data-testid="save-refusal"]'));`);
    const post = await cardState(STATE);
    const go = await ev(`${HELPERS} window.scrollTo(0, 0); const l = document.querySelector('[data-testid="save-refusal-link"]'); if (!l) return {}; l.click(); ${FOCUSED}`);
    const goCard = await cardState(`window.scrollTo(0, 0); const card = $$('[data-testid="type-card"]').find((c) => c.dataset.key === 'ot:Laptop'); const l = card && card.querySelector('[data-testid="outcome-link"]'); if (!l) return null; l.click(); ${FOCUSED}`);
    const MSG = 'A merge or split names ot:Laptop, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.';
    const where = (st) => JSON.stringify(st.rows) === JSON.stringify([[st.secs - 1, 'Split from t5', false, 'E-ACC-THING-ACT · ot:Laptop']]);
    check('J-M8-9 (S-Q2) E-ACC-THING-ACT on the thing key ot:Laptop: before the press one row of the save check, on the split\'s authoritative Split from block in B; refused, the same one row; Go to ot:Laptop focuses that block',
      sA.startsWith('Validated:') && sB.startsWith('Validated:') && where(pre) && sv.refused && sv.count === 0 && where(post) &&
      notice === `Nothing was saved. ot:Laptop: ${MSG} (E-ACC-THING-ACT; its row is on the thing.) Go to ot:Laptop` &&
      go.testid === 'thing' && go.block === 'Split from t5' && go.row && go.inView,
      JSON.stringify({ pre, sv, notice, post, go }));
    check('S-Q3 (2026-12-18; CV-O3) the refusal names the thing key ot:Laptop, equal to the type\'s key: no item shows an outcome; the card ot:Laptop\'s Save outcome is form (iv), Save is blocked elsewhere…, with Go to ot:Laptop, which focuses the block with the row',
      pre.outcomes.length === 0 && JSON.stringify(pre.out) === JSON.stringify(['Save is blocked elsewhere; nothing is saved until that is decided.', 'Go to ot:Laptop']) &&
      goCard !== null && goCard.testid === 'thing' && goCard.block === 'Split from t5' && goCard.row,
      JSON.stringify({ pre, goCard }));
  } catch (e) { check('J-M8-9 (driver)', false, e.stack || String(e)); }

  // W-PRO1-Δ32 (state 1: a fresh proposal).
  await fresh('W-PRO1-Δ32');
  try {
    await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const batch = await ev(`${HELPERS} return $$('[data-testid="batch"]').map((b) => txt(b.querySelector('.hash')));`);
    const status = await pasteText(fs.readFileSync(W('full/proposal-valid.txt'), 'utf8'));
    const s1 = await cardState(`
      const t7 = thing('t7'); const card = t7 && cardIn(t7, ${JSON.stringify(BSK)});
      const refs = document.querySelector('[data-testid="references"]'); const contained = document.querySelector('[data-testid="contained"]');
      return { heading: txt(document.querySelector('[data-testid="reply-heading"]')), t7class: txt(t7 && t7.querySelector('[data-testid="thing-class"]')),
        title: txt(card && card.querySelector('[data-testid="card-title"]')), contained: txt(card && card.querySelector('[data-testid="card-contained"]')),
        actsNote: txt(card && card.querySelector('[data-testid="thing-acts-note"]')), members: cardMembers(card),
        cbsElsewhere: Boolean((refs && refs.querySelector('[data-key="ct:ot:Blade Server"]')) || (contained && contained.querySelector('[data-key="ct:ot:Blade Server"]'))),
        cardThingButtons: card ? $$('button', card).filter((b) => ['Merge with…', 'Split…', 'Reject thing', 'Confirm assessed'].includes(b.textContent.trim())).length : null,
        t7reject: (() => { const b = t7 && $$(':scope > .acts > button', t7).find((x) => x.textContent.trim() === 'Reject thing'); return b ? (b.disabled ? 'disabled' : 'enabled') : 'absent'; })(),
        answers: answersOf(card), type: snap(item(${JSON.stringify(BSK)})), cont: snap(item(${JSON.stringify(CBS)})), rows: saveRows(),
        views: $$('[data-testid="mapping-view"]').length, cards: $$('[data-testid="type-card"]').length, items: $$('[data-testid="item"]').length,
        typeInCard: Boolean(card && card.contains(item(${JSON.stringify(BSK)}))), cardOrder: card && t7 ? (() => { const it = $$('[data-testid="thing-items"] > [data-testid="item"], .thing-items > [data-testid="item"]', t7)[0]; return !it || Boolean(card.compareDocumentPosition(it) & Node.DOCUMENT_POSITION_FOLLOWING); })() : null };`);
    const promptSha = createHash('sha256').update(fs.readFileSync(W('full/prompt.txt'))).digest('hex').slice(0, 8);
    check('W-PRO1-Δ32 (1) placement: Reply 6060198e; t7 (Computer) holds the type card of ot:Blade Server, headed Blade Server, contained in Server records, with the thing-acts note; the card holds the items ot:Blade Server and ct:ot:Blade Server, in that order, and no view; the containment is under neither References nor Contained types; the card has no thing button; t7\'s Reject thing present and disabled',
      JSON.stringify(batch) === JSON.stringify([promptSha]) && status.startsWith('Validated:') && s1.heading === 'Reply 6060198e · batch 1/1 · round 1' && s1.t7class === 'cco:ont00000420 (Computer)' &&
      s1.title === 'Blade Server' && s1.contained === 'Its records are listed inside Server records.' &&
      s1.actsNote === "The acts on this thing are on its block, above this card; they are not acts on this card's mappings." /* restated 2026-12-19 (UAT-3, UI-CONTRACT: the card's note on thing acts) */ &&
      JSON.stringify(s1.members) === JSON.stringify([['item', BSK], ['item', CBS]]) && !s1.cbsElsewhere && s1.cardThingButtons === 0 && s1.t7reject === 'disabled' && s1.views === 0,
      JSON.stringify({ batch, status, ...s1, answers: undefined, type: undefined, cont: undefined }));
    const A = s1.answers || [];
    const ans = (k) => A.find((a) => a.answer === k) || {};
    check('W-PRO1-Δ32 (2) the five answers in order: recommended in Reply 6060198e and nothing selected; both undecided; the outcome lists both as open, with the preview note',
      JSON.stringify(A.map((a) => [a.answer, a.label])) === JSON.stringify([['classification', 'Information classification'], ['describes', 'Describes'], ['relationship', 'Relationship to Server'], ['decision', 'Current decision'], ['outcome', 'Save outcome']]) &&
      ans('classification').recommended === 'Recommended in Reply 6060198e: Descriptive Information Content Entity' && ans('classification').nothing === 'Nothing selected.' && ans('classification').selected === null &&
      ans('describes').recommended === 'Recommended in Reply 6060198e: Blade Server (Computer)' && ans('describes').nothing === 'Nothing selected.' &&
      ans('relationship').recommended === 'Recommended in Reply 6060198e: Blade Server — continuant part of → Server' && ans('relationship').nothing === 'Nothing selected.' &&
      ans('decision').text === 'Current decision Type mapping: undecided. Containment: undecided.' &&
      ans('outcome').outcome === 'If saved now, the type mapping is listed as open. If saved now, the containment is listed as open.' && ans('outcome').note === PREVIEW_NOTE,
      JSON.stringify(A));
    const ty = s1.type || {};
    check('W-PRO1-Δ32 (3) the type item: title; the three headings; its two rows; Accept and Reject present and disabled with their effect lines; no Clear decision, Keep as carried or Reconsider; details closed with their summary, the key, the CURIEs and the reply\'s region',
      ty.title === 'What a Blade Server record is' && JSON.stringify(ty.heads) === JSON.stringify([['llm', 'LLM recommends'], ['previous', 'Previous SDD'], ['selected', 'Selected for saving']]) &&
      JSON.stringify(ty.cells) === JSON.stringify([
        ['recordClass', 'Information classification', ['Descriptive Information Content Entity', 'Reply 6060198e'], ['No previous SDD is open.', null], ['Nothing selected.', 'Save SDD lists it as open.']],
        ['referent', 'Describes', ['Blade Server (Computer)', 'Reply 6060198e'], ['No previous SDD is open.', null], ['Nothing selected.', 'Save SDD lists it as open.']]]) &&
      ty.controlsHeading === 'Decide this type mapping only' && JSON.stringify(ty.buttons) === JSON.stringify([['Accept', 'disabled'], ['Reject', 'disabled']]) &&
      ty.effects.accept === 'Selects for saving the classification and referent recommended in Reply 6060198e, as your acceptance. Nothing is written until Save SDD, which then also records the thing it describes.' &&
      ty.effects.reject === 'Selects nothing for this type mapping: Save SDD lists it as open. Attributes about the thing it describes must then be decided as well.' &&
      Object.keys(ty.effects).length === 2 && ty.details && !ty.details.open && ty.details.summary === 'Details: keys, terms and provenance' && ty.details.region &&
      ['ot:Blade Server', 'cco:ont00000853 (Descriptive Information Content Entity)', 'cco:ont00000420 (Computer)', 'Witness mapping.'].every((x) => ty.details.text.includes(x)),
      JSON.stringify(ty));
    const ct = s1.cont || {};
    check('W-PRO1-Δ32 (4) the containment item: title; the relation line with both classes recommended; Server\'s class line and Go to ot:Server; the Relation row; Accept and Reject with their effect lines; details; no row of the save check anywhere',
      ct.title === 'Relationship to Server' && ct.line === 'Blade Server (Computer, recommended) — continuant part of (recommended, not selected) → Server (Computer, recommended)' &&
      JSON.stringify(ct.ends) === JSON.stringify([[SRV, "Server's class: Computer, recommended in Reply 6060198e, not selected. Go to ot:Server"]]) &&
      JSON.stringify(ct.cells) === JSON.stringify([['relation', 'Relation', ['continuant part of', 'Reply 6060198e'], ['No previous SDD is open.', null], ['Nothing selected.', 'Save SDD lists it as open.']]]) &&
      ct.controlsHeading === 'Decide this containment only' && JSON.stringify(ct.buttons.filter((b) => b[0] !== 'Go to ot:Server')) === JSON.stringify([['Accept', 'disabled'], ['Reject', 'disabled']]) &&
      ct.effects.accept === 'Selects for saving the relation recommended in Reply 6060198e, continuant part of, as your acceptance. Nothing is written until Save SDD.' &&
      ct.effects.reject === 'Selects nothing for this containment: Save SDD lists it as open.' && ct.details && !ct.details.open &&
      ['ct:ot:Blade Server', 'bfo:BFO_0000176 (continuant part of)', 'ot:Blade Server', 'ot:Server', 'servers.blades'].every((x) => ct.details.text.includes(x)) &&
      s1.rows.length === 0 && s1.typeInCard && s1.cardOrder,
      JSON.stringify(ct) + JSON.stringify(s1.rows));
    await typeName(ND);
    await acceptIn(BSK);
    await acceptIn(CBS);
    const s1b = await cardState(`const card = cardIn(thing('t7'), ${JSON.stringify(BSK)}); return { answers: answersOf(card), type: snap(item(${JSON.stringify(BSK)})), cont: snap(item(${JSON.stringify(CBS)})), rows: saveRows() };`);
    const B = s1b.answers || [];
    const bns = (k) => B.find((a) => a.answer === k) || {};
    const SEL = 'Selected in this session from Reply 6060198e by Aaron Damiano.';
    const dl0 = downloads.length;
    check('W-PRO1-Δ32 (5) after Accept of both: Accepted by Aaron Damiano (kept); selected from Reply 6060198e, no Recommended line; the decision and outcome; the relation line; the selected cells; Clear decision with its effect line; nothing downloaded',
      s1b.type.decision === 'Accepted by Aaron Damiano' && s1b.cont.decision === 'Accepted by Aaron Damiano' &&
      bns('classification').selected === 'Selected: Descriptive Information Content Entity' && bns('classification').source === SEL && bns('classification').recommended === null &&
      bns('relationship').selected === 'Selected: Blade Server — continuant part of → Server' && bns('relationship').source === SEL && bns('relationship').recommended === null &&
      bns('decision').text === 'Current decision Type mapping: selected in this session from Reply 6060198e by Aaron Damiano. Containment: selected in this session from Reply 6060198e by Aaron Damiano.' &&
      bns('outcome').outcome === 'If saved now, the type mapping is recorded as you selected it. If saved now, the containment is recorded as you selected it.' && bns('outcome').note === PREVIEW_NOTE &&
      s1b.cont.line === 'Blade Server (Computer) — continuant part of → Server (Computer, recommended)' &&
      JSON.stringify(s1b.type.cells.map((c) => c[4])) === JSON.stringify([['Descriptive Information Content Entity', SEL], ['Blade Server (Computer)', SEL]]) &&
      JSON.stringify(s1b.cont.cells.map((c) => c[4])) === JSON.stringify([['continuant part of', SEL]]) &&
      s1b.type.effects.clear === 'Undoes your decision in this session: the type mapping is undecided again.' && s1b.cont.effects.clear === 'Undoes your decision in this session: the containment is undecided again.' &&
      s1b.type.buttons.some((b) => b[0] === 'Clear decision' && b[1] === 'enabled') && s1b.rows.length === 0 && downloads.filter((d) => d.step === 'W-PRO1-Δ32').length === 0,
      JSON.stringify(s1b));
    const sv = await save();
    const m = sv.text ? parsed(sv.text) : null;
    const prov = m && mapOf(sv.text, BSK) ? mapOf(sv.text, BSK).provenance.checkReportSha256 : null;
    check('W-PRO1-Δ32 (5) Save SDD -> one download (the preview said it would save): the two mappings with the reply\'s classes and relation, Reply 6060198e\'s provenance and Aaron Damiano; every other key open',
      !sv.refused && m && mapOf(sv.text, BSK).recordClass === 'cco:ont00000853' && mapOf(sv.text, BSK).referentClass === 'cco:ont00000420' && mapOf(sv.text, CBS).relation === 'bfo:BFO_0000176' &&
      prov && prov.startsWith('6060198e') && mapOf(sv.text, CBS).provenance.checkReportSha256 === prov && mapOf(sv.text, BSK).acceptance.by === ND && mapOf(sv.text, CBS).acceptance.by === ND &&
      m.mappings.length === 2 && !m.open.includes(BSK) && !m.open.includes(CBS) && m.open.length === JSON.parse(fs.readFileSync(W('full/skeleton.jsonld'), 'utf8')).slots.length - 2,
      JSON.stringify({ refused: sv.refused, n: m && m.mappings.length, open: m && m.open.length, dl0 }));
  } catch (e) { check('W-PRO1-Δ32 (driver)', false, e.stack || String(e)); }

  // W-PRO1-Δ33 (state 2: a carried acceptance reconsidered and the save blocked), W-PRO1-Δ34 (a), Δ35, Δ36 (a), Δ37 (a).
  await fresh('W-PRO1-Δ33');
  try {
    const w = await uatState2();
    check('W-PRO1-Δ33 to state 2: Reply 8d7ad880; after Accept of ot:Server, before any save, ct:ot:Blade Server holds inside its details a row of the save check (E-ACC-RANGE, W-PRO1-Δ16\'s message); Save SDD -> nothing downloaded, the notice exactly W-PRO1-Δ16\'s',
      w.status.startsWith('Validated:') && JSON.stringify(w.heading) === JSON.stringify(['Reply 8d7ad880 · batch 1/1 · round 1']) &&
      JSON.stringify(w.afterAccept.rows) === JSON.stringify([[CBS, `E-ACC-RANGE · ${CBS} · relation · bfo:BFO_0000176 · R-S35 — ${RANGE_MSG()}`]]) &&
      w.afterAccept.details && w.afterAccept.details.rows.length === 1 && w.afterAccept.details.rows[0][0] === true &&
      w.saved.refused && w.saved.count === 0 && w.notice.notice === `Nothing was saved. ${CBS}: ${RANGE_MSG()} (E-ACC-RANGE; its row is on the item.) Go to ${CBS}` && w.notice.link === `Go to ${CBS}`,
      JSON.stringify(w));
    const s2 = await cardState(`
      const R = section('8d7ad880'), C = section('carried'); const t1 = thing('t1');
      const cBR = cardIn(R, ${JSON.stringify(BSK)}), cHR = cardIn(R, ${JSON.stringify(HDK)}), cBC = cardIn(C, ${JSON.stringify(BSK)}), cHC = cardIn(C, ${JSON.stringify(HDK)}), cS = cardIn(t1, ${JSON.stringify(SRV)});
      const contained = R && R.querySelector('[data-testid="contained"]');
      return { decision: txt(item(${JSON.stringify(CBS)}).querySelector('[data-testid="decision"]')), rows: saveRows(),
        containedHeading: txt(contained && contained.querySelector('h3, h4')), containedCards: contained ? $$('[data-testid="type-card"]', contained).map((c) => c.dataset.key) : null,
        server: cardMembers(cS), bR: cardMembers(cBR), hR: cardMembers(cHR), bC: cardMembers(cBC), hC: cardMembers(cHC),
        refs: R ? $$('[data-testid="references"] [data-testid="item"]', R).map((x) => x.dataset.key) : null,
        ansBR: answersOf(cBR), ansBC: answersOf(cBC), ansS: answersOf(cS), ansHR: answersOf(cHR), ansHC: answersOf(cHC),
        cbs: snap(item(${JSON.stringify(CBS)})), viewB: snap(viewIn(cBR, ${JSON.stringify(BSK)})), viewCbs: snap(viewIn(cBC, ${JSON.stringify(CBS)})),
        chd: snap(item(${JSON.stringify(CHD)})), bs: snap(item(${JSON.stringify(BSK)})),
        // W-PRO1-Δ37 (a), clarified 2026-12-18 (R-Q2): the texts that present a recovery option.
        optionTexts: $$('[data-testid="item-outcome"], [data-testid="answer"][data-answer="outcome"], [data-testid="effect"]').map(txt) };`);
    check('W-PRO1-Δ33 Clear decision restores the carried text; the row is on ct:ot:Blade Server again, and on no other item',
      s2.decision === 'Carried. The acceptance by Aaron Damiano from the previous SDD is what will be saved.' && JSON.stringify(s2.rows) === JSON.stringify([[CBS, `E-ACC-RANGE · ${CBS} · relation · bfo:BFO_0000176 · R-S35 — ${RANGE_MSG()}`]]),
      JSON.stringify([s2.decision, s2.rows]));
    check('W-PRO1-Δ33 (1) placement (D1): t1\'s card of ot:Server with its item; Contained types holds Blade Server then Hard Drive, each its containment\'s item and a view of its type; Carried holds a card of each with the type\'s item and a view of the containment; References holds no containment',
      JSON.stringify(s2.server) === JSON.stringify([['item', SRV]]) && s2.containedHeading === 'Contained types' && JSON.stringify(s2.containedCards) === JSON.stringify([BSK, HDK]) &&
      JSON.stringify(s2.bR) === JSON.stringify([['mapping-view', BSK], ['item', CBS]]) && JSON.stringify(s2.hR) === JSON.stringify([['mapping-view', HDK], ['item', CHD]]) &&
      JSON.stringify(s2.bC) === JSON.stringify([['item', BSK], ['mapping-view', CBS]]) && JSON.stringify(s2.hC) === JSON.stringify([['item', HDK], ['mapping-view', CHD]]) &&
      (s2.refs === null || s2.refs.every((k) => !k.startsWith('ct:'))),
      JSON.stringify({ server: s2.server, containedHeading: s2.containedHeading, containedCards: s2.containedCards, bR: s2.bR, hR: s2.hR, bC: s2.bC, hC: s2.hC, refs: s2.refs }));
    const answersB = (A) => {
      const a = (k) => (A || []).find((x) => x.answer === k) || {};
      return a('classification').selected === 'Selected: Descriptive Information Content Entity' && a('classification').source === CARRIED_SRC && a('classification').recommended === null &&
        a('describes').selected === 'Selected: Blade Server (Computer)' && a('describes').source === CARRIED_SRC &&
        a('relationship').recommended === 'Recommended in Reply 8d7ad880: No relation' && a('relationship').selected === 'Selected: Blade Server — continuant part of → Server' && a('relationship').source === CARRIED_SRC &&
        a('decision').text === 'Current decision Type mapping: carried from the previous SDD. Containment: carried from the previous SDD, reconsidered.' &&
        a('outcome').outcome === `Save blocked by this card's containment. ${CAUSE('Blade Server')}` && a('outcome').note === PREVIEW_NOTE;
    };
    check('W-PRO1-Δ33 (2) the five answers, the same on both cards of ot:Blade Server; no text reads Selected in this session for a Blade Server mapping',
      answersB(s2.ansBR) && answersB(s2.ansBC) && JSON.stringify(s2.ansBR) === JSON.stringify(s2.ansBC) && !JSON.stringify([s2.ansBR, s2.cbs, s2.viewB, s2.viewCbs, s2.bs]).includes('Selected in this session'),
      JSON.stringify([s2.ansBR, s2.ansBC]));
    const c = s2.cbs || {};
    const o = c.outcome || {};
    check('W-PRO1-Δ33 (3) the containment item: the relation line, Server\'s class line and Go to; its Relation row; Accept, Reject, Keep as carried with their effect lines; no Clear decision or Reconsider',
      c.line === 'Blade Server (Computer) — continuant part of → Server (process)' &&
      JSON.stringify(c.ends) === JSON.stringify([[SRV, "Server's class: process, selected in this session from Reply 8d7ad880. The previous SDD has Computer. Go to ot:Server"]]) &&
      JSON.stringify(c.cells) === JSON.stringify([['relation', 'Relation', ['No relation', 'Reply 8d7ad880'], ['continuant part of', PREV_SRC], ['continuant part of', CARRIED_CELL]]]) &&
      c.controlsHeading === 'Decide this containment only' &&
      JSON.stringify(c.buttons.filter((b) => !b[0].startsWith('Go to'))) === JSON.stringify([['Accept', 'enabled'], ['Reject', 'enabled'], ['Keep as carried', 'enabled']]) &&
      c.effects.accept === 'Selects for saving the relation recommended in Reply 8d7ad880, No relation, as your acceptance. It takes the place of the carried value. Choose it only if no relation holds. Nothing is written until Save SDD.' &&
      c.effects.reject === 'Selects nothing for this containment: Save SDD lists it as open. It does not record the carried value.' &&
      c.effects.keep === 'Stops reconsidering: the carried value, with its acceptance, stays selected, and what Save SDD records does not change.' && Object.keys(c.effects).length === 3,
      JSON.stringify(c));
    check('W-PRO1-Δ33 (3) its outcome, in order: blocked by this containment; the cause; What to review; step 1 (Server first, with Clear decision and Go to ot:Server); step 2 with Reject, then Accept No relation as a statement of meaning; Also blocked: Hard Drive\'s relationship to Server; the preview note last; the row in the closed details, none outside',
      o.head === 'Save blocked by this containment.' && o.cause === CAUSE('Blade Server') && o.recovery && o.recovery.heading === 'What to review, in this order:' &&
      o.recovery.review === "1. First, review Server's classification: it is process, selected in this session from Reply 8d7ad880. The previous SDD has Computer. If process is not what you meant, Clear decision on Server's type mapping: it goes back to the previous SDD's Computer, and this relation is checked against that. Go to ot:Server" &&
      o.recovery.link === 'Go to ot:Server' && o.recovery.inDecide === o.recovery.options.length &&
      o.recovery.decide === "2. If Server's class stays process, this containment must be decided again, because \"continuant part of\" cannot hold:" &&
      o.recovery.decide.startsWith("2. If Server's class stays process, this containment must be decided again, because \"continuant part of\" cannot hold:") &&
      JSON.stringify(o.recovery.options) === JSON.stringify([['reject', 'Reject it: nothing is recorded for it, and Save SDD lists it as open for a later decision.'],
        ['accept', "Or Accept Reply 8d7ad880's No relation, but only if you judge that no relation holds between Blade Server and the Server that lists it. That is a statement of meaning, not a way to pass the check."]]) &&
      o.related && o.related.text.startsWith('Also blocked by the same cause:') && JSON.stringify(o.related.blocks) === JSON.stringify([[CHD, "Hard Drive's relationship to Server Go to ct:ot:Hard Drive"]]) &&
      o.related.note === 'Deciding only this containment does not unblock them.' && o.note === PREVIEW_NOTE && o.last === 'preview-note' &&
      c.details && !c.details.open && c.details.rows.length === 1 && c.rowsOutside.length === 0,
      JSON.stringify(o) + JSON.stringify(c.details));
    const v = s2.viewB || {};
    check('W-PRO1-Δ33 (4) the view of ot:Blade Server in Reply 8d7ad880\'s card: its title; the classification row (no reply, the previous acceptance, the carried value); where its controls are, with Go to; no button, decision or details',
      v.testid === 'mapping-view' && v.title === 'What a Blade Server record is' &&
      JSON.stringify(v.cells[0]) === JSON.stringify(['recordClass', 'Information classification', ['No checked reply covers it.', null], ['Descriptive Information Content Entity', PREV_SRC], ['Descriptive Information Content Entity', CARRIED_CELL]]) &&
      v.pointer === 'This type mapping\'s controls are under Carried from the previous SDD.' && v.goControls === 'Go to ot:Blade Server' &&
      v.buttons.length === 0 && v.decision === null && v.details === null,
      JSON.stringify(v));
    const aS = (s2.ansS || []).find((x) => x.answer === 'outcome') || {};
    const hOk = (A) => { const a = (A || []).find((x) => x.answer === 'outcome') || {}; return a.outcome === `Save blocked: this card's containment is blocked by the same cause as ${CBS}.` && a.link === `Go to ${CBS}`; };
    const hd = s2.chd || {};
    const bs = s2.bs || {};
    check('W-PRO1-Δ33 (5) the other cards and items: Server\'s outcome names the containment it blocks; Hard Drive\'s cards and item are blocked by the same cause (no row); the carried ot:Blade Server reads Accepted by Aaron Damiano with Reconsider and its effect line; the view of the containment says where its controls are',
      aS.outcome === `Save blocked: ${CBS} cannot be saved with this type's selected class, process.` && aS.link === `Go to ${CBS}` && aS.note === PREVIEW_NOTE &&
      hOk(s2.ansHR) && hOk(s2.ansHC) && hd.outcome && hd.outcome.head === `Save is also blocked by this containment, by the same cause as ${CBS}. Go to ${CBS}` && hd.outcome.headLink && hd.outcome.link === `Go to ${CBS}` && hd.outcome.note === PREVIEW_NOTE &&
      hd.details && hd.details.rows.length === 0 && bs.decision === 'Accepted by Aaron Damiano' &&
      JSON.stringify(bs.buttons) === JSON.stringify([['Reconsider', 'enabled']]) &&
      bs.effects.reconsider === 'Opens this type mapping for a new decision. Next: build a replacement prompt, then check the reply. Until you decide, the carried value stays selected. The carried references and containments that connect it are reconsidered with it.' &&
      s2.viewCbs && s2.viewCbs.pointer === "This containment's controls are in Reply 8d7ad880." && s2.viewCbs.goControls === `Go to ${CBS}` &&
      JSON.stringify(s2.viewCbs.cells) === JSON.stringify(c.cells) && s2.viewCbs.line === c.line,
      JSON.stringify({ aS, hR: s2.ansHR, hd: hd.outcome, bs: [bs.decision, bs.buttons, bs.effects], viewCbs: s2.viewCbs }));
    check('W-PRO1-Δ37 (a) the step on Server precedes the step on the relation, and Reject precedes Accept No relation; no item outcome, Save outcome answer or effect line says an option passes the check or lets the save through (clarified 2026-12-18, R-Q2)',
      o.recovery && o.recovery.options[0][0] === 'reject' && s2.optionTexts.length > 0 && !s2.optionTexts.some((t) => /passes the check|lets the save through|will pass|would pass/.test(t)),
      JSON.stringify(o.recovery));

    // W-PRO1-Δ35: one item per key; one view each, in the other section; Go to.
    const d35 = await cardState(`
      const count = (k) => $$('[data-testid="item"]').filter((x) => x.dataset.key === k).length;
      const views = (k) => $$('[data-testid="mapping-view"]').filter((x) => x.dataset.key === k).length;
      const viewButtons = $$('[data-testid="mapping-view"] button').map((b) => b.textContent.trim());
      return { items: ${JSON.stringify([BSK, CBS, HDK, CHD, SRV])}.map(count), views: ${JSON.stringify([BSK, CBS, HDK, CHD])}.map(views), viewButtons };`);
    const goFocus = (code) => cardState(`window.scrollTo(0, 0); ${code}; const a = document.activeElement; const r = a.getBoundingClientRect();
      return { testid: a.dataset.testid || null, key: a.dataset.key || null, section: a.closest('[data-testid="reply"]') ? 'reply' : a.closest('[data-testid="carried"]') ? 'carried' : null,
        inView: r.bottom > 0 && r.top < innerHeight, open: Boolean(a.querySelector('[data-testid="item-details"][open]')) };`);
    const n0 = ((await exportOf(`click('Export review details');`)).acts || []).length;
    const g1 = await goFocus(`viewIn(cardIn(section('8d7ad880'), ${JSON.stringify(BSK)}), ${JSON.stringify(BSK)}).querySelector('[data-testid="go-to-controls"]').click()`);
    const g2 = await goFocus(`viewIn(cardIn(section('carried'), ${JSON.stringify(BSK)}), ${JSON.stringify(CBS)}).querySelector('[data-testid="go-to-controls"]').click()`);
    const g3 = await goFocus(`item(${JSON.stringify(CBS)}).querySelector('[data-testid="go-to-type"]').click()`);
    const acts35 = (await exportOf(`click('Export review details');`)).acts || [];
    check('W-PRO1-Δ35 each of the five keys has exactly one item; each of the four, one view; no view holds a button; Go to from each view and from the item focuses the item, in view, with its details open; no click records an act',
      JSON.stringify(d35.items) === JSON.stringify([1, 1, 1, 1, 1]) && JSON.stringify(d35.views) === JSON.stringify([1, 1, 1, 1]) && d35.viewButtons.length === 0 &&
      g1.testid === 'item' && g1.key === BSK && g1.section === 'carried' && g1.inView && g1.open &&
      g2.testid === 'item' && g2.key === CBS && g2.section === 'reply' && g2.inView && g2.open &&
      g3.testid === 'item' && g3.key === SRV && g3.section === 'reply' && g3.inView && g3.open && acts35.length === n0,
      JSON.stringify({ d35, g1, g2, g3, n0, n: acts35.length }));

    // W-PRO1-Δ34 (a): the preview is pure.
    const acts34 = acts35.map((a) => [a.act, a.key, a.decision ?? null, a.by, a.report ? a.report.slice(0, 8) : null]);
    const within34 = within(acts35[0]?.at, w.tRec) && within(acts35[1]?.at, w.tAcc) && within(acts35[2]?.at, w.tRej) && within(acts35[3]?.at, w.tClr);
    const before = await cardState(`return { rows: saveRows(), answers: $$('[data-testid="type-card"]').map((c) => [c.dataset.key, JSON.stringify(answersOf(c))]) };`);
    await pasteText(fs.readFileSync(W('full/proposal-server-ct.txt'), 'utf8'));
    const again = await cardState(`return { rows: saveRows(), answers: $$('[data-testid="type-card"]').map((c) => [c.dataset.key, JSON.stringify(answersOf(c))]), notice: Boolean(document.querySelector('[data-testid="save-refusal"]')) };`);
    const acts34b = (await exportOf(`click('Export review details');`)).acts || [];
    // Clarified 2026-12-18 (R-Q4): the text of every reply and carried section and of save-refusal, and which buttons are
    // present and which disabled, before the first change of Your name and after it is set back.
    const SHOWN = `return { sections: $$('[data-testid="reply"], [data-testid="carried"]').map(txt), refusal: txt(document.querySelector('[data-testid="save-refusal"]')),
      buttons: $$('button').map((b) => [b.textContent.trim(), b.disabled]) };`;
    await nextSecond();
    const shown0 = await cardState(SHOWN);
    await typeName('Erin');
    await typeName(ND);
    const shown1 = await cardState(SHOWN);
    check('W-PRO1-Δ34 (a) the acts are exactly Reconsider, Accept (Reply 8d7ad880), Reject and its Clear decision, each by Aaron Damiano at its click: none for a preview or the refused save; the same reply checked again changes no row or answer, and the acts with it; Your name changed to Erin and back changes no text of a reply or carried section or of save-refusal, and no button present or disabled (clarified 2026-12-18, R-Q4); no download so far but the exports',
      JSON.stringify(acts34) === JSON.stringify([['reconsider', SRV, null, ND, null], ['decide', SRV, 'accept', ND, '8d7ad880'], ['decide', CBS, 'reject', ND, '8d7ad880'], ['clearDecision', CBS, 'reject', ND, null]]) && within34 &&
      JSON.stringify(before.rows) === JSON.stringify(again.rows) && JSON.stringify(before.answers) === JSON.stringify(again.answers) && !again.notice &&
      JSON.stringify(acts34b) === JSON.stringify(acts35) && shown0.sections.length > 1 && JSON.stringify(shown1) === JSON.stringify(shown0) &&
      downloads.filter((d) => d.step === 'W-PRO1-Δ33' && !saves.includes(d.guid)).length === 0,
      JSON.stringify({ acts34, within34, before: before.rows, again: again.rows, n: acts34b.length }));

    // W-PRO1-Δ36 (a): the same cause; Reject Blade Server's containment, then Hard Drive's.
    await nextSecond();
    await ev(`${HELPERS} click('Reject', item(${JSON.stringify(CBS)}));`);
    const s36 = await cardState(`const R = section('8d7ad880'), C = section('carried');
      return { rows: saveRows(), cbs: snap(item(${JSON.stringify(CBS)})), chd: snap(item(${JSON.stringify(CHD)})), bR: answersOf(cardIn(R, ${JSON.stringify(BSK)})), bC: answersOf(cardIn(C, ${JSON.stringify(BSK)})) };`);
    const hdo = (s36.chd && s36.chd.outcome) || {};
    const bOut = (A) => { const a = (A || []).find((x) => x.answer === 'outcome') || {}; return a.outcome === 'Save is blocked elsewhere; nothing is saved until that is decided.' && a.link === `Go to ${CHD}`; };
    check('W-PRO1-Δ36 (a) Reject ct:ot:Blade Server -> its outcome and row are gone; ct:ot:Hard Drive holds the row in its details and its own outcome (cause, the two steps, its No relation option, no Also blocked); Blade Server\'s cards read blocked elsewhere with Go to ct:ot:Hard Drive',
      JSON.stringify(s36.rows) === JSON.stringify([[CHD, `E-ACC-RANGE · ${CHD} · relation · bfo:BFO_0000176 · R-S35 — ${RANGE_MSG()}`]]) && s36.cbs.outcome === null && s36.cbs.details.rows.length === 0 &&
      s36.chd.details.rows.length === 1 && hdo.head === 'Save blocked by this containment.' && hdo.cause === CAUSE('Hard Drive') &&
      hdo.recovery && hdo.recovery.review.startsWith("1. First, review Server's classification") && hdo.recovery.decide.startsWith("2. If Server's class stays process, this containment must be decided again") &&
      hdo.recovery.options.some((x) => x[0] === 'accept' && x[1] === "Or Accept Reply 8d7ad880's No relation, but only if you judge that no relation holds between Hard Drive and the Server that lists it. That is a statement of meaning, not a way to pass the check.") &&
      hdo.recovery.heading === 'What to review, in this order:' && hdo.recovery.inDecide === hdo.recovery.options.length && hdo.recovery.options.length > 0 &&
      hdo.related === null && bOut(s36.bR) && bOut(s36.bC),
      JSON.stringify(s36));
    const sv36 = await save();
    const n36 = await refusalState();
    await ev(`${HELPERS} click('Reject', item(${JSON.stringify(CHD)}));`);
    const after36 = await cardState(`return { rows: saveRows(), outs: $$('[data-testid="type-card"]').map((c) => (answersOf(c).find((a) => a.answer === 'outcome') || {}).outcome) };`);
    const sv36b = await save();
    check('W-PRO1-Δ36 (a) Save SDD -> refused on ct:ot:Hard Drive with its notice; Reject ct:ot:Hard Drive -> no row, every card says If saved now; Save SDD -> full/sdd-server-reconsidered.jsonld except at, with ot:Server accepted at its Accept click (W-PRO1-Δ34 (a))',
      sv36.refused && sv36.count === 0 && n36.notice === `Nothing was saved. ${CHD}: ${RANGE_MSG()} (E-ACC-RANGE; its row is on the item.) Go to ${CHD}` &&
      after36.rows.length === 0 && after36.outs.every((x) => typeof x === 'string' && x.startsWith('If saved now')) &&
      sv36b.text && mask(sv36b.text) === mask(fs.readFileSync(W('full/sdd-server-reconsidered.jsonld'), 'utf8')) && within(mapOf(sv36b.text, SRV).acceptance.at, w.tAcc),
      JSON.stringify({ sv36, n36: n36.notice, after36, at: sv36b.text && mapOf(sv36b.text, SRV).acceptance.at, w: w.tAcc }));
  } catch (e) { check('W-PRO1-Δ33 (driver)', false, e.stack || String(e)); }

  // W-PRO1-Δ37 (a): the type first: Go to ot:Server, Clear decision on it.
  await fresh('W-PRO1-Δ37 (a)');
  try {
    await uatState2();
    const g = await cardState(`window.scrollTo(0, 0); item(${JSON.stringify(CBS)}).querySelector('[data-testid="recovery-link"]').click(); const a = document.activeElement; const r = a.getBoundingClientRect(); return { key: a.dataset.key || null, testid: a.dataset.testid || null, inView: r.bottom > 0 && r.top < innerHeight };`);
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(SRV)}));`);
    const s37 = await cardState(`return { decision: txt(item(${JSON.stringify(SRV)}).querySelector('[data-testid="decision"]')), rows: saveRows(), line: txt(item(${JSON.stringify(CBS)}).querySelector('[data-testid="relation-line"]')),
      outs: [cardIn(section('8d7ad880'), ${JSON.stringify(BSK)}), cardIn(section('carried'), ${JSON.stringify(BSK)})].map((c) => { const a = (answersOf(c) || []).find((x) => x.answer === 'outcome') || {}; return [a.outcome, a.note]; }) };`);
    const sv = await save();
    const prev = fs.readFileSync(W('full/sdd.jsonld'), 'utf8');
    const sameMap = (k) => sv.text && JSON.stringify(mapOf(sv.text, k)) === JSON.stringify(mapOf(prev, k));
    check('W-PRO1-Δ37 (a) Go to ot:Server in step 1 focuses its item; Clear decision on it -> the carried text, no row of the save check, the relation line with Computer, Blade Server\'s cards say recorded as carried; Save SDD -> ot:Server and both containments byte-identical to full/sdd.jsonld\'s',
      g.key === SRV && g.testid === 'item' && g.inView && s37.decision === 'Carried. The acceptance by Aaron Damiano from the previous SDD is what will be saved.' && s37.rows.length === 0 &&
      s37.line === 'Blade Server (Computer) — continuant part of → Server (Computer)' &&
      s37.outs.every(([t, n]) => t === 'If saved now, the type mapping is recorded as carried from the previous SDD. If saved now, the containment is recorded as carried from the previous SDD.' && n === PREVIEW_NOTE) &&
      !sv.refused && sameMap(SRV) && sameMap(CBS) && sameMap(CHD),
      JSON.stringify({ g, s37, refused: sv.refused }));
  } catch (e) { check('W-PRO1-Δ37 (a) (driver)', false, e.stack || String(e)); }

  // W-PRO1-Δ36 (b): Accept Blade Server's containment (No relation), then Hard Drive's.
  await fresh('W-PRO1-Δ36 (b)');
  try {
    await uatState2();
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(CBS)}));`);
    const r1 = await cardState(`return saveRows();`);
    const sv1 = await save();
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(CHD)}));`);
    const r2 = await cardState(`return saveRows();`);
    const sv2 = await save();
    const ok = sv2.text && [CBS, CHD].every((k) => mapOf(sv2.text, k).relation === 'sdd:NoRelation' && mapOf(sv2.text, k).provenance.checkReportSha256.startsWith('8d7ad880') && mapOf(sv2.text, k).acceptance.by === ND) &&
      mapOf(sv2.text, SRV).referentClass === 'bfo:BFO_0000015';
    check('W-PRO1-Δ36 (b) Accept ct:ot:Blade Server (No relation) -> the preview\'s row on ct:ot:Hard Drive, and Save SDD refused there; Accept ct:ot:Hard Drive -> no row; Save SDD -> both containments sdd:NoRelation from Reply 8d7ad880 by Aaron Damiano, ot:Server a process',
      JSON.stringify(r1) === JSON.stringify([[CHD, `E-ACC-RANGE · ${CHD} · relation · bfo:BFO_0000176 · R-S35 — ${RANGE_MSG()}`]]) && sv1.refused && sv1.count === 0 && r2.length === 0 && !sv2.refused && ok,
      JSON.stringify({ r1, sv1, r2, refused: sv2.refused }));
  } catch (e) { check('W-PRO1-Δ36 (b) (driver)', false, e.stack || String(e)); }

  // W-PRO1-Δ37 (b): a reference, with a carried type (W-PRO1-Δ14 to its first Accept).
  await fresh('W-PRO1-Δ37 (b)');
  try {
    const MGR = 'at:Person/Manager', PER = 'ot:Person';
    await setFile('input[aria-label="Open previous SDD"]', W('full/sdd.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(PER)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    await pasteText(fs.readFileSync(W('full/proposal-person-a.txt'), 'utf8'));
    await typeName('Dana');
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(MGR)}));`);
    const s = await cardState(`const card = $$('[data-testid="type-card"]').find((c) => c.dataset.key === ${JSON.stringify(PER)});
      return { rows: saveRows(), m: snap(item(${JSON.stringify(MGR)})), person: answersOf(card), inCard: Boolean(item(${JSON.stringify(MGR)}).closest('[data-testid="type-card"]')), inRefs: Boolean(item(${JSON.stringify(MGR)}).closest('[data-testid="references"]')) };`);
    const o = (s.m && s.m.outcome) || {};
    const pOut = (s.person || []).find((x) => x.answer === 'outcome') || {};
    check('W-PRO1-Δ37 (b) Manager: the save check\'s row in its details; titled as a reference; its outcome: blocked, the cause (precedes, occurrent), What to review, step 1 on Person carried, decide again, Go to ot:Person, step 2 with Reject only; no Accept line, no Reconsider line, no Also blocked; the preview note; ot:Person\'s card names the reference',
      JSON.stringify(s.rows.map((r) => r[0])) === JSON.stringify([MGR]) && s.m.details.rows.length === 1 && s.m.title === 'Manager, a reference to Person' && s.inRefs && !s.inCard &&
      o.head === 'Save blocked by this reference.' && o.cause === '"precedes" relates occurrent to occurrent. Person\'s selected class, Person, is not occurrent, so "Person — precedes → Person" cannot be saved.' &&
      o.recovery && o.recovery.heading === 'What to review, in this order:' &&
      o.recovery.review === "1. First, review Person's classification: it is Person, carried from the previous SDD. If Person is not what you meant, decide Person's type mapping again. Go to ot:Person" &&
      o.recovery.decide.startsWith("2. If Person's class stays Person, this reference must be decided again, because \"precedes\" cannot hold:") &&
      JSON.stringify(o.recovery.options) === JSON.stringify([['reject', 'Reject it: nothing is recorded for it, and Save SDD lists it as open for a later decision.']]) && o.recovery.inDecide === 1 &&
      o.recovery.decide === "2. If Person's class stays Person, this reference must be decided again, because \"precedes\" cannot hold:" &&
      o.related === null && o.note === PREVIEW_NOTE &&
      pOut.outcome === `Save blocked: ${MGR} cannot be saved with this type's selected class, Person.` && pOut.link === `Go to ${MGR}`,
      JSON.stringify(s));
    await pasteText(fs.readFileSync(W('full/proposal-person-b.txt'), 'utf8'));
    await typeName(ND);
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(PER)}));`);
    const r = await cardState(`return saveRows();`);
    const sv = await save();
    check('W-PRO1-Δ37 (b) the rest of W-PRO1-Δ14: after the Accept of ot:Person no row of the save check; Save SDD -> full/sdd-person-two-replies.jsonld except at',
      r.length === 0 && sv.text && mask(sv.text) === mask(fs.readFileSync(W('full/sdd-person-two-replies.jsonld'), 'utf8')), JSON.stringify({ r, refused: sv.refused }));
  } catch (e) { check('W-PRO1-Δ37 (b) (driver)', false, e.stack || String(e)); }

  // ---------- UAT-3, merge clarity (2026-12-19; SDD-operator W-PRO8-Δ24 to Δ30, CV-O2 The planned structure, CV-O3 A merge
  // not ready to save; UI-CONTRACT "UAT-3, merge clarity"). Written from the scenes' text by Claude, an agent, the builder,
  // at the orchestrator's direction for Aaron Damiano. ----------
  const U3T = {
    PLANNED: 'Planned structure: the decisions below do not yet support saving it.',
    SELECTED: 'Structure selected for saving: nothing is written until Save SDD.',
    LEGEND: 'Each line shows which thing a source field describes. It adds no ontology relation.',
    ORG: 'an organizational unit (Organization)',
    CC: 'the cost center an organization is charged to (Organization)',
    STATUS: 'Merge planned: Name and Cost Center will describe the same Organization.',
    NR2: 'This merge is not ready to save. Review the Name and Cost Center mappings, or undo the merge.',
    NRCC: 'This merge is not ready to save. Review the Cost Center mapping, or undo the merge.',
    UNDO: 'Undoes the merge: the two things and their fields are shown apart again. Your Accept and Reject decisions on the fields do not change.',
    PEND: 't2 and t1 are to be merged; the key they will be saved as is not yet determined.',
    THINGACT: 'A merge, split or confirmation of these decisions names no thing of this act in a way R-S39 does not admit.',
    SEL: (n) => `selected for saving by ${n}`,
  };
  /** Page code for these scenes: "in view" is outside every closed <details> (its own <summary> is in view). */
  const U3H = `
    const vis = (el) => { if (!el) return false; let d = el.closest('details:not([open])');
      while (d) { const s = d.querySelector(':scope > summary'); if (!(s && s.contains(el))) return false; d = d.parentElement ? d.parentElement.closest('details:not([open])') : null; }
      return true; };
    const fig = (b) => { const f = b ? b.querySelector(':scope > [data-testid="structure"]') : null; if (!f) return null;
      return { first: b.firstElementChild === f, caption: txt(f.querySelector('[data-testid="structure-caption"]')), legend: txt(f.querySelector('[data-testid="structure-legend"]')),
        merged: txt(f.querySelector('[data-testid="structure-merged"]')), lines: $$('[data-testid="structure-thing-line"]', f).map(txt),
        fields: $$('[data-testid="structure-field"]', f).map((x) => [txt(x.querySelector('[data-testid="structure-field-name"]')), txt(x.querySelector('[data-testid="structure-field-status"]'))]),
        labels: $$('[data-testid="structure-field"]', f).map((x) => x.getAttribute('aria-label')), links: $$('[data-testid="structure-link"]', f).length }; };
    const noteOf = (n) => { if (!n) return null; const u = btn('Undo merge', n); const md = n.querySelector('[data-testid="merge-details"]');
      return { block: n.closest('[data-testid="thing"]')?.dataset.thing ?? null, status: txt(n.querySelector('[data-testid="merge-status"]')), notReady: txt(n.querySelector('[data-testid="merge-not-ready"]')),
        seq: $$('[data-testid="merge-status"], [data-testid="merge-not-ready"], [data-testid="preview-note"], [data-testid="problem-row"], button, [data-testid="effect"]', n).filter(vis).map((x) => x.dataset.testid || x.textContent.trim()),
        undo: u ? !u.disabled : null, undoEffect: txt(n.querySelector('[data-testid="effect"][data-for="undo-merge"]')), clear: Boolean(btn('Clear decision', n)),
        detailsOpen: md ? md.hasAttribute('open') : null, text: noteTxt(n), textInView: vis(n.querySelector('[data-testid="merge-note-text"]')), merged: txt(n.querySelector('[data-testid="merged-thing"]')),
        rows: $$('[data-save-check]', n).map((r) => [txt(r).split(' · ').slice(0, 2).join(' · '), txt(r).includes('R-S39'), vis(r)]) }; };
    const dec = (k) => txt(item(k).querySelector('[data-testid="decision"]'));
    const ctls = (k) => ['Accept', 'Reject'].map((n) => { const b = btn(n, item(k)); return b ? (b.disabled ? 'disabled' : 'enabled') : 'absent'; });
    const viewText = (root) => { const out = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let x;
      while ((x = w.nextNode())) { const el = x.parentElement; if (!el || !vis(el) || el.closest('script, style, [role="dialog"]') || !el.getClientRects().length) continue; out.push(x.textContent); }
      return out.join(' '); };
    const idWords = (t) => (t.match(/\\b(t1|t2|R-S39)\\b|\\bE-ACC-[A-Z-]+/g) || []);
    const focusOf = () => { const a = document.activeElement; return a ? [a.dataset.testid || a.tagName.toLowerCase(), a.closest('[data-testid="thing"]')?.dataset.thing ?? null, a.dataset.key ?? a.closest('[data-testid="item"]')?.dataset.key ?? null, a.textContent.trim().slice(0, 40)] : null; };
    const inPort = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    const typeCard = () => $$('[data-testid="type-card"]').find((c) => c.dataset.key === 'ot:Organization') || null;
    const answer5 = () => { const c = typeCard(); const a = c ? $$('[data-testid="answer"]', c).find((x) => x.dataset.answer === 'outcome') : null;
      return a ? [txt(a.querySelector('[data-testid="outcome-text"]')), txt(a.querySelector('[data-testid="outcome-link"]')), txt(a.querySelector('[data-testid="preview-note"]'))] : null; };
    const U3S = () => ({ things: $$('[data-testid="thing"]').map((b) => b.dataset.thing), t1: fig(thing('t1')), t2: fig(thing('t2')), notes: $$('[data-testid="merge-note"]').map(noteOf),
      dec: ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'].map(dec), saveRows: $$('[data-save-check]').length, notReadyAll: $$('[data-testid="merge-not-ready"]').length,
      planned: $$('[data-testid="merge-status"]').length, answer5: answer5(), focus: focusOf() });
  `;
  const u3 = (code) => ev(`${HELPERS} ${U3H} ${code}`);
  const u3State = () => u3('return U3S();');
  const u3Acts = async () => ((await exportOf(`click('Export review details');`)).acts || []).map((a) => [a.act, a.key ?? null, a.things ? a.things.map((t) => `${(t.report || '').slice(0, 8)}:${t.id ?? t.key}`) : null, a.by, Boolean(a.at)]);
  const u3Open = async (step) => { await fresh(step); await relayMinimal('minimal/proposal-things.txt'); await typeName(ND); };
  const KEYS = { Tab: [9, 'Tab'], Enter: [13, 'Enter', '\r'], ' ': [32, 'Space', ' '], Escape: [27, 'Escape'], ArrowDown: [40, 'ArrowDown'], ArrowRight: [39, 'ArrowRight'] };
  const press = async (key, shift = false) => { const [vk, code, text] = KEYS[key];
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: shift ? 8 : 0, ...(text ? { text } : {}) });
    await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: shift ? 8 : 0 }); };
  /** Presses Tab (or Shift+Tab) until the focused element satisfies `pred` (page code on `a`); the number of presses, or -1. */
  const tabTo = async (pred, shift = false, max = 400) => { for (let i = 1; i <= max; i++) { await press('Tab', shift); if (await ev(`${HELPERS} const a = document.activeElement; return Boolean(a && (${pred}));`)) return i; } return -1; };
  const MERGE_T2 = `click('Merge with…', thing('t2')); const d = document.querySelector('[data-testid="dialog-merge"]'); choice(d, 't1').click(); click('Merge', d);`;

  // W-PRO8-Δ24: two proposed things before a merge.
  try {
    await u3Open('W-PRO8-Δ24');
    const s0 = await u3State();
    const blk = await u3(`return ['t1', 't2'].map((id) => { const b = thing(id); const d = b.querySelector(':scope > [data-testid="thing-details"]');
      return { open: d.hasAttribute('open'), summary: txt(d.querySelector(':scope > summary')), id: txt(d.querySelector('[data-testid="thing-id"]')), cls: txt(d.querySelector('[data-testid="thing-class"]')),
        region: Boolean(d.querySelector('[aria-label="From the LLM\\'s reply"] [data-testid="thing-label"]')), idsInView: $$('[data-testid="thing-id"], [data-testid="thing-class"]', b).filter(vis).length,
        words: idWords(viewText(b)), curies: (viewText(b).match(/cco:ont\\d+/g) || []).length }; });`);
    const card = await u3(`const c = typeCard(); return c ? { answers: $$('[data-testid="answer"]', c).filter(vis).map((a) => a.dataset.answer), a4: txt($$('[data-testid="answer"]', c).find((a) => a.dataset.answer === 'decision')), note: txt(c.querySelector('[data-testid="thing-acts-note"]')) } : null;`);
    const items = await u3(`return $$('[data-testid="item"]').map((it) => { const r = it.querySelector('[data-testid="item-review"]');
      return [it.dataset.key, r && !r.hasAttribute('open'), vis(it.querySelector('[data-testid="item-title"]')), vis(it.querySelector('[data-testid="decision"]')), dec(it.dataset.key), ctls(it.dataset.key).join(),
        $$('[data-testid="values"], [data-testid="effect"]', it).filter(vis).length, ['Accept', 'Reject'].every((n) => vis(btn(n, it)))]; });`);
    await u3(`$$('[data-testid="structure-field"]', thing('t1')).find((x) => x.dataset.key === ${JSON.stringify(NAMEK)}).click();`);
    const nameOpen = await u3(`const it = item(${JSON.stringify(NAMEK)}); return { open: it.querySelector('[data-testid="item-review"]').hasAttribute('open'), focus: document.activeElement === it, inPort: inPort(it),
      values: vis(it.querySelector('[data-testid="values"]')), effects: $$('[data-testid="effect"]', it).filter(vis).length };`);
    await u3(`thing('t2').querySelector('[data-testid="structure-thing"]').click();`);
    const t2Open = await u3(`const d = thing('t2').querySelector(':scope > [data-testid="thing-details"]'); return { open: d.hasAttribute('open'), focus: d.contains(document.activeElement) };`);
    const acts = await u3Acts();
    check('W-PRO8-Δ24 two proposed things before a merge: each block begins with its structure, its thing node and one field node, undecided, the planned caption and the legend; no merge note; the field nodes\' accessible names; the details closed with id, class and the LLM\'s region, no id or CURIE in view; answer 4 and the thing-acts note; every review closed with title, decision, Accept and Reject in view; the field node opens and focuses Name\'s review; the thing node opens and focuses t2\'s details; no act',
      JSON.stringify(s0.things) === JSON.stringify(['t1', 't2']) && s0.t1 && s0.t2 && s0.t1.first && s0.t2.first &&
      JSON.stringify(s0.t1.lines) === JSON.stringify([U3T.ORG]) && JSON.stringify(s0.t1.fields) === JSON.stringify([['Name', 'undecided']]) && s0.t1.links === 1 && s0.t1.merged === null &&
      JSON.stringify(s0.t2.lines) === JSON.stringify([U3T.CC]) && JSON.stringify(s0.t2.fields) === JSON.stringify([['Cost Center', 'undecided']]) && s0.t2.links === 1 &&
      [s0.t1, s0.t2].every((f) => f.caption === U3T.PLANNED && f.legend === U3T.LEGEND) && s0.notes.length === 0 &&
      JSON.stringify(s0.t1.labels) === JSON.stringify([`Name: undecided. Describes ${U3T.ORG}.`]) && JSON.stringify(s0.t2.labels) === JSON.stringify([`Cost Center: undecided. Describes ${U3T.CC}.`]) &&
      blk.every((b) => !b.open && b.summary === 'Details: keys, terms and provenance' && b.cls === 'cco:ont00001180 (Organization)' && b.region && b.idsInView === 0 && b.words.length === 0 && b.curies === 0) &&
      blk[0].id === 't1' && blk[1].id === 't2' &&
      /* "its five answers": answers 1, 2, 4 and 5 here (answer 3, the relationship, is shown only with a containment: UAT3-B3) */
      card && JSON.stringify(card.answers) === JSON.stringify(['classification', 'describes', 'decision', 'outcome']) && card.a4 && card.a4.endsWith('Type mapping: undecided.') && card.note === "The acts on this thing are on its block, above this card; they are not acts on this card's mappings." &&
      items.length === 3 && items.every(([, closed, title, decision, d, c, inView, buttons]) => closed && title && decision && d === '' && c === 'enabled,enabled' && inView === 0 && buttons) &&
      nameOpen.open && nameOpen.focus && nameOpen.inPort && nameOpen.values && nameOpen.effects >= 2 && t2Open.open && t2Open.focus && acts.length === 0,
      JSON.stringify({ s0, blk, card, items, nameOpen, t2Open, acts }));
  } catch (e) { check('W-PRO8-Δ24 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ25: the Merge dialog says what a merge does; Cancel and Escape record nothing.
  try {
    await u3Open('W-PRO8-Δ25');
    const s0 = await u3State();
    const h8 = await ev(`return document.querySelector('[data-testid="reply"]').dataset.report.slice(0, 8);`);
    await u3(`click('Merge with…', thing('t2'));`);
    const DLG = `const d = document.querySelector('[data-testid="dialog-merge"]'); if (!d) return null;
      const lb = d.getAttribute('aria-labelledby'); const md = d.querySelector('[data-testid="dialog-merge-details"]');
      const outside = (() => { const out = []; const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) { if (!x.parentElement.closest('[data-testid="dialog-merge-details"]')) out.push(x.textContent); } return out.join(' '); })();`;
    const d0 = await u3(`${DLG} return { role: d.getAttribute('role'), name: d.getAttribute('aria-label') || (lb ? txt(document.getElementById(lb)) : null), intro: txt(d.querySelector('[data-testid="dialog-merge-intro"]')),
      noAccept: txt(d.querySelector('[data-testid="dialog-merge-no-accept"]')), choices: $$('[data-testid="merge-choice"]', d).map((c) => { const r = c.querySelector('input[type="radio"]');
        return [r && r.dataset.thing, r && r.dataset.report ? r.dataset.report.slice(0, 8) : null, txt(c.querySelector('[data-testid="choice-thing"]')), txt(c.querySelector('[data-testid="choice-fields"]')),
          Boolean(c.querySelector('[data-testid="choice-reply"]')), Boolean(c.querySelector('[data-testid="thing-known"]'))]; }),
      effect: txt(d.querySelector('[data-testid="dialog-merge-effect"]')), detailsOpen: md ? md.hasAttribute('open') : null, lines: md ? $$('[data-testid="detail-line"]', md).map(txt) : null, words: idWords(outside) };`);
    await u3(`choice(document.querySelector('[data-testid="dialog-merge"]'), 't1').click();`);
    const effect = await u3(`return txt(document.querySelector('[data-testid="dialog-merge-effect"]'));`);
    await u3(`click('Cancel', document.querySelector('[data-testid="dialog-merge"]'));`);
    const c1 = await u3(`return { dialog: Boolean(document.querySelector('[data-testid="dialog-merge"]')), focus: focusOf(), s: U3S() };`);
    await u3(`click('Merge with…', thing('t2'));`);
    await u3(`choice(document.querySelector('[data-testid="dialog-merge"]'), 't1').click();`);
    await press('Escape');
    const c2 = await u3(`return { dialog: Boolean(document.querySelector('[data-testid="dialog-merge"]')), focus: focusOf(), s: U3S() };`);
    const acts = await u3Acts();
    const same = (s) => JSON.stringify([s.things, s.t1, s.t2, s.notes]) === JSON.stringify([s0.things, s0.t1, s0.t2, s0.notes]);
    check('W-PRO8-Δ25 Merge with… on t2: the dialog named Merge … with, the intro and Merging accepts no mapping; one choice, t1 by label and fields, no In Reply and no Known; ids in closed details only; selecting says what the merge means; Cancel and Escape close it with focus on t2\'s Merge with…, nothing changed; no act',
      d0 && d0.role === 'dialog' && d0.name === `Merge ${U3T.CC} with` && d0.intro === 'Merge only if both are the same thing. Sharing a class alone does not make two things the same thing.' &&
      d0.noAccept === 'Merging accepts no mapping. You still decide each field on its own.' && JSON.stringify(d0.choices) === JSON.stringify([['t1', h8, U3T.ORG, 'Fields: Name', false, false]]) &&
      d0.effect === null && d0.detailsOpen === false && JSON.stringify(d0.lines) === JSON.stringify([`This thing: t2 of Reply ${h8}`, `Choice 1: t1 of Reply ${h8}`]) && d0.words.length === 0 &&
      effect === `Merging says that ${U3T.CC} and ${U3T.ORG} are the same thing. Name and Cost Center will then describe one thing.` &&
      !c1.dialog && c1.focus[0] === 'BUTTON'.toLowerCase() && c1.focus[1] === 't2' && c1.focus[3] === 'Merge with…' && same(c1.s) &&
      !c2.dialog && c2.focus[1] === 't2' && c2.focus[3] === 'Merge with…' && same(c2.s) && acts.length === 0,
      JSON.stringify({ d0, effect, c1, c2, acts }));
  } catch (e) { check('W-PRO8-Δ25 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ26: one planned thing after the merge; merging accepts nothing; no identifier needed.
  try {
    await u3Open('W-PRO8-Δ26');
    const h8 = await ev(`return document.querySelector('[data-testid="reply"]').dataset.report.slice(0, 8);`);
    await u3(MERGE_T2);
    const s = await u3State();
    const ctl = await u3(`return ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'].map((k) => ctls(k).join());`);
    const words = await u3(`return idWords(viewText(document.body));`);
    const a4 = await u3(`return txt($$('[data-testid="answer"]', typeCard()).find((a) => a.dataset.answer === 'decision'));`);
    const acts = await u3Acts();
    await u3(`window.scrollTo(0, 0); $$('[data-testid="answer"]', typeCard()).find((x) => x.dataset.answer === 'outcome').querySelector('[data-testid="outcome-link"]').click();`);
    const go = await u3(`const n = document.querySelector('[data-testid="merge-note"]'); return [document.activeElement === n, inPort(n)];`);
    const n = s.notes[0] || {};
    check('W-PRO8-Δ26 Merge: t2\'s block gone, the note focused; One planned thing with both things and Name then Cost Center, undecided, planned; the note: the status, not ready (Name and Cost Center), the preview note, Undo merge with its effect, no Clear decision; its closed details hold the text, t2 and the row (E-ACC-THING-ACT, —, R-S39), the page\'s only row; answer 5 not ready with Go to the merge; no decision, answer 4 undecided, Accept and Reject enabled; one act, the Merge; no id or code in view; Go to the merge focuses the note',
      JSON.stringify(s.things) === JSON.stringify(['t1']) && JSON.stringify(s.focus.slice(0, 2)) === JSON.stringify(['merge-note', 't1']) &&
      s.t1.merged === 'One planned thing:' && JSON.stringify(s.t1.lines) === JSON.stringify([U3T.ORG, U3T.CC]) && JSON.stringify(s.t1.fields) === JSON.stringify([['Name', 'undecided'], ['Cost Center', 'undecided']]) &&
      s.t1.links === 2 && s.t1.caption === U3T.PLANNED && s.notes.length === 1 && n.block === 't1' &&
      JSON.stringify(n.seq) === JSON.stringify(['merge-status', 'merge-not-ready', 'preview-note', 'Undo merge', 'effect']) && n.status === U3T.STATUS && n.notReady === U3T.NR2 && n.undo === true && n.undoEffect === U3T.UNDO && !n.clear &&
      n.detailsOpen === false && n.text === U3T.PEND && !n.textInView && n.merged && n.merged.includes('t2') && n.merged.includes('cco:ont00001180 (Organization)') && n.merged.includes('the cost center an organization is charged to') &&
      JSON.stringify(n.rows) === JSON.stringify([['E-ACC-THING-ACT · —', true, false]]) && s.saveRows === 1 &&
      JSON.stringify(s.answer5) === JSON.stringify([U3T.NR2, 'Go to the merge', PREVIEW_NOTE]) &&
      JSON.stringify(s.dec) === JSON.stringify(['', '', '']) && a4 && a4.endsWith('Type mapping: undecided.') && ctl.every((c) => c === 'enabled,enabled') &&
      JSON.stringify(acts) === JSON.stringify([['merge', null, [`${h8}:t2`, `${h8}:t1`], ND, true]]) && words.length === 0 && go[0] && go[1],
      JSON.stringify({ s, ctl, words, a4, acts, go }));
  } catch (e) { check('W-PRO8-Δ26 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ27: reviewing the fields updates the structure and the save status as the save does.
  try {
    await u3Open('W-PRO8-Δ27');
    await u3(MERGE_T2);
    await acceptIn(NAMEK);
    const s1 = await u3State();
    await acceptIn(CCK);
    const s2 = await u3State();
    await ev(`${HELPERS} click('Reject', item(${JSON.stringify(CCK)}));`);
    const s3 = await u3State();
    const out = await save();
    const notice = await u3(`const r = document.querySelector('[data-testid="save-refusal"]'); if (!r) return null; const d = r.querySelector('[data-testid="save-refusal-details"]');
      const c = r.cloneNode(true); for (const x of c.querySelectorAll('[data-testid="save-refusal-details"]')) x.remove();
      return { head: txt(c), link: txt(r.querySelector('[data-testid="save-refusal-link"]')), open: d ? d.hasAttribute('open') : null, summary: d ? txt(d.querySelector('summary')) : null,
        diag: txt(r.querySelector('[data-testid="save-refusal-diagnostic"]')), dec: [${JSON.stringify(NAMEK)}, ${JSON.stringify(CCK)}].map(dec), note: noteOf(document.querySelector('[data-testid="merge-note"]')) };`);
    const acts3 = await u3Acts();
    const go = await goToState();
    await acceptIn(CCK);
    const s4 = await u3State();
    const notice4 = await ev(`return Boolean(document.querySelector('[data-testid="save-refusal"]'));`);
    const out4 = await save();
    const v = out4.text ? JSON.parse(out4.text) : null;
    const n1 = s1.notes[0] || {}, n2 = s2.notes[0] || {}, n3 = s3.notes[0] || {};
    const fig2 = s2.t1 || s2.t2 || {};
    // Restated 2026-12-19 on UAT3-B1, settled (CV-O2 Order; the restated W-PRO8-Δ27): whichever block shows the merge
    // in (2) (Q-M8-2, unruled: the page shows it on t2's, the survivor's), the node reads t1's line then t2's, the
    // field nodes Name then Cost Center, and the status is unchanged.
    check('W-PRO8-Δ27 (1) Accept Name -> Name selected for saving, Cost Center undecided; planned; not ready names Cost Center only, the row still in the details, the note\'s text unchanged',
      JSON.stringify(s1.t1.fields) === JSON.stringify([['Name', U3T.SEL(ND)], ['Cost Center', 'undecided']]) && s1.t1.caption === U3T.PLANNED && n1.notReady === U3T.NRCC &&
      JSON.stringify(n1.rows) === JSON.stringify([['E-ACC-THING-ACT · —', true, false]]) && n1.text === U3T.PEND && n1.status === U3T.STATUS,
      JSON.stringify(s1));
    check('W-PRO8-Δ27 (2) Accept Cost Center -> both selected for saving, Name then Cost Center; the node One planned thing: t1\'s line then t2\'s; no not-ready text and no row of the save check; Structure selected for saving; the merge status unchanged; the note\'s text t2 and t1 will be saved as th:at:Organization/Cost Center.; answer 5 the type mapping listed as open, the preview note',
      JSON.stringify(fig2.fields) === JSON.stringify([['Name', U3T.SEL(ND)], ['Cost Center', U3T.SEL(ND)]]) && fig2.merged === 'One planned thing:' && JSON.stringify(fig2.lines) === JSON.stringify([U3T.ORG, U3T.CC]) &&
      JSON.stringify(fig2.labels) === JSON.stringify([`Name: ${U3T.SEL(ND)}. Describes ${U3T.ORG}.`, `Cost Center: ${U3T.SEL(ND)}. Describes ${U3T.ORG}.`]) &&
      s2.notReadyAll === 0 && s2.saveRows === 0 && fig2.caption === U3T.SELECTED &&
      n2.text === `t2 and t1 will be saved as ${CCT}.` && n2.status === U3T.STATUS && n2.status === n1.status &&
      JSON.stringify(s2.answer5) === JSON.stringify(['If saved now, the type mapping is listed as open.', null, PREVIEW_NOTE]),
      JSON.stringify(s2));
    check('W-PRO8-Δ27 (3) Reject Cost Center -> rejected by; planned; not ready names Cost Center, the row in the details, on t1\'s block; Save SDD -> nothing downloaded; the notice, Go to the merge, the closed diagnostic details; decisions kept; the acts Merge, Accept Name, Accept, Reject Cost Center; Go to the merge focuses the note',
      JSON.stringify(s3.t1.fields) === JSON.stringify([['Name', U3T.SEL(ND)], ['Cost Center', `rejected by ${ND}`]]) && s3.t1.caption === U3T.PLANNED && n3.notReady === U3T.NRCC && n3.block === 't1' &&
      JSON.stringify(n3.rows) === JSON.stringify([['E-ACC-THING-ACT · —', true, false]]) && n3.status === U3T.STATUS &&
      out.refused && out.count === 0 && notice && notice.head === `Nothing was saved. ${U3T.NRCC} Go to the merge` && notice.link === 'Go to the merge' && notice.open === false &&
      notice.summary === "Details: the save check's diagnostic" && notice.diag === `${U3T.THINGACT} (E-ACC-THING-ACT; its row is on the merge.)` &&
      JSON.stringify(notice.dec) === JSON.stringify([`Accepted by ${ND}`, `Rejected by ${ND}`]) && notice.note && notice.note.block === 't1' &&
      JSON.stringify(acts3.map((a) => [a[0], a[1]])) === JSON.stringify([['merge', null], ['decide', NAMEK], ['decide', CCK], ['decide', CCK]]) && go.testid === 'merge-note' && go.inView,
      JSON.stringify({ s3, out, notice, acts3, go }));
    check('W-PRO8-Δ27 (4) Accept Cost Center -> the notice gone, the page as in (2); Save SDD -> one thing th:at:Organization/Cost Center with its label, Name and Cost Center about it, open ot:Organization',
      !notice4 && JSON.stringify([s4.t1, s4.t2, s4.notes, s4.answer5, s4.saveRows]) === JSON.stringify([s2.t1, s2.t2, s2.notes, s2.answer5, s2.saveRows]) && !out4.refused && v &&
      JSON.stringify(v.things.map((t) => [t.key, t.label])) === JSON.stringify([[CCT, 'the cost center an organization is charged to']]) &&
      JSON.stringify(v.mappings.map((m) => [m.key, m.about]).sort()) === JSON.stringify([[CCK, CCT], [NAMEK, CCT]]) && JSON.stringify(v.open) === JSON.stringify([ORGK]),
      JSON.stringify({ s4, refused: out4.refused, things: v && v.things, mappings: v && v.mappings.map((m) => [m.key, m.about]), open: v && v.open }));
  } catch (e) { check('W-PRO8-Δ27 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ28: Undo merge is the merge's Clear decision.
  try {
    await u3Open('W-PRO8-Δ28 (a)');
    await u3(MERGE_T2);
    await acceptIn(NAMEK);
    await ev(`${HELPERS} click('Reject', item(${JSON.stringify(CCK)}));`);
    await u3(`click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const s = await u3State();
    const texts = await u3(`const t = viewText(document.body); return [t.includes('Merge planned:'), t.includes('This merge is not ready to save.')];`);
    const acts = await u3Acts();
    check('W-PRO8-Δ28 (a) Accept Name, Reject Cost Center, Undo merge -> no merge note or its texts; t2\'s block back with Cost Center rejected by; t1\'s Name selected for saving; the decisions kept; t1\'s thing node focused; the acts Merge, Accept, Reject, the Clear decision of the Merge',
      s.notes.length === 0 && s.planned === 0 && s.notReadyAll === 0 && JSON.stringify(texts) === JSON.stringify([false, false]) && JSON.stringify(s.things) === JSON.stringify(['t1', 't2']) &&
      JSON.stringify(s.t2.lines) === JSON.stringify([U3T.CC]) && JSON.stringify(s.t2.fields) === JSON.stringify([['Cost Center', `rejected by ${ND}`]]) &&
      JSON.stringify(s.t1.fields) === JSON.stringify([['Name', U3T.SEL(ND)]]) && JSON.stringify(s.dec.slice(1)) === JSON.stringify([`Accepted by ${ND}`, `Rejected by ${ND}`]) &&
      JSON.stringify(s.focus.slice(0, 2)) === JSON.stringify(['structure-thing', 't1']) &&
      JSON.stringify(acts.map((a) => [a[0], a[1], a[3], a[4]])) === JSON.stringify([['merge', null, ND, true], ['decide', NAMEK, ND, true], ['decide', CCK, ND, true], ['clearMerge', null, ND, true]]) && /* the merge's Clear decision is exported as clearMerge, as before (V-O1) */
      JSON.stringify(acts[3][2]) === JSON.stringify(acts[0][2]),
      JSON.stringify({ s, texts, acts }));
    await u3Open('W-PRO8-Δ28 (b)');
    await u3(MERGE_T2);
    await typeName('');
    const u = await u3(`const b = btn('Undo merge', document.querySelector('[data-testid="merge-note"]')); return b ? !b.disabled : null;`);
    await u3(`click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const back = await u3(`return Boolean(thing('t2'));`);
    const actsB = await u3Acts();
    check('W-PRO8-Δ28 (b) Your name empty -> Undo merge present and enabled; pressed, t2\'s block is back; the Clear decision of the Merge has the name ""',
      u === true && back && JSON.stringify(actsB.map((a) => [a[0], a[3]])) === JSON.stringify([['merge', ND], ['clearMerge', '']]), JSON.stringify({ u, back, actsB }));
  } catch (e) { check('W-PRO8-Δ28 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ29: the structure and the merge by keyboard alone.
  try {
    await u3Open('W-PRO8-Δ29');
    await ev(`document.querySelector('input[aria-label="Your name"]').focus();`);
    const seen = [];
    for (let i = 0; i < 300; i++) {
      await press('Tab');
      const f = await u3(`const a = document.activeElement; if (!a || a === document.body) return null; const t = a.dataset.testid;
        if (t === 'structure-thing' || t === 'structure-field') return [t, a.closest('[data-testid="thing"]').dataset.thing, a.dataset.key ?? null, a.tagName, a.getAttribute('aria-label') ?? txt(a)];
        if (a.tagName === 'BUTTON' && a.textContent.trim() === 'Merge with…') return ['merge-with', a.closest('[data-testid="thing"]').dataset.thing, null, a.tagName, null];
        return ['other'];`);
      if (!f) break;
      if (f[0] !== 'other' && f[0] !== 'out') seen.push(f);
      if (seen.length >= 6) break;
    }
    const order = seen.map((f) => `${f[0]}:${f[1]}${f[2] ? ':' + f[2] : ''}`);
    // The field node Name: Enter opens its review and focuses its item; the title toggles by Enter and Space.
    await ev(`document.querySelector('input[aria-label="Your name"]').focus();`);
    const nName = await tabTo(`a.dataset.testid === 'structure-field' && a.dataset.key === ${JSON.stringify(NAMEK)}`);
    await press('Enter');
    const e1 = await u3(`const it = item(${JSON.stringify(NAMEK)}); return [it.querySelector('[data-testid="item-review"]').hasAttribute('open'), document.activeElement === it];`);
    await press('Tab');
    const onTitle = await u3(`return document.activeElement.dataset.testid === 'item-title' && document.activeElement.closest('[data-testid="item"]').dataset.key === ${JSON.stringify(NAMEK)};`);
    await press('Enter');
    const e2 = await u3(`return item(${JSON.stringify(NAMEK)}).querySelector('[data-testid="item-review"]').hasAttribute('open');`);
    await press(' ');
    const e3 = await u3(`return item(${JSON.stringify(NAMEK)}).querySelector('[data-testid="item-review"]').hasAttribute('open');`);
    // t2's Merge with…: Enter opens the dialog; Space selects; Escape closes it.
    const nMerge = await tabTo(`a.tagName === 'BUTTON' && a.textContent.trim() === 'Merge with…' && a.closest('[data-testid="thing"]').dataset.thing === 't2'`);
    await press('Enter');
    const d1 = await u3(`const d = document.querySelector('[data-testid="dialog-merge"]'); return [Boolean(d), Boolean(d && d.contains(document.activeElement)), document.activeElement.type || null];`);
    if (await u3(`return document.activeElement.type !== 'radio';`)) await tabTo(`a.type === 'radio'`);
    await press(' ');
    const eff = await u3(`return txt(document.querySelector('[data-testid="dialog-merge-effect"]'));`);
    await press('Escape');
    const d2 = await u3(`return [Boolean(document.querySelector('[data-testid="dialog-merge"]')), focusOf(), $$('[data-testid="merge-note"]').length];`);
    await press('Enter');
    if (await u3(`return document.activeElement.type !== 'radio';`)) await tabTo(`a.type === 'radio'`);
    await press(' ');
    const nTabMerge = await tabTo(`a.tagName === 'BUTTON' && a.textContent.trim() === 'Merge'`, false, 10);
    await press('Enter');
    const m1 = await u3(`return [focusOf(), $$('[data-testid="merge-note"]').length, Boolean(thing('t2'))];`);
    // Cost Center's node in t1's structure (before the note: Shift+Tab), its review, its Accept.
    const nCc = await tabTo(`a.dataset.testid === 'structure-field' && a.dataset.key === ${JSON.stringify(CCK)}`, true);
    const ccLabel = await u3(`return document.activeElement.getAttribute('aria-label');`);
    await press('Enter');
    const e4 = await u3(`const it = item(${JSON.stringify(CCK)}); return [it.querySelector('[data-testid="item-review"]').hasAttribute('open'), document.activeElement === it];`);
    const nAcc = await tabTo(`a.tagName === 'BUTTON' && a.textContent.trim() === 'Accept' && a.closest('[data-testid="item"]')?.dataset.key === ${JSON.stringify(CCK)}`, false, 60);
    await press('Enter');
    const e5 = await u3(`return [dec(${JSON.stringify(CCK)}), fig(thing('t1')).fields.find((f) => f[0] === 'Cost Center')?.[1] ?? null];`);
    const nUndo = await tabTo(`a.tagName === 'BUTTON' && a.textContent.trim() === 'Undo merge'`, true);
    await press('Enter');
    const e6 = await u3(`return [focusOf(), $$('[data-testid="merge-note"]').length, Boolean(thing('t2')), dec(${JSON.stringify(CCK)}), dec(${JSON.stringify(NAMEK)})];`);
    const acts = await u3Acts();
    check('W-PRO8-Δ29 by keyboard: Tab reaches t1\'s thing node, Name, t1\'s Merge with…, t2\'s thing node, Cost Center, t2\'s Merge with…, with the accessible names; Enter on Name opens its review and focuses it; its title closes and opens it by Enter and Space; Merge with… by Enter, a choice by Space, Escape closes with focus back; Merge by Tab and Enter, the note focused; Cost Center\'s node named for the merged thing, its review, Accept by Enter; Undo merge by Enter, t1\'s node focused; the acts',
      JSON.stringify(order) === JSON.stringify(['structure-thing:t1', `structure-field:t1:${NAMEK}`, 'merge-with:t1', 'structure-thing:t2', `structure-field:t2:${CCK}`, 'merge-with:t2']) &&
      seen.filter((f) => f[0].startsWith('structure')).every((f) => f[3] === 'BUTTON') && seen[1][4] === `Name: undecided. Describes ${U3T.ORG}.` && seen[4][4] === `Cost Center: undecided. Describes ${U3T.CC}.` &&
      nName > 0 && JSON.stringify(e1) === '[true,true]' && onTitle && e2 === false && e3 === true &&
      nMerge > 0 && d1[0] && d1[1] && eff === `Merging says that ${U3T.CC} and ${U3T.ORG} are the same thing. Name and Cost Center will then describe one thing.` &&
      d2[0] === false && d2[1][1] === 't2' && d2[1][3] === 'Merge with…' && d2[2] === 0 &&
      nTabMerge > 0 && m1[0][0] === 'merge-note' && m1[1] === 1 && m1[2] === false &&
      nCc > 0 && ccLabel === `Cost Center: undecided. Describes ${U3T.ORG}.` && JSON.stringify(e4) === '[true,true]' && nAcc > 0 &&
      JSON.stringify(e5) === JSON.stringify([`Accepted by ${ND}`, U3T.SEL(ND)]) && nUndo > 0 &&
      JSON.stringify(e6[0].slice(0, 2)) === JSON.stringify(['structure-thing', 't1']) && e6[1] === 0 && e6[2] && e6[3] === `Accepted by ${ND}` && e6[4] === '' &&
      JSON.stringify(acts.map((a) => [a[0], a[1]])) === JSON.stringify([['merge', null], ['decide', CCK], ['clearMerge', null]]),
      JSON.stringify({ order, seen, nName, e1, onTitle, e2, e3, nMerge, d1, eff, d2, nTabMerge, m1, nCc, ccLabel, e4, nAcc, e5, nUndo, e6, acts }));
  } catch (e) { check('W-PRO8-Δ29 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ30: control: a refusal of another cause keeps its own explanation.
  try {
    await u3Open('W-PRO8-Δ30 (a)');
    await u3(MERGE_T2);
    await ev(`${HELPERS} click('Reject thing', thing('t1'));`);
    const out = await save();
    const a = await u3(`const r = document.querySelector('[data-testid="save-refusal"]'); return { s: U3S(), notice: txt(r), link: txt(r && r.querySelector('[data-testid="save-refusal-link"]')),
      details: Boolean(r && r.querySelector('[data-testid="save-refusal-details"]')), text: viewText(document.body).includes('This merge is not ready to save.') };`);
    const na = a.s.notes[0] || {};
    check('W-PRO8-Δ30 (a) Merge, Reject thing on t1, Save SDD -> the merge status, then the row in view and the preview note; no not-ready text; answer 5 blocked elsewhere with Go to the merge; the notice as W-PRO8-Δ14, with no diagnostic details',
      out.refused && na.status === U3T.STATUS && JSON.stringify(na.seq) === JSON.stringify(['merge-status', 'problem-row', 'preview-note', 'Undo merge', 'effect']) &&
      JSON.stringify(na.rows) === JSON.stringify([['E-ACC-THING-ACT · —', true, true]]) && na.notReady === null && !a.text && a.s.notReadyAll === 0 &&
      JSON.stringify(a.s.answer5) === JSON.stringify(['Save is blocked elsewhere; nothing is saved until that is decided.', 'Go to the merge', PREVIEW_NOTE]) &&
      a.notice === `Nothing was saved. ${U3T.THINGACT} (E-ACC-THING-ACT; its row is on the merge.) Go to the merge` && a.link === 'Go to the merge' && !a.details,
      JSON.stringify({ out, a }));
    await u3Open('W-PRO8-Δ30 (b)');
    await mergeIn('t2', 't1');
    await pasteText(fs.readFileSync(W('minimal/proposal-things-mappings-first.txt'), 'utf8'));
    await acceptAll3();
    const outB = await save();
    const b = await u3(`const secs = $$('[data-testid="reply"]'); const r = document.querySelector('[data-testid="save-refusal"]');
      return { notes: $$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="reply"]') === secs[0], noteOf(n)]), notice: txt(r), details: Boolean(r && r.querySelector('[data-testid="save-refusal-details"]')),
        notReadyAll: $$('[data-testid="merge-not-ready"]').length };`);
    const nb = (b.notes[0] || [])[1] || {};
    check('W-PRO8-Δ30 (b) W-PRO1-Δ21 (b) to its Save SDD -> A\'s merge note: these two proposed things will be one thing, the row in view, the preview note; no not-ready text; the notice as W-PRO1-Δ21 (b)',
      outB.refused && b.notes.length === 1 && b.notes[0][0] && nb.status === 'Merge planned: these two proposed things will be one thing.' &&
      JSON.stringify(nb.seq) === JSON.stringify(['merge-status', 'problem-row', 'preview-note', 'Undo merge', 'effect']) && b.notReadyAll === 0 && !b.details &&
      b.notice === `Nothing was saved. ${U3T.THINGACT} (E-ACC-THING-ACT; its row is on the merge.) Go to the merge`,
      JSON.stringify({ outB, b }));
    await fresh('W-PRO8-Δ30 (c)');
    await relayMinimal('minimal/proposal-thing-ice.txt');
    await typeName(ND);
    await acceptAll3();
    const outC = await save();
    const c = await u3(`const r = document.querySelector('[data-testid="save-refusal"]'); const t = viewText(document.body);
      return { notice: txt(r), nr: t.includes('This merge is not ready to save.'), mp: t.includes('Merge planned:'), details: Boolean(r && r.querySelector('[data-testid="save-refusal-details"]')) };`);
    check('W-PRO8-Δ30 (c) W-PRO8-Δ1 to its first Save SDD (E-ACC-UNCONFIRMED) -> no not-ready or merge status text; the notice as before',
      outC.refused && !c.nr && !c.mp && !c.details && c.notice && c.notice.startsWith(`Nothing was saved. ${CCT}: `) && c.notice.includes('(E-ACC-UNCONFIRMED; its row is on the thing.)'),
      JSON.stringify({ outC, c }));
  } catch (e) { check('W-PRO8-Δ30 (driver)', false, e.stack || String(e)); }

  // ---------- The judge's run on 1c5481e9 (2026-12-19): J-M8-10, J-M8-11 and the known thing's line, as the orchestrator
  // described them; written from that description and CV-O2 by Claude, an agent, the builder. ----------
  // J-M8-10: the Merge dialog fits the viewport; with the 52-item reply's longest choice list, Merge is in view and clickable.
  for (const [vw, vh] of [[1280, 720], [1360, 900]]) {
    try {
      await fresh(`J-M8-10 ${vw}x${vh}`);
      await cdp('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: 1, mobile: false });
      await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
      await ev(`${HELPERS} click('Build prompt');`);
      await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
      await pasteText(fs.readFileSync(W('full/proposal-things.txt'), 'utf8'));
      await typeName(ND);
      const best = await ev(`${HELPERS} let best = null;
        for (const b of $$('[data-testid="thing"]')) { const m = btn('Merge with…', b); if (!m || m.disabled) continue; m.click();
          const d = document.querySelector('[data-testid="dialog-merge"]'); const n = d ? $$('[data-testid="merge-choice"]', d).length : 0;
          if (d) click('Cancel', d); if (!best || n > best.n) best = { id: b.dataset.thing, n }; }
        return best;`);
      await ev(`${HELPERS} click('Merge with…', thing(${JSON.stringify(best.id)}));`);
      // Select the last choice (the list scrolls to it) and read where each part of the dialog is.
      const m = await ev(`${HELPERS} const d = document.querySelector('[data-testid="dialog-merge"]'); const rs = $$('input[type="radio"]', d); rs[rs.length - 1].click();
        const inPort = (el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; };
        const go = btn('Merge', d); const g = go.getBoundingClientRect(); const hit = document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2);
        const r = d.getBoundingClientRect();
        return { n: rs.length, dialog: [Math.round(r.top), Math.round(r.bottom)], vh: innerHeight, title: inPort(document.getElementById('tdialog-title')),
          intro: inPort(d.querySelector('[data-testid="dialog-merge-intro"]')), effect: inPort(d.querySelector('[data-testid="dialog-merge-effect"]')),
          noAccept: inPort(d.querySelector('[data-testid="dialog-merge-no-accept"]')), merge: inPort(go) && hit === go, cancel: inPort(btn('Cancel', d)),
          details: inPort(d.querySelector('[data-testid="dialog-merge-details"] > summary')), checked: inPort(rs[rs.length - 1]) };`);
      await ev(`${HELPERS} click('Cancel', document.querySelector('[data-testid="dialog-merge"]'));`);
      check(`J-M8-10 ${vw}x${vh}: Merge with… on the 52-item reply's thing with the most choices (10) -> the dialog within the viewport; title, intro, the selected choice, effect, no-accept text, Merge (clickable), Cancel and the details summary in view`,
        best && best.n >= 10 && m.dialog[0] >= 0 && m.dialog[1] <= m.vh && m.title && m.intro && m.effect && m.noAccept && m.merge && m.cancel && m.details && m.checked,
        JSON.stringify({ best, m }));
    } catch (e) { check(`J-M8-10 ${vw}x${vh} (driver)`, false, e.stack || String(e)); }
    await cdp('Emulation.clearDeviceMetricsOverride').catch(() => {});
  }

  // J-M8-11: every field node's item carried and reconsidered, no decision in this session, the preview saves -> the
  // caption reads Structure selected for saving (CV-O2: carried with no decision in this session is selected for saving).
  try {
    await fresh('J-M8-11');
    await setFile('input[aria-label="Open previous SDD"]', W('minimal/sdd.jsonld'), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA('minimal-organization.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await typeName(ND);
    for (const k of [ORGK, NAMEK, CCK]) await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(k)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st = await pasteText(fs.readFileSync(W('minimal/proposal-things.txt'), 'utf8'));
    const s = await u3State();
    const out = await save();
    check('J-M8-11 the three items carried and reconsidered, minimal/proposal-things.txt checked, no decision -> each field node carried from the previous SDD, reconsidered; each caption Structure selected for saving: nothing is written until Save SDD.; Save SDD saves',
      st.startsWith('Validated:') && JSON.stringify(s.t1.fields) === JSON.stringify([['Name', 'carried from the previous SDD, reconsidered']]) &&
      JSON.stringify(s.t2.fields) === JSON.stringify([['Cost Center', 'carried from the previous SDD, reconsidered']]) &&
      s.t1.caption === U3T.SELECTED && s.t2.caption === U3T.SELECTED && !out.refused,
      JSON.stringify({ st, s, refused: out.refused }));
  } catch (e) { check('J-M8-11 (driver)', false, e.stack || String(e)); }

  // The known thing's line (UI-CONTRACT structure-thing, the orchestrator's reading): each line exactly {label} ({class});
  // thing-known its own element in the node, after the known thing's line.
  try {
    await fresh('structure-thing known line');
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    await pasteText(fs.readFileSync(W('minimal/proposal-org-cc-new.txt'), 'utf8'));
    await typeName(ND);
    await mergeIn('t1', CCT);
    const k = await u3(`const b = $$('[data-testid="thing"]').find((x) => x.dataset.thing === ${JSON.stringify(CCT)} && x.querySelector('[data-testid="merge-note"]'));
      const n = b && b.querySelector('[data-testid="structure-thing"]');
      return n ? { seq: $$('[data-testid="structure-merged"], [data-testid="structure-thing-line"], [data-testid="thing-known"]', n).map((x) => [x.dataset.testid, txt(x)]),
        nested: $$('[data-testid="structure-thing-line"] [data-testid="thing-known"]', n).length } : null;`);
    check('structure-thing on the known Cost Center thing\'s block after Merge with… on t1 choosing it: One planned thing:, its line exactly {label} ({class}), then Known from the previous SDD as its own element, then t1\'s line; no line holds the tag',
      k && k.nested === 0 && k.seq.length === 4 && k.seq[0][0] === 'structure-merged' && k.seq[1][0] === 'structure-thing-line' && /^.+ \(.+\)$/.test(k.seq[1][1]) && !k.seq[1][1].includes('Known') &&
      JSON.stringify(k.seq[2]) === JSON.stringify(['thing-known', 'Known from the previous SDD']) && k.seq[3][0] === 'structure-thing-line' && !k.seq[3][1].includes('Known'),
      JSON.stringify(k));
  } catch (e) { check('structure-thing known line (driver)', false, e.stack || String(e)); }

  // J-M8-12 (UI-CONTRACT "The merge note's text"): merged-thing holds the merged-away thing's key (quoted) and its class
  // as {curie} ({label}), nothing more; a known thing's thing-known is its own element after it. Also, where a known
  // thing is named in that merge: the dialog's choice, the merge note's status and text, and the structure node.
  try {
    await fresh('J-M8-12');
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    await typeName(ND);
    const st = await pasteText(fs.readFileSync(W('minimal/proposal-org-cc-known.txt'), 'utf8'));
    // The dialog on ot:Organization's block: the known Cost Center thing's choice.
    await ev(`${HELPERS} click('Merge with…', thing(${JSON.stringify(ORGK)}));`);
    const dlg = await ev(`${HELPERS} const d = document.querySelector('[data-testid="dialog-merge"]');
      const c = $$('[data-testid="merge-choice"]', d).find((x) => x.querySelector('input').dataset.thing === ${JSON.stringify(CCT)});
      return c ? { thing: txt(c.querySelector('[data-testid="choice-thing"]')), fields: txt(c.querySelector('[data-testid="choice-fields"]')), known: $$('[data-testid="thing-known"]', c).map(txt),
        nested: $$('[data-testid="choice-thing"] [data-testid="thing-known"], [data-testid="choice-fields"] [data-testid="thing-known"]', c).length } : null;`);
    await ev(`${HELPERS} click('Cancel', document.querySelector('[data-testid="dialog-merge"]'));`);
    // Steps 4 and 5: Merge with… on the known block, choosing ot:Organization; the merge's details opened.
    await mergeIn(CCT, ORGK);
    const m = await ev(`${HELPERS} const n = document.querySelector('[data-testid="merge-note"]'); if (!n) return null;
      const md = n.querySelector('[data-testid="merge-details"]'); md.open = true; const mt = md.querySelector('[data-testid="merged-thing"]');
      const b = n.closest('[data-testid="thing"]'); const sn = b.querySelector('[data-testid="structure-thing"]');
      return { block: b.dataset.thing, merged: txt(mt), quoted: mt ? $$('[data-quoted]', mt).map(txt) : null, inMerged: mt ? $$('[data-testid="thing-known"]', mt).length : null,
        known: $$('[data-testid="thing-known"]', md).map(txt), after: mt ? $$('[data-testid="thing-known"]', md).every((k) => mt.compareDocumentPosition(k) & Node.DOCUMENT_POSITION_FOLLOWING) : null,
        status: txt(n.querySelector('[data-testid="merge-status"]')), text: noteTxt(n),
        lines: sn ? $$('[data-testid="structure-thing-line"]', sn).map(txt) : null,
        seq: sn ? $$('[data-testid="structure-thing-line"], [data-testid="thing-known"]', sn).map((x) => x.dataset.testid) : null,
        nested: sn ? $$('[data-testid="structure-thing-line"] [data-testid="thing-known"]', sn).length : null };`);
    check('J-M8-12 minimal/proposal-org-cc-known.txt checked; the dialog on ot:Organization: the known Cost Center thing\'s choice-thing exactly {label} ({class}), thing-known its own element; Merge with… on the known block choosing ot:Organization -> in merge-details, merged-thing exactly th:at:Organization/Cost Center cco:ont00001180 (Organization), its quoted parts the key, the curie and the label, with no tag; thing-known its own element after it; the status, the note text and each structure line without the tag, each known thing\'s thing-known (both are known) its own element after its line',
      st.startsWith('Validated:') && dlg && /^.+ \(.+\)$/.test(dlg.thing) && !dlg.thing.includes('Known') && !dlg.fields.includes('Known') && JSON.stringify(dlg.known) === JSON.stringify(['Known from the previous SDD']) && dlg.nested === 0 &&
      m && m.merged === `${CCT} cco:ont00001180 (Organization)` && JSON.stringify(m.quoted) === JSON.stringify([CCT, 'cco:ont00001180', 'Organization']) && m.inMerged === 0 &&
      JSON.stringify(m.known) === JSON.stringify(['Known from the previous SDD']) && m.after && !m.status.includes('Known') && !m.text.includes('Known') &&
      m.lines.length === 2 && m.lines.every((l) => /^.+ \(.+\)$/.test(l) && !l.includes('Known')) &&
      JSON.stringify(m.seq) === JSON.stringify(['structure-thing-line', 'thing-known', 'structure-thing-line', 'thing-known']) && m.nested === 0,
      JSON.stringify({ st, dlg, m }));
  } catch (e) { check('J-M8-12 (driver)', false, e.stack || String(e)); }

  // J-M8-13 (RV-O1, PR-O4(b)): where two fields of a merge share a source name, every composed field list quotes {type}
  // and {name} apart, with the page's 's between them, as the field node does: the dialog's effect, merge-status,
  // merge-not-ready, the card's answer 5 and the refused-save notice. Never `{type}'s {name}` as one quoted element.
  try {
    await fresh('J-M8-13');
    await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st = await pasteText(fs.readFileSync(W('full/proposal-things.txt'), 'utf8'));
    await typeName(ND);
    const Qs = `const qs = (e) => (e ? $$('[data-quoted]', e).map(txt) : null);`;
    // Merge with… on t1 (Organization), t3 (Location) selected; the effect before Merge.
    const eff = await ev(`${HELPERS} ${Qs} click('Merge with…', thing('t1')); const d = document.querySelector('[data-testid="dialog-merge"]');
      $$('input[type="radio"]', d).find((x) => x.dataset.thing === 't3').click(); const e = d.querySelector('[data-testid="dialog-merge-effect"]');
      return { text: txt(e), quoted: qs(e) };`);
    await ev(`${HELPERS} click('Merge', document.querySelector('[data-testid="dialog-merge"]'));`);
    const m = await ev(`${HELPERS} ${Qs} const n = document.querySelector('[data-testid="merge-note"]'); const b = n && n.closest('[data-testid="thing"]');
      const s = n && n.querySelector('[data-testid="merge-status"]'), r = n && n.querySelector('[data-testid="merge-not-ready"]');
      const card = $$('[data-testid="type-card"]').find((c) => c.dataset.key === 'ot:Organization'); const o = card && card.querySelector('[data-testid="answer"][data-answer="outcome"] [data-testid="outcome-text"]');
      return { status: txt(s), statusQ: qs(s), notReady: txt(r), notReadyQ: qs(r), outcome: txt(o), outcomeQ: qs(o),
        nodes: b ? $$('[data-testid="structure-field-name"]', b).map((x) => [txt(x), qs(x)]) : null };`);
    const out = await save();
    const nt = await ev(`${HELPERS} ${Qs} const r = document.querySelector('[data-testid="save-refusal"] .refusal-text'); return { text: txt(r), quoted: qs(r) };`);
    const F = "Location's Name, Site Code, Country, Address, Latitude, Longitude, Organization's Name and Cost Center";
    const FQ = ['Location', 'Name', 'Site Code', 'Country', 'Address', 'Latitude', 'Longitude', 'Organization', 'Name', 'Cost Center'];
    const NR = `This merge is not ready to save. Review the ${F} mappings, or undo the merge.`;
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const noPossessive = [eff.quoted, m.statusQ, m.notReadyQ, m.outcomeQ, nt.quoted].every((l) => Array.isArray(l) && l.every((x) => !x.includes("'s")));
    check('J-M8-13 synthetic-it-assets.json, full/proposal-things.txt checked; Merge with… on t1 with t3 selected -> the effect names Location\'s Name … Organization\'s Name and Cost Center, each type and name its own quoted element; Merge -> merge-status, merge-not-ready and the Organization card\'s answer 5 the same; the field nodes Location\'s Name and Organization\'s Name, quoted apart; Save SDD -> the notice the same; no quoted element holds \'s',
      st.startsWith('Validated:') &&
      eff.text === `Merging says that Organization (Organization) and Location (Facility) are the same thing. ${F} will then describe one thing.` &&
      same(eff.quoted, ['Organization', 'Organization', 'Location', 'Facility', ...FQ]) &&
      m.status === `Merge planned: ${F} will describe the same thing.` && same(m.statusQ, FQ) &&
      m.notReady === NR && same(m.notReadyQ, FQ) && m.outcome === NR && same(m.outcomeQ, FQ) &&
      same(m.nodes[0], ["Location's Name", ['Location', 'Name']]) && same(m.nodes[6], ["Organization's Name", ['Organization', 'Name']]) &&
      out.refused && nt.text === `Nothing was saved. ${NR} Go to the merge` && same(nt.quoted, FQ) && noPossessive,
      JSON.stringify({ st, eff, m, refused: out.refused, nt }));
  } catch (e) { check('J-M8-13 (driver)', false, e.stack || String(e)); }

  // J-M8-14 (CV-O2, Merge with…, the Relation chooser; N-Q3): splits move away the accepted attributes that made t1
  // (ot:Organization's referent, the type undecided) and t11 resolve; then t1 is merged with t11. The survivor is
  // determined (both resolve before merges and splits; neither is a referent of the act; R-S39 rule (4) keeps t11), and
  // no accepted mapping names it after the splits, so the note reads the neutral text (N-Q3). The chooser follows the
  // determined rule: t11 is no type's referent in the save, so every attribute about the merged thing has it.
  try {
    await fresh('J-M8-14');
    await setFile('input[aria-label="Open schema"]', SCHEMA('synthetic-it-assets.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st = await pasteText(fs.readFileSync(W('full/proposal-things.txt'), 'utf8'));
    await typeName(ND);
    const NM = 'at:Organization/Name', CC = 'at:Organization/Cost Center', PD = 'at:Hardware/Purchase Date', PC = 'at:Hardware/Purchase Cost';
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(NM)}));`);
    await ev(`${HELPERS} click('Split…', thing('t1')); const d = document.querySelector('[data-testid="dialog-split"]');
      $$('input[type="checkbox"]', d).find((x) => x.getAttribute('aria-label') === ${JSON.stringify(NM)}).click(); click('Split', d);`);
    await ev(`${HELPERS} click('Split…', thing('t11')); const d = document.querySelector('[data-testid="dialog-split"]');
      $$('input[type="checkbox"]', d).find((x) => x.getAttribute('aria-label') === ${JSON.stringify(PD)}).click(); click('Split', d);`);
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(PD)}));`);
    await mergeIn('t1', 't11');
    const s = await ev(`${HELPERS} const n = document.querySelector('[data-testid="merge-note"]');
      return { block: n ? n.closest('[data-testid="thing"]').dataset.thing : null, note: noteTxt(n), t1: Boolean(thing('t1')),
        chooser: ${JSON.stringify([CC, PC])}.map((k) => { const i = item(k); return [k, i ? i.closest('[data-testid="thing"]').dataset.thing : null, Boolean(i && i.querySelector('select[aria-label="Relation"]'))]; }) };`);
    check('J-M8-14 full/proposal-things.txt; Accept Name; Split t1 moving Name; Split t11 moving Purchase Date; Accept Purchase Date; Merge with… on t1 choosing t11 -> the merge on t11\'s block, t1 gone, the note t1 and t11 are to be merged (neutral, N-Q3); Cost Center and Purchase Cost, about the merged thing, each with the Relation chooser',
      st.startsWith('Validated:') && s.block === 't11' && !s.t1 && s.note === 't1 and t11 are to be merged; the key they will be saved as is not yet determined.' &&
      JSON.stringify(s.chooser) === JSON.stringify([[CC, 't11', true], [PC, 't11', true]]),
      JSON.stringify({ st, s }));
  } catch (e) { check('J-M8-14 (driver)', false, e.stack || String(e)); }

  // J-M8-15 (RV-O4; SDD R-S39 Keys, R-S40 Named again): a row about a known thing's key is on that known thing's block,
  // never on a later reply's new thing whose first evidence was the known thing's, so that its own key would be the
  // same. The previous SDD holds th:at:Organization/Cost Center (K, information content, confirmed); Name and Cost
  // Center are reconsidered. Reply 1 has Name (and Cost Center) about K by key; Name is accepted on it. Reply 2 has t1
  // (another class, nothing about it) and t2 (information content, Cost Center about it), both first evidenced by Cost
  // Center. K is named again and keeps its key, so the save refuses on K's confirmation, and the row is on K's block in
  // reply 1's section (until this revision on t1's), as is Go to's focus.
  try {
    await fresh('J-M8-15');
    const x = cliInputs('minimal-organization.json', 'minimal/sdd-thing-ice.jsonld', [NAMEK, CCK]);
    const r1 = replyOf(x, [], [
      { key: NAMEK, about: CCT, role: 'designates', iceClass: 'cco:ont00001014', rationale: 'The name of the cost center.' },
      { key: CCK, about: CCT, role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A cost center is a code identifier assigned by finance.' }]);
    const r2 = replyOf(x, [
      { id: 't1', class: 'cco:ont00001196', label: 'an assembly', evidence: [CCK], rationale: 'Another reading of the column.' },
      { id: 't2', class: 'cco:ont00000965', label: 'the cost center code', evidence: [CCK], rationale: 'The cost center as a directive.' }], [
      { key: NAMEK, about: 'record', role: null, iceClass: 'cco:ont00001014', rationale: 'Taken as about the record.' },
      { key: CCK, about: 't2', role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A cost center is a code.' }]);
    await rerunInPage('minimal/sdd-thing-ice.jsonld', 'minimal-organization.json', [NAMEK, CCK]);
    await typeName(ND);
    const st1 = await pasteText(r1);
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(NAMEK)}));`);
    const st2 = await pasteText(r2);
    const ROWS = `const secs = $$('[data-testid="things"]').map((x) => x.dataset.report);
      const where = (r) => { const b = r.closest('[data-testid="thing"]'); return b ? [secs.indexOf(b.closest('[data-testid="things"]').dataset.report), b.dataset.thing] : null; };
      return { sections: secs.length, kBlocks: $$('[data-testid="thing"]').filter((b) => b.dataset.thing === ${JSON.stringify(CCT)}).map(where),
        nameOn: where(item(${JSON.stringify(NAMEK)})), t1: where(thing('t1') || document.body),
        rows: $$('[data-testid="problem-row"]').filter((r) => txt(r).startsWith('E-ACC-UNCONFIRMED')).map((r) => [where(r), txt(r)]) };`;
    const pre = await ev(`${HELPERS} ${ROWS}`);
    const out = await save();
    const post = await ev(`${HELPERS} ${ROWS}`);
    const ref = await refusalState();
    const go = await ev(`${HELPERS} const secs = $$('[data-testid="things"]').map((x) => x.dataset.report); window.scrollTo(0, 0);
      document.querySelector('[data-testid="save-refusal-link"]').click(); const a = document.activeElement; const r = a.getBoundingClientRect();
      return { testid: a.dataset.testid || null, thing: a.dataset.thing || null, section: a.closest('[data-testid="things"]') ? secs.indexOf(a.closest('[data-testid="things"]').dataset.report) : null, inView: r.bottom > 0 && r.top < innerHeight };`);
    const ROW = `E-ACC-UNCONFIRMED · ${CCT} · — · cco:ont00000965 · R-S38 — The thing ${CCT} is classed as information content; confirm that its evidence and rationale were assessed before accepting it.`;
    const onK = (s) => s.sections === 2 && JSON.stringify(s.kBlocks) === JSON.stringify([[0, CCT]]) && JSON.stringify(s.nameOn) === JSON.stringify([0, CCT]) &&
      JSON.stringify(s.t1) === JSON.stringify([1, 't1']) && JSON.stringify(s.rows) === JSON.stringify([[[0, CCT], ROW]]);
    check('J-M8-15 minimal/sdd-thing-ice.jsonld; Name and Cost Center reconsidered; reply 1 (Name and Cost Center about th:at:Organization/Cost Center by key), Accept Name; reply 2 (t1 and t2, first evidence Cost Center; Cost Center about t2) -> one known block of th:at:Organization/Cost Center, in reply 1\'s section, holding Name; the save preview\'s E-ACC-UNCONFIRMED row on it, none on t1; Save SDD refused, the row still there only; the notice names th:at:Organization/Cost Center, and Go to focuses that block, in reply 1\'s section',
      st1.startsWith('Validated:') && st2.startsWith('Validated:') && onK(pre) && out.refused && out.count === 0 && onK(post) &&
      ref.link === `Go to ${CCT}` && ref.notice.startsWith(`Nothing was saved. ${CCT}: The thing ${CCT} is classed as information content;`) && ref.notice.endsWith('(E-ACC-UNCONFIRMED; its row is on the thing.) Go to ' + CCT) &&
      go.testid === 'thing' && go.thing === CCT && go.section === 0 && go.inView,
      JSON.stringify({ st1, st2, pre, out, post, ref, go }));
  } catch (e) { check('J-M8-15 (driver)', false, e.stack || String(e)); }

  // J-M8-16 (CV-O2 Order; CV-O2 The proposal shown for an item): a merge's field order goes by the `about` of the proposal
  // shown for each item; for a carried item not reconsidered that is its carried record, whatever a reply says. Small
  // form: minimal/sdd-thing-ice.jsonld (Cost Center about the known thing th:at:Organization/Cost Center, K); Reconsider
  // Name and Cost Center; a reply with both about t1; Keep as carried on Cost Center; Merge with... on t1, choosing K.
  // The thing order is K, t1, so the fields read Cost Center (carried, about K) then Name (about t1). Until this
  // revision the reply's `about` (t1) ranked Cost Center, and they read Name then Cost Center.
  try {
    await fresh('J-M8-16');
    const x = cliInputs('minimal-organization.json', 'minimal/sdd-thing-ice.jsonld', [NAMEK, CCK]);
    const r1 = replyOf(x, [
      { id: 't1', class: 'cco:ont00000965', label: 'the cost center code', evidence: [CCK, NAMEK], rationale: 'The cost center and its name.' }], [
      { key: NAMEK, about: 't1', role: 'designates', iceClass: 'cco:ont00001014', rationale: 'The name of the cost center.' },
      { key: CCK, about: 't1', role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A cost center is a code identifier assigned by finance.' }]);
    await rerunInPage('minimal/sdd-thing-ice.jsonld', 'minimal-organization.json', [NAMEK, CCK]);
    await typeName(ND);
    const st = await pasteText(r1);
    await ev(`${HELPERS} click('Keep as carried', item(${JSON.stringify(CCK)}));`);
    await mergeIn('t1', CCT);
    const s = await u3(`const n = document.querySelector('[data-testid="merge-note"]'); const b = n ? n.closest('[data-testid="thing"]') : null;
      return { block: b ? b.dataset.thing : null, fig: fig(b), cc: dec(${JSON.stringify(CCK)}), reconsidered: Boolean(item(${JSON.stringify(CCK)}).dataset.reconsidered) };`);
    check('J-M8-16 minimal/sdd-thing-ice.jsonld; Reconsider Name and Cost Center; a reply with both about t1; Keep as carried on Cost Center; Merge t1 with th:at:Organization/Cost Center -> the merge\'s fields read Cost Center (its carried record about the known thing, first in the thing order) then Name (about t1)',
      st.startsWith('Validated:') && s.fig && !s.reconsidered && JSON.stringify(s.fig.fields.map((f) => f[0])) === JSON.stringify(['Cost Center', 'Name']),
      JSON.stringify({ st, s }));
  } catch (e) { check('J-M8-16 (driver)', false, e.stack || String(e)); }

  // J-M8-17 (SDD R-S39 Split and Keys; RV-O4; UI-CONTRACT S-Q2): a split's new thing whose first evidence key is a known
  // thing's key is keyed `#2`, so a row about the known thing never goes on the split block. Small form, no merge:
  // full/sdd-split-ice.jsonld (K2 = th:at:Software/Vendor Site, information content, confirmed); Reconsider Notes,
  // Vendor Site and Version; a reply with Notes about K2 and Vendor Site and Version about ot:Organization; Accept the
  // three; Split... on ot:Organization moving Vendor Site. K2's E-ACC-UNCONFIRMED row stays on K2's block (until this
  // revision it moved onto the split block, whose candidate key equals K2's).
  try {
    await fresh('J-M8-17');
    const NOTES = 'at:Software/Notes', VSITE = 'at:Software/Vendor Site', VER = 'at:Software/Version', K2 = 'th:at:Software/Vendor Site';
    const x = cliInputs('synthetic-it-assets.json', 'full/sdd-split-ice.jsonld', [NOTES, VSITE, VER]);
    const r1 = replyOf(x, [], [
      { key: VER, about: ORGK, role: 'describes', iceClass: 'cco:ont00000853', rationale: 'Taken as about the organization.' },
      { key: VSITE, about: ORGK, role: 'describes', iceClass: 'cco:ont00000853', rationale: 'Taken as about the organization.' },
      { key: NOTES, about: K2, role: 'describes', iceClass: 'cco:ont00000853', rationale: 'Notes on the vendor site.' }]);
    await rerunInPage('full/sdd-split-ice.jsonld', 'synthetic-it-assets.json', [NOTES, VSITE, VER]);
    await typeName(ND);
    const st = await pasteText(r1);
    for (const k of [NOTES, VSITE, VER]) await ev(`${HELPERS} click('Accept', item(${JSON.stringify(k)}));`);
    const ROWS = `return $$('[data-testid="problem-row"]').filter((r) => txt(r).startsWith('E-ACC-UNCONFIRMED · ${K2} ·')).map((r) => { const b = r.closest('[data-testid="thing"]');
      return b ? [b.dataset.thing ?? null, b.dataset.splitFrom ?? null] : null; });`;
    const pre = await ev(`${HELPERS} ${ROWS}`);
    await ev(`${HELPERS} click('Split…', thing(${JSON.stringify(ORGK)})); const d = document.querySelector('[data-testid="dialog-split"]');
      $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === ${JSON.stringify(VSITE)}).click(); click('Split', d);`);
    const post = await ev(`${HELPERS} ${ROWS}`);
    const split = await ev(`${HELPERS} return $$('[data-testid="thing"]').filter((b) => b.dataset.splitFrom).map((b) => [b.dataset.splitFrom, $$('[data-testid="item"]', b).map((y) => y.dataset.key)]);`);
    check('J-M8-17 full/sdd-split-ice.jsonld; a reply with Notes about th:at:Software/Vendor Site and Vendor Site and Version about ot:Organization; Accept the three -> the save preview\'s E-ACC-UNCONFIRMED row on th:at:Software/Vendor Site\'s block; Split ot:Organization moving Vendor Site -> the split block holds Vendor Site, and the row stays on th:at:Software/Vendor Site\'s block, never on the split block',
      st.startsWith('Validated:') && JSON.stringify(pre) === JSON.stringify([[K2, null]]) && JSON.stringify(split) === JSON.stringify([[ORGK, [VSITE]]]) && JSON.stringify(post) === JSON.stringify([[K2, null]]),
      JSON.stringify({ st, pre, split, post }));
  } catch (e) { check('J-M8-17 (driver)', false, e.stack || String(e)); }

  // ---------- The registrar's decision round of 2026-12-20 (W-PRO8-Δ31 to Δ38, W-PRO1-Δ38; the builder's own scenes) ----------
  // Page code for these scenes: an item's Selected-for-saving cells, its outcome outside its details, its field node, the
  // decision texts, the blocked text of Undo merge.
  const R20 = `
    const selCells = (k) => $$('[data-testid="value-row"]', item(k)).map((r) => { const c = r.querySelector('td[data-column="selected"]');
      return [txt(c.querySelector('[data-testid="value"]')), txt(c.querySelector('[data-testid="value-source"]'))]; });
    const outcome = (k) => { const o = item(k) ? item(k).querySelector('[data-testid="item-outcome"]') : null;
      return o ? [txt(o.querySelector('[data-testid="outcome-head"]')), Boolean(o.querySelector('[data-testid="preview-note"]')), Boolean(o.closest('details'))] : null; };
    const node = (k) => { const f = document.querySelector('[data-testid="structure-field"][data-key="' + CSS.escape(k) + '"]'); if (!f) return null;
      return [txt(f.querySelector('[data-testid="structure-field-status"]')), f.getAttribute('aria-label'), txt(f.closest('[data-testid="structure"]').querySelector('[data-testid="structure-caption"]'))]; };
    const reopened = (k) => (item(k) ? item(k).getAttribute('data-reopened') : null);
    const stale = () => txt(document.querySelector('[data-testid="prompts-stale"]'));
    const undoOf = (n) => { const u = btn('Undo merge', n); const bl = n.querySelector('[data-testid="undo-merge-blocked"]'); const link = n.querySelector('[data-testid="undo-merge-blocked-link"]');
      const eff = n.querySelector('[data-testid="effect"][data-for="undo-merge"]');
      return { present: Boolean(u), disabled: u ? u.hasAttribute('disabled') : null, describedBy: u ? (u.getAttribute('aria-describedby') || '').split(' ').filter(Boolean) : [],
        blockedId: bl ? bl.id : null, blocked: txt(bl), quoted: bl ? $$('[data-quoted]', bl).map(txt) : [], link: txt(link), effect: txt(eff),
        after: Boolean(bl && eff && (eff.compareDocumentPosition(bl) & Node.DOCUMENT_POSITION_FOLLOWING)) }; };
  `;
  const r20 = (code) => ev(`${HELPERS} ${U3H} ${R20} ${code}`);
  const OPEN_M = (name, thing, survivor) => `Open after the merge: the previous SDD's acceptance by ${name} is about ${thing}, which the merge puts into ${survivor}. A carried mapping is saved only as it was, so Save SDD lists this item as open. It is included in the next Build prompt: decide it on a reply that covers it, or undo the merge to keep the carried acceptance.`;
  const OPEN_S = (name, thing) => `Open after the split: the previous SDD's acceptance by ${name} is about ${thing}, and the split moves this field to a new thing. A carried mapping is saved only as it was, so Save SDD lists this item as open. It is included in the next Build prompt: decide it on a reply that covers it, or clear the split to keep the carried acceptance.`;
  const RECONS = `Reconsidering. The acceptance by ${ND} from the previous SDD is what will be saved unless you decide again.`;
  const STALE = 'The prompts no longer cover every open item. Build them again.';
  const HINT = 'A rejected type takes the thing it is about with it. Decide the attributes about that thing as well: Reject thing does so in one act.';
  const ORGT = 'an organizational unit (Organization)', CCTT = 'the cost center an organization is charged to (Organization)';
  const OUT_OPEN = 'If saved now, this attribute mapping is listed as open.';
  const PREV_THINGS = () => JSON.parse(fs.readFileSync(W('minimal/sdd-things.jsonld'), 'utf8'));
  const actsAfter = async (n0) => ((await exportOf(`click('Export review details');`)).acts || []).slice(n0);
  const actCount = async () => ((await exportOf(`click('Export review details');`)).acts || []).length;
  const actRow = (a) => [a.act, a.key ?? (a.thing ? a.thing.key ?? a.thing.id : null) ?? (a.things ? a.things.map((t) => t.key ?? t.id).join(' ') : null), a.decision ?? null, a.by ?? null];
  const read = (f) => fs.readFileSync(W(f), 'utf8');
  const UNDO_EFFECT = 'Undoes the merge: the two things and their fields are shown apart again. Your Accept and Reject decisions on the fields do not change.';

  // W-PRO8-Δ31 (Q-M8-6 C, state 1): Reject thing keeps an acceptance that puts the attribute about another thing.
  try {
    await fresh('W-PRO8-Δ31');
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK, NAMEK]);
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-org-name-cc-known-a.txt'));
    const placed = await sectionsOf();
    await acceptIn(NAMEK);
    const n0 = await actCount();
    const w = await timed(`click('Reject thing', ${blockAt(0, ORGK)})`);
    const after = await r20(`return { dec: [${JSON.stringify(ORGK)}, ${JSON.stringify(NAMEK)}, ${JSON.stringify(CCK)}].map(dec), stale: stale() };`);
    const acts = await actsAfter(n0);
    const out = await save();
    const v = out.text ? parsed(out.text) : null;
    const name = v ? v.mappings.find((m) => m.key === NAMEK) : null;
    check('W-PRO8-Δ31 (Q-M8-6 C) Accept Name on A (about th:at:Organization/Cost Center); Reject thing on the known block ot:Organization -> ot:Organization rejected, Name still Accepted by Aaron Damiano, Cost Center undecided, no stale text; one act, the Reject of ot:Organization at the click; Save SDD -> Name about th:at:Organization/Cost Center with the Accept\'s name, open ot:Organization and Cost Center',
      st.startsWith('Validated:') && placed[0] && JSON.stringify(placed[0].blocks.map((b) => [b.name, b.items])) === JSON.stringify([[ORGK, [ORGK]], [CCT, [NAMEK, CCK]]]) &&
      JSON.stringify(after.dec) === JSON.stringify([`Rejected by ${ND}`, `Accepted by ${ND}`, '']) && after.stale === null &&
      acts.length === 1 && acts[0].act === 'decide' && acts[0].key === ORGK && acts[0].decision === 'reject' && acts[0].by === ND && within(acts[0].at, w) &&
      Boolean(name) && name.about === CCT && name.acceptance.by === ND && v.open.includes(ORGK) && v.open.includes(CCK),
      JSON.stringify({ st, placed, after, acts, open: v && v.open, name }));
  } catch (e) { check('W-PRO8-Δ31 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ32 (Q-M8-6 C, state 2): Reject thing reaches a carried attribute that a reply proposes about another thing.
  try {
    await fresh('W-PRO8-Δ32');
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK, NAMEK]);
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-org-name-cc-known-a.txt'));
    const name0 = await decisionOf(NAMEK);
    await ev(`${HELPERS} click('Reject', item(${JSON.stringify(ORGK)}));`);
    const out = await save();
    const a = await r20(`const rows = $$('[data-save-check]', item(${JSON.stringify(NAMEK)})).filter((r) => r.closest('[data-testid="item-details"]')).map(txt);
      const o = item(${JSON.stringify(NAMEK)}).querySelector('[data-testid="item-outcome"]'); return { rows, outcome: txt(o) };`);
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(ORGK)}));`);
    const n0 = await actCount();
    const w = await timed(`click('Reject thing', ${blockAt(0, ORGK)})`);
    const b = await r20(`return { dec: [${JSON.stringify(ORGK)}, ${JSON.stringify(NAMEK)}, ${JSON.stringify(CCK)}].map(dec), rows: $$('[data-save-check]', item(${JSON.stringify(NAMEK)})).length };`);
    const acts = await actsAfter(n0);
    check('W-PRO8-Δ32 (Q-M8-6 C) (a) Name reconsidered, covered by A about th:at:Organization/Cost Center; Reject ot:Organization; Save SDD -> refused, E-ACC-ABOUT at:Organization/Name in Name\'s details with the hint; (b) Clear decision, Reject thing on ot:Organization -> ot:Organization and Name rejected, Cost Center undecided; the two acts in key order at the click; no save-check row on Name',
      st.startsWith('Validated:') && name0 === RECONS && out.refused && out.count === 0 &&
      a.rows.some((r) => r.startsWith(`E-ACC-ABOUT · ${NAMEK} ·`)) && (a.outcome || '').includes(HINT) &&
      JSON.stringify(b.dec) === JSON.stringify([`Rejected by ${ND}`, `Rejected by ${ND}`, '']) && b.rows === 0 &&
      JSON.stringify(acts.map(actRow)) === JSON.stringify([['decide', NAMEK, 'reject', ND], ['decide', ORGK, 'reject', ND]]) && acts.every((x) => within(x.at, w)),
      JSON.stringify({ st, name0, out: out.refused, a, b, acts }));
  } catch (e) { check('W-PRO8-Δ32 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ33 (Q-M8-13 A, merges): a carried mapping that a merge leaves open is said to be open.
  const d33 = async (step) => {
    await fresh(step);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization.json', [CCK]);
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-cost-center.txt'));
    await mergeIn(CCT, ORGK);
    return st;
  };
  try {
    const st = await d33('W-PRO8-Δ33 (a)');
    const a = await r20(`const n = document.querySelector('[data-testid="merge-note"]'); const b = n ? n.closest('[data-testid="thing"]') : null;
      const cc = item(${JSON.stringify(CCK)});
      const says = [cc, ...$$('[data-testid="structure-field"][data-key="' + CSS.escape(${JSON.stringify(CCK)}) + '"]')].map((x) => x.textContent + ' ' + (x.getAttribute('aria-label') || '')).join(' ');
      return { block: b ? b.dataset.thing : null, blockItems: b ? $$('[data-testid="item"]', b).map((x) => x.dataset.key) : null, note: noteTxt(n),
        dec: dec(${JSON.stringify(CCK)}), quoted: $$('[data-quoted]', cc.querySelector('[data-testid="decision"]')).map(txt), reopened: reopened(${JSON.stringify(CCK)}),
        cells: selCells(${JSON.stringify(CCK)}), node: node(${JSON.stringify(CCK)}), outcome: outcome(${JSON.stringify(CCK)}), ctls: ctls(${JSON.stringify(CCK)}),
        name: dec(${JSON.stringify(NAMEK)}), nameReopened: reopened(${JSON.stringify(NAMEK)}), stale: stale(),
        says: /Accepted by|Selected in this session|selected for saving by/.test(says) };`);
    const out = await save();
    const v = out.text ? parsed(out.text) : null;
    const prev = PREV_THINGS();
    const same = (k) => v && JSON.stringify(v.mappings.find((m) => m.key === k)) === JSON.stringify(prev.mappings.find((m) => m.key === k));
    const retired = v ? v.retiredThings.find((t) => t.key === CCT) : null;
    const cellsOk = a.cells.length > 0 && a.cells.every((c) => c[0] === 'Nothing selected.' && c[1] === 'The carried value is not saved after the merge: Save SDD lists it as open.');
    check('W-PRO8-Δ33 (a) (Q-M8-13 A) Reconsider Cost Center; its reply; Merge th:at:Organization/Cost Center with ot:Organization -> the merge on ot:Organization\'s block, holding Cost Center; Cost Center reads Open after the merge (exactly), data-reopened merge, its cells Nothing selected with the merge text, its node open after the merge in a Planned structure, its outcome If saved now … open with the preview note outside the details; Accept and Reject enabled; Name still Accepted; no stale text; nothing says it is accepted or selected',
      st.startsWith('Validated:') && a.block === ORGK && JSON.stringify(a.blockItems) === JSON.stringify([CCK]) && a.note === `${CCT} and ${ORGK} will be saved as ${ORGK}.` &&
      a.dec === OPEN_M(ND, CCTT, ORGT) && JSON.stringify(a.quoted) === JSON.stringify([ND, 'the cost center an organization is charged to', 'Organization', 'an organizational unit', 'Organization']) &&
      a.reopened === 'merge' && cellsOk && JSON.stringify(a.node) === JSON.stringify(['open after the merge', `Cost Center: open after the merge. Describes ${ORGT}.`, 'Planned structure: the decisions below do not yet support saving it.']) &&
      JSON.stringify(a.outcome) === JSON.stringify([OUT_OPEN, true, false]) && JSON.stringify(a.ctls) === JSON.stringify(['enabled', 'enabled']) &&
      a.name === `Accepted by ${ND}` && a.nameReopened === null && a.stale === null && !a.says,
      JSON.stringify({ st, a }));
    check('W-PRO8-Δ33 (a) Save SDD -> open exactly Cost Center; ot:Organization and Name byte-identical to minimal/sdd-things.jsonld; no mapping for Cost Center; th:at:Organization/Cost Center retired into ot:Organization',
      Boolean(v) && JSON.stringify(v.open) === JSON.stringify([CCK]) && same(ORGK) && same(NAMEK) && !v.mappings.some((m) => m.key === CCK) && Boolean(retired) && retired.mergedInto === ORGK,
      JSON.stringify(v ? { open: v.open, mappings: v.mappings.map((m) => m.key), retired: v.retiredThings } : out));
  } catch (e) { check('W-PRO8-Δ33 (a) (driver)', false, e.stack || String(e)); }
  try {
    await d33('W-PRO8-Δ33 (b)');
    await u3(`click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const b = await r20(`return { dec: dec(${JSON.stringify(CCK)}), reopened: reopened(${JSON.stringify(CCK)}), cells: selCells(${JSON.stringify(CCK)}), node: node(${JSON.stringify(CCK)}), outcome: outcome(${JSON.stringify(CCK)}) };`);
    const acts = ((await exportOf(`click('Export review details');`)).acts || []).map(actRow);
    check('W-PRO8-Δ33 (b) Undo merge -> Cost Center reads the Reconsidering text, no data-reopened, its cells the carried value, its node carried … reconsidered, no outcome; the acts Reconsider, Merge, Clear decision on the merge',
      b.dec === RECONS && b.reopened === null && b.cells.length > 0 && b.cells.every((c) => c[1] === "The previous SDD's value, carried. This is not a new acceptance." && c[0] !== 'Nothing selected.') &&
      b.node && b.node[0] === 'carried from the previous SDD, reconsidered' && b.outcome === null &&
      JSON.stringify(acts.map((x) => x[0])) === JSON.stringify(['reconsider', 'merge', 'clearMerge']) && acts[0][1] === CCK,
      JSON.stringify({ b, acts }));
  } catch (e) { check('W-PRO8-Δ33 (b) (driver)', false, e.stack || String(e)); }
  try {
    await d33('W-PRO8-Δ33 (c)');
    await acceptIn(CCK);
    const c1 = await r20(`return { dec: dec(${JSON.stringify(CCK)}), open: document.body.textContent.includes('Open after the merge'), reopened: reopened(${JSON.stringify(CCK)}) };`);
    await u3(`click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const c2 = await decisionOf(CCK);
    check('W-PRO8-Δ33 (c) Accept Cost Center after the merge -> Accepted by Aaron Damiano, no Open after the merge text; Undo merge -> still Accepted by Aaron Damiano',
      c1.dec === `Accepted by ${ND}` && !c1.open && c1.reopened === null && c2 === `Accepted by ${ND}`, JSON.stringify({ c1, c2 }));
  } catch (e) { check('W-PRO8-Δ33 (c) (driver)', false, e.stack || String(e)); }

  // The builder's own (Q-M8-13 A, merges): a carried item no prompt covers, reopened by a merge, counts as open: the
  // stale-prompts text, then Build prompt includes it. Name reconsidered and covered about th:at:Organization/Cost Center;
  // Merge th:at:Organization/Cost Center with ot:Organization -> Cost Center (carried, about the thing merged away, not
  // reconsidered, covered by no reply) is reopened.
  try {
    await fresh('W-PRO8-Δ33 (builder: stale)');
    const x = cliInputs('minimal-organization.json', 'minimal/sdd-things.jsonld', [NAMEK]);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization.json', [NAMEK]);
    await typeName(ND);
    const st = await pasteText(replyOf(x, [], [{ ...NAME_M, about: CCT, rationale: 'The label names the cost center.' }]));
    const pre = await r20(`return { stale: stale(), reopened: reopened(${JSON.stringify(CCK)}) };`);
    await mergeIn(CCT, ORGK);
    const a = await r20(`return { stale: stale(), reopened: reopened(${JSON.stringify(CCK)}), dec: dec(${JSON.stringify(CCK)}), name: dec(${JSON.stringify(NAMEK)}), ctls: ctls(${JSON.stringify(CCK)}) };`);
    const n0 = (await exportOf(`click('Export review details');`)).prompts.length;
    await ev(`${HELPERS} click('Build prompt');`);
    const m = await exportOf(`click('Export review details');`);
    const want = fs.readFileSync(cliInputs('minimal-organization.json', 'minimal/sdd-things.jsonld', [CCK, NAMEK]).prompt, 'utf8');
    const after = await r20('return { stale: stale() };');
    check('W-PRO8-Δ33 (builder) a carried Cost Center no prompt covers, reopened by the merge -> Open after the merge, no Accept or Reject (no reply covers it), the stale-prompts text; Build prompt -> one batch equal to C-S3 with --keys Cost Center and Name, the stale text gone',
      st.startsWith('Validated:') && pre.stale === null && pre.reopened === null && a.reopened === 'merge' && a.dec === OPEN_M(ND, CCTT, ORGT) && a.name === RECONS &&
      JSON.stringify(a.ctls) === JSON.stringify(['absent', 'absent']) && a.stale === STALE &&
      m.prompts.length === n0 + 1 && m.prompts[n0].text === want && after.stale === null,
      JSON.stringify({ st, pre, a, prompts: m.prompts.length, n0, same: m.prompts[n0] && m.prompts[n0].text === want, after }));
  } catch (e) { check('W-PRO8-Δ33 (builder: stale) (driver)', false, e.stack || String(e)); }

  // Q-M8-13 A, splits: the builder's own, W-PRO8-Δ34's earlier form (question 1 of builder.md §23; the scene is restated
  // below, second settlement S1): Name is shown in ot:Organization's
  // block only while a reply covers it, so Name and Cost Center are both reconsidered and covered, and Name is then kept as
  // carried. Merge th:at:Organization/Cost Center with ot:Organization; Accept Cost Center; Split... ot:Organization
  // moving Name -> Name, carried and not reconsidered, reads Open after the split.
  try {
    await fresh('Q-M8-13 splits (builder)');
    const x = cliInputs('minimal-organization.json', 'minimal/sdd-things.jsonld', [CCK, NAMEK]);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization.json', [CCK, NAMEK]);
    await typeName(ND);
    const st = await pasteText(replyOf(x, [], [CC_M, NAME_M]));
    await ev(`${HELPERS} click('Keep as carried', item(${JSON.stringify(NAMEK)}));`);
    await mergeIn(CCT, ORGK);
    await acceptIn(CCK);
    const dlg = await ev(`${HELPERS} click('Split…', thing(${JSON.stringify(ORGK)})); const d = document.querySelector('[data-testid="dialog-split"]');
      const boxes = $$('input[type="checkbox"]', d).map((b) => b.getAttribute('aria-label'));
      $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === ${JSON.stringify(NAMEK)}).click(); click('Split', d); return boxes;`);
    const a = await r20(`const sp = $$('[data-testid="thing"]').find((b) => b.dataset.splitFrom === ${JSON.stringify(ORGK)});
      return { split: sp ? $$('[data-testid="item"]', sp).map((x) => x.dataset.key) : null, dec: dec(${JSON.stringify(NAMEK)}), reopened: reopened(${JSON.stringify(NAMEK)}),
        cells: selCells(${JSON.stringify(NAMEK)}), node: node(${JSON.stringify(NAMEK)}), outcome: outcome(${JSON.stringify(NAMEK)}), cc: dec(${JSON.stringify(CCK)}),
        undo: undoOf(document.querySelector('[data-testid="merge-note"]')) };`);
    const out = await save();
    const v = out.text ? parsed(out.text) : null;
    const prev = PREV_THINGS();
    const cc = v ? v.mappings.find((m) => m.key === CCK) : null;
    const n0 = (await exportOf(`click('Export review details');`)).prompts.length;
    await ev(`${HELPERS} click('Build prompt');`);
    const m = await exportOf(`click('Export review details');`);
    const want = fs.readFileSync(cliInputs('minimal-organization.json', 'minimal/sdd-things.jsonld', [NAMEK]).prompt, 'utf8');
    await ev(`${HELPERS} click('Clear decision', $$('[data-testid="thing"]').find((b) => b.dataset.splitFrom === ${JSON.stringify(ORGK)}));`);
    const c = await r20(`return { dec: dec(${JSON.stringify(NAMEK)}), reopened: reopened(${JSON.stringify(NAMEK)}), split: $$('[data-testid="thing"]').filter((b) => b.dataset.splitFrom).length, outcome: outcome(${JSON.stringify(NAMEK)}) };`);
    const acts = (m.acts || []).map(actRow);
    check('Q-M8-13 splits (builder: W-PRO8-Δ34\'s earlier form) Split… ot:Organization lists Name and Cost Center; Split Name -> Split from ot:Organization holds Name, which reads Open after the split (exactly), data-reopened split, cells Nothing selected with the split text, node open after the split, the outcome; Undo merge enabled (the split moved only Name)',
      st.startsWith('Validated:') && JSON.stringify(dlg) === JSON.stringify([NAMEK, CCK]) && JSON.stringify(a.split) === JSON.stringify([NAMEK]) &&
      a.dec === OPEN_S(ND, ORGT) && a.reopened === 'split' && a.cells.length > 0 && a.cells.every((x) => x[0] === 'Nothing selected.' && x[1] === 'The carried value is not saved after the split: Save SDD lists it as open.') &&
      a.node && a.node[0] === 'open after the split' && a.node[1].startsWith('Name: open after the split. Describes ') && JSON.stringify(a.outcome) === JSON.stringify([OUT_OPEN, true, false]) &&
      a.cc === `Accepted by ${ND}` && a.undo.present && !a.undo.disabled && a.undo.blocked === null,
      JSON.stringify({ st, dlg, a }));
    check('Q-M8-13 splits (builder) Save SDD -> open exactly Name; ot:Organization byte-identical; Cost Center about ot:Organization; no mapping for Name; Build prompt -> one batch equal to C-S3 with --keys Name (Cost Center is accepted); Clear decision on the split -> Name Accepted by Aaron Damiano again, in no split block, no outcome; no act on Name after the Keep as carried',
      Boolean(v) && JSON.stringify(v.open) === JSON.stringify([NAMEK]) && JSON.stringify(v.mappings.find((y) => y.key === ORGK)) === JSON.stringify(prev.mappings.find((y) => y.key === ORGK)) &&
      Boolean(cc) && cc.about === ORGK && !v.mappings.some((y) => y.key === NAMEK) &&
      m.prompts.length === n0 + 1 && m.prompts[n0].text === want &&
      c.dec === `Accepted by ${ND}` && c.reopened === null && c.split === 0 && c.outcome === null &&
      JSON.stringify(acts.map((y) => y[0])) === JSON.stringify(['reconsider', 'reconsider', 'keepCarried', 'merge', 'decide', 'split']),
      JSON.stringify({ v: v && { open: v.open, keys: v.mappings.map((y) => y.key) }, prompts: [n0, m.prompts.length], same: m.prompts[n0] && m.prompts[n0].text === want, c, acts }));
  } catch (e) { check('Q-M8-13 splits (builder) (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ34, restated (second settlement S1 A, S4 B, S8; issued fixtures, as in W-PRO8-Δ11): a carried mapping that a
  // split leaves open, by its effect lines as well, in the next prompt.
  const SPLIT_KEEP = 'Stops reconsidering. Nothing changes while the split stands: Save SDD lists this attribute mapping as open, and the next Build prompt includes it. If the split is cleared before you decide, the carried value, with its acceptance, is saved again.';
  const SPLIT_RECONSIDER = 'Marks this attribute mapping for a new decision. Nothing changes while the split stands: Save SDD lists this attribute mapping as open. If the split is cleared before you decide, the carried value is what will be saved unless you decide again, and the next Build prompt includes it.';
  const ORG0 = 'Organization (Organization)';
  const effectOf = (k, f) => `txt(item(${JSON.stringify(k)}).querySelector('[data-testid="effect"][data-for="${f}"]'))`;
  const splitBlock = `$$('[data-testid="thing"]').find((b) => b.dataset.splitFrom === ${JSON.stringify(ORGK)})`;
  const d34 = async (step) => {
    await fresh(step);
    await rerunInPage('minimal/sdd.jsonld', 'minimal-organization.json', [ORGK, NAMEK, CCK]);
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-chain.txt'));
    const placed = await sectionsOf();
    await acceptIn(CCK);
    const choices = await ev(`${HELPERS} click('Merge with…', thing('t1')); const d = document.querySelector('[data-testid="dialog-merge"]');
      const c = $$('input[type="radio"]', d).map((x) => [x.dataset.thing, x.hasAttribute('data-known')]); click('Cancel', d); return c;`);
    await mergeIn('t1', ORGK);
    const dlg = await ev(`${HELPERS} click('Split…', thing(${JSON.stringify(ORGK)})); const d = document.querySelector('[data-testid="dialog-split"]');
      const boxes = $$('input[type="checkbox"]', d).map((b) => b.getAttribute('aria-label'));
      $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === ${JSON.stringify(NAMEK)}).click(); click('Split', d); return boxes;`);
    return { st, placed, choices, dlg };
  };
  try {
    const s0 = await d34('W-PRO8-Δ34 (a)');
    const m0 = await exportOf(`click('Export review details');`);
    const a = await r20(`const sp = ${splitBlock};
      return { split: sp ? $$('[data-testid="item"]', sp).map((x) => x.dataset.key) : null, dec: dec(${JSON.stringify(NAMEK)}), reopened: reopened(${JSON.stringify(NAMEK)}),
        cells: selCells(${JSON.stringify(NAMEK)}), node: node(${JSON.stringify(NAMEK)}), outcome: outcome(${JSON.stringify(NAMEK)}), ctls: ctls(${JSON.stringify(NAMEK)}),
        keep: ${effectOf(NAMEK, 'keep')}, reconsider: ${effectOf(NAMEK, 'reconsider')}, cc: dec(${JSON.stringify(CCK)}), stale: stale(),
        undo: undoOf(document.querySelector('[data-testid="merge-note"]')) };`);
    const out = await save();
    const v = out.text ? parsed(out.text) : null;
    const prev = JSON.parse(read('minimal/sdd.jsonld'));
    const cc = v ? v.mappings.find((m) => m.key === CCK) : null;
    check('W-PRO8-Δ34 (a), restated (S1 A): minimal/sdd.jsonld, Reconsider the three, Build prompt -> minimal/prompt-chain.txt; the chain reply -> t1 (Cost Center) and the known ot:Organization (ot:Organization, Name); Accept Cost Center; Merge with… on t1 lists ot:Organization (known); Merge; Split… lists Name and Cost Center',
      s0.st.startsWith('Validated:') && m0.prompts.length === 1 && m0.prompts[0].text === read('minimal/prompt-chain.txt') &&
      JSON.stringify(s0.placed[0].blocks.map((b) => [b.name, b.items])) === JSON.stringify([['t1', [CCK]], [ORGK, [ORGK, NAMEK]]]) &&
      s0.choices.some((c) => c[0] === ORGK && c[1]) && JSON.stringify(s0.dlg) === JSON.stringify([NAMEK, CCK]),
      JSON.stringify({ st: s0.st, prompts: m0.prompts.length, same: m0.prompts[0] && m0.prompts[0].text === read('minimal/prompt-chain.txt'), placed: s0.placed, choices: s0.choices, dlg: s0.dlg }));
    check('W-PRO8-Δ34 (a), restated (S4 B): Split Name -> Split from ot:Organization holds Name: Open after the split (exactly), data-reopened split, cells Nothing selected with the split text, node open after the split, the outcome; Accept and Reject enabled; Keep as carried reads the reopened line (exactly); no stale text; Undo merge enabled',
      JSON.stringify(a.split) === JSON.stringify([NAMEK]) && a.dec === OPEN_S(ND, ORG0) && a.reopened === 'split' &&
      a.cells.length > 0 && a.cells.every((x) => x[0] === 'Nothing selected.' && x[1] === 'The carried value is not saved after the split: Save SDD lists it as open.') &&
      a.node && a.node[0] === 'open after the split' && JSON.stringify(a.outcome) === JSON.stringify([OUT_OPEN, true, false]) && JSON.stringify(a.ctls) === JSON.stringify(['enabled', 'enabled']) &&
      a.keep === SPLIT_KEEP && a.reconsider === null && a.cc === `Accepted by ${ND}` && a.stale === null && a.undo.present && !a.undo.disabled && a.undo.blocked === null,
      JSON.stringify(a));
    check('W-PRO8-Δ34 (a), restated: Save SDD -> open exactly Name; ot:Organization byte-identical to minimal/sdd.jsonld\'s; Cost Center about ot:Organization accepted by Aaron Damiano; no mapping for Name',
      Boolean(v) && JSON.stringify(v.open) === JSON.stringify([NAMEK]) && JSON.stringify(v.mappings.find((y) => y.key === ORGK)) === JSON.stringify(prev.mappings.find((y) => y.key === ORGK)) &&
      Boolean(cc) && cc.about === ORGK && cc.acceptance.by === ND && !v.mappings.some((y) => y.key === NAMEK),
      JSON.stringify(v ? { open: v.open, keys: v.mappings.map((y) => [y.key, y.about]) } : out));
  } catch (e) { check('W-PRO8-Δ34 (a) (driver)', false, e.stack || String(e)); }
  try {
    await d34('W-PRO8-Δ34 (b)');
    await ev(`${HELPERS} click('Keep as carried', item(${JSON.stringify(NAMEK)}));`);
    const b1 = await r20(`return { dec: dec(${JSON.stringify(NAMEK)}), reopened: reopened(${JSON.stringify(NAMEK)}), reconsider: ${effectOf(NAMEK, 'reconsider')}, keep: ${effectOf(NAMEK, 'keep')} };`);
    const n0 = (await exportOf(`click('Export review details');`)).prompts.length;
    await ev(`${HELPERS} click('Build prompt');`);
    const m1 = await exportOf(`click('Export review details');`);
    const want1 = fs.readFileSync(cliInputs('minimal-organization.json', 'minimal/sdd.jsonld', [ORGK, NAMEK]).prompt, 'utf8');
    await ev(`${HELPERS} click('Clear decision', ${splitBlock});`);
    const b2 = await r20(`const b = item(${JSON.stringify(NAMEK)}).closest('[data-testid="thing"]');
      return { dec: dec(${JSON.stringify(NAMEK)}), reopened: reopened(${JSON.stringify(NAMEK)}), block: b ? [b.dataset.thing ?? null, b.dataset.splitFrom ?? null] : null, outcome: outcome(${JSON.stringify(NAMEK)}) };`);
    await ev(`${HELPERS} click('Build prompt');`);
    const m2 = await exportOf(`click('Export review details');`);
    const want2 = fs.readFileSync(cliInputs('minimal-organization.json', 'minimal/sdd.jsonld', [ORGK]).prompt, 'utf8');
    const acts = (m2.acts || []).map(actRow);
    const nameLine = (t) => t.includes(`"key":${JSON.stringify(NAMEK)}`);
    check('W-PRO8-Δ34 (b), restated (S4 B, S8): Keep as carried on Name -> still Open after the split, data-reopened split, its Reconsider line the reopened form (exactly); Build prompt -> one batch equal to C-S3 with --keys ot:Organization and Name (Name\'s line)',
      b1.dec === OPEN_S(ND, ORG0) && b1.reopened === 'split' && b1.reconsider === SPLIT_RECONSIDER && b1.keep === null &&
      m1.prompts.length === n0 + 1 && m1.prompts[n0].text === want1 && nameLine(m1.prompts[n0].text),
      JSON.stringify({ b1, prompts: [n0, m1.prompts.length], same: m1.prompts[n0] && m1.prompts[n0].text === want1 }));
    check('W-PRO8-Δ34 (b), restated: Clear decision on Split from ot:Organization -> Name Accepted by Aaron Damiano again, in the known block ot:Organization, no outcome; Build prompt -> no line for Name (C-S3 with --keys ot:Organization); the acts: three Reconsiders, Accept of Cost Center, Merge, Split, Keep as carried of Name, the Split\'s Clear decision',
      b2.dec === `Accepted by ${ND}` && b2.reopened === null && JSON.stringify(b2.block) === JSON.stringify([ORGK, null]) && b2.outcome === null &&
      m2.prompts.length === n0 + 2 && m2.prompts[n0 + 1].text === want2 && !nameLine(m2.prompts[n0 + 1].text) &&
      JSON.stringify(acts.map((x) => x[0])) === JSON.stringify(['reconsider', 'reconsider', 'reconsider', 'decide', 'merge', 'split', 'keepCarried', 'clearSplit']) &&
      JSON.stringify([0, 1, 2, 3, 6].map((i) => acts[i][1])) === JSON.stringify([ORGK, NAMEK, CCK, CCK, NAMEK]) && acts[3][2] === 'accept' &&
      !acts.some((x) => x[1] === NAMEK && x[0] === 'decide'),
      JSON.stringify({ b2, prompts: m2.prompts.length, same: m2.prompts[n0 + 1] && m2.prompts[n0 + 1].text === want2, acts }));
  } catch (e) { check('W-PRO8-Δ34 (b) (driver)', false, e.stack || String(e)); }

  // Second settlement S4 B (the builder's own): under a merge, Keep as carried's and Reconsider's reopened lines; Clear
  // decision on an Accept that clearing would leave reopened.
  try {
    await d33('S4 (merge)');
    const k = await r20(`return ${effectOf(CCK, 'keep')};`);
    await ev(`${HELPERS} click('Keep as carried', item(${JSON.stringify(CCK)}));`);
    const r = await r20(`return ${effectOf(CCK, 'reconsider')};`);
    await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(CCK)}));`);
    await acceptIn(CCK);
    const c = await r20(`return ${effectOf(CCK, 'clear')};`);
    await ev(`${HELPERS} click('Clear decision', item(${JSON.stringify(CCK)}));`);
    const after = await r20(`return { dec: dec(${JSON.stringify(CCK)}), reopened: reopened(${JSON.stringify(CCK)}) };`);
    check('S4 B (second settlement) under W-PRO8-Δ33\'s merge: Keep as carried, Reconsider and Clear decision on Cost Center read their reopened merge forms (exactly); Clear decision -> Open after the merge again',
      k === 'Stops reconsidering. Nothing changes while the merge stands: Save SDD lists this attribute mapping as open, and the next Build prompt includes it. If the merge is undone before you decide, the carried value, with its acceptance, is saved again.' &&
      r === 'Marks this attribute mapping for a new decision. Nothing changes while the merge stands: Save SDD lists this attribute mapping as open. If the merge is undone before you decide, the carried value is what will be saved unless you decide again, and the next Build prompt includes it.' &&
      c === 'Undoes your decision in this session. While the merge stands, the carried value is not saved: Save SDD lists this attribute mapping as open.' &&
      after.reopened === 'merge' && after.dec === OPEN_M(ND, CCTT, ORGT),
      JSON.stringify({ k, r, c, after }));
  } catch (e) { check('S4 (merge) (driver)', false, e.stack || String(e)); }

  // Second settlement S5 B (the builder's own): Name, carried and reconsidered, about the known ot:Organization, which an
  // undetermined merge (two types' referents) puts into t1: it keeps its carried presentation.
  try {
    await fresh('S5');
    await rerunInPage('minimal/sdd.jsonld', 'minimal-organization.json', [ORGK, NAMEK, CCK]);
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-org-process.txt'));
    await mergeIn('t1', ORGK);
    const a = await r20(`const n = document.querySelector('[data-testid="merge-note"]');
      return { note: noteTxt(n), dec: dec(${JSON.stringify(NAMEK)}), reopened: reopened(${JSON.stringify(NAMEK)}), cells: selCells(${JSON.stringify(NAMEK)}), node: node(${JSON.stringify(NAMEK)}),
        outcome: outcome(${JSON.stringify(NAMEK)}), keep: ${effectOf(NAMEK, 'keep')}, open: document.body.textContent.includes('Open after the merge') };`);
    const out = await save();
    check('S5 B (second settlement): under an undetermined merge that would reopen Name, Name reads the Reconsidering text, no data-reopened; its cells the carried value with the carried text; its node carried … reconsidered; no outcome; Keep as carried\'s carried line; no Open after the merge on the page; Save SDD refused',
      st.startsWith('Validated:') && a.dec === RECONS && a.reopened === null && a.cells.length > 0 &&
      a.cells.every((c) => c[0] !== 'Nothing selected.' && c[1] === "The previous SDD's value, carried. This is not a new acceptance.") &&
      a.node && a.node[0] === 'carried from the previous SDD, reconsidered' && a.outcome === null &&
      a.keep === 'Stops reconsidering: the carried value, with its acceptance, stays selected, and what Save SDD records does not change.' && !a.open && out.refused,
      JSON.stringify({ st, a, out: out.refused }));
  } catch (e) { check('S5 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ35 (P-Q1): Undo merge waits for the split that depends on it.
  const d35 = async (step, moved) => {
    await u3Open(step);
    await mergeIn('t2', 't1');
    await ev(`${HELPERS} click('Split…', thing('t1')); const d = document.querySelector('[data-testid="dialog-split"]');
      $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === ${JSON.stringify(moved)}).click(); click('Split', d);`);
  };
  try {
    await d35('W-PRO8-Δ35 (a)', CCK);
    const BLOCKED = 'This merge cannot be undone while the split that moved Cost Center stands. Clear decision on that split first, then Undo merge.';
    const a = await r20(`const n = document.querySelector('[data-testid="merge-note"]'); const u = btn('Undo merge', n);
      const ids = (u.getAttribute('aria-describedby') || '').split(' ').filter(Boolean); const desc = ids.map((i) => txt(document.getElementById(i))).join(' ');
      return { undo: undoOf(n), desc, split: $$('[data-testid="thing"]').filter((b) => b.dataset.splitFrom).map((b) => [b.dataset.splitFrom, $$('[data-testid="item"]', b).map((x) => x.dataset.key)]) };`);
    const before = await sectionsOf();
    await u3(`btn('Undo merge', document.querySelector('[data-testid="merge-note"]')).click();`);
    const after = await sectionsOf();
    const acts1 = ((await exportOf(`click('Export review details');`)).acts || []).map((x) => x.act);
    const go = await ev(`${HELPERS} window.scrollTo(0, 0); document.querySelector('[data-testid="undo-merge-blocked-link"]').click(); const el = document.activeElement; const r = el.getBoundingClientRect();
      return { split: el.dataset.splitFrom || null, testid: el.dataset.testid || null, inView: r.bottom > 0 && r.top < innerHeight };`);
    await ev(`${HELPERS} click('Clear decision', $$('[data-testid="thing"]').find((b) => b.dataset.splitFrom === 't1'));`);
    const c = await r20(`const n = document.querySelector('[data-testid="merge-note"]'); return { undo: undoOf(n), t1: $$('[data-testid="item"]', thing('t1')).map((x) => x.dataset.key), text: document.body.textContent.includes('This merge cannot be undone') };`);
    await u3(`click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const d = await r20(`return { t1: thing('t1') ? $$('[data-testid="item"]', thing('t1')).map((x) => x.dataset.key) : null, t2: thing('t2') ? $$('[data-testid="item"]', thing('t2')).map((x) => x.dataset.key) : null };`);
    const acts2 = ((await exportOf(`click('Export review details');`)).acts || []).map((x) => x.act);
    check('W-PRO8-Δ35 (a) (P-Q1) Merge t2 into t1, Split t1 moving Cost Center -> Undo merge present and disabled, its effect line unchanged, then exactly the blocked text (Cost Center quoted) and Go to the split; the text is its accessible description; a press changes nothing and records nothing',
      JSON.stringify(a.split) === JSON.stringify([['t1', [CCK]]]) && a.undo.present && a.undo.disabled && a.undo.effect === UNDO_EFFECT && a.undo.blocked === BLOCKED &&
      JSON.stringify(a.undo.quoted) === JSON.stringify(['Cost Center']) && a.undo.link === 'Go to the split' && a.undo.after && a.undo.describedBy.includes(a.undo.blockedId) && a.desc.includes(BLOCKED) &&
      JSON.stringify(before) === JSON.stringify(after) && JSON.stringify(acts1) === JSON.stringify(['merge', 'split']),
      JSON.stringify({ a, same: JSON.stringify(before) === JSON.stringify(after), acts1 }));
    check('W-PRO8-Δ35 (a) Go to the split focuses the Split from t1 block in view; Clear decision on it -> Cost Center in t1\'s block, no blocked text, Undo merge enabled; Undo merge -> t2 holds Cost Center, t1 Name; the acts Merge, Split, Clear decision, Clear decision',
      go.split === 't1' && go.inView && !c.undo.disabled && c.undo.blocked === null && c.undo.link === null && !c.text && c.undo.describedBy.length === 1 &&
      JSON.stringify(c.t1) === JSON.stringify([ORGK, NAMEK, CCK]) && JSON.stringify(d.t2) === JSON.stringify([CCK]) && JSON.stringify(d.t1) === JSON.stringify([ORGK, NAMEK]) &&
      JSON.stringify(acts2) === JSON.stringify(['merge', 'split', 'clearSplit', 'clearMerge']),
      JSON.stringify({ go, c, d, acts2 }));
  } catch (e) { check('W-PRO8-Δ35 (a) (driver)', false, e.stack || String(e)); }
  try {
    await d35('W-PRO8-Δ35 (b)', NAMEK);
    const b = await r20(`const n = document.querySelector('[data-testid="merge-note"]'); return { undo: undoOf(n), text: document.body.textContent.includes('This merge cannot be undone') };`);
    await u3(`click('Undo merge', document.querySelector('[data-testid="merge-note"]'));`);
    const c = await r20(`const sp = $$('[data-testid="thing"]').find((x) => x.dataset.splitFrom === 't1');
      return { t2: thing('t2') ? $$('[data-testid="item"]', thing('t2')).map((x) => x.dataset.key) : null, split: sp ? $$('[data-testid="item"]', sp).map((x) => x.dataset.key) : null };`);
    check('W-PRO8-Δ35 (b) the control: Split t1 moving Name (which the merge did not bring) -> Undo merge enabled, no blocked text; Undo merge -> t2 holds Cost Center, Split from t1 still holds Name',
      b.undo.present && !b.undo.disabled && b.undo.blocked === null && !b.text && JSON.stringify(c.t2) === JSON.stringify([CCK]) && JSON.stringify(c.split) === JSON.stringify([NAMEK]),
      JSON.stringify({ b, c }));
  } catch (e) { check('W-PRO8-Δ35 (b) (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ36 (Q-M8-4 A): the Relation chooser while a reconsidered type waits for a reply.
  try {
    await fresh('W-PRO8-Δ36');
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization.json', [CCK]);
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-cost-center.txt'));
    const CHOOSER = `const sel = item(${JSON.stringify(CCK)}).querySelector('select[aria-label="Relation"]');
      return sel ? { groups: $$('optgroup', sel).map((g) => [g.label, $$('option', g).map((o) => o.value)]), value: sel.value } : null;`;
    const c0 = await ev(`${HELPERS} ${CHOOSER}`);
    await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(ORGK)}));`);
    const org = await r20(`return { dec: dec(${JSON.stringify(ORGK)}), stale: stale() };`);
    const c1 = await ev(`${HELPERS} ${CHOOSER}`);
    const first = c1 && c1.groups.find((g) => g[1].length > 0);
    if (first) await ev(`${HELPERS} const sel = item(${JSON.stringify(CCK)}).querySelector('select[aria-label="Relation"]'); sel.value = ${JSON.stringify(first ? first[1][0] : '')}; sel.dispatchEvent(new Event('change', { bubbles: true }));`);
    await ev(`${HELPERS} click('Keep as carried', item(${JSON.stringify(ORGK)}));`);
    const c2 = await ev(`${HELPERS} ${CHOOSER}`);
    const cleared = await ev(`${HELPERS} return txt(item(${JSON.stringify(CCK)}).querySelector('[data-testid="relation-cleared"]'));`);
    check('W-PRO8-Δ36 (Q-M8-4 A) Reconsider ot:Organization (no reply covers it) -> Reconsidering, the stale text; Cost Center\'s chooser holds exactly the same groups, headings, counts and options (its carried class); choose the first option; Keep as carried -> kept, nothing cleared',
      st.startsWith('Validated:') && Boolean(c0) && org.dec === RECONS && org.stale === STALE && JSON.stringify(c1 && c1.groups) === JSON.stringify(c0.groups) &&
      Boolean(first) && c2 && c2.value === first[1][0] && cleared === null,
      JSON.stringify({ st, c0: c0 && c0.groups.map((g) => [g[0], g[1].length]), org, c1: c1 && c1.groups.map((g) => [g[0], g[1].length]), c2: c2 && c2.value, cleared }));
  } catch (e) { check('W-PRO8-Δ36 (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ37 (Q-M8-7 A): a known survivor of merges made in two sections offers its acts in both.
  const d37 = async (step) => {
    await fresh(step);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    await typeName(ND);
    const sN = await pasteText(read('minimal/proposal-org-cc-new.txt'));
    await mergeIn('t1', ORGK);
    await nextSecond(); await nextSecond();
    const sK = await pasteText(read('minimal/proposal-org-cc-known.txt'));
    const mid = await sectionsOf();
    await timed(`click('Merge with…', ${blockAt(1, CCT)}); const d = document.querySelector('[data-testid="dialog-merge"]');
      $$('input[type="radio"]', d).find((x) => x.dataset.thing === ${JSON.stringify(ORGK)}).click(); click('Merge', d)`);
    const two = await sectionsOf();
    return { sN, sK, mid, two };
  };
  const d37check = async (step, section) => {
    const { sN, sK, mid, two } = await d37(step);
    const n0 = await actCount();
    const w = await timed(`click('Reject thing', ${blockAt(section, ORGK)})`);
    const after = await r20(`return { dec: [${JSON.stringify(ORGK)}, ${JSON.stringify(CCK)}, ${JSON.stringify(NAMEK)}].map(dec), stale: stale() };`);
    const acts = await actsAfter(n0);
    const hN = mid[0] ? mid[0].h : '', hK = mid[1] ? mid[1].h : '';
    const kOrg0 = mid[1] ? mid[1].blocks.find((b) => b.name === ORGK) : null;
    const nOrg = two[0] ? two[0].blocks.find((b) => b.name === ORGK) : null, kOrg = two[1] ? two[1].blocks.find((b) => b.name === ORGK) : null;
    const acts3 = (b) => b && ['Merge with…', 'Reject thing'].every((x) => b.buttons.includes(x)) && !b.buttons.includes('Confirm assessed') && b.buttons.every((x) => !x.endsWith('(disabled)'));
    check(`${step} (Q-M8-7 A) merge 1 in N, merge 2 in K: K's known ot:Organization block, before merge 2 a pointer with no act; after, each ot:Organization block holds its merge's note and points to the other, with Merge with… and Reject thing enabled, no Confirm assessed; Reject thing on ${section ? 'K' : 'N'}'s -> ot:Organization and Cost Center rejected, Name Reconsidering, the stale text; the acts in key order at the click`,
      sN.startsWith('Validated:') && sK.startsWith('Validated:') && Boolean(kOrg0) && kOrg0.from === `t1 of Reply ${hN} is merged into ${ORGK}; the merge is on its block in Reply ${hN}. Go to the merge` &&
      !kOrg0.buttons.includes('Reject thing') && !kOrg0.buttons.includes('Merge with…') &&
      Boolean(nOrg) && Boolean(kOrg) && nOrg.notes.length === 1 && kOrg.notes.length === 1 && JSON.stringify(kOrg.items) === JSON.stringify([ORGK, CCK]) &&
      nOrg.from === `${CCT} of Reply ${hK} is merged into ${ORGK}; the merge is on its block in Reply ${hK}. Go to the merge` && kOrg.from === kOrg0.from &&
      !two[1].blocks.some((b) => b.name === CCT) && acts3(nOrg) && acts3(kOrg) &&
      JSON.stringify(after.dec) === JSON.stringify([`Rejected by ${ND}`, `Rejected by ${ND}`, RECONS]) && after.stale === STALE &&
      JSON.stringify(acts.map(actRow)) === JSON.stringify([['decide', CCK, 'reject', ND], ['reconsider', NAMEK, null, ND], ['decide', ORGK, 'reject', ND]]) && acts.every((x) => within(x.at, w)),
      JSON.stringify({ sN, sK, mid, two, after, acts: acts.map(actRow) }));
  };
  try { await d37check('W-PRO8-Δ37 (N)', 0); } catch (e) { check('W-PRO8-Δ37 (N) (driver)', false, e.stack || String(e)); }
  try { await d37check('W-PRO8-Δ37 (K)', 1); } catch (e) { check('W-PRO8-Δ37 (K) (driver)', false, e.stack || String(e)); }

  // W-PRO8-Δ38, restated 2026-12-21 (fourth settlement, V1: the second settlement's S2 A is retired; the dialog lists the
  // reply things of the block's own section and the known things): Reject thing reaches a type through a merge. Until
  // this revision the scene merged reply B's t1 with reply A's t1, across reply sections.
  const PENDING = 'are to be merged; the key they will be saved as is not yet determined.';
  /** The choices of the open Merge with… dialog: [thing, report or null, known, choice-thing, thing-known, choice-reply]. */
  const CHOICES = `$$('[data-testid="merge-choice"]', document.querySelector('[data-testid="dialog-merge"]')).map((c) => { const r = c.querySelector('input[type="radio"]');
    return [r.dataset.thing, r.dataset.report || null, r.hasAttribute('data-known'), txt(c.querySelector('[data-testid="choice-thing"]')), txt(c.querySelector('[data-testid="thing-known"]')), txt(c.querySelector('[data-testid="choice-reply"]'))]; })`;
  try {
    await fresh('W-PRO8-Δ38');
    await rerunInPage('minimal/sdd-thing-ice.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const plan = await ev(`${HELPERS} const u = document.querySelector('[data-testid="plan-changed"]'); return u ? txt(u.previousElementSibling) : null;`);
    const built = await exportOf(`click('Export review details');`);
    const promptOk = Boolean(built.prompts && built.prompts.length === 1 && built.prompts[0].text === read('minimal/prompt-org-cc-ice.txt'));
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-org-new-cc-ice-a.txt'));
    const placed = await sectionsOf();
    const carried = await ev(`${HELPERS} const c = document.querySelector('[data-testid="carried"]'); return c ? $$('[data-testid="item"]', c).map((i) => [i.dataset.key, txt(i.querySelector('[data-testid="decision"]'))]) : null;`);
    const dlg = await ev(`${HELPERS} click('Merge with…', ${blockAt(0, 't1')}); const cs = ${CHOICES}; const d = document.querySelector('[data-testid="dialog-merge"]');
      $$('input[type="radio"]', d).find((x) => x.dataset.thing === ${JSON.stringify(ORGK)}).click(); click('Merge', d); return cs;`);
    const merged = await ev(`${HELPERS} return $$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, noteTxt(n)]);`);
    const out = await save();
    const n0 = await actCount();
    const w = await timed(`click('Reject thing', $$('[data-testid="merge-note"]')[0].closest('[data-testid="thing"]'))`);
    const after = await r20(`return { dec: [${JSON.stringify(ORGK)}, ${JSON.stringify(NAMEK)}, ${JSON.stringify(CCK)}].map(dec), stale: stale() };`);
    const acts = await actsAfter(n0);
    check('W-PRO8-Δ38, restated (fourth settlement V1) minimal/sdd-thing-ice.jsonld, v2 -> Changed (1); Reconsider ot:Organization; the prompt equals minimal/prompt-org-cc-ice.txt; reply A -> t1 [ot:Organization], th:at:Organization/Cost Center [Cost Center], Name carried reading Accepted by Aaron Damiano; Merge with… on t1 lists known things only (data-known, no data-report), ot:Organization as an organizational unit (Organization) with Known from the previous SDD; Merge -> one note, the undetermined text; Save SDD refused; Reject thing on the block that shows the merge -> ot:Organization rejected, Name Reconsidering, the stale text, Cost Center undecided; after the Reconsider and the Merge, exactly two acts in key order at the click',
      plan === 'Changed (1)' && promptOk && st.startsWith('Validated:') && placed.length === 1 &&
      JSON.stringify(placed[0].blocks.map((b) => [b.name, b.items])) === JSON.stringify([['t1', [ORGK]], [CCT, [CCK]]]) &&
      JSON.stringify(carried) === JSON.stringify([[NAMEK, `Accepted by ${ND}`]]) &&
      dlg.length > 0 && dlg.every((c) => c[2] && c[1] === null) && dlg.some((c) => c[0] === ORGK && c[3] === ORGT && c[4] === 'Known from the previous SDD') &&
      merged.length === 1 && Boolean(merged[0][1]) && merged[0][1].includes(PENDING) && out.refused && n0 === 2 &&
      JSON.stringify(after.dec) === JSON.stringify([`Rejected by ${ND}`, RECONS, '']) && after.stale === STALE &&
      JSON.stringify(acts.map(actRow)) === JSON.stringify([['reconsider', NAMEK, null, ND], ['decide', ORGK, 'reject', ND]]) && acts.every((x) => within(x.at, w)),
      JSON.stringify({ plan, promptOk, st, placed: placed.map((g) => g.blocks.map((b) => [b.name, b.items])), carried, dlg, merged, out: out.refused, n0, after, acts: acts.map(actRow) }));
  } catch (e) { check('W-PRO8-Δ38 (driver)', false, e.stack || String(e)); }
  // Fourth settlement V1 (UI-CONTRACT *Merge with… candidates*; the builder's own): with two reply sections shown, each
  // reply thing's choice in the dialog carries the data-report of the reply whose block was pressed, never another's.
  try {
    await fresh('V1 (two sections)');
    await relayMinimal('minimal/proposal-things.txt');
    await typeName(ND);
    await acceptIn(ORGK);
    await nextSecond();
    const sB = await pasteText(read('minimal/proposal-things-mappings-first.txt'));
    const shas = await ev(`${HELPERS} return $$('[data-testid="reply"]').map((g) => g.dataset.report);`);
    const dlgOf = (i) => ev(`${HELPERS} click('Merge with…', ${blockAt(i, 't1')}); const cs = ${CHOICES}; click('Cancel', document.querySelector('[data-testid="dialog-merge"]')); return cs;`);
    const dB = await dlgOf(1), dA = await dlgOf(0);
    const h = (i) => (shas[i] ? shas[i].slice(0, 8) : '');
    check('Fourth settlement V1 (UI-CONTRACT Merge with… candidates) Accept ot:Organization on A; B -> two sections; Merge with… on B\'s t1 lists B\'s t2 alone, with B\'s data-report and In Reply {hB}; on A\'s t1, A\'s t2 alone, with In Reply {hA}; no choice of the other section',
      sB.startsWith('Validated:') && shas.length === 2 &&
      JSON.stringify(dB.map((c) => [c[0], c[1], c[2], c[5]])) === JSON.stringify([['t2', shas[1], false, `In Reply ${h(1)}`]]) &&
      JSON.stringify(dA.map((c) => [c[0], c[1], c[2], c[5]])) === JSON.stringify([['t2', shas[0], false, `In Reply ${h(0)}`]]),
      JSON.stringify({ sB, dB, dA }));
  } catch (e) { check('V1 (two sections) (driver)', false, e.stack || String(e)); }

  // Fourth settlement V2 (the judge's AP-Q1; CV-O3; the builder's own scenes): a split never reopens a carried attribute
  // that SDD R-S39 refuses to move: one about another thing, or about `record`. It keeps its carried presentation.
  const KEPT = (k) => `return { dec: dec(${JSON.stringify(k)}), reopened: reopened(${JSON.stringify(k)}), cells: selCells(${JSON.stringify(k)}), node: node(${JSON.stringify(k)}),
    outcome: outcome(${JSON.stringify(k)}), keep: ${effectOf(k, 'keep')}, split: $$('[data-testid="thing"]').filter((b) => b.dataset.splitFrom).map((b) => $$('[data-testid="item"]', b).map((x) => x.dataset.key)),
    open: document.body.textContent.includes('Open after the split'), dash: document.body.textContent.includes('— (—)') };`;
  const keptOk = (a, k) => a.dec === RECONS && a.reopened === null && a.cells.length > 0 &&
    a.cells.every((c) => c[0] !== 'Nothing selected.' && c[1] === "The previous SDD's value, carried. This is not a new acceptance.") &&
    a.node && a.node[0] === 'carried from the previous SDD, reconsidered' && a.outcome === null &&
    a.keep === 'Stops reconsidering: the carried value, with its acceptance, stays selected, and what Save SDD records does not change.' &&
    JSON.stringify(a.split) === JSON.stringify([[k]]) && !a.open && !a.dash;
  const splitIn = (block, k) => ev(`${HELPERS} click('Split…', ${block}); const d = document.querySelector('[data-testid="dialog-split"]');
    $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === ${JSON.stringify(k)}).click(); click('Split', d);`);
  try {
    await fresh('V2 (another thing)');
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK, NAMEK]);
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-org-name-cc-known-a.txt'));
    const placed = await sectionsOf();
    await splitIn(blockAt(0, CCT), NAMEK);
    const a = await r20(KEPT(NAMEK));
    const out = await save();
    check('Fourth settlement V2, about another thing: minimal/sdd-things.jsonld, v2, Reconsider ot:Organization and Name; minimal/proposal-org-name-cc-known-a.txt -> Name and Cost Center in the known block th:at:Organization/Cost Center; Split… of it moving Name (carried about ot:Organization) -> Name in the split block, the Reconsidering text, no data-reopened; its cells the carried value with the carried text; its node carried … reconsidered; no outcome; Keep as carried\'s carried line; no Open after the split; Save SDD refused',
      st.startsWith('Validated:') && placed[0] && JSON.stringify(placed[0].blocks.map((b) => [b.name, b.items])) === JSON.stringify([[ORGK, [ORGK]], [CCT, [NAMEK, CCK]]]) &&
      keptOk(a, NAMEK) && out.refused,
      JSON.stringify({ st, placed: placed.map((g) => g.blocks.map((b) => [b.name, b.items])), a, out: out.refused }));
  } catch (e) { check('V2 (another thing) (driver)', false, e.stack || String(e)); }
  try {
    // Session 1: Name accepted about `record` and saved.
    await fresh('V2 (record), session 1');
    await rerunInPage(null, 'minimal-organization.json', []);
    await typeName(ND);
    const sk1 = /skeleton: ([0-9a-f]{64})/.exec(((await exportOf(`click('Export review details');`)).prompts || [{ text: '' }])[0].text);
    const UNIT = { id: 't1', class: 'cco:ont00001180', label: 'an organizational unit', evidence: [ORGK], rationale: 'Each record is about one organizational unit.' };
    const reply1 = JSON.stringify({ skeletonSha256: sk1 ? sk1[1] : '', batch: '1/1', things: [UNIT], mappings: [{ ...ORG_M, referent: 't1' }, { ...NAME_M, about: 'record', role: null }, { ...CC_M, about: 't1' }] }, null, 2);
    const st1 = await pasteText(reply1);
    for (const k of [ORGK, NAMEK, CCK]) await acceptIn(k);
    const s1 = await save();
    const prev = path.join(WORK, 'v2-record-previous.jsonld');
    if (s1.text) fs.writeFileSync(prev, s1.text);
    const prevName = s1.text ? parsed(s1.text).mappings.find((m) => m.key === NAMEK) : null;
    // Session 2: that SDD as the previous SDD; Name and Cost Center reconsidered; a reply puts both about t4; Split t4 moving Name.
    await fresh('V2 (record), session 2');
    await setFile('input[aria-label="Open previous SDD"]', prev, "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', SCHEMA('minimal-organization.json'), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    for (const k of [NAMEK, CCK]) await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(k)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    await typeName(ND);
    const sk2 = /skeleton: ([0-9a-f]{64})/.exec(((await exportOf(`click('Export review details');`)).prompts || [{ text: '' }])[0].text);
    const reply2 = JSON.stringify({ skeletonSha256: sk2 ? sk2[1] : '', batch: '1/1', things: [{ ...UNIT, id: 't4', label: 'a business unit', evidence: [NAMEK, CCK] }], mappings: [{ ...NAME_M, about: 't4' }, { ...CC_M, about: 't4' }] }, null, 2);
    const st2 = await pasteText(reply2);
    await splitIn(`thing('t4')`, NAMEK);
    const a = await r20(KEPT(NAMEK));
    const out = await save();
    check('Fourth settlement V2, about record: session 1 accepts Name about record and saves; session 2 opens that SDD, Reconsider Name and Cost Center, a reply puts both about t4; Split… of t4 moving Name -> Name in the split block, the Reconsidering text, no data-reopened, its carried cells, node and Keep line, no outcome; no Open after the split and no — (—) on the page; Save SDD refused',
      st1.startsWith('Validated:') && Boolean(prevName) && prevName.about === 'record' && st2.startsWith('Validated:') && keptOk(a, NAMEK) && out.refused,
      JSON.stringify({ st1, prevName, st2, a, out: out.refused }));
  } catch (e) { check('V2 (record) (driver)', false, e.stack || String(e)); }
  // J-M8-19 (S10; S5, CV-O3; the builder's own scene, with the page unchanged): Reject thing on the known type ot:Organization,
  // into which a merge put th:at:Organization/Cost Center, records nothing for Cost Center, which the merge reopened. The
  // rejected type's thing is not written, so the merge's survivor is no longer determined: the save is refused on it, and
  // Cost Center, reconsidered, keeps its carried presentation (S5) and reads the Reconsidering text.
  try {
    await fresh('J-M8-19');
    await rerunInPage('minimal/sdd-org-cc-known.jsonld', 'minimal-organization-v2.json', [ORGK, CCK]);
    await typeName(ND);
    const st = await pasteText(read('minimal/proposal-org-cc-known.txt'));
    await mergeIn(CCT, ORGK);
    const b = await r20(`return { reopened: reopened(${JSON.stringify(CCK)}), dec: dec(${JSON.stringify(CCK)}) };`);
    const n0 = await actCount();
    const w = await timed(`click('Reject thing', thing(${JSON.stringify(ORGK)}))`);
    const acts = await actsAfter(n0);
    const a = await r20(`return { reopened: reopened(${JSON.stringify(CCK)}), dec: dec(${JSON.stringify(CCK)}), org: dec(${JSON.stringify(ORGK)}), outcome: outcome(${JSON.stringify(CCK)}),
      note: noteTxt(document.querySelector('[data-testid="merge-note"]')) };`);
    const out = await save();
    check('J-M8-19 (S10; S5) minimal/sdd-org-cc-known.jsonld, v2, Reconsider ot:Organization and Cost Center; minimal/proposal-org-cc-known.txt; Merge th:at:Organization/Cost Center into ot:Organization -> Cost Center Open after the merge (Dana\'s carried acceptance); Reject thing on ot:Organization -> two acts (Reconsider Name, Reject ot:Organization), none for Cost Center; the merge note undetermined; Cost Center the Reconsidering text, no data-reopened, no outcome; Save SDD refused',
      st.startsWith('Validated:') && b.reopened === 'merge' && b.dec === OPEN_M('Dana', CCTT, ORGT) &&
      JSON.stringify(acts.map(actRow)) === JSON.stringify([['reconsider', NAMEK, null, ND], ['decide', ORGK, 'reject', ND]]) && acts.every((x) => within(x.at, w)) &&
      a.org === `Rejected by ${ND}` && Boolean(a.note) && a.note.includes(PENDING) && a.reopened === null && a.dec === RECONS.replace(ND, 'Dana') && a.outcome === null && out.refused,
      JSON.stringify({ st, b, acts: acts.map(actRow), a, out: out.refused }));
  } catch (e) { check('J-M8-19 (driver)', false, e.stack || String(e)); }

  // T2's own case (the builder's check; the third settlement, T2; UI-CONTRACT *Acts exported*, CV-O2; J-M8-18 was
  // withdrawn: in the judge's session the Split was made on the known thing's own block): a split of a reply's thing t4, then a merge
  // of t4 with the known thing ot:Organization, then Clear decision on the split. The Split act and the Clear decision
  // that clears it name t4 as the split was made, by its report and id, never the known thing's key.
  const T4 = { id: 't4', class: 'cco:ont00001180', label: 'a business unit', evidence: [NAMEK, CCK], rationale: 'The record names a unit.' };
  const j18 = async (step, fromKnown) => {
    await fresh(step);
    const x = cliInputs('minimal-organization.json', 'minimal/sdd-things.jsonld', [NAMEK, CCK]);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization.json', [NAMEK, CCK]);
    await typeName(ND);
    const st = await pasteText(replyOf(x, [T4], [{ ...CC_M, about: 't4' }, { ...NAME_M, about: 't4' }]));
    const sha = await ev(`${HELPERS} return $$('[data-testid="reply"]')[0].dataset.report;`);
    await ev(`${HELPERS} click('Split…', thing('t4')); const d = document.querySelector('[data-testid="dialog-split"]');
      $$('input[type="checkbox"]', d).find((b) => b.getAttribute('aria-label') === ${JSON.stringify(NAMEK)}).click(); click('Split', d);`);
    if (fromKnown) {
      await ev(`${HELPERS} click('Merge with…', thing(${JSON.stringify(ORGK)})); const d = document.querySelector('[data-testid="dialog-merge"]');
        $$('input[type="radio"]', d).find((x) => x.dataset.thing === 't4').click(); click('Merge', d);`);
    } else await mergeIn('t4', ORGK);
    const label = await ev(`${HELPERS} const b = $$('[data-testid="thing"]').find((x) => x.dataset.splitFrom); return b ? b.dataset.splitFrom : null;`);
    await ev(`${HELPERS} click('Clear decision', $$('[data-testid="thing"]').find((x) => x.dataset.splitFrom));`);
    const acts = (await exportOf(`click('Export review details');`)).acts || [];
    const T4REF = JSON.stringify({ report: sha, id: 't4' });
    const split = acts.findIndex((a) => a.act === 'split');
    const clear = acts.find((a) => a.act === 'clearSplit');
    check(`J-M8-18 (third settlement T2)${fromKnown ? ' (Merge with… on the known block)' : ''}: Split t4 (Name); Merge t4 with ot:Organization; Clear decision on the split -> the Split act and its Clear decision name t4 by its report and id, the Clear decision clears the Split; the block\'s label as built (Q-M8-11)`,
      st.startsWith('Validated:') && split >= 0 && JSON.stringify(acts[split].thing) === T4REF && Boolean(clear) && JSON.stringify(clear.thing) === T4REF && clear.clears === split &&
      JSON.stringify(clear.attributes) === JSON.stringify([NAMEK]),
      JSON.stringify({ st, label, acts: acts.map((a) => [a.act, a.thing ?? a.things ?? a.key, a.clears]) }));
  };
  try { await j18('J-M8-18', false); } catch (e) { check('J-M8-18 (driver)', false, e.stack || String(e)); }

  // W-PRO1-Δ38 (Q-M8-3 A): a rejected type takes every supplied reply's referent.
  try {
    await fresh('W-PRO1-Δ38');
    await relayMinimal('minimal/proposal-things.txt');
    await typeName(ND);
    await acceptIn(NAMEK);
    await nextSecond();
    const sB = await pasteText(read('minimal/proposal-things-mappings-first.txt'));
    const two = await sectionsOf();
    await ev(`${HELPERS} click('Reject', item(${JSON.stringify(ORGK)})); click('Accept', item(${JSON.stringify(CCK)}));`);
    const out1 = await save();
    const a = await r20(`const rows = $$('[data-save-check]', item(${JSON.stringify(NAMEK)})).filter((r) => r.closest('[data-testid="item-details"]')).map(txt);
      return { rows, outcome: txt(item(${JSON.stringify(NAMEK)}).querySelector('[data-testid="item-outcome"]')), notice: txt(document.querySelector('[data-testid="save-refusal"]')) };`);
    await ev(`${HELPERS} click('Reject thing', ${blockAt(0, 't1')});`);
    const name = await decisionOf(NAMEK);
    const out2 = await save();
    const v = out2.text ? parsed(out2.text) : null;
    const bSha = createHash('sha256').update(fs.readFileSync(W('minimal/proposal-things-mappings-first.txt'))).digest('hex');
    check('W-PRO1-Δ38 (Q-M8-3 A) Accept Name on A; B; Reject ot:Organization and Accept Cost Center on B; Save SDD -> refused, E-ACC-ABOUT at:Organization/Name in Name\'s details, the hint, the notice names both; Reject thing on A\'s t1 -> Name rejected; Save SDD -> Cost Center\'s mapping alone, about th:at:Organization/Cost Center with B\'s provenance, open Name and ot:Organization',
      sB.startsWith('Validated:') && two.length === 2 && out1.refused && out1.count === 0 && a.rows.some((r) => r.startsWith(`E-ACC-ABOUT · ${NAMEK} ·`)) && (a.outcome || '').includes(HINT) &&
      (a.notice || '').includes(NAMEK) && (a.notice || '').includes('E-ACC-ABOUT') && name === `Rejected by ${ND}` &&
      Boolean(v) && v.mappings.length === 1 && v.mappings[0].key === CCK && v.mappings[0].about === CCT && v.mappings[0].provenance.proposalSha256 === bSha &&
      JSON.stringify(v.open) === JSON.stringify([NAMEK, ORGK]),
      JSON.stringify({ sB, out1: out1.refused, a, name, v: v && { mappings: v.mappings.map((m) => [m.key, m.about, m.provenance.proposalSha256 === bSha]), open: v.open } }));
  } catch (e) { check('W-PRO1-Δ38 (driver)', false, e.stack || String(e)); }

  // ---------- J-M4-1 (CV-O4 v1.0): Rerun from current SDD over a version-3 SDD ----------
  // The frozen v2.0.0 project (src/test/fixtures/v200-build-project.json) in a folder of the origin's private file
  // system, which a stand-in showDirectoryPicker returns; the page is served from http://127.0.0.1 (a secure context).
  const V200 = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'test', 'fixtures', 'v200-build-project.json'), 'utf8'));
  const MINIMAL = 'source/schema-20261212T090002Z-3239b1f0.json';
  server = http.createServer((req, res) => {
    if (req.url === '/index.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(fs.readFileSync(path.join(ROOT, 'dist', 'index.html'))); } else { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.protocol === 'http:') window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('v200-build-project');" });
  await fresh('J-M4-1', `http://127.0.0.1:${server.address().port}/index.html`, "Boolean(btn('Open project folder'))");
  await ev(`const files = ${JSON.stringify(V200.files)};
    const root = await navigator.storage.getDirectory();
    try { await root.removeEntry('v200-build-project', { recursive: true }); } catch { /* none yet */ }
    const top = await root.getDirectoryHandle('v200-build-project', { create: true });
    for (const [p, b64] of Object.entries(files)) {
      const parts = p.split('/'); let d = top;
      for (const x of parts.slice(0, -1)) d = await d.getDirectoryHandle(x, { create: true });
      const w = await (await d.getFileHandle(parts.at(-1), { create: true })).createWritable();
      await w.write(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))); await w.close();
    }`);
  await ev(`${HELPERS} click('Open project folder');`);
  await waitFor(`return document.querySelector('[data-testid="schema"][data-key=${JSON.stringify(MINIMAL)}]');`, 'the minimal schema row');
  const cur = await ev(`${HELPERS} const b = $$('[data-testid="badge"]').find((x) => txt(x) === 'current'); return b ? b.closest('[data-testid="sdd"]').dataset.key : null;`);
  await ev(`${HELPERS} document.querySelector('[data-testid="schema"][data-key=${JSON.stringify(MINIMAL)}]').click();`);
  await waitFor("const b = btn('Rerun from current SDD'); return txt(document.querySelector('[data-testid=\"pane-title\"]'))?.startsWith('Schema · ') && b && !b.disabled;", 'the schema pane with Rerun from current SDD');
  await ev(`${HELPERS} click('Rerun from current SDD');`);
  await waitFor("return document.querySelector('[data-testid=\"earlier-release-sdd\"]');", 'the draft with the earlier-release text');
  const j1 = await ev(`${HELPERS} return { title: txt(document.querySelector('[data-testid="pane-title"]')), message: txt(document.querySelector('[data-testid="message"]')),
    earlier: txt(document.querySelector('[data-testid="earlier-release-sdd"]')), previous: Boolean(document.querySelector('[data-testid="previous"]')),
    decided: txt(document.querySelector('[data-testid="decided"]')), carried: $$('[data-testid="decision"]').some((d) => txt(d)) };`);
  const curVersion = cur && V200.files[cur] ? JSON.parse(Buffer.from(V200.files[cur], 'base64').toString('utf8')).sddVersion : null;
  check('J-M4-1 the current SDD is the fixture\'s, version 3', cur === V200.current && curVersion === 3, JSON.stringify([cur, curVersion]));
  check('J-M4-1 Rerun from current SDD over a version-3 SDD: a draft with the earlier-release text, no previous SDD, nothing decided; the message is New SDD from this\'s, never the carried text',
    j1.title && j1.title.startsWith('Draft · ') && j1.earlier === 'This SDD was saved by an earlier release (sddVersion 3). A new SDD from it reopens every item: no acceptance in it is carried, and every item must be decided again.'
      && !j1.previous && !j1.carried && /^0 of [0-9]+ decided$/.test(j1.decided || '') && j1.message === 'New SDD started.' && !/Every mapping is carried/.test(j1.message), JSON.stringify(j1));
  // W-PRO1-Δ30 (c) (2026-12-14; CV-O2, CV-O3, V-O1): in a project, a null-equivalents entry typed and not committed is
  // not in the work file; leaving the field commits it as one act. The same project: New SDD on the minimal schema.
  {
    await ev(`${HELPERS} document.querySelector('[data-testid="schema"][data-key=${JSON.stringify(MINIMAL)}]').click();`);
    await waitFor("const b = btn('New SDD'); return txt(document.querySelector('[data-testid=\"pane-title\"]'))?.startsWith('Schema · ') && b && !b.disabled;", 'the schema pane with New SDD');
    await ev(`${HELPERS} click('New SDD');`);
    await waitFor("return txt(document.querySelector('[data-testid=\"pane-title\"]'))?.startsWith('Draft · ') && Boolean(btn('Build prompt'));", 'the new draft');
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
    const st0 = await pasteText(fs.readFileSync(W('minimal/proposal-pasted.txt'), 'utf8'));
    await typeName('Aaron Damiano');
    await acceptAll3();
    // The draft's work file, read from the project folder: the session whose acts hold this paste's decisions.
    const WORK_ACTS = `const top = await (await navigator.storage.getDirectory()).getDirectoryHandle('v200-build-project');
      const dir = await (await top.getDirectoryHandle('sdd')).getDirectoryHandle('work'); const docs = [];
      for await (const [n, hd] of dir.entries()) if (hd.kind === 'file' && n.endsWith('.json')) { try { docs.push(JSON.parse(await (await hd.getFile()).text())); } catch { /* replaced while read: the next poll reads it */ } }
      const d = docs.find((x) => x.format === 'sdd-work/4' && x.acts.some((a) => a[0] === 'decide')); return d ? d.acts : null;`;
    const DECIDED = `const a = await (async () => { ${WORK_ACTS} })(); return a && a.filter((x) => x[0] === 'decide').length === 3 && txt(document.querySelector('[data-testid="work-status"]'))?.startsWith('Draft saved') ? a : null;`;
    await waitFor(DECIDED, 'the three Accepts in the work file');
    const field = `item(${JSON.stringify(CCK)}).querySelector('input[aria-label="Null-equivalents"]')`;
    await ev(`${HELPERS} ${field}.focus();`);
    for (const ch of ' N/A , -, ') await cdp('Input.insertText', { text: ch });
    await wait(1500);
    const typed = await ev(`${HELPERS} const a = await (async () => { ${WORK_ACTS} })(); return { status: txt(document.querySelector('[data-testid="work-status"]')), focused: document.activeElement === ${field}, ne: a.filter((x) => x[0] === 'setNullEquivalents') };`);
    for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    const left = await waitFor(`const a = await (async () => { ${WORK_ACTS} })(); const ne = a.filter((x) => x[0] === 'setNullEquivalents');
      return ne.length && txt(document.querySelector('[data-testid="work-status"]'))?.startsWith('Draft saved') ? ne : null;`, 'the committed entry in the work file');
    check('W-PRO1-Δ30 (c) in a project: an entry typed without leaving the field -> Draft saved, and the work file holds no null-equivalents act; Tab -> Draft saved, and it holds exactly one, with that entry',
      st0.startsWith('Validated:') && typed.focused && typed.status.startsWith('Draft saved') && typed.ne.length === 0 &&
      left.length === 1 && left[0][1] === CCK && left[0][2] === ' N/A , -, ' && typeof left[0][3] === 'string',
      JSON.stringify({ st0, typed, left }));
  }
  // ---------- UAT-2 (2026-12-19; CV-O4, What a saved SDD records, in cards; UI-CONTRACT UAT-2): W-PRJ-Δ17 to Δ21 ----------
  // Each scene's project is its own folder of the origin's private file system. The stand-in picker below (registered
  // after J-M4-1's, so it is the one that runs) returns the folder sessionStorage names, so a new page opens it again.
  {
    const ORIGIN = `http://127.0.0.1:${server.address().port}/index.html`;
    await cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.protocol === 'http:') window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle(sessionStorage.getItem('sdd-folder') || 'v200-build-project', { create: true });" });
    const FULL_SCHEMA = path.join(ROOT, 'fixtures', 'jira-assets', 'synthetic-it-assets.json');
    const NAME = 'Aaron Damiano';
    const sha = (b) => createHash('sha256').update(b).digest('hex');
    /** Every file of a folder: {path: [sha256, size, lastModified]}. */
    const SNAP = (folder) => `const top = await (await navigator.storage.getDirectory()).getDirectoryHandle(${JSON.stringify(folder)}); const out = {};
      const walk = async (d, pre) => { for await (const [n, hd] of d.entries()) { if (hd.kind === 'directory') await walk(hd, pre + n + '/'); else { const f = await hd.getFile(); const b = new Uint8Array(await f.arrayBuffer());
        out[pre + n] = [[...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join(''), f.size, f.lastModified]; } } };
      await walk(top, ''); return out;`;
    const READ = (folder, p) => `let d = await (await navigator.storage.getDirectory()).getDirectoryHandle(${JSON.stringify(folder)}); const parts = ${JSON.stringify(p)}.split('/');
      for (const x of parts.slice(0, -1)) d = await d.getDirectoryHandle(x); return await (await (await d.getFileHandle(parts.at(-1))).getFile()).text();`;
    /** A folder of the private file system holding `files` ({path: base64}), or empty; the stand-in picker returns it. */
    const putFolder = async (folder, files = {}) => ev(`sessionStorage.setItem('sdd-folder', ${JSON.stringify(folder)}); const files = ${JSON.stringify(files)};
      const root = await navigator.storage.getDirectory(); try { await root.removeEntry(${JSON.stringify(folder)}, { recursive: true }); } catch { /* none yet */ }
      const top = await root.getDirectoryHandle(${JSON.stringify(folder)}, { create: true });
      for (const [p, b64] of Object.entries(files)) { const parts = p.split('/'); let d = top;
        for (const x of parts.slice(0, -1)) d = await d.getDirectoryHandle(x, { create: true });
        const w = await (await d.getFileHandle(parts.at(-1), { create: true })).createWritable(); await w.write(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))); await w.close(); }`);
    const openFolder = async () => {
      await ev(`${HELPERS} click('Open project folder');`);
      return waitFor("return document.querySelector('[data-testid=\"tree\"]') ? 'project' : btn('Make this folder a project') ? 'empty' : null;", 'the folder to open');
    };
    const openSdd = async (key) => {
      await ev(`${HELPERS} document.querySelector('[data-testid="sdd"][data-key=' + JSON.stringify(${JSON.stringify(key)}) + ']').click();`);
      return waitFor(`const t = txt(document.querySelector('[data-testid="pane-title"]')); return t && t.startsWith('SDD · ') && (document.querySelector('[data-testid="review"]') || document.querySelector('[data-testid="sdd-only"]')) ? t : null;`, 'the SDD ' + key);
    };
    /** In an empty folder: Make this folder a project; Add schema; New SDD; Build prompt; the paste; the acts; Save SDD to project. */
    const relayFull = async (step, folder, rejectT1) => {
      await fresh(step, ORIGIN, "Boolean(btn('Open project folder'))");
      await putFolder(folder);
      const empty = await openFolder();
      await ev(`${HELPERS} click('Make this folder a project');`);
      await waitFor("return document.querySelector('[data-testid=\"tree\"]');", 'the project tree');
      await setFile('input[aria-label="Add schema to project"]', FULL_SCHEMA, "return document.querySelector('[data-testid=\"schema\"]');", 'the schema row');
      await ev(`${HELPERS} document.querySelector('[data-testid="schema"]').click();`);
      await waitFor("const b = btn('New SDD'); return txt(document.querySelector('[data-testid=\"pane-title\"]'))?.startsWith('Schema · ') && b && !b.disabled;", 'the schema pane');
      await ev(`${HELPERS} click('New SDD');`);
      await waitFor("return txt(document.querySelector('[data-testid=\"pane-title\"]'))?.startsWith('Draft · ') && Boolean(btn('Build prompt'));", 'the new draft');
      await ev(`${HELPERS} click('Build prompt');`);
      const batches = await waitFor("const b = $$('[data-testid=\"batch\"]'); return b.length ? b.map((x) => txt(x.querySelector('.hash'))) : null;", 'a batch');
      await ev(`${HELPERS} setVal(document.querySelector('textarea[aria-label="Paste reply"]'), ${JSON.stringify(fs.readFileSync(W('full/proposal-valid.txt'), 'utf8'))}); click('Check reply');`);
      const status = await waitFor("return txt(document.querySelector('[data-testid=\"status\"]'));", 'the check status');
      await typeName(NAME);
      await ev(`${HELPERS} click('Confirm assessed', thing('t9'));`);
      let rejected = null;
      if (rejectT1) {
        await ev(`${HELPERS} click('Reject thing', thing('t1'));`);
        rejected = await ev(`${HELPERS} return ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center', 'at:Person/Department'].map((k) => txt(item(k).querySelector('[data-testid="decision"]')));`);
      }
      const bulk = await ev(`${HELPERS} const b = $$('button').find((x) => /^Accept all \\d+ validated$/.test(x.textContent.trim())); if (!b) return null; const t = b.textContent.trim(); b.click();
        const d = $$('[role="dialog"]').find((x) => btn('Confirm', x)); if (d) click('Confirm', d); return t;`);
      const m0 = await ev(`${HELPERS} return txt(document.querySelector('[data-testid="message"]'));`);
      await ev(`${HELPERS} click('Save SDD to project');`);
      const said = await waitFor(`const m = txt(document.querySelector('[data-testid="message"]')); return m !== ${JSON.stringify(m0)} && m && m.startsWith('Saved to the project: ') ? m : document.querySelector('[data-testid="save-refusal"]') ? '(refused)' : null;`, 'the page to answer Save SDD to project', 30000);
      const saved = said.startsWith('Saved to the project: ') ? said.slice('Saved to the project: '.length) : null;
      if (saved) await waitFor(`const t = txt(document.querySelector('[data-testid="pane-title"]')); return t && t.startsWith('SDD · ') && document.querySelector('[data-testid="review"]');`, 'the saved SDD to open');
      const bytes = saved ? await ev(READ(folder, saved)) : null;
      return { empty, batches, status, rejected, bulk, saved, bytes };
    };
    /** The saved view as the harness reads it (UI-CONTRACT UAT-2). */
    const VIEW = `${HELPERS}
      const ends = (r) => (r ? $$('[data-testid="rel-end"]', r).map((e) => [e.dataset.end, e.tagName, e.getAttribute('data-node'), e.hasAttribute('data-unresolved'), txt(e)]) : null);
      const relRow = (r) => { const d = r.querySelector('[data-testid="rel-details"]');
        return { key: r.dataset.key, kind: r.dataset.kind, text: txt(r.querySelector('[data-testid="rel-text"]')), ends: ends(r.querySelector('[data-testid="rel-text"]')),
          acc: txt(r.querySelector('[data-testid="accepted-by"]')), details: $$('[data-testid="detail-line"]', d).map(txt), summary: txt(d && d.querySelector('summary')), open: Boolean(d && d.open),
          order: [...r.children].map((c) => c.dataset.testid) }; };
      const list = (c, id) => { const o = c.querySelector('[data-testid="' + id + '"]'); return o ? { h: txt(o.querySelector('h6')), rows: $$('[data-testid="rel-row"]', o).map(relRow) } : null; };
      const sc = document.querySelector('[data-testid="saved-cards"]'), ix = document.querySelector('[data-testid="relationship-index"]');
      const rv = document.querySelector('[data-testid="review"]'), only = document.querySelector('[data-testid="sdd-only"]');
      const firstItems = document.querySelector('#pane [data-testid="review-items"]');
      const follows = (a, b) => Boolean(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
      const outside = (el) => { if (!el) return ''; const c = el.cloneNode(true); for (const d of c.querySelectorAll('details')) d.remove(); return c.textContent; };
      const pane = document.getElementById('pane');
      return {
        title: txt(document.querySelector('[data-testid="pane-title"]')),
        placed: Boolean(sc && ix && pane.contains(sc) && pane.contains(ix) && follows(sc, ix) && follows(ix, rv || firstItems) && (!only || follows(only, sc))),
        cardsHeading: txt(sc && sc.querySelector('[data-testid="saved-cards-heading"]')),
        cards: sc ? $$('[data-testid="saved-card"]', sc).map((c) => { const d = c.querySelector('[data-testid="saved-card-details"]'); return {
          key: c.getAttribute('data-key'), tab: c.getAttribute('tabindex'), title: txt(c.querySelector('[data-testid="saved-card-title"]')), order: [...c.children].map((x) => x.dataset.testid),
          cols: $$('thead th', c).map((t) => [t.dataset.column, txt(t)]),
          rows: $$('[data-testid="saved-value-row"]', c).map((r) => [r.dataset.row, txt(r.querySelector('th')), txt(r.querySelector('td[data-column="saved"] [data-testid="saved-value"]')), txt(r.querySelector('td[data-column="accepted"] [data-testid="accepted-by"]'))]),
          classInLists: $$('[data-testid="outgoing"] [data-testid="saved-value-row"], [data-testid="incoming"] [data-testid="saved-value-row"]', c).length,
          conn: txt(c.querySelector('[data-testid="connections-heading"]')), out: list(c, 'outgoing'), inc: list(c, 'incoming'),
          none: txt(c.querySelector('[data-testid="no-relationships"]')), connText: [...c.querySelector('[data-testid="connections"]').children].map(txt),
          details: $$('[data-testid="detail-line"]', d).map(txt), summary: txt(d && d.querySelector('summary')), open: Boolean(d && d.open),
          controls: $$('button, input, select, textarea', c).length, isItem: c.matches('[data-testid="item"], [data-testid="type-card"]') }; }) : null,
        indexHeading: txt(ix && ix.querySelector('[data-testid="relationship-index-heading"]')),
        index: ix ? $$('[data-testid="rel-row"]', ix).filter((r) => r.parentElement === ix).map(relRow) : null,
        indexControls: ix ? $$('button, input, select, textarea', ix).length : null,
        indexClass: ix ? $$('[data-testid="saved-value-row"]', ix).length : null,
        plain: outside(sc) + ' ' + outside(ix),
        prompts: rv ? $$('[data-testid="review-prompts"] details', rv).length : null, replies: rv ? $$('[data-testid="review-replies"] details', rv).length : null,
        only: txt(only), replyHead: rv ? txt(rv).includes('Reply 6060198e · batch 1/1 · round 1') : null,
        items: $$('[data-testid="item"]', pane).filter((x) => !x.closest('[data-testid="saved-cards"], [data-testid="relationship-index"]')).map((x) => ({ key: x.dataset.key,
          first: x.firstElementChild ? x.firstElementChild.dataset.testid : null, text: x.firstElementChild && x.firstElementChild.dataset.testid === 'rel-text' ? txt(x.firstElementChild) : null,
          ends: x.firstElementChild && x.firstElementChild.dataset.testid === 'rel-text' ? ends(x.firstElementChild) : null,
          decision: txt(x.querySelector('[data-testid="decision"]')), controls: $$('button, input, select, textarea', x).length })),
      };`;
    const ROWS17 = ['Department: Person → is affiliated with → Organization', 'Manager: Person → is supervised by → Person, in the Manager role', 'Owner: Hardware → is used by → Person',
      'Location: Hardware → located in → Location', 'Containment: Blade Server → continuant part of → Server', 'Containment: Hard Drive → continuant part of → Server',
      'Installed On: Software → generically depends on → Hardware'];
    const TITLES = ['Organization', 'Person', 'Location', 'Hardware', 'Laptop', 'Server', 'Blade Server', 'Hard Drive', 'Software', 'Scan Event'];
    const DESCRIBES = ['Organization (Organization)', 'Person (Person)', 'Location (Facility)', 'Hardware (Material Artifact)', 'Laptop (Computer)', 'Server (Computer)',
      'Blade Server (Computer)', 'Hard Drive (Information Processing Artifact)', 'Software (Descriptive Information Content Entity)', 'Scan Event (Act of Observation)'];
    const ENDS17 = [['ot:Person', 'ot:Organization'], ['ot:Person', 'ot:Person'], ['ot:Hardware', 'ot:Person'], ['ot:Hardware', 'ot:Location'], ['ot:Blade Server', 'ot:Server'],
      ['ot:Hard Drive', 'ot:Server'], ['ot:Software', 'ot:Hardware']];
    const IO17 = { 'ot:Organization': [null, ['at:Person/Department']], 'ot:Person': [['at:Person/Department', 'at:Person/Manager'], ['at:Person/Manager', 'at:Hardware/Owner']],
      'ot:Location': [null, ['at:Hardware/Location']], 'ot:Hardware': [['at:Hardware/Owner', 'at:Hardware/Location'], ['at:Software/Installed On']], 'ot:Laptop': [null, null],
      'ot:Server': [null, ['ct:ot:Blade Server', 'ct:ot:Hard Drive']], 'ot:Blade Server': [['ct:ot:Blade Server'], null], 'ot:Hard Drive': [['ct:ot:Hard Drive'], null],
      'ot:Software': [['at:Software/Installed On'], null], 'ot:Scan Event': [null, null] };
    const rowSig = (r) => JSON.stringify([r.key, r.kind, r.text, r.ends, r.acc, r.details, r.summary, r.open]);
    /** W-PRJ-Δ17 (4): every card row equals the index row of its key, and each index row is once under Outgoing on its source's card and once under Incoming on its target's. */
    const agree = (v) => {
      const byKey = new Map(v.index.map((r) => [r.key, r]));
      const cardRows = v.cards.flatMap((c) => [...(c.out ? c.out.rows.map((r) => ['out', c.key, r]) : []), ...(c.inc ? c.inc.rows.map((r) => ['in', c.key, r]) : [])]);
      const equal = cardRows.every(([, , r]) => byKey.has(r.key) && rowSig(byKey.get(r.key)) === rowSig(r));
      const once = v.index.every((r) => {
        const [s, t] = r.ends;
        const outs = cardRows.filter(([w, k, x]) => w === 'out' && x.key === r.key), ins = cardRows.filter(([w, k, x]) => w === 'in' && x.key === r.key);
        return (s[3] ? outs.length === 0 : outs.length === 1 && outs[0][1] === s[2]) && (t[3] ? ins.length === 0 : ins.length === 1 && ins[0][1] === t[2]);
      });
      return { n: cardRows.length, equal, once };
    };
    const MASKED_AT = '{at}';
    const atMask = (s) => (typeof s === 'string' ? s.replace(/[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]+Z/g, MASKED_AT) : s);
    const fullSdd = JSON.parse(fs.readFileSync(W('full/sdd.jsonld'), 'utf8'));
    const hashOf = (k) => fullSdd.mappings.find((m) => m.key === k).provenance;
    /** Activates a link (click, or Enter with the focus on it) and reports the focused element and whether it is in view. */
    const follow = async (sel, how) => {
      if (how === 'click') await ev(`${HELPERS} const a = ${sel}; a.click();`);
      else {
        await ev(`${HELPERS} const a = ${sel}; a.focus();`);
        for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, ...(type === 'keyDown' ? { text: '\r' } : {}) });
      }
      await wait(50);
      // In view: the card, and its title whole, above the fixed status bar (26px), even for a card taller than the window.
      return ev(`const a = document.activeElement; const r = a.getBoundingClientRect(); const t = a.querySelector && a.querySelector('[data-testid="saved-card-title"]'); const tr = t ? t.getBoundingClientRect() : null;
        return { testid: a.dataset ? a.dataset.testid : null, key: a.getAttribute && a.getAttribute('data-key'), inView: r.top < innerHeight && r.bottom > 0 && Boolean(tr && tr.top >= 0 && tr.bottom <= innerHeight - 26), tall: r.height > innerHeight };`);
    };
    const CARD = (k) => `document.querySelector('[data-testid="saved-card"][data-key=' + JSON.stringify(${JSON.stringify(k)}) + ']')`;
    const IXROW = (k) => `[...document.querySelectorAll('[data-testid="relationship-index"] > [data-testid="rel-row"]')].find((r) => r.dataset.key === ${JSON.stringify(k)})`;
    const END = (row, end) => `${row}.querySelector('[data-testid="rel-text"] [data-testid="rel-end"][data-end="${end}"]')`;
    const LINKS18 = [
      ['(a) Blade Server card, its containment row, Server', END(`${CARD('ot:Blade Server')}.querySelector('[data-testid="outgoing"] [data-testid="rel-row"][data-key="ct:ot:Blade Server"]')`, 'target'), 'ot:Server'],
      ['(a) index, Hard Drive containment, Server', END(IXROW('ct:ot:Hard Drive'), 'target'), 'ot:Server'],
      ['(a) index, Hard Drive containment, Hard Drive', END(IXROW('ct:ot:Hard Drive'), 'source'), 'ot:Hard Drive'],
      ['(a) index, Blade Server containment, Blade Server', END(IXROW('ct:ot:Blade Server'), 'source'), 'ot:Blade Server'],
      ['(b) Person card, Outgoing Manager, source', END(`${CARD('ot:Person')}.querySelector('[data-testid="outgoing"] [data-testid="rel-row"][data-key="at:Person/Manager"]')`, 'source'), 'ot:Person'],
      ['(b) Person card, Outgoing Manager, target', END(`${CARD('ot:Person')}.querySelector('[data-testid="outgoing"] [data-testid="rel-row"][data-key="at:Person/Manager"]')`, 'target'), 'ot:Person'],
      ['(b) Person card, Incoming Manager, source', END(`${CARD('ot:Person')}.querySelector('[data-testid="incoming"] [data-testid="rel-row"][data-key="at:Person/Manager"]')`, 'source'), 'ot:Person'],
      ['(b) Person card, Incoming Manager, target', END(`${CARD('ot:Person')}.querySelector('[data-testid="incoming"] [data-testid="rel-row"][data-key="at:Person/Manager"]')`, 'target'), 'ot:Person'],
      ['(b) index, Manager, source', END(IXROW('at:Person/Manager'), 'source'), 'ot:Person'],
      ['(b) index, Manager, target', END(IXROW('at:Person/Manager'), 'target'), 'ot:Person'],
      ['(c) Hardware card, Incoming Installed On, Software', END(`${CARD('ot:Hardware')}.querySelector('[data-testid="incoming"] [data-testid="rel-row"][data-key="at:Software/Installed On"]')`, 'source'), 'ot:Software'],
      ['(c) index, Owner, Hardware', END(IXROW('at:Hardware/Owner'), 'source'), 'ot:Hardware'],
      ['(c) index, Owner, Person', END(IXROW('at:Hardware/Owner'), 'target'), 'ot:Person'],
      ['(c) index, Location, Location', END(IXROW('at:Hardware/Location'), 'target'), 'ot:Location'],
      ['(c) index, Department, Organization', END(IXROW('at:Person/Department'), 'target'), 'ot:Organization'],
    ];
    const REVIEW_LINK = ['(d) review item at:Software/Installed On, Hardware', `document.querySelector('[data-testid="review-items"] [data-testid="item"][data-key="at:Software/Installed On"] > [data-testid="rel-text"] [data-testid="rel-end"][data-end="target"]')`, 'ot:Hardware'];
    const tallSeen = new Set(); // the cards a link focused while taller than the window
    const followAll = async (links) => {
      const bad = [];
      for (const [name, sel, key] of links) {
        for (const how of ['click', 'Enter']) {
          await ev(`window.scrollTo(0, 0); document.activeElement && document.activeElement.blur && document.activeElement.blur();`);
          const f = await follow(sel, how);
          if (f.tall) tallSeen.add(key);
          if (!(f.testid === 'saved-card' && f.key === key && f.inView)) bad.push([name, how, f]);
        }
      }
      return bad;
    };

    let saved17 = null;
    try {
      const r = await relayFull('W-PRJ-Δ17', 'uat2-project', false);
      saved17 = r.saved;
      const v = await ev(VIEW);
      const sdd = JSON.parse(r.bytes);
      const accOf = (k) => { const a = sdd.mappings.find((m) => m.key === k).acceptance; return `${a.by}, ${a.at}`; };
      check('W-PRJ-Δ17 in an empty folder: Make this folder a project; Add schema; New SDD; Build prompt -> one batch, full/prompt.txt; the paste validated; Confirm assessed on t9; Accept all 52 validated; Save SDD to project -> full/sdd.jsonld except at; it opens read-only with its review (one prompt, one reply)',
        r.empty === 'empty' && r.batches.length === 1 && r.batches[0] === sha(fs.readFileSync(W('full/prompt.txt'))).slice(0, 8) && r.status.startsWith('Validated:') && r.bulk === 'Accept all 52 validated' &&
          r.bytes && mask(r.bytes) === mask(fs.readFileSync(W('full/sdd.jsonld'), 'utf8')) && v.title.startsWith('SDD · ') && v.prompts === 1 && v.replies === 1,
        JSON.stringify({ ...r, bytes: r.bytes ? (mask(r.bytes) === mask(fs.readFileSync(W('full/sdd.jsonld'), 'utf8')) ? 'equal' : 'differs') : null, title: v.title, prompts: v.prompts, replies: v.replies }));
      check('W-PRJ-Δ17 (1) after the header and before the review: Saved record types (10), ten saved cards in the SDD\'s order, each a focusable card (no item, no control): its title, the table, the connections, the details; Saved value and Accepted by; Information classification and Describes as the scene reads them, each with its type mapping\'s acceptance',
        v.placed && v.cardsHeading === 'Saved record types (10)' && v.cards.length === 10 &&
          JSON.stringify(v.cards.map((c) => c.title)) === JSON.stringify(TITLES) && JSON.stringify(v.cards.map((c) => c.key)) === JSON.stringify(sdd.mappings.filter((m) => m.kind === 'type').map((m) => m.key)) &&
          v.cards.every((c, i) => c.tab === '-1' && JSON.stringify(c.order) === JSON.stringify(['saved-card-title', 'saved-values', 'connections', 'saved-card-details']) && !c.isItem && c.controls === 0 &&
            JSON.stringify(c.cols) === JSON.stringify([['saved', 'Saved value'], ['accepted', 'Accepted by']]) &&
            JSON.stringify(c.rows) === JSON.stringify([['recordClass', 'Information classification', 'Descriptive Information Content Entity', accOf(c.key)], ['referent', 'Describes', DESCRIBES[i], accOf(c.key)]]) &&
            accOf(c.key).startsWith(`${NAME}, `)),
        JSON.stringify(v.cards.map((c) => [c.key, c.title, c.tab, c.order, c.cols, c.rows, c.controls])));
      check('W-PRJ-Δ17 (2) Relationship index (7): seven rows in order, reading exactly as the scene; each with its mapping\'s acceptance; the fourteen ends links to the cards of the keys the mapping\'s source names, none unresolved',
        v.indexHeading === 'Relationship index (7)' && JSON.stringify(v.index.map((r) => r.text)) === JSON.stringify(ROWS17) &&
          v.index.every((r, i) => r.acc === accOf(r.key) && JSON.stringify(r.order) === JSON.stringify(['rel-text', 'accepted-by', 'rel-details']) &&
            r.ends.length === 2 && r.ends[0][0] === 'source' && r.ends[1][0] === 'target' && r.ends.every((e) => e[1] === 'A' && !e[3]) &&
            JSON.stringify([r.ends[0][2], r.ends[1][2]]) === JSON.stringify(ENDS17[i])) && v.indexControls === 0,
        JSON.stringify(v.index.map((r) => [r.key, r.text, r.acc, r.ends])));
      const io = Object.fromEntries(v.cards.map((c) => [c.key, [c.out ? c.out.rows.map((x) => x.key) : null, c.inc ? c.inc.rows.map((x) => x.key) : null]]));
      check('W-PRJ-Δ17 (3) connections under Relationships between the things described: Outgoing (n) and Incoming (n) as the scene lists them; Laptop and Scan Event exactly No relationships mapped and no list',
        v.cards.every((c) => c.conn === 'Relationships between the things described' && (!c.out || c.out.h === `Outgoing (${c.out.rows.length})`) && (!c.inc || c.inc.h === `Incoming (${c.inc.rows.length})`)) &&
          JSON.stringify(io) === JSON.stringify(IO17) &&
          ['ot:Laptop', 'ot:Scan Event'].every((k) => { const c = v.cards.find((x) => x.key === k); return c.none === 'No relationships mapped' && JSON.stringify(c.connText) === JSON.stringify(['Relationships between the things described', 'No relationships mapped']); }) &&
          v.cards.filter((c) => c.out || c.inc).every((c) => c.none === null),
        JSON.stringify(io));
      const ag = agree(v);
      check('W-PRJ-Δ17 (4) cards and index agree: fourteen card rows, each equal to its index row (text, link targets, Accepted by, details); each index row once under its source\'s Outgoing and once under its target\'s Incoming',
        ag.n === 14 && ag.equal && ag.once, JSON.stringify(ag));
      const person = v.cards.find((c) => c.key === 'ot:Person'), software = v.cards.find((c) => c.key === 'ot:Software');
      const pv = hashOf('ot:Person');
      const PERSON_DETAILS = ['Key: ot:Person', 'Saved recordClass: cco:ont00000853 (Descriptive Information Content Entity)', 'Saved referentClass: cco:ont00001262 (Person)',
        'Saved provenance.round: 1', 'Saved provenance.batch: 1/1', `Saved provenance.promptSha256: ${pv.promptSha256}`, `Saved provenance.proposalSha256: ${pv.proposalSha256}`,
        `Saved provenance.checkReportSha256: ${pv.checkReportSha256}`, 'Saved acceptance.decision: accepted', `Saved acceptance.by: ${NAME}`, `Saved acceptance.at: ${MASKED_AT}`,
        'Saved thing key: ot:Person', 'Saved thing class: cco:ont00001262 (Person)', 'Saved thing label: Person', 'Saved thing acceptance.decision: accepted',
        `Saved thing acceptance.by: ${NAME}`, `Saved thing acceptance.at: ${MASKED_AT}`, 'Saved thing confirmation: null'];
      const blade = v.index.find((r) => r.key === 'ct:ot:Blade Server'), bv = hashOf('ct:ot:Blade Server');
      const BLADE_DETAILS = ['Key: ct:ot:Blade Server', 'Child: ot:Blade Server', 'Container: ot:Server', 'Selector: servers.blades', 'Saved relation: bfo:BFO_0000176 (continuant part of)',
        'Saved provenance.round: 1', 'Saved provenance.batch: 1/1', `Saved provenance.promptSha256: ${bv.promptSha256}`, `Saved provenance.proposalSha256: ${bv.proposalSha256}`,
        `Saved provenance.checkReportSha256: ${bv.checkReportSha256}`, 'Saved acceptance.decision: accepted', `Saved acceptance.by: ${NAME}`, `Saved acceptance.at: ${MASKED_AT}`];
      const allDetails = [...v.cards.map((c) => [c.open, c.summary]), ...v.index.map((r) => [r.open, r.summary])];
      const personAt = sdd.mappings.find((m) => m.key === 'ot:Person').acceptance.at, swConf = sdd.things.find((t) => t.key === 'ot:Software').confirmation;
      check('W-PRJ-Δ17 (5) every details closed, its summary Details: keys, terms and provenance; outside them no CURIE or key; Person\'s card details and the Blade Server containment row\'s details exactly; Software\'s end with its confirmation; the classification only in the first table, none in the index',
        allDetails.every(([o, s]) => !o && s === 'Details: keys, terms and provenance') && !/cco:|bfo:|ot:|at:|ct:/.test(v.plain) &&
          JSON.stringify(person.details.map(atMask)) === JSON.stringify(PERSON_DETAILS) && person.details[10] === `Saved acceptance.at: ${personAt}` &&
          pv.promptSha256.startsWith('763cad07') && pv.proposalSha256.startsWith('faae1fb5') && pv.checkReportSha256.startsWith('6060198e') &&
          JSON.stringify(software.details.slice(-2)) === JSON.stringify([`Saved thing confirmation.by: ${swConf.by}`, `Saved thing confirmation.at: ${swConf.at}`]) && swConf.by === NAME &&
          JSON.stringify(blade.details.map(atMask)) === JSON.stringify(BLADE_DETAILS) &&
          v.cards.every((c) => c.classInLists === 0 && c.rows[0][0] === 'recordClass') && v.indexClass === 0 && !v.index.some((r) => /Information classification/.test(r.text)),
        JSON.stringify({ person: person.details, software: software.details.slice(-3), blade: blade.details, plain: (v.plain.match(/\S*(cco:|bfo:|ot:|at:|ct:)\S*/g) || []).slice(0, 5) }));
      const relItems = v.items.filter((x) => sdd.mappings.some((m) => m.key === x.key && m.kind !== 'type' && m.kind !== 'attribute'));
      const ixBy = new Map(v.index.map((r) => [r.key, r]));
      check('W-PRJ-Δ17 (6) after the index, the review: its reply (Reply 6060198e · batch 1/1 · round 1); its seven reference and containment items each show first their index row\'s text with the same links; every item with who decided it; no card, index row or review item holds a button or an input',
        v.replyHead && relItems.length === 7 && relItems.every((x) => x.first === 'rel-text' && x.text === ixBy.get(x.key).text && JSON.stringify(x.ends) === JSON.stringify(ixBy.get(x.key).ends)) &&
          v.items.filter((x) => !relItems.includes(x)).every((x) => x.first !== 'rel-text') && v.items.every((x) => x.controls === 0 && /^Accepted by Aaron Damiano/.test(x.decision || '')),
        JSON.stringify(v.items.map((x) => [x.key, x.first, x.text, x.decision, x.controls])));

      // W-PRJ-Δ18: each link, by a click and by Enter, focuses the card named, in view; nothing else.
      const bad18 = await followAll([...LINKS18, REVIEW_LINK]);
      check('W-PRJ-Δ18 (a)-(d) each end link, by a click and again by Enter, brings the card of its own key into view, its title whole above the status bar (also for a card taller than the window), and focuses it (Server not Blade Server or Laptop; Person -> Person both ends, from both lists and the index; the review\'s first line)',
        bad18.length === 0 && tallSeen.size > 0, JSON.stringify({ bad18, tall: [...tallSeen] }));
    } catch (e) { check('W-PRJ-Δ17/Δ18 (driver)', false, e.stack || String(e)); }

    // W-PRJ-Δ19: close the page; record the files; a new page opens the SDD and follows every link and details -> nothing written.
    try {
      if (!saved17) throw new Error('no SDD from W-PRJ-Δ17');
      await fresh('W-PRJ-Δ19', 'about:blank', 'true');
      await fresh('W-PRJ-Δ19', ORIGIN, "Boolean(btn('Open project folder'))");
      const before = await ev(SNAP('uat2-project'));
      const dl0 = downloads.length;
      await openFolder();
      const loaded = await ev(`return performance.getEntriesByType('resource').length;`);
      await openSdd(saved17);
      const acts = await ev(`${HELPERS}
        const links = $$('#pane [data-testid="rel-end"]').filter((a) => a.tagName === 'A'); const got = [];
        for (const a of links) { a.click(); got.push(document.activeElement.getAttribute('data-key') === a.getAttribute('data-node')); }
        const ds = $$('#pane details'); for (const d of ds) { d.open = true; } await new Promise((r) => setTimeout(r, 50)); for (const d of ds) { d.open = false; }
        await new Promise((r) => setTimeout(r, 1500));
        return { links: links.length, focused: got.every(Boolean), details: ds.length, requests: performance.getEntriesByType('resource').length };`);
      const keyLinks = await followAll([LINKS18[0], LINKS18[5]]);
      const after = await ev(SNAP('uat2-project'));
      const bytes = await ev(READ('uat2-project', saved17));
      const sdd = JSON.parse(bytes);
      const v = await ev(VIEW);
      const accOk = v.cards.every((c) => { const a = sdd.mappings.find((m) => m.key === c.key).acceptance; return c.rows.every((r) => r[3] === `${a.by}, ${a.at}`); }) &&
        v.index.every((r) => { const a = sdd.mappings.find((m) => m.key === r.key).acceptance; return r.acc === `${a.by}, ${a.at}`; });
      check('W-PRJ-Δ19 a new page opens the folder and the SDD; every end link of every card, of the index and of the review\'s first lines activated, every details opened and closed -> every project file has the same sha256, size and modification time, none added or removed; no download; no request after load; each Accepted by equals its mapping\'s acceptance in the file',
        JSON.stringify(after) === JSON.stringify(before) && Object.keys(before).length > 0 && downloads.length === dl0 && acts.requests === loaded && acts.focused && acts.links === 14 * 2 + 7 * 2 + 7 * 2 && keyLinks.length === 0 && accOk,
        JSON.stringify({ files: Object.keys(before).length, same: JSON.stringify(after) === JSON.stringify(before), dl: downloads.length - dl0, loaded, acts, keyLinks, accOk }));
      // Download SDD -> the SDD's bytes.
      const d0 = downloads.length;
      await ev(`${HELPERS} click('Download SDD');`);
      const t0 = Date.now();
      while (downloads.length === d0 && Date.now() - t0 < 15000) await wait(25);
      await downloadsSettled();
      const mine = downloads.slice(d0);
      saves.push(...mine.map((d) => d.guid));
      check('W-PRJ-Δ19 Download SDD -> one download, bytes equal to the SDD\'s file',
        mine.length === 1 && mine[0].state === 'completed' && fs.readFileSync(path.join(DL, mine[0].guid), 'utf8') === bytes, JSON.stringify(mine));
      // New SDD from this -> a draft as W-PRJ-Δ13's, with no saved cards and no index; Discard draft.
      await ev(`${HELPERS} click('New SDD from this');`);
      const draft = await waitFor(`const t = txt(document.querySelector('[data-testid="pane-title"]')); if (!t || !t.startsWith('Draft · ') || !$$('[data-testid="item"]').length) return null;
        return { items: $$('[data-testid="item"]').map((x) => [txt(x.querySelector('[data-testid="decision"]')), (() => { const b = btn('Reconsider', x); return Boolean(b && !b.disabled); })()]),
          cards: $$('[data-testid="saved-cards"], [data-testid="saved-card"], [data-testid="relationship-index"]').length, text: /Saved record types \\(|Relationship index \\(/.test(document.body.textContent) };`, 'the draft from this SDD');
      check('W-PRJ-Δ19 New SDD from this -> a draft: every item Accepted by Aaron Damiano with Reconsider present and enabled; no Saved record types and no Relationship index',
        draft.items.length === sdd.mappings.length && draft.items.every(([d, r]) => /^Accepted by Aaron Damiano/.test(d || '') && r) && draft.cards === 0 && !draft.text,
        JSON.stringify({ n: draft.items.length, bad: draft.items.filter(([d, r]) => !/^Accepted by Aaron Damiano/.test(d || '') || !r).slice(0, 3), cards: draft.cards, text: draft.text }));
      await ev(`${HELPERS} document.getElementById('pane-menu').click(); click('Discard draft'); click('Discard', document.querySelector('[data-testid="dialog-discard"]'));`);
      await waitFor(`return !$$('[data-testid="draft"]').length && !txt(document.querySelector('[data-testid="pane-title"]'))?.startsWith('Draft · ');`, 'the draft discarded');
      // The views of W-PRJ-Δ7's (rc.2) and W-PRJ-Δ10's (v2.0.0, version 3) SDDs hold no saved card and no index (UAT2-Q2).
      const views = {};
      for (const [folder, fixture] of [['uat2-rc2', 'rc2-build-project.json'], ['uat2-v200', 'v200-build-project.json']]) {
        const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'test', 'fixtures', fixture), 'utf8'));
        await fresh('W-PRJ-Δ19 ' + folder, ORIGIN, "Boolean(btn('Open project folder'))");
        await putFolder(folder, P.files);
        await openFolder();
        const keys = await ev(`${HELPERS} return $$('[data-testid="sdd"]').map((x) => x.dataset.key);`);
        const earlier = await ev(`${HELPERS} const e = document.querySelector('[data-testid="earlier"]'); if (e && e.getAttribute('aria-expanded') === 'false') e.click(); return $$('[data-testid="sdd"]').map((x) => x.dataset.key);`);
        for (const k of [...new Set([...keys, ...earlier])]) {
          await openSdd(k);
          views[`${folder} ${k}`] = await ev(`${HELPERS} return [Boolean(document.querySelector('[data-testid="review"]')), $$('[data-testid="saved-cards"], [data-testid="saved-card"], [data-testid="relationship-index"], [data-testid="rel-text"]').length];`);
        }
      }
      const vs = Object.values(views);
      check('W-PRJ-Δ19 (UAT2-Q2) the views of W-PRJ-Δ7\'s rc.2 SDDs and W-PRJ-Δ10\'s version-3 SDDs show their reviews and hold no saved card, no index and no relationship line',
        vs.length >= 2 && Object.keys(views).some((k) => k.startsWith('uat2-rc2')) && Object.keys(views).some((k) => k.startsWith('uat2-v200')) && vs.every(([r, n]) => r && n === 0), JSON.stringify(views));
    } catch (e) { check('W-PRJ-Δ19 (driver)', false, e.stack || String(e)); }

    // W-PRJ-Δ20: Remove review details -> the SDD-only view: the same two sections, the same links; the mappings' first lines.
    try {
      if (!saved17) throw new Error('no SDD from W-PRJ-Δ17');
      await fresh('W-PRJ-Δ20', ORIGIN, "Boolean(btn('Open project folder'))");
      await ev(`sessionStorage.setItem('sdd-folder', 'uat2-project');`);
      await openFolder();
      await openSdd(saved17);
      const v0 = await ev(VIEW);
      await ev(`${HELPERS} document.getElementById('pane-menu').click(); click('Remove review details');`);
      await waitFor(`return document.querySelector('[data-testid="dialog-remove"]');`, 'the Remove dialog');
      await ev(`${HELPERS} click('Remove', document.querySelector('[data-testid="dialog-remove"]'));`);
      await waitFor(`return document.querySelector('[data-testid="sdd-only"]');`, 'the view with no review details');
      const v1 = await ev(VIEW);
      const sig = (v) => JSON.stringify([v.cardsHeading, v.indexHeading, v.cards.map((c) => [c.key, c.title, c.rows, c.conn, c.out, c.inc, c.none, c.details]), v.index]);
      const ixBy = new Map(v1.index.map((r) => [r.key, r]));
      const relItems = v1.items.filter((x) => ixBy.has(x.key));
      const bad20 = await followAll(LINKS18);
      check('W-PRJ-Δ20 Remove review details -> the text The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.; after it the same two sections, the same texts and link targets; then the mappings, each reference and containment showing its index row\'s text first with the same links; W-PRJ-Δ18 (a)-(c) still focus their cards',
        v1.only === 'The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.' && v1.placed && sig(v1) === sig(v0) &&
          relItems.length === 7 && relItems.every((x) => x.first === 'rel-text' && x.text === ixBy.get(x.key).text && JSON.stringify(x.ends) === JSON.stringify(ixBy.get(x.key).ends)) &&
          v1.items.filter((x) => !ixBy.has(x.key)).every((x) => x.first !== 'rel-text') && bad20.length === 0,
        JSON.stringify({ only: v1.only, placed: v1.placed, same: sig(v1) === sig(v0), rel: relItems.map((x) => [x.key, x.first, x.text]), bad20 }));
    } catch (e) { check('W-PRJ-Δ20 (driver)', false, e.stack || String(e)); }

    // W-PRJ-Δ21: Reject thing on t1 -> the Department row's target is unresolved.
    try {
      const r = await relayFull('W-PRJ-Δ21', 'uat2-unresolved', true);
      const sdd = r.bytes ? JSON.parse(r.bytes) : null;
      const dep = sdd && sdd.mappings.find((m) => m.key === 'at:Person/Department');
      check('W-PRJ-Δ21 Reject thing on t1 -> ot:Organization, its Name and Cost Center Rejected by Aaron Damiano, at:Person/Department undecided; Accept all 49 validated; Save SDD to project -> open exactly the three keys, no ot:Organization thing, at:Person/Department saved with target ot:Organization and cco:ont00001939',
        JSON.stringify(r.rejected.slice(0, 3)) === JSON.stringify(Array(3).fill('Rejected by Aaron Damiano')) && !/Accepted|Rejected/.test(r.rejected[3] || '') && r.bulk === 'Accept all 49 validated' && sdd &&
          JSON.stringify([...sdd.open].sort()) === JSON.stringify(['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization']) && !sdd.things.some((t) => t.key === 'ot:Organization') &&
          dep && dep.source.target === 'ot:Organization' && dep.relation === 'cco:ont00001939',
        JSON.stringify({ rejected: r.rejected, bulk: r.bulk, saved: r.saved, open: sdd && sdd.open, dep: dep && [dep.source.target, dep.relation] }));
      const v = await ev(VIEW);
      const first = v.index[0];
      const person = v.cards.find((c) => c.key === 'ot:Person');
      const ag = agree(v);
      check('W-PRJ-Δ21 the SDD opens -> Saved record types (9), no Organization card; Relationship index (7), its first row exactly the unresolved text, Person a link to ot:Person, ot:Organization a quoted element and no link; Person\'s Outgoing (2) holds it with Manager; no Incoming holds it; the other six rows as W-PRJ-Δ17; cards and index agree, the unresolved end counting for no card',
        v.cardsHeading === 'Saved record types (9)' && !v.cards.some((c) => c.key === 'ot:Organization' || c.title === 'Organization') && v.indexHeading === 'Relationship index (7)' &&
          first.text === 'Department: Person → is affiliated with → ot:Organization (not resolved: this SDD has no type mapping for it)' &&
          JSON.stringify(first.ends) === JSON.stringify([['source', 'A', 'ot:Person', false, 'Person'], ['target', 'SPAN', 'ot:Organization', true, 'ot:Organization (not resolved: this SDD has no type mapping for it)']]) &&
          person.out && person.out.h === 'Outgoing (2)' && JSON.stringify(person.out.rows.map((x) => x.key)) === JSON.stringify(['at:Person/Department', 'at:Person/Manager']) &&
          !v.cards.some((c) => c.inc && c.inc.rows.some((x) => x.key === 'at:Person/Department')) &&
          JSON.stringify(v.index.slice(1).map((x) => x.text)) === JSON.stringify(ROWS17.slice(1)) && ag.n === 13 && ag.equal && ag.once,
        JSON.stringify({ cards: v.cardsHeading, index: v.indexHeading, first, person: person && person.out, ag }));
    } catch (e) { check('W-PRJ-Δ21 (driver)', false, e.stack || String(e)); }
  }
  // Every download of the run is one that a successful Save SDD made and waited for: no other, none late.
  await downloadsSettled();
  check('downloads: exactly one per successful Save SDD or Export review details, and no other', downloads.length === saves.length && downloads.every((d) => saves.includes(d.guid) && d.state === 'completed'), JSON.stringify(downloads));
} catch (e) {
  check('driver', false, e.stack || String(e));
} finally {
  try { ws && ws.close(); } catch { /* closed */ }
  if (server) server.close();
  chrome.kill();
}
let fails = 0;
for (const r of results) { if (!r.ok) fails++; console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : '  -- ' + r.why}`); }
console.log(`\n${results.length - fails}/${results.length} passed`);
process.exitCode = fails ? 1 : 0;
setTimeout(() => { try { fs.rmSync(WORK, { recursive: true, force: true }); } catch { /* the browser may still hold its profile */ } }, 1000);
