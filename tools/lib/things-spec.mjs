// The judge's own reading of SDD-service v1.0 (prop-008): R-S8 with its Agent rule, R-S21's templates, R-S35's v1.0
// checks, R-S38's confirmation selection, R-S39's keys and merge survivor, and R-S17 R8 / R-S40 for C-S7's plan.
// Written by the judge (an agent) from spec/sdd-service.md v1.0 and the bundled term list only; it shares no code with
// src/ or with the M2 generator (review/proposals/prop-008/aids/), neither of which the judge reads.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as NSCSPEC from './nsc-spec.mjs';

const TL = JSON.parse(readFileSync(new URL('../../ontology/term-list.json', import.meta.url), 'utf8'));
export const TERMS_SHA256 = TL.terms_sha256;
const TERM = new Map(TL.terms.map((t) => [t.curie, t]));
export const curieOf = (iri) => { for (const [p, base] of Object.entries(TL.prefixes)) if (iri.startsWith(base)) return `${p}:${iri.slice(base.length)}`; return iri; };
const anc = new Map();
function ancestors(c) {
  if (anc.has(c)) return anc.get(c);
  const out = new Set(); anc.set(c, out);
  for (const s of TERM.get(c)?.superclasses || []) { const x = curieOf(s); out.add(x); for (const y of ancestors(x)) out.add(y); }
  // and the term list's `bfo_ancestors` (ADR-009): the named-superclass chain stops at a BFO class that is not a term of
  // the list (bfo:BFO_0000144, process profile), which lost bfo:BFO_0000003 (occurrent) for 74 classes (judge's M5 fix,
  // V-S10 seed m5-v1.0-1; tools/lib/nsc-spec.mjs had it since rc.3)
  for (const b of TERM.get(c)?.bfo_ancestors || []) out.add(curieOf(b));
  return out;
}
export const isOrDescends = (c, d) => c === d || ancestors(c).has(d);
export const AGENT = 'cco:ont00001017', MATERIAL = 'bfo:BFO_0000040', ICE = 'cco:ont00000958';
export const label = (c) => TERM.get(c)?.label ?? null;
export const term = (c) => TERM.get(c);
export const permittedClass = (c) => { const t = TERM.get(c); return Boolean(t && t.permitted && t.kind === 'class'); };
export const permittedProperty = (c) => { const t = TERM.get(c); return Boolean(t && t.permitted && t.kind === 'object_property'); };
export const isIce = (c) => typeof c === 'string' && isOrDescends(c, ICE);
export const jsOrder = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const sha = (b) => createHash('sha256').update(b).digest('hex');
export const canon = (v) => JSON.stringify(v, null, 2) + '\n';

// ---- R-S8 with the Agent rule (v1.0, the registrar's ruling, option b). A failure is a named domain (range) r that
// the given class g of that side neither equals nor descends from. It is an Agent case when r is or descends from Agent
// and g is or descends from material entity, or g is or descends from Agent and r is or descends from material entity.
// `dom`/`rng` null: that side's class is not given (R-S8's unresolved case is the caller's: it skips the field).
export function rs8(rel, dom, rng) {
  const t = TERM.get(rel), failures = [];
  if (!t) return { verdict: 'unknown', failures };
  for (const [side, g, named] of [['domain', dom, t.domain || []], ['range', rng, t.range || []]]) {
    if (g == null) continue;
    for (const r of named.map(curieOf)) {
      if (isOrDescends(g, r)) continue;
      const agent = (isOrDescends(r, AGENT) && isOrDescends(g, MATERIAL)) || (isOrDescends(g, AGENT) && isOrDescends(r, MATERIAL));
      failures.push({ side, given: g, required: r, agent });
    }
  }
  const verdict = !failures.length ? 'pass' : failures.every((f) => f.agent) ? 'agent' : 'error';
  return { verdict, failures };
}
// R-S21's {unstated}: the field's failures, the domain side's before the range side's and, on one side, in CURIE order of
// the required class, each `{given} ({given label}) is a subclass of {required} ({required label})`, a pair already
// written left out, joined by ", nor that ".
export function unstated(failures) {
  const sorted = [...failures].sort((a, b) => (a.side === b.side ? jsOrder(a.required, b.required) : a.side === 'domain' ? -1 : 1));
  const seen = new Set(), parts = [];
  for (const f of sorted) { const k = f.given + '|' + f.required; if (seen.has(k)) continue; seen.add(k); parts.push(`${f.given} (${label(f.given)}) is a subclass of ${f.required} (${label(f.required)})`); }
  return parts.join(', nor that ');
}

