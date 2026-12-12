// prop-007 reference generator (spec v0.8, SDD v2.0, step N-2): prop-005's generator, which shares no code with
// src/core, extended by (a) the v0.8 format for every artifact (context sdd-v2.jsonld, the Skeleton's source (R-S34),
// sddVersion 3 and absenceKinds with empty_array), (b) an NSC reader written from the spec text (R-S25 to R-S33;
// N-3: R-S33's ruling that identities are compared only under one contractId, W-CS7-Δ16),
// using the vendored NSC validator for admission and its JCS canonicalizer for item hashes, never src/core/nsc.mjs,
// (c) the hand-written contract fixtures of SDD-service §11 *Pending issue*, each checked by the vendored validator,
// and (d) the v0.8 witnesses under fixtures/witnesses/nsc/. With --v7 it reproduces every v0.7 witness byte for byte
// (the baseline check). In v0.8 mode, every witness whose bytes change is first retained under
// fixtures/witnesses/superseded/v7/ with its bytes at the v0.7 commit V7_COMMIT (read with git, so reruns are safe).
// Usage: node gen.cjs <repoRoot> [--v7 | --v1]   (writes into <repoRoot>/fixtures/...)
//
// R-S30 amendment (2026-12-09, ADR-011): the multiline reader, written again from the amended spec text: an entry with
// an own `attribute` is read by the slot it names (never by `node`), counts summed per slot with a repeated
// (attribute, node) pair counted once, and an entry without `attribute` read as before unless an entry with `attribute`
// names its slot. Adds NSC-GEN v0.4's vendored Annex C contract jira-users.contract.json (hash-checked, never written),
// four hand-written variants of it, and the witnesses W-CS1-Δ26–Δ30, W-CS7-Δ17 and Δ18. Every earlier file is unchanged.
// The sum's range (registrar's review, 2026-12-10): taken entries are added in array order and one whose count would
// carry its slot's sum past 9007199254740991 is ignored and listed, the sum unchanged; it still holds its pair. Adds
// jira-users-multiline-limit.contract.json and the witness W-CS1-Δ31. Every earlier file is unchanged.
// Real output of built NSC-GEN v0.4.1 (registrar's direction, 2026-12-10): the four contracts under fixtures/nsc/v041/,
// reproduced byte for byte with cism2nsc's CLI at effddf0 (nsc-gen/1.2.0), and the hand-made input
// fixtures/nsc/v041/shared-user/jira-users.json are hash-checked here and never written; the input is checked to be
// Annex C's input but for the names. Adds the witnesses W-CS1-Δ32–Δ34, W-CS7-Δ19 and Δ20. Every earlier file is unchanged.
// SDD-service v0.8.1 (prop-009 Draft 2, 2026-12-11): R-S35 written from the spec text. Before accept() returns an SDD
// it checks every reference and containment of that SDD, accepted in this act or carried, whose relation is not
// sdd:NoRelation, by R-S8's rule (is or descends from every named domain and range, by the term list's superclasses)
// against the referentClass of the two connected types as mappings of the same SDD (a type with no mapping there is not
// checked), and throws a Refusal E-ACC-RANGE naming the first failing key in key order, the relation, the side and the
// type; nothing is written. Every earlier SDD goes through it and passes. Adds W-CS6-Δ16 and Δ17 (refusals: the
// generator asserts the code, the key and the failing keys and prints the expected stderr line; they issue no file) and
// W-CS6-Δ18 to Δ20 (decisions over a previous SDD: a type decided again with its containments rejected, a carried
// mapping rejected, one accepted again by another person). Every earlier file is unchanged; --v7 and --v1 output is
// unchanged (R-S35 and the new witnesses run in v0.8 mode only).
// SDD-operator v0.10 revised (registrar's rc.3 review, 2026-12-12; CV-O3, "The SDD records the decisions held"): the
// witnesses of W-PRO1-Δ14 and Δ15, issued from the scene text. C-S3 with the four keys Reconsider ot:Person brings
// (CV-O2) over the full fixture; two validated replies to it, a and b, each with Person a process and Manager precedes
// (R-S8 within one reply checks Manager against the reply's own Person, so reply a validates where Person's carried
// class would not), told apart only by the two changed mappings' rationales; and the SDD of two C-S6 acts: ot:Person
// accepted on reply b by "Aaron Damiano" over full/sdd.jsonld, then at:Person/Manager accepted on reply a by "Dana" over
// that SDD. The first act also rejects at:Person/Manager: accepting ot:Person alone is refused by R-S35 (the carried
// Manager, is supervised by, needs a Person), and the generator asserts that refusal. Every earlier file is unchanged.
//
// prop-005 reference generator (spec v0.7, SDD v1.2): prop-003's generator, unchanged except (a) the R-S17 v0.7 carry
// rule, written here again from the spec text (prop-005 section 2.1, R1-R4 and R6) without reference to src/core/carry.mjs,
// used by C-S6's merge and C-S7's plan alike, and (b) the v0.7 witnesses W-CS7-Δ5 (a type's own item changes: its
// attributes and the containments and references that connect it reopen) and W-CS7-Δ6 (a carried mapping that no
// longer passes the category check reopens). Every earlier witness must come out byte-identical.
//
// prop-003 reference generator (spec v0.5, release candidate v1.0.0-rc.2): prop-002's generator, which shares no code
// with src/core, extended by (1) the W-CS3-Δ7 placeholder witnesses with single-pass substitution (R-S11, SDD-F69),
// (2) the v0.5 attribute contract (no valueProperty, iceClass may be null, sddVersion 2, template v3), and
// (3) the v0.5 witnesses W-CS4-Δ19 and W-CS6-Δ11. Its outputs are cross-checked by independent tools (witness-check,
// oracle-b, oracle-n, os1_judge). With --v1 it reproduces the version-1 witnesses byte for byte (the baseline check).
// Usage: node gen.cjs <repoRoot> [--v1]   (writes into <repoRoot>/fixtures/...)
'use strict';
const fs = require('fs'), path = require('path'), c = require('crypto');
const ROOT = path.resolve(process.argv[2]);
const V1 = process.argv.includes('--v1');
const V8 = !V1 && !process.argv.includes('--v7');
const V7_COMMIT = 'b1abcdb'; // main after N-1: the last commit with the v0.7 witnesses
const NSC_FORMAT = 'nsc/1.0';
const P = (...a) => path.join(ROOT, ...a);
const h = (b) => c.createHash('sha256').update(b).digest('hex');
const ser = (o) => JSON.stringify(o, null, 2) + '\n';
const CTX = V8 ? 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld' : 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v1.jsonld';
const AT = '2026-10-27T18:00:00Z';
const esc = (s) => s.replace(/~/g, '~0').replace(/\//g, '~1');
const written = [];
const superseded = [];
const refused = []; // v0.8.1: refusal witnesses issue no file; their expected stderr line is listed
function retainV7(rel, s) { // v0.8: keep a changed witness's v0.7 bytes (from git) under superseded/v7/
  if (!V8 || !rel.startsWith('fixtures/witnesses/') || rel.startsWith('fixtures/witnesses/superseded/')) return;
  let old; try { old = require('child_process').execFileSync('git', ['-C', ROOT, 'show', V7_COMMIT + ':' + rel], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return; } // new in v0.8
  if (old.equals(Buffer.from(s))) return;
  const to = 'fixtures/witnesses/superseded/v7/' + rel.slice('fixtures/witnesses/'.length);
  fs.mkdirSync(path.dirname(P(to)), { recursive: true }); fs.writeFileSync(P(to), old); superseded.push([to, h(old), old.length]);
}
const write = (rel, s) => { retainV7(rel, s); fs.mkdirSync(path.dirname(P(rel)), { recursive: true }); fs.writeFileSync(P(rel), s); written.push([rel, h(s), Buffer.byteLength(s)]); return s; };
const read = (rel) => fs.readFileSync(P(rel), 'utf8');

// ---------- terms ----------
const tl = JSON.parse(read('ontology/term-list.json'));
const TL = tl.terms_sha256;
const ICE = 'https://www.commoncoreontologies.org/ont00000958';
const BFO_NS = 'http://purl.obolibrary.org/obo/BFO_';
const byIri = Object.fromEntries(tl.terms.map((x) => [x.iri, x]));
const byCurie = Object.fromEntries(tl.terms.map((x) => [x.curie, x]));
const anc = (i) => { const s = new Set([i]), st = [i]; while (st.length) { const q = st.pop(); for (const p of (byIri[q] && byIri[q].superclasses) || []) if (!s.has(p)) { s.add(p); st.push(p); } } return s; };
const isIce = (x) => anc(x.iri).has(ICE);
const permitted = tl.terms.filter((x) => x.permitted);
const cmp = (a, b) => (a.curie < b.curie ? -1 : a.curie > b.curie ? 1 : 0);
const sec = (t, a) => '# ' + t + '\n' + a.slice().sort(cmp).map((x) => x.curie + '\t' + x.label).join('\n') + '\n';
const CATALOGUE = sec('Information Content Entity classes (recordClass, iceClass)', permitted.filter((x) => x.kind === 'class' && isIce(x)))
  + sec('Other classes (referentClass)', permitted.filter((x) => x.kind === 'class' && !isIce(x)))
  + sec('Object properties (relation)', permitted.filter((x) => x.kind === 'object_property'));
const TEMPLATE = read(V1 ? 'spec/prompt-template-v2.txt' : 'spec/prompt-template-v3.txt');
// R-S9: v1 = (datatype, valueProperty); v0.5 = datatype only.
const VALUE = { text: ['xsd:string', 'cco:ont00001765'], textarea: ['xsd:string', 'cco:ont00001765'], email: ['xsd:string', 'cco:ont00001765'], select: ['xsd:string', 'cco:ont00001765'], ipaddress: ['xsd:string', 'cco:ont00001765'], url: ['xsd:anyURI', 'cco:ont00001768'], integer: ['xsd:integer', 'cco:ont00001773'], double: ['xsd:double', 'cco:ont00001770'], boolean: ['xsd:boolean', 'cco:ont00001772'], date: ['xsd:date', 'cco:ont00001771'], date_time: ['xsd:dateTime', 'cco:ont00001767'], time: ['xsd:string', 'cco:ont00001765'] };

// ---------- C-S1 parse (R-S2, R-S19) ----------
function parse(fxBytes) {
  const fx = JSON.parse(fxBytes);
  const types = []; const walk = (ts, parent) => { for (const t of ts) { types.push({ t, parent }); if (t.children) walk(t.children, t); } };
  walk(fx.schema.objectSchema.objectTypes, null);
  const tkey = (t) => 'ot:' + esc(t.externalId || t.name);
  const byName = Object.fromEntries(types.map((e) => [e.t.name, e]));
  const akey = (t, a) => a.externalId ? 'at:' + esc(a.externalId) : 'at:' + esc(t.name) + '/' + esc(a.name);
  const chain = (name) => { const r = []; let e = byName[name]; while (e) { r.push(e.t); e = e.parent ? byName[e.parent.name] : null; } return r; };
  const definer = (attr, typeName) => chain(typeName).find((t) => (t.attributes || []).some((a) => a.name === attr));
  const maps = Object.fromEntries(fx.mapping.objectTypeMappings.map((m) => [m.objectTypeName, m]));
  const objectTypes = types.map(({ t, parent }) => {
    const m = maps[t.name]; const label = (t.attributes || []).find((a) => a.label);
    const ident = m ? m.attributesMapping.filter((a) => a.externalIdPart).map((a) => { const d = definer(a.attributeName, t.name); return akey(d, d.attributes.find((x) => x.name === a.attributeName)); }) : [];
    return { key: tkey(t), name: t.name, externalId: t.externalId || null, description: t.description, parent: parent ? tkey(parent) : null, label: label ? akey(t, label) : null, identity: ident, selectors: m ? [m.selector] : [] };
  });
  const attributes = [];
  for (const { t } of types) for (const a of t.attributes || []) {
    const users = fx.mapping.objectTypeMappings.flatMap((m) => m.attributesMapping.filter((am) => am.attributeName === a.name && definer(a.name, m.objectTypeName) === t));
    attributes.push({ key: akey(t, a), name: a.name, externalId: a.externalId || null, owner: tkey(t), description: a.description, type: a.type, target: a.type === 'referenced_object' ? tkey(byName[a.referenceObjectTypeName].t) : null, isLabel: !!a.label, isIdentityPart: users.some((u) => u.externalIdPart), locators: users.length ? users[0].attributeLocators : [] });
  }
  const flags = [];
  const sel = Object.fromEntries(fx.mapping.objectTypeMappings.map((m) => [m.selector, m.objectTypeName]));
  for (const m of fx.mapping.objectTypeMappings) { const i = m.selector.lastIndexOf('.'); if (i > 0 && sel[m.selector.slice(0, i)]) flags.push({ code: 'FL-CONTAINMENT', key: tkey(byName[m.objectTypeName].t), container: tkey(byName[sel[m.selector.slice(0, i)]].t), selector: m.selector }); }
  for (const m of fx.mapping.objectTypeMappings) { const own = new Set((byName[m.objectTypeName].t.attributes || []).map((a) => a.name)); const inh = m.attributesMapping.map((a) => a.attributeName).filter((n) => !own.has(n)).sort(); if (inh.length) flags.push({ code: 'FL-INHERITED-USE', key: tkey(byName[m.objectTypeName].t), attributes: inh }); }
  for (const { t } of types) if (!chain(t.name).some((x) => (x.attributes || []).some((a) => a.label))) flags.push({ code: 'FL-NO-LABEL', key: tkey(t) });
  for (const a of attributes) if (a.type === 'select') flags.push({ code: 'FL-SELECT-VALUES-UNKNOWN', key: a.key });
  for (const { t } of types) if (!maps[t.name]) flags.push({ code: 'FL-UNMAPPED-TYPE', key: tkey(t) });
  flags.sort((x, y) => (x.code < y.code ? -1 : x.code > y.code ? 1 : x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
  const ids = [...types.map((e) => e.t), ...types.flatMap((e) => e.t.attributes || [])];
  const identification = ids.every((x) => x.externalId) ? 'externalId' : ids.some((x) => x.externalId) ? 'mixed' : 'name';
  return { '@context': CTX, '@type': 'Inventory', source: { format: 'jira-assets-import/2021_09_15', sha256: h(fxBytes), schemaName: fx.schema.objectSchema.name, identification }, objectTypes, attributes, flags, errors: [] };
}
const itemSha = (o) => h(ser(o));
const ABSENCE = V8 ? ['missing', 'explicit_null', 'empty_string', 'empty_array', 'indistinguishable'] : ['missing', 'explicit_null', 'empty_string', 'indistinguishable']; // R-S15

// ---------- C-S1 for NSC input (v0.8: R-S25 to R-S31), written from the spec text ----------
const { NSCValidator } = require(path.join(ROOT, 'vendor/nsc/src/nsc-validator.mjs'));
const { canonicalize } = require(path.join(ROOT, 'vendor/nsc/src/jcs.mjs'));
const JCS = (v) => canonicalize(v);
const jcsSha = (v) => h(Buffer.from(JCS(v), 'utf8')); // R-S31
// R-S28
const NSC_VALUE = { string: 'xsd:string', integer: 'xsd:integer', decimal: 'xsd:decimal', boolean: 'xsd:boolean', uri: 'xsd:anyURI', date: null, datetime: null, time: null, binary: null, object: null };
const strCmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const keyCmp = (a, b) => (a === b ? 0 : a === null ? -1 : b === null ? 1 : strCmp(a, b));
// R-S19 (v0.8): code, then key (null first), then nscCode, then path
function flagOrder(x, y) { return strCmp(x.code, y.code) || keyCmp(x.key, y.key) || strCmp(x.nscCode || '', y.nscCode || '') || strCmp(x.path || '', y.path || ''); }
const isObjV = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// R-S25: format detection reads the bytes once, as JSON.parse would; only chooses a reader.
function detect(bytes) {
  let v; try { v = JSON.parse(Buffer.from(bytes).toString('utf8').replace(/^\uFEFF/, '')); } catch { return 'usage'; }
  if (!isObjV(v)) return 'usage';
  if (!has(v, 'kind')) return 'jira';
  return v.kind === 'normalized-source-contract' && v.contractVersion === '1.0' ? 'nsc' : 'usage';
}
// FR-21, FR-22, FR-57 (as R-S30 restates them): att: + node, each \s character as its UTF-8 bytes in upper-case %XX
const attIdOf = (node) => 'att:' + [...node].map((ch) => (/\s/u.test(ch) ? [...Buffer.from(ch, 'utf8')].map((b) => '%' + b.toString(16).toUpperCase().padStart(2, '0')).join('') : ch)).join('');
function nscParse(bytesStr) {
  const bytes = Buffer.from(bytesStr, 'utf8');
  const report = NSCValidator.validate(new Uint8Array(bytes), { maxLevel: 2 }); // the original bytes, never a parsed value
  const admitted = report.assessment === 'completed' && report.valid === true && report.levelReached === 2;
  const shell = (source) => ({ '@context': CTX, '@type': 'Inventory', source, objectTypes: [], attributes: [], flags: [], errors: [] });
  if (!admitted) {
    const inv = shell({ format: NSC_FORMAT, sha256: h(bytes), contractId: report.contractId ?? null, contractSha256: report.computedSha256 ?? null, system: null, generator: null, generatorVersion: null, readiness: null });
    inv.errors = report.diagnostics.filter((d) => d.class === 'validity' || d.class === 'fault').map((d) => ({ code: 'E-SRC-NSC-INVALID', nscCode: d.code, class: d.class, path: d.path, message: d.message }));
    return inv;
  }
  const c = JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''));
  const artifacts = (c.source.artifacts || []);
  const bound = (col) => { // NSC-VAL §8.1
    const a = has(col, 'artifact') ? artifacts.find((x) => x.id === col.artifact) : artifacts.length === 1 ? artifacts[0] : null;
    return a ? { id: a.id ?? null, name: a.name ?? null, mediaType: a.mediaType ?? null } : null;
  };
  const inv = shell({ format: NSC_FORMAT, sha256: h(bytes), contractId: c.contractId, contractSha256: report.computedSha256, system: c.source.system, generator: c.provenance.generator, generatorVersion: c.provenance.generatorVersion ?? null, readiness: report.readiness.status });
  const slotPtr = []; // [pointer, key], for FL-NSC-FINDING
  c.entities.forEach((e, i) => {
    const collections = c.collections.filter((col) => col.entity === e.id).sort((a, b) => strCmp(a.id, b.id)).map((col) => ({ id: col.id, language: col.locator.language, expression: col.locator.expression, artifact: bound(col) }));
    const proj = { id: e.id, name: e.name }; if (has(e, 'description')) proj.description = e.description;
    proj.collections = collections.map((x) => ({ id: x.id, language: x.language, expression: x.expression, artifact: x.artifact === null ? null : { id: x.artifact.id, mediaType: x.artifact.mediaType } }));
    inv.objectTypes.push({ key: e.id, name: e.name, description: e.description ?? null, collections, identity: e.identity ?? null, display: e.display ?? null, itemSha256: jcsSha(proj) });
    slotPtr.push([`/entities/${i}`, e.id]);
  });
  c.entities.forEach((e, i) => e.attributes.forEach((a, j) => {
    const v = a.value; const isRef = v.kind === 'reference';
    const kind = !isRef ? 'attribute' : v.containment === 'contained' ? 'containment' : 'reference';
    const entry = { key: a.id, kind, owner: e.id, name: a.name, description: a.description ?? null, valueKind: v.kind, format: v.format ?? null, cardinality: v.cardinality, sourceId: a.source.sourceId ?? null, locator: a.source.locator };
    if (kind === 'reference') entry.target = v.targetEntity;
    if (kind === 'containment') { entry.child = v.targetEntity; entry.container = e.id; }
    const src = { locator: a.source.locator }; if (has(a.source, 'sourceType')) src.sourceType = a.source.sourceType; if (has(a.source, 'sourceId')) src.sourceId = a.source.sourceId;
    const proj = { owner: e.id, id: a.id, name: a.name }; if (has(a, 'description')) proj.description = a.description;
    proj.source = src; proj.value = a.value; for (const k of ['normalization', 'constraints', 'absence']) if (has(a, k)) proj[k] = a[k];
    entry.itemSha256 = jcsSha(proj);
    inv.attributes.push(entry);
    slotPtr.push([`/entities/${i}/attributes/${j}`, a.id]);
  }));
  // R-S30 flags
  const flags = [];
  for (const a of inv.attributes) if (a.kind === 'containment') flags.push({ code: 'FL-CONTAINMENT', key: a.key, child: a.child, container: a.container });
  for (const e of inv.objectTypes) if (e.display === null) flags.push({ code: 'FL-NO-LABEL', key: e.key });
  for (const d of report.diagnostics) if (d.class === 'readiness' || d.class === 'advisory') {
    let key = null, depth = -1;
    for (const [p, k] of slotPtr) if ((d.path === p || d.path.startsWith(p + '/')) && p.length > depth) { key = k; depth = p.length; }
    flags.push({ code: 'FL-NSC-FINDING', key, nscCode: d.code, class: d.class, path: d.path, message: d.message });
  }
  for (const a of inv.attributes) if (a.kind === 'attribute') {
    if (['object', 'binary'].includes(a.valueKind)) flags.push({ code: 'FL-OPAQUE-VALUE', key: a.key, valueKind: a.valueKind });
    if (['date', 'datetime', 'time'].includes(a.valueKind)) flags.push({ code: 'FL-DATATYPE-PENDING', key: a.key, valueKind: a.valueKind });
  }
  const ext = c.extensions && has(c.extensions, 'nsc-gen:generation') ? c.extensions['nsc-gen:generation'] : undefined;
  const base = '/extensions/nsc-gen:generation';
  const ignored = [];
  if (ext !== undefined && !isObjV(ext)) ignored.push(base);
  if (isObjV(ext)) {
    if (has(ext, 'omitted')) {
      if (!Array.isArray(ext.omitted)) ignored.push(base + '/omitted');
      else {
        const nodes = []; ext.omitted.forEach((n, i) => { if (typeof n === 'string') { if (!nodes.includes(n)) nodes.push(n); } else ignored.push(`${base}/omitted/${i}`); });
        if (nodes.length) flags.push({ code: 'FL-OMITTED', key: null, omitted: nodes.sort(strCmp) });
      }
    }
    if (has(ext, 'multiline')) {
      if (!Array.isArray(ext.multiline)) ignored.push(base + '/multiline');
      else {
        // R-S30 amended 2026-12-09 (ADR-011): an entry is read one of two ways, by whether it is an object with an own
        // member `attribute` (whatever its value). With `attribute`: its slot is the one `attribute` names, never `node`.
        const attrKeys = new Set(inv.attributes.filter((a) => a.kind === 'attribute').map((a) => a.key));
        const goodNodeCount = (m) => typeof m.node === 'string' && Number.isInteger(m.count) && m.count >= 1;
        const explicit = [], legacy = []; // read entries: [index, slot, entry]
        ext.multiline.forEach((m, i) => {
          if (isObjV(m) && has(m, 'attribute')) {
            if (typeof m.attribute === 'string' && attrKeys.has(m.attribute) && goodNodeCount(m)) explicit.push([i, m.attribute, m]);
            else ignored.push(`${base}/multiline/${i}`);
          } else if (isObjV(m) && goodNodeCount(m) && attrKeys.has(attIdOf(m.node))) legacy.push([i, attIdOf(m.node), m]);
          else ignored.push(`${base}/multiline/${i}`);
        });
        const sums = new Map(), pairs = new Set(); // one FL-MULTILINE per slot named by an entry with `attribute`
        const LIMIT = 9007199254740991; // R-S30's range (registrar's review, 2026-12-10): 2^53 - 1, NSC's exact integers
        for (const [i, k, m] of explicit) {
          if (!sums.has(k)) sums.set(k, 0); // the slot is named by a read entry with `attribute`
          const pair = JSON.stringify([m.attribute, m.node]);
          if (pairs.has(pair)) { ignored.push(`${base}/multiline/${i}`); continue; } // a repeated (attribute, node) pair
          pairs.add(pair); // taken: it holds its pair even when the range rule lists it below
          const sum = sums.get(k);
          // taken entries added in array order; one whose count would carry the sum past LIMIT is ignored and listed,
          // the sum left as it was. LIMIT - sum is exact (both are integers within 2^53 - 1), so no rounded sum is formed.
          if (m.count > LIMIT - sum) { ignored.push(`${base}/multiline/${i}`); continue; }
          sums.set(k, sum + m.count);
        }
        const firstLegacy = new Map();
        for (const [i, k, m] of legacy) {
          if (sums.has(k)) ignored.push(`${base}/multiline/${i}`); // its slot is named by an entry with `attribute`
          else if (!firstLegacy.has(k)) firstLegacy.set(k, m.count); // later ones: neither counted nor listed, as before
        }
        for (const [k, n] of [...sums, ...firstLegacy]) flags.push({ code: 'FL-MULTILINE', key: k, count: n });
      }
    }
    if (has(ext, 'sampling')) {
      if (!isObjV(ext.sampling)) ignored.push(base + '/sampling');
      // N-2 ruling: a present non-boolean `applied` is listed; missing or false gives neither flag nor listing.
      else if (has(ext.sampling, 'applied') && typeof ext.sampling.applied !== 'boolean') ignored.push(base + '/sampling/applied');
      else if (ext.sampling.applied === true) flags.push({ code: 'FL-SAMPLED', key: null });
    }
  }
  if (ignored.length) flags.push({ code: 'FL-EXTENSION-IGNORED', key: null, paths: ignored.sort(strCmp) });
  inv.flags = flags.sort(flagOrder);
  return inv;
}

// ---------- C-S2 skeleton ----------
function skeleton(inv, invS) {
  if (inv.source.format === NSC_FORMAT) { // R-S26, R-S28, R-S34
    const slots = [];
    for (const e of inv.objectTypes) {
      slots.push({ key: e.key, kind: 'type', recordClass: null, referentClass: null });
      for (const a of inv.attributes.filter((x) => x.owner === e.key)) {
        if (a.kind === 'attribute') slots.push({ key: a.key, kind: 'attribute', valueKind: a.valueKind, datatype: NSC_VALUE[a.valueKind], iceClass: null });
        else if (a.kind === 'reference') slots.push({ key: a.key, kind: 'reference', target: a.target, relation: null });
        else slots.push({ key: a.key, kind: 'containment', child: a.child, container: a.container, relation: null });
      }
    }
    return { '@context': CTX, '@type': 'Skeleton', source: { format: NSC_FORMAT, contractId: inv.source.contractId }, inventorySha256: h(invS), termListSha256: TL, slots };
  }
  const slots = [];
  const cont = inv.flags.filter((f) => f.code === 'FL-CONTAINMENT');
  for (const t of inv.objectTypes) {
    slots.push({ key: t.key, kind: 'type', recordClass: null, referentClass: null });
    for (const a of inv.attributes.filter((x) => x.owner === t.key)) {
      if (a.type === 'referenced_object') slots.push({ key: a.key, kind: 'reference', target: a.target, relation: null });
      else if (V1) slots.push({ key: a.key, kind: 'attribute', jiraType: a.type, datatype: VALUE[a.type][0], valueProperty: VALUE[a.type][1], iceClass: null });
      else slots.push({ key: a.key, kind: 'attribute', jiraType: a.type, datatype: VALUE[a.type][0], iceClass: null });
    }
    for (const k of cont.filter((x) => x.key === t.key)) slots.push({ key: 'ct:' + k.key, kind: 'containment', child: k.key, container: k.container, relation: null });
  }
  if (V8) return { '@context': CTX, '@type': 'Skeleton', source: { format: inv.source.format }, inventorySha256: h(invS), termListSha256: TL, slots }; // R-S34
  return { '@context': CTX, '@type': 'Skeleton', inventorySha256: h(invS), termListSha256: TL, slots };
}

// ---------- C-S3 prompt (R-S11, R-S12; U+2028/U+2029 escaped per SDD-F54) ----------
const LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029);
const jline = (o) => JSON.stringify(o).split(LS).join("\\u2028").split(PS).join("\\u2029");
function dataLine(slot, inv) {
  if (inv.source.format === NSC_FORMAT) { // R-S29
    if (slot.kind === 'type') { const e = inv.objectTypes.find((x) => x.key === slot.key); return jline({ key: e.key, kind: 'type', name: e.name, description: e.description, collections: e.collections.map((c) => ({ artifact: c.artifact === null ? null : c.artifact.name, expression: c.expression })), identity: e.identity }); }
    const a = inv.attributes.find((x) => x.key === slot.key);
    if (slot.kind === 'attribute') return jline({ key: a.key, kind: 'attribute', name: a.name, description: a.description, owner: a.owner, valueKind: a.valueKind, format: a.format, cardinality: a.cardinality });
    if (slot.kind === 'reference') return jline({ key: a.key, kind: 'reference', name: a.name, description: a.description, owner: a.owner, target: a.target, cardinality: a.cardinality });
    return jline({ key: a.key, kind: 'containment', name: a.name, child: a.child, container: a.container });
  }
  const t = inv.objectTypes.find((x) => x.key === slot.key), a = inv.attributes.find((x) => x.key === slot.key);
  if (slot.kind === 'type') return jline({ key: t.key, kind: 'type', name: t.name, description: t.description, parent: t.parent, selectors: t.selectors });
  if (slot.kind === 'attribute') return jline({ key: a.key, kind: 'attribute', name: a.name, description: a.description, owner: a.owner, jiraType: a.type });
  if (slot.kind === 'reference') return jline({ key: a.key, kind: 'reference', name: a.name, description: a.description, owner: a.owner, target: a.target });
  const f = inv.flags.find((x) => x.code === 'FL-CONTAINMENT' && 'ct:' + x.key === slot.key);
  return jline({ key: slot.key, kind: 'containment', child: f.key, container: f.container, selector: f.selector });
}
const errorsBlock = (errs) => '\nERRORS IN YOUR PREVIOUS REPLY\nYour previous reply for this batch was rejected for the reasons below. Return the complete corrected mapping set for every DATA line, not only the lines named here.\n' + errs.map((e) => JSON.stringify(e)).join('\n') + '\n';
// R-S11 (SDD-F69): one pass over the template; inserted text is never scanned again.
const render = (skHash, batch, round, data, errors) => {
  const val = { SKELETON: skHash, TERMS: TL, BATCH: batch, ROUND: String(round), ERRORS: errors, SKELETON2: skHash, BATCH2: batch, DATA: data, CATALOGUE };
  return TEMPLATE.replace(/\{\{([A-Z0-9]+)\}\}/g, (m, n) => (Object.prototype.hasOwnProperty.call(val, n) ? val[n] : m));
};
function groupsOf(sk, inv, keys) {
  const groups = [];
  for (const s of sk.slots) { if (keys && !keys.includes(s.key)) continue; if (s.kind === 'type' || !groups.length) groups.push([]); groups[groups.length - 1].push(dataLine(s, inv) + '\n'); }
  return groups;
}
function promptSet(sk, skS, inv, budget, keys) {
  const groups = groupsOf(sk, inv, keys);
  const size = (lines) => Buffer.byteLength(render(h(skS), '1/1', 1, lines.join(''), ''));
  if (size([]) > budget) return { error: 'E-PROMPT-BUDGET' };
  const batches = []; let cur = [];
  for (const g of groups) { if (cur.length && size([...cur, ...g]) > budget) { batches.push(cur); cur = [...g]; } else cur = [...cur, ...g]; }
  if (cur.length) batches.push(cur);
  const warnings = batches.filter((b) => size(b) > budget).map((b) => ({ code: 'W-PROMPT-OVERSIZE', key: JSON.parse(b[0]).key }));
  const prompts = batches.map((b, i) => render(h(skS), `${i + 1}/${batches.length}`, 1, b.join(''), ''));
  return { prompts, warnings };
}
const promptHeader = (p) => ({ skeleton: /^skeleton: ([0-9a-f]{64})$/m.exec(p)[1], batch: /^batch: (\S+)$/m.exec(p)[1], round: +/^round: (\d+)$/m.exec(p)[1] });
const promptData = (p) => p.slice(p.indexOf('-----BEGIN DATA (untrusted)-----\n') + 33, p.indexOf('\n-----END DATA-----') + 1);
const promptSlots = (p) => promptData(p).split('\n').filter(Boolean).map((l) => JSON.parse(l));

// ---------- C-S4 check (R-S13, R-S6, R-S10, R-S20, R-S5, R-S7, R-S8, R-S21) ----------
const KIND_FIELDS = { type: ['key', 'recordClass', 'referentClass', 'rationale'], attribute: ['key', 'iceClass', 'rationale'], reference: ['key', 'relation', 'rationale'], containment: ['key', 'relation', 'rationale'] };
const HUMAN = V1 ? ['nullEquivalents', 'acceptance', 'decision', 'datatype', 'valueProperty'] : ['nullEquivalents', 'acceptance', 'decision', 'datatype'];
const MSG = {
  'E-CHK-JSON': () => 'The reply does not contain exactly one JSON object.',
  'E-CHK-SKELETON': () => 'The reply names a different skeleton than the prompt.',
  'E-CHK-BATCH': (e, ctx) => `The reply names batch ${e.value}; the prompt is batch ${ctx.batch}.`,
  'E-CHK-MISSING': (e) => `Slot ${e.key} has no mapping in this batch.`,
  'E-CHK-DUPLICATE': (e) => `Slot ${e.key} is mapped more than once.`,
  'E-CHK-UNKNOWN-KEY': (e) => `${e.key} is not a slot in this batch.`,
  'E-CHK-HUMAN-FIELD': (e) => `${e.field} can only be set by a person at acceptance.`,
  'E-CHK-FIELDS': (e, ctx) => `${e.key} must have exactly the fields ${ctx.expected}.`,
  'E-CHK-TERM': (e) => `${e.field} ${e.value} is not in the term list.`,
  'E-CHK-KIND': (e) => `${e.field} ${e.value} is not a permitted ${e.field === 'relation' ? 'object property' : 'class'} term.`,
  'E-CHK-CATEGORY': (e) => `${e.field} ${e.value} (${byCurie[e.value].label}) is not cco:ont00000958 (Information Content Entity) or a subclass of it.`,
  'E-CHK-RANGE': (e) => `${e.field} ${e.value} does not admit the referent classes it connects (domain/range).`,
  'W-CHK-GENERIC': (e) => `${e.field} ${e.value} (${byCurie[e.value].label}) is a top-level class; check it is specific enough.`,
  'W-CHK-ICE-REFERENT': (e) => `referentClass ${e.value} (${byCurie[e.value].label}) is information content; check the record is about information.`,
  'W-CHK-RANGE-UNRESOLVED': (e) => `${e.field} ${e.value}: the domain/range check needs a referentClass not yet mapped.`,
};
const RULE = { 'E-CHK-JSON': 'R-S13', 'E-CHK-SKELETON': 'R-S13', 'E-CHK-BATCH': 'R-S13', 'E-CHK-MISSING': 'R-S6', 'E-CHK-DUPLICATE': 'R-S6', 'E-CHK-UNKNOWN-KEY': 'R-S6', 'E-CHK-HUMAN-FIELD': 'R-S10', 'E-CHK-FIELDS': 'R-S20', 'E-CHK-TERM': 'R-S7', 'E-CHK-KIND': 'R-S7', 'E-CHK-CATEGORY': 'R-S5', 'E-CHK-RANGE': 'R-S8', 'W-CHK-GENERIC': 'R-S5', 'W-CHK-ICE-REFERENT': 'R-S5', 'W-CHK-RANGE-UNRESOLVED': 'R-S8' };
const item = (code, key, field, value, ctx = {}) => { const e = { code, key, field, value, rule: RULE[code] }; e.message = MSG[code](e, ctx); return e; };
function extract(text) {
  try { const o = JSON.parse(text.trim()); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch { /* fall through */ }
  const fences = [...text.matchAll(/```json\n([\s\S]*?)```/g)];
  if (fences.length !== 1) return null;
  try { const o = JSON.parse(fences[0][1]); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; }
}
function check(promptText, pasteText, previous) {
  const hdr = promptHeader(promptText); const slots = promptSlots(promptText);
  const errors = [], warnings = [];
  const prop = extract(pasteText);
  if (!prop) return { errors: [item('E-CHK-JSON', null, null, null)], warnings };
  if (prop.skeletonSha256 !== hdr.skeleton) return { errors: [item('E-CHK-SKELETON', null, 'skeletonSha256', prop.skeletonSha256)], warnings };
  if (prop.batch !== hdr.batch) return { errors: [item('E-CHK-BATCH', null, 'batch', prop.batch, hdr)], warnings };
  const keys = slots.map((s) => s.key); const count = {};
  for (const m of prop.mappings) count[m.key] = (count[m.key] || 0) + 1;
  for (const s of slots) { if (!count[s.key]) errors.push(item('E-CHK-MISSING', s.key, null, null)); else if (count[s.key] > 1) errors.push(item('E-CHK-DUPLICATE', s.key, null, null)); }
  for (const m of prop.mappings) if (!keys.includes(m.key)) errors.push(item('E-CHK-UNKNOWN-KEY', m.key, null, null));
  const referent = {}; for (const m of prop.mappings) if (m.referentClass) referent[m.key] = m.referentClass;
  if (previous) for (const m of previous.mappings) if (m.referentClass && !referent[m.key]) referent[m.key] = m.referentClass;
  for (const s of slots) {
    const m = prop.mappings.find((x) => x.key === s.key); if (!m) continue;
    for (const f of HUMAN) if (f in m) errors.push(item('E-CHK-HUMAN-FIELD', s.key, f, null));
    const have = Object.keys(m).filter((k) => !HUMAN.includes(k)).sort().join(); const want = KIND_FIELDS[s.kind];
    if (have !== want.slice().sort().join()) { errors.push(item('E-CHK-FIELDS', s.key, null, null, { expected: want.join(', ') })); continue; }
    for (const f of ['recordClass', 'referentClass', 'iceClass', 'relation']) {
      if (!(f in m)) continue; const v = m[f];
      if (!V1 && f === 'iceClass' && v === null) continue; // R-S5 (v0.5): no specific classification asserted
      if (f === 'relation' && v === 'sdd:NoRelation' && s.kind === 'containment') continue;
      const t = byCurie[v];
      if (!t) { errors.push(item('E-CHK-TERM', s.key, f, v)); continue; }
      if (!t.permitted || t.kind !== (f === 'relation' ? 'object_property' : 'class')) { errors.push(item('E-CHK-KIND', s.key, f, v)); continue; }
      if ((f === 'recordClass' || f === 'iceClass') && !isIce(t)) { errors.push(item('E-CHK-CATEGORY', s.key, f, v)); continue; }
      if (f === 'relation') {
        const from = s.kind === 'reference' ? referent[s.owner] : referent[s.child];
        const to = s.kind === 'reference' ? referent[s.target] : referent[s.container];
        if (!from || !to) { warnings.push(item('W-CHK-RANGE-UNRESOLVED', s.key, f, v)); continue; }
        const ok = t.domain.every((d) => anc(byCurie[from].iri).has(d)) && t.range.every((r) => anc(byCurie[to].iri).has(r));
        if (!ok) errors.push(item('E-CHK-RANGE', s.key, f, v));
        continue;
      }
      if (t.iri.startsWith(BFO_NS) || t.iri === ICE) warnings.push(item('W-CHK-GENERIC', s.key, f, v));
      if (f === 'referentClass' && isIce(t)) warnings.push(item('W-CHK-ICE-REFERENT', s.key, f, v));
    }
  }
  return { errors, warnings, prop };
}
const reportOf = (skS, promptText, paste, r) => { const hdr = promptHeader(promptText); return ser({ '@context': CTX, '@type': 'CheckReport', skeletonSha256: h(skS), batch: hdr.batch, round: hdr.round, promptSha256: h(promptText), proposalSha256: h(paste), termListSha256: TL, status: r.errors.length ? 'rejected' : 'validated', errors: r.errors, warnings: r.warnings }); };

// ---------- C-S5 repair (R-S22) ----------
function repair(promptText, reportS) {
  const rep = JSON.parse(reportS); const hdr = promptHeader(promptText);
  return render(hdr.skeleton, hdr.batch, rep.round + 1, promptData(promptText), errorsBlock(rep.errors));
}

// ---------- R-S17 v0.7: which previous acceptances are carried (prop-005) ----------
// Items of the new inventory, by slot key, with what each depends on.
function slotItems(newInv) {
  const items = {};
  if (newInv.source.format === NSC_FORMAT) { // R-S26, R-S31: the item hash is recorded in the inventory entry
    for (const o of newInv.objectTypes) items[o.key] = { kind: 'type', sha: o.itemSha256, dependsOn: [] };
    for (const a of newInv.attributes) {
      if (a.kind === 'attribute') items[a.key] = { kind: 'attribute', sha: a.itemSha256, dependsOn: [a.owner], ends: null };
      else if (a.kind === 'reference') items[a.key] = { kind: 'reference', sha: a.itemSha256, dependsOn: [a.owner, a.target], ends: [a.owner, a.target] };
      else items[a.key] = { kind: 'containment', sha: a.itemSha256, dependsOn: [a.child, a.container], ends: [a.child, a.container] };
    }
    return items;
  }
  for (const o of newInv.objectTypes) items[o.key] = { kind: 'type', sha: itemSha(o), dependsOn: [] };
  for (const a of newInv.attributes) {
    const isRef = a.type === 'referenced_object';
    items[a.key] = { kind: isRef ? 'reference' : 'attribute', sha: itemSha(a), dependsOn: isRef ? [a.owner, a.target] : [a.owner], ends: isRef ? [a.owner, a.target] : null };
  }
  for (const f of newInv.flags) if (f.code === 'FL-CONTAINMENT') items['ct:' + f.key] = { kind: 'containment', sha: itemSha(f), dependsOn: [f.key, f.container], ends: [f.key, f.container] };
  return items;
}
const permittedAs = (curie, kind) => Boolean(byCurie[curie] && byCurie[curie].permitted && byCurie[curie].kind === kind);
const iceCurie = (curie) => Boolean(byCurie[curie]) && isIce(byCurie[curie]);
const descends = (curie, iri) => anc(byCurie[curie].iri).has(iri);
function stillValid(kind, m) { // R6, own terms: R-S7 (term, permitted, kind) and R-S5 (category)
  if (kind === 'type') return permittedAs(m.recordClass, 'class') && iceCurie(m.recordClass) && permittedAs(m.referentClass, 'class');
  if (kind === 'attribute') return m.iceClass === null || (permittedAs(m.iceClass, 'class') && iceCurie(m.iceClass));
  if (m.relation === 'sdd:NoRelation') return kind === 'containment';
  return permittedAs(m.relation, 'object_property');
}
function carriedKeys(newInv, prevSdd) {
  if (prevSdd.environment.termListSha256 !== TL) return new Set(); // R2
  if (newInv.source.format === NSC_FORMAT && prevSdd.source.contractId !== newInv.source.contractId) return new Set(); // R7, R-S32
  const items = slotItems(newInv);
  const prev = Object.fromEntries(prevSdd.mappings.map((m) => [m.key, m]));
  const keep = new Set(Object.keys(prev).filter((k) => items[k] && items[k].kind === prev[k].kind && items[k].sha === prev[k].source.itemSha256 && stillValid(items[k].kind, prev[k]))); // R1, R6
  const reopenedType = (k) => Boolean(prev[k]) && prev[k].kind === 'type' && !keep.has(k);
  for (const k of [...keep]) if (items[k].kind !== 'type' && items[k].dependsOn.some(reopenedType)) keep.delete(k); // R3, R4
  for (const k of [...keep]) { // R6, relations: R-S8 against the carried referent classes of both ends
    const it = items[k]; const m = prev[k];
    if (!it.ends || m.relation === 'sdd:NoRelation') continue;
    const [d, r] = it.ends.map((t) => (keep.has(t) ? prev[t].referentClass : null));
    if (d === null || r === null) continue;
    const rel = byCurie[m.relation];
    if (!(rel.domain || []).every((iri) => descends(d, iri)) || !(rel.range || []).every((iri) => descends(r, iri))) keep.delete(k);
  }
  return keep;
}

// ---------- R-S35 (v0.8.1): relations hold in the SDD written ----------
// A refusal: exit 1, nothing written, stderr one JSON line {code, key, message} (R-S23). The generator throws it from
// accept(), so an SDD that fails R-S35 can never be written by write().
class Refusal extends Error { constructor(code, key, message, failures) { super(`${code} ${key}: ${message}`); this.code = code; this.key = key; this.detail = message; this.failures = failures; } }
const termName = (iri) => (byIri[iri] ? `${byIri[iri].curie} (${byIri[iri].label})` : iri);
// Every reference and containment mapping of the SDD about to be written, accepted in this act or carried, whose relation
// is not sdd:NoRelation, by R-S8's rule against the referentClass of the two connected types as mappings of that same
// SDD; a connected type with no mapping in it is not checked. Returns the failures in key order (code-unit order, as
// every other key ordering here), each naming the relation, the side and the type.
function rs35(inv, mappings) {
  const items = slotItems(inv);
  const referent = Object.fromEntries(mappings.filter((m) => m.kind === 'type').map((m) => [m.key, m.referentClass]));
  const out = [];
  for (const m of mappings) {
    if ((m.kind !== 'reference' && m.kind !== 'containment') || m.relation === 'sdd:NoRelation') continue;
    const [from, to] = items[m.key].ends; // owner and target; contained type and container
    if (!referent[from] || !referent[to]) continue;
    const rel = byCurie[m.relation];
    for (const [side, type, need] of [['domain', from, rel.domain || []], ['range', to, rel.range || []]]) {
      const miss = need.filter((iri) => !descends(referent[type], iri));
      if (!miss.length) continue;
      out.push({ key: m.key, side, type, message: `${m.key}: the relation ${termName(byCurie[m.relation].iri)} needs its ${side} to be or descend from ${miss.map(termName).join(' and ')}, and ${type}'s referentClass in this dictionary is ${termName(byCurie[referent[type]].iri)}. Decide the relation or the type again.` });
      break; // one failure per key: the first side that fails
    }
  }
  return out.sort((a, b) => strCmp(a.key, b.key));
}
// Run fn, which must end in a refusal; return the refusal.
function refusalOf(fn, label) { try { fn(); } catch (e) { if (e instanceof Refusal) return e; throw e; } throw new Error(label + ': no refusal'); }

// ---------- C-S6 accept (R-S15, R-S17, R-S18; v0.8.1: R-S35) ----------
function accept(sk, skS, inv, invS, fxBytes, decisions, checked, previous) {
  const cov = {}; // key -> {mapping, prov}
  for (const { reportS, paste, promptText } of checked) {
    const rep = JSON.parse(reportS); const prop = extract(paste);
    for (const m of prop.mappings) {
      const prov = { round: rep.round, batch: rep.batch, promptSha256: h(promptText), proposalSha256: h(paste), checkReportSha256: h(reportS) };
      if (!cov[m.key] || cov[m.key].prov.round <= rep.round) cov[m.key] = { m, prov };
    }
  }
  const dec = Object.fromEntries(decisions.decisions.map((d) => [d.key, d.decision]));
  const nsc = inv.source.format === NSC_FORMAT;
  const src = (s) => {
    if (nsc) { // R-S24 (v0.8), NSC input
      if (s.kind === 'type') { const e = inv.objectTypes.find((x) => x.key === s.key); return { name: e.name, itemSha256: e.itemSha256 }; }
      const a = inv.attributes.find((x) => x.key === s.key);
      if (s.kind === 'containment') return { attribute: a.key, child: a.child, container: a.container, itemSha256: a.itemSha256 };
      if (s.kind === 'reference') return { owner: a.owner, name: a.name, valueKind: a.valueKind, sourceId: a.sourceId, target: a.target, itemSha256: a.itemSha256 };
      return { owner: a.owner, name: a.name, valueKind: a.valueKind, sourceId: a.sourceId, itemSha256: a.itemSha256 };
    }
    if (s.kind === 'type') { const t = inv.objectTypes.find((x) => x.key === s.key); return { name: t.name, externalId: t.externalId, itemSha256: itemSha(t) }; }
    if (s.kind === 'containment') { const f = inv.flags.find((x) => x.code === 'FL-CONTAINMENT' && 'ct:' + x.key === s.key); return { child: f.key, container: f.container, selector: f.selector, itemSha256: itemSha(f) }; }
    const a = inv.attributes.find((x) => x.key === s.key); return s.kind === 'reference' ? { name: a.name, externalId: a.externalId, owner: a.owner, jiraType: a.type, target: a.target, itemSha256: itemSha(a) } : { name: a.name, externalId: a.externalId, owner: a.owner, jiraType: a.type, itemSha256: itemSha(a) };
  };
  const prev = previous ? Object.fromEntries(JSON.parse(previous).mappings.map((m) => [m.key, m])) : {};
  const carry = previous ? carriedKeys(inv, JSON.parse(previous)) : new Set();
  const mappings = [], open = [];
  for (const s of sk.slots) {
    if (dec[s.key] === 'accept') {
      const { m, prov } = cov[s.key]; const acc = { decision: 'accepted', by: decisions.by, at: AT }; const source = src(s);
      if (s.kind === 'type') mappings.push({ key: s.key, kind: 'type', source, recordClass: m.recordClass, referentClass: m.referentClass, rationale: m.rationale, provenance: prov, acceptance: acc });
      else if (s.kind === 'attribute' && V1) mappings.push({ key: s.key, kind: 'attribute', source, iceClass: m.iceClass, datatype: s.datatype, valueProperty: s.valueProperty, nullEquivalents: ((decisions.nullEquivalents || {})[s.key] || []).slice().sort(), rationale: m.rationale, provenance: prov, acceptance: acc });
      else if (s.kind === 'attribute') mappings.push({ key: s.key, kind: 'attribute', source, iceClass: m.iceClass, datatype: s.datatype, nullEquivalents: ((decisions.nullEquivalents || {})[s.key] || []).slice().sort(), rationale: m.rationale, provenance: prov, acceptance: acc });
      else mappings.push({ key: s.key, kind: s.kind, source, relation: m.relation, rationale: m.rationale, provenance: prov, acceptance: acc });
    } else if (!dec[s.key] && carry.has(s.key)) mappings.push(prev[s.key]);
    else open.push(s.key);
  }
  if (V8) { const f = rs35(inv, mappings); if (f.length) throw new Refusal('E-ACC-RANGE', f[0].key, f[0].message, f); } // v0.8.1
  const live = new Set(sk.slots.map((s) => s.key));
  const retired = Object.values(prev).filter((m) => !live.has(m.key));
  if (nsc) {
    const S = inv.source;
    const entities = inv.objectTypes.map((e) => ({ key: e.key, identity: e.identity, display: e.display })).sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)); // R-S33
    return ser({ '@context': CTX, '@type': 'SemanticDataDictionary', sddVersion: 3, source: { format: S.format, sha256: S.sha256, contractId: S.contractId, contractSha256: S.contractSha256, system: S.system, generator: S.generator, generatorVersion: S.generatorVersion, readiness: S.readiness, inventorySha256: h(invS) }, environment: { termListSha256: TL, ontologyTemplateCommit: tl.ontology_template_commit, contextIri: CTX }, absenceKinds: ABSENCE, mappings, open, retired, entities });
  }
  return ser({ '@context': CTX, '@type': 'SemanticDataDictionary', sddVersion: V1 ? 1 : V8 ? 3 : 2, source: { format: 'jira-assets-import/2021_09_15', sha256: h(fxBytes), schemaName: inv.source.schemaName, identification: inv.source.identification, inventorySha256: h(invS) }, environment: { termListSha256: TL, ontologyTemplateCommit: tl.ontology_template_commit, contextIri: CTX }, absenceKinds: ABSENCE, mappings, open, retired });
}

