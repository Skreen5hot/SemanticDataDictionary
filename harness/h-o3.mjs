// H-O3 (SDD v1.2 project mode; prop-005 §1–§6 as revised by prop-006; M3-1, M3-2, M3-4, M3-5 D2, M3-7): Playwright
// driving the built page in Chromium on a project folder. Written from prop-006 and harness/UI-CONTRACT.md; it shares
// no code with the page.
//
// A native folder picker cannot be driven, so each context replaces showDirectoryPicker() with a folder in the
// origin-private file system: a real FileSystemDirectoryHandle, written by the page's real browser backend. The page
// loads, then the context goes offline; every request after load is logged and must be none.
//
//   node harness/h-o3.mjs [--out <results.json>] [--headed] [--dist <dir>] [--only <regex>] [--rc2-dist <dir>] [--old-dist <dir>]
//
// SDD-operator v0.10 (prop-009): W-PRJ-Δ7 to Δ9 at the end; revised again on the registrar's rc.3 UX review, W-PRJ-Δ13
// (one route to reopen an SDD) and W-PRJ-Δ14 (New SDD from this with no version of its schema) after them, and W-PRJ-Δ5 and W-PRJ-Δ6 restated (New SDD from this enabled on the SDD's
// own version). W-PRJ-Δ7 and Δ8 compare with rc.2's own page on the frozen
// projects: --rc2-dist names a built rc.2 page; by default it is built once from git tag v2.0.0-rc.2 into the temp
// directory. A scene whose frozen project or SDD v0.8.1 fixture is not in the tree yet is reported SKIP (pending).