// ---- R-S21: the message templates (v0.8 and v1.0), filled as the spec states. `expected` for E-CHK-KIND is `class` or
// `object property`; for E-CHK-FIELDS the slot kind's v1.0 field list in R-S20 order.
export const FIELDS_V1 = { type: 'key, referent, referentClass, recordClass, rationale', attribute: 'key, about, role, iceClass, rationale', reference: 'key, relation, rationale', containment: 'key, relation, rationale' };
export function message(code, e, extra = {}) {
  const L = () => label(e.value);
  switch (code) {
    case 'E-CHK-CATEGORY': return `${e.field} ${e.value} (${L()}) is not cco:ont00000958 (Information Content Entity) or a subclass of it.`;
    case 'E-CHK-MISSING': return `Slot ${e.key} has no mapping in this batch.`;
    case 'E-CHK-DUPLICATE': return `Slot ${e.key} is mapped more than once.`;
    case 'E-CHK-UNKNOWN-KEY': return `${e.key} is not a slot in this batch.`;
    case 'E-CHK-TERM': return `${e.field} ${e.value} is not in the term list.`;
    case 'E-CHK-KIND': return `${e.field} ${e.value} is not a permitted ${extra.expected} term.`;
    case 'E-CHK-RANGE': return `${e.field} ${e.value} does not admit the referent classes it connects (domain/range).`;
    case 'E-CHK-HUMAN-FIELD': return `${e.field} can only be set by a person at acceptance.`;
    case 'E-CHK-JSON': return 'The reply does not contain exactly one JSON object.';
    case 'E-CHK-SHAPE': return `The reply does not match the proposal schema at ${e.value} (${extra.keyword}).`;
    case 'E-CHK-FIELDS': return `${e.key} must have exactly the fields ${extra.expected}.`;
    case 'E-CHK-SKELETON': return 'The reply names a different skeleton than the prompt.';
    case 'E-CHK-BATCH': return `The reply names batch ${e.value}; the prompt is batch ${extra.batch}.`;
    case 'W-CHK-GENERIC': return `${e.field} ${e.value} (${L()}) is a top-level class; check it is specific enough.`;
    case 'W-CHK-RANGE-UNRESOLVED': return `${e.field} ${e.value}: the domain/range check needs a referentClass not yet mapped.`;
    case 'E-CHK-THING-ID': return `Thing ${e.key} is listed more than once.`;
    case 'E-CHK-EVIDENCE': return `Thing ${e.key} names evidence ${e.value}, which is not a line of this batch.`;
    case 'E-CHK-REFERENT': return `${e.key} must name as referent a thing of this reply, or its own known key, that no other type names; it names ${e.value}.`;
    case 'E-CHK-REFERENT-CLASS': return `referentClass ${e.value} (${L()}) differs from the class of the thing ${e.key} names as its referent.`;
    case 'E-CHK-ABOUT': return `about ${e.value} is not a thing of this reply, a known thing, "record" or null.`;
    case 'E-CHK-ROLE': return `${e.key}: role must be null exactly when about is "record" or null.`;
    case 'W-CHK-THING-ICE': return `class ${e.value} (${L()}) is information content; assess the thing's evidence and rationale before accepting it.`;
    case 'W-CHK-RANGE-AGENT': return `relation ${e.value} (${L()}) is admitted with an Agent warning: the term list does not state that ${unstated(extra.failures)}. Membership of Agent is not shown by class; decide whether the relation holds for these things.`;
    default: return null;
  }
}
// A CheckReport entry {code, key, field, value, rule, message} (R-S21) with the message from the template.
export const entry = (code, key, field, value, rule, extra) => ({ code, key, field, value, rule, message: message(code, { key, field, value }, extra) });

