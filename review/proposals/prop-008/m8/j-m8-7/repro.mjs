// J-M8-7 repro (the independent judge, Claude, an agent, Task S): an item's details lines, against CV-O2 *Details* as
// answered on S-Q1 (prop-008 546bab6) and its follow-up (f1168fb: a class as two quoted elements; in `Previous SDD
// {object}.{member}: {value}` only the value quoted) (RV-O1, UI-CONTRACT "Details"). Usage:
// NODE_PATH=<a folder holding playwright> node repro.mjs <dist dir>
// Prints each `data-testid="detail-line"` of three items, with every quoted element (`data-quoted`) shown as ⟨…⟩, the
// lines the text requires, then VERDICT lines.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = resolve(new URL('../../../../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const W = (p) => join(ROOT, 'fixtures/witnesses', p), F = (p) => join(ROOT, 'fixtures/jira-assets', p);
const b = await chromium.launch(); const c = await b.newContext();
await c.addInitScript(() => { Object.defineProperty(window, 'showDirectoryPicker', { value: undefined, configurable: true }); });
const settle = (p) => p.waitForTimeout(400);
/** The details lines of `key`'s item: each line's text with its quoted elements marked ⟨…⟩ (closed details, textContent). */
const lines = (p, key) => p.evaluate((key) => {
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const it = document.querySelector(`[data-testid="item"][data-key="${CSS.escape(key)}"]`); const d = it?.querySelector('[data-testid="item-details"]');
  const mark = (l) => { const x = l.cloneNode(true); x.querySelectorAll('[data-quoted]').forEach((q) => q.replaceWith(`⟨${norm(q.textContent)}⟩`)); return norm(x.textContent); };
  // with no detail-line on the page, its details paragraphs are shown instead, marked (not as such lines)
  if (d && !d.querySelector('[data-testid="detail-line"]')) return [...d.querySelectorAll('p, .detail')].map((l) => `(not a detail-line) ${mark(l)}`);
  return d ? [...d.querySelectorAll('[data-testid="detail-line"]')].map((l) => { const x = l.cloneNode(true); x.querySelectorAll('[data-quoted]').forEach((q) => q.replaceWith(`⟨${norm(q.textContent)}⟩`)); return norm(x.textContent); }) : null;
}, key);
// The previous SDD, minimal/sdd-things.jsonld: its mappings' provenance and acceptance members, in the order it holds them
const prev = JSON.parse(readFileSync(W('minimal/sdd-things.jsonld'), 'utf8'));
const prevLines = (key) => { const m = prev.mappings.find((x) => x.key === key); return ['provenance', 'acceptance'].flatMap((o) => Object.entries(m[o]).map(([k, v]) => `Previous SDD ${o}.${k}: ⟨${v === null ? 'null' : v}⟩`)); };
const L = { 'cco:ont00000853': 'Descriptive Information Content Entity', 'cco:ont00001180': 'Organization', 'cco:ont00001014': 'Proper Name' }; // ontology/term-list.json
// f1168fb (S-Q1 follow-up): a class is two quoted elements, the CURIE and the term list's label, with ` (` and `)` unquoted
const cl = (c) => `⟨${c}⟩ (⟨${L[c]}⟩)`;
const results = [];
const judge = (what, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); results.push([what, ok]);
  console.log(`== ${what}\n  shown:\n${(got && got.length ? got : ['(none)']).map((l) => `    ${l}`).join('\n')}\n  the text requires:\n${want.map((l) => `    ${l}`).join('\n')}`); };
// (1) A carried type and a carried attribute: open minimal/sdd-things.jsonld as the previous SDD, then minimal-organization-v2.json
{
  const p = await c.newPage(); await p.goto(pathToFileURL(join(resolve(process.argv[2]), 'index.html')).href);
  await p.setInputFiles('input[aria-label="Open previous SDD"]', W('minimal/sdd-things.jsonld')); await settle(p);
  await p.setInputFiles('input[aria-label="Open schema"]', F('minimal-organization-v2.json')); await settle(p);
  // CV-O2: `Key: {key}`; then for each comparison row `{row}: LLM recommends {value} · Previous SDD {value} · Selected for
  // saving {value}` (`—` for a cell with no value; no reply is shown, so `LLM recommends —`); no reply line; then one
  // `Previous SDD {object}.{member}: {value}` per member of provenance, then of acceptance, in the SDD's order.
  judge('ot:Organization (carried type)', await lines(p, 'ot:Organization'), ['Key: ⟨ot:Organization⟩',
    `Information classification: LLM recommends — · Previous SDD ${cl('cco:ont00000853')} · Selected for saving ${cl('cco:ont00000853')}`,
    `Describes: LLM recommends — · Previous SDD ${cl('cco:ont00001180')} · Selected for saving ${cl('cco:ont00001180')}`, ...prevLines('ot:Organization')]);
  // The attribute's comparison rows are those its table shows (CV-O2); the judge requires its Information classification,
  // About and Role lines as the SDD holds them (a thing by its key, a role exactly as held) and the member lines.
  const nm = await lines(p, 'at:Organization/Name') || [];
  const want = ['Key: ⟨at:Organization/Name⟩', `Information classification: LLM recommends — · Previous SDD ${cl('cco:ont00001014')} · Selected for saving ${cl('cco:ont00001014')}`,
    'About: LLM recommends — · Previous SDD ⟨ot:Organization⟩ · Selected for saving ⟨ot:Organization⟩', 'Role: LLM recommends — · Previous SDD ⟨designates⟩ · Selected for saving ⟨designates⟩'];
  const rel = nm.filter((l) => /^Relation: /.test(l)); // a Relation line, if the table shows that row, is not judged here
  judge('at:Organization/Name (carried attribute; a Relation line, if any, not judged)', nm.filter((l) => !/^Relation: /.test(l)), [...want, ...prevLines('at:Organization/Name')]);
  if (rel.length) console.log(`  (Relation line shown: ${rel.join(' | ')})`);
  await p.close();
}
// (2) A null value: open minimal-organization.json, Build prompt, paste minimal/proposal-null.txt (Cost Center's iceClass null)
{
  const p = await c.newPage(); await p.goto(pathToFileURL(join(resolve(process.argv[2]), 'index.html')).href);
  await p.setInputFiles('input[aria-label="Open schema"]', F('minimal-organization.json')); await settle(p);
  await p.getByRole('button', { name: 'Build prompt', exact: true }).click(); await settle(p);
  await p.getByLabel('Paste reply').fill(readFileSync(W('minimal/proposal-null.txt'), 'utf8')); await p.getByRole('button', { name: 'Check reply', exact: true }).click(); await settle(p);
  const cc = await lines(p, 'at:Organization/Cost Center') || [];
  // CV-O2: "any other value (…, `null`) exactly as held", quoted; no previous SDD is open and nothing is selected: `—`
  judge('at:Organization/Cost Center: its Information classification line (a null in the reply)', cc.filter((l) => /^(\(not a detail-line\) )?Information classification: /.test(l)), ['Information classification: LLM recommends ⟨null⟩ · Previous SDD — · Selected for saving —']);
  judge('at:Organization/Cost Center: its key line, first', cc.slice(0, 1), ['Key: ⟨at:Organization/Cost Center⟩']);
  await p.close();
}
for (const [w, ok] of results) console.log(`VERDICT ${w}: ${ok ? 'as the text requires' : 'DIFFERS from the text'}`);
console.log(`VERDICT J-M8-7 present: ${results.some(([, ok]) => !ok)}`);
await b.close();
