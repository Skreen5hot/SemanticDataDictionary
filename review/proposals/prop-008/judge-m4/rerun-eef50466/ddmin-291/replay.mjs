// Judge (M4), Claude (an agent) at the direction of the registrar: replay of a V-O session's recorded page
// interactions (harness/props/v-o10.mjs --record) on a built page, and delta-debugging (ddmin) of the trace that
// ends in a failing Reject thing. Uses the page as a black box: no source of the page is read.
//
//   node replay.mjs <session.json> --dist <dir with index.html> [--cut N] [--nth k] [--pred left|dupref] [--ddmin] [--keep i,j,...] [--out f]
//
// --cut N: the recorded Reject thing at index N is the last step; the predicate is "Reject thing leaves an item
// listed under the block it was pressed on (before the press) not 'Rejected by <name>'".
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const PW = process.env.PLAYWRIGHT_MJS || 'C:/Users/aaron/sdd-wt/node_modules/playwright/index.mjs';
const { chromium } = await import(pathToFileURL(PW).href);
const REC = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const DIST = resolve(arg('--dist', 'dist'));
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') || f.endsWith('.mjs') ? 'text/javascript' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); rsp.end(readFileSync(f)); }); s.listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ headless: true });

// units: indivisible groups of recorded steps (a dialog act with its picks; Accept all with its confirmation)
function unitsOf(rec, cut) {
  const steps = rec.slice(0, cut + 1).map((e, i) => ({ ...e, i })).filter((e) => e.t !== 'step' && e.t !== 'FAIL');
  const units = []; for (let k = 0; k < steps.length; k++) { const e = steps[k]; const u = [e];
    if (e.t === 'block' && /^(Merge with|Split)/.test(e.name)) while (steps[k + 1] && ['mergePick', 'mergeGo', 'splitPick', 'splitGo', 'dlgCancel'].includes(steps[k + 1].t)) u.push(steps[++k]);
    if (e.t === 'bulk') while (steps[k + 1] && steps[k + 1].t === 'dialog') u.push(steps[++k]);
    units.push(u); }
  return units;
}

const OBS = () => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
  const refOf = (b) => (b.hasAttribute('data-split-from') ? `split:${b.dataset.report ?? ''}|${b.getAttribute('data-split-from')}|${b.dataset.thing ?? ''}` : b.hasAttribute('data-known') ? `known:${b.dataset.thing}` : `${b.dataset.report}|${b.dataset.thing}`);
  const own = (b, sel) => [...b.querySelectorAll(sel)].filter((e) => e.closest('[data-testid="thing"]') === b);
  const blocks = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].map((b) => ({ ref: refOf(b), vis: vis(b), label: norm(own(b, '[data-testid="thing-label"]')[0]?.textContent), cls: norm(own(b, '[data-testid="thing-class"]')[0]?.textContent), items: own(b, '[data-testid="item"]').map((i) => ({ key: i.dataset.key, dec: norm(i.querySelector('[data-testid="decision"]')?.textContent) })), buttons: own(b, 'button').filter((x) => !x.disabled && !x.closest('[data-testid="item"]')).map((x) => norm(x.textContent)) }));
  const items = [...document.querySelectorAll('[data-testid="item"]')].filter(vis).map((i) => ({ key: i.dataset.key, dec: norm(i.querySelector('[data-testid="decision"]')?.textContent), block: i.closest('[data-testid="thing"]') ? refOf(i.closest('[data-testid="thing"]')) : null }));
  const merges = [...document.querySelectorAll('[data-testid="merge-note"]')].filter(vis).map((e) => norm(e.textContent));
  const st = document.querySelector('[data-testid="status"]');
  return { blocks, items, merges, status: st ? norm(st.textContent) : null, name: document.querySelector('input[aria-label="Your name"]')?.value };
};

