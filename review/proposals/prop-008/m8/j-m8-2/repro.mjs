// J-M8-2 reproduction: the mirror of W-PRO8-Δ16. A known thing is merged, in a LATER reply's section, into that
// reply's t1; the EARLIER reply's section then shows a second block marked as its own t1.
// Written by the judge (Claude, an agent) at the direction of Aaron Damiano, registrar, as relayed by the coordinator.
// The page is a black box: this script only loads dist/index.html, presses its controls and reads what it shows.
// usage: NODE_PATH=<dir with playwright> node repro.mjs [--accept-on-a key,key] [--dist dir]   (default: Cost Center only) [--confirm-a] [--merge-from t1|known]
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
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
      items: [...b.querySelectorAll('[data-testid="item"]')].filter((i) => i.closest('[data-testid="thing"]') === b).map((i) => `${i.dataset.key}: ${norm(i.querySelector('[data-testid="decision"]')?.textContent)}`),
      notes: [...b.querySelectorAll('[data-testid="merge-note"], [data-testid="merged-from-note"], [data-testid="merged-into-note"], [data-testid="confirmation"]')].filter((n) => n.closest('[data-testid="thing"]') === b).map((n) => `${n.dataset.testid}: ${norm(n.textContent)}`) })) })) }; }, what);
const log = (o) => console.log(JSON.stringify(o, null, 1));

await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
await file('Open previous SDD', join(FX, 'witnesses/minimal/sdd-thing-ice.jsonld'), 'application/ld+json');
await file('Open schema', join(FX, 'jira-assets/minimal-organization-v2.json'), 'application/json');
await page.getByLabel('Your name').fill('Aaron Damiano'); await settle();
await itemButton('ot:Organization', 'Reconsider');
await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
console.log('paste A:', await paste(join(FX, 'witnesses/minimal/proposal-org-new-cc-ice-a.txt')));
if (process.argv.includes('--confirm-a')) { await pause(); const kA = page.locator('[data-testid="reply"]').first().locator('[data-testid="thing"][data-known][data-thing="th:at:Organization/Cost Center"]'); await kA.locator('xpath=.//button[normalize-space(.)="Confirm assessed"][not(ancestor::*[@data-testid="item"])]').first().click(); await settle(); }
for (const k of acceptOnA) { await pause(); await itemButton(k, 'Accept'); }
await pause();
console.log('paste B:', await paste(join(FX, 'witnesses/minimal/proposal-org-new-cc-ice-b.txt')));
log(await show('after reply B'));
// in B's section (the second), Merge with… on B's t1, choose the known th:at:Organization/Cost Center
await pause();
const secB = page.locator('[data-testid="reply"]').nth(1);
const fromKnown = arg('--merge-from', 't1') === 'known';
const t1B = fromKnown ? secB.locator('[data-testid="thing"][data-known][data-thing="th:at:Organization/Cost Center"]').first() : secB.locator('[data-testid="thing"][data-thing="t1"]:not([data-known])').first();
await t1B.locator('xpath=.//button[normalize-space(.)="Merge with…"][not(ancestor::*[@data-testid="item"])]').first().click(); await settle();
const dlg = page.locator('[data-testid="dialog-merge"]');
const labels = await dlg.locator('input[type="radio"]').evaluateAll((xs) => xs.map((x) => (x.closest('label')?.textContent || '').replace(/\s+/g, ' ').trim()));
console.log('Merge dialog lists:', JSON.stringify(labels));
const j = labels.findIndex((t) => (fromKnown ? t === 't1' || t.startsWith('t1 ') : t.startsWith('th:at:Organization/Cost Center')));
await dlg.locator('input[type="radio"]').nth(j).check(); await dlg.getByRole('button', { name: 'Merge', exact: true }).click(); await settle();
log(await show('after the merge in B'));
await browser.close(); server.close();
