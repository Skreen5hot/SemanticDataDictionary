// prop-008 M2: generator G4 and the V-S10 oracle (SDD-service v1.0 §7), written at the direction of Aaron Damiano
// (registrar) by Claude (an agent), from the specification text only. It shares no code with src/ and none with gen.cjs:
// gen.cjs requires it and runs the two against its own C-S4 and C-S6.
//
//   oracle(rel, gDom, gRan)   R-S8 with its Agent rule, judged independently: 'pass', 'agent' (W-CHK-RANGE-AGENT) or
//                             'error' (E-CHK-RANGE). Written top-down (descendant sets of Agent and of material entity,
//                             and each class's ancestor set by a breadth-first walk), where gen.cjs walks up.
//   groups(gDom, gRan)        R-S42's three candidate groups for a pair, each sorted by CURIE.
//   vs10Triples(seed, n)      V-S10's sample: n seeded (property, class, class) triples over every permitted object
//                             property and every pair of permitted classes, plus every property naming Agent in its
//                             domain or range with every class under material entity, on each side.
//   g4(seed, prompt)          G4: a correct reply with things for one prompt's batch ({slots, known, skeleton, batch}),
//                             the reply's R-S36/R-S37 mutations, each with the code it must raise, and decisions drawn
//                             as G4 says (relations from the three groups, confirmations for 0–100 % of the things
//                             classed as information content, 0–3 merges and 0–3 splits, valid and invalid).
//                             Revised 2026-12-12 (registrar's review of M2): each confirmation is an entry
//                             {thing, by, at} whose by and at are drawn apart from the act's, some malformed.
//   confirmationsMalformed(d) R-S39's entry form, judged independently (E-USAGE expected when true).
//   expectedConfirmation(d, id) R-S38's selected entry's {by, at} for the reply thing id, or null.
//   g4MergeSplit(r, ...)      (2026-12-12, V-S9) a merge, then a split of its survivor (information content), the
//                             pair's only confirmation entry naming the thing merged away (W-CS6-Δ60's case).
//                             Review of M3 (2026-12-12): g4 adds R-S36's mutation, a type naming another type's known
//                             key before and after it, only the wrong type refused.
//   sides(rel, gDom, gRan)    (2026-12-12, on the registrar's review of 758f7cb) R-S35's side for a reference or
//                             containment: each side 'pass', 'agent' or 'error', and the side named (or null).
//   g4Sides(seed, prompt)     G4 for that rule: a reply to a one-type prompt built with --previous full/sdd.jsonld
//                             (full/prompt-person.txt, full/prompt-server-ct.txt), the type's class and the relations
//                             drawn (a third naming Agent), a subset accepted, and the outcome the oracle expects over
//                             the SDD as written (the first refused key and R-S35's message, or no refusal).
//
//   node review/proposals/prop-008/aids/props.cjs [seed]   prints V-S10's verdict counts and group sizes
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..', '..');
const TERMS = JSON.parse(fs.readFileSync(path.join(ROOT, 'ontology/term-list.json'), 'utf8')).terms;
const BY_IRI = new Map(TERMS.map((t) => [t.iri, t])), BY_CURIE = new Map(TERMS.map((t) => [t.curie, t]));
const iri = (curie) => BY_CURIE.get(curie).iri;
const AGENT = iri('cco:ont00001017'), MATERIAL = iri('bfo:BFO_0000040'), ICE = iri('cco:ont00000958');

// children, then descendant-or-self sets (top-down)
const CHILDREN = new Map();
for (const t of TERMS) for (const s of t.superclasses || []) { if (!CHILDREN.has(s)) CHILDREN.set(s, []); CHILDREN.get(s).push(t.iri); }
const below = (top) => { const out = new Set([top]); const q = [top]; for (let i = 0; i < q.length; i++) for (const c of CHILDREN.get(q[i]) || []) if (!out.has(c)) { out.add(c); q.push(c); } return out; };
const UNDER_AGENT = below(AGENT), UNDER_MATERIAL = below(MATERIAL), UNDER_ICE = below(ICE);
const UP = new Map();
const upOf = (i) => { if (UP.has(i)) return UP.get(i); const out = new Set([i]); const q = [i]; for (let k = 0; k < q.length; k++) for (const s of (BY_IRI.get(q[k]) || {}).superclasses || []) if (!out.has(s)) { out.add(s); q.push(s); } UP.set(i, out); return out; };

const CLASSES = TERMS.filter((t) => t.permitted && t.kind === 'class').map((t) => t.curie).sort();
const THING_CLASSES = CLASSES.filter((c) => !UNDER_ICE.has(iri(c))), ICE_CLASSES = CLASSES.filter((c) => UNDER_ICE.has(iri(c)));
const PROPS = TERMS.filter((t) => t.permitted && t.kind === 'object_property').sort((a, b) => (a.curie < b.curie ? -1 : 1));
const NAMING_AGENT = PROPS.filter((p) => [...(p.domain || []), ...(p.range || [])].includes(AGENT)).map((p) => p.curie);
const MATERIAL_CLASSES = CLASSES.filter((c) => UNDER_MATERIAL.has(iri(c)));
const UNCHECKED = PROPS.filter((p) => !(p.domain || []).length && !(p.range || []).length).map((p) => p.curie);

function oracle(rel, gDom, gRan) {
  const p = BY_CURIE.get(rel); let failures = 0, agentOnly = true;
  const side = (required, given) => {
    for (const r of required || []) {
      if (upOf(iri(given)).has(r)) continue;
      failures++;
      const g = iri(given);
      const agentCase = (UNDER_AGENT.has(r) && UNDER_MATERIAL.has(g)) || (UNDER_AGENT.has(g) && UNDER_MATERIAL.has(r));
      if (!agentCase) agentOnly = false;
    }
  };
  side(p.domain, gDom); side(p.range, gRan);
  return failures === 0 ? 'pass' : agentOnly ? 'agent' : 'error';
}
function groups(gDom, gRan) {
  const a = [], b = [], c = [];
  for (const p of PROPS) {
    if (!(p.domain || []).length && !(p.range || []).length) { c.push(p.curie); continue; }
    const v = oracle(p.curie, gDom, gRan);
    if (v === 'pass') a.push(p.curie); else if (v === 'agent') b.push(p.curie);
  }
  return { a, b, c };
}

// mulberry32
const rngOf = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, xs) => xs[Math.floor(r() * xs.length)];
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));

