// Independent reference check of Evidence Graph's Appendix A and B fixtures against
// NSC-VAL v0.4 §13 semantics (unfrozen consumer-review candidate). Written by Claude (an agent)
// for SDD at the registrar's direction, 2026-12-23.
//
// Usage: node egreview.mjs [path/to/nsc_enhancement_request-v0.3.md] [path/to/reply_to_v0_3_review.md]
// Writes results.json next to this script. Exit 1 if the restored digests do not match EG's table.
//
// INTERPRETATIONS of members NSC does not define (also listed in REPORT.md):
//  I1 `derivations` = NSC attribute `normalization` with `id`/`version` (D26). `input` must name the
//     immediately earlier derivation (R1); checked, not otherwise used.
//  I2 `split` = ECMAScript split, literal separator, empty elements kept (D24).
//  I3 `prefix-before` (sep) = text before the first occurrence of sep, or the whole string if sep is
//     absent. NSC has no such operation; the equivalent NSC operation is
//     regex-extract `^([\s\S]*?)(?:<sep>|$)` with flag "u" (D24). The script checks the two agree on
//     every fixture value. It is scalar: it applies element-wise and adds no list position (D26).
//  I4 `absence: {"empty": A}` = NSC `absencePolicy.emptyString: A`, applied to the source value and
//     again to each empty final element (D25). An attribute with no `absence` gets the action of the
//     policy variant under test, by role (identity component / reference / descriptive).
//  I5 `identity.sources[i]` WITH `derivation` = a collection with `parent` over the entity's
//     collection (I-17): its normalization is the component attribute's derivations up to and
//     including the named one; each final non-empty scalar is one part match; identifier = the part
//     (I-21, one component). An empty-string/missing source value gives NO parts: no match, no
//     rejection (I-17).
//  I6 `identity.sources[i]` WITHOUT `derivation` = a collection without `parent` with
//     `contributes: <attributes>` (I-18). Its component is located in the match; the component
//     must yield exactly one value, else the match is rejected (I-21, §13.4).
//  I7 The separate component attributes of each source (member-name, steward-cell) = one NSC
//     component located per collection (I-18 `locators`). Identity components never disagree (I-8).
//  I8 `designation-only` = `observation` identity, one component, `assurance: designation` (I-19);
//     identifier = the component string (I-21 concatenate). `direct` = `direct`.
//  I9 `observation-scoped` = `provisional` (I-21): identifier = [collection, artifact, pointer].
//  I10 `missingPolicy: quarantine` = a lenient absence action on the component, so the match is
//     classified `rejected` (§13.4, I-21). "quarantined" = rejected.
//  I11 `collisionPolicy: report` = I-9 `report`: one record, every distinct outcome kept, one
//     NSC-E01 warning per record in collision. Outcomes compared after normalization (I-7);
//     identity components excluded (I-8); an attribute a collection does not contribute has no
//     observation and contradicts nothing (I-6, I-18).
//  I12 `resolution: same-observation` = `same-location` (I-20): target = the match of the target's
//     aligned collection (same locator expression, same artifact; FR-126) at the owner's location.
//  I13 A reference by value resolves against retained records of the target, after collisions
//     (References paragraph, I-16). Reference outcomes exist only for observations (not for
//     rejected matches). A hole is counted as absent, never unresolved (D25).
//  I14 Part chain: NSC form (D26) records positions only for list-producing operations; EG's form
//     appends 0 for each scalar step. Both are computed.
//  I15 Single artifact per fixture, id "data".

import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REQ = process.argv[2] || join(HERE, '../reviewed/nsc_enhancement_request-v0.3.md');
const REPLY = process.argv[3] || join(HERE, '../original/reply_to_v0_3_review.md');

// ---------- 1. extract, restore, digest ----------
const canon = (v) => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']'
  : (v && typeof v === 'object') ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}'
  : JSON.stringify(v);
const sha = (s) => createHash('sha256').update(Buffer.from(s, 'utf8')).digest('hex');

