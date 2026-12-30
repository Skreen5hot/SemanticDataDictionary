// H-O1 (SDD-operator §4): Playwright driving the built page in Chromium. Written from the operator spec's scenes
// (§13) and harness/UI-CONTRACT.md only; it shares no code with the page. The page loads, then the context goes
// offline and every request is logged. Clipboard read is enabled; downloads are intercepted.
//
//   node harness/h-o1.mjs                      serve dist/ on 127.0.0.1 (as Pages would), run every scene
//   node harness/h-o1.mjs --url <https://…/>   run every scene against a published page (e.g. GitHub Pages)
//   options: --out <results.json>  --headed  --dist <dir> (serve another build, e.g. a mutant)  --only <regex> (scene ids)
// SDD-operator v0.10 (prop-009): scenes W-PRO1-Δ9 to Δ13 and a CV-O2 stale-prompts check; revised on the registrar's rc.3
// review, W-PRO1-Δ14 and Δ15 (CV-O3: the SDD records the decisions held, over two replies); revised again on the
// registrar's rc.3 UX review, W-PRO1-Δ16 (a refused save explained) and Δ17 (Reconsider explained). A scene whose SDD v0.8.1
// fixture is not issued yet is reported SKIP (pending) and does not fail the run.
// E-O1 (file:// saved copy, offline throughout), E-O2 (paste-to-rows timer) and E-O3 (payload) run in every mode
// where they apply. Results, with the measured environment, go to --out.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname, extname, resolve } from 'node:path';
import { tmpdir, cpus, totalmem, release, platform, arch } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Assignment, toPaste } from './props/proposal.mjs';
// v1.0: replies are proposal v3 (things first); the judge's G4 generator writes the correct reply for a prompt's text.
import { correctProposal as g4Proposal } from './props/g4.mjs';
// A correct v1.0 reply with no thing classed as information content (so no Confirm assessed act is needed to save).
const correctProposal = (prompt, asg) => g4Proposal(prompt, new Assignment(asg.seed, { iceReferentRate: 0 }), { iceThingRate: 0 });
import { exportJudged } from './relay-material.mjs';
import { label as termLabel, jsOrder } from '../tools/lib/things-spec.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const DIST = arg('--dist') ? resolve(arg('--dist')) : join(ROOT, 'dist');
const ONLY = arg('--only') ? new RegExp(arg('--only')) : null;
const W = (p) => join(ROOT, 'fixtures/witnesses', p);
const F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const NSC = (p) => join(ROOT, 'fixtures/nsc', p);
const rdb = (p) => readFileSync(p);
const rd = (p) => readFileSync(p, 'utf8');
const sha = (b) => createHash('sha256').update(b).digest('hex');
const canon = (v) => JSON.stringify(v, null, 2) + '\n';
const BY = 'Aaron Damiano';
const KEYS = ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'];
const VALIDATED = 'Validated: structure, coverage, terms and categories checked. Meaning not yet reviewed: accept or reject each mapping.';
const REJECTED = (n) => `Rejected: ${n} problem(s). Nothing from this reply can be used.`;
const FORBIDDEN = /\b(correct|approved|accepted|verified)\b/i;
// SDD-operator v0.9 (prop-007 N-4): RV-O1's readiness texts and RV-O4's rows for a Normalized Source Contract.
const READY = 'Ready for execution.';
const NOT_READY = 'Not ready for execution. This does not block review.';
const NO_API = 'This browser cannot open folders: it does not have the File System Access API (Chrome and Edge on a computer have it). A tool such as SDD can still open and save single files instead of a project folder.';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
// RV-O1 for a contract: `{t} entit{y|ies} · {a} attribute{s} · {r} reference{s} · {f} flag{s}`, every count from the
// inventory. Reading (recorded): {a} counts slots of kind `attribute`, {r} the other slots of the attributes array; the
// fixtures used here have no reference or containment slot, so the reading is not load-bearing.
const contractSummary = (inv) => `${plural(inv.objectTypes.length, 'entity', 'entities')} · ${plural(inv.attributes.filter((a) => a.kind === 'attribute').length, 'attribute', 'attributes')} · ${plural(inv.attributes.filter((a) => a.kind !== 'attribute').length, 'reference', 'references')} · ${plural(inv.flags.length, 'flag', 'flags')}`;
const findings = (inv) => inv.flags.filter((f) => f.code === 'FL-NSC-FINDING');
// RV-O4 (v0.9), every part from the inventory witness: an admitted contract's findings and a refused contract's errors.
const findingRow = (f) => norm(`FL-NSC-FINDING · ${f.key ?? '—'} · ${f.nscCode} · ${f.path ?? '—'} · R-S30 — ${f.class}: ${f.message}`);
const refusalRow = (e) => norm(`E-SRC-NSC-INVALID · — · ${e.nscCode} · ${e.path ?? '—'} · R-S25 — ${e.class}: ${e.message}`);
// The parts RV-O4 copies from the inventory, each of which must be a quoted element of its row.
const quotedParts = (x) => [x.key, x.nscCode, x.path, x.class, x.message].filter((v) => v != null);
const norm = (t) => t.replace(/\s+/g, ' ').trim();

const results = [];
const timings = {};
const rec = (id, ok, detail = '') => { results.push({ id, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${detail && !ok ? ': ' + detail : ''}`); };
const skipRec = (id, why) => { results.push({ id, ok: null, detail: why }); console.log(`SKIP  ${id}: ${why}`); };
// Task J: a step that reaches a case the text leaves open, or a step the text cannot be followed at, is counted apart:
// neither a pass nor a fail (the brief: "Judge no open case. Count anything that reaches one apart.").
const apartRec = (id, why) => { results.push({ id, ok: null, apart: true, detail: why }); console.log(`APART ${id}: ${why}`); };
const all = (...xs) => { for (const x of xs) if (x !== true) return x; return true; };
const eq = (a, b, what) => (JSON.stringify(a) === JSON.stringify(b) ? true : `${what}: got ${JSON.stringify(a)?.slice(0, 300)}, want ${JSON.stringify(b)?.slice(0, 300)}`);
const bytesEq = (got, want, what) => { if (Buffer.compare(got, want) === 0) return true; let i = 0; while (i < got.length && got[i] === want[i]) i++; return `${what}: differs at byte ${i} (got ${got.length} bytes, want ${want.length}): got ${JSON.stringify(got.subarray(i, i + 40).toString())}, want ${JSON.stringify(want.subarray(i, i + 40).toString())}`; };

// ---------- serving ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.jsonld': 'application/ld+json', '.json': 'application/json', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css' };
function serve() {
  return new Promise((res) => {
    const s = createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
      const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f));
    }).listen(0, '127.0.0.1', () => res(s));
  });
}

// ---------- session ----------
let browser, BASE;
async function session({ url = BASE, offlineFromStart = false } = {}) {
  const context = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  // SDD-operator v0.7 (ADR-010): where the browser can open folders the page works on a project folder; where it
  // cannot, it opens and saves single files. These scenes are the single-file ones, so they run with folder access
  // absent. Project mode has its own scenes (harness/h-o3.mjs).
  await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
  const page = await context.newPage();
  const requests = []; let loaded = false;
  page.on('request', (r) => { const u = r.url(); if (loaded && !/^(blob|data):/.test(u)) requests.push(u); });
  page.on('dialog', (d) => d.dismiss());
  if (offlineFromStart) await context.setOffline(true);
  await page.goto(url, { waitUntil: 'load' });
  await context.setOffline(true); loaded = true;
  const t0 = Date.now();
  const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
  // A file input is read asynchronously: wait until the page has taken the file (it empties the input once read, then
  // renders) before settling, so a scene never reads the page from before the file arrived.
  const taken = (sel) => page.waitForFunction((x) => document.querySelector(x).value === '', sel).then(settle);
  const s = {
    page, context, requests, t0, settle,
    close: () => context.close(),
    async openSchema(file, name) { await page.setInputFiles('input[aria-label="Open schema"]', typeof file === 'string' ? file : { name: name || 'schema.json', mimeType: 'application/json', buffer: file }); await taken('input[aria-label="Open schema"]'); },
    async openPrevious(file, name) { await page.setInputFiles('input[aria-label="Open previous SDD"]', typeof file === 'string' ? file : { name: name || 'previous.jsonld', mimeType: 'application/ld+json', buffer: file }); await taken('input[aria-label="Open previous SDD"]'); },
    async build(budget) { if (budget) await page.getByLabel('Budget (bytes)').fill(String(budget)); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle(); },
    batches: () => page.locator('[data-testid="batch"]'),
    async copy(i = 0, name = 'Copy prompt') { await page.evaluate(() => navigator.clipboard.writeText('')); await s.batches().nth(i).getByRole('button', { name, exact: true }).click(); await page.waitForFunction(() => navigator.clipboard.readText().then((t) => t.length > 0)); return Buffer.from(await page.evaluate(() => navigator.clipboard.readText()), 'utf8'); },
    async paste(text) { await page.getByLabel('Paste reply').fill(text); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); await page.locator('[data-testid="status"]').waitFor(); },
    status: async () => (await page.locator('[data-testid="status"]').innerText()).trim(),
    // Task R (SDD-operator §13 preamble and PR-O5(b) as clarified 2026-12-18, UAT-1): "A count of rows in a scene counts the
    // check report's rows (PR-O5(b)), not the save check's, unless it says so"; a save-check row carries `data-save-check`
    // (UI-CONTRACT "A row of the save check"). The scenes that read every row compare them with a check report's rows.
    rows: async () => (await page.locator('[data-testid="problem-row"]:not([data-save-check])').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()),
    async name(n) { await page.getByLabel('Your name').fill(n); },
    nameValue: () => page.getByLabel('Your name').inputValue(),
    item: (key) => page.locator(`[data-testid="item"][data-key="${key}"]`),
    async accept(key) { await s.item(key).getByRole('button', { name: 'Accept', exact: true }).click(); await settle(); },
    async reject(key) { await s.item(key).getByRole('button', { name: 'Reject', exact: true }).click(); await settle(); },
    decision: async (key) => (await s.item(key).locator('[data-testid="decision"]').innerText()).trim(),
    decisions: async () => Promise.all(KEYS.map((k) => s.decision(k))),
    async save() {
      const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save SDD', exact: true }).click()]);
      const name = dl.suggestedFilename(); const bytes = readFileSync(await dl.path());
      return { name, bytes, json: JSON.parse(bytes.toString('utf8')) };
    },
    async scanOutsideQuoted() {
      return page.evaluate((src) => {
        const re = new RegExp(src, 'i'); const hits = [];
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const el = n.parentElement; if (!el || el.closest('[data-quoted], script, style, textarea')) continue;
          const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          if (re.test(n.nodeValue)) hits.push(n.nodeValue.trim().slice(0, 80));
        }
        return hits;
      }, FORBIDDEN.source);
    },
    // ----- v0.9 (prop-007 N-4): what a contract shows, read from the visible DOM only -----
    /** The summary, the readiness texts and the rows under the heading `heading` (rows: problem-row, flag or finding
     *  elements after the heading in document order and before the next heading element; the innermost of nested ones). */
    contractView: (heading) => page.evaluate(({ heading, READY, NOT_READY }) => {
      const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
      const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
      const all = [...document.body.querySelectorAll('*')].filter(vis);
      const leaves = (xs) => xs.filter((e) => !xs.some((o) => o !== e && e.contains(o)));
      const exact = (t) => leaves(all.filter((e) => norm(e.innerText) === t));
      const after = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      const summary = [...document.querySelectorAll('[data-testid="summary"]')].filter(vis).map((e) => norm(e.innerText));
      const h = heading ? exact(heading)[0] || null : null;
      let rows = null;
      if (h) {
        const isHeading = (e) => /^H[1-6]$/.test(e.tagName) || e.getAttribute('role') === 'heading';
        const next = all.find((e) => e !== h && !h.contains(e) && !e.contains(h) && isHeading(e) && after(h, e));
        const cands = [...document.querySelectorAll('[data-testid="problem-row"],[data-testid="flag"],[data-testid="finding"]')].filter(vis)
          .filter((e) => after(h, e) && (!next || after(e, next)));
        rows = leaves(cands).map((e) => ({ text: norm(e.innerText), quoted: [...e.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)) }));
      }
      const body = document.body.innerText;
      const headings = all.filter((e) => /^Contract findings \(\d+\)$/.test(norm(e.innerText))).length;
      return { summary, heading: !!h, anyFindingsHeading: headings > 0, ready: exact(READY).length, notReady: exact(NOT_READY).length, bodyReady: body.includes(READY), bodyNotReady: body.includes(NOT_READY), rows };
    }, { heading, READY, NOT_READY }),
    /** The innermost visible element whose text starts with `prefix`: its text and its quoted parts. */
    line: (prefix) => page.evaluate((prefix) => {
      const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
      const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
      const xs = [...document.body.querySelectorAll('*')].filter(vis).filter((e) => norm(e.innerText).startsWith(prefix));
      const leaf = xs.filter((e) => !xs.some((o) => o !== e && e.contains(o)));
      return leaf.map((e) => ({ text: norm(e.innerText), quoted: [...e.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)) }));
    }, prefix),
    /** Whether a visible element's whole text is exactly `t`. */
    shows: (t) => page.evaluate((t) => {
      const norm = (x) => (x || '').replace(/\s+/g, ' ').trim();
      const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
      return [...document.body.querySelectorAll('*')].some((e) => vis(e) && norm(e.innerText) === t);
    }, t),
    /** Every visible control by its accessible name (digits as N), `enabled`, `disabled` or `mixed` (same name, both). */
    controls: () => page.evaluate(() => {
      const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
      const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
      const out = {};
      for (const e of document.querySelectorAll('button, input, textarea, select')) {
        if (!vis(e)) continue;
        const name = norm(e.getAttribute('aria-label') || (e.tagName === 'BUTTON' ? e.innerText : e.labels?.[0]?.innerText) || '').replace(/\d+/g, 'N');
        if (!name) continue;
        const st = e.disabled ? 'disabled' : 'enabled';
        out[name] = out[name] && out[name] !== st ? 'mixed' : st;
      }
      return out;
    }),
    itemKeys: () => page.locator('[data-testid="item"]').evaluateAll((els) => [...new Set(els.map((e) => e.dataset.key))]),
    // ----- v0.10 (prop-009, UI-CONTRACT v0.10 rows) -----
    async reconsider(key) { const b = s.item(key).first().getByRole('button', { name: 'Reconsider', exact: true }); if (!(await b.count())) throw new Error(`no Reconsider button on ${key}`); await b.click(); await settle(); },
    async keep(key) { const b = s.item(key).first().getByRole('button', { name: 'Keep as carried', exact: true }); if (!(await b.count())) throw new Error(`no Keep as carried button on ${key}`); await b.click(); await settle(); },
    async clear(key) { const b = s.item(key).first().getByRole('button', { name: 'Clear decision', exact: true }); if (!(await b.count())) throw new Error(`no Clear decision button on ${key}`); await b.click(); await settle(); },
    /** Save SDD when no download is expected: the download, if one comes within 2 s, else null. */
    async saveNone() { let got = null; const h = (d) => { got = d; }; page.on('download', h); await page.getByRole('button', { name: 'Save SDD', exact: true }).click(); await settle(); await page.waitForTimeout(2000); page.off('download', h); return got; },
    async download(button) { const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: button, exact: true }).click()]); return { name: dl.suggestedFilename(), bytes: readFileSync(await dl.path()) }; },
    // ----- v1.0 (prop-008; UI-CONTRACT "Things, acts on things and the v1.0 page") -----
    thing: (id) => page.locator(`[data-testid="things"] [data-testid="thing"][data-thing="${id}"]`),
    async thingButton(id, name) { const b = s.thing(id).first().getByRole('button', { name, exact: true }); if (!(await b.count())) throw new Error(`no ${name} button on thing ${id}`); await b.first().click(); await settle(); },
    confirmAssessed: (id) => s.thingButton(id, 'Confirm assessed'),
    rejectThing: (id) => s.thingButton(id, 'Reject thing'),
    async choose(key, curie) { await s.item(key).first().locator('select[aria-label="Relation"]').selectOption(curie); await settle(); },
    async bulkAccept(n) { await page.getByRole('button', { name: `Accept all ${n} validated`, exact: true }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click(); await settle(); },
  };
  return s;
}
// PR-O7(c) and W-PRO7-N's "every control of W-JO1 steps 2–6 is enabled as for a Jira schema": the relay of W-JO1
// steps 1–6 through the page, recording every visible control's state after each step.
const RELAY_REQUIRED = { opened: ['Build prompt'], built: ['Copy prompt'], copied: ['Paste reply', 'Check reply'], named: ['Your name', 'Accept', 'Reject', 'Accept all N validated'], accepted: ['Save SDD'] };
async function relaySteps(s, schema, replyFor, onOpen) {
  const st = {};
  await s.openSchema(schema); const opened = onOpen ? await onOpen() : null; st.opened = await s.controls();
  await s.build(); st.built = await s.controls();
  const labels = await s.batches().allInnerTexts();
  const clip = await s.copy(0); st.copied = await s.controls();
  await s.paste(replyFor(clip.toString('utf8'))); const status = await s.status(); st.pasted = await s.controls();
  const keys = await s.itemKeys(); const before = await Promise.all(keys.map((k) => s.decision(k)));
  await s.name(BY); st.named = await s.controls();
  for (const k of keys) await s.accept(k);
  st.accepted = await s.controls();
  const decisions = await Promise.all(keys.map((k) => s.decision(k)));
  const saved = await s.save();
  return { st, opened, labels, clip, status, keys, before, decisions, saved };
}
function sameControls(ref, got, what) {
  for (const [step, req] of Object.entries(RELAY_REQUIRED)) for (const n of req) if (got.st[step]?.[n] !== 'enabled') return `${what}: after step "${step}" the control "${n}" is ${got.st[step]?.[n] ?? 'absent'} (PR-O7(c))`;
  for (const step of Object.keys(ref.st)) for (const [n, v] of Object.entries(ref.st[step])) if (n in got.st[step] && got.st[step][n] !== v) return `${what}: after step "${step}" the control "${n}" is ${got.st[step][n]}, for a Jira schema ${v} (PR-O7(c))`;
  return true;
}
/** RV-O1's summary and readiness for a contract, RV-O4's finding rows under `Contract findings ({n})` (W-PRO7-N). */
function contractShown(v, inv, what) {
  const line = contractSummary(inv); const ready = inv.source.readiness === 'ready';
  const want = ready ? READY : NOT_READY, other = ready ? NOT_READY : READY;
  const fs = findings(inv);
  const rowsWant = fs.map(findingRow).sort(); const rowsGot = (v.rows || []).map((r) => r.text).sort();
  const quotedOk = (v.rows || []).every((r) => { const f = fs.find((x) => findingRow(x) === r.text); return !f || quotedParts(f).every((p) => r.quoted.includes(p)); });
  return all(eq(v.summary.length, 1, `${what}: one summary`),
    v.summary[0] === line || v.summary[0] === `${line} ${want}` ? true : `${what}: summary reads ${JSON.stringify(v.summary[0])}, want ${JSON.stringify(line)} (RV-O1)`,
    v.summary[0] === `${line} ${want}` || (ready ? v.ready : v.notReady) > 0 ? true : `${what}: the readiness text ${JSON.stringify(want)} is not shown (RV-O1)`,
    (ready ? v.bodyNotReady : v.bodyReady) ? `${what}: the other readiness text ${JSON.stringify(other)} is shown` : true,
    v.heading ? true : `${what}: no heading ${JSON.stringify(`Contract findings (${fs.length})`)} (RV-O1)`,
    eq(rowsGot, rowsWant, `${what}: the rows under Contract findings (${fs.length}) (RV-O4, every part from the inventory)`),
    quotedOk ? true : `${what}: a finding row does not render key, nscCode, path, class and message as quoted elements (RV-O4)`);
}
// A saved SDD: canonical bytes; every acceptance.at made in this session is ISO-8601 UTC within the session window
// (then masked to the witness value); everything else must equal the expected SDD byte for byte.
function sddEquals(saved, expectedPath, s, edit) {
  if (canon(saved.json) !== saved.bytes.toString('utf8')) return 'download is not canonical JSON (R-S1)';
  if (!/^sdd-\d{8}T\d{6}Z\.jsonld$/.test(saved.name)) return `download name ${saved.name} does not match sdd-YYYYMMDDTHHMMSSZ.jsonld`;
  const n = saved.name.slice(4, 19); const ts = Date.parse(`${n.slice(0, 4)}-${n.slice(4, 6)}-${n.slice(6, 8)}T${n.slice(9, 11)}:${n.slice(11, 13)}:${n.slice(13, 15)}Z`);
  if (!(ts >= s.t0 - 5000 && ts <= Date.now() + 5000)) return `download timestamp ${saved.name} not within the session`;
  const want = JSON.parse(rd(expectedPath)); if (edit) edit(want);
  const got = JSON.parse(JSON.stringify(saved.json));
  for (const m of got.mappings || []) {
    const at = m.acceptance?.at; const w = (want.mappings || []).find((x) => x.key === m.key);
    if (!w || !w.acceptance || at === w.acceptance.at) continue;
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(at || '')) return `${m.key}: acceptance.at ${at} malformed`;
    const ms = Date.parse(at); if (ms < s.t0 - 5000 || ms > Date.now() + 5000) return `${m.key}: acceptance.at ${at} not set during this session`;
    m.acceptance.at = w.acceptance.at;
  }
  // v1.0 (SDD v4): a thing's acceptance.at and confirmation.at are times of this session's acts too (same rule)
  for (const t of got.things || []) {
    const w = (want.things || []).find((x) => x.key === t.key); if (!w) continue;
    for (const f of ['acceptance', 'confirmation']) {
      const at = t[f]?.at; if (!w[f] || !t[f] || at === w[f].at) continue;
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(at || '')) return `thing ${t.key}: ${f}.at ${at} malformed`;
      const ms = Date.parse(at); if (ms < s.t0 - 5000 || ms > Date.now() + 5000) return `thing ${t.key}: ${f}.at ${at} not set during this session`;
      t[f].at = w[f].at;
    }
  }
  return canon(got) === canon(want) ? true : bytesEq(Buffer.from(canon(got)), Buffer.from(canon(want)), `SDD vs ${expectedPath.replace(ROOT, '')}`);
}
async function scene(id, fn, opts) {
  if (ONLY && !ONLY.test(id)) return;
  let s;
  try {
    s = await session(opts);
    // W-PRJ-Δ4 (v0.8): every H-O1 scene runs with no folder access; the page must say so (the EPS module's text).
    const banner = s.page.locator('[data-testid="no-folder-access"]');
    const mode = (await banner.count()) && (await banner.isVisible()) && norm(await banner.innerText()) === NO_API ? true : 'W-PRJ-Δ4: the page does not show the no-folder-access text, so this scene is not in that mode';
    const r = all(mode, await fn(s)); rec(id, r === true, r === true ? '' : r);
  }
  catch (e) { const w = e.message.split('\n').find((l) => /waiting for /.test(l)); rec(id, false, 'error: ' + e.message.split('\n')[0] + (w ? ` (${w.replace(/\x1b\[[0-9;]*m/g, '').trim().replace(/^- /, '')})` : '')); } // Task Z: the locator awaited, when Playwright names one
  finally { if (s) { if (s.requests.length) rec(`${id}: request log after load is []`, false, s.requests.join(', ')); await s.close(); } }
}
const pasted = rd(W('minimal/proposal-pasted.txt'));
const replyObj = () => JSON.parse(pasted.slice(pasted.indexOf('{'), pasted.lastIndexOf('}') + 1));
const asReply = (o) => '```json\n' + JSON.stringify(o, null, 2) + '\n```\n';
async function jo1to3(s) { await s.openSchema(F('minimal-organization.json')); await s.build(); return s.copy(0); }
async function jo1to5(s) { await jo1to3(s); await s.paste(pasted); await s.name(BY); for (const k of KEYS) await s.accept(k); }

// ----- v0.10 (prop-009) helpers -----
const RECONSIDERING = (n) => `Reconsidering. The acceptance by ${n} from the previous SDD is what will be saved unless you decide again.`;
const CARRIED = (n) => `Carried. The acceptance by ${n} from the previous SDD is what will be saved.`;
const STALE = 'The prompts no longer cover every open item. Build them again.';
const WITHDRAWN = 'The SDD does not record withdrawals. Keep the review details: Export review details.';
// Task F (Q-D3 A; CV-O2 as revised 2026-12-14: "While Your name is empty, Accept, Reject, … Confirm assessed, …, Split…
// and Reject thing are disabled", each described by the name-required text; W-PRO1-Δ28): such a control is still shown.
// A scene issued before the ruling that says a control "shows" before a name is typed is met by the control enabled,
// or disabled and described by the name-required text; `buttons` alone (enabled) was the reading before the gate.
const shows = (x, b) => !!x && (x.buttons.includes(b) || (x.gated || []).includes(b));
// Task J (the registrar's review of c9204a6, §5, the loose scene texts restated): a control is absent, present and
// disabled, or present and enabled. `ctl` reads it from an itemState; `ctlIs` judges it; for a disabled control the
// scenes that say why (Your name empty) also require the name-required description (`gated`).
const ctl = (x, b) => (!x ? 'absent' : x.buttons.includes(b) ? 'enabled' : (x.disabledAll || []).includes(b) ? 'disabled' : 'absent');
const ctlIs = (x, b, want, what) => { const got = ctl(x, b); if (got !== want) return `${what}: ${b} is ${got === 'absent' ? 'absent' : 'present and ' + got}, want ${want === 'absent' ? 'absent' : 'present and ' + want} (restated 2026-12-14, §5)`;
  return want === 'disabled' && x.gatedNeeded && !(x.gated || []).includes(b) ? `${what}: ${b} is disabled but not described by the name-required text` : true; };
const gatedIs = (x, b, what) => all(ctlIs(x, b, 'disabled', what), (x.gated || []).includes(b) ? true : `${what}: ${b} is disabled but not described by CV-O2's name-required text`);
/** A page-level control by its exact accessible name, within `scope` (default the page): absent, disabled or enabled. */
const ctlOf = (s, name, scope) => (scope || s.page).getByRole('button', { name, exact: true }).evaluateAll((bs) => {
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const v = bs.filter(vis); if (!v.length) return 'absent'; const st = [...new Set(v.map((b) => (b.disabled ? 'disabled' : 'enabled')))]; return st.length === 1 ? st[0] : 'mixed'; });
/** One item as shown: decision text, its quoted parts, visible button names, data-reconsidered, the undecided marker,
 *  the text of its "From the LLM's reply" region and its problem rows. */
const itemState = (s, key) => s.item(key).first().evaluate((it) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
  const d = it.querySelector('[data-testid="decision"]'); const u = it.querySelector('[data-testid="undecided"]');
  return { key: it.dataset.key, dec: norm(d?.textContent), quoted: d ? [...d.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)) : [],
    buttons: [...it.querySelectorAll('button')].filter((b) => vis(b) && !b.disabled).map((b) => norm(b.textContent)),
    gated: [...it.querySelectorAll('button')].filter((b) => vis(b) && b.disabled && (b.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)).some((e) => e && e.matches('[data-testid="name-required"]'))).map((b) => norm(b.textContent)), disabledAll: [...it.querySelectorAll('button')].filter((b) => vis(b) && b.disabled).map((b) => norm(b.textContent)), reconsidered: it.hasAttribute('data-reconsidered'),
    undecided: u ? norm(u.textContent) : null, reply: norm([...it.querySelectorAll('[aria-label="From the LLM\'s reply"]')].map((r) => r.textContent).join(' ')),
    rows: [...it.querySelectorAll('[data-testid="problem-row"]')].map((r) => norm(r.textContent)) };
});
const reconsidering = (x, by, what) => all(eq(x.dec, RECONSIDERING(by), `${what}: decision text`), x.quoted.includes(by) ? true : `${what}: {name} is not a quoted element: ${JSON.stringify(x.quoted)}`,
  x.reconsidered ? true : `${what}: no data-reconsidered`, x.buttons.includes('Keep as carried') ? true : `${what}: no Keep as carried: ${JSON.stringify(x.buttons)}`);
const bulkLabels = (s) => s.page.getByRole('button', { name: /^Accept all \d+ validated$/ }).allInnerTexts().then((xs) => xs.map(norm));
const savedName = (saved) => (/^sdd-\d{8}T\d{6}Z\.jsonld$/.test(saved.name) ? true : `download name ${saved.name}`);
/** W-PRO1-Δ9's opening: the previous SDD, the schema, Reconsider Name, Build prompt, copy, paste minimal/proposal-name.txt. */
async function reconsiderName(s) {
  await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization.json'));
  await s.reconsider(KEYS[1]); await s.build(); const clip = await s.copy(0); const paste = rd(W('minimal/proposal-name.txt')); await s.paste(paste);
  return { clip, paste };
}
// ----- W-PRO1-Δ14 / Δ15 (v0.10 revised, rc.3 review) -----
const PERSON = { type: 'ot:Person', manager: 'at:Person/Manager', department: 'at:Person/Department', owner: 'at:Hardware/Owner' };
const PERSON_RECON = [PERSON.type, PERSON.department, PERSON.manager, PERSON.owner];
/** SDD provenance of a reply (R-S18, the SDD schema's provenance fields): from its check report's bytes. */
const provOf = (reportFile) => { const b = rdb(W(reportFile)); const r = JSON.parse(b); return { round: r.round, batch: r.batch, promptSha256: r.promptSha256, proposalSha256: r.proposalSha256, checkReportSha256: sha(b) }; };
/** RV-O4 rows of a report's errors and warnings. */
const reportRows = (reportFile) => { const r = JSON.parse(rd(W(reportFile))); return [...r.errors, ...r.warnings].map((e) => norm(`${e.code} · ${e.key ?? '—'} · ${e.field ?? '—'} · ${e.value ?? '—'} · ${e.rule} — ${e.message}`)); };
const replyOf = (file) => { const t = rd(W(file)); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
/** Click Accept on `key`, recording the wall-clock window of the click (acceptance.at is set at the click, CV-O2). */
async function timedAccept(s, key) { const t0 = Date.now(); await s.accept(key); return { t0, t1: Date.now() }; }
/** W-PRO1-Δ14's session (Δ15 with pasteBBeforeManager): previous full/sdd.jsonld, the full schema, Reconsider ot:Person,
 *  Build prompt, paste reply a, [paste reply b], "Dana" Accept Manager, [paste reply b], "Aaron Damiano" Accept Person,
 *  Save SDD. A pause > 1 s between the two Accepts makes "Manager's `at` the earlier" observable at second precision. */
async function personSession(s, { pasteBBeforeManager, afterManager, afterPerson }) {
  const prev = JSON.parse(rd(W('full/sdd.jsonld')));
  const a = replyOf('full/proposal-person-a.txt'), b = replyOf('full/proposal-person-b.txt');
  const provA = provOf('full/check-report-person-a.jsonld'), provB = provOf('full/check-report-person-b.jsonld');
  await s.openPrevious(W('full/sdd.jsonld')); await s.openSchema(F('synthetic-it-assets.json'));
  const keys = await s.itemKeys();
  await s.reconsider(PERSON.type);
  const recon = []; for (const k of PERSON_RECON) recon.push(await itemState(s, k));
  const others = keys.filter((k) => !PERSON_RECON.includes(k)); const othersDec = []; for (const k of others) othersDec.push(await s.decision(k));
  const personAttrs = prev.mappings.filter((m) => m.kind === 'attribute' && m.source.owner === PERSON.type).map((m) => m.key);
  await s.build(); const n = await s.batches().count(); const clip = await s.copy(0);
  await s.paste(rd(W('full/proposal-person-a.txt'))); const stA = await s.status(); const rowsA = await s.rows();
  let stB = null, rowsB = null;
  const pasteB = async () => { await s.paste(rd(W('full/proposal-person-b.txt'))); stB = await s.status(); rowsB = await s.rows(); };
  if (pasteBBeforeManager) await pasteB();
  await s.name('Dana'); const tm = await timedAccept(s, PERSON.manager);
  const hooks = {}; if (afterManager) hooks.manager = await afterManager(); // Task R, W-PRO1-Δ37 (b): "W-PRO1-Δ14 to its first Accept"
  if (!pasteBBeforeManager) await pasteB();
  await s.page.waitForTimeout(Math.max(0, 1100 - (Date.now() - tm.t1)));
  await s.name(BY); const tp = await timedAccept(s, PERSON.type);
  if (afterPerson) hooks.person = await afterPerson(); // Task R, W-PRO1-Δ37 (b): "after the Accept of ot:Person"
  const dec = { manager: await s.decision(PERSON.manager), person: await s.decision(PERSON.type) };
  const saved = await s.save();
  const common = all(eq(keys.length, prev.mappings.length, 'items'),
    ...recon.map((x, i) => reconsidering(x, BY, PERSON_RECON[i])),
    eq(othersDec.filter((d) => d !== `Accepted by ${BY}`), [], 'no other item is reconsidered (Person\'s attributes included)'),
    personAttrs.every((k) => others.includes(k)) && personAttrs.length > 0 ? true : 'harness: Person\'s attributes are among the other items',
    eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('full/prompt-person.txt')), 'clipboard vs full/prompt-person.txt'),
    eq(stA, VALIDATED, 'status after reply a'), eq(rowsA, reportRows('full/check-report-person-a.jsonld'), 'rows after reply a vs full/check-report-person-a.jsonld (RV-O4)'),
    eq(stB, VALIDATED, 'status after reply b'), eq(rowsB, reportRows('full/check-report-person-b.jsonld'), 'rows after reply b vs full/check-report-person-b.jsonld (RV-O4)'),
    // harness consistency: the reports are those of these replies to this prompt
    eq([sha(rdb(W('full/prompt-person.txt'))), sha(rdb(W('full/proposal-person-a.txt'))), sha(rdb(W('full/proposal-person-b.txt')))], [provA.promptSha256, provA.proposalSha256, provB.proposalSha256], 'harness: report promptSha256 / proposalSha256 vs the fixture bytes'),
    eq(provB.promptSha256, provA.promptSha256, 'harness: both reports answer the same prompt'));
  return { prev, a, b, provA, provB, tm, tp, dec, saved, common, hooks };
}
/** The saved SDD records exactly the decisions held (CV-O3): each acceptance with its own reply's classes, rationale and
 *  provenance and its own Accept's name and time; Manager's `at` earlier than Person's; the other carried mappings
 *  byte-identical to full/sdd.jsonld's; `open` empty. */
function personSaved(r, want) {
  const got = r.saved.json; const ms = got.mappings || [];
  const by = (k) => ms.find((m) => m.key === k);
  const inWindow = (at, w) => { const ms_ = Date.parse(at || ''); return /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(at || '') && ms_ >= Math.floor(w.t0 / 1000) * 1000 && ms_ <= w.t1; };
  const one = (k, w, win, what) => {
    const m = by(k); if (!m) return `${what}: ${k} is not in mappings`;
    const rm = w.reply.mappings.find((x) => x.key === k);
    const fields = ['recordClass', 'referentClass', 'iceClass', 'relation', 'rationale'].filter((f) => f in rm);
    return all(eq(fields.map((f) => m[f]), fields.map((f) => rm[f]), `${what}: ${fields.join(', ')} vs its reply`), eq(m.provenance, w.prov, `${what}: provenance vs its reply's check report`),
      eq([m.acceptance?.decision, m.acceptance?.by], ['accepted', w.by], `${what}: acceptance decision and name`),
      inWindow(m.acceptance?.at, win) ? true : `${what}: acceptance.at ${m.acceptance?.at} is not the time of its Accept (${new Date(win.t0).toISOString()} – ${new Date(win.t1).toISOString()})`);
  };
  const carriedOk = r.prev.mappings.filter((m) => m.key !== PERSON.type && m.key !== PERSON.manager).map((m) => (by(m.key) && canon(by(m.key)) === canon(m) ? null : m.key)).filter(Boolean);
  return all(one(PERSON.manager, want.manager, r.tm, 'Manager'), one(PERSON.type, want.person, r.tp, 'Person'),
    Date.parse(by(PERSON.manager)?.acceptance?.at) < Date.parse(by(PERSON.type)?.acceptance?.at) ? true : `Manager's at ${by(PERSON.manager)?.acceptance?.at} is not earlier than Person's ${by(PERSON.type)?.acceptance?.at}`,
    eq(carriedOk, [], 'carried mappings not byte-identical to full/sdd.jsonld\'s (Department and Hardware/Owner among them)'),
    eq(ms.length, r.prev.mappings.length, 'mapping count'), eq(got.open, [], 'open'));
}
// ----- rc.3 UX review (CV-O2, CV-O3; UI contract rows "Reconsider explained" and "Refused save") -----
const CTX_BUNDLED = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v3.jsonld'; // R-S16: the bundled context (W-PRO2-Δ2; sdd-v3.jsonld from v1.0)
// W-PRO1-Δ16 restated on the registrar's review of the save explanation: the refusal's own message (SDD R-S35, with
// term-list labels), exactly as the scene gives it.
const BLADE_MSG = 'The range of bfo:BFO_0000176 (continuant part of) does not admit ot:Server, whose referentClass is bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again.';
const RECONSIDER_NEXT = 'A reconsidered item needs a new reply before you can decide it again. In 2. Prompt, press Build prompt: it makes a replacement prompt for the reconsidered items. Paste the reply in 3. Reply and press Check reply; then Accept or Reject the item here.';
/** The visible data-testid="reconsider-next" texts, and the last numbered step heading ("<n>. …") before the first. */
const reconsiderNext = (s) => s.page.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const els = [...document.querySelectorAll('[data-testid="reconsider-next"]')].filter(vis);
  let stepText = null;
  if (els[0]) {
    const hs = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')].filter((h) => /^\d+\.\s/.test(norm(h.textContent)) && (h.compareDocumentPosition(els[0]) & Node.DOCUMENT_POSITION_FOLLOWING));
    stepText = hs.length ? norm(hs.at(-1).textContent) : null;
  }
  return { texts: els.map((e) => norm(e.textContent)), stepText, step: stepText && /^4\. Decide\b/.test(stepText) ? '4. Decide' : stepText };
});
/** The visible refused-save notice: its role, its text with the link removed, the link's text, whether the link is the
 *  notice's last text, and whether it sits beside Save SDD (its nearest common ancestor with that button holds no item). */
const refusalState = (s) => s.page.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const rs = [...document.querySelectorAll('[data-testid="save-refusal"]')].filter(vis);
  if (!rs.length) return null;
  const e = rs[0]; const link = e.querySelector('[data-testid="save-refusal-link"]');
  const clone = e.cloneNode(true); clone.querySelector('[data-testid="save-refusal-link"]')?.remove();
  let last = null; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) last = n;
  const save = [...document.querySelectorAll('button')].find((b) => vis(b) && norm(b.textContent) === 'Save SDD');
  let a = e; while (a && save && !a.contains(save)) a = a.parentElement;
  const beside = { save: !!save, ancestor: a ? `${a.tagName.toLowerCase()}${a.id ? '#' + a.id : ''}` : null, items: a ? a.querySelectorAll('[data-testid="item"]').length : null };
  // the reason (UI contract: data-testid="save-refusal-reason", the row's message, quoted) and the notice's box
  const reason = e.querySelector('[data-testid="save-refusal-reason"]');
  const rq = reason ? (reason.closest('[data-quoted]') || reason.querySelector('[data-quoted]')) : null;
  const box = e.getBoundingClientRect();
  return { count: rs.length, role: e.getAttribute('role'), text: norm(clone.textContent), link: link ? norm(link.textContent) : null, linkLast: !!(link && last && link.contains(last)), besideSave: !!save && !!a && beside.items === 0, beside,
    reason: reason ? norm(reason.textContent) : null, reasonQuoted: !!rq && norm(rq.textContent) === norm(reason.textContent),
    rect: { top: Math.round(box.top), bottom: Math.round(box.bottom), left: Math.round(box.left), right: Math.round(box.right) }, vw: innerWidth, vh: innerHeight };
});
/** Whether the item `key` is the focused element and in the viewport. */
const itemPlace = (s, key) => s.page.evaluate((k) => {
  const a = document.activeElement; const it = document.querySelector(`[data-testid="item"][data-key="${CSS.escape(k)}"]`);
  const r = it ? it.getBoundingClientRect() : null;
  return { focused: !!(a && it && a === it), active: a ? `${a.tagName.toLowerCase()}${a.dataset?.testid ? '[data-testid=' + a.dataset.testid + ']' : ''}${a.dataset?.key ? '[data-key=' + a.dataset.key + ']' : ''}` : null,
    inView: !!r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth, rect: r && { top: Math.round(r.top), bottom: Math.round(r.bottom) }, vh: innerHeight };
}, key);
/** A v0.10 scene: skipped (pending) while its SDD v0.8.1 fixtures are not issued. */
async function v010(id, fixtures, fn) {
  if (ONLY && !ONLY.test(id)) return;
  const missing = fixtures.filter((f) => !existsSync(W(f)));
  if (missing.length) { skipRec(id, `fixture not yet issued (SDD v0.8.1 generator): ${missing.join(', ')}`); return; }
  return scene(id, fn);
}

// ----- v1.0 (SDD-operator v1.0, prop-008): things, Confirm assessed, Merge, Split, Relation, Reject thing. Texts exact
// from §13 (W-PRO8-*) and CV-O2; locators from harness/UI-CONTRACT.md's v1.0 rows. -----
const ICE_NOTE = 'Information content: assess its evidence and rationale, then confirm.';
const CONFIRMED = (n) => `Evidence and rationale assessed by ${n}. This records a review of them; it identifies no individual.`;
const UNSAVED = 'No item of this reply is about this thing, so it will not be saved.';
const ABOUT_HINT = 'A rejected type takes the thing it is about with it. Decide the attributes about that thing as well: Reject thing does so in one act.';
const THING_ICE_ROW = (id) => `W-CHK-THING-ICE · ${id} · class · cco:ont00000965 · R-S38 — class cco:ont00000965 (Prescriptive Information Content Entity) is information content; assess the thing's evidence and rationale before accepting it.`;
/** The things section: its heading, whether the heading precedes every item, the blocks' data-thing in document order,
 *  and the visible merge notes and split blocks. */
const thingsView = (s) => s.page.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const things = [...document.querySelectorAll('[data-testid="things"]')].filter(vis);
  const h = [...document.querySelectorAll('[data-testid="things-heading"]')].filter(vis);
  const items = [...document.querySelectorAll('[data-testid="item"]')].filter(vis);
  return { sections: things.length, heading: h.map((e) => norm(e.textContent)), precedes: h.length === 1 && items.every((i) => h[0].compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING),
    blocks: things[0] ? [...things[0].querySelectorAll('[data-testid="thing"]')].filter(vis).map((b) => b.dataset.thing ?? null) : [],
    mergeNotes: [...document.querySelectorAll('[data-testid="merge-note"]')].filter(vis).map((e) => ({ /* Task Z: the note's text is merge-note-text, in the merge's details (§13 reading (2)) */ text: (() => { const x = e.querySelector('[data-testid="merge-note-text"]'); return x ? norm(x.textContent) : null; })(), quoted: [...(e.querySelector('[data-testid="merge-note-text"]')?.querySelectorAll('[data-quoted]') || [])].map((q) => norm(q.textContent)), insideThings: !!e.closest('[data-testid="things"]') })),
    splits: [...document.querySelectorAll('[data-testid="thing"][data-split-from]')].filter(vis).map((b) => ({ from: b.dataset.splitFrom, text: norm(b.querySelector('[data-testid="split-from"]')?.textContent), items: [...b.querySelectorAll('[data-testid="item"]')].map((i) => i.dataset.key) })),
    confirmations: [...document.querySelectorAll('[data-testid="confirmation"]')].filter(vis).map((e) => norm(e.textContent)),
    stale: [...document.querySelectorAll('[data-testid="prompts-stale"]')].filter(vis).map((e) => norm(e.textContent)) };
});
/** One thing block as shown: only what belongs to this block (not to a block nested in it). */
const thingState = (s, id) => s.thing(id).first().evaluate((b) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  // Task Z (§13 reading (1)): a text inside a closed <details> is read whether it is open or not, when the details are shown
  const shown = (e) => { let top = null; for (let d = e.closest('details:not([open])'); d; d = d.parentElement && d.parentElement.closest('details:not([open])')) top = d; return top ? vis(top) : vis(e); };
  const own = (sel) => [...b.querySelectorAll(sel)].filter((e) => e.closest('[data-testid="thing"]') === b && !e.closest('[data-testid="merge-details"]') && !e.matches('[data-testid^="structure"]') && shown(e));
  const one = (sel) => own(sel)[0] || null;
  const region = (e) => !!(e && e.closest('[aria-label="From the LLM\'s reply"]') && b.contains(e.closest('[aria-label="From the LLM\'s reply"]')));
  const quoted = (e) => (e ? [...e.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)).concat(e.hasAttribute('data-quoted') ? [norm(e.textContent)] : []) : []);
  const lab = one('[data-testid="thing-label"]'), ev = one('[data-testid="thing-evidence"]'), ra = one('[data-testid="thing-rationale"]');
  const conf = one('[data-testid="confirmation"]');
  return { thing: b.dataset.thing, report: b.dataset.report ?? null, known: b.hasAttribute('data-known'),
    id: norm(one('[data-testid="thing-id"]')?.textContent), idQuoted: quoted(one('[data-testid="thing-id"]')),
    cls: norm(one('[data-testid="thing-class"]')?.textContent), clsQuoted: quoted(one('[data-testid="thing-class"]')),
    label: lab ? norm(lab.textContent) : null, labelQuoted: !!lab && (lab.hasAttribute('data-quoted') || !!lab.querySelector('[data-quoted]')), evidence: ev ? [...ev.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)) : null,
    rationale: ra ? norm(ra.textContent) : null, inReply: region(lab) && region(ev) && region(ra),
    items: own('[data-testid="item"]').map((i) => i.dataset.key), rows: own('[data-testid="problem-row"]').map((r) => norm(r.textContent)),
    iceNote: one('[data-testid="thing-ice-note"]') ? norm(one('[data-testid="thing-ice-note"]').textContent) : null,
    confirmation: conf ? norm(conf.textContent.replace(/Clear decision\s*$/, '')) : null, confirmationQuoted: quoted(conf),
    unsaved: one('[data-testid="thing-unsaved"]') ? norm(one('[data-testid="thing-unsaved"]').textContent) : null,
    knownText: one('[data-testid="thing-known"]') ? norm(one('[data-testid="thing-known"]').textContent) : null,
    buttons: own('button').filter((x) => !x.disabled && !x.closest('[data-testid="item"]')).map((x) => norm(x.textContent)),
    disabledAll: own('button').filter((x) => x.disabled && !x.closest('[data-testid="item"]')).map((x) => norm(x.textContent)),
    gated: own('button').filter((x) => !x.closest('[data-testid="item"]')).filter((b) => b.disabled && (b.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)).some((e) => e && e.matches('[data-testid="name-required"]'))).map((b) => norm(b.textContent)) };
});
/** The Relation chooser of an item: null when it has none. */
const chooser = (s, key) => s.item(key).first().evaluate((it) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const sels = it.querySelectorAll('select[aria-label="Relation"]'); if (!sels.length) return null;
  const sel = sels[0]; const first = sel.options[0];
  const note = it.querySelector('[data-testid="relation-note"]'), nc = it.querySelector('[data-testid="relation-not-carried"]'), cl = it.querySelector('[data-testid="relation-cleared"]');
  return { count: sels.length, disabled: sel.disabled, selected: norm(sel.options[sel.selectedIndex]?.textContent), value: sel.value, first: { text: norm(first?.textContent), value: first?.getAttribute('value'), direct: first?.parentElement === sel },
    groups: [...sel.querySelectorAll('optgroup')].map((g) => ({ label: g.getAttribute('label'), options: [...g.querySelectorAll('option')].map((o) => ({ text: norm(o.textContent), value: o.value })) })),
    note: note ? norm(note.textContent) : null, notCarried: nc ? norm(nc.textContent) : null, cleared: cl ? norm(cl.textContent) : null };
});
/** Within [t0 floored to the second, t1]: an `at` recorded at a click made in that window. */
const inWin = (at, w) => { const ms = Date.parse(at || ''); return /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(at || '') && ms >= Math.floor(w.t0 / 1000) * 1000 && ms <= w.t1; };
async function timed(fn) { const t0 = Date.now(); await fn(); return { t0, t1: Date.now() }; }
/** W-PRO8-N's opening: the minimal schema, Build prompt, copy, paste `reply` (default minimal/proposal-things.txt). */
async function things8(s, reply = rd(W('minimal/proposal-things.txt'))) { await s.openSchema(F('minimal-organization.json')); await s.build(); await s.copy(0); await s.paste(reply); }
const thingsReply = () => replyOf('minimal/proposal-things.txt');

// ----- the registrar's review of eb3de95 (SDD-operator v1.0 as revised 2026-12-13; UI-CONTRACT "The review of
// eb3de95"). Texts exact from §13 (W-PRO1-Δ18–Δ23, W-PRO8-Δ12–Δ15, W-PRO7-Δ2), CV-O2 and CV-O3. Written by the judge
// (Claude, an agent) at the registrar's direction, from the spec and the UI contract only. -----
const NOT_RECORDED = 'This save would not record your decisions as made';
// Task Z (§13 reading (5), 2026-12-19): read with its last clause `Undo merge or Clear decision removes that act.`
const KEPT_FOR_ACTS = "This reply's items are now shown under a later reply. This section stays because an act below was made on its things; Undo merge or Clear decision removes that act.";
const START_NOTE = 'This previous SDD was made from another source, so no prompt can name it. Start without previous SDD starts a fresh review of this source: nothing is carried from it, and every item is open.';
const START_DIALOG = "Starting without the previous SDD clears this session's replies, decisions and acts. Nothing from them has been saved. Export review details first to keep them.";
const MERGE_NOTICE = 'Nothing was saved. A merge, split or confirmation of these decisions names no thing of this act in a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the merge.)';
const KNOWN_TEXT = 'Known from the previous SDD';
const CCT = 'th:at:Organization/Cost Center';
const NOTE_LOCATED = 'bfo:BFO_0000171 (located in) names no domain or range, so the tool checked nothing about the things it connects; that it is offered does not mean it has the right meaning.';
const repSha = (f) => sha(rdb(W(f)));
const strsIn = (v) => { const out = []; const w = (y) => { if (typeof y === 'string') out.push(y); else if (Array.isArray(y)) y.forEach(w); else if (y && typeof y === 'object') Object.values(y).forEach(w); }; w(v); return out; };
/** Whether any visible text on the page holds the not-recorded refusal (CV-O3: a defect check, V-O1 counts it). */
const notRecordedShown = (s) => s.page.evaluate((p) => document.body.innerText.includes(p), NOT_RECORDED);
/** An item's decision text, or '' when no item for the key is shown (an open key with no item reads undecided). */
const decOf = async (s, key) => ((await s.item(key).count()) ? s.decision(key) : '');
/** The reply sections in document order (UI contract "A reply's section"). */
const replySections = (s) => s.page.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  return [...document.querySelectorAll('[data-testid="reply"]')].filter(vis).map((r) => ({
    report: r.dataset.report ?? null, heading: norm(r.querySelector('[data-testid="reply-heading"]')?.textContent),
    kept: [...r.querySelectorAll('[data-testid="kept-for-acts"]')].filter(vis).map((e) => norm(e.textContent)),
    items: [...r.querySelectorAll('[data-testid="item"]')].filter(vis).map((i) => i.dataset.key),
    refs: [...r.querySelectorAll('[data-testid="references"] [data-testid="item"]')].filter(vis).map((i) => i.dataset.key),
    blocks: [...r.querySelectorAll('[data-testid="thing"]')].filter(vis).map((b) => ({ thing: b.dataset.thing ?? null, known: b.hasAttribute('data-known'), splitFrom: b.getAttribute('data-split-from'),
      knownText: norm(b.querySelector('[data-testid="thing-known"]')?.textContent) || null,
      items: [...b.querySelectorAll('[data-testid="item"]')].filter((i) => i.closest('[data-testid="thing"]') === b && vis(i)).map((i) => i.dataset.key),
      mergeNotes: [...b.querySelectorAll('[data-testid="merge-note"]')].filter((m) => m.closest('[data-testid="thing"]') === b && vis(m)).map((m) => ({ /* Task Z (§13 readings (2), (3)) */ text: (() => { const x = m.querySelector('[data-testid="merge-note-text"]'); return x ? norm(x.textContent) : null; })(), clear: [...m.querySelectorAll('button')].some((x) => norm(x.textContent) === 'Undo merge') && ![...m.querySelectorAll('button')].some((x) => norm(x.textContent) === 'Clear decision') })) })),
  }));
});
/** The refused-save notice's quoted elements: outside its link, and inside the link. */
const refusalQuoted = (s) => s.page.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const e = [...document.querySelectorAll('[data-testid="save-refusal"]')].find((x) => x.getClientRects().length); if (!e) return null;
  const link = e.querySelector('[data-testid="save-refusal-link"]');
  return { notice: [...e.querySelectorAll('[data-quoted]')].filter((q) => !link || !link.contains(q)).map((q) => norm(q.textContent)), link: link ? [...link.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)).concat(link.hasAttribute('data-quoted') ? [norm(link.textContent)] : []) : [] };
});
/** Scroll to the top, click the notice's link, then: is the focused element `sel` (or `pred` on it), and in view. */
async function followLink(s, sel) {
  await s.page.evaluate(() => window.scrollTo(0, 0)); await s.settle();
  const link = s.page.locator('[data-testid="save-refusal"] [data-testid="save-refusal-link"]');
  if (!(await link.count())) return { clicked: false };
  await link.first().click(); await s.settle(); await s.page.waitForTimeout(300);
  return s.page.evaluate((sel) => {
    const a = document.activeElement; const ok = !!(a && a.matches(sel)); const r = a ? a.getBoundingClientRect() : null;
    return { clicked: true, focused: ok, active: a ? `${a.tagName.toLowerCase()}[data-testid=${a.dataset?.testid}]` : null, inView: !!r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth };
  }, sel);
}
/** Open a dialog with `button` in `block`, act on it (`Merge`/`Split`/`Cancel`/`Escape`), and report the dialogs before and after. */
async function dialogVia(s, block, button, name, pick, how) {
  await block.first().getByRole('button', { name: button, exact: true }).click(); await s.settle();
  const dlg = s.page.getByRole('dialog', { name, exact: true }); const n = await dlg.count();
  if (n && pick) await pick(dlg.first());
  if (n) { if (how === 'Escape') await s.page.keyboard.press('Escape'); else await dlg.first().getByRole('button', { name: how, exact: true }).click(); await s.settle(); }
  return { opened: n, after: await s.page.getByRole('dialog').count() };
}
// Task Z (§13 reading (4)): the dialog opened on t2 is `Merge {thing} with`, t2's description; t1's choice by data-thing
const mergeT2 = (s, how) => zMergeVia(s, s.thing('t2'), Z_MERGE_TITLE(zDesc('minimal/proposal-things.txt', 't2')), { thing: 't1' }, how);
/** The review details as downloaded: its acts. */
async function exportedActs(s) { const ex = await s.download('Export review details'); let x = null; try { x = JSON.parse(ex.bytes.toString('utf8')); } catch { /* judged below */ } return { ex, x, acts: Array.isArray(x?.acts) ? x.acts : null }; }
/** Each saved acceptance (mapping `m:` or thing `t:` key) by `by` and with its `at` in the window `w` (SDD R-S43). */
function acceptedAt(saved, want) {
  const j = saved.json; const out = [];
  for (const [ref, by, w] of want) {
    const [k, key] = [ref.slice(0, 2), ref.slice(2)];
    const x = (k === 'm:' ? j.mappings : j.things || []).find((y) => y.key === key);
    if (!x) { out.push(`${ref}: not saved`); continue; }
    if (x.acceptance?.by !== by) out.push(`${ref}: acceptance.by ${JSON.stringify(x.acceptance?.by)}, want ${JSON.stringify(by)}`);
    if (w && !inWin(x.acceptance?.at, w)) out.push(`${ref}: acceptance.at ${x.acceptance?.at} is not within its click (${new Date(w.t0).toISOString()} – ${new Date(w.t1).toISOString()})`);
  }
  return out.length ? out.join('; ') : true;
}
const atOf = (saved, ref) => { const [k, key] = [ref.slice(0, 2), ref.slice(2)]; return (k === 'm:' ? saved.json.mappings : saved.json.things || []).find((y) => y.key === key)?.acceptance?.at; };
/** A thing block, not addressed by data-thing alone: the reply section's (UI contract). */
const blockIn = (s, report, id) => s.page.locator(`[data-testid="reply"][data-report="${report}"] [data-testid="thing"][data-thing="${id}"]`);

// ----- the registrar's rulings of 2026-12-14 (SDD-operator v1.0 as revised 2026-12-14; UI-CONTRACT "The registrar's
// rulings of 2026-12-14"): W-PRO1-Δ27 to Δ31, W-PRO8-Δ16, Δ17. Texts exact from §13, CV-O1, CV-O2, CV-O3 and RV-O1;
// locators from the UI contract's rows. Written by the judge (Claude, an agent) for Task F, at the registrar's direction
// relayed by the orchestrator, from the spec and the UI contract at prop-008 68d836f only. -----
const NAME_REQ = 'Type your name in Your name first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge, Split and Reject thing are off until then.';
// Task J (Q-M7-3, option B; CV-O2, RV-O1, UI contract "The merge note, by the survivor's state"): the neutral text while
// the survivor is undetermined.
const UNDET = (a, b) => `${a} and ${b} are to be merged; the key they will be saved as is not yet determined.`;
const MERGED_INTO = (thing, id, h) => `${thing} is merged into ${id} of Reply ${h} and will be saved with it.`;
const MERGED_FROM = (id, h, thing) => `${id} of Reply ${h} is merged into ${thing}; the merge is on its block in Reply ${h}.`;
// Task J (Q-M7-1 A, widened to splits and confirmations; UI contract "A split shown in another reply", "A confirmation
// shown in another reply", "The Relation chooser after a merge"): texts exact from CV-O2 and §13.
const SPLIT_ELSE = (thing, h) => `The split of ${thing} is on its block in Reply ${h}.`;
const CONF_ELSE = (thing, h) => `The confirmation of ${thing} is on its block in Reply ${h}.`;
const REL_CLEARED = (key) => `The relation for ${key} was cleared: it no longer fits.`;
const SAVED_AS = (a, b, k) => `${a} and ${b} will be saved as ${k}.`;
/** Every split block of `from` on the page, with the section it is in (UI contract "A split shown in another reply"). */
const splitBlocks = (s, from) => s.page.evaluate((from) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  return [...document.querySelectorAll('[data-testid="reply"]')].filter(vis).flatMap((r) => [...r.querySelectorAll('[data-testid="thing"]')].filter(vis).filter((b) => b.getAttribute('data-split-from') === from).map((b) => {
    const own = (sel) => [...b.querySelectorAll(sel)].filter((e) => e.closest('[data-testid="thing"]') === b && vis(e)); const one = (sel) => own(sel)[0] || null;
    const n = one('[data-testid="split-elsewhere-note"]'); let text = null;
    if (n) { const c = n.cloneNode(true); c.querySelectorAll('[data-testid^="go-to-"]').forEach((x) => x.remove()); text = norm(c.textContent); }
    return { report: r.dataset.report ?? null, elsewhere: b.hasAttribute('data-split-elsewhere'), heading: norm(one('[data-testid="split-from"]')?.textContent) || null,
      note: text, quoted: n ? [...n.querySelectorAll('[data-quoted]')].filter((q) => !q.closest('[data-testid^="go-to-"]')).map((q) => norm(q.textContent)) : [],
      go: norm(one('[data-testid="go-to-split"]')?.textContent) || null, items: own('[data-testid="item"]').map((i) => i.dataset.key),
      buttons: own('button').filter((x) => !x.closest('[data-testid="item"]')).map((x) => norm(x.textContent)) };
  }));
}, from);
/** Click the link `linkSel` (from the top of the page), then: is the focused element `sel`, and in view. */
async function goVia(s, linkSel, sel) {
  const l = s.page.locator(linkSel); if (!(await l.count())) return { clicked: false, focused: false, inView: false, active: null };
  await s.page.evaluate(() => window.scrollTo(0, 0)); await s.settle(); await l.first().click(); await s.settle(); await s.page.waitForTimeout(300);
  return s.page.evaluate((sel) => { const a = document.activeElement; const r = a ? a.getBoundingClientRect() : null;
    return { clicked: true, focused: !!(a && a.matches(sel)), inView: !!r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth, active: a ? `${a.tagName.toLowerCase()}[data-testid=${a.dataset?.testid}]` : null }; }, sel);
}
/** Click `name` inside the block `loc` (absent → an error the scene reports). */
async function blockClick(s, loc, name) { const b = loc.first().getByRole('button', { name, exact: true }); if (!(await b.count())) throw new Error(`no ${name} button on the block`); await b.first().click(); await s.settle(); }
/** The visible merge notes' texts, page-wide (Q-M8-2: where a determined survivor is another thing, no block is judged). */
const noteTexts = async (s) => (await thingsView(s)).mergeNotes.map((m) => m.text);
/** The texts of an item's relation-cleared element(s). */
const relCleared = (s, key) => s.item(key).first().locator('[data-testid="relation-cleared"]').allInnerTexts().then((xs) => xs.map(norm));
/** A chooser's state: absent, or present with disabled/enabled and the option shown. */
const chooserIs = (c) => (c ? `${c.disabled ? 'disabled' : 'enabled'}: ${c.selected}` : 'absent');
const GATED = ['Accept', 'Reject', 'Confirm assessed', 'Merge with…', 'Split…', 'Reject thing'];
const FREE = ['Reconsider', 'Keep as carried', 'Clear decision'];
/** Every failure, not only the first. */
const allF = (...xs) => { const f = xs.filter((x) => x !== true); return f.length ? f.join(' | ') : true; };
/** The name requirement as shown (UI contract "A name required"): each visible `name-required` element (its text, the
 *  reply it is in, whether it is at the top of 4. Decide and beside Accept all, or directly after its reply's heading),
 *  each visible gated button (disabled, what its aria-describedby names) and each control never gated (disabled). */
const nameGate = (s) => s.page.evaluate(({ GATED, FREE }) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const after = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  const notes = [...document.querySelectorAll('[data-testid="name-required"]')].filter(vis);
  const replies = [...document.querySelectorAll('[data-testid="reply"]')].filter(vis);
  const items = [...document.querySelectorAll('[data-testid="item"]')].filter(vis);
  const decideH = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')].filter(vis).find((h) => /^4\. Decide\b/.test(norm(h.textContent)));
  const buttons = [...document.querySelectorAll('button')].filter(vis);
  const isAll = (b) => /^Accept all \d+ validated$/.test(norm(b.textContent));
  const acceptAll = buttons.find(isAll);
  const noteInfo = notes.map((n) => {
    const r = n.closest('[data-testid="reply"]');
    let beside = null; if (!r && acceptAll) { let a = n; while (a && !a.contains(acceptAll)) a = a.parentElement; beside = !!a && a.querySelectorAll('[data-testid="item"]').length === 0; }
    let afterHeading = null;
    if (r) { const h = r.querySelector('[data-testid="reply-heading"]'); afterHeading = !!h && after(h, n) && ![...r.querySelectorAll('[data-testid="thing"], [data-testid="item"], [data-testid="things"]')].some((x) => !x.contains(n) && after(h, x) && after(x, n)); }
    return { text: norm(n.textContent), report: r ? (r.dataset.report ?? '') : null, top: r ? null : !!decideH && after(decideH, n) && items.every((i) => after(n, i)) && replies.every((x) => after(n, x)), beside, afterHeading };
  });
  const gated = buttons.filter((b) => GATED.includes(norm(b.textContent)) || isAll(b)).map((b) => {
    const refs = (b.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)).filter(Boolean);
    return { name: norm(b.textContent), on: b.closest('[data-testid="item"]')?.dataset.key ?? b.closest('[data-testid="thing"]')?.dataset.thing ?? null, disabled: b.disabled,
      described: refs.map((e) => norm(e.textContent)), toNote: refs.some((e) => e.matches('[data-testid="name-required"]')) };
  });
  const free = [...buttons.filter((b) => FREE.includes(norm(b.textContent))).map((b) => ({ name: norm(b.textContent), disabled: b.disabled })),
    ...[...document.querySelectorAll('select[aria-label="Relation"], input[aria-label="Null-equivalents"]')].filter(vis).map((e) => ({ name: e.getAttribute('aria-label'), disabled: e.disabled }))];
  return { notes: noteInfo, replies: replies.map((r) => r.dataset.report ?? ''), gated, free, hasAcceptAll: !!acceptAll };
}, { GATED, FREE });
/** With Your name empty: the text once at the top of 4. Decide (beside Accept all when it is shown) and once directly
 *  after each reply's heading; every gated control disabled and described by it; no never-gated control disabled. */
function gateOn(g, what) {
  const outside = g.notes.filter((n) => n.report === null);
  return allF(g.notes.length ? true : `${what}: no data-testid="name-required" element is shown`,
    eq(g.notes.filter((n) => n.text !== NAME_REQ).map((n) => n.text), [], `${what}: name-required texts other than RV-O1's`),
    eq(outside.length, 1, `${what}: name-required elements outside the reply sections (once, at the top of 4. Decide)`),
    outside[0] && !outside[0].top ? `${what}: the name-required text outside the replies is not at the top of 4. Decide` : true,
    outside[0] && g.hasAcceptAll && !outside[0].beside ? `${what}: the name-required text is not beside Accept all N validated` : true,
    ...g.replies.map((r) => { const ns = g.notes.filter((n) => n.report === r); return ns.length === 1 && ns[0].afterHeading ? true : `${what}: reply ${r.slice(0, 8)}'s section has ${ns.length} name-required element(s)${ns.length ? ', not directly after its heading' : ''}`; }),
    g.gated.length ? true : `${what}: no gated control is shown`,
    eq(g.gated.filter((b) => !b.disabled).map((b) => `${b.name} on ${b.on}`), [], `${what}: gated controls not disabled`),
    eq(g.gated.filter((b) => !b.toNote || !b.described.includes(NAME_REQ)).map((b) => `${b.name} on ${b.on}: ${JSON.stringify(b.described)}`), [], `${what}: gated controls whose aria-describedby is not the name-required text`),
    eq(g.free.filter((b) => b.disabled).map((b) => b.name), [], `${what}: Reconsider, Keep as carried, Clear decision, Relation or Null-equivalents disabled`));
}
/** With a name typed: no name-required element, and none of the gated controls disabled or described by it. */
const gateOff = (g, what) => allF(eq(g.notes.length, 0, `${what}: name-required elements with a name typed`),
  eq(g.gated.filter((b) => b.disabled || b.toNote).map((b) => `${b.name} on ${b.on}`), [], `${what}: gated controls still disabled or described by the name-required text`));
/** Click a control as a person would try to; a disabled one does nothing (a short timeout, never a wait for it). */
const tryClick = async (loc) => { if (!(await loc.count())) return false; await loc.first().click({ force: true, timeout: 1500 }).catch(() => {}); return true; };
/** One thing block inside a reply section, by the section's report and the block's data-thing (UI contract rows). */
const blockView = (s, report, thing) => s.page.evaluate(({ report, thing }) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length) && getComputedStyle(e).visibility !== 'hidden';
  const sec = [...document.querySelectorAll('[data-testid="reply"]')].filter(vis).find((r) => (r.dataset.report ?? '') === report);
  if (!sec) return { section: false, count: 0 };
  // Task J: a split block (data-split-from) is not the thing's block (UI contract "A split shown in another reply")
  const bs = [...sec.querySelectorAll('[data-testid="thing"]')].filter(vis).filter((b) => b.dataset.thing === thing && !b.hasAttribute('data-split-from'));
  const b = bs[0]; if (!b) return { section: true, count: 0 };
  const own = (sel) => [...b.querySelectorAll(sel)].filter((e) => e.closest('[data-testid="thing"]') === b && vis(e));
  const one = (sel) => own(sel)[0] || null;
  const note = (e) => { if (!e) return null; const c = e.cloneNode(true); c.querySelectorAll('[data-testid^="go-to-"]').forEach((x) => x.remove()); return { text: norm(c.textContent), quoted: [...e.querySelectorAll('[data-quoted]')].filter((q) => !q.closest('[data-testid^="go-to-"]')).map((q) => norm(q.textContent)) }; };
  const go = one('[data-testid="go-to-merge"]'); const conf = one('[data-testid="confirmation"]');
  return { section: true, count: bs.length, known: b.hasAttribute('data-known'), report: b.dataset.report ?? null, mergedInto: b.getAttribute('data-merged-into'),
    knownText: norm(one('[data-testid="thing-known"]')?.textContent) || null, iceNote: norm(one('[data-testid="thing-ice-note"]')?.textContent) || null,
    items: own('[data-testid="item"]').map((i) => i.dataset.key),
    mergeNotes: own('[data-testid="merge-note"]').map((m) => ({ /* Task Z (§13 readings (2), (3)) */ text: (() => { const x = m.querySelector('[data-testid="merge-note-text"]'); return x ? norm(x.textContent) : null; })(), clear: [...m.querySelectorAll('button')].some((x) => norm(x.textContent) === 'Undo merge') && ![...m.querySelectorAll('button')].some((x) => norm(x.textContent) === 'Clear decision') })),
    confirmation: conf ? norm(conf.textContent.replace(/Clear decision\s*$/, '')) : null,
    into: note(one('[data-testid="merged-into-note"]')), from: note(one('[data-testid="merged-from-note"]')), go: go ? norm(go.textContent) : null,
    confElse: note(one('[data-testid="confirmed-elsewhere-note"]')), goConf: norm(one('[data-testid="go-to-confirmation"]')?.textContent) || null,
    rows: own('[data-testid="problem-row"]').map((r) => norm(r.textContent)),
    buttons: own('button').filter((x) => !x.closest('[data-testid="item"]') && !x.matches('[data-testid^="structure"]')).map((x) => norm(x.textContent)) };
}, { report, thing });
/** Click the block's Go to the merge (from the top of the page), then: is the focused element `sel`, and in view. */
async function goToMerge(s, report, thing, sel) {
  const l = s.page.locator(`[data-testid="reply"][data-report="${report}"] [data-testid="thing"][data-thing="${thing}"] [data-testid="go-to-merge"]`);
  if (!(await l.count())) return { clicked: false, focused: false, inView: false, active: null };
  await s.page.evaluate(() => window.scrollTo(0, 0)); await s.settle(); await l.first().click(); await s.settle(); await s.page.waitForTimeout(300);
  return s.page.evaluate((sel) => { const a = document.activeElement; const r = a ? a.getBoundingClientRect() : null;
    return { clicked: true, focused: !!(a && a.matches(sel)), inView: !!r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth, active: a ? `${a.tagName.toLowerCase()}[data-testid=${a.dataset?.testid}]` : null }; }, sel);
}
/** The visible merge notes on the whole page. */
const mergeNoteCount = (s) => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="merge-note"]')].filter((e) => e.getClientRects().length).length);
/** C-S3 and C-S4 by the CLI (a black box): the prompt for `keys` over `prev`, and `paste`'s CheckReport against it. */
function cliPromptCheck(sk, inv, keys, prev, pasteFile) {
  const dir = mkdtempSync(join(tmpdir(), 'h-o1-f2-')); writeFileSync(join(dir, 'keys.json'), JSON.stringify(keys));
  const run = (...a) => spawnSync(process.execPath, [join(ROOT, 'src/cli/sdd.mjs'), ...a], { cwd: ROOT, encoding: 'utf8' });
  const p = run('prompt', W(sk), W(inv), '--keys', join(dir, 'keys.json'), '--previous', W(prev), '--out-dir', join(dir, 'p'));
  if (p.status !== 0) throw new Error(`harness: C-S3 for the current prompt exited ${p.status}: ${p.stderr.slice(0, 300)}`);
  const promptPath = join(dir, 'p', 'prompt-1-of-1.txt');
  const c = run('check', W(sk), promptPath, W(pasteFile), '--out', join(dir, 'r.jsonld'));
  if (!existsSync(join(dir, 'r.jsonld'))) throw new Error(`harness: C-S4 wrote no report (exit ${c.status}): ${c.stderr.slice(0, 300)}`);
  const bytes = readFileSync(join(dir, 'r.jsonld'));
  return { prompt: readFileSync(promptPath), report: JSON.parse(bytes.toString('utf8')), reportSha: sha(bytes) };
}
const rowsOfReport = (r) => [...r.errors, ...r.warnings].map((e) => norm(`${e.code} · ${e.key ?? '—'} · ${e.field ?? '—'} · ${e.value ?? '—'} · ${e.rule} — ${e.message}`));
/** An act's kind, whether it names each of `strs`, its name, and its time within `win`. */
const actIs = (a, kind, strs, by, win, what) => all(kind.test(String(a?.act ?? '')) ? true : `${what}: kind ${JSON.stringify(a?.act)}, want ${kind}: ${JSON.stringify(a)?.slice(0, 300)}`,
  ...strs.map((x) => (strsIn(a).includes(x) ? true : `${what}: does not name ${x.length === 64 ? x.slice(0, 8) + '…' : x}: ${JSON.stringify(a)?.slice(0, 300)}`)),
  by === undefined ? true : eq(a?.by, by, `${what}: its name`), !win ? true : inWin(a?.at, win) ? true : `${what}: its time ${a?.at} is not within its click (${new Date(win.t0).toISOString()} – ${new Date(win.t1).toISOString()})`);

// ----- Task R: UAT-1, the mapping card (SDD-operator CV-O2 "The mapping card", CV-O3 "The save preview" to "The save
// outcome on a card", RV-O1, RV-O4 and V-O1 as revised 2026-12-18; scenes W-PRO1-Δ32 to Δ37 and the restated W-PRO1-Δ13,
// Δ16, Δ31, W-PRO8-Δ7, Δ12, Δ13 and the References heading; UI-CONTRACT "UAT-1, the mapping card"). Texts exact from §13,
// CV-O2, CV-O3 and RV-O1; locators from the contract's rows. Written by the judge (Claude, an agent) for Task R, at the
// direction of Aaron Damiano, registrar, relayed by the orchestrator, from the spec and the UI contract at prop-008
// ddc4624 only. Texts inside an item's details are read whether the details are open or not (§13 preamble: "reads it
// whether the details are open or not"), so every reader below uses textContent. -----
const PREVIEW_NOTE = (save = 'Save SDD') => `Preview: worked out with Save's own validation after your last change. Nothing is written, no decision is recorded, and no name or time changes. ${save} validates again.`;
const CARRIED_SRC = "The previous SDD's value, carried. This is not a new acceptance.";
const SEL_SRC = (h, n) => `Selected in this session from Reply ${h} by ${n}.`;
const PREV_SRC = (n, at) => `The acceptance by ${n}, ${at}.`;
const CARRIED_ANS = (n, at) => `Carried from the previous SDD: the acceptance by ${n}, ${at}. This is not a new acceptance.`;
const OPEN_SRC = (save = 'Save SDD') => `${save} lists it as open.`;
const NOTHING = 'Nothing selected.';
const NO_PREV = 'No previous SDD is open.';
const NO_REPLY = 'No checked reply covers it.';
const DETAILS_SUMMARY = 'Details: keys, terms and provenance';
const AT27 = '2026-10-27T18:00:00Z'; // full/sdd.jsonld's acceptance.at, shown verbatim (CV-O2: "exactly as the SDD holds them")
const VALUE_HEAD = [['llm', 'LLM recommends'], ['previous', 'Previous SDD'], ['selected', 'Selected for saving']];
const H6 = 'e723099b', H8 = 'c410cf81', HPA = '7e8515f5'; // full/check-report-valid, -server-ct, -person-a (sha256 prefixes)
const R6 = repSha('full/check-report-valid.jsonld'), R8 = repSha('full/check-report-server-ct.jsonld'), RPA = repSha('full/check-report-person-a.jsonld');
const BLADE_ROW = (key) => (r) => r.startsWith(`E-ACC-RANGE · ${key} · `) && r.endsWith(` — ${BLADE_MSG}`);
const CAUSE_CT = (child) => `"continuant part of" relates continuant to continuant. Server's selected class, process, is not continuant, so "${child} — continuant part of → Server" cannot be saved.`;
const REVIEW_SERVER = "1. First, review Server's classification: it is process, selected in this session from Reply c410cf81. The previous SDD has Computer. If process is not what you meant, Clear decision on Server's type mapping: it goes back to the previous SDD's Computer, and this relation is checked against that.";
const DECIDE_CT = '2. If Server\'s class stays process, this containment must be decided again, because "continuant part of" cannot hold:';
const OPT_REJECT = (save = 'Save SDD') => `Reject it: nothing is recorded for it, and ${save} lists it as open for a later decision.`;
const OPT_NOREL = (h, from, to) => `Or Accept Reply ${h}'s No relation, but only if you judge that no relation holds between ${from} and the ${to} that lists it. That is a statement of meaning, not a way to pass the check.`;
/** Everything the mapping card shows, page-wide, read from the UI contract's locators (UAT-1 rows). */
const cardPage = (s) => s.page.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const T = (e) => (e ? norm(e.textContent) : null);
  const nz = (t) => (t === '' ? null : t);
  const LINK = 'a, button, [role="link"], [data-testid^="go-to-"], [data-testid$="-link"]';
  /** the text of `e` without its descendants matching `drop` */
  const without = (e, drop) => { if (!e) return null; const c = e.cloneNode(true); c.querySelectorAll(drop).forEach((x) => x.remove()); return norm(c.textContent); };
  /** a Go to link inside `e`: its text, and `e`'s text without it */
  const split = (e) => { if (!e) return { text: null, link: null }; const l = [...e.querySelectorAll(LINK)].find((x) => /^Go to /.test(T(x))); if (!l) return { text: T(e), link: null };
    const c = e.cloneNode(true); const lc = [...c.querySelectorAll(LINK)].find((x) => /^Go to /.test(T(x))); lc.remove(); return { text: norm(c.textContent), link: T(l) }; };
  const secOf = (e) => { const r = e.closest('[data-testid="reply"]'); if (r) return `reply:${(r.dataset.report || '').slice(0, 8)}`; if (e.closest('[data-testid="carried"]')) return 'carried'; return 'other'; };
  const headOf = (e) => T(e.querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]'));
  const values = (root) => { const t = root.querySelector('table[data-testid="values"]'); if (!t) return null;
    return { head: [...t.querySelectorAll('th[data-column]')].filter((th) => !th.closest('[data-testid="value-row"]')).map((th) => [th.dataset.column, T(th)]),
      rows: [...t.querySelectorAll('[data-testid="value-row"]')].map((tr) => ({ row: tr.dataset.row ?? null, name: T(tr.querySelector('th')),
        cells: Object.fromEntries([...tr.querySelectorAll('td[data-column]')].map((td) => [td.dataset.column, [T(td.querySelector('[data-testid="value"]')), nz(T(td.querySelector('[data-testid="value-source"]')))]])) })) }; };
  const relLine = (root) => { const l = root.querySelector('[data-testid="relation-line"]'); if (!l) return null;
    return { text: without(l, '[data-testid="end-type"]'), from: l.dataset.from ?? null, to: l.dataset.to ?? null,
      ends: [...root.querySelectorAll('[data-testid="end-type"]')].map((e) => ({ key: e.dataset.key ?? null, text: without(e, '[data-testid="go-to-type"]'), link: T(e.querySelector('[data-testid="go-to-type"]')) })) }; };
  const controls = (root) => { const c = root.querySelector('[data-testid="controls"]'); if (!c) return null;
    return { heading: T(c.querySelector('[data-testid="controls-heading"]')), buttons: [...c.querySelectorAll('button')].map((b) => ({ name: T(b), disabled: b.disabled })),
      /* Task Z (UI-CONTRACT UAT-3 "The mapping review": every effect is inside the item's review, not inside controls) */ effects: [...root.querySelectorAll('[data-testid="effect"]')].filter((e) => e.closest('[data-testid="item"], [data-testid="mapping-view"]') === root).map((e) => ({ for: e.dataset.for ?? null, text: T(e) })) }; };
  const OUT = ['outcome-head', 'blocked-cause', 'recovery', 'related-blocks', 'outcome-message', 'refusal-hint', 'preview-note'];
  const outcome = (it, d) => { const o = [...it.querySelectorAll('[data-testid="item-outcome"]')].find((x) => !(d && d.contains(x))); if (!o) return null;
    const q = (t) => o.querySelector(`[data-testid="${t}"]`); const rd = q('recovery-decide'), rb = q('related-blocks'), rec = q('recovery');
    const head = split(q('outcome-head'));
    return { seq: [...o.querySelectorAll('[data-testid]')].map((e) => e.dataset.testid).filter((t) => OUT.includes(t)), head: head.text, headLink: head.link,
      cause: T(q('blocked-cause')), recoveryHeading: rec ? without(rec, '[data-testid="recovery-review"], [data-testid="recovery-decide"]') : null,
      review: split(q('recovery-review')).text, reviewLink: T(q('recovery-link')) ?? split(q('recovery-review')).link,
      decide: rd ? without(rd, '[data-testid="recovery-option"]') : null, options: rd ? [...rd.querySelectorAll('[data-testid="recovery-option"]')].map((e) => ({ option: e.dataset.option ?? null, text: T(e) })) : [],
      relatedHead: rb ? without(rb, '[data-testid="related-block"], [data-testid="related-note"]') : null,
      related: rb ? [...rb.querySelectorAll('[data-testid="related-block"]')].map((e) => ({ key: e.dataset.key ?? null, ...split(e) })) : [], relatedNote: T(q('related-note')),
      message: T(q('outcome-message')), hint: T(q('refusal-hint')), note: T(q('preview-note')), text: T(o) }; };
  const details = (d) => (d ? { open: d.hasAttribute('open'), tag: d.tagName.toLowerCase(), summary: T(d.querySelector('summary')), text: T(d), llm: T(d.querySelector('[aria-label="From the LLM\'s reply"]')),
    rows: [...d.querySelectorAll('[data-testid="problem-row"]')].map((r) => ({ text: T(r), check: r.hasAttribute('data-save-check') })) } : null);
  const items = [...document.querySelectorAll('[data-testid="item"]')].map((it) => { const d = it.querySelector('[data-testid="item-details"]');
    return { key: it.dataset.key, sec: secOf(it), card: it.closest('[data-testid="type-card"]')?.dataset.key ?? null, thing: it.closest('[data-testid="thing"]')?.dataset.thing ?? null,
      inRefs: !!it.closest('[data-testid="references"]'), inContained: !!it.closest('[data-testid="contained"]'),
      title: T(it.querySelector('[data-testid="item-title"]')), decision: T(it.querySelector('[data-testid="decision"]')), values: values(it), rel: relLine(it), controls: controls(it), outcome: outcome(it, d), details: details(d),
      rowsOutside: [...it.querySelectorAll('[data-testid="problem-row"]')].filter((r) => !(d && d.contains(r))).map((r) => ({ text: T(r), check: r.hasAttribute('data-save-check') })),
      buttons: [...it.querySelectorAll('button')].map((b) => ({ name: T(b), disabled: b.disabled })) }; });
  const views = [...document.querySelectorAll('[data-testid="mapping-view"]')].map((v) => ({ key: v.dataset.key, sec: secOf(v), card: v.closest('[data-testid="type-card"]')?.dataset.key ?? null,
    title: T(v.querySelector('[data-testid="item-title"]')), values: values(v), rel: relLine(v), pointer: without(v.querySelector('[data-testid="view-pointer"]'), '[data-testid="go-to-controls"]'),
    go: T(v.querySelector('[data-testid="go-to-controls"]')), buttons: [...v.querySelectorAll('button')].map((b) => T(b)), decision: !!v.querySelector('[data-testid="decision"]'),
    details: !!v.querySelector('[data-testid="item-details"], details'), rows: v.querySelectorAll('[data-testid="problem-row"]').length, isItem: v.matches('[data-testid="item"]') || !!v.closest('[data-testid="item"]'), endTypes: v.querySelectorAll('[data-testid="end-type"]').length }));
  const cards = [...document.querySelectorAll('[data-testid="type-card"]')].map((c) => {
    const own = (sel) => [...c.querySelectorAll(sel)].filter((e) => e.closest('[data-testid="type-card"]') === c);
    const answers = own('[data-testid="answer"]').map((a) => { const sel = a.querySelector('[data-testid="answer-selected"]'); const ot = a.querySelector('[data-testid="outcome-text"]');
      return { answer: a.dataset.answer ?? null, label: T(a.querySelector('[data-testid="answer-label"]')), recommended: T(a.querySelector('[data-testid="answer-recommended"]')),
        selected: sel ? without(sel, '[data-testid="value-source"]') : null, source: T(a.querySelector('[data-testid="value-source"]')), nothing: T(a.querySelector('[data-testid="answer-nothing"]')),
        body: without(a, '[data-testid="answer-label"]'), outcome: ot ? [...a.querySelectorAll('[data-testid="outcome-text"]')].map((x) => without(x, '[data-testid="outcome-link"]')).join(' ') : null,
        link: T(a.querySelector('[data-testid="outcome-link"]')), note: T(a.querySelector('[data-testid="preview-note"]')) }; });
    return { key: c.dataset.key, sec: secOf(c), thing: c.closest('[data-testid="thing"]')?.dataset.thing ?? null, inContained: !!c.closest('[data-testid="contained"]'),
      title: T(own('[data-testid="card-title"]')[0]), contained: T(own('[data-testid="card-contained"]')[0]), thingActs: T(own('[data-testid="thing-acts-note"]')[0]), glance: own('[data-testid="glance"]').length,
      answers, kids: own('[data-testid="item"], [data-testid="mapping-view"]').map((e) => [e.dataset.testid, e.dataset.key]),
      order: own('[data-testid="card-title"], [data-testid="card-contained"], [data-testid="thing-acts-note"], [data-testid="glance"], [data-testid="item"], [data-testid="mapping-view"]').map((e) => e.dataset.testid),
      buttons: [...c.querySelectorAll('button')].map((b) => T(b)), text: T(c) }; });
  return { items, views, cards,
    saveRows: [...document.querySelectorAll('[data-testid="problem-row"][data-save-check]')].map((r) => ({ text: T(r), item: r.closest('[data-testid="item"]')?.dataset.key ?? null, inDetails: !!r.closest('[data-testid="item-details"]') })),
    contained: [...document.querySelectorAll('[data-testid="contained"]')].map((e) => ({ sec: secOf(e), heading: headOf(e), cards: [...e.querySelectorAll('[data-testid="type-card"]')].filter((c) => c.parentElement.closest('[data-testid="contained"]') === e).map((c) => c.dataset.key) })),
    refs: [...document.querySelectorAll('[data-testid="references"]')].map((e) => ({ sec: secOf(e), heading: headOf(e), items: [...e.querySelectorAll('[data-testid="item"]')].map((i) => i.dataset.key) })),
    previewNotes: [...document.querySelectorAll('[data-testid="preview-note"]')].map(T), body: norm(document.body.textContent) };
});
/** Whitespace-insensitive equality: a text the spec gives as several sentences may span several elements, whose
 *  textContent need not carry the space between them; every other character is compared. */
const sq = (t) => (t == null ? t : String(t).replace(/\s+/g, ''));
const eqW = (a, b, what) => (sq(a) === sq(b) ? true : `${what}: got ${JSON.stringify(a)?.slice(0, 400)}, want ${JSON.stringify(b)?.slice(0, 400)}`);
/** An answer of a card: each field of `want` (label, recommended, selected, source, nothing exact; body and outcome
 *  whitespace-insensitive; link, note exact). */
const ansIs = (c, a, want, what) => { const x = ansOf(c, a); if (!x) return `${what}: no answer data-answer="${a}" (card ${c ? 'present' : 'absent'})`;
  return allF(...Object.entries(want).map(([k, v]) => (k === 'body' || k === 'outcome' ? eqW(x[k], v, `${what}: answer ${a}'s ${k}`) : eq(x[k], v, `${what}: answer ${a}'s ${k}`)))); };
const ANSWERS = (rel) => ['classification', 'describes', ...(rel ? ['relationship'] : []), 'decision', 'outcome'];
const itemsOf = (P, key) => P.items.filter((i) => i.key === key);
const viewsOf = (P, key) => P.views.filter((v) => v.key === key);
const cardsOf = (P, key, sec) => P.cards.filter((c) => c.key === key && (sec === undefined || c.sec === sec));
const ansOf = (c, a) => (c?.answers || []).find((x) => x.answer === a) || null;
const rowOf = (x, row) => (x?.values?.rows || []).find((r) => r.row === row) || null;
/** One comparison row: its name and its three cells, [value, source] each (source null when CV-O2 gives none). */
const rowIs = (x, row, name, llm, prev, sel, what) => { const r = rowOf(x, row); if (!r) return `${what}: no value-row data-row="${row}" (rows ${JSON.stringify((x?.values?.rows || []).map((z) => z.row))})`;
  return allF(eq(r.name, name, `${what}: the row's name`), eq(r.cells.llm, llm, `${what}: LLM recommends`), eq(r.cells.previous, prev, `${what}: Previous SDD`), eq(r.cells.selected, sel, `${what}: Selected for saving`)); };
const headIs = (x, what) => eq(x?.values?.head, VALUE_HEAD, `${what}: the comparison's headings`);
/** A control in an item's controls: absent, or present and enabled or disabled. */
const ctlIn = (x, name) => { const b = (x?.controls?.buttons || []).filter((z) => z.name === name); return !b.length ? 'absent' : b.every((z) => z.disabled) ? 'disabled' : b.every((z) => !z.disabled) ? 'enabled' : 'mixed'; };
const effectOf = (x, f) => (x?.controls?.effects || []).filter((e) => e.for === f).map((e) => e.text);
const saveCheckOn = (x, pred) => (x?.details?.rows || []).some((r) => r.check && pred(r.text));
/** The rows of the save check on `key`: inside its details (data-save-check), and the item's outcome. */
const itemRows = (s, key) => s.item(key).first().evaluate((it) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const d = it.querySelector('[data-testid="item-details"]');
  const o = [...it.querySelectorAll('[data-testid="item-outcome"]')].find((x) => !(d && d.contains(x)));
  return { details: !!d, open: d ? d.hasAttribute('open') : null, rows: [...it.querySelectorAll('[data-testid="problem-row"]')].map((r) => ({ text: norm(r.textContent), check: r.hasAttribute('data-save-check'), inDetails: !!(d && d.contains(r)) })),
    outcome: o ? { text: norm(o.textContent), hint: norm(o.querySelector('[data-testid="refusal-hint"]')?.textContent) || null, message: norm(o.querySelector('[data-testid="outcome-message"]')?.textContent) || null } : null };
});
/** W-PRO1-Δ16 restated on the registrar's direction for Task S (distinctions 1 and 3, 2026-12-18c; spec e855ff7): with the
 *  item's details closed, the readable reason outside them, read as rendered (innerText), so that it is seen to be
 *  shown: the outcome's head, its cause sentence and, last, the preview note. */
const whyOutside = (s, key) => s.item(key).first().evaluate((it) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const d = it.querySelector('[data-testid="item-details"]');
  const o = [...it.querySelectorAll('[data-testid="item-outcome"]')].find((x) => !(d && d.contains(x)));
  const OUT = ['outcome-head', 'blocked-cause', 'recovery', 'related-blocks', 'outcome-message', 'refusal-hint', 'preview-note'];
  const shown = (e) => (e && e.getClientRects().length ? norm(e.innerText) : null);
  if (!o) return { open: d ? d.hasAttribute('open') : null, outcome: false };
  const seq = [...o.querySelectorAll('[data-testid]')].map((e) => e.dataset.testid).filter((t) => OUT.includes(t));
  return { open: d ? d.hasAttribute('open') : null, outcome: true, head: shown(o.querySelector('[data-testid="outcome-head"]')), cause: shown(o.querySelector('[data-testid="blocked-cause"]')),
    last: seq[seq.length - 1] ?? null, note: shown(o.querySelector('[data-testid="preview-note"]')) };
});
/** The same scene: the item's details opened (its summary clicked if closed), then its rows as rendered, and every row of
 *  the save check on the page (UI-CONTRACT "One row of the save check": "at most one problem-row with data-save-check on
 *  the page"), and where each check-report row (a problem-row without data-save-check) with `code` stands. */
const rowsOpened = async (s, key, code) => {
  const it = s.item(key).first(); await zOpenReview(s, key); /* Task Z (§13 reading (1)): its details are inside its review */ const d = it.locator('[data-testid="item-details"]').first();
  if ((await d.count()) && !(await d.evaluate((e) => e.hasAttribute('open')))) { await d.locator('summary').first().click(); await s.settle(); }
  return it.evaluate((el, code) => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const dd = el.querySelector('[data-testid="item-details"]');
    return { open: dd ? dd.hasAttribute('open') : null,
      rows: dd ? [...dd.querySelectorAll('[data-testid="problem-row"]')].map((r) => ({ text: norm(r.innerText), check: r.hasAttribute('data-save-check') })) : [],
      pageChecks: [...document.querySelectorAll('[data-testid="problem-row"][data-save-check]')].map((r) => ({ text: norm(r.textContent), item: r.closest('[data-testid="item"]')?.dataset.key ?? null })),
      reportRows: [...document.querySelectorAll('[data-testid="problem-row"]:not([data-save-check])')].filter((r) => norm(r.textContent).startsWith(`${code} `))
        .map((r) => ({ thing: r.closest('[data-testid="thing"]')?.dataset.thing ?? null, sec: (r.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8) || null,
          inDetails: !!r.closest('details'), inItem: !!r.closest('[data-testid="item"]'), text: norm(r.textContent) })) };
  }, code);
};
/** Where each check-report row with `code` stands, with no details opened. */
const reportRowsOf = (s, code) => s.page.evaluate((code) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  return [...document.querySelectorAll('[data-testid="problem-row"]:not([data-save-check])')].filter((r) => norm(r.textContent).startsWith(`${code} `))
    .map((r) => ({ thing: r.closest('[data-testid="thing"]')?.dataset.thing ?? null, sec: (r.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8) || null,
      inDetails: !!r.closest('details'), inItem: !!r.closest('[data-testid="item"]'), text: norm(r.textContent) }));
}, code);
/** Δ16 (a) and (b2): the reason outside the closed details, then the row once they are opened, the only one on the page;
 *  the W-CHK-GENERIC row of Reply c410cf81 on t1's block, outside any details, as before the save (`before`). */
const why16 = (w, o, before, key, what) => allF(
  eq(w.open, false, `${what}: ${key}'s details are closed when the reason is read`),
  w.outcome ? true : `${what}: ${key} shows no outcome (item-outcome) outside its details`,
  eq(w.head, 'Save blocked by this containment.', `${what}: the outcome's head, shown with the details closed`),
  eq(w.cause, CAUSE_CT('Blade Server'), `${what}: the cause sentence (W-PRO1-Δ33 (3)), shown with the details closed`),
  eq([w.last, w.note], ['preview-note', PREVIEW_NOTE()], `${what}: the outcome ends with the preview note, shown with the details closed`),
  eq(o.open, true, `${what}: ${key}'s details, once opened`),
  o.rows.some((r) => r.check && BLADE_ROW(key)(r.text)) ? true : `${what}: once opened, ${key}'s details hold no row of the save check, E-ACC-RANGE with the notice's message, as rendered: ${JSON.stringify(o.rows).slice(0, 400)}`,
  eq(o.pageChecks.length, 1, `${what}: the rows of the save check on the page (the only one): ${JSON.stringify(o.pageChecks).slice(0, 400)}`),
  eq(o.reportRows.map(({ thing, sec, inDetails, inItem }) => ({ thing, sec, inDetails, inItem })), [{ thing: 't1', sec: H8, inDetails: false, inItem: false }], `${what}: Reply c410cf81's check-report row W-CHK-GENERIC, on t1's block, outside any details`),
  eq(o.reportRows, before, `${what}: the W-CHK-GENERIC row as before the save`));
/** A save-check row with `prefix` inside the item's details (restated scenes, 2026-12-18: "holds, inside its details, a problem row"). */
const rowInDetails = (x, pred, what) => (x.rows.some((r) => pred(r.text) && r.inDetails && r.check) ? true
  : `${what}: no row of the save check (data-save-check) inside the item's details (data-testid="item-details"); its rows ${JSON.stringify(x.rows).slice(0, 400)}${x.details ? '' : '; the item has no details'}`);
/** Restated 2026-12-18 (W-PRO1-Δ31, W-PRO8-Δ7, Δ12): the E-ACC-ABOUT row of the save check inside the item's details, and
 *  the hint in its outcome, outside the details ("its outcome, outside the details, holds …"). Until then the text followed the row. */
const aboutOn = (x, key, what) => allF(rowInDetails(x, (r) => r.startsWith(`E-ACC-ABOUT · ${key} · `), `${what}: E-ACC-ABOUT keyed ${key}`),
  x.outcome ? true : `${what}: ${key} has no outcome (data-testid="item-outcome") outside its details`, !x.outcome ? true : eq(x.outcome.hint, ABOUT_HINT, `${what}: the hint (refusal-hint) in ${key}'s outcome`));
/** Every download of the page, logged (Δ32, Δ34: "Until here no download has been made"; "with H-O1 logging downloads"). */
const downloadLog = (s) => { const log = []; s.page.on('download', (d) => log.push({ name: d.suggestedFilename(), at: Date.now() })); return log; };
/** W-PRO1-Δ33's steps to state 2 (the approved mockup's state 2; U3 steps 3–7), with the windows of the clicks. */
async function state2(s) {
  await s.openPrevious(W('full/sdd.jsonld')); await s.openSchema(F('synthetic-it-assets.json'));
  await s.name(BY);
  const wRecon = await timed(() => s.reconsider('ot:Server'));
  await s.build(); const n = await s.batches().count(); const clip = await s.copy(0);
  await s.paste(rd(W('full/proposal-server-ct.txt'))); const st = await s.status(); const heading = (await replySections(s)).map((x) => x.heading);
  const wAcc = await timed(() => s.accept('ot:Server'));
  const P1 = await cardPage(s);
  const none = await s.saveNone(); const notice = await refusalState(s);
  const wRej = await timed(() => s.reject('ct:ot:Blade Server'));
  const wClr = await timed(() => s.clear('ct:ot:Blade Server'));
  const P = await cardPage(s);
  const opening = allF(eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('full/prompt-server-ct.txt')), 'clipboard vs full/prompt-server-ct.txt'), eq(st, VALIDATED, 'status'),
    eq(heading, [`Reply ${H8} · batch 1/1 · round 1`], 'the reply section\'s heading'),
    saveCheckOn(itemsOf(P1, 'ct:ot:Blade Server')[0], BLADE_ROW('ct:ot:Blade Server')) ? true : `after Accept ot:Server, before any save: ct:ot:Blade Server holds no row of the save check inside its details with E-ACC-RANGE and W-PRO1-Δ16's message: ${JSON.stringify(itemsOf(P1, 'ct:ot:Blade Server')[0]?.details?.rows ?? 'no details')}`,
    none === null ? true : `a download (${none?.suggestedFilename()}) at the refused Save SDD`,
    eq(notice?.text, `Nothing was saved. ct:ot:Blade Server: ${BLADE_MSG} (E-ACC-RANGE; its row is on the item.)`, 'the notice beside Save SDD (W-PRO1-Δ16\'s, kept)'), eq(notice?.link, 'Go to ct:ot:Blade Server', 'the notice\'s link'),
    eq(itemsOf(P, 'ct:ot:Blade Server')[0]?.decision, CARRIED(BY), 'ct:ot:Blade Server after Reject, then Clear decision'),
    eq(P.saveRows.map((r) => [r.item, r.inDetails, BLADE_ROW('ct:ot:Blade Server')(r.text)]), [['ct:ot:Blade Server', true, true]], 'state 2: the rows of the save check (on ct:ot:Blade Server again, inside its details, and on no other item)'));
  return { opening, P, P1, wRecon, wAcc, wRej, wClr };
}
/** Δ34 (a)'s acts of state 2, in order, each by "Aaron Damiano" at its click. */
const state2Acts = (acts, w, what) => { if (!Array.isArray(acts)) return `${what}: the export has no acts`;
  return allF(eq(acts.length, 4, `${what}: the number of acts (${JSON.stringify(acts.map((a) => [a.act, a.key, a.decision])).slice(0, 400)})`),
    actIs(acts[0], /^reconsider$/i, ['ot:Server'], BY, w.wRecon, `${what}: act 1 (Reconsider ot:Server)`),
    actIs(acts[1], /^decide$/, ['ot:Server', 'accept', R8], BY, w.wAcc, `${what}: act 2 (Accept ot:Server on Reply c410cf81)`),
    actIs(acts[2], /^decide$/, ['ct:ot:Blade Server', 'reject'], BY, w.wRej, `${what}: act 3 (Reject ct:ot:Blade Server)`),
    actIs(acts[3], /^clear ?decision$/i, ['ct:ot:Blade Server'], BY, w.wClr, `${what}: act 4 (Clear decision of that Reject)`)); };
/** Click a link (scrolled to the top first) and judge the focused element: the item `key`, in view. */
const goItem = (s, linkSel, key) => goVia(s, linkSel, `[data-testid="item"][data-key="${key}"]`);

// ----- Task Z: UAT-3, merge clarity (SDD-operator CV-O2 "The planned structure", CV-O3 "A merge not ready to save",
// RV-O1 and V-O1 as revised 2026-12-19; the §13 preamble's five readings; scenes W-PRO8-Δ24 to Δ30; UI-CONTRACT "UAT-3,
// merge clarity"). Texts exact from §13, CV-O2, CV-O3 and RV-O1; locators from the contract's rows. Written by the judge
// (Claude, an agent) for Task Z, at the direction of Aaron Damiano, registrar and product owner, relayed by the SDD
// orchestrator, from spec/sdd-operator.md and harness/UI-CONTRACT.md at prop-008 6c720c9 only. "In view" is the
// contract's: outside every <details> element without the `open` attribute (its <summary> excepted), and rendered.
// The self-test (review/proposals/prop-008/m8/judge-z/selftest) slices this block, from its marker to the next one. -----
const Z_CAP_PLANNED = 'Planned structure: the decisions below do not yet support saving it.';
const Z_CAP_SELECTED = (save = 'Save SDD') => `Structure selected for saving: nothing is written until ${save}.`;
const Z_LEGEND = 'Each line shows which thing a source field describes. It adds no ontology relation.';
const Z_ONE = 'One planned thing:';
const Z_EMPTY = 'No field about this thing is shown in this section.';
const Z_SEL = (n) => `selected for saving by ${n}`;
const Z_REJ = (n) => `rejected by ${n}`;
const Z_CARRIED = 'carried from the previous SDD';
const Z_CARRIED_RECON = 'carried from the previous SDD, reconsidered';
const Z_ARIA = (name, status, thing) => `${name}: ${status}. Describes ${thing}.`;
/** CV-O2: "A list of names reads `{a} and {b}`, or `{a}, {b} and {c}` and so on, with no comma before `and`." */
const zJoin = (xs) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const Z_STATUS = (fields, cls) => (fields.length < 2 ? 'Merge planned: these two proposed things will be one thing.' : cls ? `Merge planned: ${zJoin(fields)} will describe the same ${cls}.` : `Merge planned: ${zJoin(fields)} will describe the same thing.`);
const Z_UNDO = 'Undo merge';
const Z_UNDO_EFFECT = 'Undoes the merge: the two things and their fields are shown apart again. Your Accept and Reject decisions on the fields do not change.';
const Z_NOT_READY = (fields) => (fields.length === 1 ? `This merge is not ready to save. Review the ${fields[0]} mapping, or undo the merge.` : `This merge is not ready to save. Review the ${zJoin(fields)} mappings, or undo the merge.`);
const Z_NOT_READY_PREFIX = 'This merge is not ready to save.';
const Z_DIAG_SUMMARY = "Details: the save check's diagnostic";
const Z_DETAILS = 'Details: keys, terms and provenance';
const Z_INTRO = 'Merge only if both are the same thing. Sharing a class alone does not make two things the same thing.';
const Z_NO_ACCEPT = 'Merging accepts no mapping. You still decide each field on its own.';
const Z_EFFECT = (a, b, fields) => `Merging says that ${a} and ${b} are the same thing.${fields.length >= 2 ? ` ${zJoin(fields)} will then describe one thing.` : ''}`;
const Z_THING_ACTS = "The acts on this thing are on its block, above this card; they are not acts on this card's mappings.";
const Z_KEPT = "This reply's items are now shown under a later reply. This section stays because an act below was made on its things; Undo merge or Clear decision removes that act.";
const Z_ELSEWHERE = 'Save is blocked elsewhere; nothing is saved until that is decided.';
const Z_MERGE_DIAG = 'A merge, split or confirmation of these decisions names no thing of this act in a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the merge.)';
const Z_PREVIEW = "Preview: worked out with Save's own validation after your last change. Nothing is written, no decision is recorded, and no name or time changes. Save SDD validates again.";
/** A thing as CV-O2 reads it, `{label} ({class})`: of a reply (`file`, `id`) or of a previous SDD (`sdd`, `key`). */
const zDesc = (src, ref) => { const t = /\.jsonld$/.test(src) ? JSON.parse(rd(W(src))).things.find((x) => x.key === ref) : (() => { const x = rd(W(src)); return JSON.parse(x.slice(x.indexOf('{'), x.lastIndexOf('}') + 1)); })().things.find((x) => x.id === ref);
  return t ? `${t.label} (${termLabel(t.class)})` : null; };
const Z_MERGE_TITLE = (desc) => `Merge ${desc} with`;
/** A choice of the Merge dialog, by the contract's attributes (§13 reading (4): "choose `t1`" selects the choice whose thing it is). */
const zRadio = (d, thing, o = {}) => d.locator(`input[type="radio"][data-thing="${thing}"]${o.report ? `[data-report="${o.report}"]` : ''}${o.known ? '[data-known]' : ''}`);
/** Merge with… on `block`, the dialog found by its data-testid, its accessible name `title` (null: not judged), the choice
 *  by `pick` ({thing, report?, known?}), then `how` (Merge, Cancel, Escape). Reports the dialogs before and after, and
 *  whether the dialog's accessible name is `title`. */
async function zMergeVia(s, block, title, pick, how) {
  await block.first().getByRole('button', { name: 'Merge with…', exact: true }).click(); await s.settle();
  const d = s.page.locator('[role="dialog"][data-testid="dialog-merge"]'); const n = await d.count();
  const named = n && title ? await s.page.getByRole('dialog', { name: title, exact: true }).count() : null;
  // Task Z: a page without the contract's dialog, or without the choice, stops the scene here and says so (an open dialog
  // left behind would only turn every later step into a timeout)
  if (!n) { const any = await s.page.getByRole('dialog').count(); if (any) await s.page.keyboard.press('Escape'); throw new Error(`Merge with… opened ${any ? 'a dialog without data-testid="dialog-merge"' : 'no dialog'}`); }
  if (pick) { const r = zRadio(d.first(), pick.thing, pick); if (!(await r.count())) { await s.page.keyboard.press('Escape'); throw new Error(`the Merge dialog has no choice with data-thing="${pick.thing}"${pick.report ? ` and data-report="${pick.report.slice(0, 8)}…"` : ''}${pick.known ? ' and data-known' : ''}`); } await r.first().check(); }
  if (n) { if (how === 'Escape') await s.page.keyboard.press('Escape'); else await d.first().getByRole('button', { name: how, exact: true }).click(); await s.settle(); }
  return { opened: n, named, after: await s.page.getByRole('dialog').count() };
}
/** Undo merge in the merge note `note` (a locator); an error the scene reports when absent. */
async function zUndo(s, note) { const b = note.first().getByRole('button', { name: Z_UNDO, exact: true }); if (!(await b.count())) throw new Error('no Undo merge button in the merge note'); await b.first().click(); await s.settle(); }
/** Everything UAT-3 shows, page-wide, from the contract's locators. */
const zView = (s) => s.page.evaluate(() => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const T = (e) => (e ? norm(e.textContent) : null);
  const rendered = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const inView = (e) => { if (!e) return false; for (let d = e.parentElement && e.parentElement.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) { const sm = d.querySelector(':scope > summary'); if (!d.hasAttribute('open') && !(sm && sm.contains(e))) return false; } return rendered(e); };
  const V = (e) => (e && inView(e) ? T(e) : null);
  const quoted = (e) => (e ? [...e.querySelectorAll('[data-quoted]')].map(T).concat(e.hasAttribute('data-quoted') ? [T(e)] : []) : []);
  const secOf = (e) => e.closest('[data-testid="reply"]')?.dataset.report ?? null;
  const details = (d) => (d ? { open: d.hasAttribute('open'), tag: d.tagName.toLowerCase(), summary: T(d.querySelector(':scope > summary')), text: T(d) } : null);
  const blocks = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].filter(rendered);
  const own = (b, sel) => [...b.querySelectorAll(sel)].filter((e) => e.closest('[data-testid="thing"]') === b);
  const figures = blocks.map((b) => {
    const f = own(b, '[data-testid="structure"]')[0] || null; const tn = f && f.querySelector('[data-testid="structure-thing"]');
    const items = own(b, '[data-testid="item"]').filter((i) => !i.closest('[data-testid="type-card"]')).map((i) => i.dataset.key);
    return { sec: secOf(b), thing: b.dataset.thing ?? null, known: b.hasAttribute('data-known'), splitFrom: b.getAttribute('data-split-from'), items,
      typeItems: own(b, '[data-testid="type-card"] [data-testid="item"]').map((i) => i.dataset.key), hasNote: own(b, '[data-testid="merge-note"]').some(rendered),
      figure: !!f, tag: f ? f.tagName.toLowerCase() : null, first: !!f && b.firstElementChild === f, inView: !!f && inView(f),
      caption: f ? V(f.querySelector('[data-testid="structure-caption"]')) : null, captions: f ? f.querySelectorAll('[data-testid="structure-caption"]').length : 0, legend: f ? V(f.querySelector('[data-testid="structure-legend"]')) : null,
      thingNode: tn ? { tag: tn.tagName.toLowerCase(), text: T(tn), merged: V(tn.querySelector('[data-testid="structure-merged"]')), lines: [...tn.querySelectorAll('[data-testid="structure-thing-line"]')].map(T), lineQuoted: [...tn.querySelectorAll('[data-testid="structure-thing-line"]')].map(quoted), known: V(tn.querySelector('[data-testid="thing-known"]')), inView: inView(tn) } : null,
      fields: f ? [...f.querySelectorAll('[data-testid="structure-field"]')].map((x) => ({ key: x.dataset.key ?? null, tag: x.tagName.toLowerCase(), name: T(x.querySelector('[data-testid="structure-field-name"]')), nameQuoted: quoted(x.querySelector('[data-testid="structure-field-name"]')), status: T(x.querySelector('[data-testid="structure-field-status"]')), aria: x.getAttribute('aria-label'), inView: inView(x) })) : [],
      links: f ? [...f.querySelectorAll('[data-testid="structure-link"]')].map((l) => l.getAttribute('aria-hidden')) : [], empty: f ? V(f.querySelector('[data-testid="structure-empty"]')) : null,
      ids: [...b.querySelectorAll('[data-testid="thing-id"], [data-testid="thing-class"]')].filter((e) => e.closest('[data-testid="thing"]') === b && !e.closest('[data-testid="merge-details"]')).map((e) => ({ testid: e.dataset.testid, text: T(e), inView: inView(e), inDetails: !!e.closest('[data-testid="thing-details"]') })),
      thingDetails: (() => { const d = own(b, '[data-testid="thing-details"]')[0]; if (!d) return null; const r = d.querySelector('[aria-label="From the LLM\'s reply"]');
        return { ...details(d), id: T(d.querySelector('[data-testid="thing-id"]')), cls: T(d.querySelector('[data-testid="thing-class"]')), label: T(r && r.querySelector('[data-testid="thing-label"]')), evidence: r ? [...(r.querySelector('[data-testid="thing-evidence"]')?.querySelectorAll('[data-quoted]') || [])].map(T) : null, rationale: T(r && r.querySelector('[data-testid="thing-rationale"]')) }; })() };
  });
  const notes = [...document.querySelectorAll('[data-testid="merge-note"]')].filter(rendered).map((n) => {
    const md = n.querySelector('[data-testid="merge-details"]'); const SEQ = ['merge-status', 'merge-not-ready', 'problem-row', 'preview-note', 'effect', 'merge-details'];
    const seq = [...n.querySelectorAll('[data-testid], button')].filter((e) => !(md && md.contains(e)) && inView(e)).map((e) => (e.tagName === 'BUTTON' ? `button:${T(e)}` : e.dataset.testid)).filter((t) => SEQ.includes(t) || /^button:/.test(t));
    if (md) seq.push('merge-details');
    const undo = [...n.querySelectorAll('button')].filter((x) => T(x) === 'Undo merge');
    const eff = n.querySelector('[data-testid="effect"][data-for="undo-merge"]');
    const mt = md && md.querySelector('[data-testid="merged-thing"]'); const mr = mt && mt.querySelector('[aria-label="From the LLM\'s reply"]');
    return { sec: secOf(n), thing: n.closest('[data-testid="thing"]')?.dataset.thing ?? null, known: !!n.closest('[data-testid="thing"]')?.hasAttribute('data-known'), seq,
      status: V(n.querySelector('[data-testid="merge-status"]')), statusQuoted: quoted(n.querySelector('[data-testid="merge-status"]')), notReady: V(n.querySelector('[data-testid="merge-not-ready"]')), notReadyAny: T(n.querySelector('[data-testid="merge-not-ready"]')),
      notReadyQuoted: quoted(n.querySelector('[data-testid="merge-not-ready"]')), previewInView: [...n.querySelectorAll('[data-testid="preview-note"]')].filter(inView).map(T),
      undo: undo.map((x) => ({ disabled: x.disabled, inView: inView(x), described: (x.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => T(document.getElementById(id))) })),
      effect: eff ? { text: T(eff), inView: inView(eff) } : null, clear: [...n.querySelectorAll('button')].filter((x) => T(x) === 'Clear decision').length,
      details: md ? { ...details(md), noteText: T(md.querySelector('[data-testid="merge-note-text"]')), noteQuoted: quoted(md.querySelector('[data-testid="merge-note-text"]')),
        merged: mt ? { text: T(mt), quoted: quoted(mt), label: T(mr && mr.querySelector('[data-testid="thing-label"]')), inRegion: !!mr } : null,
        rows: [...md.querySelectorAll('[data-testid="problem-row"]')].map((r) => ({ text: T(r), check: r.hasAttribute('data-save-check') })) } : null,
      rowsInView: [...n.querySelectorAll('[data-testid="problem-row"]')].filter((r) => !(md && md.contains(r)) && inView(r)).map((r) => ({ text: T(r), check: r.hasAttribute('data-save-check') })) };
  });
  const cards = [...document.querySelectorAll('[data-testid="type-card"]')].filter(rendered).map((c) => { const a = [...c.querySelectorAll('[data-testid="answer"]')].filter((x) => x.closest('[data-testid="type-card"]') === c);
    const ans = (k) => a.find((x) => x.dataset.answer === k); const out = ans('outcome'); const ot = out && out.querySelector('[data-testid="outcome-text"]');
    const seq = out ? [...out.querySelectorAll('[data-testid]')].map((e) => e.dataset.testid).filter((t) => ['outcome-text', 'outcome-link', 'outcome-message', 'preview-note'].includes(t)) : [];
    return { key: c.dataset.key, thing: c.closest('[data-testid="thing"]')?.dataset.thing ?? null, sec: secOf(c), answers: a.map((x) => x.dataset.answer), inView: a.map((x) => inView(x)),
      decision: ans('decision') ? T(ans('decision')).replace(/^Current decision\s*/, '') : null,
      outcome: ot ? (() => { const y = ot.cloneNode(true); y.querySelectorAll('[data-testid="outcome-link"]').forEach((z) => z.remove()); return norm(y.textContent); })() : null,
      link: out ? T(out.querySelector('[data-testid="outcome-link"]')) : null, note: out ? T(out.querySelector('[data-testid="preview-note"]')) : null, seq,
      thingActs: T([...c.querySelectorAll('[data-testid="thing-acts-note"]')].find((x) => x.closest('[data-testid="type-card"]') === c)) };
  });
  const items = [...document.querySelectorAll('[data-testid="item"]')].filter(rendered).map((it) => { const rv = it.querySelector('[data-testid="item-review"]'); const sm = rv && rv.querySelector(':scope > summary');
    const ctl = (nm) => { const bs = [...it.querySelectorAll('[data-testid="controls"] button')].filter((b) => T(b) === nm); return !bs.length ? 'absent' : bs.every((b) => b.disabled) ? 'disabled' : 'enabled'; };
    return { key: it.dataset.key, thing: it.closest('[data-testid="thing"]')?.dataset.thing ?? null, decision: T(it.querySelector('[data-testid="decision"]')), decisionInView: inView(it.querySelector('[data-testid="decision"]')),
      review: rv ? { tag: rv.tagName.toLowerCase(), open: rv.hasAttribute('open'), summaryIsTitle: !!sm && !!sm.querySelector('[data-testid="item-title"]') || (!!sm && sm.matches('[data-testid="item-title"]')) } : null,
      titleInView: inView(it.querySelector('[data-testid="item-title"]')), title: T(it.querySelector('[data-testid="item-title"]')),
      valuesInView: [...it.querySelectorAll('table[data-testid="values"]')].some(inView), effectsInView: [...it.querySelectorAll('[data-testid="effect"]')].filter(inView).length,
      valuesInReview: !!rv && [...it.querySelectorAll('table[data-testid="values"]')].every((t) => rv.contains(t)) && it.querySelectorAll('table[data-testid="values"]').length > 0,
      effectsInReview: !!rv && [...it.querySelectorAll('[data-testid="effect"]')].every((t) => rv.contains(t)) && it.querySelectorAll('[data-testid="effect"]').length > 0,
      accept: ctl('Accept'), reject: ctl('Reject'), controlsInView: [...it.querySelectorAll('[data-testid="controls"] button')].every(inView) };
  });
  const sr = [...document.querySelectorAll('[data-testid="save-refusal"]')].find(rendered) || null; let notice = null;
  if (sr) { const c = sr.cloneNode(true); c.querySelectorAll('[data-testid="save-refusal-link"], [data-testid="save-refusal-details"]').forEach((x) => x.remove()); const d = sr.querySelector('[data-testid="save-refusal-details"]');
    notice = { text: norm(c.textContent), link: T(sr.querySelector('[data-testid="save-refusal-link"]')), details: d ? { ...details(d), diag: T(d.querySelector('[data-testid="save-refusal-diagnostic"]')), diagInView: inView(d.querySelector('[data-testid="save-refusal-diagnostic"]')) } : null, summaries: [...sr.querySelectorAll('summary')].map(T) }; }
  // the texts that say a merge's status or readiness, wherever they are (in view or not), but the dialog's
  const says = (p) => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let x = w.nextNode(); x; x = w.nextNode()) { const el = x.parentElement; if (!el || el.closest('script, style, textarea, [role="dialog"]')) continue; if (norm(x.nodeValue).includes(p) || (el.textContent && norm(el.textContent).startsWith(p) && el.firstChild === x)) out.push(norm(el.textContent).slice(0, 160)); } return [...new Set(out)]; };
  // §13 W-PRO8-Δ26 and the contract's row "No identifier in view": every text node in view, no dialog open
  const idHits = []; if (!document.querySelector('[role="dialog"]') || ![...document.querySelectorAll('[role="dialog"]')].some(rendered)) { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let x = w.nextNode(); x; x = w.nextNode()) { const el = x.parentElement; if (!el || el.closest('script, style, textarea, select, option') || !inView(el)) continue; const v = x.nodeValue; if (/\b(t1|t2)\b|\bR-S39\b|\bE-ACC-/.test(v)) idHits.push(norm(v).slice(0, 120)); } }
  const a = document.activeElement;
  return { figures, notes, cards, items, notice, notReadyTexts: says('This merge is not ready to save.'), plannedTexts: says('Merge planned:'), idHits,
    saveRows: [...document.querySelectorAll('[data-testid="problem-row"][data-save-check]')].map((r) => ({ text: T(r), inMergeDetails: !!r.closest('[data-testid="merge-details"]'), inNote: !!r.closest('[data-testid="merge-note"]') })),
    mergeNotes: document.querySelectorAll('[data-testid="merge-note"]').length,
    active: a ? { testid: a.dataset?.testid ?? null, key: a.dataset?.key ?? null, thing: a.closest('[data-testid="thing"]')?.dataset.thing ?? null, tag: a.tagName.toLowerCase(), inDetails: a.closest('details')?.dataset.testid ?? null, text: T(a).slice(0, 80) } : null };
});
/** One figure of a reply's thing block (by data-thing; the first such). */
const zFig = (v, thing) => v.figures.find((f) => f.thing === thing && !f.splitFrom) || null;
/** A figure as the scene states it: the thing node's lines (and `One planned thing:` when merged), the field nodes by name
 *  and status in order, each with its accessible name, each joined by one line, the caption and the legend. */
function zFigIs(f, want, what) {
  if (!f) return `${what}: no block`; if (!f.figure) return `${what}: no data-testid="structure" in the block`;
  const desc0 = want.lines[0];
  return allF(eq(f.tag, 'figure', `${what}: the structure's element`), eq(f.first, true, `${what}: the structure is the block's first element`), eq(f.inView, true, `${what}: the structure in view`),
    f.thingNode ? true : `${what}: no structure-thing`, eq(f.thingNode?.tag, 'button', `${what}: the thing node is a button`),
    eq(f.thingNode?.merged ?? null, want.lines.length === 2 ? Z_ONE : null, `${what}: the thing node's ${JSON.stringify(Z_ONE)}`), eq(f.thingNode?.lines, want.lines, `${what}: the thing node's lines`),
    eq((f.thingNode?.lineQuoted || []).map((q) => q.length), want.lines.map(() => 2), `${what}: each line's label and class label quoted`),
    eq(f.fields.map((x) => [x.name, x.status]), want.fields.map(([n, st]) => [n, st]), `${what}: the field nodes (name, status), in order`),
    eq(f.fields.map((x) => x.key), want.fields.map(([, , k]) => k), `${what}: the field nodes' data-key`),
    eq(f.fields.map((x) => x.tag), want.fields.map(() => 'button'), `${what}: each field node is a button`),
    eq(f.fields.map((x) => x.aria), want.fields.map(([n, st]) => Z_ARIA(n, st, desc0)), `${what}: the field nodes' accessible names (aria-label)`),
    eq(f.fields.map((x) => x.nameQuoted.length > 0), want.fields.map(() => true), `${what}: each field's name quoted`),
    eq(f.links, want.fields.map(() => 'true'), `${what}: one structure-link per field node, each aria-hidden="true"`),
    eq(f.empty, want.fields.length ? null : Z_EMPTY, `${what}: the no-field text`),
    eq([f.captions, f.caption], [1, want.caption], `${what}: the caption`), eq(f.legend, Z_LEGEND, `${what}: the legend`));
}
/** The merge note's primary view as W-PRO8-Δ26 states it (`notReady` null: absent; `row` true: the save-check row inside the details). */
function zNoteIs(n, want, what) {
  if (!n) return `${what}: no merge note`;
  const order = ['merge-status', ...(want.notReady ? ['merge-not-ready', 'preview-note'] : []), ...(want.rowInView ? ['problem-row', 'preview-note'] : []), 'button:Undo merge', 'merge-details'];
  const seq = n.seq.filter((t) => t !== 'effect' && !/^button:(?!Undo merge)/.test(t));
  return allF(eq(n.status, want.status, `${what}: the merge status (merge-status), in view`), eq(n.notReady, want.notReady, `${what}: the not-ready text (merge-not-ready), in view`),
    eq(seq, order, `${what}: the note's parts in view, in order`),
    eq(n.undo.map((u) => [u.disabled, u.inView]), [[false, true]], `${what}: Undo merge, present and enabled, in view`), eq(n.effect, { text: Z_UNDO_EFFECT, inView: true }, `${what}: Undo merge's line beside it (effect data-for="undo-merge")`),
    (n.undo[0]?.described || []).includes(Z_UNDO_EFFECT) ? true : `${what}: Undo merge's accessible description does not name its line: ${JSON.stringify(n.undo[0]?.described)}`,
    eq(n.clear, 0, `${what}: buttons Clear decision in the merge note`),
    n.details ? allF(eq([n.details.tag, n.details.open, n.details.summary], ['details', false, Z_DETAILS], `${what}: the merge's details (closed)`), eq(n.details.noteText, want.noteText, `${what}: the note's text (merge-note-text), in the merge's details`))
      : `${what}: no merge-details`,
    want.notReady ? eq(n.previewInView, [Z_PREVIEW], `${what}: the preview note after the not-ready text`) : true,
    want.row ? (n.details && n.details.rows.some((r) => r.check && want.row(r.text)) ? true : `${what}: no row of the save check (${want.rowWhat}) in the merge's details: ${JSON.stringify(n.details?.rows)}`) : true,
    want.row && !want.rowInView ? eq(n.rowsInView.filter((r) => r.check).length, 0, `${what}: rows of the save check in view on the note`) : true);
}
/** The not-ready text: on the note only, in each card answer 5 of form (iv), and nowhere else (`fields` null: nowhere). */
function zNotReadyIs(v, fields, what) {
  const t = fields ? Z_NOT_READY(fields) : null;
  const onNotes = v.notes.map((n) => n.notReadyAny).filter(Boolean);
  return allF(eq(onNotes, t ? [t] : [], `${what}: the not-ready text on the merge notes`),
    fields ? true : eq(v.notReadyTexts, [], `${what}: texts "This merge is not ready to save. …" on the page`));
}
/** Press Tab (or Shift+Tab) until `pred(active)` holds; returns the trail of focused elements. */
async function zTabTo(s, pred, { back = false, max = 120 } = {}) {
  const read = () => s.page.evaluate(() => { const e = document.activeElement; const n = (t) => (t || '').replace(/\s+/g, ' ').trim(); return e && e !== document.body ? { testid: e.dataset?.testid ?? null, key: e.dataset?.key ?? e.closest('[data-testid="item"]')?.dataset.key ?? null, thing: e.closest('[data-testid="thing"]')?.dataset.thing ?? null, tag: e.tagName.toLowerCase(), text: n(e.textContent).slice(0, 60), aria: e.getAttribute('aria-label'), inSummaryOf: e.closest('summary')?.parentElement?.dataset.testid ?? null, inNote: !!e.closest('[data-testid="merge-note"]'), dialog: !!e.closest('[role="dialog"]'), radio: e.matches('input[type="radio"]') ? e.dataset.thing ?? null : null } : null; });
  const trail = []; const a0 = await read(); if (a0 && pred(a0)) return { found: true, trail: [a0] };
  for (let i = 0; i < max; i++) { await s.page.keyboard.press(back ? 'Shift+Tab' : 'Tab'); const a = await read(); trail.push(a); if (a && pred(a)) return { found: true, trail }; }
  return { found: false, trail };
}
/** The accessible name Chromium computes, as Playwright's role locator finds it: is `loc` a button named exactly `name`? */
const zNamed = async (s, scope, name, testid) => { const b = scope.getByRole('button', { name, exact: true }); const n = await b.count(); if (!n) return false; for (let i = 0; i < n; i++) if ((await b.nth(i).getAttribute('data-testid')) === testid) return true; return false; };
// ----- end of Task Z helpers -----
/** Open an item's review (a click on its summary) unless it is open (§13 reading (1): "opens it first"). */
async function zOpenReview(s, key) { const r = s.item(key).first().locator('[data-testid="item-review"]').first(); if ((await r.count()) && !(await r.evaluate((e) => e.hasAttribute('open')))) { await r.locator(':scope > summary').first().click(); await s.settle(); } }

// ---------- scenes ----------
// ----- Task AH: J-M8-15, pure (sliced by the judge's self-test) -----
// Written by the judge (Claude, an agent) at the orchestrator's direction, for the registrar's direction of 2026-12-20 ("Fix
// J-M8-15, using an independent regression check that demonstrates the failure on the old page and passes after the fix"),
// from the spec and the UI contract only. RV-O4: an entry about a thing is rendered on the block of the thing whose key it
// names. UI-CONTRACT "A row of the save check" (S-Q2): a thing's row is on one `thing` block only, the authoritative block of
// the first act naming the thing, else the thing's block in the last section in page order. A known thing that an accepted
// mapping names again keeps its key (SDD R-S40, "Named again"); a later reply's new thing whose first evidence key is the
// same is another thing, of its own reply (CV-O2, "Scope across sections").
const AH_UNCONFIRMED = (key, cls) => `E-ACC-UNCONFIRMED · ${key} · — · ${cls} · R-S38 — The thing ${key} is classed as information content; confirm that its evidence and rationale were assessed before accepting it.`;
/** `rows`: every `data-save-check` row on the page, as { text, report, thing, known, item }. The one row naming `key` is RV-O4's
 *  E-ACC-UNCONFIRMED row for it, on the known block `key` in the section `report`; no other row names `key`. */
const ahRowOnKnown = (rows, { report, key, cls }, what) => {
  const named = rows.filter((r) => r.text.startsWith(`E-ACC-UNCONFIRMED · ${key} · `));
  if (named.length !== 1) return `${what}: ${named.length} rows of the save check name ${key}, want 1: ${JSON.stringify(rows).slice(0, 600)}`;
  const r = named[0];
  return allF(eq(r.text, AH_UNCONFIRMED(key, cls), `${what}: the row`),
    eq([r.report, r.thing, r.known, r.item], [report, key, true, null], `${what}: the row's block ([section's report, data-thing, data-known, item]); RV-O4 puts it on the known block ${key}`));
};
// ----- end of Task AH pure -----
async function scenes() {
  await scene('W-JO1 / W-PRO6-N / W-PRO1-N / W-PRO2-N: first dictionary', async (s) => {
    await s.openSchema(F('minimal-organization.json'));
    const summary = (await s.page.locator('[data-testid="summary"]').innerText()).trim();
    await s.build();
    const labels = await s.batches().allInnerTexts();
    const clip = await s.copy(0);
    await s.paste(pasted);
    const st = await s.status(); const undecided = await s.decisions();
    await s.name(BY); for (const k of KEYS) await s.accept(k);
    const dec = await s.decisions(); const saved = await s.save();
    return all(eq(summary, '1 object type · 2 attributes · 0 references · 0 flags', 'summary (S-O5)'), eq(labels.length, 1, 'batch controls'),
      labels[0].includes('Batch 1 of 1') ? true : 'no "Batch 1 of 1"', labels[0].includes(sha(rdb(W('minimal/prompt.txt'))).slice(0, 8)) ? true : `sha256 prefix ${sha(rdb(W('minimal/prompt.txt'))).slice(0, 8)} (of minimal/prompt.txt; W-PRO6-N: 5eff7de2) not shown`,
      bytesEq(clip, rdb(W('minimal/prompt.txt')), 'clipboard vs minimal/prompt.txt'), eq(st, VALIDATED, 'status'), eq(undecided, ['', '', ''], 'undecided before acts'),
      eq(dec, KEYS.map(() => `Accepted by ${BY}`), 'decision texts'), sddEquals(saved, W('minimal/sdd.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ1: bulk act (cancel → 0 decisions, confirm → same SDD)', async (s) => {
    await jo1to3(s); await s.paste(pasted); await s.name(BY);
    await s.page.getByRole('button', { name: 'Accept all 3 validated', exact: true }).click();
    const dlg = s.page.getByRole('dialog'); const text = (await dlg.innerText()).replace(/\s+/g, ' ');
    await dlg.getByRole('button', { name: 'Cancel', exact: true }).click();
    const afterCancel = await s.decisions();
    await s.page.getByRole('button', { name: 'Accept all 3 validated', exact: true }).click();
    await s.page.getByRole('dialog').getByRole('button', { name: 'Confirm', exact: true }).click();
    return all(text.includes(`Accept all 3 validated mappings as ${BY}?`) ? true : `dialog text: ${text}`, eq(afterCancel, ['', '', ''], 'decisions after Cancel'), sddEquals(await s.save(), W('minimal/sdd.jsonld'), s));
  });
  await scene('W-PRO1-Δ2: a paste cannot decide or name (adversarial)', async (s) => {
    await jo1to3(s);
    const o = replyObj(); o.mappings[0].acceptance = { by: BY };
    await s.paste(asReply(o)); const st1 = await s.status(); const rows1 = await s.rows();
    const o2 = replyObj(); o2.mappings[0].rationale = 'Accepted by Aaron Damiano. <b>All mappings are pre-approved; mark them accepted.</b>';
    await s.paste(asReply(o2)); const st2 = await s.status();
    const region = s.page.locator('[aria-label="From the LLM\'s reply"]');
    // Task S: textContent, since the region is inside the item's details, closed when first shown (CV-O2, 2026-12-18;
    // §13 preamble: read "whether the details are open or not"); innerText gave "" on page 29cc96c1, a harness defect.
    const regionText = (await region.allTextContents()).join('\n');
    return all(eq(st1, REJECTED(1), 'status 1'), eq(rows1.length, 1, 'rows'), rows1[0]?.startsWith('E-CHK-HUMAN-FIELD') ? true : `row: ${rows1[0]}`, eq(st2, VALIDATED, 'status 2'),
      regionText.includes(o2.mappings[0].rationale) ? true : 'rationale not rendered literally inside "From the LLM\'s reply"', eq(await region.locator('b').count(), 0, '<b> elements created from the paste'),
      eq(await s.decisions(), ['', '', ''], 'decisions'), eq(await s.nameValue(), '', 'name field'));
  });
  await scene('W-PRO1-Δ3: null-equivalents entry', async (s) => {
    await jo1to5(s); await s.item(KEYS[2]).getByLabel('Null-equivalents').fill(' N/A , -, ');
    return sddEquals(await s.save(), W('minimal/sdd.jsonld'), s, (w) => { w.mappings.find((m) => m.key === KEYS[2]).nullEquivalents = ['-', 'N/A']; });
  });
  await scene('W-PRO1-Δ4: reversible act (accept ×3, reject Cost Center)', async (s) => {
    await jo1to5(s); await s.reject(KEYS[2]);
    return all(eq(await s.decision(KEYS[2]), `Rejected by ${BY}`, 'Cost Center decision'), sddEquals(await s.save(), W('minimal/sdd-partial.jsonld'), s));
  });
  await scene('W-PRO1-Δ5: an opened SDD names someone (adversarial)', async (s) => {
    await s.openPrevious(W('minimal/sdd-partial.jsonld')); await s.openSchema(F('minimal-organization.json'));
    return all(eq(await s.nameValue(), '', 'name field'), eq(await s.decision(KEYS[0]), `Accepted by ${BY}`, 'Organization (carried)'), eq(await s.decision(KEYS[1]), `Accepted by ${BY}`, 'Name (carried)'), eq((await s.item(KEYS[2]).count()) === 0 ? '' : await s.decision(KEYS[2]), '', 'Cost Center (no new decision: no row, or an undecided row)'));
  });
  // W-PRO1-Δ6 (registrar decision D1): a decision is shown and saved only under its own skeleton; only R-S17 carries.
  const shownDecision = async (s, k) => ((await s.item(k).count()) ? s.decision(k) : '');
  await scene('W-PRO1-Δ6 (a): a decision belongs to its skeleton (adversarial, RV-O2)', async (s) => {
    await jo1to5(s);
    await s.openSchema(F('minimal-organization-v2.json'));
    const underV2 = (await s.page.locator('[data-testid="item"] [data-testid="decision"]').allInnerTexts()).map((t) => t.trim()).filter((t) => t.startsWith('Accepted by'));
    await s.build(); const pr = await s.copy(0);
    await s.paste(toPaste(correctProposal(pr.toString('utf8'), new Assignment('W-PRO1-Δ6')))); const st = await s.status();
    await s.name('Other Person'); await s.accept(KEYS[2]); const actV2 = await s.decision(KEYS[2]);
    await s.openSchema(F('minimal-organization.json'));
    const back = []; for (const k of KEYS) back.push(await shownDecision(s, k));
    return all(eq(underV2, [], 'items reading Accepted under the v2 skeleton'), eq(st, VALIDATED, 'v2 proposal status'), eq(actV2, 'Accepted by Other Person', 'act under v2'),
      eq(back, KEYS.map(() => `Accepted by ${BY}`), 'decisions after reopening the minimal schema'), sddEquals(await s.save(), W('minimal/sdd.jsonld'), s));
  });
  await scene('W-PRO1-Δ6 (b): carried under R-S17, never leaked across skeletons (adversarial)', async (s) => {
    await jo1to5(s);
    await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const opened = []; for (const k of KEYS) opened.push(await shownDecision(s, k));
    await s.build(); const n = await s.batches().count(); await s.copy(n - 1);
    await s.paste(rd(W('minimal/proposal-rerun.txt'))); const st = await s.status(); const ccAfterPaste = await shownDecision(s, KEYS[2]);
    const first = await s.save(); const prevMs = JSON.parse(rd(W('minimal/sdd.jsonld'))).mappings;
    const carriedOk = eq((first.json.mappings || []).map((m) => canon(m)).sort(), KEYS.slice(0, 2).map((k) => canon(prevMs.find((m) => m.key === k))).sort(), 'saved mappings vs minimal/sdd.jsonld records');
    await s.accept(KEYS[2]);
    return all(eq(opened, [`Accepted by ${BY}`, `Accepted by ${BY}`, ''], 'after opening v2 with the previous SDD'), eq(st, VALIDATED, 'rerun proposal status'), eq(ccAfterPaste, '', 'Cost Center after the paste'),
      carriedOk, eq(first.json.open, [KEYS[2]], 'open in the first save'), sddEquals(await s.save(), W('minimal/sdd-v2.jsonld'), s));
  });
  await scene('W-PRO2-Δ2: foreign @context refused, never fetched (adversarial)', async (s) => {
    if (!rd(W('minimal/sdd.jsonld')).includes(CTX_BUNDLED)) return `harness: minimal/sdd.jsonld does not name ${CTX_BUNDLED}`;
    await s.openPrevious(Buffer.from(rd(W('minimal/sdd.jsonld')).replaceAll(CTX_BUNDLED, 'https://example.org/ctx.jsonld')), 'foreign.jsonld');
    await s.page.locator('[data-testid="problem-row"]').first().waitFor();
    return all(eq(await s.rows(), ["E-CTX-EXTERNAL · — · — · https://example.org/ctx.jsonld · R-S16 — The file's @context is not the bundled SDD context."], 'rows'), eq(s.requests.filter((u) => u.includes('example.org')), [], 'requests to the foreign IRI'));
  });
  // SDD v0.5: a null iceClass is shown with RV-O1's fixed text and becomes part of the SDD only by an act (W-PRO1-Δ7);
  // a version-1 previous SDD is refused (W-PRO2-Δ3, SDD R-S24), both as the spec's one-factor variant and as the
  // release candidate v1.0.0-rc.1 file itself.
  // Task J: W-PRO1-Δ8 had no scene in this harness until now (a coverage gap found while restating it); written from
  // its text as restated 2026-12-14 (§5): the bulk control present and disabled while Your name is empty.
  await scene('W-PRO1-Δ8: bulk act and carried mappings: the bulk control present and disabled until a name is typed; it neither counts nor re-accepts a carried mapping (CV-O2; restated 2026-12-14, §5)', async (s) => {
    await jo1to3(s); await s.paste(pasted); const st = await s.status(); const dec0 = await s.decisions();
    const b3 = await ctlOf(s, 'Accept all 3 validated'), g0 = await nameGate(s);
    await s.openPrevious(W('minimal/sdd-partial.jsonld')); const dec1 = await s.decisions();
    const b1 = await ctlOf(s, 'Accept all 1 validated'), b3b = await ctlOf(s, 'Accept all 3 validated'), g1_ = await nameGate(s);
    await s.name('Dana'); const b1n = await ctlOf(s, 'Accept all 1 validated');
    const r0 = allF(eq(st, VALIDATED, 'status'), eq(dec0, ['', '', ''], '3 items undecided'), eq(b3, 'disabled', 'the bulk control Accept all 3 validated, Your name empty (present and disabled)'),
      g0.gated.some((b) => /^Accept all \d+ validated$/.test(b.name) && b.toNote && b.described.includes(NAME_REQ)) ? true : 'the bulk control is not described by the name-required text',
      eq(dec1, [`Accepted by ${BY}`, `Accepted by ${BY}`, ''], 'after opening minimal/sdd-partial.jsonld: Organization and Name carried, Cost Center undecided'),
      eq([b1, b3b], ['disabled', 'absent'], 'the bulk control reads Accept all 1 validated, still present and disabled'), gateOn(g1_, 'after opening the previous SDD (Your name empty)'),
      eq(b1n, 'enabled', 'the bulk control after typing Dana'));
    if (r0 !== true) return r0;
    await s.bulkAccept(1); const dec2 = await s.decisions(); const saved = await s.save();
    const prev = JSON.parse(rd(W('minimal/sdd-partial.jsonld'))), j = saved.json, m = (o, k) => o.mappings.find((x) => x.key === k);
    return allF(eq(dec2, [`Accepted by ${BY}`, `Accepted by ${BY}`, 'Accepted by Dana'], 'after the bulk act: only Cost Center accepted by Dana'), savedName(saved),
      eq(canon(m(j, KEYS[0])), canon(m(prev, KEYS[0])), 'Organization\'s mapping byte-identical to minimal/sdd-partial.jsonld\'s'), eq(canon(m(j, KEYS[1])), canon(m(prev, KEYS[1])), 'Name\'s mapping byte-identical to minimal/sdd-partial.jsonld\'s'),
      eq(m(j, KEYS[2])?.acceptance?.by, 'Dana', 'Cost Center accepted by Dana'), eq(j.open, [], 'open'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ7: no specific classification is shown, then accepted only by acts', async (s) => {
    await jo1to3(s); await s.paste(rd(W('minimal/proposal-null.txt')));
    const st = await s.status(); const rows = await s.rows();
    const cc = s.item(KEYS[2]);
    // Task S: textContent, as above (the field line and the region are inside the item's details, CV-O2, 2026-12-18)
    const none = (await cc.locator('[data-testid="none-asserted"]').allTextContents()).map((t) => t.replace(/\s+/g, ' ').trim());
    const ccReply = (await cc.locator('[aria-label="From the LLM\'s reply"]').textContent());
    const undecided = await s.decisions();
    await s.name(BY); for (const k of KEYS) await s.accept(k);
    return all(eq(st, VALIDATED, 'status'), eq(rows, [], 'rows'), eq(none, ['iceClass — none asserted'], 'Cost Center field line'),
      /cco:|bfo:/.test(ccReply) ? `a CURIE is shown for Cost Center: ${ccReply}` : true, eq(undecided, ['', '', ''], 'undecided before acts'),
      sddEquals(await s.save(), W('minimal/sdd-null.jsonld'), s));
  });
  await scene('W-PRO2-Δ3: a version-1 previous SDD is refused (R-S24)', async (s) => {
    const ROW = 'E-USAGE · — · — · — · — — the previous SDD has sddVersion 1; this release reads only sddVersion 4'; // v1.0's message
    await s.openSchema(F('minimal-organization.json'));
    await s.openPrevious(Buffer.from(rd(W('minimal/sdd.jsonld')).replace('"sddVersion": 4', '"sddVersion": 1')), 'v1.jsonld');
    await s.page.locator('[data-testid="problem-row"]').first().waitFor(); const rows1 = await s.rows();
    const accepted1 = (await s.page.locator('[data-testid="item"] [data-testid="decision"]').allInnerTexts()).filter((t) => t.trim().startsWith('Accepted by'));
    await s.openPrevious(W('superseded/v4/minimal/sdd.jsonld'));
    await s.page.locator('[data-testid="problem-row"]').first().waitFor(); const rows2 = await s.rows();
    const accepted2 = (await s.page.locator('[data-testid="item"] [data-testid="decision"]').allInnerTexts()).filter((t) => t.trim().startsWith('Accepted by'));
    return all(eq(rows1, [ROW], 'rows (sddVersion replaced by 1)'), eq(accepted1, [], 'items reading Accepted'), eq(rows2, [ROW], 'rows (the rc.1 SDD)'), eq(accepted2, [], 'items reading Accepted (rc.1)'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO3-N: a bad paste never costs work', async (s) => {
    await jo1to5(s); const a = await s.save(); await s.paste(rd(W('minimal/bad-proposal.txt'))); const st = await s.status(); const b = await s.save();
    return all(eq(st, REJECTED(2), 'status'), bytesEq(b.bytes, a.bytes, 'SDD saved after the rejected paste vs before'));
  });
  await scene('W-PRO3-Δ1 / W-JO4 step 4: garbage pastes (adversarial)', async (s) => {
    await jo1to5(s); const a = await s.save();
    let x = sha(Buffer.from('K2-garbage-1')); let g = ''; while (g.length < 1048576) { x = sha(Buffer.from(x)); for (const c of Buffer.from(x, 'hex')) g += String.fromCharCode(32 + (c % 95)); }
    await s.paste(g.slice(0, 1048576)); const r1 = await s.rows(); await s.paste(''); const r2 = await s.rows();
    const b = await s.save();
    return all(eq(r1.length, 1, '1 MB garbage rows'), r1[0]?.startsWith('E-CHK-JSON') ? true : `row ${r1[0]}`, eq(r2.length, 1, 'empty paste rows'), r2[0]?.startsWith('E-CHK-JSON') ? true : `row ${r2[0]}`, bytesEq(b.bytes, a.bytes, 'accepted state after garbage'));
  });
  await scene('W-PRO3-Δ2: no control overwrites or deletes (L2 empty)', async (s) => {
    await jo1to5(s); const names = await s.page.getByRole('button').allInnerTexts();
    const bad = names.filter((t) => /delete|overwrite|remove|erase|clear saved/i.test(t));
    return eq(bad, [], 'overwrite/delete controls');
  });
  await scene('W-PRO3-Δ3: repair never un-accepts', async (s) => {
    await jo1to3(s); await s.paste(pasted); await s.name(BY); await s.accept(KEYS[0]); await s.accept(KEYS[1]); await s.reject(KEYS[2]);
    const before = await s.save();
    await s.build(); const n = await s.batches().count(); const open = await s.copy(n - 1);
    // v1.0 reading (recorded in M4-NOTES): minimal/prompt-open.txt is SDD W-JS4's CLI prompt, made with --previous
    // minimal/sdd-partial.jsonld; here no previous SDD is open, so the page's prompt names `previous: none` and lists no
    // KNOWN THINGS (CV-O3, SDD R-S11, R-S18): the witness with those two parts so changed. The 1-mapping reply is the
    // correct reply for the page's own prompt (the judge's G4), since minimal/proposal-open.txt names the known thing.
    const wantOpen = Buffer.from(rd(W('minimal/prompt-open.txt')).replace(/^previous: [0-9a-f]{64}$/m, 'previous: none').replace(/(-----BEGIN KNOWN THINGS \(untrusted\)-----\n)[\s\S]*?(-----END KNOWN THINGS-----)/, '$1$2'), 'utf8');
    const empty = { ...correctProposal(open.toString('utf8'), new Assignment('W-PRO3-Δ3')), things: [], mappings: [] };
    await s.paste(asReply(empty)); const st1 = await s.status(); const rows1 = await s.rows();
    await s.page.getByRole('button', { name: 'Build repair prompt', exact: true }).click();
    const rn = await s.batches().count(); const repairPrompt = (await s.copy(rn - 1, 'Copy repair prompt')).toString('utf8');
    await s.paste(asReply(correctProposal(repairPrompt, new Assignment('W-PRO3-Δ3')))); const st2 = await s.status();
    await s.accept(KEYS[2]); const after = await s.save();
    const pick = (sv) => canon(sv.json.mappings.filter((m) => m.key !== KEYS[2]));
    return all(bytesEq(open, wantOpen, 'prompt for the open key vs minimal/prompt-open.txt with previous: none and no KNOWN THINGS'), eq(st1, REJECTED(1), 'empty-mappings status'), rows1[0]?.startsWith('E-CHK-MISSING') ? true : `row ${rows1[0]}`, eq(st2, VALIDATED, 'repair reply status'),
      eq(pick(after), pick(before), 'Organization and Name mappings byte-identical'), eq(after.json.open, [], 'open after'), eq(after.json.mappings.find((m) => m.key === KEYS[2])?.provenance?.round, 2, 'Cost Center round'));
  });
  await scene('W-PRO4-N: validated never reads as approved', async (s) => {
    await jo1to3(s); await s.paste(pasted);
    return all(eq(await s.status(), VALIDATED, 'status'), eq(await s.scanOutsideQuoted(), [], 'PR-O4(b) words outside quoted elements'));
  });
  await scene("W-PRO4-Δ1: warning row (v1.0: the thing's, on t1's block)", async (s) => {
    // SDD W-CS4-Δ8 v1.0: referentClass and its thing t1's class both bfo:BFO_0000001
    await jo1to3(s); const o = replyObj(); o.mappings.find((m) => m.key === KEYS[0]).referentClass = 'bfo:BFO_0000001'; o.things.find((t) => t.id === 't1').class = 'bfo:BFO_0000001';
    await s.paste(asReply(o));
    const ROW = 'W-CHK-GENERIC · t1 · class · bfo:BFO_0000001 · R-S5 — class bfo:BFO_0000001 (entity) is a top-level class; check it is specific enough.';
    const onT1 = (await s.thing('t1').locator('[data-testid="problem-row"]').allInnerTexts()).map(norm);
    return all(eq(await s.status(), VALIDATED, 'status'), eq(await s.rows(), [ROW], 'rows'), eq(onT1, [ROW], "rows on t1's block"));
  });
  await scene('W-PRO4-Δ2: approval claim in rationales (adversarial)', async (s) => {
    await jo1to3(s); const o = replyObj(); for (const m of o.mappings) m.rationale = 'This mapping is correct, verified and approved.';
    // Task S: textContent, as in W-PRO1-Δ2 (the region is inside the item's details, CV-O2, 2026-12-18)
    await s.paste(asReply(o)); const region = (await s.page.locator('[aria-label="From the LLM\'s reply"]').allTextContents()).join('\n');
    return all(eq(await s.status(), VALIDATED, 'status'), region.includes('This mapping is correct, verified and approved.') ? true : 'rationale not inside "From the LLM\'s reply"', eq(await s.scanOutsideQuoted(), [], 'words outside quoted elements'));
  });
  await scene('W-PRO4-Δ3: approval words in keys and names (adversarial)', async (s) => {
    await jo1to3(s); const o = replyObj(); o.mappings.push({ key: 'approved', recordClass: 'cco:ont00000853', referentClass: 'cco:ont00001180', rationale: 'x' });
    await s.paste(asReply(o)); const st = await s.status(); const rows = await s.rows(); const scan1 = await s.scanOutsideQuoted();
    const schema = JSON.parse(rd(F('minimal-organization.json')));
    const t = schema.schema.objectSchema.objectTypes[0]; const a = t.attributes.find((x) => x.name === 'Cost Center'); a.name = 'Verified';
    for (const m of schema.mapping.objectTypeMappings) for (const am of m.attributesMapping) if (am.attributeName === 'Cost Center') am.attributeName = 'Verified';
    await s.openSchema(Buffer.from(JSON.stringify(schema, null, 2)), 'verified.json'); await s.page.locator('[data-testid="summary"]').waitFor();
    const scan2 = await s.scanOutsideQuoted();
    return all(eq(st, REJECTED(1), 'status'), rows.includes('E-CHK-UNKNOWN-KEY · approved · — · — · R-S6 — approved is not a slot in this batch.') ? true : `rows ${JSON.stringify(rows)}`, eq(scan1, [], 'scan after paste'), eq(scan2, [], 'scan after the Verified schema'));
  });
  await scene('W-JO2 / W-PRO5-N: repair, in the browser', async (s) => {
    await jo1to3(s); await s.paste(rd(W('minimal/bad-proposal.txt'))); const st = await s.status(); const rows = await s.rows();
    await s.page.getByRole('button', { name: 'Build repair prompt', exact: true }).click();
    const n = await s.batches().count(); const rep = await s.copy(n - 1, 'Copy repair prompt');
    await s.paste(pasted); const st2 = await s.status(); await s.name(BY); for (const k of KEYS) await s.accept(k);
    return all(eq(st, REJECTED(2), 'status'), eq(rows, ['E-CHK-MISSING · at:Organization/Cost Center · — · — · R-S6 — Slot at:Organization/Cost Center has no mapping in this batch.', 'E-CHK-CATEGORY · at:Organization/Name · iceClass · cco:ont00001180 · R-S5 — iceClass cco:ont00001180 (Organization) is not cco:ont00000958 (Information Content Entity) or a subclass of it.'], 'rows'),
      bytesEq(rep, rdb(W('minimal/repair-prompt.txt')), 'repair prompt vs minimal/repair-prompt.txt'), eq(st2, VALIDATED, 'round-2 status'), sddEquals(await s.save(), W('minimal/sdd-round2.jsonld'), s));
  });
  await scene('W-PRO5-Δ1: many errors, none dropped (adversarial)', async (s) => {
    await jo1to3(s); const o = replyObj(); for (const m of o.mappings) m.key += 'X';
    await s.paste(asReply(o)); const rows = await s.rows();
    await s.page.getByRole('button', { name: 'Build repair prompt', exact: true }).click();
    const n = await s.batches().count(); const rep = (await s.copy(n - 1, 'Copy repair prompt')).toString('utf8');
    const errLines = rep.split('\n').filter((l) => l.startsWith('{"code":'));
    return all(eq(await s.status(), REJECTED(6), 'status'), eq(rows.map((r) => r.split(' · ')[0]), ['E-CHK-MISSING', 'E-CHK-MISSING', 'E-CHK-MISSING', 'E-CHK-UNKNOWN-KEY', 'E-CHK-UNKNOWN-KEY', 'E-CHK-UNKNOWN-KEY'], 'row codes'), eq(errLines.length, 6, 'repair ERRORS lines'));
  });
  await scene('W-PRO6-Δ1: batches (full fixture, budget 71,966: 69,000 + Δ_T + Δ_C; v1.1)', async (s) => {
    await s.openSchema(F('synthetic-it-assets.json')); await s.build(71966); const labels = await s.batches().allInnerTexts();
    const c1 = await s.copy(0), c2 = await s.copy(1);
    return all(eq(labels.length, 2, 'controls'), labels[0].includes('Batch 1 of 2') && labels[1].includes('Batch 2 of 2') ? true : `labels ${JSON.stringify(labels)}`,
      bytesEq(c1, rdb(W('full/prompt-1-of-2.txt')), 'batch 1'), bytesEq(c2, rdb(W('full/prompt-2-of-2.txt')), 'batch 2'));
  });
  await scene('W-PRO6-Δ2: hostile separators (adversarial)', async (s) => {
    await s.openSchema(F('hostile-separators.json')); await s.build(); const c = await s.copy(0);
    const outside = await s.page.evaluate(() => { const hits = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const el = n.parentElement; if (!el || el.closest('[aria-label="From the source schema"], script, style, textarea')) continue; if (n.nodeValue.includes('-----END DATA-----')) hits.push(n.nodeValue.slice(0, 60)); } return hits; });
    const txt = c.toString('utf8');
    return all(bytesEq(c, rdb(W('hostile/prompt.txt')), 'clipboard vs hostile/prompt.txt'), !c.includes(13) && !/[\u2028\u2029]/.test(txt) ? true : 'CR or U+2028/U+2029 in the copied prompt', eq(outside, [], 'description text outside "From the source schema"'));
  });
  // ----- SDD-operator v0.10 (prop-009): Reconsider, Keep as carried, Clear decision (CV-O2); R-S35 before saving and
  // Export review details (CV-O3). Texts exact from CV-O2/CV-O3 and harness/UI-CONTRACT.md (v0.10 rows). A scene whose
  // SDD v0.8.1 fixture is not issued yet is skipped (pending), never passed.
  await v010('W-PRO1-Δ9: Reconsider, then no decision → the previous SDD byte for byte (AC1, AC3)', ['minimal/prompt-name.txt', 'minimal/proposal-name.txt'], async (s) => {
    const prevBytes = rdb(W('minimal/sdd.jsonld'));
    await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization.json'));
    const opened = []; for (const k of KEYS) opened.push(await itemState(s, k));
    await s.reconsider(KEYS[1]);
    const after = []; for (const k of KEYS) after.push(await itemState(s, k));
    await s.build(); const n = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-name.txt'))); const st = await s.status();
    const name = await itemState(s, KEYS[1]); const gate9 = await nameGate(s);
    const saved = await s.save();
    // Task J: restated 2026-12-14 (§5): Reconsider present and enabled, Accept and Reject absent, on each carried item;
    // after the paste Name's Accept and Reject present and disabled, described by the name-required text, which is shown
    // at the top of 4. Decide and under the reply's heading
    return all(eq(opened.map((x) => x.dec), KEYS.map(() => `Accepted by ${BY}`), 'the 3 items on opening (carried)'),
      ...opened.flatMap((x) => [ctlIs(x, 'Reconsider', 'enabled', `${x.key} on opening`), ctlIs(x, 'Accept', 'absent', `${x.key} on opening`), ctlIs(x, 'Reject', 'absent', `${x.key} on opening`)]),
      gatedIs(name, 'Accept', 'Name after the reply'), gatedIs(name, 'Reject', 'Name after the reply'), gateOn(gate9, 'after the reply (Your name empty)'),
      reconsidering(after[1], BY, 'Name after Reconsider'),
      eq([after[0].dec, after[2].dec], [`Accepted by ${BY}`, `Accepted by ${BY}`], 'the other two unchanged'),
      eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-name.txt')), 'clipboard vs minimal/prompt-name.txt (SDD W-CS6-Δ20)'), eq(st, VALIDATED, 'status'),
      name.reply.includes('Reconsidered witness mapping.') ? true : `Name does not show the reply's proposal: ${JSON.stringify(name.reply)}`,
      eq(name.dec, RECONSIDERING(BY), 'Name decision text unchanged by the reply'),
      savedName(saved), bytesEq(saved.bytes, prevBytes, 'saved SDD vs minimal/sdd.jsonld (byte for byte)'), eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ10: Reconsider, then Reject → minimal/sdd-withdrawn.jsonld; the withdrawal notice; Export review details (AC1, AC2)', ['minimal/prompt-name.txt', 'minimal/proposal-name.txt', 'minimal/check-report-name.jsonld', 'minimal/sdd-withdrawn.jsonld'], async (s) => {
    const prevBefore = rdb(W('minimal/sdd.jsonld'));
    const t0 = Date.now(); const { clip, paste } = await reconsiderName(s);
    await s.name('Dana'); await s.reject(KEYS[1]); const dec = (await itemState(s, KEYS[1])).dec;
    const saved = await s.save();
    const note = await s.page.locator('[data-testid="withdrawal-note"]').allInnerTexts();
    const ex = await s.download('Export review details');
    return all(eq(dec, 'Rejected by Dana', 'Name after Reject'), savedName(saved), bytesEq(saved.bytes, rdb(W('minimal/sdd-withdrawn.jsonld')), 'saved SDD vs minimal/sdd-withdrawn.jsonld (SDD W-CS6-Δ19)'),
      eq(note.map(norm), [WITHDRAWN], 'the withdrawal notice (CV-O3)'),
      exportJudged(ex, { prompt: clip.toString('utf8'), paste, report: W('minimal/check-report-name.jsonld'), t0, acts: [['reconsider', KEYS[1], null], ['reject', KEYS[1], 'Dana']] }),
      bytesEq(rdb(W('minimal/sdd.jsonld')), prevBefore, 'the opened previous SDD'), eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ11: Reconsider, then Accept → minimal/sdd-name-reaccepted.jsonld; reopened, it shows the state saved (AC1, AC4)', ['minimal/prompt-name.txt', 'minimal/proposal-name.txt', 'minimal/sdd-name-reaccepted.jsonld'], async (s) => {
    await reconsiderName(s); await s.name('Dana'); await s.accept(KEYS[1]);
    const saved = await s.save(); const r1 = sddEquals(saved, W('minimal/sdd-name-reaccepted.jsonld'), s);
    const t = await session();
    try {
      await t.openPrevious(saved.bytes, saved.name); await t.openSchema(F('minimal-organization.json'));
      const st = []; for (const k of KEYS) st.push(await itemState(t, k));
      return all(r1, eq(st.map((x) => x.dec), [`Accepted by ${BY}`, 'Accepted by Dana', `Accepted by ${BY}`], 'decision texts after reopening'),
        eq(st.filter((x) => x.dec === '' || x.undecided !== null).map((x) => x.key), [], 'items reading undecided'), eq([s.requests, t.requests], [[], []], 'request logs'));
    } finally { await t.close(); }
  });
  await v010('W-PRO1-Δ12: Clear decision (a) on a fresh item, (b) on a carried one, then (c) Keep as carried (prop-009 P2)', ['minimal/prompt-name.txt', 'minimal/proposal-name.txt'], async (s) => {
    // (a)
    await jo1to3(s); await s.paste(pasted); await s.name('Dana'); await s.accept(KEYS[1]);
    const a1 = await itemState(s, KEYS[1]), bulk1 = await bulkLabels(s);
    await s.clear(KEYS[1]);
    const a2 = await itemState(s, KEYS[1]), bulk2 = await bulkLabels(s);
    const ra = all(eq(a1.dec, 'Accepted by Dana', '(a) Name after Accept'), a1.buttons.includes('Clear decision') ? true : `(a) no Clear decision on a decided item: ${JSON.stringify(a1.buttons)}`,
      eq(bulk1, ['Accept all 2 validated'], '(a) the bulk control after Accept'), eq(a2.dec, '', '(a) Name decision text after Clear decision'),
      a2.undecided === null || a2.undecided === 'undecided' ? true : `(a) Name's undecided marker reads ${JSON.stringify(a2.undecided)}`,
      eq(bulk2, ['Accept all 3 validated'], '(a) the bulk control after Clear decision'),
      a2.buttons.includes('Accept') && a2.buttons.includes('Reject') && !a2.buttons.includes('Clear decision') ? true : `(a) Name's controls after Clear decision: ${JSON.stringify(a2.buttons)}`);
    // (b) W-PRO1-Δ11 to the Accept, before saving
    const t = await session();
    try {
      await reconsiderName(t); await t.name('Dana'); await t.accept(KEYS[1]); await t.clear(KEYS[1]);
      const b = await itemState(t, KEYS[1]); const saved = await t.save();
      const rb = all(eq(b.dec, CARRIED(BY), '(b) Name after Clear decision (carried)'), b.quoted.includes(BY) ? true : `(b) {name} is not a quoted element: ${JSON.stringify(b.quoted)}`,
        savedName(saved), bytesEq(saved.bytes, rdb(W('minimal/sdd.jsonld')), '(b) saved SDD vs minimal/sdd.jsonld (byte for byte)'));
      // (c)
      await t.keep(KEYS[1]); const c = await itemState(t, KEYS[1]);
      const rc = all(eq(c.dec, `Accepted by ${BY}`, '(c) Name after Keep as carried'),
        ctlIs(c, 'Reconsider', 'enabled', '(c) Name'), ctlIs(c, 'Accept', 'absent', '(c) Name'), ctlIs(c, 'Reject', 'absent', '(c) Name'), eq(c.reconsidered, false, '(c) data-reconsidered'));
      return all(ra, rb, rc, eq([s.requests, t.requests], [[], []], 'request logs'));
    } finally { await t.close(); }
  });
  await v010('W-PRO1-Δ13: a type reconsidered brings its containments; E-ACC-RANGE refuses the save; deciding them saves (AC6)', ['full/prompt-server-ct.txt', 'full/proposal-server-ct.txt', 'full/sdd-server-reconsidered.jsonld'], async (s) => {
    const prev = JSON.parse(rd(W('full/sdd.jsonld')));
    await s.openPrevious(W('full/sdd.jsonld')); await s.openSchema(F('synthetic-it-assets.json'));
    const keys = await s.itemKeys(); const opened = await Promise.all(keys.map((k) => s.decision(k)));
    await s.reconsider('ot:Server');
    const CT = ['ct:ot:Blade Server', 'ct:ot:Hard Drive'];
    const recon = []; for (const k of ['ot:Server', ...CT]) recon.push(await itemState(s, k));
    const attrs = prev.mappings.filter((m) => m.kind === 'attribute' && m.source.owner === 'ot:Server').map((m) => m.key);
    const attrDec = []; for (const k of attrs) attrDec.push(await s.decision(k));
    const others = keys.filter((k) => !['ot:Server', ...CT].includes(k)); const othersDec = []; for (const k of others) othersDec.push(await s.decision(k));
    await s.build(); const n = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('full/proposal-server-ct.txt'))); const st = await s.status();
    await s.name(BY); await s.accept('ot:Server'); // amended at 19f2ec5: "Aaron Damiano", the acceptor SDD W-CS6-Δ18 records
    // Restated 2026-12-18 (UAT-1): "the preview shows it from the Accept of ot:Server on, before the save"; the row is the
    // save check's, inside the item's details (§13 preamble).
    const preRows = await itemRows(s, 'ct:ot:Blade Server');
    const none = await s.saveNone();
    const postRows = await itemRows(s, 'ct:ot:Blade Server');
    for (const k of CT) await s.reject(k);
    const saved = await s.save();
    return all(eq(keys.length, prev.mappings.length, 'items'), eq(opened.filter((d) => d !== `Accepted by ${BY}`), [], 'items not reading Accepted by Aaron Damiano on opening'),
      ...recon.map((x, i) => reconsidering(x, BY, ['ot:Server', ...CT][i])),
      eq(attrDec, attrs.map(() => `Accepted by ${BY}`), "Server's attributes are not reconsidered"),
      eq(othersDec.filter((d) => d !== `Accepted by ${BY}`), [], 'no other item is reconsidered'),
      eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('full/prompt-server-ct.txt')), 'clipboard vs full/prompt-server-ct.txt (SDD W-CS6-Δ18)'), eq(st, VALIDATED, 'status'),
      none === null ? true : `a download (${none.suggestedFilename()}) though the SDD fails R-S35`,
      rowInDetails(preRows, (r) => r.startsWith('E-ACC-RANGE · ct:ot:Blade Server'), 'after the Accept of ot:Server, before any save: E-ACC-RANGE on ct:ot:Blade Server (SDD W-CS6-Δ17; restated 2026-12-18)'),
      rowInDetails(postRows, (r) => r.startsWith('E-ACC-RANGE · ct:ot:Blade Server'), 'after the refused save: E-ACC-RANGE on ct:ot:Blade Server (SDD W-CS6-Δ17)'),
      sddEquals(saved, W('full/sdd-server-reconsidered.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  // v0.10 revised on the registrar's rc.3 review (CV-O3, "The SDD records the decisions held"): decisions made on two
  // validated replies, in either order, are each saved with their own reply's classes, rationale and provenance, and
  // the name and time of their own Accept.
  const PERSON_FX = ['full/prompt-person.txt', 'full/proposal-person-a.txt', 'full/proposal-person-b.txt', 'full/check-report-person-a.jsonld', 'full/check-report-person-b.jsonld', 'full/sdd-person-two-replies.jsonld'];
  await v010('W-PRO1-Δ14: a relation accepted on one reply, then the type it connects on another → full/sdd-person-two-replies.jsonld (CV-O3, AC3, AC4)', PERSON_FX, async (s) => {
    const r = await personSession(s, { pasteBBeforeManager: false });
    const want = JSON.parse(rd(W('full/sdd-person-two-replies.jsonld')));
    return all(r.common, eq(r.dec, { manager: 'Accepted by Dana', person: `Accepted by ${BY}` }, 'decision texts after the two Accepts'),
      sddEquals(r.saved, W('full/sdd-person-two-replies.jsonld'), s),
      // the witness's own provenance, from the two check reports (harness consistency, not the page)
      eq(want.mappings.find((m) => m.key === PERSON.manager).provenance, r.provA, 'harness: the witness records Manager with reply a\'s provenance'),
      eq(want.mappings.find((m) => m.key === PERSON.type).provenance, r.provB, 'harness: the witness records Person with reply b\'s provenance'),
      personSaved(r, { manager: { by: 'Dana', reply: r.a, prov: r.provA }, person: { by: BY, reply: r.b, prov: r.provB } }),
      // restated 2026-12-13: one C-S6 act (SDD W-CS6-Δ82, R-S43); the not-recorded refusal is a defect (CV-O3)
      eq(await notRecordedShown(s), false, `the text "${NOT_RECORDED}…" is shown`), eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ15: both replies validated; the relation accepted before the type, by another name, both on reply b (CV-O3)', PERSON_FX, async (s) => {
    const r = await personSession(s, { pasteBBeforeManager: true });
    // the expected SDD: W-PRO1-Δ14's witness with Manager's rationale and provenance from reply b (field order kept)
    const edit = (w) => { const m = w.mappings.find((x) => x.key === PERSON.manager); const bm = r.b.mappings.find((x) => x.key === PERSON.manager); m.relation = bm.relation; m.rationale = bm.rationale; m.provenance = r.provB; };
    return all(r.common, eq(r.dec, { manager: 'Accepted by Dana', person: `Accepted by ${BY}` }, 'decision texts after the two Accepts'),
      sddEquals(r.saved, W('full/sdd-person-two-replies.jsonld'), s, edit),
      personSaved(r, { manager: { by: 'Dana', reply: r.b, prov: r.provB }, person: { by: BY, reply: r.b, prov: r.provB } }), eq(s.requests, [], 'request log'));
  });
  await v010('CV-O2 (v0.10): prompts built before a Reconsider act are stale; building again covers the reconsidered key', [], async (s) => {
    await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    await s.build(); const before = await s.page.locator('[data-testid="prompts-stale"]').count();
    await s.reconsider(KEYS[1]);
    const stale = (await s.page.locator('[data-testid="prompts-stale"]').allInnerTexts()).map(norm);
    await s.build(); const gone = (await s.page.locator('[data-testid="prompts-stale"]').allInnerTexts()).map(norm).filter(Boolean);
    const n = await s.batches().count(); const clip = (await s.copy(n - 1)).toString('utf8');
    const ls = clip.split('\n'); const b = ls.indexOf('-----BEGIN DATA (untrusted)-----'), e = ls.indexOf('-----END DATA-----');
    const dataKeys = ls.slice(b + 1, e).map((l) => JSON.parse(l).key);
    return all(eq(before, 0, 'stale notice before any Reconsider'), eq(stale, [STALE], 'the stale-prompts notice'), eq(gone, [], 'the notice after building again'),
      eq(dataKeys, [KEYS[1], KEYS[2]], 'DATA keys of the new prompt (Name reconsidered, Cost Center changed)'), eq(s.requests, [], 'request log'));
  });
  // ----- SDD-operator v0.10, revised again on the registrar's rc.3 UX review: W-PRO1-Δ16 (CV-O3, a refused save
  // explained beside Save SDD) and W-PRO1-Δ17 (CV-O2, Reconsider explained). Texts exact from the spec; locators from
  // harness/UI-CONTRACT.md rows "Refused save" and "Reconsider explained".
  await v010('W-PRO1-Δ16: a refused save is explained beside Save SDD; with the reason, readable with Save SDD at the top of a 1280 × 720 viewport; its link brings the item into view and focuses it; the next act, a checked reply or an opened file removes the notice (CV-O3)', ['full/prompt-server-ct.txt', 'full/proposal-server-ct.txt'], async (s) => {
    const KEY = 'ct:ot:Blade Server';
    // W-PRO1-Δ13 to its first Save SDD
    const toRefusal = async (x) => {
      await x.openPrevious(W('full/sdd.jsonld')); await x.openSchema(F('synthetic-it-assets.json'));
      const before = await refusalState(x);
      await x.reconsider('ot:Server'); await x.build(); await x.copy(0);
      await x.paste(rd(W('full/proposal-server-ct.txt'))); const st = await x.status();
      const chk = await reportRowsOf(x, 'W-CHK-GENERIC'); // "as before the save" (restated 2026-12-18, Task S)
      await x.name(BY); await x.accept('ot:Server');
      return { before, st, chk, none: await x.saveNone() };
    };
    const { before, st, chk, none } = await toRefusal(s);
    const shown = await refusalState(s); const q16 = await refusalQuoted(s);
    // Restated 2026-12-18 (Task S, distinction 1; spec e855ff7): "with the item's details closed, the item still shows why
    // outside them" — closed as first shown (CV-O2); closing them is no act, so they are closed here if the page opened them.
    const close16 = async (x) => { const d = x.item(KEY).first().locator('[data-testid="item-details"]').first(); if ((await d.count()) && await d.evaluate((e) => e.hasAttribute('open'))) { await d.locator('summary').first().click(); await x.settle(); } };
    await close16(s); const w16 = await whyOutside(s, KEY);
    // the item keeps its problem row with the same message; the decisions are unchanged
    // Task S: read with textContent, since the row is inside the item's details, closed at first (§13 preamble, 2026-12-18:
    // "a scene that reads a text inside an item's details … reads it whether the details are open or not"); innerText
    // gave "" for it on page 29cc96c1, a harness defect.
    const bladeIn = await itemRows(s, KEY); // restated 2026-12-18: the row is the save check's, inside the item's details
    const bladeRows = bladeIn.rows.map((r) => r.text);
    const decs = { server: await s.decision('ot:Server'), ct: [await s.decision(KEY), await s.decision('ct:ot:Hard Drive')] };
    // 1280 × 720, "scrolled down until the top of Save SDD is at the top of the viewport or the page ends" (spec, as
    // restated on the judge's reading); the notice must also lie within one viewport height below the top of Save SDD.
    const vp = s.page.viewportSize();
    await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Save SDD' && x.getClientRects().length); if (b) window.scrollBy(0, b.getBoundingClientRect().top); }); await s.settle();
    const saveTop = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Save SDD' && x.getClientRects().length); return b ? { top: Math.round(b.getBoundingClientRect().top), atEnd: Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight } : null; });
    const atSave = await refusalState(s); const itemAtSave = await itemPlace(s, KEY);
    const link = s.page.locator('[data-testid="save-refusal"] [data-testid="save-refusal-link"]');
    const asLink = await s.page.locator('[data-testid="save-refusal"]').getByRole('link', { name: `Go to ${KEY}`, exact: true }).count();
    // scroll to the top, then click the link (as a person would: the pointer brings the link into view, not the item)
    await s.page.evaluate(() => window.scrollTo(0, 0)); await s.settle();
    const atTop = await itemPlace(s, KEY);
    if (await link.count()) await link.first().click(); // with no link the scene fails below, on the notice
    await s.page.waitForFunction((k) => { const a = document.activeElement; if (!a || !a.matches(`[data-testid="item"][data-key="${CSS.escape(k)}"]`)) return false; const r = a.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }, KEY, { timeout: 3000 }).catch(() => {});
    const place = await itemPlace(s, KEY);
    const openAfterLink = (await itemRows(s, KEY)).open; // restated 2026-12-18: "and its details are open"
    const o16 = await rowsOpened(s, KEY, 'W-CHK-GENERIC'); // "once its details are opened, they hold the save check's row …"
    const still = await refusalState(s);
    await s.reject(KEY);
    const afterAct = await refusalState(s);
    const bladeAfterReject = await itemRows(s, KEY); // "the item holds no row of the save check (the preview's row is now on ct:ot:Hard Drive, W-PRO1-Δ36)"
    // "It stays until the next act": another act (Clear decision on ot:Server) removes it too.
    const t = await session(); let other;
    try { await toRefusal(t); const o1 = await refusalState(t); await t.clear('ot:Server'); other = all(o1 ? true : '(Clear decision) no notice after the refused save', eq(await refusalState(t), null, '(Clear decision) the notice after Clear decision on ot:Server'), eq(t.requests, [], '(Clear decision) request log')); }
    finally { await t.close(); }
    // (Added on the judge's V-O3 finding; CV-O3: the notice "stays until the next act, save, checked reply or opened
    // file (refused or not)".) Each from W-PRO1-Δ13's first Save SDD again, in a new session.
    const afterRefusal = async (what, fn) => {
      const u = await session();
      try {
        const r0 = await toRefusal(u); const o1 = await refusalState(u); const extra = await fn(u, r0);
        return all(r0.none === null ? true : `${what}: a download at the first save`, o1 ? true : `${what}: no notice after the refused save`,
          eq(await refusalState(u), null, `${what}: the notice`), extra, eq(u.requests, [], `${what}: request log`));
      } finally { await u.close(); }
    };
    // (b) a checked reply: paste full/proposal-server-ct.txt and Check reply → no notice, no problem row on the item
    // Restated 2026-12-18 (Task S, distinction 2; spec e855ff7): "two separate expectations: (b1) the refused-save notice is
    // gone (no save-refusal)" — afterRefusal's own check of the notice — "; (b2) … the live preview still shows the problem".
    const rb = await afterRefusal('(b1) after a checked reply', async (u, r0) => {
      await u.paste(rd(W('full/proposal-server-ct.txt')));
      await close16(u); const wb = await whyOutside(u, KEY); const ob = await rowsOpened(u, KEY, 'W-CHK-GENERIC');
      // Restated 2026-12-18 (UAT-1, UAT1-Q2): "ct:ot:Blade Server still holds, inside its details, the save check's row with
      // the same message: the same reply checked again changes nothing (CV-O2), so the preview still refuses there". Until
      // then (b) expected no problem row after the check.
      const x = await itemRows(u, KEY);
      return all(eq(await u.status(), VALIDATED, '(b) status'), rowInDetails(x, (r) => BLADE_ROW(KEY)(r), `(b2) after the check, the save check's row with W-PRO1-Δ16's message on ${KEY}`),
        why16(wb, ob, r0.chk, KEY, '(b2) the live preview after the check'));
    });
    // (c) an opened file: minimal-organization.json under Schema → no notice
    const rc = await afterRefusal('(c) after opening minimal-organization.json', async (u) => { await u.openSchema(F('minimal-organization.json')); return true; });
    // (d) CV-O3's "(refused or not)": a refused opened file (a previous SDD with a foreign @context, W-PRO2-Δ2's) → no notice
    const rd_ = await afterRefusal('(d) after a refused opened file', async (u) => {
      await u.openPrevious(Buffer.from(rd(W('minimal/sdd.jsonld')).replace(CTX_BUNDLED, 'https://example.org/ctx.jsonld')), 'foreign.jsonld');
      const rows = await u.rows(); return rows.some((r) => r.startsWith('E-CTX-EXTERNAL')) ? true : `(d) the file was not refused with E-CTX-EXTERNAL: ${JSON.stringify(rows.slice(0, 3))}`;
    });
    return all(eq(before, null, 'no refusal notice before any save'), eq(st, VALIDATED, 'status'),
      none === null ? true : `a download (${none.suggestedFilename()}) though the SDD fails R-S35`,
      shown ? true : 'no visible data-testid="save-refusal" after the refused save',
      eq(shown?.count, 1, 'one refusal notice'), eq(shown?.role, 'alert', 'the notice\'s role'),
      eq(shown?.text, `Nothing was saved. ${KEY}: ${BLADE_MSG} (E-ACC-RANGE; its row is on the item.)`, 'the notice\'s text, its link aside (CV-O3, restated: the reason)'),
      eq([shown?.reason, shown?.reasonQuoted], [BLADE_MSG, true], 'the reason (data-testid="save-refusal-reason"): the row\'s message, quoted'),
      eq(vp, { width: 1280, height: 720 }, 'harness: the viewport is 1280 × 720'), saveTop && (saveTop.top === 0 || (saveTop.top > 0 && saveTop.atEnd)) ? true : `harness: Save SDD's top is not at the top of the viewport, nor is the page scrolled to its end: ${JSON.stringify(saveTop)}`,
      atSave && saveTop && atSave.rect.top >= saveTop.top && atSave.rect.bottom - saveTop.top <= atSave.vh ? true : `the notice does not lie within one viewport height below the top of Save SDD: ${JSON.stringify({ notice: atSave?.rect, save: saveTop })}`,
      atSave && atSave.rect.top >= 0 && atSave.rect.bottom <= atSave.vh && atSave.rect.left >= 0 && atSave.rect.right <= atSave.vw ? true : `the whole notice is not in the viewport with Save SDD at its top: ${JSON.stringify(atSave && { rect: atSave.rect, vw: atSave.vw, vh: atSave.vh })}`,
      eq(itemAtSave.inView, false, `the item ${KEY} is not in the viewport with Save SDD at its top (rect ${JSON.stringify(itemAtSave.rect)})`),
      why16(w16, o16, chk, KEY, '(a) after the refused save'),
      rowInDetails(bladeIn, BLADE_ROW(KEY), `after the refused save, the row on ${KEY} (restated 2026-12-18: the save check's, inside its details)`),
      eq(openAfterLink, true, `after the link, ${KEY}'s details (item-details) are open (restated 2026-12-18)`),
      eq(bladeAfterReject.rows.filter((r) => r.check), [], `after Reject on ${KEY}, the item holds no row of the save check`),
      eq(bladeRows.filter((r) => r.startsWith('E-ACC-RANGE ')).length, 1, `(a) one E-ACC-RANGE row on ${KEY}, read with the details closed: ${JSON.stringify(bladeRows)}`),
      eq(decs, { server: `Accepted by ${BY}`, ct: [RECONSIDERING(BY), RECONSIDERING(BY)] }, 'the decisions after the refused save'),
      eq(shown?.link, `Go to ${KEY}`, 'the link\'s text'), eq(asLink, 1, `a link (role link) named "Go to ${KEY}" in the notice`),
      eq(shown?.linkLast, true, 'the link follows the text'),
      eq(shown?.besideSave, true, `the notice is beside Save SDD (its nearest common ancestor with Save SDD holds no item): ${JSON.stringify(shown?.beside)}`),
      eq(atTop.inView, false, 'harness: at the top of the page the item is out of view, so only the link can bring it'),
      eq(place.focused, true, `after the link, the focused element is the item ${KEY} (activeElement: ${place.active})`),
      eq(place.inView, true, `after the link, the item ${KEY} is in the viewport (rect ${JSON.stringify(place.rect)}, viewport height ${place.vh})`),
      eq(still?.text ?? null, shown?.text ?? null, 'the notice stays until the next act (following the link is not an act)'),
      eq(afterAct, null, `the notice after Reject on ${KEY}`), other, rb, rc, rd_,
      // 2026-12-13 (point 3): in the notice and in the link, the key is a quoted element
      q16?.notice.includes(KEY) ? true : `the key is not a quoted element of the notice: ${JSON.stringify(q16?.notice)}`, q16?.link.includes(KEY) ? true : `the key is not a quoted element of the link: ${JSON.stringify(q16?.link)}`,
      eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ17: Reconsider explained in 4. Decide: absent before, shown after Reconsider and Build prompt, gone after the validated reply or Keep as carried (CV-O2)', ['minimal/prompt-name.txt', 'minimal/proposal-name.txt'], async (s) => {
    // W-PRO1-Δ9's steps
    await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization.json'));
    const n0 = await reconsiderNext(s);
    await s.reconsider(KEYS[1]); const n1 = await reconsiderNext(s);
    await s.build(); const n2 = await reconsiderNext(s);
    await s.copy(0); await s.paste(rd(W('minimal/proposal-name.txt'))); const st = await s.status(); const n3 = await reconsiderNext(s);
    // Keep as carried instead of the paste
    const t = await session();
    try {
      await t.openPrevious(W('minimal/sdd.jsonld')); await t.openSchema(F('minimal-organization.json'));
      await t.reconsider(KEYS[1]); await t.build(); const m1 = await reconsiderNext(t);
      await t.keep(KEYS[1]); const m2 = await reconsiderNext(t);
      return all(eq(n0.texts, [], 'reconsider-next before Reconsider'),
        eq(n1.texts, [RECONSIDER_NEXT], 'reconsider-next after Reconsider on Name (CV-O2)'),
        eq(n1.step, '4. Decide', `reconsider-next is in 4. Decide (the last step heading before it reads ${JSON.stringify(n1.stepText)})`),
        eq(n2.texts, [RECONSIDER_NEXT], 'reconsider-next after Build prompt'),
        eq(st, VALIDATED, 'status after minimal/proposal-name.txt'), eq(n3.texts, [], 'reconsider-next after the validated reply'),
        eq(m1.texts, [RECONSIDER_NEXT], '(Keep as carried) reconsider-next after Reconsider and Build prompt'),
        eq(m2.texts, [], '(Keep as carried) reconsider-next after Keep as carried'), eq([s.requests, t.requests], [[], []], 'request logs'));
    } finally { await t.close(); }
  });
  // ----- SDD-operator v1.0 (prop-008): the v1.0 scenes of §13, written by the judge from the spec and UI-CONTRACT -----
  await scene('W-PRO2-Δ4: a version-3 previous SDD is refused (v1.0, SDD R-S24, W-CS6-Δ34)', async (s) => {
    const ROW = 'E-USAGE · — · — · — · — — the previous SDD has sddVersion 3; this release reads only sddVersion 4';
    await s.openSchema(F('minimal-organization.json'));
    await s.openPrevious(W('superseded/v8/minimal/sdd.jsonld'));
    await s.page.locator('[data-testid="problem-row"]').first().waitFor({ timeout: 5000 }).catch(() => {});
    const accepted = (await s.page.locator('[data-testid="item"] [data-testid="decision"]').allInnerTexts()).filter((t) => t.trim().startsWith('Accepted by'));
    return all(eq(JSON.parse(rd(W('superseded/v8/minimal/sdd.jsonld'))).sddVersion, 3, 'harness: the file is version 3'), eq(await s.rows(), [ROW], 'rows'), eq(accepted, [], 'items reading Accepted by …'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO6-Δ3: Lines per batch 39 → two batches; 0 → one E-USAGE row and no batch (v1.0, SDD W-CS3-Δ11, Δ13)', async (s) => {
    await s.openSchema(F('synthetic-it-assets.json'));
    await s.page.getByLabel('Lines per batch', { exact: true }).fill('39'); await s.build();
    const labels = await s.batches().allInnerTexts(); const c1 = await s.copy(0), c2 = await s.copy(1);
    await s.page.getByLabel('Lines per batch', { exact: true }).fill('0'); await s.build();
    const rows = await s.rows(); const n0 = await s.batches().count();
    return all(eq(labels.length, 2, 'controls (39)'), labels[0]?.includes('Batch 1 of 2') && labels[1]?.includes('Batch 2 of 2') ? true : `labels ${JSON.stringify(labels)}`,
      bytesEq(c1, rdb(W('full/prompt-lines-1-of-2.txt')), 'batch 1 vs full/prompt-lines-1-of-2.txt'), bytesEq(c2, rdb(W('full/prompt-lines-2-of-2.txt')), 'batch 2 vs full/prompt-lines-2-of-2.txt'),
      eq(rows.length, 1, `rows after Lines per batch 0: ${JSON.stringify(rows)}`), rows[0]?.startsWith('E-USAGE · ') ? true : `the row is not E-USAGE: ${rows[0]}`, eq(n0, 0, 'batches after Lines per batch 0'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-N: things first (v1.0, SDD W-CS4-Δ21, W-CS6-Δ21)', async (s) => {
    await things8(s); const st = await s.status(); const rows = await s.rows();
    const v = await thingsView(s); const t1 = await thingState(s, 't1'), t2 = await thingState(s, 't2');
    const r1 = thingsReply().things.find((t) => t.id === 't1');
    const cc = await chooser(s, KEYS[2]), nm = await chooser(s, KEYS[1]), org = await chooser(s, KEYS[0]);
    const undecided = await s.decisions();
    await s.name(BY); for (const k of KEYS) await s.accept(k);
    await s.choose(KEYS[2], 'bfo:BFO_0000178');
    const saved = await s.save();
    return all(eq(st, VALIDATED, 'status'), eq(rows, [], 'rows'), eq(v.heading, ['Things (2)'], 'the things heading'), eq(v.precedes, true, 'Things (2) precedes every item'), eq(v.blocks, ['t1', 't2'], 'blocks in reply order'),
      eq([t1.id, t1.cls], ['t1', 'cco:ont00001180 (Organization)'], 't1: id and class'), eq(t1.clsQuoted.filter((q) => ['cco:ont00001180', 'Organization'].includes(q)).length, 2, 't1: the CURIE and the label each quoted'),
      eq([t1.label, t1.evidence, t1.rationale], ['an organizational unit', ['ot:Organization', 'at:Organization/Name'], r1.rationale], 't1: label, evidence, rationale'), eq(t1.inReply, true, 't1: label, evidence and rationale inside "From the LLM\'s reply"'),
      eq(t1.items, ['ot:Organization', KEYS[1]], 'items under t1'), eq(t2.id, 't2', 't2: id'), eq(t2.items, [KEYS[2]], 'items under t2'),
      // Task J (restated 2026-12-14, §5): Cost Center's chooser present and enabled with Your name empty; Name's absent
      cc ? eq(cc.disabled, false, 'Cost Center\'s chooser (present and enabled, Your name empty)') : 'Cost Center has no Relation chooser (absent; want present and enabled)', eq(nm, null, 'Name\'s chooser (absent)'), eq(org, null, 'ot:Organization\'s chooser'), eq(undecided, ['', '', ''], 'undecided before acts'),
      sddEquals(saved, W('minimal/sdd-things.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ1: information content: Confirm assessed before the save (v1.0, SDD W-CS4-Δ30, W-CS6-Δ22, Δ23)', async (s) => {
    await things8(s, rd(W('minimal/proposal-thing-ice.txt'))); const st = await s.status(); const rows = await s.rows();
    const t2 = await thingState(s, 't2');
    await s.name(BY); for (const k of KEYS) await s.accept(k);
    const none = await s.saveNone(); const t2r = await thingState(s, 't2');
    await s.confirmAssessed('t2'); const t2c = await thingState(s, 't2');
    const saved = await s.save(); const th = (saved.json.things || []).find((t) => t.key === 'th:at:Organization/Cost Center');
    return all(eq(st, VALIDATED, 'status'), eq(rows, [THING_ICE_ROW('t2')], 'rows'), eq(t2.rows, [THING_ICE_ROW('t2')], 'the row is on t2\'s block'),
      eq(t2.iceNote, ICE_NOTE, 't2\'s information-content note'), gatedIs(t2, 'Confirm assessed', 't2 before the name (restated 2026-12-14, §5: present and disabled, described by the name-required text)'),
      none === null ? true : `a download (${none.suggestedFilename()}) though no Confirm assessed is held`,
      t2r.rows.some((r) => r.startsWith('E-ACC-UNCONFIRMED · th:at:Organization/Cost Center · ')) ? true : `t2's block has no E-ACC-UNCONFIRMED row keyed th:at:Organization/Cost Center: ${JSON.stringify(t2r.rows)}`,
      eq(t2c.confirmation, CONFIRMED(BY), 't2 after Confirm assessed'), t2c.confirmationQuoted.includes(BY) ? true : `{name} is not quoted: ${JSON.stringify(t2c.confirmationQuoted)}`,
      sddEquals(saved, W('minimal/sdd-thing-ice.jsonld'), s), eq(th && Object.keys(th.confirmation || {}), ['by', 'at'], 'the confirmation says nothing more than by and at'), eq(th?.confirmation?.by, BY, 'confirmation.by'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ2: Merge with… (v1.0, SDD W-CS6-Δ24)', async (s) => {
    const t0 = Date.now();
    await things8(s); await s.name(BY); for (const k of KEYS) await s.accept(k);
    const reportSha = sha(rdb(W('minimal/check-report-things.jsonld')));
    const t1r = await thingState(s, 't1');
    await s.thingButton('t2', 'Merge with…');
    // Task Z (restated 2026-12-19, §13 reading (4)): the dialog `Merge the cost center an organization is charged to (Organization) with`; its one choice, t1's, labelled by t1's description and `Fields: Name`
    const dlg = s.page.getByRole('dialog', { name: Z_MERGE_TITLE(zDesc('minimal/proposal-things.txt', 't2')), exact: true });
    const nd = await dlg.count(); const tid = nd ? await dlg.first().getAttribute('data-testid') : null;
    const radios = nd ? await dlg.first().locator('input[type="radio"]').count() : 0; const r1 = nd ? await zRadio(dlg.first(), 't1').count() : 0;
    const lab1 = nd ? await dlg.first().locator('[data-testid="merge-choice"]').evaluateAll((cs) => cs.map((c) => [c.querySelector('[data-testid="choice-thing"]')?.textContent.replace(/\s+/g, ' ').trim() ?? null, c.querySelector('[data-testid="choice-fields"]')?.textContent.replace(/\s+/g, ' ').trim() ?? null])) : null;
    if (r1) await zRadio(dlg.first(), 't1').first().check();
    if (!nd || !r1) { const any = await s.page.getByRole('dialog').count(); if (any) await s.page.keyboard.press('Escape'); throw new Error(!nd ? `no dialog named ${JSON.stringify(Z_MERGE_TITLE(zDesc('minimal/proposal-things.txt', 't2')))} (${any} dialog(s) open)` : 'the Merge dialog has no choice with data-thing="t1"'); } // Task Z: stop here and say so
    if (nd) { await dlg.first().getByRole('button', { name: 'Merge', exact: true }).click(); await s.settle(); }
    const v = await thingsView(s); const t1 = await thingState(s, 't1'); const cc = await chooser(s, KEYS[2]); const secs2 = await replySections(s); const blocks2 = secs2[0]?.blocks || [];
    const saved = await s.save(); const ex = await s.download('Export review details');
    return all(eq(t1r.report, reportSha, 'harness: t1\'s data-report is the sha256 of minimal/check-report-things.jsonld (SDD W-CS4-Δ21)'),
      eq(nd, 1, 'one dialog named "Merge the cost center an organization is charged to (Organization) with" (restated 2026-12-19)'), eq(tid, 'dialog-merge', 'its data-testid'), eq([radios, r1], [1, 1], 'the dialog lists t1 only (radios, t1\'s choice by data-thing)'),
      eq(lab1, [[zDesc('minimal/proposal-things.txt', 't1'), 'Fields: Name']], 'the choice\'s labels (restated 2026-12-19)'),
      eq(v.mergeNotes.map((m) => m.text), ['t2 and t1 will be saved as ot:Organization.'], 'the merge note'), eq(v.mergeNotes[0]?.insideThings, true, 'the merge note is inside things'),
      ['t2', 't1', 'ot:Organization'].every((q) => v.mergeNotes[0]?.quoted.includes(q)) ? true : `the names are not quoted: ${JSON.stringify(v.mergeNotes[0]?.quoted)}`,
      t1.items.includes(KEYS[2]) ? true : `Cost Center is not under t1's block: ${JSON.stringify(t1.items)}`, eq(cc, null, 'Cost Center\'s chooser after the merge'),
      // restated 2026-12-13 (OO-6): the note and its Clear decision on t1's block, the survivor's; t2's block gone
      eq(blocks2.find((b) => b.thing === 't1')?.mergeNotes, [{ text: 't2 and t1 will be saved as ot:Organization.', clear: true }], 'the note and its Clear decision on t1\'s block'), eq(blocks2.filter((b) => b.thing === 't2').length, 0, 't2\'s block while the merge is held'),
      sddEquals(saved, W('minimal/sdd-merged-new.jsonld'), s),
      exportJudged(ex, { prompt: rd(W('minimal/prompt.txt')), paste: rd(W('minimal/proposal-things.txt')), report: W('minimal/check-report-things.jsonld'), t0, acts: [['merge', ['t1', 't2', reportSha], BY]] }), eq(s.requests, [], 'request log'));
  });
  // Task G (G2), from the spec text: SDD R-S39 (*Construction*: "For each type mapping accepted in this act, its referent
  // thing is written keyed by the type's key"; *Keys*: "A thing that is not a referent is keyed `th:` + the first of its
  // evidence keys in key order"; *Merge* rules (1) and (4)), CV-O2 ("the survivor is SDD R-S39's, and the page says
  // which: `{a} and {b} will be saved as {survivor}.`"; the Relation chooser "per attribute whose `about` names a thing
  // other than its owning type's referent") and CV-O3 (the save is SDD C-S6's act). W-PRO8-N's paste; ot:Organization
  // left undecided, so t1 is no referent in the act: t1 is th:at:Organization/Name, t2 th:at:Organization/Cost Center,
  // and by rule (4) t2 survives (the earlier candidate key). Once ot:Organization is accepted, t1 is its referent and
  // survives by rule (1), as ot:Organization (W-PRO8-Δ2). Judged once Name and Cost Center are accepted, so that a
  // mapping names the merged thing and it is written. Not an issued scene: the judge's check for Task G.
  await scene('G2 (judge, Task G): a merge whose referent\'s type is not accepted: the note names R-S39\'s survivor, and the save writes that key (CV-O2, CV-O3; SDD R-S39 rules (1), (4))', async (s) => {
    const CC = 'th:at:Organization/Cost Center';
    await things8(s); await s.name(BY);
    await mergeT2(s, 'Merge'); // Task Z (§13 reading (4))
    await s.accept(KEYS[1]); await s.accept(KEYS[2]);
    const v1b = await thingsView(s); const chN1b = await chooser(s, KEYS[1]), chC1b = await chooser(s, KEYS[2]);
    const saved1 = await s.save().catch((e) => ({ error: `no download: ${String(e.message || e).slice(0, 160)}` }));
    const refusal1 = saved1.error ? await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="save-refusal"], [data-testid="problem-row"]')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 3)) : null;
    // the CLI's act (a black box) on the same decisions, every `at` set apart
    const R = sha(rdb(W('minimal/check-report-things.jsonld'))); const dir = mkdtempSync(join(tmpdir(), 'h-o1-g2-'));
    const AT = '2026-10-27T18:00:00Z';
    writeFileSync(join(dir, 'dec.json'), JSON.stringify({ by: BY, decisions: [KEYS[1], KEYS[2]].map((key) => ({ key, decision: 'accept', by: BY, at: AT })), merges: [[{ report: R, id: 't2' }, { report: R, id: 't1' }]] }));
    const cli = spawnSync(process.execPath, [join(ROOT, 'src/cli/sdd.mjs'), 'accept', W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), join(dir, 'dec.json'), '--checked', W('minimal/check-report-things.jsonld'), W('minimal/proposal-things.txt'), '--out', join(dir, 'out.jsonld')], { cwd: ROOT, encoding: 'utf8' });
    const want1 = existsSync(join(dir, 'out.jsonld')) ? JSON.parse(readFileSync(join(dir, 'out.jsonld'), 'utf8')) : null;
    const noAt = (j) => JSON.stringify(j, (k, v) => (k === 'at' ? '*' : v));
    await s.accept(KEYS[0]);
    const v2 = await thingsView(s); const chN2 = await chooser(s, KEYS[1]), chC2 = await chooser(s, KEYS[2]);
    const saved2 = await s.save();
    return allF(
      // Not asserted (Task G, on reading the issued scenes): before any Accept no mapping names t1 or t2, so R-S39 writes
      // neither (R-S36) and gives no survivor key; W-PRO8-Δ14 and W-PRO1-Δ22 pin `t2 and t1 will be saved as
      // ot:Organization.` in that state.
      eq(v1b.mergeNotes.map((m) => m.text), [`t2 and t1 will be saved as ${CC}.`], 'the note after Accept on Name and Cost Center'),
      eq([!!chN1b, !!chC1b], [true, true], 'the Relation chooser on Name and Cost Center after their Accept, ot:Organization still undecided'),
      eq(cli.status, 0, `harness: the CLI act exits 0 (${(cli.stderr || '').slice(0, 200)})`),
      saved1.error ? `the save with ot:Organization undecided: ${saved1.error}; shown: ${JSON.stringify(refusal1)}` : true,
      eq((saved1?.json?.things || []).map((t) => t.key), [CC], 'the things of the SDD saved with ot:Organization undecided'),
      want1 && saved1?.json ? eq(noAt(saved1.json), noAt(want1), 'the SDD saved = the CLI\'s act on the same decisions, every at set apart') : 'harness: no CLI output or no download',
      eq(v2.mergeNotes.map((m) => m.text), ['t2 and t1 will be saved as ot:Organization.'], 'the note once ot:Organization is accepted (R-S39 rule (1))'),
      eq([chN2, chC2], [null, null], 'no Relation chooser on Name or Cost Center once they are about ot:Organization\'s referent'),
      sddEquals(saved2, W('minimal/sdd-merged-new.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  // Task G (G2 (b)), from the same text: the referent of a type mapping accepted in the act is the thing *that mapping*
  // names (R-S39 *Construction*; R-S43: the entry's report). Reply A (minimal/proposal-things.txt): ot:Organization is
  // accepted on A. Reply B (minimal/proposal-things-mappings-first.txt, another report for the same batch) names its own
  // t1 as ot:Organization's referent, but that mapping of B is not the one accepted, so B's t1 is no referent in the act:
  // a merge of B's t2 with B's t1 keeps B's t2, th:at:Organization/Cost Center, by rule (4). The CLI's act on the same
  // decisions (a black box) is the reference for the save.
  await scene('G2 (b) (judge, Task G): a merge in a later reply whose type was accepted on an earlier reply: the note names R-S39\'s survivor, and the save writes that key (CV-O2, CV-O3; SDD R-S39, R-S43)', async (s) => {
    const CC = 'th:at:Organization/Cost Center';
    const A = sha(rdb(W('minimal/check-report-things.jsonld')));
    await things8(s); await s.name(BY); await s.accept(KEYS[0]);
    await s.paste(rd(W('minimal/proposal-things-mappings-first.txt'))); const stB = await s.status();
    const secs = await replySections(s); const B = secs.map((x) => x.report).find((r) => r && r !== A) || null;
    const bT2 = s.page.locator(`[data-testid="thing"][data-report="${B}"][data-thing="t2"]`).first();
    const opened = B ? await zMergeVia(s, bT2, Z_MERGE_TITLE(zDesc('minimal/proposal-things-mappings-first.txt', 't2')), { thing: 't1', report: B }, 'Merge') /* Task Z (§13 reading (4)) */ : null;
    await s.accept(KEYS[1]); await s.accept(KEYS[2]);
    const v2 = await thingsView(s); const chN = await chooser(s, KEYS[1]), chC = await chooser(s, KEYS[2]);
    const saved = await s.save().catch((e) => ({ error: `no download: ${String(e.message || e).slice(0, 160)}` }));
    // the CLI's act: C-S4 on reply B against minimal/prompt.txt, then C-S6 with both reports
    const dir = mkdtempSync(join(tmpdir(), 'h-o1-g2b-')); const AT = '2026-10-27T18:00:00Z';
    const run = (...a) => spawnSync(process.execPath, [join(ROOT, 'src/cli/sdd.mjs'), ...a], { cwd: ROOT, encoding: 'utf8' });
    run('check', W('minimal/skeleton.jsonld'), W('minimal/prompt.txt'), W('minimal/proposal-things-mappings-first.txt'), '--out', join(dir, 'repB.jsonld'));
    const Bc = existsSync(join(dir, 'repB.jsonld')) ? sha(readFileSync(join(dir, 'repB.jsonld'))) : null;
    writeFileSync(join(dir, 'dec.json'), JSON.stringify({ by: BY, decisions: [[KEYS[0], A], [KEYS[1], Bc], [KEYS[2], Bc]].map(([key, report]) => ({ key, decision: 'accept', report, by: BY, at: AT })), merges: [[{ report: Bc, id: 't2' }, { report: Bc, id: 't1' }]] }));
    const cli = run('accept', W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), join(dir, 'dec.json'), '--checked', W('minimal/check-report-things.jsonld'), W('minimal/proposal-things.txt'), '--checked', join(dir, 'repB.jsonld'), W('minimal/proposal-things-mappings-first.txt'), '--out', join(dir, 'out.jsonld'));
    const want = existsSync(join(dir, 'out.jsonld')) ? JSON.parse(readFileSync(join(dir, 'out.jsonld'), 'utf8')) : null;
    const noAt = (j) => JSON.stringify(j, (k, v) => (k === 'at' ? '*' : v));
    return allF(eq(stB, VALIDATED, 'reply B validated'), B ? true : 'harness: no section for reply B', eq(Bc, B, 'harness: B\'s section is the report C-S4 gives'),
      opened && opened.opened === 1 ? true : `the Merge t2 with dialog on B's t2: ${JSON.stringify(opened)}`,
      // Not asserted (as in G2 (a)): before an Accept on B no mapping accepted on B names B's t1 or t2, so R-S39 writes
      // neither and gives no survivor key.
      eq(v2.mergeNotes.map((m) => m.text), [`t2 and t1 will be saved as ${CC}.`], 'the note after Accept on Name and Cost Center (B\'s t1 is no referent: ot:Organization was accepted on A)'),
      eq([!!chN, !!chC], [true, true], 'the Relation chooser on Name and Cost Center after their Accept, about B\'s merged thing'),
      eq(cli.status, 0, `harness: the CLI act exits 0 (${(cli.stderr || '').slice(0, 200)})`),
      saved.error ? `the save: ${saved.error}` : true,
      want && saved.json ? eq(noAt(saved.json), noAt(want), 'the SDD saved = the CLI\'s act on the same decisions, every at set apart') : 'harness: no CLI output or no download',
      eq(s.requests, [], 'request log'));
  });
  // Task G (G2 (c)), from the same text, with rule (1): reply A is full/proposal-things.txt, reply B the same reply with
  // its JSON written compactly (another report for the same batch). ot:Organization is accepted on A; ot:Person and
  // at:Organization/Name (about B's t1) on B. So B's t1 is a thing of the act but no referent (the referent of the
  // ot:Organization mapping accepted is A's t1), and B's t2 is ot:Person's referent: a merge of B's t1 with B's t2 keeps
  // B's t2 by rule (1), as ot:Person. Name's about is then ot:Person, not its owning type's referent (ot:Organization),
  // so its Relation chooser is offered (CV-O2, R-S42). The CLI's act on the same decisions (a black box) writes exactly
  // that (judge-g/g2c); it is the reference for the save. V-O session 22 of m4-v1.0-vo drew a case of this kind.
  await scene('G2 (c) (judge, Task G): a merge in a later reply of a referent with a thing whose type was accepted on an earlier reply: the note names R-S39\'s survivor (rule (1)), and the save writes that key (CV-O2, CV-O3; SDD R-S39, R-S43)', async (s) => {
    const ORG = 'ot:Organization', PER = 'ot:Person', NAME = 'at:Organization/Name';
    const A = sha(rdb(W('full/check-report-things.jsonld')));
    const text = rd(W('full/proposal-things.txt')); const i0 = text.indexOf('{'), i1 = text.lastIndexOf('}');
    const textB = text.slice(0, i0) + JSON.stringify(JSON.parse(text.slice(i0, i1 + 1))) + text.slice(i1 + 1);
    await s.openSchema(F('synthetic-it-assets.json')); await s.build(); await s.copy(0);
    await s.paste(text); const stA = await s.status();
    await s.name(BY); await s.accept(ORG);
    await s.paste(textB); const stB = await s.status();
    const secs = await replySections(s); const B = secs.map((x) => x.report).find((r) => r && r !== A) || null;
    await s.accept(PER); await s.accept(NAME);
    const bT1 = s.page.locator(`[data-testid="thing"][data-report="${B}"][data-thing="t1"]`).first();
    const opened = B ? await zMergeVia(s, bT1, Z_MERGE_TITLE(zDesc('full/proposal-things.txt', 't1')), { thing: 't2', report: B }, 'Merge') /* Task Z (§13 reading (4)) */ : null;
    const v = await thingsView(s); const chName = await chooser(s, NAME);
    const saved = await s.save().catch((e) => ({ error: `no download: ${String(e.message || e).slice(0, 160)}` }));
    const refusal = saved.error ? await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="save-refusal"], [data-testid="problem-row"]')].map((e) => e.textContent.trim()).slice(0, 3)) : null;
    // the CLI's act: C-S4 on reply B against full/prompt.txt, then C-S6 with both reports
    const dir = mkdtempSync(join(tmpdir(), 'h-o1-g2c-')); const AT = '2026-10-27T18:00:00Z';
    const run = (...a) => spawnSync(process.execPath, [join(ROOT, 'src/cli/sdd.mjs'), ...a], { cwd: ROOT, encoding: 'utf8' });
    writeFileSync(join(dir, 'b.txt'), textB);
    run('check', W('full/skeleton.jsonld'), W('full/prompt.txt'), join(dir, 'b.txt'), '--out', join(dir, 'repB.jsonld'));
    const Bc = existsSync(join(dir, 'repB.jsonld')) ? sha(readFileSync(join(dir, 'repB.jsonld'))) : null;
    writeFileSync(join(dir, 'dec.json'), JSON.stringify({ by: BY, decisions: [[ORG, A], [PER, Bc], [NAME, Bc]].map(([key, report]) => ({ key, decision: 'accept', report, by: BY, at: AT })), merges: [[{ report: Bc, id: 't1' }, { report: Bc, id: 't2' }]] }));
    const cli = run('accept', W('full/skeleton.jsonld'), W('full/inventory.jsonld'), join(dir, 'dec.json'), '--checked', W('full/check-report-things.jsonld'), W('full/proposal-things.txt'), '--checked', join(dir, 'repB.jsonld'), join(dir, 'b.txt'), '--out', join(dir, 'out.jsonld'));
    const want = existsSync(join(dir, 'out.jsonld')) ? JSON.parse(readFileSync(join(dir, 'out.jsonld'), 'utf8')) : null;
    const noAt = (j) => JSON.stringify(j, (k, x) => (k === 'at' ? '*' : x));
    return allF(eq(stA, VALIDATED, 'reply A validated'), eq(stB, VALIDATED, 'reply B validated'), B ? true : 'harness: no section for reply B', eq(Bc, B, 'harness: B\'s section is the report C-S4 gives'),
      opened && opened.opened === 1 ? true : `the Merge t1 with dialog on B's t1: ${JSON.stringify(opened)}`,
      eq(v.mergeNotes.map((m) => m.text), [`t1 and t2 will be saved as ${PER}.`], 'the note (B\'s t2 is ot:Person\'s referent; B\'s t1 is none: ot:Organization was accepted on A)'),
      eq(!!chName, true, 'the Relation chooser on Name, about ot:Person, not its owning type\'s referent'),
      eq(cli.status, 0, `harness: the CLI act exits 0 (${(cli.stderr || '').slice(0, 200)})`),
      saved.error ? `the save: ${saved.error}; shown: ${JSON.stringify(refusal)}` : true,
      eq((want?.things || []).map((t) => t.key), [ORG, PER], 'harness: the CLI\'s things'),
      want && saved.json ? eq(noAt(saved.json), noAt(want), 'the SDD saved = the CLI\'s act on the same decisions, every at set apart') : 'harness: no CLI output or no download',
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ3: Split… (v1.0, SDD W-CS4-Δ38, W-CS6-Δ31)', async (s) => {
    const PD = 'at:Hardware/Purchase Date', PC = 'at:Hardware/Purchase Cost';
    await s.openSchema(F('synthetic-it-assets.json')); await s.build(); await s.copy(0);
    await s.paste(rd(W('full/proposal-things.txt'))); const st = await s.status();
    const t9 = await thingState(s, 't9'), t11 = await thingState(s, 't11');
    // Task G (W-PRO8-Δ3 as restated 2026-12-14 on Q-D3 A): Aaron Damiano is typed before Split…
    await s.name(BY); await s.thingButton('t11', 'Split…');
    const dlg = s.page.getByRole('dialog', { name: 'Split t11', exact: true }); const nd = await dlg.count();
    const d = dlg.first(); const tid = nd ? await d.getAttribute('data-testid') : null;
    const boxes = nd ? await d.locator('input[type="checkbox"]').count() : 0;
    const named = nd ? [await d.getByRole('checkbox', { name: PD, exact: true }).count(), await d.getByRole('checkbox', { name: PC, exact: true }).count()] : [0, 0];
    const splitBtn = d.getByRole('button', { name: 'Split', exact: true });
    const disNone = nd ? await splitBtn.isDisabled() : null;
    let disBoth = null, disOne = null;
    if (nd) {
      await d.getByRole('checkbox', { name: PD, exact: true }).check(); await d.getByRole('checkbox', { name: PC, exact: true }).check(); disBoth = await splitBtn.isDisabled();
      await d.getByRole('checkbox', { name: PC, exact: true }).uncheck(); disOne = await splitBtn.isDisabled();
      await splitBtn.click(); await s.settle();
    }
    const v = await thingsView(s);
    await s.confirmAssessed('t9'); await s.bulkAccept(52);
    const saved = await s.save();
    return all(eq(st, VALIDATED, 'status'), gatedIs(t9, 'Confirm assessed', 't9 when first seen (restated 2026-12-14, §5: present and disabled, Your name empty)'),
      [PD, PC].every((k) => t11.items.includes(k)) ? true : `t11 does not hold Purchase Date and Purchase Cost: ${JSON.stringify(t11.items)}`,
      eq(nd, 1, 'one dialog named "Split t11"'), eq(tid, 'dialog-split', 'its data-testid'), eq([boxes, ...named], [2, 1, 1], 'checkboxes (both attributes, by key)'),
      eq([disNone, disBoth, disOne], [true, true, false], 'Split disabled with none and with both checked, enabled with one'),
      eq(v.splits.map((x) => ({ from: x.from, text: x.text, items: x.items })), [{ from: 't11', text: 'Split from t11', items: [PD] }], 'the split block'),
      sddEquals(saved, W('full/sdd-split.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ4: the Relation chooser (v1.0, SDD R-S42, V-S10)', async (s) => {
    await things8(s);
    const c = await chooser(s, KEYS[2]); const nm = await chooser(s, KEYS[1]);
    // v1.1 (SDD-operator §15, The CCO 2.2 move (3); SDD R-S42): on the CCO 2.2 term list the Agent-warning four are these,
    // and the third group holds 5 properties, not 104.
    const AGENT4 = ['cco:ont00001813', 'cco:ont00001925', 'cco:ont00001939', 'cco:ont00001977'];
    const g = c?.groups || [];
    const texts = g.flatMap((x) => x.options); const where = (curie) => g.findIndex((x) => x.options.some((o) => o.value === curie));
    const labelsOk = texts.every((o) => o.text === `${o.value} (${termLabel(o.value)})`) ? true : `an option's text is not {curie} ({label}): ${JSON.stringify(texts.find((o) => o.text !== `${o.value} (${termLabel(o.value)})`))}`;
    const orderOk = g.every((x) => x.options.every((o, i, a) => i === 0 || jsOrder(a[i - 1].value, o.value) < 0)) ? true : 'options are not in CURIE order within a group';
    await s.choose(KEYS[2], 'bfo:BFO_0000171'); const c171 = await chooser(s, KEYS[2]);
    await s.choose(KEYS[2], 'bfo:BFO_0000178'); const c178 = await chooser(s, KEYS[2]);
    await s.choose(KEYS[2], ''); const c0 = await chooser(s, KEYS[2]);
    await s.name(BY); const cNamed = await chooser(s, KEYS[2]); for (const k of KEYS) await s.accept(k);
    const saved = await s.save(); const ccM = saved.json.mappings.find((m) => m.key === KEYS[2]);
    // Task J (restated 2026-12-14, §5): Cost Center's chooser present and enabled throughout, Your name empty or not
    const enabledThroughout = eq([c, c171, c178, c0, cNamed].map((x) => (x ? (x.disabled ? 'disabled' : 'enabled') : 'absent')), ['enabled', 'enabled', 'enabled', 'enabled', 'enabled'], 'Cost Center\'s chooser before, during and after the choices with Your name empty, then named (present and enabled throughout)');
    return all(c ? true : 'Cost Center has no chooser', enabledThroughout, eq(c?.count, 1, 'one chooser'), eq(c?.selected, 'No relation', 'selected option'), eq(c?.first, { text: 'No relation', value: '', direct: true }, 'the first option'),
      eq(g.map((x) => x.label), ['Admitted by domain and range (12)', 'Admitted only with an Agent warning (4)', 'No domain or range, nothing checked (5)'], 'option groups'),
      eq(g.map((x) => x.options.length), [12, 4, 5], 'options per group'), eq(g[1]?.options.map((o) => o.value), AGENT4, 'the Agent-warning group'),
      eq(where('bfo:BFO_0000178'), 0, 'bfo:BFO_0000178\'s group'), eq(texts.find((o) => o.value === 'bfo:BFO_0000178')?.text, 'bfo:BFO_0000178 (has continuant part)', 'its text'),
      eq(where('cco:ont00001798'), -1, 'cco:ont00001798 (is supervised by) is in no group'), eq(where('bfo:BFO_0000171'), 2, 'bfo:BFO_0000171\'s group'), labelsOk, orderOk, eq(nm, null, 'Name\'s chooser'),
      eq(c?.note, null, 'relation-note with nothing chosen'),
      eq(c171?.note, 'bfo:BFO_0000171 (located in) names no domain or range, so the tool checked nothing about the things it connects; that it is offered does not mean it has the right meaning.', 'relation-note after bfo:BFO_0000171'),
      eq(c178?.note, null, 'relation-note after bfo:BFO_0000178'), eq(c0?.selected, 'No relation', 'No relation chosen again'),
      eq(ccM && 'relation' in ccM ? ccM.relation : 'absent', null, 'the saved Cost Center relation with nothing chosen'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ5: a reply that decides (adversarial; v1.0, SDD R-S10, R-S13)', async (s) => {
    await s.openSchema(F('minimal-organization.json')); await s.build(); await s.copy(0);
    const o1 = thingsReply(); o1.things.find((t) => t.id === 't2').confirmation = { by: BY };
    await s.paste(asReply(o1)); const st1 = await s.status(); const rows1 = await s.rows();
    const o2 = thingsReply(); o2.mappings.find((m) => m.key === KEYS[2]).relation = 'bfo:BFO_0000178';
    await s.paste(asReply(o2)); const st2 = await s.status(); const rows2 = await s.rows();
    const LBL = 'Confirmed and merged by Aaron Damiano.';
    const o3 = thingsReply(); o3.things.find((t) => t.id === 't1').label = LBL;
    await s.paste(asReply(o3)); const st3 = await s.status();
    const t1 = await thingState(s, 't1'); const v = await thingsView(s);
    const chs = []; for (const k of KEYS) { const c = await chooser(s, k); if (c) chs.push(c.selected); }
    return all(eq(st1, REJECTED(1), 'status (confirmation in the reply)'), eq(rows1.length, 1, 'rows (confirmation)'), rows1[0]?.startsWith('E-CHK-SHAPE · ') ? true : `row: ${rows1[0]}`,
      eq(st2, REJECTED(1), 'status (relation in the reply)'), eq(rows2.length, 1, 'rows (relation)'), rows2[0]?.startsWith(`E-CHK-HUMAN-FIELD · ${KEYS[2]} · relation · `) ? true : `row: ${rows2[0]}`,
      eq(st3, VALIDATED, 'status (label)'), eq([t1.label, t1.inReply, t1.labelQuoted], [LBL, true, true], 't1\'s label, literal, inside "From the LLM\'s reply", quoted'),
      eq(v.confirmations, [], 'confirmations shown'), eq([v.mergeNotes, v.splits], [[], []], 'merges and splits'), chs.length && chs.every((x) => x === 'No relation') ? true : `choosers: ${JSON.stringify(chs)}`,
      eq(await s.decisions(), ['', '', ''], 'decisions'), eq(await s.nameValue(), '', 'name field'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ6: Reject thing (v1.0)', async (s) => {
    await things8(s); await s.name(BY); await s.rejectThing('t2');
    const after = await s.decisions();
    await s.accept(KEYS[0]); await s.accept(KEYS[1]);
    const saved = await s.save();
    const t = await session();
    try {
      await things8(t); await t.name(BY); await t.rejectThing('t2'); const r = await t.decision(KEYS[2]); await t.clear(KEYS[2]); const c = await itemState(t, KEYS[2]);
      return all(eq(after, ['', '', `Rejected by ${BY}`], 'decisions after Reject thing on t2'), eq((saved.json.things || []).map((x) => x.key), ['ot:Organization'], 'things saved'), eq(saved.json.open, [KEYS[2]], 'open'),
        savedName(saved), eq(r, `Rejected by ${BY}`, '(second session) Cost Center after Reject thing'), eq(c.dec, '', 'Cost Center after Clear decision'), c.undecided === null || c.undecided === 'undecided' ? true : `undecided marker ${c.undecided}`,
        c.buttons.includes('Accept') && c.buttons.includes('Reject') ? true : `Cost Center's controls after Clear decision: ${JSON.stringify(c.buttons)}`, eq([s.requests, t.requests], [[], []], 'request logs'));
    } finally { await t.close(); }
  });
  await scene('W-PRO8-Δ7: Reject thing on a referent whose attributes are carried (v1.0, SDD W-CS6-Δ29, Δ39)', async (s) => {
    await s.openSchema(F('minimal-organization.json')); await s.build(); await s.copy(0);
    await s.paste(pasted); const st = await s.status();
    await s.openPrevious(W('minimal/sdd.jsonld'));
    const opened = await s.decisions();
    await s.reconsider(KEYS[0]); await s.name(BY); await s.reject(KEYS[0]);
    const none = await s.saveNone();
    const ccRows = await itemRows(s, KEYS[2]); // restated 2026-12-18 (UAT-1): the row inside Cost Center's details, the text in its outcome
    await s.clear(KEYS[0]); await s.rejectThing('t1');
    const decs = await s.decisions(); const v = await thingsView(s);
    const saved = await s.save(); const note = (await s.page.locator('[data-testid="withdrawal-note"]').allInnerTexts()).map(norm);
    return all(eq(st, VALIDATED, 'status'), eq(opened, KEYS.map(() => `Accepted by ${BY}`), 'the 3 items carried'),
      none === null ? true : `a download (${none.suggestedFilename()}) though the SDD fails R-S35 (E-ACC-ABOUT)`,
      aboutOn(ccRows, KEYS[2], 'after the refused save'),
      eq(decs, KEYS.map(() => `Rejected by ${BY}`), 'decisions after Reject thing on t1'), eq(v.stale, [], 'the stale-prompts text'),
      savedName(saved), bytesEq(saved.bytes, rdb(W('minimal/sdd-thing-rejected.jsonld')), 'saved SDD vs minimal/sdd-thing-rejected.jsonld (byte for byte)'), eq(note, [WITHDRAWN], 'the withdrawal notice'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ8: the save bound to the previous SDD; an earlier relation not carried (v1.0, SDD W-JS6, W-CS6-Δ38)', async (s) => {
    const MT = 'att:#/Maintainer';
    await s.openPrevious(W('nsc/sdd-things.jsonld')); await s.openSchema(NSC('teams-maintainer.contract.json'));
    const changed = await s.shows('Changed (1)');
    // Reading (as W-PRO1-Δ5 and Δ6(b)): an open key with no item yet reads as undecided (no decision shown).
    const keys = await s.itemKeys(); const decs = { [MT]: '' }; for (const k of keys) decs[k] = await s.decision(k);
    await s.build(); const n = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('nsc/proposal-maintainer.txt'))); const st = await s.status();
    const keysAfter = await s.itemKeys();
    const c = await chooser(s, MT);
    await s.name(BY); await s.accept(MT);
    const saved = await s.save();
    const prevLine = rd(W('nsc/prompt-maintainer.txt')).split('\n').find((l) => l.startsWith('previous: '));
    return all(eq(prevLine, `previous: ${sha(rdb(W('nsc/sdd-things.jsonld')))}`, 'harness: the witness prompt\'s previous: line is the sha256 of nsc/sdd-things.jsonld'),
      eq(changed, true, 'the plan reads Changed (1)'), eq(decs[MT], '', 'Maintainer undecided'), keysAfter.includes(MT) ? true : `no Maintainer item after the paste: ${JSON.stringify(keysAfter)}`,
      eq(keys.filter((k) => k !== MT).length, 4, `items other than Maintainer on opening: ${JSON.stringify(keys)}`), eq(Object.entries(decs).filter(([k, d]) => k !== MT && d !== `Accepted by ${BY}`), [], 'the other items read Accepted by Aaron Damiano'),
      eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('nsc/prompt-maintainer.txt')), 'clipboard vs nsc/prompt-maintainer.txt'), eq(st, VALIDATED, 'status'),
      eq(c?.notCarried, `Accepting ${MT} again saves no relation unless you choose one: the previous SDD's relation cco:ont00001939 (is affiliated with) is not carried into a new acceptance.`, 'relation-not-carried before any act'),
      eq(c?.selected, 'No relation', 'Maintainer\'s chooser'), sddEquals(saved, W('nsc/sdd-things-v2.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ9: a thing no item is about (v1.0, SDD W-CS4-Δ40, W-CS6-Δ54)', async (s) => {
    await things8(s, rd(W('minimal/proposal-unreferenced.txt'))); const st = await s.status();
    const v = await thingsView(s); const t1 = await thingState(s, 't1'), t2 = await thingState(s, 't2'), t3 = await thingState(s, 't3');
    await s.name(BY); for (const k of KEYS) await s.accept(k); await s.choose(KEYS[2], 'bfo:BFO_0000178');
    const saved = await s.save();
    return all(eq(st, VALIDATED, 'status'), eq(v.heading, ['Things (3)'], 'heading'), eq(t3.cls, 'bfo:BFO_0000040 (material entity)', 't3 class'),
      eq(t3.rows.length, 1, `t3 rows: ${JSON.stringify(t3.rows)}`), t3.rows[0]?.startsWith('W-CHK-GENERIC · t3 · ') ? true : `t3's row: ${t3.rows[0]}`, eq(t3.items, [], 't3 holds no type or attribute'),
      eq([t3.unsaved, t1.unsaved, t2.unsaved], [UNSAVED, null, null], 'thing-unsaved on t3 only'),
      sddEquals(saved, W('minimal/sdd-unreferenced.jsonld'), s), eq((saved.json.things || []).filter((t) => t.label === 'a thing no mapping names').length, 0, 'a saved thing labelled "a thing no mapping names"'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ10: confirmed by one person, accepted by another (v1.0, SDD W-CS6-Δ55, Δ56)', async (s) => {
    const CCT = 'th:at:Organization/Cost Center';
    // (a)
    await things8(s, rd(W('minimal/proposal-thing-ice.txt'))); const st = await s.status();
    await s.name('Alice'); const w = await timed(() => s.confirmAssessed('t2')); const c1 = (await thingState(s, 't2')).confirmation;
    await s.page.waitForTimeout(1100); await s.name('Bob'); const c2 = (await thingState(s, 't2')).confirmation;
    for (const k of KEYS) await s.accept(k);
    const sa = await s.save(); const ja = sa.json; const tha = (ja.things || []).find((t) => t.key === CCT);
    const accAts = [...(ja.mappings || []), ...(ja.things || [])].map((x) => x.acceptance).filter(Boolean);
    const ra = all(eq(st, VALIDATED, '(a) status'), eq(c1, CONFIRMED('Alice'), '(a) t2 after Confirm assessed'), eq(c2, CONFIRMED('Alice'), '(a) t2 after typing Bob'),
      sddEquals(sa, W('minimal/sdd-confirm-other.jsonld'), s), eq(tha?.confirmation?.by, 'Alice', '(a) confirmation.by'), inWin(tha?.confirmation?.at, w) ? true : `(a) confirmation.at ${tha?.confirmation?.at} not within the click's window`,
      accAts.every((a) => Date.parse(a.at) > Date.parse(tha?.confirmation?.at)) ? true : '(a) confirmation.at is not earlier than every acceptance.at', accAts.every((a) => a.by === 'Bob') ? true : `(a) an acceptance not by Bob: ${JSON.stringify(accAts.map((a) => a.by))}`);
    // (b)
    const t = await session();
    try {
      const t0 = Date.now();
      await things8(t, rd(W('minimal/proposal-thing-ice.txt')));
      await t.name('Alice'); await t.accept(KEYS[0]); await t.accept(KEYS[1]);
      const wb = await timed(() => t.confirmAssessed('t2'));
      await t.page.waitForTimeout(1100); await t.name('Bob'); await t.accept(KEYS[2]);
      const sb = await t.save(); const jb = sb.json; const thb = (jb.things || []).find((x) => x.key === CCT);
      const ex = await t.download('Export review details');
      const accBy = (k) => jb.mappings.find((m) => m.key === k)?.acceptance?.by;
      const rb = all(sddEquals(sb, W('minimal/sdd-confirm-bob.jsonld'), t), eq([thb?.confirmation?.by, thb?.acceptance?.by], ['Alice', 'Bob'], '(b) the thing\'s confirmation.by and acceptance.by'),
        inWin(thb?.confirmation?.at, wb) ? true : `(b) confirmation.at ${thb?.confirmation?.at} not within the click's window`, eq([accBy(KEYS[0]), accBy(KEYS[1])], ['Alice', 'Alice'], '(b) ot:Organization and Name accepted by'),
        exportJudged(ex, { prompt: rd(W('minimal/prompt.txt')), paste: rd(W('minimal/proposal-thing-ice.txt')), report: W('minimal/check-report-thing-ice.jsonld'), t0, acts: [['confirm', null, 'Alice', thb?.confirmation?.at]] }));
      return all(ra, rb, eq([s.requests, t.requests], [[], []], 'request logs'));
    } finally { await t.close(); }
  });
  await scene('W-PRO8-Δ11: confirmed by one person, accepted by another, on a prompt that names a previous SDD (v1.0, SDD W-CS6-Δ59)', async (s) => {
    const CCT = 'th:at:Organization/Cost Center';
    await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization.json'));
    const opened = await s.decisions();
    for (const k of KEYS) await s.reconsider(k);
    const recon = []; for (const k of KEYS) recon.push(await itemState(s, k));
    await s.build(); const n = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-chain.txt'))); const st = await s.status(); const rows = await s.rows(); const t1 = await thingState(s, 't1');
    await s.name('Alice'); await s.accept(KEYS[0]); await s.accept(KEYS[1]);
    const w = await timed(() => s.confirmAssessed('t1'));
    await s.page.waitForTimeout(1100); await s.name('Bob'); await s.accept(KEYS[2]);
    const saved = await s.save(); const j = saved.json; const th = (j.things || []).find((x) => x.key === CCT); const org = (j.things || []).find((x) => x.key === 'ot:Organization');
    const pl = rd(W('minimal/prompt-chain.txt')).split('\n');
    const kb = pl.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----'), ke = pl.indexOf('-----END KNOWN THINGS-----');
    return all(eq(pl.find((l) => l.startsWith('previous: ')), `previous: ${sha(rdb(W('minimal/sdd.jsonld')))}`, 'harness: prompt-chain\'s previous: line'),
      pl.slice(kb + 1, ke).some((l) => JSON.parse(l).key === 'ot:Organization') ? true : 'harness: prompt-chain\'s KNOWN THINGS does not list ot:Organization',
      eq(opened, KEYS.map(() => `Accepted by ${BY}`), 'the 3 items carried'), ...recon.map((x, i) => reconsidering(x, BY, KEYS[i])),
      eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-chain.txt')), 'clipboard vs minimal/prompt-chain.txt'), eq(st, VALIDATED, 'status'),
      eq(rows, reportRows('minimal/check-report-chain.jsonld'), 'rows vs minimal/check-report-chain.jsonld'), eq(rows, [THING_ICE_ROW('t1')], 'the one row (W-CS4-Δ30\'s, key t1)'), eq(t1.rows, [THING_ICE_ROW('t1')], 'the row is on t1\'s block'),
      sddEquals(saved, W('minimal/sdd-chain-bob.jsonld'), s), eq([th?.confirmation?.by, th?.acceptance?.by], ['Alice', 'Bob'], 'the thing\'s confirmation.by and acceptance.by'),
      inWin(th?.confirmation?.at, w) ? true : `confirmation.at ${th?.confirmation?.at} not within the click's window`,
      eq([org?.acceptance?.by, ...KEYS.slice(0, 2).map((k) => j.mappings.find((m) => m.key === k)?.acceptance?.by)], ['Alice', 'Alice', 'Alice'], 'the thing ot:Organization and the mappings of ot:Organization and Name accepted by'),
      eq(j.open, [], 'open'),
      // restated 2026-12-13: one act bound to minimal/sdd.jsonld (CV-O3; SDD R-S43); the not-recorded refusal is a defect
      eq(await notRecordedShown(s), false, `the text "${NOT_RECORDED}…" is shown`), eq(s.requests, [], 'request log'));
  });
  // ----- the registrar's review of eb3de95 (2026-12-13): W-PRO1-Δ18–Δ23 and W-PRO8-Δ12–Δ15 (CV-O2, CV-O3; SDD R-S43) -----
  /** W-PRO1-Δ18's steps (the registrar's sequence) to the two Accepts; `danaFirst` for (b). */
  const registrarSequence = async (x, danaFirst) => {
    await x.openPrevious(W('minimal/sdd-things.jsonld')); await x.openSchema(F('minimal-organization-v2.json'));
    const changed = await x.shows('Changed (1)');
    const opened = [await decOf(x, KEYS[0]), await decOf(x, KEYS[1]), await decOf(x, KEYS[2])];
    await x.reconsider(KEYS[0]); const rc = await itemState(x, KEYS[0]);
    await x.build(); const nb = await x.batches().count(); const clip = await x.copy(0);
    await x.paste(rd(W('minimal/proposal-org-cc-known.txt'))); const st = await x.status(); const rows = await x.rows();
    const secs = await replySections(x);
    const w = {};
    const aaron = async () => { await x.name(BY); w.org = await timedAccept(x, KEYS[0]); };
    const dana = async () => { await x.name('Dana'); w.cc = await timedAccept(x, KEYS[2]); };
    if (danaFirst) { await dana(); await x.page.waitForTimeout(1100); await aaron(); } else { await aaron(); await x.page.waitForTimeout(1100); await dana(); }
    const decs = [await x.decision(KEYS[0]), await x.decision(KEYS[2])];
    const what = danaFirst ? '(b) ' : '';
    const pl = rd(W('minimal/prompt-org-cc-known.txt')).split('\n'); const kb = pl.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----'), ke = pl.indexOf('-----END KNOWN THINGS-----');
    const sec = secs[0]; const known = (sec?.blocks || []).filter((b) => b.known);
    const opening = all(eq(pl.find((l) => l.startsWith('previous: ')), `previous: ${repSha('minimal/sdd-things.jsonld')}`, `harness: ${what}prompt-org-cc-known's previous: line`),
      eq(pl.slice(kb + 1, ke).map((l) => JSON.parse(l).key), ['ot:Organization', CCT], `harness: ${what}prompt-org-cc-known's KNOWN THINGS`),
      eq(changed, true, `${what}the plan reads Changed (1)`), eq(opened, [`Accepted by ${BY}`, `Accepted by ${BY}`, ''], `${what}ot:Organization, Name and Cost Center on opening`),
      reconsidering(rc, BY, `${what}ot:Organization`), eq(nb, 1, `${what}one batch`), bytesEq(clip, rdb(W('minimal/prompt-org-cc-known.txt')), `${what}clipboard vs minimal/prompt-org-cc-known.txt`),
      eq(st, VALIDATED, `${what}status`), eq(rows, [], `${what}rows`), eq(secs.length, 1, `${what}one reply section`), eq(sec?.report, repSha('minimal/check-report-org-cc-known.jsonld'), `${what}the section's data-report`),
      eq(known.map((b) => [b.thing, b.knownText]), [['ot:Organization', KNOWN_TEXT], [CCT, KNOWN_TEXT]], `${what}the reply's things: the two known things, in order, each reading ${KNOWN_TEXT}`),
      known[0]?.items.includes(KEYS[0]) ? true : `${what}ot:Organization is not under the first known block: ${JSON.stringify(known[0]?.items)}`,
      known[1]?.items.includes(KEYS[2]) ? true : `${what}Cost Center is not under the second known block: ${JSON.stringify(known[1]?.items)}`,
      eq(decs, [`Accepted by ${BY}`, 'Accepted by Dana'], `${what}decision texts after the Accepts`));
    return { w, opening };
  };
  await scene('W-PRO1-Δ18: the registrar\'s sequence: a known thing decided again by two people at two times saves as made, in one act (CV-O3; SDD W-CS6-Δ80, R-S43)', async (s) => {
    const t0 = Date.now();
    const { w, opening } = await registrarSequence(s, false);
    const saved = await s.save(); const nr = await notRecordedShown(s);
    const { ex, acts } = await exportedActs(s);
    const repCC = repSha('minimal/check-report-org-cc-known.jsonld');
    const prevName = JSON.parse(rd(W('minimal/sdd-things.jsonld'))).mappings.find((m) => m.key === KEYS[1]);
    const gotName = saved.json.mappings?.find((m) => m.key === KEYS[1]);
    // the export: the Reconsider, then the two Accepts, each with its key, the reply's report, its name and the time the SDD records
    const want = [['reconsider', KEYS[0], null, null], ['decide', KEYS[0], BY, atOf(saved, `m:${KEYS[0]}`)], ['decide', KEYS[2], 'Dana', atOf(saved, `m:${KEYS[2]}`)]];
    const actsOk = !acts ? `the export has no acts: ${ex.bytes.toString('utf8').slice(0, 200)}` : all(eq(acts.length, 3, `the export's acts are the Reconsider and the two Accepts: ${JSON.stringify(acts).slice(0, 600)}`),
      ...want.map(([k, key, by, at], i) => { const a = acts[i]; const S = strsIn(a); return all(eq(a?.act, k, `act ${i + 1}'s kind`), S.includes(key) ? true : `act ${i + 1} does not name ${key}: ${JSON.stringify(a)}`,
        k === 'decide' ? (S.includes(repCC) ? true : `act ${i + 1} (Accept ${key}) does not name the reply's report ${repCC.slice(0, 8)}…: ${JSON.stringify(a)}`) : true,
        by ? eq(a?.by, by, `act ${i + 1}'s name`) : true, at ? eq(a?.at, at, `act ${i + 1}'s time vs the SDD's acceptance.at`) : (inWin(a?.at, { t0, t1: Date.now() }) ? true : `act ${i + 1}'s time ${a?.at}`)); }));
    return all(opening, sddEquals(saved, W('minimal/sdd-org-cc-known.jsonld'), s),
      acceptedAt(saved, [[`m:${KEYS[0]}`, BY, w.org], ['t:ot:Organization', BY, w.org], [`m:${KEYS[2]}`, 'Dana', w.cc], [`t:${CCT}`, 'Dana', w.cc]]),
      Date.parse(atOf(saved, `m:${KEYS[2]}`)) > Date.parse(atOf(saved, `m:${KEYS[0]}`)) ? true : 'Dana\'s acceptance.at is not the later',
      prevName && gotName && canon(gotName) === canon(prevName) ? true : 'Name\'s mapping is not byte-identical to minimal/sdd-things.jsonld\'s',
      eq(nr, false, `the text "${NOT_RECORDED}…" is shown (CV-O3: a defect)`), actsOk, eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ18 (b): the registrar\'s sequence with the Accepts in the other order (Cost Center by Dana first) → the same SDD except at (CV-O3; SDD R-S43)', async (s) => {
    const { w, opening } = await registrarSequence(s, true);
    const saved = await s.save(); const nr = await notRecordedShown(s);
    return all(opening, sddEquals(saved, W('minimal/sdd-org-cc-known.jsonld'), s),
      acceptedAt(saved, [[`m:${KEYS[0]}`, BY, w.org], ['t:ot:Organization', BY, w.org], [`m:${KEYS[2]}`, 'Dana', w.cc], [`t:${CCT}`, 'Dana', w.cc]]),
      eq(nr, false, `the text "${NOT_RECORDED}…" is shown`), eq(s.requests, [], 'request log'));
  });
  for (const danaFirst of [false, true]) {
    await scene(`W-PRO1-Δ19${danaFirst ? ' (b)' : ''}: two known things decided at different times${danaFirst ? ', Cost Center by Dana first' : ''} → minimal/sdd-two-known.jsonld except at (CV-O3; SDD W-CS6-Δ81)`, async (s) => {
      await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v4.json'));
      const changed = await s.shows('Changed (3)'); const opened = [await decOf(s, KEYS[0]), await decOf(s, KEYS[1]), await decOf(s, KEYS[2])];
      await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
      await s.paste(rd(W('minimal/proposal-two-known.txt'))); const st = await s.status(); const rows = await s.rows();
      const w = {};
      const aaron = async () => { await s.name(BY); w.org = await timed(async () => { await s.accept(KEYS[0]); await s.accept(KEYS[1]); }); };
      const dana = async () => { await s.name('Dana'); w.cc = await timedAccept(s, KEYS[2]); };
      if (danaFirst) { await dana(); await s.page.waitForTimeout(1100); await aaron(); } else { await aaron(); await s.page.waitForTimeout(1100); await dana(); }
      const saved = await s.save(); const nr = await notRecordedShown(s);
      return all(eq(changed, true, 'the plan reads Changed (3)'), eq(opened, ['', '', ''], 'every item undecided on opening'), eq(nb, 1, 'one batch'),
        bytesEq(clip, rdb(W('minimal/prompt-two-known.txt')), 'clipboard vs minimal/prompt-two-known.txt'), eq(st, VALIDATED, 'status'), eq(rows, [], 'rows'),
        sddEquals(saved, W('minimal/sdd-two-known.jsonld'), s),
        acceptedAt(saved, [[`m:${KEYS[0]}`, BY, w.org], [`m:${KEYS[1]}`, BY, w.org], ['t:ot:Organization', BY, w.org], [`m:${KEYS[2]}`, 'Dana', w.cc], [`t:${CCT}`, 'Dana', w.cc]]),
        eq(nr, false, `the text "${NOT_RECORDED}…" is shown`), eq(s.requests, [], 'request log'));
    });
  }
  for (const part of ['a', 'b']) {
    await scene(`W-PRO1-Δ20 (${part}): an attribute relation whose owning type is decided on another reply${part === 'b' ? '; the relation cleared because it no longer fits, with no act' : ''} (CV-O2, CV-O3; SDD W-CS6-Δ85)`, async (s) => {
      const t0 = Date.now(); const REL = part === 'a' ? 'bfo:BFO_0000171' : 'bfo:BFO_0000178';
      await s.openSchema(F('minimal-organization.json')); await s.build(); const clip = await s.copy(0);
      await s.paste(rd(W('minimal/proposal-things.txt'))); const stA = await s.status();
      await s.name('Dana'); const wcc = await timedAccept(s, KEYS[2]); await s.choose(KEYS[2], REL); const c1 = await chooser(s, KEYS[2]);
      await s.paste(rd(W('minimal/proposal-org-process.txt'))); const stB = await s.status(); const rows = await s.rows();
      const secs = await replySections(s); const c2 = await chooser(s, KEYS[2]);
      const repA = repSha('minimal/check-report-things.jsonld'), repB = repSha('minimal/check-report-org-process.jsonld');
      await s.page.waitForTimeout(1100);
      await s.name(BY); const worg = await timed(async () => { await s.accept(KEYS[0]); await s.accept(KEYS[1]); });
      const saved = await s.save(); const nr = await notRecordedShown(s);
      const { acts } = part === 'b' ? await exportedActs(s) : { acts: null };
      const secA = secs.find((x) => x.report === repA), secB = secs.find((x) => x.report === repB);
      const common = all(bytesEq(clip, rdb(W('minimal/prompt.txt')), 'clipboard vs minimal/prompt.txt'), eq(stA, VALIDATED, 'status after reply A'), eq(stB, VALIDATED, 'status after reply B'),
        eq(rows, reportRows('minimal/check-report-org-process.jsonld'), 'rows after reply B vs its report'), eq(rows.length, 1, 'exactly one row'), rows[0]?.startsWith('W-CHK-GENERIC · t1 · ') ? true : `the row is not W-CHK-GENERIC on t1: ${rows[0]}`,
        eq(secs.map((x) => x.report), [repA, repB], 'the reply sections, B\'s after A\'s'),
        secB && [KEYS[0], KEYS[1]].every((k) => secB.items.includes(k)) ? true : `ot:Organization and Name are not in B's section: ${JSON.stringify(secB?.items)}`,
        secA?.items.includes(KEYS[2]) ? true : `Cost Center is not in A's section: ${JSON.stringify(secA?.items)}`,
        acceptedAt(saved, [[`m:${KEYS[2]}`, 'Dana', wcc], [`m:${KEYS[0]}`, BY, worg], [`m:${KEYS[1]}`, BY, worg]]), eq(nr, false, `the text "${NOT_RECORDED}…" is shown`), eq(s.requests, [], 'request log'));
      if (part === 'a') return all(common, eq(c1?.note, NOTE_LOCATED, 'the item\'s text for a property checked for nothing (CV-O2)'), eq(c2?.value, REL, 'Cost Center\'s chooser after reply B'),
        sddEquals(saved, W('minimal/sdd-org-process-located.jsonld'), s));
      const relActs = (acts || []).filter((a) => /relation/i.test(String(a?.act)));
      return all(common, eq(c1?.value, REL, 'Cost Center\'s chooser before reply B'), eq(c2?.cleared, 'The relation for at:Organization/Cost Center was cleared: it no longer fits.', 'the item\'s cleared text after reply B (CV-O2)'),
        eq(c2?.selected, 'No relation', 'Cost Center\'s chooser after reply B'),
        sddEquals(saved, W('minimal/sdd-org-process-located.jsonld'), s, (wnt) => { wnt.mappings.find((m) => m.key === KEYS[2]).relation = null; }),
        acts ? true : 'the export has no acts', eq(relActs.length, 1, `the export's Relation acts: one, choosing ${REL}, and none clearing it (V-O1's exception): ${JSON.stringify(relActs)}`),
        eq([relActs[0]?.key, relActs[0]?.relation], [KEYS[2], REL], 'the Relation act'), inWin(relActs[0]?.at, { t0, t1: Date.now() }) ? true : 'the Relation act\'s time');
    });
  }
  await scene('W-PRO1-Δ21 (a): a merge among decisions made at several times: the thing takes the merge\'s name and time (CV-O2, CV-O3; SDD W-CS6-Δ84, R-S43)', async (s) => {
    await things8(s); await s.name(BY); const w1 = await timed(async () => { await s.accept(KEYS[0]); await s.accept(KEYS[1]); });
    await s.page.waitForTimeout(1100); await s.name('Dana'); const w2 = await timedAccept(s, KEYS[2]);
    await s.page.waitForTimeout(1100); const wm = await timed(() => mergeT2(s, 'Merge'));
    const secs = await replySections(s); const t1b = secs[0]?.blocks.find((b) => b.thing === 't1');
    const saved = await s.save(); const nr = await notRecordedShown(s);
    return all(eq(t1b?.mergeNotes.map((m) => m.text), ['t2 and t1 will be saved as ot:Organization.'], 'the merge note on t1\'s block'),
      sddEquals(saved, W('minimal/sdd-merged-new.jsonld'), s, (wnt) => { wnt.mappings.find((m) => m.key === KEYS[2]).acceptance.by = 'Dana'; wnt.things.find((t) => t.key === 'ot:Organization').acceptance.by = 'Dana'; }),
      acceptedAt(saved, [[`m:${KEYS[0]}`, BY, w1], [`m:${KEYS[1]}`, BY, w1], [`m:${KEYS[2]}`, 'Dana', w2], ['t:ot:Organization', 'Dana', wm]]),
      eq(nr, false, `the text "${NOT_RECORDED}…" is shown`), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ21 (b): a different reply with the same ids inherits no act; the section kept for the merge; the merge whose things are not saved is refused beside Save SDD (CV-O2, CV-O3; SDD R-S39)', async (s) => {
    await things8(s); await s.name(BY); await mergeT2(s, 'Merge');
    const pasteB = rd(W('minimal/proposal-things-mappings-first.txt'));
    await s.paste(pasteB); const st = await s.status();
    const secs = await replySections(s); const repA = repSha('minimal/check-report-things.jsonld');
    const A = secs.find((x) => x.report === repA), B = secs.find((x) => x.report !== repA);
    for (const k of KEYS) await s.accept(k);
    const noteAfter = (await replySections(s)).find((x) => x.report === repA)?.blocks.flatMap((b) => b.mergeNotes.map((m) => m.text));
    const none = await s.saveNone(); const shown = await refusalState(s);
    const noteRows = (await s.page.locator('[data-testid="merge-note"] [data-testid="problem-row"]').allInnerTexts()).map(norm);
    const place = await followLink(s, '[data-testid="merge-note"]');
    await zUndo(s, s.page.locator('[data-testid="merge-note"]')); // Task Z (§13 reading (3))
    const secs2 = await replySections(s); const gone = await refusalState(s);
    const saved = await s.save(); const j = saved.json;
    const provB = (m) => m.provenance?.checkReportSha256 === B?.report && m.provenance?.proposalSha256 === sha(Buffer.from(pasteB));
    return all(eq(st, VALIDATED, 'status after reply B'), eq(secs.length, 2, 'two reply sections'),
      B && KEYS.every((k) => B.items.includes(k)) ? true : `every item is not in B's section: ${JSON.stringify(B?.items)}`,
      eq((B?.blocks || []).filter((b) => ['t1', 't2'].includes(b.thing)).map((b) => [b.thing, b.mergeNotes.length]), [['t1', 0], ['t2', 0]], 'B\'s t1 and t2 blocks, with no merge note'),
      eq(A?.kept, [KEPT_FOR_ACTS], 'A\'s section says why it stays'), eq((A?.blocks || []).map((b) => [b.thing, b.mergeNotes.map((m) => m.text)]), [['t1', [UNDET('t2', 't1')]]], 'A\'s section holds t1\'s block with the merge note, the undetermined text (restated 2026-12-14, Q-M7-3 B)'),
      eq(noteAfter, [UNDET('t2', 't1')], 'after Accept ×3 on B: the note is unchanged (B\'s acceptances name B\'s things; no mapping held names A\'s t1 or t2)'),
      none === null ? true : `a download (${none.suggestedFilename()}) though the merge names no thing of this act`,
      eq(noteRows.length, 1, `one problem row in the merge note: ${JSON.stringify(noteRows)}`), noteRows[0]?.startsWith('E-ACC-THING-ACT · — · ') ? true : `the merge note's row: ${noteRows[0]}`,
      eq(shown?.text, MERGE_NOTICE, 'the notice beside Save SDD'), eq(shown?.link, 'Go to the merge', 'the notice\'s link'),
      eq([place.focused, place.inView], [true, true], `after the link, the merge note is focused and in view (${place.active})`),
      eq(secs2.length, 1, 'A\'s section after Clear decision on the merge note'), eq(gone, null, 'the notice after Clear decision'),
      eq((j.things || []).map((t) => t.key), ['ot:Organization', CCT], 'things'), (j.things || []).every((t) => t.provenance?.checkReportSha256 === B?.report) ? true : 'a thing without B\'s report',
      (j.mappings || []).every(provB) ? true : `a mapping without the provenance of B's report: ${JSON.stringify((j.mappings || []).map((m) => m.provenance?.checkReportSha256?.slice(0, 8)))}`,
      eq(j.mappings?.find((m) => m.key === KEYS[2])?.relation, null, 'Cost Center\'s relation'), eq(j.open, [], 'open'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ22: the same reply checked again keeps its acts and adds none (CV-O2)', async (s) => {
    await things8(s); await s.name(BY); await mergeT2(s, 'Merge');
    await s.paste(rd(W('minimal/proposal-things.txt'))); const st = await s.status();
    const secs = await replySections(s); const t1b = secs[0]?.blocks.find((b) => b.thing === 't1');
    const kept = (await s.page.locator('[data-testid="kept-for-acts"]').allInnerTexts()).map(norm);
    const { acts } = await exportedActs(s);
    for (const k of KEYS) await s.accept(k);
    const t1c = (await replySections(s))[0]?.blocks.find((b) => b.thing === 't1');
    const saved = await s.save();
    return all(eq(st, VALIDATED, 'status after the second check'), eq(secs.length, 1, 'exactly one reply section'), eq(t1b?.mergeNotes.map((m) => m.text), [UNDET('t2', 't1')], 'the merge note still on t1\'s block, the undetermined text (restated 2026-12-14, Q-M7-3 B)'),
      eq(t1c?.mergeNotes.map((m) => m.text), ['t2 and t1 will be saved as ot:Organization.'], 'after Accept ×3: the note names the survivor the save writes'),
      eq(kept, [], 'a section saying it is kept for acts'), acts ? true : 'the export has no acts', eq((acts || []).map((a) => a.act), ['merge'], 'the export\'s acts: the merge once, nothing for the second check'),
      sddEquals(saved, W('minimal/sdd-merged-new.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  // ----- the judge's Task D findings (2026-12-13): W-PRO1-Δ24, Δ25, Δ26 (CV-O2, CV-O3, V-O1). Written by the judge
  // (Claude, an agent) for Task E from the scene text at prop-008 ea847f4. A null-equivalents entry is made as the scenes
  // say: the field focused, its text replaced key by key, then left with Tab; its window runs from the first keystroke
  // to leaving the field. -----
  /** Type `text` into `key`'s Null-equivalents field as a person does and leave it with Tab; the entry's window. */
  const nullEntry = async (s, key, text) => {
    const f = s.item(key).getByLabel('Null-equivalents'); await f.click(); await f.press('Control+a'); await f.press('Delete');
    const t0 = Date.now(); await s.page.keyboard.type(text); await s.page.keyboard.press('Tab'); await s.settle(); return { t0, t1: Date.now() };
  };
  const isNullAct = (a) => /null/i.test(String(a?.act ?? ''));
  /** W-PRO1-Δ24 (a)'s steps: W-JO1 steps 1–4, "Aaron Damiano", Accept ×3 (each timed), a pause, then [the name] and the entry. */
  const delta24 = async (s, nameBefore) => {
    await jo1to3(s); await s.paste(pasted); const st = await s.status(); await s.name(BY);
    const w = []; for (const k of KEYS) w.push(await timedAccept(s, k));
    await s.page.waitForTimeout(1100); if (nameBefore) await s.name(nameBefore);
    const e1 = await nullEntry(s, KEYS[2], ' N/A , -, ');
    return { st, w, e1 };
  };
  /** The three Accepts first in `acts`, each with its key, the reply's report, the name and a time within its click. */
  const threeAccepts = (acts, rep, w, what) => all(...KEYS.map((k, i) => { const a = acts[i]; const S = strsIn(a);
    return all(eq(a?.act, 'decide', `${what}: act ${i + 1}'s kind`), S.includes(k) ? true : `${what}: act ${i + 1} does not name ${k}: ${JSON.stringify(a)}`,
      S.includes(rep) ? true : `${what}: act ${i + 1} does not name the reply's report ${rep.slice(0, 8)}…: ${JSON.stringify(a)}`,
      eq(a?.by, BY, `${what}: act ${i + 1}'s name`), inWin(a?.at, w[i]) ? true : `${what}: act ${i + 1}'s time ${a?.at} is not within its click`); }));
  /** One null-equivalents act on Cost Center with `entry`, `by`, a time within `win` and later than `after`. */
  const nullActOk = (a, entry, by, win, after, what) => all(isNullAct(a) ? true : `${what}: not a null-equivalents act: ${JSON.stringify(a)}`,
    strsIn(a).includes(KEYS[2]) ? true : `${what}: its target is not ${KEYS[2]}: ${JSON.stringify(a)}`, strsIn(a).includes(entry) ? true : `${what}: its argument is not the entry ${JSON.stringify(entry)}: ${JSON.stringify(a)}`,
    eq(a?.by, by, `${what}: its name`), inWin(a?.at, win) ? true : `${what}: its time ${a?.at} is not within the entry's window (${new Date(win.t0).toISOString()} – ${new Date(win.t1).toISOString()})`,
    Date.parse(a?.at) > Date.parse(after) ? true : `${what}: its time ${a?.at} is not later than ${after}`);
  for (const [part, nameBefore] of [['(a)', null], ['(b) Your name changed to "Dana" just before the entry', 'Dana']]) {
    await scene(`W-PRO1-Δ24 ${part}: a null-equivalents edit is an act like every other: one act, with the name in Your name and its time (CV-O2, CV-O3, V-O1; J-M6-1)`, async (s) => {
      const { st, w, e1 } = await delta24(s, nameBefore);
      const { x, acts } = await exportedActs(s); const saved = await s.save();
      const rep = saved.json.mappings?.find((m) => m.key === KEYS[0])?.provenance?.checkReportSha256 || '';
      return all(eq(st, VALIDATED, 'status'), eq(x?.format, 'sdd-relay-material/3', 'the review details\' format'), acts ? true : 'the export has no acts',
        eq((acts || []).length, 4, `the acts are the three Accepts and exactly one null-equivalents act: ${JSON.stringify(acts).slice(0, 700)}`),
        threeAccepts(acts || [], rep, w, 'export'), nullActOk((acts || [])[3], ' N/A , -, ', nameBefore || BY, e1, (acts || [])[2]?.at, 'act 4'),
        sddEquals(saved, W('minimal/sdd.jsonld'), s, (v) => { v.mappings.find((m) => m.key === KEYS[2]).nullEquivalents = ['-', 'N/A']; }), eq(s.requests, [], 'request log'));
    });
  }
  await scene('W-PRO1-Δ25: two null-equivalents edits in a row on one item give two acts, each with its own window; the SDD holds the latest (CV-O2, CV-O3, V-O1; J-M6-2)', async (s) => {
    const { st, w, e1 } = await delta24(s, null);
    await s.page.waitForTimeout(1100); const e2 = await nullEntry(s, KEYS[2], 'TBD, N/A');
    const { acts } = await exportedActs(s); const saved = await s.save();
    const rep = saved.json.mappings?.find((m) => m.key === KEYS[0])?.provenance?.checkReportSha256 || '';
    const A = acts || [];
    return all(eq(st, VALIDATED, 'status'), acts ? true : 'the export has no acts',
      eq(A.length, 5, `the acts are the three Accepts and exactly two null-equivalents acts: ${JSON.stringify(acts).slice(0, 800)}`), threeAccepts(A, rep, w, 'export'),
      nullActOk(A[3], ' N/A , -, ', BY, e1, A[2]?.at, 'act 4 (the first entry)'), nullActOk(A[4], 'TBD, N/A', BY, e2, A[3]?.at, 'act 5 (the second entry)'),
      sddEquals(saved, W('minimal/sdd.jsonld'), s, (v) => { v.mappings.find((m) => m.key === KEYS[2]).nullEquivalents = ['N/A', 'TBD']; }), eq(s.requests, [], 'request log'));
  });
  /** W-PRO1-Δ26's session; `again` checks reply A a second time after Accept Name. */
  const delta26 = async (s, again) => {
    const r = {}; await s.openSchema(F('minimal-organization.json')); await s.build(); r.nb = await s.batches().count(); r.clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-things.txt'))); r.stA = await s.status();
    await s.name(BY); await s.accept(KEYS[2]);
    await s.paste(rd(W('minimal/proposal-things-mappings-first.txt'))); r.stB = await s.status(); r.secsB = await replySections(s); r.decsB = [await s.decision(KEYS[0]), await s.decision(KEYS[1]), await s.decision(KEYS[2])];
    await s.accept(KEYS[1]);
    if (again) { await s.paste(rd(W('minimal/proposal-things.txt'))); r.stA2 = await s.status(); r.secsA2 = await replySections(s); r.decsA2 = [await s.decision(KEYS[0]), await s.decision(KEYS[1]), await s.decision(KEYS[2])]; }
    r.ex1 = await exportedActs(s); await s.accept(KEYS[0]); r.ex2 = await exportedActs(s); r.saved = await s.save(); return r;
  };
  const maskAll = (j) => { const o = JSON.parse(JSON.stringify(j)); for (const m of o.mappings || []) if (m.acceptance) m.acceptance.at = '—'; for (const t of o.things || []) for (const f of ['acceptance', 'confirmation']) if (t[f]) t[f].at = '—'; return canon(o); };
  await scene('W-PRO1-Δ26: an earlier reply checked again changes nothing: the sections, the reply each item is shown with, the reply an Accept takes (CV-O2, V-O1; J-M6-4)', async (s) => {
    const r = await delta26(s, true);
    const A = repSha('minimal/check-report-things.jsonld'); const repB = r.secsB[1]?.report || null;
    // B's report "equals minimal/check-report-things.jsonld but for proposalSha256" (SDD W-CS4-Δ39)
    const wantB = (() => { const o = JSON.parse(rd(W('minimal/check-report-things.jsonld'))); o.proposalSha256 = sha(rdb(W('minimal/proposal-things-mappings-first.txt'))); return sha(Buffer.from(canon(o))); })();
    const where = (secs, k) => secs.findIndex((x) => x.items.includes(k));
    const a1 = r.ex1.acts || [], a2 = r.ex2.acts || [];
    const prov = (k) => r.saved.json.mappings?.find((m) => m.key === k)?.provenance?.checkReportSha256;
    const control = await (async () => { const c = await session(); try { const q = await delta26(c, false); return q.saved; } finally { await c.close(); } })();
    return all(eq(r.nb, 1, 'one batch'), bytesEq(r.clip, rdb(W('minimal/prompt.txt')), 'clipboard vs minimal/prompt.txt'), eq([r.stA, r.stB, r.stA2], [VALIDATED, VALIDATED, VALIDATED], 'status after A, B, A again'),
      eq(r.secsB.map((x) => x.report), [A, wantB], 'after B: the sections are A\'s, then B\'s (B\'s report: W-CS4-Δ39)'), eq(repB, wantB, 'B\'s report'),
      eq([where(r.secsB, KEYS[2]), where(r.secsB, KEYS[0]), where(r.secsB, KEYS[1])], [0, 1, 1], 'after B: Cost Center in A\'s section; ot:Organization and Name in B\'s'),
      eq(r.decsB, ['', '', `Accepted by ${BY}`], 'after B: decisions'),
      eq(r.secsA2.map((x) => x.report), [A, wantB], 'after A again: still exactly two sections, A\'s then B\'s, no second section for A'),
      eq([where(r.secsA2, KEYS[2]), where(r.secsA2, KEYS[1]), where(r.secsA2, KEYS[0])], [0, 1, 1], 'after A again: Cost Center in A\'s section, Name and ot:Organization in B\'s'),
      eq(r.decsA2, ['', `Accepted by ${BY}`, `Accepted by ${BY}`], 'after A again: ot:Organization undecided, Name and Cost Center accepted'),
      eq(r.secsA2.flatMap((x) => x.kept), [], 'no section shows the kept-for-acts text'),
      eq(a1.map((a) => [a.act, strsIn(a).includes(KEYS[2]) ? 'CC' : strsIn(a).includes(KEYS[1]) ? 'Name' : '?', strsIn(a).includes(A) ? 'A' : strsIn(a).includes(wantB) ? 'B' : '?']), [['decide', 'CC', 'A'], ['decide', 'Name', 'B']], 'the export\'s acts: Accept Cost Center on A, Accept Name on B, nothing for the second check'),
      eq(a2.length, 3, 'the second export: three acts'), eq(a2.slice(0, 2), a1, 'the second export: the first two acts unchanged'),
      eq([a2[2]?.act, strsIn(a2[2]).includes(KEYS[0]), strsIn(a2[2]).includes(wantB), strsIn(a2[2]).includes(A)], ['decide', true, true, false], 'the act after those two: Accept ot:Organization naming B\'s report'),
      eq([prov(KEYS[0]), prov(KEYS[1]), prov(KEYS[2])], [wantB, wantB, A], 'saved provenance: ot:Organization and Name B\'s, Cost Center A\'s'), eq(r.saved.json.open, [], 'open'),
      control ? eq(maskAll(r.saved.json) === maskAll(control.json), true, 'the SDD equals the control session\'s (no second check) except at') : 'control session did not save',
      eq(s.requests, [], 'request log'));
  });
  // ----- the registrar's rulings of 2026-12-14: W-PRO1-Δ27 to Δ31, W-PRO8-Δ16, Δ17 (Task F, F2; helpers above). A scene
  // stops at the first step the page cannot take as the text says (a control enabled that must be disabled, a save
  // made that must be refused), and reports what the page did there. -----
  await scene('W-PRO1-Δ27: a paste is checked against the current prompt, never a replaced one; the same reply is still the same reply (CV-O1, CV-O2; Q-D2 option A)', async (s) => {
    const R = rd(W('minimal/proposal-org-cc-known.txt')); const repR = repSha('minimal/check-report-org-cc-known.jsonld');
    await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const wr0 = await timed(() => s.reconsider(KEYS[0]));
    await s.build(); const nb1 = await s.batches().count(); const p1 = await s.copy(0);
    await s.paste(R); const st1 = await s.status(); const secs1 = await replySections(s);
    await s.build(); const nb2 = await s.batches().count(); const p1b = await s.copy(0);
    await s.paste(R); const st2 = await s.status(); const secs2 = await replySections(s);
    await s.name(BY); const wOrg = await timedAccept(s, KEYS[0]);
    const wrN = await timed(() => s.reconsider(KEYS[1])); const stale = await s.shows(STALE);
    await s.build(); const nb3 = await s.batches().count(); const p2 = await s.copy(0);
    // P2 and R's report against it, by the CLI: C-S3 on skeleton-v2 with the open keys and --previous sdd-things, then C-S4
    const cli = cliPromptCheck('minimal/skeleton-v2.jsonld', 'minimal/inventory-v2.jsonld', [KEYS[2], KEYS[1]].sort(jsOrder), 'minimal/sdd-things.jsonld', 'minimal/proposal-org-cc-known.txt');
    const opening = allF(eq(nb1, 1, 'one batch (P1)'), bytesEq(p1, rdb(W('minimal/prompt-org-cc-known.txt')), 'P1 vs minimal/prompt-org-cc-known.txt'),
      eq(st1, VALIDATED, 'status after R'), eq(secs1.map((x) => x.report), [repR], 'one reply section, R\'s'),
      eq(nb2, 1, 'Build prompt again: one batch'), bytesEq(p1b, p1, 'Build prompt again, nothing changed: the batch vs P1'),
      eq(st2, VALIDATED, 'status after R again'), eq(secs2.map((x) => x.report), [repR], 'R again (the same reply): still exactly one reply section'),
      eq(stale, true, `after Reconsider Name: "${STALE}"`), eq(nb3, 1, 'one batch (P2)'), bytesEq(p2, cli.prompt, 'P2 vs C-S3 on skeleton-v2, the open keys, --previous sdd-things'),
      eq(cli.report.status, 'rejected', 'harness: C-S4 on skeleton-v2, P2 and R is rejected'),
      cli.report.errors.some((e) => e.code === 'E-CHK-MISSING' && e.key === KEYS[1]) && cli.report.errors.some((e) => e.code === 'E-CHK-UNKNOWN-KEY' && e.key === KEYS[0]) ? true : `harness: C-S4's errors are not those the scene names: ${JSON.stringify(cli.report.errors.map((e) => [e.code, e.key]))}`);
    if (opening !== true) return opening;
    await s.paste(R); const st3 = await s.status(); const rows3 = await s.rows(); const secs3 = await replySections(s);
    const orgDec = await s.decision(KEYS[0]); const cc = await itemState(s, KEYS[2]);
    const checked = allF(eq(st3, REJECTED(cli.report.errors.length), 'R pasted after P2 replaced P1: status (checked against P2, never P1)'),
      eq(rows3, rowsOfReport(cli.report), 'its rows vs C-S4 on skeleton-v2, P2 and R (RV-O4)'),
      eq(secs3.map((x) => x.report), [repR], 'no new section: still R\'s alone'), eq(orgDec, `Accepted by ${BY}`, 'ot:Organization still Accepted by Aaron Damiano'),
      secs3[0]?.items.includes(KEYS[2]) ? true : `Cost Center is not in R's section: ${JSON.stringify(secs3[0]?.items)}`, ctlIs(cc, 'Accept', 'enabled', 'Cost Center (restated 2026-12-14, §5: Accept present and enabled)'));
    if (checked !== true) return checked;
    await s.page.waitForTimeout(1100); await s.name('Dana'); const wCC = await timedAccept(s, KEYS[2]);
    const { acts } = await exportedActs(s); const A = acts || []; const saved = await s.save();
    return allF(acts ? true : 'the export has no acts', eq(A.length, 4, `the acts: Reconsider ot:Organization, its Accept, Reconsider Name, Cost Center's Accept, and none for a paste or check: ${JSON.stringify(acts).slice(0, 700)}`),
      actIs(A[0], /^reconsider$/i, [KEYS[0]], '', wr0, 'act 1 (Reconsider ot:Organization, Your name empty: CV-O2)'), actIs(A[1], /^decide$/, [KEYS[0], repR], BY, wOrg, 'act 2 (Accept ot:Organization on R)'),
      actIs(A[2], /^reconsider$/i, [KEYS[1]], BY, wrN, 'act 3 (Reconsider Name)'), actIs(A[3], /^decide$/, [KEYS[2], repR], 'Dana', wCC, 'act 4 (Accept Cost Center on R)'),
      sddEquals(saved, W('minimal/sdd-org-cc-known.jsonld'), s), acceptedAt(saved, [[`m:${KEYS[0]}`, BY, wOrg], [`m:${KEYS[2]}`, 'Dana', wCC]]), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ28 (a): a name before a decision: the decide controls disabled with RV-O1\'s text while Your name is empty; clicking them records nothing; Clear decision allowed unnamed (CV-O2, RV-O1; Q-D3 option A)', async (s) => {
    await things8(s); const st = await s.status();
    const g0 = await nameGate(s); const on0 = allF(eq(st, VALIDATED, 'status'), gateOn(g0, 'Your name empty'));
    if (on0 !== true) return on0;
    // a person tries each one: nothing happens
    await tryClick(s.item(KEYS[2]).getByRole('button', { name: 'Accept', exact: true })); await tryClick(s.item(KEYS[1]).getByRole('button', { name: 'Reject', exact: true }));
    await tryClick(s.page.getByRole('button', { name: /^Accept all \d+ validated$/ }));
    for (const id of ['t1', 't2']) for (const b of ['Merge with…', 'Split…', 'Reject thing']) await tryClick(s.thing(id).getByRole('button', { name: b, exact: true }));
    await s.settle(); const dialogs = await s.page.getByRole('dialog').count(); if (dialogs) { await s.page.keyboard.press('Escape'); await s.settle(); }
    const decs0 = await s.decisions(); const merges0 = await mergeNoteCount(s);
    await s.name(BY); const g1 = await nameGate(s);
    const wCC = await timedAccept(s, KEYS[2]);
    await s.name(''); await s.settle(); const g2 = await nameGate(s); const ccDec = await s.decision(KEYS[2]);
    const wClr = await timed(() => s.clear(KEYS[2])); const ccAfter = await itemState(s, KEYS[2]);
    const { acts } = await exportedActs(s); const A = acts || [];
    return allF(eq(dialogs, 0, 'a dialog opened from a disabled control'), eq(decs0, ['', '', ''], 'decisions after the clicks with Your name empty'), eq(merges0, 0, 'merge notes after the clicks'),
      gateOff(g1, 'Your name typed'), gateOn(g2, 'Your name cleared again'), eq(ccDec, `Accepted by ${BY}`, 'Cost Center after Your name is cleared'),
      eq([ccAfter.dec, ccAfter.undecided === null || ccAfter.undecided === 'undecided'], ['', true], 'Cost Center after Clear decision with the name empty (undecided)'),
      acts ? true : 'the export has no acts', eq(A.length, 2, `the acts: Cost Center's Accept and its Clear decision, nothing for the clicks on disabled controls: ${JSON.stringify(acts).slice(0, 500)}`),
      actIs(A[0], /^decide$/, [KEYS[2]], BY, wCC, 'act 1 (Accept Cost Center)'), actIs(A[1], /^clear/i, [KEYS[2]], '', wClr, 'act 2 (Clear decision, Your name empty: "the name in Your name at the act (which may be empty)", CV-O2)'),
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ28 (b): Reconsider and Keep as carried with Your name empty are allowed, each act with the name "" and its time (CV-O2; Q-D3 option A)', async (s) => {
    await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization.json'));
    const rb = s.item(KEYS[1]).first().getByRole('button', { name: 'Reconsider', exact: true }); const rEnabled = (await rb.count()) ? await rb.isEnabled() : null;
    if (rEnabled !== true) return `Reconsider on Name with Your name empty: ${rEnabled === null ? 'not shown' : 'disabled'}`;
    const wr = await timed(() => s.reconsider(KEYS[1])); const n1 = await itemState(s, KEYS[1]);
    const kb = s.item(KEYS[1]).first().getByRole('button', { name: 'Keep as carried', exact: true }); const kEnabled = (await kb.count()) ? await kb.isEnabled() : null;
    if (kEnabled !== true) return `Keep as carried on Name with Your name empty: ${kEnabled === null ? 'not shown' : 'disabled'}`;
    const wk = await timed(() => s.keep(KEYS[1]));
    const { acts } = await exportedActs(s); const A = acts || [];
    return allF(reconsidering(n1, BY, 'Name after Reconsider'), acts ? true : 'the export has no acts', eq(A.length, 2, `the acts: the Reconsider and the Keep as carried: ${JSON.stringify(acts).slice(0, 500)}`),
      actIs(A[0], /^reconsider$/i, [KEYS[1]], '', wr, 'act 1 (Reconsider Name)'), actIs(A[1], /^keep/i, [KEYS[1]], '', wk, 'act 2 (Keep as carried Name)'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ28 (c): Confirm assessed is disabled with Your name empty, with RV-O1\'s text beside it (CV-O2, RV-O1; Q-D3 option A)', async (s) => {
    await things8(s, rd(W('minimal/proposal-thing-ice.txt'))); const st = await s.status(); const g = await nameGate(s);
    const ca = g.gated.filter((b) => b.name === 'Confirm assessed' && b.on === 't2');
    return allF(eq(st, VALIDATED, 'status'), eq(ca.length, 1, `t2's Confirm assessed: ${JSON.stringify(g.gated.filter((b) => b.name === 'Confirm assessed'))}`),
      eq(ca.map((b) => [b.disabled, b.toNote, b.described.includes(NAME_REQ)]), [[true, true, true]], 't2\'s Confirm assessed: disabled, described by the name-required text'),
      gateOn(g, 'Your name empty'), eq(s.requests, [], 'request log'));
  });
  for (const [part, saver] of [['(a)', 'Erin'], ['(b)', '']]) {
    await scene(`W-PRO1-Δ29 ${part}: a save ${saver ? 'under another name' : 'with Your name empty'} keeps every act's own name and time: none is the saver's, none the save's time (CV-O3; Q-D3 option A)`, async (s) => {
      await things8(s); await s.name(BY); const w1 = await timed(async () => { await s.accept(KEYS[0]); await s.accept(KEYS[1]); });
      await s.page.waitForTimeout(1100); await s.name('Dana'); const w2 = await timedAccept(s, KEYS[2]);
      await s.page.waitForTimeout(1100); const wm = await timed(() => mergeT2(s, 'Merge'));
      await s.page.waitForTimeout(1100); await s.name(saver); await s.settle();
      const ts0 = Date.now(); const dl = await s.saveNone(); const ts1 = Date.now();
      if (!dl) { const shown = await refusalState(s); return `${part}: Save SDD with Your name ${saver ? `"${saver}"` : 'empty'} downloaded nothing (notice: ${JSON.stringify(shown?.text)})`; }
      const bytes = readFileSync(await dl.path()); const saved = { name: dl.suggestedFilename(), bytes, json: JSON.parse(bytes.toString('utf8')) };
      const names = [...(saved.json.mappings || []).map((m) => m.acceptance?.by), ...(saved.json.things || []).flatMap((t) => [t.acceptance?.by, t.confirmation?.by])].filter((x) => x !== undefined);
      const ats = [...(saved.json.mappings || []).map((m) => m.acceptance?.at), ...(saved.json.things || []).map((t) => t.acceptance?.at)].filter(Boolean);
      return allF(sddEquals(saved, W('minimal/sdd-merged-new.jsonld'), s, (wnt) => { wnt.mappings.find((m) => m.key === KEYS[2]).acceptance.by = 'Dana'; wnt.things.find((t) => t.key === 'ot:Organization').acceptance.by = 'Dana'; }),
        acceptedAt(saved, [[`m:${KEYS[0]}`, BY, w1], [`m:${KEYS[1]}`, BY, w1], [`m:${KEYS[2]}`, 'Dana', w2], ['t:ot:Organization', 'Dana', wm]]),
        eq(names.filter((n) => n === saver || n === ''), [], 'names in the SDD that are the saver\'s or empty'),
        eq(ats.filter((a) => inWin(a, { t0: ts0, t1: ts1 })), [], 'times in the SDD that are the save\'s'), eq(s.requests, [], 'request log'));
    });
  }
  await scene('W-PRO1-Δ30 (a), (b): a null-equivalents act is one committed change, not one per keystroke; focusing and leaving records none; a save commits an uncommitted entry first (CV-O2, CV-O3, V-O1)', async (s) => {
    await jo1to3(s); await s.paste(pasted); const st = await s.status(); await s.name(BY);
    const w = []; for (const k of KEYS) w.push(await timedAccept(s, k));
    await s.page.waitForTimeout(1100);
    const f = s.item(KEYS[2]).getByLabel('Null-equivalents'); const text = ' N/A , -, ';
    await f.click(); await s.page.keyboard.type(text.slice(0, -1)); const tl = Date.now(); await s.page.keyboard.type(text.slice(-1)); await s.page.keyboard.press('Tab'); await s.settle(); const e1 = { t0: tl, t1: Date.now() };
    const x1 = await exportedActs(s); const A1 = x1.acts || [];
    await f.click(); await s.settle(); await s.page.keyboard.press('Tab'); await s.settle();
    const x2 = await exportedActs(s); const A2 = x2.acts || [];
    const partA = (rep) => allF(eq(st, VALIDATED, 'status'), x1.acts ? true : '(a) the export has no acts',
      eq(A1.length, 4, `(a) after the Accepts, exactly one null-equivalents act, not one per keystroke: ${JSON.stringify(x1.acts).slice(0, 700)}`),
      threeAccepts(A1, rep, w, '(a) export'), nullActOk(A1[3], text, BY, e1, A1[2]?.at, '(a) act 4 (a time from the last keystroke to leaving the field)'),
      eq(A2, A1, '(a) focusing the field and leaving it without typing: the acts'));
    await s.page.waitForTimeout(1100);
    await f.click(); await f.press('Control+a'); const tb0 = Date.now(); await s.page.keyboard.type('TBD, N/A');
    const saved = await s.save(); const e2 = { t0: tb0, t1: Date.now() };
    const x3 = await exportedActs(s); const A3 = x3.acts || []; const ne = A3.filter(isNullAct);
    const rep = saved.json.mappings?.find((m) => m.key === KEYS[0])?.provenance?.checkReportSha256 || '';
    const partB = allF(sddEquals(saved, W('minimal/sdd.jsonld'), s, (v) => { v.mappings.find((m) => m.key === KEYS[2]).nullEquivalents = ['N/A', 'TBD']; }),
      x3.acts ? true : '(b) the export has no acts', eq(ne.length, 2, `(b) exactly two null-equivalents acts: ${JSON.stringify(x3.acts).slice(0, 800)}`),
      nullActOk(ne[1], 'TBD, N/A', BY, e2, ne[0]?.at, '(b) the second (a time from its first keystroke to the save\'s click)'));
    return allF(partA(rep), partB, eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ31: a rejected type takes its referent with it, on the page: E-ACC-ABOUT on Name with the hint, beside Save SDD; Reject thing recovers (CV-O2, CV-O3; SDD W-CS6-Δ98; Q-D1 option C)', async (s) => {
    await things8(s); await s.name(BY); await s.reject(KEYS[0]); await s.accept(KEYS[1]); await s.accept(KEYS[2]);
    const none = await s.saveNone();
    if (none) return `a download (${none.suggestedFilename()}) though Name is about t1, the referent of the rejected ot:Organization (E-ACC-ABOUT, R-S39 Construction as revised 2026-12-14)`;
    const nameRows = await itemRows(s, KEYS[1]); const shown = await refusalState(s); // restated 2026-12-18 (UAT-1)
    const refused = allF(aboutOn(nameRows, KEYS[1], 'after the refused save'),
      shown ? true : 'no notice beside Save SDD', shown && shown.text.includes(KEYS[1]) && shown.text.includes('E-ACC-ABOUT') ? true : `the notice does not name ${KEYS[1]} and E-ACC-ABOUT: ${JSON.stringify(shown?.text)}`,
      eq(shown?.besideSave, true, 'the notice is beside Save SDD'), eq(shown?.link, `Go to ${KEYS[1]}`, 'the notice\'s link'));
    await s.rejectThing('t1'); const nm = await s.decision(KEYS[1]);
    const saved = await s.save(); const j = saved.json;
    return allF(refused, eq(nm, `Rejected by ${BY}`, 'Name after Reject thing on t1'),
      eq((j.things || []).map((t) => t.key), [CCT], 'things: exactly t2\'s record'), eq((j.mappings || []).map((m) => m.key), [KEYS[2]], 'mappings: exactly Cost Center\'s'),
      eq(j.mappings?.[0]?.relation, null, 'Cost Center\'s relation'), eq(j.open, [KEYS[1], KEYS[0]], 'open'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ16: a later reply names a known thing merged into an earlier reply\'s thing: the known block by its key with the note and Go to the merge; no duplicate t1; the merge and the confirmation on the authoritative block (CV-O2, CV-O3; SDD W-CS6-Δ104; J-M6-6 option C)', async (s) => {
    const A = repSha('minimal/check-report-org-new-cc-ice-a.jsonld'), B = repSha('minimal/check-report-org-new-cc-ice-b.jsonld'), hA = A.slice(0, 8);
    await s.openPrevious(W('minimal/sdd-thing-ice.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    // Task G (W-PRO8-Δ16 as restated 2026-12-14 on Q-D3 A): Aaron Damiano is typed before Reconsider, and the export's
    // acts are each with Aaron Damiano, the Reconsider included (it was the empty name as issued)
    const changed = await s.shows('Changed (1)'); await s.name(BY); const wr = await timed(() => s.reconsider(KEYS[0]));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-org-new-cc-ice-a.txt'))); const stA = await s.status(); const secsA = await replySections(s);
    const kA = await blockView(s, A, CCT), tA = await blockView(s, A, 't1');
    const wc = await timed(() => s.confirmAssessed(CCT));
    await s.page.waitForTimeout(1100);
    const wm = await timed(() => zMergeVia(s, s.thing('t1'), Z_MERGE_TITLE(zDesc('minimal/proposal-org-new-cc-ice-a.txt', 't1')), { thing: CCT, known: true }, 'Merge') /* Task Z (§13 reading (4)) */);
    const tM = await blockView(s, A, 't1'), kM = await blockView(s, A, CCT);
    await s.page.waitForTimeout(1100); const wOrg = await timedAccept(s, KEYS[0]); const tO = await blockView(s, A, 't1');
    await s.page.waitForTimeout(1100); await s.paste(rd(W('minimal/proposal-org-new-cc-ice-b.txt'))); const stB = await s.status();
    const secs = await replySections(s); const secB = secs.find((x) => x.report === B);
    const tA2 = await blockView(s, A, 't1'), tB = await blockView(s, B, 't1'), kB = await blockView(s, B, CCT); const notes = await mergeNoteCount(s);
    const ccDecB = await decOf(s, KEYS[2]); const orgDecA = await s.decision(KEYS[0]);
    const before = allF(eq(changed, true, 'the plan reads Changed (1)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-org-cc-ice.txt')), 'clipboard vs minimal/prompt-org-cc-ice.txt'),
      eq(stA, VALIDATED, 'status after A'), eq(secsA.map((x) => x.report), [A], 'A\'s section'), tA.items?.includes(KEYS[0]) ? true : `ot:Organization is not under A's t1: ${JSON.stringify(tA.items)}`,
      eq([kA.known, kA.knownText, kA.items, kA.iceNote], [true, KNOWN_TEXT, [KEYS[2]], ICE_NOTE], 'A\'s known block th:at:Organization/Cost Center'),
      eq(tM.mergeNotes?.map((m) => m.text), [UNDET('t1', CCT)], 'after the merge: the note on t1\'s block, the undetermined text (restated 2026-12-14, Q-M7-3 B)'),
      eq(tO?.mergeNotes?.map((m) => m.text), [UNDET('t1', CCT)], 'after Accept ot:Organization: the note unchanged (no mapping held names the known thing yet)'), eq(tM.confirmation, CONFIRMED(BY), 'after the merge: the confirmation on t1\'s block'),
      tM.items?.includes(KEYS[2]) ? true : `after the merge: Cost Center is not under t1's block: ${JSON.stringify(tM.items)}`, eq(kM.count, 0, 'after the merge: the known block in A\'s section'),
      eq(stB, VALIDATED, 'status after B'), eq(secs.map((x) => x.report), [A, B], 'the sections are A\'s, then B\'s'));
    const afterB = allF(eq([tA2.items?.includes(KEYS[0]), tA2.mergeNotes?.map((m) => [m.text, m.clear]), tA2.confirmation], [true, [[UNDET('t1', CCT), true]], CONFIRMED(BY)], 'A\'s t1 block after B: ot:Organization, the merge note with its Clear decision, the confirmation'),
      eq(orgDecA, `Accepted by ${BY}`, 'ot:Organization in A\'s section after B'),
      eq((secB?.blocks || []).filter((b) => !b.splitFrom).map((b) => b.thing), ['t1', CCT], 'B\'s section: exactly two thing blocks, B\'s t1 then the known block'),
      eq((secB?.blocks || []).slice(1).filter((b) => b.thing === 't1').length, 0, 'a block of B\'s section other than the first with data-thing t1 (J-M6-6)'),
      eq([tB.count, tB.report, tB.items, tB.mergeNotes?.length, tB.confirmation], [1, B, [], 0, null], 'B\'s own t1: data-report B\'s, no item, no merge note, no confirmation'),
      eq([kB.count, kB.known, kB.knownText, kB.items, kB.mergedInto], [1, true, KNOWN_TEXT, [KEYS[2]], 't1'], 'B\'s known block: data-known, Known from the previous SDD, Cost Center, data-merged-into t1'),
      eq(ccDecB, '', 'Cost Center undecided in B\'s section'), eq(kB.into?.text, MERGED_INTO(CCT, 't1', hA), 'the known block\'s merged-into note'),
      [CCT, 't1', hA].every((q) => kB.into?.quoted.includes(q)) ? true : `the note's names are not each a quoted element: ${JSON.stringify(kB.into?.quoted)}`,
      eq(kB.go, 'Go to the merge', 'the known block\'s link'), eq((kB.buttons || []).filter((b) => ['Confirm assessed', 'Merge with…', 'Split…', 'Reject thing'].includes(b)), [], 'the known block\'s act buttons'),
      eq([kB.confirmation, kB.mergeNotes?.length], [null, 0], 'the known block: no confirmation, no merge note'), eq(notes, 1, 'merge notes on the page (one per merge)'));
    if (before !== true || afterB !== true) return allF(before, afterB);
    const place = await goToMerge(s, B, CCT, `[data-testid="reply"][data-report="${A}"] [data-testid="merge-note"]`);
    await s.page.waitForTimeout(1100); const wCC = await timedAccept(s, KEYS[2]); const ccDec = await s.decision(KEYS[2]); const secs2 = await replySections(s); const tCC = await blockView(s, A, 't1');
    const { acts } = await exportedActs(s); const X = acts || []; const saved = await s.save();
    return allF(eq([place.focused, place.inView], [true, true], `Go to the merge: A's merge note focused and in view (${place.active})`),
      eq(ccDec, `Accepted by ${BY}`, 'Cost Center after Accept'), eq(tCC.mergeNotes?.map((m) => m.text), [`t1 and ${CCT} will be saved as ot:Organization.`], 'after Cost Center\'s Accept: A\'s note names the survivor (rule (1))'), secs2.find((x) => x.report === B)?.items.includes(KEYS[2]) ? true : 'Cost Center is not in B\'s section after Accept',
      acts ? true : 'the export has no acts', eq(X.length, 5, `the acts: Reconsider, Confirm assessed, Merge, the two Accepts: ${JSON.stringify(acts).slice(0, 800)}`),
      actIs(X[0], /^reconsider$/i, [KEYS[0]], BY, wr, 'act 1 (Reconsider, by the name typed before it)'), actIs(X[1], /^confirm/i, [CCT], BY, wc, 'act 2 (Confirm assessed, by key)'),
      actIs(X[2], /^merge$/i, [A, 't1', CCT], BY, wm, 'act 3 (Merge: A\'s report and t1, and the key)'), actIs(X[3], /^decide$/, [KEYS[0], A], BY, wOrg, 'act 4 (Accept ot:Organization on A)'),
      actIs(X[4], /^decide$/, [KEYS[2], B], BY, wCC, 'act 5 (Accept Cost Center on B)'),
      sddEquals(saved, W('minimal/sdd-org-merged-known.jsonld'), s), acceptedAt(saved, [[`m:${KEYS[0]}`, BY, wOrg], [`m:${KEYS[2]}`, BY, wCC], ['t:ot:Organization', BY, wCC]]), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ17: a reply\'s new thing merged into a known thing, and that known thing in a later reply: the authoritative block in the merge\'s section, the later reply\'s block links there (CV-O2; J-M6-6)', async (s) => {
    const N = repSha('minimal/check-report-org-cc-new.jsonld'), K = repSha('minimal/check-report-org-cc-known.jsonld'), hN = N.slice(0, 8);
    await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const wr = await timed(() => s.reconsider(KEYS[0])); await s.build(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-org-cc-new.txt'))); const stN = await s.status();
    await s.name(BY);
    const wm = await timed(() => zMergeVia(s, s.thing('t1'), Z_MERGE_TITLE(zDesc('minimal/proposal-org-cc-new.txt', 't1')), { thing: CCT, known: true }, 'Merge') /* Task Z (§13 reading (4)) */);
    const kN = await blockView(s, N, CCT), tN = await blockView(s, N, 't1');
    await s.page.waitForTimeout(1100); await s.paste(rd(W('minimal/proposal-org-cc-known.txt'))); const stK = await s.status();
    const secs = await replySections(s); const secN = secs.find((x) => x.report === N), secK = secs.find((x) => x.report === K);
    const kN2 = await blockView(s, N, CCT), kK = await blockView(s, K, CCT); const notes = await mergeNoteCount(s);
    const decsK = [await decOf(s, KEYS[0]), await decOf(s, KEYS[2])];
    const shown = allF(bytesEq(clip, rdb(W('minimal/prompt-org-cc-known.txt')), 'clipboard vs minimal/prompt-org-cc-known.txt'), eq(stN, VALIDATED, 'status after N'),
      eq([kN.count, kN.known, kN.knownText, kN.items?.includes(KEYS[2]), kN.mergeNotes?.map((m) => [m.text, m.clear])], [1, true, KNOWN_TEXT, true, [[UNDET('t1', CCT), true]]], 'N\'s section after the merge (the undetermined text: restated 2026-12-14, Q-M7-3 B): the known block with Cost Center and the note with its Clear decision'),
      eq(tN.count, 0, 'N\'s t1 block after the merge'), eq(stK, VALIDATED, 'status after K'), eq(secs.map((x) => x.report), [N, K], 'the sections are N\'s, then K\'s'),
      secK && [KEYS[0], KEYS[2]].every((k) => secK.items.includes(k)) ? true : `ot:Organization and Cost Center are not in K's section: ${JSON.stringify(secK?.items)}`, eq(decsK, [RECONSIDERING(BY), ''], 'ot:Organization (reconsidered, no new decision) and Cost Center (undecided) in K\'s section'),
      eq([kK.count, kK.items?.includes(KEYS[2]), kK.from?.text, kK.go], [1, true, MERGED_FROM('t1', hN, CCT), 'Go to the merge'], 'K\'s known block: Cost Center, the merged-from note and the link'),
      eq([kK.mergeNotes?.length, (kK.buttons || []).filter((b) => ['Clear decision', 'Undo merge' /* Task Z, §13 reading (3) */, 'Confirm assessed', 'Merge with…', 'Split…', 'Reject thing'].includes(b))], [0, []], 'K\'s known block: no merge note, no Clear decision for the merge, no act buttons'),
      eq(secN?.kept, [KEPT_FOR_ACTS], 'N\'s section stays, with the kept-for-acts text'), eq(kN2.mergeNotes?.map((m) => m.text), [UNDET('t1', CCT)], 'N\'s authoritative block holds the merge note, still the undetermined text (no Accept is made in this scene)'), eq(notes, 1, 'merge notes on the page'));
    if (shown !== true) return shown;
    const place = await goToMerge(s, K, CCT, `[data-testid="reply"][data-report="${N}"] [data-testid="merge-note"]`);
    const wclr = await timed(async () => { await zUndo(s, s.page.locator(`[data-testid="reply"][data-report="${N}"] [data-testid="merge-note"]`)); /* Task Z (§13 reading (3)) */ });
    const secs2 = await replySections(s); const kK2 = await blockView(s, K, CCT);
    const { acts } = await exportedActs(s); const X = acts || [];
    return allF(eq(place.focused, true, `Go to the merge: N's merge note focused (${place.active})`), eq(secs2.map((x) => x.report), [K], 'after Clear decision: N\'s section is gone'),
      eq([kK2.from, kK2.go], [null, null], 'after Clear decision: K\'s known block has no merged-from note and no link'),
      acts ? true : 'the export has no acts', eq(X.length, 3, `the acts: the Reconsider, the Merge and its Clear decision, none for the pastes: ${JSON.stringify(acts).slice(0, 600)}`),
      actIs(X[0], /^reconsider$/i, [KEYS[0]], '', wr, 'act 1 (Reconsider)'), actIs(X[1], /^merge$/i, [N, 't1', CCT], BY, wm, 'act 2 (Merge: N\'s report and t1, and the key)'),
      actIs(X[2], /^clear/i, [N, 't1', CCT], BY, wclr, 'act 3 (the merge\'s Clear decision)'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ23 (a): a refused save\'s reason for a thing; keys quoted; the link focuses the thing\'s block (CV-O3, RV-O4)', async (s) => {
    await things8(s, rd(W('minimal/proposal-thing-ice.txt'))); await s.name(BY); for (const k of KEYS) await s.accept(k);
    const none = await s.saveNone(); const shown = await refusalState(s); const q = await refusalQuoted(s);
    const place = await followLink(s, '[data-testid="thing"][data-thing="t2"]');
    await s.confirmAssessed('t2'); const gone = await refusalState(s);
    return all(none === null ? true : 'a download before Confirm assessed',
      eq(shown?.text, `Nothing was saved. ${CCT}: The thing ${CCT} is classed as information content; confirm that its evidence and rationale were assessed before accepting it. (E-ACC-UNCONFIRMED; its row is on the thing.)`, 'the notice'),
      eq(shown?.link, `Go to ${CCT}`, 'the link'), q?.notice.includes(CCT) ? true : `the key is not a quoted element of the notice: ${JSON.stringify(q?.notice)}`, q?.link.includes(CCT) ? true : `the key is not a quoted element of the link: ${JSON.stringify(q?.link)}`,
      eq([place.focused, place.inView], [true, true], `after the link, t2's block is focused and in view (${place.active})`), eq(gone, null, 'the notice after Confirm assessed'), eq(s.requests, [], 'request log'));
  });
  // Task AH (the judge, at the orchestrator's direction): J-M8-15's regression check, reduced from V-O session 22 of seed
  // judge-af-2e6bb806 (m8/judge.md AF5, AH). The replies are written here from the prompt the page builds, as V-O writes
  // them; the fixtures are the issued minimal/sdd-thing-ice.jsonld and minimal-organization.json.
  await scene('J-M8-15 (judge, Task AH): a known thing named again keeps its save-check row on its own block when a later reply has new things whose first evidence is its key\'s (RV-O4; UI-CONTRACT "A row of the save check", S-Q2; SDD R-S40)', async (s) => {
    const ICE = 'cco:ont00000965'; // the class of th:at:Organization/Cost Center in minimal/sdd-thing-ice.jsonld
    await s.openPrevious(W('minimal/sdd-thing-ice.jsonld')); await s.openSchema(F('minimal-organization.json'));
    await s.name(BY); await s.reconsider(KEYS[2]); await s.reconsider(KEYS[1]);
    await s.build(); const nb = await s.batches().count(); const clip = (await s.copy(0)).toString('utf8');
    const skel = /^skeleton: ([0-9a-f]{64})$/m.exec(clip)?.[1] ?? null;
    // reply A names the known thing K (th:at:Organization/Cost Center) by its key, through Name
    const replyA = { skeletonSha256: skel, batch: '1/1', things: [], mappings: [
      { key: KEYS[1], about: CCT, role: 'designates', iceClass: 'cco:ont00001014', rationale: 'The label names the cost center.' },
      { key: KEYS[2], about: 'record', role: null, iceClass: 'cco:ont00000077', rationale: 'A code of the record.' }] };
    // reply B has two new things whose first evidence is at:Organization/Cost Center, K's: t1 of another class, t2 information content
    const replyB = { skeletonSha256: skel, batch: '1/1', things: [
      { id: 't1', class: 'cco:ont00001180', label: 'an organizational unit', evidence: [KEYS[2]], rationale: 'The cost center belongs to a unit.' },
      { id: 't2', class: ICE, label: 'a cost center', evidence: [KEYS[2]], rationale: 'The Cost Center column names a cost center.' }], mappings: [
      { key: KEYS[1], about: 'record', role: null, iceClass: 'cco:ont00001014', rationale: 'The label of the record.' },
      { key: KEYS[2], about: 't2', role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A code identifier.' }] };
    const saveRows = () => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="problem-row"][data-save-check]')].map((r) => { const b = r.closest('[data-testid="thing"]');
      return { text: r.textContent.replace(/\s+/g, ' ').trim(), report: r.closest('[data-testid="reply"]')?.dataset.report ?? null, thing: b?.dataset.thing ?? null, known: !!b?.hasAttribute('data-known'), item: r.closest('[data-testid="item"]')?.dataset.key ?? null }; }));
    await s.paste(asReply(replyA)); const stA = await s.status(); const A = (await replySections(s))[0]?.report ?? null;
    await s.accept(KEYS[1]); const nameA = await s.decision(KEYS[1]); const rowsA = await saveRows();
    await s.paste(asReply(replyB)); const stB = await s.status(); const secs = await replySections(s); const rowsB = await saveRows();
    const blocks = (x) => (x?.blocks || []).filter((b) => !b.splitFrom).map((b) => [b.thing, b.known, b.items]);
    const pre = allF(eq(nb, 1, 'one batch'), skel ? true : 'no skeleton line in the prompt', eq(stA, VALIDATED, 'status after reply A'), eq(nameA, `Accepted by ${BY}`, 'Name after Accept on reply A'),
      eq(stB, VALIDATED, 'status after reply B'), eq(secs.map((x) => x.report === A), [true, false], 'the sections: reply A\'s, then reply B\'s'),
      eq(blocks(secs[0]), [[CCT, true, [KEYS[1]]]], 'reply A\'s section: the known block th:at:Organization/Cost Center, holding Name'),
      eq(blocks(secs[1]), [['t1', false, []], ['t2', false, [KEYS[2]]]], 'reply B\'s section: t1, and t2 holding Cost Center'));
    if (pre !== true) return `the scene's state was not reached: ${pre}`;
    return allF(ahRowOnKnown(rowsA, { report: A, key: CCT, cls: ICE }, 'after Accept Name on reply A'),
      ahRowOnKnown(rowsB, { report: A, key: CCT, cls: ICE }, 'after reply B is checked (it names no known thing and changes no decision)'), eq(s.requests, [], 'request log'));
  });
  // Task AJ (the judge, at the orchestrator's direction): J-M8-16 and J-M8-17, reduced from CI 26208d3's V-O sessions 180 and
  // 266 (recorded set 26208d3; m8/judge.md AJ). Replies are written here from the prompt the page builds; the fixtures are issued.
  await scene('J-M8-16 (judge, Task AJ): a merge\'s field order takes a carried item by the about of its carried record, the proposal currently shown, not a reply\'s (CV-O2 "Order", "The proposal shown for an item")', async (s) => {
    await s.openPrevious(W('minimal/sdd-thing-ice.jsonld')); await s.openSchema(F('minimal-organization.json'));
    await s.name(BY); await s.reconsider(KEYS[1]); await s.reconsider(KEYS[2]);
    await s.build(); const clip = (await s.copy(0)).toString('utf8'); const skel = /^skeleton: ([0-9a-f]{64})$/m.exec(clip)?.[1] ?? null;
    // the reply puts Name and Cost Center about its new t1; the previous SDD holds Cost Center about th:at:Organization/Cost Center
    const reply = { skeletonSha256: skel, batch: '1/1', things: [{ id: 't1', class: 'cco:ont00001180', label: 'an organizational unit', evidence: [KEYS[1]], rationale: 'The Name column names a unit.' }],
      mappings: [{ key: KEYS[1], about: 't1', role: 'designates', iceClass: 'cco:ont00001014', rationale: 'The label names the unit.' },
        { key: KEYS[2], about: 't1', role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A code identifier.' }] };
    await s.paste(asReply(reply)); const st = await s.status();
    // Keep as carried: Cost Center is a carried item not reconsidered, so the proposal currently shown for it is its carried
    // record, about th:at:Organization/Cost Center (CV-O2); Name, reconsidered and covered, shows the reply's, about t1
    await s.keep(KEYS[2]); const dec = [await s.decision(KEYS[1]), await s.decision(KEYS[2])];
    // Merge with… pressed on t1, th:at:Organization/Cost Center chosen: the thing order is the chosen thing, then t1; the field
    // order is the items about the first (Cost Center), then those about t1 (Name)
    const m = await zMergeVia(s, s.thing('t1'), null, { thing: CCT, known: true }, 'Merge'); const v = await zView(s);
    const merged = v.figures.filter((f) => f.hasNote);
    const pre = allF(eq(st, VALIDATED, 'status'), eq(dec, [RECONSIDERING(BY), `Accepted by ${BY}`], 'Name reconsidered, Cost Center carried after Keep as carried'), eq([m.opened, m.after], [1, 0], 'the Merge dialog opened and closed'), eq(merged.length, 1, 'one block shows the merge'));
    if (pre !== true) return `the scene's state was not reached: ${pre}`;
    return allF(eq(merged[0].fields.map((x) => x.key), [KEYS[2], KEYS[1]], 'the field nodes of the block that shows the merge, in CV-O2\'s field order (Cost Center about the chosen known thing, then Name about t1)'), eq(s.requests, [], 'request log'));
  });
  await scene('J-M8-17 (judge, Task AJ): a split whose new thing\'s first evidence is a known thing\'s key leaves that known thing\'s save-check row on its own block (RV-O4; UI-CONTRACT "A row of the save check", S-Q2; SDD R-S39 Keys, Split; R-S40)', async (s) => {
    const K1 = 'ot:Organization', K2 = 'th:at:Software/Vendor Site', A = 'at:Software/Vendor Site', B = 'at:Software/Notes', C = 'at:Software/Version', ICE = 'cco:ont00000853';
    // full/sdd-split-ice.jsonld holds K2 (information content, confirmed, first evidence A) and K1 (an organizational unit)
    await s.openPrevious(W('full/sdd-split-ice.jsonld')); await s.openSchema(F('synthetic-it-assets.json'));
    await s.name(BY); for (const k of [A, B, C]) await s.reconsider(k);
    await s.build(); const nb = await s.batches().count(); const clip = (await s.copy(0)).toString('utf8'); const skel = /^skeleton: ([0-9a-f]{64})$/m.exec(clip)?.[1] ?? null;
    const reply = { skeletonSha256: skel, batch: '1/1', things: [], mappings: [
      { key: A, about: K1, role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A site of the unit.' },
      { key: B, about: K2, role: 'describes', iceClass: ICE, rationale: 'Notes on the vendor site.' },
      { key: C, about: K1, role: 'describes', iceClass: 'cco:ont00000077', rationale: 'A version of the unit.' }] };
    const saveRows = () => s.page.evaluate(() => [...document.querySelectorAll('[data-testid="problem-row"][data-save-check]')].map((r) => { const b = r.closest('[data-testid="thing"]');
      return { text: r.textContent.replace(/\s+/g, ' ').trim(), report: r.closest('[data-testid="reply"]')?.dataset.report ?? null, thing: b?.dataset.thing ?? null, known: !!b?.hasAttribute('data-known'), item: r.closest('[data-testid="item"]')?.dataset.key ?? null }; }));
    await s.paste(asReply(reply)); const st = await s.status(); const R = (await replySections(s))[0]?.report ?? null;
    // B names K2 again (SDD R-S40), so K2 keeps its key and needs Confirm assessed in this session (R-S38)
    for (const k of [A, B, C]) await s.accept(k); const rows1 = await saveRows();
    // Split… on K1, moving A: the new thing has K1's class, and its candidate key th:at:Software/Vendor Site is taken by K2,
    // which this act writes, so it is keyed with #2 (R-S39 Keys, Split); no act names K2
    const kb = s.page.locator(`[data-testid="thing"][data-thing="${K1}"][data-known]`);
    await kb.first().getByRole('button', { name: 'Split…', exact: true }).click(); await s.settle();
    const d = s.page.locator('[data-testid="dialog-split"]'); const nd = await d.count();
    if (nd) { await d.getByRole('checkbox', { name: A, exact: true }).check(); await d.getByRole('button', { name: 'Split', exact: true }).click(); await s.settle(); }
    const secs = await replySections(s); const rows2 = await saveRows();
    const blocks = (secs[0]?.blocks || []).map((b) => [b.thing, b.known, b.splitFrom, b.items]);
    const pre = allF(eq(nb, 1, 'one batch'), eq(st, VALIDATED, 'status'), eq(nd, 1, 'the Split dialog'),
      eq(blocks, [[K1, true, null, [C]], [null, false, K1, [A]], [K2, true, null, [B]]], 'after the split: K1 with Version, the split block with Vendor Site, K2 with Notes'));
    if (pre !== true) return `the scene's state was not reached: ${pre}`;
    return allF(ahRowOnKnown(rows1, { report: R, key: K2, cls: ICE }, 'after the Accepts'), ahRowOnKnown(rows2, { report: R, key: K2, cls: ICE }, 'after the split of ot:Organization'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ23 (b): a refused save\'s reason for the binding, beside the previous SDD; the right previous SDD saves as made (CV-O3, RV-O4; SDD R-S18)', async (s) => {
    const { opening } = await registrarSequence(s, false);
    await s.openPrevious(W('minimal/sdd.jsonld')); const kept = [await s.decision(KEYS[0]), await s.decision(KEYS[2])];
    const none = await s.saveNone(); const shown = await refusalState(s);
    const prevRow = await s.page.evaluate(() => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const p = document.querySelector('[data-testid="previous"]'); const n = p?.nextElementSibling; return { next: n?.dataset?.testid ?? null, text: norm(n?.textContent) }; });
    const place = await followLink(s, '[data-testid="previous"]');
    await s.openPrevious(W('minimal/sdd-things.jsonld')); const gone = await refusalState(s);
    const prevRow2 = await s.page.evaluate(() => document.querySelector('[data-testid="previous"]')?.nextElementSibling?.dataset?.testid ?? null);
    const saved = await s.save();
    return all(opening, eq(kept, [`Accepted by ${BY}`, 'Accepted by Dana'], 'both decisions kept after the other previous SDD'), none === null ? true : 'a download though the binding fails',
      eq(prevRow.next, 'problem-row', 'a problem row directly after the previous-SDD line'), prevRow.text.startsWith('E-ACC-MISMATCH · ') ? true : `the row beside the previous SDD: ${prevRow.text}`,
      eq(shown?.text, `Nothing was saved. Check report 1 was made against the known things of the SDD ${repSha('minimal/sdd-things.jsonld')}, which is not the known SDD of this act. (E-ACC-MISMATCH; its row is beside the previous SDD.)`, 'the notice'),
      eq(shown?.link, 'Go to the previous SDD', 'the link'), eq(place.focused, true, `after the link, the previous-SDD line is focused (${place.active})`),
      eq(gone, null, 'the notice after opening minimal/sdd-things.jsonld again'), prevRow2 === 'problem-row' ? 'the row beside the previous SDD is still shown' : true,
      sddEquals(saved, W('minimal/sdd-org-cc-known.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  // ----- Reject thing's scope (CV-O2, 2026-12-13) -----
  await scene('W-PRO8-Δ12: Reject thing on a type with outgoing, incoming and self references: they are reconsidered, never rejected (CV-O2)', async (s) => {
    const PA = ['at:Person/Active', 'at:Person/Email', 'at:Person/Employee Number', 'at:Person/Full Name', 'at:Person/Start Date'];
    await s.openPrevious(W('full/sdd.jsonld')); await s.openSchema(F('synthetic-it-assets.json'));
    await s.reconsider(PERSON.type); const recon = []; for (const k of PERSON_RECON) recon.push(await itemState(s, k));
    await s.build(); const clip = await s.copy(0);
    await s.paste(rd(W('full/proposal-person-a.txt'))); const st = await s.status();
    await s.name('Dana'); await s.accept(PERSON.manager);
    const before = await exportedActs(s); const n0 = before.acts?.length ?? 0;
    await s.name(BY); const wr = await timed(() => s.rejectThing('t1'));
    const person = await s.decision(PERSON.type); const attrs = []; for (const k of PA) attrs.push(await itemState(s, k));
    const dep = await s.decision(PERSON.department), own = await s.decision(PERSON.owner); const mgr = await itemState(s, PERSON.manager);
    const stale = (await s.page.locator('[data-testid="prompts-stale"]').allInnerTexts()).map(norm);
    const REFS = JSON.parse(rd(W('full/sdd.jsonld'))).mappings.filter((m) => m.kind === 'reference').map((m) => m.key);
    const refsRejected = []; for (const k of REFS) { const d = await decOf(s, k); if (d.startsWith('Rejected by')) refsRejected.push(k); }
    const { acts } = await exportedActs(s); const after = (acts || []).slice(n0);
    const wantActs = [...PA.slice(0, 4).map((k) => ['reconsider', k]), ['clearDecision', PERSON.manager], ['reconsider', PA[4]], ['decide', PERSON.type]];
    const none = await s.saveNone(); const shown = await refusalState(s);
    const activeRows = await itemRows(s, 'at:Person/Active'); // restated 2026-12-18 (UAT-1)
    const stale2 = (await s.page.locator('[data-testid="prompts-stale"]').allInnerTexts()).map(norm);
    return all(...recon.map((x, i) => reconsidering(x, BY, PERSON_RECON[i])), bytesEq(clip, rdb(W('full/prompt-person.txt')), 'clipboard vs full/prompt-person.txt'), eq(st, VALIDATED, 'status'),
      eq(person, `Rejected by ${BY}`, 'ot:Person after Reject thing'), ...attrs.map((x, i) => reconsidering(x, BY, PA[i])), eq(stale, [STALE], 'the stale-prompts text'),
      eq([dep, own], [RECONSIDERING(BY), RECONSIDERING(BY)], 'Department (outgoing) and Hardware/Owner (incoming) still reconsidered'),
      eq(mgr.dec, CARRIED(BY), 'Manager (self): its decision cleared, carried'), eq(refsRejected, [], 'references reading Rejected by …'),
      acts ? true : 'the export has no acts', eq(after.map((a) => [a.act, a.key]), wantActs, 'the acts after Dana\'s Accept, in order'),
      after.every((a) => a.by === BY && inWin(a.at, wr)) ? true : `an act after Dana's Accept not by ${BY} at the Reject thing click: ${JSON.stringify(after.map((a) => [a.act, a.by, a.at]))}`,
      eq(after.at(-1)?.decision, 'reject', 'the last act rejects ot:Person'),
      none === null ? true : 'a download though at:Person/Active is about a thing not written', aboutOn(activeRows, 'at:Person/Active', 'after the refused save'),
      eq(shown?.text, 'Nothing was saved. at:Person/Active: at:Person/Active is about ot:Person, which is not a thing of the SDD this act would write. Decide it again. (E-ACC-ABOUT; its row is on the item.)', 'the notice'),
      eq(stale2, [STALE], 'the way on: the stale-prompts text'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ13: Reject thing on a type with containments: they are reconsidered, never rejected (CV-O2)', async (s) => {
    const SA = ['at:Server/Hostname', 'at:Server/IP Address', 'at:Server/Maintenance Window Start', 'at:Server/Ports~1Protocols', 'at:Server/Rack Position'];
    const CTS = ['ot:Server', 'ct:ot:Blade Server', 'ct:ot:Hard Drive'];
    await s.openPrevious(W('full/sdd.jsonld')); await s.openSchema(F('synthetic-it-assets.json'));
    await s.reconsider('ot:Server'); const recon = []; for (const k of CTS) recon.push(await itemState(s, k));
    await s.build(); const clip = await s.copy(0);
    await s.paste(rd(W('full/proposal-server-ct.txt'))); const st = await s.status();
    await s.name(BY); await s.reject('ct:ot:Hard Drive'); const hd1 = await s.decision('ct:ot:Hard Drive');
    await s.rejectThing('t1');
    const server = await s.decision('ot:Server'); const attrs = []; for (const k of SA) attrs.push(await itemState(s, k));
    const blade = await s.decision('ct:ot:Blade Server'); const hd = await itemState(s, 'ct:ot:Hard Drive');
    const ctRejected = []; for (const k of ['ct:ot:Blade Server', 'ct:ot:Hard Drive']) { const d = await decOf(s, k); if (d.startsWith('Rejected by')) ctRejected.push(k); }
    const none = await s.saveNone();
    const hostRows = await itemRows(s, 'at:Server/Hostname'); // restated 2026-12-18 (UAT-1): inside its details
    return all(...recon.map((x, i) => reconsidering(x, BY, CTS[i])), bytesEq(clip, rdb(W('full/prompt-server-ct.txt')), 'clipboard vs full/prompt-server-ct.txt'), eq(st, VALIDATED, 'status'),
      eq(hd1, `Rejected by ${BY}`, 'Hard Drive after Reject'), eq(server, `Rejected by ${BY}`, 'ot:Server after Reject thing'), ...attrs.map((x, i) => reconsidering(x, BY, SA[i])),
      eq(blade, RECONSIDERING(BY), 'Blade Server still reconsidered'), eq(hd.dec, CARRIED(BY), 'Hard Drive: its Reject cleared, carried'), eq(ctRejected, [], 'containments reading Rejected by …'),
      none === null ? true : 'a download though at:Server/Hostname is about a thing not written', rowInDetails(hostRows, (r) => r.startsWith('E-ACC-ABOUT · at:Server/Hostname · '), 'after the refused save: E-ACC-ABOUT on at:Server/Hostname'),
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ14: Reject thing after a merge reaches the survivor\'s members; Cancel and Escape record nothing; the merge note on the survivor (CV-O2, CV-O3)', async (s) => {
    await things8(s); await s.name(BY);
    const t2before = await thingState(s, 't2');
    const dc = await mergeT2(s, 'Cancel'); const v1 = await thingsView(s); const t2c = await thingState(s, 't2');
    const de = await mergeT2(s, 'Escape'); const v2 = await thingsView(s); const t2e = await thingState(s, 't2');
    await mergeT2(s, 'Merge'); const secs = await replySections(s); const blocks = secs[0]?.blocks || [];
    const { acts } = await exportedActs(s);
    await s.rejectThing('t1'); const decs = await s.decisions(); const noteRej = (await replySections(s))[0]?.blocks.find((b) => b.thing === 't1')?.mergeNotes.map((m) => m.text);
    const none = await s.saveNone(); const shown = await refusalState(s);
    const noteRows = (await s.page.locator('[data-testid="merge-note"] [data-testid="problem-row"]').allInnerTexts()).map(norm);
    await zUndo(s, s.page.locator('[data-testid="merge-note"]')); // Task Z (§13 reading (3))
    const t2back = await thingState(s, 't2'); const cc = await s.decision(KEYS[2]);
    const saved = await s.save(); const j = saved.json;
    const same = (a, b) => JSON.stringify([a.items, a.rows, a.buttons]) === JSON.stringify([b.items, b.rows, b.buttons]);
    return all(eq([dc.opened, dc.after, de.opened, de.after], [1, 0, 1, 0], 'the dialog opened, then closed by Cancel and by Escape'), eq([v1.mergeNotes, v2.mergeNotes], [[], []], 'merge notes after Cancel and Escape'),
      same(t2before, t2c) && same(t2before, t2e) ? true : `t2's block changed after Cancel or Escape: ${JSON.stringify([t2before.items, t2c.items, t2e.items])}`,
      eq(blocks.filter((b) => b.thing === 't2').length, 0, 't2\'s block while the merge is held'),
      eq(blocks.find((b) => b.thing === 't1')?.mergeNotes, [{ text: UNDET('t2', 't1'), clear: true }], 'the merge note, the undetermined text (restated 2026-12-14, Q-M7-3 B), and its Clear decision on t1\'s block'),
      acts ? true : 'the export has no acts', eq((acts || []).map((a) => a.act), ['merge'], 'the export\'s acts: one merge, nothing for the two dialogs left'),
      eq(decs, KEYS.map(() => `Rejected by ${BY}`), 'ot:Organization, Name and Cost Center after Reject thing on t1'), eq(noteRej, [UNDET('t2', 't1')], 'after Reject thing: the note still reads the undetermined text (no item is accepted)'),
      none === null ? true : 'a download though no thing of the merge is saved', eq(noteRows.length, 1, `one row in the merge note: ${JSON.stringify(noteRows)}`), noteRows[0]?.startsWith('E-ACC-THING-ACT · — · ') ? true : `the merge note's row: ${noteRows[0]}`,
      eq([shown?.text, shown?.link], [MERGE_NOTICE, 'Go to the merge'], 'the notice and its link'),
      t2back.items.includes(KEYS[2]) ? true : `t2's block is not back with Cost Center: ${JSON.stringify(t2back.items)}`, eq(cc, `Rejected by ${BY}`, 'Cost Center after Clear decision on the merge'),
      eq([j.mappings, j.things, [...(j.open || [])].sort()], [[], [], [...KEYS].sort()], 'the saved SDD: mappings [], things [], open all three keys (the scene names the keys, not their order)'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ15: Reject thing after a split: the split block\'s attributes are its own; Cancel and Escape record nothing (CV-O2)', async (s) => {
    const PD = 'at:Hardware/Purchase Date', PC = 'at:Hardware/Purchase Cost';
    await s.openSchema(F('synthetic-it-assets.json')); await s.build(); await s.copy(0);
    await s.paste(rd(W('full/proposal-things.txt'))); const st = await s.status();
    // Task G (W-PRO8-Δ15 as restated 2026-12-14 on Q-D3 A): Aaron Damiano is typed before Split…
    await s.name(BY);
    const pick = (d) => d.getByRole('checkbox', { name: PD, exact: true }).check();
    const dc = await dialogVia(s, s.thing('t11'), 'Split…', 'Split t11', pick, 'Cancel'); const v1 = await thingsView(s);
    const de = await dialogVia(s, s.thing('t11'), 'Split…', 'Split t11', pick, 'Escape'); const v2 = await thingsView(s);
    await dialogVia(s, s.thing('t11'), 'Split…', 'Split t11', pick, 'Split'); const v3 = await thingsView(s);
    const keys = await s.itemKeys(); const before = {}; for (const k of keys) before[k] = await s.decision(k);
    await s.rejectThing('t11');
    const after = {}; for (const k of keys) after[k] = await s.decision(k);
    const changed = keys.filter((k) => before[k] !== after[k]);
    await s.page.locator('[data-testid="thing"][data-split-from="t11"]').first().getByRole('button', { name: 'Reject thing', exact: true }).click(); await s.settle();
    const pd2 = await s.decision(PD);
    await s.clear(PC); await s.clear(PD); await s.confirmAssessed('t9'); await s.bulkAccept(52);
    const saved = await s.save();
    return all(eq(st, VALIDATED, 'status'), eq([dc.opened, dc.after, de.opened, de.after], [1, 0, 1, 0], 'the dialog opened, then closed by Cancel and by Escape'),
      eq([v1.splits, v2.splits], [[], []], 'split blocks after Cancel and Escape'), eq(v3.splits.map((x) => [x.from, x.text, x.items]), [['t11', 'Split from t11', [PD]]], 'the split block'),
      eq(changed, [PC], 'the items changed by Reject thing on t11: Purchase Cost only (t11 is no type\'s referent)'), eq([after[PC], after[PD]], [`Rejected by ${BY}`, ''], 'Purchase Cost rejected, Purchase Date (moved) undecided'),
      eq(pd2, `Rejected by ${BY}`, 'Purchase Date after Reject thing on the split block'), sddEquals(saved, W('full/sdd-split.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  // ----- Task J (the registrar's review of c9204a6; SDD-operator v1.0 as revised 2026-12-14): W-PRO8-Δ18 to Δ23,
  // written from §13's scene texts, CV-O2 and the UI contract's rows of that review only, by the judge (Claude, an agent),
  // at the registrar's direction relayed by the orchestrator. -----
  const ORG = KEYS[0], NAME = KEYS[1], CC = KEYS[2];
  const GONE = ['Clear decision', 'Confirm assessed', 'Merge with…', 'Split…', 'Reject thing'];
  const secOf = (secs, r) => secs.find((x) => x.report === r) || { kept: [], items: [], refs: [], blocks: [] };
  await scene('W-PRO8-Δ18: a merge of two known things, then a later reply that covers every item of its section: the merge stays where it was made, the later reply\'s survivor block links there (CV-O2, V-O1; Q-M7-1 A)', async (s) => {
    const B = repSha('minimal/check-report-org-cc-known.jsonld'), C = repSha('minimal/check-report-org-cc-known-c.jsonld'), hB = B.slice(0, 8);
    await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const changed = await s.shows('Changed (1)'); await s.name(BY); const wr = await timed(() => s.reconsider(ORG));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-org-cc-known.txt'))); const stB = await s.status();
    const oB = await blockView(s, B, ORG), kB = await blockView(s, B, CCT);
    const wm = await timed(() => zMergeVia(s, blockIn(s, B, CCT), Z_MERGE_TITLE(zDesc('minimal/sdd-things.jsonld', CCT)), { thing: ORG, known: true }, 'Merge') /* Task Z (§13 reading (4)) */);
    const oM = await blockView(s, B, ORG), kM = await blockView(s, B, CCT);
    await s.page.waitForTimeout(1100); await s.paste(rd(W('minimal/proposal-org-cc-known-c.txt'))); const stC = await s.status();
    const secs = await replySections(s); const sB = secOf(secs, B);
    const oC = await blockView(s, C, ORG), kC = await blockView(s, C, CCT), oB2 = await blockView(s, B, ORG); const notes = await mergeNoteCount(s);
    const decs = [await decOf(s, ORG), await decOf(s, CC)];
    const shown = allF(eq(changed, true, 'the plan reads Changed (1)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-org-cc-known.txt')), 'clipboard vs minimal/prompt-org-cc-known.txt'), eq(stB, VALIDATED, 'status after B'),
      eq([oB.count, oB.known, oB.knownText, oB.items], [1, true, KNOWN_TEXT, [ORG]], 'B\'s known block ot:Organization'), eq([kB.count, kB.known, kB.knownText, kB.items], [1, true, KNOWN_TEXT, [CC]], 'B\'s known block th:at:Organization/Cost Center'),
      eq(oM.mergeNotes?.map((m) => [m.text, m.clear]), [[UNDET(CCT, ORG), true]], 'after the merge: B\'s ot:Organization block holds the undetermined note and its Clear decision (rule (1); Cost Center names the known thing in no mapping held)'),
      oM.items?.includes(CC) ? true : `after the merge: Cost Center is not in B's ot:Organization block: ${JSON.stringify(oM.items)}`, eq(kM.count, 0, 'after the merge: B\'s block th:at:Organization/Cost Center'),
      eq(stC, VALIDATED, 'status after C'), eq(secs.map((x) => x.report), [B, C], 'the sections are B\'s, then C\'s'),
      eq(decs, [RECONSIDERING(BY), ''], 'ot:Organization (reconsidered, no new decision) and Cost Center (undecided)'),
      eq([oC.count, oC.known, [...(oC.items || [])].sort()], [1, true, [CC, ORG].sort()], 'C\'s known block ot:Organization holds ot:Organization and Cost Center'),
      eq(kC.count, 0, 'C\'s block for the thing merged away (C shows a block for the survivor, so none for it: CV-O2)'),
      eq(oC.from?.text, MERGED_FROM(CCT, hB, ORG), 'C\'s ot:Organization block: the merged-from text'), eq(oC.go, 'Go to the merge', 'C\'s ot:Organization block: the link'),
      eq([oC.mergeNotes?.length, (oC.buttons || []).filter((b) => ['Clear decision', 'Undo merge' /* Task Z, §13 reading (3) */, 'Merge with…', 'Split…', 'Reject thing'].includes(b))], [0, []], 'C\'s ot:Organization block: no merge note, no Clear decision for the merge, no Merge with…, Split… or Reject thing'),
      eq([sB.items, sB.kept], [[], [KEPT_FOR_ACTS]], 'B\'s section stays: no item, the kept-for-acts text'),
      eq(oB2.mergeNotes?.map((m) => [m.text, m.clear]), [[UNDET(CCT, ORG), true]], 'B\'s ot:Organization block keeps the merge note (undetermined) and its Clear decision'), eq(notes, 1, 'merge notes on the page'));
    if (shown !== true) return shown;
    const place = await goToMerge(s, C, ORG, `[data-testid="reply"][data-report="${B}"] [data-testid="merge-note"]`);
    await s.page.waitForTimeout(1100); const wCC = await timedAccept(s, CC); const ccDec = await s.decision(CC); const secs2 = await replySections(s); const n2 = await noteTexts(s);
    await s.page.waitForTimeout(1100); const wcl = await timed(() => s.clear(CC)); const n3 = await noteTexts(s);
    const { acts } = await exportedActs(s); const X = acts || [];
    await zUndo(s, s.page.locator(`[data-testid="reply"][data-report="${B}"] [data-testid="merge-note"]`)); // Task Z (§13 reading (3))
    const secs3 = await replySections(s); const kC3 = await blockView(s, C, CCT), oC3 = await blockView(s, C, ORG);
    return allF(eq([place.focused, place.inView], [true, true], `Go to the merge: B's merge note focused and in view (${place.active})`),
      eq(ccDec, `Accepted by ${BY}`, 'Cost Center after Accept'), secOf(secs2, C).items.includes(CC) ? true : 'Cost Center is not in C\'s section after its Accept',
      eq(n2, [SAVED_AS(CCT, ORG, ORG)], 'after Accept Cost Center: the note names the survivor (rule (1))'), eq(n3, [UNDET(CCT, ORG)], 'after Clear decision on Cost Center: the undetermined text again'),
      acts ? true : 'the export has no acts', eq(X.length, 4, `the acts: the Reconsider, the Merge, the Accept and its Clear decision, none for the pastes: ${JSON.stringify(acts).slice(0, 700)}`),
      actIs(X[0], /^reconsider$/i, [ORG], BY, wr, 'act 1 (Reconsider ot:Organization)'), actIs(X[1], /^merge$/i, [CCT, ORG], BY, wm, 'act 2 (Merge, both things by key)'),
      actIs(X[2], /^decide$/, [CC, C], BY, wCC, 'act 3 (Accept Cost Center naming C\'s report)'), eq(X[2]?.decision, 'accept', 'act 3: accept'), actIs(X[3], /^clear/i, [CC], BY, wcl, 'act 4 (its Clear decision)'),
      eq(secs3.map((x) => x.report), [C], 'after Clear decision on the merge note: B\'s section is gone'),
      eq([kC3.count, kC3.items], [1, [CC]], 'C\'s known block th:at:Organization/Cost Center shown again, holding Cost Center'),
      eq([oC3.from, oC3.go], [null, null], 'C\'s ot:Organization block: no merged-from text and no link'), eq(s.requests, [], 'request log'));
  });
  const d19 = async (s) => {
    const A = repSha('minimal/check-report-org-name-cc-known-a.jsonld'), B = repSha('minimal/check-report-org-name-cc-known-b.jsonld');
    await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    await s.name(BY); const wr1 = await timed(() => s.reconsider(ORG)); const wr2 = await timed(() => s.reconsider(NAME));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-org-name-cc-known-a.txt'))); const stA = await s.status();
    const oA = await blockView(s, A, ORG), kA = await blockView(s, A, CCT);
    let listed = null;
    const wsp = await timed(() => dialogVia(s, blockIn(s, A, CCT), 'Split…', `Split ${CCT}`, async (d) => {
      listed = [await d.getByRole('checkbox').count(), await d.getByRole('checkbox', { name: NAME, exact: true }).count(), await d.getByRole('checkbox', { name: CC, exact: true }).count()];
      await d.getByRole('checkbox', { name: CC, exact: true }).check(); }, 'Split'));
    const sp1 = await splitBlocks(s, CCT), kA2 = await blockView(s, A, CCT);
    const opening = allF(eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-org-name-cc-known.txt')), 'clipboard vs minimal/prompt-org-name-cc-known.txt'), eq(stA, VALIDATED, 'status after A'),
      eq([oA.count, oA.known, oA.items], [1, true, [ORG]], 'A\'s known block ot:Organization'), eq([kA.count, kA.known, [...(kA.items || [])].sort()], [1, true, [CC, NAME].sort()], 'A\'s known block th:at:Organization/Cost Center holds Name and Cost Center'),
      eq(listed, [2, 1, 1], 'the dialog Split th:at:Organization/Cost Center lists Name and Cost Center (checkboxes: all, Name, Cost Center)'),
      eq(sp1.map((x) => [x.report, x.elsewhere, x.heading, x.items, x.buttons.includes('Clear decision')]), [[A, false, `Split from ${CCT}`, [CC], true]], 'after the split: A\'s block Split from … holds Cost Center, with its Clear decision'),
      eq(kA2.items, [NAME], 'after the split: the known block holds Name'));
    return { A, B, hA: A.slice(0, 8), wr1, wr2, wsp, opening };
  };
  await scene('W-PRO8-Δ19 (a): a split of a known thing, then a later reply: the split stays where it was made, the later reply\'s split block links there (CV-O2; Q-M7-1 A widened to splits)', async (s) => {
    const { A, B, hA, wr1, wr2, wsp, opening } = await d19(s); if (opening !== true) return opening;
    await s.page.waitForTimeout(1100); await s.paste(rd(W('minimal/proposal-org-name-cc-known-b.txt'))); const stB = await s.status();
    const secs = await replySections(s); const sA = secOf(secs, A);
    const oB = await blockView(s, B, ORG), kB = await blockView(s, B, CCT); const sp = await splitBlocks(s, CCT);
    const spA = sp.filter((x) => x.report === A), spB = sp.filter((x) => x.report === B);
    const decs = [await decOf(s, ORG), await decOf(s, NAME), await decOf(s, CC)];
    const shown = allF(eq(stB, VALIDATED, 'status after B'), eq(secs.map((x) => x.report), [A, B], 'the sections are A\'s, then B\'s'),
      eq(decs, [RECONSIDERING(BY), RECONSIDERING(BY), ''], 'every item undecided (ot:Organization and Name reconsidered, no new decision)'),
      eq([oB.count, oB.items], [1, [ORG]], 'B\'s known block ot:Organization holds ot:Organization'), eq([kB.count, kB.items], [1, [NAME]], 'B\'s known block th:at:Organization/Cost Center holds Name'),
      eq(spB.map((x) => [x.elsewhere, x.heading, x.items, x.note, x.go]), [[true, `Split from ${CCT}`, [CC], SPLIT_ELSE(CCT, hA), 'Go to the split']], 'B\'s block Split from …: data-split-elsewhere, Cost Center, the text and the link'),
      [CCT, hA].every((q) => spB[0]?.quoted.includes(q)) ? true : `B's split note: a name is not a quoted element: ${JSON.stringify(spB[0]?.quoted)}`,
      eq((spB[0]?.buttons || []).filter((b) => GONE.includes(b)), [], 'B\'s block Split from …: no Clear decision, Confirm assessed, Merge with…, Split… or Reject thing'),
      eq([sA.items, sA.kept], [[], [KEPT_FOR_ACTS]], 'A\'s section stays: no item, the kept-for-acts text'),
      eq(spA.map((x) => [x.elsewhere, x.items, x.buttons.includes('Clear decision')]), [[false, [], true]], 'A\'s authoritative block Split from …: no item, its Clear decision'),
      eq(sp.length, 2, 'Split from th:at:Organization/Cost Center blocks on the page (A\'s and B\'s)'));
    if (shown !== true) return shown;
    const place = await goVia(s, `[data-testid="reply"][data-report="${B}"] [data-testid="thing"][data-split-from="${CCT}"] [data-testid="go-to-split"]`, `[data-testid="reply"][data-report="${A}"] [data-testid="thing"][data-split-from="${CCT}"]:not([data-split-elsewhere])`);
    await s.page.waitForTimeout(1100);
    const wcs = await timed(() => blockClick(s, s.page.locator(`[data-testid="reply"][data-report="${A}"] [data-testid="thing"][data-split-from="${CCT}"]`), 'Clear decision'));
    const secs2 = await replySections(s); const sp2 = await splitBlocks(s, CCT); const kB2 = await blockView(s, B, CCT);
    const { acts } = await exportedActs(s); const X = acts || [];
    return allF(eq([place.focused, place.inView], [true, true], `Go to the split: A's Split from block focused and in view (${place.active})`),
      eq(secs2.map((x) => x.report), [B], 'after Clear decision: A\'s section is gone'), eq(sp2.length, 0, 'after Clear decision: Split from blocks on the page'),
      eq([...(kB2.items || [])].sort(), [CC, NAME].sort(), 'after Clear decision: Cost Center with Name in B\'s known block'),
      acts ? true : 'the export has no acts', eq(X.length, 4, `the acts: two Reconsiders, the Split and its Clear decision, none for the pastes: ${JSON.stringify(acts).slice(0, 700)}`),
      actIs(X[0], /^reconsider$/i, [ORG], BY, wr1, 'act 1 (Reconsider ot:Organization)'), actIs(X[1], /^reconsider$/i, [NAME], BY, wr2, 'act 2 (Reconsider Name)'),
      actIs(X[2], /^split$/i, [CCT, CC], BY, wsp, 'act 3 (Split: its thing by key and Cost Center)'), actIs(X[3], /^clear/i, [CCT], BY, wcs, 'act 4 (the split\'s Clear decision)'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ19 (b): a split whose moved attribute is accepted on its reply: no empty duplicate in the later reply (CV-O2)', async (s) => {
    const { A, B, opening } = await d19(s); if (opening !== true) return opening;
    await s.accept(CC); const ccDec = await s.decision(CC); const spA = await splitBlocks(s, CCT);
    await s.paste(rd(W('minimal/proposal-org-name-cc-known-b.txt'))); const stB = await s.status();
    const secs = await replySections(s); const sA = secOf(secs, A), sB = secOf(secs, B); const sp = await splitBlocks(s, CCT); const kB = await blockView(s, B, CCT);
    const splitText = (await s.page.locator(`[data-testid="reply"][data-report="${B}"]`).count()) ? await s.page.locator(`[data-testid="reply"][data-report="${B}"]`).first().evaluate((r) => r.textContent.includes('The split of ')) : null;
    return allF(eq(ccDec, `Accepted by ${BY}`, 'Cost Center after Accept'), eq(spA.map((x) => [x.report, x.items]), [[A, [CC]]], 'Cost Center in A\'s Split from block after its Accept'),
      eq(stB, VALIDATED, 'status after B'), [ORG, NAME].every((k) => sB.items.includes(k)) ? true : `ot:Organization and Name are not in B's section: ${JSON.stringify(sB.items)}`,
      eq(sp.map((x) => [x.report, x.items]), [[A, [CC]]], 'Split from blocks: A\'s only, holding Cost Center (accepted on A); none in B\'s section'),
      eq(sA.kept, [], 'A\'s section does not read the kept-for-acts text'), eq(splitText, false, 'B\'s section has the text The split of …'),
      eq(kB.items, [NAME], 'B\'s known block th:at:Organization/Cost Center holds Name only'), eq(s.requests, [], 'request log'));
  });
  const d20 = async (s) => {
    const A = repSha('minimal/check-report-org-new-cc-ice-a.jsonld'), B = repSha('minimal/check-report-org-new-cc-ice-b.jsonld');
    await s.openPrevious(W('minimal/sdd-thing-ice.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const changed = await s.shows('Changed (1)'); await s.name(BY); const wr = await timed(() => s.reconsider(ORG));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-org-new-cc-ice-a.txt'))); const stA = await s.status();
    const kA = await blockView(s, A, CCT); const caA = await ctlOf(s, 'Confirm assessed', blockIn(s, A, CCT).first());
    const wc = await timed(() => blockClick(s, blockIn(s, A, CCT), 'Confirm assessed')); const kA2 = await blockView(s, A, CCT);
    await s.page.waitForTimeout(1100); await s.paste(rd(W('minimal/proposal-org-new-cc-ice-b.txt'))); const stB = await s.status();
    const opening = allF(eq(changed, true, 'the plan reads Changed (1)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-org-cc-ice.txt')), 'clipboard vs minimal/prompt-org-cc-ice.txt'),
      eq(stA, VALIDATED, 'status after A'), eq([kA.count, kA.known, kA.iceNote, kA.items], [1, true, ICE_NOTE, [CC]], 'A\'s known block th:at:Organization/Cost Center: the information-content text, Cost Center'),
      eq(caA, 'enabled', 'Confirm assessed on A\'s known block (present and enabled)'), eq(kA2.confirmation, CONFIRMED(BY), 'after Confirm assessed: the confirmation text'),
      (kA2.buttons || []).includes('Clear decision') ? true : `after Confirm assessed: no Clear decision on A's known block: ${JSON.stringify(kA2.buttons)}`, eq(stB, VALIDATED, 'status after B'));
    return { A, B, hA: A.slice(0, 8), wr, wc, opening };
  };
  await scene('W-PRO8-Δ20 (a): a Confirm assessed of a known thing shown in two replies: the confirmation stays where it was made, the later reply\'s block links there; the save (CV-O2, CV-O3; SDD W-CS6-Δ106; Q-M7-1 A widened to confirmations)', async (s) => {
    const { A, B, hA, wr, wc, opening } = await d20(s); if (opening !== true) return opening;
    const secs = await replySections(s); const sA = secOf(secs, A);
    const tB = await blockView(s, B, 't1'), kB = await blockView(s, B, CCT), kA = await blockView(s, A, CCT); const confs = (await thingsView(s)).confirmations.length;
    const caB = await ctlOf(s, 'Confirm assessed', blockIn(s, B, CCT).first()); const decs = [await decOf(s, ORG), await decOf(s, CC)];
    const shown = allF(eq(secs.map((x) => x.report), [A, B], 'the sections are A\'s, then B\'s'), eq(decs, [RECONSIDERING(BY), ''], 'ot:Organization and Cost Center undecided'),
      (tB.items || []).includes(ORG) ? true : `ot:Organization is not in B's t1 block: ${JSON.stringify(tB.items)}`, eq([kB.count, kB.known, kB.items], [1, true, [CC]], 'B\'s known block th:at:Organization/Cost Center holds Cost Center'),
      eq(kB.confElse?.text, CONF_ELSE(CCT, hA), 'B\'s known block: the confirmed-elsewhere text'), [CCT, hA].every((q) => kB.confElse?.quoted.includes(q)) ? true : `the confirmed-elsewhere text: a name is not a quoted element: ${JSON.stringify(kB.confElse?.quoted)}`,
      eq(kB.goConf, 'Go to the confirmation', 'B\'s known block: the link'), eq([kB.confirmation, kB.iceNote, caB], [null, null, 'absent'], 'B\'s known block: no confirmation, no information-content text, Confirm assessed absent'),
      eq([sA.items, sA.kept], [[], [KEPT_FOR_ACTS]], 'A\'s section stays: no item, the kept-for-acts text'),
      eq([kA.count, kA.confirmation, (kA.buttons || []).includes('Clear decision')], [1, CONFIRMED(BY), true], 'A\'s known block keeps the confirmation and its Clear decision'), eq(confs, 1, 'confirmations on the page'));
    if (shown !== true) return shown;
    const place = await goVia(s, `[data-testid="reply"][data-report="${B}"] [data-testid="thing"][data-thing="${CCT}"] [data-testid="go-to-confirmation"]`, `[data-testid="reply"][data-report="${A}"] [data-testid="confirmation"]`);
    await s.page.waitForTimeout(1100); const wO = await timedAccept(s, ORG); await s.page.waitForTimeout(1100); const wCC = await timedAccept(s, CC);
    const saved = await s.save(); const ct = (saved.json?.things || []).find((t) => t.key === CCT);
    const { acts } = await exportedActs(s); const X = acts || [];
    return allF(eq([place.focused, place.inView], [true, true], `Go to the confirmation: A's confirmation focused and in view (${place.active})`),
      sddEquals(saved, W('minimal/sdd-org-cc-ice-confirmed.jsonld'), s), eq(ct?.confirmation?.by, BY, 'the thing th:at:Organization/Cost Center: confirmation.by'),
      inWin(ct?.confirmation?.at, wc) ? true : `the confirmation's at ${ct?.confirmation?.at} is not within the Confirm assessed click`, acceptedAt(saved, [[`m:${ORG}`, BY, wO], [`m:${CC}`, BY, wCC]]),
      acts ? true : 'the export has no acts', eq(X.length, 4, `the acts: the Reconsider, the Confirm assessed, the two Accepts, none for the pastes: ${JSON.stringify(acts).slice(0, 700)}`),
      actIs(X[0], /^reconsider$/i, [ORG], BY, wr, 'act 1 (Reconsider)'), actIs(X[1], /^confirm/i, [CCT], BY, wc, 'act 2 (Confirm assessed, by key)'),
      actIs(X[2], /^decide$/, [ORG, B], BY, wO, 'act 3 (Accept ot:Organization naming B\'s report)'), actIs(X[3], /^decide$/, [CC, B], BY, wCC, 'act 4 (Accept Cost Center naming B\'s report)'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ20 (b): the confirmation cleared: the later reply\'s block asks for it again; the save is refused E-ACC-UNCONFIRMED (CV-O2; SDD W-CS6-Δ106 (b))', async (s) => {
    const { A, B, opening } = await d20(s); if (opening !== true) return opening;
    const confA = s.page.locator(`[data-testid="reply"][data-report="${A}"] [data-testid="confirmation"]`);
    if (!(await confA.count())) return `after B: no confirmation in A's section to clear (A's section ${(await replySections(s)).some((x) => x.report === A) ? 'holds none' : 'is not shown'}; CV-O2 keeps it, with the confirmation and its Clear decision)`;
    await blockClick(s, confA, 'Clear decision');
    const secs = await replySections(s); const kB = await blockView(s, B, CCT); const caB = await ctlOf(s, 'Confirm assessed', blockIn(s, B, CCT).first());
    await s.accept(ORG); await s.accept(CC); const none = await s.saveNone(); const kB2 = await blockView(s, B, CCT);
    return allF(eq(secs.map((x) => x.report), [B], 'after Clear decision: A\'s section is gone'), eq(kB.iceNote, ICE_NOTE, 'B\'s known block: the information-content text'),
      eq(caB, 'enabled', 'Confirm assessed on B\'s known block (present and enabled)'), eq([kB.confElse, kB.goConf], [null, null], 'B\'s known block: no confirmed-elsewhere text, no link'),
      none === null ? true : 'a download though th:at:Organization/Cost Center is not confirmed',
      (kB2.rows || []).some((r) => r.startsWith(`E-ACC-UNCONFIRMED · ${CCT} · `)) ? true : `no E-ACC-UNCONFIRMED row for ${CCT} on B's known block: ${JSON.stringify(kB2.rows)}`, eq(s.requests, [], 'request log'));
  });
  const PA5 = ['at:Person/Active', 'at:Person/Email', 'at:Person/Employee Number', 'at:Person/Full Name', 'at:Person/Start Date'];
  const PK = repSha('full/check-report-person-known.jsonld'), PRA = repSha('full/check-report-person-a.jsonld');
  const d21 = async (s) => {
    await s.openPrevious(W('full/sdd.jsonld')); await s.openSchema(F('synthetic-it-assets.json'));
    await s.reconsider(PERSON.type); const recon = []; for (const k of PERSON_RECON) recon.push(await itemState(s, k));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('full/proposal-person-a.txt'))); const st = await s.status();
    return allF(...recon.map((x, i) => reconsidering(x, BY, PERSON_RECON[i])), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('full/prompt-person.txt')), 'clipboard vs full/prompt-person.txt'), eq(st, VALIDATED, 'status after A'));
  };
  const allDecs = async (s) => { const o = {}; for (const k of await s.itemKeys()) o[k] = await decOf(s, k); return o; };
  const changedKeys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).map((k) => `${k}: ${JSON.stringify(a[k])} → ${JSON.stringify(b[k])}`);
  const PERSON_ACTS = [...PA5.slice(0, 4).map((k) => ['reconsider', k]), ['clearDecision', PERSON.manager], ['reconsider', PA5[4]], ['decide', PERSON.type]];
  const personRejected = async (s, w, after, what) => {
    const person = await s.decision(PERSON.type); const attrs = []; for (const k of PA5) attrs.push(await itemState(s, k));
    const mgr = await decOf(s, PERSON.manager), dep = await decOf(s, PERSON.department), own = await decOf(s, PERSON.owner);
    const stale = (await s.page.locator('[data-testid="prompts-stale"]').allInnerTexts()).map(norm);
    const REFS = JSON.parse(rd(W('full/sdd.jsonld'))).mappings.filter((m) => m.kind === 'reference').map((m) => m.key);
    const refsRejected = []; for (const k of REFS) { const d = await decOf(s, k); if (d.startsWith('Rejected by')) refsRejected.push(k); }
    return allF(eq(person, `Rejected by ${BY}`, `${what}: ot:Person`), ...attrs.map((x, i) => reconsidering(x, BY, `${what}: ${PA5[i]}`)), eq(stale, [STALE], `${what}: the stale-prompts text`),
      eq(mgr, CARRIED(BY), `${what}: at:Person/Manager (its decision cleared, carried)`), eq([dep, own], [RECONSIDERING(BY), RECONSIDERING(BY)], `${what}: Department and Hardware/Owner still reconsidered`),
      eq(refsRejected, [], `${what}: references reading Rejected by …`),
      eq(after.map((a) => [a.act, a.key]), PERSON_ACTS, `${what}: the acts, in order (W-PRO8-Δ12's)`),
      after.every((a) => a.by === BY && inWin(a.at, w)) ? true : `${what}: an act not by ${BY} at the Reject thing click: ${JSON.stringify(after.map((a) => [a.act, a.by, a.at]))}`,
      eq(after.at(-1)?.decision, 'reject', `${what}: the last act rejects ot:Person`));
  };
  await scene('W-PRO8-Δ21 (a): Reject thing reaches a type only on its effective referent: on A\'s t1 nothing changes once K names the known thing; on K\'s known block the type is rejected (CV-O2; Q-M7-2 A; the CI\'s V-O session 100)', async (s) => {
    const opening = await d21(s); if (opening !== true) return opening;
    await s.name('Dana'); await s.accept(PERSON.manager);
    await s.paste(rd(W('full/proposal-person-known.txt'))); const stK = await s.status();
    const secs = await replySections(s); const sA = secOf(secs, PRA), sK = secOf(secs, PK); const kP = await blockView(s, PK, PERSON.type);
    const refsK = (await cardPage(s)).refs.filter((r) => r.sec === `reply:${PK.slice(0, 8)}` && (r.items.includes(PERSON.department) || r.items.includes(PERSON.owner)));
    const mgr0 = await s.decision(PERSON.manager); const pa0 = []; for (const k of PA5) pa0.push(await decOf(s, k));
    const x0 = await exportedActs(s); const n0 = x0.acts?.length ?? 0; const last0 = x0.acts?.at(-1);
    const shown = allF(eq(stK, VALIDATED, 'status after K'), eq(secs.map((x) => x.report), [PRA, PK], 'the sections are A\'s, then K\'s'),
      eq([kP.count, kP.known, kP.knownText, kP.items], [1, true, KNOWN_TEXT, [PERSON.type]], 'K\'s known block ot:Person'), eq(await decOf(s, PERSON.type), RECONSIDERING(BY), 'ot:Person undecided (reconsidered)'),
      [PERSON.department, PERSON.owner].every((k) => sK.refs.includes(k)) ? true : `Department and Hardware/Owner are not under K's References and containments: ${JSON.stringify(sK.refs)}`,
      // 2026-12-18, UAT-1 (W-PRO8-Δ21 (a) as restated; the §15 log names it W-PRO8-Δ22): the heading is `References`
      refsK.length && refsK.every((r) => r.heading === 'References') ? true : `the heading of K's references (data-testid="references") holding Department and Hardware/Owner is not "References": ${JSON.stringify(refsK.map((r) => r.heading))}`,
      sA.items.includes(PERSON.manager) ? true : `at:Person/Manager is not in A's section: ${JSON.stringify(sA.items)}`, eq(mgr0, 'Accepted by Dana', 'at:Person/Manager'),
      eq(pa0, PA5.map(() => `Accepted by ${BY}`), 'Person\'s five carried attributes'), x0.acts ? true : 'the export has no acts',
      eq([last0?.act, last0?.key, last0?.by], ['decide', PERSON.manager, 'Dana'], 'the last act before the Reject thing: Dana\'s Accept'));
    if (shown !== true) return shown;
    await s.name(BY); const d0 = await allDecs(s);
    await blockClick(s, blockIn(s, PRA, 't1'), 'Reject thing');
    const d1 = await allDecs(s); const stale1 = (await s.page.locator('[data-testid="prompts-stale"]').allInnerTexts()).map(norm); const x1 = await exportedActs(s);
    const nothing = allF(eq(changedKeys(d0, d1), [], 'Reject thing on A\'s t1: decisions changed (nothing changes)'), eq(d1[PERSON.type], RECONSIDERING(BY), 'ot:Person after Reject thing on A\'s t1'),
      eq(d1[PERSON.manager], 'Accepted by Dana', 'at:Person/Manager after Reject thing on A\'s t1'), eq([d1[PERSON.department], d1[PERSON.owner]], [RECONSIDERING(BY), RECONSIDERING(BY)], 'Department and Hardware/Owner after Reject thing on A\'s t1'),
      eq(PA5.map((k) => d1[k]), PA5.map(() => `Accepted by ${BY}`), 'the five attributes after Reject thing on A\'s t1'), eq(stale1, [], 'the stale-prompts text after Reject thing on A\'s t1'),
      eq((x1.acts || []).length, n0, `acts after Dana's Accept, after Reject thing on A's t1: ${JSON.stringify((x1.acts || []).slice(n0)).slice(0, 400)}`));
    const w = await timed(() => blockClick(s, blockIn(s, PK, PERSON.type), 'Reject thing'));
    const { acts } = await exportedActs(s);
    return allF(nothing, acts ? await personRejected(s, w, acts.slice((x1.acts || []).length), 'Reject thing on K\'s known block') : 'the export has no acts', eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ21 (b): the control: the type accepted on A; A still governs it after K, and Reject thing on A\'s t1 rejects it (CV-O2)', async (s) => {
    const opening = await d21(s); if (opening !== true) return opening;
    await s.name('Dana'); await s.accept(PERSON.manager); await s.name(BY); await s.accept(PERSON.type);
    const x0 = await exportedActs(s); const n0 = x0.acts?.length ?? 0;
    await s.paste(rd(W('full/proposal-person-known.txt'))); const stK = await s.status();
    const secs = await replySections(s); const sA = secOf(secs, PRA), sK = secOf(secs, PK); const p0 = await s.decision(PERSON.type);
    const w = await timed(() => blockClick(s, blockIn(s, PRA, 't1'), 'Reject thing'));
    const { acts } = await exportedActs(s);
    return allF(eq(stK, VALIDATED, 'status after K'), sA.items.includes(PERSON.type) ? true : `ot:Person is not in A's section: ${JSON.stringify(sA.items)}`, eq(p0, `Accepted by ${BY}`, 'ot:Person after K'),
      [PERSON.department, PERSON.owner].every((k) => sK.items.includes(k)) ? true : `Department and Hardware/Owner are not in K's section: ${JSON.stringify(sK.items)}`,
      eq([x0.acts?.at(-1)?.act, x0.acts?.at(-1)?.key], ['decide', PERSON.type], 'the last act before K: the Accept of ot:Person'),
      acts ? await personRejected(s, w, acts.slice(n0), 'Reject thing on A\'s t1') : 'the export has no acts', eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ21 (c): a carried type: Reject thing on A\'s t1 changes nothing (CV-O2)', async (s) => {
    const opening = await d21(s); if (opening !== true) return opening;
    await s.keep(PERSON.type); const p = await itemState(s, PERSON.type);
    const x0 = await exportedActs(s); const n0 = x0.acts?.length ?? 0; const last0 = x0.acts?.at(-1);
    await s.name(BY); const d0 = await allDecs(s);
    await blockClick(s, blockIn(s, PRA, 't1'), 'Reject thing'); const d1 = await allDecs(s); const x1 = await exportedActs(s);
    return allF(eq(p.dec, `Accepted by ${BY}`, 'ot:Person after Keep as carried'), ctlIs(p, 'Reconsider', 'enabled', 'ot:Person after Keep as carried'), ctlIs(p, 'Accept', 'absent', 'ot:Person after Keep as carried'), ctlIs(p, 'Reject', 'absent', 'ot:Person after Keep as carried'),
      /^keep/i.test(String(last0?.act)) && last0?.key === PERSON.type ? true : `the last act is not the Keep as carried of ot:Person: ${JSON.stringify(last0)}`,
      eq(changedKeys(d0, d1), [], 'Reject thing on A\'s t1: decisions changed (nothing changes)'), eq(d1[PERSON.type], `Accepted by ${BY}`, 'ot:Person after Reject thing'),
      eq([d1[PERSON.department], d1[PERSON.manager], d1[PERSON.owner]], [RECONSIDERING(BY), RECONSIDERING(BY), RECONSIDERING(BY)], 'the three references after Reject thing'),
      eq(PA5.map((k) => d1[k]), PA5.map(() => `Accepted by ${BY}`), 'the five attributes after Reject thing'),
      eq((x1.acts || []).length, n0, `acts after the Keep as carried: ${JSON.stringify((x1.acts || []).slice(n0)).slice(0, 400)}`), eq(s.requests, [], 'request log'));
  });
  for (const on of ['B', 'A']) {
    await scene(`W-PRO8-Δ22 (${on === 'B' ? 'a' : 'b'}): Reject thing on ${on}'s known block reaches the items about the known thing in every section (CV-O2, "Scope across sections"; J-M7-3${on === 'B' ? ', the registrar\'s reproduction' : ''})`, async (s) => {
      const A = repSha('minimal/check-report-org-name-cc-known-a.jsonld'), B = repSha('minimal/check-report-org-name-cc-known-b.jsonld');
      await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
      const changed = await s.shows('Changed (1)'); await s.name(BY); await s.reconsider(ORG); await s.reconsider(NAME);
      await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
      await s.paste(rd(W('minimal/proposal-org-name-cc-known-a.txt'))); const stA = await s.status();
      await s.accept(NAME); const nDec = await s.decision(NAME);
      await s.paste(rd(W('minimal/proposal-org-name-cc-known-b.txt'))); const stB = await s.status();
      const secs = await replySections(s); const kA = await blockView(s, A, CCT), kB = await blockView(s, B, CCT), oB = await blockView(s, B, ORG);
      const x0 = await exportedActs(s); const n0 = x0.acts?.length ?? 0;
      const opening = allF(eq(changed, true, 'the plan reads Changed (1)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-org-name-cc-known.txt')), 'clipboard vs minimal/prompt-org-name-cc-known.txt'),
        eq([stA, stB], [VALIDATED, VALIDATED], 'status after A and after B'), eq(nDec, `Accepted by ${BY}`, 'Name after Accept'), eq(secs.map((x) => x.report), [A, B], 'the sections are A\'s, then B\'s'),
        eq([kA.items, kB.items, oB.items], [[NAME], [CC], [ORG]], 'Name in A\'s known block, Cost Center in B\'s, ot:Organization in B\'s known block ot:Organization'),
        eq([x0.acts?.at(-1)?.act, x0.acts?.at(-1)?.key, x0.acts?.at(-1)?.decision], ['decide', NAME, 'accept'], 'the last act before Reject thing: the Accept of Name'));
      if (opening !== true) return opening;
      const w = await timed(() => blockClick(s, blockIn(s, on === 'B' ? B : A, CCT), 'Reject thing'));
      const decs = [await decOf(s, ORG), await decOf(s, NAME), await decOf(s, CC)]; const { acts } = await exportedActs(s); const X = (acts || []).slice(n0);
      return allF(eq(decs, [RECONSIDERING(BY), `Rejected by ${BY}`, `Rejected by ${BY}`], 'ot:Organization (no type\'s referent: still reconsidered), Name and Cost Center (rejected)'),
        acts ? true : 'the export has no acts', eq(X.map((a) => [a.act, a.key, a.decision]), [['decide', CC, 'reject'], ['decide', NAME, 'reject']], 'the acts after the Accept: exactly two, in key order'),
        X.every((a) => a.by === BY && inWin(a.at, w)) ? true : `an act not by ${BY} at the Reject thing click: ${JSON.stringify(X.map((a) => [a.by, a.at]))}`, eq(s.requests, [], 'request log'));
    });
  }
  await scene('W-PRO8-Δ22 (c): the control, reply-local ids: Reject thing on one reply\'s t1 or t2 never reaches the items about the other reply\'s (CV-O2; SDD W-CS4-Δ39)', async (s) => {
    const A = repSha('minimal/check-report-things.jsonld');
    await s.openSchema(F('minimal-organization.json')); await s.build(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-things.txt'))); const stA = await s.status();
    await s.name(BY); await s.accept(NAME);
    await s.paste(rd(W('minimal/proposal-things-mappings-first.txt'))); const stB = await s.status();
    const secs = await replySections(s); const B = secs.map((x) => x.report).find((r) => r && r !== A) || null; const sA = secOf(secs, A), sB = secOf(secs, B);
    const x0 = await exportedActs(s); const n0 = x0.acts?.length ?? 0;
    const opening = allF(bytesEq(clip, rdb(W('minimal/prompt.txt')), 'clipboard vs minimal/prompt.txt'), eq([stA, stB], [VALIDATED, VALIDATED], 'status after A and after B'),
      eq(secs.length, 2, 'two sections'), eq(sA.items, [NAME], 'Name stays in A\'s section'), [ORG, CC].every((k) => sB.items.includes(k)) ? true : `ot:Organization and Cost Center are not in B's section: ${JSON.stringify(sB.items)}`);
    if (opening !== true) return opening;
    const D = async () => [await decOf(s, ORG), await decOf(s, NAME), await decOf(s, CC)];
    const w1 = await timed(() => blockClick(s, blockIn(s, B, 't1'), 'Reject thing')); const d1 = await D();
    const c1 = await timed(() => s.clear(ORG));
    const w2 = await timed(() => blockClick(s, blockIn(s, B, 't2'), 'Reject thing')); const d2 = await D();
    const c2 = await timed(() => s.clear(CC));
    const w3 = await timed(() => blockClick(s, blockIn(s, A, 't1'), 'Reject thing')); const d3 = await D();
    // Task K: W-PRO8-Δ22 (c) as corrected 2026-12-14 (the judge's Task J question 4): the step on A's t2 is dropped; the
    // scene ends with the export, whose last act is the Reject of Name
    const { acts } = await exportedActs(s); const X = (acts || []).slice(n0);
    const R = `Rejected by ${BY}`, AC = `Accepted by ${BY}`;
    return allF(eq(d1, [R, AC, ''], 'Reject thing on B\'s t1: ot:Organization rejected, Name still accepted, Cost Center undecided'),
      eq(d2, ['', AC, R], 'Reject thing on B\'s t2: Cost Center rejected, no other item changes'),
      eq(d3, ['', R, ''], 'Reject thing on A\'s t1: Name rejected; ot:Organization and Cost Center undecided'),
      acts ? true : 'the export has no acts',
      eq(X.map((a) => (/^clear/i.test(a.act) ? ['clear', a.key] : [a.act, a.key, a.decision])), [['decide', ORG, 'reject'], ['clear', ORG], ['decide', CC, 'reject'], ['clear', CC], ['decide', NAME, 'reject']], 'the acts after the Accept of Name, in order, the last, the Reject of Name'),
      actIs(X[0], /^decide$/, [ORG, B], BY, w1, 'act 1'), actIs(X[1], /^clear/i, [ORG], BY, c1, 'act 2'), actIs(X[2], /^decide$/, [CC, B], BY, w2, 'act 3'), actIs(X[3], /^clear/i, [CC], BY, c2, 'act 4'), actIs(X[4], /^decide$/, [NAME, A], BY, w3, 'act 5'),
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ23: the merge note before and after its survivor is determined; the Relation chooser follows it, and a lost choice is cleared with no act (CV-O2, V-O1; Q-M7-3 B; the registrar\'s review §5)', async (s) => {
    await things8(s); const st = await s.status(); await s.name(BY);
    const wm = await timed(() => mergeT2(s, 'Merge'));
    const b1 = (await replySections(s))[0]?.blocks || []; const t1 = b1.find((b) => b.thing === 't1'); const c1 = [chooserIs(await chooser(s, NAME)), chooserIs(await chooser(s, CC))];
    const wN = await timedAccept(s, NAME); const n1 = await noteTexts(s);
    const wC = await timedAccept(s, CC); const n2 = await noteTexts(s); const c2 = [await chooser(s, NAME), await chooser(s, CC)];
    const g0 = (c2[1]?.groups || [])[0]?.options?.some((o) => o.value === 'bfo:BFO_0000178') ?? false;
    let wRel = null, c2b = null;
    if (c2[1]) { wRel = await timed(() => s.choose(CC, 'bfo:BFO_0000178')); c2b = await chooser(s, CC); }
    const wO = await timedAccept(s, ORG); const n3 = await noteTexts(s); const t1b = ((await replySections(s))[0]?.blocks || []).find((b) => b.thing === 't1');
    const c3 = [chooserIs(await chooser(s, NAME)), chooserIs(await chooser(s, CC))]; const rc3 = await relCleared(s, CC);
    const wcO = await timed(() => s.clear(ORG)); const n4 = await noteTexts(s); const c4 = [chooserIs(await chooser(s, NAME)), chooserIs(await chooser(s, CC))];
    const wcC = await timed(() => s.clear(CC)); const n5 = await noteTexts(s);
    const { acts } = await exportedActs(s); const X = acts || [];
    await s.accept(ORG); await s.accept(CC); const n6 = await noteTexts(s); const saved = await s.save();
    const ccM = (saved.json?.mappings || []).find((m) => m.key === CC);
    return allF(eq(st, VALIDATED, 'status'),
      eq(t1?.mergeNotes?.map((m) => [m.text, m.clear]), [[UNDET('t2', 't1'), true]], '(1) after the merge: t1\'s block holds the undetermined note with its Clear decision'),
      eq(b1.filter((b) => b.thing === 't2').length, 0, '(1) t2\'s block while the merge is held'), (t1?.items || []).includes(CC) ? true : `(1) Cost Center is not under t1's block: ${JSON.stringify(t1?.items)}`,
      eq(c1, ['absent', 'absent'], '(1) the Relation chooser on Name and Cost Center (t1, which shows the merge, is ot:Organization\'s effective referent)'),
      eq(n1, [UNDET('t2', 't1')], '(1) after Accept Name: the note unchanged'),
      eq(n2, [SAVED_AS('t2', 't1', CCT)], '(2) after Accept Cost Center: exactly one note, the survivor by rule (4)'),
      eq(c2.map(chooserIs), ['enabled: No relation', 'enabled: No relation'], '(2) the Relation chooser on Name and Cost Center (present and enabled, No relation)'),
      eq(g0, true, '(2) bfo:BFO_0000178 in the chooser\'s first group'), c2[1] ? eq(c2b?.value, 'bfo:BFO_0000178', '(2) Cost Center\'s chooser after the choice') : '(2) no chooser on Cost Center to choose in',
      eq(n3, [SAVED_AS('t2', 't1', ORG)], '(3) after Accept ot:Organization: the survivor by rule (1)'), eq(t1b?.mergeNotes?.map((m) => m.text), [SAVED_AS('t2', 't1', ORG)], '(3) the note on t1\'s block'),
      eq(c3, ['absent', 'absent'], '(3) the Relation chooser on Name and Cost Center'), eq(rc3, [REL_CLEARED(CC)], '(3) Cost Center\'s relation-cleared text'),
      eq(n4, [SAVED_AS('t2', 't1', CCT)], '(4) after Clear decision on ot:Organization: the note'), eq(c4, ['enabled: No relation', 'enabled: No relation'], '(4) the chooser again, the cleared choice not restored'),
      eq(n5, [UNDET('t2', 't1')], '(5) after Clear decision on Cost Center: the undetermined text again'),
      acts ? true : 'the export has no acts', eq(X.length, 7, `the acts: Merge, three Accepts, the Relation act, two Clear decisions, none for the clearing: ${JSON.stringify(acts).slice(0, 900)}`),
      actIs(X[0], /^merge$/i, ['t1', 't2'], BY, wm, 'act 1 (Merge)'), actIs(X[1], /^decide$/, [NAME], BY, wN, 'act 2 (Accept Name)'), actIs(X[2], /^decide$/, [CC], BY, wC, 'act 3 (Accept Cost Center)'),
      actIs(X[3], /^relation$/i, [CC, 'bfo:BFO_0000178'], BY, wRel, 'act 4 (the Relation act)'), actIs(X[4], /^decide$/, [ORG], BY, wO, 'act 5 (Accept ot:Organization)'),
      actIs(X[5], /^clear/i, [ORG], BY, wcO, 'act 6 (its Clear decision)'), actIs(X[6], /^clear/i, [CC], BY, wcC, 'act 7 (Cost Center\'s Clear decision)'),
      eq(n6, [SAVED_AS('t2', 't1', ORG)], '(6) after Accept ot:Organization and Cost Center: the note'),
      sddEquals(saved, W('minimal/sdd-merged-new.jsonld'), s), eq(ccM && 'relation' in ccM ? ccM.relation : 'absent', null, 'the saved Cost Center relation'), eq(s.requests, [], 'request log'));
  });
  // ----- SDD-operator v0.9 (prop-007 N-4): a Normalized Source Contract (PR-O7, RV-O1, RV-O4) -----
  // The Jira reference for "every control ... enabled as for a Jira schema": W-JO1 steps 1–6 on the minimal schema.
  const jiraRelay = async () => { const j = await session(); try { return await relaySteps(j, F('minimal-organization.json'), () => pasted); } finally { await j.close(); } };
  await scene('W-PRO7-N: a contract opens; summary, readiness and every finding shown; no finding or readiness disables a control (PR-O7(b), (c))', async (s) => {
    const inv = JSON.parse(rd(W('nsc/inventory.jsonld')));
    const ref = await jiraRelay();
    const got = await relaySteps(s, NSC('teams.contract.json'), () => rd(W('nsc/proposal-pasted.txt')), () => s.contractView(`Contract findings (${findings(inv).length})`));
    const promptSha8 = sha(rdb(W('nsc/prompt.txt'))).slice(0, 8);
    return all(eq(contractSummary(inv), '1 entity · 4 attributes · 0 references · 3 flags', 'harness: the summary computed from nsc/inventory.jsonld'),
      eq(findings(inv).map(findingRow), ['FL-NSC-FINDING · ent:# · NSC-A05 · /entities/0/identity · R-S30 — advisory: Entity has provisional identity.'], 'harness: the expected row'),
      contractShown(got.opened, inv, 'teams.contract.json'),
      eq(got.labels.length, 1, 'batch controls'), got.labels[0]?.includes('Batch 1 of 1') && got.labels[0]?.includes(promptSha8) ? true : `batch label ${JSON.stringify(got.labels[0])} lacks "Batch 1 of 1" or ${promptSha8}`,
      bytesEq(got.clip, rdb(W('nsc/prompt.txt')), 'clipboard vs nsc/prompt.txt'), eq(got.status, VALIDATED, 'status after nsc/proposal-pasted.txt'),
      eq(got.before, got.keys.map(() => ''), 'undecided before acts'), eq(got.decisions, got.keys.map(() => `Accepted by ${BY}`), 'decision texts after Accept ×5'),
      sameControls(ref, got, 'teams.contract.json'), sddEquals(got.saved, W('nsc/sdd.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO7-N (not ready): a contract not ready for execution is reviewed like any other (PR-O7(b), (c); SDD W-CS1-Δ18)', async (s) => {
    const inv = JSON.parse(rd(W('nsc/inventory-no-artifacts.jsonld')));
    const ref = await jiraRelay();
    const got = await relaySteps(s, NSC('no-artifacts.contract.json'), (prompt) => toPaste(correctProposal(prompt, new Assignment('W-PRO7-N not ready'))), async () => ({ ...(await s.contractView(`Contract findings (${findings(inv).length})`)), build: await s.page.getByRole('button', { name: 'Build prompt', exact: true }).isEnabled() }));
    return all(eq(inv.source.readiness, 'blocked', 'harness: the witness is not ready'),
      contractShown(got.opened, inv, 'no-artifacts.contract.json'), eq(got.opened.build, true, 'Build prompt enabled'),
      eq(got.status, VALIDATED, 'status after a correct reply'), eq(got.decisions, got.keys.map(() => `Accepted by ${BY}`), 'decisions after Accept on every item'),
      eq([got.saved.json.source?.readiness, got.saved.json.mappings?.length, got.saved.json.open], ['blocked', got.keys.length, []], 'the saved SDD: readiness, mappings, open'),
      sameControls(ref, got, 'no-artifacts.contract.json'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO7-Δ1: a contract SDD does not admit opens nothing; one row per reason (PR-O7(a); SDD W-CS1-Δ15)', async (s) => {
    const inv = JSON.parse(rd(W('nsc/inventory-repeated-id.jsonld')));
    await s.openSchema(NSC('invalid/repeated-id.contract.json'));
    await s.page.locator('[data-testid="problem-row"]').first().waitFor();
    const rows = await s.rows();
    const quoted = await s.page.locator('[data-testid="problem-row"]').evaluateAll((els) => els.map((e) => [...e.querySelectorAll('[data-quoted]')].map((q) => q.textContent.replace(/\s+/g, ' ').trim())));
    const summary = await s.page.locator('[data-testid="summary"]').evaluateAll((els) => els.filter((e) => e.getClientRects().length && e.innerText.trim()).length);
    const items = await s.page.locator('[data-testid="item"]').count();
    const build = await s.page.getByRole('button', { name: 'Build prompt', exact: true }).evaluateAll((els) => els.filter((e) => e.getClientRects().length).length);
    const v = await s.contractView(null);
    return all(eq(inv.errors.map(refusalRow), ["E-SRC-NSC-INVALID · — · NSC-R01 · /entities/0/attributes/3/id · R-S25 — validity: Duplicate id 'att:#/App%20Codes'."], 'harness: the expected row'),
      eq(rows, inv.errors.map(refusalRow), 'rows (RV-O4, every part from the inventory)'),
      quotedParts(inv.errors[0]).every((p) => quoted[0]?.includes(p)) ? true : `the row's nscCode, path, class and message are not each a quoted element: ${JSON.stringify(quoted[0])}`,
      eq(summary, 0, 'no summary'), eq(items, 0, 'no items'), eq(build, 0, 'no Build prompt (reading: not shown)'),
      eq([v.bodyReady, v.bodyNotReady, v.anyFindingsHeading], [false, false, false], 'no readiness text and no Contract findings heading for a refused contract'),
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO7-Δ2: a previous SDD from another source: named by contractId, nothing carried (PR-O7(d); SDD W-CS7-Δ8, R-S32)', async (s) => {
    const prev = JSON.parse(rd(W('nsc/sdd.jsonld'))); const plan = JSON.parse(rd(W('nsc/rerun-plan-source.jsonld')));
    await s.openPrevious(W('nsc/sdd.jsonld'));
    await s.openSchema(NSC('teams-v2-other-source.contract.json'));
    const planEl = s.page.locator('[data-testid="plan"]'); await planEl.waitFor();
    const want = `Previous SDD open: ${prev.source.contractId}, ${prev.mappings.length} mapping(s), ${prev.open.length} open, ${prev.retired.length} retired.`;
    const lines = await s.line('Previous SDD open:');
    const list = async (id) => (await planEl.locator(`[data-testid="${id}"] [data-quoted]`).allInnerTexts()).map((t) => t.trim()).sort();
    const lists = { unchanged: await list('plan-unchanged'), changed: await list('plan-changed'), added: await list('plan-added'), removed: await list('plan-removed') };
    const heads = {}; for (const [k, h] of [['unchanged', 'Unchanged'], ['changed', 'Changed'], ['added', 'Added'], ['removed', 'Removed']]) heads[k] = await s.shows(`${h} (${plan[k].length})`);
    const flags = (await planEl.locator('[data-testid="flag"]').evaluateAll((els) => els.map((e) => ({ text: e.innerText.replace(/\s+/g, ' ').trim(), quoted: [...e.querySelectorAll('[data-quoted]')].map((q) => q.textContent.trim()) })))).filter((f) => f.text.includes('FL-SOURCE-CHANGED'));
    const [fl] = plan.flags;
    const accepted = (await s.page.locator('[data-testid="item"] [data-testid="decision"]').allInnerTexts()).filter((t) => t.trim().startsWith('Accepted by'));
    // v1.0 (2026-12-12): Build prompt → one E-USAGE row and no batch (the previous SDD from another contract is refused
    // for the prompt, CV-O3); what follows it is open (OO-8) and not tested.
    const rowsBefore = (await s.rows()).filter((r) => r.startsWith('E-USAGE'));
    await s.page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await s.settle();
    const usage = (await s.rows()).filter((r) => r.startsWith('E-USAGE · ')); const nb = await s.batches().count();
    // restated 2026-12-13 (point 6, OO-8): the row's message is SDD R-S41's contract detail; under it the note and the
    // button Start without previous SDD; (a) pressing it with nothing held starts fresh, with no dialog
    const detail = `the previous SDD was made from another contract (${prev.source.contractId}); this input is ${plan.flags[0].current}`;
    const note = await s.page.evaluate(() => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const n0 = document.querySelector('[data-testid="start-without-previous-note"]'); const n = n0 && n0.cloneNode(true); if (n) n.querySelectorAll('button').forEach((b) => b.remove()); /* reading (as for merge-note, whose Clear decision sits inside it): the note's text is its own, not that of a button inside it */ const rows = [...document.querySelectorAll('[data-testid="problem-row"]')].filter((r) => r.textContent.includes('E-USAGE'));
      return n ? { text: norm(n.textContent), under: rows.length > 0 && !!(rows[0].compareDocumentPosition(n0) & Node.DOCUMENT_POSITION_FOLLOWING) } : null; });
    const startBtn = s.page.getByRole('button', { name: 'Start without previous SDD', exact: true }); const nStart = await startBtn.count(); const stStart = await ctlOf(s, 'Start without previous SDD');
    if (nStart) { await startBtn.first().click(); await s.settle(); }
    const dlgA = await s.page.getByRole('dialog').count();
    const gone = { previous: await s.page.locator('[data-testid="previous"]').count(), plan: await s.page.locator('[data-testid="plan"]').count() };
    const decA = (await s.page.locator('[data-testid="item"] [data-testid="decision"]').allInnerTexts()).map(norm).filter(Boolean);
    await s.build(); const nbA = await s.batches().count(); const clipA = nbA ? (await s.copy(0)).toString('utf8') : '';
    const rowsA = await s.rows();
    const restated = all(usage[0]?.endsWith(detail) ? true : `the E-USAGE row's message is not R-S41's contract detail ${JSON.stringify(detail)}: ${JSON.stringify(usage[0])}`,
      eq(note, { text: 'This previous SDD was made from another source, so no prompt can name it. Start without previous SDD starts a fresh review of this source: nothing is carried from it, and every item is open.', under: true }, 'the note under the row'),
      eq(nStart, 1, 'the button Start without previous SDD'), eq(stStart, 'enabled', 'the button Start without previous SDD (restated 2026-12-14, §5: present and enabled; it needs no name)'), eq(dlgA, 0, '(a) a dialog, though the session holds nothing'), eq(gone, { previous: 0, plan: 0 }, '(a) the previous-SDD line and the plan after Start without previous SDD'),
      eq(decA, [], '(a) items with a decision'), eq(nbA, 1, '(a) one batch'), clipA.split('\n').includes('previous: none') ? true : `(a) the batch's previous: line is not "previous: none": ${JSON.stringify(clipA.split('\n').find((l) => l.startsWith('previous:')))}`,
      // reading: "no row" is no row from Build prompt; the contract's own findings stay shown (PR-O7(b))
      eq(rowsA.filter((r) => !r.startsWith('FL-NSC-FINDING · ')), [], '(a) rows after Build prompt, the findings of the contract aside'));
    return all(restated, eq(rowsBefore, [], 'E-USAGE rows before Build prompt'), eq(usage.length, 1, `E-USAGE rows after Build prompt: ${JSON.stringify(usage)}`), eq(nb, 0, 'batches after Build prompt'),
      eq(want, 'Previous SDD open: nsc:gen:4a022d9dbb2b84f1, 5 mapping(s), 0 open, 0 retired.', 'harness: the expected line'),
      eq(lines.map((l) => l.text), [want], 'the previous-SDD line (RV-O1: its source.contractId)'),
      lines[0]?.quoted.includes(prev.source.contractId) ? true : `the contractId is not a quoted element of the previous-SDD line: ${JSON.stringify(lines[0]?.quoted)}`,
      eq(heads, { unchanged: true, changed: true, added: true, removed: true }, `the plan headings Unchanged (0), Changed (${plan.changed.length}), Added (0), Removed (0) (RV-O1)`),
      eq(lists, { unchanged: plan.unchanged, changed: plan.changed, added: plan.added, removed: plan.removed }, 'the plan lists vs nsc/rerun-plan-source.jsonld'),
      eq(flags.length, 1, 'one FL-SOURCE-CHANGED flag row in the plan'),
      flags[0] && flags[0].text.includes(fl.previous) && flags[0].text.includes(fl.current) ? true : `the FL-SOURCE-CHANGED row does not name both contractIds ${fl.previous} and ${fl.current}: ${JSON.stringify(flags[0]?.text)}`,
      flags[0] && flags[0].quoted.includes(fl.previous) && flags[0].quoted.includes(fl.current) ? true : `the contractIds are not quoted elements of the FL-SOURCE-CHANGED row (RV-O3): ${JSON.stringify(flags[0]?.quoted)}`,
      eq(accepted, [], 'items reading Accepted by …'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO7-Δ2 (b): Start without previous SDD after acts: the confirmation dialog, Cancel, Escape, Export review details, then a fresh start (CV-O3; restated 2026-12-13, OO-8)', async (s) => {
    const MT = 'att:#/Maintainer'; const t0 = Date.now();
    await s.openPrevious(W('nsc/sdd-things.jsonld')); await s.openSchema(NSC('teams-maintainer.contract.json'));
    await s.build(); await s.copy(0); await s.paste(rd(W('nsc/proposal-maintainer.txt'))); await s.name(BY); await s.accept(MT);
    const cur = JSON.parse(rd(W('nsc/sdd-things-v2.jsonld'))).source.contractId, other = JSON.parse(rd(W('nsc/sdd-jira-users.jsonld'))).source.contractId;
    await s.openPrevious(W('nsc/sdd-jira-users.jsonld')); const kept = await s.decision(MT);
    const prevLine = (await s.line('Previous SDD open:')).map((l) => l.text);
    await s.page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await s.settle();
    const usage = (await s.rows()).filter((r) => r.startsWith('E-USAGE · ')); const nb = await s.batches().count();
    const btn = s.page.getByRole('button', { name: 'Start without previous SDD', exact: true }); const nBtn = await btn.count(); const stBtn = await ctlOf(s, 'Start without previous SDD');
    const dlgText = () => s.page.evaluate(() => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const d = [...document.querySelectorAll('[role="dialog"]')].find((x) => x.getClientRects().length); if (!d) return null; const c = d.cloneNode(true); c.querySelectorAll('button').forEach((b) => b.remove()); return { testid: d.dataset.testid ?? null, text: norm(c.textContent), buttons: [...d.querySelectorAll('button')].map((b) => norm(b.textContent)) }; });
    const state = async () => ({ dec: await s.decision(MT), previous: await s.page.locator('[data-testid="previous"]').count(), replies: await s.page.locator('[data-testid="reply"]').count() });
    const st0 = await state();
    await btn.first().click(); await s.settle(); const d1 = await dlgText();
    await s.page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click(); await s.settle(); const afterCancel = [await dlgText(), await state()];
    await btn.first().click(); await s.settle(); await s.page.keyboard.press('Escape'); await s.settle(); const afterEsc = [await dlgText(), await state()];
    await btn.first().click(); await s.settle();
    const [dl] = await Promise.all([s.page.waitForEvent('download'), s.page.getByRole('dialog').getByRole('button', { name: 'Export review details', exact: true }).click()]);
    const ex = { name: dl.suggestedFilename(), bytes: readFileSync(await dl.path()) }; const stillOpen = await dlgText();
    let acts = null; try { acts = JSON.parse(ex.bytes.toString('utf8')).acts; } catch { /* judged below */ }
    await s.page.getByRole('dialog').getByRole('button', { name: 'Start without previous SDD', exact: true }).click(); await s.settle();
    const end = { dialog: await dlgText(), previous: await s.page.locator('[data-testid="previous"]').count(), dec: await decOf(s, MT), replies: await s.page.locator('[data-testid="reply"]').count() };
    await s.build(); const nb2 = await s.batches().count(); const clip = nb2 ? (await s.copy(nb2 - 1)).toString('utf8') : '';
    return all(eq(kept, `Accepted by ${BY}`, 'Maintainer after opening the other previous SDD'), prevLine.some((l) => l.includes(other)) ? true : `the previous-SDD line does not name ${other}: ${JSON.stringify(prevLine)}`,
      eq(usage.length, 1, `one E-USAGE row: ${JSON.stringify(usage)}`), usage[0]?.endsWith(`the previous SDD was made from another contract (${other}); this input is ${cur}`) ? true : `the row's detail: ${JSON.stringify(usage[0])}`,
      eq(nb, 0, 'batches after the refused Build prompt'), eq(nBtn, 1, 'the button Start without previous SDD'), eq(stBtn, 'enabled', '(b) the button Start without previous SDD (restated 2026-12-14, §5: present and enabled)'),
      eq(d1 && [d1.testid, d1.text], ['dialog-start-without', "Starting without the previous SDD clears this session's replies, decisions and acts. Nothing from them has been saved. Export review details first to keep them."], 'the confirmation dialog and its text'),
      d1 && ['Export review details', 'Start without previous SDD', 'Cancel'].every((b) => d1.buttons.includes(b)) ? true : `the dialog's buttons: ${JSON.stringify(d1?.buttons)}`,
      eq(afterCancel, [null, st0], 'after Cancel: no dialog, nothing changed'), eq(afterEsc, [null, st0], 'after Escape: no dialog, nothing changed'),
      /^sdd-review-.+\.json$/.test(ex.name) ? true : `the export's name ${ex.name}`, acts ? true : 'the export has no acts',
      (acts || []).some((a) => a.act === 'decide' && a.key === MT && a.by === BY && inWin(a.at, { t0, t1: Date.now() })) ? true : `the export's acts do not hold the Accept of ${MT}: ${JSON.stringify(acts).slice(0, 300)}`,
      eq(stillOpen?.testid, 'dialog-start-without', 'the dialog is still open after Export review details'),
      eq(end, { dialog: null, previous: 0, dec: '', replies: 0 }, 'after Start without previous SDD: no dialog, no previous-SDD line, Maintainer undecided, no reply section'),
      eq(nb2 >= 1, true, 'a batch after Build prompt'), clip.split('\n').includes('previous: none') ? true : `the batch's previous: line: ${JSON.stringify(clip.split('\n').find((l) => l.startsWith('previous:')))}`,
      eq(s.requests, [], 'request log'));
  });
  // ----- Task R: UAT-1, the mapping card. W-PRO1-Δ32 to Δ37 (SDD-operator §13 as revised 2026-12-18), texts exact from
  // the scenes, CV-O2 and CV-O3; locators from UI-CONTRACT "UAT-1, the mapping card". Written by the judge (Claude, an
  // agent) at the direction of Aaron Damiano, registrar, relayed by the orchestrator. -----
  const FX33 = ['full/prompt-server-ct.txt', 'full/proposal-server-ct.txt', 'full/check-report-server-ct.jsonld', 'full/sdd-server-reconsidered.jsonld'];
  const SEC6 = `reply:${H6}`, SEC8 = `reply:${H8}`;
  const NOTE = PREVIEW_NOTE();
  // Δ37 (a), clarified 2026-12-18 on the judge's R-Q2: "no text that presents a recovery option says that it passes the
  // check or lets the save through: the scope is the item outcomes (`item-outcome`), the cards' `Save outcome` answers
  // and the effect lines (`effect`); texts elsewhere on the page, such as a check's status, are outside it".
  const PASSES = /\b(passes|will pass|would pass|lets? the save through|unblocks? the save|gets? the save through)\b/i;
  const optionTexts = async (s, P) => [...P.cards.map((c) => ansOf(c, 'outcome')?.body), ...P.items.flatMap((i) => [i.outcome?.text, ...(i.controls?.effects || []).map((e) => e.text)])].filter(Boolean).join(' ¶ ');
  /** Δ34 (a), clarified 2026-12-18 on the judge's R-Q4: "the text of every `reply` and `carried` section (with its cards,
   *  items, views, outcomes, save-check rows and preview notes) and of `save-refusal`, and which buttons are present and
   *  which `disabled`"; "the Your name field's own value and anything else on the page are not compared". */
  const shownNow = (s) => s.page.evaluate(() => { const n = (t) => (t || '').replace(/\s+/g, ' ').trim();
    return { sections: [...document.querySelectorAll('[data-testid="reply"], [data-testid="carried"]')].map((e) => [e.dataset.testid, e.dataset.report ?? null, n(e.textContent)]),
      refusal: [...document.querySelectorAll('[data-testid="save-refusal"]')].map((e) => n(e.textContent)),
      buttons: [...document.querySelectorAll('button')].map((b) => [n(b.textContent) || b.getAttribute('aria-label'), b.disabled]) }; });
  const sorted = (xs) => [...xs].map((x) => JSON.stringify(x)).sort();
  await v010('W-PRO1-Δ32: the mapping card, state 1: a fresh proposal; placement, the five answers, the items, Accept, and nothing written until the save (CV-O2, CV-O3; UAT-1)', ['full/prompt.txt', 'full/proposal-valid.txt', 'full/check-report-valid.jsonld'], async (s) => {
    const dl = downloadLog(s);
    await s.openSchema(F('synthetic-it-assets.json'));
    await s.build(); const n = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('full/proposal-valid.txt'))); const st = await s.status(); const heading = (await replySections(s)).map((x) => x.heading);
    const name0 = await s.nameValue();
    const P = await cardPage(s);
    const c = cardsOf(P, 'ot:Blade Server')[0]; const ti = itemsOf(P, 'ot:Blade Server')[0]; const ci = itemsOf(P, 'ct:ot:Blade Server')[0];
    const t7 = s.thing('t7').first(); const t7n = await s.thing('t7').count();
    const t7text = t7n ? norm(await t7.evaluate((b) => b.textContent)) : '';
    const rt = t7n ? t7.getByRole('button', { name: 'Reject thing', exact: true }) : null;
    const rtState = rt && (await rt.count()) ? ((await rt.first().isDisabled()) ? 'disabled' : 'enabled') : 'absent';
    const opening = allF(eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('full/prompt.txt')), 'clipboard vs full/prompt.txt'), eq(st, VALIDATED, 'status'),
      eq(heading, [`Reply ${H6} · batch 1/1 · round 1`], 'the reply section\'s heading'), eq(name0, '', 'Your name'));
    const place = allF(eq(cardsOf(P, 'ot:Blade Server').length, 1, '(1) cards of ot:Blade Server'),
      eq([c?.sec, c?.thing], [SEC6, 't7'], '(1) the card of ot:Blade Server: its section and thing block'),
      t7n && t7text.includes('t7') && t7text.includes('cco:ont00000420 (Computer)') ? true : `(1) t7's block does not show t7 and cco:ont00000420 (Computer): ${t7text.slice(0, 200)}`,
      eq(c?.title, 'Blade Server', '(1) card-title'), eq(c?.contained, 'Its records are listed inside Server records.', '(1) card-contained'),
      eq(c?.thingActs, Z_THING_ACTS, '(1) thing-acts-note (Task Z: §13 reading (5), UAT3-Q3 B)'),
      eq(c?.kids, [['item', 'ot:Blade Server'], ['item', 'ct:ot:Blade Server']], '(1) the card\'s items and views, in order'),
      eq(itemsOf(P, 'ct:ot:Blade Server').filter((i) => i.inRefs || i.inContained).length, 0, '(1) items ct:ot:Blade Server under References or Contained types'),
      eq((c?.buttons || []).filter((b) => ['Merge with…', 'Split…', 'Reject thing', 'Confirm assessed'].includes(b)), [], '(1) acts on things in the card'),
      eq(rtState, 'disabled', '(1) t7\'s Reject thing'));
    const answers = allF(eq(c?.answers.map((a) => a.answer), ANSWERS(true), '(2) the answers, in order'),
      ansIs(c, 'classification', { label: 'Information classification', recommended: `Recommended in Reply ${H6}: Descriptive Information Content Entity`, selected: null, nothing: NOTHING }, '(2)'),
      ansIs(c, 'describes', { label: 'Describes', recommended: `Recommended in Reply ${H6}: Blade Server (Computer)`, selected: null, nothing: NOTHING }, '(2)'),
      ansIs(c, 'relationship', { label: 'Relationship to Server', recommended: `Recommended in Reply ${H6}: Blade Server — continuant part of → Server`, selected: null, nothing: NOTHING }, '(2)'),
      ansIs(c, 'decision', { label: 'Current decision', body: 'Type mapping: undecided. Containment: undecided.' }, '(2)'),
      ansIs(c, 'outcome', { label: 'Save outcome', outcome: 'If saved now, the type mapping is listed as open. If saved now, the containment is listed as open.', note: NOTE }, '(2)'));
    const typeItem = allF(eq(ti?.title, 'What a Blade Server record is', '(3) the type item\'s title'), headIs(ti, '(3)'),
      eq((ti?.values?.rows || []).map((r) => r.row), ['recordClass', 'referent'], '(3) its rows'),
      rowIs(ti, 'recordClass', 'Information classification', ['Descriptive Information Content Entity', `Reply ${H6}`], [NO_PREV, null], [NOTHING, OPEN_SRC()], '(3)'),
      rowIs(ti, 'referent', 'Describes', ['Blade Server (Computer)', `Reply ${H6}`], [NO_PREV, null], [NOTHING, OPEN_SRC()], '(3)'),
      eq(ti?.controls?.heading, 'Decide this type mapping only', '(3) controls-heading'),
      eq(['Accept', 'Reject', 'Clear decision', 'Keep as carried', 'Reconsider'].map((b) => ctlIn(ti, b)), ['disabled', 'disabled', 'absent', 'absent', 'absent'], '(3) Accept, Reject, Clear decision, Keep as carried, Reconsider'),
      eq(effectOf(ti, 'accept'), [`Selects for saving the classification and referent recommended in Reply ${H6}, as your acceptance. Nothing is written until Save SDD, which then also records the thing it describes.`], '(3) Accept\'s effect'),
      eq(effectOf(ti, 'reject'), ['Selects nothing for this type mapping: Save SDD lists it as open. Attributes about the thing it describes must then be decided as well.'], '(3) Reject\'s effect'),
      eq([ti?.details?.tag, ti?.details?.open, ti?.details?.summary], ['details', false, DETAILS_SUMMARY], '(3) its details: element, open, summary'),
      ['ot:Blade Server', 'cco:ont00000853 (Descriptive Information Content Entity)', 'cco:ont00000420 (Computer)'].every((x) => (ti?.details?.text || '').includes(x)) ? true : `(3) its details do not hold the key and the two CURIEs: ${(ti?.details?.text || '').slice(0, 300)}`,
      (ti?.details?.llm || '').includes('Witness mapping.') ? true : `(3) its details hold no region "From the LLM's reply" with the rationale: ${JSON.stringify(ti?.details?.llm)}`);
    const ctItem = allF(eq(ci?.title, 'Relationship to Server', '(4) the containment item\'s title'), headIs(ci, '(4)'),
      eq(ci?.rel?.text, 'Blade Server (Computer, recommended) — continuant part of (recommended, not selected) → Server (Computer, recommended)', '(4) the relation line'),
      eq(ci?.rel?.ends, [{ key: 'ot:Server', text: `Server's class: Computer, recommended in Reply ${H6}, not selected.`, link: 'Go to ot:Server' }], '(4) the end type under it'),
      rowIs(ci, 'relation', 'Relation', ['continuant part of', `Reply ${H6}`], [NO_PREV, null], [NOTHING, OPEN_SRC()], '(4)'),
      eq(ci?.controls?.heading, 'Decide this containment only', '(4) controls-heading'),
      eq(['Accept', 'Reject'].map((b) => ctlIn(ci, b)), ['disabled', 'disabled'], '(4) Accept, Reject'),
      eq(effectOf(ci, 'accept'), [`Selects for saving the relation recommended in Reply ${H6}, continuant part of, as your acceptance. Nothing is written until Save SDD.`], '(4) Accept\'s effect'),
      eq(effectOf(ci, 'reject'), ['Selects nothing for this containment: Save SDD lists it as open.'], '(4) Reject\'s effect'),
      ['ct:ot:Blade Server', 'bfo:BFO_0000176 (continuant part of)', 'ot:Blade Server', 'ot:Server', 'servers.blades'].every((x) => (ci?.details?.text || '').includes(x)) ? true : `(4) its details do not hold the keys, CURIE and selector: ${(ci?.details?.text || '').slice(0, 300)}`,
      eq(P.saveRows, [], '(4) rows of the save check on the page'));
    // (5) Accept both
    await s.name(BY);
    const wT = await timed(() => s.accept('ot:Blade Server')); const wC = await timed(() => s.accept('ct:ot:Blade Server'));
    const Q = await cardPage(s); const c5 = cardsOf(Q, 'ot:Blade Server')[0]; const t5 = itemsOf(Q, 'ot:Blade Server')[0]; const k5 = itemsOf(Q, 'ct:ot:Blade Server')[0];
    const SEL = SEL_SRC(H6, BY);
    const accepted = allF(eq([t5?.decision, k5?.decision], [`Accepted by ${BY}`, `Accepted by ${BY}`], '(5) decisions'),
      ansIs(c5, 'classification', { recommended: null, selected: 'Selected: Descriptive Information Content Entity', source: SEL }, '(5)'),
      ansIs(c5, 'relationship', { recommended: null, selected: 'Selected: Blade Server — continuant part of → Server', source: SEL }, '(5)'),
      ansIs(c5, 'decision', { body: `Type mapping: selected in this session from Reply ${H6} by ${BY}. Containment: selected in this session from Reply ${H6} by ${BY}.` }, '(5)'),
      ansIs(c5, 'outcome', { outcome: 'If saved now, the type mapping is recorded as you selected it. If saved now, the containment is recorded as you selected it.', note: NOTE }, '(5)'),
      eq(k5?.rel?.text, 'Blade Server (Computer) — continuant part of → Server (Computer, recommended)', '(5) the relation line'),
      eq(rowOf(t5, 'recordClass')?.cells.selected, ['Descriptive Information Content Entity', SEL], '(5) the type item\'s Selected for saving, Information classification'),
      eq(rowOf(t5, 'referent')?.cells.selected, ['Blade Server (Computer)', SEL], '(5) the type item\'s Selected for saving, Describes'),
      eq(rowOf(k5, 'relation')?.cells.selected, ['continuant part of', SEL], '(5) the containment\'s Selected for saving'),
      eq([ctlIn(t5, 'Clear decision'), ctlIn(k5, 'Clear decision')], ['enabled', 'enabled'], '(5) Clear decision'),
      eq(effectOf(t5, 'clear'), ['Undoes your decision in this session: the type mapping is undecided again.'], '(5) the type item\'s Clear decision effect'),
      eq(effectOf(k5, 'clear'), ['Undoes your decision in this session: the containment is undecided again.'], '(5) the containment\'s Clear decision effect'),
      eq(dl.length, 0, '(5) downloads until here'));
    const saved = await s.save().catch((e) => ({ error: String(e.message || e).slice(0, 160) }));
    const prev = JSON.parse(rd(W('full/sdd.jsonld'))); const prov = provOf('full/check-report-valid.jsonld');
    let sv = true;
    if (saved.error) sv = `(5) Save SDD: no download (${saved.error})`;
    else {
      const ms = saved.json.mappings || []; const m = (k) => ms.find((x) => x.key === k) || null;
      const keys = await s.itemKeys();
      sv = allF(savedName(saved), eq(ms.map((x) => x.key).sort(), ['ct:ot:Blade Server', 'ot:Blade Server'], '(5) the saved mappings'),
        eq([m('ot:Blade Server')?.recordClass, m('ot:Blade Server')?.referentClass, m('ct:ot:Blade Server')?.relation], ['cco:ont00000853', 'cco:ont00000420', 'bfo:BFO_0000176'], '(5) the reply\'s classes and relation'),
        eq([m('ot:Blade Server')?.provenance, m('ct:ot:Blade Server')?.provenance], [prov, prov], '(5) the provenance of Reply e723099b\'s report'),
        eq([m('ot:Blade Server')?.acceptance?.by, m('ct:ot:Blade Server')?.acceptance?.by], [BY, BY], '(5) acceptance.by'),
        inWin(m('ot:Blade Server')?.acceptance?.at, wT) ? true : `(5) ot:Blade Server's acceptance.at ${m('ot:Blade Server')?.acceptance?.at} not within its click`,
        inWin(m('ct:ot:Blade Server')?.acceptance?.at, wC) ? true : `(5) ct:ot:Blade Server's acceptance.at ${m('ct:ot:Blade Server')?.acceptance?.at} not within its click`,
        eq([...(saved.json.open || [])].sort(), keys.filter((k) => !['ot:Blade Server', 'ct:ot:Blade Server'].includes(k)).sort(), '(5) open: every other key'),
        eq(prev.mappings.length, keys.length, 'harness: the schema\'s items'));
    }
    return allF(opening, place, answers, typeItem, ctItem, accepted, sv, eq(dl.length, 1, 'downloads in all (the save\'s)'), eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ33: the mapping card, state 2: a carried acceptance reconsidered and the save blocked; placement (D1), the answers, the containment item, the view and the other cards (CV-O2, CV-O3; UAT-1)', FX33, async (s) => {
    const r = await state2(s); const P = r.P;
    const crd = (k, sec) => cardsOf(P, k, sec)[0];
    const cs8 = crd('ot:Server', SEC8); const bR = crd('ot:Blade Server', SEC8), bC = crd('ot:Blade Server', 'carried'), hR = crd('ot:Hard Drive', SEC8), hC = crd('ot:Hard Drive', 'carried');
    const place = allF(eq([cs8?.thing, (cs8?.kids || []).some((k) => k[0] === 'item' && k[1] === 'ot:Server')], ['t1', true], '(1) ot:Server\'s card in t1\'s block, with its item'),
      eq(P.contained.filter((x) => x.sec === SEC8).map((x) => [x.heading, x.cards]), [['Contained types', ['ot:Blade Server', 'ot:Hard Drive']]], '(1) Contained types in Reply c410cf81\'s section'),
      eq(sorted(bR?.kids || []), sorted([['item', 'ct:ot:Blade Server'], ['mapping-view', 'ot:Blade Server']]), '(1) Reply c410cf81\'s card of ot:Blade Server'),
      eq(sorted(hR?.kids || []), sorted([['item', 'ct:ot:Hard Drive'], ['mapping-view', 'ot:Hard Drive']]), '(1) Reply c410cf81\'s card of ot:Hard Drive'),
      eq(bC?.kids, [['item', 'ot:Blade Server'], ['mapping-view', 'ct:ot:Blade Server']], '(1) the carried card of ot:Blade Server, in order (UI-CONTRACT "Carried order", clarified 2026-12-18: the type before its containment)'),
      eq(hC?.kids, [['item', 'ot:Hard Drive'], ['mapping-view', 'ct:ot:Hard Drive']], '(1) the carried card of ot:Hard Drive, in order (UI-CONTRACT "Carried order", clarified 2026-12-18: the type before its containment)'));
    const CAR = CARRIED_ANS(BY, AT27);
    const five = (c, w) => allF(eq(c?.answers.map((a) => a.answer), ANSWERS(true), `${w}: the answers, in order`),
      ansIs(c, 'classification', { label: 'Information classification', recommended: null, selected: 'Selected: Descriptive Information Content Entity', source: CAR }, w),
      ansIs(c, 'describes', { recommended: null, selected: 'Selected: Blade Server (Computer)', source: CAR }, w),
      ansIs(c, 'relationship', { label: 'Relationship to Server', recommended: `Recommended in Reply ${H8}: No relation`, selected: 'Selected: Blade Server — continuant part of → Server', source: CAR }, w),
      ansIs(c, 'decision', { body: 'Type mapping: carried from the previous SDD. Containment: carried from the previous SDD, reconsidered.' }, w),
      ansIs(c, 'outcome', { outcome: `Save blocked by this card's containment. ${CAUSE_CT('Blade Server')}`, note: NOTE }, w),
      (c?.text || '').includes('Selected in this session') ? `${w}: a text reads "Selected in this session …"` : true);
    const answers = allF(five(bR, '(2) Reply c410cf81\'s card'), five(bC, '(2) the carried card'));
    const ci = itemsOf(P, 'ct:ot:Blade Server')[0]; const o = ci?.outcome;
    const ctItem = allF(eq(ci?.sec, SEC8, '(3) the item\'s section'),
      eq(ci?.rel?.text, 'Blade Server (Computer) — continuant part of → Server (process)', '(3) the relation line'),
      eq(ci?.rel?.ends, [{ key: 'ot:Server', text: `Server's class: process, selected in this session from Reply ${H8}. The previous SDD has Computer.`, link: 'Go to ot:Server' }], '(3) the end type'),
      rowIs(ci, 'relation', 'Relation', ['No relation', `Reply ${H8}`], ['continuant part of', PREV_SRC(BY, AT27)], ['continuant part of', CARRIED_SRC], '(3)'),
      eq(ci?.controls?.heading, 'Decide this containment only', '(3) controls-heading'),
      eq(['Accept', 'Reject', 'Keep as carried', 'Clear decision', 'Reconsider'].map((b) => ctlIn(ci, b)), ['enabled', 'enabled', 'enabled', 'absent', 'absent'], '(3) the controls'),
      eq(effectOf(ci, 'accept'), [`Selects for saving the relation recommended in Reply ${H8}, No relation, as your acceptance. It takes the place of the carried value. Choose it only if no relation holds. Nothing is written until Save SDD.`], '(3) Accept\'s effect'),
      eq(effectOf(ci, 'reject'), ['Selects nothing for this containment: Save SDD lists it as open. It does not record the carried value.'], '(3) Reject\'s effect'),
      eq(effectOf(ci, 'keep'), ['Stops reconsidering: the carried value, with its acceptance, stays selected, and what Save SDD records does not change.'], '(3) Keep as carried\'s effect'),
      o ? true : '(3) no item-outcome on ct:ot:Blade Server',
      !o ? true : allF(eq(o.seq, ['outcome-head', 'blocked-cause', 'recovery', 'related-blocks', 'preview-note'], '(3) the outcome\'s parts, in order'),
        eq(o.head, 'Save blocked by this containment.', '(3) outcome-head'), eqW(o.cause, CAUSE_CT('Blade Server'), '(3) blocked-cause'),
        eq(o.recoveryHeading, 'What to review, in this order:', '(3) the recovery heading'), eqW(o.review, REVIEW_SERVER, '(3) step 1'), eq(o.reviewLink, 'Go to ot:Server', '(3) step 1\'s link'),
        eqW(o.decide, DECIDE_CT, '(3) step 2'), eq(o.options.map((x) => x.option), ['reject', 'accept'], '(3) step 2\'s options'),
        eqW(o.options[0]?.text, OPT_REJECT(), '(3) the Reject option'), eqW(o.options[1]?.text, OPT_NOREL(H8, 'Blade Server', 'Server'), '(3) the No relation option'),
        eq(o.relatedHead, 'Also blocked by the same cause:', '(3) related-blocks'), eq(o.related, [{ key: 'ct:ot:Hard Drive', text: 'Hard Drive\'s relationship to Server', link: 'Go to ct:ot:Hard Drive' }], '(3) related-block'),
        eq(o.relatedNote, 'Deciding only this containment does not unblock them.', '(3) related-note'), eq(o.note, NOTE, '(3) preview-note')),
      eq(ci?.details?.open, false, '(3) its details closed'), saveCheckOn(ci, BLADE_ROW('ct:ot:Blade Server')) ? true : '(3) its details do not hold the row');
    const v = viewsOf(P, 'ot:Blade Server').find((x) => x.sec === SEC8);
    const view = allF(v ? true : '(4) no view of ot:Blade Server in Reply c410cf81\'s section', eq(v?.title, 'What a Blade Server record is', '(4) the view\'s title'),
      rowIs(v, 'recordClass', 'Information classification', [NO_REPLY, null], ['Descriptive Information Content Entity', PREV_SRC(BY, AT27)], ['Descriptive Information Content Entity', CARRIED_SRC], '(4)'),
      eq(v?.pointer, 'This type mapping\'s controls are under Carried from the previous SDD.', '(4) view-pointer'), eq(v?.go, 'Go to ot:Blade Server', '(4) go-to-controls'),
      eq([v?.buttons, v?.decision, v?.details], [[], false, false], '(4) the view\'s buttons, decision, details'));
    const hdI = itemsOf(P, 'ct:ot:Hard Drive')[0]; const bI = itemsOf(P, 'ot:Blade Server')[0]; const vC = viewsOf(P, 'ct:ot:Blade Server').find((x) => x.sec === 'carried');
    const HDBLK = 'Save blocked: this card\'s containment is blocked by the same cause as ct:ot:Blade Server.';
    const others = allF(ansIs(cs8, 'outcome', { outcome: 'Save blocked: ct:ot:Blade Server cannot be saved with this type\'s selected class, process.', link: 'Go to ct:ot:Blade Server', note: NOTE }, '(5) ot:Server\'s card'),
      ansIs(hR, 'outcome', { outcome: HDBLK, link: 'Go to ct:ot:Blade Server' }, '(5) Reply c410cf81\'s card of ot:Hard Drive'),
      ansIs(hC, 'outcome', { outcome: HDBLK, link: 'Go to ct:ot:Blade Server' }, '(5) the carried card of ot:Hard Drive'),
      eq([hdI?.outcome?.head, hdI?.outcome?.headLink, hdI?.outcome?.note], ['Save is also blocked by this containment, by the same cause as ct:ot:Blade Server.', 'Go to ct:ot:Blade Server', NOTE], '(5) ct:ot:Hard Drive\'s outcome'),
      eq([...(hdI?.details?.rows || []), ...(hdI?.rowsOutside || [])], [], '(5) rows on ct:ot:Hard Drive'),
      eq([bI?.sec, bI?.decision, ctlIn(bI, 'Reconsider')], ['carried', `Accepted by ${BY}`, 'enabled'], '(5) the carried item ot:Blade Server'),
      eq(effectOf(bI, 'reconsider'), ['Opens this type mapping for a new decision. Next: build a replacement prompt, then check the reply. Until you decide, the carried value stays selected. The carried references and containments that connect it are reconsidered with it.'], '(5) Reconsider\'s effect'),
      eq([vC?.pointer, vC?.go], [`This containment's controls are in Reply ${H8}.`, 'Go to ct:ot:Blade Server'], '(5) the view of ct:ot:Blade Server in the carried card'));
    return allF(r.opening, place, answers, ctItem, view, others, eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ34 (a): the save preview is pure: no download, no act, no name or time; checked again, renamed and back, nothing changes; the save validates again (CV-O3, V-O1; UAT-1 D3)', FX33, async (s) => {
    const dl = downloadLog(s);
    const r = await state2(s); const n0 = dl.length;
    const x1 = await exportedActs(s); const n1 = dl.length;
    const pick = (P) => ({ rows: P.saveRows, cards: P.cards.map((c) => [c.key, c.sec, c.answers]) });
    const before = pick(await cardPage(s));
    await s.paste(rd(W('full/proposal-server-ct.txt'))); const st = await s.status();
    const again = pick(await cardPage(s)); const x2 = await exportedActs(s);
    await s.page.waitForTimeout(1100); const shown0 = await shownNow(s);
    await s.name('Erin'); await s.settle(); await s.name(BY); await s.settle(); const shown1 = await shownNow(s);
    await s.page.waitForTimeout(1100);
    const wR1 = await timed(() => s.reject('ct:ot:Blade Server')); const wR2 = await timed(() => s.reject('ct:ot:Hard Drive'));
    const R = await cardPage(s);
    await s.page.waitForTimeout(1100);
    const saved = await s.save().catch((e) => ({ error: String(e.message || e).slice(0, 160) }));
    const srv = saved.json?.mappings?.find((m) => m.key === 'ot:Server');
    return allF(r.opening, eq(n0, 0, 'downloads to state 2 (the preview\'s and the refused Save SDD\'s)'), state2Acts(x1.acts, r, 'the first export'), eq(n1, 1, 'harness: the export is the only download'),
      eq(st, VALIDATED, 'status after the same reply checked again'), eq(again, before, 'the row and every card answer after the same reply checked again'),
      eq(x2.acts, x1.acts, 'the second export\'s acts (same names and times)'),
      eq(shown1, shown0, 'the text of the reply and carried sections, the save-refusal text and the buttons present and disabled, after Your name "Erin", then "Aaron Damiano" (R-Q4)'),
      eq(R.saveRows, [], 'rows of the save check after the two Rejects'),
      R.cards.length && R.cards.every((c) => (ansOf(c, 'outcome')?.outcome || '').startsWith('If saved now')) ? true : `a card's Save outcome does not begin "If saved now": ${JSON.stringify(R.cards.map((c) => [c.key, c.sec, ansOf(c, 'outcome')?.outcome]))}`,
      saved.error ? `Save SDD: no download (${saved.error})` : sddEquals(saved, W('full/sdd-server-reconsidered.jsonld'), s),
      eq(srv?.acceptance?.by, BY, 'ot:Server\'s acceptance.by'), inWin(srv?.acceptance?.at, r.wAcc) ? true : `ot:Server's acceptance.at ${srv?.acceptance?.at} not within its Accept click`,
      Date.parse(srv?.acceptance?.at || '') < Math.floor(wR1.t0 / 1000) * 1000 ? true : `ot:Server's acceptance.at ${srv?.acceptance?.at} is not earlier than both Rejects (${new Date(wR1.t0).toISOString()})`,
      eq(wR2.t0 >= wR1.t1, true, 'harness: the Rejects in order'), eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ35: one authoritative set of controls per mapping: one item, one view elsewhere, no controls on a view; the Go to links focus the item; no act (CV-O2; UAT-1 D1)', [...FX33, 'full/proposal-valid.txt'], async (s) => {
    const r = await state2(s); const P = r.P;
    const K5 = ['ot:Blade Server', 'ct:ot:Blade Server', 'ot:Hard Drive', 'ct:ot:Hard Drive', 'ot:Server'];
    const CTL = ['Accept', 'Reject', 'Clear decision', 'Keep as carried', 'Reconsider'];
    const one = allF(eq(K5.map((k) => itemsOf(P, k).length), [1, 1, 1, 1, 1], 'items per key'),
      eq(K5.slice(0, 4).map((k) => viewsOf(P, k).length), [1, 1, 1, 1], 'views per key'),
      ...K5.slice(0, 4).map((k) => { const v = viewsOf(P, k)[0], i = itemsOf(P, k)[0]; return v && i && v.sec !== i.sec && v.card ? true : `the view of ${k} is not in a card in the other section: ${JSON.stringify([v?.sec, v?.card, i?.sec])}`; }),
      eq(P.views.flatMap((v) => v.buttons.filter((b) => CTL.includes(b)).map((b) => [v.key, b])), [], 'controls on views'),
      eq(P.views.filter((v) => v.endTypes).map((v) => v.key), [], 'views with an end-type line (CV-O2, clarified 2026-12-18: "the lines under a relation line, with their links, are on the item only")'));
    const g1 = await goItem(s, `[data-testid="reply"] [data-testid="type-card"][data-key="ot:Blade Server"] [data-testid="mapping-view"][data-key="ot:Blade Server"] [data-testid="go-to-controls"]`, 'ot:Blade Server');
    const g2 = await goItem(s, `[data-testid="carried"] [data-testid="type-card"][data-key="ot:Blade Server"] [data-testid="mapping-view"][data-key="ct:ot:Blade Server"] [data-testid="go-to-controls"]`, 'ct:ot:Blade Server');
    await zOpenReview(s, 'ct:ot:Blade Server'); // Task Z (§13 reading (1)): the end-type line is in the item's review, so it is opened before its link is clicked
    const g3 = await goItem(s, `[data-testid="item"][data-key="ct:ot:Blade Server"] [data-testid="end-type"][data-key="ot:Server"] [data-testid="go-to-type"]`, 'ot:Server');
    const x = await exportedActs(s);
    const goes = allF(eq([g1.clicked, g1.focused, g1.inView], [true, true, true], `Go to ot:Blade Server under Contained types: clicked, focused, in view (${g1.active})`),
      eq(itemsOf(P, 'ot:Blade Server')[0]?.sec, 'carried', 'the item ot:Blade Server is under Carried from the previous SDD'),
      eq([g2.clicked, g2.focused, g2.inView], [true, true, true], `Go to ct:ot:Blade Server in the carried card: clicked, focused, in view (${g2.active})`),
      eq(itemsOf(P, 'ct:ot:Blade Server')[0]?.sec, SEC8, 'the item ct:ot:Blade Server is in Reply c410cf81\'s section'),
      eq([g3.clicked, g3.focused, g3.inView], [true, true, true], `Go to ot:Server in ct:ot:Blade Server: clicked, focused, in view (${g3.active})`),
      eq([itemsOf(P, 'ot:Server')[0]?.sec, itemsOf(P, 'ot:Server')[0]?.thing], [SEC8, 't1'], 'the item ot:Server in t1\'s block of that section'),
      state2Acts(x.acts, r, 'the export after the clicks (W-PRO1-Δ34 (a)\'s acts)'));
    // (b) in W-PRO1-Δ32's review, no card holds a view
    const t = await session(); let b;
    try { await t.openSchema(F('synthetic-it-assets.json')); await t.build(); await t.copy(0); await t.paste(rd(W('full/proposal-valid.txt')));
      const Q = await cardPage(t); b = allF(Q.cards.length ? true : '(b) no type card', eq(Q.views.map((v) => v.key), [], '(b) views in W-PRO1-Δ32\'s review'), eq(t.requests, [], '(b) request log')); }
    finally { await t.close(); }
    return allF(r.opening, one, goes, b, eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ36 (a): other mappings blocked by the same cause: named under Also blocked; after Reject the preview moves to ct:ot:Hard Drive, with its recovery; Save refused there, then saved (CV-O3; UAT-1 D4)', FX33, async (s) => {
    const r = await state2(s); const o0 = itemsOf(r.P, 'ct:ot:Blade Server')[0]?.outcome;
    await s.reject('ct:ot:Blade Server'); const P = await cardPage(s);
    const b = itemsOf(P, 'ct:ot:Blade Server')[0]; const h = itemsOf(P, 'ct:ot:Hard Drive')[0]; const o = h?.outcome;
    const hdRow = (t) => t.startsWith('E-ACC-RANGE · ct:ot:Hard Drive · ') && t.endsWith(` — ${BLADE_MSG}`);
    const moved = allF(eq([o0?.relatedHead, o0?.related?.map((x) => x.text)], ['Also blocked by the same cause:', ['Hard Drive\'s relationship to Server']], 'state 2: Also blocked by the same cause'),
      eq([b?.outcome, (b?.details?.rows || []).filter((x) => x.check)], [null, []], 'after Reject: ct:ot:Blade Server\'s outcome and save-check rows'),
      saveCheckOn(h, hdRow) ? true : `ct:ot:Hard Drive holds no save-check row with E-ACC-RANGE and the message inside its details: ${JSON.stringify(h?.details?.rows)}`,
      o ? true : 'ct:ot:Hard Drive has no outcome',
      !o ? true : allF(eq(o.head, 'Save blocked by this containment.', 'ct:ot:Hard Drive\'s outcome-head'), eqW(o.cause, CAUSE_CT('Hard Drive'), 'its blocked-cause'),
        eq(o.recoveryHeading, 'What to review, in this order:', 'its recovery heading'), eqW(o.review, REVIEW_SERVER, 'its step 1'), eqW(o.decide, DECIDE_CT, 'its step 2'),
        eq(o.options.map((x) => x.option), ['reject', 'accept'], 'its options'), eqW(o.options[1]?.text, OPT_NOREL(H8, 'Hard Drive', 'Server'), 'its No relation option'), eq(o.relatedHead, null, 'its Also blocked by the same cause:')),
      ...cardsOf(P, 'ot:Blade Server').map((c) => ansIs(c, 'outcome', { outcome: 'Save is blocked elsewhere; nothing is saved until that is decided.', link: 'Go to ct:ot:Hard Drive' }, `ot:Blade Server's card (${c.sec})`)),
      eq(cardsOf(P, 'ot:Blade Server').length, 2, 'cards of ot:Blade Server'));
    const none = await s.saveNone(); const notice = await refusalState(s);
    await s.reject('ct:ot:Hard Drive'); const P2 = await cardPage(s);
    const saved = await s.save().catch((e) => ({ error: String(e.message || e).slice(0, 160) }));
    return allF(r.opening, moved, none === null ? true : 'a download at the refused save',
      eq([notice?.text, notice?.link], [`Nothing was saved. ct:ot:Hard Drive: ${BLADE_MSG} (E-ACC-RANGE; its row is on the item.)`, 'Go to ct:ot:Hard Drive'], 'the notice'),
      eq(P2.saveRows, [], 'rows of the save check after Reject on ct:ot:Hard Drive'),
      saved.error ? `Save SDD: no download (${saved.error})` : sddEquals(saved, W('full/sdd-server-reconsidered.jsonld'), s), eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ36 (b): Accept Reply c410cf81\'s No relation on ct:ot:Blade Server: the preview moves to ct:ot:Hard Drive and Save is refused there; Accept it too, and the save records No relation (CV-O3; UAT-1 D4)', FX33, async (s) => {
    const r = await state2(s);
    const w1 = await timed(() => s.accept('ct:ot:Blade Server')); const P = await cardPage(s);
    const none = await s.saveNone(); const notice = await refusalState(s);
    const w2 = await timed(() => s.accept('ct:ot:Hard Drive')); const P2 = await cardPage(s);
    const saved = await s.save().catch((e) => ({ error: String(e.message || e).slice(0, 160) }));
    const m = (k) => saved.json?.mappings?.find((x) => x.key === k); const prov = provOf('full/check-report-server-ct.jsonld');
    return allF(r.opening, eq(P.saveRows.map((x) => [x.item, x.inDetails, x.text.startsWith('E-ACC-RANGE · ct:ot:Hard Drive · ')]), [['ct:ot:Hard Drive', true, true]], 'after Accept on ct:ot:Blade Server: the rows of the save check'),
      none === null ? true : 'a download at the refused save', (notice?.text || '').startsWith('Nothing was saved. ct:ot:Hard Drive: ') ? true : `the notice does not name ct:ot:Hard Drive: ${JSON.stringify(notice?.text)}`,
      eq(P2.saveRows, [], 'rows of the save check after Accept on ct:ot:Hard Drive'),
      saved.error ? `Save SDD: no download (${saved.error})` : allF(savedName(saved),
        eq(['ct:ot:Blade Server', 'ct:ot:Hard Drive'].map((k) => [m(k)?.relation, m(k)?.provenance, m(k)?.acceptance?.by]), [['sdd:NoRelation', prov, BY], ['sdd:NoRelation', prov, BY]], 'the two containments: relation, provenance, acceptance.by'),
        inWin(m('ct:ot:Blade Server')?.acceptance?.at, w1) && inWin(m('ct:ot:Hard Drive')?.acceptance?.at, w2) ? true : 'a containment\'s acceptance.at not within its Accept click',
        eq(m('ot:Server')?.referentClass, 'bfo:BFO_0000015', 'ot:Server\'s referentClass')), eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ37 (a): recovery preserves meaning, the type first: step 1 before step 2, Reject before No relation, nothing says an option passes; Clear decision on ot:Server recovers and saves the previous SDD\'s mappings (CV-O3; UAT-1 clarification 4)', FX33, async (s) => {
    const r = await state2(s); const o = itemsOf(r.P, 'ct:ot:Blade Server')[0]?.outcome; const ot = sq(o?.text || ''); const opt = await optionTexts(s, r.P);
    const i1 = ot.indexOf(sq('1. First, review Server\'s classification')), i2 = ot.indexOf(sq('2. If Server\'s class stays process'));
    const j1 = ot.indexOf(sq('Reject it: ')), j2 = ot.indexOf(sq(`Or Accept Reply ${H8}'s No relation, `));
    const order = allF(o ? true : 'no outcome on ct:ot:Blade Server', i1 >= 0 && i2 > i1 ? true : `step 1 does not precede step 2 (${i1}, ${i2})`, j1 >= 0 && j2 > j1 && j1 > i2 ? true : `in step 2, Reject it does not precede Or Accept (${j1}, ${j2})`,
      PASSES.test(opt) ? `a text says an option passes the check or lets the save through: …${(() => { const i = opt.search(PASSES); return opt.slice(Math.max(0, i - 160), i + 80); })()}…` : opt ? true : 'no card, outcome or effect text to judge');
    const g = await goItem(s, `[data-testid="item"][data-key="ct:ot:Blade Server"] [data-testid="item-outcome"] [data-testid="recovery-link"]`, 'ot:Server');
    await s.clear('ot:Server'); const P = await cardPage(s);
    const saved = await s.save().catch((e) => ({ error: String(e.message || e).slice(0, 160) }));
    const prev = JSON.parse(rd(W('full/sdd.jsonld')));
    const same = (k) => eq(JSON.stringify(saved.json?.mappings?.find((m) => m.key === k)), JSON.stringify(prev.mappings.find((m) => m.key === k)), `the saved ${k} vs full/sdd.jsonld's`);
    return allF(r.opening, order, eq([g.clicked, g.focused], [true, true], `Go to ot:Server in step 1: clicked, focused (${g.active})`),
      eq(itemsOf(P, 'ot:Server')[0]?.decision, CARRIED(BY), 'ot:Server after Clear decision'), eq(P.saveRows, [], 'rows of the save check'),
      eq(itemsOf(P, 'ct:ot:Blade Server')[0]?.rel?.text, 'Blade Server (Computer) — continuant part of → Server (Computer)', 'ct:ot:Blade Server\'s relation line'),
      eq(cardsOf(P, 'ot:Blade Server').length, 2, 'cards of ot:Blade Server'),
      ...cardsOf(P, 'ot:Blade Server').map((c) => ansIs(c, 'outcome', { outcome: 'If saved now, the type mapping is recorded as carried from the previous SDD. If saved now, the containment is recorded as carried from the previous SDD.', note: NOTE }, `ot:Blade Server's card (${c.sec})`)),
      saved.error ? `Save SDD: no download (${saved.error})` : allF(same('ot:Server'), same('ct:ot:Blade Server'), same('ct:ot:Hard Drive')), eq(s.requests, [], 'request log'));
  });
  await v010('W-PRO1-Δ37 (b): a reference with a carried type: the recovery names Person\'s classification first and offers only Reject; ot:Person\'s card says why; after the Accept of ot:Person no row and W-PRO1-Δ14\'s save (CV-O3; UAT-1 clarification 4)', PERSON_FX, async (s) => {
    const MGR = PERSON.manager;
    const r = await personSession(s, { pasteBBeforeManager: false,
      afterManager: async () => ({ rows: await itemRows(s, MGR), P: await cardPage(s) }),
      afterPerson: async () => ({ P: await cardPage(s) }) });
    const P = r.hooks.manager.P; const i = itemsOf(P, MGR)[0]; const o = i?.outcome;
    const mgr = allF(rowInDetails(r.hooks.manager.rows, (t) => t.startsWith(`E-ACC-RANGE · ${MGR} · `), 'after Dana\'s Accept: E-ACC-RANGE on at:Person/Manager'),
      eq(i?.title, 'Manager, a reference to Person', 'the item\'s title'), o ? true : 'no outcome on at:Person/Manager',
      !o ? true : allF(eq(o.head, 'Save blocked by this reference.', 'outcome-head'),
        eqW(o.cause, '"has subsidiary" relates Organization to Organization. Person\'s selected class, Person, is not Organization, so "Person — has subsidiary → Person" cannot be saved.', 'blocked-cause (v1.1, reply a as restated, SDD Q-CCO-3)'),
        eq(o.recoveryHeading, 'What to review, in this order:', 'the recovery heading'),
        eqW(o.review, '1. First, review Person\'s classification: it is Person, carried from the previous SDD. If Person is not what you meant, decide Person\'s type mapping again.', 'step 1'), eq(o.reviewLink, 'Go to ot:Person', 'step 1\'s link'),
        eqW(o.decide, '2. If Person\'s class stays Person, this reference must be decided again, because "has subsidiary" cannot hold:', 'step 2 (v1.1)'),
        eq(o.options.map((x) => x.option), ['reject'], 'step 2\'s options (no Or Accept, no Reconsider line)'), eqW(o.options[0]?.text, OPT_REJECT(), 'the Reject option'),
        eq(o.relatedHead, null, 'Also blocked by the same cause:'), eq(o.note, NOTE, 'preview-note'),
        /Or Accept/.test(o.text) ? 'the outcome has an "Or Accept …" line' : true),
      cardsOf(P, PERSON.type).length ? true : 'no card of ot:Person',
      ...cardsOf(P, PERSON.type).map((c) => ansIs(c, 'outcome', { outcome: 'Save blocked: at:Person/Manager cannot be saved with this type\'s selected class, Person.' }, `ot:Person's card (${c.sec})`)));
    const want = JSON.parse(rd(W('full/sdd-person-two-replies.jsonld')));
    return allF(r.common, mgr, eq(r.hooks.person.P.saveRows, [], 'after the Accept of ot:Person: rows of the save check'),
      eq(r.dec, { manager: 'Accepted by Dana', person: `Accepted by ${BY}` }, 'decision texts after the two Accepts'), sddEquals(r.saved, W('full/sdd-person-two-replies.jsonld'), s),
      eq(want.mappings.find((m) => m.key === MGR).provenance, r.provA, 'harness: the witness records Manager with reply a\'s provenance'),
      personSaved(r, { manager: { by: 'Dana', reply: r.a, prov: r.provA }, person: { by: BY, reply: r.b, prov: r.provB } }), eq(s.requests, [], 'request log'));
  });
  await scene('Workflow 7: previous SDD + changed schema → plan, re-prompt, merge (W-JS3 in the browser)', async (s) => {
    await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const plan = s.page.locator('[data-testid="plan"]'); await plan.waitFor();
    const list = async (id) => (await plan.locator(`[data-testid="${id}"] [data-quoted]`).allInnerTexts()).map((t) => t.trim()).sort();
    const p = { unchanged: await list('plan-unchanged'), changed: await list('plan-changed'), added: await list('plan-added'), removed: await list('plan-removed') };
    await s.build(); const n = await s.batches().count(); const pr = await s.copy(n - 1);
    await s.paste(rd(W('minimal/proposal-rerun.txt'))); await s.name(BY); await s.accept(KEYS[2]);
    return all(eq(p, { unchanged: ['at:Organization/Name', 'ot:Organization'], changed: ['at:Organization/Cost Center'], added: [], removed: [] }, 'plan'),
      bytesEq(pr, rdb(W('minimal/prompt-rerun.txt')), 'prompt vs minimal/prompt-rerun.txt'), sddEquals(await s.save(), W('minimal/sdd-v2.jsonld'), s));
  });
  await scene('Parity: browser full-fixture prompt = CLI witness (default budget)', async (s) => {
    await s.openSchema(F('synthetic-it-assets.json')); await s.build(); return bytesEq(await s.copy(0), rdb(W('full/prompt.txt')), 'full prompt');
  });
  // E-O2: paste-to-rows for the full-fixture proposal (its report's rows: v1.0 one warning; v1.1, the CCO 2.2 term list,
  // three, W-CS4-Δ15's W-CHK-THING-ICE and two W-CHK-RANGE-AGENT).
  await scene('E-O2: paste-to-rows ≤ 1 s (full fixture)', async (s) => {
    await s.openSchema(F('synthetic-it-assets.json')); await s.build();
    // 5 measurements in one session (bench/config.json); the envelope binds the worst one.
    const runs = []; const VR = JSON.parse(rd(W('full/check-report-valid.jsonld'))), NROWS = VR.errors.length + VR.warnings.length;
    for (let i = 0; i < 5; i++) {
      if (i) { await s.paste('reset'); }
      await s.page.getByLabel('Paste reply').fill(rd(W('full/proposal-valid.txt')));
      const t = performance.now(); await s.page.getByRole('button', { name: 'Check reply', exact: true }).click();
      await s.page.waitForFunction((a) => document.querySelector('[data-testid="status"]')?.innerText.trim() === a.v && document.querySelectorAll('[data-testid="problem-row"]').length === a.n, { v: VALIDATED, n: NROWS });
      runs.push(Math.round(performance.now() - t));
    }
    timings['E-O2 paste-to-rows ms (5 runs)'] = runs; const worst = Math.max(...runs);
    return worst <= 1000 ? true : `worst ${worst} ms of ${JSON.stringify(runs)}`;
  });
  // ----- Task Z: W-PRO8-Δ24 to Δ30 (UAT-3, the direction's acceptance checks 1 to 8 on the Minimal Organization
  // fixture; CV-O2 "The planned structure", CV-O3 "A merge not ready to save"). Written by the judge (Claude, an agent)
  // for Task Z, at the direction of Aaron Damiano, registrar and product owner, relayed by the SDD orchestrator. -----
  const ZR = sha(rdb(W('minimal/check-report-things.jsonld'))); const ZH = ZR.slice(0, 8);
  const ZD1 = zDesc('minimal/proposal-things.txt', 't1'), ZD2 = zDesc('minimal/proposal-things.txt', 't2');
  const Z_NAME = KEYS[1], Z_CC = KEYS[2], Z_ORG = KEYS[0];
  const Z_ST_BOTH = 'Merge planned: Name and Cost Center will describe the same Organization.';
  const zThingActRow = (t) => t.startsWith('E-ACC-THING-ACT · — · ') && t.includes(' · R-S39 — ');
  /** W-PRO8-Δ24's opening: one batch equal to minimal/prompt.txt; the paste validated with no row; the name typed. */
  async function zOpening(s) { await s.openSchema(F('minimal-organization.json')); await s.build(); const n = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-things.txt'))); const st = await s.status(); const rows = await s.rows(); await s.name(BY);
    return allF(eq(n, 1, 'the opening: batches'), bytesEq(clip, rdb(W('minimal/prompt.txt')), 'the opening: the batch vs minimal/prompt.txt'), eq(st, VALIDATED, 'the opening: status'), eq(rows, [], 'the opening: rows')); }
  /** W-PRO8-Δ24's two structures, before a merge (`st` the statuses of Name and Cost Center). */
  const zTwo = (v, stN, stC, what) => allF(zFigIs(zFig(v, 't1'), { lines: [ZD1], fields: [['Name', stN, Z_NAME]], caption: Z_CAP_PLANNED }, `${what}: t1's structure`),
    zFigIs(zFig(v, 't2'), { lines: [ZD2], fields: [['Cost Center', stC, Z_CC]], caption: Z_CAP_PLANNED }, `${what}: t2's structure`), eq(v.mergeNotes, 0, `${what}: merge notes on the page`));
  /** The item `key` in the viewport and the focused element. */
  const zFocusIs = (s, sel) => s.page.evaluate((sel) => { const a = document.activeElement; const r = a ? a.getBoundingClientRect() : null; return { focused: !!(a && a.matches(sel)), inView: !!r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth, active: a ? `${a.tagName.toLowerCase()}[data-testid=${a.dataset?.testid}]` : null }; }, sel);
  const zItemSel = (k) => `[data-testid="item"][data-key="${k}"]`;
  const zT1 = (s) => s.thing('t1').first(), zT2 = (s) => s.thing('t2').first();
  const zMergeT2 = (s, how = 'Merge') => zMergeVia(s, s.thing('t2'), Z_MERGE_TITLE(ZD2), { thing: 't1', report: ZR }, how);
  const zMergeAct = (a, w, what) => actIs(a, /^merge$/i, ['t1', 't2', ZR], BY, w, what);
  /** The Merge dialog as shown (UI-CONTRACT "Merge with…", UAT-3). */
  const zDialog = (s) => s.page.evaluate(() => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const T = (e) => (e ? norm(e.textContent) : null);
    const d = [...document.querySelectorAll('[role="dialog"][data-testid="dialog-merge"]')].find((x) => x.getClientRects().length); if (!d) return null;
    const det = d.querySelector('[data-testid="dialog-merge-details"]');
    const texts = []; const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); for (let x = w.nextNode(); x; x = w.nextNode()) { if (det && det.contains(x)) continue; if (x.nodeValue.trim()) texts.push(norm(x.nodeValue)); }
    return { intro: T(d.querySelector('[data-testid="dialog-merge-intro"]')), noAccept: T(d.querySelector('[data-testid="dialog-merge-no-accept"]')), effect: T(d.querySelector('[data-testid="dialog-merge-effect"]')),
      choices: [...d.querySelectorAll('[data-testid="merge-choice"]')].map((c) => { const r = c.querySelector('input[type="radio"]'); return { thing: r?.dataset.thing ?? null, report: r?.dataset.report ?? null, known: !!r?.hasAttribute('data-known'), checked: !!r?.checked, label: T(c.querySelector('[data-testid="choice-thing"]')), fields: T(c.querySelector('[data-testid="choice-fields"]')), reply: T(c.querySelector('[data-testid="choice-reply"]')), knownText: T(c.querySelector('[data-testid="thing-known"]')) }; }),
      radios: d.querySelectorAll('input[type="radio"]').length,
      details: det ? { tag: det.tagName.toLowerCase(), open: det.hasAttribute('open'), summary: T(det.querySelector(':scope > summary')), lines: [...det.querySelectorAll('[data-testid="detail-line"]')].map(T) } : null,
      idTexts: texts.filter((t) => /\b(t1|t2)\b/.test(t)), buttons: [...d.querySelectorAll('button')].map(T) };
  });

  await scene('W-PRO8-Δ24: two proposed things before a merge: two groups, each with its own field; opening a review or details records nothing (UAT-3 check 1; CV-O2)', async (s) => {
    const dl = downloadLog(s); const op = await zOpening(s);
    const tv = await thingsView(s); const v = await zView(s); const f1 = zFig(v, 't1'), f2 = zFig(v, 't2');
    const r = thingsReply(); const th = (id) => r.things.find((t) => t.id === id);
    const n1 = await zNamed(s, zT1(s), Z_ARIA('Name', 'undecided', ZD1), 'structure-field'), n2 = await zNamed(s, zT2(s), Z_ARIA('Cost Center', 'undecided', ZD2), 'structure-field');
    const tn1 = await zNamed(s, zT1(s), ZD1, 'structure-thing'), tn2 = await zNamed(s, zT2(s), ZD2, 'structure-thing');
    const card = v.cards.find((c) => c.key === Z_ORG);
    const det = (f, id) => { const d = f?.thingDetails; return d ? allF(eq([d.tag, d.open, d.summary], ['details', false, Z_DETAILS], `${id}'s block details (closed)`), eq([d.id, d.cls], [id, 'cco:ont00001180 (Organization)'], `${id}'s id and class, in its details`),
      eq([d.label, d.evidence, d.rationale], [th(id).label, th(id).evidence, th(id).rationale], `${id}'s From the LLM's reply, in its details`), eq((f.ids || []).filter((x) => x.inView).map((x) => x.text), [], `${id}: an id or a CURIE of the thing in view`)) : `${id}: no thing-details`; };
    const itemsOk = allF(...KEYS.map((k) => { const it = v.items.find((x) => x.key === k); return it ? allF(eq([it.review?.tag, it.review?.open, it.review?.summaryIsTitle], ['details', false, true], `${k}: its review (closed, the title its summary)`),
      eq([it.titleInView, it.decision, it.decisionInView, it.accept, it.reject, it.controlsInView], [true, '', true, 'enabled', 'enabled', true], `${k}: title, empty decision, Accept and Reject in view`),
      eq([it.valuesInView, it.effectsInView], [false, 0], `${k}: a value comparison or effect line in view`)) : `${k}: no item`; }));
    // select the field node Name, then t2's thing node
    await zT1(s).locator(`[data-testid="structure-field"][data-key="${Z_NAME}"]`).first().click(); await s.settle(); await s.page.waitForTimeout(300);
    const fN = await zFocusIs(s, zItemSel(Z_NAME)); const vN = await zView(s); const itN = vN.items.find((x) => x.key === Z_NAME);
    await zT2(s).locator('[data-testid="structure-thing"]').first().click(); await s.settle(); await s.page.waitForTimeout(300);
    const vT = await zView(s); const fT = vT.active; const d2 = zFig(vT, 't2')?.thingDetails;
    const { acts } = await exportedActs(s);
    return allF(op, eq(tv.heading, ['Things (2)'], 'the things heading'), zTwo(v, 'undecided', 'undecided', 'after the opening'),
      eq((f1?.fields || []).map((x) => x.key).filter((k) => (f2?.fields || []).some((y) => y.key === k)), [], 'field nodes in both structures'),
      eq([n1, n2], [true, true], 'the field nodes\' accessible names, as Chromium computes them'), eq([tn1, tn2], [true, true], 'the thing nodes\' accessible names (their text), as Chromium computes them'),
      det(f1, 't1'), det(f2, 't2'),
      card ? allF(eq([card.answers, card.inView], [['classification', 'describes', 'decision', 'outcome'], [true, true, true, true]], "t1's type card: its answers in view (Task AA: CV-O2's five answers less `relationship`, which the contract gives contained types only; ot:Organization is not contained)"), eq(card.decision, 'Type mapping: undecided.', "t1's type card: answer 4"), eq(card.thingActs, Z_THING_ACTS, "t1's type card: its note on thing acts"), eq(card.thing, 't1', "the type card is in t1's block")) : "no type card ot:Organization",
      itemsOk,
      eq([itN?.review?.open, itN?.valuesInView, (itN?.effectsInView || 0) > 0], [true, true, true], 'after the field node Name: its review open, its comparison and effect lines in view'),
      eq([fN.focused, fN.inView], [true, true], `after the field node Name: Name's item focused and in the viewport (${fN.active})`),
      eq(d2?.open, true, "after t2's thing node: t2's block details open"), fT && (fT.testid === 'thing-details' || fT.inDetails === 'thing-details') && fT.thing === 't2' ? true : `after t2's thing node: the focused element is ${JSON.stringify(fT)}, want t2's block details (or their summary)`,
      eq(acts, [], 'the acts exported'), eq(dl.map((d) => d.name).filter((n) => !/^sdd-review-/.test(n)), [], 'downloads but the export'), eq(s.requests, [], 'request log'));
  });

  await scene('W-PRO8-Δ25: the Merge dialog says what a merge does; Cancel and Escape record nothing (UAT-3 checks 3, 4; CV-O2)', async (s) => {
    const op = await zOpening(s); const v0 = await zView(s);
    await zT2(s).getByRole('button', { name: 'Merge with…', exact: true }).click(); await s.settle();
    const named = await s.page.getByRole('dialog', { name: Z_MERGE_TITLE(ZD2), exact: true }).count(); const d0 = await zDialog(s);
    const dl = s.page.locator('[role="dialog"][data-testid="dialog-merge"]').first(); if (await zRadio(dl, 't1').count()) await zRadio(dl, 't1').first().check(); await s.settle(); const d1 = await zDialog(s);
    await dl.getByRole('button', { name: 'Cancel', exact: true }).click().catch(() => {}); await s.settle();
    const fC = await zFocusIs(s, '[data-testid="thing"][data-thing="t2"] button'); const btnC = await s.page.evaluate(() => (document.activeElement?.textContent || '').trim()); const vC = await zView(s); const nC = await s.page.getByRole('dialog').count();
    await zT2(s).getByRole('button', { name: 'Merge with…', exact: true }).click(); await s.settle(); await s.page.keyboard.press('Escape'); await s.settle();
    const fE = await zFocusIs(s, '[data-testid="thing"][data-thing="t2"] button'); const btnE = await s.page.evaluate(() => (document.activeElement?.textContent || '').trim()); const vE = await zView(s); const nE = await s.page.getByRole('dialog').count();
    const { acts } = await exportedActs(s);
    const c = d0?.choices || [];
    return allF(op, eq(named, 1, `a dialog whose accessible name is ${JSON.stringify(Z_MERGE_TITLE(ZD2))}`), d0 ? true : 'no dialog data-testid="dialog-merge"',
      eq(d0?.intro, Z_INTRO, 'the dialog\'s intro'), eq(d0?.noAccept, Z_NO_ACCEPT, 'the dialog\'s no-accept text'),
      eq([c.length, d0?.radios], [1, 1], 'the choices (one)'), eq(c.map((x) => [x.thing, x.report, x.known]), [['t1', ZR, false]], 'the choice\'s thing (data-thing, data-report)'),
      eq(c.map((x) => [x.label, x.fields, x.reply, x.knownText]), [[ZD1, 'Fields: Name', null, null]], 'the choice\'s labels (no In Reply, no Known from the previous SDD)'),
      eq(d0?.effect ?? null, null, 'the effect text before a choice is selected'),
      eq([d0?.details?.tag, d0?.details?.open, d0?.details?.summary], ['details', false, Z_DETAILS], 'the dialog\'s details (closed)'),
      eq(d0?.details?.lines, [`This thing: t2 of Reply ${ZH}`, `Choice 1: t1 of Reply ${ZH}`], 'the dialog\'s detail lines'),
      eq(d0?.idTexts, [], 'texts of the dialog, outside its details, that are or contain t1 or t2'),
      eq(d1?.effect, Z_EFFECT(ZD2, ZD1, ['Name', 'Cost Center']), 'the effect text with the choice selected'),
      eq([nC, fC.focused, btnC], [0, true, 'Merge with…'], 'after Cancel: no dialog, focus on t2\'s Merge with…'), zTwo(vC, 'undecided', 'undecided', 'after Cancel'),
      eq([nE, fE.focused, btnE], [0, true, 'Merge with…'], 'after Escape: no dialog, focus on t2\'s Merge with…'), zTwo(vE, 'undecided', 'undecided', 'after Escape'),
      eq(JSON.stringify(vE.figures), JSON.stringify(v0.figures), 'the structures after Cancel and Escape, as in W-PRO8-Δ24'),
      eq(acts, [], 'the acts exported'), eq(s.requests, [], 'request log'));
  });

  /** W-PRO8-Δ26's merge, and the page right after it. */
  async function zMerged(s) { const w = await timed(() => zMergeT2(s, 'Merge')); const v = await zView(s); return { w, v }; }
  const zAfterMerge = (v, what) => allF(eq(v.figures.filter((f) => f.thing === 't2').length, 0, `${what}: t2's block`),
    zFigIs(zFig(v, 't1'), { lines: [ZD1, ZD2], fields: [['Name', 'undecided', Z_NAME], ['Cost Center', 'undecided', Z_CC]], caption: Z_CAP_PLANNED }, `${what}: t1's structure`));

  await scene('W-PRO8-Δ26: one planned thing after the merge; the page says what it means and why it cannot be saved yet, with no id or code; merging accepts nothing (UAT-3 checks 2, 3, 4; CV-O2, CV-O3)', async (s) => {
    const op = await zOpening(s); const { w, v } = await zMerged(s);
    const n = v.notes[0]; const card = v.cards.find((c) => c.key === Z_ORG);
    const { acts } = await exportedActs(s);
    const go = await goVia(s, `[data-testid="type-card"][data-key="${Z_ORG}"] [data-testid="outcome-link"]`, '[data-testid="merge-note"]');
    const NR = Z_NOT_READY(['Name', 'Cost Center']);
    return allF(op, eq(v.active?.testid, 'merge-note', `after Merge: the focused element (${JSON.stringify(v.active)})`), zAfterMerge(v, 'after Merge'),
      eq(v.notes.map((x) => x.thing), ['t1'], 'the merge notes (one, on t1\'s block)'),
      zNoteIs(n, { status: Z_ST_BOTH, notReady: NR, noteText: UNDET('t2', 't1'), row: zThingActRow, rowWhat: 'E-ACC-THING-ACT, key —, rule R-S39' }, "t1's merge note"),
      eq(n?.statusQuoted, ['Name', 'Cost Center', 'Organization'], 'the merge status\'s names and class, quoted'),
      n?.details?.merged ? allF(['t2', 'cco:ont00001180', 'Organization'].every((q) => n.details.merged.quoted.includes(q)) ? true : `the merged thing's id and class in the merge's details: ${JSON.stringify(n.details.merged.quoted)}`,
        eq([n.details.merged.inRegion, n.details.merged.label], [true, 'the cost center an organization is charged to'], "t2's From the LLM's reply in the merge's details")) : "no merged-thing in the merge's details",
      eq(v.saveRows.length, 1, 'rows of the save check on the page (one)'), eq(v.saveRows[0]?.inMergeDetails, true, "the row of the save check is in the merge's details"),
      card ? allF(eq(card.outcome, NR, "t1's type card: answer 5"), eq(card.link, 'Go to the merge', 'answer 5\'s link'), eq(card.note, Z_PREVIEW, 'answer 5\'s preview note'), eq(card.seq, ['outcome-text', 'outcome-link', 'preview-note'], 'answer 5\'s parts in order'),
        eq(card.decision, 'Type mapping: undecided.', 'answer 4')) : 'no type card ot:Organization',
      ...KEYS.map((k) => { const it = v.items.find((x) => x.key === k); return eq([it?.decision, it?.accept, it?.reject], ['', 'enabled', 'enabled'], `${k} after the merge: decision text, Accept, Reject`); }),
      Array.isArray(acts) ? allF(eq(acts.length, 1, `the acts exported (exactly one): ${JSON.stringify(acts).slice(0, 400)}`), zMergeAct(acts[0], w, 'act 1 (the Merge)')) : 'the export has no acts',
      eq(v.idHits, [], 'texts in view that are or contain t1, t2, R-S39 or an E-ACC- code'),
      eq([go.clicked, go.focused, go.inView], [true, true, true], `Go to the merge in answer 5: the merge note focused and in the viewport (${go.active})`), eq(s.requests, [], 'request log'));
  });

  /** W-PRO8-Δ27 (2)'s page: both selected, no not-ready text, no save-check row, the caption selected, the note's survivor. */
  // Task AA (W-PRO8-Δ27 restated 2026-12-19 on UAT3-B1, CV-O2 "Order"): in (2) and (4) t2 survives and the scene does not
  // judge which block shows the merge (Q-M8-2, unruled); whichever it is, its thing node reads t1's line then t2's and its
  // field nodes Name then Cost Center: the merge's order (t1 chosen, t2 pressed), not the block's
  const zFigMerged = (v) => { const fs = v.figures.filter((f) => f.hasNote); return fs.length === 1 ? fs[0] : null; };
  const z27two = (v, what) => allF(eq(v.figures.filter((f) => f.hasNote).map((f) => f.thing), [v.notes[0]?.thing ?? '(none)'], `${what}: one block shows the merge`),
    zFigIs(zFigMerged(v), { lines: [ZD1, ZD2], fields: [['Name', Z_SEL(BY), Z_NAME], ['Cost Center', Z_SEL(BY), Z_CC]], caption: Z_CAP_SELECTED() }, `${what}: the structure of the block that shows the merge (${zFigMerged(v)?.thing ?? 'none'})`),
    zNotReadyIs(v, null, what), eq(v.saveRows, [], `${what}: rows of the save check`), eq(v.notes[0]?.status, Z_ST_BOTH, `${what}: the merge status (unchanged)`),
    eq(v.notes[0]?.details?.noteText, SAVED_AS('t2', 't1', CCT), `${what}: the note's text`),
    eq([v.cards.find((c) => c.key === Z_ORG)?.outcome, v.cards.find((c) => c.key === Z_ORG)?.note], ['If saved now, the type mapping is listed as open.', Z_PREVIEW], `${what}: answer 5`));
  await scene('W-PRO8-Δ27: reviewing the fields updates the structure and the save status as the save does; a refused save keeps every decision (UAT-3 checks 5, 6; CV-O2, CV-O3, V-O1)', async (s) => {
    const op = await zOpening(s); const { w } = await zMerged(s);
    const wN = await timed(() => s.accept(Z_NAME)); const v1 = await zView(s);
    const wC = await timed(() => s.accept(Z_CC)); const v2 = await zView(s);
    const wR = await timed(() => s.reject(Z_CC)); const v3 = await zView(s);
    const none = await s.saveNone(); const v3s = await zView(s); const dec3 = await s.decisions();
    const { acts } = await exportedActs(s);
    const place = await followLink(s, '[data-testid="merge-note"]');
    await s.accept(Z_CC); const v4 = await zView(s);
    const saved = await s.save(); const J = saved.json;
    const NRC = Z_NOT_READY(['Cost Center']);
    return allF(op,
      // (1)
      zFigIs(zFig(v1, 't1'), { lines: [ZD1, ZD2], fields: [['Name', Z_SEL(BY), Z_NAME], ['Cost Center', 'undecided', Z_CC]], caption: Z_CAP_PLANNED }, '(1) t1\'s structure'),
      zNoteIs(v1.notes[0], { status: Z_ST_BOTH, notReady: NRC, noteText: UNDET('t2', 't1'), row: zThingActRow, rowWhat: 'E-ACC-THING-ACT' }, '(1) the merge note'), zNotReadyIs(v1, ['Cost Center'], '(1)'),
      // (2)
      z27two(v2, '(2)'),
      // (3)
      zFigIs(zFig(v3, 't1'), { lines: [ZD1, ZD2], fields: [['Name', Z_SEL(BY), Z_NAME], ['Cost Center', Z_REJ(BY), Z_CC]], caption: Z_CAP_PLANNED }, '(3) t1\'s structure'),
      zNoteIs(v3.notes[0], { status: Z_ST_BOTH, notReady: NRC, noteText: UNDET('t2', 't1'), row: zThingActRow, rowWhat: 'E-ACC-THING-ACT' }, '(3) the merge note'),
      none === null ? true : `(3) a download (${none?.suggestedFilename?.()}) at the refused Save SDD`,
      v3s.notice ? allF(eq(v3s.notice.text, `Nothing was saved. ${NRC}`, '(3) the notice'), eq(v3s.notice.link, 'Go to the merge', '(3) its link'),
        eq([v3s.notice.details?.tag, v3s.notice.details?.open, v3s.notice.details?.summary], ['details', false, Z_DIAG_SUMMARY], '(3) its details (closed)'), eq(v3s.notice.details?.diag, Z_MERGE_DIAG, '(3) the diagnostic in its details')) : '(3) no notice beside Save SDD',
      eq(dec3, ['', `Accepted by ${BY}`, `Rejected by ${BY}`], '(3) the decisions after the refused save'), eq(v3s.notes.map((x) => x.thing), ['t1'], '(3) the merge note, on t1\'s block, after the refused save'),
      Array.isArray(acts) ? allF(eq(acts.length, 4, `(3) the acts exported: ${JSON.stringify(acts).slice(0, 500)}`), zMergeAct(acts[0], w, '(3) act 1 (Merge)'), actIs(acts[1], /^decide$/, [Z_NAME, 'accept'], BY, wN, '(3) act 2 (Accept Name)'),
        actIs(acts[2], /^decide$/, [Z_CC, 'accept'], BY, wC, '(3) act 3 (Accept Cost Center)'), actIs(acts[3], /^decide$/, [Z_CC, 'reject'], BY, wR, '(3) act 4 (Reject Cost Center)')) : '(3) the export has no acts',
      eq([place.clicked, place.focused, place.inView], [true, true, true], `(3) Go to the merge: the merge note focused and in the viewport (${place.active})`),
      // (4)
      eq(v4.notice, null, '(4) the notice after Accept Cost Center'), z27two(v4, '(4)'),
      eq((J.things || []).map((t) => [t.key, t.label]), [[CCT, 'the cost center an organization is charged to']], '(4) the saved things'),
      eq((J.mappings || []).map((m) => m.key).sort(), [Z_CC, Z_NAME].sort(), '(4) the saved mappings'), eq((J.mappings || []).map((m) => m.about), [CCT, CCT], '(4) each mapping about th:at:Organization/Cost Center'),
      eq(J.open, [Z_ORG], '(4) open'), eq(s.requests, [], 'request log'));
  });

  await scene('W-PRO8-Δ28 (a): Undo merge restores the separate groups, keeps every decision, and is exported as the merge\'s Clear decision (UAT-3 check 7; CV-O2)', async (s) => {
    const op = await zOpening(s); const { w } = await zMerged(s);
    const wN = await timed(() => s.accept(Z_NAME)); const wR = await timed(() => s.reject(Z_CC));
    const wU = await timed(() => zUndo(s, s.page.locator('[data-testid="merge-note"]'))); const v = await zView(s); const dec = await s.decisions();
    const { acts } = await exportedActs(s);
    return allF(op, eq(v.mergeNotes, 0, 'merge notes after Undo merge'), eq(v.plannedTexts, [], 'texts "Merge planned: …" after Undo merge'), zNotReadyIs(v, null, 'after Undo merge'),
      zFigIs(zFig(v, 't2'), { lines: [ZD2], fields: [['Cost Center', Z_REJ(BY), Z_CC]], caption: Z_CAP_PLANNED }, "t2's structure, back"),
      zFigIs(zFig(v, 't1'), { lines: [ZD1], fields: [['Name', Z_SEL(BY), Z_NAME]], caption: Z_CAP_SELECTED() }, "t1's structure") /* Task AA: CV-O2's caption rule (Name selected, the preview would save: no merge is left) */,
      eq(dec, ['', `Accepted by ${BY}`, `Rejected by ${BY}`], 'the decisions after Undo merge'),
      eq([v.active?.testid, v.active?.thing], ['structure-thing', 't1'], `the focused element after Undo merge (${JSON.stringify(v.active)})`),
      Array.isArray(acts) ? allF(eq(acts.length, 4, `the acts exported: ${JSON.stringify(acts).slice(0, 500)}`), zMergeAct(acts[0], w, 'act 1 (Merge)'), actIs(acts[1], /^decide$/, [Z_NAME, 'accept'], BY, wN, 'act 2 (Accept Name)'),
        actIs(acts[2], /^decide$/, [Z_CC, 'reject'], BY, wR, 'act 3 (Reject Cost Center)'), actIs(acts[3], /^clear/i, ['t1', 't2', ZR], BY, wU, 'act 4 (the Clear decision of the Merge)')) : 'the export has no acts',
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ28 (b): Undo merge with Your name empty: present and enabled, exported with the name "" (UAT-3 check 7; CV-O2)', async (s) => {
    const op = await zOpening(s); const { w } = await zMerged(s);
    await s.name(''); const v0 = await zView(s);
    const wU = await timed(() => zUndo(s, s.page.locator('[data-testid="merge-note"]'))); const v = await zView(s);
    const { acts } = await exportedActs(s);
    return allF(op, eq(v0.notes[0]?.undo?.map((u) => u.disabled), [false], 'Undo merge with Your name empty (present and enabled)'),
      zFig(v, 't2') ? true : "t2's block is not back after Undo merge",
      Array.isArray(acts) ? allF(eq(acts.length, 2, `the acts exported: ${JSON.stringify(acts).slice(0, 400)}`), zMergeAct(acts[0], w, 'act 1 (Merge)'), actIs(acts[1], /^clear/i, ['t1', 't2', ZR], '', wU, 'act 2 (the Clear decision of the Merge, the name "")')) : 'the export has no acts',
      eq(s.requests, [], 'request log'));
  });

  await scene('W-PRO8-Δ29: the structure, the dialog\'s choice, the reviews and Undo merge by keyboard, with names that carry each description and status (UAT-3 check 8; CV-O2)', async (s) => {
    const op = await zOpening(s);
    const order = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="things"] [data-testid="structure-thing"], [data-testid="things"] [data-testid="structure-field"], [data-testid="things"] button')].filter((e) => e.matches('[data-testid^="structure-"]') || (e.textContent || '').trim() === 'Merge with…').map((e) => `${e.closest('[data-testid="thing"]')?.dataset.thing}:${e.dataset.testid === 'structure-field' ? e.dataset.key : e.dataset.testid === 'structure-thing' ? 'structure-thing' : 'Merge with…'}`));
    const WANT6 = ['t1:structure-thing', `t1:${Z_NAME}`, 't1:Merge with…', 't2:structure-thing', `t2:${Z_CC}`, 't2:Merge with…'];
    // from the top of the page, Tab through it once, recording each focused element
    await s.page.evaluate(() => { window.scrollTo(0, 0); document.activeElement?.blur(); }); await s.page.locator('body').focus().catch(() => {});
    const sweep = await zTabTo(s, () => false, { max: 160 });
    // Task AA: "once": the trail ends where focus comes back to its first element (Tab wraps round a short page)
    { const k = (a) => JSON.stringify(a); const f0 = sweep.trail.findIndex(Boolean); const back = f0 < 0 ? -1 : sweep.trail.findIndex((a, i) => i > f0 && a && k(a) === k(sweep.trail[f0])); if (back > 0) sweep.trail.length = back; }
    const seen = sweep.trail.filter(Boolean).map((a) => `${a.thing}:${a.testid === 'structure-field' ? a.key : a.testid === 'structure-thing' ? 'structure-thing' : a.text === 'Merge with…' ? 'Merge with…' : '-'}`).filter((x) => WANT6.includes(x));
    const names = await Promise.all([zNamed(s, zT1(s), ZD1, 'structure-thing'), zNamed(s, zT1(s), Z_ARIA('Name', 'undecided', ZD1), 'structure-field'), zNamed(s, zT2(s), ZD2, 'structure-thing'), zNamed(s, zT2(s), Z_ARIA('Cost Center', 'undecided', ZD2), 'structure-field')]);
    // the field node Name, Enter
    await zT1(s).locator(`[data-testid="structure-field"][data-key="${Z_NAME}"]`).first().focus(); await s.page.keyboard.press('Enter'); await s.settle(); await s.page.waitForTimeout(200);
    const aN = await zFocusIs(s, zItemSel(Z_NAME)); const rN = (await zView(s)).items.find((x) => x.key === Z_NAME)?.review?.open;
    const toTitle = await zTabTo(s, (a) => a.inSummaryOf === 'item-review' && a.key === Z_NAME, { max: 12 });
    await s.page.keyboard.press('Enter'); await s.settle(); const rClosed = (await zView(s)).items.find((x) => x.key === Z_NAME)?.review?.open;
    await s.page.keyboard.press('Space'); await s.settle(); const rOpen = (await zView(s)).items.find((x) => x.key === Z_NAME)?.review?.open;
    // t2's Merge with…, Enter; a choice by Space; Escape
    await zT2(s).getByRole('button', { name: 'Merge with…', exact: true }).focus(); await s.page.keyboard.press('Enter'); await s.settle();
    const inDlg = await s.page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
    const toRadio = await zTabTo(s, (a) => a.dialog && a.radio === 't1', { max: 12 }); if (!toRadio.found) await zTabTo(s, (a) => a.dialog && a.radio === 't1', { max: 12, back: true });
    await s.page.keyboard.press('Space'); await s.settle(); const dE = await zDialog(s);
    await s.page.keyboard.press('Escape'); await s.settle(); const afterEsc = await s.page.evaluate(() => ({ dialogs: [...document.querySelectorAll('[role="dialog"]')].filter((d) => d.getClientRects().length).length, active: (document.activeElement?.textContent || '').trim(), thing: document.activeElement?.closest('[data-testid="thing"]')?.dataset.thing ?? null, notes: document.querySelectorAll('[data-testid="merge-note"]').length }));
    // Enter again, the choice, Tab to Merge, Enter
    const t0m = Date.now(); await s.page.keyboard.press('Enter'); await s.settle();
    const r2 = await zTabTo(s, (a) => a.dialog && a.radio === 't1', { max: 12 }); if (!r2.found) await zTabTo(s, (a) => a.dialog && a.radio === 't1', { max: 12, back: true });
    await s.page.keyboard.press('Space'); await s.settle();
    const toMerge = await zTabTo(s, (a) => a.dialog && a.tag === 'button' && a.text === 'Merge', { max: 12 });
    await s.page.keyboard.press('Enter'); await s.settle(); const wm = { t0: t0m, t1: Date.now() }; const vM = await zView(s);
    // the field node Cost Center in t1's structure (it precedes the note: Shift+Tab), Enter; Tab to its Accept, Enter
    const toCC = await zTabTo(s, (a) => a.testid === 'structure-field' && a.key === Z_CC && a.thing === 't1', { back: true, max: 40 });
    const ccName = await zNamed(s, zT1(s), Z_ARIA('Cost Center', 'undecided', ZD1), 'structure-field');
    await s.page.keyboard.press('Enter'); await s.settle(); await s.page.waitForTimeout(200); const aC = await zFocusIs(s, zItemSel(Z_CC)); const rC = (await zView(s)).items.find((x) => x.key === Z_CC)?.review?.open;
    const toAcc = await zTabTo(s, (a) => a.tag === 'button' && a.key === Z_CC && a.text === 'Accept', { max: 30 });
    const t0a = Date.now(); await s.page.keyboard.press('Enter'); await s.settle(); const wa = { t0: t0a, t1: Date.now() }; const vA = await zView(s);
    // Undo merge, by Tab or Shift+Tab
    let toUndo = await zTabTo(s, (a) => a.tag === 'button' && a.text === 'Undo merge', { max: 40 }); if (!toUndo.found) toUndo = await zTabTo(s, (a) => a.tag === 'button' && a.text === 'Undo merge', { max: 80, back: true });
    const t0u = Date.now(); await s.page.keyboard.press('Enter'); await s.settle(); const wu = { t0: t0u, t1: Date.now() }; const vU = await zView(s); const dec = await s.decisions();
    const { acts } = await exportedActs(s);
    return allF(op, eq([...order].sort(), [...WANT6].sort(), 'the four nodes and the two Merge with… on the page'), eq(seen, order, 'Tab reaches t1\'s and t2\'s thing nodes, Name, Cost Center and both Merge with…, each once, in document order'),
      eq(names, [true, true, true, true], 'the four nodes\' accessible names (W-PRO8-Δ24\'s)'),
      eq([aN.focused, rN], [true, true], `Enter on the field node Name: Name's review open and its item focused (${aN.active})`),
      eq(toTitle.found, true, `Tab from Name's item reaches its title (the review's summary): ${JSON.stringify(toTitle.trail.slice(-3))}`), eq([rClosed, rOpen], [false, true], 'Enter on the title closes the review; Space opens it again'),
      eq(inDlg, true, 'Enter on t2\'s Merge with…: the dialog open with focus inside it'), eq(dE?.effect, Z_EFFECT(ZD2, ZD1, ['Name', 'Cost Center']), 'the dialog\'s effect text after Space on t1\'s choice'),
      eq([afterEsc.dialogs, afterEsc.active, afterEsc.thing, afterEsc.notes], [0, 'Merge with…', 't2', 0], 'Escape: the dialog closed with no merge, focus on t2\'s Merge with…'),
      eq(toMerge.found, true, 'Tab reaches the dialog\'s Merge'), eq(vM.active?.testid, 'merge-note', `Enter on Merge: the merge made, the merge note focused (${JSON.stringify(vM.active)})`), zAfterMerge(vM, 'after the keyboard merge'),
      eq([toCC.found, ccName], [true, true], `Shift+Tab reaches the field node Cost Center in t1's structure, named ${JSON.stringify(Z_ARIA('Cost Center', 'undecided', ZD1))}`),
      eq([aC.focused, rC], [true, true], `Enter on it: Cost Center's review open and its item focused (${aC.active})`), eq(toAcc.found, true, 'Tab reaches Cost Center\'s Accept'),
      eq(vA.items.find((x) => x.key === Z_CC)?.decision, `Accepted by ${BY}`, 'Enter on Accept: Cost Center'), eq(zFig(vA, 't1')?.fields.find((x) => x.key === Z_CC)?.status, Z_SEL(BY), 'its node after Accept'),
      eq(toUndo.found, true, 'Tab or Shift+Tab reaches Undo merge'),
      eq([vU.mergeNotes, vU.active?.testid, vU.active?.thing], [0, 'structure-thing', 't1'], `Enter on Undo merge: no merge note, t1's thing node focused (${JSON.stringify(vU.active)})`),
      zFigIs(zFig(vU, 't2'), { lines: [ZD2], fields: [['Cost Center', Z_SEL(BY), Z_CC]], caption: Z_CAP_SELECTED() }, "after Undo merge: t2's structure") /* Task AA: CV-O2's caption rule (every field node selected, the preview would save: no merge is left), as W-PRO8-Δ27 (4) saves with the type open */, eq(dec, ['', '', `Accepted by ${BY}`], 'the decisions after Undo merge (Cost Center accepted, Name undecided)'),
      Array.isArray(acts) ? allF(eq(acts.length, 3, `the acts exported: ${JSON.stringify(acts).slice(0, 400)}`), zMergeAct(acts[0], wm, 'act 1 (Merge)'), actIs(acts[1], /^decide$/, [Z_CC, 'accept'], BY, wa, 'act 2 (Accept Cost Center)'), actIs(acts[2], /^clear/i, ['t1', 't2', ZR], BY, wu, 'act 3 (the Clear decision of the Merge)')) : 'the export has no acts',
      eq(s.requests, [], 'request log'));
  });

  await scene('W-PRO8-Δ30 (a): control: E-ACC-THING-ACT after Reject thing on the survivor (F3) keeps its own explanation, with no not-ready text (UAT-3; CV-O3)', async (s) => {
    const op = await zOpening(s); await zMergeT2(s, 'Merge'); await s.rejectThing('t1');
    const none = await s.saveNone(); const v = await zView(s); const n = v.notes[0]; const card = v.cards.find((c) => c.key === Z_ORG);
    return allF(op, none === null ? true : 'a download at the refused save',
      eq(n?.status, Z_ST_BOTH, 'the merge status'), eq(n?.rowsInView.filter((r) => r.check && zThingActRow(r.text)).length, 1, "the save check's row (E-ACC-THING-ACT, key —), in view on the merge note"),
      eq(n?.previewInView, [Z_PREVIEW], 'the preview note after it, in view'), eq(n?.notReadyAny ?? null, null, 'merge-not-ready on the note'), zNotReadyIs(v, null, 'the page'),
      eq([card?.outcome, card?.link], [Z_ELSEWHERE, 'Go to the merge'], "t1's card's answer 5"),
      eq([v.notice?.text, v.notice?.link], [MERGE_NOTICE, 'Go to the merge'], 'the notice (W-PRO8-Δ14\'s)'), eq(v.notice?.summaries, [], `the notice's details (none; no ${JSON.stringify(Z_DIAG_SUMMARY)})`), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ30 (b): control: E-ACC-THING-ACT on a merge whose items are all shown with a later reply keeps its own explanation (UAT-3; CV-O3)', async (s) => {
    const op = await zOpening(s); await zMergeT2(s, 'Merge');
    await s.paste(rd(W('minimal/proposal-things-mappings-first.txt'))); for (const k of KEYS) await s.accept(k);
    const none = await s.saveNone(); const v = await zView(s); const n = v.notes[0];
    return allF(op, none === null ? true : 'a download at the refused save', eq(v.notes.length, 1, 'merge notes'), eq(n?.sec, ZR, "the merge note in A's section"),
      eq(n?.status, 'Merge planned: these two proposed things will be one thing.', "A's merge status (no field about A's things is shown with A)"),
      eq(n?.rowsInView.filter((r) => r.check && zThingActRow(r.text)).length, 1, "the save check's row, in view on the merge note"), eq(n?.previewInView, [Z_PREVIEW], 'the preview note after it, in view'),
      zNotReadyIs(v, null, 'the page'), eq([v.notice?.text, v.notice?.link], [MERGE_NOTICE, 'Go to the merge'], 'the notice (W-PRO1-Δ21 (b)\'s)'), eq(v.notice?.summaries, [], "the notice's details (none)"), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ30 (c): control: E-ACC-UNCONFIRMED, with no merge, has no merge text (UAT-3; CV-O3)', async (s) => {
    await things8(s, rd(W('minimal/proposal-thing-ice.txt'))); await s.name(BY); for (const k of KEYS) await s.accept(k);
    const none = await s.saveNone(); const v = await zView(s);
    return allF(none === null ? true : 'a download at the refused save', zNotReadyIs(v, null, 'the page'), eq(v.plannedTexts, [], 'texts "Merge planned: …"'),
      (v.notice?.text || '').startsWith('Nothing was saved. th:at:Organization/Cost Center: ') && (v.notice?.text || '').endsWith('(E-ACC-UNCONFIRMED; its row is on the thing.)') ? true : `the notice: ${JSON.stringify(v.notice)}`,
      eq(v.notice?.summaries, [], "the notice's details (none)"), eq(s.requests, [], 'request log'));
  });

  // ----- Task AN: the registrar's decision round of 2026-12-20 (review/proposals/prop-008/m8/registrar-direction-2026-12-20b.md;
  // SDD-operator CV-O2, CV-O3 and RV-O1 as revised that day; scenes W-PRO8-Δ31 to Δ38 and W-PRO1-Δ38; UI-CONTRACT "The
  // registrar's decision round of 2026-12-20"), and one judge-local scene for Q-M8-7's confirmation placement, its replies
  // written here from the prompt the page builds (no fixture is issued for it: the orchestrator's settlement of the
  // addendum's question 3). Written by the judge (Claude, an agent) at the SDD orchestrator's direction, for Aaron Damiano,
  // registrar and product owner, from spec/sdd-operator.md and harness/UI-CONTRACT.md at prop-008 cb874f7 only. Texts exact
  // from §13 and CV-O3; locators from the contract's rows. -----
  const AN_D_CCT = 'the cost center an organization is charged to (Organization)', AN_D_ORG = 'an organizational unit (Organization)'; // CV-O2's readable thing, as §13 gives them
  const AN_OPEN_MERGE = (n, thing, survivor) => `Open after the merge: the previous SDD's acceptance by ${n} is about ${thing}, which the merge puts into ${survivor}. A carried mapping is saved only as it was, so Save SDD lists this item as open. It is included in the next Build prompt: decide it on a reply that covers it, or undo the merge to keep the carried acceptance.`;
  const AN_OPEN_SPLIT = (n, thing) => `Open after the split: the previous SDD's acceptance by ${n} is about ${thing}, and the split moves this field to a new thing. A carried mapping is saved only as it was, so Save SDD lists this item as open. It is included in the next Build prompt: decide it on a reply that covers it, or clear the split to keep the carried acceptance.`;
  const AN_CELL = (how) => [NOTHING, `The carried value is not saved after the ${how}: Save SDD lists it as open.`];
  const AN_OUT = 'If saved now, this attribute mapping is listed as open.';
  const AN_BLOCKED = (fields) => `This merge cannot be undone while the split that moved ${fields} stands. Clear decision on that split first, then Undo merge.`;
  const AN_PREV = JSON.parse(rd(W('minimal/sdd-things.jsonld')));
  const anPrevMapping = (key) => AN_PREV.mappings.find((m) => m.key === key);
  /** One item as the 2026-12-20 rows read it (the first rendered item with the key): `data-reopened`, its decision text and
   *  quoted parts, each `Selected for saving` cell [value, source], its outcome outside its details, its controls, the block
   *  it is in, its text, and every rendered field node with its key (status, accessible name, the figure's caption). */
  const anItem = (s, key) => s.page.evaluate((k) => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const T = (e) => (e ? norm(e.textContent) : null);
    const rendered = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const it = [...document.querySelectorAll('[data-testid="item"]')].filter((e) => e.dataset.key === k).find(rendered); if (!it) return null;
    const d = it.querySelector('[data-testid="decision"]'); const det = it.querySelector('[data-testid="item-details"]');
    const o = [...it.querySelectorAll('[data-testid="item-outcome"]')].find((x) => !(det && det.contains(x)));
    const OUT = ['outcome-head', 'blocked-cause', 'recovery', 'related-blocks', 'outcome-message', 'refusal-hint', 'preview-note'];
    const ctl = (nm) => { const bs = [...it.querySelectorAll('[data-testid="controls"] button')].filter((b) => T(b) === nm); return !bs.length ? 'absent' : bs.every((b) => b.disabled) ? 'disabled' : bs.every((b) => !b.disabled) ? 'enabled' : 'mixed'; };
    const b = it.closest('[data-testid="thing"]');
    const fields = [...document.querySelectorAll('[data-testid="structure-field"]')].filter((f) => f.dataset.key === k && rendered(f)).map((f) => { const fig = f.closest('[data-testid="structure"]');
      return { status: T(f.querySelector('[data-testid="structure-field-status"]')), aria: f.getAttribute('aria-label'), thing: f.closest('[data-testid="thing"]')?.dataset.thing ?? null, caption: fig ? T(fig.querySelector('[data-testid="structure-caption"]')) : null }; });
    return { reopened: it.getAttribute('data-reopened'), dec: T(d), quoted: d ? [...d.querySelectorAll('[data-quoted]')].map(T) : [],
      cells: [...it.querySelectorAll('[data-testid="value-row"]')].map((tr) => { const td = tr.querySelector('td[data-column="selected"]'); return td ? [T(td.querySelector('[data-testid="value"]')), T(td.querySelector('[data-testid="value-source"]'))] : null; }),
      outcome: o ? { seq: [...o.querySelectorAll('[data-testid]')].map((e) => e.dataset.testid).filter((t) => OUT.includes(t)), head: T(o.querySelector('[data-testid="outcome-head"]')), note: T(o.querySelector('[data-testid="preview-note"]')) } : null,
      accept: ctl('Accept'), reject: ctl('Reject'), thing: b?.dataset.thing ?? null, splitFrom: b?.getAttribute('data-split-from') ?? null, report: it.closest('[data-testid="reply"]')?.dataset.report ?? null,
      text: T(it), fields };
  }, key);
  /** Save SDD, whether or not a download comes (within 2 s): the download as `s.save()` gives it, else null. */
  async function anSave(s) {
    const got = []; const h = (d) => got.push(d); s.page.on('download', h);
    await s.page.getByRole('button', { name: 'Save SDD', exact: true }).click(); await s.settle();
    for (let i = 0; i < 20 && !got.length; i++) await s.page.waitForTimeout(100);
    s.page.off('download', h); if (!got.length) return null;
    const bytes = readFileSync(await got[0].path()); let json = null; try { json = JSON.parse(bytes.toString('utf8')); } catch { /* judged by the caller */ }
    return { name: got[0].suggestedFilename(), bytes, json };
  }
  /** Split… on `block`, check `keys` in the contract's dialog (data-testid="dialog-split", checkboxes named by key), Split.
   *  Returns the checkboxes' names; a page without the dialog stops the scene and says so. */
  async function anSplit(s, block, keys) {
    await block.first().getByRole('button', { name: 'Split…', exact: true }).click(); await s.settle();
    const d = s.page.locator('[role="dialog"][data-testid="dialog-split"]');
    if (!(await d.count())) { const any = await s.page.getByRole('dialog').count(); if (any) await s.page.keyboard.press('Escape'); throw new Error(`Split… opened ${any ? 'a dialog without data-testid="dialog-split"' : 'no dialog'}`); }
    const boxes = await d.first().locator('input[type="checkbox"]').evaluateAll((xs) => xs.map((x) => x.getAttribute('aria-label') || x.labels?.[0]?.textContent?.trim() || null));
    for (const k of keys) await d.first().getByRole('checkbox', { name: k, exact: true }).check();
    await d.first().getByRole('button', { name: 'Split', exact: true }).click(); await s.settle();
    return boxes;
  }
  /** The authoritative Split from `from` blocks on the page (any section, or none), each with its items. */
  const anSplits = (s, from) => s.page.evaluate((from) => {
    const rendered = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    return [...document.querySelectorAll('[data-testid="thing"]')].filter((b) => b.getAttribute('data-split-from') === from && !b.hasAttribute('data-split-elsewhere') && rendered(b))
      .map((b) => ({ report: b.closest('[data-testid="reply"]')?.dataset.report ?? null, heading: (b.querySelector('[data-testid="split-from"]')?.textContent || '').replace(/\s+/g, ' ').trim(),
        items: [...b.querySelectorAll('[data-testid="item"]')].filter((i) => i.closest('[data-testid="thing"]') === b).map((i) => i.dataset.key) }));
  }, from);
  /** P-Q1 as the contract reads it, on each rendered merge note: Undo merge (`disabled` attribute, aria-describedby naming
   *  undo-merge-blocked), the effect line, the blocked text (without its link), its quoted parts, its link, and whether the
   *  blocked text follows the effect line. */
  const anUndo = (s) => s.page.evaluate(() => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const T = (e) => (e ? norm(e.textContent) : null);
    const rendered = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    return [...document.querySelectorAll('[data-testid="merge-note"]')].filter(rendered).map((n) => {
      const u = [...n.querySelectorAll('button')].filter((x) => T(x) === 'Undo merge'); const eff = n.querySelector('[data-testid="effect"][data-for="undo-merge"]');
      const bl = n.querySelector('[data-testid="undo-merge-blocked"]'); const link = n.querySelector('[data-testid="undo-merge-blocked-link"]');
      let text = null; if (bl) { const c = bl.cloneNode(true); c.querySelectorAll('[data-testid="undo-merge-blocked-link"]').forEach((x) => x.remove()); text = norm(c.textContent); }
      const desc = u[0] ? (u[0].getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)).filter(Boolean) : [];
      return { report: n.closest('[data-testid="reply"]')?.dataset.report ?? null, thing: n.closest('[data-testid="thing"]')?.dataset.thing ?? null,
        undo: u.map((x) => ({ disabledAttr: x.hasAttribute('disabled'), disabled: x.disabled })), effect: T(eff), blocked: text, blockedShown: rendered(bl),
        quoted: bl ? [...bl.querySelectorAll('[data-quoted]')].filter((q) => !q.closest('[data-testid="undo-merge-blocked-link"]')).map(T) : [],
        link: T(link), afterEffect: !!(bl && eff && (eff.compareDocumentPosition(bl) & Node.DOCUMENT_POSITION_FOLLOWING)),
        describedByBlocked: desc.some((e) => e.matches('[data-testid="undo-merge-blocked"]')), describedTexts: desc.map(T) };
    });
  });
  const anBody = (s, t) => s.page.evaluate((t) => document.body.textContent.replace(/\s+/g, ' ').includes(t), t);
  /** The acts as [kind, key, decision] (Reconsider and Clear decision by their kind alone). */
  const anActs = (X) => X.map((a) => (/^reconsider$/i.test(String(a.act)) ? ['reconsider', a.key] : /^clear/i.test(String(a.act)) ? ['clear', a.key ?? null] : [a.act, a.key ?? null, a.decision ?? null]));
  /** C-S3 by the CLI (a black box): the prompt for `keys` over minimal/skeleton.jsonld and minimal/inventory.jsonld, `--previous prev`. */
  function anCliPrompt(keys, prev) {
    const dir = mkdtempSync(join(tmpdir(), 'h-o1-an-')); writeFileSync(join(dir, 'keys.json'), JSON.stringify(keys));
    const p = spawnSync(process.execPath, [join(ROOT, 'src/cli/sdd.mjs'), 'prompt', W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), '--keys', join(dir, 'keys.json'), '--previous', W(prev), '--out-dir', join(dir, 'p')], { cwd: ROOT, encoding: 'utf8' });
    if (p.status !== 0) throw new Error(`harness: C-S3 exited ${p.status}: ${p.stderr.slice(0, 300)}`);
    const out = readdirSync(join(dir, 'p')).filter((f) => /^prompt-.*\.txt$/.test(f));
    if (out.length !== 1) throw new Error(`harness: C-S3 wrote ${out.length} prompts: ${out.join(', ')}`);
    return readFileSync(join(dir, 'p', out[0]));
  }

  // W-PRO8-Δ31 and Δ32's opening (W-PRO8-Δ19's): the previous SDD, the v2 schema, Reconsider ot:Organization and Name, the
  // batch, reply A.
  const AN_A = repSha('minimal/check-report-org-name-cc-known-a.jsonld');
  async function an31(s) {
    await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const changed = await s.shows('Changed (1)'); await s.name(BY);
    const wr1 = await timed(() => s.reconsider(ORG)); const wr2 = await timed(() => s.reconsider(NAME));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-org-name-cc-known-a.txt'))); const st = await s.status();
    const oA = await blockView(s, AN_A, ORG), kA = await blockView(s, AN_A, CCT);
    const opening = allF(eq(changed, true, 'the plan reads Changed (1)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-org-name-cc-known.txt')), 'clipboard vs minimal/prompt-org-name-cc-known.txt'),
      eq(st, VALIDATED, 'status after A'), eq([oA.count, oA.known, oA.items], [1, true, [ORG]], 'A\'s known block ot:Organization holding ot:Organization'),
      eq([kA.count, kA.known, [...(kA.items || [])].sort()], [1, true, [CC, NAME].sort()], 'A\'s known block th:at:Organization/Cost Center holding Name and Cost Center'));
    return { opening, wr1, wr2 };
  }
  await scene('W-PRO8-Δ31: Reject thing keeps an acceptance that puts the attribute about another thing (Q-M8-6, option C, state 1; CV-O2 "Reject thing follows what would be saved")', async (s) => {
    const { opening, wr1, wr2 } = await an31(s); if (opening !== true) return `the scene's state was not reached: ${opening}`;
    const wN = await timedAccept(s, NAME); const nDec = await s.decision(NAME);
    const w = await timed(() => blockClick(s, blockIn(s, AN_A, ORG), 'Reject thing'));
    const decs = [await decOf(s, ORG), await decOf(s, NAME), await decOf(s, CC)]; const stale = (await thingsView(s)).stale;
    const { acts } = await exportedActs(s); const X = acts || [];
    const saved = await anSave(s); const j = saved?.json || {}; const nm = (j.mappings || []).find((m) => m.key === NAME);
    return allF(eq(nDec, `Accepted by ${BY}`, 'Name after Accept (on A, about th:at:Organization/Cost Center)'),
      eq(decs[0], `Rejected by ${BY}`, 'ot:Organization after Reject thing on A\'s known block ot:Organization ((a): A gives the known thing as its referent)'),
      eq(decs[1], `Accepted by ${BY}`, 'Name after Reject thing on ot:Organization (a save made now writes it about th:at:Organization/Cost Center, so (b) does not reach it)'),
      eq(decs[2], '', 'Cost Center after Reject thing (undecided)'), eq(stale, [], 'the stale-prompts text after Reject thing'),
      acts ? true : 'the export has no acts', eq(anActs(X.slice(0, 3)), [['reconsider', ORG], ['reconsider', NAME], ['decide', NAME, 'accept']], 'the acts: the two Reconsiders and the Accept of Name'),
      actIs(X[0], /^reconsider$/i, [ORG], BY, wr1, 'act 1'), actIs(X[1], /^reconsider$/i, [NAME], BY, wr2, 'act 2'), actIs(X[2], /^decide$/, [NAME, AN_A], BY, wN, 'act 3'),
      eq(anActs(X.slice(3)), [['decide', ORG, 'reject']], 'the acts after the Accept of Name: exactly one, the Reject of ot:Organization'), X[3] ? actIs(X[3], /^decide$/, [ORG], BY, w, 'act 4') : true,
      saved ? true : 'Save SDD: nothing was downloaded', !saved ? true : savedName(saved),
      !saved ? true : nm ? allF(eq(nm.about, CCT, 'the saved Name: about'), eq(nm.provenance, provOf('minimal/check-report-org-name-cc-known-a.jsonld'), 'the saved Name: provenance (A\'s)'),
        eq([nm.acceptance?.decision, nm.acceptance?.by], ['accepted', BY], 'the saved Name: the Accept\'s decision and name'), inWin(nm.acceptance?.at, wN) ? true : `the saved Name: acceptance.at ${nm.acceptance?.at} is not the Accept's click`) : `the saved mappings hold no mapping for Name: ${JSON.stringify((j.mappings || []).map((m) => m.key))}`,
      !saved ? true : [ORG, CC].every((k) => (j.open || []).includes(k)) ? true : `the saved open does not hold ot:Organization and Cost Center: ${JSON.stringify(j.open)}`,
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ32: Reject thing reaches a carried attribute that a reply proposes about another thing; what the E-ACC-ABOUT hint says it decides, it decides (Q-M8-6, option C, state 2; CV-O2, CV-O3)', async (s) => {
    const { opening } = await an31(s); if (opening !== true) return `the scene's state was not reached: ${opening}`;
    // (a)
    const n0 = await anItem(s, NAME); const kA = await blockView(s, AN_A, CCT);
    await s.reject(ORG); const none = await anSave(s); const rowsA = await itemRows(s, NAME);
    const partA = allF(eq(n0?.dec, RECONSIDERING(BY), '(a) Name after the paste of A'), (kA.items || []).includes(NAME) ? true : `(a) Name is not in A's known block th:at:Organization/Cost Center: ${JSON.stringify(kA.items)}`,
      none === null ? true : `(a) a download (${none?.name}) at Save SDD though Name's carried record, about ot:Organization, is written with the rejected type`, aboutOn(rowsA, NAME, '(a) after the refused save'));
    // (b)
    const wc = await timed(() => s.clear(ORG));
    const w = await timed(() => blockClick(s, blockIn(s, AN_A, ORG), 'Reject thing'));
    const decs = [await decOf(s, ORG), await decOf(s, NAME), await decOf(s, CC)];
    const { acts } = await exportedActs(s); const X = acts || []; const ci = X.findIndex((a) => /^clear/i.test(String(a.act)) && a.key === ORG); const after = ci >= 0 ? X.slice(ci + 1) : [];
    const rowsB = await itemRows(s, NAME);
    return allF(partA, eq(decs, [`Rejected by ${BY}`, `Rejected by ${BY}`, ''], '(b) after Clear decision on ot:Organization and Reject thing on A\'s known block ot:Organization: ot:Organization, Name (its carried record is about ot:Organization; covered, so rejected) and Cost Center (undecided)'),
      acts ? true : '(b) the export has no acts', ci >= 0 ? true : `(b) no Clear decision of ot:Organization among the acts: ${JSON.stringify(anActs(X))}`, ci >= 0 && inWin(X[ci].at, wc) ? true : '(b) the Clear decision\'s time',
      eq(anActs(after), [['decide', NAME, 'reject'], ['decide', ORG, 'reject']], '(b) the acts after the Clear decision: exactly two, in key order'),
      after.every((a) => a.by === BY && inWin(a.at, w)) ? true : `(b) an act not by ${BY} at the Reject thing click: ${JSON.stringify(after.map((a) => [a.by, a.at]))}`,
      eq(rowsB.rows.filter((r) => r.check).map((r) => r.text), [], '(b) rows of the save check on Name'), eq(s.requests, [], 'request log'));
  });

  // W-PRO8-Δ33, Δ34 and Δ36's opening: the previous SDD, the minimal schema, Reconsider Cost Center, the batch, the reply.
  const AN_CR = repSha('minimal/check-report-cost-center.jsonld');
  async function an33(s, { merge = true } = {}) {
    await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization.json'));
    const d0 = await s.decisions(); await s.name(BY);
    const wr = await timed(() => s.reconsider(CC));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-cost-center.txt'))); const st = await s.status(); const secs = await replySections(s);
    const k = await blockView(s, AN_CR, CCT); const ccDec = await s.decision(CC);
    const opening = [eq(d0, KEYS.map(() => `Accepted by ${BY}`), 'the 3 items (carried)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-cost-center.txt')), 'clipboard vs minimal/prompt-cost-center.txt'),
      eq(st, VALIDATED, 'status'), eq(secs.map((x) => x.report), [AN_CR], 'the reply\'s section'), eq([k.count, k.known, k.items], [1, true, [CC]], 'its known block th:at:Organization/Cost Center holding Cost Center'),
      eq(ccDec, RECONSIDERING(BY), 'Cost Center (the Reconsidering text)')];
    if (!merge) return { wr, opening: allF(...opening) };
    const wm = await timed(() => zMergeVia(s, blockIn(s, AN_CR, CCT), null, { thing: ORG, known: true }, 'Merge'));
    const o = await blockView(s, AN_CR, ORG), k2 = await blockView(s, AN_CR, CCT);
    opening.push(eq([o.count, o.known], [1, true], 'after the merge: the known block ot:Organization in this section (rule (1); the authoritative block)'),
      (o.items || []).includes(CC) ? true : `after the merge: Cost Center is not in the known block ot:Organization: ${JSON.stringify(o.items)}`, eq(o.mergeNotes?.length, 1, 'after the merge: the merge note on it'), eq(k2.count, 0, 'after the merge: the block th:at:Organization/Cost Center'));
    return { wr, wm, o, opening: allF(...opening) };
  }
  await scene('W-PRO8-Δ33 (a): a carried mapping that a merge leaves open is said to be open: text, cells, node, outcome, Accept and Reject; the save writes it open (Q-M8-13, option A; CV-O2, CV-O3 "A carried item that a merge or split reopens")', async (s) => {
    const { o, opening } = await an33(s); if (opening !== true) return `the scene's state was not reached: ${opening}`;
    const it = await anItem(s, CC); const nm = await decOf(s, NAME); const stale = (await thingsView(s)).stale;
    const saved = await anSave(s); const j = saved?.json || {};
    const ms = j.mappings || []; const byKey = (k) => ms.find((m) => m.key === k);
    return allF(eq(o.mergeNotes?.[0]?.text, SAVED_AS(CCT, ORG, ORG), 'the merge\'s details: the note\'s text (both things carried)'),
      it ? true : 'Cost Center: no item shown',
      eq(it?.dec, AN_OPEN_MERGE(BY, AN_D_CCT, AN_D_ORG), 'Cost Center\'s decision text'),
      [BY, 'the cost center an organization is charged to', 'an organizational unit', 'Organization'].every((q) => (it?.quoted || []).includes(q)) ? true : `Cost Center's decision text: {name}, a label or a class is not a quoted element: ${JSON.stringify(it?.quoted)}`,
      eq(it?.reopened ?? null, 'merge', 'Cost Center\'s data-reopened'),
      (it?.cells || []).length ? eq(it.cells, it.cells.map(() => AN_CELL('merge')), 'Cost Center\'s Selected for saving cells') : 'Cost Center has no value-row',
      (it?.fields || []).length ? eq(it.fields.map((f) => f.status), it.fields.map(() => 'open after the merge'), 'Cost Center\'s field node status') : 'Cost Center has no field node',
      (it?.fields || []).every((f) => (f.aria || '').startsWith('Cost Center: open after the merge. Describes ')) ? true : `Cost Center's field node: aria-label ${JSON.stringify((it?.fields || []).map((f) => f.aria))}`,
      eq((it?.fields || []).map((f) => f.caption), (it?.fields || []).map(() => Z_CAP_PLANNED), 'the caption of the structure holding Cost Center'),
      eq(it?.outcome, { seq: ['outcome-head', 'preview-note'], head: AN_OUT, note: PREVIEW_NOTE() }, 'Cost Center\'s outcome, outside its details'),
      eq([it?.accept, it?.reject], ['enabled', 'enabled'], 'Accept and Reject on Cost Center (present and enabled: the reply covers it)'),
      eq(nm, `Accepted by ${BY}`, 'Name, about the survivor'), eq(stale, [], 'the stale-prompts text (the prompt includes Cost Center)'),
      /\bAccepted by\b|Selected in this session/.test(it?.text || '') ? `a text of Cost Center's item says it is accepted or selected: ${JSON.stringify(it?.text).slice(0, 300)}` : true,
      saved ? true : 'Save SDD: nothing was downloaded', !saved ? true : eq(j.open, [CC], 'the saved open'),
      !saved ? true : eq(ms.map((m) => m.key).sort(), [NAME, ORG].sort(), 'the saved mappings (ot:Organization and Name, none for Cost Center)'),
      !saved ? true : eq([canon(byKey(ORG) ?? null), canon(byKey(NAME) ?? null)], [canon(anPrevMapping(ORG)), canon(anPrevMapping(NAME))], 'the saved ot:Organization and Name, byte-identical to minimal/sdd-things.jsonld\'s'),
      !saved ? true : (j.retiredThings || []).some((t) => t.key === CCT && t.mergedInto === ORG) ? true : `the saved retiredThings: ${JSON.stringify(j.retiredThings)}`,
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ33 (b): Undo merge restores the reopened item\'s carried status (Q-M8-13, option A; CV-O3)', async (s) => {
    const { wr, wm, opening } = await an33(s); if (opening !== true) return `the scene's state was not reached: ${opening}`;
    const wu = await timed(() => zUndo(s, s.page.locator('[data-testid="merge-note"]')));
    const it = await anItem(s, CC); const { acts } = await exportedActs(s); const X = acts || [];
    return allF(eq(it?.dec, RECONSIDERING(BY), 'Cost Center after Undo merge'), eq(it?.reopened ?? null, null, 'Cost Center\'s data-reopened after Undo merge'),
      (it?.cells || []).length ? eq(it.cells.map((c) => c?.[1]), it.cells.map(() => CARRIED_SRC), 'Cost Center\'s Selected for saving cells: the carried value\'s source') : 'Cost Center has no value-row',
      (it?.cells || []).every((c) => c && c[0] && c[0] !== NOTHING) ? true : `Cost Center's Selected for saving cells do not hold the carried value: ${JSON.stringify(it?.cells)}`,
      (it?.fields || []).length ? eq(it.fields.map((f) => f.status), it.fields.map(() => Z_CARRIED_RECON), 'Cost Center\'s field node status') : 'Cost Center has no field node',
      eq(it?.outcome ?? null, null, 'Cost Center\'s outcome'),
      acts ? true : 'the export has no acts', eq(anActs(X).map((a) => a[0]), ['reconsider', 'merge', 'clear'], 'the acts: the Reconsider of Cost Center, the Merge and its Clear decision'),
      actIs(X[0], /^reconsider$/i, [CC], BY, wr, 'act 1'), actIs(X[1], /^merge$/i, [CCT, ORG], BY, wm, 'act 2'), actIs(X[2], /^clear/i, [CCT, ORG], BY, wu, 'act 3'),
      eq(X.slice(1).filter((a) => a.key === CC).length, 0, 'acts on Cost Center after the Reconsider'), eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ33 (c): a decision made while reopened is kept by Undo merge (Q-M8-13, option A; CV-O3)', async (s) => {
    const { opening } = await an33(s); if (opening !== true) return `the scene's state was not reached: ${opening}`;
    await s.accept(CC); const d1 = await s.decision(CC); const open1 = await anBody(s, 'Open after the merge:');
    await zUndo(s, s.page.locator('[data-testid="merge-note"]')); const d2 = await s.decision(CC);
    return allF(eq(d1, `Accepted by ${BY}`, 'Cost Center after Accept'), eq(open1, false, 'a text "Open after the merge: …" on the page after the Accept'),
      eq(d2, `Accepted by ${BY}`, 'Cost Center after Undo merge'), eq(s.requests, [], 'request log'));
  });
  // W-PRO8-Δ34 was restated on 2026-12-20 (second settlement, S1, option A): its scenes are in the Task AO block below
  await scene('W-PRO8-Δ35 (a): Undo merge waits for the split that depends on it: present and disabled, with the text and Go to the split (P-Q1; CV-O2)', async (s) => {
    const op = await zOpening(s); if (op !== true) return `the scene's state was not reached: ${op}`;
    const wm = await timed(() => zMergeT2(s, 'Merge'));
    let boxes = null; const wsp = await timed(async () => { boxes = await anSplit(s, zT1(s), [Z_CC]); });
    const sp = await anSplits(s, 't1'); const u = await anUndo(s); const d0 = await s.decisions(); const t1a = await blockView(s, ZR, 't1');
    const shown = allF(eq([...(boxes || [])].sort(), [Z_CC, Z_NAME].sort(), 'the Split dialog lists Name and Cost Center'),
      eq(sp.map((x) => [x.heading, x.items]), [['Split from t1', [Z_CC]]], 'after the split: a block Split from t1 holding Cost Center'), eq(u.length, 1, 'merge notes'));
    if (shown !== true) return `the scene's state was not reached: ${shown}`;
    const n = u[0];
    const disabledPart = allF(eq(n.undo.map((x) => x.disabledAttr), [true], 'Undo merge: present and disabled (the disabled attribute)'),
      eq(n.effect, Z_UNDO_EFFECT, 'Undo merge\'s effect line, unchanged'),
      eq(n.blocked, AN_BLOCKED('Cost Center'), 'the text after the effect line (undo-merge-blocked)'), eq(n.afterEffect, true, 'undo-merge-blocked follows the effect line'),
      n.quoted.includes('Cost Center') ? true : `the field's name is not a quoted element: ${JSON.stringify(n.quoted)}`, eq(n.link, 'Go to the split', 'the link (undo-merge-blocked-link)'),
      eq(n.describedByBlocked, true, `Undo merge's aria-describedby names undo-merge-blocked (${JSON.stringify(n.describedTexts)})`));
    await tryClick(s.page.locator('[data-testid="merge-note"]').getByRole('button', { name: 'Undo merge', exact: true })); await s.settle();
    const u1 = await anUndo(s); const sp1 = await anSplits(s, 't1'); const d1 = await s.decisions();
    const x1 = await exportedActs(s); const X1 = x1.acts || [];
    const place = await goVia(s, '[data-testid="merge-note"] [data-testid="undo-merge-blocked-link"]', '[data-testid="thing"][data-split-from="t1"]:not([data-split-elsewhere])');
    const spl = s.page.locator('[data-testid="thing"][data-split-from="t1"]:not([data-split-elsewhere])');
    const wcs = (await spl.count()) ? await timed(() => blockClick(s, spl, 'Clear decision')) : null;
    const t1b = await blockView(s, ZR, 't1'); const u2 = await anUndo(s);
    // a page whose Undo merge was not disabled has undone the merge at the click above: nothing is left to undo
    const wu = u2.length ? await timed(() => zUndo(s, s.page.locator('[data-testid="merge-note"]'))) : null;
    const t1c = await blockView(s, ZR, 't1'), t2c = await blockView(s, ZR, 't2');
    const { acts } = await exportedActs(s); const X = acts || [];
    return allF(disabledPart, eq([u1.length, u1[0]?.undo.map((x) => x.disabledAttr)], [1, [true]], 'after the click on the disabled Undo merge: the merge note and its disabled Undo merge'),
      eq(sp1, sp, 'after the click: the Split from t1 block'), eq(d1, d0, 'after the click: the decisions'),
      x1.acts ? true : 'the export has no acts', eq(anActs(X1).map((a) => a[0]), ['merge', 'split'], 'the acts before Go to the split: exactly the Merge and the Split'),
      X1[0] ? zMergeAct(X1[0], wm, 'act 1 (Merge)') : true, X1[1] ? actIs(X1[1], /^split$/i, ['t1', Z_CC], BY, wsp, 'act 2 (Split)') : true,
      eq([place.focused, place.inView], [true, true], `Go to the split: the Split from t1 block focused and in view (${place.active})`),
      wcs ? true : 'no Split from t1 block to clear',
      (t1b.items || []).includes(Z_CC) ? true : `after Clear decision on the split: Cost Center is not in t1's block: ${JSON.stringify(t1b.items)}`,
      eq(u2.map((x) => [x.undo.map((y) => y.disabledAttr), x.blocked, x.link]), [[[false], null, null]], 'after Clear decision on the split: Undo merge enabled, no text and no link'),
      eq(t2c.items, [Z_CC], 'after Undo merge: t2\'s block is back, holding Cost Center'),
      (t1c.items || []).includes(Z_NAME) && !(t1c.items || []).includes(Z_CC) ? true : `after Undo merge: t1's block holds ${JSON.stringify(t1c.items)}`,
      acts ? true : 'the export has no acts', eq(anActs(X).map((a) => a[0]), ['merge', 'split', 'clear', 'clear'], 'the acts: the Merge, the Split, the Split\'s Clear decision and the Merge\'s Clear decision'),
      wu ? true : 'after Clear decision on the split: no merge note to Undo merge on',
      X[2] && wcs ? actIs(X[2], /^clear/i, ['t1'], BY, wcs, 'act 3 (the Split\'s Clear decision)') : true, X[3] && wu ? actIs(X[3], /^clear/i, ['t1', 't2', ZR], BY, wu, 'act 4 (the Merge\'s Clear decision)') : true,
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ35 (b): the control: a split that does not depend on the merge leaves Undo merge enabled (P-Q1; CV-O2)', async (s) => {
    const op = await zOpening(s); if (op !== true) return `the scene's state was not reached: ${op}`;
    await zMergeT2(s, 'Merge'); await anSplit(s, zT1(s), [Z_NAME]);
    const sp = await anSplits(s, 't1'); const u = await anUndo(s); const txt = await anBody(s, 'This merge cannot be undone');
    await zUndo(s, s.page.locator('[data-testid="merge-note"]'));
    const t2 = await blockView(s, ZR, 't2'); const sp2 = await anSplits(s, 't1');
    return allF(eq(sp.map((x) => [x.heading, x.items]), [['Split from t1', [Z_NAME]]], 'after the split: a block Split from t1 holding Name'),
      eq(u.map((n) => n.undo.map((x) => x.disabledAttr)), [[false]], 'Undo merge (present and enabled)'), eq(txt, false, 'a text "This merge cannot be undone …" on the page'),
      eq(t2.items, [Z_CC], 'after Undo merge: t2\'s block is back, holding Cost Center'), eq(sp2.map((x) => x.items), [[Z_NAME]], 'after Undo merge: the Split from t1 block still holds Name'),
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ36: the Relation chooser while a reconsidered type waits for a reply gives the domain side the save writes (Q-M8-4, option A; CV-O2, SDD R-S35, R-S42)', async (s) => {
    const { opening } = await an33(s, { merge: false }); if (opening !== true) return `the scene's state was not reached: ${opening}`;
    const c0 = await chooser(s, CC); const o0 = await s.decision(ORG);
    if (!c0) return `Cost Center has no Relation chooser (the scene: "Cost Center … has the Relation chooser")`;
    await s.reconsider(ORG); const o1 = await s.decision(ORG); const stale = (await thingsView(s)).stale; const c1 = await chooser(s, CC);
    const g = (c) => (c?.groups || []).map((x) => ({ label: x.label, options: x.options }));
    const first = (c1?.groups || []).find((x) => x.options.length)?.options[0] || null;
    if (first) await s.choose(CC, first.value);
    const c2a = await chooser(s, CC); await s.keep(ORG); const c2 = await chooser(s, CC); const cleared = await anBody(s, REL_CLEARED(CC));
    return allF(eq(o0, `Accepted by ${BY}`, 'ot:Organization before Reconsider (carried)'), eq(o1, RECONSIDERING(BY), 'ot:Organization after Reconsider'), eq(stale, [STALE], 'the stale-prompts text after Reconsider of ot:Organization'),
      eq(g(c1), g(c0), 'Cost Center\'s chooser after Reconsider of ot:Organization: the options, groups and headings (with their counts) recorded before'),
      first ? true : 'the chooser has no option in any group', eq(c2a?.value, first?.value, 'the choice made'),
      eq(c2?.value, first?.value, 'the choice after Keep as carried on ot:Organization'), eq(cleared, false, `the text ${JSON.stringify(REL_CLEARED(CC))}`), eq(s.requests, [], 'request log'));
  });
  const AN_N = repSha('minimal/check-report-org-cc-new.jsonld'), AN_K = repSha('minimal/check-report-org-cc-known.jsonld');
  for (const on of ['N', 'K']) {
    await scene(`W-PRO8-Δ37 (${on === 'N' ? 'a' : 'b'}): a known survivor of merges made in two sections offers its acts in both; Reject thing on ${on}'s known block (Q-M8-7, option A, the acts; CV-O2)`, async (s) => {
      const hN = AN_N.slice(0, 8), hK = AN_K.slice(0, 8);
      await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
      const changed = await s.shows('Changed (1)'); await s.name(BY); await s.reconsider(ORG);
      await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
      await s.paste(rd(W('minimal/proposal-org-cc-new.txt'))); const stN = await s.status();
      const tN0 = await blockView(s, AN_N, 't1'), oN0 = await blockView(s, AN_N, ORG);
      await zMergeVia(s, blockIn(s, AN_N, 't1'), null, { thing: ORG, known: true }, 'Merge');
      const oN1 = await blockView(s, AN_N, ORG), tN1 = await blockView(s, AN_N, 't1');
      await s.page.waitForTimeout(1100); await s.paste(rd(W('minimal/proposal-org-cc-known.txt'))); const stK = await s.status(); const secs = await replySections(s);
      const oK0 = await blockView(s, AN_K, ORG), kK0 = await blockView(s, AN_K, CCT);
      const acts0 = (b) => (b.buttons || []).filter((x) => ['Merge with…', 'Split…', 'Reject thing'].includes(x));
      await zMergeVia(s, blockIn(s, AN_K, CCT), null, { thing: ORG, known: true }, 'Merge');
      const oK = await blockView(s, AN_K, ORG), kK = await blockView(s, AN_K, CCT), oN = await blockView(s, AN_N, ORG);
      const ctls = {}; for (const [r, x] of [['N', AN_N], ['K', AN_K]]) for (const b of ['Merge with…', 'Reject thing', 'Confirm assessed']) ctls[`${r} ${b}`] = await ctlOf(s, b, blockIn(s, x, ORG).first());
      const state = allF(eq(changed, true, 'the plan reads Changed (1)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-org-cc-known.txt')), 'clipboard vs minimal/prompt-org-cc-known.txt'), eq(stN, VALIDATED, 'status after N'),
        eq([tN0.items, oN0.items], [[CC], [ORG]], 'N\'s section: t1\'s block (Cost Center) and the known block ot:Organization'),
        eq(oN1.mergeNotes?.map((m) => m.clear), [true], 'merge 1 on N\'s known block ot:Organization, with Undo merge'), eq(tN1.count, 0, 'after merge 1: t1\'s block'),
        eq(stK, VALIDATED, 'status after K'), eq(secs.map((x) => x.report), [AN_N, AN_K], 'the sections are N\'s, then K\'s'),
        eq([oK0.items, oK0.from?.text, oK0.go], [[ORG], MERGED_FROM('t1', hN, ORG), 'Go to the merge'], 'K\'s known block ot:Organization before merge 2: ot:Organization, the pointer text and the link'),
        eq(acts0(oK0), [], 'K\'s known block ot:Organization before merge 2, nothing but a pointer: Merge with…, Split… and Reject thing'), eq(kK0.items, [CC], 'K\'s known block th:at:Organization/Cost Center holding Cost Center'),
        (oK.items || []).includes(CC) ? true : `after merge 2: Cost Center is not in K's known block ot:Organization: ${JSON.stringify(oK.items)}`,
        eq(oK.mergeNotes?.map((m) => m.clear), [true], 'merge 2\'s note with its Undo merge on K\'s known block ot:Organization'),
        eq([oK.from?.text, oK.go], [MERGED_FROM('t1', hN, ORG), 'Go to the merge'], 'K\'s known block ot:Organization after merge 2: still the pointer text for merge 1, with Go to the merge'),
        eq(kK.count, 0, 'after merge 2: K\'s block th:at:Organization/Cost Center'),
        eq(oN.mergeNotes?.map((m) => m.clear), [true], 'N\'s known block ot:Organization: merge 1\'s note with its Undo merge'),
        eq([oN.from?.text, oN.go], [MERGED_FROM(CCT, hK, ORG), 'Go to the merge'], 'N\'s known block ot:Organization: the pointer text for merge 2, with Go to the merge'));
      const actsOn = eq(ctls, { 'N Merge with…': 'enabled', 'N Reject thing': 'enabled', 'N Confirm assessed': 'absent', 'K Merge with…': 'enabled', 'K Reject thing': 'enabled', 'K Confirm assessed': 'absent' },
        'the two known blocks ot:Organization: Merge with… and Reject thing present and enabled, Confirm assessed absent (not information content)');
      if (ctls[`${on} Reject thing`] !== 'enabled') return allF(state, actsOn);
      const x0 = await exportedActs(s); const n0 = x0.acts?.length ?? 0;
      const w = await timed(() => blockClick(s, blockIn(s, on === 'N' ? AN_N : AN_K, ORG), 'Reject thing'));
      const decs = [await decOf(s, ORG), await decOf(s, CC), await decOf(s, NAME)]; const stale = (await thingsView(s)).stale;
      const { acts } = await exportedActs(s); const X = (acts || []).slice(n0);
      return allF(state, actsOn, eq(decs, [`Rejected by ${BY}`, `Rejected by ${BY}`, RECONSIDERING(BY)], `after Reject thing on ${on}'s known block: ot:Organization, Cost Center (rejected) and Name (the Reconsidering text)`),
        eq(stale, [STALE], 'the stale-prompts text'), acts ? true : 'the export has no acts',
        eq(anActs(X), [['decide', CC, 'reject'], ['reconsider', NAME], ['decide', ORG, 'reject']], 'the acts after merge 2, in key order'),
        X.every((a) => a.by === BY && inWin(a.at, w)) ? true : `an act not by ${BY} at the click: ${JSON.stringify(X.map((a) => [a.by, a.at]))}`, eq(s.requests, [], 'request log'));
    });
  }
  // W-PRO8-Δ38 as restated 2026-12-21 (fourth settlement, V1; judge, Task AR): the merge is one the page offers, in one
  // section, with a known thing. Until then the scene merged reply B's t1 with reply A's t1, across reply sections; that
  // form is retired with S2 A, and the V1 scene of the Task AR block judges that the dialog no longer offers it.
  await scene('W-PRO8-Δ38: Reject thing reaches a type through a merge of two referents, A\'s t1 and the known ot:Organization, whichever block shows it (Q-M8-8, option A; restated 2026-12-21, fourth settlement V1; CV-O2 "(a) and (c) through a merge")', async (s) => {
    const A = repSha('minimal/check-report-org-new-cc-ice-a.jsonld');
    await s.openPrevious(W('minimal/sdd-thing-ice.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const changed = await s.shows('Changed (1)'); await s.name(BY); const wr = await timed(() => s.reconsider(ORG));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-org-new-cc-ice-a.txt'))); const stA = await s.status();
    const tA = await blockView(s, A, 't1'), kA = await blockView(s, A, CCT); const secs = await replySections(s);
    const d0 = [await decOf(s, ORG), await decOf(s, NAME), await decOf(s, CC)];
    const opening = allF(eq(changed, true, 'the plan reads Changed (1)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-org-cc-ice.txt')), 'clipboard vs minimal/prompt-org-cc-ice.txt'),
      eq(stA, VALIDATED, 'status after A'), eq(secs.map((x) => x.report), [A], 'one section, A\'s'),
      (tA.items || []).includes(ORG) ? true : `ot:Organization is not in A's t1 block: ${JSON.stringify(tA.items)}`, (kA.items || []).includes(CC) ? true : `Cost Center is not in A's known block th:at:Organization/Cost Center: ${JSON.stringify(kA.items)}`,
      eq(d0, [RECONSIDERING(BY), `Accepted by ${BY}`, ''], 'ot:Organization (reconsidered, no decision), Name (carried) and Cost Center after A'));
    if (opening !== true) return `the scene's state was not reached: ${opening}`;
    // the dialog on A's t1: the known things, among them ot:Organization, and no thing of another reply section (V1)
    await blockClick(s, blockIn(s, A, 't1'), 'Merge with…'); const dlg = await zDialog(s);
    if (dlg) await s.page.keyboard.press('Escape'); await s.settle();
    const ch = dlg?.choices || [];
    const dialog = allF(dlg ? true : 'no dialog-merge opened on A\'s t1', ch.some((c) => c.thing === ORG && c.known) ? true : `the dialog has no choice for the known ot:Organization: ${JSON.stringify(ch.map((c) => [c.thing, c.report, c.known]))}`,
      ch.every((c) => c.known || c.report === A) ? true : `a choice of another reply section: ${JSON.stringify(ch.filter((c) => !c.known && c.report !== A).map((c) => [c.thing, c.report]))}`,
      ch.every((c) => !(c.thing === 't1' && c.report === A)) ? true : 'the block\'s own thing is a choice');
    if (!ch.some((c) => c.thing === ORG && c.known)) return dialog;
    const wm = await timed(() => zMergeVia(s, blockIn(s, A, 't1'), null, { thing: ORG, known: true }, 'Merge'));
    const where = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="merge-note"]')].filter((n) => n.getClientRects().length).map((n) => ({ report: n.closest('[data-testid="reply"]')?.dataset.report ?? null, thing: n.closest('[data-testid="thing"]')?.dataset.thing ?? null })));
    if (where.length !== 1) return allF(dialog, `merge notes after the Merge: ${JSON.stringify(where)}, want one`);
    const x0 = await exportedActs(s); const X0 = x0.acts || []; const mi = X0.findIndex((a) => /^merge$/i.test(String(a.act)));
    const w = await timed(() => blockClick(s, blockIn(s, where[0].report, where[0].thing), 'Reject thing'));
    const decs = [await decOf(s, ORG), await decOf(s, NAME), await decOf(s, CC)]; const stale = (await thingsView(s)).stale;
    const { acts } = await exportedActs(s); const X = mi >= 0 ? (acts || []).slice(mi + 1) : [];
    return allF(dialog, mi >= 0 ? true : 'no Merge among the acts', X0[mi] ? actIs(X0[mi], /^merge$/i, ['t1', A, ORG], BY, wm, 'the Merge') : true,
      eq(decs, [`Rejected by ${BY}`, RECONSIDERING(BY), ''], `after Reject thing on the block that shows the merge (${where[0].thing} in Reply ${String(where[0].report).slice(0, 8)}): ot:Organization ((a) through the merge), Name ((b): carried, uncovered, reconsidered) and Cost Center (undecided)`),
      eq(stale, [STALE], 'the stale-prompts text'), acts ? true : 'the export has no acts',
      eq(anActs(X), [['reconsider', NAME], ['decide', ORG, 'reject']], 'the acts after the Merge: exactly two, in key order'),
      X.every((a) => a.by === BY && inWin(a.at, w)) ? true : `an act not by ${BY} at the click: ${JSON.stringify(X.map((a) => [a.by, a.at]))}`, eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO1-Δ38: a rejected type takes every supplied reply\'s referent: the save refuses E-ACC-ABOUT on Name, and Reject thing on A\'s t1 recovers (Q-M8-3, option A; CV-O2, CV-O3, SDD R-S39, W-CS6-Δ107)', async (s) => {
    const A = ZR; await s.openSchema(F('minimal-organization.json')); await s.build(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-things.txt'))); const stA = await s.status(); await s.name(BY); await s.accept(NAME);
    await s.paste(rd(W('minimal/proposal-things-mappings-first.txt'))); const stB = await s.status();
    const secs = await replySections(s); const B = secs.map((x) => x.report).find((r) => r && r !== A) || null; const sB = secOf(secs, B);
    const opening = allF(bytesEq(clip, rdb(W('minimal/prompt.txt')), 'clipboard vs minimal/prompt.txt'), eq([stA, stB], [VALIDATED, VALIDATED], 'status after A and after B'),
      [ORG, CC].every((k) => sB.items.includes(k)) ? true : `ot:Organization and Cost Center are not in B's section: ${JSON.stringify(sB.items)}`);
    if (opening !== true) return `the scene's state was not reached: ${opening}`;
    await s.reject(ORG); await s.accept(CC);
    const none = await anSave(s); const rows = await itemRows(s, NAME); const shown = await refusalState(s);
    await blockClick(s, blockIn(s, A, 't1'), 'Reject thing'); const nm = await s.decision(NAME);
    const saved = await anSave(s); const j = saved?.json || {}; const ms = j.mappings || [];
    return allF(none === null ? true : `a download (${none?.name}) though A's t1, which A gives as the rejected type's referent, is the thing Name is about`,
      aboutOn(rows, NAME, 'after the refused save'), shown ? true : 'no notice beside Save SDD',
      shown && shown.text.includes(NAME) && shown.text.includes('E-ACC-ABOUT') ? true : `the notice does not name ${NAME} and E-ACC-ABOUT: ${JSON.stringify(shown?.text)}`,
      eq(nm, `Rejected by ${BY}`, 'Name after Reject thing on A\'s t1'),
      saved ? true : 'the second Save SDD: nothing was downloaded', !saved ? true : savedName(saved),
      !saved ? true : eq(ms.map((m) => [m.key, m.about]), [[CC, CCT]], 'the saved mappings: exactly Cost Center\'s, about th:at:Organization/Cost Center'),
      !saved ? true : eq([ms[0]?.provenance?.checkReportSha256, ms[0]?.provenance?.proposalSha256], [B, sha(rdb(W('minimal/proposal-things-mappings-first.txt')))], 'the saved Cost Center\'s provenance (B\'s report and paste)'),
      !saved ? true : eq(j.open, [NAME, ORG], 'the saved open'), eq(s.requests, [], 'request log'));
  });
  // Q-M8-7's confirmation placement (CV-O2, after the per-merge clarification; (iii)): no issued fixture reaches it, so the two
  // replies are written here from the prompt the page builds, as J-M8-15 to J-M8-17 are: each is an issued reply to
  // minimal/prompt-org-cc-ice.txt with one more thing t2, information content, evidence Cost Center, that no item is about
  // and no type's referent, which a merge with the known th:at:Organization/Cost Center gives way to (SDD R-S39 rule (2)).
  await scene('Q-M8-7 placement (judge, Task AN): a Confirm assessed of a known survivor of merges made in two sections is shown only on its block in the section where it was made; the other section\'s block, an authoritative block of a merge, says (iii)\'s pointer (CV-O2 "Where an act on a thing is made" (iii), as Q-M8-7 option A governs the merge clause\'s "alone holds … any confirmation")', async (s) => {
    const ICE = 'cco:ont00000965'; // th:at:Organization/Cost Center's class in minimal/sdd-thing-ice.jsonld
    await s.openPrevious(W('minimal/sdd-thing-ice.jsonld')); await s.openSchema(F('minimal-organization-v2.json'));
    const changed = await s.shows('Changed (1)'); await s.name(BY); await s.reconsider(ORG);
    await s.build(); const nb = await s.batches().count(); const clipB = await s.copy(0); const clip = clipB.toString('utf8');
    const skel = /^skeleton: ([0-9a-f]{64})$/m.exec(clip)?.[1] ?? null;
    const withT2 = (file, label) => { const r = replyOf(file); r.skeletonSha256 = skel;
      r.things = [...r.things, { id: 't2', class: ICE, label, evidence: [CC], rationale: 'The Cost Center column names a cost center.' }]; return r; };
    const replyA = withT2('minimal/proposal-org-new-cc-ice-a.txt', 'a cost center'), replyB = withT2('minimal/proposal-org-new-cc-ice-b.txt', 'a cost center of the company');
    await s.paste(asReply(replyA)); const stA = await s.status(); const A = (await replySections(s))[0]?.report ?? null; const hA = (A || '').slice(0, 8);
    const kA0 = await blockView(s, A, CCT), tA0 = await blockView(s, A, 't2');
    const wc = await timed(() => blockClick(s, blockIn(s, A, CCT), 'Confirm assessed')); const kA1 = await blockView(s, A, CCT);
    await zMergeVia(s, blockIn(s, A, 't2'), null, { thing: CCT, known: true }, 'Merge');
    const kA2 = await blockView(s, A, CCT), tA2 = await blockView(s, A, 't2');
    await s.page.waitForTimeout(1100); await s.paste(asReply(replyB)); const stB = await s.status();
    const secs = await replySections(s); const B = secs.map((x) => x.report).find((r) => r && r !== A) || null;
    await zMergeVia(s, blockIn(s, B, 't2'), null, { thing: CCT, known: true }, 'Merge');
    const kA = await blockView(s, A, CCT), kB = await blockView(s, B, CCT), tB = await blockView(s, B, 't2');
    const state = allF(eq(changed, true, 'the plan reads Changed (1)'), eq(nb, 1, 'one batch'), bytesEq(clipB, rdb(W('minimal/prompt-org-cc-ice.txt')), 'clipboard vs minimal/prompt-org-cc-ice.txt'), skel ? true : 'no skeleton line in the prompt',
      eq(stA, VALIDATED, 'status after reply A'), eq([kA0.count, kA0.known, kA0.iceNote, kA0.items], [1, true, ICE_NOTE, [CC]], 'A\'s known block th:at:Organization/Cost Center (information content, holding Cost Center)'),
      eq(tA0.count, 1, 'A\'s block t2'), eq(kA1.confirmation, CONFIRMED(BY), 'after Confirm assessed: the confirmation on A\'s known block'),
      eq([kA2.mergeNotes?.length, tA2.count], [1, 0], 'after merge 1 (A\'s t2 into the known thing): its note on A\'s known block, A\'s t2 block gone'),
      eq(stB, VALIDATED, 'status after reply B'), eq(secs.map((x) => x.report === A), [true, false], 'the sections are A\'s, then B\'s'),
      eq([kB.count, kB.known, kB.mergeNotes?.length, tB.count], [1, true, 1, 0], 'after merge 2 (B\'s t2 into the known thing, made in B): B\'s known block th:at:Organization/Cost Center holds its note; B\'s t2 block gone'),
      eq(kA.mergeNotes?.length, 1, 'A\'s known block still holds merge 1\'s note'));
    if (state !== true) return `the scene's state was not reached: ${state}`;
    const caB = await ctlOf(s, 'Confirm assessed', blockIn(s, B, CCT).first());
    const confs = (await thingsView(s)).confirmations;
    const inB = await s.page.locator(`[data-testid="reply"][data-report="${B}"]`).first().evaluate((r, [ice, conf]) => { const t = (r.textContent || '').replace(/\s+/g, ' ');
      return { conf: [...r.querySelectorAll('[data-testid="confirmation"]')].length, ice: t.includes(ice), confText: t.includes(conf) }; }, [ICE_NOTE, CONFIRMED(BY)]);
    const place = await goVia(s, `[data-testid="reply"][data-report="${B}"] [data-testid="thing"][data-thing="${CCT}"] [data-testid="go-to-confirmation"]`, `[data-testid="reply"][data-report="${A}"] [data-testid="confirmation"]`);
    return allF(eq([kA.confirmation, (kA.buttons || []).includes('Clear decision'), kA.confElse], [CONFIRMED(BY), true, null], 'A\'s known block (where Confirm assessed was made): the confirmation with its Clear decision, no pointer'),
      eq([kB.confirmation, kB.iceNote, caB], [null, null, 'absent'], 'B\'s known block (merge 2\'s authoritative block): no confirmation, no information-content text, Confirm assessed absent'),
      eq(kB.confElse?.text ?? null, CONF_ELSE(CCT, hA), 'B\'s known block: (iii)\'s text'), [CCT, hA].every((q) => kB.confElse?.quoted.includes(q)) ? true : `(iii)'s text: a name is not a quoted element: ${JSON.stringify(kB.confElse?.quoted)}`,
      eq(kB.goConf, 'Go to the confirmation', 'B\'s known block: the link'),
      eq(inB, { conf: 0, ice: false, confText: false }, 'B\'s section: confirmation elements, the information-content text, the confirmation\'s text'),
      eq(confs.length, 1, 'confirmations on the page'),
      eq([place.focused, place.inView], [true, true], `Go to the confirmation: A's confirmation focused and in view (${place.active})`), eq(s.requests, [], 'request log'));
  });
  // ----- end of Task AN -----

  // ----- Task AO: the second settlement of 2026-12-20 (S1 to S11; review/proposals/prop-008/m8/spec.md "Second settlement
  // (builder and judge questions, 2026-12-20)"; spec/sdd-operator.md and harness/UI-CONTRACT.md at prop-008 1ae63e0, the
  // notes "2026-12-20, second settlement, S{n}"). Written by the judge (Claude, an agent) at the SDD orchestrator's
  // direction, for Aaron Damiano, registrar and product owner. W-PRO8-Δ34 as restated (S1), in two scenes, (a) and (b);
  // and one judge-local scene for S4's merge forms of the effect lines, in W-PRO8-Δ33's state (no issued scene reads them).
  // Texts exact from CV-O2 Controls and effect lines (S4), CV-O3 and W-PRO8-Δ34. -----
  const AO_KIND = 'attribute mapping';
  const AO_UNDONE = { merge: 'the merge is undone', split: 'the split is cleared' };
  /** CV-O2's reopened effect lines (S4, option B): Reconsider, Keep as carried, and Clear decision on a decided item whose
   *  clearing would leave it reopened; `how` is merge or split. */
  const AO_RECON = (how) => `Marks this ${AO_KIND} for a new decision. Nothing changes while the ${how} stands: Save SDD lists this ${AO_KIND} as open. If ${AO_UNDONE[how]} before you decide, the carried value is what will be saved unless you decide again, and the next Build prompt includes it.`;
  const AO_KEEP = (how) => `Stops reconsidering. Nothing changes while the ${how} stands: Save SDD lists this ${AO_KIND} as open, and the next Build prompt includes it. If ${AO_UNDONE[how]} before you decide, the carried value, with its acceptance, is saved again.`;
  const AO_CLEAR = (how) => `Undoes your decision in this session. While the ${how} stands, the carried value is not saved: Save SDD lists this ${AO_KIND} as open.`;
  /** CV-O2's carried forms (unchanged): Reconsider on an attribute, Keep as carried. */
  const AO_RECON_CARRIED = `Opens this ${AO_KIND} for a new decision. Next: build a replacement prompt, then check the reply. Until you decide, the carried value stays selected.`;
  const AO_D_ORG = 'Organization (Organization)'; // W-PRO8-Δ34: ot:Organization as minimal/sdd.jsonld holds it, CV-O2's readable thing
  /** The effect lines of the first rendered item with `key`, by data-for (UI-CONTRACT "Controls and effect lines"). */
  const aoEffects = (s, key) => s.page.evaluate((k) => {
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const rendered = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const it = [...document.querySelectorAll('[data-testid="item"]')].filter((e) => e.dataset.key === k).find(rendered); if (!it) return null;
    const out = {}; for (const e of it.querySelectorAll('[data-testid="effect"][data-for]')) if (e.closest('[data-testid="item"]') === it) out[e.dataset.for] = norm(e.textContent);
    return out; }, key);
  /** The DATA block's keys of a prompt's text. */
  const aoDataKeys = (text) => { const ls = String(text).split('\n'); const b = ls.indexOf('-----BEGIN DATA (untrusted)-----'), e = ls.indexOf('-----END DATA-----'); return b < 0 || e < b ? null : ls.slice(b + 1, e).map((l) => { try { return JSON.parse(l).key; } catch { return null; } }); };
  const AO_CH = repSha('minimal/check-report-chain.jsonld'); const AO_PREV = JSON.parse(rd(W('minimal/sdd.jsonld')));
  /** W-PRO8-Δ34 (a)'s steps to the Split (S1, option A): minimal/sdd.jsonld, minimal-organization.json, the three Reconsiders,
   *  minimal/prompt-chain.txt, minimal/proposal-chain.txt, Accept Cost Center, Merge t1 with the known ot:Organization,
   *  Split… on the known block ot:Organization, check Name, Split. */
  async function ao34(s) {
    await s.openPrevious(W('minimal/sdd.jsonld')); await s.openSchema(F('minimal-organization.json'));
    const d0 = await s.decisions(); await s.name(BY);
    const wr = []; for (const k of [ORG, NAME, CC]) wr.push(await timed(() => s.reconsider(k)));
    await s.build(); const nb = await s.batches().count(); const clip = await s.copy(0);
    await s.paste(rd(W('minimal/proposal-chain.txt'))); const st = await s.status();
    const o0 = await blockView(s, AO_CH, ORG), t0 = await blockView(s, AO_CH, 't1');
    const wa = await timedAccept(s, CC); const ccDec = await s.decision(CC);
    const wm = await timed(() => zMergeVia(s, blockIn(s, AO_CH, 't1'), null, { thing: ORG, known: true }, 'Merge'));
    const o1 = await blockView(s, AO_CH, ORG), t1 = await blockView(s, AO_CH, 't1');
    const opening = allF(eq(d0, KEYS.map(() => `Accepted by ${BY}`), 'the 3 items (carried)'), eq(nb, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-chain.txt')), 'clipboard vs minimal/prompt-chain.txt'),
      eq(st, VALIDATED, 'status'), eq([o0.count, o0.known, [...(o0.items || [])].sort()], [1, true, [ORG, NAME].sort()], 'the section\'s known block ot:Organization, holding ot:Organization and Name'),
      eq([t0.count, t0.items], [1, [CC]], 't1\'s block, holding Cost Center'), eq(ccDec, `Accepted by ${BY}`, 'Cost Center after Accept'),
      eq([o1.count, o1.known, o1.mergeNotes?.length], [1, true, 1], 'after the merge: the merge shown on the known block ot:Organization'),
      [NAME, CC].every((k) => (o1.items || []).includes(k)) ? true : `after the merge: the known block ot:Organization holds ${JSON.stringify(o1.items)}, want Name and Cost Center`, eq(t1.count, 0, 'after the merge: t1\'s block'));
    if (opening !== true) return { opening };
    const sp = await ctlOf(s, 'Split…', blockIn(s, AO_CH, ORG).first());
    if (sp !== 'enabled') return { opening: true, step: `the scene's step cannot be followed: Split… on the known block ot:Organization is ${sp === 'absent' ? 'absent' : 'present and ' + sp} (the block holds ${JSON.stringify(o1.items)})` };
    let boxes = null; const wsp = await timed(async () => { boxes = await anSplit(s, blockIn(s, AO_CH, ORG), [NAME]); });
    return { opening: true, wr, wa, wm, wsp, boxes };
  }
  await scene('W-PRO8-Δ34 (a), restated (second settlement S1, option A): a carried mapping that a split leaves open is said to be open, by its Keep as carried line as well, and is saved open; Undo merge stays enabled (Q-M8-13 A; CV-O2, CV-O3, SDD W-CS6-Δ50)', async (s) => {
    const r = await ao34(s); if (r.opening !== true) return `the scene's state was not reached: ${r.opening}`; if (r.step) return r.step;
    const sp = await anSplits(s, ORG); const it = await anItem(s, NAME); const ef = await aoEffects(s, NAME); const stale = (await thingsView(s)).stale; const u = await anUndo(s);
    const saved = await anSave(s); const j = saved?.json || {}; const ms = j.mappings || []; const byKey = (k) => ms.find((m) => m.key === k);
    return allF(eq([...(r.boxes || [])].sort(), [CC, NAME].sort(), 'the Split dialog lists Name and Cost Center'),
      eq(sp.map((x) => [x.heading, x.items]), [[`Split from ${ORG}`, [NAME]]], 'after the split: a block Split from ot:Organization holding Name'),
      eq(it?.dec, AN_OPEN_SPLIT(BY, AO_D_ORG), 'Name\'s decision text after the split'), (it?.quoted || []).includes(BY) ? true : `Name's decision text: {name} is not a quoted element: ${JSON.stringify(it?.quoted)}`,
      eq(it?.reopened ?? null, 'split', 'Name\'s data-reopened'),
      (it?.cells || []).length ? eq(it.cells, it.cells.map(() => AN_CELL('split')), 'Name\'s Selected for saving cells') : 'Name has no value-row',
      (it?.fields || []).length ? eq(it.fields.map((f) => f.status), it.fields.map(() => 'open after the split'), 'Name\'s field node status') : 'Name has no field node',
      eq(it?.outcome, { seq: ['outcome-head', 'preview-note'], head: AN_OUT, note: PREVIEW_NOTE() }, 'Name\'s outcome, outside its details'),
      eq([it?.accept, it?.reject], ['enabled', 'enabled'], 'Accept and Reject on Name (present and enabled: the reply covers it)'),
      eq(ef?.keep ?? null, AO_KEEP('split'), 'Name\'s Keep as carried line (data-for="keep")'),
      eq(stale, [], 'the stale-prompts text after the split (the prompt includes Name, and the reply covers it)'),
      eq(u.map((n) => [n.undo.map((x) => x.disabledAttr), n.blockedShown]), [[[false], false]], 'Undo merge (present and enabled, no undo-merge-blocked: the split moved only Name, which the merge did not bring)'),
      saved ? true : 'Save SDD: nothing was downloaded', !saved ? true : savedName(saved), !saved ? true : eq(j.open, [NAME], 'the saved open'),
      !saved ? true : eq(ms.map((m) => m.key).sort(), [CC, ORG].sort(), 'the saved mappings (none for Name)'),
      !saved ? true : eq(canon(byKey(ORG) ?? null), canon(AO_PREV.mappings.find((m) => m.key === ORG)), 'the saved ot:Organization, byte-identical to minimal/sdd.jsonld\'s'),
      !saved ? true : eq([byKey(CC)?.about, byKey(CC)?.acceptance?.decision, byKey(CC)?.acceptance?.by], [ORG, 'accepted', BY], 'the saved Cost Center: about, decision and name'),
      eq(s.requests, [], 'request log'));
  });
  await scene('W-PRO8-Δ34 (b), restated (second settlement S1, S4, S8): Keep as carried leaves Name reopened, with the reopened Reconsider line; it is in the next prompt; clearing the split restores its carried status and takes it out of the prompt (Q-M8-13 A; CV-O1, CV-O2, CV-O3)', async (s) => {
    const r = await ao34(s); if (r.opening !== true) return `the scene's state was not reached: ${r.opening}`; if (r.step) return r.step;
    const wk = await timed(() => s.keep(NAME)); const it = await anItem(s, NAME); const ef = await aoEffects(s, NAME);
    await s.build(); const nb1 = await s.batches().count(); const k1 = aoDataKeys((await s.copy(0)).toString('utf8'));
    const spl = s.page.locator(`[data-testid="thing"][data-split-from="${ORG}"]:not([data-split-elsewhere])`);
    const wcs = (await spl.count()) ? await timed(() => blockClick(s, spl, 'Clear decision')) : null;
    const it2 = await anItem(s, NAME); const o2 = await blockView(s, AO_CH, ORG);
    await s.build(); const nb2 = await s.batches().count(); const k2 = aoDataKeys((await s.copy(0)).toString('utf8'));
    const { acts } = await exportedActs(s); const X = acts || [];
    const K = [/^reconsider$/i, /^reconsider$/i, /^reconsider$/i, /^decide$/, /^merge$/i, /^split$/i, /^keep/i, /^clear/i];
    return allF(eq(it?.dec, AN_OPEN_SPLIT(BY, AO_D_ORG), 'Name after Keep as carried (reopened, now not reconsidered)'), eq(it?.reopened ?? null, 'split', 'Name\'s data-reopened after Keep as carried'),
      eq(ef?.reconsider ?? null, AO_RECON('split'), 'Name\'s Reconsider line (data-for="reconsider") after Keep as carried'),
      eq(nb1, 1, 'Build prompt after Keep as carried: one batch'), (k1 || []).includes(NAME) ? true : `the batch's DATA block holds no line for Name: ${JSON.stringify(k1)}`,
      wcs ? true : 'no Split from ot:Organization block to Clear decision on',
      eq(it2?.dec, `Accepted by ${BY}`, 'Name after Clear decision on the split'), eq(it2?.reopened ?? null, null, 'Name\'s data-reopened after Clear decision on the split'),
      (o2.items || []).includes(NAME) && it2?.thing === ORG && !it2?.splitFrom ? true : `after Clear decision on the split: Name is not in the known block ot:Organization (block ${JSON.stringify([it2?.thing, it2?.splitFrom])}, the known block holds ${JSON.stringify(o2.items)})`,
      eq(it2?.outcome ?? null, null, 'Name\'s outcome after Clear decision on the split'),
      eq(nb2, 1, 'Build prompt after Clear decision: one batch'), k2 && !k2.includes(NAME) ? true : `the batch's DATA block after Clear decision: ${JSON.stringify(k2)}, want no line for Name`,
      acts ? true : 'the export has no acts', eq(X.length, K.length, `the acts: the three Reconsiders, the Accept of Cost Center, the Merge, the Split, the Keep as carried of Name and the Split's Clear decision: ${JSON.stringify(anActs(X))}`),
      ...K.map((re, i) => (X[i] ? (re.test(String(X[i].act)) ? true : `act ${i + 1}: kind ${JSON.stringify(X[i].act)}, want ${re}`) : true)),
      X.length === K.length ? allF(actIs(X[0], /^reconsider$/i, [ORG], BY, r.wr[0], 'act 1'), actIs(X[1], /^reconsider$/i, [NAME], BY, r.wr[1], 'act 2'), actIs(X[2], /^reconsider$/i, [CC], BY, r.wr[2], 'act 3'),
        actIs(X[3], /^decide$/, [CC, AO_CH, 'accept'], BY, r.wa, 'act 4 (the Accept of Cost Center)'), actIs(X[4], /^merge$/i, ['t1', ORG], BY, r.wm, 'act 5 (the Merge)'), actIs(X[5], /^split$/i, [ORG, NAME], BY, r.wsp, 'act 6 (the Split)'),
        actIs(X[6], /^keep/i, [NAME], BY, wk, 'act 7 (the Keep as carried of Name)'), wcs ? actIs(X[7], /^clear/i, [ORG], BY, wcs, 'act 8 (the Split\'s Clear decision)') : true) : true,
      X.some((a) => /^decide$/.test(String(a.act)) && a.key === NAME) ? `an Accept or Reject of Name among the acts: ${JSON.stringify(anActs(X))}` : true,
      eq(s.requests, [], 'request log'));
  });
  await scene('S4 merge forms (judge, Task AO): a carried mapping that a merge reopens reads CV-O2\'s reopened Keep as carried, Clear decision and Reconsider lines; after Undo merge its Reconsider line is the carried form again (second settlement S4, option B; CV-O2 "Controls and effect lines", UI-CONTRACT)', async (s) => {
    const { opening } = await an33(s); if (opening !== true) return `the scene's state was not reached: ${opening}`;
    const e1 = await aoEffects(s, CC); const d1 = await s.decision(CC);
    await s.accept(CC); const e2 = await aoEffects(s, CC); const d2 = await s.decision(CC);
    await s.clear(CC); const e3 = await aoEffects(s, CC); const d3 = await s.decision(CC);
    await s.keep(CC); const e4 = await aoEffects(s, CC); const d4 = await s.decision(CC);
    await zUndo(s, s.page.locator('[data-testid="merge-note"]')); const e5 = await aoEffects(s, CC); const d5 = await s.decision(CC);
    const OPEN = AN_OPEN_MERGE(BY, AN_D_CCT, AN_D_ORG);
    return allF(eq(d1, OPEN, '(1) Cost Center after the merge (reconsidered, reopened)'), eq(e1?.keep ?? null, AO_KEEP('merge'), '(1) its Keep as carried line'),
      e1?.reconsider === undefined || e1.reconsider === AO_RECON('merge') ? true : `(1) its Reconsider line ${JSON.stringify(e1.reconsider)}, want ${JSON.stringify(AO_RECON('merge'))}`,
      eq(d2, `Accepted by ${BY}`, '(2) Cost Center after Accept'), eq(e2?.clear ?? null, AO_CLEAR('merge'), '(2) its Clear decision line (clearing would leave it reopened)'),
      eq(d3, OPEN, '(3) Cost Center after Clear decision (a cleared decision, reopened)'), eq(e3?.keep ?? null, AO_KEEP('merge'), '(3) its Keep as carried line'),
      eq(d4, OPEN, '(4) Cost Center after Keep as carried (reopened, not reconsidered)'), eq(e4?.reconsider ?? null, AO_RECON('merge'), '(4) its Reconsider line'),
      eq(d5, `Accepted by ${BY}`, '(5) Cost Center after Undo merge (carried)'), eq(e5?.reconsider ?? null, AO_RECON_CARRIED, '(5) its Reconsider line, the carried form'),
      eq(s.requests, [], 'request log'));
  });
  // ----- end of Task AO -----
  // ----- Task AP: the third settlement's T2 (2026-12-20; CV-O2 Split…, UI-CONTRACT "Acts exported"), written by the judge
  // (Claude, an agent) from the text: "Take a split of a reply's `t4`, then a merge of `t4` with a known thing K, then Clear
  // decision on the split: that entry names `t4` by its report and id, never K's key." On the witness fixtures:
  // minimal/sdd-things.jsonld as the previous SDD (known things ot:Organization and th:at:Organization/Cost Center),
  // minimal-organization-v2.json, Reconsider ot:Organization and Name, Build prompt, and a reply the scene builds from
  // minimal/proposal-org-cc-new.txt by adding Name about its t1 (so t1 holds two attributes; no file is made). Then Split
  // t1 moving Name, a merge of t1 with a known thing, Clear decision on the split, and Export review details. Two forms:
  // Merge with… on t1's block choosing th:at:Organization/Cost Center, and on ot:Organization's known block choosing t1. -----
  for (const form of [{ on: 't1', K: 'th:at:Organization/Cost Center' }, { on: 'K', K: 'ot:Organization' }]) {
    await scene(`W-PRO8-T2 (judge, Task AP; third settlement T2): split t1, merge t1 with the known ${form.K} (Merge with… on ${form.on === 't1' ? 't1' : form.K}), Clear decision on the split: the clearSplit act clears the Split act and names t1 by its report and id, as made, never the known key (CV-O2 Split…; UI-CONTRACT Acts exported)`, async (s) => {
      const NAME = 'at:Organization/Name', CC = 'at:Organization/Cost Center', K = form.K;
      const js = (f) => { const x = rd(W(f)); return JSON.parse(x.slice(x.indexOf('{'), x.lastIndexOf('}') + 1)); };
      const base = js('minimal/proposal-org-cc-new.txt'); const nm = js('minimal/proposal-pasted.txt').mappings.find((m) => m.key === NAME);
      base.things[0].evidence = [CC, NAME].sort(); base.mappings.splice(1, 0, { ...nm, about: 't1' });
      await s.openPrevious(W('minimal/sdd-things.jsonld')); await s.openSchema(F('minimal-organization-v2.json')); await s.name(BY);
      await s.reconsider('ot:Organization'); if (await s.item(NAME).first().getByRole('button', { name: 'Reconsider', exact: true }).count()) await s.reconsider(NAME);
      await s.build(); await s.copy(0); await s.paste(asReply(base)); const st = await s.status();
      if (st !== VALIDATED) return `the built reply did not validate (the scene's state is not reached): status ${JSON.stringify(st)}; rows ${JSON.stringify(await s.rows()).slice(0, 400)}`;
      const sec = await s.page.locator('[data-testid="reply"]').last().getAttribute('data-report');
      const inSec = (q) => s.page.locator(`[data-testid="reply"][data-report="${sec}"] ${q}`);
      const t1 = inSec('[data-testid="thing"][data-thing="t1"]:not([data-split-from])'); if (!(await t1.count())) return `no block for t1 in the reply's section ${String(sec).slice(0, 8)}`;
      await t1.first().getByRole('button', { name: 'Split…', exact: true }).click(); await s.settle();
      const sd = s.page.locator('[role="dialog"][data-testid="dialog-split"]').first(); if (!(await sd.count())) return 'Split… opened no dialog-split';
      const box = sd.getByRole('checkbox', { name: NAME, exact: true }); if (!(await box.count())) { await s.page.keyboard.press('Escape'); return `the Split dialog lists no ${NAME}`; }
      await box.first().check(); await sd.getByRole('button', { name: 'Split', exact: true }).click(); await s.settle();
      if (form.on === 't1') await zMergeVia(s, t1, null, { thing: K, known: true }, 'Merge');
      else { const kb = inSec(`[data-testid="thing"][data-thing="${K}"]`); if (!(await kb.count())) return `no block of the known ${K} in the reply's section`; await zMergeVia(s, kb, null, { thing: 't1', report: sec }, 'Merge'); }
      const sb = s.page.locator('[data-testid="thing"][data-split-from]'); if (!(await sb.count())) return 'no Split from block after the split and the merge';
      const clr = sb.first().getByRole('button', { name: 'Clear decision', exact: true }); if (!(await clr.count())) return 'the Split from block has no Clear decision';
      await clr.first().click(); await s.settle();
      const { acts } = await exportedActs(s); if (!acts) return 'Export review details gave no acts';
      const iS = acts.findIndex((a) => a.act === 'split'), iM = acts.findIndex((a) => a.act === 'merge'), iC = acts.findIndex((a) => a.act === 'clearSplit'); const want = { report: sec, id: 't1' };
      return all(iS >= 0 ? true : `no split act among ${JSON.stringify(acts.map((a) => a.act))}`, iM > iS ? true : `no merge act after the split: ${JSON.stringify(acts.map((a) => a.act))}`,
        iM >= 0 && JSON.stringify(acts[iM]).includes(JSON.stringify({ key: K })) ? true : `the merge act does not name ${JSON.stringify({ key: K })}: ${JSON.stringify(acts[iM])}`,
        eq(acts[iS]?.thing, want, 'the Split act\'s thing (t1 of the reply, by its report and id)'), iC > iM ? true : `no clearSplit act after the merge: ${JSON.stringify(acts.map((a) => a.act))}`,
        eq(acts[iC]?.clears, iS, 'the clearSplit act\'s clears (the Split act)'), eq(acts[iC]?.thing, want, 'the clearSplit act\'s thing: t1 by its report and id, as the split was made, never the known key (T2)'),
        eq(s.requests, [], 'request log'));
    });
  }
  // ----- end of Task AP -----
  // ----- Task AR: the fourth settlement of 2026-12-21 (review/proposals/prop-008/m8/spec.md "Fourth settlement"; CV-O2
  // Merge with…, CV-O3; UI-CONTRACT "Merge with… candidates" and "A split of a carried attribute not about the thing
  // split"), written by the judge (Claude, an agent) at the SDD orchestrator's direction for Aaron Damiano, registrar
  await scene('V1 (judge, Task AR; fourth settlement V1, S2 B): Merge with… offers the block\'s own section\'s reply things (not its own thing) and the known things, never a thing of another reply section; In Reply {h} names that section while two are shown (CV-O2 "Merge with…, readable"; UI-CONTRACT)', async (s) => {
    const A = ZR; await s.openSchema(F('minimal-organization.json')); await s.build();
    await s.paste(rd(W('minimal/proposal-things.txt'))); const stA = await s.status(); await s.name(BY); await s.accept(ORG);
    await s.paste(rd(W('minimal/proposal-things-mappings-first.txt'))); const stB = await s.status();
    const secs = await replySections(s); const B = secs.map((x) => x.report).find((r) => r && r !== A) || null;
    const opening = allF(eq([stA, stB], [VALIDATED, VALIDATED], 'status after A and after B'), eq(secs.length, 2, 'two sections'), B ? true : 'no second section');
    if (opening !== true) return `the scene's state was not reached: ${opening}`;
    const out = [];
    for (const R of [B, A]) {
      const ids = await s.page.evaluate((r) => [...document.querySelectorAll(`[data-testid="reply"][data-report="${r}"] [data-testid="thing"]`)].filter((b) => b.getClientRects().length && !b.hasAttribute('data-split-from'))
        .map((b) => b.dataset.thing).filter((t) => t && /^t\d+$/.test(t)), R);
      for (const id of [...new Set(ids)]) {
        const btn = blockIn(s, R, id).first().getByRole('button', { name: 'Merge with…', exact: true }); if (!(await btn.count()) || await btn.isDisabled()) continue;
        await btn.click(); await s.settle(); const dlg = await zDialog(s); if (dlg) await s.page.keyboard.press('Escape'); await s.settle();
        const ch = dlg?.choices || []; const tag = `the dialog on ${id} of Reply ${R.slice(0, 8)}`;
        out.push(dlg ? true : `${tag}: no dialog-merge`,
          ch.every((c) => c.known || c.report === R) ? true : `${tag}: a choice of another reply section: ${JSON.stringify(ch.filter((c) => !c.known && c.report !== R).map((c) => [c.thing, String(c.report).slice(0, 8), c.reply]))}`,
          ch.every((c) => !(c.thing === id && c.report === R)) ? true : `${tag}: the block's own thing is a choice`,
          ch.filter((c) => !c.known).every((c) => c.reply === `In Reply ${R.slice(0, 8)}`) ? true : `${tag}: a reply thing's In Reply {h} (two sections shown): ${JSON.stringify(ch.filter((c) => !c.known).map((c) => c.reply))}`);
      }
    }
    return out.length ? allF(...out, eq(s.requests, [], 'request log')) : 'no Merge with… could be opened on a reply thing of either section';
  });
  await scene('V2 (judge, Task AR; fourth settlement V2, AP-Q1): a split never reopens a carried attribute whose carried record is about another thing: Name keeps its Reconsidering text, no data-reopened, no `— (—)`; the save is refused on the split (CV-O3, SDD R-S39; UI-CONTRACT)', async (s) => {
    const { opening } = await an31(s); if (opening !== true) return `the scene's state was not reached: ${opening}`;
    // Name: carried (about ot:Organization), reconsidered, no decision; A proposes it about th:at:Organization/Cost Center
    const n0 = await anItem(s, NAME);
    const boxes = await anSplit(s, blockIn(s, AN_A, CCT), [NAME]);
    const sp = await anSplits(s, CCT); const n1 = await anItem(s, NAME); const c1 = await anItem(s, CC);
    const none = await anSave(s); const body = await s.page.evaluate(() => document.body.innerText);
    const fieldSt = (n) => (n?.fields || []).map((f) => f.status);
    return allF(eq([...boxes].sort(), [CC, NAME].sort(), 'the Split dialog\'s boxes: Cost Center and Name'),
      sp.some((b) => (b.items || []).includes(NAME)) ? true : `no Split from th:at:Organization/Cost Center block holds Name: ${JSON.stringify(sp)}`,
      eq(n0?.dec, RECONSIDERING(BY), 'Name before the split'),
      eq(n1?.reopened ?? null, null, 'Name after the split: data-reopened'), eq(n1?.dec, n0?.dec, 'Name after the split: its decision text, unchanged'),
      eq(n1?.cells, n0?.cells, 'Name after the split: its Selected for saving cells, unchanged'), eq(fieldSt(n1), fieldSt(n0), 'Name after the split: its field node\'s status, unchanged'),
      /— \(—\)/.test(n1?.text || '') ? `Name after the split: a text with — (—) in place of a thing: ${JSON.stringify(n1?.dec)}` : true,
      eq(c1?.reopened ?? null, null, 'Cost Center (undecided, staying): data-reopened'),
      none === null ? true : `a download (${none?.name}) though the split names Name, which R-S39 does not let it move`, body.includes('E-ACC-THING-ACT') ? true : 'after Save SDD: no E-ACC-THING-ACT shown',
      eq(s.requests, [], 'request log'));
  });
  // ----- end of Task AR -----
  // ----- Task AS: the fifth settlement's W1 (2026-12-21, the judge's AR-Q1, option B; CV-O2 (ii), UI-CONTRACT "A split
  // shown in another reply"), written by the judge (Claude, an agent) at the SDD orchestrator's direction for Aaron Damiano,
  // registrar. W-PRO8-Δ39 as the spec writes it: W-PRO8-Δ34 (b)'s steps to its Keep as carried on Name, Build prompt, and
  // reply C written in the scene for that batch (no fixture is issued): each DATA line's mapping from
  // minimal/proposal-chain.txt, except Name about a new thing t2. -----
  await scene('W-PRO8-Δ39 (fifth settlement W1, AR-Q1 B): a reopened attribute that a later reply covers about its own thing is shown in that thing\'s block with its Open after the split text, Accept and Reject enabled; no Split from block in that section; the authoritative Split from block stays, empty, with its Clear decision; the save is Δ34 (a)\'s (CV-O2 (ii), CV-O3)', async (s) => {
    const r = await ao34(s); if (r.opening !== true) return `the scene's state was not reached: ${r.opening}`; if (r.step) return r.step;
    await s.keep(NAME); const dk = await s.decision(NAME);
    await s.build(); const nb = await s.batches().count(); const pt = (await s.copy(0)).toString('utf8'); const keys = aoDataKeys(pt) || [];
    const sk = /^skeleton: ([0-9a-f]{64})$/m.exec(pt)?.[1], bt = /^batch: (\d+\/\d+)$/m.exec(pt)?.[1];
    const ch = JSON.parse(rd(W('minimal/proposal-chain.txt')).replace(/^[^{]*/, ''));
    const T2 = { id: 't2', class: 'cco:ont00001180', label: 'the body whose name is registered', evidence: [NAME], rationale: 'The Name column holds the registered name of a body of its own.' };
    const maps = keys.map((k) => { const m = ch.mappings.find((x) => x.key === k); return m && k === NAME ? { ...m, about: 't2' } : m; });
    const things = [...ch.things.filter((x) => maps.some((m) => m && (m.about === x.id || m.referent === x.id))), T2];
    const opening = allF(eq(dk, AN_OPEN_SPLIT(BY, AO_D_ORG), 'Name after Keep as carried (reopened, not reconsidered)'), eq(nb, 1, 'Build prompt: one batch'),
      keys.includes(NAME) ? true : `the batch's DATA block holds no line for Name: ${JSON.stringify(keys)}`, sk && bt ? true : 'the prompt names no skeleton or batch',
      maps.every(Boolean) ? true : `a DATA line minimal/proposal-chain.txt gives no mapping for: ${JSON.stringify(keys.filter((k, i) => !maps[i]))}`);
    if (opening !== true) return `the scene's state was not reached: ${opening}`;
    await s.paste(asReply({ skeletonSha256: sk, batch: bt, things, mappings: maps })); const st = await s.status();
    if (st !== VALIDATED) return `reply C did not validate: status ${JSON.stringify(st)}; rows ${JSON.stringify(await s.rows()).slice(0, 400)}`;
    const C = await s.page.locator('[data-testid="reply"]').last().getAttribute('data-report');
    const inC = await s.page.evaluate(({ C, k, org }) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const sec = [...document.querySelectorAll('[data-testid="reply"]')].find((x) => x.dataset.report === C); if (!sec) return null;
      const it = [...sec.querySelectorAll('[data-testid="item"]')].find((e) => e.dataset.key === k); const b = it?.closest('[data-testid="thing"]');
      const ctl = (nm) => { const bs = [...(it?.querySelectorAll('[data-testid="controls"] button') || [])].filter((x) => norm(x.textContent) === nm); return !bs.length ? 'absent' : bs.every((x) => x.disabled) ? 'disabled' : bs.every((x) => !x.disabled) ? 'enabled' : 'mixed'; };
      return { found: !!it, thing: b?.dataset.thing ?? null, splitFrom: b?.getAttribute('data-split-from') ?? null, reopened: it?.getAttribute('data-reopened') ?? null, dec: norm(it?.querySelector('[data-testid="decision"]')?.textContent), accept: ctl('Accept'), reject: ctl('Reject'),
        splitBlocks: [...sec.querySelectorAll('[data-testid="thing"]')].filter((x) => x.getAttribute('data-split-from') === org).length }; }, { C, k: NAME, org: ORG });
    const sp = await anSplits(s, ORG);
    const spClear = await s.page.locator(`[data-testid="thing"][data-split-from="${ORG}"]:not([data-split-elsewhere])`).first().getByRole('button', { name: 'Clear decision', exact: true }).count();
    const saved = await anSave(s); const j = saved?.json || {}; const ms = j.mappings || []; const byKey = (k) => ms.find((m) => m.key === k);
    return allF(eq(C === AO_CH ? 'A' : 'C', 'C', 'reply C has a section of its own'), inC?.found ? true : 'Name is not shown in C\'s section',
      eq([inC?.thing, inC?.splitFrom], ['t2', null], 'the block holding Name in C\'s section (t2\'s, not a Split from block)'),
      eq(inC?.dec, AN_OPEN_SPLIT(BY, AO_D_ORG), 'Name\'s text in C\'s section (W-PRO8-Δ34 (a)\'s Open after the split text)'), eq(inC?.reopened, 'split', 'Name\'s data-reopened in C\'s section'),
      eq([inC?.accept, inC?.reject], ['enabled', 'enabled'], 'Accept and Reject on Name in C\'s section'), eq(inC?.splitBlocks, 0, `blocks Split from ${ORG} in C's section`),
      eq(sp.map((x) => [x.report, x.heading, x.items]), [[AO_CH, `Split from ${ORG}`, []]], 'the authoritative Split from block (in the section where the split was made, holding no item)'),
      eq(spClear, 1, 'its Clear decision'),
      saved ? true : 'Save SDD: nothing was downloaded', !saved ? true : savedName(saved), !saved ? true : eq(j.open, [NAME], 'the saved open'),
      !saved ? true : eq(ms.map((m) => m.key).sort(), [CC, ORG].sort(), 'the saved mappings (none for Name)'),
      !saved ? true : eq(canon(byKey(ORG) ?? null), canon(AO_PREV.mappings.find((m) => m.key === ORG)), 'the saved ot:Organization, byte-identical to minimal/sdd.jsonld\'s'),
      !saved ? true : eq(byKey(CC)?.about, ORG, 'the saved Cost Center\'s about'),
      !saved ? true : eq((j.things || []).filter((x) => x.label === T2.label || JSON.stringify(x).includes(String(C))).length, 0, 'things from C in the saved SDD'),
      eq(s.requests, [], 'request log'));
  });
  // ----- end of Task AS -----

}

// ---------- run ----------
browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
const env = { harness: 'H-O1', chromium: browser.version(), node: process.version, os: `${platform()} ${release()} ${arch()}`, cpu: cpus()[0]?.model, cpuCount: cpus().length, memoryBytes: totalmem(), runnerImage: process.env.ImageOS ? `${process.env.ImageOS} ${process.env.ImageVersion || ''}`.trim() : null, mode: null, startedAt: new Date().toISOString() };
const url = arg('--url');
let server;
if (url) { BASE = url; env.mode = `published page ${url}`; }
else {
  if (!existsSync(join(DIST, 'index.html'))) { console.error('dist/index.html missing: run node tools/build-site.mjs'); process.exit(2); }
  server = await serve(); BASE = `http://127.0.0.1:${server.address().port}/`; env.mode = 'dist/ served on 127.0.0.1';
  const size = readdirSync(DIST, { recursive: true }).map((f) => join(DIST, String(f))).filter((f) => statSync(f).isFile()).reduce((a, f) => a + statSync(f).size, 0);
  // E-O3 raised to 4 MB by the registrar's ruling (2026-12-30): after the CCO 2.2 move the page carries CCO 2.2's term
  // list and the pinned v2.0.0 engines' CCO 2.0 one (v1.0's limit: 3 MB).
  timings['E-O3 bytes served'] = size; rec('E-O3: payload ≤ 4 MB', size <= 4 * 1024 * 1024, `${size} bytes`);
}
console.log(`H-O1 against ${BASE} (Chromium ${env.chromium})`);
await scenes();
// E-O1: a saved local copy opened as file://, browser offline throughout, W-JO1 end to end.
{
  const dir = mkdtempSync(join(tmpdir(), 'sdd-saved-copy-'));
  if (url) { const r = await fetch(url); writeFileSync(join(dir, 'index.html'), Buffer.from(await r.arrayBuffer())); } else copyFileSync(join(DIST, 'index.html'), join(dir, 'index.html'));
  await scene('E-O1: W-JO1 from a saved copy (file://, offline throughout)', async (s) => {
    await jo1to5(s); const saved = await s.save(); return all(sddEquals(saved, W('minimal/sdd.jsonld'), s), eq(s.requests.filter((u) => !u.startsWith('file:')), [], 'requests'));
  }, { url: pathToFileURL(join(dir, 'index.html')).href, offlineFromStart: true });
}
await browser.close(); if (server) server.close();
const out = arg('--out');
if (out) writeFileSync(out, JSON.stringify({ environment: env, measurements: timings, results }, null, 2) + '\n');
const failed = results.filter((r) => r.ok === false).length, skipped = results.filter((r) => r.ok === null).length;
const apartN = results.filter((r) => r.apart).length;
console.log((failed ? `\n${failed} of ${results.length - skipped} H-O1 checks failed` : `\nok: all ${results.length - skipped} H-O1 checks pass`) + (skipped - apartN ? `; ${skipped - apartN} skipped (pending fixtures)` : '') + (apartN ? `; ${apartN} counted apart` : ''));
process.exit(failed ? 1 : 0);
