// oracle-v1: an independent C-S4 field-check oracle for SDD-service v1.0 (CheckReport v4, proposal v3).
//
// Written 2026-12-12 by an isolated rater (an agent, Claude, at the direction of Aaron Damiano, registrar) from the
// specification alone: spec/sdd-service.md v1.0 (C-S4; R-S5, R-S6, R-S7, R-S8 with its Agent rule, R-S10, R-S13,
// R-S20, R-S21 (codes, message templates, traversal order), R-S36, R-S37, R-S38, R-S41), schemas/proposal-v3,
// schemas/check-report-v4, spec/prompt-template-v4.txt and ontology/term-list.json. It shares no code with src/, the
// reference generators, or the earlier oracles (oracle-b, oracle-n), none of which the rater read.
//
// Calling convention (that of oracle-b and oracle-n, extended minimally for R-S41):
//   setTerms(byCurie, byIri)                 the term list's terms, indexed by CURIE and by IRI
//   check(slots, proposal, ctx)              slots: the prompt's DATA lines, parsed, in order;
//                                            proposal: the extracted reply object (already schema-valid);
//                                            ctx (new): { known: the prompt's KNOWN THINGS lines, parsed
//                                            ({key, class, label}), previous: the value of the prompt's
//                                            `previous:` header line (64 hex digits or "none") }
//   → { errs, warns, previousSddSha256 }     errs/warns: arrays of [code, key, field, value, rule, message] in
//                                            R-S20 traversal order; previousSddSha256: ctx.previous, or null for
//                                            "none" (R-S41). e[0], e[1] are (code, key), as the harness has
//                                            always compared; the rest lets it compare whole entries.
//
// Covers: R-S6 coverage (E-CHK-MISSING / -DUPLICATE in skeleton order, then E-CHK-UNKNOWN-KEY in proposal order);
// things in reply order (E-CHK-THING-ID; class: E-CHK-TERM, E-CHK-KIND, W-CHK-GENERIC, W-CHK-THING-ICE;
// E-CHK-EVIDENCE per entry); mappings in skeleton order (E-CHK-HUMAN-FIELD, E-CHK-FIELDS, then referent,
// recordClass, referentClass, about, role, iceClass, relation: E-CHK-REFERENT, E-CHK-TERM, E-CHK-KIND,
// E-CHK-CATEGORY, E-CHK-REFERENT-CLASS, E-CHK-ABOUT, E-CHK-ROLE, E-CHK-RANGE, W-CHK-GENERIC, W-CHK-RANGE-AGENT,
// W-CHK-RANGE-UNRESOLVED), each message from R-S21's templates.
//
// Out of scope (decided before field checks, as the harness already treats them): E-CHK-JSON, E-CHK-SHAPE,
// E-CHK-SKELETON, E-CHK-BATCH. The oracle assumes the reply has been extracted, is valid against proposal-v3, and
// names the prompt's skeleton and batch. E-USAGE on a malformed `previous:` line (W-CS4-Δ41) is the harness's
// concern (no report is written).
//
// Readings the rater made where the text leaves a choice (none is known to be exercised by a witness):
//   - Several human-only fields on one mapping are reported in R-S10's listed order (nullEquivalents, acceptance,
//     decision, datatype, then an attribute's relation), not in the reply's member order (R-S13: member order
//     never decides anything).
//   - `sdd:NoRelation` on a reference slot is E-CHK-KIND (R-S7's parenthesis covers "in containment slots only").
//   - A referent is "named" by a type mapping (R-S36's uniqueness) only once that mapping's referent check passed;
//     a later type naming it, in skeleton order, is E-CHK-REFERENT. A mapping with E-CHK-FIELDS names nothing.
//   - For R-S8, a type's referentClass is "given, as a permitted class, by the same proposal" when the first
//     mapping keyed by that type carries a referentClass that is a permitted class term, whatever else that mapping
//     fails (an E-CHK-REFERENT-CLASS, say). sdd:NoRelation is exempt from R-S8 altogether (no
//     W-CHK-RANGE-UNRESOLVED either).
//   - An unknown key mapped twice is E-CHK-UNKNOWN-KEY twice (once per mapping, in proposal order); a slot mapped
//     more than once is E-CHK-DUPLICATE once. Duplicate mappings of a slot are each field-checked, in reply order.
//   - Named ancestry is the transitive closure of each class's `superclasses`, with its `bfo_ancestors`.
//
// Changes after the first run against the issued witnesses (each the rater's own mistake, fixed from the spec text):
//   none. The first run, made only after this file was written, agreed with all 35 v1.0 CheckReport witnesses on every
//   entry's code, key, field, value, rule and message, in order, on status and on previousSddSha256. The rater also
//   ran this oracle, outside the harness, on the C-S4 variants the spec states without a file (W-CS4-Δ2–Δ4, Δ6, Δ8,
//   Δ10, Δ11, Δ13, Δ17, Δ22–Δ29, Δ31, Δ33, Δ34, Δ36, Δ37, each made by the stated change to a v1.0 reply:
//   minimal/proposal-things.txt, full/proposal-valid.txt or full/proposal-server-known.txt with its own prompt);
//   each outcome matched the spec's statement (Δ10: 10 + 35 E-CHK-CATEGORY, 7 E-CHK-KIND, 10 W-CHK-GENERIC on t1–t10).
'use strict';

