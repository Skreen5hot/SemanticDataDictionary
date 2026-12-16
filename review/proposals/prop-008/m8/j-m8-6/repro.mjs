// J-M8-6 reproduction (Task Q, from CI 116cde0's V-O session 152): after a Confirm assessed of a known thing in one
// reply's section, a split of that thing and then a merge of it, both made in a later reply's section, the split block
// says the confirmation is on its block in the reply where it was made, while that reply shows no confirmation and
// Go to the confirmation focuses the only confirmation, on the merge's block in the split block's own section
// (SDD-operator CV-O2, Where an act on a thing is made (iii); Q-M8-12 (ii); UI-CONTRACT go-to-confirmation).
// Written by the judge (Claude, an agent) at the direction of Aaron Damiano, registrar, as relayed by the orchestrator.
// The page is a black box: this script only loads dist/index.html, presses its controls and reads what it shows.
// Inputs (this folder): previous.jsonld, schema.json and reply-1.txt to reply-8.txt, taken from the session's recording
// (m8/judge-q/ci-116cde0/rec/session-152.json, events 60, 61, 71 to 74, 92, 96, 101 and 107; reply-8 is reply-4 again).
// usage: NODE_PATH=<dir with playwright> node repro.mjs [--dist dir] [--no-merge]
//   --no-merge: the control, step 8 (the merge) left out
//   --merge-first: step 8 (the merge) made before step 7 (the split)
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
const NO_MERGE = process.argv.includes('--no-merge');
const MERGE_FIRST = process.argv.includes('--merge-first');
const L4 = 'th:at:object-type-attribute~1contract-1~1label-4';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jsonld': 'application/ld+json' };
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${server.address().port}/`;
console.log(`page ${join(DIST, 'index.html')} sha256 ${createHash('sha256').update(readFileSync(join(DIST, 'index.html'))).digest('hex')}${NO_MERGE ? ' (control: --no-merge)' : ''}`);
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
// a browser that cannot open folders: the page shows Open previous SDD and Open schema (CV-O3)
await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const page = await context.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const file = async (label, name, mime) => { await page.setInputFiles(`input[aria-label="${label}"]`, { name, mimeType: mime, buffer: readFileSync(join(HERE, name)) }); await settle(); };
const paste = async (name) => { await page.getByLabel('Paste reply').fill(readFileSync(join(HERE, name), 'utf8')); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); return norm(await page.locator('[data-testid="status"]').first().textContent()); };
const itemButton = async (key, name) => { const it = page.locator(`[data-testid="item"][data-key="${key}"]`).filter({ visible: true }).first(); await it.getByRole('button', { name, exact: true }).click(); await settle(); };
const sec = (h) => page.locator(`[data-testid="reply"][data-report^="${h}"]`).first();
const knownBlock = (h) => sec(h).locator(`[data-testid="thing"][data-known][data-thing="${L4}"]`).first();
const blockButton = async (block, name) => { await block.locator(`xpath=.//button[normalize-space(.)="${name}"][not(ancestor::*[@data-testid="item"])]`).first().click(); await settle(); };
const reports = () => page.evaluate(() => [...document.querySelectorAll('[data-testid="reply"]')].map((s) => (s.dataset.report || '').slice(0, 8)));
const show = (what) => page.evaluate(({ what, L4 }) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const own = (b, sel) => [...b.querySelectorAll(sel)].filter((x) => x.closest('[data-testid="thing"]') === b);
  return { what, blocks: [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].filter((b) => b.dataset.thing === L4 || b.getAttribute('data-split-from') === L4).map((b) => ({ section: (b.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), 'data-thing': b.dataset.thing ?? null, 'data-known': b.hasAttribute('data-known'), 'data-split-from': b.getAttribute('data-split-from'), 'data-split-elsewhere': b.hasAttribute('data-split-elsewhere'),
    items: own(b, '[data-testid="item"]').map((i) => i.dataset.key),
    notes: own(b, '[data-testid="merge-note"], [data-testid="merged-from-note"], [data-testid="merged-into-note"], [data-testid="confirmation"], [data-testid="confirmed-elsewhere-note"], [data-testid="split-elsewhere-note"]').map((n) => `${n.dataset.testid}: ${norm(n.textContent)}`) })) }; }, { what, L4 });

