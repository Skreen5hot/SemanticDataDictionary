// Judge (Claude, an agent, at the registrar's direction), Task E: replays a v-o10 --record recording against dist/index.html
// (a black box) and prints the things blocks after chosen recording indexes. Usage: node replay.mjs <session.json> <dist dir> <idx,idx,...>
import { chromium } from 'playwright';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, resolve } from 'node:path';
const [recPath, distArg, idxArg] = process.argv.slice(2);
const DIST = resolve(distArg); const rec = JSON.parse(readFileSync(recPath, 'utf8')); const DUMP = new Set(idxArg.split(',').map(Number));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = await new Promise((res) => { const s = createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ headless: true }); const ctx = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] }); await ctx.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); }); /* as v-o10 does without --project */ const page = await ctx.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
const dump = () => page.evaluate(() => [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].map((b) => ({ report: (b.dataset.report || '').slice(0, 8), id: b.dataset.thing ?? null, known: b.hasAttribute('data-known'), splitFrom: b.getAttribute('data-split-from'), items: [...b.querySelectorAll('[data-testid="item"]')].filter((i) => i.closest('[data-testid="thing"]') === b).map((i) => i.dataset.key ?? i.getAttribute('data-key')), text: (b.querySelector('[data-testid="confirmation"]')?.textContent || '').trim().slice(0, 90), head: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) })));
let pendingBlock = null;
for (let i = 0; i < rec.length; i++) {
  const x = rec[i];
  try {
    if (x.t === 'load') { await ctx.setOffline(false); await page.goto(BASE, { waitUntil: 'load' }); await ctx.setOffline(true); }
    else if (x.t === 'file') { await page.setInputFiles(x.sel, { name: x.name, mimeType: x.mime, buffer: Buffer.from(x.b64, 'base64') }); await settle(); }
    else if (x.t === 'build') { await page.getByLabel('Lines per batch', { exact: true }).fill(x.lines ? String(x.lines) : ''); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle(); }
    else if (x.t === 'paste') { await page.getByLabel('Paste reply').fill(x.text); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); }
    else if (x.t === 'name') { await page.getByLabel('Your name').fill(x.n); await settle(); }
    else if (x.t === 'item') { const ok = await page.evaluate(({ key, nth, name }) => { const vis = (el) => { for (let x = el; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; }; const its = [...document.querySelectorAll('[data-testid="item"]')].filter((e) => vis(e) && (e.dataset.key ?? e.getAttribute('data-key')) === key); const it = its[nth]; const b = it && [...it.querySelectorAll('button')].find((y) => y.textContent.replace(/\s+/g, ' ').trim() === name && !y.disabled); if (!b) return false; b.setAttribute('data-r-go', ''); return true; }, x); if (!ok) console.log(i, 'item button not found', x.key, x.name); else { await page.locator('[data-r-go]').first().click(); await page.evaluate(() => document.querySelectorAll('[data-r-go]').forEach((e) => e.removeAttribute('data-r-go'))); await settle(); } }
    else if (x.t === 'block') { const ok = await page.evaluate(({ ref, name, nth }) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const refOf = (b) => (b.hasAttribute('data-split-from') ? `split:${b.dataset.report ?? ''}|${b.getAttribute('data-split-from')}|${b.dataset.thing ?? ''}` : b.hasAttribute('data-known') ? `known:${b.dataset.thing}` : `${b.dataset.report}|${b.dataset.thing}`); const all = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].filter((b) => refOf(b) === ref); const b = all[nth]; const btn = b && [...b.querySelectorAll('button')].find((y) => y.closest('[data-testid="thing"]') === b && !y.closest('[data-testid="item"]') && norm(y.textContent) === name && !y.disabled); if (!btn) return false; btn.setAttribute('data-r-go', ''); return true; }, x); if (!ok) console.log(i, 'block button not found', x.ref, x.name); else { await page.locator('[data-r-go]').first().click(); await page.evaluate(() => document.querySelectorAll('[data-r-go]').forEach((e) => e.removeAttribute('data-r-go'))); await settle(); } }
    else if (x.t === 'bulk') { await page.getByRole('button', { name: /^Accept all \d+/ }).first().click(); await settle(); }
    else if (x.t === 'dialog') { await page.getByRole('dialog').getByRole('button', { name: x.name, exact: true }).click(); await settle(); }
    else if (x.t === 'splitPick') { const d = page.locator('[data-testid="dialog-split"]'); for (const j of x.js) await d.locator('input[type="checkbox"]').nth(j).check(); }
    else if (x.t === 'splitGo') { await page.locator('[data-testid="dialog-split"]').getByRole('button', { name: 'Split', exact: true }).click(); await settle(); }
    else if (x.t === 'mergePick') { await page.locator('[data-testid="dialog-merge"]').locator('input[type="radio"]').nth(x.j).check(); }
    else if (x.t === 'mergeGo') { await page.locator('[data-testid="dialog-merge"]').getByRole('button', { name: 'Merge', exact: true }).click(); await settle(); }
    else if (x.t === 'relation') { await page.locator('[data-testid="item"]').filter({ visible: true }).filter({ has: page.locator('select[aria-label="Relation"]') }).evaluateAll(() => 0); const its = page.locator(`[data-testid="item"][data-key="${x.key.replace(/"/g, '\\"')}"]`).filter({ visible: true }); await its.nth(x.nth).locator('select[aria-label="Relation"]').selectOption(x.v); await settle(); }
    else if (x.t === 'nullEq') { const ne = page.locator(`[data-testid="item"][data-key="${x.key.replace(/"/g, '\\"')}"]`).filter({ visible: true }).nth(x.nth).getByLabel('Null-equivalents'); await ne.click(); await ne.press('Control+a'); await ne.press('Delete'); await page.keyboard.type(x.v); await page.keyboard.press('Tab'); await settle(); }
    else if (x.t === 'dlgDismiss') { if (x.how === 'Escape') await page.keyboard.press('Escape'); else await page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); }
    else if (x.t === 'save' || x.t === 'export') { const name = x.t === 'save' ? 'Save SDD' : 'Export review details'; const b = page.getByRole('button', { name, exact: true }); if (await b.count() && await b.first().isEnabled()) { await b.first().click(); await settle(); } }
    else if (x.t === 'step' || x.t === 'FAIL') { if (x.t === 'step' && x.step > 31) break; }
    else console.log(i, 'skipped', x.t);
  } catch (e) { console.log(i, 'error', x.t, String(e.message).split('\n')[0]); }
  if (DUMP.has(i)) { console.log(`--- after rec[${i}] ${x.t}${x.ref ? ' ' + x.ref.slice(0, 20) : ''}`); for (const b of await dump()) console.log(JSON.stringify(b)); }
}
await browser.close(); server.close();
