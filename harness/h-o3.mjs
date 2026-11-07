// H-O3 (SDD v1.2 project mode, prop-005 §1–§6, M3-1, M3-2, M3-4, M3-5 D2, M3-7): Playwright driving the built page
// in Chromium on a project folder. Written from prop-005 and harness/UI-CONTRACT.md; it shares no code with the page.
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
const REMOVE_TEXT = 'This discards the prompts, replies and check reports of this session. The SDD keeps only their hashes.';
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
  const s = {
    p, requests, settle,
    async openFolder() { await button('Open project folder').click(); await p.locator('[data-testid="project-open"], [data-testid="not-a-project"]').first().waitFor(); },
    async makeProject(name) { await p.getByLabel('Project name').fill(name); await button('Make this folder a project').click(); await p.locator('[data-testid="project-open"]').waitFor(); },
    async addSchema(file) { await p.setInputFiles('input[aria-label="Add schema to project"]', file); await p.locator('[data-testid="inputs"] li').first().waitFor(); await settle(); },
    async start() { await p.locator('[data-testid="inputs"] li button').first().click(); await p.locator('[data-testid="current-session"]').waitFor(); await settle(); },
    async build() { await button('Build prompt').click(); await settle(); },
    async copy() {
      await p.locator('[data-testid="batch"] button').first().click(); await settle();
      return p.evaluate(() => navigator.clipboard.readText());
    },
    async paste(text) { await p.getByLabel('Paste reply').fill(text); await button('Check reply').click(); await settle(); },
    async name(n) { await p.getByLabel('Your name').fill(n); await settle(); },
    async accept(k) { await p.locator(`[data-testid="item"][data-key="${k}"]`).getByRole('button', { name: 'Accept', exact: true }).click(); await settle(); },
    decision: (k) => p.locator(`[data-testid="item"][data-key="${k}"] [data-testid="decision"]`).innerText(),
    workStatus: () => p.locator('[data-testid="work-status"]').innerText(),
    async waitSaved() { await p.waitForFunction(() => /^Work saved/.test(document.querySelector('[data-testid="work-status"]')?.textContent ?? '')); },
    async save() { await button('Save SDD to project').click(); },
    message: () => p.locator('[data-testid="message"]').innerText(),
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

await scene('M3-1/M3-2: make a project, add a schema, build an SDD and save it to the project (3 files, offline)', async () => {
  const c = await computer(); const s = await page(c);
  await s.openFolder();
  const notProject = await s.p.locator('[data-testid="not-a-project"]').count();
  await s.makeProject('M3 demo');
  await s.addSchema(F('minimal-organization.json'));
  const inputs = await s.p.locator('[data-testid="inputs"] li [data-quoted]').allInnerTexts();
  await s.start();
  const prompt = await relay(s);
  await s.waitSaved();
  await s.save();
  await s.p.waitForFunction(() => /^Saved to the project: sdd\//.test(document.querySelector('[data-testid="message"]')?.textContent ?? ''));
  const msg = await s.message();
  const sddPath = msg.replace('Saved to the project: ', '').trim();
  const sdd = await s.readFile(sddPath);
  const record = JSON.parse(await s.readFile(`${sddPath}.record.jsonld`));
  const revisions = await s.list('sdd/revisions');
  const stage = await s.p.locator('[data-testid="stage"][data-stage="sdd"]').innerText();
  const r = all(eq(notProject, 1, 'an empty folder is offered "Make this folder a project"'),
    eq(inputs.length === 1 && inputs[0].startsWith('source/schema-'), true, `inputs ${inputs}`),
    eq(prompt, rd(W('minimal/prompt.txt')), 'the prompt is the governed prompt'),
    sddMatchesWitness(sdd),
    eq([record.kind, record.generation, record.producedBy.tool, record.producedBy.version, record.inputs.map((i) => [i.role, i.relation, i.path])], ['sdd', 'assisted', 'sdd', '1.2.0', [['structure', 'dependency', inputs[0]]]], 'record'),
    eq(revisions.length, 1, 'one revision'), eq(stage, 'sdd ok · 1 head(s)', 'stage line after the save'),
    eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

await scene('M3-4: the page is closed mid-session; reopening the folder resumes it with every decision', async () => {
  const c = await computer(); let s = await page(c);
  await s.openFolder(); await s.makeProject('M3 resume');
  await s.addSchema(F('minimal-organization.json'));
  await s.start(); await s.build(); await s.copy();
  await s.paste(rd(W('minimal/proposal-pasted.txt'))); await s.name(BY);
  await s.accept(KEYS[0]); await s.accept(KEYS[1]);
  await s.waitSaved();
  await s.p.close();
  s = await page(c);
  await s.openFolder();
  const sessions = await s.p.locator('[data-testid="session"]').count();
  await s.p.getByRole('button', { name: 'Resume', exact: true }).click();
  await s.p.locator('[data-testid="current-session"]').waitFor(); await s.settle();
  const decisions = []; for (const k of KEYS) decisions.push((await s.decision(k)).trim());
  const name = await s.p.getByLabel('Your name').inputValue();
  await s.accept(KEYS[2]); await s.waitSaved();
  await s.save();
  await s.p.waitForFunction(() => /^Saved to the project: sdd\//.test(document.querySelector('[data-testid="message"]')?.textContent ?? ''));
  const sdd = await s.readFile((await s.message()).replace('Saved to the project: ', '').trim());
  const r = all(eq(sessions, 1, 'sessions listed'), eq(decisions, [`Accepted by ${BY}`, `Accepted by ${BY}`, ''], 'decisions after resuming'),
    eq(name, BY, 'the name typed in the session'), sddMatchesWitness(sdd), eq(s.requests, [], 'requests after load'));
  await c.close(); return r;
});

await scene('M3-5 D2: a newer SDD saved from another page is never superseded without a confirmation naming it', async () => {
  const c = await computer(); const a = await page(c);
  await a.openFolder(); await a.makeProject('M3 heads');
  await a.addSchema(F('minimal-organization.json'));
  await a.start(); await relay(a); await a.waitSaved();
  const b = await page(c); // another tab on the same folder
  await b.openFolder(); await b.start(); await relay(b); await b.waitSaved();
  await b.save();
  await b.p.waitForFunction(() => /^Saved to the project: sdd\//.test(document.querySelector('[data-testid="message"]')?.textContent ?? ''));
  const theirs = (await b.message()).replace('Saved to the project: ', '').trim();
  await a.save();
  const dialog = a.p.locator('[data-testid="dialog-heads"]');
  await dialog.waitFor();
  const text = await dialog.innerText();
  const before = await a.list('sdd/revisions');
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click(); await a.settle();
  const afterCancel = await a.list('sdd/revisions');
  await a.save(); await a.p.locator('[data-testid="dialog-heads"]').getByRole('button', { name: 'Save anyway', exact: true }).click();
  await a.p.waitForFunction(() => /^Saved to the project: sdd\//.test(document.querySelector('[data-testid="message"]')?.textContent ?? ''));
  const after = await a.list('sdd/revisions');
  const r = all(eq(text.includes(theirs), true, `the dialog names ${theirs}: ${text}`), eq(afterCancel, before, 'cancel wrote nothing'),
    eq(after.length, before.length + 1, 'confirmed save wrote one revision'), eq([a.requests, b.requests], [[], []], 'requests after load'));
  await c.close(); return r;
});

await scene('§3.1: a saved session stays until removed, and removing it says what it discards', async () => {
  const c = await computer(); const s = await page(c);
  await s.openFolder(); await s.makeProject('M3 remove');
  await s.addSchema(F('minimal-organization.json'));
  await s.start(); await relay(s); await s.waitSaved();
  await s.save();
  await s.p.waitForFunction(() => /^Saved to the project: sdd\//.test(document.querySelector('[data-testid="message"]')?.textContent ?? ''));
  const kept = await s.list('sdd/work');
  const sessionText = await s.p.locator('[data-testid="session"]').innerText();
  await s.p.getByRole('button', { name: 'Remove session', exact: true }).click();
  const dialog = s.p.locator('[data-testid="dialog-remove"]'); await dialog.waitFor();
  const text = (await dialog.locator('p').innerText()).trim();
  await dialog.getByRole('button', { name: 'Remove', exact: true }).click();
  await s.p.waitForFunction(() => document.querySelectorAll('[data-testid="session"]').length === 0);
  const r = all(eq(kept.length, 1, 'kept after the save'), eq(sessionText.startsWith('Saved to the project'), true, sessionText),
    eq(text, REMOVE_TEXT, 'the removal text'), eq(await s.list('sdd/work'), [], 'removed'));
  await c.close(); return r;
});

await scene('M3-7: with no folder access the page says so and the single-file fallback works', async () => {
  const c = await computer({ folderAccess: false }); const s = await page(c);
  const banner = (await s.p.locator('[data-testid="no-folder-access"]').innerText()).trim();
  const openVisible = await s.p.locator('input[aria-label="Open schema"]').isVisible();
  const saveLabel = (await s.p.locator('#save').innerText()).trim();
  const r = all(eq(banner, NO_API, 'banner'), eq(openVisible, true, 'Open schema shown'), eq(saveLabel, 'Save SDD', 'save button'),
    eq(await s.p.getByRole('button', { name: 'Open project folder' }).count(), 0, 'no folder button'));
  await c.close(); return r;
});

await browser.close(); server.close();
const failed = results.filter((x) => !x.ok).length;
console.log(failed ? `\n${failed} of ${results.length} H-O3 checks failed` : `\nok: all ${results.length} H-O3 checks pass`);
const out = arg('--out'); if (out) writeFileSync(out, JSON.stringify({ chromium: browser.version(), results }, null, 2) + '\n');
process.exitCode = failed ? 1 : 0;
