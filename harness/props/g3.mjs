// Generator G3 (SDD v0.8 §7): admissible Normalized Source Contracts, each checked by the vendored NSC validator
// (vendor/nsc, maxLevel 2, given the bytes, R-S25). Two sources, seeded and reproducible from the case seed:
//   (a) NSC-GEN (vendor/nsc-gen, vendored for G3 only; the product never runs it, NG-S12) over random CSV and JSON whose
//       column names, member names and string values come from corpus K1;
//   (b) hand-built contracts: 1–5 entities with references (`referenced` and `contained`, self references included),
//       entities with 1–3 collections, plus refused draws with 0 collections (registrar's N-3 ruling 5), contracts with no artifact, with one, or with two, with and without a recorded
//       digest (`provenance.contractSha256`, recomputed as the fixtures do, NSC-VAL §6.5), attributes of every
//       `value.kind`, names and descriptions from K1, identities of every strategy, optional display, normalization,
//       constraints, evidence and the producer extension `nsc-gen:generation`.
// A draw that the validator does not admit is discarded and the next attempt (seed `<seed>#<k>`) is drawn; every
// attempt and its refusal codes are recorded, so the admission rate is reported, never hidden. An entity with 0
// collections is drawn on purpose at a small rate: the pinned validator refuses it (NSC-R06, a validity error), so such
// draws are never admitted; they are kept as refused draws (C-S1 must then write E-SRC-NSC-INVALID, R-S25).
// Also the variants V-S2, V-S4, V-S5 and V-S7 need: member reordering, evidence-only edits, one-projected-member edits,
// extension members of other JSON types, multiline lists with and without `attribute` (V-S7 (e)), description
// replacement, and rerun edits. V-S7 (e) also draws counts near 2^53 - 1 whose sum for one slot passes it (R-S30's
// sum's range, 2026-12-10).
//
//   node harness/props/g3.mjs --selftest [--n 300] [--seed tag]    composition and admission report
import { Rng } from './rng.mjs';
import { K1, k1Description } from './k1.mjs';
import { NSCGen } from '../../vendor/nsc-gen/src/nsc-gen.mjs';
import { NSCValidator } from '../../vendor/nsc/src/nsc-validator.mjs';
import { canonicalize } from '../../vendor/nsc/src/jcs.mjs';
import * as NS from '../../tools/lib/nsc-spec.mjs';

export const KINDS = ['string', 'integer', 'decimal', 'boolean', 'uri', 'date', 'datetime', 'time', 'binary', 'object'];
const clone = (v) => JSON.parse(JSON.stringify(v));
const enc = (s) => [...s].map((ch) => (/\s/.test(ch) ? [...Buffer.from(ch, 'utf8')].map((b) => '%' + b.toString(16).toUpperCase().padStart(2, '0')).join('') : ch)).join('');
const hex = (rng, n = 64) => Array.from({ length: n }, () => '0123456789abcdef'[rng.int(0, 15)]).join('');
// A short K1-derived name: a K1 text (any class) cut to ≤ 40 code points, or a plain word.
const WORDS = ['Team', 'Person', 'Site', 'Asset', 'Ticket', 'Owner', 'Code', 'Status', 'Notes', 'Café', 'Größe', 'Rack \u{1F5A5}', 'a/b~c', 'Data "Center"'];
function k1Name(rng) {
  if (rng.bool(0.45)) return rng.pick(WORDS);
  const t = [...rng.pick(K1).text].slice(0, 40).join('');
  return t.length ? t : rng.pick(WORDS);
}
const ISO = '2026-12-0' + '1T00:00:00Z';

// R-S25: the validator, given the bytes; admitted iff completed, valid and level 2.
export const assess = (bytes) => NS.assess(bytes);
export const admitted = (rep) => NS.admitted(rep);
// NSC-VAL §6.5, as the fixtures and NSC-GEN do: the digest of the contract without its recorded digest.
export function redigest(c, had = c.provenance && 'contractSha256' in c.provenance) {
  if (had) c.provenance.contractSha256 = NSCValidator.hash(c);
  return c;
}
// Serialization: three byte forms of one value (pretty, compact, JCS); never a repeated member.
export function serialize(c, style) {
  if (style === 'compact') return Buffer.from(JSON.stringify(c));
  if (style === 'jcs') return Buffer.from(canonicalize(c));
  return Buffer.from(JSON.stringify(c, null, 2) + '\n');
}

