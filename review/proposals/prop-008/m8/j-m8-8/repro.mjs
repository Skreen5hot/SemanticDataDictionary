// J-M8-8 repro (the independent judge, Claude, an agent, Task S): the rows of the save check on the page while a known
// thing is shown in two reply sections. Usage: NODE_PATH=<a folder holding playwright> node repro.mjs <dist dir>
// Steps: W-PRO8-Δ20 (a)'s opening (spec/sdd-operator.md: previous SDD minimal/sdd-thing-ice.jsonld, minimal-organization-v2.json,
// Reconsider ot:Organization, Build prompt, reply A); then Accept Cost Center on A with no Confirm assessed (so that the
// preview refuses with E-ACC-UNCONFIRMED on the known thing, and A's section stays with its accepted item); then reply B,
// which shows the same known thing. Prints, after each step, every problem-row[data-save-check] with the section and
// block that hold it, then VERDICT lines (S-Q2 verdicts added after prop-008 546bab6).
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = resolve(new URL('../../../../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const W = (p) => join(ROOT, 'fixtures/witnesses', p), F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const b = await chromium.launch(); const c = await b.newContext();
await c.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const p = await c.newPage(); await p.goto(pathToFileURL(join(resolve(process.argv[2]), 'index.html')).href);
const settle = () => p.waitForTimeout(400);
const log = [];
const say = async (step) => { const r = await p.evaluate((step) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const secOf = (e) => (e.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8) || (e.closest('[data-testid="carried"]') ? 'carried' : 'none');
  return { step, status: norm(document.querySelector('[data-testid="status"]')?.textContent).slice(0, 60),
    sections: [...document.querySelectorAll('[data-testid="reply"]')].map((e) => (e.dataset.report || '').slice(0, 8)),
    knownBlocks: [...document.querySelectorAll('[data-testid="thing"][data-known]')].map((t) => `${t.dataset.thing} in ${secOf(t)}`),
    saveCheckRows: [...document.querySelectorAll('[data-testid="problem-row"][data-save-check]')].map((r) => { const t = r.closest('[data-testid="thing"]'), it = r.closest('[data-testid="item"]');
      return { in: `section ${secOf(r)}, ${it ? `item ${it.dataset.key}` : t ? `block ${t.dataset.thing}${t.hasAttribute('data-known') ? ' (known)' : ''}` : 'elsewhere'}`, text: norm(r.textContent) }; }),
    answer5: [...new Set([...document.querySelectorAll('[data-testid="answer"][data-answer="outcome"] [data-testid="outcome-text"]')].map((e) => norm(e.textContent)))] };
}, step); log.push(r); console.log(JSON.stringify(r, null, 1)); };
const thing = (id, sec) => p.locator(`[data-testid="reply"]${sec ? `[data-report^="${sec}"]` : ''} [data-testid="thing"][data-thing="${id}"]`).first();
const paste = async (f) => { await p.getByLabel('Paste reply').fill(readFileSync(W(f), 'utf8')); await p.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); };
await p.setInputFiles('input[aria-label="Open previous SDD"]', W('minimal/sdd-thing-ice.jsonld')); await settle();
await p.setInputFiles('input[aria-label="Open schema"]', F('minimal-organization-v2.json')); await settle();
await p.getByLabel('Your name').fill('Aaron Damiano');
await p.locator('[data-testid="item"][data-key="ot:Organization"]').first().getByRole('button', { name: 'Reconsider', exact: true }).click(); await settle();
await p.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
await paste('minimal/proposal-org-new-cc-ice-a.txt'); await say('1. reply A checked');
const acceptOn = async (k, sec) => { await p.locator(`[data-testid="reply"][data-report^="${sec}"] [data-testid="item"][data-key="${k}"]`).first().getByRole('button', { name: 'Accept', exact: true }).click(); await settle(); };
const hA = log[0].sections[0];
await acceptOn('at:Organization/Cost Center', hA); await say('2. on A: Accept Cost Center (no Confirm assessed on the known block)');
await p.waitForTimeout(1100); await paste('minimal/proposal-org-new-cc-ice-b.txt'); await say('3. reply B checked');
const hB = log[2].sections.find((h) => h !== hA);
await acceptOn('ot:Organization', hB); await say('4. on B: Accept ot:Organization');
const n = log.map((r) => r.saveCheckRows.length);
console.log(`VERDICT rows of the save check after each step: ${JSON.stringify(n)}`);
console.log(`VERDICT more than one row of the save check at some step (UI-CONTRACT "One row of the save check"; V-O1): ${n.some((x) => x > 1)}`);
// RV-O4 as answered in S-Q2 (prop-008 546bab6): no act names th:at:Organization/Cost Center (no merge, split or
// confirmation was made), so the one row is on its block in the last section, in page order, that shows one: B's.
const K = 'th:at:Organization/Cost Center';
const sq2 = (r) => { const secs = r.knownBlocks.filter((s) => s.startsWith(`${K} in `)).map((s) => s.slice(K.length + 4)); const last = r.sections.filter((h) => secs.includes(h)).pop();
  return { want: `section ${last}, block ${K} (known)`, ok: last === hB && r.saveCheckRows.length === 1 && r.saveCheckRows[0].in === `section ${last}, block ${K} (known)` && r.saveCheckRows[0].text.startsWith(`E-ACC-UNCONFIRMED · ${K} · `) }; };
for (const i of [2, 3]) console.log(`VERDICT S-Q2 after step ${i + 1}: exactly one row, on ${sq2(log[i]).want}, none on A's block: ${sq2(log[i]).ok}`);
console.log(`VERDICT J-M8-8 present: ${!(sq2(log[2]).ok && sq2(log[3]).ok && log[1].saveCheckRows.length === 1)}`);
await b.close();