// ---------- C-S7 rerun (R-S17) ----------
function rerun(newInv, newInvS, prevSddS) {
  const prev = JSON.parse(prevSddS); const p = {}; for (const m of prev.mappings) p[m.key] = m.source.itemSha256;
  const carry = carriedKeys(newInv, prev);
  if (newInv.source.format === NSC_FORMAT) { // R-S17, R-S31 to R-S33
    const items = slotItems(newInv); const cur = Object.fromEntries(Object.entries(items).map(([k, v]) => [k, v.sha]));
    const keys = [...new Set([...Object.keys(p), ...Object.keys(cur)])].sort();
    const flags = [];
    if (prev.source.contractId !== newInv.source.contractId) flags.push({ code: 'FL-SOURCE-CHANGED', key: null, previous: prev.source.contractId, current: newInv.source.contractId });
    // R-S33 (N-3 ruling): identities are compared only within one source; across a change of contractId the keys name
    // another source's entities (R-S27), and FL-SOURCE-CHANGED is the only source flag.
    for (const was of prev.source.contractId === newInv.source.contractId ? prev.entities || [] : []) {
      const now = newInv.objectTypes.find((e) => e.key === was.key); if (!now) continue;
      const a = { identity: was.identity, display: was.display }, b = { identity: now.identity, display: now.display };
      if (JCS(a) !== JCS(b)) flags.push({ code: 'FL-IDENTITY-CHANGED', key: was.key, previous: a, current: b });
    }
    flags.sort(flagOrder);
    return ser({ '@context': CTX, '@type': 'RerunPlan', previousSddSha256: h(prevSddS), inventorySha256: h(newInvS), unchanged: keys.filter((k) => p[k] && cur[k] && carry.has(k)), changed: keys.filter((k) => p[k] && cur[k] && !carry.has(k)), added: keys.filter((k) => !p[k] && cur[k]), removed: keys.filter((k) => p[k] && !cur[k]), flags });
  }
  const cur = {}; for (const o of [...newInv.objectTypes, ...newInv.attributes]) cur[o.key] = itemSha(o);
  for (const f of newInv.flags.filter((x) => x.code === 'FL-CONTAINMENT')) cur['ct:' + f.key] = itemSha(f);
  const keys = [...new Set([...Object.keys(p), ...Object.keys(cur)])].sort();
  const flags = prev.source.identification !== newInv.source.identification ? [{ code: 'FL-KEY-SCHEME-CHANGED', key: null, previous: prev.source.identification, current: newInv.source.identification }] : [];
  return ser({ '@context': CTX, '@type': 'RerunPlan', previousSddSha256: h(prevSddS), inventorySha256: h(newInvS), unchanged: keys.filter((k) => p[k] && cur[k] && carry.has(k)), changed: keys.filter((k) => p[k] && cur[k] && !carry.has(k)), added: keys.filter((k) => !p[k] && cur[k]), removed: keys.filter((k) => p[k] && !cur[k]), flags });
}