async function run(units, { verbose = false } = {}) {
  const context = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
  const page = await context.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
  const settle = () => page.evaluate(() => new Promise((res) => requestAnimationFrame(() => setTimeout(res, 0))));
  const log = []; let name = ''; let result = null;
  const itemLoc = async (key, nth) => { const all = page.locator('[data-testid="item"]').filter({ visible: true }); const n = await all.count(); let c = 0; for (let j = 0; j < n; j++) { if ((await all.nth(j).getAttribute('data-key')) === key) { if (c === nth) return all.nth(j); c++; } } return null; };
  const blockClick = (ref, nm, nth = 0) => page.evaluate(({ ref, nm, nth }) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const refOf = (b) => (b.hasAttribute('data-split-from') ? `split:${b.dataset.report ?? ''}|${b.getAttribute('data-split-from')}|${b.dataset.thing ?? ''}` : b.hasAttribute('data-known') ? `known:${b.dataset.thing}` : `${b.dataset.report}|${b.dataset.thing}`); const b = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].filter((x) => refOf(x) === ref)[nth]; const btn = b && [...b.querySelectorAll('button')].find((x) => x.closest('[data-testid="thing"]') === b && !x.closest('[data-testid="item"]') && norm(x.textContent) === nm && !x.disabled); if (!btn) return false; btn.click(); return true; }, { ref, nm, nth });
  const closeDialogs = async () => { for (const id of ['dialog-merge', 'dialog-split']) { const d = page.locator(`[data-testid="${id}"]`); if (await d.count() && await d.isVisible()) { await d.getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); } } };
  try {
    await page.goto(BASE, { waitUntil: 'load' }); await context.setOffline(true);
    const flat = units.flat();
    for (let k = 0; k < flat.length; k++) { const e = flat[k]; const last = k === flat.length - 1; let okStep = true;
      if (!['mergePick', 'mergeGo', 'splitPick', 'splitGo', 'dlgCancel', 'dialog'].includes(e.t)) await closeDialogs();
      if (e.t === 'load') { if (k > 0) { await context.setOffline(false); await page.goto(BASE, { waitUntil: 'load' }); await context.setOffline(true); } continue; }
      else if (e.t === 'file') await page.setInputFiles(e.sel, { name: e.name, mimeType: e.mime, buffer: Buffer.from(e.b64, 'base64') });
      else if (e.t === 'build') { await page.getByLabel('Lines per batch', { exact: true }).fill(e.lines ? String(e.lines) : ''); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); }
      else if (e.t === 'paste') { await page.getByLabel('Paste reply').fill(e.text); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); }
      else if (e.t === 'name') { await page.getByLabel('Your name').fill(e.n); name = e.n; }
      else if (e.t === 'save') { const b = page.getByRole('button', { name: 'Save SDD', exact: true }); if (await b.isEnabled()) await b.click(); }
      else if (e.t === 'item') { const it = await itemLoc(e.key, e.nth); const b = it && it.getByRole('button', { name: e.name, exact: true }); okStep = !!(b && await b.count() && await b.first().isEnabled()); if (okStep) await b.first().click(); }
      else if (e.t === 'relation' || e.t === 'nullEq') { const it = await itemLoc(e.key, e.nth); const s = it && (e.t === 'relation' ? it.locator('select[aria-label="Relation"]') : it.getByLabel('Null-equivalents')); okStep = !!(s && await s.count()); if (okStep) { try { if (e.t === 'relation') await s.selectOption(e.v, { timeout: 2000 }); else await s.fill(e.v); } catch { okStep = false; } } }
      else if (e.t === 'bulk') { const b = page.getByRole('button', { name: /^Accept all \d+ validated$/ }); okStep = (await b.count()) > 0; if (okStep) await b.first().click(); }
      else if (e.t === 'dialog') { const b = page.getByRole('dialog').getByRole('button', { name: e.name, exact: true }); okStep = (await b.count()) > 0; if (okStep) await b.first().click(); }
      else if (e.t === 'mergePick' || e.t === 'splitPick') { const d = page.locator(`[data-testid="dialog-${e.t === 'mergePick' ? 'merge' : 'split'}"]`); const boxes = d.locator(`input[type="${e.t === 'mergePick' ? 'radio' : 'checkbox'}"]`); const n = await boxes.count(); const labels = []; for (let j = 0; j < n; j++) labels.push(await boxes.nth(j).evaluate((x) => (x.closest('label')?.textContent || x.getAttribute('aria-label') || x.value || '').replace(/\s+/g, ' ').trim()));
        const want = e.t === 'mergePick' ? [e.label] : e.labels; const js = want.map((w) => labels.indexOf(w)); okStep = n > 0 && js.every((j) => j >= 0); if (okStep) for (const j of js) await boxes.nth(j).check(); }
      else if (e.t === 'mergeGo' || e.t === 'splitGo') { const d = page.locator(`[data-testid="dialog-${e.t === 'mergeGo' ? 'merge' : 'split'}"]`); const b = d.getByRole('button', { name: e.t === 'mergeGo' ? 'Merge' : 'Split', exact: true }); okStep = (await d.count()) > 0 && await d.isVisible() && await b.isEnabled(); if (okStep) await b.click(); }
      else if (e.t === 'dlgCancel') await closeDialogs();
      else if (e.t === 'clearThingAct') { const b = page.locator('[data-testid="merge-note"] button, [data-testid="thing"][data-split-from] button').filter({ hasText: 'Clear decision' }); okStep = (await b.count()) > 0; if (okStep) await b.first().click(); }
      else if (e.t === 'block') {
        if (last) { // the Reject thing under test
          const before = await page.evaluate(OBS); const same = before.blocks.filter((b) => b.ref === e.ref); const nth = arg('--nth', null) !== null ? Number(arg('--nth')) : (e.nth ?? 0); const blk = same[nth];
          const pressed = await blockClick(e.ref, e.name, nth); await settle(); const after = await page.evaluate(OBS);
          const decAfter = new Map(after.items.map((i) => [i.key, i.dec]));
          const left = pressed && blk ? blk.items.filter((i) => decAfter.has(i.key) && decAfter.get(i.key) !== `Rejected by ${name}`).map((i) => ({ key: i.key, before: i.dec, after: decAfter.get(i.key) })) : [];
          // --pred dupref: the circumstance of session 291 — more than one thing block carries the reference pressed
          result = { pressed, blocksWithRef: same.length, block: blk, left, before, after, fails: arg('--pred', 'left') === 'dupref' ? same.length >= 2 : left.length > 0 };
        } else { okStep = await blockClick(e.ref, e.name, e.nth ?? 0); }
      }
      await settle(); if (verbose) log.push({ i: e.i, t: e.t, okStep });
    }
    if (!result) result = { fails: false, obs: await page.evaluate(OBS) }; // the trace ends in no Reject thing: the page as it stands
  } catch (err) { result = { error: String(err.message || err).slice(0, 300), fails: false }; }
  finally { await context.close(); }
  return { ...(result || { fails: false }), log };
}