const req = readFileSync(REQ, 'utf8').replace(/\r\n/g, '\n');
const appx = req.slice(req.indexOf('## Appendix A'), req.indexOf('## Appendix C'));
const blocks = [...appx.matchAll(/```json\n([\s\S]*?)\n```/g)].map(m => JSON.parse(m[1]));
if (blocks.length !== 4) throw new Error('expected 4 JSON blocks in Appendices A-B, found ' + blocks.length);
const [dataA, contractAaltered, dataB, contractBaltered] = blocks;

const contractA = structuredClone(contractAaltered);
contractA.entities.find(e => e.id === 'subject').identity.components = ['code'];           // EG edit 1
const contractB = structuredClone(contractBaltered);
const itemB = contractB.entities.find(e => e.id === 'item');
itemB.attributes = itemB.attributes.filter(a => a.id !== 'ref-duty');                      // EG edit 2

const reply = readFileSync(REPLY, 'utf8');
const want = {};
for (const m of reply.matchAll(/\|\s*Appendix ([AB]) (data|contract)\s*\|\s*`([0-9a-f]{64})`/g)) want[`${m[1]} ${m[2]}`] = m[3];
const digests = [
  ['A data', dataA], ['A contract', contractA], ['B data', dataB], ['B contract', contractB],
].map(([k, v]) => ({ block: k, computed: sha(canon(v)), expected: want[k], match: sha(canon(v)) === want[k] }));
const unrestored = { 'A contract (as held)': sha(canon(contractAaltered)), 'B contract (as held)': sha(canon(contractBaltered)) };

console.log('== Digest check (canonical JSON: sorted keys, no whitespace, UTF-8, non-ASCII unescaped)');
for (const d of digests) console.log(`  ${d.match ? 'MATCH   ' : 'MISMATCH'} ${d.block.padEnd(11)} ${d.computed}${d.match ? '' : '  expected ' + d.expected}`);
for (const [k, v] of Object.entries(unrestored)) console.log(`  (info)   ${k}: ${v}`);
if (!digests.every(d => d.match)) { console.log('Digests do not match; stopping.'); process.exit(1); }

// ---------- 2. executor ----------
function pathTokens(expr) {
  if (!expr.startsWith('$')) throw new Error('not jsonpath: ' + expr);
  const toks = []; const re = /\.([A-Za-z_][A-Za-z0-9_]*)|\[\*\]/gy; re.lastIndex = 1; let m;
  while (re.lastIndex < expr.length) { m = re.exec(expr); if (!m) throw new Error('unsupported jsonpath: ' + expr); toks.push(m[1] ?? '*'); }
  return toks;
}
function selectNodes(root, expr, ptr = '') { // collection locator: non-null nodes (I-15)
  let cur = [{ ptr, v: root }];
  for (const t of pathTokens(expr)) {
    const next = [];
    for (const { ptr: p, v } of cur) {
      if (v === null || typeof v !== 'object') continue;
      if (t === '*') (Array.isArray(v) ? v.map((x, i) => [String(i), x]) : Object.entries(v)).forEach(([k, x]) => next.push({ ptr: p + '/' + k, v: x }));
      else if (Object.hasOwn(v, t)) next.push({ ptr: p + '/' + t, v: v[t] });
    }
    cur = next;
  }
  return cur.filter(n => n.v !== null);
}
function locate(record, expr) { // value locator: { kind: 'missing'|'null'|'value', v }
  let v = record;
  for (const t of pathTokens(expr)) { if (v === null || typeof v !== 'object' || !Object.hasOwn(v, t)) return { kind: 'missing' }; v = v[t]; }
  return v === null ? { kind: 'null' } : { kind: 'value', v };
}

const prefixBefore = (s, sep) => { const i = s.indexOf(sep); return i < 0 ? s : s.slice(0, i); };
const reEsc = (s) => s.replace(/[\\^$.*+?()[\]{}|\/]/g, '\\$&');
const regexExtractEquivalent = (s, sep) => { const m = new RegExp('^([\\s\\S]*?)(?:' + reEsc(sep) + '|$)', 'u').exec(s); return m ? (m[1] ?? '') : ''; };
const equivalenceFailures = [];

