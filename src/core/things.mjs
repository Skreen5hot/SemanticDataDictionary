// core/things (v1.0, prop-008): the things a source is about. Pure.
// C-S3: the KNOWN THINGS lines of a previous SDD (R-S41). C-S6: thing references and confirmation entries in the
// decisions (R-S39, R-S38), and the construction of the things an act writes: referents and reply things, keys with
// `#n`, merges, splits, dropping things no mapping names, confirmations (R-S38, R-S39). C-S4's checks of things are in
// core/check (R-S20, R-S36, R-S37); the carry of things (R-S40) is in core/carry.

import { cmp } from './canonical.mjs';
import { DomainError } from './skeleton.mjs';
import { namesThing } from './carry.mjs';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string';
const sortedUnique = (xs) => [...new Set(xs)].sort(cmp);

/** JSON with U+2028 and U+2029 written as escapes, as a DATA line is (R-S11). */
const LS = new RegExp(String.fromCharCode(0x2028), 'g');
const PS = new RegExp(String.fromCharCode(0x2029), 'g');
const jsonLine = (obj) => JSON.stringify(obj).replace(LS, '\\u2028').replace(PS, '\\u2029');

/** R-S41: one KNOWN THINGS line per thing of a previous SDD, in key order: {key, class, label}. */
export function knownThingLines(previous) {
  return [...previous.things].sort((a, b) => cmp(a.key, b.key)).map((t) => jsonLine({ key: t.key, class: t.class, label: t.label }));
}

/** R-S39 (revised 2026-12-12): the form of a confirmation's `at`, the pattern schemas/sdd-v4.schema.json gives `confirmation.at`. */
export const CONFIRMATION_AT = /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]Z$/;

/** R-S39: a thing reference is exactly {"key": K} or exactly {"report": H, "id": "tN"} (strings). */
export function isThingRef(v) {
  if (!isObj(v)) return false;
  const ks = Object.keys(v);
  if (ks.length === 1 && ks[0] === 'key') return isStr(v.key);
  if (ks.length === 2 && ks.includes('report') && ks.includes('id')) return isStr(v.report) && isStr(v.id);
  return false;
}

/**
 * R-S39 (2026-12-12, on the registrar's review of M3): a confirmation entry is {thing, by, at}. Returns the E-USAGE
 * detail for a malformed `confirmations`, the first fault in R-S39's order with {i} the zero-based index of the first
 * faulty entry, or null when it is well formed.
 */
export function confirmationsFault(confirmations) {
  if (!Array.isArray(confirmations)) return 'confirmations must be an array';
  for (let i = 0; i < confirmations.length; i++) {
    const c = confirmations[i];
    if (!isObj(c) || Object.keys(c).some((k) => k !== 'thing' && k !== 'by' && k !== 'at')) {
      return `confirmations[${i}] must be an object whose only members are thing, by and at`;
    }
    if (!isThingRef(c.thing)) return `confirmations[${i}].thing must be a thing reference`;
    if (!isStr(c.by) || c.by.length === 0) return `confirmations[${i}].by must be a non-empty string`;
    if (!isStr(c.at) || !CONFIRMATION_AT.test(c.at)) return `confirmations[${i}].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ`;
  }
  return null;
}

/** The key E-ACC-THING-ACT names for a reference that names no thing: its `key`, or null for a {report, id} one. */
const refKey = (ref) => ('key' in ref ? ref.key : null);
const replyToken = (reportSha, id) => `r:${reportSha}\u0000${id}`;
const keyToken = (key) => `k:${key}`;
const tokenOf = (ref) => ('key' in ref ? keyToken(ref.key) : replyToken(ref.report, ref.id));

/** `th:` + the first evidence key in key order, then `#n` (smallest n >= 2) while taken (R-S39). Keys are opaque. */
function assignKey(candidate, taken) {
  if (!taken.has(candidate)) return candidate;
  for (let n = 2; ; n++) if (!taken.has(`${candidate}#${n}`)) return `${candidate}#${n}`;
}

