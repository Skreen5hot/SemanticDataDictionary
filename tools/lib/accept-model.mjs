// The judge's model of C-S6 (`sdd accept`) in SDD-service v1.0: given the act's inputs, the refusal it must give or the
// things, retired things, mappings (keys and the v1.0 attribute members), open and retired keys of the SDD it must write.
// 2026-12-13 (the registrar's review of `eb3de95`): R-S43 (each decision's, merge's and split's own report, name and time;
// a thing's latest attribution and the tie rule; malformed attributions), R-S18's per-key messages (a retired thing), and
// M5-NOTES F1 (a known thing named again is re-accepted, R-S40), F2 (an attribute relation's range side judged with its
// owning type unmapped, R-S35), F3 (a merge or split naming a rejected type's referent, R-S39), F5 (merge history
// resolves, R-S39, R-S40).
// Written by the judge (an agent) from spec/sdd-service.md v1.0 only: R-S17 (carry, R8, retired history), R-S18
// (refusals and their order, the known binding), R-S35 (with its v1.0 checks and messages), R-S38 (confirmations),
// R-S39 (construction, keys, merges, splits, E-ACC-THING-ACT), R-S40 (things across a rerun) and R-S42 (relations). It
// shares no code with src/ or with the generator's aids/.
//
// Where the text leaves a case open, the model does not guess: it returns `ambiguous` with the reason, and the caller
// judges such an act only by the rules that do not depend on the reading (see `ambiguous` below).
import * as T from './things-spec.mjs';

const jsOrder = T.jsOrder;
const isTypeKey = (k, typeSlots) => typeSlots.has(k);
const provOf = (r) => ({ round: r.rep.round, batch: r.rep.batch, promptSha256: r.rep.promptSha256, proposalSha256: r.rep.proposalSha256, checkReportSha256: r.sha });
const clone = (o) => JSON.parse(JSON.stringify(o));
const refStr = (ref) => (ref && typeof ref === 'object' ? (typeof ref.key === 'string' && Object.keys(ref).length === 1 ? 'k:' + ref.key : 'r:' + ref.report + '|' + ref.id) : 'bad');

// R-S35's message for a reference or containment: the side and the type. `sides` are the sides that fail by an error (a
// failure that is not an Agent case). Restated on the registrar's review of `758f7cb`: both sides → the domain (the owner
// or contained type); the range alone → the range; the domain alone → the domain.
export function relationRangeMessage(rel, sides, types, bothSides = 'domain') {
  const L = (c) => (T.label(c) ? `${c} (${T.label(c)})` : c);
  const side = sides.has('domain') && sides.has('range') ? bothSides : sides.has('domain') ? 'domain' : 'range';
  const t = side === 'domain' ? types[0] : types[1];
  return `The ${side} of ${L(rel)} does not admit ${t.key}, whose referentClass is ${L(t.referentClass)} in this SDD. Decide the relation or the type again.`;
}