// Run derivations on one string. Returns final elements [{v, nsc:[pos..], eg:[pos..], lineage:[...]}]
function derive(value, derivs, upto, opts) {
  if (!derivs || !derivs.length) return [{ v: value, nsc: [], eg: [], lineage: [] }];
  derivs.forEach((d, i) => { if (i > 0 && d.input !== undefined && d.input !== derivs[i - 1].id) throw new Error('R1: input ' + d.input + ' is not the earlier derivation'); if (i === 0 && d.input !== undefined) throw new Error('R1: first derivation has input'); });
  let els = [{ v: opts.trim === 'source' ? value.trim() : value, nsc: [], eg: [], lineage: [] }];
  for (const d of derivs) {
    const out = [];
    for (const e of els) {
      if (d.kind === 'split') e.v.split(d.separator).forEach((p, i) => out.push({ v: p, nsc: [...e.nsc, i], eg: [...e.eg, i], lineage: [...e.lineage, { id: d.id, version: d.version, pos: i }] }));
      else if (d.kind === 'prefix-before') {
        const r = prefixBefore(e.v, d.separator), r2 = regexExtractEquivalent(e.v, d.separator);
        if (r !== r2) equivalenceFailures.push({ input: e.v, sep: d.separator, prefixBefore: r, regexExtract: r2 });
        out.push({ v: r, nsc: e.nsc, eg: [...e.eg, 0], lineage: [...e.lineage, { id: d.id, version: d.version }] });
      } else throw new Error('unknown derivation kind ' + d.kind);
    }
    els = out;
    if (upto && d.id === upto) break;
  }
  if (opts.trim === 'elements') els = els.map(e => ({ ...e, v: e.v.trim() }));
  return els;
}

// Stated outcome of one attribute in one record (I-5). Returns {kind:'noObs'} | {kind:'noValue',basis} | {kind:'fail',basis} | {kind:'values', items:[{hole?,v,nsc,eg}]}
function outcome(attr, record, action, opts) {
  if (!attr.source) return null;
  const loc = locate(record, attr.source.locator.expression);
  const basis = loc.kind === 'value' && loc.v === '' ? 'emptyString' : loc.kind === 'value' && Array.isArray(loc.v) && !loc.v.length ? 'emptyArray' : loc.kind !== 'value' ? loc.kind : null;
  if (basis) {
    if (action === 'preserve' && basis === 'emptyString') { /* fall through with "" */ }
    else if (action === 'no-observation') return { kind: 'noObs', basis };
    else if (action === 'error') return { kind: 'fail', basis };
    else return { kind: 'noValue', basis };
  }
  const v = loc.v;
  if (typeof v !== 'string') return { kind: 'values', items: [{ v, nsc: [], eg: [] }] };
  const items = derive(v, attr.derivations, null, opts).map(e => {
    if (e.v === '' && attr.derivations?.length) {
      if (action === 'preserve') return e;
      if (action === 'error') return { ...e, fail: true };
      return { ...e, hole: true };
    }
    return e;
  });
  if (items.some(i => i.fail)) return { kind: 'fail', basis: 'emptyElement' };
  return { kind: 'values', items };
}
const outcomeKey = (o) => !o ? null : o.kind === 'values' ? JSON.stringify(o.items.map(i => i.hole ? null : i.v)) : JSON.stringify({ [o.kind]: o.basis });

