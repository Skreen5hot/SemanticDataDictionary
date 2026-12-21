// prop-008 repeat test: score every reply in replies/ against its prompt, the term list and the answer key.
// Usage (from the repository root): node review/proposals/prop-008/repeat-test/score.mjs [--json]
// A reply file is replies/<sample>-<arm>-r<run>.txt, e.g. replies/s3-B-r2.txt. Its prompt is prompts/<sample>-<arm>.txt.
// Domain and range use the service's own rule (R-S8, via src/core/terms.mjs); nothing here is part of the service.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexTerms } from '../../../../src/core/terms.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..', '..');
const T = indexTerms(JSON.parse(fs.readFileSync(path.join(ROOT, 'ontology/term-list.json'), 'utf8')));
const NO_REL = 'sdd:NoRelation';

const descends = (c, ancestors) => !!T.get(c) && ancestors.some((a) => T.isOrDescendsIri(c, T.get(a)?.iri));
const isClass = (c) => T.get(c)?.kind === 'class' && T.get(c)?.permitted;
const isProp = (c) => T.get(c)?.kind === 'object_property' && T.get(c)?.permitted;
const topLevel = (c) => typeof c === 'string' && c.startsWith('bfo:');
function admits(rel, d, r) {
  const t = T.get(rel);
  if (!t || !d || !r || !T.get(d) || !T.get(r)) return null; // unresolved: not counted
  return (t.domain || []).every((i) => T.isOrDescendsIri(d, i)) && (t.range || []).every((i) => T.isOrDescendsIri(r, i));
}

const FIELDS = {
  A: { type: ['key', 'recordClass', 'referentClass', 'rationale'], attribute: ['key', 'iceClass', 'rationale'] },
  B: { thing: ['id', 'class', 'label', 'evidence', 'rationale'], type: ['key', 'referent', 'referentClass', 'recordClass', 'rationale'],
    attribute: ['key', 'about', 'role', 'relation', 'iceClass', 'rationale'] },
  D: { thing: ['id', 'class', 'label', 'evidence', 'rationale'], type: ['key', 'referent', 'referentClass', 'recordClass', 'rationale'],
    attribute: ['key', 'about', 'role', 'iceClass', 'rationale'] },
};
FIELDS.C = FIELDS.A;
FIELDS.V = FIELDS.D; // prop-008 M5: the built prompt (template v4, proposal v3), whose attributes carry no relation
for (const a of Object.values(FIELDS)) { a.reference = ['key', 'relation', 'rationale']; a.containment = a.reference; }

function dataOf(promptText) {
  return promptText.split('-----BEGIN DATA (untrusted)-----\n')[1].split('-----END DATA-----')[0].trim().split('\n').map((l) => JSON.parse(l));
}

