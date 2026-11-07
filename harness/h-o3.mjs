// H-O3 (SDD v1.2 project mode; prop-005 §1–§6 as revised by prop-006; M3-1, M3-2, M3-4, M3-5 D2, M3-7): Playwright
// driving the built page in Chromium on a project folder. Written from prop-006 and harness/UI-CONTRACT.md; it shares
// no code with the page.
//
// A native folder picker cannot be driven, so each context replaces showDirectoryPicker() with a folder in the
// origin-private file system: a real FileSystemDirectoryHandle, written by the page's real browser backend. The page
// loads, then the context goes offline; every request after load is logged and must be none.
//
//   node harness/h-o3.mjs [--out <results.json>] [--headed]

import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const W = (p) => join(ROOT, 'fixtures/witnesses', p);
const F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const rd = (p) => readFileSync(p, 'utf8');
const KEYS = ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'];
const BY = 'Aaron Damiano';
// prop-006 §3 and the registrar's rulings on Q1 and Q3 (2026-11-07), exactly.
const REMOVE_TEXT = 'This removes the review details of this SDD: its prompts, replies and check reports. The SDD itself is kept, and keeps their hashes.';
const NO_REVIEW_TEXT = 'The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.';
const NO_RERUN_TEXT = "All mappings carry over to a new SDD from the same schema. Reopening a mapping isn't available yet.";
// The single-file fallback's explanation is the EPS module's own words (vendor/edge-project-store/browser/access.mjs).
const NO_API = 'This browser cannot open folders: it does not have the File System Access API (Chrome and Edge on a computer have it). A tool such as SDD can still open and save single files instead of a project folder.';

