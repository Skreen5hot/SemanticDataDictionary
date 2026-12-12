// core/accept (C-S6): Skeleton + Inventory + decisions + >= 1 (CheckReport, paste) pair (+ optional previous SDD)
// -> SemanticDataDictionary. Pure: the caller supplies bytes, the term index and the time of the act.
// Rules: R-S1, R-S9, R-S10, R-S14, R-S15, R-S16, R-S17 (merge), R-S18, R-S23, R-S24, R-S34, R-S35; seam S-O3 (decisions).
// v0.8 (prop-007 N-3): NSC input writes R-S25's `source` plus `inventorySha256`, R-S24's NSC mapping sources, R-S28's
// datatypes and R-S33's `entities` snapshot (written afresh on every act); R-S32's contractId scope is core/carry's R7.
// v0.8.1 (prop-009): R-S35, the relations of the SDD to be written hold against that SDD's own referent classes, or
// nothing is written (E-ACC-RANGE).

import { sha256Hex, toU8, fromUtf8, itemSha256, cmp, CONTEXT_IRI, CONTEXT_IRI_V1, JIRA_FORMAT, NSC_FORMAT } from './canonical.mjs';
import { readJsonLd, readJsonObject, checkContext, formatOf, buildSlots, VALUE_TABLE, DomainError, UsageError } from './skeleton.mjs';
import { extractAnswer } from './check.mjs';
import { carriedMappings, sourceOf } from './carry.mjs';
import { NO_RELATION } from './terms.mjs';
import { nscDatatype } from './nsc.mjs';

export const ABSENCE_KINDS = ['missing', 'explicit_null', 'empty_string', 'empty_array', 'indistinguishable'];
/** R-S24 (v0.8): the only SDD version this release reads and writes. */
export const SDD_VERSION = 3;
const FIELD_SETS = {
  type: ['key', 'recordClass', 'referentClass', 'rationale'],
  attribute: ['key', 'iceClass', 'rationale'],
  reference: ['key', 'relation', 'rationale'],
  containment: ['key', 'relation', 'rationale'],
};
const AT_FORMAT = /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$/;

const usage = (detail) => new UsageError('E-USAGE', detail);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string';
const refuse = (code, key, value, rule, message) => new DomainError(code, { key, field: null, value, rule, message });

/** S-O3: parse and shape-check the decisions input. Not JSON or wrong shape is E-USAGE (bad arguments). */
export function readDecisions(bytes) {
  let text = fromUtf8(toU8(bytes));
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  let d;
  try { d = JSON.parse(text); } catch { throw usage('the decisions file is not JSON'); }
  if (!isObj(d)) throw usage('the decisions file is not a JSON object');
  for (const k of Object.keys(d)) if (!['by', 'decisions', 'nullEquivalents'].includes(k)) throw usage(`decisions: unknown member ${k}`);
  if (!isStr(d.by) || d.by.length === 0) throw usage('decisions: "by" must be a non-empty string');
  if (!Array.isArray(d.decisions)) throw usage('decisions: "decisions" must be an array');
  const seen = new Set();
  for (const x of d.decisions) {
    if (!isObj(x) || Object.keys(x).length !== 2 || !isStr(x.key) || (x.decision !== 'accept' && x.decision !== 'reject')) {
      throw usage('decisions: each decision must be {"key": string, "decision": "accept" | "reject"}');
    }
    if (seen.has(x.key)) throw usage(`decisions: key ${x.key} is decided more than once`);
    seen.add(x.key);
  }
  const ne = d.nullEquivalents === undefined ? {} : d.nullEquivalents;
  if (!isObj(ne)) throw usage('decisions: "nullEquivalents" must be an object');
  for (const [k, v] of Object.entries(ne)) {
    if (!Array.isArray(v) || !v.every(isStr)) throw usage(`decisions: nullEquivalents for ${k} must be an array of strings`);
  }
  return { by: d.by, decisions: d.decisions, nullEquivalents: ne };
}

function readReport(bytes, i) {
  const r = readJsonLd(bytes, `report ${i + 1}`);
  if (r['@type'] !== 'CheckReport' || !Array.isArray(r.errors) || !Number.isInteger(r.round) || r.round < 1 ||
      !isStr(r.batch) || !isStr(r.promptSha256) || !isStr(r.proposalSha256) || !isStr(r.skeletonSha256) ||
      (r.status !== 'validated' && r.status !== 'rejected')) {
    throw usage(`report ${i + 1} is not a CheckReport`);
  }
  return r;
}

