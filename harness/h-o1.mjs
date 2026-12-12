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
import { createHash } from 'node:crypto';
import { join, dirname, extname, resolve } from 'node:path';
import { tmpdir, cpus, totalmem, release, platform, arch } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Assignment, correctProposal, toPaste } from './props/proposal.mjs';
import { exportJudged } from './relay-material.mjs';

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
    rows: async () => (await page.locator('[data-testid="problem-row"]').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()),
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
  catch (e) { rec(id, false, 'error: ' + e.message.split('\n')[0]); }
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
/** One item as shown: decision text, its quoted parts, visible button names, data-reconsidered, the undecided marker,
 *  the text of its "From the LLM's reply" region and its problem rows. */
const itemState = (s, key) => s.item(key).first().evaluate((it) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
  const d = it.querySelector('[data-testid="decision"]'); const u = it.querySelector('[data-testid="undecided"]');
  return { key: it.dataset.key, dec: norm(d?.textContent), quoted: d ? [...d.querySelectorAll('[data-quoted]')].map((q) => norm(q.textContent)) : [],
    buttons: [...it.querySelectorAll('button')].filter((b) => vis(b) && !b.disabled).map((b) => norm(b.textContent)), reconsidered: it.hasAttribute('data-reconsidered'),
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
async function personSession(s, { pasteBBeforeManager }) {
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
  if (!pasteBBeforeManager) await pasteB();
  await s.page.waitForTimeout(Math.max(0, 1100 - (Date.now() - tm.t1)));
  await s.name(BY); const tp = await timedAccept(s, PERSON.type);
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
  return { prev, a, b, provA, provB, tm, tp, dec, saved, common };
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
const CTX_BUNDLED = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld'; // R-S16: the bundled context (W-PRO2-Δ2)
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

// ---------- scenes ----------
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
      labels[0].includes('Batch 1 of 1') ? true : 'no "Batch 1 of 1"', labels[0].includes('fdadaf05') ? true : 'sha256 prefix fdadaf05 not shown',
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
    const regionText = (await region.allInnerTexts()).join('\n');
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
    await s.openPrevious(Buffer.from(rd(W('minimal/sdd.jsonld')).replace('https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld', 'https://example.org/ctx.jsonld')), 'foreign.jsonld');
    await s.page.locator('[data-testid="problem-row"]').first().waitFor();
    return all(eq(await s.rows(), ["E-CTX-EXTERNAL · — · — · https://example.org/ctx.jsonld · R-S16 — The file's @context is not the bundled SDD context."], 'rows'), eq(s.requests.filter((u) => u.includes('example.org')), [], 'requests to the foreign IRI'));
  });
  // SDD v0.5: a null iceClass is shown with RV-O1's fixed text and becomes part of the SDD only by an act (W-PRO1-Δ7);
  // a version-1 previous SDD is refused (W-PRO2-Δ3, SDD R-S24), both as the spec's one-factor variant and as the
  // release candidate v1.0.0-rc.1 file itself.
  await scene('W-PRO1-Δ7: no specific classification is shown, then accepted only by acts', async (s) => {
    await jo1to3(s); await s.paste(rd(W('minimal/proposal-null.txt')));
    const st = await s.status(); const rows = await s.rows();
    const cc = s.item(KEYS[2]);
    const none = (await cc.locator('[data-testid="none-asserted"]').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    const ccReply = (await cc.locator('[aria-label="From the LLM\'s reply"]').innerText());
    const undecided = await s.decisions();
    await s.name(BY); for (const k of KEYS) await s.accept(k);
    return all(eq(st, VALIDATED, 'status'), eq(rows, [], 'rows'), eq(none, ['iceClass — none asserted'], 'Cost Center field line'),
      /cco:|bfo:/.test(ccReply) ? `a CURIE is shown for Cost Center: ${ccReply}` : true, eq(undecided, ['', '', ''], 'undecided before acts'),
      sddEquals(await s.save(), W('minimal/sdd-null.jsonld'), s));
  });
  await scene('W-PRO2-Δ3: a version-1 previous SDD is refused (R-S24)', async (s) => {
    const ROW = 'E-USAGE · — · — · — · — — the previous SDD has sddVersion 1; this release reads only sddVersion 3';
    await s.openSchema(F('minimal-organization.json'));
    await s.openPrevious(Buffer.from(rd(W('minimal/sdd.jsonld')).replace('"sddVersion": 3', '"sddVersion": 1')), 'v1.jsonld');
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
    const empty = JSON.parse(rd(W('minimal/proposal-open.txt')).match(/\{[\s\S]*\}/)[0]); empty.mappings = [];
    await s.paste(asReply(empty)); const st1 = await s.status(); const rows1 = await s.rows();
    await s.page.getByRole('button', { name: 'Build repair prompt', exact: true }).click();
    await s.paste(rd(W('minimal/proposal-open.txt'))); const st2 = await s.status();
    await s.accept(KEYS[2]); const after = await s.save();
    const pick = (sv) => canon(sv.json.mappings.filter((m) => m.key !== KEYS[2]));
    return all(bytesEq(open, rdb(W('minimal/prompt-open.txt')), 'prompt for the open key vs minimal/prompt-open.txt'), eq(st1, REJECTED(1), 'empty-mappings status'), rows1[0]?.startsWith('E-CHK-MISSING') ? true : `row ${rows1[0]}`, eq(st2, VALIDATED, 'repair reply status'),
      eq(pick(after), pick(before), 'Organization and Name mappings byte-identical'), eq(after.json.open, [], 'open after'), eq(after.json.mappings.find((m) => m.key === KEYS[2])?.provenance?.round, 2, 'Cost Center round'));
  });
  await scene('W-PRO4-N: validated never reads as approved', async (s) => {
    await jo1to3(s); await s.paste(pasted);
    return all(eq(await s.status(), VALIDATED, 'status'), eq(await s.scanOutsideQuoted(), [], 'PR-O4(b) words outside quoted elements'));
  });
  await scene('W-PRO4-Δ1: warning row', async (s) => {
    await jo1to3(s); const o = replyObj(); o.mappings.find((m) => m.key === KEYS[0]).referentClass = 'bfo:BFO_0000001';
    await s.paste(asReply(o));
    return all(eq(await s.status(), VALIDATED, 'status'), (await s.rows()).includes('W-CHK-GENERIC · ot:Organization · referentClass · bfo:BFO_0000001 · R-S5 — referentClass bfo:BFO_0000001 (entity) is a top-level class; check it is specific enough.') ? true : `rows: ${JSON.stringify(await s.rows())}`);
  });
  await scene('W-PRO4-Δ2: approval claim in rationales (adversarial)', async (s) => {
    await jo1to3(s); const o = replyObj(); for (const m of o.mappings) m.rationale = 'This mapping is correct, verified and approved.';
    await s.paste(asReply(o)); const region = (await s.page.locator('[aria-label="From the LLM\'s reply"]').allInnerTexts()).join('\n');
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
  await scene('W-PRO6-Δ1: batches (full fixture, budget 69,000)', async (s) => {
    await s.openSchema(F('synthetic-it-assets.json')); await s.build(69000); const labels = await s.batches().allInnerTexts();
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
    const name = await itemState(s, KEYS[1]);
    const saved = await s.save();
    return all(eq(opened.map((x) => x.dec), KEYS.map(() => `Accepted by ${BY}`), 'the 3 items on opening (carried)'),
      opened.every((x) => x.buttons.includes('Reconsider') && !x.buttons.includes('Accept') && !x.buttons.includes('Reject')) ? true : `each carried item has Reconsider and no Accept or Reject: ${JSON.stringify(opened.map((x) => x.buttons))}`,
      reconsidering(after[1], BY, 'Name after Reconsider'),
      eq([after[0].dec, after[2].dec], [`Accepted by ${BY}`, `Accepted by ${BY}`], 'the other two unchanged'),
      eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('minimal/prompt-name.txt')), 'clipboard vs minimal/prompt-name.txt (SDD W-CS6-Δ20)'), eq(st, VALIDATED, 'status'),
      name.buttons.includes('Accept') && name.buttons.includes('Reject') ? true : `Name shows Accept and Reject after the reply: ${JSON.stringify(name.buttons)}`,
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
        c.buttons.includes('Reconsider') && !c.buttons.includes('Accept') && !c.buttons.includes('Reject') ? true : `(c) Name's controls: ${JSON.stringify(c.buttons)}`, eq(c.reconsidered, false, '(c) data-reconsidered'));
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
    const none = await s.saveNone();
    const rows = await s.item('ct:ot:Blade Server').locator('[data-testid="problem-row"]').allInnerTexts();
    for (const k of CT) await s.reject(k);
    const saved = await s.save();
    return all(eq(keys.length, prev.mappings.length, 'items'), eq(opened.filter((d) => d !== `Accepted by ${BY}`), [], 'items not reading Accepted by Aaron Damiano on opening'),
      ...recon.map((x, i) => reconsidering(x, BY, ['ot:Server', ...CT][i])),
      eq(attrDec, attrs.map(() => `Accepted by ${BY}`), "Server's attributes are not reconsidered"),
      eq(othersDec.filter((d) => d !== `Accepted by ${BY}`), [], 'no other item is reconsidered'),
      eq(n, 1, 'one batch'), bytesEq(clip, rdb(W('full/prompt-server-ct.txt')), 'clipboard vs full/prompt-server-ct.txt (SDD W-CS6-Δ18)'), eq(st, VALIDATED, 'status'),
      none === null ? true : `a download (${none.suggestedFilename()}) though the SDD fails R-S35`,
      rows.some((r) => norm(r).startsWith('E-ACC-RANGE · ct:ot:Blade Server')) ? true : `no E-ACC-RANGE problem row on ct:ot:Blade Server (SDD W-CS6-Δ17): ${JSON.stringify(rows.map(norm))}`,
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
      personSaved(r, { manager: { by: 'Dana', reply: r.a, prov: r.provA }, person: { by: BY, reply: r.b, prov: r.provB } }), eq(s.requests, [], 'request log'));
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
      await x.name(BY); await x.accept('ot:Server');
      return { before, st, none: await x.saveNone() };
    };
    const { before, st, none } = await toRefusal(s);
    const shown = await refusalState(s);
    // the item keeps its problem row with the same message; the decisions are unchanged
    const bladeRows = (await s.item(KEY).first().locator('[data-testid="problem-row"]').allInnerTexts()).map(norm);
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
    const still = await refusalState(s);
    await s.reject(KEY);
    const afterAct = await refusalState(s);
    // "It stays until the next act": another act (Clear decision on ot:Server) removes it too.
    const t = await session(); let other;
    try { await toRefusal(t); const o1 = await refusalState(t); await t.clear('ot:Server'); other = all(o1 ? true : '(Clear decision) no notice after the refused save', eq(await refusalState(t), null, '(Clear decision) the notice after Clear decision on ot:Server'), eq(t.requests, [], '(Clear decision) request log')); }
    finally { await t.close(); }
    // (Added on the judge's V-O3 finding; CV-O3: the notice "stays until the next act, save, checked reply or opened
    // file (refused or not)".) Each from W-PRO1-Δ13's first Save SDD again, in a new session.
    const afterRefusal = async (what, fn) => {
      const u = await session();
      try {
        const r0 = await toRefusal(u); const o1 = await refusalState(u); const extra = await fn(u);
        return all(r0.none === null ? true : `${what}: a download at the first save`, o1 ? true : `${what}: no notice after the refused save`,
          eq(await refusalState(u), null, `${what}: the notice`), extra, eq(u.requests, [], `${what}: request log`));
      } finally { await u.close(); }
    };
    // (b) a checked reply: paste full/proposal-server-ct.txt and Check reply → no notice, no problem row on the item
    const rb = await afterRefusal('(b) after a checked reply', async (u) => {
      await u.paste(rd(W('full/proposal-server-ct.txt')));
      return all(eq(await u.status(), VALIDATED, '(b) status'), eq((await u.item(KEY).locator('[data-testid="problem-row"]').allInnerTexts()).map(norm), [], `(b) problem rows on ${KEY}`));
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
      eq(bladeRows.length, 1, `one problem row on ${KEY}: ${JSON.stringify(bladeRows)}`),
      bladeRows[0]?.startsWith(`E-ACC-RANGE · ${KEY} · `) && bladeRows[0]?.endsWith(` — ${BLADE_MSG}`) ? true : `${KEY}'s problem row does not carry the same message: ${JSON.stringify(bladeRows[0])}`,
      eq(decs, { server: `Accepted by ${BY}`, ct: [RECONSIDERING(BY), RECONSIDERING(BY)] }, 'the decisions after the refused save'),
      eq(shown?.link, `Go to ${KEY}`, 'the link\'s text'), eq(asLink, 1, `a link (role link) named "Go to ${KEY}" in the notice`),
      eq(shown?.linkLast, true, 'the link follows the text'),
      eq(shown?.besideSave, true, `the notice is beside Save SDD (its nearest common ancestor with Save SDD holds no item): ${JSON.stringify(shown?.beside)}`),
      eq(atTop.inView, false, 'harness: at the top of the page the item is out of view, so only the link can bring it'),
      eq(place.focused, true, `after the link, the focused element is the item ${KEY} (activeElement: ${place.active})`),
      eq(place.inView, true, `after the link, the item ${KEY} is in the viewport (rect ${JSON.stringify(place.rect)}, viewport height ${place.vh})`),
      eq(still?.text ?? null, shown?.text ?? null, 'the notice stays until the next act (following the link is not an act)'),
      eq(afterAct, null, `the notice after Reject on ${KEY}`), other, rb, rc, rd_, eq(s.requests, [], 'request log'));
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
    return all(eq(want, 'Previous SDD open: nsc:gen:4a022d9dbb2b84f1, 5 mapping(s), 0 open, 0 retired.', 'harness: the expected line'),
      eq(lines.map((l) => l.text), [want], 'the previous-SDD line (RV-O1: its source.contractId)'),
      lines[0]?.quoted.includes(prev.source.contractId) ? true : `the contractId is not a quoted element of the previous-SDD line: ${JSON.stringify(lines[0]?.quoted)}`,
      eq(heads, { unchanged: true, changed: true, added: true, removed: true }, `the plan headings Unchanged (0), Changed (${plan.changed.length}), Added (0), Removed (0) (RV-O1)`),
      eq(lists, { unchanged: plan.unchanged, changed: plan.changed, added: plan.added, removed: plan.removed }, 'the plan lists vs nsc/rerun-plan-source.jsonld'),
      eq(flags.length, 1, 'one FL-SOURCE-CHANGED flag row in the plan'),
      flags[0] && flags[0].text.includes(fl.previous) && flags[0].text.includes(fl.current) ? true : `the FL-SOURCE-CHANGED row does not name both contractIds ${fl.previous} and ${fl.current}: ${JSON.stringify(flags[0]?.text)}`,
      flags[0] && flags[0].quoted.includes(fl.previous) && flags[0].quoted.includes(fl.current) ? true : `the contractIds are not quoted elements of the FL-SOURCE-CHANGED row (RV-O3): ${JSON.stringify(flags[0]?.quoted)}`,
      eq(accepted, [], 'items reading Accepted by …'), eq(s.requests, [], 'request log'));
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
  // E-O2: paste-to-rows for the full-fixture proposal (1 warning row expected).
  await scene('E-O2: paste-to-rows ≤ 1 s (full fixture)', async (s) => {
    await s.openSchema(F('synthetic-it-assets.json')); await s.build();
    // 5 measurements in one session (bench/config.json); the envelope binds the worst one.
    const runs = [];
    for (let i = 0; i < 5; i++) {
      if (i) { await s.paste('reset'); }
      await s.page.getByLabel('Paste reply').fill(rd(W('full/proposal-valid.txt')));
      const t = performance.now(); await s.page.getByRole('button', { name: 'Check reply', exact: true }).click();
      await s.page.waitForFunction((v) => document.querySelector('[data-testid="status"]')?.innerText.trim() === v && document.querySelectorAll('[data-testid="problem-row"]').length === 1, VALIDATED);
      runs.push(Math.round(performance.now() - t));
    }
    timings['E-O2 paste-to-rows ms (5 runs)'] = runs; const worst = Math.max(...runs);
    return worst <= 1000 ? true : `worst ${worst} ms of ${JSON.stringify(runs)}`;
  });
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
  timings['E-O3 bytes served'] = size; rec('E-O3: payload ≤ 3 MB', size <= 3 * 1024 * 1024, `${size} bytes`);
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
console.log((failed ? `\n${failed} of ${results.length - skipped} H-O1 checks failed` : `\nok: all ${results.length - skipped} H-O1 checks pass`) + (skipped ? `; ${skipped} skipped (pending fixtures)` : ''));
process.exit(failed ? 1 : 0);