function run(contract, data, opts) {
  const ents = Object.fromEntries(contract.entities.map(e => [e.id, e]));
  const componentIds = (e) => new Set([...(e.identity.components || []), ...(e.identity.sources || []).flatMap(s => s.components)]);
  const roleOf = (e, a) => componentIds(e).has(a.id) ? 'component' : a.value?.kind === 'reference' ? 'reference' : 'descriptive';
  const actionOf = (e, a) => a.absence?.empty ?? opts.policy[roleOf(e, a)];
  const records = {}; const rejected = []; const noParts = []; const matches = {};
  const addObs = (eid, ident, obs) => { (records[eid] ??= new Map()); if (!records[eid].has(ident)) records[eid].set(ident, []); records[eid].get(ident).push(obs); };

  for (const e of contract.entities) {
    const colls = contract.collections.filter(c => c.entity === e.id);
    const strat = e.identity.strategy;
    const sources = e.identity.sources?.length ? e.identity.sources : [{ id: null, components: e.identity.components || [], attributes: e.attributes.map(a => a.id) }];
    for (const c of colls) for (const src of sources) for (const m of selectNodes(data, c.locator.expression)) {
      const srcLabel = src.id ?? c.id;
      if (strat === 'observation-scoped') { // I9
        const ident = JSON.stringify([c.id, 'data', m.ptr]);
        (matches[c.id] ??= {})[m.ptr] = { entity: e.id, ident };
        const out = {}; let failed = null;
        for (const a of e.attributes) { const o = outcome(a, m.v, actionOf(e, a), opts); if (o) out[a.id] = o; if (o?.kind === 'fail') failed = a.id; }
        if (failed) { rejected.push({ entity: e.id, source: srcLabel, loc: m.ptr, reason: `attribute ${failed}: emptyString action error` }); delete matches[c.id][m.ptr]; continue; }
        addObs(e.id, ident, { source: srcLabel, coll: c.id, loc: m.ptr, row: m.ptr, out, record: m.v });
        continue;
      }
      const compAttr = e.attributes.find(a => a.id === src.components[0]);
      if (src.derivation) { // I5: parts
        const loc = locate(m.v, compAttr.source.locator.expression);
        if (loc.kind !== 'value' || loc.v === '' || (Array.isArray(loc.v) && !loc.v.length)) { noParts.push({ entity: e.id, source: srcLabel, loc: m.ptr, basis: loc.kind === 'value' ? 'emptyString' : loc.kind }); continue; }
        const parts = derive(loc.v, compAttr.derivations, src.derivation, opts);
        let any = false;
        for (const p of parts) {
          if (p.v === '') continue; // not a part (I-17)
          any = true;
          const out = { [compAttr.id]: { kind: 'values', items: [p] } };
          for (const aid of src.attributes) if (aid !== compAttr.id) out[aid] = { kind: 'noValue', basis: 'missing' }; // inside a part only "" resolves
          addObs(e.id, p.v, { source: srcLabel, coll: c.id, loc: m.ptr + ' part ' + JSON.stringify(p.nsc), row: m.ptr, nsc: p.nsc, eg: p.eg, out, record: m.v });
        }
        if (!any) noParts.push({ entity: e.id, source: srcLabel, loc: m.ptr, basis: 'all elements empty' });
        continue;
      }
      // I6 / direct: whole-match identity
      const out = {}; let rej = null;
      for (const aid of src.attributes) {
        const a = e.attributes.find(x => x.id === aid); const o = outcome(a, m.v, actionOf(e, a), opts);
        if (o) out[aid] = o;
        if (o?.kind === 'fail') rej = `attribute ${aid}: emptyString action error`;
      }
      const vals = src.components.map(cid => out[cid]);
      if (!rej) for (const [i, o] of vals.entries()) {
        if (!o || o.kind !== 'values') rej = `component ${src.components[i]} yields no value (${o?.basis ?? 'none'}, action ${actionOf(e, compAttr)})`;
        else if (o.items.filter(x => !x.hole).length !== 1) rej = `component ${src.components[i]} yields ${o.items.length} values`;
      }
      if (rej) { rejected.push({ entity: e.id, source: srcLabel, loc: m.ptr, reason: rej }); continue; }
      const strs = vals.map(o => String(o.items[0].v));
      const ident = strs.length === 1 ? strs[0] : JSON.stringify(strs);
      addObs(e.id, ident, { source: srcLabel, coll: c.id, loc: m.ptr, row: m.ptr, out, record: m.v });
    }
  }

  // collisions (I-6 to I-9, I-12)
  const collisions = [];
  for (const [eid, recs] of Object.entries(records)) {
    const e = ents[eid]; const comps = componentIds(e);
    for (const [ident, obs] of recs) {
      if (obs.length < 2) continue;
      const differing = [];
      for (const a of e.attributes) {
        if (comps.has(a.id)) continue;
        const stated = obs.map(o => o.out[a.id]).filter(o => o && o.kind !== 'noObs');
        const keys = [...new Set(stated.map(outcomeKey))];
        if (keys.length > 1) differing.push({ attribute: a.id, outcomes: keys });
      }
      if (differing.length) collisions.push({ code: 'NSC-E01', severity: 'warning', entity: eid, identifier: ident, observations: obs.length, differing });
    }
  }

  // references (I-13, I-16, I-20, D25)
  const refs = [];
  for (const e of contract.entities) for (const a of e.attributes) {
    if (a.value?.kind !== 'reference') continue;
    const tgt = a.value.targetEntity;
    for (const [ident, obs] of records[e.id] ?? new Map()) for (const o of obs) {
      const base = { attribute: `${e.id}.${a.id}`, owner: ident, ownerLoc: o.loc, target: tgt };
      if (a.value.resolution === 'same-observation') {
        const ownerColl = contract.collections.find(c => c.id === o.coll);
        const aligned = contract.collections.filter(c => c.entity === tgt && c.locator.expression === ownerColl.locator.expression);
        if (aligned.length !== 1) { refs.push({ ...base, status: 'contract-error', note: 'FR-126 alignment fails' }); continue; }
        const hit = matches[aligned[0].id]?.[o.row];
        refs.push({ ...base, key: hit ? hit.ident : JSON.stringify([aligned[0].id, 'data', o.row]), status: hit ? 'resolved' : 'unresolved', nsc: null, eg: null });
        continue;
      }
      const out = o.out[a.id];
      if (!out) continue; // not contributed
      if (out.kind === 'noObs') { refs.push({ ...base, status: 'no-observation', basis: out.basis }); continue; }
      if (out.kind === 'noValue') { refs.push({ ...base, status: 'absent', basis: out.basis }); continue; }
      for (const it of out.items) {
        if (it.hole) { refs.push({ ...base, status: 'absent-element', basis: 'empty element (D25 hole)', nsc: it.nsc, eg: it.eg }); continue; }
        const key = String(it.v);
        refs.push({ ...base, key, status: records[tgt]?.has(key) ? 'resolved' : 'unresolved', nsc: a.derivations?.length ? it.nsc : null, eg: a.derivations?.length ? it.eg : null });
      }
    }
  }
  const recSummary = Object.fromEntries(Object.entries(records).map(([eid, m]) => [eid, [...m].map(([ident, obs]) => ({ identifier: ident, observations: obs.map(o => `${o.source}@${o.loc}`) }))]));
  return { records: recSummary, rejected, noParts, collisions, refs };
}