const results = [];
const rec = (id, ok, detail = '') => { results.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${detail && !ok ? ': ' + detail : ''}`); };
const all = (...xs) => { for (const x of xs) if (x !== true) return x; return true; };
const eq = (a, b, what) => (JSON.stringify(a) === JSON.stringify(b) ? true : `${what}: got ${JSON.stringify(a)?.slice(0, 400)}, want ${JSON.stringify(b)?.slice(0, 400)}`);
const MIME = { '.html': 'text/html; charset=utf-8', '.jsonld': 'application/ld+json', '.json': 'application/json' };

function serve() {
  return new Promise((res) => {
    const s = createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f));
    }).listen(0, '127.0.0.1', () => res(s));
  });
}

let browser, BASE;

/** A browser context whose folder picker returns the OPFS folder `folder` (one per context: one "computer"). */
async function computer({ folderAccess = true } = {}) {
  const context = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  await context.addInitScript(({ on }) => {
    if (!on) { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); return; }
    Object.defineProperty(window, 'showDirectoryPicker', {
      configurable: true,
      value: async () => (await navigator.storage.getDirectory()).getDirectoryHandle('M3 project', { create: true }),
    });
  }, { on: folderAccess });
  return context;
}

async function page(context) {
  const p = await context.newPage();
  const requests = []; let loaded = false;
  p.on('request', (r) => { const u = r.url(); if (loaded && !/^(blob|data):/.test(u)) requests.push(u); });
  p.on('dialog', (d) => d.dismiss());
  await context.setOffline(false); // each page loads once, then the whole context is offline again
  await p.goto(BASE, { waitUntil: 'load' });
  loaded = true;
  await context.setOffline(true);
  const settle = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
  const button = (name) => p.getByRole('button', { name, exact: true });
  const nav = p.getByRole('navigation', { name: 'Project' });
  const tree = nav.getByRole('tree', { name: 'Project' });
  const title = () => p.evaluate(() => document.querySelector('[data-testid="pane-title"]')?.textContent ?? '');
  const waitTitle = (re) => p.waitForFunction((src) => new RegExp(src).test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), re.source);
  const s = {
    p, requests, settle, nav, tree,
    async openFolder() { await button('Open project folder').click(); await p.locator('[data-testid="tree"], [data-testid="not-a-project"]').first().waitFor(); await settle(); },
    async makeProject(name) { await p.getByLabel('Project name').fill(name); await button('Make this folder a project').click(); await tree.waitFor(); await settle(); },
    async addSchema(file) { const n = await tree.locator('[data-testid="schema"]').count(); await p.setInputFiles('input[aria-label="Add schema to project"]', file); await p.waitForFunction((k) => document.querySelectorAll('[data-testid="schema"]').length > k, n); await settle(); },
    /** The main pane's title: the `main` landmark is labelled by it. */
    title: async () => (await p.getByRole('main').getByTestId('pane-title').innerText()).trim(),
    async openSchema(i = 0) { await tree.locator('[data-testid="schema"]').nth(i).click(); await waitTitle(/^Schema · /); await settle(); },
    /** New SDD from the open schema: a draft opens. */
    async start() { await p.getByRole('main').getByRole('button', { name: 'New SDD', exact: true }).click(); await waitTitle(/^Draft · /); await settle(); },
    async build() { await button('Build prompt').click(); await settle(); },
    async copy() {
      await p.locator('[data-testid="batch"] button').first().click(); await settle();
      return p.evaluate(() => navigator.clipboard.readText());
    },
    async paste(text) { await p.getByLabel('Paste reply').fill(text); await button('Check reply').click(); await settle(); },
    async name(n) { await p.getByLabel('Your name').fill(n); await settle(); },
    async accept(k) { await p.locator(`#items [data-testid="item"][data-key="${k}"]`).getByRole('button', { name: 'Accept', exact: true }).click(); await settle(); },
    statusbar: () => p.getByTestId('statusbar').innerText(),
    async waitSaved() { await p.waitForFunction(() => /^Draft saved/.test(document.querySelector('[data-testid="work-status"]')?.textContent ?? '')); },
    async save() { await button('Save SDD to project').click(); },
    async waitCommitted() {
      await p.waitForFunction(() => /^Saved to the project: sdd\//.test(document.querySelector('[data-testid="message"]')?.textContent ?? '') && /^SDD · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''));
      await settle();
      return (await s.message()).replace('Saved to the project: ', '').trim();
    },
    message: () => p.locator('[data-testid="message"]').innerText(),
    async details() { const sec = tree.getByTestId('section-details'); if ((await sec.getAttribute('aria-expanded')) === 'false') await sec.click(); await settle(); },
    rawTitle: title,
    /** A file in the project folder, read through OPFS (path relative to the project). */
    readFile: (path) => p.evaluate(async (pth) => {
      let dir = await (await navigator.storage.getDirectory()).getDirectoryHandle('M3 project');
      const parts = pth.split('/');
      for (const x of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(x);
      return (await (await dir.getFileHandle(parts.at(-1))).getFile()).text();
    }, path),
    list: (path) => p.evaluate(async (pth) => {
      let dir = await (await navigator.storage.getDirectory()).getDirectoryHandle('M3 project');
      for (const x of pth.split('/').filter(Boolean)) dir = await dir.getDirectoryHandle(x);
      const out = []; for await (const [n] of dir.entries()) out.push(n); return out.sort();
    }, path),
    /** prop-006 added check 1: every file in the project with its sha256, size and modification time. */
    snapshot: () => p.evaluate(async () => {
      const out = {};
      const walk = async (dir, pre) => {
        for await (const [n, hd] of dir.entries()) {
          const q = pre ? `${pre}/${n}` : n;
          if (hd.kind === 'directory') { out[`${q}/`] = 'dir'; await walk(hd, q); continue; }
          const f = await hd.getFile();
          const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer()));
          out[q] = `${[...d].map((b) => b.toString(16).padStart(2, '0')).join('')} ${f.size} ${f.lastModified}`;
        }
      };
      await walk(await (await navigator.storage.getDirectory()).getDirectoryHandle('M3 project'), '');
      return Object.fromEntries(Object.entries(out).sort());
    }),
  };
  return s;
}

/** The first SDD's relay on the minimal fixture, through the page. */
async function relay(s) {
  await s.build();
  const prompt = await s.copy();
  await s.paste(rd(W('minimal/proposal-pasted.txt')));
  await s.name(BY);
  for (const k of KEYS) await s.accept(k);
  return prompt;
}
const sddMatchesWitness = (text) => {
  const got = JSON.parse(text), want = JSON.parse(rd(W('minimal/sdd.jsonld')));
  for (const m of [...got.mappings, ...want.mappings]) m.acceptance.at = '—'; // the act time is the person's click
  return eq(got, want, 'committed SDD vs minimal/sdd.jsonld (acceptance.at masked)');
};

async function scene(id, fn) {
  try { const r = await fn(); rec(id, r === true, r === true ? '' : String(r)); } catch (e) { rec(id, false, e.stack?.split('\n').slice(0, 3).join(' | ') ?? String(e)); }
}

const server = await serve();
BASE = `http://127.0.0.1:${server.address().port}/`;
browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
console.log(`H-O3 against ${BASE} (Chromium ${browser.version()})`);

