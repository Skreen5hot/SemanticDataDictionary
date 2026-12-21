// core/check (C-S4): Skeleton + the prompt being answered + pasted bytes -> CheckReport. Pure.
// Rules: R-S5, R-S6, R-S7, R-S8, R-S10, R-S13, R-S14, R-S20, R-S21; v1.0: R-S36, R-S37, R-S38, R-S41 (CheckReport v4).

import { sha256Hex, toU8, fromUtf8, CONTEXT_IRI } from './canonical.mjs';
import { validate } from './jsonschema.mjs';
import { readJsonLd, UsageError } from './skeleton.mjs';
import { ICE_CURIE, NO_RELATION } from './terms.mjs';

const BEGIN_DATA = '-----BEGIN DATA (untrusted)-----';
const END_DATA = '-----END DATA-----';
const BEGIN_KNOWN = '-----BEGIN KNOWN THINGS (untrusted)-----';
const END_KNOWN = '-----END KNOWN THINGS-----';
const HUMAN_FIELDS = ['nullEquivalents', 'acceptance', 'decision', 'datatype'];
// R-S20 (v1.0): the field sets, each in its E-CHK-FIELDS order.
const FIELD_SETS = {
  type: ['key', 'referent', 'referentClass', 'recordClass', 'rationale'],
  attribute: ['key', 'about', 'role', 'iceClass', 'rationale'],
  reference: ['key', 'relation', 'rationale'],
  containment: ['key', 'relation', 'rationale'],
};
// R-S20 (v1.0): the fields, in check order.
const FIELD_ORDER = ['referent', 'recordClass', 'referentClass', 'about', 'role', 'iceClass', 'relation'];
const PREVIOUS_FORMAT = /^([0-9a-f]{64}|none)$/;

const notARequest = (detail = 'the prompt is not an SDD mapping request') => new UsageError('E-USAGE', detail);

/**
 * Read the prompt's header (skeleton, terms, batch, round, previous), its DATA lines (parsed, and as raw text) and, v1.0,
 * its KNOWN THINGS lines (R-S41). A prompt whose `previous:` line is missing or is neither 64 lower-case hex digits nor
 * `none`, or reads `none` while its KNOWN THINGS block holds a line, is not one this release writes (E-USAGE, R-S23).
 */
export function parsePrompt(promptBytes) {
  const text = fromUtf8(toU8(promptBytes));
  const lines = text.split('\n');
  const header = (name) => {
    const prefix = name + ': ';
    const l = lines.slice(0, 8).find((x) => x.startsWith(prefix));
    return l === undefined ? undefined : l.slice(prefix.length);
  };
  const skeletonSha256 = header('skeleton');
  const batch = header('batch');
  const roundText = header('round');
  const previousText = header('previous');
  const begin = lines.indexOf(BEGIN_DATA);
  const end = begin < 0 ? -1 : lines.indexOf(END_DATA, begin + 1);
  const kBegin = end < 0 ? -1 : lines.indexOf(BEGIN_KNOWN, end + 1);
  const kEnd = kBegin < 0 ? -1 : lines.indexOf(END_KNOWN, kBegin + 1);
  if (!skeletonSha256 || !batch || !/^[1-9][0-9]*$/.test(roundText || '') || begin < 0 || end < 0 || kBegin < 0 || kEnd < 0) {
    throw notARequest();
  }
  if (previousText === undefined || !PREVIOUS_FORMAT.test(previousText)) {
    throw notARequest('the prompt has no previous: line of this release (64 lower-case hex digits or none)');
  }
  const data = [];
  const dataLines = lines.slice(begin + 1, end);
  for (const l of dataLines) {
    let obj;
    try { obj = JSON.parse(l); } catch { throw notARequest('the prompt has a DATA line that is not JSON'); }
    if (!obj || typeof obj.key !== 'string' || typeof obj.kind !== 'string') throw notARequest('the prompt has a malformed DATA line');
    data.push(obj);
  }
  const known = [];
  const knownLines = lines.slice(kBegin + 1, kEnd);
  for (const l of knownLines) {
    let obj;
    try { obj = JSON.parse(l); } catch { throw notARequest('the prompt has a KNOWN THINGS line that is not JSON'); }
    if (!obj || typeof obj.key !== 'string' || typeof obj.class !== 'string' || typeof obj.label !== 'string') {
      throw notARequest('the prompt has a malformed KNOWN THINGS line');
    }
    known.push(obj);
  }
  const previous = previousText === 'none' ? null : previousText;
  if (previous === null && known.length) throw notARequest('the prompt reads previous: none, yet its KNOWN THINGS block holds a line');
  return { skeletonSha256, termsSha256: header('terms'), batch, round: Number(roundText), previous, data, dataLines, known, knownLines };
}