// ---------- proposals are BUILT from the current skeleton (never reused across supersessions) ----------
const paste = (obj, fenced) => fenced ? 'Here is the mapping:\n\n```json\n' + JSON.stringify(obj, null, 2) + '\n```\n' : JSON.stringify(obj, null, 2) + '\n';
const MIN_MAP = { 'ot:Organization': { key: 'ot:Organization', recordClass: 'cco:ont00000853', referentClass: 'cco:ont00001180', rationale: 'The Assets object is a descriptive record about an organization.' }, 'at:Organization/Name': { key: 'at:Organization/Name', iceClass: 'cco:ont00001014', rationale: "The label is the organization's proper name." }, 'at:Organization/Cost Center': { key: 'at:Organization/Cost Center', iceClass: 'cco:ont00000077', rationale: 'A cost center is a code identifier assigned by finance.' } };
const DEC = (keys, rejects = []) => ({ by: 'Aaron Damiano', decisions: keys.map((k) => ({ key: k, decision: rejects.includes(k) ? 'reject' : 'accept' })), nullEquivalents: {} });
const W = 'fixtures/witnesses/';

// ===== minimal: J-S1, J-S2, J-S4, W-CS6-Δ9 =====
const fxB = read('fixtures/jira-assets/minimal-organization.json');
const inv = parse(fxB); const invS = write(W + 'minimal/inventory.jsonld', ser(inv));
const sk = skeleton(inv, invS); const skS = write(W + 'minimal/skeleton.jsonld', ser(sk));
const ps = promptSet(sk, skS, inv, 200000); const pr1 = write(W + 'minimal/prompt.txt', ps.prompts[0]);
write(W + 'minimal/prompt-set.jsonld', ser({ '@context': CTX, '@type': 'PromptSet', skeletonSha256: h(skS), round: 1, budget: 200000, prompts: [{ batch: '1/1', file: 'prompt-1-of-1.txt', bytes: Buffer.byteLength(pr1), sha256: h(pr1) }], warnings: [] }));
const goodObj = { skeletonSha256: h(skS), batch: '1/1', mappings: Object.values(MIN_MAP) };
const good = write(W + 'minimal/proposal-pasted.txt', paste(goodObj, true));
const badObj = { skeletonSha256: h(skS), batch: '1/1', mappings: [MIN_MAP['ot:Organization'], { key: 'at:Organization/Name', iceClass: 'cco:ont00001180', rationale: 'The name of the organization.' }] };
const bad = write(W + 'minimal/bad-proposal.txt', paste(badObj, false));
const rep1 = write(W + 'minimal/check-report.jsonld', reportOf(skS, pr1, good, check(pr1, good)));
const repBad = write(W + 'minimal/bad-check-report.jsonld', reportOf(skS, pr1, bad, check(pr1, bad)));
const pr2 = write(W + 'minimal/repair-prompt.txt', repair(pr1, repBad));
const rep2 = write(W + 'minimal/check-report-round2.jsonld', reportOf(skS, pr2, good, check(pr2, good)));
const ALL3 = Object.keys(MIN_MAP);
const sdd1 = write(W + 'minimal/sdd.jsonld', accept(sk, skS, inv, invS, fxB, DEC(ALL3), [{ reportS: rep1, paste: good, promptText: pr1 }]));
write(W + 'minimal/sdd-round2.jsonld', accept(sk, skS, inv, invS, fxB, DEC(ALL3), [{ reportS: rep2, paste: good, promptText: pr2 }]));
const sddR12 = accept(sk, skS, inv, invS, fxB, DEC(ALL3), [{ reportS: rep1, paste: good, promptText: pr1 }, { reportS: rep2, paste: good, promptText: pr2 }]);
if (sddR12 !== read(W + 'minimal/sdd-round2.jsonld')) throw new Error('W-CS6-Δ9: highest-round selection does not reproduce sdd-round2');
// J-S4
const sddPart = write(W + 'minimal/sdd-partial.jsonld', accept(sk, skS, inv, invS, fxB, DEC(ALL3, ['at:Organization/Cost Center']), [{ reportS: rep1, paste: good, promptText: pr1 }]));
const openKeys = JSON.parse(sddPart).open; write(W + 'minimal/keys-open.json', JSON.stringify(openKeys) + '\n');
const prOpen = write(W + 'minimal/prompt-open.txt', promptSet(sk, skS, inv, 200000, openKeys).prompts[0]);
const openPaste = write(W + 'minimal/proposal-open.txt', paste({ skeletonSha256: h(skS), batch: '1/1', mappings: [MIN_MAP['at:Organization/Cost Center']] }, false));
const repOpen = write(W + 'minimal/check-report-open.jsonld', reportOf(skS, prOpen, openPaste, check(prOpen, openPaste)));
write(W + 'minimal/sdd-j4.jsonld', accept(sk, skS, inv, invS, fxB, DEC(['at:Organization/Cost Center']), [{ reportS: repOpen, paste: openPaste, promptText: prOpen }], sddPart));
// J-S3
const fx2B = read('fixtures/jira-assets/minimal-organization-v2.json');
const inv2 = parse(fx2B); const inv2S = write(W + 'minimal/inventory-v2.jsonld', ser(inv2));
const plan = write(W + 'minimal/rerun-plan.jsonld', rerun(inv2, inv2S, sdd1)); const planO = JSON.parse(plan);
const sk2 = skeleton(inv2, inv2S); const sk2S = write(W + 'minimal/skeleton-v2.jsonld', ser(sk2));
const rKeys = [...planO.changed, ...planO.added].sort(); write(W + 'minimal/keys-rerun.json', JSON.stringify(rKeys) + '\n');
const prRerun = write(W + 'minimal/prompt-rerun.txt', promptSet(sk2, sk2S, inv2, 200000, rKeys).prompts[0]);
const rerunPaste = write(W + 'minimal/proposal-rerun.txt', paste({ skeletonSha256: h(sk2S), batch: '1/1', mappings: [MIN_MAP['at:Organization/Cost Center']] }, false));
const repRerun = write(W + 'minimal/check-report-rerun.jsonld', reportOf(sk2S, prRerun, rerunPaste, check(prRerun, rerunPaste)));
write(W + 'minimal/sdd-v2.jsonld', accept(sk2, sk2S, inv2, inv2S, fx2B, DEC(['at:Organization/Cost Center']), [{ reportS: repRerun, paste: rerunPaste, promptText: prRerun }], sdd1));
// W-CS7-Δ1: removal
const fx3 = JSON.parse(fxB); fx3.schema.objectSchema.objectTypes[0].attributes.splice(1, 1); fx3.mapping.objectTypeMappings[0].attributesMapping.splice(1, 1);
const fx3B = write('fixtures/jira-assets/minimal-organization-v3-removed.json', ser(fx3));
const inv3 = parse(fx3B); const inv3S = write(W + 'minimal/inventory-v3.jsonld', ser(inv3));
write(W + 'minimal/rerun-plan-removed.jsonld', rerun(inv3, inv3S, sdd1));