function vs10Triples(seed, n) {
  const r = rngOf(seed), out = [];
  for (let i = 0; i < n; i++) out.push([pick(r, PROPS).curie, pick(r, CLASSES), pick(r, CLASSES)]);
  for (const p of NAMING_AGENT) for (const m of MATERIAL_CLASSES) { out.push([p, m, pick(r, CLASSES)]); out.push([p, pick(r, CLASSES), m]); }
  return out;
}

// ---------- G4 ----------
// prompt: { skeleton (sha256), batch, slots (the DATA lines, parsed), known (the KNOWN lines, parsed) }
function g4(seed, prompt) {
  const r = rngOf(seed);
  const types = prompt.slots.filter((s) => s.kind === 'type'), dataKeys = prompt.slots.map((s) => s.key);
  const knownKeys = new Map(prompt.known.map((k) => [k.key, k]));
  const things = [], mappings = [], classOf = new Map(); // classOf: thing id or known key -> class
  const ownThings = new Map(); // type key -> [ids]
  const ice = () => r() < 0.15;
  let n = 0;
  const newThing = (evidence) => { const id = 't' + ++n; const cls = ice() ? pick(r, ICE_CLASSES) : pick(r, THING_CLASSES); things.push({ id, class: cls, label: 'a thing ' + id, evidence, rationale: 'Generated (G4, seed ' + seed + ').' }); classOf.set(id, cls); return id; };
  const refClass = new Map(); // type key -> referentClass
  for (const t of types) {
    const ids = [];
    if (knownKeys.has(t.key) && r() < 0.5) { refClass.set(t.key, knownKeys.get(t.key).class); classOf.set(t.key, knownKeys.get(t.key).class); ids.push(t.key); }
    else ids.push(newThing([t.key]));
    for (let k = int(r, 0, 2); k > 0; k--) { const own = prompt.slots.filter((s) => s.kind === 'attribute' && s.owner === t.key).map((s) => s.key); ids.push(newThing(own.length && r() < 0.7 ? [pick(r, own)] : [t.key])); }
    ownThings.set(t.key, ids);
    if (!refClass.has(t.key)) refClass.set(t.key, classOf.get(ids[0]));
    mappings.push({ key: t.key, referent: ids[0], referentClass: refClass.get(t.key), recordClass: pick(r, ICE_CLASSES), rationale: 'Generated.' });
  }
  const anyThing = () => pick(r, [...things.map((x) => x.id), ...knownKeys.keys()]);
  for (const s of prompt.slots) {
    if (s.kind === 'attribute') {
      const u = r(); let about;
      if (u < 0.55 && ownThings.has(s.owner)) about = pick(r, ownThings.get(s.owner));
      else if (u < 0.75 && (things.length || knownKeys.size)) about = anyThing();
      else if (u < 0.9) about = 'record'; else about = null;
      const role = about === 'record' || about === null ? null : pick(r, ['designates', 'describes', 'prescribes']);
      mappings.push({ key: s.key, about, role, iceClass: r() < 0.9 ? pick(r, ICE_CLASSES) : null, rationale: 'Generated.' });
    } else if (s.kind === 'reference' || s.kind === 'containment') {
      const [o, t] = s.kind === 'reference' ? [s.owner, s.target] : [s.child, s.container];
      const ok = refClass.has(o) && refClass.has(t) ? groups(refClass.get(o), refClass.get(t)) : null;
      const pool = ok ? [...ok.a, ...ok.b, ...ok.c] : [];
      // sdd:NoRelation is a containment's only (R-S7, R-S14); a reference whose classes are not both given takes a
      // property of group (c), which R-S8 cannot fail
      const free = pool.length ? pool : UNCHECKED;
      mappings.push({ key: s.key, relation: s.kind === 'containment' && r() < 0.3 ? 'sdd:NoRelation' : pick(r, free), rationale: 'Generated.' });
    } else if (s.kind !== 'type') throw new Error('G4: unknown slot kind ' + s.kind);
  }
  // mappings in DATA order (types were pushed first)
  const order = new Map(dataKeys.map((k, i) => [k, i]));
  mappings.sort((a, b) => order.get(a.key) - order.get(b.key));
  const reply = { skeletonSha256: prompt.skeleton, batch: prompt.batch, things, mappings };
  const clone = () => JSON.parse(JSON.stringify(reply));
  const mutations = [];
  const typeMaps = (o) => o.mappings.filter((m) => 'referent' in m), attrMaps = (o) => o.mappings.filter((m) => 'about' in m);
  if (things.length >= 2) { const o = clone(); o.things[1].id = o.things[0].id; mutations.push(['a repeated id', o, 'E-CHK-THING-ID']); }
  if (things.length) { const o = clone(); o.things[0].evidence.push('at:Not In This Batch/G4'); mutations.push(['evidence outside the batch', o, 'E-CHK-EVIDENCE']); }
  if (types.length) { const o = clone(); typeMaps(o)[0].referent = 't999'; mutations.push(['an unknown referent', o, 'E-CHK-REFERENT']); }
  if (types.length >= 2) { const o = clone(); const [m0, m1] = typeMaps(o); m1.referent = m0.referent; m1.referentClass = m0.referentClass; mutations.push(['a referent shared', o, 'E-CHK-REFERENT']); }
  { const o = clone(); const m = typeMaps(o).find((x) => /^t\d+$/.test(x.referent)); if (m) { const other = THING_CLASSES.find((c) => c !== m.referentClass); m.referentClass = other; mutations.push(['a referent of another class', o, 'E-CHK-REFERENT-CLASS']); } }
  if (attrMaps(reply).length) { const o = clone(); attrMaps(o)[0].about = 'x9'; mutations.push(['a bad about', o, 'E-CHK-ABOUT']); }
  if (attrMaps(reply).length) { const o = clone(); const m = attrMaps(o)[0]; if (m.role === null) m.role = 'describes'; else m.role = null; mutations.push(['a role that does not fit', o, 'E-CHK-ROLE']); }
  // (2026-12-12, on the registrar's review of M3, R-S36) a type naming another type's known key, before and after that
  // type in skeleton order: the other type names its own known key, and only the wrong type has E-CHK-REFERENT. Drawn
  // without the generator's numbers (the nearest other type on each side of each known type), so no other draw moves.
  for (const [bi, B] of types.entries()) {
    if (!knownKeys.has(B.key)) continue;
    const cls = knownKeys.get(B.key).class;
    for (const A of [types[bi - 1], types[bi + 1]]) {
      if (!A) continue;
      const o = clone(); const mB = typeMaps(o).find((m) => m.key === B.key), mA = typeMaps(o).find((m) => m.key === A.key);
      mB.referent = B.key; mB.referentClass = cls; mA.referent = B.key; mA.referentClass = cls;
      mutations.push([`${A.key} names ${B.key}'s known key (${types.indexOf(A) < bi ? 'before' : 'after'} it)`, o, 'E-CHK-REFERENT', { only: A.key, value: B.key }]);
    }
  }
  return { reply, mutations, rng: r, classOf, refClass };
}

