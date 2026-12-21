// Task V self-test (the judge, Claude, an agent): the UAT-2 checker of harness/h-o3.mjs against mock.mjs, a page written
// from the UI contract's UAT-2 rows and CV-O4 only, and against eleven mutations of it, each of which must be caught.
//   node review/proposals/prop-008/m8/judge-v/selftest/run.mjs   (from a folder whose node_modules holds playwright)
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mockHtml } from './mock.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const rd = (p) => readFileSync(p, 'utf8'); const W = (p) => join(ROOT, 'fixtures/witnesses', p); const F = (p) => p; const BY = 'Aaron Damiano';
const eq = (a, b, what) => (JSON.stringify(a) === JSON.stringify(b) ? true : `${what}: got ${JSON.stringify(a)?.slice(0, 300)}, want ${JSON.stringify(b)?.slice(0, 300)}`);
const allF = (...xs) => { const f = xs.filter((x) => x !== true); return f.length ? f.join(' | ') : true; };
const draftItems = null;
// the Task V functions of the committed harness/h-o3.mjs, from its Task V marker to its first UAT-2 scene
const block = rd(join(ROOT, 'harness/h-o3.mjs')); const code = block.slice(block.indexOf('// ----- Task V: UAT-2'), block.indexOf("await scene('W-PRJ-Δ17"));
const mod = new Function('rd', 'join', 'ROOT', 'W', 'F', 'BY', 'eq', 'allF', 'draftItems', 'readFileSync', `${code}; return { savedView, cv04Check, scene17Texts, follow, followAll, termLabel, INDEX17, shownConn };`)(rd, join, ROOT, W, F, BY, eq, allF, draftItems, readFileSync);
const full = JSON.parse(rd(W('full/sdd.jsonld')));
const j21 = JSON.parse(JSON.stringify(full)); const gone = ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'];
j21.mappings = j21.mappings.filter((m) => !gone.includes(m.key)); j21.things = j21.things.filter((t) => t.key !== 'ot:Organization'); j21.open = gone.slice().sort();
const browser = await chromium.launch(); const out = [];
async function view(html) { const p = await browser.newPage(); await p.setContent(html); const s = { p, settle: () => p.waitForTimeout(30), rawTitle: async () => (await p.locator('[data-testid="pane-title"]').innerText()).trim(), requests: [] }; return { s, v: await mod.savedView(s) }; }
const report = (what, r, wantTrue) => { const ok = wantTrue ? r === true : r !== true; out.push(ok); console.log(`${ok ? 'ok  ' : 'BAD '} ${what}${r === true ? '' : ': ' + String(r).slice(0, 500)}`); };
{ const { s, v } = await view(mockHtml(full, mod.termLabel)); report('full, review form: cv04Check', mod.cv04Check(v, full, 'mock'), true); report('full: scene17Texts', mod.scene17Texts(v, full), true);
  report('full: links a-d', await mod.followAll(s, ['a', 'b', 'c', 'd']), true); await s.p.close(); }
{ const { s, v } = await view(mockHtml(full, mod.termLabel, { form: 'none' })); report('full, no review: cv04Check', mod.cv04Check(v, full, 'mock', { form: 'none' }), true); report('no review: links a-c', await mod.followAll(s, ['a', 'b', 'c']), true); await s.p.close(); }
{ const { v } = await view(mockHtml(j21, mod.termLabel)); report('Δ21 SDD: cv04Check', mod.cv04Check(v, j21, 'mock'), true);
  report('Δ21: first row text', eq(v.index[0]?.rel?.text, 'Department: Person → is affiliated with → ot:Organization (not resolved: this SDD has no type mapping for it)', 'row'), true);
  report('Δ21: Person conn', eq(mod.shownConn(v.cards.find((x) => x.key === 'ot:Person')), [['at:Person/Department', 'at:Person/Manager'], ['at:Person/Manager', 'at:Hardware/Owner']], 'p'), true); }
// mutations: each must be caught
const muts = [
  ['Blade Server row links Server by class (to Laptop)', (h) => h.replace(/(data-key="ct:ot:Blade Server" data-kind="containment">.*?data-end="target" data-node=")ot:Server/s, '$1ot:Laptop')],
  ['a details open', (h) => h.replace('<details data-testid="rel-details">', '<details data-testid="rel-details" open>')],
  ['Manager suffix lowercased', (h) => h.replace(`in the <span data-quoted>Manager</span> role`, `in the <span data-quoted>manager</span> role`)],
  ['an Outgoing heading count wrong', (h) => h.replace('Outgoing (2)', 'Outgoing (3)')],
  ['a button in a card', (h) => h.replace('<h4 data-testid="connections-heading">', '<button>x</button><h4 data-testid="connections-heading">')],
  ['the index after the review', (h) => { const m = h.match(/<section data-testid="relationship-index">.*?<\/section>/s)[0]; return h.replace(m, '').replace('</div><div style', m + '</div><div style'); }],
  ['Laptop shows a word beside No relationships mapped', (h) => h.replace('<p data-testid="no-relationships">No relationships mapped</p>', '<p data-testid="no-relationships">No relationships mapped</p> none')],
  ['Accepted by of the Owner row in the index changed time', (h) => { const i = h.indexOf('<section data-testid="relationship-index">'); return h.slice(0, i) + h.slice(i).replace(/(data-key="at:Hardware\/Owner".*?data-testid="accepted-by"><span data-quoted>Aaron Damiano<\/span>, <span data-quoted>)[^<]*/s, '$12000-01-01T00:00:00Z'); }],
  ['a review item without its first line', (h) => h.replace(/(<div data-testid="item" data-key="at:Software\/Installed On">)<div data-testid="rel-text">.*?<\/div>/s, '$1')],
];
for (const [what, f] of muts) { const { s, v } = await view(mockHtml(full, mod.termLabel, { mutate: f })); const r = allF(mod.cv04Check(v, full, 'mock'), mod.scene17Texts(v, full)); report(`mutation caught: ${what}`, r, false); await s.p.close(); }
{ const { s } = await view(mockHtml(full, mod.termLabel, { mutate: (h) => h.replace("c.scrollIntoView();c.focus();", "") })); report('mutation caught: a link that focuses nothing', await mod.followAll(s, ['a']), false); }
{ const { s } = await view(mockHtml(full, mod.termLabel, { mutate: (h) => h.replace("e.preventDefault();", "") })); report('mutation caught: a link that changes the address', await mod.followAll(s, ['b']), false); }
await browser.close(); console.log(out.every(Boolean) ? 'SELFTEST OK' : 'SELFTEST FAILED'); process.exitCode = out.every(Boolean) ? 0 : 1;
