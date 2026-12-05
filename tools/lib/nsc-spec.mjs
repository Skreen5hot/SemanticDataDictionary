// SDD v0.8's reading of a Normalized Source Contract, written by the judge from the spec text alone (SDD R-S25 to
// R-S33), for the independent judges tools/run-witnesses.mjs and tools/witness-check.mjs. It shares no code with
// src/core: it uses only the vendored NSC validator (vendor/nsc, the §11 pin) for admission, the report's digest and
// RFC 8785 canonical JSON, which R-S25 and R-S31 name as the authorities.
import { createHash } from 'node:crypto';
import { NSCValidator } from '../../vendor/nsc/src/nsc-validator.mjs';
import { canonicalize } from '../../vendor/nsc/src/jcs.mjs';

export const sha = (b) => createHash('sha256').update(b).digest('hex');

// R-S25: the validator is given the original bytes as read, with maxLevel 2.
export const assess = (bytes) => NSCValidator.validate(new Uint8Array(bytes), { maxLevel: 2 });
export const admitted = (r) => r.assessment === 'completed' && r.valid === true && r.levelReached === 2;

// R-S25: the Inventory's `source` for an admitted contract, and for one that is not admitted.
export function expectedSource(bytes, report, contract) {
  if (!admitted(report)) return { format: 'nsc/1.0', sha256: sha(bytes), contractId: report.contractId ?? null, contractSha256: report.computedSha256 ?? null, system: null, generator: null, generatorVersion: null, readiness: null };
  return { format: 'nsc/1.0', sha256: sha(bytes), contractId: contract.contractId, contractSha256: report.computedSha256, system: contract.source.system,
    generator: contract.provenance.generator, generatorVersion: contract.provenance.generatorVersion ?? null, readiness: report.readiness.status };
}
// R-S25: one E-SRC-NSC-INVALID per diagnostic of class validity or fault, in report order.
export const expectedErrors = (report) => report.diagnostics.filter((d) => d.class === 'validity' || d.class === 'fault')
  .map((d) => ({ code: 'E-SRC-NSC-INVALID', nscCode: d.code, class: d.class, path: d.path, message: d.message }));

// R-S26: the bound artifact (NSC-VAL §8.1: the artifact the collection names; else the only artifact when the source
// lists exactly one; else none), as {id, name, mediaType} with null for a missing member.
function boundArtifact(contract, col) {
  const arts = contract.source?.artifacts || [];
  const a = col.artifact !== undefined ? arts.find((x) => x.id === col.artifact) : arts.length === 1 ? arts[0] : undefined;
  return a ? { id: a.id ?? null, name: a.name ?? null, mediaType: a.mediaType ?? null } : null;
}
const jsOrder = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
// R-S26: every collection whose `entity` is this entity, by collection id, {id, language, expression, artifact}.
export const collectionsOf = (contract, entityId) => (contract.collections || []).filter((c) => c.entity === entityId).sort((a, b) => jsOrder(a.id, b.id))
  .map((c) => ({ id: c.id, language: c.locator.language, expression: c.locator.expression, artifact: boundArtifact(contract, c) }));

// R-S26: slots in skeleton order; the kind comes from value.kind and containment, never from the key.
export function slotsOf(contract) {
  const out = [];
  for (const e of contract.entities) {
    out.push({ key: e.id, kind: 'type', entity: e });
    for (const a of e.attributes || []) {
      const v = a.value || {};
      const kind = v.kind !== 'reference' ? 'attribute' : v.containment === 'contained' ? 'containment' : 'reference';
      out.push({ key: a.id, kind, owner: e.id, attribute: a, valueKind: v.kind, ...(kind === 'reference' ? { target: v.targetEntity } : {}), ...(kind === 'containment' ? { child: v.targetEntity, container: e.id } : {}) });
    }
  }
  return out;
}

// R-S28: the datatype is a fixed function of value.kind.
export const DATATYPE = { string: 'xsd:string', integer: 'xsd:integer', decimal: 'xsd:decimal', boolean: 'xsd:boolean', uri: 'xsd:anyURI', date: null, datetime: null, time: null, binary: null, object: null };

// R-S31 (with its N-2 clarification): sha256 of the JCS form of a fixed projection; a member absent from the element is
// absent from the projection.
const pick = (o, ks) => Object.fromEntries(ks.filter((k) => o && o[k] !== undefined).map((k) => [k, o[k]]));
export function itemHashes(contract) {
  const h = new Map();
  const hash = (v) => sha(Buffer.from(canonicalize(v), 'utf8'));
  for (const e of contract.entities) {
    const collections = collectionsOf(contract, e.id).map((c) => ({ ...c, artifact: c.artifact ? { id: c.artifact.id, mediaType: c.artifact.mediaType } : null }));
    h.set(e.id, hash({ ...pick(e, ['id', 'name', 'description']), collections }));
    for (const a of e.attributes || []) {
      const p = { owner: e.id, ...pick(a, ['id', 'name', 'description']) };
      if (a.source !== undefined) p.source = pick(a.source, ['locator', 'sourceType', 'sourceId']);
      Object.assign(p, pick(a, ['value', 'normalization', 'constraints', 'absence']));
      h.set(a.id, hash(p));
    }
  }
  return h;
}

