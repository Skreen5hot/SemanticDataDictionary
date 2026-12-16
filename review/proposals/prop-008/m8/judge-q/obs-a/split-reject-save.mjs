// Task Q, observation (A) (the orchestrator's, in project mode on Edge): a split of t11, then Reject thing on t11, then
// Save SDD. Run here in single-file mode (a browser that cannot open folders). Then two recoveries, each from the same
// start: (1) Clear decision on the split block; (2) Reject thing on the Split from t11 block (which leaves the split).
// Written by the judge (Claude, an agent) at the direction of Aaron Damiano, registrar, as relayed by the orchestrator.
// The page is a black box. usage: node split-reject-save.mjs [--dist dir]
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const DIST = resolve(arg('--dist', join(ROOT, 'dist')));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
console.log(`page sha256 ${createHash('sha256').update(readFileSync(join(DIST, 'index.html'))).digest('hex')}`);
const browser = await chromium.launch({ headless: true });
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
async function run(recovery) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
  await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
  const page = await context.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
  const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
  await page.setInputFiles('input[aria-label="Open schema"]', { name: 'synthetic-it-assets.json', mimeType: 'application/json', buffer: readFileSync(join(ROOT, 'fixtures/jira-assets/synthetic-it-assets.json')) }); await settle();
  await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
  await page.getByLabel('Paste reply').fill(readFileSync(join(ROOT, 'fixtures/witnesses/full/proposal-things.txt'), 'utf8')); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle();
  await page.getByLabel('Your name').fill('Aaron Damiano'); await settle();
  const block = (sel) => page.locator(sel).first();
  const own = (b, name) => b.locator(`xpath=.//button[normalize-space(.)="${name}"][not(ancestor::*[@data-testid="item"])]`).first();
  const t11 = block('[data-testid="thing"][data-thing="t11"]:not([data-split-from])');
  await own(t11, 'Split…').click(); await settle(); const dlg = page.locator('[data-testid="dialog-split"]');
  const boxes = dlg.locator('input[type="checkbox"]'); for (let k = 0; k < await boxes.count(); k++) if (norm(await boxes.nth(k).evaluate((x) => x.closest('label')?.textContent || '')).startsWith('at:Hardware/Purchase Date')) await boxes.nth(k).check();
  await dlg.getByRole('button', { name: 'Split', exact: true }).click(); await settle();
  await own(t11, 'Reject thing').click(); await settle();
  const dec = (k) => page.locator(`[data-testid="item"][data-key="${k}"] [data-testid="decision"]`).first().textContent().then(norm).catch(() => '?');
  console.log(`[${recovery}] after Split and Reject thing: Purchase Cost ${JSON.stringify(await dec('at:Hardware/Purchase Cost'))}; Purchase Date ${JSON.stringify(await dec('at:Hardware/Purchase Date'))}`);
  const save = async (what) => { let dl = null; const h = (d) => { dl = d; }; page.on('download', h); await page.getByRole('button', { name: 'Save SDD', exact: true }).click(); await settle(); const t0 = Date.now(); while (!dl && Date.now() - t0 < 2500) await page.waitForTimeout(100); page.off('download', h);
    const notice = norm(await page.locator('[data-testid="save-refusal"]').first().textContent().catch(() => '')); const rows = await page.evaluate(() => [...document.querySelectorAll('[data-testid="problem-row"]')].map((r) => ({ text: (r.textContent || '').replace(/\s+/g, ' ').trim(), block: r.closest('[data-testid="thing"]')?.getAttribute('data-split-from') ? `Split from ${r.closest('[data-testid="thing"]').getAttribute('data-split-from')}` : r.closest('[data-testid="thing"]')?.dataset.thing ?? r.closest('[data-testid="item"]')?.dataset.key ?? null })));
    let saved = null; if (dl) { const j = JSON.parse(readFileSync(await dl.path(), 'utf8')); saved = { things: (j.things || []).map((t) => `${t.key}${t.splitFrom ? ` (splitFrom ${t.splitFrom})` : ''}`).filter((k) => /Hardware\/Purchase|purchase/i.test(k)), purchaseMappings: (j.mappings || []).filter((m) => /Hardware\/Purchase/.test(m.key)).map((m) => `${m.key} about ${m.about}`), open: (j.open || []).filter((k) => /Hardware\/Purchase/.test(k)) }; }
    console.log(`[${recovery}] ${what}: ${dl ? `downloaded; ${JSON.stringify(saved)}` : `nothing downloaded; notice ${JSON.stringify(notice)}; problem rows ${JSON.stringify(rows)}`}`); return !!dl; };
  await save('Save SDD');
  if (recovery === 'none') { const link = page.locator('[data-testid="save-refusal-link"]').first(); console.log(`[none] link ${JSON.stringify(norm(await link.textContent().catch(() => '')))}`); await page.evaluate(() => window.scrollTo(0, 0)); await link.click(); await page.waitForTimeout(300);
    const fz = await page.evaluate(() => { const a = document.activeElement; const th = a && a.closest('[data-testid="thing"]'); const r = th?.getBoundingClientRect(); return { at: a?.tagName, splitFrom: th?.getAttribute('data-split-from') ?? null, thing: th?.dataset.thing ?? null, inView: !!r && r.bottom > 0 && r.top < innerHeight, buttons: th ? [...th.querySelectorAll('button')].filter((b) => b.closest('[data-testid="thing"]') === th && !b.closest('[data-testid="item"]')).map((b) => (b.textContent || '').replace(/\s+/g, ' ').trim()) : [] }; });
    console.log(`[none] Go to the split focuses ${JSON.stringify(fz)}`); }
  if (recovery === 'clear-split') { await own(block('[data-testid="thing"][data-split-from="t11"]'), 'Clear decision').click(); await settle(); console.log(`[clear-split] after Clear decision on the split: Purchase Date ${JSON.stringify(await dec('at:Hardware/Purchase Date'))}; Purchase Cost ${JSON.stringify(await dec('at:Hardware/Purchase Cost'))}`); await save('Save SDD again'); }
  if (recovery === 'reject-split-thing') { await own(block('[data-testid="thing"][data-split-from="t11"]'), 'Reject thing').click(); await settle(); console.log(`[reject-split-thing] after Reject thing on Split from t11: Purchase Date ${JSON.stringify(await dec('at:Hardware/Purchase Date'))}`); await save('Save SDD again'); }
  await context.close();
}
for (const r of ['none', 'clear-split', 'reject-split-thing']) await run(r);
await browser.close(); server.close();
