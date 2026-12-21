// core/nsc (v0.8, prop-007 N-2): a Normalized Source Contract's bytes -> Inventory. Pure. Shared by C-S1 and C-S7.
// Rules: R-S25 (admission by the vendored validator, on the original bytes), R-S26 (slots and Inventory entries),
// R-S27 (keys are the contract's ids), R-S28 (value table), R-S30 (flags; its multi-line entries as amended
// 2026-12-09, ADR-011), R-S31 (item hash), R-S19 (flag order).
// The vendored validator (vendor/nsc, §11 pin) is pure: no file, network, clock or randomness access.

import { sha256Hex, utf8, toU8, fromUtf8, esc, cmp, CONTEXT_IRI, NSC_FORMAT } from './canonical.mjs';
import { NSCValidator } from '../../vendor/nsc/src/nsc-validator.mjs';
import { canonicalize } from '../../vendor/nsc/src/jcs.mjs';

export const NSC_KIND = 'normalized-source-contract';
export const NSC_CONTRACT_VERSION = '1.0';
/** The one producer extension SDD reads (R-S30). */
export const NSC_GEN_EXTENSION = 'nsc-gen:generation';

/** R-S28: datatype by `value.kind` (`reference` has no attribute slot, R-S26). */
export const NSC_VALUE_TABLE = {
  string: 'xsd:string',
  integer: 'xsd:integer',
  decimal: 'xsd:decimal',
  boolean: 'xsd:boolean',
  uri: 'xsd:anyURI',
  date: null,
  datetime: null,
  time: null,
  binary: null,
  object: null,
};
const PENDING_KINDS = new Set(['date', 'datetime', 'time']); // FL-DATATYPE-PENDING (OS-9)
const OPAQUE_KINDS = new Set(['binary', 'object']); // FL-OPAQUE-VALUE

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const orNull = (o, k) => (isObj(o) && hasOwn(o, k) && o[k] !== undefined ? o[k] : null);

/** R-S28: the datatype of an attribute slot of this `value.kind`; undefined for a kind with no attribute slot. */
export function nscDatatype(valueKind) {
  return typeof valueKind === 'string' && hasOwn(NSC_VALUE_TABLE, valueKind) ? NSC_VALUE_TABLE[valueKind] : undefined;
}

/** R-S31: sha256 of the UTF-8 bytes of the JCS canonical form (the vendored canonicalizer) of a projection. */
export function jcsSha256(value) {
  return sha256Hex(utf8(canonicalize(value)));
}

function inventoryShell(source) {
  return {
    '@context': CONTEXT_IRI,
    '@type': 'Inventory',
    source,
    objectTypes: [],
    attributes: [],
    flags: [],
    errors: [],
  };
}

/**
 * R-S30: an NSC-GEN `node` as an attribute key: `att:` + node, each ECMAScript `\s` character as upper-case %XX of its
 * UTF-8 bytes. Used only for a multi-line entry without `attribute` (amended 2026-12-09, ADR-011).
 */
export function multilineKey(node) {
  return 'att:' + node.replace(/\s/g, (ch) => Array.from(utf8(ch), (b) => '%' + b.toString(16).toUpperCase().padStart(2, '0')).join(''));
}

/** R-S19 (v0.8): code, then key (null first), then nscCode, then path; JavaScript string order; stable otherwise. */
export function compareFlags(x, y) {
  const c = cmp(x.code, y.code);
  if (c) return c;
  const xk = x.key ?? null, yk = y.key ?? null;
  if (xk !== yk) {
    if (xk === null) return -1;
    if (yk === null) return 1;
    const k = cmp(xk, yk);
    if (k) return k;
  }
  return cmp(x.nscCode ?? '', y.nscCode ?? '') || cmp(x.path ?? '', y.path ?? '');
}

/** The array-index token of a JSON Pointer (RFC 6901: no leading zeros), else -1. */
const indexToken = (t) => (/^(0|[1-9][0-9]*)$/.test(t) ? Number(t) : -1);

