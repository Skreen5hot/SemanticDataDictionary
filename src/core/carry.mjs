// core/carry: which acceptances and things of a previous SDD a rerun carries (R-S17, R-S40). Pure. Shared by C-S7
// (the plan's `unchanged`) and C-S6 (the --previous merge), so what the person is shown as carried is what is saved.
//
// An acceptance is carried only when nothing it depends on changed; a key that is still present is never enough:
//   R1  its own item is unchanged (same slot kind, same itemSha256);
//   R2  the term list is unchanged (a different term list carries nothing);
//   R3  a reference or containment: neither type it connects is reopened;
//   R4  an attribute: its owning type is not reopened;
//   R6  it still passes the term, kind and category checks (R-S7, R-S5) and, for a relation, the domain/range check
//       (R-S8, v1.0 with its Agent rule) against the referent classes of the types it connects, as carried; v1.0: an
//       attribute's relation (R-S42) against its owning type's referentClass and the class of the thing it is about;
//   R7  NSC input (v0.8, R-S32): the previous SDD's source.contractId is the current contract's (a different
//       contractId carries nothing, as a term-list change);
//   R8  v1.0: an attribute about a thing is carried only if that thing is carried by R-S40, which reads R1 to R7 and
//       never R8, so R8 does not propagate further.
// A type is reopened when it was accepted in the previous SDD and is not carried by R1, R2 or R6. R3 and R4 follow
// only from a type reopened in this rerun; they do not propagate further. (R5, a change of input format, is the
// refusal of a previous SDD from another source format: nothing is carried across it.) For NSC input the item hash
// compared by R1 is R-S31's, recorded in the Inventory entry (core/nsc); an entity's identity and display are not part
// of it (R-S33).
//
// R-S40 (v1.0): a referent thing (keyed by its type's key) is carried iff its type's mapping is carried; any other thing
// iff at least one attribute about it is still a slot, every such attribute satisfies R1 to R7 for itself, and its class
// still passes R-S7. A thing about which no attribute is still a slot, or a referent whose type is removed, is retired
// (mergedInto null); any other thing is reopened (not written). A term-list change or a change of source carries no
// thing.

import { NO_RELATION, AGENT_CURIE, MATERIAL_ENTITY_CURIE } from './terms.mjs';
import { itemSha256, NSC_FORMAT } from './canonical.mjs';

/** an attribute mapping's `about` names a thing (it is neither "record" nor null). */
export const namesThing = (about) => typeof about === 'string' && about !== 'record';

/**
 * R-S17 and R-S40 over a previous SDD and the current slots. Returns {mappings: Map key -> carried mapping,
 * things: Map key -> carried thing record, retiredThings: [record + mergedInto null] (sorted by key)}; all empty when
 * there is no previous SDD.
 */
