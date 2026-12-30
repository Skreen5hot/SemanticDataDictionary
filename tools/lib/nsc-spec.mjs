// SDD v0.8's reading of a Normalized Source Contract, written by the judge from the spec text alone (SDD R-S25 to
// R-S33), for the independent judges tools/run-witnesses.mjs and tools/witness-check.mjs. It shares no code with
// src/core: it uses only the vendored NSC validator (vendor/nsc, the §11 pin) for admission, the report's digest and
// RFC 8785 canonical JSON, which R-S25 and R-S31 name as the authorities.
import { createHash } from 'node:crypto';
import { NSCValidator } from '../../vendor/nsc/src/nsc-validator.mjs';
import { canonicalize } from '../../vendor/nsc/src/jcs.mjs';

export const sha = (b) => createHash('sha256').update(b).digest('hex');
// NSC's own contract digest (provenance.contractSha256), for judges that construct a changed contract.
export const contractDigest = (c) => NSCValidator.hash(c);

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
// Each member is read only when it has the stated type; a member or entry ignored for its type, a multiline entry whose
// `attribute` (or, without `attribute`, whose node) names no attribute slot, or one ignored under the counting rules of
// the 2026-12-09 amendment and its range (2026-12-10), is listed by its JSON Pointer in one FL-EXTENSION-IGNORED. A present
// sampling.applied that is not a boolean is listed; a missing or false one gives neither a flag nor a listing.
// Returns the flags (FL-OMITTED, FL-MULTILINE, FL-SAMPLED, FL-EXTENSION-IGNORED) in R-S19 order. An extension that is
// present but not an object is not read and is listed as `/extensions/nsc-gen:generation` (R-S30, N-2 ruling).
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const multilineKey = (node) => 'att:' + [...node].map((ch) => (/\s/.test(ch) ? [...Buffer.from(ch, 'utf8')].map((b) => '%' + b.toString(16).toUpperCase().padStart(2, '0')).join('') : ch)).join('');
// R-S30's sum's range: 2^53 - 1, the largest integer NSC admits exactly (NSC-S00).
export const MULTILINE_LIMIT = 9007199254740991;
export function extensionFlags(contract) {
  const P = '/extensions/nsc-gen:generation', out = [], ignored = [];
  const ext = contract.extensions?.['nsc-gen:generation'];
  if (ext === undefined) return [];
  if (!isObj(ext)) return [{ code: 'FL-EXTENSION-IGNORED', key: null, paths: [P] }];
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
      // R-S30 as amended 2026-12-09 (ADR-011). Each entry is read one of two ways, chosen by whether it is an object with
      // an own member `attribute`, whatever its value. Pass 1 decides which entries are read and their slot; pass 2
      // applies the counting rules.
      const read = []; // {i, key, count, node, explicit}
      ext.multiline.forEach((x, i) => {
        const ok = isObj(x) && typeof x.node === 'string' && Number.isInteger(x.count) && x.count >= 1;
        if (isObj(x) && Object.prototype.hasOwnProperty.call(x, 'attribute')) {
          // With `attribute`: its slot is the one `attribute` names; `node` is never used to find a slot, no fallback.
          if (ok && typeof x.attribute === 'string' && attrKeys.has(x.attribute)) read.push({ i, key: x.attribute, count: x.count, node: x.node, explicit: true });
          else ignored.push(`${P}/multiline/${i}`);
        } else {
          // Without `attribute` (NSC-GEN v0.4 and earlier): read as before, through `att:` + node.
          const key = ok ? multilineKey(x.node) : null;
          if (ok && attrKeys.has(key)) read.push({ i, key, count: x.count, node: x.node, explicit: false });
          else ignored.push(`${P}/multiline/${i}`);
        }
      });
      const explicitSlots = new Set(read.filter((r) => r.explicit).map((r) => r.key));
      const sums = new Map(), pairs = new Set(), legacyFirst = new Map();
      for (const r of read) {
        if (r.explicit) {
          const pair = JSON.stringify([r.key, r.node]);
          if (pairs.has(pair)) { ignored.push(`${P}/multiline/${r.i}`); continue; } // a repeated (attribute, node) pair
          pairs.add(pair); // taken: it holds its pair even when the range rule below ignores it
          // The sum's range (registrar's review, 2026-12-10): a taken entry whose count would carry its slot's sum past
          // 9007199254740991 is ignored and listed, the sum left as it was. Computed exactly: `sum` stays within
          // [0, LIMIT], so LIMIT - sum is exact, and no sum past LIMIT is ever formed.
          const sum = sums.get(r.key) || 0;
          if (r.count > MULTILINE_LIMIT - sum) { ignored.push(`${P}/multiline/${r.i}`); if (!sums.has(r.key)) sums.set(r.key, 0); continue; } // (0 only for a count past the limit alone, which NSC-S00 refuses)
          sums.set(r.key, sum + r.count);
        } else if (explicitSlots.has(r.key)) ignored.push(`${P}/multiline/${r.i}`); // yields to entries with `attribute`
        else if (!legacyFirst.has(r.key)) legacyFirst.set(r.key, r.count); // later ones: neither counted nor listed
      }
      for (const [key, count] of [...sums, ...legacyFirst]) out.push({ code: 'FL-MULTILINE', key, count });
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

// ---------------- N-3: C-S6 and C-S7 on NSC input (R-S17, R-S24, R-S31 to R-S33) ----------------
// The bundled term list (S-S3), read here for R-S17's R6 (R-S5, R-S7, R-S8 on a carried mapping).
import { readFileSync } from 'node:fs';
const TERM_LIST = JSON.parse(readFileSync(new URL('../../ontology/term-list.json', import.meta.url), 'utf8'));
export const TERMS_SHA256 = TERM_LIST.terms_sha256;
const TERM = new Map(TERM_LIST.terms.map((t) => [t.curie, t]));
const curieOf = (iri) => { for (const [p, base] of Object.entries(TERM_LIST.prefixes)) if (iri.startsWith(base)) return `${p}:${iri.slice(base.length)}`; return iri; };
const ancMemo = new Map();
function ancestors(c) {
  if (ancMemo.has(c)) return ancMemo.get(c);
  const out = new Set(); ancMemo.set(c, out);
  for (const s of TERM.get(c)?.superclasses || []) { const x = curieOf(s); out.add(x); for (const y of ancestors(x)) out.add(y); }
  // A class's BFO ancestry is the term list's `bfo_ancestors` (ADR-008/ADR-009: every class carries `superclasses` and
  // `bfo_ancestors`). The named-superclass chain alone stops at a BFO class that is not itself a term of the list (e.g.
  // bfo:BFO_0000144, process profile), which lost bfo:BFO_0000003 for 74 classes (judge's fix, V-O run rc3-ux2, seed 50).
  for (const b of TERM.get(c)?.bfo_ancestors || []) out.add(curieOf(b));
  return out;
}
const isOrDescends = (c, d) => c === d || ancestors(c).has(d);
const ICE = 'cco:ont00000958';
const termOk = (c, kind) => { const t = TERM.get(c); return Boolean(t && t.permitted && t.kind === kind); };
// R-S6/R-S7/R-S5 on a mapping's own fields (R6, first half).
function ownTermsPass(m) {
  if (m.kind === 'type') return termOk(m.recordClass, 'class') && isOrDescends(m.recordClass, ICE) && termOk(m.referentClass, 'class');
  if (m.kind === 'attribute') return m.iceClass === null || (termOk(m.iceClass, 'class') && isOrDescends(m.iceClass, ICE));
  if (m.relation === 'sdd:NoRelation') return m.kind === 'containment';
  return termOk(m.relation, 'object_property');
}
// R-S8's Agent rule (v1.0) holds wherever R-S8 is applied, R-S17's R6 and R-S35 included: a failure (a named side r
// that the given class g neither equals nor descends from) is an Agent case when r is or descends from Agent and g is or
// descends from material entity, or the reverse; a relation whose every failure is an Agent case passes. (v1.1, the
// CCO 2.2 move: until then no relation this file judged named Agent on a side it failed, so the rule was latent here.)
const AGENT = 'cco:ont00001017', MATERIAL = 'bfo:BFO_0000040';
const agentCase = (r, g) => (isOrDescends(r, AGENT) && isOrDescends(g, MATERIAL)) || (isOrDescends(g, AGENT) && isOrDescends(r, MATERIAL));
const relationAdmits = (rel, owner, target) => { const t = TERM.get(rel); return (t.domain || []).map(curieOf).every((r) => isOrDescends(owner, r) || agentCase(r, owner)) && (t.range || []).map(curieOf).every((r) => isOrDescends(target, r) || agentCase(r, target)); };

// R-S33: the identity snapshot an SDD built from `contract` carries: one {key, identity, display} per entity, sorted by
// key, copied from the inventory (identity and display as parsed, null when absent).
export const entitiesOf = (contract) => contract.entities.map((e) => ({ key: e.id, identity: e.identity ?? null, display: e.display ?? null })).sort((a, b) => jsOrder(a.key, b.key));
export const jcs = (v) => canonicalize(v);

// R-S17 for NSC input (R1 to R4, R6, R7; R-S31 item hashes recomputed from the contract): the keys of the previous SDD's
// mappings whose acceptance is carried onto `contract`.
export function carriedKeys(prevSdd, contract) {
  const out = new Set();
  if (prevSdd.environment?.termListSha256 !== TERMS_SHA256) return out; // R2
  if (prevSdd.source?.contractId !== contract.contractId) return out; // R7 (R-S32)
  const slots = new Map(slotsOf(contract).map((s) => [s.key, s])), h = itemHashes(contract);
  const prev = new Map(prevSdd.mappings.map((m) => [m.key, m]));
  for (const [k, m] of prev) { const s = slots.get(k); if (s && s.kind === m.kind && h.get(k) === m.source?.itemSha256 && ownTermsPass(m)) out.add(k); } // R1, R6 (own terms)
  // R6 (range): a relation's named domain and range against the carried referent classes of the two connected types.
  const ends = (s) => s.kind === 'reference' ? [s.owner, s.target] : s.kind === 'containment' ? [s.child, s.container] : [s.owner];
  for (const k of [...out]) {
    const m = prev.get(k); if ((m.kind !== 'reference' && m.kind !== 'containment') || m.relation === 'sdd:NoRelation') continue;
    const [a, b] = ends(slots.get(k)).map((t) => (out.has(t) && prev.get(t).kind === 'type' ? prev.get(t).referentClass : null));
    if (a !== null && b !== null && !relationAdmits(m.relation, a, b)) out.delete(k);
  }
  // A reopened type: mapped before and not carried by R1, R2 or R6; R3 and R4 follow from it and do not propagate.
  const reopened = (t) => prev.get(t)?.kind === 'type' && !out.has(t);
  for (const k of [...out]) { const s = slots.get(k); if (s.kind !== 'type' && ends(s).some(reopened)) out.delete(k); }
  return out;
}
// The RerunPlan C-S7 writes for `contract` against `prevSdd` (R-S17, R-S32, R-S33), less its two hashes. The partition
// follows the registrar's N-3 ruling 3: `unchanged` = previously mapped keys whose acceptance is carried; `changed` =
// previously mapped keys still slots whose acceptance cannot carry; `added` = every current slot absent from the
// previous SDD's active `mappings` (a key it lists in `open` or `retired` included); `removed` = previously mapped keys
// that are no longer slots.
export function expectedPlan(prevSdd, contract) {
  const slots = slotsOf(contract).map((s) => s.key), mapped = prevSdd.mappings.map((m) => m.key), carried = carriedKeys(prevSdd, contract);
  const flags = [];
  if (prevSdd.environment?.termListSha256 !== TERMS_SHA256) flags.push({ code: 'FL-TERMS-CHANGED', key: null, previous: prevSdd.environment?.termListSha256, current: TERMS_SHA256 });
  if (prevSdd.source?.contractId !== contract.contractId) flags.push({ code: 'FL-SOURCE-CHANGED', key: null, previous: prevSdd.source?.contractId, current: contract.contractId });
  // R-S33 (N-3 ruling): the snapshot is compared only when the contractId is the same; across a change of source,
  // FL-SOURCE-CHANGED is the plan's only source flag.
  const now = new Map(prevSdd.source?.contractId === contract.contractId ? entitiesOf(contract).map((e) => [e.key, e]) : []);
  for (const was of prevSdd.entities || []) {
    const cur = now.get(was.key); if (!cur) continue;
    const p = { identity: was.identity, display: was.display }, c = { identity: cur.identity, display: cur.display };
    if (jcs(p) !== jcs(c)) flags.push({ code: 'FL-IDENTITY-CHANGED', key: was.key, previous: p, current: c });
  }
  return { ...partition(slots, mapped, carried), flags: flags.sort(flagOrder) };
}
// The four lists of a RerunPlan from the current slot keys, the previous SDD's active mapping keys and the carried keys
// (R-S17; registrar's N-3 ruling 3). Shared by the NSC and Jira judges.
export function partition(slots, mapped, carried) {
  const S = new Set(slots), M = new Set(mapped), sorted = (xs) => [...new Set(xs)].sort(jsOrder);
  return {
    unchanged: sorted(mapped.filter((k) => S.has(k) && carried.has(k))),
    changed: sorted(mapped.filter((k) => S.has(k) && !carried.has(k))),
    added: sorted(slots.filter((k) => !M.has(k))),
    removed: sorted(mapped.filter((k) => !S.has(k))),
  };
}
// Compare an actual plan with expectedPlan (registrar's N-3 ruling 3): each list equals the expected list exactly and is
// sorted; every current slot appears exactly once across unchanged, changed and added; every removed key once; no key in
// two lists; and the flags are equal.
export function planMatches(plan, want) {
  const diffs = [], L = ['unchanged', 'changed', 'added', 'removed'];
  for (const f of L) if (!Array.isArray(plan[f])) diffs.push(`${f} is not an array`);
  if (diffs.length) return diffs.join('; ');
  for (const f of L) if (JSON.stringify(plan[f]) !== JSON.stringify(want[f])) diffs.push(`${f}: got ${JSON.stringify(plan[f])}, want ${JSON.stringify(want[f])}`);
  for (const f of L) if (JSON.stringify(plan[f]) !== JSON.stringify([...plan[f]].sort(jsOrder))) diffs.push(`${f} not sorted`);
  const seen = new Map();
  for (const f of L) for (const k of plan[f]) seen.set(k, [...(seen.get(k) || []), f]);
  const twice = [...seen].filter(([, fs]) => fs.length > 1).map(([k, fs]) => `${k} in ${fs.join('+')}`);
  if (twice.length) diffs.push(`keys listed more than once: ${twice.join(', ')}`);
  const current = [...want.unchanged, ...want.changed, ...want.added], missing = [...current, ...want.removed].filter((k) => !seen.has(k));
  if (missing.length) diffs.push(`keys omitted from the plan: ${JSON.stringify(missing)}`);
  const extra = [...seen.keys()].filter((k) => !current.includes(k) && !want.removed.includes(k));
  if (extra.length) diffs.push(`keys that are neither current slots nor removed: ${JSON.stringify(extra)}`);
  if (want.flags !== undefined && JSON.stringify(plan.flags) !== JSON.stringify(want.flags)) diffs.push(`flags: got ${JSON.stringify(plan.flags)}, want ${JSON.stringify(want.flags)}`);
  return diffs.length ? diffs.join('; ') : true;
}

// ---------------------------------------------------------------------------------------------------------------------
// SDD v0.8.1, R-S35 (prop-009): relations hold in the SDD written. The judge's own reading, from the spec text and the
// bundled term list (R-S8's rule: the owner's (contained type's) referentClass is or descends from EVERY named domain,
// the target's (container's) from EVERY named range; `sdd:NoRelation` is exempt). Format-independent: it takes the
// mappings an SDD holds (or would hold) and the two connected types of each reference and containment slot.
//
// `mappings`: the SDD's mappings (in the SDD's order). `ends(m)` gives [owner, target] for a reference and
// [child, container] for a containment; by default from the mapping's own `source` (both formats record them there:
// Jira reference `owner`/`target`, Jira containment `child`/`container`; NSC likewise, R-S24).
//
// "A connected type with no mapping in that SDD is not checked (as in R-S8's unresolved case)." Two readings:
//   strict  : R-S8's unresolved case skips the whole relation when EITHER connected type has no mapping (R-S8: "performs
//             no range check for that field"; the judge's R-S17 R6 reads it so too);
//   perSide : only the side whose type has no mapping is skipped; the other side is still checked.
// Every failure carries `strict: true` when it fails under the strict reading (both types mapped), else `false` (it
// fails only under the per-side reading). Judges treat a `strict: false` failure as either outcome being admissible,
// and report which reading the product follows.
// R-S35 as amended at 19f2ec5: if either connected type has no mapping in that SDD, the relation is not checked at all.
// { perSide: true } also returns the failures of a mapped side whose other side is unmapped (strict: false), for tallies.
export function rs35Failures(mappings, ends = (m) => (m.kind === 'reference' ? [m.source?.owner, m.source?.target] : [m.source?.child, m.source?.container]), opts = {}) {
  const types = new Map(mappings.filter((m) => m.kind === 'type').map((m) => [m.key, m]));
  const out = [];
  for (const m of mappings) {
    if ((m.kind !== 'reference' && m.kind !== 'containment') || m.relation === 'sdd:NoRelation') continue;
    const t = TERM.get(m.relation); if (!t) continue; // R-S7 is not R-S35's concern
    const [a, b] = ends(m); const A = types.get(a), B = types.get(b);
    const strict = Boolean(A && B);
    if (!strict && !opts.perSide) continue;
    for (const [side, type, cls, named] of [['domain', a, A?.referentClass, t.domain || []], ['range', b, B?.referentClass, t.range || []]]) {
      if (cls === undefined) continue;
      const bad = named.map(curieOf).filter((d) => !isOrDescends(cls, d));
      // R-S35 (v1.0): a side fails by an error when at least one of its failures is not an Agent case; a side whose
      // failures are all Agent cases does not fail and is never named.
      if (bad.some((d) => !agentCase(d, cls))) out.push({ key: m.key, relation: m.relation, side, type, referentClass: cls, needs: bad, strict });
    }
  }
  return out;
}
// The failing keys (each once) under one reading, in the given mapping order and in JavaScript string order.
export function rs35Keys(failures, reading = 'strict') {
  const ks = [...new Set(failures.filter((f) => reading === 'perSide' || f.strict).map((f) => f.key))];
  return { inOrder: ks, sorted: [...ks].sort(jsOrder) };
}
// Jira input: [owner, target] / [child, container] of every reference and containment slot of an Inventory (R-S2, R-S4:
// a reference is an attribute of type referenced_object; a containment slot is `ct:` + the FL-CONTAINMENT flag's key).
export function jiraEnds(inv) {
  const e = new Map();
  for (const a of inv.attributes || []) if (a.type === 'referenced_object') e.set(a.key, [a.owner, a.target]);
  for (const f of inv.flags || []) if (f.code === 'FL-CONTAINMENT') e.set('ct:' + f.key, [f.key, f.container]);
  return e;
}
// NSC input: the same from the contract's slots (R-S26).
export function nscEnds(contract) {
  const e = new Map();
  for (const s of slotsOf(contract)) if (s.kind === 'reference') e.set(s.key, [s.owner, s.target]); else if (s.kind === 'containment') e.set(s.key, [s.child, s.container]);
  return e;
}
export const termLabel = (c) => TERM.get(c)?.label ?? null;
