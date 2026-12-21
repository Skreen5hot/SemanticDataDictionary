// Embedded-digest check (SDD §11, SDD-F50). Independent of how witnesses are produced: it reads only bytes and
// the hash relations the spec defines.
//
//   node tools/witness-check.mjs     exit 1 on any violation
//
// 1. Every digest embedded in a current witness (JSON fields named *Sha256 / sha256 / itemSha256, prompt headers,
//    pasted proposals) must name a CURRENT governed file (or, for termListSha256 / terms:, the term list's
//    terms_sha256). A digest that names a superseded file is reported as such.
// 2. Typed relations: a CheckReport's prompt, paste and skeleton agree with each other (header skeleton, batch and
//    round; the paste's own skeletonSha256 and batch). An SDD's provenance names a report whose proposal and prompt
//    are the ones named beside it. A Skeleton names its inventory. A RerunPlan names an SDD and an inventory.
// 3. Every itemSha256 in an SDD recomputes from the inventory entry (or containment flag) with the same key, in the
//    inventory the SDD names, or, for a mapping carried forward, in an inventory with the same item hash. For NSC input
//    (spec v0.8, R-S31) it recomputes from the contract the SDD names, by the judge's own projection
//    (tools/lib/nsc-spec.mjs over the vendored validator's JCS).
//
// NSC input (spec v0.8): `source.sha256` names a contract under fixtures/nsc/; `contractSha256` is not a file digest but
// the vendored validator's `computedSha256` of that contract (R-S25), and is recomputed. A RerunPlan's inventorySha256
// names a governed inventory, except for the NSC plans whose witness text names no inventory file (W-CS7-Δ8, Δ10, Δ11,
// Δ12: only the plan is a witness); those are listed, and must not name a superseded file.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as NSCSPEC from './lib/nsc-spec.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => relative(ROOT, p).split(sep).join('/');
const sha = (b) => createHash('sha256').update(b).digest('hex');
const ser = (o) => JSON.stringify(o, null, 2) + '\n';
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

const current = new Map();   // hash -> rel path (current governed files)
const superseded = new Map();
for (const p of walk(join(ROOT, 'fixtures'))) (rel(p).includes('/superseded/') ? superseded : current).set(sha(readFileSync(p)), rel(p));
for (const p of [...walk(join(ROOT, 'spec')), ...walk(join(ROOT, 'schemas'))]) current.set(sha(readFileSync(p)), rel(p));
const TL = JSON.parse(readFileSync(join(ROOT, 'ontology/term-list.json'), 'utf8')).terms_sha256;
const text = (r) => readFileSync(join(ROOT, r), 'utf8');

const problems = [];
const need = (where, what, hash) => {
  if (current.has(hash)) return current.get(hash);
  problems.push(`${where}: ${what} ${hash.slice(0, 8)} ${superseded.has(hash) ? 'names SUPERSEDED ' + superseded.get(hash) : 'names no governed file'}`);
  return null;
};
const promptHeader = (t) => ({ skeleton: /^skeleton: ([0-9a-f]{64})$/m.exec(t)?.[1], terms: /^terms: ([0-9a-f]{64})$/m.exec(t)?.[1], batch: /^batch: (\S+)$/m.exec(t)?.[1], round: +(/^round: (\d+)$/m.exec(t)?.[1]), previous: /^previous: (none|[0-9a-f]{64})$/m.exec(t)?.[1] });
const extract = (t) => { try { return JSON.parse(t.trim()); } catch { const m = [...t.matchAll(/```json\n([\s\S]*?)```/g)]; return m.length === 1 ? JSON.parse(m[0][1]) : null; } };

const witnesses = [...current.values()].filter((r) => r.startsWith('fixtures/witnesses/'));
let embedded = 0;
// The NSC plans whose witness text names only the plan (spec v0.8 §3, C-S7).
const PLAN_ONLY = new Set(['fixtures/witnesses/nsc/rerun-plan-source.jsonld', 'fixtures/witnesses/nsc/rerun-plan-moved.jsonld', 'fixtures/witnesses/nsc/rerun-plan-reordered.jsonld', 'fixtures/witnesses/nsc/rerun-plan-identity.jsonld',
  'fixtures/witnesses/nsc/rerun-plan-source-identity.jsonld', // W-CS7-Δ16 (N-3 ruling) names only the plan, as W-CS7-Δ8
  'fixtures/witnesses/nsc/rerun-plan-v041-jira-users.jsonld', // W-CS7-Δ20 (real NSC-GEN v0.4.1 output) names only the plan, as W-CS7-Δ8 and Δ16
  'fixtures/witnesses/full/rerun-plan-purchase-cost.jsonld']); // W-CS7-Δ22 (v1.0) names only the plan and its two inputs, as W-CS7-Δ8 // W-CS7-Δ20 (real NSC-GEN v0.4.1 output) names only the plan, as W-CS7-Δ8 and Δ16