/** R-S24: the detail of the refusal of a previous SDD of another version. */
export function versionDetail(v) {
  return `the previous SDD has sddVersion ${v === undefined ? 'undefined' : JSON.stringify(v)}; this release reads only sddVersion ${SDD_VERSION}`;
}

/**
 * A previous SemanticDataDictionary (C-S6 --previous, C-S7). Foreign context -> E-CTX-EXTERNAL; an SDD in the historical
 * sdd-v1 context, or of an sddVersion other than 3 -> E-USAGE with R-S24's detail (R-S16, R-S24); wrong kind -> E-USAGE.
 */
export function readPrevious(bytes) {
  const p = readJsonObject(bytes, 'previous SDD');
  // R-S16 (N-2 ruling): a previous SDD in the historical context gets R-S24's detail when its version is unsupported
  // (v1.x SDDs are version 1 or 2, NG-S11); one that claims version 3 gets R-S16's own detail, from checkContext.
  if (p['@context'] === CONTEXT_IRI_V1 && p['@type'] === 'SemanticDataDictionary' && p.sddVersion !== SDD_VERSION) {
    throw usage(versionDetail(p.sddVersion));
  }
  checkContext(p);
  if (p['@type'] !== 'SemanticDataDictionary') throw usage('the previous file is not a SemanticDataDictionary');
  // R-S24: version-1 and version-2 SDDs are historical; they are neither carried nor migrated.
  if (p.sddVersion !== SDD_VERSION) throw usage(versionDetail(p.sddVersion));
  const format = isObj(p.source) ? p.source.format : undefined;
  if (!Array.isArray(p.mappings) || !Array.isArray(p.open) || !Array.isArray(p.retired) ||
      !p.mappings.every((m) => isObj(m) && isStr(m.key) && isStr(m.kind) && isObj(m.source) && isStr(m.source.itemSha256)) ||
      !p.retired.every((m) => isObj(m) && isStr(m.key)) ||
      !(format === JIRA_FORMAT ? isStr(p.source.identification) : format === NSC_FORMAT ? isStr(p.source.contractId) : false) ||
      (format === NSC_FORMAT && !(Array.isArray(p.entities) && p.entities.every((e) => isObj(e) && isStr(e.key)))) ||
      !isObj(p.environment) || !isStr(p.environment.termListSha256)) {
    throw usage('the previous file is not a SemanticDataDictionary');
  }
  return p;
}

/**
 * R-S35 (v0.8.1): the first relation of an SDD's mappings, in key order, whose domain or range (R-S8's rule) does not
 * admit the `referentClass` of a type it connects, as that type is mapped in the same mappings; or null. `mappings` is
 * a Map key -> mapping (a reference or containment with `relation`, a type with `referentClass`); `slots` and
 * `inventory` give each relation's two types (owner and target; contained type and container). `sdd:NoRelation` is
 * exempt; a connected type with no mapping, or whose `referentClass` is not a permitted class, is not checked (R-S8's
 * unresolved case). Domain before range. Returns {key, relation, side: 'domain' | 'range', type, referentClass}.
 */
export function relationRangeFailure({ slots, inventory, mappings, terms }) {
  const referentOf = (typeKey) => {
    const m = mappings.get(typeKey);
    const rc = m && m.kind === 'type' ? m.referentClass : undefined;
    const t = typeof rc === 'string' ? terms.get(rc) : undefined;
    return t && t.permitted && t.kind === 'class' ? rc : null;
  };
  const relations = slots
    .filter((s) => (s.kind === 'reference' || s.kind === 'containment') && mappings.has(s.key))
    .sort((a, b) => cmp(a.key, b.key));
  for (const slot of relations) {
    const relation = mappings.get(slot.key).relation;
    if (relation === NO_RELATION || typeof relation !== 'string') continue;
    const term = terms.get(relation);
    if (!term) continue;
    const src = sourceOf(slot, inventory).source;
    const [domainType, rangeType] = slot.kind === 'containment' ? [src.child, src.container] : [src.owner, src.target];
    const d = referentOf(domainType);
    const r = referentOf(rangeType);
    if (d === null || r === null) continue;
    if (!(term.domain || []).every((iri) => terms.isOrDescendsIri(d, iri))) {
      return { key: slot.key, relation, side: 'domain', type: domainType, referentClass: d };
    }
    if (!(term.range || []).every((iri) => terms.isOrDescendsIri(r, iri))) {
      return { key: slot.key, relation, side: 'range', type: rangeType, referentClass: r };
    }
  }
  return null;
}