export function carryPrevious({ slots, inventory, previous, terms }) {
  const result = { mappings: new Map(), things: new Map(), retiredThings: [] };
  if (!previous) return result;
  const slotByKey = new Map(slots.map((s) => [s.key, s]));
  const prevThings = Array.isArray(previous.things) ? previous.things : [];
  const prevTypeKeys = new Set(previous.mappings.filter((m) => m.kind === 'type').map((m) => m.key));
  const aboutOf = (thingKey) => previous.mappings.filter((m) => m.kind === 'attribute' && m.about === thingKey);

  // R-S40: retirement depends only on which keys are still slots, so it holds across a term-list or source change too.
  const retiredKeys = new Set();
  for (const t of prevThings) {
    const retire = prevTypeKeys.has(t.key)
      ? !slotByKey.has(t.key)
      : !aboutOf(t.key).some((m) => slotByKey.has(m.key));
    if (retire) {
      retiredKeys.add(t.key);
      result.retiredThings.push({ ...t, mergedInto: null });
    }
  }

  if (previous.environment.termListSha256 !== terms.termsSha256) return result; // R2
  if (inventory.source.format === NSC_FORMAT && previous.source.contractId !== inventory.source.contractId) return result; // R7
  const prev = new Map(previous.mappings.map((m) => [m.key, m]));
  const prevThingByKey = new Map(prevThings.map((t) => [t.key, t]));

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
    if (slot.kind === 'attribute') {
      const iceOk = m.iceClass === null || (termOk(m.iceClass, 'class') && terms.isIce(m.iceClass));
      const relOk = m.relation === undefined || m.relation === null || (m.relation !== NO_RELATION && termOk(m.relation, 'object_property'));
      return iceOk && relOk;
    }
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

  // R6 for a relation: domain and range (R-S8 with its Agent rule) against the connected types' referent classes, as
  // carried. A side whose type was never accepted cannot be checked here (as at acceptance, R-S8's unresolved case) and
  // does not reopen. An attribute's relation (R-S42): its owning type's referentClass as carried (unchecked when that
  // type is not carried, which R4 already reopens) and the class of the previous SDD's thing it is about.
  const referentOf = (typeKey) => (candidates.get(typeKey)?.slot.kind === 'type' ? candidates.get(typeKey).mapping.referentClass : null);
  const relationHolds = (relation, d, r) => terms.judgeRelation(terms.get(relation), d, r).status !== 'error';
  const agentCaseOf = (f) =>
    (terms.isOrDescends(f.required, AGENT_CURIE) && terms.isOrDescends(f.given, MATERIAL_ENTITY_CURIE)) ||
    (terms.isOrDescends(f.given, AGENT_CURIE) && terms.isOrDescends(f.required, MATERIAL_ENTITY_CURIE));
  for (const [key, c] of candidates) {
    const k = c.slot.kind;
    if (k === 'attribute') {
      const rel = c.mapping.relation;
      if (typeof rel !== 'string') continue;
      const d = referentOf(c.source.owner);
      const thing = namesThing(c.mapping.about) ? prevThingByKey.get(c.mapping.about) : undefined;
      if (!thing || !termOk(thing.class, 'class')) continue;
      // R-S17 (2026-12-13, F2): the range side, the thing's class, is judged even when the owning type has no carried
      // mapping; only the domain side waits for it.
      if (d === null) {
        const j = terms.judgeRelation(terms.get(rel), null, thing.class);
        if (j.failures.some((f) => f.side === 'range' && !agentCaseOf(f))) candidates.delete(key);
        continue;
      }
      if (!relationHolds(rel, d, thing.class)) candidates.delete(key);
      continue;
    }
    if ((k !== 'reference' && k !== 'containment') || c.mapping.relation === NO_RELATION) continue;
    const [d, r] = sides(c).map(referentOf);
    if (d === null || r === null) continue;
    if (!relationHolds(c.mapping.relation, d, r)) candidates.delete(key);
  }

  // R-S40: things carried, judged on R1 to R7 (the candidates so far), never on R8.
  for (const t of prevThings) {
    if (retiredKeys.has(t.key)) continue;
    let carried;
    if (prevTypeKeys.has(t.key)) carried = candidates.has(t.key);
    else {
      const still = aboutOf(t.key).filter((m) => slotByKey.has(m.key));
      carried = still.every((m) => candidates.has(m.key)) && termOk(t.class, 'class');
    }
    if (carried) result.things.set(t.key, t);
  }

  // R8: an attribute about a thing is carried only with that thing.
  for (const [key, c] of candidates) {
    if (c.slot.kind === 'attribute' && namesThing(c.mapping.about) && !result.things.has(c.mapping.about)) candidates.delete(key);
  }

  for (const [key, c] of candidates) result.mappings.set(key, c.mapping);
  return result;
}

/** The previous mappings this rerun carries, by key, for the given slots. Empty when there is no previous SDD. */
export function carriedMappings(args) {
  return carryPrevious(args).mappings;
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