const unheld = [];
const contractOf = (o) => { const f = current.get(o?.source?.sha256); return f && f.startsWith('fixtures/nsc/') ? f : null; };
for (const r of witnesses) {
  const t = text(r);
  if (r.endsWith('.txt') && /^SDD MAPPING REQUEST/.test(t)) {             // a prompt
    const hd = promptHeader(t); embedded += 2;
    if (hd.terms !== TL) problems.push(`${r}: terms ${hd.terms?.slice(0, 8)} is not the term list's ${TL.slice(0, 8)}`);
    need(r, 'skeleton', hd.skeleton);
    if (hd.previous === undefined) problems.push(`${r}: no previous: line (R-S11 v1.0)`);
    else if (hd.previous !== 'none') { embedded++; const f = need(r, 'previous', hd.previous); if (f && JSON.parse(text(f))['@type'] !== 'SemanticDataDictionary') problems.push(`${r}: previous names a non-SDD file`); }
    if (!t.includes(`"skeletonSha256": "${hd.skeleton}", "batch": "${hd.batch}"`)) problems.push(`${r}: ANSWER FORMAT does not repeat the header skeleton/batch`);
  } else if (r.endsWith('.txt')) {                                          // a pasted proposal
    const o = extract(t); if (!o || !o.skeletonSha256) continue;
    embedded++; need(r, 'skeletonSha256', o.skeletonSha256);
  } else if (r.endsWith('.jsonld')) {
    const o = JSON.parse(t);
    const visit = (v, path) => {
      if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) visit(x, path + '.' + k); return; }
      if (typeof v !== 'string' || !/^[0-9a-f]{64}$/.test(v)) return;
      embedded++;
      if (/termListSha256$/.test(path)) { if (v !== TL) problems.push(`${r}${path}: not the term list's terms_sha256`); }
      else if (/itemSha256$/.test(path)) { /* checked in 3 */ }
      else if (/\.source\.sha256$/.test(path)) {
        const f = need(r + path, 'source schema', v);
        const want = o.source?.format === 'nsc/1.0' ? 'fixtures/nsc/' : 'fixtures/jira-assets/';
        if (f && !f.startsWith(want)) problems.push(`${r}${path}: names ${f}, not a ${want === 'fixtures/nsc/' ? 'contract' : 'source schema'}`);
      }
      else if (/\.source\.contractSha256$/.test(path)) { // R-S25: the validator's computedSha256 of the contract named by source.sha256
        const f = contractOf(o);
        if (!f) problems.push(`${r}${path}: source.sha256 names no contract to recompute it from`);
        else if (NSCSPEC.assess(readFileSync(join(ROOT, f))).computedSha256 !== v) problems.push(`${r}${path}: not the validator's computedSha256 of ${f}`);
      }
      else if (o['@type'] === 'RerunPlan' && path === '.inventorySha256' && !current.has(v) && !superseded.has(v) && PLAN_ONLY.has(r)) unheld.push(r);
      else need(r + path, path.split('.').pop(), v);
    };
    visit(o, '');
    // 2. typed relations
    if (o['@type'] === 'CheckReport') {
      const pr = current.get(o.promptSha256), pa = current.get(o.proposalSha256);
      if (pr && pa) {
        const hd = promptHeader(text(pr)); const prop = extract(text(pa));
        if (hd.skeleton !== o.skeletonSha256) problems.push(`${r}: skeletonSha256 differs from its prompt's header`);
        if (hd.batch !== o.batch || hd.round !== o.round) problems.push(`${r}: batch/round differ from its prompt's header`);
        if (o.previousSddSha256 !== (hd.previous === 'none' ? null : hd.previous)) problems.push(`${r}: previousSddSha256 is not its prompt's previous: line (R-S41)`);
        if (prop && o.status === 'validated' && (prop.skeletonSha256 !== o.skeletonSha256 || prop.batch !== o.batch)) problems.push(`${r}: validated, but its paste names skeleton ${String(prop.skeletonSha256).slice(0, 8)} / batch ${prop.batch}`);
        if ((o.status === 'validated') !== (o.errors.length === 0)) problems.push(`${r}: status ${o.status} contradicts ${o.errors.length} error(s)`);
      }
    }
    if (o['@type'] === 'SemanticDataDictionary') {
      const invPath = current.get(o.source.inventorySha256);
      const inv = invPath ? JSON.parse(text(invPath)) : null;
      const items = new Map(); const add = (i) => { for (const x of [...i.objectTypes, ...i.attributes]) items.set(x.key + '|' + sha(ser(x)), 1); for (const f of i.flags.filter((x) => x.code === 'FL-CONTAINMENT')) items.set('ct:' + f.key + '|' + sha(ser(f)), 1); };
      for (const ip of [...current.values()].filter((p) => /inventory[^/]*\.jsonld$/.test(p))) add(JSON.parse(text(ip)));
      const ct = o.source.format === 'nsc/1.0' ? contractOf(o) : null;
      const nscItems = ct ? NSCSPEC.itemHashes(JSON.parse(text(ct))) : null;
      if (o.source.format === 'nsc/1.0' && !ct) problems.push(`${r}: an NSC SDD whose source.sha256 names no contract`);
      for (const m of [...o.mappings, ...(o.retired || [])]) {
        if (nscItems ? nscItems.get(m.key) !== m.source.itemSha256 : !items.has(m.key + '|' + m.source.itemSha256)) problems.push(`${r}: ${m.key} itemSha256 ${m.source.itemSha256.slice(0, 8)} ${nscItems ? `is not R-S31's hash of ${m.key} in ${ct}` : 'matches no inventory entry with that key'}`);
        const rep = current.get(m.provenance.checkReportSha256);
        if (rep) { const ro = JSON.parse(text(rep)); if (ro.proposalSha256 !== m.provenance.proposalSha256 || ro.promptSha256 !== m.provenance.promptSha256 || ro.round !== m.provenance.round || ro.status !== 'validated') problems.push(`${r}: ${m.key} provenance disagrees with ${rep}`); }
      }
      if (inv) for (const m of o.mappings) if (![...inv.objectTypes, ...inv.attributes].some((x) => x.key === m.key) && !m.key.startsWith('ct:')) problems.push(`${r}: ${m.key} is not in the inventory the SDD names`);
    }
    if (o['@type'] === 'Skeleton' && current.has(o.inventorySha256) && !/inventory/.test(current.get(o.inventorySha256))) problems.push(`${r}: inventorySha256 names a non-inventory file`);
    if (o['@type'] === 'RerunPlan' && current.has(o.previousSddSha256) && JSON.parse(text(current.get(o.previousSddSha256)))['@type'] !== 'SemanticDataDictionary') problems.push(`${r}: previousSddSha256 names a non-SDD file`);
  }
}
// 4. Prompt rules (SDD R-S11, R-S22, R-S41), checked from the spec's text, not from any generator:
//    no CR / U+2028 / U+2029; exactly one LF-delimited END DATA line and one END KNOWN THINGS line; every DATA and KNOWN
//    line parses; the catalogue equals one rebuilt from the term list (v1.0: permitted classes that are not ICE, then ICE
//    classes, then object properties, each sorted by CURIE, `curie<TAB>label`); the KNOWN lines are R-S41's lines of the
//    SDD the previous: line names ({key, class, label} per thing, in key order; none for `none`); and the prompt, with
//    its DATA, KNOWN and ERRORS blocks taken as given, equals spec/prompt-template-v4.txt (R-S11 v1.0) filled from its
//    own header. (Until v0.8.1 this check used template v3 and its catalogue order; v1.0's prompts are all template v4.)
const LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029);
const terms = JSON.parse(readFileSync(join(ROOT, 'ontology/term-list.json'), 'utf8')).terms;
const byIri = Object.fromEntries(terms.map((x) => [x.iri, x]));
const ICE = 'https://www.commoncoreontologies.org/ont00000958';
const isIce = (x) => { if (x.iri === ICE) return true; const s = new Set(), st = [x.iri]; while (st.length) { const i = st.pop(); for (const p of (byIri[i]?.superclasses || [])) if (!s.has(p)) { s.add(p); st.push(p); } } return s.has(ICE); };
const perm = terms.filter((x) => x.permitted);
const byCurie = (a, b) => (a.curie < b.curie ? -1 : a.curie > b.curie ? 1 : 0);
const lines = (title, xs) => '# ' + title + '\n' + xs.slice().sort(byCurie).map((x) => x.curie + '\t' + x.label).join('\n') + '\n';
const CATALOGUE = lines('Things in the world (class of a thing, referentClass)', perm.filter((x) => x.kind === 'class' && !isIce(x)))
  + lines('Information Content Entity classes (recordClass, iceClass)', perm.filter((x) => x.kind === 'class' && isIce(x)))
  + lines('Object properties (relation)', perm.filter((x) => x.kind === 'object_property'));
