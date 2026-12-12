// J-M4-2, minimal reproduction (the judge, Claude, an agent, at the direction of Aaron Damiano, registrar; M4): a thing act (Split…, Merge with…, Confirm assessed) held on a reply's thing, then
// a validated paste of the same reply, byte for byte; then Accept all and Save SDD. Usage: node review/proposals/prop-008/judge-m4/repro-j-m4-2.mjs split|merge|confirm
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../..'); const DIST = join(ROOT, 'dist'); const W = (p) => join(ROOT, 'fixtures/witnesses', p);
const MIME = { '.html': 'text/html; charset=utf-8' };
const server = await new Promise((res) => { const s = createServer((q, r) => { let p = new URL(q.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; try { const b = readFileSync(join(DIST, p)); r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1', () => res(s)); });
const kind = process.argv[2] || 'split';
const browser = await chromium.launch(); const ctx = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
await ctx.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const page = await ctx.newPage(); await page.goto(`http://127.0.0.1:${server.address().port}/`);
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
await page.setInputFiles('input[aria-label="Open schema"]', join(ROOT, 'fixtures/jira-assets/minimal-organization.json')); await settle();
await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
const reply = readFileSync(W({ split: 'minimal/proposal-pasted.txt', merge: 'minimal/proposal-things.txt', confirm: 'minimal/proposal-thing-ice.txt' }[kind]), 'utf8');
const paste = async (t) => { await page.getByLabel('Paste reply').fill(t); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); };
const show = async (what) => console.log(what, JSON.stringify(await page.evaluate(() => ({ splits: [...document.querySelectorAll('[data-testid="thing"][data-split-from]')].map((b) => b.querySelector('[data-testid="split-from"]')?.textContent.trim()), merges: [...document.querySelectorAll('[data-testid="merge-note"]')].map((m) => m.textContent.replace(/\s+/g, ' ').trim()), confirmations: [...document.querySelectorAll('[data-testid="confirmation"]')].map((m) => m.textContent.replace(/\s+/g, ' ').trim()) }))));
await page.getByLabel('Your name').fill('Dana'); await paste(reply); await show('1. reply pasted:');
const t = (id) => page.locator(`[data-testid="thing"][data-thing="${id}"]`).first();
if (kind === 'split') { await t('t1').getByRole('button', { name: 'Split…', exact: true }).click(); const d = page.locator('[data-testid="dialog-split"]'); await d.locator('input[type="checkbox"]').first().check(); await d.getByRole('button', { name: 'Split', exact: true }).click(); }
if (kind === 'merge') { await t('t2').getByRole('button', { name: 'Merge with…', exact: true }).click(); const d = page.locator('[data-testid="dialog-merge"]'); await d.locator('input[type="radio"]').first().check(); await d.getByRole('button', { name: 'Merge', exact: true }).click(); }
if (kind === 'confirm') { await page.getByRole('button', { name: 'Confirm assessed', exact: true }).first().click(); }
await settle(); await show(`2. ${kind} held:`);
await paste(reply); await show('3. the same reply pasted again (identical bytes):');
const bulk = page.getByRole('button', { name: /^Accept all \d+ validated$/ }); await bulk.click(); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await settle();
let dl = null; page.on('download', (x) => { dl = x; }); await page.getByRole('button', { name: 'Save SDD', exact: true }).click(); await settle(); await page.waitForTimeout(1500);
if (!dl) console.log('4. Save SDD: nothing downloaded;', JSON.stringify(await page.evaluate(() => document.querySelector('[data-testid="save-refusal"]')?.textContent.replace(/\s+/g, ' ').trim())));
else { const j = JSON.parse(readFileSync(await dl.path(), 'utf8')); console.log('4. Save SDD: things', JSON.stringify(j.things.map((x) => ({ key: x.key, class: x.class, splitFrom: x.splitFrom, confirmation: x.confirmation })))); }
await browser.close(); server.close();