// ---------- 3. variants and comparison ----------
const POLICIES = {
  'EG-proposed (components no-value, references no-value, descriptive preserve)': { policy: { component: 'no-value', reference: 'no-value', descriptive: 'preserve' }, trim: 'none' },
  'components preserve': { policy: { component: 'preserve', reference: 'no-value', descriptive: 'preserve' }, trim: 'none' },
  'descriptive error': { policy: { component: 'no-value', reference: 'no-value', descriptive: 'error' }, trim: 'none' },
  'trim source value': { policy: { component: 'no-value', reference: 'no-value', descriptive: 'preserve' }, trim: 'source' },
  'trim final elements': { policy: { component: 'no-value', reference: 'no-value', descriptive: 'preserve' }, trim: 'elements' },
};

// EG expectations, transcribed from Appendix A/B tables with EG's restorations, and §3 answers.
const EXPECT = {
  A: {
    identities: { book: { '978-0001': [0, 4], '978-0002': [1], '978-0003': [2], '978-0004': [3] }, author: { 'Ada Byron': [0, 4], ' Ada Byron': [3], 'Alan Turing': [1], ' Alan Turing': [0] }, subject: { 'QA166': [0], 'QA76.9': [1] } },
    refs: [['book.ref-subjects', 0, 'QA166', 'resolved', [0, 0]], ['book.ref-subjects', 0, 'QA76.9', 'resolved', [1, 0]], ['book.ref-subjects', 1, 'QA76.9', 'resolved', [0, 0]], ['book.ref-subjects', 1, 'TJ211', 'unresolved', [2, 0]], ['book.ref-subjects', 2, null, 'absent', null], ['book.ref-subjects', 3, 'QA166', 'resolved', [0, 0]], ['book.ref-subjects', 4, 'QA166', 'resolved', [0, 0]],
      ['book.ref-authors', 0, 'Ada Byron', 'resolved', [0, 0]], ['book.ref-authors', 0, ' Alan Turing', 'resolved', [1, 0]], ['book.ref-authors', 1, 'Alan Turing', 'resolved', [0, 0]], ['book.ref-authors', 2, null, 'absent', null], ['book.ref-authors', 3, ' Ada Byron', 'resolved', [0, 0]], ['book.ref-authors', 4, 'Ada Byron', 'resolved', [0, 0]]],
    quarantined: [['author', 2]],
    collisions: { 'book 978-0001': ['ref-authors', 'ref-subjects', 'title'] },
  },
  B: {
    identities: { group: { '01': [0, 1], '02': [3] }, item: { AB: [0, 1], CD: [0], EF: [0], ZZ: [3] }, agent: { Kai: [0, 1, 3], Lee: [1], ' Lee': [0], Ghost: [3] }, act: 4, duty: 4 },
    agentSources: { Kai: ['members', 'stewards'], Lee: ['members'], ' Lee': ['stewards'], Ghost: ['stewards'] },
    refs: [['group.ref-items', 0, 'AB', 'resolved', [0, 0]], ['group.ref-items', 0, 'CD', 'resolved', [1, 0]], ['group.ref-items', 0, 'EF', 'resolved', [3, 0]], ['group.ref-items', 1, 'AB', 'resolved', [0, 0]], ['group.ref-items', 3, 'ZZ', 'resolved', [0, 0]],
      ['group.ref-stewards', 0, 'Kai', 'resolved', [0]], ['group.ref-stewards', 0, ' Lee', 'resolved', [1]], ['group.ref-stewards', 1, 'Kai', 'resolved', [0]], ['group.ref-stewards', 3, 'Ghost', 'resolved', [0]],
      ['act.ref-group', 0, '01', 'resolved', null], ['act.ref-group', 1, '01', 'resolved', null], ['act.ref-group', 3, '02', 'resolved', null], ['act.ref-group', 2, null, 'absent', null],
      ['act.ref-duty', 0, 'same-row duty', 'resolved', null], ['act.ref-duty', 1, 'same-row duty', 'resolved', null], ['act.ref-duty', 2, 'same-row duty', 'resolved', null], ['act.ref-duty', 3, 'same-row duty', 'resolved', null]],
    quarantined: [['group', 2], ['item', 2], ['agent/members', 2], ['agent/stewards', 2]],
    collisions: { 'group 01': ['label', 'ref-items', 'ref-stewards'], 'agent Kai': ['member-note'] },
  },
};
const rowOf = (loc) => Number(loc.replace(/ part.*/, '').split('/').pop());