// Decisions for an accept of the validated reply (reportSha: the sha256 of its CheckReport). mode 'valid' asks for
// decisions that must succeed (every ICE thing confirmed, no merge or split); 'merge' for every ICE thing confirmed and
// exactly one merge of two different things, not both referents (only E-ACC-RELATION or E-ACC-RANGE may then refuse);
// 'drawn' for G4's ranges.
function g4Decisions(r, prompt, reply, reportSha, mode) {
  const valid = mode !== 'drawn';
  const decisions = prompt.slots.map((s) => ({ key: s.key, decision: 'accept' }));
  const ref = (id) => ({ report: reportSha, id });
  const ids = reply.things.map((t) => t.id);
  const ownerOf = new Map(prompt.slots.filter((s) => s.kind === 'attribute').map((s) => [s.key, s.owner]));
  const refClass = new Map(reply.mappings.filter((m) => 'referent' in m).map((m) => [m.key, m.referentClass]));
  const referentOf = new Map(reply.mappings.filter((m) => 'referent' in m).map((m) => [m.key, m.referent]));
  const classOf = new Map(reply.things.map((t) => [t.id, t.class]));
  for (const k of prompt.known) classOf.set(k.key, k.class);
  const relations = {};
  for (const m of reply.mappings.filter((x) => 'about' in x)) {
    const owner = ownerOf.get(m.key);
    if (m.about === null || m.about === 'record' || !refClass.has(owner) || referentOf.get(owner) === m.about || !classOf.has(m.about) || r() < 0.5) continue;
    const g = groups(refClass.get(owner), classOf.get(m.about)); const pool = [...g.a, ...g.b, ...g.c];
    if (pool.length) relations[m.key] = pick(r, pool);
  }
  const iceIds = reply.things.filter((t) => UNDER_ICE.has(iri(t.class))).map((t) => t.id);
  const share = valid ? 1 : r();
  // (revised 2026-12-12 on the registrar's review of M2) each entry {thing, by, at} with its by and at drawn apart from
  // the act's (by 'Aaron Damiano', acceptance.at 2026-10-27T18:00:00Z): one or two entries per confirmed thing, times
  // before, equal to and after the act's, some equal to each other; in drawn decisions some entries name things not
  // classed as information content (no effect), and some decisions carry a malformed entry (E-USAGE)
  const entry = (id) => ({ thing: ref(id), by: pick(r, NAMES), at: pick(r, TIMES) });
  const confirmations = [];
  for (const id of iceIds) if (r() < share) for (let k = int(r, 1, 2); k > 0; k--) confirmations.push(entry(id));
  if (!valid) for (const id of ids.filter((x) => !iceIds.includes(x))) if (r() < 0.1) confirmations.push(entry(id));
  for (let i = confirmations.length - 1; i > 0; i--) { const j = int(r, 0, i); [confirmations[i], confirmations[j]] = [confirmations[j], confirmations[i]]; }
  let malformed = null;
  if (!valid && r() < 0.12) { malformed = pick(r, MALFORMED); if (malformed !== 'not an array') confirmations.splice(int(r, 0, confirmations.length), 0, MALFORM[malformed](ref(pick(r, ids.length ? ids : ['t1'])))); }
  const merges = [], splits = [];
  // most merges and splits are drawn valid (two different things, not both referents; a proper subset), the rest at random
  const referents = new Set(reply.mappings.filter((m) => 'referent' in m).map((m) => m.referent));
  // a reply thing no accepted mapping names is not a thing of the act (R-S39's construction writes only named things;
  // M2-NOTES): the valid draws merge only named things
  const named = ids.filter((id) => reply.mappings.some((m) => m.referent === id || m.about === id));
  if ((!valid || mode === 'merge') && ids.length >= 2) for (let k = mode === 'merge' ? 1 : int(r, 0, 3); k > 0; k--) {
    let a = pick(r, ids), b = pick(r, ids);
    if (mode === 'merge' || r() < 0.7) { const pairs = []; for (const x of named) for (const y of named) if (x < y && !(referents.has(x) && referents.has(y))) pairs.push([x, y]); if (pairs.length) [a, b] = pick(r, pairs); else if (mode === 'merge') break; }
    merges.push([ref(a), ref(b)]);
  }
  if (!valid && ids.length) for (let k = int(r, 0, 3); k > 0; k--) {
    const t = pick(r, ids); const about = reply.mappings.filter((m) => m.about === t).map((m) => m.key);
    splits.push({ thing: ref(t), attributes: about.length >= 2 && r() < 0.7 ? about.slice(0, int(r, 1, about.length - 1)) : about.length && r() < 0.7 ? about : [pick(r, prompt.slots).key] });
  }
  const d = { by: 'Aaron Damiano', decisions, nullEquivalents: {} };
  if (Object.keys(relations).length) d.relations = relations;
  if (confirmations.length) d.confirmations = confirmations;
  if (malformed === 'not an array') d.confirmations = { thing: ref(ids[0] || 't1'), by: 'Alice', at: '2026-10-27T17:00:00Z' };
  if (merges.length) d.merges = merges;
  if (splits.length) d.splits = splits;
  return d;
}
// (2026-12-12, V-S9 as amended for W-CS6-Δ60) Decisions for one act that merges two named reply things, then splits the
// survivor, the survivor classed as information content and the only confirmation entry for the pair naming the thing
// merged away. Every slot accepted, no relations, an entry for every other thing classed as information content. The
// survivor is judged here from R-S39's rules for two new things of one report: (1) a referent survives a thing that is
// not one; (4) else the earlier candidate key ('th:' + the first evidence key in JavaScript string order), then the
// earlier id. Returns { d, survivor, loser, moved, entry }, or null when the reply has no such pair.
function g4MergeSplit(r, prompt, reply, reportSha) {
  const ref = (id) => ({ report: reportSha, id });
  const ice = (id) => UNDER_ICE.has(iri(reply.things.find((t) => t.id === id).class));
  const referents = new Set(reply.mappings.filter((m) => 'referent' in m).map((m) => m.referent));
  const named = reply.things.map((t) => t.id).filter((id) => reply.mappings.some((m) => m.referent === id || m.about === id));
  const cand = (id) => 'th:' + reply.things.find((t) => t.id === id).evidence.slice().sort()[0];
  const survivorOf = (a, b) => {
    if (referents.has(a) !== referents.has(b)) return referents.has(a) ? a : b;
    const ca = cand(a), cb = cand(b);
    return ca < cb ? a : cb < ca ? b : a < b ? a : b;
  };
  const about = (ids) => reply.mappings.filter((m) => 'about' in m && ids.includes(m.about)).map((m) => m.key);
  const pairs = [];
  for (const a of named) for (const b of named) if (a < b && !(referents.has(a) && referents.has(b)) && ice(survivorOf(a, b)) && about([a, b]).length >= 2) pairs.push([a, b]);
  if (!pairs.length) return null;
  const [a, b] = pick(r, pairs); const survivor = survivorOf(a, b), loser = survivor === a ? b : a;
  const attrs = about([a, b]); for (let i = attrs.length - 1; i > 0; i--) { const j = int(r, 0, i); [attrs[i], attrs[j]] = [attrs[j], attrs[i]]; }
  const moved = attrs.slice(0, int(r, 1, attrs.length - 1));
  const entry = { thing: ref(loser), by: pick(r, NAMES), at: pick(r, TIMES) };
  const confirmations = [entry];
  for (const t of reply.things) if (t.id !== a && t.id !== b && ice(t.id)) confirmations.push({ thing: ref(t.id), by: pick(r, NAMES), at: pick(r, TIMES) });
  for (let i = confirmations.length - 1; i > 0; i--) { const j = int(r, 0, i); [confirmations[i], confirmations[j]] = [confirmations[j], confirmations[i]]; }
  const d = { by: 'Aaron Damiano', decisions: prompt.slots.map((s) => ({ key: s.key, decision: 'accept' })), nullEquivalents: {},
    confirmations, merges: [r() < 0.5 ? [ref(a), ref(b)] : [ref(b), ref(a)]], splits: [{ thing: ref(survivor), attributes: moved }] };
  return { d, survivor, loser, moved, entry };
}
const NAMES = ['Aaron Damiano', 'Alice', 'Bob', 'Carol'];
const TIMES = ['2025-12-31T23:59:59Z', '2026-10-27T17:00:00Z', '2026-10-27T18:00:00Z', '2026-11-02T09:30:00Z'];
const MALFORM = {
  'no by': (t) => ({ thing: t, at: '2026-10-27T17:00:00Z' }),
  'no at': (t) => ({ thing: t, by: 'Alice' }),
  'an empty by': (t) => ({ thing: t, by: '', at: '2026-10-27T17:00:00Z' }),
  'a by not a string': (t) => ({ thing: t, by: 7, at: '2026-10-27T17:00:00Z' }),
  'a time with a space': (t) => ({ thing: t, by: 'Alice', at: '2026-10-27 17:00:00' }),
  'a time with an offset': (t) => ({ thing: t, by: 'Alice', at: '2026-10-27T17:00:00+00:00' }),
  'a time with fractions': (t) => ({ thing: t, by: 'Alice', at: '2026-10-27T17:00:00.000Z' }),
  'month 13': (t) => ({ thing: t, by: 'Alice', at: '2026-13-27T17:00:00Z' }),
  'a bare reference': (t) => t,
  'a fourth member': (t) => ({ thing: t, by: 'Alice', at: '2026-10-27T17:00:00Z', note: 'x' }),
  'a thing not an object': (t) => ({ thing: t.id, by: 'Alice', at: '2026-10-27T17:00:00Z' }),
  'a thing with both forms': (t) => ({ thing: Object.assign({ key: 'ot:X' }, t), by: 'Alice', at: '2026-10-27T17:00:00Z' }),
  'null': () => null,
};
const MALFORMED = [...Object.keys(MALFORM), 'not an array'];