/** R-S13 answer extraction: the whole trimmed paste if it is one JSON object, else exactly one ```json block. */
export function extractAnswer(pasteText) {
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  try {
    const v = JSON.parse(pasteText.trim());
    if (isObject(v)) return v;
  } catch { /* fall through to fenced extraction */ }
  const blocks = [...pasteText.matchAll(/```json[ \t]*\r?\n([\s\S]*?)```/g)];
  if (blocks.length !== 1) return undefined;
  try {
    const v = JSON.parse(blocks[0][1].trim());
    return isObject(v) ? v : undefined;
  } catch {
    return undefined;
  }
}

function entry(code, key, field, value, rule, message) {
  return { code, key, field, value, rule, message };
}

/**
 * C-S4. Inputs are bytes plus the parsed proposal schema and a term index. Returns the CheckReport value (version 4).
 * Throws DomainError (E-CTX-EXTERNAL) or UsageError for inputs that are not a matching skeleton/prompt pair.
 */
export function checkProposal({ skeletonBytes, promptBytes, pasteBytes, proposalSchema, terms }) {
  const skeleton = readJsonLd(skeletonBytes, 'skeleton');
  if (!Array.isArray(skeleton.slots)) throw new UsageError('E-USAGE', 'skeleton is not a Skeleton');
  const prompt = parsePrompt(promptBytes);
  if (prompt.skeletonSha256 !== sha256Hex(toU8(skeletonBytes))) {
    throw new UsageError('E-USAGE', 'the prompt was not built from this skeleton');
  }
  const slotByKey = new Map(skeleton.slots.map((s) => [s.key, s]));
  for (const d of prompt.data) {
    const s = slotByKey.get(d.key);
    if (!s || s.kind !== d.kind) throw new UsageError('E-USAGE', `prompt DATA key ${d.key} is not a slot of this skeleton`);
  }

  const errors = [];
  const warnings = [];
  const report = {
    '@context': CONTEXT_IRI,
    '@type': 'CheckReport',
    skeletonSha256: prompt.skeletonSha256,
    previousSddSha256: prompt.previous, // R-S41: the prompt's `previous:` line, verbatim; null for `none`
    batch: prompt.batch,
    round: prompt.round,
    promptSha256: sha256Hex(toU8(promptBytes)),
    proposalSha256: sha256Hex(toU8(pasteBytes)),
    termListSha256: terms.termsSha256,
    status: null,
    errors,
    warnings,
  };
  const finish = () => {
    report.status = errors.length === 0 ? 'validated' : 'rejected';
    return report;
  };

  // ---- R-S13: extraction, schema, skeleton, batch (each failure stops) ----
  const text = fromUtf8(toU8(pasteBytes));
  const answer = extractAnswer(text);
  if (answer === undefined) {
    errors.push(entry('E-CHK-JSON', null, null, null, 'R-S13', 'The reply does not contain exactly one JSON object.'));
    return finish();
  }
  const shape = validate(proposalSchema, answer, { firstOnly: true });
  if (shape.length) {
    const { pointer, keyword } = shape[0];
    errors.push(entry('E-CHK-SHAPE', null, null, pointer, 'R-S13', `The reply does not match the proposal schema at ${pointer} (${keyword}).`));
    return finish();
  }
  if (answer.skeletonSha256 !== prompt.skeletonSha256) {
    errors.push(entry('E-CHK-SKELETON', null, null, answer.skeletonSha256, 'R-S13', 'The reply names a different skeleton than the prompt.'));
    return finish();
  }
  if (answer.batch !== prompt.batch) {
    errors.push(entry('E-CHK-BATCH', null, null, answer.batch, 'R-S13', `The reply names batch ${answer.batch}; the prompt is batch ${prompt.batch}.`));
    return finish();
  }

  // ---- R-S6 coverage ----
  const batchKeys = prompt.data.map((d) => d.key);
  const batchSet = new Set(batchKeys);
  const byKey = new Map();
  for (const m of answer.mappings) {
    if (!byKey.has(m.key)) byKey.set(m.key, []);
    byKey.get(m.key).push(m);
  }
  for (const k of batchKeys) {
    const n = (byKey.get(k) || []).length;
    if (n === 0) errors.push(entry('E-CHK-MISSING', k, null, null, 'R-S6', `Slot ${k} has no mapping in this batch.`));
    else if (n > 1) errors.push(entry('E-CHK-DUPLICATE', k, null, null, 'R-S6', `Slot ${k} is mapped more than once.`));
  }
  const reportedUnknown = new Set();
  for (const m of answer.mappings) {
    if (!batchSet.has(m.key) && !reportedUnknown.has(m.key)) {
      reportedUnknown.add(m.key);
      errors.push(entry('E-CHK-UNKNOWN-KEY', m.key, null, null, 'R-S6', `${m.key} is not a slot in this batch.`));
    }
  }

  // R-S7 for a class-valued field: E-CHK-TERM, then E-CHK-KIND; returns the term or null (an error was pushed).
  const classTerm = (key, field, value) => {
    const term = terms.get(value);
    if (!term) { errors.push(entry('E-CHK-TERM', key, field, value, 'R-S7', `${field} ${value} is not in the term list.`)); return null; }
    if (!term.permitted || term.kind !== 'class') {
      errors.push(entry('E-CHK-KIND', key, field, value, 'R-S7', `${field} ${value} is not a permitted class term.`));
      return null;
    }
    return term;
  };
  const generic = (value) => value.startsWith('bfo:') || value === ICE_CURIE;

  // ---- R-S20 (v1.0): things, in reply order (R-S36, R-S38) ----
  const thingById = new Map(); // id -> the first thing with that id (references name the first)
  for (const t of answer.things) {
    if (thingById.has(t.id)) {
      errors.push(entry('E-CHK-THING-ID', t.id, 'id', t.id, 'R-S36', `Thing ${t.id} is listed more than once.`));
      continue;
    }
    thingById.set(t.id, t);
    const term = classTerm(t.id, 'class', t.class);
    if (term) {
      if (generic(t.class)) {
        warnings.push(entry('W-CHK-GENERIC', t.id, 'class', t.class, 'R-S5', `class ${t.class} (${term.label}) is a top-level class; check it is specific enough.`));
      }
      if (terms.isIce(t.class)) {
        warnings.push(entry('W-CHK-THING-ICE', t.id, 'class', t.class, 'R-S38',
          `class ${t.class} (${term.label}) is information content; assess the thing's evidence and rationale before accepting it.`));
      }
    }
    for (const ev of t.evidence) {
      if (!batchSet.has(ev)) {
        errors.push(entry('E-CHK-EVIDENCE', t.id, 'evidence', ev, 'R-S36', `Thing ${t.id} names evidence ${ev}, which is not a line of this batch.`));
      }
    }
  }
  const knownByKey = new Map(prompt.known.map((k) => [k.key, k]));

  // referentClass available for R-S8: the type's mapping in this proposal (first occurrence), if it names a
  // permitted class. (C-S4 takes no previous SDD on its CLI surface, so "same proposal" is the only source.)
  const referentOf = (typeKey) => {
    const ms = batchSet.has(typeKey) ? byKey.get(typeKey) : undefined;
    const rc = ms && ms[0].referentClass;
    if (typeof rc !== 'string') return null;
    const t = terms.get(rc);
    return t && t.permitted && t.kind === 'class' ? rc : null;
  };
  const dataByKey = new Map(prompt.data.map((d) => [d.key, d]));
  const referentsNamed = new Set(); // the referents reserved by the type mappings checked so far (skeleton order)

  // ---- R-S20 per-mapping traversal, in skeleton (DATA) order ----
  for (const k of batchKeys) {
    const ms = byKey.get(k);
    if (!ms) continue;
    const m = ms[0];
    const slot = slotByKey.get(k);

    // R-S10 (v1.0: an attribute's `relation` is human-only, R-S42).
    const human = slot.kind === 'attribute' ? [...HUMAN_FIELDS.slice(0, 4), 'relation'] : HUMAN_FIELDS;
    const humanOrder = ['nullEquivalents', 'acceptance', 'decision', 'datatype', 'relation'].filter((h) => human.includes(h));
    for (const h of humanOrder) {
      if (Object.prototype.hasOwnProperty.call(m, h)) {
        errors.push(entry('E-CHK-HUMAN-FIELD', k, h, null, 'R-S10', `${h} can only be set by a person at acceptance.`));
      }
    }
    const expected = FIELD_SETS[slot.kind];
    const present = Object.keys(m).filter((f) => !human.includes(f));
    const sameSet = present.length === expected.length && expected.every((f) => present.includes(f));
    if (!sameSet) {
      errors.push(entry('E-CHK-FIELDS', k, null, null, 'R-S20', `${k} must have exactly the fields ${expected.join(', ')}.`));
      continue;
    }

    let referentPassed = false;
    let aboutPassed = false;
    for (const field of FIELD_ORDER) {
      if (!expected.includes(field)) continue;
      const value = m[field];
      const err = (code, rule, message) => errors.push(entry(code, k, field, value, rule, message));

      // R-S36: a type's referent is a thing of this reply, or its own key when that key is a known thing, and no
      // earlier type mapping has reserved it. Only a referent check that passes reserves its referent; one that fails
      // reserves nothing (2026-12-12, on the registrar's review of M3; W-CS4-Δ42, W-CS4-Δ43).
      if (field === 'referent') {
        const ok = (thingById.has(value) || (value === k && knownByKey.has(k))) && !referentsNamed.has(value);
        if (ok) referentsNamed.add(value);
        if (!ok) {
          err('E-CHK-REFERENT', 'R-S36', `${k} must name as referent a thing of this reply, or its own known key, that no other type names; it names ${value}.`);
        } else {
          referentPassed = true;
        }
        continue;
      }
      // R-S37: what an attribute is about, and its role.
      if (field === 'about') {
        if (value === null || value === 'record' || thingById.has(value) || knownByKey.has(value)) aboutPassed = true;
        else err('E-CHK-ABOUT', 'R-S37', `about ${value} is not a thing of this reply, a known thing, "record" or null.`);
        continue;
      }
      if (field === 'role') {
        if (!aboutPassed) continue;
        const aboutThing = m.about !== null && m.about !== 'record';
        if (aboutThing !== (value !== null)) err('E-CHK-ROLE', 'R-S37', `${k}: role must be null exactly when about is "record" or null.`);
        continue;
      }

      const isRelation = field === 'relation';
      // R-S5 (v0.5): a null iceClass asserts no specific classification; no term, kind or category check, no warning.
      if (field === 'iceClass' && value === null) continue;
      // R-S7: term, then kind.
      if (isRelation && value === NO_RELATION) {
        if (slot.kind === 'containment') continue; // exempt from kind, category and R-S8
        err('E-CHK-KIND', 'R-S7', `${field} ${value} is not a permitted object property term.`);
        continue;
      }
      const term = terms.get(value);
      if (!term) { err('E-CHK-TERM', 'R-S7', `${field} ${value} is not in the term list.`); continue; }
      if (!term.permitted || term.kind !== (isRelation ? 'object_property' : 'class')) {
        err('E-CHK-KIND', 'R-S7', `${field} ${value} is not a permitted ${isRelation ? 'object property' : 'class'} term.`);
        continue;
      }
      const label = term.label;

      // R-S5: category.
      if ((field === 'recordClass' || field === 'iceClass') && !terms.isIce(value)) {
        err('E-CHK-CATEGORY', 'R-S5', `${field} ${value} (${label}) is not cco:ont00000958 (Information Content Entity) or a subclass of it.`);
        continue;
      }

      // R-S36: the referentClass is the referent's class (the KNOWN line's, for a known referent). No warning: the
      // warnings on a class a type and its referent share are the thing's (R-S5).
      if (field === 'referentClass') {
        if (referentPassed) {
          const ref = thingById.get(m.referent) ?? knownByKey.get(m.referent);
          if (ref.class !== value) {
            err('E-CHK-REFERENT-CLASS', 'R-S36', `referentClass ${value} (${label}) differs from the class of the thing ${k} names as its referent.`);
          }
        }
        continue;
      }

      // R-S8: domain and range, with the Agent rule (v1.0).
      if (isRelation) {
        const data = dataByKey.get(k);
        const [domainSide, rangeSide] = slot.kind === 'containment' ? [data.child, data.container] : [data.owner, data.target];
        const dRc = referentOf(domainSide);
        const rRc = referentOf(rangeSide);
        if (dRc === null || rRc === null) {
          warnings.push(entry('W-CHK-RANGE-UNRESOLVED', k, field, value, 'R-S8', `${field} ${value}: the domain/range check needs a referentClass not yet mapped.`));
          continue;
        }
        const j = terms.judgeRelation(term, dRc, rRc);
        if (j.status === 'error') err('E-CHK-RANGE', 'R-S8', `${field} ${value} does not admit the referent classes it connects (domain/range).`);
        else if (j.status === 'agent') {
          warnings.push(entry('W-CHK-RANGE-AGENT', k, field, value, 'R-S8',
            `relation ${value} (${label}) is admitted with an Agent warning: the term list does not state that ${terms.unstated(j.failures)}. Membership of Agent is not shown by class; decide whether the relation holds for these things.`));
        }
        continue;
      }

      // Warnings (no error on this field), R-S5: W-CHK-GENERIC on recordClass and iceClass.
      if (generic(value)) {
        warnings.push(entry('W-CHK-GENERIC', k, field, value, 'R-S5', `${field} ${value} (${label}) is a top-level class; check it is specific enough.`));
      }
    }
  }
  return finish();
}