// ---- R-S38: the entry written as a thing's confirmation. `entries` is the decisions' `confirmations`; `names(ref)` says
// whether a thing reference names the thing written (its own reference, a thing merged into it in this act, or, for a
// split's new thing, the original). The latest `at` (compared as strings), of equal `at` the last in array order.
export function selectConfirmation(entries, names) {
  let best = null;
  for (const e of entries || []) if (names(e.thing) && (best === null || !(e.at < best.at))) best = e;
  return best && { by: best.by, at: best.at };
}
// R-S39's entry form (R-S23): exactly {thing, by, at}; `thing` {key} or {report, id} (strings); `by` a non-empty string;
// `at` YYYY-MM-DDTHH:MM:SSZ.
export const AT_FORM = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
export function entryWellFormed(e) {
  const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v), ks = (v) => Object.keys(v).sort().join(',');
  if (!obj(e) || ks(e) !== 'at,by,thing') return false;
  const t = e.thing, refOk = obj(t) && ((ks(t) === 'key' && typeof t.key === 'string') || (ks(t) === 'id,report' && typeof t.report === 'string' && typeof t.id === 'string'));
  return refOk && typeof e.by === 'string' && e.by.length > 0 && typeof e.at === 'string' && AT_FORM.test(e.at);
}

// ---- R-S43 (2026-12-13, on the registrar's review of `eb3de95`): the detail of a malformed attribution, or null when every
// attribution is well formed. The first fault is looked for in `decisions`, then `merges`, then `splits` (then R-S39's
// `confirmations`, confirmationsDetail), each array in order, and for one entry in the order R-S43 lists. `reportShas` the
// sha256 of each supplied check report. (A merge given as an array is judged a pair by its length; whether its two members
// are thing references is R-S39's, E-ACC-THING-ACT.)
export function attributionsDetail(dec, reportShas) {
  const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const byOk = (v) => typeof v === 'string' && v.length > 0, atOk = (v) => typeof v === 'string' && AT_FORM.test(v);
  const ds = Array.isArray(dec.decisions) ? dec.decisions : [];
  for (let i = 0; i < ds.length; i++) {
    const e = ds[i]; if (!obj(e)) continue;
    if (('by' in e) !== ('at' in e)) return `decisions[${i}] must carry both by and at, or neither`;
    if ('by' in e && !byOk(e.by)) return `decisions[${i}].by must be a non-empty string`;
    if ('at' in e && !atOk(e.at)) return `decisions[${i}].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ`;
    if ('report' in e && !(typeof e.report === 'string' && reportShas.has(e.report))) return `decisions[${i}].report must be the sha256 of a supplied check report`;
  }
  const ms = Array.isArray(dec.merges) ? dec.merges : [];
  for (let i = 0; i < ms.length; i++) {
    const m = ms[i];
    if (Array.isArray(m)) { if (m.length !== 2) return `merges[${i}] must be a pair of thing references, or an object whose only members are pair, by and at`; continue; }
    if (!obj(m) || Object.keys(m).sort().join(',') !== 'at,by,pair' || !Array.isArray(m.pair) || m.pair.length !== 2) return `merges[${i}] must be a pair of thing references, or an object whose only members are pair, by and at`;
    if (!byOk(m.by)) return `merges[${i}].by must be a non-empty string`;
    if (!atOk(m.at)) return `merges[${i}].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ`;
  }
  const ss = Array.isArray(dec.splits) ? dec.splits : [];
  for (let i = 0; i < ss.length; i++) {
    const e = ss[i]; if (!obj(e)) continue;
    if (('by' in e) !== ('at' in e)) return `splits[${i}] must carry both by and at, or neither`;
    if ('by' in e && !byOk(e.by)) return `splits[${i}].by must be a non-empty string`;
    if ('at' in e && !atOk(e.at)) return `splits[${i}].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ`;
  }
  return null;
}
// R-S43: a merges entry's pair (either form)
export const pairOf = (m) => (Array.isArray(m) ? m : m && typeof m === 'object' ? m.pair : null);