// R-S39's entry form, judged here apart from gen.cjs: true when decisions' confirmations is present and is not an array
// of entries {thing, by, at} (thing {key} or {report, id} with string members; by a non-empty string; at a UTC time
// YYYY-MM-DDTHH:MM:SSZ with a month 01-12, a day 01-31, an hour 00-23 and minutes and seconds 00-59)
function confirmationsMalformed(d) {
  if (!('confirmations' in d)) return false;
  if (!Array.isArray(d.confirmations)) return true;
  const obj = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
  const only = (x, ks) => Object.keys(x).length === ks.length && ks.every((k) => k in x);
  const time = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)Z$/.exec(s); return !!m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31 && +m[4] <= 23 && +m[5] <= 59 && +m[6] <= 59; };
  return !d.confirmations.every((e) => obj(e) && only(e, ['thing', 'by', 'at']) && obj(e.thing)
    && ((only(e.thing, ['key']) && typeof e.thing.key === 'string') || (only(e.thing, ['report', 'id']) && typeof e.thing.report === 'string' && typeof e.thing.id === 'string'))
    && typeof e.by === 'string' && e.by !== '' && typeof e.at === 'string' && time(e.at));
}

// R-S38's selection for a reply thing written by an act of g4Decisions' decisions (all references {report, id} of one
// report): the entries naming any thing of its merge component (itself, a thing merged into it, or, for a split's new
// thing, its original, which carries the original's label and so the same id), the latest `at`, of equal `at` the last
// in array order; {by, at} of that entry, or null
function expectedConfirmation(d, id) {
  const up = new Map(); const find = (x) => { while (up.has(x)) x = up.get(x); return x; };
  for (const [a, b] of d.merges || []) { const x = find(a.id), y = find(b.id); if (x !== y) up.set(x, y); }
  let best = null;
  for (const e of d.confirmations || []) if (find(e.thing.id) === find(id) && (best === null || !(e.at < best.at))) best = e;
  return best && { by: best.by, at: best.at };
}