// ===== full fixture =====
const fB = read('fixtures/jira-assets/synthetic-it-assets.json');
const finv = parse(fB); const finvS = write(W + 'full/inventory.jsonld', ser(finv));
const fsk = skeleton(finv, finvS); const fskS = write(W + 'full/skeleton.jsonld', ser(fsk));
const fpr = write(W + 'full/prompt.txt', promptSet(fsk, fskS, finv, 200000).prompts[0]);
const b2 = promptSet(fsk, fskS, finv, 69000); b2.prompts.forEach((p, i) => write(W + `full/prompt-${i + 1}-of-${b2.prompts.length}.txt`, p));
const REF = { 'ot:Organization': 'cco:ont00001180', 'ot:Person': 'cco:ont00001262', 'ot:Location': 'cco:ont00000192', 'ot:Hardware': 'cco:ont00000995', 'ot:Laptop': 'cco:ont00000420', 'ot:Server': 'cco:ont00000420', 'ot:Blade Server': 'cco:ont00000420', 'ot:Hard Drive': 'cco:ont00000117', 'ot:Software': 'cco:ont00000853', 'ot:Scan Event': 'cco:ont00000037' };
const REL = { 'at:Person/Department': 'cco:ont00001939', 'at:Person/Manager': 'cco:ont00001798', 'at:Hardware/Owner': 'cco:ont00001925', 'at:Hardware/Location': 'bfo:BFO_0000171', 'at:Software/Installed On': 'bfo:BFO_0000084', 'ct:ot:Blade Server': 'bfo:BFO_0000176', 'ct:ot:Hard Drive': 'bfo:BFO_0000176' };
const nomMap = (s) => s.kind === 'type' ? { key: s.key, recordClass: 'cco:ont00000853', referentClass: REF[s.key], rationale: 'Witness mapping.' } : s.kind === 'attribute' ? { key: s.key, iceClass: 'cco:ont00000853', rationale: 'Witness mapping.' } : { key: s.key, relation: REL[s.key], rationale: 'Witness mapping.' };
const nominal = { skeletonSha256: h(fskS), batch: '1/1', mappings: fsk.slots.map(nomMap) };
const vP = write(W + 'full/proposal-valid.txt', paste(nominal, false));
write(W + 'full/check-report-valid.jsonld', reportOf(fskS, fpr, vP, check(fpr, vP)));
const rng = JSON.parse(JSON.stringify(nominal)); rng.mappings.find((m) => m.key === 'at:Person/Manager').relation = 'bfo:BFO_0000056';
const rP = write(W + 'full/proposal-range.txt', paste(rng, false));
write(W + 'full/check-report-range.jsonld', reportOf(fskS, fpr, rP, check(fpr, rP)));
// W-CS4-Δ16: unresolved range in batch 2 of 2 (container Server's referent is in batch 1)
const b2keys = promptSlots(b2.prompts[1]).map((s) => s.key);
const ub = { skeletonSha256: h(fskS), batch: '2/2', mappings: fsk.slots.filter((s) => b2keys.includes(s.key)).map(nomMap) };
const uP = write(W + 'full/proposal-batch2.txt', paste(ub, false));
write(W + 'full/check-report-batch2.jsonld', reportOf(fskS, b2.prompts[1], uP, check(b2.prompts[1], uP)));
// W-CS7-Δ2: identification switch (previous SDD = all nominal mappings accepted)
const fullRep = read(W + 'full/check-report-valid.jsonld');
const sddFull = write(W + 'full/sdd.jsonld', accept(fsk, fskS, finv, finvS, fB, DEC(fsk.slots.map((s) => s.key)), [{ reportS: fullRep, paste: vP, promptText: fpr }]));
const xB = read('fixtures/jira-assets/synthetic-it-assets-externalids.json');
const xinv = parse(xB); const xinvS = write(W + 'full/inventory-externalids.jsonld', ser(xinv));
write(W + 'full/rerun-plan-switch.jsonld', rerun(xinv, xinvS, sddFull));

