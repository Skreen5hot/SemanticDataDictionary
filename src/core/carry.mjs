// core/carry: which acceptances of a previous SDD a rerun carries (R-S17, spec v0.7). Pure. Shared by C-S7 (the
// plan's `unchanged`) and C-S6 (the --previous merge), so what the person is shown as carried is what is saved.
//
// An acceptance is carried only when nothing it depends on changed; a key that is still present is never enough:
//   R1  its own item is unchanged (same slot kind, same itemSha256);
//   R2  the term list is unchanged (a different term list carries nothing);
//   R3  a reference or containment: neither type it connects is reopened;
//   R4  an attribute: its owning type is not reopened;
//   R6  it still passes the term, kind and category checks (R-S7, R-S5) and, for a relation, the domain/range check
//       (R-S8) against the referent classes of the types it connects, as carried;
//   R7  NSC input (v0.8, R-S32): the previous SDD's source.contractId is the current contract's (a different
//       contractId carries nothing, as a term-list change).
// A type is reopened when it was accepted in the previous SDD and is not carried by R1, R2 or R6. R3 and R4 follow
// only from a type reopened in this rerun; they do not propagate further. (R5, a change of input format, is the
// refusal of a previous SDD from another source format: nothing is carried across it.) For NSC input the item hash
// compared by R1 is R-S31's, recorded in the Inventory entry (core/nsc); an entity's identity and display are not part
// of it (R-S33).

import { NO_RELATION } from './terms.mjs';
import { itemSha256, NSC_FORMAT } from './canonical.mjs';

/** The previous mappings this rerun carries, by key, for the given slots. Empty when there is no previous SDD. */
export function carriedMappings({ slots, inventory, previous, terms }) {
  const carried = new Map();
  if (!previous || previous.environment.termListSha256 !== terms.termsSha256) return carried; // R2
  if (inventory.source.format === NSC_FORMAT && previous.source.contractId !== inventory.source.contractId) return carried; // R7
  const prev = new Map(previous.mappings.map((m) => [m.key, m]));

  // R1: same kind and item.
  const candidates = new Map();
  for (const slot of slots) {
    const p = prev.get(slot.key);
    if (!p || p.kind !== slot.kind) continue;
    const source = sourceOf(slot, inventory).source;
    if (p.source.itemSha256 === source.itemSha256) candidates.set(slot.key, { slot, source, mapping: p });
  }

  // R6 for the mapping's own terms.
  const termOk = (curie, kind) => {
    const t = typeof curie === 'string' ? terms.get(curie) : undefined;
    return Boolean(t && t.permitted && t.kind === kind);
  };
  const ownTermsOk = ({ slot, mapping: m }) => {
    if (slot.kind === 'type') return termOk(m.recordClass, 'class') && terms.isIce(m.recordClass) && termOk(m.referentClass, 'class');
    if (slot.kind === 'attribute') return m.iceClass === null || (termOk(m.iceClass, 'class') && terms.isIce(m.iceClass));
    if (m.relation === NO_RELATION) return slot.kind === 'containment';
    return termOk(m.relation, 'object_property');
  };
  for (const [key, c] of candidates) if (!ownTermsOk(c)) candidates.delete(key);

  // Types accepted before and not carried are reopened; R3 and R4 follow from them.
  const reopenedTypes = new Set();
  for (const m of previous.mappings) if (m.kind === 'type' && !candidates.has(m.key)) reopenedTypes.add(m.key);
  const sides = ({ slot, source }) => (slot.kind === 'containment' ? [source.child, source.container] : [source.owner, source.target]);
  for (const [key, c] of candidates) {
    const k = c.slot.kind;
    if (k === 'attribute' && reopenedTypes.has(c.source.owner)) candidates.delete(key); // R4
    else if ((k === 'reference' || k === 'containment') && sides(c).some((t) => reopenedTypes.has(t))) candidates.delete(key); // R3
  }

  // R6 for a relation: domain and range against the connected types' referent classes, as carried. A side whose
  // type was never accepted cannot be checked here (as at acceptance, R-S8's unresolved case) and does not reopen.
  const referentOf = (typeKey) => candidates.get(typeKey)?.mapping.referentClass ?? null;
  for (const [key, c] of candidates) {
    const k = c.slot.kind;
    if ((k !== 'reference' && k !== 'containment') || c.mapping.relation === NO_RELATION) continue;
    const [d, r] = sides(c).map(referentOf);
    if (d === null || r === null) continue;
    const t = terms.get(c.mapping.relation);
    const ok = (t.domain || []).every((iri) => terms.isOrDescendsIri(d, iri)) && (t.range || []).every((iri) => terms.isOrDescendsIri(r, iri));
    if (!ok) candidates.delete(key);
  }

  for (const [key, c] of candidates) carried.set(key, c.mapping);
  return carried;
}

/**
 * C-S6 `source` of a mapping, with the item hash of the inventory entry a slot was built from. Jira input: the R-S1
 * item hash (containment: of its FL-CONTAINMENT entry). NSC input (R-S24): type {name, itemSha256}; attribute and
 * reference {owner, name, valueKind, sourceId, itemSha256}, a reference's adding `target` before `itemSha256`;
 * containment {attribute, child, container, itemSha256}; each `itemSha256` R-S31's, as the Inventory records it.
 */
export function sourceOf(slot, inventory) {
  if (inventory.source.format === NSC_FORMAT) return nscSourceOf(slot, inventory);
  if (slot.kind === 'type') {
    const t = inventory.objectTypes.find((x) => x.key === slot.key);
    return { source: { name: t.name, externalId: t.externalId, itemSha256: itemSha256(t) } };
  }
  if (slot.kind === 'containment') {
    const f = inventory.flags.find((x) => x.code === 'FL-CONTAINMENT' && 'ct:' + x.key === slot.key);
    return { source: { child: f.key, container: f.container, selector: f.selector, itemSha256: itemSha256(f) } };
  }
  const a = inventory.attributes.find((x) => x.key === slot.key);
  const source = { name: a.name, externalId: a.externalId, owner: a.owner, jiraType: a.type };
  if (slot.kind === 'reference') source.target = a.target;
  source.itemSha256 = itemSha256(a);
  return { source, jiraType: a.type };
}

function nscSourceOf(slot, inventory) {
  if (slot.kind === 'type') {
    const t = inventory.objectTypes.find((x) => x.key === slot.key);
    return { source: { name: t.name, itemSha256: t.itemSha256 } };
  }
  const a = inventory.attributes.find((x) => x.key === slot.key);
  if (slot.kind === 'containment') {
    return { source: { attribute: a.key, child: a.child, container: a.container, itemSha256: a.itemSha256 } };
  }
  const source = { owner: a.owner, name: a.name, valueKind: a.valueKind, sourceId: a.sourceId };
  if (slot.kind === 'reference') source.target = a.target;
  source.itemSha256 = a.itemSha256;
  return { source, valueKind: a.valueKind };
}