// ---- R-S39: keys. A thing that is not a referent is keyed `th:` + the first of its evidence keys in key order; if that
// key is taken (by a thing already keyed in this SDD or one in retiredThings), `#n` is appended, the smallest n >= 2 free.
export const candidateKey = (evidence) => 'th:' + [...evidence].sort(jsOrder)[0];
export function freeKey(candidate, taken) { if (!taken.has(candidate)) return candidate; for (let n = 2; ; n++) if (!taken.has(`${candidate}#${n}`)) return `${candidate}#${n}`; }
// R-S39 (2026-12-12, on the registrar's review of M3): the key of a split's new thing, when its split is applied. Taken
// only by a thing of this act that holds the key at that moment (after the merges and the earlier splits; a key a merge
// took from a new thing is free at once) or by a thing in retiredThings (those of the previous SDD and those a merge of
// this act retired: a previously accepted thing's key stays reserved).
export const splitKey = (candidate, actKeys, retiredKeys) => freeKey(candidate, new Set([...actKeys, ...retiredKeys]));

// ---- R-S36 / R-S20 (2026-12-12, on the registrar's review of M3): the E-CHK-REFERENT entries of a reply's type
// mappings, taken in skeleton order. A referent passes when it is a thing id of this reply or the type's own key that is a
// known thing, and no earlier type mapping has reserved it; only a passing referent reserves it.
export function referentErrors(typeMappings, replyIds, knownKeys) {
  const reserved = new Set(), out = [];
  for (const m of typeMappings) {
    const r = m.referent, form = typeof r === 'string' && (replyIds.has(r) || (r === m.key && knownKeys.has(r)));
    if (form && !reserved.has(r)) reserved.add(r);
    else out.push(entry('E-CHK-REFERENT', m.key, 'referent', r, 'R-S36'));
  }
  return out;
}

// ---- R-S39 / R-S23 (2026-12-12, on the registrar's review of M3): the detail of a malformed `confirmations`, or null
// when it is well formed. The first fault, in R-S39's order, of the first faulty entry in array order.
export function confirmationsDetail(c) {
  if (!Array.isArray(c)) return 'confirmations must be an array';
  const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v), ks = (v) => Object.keys(v).sort().join(',');
  for (let i = 0; i < c.length; i++) {
    const e = c[i];
    if (!obj(e) || Object.keys(e).some((k) => !['thing', 'by', 'at'].includes(k))) return `confirmations[${i}] must be an object whose only members are thing, by and at`;
    const t = e.thing, refOk = obj(t) && ((ks(t) === 'key' && typeof t.key === 'string') || (ks(t) === 'id,report' && typeof t.report === 'string' && typeof t.id === 'string'));
    if (!refOk) return `confirmations[${i}].thing must be a thing reference`;
    if (typeof e.by !== 'string' || e.by.length === 0) return `confirmations[${i}].by must be a non-empty string`;
    if (typeof e.at !== 'string' || !AT_FORM.test(e.at)) return `confirmations[${i}].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ`;
  }
  return null;
}

// ---- R-S35 (2026-12-12, on the registrar's review of M3): the E-ACC-RANGE message of an attribute's relation. The range
// side (the thing it is about) is judged first; only when it passes and the owning type's referentClass fails the domain
// side is the type named. `thing` {key, class}, `type` {key, referentClass}. Null when both sides pass.
export function attributeRangeMessage(relation, type, thing) {
  const L = (c) => (label(c) ? `${c} (${label(c)})` : c);
  const sides = new Set(rs8(relation, type.referentClass, thing.class).failures.filter((f) => !f.agent).map((f) => f.side));
  if (sides.has('range')) return `The range of ${L(relation)} does not admit ${thing.key}, whose class is ${L(thing.class)} in this SDD. Decide the relation or the thing again.`;
  if (sides.has('domain')) return `The domain of ${L(relation)} does not admit ${type.key}, whose referentClass is ${L(type.referentClass)} in this SDD. Decide the relation or the type again.`;
  return null;
}

