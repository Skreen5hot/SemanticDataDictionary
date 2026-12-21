// core/accept (C-S6): Skeleton + Inventory + decisions + >= 1 (CheckReport, paste) pair (+ optional previous SDD, and
// optional known SDD) -> SemanticDataDictionary. Pure: the caller supplies bytes, the term index and the time of the act.
// Rules: R-S1, R-S9, R-S10, R-S14, R-S15, R-S16, R-S17 (merge), R-S18, R-S23, R-S24, R-S34, R-S35; seam S-O3 (decisions).
// v0.8 (prop-007 N-3): NSC input writes R-S25's `source` plus `inventorySha256`, R-S24's NSC mapping sources, R-S28's
// datatypes and R-S33's `entities` snapshot (written afresh on every act); R-S32's contractId scope is core/carry's R7.
// v0.8.1 (prop-009): R-S35, the relations of the SDD to be written hold against that SDD's own referent classes, or
// nothing is written (E-ACC-RANGE).
// v1.0 (prop-008): SDD version 4 in context sdd-v3.jsonld (R-S16, R-S24); things (R-S36 to R-S40, core/things), the
// attribute's `about`, `role` and person-chosen `relation` (R-S37, R-S42); the known-thing binding and `--known`
// (R-S18); refusals in R-S18's order: R-S18's, E-ACC-THING-ACT, E-ACC-RELATION, E-ACC-ABOUT and E-ACC-RANGE,
// E-ACC-UNCONFIRMED.

import { sha256Hex, toU8, fromUtf8, cmp, CONTEXT_IRI, CONTEXT_IRI_V1, CONTEXT_IRI_SDD, JIRA_FORMAT, NSC_FORMAT } from './canonical.mjs';
import { readJsonLd, readJsonObject, formatOf, buildSlots, VALUE_TABLE, DomainError, UsageError, MESSAGES } from './skeleton.mjs';
import { extractAnswer } from './check.mjs';
import { carryPrevious, namesThing, sourceOf } from './carry.mjs';
import { NO_RELATION, AGENT_CURIE, MATERIAL_ENTITY_CURIE } from './terms.mjs';
import { nscDatatype } from './nsc.mjs';
import { constructThings, isThingRef, confirmationsFault, CONFIRMATION_AT } from './things.mjs';

export const ABSENCE_KINDS = ['missing', 'explicit_null', 'empty_string', 'empty_array', 'indistinguishable'];
/** R-S24 (v1.0): the only SDD version this release reads and writes. */
export const SDD_VERSION = 4;
const FIELD_SETS = {
  type: ['key', 'referent', 'referentClass', 'recordClass', 'rationale'],
  attribute: ['key', 'about', 'role', 'iceClass', 'rationale'],
  reference: ['key', 'relation', 'rationale'],
  containment: ['key', 'relation', 'rationale'],
};
const THING_FIELDS = ['id', 'class', 'label', 'evidence', 'rationale'];
const AT_FORMAT = /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$/;

const usage = (detail) => new UsageError('E-USAGE', detail);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string';
const refuse = (code, key, value, rule, message) => new DomainError(code, { key, field: null, value, rule, message });
const sameKeys = (o, fields) => Object.keys(o).length === fields.length && fields.every((f) => Object.prototype.hasOwnProperty.call(o, f));

/**
 * S-O3 (v1.0: with R-S39's members; R-S43's attributions): parse and shape-check the decisions input. Not JSON or wrong
 * shape is E-USAGE (bad arguments, R-S23), before any other refusal of C-S6. R-S43 (2026-12-13): a decisions entry may
 * carry `report`, and `by` and `at` together; a merge may be `{pair, by, at}`; a split may carry `by` and `at`. The
 * detail names the first fault, looking at `decisions`, then `merges`, then `splits`, then `confirmations` (R-S39), then
 * `relations`, then *(2026-12-14)* `nullEquivalents` (R-S15: not an object here; its members in nullEquivalentsFault).
 * `reportShas` (a Set of the sha256s of the supplied check reports) lets an entry's `report` be checked; when it is
 * omitted only its form is. Merges are returned as `{pair, by, at}` (`by` and `at` null when the entry gave none).
 */