// ---------- (2026-12-12, on the registrar's review of 758f7cb) R-S35's side for a reference or containment ----------
// Judged here apart from gen.cjs. Each side separately: a failure is a named domain (range) its class is not under; the
// side is 'error' when one of its failures is not an Agent case, 'agent' when it fails only by Agent cases, else 'pass'.
// The domain side is the owner (contained) type, the range side the target (container). Named: the domain when it is
// 'error' (whatever the range side is), else the range when it is 'error', else nothing (no refusal).
function sides(rel, gDom, gRan) {
  const p = BY_CURIE.get(rel);
  const one = (required, given) => {
    const g = iri(given); let error = false, agent = false;
    for (const r of required || []) {
      if (upOf(g).has(r)) continue;
      if ((UNDER_AGENT.has(r) && UNDER_MATERIAL.has(g)) || (UNDER_AGENT.has(g) && UNDER_MATERIAL.has(r))) agent = true; else error = true;
    }
    return error ? 'error' : agent ? 'agent' : 'pass';
  };
  const domain = one(p.domain, gDom), range = one(p.range, gRan);
  return { domain, range, named: domain === 'error' ? 'domain' : range === 'error' ? 'range' : null };
}
const labelled = (c) => { const t = BY_CURIE.get(c); return t && t.label ? `${c} (${t.label})` : c; };
const rs35Message = (side, rel, type, cls) => `The ${side} of ${labelled(rel)} does not admit ${type}, whose referentClass is ${labelled(cls)} in this SDD. Decide the relation or the type again.`;
// G4 sides: a reply to a prompt built with --previous full/sdd.jsonld whose one type is decided with a drawn referent class
// (its own known key with its known class, or a new thing of a class drawn from the classes not information content)
// and whose references and containments carry drawn relations, a third of them naming Agent. A reference from the type
// to itself is the only one C-S4 checks (both ends in the reply); its relation is drawn mostly from the pair's three
// groups, so most replies validate. The decisions accept a drawn non-empty subset of the batch's slots. The expected
// outcome is computed here over the SDD as written: every reference and containment of full/sdd.jsonld, its relation the
// reply's if accepted, else full/sdd.jsonld's (carried), each end's class the reply's type if accepted, else full/sdd.jsonld's;
// the first key in code-unit order whose side is named is refused, with R-S35's message. Returns { reply, decisions,
// cs4Error (the key C-S4 must refuse E-CHK-RANGE, or null), expected (null or {key, message}), category }.
let FULL_SDD = null;
function g4Sides(seed, prompt) {
  if (!FULL_SDD) FULL_SDD = JSON.parse(fs.readFileSync(path.join(ROOT, 'fixtures/witnesses/full/sdd.jsonld'), 'utf8'));
  const r = rngOf(seed);
  const known = new Map(prompt.known.map((k) => [k.key, k.class]));
  const type = prompt.slots.filter((s) => s.kind === 'type'); if (type.length !== 1) throw new Error('G4 sides: one type per batch');
  const T = type[0].key;
  const things = []; let referent, cls;
  if (known.has(T) && r() < 0.3) { referent = T; cls = known.get(T); }
  else { referent = 't1'; cls = r() < 0.5 ? pick(r, MATERIAL_CLASSES.filter((c) => !UNDER_ICE.has(iri(c)))) : pick(r, THING_CLASSES); things.push({ id: 't1', class: cls, label: 'a thing t1', evidence: [T], rationale: 'Generated (G4 sides, seed ' + seed + ').' }); }
  const ends = (s) => (s.kind === 'reference' ? [s.owner, s.target] : [s.child, s.container]);
  const mappings = []; let cs4Error = null;
  for (const s of prompt.slots) {
    if (s.kind === 'type') { mappings.push({ key: s.key, referent, recordClass: pick(r, ICE_CLASSES), referentClass: cls, rationale: 'Generated.' }); continue; }
    if (s.kind !== 'reference' && s.kind !== 'containment') throw new Error('G4 sides: slot kind ' + s.kind);
    const [a, b] = ends(s); let rel;
    if (a === T && b === T) { const g = groups(cls, cls); const pool = [...g.a, ...g.b, ...g.c]; rel = r() < 0.8 && pool.length ? pick(r, pool) : pick(r, PROPS).curie; if (oracle(rel, cls, cls) === 'error') cs4Error = cs4Error || s.key; }
    else rel = s.kind === 'containment' && r() < 0.15 ? 'sdd:NoRelation' : r() < 0.35 ? pick(r, NAMING_AGENT) : pick(r, PROPS.filter((p) => (p.domain || []).length || (p.range || []).length)).curie;
    mappings.push({ key: s.key, relation: rel, rationale: 'Generated.' });
  }
  const reply = { skeletonSha256: prompt.skeleton, batch: prompt.batch, things, mappings };
  let accepted = prompt.slots.filter(() => r() < 0.5).map((s) => s.key);
  if (!accepted.length) accepted = [pick(r, prompt.slots).key];
  const decisions = { by: 'Aaron Damiano', decisions: accepted.map((key) => ({ key, decision: 'accept' })), nullEquivalents: {} };
  // the SDD as written
  const classOf = (k) => (k === T && accepted.includes(T) ? cls : FULL_SDD.mappings.find((m) => m.key === k).referentClass);
  const relOf = (m) => (accepted.includes(m.key) ? mappings.find((x) => x.key === m.key).relation : m.relation);
  const failing = [];
  for (const m of FULL_SDD.mappings.filter((x) => x.kind === 'reference' || x.kind === 'containment').sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0))) {
    const rel = relOf(m); if (rel === 'sdd:NoRelation') continue;
    const [d, g] = m.kind === 'reference' ? [m.source.owner, m.source.target] : [m.source.child, m.source.container];
    const sd = sides(rel, classOf(d), classOf(g));
    if (sd.named) failing.push({ key: m.key, message: rs35Message(sd.named, rel, sd.named === 'domain' ? d : g, classOf(sd.named === 'domain' ? d : g)), category: `${sd.domain}/${sd.range}${d === g ? ' (a type to itself)' : ''}: ${sd.named}` });
    else if (sd.domain === 'agent' || sd.range === 'agent') if (accepted.includes(m.key)) failing.agentOnly = (failing.agentOnly || 0) + 1;
  }
  const expected = failing.length ? { key: failing[0].key, message: failing[0].message } : null;
  return { reply, decisions, cs4Error, expected, category: failing.length ? failing[0].category : failing.agentOnly ? 'agent only: written' : 'pass: written' };
}