/** R-S35's refusal (exit 1, E-ACC-RANGE) for a failure from relationRangeFailure: it names the relation, side and type. */
export function rangeRefusal(f, terms) {
  const label = terms.label(f.relation);
  const classLabel = terms.label(f.referentClass); // rc.3 UX review: each class with its term-list label
  return new DomainError('E-ACC-RANGE', {
    key: f.key, field: 'relation', value: f.relation, rule: 'R-S35',
    message: `The ${f.side} of ${f.relation}${label ? ` (${label})` : ''} does not admit ${f.type}, whose referentClass is ${f.referentClass}${classLabel ? ` (${classLabel})` : ''} in this SDD. Decide the relation or the type again.`,
  });
}

/**
 * C-S6. `checked` is [{reportBytes, pasteBytes}] (>= 1); `previousBytes` optional; `at` is the time of the act
 * (ISO-8601 UTC, seconds, "Z"), supplied by the caller. Returns the SemanticDataDictionary value.
 * Throws DomainError (exit 1: E-CTX-EXTERNAL, E-ACC-UNVALIDATED, E-ACC-MISMATCH, E-ACC-UNCOVERED, E-ACC-RANGE) or
 * UsageError (exit 2: E-USAGE, E-IO). `checkRelations` (default true; not a CLI option) is R-S35: the page passes
 * false only for the intermediate steps of a save that folds several acts, each step's SDD being an input to the next
 * and never written; the step it writes is always checked (site/session.mjs `buildSdd`).
 */