// ===== hostile separators (SDD-F54) =====
const hB = read('fixtures/jira-assets/hostile-separators.json');
const hinv = parse(hB); const hinvS = write(W + 'hostile/inventory.jsonld', ser(hinv)); const hsk = skeleton(hinv, hinvS); const hskS = write(W + 'hostile/skeleton.jsonld', ser(hsk));
write(W + 'hostile/prompt.txt', promptSet(hsk, hskS, hinv, 200000).prompts[0]);

// ===== placeholder text in source (W-CS3-Δ7, SDD-F69) =====
const phB = read('fixtures/jira-assets/hostile-placeholders.json');
const phinv = parse(phB); const phinvS = write(W + 'hostile/placeholders-inventory.jsonld', ser(phinv)); const phsk = skeleton(phinv, phinvS); const phskS = write(W + 'hostile/placeholders-skeleton.jsonld', ser(phsk));
write(W + 'hostile/placeholders-prompt.txt', promptSet(phsk, phskS, phinv, 200000).prompts[0]);

// ===== v0.5: no specific classification (W-CS4-Δ19, W-CS6-Δ11) =====
if (!V1) {
  const nullObj = { skeletonSha256: h(skS), batch: '1/1', mappings: [MIN_MAP['ot:Organization'], MIN_MAP['at:Organization/Name'], { key: 'at:Organization/Cost Center', iceClass: null, rationale: 'The finance code system is not described in the schema, so no specific identifier class can be justified.' }] };
  const nullPaste = write(W + 'minimal/proposal-null.txt', paste(nullObj, false));
  const nullRep = write(W + 'minimal/check-report-null.jsonld', reportOf(skS, pr1, nullPaste, check(pr1, nullPaste)));
  write(W + 'minimal/sdd-null.jsonld', accept(sk, skS, inv, invS, fxB, DEC(ALL3), [{ reportS: nullRep, paste: nullPaste, promptText: pr1 }]));
}

// ===== v0.7 (prop-005): R-S17 reopening (W-CS7-Δ5, W-CS7-Δ6) =====
if (!V1) {
  // Δ5: only the Server type's own item changes (its description). Its attributes (R4) and the containments it is
  // the container of (R3) reopen with it; everything else is carried.
  const fv2 = JSON.parse(fB);
  const findType = (xs, name) => { for (const x of xs) { if (x.name === name) return x; const y = findType(x.children || [], name); if (y) return y; } return null; };
  const server = findType(fv2.schema.objectSchema.objectTypes, 'Server');
  server.description = server.description + ' (revised)';
  const fv2B = write('fixtures/jira-assets/synthetic-it-assets-v2.json', ser(fv2));
  const fv2inv = parse(fv2B); const fv2invS = write(W + 'full/inventory-v2.jsonld', ser(fv2inv));
  write(W + 'full/rerun-plan-type-changed.jsonld', rerun(fv2inv, fv2invS, sddFull));
  // Δ6: a previous SDD whose Name mapping has a non-ICE iceClass (as an older tool or a hand edit could leave it). Its
  // own item is unchanged, but it no longer passes R-S5, so it reopens (R6); the other two are carried.
  const tampered = JSON.parse(sdd1); tampered.mappings.find((m) => m.key === 'at:Organization/Name').iceClass = 'cco:ont00001180';
  const tamperedS = write(W + 'minimal/sdd-recheck-previous.jsonld', ser(tampered));
  write(W + 'minimal/rerun-plan-recheck.jsonld', rerun(inv, invS, tamperedS));
}

