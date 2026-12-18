// J-M8-9 short repro (the independent judge, Claude, an agent, Task S; S-Q2 and S-Q3 verdicts after prop-008 546bab6):
// a save refused with E-ACC-THING-ACT on a thing key equal to a card's type key, against the preview shown before the
// press. Usage: node repro-short.mjs <dist dir>, from a folder under one whose node_modules holds playwright.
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
    itemOutcomes: [...document.querySelectorAll('[data-testid="item-outcome"]')].map((o) => ({ item: o.closest('[data-testid="item"]')?.dataset.key ?? null, text: norm(o.textContent) })),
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
// RV-O4 and S-Q2: the one row is on the authoritative block of the standing act naming the thing; here the merge's,
// t1's block (the survivor's; the only section). Before and after the press.
const onT1 = (s) => s.saveCheckRows.length === 1 && /^(block|merge note on block) t1$/.test(s.saveCheckRows[0].in) && /^E-ACC-THING-ACT · ot:Organization · /.test(s.saveCheckRows[0].text);
console.log(`VERDICT S-Q2: one row, E-ACC-THING-ACT on ot:Organization, on t1's block, before and after the press: ${onT1(pre) && onT1(post)}`);
// S-Q3 (CV-O3): no item shows an outcome; every card's answer 5 is form (iv) with Go to ot:Organization.
const S5 = 'Save is blocked elsewhere; nothing is saved until that is decided.';
for (const [n, s] of [['before', pre], ['after', post]]) {
  console.log(`VERDICT S-Q3 ${n} the press: no item outcome: ${s.itemOutcomes.length === 0}`);
  console.log(`VERDICT S-Q3 ${n} the press: every card's answer 5 reads "${S5}" with Go to ot:Organization: ${s.answer5.length > 0 && s.answer5.every((a) => a.text === S5 && a.link === 'Go to ot:Organization')}`);
}
const fixed = onT1(pre) && onT1(post) && [pre, post].every((s) => s.itemOutcomes.length === 0 && s.answer5.length > 0 && s.answer5.every((a) => a.text === S5 && a.link === 'Go to ot:Organization'));
console.log(`VERDICT J-M8-9 (short, S-Q3 part) present: ${!fixed}`);
await b.close();
