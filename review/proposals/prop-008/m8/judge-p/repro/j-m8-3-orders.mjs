// J-M8-3 in both orders, standalone (Task N). The steps of m8/j-m8-3/README.md on its inputs (previous.jsonld, schema.json,
// paste-1.txt, paste-2.txt), run by Playwright on dist/index.html as a black box.
// Written by the judge (Claude, an agent) at the direction of Aaron Damiano, registrar, as relayed by the orchestrator.
//   --order fail   the recorded previous SDD: both known things accepted at the same second, so SDD R-S39 rule (3) keeps
//                  th:at:…capacity-gb-2 (earlier in key order); session 243's failing order
//   --order other  the same bytes with th:at:…version-8's acceptance.at one second earlier, so rule (3) keeps version-8
//   --no-merge     the control: step 6 left out
// usage: NODE_PATH=<dir with playwright> node j-m8-3-orders.mjs --order fail|other [--no-merge] [--dist dir] [--save file]
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../../..');
const DIST = resolve(arg('--dist', join(ROOT, 'dist')));
const IN = join(ROOT, 'review/proposals/prop-008/m8/j-m8-3');
const ORDER = arg('--order', 'fail'); const MERGE = !process.argv.includes('--no-merge');
const P = 'object-type-attribute~1ports-protocols-0~1';
const V8 = `th:at:${P}version-8`, CAP = `th:at:${P}capacity-gb-2`, VER = `at:${P}version-8`;
let prevText = readFileSync(join(IN, 'previous.jsonld'), 'utf8');
if (ORDER === 'other') { const j = JSON.parse(prevText); const t = j.things.find((x) => x.key === V8); const at0 = t.acceptance.at; t.acceptance.at = new Date(Date.parse(at0) - 1000).toISOString().replace(/\.\d{3}Z$/, 'Z'); prevText = JSON.stringify(j, null, 2) + '\n'; console.log(`order other: ${V8} acceptance.at ${at0} -> ${t.acceptance.at}`); }
else if (ORDER !== 'fail') throw new Error('--order fail|other');
console.log(`page sha256 ${createHash('sha256').update(readFileSync(join(DIST, 'index.html'))).digest('hex')}`);
console.log(`previous SDD sha256 ${createHash('sha256').update(prevText).digest('hex')}`);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jsonld': 'application/ld+json' };
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ acceptDownloads: true });
await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const page = await context.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const file = async (label, name, buf, mime) => { await page.setInputFiles(`input[aria-label="${label}"]`, { name, mimeType: mime, buffer: buf }); await settle(); };
const paste = async (path) => { await page.getByLabel('Paste reply').fill(readFileSync(path, 'utf8')); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); return norm(await page.locator('[data-testid="status"]').first().textContent()); };
const itemButton = async (key, name) => { const it = page.locator(`[data-testid="item"][data-key="${key}"]`).filter({ visible: true }).first(); await it.getByRole('button', { name, exact: true }).click(); await settle(); };
const show = () => page.evaluate(({ VER }) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  return { notes: [...document.querySelectorAll('[data-testid="merge-note"]')].map((n) => ({ section: (n.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), block: n.closest('[data-testid="thing"]')?.dataset.thing ?? null, text: norm(n.textContent) })),
    pointers: [...document.querySelectorAll('[data-testid="merged-into-note"], [data-testid="merged-from-note"]')].map((n) => ({ section: (n.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), block: n.closest('[data-testid="thing"]')?.dataset.thing ?? null, text: norm(n.textContent) })),
    version: [...document.querySelectorAll(`[data-testid="item"][data-key="${VER}"]`)].map((i) => ({ section: (i.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), decision: norm(i.querySelector('[data-testid="decision"]')?.textContent) })) }; }, { VER });

await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
await file('Open previous SDD', 'previous.jsonld', Buffer.from(prevText, 'utf8'), 'application/ld+json');
await file('Open schema', 'schema.json', readFileSync(join(IN, 'schema.json')), 'application/json');
await page.getByLabel('Your name').fill('Aaron Damiano'); await settle();
for (const k of ['version-8', 'name-11', 'start-4']) await itemButton(`at:${P}${k}`, 'Reconsider');
await page.getByLabel('Lines per batch', { exact: true }).fill(''); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
console.log('paste 1:', await paste(join(IN, 'paste-1.txt')));
for (const k of ['code-7', 'label-9', 'email-5', 'start-4', 'ip-address-1', 'a-b-c-3']) await itemButton(`at:${P}${k}`, 'Accept');
await itemButton(`at:${P}label-9`, 'Clear decision');
console.log('paste 2:', await paste(join(IN, 'paste-2.txt')));
if (MERGE) {
  const secB = page.locator('[data-testid="reply"]').nth(1);
  const kb = secB.locator(`[data-testid="thing"][data-known][data-thing="${V8}"]`).first();
  await kb.locator('xpath=.//button[normalize-space(.)="Merge with…"][not(ancestor::*[@data-testid="item"])]').first().click(); await settle();
  const dlg = page.locator('[data-testid="dialog-merge"]');
  const labels = await dlg.locator('input[type="radio"]').evaluateAll((xs) => xs.map((x) => (x.closest('label')?.textContent || '').replace(/\s+/g, ' ').trim()));
  console.log('Merge dialog lists:', JSON.stringify(labels));
  const j = labels.findIndex((t) => t.startsWith(CAP));
  await dlg.locator('input[type="radio"]').nth(j).check(); await dlg.getByRole('button', { name: 'Merge', exact: true }).click(); await settle();
}
const before = await show(); console.log('before the save:', JSON.stringify(before, null, 1));
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }).catch(() => null), page.getByRole('button', { name: 'Save SDD', exact: true }).click()]);
if (!dl) { console.log('the save downloaded nothing; status:', norm(await page.locator('[data-testid="status"]').first().textContent())); }
else { const buf = readFileSync(await dl.path()); if (arg('--save')) writeFileSync(arg('--save'), buf); const J = JSON.parse(buf.toString('utf8'));
  const m = (J.mappings || []).find((x) => x.key === VER);
  console.log('saved:', JSON.stringify({ version: m ? { about: m.about, acceptance: m.acceptance } : (J.open || []).includes(VER) ? 'open' : 'absent',
    things: (J.things || []).map((t) => [t.key, t.evidence.length]), retiredThings: (J.retiredThings || []).map((t) => [t.key, t.mergedInto]) }, null, 1));
  // the note against the save: a determined note names "exactly the key that a save made now writes" (CV-O2)
  for (const n of before.notes) { const g = /is not yet determined\./.test(n.text) ? null : / will be saved as (.+?)\.( Clear decision)?$/.exec(n.text);
    console.log(g ? `VERDICT note names ${g[1]}: ${(J.things || []).some((t) => t.key === g[1]) ? 'written by the save' : 'NOT written by the save'}` : `VERDICT note neutral: ${n.text}`); } }
await browser.close(); server.close();
