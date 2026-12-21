// core/skeleton (C-S2): Inventory -> Skeleton. Pure. Rules: R-S3 (refuse errored), R-S4, R-S9, R-S16, R-S26, R-S28,
// R-S34 (the Skeleton's format and slot fields, by the Inventory's source.format).

import { sha256Hex, fromUtf8, toU8, CONTEXT_IRI, CONTEXT_IRI_V1, CONTEXT_IRI_SDD, JIRA_FORMAT, NSC_FORMAT } from './canonical.mjs';
import { nscDatatype } from './nsc.mjs';

/** R-S9 value table (the 12 non-reference Jira types): the datatype only (v0.5: no value property). */
export const VALUE_TABLE = {
  text: 'xsd:string',
  textarea: 'xsd:string',
  email: 'xsd:string',
  select: 'xsd:string',
  ipaddress: 'xsd:string',
  url: 'xsd:anyURI',
  integer: 'xsd:integer',
  double: 'xsd:double',
  boolean: 'xsd:boolean',
  date: 'xsd:date',
  date_time: 'xsd:dateTime',
  time: 'xsd:string',
};

export class DomainError extends Error {
  constructor(code, extra = {}) {
    super(code);
    this.code = code;
    this.extra = extra;
  }
}
export class UsageError extends Error {
  constructor(code, detail) {
    super(detail || code);
    this.code = code;
    this.detail = detail;
  }
}

export const MESSAGES = {
  'E-CTX-EXTERNAL': "The file's @context is not the bundled SDD context.",
};

/** R-S16 (v0.8): the detail of the E-USAGE refusal of an artifact in the historical context. */
export const HISTORICAL_CONTEXT_DETAIL =
  'the file was made by an earlier release (context sdd-v1.jsonld); this release reads only sdd-v2.jsonld artifacts';

/** R-S16 (v1.0, ruled 2026-12-12): the detail of the E-USAGE refusal of an artifact other than an SDD in the SDD's context. */
export const SDD_CONTEXT_DETAIL =
  "the file's context is sdd-v3.jsonld, which only an SDD uses; this artifact uses sdd-v2.jsonld";

/** Parse a JSON artifact's bytes into an object (E-IO if it is not one). No context check. */
export function readJsonObject(bytes, what) {
  let text = fromUtf8(toU8(bytes));
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new UsageError('E-IO', `${what} is not readable JSON`);
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new UsageError('E-IO', `${what} is not a JSON object`);
  return value;
}

/** Parse a JSON-LD artifact's bytes and enforce R-S16 without dereferencing anything. */
export function readJsonLd(bytes, what) {
  const value = readJsonObject(bytes, what);
  checkContext(value);
  return value;
}

/**
 * R-S16: the bundled context of an artifact other than an SDD (sdd-v2.jsonld), else refused without dereferencing: the
 * historical sdd-v1 context with E-USAGE (exit 2), the SDD's own context sdd-v3 with E-USAGE (v1.0: one context per
 * kind), any other value with E-CTX-EXTERNAL (exit 1). An SDD's context is checked by accept.readPrevious.
 */
export function checkContext(value) {
  if (value['@context'] === CONTEXT_IRI_V1) throw new UsageError('E-USAGE', HISTORICAL_CONTEXT_DETAIL);
  if (value['@context'] === CONTEXT_IRI_SDD) throw new UsageError('E-USAGE', SDD_CONTEXT_DETAIL);
  if (value['@context'] !== CONTEXT_IRI) {
    const ctx = value['@context'];
    throw new DomainError('E-CTX-EXTERNAL', {
      key: null, field: null, value: typeof ctx === 'string' ? ctx : ctx === undefined ? null : JSON.stringify(ctx),
      rule: 'R-S16', message: MESSAGES['E-CTX-EXTERNAL'],
    });
  }
}

/** R-S34: the format an Inventory or Skeleton records in `source.format` (E-USAGE if it records none we read). */
export function formatOf(artifact, what) {
  const f = artifact && artifact.source !== null && typeof artifact.source === 'object' ? artifact.source.format : undefined;
  if (f !== JIRA_FORMAT && f !== NSC_FORMAT) throw new UsageError('E-USAGE', `${what} is not a${what === 'inventory' ? 'n Inventory' : ' Skeleton'} (source.format)`);
  return f;
}

