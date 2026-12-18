// J-M8-9 control (the independent judge, Claude, an agent, Task S): a save refused with E-ACC-THING-ACT on a thing key,
// against the preview shown before the press. Usage: NODE_PATH=<a folder holding playwright> node control.mjs <dist dir>
// Steps: W-PRO8-N's paste (spec/sdd-operator.md: minimal-organization.json, Build prompt, minimal/proposal-things.txt);
// type a name; Accept the three items; Merge with… on t2, choose t1, Merge (W-PRO1-Δ21 (a)'s merge); Reject ot:Organization, the type whose
// referent t1 is. Prints the rows of the save check, each card's answer 5 and the notice, before and after Save SDD.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = resolve(new URL('../../../../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const W = (p) => join(ROOT, 'fixtures/witnesses', p), F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const b = await chromium.launch(); const c = await b.newContext({ acceptDownloads: true });
await c.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const p = await c.newPage(); await p.goto(pathToFileURL(join(resolve(process.argv[2]), 'index.html')).href);
const settle = () => p.waitForTimeout(400);
let downloads = 0; p.on('download', () => { downloads++; });
const log = [];
const say = async (step) => { const r = await p.evaluate((step) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  return { step,
    saveCheckRows: [...document.querySelectorAll('[data-testid="problem-row"][data-save-check]')].map((r) => { const t = r.closest('[data-testid="thing"]'), it = r.closest('[data-testid="item"]'), m = r.closest('[data-testid="merge-note"]');
      return { in: it ? `item ${it.dataset.key}` : m ? `merge note on block ${t?.dataset.thing}` : t ? `block ${t.dataset.thing}` : 'elsewhere', text: norm(r.textContent) }; }),
    blocks: [...document.querySelectorAll('[data-testid="thing"]')].map((t) => t.dataset.thing),
    answer5: [...document.querySelectorAll('[data-testid="type-card"]')].map((cd) => { const a = cd.querySelector('[data-testid="answer"][data-answer="outcome"]'); return { card: cd.dataset.key, text: norm(a?.querySelector('[data-testid="outcome-text"]')?.textContent), message: norm(a?.querySelector('[data-testid="outcome-message"]')?.textContent) || null, link: norm(a?.querySelector('[data-testid="outcome-link"]')?.textContent) || null }; }),
    notice: norm(document.querySelector('[data-testid="save-refusal"]')?.textContent) || null };
}, step); r.downloads = downloads; log.push(r); console.log(JSON.stringify(r, null, 1)); };
await p.setInputFiles('input[aria-label="Open schema"]', F('minimal-organization.json')); await settle();
await p.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
await p.getByLabel('Paste reply').fill(readFileSync(W('minimal/proposal-things.txt'), 'utf8')); await p.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle();
await p.getByLabel('Your name').fill('Aaron Damiano');
for (const k of ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center']) { await p.locator('[data-testid="item"][data-key="' + k + '"]').first().getByRole('button', { name: 'Accept', exact: true }).click(); await settle(); }
await p.locator('[data-testid="thing"][data-thing="t2"]').first().getByRole('button', { name: 'Merge with…', exact: true }).click(); await settle();
{ const d = p.getByRole('dialog').first(); await d.getByRole('radio', { name: 't1', exact: true }).check(); await d.getByRole('button', { name: 'Merge', exact: true }).click(); await settle(); }
await say('1. Accept ×3, then Merge t2 with t1');
await p.locator('[data-testid="item"][data-key="ot:Organization"]').first().getByRole('button', { name: 'Reject', exact: true }).click(); await settle();
await say('2. Reject ot:Organization: the preview, before any press of Save SDD');
await p.getByRole('button', { name: 'Save SDD', exact: true }).click(); await p.waitForTimeout(1500);
await say('3. after Save SDD');
const pre = log[1], post = log[2];
console.log(`VERDICT the save was refused: ${post.downloads === 0 && !!post.notice}`);
console.log(`VERDICT the preview showed no row of the save check, though the save's notice says the row is on the thing: ${pre.saveCheckRows.length === 0 && /its row is on the thing/.test(post.notice || '')}`);
console.log(`VERDICT after the press, rows of the save check: ${post.saveCheckRows.length}`);
await b.close();