// 1. Load; Open previous SDD; Open schema; Your name
await page.goto(BASE, { waitUntil: 'load' }); await context.setOffline(true);
await file('Open previous SDD', 'previous.jsonld', 'application/ld+json'); await file('Open schema', 'schema.json', 'application/json');
await page.getByLabel('Your name').fill('Name "quoted" \\ back'); await settle();
// 2. Reconsider seven carried items
for (const k of ['ot:object-type~1contract-1-1', 'at:object-type-attribute~1contract-1~1name-3', 'at:object-type-attribute~1contract-1~1label-4', 'at:object-type-attribute~1contract-1~1purchase-date-5', 'at:object-type-attribute~1contract-1~1ip-address-6', 'at:object-type-attribute~1contract-1~1email-7', 'at:object-type-attribute~1contract-1~1serial-number-2']) await itemButton(k, 'Reconsider');
// 3. Lines per batch 2; Build prompt
await page.getByLabel('Lines per batch', { exact: true }).fill('2'); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
// 4. Paste replies 1 to 4; Accept sixteen items
for (const r of ['reply-1.txt', 'reply-2.txt', 'reply-3.txt', 'reply-4.txt']) console.log(`${r}: ${await paste(r)}`);
for (const k of ['at:object-type-attribute~1contract-1~1name-3', 'at:object-type-attribute~1contract-1~1label-4', 'at:object-type-attribute~1contract-1~1purchase-date-5', 'at:object-type-attribute~1contract-1~1notes-2-22', 'at:object-type-attribute~1rack-2~1url-12', 'at:object-type-attribute~1rack-2~1a-b-c-9', 'at:object-type-attribute~1rack-2~1cost-center-2-11', 'at:object-type-attribute~1rack-2~1notes-2-15', 'at:object-type-attribute~1rack-2~1a-b-c-2-25', 'ot:object-type~1hardware-3-3', 'at:object-type-attribute~1hardware-3~1name-2-17', 'at:object-type-attribute~1hardware-3~1serial-number-3-20', 'at:object-type-attribute~1hardware-3~1notes-3-16', 'at:object-type-attribute~1hardware-3~1email-2-18', 'at:object-type-attribute~1hardware-3~1email-3-26', 'at:object-type-attribute~1hardware-3~1label-2-27']) await itemButton(k, 'Accept');
// 5. Paste reply 5 (section A); on its known block L4, Confirm assessed
const before5 = await reports(); console.log(`reply-5.txt: ${await paste('reply-5.txt')}`);
const A = (await reports()).find((h) => !before5.includes(h));
await blockButton(knownBlock(A), 'Confirm assessed');
// 6. Paste replies 6, 7 and 8 (reply 8 is reply 4 again); B is the section of reply 6
const newSec = {}; for (const r of ['reply-6.txt', 'reply-7.txt', 'reply-8.txt']) { const before = await reports(); console.log(`${r}: ${await paste(r)}`); newSec[r] = (await reports()).find((h) => !before.includes(h)) || null; }
console.log(`new sections: ${JSON.stringify(newSec)}`); const B = newSec['reply-6.txt'];
console.log(`section A (reply 5) ${A}; section B (reply 6) ${B}; sections ${JSON.stringify(await reports())}`);
// 7. In B, on the known block L4, Split…: check serial-number-2; Split
const doSplit = async () => {
await blockButton(knownBlock(B), 'Split…'); const dlg = page.locator('[data-testid="dialog-split"]');
const boxes = dlg.locator('input[type="checkbox"]'); for (let k = 0; k < await boxes.count(); k++) if (norm(await boxes.nth(k).evaluate((x) => x.closest('label')?.textContent || '')).startsWith('at:object-type-attribute~1contract-1~1serial-number-2')) await boxes.nth(k).check();
await dlg.getByRole('button', { name: 'Split', exact: true }).click(); await settle();
};
// 8. In B, on the known block L4, Merge with…: choose t2; Merge
const doMerge = async () => {
if (!NO_MERGE) { await blockButton(knownBlock(B), 'Merge with…'); const d = page.locator('[data-testid="dialog-merge"]'); const radios = d.locator('input[type="radio"]'); let picked = false;
  for (let k = 0; k < await radios.count(); k++) if (norm(await radios.nth(k).evaluate((x) => x.closest('label')?.textContent || '')) === 't2') { await radios.nth(k).check(); picked = true; break; }
  console.log(`merge partner t2 found: ${picked}`); await d.getByRole('button', { name: 'Merge', exact: true }).click(); await settle(); }
};
// --merge-first: step 8 before step 7 (the order the issue list names)
if (MERGE_FIRST) { await doMerge(); await doSplit(); } else { await doSplit(); await doMerge(); }
console.log(JSON.stringify(await show(NO_MERGE ? 'after step 7 (no merge)' : 'after step 8'), null, 1));
// 9. On B's block Split from L4, Go to the confirmation
const split = sec(B).locator(`[data-testid="thing"][data-split-from="${L4}"]`).first();
const note = norm(await split.locator('[data-testid="confirmed-elsewhere-note"]').first().textContent().catch(() => ''));
const named = (note.match(/in Reply ([0-9a-f]{8})\./) || [])[1] || null;
await split.locator('[data-testid="go-to-confirmation"]').first().click(); await page.waitForTimeout(300);
const fz = await page.evaluate(() => { const a = document.activeElement; const c = a && a.closest('[data-testid="confirmation"]'); const th = c && c.closest('[data-testid="thing"]'); return { inConfirmation: !!c, section: (th?.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8) || null, thing: th?.dataset.thing ?? null, mergeNoteOnBlock: !!th?.querySelector('[data-testid="merge-note"]') }; });
const confSecs = await page.evaluate(() => [...document.querySelectorAll('[data-testid="confirmation"]')].map((c) => (c.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8)));
const v = [
  `the split block (section ${B}) says ${JSON.stringify(note)}; it names Reply ${named}`,
  `confirmations on the page: ${confSecs.length}, in ${JSON.stringify(confSecs)}`,
  `Go to the confirmation focuses a confirmation: ${fz.inConfirmation}, in section ${fz.section}, on ${fz.thing}${fz.mergeNoteOnBlock ? ' (the block with the merge note)' : ''}`,
  `the named reply shows a confirmation: ${confSecs.includes(named)}; the focus is in the named reply: ${fz.section === named}`,
  `defect: ${!(fz.inConfirmation && fz.section === named && confSecs.includes(named))}`,
];
for (const x of v) console.log('VERDICT', x);
await browser.close(); server.close();