function compare(fx, res) {
  const ex = EXPECT[fx]; const diffs = [];
  for (const [eid, want] of Object.entries(ex.identities)) {
    const got = res.records[eid] ?? [];
    if (typeof want === 'number') { if (got.length !== want) diffs.push(`${eid}: ${got.length} records, expected ${want}`); continue; }
    const gotMap = Object.fromEntries(got.map(r => [r.identifier, [...new Set(r.observations.map(o => rowOf(o.split('@')[1])))].sort()]));
    if (JSON.stringify(Object.keys(gotMap).sort()) !== JSON.stringify(Object.keys(want).sort())) diffs.push(`${eid}: identities ${JSON.stringify(Object.keys(gotMap))}, expected ${JSON.stringify(Object.keys(want))}`);
    for (const [k, rows] of Object.entries(want)) if (gotMap[k] && eid !== 'subject' && JSON.stringify(gotMap[k]) !== JSON.stringify(rows)) diffs.push(`${eid} ${JSON.stringify(k)}: rows ${JSON.stringify(gotMap[k])}, expected ${JSON.stringify(rows)}`);
  }
  if (ex.agentSources) for (const r of res.records.agent ?? []) {
    const s = [...new Set(r.observations.map(o => o.split('@')[0]))].sort();
    if (ex.agentSources[r.identifier] && JSON.stringify(s) !== JSON.stringify(ex.agentSources[r.identifier])) diffs.push(`agent ${JSON.stringify(r.identifier)} sources ${JSON.stringify(s)}, expected ${JSON.stringify(ex.agentSources[r.identifier])}`);
  }
  const got = res.refs.map(r => [r.attribute, rowOf(r.ownerLoc), r.attribute.endsWith('ref-duty') ? (r.status === 'resolved' ? 'same-row duty' : r.key) : (r.key ?? null), r.status === 'absent-element' ? 'absent-element' : r.status, r.eg ?? null, r.nsc ?? null]);
  const k = (x) => JSON.stringify(x.slice(0, 5));
  const gotKeys = new Set(got.map(k)); const wantKeys = new Set(ex.refs.map(k));
  for (const w of ex.refs) if (!gotKeys.has(k(w))) diffs.push(`expected reference not produced: ${k(w)}`);
  for (const g of got) if (!wantKeys.has(k(g))) diffs.push(`produced reference not in table: ${k(g)}`);
  const q = [...res.rejected.map(r => `${r.entity}${r.entity === 'agent' ? '/' + r.source : ''} row ${rowOf(r.loc)} REJECTED`), ...res.noParts.map(r => `${r.entity}${r.entity === 'agent' ? '/' + r.source : ''} row ${rowOf(r.loc)} NO-PARTS (not a match, not a rejection: I-17)`)];
  const wantQ = ex.quarantined.map(([e, r]) => `${e} row ${r}`);
  for (const w of wantQ) if (!q.some(x => x.startsWith(w + ' REJECTED'))) diffs.push(`expected quarantine "${w}": got ${q.find(x => x.startsWith(w)) ?? 'nothing'}`);
  for (const x of q) if (x.includes('REJECTED') && !wantQ.some(w => x.startsWith(w + ' '))) diffs.push(`rejection not in table: ${x}`);
  const gotC = Object.fromEntries(res.collisions.map(c => [`${c.entity} ${c.identifier}`, c.differing.map(d => d.attribute).sort()]));
  if (JSON.stringify(gotC) !== JSON.stringify(ex.collisions)) diffs.push(`collisions ${JSON.stringify(gotC)}, expected ${JSON.stringify(ex.collisions)}`);
  return { diffs, quarantineEvents: q };
}

