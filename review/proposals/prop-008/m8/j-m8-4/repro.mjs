// J-M8-4 reproduction: J-M8-2's variant made by merges (Task N). In reply A's section the known Cost Center is merged with
// the known ot:Organization; in the LATER reply B's section, B's t1 is merged with ot:Organization. A's section then shows
// a block marked as B's t1 (SDD-operator CV-O2, M-Q1 (1) and (2), N-Q2).
// Written by the judge (Claude, an agent) at the direction of Aaron Damiano, registrar, as relayed by the coordinator.
// The page is a black box: this script only loads dist/index.html, presses its controls and reads what it shows.
// usage: NODE_PATH=<dir with playwright> node repro.mjs [--dist dir] [--no-merge-b]   (--no-merge-b: the control, step 7 left out)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../..');
const DIST = resolve(arg('--dist', join(ROOT, 'dist')));
const FX = join(ROOT, 'fixtures');
const acceptOnA = (arg('--accept-on-a', 'at:Organization/Cost Center') || '').split(',').filter(Boolean); // the items accepted on reply A before B is pasted
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jsonld': 'application/ld+json' };
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const page = await context.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const file = async (label, path, mime) => { await page.setInputFiles(`input[aria-label="${label}"]`, { name: path.split('/').pop(), mimeType: mime, buffer: readFileSync(path) }); await settle(); };
const paste = async (path) => { await page.getByLabel('Paste reply').fill(readFileSync(path, 'utf8')); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); return norm(await page.locator('[data-testid="status"]').first().textContent()); };
const itemButton = async (key, name) => { const it = page.locator(`[data-testid="item"][data-key="${key}"]`).filter({ visible: true }).first(); await it.getByRole('button', { name, exact: true }).click(); await settle(); };
const pause = () => page.waitForTimeout(1100);
const show = (what) => page.evaluate((what) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  return { what, sections: [...document.querySelectorAll('[data-testid="reply"]')].map((s) => ({ report: (s.dataset.report || '').slice(0, 8), heading: norm(s.querySelector('[data-testid="reply-heading"]')?.textContent),
    blocks: [...s.querySelectorAll('[data-testid="thing"]')].filter((b) => b.closest('[data-testid="reply"]') === s).map((b) => ({ 'data-thing': b.dataset.thing ?? null, 'data-report': (b.dataset.report || '').slice(0, 8), 'data-known': b.hasAttribute('data-known'), 'data-split-from': b.getAttribute('data-split-from'),
      acts: [...b.querySelectorAll('button')].filter((x) => x.closest('[data-testid="thing"]') === b && !x.closest('[data-testid="item"]') && !x.disabled).map((x) => norm(x.textContent)),
      items: [...b.querySelectorAll('[data-testid="item"]')].filter((i) => i.closest('[data-testid="thing"]') === b).map((i) => `${i.dataset.key}: ${norm(i.querySelector('[data-testid="decision"]')?.textContent)}`),
      notes: [...b.querySelectorAll('[data-testid="merge-note"], [data-testid="merged-from-note"], [data-testid="merged-into-note"], [data-testid="confirmation"], [data-testid="confirmed-elsewhere-note"]')].filter((n) => n.closest('[data-testid="thing"]') === b).map((n) => `${n.dataset.testid}: ${norm(n.textContent)}`) })) })) }; }, what);
const log = (o) => console.log(JSON.stringify(o, null, 1));

console.log(`page sha256 ${createHash('sha256').update(readFileSync(join(DIST, 'index.html'))).digest('hex')}`);
const CC = 'th:at:Organization/Cost Center', ORG = 'ot:Organization';
const merge = async (block, want) => { await block.locator('xpath=.//button[normalize-space(.)="Merge with…"][not(ancestor::*[@data-testid="item"])]').first().click(); await settle();
  const dlg = page.locator('[data-testid="dialog-merge"]'); const opts = await dlg.locator('input[type="radio"]').evaluateAll((xs) => xs.map((x) => ({ value: x.value, label: (x.closest('label')?.textContent || '').replace(/\s+/g, ' ').trim() })));
  console.log('Merge dialog lists:', JSON.stringify(opts)); const j = opts.findIndex((o) => o.value === want || o.value === `k:${want}`); if (j < 0) throw new Error(`no option with value ${want}`);
  await dlg.locator('input[type="radio"]').nth(j).check(); await dlg.getByRole('button', { name: 'Merge', exact: true }).click(); await settle(); };
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
await file('Open previous SDD', join(FX, 'witnesses/minimal/sdd-thing-ice.jsonld'), 'application/ld+json');
await file('Open schema', join(FX, 'jira-assets/minimal-organization-v2.json'), 'application/json');
await page.getByLabel('Your name').fill('Aaron Damiano'); await settle();
await itemButton('ot:Organization', 'Reconsider');
await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
console.log('paste A:', await paste(join(FX, 'witnesses/minimal/proposal-org-new-cc-ice-a.txt')));
await pause(); await itemButton('at:Organization/Cost Center', 'Accept');
// step 5: in A's section, Merge with… on the known Cost Center, choose the known ot:Organization
await pause(); await merge(page.locator('[data-testid="reply"]').first().locator(`[data-testid="thing"][data-known][data-thing="${CC}"]`).first(), ORG);
log(await show('after the merge in A'));
await pause();
console.log('paste B:', await paste(join(FX, 'witnesses/minimal/proposal-org-new-cc-ice-b.txt')));
log(await show('after reply B'));
if (!process.argv.includes('--no-merge-b')) { await pause(); await merge(page.locator('[data-testid="reply"]').nth(1).locator('[data-testid="thing"][data-thing="t1"]:not([data-known])').first(), ORG); }
const fin = await show(process.argv.includes('--no-merge-b') ? 'control: no merge in B' : 'after the merge in B'); log(fin);
// the decided points (CV-O2 2026-12-15, M-Q1 (1) and (2); N-Q2): in A's section, one block for ot:Organization by its key
// holding the first merge's note with its Clear decision and A's Cost Center; no block with B's report or marked as B's t1
const A = fin.sections[0], B = fin.sections[1]; const kb = A.blocks.filter((b) => b['data-known'] && b['data-thing'] === ORG);
const v = [];
v.push(`known blocks ${ORG} in A: ${kb.length} (want 1)`);
v.push(`first merge's note on it: ${kb.some((b) => b.notes.some((n) => n.startsWith('merge-note: ') && n.includes(CC) && n.endsWith('Clear decision')))} (want true)`);
v.push(`Cost Center in it: ${kb.some((b) => b.items.some((i) => i.startsWith('at:Organization/Cost Center:')))} (want true)`);
v.push(`blocks in A with B's report: ${A.blocks.filter((b) => b['data-report'] === B.report && !b['data-known']).length} (want 0)`);
v.push(`blocks in A marked t1: ${A.blocks.filter((b) => b['data-thing'] === 't1').length} (A has its own t1: want 1, holding none of A's items about ${ORG} or ${CC})`);
v.push(`A's t1 holds: ${JSON.stringify(A.blocks.filter((b) => b['data-thing'] === 't1').map((b) => [b.items, b.notes]))}`);
for (const x of v) console.log('VERDICT', x);
await browser.close(); server.close();