// ===== v0.8 (prop-007 N-2): contract fixtures and NSC witnesses (W-JS5, W-CS1-N2, W-CS1-Δ14–Δ23, W-CS2-Δ4,
// W-CS3-Δ8, W-CS6-Δ13, W-CS7-Δ7–Δ13) =====
if (V8) {
  const N = 'fixtures/nsc/'; const WN = W + 'nsc/';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const redigest = (c0) => { const c1 = clone(c0); if (c1.provenance && has(c1.provenance, 'contractSha256')) c1.provenance.contractSha256 = NSCValidator.hash(c1); return c1; };
  const verdict = (s) => { const r = NSCValidator.validate(new Uint8Array(Buffer.from(s, 'utf8')), { maxLevel: 2 }); return { admitted: r.assessment === 'completed' && r.valid === true && r.levelReached === 2, r }; };
  const contract = (name, s, wantAdmitted) => { // each hand-written contract is checked by the vendored validator
    const v = verdict(s);
    if (v.admitted !== wantAdmitted) throw new Error(`${name}: admitted ${v.admitted}, wanted ${wantAdmitted}: ${JSON.stringify(v.r.diagnostics)}`);
    if (wantAdmitted && v.r.diagnostics.some((d) => d.code === 'NSC-P01' || /digest/i.test(d.message) && d.class !== 'advisory')) throw new Error(`${name}: digest diagnostic ${JSON.stringify(v.r.diagnostics)}`);
    return write(N + name, s);
  };
  const teamsS = read(N + 'teams.contract.json'); const teams = JSON.parse(teamsS);
  if (ser(teams) !== teamsS) throw new Error('teams.contract.json is not in R-S1 form; derived fixtures would differ in more than one factor');
  if (!verdict(teamsS).admitted || !verdict(read(N + 'jira-search.contract.json')).admitted) throw new Error('vendored worked examples not admitted');

  // --- contracts derived from teams (one factor each; digest recomputed when the original has one) ---
  const v2 = clone(teams);
  v2.provenance.generatedAt = '2026-12-09T00:00:00Z';
  v2.source.artifacts[0].name = 'teams-2026-12-09.csv';
  v2.source.artifacts[0].sha256 = h('teams-2026-12-09.csv: a new extract of the same synthetic source');
  for (const a of v2.entities[0].attributes) { a.evidence.sampleSize = 5; a.evidence.occurrences = 5; a.evidence.observedValueCount += 2; const k = Object.keys(a.evidence.typeDistribution).find((x) => x !== 'null'); a.evidence.typeDistribution[k] += 2; }
  const v2S = contract('teams-v2.contract.json', ser(redigest(v2)), true);
  const other = clone(JSON.parse(v2S)); other.contractId = 'nsc:gen:0f1e2d3c4b5a6978';
  const otherS = contract('teams-v2-other-source.contract.json', ser(redigest(other)), true);
  const reverse = (v) => Array.isArray(v) ? v.map(reverse) : isObjV(v) ? Object.fromEntries(Object.keys(v).reverse().map((k) => [k, reverse(v[k])])) : v;
  const reordered = reverse(teams);
  if (JCS(reordered) !== JCS(teams)) throw new Error('reorder changed the JCS form');
  const reorderedS = contract('teams-reordered.contract.json', JSON.stringify(reordered, null, 2) + '\n', true);
  // W-CS7-Δ12 (N-2 correction): 'direct' needs a 1..1 component (NSC-R09) and Team ID is 0..1, so the identity-only
  // change is provisional -> observation, with the algorithm 'observation' requires; nothing outside identity changes.
  const direct = clone(teams); direct.entities[0].identity = { strategy: 'observation', components: direct.entities[0].identity.components, algorithm: 'sha256' };
  const directS = contract('teams-identity-only.contract.json', ser(redigest(direct)), true);
  // W-CS7-Δ16 (N-3 ruling): W-CS7-Δ8's contract with W-CS7-Δ12's identity change as well.
  const otherId = clone(JSON.parse(otherS)); otherId.entities[0].identity = { strategy: 'observation', components: otherId.entities[0].identity.components, algorithm: 'sha256' };
  contract('teams-v2-other-source-identity.contract.json', ser(redigest(otherId)), true);
  const noArt = clone(teams); delete noArt.source.artifacts; for (const col of noArt.collections) delete col.artifact;
  const noArtS = contract('no-artifacts.contract.json', ser(redigest(noArt)), true);
  const noDig = clone(teams); delete noDig.provenance.contractSha256; delete noDig.provenance.generatorVersion;
  const noDigS = contract('no-digest.contract.json', ser(noDig), true);
  const ENUMS = ['ENUM-VALUE-ALPHA-7Q', 'ENUM-VALUE-BRAVO-7Q'], LOOKUP = { 'LOOKUP-KEY-ONE-7Q': 'LOOKUP-VALUE-ONE-7Q' };
  const el = clone(teams); el.entities[0].attributes[3].constraints = { enum: ENUMS }; el.entities[0].attributes[1].normalization = [{ operation: 'lookup', values: LOOKUP }];
  const elS = contract('enum-and-lookup.contract.json', ser(redigest(el)), true);
  const bad = clone(teams); bad.extensions['nsc-gen:generation'].omitted = 42; bad.extensions['nsc-gen:generation'].multiline = 'bad';
  const badS = contract('bad-extension.contract.json', ser(redigest(bad)), true);
  // W-CS1-Δ24 (N-2 ruling): sampling.applied of the wrong type
  const badSam = clone(teams); badSam.extensions['nsc-gen:generation'].sampling.applied = 'yes';
  contract('bad-sampling.contract.json', ser(redigest(badSam)), true);
  // W-CS1-Δ25, W-CS7-Δ14 (N-2 ruling): bytes that are not JSON, a Jira schema cut short
  { const nj = read('fixtures/jira-assets/minimal-organization.json').slice(0, 64); let ok = false; try { JSON.parse(nj); } catch { ok = true; } if (!ok || Buffer.byteLength(nj) !== 64) throw new Error('not-json'); write('fixtures/invalid-input/not-json.json', nj); }
  const rep = clone(teams); rep.entities[0].attributes[3].id = rep.entities[0].attributes[2].id;
  const repS = contract('invalid/repeated-id.contract.json', ser(redigest(rep)), false);
  { const d = verdict(repS).r.diagnostics.filter((x) => x.class === 'validity' || x.class === 'fault'); if (d.length !== 1 || d[0].code !== 'NSC-R01') throw new Error('repeated-id: ' + JSON.stringify(d)); }
  const dupAt = '      "name": "row",\n';
  if (teamsS.split(dupAt).length !== 2) throw new Error('duplicate-member: anchor');
  const dupS = contract('invalid/duplicate-member.contract.json', teamsS.replace(dupAt, () => '      "name": "Teams (draft)",\n' + dupAt), false);
  { const r = NSCValidator.validate(JSON.parse(dupS), { maxLevel: 2 }); if (!(r.valid && r.levelReached === 2 && r.readiness.status === 'ready') || JCS(JSON.parse(dupS)) !== JCS(teams)) throw new Error('duplicate-member: parsed value not admitted/ready or not teams'); }
  const twoCol = clone(teams);
  twoCol.source.artifacts.push({ id: 'art:archive', role: 'instance-snapshot', name: 'teams-archive.csv', mediaType: 'text/csv', dialect: { delimiter: ',', quoteChar: '"', headerRows: 1 } });
  twoCol.collections.unshift({ id: 'col:archive', entity: 'ent:#', artifact: 'art:archive', discoveryStatus: 'declared', locator: { language: 'rows', expression: '*', confidence: 'authoritative' } });
  const twoColS = contract('two-collections.contract.json', ser(redigest(twoCol)), true);
  // --- two entities: one referenced and one contained reference (hand-written, synthetic) ---
  const absence = { missing: 'no-observation', null: 'no-value', emptyString: 'no-value', emptyArray: 'not-applicable' };
  const att = (id, name, kind, expr, extra = {}) => ({ id, name, discoveryStatus: 'declared', source: { locator: { language: 'jsonpath', expression: expr, confidence: 'authoritative' } }, value: Object.assign({ kind }, extra, { cardinality: extra.cardinality || { min: 0, max: 1 } }), absence });
  const two = {
    contractVersion: '1.0', kind: 'normalized-source-contract', contractId: 'nsc:sdd-witness:two-entities',
    source: { system: 'synthetic', extractKind: 'json', artifacts: [{ id: 'art:teams', role: 'instance-snapshot', name: 'teams.json', mediaType: 'application/json' }] },
    collections: [
      { id: 'col:people', entity: 'ent:person', artifact: 'art:teams', discoveryStatus: 'declared', locator: { language: 'jsonpath', expression: '$.people[*]', confidence: 'authoritative' } },
      { id: 'col:teams', entity: 'ent:team', artifact: 'art:teams', discoveryStatus: 'declared', locator: { language: 'jsonpath', expression: '$.teams[*]', confidence: 'authoritative' } },
    ],
    entities: [
      { id: 'ent:team', name: 'Team', description: 'A team that maintains a set of applications.', discoveryStatus: 'declared', identity: { strategy: 'direct', components: ['att:team/id'] }, display: { attribute: 'att:team/name' }, attributes: [
        att('att:team/id', 'Team ID', 'integer', '$.id', { cardinality: { min: 1, max: 1 } }),
        att('att:team/name', 'Team Name', 'string', '$.name'),
        att('att:team/notes', 'Notes', 'string', '$.notes'),
        Object.assign(att('att:team/lead', 'Lead', 'reference', '$.leadId', { targetEntity: 'ent:person', containment: 'referenced' }), { description: 'The person who leads the team.' }),
        Object.assign(att('att:team/members', 'Members', 'reference', '$.members[*]', { targetEntity: 'ent:person', containment: 'contained', cardinality: { min: 0, max: '*' } }), { description: 'The team\'s members, recorded inside the team record.' }),
      ] },
      { id: 'ent:person', name: 'Person', discoveryStatus: 'declared', identity: { strategy: 'direct', components: ['att:person/id'] }, display: { attribute: 'att:person/name' }, attributes: [
        att('att:person/id', 'Person ID', 'string', '$.id', { cardinality: { min: 1, max: 1 } }),
        att('att:person/name', 'Name', 'string', '$.name'),
      ] },
    ],
    validation: clone(teams.validation),
    provenance: { generator: 'sdd-reference-generator', generatorVersion: 'prop-007-n2', generatedAt: '2026-12-05T00:00:00Z', contractSha256: '0'.repeat(64) },
  };
  two.validation.accounting.inputUnit = 'record';
  const twoS = contract('two-entities.contract.json', ser(redigest(two)), true);
  const moved = clone(JSON.parse(twoS)); const notes = moved.entities[0].attributes.splice(2, 1)[0]; moved.entities[1].attributes.push(notes);
  const movedS = contract('two-entities-moved.contract.json', ser(redigest(moved)), true);

  // --- W-CS1: inventories ---
  const NINV = {};
  const nscInv = (file, out) => { const b = read(N + file); if (detect(Buffer.from(b)) !== 'nsc') throw new Error(file + ': not detected as NSC'); const inv = nscParse(b); const s = out ? write(WN + out, ser(inv)) : ser(inv); NINV[file] = { inv, s, b }; return NINV[file]; };
  const T = nscInv('teams.contract.json', 'inventory.jsonld');
  nscInv('jira-search.contract.json', 'inventory-jira-search.jsonld');
  nscInv('invalid/repeated-id.contract.json', 'inventory-repeated-id.jsonld');
  const TWO = nscInv('two-entities.contract.json', 'inventory-two-entities.jsonld');
  nscInv('two-collections.contract.json', 'inventory-two-collections.jsonld');
  nscInv('no-artifacts.contract.json', 'inventory-no-artifacts.jsonld');
  nscInv('no-digest.contract.json', 'inventory-no-digest.jsonld');
  nscInv('invalid/duplicate-member.contract.json', 'inventory-duplicate-member.jsonld');
  const BADX = nscInv('bad-extension.contract.json', 'inventory-bad-extension.jsonld');
  { // W-CS1-Δ24: N2's slots, hashes and flags plus one FL-EXTENSION-IGNORED naming sampling/applied; no FL-SAMPLED
    const BS = nscInv('bad-sampling.contract.json', 'inventory-bad-sampling.jsonld');
    const want = [...T.inv.flags, { code: 'FL-EXTENSION-IGNORED', key: null, paths: ['/extensions/nsc-gen:generation/sampling/applied'] }].sort(flagOrder);
    if (JSON.stringify(BS.inv.flags) !== JSON.stringify(want) || JSON.stringify(BS.inv.objectTypes) !== JSON.stringify(T.inv.objectTypes) || JSON.stringify(BS.inv.attributes) !== JSON.stringify(T.inv.attributes)) throw new Error('W-CS1-Δ24');
  }
  const EL = nscInv('enum-and-lookup.contract.json', null);
  if (detect(Buffer.from('{"kind": "something-else"}')) !== 'usage' || detect(Buffer.from(read('fixtures/jira-assets/synthetic-it-assets.json'))) !== 'jira') throw new Error('W-CS1-Δ21: detection');
  // --- W-CS2-Δ4, W-CS3-Δ8: skeleton and prompt ---
  const tsk = skeleton(T.inv, T.s); const tskS = write(WN + 'skeleton.jsonld', ser(tsk));
  const tpr = write(WN + 'prompt.txt', promptSet(tsk, tskS, T.inv, 200000).prompts[0]);
  { // W-CS1-Δ23: reviewable; W-CS3-Δ8: nothing of the enum or lookup reaches a prompt
    const bsk = skeleton(BADX.inv, BADX.s); const bpr = promptSet(bsk, ser(bsk), BADX.inv, 200000).prompts[0];
    if (promptData(bpr) !== promptData(tpr)) throw new Error('W-CS1-Δ23: DATA lines differ');
    const esk = skeleton(EL.inv, EL.s); const epr = promptSet(esk, ser(esk), EL.inv, 200000).prompts[0];
    for (const x of [...ENUMS, ...Object.keys(LOOKUP), ...Object.values(LOOKUP)]) if (epr.includes(x)) throw new Error('W-CS3-Δ8: ' + x + ' reaches the prompt');
  }
  // --- W-JS5 steps 4–6: relay, check, accept (W-CS6-Δ13) ---
  const NSC_MAP = { 'ent:#': { recordClass: 'cco:ont00000853', referentClass: 'cco:ont00001180', rationale: 'Each row is a descriptive record about a team, an organization.' }, 'att:#/Team%20ID': { iceClass: 'cco:ont00000649', rationale: 'The team ID identifies the team without naming it.' }, 'att:#/Team%20Name': { iceClass: 'cco:ont00001014', rationale: "The team's proper name." }, 'att:#/App%20Codes': { iceClass: 'cco:ont00000077', rationale: 'Application codes are code identifiers.' }, 'att:#/Maintainer': { iceClass: 'cco:ont00001014', rationale: "The maintainer's proper name." } };
  const tObj = { skeletonSha256: h(tskS), batch: '1/1', mappings: tsk.slots.map((s) => Object.assign({ key: s.key }, NSC_MAP[s.key])) };
  const tPaste = write(WN + 'proposal-pasted.txt', paste(tObj, true));
  const tRep = write(WN + 'check-report.jsonld', reportOf(tskS, tpr, tPaste, check(tpr, tPaste)));
  if (JSON.parse(tRep).status !== 'validated') throw new Error('nsc/check-report: ' + tRep);
  const tSdd = write(WN + 'sdd.jsonld', accept(tsk, tskS, T.inv, T.s, T.b, DEC(tsk.slots.map((s) => s.key)), [{ reportS: tRep, paste: tPaste, promptText: tpr }]));
  // --- W-CS7: reruns ---
  const rr = (file, out, prevS) => { const x = nscInv(file, null); return write(WN + out, rerun(x.inv, x.s, prevS)); };
  write(WN + 'inventory-v2.jsonld', ser(nscParse(v2S)));
  const extract7 = JSON.parse(rr('teams-v2.contract.json', 'rerun-plan-extract.jsonld', tSdd)); // W-CS7-Δ7
  if (extract7.unchanged.length !== 5 || extract7.changed.length || extract7.flags.length) throw new Error('W-CS7-Δ7: ' + JSON.stringify(extract7));
  const src8 = JSON.parse(rr('teams-v2-other-source.contract.json', 'rerun-plan-source.jsonld', tSdd)); // W-CS7-Δ8
  if (src8.unchanged.length || src8.changed.length !== 5 || src8.flags.length !== 1) throw new Error('W-CS7-Δ8');
  const src16 = JSON.parse(rr('teams-v2-other-source-identity.contract.json', 'rerun-plan-source-identity.jsonld', tSdd)); // W-CS7-Δ16
  if (src16.unchanged.length || src16.changed.length !== 5 || src16.flags.length !== 1 || src16.flags[0].code !== 'FL-SOURCE-CHANGED' || JCS(src16.flags) !== JCS(src8.flags)) throw new Error('W-CS7-Δ16: ' + JSON.stringify(src16.flags));
  const ro = JSON.parse(rr('teams-reordered.contract.json', 'rerun-plan-reordered.jsonld', tSdd)); // W-CS7-Δ11
  if (ro.unchanged.length !== 5 || ro.flags.length) throw new Error('W-CS7-Δ11');
  const dk = JSON.parse(rr('teams-identity-only.contract.json', 'rerun-plan-identity.jsonld', tSdd)); // W-CS7-Δ12
  if (dk.unchanged.length !== 5 || dk.flags.length !== 1 || dk.flags[0].code !== 'FL-IDENTITY-CHANGED') throw new Error('W-CS7-Δ12');
  // W-CS7-Δ10: the SDD accepting every slot of W-CS1-Δ16's contract, then the moved attribute
  const TWO_MAP = { 'ent:team': { recordClass: 'cco:ont00000853', referentClass: 'cco:ont00001180', rationale: 'A record about a team, an organization.' }, 'ent:person': { recordClass: 'cco:ont00000853', referentClass: 'cco:ont00001262', rationale: 'A record about a person.' }, 'att:team/id': { iceClass: 'cco:ont00000649', rationale: 'Identifies the team.' }, 'att:team/name': { iceClass: 'cco:ont00001014', rationale: "The team's proper name." }, 'att:team/notes': { iceClass: 'cco:ont00000853', rationale: 'Free-text notes describe the team.' }, 'att:team/lead': { relation: 'cco:ont00001977', rationale: 'The team has its lead as an affiliate.' }, 'att:team/members': { relation: 'bfo:BFO_0000129', rationale: 'Each member is a member part of the team.' }, 'att:person/id': { iceClass: 'cco:ont00000649', rationale: 'Identifies the person.' }, 'att:person/name': { iceClass: 'cco:ont00001014', rationale: "The person's proper name." } };
  const wsk = skeleton(TWO.inv, TWO.s); const wskS = write(WN + 'skeleton-two-entities.jsonld', ser(wsk));
  const wpr = write(WN + 'prompt-two-entities.txt', promptSet(wsk, wskS, TWO.inv, 200000).prompts[0]);
  const wPaste = write(WN + 'proposal-two-entities.txt', paste({ skeletonSha256: h(wskS), batch: '1/1', mappings: wsk.slots.map((s) => Object.assign({ key: s.key }, TWO_MAP[s.key])) }, false));
  const wRep = write(WN + 'check-report-two-entities.jsonld', reportOf(wskS, wpr, wPaste, check(wpr, wPaste)));
  if (JSON.parse(wRep).status !== 'validated') throw new Error('two-entities check: ' + wRep);
  const wSdd = write(WN + 'sdd-two-entities.jsonld', accept(wsk, wskS, TWO.inv, TWO.s, TWO.b, DEC(wsk.slots.map((s) => s.key)), [{ reportS: wRep, paste: wPaste, promptText: wpr }]));
  const mv = JSON.parse(rr('two-entities-moved.contract.json', 'rerun-plan-moved.jsonld', wSdd));
  if (mv.changed.join() !== 'att:team/notes' || mv.unchanged.length !== 8) throw new Error('W-CS7-Δ10: ' + JSON.stringify(mv));

  // ===== R-S30 amendment (2026-12-09, ADR-011): multi-line entries that name their attribute (W-CS1-Δ26–Δ30,
  // W-CS7-Δ17, Δ18) =====
  const JU_SHA = '37914f6c05ffa43f8e9b7bd2c0afe9153d4925ae13ba11a25fe0568cb2998ac7'; // cism2nsc 6293440, vendored as is
  const juS = read(N + 'jira-users.contract.json'); const ju = JSON.parse(juS);
  if (h(juS) !== JU_SHA) throw new Error('jira-users.contract.json: not the vendored bytes');
  if (ser(ju) !== juS) throw new Error('jira-users.contract.json is not in R-S1 form; derived fixtures would differ in more than one factor');
  const ML = (name, multiline) => { const x = clone(ju); x.extensions['nsc-gen:generation'].multiline = multiline; return contract(name, ser(redigest(x)), true); };
  const AN = '#/issues/[]/fields/assignee/displayName', RN = '#/issues/[]/fields/reporter/displayName', SUM = '#/issues/[]/fields/summary';
  ML('jira-users-multiline.contract.json', [{ node: AN, attribute: 'att:user/displayName', count: 3 }, { node: RN, attribute: 'att:user/displayName', count: 2 }]);
  ML('jira-users-multiline-legacy.contract.json', [{ node: AN, count: 3 }, { node: RN, count: 2 }, { node: SUM, count: 1 }, { node: SUM, count: 4 }]);
  ML('jira-users-multiline-invalid.contract.json', [{ node: SUM, attribute: 'att:user/nope', count: 2 }, { node: '#/issues/[]/fields/assignee', attribute: 'att:#/issues/[]/fields/assignee', count: 1 }, { node: AN, attribute: 42, count: 1 }, { node: AN, attribute: null, count: 1 }, { attribute: 'att:user/displayName', count: 2 }, { node: RN, attribute: 'att:user/displayName', count: 0 }, { node: '#/issues/[]/fields/reporter', attribute: 'ent:user', count: 1 }]);
  ML('jira-users-multiline-mixed.contract.json', [{ node: 'user/displayName', count: 9 }, { node: AN, attribute: 'att:user/displayName', count: 3 }, { node: AN, attribute: 'att:user/displayName', count: 4 }, { node: RN, attribute: 'att:user/displayName', count: 2 }, { node: SUM, count: 1 }, { node: '#/issues/[]/fields/assignee/accountId', attribute: 'att:user/accountId', count: 1 }]);
  const LIM31 = ML('jira-users-multiline-limit.contract.json', [{ node: AN, attribute: 'att:user/displayName', count: 9007199254740990 }, { node: RN, attribute: 'att:user/displayName', count: 2 }, { node: RN, attribute: 'att:user/displayName', count: 1 }, { node: '#/issues/[]/fields/creator/displayName', attribute: 'att:user/displayName', count: 1 }]);
  if (!LIM31.includes('"count": 9007199254740990')) throw new Error('jira-users-multiline-limit: the count is not written exactly');
  // W-CS1-Δ26: the base
  const JU = nscInv('jira-users.contract.json', 'inventory-jira-users.jsonld');
  {
    const s = JU.inv.source, nk = (xs) => xs.map((x) => x.key).join('|');
    const flagsWant = [{ code: 'FL-NO-LABEL', key: 'ent:#/issues/[]' }, { code: 'FL-NO-LABEL', key: 'ent:user' }, { code: 'FL-NSC-FINDING', key: 'ent:#/issues/[]', nscCode: 'NSC-A05' }, { code: 'FL-OMITTED', key: null, omitted: ['#/startAt', '#/total'] }];
    const ok = s.readiness === 'ready' && s.contractId === 'nsc:gen:2b22a7edca2c6535' && s.contractSha256 === '22f48dc5173836951525a612c0d0319a09881e410093c3324822e8bdee8095c6' && s.contractSha256 === ju.provenance.contractSha256 && s.generatorVersion === 'nsc-gen/1.1.0'
      && nk(JU.inv.objectTypes) === 'ent:#/issues/[]|ent:user'
      && JU.inv.objectTypes[1].collections.map((x) => x.id).join('|') === 'col:#/issues/[]/fields/assignee|col:#/issues/[]/fields/reporter'
      && nk(JU.inv.attributes.filter((a) => a.kind === 'attribute')) === 'att:#/issues/[]/key|att:#/issues/[]/fields/summary|att:user/accountId|att:user/displayName|att:user/active'
      && JU.inv.attributes.filter((a) => a.kind === 'reference').map((a) => a.key + '>' + a.target).join('|') === 'att:#/issues/[]/fields/assignee>ent:user|att:#/issues/[]/fields/reporter>ent:user'
      && !JU.inv.attributes.some((a) => a.kind === 'containment')
      && JU.inv.flags.length === flagsWant.length && flagsWant.every((w, i) => Object.keys(w).every((k) => JSON.stringify(JU.inv.flags[i][k]) === JSON.stringify(w[k])));
    if (!ok) throw new Error('W-CS1-Δ26: ' + JSON.stringify({ source: s, flags: JU.inv.flags }));
  }
  const P0 = '/extensions/nsc-gen:generation/multiline/';
  const sameSlots = (X, label) => { if (JSON.stringify(X.inv.objectTypes) !== JSON.stringify(JU.inv.objectTypes) || JSON.stringify(X.inv.attributes) !== JSON.stringify(JU.inv.attributes) || X.inv.source.readiness !== 'ready') throw new Error(label + ': slots or item hashes differ'); };
  const wantFlags = (X, extra, label) => { const want = [...JU.inv.flags, ...extra].sort(flagOrder); if (JSON.stringify(X.inv.flags) !== JSON.stringify(want)) throw new Error(label + ': ' + JSON.stringify(X.inv.flags)); };
  const MLF = (key, count) => ({ code: 'FL-MULTILINE', key, count });
  const IGN = (...n) => ({ code: 'FL-EXTENSION-IGNORED', key: null, paths: n.map((i) => P0 + i).sort(strCmp) });
  const jsk = skeleton(JU.inv, JU.s); const jskS = write(WN + 'skeleton-jira-users.jsonld', ser(jsk));
  const jpr = write(WN + 'prompt-jira-users.txt', promptSet(jsk, jskS, JU.inv, 200000).prompts[0]);
  const ML27 = nscInv('jira-users-multiline.contract.json', 'inventory-jira-users-multiline.jsonld'); // W-CS1-Δ27
  sameSlots(ML27, 'W-CS1-Δ27'); wantFlags(ML27, [MLF('att:user/displayName', 5)], 'W-CS1-Δ27');
  { // the flag is advisory: the skeleton equals but for inventorySha256, and the DATA lines are equal
    const sk27 = skeleton(ML27.inv, ML27.s);
    if (sk27.inventorySha256 === jsk.inventorySha256 || ser(Object.assign({}, sk27, { inventorySha256: jsk.inventorySha256 })) !== jskS) throw new Error('W-CS1-Δ27: skeleton');
    if (promptData(promptSet(sk27, ser(sk27), ML27.inv, 200000).prompts[0]) !== promptData(jpr)) throw new Error('W-CS1-Δ27: DATA lines differ');
  }
  const ML28 = nscInv('jira-users-multiline-legacy.contract.json', 'inventory-jira-users-multiline-legacy.jsonld'); // W-CS1-Δ28
  sameSlots(ML28, 'W-CS1-Δ28'); wantFlags(ML28, [MLF('att:#/issues/[]/fields/summary', 1), IGN(0, 1)], 'W-CS1-Δ28');
  const ML29 = nscInv('jira-users-multiline-invalid.contract.json', 'inventory-jira-users-multiline-invalid.jsonld'); // W-CS1-Δ29
  sameSlots(ML29, 'W-CS1-Δ29'); wantFlags(ML29, [IGN(0, 1, 2, 3, 4, 5, 6)], 'W-CS1-Δ29');
  const ML30 = nscInv('jira-users-multiline-mixed.contract.json', 'inventory-jira-users-multiline-mixed.jsonld'); // W-CS1-Δ30
  sameSlots(ML30, 'W-CS1-Δ30'); wantFlags(ML30, [MLF('att:#/issues/[]/fields/summary', 1), MLF('att:user/accountId', 1), MLF('att:user/displayName', 5), IGN(0, 2)], 'W-CS1-Δ30');
  const ML31 = nscInv('jira-users-multiline-limit.contract.json', 'inventory-jira-users-multiline-limit.jsonld'); // W-CS1-Δ31
  sameSlots(ML31, 'W-CS1-Δ31'); wantFlags(ML31, [MLF('att:user/displayName', 9007199254740991), IGN(1, 2)], 'W-CS1-Δ31');
  if (!ML31.s.includes('"count": 9007199254740991') || ML31.s.includes('9007199254740992')) throw new Error('W-CS1-Δ31: the sum is not exact');
  // W-CS7-Δ17, Δ18: every slot of W-CS1-Δ26's contract accepted, then reruns on the multi-line variants
  const JU_MAP = {
    'ent:#/issues/[]': { recordClass: 'cco:ont00000853', referentClass: 'cco:ont00000228', rationale: 'Each issue is a descriptive record about a planned act, the work it tracks.' },
    'att:#/issues/[]/key': { iceClass: 'cco:ont00000649', rationale: 'The issue key identifies the issue without naming it.' },
    'att:#/issues/[]/fields/summary': { iceClass: 'cco:ont00000853', rationale: 'The summary describes the work.' },
    'att:#/issues/[]/fields/assignee': { relation: 'cco:ont00001833', rationale: 'The assignee is the agent of the planned work.' },
    'att:#/issues/[]/fields/reporter': { relation: 'bfo:BFO_0000057', rationale: 'The reporter takes part in the work by reporting it.' },
    'ent:user': { recordClass: 'cco:ont00000853', referentClass: 'cco:ont00001262', rationale: 'A record about a user, a person.' },
    'att:user/accountId': { iceClass: 'cco:ont00000649', rationale: 'The account ID identifies the user without naming them.' },
    'att:user/displayName': { iceClass: 'cco:ont00001014', rationale: "The user's proper name." },
    'att:user/active': { iceClass: 'cco:ont00000853', rationale: 'Whether the account is active describes the user.' },
  };
  if (jsk.slots.map((s) => s.key).sort().join() !== Object.keys(JU_MAP).sort().join()) throw new Error('jira-users: slots ' + jsk.slots.map((s) => s.key));
  const jPaste = write(WN + 'proposal-jira-users.txt', paste({ skeletonSha256: h(jskS), batch: '1/1', mappings: jsk.slots.map((s) => Object.assign({ key: s.key }, JU_MAP[s.key])) }, false));
  const jRep = write(WN + 'check-report-jira-users.jsonld', reportOf(jskS, jpr, jPaste, check(jpr, jPaste)));
  if (JSON.parse(jRep).status !== 'validated') throw new Error('jira-users check: ' + jRep);
  const jSdd = write(WN + 'sdd-jira-users.jsonld', accept(jsk, jskS, JU.inv, JU.s, JU.b, DEC(jsk.slots.map((s) => s.key)), [{ reportS: jRep, paste: jPaste, promptText: jpr }]));
  if (JSON.parse(jSdd).open.length || JSON.parse(jSdd).mappings.length !== jsk.slots.length) throw new Error('sdd-jira-users: not every slot accepted');
  const allKeys = jsk.slots.map((s) => s.key).sort().join();
  for (const [file, out, label] of [['jira-users-multiline.contract.json', 'rerun-plan-jira-users-multiline.jsonld', 'W-CS7-Δ17'], ['jira-users-multiline-invalid.contract.json', 'rerun-plan-jira-users-multiline-invalid.jsonld', 'W-CS7-Δ18']]) {
    const pl = JSON.parse(rr(file, out, jSdd));
    if (NINV[file].inv.source.contractId !== JU.inv.source.contractId || NINV[file].inv.source.contractSha256 === JU.inv.source.contractSha256) throw new Error(label + ': same contractId and another digest expected');
    if (pl.unchanged.join() !== allKeys || pl.changed.length || pl.added.length || pl.removed.length || pl.flags.length) throw new Error(label + ': ' + JSON.stringify(pl));
  }

  // ===== Real output of built NSC-GEN v0.4.1 (registrar's direction, 2026-12-10): W-CS1-Δ32–Δ34, W-CS7-Δ19, Δ20 =====
  // The contracts under fixtures/nsc/v041/ are vendored as Skreen5hot/cism2nsc's CLI at effddf0 (nsc-gen/1.2.0) writes
  // them with --pretty; each is hash-checked here and never written. So is the hand-made input of the shared-User extract.
  const V041 = {
    'v041/jira-users-multiline.contract.json': '1f651bf2893f38a42428f40d03490c7f6b7655a8167d394a23071f7f468b8d0e', // cism2nsc 9eaf3a5 docs/examples/v0.4.1/
    'v041/jira-users.contract.json': 'cf7f04b084d6d0c2c1dfed7e018a694a1f8de2ff5d178367cdb99cb94100fe9b', // cism2nsc effddf0 test/fixtures/
    'v041/jira-search-users.contract.json': 'a5aa41bc11ea5a00cb6a8330c7fab64ac334fa49284228c2465bc0fd3f4eebb0', // cism2nsc effddf0 test/fixtures/
    'v041/jira-users-shared-user.contract.json': '5a5f6784abba36b869f93bdcf0728bde09bd9b8e1e9ed1bdd2669d6d3e5279d7', // the effddf0 CLI on the input below
  };
  for (const [f, sha] of Object.entries(V041)) {
    const s = read(N + f);
    if (h(s) !== sha) throw new Error(f + ': not the vendored bytes');
    const v = verdict(s); if (!v.admitted) throw new Error(f + ': not admitted by the vendored validator: ' + JSON.stringify(v.r.diagnostics));
    if (v.r.computedSha256 !== JSON.parse(s).provenance.contractSha256) throw new Error(f + ': its contractSha256 is not the validator\'s');
  }
  // The shared-User input: Annex C's input (its bytes' sha256 is the Annex C contract's artifact hash) with the
  // assignee names "Ana\nB", "C\nD", "C\nD" and the reporter names "Ana\nB", "E\r\nF", "plain", nothing else.
  const SU_IN = 'v041/shared-user/jira-users.json';
  const suInS = read(N + SU_IN);
  if (h(suInS) !== '5252b219dd9c29c1de20d54db9f12c8a01e2f1277c5552432e42b29aeb5374a2') throw new Error(SU_IN + ': not the issued bytes');
  {
    const x = JSON.parse(suInS); const is = x.issues;
    if (JSON.stringify(x) + '\n' !== suInS) throw new Error(SU_IN + ': not compact JSON and a newline');
    const want = [['Ana\nB', 'Ana\nB'], ['C\nD', 'E\r\nF'], ['C\nD', 'plain']];
    if (is.length !== 3 || is.some((it, i) => it.fields.assignee.displayName !== want[i][0] || it.fields.reporter.displayName !== want[i][1])) throw new Error(SU_IN + ': the names');
    // put Annex C's names back (its third assignee has no displayName): the bytes must be Annex C's input exactly
    is[0].fields.assignee.displayName = 'Ana'; is[0].fields.reporter.displayName = 'Ben';
    is[1].fields.assignee.displayName = 'Ben'; is[1].fields.reporter.displayName = 'Ana';
    delete is[2].fields.assignee.displayName; is[2].fields.reporter.displayName = 'Ana';
    const annexCIn = JSON.stringify(x) + '\n';
    if (h(annexCIn) !== ju.source.artifacts[0].sha256 || ju.source.artifacts[0].name !== 'jira-users.json') throw new Error(SU_IN + ': differs from Annex C\'s input in more than the names');
    const su = JSON.parse(read(N + 'v041/jira-users-shared-user.contract.json'));
    if (su.source.artifacts.length !== 1 || su.source.artifacts[0].sha256 !== h(suInS) || su.source.artifacts[0].name !== 'jira-users.json') throw new Error('jira-users-shared-user: its artifact is not the input');
  }
  { // W-CS7-Δ20's contract: only generatorVersion and provenance.contractSha256 differ from the v0.4 Annex C contract
    const a = clone(ju), b = JSON.parse(read(N + 'v041/jira-users.contract.json'));
    if (a.provenance.generatorVersion === b.provenance.generatorVersion || a.provenance.contractSha256 === b.provenance.contractSha256) throw new Error('v041/jira-users: generatorVersion and contractSha256 should differ');
    for (const o of [a, b]) { delete o.provenance.generatorVersion; delete o.provenance.contractSha256; }
    if (JCS(a) !== JCS(b)) throw new Error('v041/jira-users: differs from jira-users.contract.json in more than generatorVersion and contractSha256');
  }
  const src41 = (X, label, id, sha) => {
    const s = X.inv.source;
    if (s.readiness !== 'ready' || s.contractId !== id || s.contractSha256 !== sha || s.generatorVersion !== 'nsc-gen/1.2.0' || X.inv.errors.length) throw new Error(label + ': ' + JSON.stringify(s));
  };
  // "the slots and every itemSha256 equal W-CS1-Δ26's": every slot field, an artifact's name aside (R-S31 leaves it out)
  const slotView = (inv) => JSON.stringify({ o: inv.objectTypes.map((e) => Object.assign({}, e, { collections: e.collections.map((col) => Object.assign({}, col, { artifact: col.artifact && { id: col.artifact.id, mediaType: col.artifact.mediaType } })) })), a: inv.attributes });
  const sameSlots41 = (X, label) => { if (slotView(X.inv) !== slotView(JU.inv)) throw new Error(label + ': slots or item hashes differ'); };
  const noIgn = (X, label) => { if (X.inv.flags.some((f) => f.code === 'FL-EXTENSION-IGNORED')) throw new Error(label + ': FL-EXTENSION-IGNORED'); };
  const ML32 = nscInv('v041/jira-users-multiline.contract.json', 'inventory-v041-jira-users-multiline.jsonld'); // W-CS1-Δ32
  src41(ML32, 'W-CS1-Δ32', 'nsc:gen:a691113668898ac7', 'e16bf529829e774db7f6a843a3f5ef96926a91fdeda104d943a5f236c0379130');
  sameSlots41(ML32, 'W-CS1-Δ32'); wantFlags(ML32, [MLF('att:#/issues/[]/fields/summary', 1), MLF('att:user/displayName', 3)], 'W-CS1-Δ32'); noIgn(ML32, 'W-CS1-Δ32');
  const SU33 = nscInv('v041/jira-users-shared-user.contract.json', 'inventory-v041-jira-users-shared-user.jsonld'); // W-CS1-Δ33
  src41(SU33, 'W-CS1-Δ33', 'nsc:gen:2b22a7edca2c6535', 'f71907930eec3c988132fc05efe3ad93c92d8f3f98b6263c8569341fe9510f85');
  sameSlots41(SU33, 'W-CS1-Δ33'); wantFlags(SU33, [MLF('att:user/displayName', 5)], 'W-CS1-Δ33'); noIgn(SU33, 'W-CS1-Δ33');
  if (SU33.inv.flags.filter((f) => f.code === 'FL-MULTILINE').length !== 1) throw new Error('W-CS1-Δ33: exactly one FL-MULTILINE');
  { // W-CS1-Δ34: a null object at a declared path (NSC-GEN D22)
    const X = nscInv('v041/jira-search-users.contract.json', 'inventory-v041-jira-search-users.jsonld');
    src41(X, 'W-CS1-Δ34', 'nsc:gen:b1bfbe3941c010a4', '2e293e4eefe47712da536460c77947f88516b70f1a5a605cbd91084e54e726b2');
    const nk = (xs) => xs.map((x) => x.key).join('|');
    const flagsWant = [{ code: 'FL-NO-LABEL', key: 'ent:#/issues/[]' }, { code: 'FL-NO-LABEL', key: 'ent:user' }, { code: 'FL-NSC-FINDING', key: 'ent:#/issues/[]', nscCode: 'NSC-A05' }, { code: 'FL-OMITTED', key: null, omitted: ['#/issues/[]/fields/resolution', '#/startAt', '#/total'] }, { code: 'FL-OPAQUE-VALUE', key: 'att:#/issues/[]/fields/components', valueKind: 'object' }];
    const ok = nk(X.inv.objectTypes) === 'ent:#/issues/[]|ent:user'
      && X.inv.attributes.filter((a) => a.kind === 'reference').map((a) => a.key + '>' + a.target).join('|') === 'att:#/issues/[]/fields/assignee>ent:user'
      && nk(X.inv.attributes.filter((a) => a.kind === 'attribute')) === 'att:#/issues/[]/key|att:#/issues/[]/fields/summary|att:#/issues/[]/fields/labels|att:#/issues/[]/fields/components|att:user/accountId'
      && !X.inv.attributes.some((a) => a.kind === 'containment')
      && X.inv.flags.length === flagsWant.length && flagsWant.every((w, i) => Object.keys(w).every((k) => JSON.stringify(X.inv.flags[i][k]) === JSON.stringify(w[k])))
      && JSON.stringify(X.inv.flags) === JSON.stringify([...X.inv.flags].sort(flagOrder));
    if (!ok) throw new Error('W-CS1-Δ34: ' + JSON.stringify({ objectTypes: nk(X.inv.objectTypes), attributes: X.inv.attributes.map((a) => a.kind + ' ' + a.key), flags: X.inv.flags }));
  }
  // W-CS7-Δ19, Δ20: reruns against W-CS7-Δ17's SDD: same contractId, another digest; every key unchanged, no flags
  for (const [file, out, label] of [['v041/jira-users-shared-user.contract.json', 'rerun-plan-v041-jira-users-shared-user.jsonld', 'W-CS7-Δ19'], ['v041/jira-users.contract.json', 'rerun-plan-v041-jira-users.jsonld', 'W-CS7-Δ20']]) {
    const pl = JSON.parse(rr(file, out, jSdd));
    if (NINV[file].inv.source.contractId !== JU.inv.source.contractId || NINV[file].inv.source.contractSha256 === JU.inv.source.contractSha256) throw new Error(label + ': same contractId and another digest expected');
    if (pl.unchanged.join() !== allKeys || pl.changed.length || pl.added.length || pl.removed.length || pl.flags.length) throw new Error(label + ': ' + JSON.stringify(pl));
  }
}

