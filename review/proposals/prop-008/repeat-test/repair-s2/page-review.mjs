// Orchestrator's check (not the judge's harness): does a repaired sample-2 reply reach a validated, reviewable, savable
// result on the built page? Drives only UI-CONTRACT locators.
// Usage: node s2-review.mjs <repoDir> <rejectedReply> <repairedReply> <outDir> [<repairedReply2> ...]
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [repo, rejected] = process.argv.slice(2);
const args = process.argv.slice(2);
const OUT = args[args.length - 1];
const REPAIRED = args.slice(2, -1); // one or more repaired replies, in round order
fs.mkdirSync(OUT, { recursive: true });
const page_html = fs.readFileSync(path.join(repo, 'dist/index.html'));
const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(page_html); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/`;
const log = [];
const say = (s) => { log.push(s); console.log(s); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ acceptDownloads: true });
const page = await ctx.newPage();
await page.addInitScript(() => { delete window.showDirectoryPicker; }); // the single-file page (CV-O3): a browser without folder access
try {
  await page.goto(url);
  say(`page sha256 ${crypto.createHash('sha256').update(page_html).digest('hex').slice(0, 8)}`);
  await page.getByLabel('Open schema').setInputFiles(path.join(repo, 'fixtures/jira-assets/synthetic-it-assets.json'));
  await page.getByRole('button', { name: 'Build prompt', exact: true }).click();
  await page.getByTestId('batch').first().waitFor();
  const batches = await page.getByTestId('batch').allInnerTexts();
  say(`batches: ${batches.length}; first: ${batches[0].replace(/\s+/g, ' ').slice(0, 80)}`);
  const check = async (file) => {
    await page.getByLabel('Paste reply').fill(fs.readFileSync(file, 'utf8'));
    await page.getByRole('button', { name: 'Check reply', exact: true }).click();
    await page.waitForFunction(() => { const s = document.querySelector('[data-testid="status"]'); return s && s.textContent.trim().length > 0; });
    await page.waitForTimeout(50);
    const status = (await page.getByTestId('status').last().innerText()).trim();
    const rows = await page.getByTestId('problem-row').allInnerTexts();
    say(`check ${path.basename(path.dirname(file))}/${path.basename(file)}: status "${status}"; problem rows ${rows.length}${rows.length ? ': ' + rows.map((r) => r.replace(/\s+/g, ' ').slice(0, 200)).join(' | ') : ''}`);
    return { status, rows };
  };
  let r = await check(rejected);
  for (const rep of REPAIRED) {
    await page.getByRole('button', { name: 'Build repair prompt', exact: true }).click();
    await page.getByRole('button', { name: 'Copy repair prompt' }).last().waitFor();
    const b = await page.getByTestId('batch').allInnerTexts();
    say(`repair prompt: ${b[b.length - 1].replace(/\s+/g, ' ').slice(0, 80)}`);
    r = await check(rep);
  }
  const owner = page.locator('[data-testid="item"][data-key="at:Hardware/Owner"] select[aria-label="Relation"]');
  if (await owner.count()) {
    const groups = await owner.evaluate((s) => [...s.querySelectorAll('optgroup')].map((g) => g.label + ': ' + [...g.querySelectorAll('option')].slice(0, 12).map((o) => o.textContent.trim()).join('; ')));
    say(`Owner's Relation chooser: selected "${await owner.evaluate((s) => s.selectedOptions[0]?.textContent.trim())}"`);
    for (const g of groups) say(`  ${g.slice(0, 700)}`);
  } else say('Owner has no Relation chooser');
  const items = await page.getByTestId('item').count();
  say(`items shown: ${items}`);
  if (/rejected/i.test(r.status)) throw new Error('last reply rejected; nothing to review');
  await page.getByLabel('Your name').fill('Repair Reviewer');
  const bulk = page.getByRole('button', { name: /^Accept all \d+ validated$/ });
  say(`bulk: ${await bulk.innerText()}`);
  await bulk.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click();
  const confirms = page.getByRole('button', { name: 'Confirm assessed', exact: true });
  const nConf = await confirms.count();
  for (let i = 0; i < nConf; i++) await confirms.first().click();
  say(`Confirm assessed pressed: ${nConf}`);
  const decided = await page.getByTestId('decision').allInnerTexts();
  say(`decisions shown: ${decided.filter((t) => t.trim()).length} of ${decided.length}`);
  const dl = page.waitForEvent('download', { timeout: 30000 });
  await page.getByRole('button', { name: 'Save SDD', exact: true }).click();
  const d = await dl;
  const file = path.join(OUT, d.suggestedFilename());
  await d.saveAs(file);
  const sdd = JSON.parse(fs.readFileSync(file, 'utf8'));
  const decisions = (sdd.mappings || []).reduce((a, m) => ((a[m.decision?.status || m.status || 'mapped'] = (a[m.decision?.status || m.status || 'mapped'] || 0) + 1), a), {});
  say(`saved ${d.suggestedFilename()}: sddVersion ${sdd.sddVersion}; mappings ${(sdd.mappings || []).length}; open ${(sdd.open || []).length}; things ${(sdd.things || []).length}; sha256 ${crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8)}`);
} catch (e) {
  say(`FAILED: ${e.message.split('\n')[0]}`);
  const refusal = await page.getByTestId('save-refusal').allInnerTexts().catch(() => []);
  if (refusal.length) say(`save refusal: ${refusal.join(' | ').replace(/\s+/g, ' ')}`);
  process.exitCode = 1;
} finally {
  fs.writeFileSync(path.join(OUT, 'review.log'), log.join('\n') + '\n');
  await browser.close();
  srv.close();
}