export function scoreReply(file, keysDir = path.join(HERE, 'keys')) {
  const m = /^(s\d)-([A-DV])-r(\d+)\.txt$/.exec(path.basename(file));
  if (!m) throw new Error(`reply file name ${file} is not <sample>-<arm>-r<run>.txt`);
  const [, sample, arm, run] = m;
  const data = dataOf(fs.readFileSync(path.join(HERE, 'prompts', `${sample}-${arm}.txt`), 'utf8'));
  const keyPath = path.join(keysDir, `${sample}.json`);
  const key = fs.existsSync(keyPath) ? JSON.parse(fs.readFileSync(keyPath, 'utf8')) : null;
  const r = { file: path.basename(file), sample, arm, run: Number(run) };

  const raw = fs.readFileSync(file, 'utf8');
  const i = raw.indexOf('{'), j = raw.lastIndexOf('}');
  let ans;
  try { ans = JSON.parse(raw.slice(i, j + 1)); } catch { r.json = 'invalid'; return r; }
  r.json = raw.trim() === raw.slice(i, j + 1).trim() ? 'ok' : 'ok, with text around it';

  const kind = new Map(data.map((d) => [d.key, d.kind]));
  const line = new Map(data.map((d) => [d.key, d]));
  const maps = new Map();
  let dup = 0;
  for (const x of ans.mappings || []) { if (maps.has(x.key)) dup++; maps.set(x.key, x); }
  r.mapped = data.filter((d) => maps.has(d.key)).length;
  r.lines = data.length;
  r.unknownKeys = [...maps.keys()].filter((k) => !kind.has(k)).length;
  r.duplicates = dup;

  const things = Array.isArray(ans.things) ? ans.things : null;
  const byId = new Map((things || []).map((t) => [t.id, t]));
  const want = FIELDS[arm];
  const fieldErr = (obj, fields) => fields.some((f) => !(f in obj)) || Object.keys(obj).some((f) => !fields.includes(f));
  r.entriesWithWrongFields = (things || []).filter((t) => fieldErr(t, want.thing || [])).length +
    data.filter((d) => maps.has(d.key) && fieldErr(maps.get(d.key), want[d.kind])).length;
  r.attributesWithoutIceClassField = data.filter((d) => d.kind === 'attribute' && maps.has(d.key) && !('iceClass' in maps.get(d.key))).length;

  // Terms: known, permitted, right kind, right category.
  const bad = [];
  const term = (c, k, where, ice) => {
    if (c === null || c === undefined || c === NO_REL) return;
    if (k === 'class' ? !isClass(c) : !isProp(c)) { bad.push(`${where} ${c} not a permitted ${k}`); return; }
    if (ice === true && !T.isIce(c)) bad.push(`${where} ${c} is not information content`);
  };
  const referent = new Map(); // type key -> referentClass
  for (const d of data) {
    const x = maps.get(d.key); if (!x) continue;
    if (d.kind === 'type') { term(x.recordClass, 'class', `${d.key}.recordClass`, true); term(x.referentClass, 'class', `${d.key}.referentClass`); referent.set(d.key, x.referentClass); }
    if (d.kind === 'attribute') { term(x.iceClass, 'class', `${d.key}.iceClass`, true); term(x.relation, 'object_property', `${d.key}.relation`); }
    if (d.kind === 'reference' || d.kind === 'containment') term(x.relation, 'object_property', `${d.key}.relation`);
  }
  for (const t of things || []) term(t.class, 'class', `thing ${t.id}.class`);
  r.termErrors = bad.length;
  r.termErrorList = bad;

  const attrs = data.filter((d) => d.kind === 'attribute');
  r.iceClassNull = attrs.filter((d) => maps.get(d.key)?.iceClass === null).length;
  const types = data.filter((d) => d.kind === 'type');
  r.typesTopLevelReferent = types.filter((d) => topLevel(maps.get(d.key)?.referentClass)).length;
  r.typesInformationReferent = types.filter((d) => { const c = maps.get(d.key)?.referentClass; return isClass(c) && T.isIce(c); }).length;

  // Relations between record types (R-S8 as the service applies it).
  let slotRel = 0, slotFail = 0;
  for (const d of data) {
    if (d.kind !== 'reference' && d.kind !== 'containment') continue;
    const rel = maps.get(d.key)?.relation;
    if (!rel || rel === NO_REL) continue;
    const [x, y] = d.kind === 'containment' ? [d.child, d.container] : [d.owner, d.target];
    const ok = admits(rel, referent.get(x), referent.get(y));
    if (ok === null) continue;
    slotRel++; if (!ok) slotFail++;
  }
  r.typeRelations = slotRel; r.typeRelationsFailing = slotFail;

  if (things) {
    const typeRef = new Map(types.map((d) => [d.key, maps.get(d.key)?.referent]));
    const refIds = new Set(typeRef.values());
    r.things = things.length;
    r.thingsBehindColumns = things.filter((t) => !refIds.has(t.id)).length;
    r.thingsTopLevel = things.filter((t) => topLevel(t.class)).length;
    r.thingsInformation = things.filter((t) => isClass(t.class) && T.isIce(t.class)).length;
    r.thingsWithoutGoodEvidence = things.filter((t) => !Array.isArray(t.evidence) || t.evidence.length === 0 || t.evidence.some((e) => !kind.has(e))).length;
    const about = { owner: 0, other: 0, record: 0, null: 0, unknownId: 0 };
    const roles = {};
    let attrRel = 0, attrFail = 0;
    for (const d of attrs) {
      const x = maps.get(d.key); if (!x) continue;
      const own = typeRef.get(d.owner);
      const a = x.about;
      if (a === null || a === undefined) about.null++;
      else if (a === 'record') about.record++;
      else if (!byId.has(a)) about.unknownId++;
      else if (a === own) about.owner++;
      else {
        about.other++;
        if (x.relation) { const ok = admits(x.relation, referent.get(d.owner), byId.get(a).class); if (ok !== null) { attrRel++; if (!ok) attrFail++; } }
      }
      roles[String(x.role)] = (roles[String(x.role)] || 0) + 1;
    }
    r.about = about; r.roles = roles;
    r.attributeRelations = attrRel; r.attributeRelationsFailing = attrFail;

    if (key) {
      // A key thing is found when a reply thing's class is within its accepted classes and the two share evidence,
      // or an attribute in the key thing's evidence is about that reply thing.
      const aboutOf = (k) => maps.get(k)?.about;
      const matches = (kt, t) => isClass(t.class) && descends(t.class, kt.accept) &&
        ((t.evidence || []).some((e) => kt.evidence.includes(e)) || kt.evidence.some((e) => aboutOf(e) === t.id) ||
          [...typeRef].some(([tk, id]) => id === t.id && kt.evidence.includes(tk)));
      const found = key.things.filter((kt) => things.some((t) => matches(kt, t)));
      const req = key.things.filter((kt) => kt.required);
      r.keyRequiredFound = req.filter((kt) => found.includes(kt)).length;
      r.keyRequired = req.length;
      // Required key things behind columns: those that are no record type's referent in the key (K9).
      const behind = req.filter((kt) => !Object.values(key.types).some((v) => v.thing === kt.id));
      r.keyRequiredBehind = behind.length;
      r.keyRequiredBehindFound = behind.filter((kt) => found.includes(kt)).length;
      r.keyOptionalFound = found.length - r.keyRequiredFound;
      r.thingsNotInKey = things.filter((t) => !key.things.some((kt) => matches(kt, t))).length;
      let scored = 0, right = 0;
      for (const [k, e] of Object.entries(key.attributes)) {
        if (e.about === 'open' || !maps.has(k)) continue;
        scored++;
        const x = maps.get(k); const own = typeRef.get(line.get(k)?.owner);
        let got;
        if (x.about === 'record') got = 'record';
        else if (x.about === own && x.about != null) got = 'owner';
        else if (byId.has(x.about)) got = 'other';
        else got = 'none';
        if (got !== e.about) continue;
        if (got === 'other') {
          const kt = key.things.find((t) => t.id === e.thing);
          if (!kt || !descends(byId.get(x.about).class, kt.accept)) continue;
        }
        right++;
      }
      r.aboutScored = scored; r.aboutRight = right;
    }
  }
  if (key) {
    let n = 0, ok = 0;
    for (const d of types) {
      const kt = key.things.find((t) => t.id === key.types[d.key]?.thing);
      if (!kt) continue; n++;
      if (descends(maps.get(d.key)?.referentClass, kt.accept)) ok++;
    }
    r.typeReferentsAsKey = ok; r.typeReferentsScored = n;
  }
  return r;
}