export function acceptMappings({ skeletonBytes, inventoryBytes, decisionsBytes, checked, previousBytes, terms, at, checkRelations = true }) {
  if (!isStr(at) || !AT_FORMAT.test(at)) throw new TypeError('at must be YYYY-MM-DDTHH:MM:SSZ');
  if (!Array.isArray(checked) || checked.length === 0) throw usage('accept needs at least one --checked <report> <paste> pair');

  // 1. Each input is readable, of its kind, and in the bundled context (R-S16, R-S23).
  const skeleton = readJsonLd(skeletonBytes, 'skeleton');
  if (skeleton['@type'] !== 'Skeleton' || !Array.isArray(skeleton.slots)) throw usage('skeleton is not a Skeleton');
  const skeletonFormat = formatOf(skeleton, 'skeleton');
  const inventory = readJsonLd(inventoryBytes, 'inventory');
  if (inventory['@type'] !== 'Inventory' || !Array.isArray(inventory.objectTypes) || !Array.isArray(inventory.attributes) ||
      !Array.isArray(inventory.flags) || !Array.isArray(inventory.errors) || !isObj(inventory.source)) {
    throw usage('inventory is not an Inventory');
  }
  const inventoryFormat = formatOf(inventory, 'inventory');
  const reports = checked.map((c, i) => readReport(c.reportBytes, i));
  const previous = previousBytes === undefined || previousBytes === null ? null : readPrevious(previousBytes);
  const dec = readDecisions(decisionsBytes);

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
  // R-S17 (prop-005 R5): nothing is carried across a change of input format.
  if (previous && previous.source.format !== inventoryFormat) {
    throw usage(`the previous SDD was made from another source format (${previous.source.format}); this input is ${inventoryFormat}`);
  }

  // 3. R-S23: the remaining inputs belong together.
  if (skeleton.inventorySha256 !== sha256Hex(toU8(inventoryBytes))) throw usage('the skeleton was not built from this inventory (inventorySha256 differs)');
  if (skeleton.termListSha256 !== terms.termsSha256) throw usage('the skeleton cites a different term list (termListSha256 differs)');
  if (inventory.errors.length) throw usage('the inventory holds errors');
  const slots = buildSlots(inventory);
  if (JSON.stringify(slots) !== JSON.stringify(skeleton.slots)) throw usage('the skeleton slots are not those of this inventory');
  const slotByKey = new Map(slots.map((s) => [s.key, s]));

  // The reply each validated report checked, re-read from its paste; covering report per key = highest round
  // (the first such pair in argument order on a tie).
  const cover = new Map(); // key -> {mapping, report, reportSha256}
  reports.forEach((r, i) => {
    if (r.termListSha256 !== terms.termsSha256) throw usage(`check report ${i + 1} cites a different term list`);
    const answer = extractAnswer(fromUtf8(toU8(checked[i].pasteBytes)));
    if (!isObj(answer) || answer.skeletonSha256 !== skeletonSha256 || answer.batch !== r.batch || !Array.isArray(answer.mappings)) {
      throw usage(`paste ${i + 1} does not hold the reply its check report describes`);
    }
    const keys = new Set();
    for (const m of answer.mappings) {
      const slot = isObj(m) && isStr(m.key) ? slotByKey.get(m.key) : undefined;
      const fields = slot && FIELD_SETS[slot.kind];
      if (!slot || keys.has(m.key) || Object.keys(m).length !== fields.length ||
          !fields.every((f) => isStr(m[f]) || (f === 'iceClass' && m[f] === null))) {
        throw usage(`paste ${i + 1} does not hold the reply its check report describes`);
      }
      keys.add(m.key);
      const prior = cover.get(m.key);
      if (!prior || r.round > prior.report.round) {
        cover.set(m.key, { mapping: m, report: r, reportSha256: sha256Hex(toU8(checked[i].reportBytes)) });
      }
    }
  });

  // 4. Decisions: each decided key covered (R-S18); null-equivalents only on attributes accepted in this act (R-S15).
  for (const d of dec.decisions) {
    if (!cover.has(d.key)) {
      throw refuse('E-ACC-UNCOVERED', d.key, d.decision, 'R-S18', `No supplied validated check report covers ${d.key}.`);
    }
  }
  const decided = new Map(dec.decisions.map((d) => [d.key, d.decision]));
  for (const k of Object.keys(dec.nullEquivalents)) {
    if (decided.get(k) !== 'accept' || slotByKey.get(k).kind !== 'attribute') {
      throw usage(`nullEquivalents names ${k}, which is not an attribute decided "accept" in these decisions`);
    }
  }

  // 5. Build: decided keys from the covering report; undecided keys carried from the previous SDD if unchanged (R-S17).
  // R-S17 (SDD-F72): a previous SDD made under another term list carries no mapping; its keys that are still slots
  // and not decided here become open, and removed keys still move to `retired`.
  // R-S17 (v0.7): the acceptances carried are exactly the rerun plan's `unchanged` (core/carry).
  const carried = carriedMappings({ slots, inventory, previous, terms });
  const mappings = [];
  const open = [];
  for (const slot of slots) {
    const { source, jiraType, valueKind } = sourceOf(slot, inventory);
    const decision = decided.get(slot.key);
    if (decision === 'accept') {
      const { mapping: p, report: r, reportSha256 } = cover.get(slot.key);
      const m = { key: slot.key, kind: slot.kind, source };
      if (slot.kind === 'type') {
        m.recordClass = p.recordClass;
        m.referentClass = p.referentClass;
      } else if (slot.kind === 'attribute') {
        const ne = [...new Set(dec.nullEquivalents[slot.key] || [])].sort(cmp);
        m.iceClass = p.iceClass;
        m.datatype = inventoryFormat === NSC_FORMAT ? nscDatatype(valueKind) : VALUE_TABLE[jiraType]; // R-S28 / R-S9
        m.nullEquivalents = ne;
      } else {
        m.relation = p.relation;
      }
      m.rationale = p.rationale;
      m.provenance = { round: r.round, batch: r.batch, promptSha256: r.promptSha256, proposalSha256: r.proposalSha256, checkReportSha256: reportSha256 };
      m.acceptance = { decision: 'accepted', by: dec.by, at };
      mappings.push(m);
      continue;
    }
    if (decision === undefined && carried.has(slot.key)) {
      mappings.push(carried.get(slot.key)); // carried byte-identical, with its own acceptance record
      continue;
    }
    open.push(slot.key);
  }
  // Previously accepted mappings whose key is no longer a slot move to `retired` with their last acceptance record.
  const retired = previous ? [...previous.retired, ...previous.mappings.filter((m) => !slotByKey.has(m.key))] : [];
  retired.sort((a, b) => cmp(a.key, b.key));
  open.sort(cmp);

  // R-S35 (v0.8.1): before anything is written, every relation of this SDD, accepted in this act or carried, holds
  // against the referent classes this SDD gives the types it connects, whichever act or report each came from.
  if (checkRelations) {
    const failure = relationRangeFailure({ slots, inventory, mappings: new Map(mappings.map((m) => [m.key, m])), terms });
    if (failure) throw rangeRefusal(failure, terms);
  }

  const inventorySha256 = sha256Hex(toU8(inventoryBytes));
  const sdd = {
    '@context': CONTEXT_IRI,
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
      contextIri: CONTEXT_IRI,
    },
    absenceKinds: [...ABSENCE_KINDS],
    mappings,
    open,
    retired,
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