let BY_CURIE = {};
let BY_IRI = {};
const ANC = new Map(); // IRI -> Set of ancestor IRIs (excluding itself)

const ICE = 'cco:ont00000958';
const AGENT = 'cco:ont00001017';
const MATERIAL = 'bfo:BFO_0000040';
const HUMAN = ['nullEquivalents', 'acceptance', 'decision', 'datatype'];
const FIELDS = {
  type: ['key', 'referent', 'referentClass', 'recordClass', 'rationale'],
  attribute: ['key', 'about', 'role', 'iceClass', 'rationale'],
  reference: ['key', 'relation', 'rationale'],
  containment: ['key', 'relation', 'rationale'],
};

function setTerms(byCurie, byIri) {
  BY_CURIE = byCurie;
  BY_IRI = byIri;
  ANC.clear();
}

function ancestors(iri) {
  if (ANC.has(iri)) return ANC.get(iri);
  const out = new Set();
  ANC.set(iri, out); // guards against a cycle
  const t = BY_IRI[iri];
  if (t) {
    for (const s of t.superclasses || []) {
      out.add(s);
      for (const a of ancestors(s)) out.add(a);
    }
    for (const b of t.bfo_ancestors || []) out.add(b);
  }
  out.delete(iri);
  return out;
}

const iriOf = (curie) => (BY_CURIE[curie] ? BY_CURIE[curie].iri : null);
const curieOf = (iri) => (BY_IRI[iri] ? BY_IRI[iri].curie : iri);
const labelOf = (curie) => (BY_CURIE[curie] ? BY_CURIE[curie].label : '');
// "is or descends from", by CURIE
function isA(curie, ofCurie) {
  if (curie === ofCurie) return true;
  const a = iriOf(curie), b = iriOf(ofCurie);
  if (!a || !b) return false;
  return ancestors(a).has(b);
}
const isPermittedClass = (c) => typeof c === 'string' && !!BY_CURIE[c] && BY_CURIE[c].permitted === true && BY_CURIE[c].kind === 'class';
const isBfo = (c) => typeof c === 'string' && c.startsWith('bfo:');