const thingAct = (key, message) => new DomainError('E-ACC-THING-ACT', { key, field: null, value: null, rule: 'R-S39', message });
/** R-S39 (2026-12-13, F3): the message for a merge or split naming the referent of a type this act rejects. */
export const rejectedReferentMessage = (key) =>
  `A merge or split names ${key}, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.`;

/**
 * R-S39 construction of the things one C-S6 act writes. Inputs:
 *   slots (skeleton order), typeKeys (the type slot keys);
 *   rows: Map slot key -> {mapping (the output mapping object), accepted: boolean, reply?: the attribute's or type's
 *     reply mapping, cover?: {reportSha, reply: {thingById}, provenance}} for every key now in `mappings`;
 *   carried: core/carry's result (things, retiredThings); previous (or null); replies: Map reportSha -> {thingById,
 *   referentOf}; decisions {merges: [{pair, by, at}], splits, confirmations}; decided: Map key -> 'accept' | 'reject';
 *   acceptance (the act's own record: the decisions' `by` and the time of the act); terms.
 * R-S43 (2026-12-13): a thing written with this act's acceptance takes the latest attribution that bears on it.
 * Mutates the attribute mappings' `about` (re-pointing) and removes from `rows` carried attributes a merge or split
 * cannot re-point (they become open). Returns {things, retiredThings, unconfirmed: [keys]} or throws E-ACC-THING-ACT.
 * The refusals after E-ACC-THING-ACT (E-ACC-RELATION, E-ACC-ABOUT, E-ACC-RANGE, E-ACC-UNCONFIRMED) are the caller's,
 * in R-S18's order; `unconfirmed` lists the things E-ACC-UNCONFIRMED would name.
 */