export function readDecisions(bytes, reportShas = null) {
  let text = fromUtf8(toU8(bytes));
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  let d;
  try { d = JSON.parse(text); } catch { throw usage('the decisions file is not JSON'); }
  if (!isObj(d)) throw usage('the decisions file is not a JSON object');
  const members = ['by', 'decisions', 'nullEquivalents', 'relations', 'confirmations', 'merges', 'splits'];
  for (const k of Object.keys(d)) if (!members.includes(k)) throw usage(`decisions: unknown member ${k}`);
  if (!isStr(d.by) || d.by.length === 0) throw usage('decisions: "by" must be a non-empty string');
  if (!Array.isArray(d.decisions)) throw usage('decisions: "decisions" must be an array');
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  // R-S43: the attribution faults of one entry, in the order the rule lists them.
  const attributionFault = (what, x) => {
    if (has(x, 'by') !== has(x, 'at')) return `${what} must carry both by and at, or neither`;
    if (has(x, 'by') && (!isStr(x.by) || x.by.length === 0)) return `${what}.by must be a non-empty string`;
    if (has(x, 'at') && (!isStr(x.at) || !CONFIRMATION_AT.test(x.at))) return `${what}.at must be a time of the form YYYY-MM-DDTHH:MM:SSZ`;
    return null;
  };
  const seen = new Set();
  d.decisions.forEach((x, i) => {
    if (!isObj(x) || !isStr(x.key) || (x.decision !== 'accept' && x.decision !== 'reject') ||
        Object.keys(x).some((k) => !['key', 'decision', 'report', 'by', 'at'].includes(k))) {
      throw usage('decisions: each decision must be {"key": string, "decision": "accept" | "reject"}, with an optional "report", and "by" and "at" together');
    }
    if (seen.has(x.key)) throw usage(`decisions: key ${x.key} is decided more than once`);
    seen.add(x.key);
    const fault = attributionFault(`decisions[${i}]`, x);
    if (fault) throw usage(fault);
    if (has(x, 'report') && (!isStr(x.report) || (reportShas !== null && !reportShas.has(x.report)))) {
      throw usage(`decisions[${i}].report must be the sha256 of a supplied check report`);
    }
  });
  const merges = d.merges === undefined ? [] : d.merges;
  if (!Array.isArray(merges)) throw usage('decisions: "merges" must be an array of pairs of thing references');
  const isPair = (p) => Array.isArray(p) && p.length === 2 && p.every(isThingRef);
  const mergesRead = merges.map((m, i) => {
    if (isPair(m)) return { pair: m, by: null, at: null };
    if (!isObj(m) || Object.keys(m).length !== 3 || !has(m, 'pair') || !has(m, 'by') || !has(m, 'at') || !isPair(m.pair)) {
      throw usage(`merges[${i}] must be a pair of thing references, or an object whose only members are pair, by and at`);
    }
    const fault = attributionFault(`merges[${i}]`, m);
    if (fault) throw usage(fault);
    return { pair: m.pair, by: m.by, at: m.at };
  });
  const splits = d.splits === undefined ? [] : d.splits;
  if (!Array.isArray(splits)) throw usage('decisions: "splits" must be an array of {"thing": <thing reference>, "attributes": [distinct attribute keys]}');
  splits.forEach((sp, i) => {
    if (!isObj(sp) || Object.keys(sp).some((k) => !['thing', 'attributes', 'by', 'at'].includes(k)) || !isThingRef(sp.thing) ||
        !Array.isArray(sp.attributes) || sp.attributes.length === 0 || !sp.attributes.every(isStr) || new Set(sp.attributes).size !== sp.attributes.length) {
      throw usage('decisions: "splits" must be an array of {"thing": <thing reference>, "attributes": [distinct attribute keys]}, each with "by" and "at" together or neither');
    }
    const fault = attributionFault(`splits[${i}]`, sp);
    if (fault) throw usage(fault);
  });
  // R-S39 (revised 2026-12-12): each confirmation is {thing, by, at}; its detail R-S39's exactly.
  const confirmations = d.confirmations === undefined ? [] : d.confirmations;
  const cfault = confirmationsFault(confirmations);
  if (cfault !== null) throw usage(cfault);
  const relations = d.relations === undefined ? {} : d.relations;
  if (!isObj(relations) || !Object.values(relations).every(isStr)) throw usage('decisions: "relations" must be an object from attribute keys to CURIEs');
  // R-S15 (2026-12-14): `nullEquivalents` is looked at last (R-S43); its members are judged by nullEquivalentsFault once
  // the skeleton says which keys are attributes.
  const ne = d.nullEquivalents === undefined ? {} : d.nullEquivalents;
  if (!isObj(ne)) throw usage('nullEquivalents must be an object');
  return {
    by: d.by, decisions: d.decisions, nullEquivalents: ne, relations, confirmations, merges: mergesRead,
    splits: splits.map((sp) => ({ thing: sp.thing, attributes: sp.attributes, by: has(sp, 'by') ? sp.by : null, at: has(sp, 'at') ? sp.at : null })),
  };
}

/**
 * R-S15 (2026-12-14, on the registrar's rulings): the E-USAGE detail for a malformed member of `nullEquivalents`, or
 * null. Members are judged in key order (JavaScript string order of their names, whatever their order in the object);
 * for the first faulty one, its name first (not the key of an attribute decided "accept" in these decisions: a type, an
 * attribute decided "reject" or not decided, or a key that is no slot), then its value (an array of strings).
 * `kindOf` maps a slot key to its kind.
 */
export function nullEquivalentsFault(dec, kindOf) {
  const decided = new Map(dec.decisions.map((x) => [x.key, x.decision]));
  for (const k of Object.keys(dec.nullEquivalents).sort(cmp)) {
    if (decided.get(k) !== 'accept' || kindOf.get(k) !== 'attribute') {
      return `nullEquivalents names ${k}, which is not an attribute decided "accept" in these decisions`;
    }
    const v = dec.nullEquivalents[k];
    if (!Array.isArray(v) || !v.every(isStr)) return `nullEquivalents gives ${k} a value that is not an array of strings`;
  }
  return null;
}