const results = { digests, unrestored, variants: {} };
for (const [name, opts] of Object.entries(POLICIES)) {
  results.variants[name] = {};
  console.log(`\n== Variant: ${name}${opts.trim !== 'none' ? '' : ''}`);
  for (const [fx, c, d] of [['A', contractA, dataA], ['B', contractB, dataB]]) {
    const res = run(c, d, opts); const cmp = compare(fx, res);
    results.variants[name][fx] = { ...res, comparison: cmp };
    console.log(`-- Appendix ${fx}`);
    for (const [eid, recs] of Object.entries(res.records)) console.log(`   ${eid}: ` + recs.map(r => `${JSON.stringify(r.identifier)}x${r.observations.length}`).join(', '));
    for (const ev of cmp.quarantineEvents) console.log(`   ${ev}`);
    for (const c2 of res.collisions) console.log(`   ${c2.code} ${c2.severity} ${c2.entity} ${JSON.stringify(c2.identifier)} obs=${c2.observations} differing=${c2.differing.map(x => x.attribute).join(',')}`);
    const counts = res.refs.reduce((m, r) => (m[r.status] = (m[r.status] || 0) + 1, m), {});
    console.log(`   references: ${JSON.stringify(counts)}; execution diagnostics (NSC-E01): ${res.collisions.length}`);
    console.log(cmp.diffs.length ? cmp.diffs.map(x => '   DIFF ' + x).join('\n') : '   no differences from EG expectations');
  }
}
// detail of the main variant
const main = results.variants[Object.keys(POLICIES)[0]];
console.log('\n== Reference detail, main variant (NSC chain = D26 positions; EG chain = one entry per step)');
for (const fx of ['A', 'B']) for (const r of main[fx].refs) console.log(`   ${fx} ${r.attribute.padEnd(18)} owner ${JSON.stringify(r.owner).padEnd(12)} row ${rowOf(r.ownerLoc)} -> ${(r.key ?? '-').toString().padEnd(14)} ${r.status.padEnd(15)} nsc=${JSON.stringify(r.nsc ?? null)} eg=${JSON.stringify(r.eg ?? null)}${r.basis ? ' basis=' + r.basis : ''}`);
console.log(`\nprefix-before vs regex-extract equivalence failures: ${equivalenceFailures.length}`);
results.equivalenceFailures = equivalenceFailures;
writeFileSync(join(HERE, 'results.json'), JSON.stringify(results, null, 2));
console.log('wrote ' + join(HERE, 'results.json'));