/**
 * R-S23, R-S34 (N-2 correction): a Skeleton and an Inventory belong together only if the Skeleton's format, and for NSC
 * input its contractId, are the Inventory's. A matching inventorySha256 alone does not admit the pair. C-S3 and C-S5
 * refuse a mismatch with E-USAGE; C-S6 refuses it with E-ACC-MISMATCH (R-S34), so it does not call this.
 */
export function checkSameSource(skeleton, inventory) {
  const sf = formatOf(skeleton, 'skeleton');
  const inf = formatOf(inventory, 'inventory');
  if (sf !== inf) throw new UsageError('E-USAGE', `the skeleton was made from ${sf} input and the inventory from ${inf} input (source.format differs)`);
  if (sf === NSC_FORMAT && skeleton.source.contractId !== inventory.source.contractId) {
    throw new UsageError('E-USAGE', 'the skeleton was made from another contract than the inventory (contractId differs)');
  }
}

/**
 * Slots in skeleton order (R-S34 fields). Jira input: per object type, the type slot, its attribute/reference slots,
 * its containment slots. NSC input (R-S26): per entity, the type slot, then its attribute, reference and containment
 * slots in contract order.
 */
export function buildSlots(inventory) {
  if (formatOf(inventory, 'inventory') === NSC_FORMAT) return buildNscSlots(inventory);
  const slots = [];
  const containments = inventory.flags.filter((f) => f.code === 'FL-CONTAINMENT');
  for (const t of inventory.objectTypes) {
    slots.push({ key: t.key, kind: 'type', recordClass: null, referentClass: null });
    for (const a of inventory.attributes) {
      if (a.owner !== t.key) continue;
      if (a.type === 'referenced_object') {
        slots.push({ key: a.key, kind: 'reference', target: a.target, relation: null });
      } else {
        const datatype = VALUE_TABLE[a.type];
        if (!datatype) throw new UsageError('E-USAGE', `inventory attribute ${a.key} has unknown type ${a.type}`);
        slots.push({ key: a.key, kind: 'attribute', jiraType: a.type, datatype, iceClass: null });
      }
    }
    for (const f of containments) {
      if (f.key !== t.key) continue;
      slots.push({ key: 'ct:' + t.key, kind: 'containment', child: t.key, container: f.container, relation: null });
    }
  }
  return slots;
}

function buildNscSlots(inventory) {
  const slots = [];
  for (const t of inventory.objectTypes) {
    slots.push({ key: t.key, kind: 'type', recordClass: null, referentClass: null });
    for (const a of inventory.attributes) {
      if (a.owner !== t.key) continue;
      if (a.kind === 'attribute') {
        const datatype = nscDatatype(a.valueKind);
        if (datatype === undefined) throw new UsageError('E-USAGE', `inventory attribute ${a.key} has unknown value kind ${a.valueKind}`);
        slots.push({ key: a.key, kind: 'attribute', valueKind: a.valueKind, datatype, iceClass: null });
      } else if (a.kind === 'reference') {
        slots.push({ key: a.key, kind: 'reference', target: a.target, relation: null });
      } else if (a.kind === 'containment') {
        slots.push({ key: a.key, kind: 'containment', child: a.child, container: a.container, relation: null });
      } else {
        throw new UsageError('E-USAGE', `inventory attribute ${a.key} has unknown kind ${a.kind}`);
      }
    }
  }
  return slots;
}

/** R-S34: the Skeleton's `source`, copied from the Inventory: {format} (Jira) or {format, contractId} (NSC). */
export function skeletonSource(inventory) {
  const format = formatOf(inventory, 'inventory');
  return format === NSC_FORMAT ? { format, contractId: inventory.source.contractId } : { format };
}

/** C-S2. Returns the Skeleton value; throws DomainError (exit 1) or UsageError (exit 2). */
export function buildSkeleton(inventoryBytes, termListSha256) {
  const inv = readJsonLd(inventoryBytes, 'inventory');
  if (!Array.isArray(inv.errors) || !Array.isArray(inv.objectTypes) || !Array.isArray(inv.attributes) || !Array.isArray(inv.flags)) {
    throw new UsageError('E-USAGE', 'inventory is not an Inventory');
  }
  if (inv.errors.length) throw new DomainError('E-SKEL-ERRORED', { key: null, field: null, value: null, rule: 'R-S3' });
  const source = skeletonSource(inv);
  return {
    '@context': CONTEXT_IRI,
    '@type': 'Skeleton',
    source,
    inventorySha256: sha256Hex(toU8(inventoryBytes)),
    termListSha256,
    slots: buildSlots(inv),
  };
}