const cut = Number(arg('--cut', '0'));
const units = unitsOf(REC, cut);
const out = arg('--out', null);
if (process.argv.includes('--ddmin')) {
  // the first two units (page load, schema) and the last (the Reject thing) are kept; ddmin (Zeller) over the rest
  const head = units.slice(0, 2), tail = units.slice(-1); let cs = units.slice(2, -1); let runs = 0;
  const test = async (c) => { runs++; const r = await run([...head, ...c, ...tail]); process.stdout.write(`run ${runs}: ${c.length} units -> ${r.fails ? 'FAILS' : 'passes'}${r.error ? ' (' + r.error + ')' : ''}\n`); return r.fails; };
  if (!(await test(cs))) { console.log('the full trace does not fail on replay'); process.exit(2); }
  let n = 2;
  while (cs.length >= 2) {
    const size = Math.ceil(cs.length / n); const chunks = []; for (let k = 0; k < cs.length; k += size) chunks.push(cs.slice(k, k + size));
    let reduced = false;
    for (const ch of chunks) if (await test(ch)) { cs = ch; n = 2; reduced = true; break; }
    if (!reduced) for (let k = 0; k < chunks.length; k++) { const comp = chunks.filter((_, j) => j !== k).flat(); if (await test(comp)) { cs = comp; n = Math.max(n - 1, 2); reduced = true; break; } }
    if (!reduced) { if (n >= cs.length) break; n = Math.min(cs.length, 2 * n); }
  }
  const min = [...head, ...cs, ...tail]; const r = await run(min, { verbose: true });
  const res = { runs, unitsBefore: units.length, unitsAfter: min.length, minimal: min.map((u) => u.map((e) => ({ ...e, b64: e.b64 ? `${e.b64.length} base64 chars` : undefined }))), final: r };
  if (out) writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify({ runs, unitsBefore: units.length, unitsAfter: min.length, fails: r.fails, left: r.left }, null, 1));
} else {
  const keep = arg('--keep', null); const sel = keep ? keep.split(',').map(Number).map((k) => units[k]) : units;
  const r = await run(sel, { verbose: true }); if (out) writeFileSync(out, JSON.stringify(r, null, 1));
  console.log(JSON.stringify({ units: sel.length, fails: r.fails, pressed: r.pressed, blocksWithRef: r.blocksWithRef, left: r.left, error: r.error, block: r.block }, null, 1));
}
await browser.close(); server.close();