// R-S30: an FL-NSC-FINDING's key is the deepest slot whose entity or attribute contains the diagnostic's path.
export function slotOfPath(contract, path) {
  const m = /^\/entities\/(\d+)(?:\/attributes\/(\d+))?(?:\/|$)/.exec(path);
  if (!m) return null;
  const e = contract.entities[+m[1]]; if (!e) return null;
  if (m[2] === undefined) return e.id;
  return e.attributes?.[+m[2]]?.id ?? e.id;
}
export const expectedFindings = (report, contract) => report.diagnostics.filter((d) => d.class === 'readiness' || d.class === 'advisory')
  .map((d) => ({ code: 'FL-NSC-FINDING', key: slotOfPath(contract, d.path), nscCode: d.code, class: d.class, path: d.path, message: d.message }));

// R-S19 (v0.8): by code, then key (null first), then nscCode, then path; JavaScript string order.
export function flagOrder(a, b) {
  if (a.code !== b.code) return jsOrder(a.code, b.code);
  if (a.key !== b.key) return a.key === null ? -1 : b.key === null ? 1 : jsOrder(a.key, b.key);
  if ((a.nscCode ?? '') !== (b.nscCode ?? '')) return jsOrder(a.nscCode ?? '', b.nscCode ?? '');
  return jsOrder(a.path ?? '', b.path ?? '');
}

// R-S29: DATA-line fields by slot kind, in order.
export const DATA_FIELDS = {
  type: ['key', 'kind', 'name', 'description', 'collections', 'identity'],
  attribute: ['key', 'kind', 'name', 'description', 'owner', 'valueKind', 'format', 'cardinality'],
  reference: ['key', 'kind', 'name', 'description', 'owner', 'target', 'cardinality'],
  containment: ['key', 'kind', 'name', 'child', 'container'],
};
// R-S34: NSC Skeleton slot fields by kind, in order; meaning fields null.
export const SLOT_FIELDS = {
  type: ['key', 'kind', 'recordClass', 'referentClass'],
  attribute: ['key', 'kind', 'valueKind', 'datatype', 'iceClass'],
  reference: ['key', 'kind', 'target', 'relation'],
  containment: ['key', 'kind', 'child', 'container', 'relation'],
};
// R-S27: NSC's stableId pattern.
export const STABLE_ID = /^[A-Za-z][A-Za-z0-9+.-]*:[^\s]+$/;

// R-S30 (with its N-2 ruling): the advisory flags read from the producer extension extensions["nsc-gen:generation"].
// Each member is read only when it has the stated type; a member or entry ignored for its type, or a multiline entry
// whose node names no attribute slot, is listed by its JSON Pointer in one FL-EXTENSION-IGNORED. A present
// sampling.applied that is not a boolean is listed; a missing or false one gives neither a flag nor a listing.
// Returns the flags (FL-OMITTED, FL-MULTILINE, FL-SAMPLED, FL-EXTENSION-IGNORED) in R-S19 order, or null when the
// extension is present but not an object (the spec says only that it is then not read; whether it is listed is not
// stated, so the judge does not decide that case).
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const multilineKey = (node) => 'att:' + [...node].map((ch) => (/\s/.test(ch) ? [...Buffer.from(ch, 'utf8')].map((b) => '%' + b.toString(16).toUpperCase().padStart(2, '0')).join('') : ch)).join('');
export function extensionFlags(contract) {
  const P = '/extensions/nsc-gen:generation', out = [], ignored = [];
  const ext = contract.extensions?.['nsc-gen:generation'];
  if (ext === undefined) return [];
  if (!isObj(ext)) return null;
  const attrKeys = new Set(slotsOf(contract).filter((s) => s.kind === 'attribute').map((s) => s.key));
  if (ext.omitted !== undefined) {
    if (!Array.isArray(ext.omitted)) ignored.push(P + '/omitted');
    else {
      const ids = [];
      ext.omitted.forEach((x, i) => { if (typeof x === 'string') { if (!ids.includes(x)) ids.push(x); } else ignored.push(`${P}/omitted/${i}`); });
      if (ids.length) out.push({ code: 'FL-OMITTED', key: null, omitted: ids.sort(jsOrder) });
    }
  }
  if (ext.multiline !== undefined) {
    if (!Array.isArray(ext.multiline)) ignored.push(P + '/multiline');
    else {
      const seen = new Set();
      ext.multiline.forEach((x, i) => {
        if (!isObj(x) || typeof x.node !== 'string' || !Number.isInteger(x.count) || x.count < 1) { ignored.push(`${P}/multiline/${i}`); return; }
        const key = multilineKey(x.node);
        if (!attrKeys.has(key)) { ignored.push(`${P}/multiline/${i}`); return; }
        if (!seen.has(key)) { seen.add(key); out.push({ code: 'FL-MULTILINE', key, count: x.count }); }
      });
    }
  }
  if (ext.sampling !== undefined) {
    if (!isObj(ext.sampling)) ignored.push(P + '/sampling');
    else if (ext.sampling.applied === true) out.push({ code: 'FL-SAMPLED', key: null });
    else if (ext.sampling.applied !== undefined && typeof ext.sampling.applied !== 'boolean') ignored.push(P + '/sampling/applied');
  }
  if (ignored.length) out.push({ code: 'FL-EXTENSION-IGNORED', key: null, paths: ignored.sort(jsOrder) });
  return out.sort(flagOrder);
}
