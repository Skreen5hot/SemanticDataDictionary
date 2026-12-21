// Task J probe (judge; Claude, an agent, at the registrar's direction): what the Merge with… dialog lists when two
// replies give the same ids (W-PRO8-Δ22 (c)'s two replies of minimal-organization.json). The page is a black box: this
// prints each radio's label, value and attributes, so that the harness can tell which reply's thing a choice names.
// usage: node probe-merge-dialog.mjs [--dist dir]
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const DIST = resolve(arg('--dist', join(ROOT, 'dist')));
const lf = (t) => t.split('\r\n').join('\n');
const FX = (n) => lf(readFileSync(join(ROOT, 'fixtures/witnesses/minimal', n), 'utf8'));
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': extname(f) === '.html' ? 'text/html' : 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); }); // as V-O's file-mode sessions
const page = await context.newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/`); await context.setOffline(true);
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
await page.setInputFiles('input[aria-label="Open schema"]', { name: 'schema.json', mimeType: 'application/json', buffer: Buffer.from(lf(readFileSync(join(ROOT, 'fixtures/jira-assets/minimal-organization.json'), 'utf8'))) }); await settle();
await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
for (const f of ['proposal-things.txt', 'proposal-things-mappings-first.txt']) { await page.getByLabel('Paste reply').fill(FX(f)); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); }
await page.getByLabel('Your name').fill('Aaron Damiano'); await settle();
const blocks = page.locator('[data-testid="things"] [data-testid="thing"]');
console.log('sections', await page.evaluate(() => [...document.querySelectorAll('[data-testid="reply"]')].map((e) => e.dataset.report.slice(0, 8))));
const n = await blocks.count();
for (let j = 0; j < n; j++) { const b = blocks.nth(j); const id = await b.getAttribute('data-thing'); const rep = (await b.getAttribute('data-report'))?.slice(0, 8);
  const btn = b.locator('xpath=./descendant::button[normalize-space(.)="Merge with…"][not(ancestor::*[@data-testid="item"])]').first(); if (!(await btn.count())) continue;
  await btn.click(); await settle(); const d = page.locator('[data-testid="dialog-merge"]');
  const radios = await d.locator('input[type="radio"]').evaluateAll((rs) => rs.map((r) => ({ label: (r.closest('label')?.textContent || '').replace(/\s+/g, ' ').trim(), value: r.value, attrs: [...r.attributes].map((a) => `${a.name}=${a.value}`).join(' '), labelHtml: r.closest('label')?.outerHTML.slice(0, 300) })));
  console.log(`Merge with… on ${id} of ${rep}:`, JSON.stringify(radios, null, 1));
  await d.getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); }
await browser.close(); server.close();