function readReport(bytes, i) {
  const r = readJsonLd(bytes, `report ${i + 1}`);
  if (r['@type'] !== 'CheckReport' || !Array.isArray(r.errors) || !Number.isInteger(r.round) || r.round < 1 ||
      !isStr(r.batch) || !isStr(r.promptSha256) || !isStr(r.proposalSha256) || !isStr(r.skeletonSha256) ||
      !(r.previousSddSha256 === null || isStr(r.previousSddSha256)) ||
      (r.status !== 'validated' && r.status !== 'rejected')) {
    throw usage(`report ${i + 1} is not a CheckReport (version 4)`);
  }
  return r;
}

/**
 * R-S24: the detail of the refusal of a previous SDD of another version. *(2026-12-13.)* `which` names the SDD refused:
 * `known` for C-S6's `--known`, `previous` everywhere else.
 */
export function versionDetail(v, which = 'previous') {
  return `the ${which} SDD has sddVersion ${v === undefined ? 'undefined' : JSON.stringify(v)}; this release reads only sddVersion ${SDD_VERSION}`;
}

/** R-S16 (v1.0): the detail of the refusal of a version-4 SDD in a context other than sdd-v3.jsonld. */
export function sddContextDetail(name) {
  return `the file was made by an earlier release (context ${name}); this release reads SDDs only in context sdd-v3.jsonld`;
}

/**
 * A previous SemanticDataDictionary (C-S3 and C-S6 --previous, C-S6 --known, C-S7). R-S16 (v1.0, one context per kind):
 * an SDD is read only in sdd-v3.jsonld; in sdd-v1.jsonld or sdd-v2.jsonld it is E-USAGE with R-S24's detail when its
 * sddVersion is not 4, else with R-S16's; any other context is E-CTX-EXTERNAL. R-S24: an sddVersion other than 4 is
 * E-USAGE; a file of another kind is E-USAGE.
 */
export function readPrevious(bytes, which = 'previous') {
  const p = readJsonObject(bytes, 'previous SDD');
  const ctx = p['@context'];
  if (ctx === CONTEXT_IRI_V1 || ctx === CONTEXT_IRI) {
    if (p['@type'] !== 'SemanticDataDictionary') throw usage('the previous file is not a SemanticDataDictionary');
    if (p.sddVersion !== SDD_VERSION) throw usage(versionDetail(p.sddVersion, which));
    throw usage(sddContextDetail(ctx === CONTEXT_IRI_V1 ? 'sdd-v1.jsonld' : 'sdd-v2.jsonld'));
  }
  if (ctx !== CONTEXT_IRI_SDD) {
    throw new DomainError('E-CTX-EXTERNAL', {
      key: null, field: null, value: typeof ctx === 'string' ? ctx : ctx === undefined ? null : JSON.stringify(ctx),
      rule: 'R-S16', message: MESSAGES['E-CTX-EXTERNAL'],
    });
  }
  if (p['@type'] !== 'SemanticDataDictionary') throw usage('the previous file is not a SemanticDataDictionary');
  // R-S24: SDDs of versions 1 to 3 are historical; they are neither carried nor migrated.
  if (p.sddVersion !== SDD_VERSION) throw usage(versionDetail(p.sddVersion, which));
  const format = isObj(p.source) ? p.source.format : undefined;
  const thingOk = (t) => isObj(t) && isStr(t.key) && isStr(t.class) && isStr(t.label) && Array.isArray(t.evidence) &&
    isObj(t.acceptance) && isStr(t.acceptance.at);
  if (!Array.isArray(p.mappings) || !Array.isArray(p.open) || !Array.isArray(p.retired) ||
      !p.mappings.every((m) => isObj(m) && isStr(m.key) && isStr(m.kind) && isObj(m.source) && isStr(m.source.itemSha256)) ||
      !p.retired.every((m) => isObj(m) && isStr(m.key)) ||
      !Array.isArray(p.things) || !p.things.every(thingOk) ||
      !Array.isArray(p.retiredThings) || !p.retiredThings.every((t) => isObj(t) && isStr(t.key)) ||
      !(format === JIRA_FORMAT ? isStr(p.source.identification) : format === NSC_FORMAT ? isStr(p.source.contractId) : false) ||
      (format === NSC_FORMAT && !(Array.isArray(p.entities) && p.entities.every((e) => isObj(e) && isStr(e.key)))) ||
      !isObj(p.environment) || !isStr(p.environment.termListSha256)) {
    throw usage('the previous file is not a SemanticDataDictionary');
  }
  return p;
}

