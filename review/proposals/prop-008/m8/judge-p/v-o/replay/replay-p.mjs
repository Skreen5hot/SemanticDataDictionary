// Task P copy (judge-p): on a refused save, prints every message and the page text at the refusal.
// Judge's replay of a V-O recording (Task M: also Go to the split and Go to the confirmation, and each block's report and attributes in the dump; Task L: performs Go to the merge, and prints the block's own text, the note focused
// and every merge note; Task H; extended in Task I for CI session 100 with --to and --dump; in Task K for
// merges, dialogs, null-equivalents and a dump of merge notes, block texts and Relation choosers). Written by the judge
// (Claude, an agent) at the registrar's direction.
// usage: node replay-k.mjs <session-N.json> [--from i] [--to j] [--dump k,..] [--skip i,j,..] [--dist dir]
// Replays the recorded page interactions from event --from (a 'load') to event --to, skipping the listed events, then
// prints the status message and the thing blocks after each Split, and, before and after each event in --dump, every
// visible item (key, decision text, the reply section and thing block it is shown in). The page is a black box.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../../..');
const DIST = resolve(arg('--dist', join(ROOT, 'dist')));
const SAVEDIR = arg('--save-dir', null); // Task M: with --save-dir, each recorded save is made and its download kept there
const ev = Object.values(JSON.parse(readFileSync(process.argv[2], 'utf8')));
const to = Number(arg('--to', String(1e9))); const dump = new Set((arg('--dump', '') || '').split(',').filter(Boolean).map(Number));
const from = Number(arg('--from', '0')); const skip = new Set((arg('--skip', '') || '').split(',').filter(Boolean).map(Number));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jsonld': 'application/ld+json' };
const server = await new Promise((res) => { const s = createServer((req, rsp) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(DIST, p); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { rsp.writeHead(404); rsp.end(); return; } rsp.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); rsp.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => res(s)); });
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
// as V-O's non-project sessions (90, 120): the browser offers no folder picker, so the page shows its file fallback (CV-O3)
await context.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const page = await context.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
const settle = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const view = () => page.evaluate(() => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); return { message: norm(document.querySelector('[data-testid="message"]')?.textContent), blocks: [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].map((b) => ({ thing: b.dataset.thing ?? null, known: b.hasAttribute('data-known'), splitFrom: b.getAttribute('data-split-from'), section: (b.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), items: [...b.querySelectorAll('[data-testid="item"]')].filter((i) => i.closest('[data-testid="thing"]') === b).map((i) => i.dataset.key) })).filter((b) => b.known || b.splitFrom) }; });
// the nth thing block with this ref (as the harness names refs)
const blockLoc = async (ref, nth) => { const j = await page.evaluate(({ ref, nth }) => { const refOf = (b) => (b.hasAttribute('data-split-from') ? `split:${b.dataset.report ?? ''}|${b.getAttribute('data-split-from')}|${b.dataset.thing ?? ''}` : b.hasAttribute('data-known') ? `known:${b.dataset.thing}` : `${b.dataset.report}|${b.dataset.thing}`); const all = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')]; const m = all.map((b, j) => [refOf(b), j]).filter(([r]) => r === ref); return m[nth] ? m[nth][1] : -1; }, { ref, nth }); return j < 0 ? null : page.locator('[data-testid="things"] [data-testid="thing"]').nth(j); };
const ownButton = (loc, name) => loc.locator(`xpath=.//button[normalize-space(.)="${name}"][not(ancestor::*[@data-testid="item"])]`).first();
let dlg = null;
const items = () => page.evaluate(() => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const vis = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  return { message: norm(document.querySelector('[data-testid="message"]')?.textContent), sections: [...document.querySelectorAll('[data-testid="reply"]')].filter(vis).map((s) => (s.dataset.report || '').slice(0, 8)),
    items: [...document.querySelectorAll('[data-testid="item"]')].filter(vis).map((it) => { const b = it.closest('[data-testid="thing"]'); return { key: it.dataset.key, dec: norm(it.querySelector('[data-testid="decision"]')?.textContent), section: (it.closest('[data-testid="reply"]')?.dataset.report || '—').slice(0, 8), block: b ? (b.hasAttribute('data-known') ? `known:${b.dataset.thing}` : b.hasAttribute('data-split-from') ? `split:${b.getAttribute('data-split-from')}` : b.dataset.thing) : null, chooser: !!it.querySelector('select[aria-label="Relation"]') }; }),
    mergeNotes: [...document.querySelectorAll('[data-testid="merge-note"]')].filter(vis).map((n) => ({ text: norm(n.textContent), section: (n.closest('[data-testid="reply"]')?.dataset.report || '—').slice(0, 8), block: n.closest('[data-testid="thing"]')?.dataset.thing ?? null })),
    blockTexts: [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')].filter(vis).map((b) => ({ thing: b.dataset.thing ?? null, report: (b.dataset.report || '').slice(0, 8), attrs: [...b.attributes].map((a) => a.name + '=' + a.value.slice(0, 70)).join(' '), known: b.hasAttribute('data-known'), splitFrom: b.getAttribute('data-split-from'), section: (b.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), own: norm([...b.childNodes].filter((x) => !(x.nodeType === 1 && (x.matches('[data-testid="item"]') || x.querySelector('[data-testid="item"]')))).map((x) => x.textContent).join(' ')).slice(0, 600) })) }; });
for (let i = from; i < ev.length && i <= to; i++) {
  const e = ev[i]; if (skip.has(i)) continue;
  if (dump.has(i)) console.log(`before event ${i} (${e.t} ${e.name || ''} ${e.ref || e.key || ''}): ${JSON.stringify(await items(), null, 1)}`);
  try { await run(i, e); } catch (err) { console.log(`event ${i}: ${err.message.split('\n')[0]}`); }
  if (dump.has(i)) console.log(`after event ${i}: ${JSON.stringify(await items(), null, 1)}`);
}
async function run(i, e) {
  switch (e.t) {
    case 'load': await context.setOffline(false); await page.goto(BASE, { waitUntil: 'load' }); await context.setOffline(true); break;
    case 'file': await page.setInputFiles(e.sel, { name: e.name, mimeType: e.mime, buffer: Buffer.from(e.b64, 'base64') }); await settle(); break;
    case 'build': await page.getByLabel('Lines per batch', { exact: true }).fill(e.lines ? String(e.lines) : ''); await page.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle(); break;
    case 'paste': await page.getByLabel('Paste reply').fill(e.text); await page.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(); console.log(`event ${i}: paste (${e.text.length} characters): ${norm(await page.locator('[data-testid="status"]').first().textContent().catch(() => ''))}`); break;
    case 'name': await page.getByLabel('Your name').fill(e.n); await settle(); break;
    case 'item': { // the nth visible item with this key (as the harness counts them), and its enabled, visible button
      const ok = await page.evaluate(({ key, nth, name }) => { const vis = (el) => { for (let x = el; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden') return false; } return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); };
        const its = [...document.querySelectorAll('[data-testid="item"]')].filter(vis).filter((x) => x.dataset.key === key); const it = its[nth || 0]; const b = it && [...it.querySelectorAll('button')].find((x) => x.textContent.replace(/\s+/g, ' ').trim() === name && !x.disabled && vis(x)); if (!b) return false; b.setAttribute('data-vo-go', ''); return true; }, e);
      if (!ok) { console.log(`event ${i}: no visible ${e.name} on ${e.key} #${e.nth}`); break; }
      await page.locator('[data-vo-go]').first().click(); await page.evaluate(() => { for (const x of document.querySelectorAll('[data-vo-go]')) x.removeAttribute('data-vo-go'); }); await settle(); break; }
    case 'block': { const b = await blockLoc(e.ref, e.nth || 0); if (!b) { console.log(`event ${i}: no block ${e.ref} #${e.nth}`); break; } await ownButton(b, e.name).click(); await settle(); if (e.name === 'Split…') dlg = page.locator('[data-testid="dialog-split"]'); break; }
    case 'splitPick': { const boxes = dlg.locator('input[type="checkbox"]'); const labels = []; for (let k = 0; k < await boxes.count(); k++) labels.push(norm(await boxes.nth(k).evaluate((x) => x.closest('label')?.textContent || ''))); console.log(`event ${i}: Split dialog lists ${JSON.stringify(labels)}; checking ${JSON.stringify(e.labels)}`); for (const j of e.js) await boxes.nth(j).check(); break; }
    case 'splitGo': { const go = dlg.getByRole('button', { name: 'Split', exact: true }); console.log(`event ${i}: Split enabled: ${await go.isEnabled()}`); await go.click(); await settle(); console.log(`event ${i}: after Split: ${JSON.stringify(await view())}`); break; }
    case 'relation': { const it = page.locator(`[data-testid="item"][data-key="${e.key.replace(/"/g, '\\"')}"]`).nth(e.nth || 0); await it.locator('select[aria-label="Relation"]').selectOption(e.v); await settle(); break; }
    case 'bulk': await page.getByRole('button', { name: /^Accept all \d+ validated$/ }).click(); await settle(); break;
    case 'dialog': await page.getByRole('dialog').getByRole('button', { name: e.name, exact: true }).click(); await settle(); break;
    case 'mergePick': { const d = page.locator('[data-testid="dialog-merge"]'); let jj = e.j; if (e.byLabel) { const labs = await d.locator('input[type="radio"]').evaluateAll((xs) => xs.map((x) => (x.closest('label')?.textContent || '').replace(/\s+/g, ' ').trim())); jj = labs.findIndex((t) => t === e.label || t.startsWith(e.label + ' ')); } const r = d.locator('input[type="radio"]').nth(jj); console.log(`event ${i}: Merge dialog, choosing ${JSON.stringify(norm(await r.evaluate((x) => x.closest('label')?.textContent || '')))} (recorded ${JSON.stringify(e.label)})`); await r.check(); break; }
    case 'mergeGo': await page.locator('[data-testid="dialog-merge"]').getByRole('button', { name: 'Merge', exact: true }).click(); await settle(); break;
    case 'dlgCancel': await page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); break;
    case 'dlgDismiss': if (e.how === 'Escape') await page.keyboard.press('Escape'); else await page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click(); await settle(); break;
    case 'nullEq': { const it = page.locator(`[data-testid="item"][data-key="${e.key.replace(/"/g, '\\"')}"]`).nth(e.nth || 0); const f = it.getByLabel(/null/i).first(); await f.click(); await f.press('Control+a'); await f.press('Delete'); await page.keyboard.type(e.v); if (e.mode === 'enter') await page.keyboard.press('Enter'); else await page.keyboard.press('Tab'); await settle(); break; }
    case 'clearThingAct': { const btn = e.merge && e.nth !== undefined ? page.locator('[data-testid="merge-note"]').filter({ visible: true }).nth(e.nth).getByRole('button', { name: 'Clear decision', exact: true }) : page.locator('[data-testid="merge-note"] button, [data-testid="thing"][data-split-from] button').filter({ hasText: 'Clear decision' }).first(); await btn.click(); await settle(); break; }
    case 'goToElse': { const r = await page.evaluate(({ j, kind }) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const el = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')][j]; if (!el) return null; const a = [...el.querySelectorAll(`[data-testid="go-to-${kind}"]`)].find((x) => x.closest('[data-testid="thing"]') === el); if (a) a.setAttribute('data-vo-go', ''); return { thing: el.dataset.thing ?? null, splitFrom: el.getAttribute('data-split-from'), known: el.hasAttribute('data-known'), section: (el.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), own: norm([...el.childNodes].filter((x) => !(x.nodeType === 1 && (x.matches('[data-testid="item"]') || x.querySelector('[data-testid="item"]')))).map((x) => x.textContent).join(' ')).slice(0, 400), link: !!a }; }, { j: e.j, kind: e.kind });
      console.log(`event ${i}: Go to the ${e.kind} on block #${e.j} ${JSON.stringify(r)}`); if (!r?.link) break;
      await page.locator('[data-vo-go]').first().click(); await page.evaluate(() => { for (const x of document.querySelectorAll('[data-vo-go]')) x.removeAttribute('data-vo-go'); }); await page.waitForTimeout(300);
      const fz = await page.evaluate(() => { const a = document.activeElement; const th = a && a.closest('[data-testid="thing"]'); return { at: a ? `${a.tagName}[${a.getAttribute('data-testid') || ''}]` : null, inConfirmation: !!(a && a.closest('[data-testid="confirmation"]')), thing: th?.dataset.thing ?? null, splitFrom: th?.getAttribute('data-split-from') ?? null, known: !!th?.hasAttribute('data-known'), section: (th?.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8) }; });
      console.log(`event ${i}: focus: ${JSON.stringify(fz)}`); break; }
    case 'goToMerge': { const r = await page.evaluate(({ j }) => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const el = [...document.querySelectorAll('[data-testid="things"] [data-testid="thing"]')][j]; if (!el) return null; const a = [...el.querySelectorAll('[data-testid="go-to-merge"]')].find((x) => x.closest('[data-testid="thing"]') === el); const own = norm([...el.childNodes].filter((x) => !(x.nodeType === 1 && (x.matches('[data-testid="item"]') || x.querySelector('[data-testid="item"]')))).map((x) => x.textContent).join(' ')); if (a) a.setAttribute('data-vo-go', ''); return { thing: el.dataset.thing, known: el.hasAttribute('data-known'), section: (el.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), own, link: !!a }; }, { j: e.j });
      console.log(`event ${i}: Go to the merge on block #${e.j} ${JSON.stringify(r)}`); if (!r?.link) break;
      await page.locator('[data-vo-go]').first().click(); await page.evaluate(() => { for (const x of document.querySelectorAll('[data-vo-go]')) x.removeAttribute('data-vo-go'); }); await page.waitForTimeout(300);
      const fz = await page.evaluate(() => { const norm = (t) => (t || '').replace(/\s+/g, ' ').trim(); const a = document.activeElement; const n = a && a.closest('[data-testid="merge-note"]'); return n ? { text: norm(n.textContent), section: (n.closest('[data-testid="reply"]')?.dataset.report || '').slice(0, 8), block: n.closest('[data-testid="thing"]')?.dataset.thing ?? null } : { at: a?.tagName }; });
      console.log(`event ${i}: focus: ${JSON.stringify(fz)}; merge notes: ${JSON.stringify((await items()).mergeNotes)}`); break; }
    case 'save': if (SAVEDIR) { let dl = null; const h = (d) => { dl = d; }; page.on('download', h); await page.getByRole('button', { name: 'Save SDD', exact: true }).click(); await settle(); const t0 = Date.now(); while (!dl && Date.now() - t0 < 2500) await page.waitForTimeout(100); page.off('download', h); if (dl) { const fp = join(SAVEDIR, `save-event-${i}.jsonld`); writeFileSync(fp, readFileSync(await dl.path())); console.log(`event ${i}: saved ${fp}`); } else { const all = await page.evaluate(() => [...document.querySelectorAll('[data-testid="message"]')].map((m) => (m.innerText || '').replace(/\s+/g, ' ').trim())); const body = await page.evaluate(() => document.body.innerText); const j = body.indexOf('Nothing was saved'); console.log(`event ${i}: no download; messages ${JSON.stringify(all)}; page text at the refusal ${JSON.stringify(j >= 0 ? body.slice(j, j + 600) : '')}`); } } break;
    case 'keep': case 'step': case 'FAIL': case 'export': case 'unnamedAttempt': case 'mergeOn': case 'nullEqNoop': case 'remark': break;
    default: console.log(`event ${i}: not replayed: ${e.t}`);
  }
}
await browser.close(); server.close();