// Inputs:
//   skeleton   the Skeleton object (slots in skeleton order)
//   slots      T.jiraSlots(inv) or T.nscSlots(contract): key, kind, itemSha256, ends
//   prev       the --previous SDD object or null; prevSha its sha256
//   known      the --known SDD object or null; knownSha its sha256 (known defaults to prev for the binding)
//   reports    [{ rep, sha, paste: { sha, obj } }] in --checked order (rep the CheckReport, sha its file's sha256)
//   dec        the decisions object; skeletonSha the sha256 of the skeleton file; sameSource R-S17 R7 (true for Jira)
//   actAt      (R-S43) the act's own time, `YYYY-MM-DDTHH:MM:SSZ`, and actAtMax the latest it can be (the act's window);
//              an attribution falling inside that window cannot be ordered against the act's own and is flagged ambiguous
export function modelAccept({ skeleton, slots, prev = null, prevSha = null, known = null, knownSha = null, reports, dec, skeletonSha, sameSource = true, actAt = null, actAtMax = null }) {
  const ambiguous = [], readings = []; let preMerge = null;
  const refuse = (code, key, exit = 1, message, why) => ({ refusal: { code, key, exit, ...(message !== undefined ? { message } : {}), ...(why ? { why } : {}) }, ambiguous, readings, preMerge });
  // ---- malformed decisions (R-S18 refusal order: before every refusal of C-S6). R-S43: the first fault is looked for in
  // decisions, then merges, then splits, then confirmations (R-S39's detail)
  // Task H (judge; V-S9 g3/17 of h-s1-704f416…): R-S39's decisions shape, "`splits` (an array of `{thing, attributes}`,
  // `attributes` a non-empty array of attribute keys)": a split whose `attributes` is not that is a malformed decision,
  // E-USAGE (exit 2) before every other refusal (R-S18's order). The text fixes no detail for it, so no message is
  // expected, and it is checked first so that no fixed detail of another fault is expected in its place.
  if (Array.isArray(dec.splits) && dec.splits.some((sp) => sp && typeof sp === 'object' && !Array.isArray(sp) && !(Array.isArray(sp.attributes) && sp.attributes.length > 0 && sp.attributes.every((k) => typeof k === 'string')))) return refuse('E-USAGE', undefined, 2, undefined, 'shape');
  { const d = T.attributionsDetail(dec, new Set(reports.map((r) => r.sha))); if (d) return refuse('E-USAGE', undefined, 2, d, 'attribution'); }
  if ('confirmations' in dec) { const d = T.confirmationsDetail(dec.confirmations); if (d) return refuse('E-USAGE', undefined, 2, d, 'confirmation'); }
  // R-S15, R-S18, R-S23, R-S43 (2026-12-14, the registrar's ruling): a malformed `nullEquivalents` is E-USAGE among the
  // malformed decisions, after `confirmations` (W-CS6-Δ102 (g)) and before the binding and coverage refusals; its detail
  // names the first faulty member in key order. "An attribute decided accept": a slot of kind attribute whose entry in
  // `decisions` is `accept` (R-S15: "every attribute mapping MUST carry nullEquivalents").
  if ('nullEquivalents' in dec) {
    const ne = dec.nullEquivalents;
    if (ne === null || typeof ne !== 'object' || Array.isArray(ne)) return refuse('E-USAGE', undefined, 2, 'nullEquivalents must be an object', 'nullEquivalents');
    const kinds = new Map(skeleton.slots.map((x) => [x.key, x.kind])), dd = new Map((dec.decisions || []).map((d) => [d.key, d.decision]));
    for (const k of Object.keys(ne).sort(jsOrder)) {
      if (kinds.get(k) !== 'attribute' || dd.get(k) !== 'accept') return refuse('E-USAGE', undefined, 2, `nullEquivalents names ${k}, which is not an attribute decided "accept" in these decisions`, 'nullEquivalents');
      const v = ne[k]; if (!Array.isArray(v) || !v.every((x) => typeof x === 'string')) return refuse('E-USAGE', undefined, 2, `nullEquivalents gives ${k} a value that is not an array of strings`, 'nullEquivalents');
    }
  }
  // ---- R-S18
  for (const r of reports) if (r.rep.status !== 'validated') return refuse('E-ACC-UNVALIDATED');
  for (const r of reports) if (r.paste.sha !== r.rep.proposalSha256 || r.rep.skeletonSha256 !== skeletonSha) return refuse('E-ACC-MISMATCH');
  const knownSdd = known ? { obj: known, sha: knownSha } : prev ? { obj: prev, sha: prevSha } : null;
  for (const r of reports) if (r.rep.previousSddSha256 !== null && (!knownSdd || knownSdd.sha !== r.rep.previousSddSha256)) return refuse('E-ACC-MISMATCH');
  const slotKeys = skeleton.slots.map((s) => s.key), slotSet = new Set(slotKeys), kindOf = new Map(skeleton.slots.map((s) => [s.key, s.kind]));
  const typeSlots = new Set(skeleton.slots.filter((s) => s.kind === 'type').map((s) => s.key));
  const order = new Map(slotKeys.map((k, i) => [k, i]));
  const slotInfo = new Map(slots.map((s) => [s.key, s]));
  const decided = new Map((dec.decisions || []).map((d) => [d.key, d.decision]));
  const entryOf = new Map((dec.decisions || []).map((d) => [d.key, d]));
  // covering report of each key: the highest round; of equal rounds the first supplied (R-S18, R-S43 as ruled 2026-12-14,
  // option A: "Among reports with the same highest round, the first supplied wins"). R-S43: an entry's `report` names the report its mapping and provenance come from, in place of the
  // highest round; that report MUST cover the entry's key, else E-ACC-UNCOVERED with the entry's key.
  const cover = new Map();
  reports.forEach((r, i) => { for (const m of r.paste.obj.mappings) { const c = cover.get(m.key); if (!c || r.rep.round > c.r.rep.round) cover.set(m.key, { r, m, i }); else if (c && r.rep.round === c.r.rep.round && c.r !== r) cover.get(m.key).tie = true; } });
  const uncovered = [];
  for (const [k, e] of entryOf) {
    if (typeof e.report === 'string') {
      const r = reports.find((x) => x.sha === e.report), m = r && r.paste.obj.mappings.find((mm) => mm.key === k);
      if (!m) { uncovered.push(k); if (e.decision !== 'accept') ambiguous.push(`a reject entry's report does not cover ${k} (R-S43: a reject's report has no effect)`); } else cover.set(k, { r, m, own: true });
    } else if (!cover.has(k)) uncovered.push(k);
  }
  uncovered.sort(jsOrder);
  if (uncovered.length) return refuse('E-ACC-UNCOVERED', uncovered[0]);
  for (const k of decided.keys()) if (cover.get(k).tie && !cover.get(k).own) readings.push('tie: the first supplied of equal rounds');
  const accepted = [...decided].filter(([, d]) => d === 'accept').map(([k]) => k).sort((a, b) => order.get(a) - order.get(b));
  const acceptedSet = new Set(accepted);
  const replyIds = (r) => new Set((r.paste.obj.things || []).map((t) => t.id));
  const isReplyRef = (r, v) => typeof v === 'string' && replyIds(r).has(v);
  // R-S18: a later act's known things must be in --previous unchanged (class and label)
  if (known) {
    const kt = new Map((known.things || []).map((t) => [t.key, t])), pt = new Map((prev?.things || []).map((t) => [t.key, t]));
    const bad = []; // R-S18 (2026-12-13): the per-key message, its own for a thing --previous has retired
    const retiredPrev = new Set((prev?.retiredThings || []).map((t) => t.key));
    for (const k of accepted) {
      const { r, m } = cover.get(k); const names = [];
      if (kindOf.get(k) === 'type' && m.referent === k) names.push(k);
      if (kindOf.get(k) === 'attribute' && typeof m.about === 'string' && m.about !== 'record' && !isReplyRef(r, m.about)) names.push(m.about);
      for (const x of names) {
        const a = kt.get(x), b = pt.get(x); if (a && b && a.class === b.class && a.label === b.label) continue;
        const head = kindOf.get(k) === 'type' ? `${k} names the known thing ${x} as its referent, which` : `${k} is accepted about the known thing ${x}, which`;
        bad.push({ k, msg: retiredPrev.has(x) ? `${head} the previous SDD has retired; a retired thing is not accepted again.` : `${head} the previous SDD does not hold with the class and label it had when the reply was checked.`, retired: retiredPrev.has(x) });
        break;
      }
    }
    if (bad.length) { bad.sort((p, q) => jsOrder(p.k, q.k)); return refuse('E-ACC-MISMATCH', bad[0].k, 1, bad[0].msg, bad[0].retired ? 'retired' : 'per-key'); }
  }
  // ---- R-S17: carry of mappings, R-S40: carry and retirement of things
  const { carried, things: carriedThings } = prev ? T.carriedV1(prev, slots, sameSource) : { carried: new Set(), things: new Set() };
  const prevMap = new Map((prev?.mappings || []).map((m) => [m.key, m]));
  const prevThings = new Map((prev?.things || []).map((t) => [t.key, t]));
  const prevTypeKeys = new Set((prev?.mappings || []).filter((m) => m.kind === 'type').map((m) => m.key));
  const at = 'ACT'; // this act's acceptance time (masked by the caller)
  const act = { decision: 'accepted', by: dec.by, at };
  // mappings of the SDD: carried (not decided here) and accepted
  const mappings = new Map(); // key -> { kind, carried: bool, about, role, relation, rec (carried record) , cover }
  for (const k of slotKeys) {
    if (acceptedSet.has(k)) { const { r, m } = cover.get(k); mappings.set(k, { kind: kindOf.get(k), carried: false, r, m }); }
    else if (!decided.has(k) && carried.has(k)) mappings.set(k, { kind: kindOf.get(k), carried: true, rec: prevMap.get(k) });
  }
  const retired = [];
  for (const m of prev?.retired || []) if (!slotSet.has(m.key)) retired.push(m);
  for (const [k, m] of prevMap) if (!slotSet.has(k)) retired.push(m);
  // R-S40: retired things of this act: a referent thing whose type is removed; a thing about which no attribute is still
  // a slot. Kept: the previous retiredThings, except a type slot's key (R-S40, M3 review).
  const retiredThings = new Map();
  // a previous retired thing keyed by a type slot is not written, unless (F5) a `mergedInto` of the SDD written names it and
  // no thing of `things` has its key: judged at the end, on the SDD written
  const prevRetiredTypeSlot = new Map();
  for (const t of prev?.retiredThings || []) if (!typeSlots.has(t.key)) retiredThings.set(t.key, t); else prevRetiredTypeSlot.set(t.key, t);
  const retiredHere = new Set(); // the things this act's R-S40 judgment retires
  const sameTermList = prev && prev.environment?.termListSha256 === T.TERMS_SHA256;
  for (const [k, t] of prevThings) {
    const referent = prevTypeKeys.has(k);
    const gone = referent ? !slotSet.has(k) : !(prev.mappings.some((m) => m.kind === 'attribute' && m.about === k && slotSet.has(m.key)));
    if (gone) { retiredThings.set(k, { ...t, mergedInto: null }); retiredHere.add(k); }
  }
  if (prev && !sameTermList) ambiguous.length; // a term-list change carries no thing (carriedV1 already gives none)
  // ---- R-S39 construction
  const things = new Map(); // key -> { rec, prevThing, act, reply: {sha, id}|null, origin }
  for (const k of carriedThings) things.set(k, { rec: clone(prevThings.get(k)), prevThing: true, act: false, reply: null, origin: 'carried' });
  const replyThing = (r, id) => (r.paste.obj.things || []).find((t) => t.id === id);
  const newRec = (r, t, key) => ({ key, class: t.class, label: t.label, evidence: [...new Set(t.evidence)].sort(jsOrder), rationale: t.rationale, splitFrom: null, provenance: provOf(r), acceptance: act, confirmation: null });
  const byReply = new Map(); // 'sha|id' -> key (after keying)
  const pendingReply = []; // reply things that are not referents: { r, id, t }
  // referents first (keyed by the type's key)
  for (const k of accepted) {
    if (kindOf.get(k) !== 'type') continue;
    const { r, m } = cover.get(k);
    if (isReplyRef(r, m.referent)) { const t = replyThing(r, m.referent); things.set(k, { rec: newRec(r, t, k), prevThing: false, act: true, reply: { sha: r.sha, id: t.id }, origin: 'referent-new' }); byReply.set(r.sha + '|' + t.id, k); }
    else if (m.referent === k) {
      const p = prevThings.get(k);
      if (!p) { ambiguous.push(`known referent ${k} is not a thing of --previous`); continue; }
      // R-S40 (F1, *named again*): re-accepted whatever R-S40's judgment alone would make of it, and not in retiredThings
      if (retiredHere.has(k)) { retiredThings.delete(k); retiredHere.delete(k); }
      things.set(k, { rec: { ...clone(p), acceptance: act }, prevThing: true, act: true, reply: null, origin: 'reaccepted' });
    }
  }
  // R-S39 *Construction* (2026-12-14, the registrar's ruling on Q-D1, option C): the referent of a type rejected in this
  // act is not written, whatever names it: a reply thing that a supplied reply's mapping of that type names as `referent`
  // (as F3 reads a {report, id} reference), or the known thing keyed by the type's key (R-S40's exception). An attribute
  // accepted about it names nothing the SDD holds: E-ACC-ABOUT (below), with or without a confirmation.
  const rejTypeRefs = new Map();
  for (const [k, d] of decided) if (d === 'reject' && kindOf.get(k) === 'type') for (const r of reports) { const m = r.paste.obj.mappings.find((mm) => mm.key === k); if (m && isReplyRef(r, m.referent)) rejTypeRefs.set(r.sha + '|' + m.referent, k); }
  const UNWRITTEN = '\u0000not written: '; // an `about` that names a rejected type's referent
  // things named by accepted attributes
  for (const k of accepted) {
    if (kindOf.get(k) !== 'attribute') continue;
    const { r, m } = cover.get(k);
    if (isReplyRef(r, m.about) && rejTypeRefs.has(r.sha + '|' + m.about)) { readings.push('Q-D1 C: an accepted attribute about a rejected type\'s reply referent'); continue; }
    if (typeof m.about === 'string' && kindOf.get(m.about) === 'type' && decided.get(m.about) === 'reject') { readings.push('Q-D1 C: an accepted attribute about a rejected type\'s known referent'); continue; }
    if (isReplyRef(r, m.about)) { const id = r.sha + '|' + m.about; if (!byReply.has(id) && !pendingReply.some((x) => x.ref === id)) pendingReply.push({ r, id: m.about, ref: id, t: replyThing(r, m.about) }); }
    else if (typeof m.about === 'string' && m.about !== 'record') {
      const x = m.about, cur = things.get(x);
      if (cur && cur.origin === 'referent-new') { ambiguous.push(`${k} names known thing ${x}, which a type accepted in this act re-keys with a new referent`); continue; }
      if (cur && cur.act) continue;
      const p = prevThings.get(x);
      if (!p) { ambiguous.push(`${k} names known thing ${x}, not a thing of --previous`); continue; }
      // R-S40 (F1, *named again*): re-accepted, and not written to retiredThings
      if (retiredHere.has(x)) { retiredThings.delete(x); retiredHere.delete(x); }
      things.set(x, { rec: { ...clone(p), acceptance: act }, prevThing: true, act: true, reply: null, origin: 'reaccepted' });
    }
  }
  // keys of reply things: in order of candidate key, then report sha, then id; `#n` when taken by a thing keyed in this
  // SDD or one in retiredThings
  for (const x of pendingReply) x.candidate = T.candidateKey(x.t.evidence);
  pendingReply.sort((a, b) => jsOrder(a.candidate, b.candidate) || jsOrder(a.r.sha, b.r.sha) || jsOrder(a.id, b.id));
  for (const x of pendingReply) {
    const key = T.freeKey(x.candidate, new Set([...things.keys(), ...retiredThings.keys()]));
    things.set(key, { rec: newRec(x.r, x.t, key), prevThing: false, act: true, reply: { sha: x.r.sha, id: x.id }, origin: 'reply', candidate: x.candidate });
    byReply.set(x.ref, key);
  }
  for (const [, v] of things) if (v.origin === 'referent-new') v.candidate = T.candidateKey(v.rec.evidence);
  // the final `about` of each accepted attribute (a key), before merges and splits
  const about = new Map();
  for (const [k, mm] of mappings) if (mm.kind === 'attribute') {
    if (mm.carried) about.set(k, mm.rec.about);
    else { const a = mm.m.about; about.set(k, isReplyRef(mm.r, a) ? (rejTypeRefs.has(mm.r.sha + '|' + a) ? UNWRITTEN + mm.r.sha + '|' + a : byReply.get(mm.r.sha + '|' + a)) : a); }
  }
  // thing references (R-S39): {key} a thing of --previous this act writes before its merges and splits; {report, id} a
  // thing of a supplied report's reply
  const preMergePrev = new Set([...things].filter(([, v]) => v.prevThing).map(([k]) => k));
  // For generators: the things this act writes before its merges and splits, with a reference to each, and the
  // attributes about each.
  {
    const isRef = (k) => typeSlots.has(k) && mappings.has(k) && mappings.get(k).kind === 'type';
    preMerge = [...things].map(([k, v]) => ({ key: k, ref: v.prevThing ? { key: k } : v.reply ? { report: v.reply.sha, id: v.reply.id } : null, prevThing: v.prevThing, origin: v.origin, referent: isRef(k), candidate: v.candidate ?? T.candidateKey(v.rec.evidence), at: v.prevThing ? prevThings.get(k)?.acceptance?.at : null, class: v.rec.class, ice: T.isIce(v.rec.class), evidence: v.rec.evidence,
      attrs: [...mappings].filter(([a, mm]) => mm.kind === 'attribute' && about.get(a) === k).map(([a, mm]) => ({ key: a, carried: mm.carried })), owner: null }));
  }
  const alias = new Map(); // key merged away -> survivor key
  const follow = (k) => { while (alias.has(k)) k = alias.get(k); return k; };
  // R-S39 (2026-12-13, F3): the referent thing of a type whose decision in this act is `reject`: `{key: K}` with K that
  // type's key, or `{report: H, id}` naming the thing H's reply gives as that type's referent. Returns the type's key.
  const rejectedRef = (ref) => (!ref || typeof ref !== 'object' ? null : typeof ref.key === 'string' ? (kindOf.get(ref.key) === 'type' && decided.get(ref.key) === 'reject' ? ref.key : null) : rejTypeRefs.get(ref.report + '|' + ref.id) ?? null);
  const f3 = (k) => ({ key: k, msg: `A merge or split names ${k}, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.` });
  const resolve = (ref) => {
    if (!ref || typeof ref !== 'object') return { fail: true, key: null };
    if (typeof ref.key === 'string') return preMergePrev.has(ref.key) ? { key: follow(ref.key) } : { fail: true, key: ref.key };
    const r = reports.find((x) => x.sha === ref.report);
    if (!r || !replyIds(r).has(ref.id)) return { fail: true, key: null };
    const k = byReply.get(r.sha + '|' + ref.id);
    return k === undefined ? { unwritten: true, key: null } : { key: follow(k) };
  };
  const fk = (k) => ({ key: k }); // an E-ACC-THING-ACT failure without R-S39's F3 message
  const thingAct = []; // E-ACC-THING-ACT candidates: { key (null for a {report, id} reference that names no thing), msg? }
  const mergeAtt = [], splitAtt = []; // R-S43: { key (the survivor; the original and the new thing), att }, in array order
  const attOf = (e) => (e && typeof e === 'object' && !Array.isArray(e) && typeof e.by === 'string' && typeof e.at === 'string' ? { by: e.by, at: e.at } : { by: dec.by, at: 'ACT' });
  const mergedNames = new Map(); // survivor key -> set of keys merged into it in this act
  // A referent thing is the thing keyed by its type's key (R-S39 rule (1): "a referent's key being its type's"), whether or
  // not its type's mapping is in this act's mappings: R-S39 says "a referent thing is written only while its type's
  // mapping is in mappings" and R-S40 "a referent thing is carried iff its type's mapping is carried", so a referent thing
  // exists apart from its type's mapping. (Task D, V-S9/g3/4: a known referent named again by an attribute, its type open
  // in the act, merged with a carried referent: two referents, E-ACC-THING-ACT. The model had required the type's mapping.)
  const isReferent = (k) => typeSlots.has(k) || prevTypeKeys.has(k);
  // ---- merges, in array order
  for (const entry of dec.merges || []) {
    const pair = T.pairOf(entry);
    if (!Array.isArray(pair) || pair.length !== 2) { ambiguous.push('a merge that is not a pair'); continue; }
    // R-S39's key (2026-12-14, corrected the same day on the ruling's words): (1) a pair one of whose references is
    // unresolved (names no thing of the act and is not F3's) is keyed by that reference, with no F3 message; (2) else a
    // pair one of whose references names a rejected type's referent is keyed by that type's key, with F3's message;
    // (3) else the pair's earlier key. A {report, id} reference that names no thing of the act keys it `null`.
    const rjOf = pair.map(rejectedRef);
    const res = pair.map((ref, j) => (rjOf[j] !== null ? null : resolve(ref)));
    const unres = res.map((x, j) => (x && (x.fail || x.unwritten) ? { j, key: x.key } : null)).filter(Boolean);
    // Task J (R-S39 as revised on the registrar's review of c9204a6, §5; W-CS6-Δ105): of two unresolved {key} references,
    // the earlier of their two keys in key order (JavaScript string order), whichever comes first in the pair. An
    // unresolved {key} with an unresolved {report, id} is Q-M8-1, open: flagged ambiguous, not judged on its key.
    if (unres.length === 2 && unres[0].key !== null && unres[1].key !== null) { thingAct.push(fk([unres[0].key, unres[1].key].sort(jsOrder)[0])); continue; }
    if (unres.length === 2 && unres[0].key !== unres[1].key) { ambiguous.push('an unresolved {key} reference paired with an unresolved {report, id} reference (Q-M8-1, open in the text)'); thingAct.push(fk(unres[0].key)); continue; }
    if (unres.length) { thingAct.push(fk(unres[0].key)); continue; }
    const rj = rjOf.filter((x) => x !== null);
    if (rj.length) { thingAct.push(f3(rj.sort(jsOrder)[0])); continue; }
    const [a, b] = res;
    if (a.key === b.key) { thingAct.push(fk(a.key)); continue; }
    const A = things.get(a.key), B = things.get(b.key);
    const side = (k, v) => ({ referent: isReferent(k), previous: v.prevThing, at: v.prevThing ? prevThings.get(k)?.acceptance?.at : null, key: k, candidate: v.candidate ?? T.candidateKey(v.rec.evidence), report: v.reply?.sha ?? '', id: v.reply?.id ?? '' });
    const s = T.survivor(side(a.key, A), side(b.key, B));
    if (s === 'E-ACC-THING-ACT') { thingAct.push(fk([a.key, b.key].sort(jsOrder)[0])); continue; }
    const [wk, lk] = s === 0 ? [a.key, b.key] : [b.key, a.key];
    const W = things.get(wk), Lo = things.get(lk);
    // A previously accepted thing merged away keeps its own record (R-S38), the previous one, also when this act named it
    // again (W-CS6-Δ62: "the record of th:at:Organization/Cost Center in minimal/sdd-things.jsonld, unchanged").
    W.rec.evidence = [...new Set([...W.rec.evidence, ...Lo.rec.evidence])].sort(jsOrder);
    W.rec.acceptance = act; W.act = true; if (W.origin === 'carried') W.origin = 'survivor';
    mergedNames.set(wk, new Set([...(mergedNames.get(wk) || []), lk, ...(mergedNames.get(lk) || [])]));
    for (const [k, mm] of mappings) if (mm.kind === 'attribute' && about.get(k) === lk) {
      if (mm.carried) { mappings.delete(k); about.delete(k); } else about.set(k, wk);
    }
    things.delete(lk); alias.set(lk, wk);
    if (Lo.prevThing) retiredThings.set(lk, { ...clone(prevThings.get(lk)), mergedInto: wk });
    mergeAtt.push({ key: wk, att: attOf(entry) });
  }
  // ---- splits, in array order
  const splitOf = new Map(); // new key -> original key
  for (const sp of dec.splits || []) {
    { const rk = rejectedRef(sp?.thing); if (rk !== null) { thingAct.push(f3(rk)); continue; } }
    const o = resolve(sp?.thing);
    if (o.unwritten) { thingAct.push(fk(null)); continue; }
    if (o.fail) { thingAct.push(fk(o.key)); continue; }
    const ok = o.key, O = things.get(ok);
    const attrsAbout = [...mappings].filter(([k, mm]) => mm.kind === 'attribute' && about.get(k) === ok).map(([k]) => k);
    const moved = sp.attributes;
    if (!Array.isArray(moved) || !moved.length || new Set(moved).size !== moved.length || !moved.every((k) => attrsAbout.includes(k)) || moved.length >= attrsAbout.length) { thingAct.push(fk(ok)); continue; }
    const ev = [...moved].sort(jsOrder);
    const key = T.splitKey(T.candidateKey(ev), [...things.keys()], [...retiredThings.keys()]);
    const rec = { key, class: O.rec.class, label: O.rec.label, evidence: ev, rationale: O.rec.rationale, splitFrom: ok, provenance: clone(O.rec.provenance), acceptance: act, confirmation: null };
    O.rec.evidence = O.rec.evidence.filter((e) => !moved.includes(e));
    if (!O.rec.evidence.length) ambiguous.push(`the split of ${ok} leaves it no evidence`);
    O.rec.acceptance = act; O.act = true; if (O.origin === 'carried') O.origin = 'split-original';
    things.set(key, { rec, prevThing: false, act: true, reply: null, origin: 'split' });
    splitOf.set(key, ok);
    for (const k of moved) { const mm = mappings.get(k); if (mm.carried) { mappings.delete(k); about.delete(k); } else about.set(k, key); }
    splitAtt.push({ keys: [ok, key], att: attOf(sp) });
  }
  // confirmation references: each must name a thing of the act
  // (F3: an entry naming a rejected type's referent is not refused and has no effect, with or without a previous SDD)
  for (const e of dec.confirmations || []) { if (rejectedRef(e.thing) !== null) continue; const x = resolve(e.thing); if (x.fail) thingAct.push(fk(x.key)); }
  // ---- drop every thing no mapping names; a referent thing only while its type's mapping is written
  const named = new Set();
  for (const [k, mm] of mappings) { if (mm.kind === 'type') named.add(k); if (mm.kind === 'attribute') { const a = about.get(k); if (typeof a === 'string' && a !== 'record') named.add(a); } }
  const droppedPrev = new Set();
  for (const k of [...things.keys()]) {
    const referentKey = typeSlots.has(k) || prevTypeKeys.has(k);
    if (!named.has(k) || (referentKey && !(mappings.has(k) && mappings.get(k).kind === 'type'))) { if (things.get(k).prevThing) droppedPrev.add(k); things.delete(k); }
  }
  // ---- R-S39, R-S40 (F5, *merge history resolves*): a thing of the previous SDD that a `mergedInto` of the SDD written
  // names and this act does not write moves to retiredThings with its previous record and `mergedInto` null; a previous
  // retired thing keyed by a type slot stays while a `mergedInto` names it and no thing has its key
  for (let grew = true; grew;) {
    grew = false;
    for (const k of new Set([...retiredThings.values()].map((t) => t.mergedInto).filter((x) => x !== null))) {
      if (things.has(k) || retiredThings.has(k)) continue;
      if (prevRetiredTypeSlot.has(k)) { retiredThings.set(k, prevRetiredTypeSlot.get(k)); grew = true; }
      else if (prevThings.has(k)) { retiredThings.set(k, { ...clone(prevThings.get(k)), mergedInto: null }); grew = true; }
    }
  }
  for (const k of retiredHere) if (things.has(k)) ambiguous.push(`${k} is retired by R-S40 and written`);
  // ---- refusals after construction, in R-S18's order
  if (thingAct.length) {
    const fs = thingAct.filter((x) => x.key !== null).sort((p, q) => jsOrder(p.key, q.key)); if (thingAct.length > 1) ambiguous.push('more than one E-ACC-THING-ACT failure');
    const w = fs.length ? fs[0] : thingAct[0]; return refuse('E-ACC-THING-ACT', w.key, 1, w.msg, w.msg ? 'F3' : undefined);
  }
  const relations = dec.relations || {};
  const typeRef = (t) => (mappings.has(t) && mappings.get(t).kind === 'type' ? (mappings.get(t).carried ? mappings.get(t).rec.referentClass : mappings.get(t).m.referentClass) : null);
  const ownerOf = (k) => slotInfo.get(k)?.ends?.[0];
  const relBad = [];
  for (const [k, rel] of Object.entries(relations)) {
    const a0 = about.get(k);
    // Task F (Q-D1 C, 2026-12-14): an attribute about its own rejected type's reply referent still names its owning type's
    // referent (R-S42: "whose final about names a thing other than its owning type's referent"), so a relation for it is
    // E-ACC-RELATION, which R-S18 orders before its E-ACC-ABOUT (V-S9 regression m6-h-s1-host/V-S9/3, at:Licence 5/Version)
    const a = typeof a0 === 'string' && a0.startsWith(UNWRITTEN) ? (rejTypeRefs.get(a0.slice(UNWRITTEN.length)) ?? a0) : a0;
    if (!acceptedSet.has(k) || kindOf.get(k) !== 'attribute' || !mappings.has(k) || typeof a !== 'string' || a === 'record' || a === ownerOf(k)) relBad.push(k);
    else if (!T.permittedProperty(rel)) ambiguous.push(`relation ${rel} for ${k} is not a permitted object property (its code is not stated)`);
  }
  if (relBad.length) return refuse('E-ACC-RELATION', relBad.sort(jsOrder)[0]);
  const aboutBad = [...mappings].filter(([k, mm]) => mm.kind === 'attribute' && typeof about.get(k) === 'string' && about.get(k) !== 'record' && !things.has(about.get(k))).map(([k]) => k).sort(jsOrder);
  // R-S35's range checks (with the Agent rule): references and containments against the two types' referentClass as
  // written; attribute relations against the owning type's referentClass and the class of the thing it is about
  const rangeBad = [];
  for (const [k, mm] of mappings) {
    if (mm.kind === 'reference' || mm.kind === 'containment') {
      const rel = mm.carried ? mm.rec.relation : mm.m.relation; if (rel === 'sdd:NoRelation') continue;
      const [x, y] = slotInfo.get(k).ends, cx = typeRef(x), cy = typeRef(y); if (cx === null || cy === null) continue;
      const v = T.rs8(rel, cx, cy); if (v.verdict === 'error') rangeBad.push({ k, msg: relationRangeMessage(rel, new Set(v.failures.filter((f) => !f.agent).map((f) => f.side)), [{ key: x, referentClass: cx }, { key: y, referentClass: cy }]), both: new Set(v.failures.filter((f) => !f.agent).map((f) => f.side)).size === 2 });
    }
    if (mm.kind === 'attribute') {
      const rel = mm.carried ? mm.rec.relation : relations[k] ?? null; if (rel == null) continue;
      const a = about.get(k), th = things.get(a); if (!th) continue;
      const own = ownerOf(k), oc = typeRef(own);
      // R-S35 (2026-12-13, F2): the range side, the thing, is judged whenever the thing is in the SDD's things, even when
      // the owning type has no mapping; only the domain side waits (rs8 skips a null side)
      const v = T.rs8(rel, oc, th.rec.class);
      if (oc === null && v.verdict === 'error') readings.push('F2: attribute relation range judged, owner unmapped');
      if (v.verdict === 'error') rangeBad.push({ k, msg: T.attributeRangeMessage(rel, { key: own, referentClass: oc }, { key: a, class: th.rec.class }) });
    }
  }
  rangeBad.sort((p, q) => jsOrder(p.k, q.k));
  if (aboutBad.length && rangeBad.length) ambiguous.push('both E-ACC-ABOUT and E-ACC-RANGE apply (R-S18 lists them together)');
  if (aboutBad.length) return refuse('E-ACC-ABOUT', aboutBad[0]);
  if (rangeBad.length) return refuse('E-ACC-RANGE', rangeBad[0].k, 1, rangeBad[0].msg);
  // ---- R-S38: confirmations
  const entries = dec.confirmations || [];
  const unconfirmed = [];
  for (const [k, v] of things) {
    if (!v.act) continue;
    if (!T.isIce(v.rec.class)) { v.rec.confirmation = null; continue; }
    const targets = new Set([k]); if (splitOf.has(k)) targets.add(splitOf.get(k));
    const names = (ref) => { if (rejectedRef(ref) !== null) return false; const x = resolve(ref); return !x.fail && !x.unwritten && targets.has(x.key); };
    const c = T.selectConfirmation(entries, names);
    if (!c) unconfirmed.push(k); else v.rec.confirmation = c;
  }
  if (unconfirmed.length) return refuse('E-ACC-UNCONFIRMED', unconfirmed.sort(jsOrder)[0]);
  // ---- R-S43: acceptances. A mapping accepted in this act takes its entry's by and at, else the act's. A thing written
  // with this act's acceptance takes the latest of the attributions that bear on it: the mappings accepted in this act
  // whose final `about` it is or whose type's referent it is, the merges it survives, the splits that made it or were
  // applied to it; latest by `at` as strings, of equal times the last in the order mappings (key order), merges, splits.
  // 'ACT' stands for the act's own time (actAt); an attribution inside the act's window cannot be ordered against it.
  const accOf = new Map(); for (const k of accepted) accOf.set(k, attOf(entryOf.get(k)));
  const timeOf = (a) => (a.at === 'ACT' ? actAt ?? '9999-12-31T23:59:59Z' : a.at);
  for (const a of [...accOf.values(), ...mergeAtt.map((x) => x.att), ...splitAtt.map((x) => x.att)]) if (a.at !== 'ACT' && actAt && a.at >= actAt && a.at <= (actAtMax ?? actAt)) ambiguous.push('an attribution falls in the act\'s own window (R-S43: latest)');
  for (const [k, v] of things) {
    if (!v.act) continue;
    const cands = [];
    for (const mk of [...accOf.keys()].sort(jsOrder)) if (mappings.has(mk) && !mappings.get(mk).carried && ((mappings.get(mk).kind === 'attribute' && about.get(mk) === k) || (mappings.get(mk).kind === 'type' && mk === k))) cands.push(accOf.get(mk));
    for (const x of mergeAtt) if (x.key === k) cands.push(x.att);
    for (const x of splitAtt) if (x.keys.includes(k)) cands.push(x.att);
    let best = null; for (const a of cands) if (best === null || timeOf(a) >= timeOf(best)) best = a;
    if (!best) { ambiguous.push(`thing ${k} takes this act's acceptance with no attribution bearing on it`); best = { by: dec.by, at: 'ACT' }; }
    v.rec.acceptance = { decision: 'accepted', by: best.by, at: best.at };
  }
  // ---- the SDD's lists
  const outThings = [...things.values()].map((v) => v.rec).sort((a, b) => jsOrder(a.key, b.key));
  const attrs = new Map();
  for (const [k, mm] of mappings) if (mm.kind === 'attribute') attrs.set(k, mm.carried ? { about: mm.rec.about, role: mm.rec.role, relation: mm.rec.relation } : { about: about.get(k), role: mm.m.role, relation: relations[k] ?? null });
  return {
    ambiguous, readings, preMerge,
    things: outThings,
    actThings: new Set([...things].filter(([, v]) => v.act).map(([k]) => k)),
    retiredThings: [...retiredThings.values()].sort((a, b) => jsOrder(a.key, b.key)),
    mappingKeys: [...mappings.keys()].sort((a, b) => order.get(a) - order.get(b)),
    carriedKeys: new Set([...mappings].filter(([, mm]) => mm.carried).map(([k]) => k)),
    carriedRecords: new Map([...mappings].filter(([, mm]) => mm.carried).map(([k, mm]) => [k, mm.rec])),
    acceptedCover: new Map([...mappings].filter(([, mm]) => !mm.carried).map(([k, mm]) => [k, { m: mm.m, r: mm.r, acceptance: { decision: 'accepted', ...accOf.get(k) } }])),
    attrs,
    open: slotKeys.filter((k) => !mappings.has(k)).sort(jsOrder),
    retired: retired.sort((a, b) => jsOrder(a.key, b.key)),
  };
}