/**
 * R-S35 (v0.8.1; v1.0 with R-S8's Agent rule and attribute relations, R-S42): the first relation of an SDD's mappings, in
 * key order, whose domain or range does not admit the class of what it connects, as mapped in the same SDD; or null.
 * `mappings` is a Map key -> mapping (a reference or containment with `relation`, a type with `referentClass`, an
 * attribute with `about` and `relation`); `things` (optional) a Map key -> thing record. A reference or containment
 * connects two types (owner and target; contained type and container); an attribute's relation connects its owning
 * type and the thing it is about. `sdd:NoRelation` and a null relation are exempt; a side with no mapping or thing, or
 * whose class is not a permitted class, is not checked (R-S8's unresolved case). A field whose only failures are Agent
 * cases passes. Returns {key, relation, side, type, referentClass, what: 'type' | 'thing'} for the first failure that
 * is not an Agent case.
 */
export function relationRangeFailure({ slots, inventory, mappings, terms, things = new Map() }) {
  const permittedClass = (c) => {
    const t = typeof c === 'string' ? terms.get(c) : undefined;
    return t && t.permitted && t.kind === 'class' ? c : null;
  };
  const referentOf = (typeKey) => {
    const m = mappings.get(typeKey);
    return m && m.kind === 'type' ? permittedClass(m.referentClass) : null;
  };
  const agentCase = (f) =>
    (terms.isOrDescends(f.required, AGENT_CURIE) && terms.isOrDescends(f.given, MATERIAL_ENTITY_CURIE)) ||
    (terms.isOrDescends(f.given, AGENT_CURIE) && terms.isOrDescends(f.required, MATERIAL_ENTITY_CURIE));
  const relations = slots
    .filter((s) => s.kind !== 'type' && mappings.has(s.key))
    .sort((a, b) => cmp(a.key, b.key));
  for (const slot of relations) {
    const m = mappings.get(slot.key);
    const relation = m.relation;
    if (relation === NO_RELATION || typeof relation !== 'string') continue;
    const term = terms.get(relation);
    if (!term || term.kind !== 'object_property') continue;
    const src = sourceOf(slot, inventory).source;
    let domainType, rangeKey, d, r, rangeWhat = 'type';
    if (slot.kind === 'attribute') {
      domainType = src.owner;
      rangeKey = m.about;
      d = referentOf(domainType);
      r = namesThing(m.about) && things.has(m.about) ? permittedClass(things.get(m.about).class) : null;
      rangeWhat = 'thing';
    } else {
      [domainType, rangeKey] = slot.kind === 'containment' ? [src.child, src.container] : [src.owner, src.target];
      d = referentOf(domainType);
      r = referentOf(rangeKey);
    }
    // R-S35 (2026-12-13, F2): an attribute's range side, the thing, is judged although its owning type has no mapping;
    // only the domain side waits for the type (R-S8's unresolved case). References and containments need both sides.
    if (r === null || (d === null && slot.kind !== 'attribute')) continue;
    const j = terms.judgeRelation(term, d, r);
    const judged = j.failures.filter((x) => (d !== null || x.side === 'range') && !agentCase(x));
    if (j.status !== 'error' || judged.length === 0) continue;
    // R-S35 (2026-12-12, on the registrar's review of M3): for an attribute's relation the range side, the thing it is
    // about, is judged first; the owning type's domain side is named only when the range side passes.
    const order = slot.kind === 'attribute' ? ['range', 'domain'] : ['domain', 'range'];
    const f = order.map((side) => judged.find((x) => x.side === side)).find(Boolean);
    return f.side === 'domain'
      ? { key: slot.key, relation, side: 'domain', type: domainType, referentClass: d, what: 'type' }
      : { key: slot.key, relation, side: 'range', type: rangeKey, referentClass: r, what: rangeWhat };
  }
  return null;
}

/**
 * R-S35's refusal (exit 1, E-ACC-RANGE) for a failure from relationRangeFailure: it names the relation, the side and the
 * type (rc.3: with the term list's labels). For an attribute's relation whose range side fails, it names the thing.
 */
export function rangeRefusal(f, terms) {
  const label = terms.label(f.relation);
  const classLabel = terms.label(f.referentClass);
  const message = f.what === 'thing'
    ? `The ${f.side} of ${f.relation}${label ? ` (${label})` : ''} does not admit ${f.type}, whose class is ${f.referentClass}${classLabel ? ` (${classLabel})` : ''} in this SDD. Decide the relation or the thing again.`
    : `The ${f.side} of ${f.relation}${label ? ` (${label})` : ''} does not admit ${f.type}, whose referentClass is ${f.referentClass}${classLabel ? ` (${classLabel})` : ''} in this SDD. Decide the relation or the type again.`;
  return new DomainError('E-ACC-RANGE', { key: f.key, field: 'relation', value: f.relation, rule: 'R-S35', message });
}

const provenanceOf = (r, reportSha256) =>
  ({ round: r.round, batch: r.batch, promptSha256: r.promptSha256, proposalSha256: r.proposalSha256, checkReportSha256: reportSha256 });

