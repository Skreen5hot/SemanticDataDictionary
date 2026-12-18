// Task S probe (the judge, Claude, an agent): the outerHTML of the item details of ot:Blade Server and ct:ot:Blade Server
// in W-PRO1-Δ33's state up to the Accept of ot:Server, on a given page. Usage:
//   NODE_PATH=<playwright> node probe-details.mjs <dist dir> <out.txt>
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = resolve(new URL('../../../../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const W = (p) => join(ROOT, 'fixtures/witnesses', p), F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const [dist, out] = process.argv.slice(2);
const b = await chromium.launch(); const c = await b.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
await c.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const p = await c.newPage(); await p.goto(pathToFileURL(join(resolve(dist), 'index.html')).href);
const settle = () => p.waitForTimeout(400);
await p.setInputFiles('input[aria-label="Open previous SDD"]', W('full/sdd.jsonld')); await settle();
await p.setInputFiles('input[aria-label="Open schema"]', F('synthetic-it-assets.json')); await settle();
await p.getByLabel('Your name').fill('Aaron Damiano');
await p.locator('[data-testid="item"][data-key="ot:Server"]').first().getByRole('button', { name: 'Reconsider', exact: true }).click(); await settle();
await p.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle();
await p.getByLabel('Paste reply').fill(readFileSync(W('full/proposal-server-ct.txt'), 'utf8')); await p.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle();
await p.locator('[data-testid="item"][data-key="ot:Server"]').first().getByRole('button', { name: 'Accept', exact: true }).click(); await settle();
const html = await p.evaluate(() => ['ot:Blade Server', 'ct:ot:Blade Server', 'at:Server/Hostname'].map((k) => { const d = document.querySelector(`[data-testid="item"][data-key="${k}"] [data-testid="item-details"]`); return `== ${k}\n${d ? d.outerHTML : 'no details'}`; }).join('\n\n'));
writeFileSync(out, html); await b.close();