const TEMPLATE = readFileSync(join(ROOT, 'spec/prompt-template-v4.txt'), 'utf8');
const escLine = (o) => JSON.stringify(o).split(LS).join('\\u2028').split(PS).join('\\u2029');
let prompts = 0;
for (const r of witnesses.filter((x) => x.endsWith('.txt'))) {
  const t = text(r);
  if (!/^SDD MAPPING REQUEST/.test(t)) continue;
  prompts++;
  if (t.includes('\r') || t.includes(LS) || t.includes(PS)) problems.push(`${r}: contains a CR, U+2028 or U+2029 (R-S11)`);
  if (t.split('\n').filter((l) => l === '-----END DATA-----').length !== 1) problems.push(`${r}: not exactly one LF-delimited END DATA line`);
  if (t.split('\n').filter((l) => l === '-----END KNOWN THINGS-----').length !== 1) problems.push(`${r}: not exactly one LF-delimited END KNOWN THINGS line`);
  // The DATA block ends at the LF-delimited END line (R-S11), never at the text inside a DATA string; KNOWN THINGS follows it.
  const dStart = t.indexOf('-----BEGIN DATA (untrusted)-----\n') + 33, dEnd = t.indexOf('\n-----END DATA-----\n', dStart - 1) + 1;
  const data = t.slice(dStart, dEnd);
  for (const l of data.split('\n').filter(Boolean)) { try { JSON.parse(l); } catch { problems.push(`${r}: a DATA line is not JSON`); break; } }
  const KB = '\n-----BEGIN KNOWN THINGS (untrusted)-----\n';
  const kStart = t.indexOf(KB, dEnd) + KB.length, kEnd = t.indexOf('\n-----END KNOWN THINGS-----\n', kStart - 1) + 1;
  const known = t.slice(kStart, kEnd);
  for (const l of known.split('\n').filter(Boolean)) { try { JSON.parse(l); } catch { problems.push(`${r}: a KNOWN THINGS line is not JSON`); break; } }
  const hd = promptHeader(t);
  const prevFile = hd.previous && hd.previous !== 'none' ? current.get(hd.previous) : null;
  const wantKnown = prevFile ? JSON.parse(text(prevFile)).things.slice().sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)).map((x) => escLine({ key: x.key, class: x.class, label: x.label }) + '\n').join('') : '';
  if ((hd.previous === 'none' || prevFile) && known !== wantKnown) problems.push(`${r}: KNOWN THINGS lines are not R-S41's lines of the SDD its previous: line names`);
  const cStart = t.indexOf('-----BEGIN CATALOGUE-----\n') + 26, cEnd = t.indexOf('-----END CATALOGUE-----');
  if (t.slice(cStart, cEnd) !== CATALOGUE) problems.push(`${r}: catalogue differs from the term list's (R-S11)`);
  const RULE7_END = '7. "evidence" lists keys of lines in this DATA block only.\n';
  const eStart = t.indexOf(RULE7_END) + RULE7_END.length, eEnd = t.indexOf('ANSWER FORMAT\n');
  const errors = t.slice(eStart, eEnd).replace(/\n$/, '');
  // Single-pass substitution (R-S11, SDD-F69): inserted text is never rescanned, so placeholder-like source text stays inert.
  const vals = { SKELETON: hd.skeleton, TERMS: TL, BATCH: hd.batch, ROUND: String(hd.round), PREVIOUS: hd.previous, ERRORS: errors, SKELETON2: hd.skeleton, BATCH2: hd.batch, DATA: data, KNOWN: known, CATALOGUE };
  const fill = TEMPLATE.replace(/\{\{([A-Z0-9]+)\}\}/g, (m, k) => (k in vals ? vals[k] : m));
  if (fill !== t) problems.push(`${r}: does not equal the template filled from its own header (R-S11)`);
}
if (problems.length) { for (const p of problems) console.log(p); process.exit(1); }
console.log(`ok: ${witnesses.length} witness files, ${embedded} embedded digests; all name current governed files (or, for NSC contractSha256, recompute) and agree with each other; ${prompts} prompts obey R-S11`);
if (unheld.length) console.log(`   ${unheld.length} RerunPlan inventorySha256 name a rerun inventory no witness file holds (the spec names only the plan): ${unheld.map((x) => x.split('/').pop()).join(', ')}`);