// ---------- (2026-12-13, on the registrar's review of eb3de95) G4 as amended: R-S43, F1, F2, F3, F5 ----------
// Judged here apart from gen.cjs, from R-S18, R-S35, R-S39, R-S40 and R-S43 as revised.
//
// g4Attribute(r, d, reportShas, opts)  R-S43: gives 0-100 % of d's decisions entries, merges and splits their own
//                             attribution (by and at drawn apart from the act's and from one another, ties included; an
//                             entry's report one of the supplied reports, all of which cover every key of the batch),
//                             and with probability opts.malformed one malformed attribution. Returns { d, fault }, fault
//                             attributionFault's expected detail (or null).
// attributionFault(d, shas)   R-S43's first fault: decisions, then merges, then splits, each in order; per entry in the
//                             order R-S43 lists; null when none (R-S39's confirmations come after, judged apart).
// expectedAttributed(base, d, act)  the SDD written with d's attributions, from the SDD written without them (base: the
//                             same act with the same reports, no by or at anywhere): every mapping accepted in the act
//                             takes its entry's by and at, else the act's; every thing written with the act's acceptance
//                             (in base, exactly {by: act.by, at: act.at}) takes the latest attribution bearing on it
//                             (its accepted mappings in key order, then the merge it survives, then the split that made it
//                             or was applied to it; latest by at as strings, of equal at the last). Supports at most one
//                             merge and one split (the G4 modes 'valid', 'merge' and 'merge-split').
// g4RejectedReferent(r, prompt, reply, sha)  F3: decisions accepting every slot but one type T and the attributes about its referent, whose reply referent a
//                             merge or split of the act names ({report, id} or {key: T}); expected E-ACC-THING-ACT with
//                             T's key and R-S39's message. Also gives a confirmation naming it, which has no effect.
// g4OwnerRejected(r, prompt, reply)  F2: decisions rejecting one type T and its attributes about T's referent, accepting
//                             the rest, relations drawn at random on T's other attributes; expected over the SDD as
//                             written: only the range side (the thing's class) is judged; the first key in code-unit order
//                             whose range side fails by an error is refused E-ACC-RANGE with R-S35's thing message.
// survivorOfKeys(prev, a, b)  R-S39's survivor of two things of the previous SDD (rules 1 and 3).
const ATIMES = ['2025-12-31T23:59:59Z', '2026-10-27T17:00:00Z', '2026-10-27T18:00:00Z', '2026-12-13T10:00:00Z', '2026-12-13T10:05:00Z', '2026-12-13T12:00:00Z'];
const BAD_TIMES = ['2026-12-13 10:05', '2026-12-13T10:05:00+00:00', '2026-12-13T10:05:00.000Z', '2026-13-13T10:05:00Z', '2026-12-13T24:00:00Z'];
const isTime = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)Z$/.exec(s); return !!m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31 && +m[4] <= 23 && +m[5] <= 59 && +m[6] <= 59; };
const isObj = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
const isRefP = (t) => isObj(t) && ((Object.keys(t).length === 1 && typeof t.key === 'string') || (Object.keys(t).length === 2 && typeof t.report === 'string' && typeof t.id === 'string'));
const isPairP = (x) => Array.isArray(x) && x.length === 2 && isRefP(x[0]) && isRefP(x[1]);
function attributionFault(d, shas) {
  const attr = (what, e, i) => {
    if (typeof e.by !== 'string' || e.by === '') return `${what}[${i}].by must be a non-empty string`;
    if (typeof e.at !== 'string' || !isTime(e.at)) return `${what}[${i}].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ`;
    return null;
  };
  for (const [i, e] of (d.decisions || []).entries()) {
    if (('by' in e) !== ('at' in e)) return `decisions[${i}] must carry both by and at, or neither`;
    if ('by' in e) { const f = attr('decisions', e, i); if (f) return f; }
    if ('report' in e && !shas.includes(e.report)) return `decisions[${i}].report must be the sha256 of a supplied check report`;
  }
  for (const [i, m] of (d.merges || []).entries()) {
    if (isPairP(m)) continue;
    if (!isObj(m) || Object.keys(m).length !== 3 || !('pair' in m && 'by' in m && 'at' in m) || !isPairP(m.pair)) return `merges[${i}] must be a pair of thing references, or an object whose only members are pair, by and at`;
    const f = attr('merges', m, i); if (f) return f;
  }
  for (const [i, s] of (d.splits || []).entries()) {
    if (('by' in s) !== ('at' in s)) return `splits[${i}] must carry both by and at, or neither`;
    if ('by' in s) { const f = attr('splits', s, i); if (f) return f; }
  }
  return null;
}
function g4Attribute(r, d0, reportShas, opts = {}) {
  const d = JSON.parse(JSON.stringify(d0));
  const p = r();
  const at = () => pick(r, ATIMES), by = () => pick(r, NAMES);
  for (const e of d.decisions) {
    if (r() < p) { e.by = by(); e.at = at(); }
    if (reportShas.length > 1 ? r() < Math.max(p, 0.5) : r() < p / 2) e.report = pick(r, reportShas);
  }
  if (d.merges) d.merges = d.merges.map((m) => (r() < p ? { pair: m, by: by(), at: at() } : m));
  if (d.splits) for (const s of d.splits) if (r() < p) { s.by = by(); s.at = at(); }
  if (r() < (opts.malformed || 0)) {
    const where = [];
    d.decisions.forEach((e, i) => where.push(['d', i])); (d.merges || []).forEach((m, i) => where.push(['m', i])); (d.splits || []).forEach((s, i) => where.push(['s', i]));
    const [w, i] = pick(r, where);
    if (w === 'd') { const e = d.decisions[i]; const f = pick(r, ['by alone', 'at alone', 'empty by', 'by not a string', 'bad at', 'report not supplied', 'report not a string']);
      if (f === 'by alone') { e.by = by(); delete e.at; } else if (f === 'at alone') { e.at = at(); delete e.by; } else if (f === 'empty by') { e.by = ''; e.at = at(); } else if (f === 'by not a string') { e.by = 7; e.at = at(); }
      else if (f === 'bad at') { e.by = by(); e.at = pick(r, BAD_TIMES); } else if (f === 'report not supplied') e.report = '0'.repeat(64); else e.report = 5; }
    else if (w === 'm') { const m = d.merges[i]; const pair = Array.isArray(m) ? m : m.pair; const f = pick(r, ['a fourth member', 'no at', 'not a pair', 'empty by', 'bad at']);
      d.merges[i] = f === 'a fourth member' ? { pair, by: by(), at: at(), note: 'x' } : f === 'no at' ? { pair, by: by() } : f === 'not a pair' ? [pair[0]] : f === 'empty by' ? { pair, by: '', at: at() } : { pair, by: by(), at: pick(r, BAD_TIMES) }; }
    else { const s = d.splits[i]; const f = pick(r, ['by alone', 'empty by', 'bad at']);
      if (f === 'by alone') { s.by = by(); delete s.at; } else if (f === 'empty by') { s.by = ''; s.at = at(); } else { s.by = by(); s.at = pick(r, BAD_TIMES); } }
  }
  return { d, fault: attributionFault(d, reportShas) };
}
// the same decisions with every by and at of entries, merges and splits removed (reports kept): the act's structure
function withoutAttributions(d0) {
  const d = JSON.parse(JSON.stringify(d0));
  for (const e of d.decisions) { delete e.by; delete e.at; }
  if (d.merges) d.merges = d.merges.map((m) => (Array.isArray(m) ? m : m.pair));
  if (d.splits) for (const s of d.splits) { delete s.by; delete s.at; }
  return d;
}
const later = (best, a) => (best === null || !(a.at < best.at) ? a : best); // of equal at, the last
function expectedAttributed(base0, d, act) {
  const base = JSON.parse(JSON.stringify(base0));
  const entry = new Map(d.decisions.map((e) => [e.key, e]));
  const accepted = new Set(d.decisions.filter((e) => e.decision === 'accept').map((e) => e.key));
  const accOf = (k) => { const e = entry.get(k); return 'by' in e ? { decision: 'accepted', by: e.by, at: e.at } : { decision: 'accepted', by: act.by, at: act.at }; };
  for (const m of base.mappings) if (accepted.has(m.key)) m.acceptance = accOf(m.key);
  const merges = d.merges || [], splits = d.splits || [];
  if (merges.length > 1 || splits.length > 1) throw new Error('expectedAttributed: at most one merge and one split');
  const own = (x) => (isObj(x) && 'by' in x ? { by: x.by, at: x.at } : { by: act.by, at: act.at });
  // a reference to a thing written: {key} by key; {report, id} by the reply thing's label and its provenance's report
  const written = (ref) => base.things.filter((t) => t.splitFrom === null && ('key' in ref ? t.key === ref.key : t.label === 'a thing ' + ref.id && t.provenance.checkReportSha256 === ref.report));
  let survivor = null;
  if (merges.length) { const pair = Array.isArray(merges[0]) ? merges[0] : merges[0].pair; const s = [...written(pair[0]), ...written(pair[1])]; if (s.length !== 1) throw new Error('expectedAttributed: the merge survivor'); survivor = s[0].key; }
  let original = null, made = null;
  if (splits.length) { const o = written(splits[0].thing); original = o.length === 1 ? o[0].key : survivor; const n = base.things.filter((t) => t.splitFrom === original); if (n.length !== 1) throw new Error('expectedAttributed: the split'); made = n[0].key; }
  for (const t of base.things) {
    if (t.acceptance.by !== act.by || t.acceptance.at !== act.at) continue; // not written with the act's acceptance
    let best = null;
    for (const m of base.mappings.slice().sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))) if (accepted.has(m.key) && (m.about === t.key || (m.kind === 'type' && m.key === t.key))) best = later(best, m.acceptance);
    if (t.key === survivor) best = later(best, own(merges[0]));
    if (t.key === original || t.key === made) best = later(best, own(splits[0]));
    t.acceptance = best ? { decision: 'accepted', by: best.by, at: best.at } : { decision: 'accepted', by: act.by, at: act.at };
  }
  return base;
}
function g4RejectedReferent(r, prompt, reply, sha) {
  const ref = (id) => ({ report: sha, id });
  const typeMaps = reply.mappings.filter((m) => 'referent' in m && /^t\d+$/.test(m.referent));
  if (!typeMaps.length) return null;
  const T = pick(r, typeMaps); const rT = T.referent;
  const referents = new Set(reply.mappings.filter((m) => 'referent' in m).map((m) => m.referent));
  const named = reply.things.map((t) => t.id).filter((id) => id !== rT && reply.mappings.some((m) => m.referent === id || m.about === id));
  // the type and every attribute about its referent rejected, so that nothing accepted names the thing not written
  const out = new Set([T.key, ...reply.mappings.filter((m) => 'about' in m && m.about === rT).map((m) => m.key)]);
  const decisions = prompt.slots.map((s) => ({ key: s.key, decision: out.has(s.key) ? 'reject' : 'accept' }));
  const confirmations = reply.things.filter((t) => UNDER_ICE.has(iri(t.class))).map((t) => ({ thing: ref(t.id), by: pick(r, NAMES), at: pick(r, TIMES) }));
  const target = r() < 0.5 ? ref(rT) : { key: T.key };
  const attrs = prompt.slots.filter((s) => s.kind === 'attribute').map((s) => s.key);
  const form = named.length && r() < 0.6 ? 'merge' : 'split';
  const d = { by: 'Aaron Damiano', decisions, nullEquivalents: {} };
  if (confirmations.length) d.confirmations = confirmations;
  if (form === 'merge') { const x = ref(pick(r, named)); d.merges = [r() < 0.5 ? [x, target] : [target, x]]; }
  else d.splits = [{ thing: target, attributes: attrs.length ? [pick(r, attrs)] : [T.key] }];
  const noEffect = Object.assign({}, d, { confirmations: [...(d.confirmations || []), { thing: target, by: pick(r, NAMES), at: pick(r, TIMES) }] }); delete noEffect.merges; delete noEffect.splits;
  const without = Object.assign({}, d); delete without.merges; delete without.splits;
  return { d, noEffect, without, form, target: 'key' in target ? 'key' : 'report', expected: { code: 'E-ACC-THING-ACT', key: T.key, message: `A merge or split names ${T.key}, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.` }, referentIsOther: referents.size > 1 };
}
const rangeSide = (rel, cls) => sides(rel, cls, cls).range; // the domain's verdict is ignored
const thingMessage = (rel, thing, cls) => `The range of ${labelled(rel)} does not admit ${thing}, whose class is ${labelled(cls)} in this SDD. Decide the relation or the thing again.`;
// R-S39's keys for an act with one report and no previous SDD, judged here: a referent of an accepted type is keyed by
// the type's key; a reply thing an accepted attribute is about is keyed 'th:' + its first evidence key in code-unit
// order, in order of that candidate key, then of id (JavaScript string order), with the smallest #n (n >= 2) free when the key is taken; a known
// key is its own. Returns id or key -> key.
function singleActKeys(reply, accepted) {
  const out = new Map(); const taken = new Set();
  for (const m of reply.mappings) if ('referent' in m && accepted.has(m.key)) { out.set(m.referent, m.key); taken.add(m.key); }
  const ids = [...new Set(reply.mappings.filter((m) => 'about' in m && accepted.has(m.key) && /^t\d+$/.test(m.about || '') && !out.has(m.about)).map((m) => m.about))];
  const cand = (id) => 'th:' + reply.things.find((t) => t.id === id).evidence.slice().sort()[0];
  ids.sort((a, b) => (cand(a) < cand(b) ? -1 : cand(a) > cand(b) ? 1 : a < b ? -1 : a > b ? 1 : 0));
  for (const id of ids) { let k = cand(id); if (taken.has(k)) { let n = 2; while (taken.has(k + '#' + n)) n++; k = k + '#' + n; } out.set(id, k); taken.add(k); }
  return (x) => (out.has(x) ? out.get(x) : x);
}
function g4OwnerRejected(r, prompt, reply, sha) {
  const typeMaps = reply.mappings.filter((m) => 'referent' in m);
  const ownerOf = new Map(prompt.slots.filter((s) => s.kind === 'attribute').map((s) => [s.key, s.owner]));
  const cands = typeMaps.filter((t) => reply.mappings.some((m) => 'about' in m && ownerOf.get(m.key) === t.key && m.about !== null && m.about !== 'record' && m.about !== t.referent));
  if (!cands.length) return null;
  const T = pick(r, cands);
  const classOf = new Map(reply.things.map((t) => [t.id, t.class])); for (const k of prompt.known) classOf.set(k.key, k.class);
  const rejected = new Set([T.key, ...reply.mappings.filter((m) => 'about' in m && m.about === T.referent).map((m) => m.key)]);
  const decisions = prompt.slots.map((s) => ({ key: s.key, decision: rejected.has(s.key) ? 'reject' : 'accept' }));
  const keyOf = singleActKeys(reply, new Set(decisions.filter((e) => e.decision === 'accept').map((e) => e.key)));
  const relations = {}; const failing = [];
  for (const m of reply.mappings.filter((x) => 'about' in x && ownerOf.get(x.key) === T.key && !rejected.has(x.key) && x.about !== null && x.about !== 'record')) {
    const rel = r() < 0.3 ? pick(r, NAMING_AGENT) : pick(r, PROPS.filter((x) => x.curie !== 'sdd:NoRelation')).curie; relations[m.key] = rel;
    if (rangeSide(rel, classOf.get(m.about)) === 'error') failing.push({ key: m.key, message: thingMessage(rel, keyOf(m.about), classOf.get(m.about)) });
  }
  failing.sort((a, b) => (a.key < b.key ? -1 : 1));
  const confirmations = reply.things.filter((t) => UNDER_ICE.has(iri(t.class))).map((t) => ({ thing: { report: sha, id: t.id }, by: pick(r, NAMES), at: pick(r, TIMES) }));
  return { T: T.key, decisions, relations, confirmations, expected: failing.length ? { code: 'E-ACC-RANGE', key: failing[0].key, message: failing[0].message } : null };
}
// R-S39's survivor of two things of the previous SDD prev (an SDD object): (1) a referent (its key a type mapping's key
// in prev) survives a thing that is not one; (3) else the earlier acceptance.at, then the earlier key
function survivorOfKeys(prev, a, b) {
  const isRef = (k) => prev.mappings.some((m) => m.kind === 'type' && m.key === k);
  if (isRef(a) !== isRef(b)) return isRef(a) ? a : b;
  const ta = prev.things.find((t) => t.key === a).acceptance.at, tb = prev.things.find((t) => t.key === b).acceptance.at;
  return ta < tb ? a : tb < ta ? b : a < b ? a : b;
}