import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { exportJudged } from './relay-material.mjs';
import { correctProposal as g4Proposal } from './props/g4.mjs';
import { Assignment, toPaste } from './props/proposal.mjs';
import { createHash } from 'node:crypto';
import * as NSCSPEC from '../tools/lib/nsc-spec.mjs';
import { createServer } from 'node:http';
import { join, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const DIST = arg('--dist') ? resolve(arg('--dist')) : join(ROOT, 'dist');
const ONLY = arg('--only') ? new RegExp(arg('--only')) : null;
const NSC = (p) => join(ROOT, 'fixtures/nsc', p);
const W = (p) => join(ROOT, 'fixtures/witnesses', p);
const F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const rd = (p) => readFileSync(p, 'utf8');
const KEYS = ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'];
const BY = 'Aaron Damiano';
// prop-006 §3 and the registrar's rulings on Q1 and Q3 (2026-11-07), exactly.
const REMOVE_TEXT = 'This removes the review details of this SDD: its prompts, replies and check reports. The SDD itself is kept, and keeps their hashes.';
const NO_REVIEW_TEXT = 'The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.';
// SDD-operator v0.10, revised again on the registrar's rc.3 UX review (CV-O4): New SDD from this is offered from the SDD's
// own schema version too; the earlier tooltip (until rc.3 it was disabled there) must appear nowhere.
const OLD_NO_RERUN_TEXT = "All mappings carry over to a new SDD from the same schema. Reopening a mapping isn't available yet.";
const REOPENED = 'Every mapping is carried. To change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.';
/** Whether the earlier tooltip text is anywhere on the page (as a title or as text). */
const oldTooltipShown = (s) => s.p.evaluate((t) => document.body.innerText.includes(t) || [...document.querySelectorAll('[title]')].some((e) => e.getAttribute('title') === t), OLD_NO_RERUN_TEXT);
// The single-file fallback's explanation is the EPS module's own words (vendor/edge-project-store/browser/access.mjs).
const NO_API = 'This browser cannot open folders: it does not have the File System Access API (Chrome and Edge on a computer have it). A tool such as SDD can still open and save single files instead of a project folder.';

const results = [];
const rec = (id, ok, detail = '') => { results.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${detail && !ok ? ': ' + detail : ''}`); };
const skipRec = (id, why) => { if (ONLY && !ONLY.test(id)) return; results.push({ id, ok: null, detail: why }); console.log(`SKIP  ${id}: ${why}`); };
const all = (...xs) => { for (const x of xs) if (x !== true) return x; return true; };
/** Every failure, not only the first (for scenes where each clause is reported). */
const allF = (...xs) => { const f = xs.filter((x) => x !== true); return f.length ? f.join(" | ") : true; };
const eq = (a, b, what) => (JSON.stringify(a) === JSON.stringify(b) ? true : `${what}: got ${JSON.stringify(a)?.slice(0, 400)}, want ${JSON.stringify(b)?.slice(0, 400)}`);
const MIME = { '.html': 'text/html; charset=utf-8', '.jsonld': 'application/ld+json', '.json': 'application/json' };

function serve(dir = DIST) {
  return new Promise((res) => {
    const s = createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = join(dir, p); if (!f.startsWith(dir) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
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

async function page(context, base = BASE) {
  const p = await context.newPage();
  const requests = []; let loaded = false;
  p.on('request', (r) => { const u = r.url(); if (loaded && !/^(blob|data):/.test(u)) requests.push(u); });
  p.on('dialog', (d) => d.dismiss());
  await context.setOffline(false); // each page loads once, then the whole context is offline again
  await p.goto(base, { waitUntil: 'load' });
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
    async accept(k) { await p.getByRole('main').locator(`[data-testid="item"][data-key="${k}"]`).first().getByRole('button', { name: 'Accept', exact: true }).click(); await settle(); },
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
// v1.0 (SDD v4): the masks are acceptance.at of mappings and of things, and a thing's confirmation.at (each the time of
// a person's click); each masked value must be ISO-8601 UTC to the second.
const AT_RE = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
function maskAts(o) {
  const bad = [];
  for (const m of o.mappings || []) if (m.acceptance) { if (!AT_RE.test(m.acceptance.at)) bad.push(m.key); m.acceptance.at = '—'; }
  for (const t of o.things || []) for (const f of ['acceptance', 'confirmation']) if (t[f]) { if (!AT_RE.test(t[f].at)) bad.push(`${t.key} ${f}`); t[f].at = '—'; }
  return bad;
}
const sddMatchesWitness = (text) => sddBytesMatch(text, 'minimal/sdd.jsonld');
/** v0.9: a committed SDD equals a witness byte for byte except acceptance.at (canonical bytes, R-S1). */
const sddBytesMatch = (text, witness) => {
  const canon = (v) => JSON.stringify(v, null, 2) + '\n';
  const got = JSON.parse(text), want = JSON.parse(rd(W(witness)));
  if (canon(got) !== text) return 'committed SDD is not canonical JSON (R-S1)';
  const bad = maskAts(got); maskAts(want); if (bad.length) return `committed SDD: malformed at on ${bad.join(', ')}`;
  return canon(got) === canon(want) ? true : eq(got, want, `committed SDD vs ${witness} (acceptance.at and confirmation.at masked)`);
};

async function scene(id, fn) {
  if (ONLY && !ONLY.test(id)) return;
  try { const r = await fn(); rec(id, r === true, r === true ? '' : String(r)); } catch (e) { rec(id, false, e.stack?.split('\n').slice(0, 3).join(' | ') ?? String(e)); }
}

const server = await serve();
BASE = `http://127.0.0.1:${server.address().port}/`;
browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
console.log(`H-O3 against ${BASE} (Chromium ${browser.version()})`);

await scene('W-PRJ-N (M3-1/M3-2; tool sdd 3.1.0 from v1.1; 3.0.0 at v1.0): make a project, add a schema, build an SDD and save it to the project (3 files, offline); the saved SDD opens read-only', async () => {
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
    eq([record.kind, record.generation, record.producedBy.tool, record.producedBy.version, record.inputs.map((i) => [i.role, i.relation, i.path])], ['sdd', 'assisted', 'sdd', '3.1.0', [['structure', 'dependency', schemaTip]]], 'record (tool sdd 3.1.0 from v1.1; 3.0.0 at v1.0)'),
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

// W-PRJ-Δ5, restated at the rc.3 UX review: New SDD from this, in the menu and in the pane, is enabled (it was disabled).
await scene('W-PRJ-Δ5 (prop-006 change 7 and Q1; restated at the rc.3 UX review): the sidebar tree by keyboard (arrows, Enter opens, Shift+F10 shows the actions); New SDD from this and Download SDD both enabled; the pane\'s New SDD from this enabled with no tooltip', async () => {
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
  const pane = [await paneButton.isEnabled(), await paneButton.getAttribute('title')];
  const r = all(eq(path.at(-1), `sdd:${sddPath}`, `arrow keys reach the SDD row: ${JSON.stringify(path)}`),
    eq(opened, 'SDD · Minimal Organization', 'Enter opens it'),
    eq(items.map(([t, d]) => [t, d]), [['New SDD from this', false], ['Download SDD', false]], 'its actions: New SDD from this and Download SDD, both enabled (restated at the rc.3 UX review)'),
    eq(closed, 0, 'Escape closes the menu'), eq(pane, [true, null], 'the pane\'s New SDD from this: enabled, with no title (no tooltip)'),
    eq(items.some(([, , t]) => t === OLD_NO_RERUN_TEXT), false, 'a menu item has the earlier tooltip'), eq(await oldTooltipShown(s), false, 'the earlier tooltip text is on the page'),
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

await scene('W-PRJ-Δ6 (v0.9, N-4; restated at the rc.3 UX review): a contract in a project: kind nsc in source/, listed and versioned by contractId; New SDD from this enabled on the same version and once a newer version is added, and the rerun draft carries every mapping', async () => {
  const CID = 'nsc:gen:4a022d9dbb2b84f1';
  const c = await computer(); const s = await page(c);
  await s.openFolder(); await s.makeProject('N4 contract');
  await s.addSchema(NSC('teams.contract.json'));
  const rows = s.tree.locator('[data-testid="schema"]');
  const first = rows.first();
  const label1 = (await first.locator('.label').innerText()).trim();
  const src = await first.getAttribute('data-key');
  const tip = await first.getAttribute('title');
  const srcRecord = JSON.parse(await s.readFile(src + '.record.jsonld'));
  const srcBytes = await s.readFile(src);
  await s.openSchema();
  const schemaTitle = await s.title();
  await s.start();
  await s.build();
  const prompt = await s.copy();
  await s.paste(rd(W('nsc/proposal-pasted.txt')));
  const status = (await s.p.locator('[data-testid="status"]').innerText()).trim();
  await s.name(BY);
  await s.p.getByRole('button', { name: 'Accept all 5 validated', exact: true }).click();
  await s.p.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await s.settle();
  await s.waitSaved();
  await s.save();
  const sddPath = await s.waitCommitted();
  const sddText = await s.readFile(sddPath);
  const record = JSON.parse(await s.readFile(sddPath + '.record.jsonld'));
  const paneButton = s.p.getByRole('main').getByTestId('new-from');
  const before = [await paneButton.isEnabled(), await paneButton.getAttribute('title')];
  // A newer extract of the same source (the same contractId). Reading of "the same row, now version 2": a schema row
  // reading the contractId shows version 2 and no schema row reads anything else; whether the first version keeps a
  // row of its own is not asserted. Wait for the file in source/, then for a row reading v2.
  const nSrc = (await s.list('source')).length;
  await s.p.setInputFiles('input[aria-label="Add schema to project"]', NSC('teams-v2.contract.json'));
  await s.p.waitForFunction(async (n) => { let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('M3 project'); d = await d.getDirectoryHandle('source'); let k = 0; for await (const _ of d.keys()) k++; return k > n; }, nSrc);
  await s.p.waitForFunction(() => [...document.querySelectorAll('[data-testid="schema"] .light')].some((e) => /\bv2\b/.test(e.textContent)), null, { timeout: 15000 }).catch(() => {});
  await s.settle();
  const after = await rows.evaluateAll((els) => els.map((e) => [e.querySelector('.label')?.textContent.trim(), e.querySelector('.light')?.textContent.trim() ?? '', e.dataset.key]));
  const v2Row = after.find(([l, light]) => l === CID && /\bv2\b/.test(light));
  const v2Record = v2Row ? JSON.parse(await s.readFile(v2Row[2] + '.record.jsonld')) : null;
  await s.tree.locator(`[data-testid="sdd"][data-key="${sddPath}"]`).click();
  await s.p.waitForFunction(() => /^SDD · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
  const enabled = await paneButton.isEnabled();
  await paneButton.click();
  await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
  const heads = await s.p.getByRole('main').evaluate((m) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); return ['Unchanged (5)', 'Changed (0)', 'Added (0)', 'Removed (0)'].map((w) => [...m.querySelectorAll('*')].some((e) => e.getClientRects().length && norm(e.innerText) === w)); });
  // "none reads `undecided`": no item has the undecided marker (`data-testid="undecided"`, `data-undecided`) or the word.
  const items = await s.p.locator('#items [data-testid="item"]').evaluateAll((els) => els.map((e) => [e.dataset.key, e.querySelector('[data-testid="decision"]')?.textContent.trim(), Boolean(e.querySelector('[data-testid="undecided"]') || e.hasAttribute('data-undecided') || /\bundecided\b/.test(e.innerText))]));
  // Spec correction (builder, N-4): the rerun draft is not saved (C-S6 needs a validated reply; no slot is open).
  const r = all(eq(label1, CID, 'the schema row reads the contractId'),
    eq([src?.startsWith('source/'), tip?.startsWith(src)], [true, true], 'the contract is in source/, its path the row tooltip'),
    eq([srcRecord.kind, srcRecord.generation], ['nsc', 'received'], 'the source record: kind nsc, added by intake (EPS D18)'),
    eq(srcBytes, rd(NSC('teams.contract.json')), 'the file in source/ holds the contract as added (extra)'),
    eq(schemaTitle.startsWith('Schema · '), true, 'the schema pane opens'),
    eq(prompt, rd(W('nsc/prompt.txt')), 'Build prompt copies nsc/prompt.txt'),
    eq(status, 'Validated: structure, coverage, terms and categories checked. Meaning not yet reviewed: accept or reject each mapping.', 'nsc/proposal-pasted.txt is validated'),
    sddBytesMatch(sddText, 'nsc/sdd.jsonld'),
    eq([record.kind, record.producedBy?.tool, record.producedBy?.version, record.inputs.map((i) => [i.role, i.relation, i.path])], ['sdd', 'sdd', '3.1.0', [['structure', 'dependency', src]]], 'the SDD record: the contract as its one structure dependency (tool sdd 3.1.0 from v1.1; 3.0.0 at v1.0)'),
    eq(before, [true, null], 'New SDD from this on the SDD\'s own version: enabled, with no title (restated at the rc.3 UX review)'),
    eq(after.every(([l]) => l === CID), true, `every schema row reads the contractId: ${JSON.stringify(after)}`),
    v2Row ? true : `no schema row reading ${CID} shows version 2: ${JSON.stringify(after)}`,
    eq(v2Record?.kind, 'nsc', 'the second version in source/ also has kind nsc'),
    eq(enabled, true, 'New SDD from this after teams-v2 is added: enabled'),
    eq(heads, [true, true, true, true], 'the rerun draft plan headings Unchanged (5), Changed (0), Added (0), Removed (0) (RV-O1; SDD W-CS7-Δ7)'),
    eq(items.length, 5, 'five items in the rerun draft'),
    eq(items.every(([, d]) => d === `Accepted by ${BY}`), true, `every item reads Accepted by ${BY} (carried, R-S17): ${JSON.stringify(items)}`),
    eq(items.filter(([, , u]) => u).map(([k]) => k), [], 'items reading undecided in the rerun draft'),
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

await scene('W-PRJ-Δ4 (M3-7): with no folder access the page says so and the single-file fallback works', async () => {
  const c = await computer({ folderAccess: false }); const s = await page(c);
  const banner = (await s.p.locator('[data-testid="no-folder-access"]').innerText()).trim();
  const openVisible = await s.p.locator('input[aria-label="Open schema"]').isVisible();
  // Task J (W-PRJ-Δ4 restated 2026-12-14, §5): Open schema present and enabled; Save SDD present, its enabled state not judged
  const openEnabled = await s.p.locator('input[aria-label="Open schema"]').isEnabled();
  const saveLabel = (await s.p.locator('#save').innerText()).trim(); const saveVisible = await s.p.getByRole('button', { name: 'Save SDD', exact: true }).isVisible();
  const r = all(eq(banner, NO_API, 'banner'), eq([openVisible, openEnabled], [true, true], 'Open schema present and enabled'), eq([saveLabel, saveVisible], ['Save SDD', true], 'Save SDD present (its enabled state not judged)'),
    eq(await s.p.getByRole('button', { name: 'Open project folder' }).count(), 0, 'no folder button'),
    eq(await s.p.getByRole('navigation', { name: 'Project' }).count(), 0, 'no sidebar'), eq(await s.p.getByTestId('statusbar').isVisible(), false, 'no status bar'));
  await c.close(); return r;
});

// ---------------------------------------------------------------------------------------------------------------------
// SDD-operator v0.10 (prop-009 AC5, CV-O4): W-PRJ-Δ7 to Δ9.
// The frozen rc.2 project `src/test/fixtures/rc2-build-project.json` (test data written by v2.0.0-rc.2, not product code)
// is read in the shape of `m3-build-project.json`: `about`, `sdd`, `files` {path: base64}. W-PRJ-Δ8 needs, beside each
// draft, the SDD bytes rc.2 saved from it; the judge expects a top-level `draftSaves` {work-file path: base64 SDD bytes}
// (assumed shape, to be reconciled with the builder). "Every draft is listed with the counts rc.2 listed" and "every item
// shows the decision rc.2 recorded" are judged against rc.2 itself: the page of tag v2.0.0-rc.2, built from git
// (`git archive` + its own tools/build-site.mjs) or given with --rc2-dist <dir>, opens the same frozen project in its
// own origin, and what it shows is the reference. Independently of rc.2, each committed SDD's items are judged against
// the SDD's own acceptance records.
const FROZEN_RC2 = join(ROOT, 'src/test/fixtures/rc2-build-project.json');
const FROZEN_M3 = join(ROOT, 'src/test/fixtures/m3-build-project.json');
// Added to W-PRJ-Δ7 after the mutant runs (spec at 0243f0b): a frozen rc.2 project whose one committed review of
// synthetic-it-assets.json (replies full/proposal-batch1-process.txt and full/proposal-batch2.txt, every item accepted)
// fails SDD R-S35 (prop-009 §1.2 case A). Judged like the first one against rc.2's own page, with the review's prompts,
// replies and items compared, and independently: its replies are those two files (proposalSha256), and the judge's own
// R-S35 (tools/lib/nsc-spec.mjs, strict, ends from full/inventory.jsonld) fails it on ct:ot:Hard Drive (W-CS6-Δ16's key).
const FROZEN_GAP = join(ROOT, 'src/test/fixtures/rc2-gap-project.json');
function gapFixture(frozen) {
  const out = []; const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
  // v1.0 (2026-12-12): the replies as issued for v0.8.1 are now at superseded/v8/full/ (full/ holds their v1.0 re-issues).
  const want = [sha(W('superseded/v8/full/proposal-batch1-process.txt')), sha(W('superseded/v8/full/proposal-batch2.txt'))].sort();
  const ends = NSCSPEC.jiraEnds(JSON.parse(readFileSync(W('full/inventory.jsonld'), 'utf8')));
  const sdds = committedSdds(frozen); let failing = 0;
  for (const p of sdds) {
    const o = JSON.parse(b64text(frozen.files[p]));
    const got = [...new Set((o.mappings || []).map((m) => m.provenance?.proposalSha256).filter(Boolean))].sort();
    const keys = NSCSPEC.rs35Keys(NSCSPEC.rs35Failures(o.mappings || [], (m) => ends.get(m.key) || [])).sorted;
    if (keys.length) failing++;
    if (JSON.stringify(got) === JSON.stringify(want)) {
      if (!keys.includes('ct:ot:Hard Drive')) out.push(`${p}: the judge's R-S35 finds ${JSON.stringify(keys)}, want ct:ot:Hard Drive among them`);
      if ((o.open || []).length) out.push(`${p}: open ${JSON.stringify(o.open)}, want every item accepted`);
    }
  }
  if (!sdds.some((p) => JSON.stringify([...new Set((JSON.parse(b64text(frozen.files[p])).mappings || []).map((m) => m.provenance?.proposalSha256).filter(Boolean))].sort()) === JSON.stringify(want))) out.push(`no committed SDD whose replies are full/proposal-batch1-process.txt and full/proposal-batch2.txt (${sdds.length} committed)`);
  if (!failing) out.push('no committed SDD fails R-S35 (judge)');
  return out.length ? 'rc.2 gap project: ' + out.join(' | ') : true;
}
let rc2Base = null;
async function rc2Page() {
  if (rc2Base) return rc2Base;
  let dir = arg('--rc2-dist') ? resolve(arg('--rc2-dist')) : null;
  if (!dir) {
    const tag = 'v2.0.0-rc.2'; const rp = spawnSync('git', ['-C', ROOT, 'rev-parse', '--verify', '--quiet', `${tag}^{commit}`], { encoding: 'utf8' }); const commit = rp.status ? '' : rp.stdout.trim();
    // a shallow clone without tags (actions/checkout's default) has no such tag: say so, and do not hand `git archive` the unresolved name (Task F, F5)
    if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`git tag ${tag} not found (a shallow clone without tags? check out with fetch-depth: 0): give --rc2-dist <dir>`);
    const base = join(tmpdir(), `sdd-judge-rc2-${commit.slice(0, 12)}`); dir = join(base, 'dist');
    if (!existsSync(join(dir, 'index.html'))) {
      mkdirSync(join(base, 'src'), { recursive: true }); const tar = join(base, 'src.tar');
      let r = spawnSync('git', ['-C', ROOT, 'archive', '--format=tar', '-o', tar, commit], { encoding: 'utf8' }); if (r.status) throw new Error('git archive: ' + r.stderr);
      r = spawnSync('tar', ['-xf', 'src.tar', '-C', 'src'], { cwd: base, encoding: 'utf8' }); if (r.status) throw new Error('tar: ' + r.stderr); // relative paths: GNU tar reads `C:` as a host
      r = spawnSync(process.execPath, [join(base, 'src/tools/build-site.mjs'), '--out', dir], { encoding: 'utf8' }); if (r.status) throw new Error('rc.2 build: ' + r.stderr);
    }
  }
  const srv = await serve(dir); rc2Base = { url: `http://127.0.0.1:${srv.address().port}/`, srv, dir };
  return rc2Base;
}
/** Write a frozen project's files into the context's project folder (OPFS 'M3 project'), byte for byte. */
const loadProject = (s, files) => s.p.evaluate(async (files) => {
  const root = await (await navigator.storage.getDirectory()).getDirectoryHandle('M3 project', { create: true });
  for (const [path, b64] of Object.entries(files)) {
    let d = root; const parts = path.split('/');
    for (const x of parts.slice(0, -1)) d = await d.getDirectoryHandle(x, { create: true });
    const w = await (await d.getFileHandle(parts.at(-1), { create: true })).createWritable();
    await w.write(Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0))); await w.close();
  }
}, files);
const b64text = (b) => Buffer.from(b, 'base64').toString('utf8');
/** What a page shows for an opened frozen project: draft rows, SDD rows, and each SDD's review (items and decisions). */
async function captureProject(s) {
  const earlier = s.tree.locator('[data-testid="earlier"]');
  if ((await earlier.count()) && (await earlier.first().getAttribute('aria-expanded')) === 'false') { await earlier.first().click(); await s.settle(); }
  const drafts = await s.tree.locator('[data-testid="draft"]').evaluateAll((els) => els.map((e) => ({ key: e.dataset.key, light: e.querySelector('.light')?.textContent.trim() ?? '', sr: e.querySelector('.sr')?.textContent.trim() ?? '', warning: e.querySelectorAll('[data-testid="warning"]').length })));
  const sddKeys = await s.tree.locator('[data-testid="sdd"]').evaluateAll((els) => els.map((e) => e.dataset.key));
  const sdds = {};
  for (const k of sddKeys) {
    await s.p.evaluate(() => { for (const e of document.querySelectorAll('[data-testid="review"], [data-testid="sdd-only"]')) e.dataset.judgeSeen = '1'; });
    await s.tree.locator(`[data-testid="sdd"][data-key="${k}"]`).click();
    await s.p.waitForFunction(() => [...document.querySelectorAll('[data-testid="review"], [data-testid="sdd-only"]')].some((e) => !e.dataset.judgeSeen), null, { timeout: 8000 }).catch(() => {});
    await s.settle();
    sdds[k] = await s.p.evaluate(() => {
      const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
      return { title: norm(document.querySelector('[data-testid="pane-title"]')?.textContent), only: document.querySelector('[data-testid="sdd-only"]') ? norm(document.querySelector('[data-testid="sdd-only"]').textContent) : null,
        prompts: document.querySelectorAll('[data-testid="review-prompts"] details').length, replies: document.querySelectorAll('[data-testid="review-replies"] details').length,
        items: [...document.querySelectorAll('[data-testid="review-items"] [data-testid="item"]')].map((e) => [e.dataset.key, norm(e.querySelector('[data-testid="decision"]')?.textContent), e.querySelectorAll('button').length]),
        saved: document.querySelectorAll('[data-testid="saved-cards"], [data-testid="saved-card"], [data-testid="relationship-index"]').length }; // Task V (W-PRJ-Δ19, UAT2-Q2)
    });
  }
  return { drafts, sdds };
}
/** A draft's items as shown when it is opened (resumed): key, decision text, undecided marker. */
async function openDraft(s, sessionId) {
  await s.tree.locator(`[data-testid="draft"][data-key="${sessionId}"]`).click();
  await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
  return s.p.locator('#items [data-testid="item"]').evaluateAll((els) => els.map((e) => [e.dataset.key, e.querySelector('[data-testid="decision"]')?.textContent.trim() ?? '', e.querySelector('[data-testid="undecided"]') ? 'undecided' : '']));
}
/** A frozen project opened on a page (rc.3 under test, or rc.2's own): its capture and the snapshots around it. */
async function openFrozen(frozen, base) {
  const c = await computer(); const s = await page(c, base);
  await loadProject(s, frozen.files); const before = await s.snapshot();
  await s.openFolder(); const cap = await captureProject(s); const after = await s.snapshot();
  return { c, s, cap, before, after };
}
const committedSdds = (frozen) => Object.keys(frozen.files).filter((p) => /^sdd\/[^/]+\.jsonld$/.test(p) && !p.endsWith('.record.jsonld'));
/** Independent of rc.2: every committed SDD shows its review (not the SDD-only view), and every mapping it records is an
 *  item reading `Accepted by {acceptance.by}` (W-PRJ-Δ3's rule). */
function reviewsShown(frozen, cap, what) {
  const out = [];
  for (const p of committedSdds(frozen)) {
    const v = cap.sdds[p]; if (!v) { out.push(`${what}: no SDD row for ${p}`); continue; }
    if (v.only !== null) out.push(`${what}: ${p} shows "${v.only}" instead of its review`);
    if (!v.prompts || !v.replies) out.push(`${what}: ${p} review has ${v.prompts} prompt(s), ${v.replies} reply(ies)`);
    const sdd = JSON.parse(b64text(frozen.files[p])); const shown = new Map(v.items.map(([k, d]) => [k, d]));
    for (const m of sdd.mappings || []) if (m.acceptance && shown.get(m.key) !== `Accepted by ${m.acceptance.by}`) out.push(`${what}: ${p} item ${m.key} reads ${JSON.stringify(shown.get(m.key))}, want "Accepted by ${m.acceptance.by}"`);
    if (v.items.some(([, , b]) => b)) out.push(`${what}: ${p} review items carry buttons`);
    if (v.saved) out.push(`${what}: ${p} (an earlier version) shows ${v.saved} saved-cards, saved-card or relationship-index elements (W-PRJ-Δ19, UAT2-Q2: its view is as before)`); // Task V
  }
  return out.length ? out.slice(0, 6).join(' | ') : true;
}
const pendingFrozen = (id) => { if (existsSync(FROZEN_RC2)) return false; skipRec(id, 'the frozen project src/test/fixtures/rc2-build-project.json is not in this tree yet (builder, prop-009 step 1)'); return true; };

await scene('W-PRJ-Δ7 (v0.10, AC5): the frozen rc.2 project opens; every committed SDD shows its review as rc.2 showed it; every draft listed with rc.2\'s counts; opening writes nothing. The rc.2 gap project (a committed SDD that fails R-S35) shows its review as rc.2 did. The M3 project (sdd-work/1) still shows its review', async () => {
  const id = 'W-PRJ-Δ7'; const res = [];
  for (const [file, name] of [[FROZEN_RC2, 'rc.2 project'], [FROZEN_GAP, 'rc.2 gap project'], [FROZEN_M3, 'M3 project']]) {
    if (!existsSync(file)) {
      if (file === FROZEN_RC2 && pendingFrozen(`${id}: the frozen rc.2 project`)) continue;
      if (file === FROZEN_GAP) { skipRec(`${id}: the frozen rc.2 gap project (a committed review that fails R-S35)`, 'src/test/fixtures/rc2-gap-project.json is not in this tree yet (builder, after the mutant runs)'); continue; }
      res.push(`${name}: ${file} missing`); continue;
    }
    const frozen = JSON.parse(readFileSync(file, 'utf8'));
    if (file === FROZEN_GAP) res.push(gapFixture(frozen));
    const cur = await openFrozen(frozen, BASE); const ref = await openFrozen(frozen, (await rc2Page()).url);
    res.push(all(reviewsShown(frozen, cur.cap, name), eq(cur.after, cur.before, `${name}: opening the project and every SDD changed a file (sha256, size or time)`),
      // v1.0 reading (recorded): "the counts rc.2 listed" binds each draft row's counts (.light, .sr); a v1.0 page may
      // add a warning marker to a draft it will not continue (CV-O4 v1.0), which rc.2 did not.
      eq(cur.cap.drafts.map((d) => [d.key, d.light, d.sr]), ref.cap.drafts.map((d) => [d.key, d.light, d.sr]), `${name}: draft rows (counts) vs rc.2's`), eq(Object.keys(cur.cap.sdds).sort(), Object.keys(ref.cap.sdds).sort(), `${name}: SDD rows vs rc.2's`),
      eq(Object.fromEntries(Object.entries(cur.cap.sdds).map(([k, v]) => [k, v.items])), Object.fromEntries(Object.entries(ref.cap.sdds).map(([k, v]) => [k, v.items])), `${name}: every review's items and decisions vs rc.2's`),
      file === FROZEN_GAP ? eq(Object.fromEntries(Object.entries(cur.cap.sdds).map(([k, v]) => [k, [v.only, v.prompts, v.replies]])), Object.fromEntries(Object.entries(ref.cap.sdds).map(([k, v]) => [k, [v.only, v.prompts, v.replies]])), `${name}: every review's prompts and replies vs rc.2's`) : true,
      eq([cur.s.requests, ref.s.requests], [[], []], `${name}: requests after load`)));
    await cur.c.close(); await ref.c.close();
  }
  return all(...res);
});

// W-PRJ-Δ8, restated at v1.0 (2026-12-12, on the builder's M4 notes): an rc.2 draft is listed with the counts rc.2
// listed, and opening it shows CV-O4's v1.2 text and Discard draft; no control continues it; opening writes nothing.
// (Until v1.0 the draft was continued; that scene is superseded by CV-O4 v1.0.)
const NOT_CONTINUED_V12 = 'This draft cannot be continued: it was started by an earlier release of SDD, whose replies answer prompts this release no longer makes. It can be discarded; start a new SDD from its schema.';
const NOT_CONTINUED_W3 = "This draft was started by an earlier release (sdd-work/3, SDD v2.0.0-rc.3 to v2.x) and cannot be continued here. To finish it, open the project with that release's own page; or discard it and start a new SDD from its schema.";
/** A draft opened (clicked in the tree): the pane's title, the not-continued text, the visible enabled controls of the
 *  main pane, whether the operator steps are shown. */
async function draftNotContinued(s, sessionId) {
  await s.tree.locator(`[data-testid="draft"][data-key="${sessionId}"]`).click();
  await s.p.waitForFunction(() => document.querySelector('[data-testid="draft-not-continued"]') || /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {});
  await s.settle();
  return s.p.evaluate(() => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
    const main = document.querySelector('main') || document.body;
    const nc = [...document.querySelectorAll('[data-testid="draft-not-continued"]')].filter(vis).map((e) => norm(e.textContent));
    const buttons = [...main.querySelectorAll('button')].filter((b) => vis(b) && !b.disabled).map((b) => norm(b.textContent || b.getAttribute('aria-label')));
    // Task J (W-PRJ-Δ8, Δ11 restated 2026-12-14, §5): "no control continues it (absent)": a disabled one is present
    const disabled = [...main.querySelectorAll('button')].filter((b) => vis(b) && b.disabled).map((b) => norm(b.textContent || b.getAttribute('aria-label')));
    const steps = document.querySelector('#draft-steps'); const items = [...main.querySelectorAll('[data-testid="item"]')].filter(vis).length;
    return { title: norm(document.querySelector('[data-testid="pane-title"]')?.textContent), nc, buttons, disabled, steps: !!(steps && vis(steps)), items };
  });
}
const notContinuedOk = (v, text, what) => all(eq(v.nc, [text], `${what}: the not-continued text`),
  v.buttons.includes('Discard draft') ? true : `${what}: Discard draft is not present and enabled: enabled ${JSON.stringify(v.buttons)}, disabled ${JSON.stringify(v.disabled || [])}`,
  eq([...v.buttons, ...(v.disabled || [])].filter((b) => ['Accept', 'Reject', 'Build prompt', 'Check reply', 'Save SDD to project', 'Reconsider', 'Accept all'].some((x) => b === x || b.startsWith('Accept all '))), [], `${what}: controls that continue it, enabled or disabled (absent: restated 2026-12-14, §5)`),
  eq(v.steps, false, `${what}: the operator steps (#draft-steps) are shown`));
/** A draft row as listed: its .light and .sr texts. */
const draftRows = (s) => s.tree.locator('[data-testid="draft"]').evaluateAll((els) => els.map((e) => ({ key: e.dataset.key, light: e.querySelector('.light')?.textContent.trim() ?? '', sr: e.querySelector('.sr')?.textContent.trim() ?? '' })));
/** The counts a frozen project's `draftCounts` records, as a draft row shows them (UI contract: `.light` ends `○ <n>`,
 *  `.sr` `<n> undecided`). */
const countsShown = (rows, draftCounts, what) => {
  const out = [];
  for (const [wp, c] of Object.entries(draftCounts || {})) {
    const r = rows.find((x) => x.key === c.session); if (!r) { out.push(`${what}: no draft row for ${c.session} (${wp})`); continue; }
    if (r.sr !== `${c.undecided} undecided` || !r.light.endsWith(`○ ${c.undecided}`)) out.push(`${what}: ${c.session} reads ${JSON.stringify(r)}, want ○ ${c.undecided} / "${c.undecided} undecided"`);
  }
  return out.length ? out.join(' | ') : true;
};

if (!existsSync(FROZEN_RC2)) pendingFrozen('W-PRJ-Δ8 (v1.0 restated): an rc.2 draft listed, not continued');
else await scene('W-PRJ-Δ8 (v0.10, AC5; v1.0 restated): an rc.2 (sdd-work/2) draft is listed with the counts rc.2 listed; opening it shows CV-O4\'s v1.2 text and Discard draft, no control continues it, and it writes nothing', async () => {
  const frozen = JSON.parse(readFileSync(FROZEN_RC2, 'utf8'));
  const drafts = Object.entries(frozen.draftCounts || {});
  if (!drafts.length) return 'the frozen rc.2 project records no draftCounts';
  const rc2 = await computer(); const r2 = await page(rc2, (await rc2Page()).url); await loadProject(r2, frozen.files); await r2.openFolder(); const want = await draftRows(r2); await rc2.close();
  const c = await computer(); const s = await page(c); await loadProject(s, frozen.files);
  const before = await s.snapshot(); await s.openFolder(); const rows = await draftRows(s);
  const res = [eq(rows, want, 'draft rows vs rc.2\'s page'), countsShown(rows, frozen.draftCounts, 'rc.2 draftCounts')];
  for (const [wp, cnt] of drafts) {
    const w0 = await s.readFile(wp); const v = await draftNotContinued(s, cnt.session); const w1 = await s.readFile(wp);
    res.push(eq(JSON.parse(w0).format, 'sdd-work/2', `harness: ${wp} is sdd-work/2`), notContinuedOk(v, NOT_CONTINUED_V12, wp), eq(w1, w0, `${wp}: its work file after opening`));
  }
  res.push(eq(await s.snapshot(), before, 'opening the project and its drafts changed a file (sha256, size or time)'), eq([s.requests, r2.requests], [[], []], 'requests after load'));
  await c.close(); return all(...res);
});

const P9_NEED = ['minimal/prompt-name.txt', 'minimal/proposal-name.txt', 'minimal/check-report-name.jsonld', 'minimal/sdd-withdrawn.jsonld'].filter((f) => !existsSync(W(f)));
if (P9_NEED.length) skipRec('W-PRJ-Δ9 (v0.10): Reconsider in a project', `fixture not yet issued (SDD v0.8.1 generator): ${P9_NEED.join(', ')}`);
else await scene('W-PRJ-Δ9 (v0.10): Reconsider in a project (W-PRO1-Δ10\'s acts on a rerun of the minimal schema) → the SDD saved equals minimal/sdd-withdrawn.jsonld; the previous SDD unchanged; work file sdd-work/4 (v1.0); Export review details has the acts, sdd-relay-material/3 (v1.0)', async () => {
  const c = await computer(); const s = await page(c); const t0 = Date.now();
  await s.openFolder(); await s.makeProject('P9 reconsider');
  await s.addSchema(F('minimal-organization.json')); await s.openSchema(); await s.start(); await relay(s); await s.waitSaved(); await s.save();
  const prevPath = await s.waitCommitted(); const prevText = await s.readFile(prevPath);
  await s.openSchema();
  await s.p.getByRole('main').getByRole('button', { name: 'Rerun from current SDD', exact: true }).click();
  await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
  const rb = s.p.locator(`#items [data-testid="item"][data-key="${KEYS[1]}"]`).getByRole('button', { name: 'Reconsider', exact: true });
  if (!(await rb.count())) { await c.close(); return `no Reconsider button on ${KEYS[1]} in the rerun draft`; }
  await rb.click(); await s.settle();
  await s.build(); const prompt = await s.copy();
  const paste = rd(W('minimal/proposal-name.txt')); await s.paste(paste); await s.name('Dana');
  await s.p.locator(`#items [data-testid="item"][data-key="${KEYS[1]}"]`).getByRole('button', { name: 'Reject', exact: true }).click(); await s.settle();
  await s.waitSaved(); await s.save(); const path = await s.waitCommitted(); const text = await s.readFile(path);
  const prev = JSON.parse(prevText), got = JSON.parse(text);
  const carriedSame = eq(got.mappings.map((m) => JSON.stringify(m)), prev.mappings.filter((m) => m.key !== KEYS[1]).map((m) => JSON.stringify(m)), 'carried mappings byte-identical to the project\'s previous SDD');
  const works = []; for (const f of await s.list('sdd/work')) { const w = JSON.parse(await s.readFile(`sdd/work/${f}`)); if (JSON.stringify(w).includes(path)) works.push(w); }
  await s.p.getByRole('main').getByRole('button', { name: 'More actions' }).click();
  const [dl] = await Promise.all([s.p.waitForEvent('download'), s.p.getByRole('menuitem', { name: 'Export review details' }).click()]);
  const ex = { name: dl.suggestedFilename(), bytes: readFileSync(await dl.path()) };
  // v1.0: the prompt names its previous SDD by sha256 (SDD R-S11, R-S18); here that is the project's own first SDD, whose
  // acceptance times are this run's, so the witness's previous: line is replaced by that file's sha256.
  const prevSha = createHash('sha256').update(Buffer.from(prevText, 'utf8')).digest('hex');
  const wantPrompt = rd(W('minimal/prompt-name.txt')).replace(/^previous: [0-9a-f]{64}$/m, `previous: ${prevSha}`);
  const r = all(eq(prompt, wantPrompt, 'the prompt vs minimal/prompt-name.txt (its previous: line the sha256 of the project\'s previous SDD)'),
    sddBytesMatch(text, 'minimal/sdd-withdrawn.jsonld'), carriedSame, eq(await s.readFile(prevPath), prevText, 'the previous SDD\'s file in the project'),
    eq(works.map((w) => w.format), ['sdd-work/4'], 'the session\'s work file (naming the saved SDD) and its format'),
    exportJudged(ex, { prompt, paste, report: null, t0, acts: [['reconsider', KEYS[1], null], ['reject', KEYS[1], 'Dana']] }),
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

// ---------------------------------------------------------------------------------------------------------------------
// SDD-operator v0.10, revised again on the registrar's rc.3 UX review (CV-O4): W-PRJ-Δ13, one route to reopen an SDD.
// New SDD from this on the SDD's own (newest) schema version and the schema's Rerun from current SDD start the same
// draft, with the same items, texts and message (UI contract row "Reopened draft").
/** A draft's items as shown: key, decision text, visible enabled button names, undecided marker. */
const draftItems = (s) => s.p.locator('#items [data-testid="item"]').evaluateAll((els) => els.map((e) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (b) => !!(b.offsetWidth || b.offsetHeight || b.getClientRects().length);
  return { key: e.dataset.key, decision: norm(e.querySelector('[data-testid="decision"]')?.textContent), buttons: [...e.querySelectorAll('button')].filter((b) => vis(b) && !b.disabled).map((b) => norm(b.textContent)),
    undecided: Boolean(e.querySelector('[data-testid="undecided"]') || e.hasAttribute('data-undecided') || /\bundecided\b/.test(e.innerText)) };
}));
const draftView = async (s) => ({ title: await s.title(), message: (await s.p.locator('[data-testid="message"]').count()) ? (await s.message()).replace(/\s+/g, ' ').trim() : null, items: await draftItems(s) });
const reopenedOk = (v, what) => all(eq(v.message, REOPENED, `${what}: the message (CV-O4)`), eq(v.items.length, KEYS.length, `${what}: items`),
  eq(v.items.map((x) => x.decision), KEYS.map(() => `Accepted by ${BY}`), `${what}: every item reads Accepted by ${BY}`),
  eq(v.items.filter((x) => !x.buttons.includes('Reconsider')).map((x) => x.key), [], `${what}: items without Reconsider`),
  eq(v.items.filter((x) => x.undecided).map((x) => x.key), [], `${what}: items reading undecided`));

await scene('W-PRJ-Δ13 (rc.3 UX review, CV-O4): one route to reopen an SDD: New SDD from this on the SDD\'s own version is enabled with no title and starts a draft with every mapping carried and the message; after Discard draft, Rerun from current SDD gives the same items, texts and message', async () => {
  const c = await computer(); const s = await page(c);
  // W-PRJ-N to its save
  await s.openFolder(); await s.makeProject('UX reopen');
  await s.addSchema(F('minimal-organization.json')); await s.openSchema(); await s.start(); await relay(s); await s.waitSaved(); await s.save();
  const sddPath = await s.waitCommitted();
  const schemaRows = await s.tree.locator('[data-testid="schema"]').count();
  // Open the SDD
  await s.tree.locator(`[data-testid="sdd"][data-key="${sddPath}"]`).click();
  await s.p.waitForFunction(() => /^SDD · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
  const btn = s.p.getByRole('main').getByTestId('new-from');
  const state = [await btn.innerText().then((t) => t.trim()), await btn.isEnabled(), await btn.getAttribute('title')];
  const oldTip1 = await oldTooltipShown(s);
  let a = null, b = null, discarded = null, dialogText = null, preRerun = null;
  if (state[1]) {
    await btn.click();
    await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
    a = await draftView(s);
    // Discard draft (the draft row's actions; its confirmation)
    await s.waitSaved().catch(() => {});
    const row = s.tree.locator('[data-testid="draft"]');
    if (await row.count()) {
      await row.first().click({ button: 'right' });
      await s.p.getByRole('menu').getByRole('menuitem', { name: 'Discard draft', exact: true }).click();
      const dlg = s.p.locator('[data-testid="dialog-discard"]'); await dlg.waitFor();
      dialogText = (await dlg.innerText()).replace(/\s+/g, ' ').trim();
      await dlg.getByRole('button', { name: 'Discard', exact: true }).click();
      await s.p.waitForFunction(() => !document.querySelector('[data-testid="draft"]'), null, { timeout: 10000 }).catch(() => {});
      await s.settle(); discarded = await s.tree.locator('[data-testid="draft"]').count();
    }
    // open the schema → Rerun from current SDD
    await s.openSchema(); preRerun = (await draftView(s)).message;
    await s.p.getByRole('main').getByRole('button', { name: 'Rerun from current SDD', exact: true }).click();
    await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
    b = await draftView(s);
  }
  const r = all(eq(schemaRows, 1, 'one schema (the SDD is from the newest version of its schema)'),
    eq(state, ['New SDD from this', true, null], 'the SDD\'s New SDD from this: enabled, with no title'), eq(oldTip1, false, 'the earlier tooltip text is on the page'),
    a ? reopenedOk(a, 'New SDD from this') : 'no draft from New SDD from this',
    eq(discarded, 0, 'draft rows after Discard draft'),
    dialogText === null || dialogText.includes('This discards the draft and every decision in it. Nothing from it has been saved to the project.') ? true : `the discard confirmation reads ${JSON.stringify(dialogText)}`,
    preRerun === REOPENED ? 'harness: the message already read the reopened text before Rerun from current SDD, so the message of the rerun is not observed' : true,
    b ? reopenedOk(b, 'Rerun from current SDD') : 'no draft from Rerun from current SDD',
    a && b ? eq(b, a, 'Rerun from current SDD vs New SDD from this: the same draft (title, message, items, texts and controls)') : true,
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

// W-PRJ-Δ14 (rc.3, CV-O4): New SDD from this with no version of its schema in the project. The schema's file is deleted
// "outside the page": from a page of the same origin that is not the app (a 404 path of the test server), through OPFS,
// with the app's page closed. Locators: the pane's `new-from` (UI contract); the row's right-click menu (UI contract);
// the row's hover actions (spec text; the UI contract names no locator: a visible button named "New SDD from this"
// inside the SDD's row while the pointer is on it).
const NO_SCHEMA_TEXT = 'The schema this SDD was made from is not in this project. Add it to start a new SDD from this one.';
/** The SDD's New SDD from this, in the pane, in the row's hover actions and in the row's menu: [enabled, title]. */
async function newFromStates(s, sddPath) {
  const pane = s.p.getByRole('main').getByTestId('new-from');
  const paneState = (await pane.count()) ? [await pane.isEnabled(), await pane.getAttribute('title')] : null;
  const row = s.tree.locator(`[data-testid="sdd"][data-key="${sddPath}"]`);
  await row.hover(); await s.settle();
  const hb = row.getByRole('button', { name: 'New SDD from this', exact: true });
  const hoverState = (await hb.count()) && (await hb.first().isVisible()) ? [await hb.first().isEnabled(), await hb.first().getAttribute('title')] : null;
  await row.click({ button: 'right' }); const menu = s.p.getByRole('menu'); let menuState = null;
  if (await menu.count()) { const mi = menu.getByRole('menuitem', { name: 'New SDD from this', exact: true }); if (await mi.count()) menuState = [await mi.isEnabled(), await mi.getAttribute('title')]; await s.p.keyboard.press('Escape'); await s.settle(); }
  await s.p.mouse.move(0, 0); await s.settle();
  return { pane: paneState, hover: hoverState, menu: menuState };
}
await scene('W-PRJ-Δ14 (rc.3, CV-O4): the SDD\'s schema file deleted from source/ outside the page → New SDD from this (pane and row hover action) disabled with its exact title, starting nothing and writing nothing; Add schema again → enabled with no title, and it starts a draft on the re-added schema with every mapping carried and the reopened-draft text', async () => {
  const c = await computer(); let s = await page(c);
  // W-PRJ-N to its save
  await s.openFolder(); await s.makeProject('No schema');
  await s.addSchema(F('minimal-organization.json'));
  const schemaPath = await s.tree.locator('[data-testid="schema"]').first().getAttribute('data-key');
  await s.openSchema(); await s.start(); await relay(s); await s.waitSaved(); await s.save();
  const sddPath = await s.waitCommitted();
  await s.p.close();
  // outside the page: delete the schema's file, keeping every other file
  await c.setOffline(false); const q = await c.newPage(); await q.goto(BASE + 'judge-not-the-app'); await c.setOffline(true);
  const removed = await q.evaluate(async (path) => {
    let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('M3 project'); const parts = path.split('/');
    for (const x of parts.slice(0, -1)) d = await d.getDirectoryHandle(x);
    await d.removeEntry(parts.at(-1)); const left = []; for await (const [n] of d.entries()) left.push(n); return left;
  }, schemaPath);
  await q.close();
  s = await page(c);
  await s.openFolder();
  const listed = await s.tree.locator(`[data-testid="sdd"][data-key="${sddPath}"]`).count();
  await s.tree.locator(`[data-testid="sdd"][data-key="${sddPath}"]`).click();
  await s.p.waitForFunction(() => /^SDD · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {}); await s.settle();
  const opened = await s.title();
  const off = await newFromStates(s, sddPath);
  // clicking it (a disabled control: forced, as a pointer would press it) starts no draft and writes nothing
  const before = await s.snapshot();
  const pane = s.p.getByRole('main').getByTestId('new-from');
  if (await pane.count()) await pane.click({ force: true }).catch(() => {});
  await s.settle(); await s.p.waitForTimeout(1000);
  const afterClick = { title: await s.title(), drafts: await s.tree.locator('[data-testid="draft"]').count(), same: JSON.stringify(await s.snapshot()) === JSON.stringify(before) };
  // Add schema minimal-organization.json again
  await s.addSchema(F('minimal-organization.json'));
  if (!/^SDD · /.test(await s.rawTitle())) { await s.tree.locator(`[data-testid="sdd"][data-key="${sddPath}"]`).click(); await s.p.waitForFunction(() => /^SDD · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle(); }
  const on = await newFromStates(s, sddPath);
  // (spec, restated) click it → a draft on the re-added schema, with the reopened-draft text, every item carried
  const newSchema = (await s.tree.locator('[data-testid="schema"]').evaluateAll((els) => els.map((e) => e.dataset.key))).filter((k) => k !== schemaPath);
  const worksBefore = new Set(await s.list('sdd/work').catch(() => []));
  let draft = null;
  const paneBtn = s.p.getByRole('main').getByTestId('new-from');
  if (on.pane && on.pane[0]) {
    await paneBtn.click();
    await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {}); await s.settle();
    await s.waitSaved().catch(() => {});
    const newWorks = (await s.list('sdd/work').catch(() => [])).filter((n) => !worksBefore.has(n));
    const workTexts = []; for (const n of newWorks) workTexts.push(await s.readFile(`sdd/work/${n}`));
    draft = { title: await s.rawTitle(), view: await draftView(s), works: newWorks.length,
      onNew: workTexts.some((t) => newSchema.some((k) => t.includes(k))), onOld: workTexts.some((t) => t.includes(schemaPath)) };
  }
  const r = all(eq(removed.includes(schemaPath.split('/').at(-1)), false, 'harness: the schema file was deleted'),
    eq(removed.some((n) => n.endsWith('.record.jsonld')), true, 'harness: every other file kept (the schema\'s record is still in source/)'),
    eq(listed, 1, 'the SDD is listed'), eq(opened, 'SDD · Minimal Organization', 'the SDD opens'),
    eq(off.pane, [false, NO_SCHEMA_TEXT], 'the pane\'s New SDD from this with no schema: disabled, with its title'),
    eq(off.hover, [false, NO_SCHEMA_TEXT], 'the row\'s hover action New SDD from this with no schema: disabled, with its title'),
    off.menu === null || off.menu[0] === false ? true : `the row menu's New SDD from this is enabled with no schema: ${JSON.stringify(off.menu)}`,
    eq(afterClick, { title: 'SDD · Minimal Organization', drafts: 0, same: true }, 'clicking the disabled New SDD from this: no draft, nothing written'),
    eq(on.pane, [true, null], 'the pane\'s New SDD from this after Add schema: enabled, with no title'),
    // Reading (recorded): "enabled with no title" binds the pane's control (UI contract, "An SDD open"); the row's hover
    // action is an icon control that may carry its own name as its tooltip, but never the "not in this project" text.
    on.hover && on.hover[0] === true && (on.hover[1] === null || on.hover[1] === 'New SDD from this') ? true : `the row's hover action New SDD from this after Add schema: want enabled, with no title or only its own name, got ${JSON.stringify(on.hover)}`,
    draft ? true : 'no draft from New SDD from this after Add schema',
    eq(newSchema.length, 1, `harness: one re-added schema row: ${JSON.stringify(newSchema)}`),
    draft ? eq(/^Draft · /.test(draft.title), true, `a draft opens: ${draft.title}`) : true,
    draft ? eq(draft.view.message, REOPENED, `the draft's message (CV-O4: a copy with the SDD's own bytes counts as its own version)`) : true,
    draft ? eq([draft.view.items.length, draft.view.items.filter((x) => x.decision !== `Accepted by ${BY}`).map((x) => x.key)], [KEYS.length, []], 'every item reads Accepted by Aaron Damiano') : true,
    draft ? eq([draft.works >= 1, draft.onNew, draft.onOld], [true, true, false], `the draft is on the re-added schema (its work file names the re-added schema's path, not the deleted one)`) : true,
    on.menu === null || on.menu[0] === true ? true : `the row menu's New SDD from this after Add schema: ${JSON.stringify(on.menu)}`,
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

// ---------------------------------------------------------------------------------------------------------------------
// SDD-operator v1.0 (prop-008; CV-O4 restated 2026-12-12): W-PRJ-Δ10 (a version-3 SDD in a project), the schema's Rerun
// from current SDD over a version-3 SDD (CV-O4 v1.0), W-PRJ-Δ11 (a version-3 draft) and W-PRJ-Δ12 (things in a project).
// The frozen project src/test/fixtures/v200-build-project.json is test data written by v2.0.0 (read as data only, like
// the rc.2 fixtures): `sdds` gives each committed SDD's items as v2.0.0 shows its review and its review details as
// v2.0.0 exports them (`relayMaterial`); `draftCounts` the counts v2.0.0 lists. No v2.0.0 page is built here (there is
// no git tag v2.0.0); those recorded values are the reference.
const FROZEN_V200 = join(ROOT, 'src/test/fixtures/v200-build-project.json');
const EARLIER_SDD = 'This SDD was saved by an earlier release (sddVersion 3). A new SDD from it reopens every item: no acceptance in it is carried, and every item must be decided again.';
const DECISION_TEXT = { accept: 'Accepted by', reject: 'Rejected by' };
/** The SDD's review as the page shows it: the review's items (key, decision text, buttons) wherever they sit in it. */
const reviewOf = (s) => s.p.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const rv = document.querySelector('[data-testid="review"]');
  return { review: !!rv, readOnly: !!document.querySelector('[data-testid="read-only"]'), only: document.querySelector('[data-testid="sdd-only"]') ? norm(document.querySelector('[data-testid="sdd-only"]').textContent) : null,
    items: rv ? [...rv.querySelectorAll('[data-testid="item"]')].map((e) => [e.dataset.key, norm(e.querySelector('[data-testid="decision"]')?.textContent), e.querySelectorAll('button').length]) : [],
    thingsHeading: rv ? [...rv.querySelectorAll('[data-testid="things-heading"]')].map((e) => norm(e.textContent)) : [],
    confirmations: rv ? [...rv.querySelectorAll('[data-testid="confirmation"]')].map((e) => ({ thing: e.closest('[data-testid="thing"]')?.dataset.thing ?? null, text: norm(e.textContent), buttons: e.querySelectorAll('button').length })) : [],
    thingButtons: rv ? [...rv.querySelectorAll('[data-testid="thing"] button')].length : 0,
    saved: document.querySelectorAll('[data-testid="saved-cards"], [data-testid="saved-card"], [data-testid="relationship-index"]').length }; // Task V (W-PRJ-Δ19, UAT2-Q2)
});
async function openSdd(s, path) {
  const earlier = s.tree.locator('[data-testid="earlier"]');
  if ((await earlier.count()) && (await earlier.first().getAttribute('aria-expanded')) === 'false') { await earlier.first().click(); await s.settle(); }
  await s.p.evaluate(() => { for (const e of document.querySelectorAll('[data-testid="review"], [data-testid="sdd-only"]')) e.dataset.judgeSeen = '1'; });
  await s.tree.locator(`[data-testid="sdd"][data-key="${path}"]`).click();
  await s.p.waitForFunction(() => [...document.querySelectorAll('[data-testid="review"], [data-testid="sdd-only"]')].some((e) => !e.dataset.judgeSeen), null, { timeout: 10000 }).catch(() => {});
  await s.settle();
}
async function exportFromPane(s) {
  await s.p.getByRole('main').getByRole('button', { name: 'More actions' }).click();
  const [dl] = await Promise.all([s.p.waitForEvent('download'), s.p.getByRole('menuitem', { name: 'Export review details' }).click()]);
  return { name: dl.suggestedFilename(), bytes: readFileSync(await dl.path()) };
}
/** A draft from a version-3 SDD (New SDD from this or Rerun from current SDD): every item open, the earlier-release text,
 *  no previous SDD, never the reopened text; its prompts name `previous: none`. */
async function earlierDraft(s, what) {
  const v = await s.p.evaluate(() => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
    const main = document.querySelector('main') || document.body;
    return { title: norm(document.querySelector('[data-testid="pane-title"]')?.textContent),
      earlier: [...document.querySelectorAll('[data-testid="earlier-release-sdd"]')].filter(vis).map((e) => norm(e.textContent)),
      previous: [...document.querySelectorAll('[data-testid="previous"]')].filter(vis).length,
      message: document.querySelector('[data-testid="message"]') ? norm(document.querySelector('[data-testid="message"]').textContent) : null,
      body: document.body.innerText,
      where: [...document.querySelectorAll('body *')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.includes('Every mapping is carried'))).map((e) => `${e.tagName.toLowerCase()}[data-testid=${e.dataset.testid ?? ''}] ${norm(e.textContent).slice(0, 160)}`),
      items: [...main.querySelectorAll('[data-testid="item"]')].filter(vis).map((e) => ({ key: e.dataset.key, dec: norm(e.querySelector('[data-testid="decision"]')?.textContent), undecided: !!(e.querySelector('[data-testid="undecided"]') || e.hasAttribute('data-undecided')) })) };
  });
  await s.build(); const prompt = await s.copy();
  const prevLine = (prompt || '').split('\n').find((l) => l.startsWith('previous: '));
  // Reading (recorded): before any reply a v1.0 draft shows no item for an open key (as W-PRO8-Δ8's Maintainer), so
  // "every item reads undecided" is judged after the correct reply to the draft's own prompt (the judge's G4) validates.
  await s.paste(toPaste(g4Proposal(prompt, new Assignment(`earlier/${what}`, { iceReferentRate: 0 }), { iceThingRate: 0 })));
  const st = (await s.p.locator('[data-testid="status"]').innerText()).trim();
  const after = await s.p.evaluate(() => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
    const main = document.querySelector('main') || document.body;
    return [...main.querySelectorAll('[data-testid="item"]')].filter(vis).map((e) => ({ key: e.dataset.key, dec: norm(e.querySelector('[data-testid="decision"]')?.textContent), undecided: !!(e.querySelector('[data-testid="undecided"]') || e.hasAttribute('data-undecided')) }));
  });
  return allF(eq(/^Draft · /.test(v.title), true, `${what}: a draft opens (${v.title})`), eq(v.earlier, [EARLIER_SDD], `${what}: the earlier-release text`), eq(v.previous, 0, `${what}: data-testid="previous" elements`),
    v.body.includes(REOPENED) ? `${what}: the page says the reopened (carried) text: ${JSON.stringify(v.where)}` : true,
    /Accepted by|Reconsidering/.test(v.items.map((x) => x.dec).join(' ')) ? `${what}: an item reads Accepted by … or Reconsidering… before the reply` : true,
    eq(st, 'Validated: structure, coverage, terms and categories checked. Meaning not yet reviewed: accept or reject each mapping.', `${what}: status of the correct reply`),
    eq(after.length, KEYS.length, `${what}: items after the reply`), eq(after.filter((x) => !x.undecided || x.dec !== '').map((x) => x.key), [], `${what}: items not undecided after the reply`),
    eq(prevLine, 'previous: none', `${what}: the prompt's previous: line`));
}
if (!existsSync(FROZEN_V200)) skipRec('W-PRJ-Δ10 (v1.0): a version-3 SDD in a project', 'src/test/fixtures/v200-build-project.json is not in this tree');
else {
  const frozen = JSON.parse(readFileSync(FROZEN_V200, 'utf8'));
  const schemaPath = Object.keys(frozen.files).find((p) => /^source\/schema-[^/]+\.json$/.test(p));
  await scene('W-PRJ-Δ10 (v1.0, SDD R-S24; restated 2026-12-12): the frozen v2.0.0 project: every committed version-3 SDD shows its review, read-only, as v2.0.0 showed it; opening writes nothing; New SDD from this on its current SDD (after Add schema of a newer version) reopens every item with the earlier-release text and builds prompts with previous: none; Export review details of a version-3 SDD is sdd-relay-material/2, as v2.0.0 wrote it', async () => {
    const c = await computer(); const s = await page(c); await loadProject(s, frozen.files);
    const before = await s.snapshot(); await s.openFolder();
    const res = [];
    for (const sd of frozen.sdds) {
      await openSdd(s, sd.path); const v = await reviewOf(s);
      const want = sd.items.map(([k, d, by]) => [k, `${DECISION_TEXT[d] ?? d} ${by}`, 0]);
      res.push(eq(JSON.parse(b64text(frozen.files[sd.path])).sddVersion, 3, `harness: ${sd.path} is version 3`),
        eq([v.review, v.readOnly, v.only], [true, true, null], `${sd.what}: its review, read-only`), eq(v.items, want, `${sd.what}: the review's items and decisions vs v2.0.0's`),
        eq(v.saved, 0, `${sd.what}: saved-cards, saved-card and relationship-index elements (W-PRJ-Δ19, UAT2-Q2: a version-3 SDD's view is as before)`));
    }
    const after = await s.snapshot();
    // Export review details of the current version-3 SDD
    const cur = frozen.sdds.find((x) => x.path === frozen.current);
    await openSdd(s, frozen.current); const ex = await exportFromPane(s); let exJ = null; try { exJ = JSON.parse(ex.bytes.toString('utf8')); } catch {}
    // Add schema of a newer version, then New SDD from this on the current SDD
    await s.addSchema(F('minimal-organization-v2.json'));
    await openSdd(s, frozen.current);
    const nf = s.p.getByRole('main').getByTestId('new-from'); const nfOn = (await nf.count()) ? await nf.isEnabled() : false;
    let d = 'New SDD from this is not enabled';
    if (nfOn) { await nf.click(); await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {}); await s.settle(); d = await earlierDraft(s, 'New SDD from this (version-3 SDD)'); }
    res.push(eq(after, before, 'opening the project and every SDD changed a file (sha256, size or time)'),
      /^sdd-review-.+\.json$/.test(ex.name) ? true : `export download name ${ex.name}`, eq(exJ?.format, 'sdd-relay-material/2', 'the version-3 SDD\'s export format'),
      eq(exJ, cur.relayMaterial, 'the version-3 SDD\'s review details vs what v2.0.0 exports (relayMaterial)'), d, eq(s.requests, [], 'requests after load'));
    await c.close(); return all(...res);
  });
  await scene('CV-O4 v1.0 (rerun over a version-3 SDD; restated 2026-12-12): the schema\'s Rerun from current SDD, its current SDD version 3, carries nothing: every item open, no previous SDD, the earlier-release text, never the reopened text; prompts with previous: none', async () => {
    const c = await computer(); const s = await page(c); await loadProject(s, frozen.files); await s.openFolder();
    await s.tree.locator(`[data-testid="schema"][data-key="${schemaPath}"]`).click(); await s.p.waitForFunction(() => /^Schema · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? '')); await s.settle();
    const rb = s.p.getByRole('main').getByRole('button', { name: 'Rerun from current SDD', exact: true });
    const on = (await rb.count()) ? await rb.isEnabled() : false; let d = 'Rerun from current SDD is not enabled on the minimal schema (its current SDD is version 3)';
    if (on) { await rb.click(); await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {}); await s.settle(); d = await earlierDraft(s, 'Rerun from current SDD (version-3 SDD)'); }
    const r = all(eq(JSON.parse(b64text(frozen.files[frozen.current])).sddVersion, 3, 'harness: the current SDD is version 3'), d, eq(s.requests, [], 'requests after load'));
    await c.close(); return r;
  });
  await scene('W-PRJ-Δ11 (v1.0; restated 2026-12-12): each unfinished sdd-work/3 draft is listed with the counts v2.0.0 listed; opening it shows the sdd-work/3 text and Discard draft, no control continues it; opening writes nothing and its work file is byte-identical', async () => {
    const c = await computer(); const s = await page(c); await loadProject(s, frozen.files);
    const before = await s.snapshot(); await s.openFolder(); const rows = await draftRows(s);
    const res = [eq(rows.length, Object.keys(frozen.draftCounts).length, `draft rows: ${JSON.stringify(rows)}`), countsShown(rows, frozen.draftCounts, 'v2.0.0 draftCounts')];
    for (const [wp, cnt] of Object.entries(frozen.draftCounts)) {
      const w0 = await s.readFile(wp); const v = await draftNotContinued(s, cnt.session); const w1 = await s.readFile(wp);
      res.push(eq(JSON.parse(w0).format, 'sdd-work/3', `harness: ${wp} is sdd-work/3`), notContinuedOk(v, NOT_CONTINUED_W3, wp), eq(w1, w0, `${wp}: its work file after opening`));
    }
    res.push(eq(await s.snapshot(), before, 'opening the project and its drafts changed a file (sha256, size or time)'), eq(s.requests, [], 'requests after load'));
    await c.close(); return all(...res);
  });
}
await scene('W-PRJ-Δ12 (v1.0; restated 2026-12-12): things in a project: W-PRO8-Δ1\'s acts → the SDD equals minimal/sdd-thing-ice.jsonld except at; the work file is sdd-work/4; reopened, the review shows Things (2), t2\'s confirmation and every item with who decided it; Export review details has the Confirm assessed act', async () => {
  const c = await computer(); let s = await page(c); const t0 = Date.now();
  await s.openFolder(); await s.makeProject('V1 things');
  await s.addSchema(F('minimal-organization.json')); await s.openSchema(); await s.start();
  await s.build(); const prompt = await s.copy();
  const paste = rd(W('minimal/proposal-thing-ice.txt')); await s.paste(paste);
  await s.name(BY); for (const k of KEYS) await s.accept(k);
  const cb = s.p.locator('[data-testid="things"] [data-testid="thing"][data-thing="t2"]').first().getByRole('button', { name: 'Confirm assessed', exact: true });
  if (!(await cb.count())) { await c.close(); return 'no Confirm assessed button on t2'; }
  await cb.click(); await s.settle();
  await s.waitSaved(); await s.save(); const path = await s.waitCommitted(); const text = await s.readFile(path);
  const works = []; for (const f of await s.list('sdd/work')) { const w = JSON.parse(await s.readFile(`sdd/work/${f}`)); if (JSON.stringify(w).includes(path)) works.push(w); }
  await s.p.close(); s = await page(c); await s.openFolder(); await openSdd(s, path); const v = await reviewOf(s);
  const ex = await exportFromPane(s);
  const r = all(eq(prompt, rd(W('minimal/prompt.txt')), 'the prompt vs minimal/prompt.txt'), sddBytesMatch(text, 'minimal/sdd-thing-ice.jsonld'),
    eq(works.map((w) => w.format), ['sdd-work/4'], 'the session\'s work file (naming the saved SDD) and its format'),
    eq(v.thingsHeading, ['Things (2)'], 'the review\'s things heading'),
    eq(v.confirmations.map((x) => [x.thing, x.text, x.buttons]), [['t2', `Evidence and rationale assessed by ${BY}. This records a review of them; it identifies no individual.`, 0]], 't2\'s confirmation in the review (no buttons)'),
    eq(v.items.map(([k, d, b]) => [k, d, b]).sort(), KEYS.map((k) => [k, `Accepted by ${BY}`, 0]).sort(), 'every item with who decided it, no buttons'), eq(v.thingButtons, 0, 'buttons in the review\'s things'),
    exportJudged(ex, { prompt, paste, report: W('minimal/check-report-thing-ice.jsonld'), t0, acts: [['confirm', null, BY]] }), eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

// ---------------------------------------------------------------------------------------------------------------------
// The judge's Task D findings (2026-12-13): W-PRJ-Δ15, null-equivalents acts in a project's work file and review
// details (CV-O3, CV-O4, V-O1; J-M6-1, J-M6-2). Written by the judge (Claude, an agent) for Task E from the scene text at
// prop-008 ea847f4. Each entry is typed into the field and left with Tab, as W-PRO1-Δ25 makes it; the work file is read
// as the session's replay log (sdd-work/4): acts as arrays, the name of each act set by the setName act before it.
await scene('W-PRJ-Δ15: two null-equivalents entries in a project: two acts in the work file, each with its name and its own window; the SDD saved holds the latest; the saved SDD\'s review details hold the work file\'s acts (CV-O3, CV-O4, V-O1; J-M6-1, J-M6-2)', async () => {
  const c = await computer(); const s = await page(c);
  await s.openFolder(); await s.makeProject('P15 null-equivalents');
  await s.addSchema(F('minimal-organization.json')); await s.openSchema(); await s.start(); await relay(s);
  const field = () => s.p.getByRole('main').locator(`[data-testid="item"][data-key="${KEYS[2]}"]`).first().getByLabel('Null-equivalents');
  const entry = async (text) => { const f = field(); await f.click(); await f.press('Control+a'); await f.press('Delete'); const t0 = Date.now(); await s.p.keyboard.type(text); await s.p.keyboard.press('Tab'); await s.settle(); return { t0, t1: Date.now() }; };
  await s.p.waitForTimeout(1100); const e1 = await entry(' N/A , -, ');
  await s.p.waitForTimeout(1100); const e2 = await entry('TBD, N/A');
  await s.waitSaved(); await s.p.waitForTimeout(300);
  const works = []; for (const f of await s.list('sdd/work')) works.push(JSON.parse(await s.readFile(`sdd/work/${f}`)));
  const w = works.length === 1 ? works[0] : null;
  // the work file's CV-O2 acts with the name at each (setName before it); operations that are not acts are passed over
  const seq = []; { let name = ''; for (const a of (w?.acts || [])) { if (!Array.isArray(a)) continue; if (a[0] === 'setName') { name = a[1]; continue; } if (/^(decide|setNullEquivalents|acceptAll|clear|reject)/i.test(String(a[0]))) seq.push({ a, name }); } }
  const strs = (v) => { const o = []; const r = (y) => { if (typeof y === 'string') o.push(y); else if (Array.isArray(y)) y.forEach(r); else if (y && typeof y === 'object') Object.values(y).forEach(r); }; r(v); return o; };
  const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/; const timeOf = (a) => strs(a).find((x) => ISO.test(x));
  const inWin = (at, win) => !!at && Date.parse(at) >= Math.floor(win.t0 / 1000) * 1000 && Date.parse(at) <= win.t1;
  const ne = seq.filter((z) => /NullEquivalents/i.test(String(z.a[0])));
  const neOk = (z, text, win, what) => all(z ? true : `${what}: no act`, strs(z?.a).includes(KEYS[2]) ? true : `${what}: not on ${KEYS[2]}: ${JSON.stringify(z?.a)}`,
    strs(z?.a).includes(text) ? true : `${what}: not the entry ${JSON.stringify(text)}: ${JSON.stringify(z?.a)}`, eq(z?.name, BY, `${what}: the name at the act`),
    inWin(timeOf(z?.a), win) ? true : `${what}: its time ${timeOf(z?.a)} is not within the entry's window (${new Date(win.t0).toISOString()} – ${new Date(win.t1).toISOString()})`);
  await s.save(); const path = await s.waitCommitted(); const text = await s.readFile(path);
  const ex = await exportFromPane(s); let x = null; try { x = JSON.parse(ex.bytes.toString('utf8')); } catch { /* judged below */ }
  const acts = Array.isArray(x?.acts) ? x.acts : [];
  // the export's acts against the work file's, one for one: the same kind of act, target, entry, name and time
  const same = acts.length === seq.length ? all(...acts.map((a, i) => { const z = seq[i]; const kind = /null/i.test(a.act) ? /NullEquivalents/i : /^decide/i;
    return all(kind.test(String(z.a[0])) ? true : `export act ${i + 1} ${a.act} vs the work file's ${z.a[0]}`, strs(z.a).includes(a.key) ? true : `export act ${i + 1}: the work file's act does not name ${a.key}`,
      a.text === undefined || strs(z.a).includes(a.text) ? true : `export act ${i + 1}: the work file's act does not hold ${JSON.stringify(a.text)}`, eq(a.by, z.name, `export act ${i + 1}'s name vs the work file's`),
      eq(a.at, timeOf(z.a), `export act ${i + 1}'s time vs the work file's`)); })) : `the export has ${acts.length} acts, the work file ${seq.length}: ${JSON.stringify(acts).slice(0, 500)} | ${JSON.stringify(seq.map((z) => z.a)).slice(0, 500)}`;
  const sddOk = (() => { const got = JSON.parse(text), want = JSON.parse(rd(W('minimal/sdd.jsonld'))); want.mappings.find((m) => m.key === KEYS[2]).nullEquivalents = ['N/A', 'TBD'];
    const canon = (v) => JSON.stringify(v, null, 2) + '\n'; if (canon(got) !== text) return 'the SDD is not canonical JSON (R-S1)'; const bad = maskAts(got); maskAts(want);
    return bad.length ? `malformed at on ${bad.join(', ')}` : canon(got) === canon(want) ? true : eq(got, want, 'the SDD vs minimal/sdd.jsonld with Cost Center\'s nullEquivalents ["N/A", "TBD"] (at masked)'); })();
  const r = all(eq(works.map((y) => y.format), ['sdd-work/4'], 'the session\'s work file and its format'),
    eq(seq.slice(0, 3).map((z) => [String(z.a[0]), KEYS.find((k) => strs(z.a).includes(k)), z.name]), KEYS.map((k) => ['decide', k, BY]), 'the work file\'s first acts: the three Accepts by Aaron Damiano'),
    eq(seq.length, 5, `the work file holds, after the three Accepts, exactly two null-equivalents acts: ${JSON.stringify(seq.map((z) => z.a)).slice(0, 600)}`),
    eq(ne.length, 2, 'null-equivalents acts in the work file'), neOk(ne[0], ' N/A , -, ', e1, 'the first'), neOk(ne[1], 'TBD, N/A', e2, 'the second'),
    Date.parse(timeOf(ne[1]?.a)) > Date.parse(timeOf(ne[0]?.a)) ? true : 'the second\'s time is not the later',
    sddOk, eq(x?.format, 'sdd-relay-material/3', 'the review details\' format'), same, eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

// ---------------------------------------------------------------------------------------------------------------------
// The registrar's rulings of 2026-12-14 (SDD-operator v1.0 as revised 2026-12-14; UI-CONTRACT "The registrar's rulings
// of 2026-12-14"): W-PRJ-Δ16 and W-PRO1-Δ30 (c). Written by the judge (Claude, an agent) for Task F at the registrar's
// direction relayed by the orchestrator. W-PRJ-Δ16 makes its draft with page 96c1b02e: --old-dist names a built page;
// by default it is built once from commit b6cd6c4 into the temp directory and its index.html must hash 96c1b02e…. The
// project's files are carried from that page's origin to this one byte for byte (each origin has its own OPFS).
const OLD_SHA = '96c1b02e183cb8ccf07fa8c1d4ff40a118c67e15e1e3bf11459f8cf210c270b9';
let oldBase = null;
async function oldPage() {
  if (oldBase) return oldBase;
  let dir = arg('--old-dist') ? resolve(arg('--old-dist')) : null;
  if (!dir) {
    const rp = spawnSync('git', ['-C', ROOT, 'rev-parse', '--verify', '--quiet', 'b6cd6c4^{commit}'], { encoding: 'utf8' }); const commit = rp.status ? '' : rp.stdout.trim();
    if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('harness: commit b6cd6c4 (page 96c1b02e) not found: give --old-dist <dir>');
    const base = join(tmpdir(), `sdd-judge-old-${commit.slice(0, 12)}`); dir = join(base, 'dist');
    if (!existsSync(join(dir, 'index.html'))) {
      mkdirSync(join(base, 'src'), { recursive: true }); const tar = join(base, 'src.tar');
      let r = spawnSync('git', ['-C', ROOT, 'archive', '--format=tar', '-o', tar, commit], { encoding: 'utf8' }); if (r.status) throw new Error('git archive: ' + r.stderr);
      r = spawnSync('tar', ['-xf', 'src.tar', '-C', 'src'], { cwd: base, encoding: 'utf8' }); if (r.status) throw new Error('tar: ' + r.stderr);
      r = spawnSync(process.execPath, [join(base, 'src/tools/build-site.mjs'), '--out', dir], { encoding: 'utf8' }); if (r.status) throw new Error('page 96c1b02e build: ' + r.stderr);
    }
  }
  const got = createHash('sha256').update(readFileSync(join(dir, 'index.html'))).digest('hex');
  if (got !== OLD_SHA) throw new Error(`harness: the old page's index.html hashes ${got.slice(0, 8)}…, not 96c1b02e…`);
  const srv = await serve(dir); oldBase = { url: `http://127.0.0.1:${srv.address().port}/`, srv, dir };
  return oldBase;
}
/** Every file of the context's project folder, base64, by path (loadProject's input). */
const projectFiles = (s) => s.p.evaluate(async () => {
  const out = {};
  const walk = async (dir, pre) => { for await (const [n, hd] of dir.entries()) { const q = pre ? `${pre}/${n}` : n; if (hd.kind === 'directory') { await walk(hd, q); continue; }
    const b = new Uint8Array(await (await hd.getFile()).arrayBuffer()); let str = ''; for (let i = 0; i < b.length; i += 0x8000) str += String.fromCharCode(...b.subarray(i, i + 0x8000)); out[q] = btoa(str); } };
  await walk(await (await navigator.storage.getDirectory()).getDirectoryHandle('M3 project'), ''); return out;
});
/** The work file's acts (sdd-work/4: arrays) with the name at each, from the setName before it; operations that are not acts passed over. */
const strsOf = (v) => { const o = []; const r = (y) => { if (typeof y === 'string') o.push(y); else if (Array.isArray(y)) y.forEach(r); else if (y && typeof y === 'object') Object.values(y).forEach(r); }; r(v); return o; };
const ISO_AT = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/; const timeIn = (a) => strsOf(a).find((x) => ISO_AT.test(x));
const winOk = (at, w) => !!at && ISO_AT.test(at) && Date.parse(at) >= Math.floor(w.t0 / 1000) * 1000 && Date.parse(at) <= w.t1;
const workActs = (w) => { const seq = []; let name = ''; for (const a of (w?.acts || [])) { if (!Array.isArray(a)) continue; if (a[0] === 'setName') { name = a[1]; continue; } if (/^(decide|setNullEquivalents|acceptAll|clear|reject|merge|split|confirm|reconsider|keep)/i.test(String(a[0]))) seq.push({ a, name }); } return seq; };
async function workFiles(s) { const out = []; for (const f of await s.list('sdd/work')) out.push({ f, text: await s.readFile(`sdd/work/${f}`) }); return out; }
const mainThing = (s, id) => s.p.getByRole('main').locator(`[data-testid="thing"][data-thing="${id}"]`);
// Task Z (W-PRJ-Δ16 restated 2026-12-19; §13 reading (4)): on this page the dialog opened on t2 is titled by t2's
// description, `Merge the cost center an organization is charged to (Organization) with`, and "choose t1" selects t1's
// choice by data-thing (UI-CONTRACT UAT-3 "Merge with…"); page 96c1b02e (old) keeps its own dialog, `Merge t2 with`
async function mergeT2t1(s, old = false) {
  await mainThing(s, 't2').first().getByRole('button', { name: 'Merge with…', exact: true }).click(); await s.settle();
  const d = s.p.getByRole('dialog', { name: old ? 'Merge t2 with' : 'Merge the cost center an organization is charged to (Organization) with', exact: true }); if (!(await d.count())) return false;
  if (old) await d.first().getByRole('radio', { name: 't1', exact: true }).check(); else await d.first().locator('input[type="radio"][data-thing="t1"]').check();
  await d.first().getByRole('button', { name: 'Merge', exact: true }).click(); await s.settle(); return true;
}
/** The visible merge notes of the main pane and the refused-save notice beside Save SDD to project. */
const draftState = (s) => s.p.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const main = document.querySelector('main') || document.body;
  const notes = [...main.querySelectorAll('[data-testid="merge-note"]')].filter(vis).map((m) => ({ thing: m.closest('[data-testid="thing"]')?.dataset.thing ?? null, /* Task Z (§13 reading (2)): the note's text in the merge's details */ text: (() => { const x = m.querySelector('[data-testid="merge-note-text"]'); return x ? norm(x.textContent) : null; })() }));
  const items = [...main.querySelectorAll('[data-testid="item"]')].filter(vis).map((i) => [i.dataset.key, norm(i.querySelector('[data-testid="decision"]')?.textContent)]);
  const e = [...document.querySelectorAll('[data-testid="save-refusal"]')].find(vis); let refusal = null;
  if (e) { const link = e.querySelector('[data-testid="save-refusal-link"]'); const c = e.cloneNode(true); c.querySelector('[data-testid="save-refusal-link"]')?.remove();
    const save = [...document.querySelectorAll('button')].find((b) => vis(b) && norm(b.textContent) === 'Save SDD to project'); let a = e; while (a && save && !a.contains(save)) a = a.parentElement;
    refusal = { text: norm(c.textContent), link: link ? norm(link.textContent) : null, beside: !!save && !!a && a.querySelectorAll('[data-testid="item"]').length === 0 }; }
  return { notes, items, refusal, name: document.querySelector('input[aria-label="Your name"]')?.value ?? null, message: norm(document.querySelector('[data-testid="message"]')?.textContent) };
});
// W-PRJ-Δ16 is retired at SDD-operator v1.1 (the registrar's ruling, 2026-12-30): under v3.1.0 every draft from an earlier
// page has another tool version and another term list, so D5 applies and the draft is not continued; the scene's premise
// cannot occur. Its text is kept here and not run (the spec: "Its text is kept but not run").
const retiredWPRJD16 = () => scene('W-PRJ-Δ16: an act with no name from an earlier page (96c1b02e) is never saved under the saver\'s name: the save refused with the act named, Go to the merge; made again by name, each acceptance its own act\'s time (CV-O3, CV-O4; Q-D3 option A)', async () => {
  const old = await oldPage();
  // page 96c1b02e: the draft, its merge made with Your name empty
  const c0 = await computer(); const o = await page(c0, old.url);
  await o.openFolder(); await o.makeProject('P16 unnamed merge'); await o.addSchema(F('minimal-organization.json')); await o.openSchema(); await o.start();
  await o.build(); await o.copy(); await o.paste(rd(W('minimal/proposal-things.txt')));
  const t0m = Date.now(); const merged = await mergeT2t1(o, true); const wm1 = { t0: t0m, t1: Date.now() };
  if (!merged) { await c0.close(); return 'harness: page 96c1b02e opened no "Merge t2 with" dialog with Your name empty'; }
  await o.name(BY); const wa = []; for (const k of KEYS) { const t = Date.now(); await o.accept(k); wa.push({ t0: t, t1: Date.now() }); }
  await o.waitSaved(); await o.p.waitForTimeout(300); const files = await projectFiles(o); await c0.close();
  // this page: the project carried over, the draft continued
  const c = await computer(); const s = await page(c); await loadProject(s, files); await s.openFolder();
  const rows = await s.tree.locator('[data-testid="draft"]').evaluateAll((els) => els.map((e) => e.dataset.key));
  if (rows.length !== 1) { await c.close(); return `the project from page 96c1b02e lists ${rows.length} drafts, want 1`; }
  await openDraft(s, rows[0]); const v0 = await draftState(s);
  const opened = allF(eq(v0.notes, [{ thing: 't1', text: 't2 and t1 will be saved as ot:Organization.' }], 'the continued draft: the merge note on t1\'s block'),
    eq(v0.items.map(([, d]) => d), KEYS.map(() => `Accepted by ${BY}`), 'the continued draft: the three items'));
  if (opened !== true) { await c.close(); return opened; }
  const work0 = await workFiles(s); const sdd0 = (await s.list('sdd')).filter((f) => f.endsWith('.jsonld'));
  const ts0 = Date.now(); await s.save(); await s.p.waitForTimeout(2000); await s.settle(); const ts1 = Date.now();
  const sdd1 = (await s.list('sdd')).filter((f) => f.endsWith('.jsonld')); const made = sdd1.filter((f) => !sdd0.includes(f)); const v1 = await draftState(s);
  if (made.length) {
    const j = JSON.parse(await s.readFile(`sdd/${made[0]}`)); const th = (j.things || []).find((t) => t.key === 'ot:Organization');
    const r = `Save SDD to project saved sdd/${made[0]} though the merge was made with no name: ot:Organization's acceptance ${JSON.stringify(th?.acceptance)}${th?.acceptance?.by === BY ? ' (the saver\'s name)' : ''}${winOk(th?.acceptance?.at, { t0: ts0, t1: ts1 }) ? ' (the save\'s time)' : ''}; the message ${JSON.stringify(v1.message)}`;
    await c.close(); return r;
  }
  const want = 'Nothing was saved. A Merge act was made with no name (t2 and t1), and an SDD records who made each decision. Clear it and make it again with your name.';
  const refused = allF(v1.refusal ? true : 'no notice beside Save SDD to project', eq(v1.refusal?.text, want, 'the notice'), eq(v1.refusal?.link, 'Go to the merge', 'its link'), eq(v1.refusal?.beside, true, 'the notice is beside Save SDD to project'));
  let place = { focused: false };
  const link = s.p.locator('[data-testid="save-refusal"] [data-testid="save-refusal-link"]');
  if (await link.count()) { await s.p.evaluate(() => window.scrollTo(0, 0)); await link.first().click(); await s.settle(); await s.p.waitForTimeout(300);
    place = await s.p.evaluate(() => { const a = document.activeElement; return { focused: !!(a && a.matches('[data-testid="merge-note"]')), active: a ? `${a.tagName.toLowerCase()}[data-testid=${a.dataset?.testid}]` : null }; }); }
  const work1 = await workFiles(s);
  const before = allF(refused, eq(place.focused, true, `Go to the merge: the merge note focused (${place.active})`), eq(work1, work0, 'the draft (its work file) after the refused save'));
  if (before !== true) { await c.close(); return before; }
  await s.p.getByRole('main').locator('[data-testid="merge-note"]').first().getByRole('button', { name: 'Undo merge', exact: true }).click(); await s.settle(); // Task Z (§13 reading (3)): Clear decision on the note is its Undo merge
  const t2m = Date.now(); const again = await mergeT2t1(s); const wm2 = { t0: t2m, t1: Date.now() };
  if (!again) { await c.close(); return 'no Merge dialog named for t2 ("Merge the cost center an organization is charged to (Organization) with") for the merge made again'; }
  const nameNow = (await draftState(s)).name;
  await s.waitSaved(); const tsa = Date.now(); await s.save(); let path; try { path = await s.waitCommitted(); } catch { const v = await draftState(s); await c.close(); return `the save after the merge made again (Your name ${JSON.stringify(nameNow)}) was not made: ${JSON.stringify(v.refusal ?? v.message)}`; }
  const tsb = Date.now(); const text = await s.readFile(path); const j = JSON.parse(text);
  const ats = [...KEYS.map((k, i) => [`mapping ${k}`, (j.mappings || []).find((m) => m.key === k)?.acceptance, wa[i]]), ['thing ot:Organization', (j.things || []).find((t) => t.key === 'ot:Organization')?.acceptance, wm2]];
  const r = allF(sddBytesMatch(text, 'minimal/sdd-merged-new.jsonld'),
    ...ats.map(([what, acc, w]) => all(eq(acc?.by, BY, `${what}: acceptance.by`), winOk(acc?.at, w) ? true : `${what}: acceptance.at ${acc?.at} is not the time of its own act (${new Date(w.t0).toISOString()} – ${new Date(w.t1).toISOString()})`,
      !winOk(acc?.at, { t0: tsa, t1: tsb }) || winOk(acc?.at, w) ? true : `${what}: acceptance.at ${acc?.at} is the save's time`)),
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});
void retiredWPRJD16; // not run
await scene('W-PRO1-Δ30 (c): in a project, an entry typed and not left records no act in the work file; left (Tab), exactly one, with that entry (CV-O2, CV-O3, V-O1; J-M6-2)', async () => {
  const c = await computer(); const s = await page(c);
  await s.openFolder(); await s.makeProject('P30 null-equivalents'); await s.addSchema(F('minimal-organization.json')); await s.openSchema(); await s.start(); await relay(s);
  await s.waitSaved(); await s.p.waitForTimeout(1100);
  const f = s.p.getByRole('main').locator(`[data-testid="item"][data-key="${KEYS[2]}"]`).first().getByLabel('Null-equivalents'); const entry = ' N/A , -, ';
  await f.click(); await f.press('Control+a'); await f.press('Delete'); const t0 = Date.now(); await s.p.keyboard.type(entry); await s.settle();
  await s.p.waitForTimeout(1500); await s.waitSaved(); await s.p.waitForTimeout(300);
  const w1 = await workFiles(s); const seq1 = w1.length === 1 ? workActs(JSON.parse(w1[0].text)) : null;
  const ne1 = (seq1 || []).filter((z) => /NullEquivalents/i.test(String(z.a[0])));
  const typed = allF(eq(w1.length, 1, 'work files'), eq(ne1.map((z) => z.a), [], 'the entry typed, the field not left, Draft saved: null-equivalents acts in the work file'));
  if (typed !== true) { await c.close(); return typed; }
  await s.p.keyboard.press('Tab'); await s.settle(); const win = { t0, t1: Date.now() };
  await s.p.waitForTimeout(1500); await s.waitSaved(); await s.p.waitForTimeout(300);
  const w2 = await workFiles(s); const seq2 = w2.length === 1 ? workActs(JSON.parse(w2[0].text)) : [];
  const ne2 = seq2.filter((z) => /NullEquivalents/i.test(String(z.a[0])));
  const r = allF(eq(ne2.length, 1, `the field left (Tab), Draft saved: null-equivalents acts in the work file: ${JSON.stringify(ne2.map((z) => z.a)).slice(0, 400)}`),
    strsOf(ne2[0]?.a).includes(KEYS[2]) ? true : `the act is not on ${KEYS[2]}: ${JSON.stringify(ne2[0]?.a)}`, strsOf(ne2[0]?.a).includes(entry) ? true : `the act does not hold the entry ${JSON.stringify(entry)}: ${JSON.stringify(ne2[0]?.a)}`,
    eq(ne2[0]?.name, BY, 'the name at the act'), winOk(timeIn(ne2[0]?.a), win) ? true : `its time ${timeIn(ne2[0]?.a)} is not within the entry's window`, eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

// ----- Task R: W-PRO1-Δ34 (b) (SDD-operator §13 as revised 2026-12-18; UAT-1 D3 with clarification 3; CV-O3, V-O1): the
// save preview in a project writes nothing, records nothing and changes no name or time. Written by the judge (Claude, an
// agent) at the direction of Aaron Damiano, registrar, relayed by the orchestrator, from the spec and the UI contract. -----
await scene('W-PRO1-Δ34 (b): in a project the save preview is pure: no SDD file, record or revision; the work file holds only the acts; idle, nothing is written; the save validates again (CV-O3, V-O1; UAT-1 D3)', async () => {
  const c = await computer(); const s = await page(c);
  try {
    await s.openFolder(); await s.makeProject('M3 demo'); await s.addSchema(F('minimal-organization.json')); await s.openSchema();
    // the files of the project other than the work file (directories aside: the draft makes sdd/ for its work file)
    const notWork = (snap) => Object.fromEntries(Object.entries(snap).filter(([k]) => !k.startsWith('sdd/work/') && !k.endsWith('/')));
    const snap0 = notWork(await s.snapshot());
    await s.start(); await s.build(); await s.copy(); await s.paste(rd(W('minimal/proposal-pasted.txt'))); await s.name(BY);
    const wA = []; for (const k of KEYS) { const t0 = Date.now(); await s.accept(k); wA.push({ t0, t1: Date.now() }); }
    await s.waitSaved(); await s.p.waitForTimeout(300);
    const snap1 = notWork(await s.snapshot());
    const w1 = await workFiles(s); const seq1 = w1.length === 1 ? workActs(JSON.parse(w1[0].text)) : null;
    const out = await s.p.evaluate(() => { const n = (t) => (t || '').replace(/\s+/g, ' ').trim(); const a = document.querySelector('[data-testid="type-card"][data-key="ot:Organization"] [data-testid="answer"][data-answer="outcome"]');
      return a ? { text: n([...a.querySelectorAll('[data-testid="outcome-text"]')].map((x) => x.textContent).join(' ')), note: n(a.querySelector('[data-testid="preview-note"]')?.textContent) } : null; });
    const status = () => s.p.evaluate(() => (document.querySelector('[data-testid="work-status"]')?.textContent ?? '').replace(/\s+/g, ' ').trim());
    const st1 = await status(); const bytes1 = w1[0]?.text;
    await s.p.waitForTimeout(3000);
    const w2 = await workFiles(s); const st2 = await status();
    await s.p.waitForTimeout(1100);
    const item = (k) => s.p.getByRole('main').locator(`[data-testid="item"][data-key="${k}"]`).first();
    const tR = Date.now(); await item(KEYS[2]).getByRole('button', { name: 'Reject', exact: true }).click(); await s.settle(); const wR = { t0: tR, t1: Date.now() };
    let seq3 = null; for (let i = 0; i < 50; i++) { await s.p.waitForTimeout(200); const w = await workFiles(s); seq3 = w.length === 1 ? workActs(JSON.parse(w[0].text)) : null; if (seq3 && seq3.length >= 4) break; }
    await s.waitSaved();
    const snap3 = notWork(await s.snapshot());
    await item(KEYS[2]).getByRole('button', { name: 'Clear decision', exact: true }).click(); await s.settle();
    const tC = Date.now(); await s.accept(KEYS[2]); const wC = { t0: tC, t1: Date.now() };
    await s.waitSaved(); await s.save(); const path = await s.waitCommitted().catch((e) => null);
    const text = path ? await s.readFile(path).catch(() => null) : null; const j = text ? JSON.parse(text) : null;
    const at = (k) => j?.mappings?.find((m) => m.key === k)?.acceptance?.at;
    const isAccept = (z, k) => String(z.a[0]) === 'decide' && strsOf(z.a).includes(k) && !strsOf(z.a).includes('reject');
    const r = allF(eq(snap1, snap0, 'after the three Accepts and Draft saved: the project\'s files other than the work file (no SDD file, record or revision more than before New SDD)'),
      eq(w1.length, 1, 'work files'), seq1 ? true : 'no work file acts',
      eq((seq1 || []).map((z) => [String(z.a[0]), KEYS.find((k) => strsOf(z.a).includes(k)), z.name]), KEYS.map((k) => ['decide', k, BY]), 'the work file\'s acts: exactly the three Accepts'),
      eq(out?.text, 'If saved now, the type mapping is recorded as you selected it.', 'the card of ot:Organization: Save outcome'),
      (out?.note || '').endsWith('Save SDD to project validates again.') ? true : `the preview note does not end "Save SDD to project validates again.": ${JSON.stringify(out?.note)}`,
      /^Draft saved \d\d:\d\d:\d\d$/.test(st1) ? true : `the status bar's work status: ${JSON.stringify(st1)}`,
      eq([w2.length, w2[0]?.text === bytes1, st2], [1, true, st1], 'after three seconds idle: the work file\'s bytes and Draft saved hh:mm:ss unchanged'),
      eq((seq3 || []).map((z) => [String(z.a[0]), KEYS.find((k) => strsOf(z.a).includes(k)), z.name, strsOf(z.a).includes('reject')]), [...KEYS.map((k) => ['decide', k, BY, false]), ['decide', KEYS[2], BY, true]], 'after Reject Cost Center: the work file\'s acts'),
      winOk(timeIn(seq3?.[3]?.a), wR) ? true : `the Reject's time ${timeIn(seq3?.[3]?.a)} not within its click`,
      eq(snap3, snap0, 'after the Reject: still no SDD in the project'),
      path ? true : 'Save SDD to project: no SDD committed', text ? sddBytesMatch(text, 'minimal/sdd.jsonld') : 'the committed SDD could not be read',
      ...KEYS.map((k, i) => (winOk(at(k), i === 2 ? wC : wA[i]) ? true : `${k}'s acceptance.at ${at(k)} not within the Accept that holds`)),
      Date.parse(at(KEYS[2]) || '') >= Math.max(Date.parse(at(KEYS[0]) || ''), Date.parse(at(KEYS[1]) || '')) && Date.parse(at(KEYS[2]) || '') > Date.parse(at(KEYS[0]) || '') ? true : `Cost Center's acceptance.at is not the latest: ${JSON.stringify(KEYS.map(at))}`,
      (seq1 || []).every((z, i) => isAccept(z, KEYS[i])) ? true : 'harness: the first acts are Accepts',
      eq(s.requests, [], 'requests after load'));
    return r;
  } finally { await c.close(); }
});

// ---------------------------------------------------------------------------------------------------------------------
// ----- Task V: UAT-2, the saved SDD's cards and relationships (SDD-operator CV-O4 "What a saved SDD records, in
// cards", 2026-12-19; harness/UI-CONTRACT.md "UAT-2, the saved SDD's cards and relationships"): W-PRJ-Δ17 to Δ21.
// Written by the judge (Claude, an agent) at the direction of Aaron Damiano, registrar, relayed by the orchestrator,
// from the scene text, CV-O4 and the contract only (prop-008 14e0b3f); no page code was read. Each scene's literal texts
// are the scene's; beside them `cv04Check` derives what CV-O4 requires from the saved SDD's own bytes and the bundled
// term list (ontology/term-list.json), so a scene's texts and the general rule are both judged. -----
const TERM_LABEL = new Map(JSON.parse(rd(join(ROOT, 'ontology/term-list.json'))).terms.map((t) => [t.curie, t.label]));
const NOT_RESOLVED = ' (not resolved: this SDD has no type mapping for it)';
const DSUM = 'Details: keys, terms and provenance';
const VALIDATED_V = 'Validated: structure, coverage, terms and categories checked. Meaning not yet reviewed: accept or reject each mapping.';
/** CV-O4's term text: a class or relation by its term-list label; sdd:NoRelation as `No relation`. */
const termLabel = (c) => (c === 'sdd:NoRelation' ? 'No relation' : TERM_LABEL.get(c));
/** CV-O4 details `{value}`: a class or a relation as `{curie} ({label})`; anything else exactly as held. */
const dval = (v, term = false) => (term ? `${v} (${termLabel(v)})` : v === null ? 'null' : String(v));

/** The read-only view as the page shows it, by the UAT-2 rows of the UI contract. */
const savedView = (s) => s.p.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const tid = (el, t) => (el ? el.querySelector(`[data-testid="${t}"]`) : null);
  /** The outermost quoted elements inside el (el itself when it is one), by text. */
  const quotedIn = (el) => (!el ? [] : el.matches('[data-quoted]') ? [norm(el.textContent)] : [...el.querySelectorAll('[data-quoted]')].filter((x) => { const p = x.parentElement.closest('[data-quoted]'); return !p || !el.contains(p); }).map((x) => norm(x.textContent)));
  const textOut = (el, drop) => { if (!el) return null; const c = el.cloneNode(true); for (const x of c.querySelectorAll(drop)) x.remove(); return norm(c.textContent); };
  const controls = (el) => (el ? el.querySelectorAll('button, input, select, textarea, [role="button"]').length : 0);
  const det = (d) => (d ? { tag: d.tagName.toLowerCase(), open: d.hasAttribute('open'), summary: norm(d.querySelector(':scope > summary')?.textContent), lines: [...d.querySelectorAll('[data-testid="detail-line"]')].map((x) => norm(x.textContent)), /* Task AO (S11) */ lq: [...d.querySelectorAll('[data-testid="detail-line"]')].map((x) => quotedIn(x)) } : null);
  const relText = (t) => (t ? { text: norm(t.textContent), q: quotedIn(t), ends: [...t.querySelectorAll('[data-testid="rel-end"]')].map((e) => ({ end: e.dataset.end ?? null, tag: e.tagName.toLowerCase(), node: e.dataset.node ?? null, unresolved: e.hasAttribute('data-unresolved'), text: norm(e.textContent), q: quotedIn(e) })) } : null);
  const relRow = (r) => { const acc = tid(r, 'accepted-by'); const dd = r.querySelector('[data-testid="rel-details"]');
    return { key: r.dataset.key ?? null, kind: r.dataset.kind ?? null, rel: relText(tid(r, 'rel-text')), acc: norm(acc?.textContent), accQ: quotedIn(acc), details: dd && dd.tagName === 'DETAILS' ? det(dd) : dd ? { tag: dd.tagName.toLowerCase() } : null,
      order: [...r.querySelectorAll('[data-testid="rel-text"], [data-testid="accepted-by"], [data-testid="rel-details"]')].map((x) => x.dataset.testid), controls: controls(r) }; };
  const list = (el) => (el ? { heading: textOut(el, '[data-testid="rel-row"]'), rows: [...el.querySelectorAll('[data-testid="rel-row"]')].map(relRow) } : null);
  const card = (c) => { const conn = tid(c, 'connections'); const og = conn && tid(conn, 'outgoing'), ic = conn && tid(conn, 'incoming'), nr = conn && tid(conn, 'no-relationships');
    const tb = c.querySelector('table[data-testid="saved-values"]'); const cd = c.querySelector('[data-testid="saved-card-details"]');
    const cell = (tr, col) => tr.querySelector(`td[data-column="${col}"] [data-testid="${col === 'saved' ? 'saved-value' : 'accepted-by'}"]`);
    return { key: c.dataset.key ?? null, tabindex: c.getAttribute('tabindex'), nested: !!c.querySelector('[data-testid="item"], [data-testid="type-card"]'), controls: controls(c),
      title: norm(tid(c, 'saved-card-title')?.textContent), titleQ: quotedIn(tid(c, 'saved-card-title')),
      order: [...c.querySelectorAll('[data-testid="saved-card-title"], [data-testid="saved-values"], [data-testid="connections"], [data-testid="saved-card-details"]')].map((x) => x.dataset.testid),
      table: tb ? { heads: [...tb.querySelectorAll('th[data-column]')].map((h) => [h.dataset.column, norm(h.textContent)]),
        rows: [...tb.querySelectorAll('tr[data-testid="saved-value-row"]')].map((tr) => ({ row: tr.dataset.row ?? null, th: norm(tr.querySelector('th')?.textContent), value: norm(cell(tr, 'saved')?.textContent), valueQ: quotedIn(cell(tr, 'saved')), acc: norm(cell(tr, 'accepted')?.textContent), accQ: quotedIn(cell(tr, 'accepted')) })) } : null,
      conn: conn ? { heading: norm(tid(conn, 'connections-heading')?.textContent), out: list(og), inc: list(ic), none: nr ? norm(nr.textContent) : null, rest: textOut(conn, '[data-testid="connections-heading"], [data-testid="no-relationships"]'), outFirst: og && ic ? !!(og.compareDocumentPosition(ic) & Node.DOCUMENT_POSITION_FOLLOWING) : null } : null,
      details: cd && cd.tagName === 'DETAILS' ? det(cd) : cd ? { tag: cd.tagName.toLowerCase() } : null, plain: textOut(c, 'details') };
  };
  // Task W: `read-only` is the pane's marker (UI contract "An SDD open"), not a container: the sections stand in the main pane that holds it
  const ro = document.querySelector('[data-testid="read-only"]'); const pane = ro ? ro.closest('main') : null; const sc = document.querySelector('[data-testid="saved-cards"]'), ri = document.querySelector('[data-testid="relationship-index"]');
  const only = document.querySelector('[data-testid="sdd-only"]'), rv = document.querySelector('[data-testid="review"]'), ritems = document.querySelector('[data-testid="review-items"]'), head = document.querySelector('[data-testid="pane-title"]');
  const before = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) && !a.contains(b));
  const items = [...document.querySelectorAll('[data-testid="item"]')].filter((e) => (rv && rv.contains(e)) || (ritems && ritems.contains(e)));
  return { title: norm(head?.textContent), readOnly: !!ro, only: only ? norm(only.textContent) : null,
    prompts: document.querySelectorAll('[data-testid="review-prompts"] details').length, replies: document.querySelectorAll('[data-testid="review-replies"] details').length, reviewText: rv ? norm(rv.textContent) : '',
    place: { sc: !!sc, ri: !!ri, inRo: !!(pane && sc && ri && pane.contains(sc) && pane.contains(ri)), afterHead: before(head, sc), scFirst: before(sc, ri), afterOnly: only ? before(only, sc) && before(only, ri) : null, beforeReview: rv ? before(ri, rv) && before(sc, rv) : ritems ? before(ri, ritems) && before(sc, ritems) : null },
    scHeading: norm(tid(sc, 'saved-cards-heading')?.textContent), cards: sc ? [...sc.querySelectorAll('[data-testid="saved-card"]')].map(card) : [],
    riHeading: norm(tid(ri, 'relationship-index-heading')?.textContent), index: ri ? [...ri.querySelectorAll('[data-testid="rel-row"]')].map(relRow) : [],
    scText: sc ? norm(sc.textContent) : null, riText: ri ? norm(ri.textContent) : null, scPlain: textOut(sc, 'details'), riPlain: textOut(ri, 'details'),
    controls: controls(sc) + controls(ri), openDetails: [...(sc ? sc.querySelectorAll('details') : []), ...(ri ? ri.querySelectorAll('details') : [])].filter((d) => d.hasAttribute('open')).length,
    targets: [...(sc ? sc.querySelectorAll('[data-testid="rel-end"]') : []), ...(ri ? ri.querySelectorAll('[data-testid="rel-end"]') : [])].map((e) => [e.closest('[data-testid="saved-card"]')?.dataset.key ?? 'index', e.closest('[data-testid="rel-row"]')?.dataset.key, e.dataset.end, e.tagName.toLowerCase(), e.dataset.node ?? null]),
    items: items.map((e) => ({ key: e.dataset.key, first: e.firstElementChild?.dataset.testid ?? null, rel: e.firstElementChild?.dataset.testid === 'rel-text' ? relText(e.firstElementChild) : null, relCount: e.querySelectorAll('[data-testid="rel-text"]').length, dec: norm(e.querySelector('[data-testid="decision"]')?.textContent), controls: controls(e) })) };
});

/** What CV-O4 requires of the view of SDD `j` (its own bytes), in either form. */
function cv04Want(j) {
  const types = (j.mappings || []).filter((m) => m.kind === 'type');
  const nc = new Map(); for (const m of types) nc.set(m.source.name, (nc.get(m.source.name) || 0) + 1);
  const nodeName = new Map(types.map((m) => [m.key, nc.get(m.source.name) > 1 ? `${m.source.name} (${m.key})` : m.source.name]));
  const endText = (k) => (nodeName.has(k) ? nodeName.get(k) : `${k}${NOT_RESOLVED}`);
  const acc = (a) => `${a.by}, ${a.at}`;
  const prov = (m) => [...Object.entries(m.provenance || {}).map(([k, v]) => `Saved provenance.${k}: ${dval(v)}`), ...Object.entries(m.acceptance || {}).map(([k, v]) => `Saved acceptance.${k}: ${dval(v)}`)];
  const rows = (j.mappings || []).filter((m) => m.kind === 'reference' || m.kind === 'containment').map((m) => {
    const ref = m.kind === 'reference'; const src = ref ? m.source.owner : m.source.child, tgt = ref ? m.source.target : m.source.container;
    const suffix = ref && tgt === src ? `, in the ${m.source.name} role` : '';
    const endQ = (k) => (nodeName.has(k) ? [nodeName.get(k)] : [k]);
    return { key: m.key, kind: m.kind, src, tgt, field: ref ? m.source.name : 'Containment',
      text: `${ref ? m.source.name : 'Containment'}: ${endText(src)} → ${termLabel(m.relation)} → ${endText(tgt)}${suffix}`,
      // Task AO (second settlement S11): `No relation` is RV-O1's text, not a quoted element (the term list holds no label for it)
      q: [...endQ(src), ...(m.relation === 'sdd:NoRelation' ? [] : [termLabel(m.relation)]), ...endQ(tgt), ...(suffix ? [m.source.name] : [])],
      ends: [['source', src], ['target', tgt]].map(([end, k]) => ({ end, tag: nodeName.has(k) ? 'a' : 'span', node: k, unresolved: !nodeName.has(k), text: endText(k), q: endQ(k) })),
      acc: acc(m.acceptance), accQ: [m.acceptance.by, m.acceptance.at],
      details: [`Key: ${m.key}`, ...(ref ? [`Owner: ${src}`, `Target: ${tgt}`] : [`Child: ${src}`, `Container: ${tgt}`]),
        ...('selector' in m.source ? [`Selector: ${m.source.selector}`] : 'attribute' in m.source ? [`Attribute: ${m.source.attribute}`] : []), `Saved relation: ${dval(m.relation, true)}`, ...prov(m)] };
  });
  const cards = types.map((m) => { const th = (j.things || []).find((t) => t.key === m.key);
    return { key: m.key, title: nodeName.get(m.key),
      rows: [{ row: 'recordClass', th: 'Information classification', value: termLabel(m.recordClass), valueQ: [termLabel(m.recordClass)], acc: acc(m.acceptance), accQ: [m.acceptance.by, m.acceptance.at] },
        { row: 'referent', th: 'Describes', value: `${th?.label} (${termLabel(m.referentClass)})`, valueQ: [th?.label, termLabel(m.referentClass)], acc: acc(m.acceptance), accQ: [m.acceptance.by, m.acceptance.at] }],
      out: rows.filter((r) => r.src === m.key).map((r) => r.key), inc: rows.filter((r) => r.tgt === m.key).map((r) => r.key),
      details: [`Key: ${m.key}`, `Saved recordClass: ${dval(m.recordClass, true)}`, `Saved referentClass: ${dval(m.referentClass, true)}`, ...prov(m),
        ...(th ? [`Saved thing key: ${th.key}`, `Saved thing class: ${dval(th.class, true)}`, `Saved thing label: ${th.label}`, ...Object.entries(th.acceptance || {}).map(([k, v]) => `Saved thing acceptance.${k}: ${dval(v)}`),
          ...(th.confirmation === null ? ['Saved thing confirmation: null'] : Object.entries(th.confirmation || {}).map(([k, v]) => `Saved thing confirmation.${k}: ${dval(v)}`))] : [])] };
  });
  return { types, nodeName, rows, cards, resolvedEnds: rows.reduce((a, r) => a + r.ends.filter((e) => !e.unresolved).length, 0) };
}
/** A row as shown, for "equal" (CV-O4: the same text, the same link targets, the same Accepted by and the same details). */
const rowSig = (r) => JSON.stringify([r?.rel?.text, (r?.rel?.ends || []).map((e) => [e.end, e.tag, e.node]), r?.acc, r?.details?.summary, r?.details?.lines]);
/** CV-O4 judged against SDD j: placement, cards, connections, the index, agreement, details, the review's first lines. */
function cv04Check(v, j, what, { form = 'review' } = {}) {
  const W4 = cv04Want(j); const res = []; const p = v.place;
  res.push(eq([p.sc, p.ri, p.inRo], [true, true, true], `${what}: saved-cards and relationship-index inside the main pane, the one with data-testid="read-only"`));
  if (!p.sc || !p.ri) return res.join(' | ');
  res.push(eq([p.afterHead, p.scFirst, p.beforeReview], [true, true, true], `${what}: after the header, Saved record types then Relationship index, both before the ${form === 'review' ? 'review' : 'mappings (review-items)'}`));
  if (form === 'none') res.push(eq(p.afterOnly, true, `${what}: both after the text that says the view shows what the SDD records`));
  res.push(eq(v.scHeading, `Saved record types (${W4.types.length})`, `${what}: the cards' heading`), eq(v.riHeading, `Relationship index (${W4.rows.length})`, `${what}: the index heading`));
  res.push(eq(v.cards.map((c) => c.key), W4.cards.map((c) => c.key), `${what}: one saved card per type mapping, in the SDD's order (data-key)`));
  res.push(eq(v.controls, 0, `${what}: controls (button, input, select, textarea) in the cards and the index`), eq(v.openDetails, 0, `${what}: details elements open when first shown`));
  const idx = new Map(v.index.map((r) => [r.key, r]));
  for (const want of W4.cards) {
    const c = v.cards.find((x) => x.key === want.key); if (!c) continue; const w = `${what}: the card ${want.key}`;
    res.push(eq([c.title, c.tabindex, c.nested, c.controls], [want.title, '-1', false, 0], `${w}: [title, tabindex, holds an item or type-card, controls]`));
    if (!/\(/.test(want.title)) res.push(eq(c.titleQ, [want.title], `${w}: the title's quoted element`));
    res.push(eq(c.order, ['saved-card-title', 'saved-values', 'connections', 'saved-card-details'], `${w}: its parts in document order`));
    res.push(eq(c.table?.heads, [['saved', 'Saved value'], ['accepted', 'Accepted by']], `${w}: the table's header cells`), eq(c.table?.rows, want.rows, `${w}: the table's rows (row, name, saved value, its quoted elements, Accepted by, its quoted elements)`));
    const cn = c.conn || {}; res.push(eq(cn.heading, 'Relationships between the things described', `${w}: the connections heading`));
    res.push(eq([cn.out?.heading ?? null, (cn.out?.rows || []).map((r) => r.key)], [want.out.length ? `Outgoing (${want.out.length})` : null, want.out], `${w}: Outgoing (heading or absent; rows by key, in the SDD's order)`),
      eq([cn.inc?.heading ?? null, (cn.inc?.rows || []).map((r) => r.key)], [want.inc.length ? `Incoming (${want.inc.length})` : null, want.inc], `${w}: Incoming (heading or absent; rows by key, in the SDD's order)`));
    if (want.out.length && want.inc.length) res.push(eq(cn.outFirst, true, `${w}: Outgoing before Incoming`));
    res.push(want.out.length || want.inc.length ? eq(cn.none, null, `${w}: no-relationships beside a list`) : eq([cn.none, cn.rest], ['No relationships mapped', ''], `${w}: no list: exactly No relationships mapped and no other text`));
    for (const r of [...(cn.out?.rows || []), ...(cn.inc?.rows || [])]) res.push(eq(rowSig(r), rowSig(idx.get(r.key)), `${w}: its row ${r.key} vs the index's (text, link targets, Accepted by, details)`));
    res.push(eq([c.details?.tag, c.details?.open, c.details?.summary], ['details', false, DSUM], `${w}: its details element (closed, summary)`), eq(c.details?.lines, want.details, `${w}: its details lines`));
  }
  res.push(eq(v.index.map((r) => r.key), W4.rows.map((r) => r.key), `${what}: one index row per reference and containment, in the SDD's order (data-key)`));
  for (const want of W4.rows) {
    const r = idx.get(want.key); if (!r) continue; const w = `${what}: the index row ${want.key}`;
    res.push(eq([r.kind, r.rel?.text, r.order, r.controls], [want.kind, want.text, ['rel-text', 'accepted-by', 'rel-details'], 0], `${w}: [kind, text, parts in order, controls]`));
    res.push(eq((r.rel?.ends || []).map((e) => ({ end: e.end, tag: e.tag, node: e.node, unresolved: e.unresolved, text: e.text, q: e.q })), want.ends, `${w}: its two ends`));
    const q = r.kind === 'containment' && r.rel?.q?.[0] === 'Containment' ? r.rel.q.slice(1) : r.rel?.q; res.push(eq(q, r.kind === 'reference' ? [want.field, ...want.q] : want.q, `${w}: the quoted elements of its text`));
    res.push(eq([r.acc, r.accQ], [want.acc, want.accQ], `${w}: Accepted by`), eq([r.details?.tag, r.details?.open, r.details?.summary], ['details', false, DSUM], `${w}: its details element`), eq(r.details?.lines, want.details, `${w}: its details lines`));
    // Task AO (second settlement S11): on an sdd:NoRelation row the details' relation line quotes the CURIE and not `No relation`
    if (want.text.includes(' → No relation → ')) { const i = (r.details?.lines || []).indexOf('Saved relation: sdd:NoRelation (No relation)'); res.push(eq(i >= 0 ? r.details.lq?.[i] : null, ['sdd:NoRelation'], `${w}: the quoted elements of its Saved relation line`)); }
    // Cards and index agree: exactly one equal row under Outgoing on its source end's card, Incoming on its target end's
    for (const [end, list, k] of [['source', 'out', want.src], ['target', 'inc', want.tgt]]) {
      const holders = v.cards.flatMap((c) => (c.conn?.[list]?.rows || []).filter((x) => x.key === want.key).map(() => c.key));
      res.push(eq(holders, W4.nodeName.has(k) ? [k] : [], `${w}: the cards holding it under ${list === 'out' ? 'Outgoing' : 'Incoming'} (its ${end} end ${k}${W4.nodeName.has(k) ? '' : ', unresolved'})`));
    }
  }
  const cardRows = v.cards.reduce((a, c) => a + (c.conn?.out?.rows?.length || 0) + (c.conn?.inc?.rows?.length || 0), 0);
  res.push(eq(cardRows, W4.resolvedEnds, `${what}: relationship rows on the cards in all (one per resolved end)`));
  // A review item's first line equals its index row's text, with the same links (the relation shown is the saved one in these scenes)
  for (const want of W4.rows) {
    const it = v.items.filter((x) => x.key === want.key); const w = `${what}: the ${form === 'review' ? 'review' : 'mappings'}' item ${want.key}`;
    res.push(eq(it.length, 1, `${w}: items`)); if (it.length !== 1) continue;
    res.push(eq([it[0].first, it[0].relCount, it[0].rel?.text, (it[0].rel?.ends || []).map((e) => [e.end, e.tag, e.node])], ['rel-text', 1, want.text, want.ends.map((e) => [e.end, e.tag, e.node])], `${w}: [first child, rel-text count, its text, its ends]`));
  }
  for (const it of v.items) if (!W4.rows.some((r) => r.key === it.key) && it.relCount) res.push(`${what}: the item ${it.key} (not a reference or containment) has a rel-text`);
  res.push(eq(v.items.filter((x) => x.controls).map((x) => x.key), [], `${what}: review items holding a control`));
  return allF(...res);
}
/** Save the full fixture to a project as W-PRJ-Δ17 (or W-PRJ-Δ21, `rejectT1`) does; the saved SDD then opens. */
async function fullSave(s, projName, { rejectT1 = false } = {}) {
  await s.openFolder(); await s.makeProject(projName); await s.addSchema(F('synthetic-it-assets.json')); await s.openSchema(); await s.start();
  await s.build(); const batches = await s.p.locator('[data-testid="batch"]').count(); const prompt = await s.copy();
  await s.paste(rd(W('full/proposal-valid.txt'))); const status = (await s.p.locator('[data-testid="status"]').innerText()).trim();
  await s.name(BY);
  const thingBtn = async (id, name) => { const b = s.p.locator(`[data-testid="things"] [data-testid="thing"][data-thing="${id}"]`).first().getByRole('button', { name, exact: true }); if (!(await b.count())) throw new Error(`no ${name} button on thing ${id}`); await b.first().click(); await s.settle(); };
  await thingBtn('t9', 'Confirm assessed');
  let afterReject = null; if (rejectT1) { await thingBtn('t1', 'Reject thing'); afterReject = await draftItems(s); }
  await s.p.getByRole('button', { name: `Accept all ${rejectT1 ? 49 : 52} validated`, exact: true }).click();
  await s.p.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await s.settle();
  await s.waitSaved(); await s.save(); const path = await s.waitCommitted(); const text = await s.readFile(path);
  await s.p.locator('[data-testid="read-only"]').waitFor({ timeout: 10000 }).catch(() => {}); await s.settle();
  return { batches, prompt, status, afterReject, path, text, j: JSON.parse(text) };
}
/** Activate a link (`click` or `enter`) and judge CV-O4: the card whose data-key is its data-node comes into view and is
 *  document.activeElement; nothing else (the address and the pane are unchanged). */
async function follow(s, sel, want, how, what) {
  const loc = s.p.locator(sel); const n = await loc.count(); if (n !== 1) return `${what}: ${n} elements match (want one link)`;
  const info = await loc.evaluate((e) => [e.tagName.toLowerCase(), e.dataset.node ?? null]);
  if (info[0] !== 'a') return `${what}: the end is <${info[0]}>, not a link`;
  const url0 = s.p.url(), t0 = await s.rawTitle();
  await s.p.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); for (const e of document.querySelectorAll('main, main *')) if (e.scrollTop) e.scrollTop = 0; });
  if (how === 'click') await loc.click();
  else { await loc.focus(); if (!(await loc.evaluate((e) => document.activeElement === e))) return `${what}: the link takes no keyboard focus`; await s.p.keyboard.press('Enter'); }
  await s.p.waitForFunction(() => { const a = document.activeElement; if (!a || a.dataset?.testid !== 'saved-card') return false; const r = a.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }, null, { timeout: 2500 }).catch(() => {});
  const st = await s.p.evaluate(() => { const a = document.activeElement; const r = a?.getBoundingClientRect(); return { tid: a?.dataset?.testid ?? a?.tagName?.toLowerCase() ?? null, key: a?.dataset?.key ?? null, inView: !!r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }; });
  return allF(eq(info[1], want, `${what}: its data-node`), eq([st.tid, st.key], ['saved-card', want], `${what} (${how}): the focused element`), st.inView ? true : `${what} (${how}): the focused card is not in view`,
    eq([s.p.url(), await s.rawTitle()], [url0, t0], `${what} (${how}): the address and the pane title (the link does nothing else)`));
}
const cardEnd = (card, list, row, end) => `[data-testid="saved-cards"] [data-testid="saved-card"][data-key="${card}"] [data-testid="${list}"] [data-testid="rel-row"][data-key="${row}"] [data-testid="rel-end"][data-end="${end}"]`;
const idxEnd = (row, end) => `[data-testid="relationship-index"] [data-testid="rel-row"][data-key="${row}"] [data-testid="rel-end"][data-end="${end}"]`;
const itemEnd = (item, end) => `main [data-testid="item"][data-key="${item}"] > [data-testid="rel-text"] [data-testid="rel-end"][data-end="${end}"]`;
const LINKS18 = {
  a: [[cardEnd('ot:Blade Server', 'outgoing', 'ct:ot:Blade Server', 'target'), 'ot:Server', "Blade Server's card, its containment row's Server"], [idxEnd('ct:ot:Hard Drive', 'target'), 'ot:Server', "the index's Hard Drive containment row's Server"],
    [idxEnd('ct:ot:Hard Drive', 'source'), 'ot:Hard Drive', "the index's Hard Drive containment row's Hard Drive"], [idxEnd('ct:ot:Blade Server', 'source'), 'ot:Blade Server', "the index's Blade Server containment row's Blade Server"]],
  b: [[cardEnd('ot:Person', 'outgoing', 'at:Person/Manager', 'source'), 'ot:Person', "Person's card, Outgoing, Manager's source"], [cardEnd('ot:Person', 'outgoing', 'at:Person/Manager', 'target'), 'ot:Person', "Person's card, Outgoing, Manager's target"],
    [cardEnd('ot:Person', 'incoming', 'at:Person/Manager', 'source'), 'ot:Person', "Person's card, Incoming, Manager's source"], [cardEnd('ot:Person', 'incoming', 'at:Person/Manager', 'target'), 'ot:Person', "Person's card, Incoming, Manager's target"],
    [idxEnd('at:Person/Manager', 'source'), 'ot:Person', "the index's Manager row's source"], [idxEnd('at:Person/Manager', 'target'), 'ot:Person', "the index's Manager row's target"]],
  c: [[cardEnd('ot:Hardware', 'incoming', 'at:Software/Installed On', 'source'), 'ot:Software', "Hardware's card, Incoming, Installed On's Software"], [idxEnd('at:Hardware/Owner', 'source'), 'ot:Hardware', "the index's Owner row's Hardware"],
    [idxEnd('at:Hardware/Owner', 'target'), 'ot:Person', "the index's Owner row's Person"], [idxEnd('at:Hardware/Location', 'target'), 'ot:Location', "the index's Location row's Location"], [idxEnd('at:Person/Department', 'target'), 'ot:Organization', "the index's Department row's Organization"]],
  d: [[itemEnd('at:Software/Installed On', 'target'), 'ot:Hardware', "the review item at:Software/Installed On's first line, its Hardware"]],
};
const followAll = async (s, groups) => { const out = []; for (const g of groups) for (const [sel, want, what] of LINKS18[g]) for (const how of ['click', 'enter']) out.push(await follow(s, sel, want, how, `W-PRJ-Δ18 (${g}) ${what}`)); return allF(...out); };
// The scene's own texts (W-PRJ-Δ17)
const CARDS17 = [['ot:Organization', 'Organization', 'Organization (Organization)'], ['ot:Person', 'Person', 'Person (Person)'], ['ot:Location', 'Location', 'Location (Facility)'], ['ot:Hardware', 'Hardware', 'Hardware (Material Artifact)'],
  ['ot:Laptop', 'Laptop', 'Laptop (Computer)'], ['ot:Server', 'Server', 'Server (Computer)'], ['ot:Blade Server', 'Blade Server', 'Blade Server (Computer)'], ['ot:Hard Drive', 'Hard Drive', 'Hard Drive (Information Processing Artifact)'],
  ['ot:Software', 'Software', 'Software (Descriptive Information Content Entity)'], ['ot:Scan Event', 'Scan Event', 'Scan Event (Act of Observation)']];
const INDEX17 = [['at:Person/Department', 'Department: Person → is affiliated with → Organization', 'ot:Person', 'ot:Organization'], ['at:Person/Manager', 'Manager: Person → is supervised by → Person, in the Manager role', 'ot:Person', 'ot:Person'],
  ['at:Hardware/Owner', 'Owner: Hardware → is used by → Person', 'ot:Hardware', 'ot:Person'], ['at:Hardware/Location', 'Location: Hardware → located in → Location', 'ot:Hardware', 'ot:Location'],
  ['ct:ot:Blade Server', 'Containment: Blade Server → continuant part of → Server', 'ot:Blade Server', 'ot:Server'], ['ct:ot:Hard Drive', 'Containment: Hard Drive → continuant part of → Server', 'ot:Hard Drive', 'ot:Server'],
  ['at:Software/Installed On', 'Installed On: Software → generically depends on → Hardware', 'ot:Software', 'ot:Hardware']];
const CONN17 = { 'ot:Organization': [null, ['at:Person/Department']], 'ot:Person': [['at:Person/Department', 'at:Person/Manager'], ['at:Person/Manager', 'at:Hardware/Owner']], 'ot:Location': [null, ['at:Hardware/Location']],
  'ot:Hardware': [['at:Hardware/Owner', 'at:Hardware/Location'], ['at:Software/Installed On']], 'ot:Laptop': 'none', 'ot:Server': [null, ['ct:ot:Blade Server', 'ct:ot:Hard Drive']], 'ot:Blade Server': [['ct:ot:Blade Server'], null],
  'ot:Hard Drive': [['ct:ot:Hard Drive'], null], 'ot:Software': [['at:Software/Installed On'], null], 'ot:Scan Event': 'none' };
const shownConn = (c) => (!c ? 'no card' : c.conn?.none === 'No relationships mapped' && !c.conn?.out && !c.conn?.inc ? 'none' : [c.conn?.out ? (c.conn.out.rows || []).map((r) => r.key) : null, c.conn?.inc ? (c.conn.inc.rows || []).map((r) => r.key) : null]);
/** W-PRJ-Δ17 (1) to (6), the scene's literal texts, on view v of SDD j. */
function scene17Texts(v, j) {
  const at = (k) => j.mappings.find((m) => m.key === k)?.acceptance?.at; const th = (k) => j.things.find((t) => t.key === k);
  const P = j.mappings.find((m) => m.key === 'ot:Person')?.provenance || {}; const B = 'ct:ot:Blade Server';
  const res = [eq(v.scHeading, 'Saved record types (10)', '(1) heading'), eq(v.cards.map((c) => [c.key, c.title]), CARDS17.map(([k, t]) => [k, t]), '(1) the ten cards, in order, by heading')];
  for (const [k, , desc] of CARDS17) { const c = v.cards.find((x) => x.key === k);
    res.push(eq(c?.table?.rows?.map((r) => [r.th, r.value, r.acc]), [['Information classification', 'Descriptive Information Content Entity', `${BY}, ${at(k)}`], ['Describes', desc, `${BY}, ${at(k)}`]], `(1) ${k}'s table`)); }
  res.push(eq(v.riHeading, 'Relationship index (7)', '(2) heading'), eq(v.index.map((r) => [r.key, r.rel?.text, r.acc]), INDEX17.map(([k, t]) => [k, t, `${BY}, ${at(k)}`]), '(2) the seven rows, in order'),
    eq(v.index.map((r) => (r.rel?.ends || []).map((e) => [e.tag, e.node, e.unresolved])), INDEX17.map(([, , a, b]) => [['a', a, false], ['a', b, false]]), '(2) the fourteen ends: links to the keys the mappings\' source names'));
  for (const [k, want] of Object.entries(CONN17)) res.push(eq(shownConn(v.cards.find((x) => x.key === k)), want, `(3) ${k}'s connections`));
  res.push(eq(v.cards.reduce((a, c) => a + (c.conn?.out?.rows?.length || 0) + (c.conn?.inc?.rows?.length || 0), 0), 14, '(4) relationship rows on the cards in all'));
  const curie = /\b(cco|bfo|ot|at|ct):/; res.push(curie.test(v.scPlain || '') || curie.test(v.riPlain || '') ? `(5) a CURIE or key outside the details: ${JSON.stringify((v.scPlain + ' ' + v.riPlain).match(/.{0,40}\b(cco|bfo|ot|at|ct):.{0,40}/)?.[0])}` : true);
  const pt = th('ot:Person'), sw = th('ot:Software');
  res.push(eq(v.cards.find((x) => x.key === 'ot:Person')?.details?.lines, ['Key: ot:Person', 'Saved recordClass: cco:ont00000853 (Descriptive Information Content Entity)', 'Saved referentClass: cco:ont00001262 (Person)', 'Saved provenance.round: 1', 'Saved provenance.batch: 1/1',
    `Saved provenance.promptSha256: ${P.promptSha256}`, `Saved provenance.proposalSha256: ${P.proposalSha256}`, `Saved provenance.checkReportSha256: ${P.checkReportSha256}`, 'Saved acceptance.decision: accepted', `Saved acceptance.by: ${BY}`, `Saved acceptance.at: ${at('ot:Person')}`,
    'Saved thing key: ot:Person', 'Saved thing class: cco:ont00001262 (Person)', 'Saved thing label: Person', 'Saved thing acceptance.decision: accepted', `Saved thing acceptance.by: ${BY}`, `Saved thing acceptance.at: ${pt?.acceptance?.at}`, 'Saved thing confirmation: null'], "(5) Person's card's details lines"));
  res.push(eq(v.cards.find((x) => x.key === 'ot:Software')?.details?.lines?.slice(-2), [`Saved thing confirmation.by: ${BY}`, `Saved thing confirmation.at: ${sw?.confirmation?.at}`], "(5) Software's card's details, its last two lines"));
  res.push(eq(v.index.find((r) => r.key === B)?.details?.lines, [`Key: ${B}`, 'Child: ot:Blade Server', 'Container: ot:Server', 'Selector: servers.blades', 'Saved relation: bfo:BFO_0000176 (continuant part of)', 'Saved provenance.round: 1', 'Saved provenance.batch: 1/1',
    `Saved provenance.promptSha256: ${P.promptSha256}`, `Saved provenance.proposalSha256: ${P.proposalSha256}`, `Saved provenance.checkReportSha256: ${P.checkReportSha256}`, 'Saved acceptance.decision: accepted', `Saved acceptance.by: ${BY}`, `Saved acceptance.at: ${at(B)}`], '(5) the Blade Server containment row\'s details lines'));
  res.push(eq([/^33191cb2/.test(P.promptSha256 || ''), /^1808e102/.test(P.proposalSha256 || ''), /^e723099b/.test(P.checkReportSha256 || '')], [true, true, true], '(5) harness: the hashes the scene names (33191cb2, 1808e102, e723099b)'));
  res.push(/Information classification|Descriptive Information Content Entity/.test(v.riText || '') ? '(5) the index holds a classification' : true);
  res.push(v.cards.some((c) => [...(c.conn?.out?.rows || []), ...(c.conn?.inc?.rows || [])].some((r) => /Information classification|Descriptive Information Content Entity/.test(r.rel?.text || ''))) ? '(5) a relationship list holds a classification' : true);
  res.push(v.reviewText.includes('Reply e723099b · batch 1/1 · round 1') ? true : '(6) the review does not show Reply e723099b · batch 1/1 · round 1',
    eq(v.items.filter((x) => x.dec !== `Accepted by ${BY}`).map((x) => [x.key, x.dec]), [], '(6) review items not reading Accepted by Aaron Damiano'), eq(v.items.length, 52, '(6) review items'));
  return allF(...res);
}

await scene('W-PRJ-Δ17 (UAT-2; CV-O4): a saved SDD\'s cards and relationship index: ten cards, seven directed rows with linked ends, connections in context, cards and index agree, details closed, the review kept with each reference and containment\'s row as its first line', async () => {
  const c = await computer(); const s = await page(c);
  try {
    const f = await fullSave(s, 'UAT-2 cards');
    const v = await savedView(s);
    return allF(eq(f.batches, 1, 'one batch'), eq(f.prompt, rd(W('full/prompt.txt')), 'the prompt vs full/prompt.txt'), eq(f.status, VALIDATED_V, 'status (validated)'), sddBytesMatch(f.text, 'full/sdd.jsonld'),
      eq([v.readOnly, /^SDD · /.test(v.title), v.only, v.prompts, v.replies], [true, true, null, 1, 1], 'the saved SDD opens read-only with its review (one prompt, one reply)'),
      scene17Texts(v, f.j), cv04Check(v, f.j, 'CV-O4'), eq(s.requests, [], 'requests after load'));
  } finally { await c.close(); }
});

await scene('W-PRJ-Δ18 (UAT-2; CV-O4): each end leads to its own node, found by key (Server, Blade Server, Laptop all Computer; Manager\'s two ends Person; the review\'s first line), by click and by Enter; no other element focused; nothing written', async () => {
  const c = await computer(); const s = await page(c);
  try {
    await fullSave(s, 'UAT-2 ends'); const before = await s.snapshot();
    const r = await followAll(s, ['a', 'b', 'c', 'd']);
    return allF(r, eq(await s.snapshot(), before, 'following the links changed a file (sha256, size or time)'), eq(s.requests, [], 'requests after load'));
  } finally { await c.close(); }
});

await scene('W-PRJ-Δ19 (UAT-2; CV-O4, PR-O3(c)): opening and following the view writes nothing, downloads nothing, requests nothing; Accepted by as the file holds it; Download SDD gives the file; New SDD from this gives W-PRJ-Δ13\'s draft with no cards and no index', async () => {
  const c = await computer(); let s = await page(c);
  try {
    const f = await fullSave(s, 'UAT-2 pure'); await s.p.close();
    s = await page(c); const downloads = []; s.p.on('download', (d) => downloads.push(d.suggestedFilename()));
    const before = await s.snapshot();
    await s.openFolder(); await openSdd(s, f.path); await s.p.locator('[data-testid="read-only"]').waitFor({ timeout: 10000 }).catch(() => {}); await s.settle();
    const v = await savedView(s);
    // every end link of every card, of the index and of the review's first lines
    const links = s.p.locator('main a[data-testid="rel-end"]'); /* Task W: the main pane (read-only is its marker) */ const nLinks = await links.count();
    for (let i = 0; i < nLinks; i++) { await links.nth(i).click(); await s.settle(); }
    // open and close every details element of the view (in document order, then closed in reverse)
    const det = s.p.locator('main details'); const nDet = await det.count(); let toggled = 0;
    for (let i = 0; i < nDet; i++) { const sm = det.nth(i).locator(':scope > summary'); if (await sm.isVisible()) { await sm.click(); toggled++; } }
    for (let i = nDet - 1; i >= 0; i--) { const d = det.nth(i); if ((await d.getAttribute('open')) !== null && (await d.locator(':scope > summary').isVisible())) await d.locator(':scope > summary').click(); }
    await s.settle(); await s.p.waitForTimeout(1500);
    const after = await s.snapshot(); const dl0 = [...downloads];
    const accCells = v.cards.flatMap((x) => (x.table?.rows || []).map((r) => [x.key, r.acc])).concat(v.index.map((r) => [r.key, r.acc]));
    const accWant = accCells.map(([k]) => [k, `${f.j.mappings.find((m) => m.key === k)?.acceptance?.by}, ${f.j.mappings.find((m) => m.key === k)?.acceptance?.at}`]);
    // Download SDD
    const dlb = s.p.getByRole('main').getByRole('button', { name: 'Download SDD', exact: true }); let dlBytes = null;
    if (await dlb.count()) { const [d] = await Promise.all([s.p.waitForEvent('download'), dlb.first().click()]); dlBytes = readFileSync(await d.path()); }
    // New SDD from this
    const nf = s.p.getByRole('main').getByTestId('new-from'); let draft = null, noSaved = null, discarded = null;
    if ((await nf.count()) && (await nf.isEnabled())) {
      await nf.click(); await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {}); await s.settle();
      draft = await draftView(s);
      noSaved = await s.p.evaluate(() => [document.querySelectorAll('[data-testid="saved-cards"], [data-testid="saved-card"], [data-testid="relationship-index"]').length, /Saved record types \(|Relationship index \(/.test(document.body.innerText)]);
      await s.waitSaved().catch(() => {});
      const row = s.tree.locator('[data-testid="draft"]');
      if (await row.count()) { await row.first().click({ button: 'right' }); await s.p.getByRole('menu').getByRole('menuitem', { name: 'Discard draft', exact: true }).click();
        const dlg = s.p.locator('[data-testid="dialog-discard"]'); await dlg.waitFor(); await dlg.getByRole('button', { name: 'Discard', exact: true }).click();
        await s.p.waitForFunction(() => !document.querySelector('[data-testid="draft"]'), null, { timeout: 10000 }).catch(() => {}); await s.settle(); discarded = await s.tree.locator('[data-testid="draft"]').count(); }
    }
    const nItems = f.j.mappings.length;
    return allF(eq(after, before, 'opening the SDD, following every link and opening and closing every details element changed, added or removed a file (sha256, size or time)'),
      nLinks >= 56 ? true : `end links followed: ${nLinks} (want 56: 14 in the index, 28 on the cards, 14 in the review's first lines)`, toggled > 0 ? true : 'no details element was opened',
      eq(dl0, [], 'downloads while opening and following the view'), eq(accCells, accWant, 'each Accepted by cell vs its mapping\'s acceptance.by and acceptance.at in the file'), accCells.length === 27 ? true : `Accepted by cells: ${accCells.length} (want 27: two per card, one per index row)`,
      dlBytes ? (dlBytes.toString('utf8') === f.text ? true : 'Download SDD: bytes differ from the SDD\'s file') : 'no Download SDD button in the pane',
      draft ? allF(eq(draft.message, REOPENED, 'the draft\'s message (as W-PRJ-Δ13)'), eq(draft.items.length, nItems, 'the draft\'s items'), eq(draft.items.filter((x) => x.decision !== `Accepted by ${BY}`).map((x) => x.key), [], 'draft items not reading Accepted by Aaron Damiano'),
        eq(draft.items.filter((x) => !x.buttons.includes('Reconsider')).map((x) => x.key), [], 'draft items without Reconsider (present and enabled)'), eq(noSaved, [0, false], 'the draft: [saved-cards, saved-card and relationship-index elements; their headings in the text]')) : 'New SDD from this gave no draft',
      eq(discarded, 0, 'draft rows after Discard draft'), eq(s.requests, [], 'requests after load'));
  } finally { await c.close(); }
});

await scene('W-PRJ-Δ20 (UAT-2; CV-O4): with no review details the same cards and index, with the same texts and link targets, after the SDD-only text; each reference and containment of the mappings has its row as its first line; the links of W-PRJ-Δ18 (a) to (c) still focus their cards', async () => {
  const c = await computer(); const s = await page(c);
  try {
    const f = await fullSave(s, 'UAT-2 no review'); const v0 = await savedView(s);
    await s.p.getByRole('main').getByRole('button', { name: 'More actions' }).click();
    await s.p.getByRole('menuitem', { name: 'Remove review details' }).click();
    const dialog = s.p.locator('[data-testid="dialog-remove"]'); await dialog.waitFor(); await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
    await s.p.locator('[data-testid="sdd-only"]').waitFor(); await s.settle();
    const v = await savedView(s);
    return allF(eq(v0.place.sc && v0.place.ri, true, 'before the removal: the two sections'),
      eq(v.only, NO_REVIEW_TEXT, 'the SDD-only text'), eq([v.scText, v.riText], [v0.scText, v0.riText], 'the texts of Saved record types (10) and Relationship index (7) vs before the removal'),
      eq(v.targets, v0.targets, 'each link\'s target vs before the removal'), eq(v.scHeading, 'Saved record types (10)', 'heading'), eq(v.riHeading, 'Relationship index (7)', 'heading'),
      cv04Check(v, f.j, 'CV-O4 (no review)', { form: 'none' }), await followAll(s, ['a', 'b', 'c']), eq(s.requests, [], 'requests after load'));
  } finally { await c.close(); }
});

await scene('W-PRJ-Δ21 (UAT-2; CV-O4, SDD R-S35): Reject thing on t1, then the save: Organization open; Department\'s target is shown unresolved, as its key, no link, on Person\'s card only; the other six rows as W-PRJ-Δ17; cards and index agree', async () => {
  const c = await computer(); const s = await page(c);
  try {
    const f = await fullSave(s, 'UAT-2 unresolved', { rejectT1: true }); const v = await savedView(s); const j = f.j;
    const dec = (k) => f.afterReject?.find((x) => x.key === k);
    const dep = j.mappings.find((m) => m.key === 'at:Person/Department');
    const row = v.index[0]; const tEnd = row?.rel?.ends?.find((e) => e.end === 'target'), sEnd = row?.rel?.ends?.find((e) => e.end === 'source');
    const person = v.cards.find((x) => x.key === 'ot:Person');
    return allF(eq(f.status, VALIDATED_V, 'status (validated)'),
      eq(['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'].map((k) => dec(k)?.decision), Array(3).fill(`Rejected by ${BY}`), 'after Reject thing on t1: the three items'),
      eq([/^(Accepted|Rejected) by/.test(dec('at:Person/Department')?.decision ?? 'x'), dec('at:Person/Department')?.undecided], [false, true], 'after Reject thing on t1: at:Person/Department undecided'),
      eq([...(j.open || [])].sort(), ['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization'], 'the SDD\'s open'), eq((j.things || []).some((t) => t.key === 'ot:Organization'), false, 'the SDD\'s things hold ot:Organization'),
      eq([dep?.source?.target, dep?.relation], ['ot:Organization', 'cco:ont00001939'], 'the SDD\'s at:Person/Department (target, relation)'),
      eq(v.scHeading, 'Saved record types (9)', 'heading'), eq(v.cards.some((x) => x.key === 'ot:Organization' || x.title === 'Organization'), false, 'a card for Organization'), eq(v.riHeading, 'Relationship index (7)', 'heading'),
      eq(row?.rel?.text, 'Department: Person → is affiliated with → ot:Organization (not resolved: this SDD has no type mapping for it)', 'the first index row'),
      eq([sEnd?.tag, sEnd?.node], ['a', 'ot:Person'], 'its Person: a link to ot:Person\'s card'), eq([tEnd?.tag, tEnd?.unresolved, tEnd?.node, tEnd?.q], ['span', true, 'ot:Organization', ['ot:Organization']], 'its ot:Organization: a quoted element and no link (span, data-unresolved, data-node)'),
      eq(shownConn(person), [['at:Person/Department', 'at:Person/Manager'], ['at:Person/Manager', 'at:Hardware/Owner']], 'Person\'s card: Outgoing (2) with the Department and Manager rows'),
      eq(v.cards.filter((x) => (x.conn?.inc?.rows || []).some((r) => r.key === 'at:Person/Department')).map((x) => x.key), [], 'cards holding the Department row under Incoming'),
      eq(v.index.slice(1).map((r) => [r.key, r.rel?.text]), INDEX17.slice(1).map(([k, t]) => [k, t]), 'the other six rows as W-PRJ-Δ17'),
      eq(v.cards.reduce((a, x) => a + (x.conn?.out?.rows?.length || 0) + (x.conn?.inc?.rows?.length || 0), 0), 13, 'relationship rows on the cards (the unresolved end counting for no card)'),
      cv04Check(v, j, 'CV-O4'), eq(s.requests, [], 'requests after load'));
  } finally { await c.close(); }
});

// ---------------------------------------------------------------------------------------------------------------------
// SDD-operator v1.1 (the registrar's ruling ARCH-2026-12-30-011, 2026-12-30; CV-O4, RV-O1, SDD R-S17): W-PRJ-Δ22, a
// review committed with v3.0.0 is shown with a notice, not rebuilt. Written by the judge (Claude, an agent) from the spec
// text alone, at the registrar's direction relayed by the orchestrator. The frozen project
// src/test/fixtures/v300-build-project.json is test data written by v3.0.0 (read as data only, like the v2.0.0 and rc.2
// fixtures): its `files` {path: base64} are loaded byte for byte; the SDD and the work file are found by their paths.
// The notice stands where the mismatch text would (UI-CONTRACT "No review": `data-testid="sdd-only"`); the draft's text
// is judged as a visible element whose whole text is exactly the registrar's text (no test id is contracted for it).
const FROZEN_V300 = join(ROOT, 'src/test/fixtures/v300-build-project.json');
const V30_NOTICE = 'This review was made with SDD v3.0, and this release does not rebuild it. The SDD is intact: this shows what it records. Its details open with SDD v3.0\'s page, or after a rebuild here: New SDD from this starts a new review, in which every mapping is decided again.';
const MISMATCH_TEXT = 'Review details were found, but they don\'t rebuild this SDD.';
const OTHER_TERMS = 'This SDD was made with an earlier release of SDD on another term list, so no mapping is carried: every mapping is open and is decided again. Build prompt makes the prompt for them.';
// Q-J22-1 (the judge's question, answered by the spec delegate at 2ea654a): the v3.0 view shows the SDD's own records as
// every view of what an SDD records does (W-PRJ-Δ20), its mappings as items, each with the SDD's own acceptance
// (`Accepted by {by}` and its `acceptance.at`); it bars the review's items as the work file would rebuild them, with acts.
if (!existsSync(FROZEN_V300)) skipRec('W-PRJ-Δ22 (v1.1): a review committed with v3.0.0', 'src/test/fixtures/v300-build-project.json is not in this tree');
else await scene('W-PRJ-Δ22 (v1.1, ARCH-2026-12-30-011; CV-O4, RV-O1, SDD R-S17): the frozen v3.0.0 project: its committed review is not rebuilt; the SDD shows what it records with the v3.0 notice, no review details, no Export or Remove review details, New SDD from this enabled; opening writes nothing; New SDD from this → a draft with the other-term-list text, all three items open and undecided, none carried; the SDD and the work file unchanged; requests []', async () => {
  const frozen = JSON.parse(readFileSync(FROZEN_V300, 'utf8'));
  const sdds = committedSdds(frozen); const works = Object.keys(frozen.files).filter((p) => /^sdd\/work\/[^/]+$/.test(p));
  const sddPath = sdds[0]; let basis = null; try { basis = JSON.parse(b64text(frozen.files[works[0]])).basis; } catch {}
  const fx = allF(eq(sdds.length, 1, 'harness: committed SDDs in the frozen project'), eq(works.length, 1, 'harness: work files in the frozen project'),
    eq([basis?.version, basis?.termsSha256?.slice(0, 8)], ['3.0.0', 'a9e01756'], 'harness: the work file\'s basis.version and basis.termsSha256'),
    sdds.length ? sddBytesMatch(b64text(frozen.files[sddPath]), 'superseded/v10/minimal/sdd.jsonld') : true,
    Object.keys(frozen.files).some((p) => /^source\/schema-[^/]+\.json$/.test(p) && b64text(frozen.files[p]) === rd(F('minimal-organization.json'))) ? true : 'harness: no source/ file holds minimal-organization.json');
  if (fx !== true) return fx;
  const c = await computer(); const s = await page(c);
  try {
    await loadProject(s, frozen.files); const before = await s.snapshot(); await s.openFolder();
    await openSdd(s, sddPath);
    const v = await s.p.evaluate(() => {
      const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
      const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
      const only = [...document.querySelectorAll('[data-testid="sdd-only"]')].filter(vis);
      return { title: norm(document.querySelector('[data-testid="pane-title"]')?.textContent), only: only.map((e) => norm(e.textContent)),
        review: document.querySelectorAll('[data-testid="review"]').length,
        prompts: document.querySelectorAll('[data-testid="review-prompts"] details, [data-testid="review-prompts"]').length,
        replies: document.querySelectorAll('[data-testid="review-replies"] details, [data-testid="review-replies"]').length,
        reportRows: [...document.querySelectorAll('main [data-testid="problem-row"]')].filter(vis).length,
        items: [...document.querySelectorAll('main [data-testid="item"]')].filter(vis).map((e) => ({ key: e.dataset.key, dec: norm(e.querySelector('[data-testid="decision"]')?.textContent), buttons: e.querySelectorAll('button').length })),
        saved: document.querySelectorAll('[data-testid="saved-cards"], [data-testid="saved-card"], [data-testid="relationship-index"]').length,
        body: document.body.innerText };
    });
    const recs = new Map((JSON.parse(b64text(frozen.files[sddPath])).mappings || []).map((m) => [m.key, m.acceptance]));
    const recItems = allF(eq(v.items.map((x) => x.key).sort(), [...KEYS].sort(), 'the SDD\'s own records: its three mappings as items'),
      ...v.items.map((x) => { const a = recs.get(x.key); return a && x.dec.startsWith(`Accepted by ${a.by}`) && x.dec.includes(a.at) && a.by === BY ? true : `${x.key}: reads ${JSON.stringify(x.dec)}, want the SDD's own acceptance, Accepted by ${BY} and ${a?.at}`; }),
      eq(v.items.filter((x) => x.buttons).map((x) => x.key), [], 'items with acts (buttons): the review\'s items as the work file would rebuild them'));
    const more = s.p.getByRole('main').getByRole('button', { name: 'More actions' }); let menu = [];
    if (await more.count()) { await more.click(); await s.settle(); menu = await s.p.getByRole('menuitem').allInnerTexts(); await s.p.keyboard.press('Escape'); await s.settle(); }
    const nf = s.p.getByRole('main').getByTestId('new-from'); const nfState = (await nf.count()) ? [true, await nf.isEnabled()] : [false, false];
    const after = await s.snapshot(); const req0 = [...s.requests];
    const view = allF(eq(/^SDD · /.test(v.title), true, `the SDD opens (${v.title})`), eq(v.only, [V30_NOTICE], 'where the mismatch text would stand (sdd-only): the v3.0 notice'),
      v.body.includes(MISMATCH_TEXT) ? 'the page shows "Review details were found, but they don\'t rebuild this SDD."' : true,
      eq([v.review, v.prompts, v.replies, v.reportRows], [0, 0, 0, 0], 'review, review-prompts, review-replies and check-report rows shown'),
      v.saved ? true : 'the view shows no saved-cards (what the SDD records, in cards)', recItems,
      eq(menu.filter((x) => /Export review details|Remove review details/.test(x)), [], `the SDD's ⋯ menu (${JSON.stringify(menu)})`),
      eq(nfState, [true, true], 'New SDD from this: present and enabled'),
      eq(after, before, 'opening the project and the SDD changed a file (sha256, size or time)'), eq(req0, [], 'requests after load'));
    let draft = 'New SDD from this is not enabled';
    if (nfState[1]) {
      await nf.click(); await s.p.waitForFunction(() => /^Draft · /.test(document.querySelector('[data-testid="pane-title"]')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {}); await s.settle();
      const look = (T) => s.p.evaluate((T) => {
        const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
        const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
        const main = document.querySelector('main') || document.body;
        return { title: norm(document.querySelector('[data-testid="pane-title"]')?.textContent),
          says: [...document.querySelectorAll('body *')].filter((e) => vis(e) && norm(e.textContent) === T).length,
          carried: document.body.innerText.includes('Every mapping is carried'),
          items: [...main.querySelectorAll('#items [data-testid="item"]')].filter(vis).map((e) => ({ key: e.dataset.key, dec: norm(e.querySelector('[data-testid="decision"]')?.textContent), mark: norm(e.querySelector('.mark')?.textContent),
            undecided: norm(e.querySelector('[data-testid="undecided"]')?.textContent), attr: e.hasAttribute('data-undecided') })) };
      }, T);
      const d = await look(OTHER_TERMS);
      // Reading (recorded at W-PRJ-Δ10, earlierDraft): before any reply a v1.0 draft shows no item for an open key, so
      // "all three items are open, each reading ○ undecided" is judged after the correct reply to the draft's own prompt
      // (the judge's G4) validates; "none is carried" and the draft's text are judged both before and after it.
      await s.build(); const prompt = await s.copy();
      await s.paste(toPaste(g4Proposal(prompt, new Assignment('earlier/W-PRJ-Δ22', { iceReferentRate: 0 }), { iceThingRate: 0 })));
      const st = (await s.p.locator('[data-testid="status"]').innerText()).trim(); const d2 = await look(OTHER_TERMS);
      const end = await s.snapshot(); const keep = (o) => Object.fromEntries([sddPath, works[0]].map((p) => [p, o[p]]));
      draft = allF(eq(/^Draft · /.test(d.title), true, `New SDD from this: a draft opens (${d.title})`), eq(d.says >= 1, true, `the draft says the other-term-list text exactly (${d.says} element(s))`),
        d.carried || d2.carried ? 'the draft shows "Every mapping is carried. …"' : true,
        eq([...d.items, ...d2.items].filter((x) => x.dec.includes(`Accepted by ${BY}`)).map((x) => x.key), [], `items reading Accepted by ${BY}`),
        eq(st, 'Validated: structure, coverage, terms and categories checked. Meaning not yet reviewed: accept or reject each mapping.', 'status of the correct reply to the draft\'s prompt'),
        eq(d2.items.map((x) => x.key).sort(), [...KEYS].sort(), 'the draft\'s items after the reply'),
        eq(d2.items.filter((x) => !(x.dec === '' && x.mark === '○' && x.undecided === 'undecided' && x.attr)).map((x) => [x.key, x.dec, x.mark, x.undecided, x.attr]), [], 'items not open (○ undecided, decision empty)'),
        eq(keep(end), keep(before), 'after New SDD from this: the SDD and v3.0\'s work file (sha256, size, time)'), eq(s.requests, [], 'requests after New SDD from this'));
      // "with this SDD as the previous one": the page gives no contracted element for it; the other-term-list text, which
      // CV-O4 shows only for a previous SDD on another term list, is where it is judged
    }
    return allF(view, draft);
  } finally { await c.close(); }
});

await browser.close(); server.close(); if (rc2Base) rc2Base.srv.close(); if (oldBase) oldBase.srv.close();
const failed = results.filter((x) => x.ok === false).length, skipped = results.filter((x) => x.ok === null).length;
console.log((failed ? `\n${failed} of ${results.length - skipped} H-O3 checks failed` : `\nok: all ${results.length - skipped} H-O3 checks pass`) + (skipped ? `; ${skipped} skipped (pending fixtures)` : ''));
const out = arg('--out'); if (out) writeFileSync(out, JSON.stringify({ chromium: browser.version(), results }, null, 2) + '\n');
process.exitCode = failed ? 1 : 0;