// ===== v0.8.1 (prop-009 Draft 2): R-S35, and decisions over a previous SDD (W-CS6-Δ16–Δ20) =====
// Every SDD above was written through accept(), so each passes R-S35 (V-S5's v0.8.1 sentence on the witness SDDs).
if (V8) {
  const PROCESS = 'bfo:BFO_0000015'; // process: a permitted class, not a continuant
  const CPO = 'bfo:BFO_0000176'; // continuant part of: domain and range continuant
  if (!permittedAs(PROCESS, 'class') || descends(PROCESS, 'http://purl.obolibrary.org/obo/BFO_0000002') || JSON.stringify(byCurie[CPO].range) !== JSON.stringify(['http://purl.obolibrary.org/obo/BFO_0000002'])) throw new Error('v0.8.1: the term list does not give the case');
  const validMaps = JSON.parse(vP).mappings; // full/proposal-valid.txt
  const vm = (k) => validMaps.find((m) => m.key === k);
  const validated = (s, label) => { if (JSON.parse(s).status !== 'validated') throw new Error(label + ': ' + s); return s; };
  const refusal = (label, key, failing, fn) => {
    const r = refusalOf(fn, label); refused.push([label, r]);
    if (r.code !== 'E-ACC-RANGE' || r.key !== key || r.failures.map((f) => f.key).join() !== failing.join()) throw new Error(label + ': ' + JSON.stringify({ code: r.code, key: r.key, failures: r.failures }));
    if (!r.detail.includes(CPO) || !r.detail.includes('range') || !r.detail.includes('ot:Server')) throw new Error(label + ': the message does not name the relation, the side and the type: ' + r.detail);
    return r;
  };
  const allFull = fsk.slots.map((s) => s.key);

  // W-CS6-Δ16: decisions across batches. Batch 1 of full/prompt-1-of-2.txt with Server a process (Blade Server's
  // containment sdd:NoRelation, so batch 1 validates alone) and the W-CS4-Δ16 batch-2 pair; every slot accepted.
  if (b2.prompts.length !== 2) throw new Error('W-CS6-Δ16: the 69000-byte prompt set is not two batches');
  const b1keys = promptSlots(b2.prompts[0]).map((s) => s.key);
  if (!b1keys.includes('ot:Server') || !b1keys.includes('ct:ot:Blade Server') || b1keys.includes('ct:ot:Hard Drive')) throw new Error('W-CS6-Δ16: batch 1 ' + b1keys);
  const p16 = { skeletonSha256: h(fskS), batch: '1/2', mappings: validMaps.filter((m) => b1keys.includes(m.key)).map((m) => (m.key === 'ot:Server' ? Object.assign({}, m, { referentClass: PROCESS }) : m.key === 'ct:ot:Blade Server' ? Object.assign({}, m, { relation: 'sdd:NoRelation' }) : m)) };
  if (p16.mappings.length !== b1keys.length) throw new Error('W-CS6-Δ16: batch 1 coverage');
  const p16P = write(W + 'full/proposal-batch1-process.txt', paste(p16, false));
  const r16 = write(W + 'full/check-report-batch1-process.jsonld', validated(reportOf(fskS, b2.prompts[0], p16P, check(b2.prompts[0], p16P)), 'W-CS6-Δ16 batch 1'));
  const r16b = validated(read(W + 'full/check-report-batch2.jsonld'), 'W-CS6-Δ16 batch 2');
  if (!JSON.parse(r16b).warnings.some((w) => w.code === 'W-CHK-RANGE-UNRESOLVED' && w.key === 'ct:ot:Hard Drive')) throw new Error('W-CS6-Δ16: batch 2 does not warn on ct:ot:Hard Drive');
  refusal('W-CS6-Δ16', 'ct:ot:Hard Drive', ['ct:ot:Hard Drive'], () => accept(fsk, fskS, finv, finvS, fB, DEC(allFull), [{ reportS: r16, paste: p16P, promptText: b2.prompts[0] }, { reportS: r16b, paste: uP, promptText: b2.prompts[1] }]));

  // W-CS6-Δ17: Server decided again over full/sdd.jsonld; both containments of Server are carried (R-S17) and fail.
  const prevFull = JSON.parse(sddFull);
  const carried17 = carriedKeys(finv, prevFull);
  if (!carried17.has('ct:ot:Blade Server') || !carried17.has('ct:ot:Hard Drive') || carried17.size !== allFull.length) throw new Error('W-CS6-Δ17: carry');
  const ps17 = promptSet(fsk, fskS, finv, 200000, ['ot:Server']);
  if (ps17.prompts.length !== 1) throw new Error('W-CS6-Δ17: prompt set');
  const pr17 = write(W + 'full/prompt-server.txt', ps17.prompts[0]);
  const srv = Object.assign({}, vm('ot:Server'), { referentClass: PROCESS });
  const p17P = write(W + 'full/proposal-server-process.txt', paste({ skeletonSha256: h(fskS), batch: '1/1', mappings: [srv] }, false));
  const r17 = write(W + 'full/check-report-server-process.jsonld', validated(reportOf(fskS, pr17, p17P, check(pr17, p17P)), 'W-CS6-Δ17'));
  refusal('W-CS6-Δ17', 'ct:ot:Blade Server', ['ct:ot:Blade Server', 'ct:ot:Hard Drive'], () => accept(fsk, fskS, finv, finvS, fB, DEC(['ot:Server']), [{ reportS: r17, paste: p17P, promptText: pr17 }], sddFull));

  // W-CS6-Δ18: as Δ17, with both containments in the reply (sdd:NoRelation) and rejected.
  const k18 = ['ct:ot:Blade Server', 'ct:ot:Hard Drive', 'ot:Server'];
  const ps18 = promptSet(fsk, fskS, finv, 200000, k18);
  if (ps18.prompts.length !== 1) throw new Error('W-CS6-Δ18: prompt set');
  const pr18 = write(W + 'full/prompt-server-ct.txt', ps18.prompts[0]);
  const m18 = promptSlots(pr18).map((s) => (s.key === 'ot:Server' ? srv : Object.assign({}, vm(s.key), { relation: 'sdd:NoRelation' })));
  const p18P = write(W + 'full/proposal-server-ct.txt', paste({ skeletonSha256: h(fskS), batch: '1/1', mappings: m18 }, false));
  const r18 = write(W + 'full/check-report-server-ct.jsonld', validated(reportOf(fskS, pr18, p18P, check(pr18, p18P)), 'W-CS6-Δ18'));
  const sdd18 = write(W + 'full/sdd-server-reconsidered.jsonld', accept(fsk, fskS, finv, finvS, fB, DEC(k18, ['ct:ot:Blade Server', 'ct:ot:Hard Drive']), [{ reportS: r18, paste: p18P, promptText: pr18 }], sddFull));
  { const d = JSON.parse(sdd18), was = Object.fromEntries(prevFull.mappings.map((m) => [m.key, m]));
    const s = d.mappings.find((m) => m.key === 'ot:Server');
    if (JSON.stringify(d.open) !== JSON.stringify(['ct:ot:Blade Server', 'ct:ot:Hard Drive']) || d.mappings.length !== prevFull.mappings.length - 2 || s.referentClass !== PROCESS || s.provenance.checkReportSha256 !== h(r18) || d.retired.length) throw new Error('W-CS6-Δ18: ' + sdd18.slice(0, 400));
    for (const m of d.mappings) if (m.key !== 'ot:Server' && ser(m) !== ser(was[m.key])) throw new Error('W-CS6-Δ18: not byte-identical: ' + m.key); }

  // W-CS6-Δ19: Name rejected over minimal/sdd.jsonld; W-CS4-N's report and paste.
  const sdd19 = write(W + 'minimal/sdd-withdrawn.jsonld', accept(sk, skS, inv, invS, fxB, DEC(['at:Organization/Name'], ['at:Organization/Name']), [{ reportS: rep1, paste: good, promptText: pr1 }], sdd1));
  { const d = JSON.parse(sdd19), was = JSON.parse(sdd1).mappings;
    if (JSON.stringify(d.open) !== JSON.stringify(['at:Organization/Name']) || d.mappings.map((m) => ser(m)).join() !== was.filter((m) => m.key !== 'at:Organization/Name').map((m) => ser(m)).join() || d.retired.length) throw new Error('W-CS6-Δ19: ' + sdd19); }

  // W-CS6-Δ20: Name accepted again, by Dana, over minimal/sdd.jsonld.
  const ps20 = promptSet(sk, skS, inv, 200000, ['at:Organization/Name']);
  if (ps20.prompts.length !== 1) throw new Error('W-CS6-Δ20: prompt set');
  const pr20 = write(W + 'minimal/prompt-name.txt', ps20.prompts[0]);
  const nameMap = extract(good).mappings.find((m) => m.key === 'at:Organization/Name'); // minimal/proposal-pasted.txt
  const p20P = write(W + 'minimal/proposal-name.txt', paste({ skeletonSha256: h(skS), batch: '1/1', mappings: [Object.assign({}, nameMap, { rationale: 'Reconsidered witness mapping.' })] }, false));
  const r20 = write(W + 'minimal/check-report-name.jsonld', validated(reportOf(skS, pr20, p20P, check(pr20, p20P)), 'W-CS6-Δ20'));
  const sdd20 = write(W + 'minimal/sdd-name-reaccepted.jsonld', accept(sk, skS, inv, invS, fxB, { by: 'Dana', decisions: [{ key: 'at:Organization/Name', decision: 'accept' }], nullEquivalents: {} }, [{ reportS: r20, paste: p20P, promptText: pr20 }], sdd1));
  { const d = JSON.parse(sdd20), was = Object.fromEntries(JSON.parse(sdd1).mappings.map((m) => [m.key, m]));
    const n = d.mappings.find((m) => m.key === 'at:Organization/Name');
    if (d.open.length || d.mappings.length !== 3 || n.acceptance.by !== 'Dana' || n.acceptance.at !== AT || n.provenance.checkReportSha256 !== h(r20) || n.rationale !== 'Reconsidered witness mapping.') throw new Error('W-CS6-Δ20: ' + sdd20);
    for (const m of d.mappings) if (m.key !== 'at:Organization/Name' && ser(m) !== ser(was[m.key])) throw new Error('W-CS6-Δ20: not byte-identical: ' + m.key); }
}