// ---------- (2026-12-14) V-S9 as revised on the registrar's review of c9204a6, §5: reproducible from the seed alone ----------
// Every draw below is a function of the rng it is given, so of the seed; nothing reads a clock or a value a command wrote.
// vs9Times(r, n)              n different act times of the fixed form, increasing, all in 2027: apart from every
//                             attribution time vs9Attribute draws (2026), so an act's time never equals an attribution's.
//                             In this model a command's run window is the act's time itself (start = exit).
// vs9Attribute(r, d, dflt)    a copy of d in which every decisions entry decided accept, every merge and every split
//                             carries its own by and at (R-S43), a name of NAMES and a time of 2026, one in four from a
//                             pool of two so that ties of at occur; with dflt (the set "V-S9 default time") each of them
//                             independently with probability 1/2 carries none, so that it takes the act's.
// vs9Own(d)                   the attributions d carries: by, at of each accepted entry, merge and split that has its own.
const pad2 = (n) => String(n).padStart(2, '0');
const drawTime = (r, year) => `${year}-${pad2(int(r, 1, 12))}-${pad2(int(r, 1, 28))}T${pad2(int(r, 0, 23))}:${pad2(int(r, 0, 59))}:${pad2(int(r, 0, 59))}Z`;
const VS9_TIES = ['2026-12-14T10:00:00Z', '2026-12-14T10:01:00Z'];
function vs9Times(r, n) { const xs = new Set(); while (xs.size < n) xs.add(drawTime(r, 2027)); return [...xs].sort(); }
function vs9Attribute(r, d0, dflt) {
  const d = JSON.parse(JSON.stringify(d0)); const own = () => !dflt || r() < 0.5;
  const at = () => (r() < 0.25 ? pick(r, VS9_TIES) : drawTime(r, 2026));
  for (const e of d.decisions) if (e.decision === 'accept' && own()) { e.by = pick(r, NAMES); e.at = at(); }
  if (d.merges) d.merges = d.merges.map((m) => (own() ? { pair: Array.isArray(m) ? m : m.pair, by: pick(r, NAMES), at: at() } : m));
  if (d.splits) for (const s of d.splits) if (own()) { s.by = pick(r, NAMES); s.at = at(); }
  return d;
}
function vs9Own(d) {
  const xs = d.decisions.filter((e) => e.decision === 'accept' && 'by' in e).map((e) => ({ by: e.by, at: e.at }));
  for (const m of d.merges || []) if (isObj(m) && 'by' in m) xs.push({ by: m.by, at: m.at });
  for (const s of d.splits || []) if ('by' in s) xs.push({ by: s.by, at: s.at });
  return xs;
}

module.exports = { vs9Times, vs9Attribute, vs9Own, isTime, attributionFault, g4Attribute, withoutAttributions, expectedAttributed, g4RejectedReferent, g4OwnerRejected, survivorOfKeys, oracle, groups, vs10Triples, g4, g4Decisions, g4MergeSplit, g4Sides, sides, confirmationsMalformed, expectedConfirmation, rngOf, NAMING_AGENT, MATERIAL_CLASSES, PROPS, CLASSES, UNDER_ICE, iri };

if (require.main === module) {
  const seed = +(process.argv[2] || 20261212);
  const tr = vs10Triples(seed, 100000); const v = { pass: 0, agent: 0, error: 0 };
  for (const [p, a, b] of tr) v[oracle(p, a, b)]++;
  const g = groups('cco:ont00001180', 'cco:ont00001180');
  console.log(JSON.stringify({ seed, triples: tr.length, verdicts: v, propertiesNamingAgent: NAMING_AGENT, materialClasses: MATERIAL_CLASSES.length, organizationPair: { a: g.a.length, b: g.b, c: g.c.length } }));
}
