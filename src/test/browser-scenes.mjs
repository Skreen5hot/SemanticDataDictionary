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
    const res = { role: d.getAttribute('role'), name, radios: radios.map((r) => r.getAttribute('aria-label') || txt(r.closest('label'))), cancel: Boolean(btn('Cancel', d)) };
    radios[0].click(); click('Merge', d);
    const note = document.querySelector('[data-testid="merge-note"]');
    res.note = txt(note && note.querySelector('[data-quoted]') ? note : note);
    res.noteInThings = Boolean(note && note.closest('[data-testid="things"]'));
    res.noteClear = Boolean(note && btn('Clear decision', note));
    res.ccUnderT1 = Boolean(thing('t1') && thing('t1').contains(item('at:Organization/Cost Center')));
    res.ccSelect = Boolean(item('at:Organization/Cost Center').querySelector('select[aria-label="Relation"]'));
    res.t2 = Boolean(thing('t2'));
    return res;`);
  check('W-PRO8-Δ2 dialog Merge t2 with: one radio (t1), Cancel', m0.role === 'dialog' && m0.name === 'Merge t2 with' && JSON.stringify(m0.radios) === JSON.stringify(['t1']) && m0.cancel, JSON.stringify(m0));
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
    return { sections: ${SECTIONS}, note: txt(note), inThings: Boolean(note && note.closest('[data-testid="things"]')), clear: Boolean(note && btn('Clear decision', note)),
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
    $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === ${JSON.stringify(to)}).click(); click('Merge', d)`);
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
    const note = await ev(`${HELPERS} const n = document.querySelector('[data-testid="merge-note"]'); return { text: txt(n), onT1: Boolean(n && thing('t1') && thing('t1').contains(n)) };`);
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
      statusB.startsWith('Validated:') && shown.sections === 2 && shown.kept === "This reply's items are now shown under a later reply. This section stays because an act below was made on its things; Clear decision removes that act." && !shown.keptB &&
      shown.noteInA && !shown.noteInB && shown.itemsInB && shown.itemsInB.length === 3 && shown.itemsInA === 0 &&
      out.refused && out.count === 0 && st.rows.some(([w, r]) => w === 'merge' && r.startsWith('E-ACC-THING-ACT · — ·')) &&
      st.notice === 'Nothing was saved. A merge, split or confirmation of these decisions names no thing of this act in a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the merge.) Go to the merge' &&
      st.link === 'Go to the merge' && go && go.testid === 'merge-note' && go.inView,
      JSON.stringify({ statusB, shown, out, st, go }));
    await ev(`${HELPERS} click('Clear decision', document.querySelector('[data-testid="merge-note"]'));`);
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
      return { sections: $$('[data-testid="reply"]').length, note: txt(n), onT1: Boolean(n && thing('t1') && thing('t1').contains(n)), kept: Boolean(document.querySelector('[data-testid="kept-for-acts"]')) };`);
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
    const s3 = await ev(`${HELPERS} const n = document.querySelector('[data-testid="merge-note"]'); return { note: txt(n), onT1: Boolean(n && thing('t1').contains(n)), clear: Boolean(n && btn('Clear decision', n)), t2: Boolean(thing('t2')) };`);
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
    await ev(`${HELPERS} click('Clear decision', document.querySelector('[data-testid="merge-note"]'));`);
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
    const held = await ev(`${HELPERS} return txt(item(${JSON.stringify(KEY)}).querySelector('[data-testid="decision"]'));`);
    await ev(`${HELPERS} click('Build prompt');`);
    const r = await waitFor(`const n = document.querySelector('[data-testid="start-without-previous-note"]'); return n ? { note: txt(n), rows: $$('[data-testid="problem-row"]').map(txt), batches: $$('[data-testid="batch"]').length } : null;`, 'the start-without note');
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
    check('UI-CONTRACT reply sections: one reply with data-report its sha256; heading Reply {h} · batch 1/1 · round 1 (the batch and round of its report), {h} quoted; things before references; references holds the three references; carried after every reply, in skeleton order; one item per key',
      status.startsWith('Validated:') && sec.count === 1 && /^[0-9a-f]{64}$/.test(sec.report || '') && sec.heading === `Reply ${sec.report.slice(0, 8)} · batch 1/1 · round 1` && JSON.stringify(sec.quoted) === JSON.stringify([sec.report.slice(0, 8)]) &&
      sec.kids && sec.kids[0] === 'things' && sec.kids.at(-1) === 'references' && sec.refsHeading === 'References and containments' && JSON.stringify(sec.refItems) === JSON.stringify(REFS) &&
      sec.carriedHeading === 'Carried from the previous SDD' && sec.carriedAfter && sec.carriedItems.length > 0 && JSON.stringify(sec.carriedItems) === JSON.stringify([...sec.carriedItems].sort((a, b) => slotOrder.indexOf(a) - slotOrder.indexOf(b))) && sec.onePerKey,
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
    const buttons = ${NAMED_BUTTONS}.map((b) => [b.textContent.trim(), b.disabled, Boolean(b.getAttribute('aria-describedby') && document.getElementById(b.getAttribute('aria-describedby'))?.dataset.testid === 'name-required')]);
    return { texts: req.map(txt), top: req.some((r) => r.closest('#bulk')), underHeadings: $$('[data-testid="reply"]').map((r) => { const h = r.querySelector('[data-testid="reply-heading"]'); return Boolean(h && h.nextElementSibling && h.nextElementSibling.dataset.testid === 'name-required'); }),
      buttons, decisions: $$('[data-testid="item"]').map((x) => [x.dataset.key, txt(x.querySelector('[data-testid="decision"]'))]), notes: $$('[data-testid="merge-note"]').length };`;
  // W-PRO1-Δ28 (Q-D3): the decide controls are disabled, with the text, while Your name is empty.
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
    const hint = await ev(`${HELPERS} const r = $$('[data-testid="problem-row"]', item(${JSON.stringify(NAMEK)}))[0]; return r && r.nextElementSibling ? [r.nextElementSibling.dataset.testid, txt(r.nextElementSibling)] : null;`);
    await ev(`${HELPERS} click('Reject thing', thing('t1'));`);
    const nameText = await ev(`${HELPERS} return txt(item(${JSON.stringify(NAMEK)}).querySelector('[data-testid="decision"]'));`);
    const out2 = await save();
    const v = out2.text ? JSON.parse(out2.text) : null;
    check('W-PRO1-Δ31 Reject ot:Organization, Accept Name and Cost Center; Save SDD -> nothing downloaded; E-ACC-ABOUT on Name, then the hint; the notice names Name and E-ACC-ABOUT with Go to; Reject thing on t1 -> Name Rejected; Save SDD -> Cost Center\'s thing and mapping only',
      out.refused && out.count === 0 && rs.rows.some(([k, r]) => k === NAMEK && r.startsWith(`E-ACC-ABOUT · ${NAMEK} ·`)) &&
      JSON.stringify(hint) === JSON.stringify(['refusal-hint', 'A rejected type takes the thing it is about with it. Decide the attributes about that thing as well: Reject thing does so in one act.']) &&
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
        buttons: $$('button', b).filter((x) => !x.closest('[data-testid="item"]') && !x.closest('[data-testid="merge-note"]') && !x.closest('[data-testid="confirmation"]')).map((x) => x.textContent.trim()) }));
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
    const n0 = await ev(`${HELPERS} return { t1: Boolean(thing('t1')), note: txt(document.querySelector('[data-testid="merge-note"]')) };`);
    await nextSecond();
    await pasteText(fs.readFileSync(W('minimal/proposal-org-cc-known.txt'), 'utf8'));
    const st = await ev(`${HELPERS} const secs = $$('[data-testid="reply"]'); const k = secs[1] && $$('[data-testid="thing"]', secs[1]).find((b) => b.dataset.thing === ${JSON.stringify(CCT)});
      const n = $$('[data-testid="thing"]', secs[0]).find((b) => b.dataset.thing === ${JSON.stringify(CCT)});
      return { kept: Boolean(secs[0].querySelector('[data-testid="kept-for-acts"]')), nNote: Boolean(n && n.querySelector('[data-testid="merge-note"]')), from: txt(k && k.querySelector('[data-testid="merged-from-note"]')),
        kItems: k ? $$('[data-testid="item"]', k).map((i) => i.dataset.key) : null, kNotes: k ? $$('[data-testid="merge-note"]', k).length : null, kConf: Boolean(k && k.querySelector('[data-testid="confirmation"]')),
        kButtons: k ? $$('button', k).filter((x) => !x.closest('[data-testid="item"]')).map((x) => x.textContent.trim()) : null, hN: secs[0].dataset.report.slice(0, 8) };`);
    const go = await ev(`${HELPERS} $$('[data-testid="reply"]')[1].querySelector('[data-testid="go-to-merge"]').click(); const a = document.activeElement; return [a.dataset.testid || null, a.closest('[data-testid="reply"]') === $$('[data-testid="reply"]')[0]];`);
    await ev(`${HELPERS} click('Clear decision', document.querySelector('[data-testid="merge-note"]'));`);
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
      $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === 't2').click(); click('Merge', d);`);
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
        notes: note.map((n) => [n.closest('[data-testid="reply"]').dataset.report.slice(0, 8), n.closest('[data-testid="thing"]').dataset.thing, $$('[data-quoted]', n).map(txt)]),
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
      $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === 't2').click(); click('Merge', d);`);
    await ev(`${HELPERS} click('Accept', item(${JSON.stringify(K('Email'))})); click('Accept', item(${JSON.stringify(K('IP Address'))}));`);
    const view = await ev(`${HELPERS} const note = $$('[data-testid="merge-note"]');
      const sel = (k) => item(k).querySelector('select[aria-label="Relation"]');
      const s = sel(${JSON.stringify(K('IP Address'))}); const opt = s ? $$('option', s).find((o) => o.value) : null;
      if (opt) { s.value = opt.value; s.dispatchEvent(new Event('change', { bubbles: true })); }
      return { notes: note.map((n) => [n.closest('[data-testid="thing"]').dataset.thing, $$('[data-quoted]', n).map(txt)]),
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
      notes: $$('[data-testid="merge-note"]', b).map((n) => txt(n).replace(/ Clear decision$/, '')),
      from: txt(b.querySelector('[data-testid="merged-from-note"]')), splitAt: txt(b.querySelector('[data-testid="split-elsewhere-note"]')),
      confAt: txt(b.querySelector('[data-testid="confirmed-elsewhere-note"]')), conf: Boolean(b.querySelector('[data-testid="confirmation"]')), ice: Boolean(b.querySelector('[data-testid="thing-ice-note"]')),
      buttons: $$('button', b).filter((x) => !x.closest('[data-testid="item"]')).map((x) => x.textContent.trim() + (x.disabled ? ' (disabled)' : '')) })) }))`;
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
    await ev(`${HELPERS} click('Clear decision', document.querySelector('[data-testid="merge-note"]'));`);
    const after = await sectionsOf();
    const hB = two[0] ? two[0].h : '', hC = two[1] ? two[1].h : '';
    const P = PEND(CCT, ORGK);
    const want2 = [{ h: hB, kept: true, blocks: [{ name: ORGK, items: [], notes: [P], from: null, splitAt: null, confAt: null, conf: false, ice: false, buttons: ['Clear decision', 'Reject thing', 'Merge with…'] }] },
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
    check('Task J question 2 (CV-O2, clarified 2026-12-14): Name, carried about ot:Organization and put about t1 by the reply, split from t1; Reject thing on t1 -> ot:Organization and Cost Center rejected, Name unchanged; Reject thing on the Split from block -> Name rejected',
      sR.startsWith('Validated:') && name0 && name0.startsWith('Reconsidering.') && JSON.stringify(s1) === JSON.stringify([RJ, name0, RJ]) && s2 === RJ,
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
    const blk = (g) => g && g.blocks.filter((b) => b.name === CCT).map((b) => [b.items, b.notes, b.from, b.buttons.includes('Clear decision')]);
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
    const NOTES = `$$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, txt(n).replace(/ Clear decision$/, '')])`;
    await mergeIn('t1', PC);
    const one = await ev(`${HELPERS} return ${NOTES};`);
    await mergeIn('t1', 'ot:Hardware');
    const two = await ev(`${HELPERS} return ${NOTES};`);
    await ev(`${HELPERS} click('Clear decision', $$('[data-testid="merge-note"]')[1]);`);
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
    const NOTES = `$$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, txt(n).replace(/ Clear decision$/, '')])`;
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
      $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === ${JSON.stringify(CCT)}).click(); click('Merge', d);`);
    const st = await ev(`${HELPERS} return $$('[data-testid="reply"]').map((g) => ({ h: g.dataset.report.slice(0, 8), blocks: $$('[data-testid="thing"]', g).map((b) => ({ thing: b.dataset.thing,
      own: b.dataset.report === g.dataset.report, known: b.hasAttribute('data-known'), into: b.dataset.mergedInto ?? null, items: $$('[data-testid="item"]', b).map((i) => i.dataset.key),
      note: txt(b.querySelector('[data-testid="merged-into-note"]')), from: txt(b.querySelector('[data-testid="merged-from-note"]')), notes: $$('[data-testid="merge-note"]', b).length,
      conf: Boolean(b.querySelector('[data-testid="confirmation"]')),
      buttons: $$('button', b).filter((x) => !x.closest('[data-testid="item"]') && !x.closest('[data-testid="merge-note"]') && !x.closest('[data-testid="confirmation"]')).map((x) => x.textContent.trim()) })) }));`);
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
      $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === ${JSON.stringify(CAPT)}).click(); click('Merge', d);`);
    const notes = await ev(`${HELPERS} return $$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, txt(n).replace(/ Clear decision$/, '')]);`);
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
    $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === ${JSON.stringify(to)}).click(); click('Merge', d);`);
  const NQ2_STATE = `$$('[data-testid="reply"]').map((g) => ({ h: g.dataset.report.slice(0, 8), blocks: $$('[data-testid="thing"]', g).map((b) => ({ thing: b.dataset.thing,
      own: b.dataset.report === g.dataset.report, known: b.hasAttribute('data-known'), into: b.dataset.mergedInto ?? null, items: $$('[data-testid="item"]', b).map((i) => i.dataset.key),
      intoNote: txt(b.querySelector('[data-testid="merged-into-note"]')), from: $$('[data-testid="merged-from-note"]', b).map(txt),
      notes: $$('[data-testid="merge-note"]', b).map((n) => txt(n)),
      buttons: $$('button', b).filter((x) => !x.closest('[data-testid="item"]') && !x.closest('[data-testid="merge-note"]') && !x.closest('[data-testid="merged-into-note"]') && !x.closest('[data-testid="merged-from-note"]')).map((x) => x.textContent.trim()) })) }))`;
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
        await ev(`${HELPERS} click('Clear decision', $$('[data-testid="merge-note"]', ${blockAt(0, ORGK)})[0]);`);
        const after = await ev(`${HELPERS} return $$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="reply"]') === $$('[data-testid="reply"]')[1], txt(n)]);`);
        check('N-Q2 (CV-O2, decided 2026-12-15; the J-M8-2 variant made by merges): in A, Merge with… on the known Cost Center thing choosing ot:Organization, Accept Cost Center; in B, Merge with… on t1 choosing ot:Organization -> A shows exactly two blocks, its own t1 (no item) and ot:Organization by its key (data-known, A\'s report) holding Cost Center, the first merge\'s note in the chain\'s neutral text with Clear decision, and the merged-into text with Go to the merge and no other act (Q-M8-12 (i), open: the current behaviour); nothing in A is marked t1 but A\'s own; Clear decision there leaves only B\'s note',
          sA.startsWith('Validated:') && sB.startsWith('Validated:') && st.length === 2 && a.length === 2 && a.filter((b) => b.thing === 't1').length === 1 &&
          a[0].thing === 't1' && a[0].own && !a[0].known && a[0].items.length === 0 && a[0].notes.length === 0 &&
          a[1].thing === ORGK && a[1].known && a[1].own && a[1].into === 't1' && JSON.stringify(a[1].items) === JSON.stringify([CCK]) &&
          JSON.stringify(a[1].notes) === JSON.stringify([`${PEND(CCT, ORGK)} Clear decision`]) &&
          a[1].intoNote === `${ORGK} is merged into t1 of Reply ${hB} and will be saved with it. Go to the merge` && a[1].buttons.length === 0 &&
          st[1].blocks.length === 1 && st[1].blocks[0].thing === 't1' && JSON.stringify(st[1].blocks[0].notes) === JSON.stringify([`${PEND('t1', ORGK)} Clear decision`]) &&
          JSON.stringify(after) === JSON.stringify([[true, `${PEND('t1', ORGK)} Clear decision`]]),
          JSON.stringify({ sA, sB, st, after }));
      } else {
        check('N-Q2 control (no merge in B): A shows its own t1 and ot:Organization by its key holding Cost Center and the first merge\'s note, determined, with its acts',
          sA.startsWith('Validated:') && sB.startsWith('Validated:') && a.length === 2 && a[0].thing === 't1' && a[1].thing === ORGK && a[1].known && a[1].own && a[1].into === null &&
          JSON.stringify(a[1].items) === JSON.stringify([CCK]) && JSON.stringify(a[1].notes) === JSON.stringify([`${CCT} and ${ORGK} will be saved as ${ORGK}. Clear decision`]) && a[1].buttons.includes('Merge with…'),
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
      check(confirm
        ? 'J-M8-5 (CV-O2, Where an act on a thing is made (iii)): Confirm assessed on ot:Server 1 in Y; in X a merge into ot:Data "Center" 0; in Y ot:Server 1 merged with it; in X Split… of it -> the Split from block\'s Go to the confirmation names Y and focuses the confirmation in Y\'s section; every Go to the merge, the split and the confirmation on the page focuses its target in the section its text names'
        : 'J-M8-5 control (the same steps without Confirm assessed): each Go to the merge, in X and in Y, focuses the merge note in the section its text names',
        sX.startsWith('Validated:') && sY.startsWith('Validated:') && hs.length === 2 && ps.length === (confirm ? 3 : 2) && ps.every((p) => p.ok) &&
        (confirm ? conf && conf.from === hs[0] && conf.names === hs[1] : !conf),
        JSON.stringify({ sX, sY, hs, ps }));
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
        $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === 't2').click(); click('Merge', d);`); };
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
    const NOTE = `$$('[data-testid="merge-note"]').map((n) => [n.closest('[data-testid="thing"]').dataset.thing, txt(n).replace(/ Clear decision$/, '')])`;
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
    const described = await ev(`${HELPERS} return $$('button', item(${JSON.stringify(NAMEK)})).filter((b) => ['Accept', 'Reject'].includes(b.textContent.trim())).every((b) => { const d = document.getElementById(b.getAttribute('aria-describedby') || ''); return Boolean(d) && txt(d) === ${JSON.stringify(NAME_REQUIRED)}; });`);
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
