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
const PAGE = 'file:///' + path.join(ROOT, 'dist', 'index.html').split(path.sep).join('/');
/** The downloads each successful save made, by step: the run checks at the end that there are no others. */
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
  check('J-M4-2 merge: after the same reply again, one things section; the merge note still in things, with Clear decision; Cost Center under t1; no t2 block', mg0.note && mg0.note.startsWith('t2 and t1 will be saved as ot:Organization.') && JSON.stringify(mg1) === JSON.stringify(mg0) && mg1.sections.length === 1 && mg1.inThings && mg1.clear && mg1.ccUnderT1 && !mg1.t2 && mg1.onePerKey, JSON.stringify([mg0, mg1]));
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

  // ---------- M6 (the registrar's review of eb3de95, point 2): the page's save sequence, through the page's controls ----------
  // Each scene's SDD is compared with what `sdd` (src/cli) gives for the same decisions: parse, skeleton, prompt (with
  // --previous), check, then accept as one act (one name) or as a sequence of acts (several names; --known the opened SDD).
  // A click at a different time than the one before waits until the page's clock has passed to the next second.
  const CLI_DIR = path.join(WORK, 'cli');
  fs.mkdirSync(CLI_DIR, { recursive: true });
  let cliN = 0;
  const sdd = (...args) => spawnSync(process.execPath, [path.join(ROOT, 'src', 'cli', 'sdd.mjs'), ...args], { encoding: 'utf8' });
  /** The CLI's inputs for a schema, a previous SDD (or null) and the prompt's keys: {d, sk, inv, prompt, previous}. */
  const cliInputs = (schema, previous, keys) => {
    const d = path.join(CLI_DIR, String(++cliN));
    fs.mkdirSync(d);
    const inv = path.join(d, 'inventory.jsonld'), sk = path.join(d, 'skeleton.jsonld'), k = path.join(d, 'keys.json');
    sdd('parse', path.join(ROOT, 'fixtures', 'jira-assets', schema), '--out', inv);
    sdd('skeleton', inv, '--out', sk);
    fs.writeFileSync(k, JSON.stringify(keys));
    const pd = path.join(d, 'prompts');
    sdd('prompt', sk, inv, '--keys', k, ...(previous ? ['--previous', W(previous)] : []), '--out-dir', pd);
    return { d, sk, inv, prompt: path.join(pd, fs.readdirSync(pd).find((f) => f.startsWith('prompt-1-'))), previous: previous ? W(previous) : null };
  };
  /** `sdd check` of a reply against the inputs' prompt: {report, paste}. */
  const cliCheck = (x, replyText) => {
    const paste = path.join(x.d, `paste-${++cliN}.txt`), report = path.join(x.d, `report-${cliN}.jsonld`);
    fs.writeFileSync(paste, replyText);
    sdd('check', x.sk, x.prompt, paste, '--out', report);
    return { report, paste };
  };
  /** `sdd accept` acts in sequence ([{checked: [{report, paste}], decisions}]): {text} or {refusal}. */
  const cliAccept = (x, acts) => {
    let prev = x.previous;
    for (let i = 0; i < acts.length; i++) {
      const dec = path.join(x.d, `decisions-${++cliN}.json`), out = path.join(x.d, `sdd-${cliN}.jsonld`);
      fs.writeFileSync(dec, JSON.stringify(acts[i].decisions));
      const r = sdd('accept', x.sk, x.inv, dec, ...acts[i].checked.flatMap((c) => ['--checked', c.report, c.paste]),
        ...(prev ? ['--previous', prev] : []), ...(i > 0 && x.previous ? ['--known', x.previous] : []), '--out', out);
      if (r.status !== 0) return { refusal: JSON.parse(r.stderr.trim().split('\n').at(-1)) };
      prev = out;
    }
    return { text: fs.readFileSync(prev, 'utf8') };
  };
  const accepted = (...keys) => keys.map((key) => ({ key, decision: 'accept' }));
  const skeletonOf = (x) => createHash('sha256').update(fs.readFileSync(x.sk)).digest('hex');
  const replyOf = (x, things, mappings) => JSON.stringify({ skeletonSha256: skeletonOf(x), batch: '1/1', things, mappings }, null, 2);
  const ORGK = 'ot:Organization', NAMEK = 'at:Organization/Name', CCK = 'at:Organization/Cost Center', CCT = 'th:at:Organization/Cost Center';
  const ORG_M = { key: ORGK, referent: ORGK, referentClass: 'cco:ont00001180', recordClass: 'cco:ont00000853', rationale: 'The Assets object is a descriptive record about an organization.' };
  const CC_M = { key: CCK, about: CCT, role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A cost center is a code identifier assigned by finance.' };
  const NAME_M = { key: NAMEK, about: ORGK, role: 'designates', iceClass: 'cco:ont00001014', rationale: "The label is the organization's proper name." };
  /** Opens `previous` (if any) and `schema`, Reconsiders `keys`, and builds the prompt. */
  async function rerunInPage(previous, schema, keys) {
    if (previous) await setFile('input[aria-label="Open previous SDD"]', W(previous), "return document.querySelector('[data-testid=\"previous\"]');", 'the previous SDD');
    await setFile('input[aria-label="Open schema"]', path.join(ROOT, 'fixtures', 'jira-assets', schema), "return txt(document.querySelector('[data-testid=\"summary\"]'));", 'the schema summary');
    for (const k of keys) await ev(`${HELPERS} click('Reconsider', item(${JSON.stringify(k)}));`);
    await ev(`${HELPERS} click('Build prompt');`);
    await waitFor("return $$('[data-testid=\"batch\"]').length > 0;", 'a batch');
  }
  async function pasteText(t) {
    await ev(`${HELPERS} setVal(document.querySelector('textarea[aria-label="Paste reply"]'), ${JSON.stringify(t)}); click('Check reply');`);
    return waitFor("return txt(document.querySelector('[data-testid=\"status\"]'));", 'the check status');
  }
  /** Waits until the page's clock is in a later second than when called, so that the next click has a time of its own. */
  async function nextSecond() {
    const t0 = await ev('return new Date().toISOString().slice(0, 19);');
    await waitFor(`return new Date().toISOString().slice(0, 19) > ${JSON.stringify(t0)};`, 'the next second');
  }
  const acceptIn = (k) => ev(`${HELPERS} click('Accept', item(${JSON.stringify(k)}));`);
  const refusalState = () => ev(`${HELPERS} return { notice: txt(document.querySelector('[data-testid="save-refusal"]')), reason: txt(document.querySelector('[data-testid="save-refusal-reason"]')),
    link: txt(document.querySelector('[data-testid="save-refusal-link"]')), rows: $$('[data-testid="problem-row"]').map((r) => [r.closest('[data-testid="item"]')?.dataset.key ?? null, txt(r)]) };`);
  const atsOf = (t) => Object.fromEntries(JSON.parse(t).mappings.map((m) => [m.key, m.acceptance.at]));

  // The reviewer's case.
  await fresh('M6 the reviewer\'s case');
  {
    const x = cliInputs('minimal-organization-v2.json', 'minimal/sdd-things.jsonld', [ORGK, CCK]);
    const r = replyOf(x, [], [ORG_M, CC_M]);
    const c = cliCheck(x, r);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [ORGK]);
    const status = await pasteText(r);
    await typeName('Aaron Damiano');
    await acceptIn(ORGK);
    await nextSecond();
    await acceptIn(CCK);
    const out = await save();
    const want = cliAccept(x, [{ checked: [c], decisions: { by: 'Aaron Damiano', decisions: accepted(ORGK, CCK) } }]);
    const at = out.text ? atsOf(out.text) : {};
    check('M6 the reviewer\'s case: sdd-things, then minimal-organization-v2; Reconsider Organization; a reply naming the known things; Accept Organization, then Cost Center a second later; Save SDD -> one download, the CLI\'s one act (at masked), Organization accepted before Cost Center',
      status.startsWith('Validated:') && !out.refused && out.text && want.text && mask(out.text) === mask(want.text) && at[ORGK] < at[CCK], JSON.stringify({ status, refused: out.refused, text: out.text ? 'differs' : out.why, want: want.refusal, at }));
  }

  // Limit 1, by two names.
  await fresh('M6 limit 1');
  {
    const x = cliInputs('minimal-organization-v2.json', 'minimal/sdd-things.jsonld', [NAMEK, CCK]);
    const r = replyOf(x, [], [NAME_M, CC_M]);
    const c = cliCheck(x, r);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization-v2.json', [NAMEK]);
    const status = await pasteText(r);
    await typeName('Alice');
    await acceptIn(NAMEK);
    await typeName('Bob');
    await acceptIn(CCK);
    const out = await save();
    const want = cliAccept(x, [{ checked: [c], decisions: { by: 'Bob', decisions: accepted(CCK) } }, { checked: [c], decisions: { by: 'Alice', decisions: accepted(NAMEK) } }]);
    check('M6 limit 1: Reconsider Name; Alice accepts Name (about ot:Organization), Bob Cost Center (about the known th:at:Organization/Cost Center); Save SDD -> one download, the CLI\'s acts [Cost Center by Bob; Name by Alice, --known] (at masked)',
      status.startsWith('Validated:') && !out.refused && out.text && want.text && mask(out.text) === mask(want.text), JSON.stringify({ status, refused: out.refused, text: out.text ? 'differs' : out.why, want: want.refusal }));
  }

  // Limit 2: C-S6 refuses the decisions; the page refuses with C-S6's row.
  await fresh('M6 limit 2');
  {
    const x = cliInputs('minimal-organization.json', 'minimal/sdd-things.jsonld', [ORGK, NAMEK]);
    const r = replyOf(x, [{ id: 't1', class: 'bfo:BFO_0000015', label: 'an organizing process', evidence: [ORGK, NAMEK], rationale: 'Read as a process.' }],
      [{ ...ORG_M, referent: 't1', referentClass: 'bfo:BFO_0000015' }, { ...NAME_M, about: 't1' }]);
    const c = cliCheck(x, r);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization.json', [ORGK, NAMEK]);
    const status = await pasteText(r);
    await typeName('Dana');
    await acceptIn(NAMEK);
    await typeName('Aaron Damiano');
    await acceptIn(ORGK);
    const out = await save();
    const st = await refusalState();
    const want = cliAccept(x, [{ checked: [c], decisions: { by: 'Aaron Damiano', decisions: accepted(ORGK, NAMEK) } }]).refusal || {};
    check('M6 limit 2: Cost Center carried with bfo:BFO_0000178; Dana accepts Name, Aaron Damiano Organization as a process; Save SDD -> nothing downloaded; beside Save SDD C-S6\'s E-ACC-RANGE on Cost Center with its message (the CLI\'s), its row on the item',
      status.startsWith('Validated:') && out.refused && out.count === 0 && want.code === 'E-ACC-RANGE' && want.key === CCK && st.reason === want.message && st.notice && st.notice.includes('(E-ACC-RANGE; its row is on the item.)') && st.link === `Go to ${CCK}` && st.rows.some(([k, t]) => k === CCK && t.startsWith(`E-ACC-RANGE · ${CCK} ·`)),
      JSON.stringify({ status, out, st, want }));
  }

  // Limit 3: a merge of two new things across two names (saved), and a known thing a merge retires named by two acts (refused).
  await fresh('M6 limit 3 merge');
  {
    const x = cliInputs('minimal-organization.json', null, [ORGK, NAMEK, CCK]);
    const c = cliCheck(x, fs.readFileSync(W('minimal/proposal-two-things.txt'), 'utf8'));
    await relayMinimal('minimal/proposal-two-things.txt');
    await typeName('Alice');
    await ev(`${HELPERS} click('Merge with…', thing('t3')); const d = document.querySelector('[data-testid="dialog-merge"]');
      $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === 't2').click(); click('Merge', d);`);
    await acceptIn(ORGK);
    await acceptIn(NAMEK);
    await typeName('Bob');
    await acceptIn(CCK);
    const out = await save();
    const H = createHash('sha256').update(fs.readFileSync(c.report)).digest('hex');
    const want = cliAccept(x, [{ checked: [c], decisions: { by: 'Alice', decisions: accepted(ORGK, NAMEK, CCK), merges: [[{ report: H, id: 't3' }, { report: H, id: 't2' }]] } },
      { checked: [c], decisions: { by: 'Bob', decisions: accepted(CCK), merges: [[{ report: H, id: 't2' }, { key: CCT }]] } }]);
    check('M6 limit 3: minimal/proposal-two-things; Alice merges t3 with t2 and accepts Organization and Name, Bob Cost Center; Save SDD -> one download, the CLI\'s acts (at masked)',
      !out.refused && out.text && want.text && mask(out.text) === mask(want.text), JSON.stringify({ refused: out.refused, text: out.text ? 'differs' : out.why, want: want.refusal }));
  }
  await fresh('M6 limit 3 merge across acts');
  {
    const x = cliInputs('minimal-organization.json', 'minimal/sdd-things.jsonld', [NAMEK, CCK]);
    await rerunInPage('minimal/sdd-things.jsonld', 'minimal-organization.json', [NAMEK, CCK]);
    const status = await pasteText(replyOf(x, [], [{ ...NAME_M, about: CCT }, CC_M]));
    await typeName('Alice');
    const known = await ev(`${HELPERS} const b = thing(${JSON.stringify(CCT)}); if (!b) return null; click('Merge with…', b); const d = document.querySelector('[data-testid="dialog-merge"]');
      const r = $$('input[type="radio"]', d).find((x) => txt(x.closest('label')) === ${JSON.stringify(ORGK)}); if (!r) return $$('input[type="radio"]', d).map((x) => txt(x.closest('label'))); r.click(); click('Merge', d); return true;`);
    await acceptIn(NAMEK);
    await typeName('Bob');
    await acceptIn(CCK);
    const out = await save();
    const st = await refusalState();
    check('M6 limit 3: th:at:Organization/Cost Center merged into ot:Organization, named by Name (Alice) and Cost Center (Bob); Save SDD -> nothing downloaded; beside Save SDD the not-recorded text on Cost Center, with Go to',
      status.startsWith('Validated:') && known === true && out.refused && out.count === 0 && st.notice === `This save would not record your decisions as made, on ${CCK}. Nothing was saved, and your decisions are kept. Go to ${CCK}` && st.link === `Go to ${CCK}`,
      JSON.stringify({ status, known, out, st }));
  }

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
  // Every download of the run is one that a successful Save SDD made and waited for: no other, none late.
  await downloadsSettled();
  check('downloads: exactly one per successful Save SDD, and no other', downloads.length === saves.length && downloads.every((d) => saves.includes(d.guid) && d.state === 'completed'), JSON.stringify(downloads));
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