// ---- R-S17 / R-S40 (2026-12-12, on the registrar's review of M3): retired history across an act. Every entry of the
// previous SDD's `retired` whose key is not a slot of the act's skeleton is written byte-identical, and none whose key is
// a slot again; every thing of its `retiredThings` whose key is not a type slot's likewise; both stay sorted by key; and
// no key of the previous `retiredThings` keys a thing written, except a type slot's (a restored referent).
export function historyProblems(prev, o, skeleton) {
  const out = [], slots = new Set(skeleton.slots.map((s) => s.key)), types = new Set(skeleton.slots.filter((s) => s.kind === 'type').map((s) => s.key));
  const got = (list) => new Map((list || []).map((x) => [x.key, canon(x)]));
  const gr = got(o.retired), gt = got(o.retiredThings);
  for (const m of prev.retired || []) {
    if (slots.has(m.key)) { if (gr.has(m.key)) out.push(`retired ${m.key} is written, but its key is a slot again (R-S17)`); }
    else if (gr.get(m.key) !== canon(m)) out.push(`retired ${m.key} of the previous SDD is ${gr.has(m.key) ? 'changed' : 'dropped'} (R-S17)`);
  }
  for (const t of prev.retiredThings || []) {
    // R-S40 (2026-12-13, F5): the type-slot exception holds unless a `mergedInto` of the SDD written names the entry and no
    // thing of `things` has its key; it then stays, byte-identical
    const needed = (o.retiredThings || []).some((x) => x.mergedInto === t.key) && !(o.things || []).some((x) => x.key === t.key);
    if (types.has(t.key) && !needed) { if (gt.has(t.key)) out.push(`retired thing ${t.key} is written, but its key is a type slot again and no mergedInto needs it (R-S40)`); }
    else if (gt.get(t.key) !== canon(t)) out.push(`retired thing ${t.key} of the previous SDD is ${gt.has(t.key) ? 'changed' : 'dropped'} (R-S40)`);
  }
  for (const [name, list] of [['retired', o.retired], ['retiredThings', o.retiredThings]]) {
    const ks = (list || []).map((x) => x.key); if (ks.join('\n') !== [...ks].sort(jsOrder).join('\n')) out.push(`${name} is not sorted by key`);
  }
  const retiredKeys = new Set((prev.retiredThings || []).map((t) => t.key));
  for (const t of o.things || []) if (retiredKeys.has(t.key) && !types.has(t.key)) out.push(`thing ${t.key} takes a key the previous SDD retired (R-S39)`);
  return out;
}
// R-S39's survivor of a merge pair; each side {referent, previous, at (previous's acceptance.at), key, candidate, report,
// id}. Returns 0 or 1, or 'E-ACC-THING-ACT' for two referents. The order within the pair never decides.
export function survivor(a, b) {
  if (a.referent && b.referent) return 'E-ACC-THING-ACT';
  if (a.referent !== b.referent) return a.referent ? 0 : 1;
  if (a.previous !== b.previous) return a.previous ? 0 : 1;
  if (a.previous) { if (a.at !== b.at) return a.at < b.at ? 0 : 1; return jsOrder(a.key, b.key) <= 0 ? 0 : 1; }
  for (const f of ['candidate', 'report', 'id']) if (a[f] !== b[f]) return jsOrder(a[f], b[f]) < 0 ? 0 : 1;
  return 0;
}