// ===== SDD-operator v0.10 revised (rc.3 review): the decisions held (W-PRO1-Δ14, W-PRO1-Δ15) =====
if (V8) {
  const PROCESS = 'bfo:BFO_0000015', PRECEDES = 'bfo:BFO_0000063', PERSON = 'cco:ont00001262';
  const OCCURRENT = 'http://purl.obolibrary.org/obo/BFO_0000003';
  if (!permittedAs(PRECEDES, 'object_property') || JSON.stringify(byCurie[PRECEDES].domain) !== JSON.stringify([OCCURRENT]) || JSON.stringify(byCurie[PRECEDES].range) !== JSON.stringify([OCCURRENT]) || !descends(PROCESS, OCCURRENT) || descends(PERSON, OCCURRENT)) throw new Error('W-PRO1-Δ14: the term list does not give the case');
  const validMaps = JSON.parse(vP).mappings; // full/proposal-valid.txt
  const vm = (k) => validMaps.find((m) => m.key === k);
  const validated = (s, label) => { if (JSON.parse(s).status !== 'validated') throw new Error(label + ': ' + s); return s; };
  const prevFull = JSON.parse(sddFull), was = Object.fromEntries(prevFull.mappings.map((m) => [m.key, m]));
  if (was['ot:Person'].referentClass !== PERSON) throw new Error('W-PRO1-Δ14: Person\'s carried class');

  // The prompt: the four keys Reconsider ot:Person brings (CV-O2), as full/prompt-server-ct.txt for W-PRO1-Δ13.
  const kP = ['at:Hardware/Owner', 'at:Person/Department', 'at:Person/Manager', 'ot:Person'];
  { const items = slotItems(finv); const conn = Object.keys(items).filter((k) => items[k].ends && items[k].ends.includes('ot:Person')).concat('ot:Person').sort();
    if (conn.join() !== kP.join()) throw new Error('W-PRO1-Δ14: Reconsider ot:Person brings ' + conn); }
  const psP = promptSet(fsk, fskS, finv, 200000, kP);
  if (psP.prompts.length !== 1) throw new Error('W-PRO1-Δ14: prompt set');
  const prP = write(W + 'full/prompt-person.txt', psP.prompts[0]);
  if (promptSlots(prP).map((s) => s.key).sort().join() !== kP.join()) throw new Error('W-PRO1-Δ14: prompt slots');

  // Replies a and b: proposal-valid's mappings for those keys, Person a process and Manager precedes.
  const reply = (r) => promptSlots(prP).map((s) => (s.key === 'ot:Person' ? Object.assign({}, vm(s.key), { referentClass: PROCESS, rationale: `Reply ${r}: Person read as a process.` })
    : s.key === 'at:Person/Manager' ? Object.assign({}, vm(s.key), { relation: PRECEDES, rationale: `Reply ${r}: a person precedes their manager.` }) : vm(s.key)));
  const pA = write(W + 'full/proposal-person-a.txt', paste({ skeletonSha256: h(fskS), batch: '1/1', mappings: reply('a') }, false));
  const rA = write(W + 'full/check-report-person-a.jsonld', validated(reportOf(fskS, prP, pA, check(prP, pA)), 'W-PRO1-Δ14 reply a'));
  const pB = write(W + 'full/proposal-person-b.txt', paste({ skeletonSha256: h(fskS), batch: '1/1', mappings: reply('b') }, false));
  const rB = write(W + 'full/check-report-person-b.jsonld', validated(reportOf(fskS, prP, pB, check(prP, pB)), 'W-PRO1-Δ14 reply b'));
  if (h(pA) === h(pB) || h(rA) === h(rB)) throw new Error('W-PRO1-Δ14: replies a and b are not distinct');
  { const ea = extract(pA).mappings, eb = extract(pB).mappings; // the same classes, other rationales
    if (JSON.stringify(ea.map(({ rationale, ...x }) => x)) !== JSON.stringify(eb.map(({ rationale, ...x }) => x))) throw new Error('W-PRO1-Δ14: a and b differ outside the rationales'); }
  // Within one reply R-S8 checks Manager against the reply's own Person: with Person's carried class, precedes fails.
  { const asCarried = paste({ skeletonSha256: h(fskS), batch: '1/1', mappings: reply('a').map((m) => (m.key === 'ot:Person' ? vm('ot:Person') : m)) }, false);
    const r = check(prP, asCarried);
    if (r.errors.length !== 1 || r.errors[0].code !== 'E-CHK-RANGE' || r.errors[0].key !== 'at:Person/Manager') throw new Error('W-PRO1-Δ14: precedes against cco:ont00001262 ' + JSON.stringify(r.errors)); }

  // The SDD: C-S6 accepting ot:Person on reply b by Aaron Damiano over full/sdd.jsonld, then at:Person/Manager on reply a
  // by Dana over that SDD. Accepting ot:Person alone leaves Manager (is supervised by) carried, which R-S35 refuses; the
  // first act therefore rejects Manager, which the second act decides.
  const onB = [{ reportS: rB, paste: pB, promptText: prP }], onA = [{ reportS: rA, paste: pA, promptText: prP }];
  { const r = refusalOf(() => accept(fsk, fskS, finv, finvS, fB, DEC(['ot:Person']), onB, sddFull), 'W-PRO1-Δ14 act 1 alone');
    if (r.code !== 'E-ACC-RANGE' || r.key !== 'at:Person/Manager' || r.failures.map((f) => f.key).join() !== 'at:Person/Manager') throw new Error('W-PRO1-Δ14 act 1 alone: ' + JSON.stringify({ code: r.code, key: r.key, failures: r.failures })); }
  const act1 = accept(fsk, fskS, finv, finvS, fB, DEC(['at:Person/Manager', 'ot:Person'], ['at:Person/Manager']), onB, sddFull);
  if (JSON.stringify(JSON.parse(act1).open) !== JSON.stringify(['at:Person/Manager'])) throw new Error('W-PRO1-Δ14 act 1: ' + act1.slice(0, 400));
  const sddP = write(W + 'full/sdd-person-two-replies.jsonld', accept(fsk, fskS, finv, finvS, fB, { by: 'Dana', decisions: [{ key: 'at:Person/Manager', decision: 'accept' }], nullEquivalents: {} }, onA, act1));
  { const d = JSON.parse(sddP);
    const mg = d.mappings.find((m) => m.key === 'at:Person/Manager'), ps = d.mappings.find((m) => m.key === 'ot:Person');
    const provOf = (rep, p) => JSON.stringify({ round: 1, batch: '1/1', promptSha256: h(prP), proposalSha256: h(p), checkReportSha256: h(rep) });
    if (d.open.length || d.retired.length || d.mappings.length !== prevFull.mappings.length) throw new Error('W-PRO1-Δ14: ' + sddP.slice(0, 400));
    if (!mg || mg.relation !== PRECEDES || mg.acceptance.by !== 'Dana' || JSON.stringify(mg.provenance) !== provOf(rA, pA) || mg.rationale !== 'Reply a: a person precedes their manager.') throw new Error('W-PRO1-Δ14 Manager: ' + JSON.stringify(mg));
    if (!ps || ps.referentClass !== PROCESS || ps.acceptance.by !== 'Aaron Damiano' || JSON.stringify(ps.provenance) !== provOf(rB, pB) || ps.rationale !== 'Reply b: Person read as a process.') throw new Error('W-PRO1-Δ14 Person: ' + JSON.stringify(ps));
    for (const m of d.mappings) if (m.key !== 'ot:Person' && m.key !== 'at:Person/Manager' && ser(m) !== ser(was[m.key])) throw new Error('W-PRO1-Δ14: not byte-identical: ' + m.key);
    if (rs35(finv, d.mappings).length) throw new Error('W-PRO1-Δ14: R-S35'); }
}

for (const [r, hh, n] of written) console.log(r.replace(W, '').padEnd(46), hh.slice(0, 8), n);
for (const [r, hh, n] of superseded) console.log('retained', r.replace(W, '').padEnd(37), hh.slice(0, 8), n);
for (const [label, r] of refused) console.log('refused', label.padEnd(38), JSON.stringify({ code: r.code, key: r.key, message: r.detail }));