const METRICS = [
  ['valid JSON', (r) => (r.json === 'invalid' ? 0 : 1)],
  ['lines mapped', (r) => r.mapped, (r) => r.lines],
  ['entries with wrong fields', (r) => r.entriesWithWrongFields],
  ['term errors', (r) => r.termErrors],
  ['type referents as key', (r) => r.typeReferentsAsKey, (r) => r.typeReferentsScored],
  ['type referents top-level', (r) => r.typesTopLevelReferent],
  ['iceClass null', (r) => r.iceClassNull],
  ['type relations failing', (r) => r.typeRelationsFailing, (r) => r.typeRelations],
  ['things', (r) => r.things],
  ['things behind columns', (r) => r.thingsBehindColumns],
  ['required key things found', (r) => r.keyRequiredFound, (r) => r.keyRequired],
  ['of them behind columns', (r) => r.keyRequiredBehindFound, (r) => r.keyRequiredBehind],
  ['things not in key', (r) => r.thingsNotInKey],
  ['things without good evidence', (r) => r.thingsWithoutGoodEvidence],
  ['"about" as key', (r) => r.aboutRight, (r) => r.aboutScored],
  ['attribute relations failing', (r) => r.attributeRelationsFailing, (r) => r.attributeRelations],
];

export function summary(results) {
  const groups = new Map();
  for (const r of results) { const g = `${r.sample}-${r.arm}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }
  const keys = [...groups.keys()].sort();
  const cell = (rs, f, d) => {
    const v = rs.map(f).filter((x) => typeof x === 'number');
    if (!v.length) return 'n/a';
    const lo = Math.min(...v), hi = Math.max(...v), mean = v.reduce((a, b) => a + b, 0) / v.length;
    const den = d ? rs.map(d).find((x) => typeof x === 'number') : undefined;
    const s = lo === hi ? `${lo}` : `${mean.toFixed(1)} (${lo}–${hi})`;
    return den !== undefined ? `${s}/${den}` : s;
  };
  let md = `| Measure | ${keys.map((k) => `${k} (n=${groups.get(k).length})`).join(' | ')} |\n|---|${keys.map(() => '---').join('|')}|\n`;
  for (const [name, f, d] of METRICS) md += `| ${name} | ${keys.map((k) => cell(groups.get(k), f, d)).join(' | ')} |\n`;
  return md;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.join(HERE, 'replies');
  const files = fs.readdirSync(dir).filter((f) => /^s\d-[A-DV]-r\d+\.txt$/.test(f)).sort();
  const k = process.argv.indexOf('--keys');
  const keysDir = k > 0 ? path.resolve(process.argv[k + 1]) : path.join(HERE, 'keys');
  const results = files.map((f) => scoreReply(path.join(dir, f), keysDir));
  if (process.argv.includes('--json')) console.log(JSON.stringify(results, null, 2));
  else console.log(results.length ? summary(results) : 'No replies yet: save them as replies/<sample>-<arm>-r<run>.txt');
}