// ---- Static rules every version-4 SDD must satisfy (R-S15, R-S16, R-S24, R-S35 v1.0, R-S36, R-S38, R-S39, R-S42).
// Returns a list of problems (empty if none). `types` are the type keys of the SDD's source (for the referent key form).
export const CTX_SDD = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v3.jsonld';
export const ABSENCE = ['missing', 'explicit_null', 'empty_string', 'empty_array', 'indistinguishable'];
const THING_MEMBERS = ['key', 'class', 'label', 'evidence', 'rationale', 'splitFrom', 'provenance', 'acceptance', 'confirmation'];
export function sddProblems(o, { jiraEnds, nsc, mergedNamesThing = true } = {}) {
  const opts = { mergedNamesThing };
  const P = [], push = (s) => P.push(s);
  const top = ['@context', '@type', 'sddVersion', 'source', 'environment', 'absenceKinds', 'things', 'mappings', 'open', 'retired', 'retiredThings', ...(o.source?.format === 'nsc/1.0' ? ['entities'] : [])];
  if (JSON.stringify(Object.keys(o)) !== JSON.stringify(top)) push(`members ${JSON.stringify(Object.keys(o))}, want ${JSON.stringify(top)} (R-S24)`);
  if (o['@context'] !== CTX_SDD || o.environment?.contextIri !== CTX_SDD) push('context is not sdd-v3.jsonld (R-S16, R-S24)');
  if (o.sddVersion !== 4) push(`sddVersion ${o.sddVersion} (R-S24)`);
  if (JSON.stringify(o.absenceKinds) !== JSON.stringify(ABSENCE)) push('absenceKinds (R-S15)');
  const things = o.things || [], retired = o.retiredThings || [];
  for (const [name, list, extra] of [['things', things, []], ['retiredThings', retired, ['mergedInto']]]) {
    if (JSON.stringify(list.map((t) => t.key)) !== JSON.stringify(list.map((t) => t.key).sort(jsOrder))) push(`${name} not sorted by key (R-S24)`);
    for (const t of list) {
      if (JSON.stringify(Object.keys(t)) !== JSON.stringify([...THING_MEMBERS, ...extra])) push(`${name} ${t.key}: members ${JSON.stringify(Object.keys(t))} (R-S39 format)`);
      if (JSON.stringify(t.evidence) !== JSON.stringify([...new Set(t.evidence)].sort(jsOrder)) || !t.evidence.length) push(`${name} ${t.key}: evidence not sorted, distinct and non-empty (R-S36, R-S39)`);
      if (!permittedClass(t.class)) push(`${name} ${t.key}: class ${t.class} not a permitted class (R-S7, V-S6)`);
      if ((t.confirmation === null) === isIce(t.class)) push(`${name} ${t.key}: confirmation ${JSON.stringify(t.confirmation)} with class ${t.class} (R-S38, V-S6: null exactly when not information content)`);
      if (t.confirmation && (!AT_FORM.test(t.confirmation.at || '') || typeof t.confirmation.by !== 'string' || JSON.stringify(Object.keys(t.confirmation)) !== '["by","at"]')) push(`${name} ${t.key}: confirmation not {by, at} (R-S38)`);
      // V-S9: a type key, or `th:` + a key, with at most one `#n` suffix (keys are opaque; R-S39).
      if (!/^th:/.test(t.key) ? !/^(ot:|ent:)/.test(t.key) : /#\d+#\d+$/.test(t.key)) push(`${name} ${t.key}: key form (R-S39, V-S9)`);
    }
  }
  const tk = new Map(things.map((t) => [t.key, t]));
  for (const k of retired.map((t) => t.key)) if (tk.has(k)) push(`${k} both in things and retiredThings (V-S9)`);
  for (const t of [...things, ...retired]) if (t.splitFrom !== null && typeof t.splitFrom !== 'string') push(`${t.key}: splitFrom (R-S39)`);
  // a merge's survivor is a thing when the loser is retired; a later act may drop or retire the survivor while the loser's
  // record is kept byte-identical (R-S40), so `mergedInto` naming no thing is judged per act (V-S9), not here (M5).
  if (opts.mergedNamesThing) for (const t of retired) if (t.mergedInto !== null && !tk.has(t.mergedInto) && !retired.some((r) => r.key === t.mergedInto)) push(`retired ${t.key}: mergedInto ${t.mergedInto} names no thing`);
  const maps = o.mappings || [], types = new Map(maps.filter((m) => m.kind === 'type').map((m) => [m.key, m]));
  // R-S39: every thing written is named by a mapping (a type's referent, or an attribute's about); a referent thing only
  // while its type's mapping is in `mappings`.
  const named = new Set([...types.keys(), ...maps.filter((m) => m.kind === 'attribute').map((m) => m.about)]);
  for (const t of things) if (!named.has(t.key)) push(`thing ${t.key} is named by no mapping (R-S39: dropped)`);
  for (const m of maps) {
    if (m.kind === 'type') {
      const t = tk.get(m.key);
      if (!t) push(`type ${m.key} has no referent thing keyed by it (R-S35, R-S39)`);
      else if (t.class !== m.referentClass) push(`type ${m.key}: referentClass ${m.referentClass} differs from its thing's class ${t.class} (R-S35)`);
    }
    if (m.kind === 'attribute') {
      const ks = Object.keys(m), i = ks.indexOf('source');
      if (ks.slice(i + 1, i + 4).join() !== 'about,role,relation') push(`attribute ${m.key}: about, role, relation not after source (R-S24)`);
      if (m.about !== null && m.about !== 'record' && !tk.has(m.about)) push(`attribute ${m.key}: about ${m.about} is not a thing of the SDD (R-S35 E-ACC-ABOUT)`);
      if ((m.role === null) !== (m.about === null || m.about === 'record')) push(`attribute ${m.key}: role ${m.role} with about ${m.about} (R-S37)`);
      if (m.relation !== null) {
        const owner = m.source?.owner;
        if (!permittedProperty(m.relation)) push(`attribute ${m.key}: relation ${m.relation} not a permitted object property (R-S42)`);
        else if (m.about === owner || m.about === null || m.about === 'record' || !tk.has(m.about)) push(`attribute ${m.key}: a relation where none can be (R-S42)`);
        else { // R-S35, R-S42 (2026-12-13, F2): an owning type with no mapping leaves only the domain side unjudged; the range side is judged
          const v = rs8(m.relation, types.has(owner) ? types.get(owner).referentClass : null, tk.get(m.about).class);
          if (v.verdict === 'error') push(`attribute ${m.key}: relation ${m.relation} fails R-S8 (R-S35, R-S42): ${JSON.stringify(v.failures)}`);
        }
      }
    }
    if ((m.kind === 'reference' || m.kind === 'containment') && m.relation !== 'sdd:NoRelation') {
      const [a, b] = m.kind === 'reference' ? [m.source?.owner, m.source?.target] : [m.source?.child, m.source?.container];
      const A = types.get(a), B = types.get(b);
      if (A && B) { const v = rs8(m.relation, A.referentClass, B.referentClass); if (v.verdict === 'error') push(`${m.key}: relation ${m.relation} fails R-S8 (R-S35 E-ACC-RANGE): ${JSON.stringify(v.failures)}`); }
    }
  }
  const sortedOpen = [...(o.open || [])].sort(jsOrder);
  if (JSON.stringify(o.open) !== JSON.stringify(sortedOpen)) push('open not sorted (R-S17)');
  for (const k of o.open || []) if (maps.some((m) => m.key === k)) push(`${k} both mapped and open`);
  return P;
}

// ---- C-S7 v1.0 (R-S17 R1 to R8, R-S40): which previous mappings carry onto the current slots. `slots`: [{key, kind,
// itemSha256, ends}] with ends [owner] for an attribute, [owner, target] for a reference, [child, container] for a
// containment. `sameSource`: R7 (NSC contractId; true for Jira input).
function ownTermsPass(m) {
  if (m.kind === 'type') return permittedClass(m.recordClass) && isIce(m.recordClass) && permittedClass(m.referentClass);
  if (m.kind === 'attribute') return (m.iceClass === null || (permittedClass(m.iceClass) && isIce(m.iceClass))) && (m.relation == null || (permittedProperty(m.relation)));
  if (m.relation === 'sdd:NoRelation') return m.kind === 'containment';
  return permittedProperty(m.relation);
}
export function carriedV1(prev, slots, sameSource) {
  const out = new Set(), things = new Map((prev.things || []).map((t) => [t.key, t]));
  if (prev.environment?.termListSha256 !== TERMS_SHA256 || !sameSource) return { carried: out, things: new Set() }; // R2, R7
  const S = new Map(slots.map((s) => [s.key, s])), P = new Map(prev.mappings.map((m) => [m.key, m]));
  for (const [k, m] of P) { const s = S.get(k); if (s && s.kind === m.kind && s.itemSha256 === m.source?.itemSha256 && ownTermsPass(m)) out.add(k); } // R1, R6 own terms
  const typeCls = (t) => (out.has(t) && P.get(t)?.kind === 'type' ? P.get(t).referentClass : null);
  for (const k of [...out]) { // R6 domain and range, with the Agent rule, against the types as carried
    const m = P.get(k), s = S.get(k);
    if ((m.kind === 'reference' || m.kind === 'containment') && m.relation !== 'sdd:NoRelation') {
      const [a, b] = s.ends.map(typeCls); if (a !== null && b !== null && rs8(m.relation, a, b).verdict === 'error') out.delete(k);
    }
    // R-S17 R6 (2026-12-13, F2): the range side, the class of the thing it is about, is judged even when the owning type
    // has no carried mapping; only the domain side waits (rs8 skips a null side)
    if (m.kind === 'attribute' && m.relation != null && things.has(m.about) && rs8(m.relation, typeCls(s.ends[0]), things.get(m.about).class).verdict === 'error') out.delete(k);
  }
  const reopened = (t) => P.get(t)?.kind === 'type' && !out.has(t); // R3, R4 (no further propagation)
  for (const k of [...out]) { const s = S.get(k); if (s.kind !== 'type' && s.ends.some(reopened)) out.delete(k); }
  // R-S40: a referent thing is carried iff its type's mapping is; any other thing iff at least one attribute about it is
  // still a slot, every such attribute satisfies R1 to R7 for itself (`out` as computed above), and its class passes R-S7.
  const carriedThings = new Set();
  for (const [k, t] of things) {
    if (P.get(k)?.kind === 'type') { if (out.has(k)) carriedThings.add(k); continue; }
    const about = prev.mappings.filter((m) => m.kind === 'attribute' && m.about === k && S.has(m.key));
    if (about.length && about.every((m) => out.has(m.key)) && permittedClass(t.class)) carriedThings.add(k);
  }
  // R8: an attribute about a thing carries only if that thing is carried.
  for (const k of [...out]) { const m = P.get(k); if (m.kind === 'attribute' && things.has(m.about) && !carriedThings.has(m.about)) out.delete(k); }
  return { carried: out, things: carriedThings };
}
// The slots of a Jira Inventory (R-S2, R-S4; item hash R-S1: sha256 of the entry's canonical bytes; a containment slot is
// `ct:` + its FL-CONTAINMENT flag's key, hashed as that flag).
export function jiraSlots(inv) {
  const out = [];
  for (const t of inv.objectTypes) out.push({ key: t.key, kind: 'type', itemSha256: sha(canon(t)), ends: [] });
  for (const a of inv.attributes) out.push(a.type === 'referenced_object' ? { key: a.key, kind: 'reference', itemSha256: sha(canon(a)), ends: [a.owner, a.target] } : { key: a.key, kind: 'attribute', itemSha256: sha(canon(a)), ends: [a.owner] });
  for (const f of inv.flags.filter((x) => x.code === 'FL-CONTAINMENT')) out.push({ key: 'ct:' + f.key, kind: 'containment', itemSha256: sha(canon(f)), ends: [f.key, f.container] });
  return out;
}
export function nscSlots(contract) {
  const h = NSCSPEC.itemHashes(contract);
  return NSCSPEC.slotsOf(contract).map((s) => ({ key: s.key, kind: s.kind, itemSha256: h.get(s.key), ends: s.kind === 'type' ? [] : s.kind === 'attribute' ? [s.owner] : s.kind === 'reference' ? [s.owner, s.target] : [s.child, s.container] }));
}
// The RerunPlan's lists and flags (R-S17, R-S19, R-S32, R-S33) for Jira input (`inv`) or NSC input (`contract`).
export function expectedPlanV1(prev, { inv, contract }) {
  const slots = inv ? jiraSlots(inv) : nscSlots(contract), same = inv ? true : prev.source?.contractId === contract.contractId;
  const { carried } = carriedV1(prev, slots, same);
  const part = NSCSPEC.partition(slots.map((s) => s.key), prev.mappings.map((m) => m.key), carried);
  let flags;
  if (contract) flags = NSCSPEC.expectedPlan(prev, contract).flags;
  else {
    flags = [];
    if (prev.source?.identification !== inv.source.identification) flags.push({ code: 'FL-KEY-SCHEME-CHANGED', key: null, previous: prev.source?.identification, current: inv.source.identification });
    if (prev.environment?.termListSha256 !== TERMS_SHA256) flags.push({ code: 'FL-TERMS-CHANGED', key: null, previous: prev.environment?.termListSha256, current: TERMS_SHA256 });
  }
  return { ...part, flags };
}
