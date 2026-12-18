// J-M8-7 repro (the independent judge, Claude, an agent, Task S): the item details' line for the previous SDD's mapping,
// and a null value, on a given page. Usage: NODE_PATH=<playwright> node repro.mjs <dist dir>
// Prints the text of each `p.detail` line of two items' details (closed; read with textContent), then VERDICT lines.
import { chromium } from 'playwright';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = resolve(new URL('../../../../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const W = (p) => join(ROOT, 'fixtures/witnesses', p), F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const b = await chromium.launch(); const c = await b.newContext();
await c.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const p = await c.newPage(); await p.goto(pathToFileURL(join(resolve(process.argv[2]), 'index.html')).href);
// the minimal fixture: previous SDD minimal/sdd-things.jsonld (every mapping accepted by Aaron Damiano; Name's and Cost
// Center's `relation` null), then minimal-organization-v2.json under Schema
await p.setInputFiles('input[aria-label="Open previous SDD"]', W('minimal/sdd-things.jsonld')); await p.waitForTimeout(400);
await p.setInputFiles('input[aria-label="Open schema"]', F('minimal-organization-v2.json')); await p.waitForTimeout(400);
const lines = await p.evaluate(() => ['ot:Organization', 'at:Organization/Name'].map((k) => [k, [...document.querySelectorAll(`[data-testid="item"][data-key="${k}"] [data-testid="item-details"] .detail, [data-testid="item"][data-key="${k}"] [data-testid="item-details"] p`)].map((e) => e.textContent.replace(/\s+/g, ' ').trim())]));
for (const [k, ls] of lines) { console.log(`== ${k}`); for (const l of [...new Set(ls)]) console.log(`  ${l}`); }
const all = lines.flatMap(([, ls]) => ls);
const prev = all.find((l) => /^Previous SDD:/.test(l)) || '';
console.log(`VERDICT previous-SDD line omits provenance members (round, batch, promptSha256, proposalSha256) or acceptance.decision: ${!/round|batch|prompt|proposal/i.test(prev) || !/accepted/.test(prev)}`);
console.log(`VERDICT a value shown as the unquoted word null: ${all.some((l) => /(LLM recommends|Previous SDD|Selected for saving) null\b/.test(l))}`);
await b.close();
