// The judge's model of C-S6 (`sdd accept`) in SDD-service v1.0: given the act's inputs, the refusal it must give or the
// things, retired things, mappings (keys and the v1.0 attribute members), open and retired keys of the SDD it must write.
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
export function modelAccept({ skeleton, slots, prev = null, prevSha = null, known = null, knownSha = null, reports, dec, skeletonSha, sameSource = true }) {
  const ambiguous = [], readings = []; let preMerge = null;
  const refuse = (code, key, exit = 1, message) => ({ refusal: { code, key, exit, ...(message !== undefined ? { message } : {}) }, ambiguous, readings, preMerge });
  // ---- malformed decisions (R-S18 refusal order: before every refusal of C-S6; R-S39's detail)
  if ('confirmations' in dec) { const d = T.confirmationsDetail(dec.confirmations); if (d) return refuse('E-USAGE', undefined, 2, d); }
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
  // covering report of each key: the highest round; of equal rounds the reading is open (R-S18 says "the highest"), so
  // the model flags it
  const cover = new Map();
  reports.forEach((r, i) => { for (const m of r.paste.obj.mappings) { const c = cover.get(m.key); if (!c || r.rep.round > c.r.rep.round) cover.set(m.key, { r, m, i }); else if (c && r.rep.round === c.r.rep.round && c.r !== r) cover.get(m.key).tie = true; } });
  const uncovered = [...decided.keys()].filter((k) => !cover.has(k)).sort(jsOrder);
  if (uncovered.length) return refuse('E-ACC-UNCOVERED', uncovered[0]);
  for (const k of decided.keys()) if (cover.get(k).tie) ambiguous.push(`${k} is covered by two reports of equal round`);
  const accepted = [...decided].filter(([, d]) => d === 'accept').map(([k]) => k).sort((a, b) => order.get(a) - order.get(b));
  const acceptedSet = new Set(accepted);
  const replyIds = (r) => new Set((r.paste.obj.things || []).map((t) => t.id));
  const isReplyRef = (r, v) => typeof v === 'string' && replyIds(r).has(v);
  // R-S18: a later act's known things must be in --previous unchanged (class and label)
  if (known) {
    const kt = new Map((known.things || []).map((t) => [t.key, t])), pt = new Map((prev?.things || []).map((t) => [t.key, t]));
    const bad = [];
    for (const k of accepted) {
      const { r, m } = cover.get(k); const names = [];
      if (kindOf.get(k) === 'type' && m.referent === k) names.push(k);
      if (kindOf.get(k) === 'attribute' && typeof m.about === 'string' && m.about !== 'record' && !isReplyRef(r, m.about)) names.push(m.about);
      for (const x of names) { const a = kt.get(x), b = pt.get(x); if (!a || !b || a.class !== b.class || a.label !== b.label) bad.push(k); }
    }
    if (bad.length) return refuse('E-ACC-MISMATCH', bad.sort(jsOrder)[0]);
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
  for (const t of prev?.retiredThings || []) if (!typeSlots.has(t.key)) retiredThings.set(t.key, t);
  const sameTermList = prev && prev.environment?.termListSha256 === T.TERMS_SHA256;
  for (const [k, t] of prevThings) {
    const referent = prevTypeKeys.has(k);
    const gone = referent ? !slotSet.has(k) : !(prev.mappings.some((m) => m.kind === 'attribute' && m.about === k && slotSet.has(m.key)));
    if (gone) retiredThings.set(k, { ...t, mergedInto: null });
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
      things.set(k, { rec: { ...clone(p), acceptance: act }, prevThing: true, act: true, reply: null, origin: 'reaccepted' });
    }
  }
  // things named by accepted attributes
  for (const k of accepted) {
    if (kindOf.get(k) !== 'attribute') continue;
    const { r, m } = cover.get(k);
    if (isReplyRef(r, m.about)) { const id = r.sha + '|' + m.about; if (!byReply.has(id) && !pendingReply.some((x) => x.ref === id)) pendingReply.push({ r, id: m.about, ref: id, t: replyThing(r, m.about) }); }
    else if (typeof m.about === 'string' && m.about !== 'record') {
      const x = m.about, cur = things.get(x);
      if (cur && cur.origin === 'referent-new') { ambiguous.push(`${k} names known thing ${x}, which a type accepted in this act re-keys with a new referent`); continue; }
      if (cur && cur.act) continue;
      const p = prevThings.get(x);
      if (!p) { ambiguous.push(`${k} names known thing ${x}, not a thing of --previous`); continue; }
      if (retiredThings.has(x)) ambiguous.push(`${k} names known thing ${x}, which this act retires (R-S40)`);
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
    else { const a = mm.m.about; about.set(k, isReplyRef(mm.r, a) ? byReply.get(mm.r.sha + '|' + a) : a); }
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
  const resolve = (ref) => {
    if (!ref || typeof ref !== 'object') return { fail: true, key: null };
    if (typeof ref.key === 'string') {
      // the referent of a type rejected in this act: carried (R-S40: its type's mapping is carried by R-S17's R1 to R7) and
      // so a thing this act writes before its merges, or not (its type's mapping is not carried into the SDD written)?
      if (typeSlots.has(ref.key) && decided.get(ref.key) === 'reject' && prevThings.has(ref.key)) ambiguous.push(`a thing reference names ${ref.key}, the referent of a type rejected in this act`);
      return preMergePrev.has(ref.key) ? { key: follow(ref.key) } : { fail: true, key: ref.key };
    }
    const r = reports.find((x) => x.sha === ref.report);
    if (!r || !replyIds(r).has(ref.id)) return { fail: true, key: null };
    const k = byReply.get(r.sha + '|' + ref.id);
    return k === undefined ? { unwritten: true, key: null } : { key: follow(k) };
  };
  const thingAct = []; // E-ACC-THING-ACT candidates: keys (null for a {report, id} reference that names no thing)
  const mergedNames = new Map(); // survivor key -> set of keys merged into it in this act
  const isReferent = (k) => typeSlots.has(k) && mappings.has(k) && mappings.get(k).kind === 'type';
  // ---- merges, in array order
  for (const pair of dec.merges || []) {
    if (!Array.isArray(pair) || pair.length !== 2) { ambiguous.push('a merge that is not a pair'); continue; }
    const a = resolve(pair[0]), b = resolve(pair[1]);
    if (a.unwritten || b.unwritten) { ambiguous.push('a merge names a reply thing the act does not write'); continue; }
    if (a.fail || b.fail) { thingAct.push(a.fail ? a.key : b.key); continue; }
    if (a.key === b.key) { thingAct.push(a.key); continue; }
    const A = things.get(a.key), B = things.get(b.key);
    const side = (k, v) => ({ referent: isReferent(k), previous: v.prevThing, at: v.prevThing ? prevThings.get(k)?.acceptance?.at : null, key: k, candidate: v.candidate ?? T.candidateKey(v.rec.evidence), report: v.reply?.sha ?? '', id: v.reply?.id ?? '' });
    const s = T.survivor(side(a.key, A), side(b.key, B));
    if (s === 'E-ACC-THING-ACT') { thingAct.push([a.key, b.key].sort(jsOrder)[0]); continue; }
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
  }
  // ---- splits, in array order
  const splitOf = new Map(); // new key -> original key
  for (const sp of dec.splits || []) {
    const o = resolve(sp?.thing);
    if (o.unwritten) { ambiguous.push('a split names a reply thing the act does not write'); continue; }
    if (o.fail) { thingAct.push(o.key); continue; }
    const ok = o.key, O = things.get(ok);
    const attrsAbout = [...mappings].filter(([k, mm]) => mm.kind === 'attribute' && about.get(k) === ok).map(([k]) => k);
    const moved = sp.attributes;
    if (!Array.isArray(moved) || !moved.length || new Set(moved).size !== moved.length || !moved.every((k) => attrsAbout.includes(k)) || moved.length >= attrsAbout.length) { thingAct.push(ok); continue; }
    const ev = [...moved].sort(jsOrder);
    const key = T.splitKey(T.candidateKey(ev), [...things.keys()], [...retiredThings.keys()]);
    const rec = { key, class: O.rec.class, label: O.rec.label, evidence: ev, rationale: O.rec.rationale, splitFrom: ok, provenance: clone(O.rec.provenance), acceptance: act, confirmation: null };
    O.rec.evidence = O.rec.evidence.filter((e) => !moved.includes(e));
    if (!O.rec.evidence.length) ambiguous.push(`the split of ${ok} leaves it no evidence`);
    O.rec.acceptance = act; O.act = true; if (O.origin === 'carried') O.origin = 'split-original';
    things.set(key, { rec, prevThing: false, act: true, reply: null, origin: 'split' });
    splitOf.set(key, ok);
    for (const k of moved) { const mm = mappings.get(k); if (mm.carried) { mappings.delete(k); about.delete(k); } else about.set(k, key); }
  }
  // confirmation references: each must name a thing of the act
  for (const e of dec.confirmations || []) { const x = resolve(e.thing); if (x.fail) thingAct.push(x.key); }
  // ---- drop every thing no mapping names; a referent thing only while its type's mapping is written
  const named = new Set();
  for (const [k, mm] of mappings) { if (mm.kind === 'type') named.add(k); if (mm.kind === 'attribute') { const a = about.get(k); if (typeof a === 'string' && a !== 'record') named.add(a); } }
  for (const k of [...things.keys()]) {
    const referentKey = typeSlots.has(k) || prevTypeKeys.has(k);
    if (!named.has(k) || (referentKey && !(mappings.has(k) && mappings.get(k).kind === 'type'))) things.delete(k);
  }
  // ---- refusals after construction, in R-S18's order
  if (thingAct.length) { const ks = thingAct.filter((k) => k !== null).sort(jsOrder); if (thingAct.length > 1) ambiguous.push('more than one E-ACC-THING-ACT failure'); return refuse('E-ACC-THING-ACT', ks.length ? ks[0] : null); }
  const relations = dec.relations || {};
  const typeRef = (t) => (mappings.has(t) && mappings.get(t).kind === 'type' ? (mappings.get(t).carried ? mappings.get(t).rec.referentClass : mappings.get(t).m.referentClass) : null);
  const ownerOf = (k) => slotInfo.get(k)?.ends?.[0];
  const relBad = [];
  for (const [k, rel] of Object.entries(relations)) {
    const a = about.get(k);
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
      // The owning type has no mapping in the SDD written. The judge's reading (M5 notes): R-S35's "if either connected
      // type has no mapping in that SDD, the relation is not checked at all (as in R-S8's unresolved case)" holds for an
      // attribute's relation too, whose domain side is that type; so the relation is not checked. Recorded in readings.
      if (oc === null) { if (T.rs8(rel, null, th.rec.class).verdict === 'error') readings.push('attribute-relation-owner-unmapped'); continue; }
      const v = T.rs8(rel, oc, th.rec.class);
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
    const names = (ref) => { const x = resolve(ref); return !x.fail && !x.unwritten && targets.has(x.key); };
    const c = T.selectConfirmation(entries, names);
    if (!c) unconfirmed.push(k); else v.rec.confirmation = c;
  }
  if (unconfirmed.length) return refuse('E-ACC-UNCONFIRMED', unconfirmed.sort(jsOrder)[0]);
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
    acceptedCover: new Map([...mappings].filter(([, mm]) => !mm.carried).map(([k, mm]) => [k, { m: mm.m, r: mm.r }])),
    attrs,
    open: slotKeys.filter((k) => !mappings.has(k)).sort(jsOrder),
    retired: retired.sort((a, b) => jsOrder(a.key, b.key)),
  };
}