/**
 * C-S6. `checked` is [{reportBytes, pasteBytes}] (>= 1); `previousBytes` and `knownBytes` optional; `at` is the time of
 * the act (ISO-8601 UTC, seconds, "Z"), supplied by the caller. Returns the SemanticDataDictionary value.
 * Throws DomainError (exit 1: E-CTX-EXTERNAL, E-ACC-UNVALIDATED, E-ACC-MISMATCH, E-ACC-UNCOVERED, E-ACC-THING-ACT,
 * E-ACC-RELATION, E-ACC-ABOUT, E-ACC-RANGE, E-ACC-UNCONFIRMED) or UsageError (exit 2: E-USAGE, E-IO). *(2026-12-13.)* The page saves in this one act too (R-S43).
 */
export function acceptMappings({ skeletonBytes, inventoryBytes, decisionsBytes, checked, previousBytes, knownBytes, terms, at }) {
  if (!isStr(at) || !AT_FORMAT.test(at)) throw new TypeError('at must be YYYY-MM-DDTHH:MM:SSZ');
  // R-S39 (revised 2026-12-12): malformed decisions, confirmation entries included, are E-USAGE before any other refusal.
  // R-S43: an entry's `report` must be the sha256 of a supplied check report (E-USAGE among the malformed decisions).
  const suppliedShas = Array.isArray(checked) ? new Set(checked.map((c) => sha256Hex(toU8(c.reportBytes)))) : new Set();
  const dec = readDecisions(decisionsBytes, suppliedShas);
  if (!Array.isArray(checked) || checked.length === 0) throw usage('accept needs at least one --checked <report> <paste> pair');
  const hasPrevious = previousBytes !== undefined && previousBytes !== null;
  const hasKnown = knownBytes !== undefined && knownBytes !== null;
  if (hasKnown && !hasPrevious) throw usage('--known needs --previous');

  // 1. Each input is readable, of its kind, and in its kind's bundled context (R-S16, R-S23).
  const skeleton = readJsonLd(skeletonBytes, 'skeleton');
  if (skeleton['@type'] !== 'Skeleton' || !Array.isArray(skeleton.slots)) throw usage('skeleton is not a Skeleton');
  // R-S15, R-S18 (2026-12-14): a malformed `nullEquivalents` is a malformed decision, refused before every binding and
  // coverage refusal; its members are judged against the skeleton's slots.
  const neFault = nullEquivalentsFault(dec, new Map(skeleton.slots.filter(isObj).map((s) => [s.key, s.kind])));
  if (neFault !== null) throw usage(neFault);
  const skeletonFormat = formatOf(skeleton, 'skeleton');
  const inventory = readJsonLd(inventoryBytes, 'inventory');
  if (inventory['@type'] !== 'Inventory' || !Array.isArray(inventory.objectTypes) || !Array.isArray(inventory.attributes) ||
      !Array.isArray(inventory.flags) || !Array.isArray(inventory.errors) || !isObj(inventory.source)) {
    throw usage('inventory is not an Inventory');
  }
  const inventoryFormat = formatOf(inventory, 'inventory');
  const reports = checked.map((c, i) => readReport(c.reportBytes, i));
  const previous = hasPrevious ? readPrevious(previousBytes) : null;
  const known = hasKnown ? readPrevious(knownBytes, 'known') : previous; // R-S24: read after --previous
  const knownSha256 = hasKnown ? sha256Hex(toU8(knownBytes)) : hasPrevious ? sha256Hex(toU8(previousBytes)) : null;

  // 2. R-S18: every report validated; each paste is the one its report checked; each report checked this skeleton.
  const skeletonSha256 = sha256Hex(toU8(skeletonBytes));
  reports.forEach((r, i) => {
    if (r.status !== 'validated' || r.errors.length !== 0) {
      throw refuse('E-ACC-UNVALIDATED', null, r.status, 'R-S18', `Check report ${i + 1} is ${r.status}; only a validated report can support a decision.`);
    }
  });
  reports.forEach((r, i) => {
    if (sha256Hex(toU8(checked[i].pasteBytes)) !== r.proposalSha256) {
      throw refuse('E-ACC-MISMATCH', null, r.proposalSha256, 'R-S18', `Paste ${i + 1} is not the reply check report ${i + 1} checked (proposalSha256 differs).`);
    }
  });
  reports.forEach((r, i) => {
    if (r.skeletonSha256 !== skeletonSha256) {
      throw refuse('E-ACC-MISMATCH', null, r.skeletonSha256, 'R-S18', `Check report ${i + 1} was made against a different skeleton (skeletonSha256 differs).`);
    }
  });

  // R-S34: the Skeleton's format (and, for NSC input, its contractId) is the Inventory's.
  if (skeletonFormat !== inventoryFormat) {
    throw refuse('E-ACC-MISMATCH', null, skeletonFormat, 'R-S34',
      `The skeleton was made from ${skeletonFormat} input and the inventory from ${inventoryFormat} input (source.format differs).`);
  }
  if (skeletonFormat === NSC_FORMAT && skeleton.source.contractId !== inventory.source.contractId) {
    throw refuse('E-ACC-MISMATCH', null, isStr(skeleton.source.contractId) ? skeleton.source.contractId : null, 'R-S34',
      'The skeleton was made from another contract than the inventory (contractId differs).');
  }
  // R-S18 (v1.0, ruled 2026-12-12): a report checked against the known things of a previous SDD is accepted only with
  // that SDD as the known SDD (--known, else --previous).
  reports.forEach((r, i) => {
    if (r.previousSddSha256 !== null && r.previousSddSha256 !== knownSha256) {
      throw refuse('E-ACC-MISMATCH', null, r.previousSddSha256, 'R-S18',
        `Check report ${i + 1} was made against the known things of the SDD ${r.previousSddSha256}, which is not the known SDD of this act.`);
    }
  });
  // R-S17 (prop-005 R5): nothing is carried across a change of input format.
  for (const [what, sdd] of [['previous', previous], ['known', known]]) {
    if (sdd && sdd.source.format !== inventoryFormat) {
      throw usage(`the ${what} SDD was made from another source format (${sdd.source.format}); this input is ${inventoryFormat}`);
    }
  }

  // 3. R-S23: the remaining inputs belong together.
  if (skeleton.inventorySha256 !== sha256Hex(toU8(inventoryBytes))) throw usage('the skeleton was not built from this inventory (inventorySha256 differs)');
  if (skeleton.termListSha256 !== terms.termsSha256) throw usage('the skeleton cites a different term list (termListSha256 differs)');
  if (inventory.errors.length) throw usage('the inventory holds errors');
  const slots = buildSlots(inventory);
  if (JSON.stringify(slots) !== JSON.stringify(skeleton.slots)) throw usage('the skeleton slots are not those of this inventory');
  const slotByKey = new Map(slots.map((s) => [s.key, s]));
  const typeKeys = new Set(slots.filter((s) => s.kind === 'type').map((s) => s.key));

  // The reply each validated report checked, re-read from its paste; covering report per key = highest round; R-S18
  // (2026-12-14, the registrar's ruling on the tie, option A): of a tie, the one supplied first (--checked order), unless
  // the entry names its own `report` (R-S43).
  const cover = new Map(); // key -> {mapping, report, reportSha, reply, provenance}
  const coverOf = new Map(); // report sha256 -> Map key -> the same (R-S43: an entry's own report)
  const replies = new Map(); // report sha256 -> {thingById, referentOf: Map type key -> referent id}
  reports.forEach((r, i) => {
    if (r.termListSha256 !== terms.termsSha256) throw usage(`check report ${i + 1} cites a different term list`);
    const bad = () => usage(`paste ${i + 1} does not hold the reply its check report describes`);
    const answer = extractAnswer(fromUtf8(toU8(checked[i].pasteBytes)));
    if (!isObj(answer) || answer.skeletonSha256 !== skeletonSha256 || answer.batch !== r.batch ||
        !Array.isArray(answer.mappings) || !Array.isArray(answer.things)) {
      throw bad();
    }
    const thingById = new Map();
    for (const t of answer.things) {
      if (!isObj(t) || !sameKeys(t, THING_FIELDS) || !isStr(t.id) || !isStr(t.class) || !isStr(t.label) ||
          !Array.isArray(t.evidence) || t.evidence.length === 0 || !t.evidence.every(isStr) || !isStr(t.rationale)) {
        throw bad();
      }
      if (!thingById.has(t.id)) thingById.set(t.id, t); // a repeated id is refused by C-S4; references name the first
    }
    const reportSha = sha256Hex(toU8(checked[i].reportBytes));
    const reply = { thingById, referentOf: new Map() };
    if (!replies.has(reportSha)) replies.set(reportSha, reply);
    if (!coverOf.has(reportSha)) coverOf.set(reportSha, new Map());
    const own = coverOf.get(reportSha);
    const keys = new Set();
    for (const m of answer.mappings) {
      const slot = isObj(m) && isStr(m.key) ? slotByKey.get(m.key) : undefined;
      const fields = slot && FIELD_SETS[slot.kind];
      const typed = fields && fields.every((f) => (f === 'iceClass' || f === 'about' || f === 'role' ? m[f] === null || isStr(m[f]) : isStr(m[f])));
      if (!slot || keys.has(m.key) || !sameKeys(m, fields) || !typed) throw bad();
      keys.add(m.key);
      if (slot.kind === 'type') reply.referentOf.set(m.key, m.referent);
      const entry = { mapping: m, report: r, reportSha, reply, provenance: provenanceOf(r, reportSha) };
      if (!own.has(m.key)) own.set(m.key, entry);
      const prior = cover.get(m.key);
      if (!prior || r.round > prior.report.round) cover.set(m.key, entry);
    }
  });

  // 4. Decisions: each decided key covered (R-S18) by its entry's own report, if it names one (R-S43), else by the
  // covering report with the highest round (R-S18, 2026-12-14: of a tie, the first supplied).
  // R-S18 (J-M6-3, 2026-12-13): "within a code, the first failing key in key order is named", so the entries are judged
  // in key order, not in the order the decisions list them.
  const chosen = new Map(); // decided key -> its cover
  const entryOf = new Map(dec.decisions.map((d) => [d.key, d]));
  for (const d of [...dec.decisions].sort((x, y) => cmp(x.key, y.key))) {
    const c = d.report !== undefined ? coverOf.get(d.report)?.get(d.key) : cover.get(d.key);
    if (!c) {
      throw refuse('E-ACC-UNCOVERED', d.key, d.decision, 'R-S18', d.report !== undefined
        ? `Check report ${d.report} does not cover ${d.key}.`
        : `No supplied validated check report covers ${d.key}.`);
    }
    chosen.set(d.key, c);
  }
  const decided = new Map(dec.decisions.map((d) => [d.key, d.decision]));

  // R-S18 (v1.0): under --known that is not --previous, every known thing a mapping accepted in this act names (as its
  // `about`, or as a type's own referent) must be in --previous's things with --known's class and label. *(2026-12-13.)*
  // A thing --previous has retired is never accepted again; the message says so.
  if (hasKnown && knownSha256 !== sha256Hex(toU8(previousBytes))) {
    const knownThings = new Map(known.things.map((t) => [t.key, t]));
    const prevThings = new Map(previous.things.map((t) => [t.key, t]));
    const prevRetired = new Set(previous.retiredThings.map((t) => t.key));
    for (const key of [...decided.keys()].filter((k) => decided.get(k) === 'accept').sort(cmp)) {
      const { mapping: p, reply } = chosen.get(key);
      const slot = slotByKey.get(key);
      const named = slot.kind === 'type' ? (!reply.thingById.has(p.referent) ? p.referent : null)
        : slot.kind === 'attribute' && namesThing(p.about) && !reply.thingById.has(p.about) ? p.about : null;
      if (named === null || !knownThings.has(named)) continue;
      const kt = knownThings.get(named);
      const pt = prevThings.get(named);
      if (!pt || pt.class !== kt.class || pt.label !== kt.label) {
        const head = slot.kind === 'type' ? `${key} names the known thing ${named} as its referent, which` : `${key} is accepted about the known thing ${named}, which`;
        throw refuse('E-ACC-MISMATCH', key, named, 'R-S18', !pt && prevRetired.has(named)
          ? `${head} the previous SDD has retired; a retired thing is not accepted again.`
          : `${head} the previous SDD does not hold with the class and label it had when the reply was checked.`);
      }
    }
  }

  // 5. Build: decided keys from the covering report; undecided keys carried from the previous SDD if unchanged (R-S17).
  // R-S17 (SDD-F72): a previous SDD made under another term list carries no mapping or thing; its keys that are still
  // slots and not decided here become open, and removed keys still move to `retired`. The acceptances carried are
  // exactly the rerun plan's `unchanged` (core/carry), R8 and R-S40 included.
  const carried = carryPrevious({ slots, inventory, previous, terms });
  const acceptance = { decision: 'accepted', by: dec.by, at };
  const rows = new Map(); // key -> {mapping, accepted, reply?, cover?}
  for (const slot of slots) {
    const { source, jiraType, valueKind } = sourceOf(slot, inventory);
    const decision = decided.get(slot.key);
    if (decision === 'accept') {
      const c = chosen.get(slot.key);
      const p = c.mapping;
      const m = { key: slot.key, kind: slot.kind, source };
      if (slot.kind === 'type') {
        m.recordClass = p.recordClass;
        m.referentClass = p.referentClass;
      } else if (slot.kind === 'attribute') {
        m.about = p.about; // re-keyed by core/things
        m.role = p.role;
        m.relation = null; // R-S42: only the decisions' `relations` give one; never carried into a new acceptance
        m.iceClass = p.iceClass;
        m.datatype = inventoryFormat === NSC_FORMAT ? nscDatatype(valueKind) : VALUE_TABLE[jiraType]; // R-S28 / R-S9
        m.nullEquivalents = [...new Set(dec.nullEquivalents[slot.key] || [])].sort(cmp);
      } else {
        m.relation = p.relation;
      }
      m.rationale = p.rationale;
      m.provenance = c.provenance;
      // R-S43: the entry's own name and time, else the act's.
      const e = entryOf.get(slot.key);
      m.acceptance = e.by !== undefined ? { decision: 'accepted', by: e.by, at: e.at } : { ...acceptance };
      rows.set(slot.key, { mapping: m, accepted: true, reply: p, cover: c });
      continue;
    }
    if (decision === undefined && carried.mappings.has(slot.key)) {
      rows.set(slot.key, { mapping: carried.mappings.get(slot.key), accepted: false }); // byte-identical, its own acceptance
    }
  }

  // R-S39: the things this act writes (E-ACC-THING-ACT); carried attributes a merge or split cannot re-point leave `rows`.
  const built = constructThings({ slots, typeKeys, rows, carried, previous, replies, decisions: dec, decided, acceptance, terms });

  // R-S42: a relation only for an attribute accepted in this act whose final `about` names a thing other than its owning
  // type's referent, and only a permitted object property other than sdd:NoRelation (E-ACC-RELATION).
  const relationFailures = [];
  for (const [key, relation] of Object.entries(dec.relations)) {
    const row = rows.get(key);
    const slot = slotByKey.get(key);
    const term = terms.get(relation);
    const ok = row && row.accepted && slot.kind === 'attribute' && namesThing(row.mapping.about) &&
      row.mapping.about !== sourceOf(slot, inventory).source.owner &&
      relation !== NO_RELATION && term && term.permitted && term.kind === 'object_property';
    if (!ok) relationFailures.push(key);
    else row.mapping.relation = relation;
  }
  if (relationFailures.length) {
    const key = relationFailures.sort(cmp)[0];
    throw refuse('E-ACC-RELATION', key, dec.relations[key], 'R-S42',
      `A relation can be given only for an attribute accepted in this act about a thing other than its owning type's referent, as a permitted object property; ${key} has ${dec.relations[key]}.`);
  }

  const mappings = slots.filter((s) => rows.has(s.key)).map((s) => rows.get(s.key).mapping);
  const open = slots.filter((s) => !rows.has(s.key)).map((s) => s.key).sort(cmp);
  // Previously accepted mappings whose key is no longer a slot move to `retired` with their last acceptance record.
  // R-S17 (2026-12-12, on the registrar's review of M3): the previous SDD's `retired` is history, written byte-identical
  // in every act, a term-list or source change included; an entry whose key is a slot again is not written (it is
  // decided anew: in `mappings` if accepted in this act, else in `open`).
  const retired = previous
    ? [...previous.retired.filter((m) => !slotByKey.has(m.key)), ...previous.mappings.filter((m) => !slotByKey.has(m.key))]
    : [];
  retired.sort((a, b) => cmp(a.key, b.key));

  // R-S35 (v1.0): every `about` that names a thing names a thing of this SDD, and every type's key is the key of a thing
  // whose class is its referentClass (E-ACC-ABOUT); then every relation holds (E-ACC-RANGE).
  const thingByKey = new Map(built.things.map((t) => [t.key, t]));
  const aboutFailures = mappings.filter((m) =>
    (m.kind === 'attribute' && namesThing(m.about) && !thingByKey.has(m.about)) ||
    (m.kind === 'type' && thingByKey.get(m.key)?.class !== m.referentClass)).map((m) => m.key).sort(cmp);
  if (aboutFailures.length) {
    const key = aboutFailures[0];
    const m = rows.get(key).mapping;
    throw refuse('E-ACC-ABOUT', key, m.kind === 'attribute' ? m.about : m.key, 'R-S35', m.kind === 'attribute'
      ? `${key} is about ${m.about}, which is not a thing of the SDD this act would write. Decide it again.`
      : `The referent thing of ${key} is not in the SDD this act would write with its referentClass. Decide it again.`);
  }
  const failure = relationRangeFailure({ slots, inventory, mappings: new Map(mappings.map((m) => [m.key, m])), terms, things: thingByKey });
  if (failure) throw rangeRefusal(failure, terms);

  // R-S38: a thing classed as information content written with this act's acceptance needs a confirmation.
  if (built.unconfirmed.length) {
    const key = built.unconfirmed[0];
    throw refuse('E-ACC-UNCONFIRMED', key, thingByKey.get(key).class, 'R-S38',
      `The thing ${key} is classed as information content; confirm that its evidence and rationale were assessed before accepting it.`);
  }

  const inventorySha256 = sha256Hex(toU8(inventoryBytes));
  const sdd = {
    '@context': CONTEXT_IRI_SDD,
    '@type': 'SemanticDataDictionary',
    sddVersion: SDD_VERSION,
    source: inventoryFormat === NSC_FORMAT
      ? {
        // R-S24: R-S25's source plus inventorySha256.
        format: inventory.source.format,
        sha256: inventory.source.sha256,
        contractId: inventory.source.contractId,
        contractSha256: inventory.source.contractSha256,
        system: inventory.source.system,
        generator: inventory.source.generator,
        generatorVersion: inventory.source.generatorVersion,
        readiness: inventory.source.readiness,
        inventorySha256,
      }
      : {
        format: inventory.source.format,
        sha256: inventory.source.sha256,
        schemaName: inventory.source.schemaName,
        identification: inventory.source.identification,
        inventorySha256,
      },
    environment: {
      termListSha256: terms.termsSha256,
      ontologyTemplateCommit: terms.ontologyTemplateCommit,
      contextIri: CONTEXT_IRI_SDD,
    },
    absenceKinds: [...ABSENCE_KINDS],
    things: built.things,
    mappings,
    open,
    retired,
    retiredThings: built.retiredThings,
  };
  // R-S33: the identity snapshot, one entry per entity of this inventory (mapped or not), sorted by key, last member.
  if (inventoryFormat === NSC_FORMAT) sdd.entities = entitySnapshot(inventory);
  return sdd;
}

/** R-S33: `{key, identity, display}` per Inventory entity, sorted by key; `identity` and `display` copied (`null` when absent). */
export function entitySnapshot(inventory) {
  return inventory.objectTypes
    .map((t) => ({ key: t.key, identity: t.identity ?? null, display: t.display ?? null }))
    .sort((a, b) => cmp(a.key, b.key));
}