/**
 * C-S1 / C-S7 for NSC input (R-S25). `bytes` are the contract's bytes exactly as read; they are given to the
 * validator unchanged. Returns the Inventory value: with `errors` when the contract is not admitted.
 */
export function readContract(bytes) {
  const original = toU8(bytes);
  const sha256 = sha256Hex(original);
  const report = NSCValidator.validate(original, { maxLevel: 2 });
  const admitted = report.assessment === 'completed' && report.valid === true && report.levelReached === 2;

  if (!admitted) {
    // R-S25 (N-2 clarification): nothing is read from a contract that is not admitted.
    const inv = inventoryShell({
      format: NSC_FORMAT,
      sha256,
      contractId: typeof report.contractId === 'string' ? report.contractId : null,
      contractSha256: typeof report.computedSha256 === 'string' ? report.computedSha256 : null,
      system: null,
      generator: null,
      generatorVersion: null,
      readiness: null,
    });
    for (const d of report.diagnostics || []) {
      if (d.class !== 'validity' && d.class !== 'fault') continue;
      inv.errors.push({ code: 'E-SRC-NSC-INVALID', nscCode: d.code, class: d.class, path: d.path, message: d.message });
    }
    return inv;
  }

  // An admitted contract: its Inventory is built from a parse of the same bytes (the value the validator assessed).
  let text = fromUtf8(original);
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const c = JSON.parse(text);

  const inv = inventoryShell({
    format: NSC_FORMAT,
    sha256,
    contractId: c.contractId,
    contractSha256: report.computedSha256,
    system: c.source.system,
    generator: c.provenance.generator,
    generatorVersion: orNull(c.provenance, 'generatorVersion'),
    readiness: report.readiness.status,
  });

  // ---- R-S26: entities (type slots) and their collections ----
  const artifacts = Array.isArray(c.source.artifacts) ? c.source.artifacts : [];
  const artifactById = new Map();
  for (const a of artifacts) if (isObj(a) && typeof a.id === 'string' && !artifactById.has(a.id)) artifactById.set(a.id, a);
  // NSC-VAL §8.1: the artifact the collection names; else the only artifact when the source lists exactly one; else none.
  const boundArtifact = (col) => {
    if (typeof col.artifact === 'string') return artifactById.get(col.artifact) ?? null;
    return artifacts.length === 1 ? artifacts[0] : null;
  };
  const collectionsOf = (entityId) => c.collections
    .filter((col) => col.entity === entityId)
    .sort((x, y) => cmp(x.id, y.id))
    .map((col) => {
      const art = boundArtifact(col);
      return {
        id: col.id,
        language: orNull(col.locator, 'language'),
        expression: orNull(col.locator, 'expression'),
        artifact: art ? { id: orNull(art, 'id'), name: orNull(art, 'name'), mediaType: orNull(art, 'mediaType') } : null,
      };
    });

  const entities = c.entities;
  for (const e of entities) {
    const collections = collectionsOf(e.id);
    // R-S31: {id, name, description, collections}, each artifact reduced to {id, mediaType}; absent members absent.
    const projection = { id: e.id, name: e.name };
    if (hasOwn(e, 'description')) projection.description = e.description;
    projection.collections = collections.map((x) => ({
      id: x.id, language: x.language, expression: x.expression,
      artifact: x.artifact ? { id: x.artifact.id, mediaType: x.artifact.mediaType } : null,
    }));
    inv.objectTypes.push({
      key: e.id,
      name: e.name,
      description: orNull(e, 'description'),
      collections,
      identity: orNull(e, 'identity'),
      display: orNull(e, 'display'),
      itemSha256: jcsSha256(projection),
    });
  }

  // ---- R-S26: attributes, entity by entity, each entity's in contract order ----
  for (const e of entities) {
    for (const a of e.attributes) {
      const v = a.value;
      const slotKind = v.kind !== 'reference' ? 'attribute' : v.containment === 'contained' ? 'containment' : 'reference';
      // R-S31: {owner, id, name, description, source{locator, sourceType, sourceId}, value, normalization, constraints, absence}.
      const projection = { owner: e.id, id: a.id, name: a.name };
      if (hasOwn(a, 'description')) projection.description = a.description;
      if (isObj(a.source)) {
        const src = {};
        for (const k of ['locator', 'sourceType', 'sourceId']) if (hasOwn(a.source, k)) src[k] = a.source[k];
        projection.source = src;
      }
      for (const k of ['value', 'normalization', 'constraints', 'absence']) if (hasOwn(a, k)) projection[k] = a[k];

      const entry = {
        key: a.id,
        kind: slotKind,
        owner: e.id,
        name: a.name,
        description: orNull(a, 'description'),
        valueKind: v.kind,
        format: orNull(v, 'format'),
        cardinality: orNull(v, 'cardinality'),
        sourceId: orNull(a.source, 'sourceId'),
        locator: orNull(a.source, 'locator'),
      };
      if (slotKind === 'reference') entry.target = v.targetEntity;
      if (slotKind === 'containment') { entry.child = v.targetEntity; entry.container = e.id; }
      entry.itemSha256 = jcsSha256(projection);
      inv.attributes.push(entry);
    }
  }

  // ---- R-S30: flags ----
  const flags = [];
  for (const a of inv.attributes) {
    if (a.kind === 'containment') flags.push({ code: 'FL-CONTAINMENT', key: a.key, child: a.child, container: a.container });
    if (a.kind !== 'attribute') continue;
    if (OPAQUE_KINDS.has(a.valueKind)) flags.push({ code: 'FL-OPAQUE-VALUE', key: a.key, valueKind: a.valueKind });
    if (PENDING_KINDS.has(a.valueKind)) flags.push({ code: 'FL-DATATYPE-PENDING', key: a.key, valueKind: a.valueKind });
  }
  for (const e of entities) if (!hasOwn(e, 'display') || e.display === undefined) flags.push({ code: 'FL-NO-LABEL', key: e.id });

  // FL-NSC-FINDING: key = the deepest slot whose entity (/entities/i) or attribute (/entities/i/attributes/j) contains path.
  const slotOfPath = (path) => {
    if (typeof path !== 'string' || !path.startsWith('/')) return null;
    const tokens = path.slice(1).split('/').map((t) => t.replace(/~1/g, '/').replace(/~0/g, '~'));
    if (tokens[0] !== 'entities' || tokens.length < 2) return null;
    const i = indexToken(tokens[1]);
    if (i < 0 || i >= entities.length) return null;
    const e = entities[i];
    if (tokens[2] === 'attributes' && tokens.length >= 4) {
      const j = indexToken(tokens[3]);
      if (j >= 0 && j < e.attributes.length) return e.attributes[j].id;
    }
    return e.id;
  };
  for (const d of report.diagnostics || []) {
    if (d.class !== 'readiness' && d.class !== 'advisory') continue;
    flags.push({ code: 'FL-NSC-FINDING', key: slotOfPath(d.path), nscCode: d.code, class: d.class, path: d.path, message: d.message });
  }

  // The nsc-gen extension: each member read only when well-typed; anything else is listed, never fatal.
  const exts = isObj(c.extensions) ? c.extensions : null;
  if (exts && hasOwn(exts, NSC_GEN_EXTENSION)) {
    const ext = exts[NSC_GEN_EXTENSION];
    const base = '/extensions/' + esc(NSC_GEN_EXTENSION);
    const ignored = [];
    if (!isObj(ext)) {
      ignored.push(base);
    } else {
      if (hasOwn(ext, 'omitted')) {
        if (!Array.isArray(ext.omitted)) ignored.push(base + '/omitted');
        else {
          const ids = new Set();
          ext.omitted.forEach((x, i) => { if (typeof x === 'string') ids.add(x); else ignored.push(`${base}/omitted/${i}`); });
          if (ids.size) flags.push({ code: 'FL-OMITTED', key: null, omitted: [...ids].sort(cmp) });
        }
      }
      if (hasOwn(ext, 'multiline')) {
        if (!Array.isArray(ext.multiline)) ignored.push(base + '/multiline');
        else {
          // R-S30 (amended 2026-12-09, ADR-011): an entry is read one of two ways, chosen by whether it is an object
          // with an own member `attribute` (whatever its value). Without it (NSC-GEN v0.4 and earlier) the slot is
          // `att:` + node; with it (v0.4.1 on) the slot is the one `attribute` names, never found from `node`.
          const attributeSlots = new Set(inv.attributes.filter((a) => a.kind === 'attribute').map((a) => a.key));
          const wellTyped = (x) => typeof x.node === 'string' && Number.isInteger(x.count) && x.count >= 1;
          const legacy = []; // read entries without `attribute`: { i, key, count }
          const named = []; // read entries with `attribute`: { i, key, node, count }
          ext.multiline.forEach((x, i) => {
            if (isObj(x) && hasOwn(x, 'attribute')) {
              // No fallback to `node`: an `attribute` that is not an attribute slot's key is ignored and listed.
              if (wellTyped(x) && typeof x.attribute === 'string' && attributeSlots.has(x.attribute)) named.push({ i, key: x.attribute, node: x.node, count: x.count });
              else ignored.push(`${base}/multiline/${i}`);
              return;
            }
            const key = isObj(x) && wellTyped(x) ? multilineKey(x.node) : null;
            if (key !== null && attributeSlots.has(key)) legacy.push({ i, key, count: x.count });
            else ignored.push(`${base}/multiline/${i}`);
          });
          // A slot named by read entries with `attribute`: one flag, the sum of their counts; each (attribute, node)
          // pair taken once, from its first entry in array order; each later entry with an equal pair is listed.
          // The sum's range (2026-12-10): an entry whose count would carry its slot's sum past 2^53 - 1 is listed and
          // not added, so the count shown is exact; it still holds its pair. Each count is already a safe integer
          // (NSC-S00), so `sum > MAX - count` decides it without ever forming an inexact sum.
          const sums = new Map();
          const pairs = new Set();
          for (const e of named) {
            const pair = JSON.stringify([e.key, e.node]);
            if (pairs.has(pair)) { ignored.push(`${base}/multiline/${e.i}`); continue; }
            pairs.add(pair);
            const sum = sums.get(e.key) ?? 0;
            if (sum > Number.MAX_SAFE_INTEGER - e.count) { ignored.push(`${base}/multiline/${e.i}`); continue; }
            sums.set(e.key, sum + e.count);
          }
          for (const [key, count] of sums) flags.push({ code: 'FL-MULTILINE', key, count });
          // Read entries without `attribute`: listed when their slot is named above, wherever they stand; otherwise
          // one flag per slot from the first of them, as before (later ones neither counted nor listed).
          const seen = new Set();
          for (const e of legacy) {
            if (sums.has(e.key)) { ignored.push(`${base}/multiline/${e.i}`); continue; }
            if (seen.has(e.key)) continue;
            seen.add(e.key);
            flags.push({ code: 'FL-MULTILINE', key: e.key, count: e.count });
          }
        }
      }
      if (hasOwn(ext, 'sampling')) {
        const s = ext.sampling;
        if (!isObj(s)) ignored.push(base + '/sampling');
        // R-S30 (N-2 ruling): a present `applied` that is not a boolean is listed; missing or false gives nothing.
        else if (hasOwn(s, 'applied')) {
          if (typeof s.applied !== 'boolean') ignored.push(base + '/sampling/applied');
          else if (s.applied === true) flags.push({ code: 'FL-SAMPLED', key: null });
        }
      }
    }
    if (ignored.length) flags.push({ code: 'FL-EXTENSION-IGNORED', key: null, paths: ignored.sort(cmp) });
  }

  flags.sort(compareFlags);
  inv.flags = flags;
  return inv;
}
