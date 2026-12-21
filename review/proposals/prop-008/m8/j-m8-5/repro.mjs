// J-M8-5 reproduction (Task O, from CI 4ab8a6e's V-O session 101): a split block's Go to the confirmation, whose text names
// the reply where the confirmation was made, focuses a copy of that confirmation in its own section instead
// (SDD-operator CV-O2, Where an act on a thing is made (iii), UI-CONTRACT go-to-confirmation).
// Written by the judge (Claude, an agent) at the direction of Aaron Damiano, registrar, as relayed by the orchestrator.
// The page is a black box: this script only loads dist/index.html, presses its controls and reads what it shows.
// Inputs (this folder): previous.jsonld, schema.json, reply-x.txt (batch 1/2), reply-y.txt (batch 2/2), taken from the
// session's recording (m8/judge-o/replay/rec/session-101.json, events 77, 78, 98, 99).
// usage: NODE_PATH=<dir with playwright> node repro.mjs [--dist dir] [--no-merge-x]
//   --no-merge-x: the control, steps 6 and 8 left out (no merge and no split in reply X's section); step 9 on the block
//   of X's section that has Go to the confirmation
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../../..');
const DIST = resolve(arg('--dist', join(ROOT, 'dist')));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jsonld': 'application/ld+json' };
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const page = await context.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const file = async (label, name, mime) => { await page.setInputFiles(`input[aria-label="${label}"]`, { name, mimeType: mime, buffer: readFileSync(join(HERE, name)) }); await settle(); };
const paste = async (name) => { await page.getByLabel('Paste reply').fill(readFileSync(join(HERE, name), 'utf8')); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); return norm(await page.locator('[data-testid="status"]').first().textContent()); };
const itemButton = async (key, name) => { const it = page.locator(`[data-testid="item"][data-key="${key.replace(/"/g, '\\"')}"]`).filter({ visible: true }).first(); await it.getByRole('button', { name, exact: true }).click(); await settle(); };
const pause = () => page.waitForTimeout(1100);
const sec = (i) => page.locator('[data-testid="reply"]').nth(i);
const knownBlock = (i, key) => sec(i).locator(`[data-testid="thing"][data-known][data-thing="${key.replace(/"/g, '\\"')}"]`).first();
const blockButton = async (block, name) => { await block.locator(`xpath=.//button[normalize-space(.)="${name}"][not(ancestor::*[@data-testid="item"])]`).first().click(); await settle(); };
const show = (what) => page.evaluate((what) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  return { what, sections: [...document.querySelectorAll('[data-testid="reply"]')].map((s) => ({ report: (s.dataset.report || '').slice(0, 8),
    blocks: [...s.querySelectorAll('[data-testid="thing"]')].filter((b) => b.closest('[data-testid="reply"]') === s).map((b) => ({ 'data-thing': b.dataset.thing ?? null, 'data-known': b.hasAttribute('data-known'), 'data-split-from': b.getAttribute('data-split-from'), 'data-split-elsewhere': b.hasAttribute('data-split-elsewhere'),
      items: [...b.querySelectorAll('[data-testid="item"]')].filter((i) => i.closest('[data-testid="thing"]') === b).map((i) => i.dataset.key),
      notes: [...b.querySelectorAll('[data-testid="merge-note"], [data-testid="merged-from-note"], [data-testid="merged-into-note"], [data-testid="confirmation"], [data-testid="confirmed-elsewhere-note"]')].filter((n) => n.closest('[data-testid="thing"]') === b).map((n) => `${n.dataset.testid}: ${norm(n.textContent)}`) })) })) }; }, what);
const log = (o) => console.log(JSON.stringify(o, null, 1));

console.log(`page sha256 ${createHash('sha256').update(readFileSync(join(DIST, 'index.html'))).digest('hex')}`);
const DC = 'ot:Data "Center" 0', SV = 'ot:Server 1', N2 = 'th:at:Server 1/Notes 2';
const merge = async (block, want) => { await blockButton(block, 'Merge with…');
  const dlg = page.locator('[data-testid="dialog-merge"]'); const opts = await dlg.locator('input[type="radio"]').evaluateAll((xs) => xs.map((x) => x.value));
  const j = opts.findIndex((v) => v === `k:${want}`); if (j < 0) throw new Error(`no option k:${want} in ${JSON.stringify(opts)}`);
  await dlg.locator('input[type="radio"]').nth(j).check(); await dlg.getByRole('button', { name: 'Merge', exact: true }).click(); await settle(); };
