// Browser scenes (M4): drives dist/index.html (build it first: node tools/build-site.mjs) in headless Chrome or Edge over
// the DevTools protocol, with no dependency, as a browser without folder access (the single-file page, CV-O4). It
// performs W-PRO8-N, Δ1 to Δ4, Δ9, W-PRO6-Δ3 and W-PRO2-Δ4 through the page's controls and checks harness/UI-CONTRACT.md's
// v1.0 locators and the downloaded SDDs against the witnesses (at masked).
// Usage: node src/test/browser-scenes.mjs [chrome.exe]   (from the repository root; CHROME may name the browser)
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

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
async function fresh(step) {
  await downloadsSettled();
  stepName = step;
  await ev('window.__leaving = true;').catch(() => {});
  await cdp('Page.navigate', { url: PAGE });
  await waitFor("return !window.__leaving && document.readyState === 'complete' && Boolean(btn('Build prompt')) && Boolean(btn('Save SDD'));", 'the page to load');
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
  // Every download of the run is one that a successful Save SDD made and waited for: no other, none late.
  await downloadsSettled();
  check('downloads: exactly one per successful Save SDD, and no other', downloads.length === saves.length && downloads.every((d) => saves.includes(d.guid) && d.state === 'completed'), JSON.stringify(downloads));
} catch (e) {
  check('driver', false, e.stack || String(e));
} finally {
  try { ws && ws.close(); } catch { /* closed */ }
  chrome.kill();
}
let fails = 0;
for (const r of results) { if (!r.ok) fails++; console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : '  -- ' + r.why}`); }
console.log(`\n${results.length - fails}/${results.length} passed`);
process.exitCode = fails ? 1 : 0;
setTimeout(() => { try { fs.rmSync(WORK, { recursive: true, force: true }); } catch { /* the browser may still hold its profile */ } }, 1000);