export function constructThings({ slots, typeKeys, rows, carried, previous, replies, decisions, decided = new Map(), acceptance, terms }) {
  const prevThingByKey = new Map((previous ? previous.things : []).map((t) => [t.key, t]));
  const things = new Map(); // key -> entry
  const entryOfPrevious = (rec, takesAct) => ({
    key: rec.key, record: rec, previous: true, takesAct, referent: typeKeys.has(rec.key), tokens: new Set([keyToken(rec.key)]),
  });
  for (const [k, rec] of carried.things) things.set(k, entryOfPrevious(rec, false));
  const replyKey = new Map(); // reply token -> key assigned
  const newEntry = (key, t, provenance, reportSha, referent) => ({
    key,
    record: { class: t.class, label: t.label, evidence: sortedUnique(t.evidence), rationale: t.rationale, splitFrom: null, provenance },
    previous: false, takesAct: true, referent, reportSha, id: t.id, candidate: 'th:' + sortedUnique(t.evidence)[0],
    tokens: new Set([replyToken(reportSha, t.id)]),
  });
  // R-S40 (2026-12-13, F1, *named again*): a known thing a mapping accepted in this act names is written to `things`,
  // and never also to `retiredThings`, whatever R-S40's judgment alone (core/carry) would make of it.
  const reaccepted = new Set();
  // R-S18 (J-M6-3): "within a code, the first failing key in key order is named": a known thing the previous SDD does
  // not hold is collected here and refused, after steps 1 and 2, on the first such key in key order.
  const missingKnown = [];
  const reaccept = (key) => {
    reaccepted.add(key);
    const rec = prevThingByKey.get(key);
    if (!rec) { missingKnown.push(key); return; }
    things.set(key, entryOfPrevious(rec, true));
  };

  // R-S39 (2026-12-13, F3): a reference to the referent of a type this act rejects names that type's key.
  const rejectedTypeOf = (ref) => {
    if ('key' in ref) return typeKeys.has(ref.key) && decided.get(ref.key) === 'reject' ? ref.key : null;
    const rep = replies.get(ref.report);
    if (!rep || !rep.referentOf) return null;
    for (const [k, id] of rep.referentOf) if (id === ref.id && decided.get(k) === 'reject') return k;
    return null;
  };
  // R-S39 *Construction* (2026-12-14, the registrar's ruling on Q-D1, option C): the referent of a type this act rejects
  // (the reply thing it names as its `referent`, or the known thing keyed by its key) is not written, whatever names it.
  // An attribute accepted about it keeps that type's key as its `about`, a thing the SDD does not hold: E-ACC-ABOUT
  // (R-S35), whether or not a confirmation names it; R-S40's *named again* does not reach it.
  const rejectedAbout = (about, cover) => rejectedTypeOf(cover.reply.thingById.has(about) ? { report: cover.reportSha, id: about } : { key: about });

  // 1. Referents: for each type mapping accepted in this act, its referent keyed by the type's key.
  for (const slot of slots) {
    const row = rows.get(slot.key);
    if (slot.kind !== 'type' || !row || !row.accepted) continue;
    const { reply, cover } = row;
    const t = cover.reply.thingById.get(reply.referent);
    if (t) {
      things.set(slot.key, newEntry(slot.key, t, cover.provenance, cover.reportSha, true));
      replyKey.set(replyToken(cover.reportSha, t.id), slot.key);
    } else {
      reaccept(slot.key); // a known referent: its own key (R-S36)
    }
  }

  // 2. Things named by attributes accepted in this act: reply things (keyed below), known things accepted again.
  const pending = new Map(); // reply token -> entry without key
  for (const slot of slots) {
    const row = rows.get(slot.key);
    if (slot.kind !== 'attribute' || !row || !row.accepted) continue;
    const about = row.reply.about;
    if (!namesThing(about)) continue;
    const { cover } = row;
    if (rejectedAbout(about, cover) !== null) continue;
    const t = cover.reply.thingById.get(about);
    if (t) {
      const tok = replyToken(cover.reportSha, t.id);
      if (!replyKey.has(tok) && !pending.has(tok)) pending.set(tok, newEntry(null, t, cover.provenance, cover.reportSha, false));
    } else {
      const e = things.get(about);
      if (!e || !e.takesAct) reaccept(about);
    }
  }
  if (missingKnown.length) {
    const key = [...missingKnown].sort(cmp)[0];
    throw new DomainError('E-ACC-MISMATCH', {
      key, field: null, value: null, rule: 'R-S18', message: `The known thing ${key} is not a thing of the previous SDD.`,
    });
  }

  // 3. Keys: referents first (their type's key), then reply things in order of candidate key, then (report, id). A key
  // is taken by a thing already keyed in this SDD or one in retiredThings.
  // R-S40 (2026-12-12, on the registrar's review of M3): `retiredThings` is history, kept byte-identical in every act,
  // except a retired thing whose key is a type slot's again (a referent retired with its type): it is not written, and
  // its key is free to key that type's referent again. Every other retired key stays reserved.
  const historyRetired = [...(previous ? previous.retiredThings : []), ...carried.retiredThings.filter((t) => !reaccepted.has(t.key))];
  const keptRetired = historyRetired.filter((t) => !typeKeys.has(t.key));
  const retiredKeys = new Set(keptRetired.map((t) => t.key));
  const taken = new Set([...things.keys(), ...retiredKeys]);
  const order = [...pending.values()].sort((a, b) => cmp(a.candidate, b.candidate) || cmp(a.reportSha, b.reportSha) || cmp(a.id, b.id));
  for (const e of order) {
    e.key = assignKey(e.candidate, taken);
    taken.add(e.key);
    things.set(e.key, e);
    replyKey.set(replyToken(e.reportSha, e.id), e.key);
  }

  // 4. Every accepted attribute's `about` becomes a key; "record" and null stay.
  for (const slot of slots) {
    const row = rows.get(slot.key);
    if (slot.kind !== 'attribute' || !row || !row.accepted) continue;
    const about = row.reply.about;
    const rejected = namesThing(about) ? rejectedAbout(about, row.cover) : null;
    row.mapping.about = !namesThing(about) ? about : rejected !== null ? rejected
      : row.cover.reply.thingById.has(about) ? replyKey.get(replyToken(row.cover.reportSha, about)) : about;
  }

  // Thing references (R-S39): {key} names a thing of the previous SDD written before the merges and splits (carried or
  // named again); {report, id} a reply thing this act writes; a reference to a thing an earlier merge took away names
  // that merge's survivor.
  const prevWritten = new Set([...things.values()].filter((e) => e.previous).map((e) => e.key));
  const mergedInto = new Map();
  const follow = (k) => { while (mergedInto.has(k)) k = mergedInto.get(k); return k; };
  const resolve = (ref) => {
    const k0 = 'key' in ref ? (prevWritten.has(ref.key) ? ref.key : undefined) : replyKey.get(replyToken(ref.report, ref.id));
    return k0 === undefined ? undefined : follow(k0);
  };
  const attributesAbout = (k) => [...rows.entries()].filter(([, r]) => r.mapping.kind === 'attribute' && r.mapping.about === k);
  const repoint = (fromKey, toKey, onlyKeys = null) => {
    for (const [key, r] of attributesAbout(fromKey)) {
      if (onlyKeys && !onlyKeys.has(key)) continue;
      if (r.accepted) r.mapping.about = toKey;
      else rows.delete(key); // a carried mapping is byte-identical (R-S17): it is not re-pointed and becomes open
    }
  };
  const fails = []; // {key, rejected: boolean}
  const retiredByMerge = [];
  const attributions = new Map(); // thing key -> [{by, at}] of the merges it survives and the splits that made or split it
  const attribute = (key, x) => {
    if (!attributions.has(key)) attributions.set(key, []);
    attributions.get(key).push(x.by !== null && x.by !== undefined ? { by: x.by, at: x.at } : { by: acceptance.by, at: acceptance.at });
  };
  // A reference's key, or the failure it records: F3's first, else one that names no thing of this act.
  const judge = (ref) => {
    const rk = rejectedTypeOf(ref);
    if (rk !== null) return { fail: { key: rk, rejected: true } };
    const k = resolve(ref);
    return k === undefined ? { fail: { key: refKey(ref), rejected: false } } : { key: k };
  };

  // 5. Merges, in array order, after keys are assigned.
  const survivorOf = (A, B) => {
    if (A.referent !== B.referent) return A.referent ? A : B; // (1)
    if (A.previous !== B.previous) return A.previous ? A : B; // (2)
    if (A.previous) { // (3) the earlier acceptance of the previous SDD's record, then key order
      const c = cmp(prevThingByKey.get(A.key).acceptance.at, prevThingByKey.get(B.key).acceptance.at);
      if (c !== 0) return c < 0 ? A : B;
      return cmp(A.key, B.key) <= 0 ? A : B;
    }
    // (4) two new things: the earlier candidate key, then report sha256, then id
    const c = cmp(A.candidate, B.candidate) || cmp(A.reportSha, B.reportSha) || cmp(A.id, B.id);
    return c <= 0 ? A : B;
  };
  for (const merge of decisions.merges) {
    const pair = merge.pair;
    const ja = judge(pair[0]);
    const jb = judge(pair[1]);
    // R-S39 (2026-12-14, the registrar's ruling on the key): "for a refused merge containing an unresolved reference,
    // the specific unresolved-reference clause determines the error key"; the pair's earlier key only when both
    // resolve. So a reference that names no thing keys the act, whichever comes first, whatever the other names; else a
    // reference to a rejected type's referent (F3). The builder's reading where R-S39's text puts F3 first for a pair
    // with one of each: the ruling's words and the issued W-PRO8-Δ14 (key null on the merge) decide (builder-m7.md).
    if (ja.fail || jb.fail) {
      const own = [ja, jb].filter((j) => j.fail);
      const unresolved = own.filter((j) => !j.fail.rejected);
      for (const j of unresolved.length ? unresolved : own) fails.push(j.fail);
      continue;
    }
    const ka = ja.key, kb = jb.key;
    if (ka === kb) { fails.push({ key: ka, rejected: false }); continue; }
    const A = things.get(ka), B = things.get(kb);
    if (A.referent && B.referent) { fails.push({ key: cmp(ka, kb) <= 0 ? ka : kb, rejected: false }); continue; } // two referents
    const S = survivorOf(A, B);
    const L = S === A ? B : A;
    S.record = { ...S.record, evidence: sortedUnique([...S.record.evidence, ...L.record.evidence]) };
    S.takesAct = true;
    for (const t of L.tokens) S.tokens.add(t);
    if (L.previous) retiredByMerge.push({ ...prevThingByKey.get(L.key), mergedInto: S.key });
    things.delete(L.key);
    mergedInto.set(L.key, S.key);
    repoint(L.key, S.key);
    attribute(S.key, merge);
  }

  // 6. Splits, in array order, after merges.
  for (const sp of decisions.splits) {
    const j = judge(sp.thing);
    if (j.fail) { fails.push(j.fail); continue; }
    const k = j.key;
    const O = things.get(k);
    const about = new Set(attributesAbout(k).map(([key]) => key));
    const moved = new Set(sp.attributes);
    const rest = O.record.evidence.filter((e) => !moved.has(e));
    if (![...moved].every((a) => about.has(a)) || moved.size >= about.size || rest.length === 0) { fails.push({ key: k, rejected: false }); continue; }
    const evidence = sortedUnique([...moved]);
    // R-S39 (2026-12-12, on the registrar's review of M3): a split's candidate key is taken only by a thing of this act
    // that holds it now (after the merges and earlier splits; one to be dropped as named by no mapping included) or by
    // one in retiredThings (this act's merges included). A new thing merged away holds no key, so its key is free.
    const allTaken = new Set([...things.keys(), ...retiredKeys, ...retiredByMerge.map((t) => t.key)]);
    const key = assignKey('th:' + evidence[0], allTaken);
    const N = {
      key,
      record: { class: O.record.class, label: O.record.label, evidence, rationale: O.record.rationale, splitFrom: O.key, provenance: O.record.provenance },
      previous: false, takesAct: true, referent: false, tokens: new Set(O.tokens),
    };
    O.record = { ...O.record, evidence: rest };
    O.takesAct = true;
    things.set(key, N);
    repoint(k, key, moved);
    attribute(key, sp);
    attribute(k, sp);
  }

  // Confirmations: a reference that names no thing of the act is E-ACC-THING-ACT; one naming a thing that is not
  // written, or not information content, has no effect (R-S38). R-S39: `{"key": K}` names "a thing of the previous SDD
  // that this act writes before its merges and splits (carried, or named again in this act)", and `{"report": H, "id"}`
  // a thing of the reply H checked. (J-M6-5, 2026-12-13: a `{key}` naming a thing of the previous SDD that this act
  // neither carries nor names again, a reopened one, names no thing of the act, even when a new reply thing has taken
  // its key; until now any key of the previous SDD's `things` passed.)
  for (const c of decisions.confirmations) {
    const ref = c.thing;
    // R-S39 (F3): a confirmation naming a rejected type's referent is not refused and has no effect, in either form and
    // with or without a previous SDD (the reference generator's reading 8, 2026-12-13).
    if (rejectedTypeOf(ref) !== null) continue;
    const names = 'key' in ref ? prevWritten.has(ref.key) : Boolean(replies.get(ref.report)?.thingById.has(ref.id));
    if (!names) fails.push({ key: refKey(ref), rejected: false });
  }
  if (fails.length) {
    const { key, rejected } = fails.sort((x, y) => (x.key === null ? (y.key === null ? 0 : -1) : y.key === null ? 1 : cmp(x.key, y.key)))[0];
    throw thingAct(key, rejected ? rejectedReferentMessage(key)
      : `A merge, split or confirmation of these decisions names ${key === null ? 'no thing of this act' : key} in a way R-S39 does not admit.`);
  }

  // 7. Every thing no mapping names is dropped; a referent is written only while its type's mapping is in `mappings`.
  const named = new Set();
  for (const [key, r] of rows) {
    if (r.mapping.kind === 'type') named.add(key);
    else if (r.mapping.kind === 'attribute' && namesThing(r.mapping.about)) named.add(r.mapping.about);
  }
  const written = [...things.values()].filter((e) => (e.referent ? rows.get(e.key)?.mapping.kind === 'type' : named.has(e.key)));

  // 8. Records; a thing written with this act's acceptance and classed as information content takes the confirmation of
  // the entry naming it (by its own reference, a thing merged into it, or the original of a split) with the latest
  // `at`, of equal `at` the last in array order (R-S38).
  // R-S43: the latest of the attributions that bear on a thing: the mappings accepted in this act whose final `about`
  // it is or whose type's referent it is (in key order), then the merges it survives and the splits that made it or were
  // applied to it (in array order); latest by `at` as a string, of equal times the last in that order.
  const latestFor = (key) => {
    const list = [];
    for (const k of [...rows.keys()].sort(cmp)) {
      const r = rows.get(k);
      if (!r.accepted) continue;
      if ((r.mapping.kind === 'type' && k === key) || (r.mapping.kind === 'attribute' && r.mapping.about === key)) list.push(r.mapping.acceptance);
    }
    list.push(...(attributions.get(key) || []));
    let best = null;
    for (const x of list) if (!best || cmp(x.at, best.at) >= 0) best = x;
    return best ? { decision: 'accepted', by: best.by, at: best.at } : { ...acceptance };
  };
  const unconfirmed = [];
  const out = written.sort((a, b) => cmp(a.key, b.key)).map((e) => {
    if (!e.takesAct) return e.record;
    let confirmation = null;
    if (terms.isIce(e.record.class)) {
      let best = null;
      for (const c of decisions.confirmations) if (e.tokens.has(tokenOf(c.thing)) && (!best || cmp(c.at, best.at) >= 0)) best = c;
      if (best) confirmation = { by: best.by, at: best.at };
      else unconfirmed.push(e.key);
    }
    const r = e.record;
    return {
      key: e.key, class: r.class, label: r.label, evidence: r.evidence, rationale: r.rationale, splitFrom: r.splitFrom,
      provenance: r.provenance, acceptance: latestFor(e.key), confirmation,
    };
  });
  // R-S40 (2026-12-13, F5, *merge history resolves*): a retired thing whose key is a type slot's again is not written,
  // unless a `mergedInto` of the SDD written names it and no thing of `things` has its key; and a thing of the previous
  // SDD that a `mergedInto` names, not written to `things`, moves to `retiredThings` with its previous record and
  // `mergedInto` null.
  const writtenKeys = new Set(written.map((e) => e.key));
  const base = [...historyRetired, ...retiredByMerge];
  let kept = base;
  for (;;) {
    const targets = new Set(kept.map((t) => t.mergedInto).filter((k) => typeof k === 'string'));
    const next = base.filter((t) => !typeKeys.has(t.key) || (targets.has(t.key) && !writtenKeys.has(t.key)));
    if (next.length === kept.length) break;
    kept = next;
  }
  const inList = new Set(kept.map((t) => t.key));
  for (let i = 0; i < kept.length; i++) {
    const m = kept[i].mergedInto;
    if (typeof m !== 'string' || writtenKeys.has(m) || inList.has(m) || !prevThingByKey.has(m)) continue;
    kept.push({ ...prevThingByKey.get(m), mergedInto: null });
    inList.add(m);
  }
  const retiredThings = kept.sort((a, b) => cmp(a.key, b.key));
  return { things: out, retiredThings, unconfirmed };
}