// steps 1 to 4: the previous SDD and schema; Your name; Reconsider the keys the session reconsidered; Lines per batch 3,
// Build prompt; both replies
await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
await file('Open previous SDD', 'previous.jsonld', 'application/ld+json');
await file('Open schema', 'schema.json', 'application/json');
await page.getByLabel('Your name').fill('Aaron Damiano'); await settle();
for (const k of [DC, `at:Data "Center" 0/Purchase Date`, 'at:Data "Center" 0/a~1b~0c', 'at:Data "Center" 0/Active', 'at:Data "Center" 0/Capacity GB', 'at:Data "Center" 0/Label 🏷', 'at:Data "Center" 0/a~1b~0c 2', 'at:Data "Center" 0/Version', 'at:Data "Center" 0/Status', 'at:Data "Center" 0/Cost~0Center', SV, 'at:Server 1/Email', 'at:Server 1/Capacity GB 2', 'at:Data "Center" 0/Owner', 'at:Server 1/Capacity GB 3', 'at:Server 1/Notes 2', 'at:Data "Center" 0/Notes']) await itemButton(k, 'Reconsider');
await page.getByLabel('Lines per batch', { exact: true }).fill('3'); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle(); // Lines per batch 3, as the session: two batches
console.log('paste X:', await paste('reply-x.txt'));
console.log('paste Y:', await paste('reply-y.txt'));
// step 5: in reply Y's section, Confirm assessed on the known ot:Server 1 (an information content entity)
await pause(); await blockButton(knownBlock(1, SV), 'Confirm assessed');
// step 6: in reply X's section, Merge with… on the known th:at:Server 1/Notes 2, choose the known ot:Data "Center" 0
if (!process.argv.includes('--no-merge-x')) { await pause(); await merge(knownBlock(0, N2), DC); }
// step 7: in reply Y's section, Merge with… on the known ot:Server 1, choose ot:Data "Center" 0
await pause(); await merge(knownBlock(1, SV), DC);
// step 8: in reply X's section, Split… on the known ot:Data "Center" 0, move at:Data "Center" 0/a~1b~0c 2
const CTRL = process.argv.includes('--no-merge-x');
if (!CTRL) { await pause(); await blockButton(knownBlock(0, DC), 'Split…'); }
if (!CTRL) { const d = page.locator('[data-testid="dialog-split"]'); const boxes = d.locator('input[type="checkbox"]'); const labels = await boxes.evaluateAll((xs) => xs.map((x) => (x.closest('label')?.textContent || '').replace(/\s+/g, ' ').trim()));
  console.log('Split dialog lists:', JSON.stringify(labels)); const j = labels.findIndex((l) => l.includes('a~1b~0c 2')); if (j < 0) throw new Error('no a~1b~0c 2'); await boxes.nth(j).check(); await d.getByRole('button', { name: 'Split', exact: true }).click(); await settle(); }
const fin = await show(process.argv.includes('--no-merge-x') ? 'control: no merge in X, after the split' : 'after the split'); log(fin);
// step 9: on X's block Split from ot:Data "Center" 0, Go to the confirmation
// the control: no merge in X, so X's block for ot:Data "Center" 0 offers no Split… (the merge's survivor is shown in X
// with a pointer to Y); the block in X that says where the confirmation is is used instead
const sb = CTRL ? sec(0).locator('[data-testid="thing"]').filter({ has: page.locator('[data-testid="go-to-confirmation"]') }).first() : sec(0).locator(`[data-testid="thing"][data-split-from="${DC.replace(/"/g, '\\"')}"]:not([data-split-elsewhere])`).first();
const linkText = norm(await sb.locator('[data-testid="confirmed-elsewhere-note"]').first().textContent().catch(() => '')) || null;
const hasLink = (await sb.locator('[data-testid="go-to-confirmation"]').count()) > 0;
let fz = null;
if (hasLink) { await sb.locator('[data-testid="go-to-confirmation"]').first().click(); await page.waitForTimeout(300);
  fz = await page.evaluate(() => { const a = document.activeElement; const c = a && a.closest('[data-testid="confirmation"]'); const th = c && c.closest('[data-testid="thing"]');
    return { focusOn: a ? `${a.tagName}${a.getAttribute('data-testid') ? `[${a.getAttribute('data-testid')}]` : ''}` : null, inConfirmation: !!c, section: (th?.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8) || null, thing: th?.dataset.thing ?? null }; }); }
const X = fin.sections[0].report, Y = fin.sections[1].report;
const conf = fin.sections.map((s) => [s.report, s.blocks.filter((b) => b.notes.some((n) => n.startsWith('confirmation: '))).map((b) => b['data-thing'])]);
const v = [];
v.push(`reply X is ${X}, reply Y (where Confirm assessed was pressed) is ${Y}`);
v.push(`sections showing the confirmation (Q-M8-7 governs whether more than one may): ${JSON.stringify(conf.filter((c) => c[1].length))}`);
v.push(`X's ${CTRL ? 'block with the link' : 'split block'} says: ${JSON.stringify(linkText)}; Go to the confirmation present: ${hasLink}`);
v.push(`Go to the confirmation focuses: ${JSON.stringify(fz)} (want a confirmation in Reply ${Y}, the one the link names and where the act was made)`);
v.push(`defect: ${!!(hasLink && fz && fz.inConfirmation && fz.section !== Y)}`);
for (const x of v) console.log('VERDICT', x);
await browser.close(); server.close();
