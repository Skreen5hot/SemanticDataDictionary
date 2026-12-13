// The judge (Claude, an agent, at the direction of Aaron Damiano, registrar), M4 re-run on eef50466: a split held on
// a reply's thing, then the same reply as other bytes (another report, so other things, R-S39), Accept all, Save SDD.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../../..'); const DIST = join(ROOT, 'dist'); const W = (p) => join(ROOT, 'fixtures/witnesses', p);
const server = await new Promise((res) => { const s = createServer((q, r) => { let p = new URL(q.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; try { const b = readFileSync(join(DIST, p)); r.writeHead(200, { 'content-type': extname(p) === '.html' ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1', () => res(s)); });
const browser = await chromium.launch(); const ctx = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
await ctx.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const page = await ctx.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/`);
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
await page.setInputFiles('input[aria-label="Open schema"]', join(ROOT, 'fixtures/jira-assets/minimal-organization.json')); await settle();
await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
const reply = readFileSync(W('minimal/proposal-pasted.txt'), 'utf8');
const paste = async (t) => { await page.getByLabel('Paste reply').fill(t); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); };
const show = async (w) => console.log(w, JSON.stringify(await page.evaluate(() => ({ blocks: [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].filter((b) => b.offsetParent).map((b) => `${(b.dataset.report || '').slice(0, 6)}|${b.dataset.thing}${b.hasAttribute('data-split-from') ? ' split-from ' + b.getAttribute('data-split-from') : ''} items=[${[...b.querySelectorAll('[data-testid="item"]')].filter((i) => i.closest('[data-testid="thing"]') === b).map((i) => i.dataset.key + ':' + (i.querySelector('[data-testid="decision"]')?.textContent.trim() || '-')).join(', ')}]`) }))));
await page.getByLabel('Your name').fill('Dana'); await paste(reply);
await page.locator('[data-testid="thing"][data-thing="t1"]').first().getByRole('button', { name: 'Split…', exact: true }).click();
const d = page.locator('[data-testid="dialog-split"]'); await d.locator('input[type="checkbox"]').first().check(); await d.getByRole('button', { name: 'Split', exact: true }).click(); await settle();
await show('1. split held:');
await paste(JSON.stringify(JSON.parse(reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1)))); await show('2. the same reply as compact JSON (other bytes):');
const bulk = page.getByRole('button', { name: /^Accept all \d+ validated$/ }); await bulk.click(); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await settle(); await show('3. Accept all:');
let dl = null; page.on('download', (x) => { dl = x; }); await page.getByRole('button', { name: 'Save SDD', exact: true }).click(); await settle(); await page.waitForTimeout(1500);
if (!dl) console.log('4. Save SDD: nothing downloaded;', JSON.stringify(await page.evaluate(() => [document.querySelector('[data-testid="save-refusal"]')?.textContent.replace(/\s+/g, ' ').trim(), [...document.querySelectorAll('[data-testid="problem-row"]')].map((r) => r.textContent.replace(/\s+/g, ' ').trim())])));
else { const j = JSON.parse(readFileSync(await dl.path(), 'utf8')); console.log('4. Save SDD: things', JSON.stringify(j.things.map((x) => [x.key, x.splitFrom]))); }
await browser.close(); server.close();