await scene('W-PRJ-N (M3-1/M3-2): make a project, add a schema, build an SDD and save it to the project (3 files, offline); the saved SDD opens read-only', async () => {
  const c = await computer(); const s = await page(c);
  await s.openFolder();
  const notProject = await s.p.locator('[data-testid="not-a-project"]').count();
  await s.makeProject('M3 demo');
  const sections = await s.tree.locator('[data-testid^="section-"]').allInnerTexts();
  await s.addSchema(F('minimal-organization.json'));
  const schemaRow = s.tree.locator('[data-testid="schema"]').first();
  const schemaLabel = (await schemaRow.locator('.label').innerText()).trim();
  const schemaTip = await schemaRow.getAttribute('title');
  await s.openSchema();
  const schemaTitle = await s.title();
  await s.start();
  const prompt = await relay(s);
  await s.waitSaved();
  await s.save();
  const sddPath = await s.waitCommitted();
  const sdd = await s.readFile(sddPath);
  const record = JSON.parse(await s.readFile(`${sddPath}.record.jsonld`));
  const revisions = await s.list('sdd/revisions');
  await s.details();
  const stage = (await s.tree.locator('[data-testid="stage"][data-stage="sdd"]').innerText()).trim();
  const sddRow = s.tree.locator(`[data-testid="sdd"][data-key="${sddPath}"]`);
  const bar = await s.statusbar();
  const r = all(eq(notProject, 1, 'an empty folder is offered "Make this folder a project"'),
    eq(sections.map((x) => x.replace(/[▾▸+⟳⚠\s]/g, '').toLowerCase()), ['schemas', 'sdds', 'projectdetails'], 'sidebar sections'),
    eq([schemaLabel, schemaTip?.startsWith('source/schema-')], ['Minimal Organization', true], 'schema row: its own name, its path as the tooltip'),
    eq(schemaTitle, 'Schema · Minimal Organization', 'schema pane title'),
    eq(prompt, rd(W('minimal/prompt.txt')), 'the prompt is the governed prompt'),
    sddMatchesWitness(sdd),
    eq([record.kind, record.generation, record.producedBy.tool, record.producedBy.version, record.inputs.map((i) => [i.role, i.relation, i.path])], ['sdd', 'assisted', 'sdd', '1.2.0', [['structure', 'dependency', schemaTip]]], 'record'),
    eq(revisions.length, 1, 'one revision'), eq(stage, 'sdd ok · 1 head(s)', 'stage line after the save'),
    eq(await s.title(), 'SDD · Minimal Organization', 'the saved SDD opens'),
    eq(await s.p.getByTestId('read-only').count(), 1, 'read-only'),
    eq(await sddRow.getByTestId('badge').innerText(), 'current', 'the current badge'),
    eq(await s.p.locator('#draft-steps').isVisible(), false, 'no operator steps for a saved SDD'),
    eq(bar.includes('1 schema, 1 SDD, 0 drafts') && bar.includes('nothing unsaved'), true, `status bar: ${bar}`),
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

await scene('W-PRJ-Δ1 (M3-4, prop-006 added check 3): closed mid-draft; the draft row shows ○ 1; opening it shows every item with its decision', async () => {
  const c = await computer(); let s = await page(c);
  await s.openFolder(); await s.makeProject('M3 resume');
  await s.addSchema(F('minimal-organization.json'));
  await s.openSchema(); await s.start(); await s.build(); await s.copy();
  await s.paste(rd(W('minimal/proposal-pasted.txt'))); await s.name(BY);
  await s.accept(KEYS[0]); await s.accept(KEYS[1]);
  await s.waitSaved();
  await s.p.close();
  s = await page(c);
  await s.openFolder();
  const draft = s.tree.locator('[data-testid="draft"]');
  const drafts = await draft.count();
  const light = (await draft.locator('.light').innerText()).trim();
  const sr = (await draft.locator('.sr').first().innerText()).trim();
  const warnings = await draft.getByTestId('warning').count();
  await draft.click();
  await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
  // Added check 3: the items on the page are the replayed draft's items, one for one, each with its decision.
  const shown = await s.p.locator('#items [data-testid="item"]').evaluateAll((els) => els.map((e) => [e.dataset.key, e.querySelector('[data-testid="decision"]').textContent.trim(), e.querySelector('[data-testid="undecided"]') ? 'undecided' : '', e.querySelector('.mark')?.textContent ?? '']));
  const decided = (await s.p.getByTestId('decided').innerText()).trim();
  const name = await s.p.getByLabel('Your name').inputValue();
  await s.p.getByRole('button', { name: 'Next undecided', exact: true }).click(); await s.settle();
  const focused = await s.p.evaluate(() => document.activeElement?.closest('[data-testid="item"]')?.dataset.key ?? null);
  await s.accept(KEYS[2]); await s.waitSaved();
  await s.save();
  const sdd = await s.readFile(await s.waitCommitted());
  const r = all(eq(drafts, 1, 'drafts listed'), eq([light, sr, warnings], ['○ 1', '1 undecided', 0], 'the draft row: ○ 1, read as "1 undecided", no warning (Q2)'),
    eq(shown, [[KEYS[0], `Accepted by ${BY}`, '', '✓'], [KEYS[1], `Accepted by ${BY}`, '', '✓'], [KEYS[2], '', 'undecided', '○']], 'every item after reopening the draft'),
    eq(decided, '2 of 3 decided', 'the count'), eq(focused, KEYS[2], 'Next undecided'),
    eq(name, BY, 'the name typed in the draft'), sddMatchesWitness(sdd), eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

await scene('W-PRJ-Δ2 (M3-5 D2): a newer SDD saved from another page is never superseded without a confirmation naming it', async () => {
  const c = await computer(); const a = await page(c);
  await a.openFolder(); await a.makeProject('M3 heads');
  await a.addSchema(F('minimal-organization.json'));
  await a.openSchema(); await a.start(); await relay(a); await a.waitSaved();
  const b = await page(c); // another tab on the same folder
  await b.openFolder(); await b.openSchema(); await b.start(); await relay(b); await b.waitSaved();
  await b.save();
  const theirs = await b.waitCommitted();
  await a.save();
  const dialog = a.p.locator('[data-testid="dialog-heads"]');
  await dialog.waitFor();
  const text = await dialog.innerText();
  const before = await a.list('sdd/revisions');
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); await a.settle();
  const afterCancel = await a.list('sdd/revisions');
  await a.save(); await a.p.locator('[data-testid="dialog-heads"]').getByRole('button', { name: 'Save anyway', exact: true }).click();
  await a.waitCommitted();
  const after = await a.list('sdd/revisions');
  const r = all(eq(text.includes(theirs), true, `the dialog names ${theirs}: ${text}`), eq(afterCancel, before, 'cancel wrote nothing'),
    eq(after.length, before.length + 1, 'confirmed save wrote one revision'), eq([a.requests, b.requests], [[], []], 'requests after load'));
  await c.close(); return r;
});

await scene('W-PRJ-Δ3 (prop-006 §2, added check 1): an SDD opens with its full review and writes nothing; Remove review details says what it removes', async () => {
  const c = await computer(); let s = await page(c);
  await s.openFolder(); await s.makeProject('M3 review');
  await s.addSchema(F('minimal-organization.json'));
  await s.openSchema(); await s.start(); await relay(s); await s.waitSaved();
  await s.save();
  const sddPath = await s.waitCommitted();
  await s.p.close();
  s = await page(c); // a new page: nothing of the draft is in memory
  await s.openFolder();
  const before = await s.snapshot();
  await s.tree.locator(`[data-testid="sdd"][data-key="${sddPath}"]`).click();
  await s.p.locator('[data-testid="review"]').waitFor(); await s.settle();
  const after = await s.snapshot();
  const prompts = await s.p.locator('[data-testid="review-prompts"] details').count();
  const replies = await s.p.locator('[data-testid="review-replies"] details').count();
  const items = await s.p.locator('[data-testid="review-items"] [data-testid="item"]').evaluateAll((els) => els.map((e) => [e.dataset.key, e.querySelector('[data-testid="decision"]').textContent.trim(), e.querySelectorAll('button').length]));
  const kept = await s.list('sdd/work');
  await s.p.getByRole('main').getByRole('button', { name: 'More actions' }).click();
  const menu = await s.p.getByRole('menu').getByRole('menuitem').allInnerTexts();
  await s.p.getByRole('menuitem', { name: 'Remove review details' }).click();
  const dialog = s.p.locator('[data-testid="dialog-remove"]'); await dialog.waitFor();
  const text = (await dialog.locator('p').innerText()).trim();
  const exportFirst = (await dialog.getByRole('button').allInnerTexts())[0];
  await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
  await s.p.locator('[data-testid="sdd-only"]').waitFor(); await s.settle();
  const only = (await s.p.locator('[data-testid="sdd-only"]').innerText()).trim();
  const onlyItems = await s.p.locator('[data-testid="review-items"] [data-testid="item"]').count();
  const sddFiles = (await s.list('sdd')).filter((n) => n.startsWith('sdd-')).length;
  const r = all(eq(after, before, 'opening the SDD changed a file (sha256, size or time)'),
    eq([prompts, replies], [1, 1], 'the prompt and the reply as pasted'),
    eq(items, KEYS.map((k) => [k, `Accepted by ${BY}`, 0]), 'every item, with who decided it, and no acts'),
    eq(kept.length, 1, 'the work file is kept after the save'),
    eq(menu, ['Export review details', 'Remove review details'], 'the ⋯ menu'),
    eq([text, exportFirst], [REMOVE_TEXT, 'Export review details'], 'the removal text, with Export first'),
    eq(await s.list('sdd/work'), [], 'removed'), eq([only, onlyItems], [NO_REVIEW_TEXT, 3], 'the SDD-only view'),
    eq(sddFiles, 2, 'the SDD and its record are kept'),
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

await scene('prop-006 change 7 and Q1: the sidebar tree by keyboard (arrows, Enter opens, Shift+F10 shows the actions); New SDD from this is disabled on the newest schema, with the reason', async () => {
  const c = await computer(); const s = await page(c);
  await s.openFolder(); await s.makeProject('M3 keys');
  await s.addSchema(F('minimal-organization.json'));
  await s.openSchema(); await s.start(); await relay(s); await s.waitSaved();
  await s.save();
  const sddPath = await s.waitCommitted();
  await s.tree.locator('[data-testid="section-schemas"]').focus();
  const path = [];
  for (let i = 0; i < 6; i++) {
    const at = await s.p.evaluate(() => document.activeElement?.dataset.row ?? null);
    path.push(at);
    if (at === `sdd:${sddPath}`) break;
    await s.p.keyboard.press('ArrowDown');
  }
  await s.p.keyboard.press('Enter'); await s.p.locator('[data-testid="review"]').waitFor(); await s.settle();
  const opened = await s.title();
  await s.p.evaluate(() => document.querySelector('[data-testid="sdd"]').focus());
  await s.p.keyboard.press('Shift+F10');
  const menu = s.p.getByRole('menu'); await menu.waitFor();
  const items = await menu.getByRole('menuitem').evaluateAll((els) => els.map((e) => [e.textContent, e.disabled, e.title]));
  await s.p.keyboard.press('Escape'); await s.settle();
  const closed = await s.p.getByRole('menu').count();
  const paneButton = s.p.getByRole('main').getByTestId('new-from');
  const pane = [await paneButton.isDisabled(), await paneButton.getAttribute('title')];
  const r = all(eq(path.at(-1), `sdd:${sddPath}`, `arrow keys reach the SDD row: ${JSON.stringify(path)}`),
    eq(opened, 'SDD · Minimal Organization', 'Enter opens it'),
    eq(items, [['New SDD from this', true, NO_RERUN_TEXT], ['Download SDD', false, '']], 'its actions (Q1: disabled, with the reason)'),
    eq(closed, 0, 'Escape closes the menu'), eq(pane, [true, NO_RERUN_TEXT], 'the pane button (Q1)'),
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

await scene('W-PRJ-Δ4 (M3-7): with no folder access the page says so and the single-file fallback works', async () => {
  const c = await computer({ folderAccess: false }); const s = await page(c);
  const banner = (await s.p.locator('[data-testid="no-folder-access"]').innerText()).trim();
  const openVisible = await s.p.locator('input[aria-label="Open schema"]').isVisible();
  const saveLabel = (await s.p.locator('#save').innerText()).trim();
  const r = all(eq(banner, NO_API, 'banner'), eq(openVisible, true, 'Open schema shown'), eq(saveLabel, 'Save SDD', 'save button'),
    eq(await s.p.getByRole('button', { name: 'Open project folder' }).count(), 0, 'no folder button'),
    eq(await s.p.getByRole('navigation', { name: 'Project' }).count(), 0, 'no sidebar'), eq(await s.p.getByTestId('statusbar').isVisible(), false, 'no status bar'));
  await c.close(); return r;
});

await browser.close(); server.close();
const failed = results.filter((x) => !x.ok).length;
console.log(failed ? `\n${failed} of ${results.length} H-O3 checks failed` : `\nok: all ${results.length} H-O3 checks pass`);
const out = arg('--out'); if (out) writeFileSync(out, JSON.stringify({ chromium: browser.version(), results }, null, 2) + '\n');
process.exitCode = failed ? 1 : 0;