function check(slots, proposal, ctx) {
  ctx = ctx || {};
  const known = Array.isArray(ctx.known) ? ctx.known : [];
  const knownByKey = new Map();
  for (const k of known) if (!knownByKey.has(k.key)) knownByKey.set(k.key, k);
  const prev = ctx.previous === undefined || ctx.previous === 'none' ? null : ctx.previous;

  const errs = [];
  const warns = [];
  const E = (code, key, field, value, rule, message) => errs.push([code, key, field, value, rule, message]);
  const W = (code, key, field, value, rule, message) => warns.push([code, key, field, value, rule, message]);

  const slotByKey = new Map(slots.map((s) => [s.key, s]));
  const things = Array.isArray(proposal.things) ? proposal.things : [];
  const mappings = Array.isArray(proposal.mappings) ? proposal.mappings : [];

  // ---- R-S6 coverage
  const count = new Map();
  for (const m of mappings) count.set(m.key, (count.get(m.key) || 0) + 1);
  for (const s of slots) {
    const n = count.get(s.key) || 0;
    if (n === 0) E('E-CHK-MISSING', s.key, null, null, 'R-S6', `Slot ${s.key} has no mapping in this batch.`);
    else if (n > 1) E('E-CHK-DUPLICATE', s.key, null, null, 'R-S6', `Slot ${s.key} is mapped more than once.`);
  }
  for (const m of mappings) {
    if (!slotByKey.has(m.key)) E('E-CHK-UNKNOWN-KEY', m.key, null, null, 'R-S6', `${m.key} is not a slot in this batch.`);
  }

  // ---- R-S7 on one field: returns true when it passes (term, then kind)
  function terms(key, field, value, expected, allowNoRelation) {
    if (field === 'relation' && value === 'sdd:NoRelation') {
      if (allowNoRelation) return true;
      E('E-CHK-KIND', key, field, value, 'R-S7', `${field} ${value} is not a permitted ${expected} term.`);
      return false;
    }
    const t = BY_CURIE[value];
    if (!t) {
      E('E-CHK-TERM', key, field, value, 'R-S7', `${field} ${value} is not in the term list.`);
      return false;
    }
    const kind = expected === 'class' ? 'class' : 'object_property';
    if (t.permitted !== true || t.kind !== kind) {
      E('E-CHK-KIND', key, field, value, 'R-S7', `${field} ${value} is not a permitted ${expected} term.`);
      return false;
    }
    return true;
  }
  const generic = (key, field, value) => {
    if (isBfo(value) || value === ICE) {
      W('W-CHK-GENERIC', key, field, value, 'R-S5', `${field} ${value} (${labelOf(value)}) is a top-level class; check it is specific enough.`);
    }
  };
  // R-S5 category on recordClass and iceClass, then its warning
  function icField(key, field, value) {
    if (!terms(key, field, value, 'class')) return;
    if (!isA(value, ICE)) {
      E('E-CHK-CATEGORY', key, field, value, 'R-S5', `${field} ${value} (${labelOf(value)}) is not cco:ont00000958 (Information Content Entity) or a subclass of it.`);
      return;
    }
    generic(key, field, value);
  }

  // ---- things, in reply order
  const thingById = new Map(); // first thing of each id
  for (const th of things) {
    if (thingById.has(th.id)) {
      E('E-CHK-THING-ID', th.id, 'id', th.id, 'R-S36', `Thing ${th.id} is listed more than once.`);
      continue;
    }
    thingById.set(th.id, th);
    if (terms(th.id, 'class', th.class, 'class')) {
      generic(th.id, 'class', th.class);
      if (isA(th.class, ICE)) {
        W('W-CHK-THING-ICE', th.id, 'class', th.class, 'R-S38', `class ${th.class} (${labelOf(th.class)}) is information content; assess the thing's evidence and rationale before accepting it.`);
      }
    }
    for (const ev of th.evidence || []) {
      if (!slotByKey.has(ev)) E('E-CHK-EVIDENCE', th.id, 'evidence', ev, 'R-S36', `Thing ${th.id} names evidence ${ev}, which is not a line of this batch.`);
    }
  }

  // the referentClass each type of this batch gives, for R-S8
  const givenClass = new Map();
  for (const m of mappings) {
    const s = slotByKey.get(m.key);
    if (!s || s.kind !== 'type' || givenClass.has(m.key)) continue;
    givenClass.set(m.key, isPermittedClass(m.referentClass) ? m.referentClass : null);
  }

  // ---- R-S8 on one relation
  function range(key, s, rel) {
    const ownerKey = s.kind === 'containment' ? s.child : s.owner;
    const targetKey = s.kind === 'containment' ? s.container : s.target;
    const gDom = givenClass.get(ownerKey), gRan = givenClass.get(targetKey);
    if (!gDom || !gRan) {
      W('W-CHK-RANGE-UNRESOLVED', key, 'relation', rel, 'R-S8', `relation ${rel}: the domain/range check needs a referentClass not yet mapped.`);
      return;
    }
    const t = BY_CURIE[rel];
    const failures = []; // [given, required] by side, domain first
    const side = (given, reqIris) => {
      const reqs = (reqIris || []).map(curieOf).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      for (const r of reqs) if (!isA(given, r)) failures.push([given, r]);
    };
    side(gDom, t.domain);
    side(gRan, t.range);
    if (failures.length === 0) return;
    const agentCase = ([g, r]) => (isA(r, AGENT) && isA(g, MATERIAL)) || (isA(g, AGENT) && isA(r, MATERIAL));
    if (!failures.every(agentCase)) {
      E('E-CHK-RANGE', key, 'relation', rel, 'R-S8', `relation ${rel} does not admit the referent classes it connects (domain/range).`);
      return;
    }
    const seen = new Set();
    const parts = [];
    for (const [g, r] of failures) {
      const id = `${g} ${r}`;
      if (seen.has(id)) continue;
      seen.add(id);
      parts.push(`${g} (${labelOf(g)}) is a subclass of ${r} (${labelOf(r)})`);
    }
    W('W-CHK-RANGE-AGENT', key, 'relation', rel, 'R-S8', `relation ${rel} (${labelOf(rel)}) is admitted with an Agent warning: the term list does not state that ${parts.join(', nor that ')}. Membership of Agent is not shown by class; decide whether the relation holds for these things.`);
  }

  // ---- mappings, in skeleton order (duplicates in reply order)
  const claimed = new Set(); // referents named by a type mapping that passed
  for (const s of slots) {
    for (const m of mappings.filter((x) => x.key === s.key)) {
      const key = m.key;
      // R-S10
      const human = HUMAN.filter((f) => Object.prototype.hasOwnProperty.call(m, f));
      if (s.kind === 'attribute' && Object.prototype.hasOwnProperty.call(m, 'relation')) human.push('relation');
      for (const f of human) E('E-CHK-HUMAN-FIELD', key, f, null, 'R-S10', `${f} can only be set by a person at acceptance.`);
      // field set
      const want = FIELDS[s.kind];
      const have = Object.keys(m).filter((f) => !human.includes(f));
      if (have.length !== want.length || !want.every((f) => have.includes(f))) {
        E('E-CHK-FIELDS', key, null, null, 'R-S20', `${key} must have exactly the fields ${want.join(', ')}.`);
        continue;
      }
      if (s.kind === 'type') {
        // referent
        let refClass; // the referent's class when the referent passed
        const r = m.referent;
        if (thingById.has(r) && !claimed.has(r)) refClass = thingById.get(r).class;
        else if (r === key && knownByKey.has(r) && !claimed.has(r)) refClass = knownByKey.get(r).class;
        if (refClass === undefined) {
          E('E-CHK-REFERENT', key, 'referent', r, 'R-S36', `${key} must name as referent a thing of this reply, or its own known key, that no other type names; it names ${r}.`);
        } else claimed.add(r);
        // recordClass
        icField(key, 'recordClass', m.recordClass);
        // referentClass: R-S7, then E-CHK-REFERENT-CLASS; its warnings are the thing's (R-S5 v1.0)
        if (terms(key, 'referentClass', m.referentClass, 'class') && refClass !== undefined && m.referentClass !== refClass) {
          E('E-CHK-REFERENT-CLASS', key, 'referentClass', m.referentClass, 'R-S36', `referentClass ${m.referentClass} (${labelOf(m.referentClass)}) differs from the class of the thing ${key} names as its referent.`);
        }
      } else if (s.kind === 'attribute') {
        const a = m.about;
        const aboutOk = a === null || a === 'record' || thingById.has(a) || knownByKey.has(a);
        if (!aboutOk) {
          E('E-CHK-ABOUT', key, 'about', a, 'R-S37', `about ${a} is not a thing of this reply, a known thing, "record" or null.`);
        } else {
          const mustBeNull = a === null || a === 'record';
          if (mustBeNull !== (m.role === null)) {
            E('E-CHK-ROLE', key, 'role', m.role, 'R-S37', `${key}: role must be null exactly when about is "record" or null.`);
          }
        }
        if (m.iceClass !== null) icField(key, 'iceClass', m.iceClass);
      } else {
        const rel = m.relation;
        if (terms(key, 'relation', rel, 'object property', s.kind === 'containment') && rel !== 'sdd:NoRelation') range(key, s, rel);
      }
    }
  }

  return { errs, warns, previousSddSha256: prev };
}

module.exports = { check, setTerms };