// ---------------- (a) NSC-GEN over random CSV and JSON ----------------
const csvField = (s) => (/[",\r\n]/.test(s) || s === '' ? '"' + s.replace(/"/g, '""') + '"' : s);
function cellOf(rng, type) {
  if (rng.bool(0.12)) return '';
  switch (type) {
    case 'int': return String(rng.int(-50, 5000));
    case 'dec': return (rng.int(-500, 5000) / 100).toFixed(2);
    case 'bool': return rng.pick(['true', 'false']);
    case 'url': return rng.pick(['https://example.org/a', 'http://x.test/b?c=1', 'urn:x:y']);
    case 'date': return `2024-0${rng.int(1, 9)}-1${rng.int(0, 9)}`;
    default: return rng.pick(K1).text;
  }
}
function randomCsv(rng) {
  const nCol = rng.int(1, 8), names = [];
  for (let i = 0; i < nCol; i++) { let nm = k1Name(rng); while (names.includes(nm)) nm += ' ' + i; names.push(nm); }
  const types = names.map(() => rng.pick(['int', 'dec', 'bool', 'url', 'date', 'text', 'text']));
  const rows = Array.from({ length: rng.int(1, 6) }, () => types.map((t) => cellOf(rng, t)));
  return [names, ...rows].map((r) => r.map(csvField).join(',')).join(rng.pick(['\n', '\r\n'])) + (rng.bool(0.7) ? '\n' : '');
}
function jsonValue(rng, depth) {
  const r = rng.int(0, depth > 2 ? 5 : 8);
  if (r === 0) return rng.int(-100, 100000);
  if (r === 1) return rng.int(-1000, 1000) / 8;
  if (r === 2) return rng.bool();
  if (r === 3) return null;
  if (r === 4 || r === 5) return rng.pick(K1).text;
  if (r === 6) return Array.from({ length: rng.int(0, 3) }, () => (rng.bool(0.6) ? rng.pick(K1).text : rng.int(0, 9)));
  return jsonRecord(rng, depth + 1);
}
function jsonRecord(rng, depth) {
  const o = {}; const n = rng.int(1, depth > 1 ? 3 : 6);
  for (let i = 0; i < n; i++) o[k1Name(rng)] = jsonValue(rng, depth);
  return o;
}
function randomJson(rng) {
  const shape = rng.int(0, 2);
  const recs = () => { const proto = jsonRecord(rng, 0); return Array.from({ length: rng.int(1, 4) }, () => { const o = {}; for (const k of Object.keys(proto)) o[k] = rng.bool(0.85) ? jsonValue(rng, 1) : proto[k]; return o; }); };
  const doc = shape === 0 ? recs() : shape === 1 ? { [k1Name(rng)]: recs(), total: rng.int(0, 99) } : jsonRecord(rng, 0);
  return JSON.stringify(doc, null, rng.bool() ? 2 : 0);
}
function fromNscGen(rng, format) {
  const text = format === 'csv' ? randomCsv(rng) : randomJson(rng);
  const opts = { name: format === 'csv' ? `${enc(k1Name(rng)) || 'x'}.csv` : 'export.json', generatedAt: ISO };
  if (rng.bool(0.4)) opts.contractId = `nsc:g3:${hex(rng, 12)}`;
  if (rng.bool(0.3)) { const en = k1Name(rng); if (en.length) opts.entityName = en; }
  if (rng.bool(0.2)) opts.system = 'g3-system';
  const r = NSCGen.fromSource(text, opts);
  return r.ok ? { contract: r.contract, input: text, refusal: null } : { contract: null, input: text, refusal: r.error?.code || 'NSC-GEN refusal' };
}

// ---------------- (b) hand-built multi-entity contracts ----------------
const ABSENCE = ['no-observation', 'no-value', 'normalize-to-null', 'preserve', 'error', 'not-applicable'];
const FORMATS = { date: ['YYYY-MM-DD', 'DD/MM/YYYY'], datetime: ['RFC3339'], time: ['HH:MM'], binary: ['base64'], string: ['email', 'Notes "free" text'], uri: ['url'], decimal: ['0.00'], integer: ['int32'] };
function handBuilt(rng, opts = {}) {
  const fam = rng.pick(['json', 'json', 'rows']); // collection-locator family for the whole contract
  const nE = rng.int(1, opts.maxEntities ?? 5);
  const artMode = rng.pick(['none', 'one', 'one', 'two']);
  const media = fam === 'rows' ? ['text/csv', 'text/tab-separated-values'] : ['application/json'];
  const artifacts = artMode === 'none' ? [] : Array.from({ length: artMode === 'two' ? 2 : 1 }, (_, k) => {
    const a = { id: `art:${k}`, role: rng.pick(['instance-snapshot', 'schema']), name: `${k1Name(rng)}.${fam === 'rows' ? 'csv' : 'json'}`, mediaType: rng.pick(media) };
    if (rng.bool(0.6)) a.sha256 = hex(rng);
    if (fam === 'rows' && rng.bool(0.5)) a.dialect = { delimiter: ',', quoteChar: '"', headerRows: 1 };
    return a;
  });
  const entities = [], collections = [];
  const tag = (i) => (i === 0 && rng.bool(0.5) ? '#' : `e${i}`);
  const tags = Array.from({ length: nE }, (_, i) => tag(i));
  for (let i = 0; i < nE; i++) {
    const id = `ent:${tags[i]}`;
    const e = { id, name: k1Name(rng) };
    if (rng.bool(0.6)) e.description = k1Description(rng);
    e.discoveryStatus = rng.pick(['declared', 'observed', 'assembled']);
    // 1–3 collections, plus refused draws with 0 (NSC-R06; registrar's N-3 ruling 5), drawn only at a small rate.
    const nC = rng.bool(opts.zeroCollectionRate ?? 0.03) ? 0 : rng.int(1, 3);
    for (let k = 0; k < nC; k++) {
      const col = { id: `col:${tags[i]}/${k}${rng.bool(0.3) ? enc(k1Name(rng)) : ''}`, entity: id };
      if (artifacts.length === 2 || (artifacts.length === 1 && rng.bool(0.5))) col.artifact = rng.pick(artifacts).id;
      col.discoveryStatus = rng.pick(['declared', 'observed']);
      const lang = fam === 'rows' ? 'rows' : rng.pick(['jsonpath', 'json-pointer']);
      col.locator = { language: lang, expression: lang === 'rows' ? '*' : lang === 'jsonpath' ? `$.c${i}_${k}[*]` : `/c${i}_${k}`, confidence: rng.pick(['authoritative', 'observed', 'inferred']) };
      collections.push(col);
    }
    const attrs = [], names = new Set();
    const nA = rng.int(1, 7); // the schema requires ≥ 1 attribute per entity
    for (let j = 0; j < nA; j++) {
      let nm = k1Name(rng); while (names.has(nm)) nm += ` ${j}`; names.add(nm);
      const kind = rng.pick(KINDS);
      attrs.push(attribute(rng, tags[i], j, nm, { kind }, fam));
    }
    e.attributes = attrs; entities.push(e);
  }
  // references (referenced and contained) to any entity, self included
  for (let i = 0; i < nE; i++) {
    const nR = rng.int(0, 2);
    for (let r = 0; r < nR; r++) {
      const t = rng.int(0, nE - 1), containment = rng.pick(['referenced', 'contained']);
      const nm = `${rng.pick(['Lead', 'Members', 'Parent', 'Owner \u{1F600}', 'Part of'])} ${r}`;
      entities[i].attributes.splice(rng.int(0, entities[i].attributes.length), 0, attribute(rng, tags[i], 100 + r, nm, { kind: 'reference', targetEntity: entities[t].id, containment }, fam));
    }
  }
  // identity and display
  for (const e of entities) {
    let eligible = e.attributes.filter((a) => a.value.kind !== 'object' && a.value.kind !== 'reference');
    if (!eligible.length) { const a = attribute(rng, e.id.slice(4), 99, 'Identifier', { kind: 'string' }, fam); e.attributes.unshift(a); eligible = [a]; }
    const strat = rng.pick(eligible.length > 1 ? ['provisional', 'direct', 'composite', 'observation'] : ['provisional', 'direct', 'observation']);
    const comps = eligible.length ? rng.sample(eligible, strat === 'composite' ? Math.min(2, eligible.length) : 1) : [];
    if (strat === 'direct' || strat === 'composite') for (const a of comps) a.value.cardinality = { min: 1, max: 1 };
    e.identity = { strategy: strat, components: comps.map((a) => a.id) };
    if (strat === 'observation') { e.identity.algorithm = rng.pick(['sha256', 'concatenate']); if (rng.bool(0.5)) e.identity.collisionPolicy = rng.pick(['error', 'report', 'allow']); }
    if (e.attributes.length && rng.bool(0.5)) e.display = { attribute: rng.pick(e.attributes).id };
  }
  const c = { contractVersion: '1.0', kind: 'normalized-source-contract', contractId: `nsc:g3:${hex(rng, 16)}` };
  c.source = { system: rng.pick(['unknown', 'g3', 'Asset DB \u{1F5A5}']), extractKind: fam === 'rows' ? 'csv' : rng.pick(['json', 'rest-api', 'file']) };
  if (artifacts.length) c.source.artifacts = artifacts;
  c.collections = collections; c.entities = entities;
  if (rng.bool(0.5)) c.normalization = { deterministic: true, closedOperationVocabulary: true, defaultStringOperations: [{ operation: 'trim' }] };
  c.validation = { failOnUnknownEntity: true, failOnUnknownAttribute: false, failOnUnresolvedReference: true, accounting: { inputUnit: fam === 'rows' ? 'row' : 'record', requireCompleteAccounting: true, silentDropAllowed: false, classifications: ['observation', 'rejected'] } };
  c.provenance = { generator: 'g3-hand' };
  if (rng.bool(0.6)) c.provenance.generatorVersion = 'g3/1';
  c.provenance.generatedAt = ISO;
  const digest = rng.bool(0.6); // "with no recorded digest" otherwise (W-CS1-Δ19's factor)
  if (rng.bool(0.6)) {
    const attrIds = entities.flatMap((e) => e.attributes.filter((a) => a.value.kind !== 'reference').map((a) => a.id));
    const ext = { cismVersion: '1.7', recordNode: '#' };
    if (rng.bool(0.8)) ext.omitted = rng.sample(['#/total', '#/startAt', `#/${k1Name(rng)}`, '#/x/[]/y'], rng.int(0, 3));
    if (rng.bool(0.8)) ext.multiline = rng.sample(attrIds, rng.int(0, 2)).map((id) => ({ node: decodeNode(id), count: rng.int(1, 5) }));
    if (rng.bool(0.8)) ext.sampling = { applied: rng.bool(0.3) };
    c.extensions = { 'nsc-gen:generation': ext };
    if (rng.bool(0.15)) c.extensions['other:producer'] = { note: k1Name(rng) };
  }
  if (digest) redigest(c, true);
  return c;
}
// The node an `att:` id names, for R-S30's multiline reading: `att:` + node with whitespace written as %XX.
function decodeNode(id) { return id.slice(4).replace(/(%[0-9A-F]{2})+/g, (m) => { try { const s = decodeURIComponent(m); return /^\s+$/.test(s) ? s : m; } catch { return m; } }); }
function attribute(rng, etag, j, name, value, fam) {
  const a = { id: `att:${etag}/${enc(name)}`, name };
  if (rng.bool(0.4)) a.description = k1Description(rng);
  a.discoveryStatus = rng.pick(['declared', 'observed']);
  const lang = fam === 'rows' ? rng.pick(['column', 'column', 'sql-column']) : rng.pick(['jsonpath', 'json-pointer', 'property']);
  a.source = { locator: { language: lang, expression: lang === 'column' ? name : lang === 'sql-column' ? `c${j}` : lang === 'jsonpath' ? `$.f${j}` : lang === 'json-pointer' ? `/f${j}` : `f${j}`, confidence: rng.pick(['authoritative', 'observed', 'inferred']) } };
  if (rng.bool(0.3)) a.source.sourceType = rng.pick(['VARCHAR(40)', 'INT', 'jsonb']);
  if (rng.bool(0.3)) a.source.sourceId = `src-${etag}-${j}`;
  const v = { kind: value.kind };
  if (value.kind !== 'reference' && FORMATS[value.kind] && rng.bool(0.35)) v.format = rng.pick(FORMATS[value.kind]);
  if (value.kind === 'reference') { v.targetEntity = value.targetEntity; v.containment = value.containment; }
  v.cardinality = rng.pick([{ min: 0, max: 1 }, { min: 1, max: 1 }, { min: 0, max: '*' }, { min: 1, max: 3 }]);
  a.value = v;
  if (value.kind === 'string' && rng.bool(0.3)) a.normalization = rng.bool() ? [{ operation: 'trim' }] : [{ operation: 'lookup', values: { [rng.pick(K1).text]: 'X', a: 'A' } }];
  if (rng.bool(0.25)) {
    if (value.kind === 'string') a.constraints = rng.bool() ? { enum: [rng.pick(K1).text, 'secret-enum-value'] } : { minLength: 1, maxLength: 200 };
    else if (value.kind === 'integer' || value.kind === 'decimal') a.constraints = { minimum: 0, maximum: 1000 };
  }
  a.absence = { missing: rng.pick(ABSENCE), null: rng.pick(ABSENCE), emptyString: rng.pick(ABSENCE), emptyArray: rng.pick(ABSENCE) };
  if (rng.bool(0.4)) { const s = rng.int(1, 9), o = rng.int(0, s); a.evidence = { sampleSize: s, occurrences: o, observedValueCount: o, typeDistribution: o ? { [value.kind === 'reference' ? 'string' : value.kind]: o } : {} }; }
  return a;
}

// ---------------- G3 ----------------
// One admitted contract per seed: { seed, origin ('nsc-gen-csv' | 'nsc-gen-json' | 'hand'), contract, bytes, style,
// report, attempts: [{ seed, origin, admitted, codes }], refused: [{ bytes, report, origin }] }.
export function g3(seed, opts = {}) {
  const rng0 = new Rng(seed + '/g3');
  const origin = opts.origin ?? (rng0.bool(opts.nscGenRate ?? 0.4) ? rng0.pick(['nsc-gen-csv', 'nsc-gen-json']) : 'hand');
  const attempts = [], refused = [];
  for (let k = 0; k < 40; k++) {
    const rng = new Rng(`${seed}#${k}`);
    let c;
    if (origin === 'hand') c = handBuilt(rng, opts);
    else { const r = fromNscGen(rng, origin === 'nsc-gen-csv' ? 'csv' : 'json'); if (!r.contract) { attempts.push({ seed: `${seed}#${k}`, origin, admitted: false, codes: [r.refusal] }); continue; } c = r.contract; }
    const style = rng.pick(['pretty', 'pretty', 'compact', 'jcs']);
    const bytes = serialize(c, style), report = assess(bytes), ok = admitted(report);
    attempts.push({ seed: `${seed}#${k}`, origin, admitted: ok, codes: ok ? [] : [...new Set(report.diagnostics.filter((d) => d.class === 'validity' || d.class === 'fault').map((d) => d.code))] });
    if (ok) return { seed, origin, contract: c, bytes, style, report, attempts, refused };
    refused.push({ bytes, report, origin, seed: `${seed}#${k}` });
  }
  throw new Error(`G3: no admitted contract in 40 attempts for ${seed}`);
}

// ---------------- variants ----------------
// (a) every object's members in a random order, at every level (arrays keep their order).
export function reorder(v, rng) {
  if (Array.isArray(v)) return v.map((x) => reorder(x, rng));
  if (v && typeof v === 'object') { const o = {}; for (const k of rng.shuffle(Object.keys(v))) o[k] = reorder(v[k], rng); return o; }
  return v;
}
const elementsOf = (c) => [...c.entities.map((e, i) => ({ e, path: `/entities/${i}`, kind: 'entity' })), ...c.entities.flatMap((e, i) => e.attributes.map((a, j) => ({ e, a, path: `/entities/${i}/attributes/${j}`, kind: 'attribute' })))];
// (b) a change outside every projection (R-S31): evidence, provenance.generatedAt, an artifact's name or sha256, or a
// discoveryStatus. Returns null when the contract offers no such member for the chosen edit.
export function nonProjected(c0, rng) {
  const c = clone(c0), had = 'contractSha256' in (c.provenance || {});
  const opts = ['generatedAt', 'evidence', 'discoveryStatus'];
  if (c.source.artifacts?.length) opts.push('artifactName', 'artifactSha');
  const what = rng.pick(opts);
  if (what === 'generatedAt') c.provenance.generatedAt = '2027-0' + rng.int(1, 9) + '-15T12:34:56Z';
  else if (what === 'artifactName') { const a = rng.pick(c.source.artifacts); a.name = (a.name || 'x') + '.v2'; }
  else if (what === 'artifactSha') { const a = rng.pick(c.source.artifacts); a.sha256 = hex(rng); }
  else if (what === 'evidence') { const el = rng.pick(elementsOf(c).filter((x) => x.a)); if (!el) return null; const s = rng.int(10, 99), o = rng.int(0, s); el.a.evidence = { sampleSize: s, occurrences: o, observedValueCount: o, typeDistribution: o ? { string: o } : {} }; }
  else { const pool = [...c.entities, ...c.entities.flatMap((e) => e.attributes), ...c.collections]; const x = rng.pick(pool); x.discoveryStatus = x.discoveryStatus === 'declared' ? 'observed' : 'declared'; }
  return { contract: redigest(c, had), what };
}
// (c) exactly one projected member of one element changed (R-S31); `key` is that element's id. An attribute's owner is
// changed by moving it to another entity (only attributes no identity, display or constraint names).
// `prefer` 'owner' draws an attribute that can move (when the contract has one), so a stratified caller covers moves.
export function oneProjected(c0, rng, prefer) {
  const c = clone(c0), had = 'contractSha256' in (c.provenance || {});
  const named = new Set(c.entities.flatMap((e) => [...(e.identity?.components || []), e.display?.attribute].filter(Boolean)));
  const els = elementsOf(c), movable = prefer === 'owner' && c.entities.length > 1 ? els.filter((x) => x.kind !== 'entity' && !named.has(x.a.id)) : [];
  const el = movable.length ? rng.pick(movable) : rng.pick(els);
  if (el.kind === 'entity') {
    const what = rng.pick(['name', 'description', 'collection']);
    if (what === 'name') el.e.name = el.e.name + ' (renamed)';
    else if (what === 'description') el.e.description = (el.e.description ?? '') + ' — revised';
    else { const col = c.collections.find((x) => x.entity === el.e.id); if (!col) return null; col.locator.expression = col.locator.language === 'rows' ? '*' + '' : col.locator.language === 'jsonpath' ? col.locator.expression.replace('[*]', '_v2[*]') : col.locator.expression + '_v2'; if (col.locator.language === 'rows') return null; if (col.locator.expression === c0.collections.find((x) => x.id === col.id).locator.expression) col.locator.expression += '.v2'; }
    return { contract: redigest(c, had), key: el.e.id, what: 'entity ' + what };
  }
  const a = el.a, opts = ['name', 'description', 'locator', 'sourceType', 'sourceId', 'cardinality', 'absence', 'normalization', 'constraints'];
  if (c.entities.length > 1 && !named.has(a.id)) opts.push('owner', 'owner');
  const what = movable.length ? 'owner' : rng.pick(opts);
  if (what === 'name') a.name = a.name + ' (renamed)';
  else if (what === 'description') a.description = (a.description ?? '') + ' — revised';
  else if (what === 'locator') a.source.locator.expression = a.source.locator.language === 'column' ? a.source.locator.expression + ' v2' : a.source.locator.language === 'jsonpath' ? a.source.locator.expression + '_v2' : a.source.locator.expression + '_v2';
  else if (what === 'sourceType') a.source.sourceType = a.source.sourceType === 'TEXT' ? 'BLOB' : 'TEXT';
  else if (what === 'sourceId') a.source.sourceId = (a.source.sourceId ?? 'src') + '-v2';
  else if (what === 'cardinality') a.value.cardinality = a.value.cardinality.max === 1 && a.value.cardinality.min === 0 ? { min: 0, max: '*' } : { min: 0, max: 1 };
  else if (what === 'absence') a.absence.missing = a.absence.missing === 'no-observation' ? 'no-value' : 'no-observation';
  else if (what === 'normalization') { if (a.value.kind !== 'string') return null; a.normalization = a.normalization?.length === 1 && a.normalization[0].operation === 'lowercase' ? [{ operation: 'uppercase' }] : [{ operation: 'lowercase' }]; }
  else if (what === 'constraints') { if (!['string', 'integer', 'decimal'].includes(a.value.kind)) return null; a.constraints = a.value.kind === 'string' ? { maxLength: 77 } : { minimum: -7 }; }
  else { // owner: move the attribute to another entity, under the same id
    const from = c.entities.find((e) => e.attributes.includes(a)), to = rng.pick(c.entities.filter((e) => e !== from));
    from.attributes.splice(from.attributes.indexOf(a), 1); to.attributes.push(a);
  }
  return { contract: redigest(c, had), key: a.id, what: 'attribute ' + what };
}
// (d) members of the nsc-gen extension that SDD reads (omitted, multiline, sampling, sampling.applied) replaced by
// values of other JSON types; the extension is added when absent. Returns the replaced members' JSON Pointers.
export function extensionTypes(c0, rng) {
  const c = clone(c0), had = 'contractSha256' in (c.provenance || {}), P = '/extensions/nsc-gen:generation';
  c.extensions ||= {}; const ext = (c.extensions['nsc-gen:generation'] ||= {});
  const others = { array: [() => 'x', () => 7, () => ({ a: 1 }), () => null, () => true], object: [() => 'yes', () => 0, () => [1], () => null, () => false], bool: [() => 'yes', () => 1, () => null, () => [], () => ({})] };
  const replaced = [];
  for (const m of rng.sample(['omitted', 'multiline', 'sampling', 'sampling.applied'], rng.int(1, 3))) {
    if (m === 'sampling.applied') { if (replaced.includes(P + '/sampling')) continue; ext.sampling = { ...(ext.sampling && typeof ext.sampling === 'object' && !Array.isArray(ext.sampling) ? ext.sampling : {}), applied: rng.pick(others.bool)() }; replaced.push(P + '/sampling/applied'); continue; }
    if (m === 'sampling' && replaced.includes(P + '/sampling/applied')) continue;
    ext[m] = rng.pick(m === 'sampling' ? others.object : others.array)(); replaced.push(P + '/' + m);
  }
  return { contract: redigest(c, had), replaced: replaced.sort() };
}
// (e) (R-S30 amended 2026-12-09, ADR-011) the extension's `multiline` list replaced by a random list of entries with
// and without `attribute`: read ones and ignored ones, repeated (attribute, node) pairs, and slots that entries without
// `attribute` reach as well as entries with it; the extension is added when absent. Returns the list and the drawn entry
// classes (for the composition tally). An entry with `attribute` never carries a `node` that would name a reference or
// containment slot: R-S30 says its node is never used to find a slot, and the judge does not draw the one sentence
// ("An entry whose `node`, or whose `attribute`, names a reference or containment slot ...") that could be read otherwise.
export function multilineList(c0, rng) {
  const c = clone(c0), had = 'contractSha256' in (c.provenance || {});
  c.extensions ||= {}; const ext = (c.extensions['nsc-gen:generation'] ||= {});
  if (!ext || typeof ext !== 'object' || Array.isArray(ext)) c.extensions['nsc-gen:generation'] = {};
  const slots = NS.slotsOf(c), A = slots.filter((s) => s.kind === 'attribute').map((s) => s.key);
  const R = slots.filter((s) => s.kind === 'reference' || s.kind === 'containment').map((s) => s.key), E = slots.filter((s) => s.kind === 'type').map((s) => s.key);
  const nodeOf = (key) => decodeNode(key); // the node whose `att:` form is `key` (whitespace written as %XX)
  const freeNode = () => `#/~ml-${rng.int(0, 999)}`; // names no slot
  const cnt = () => rng.int(1, 5);
  const list = [], classes = [];
  const explicit = () => list.filter((x) => x && typeof x === 'object' && !Array.isArray(x) && 'attribute' in x && typeof x.attribute === 'string' && A.includes(x.attribute) && typeof x.node === 'string');
  const draw = () => {
    const r = rng.next();
    // Another node for a slot an earlier entry with `attribute` names: the counts are summed (R-S30 "One FL-MULTILINE per slot").
    if (r < 0.3 && explicit().length && rng.bool(0.45)) { const x = rng.pick(explicit()); let node = freeNode(); if (node === x.node) node += '/b'; return ['explicit read, a slot already named (another node)', { node, attribute: x.attribute, count: cnt() }]; }
    if (A.length && r < 0.3) { const a = rng.pick(A); return ['explicit read', { node: rng.bool(0.6) ? nodeOf(a) : rng.bool() ? nodeOf(rng.pick(A)) : freeNode(), attribute: a, count: cnt() }]; }
    if (A.length && r < 0.45) return ['legacy read', { node: nodeOf(rng.pick(A)), count: cnt() }];
    if (r < 0.55 && explicit().length) { const x = rng.pick(explicit()); return ['repeated pair', { node: x.node, attribute: x.attribute, count: rng.int(0, 9) }]; }
    if (r < 0.65 && explicit().length) return ['legacy reaching an explicit slot', { node: nodeOf(rng.pick(explicit()).attribute), count: cnt() }];
    if (r < 0.85) {
      const bad = rng.pick(['no such slot', 'reference slot', 'entity key', 'null', 'number', 'unescaped', 'count 0', 'count not integer', 'no node', 'node not string', 'no count']);
      const a = A.length ? rng.pick(A) : 'att:none';
      const e = { node: A.length ? nodeOf(a) : freeNode(), attribute: a, count: cnt() };
      if (bad === 'no such slot') e.attribute = `att:~nope/${rng.int(0, 99)}`;
      else if (bad === 'reference slot') { if (!R.length) e.attribute = 'att:~nope'; else e.attribute = rng.pick(R); }
      else if (bad === 'entity key') e.attribute = rng.pick(E);
      else if (bad === 'null') e.attribute = null;
      else if (bad === 'number') e.attribute = rng.int(0, 9);
      else if (bad === 'unescaped') { const u = A.find((k) => /%[0-9A-F]{2}/.test(k)); e.attribute = u ? 'att:' + nodeOf(u) : { k: 1 }; }
      else if (bad === 'count 0') e.count = rng.pick([0, -1]);
      else if (bad === 'count not integer') e.count = rng.pick([1.5, '2', null]);
      else if (bad === 'no node') delete e.node;
      else if (bad === 'node not string') e.node = rng.pick([7, null, ['#/x']]);
      else delete e.count;
      return ['explicit ignored: ' + bad, e];
    }
    if (r < 0.95) {
      const bad = rng.pick(['no such slot', 'reference slot', 'count 0', 'not an object']);
      if (bad === 'not an object') return ['legacy ignored: not an object', rng.pick(['x', 3, null, []])];
      if (bad === 'reference slot' && R.length) return ['legacy ignored: reference slot', { node: nodeOf(rng.pick(R)), count: cnt() }];
      if (bad === 'count 0' && A.length) return ['legacy ignored: count 0', { node: nodeOf(rng.pick(A)), count: 0 }];
      return ['legacy ignored: no such slot', { node: freeNode(), count: cnt() }];
    }
    return ['empty object', {}];
  };
  const n = rng.int(0, 8);
  for (let k = 0; k < n; k++) { const [cls, e] = draw(); classes.push(cls); list.push(e); }
  // A legacy entry placed before the explicit entries it yields to, at times (R-S30: "wherever it stands in the array").
  if (rng.bool(0.3) && explicit().length) { const x = rng.pick(explicit()); list.unshift({ node: nodeOf(x.attribute), count: cnt() }); classes.push('legacy reaching an explicit slot (first)'); }
  // The sum's range (R-S30, registrar's review 2026-12-10): at times a block of entries with `attribute` for one slot,
  // the first with a count near 2^53 - 1 (at most it: NSC-S00 refuses larger), then small ones, near-limit ones, one
  // that reaches the limit exactly, and repeats of the block's pairs; spliced into the list in order at random places.
  for (let nb = A.length && rng.bool(0.45) ? (rng.bool(0.25) ? 2 : 1) : 0; nb > 0; nb--) {
    const a = rng.pick(A), first = ML_LIMIT - rng.int(0, 3), block = [{ node: freeNode(), attribute: a, count: first }];
    for (let k = rng.int(1, 4); k > 0; k--) {
      const r = rng.next();
      if (r < 0.2) block.push({ node: freeNode(), attribute: a, count: ML_LIMIT - rng.int(0, 3) });
      else if (r < 0.4) block.push({ node: freeNode(), attribute: a, count: ML_LIMIT - first || 1 }); // reaches the limit exactly when nothing else was added
      else if (r < 0.6) { const p = rng.pick(block); block.push({ node: p.node, attribute: a, count: rng.int(1, 3) }); }
      else block.push({ node: freeNode(), attribute: a, count: rng.int(1, 4) });
    }
    let at = 0; for (const e of block) { at = rng.int(at, list.length); list.splice(at, 0, e); at++; }
    classes.push('range block (counts near 2^53 - 1 for one slot)');
  }
  // Classes of the range rule the list draws, worked out here with BigInt over the spec's words (independently of
  // tools/lib/nsc-spec.mjs), and each explicit slot's exact sum, which V-S7 compares with the judge's model.
  const range = rangeOf(list, A);
  for (const k of range.classes) classes.push(k);
  c.extensions['nsc-gen:generation'].multiline = list;
  return { contract: redigest(c, had), list, classes, sums: range.sums };
}
export const ML_LIMIT = 9007199254740991;
// R-S30 "The sum's range", in BigInt: the read entries with `attribute`; of each (attribute, node) pair the first is
// taken; taken entries are added in array order; one whose count would carry its slot's sum past 2^53 - 1 is listed and
// still holds its pair. Returns the drawn classes and the slots' sums (as decimal strings).
function rangeOf(list, A) {
  const LIM = BigInt(ML_LIMIT), sums = new Map(), held = new Map(), listedPairs = new Set(), raw = new Map(), classes = new Set();
  for (const x of list) {
    if (!(x && typeof x === 'object' && !Array.isArray(x) && Object.prototype.hasOwnProperty.call(x, 'attribute'))) continue;
    if (!(typeof x.attribute === 'string' && A.includes(x.attribute) && typeof x.node === 'string' && Number.isInteger(x.count) && x.count >= 1)) continue;
    const pair = JSON.stringify([x.attribute, x.node]);
    if (held.has(pair)) { if (listedPairs.has(pair)) classes.add('range: a repeat of a pair a range-listed entry holds'); continue; }
    held.set(pair, true);
    raw.set(x.attribute, (raw.get(x.attribute) || 0n) + BigInt(x.count));
    const s = sums.get(x.attribute) || 0n;
    if (s + BigInt(x.count) > LIM) { listedPairs.add(pair); classes.add('range: an entry listed for the range'); if (!sums.has(x.attribute)) sums.set(x.attribute, 0n); continue; }
    if (listedPairs.size && [...listedPairs].some((p) => JSON.parse(p)[0] === x.attribute)) classes.add('range: a later taken entry that fits is added');
    sums.set(x.attribute, s + BigInt(x.count));
  }
  for (const [a, t] of raw) if (t > LIM) classes.add('counts whose sum for one slot passes 9007199254740991');
  for (const [, s] of sums) if (s === LIM) classes.add('range: a sum that reaches the limit exactly');
  if (sums.size > 1 && [...sums.values()].filter((s) => s > LIM / 2n).length > 1) classes.add('range: two slots near the limit (per slot)');
  return { classes: [...classes], sums: new Map([...sums].map(([k, v]) => [k, v.toString()])) };
}
// Every entity and attribute description replaced by new K1 text (V-S4 (iii)); ids, names and everything else kept.
export function withDescriptions(c0, rng) {
  const c = clone(c0), had = 'contractSha256' in (c.provenance || {});
  for (const e of c.entities) { e.description = k1Description(rng) + ' (v2)'; for (const a of e.attributes) a.description = k1Description(rng) + ' (v2)'; }
  return redigest(c, had);
}
// Names and descriptions made plain (V-S4's baseline): the outside-DATA text must not depend on them.
export function plain(c0) {
  const c = clone(c0), had = 'contractSha256' in (c.provenance || {});
  for (const e of c.entities) { e.name = 'plain'; if ('description' in e) e.description = 'plain'; for (const a of e.attributes) { a.name = 'plain'; if ('description' in a) a.description = 'plain'; } }
  return redigest(c, had);
}
// V-S5 rerun edits: one of (a) to (c), an added or removed attribute, an identity change, or (rarely) another contractId.
// `force` (one of RERUN_STRATA) fixes the kind of edit, so that a caller can stratify its draws; otherwise it is drawn.
export const RERUN_STRATA = ['reorder', 'non-projected', 'projected', 'owner', 'added', 'removed', 'identity', 'contractId'];
const STRATUM_R = { reorder: 0.07, 'non-projected': 0.2, projected: 0.45, owner: 0.45, added: 0.65, removed: 0.8, identity: 0.9, contractId: 0.97 };
export function rerunEdit(c0, rng, force) {
  const r = force ? STRATUM_R[force] : rng.next();
  if (r < 0.15) return { contract: reorder(c0, rng), what: 'reorder' };
  if (r < 0.3) { const x = nonProjected(c0, rng); if (x) return { contract: x.contract, what: 'non-projected ' + x.what }; }
  if (r < 0.6) { const x = oneProjected(c0, rng, force === 'owner' ? 'owner' : undefined); if (x) return { contract: x.contract, what: x.what + ' ' + x.key }; }
  const c = clone(c0), had = 'contractSha256' in (c.provenance || {});
  const named = new Set(c.entities.flatMap((e) => [...(e.identity?.components || []), e.display?.attribute].filter(Boolean)));
  if (r < 0.72) { const e = rng.pick(c.entities); const nm = `Added ${rng.int(0, 1e6)}`; e.attributes.push({ id: `att:added/${rng.int(0, 1e9)}`, name: nm, source: { locator: e.attributes[0]?.source.locator ? { ...e.attributes[0].source.locator, expression: e.attributes[0].source.locator.language === 'column' ? nm : e.attributes[0].source.locator.expression + 'x' } : { language: 'column', expression: nm, confidence: 'observed' } }, value: { kind: rng.pick(KINDS), cardinality: { min: 0, max: 1 } }, absence: { missing: 'no-value', null: 'no-value', emptyString: 'no-value', emptyArray: 'not-applicable' } }); return { contract: redigest(c, had), what: 'attribute added' }; }
  if (r < 0.84) { const cands = c.entities.flatMap((e) => e.attributes.filter((a) => !named.has(a.id)).map((a) => [e, a])); if (cands.length) { const [e, a] = rng.pick(cands); e.attributes.splice(e.attributes.indexOf(a), 1); return { contract: redigest(c, had), what: 'attribute removed ' + a.id }; } }
  if (r < 0.95) { const e = rng.pick(c.entities); if (e.identity.strategy === 'provisional' && e.identity.components?.length) { e.identity = { strategy: 'observation', components: e.identity.components, algorithm: 'sha256' }; return { contract: redigest(c, had), what: 'identity ' + e.id }; } e.display = e.display ? undefined : (e.attributes[0] ? { attribute: e.attributes[0].id } : undefined); if (e.display === undefined) delete e.display; return { contract: redigest(c, had), what: 'display ' + e.id }; }
  c.contractId = c.contractId + 'x'; return { contract: redigest(c, had), what: 'contractId' };
}

// ---------------- self-test: composition and admission ----------------
if (process.argv[1] && process.argv[1].endsWith('g3.mjs') && process.argv.includes('--selftest')) {
  const a = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
  const n = Number(a('--n', '300')), tag = a('--seed', 'g3-selftest');
  const comp = { origin: {}, attempts: {}, admittedAttempts: {}, refusalCodes: {}, kinds: {}, slots: { type: 0, attribute: 0, reference: 0, containment: 0 }, findings: {}, readiness: {}, noArtifact: 0, twoArtifacts: 0, noDigest: 0, extension: 0, collectionsPerEntity: {}, entities: {}, maxEntities: 0 };
  for (let i = 0; i < n; i++) {
    const g = g3(`${tag}/G3/${i}`);
    comp.origin[g.origin] = (comp.origin[g.origin] || 0) + 1;
    for (const t of g.attempts) { comp.attempts[t.origin] = (comp.attempts[t.origin] || 0) + 1; if (t.admitted) comp.admittedAttempts[t.origin] = (comp.admittedAttempts[t.origin] || 0) + 1; for (const c of t.codes) comp.refusalCodes[c] = (comp.refusalCodes[c] || 0) + 1; }
    const c = g.contract;
    for (const s of NS.slotsOf(c)) { comp.slots[s.kind]++; if (s.kind === 'attribute') comp.kinds[s.valueKind] = (comp.kinds[s.valueKind] || 0) + 1; }
    for (const d of g.report.diagnostics) comp.findings[d.code] = (comp.findings[d.code] || 0) + 1;
    comp.readiness[g.report.readiness.status] = (comp.readiness[g.report.readiness.status] || 0) + 1;
    if (!c.source.artifacts?.length) comp.noArtifact++; if (c.source.artifacts?.length === 2) comp.twoArtifacts++;
    if (!('contractSha256' in c.provenance)) comp.noDigest++; if (c.extensions?.['nsc-gen:generation']) comp.extension++;
    for (const e of c.entities) { const k = c.collections.filter((x) => x.entity === e.id).length; comp.collectionsPerEntity[k] = (comp.collectionsPerEntity[k] || 0) + 1; }
    comp.entities[c.entities.length] = (comp.entities[c.entities.length] || 0) + 1;
  }
  console.log(JSON.stringify(comp, null, 1));
}
