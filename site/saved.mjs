// UAT-2 (2026-12-19): what a saved SDD records, in cards (SDD-operator CV-O4, **What a saved SDD records, in cards**;
// UI-CONTRACT *UAT-2, the saved SDD's cards and relationships*; scenes W-PRJ-Δ17 to Δ21). Pure: the model of the
// saved cards, the relationship rows and the index, read from an SDD's own value and the bundled term list alone, never
// from a work file or a replay, so both forms of the view (with and without review details) are the same.
//
// Nodes are the SDD's type mappings. An end of a relationship is resolved by the key its mapping's `source` names
// (`owner` and `target`; `child` and `container`) and by nothing else: never by a class, a label or a name, so the
// nodes that share a class (Server, Blade Server and Laptop, all Computer) stay distinct. An end with no type mapping
// of that key in the SDD is unresolved.

import { NO_RELATION } from '../src/core/terms.mjs';

/** The view applies to an SDD this release saves (`sddVersion` 4); an earlier SDD's view is as before (UAT2-Q2). */
export const SAVED_CARDS_VERSION = 4;
export const appliesTo = (sdd) => Boolean(sdd && sdd.sddVersion === SAVED_CARDS_VERSION);

// RV-O1 (2026-12-19, UAT-2): the fixed texts.
export const savedCardsHeading = (n) => `Saved record types (${n})`;
export const relationshipIndexHeading = (n) => `Relationship index (${n})`;
export const SAVED_VALUE_TEXT = 'Saved value';
export const ACCEPTED_BY_TEXT = 'Accepted by';
export const CONNECTIONS_HEADING = 'Relationships between the things described';
export const outgoingHeading = (n) => `Outgoing (${n})`;
export const incomingHeading = (n) => `Incoming (${n})`;
export const NO_RELATIONSHIPS_TEXT = 'No relationships mapped';
export const CONTAINMENT_FIELD_TEXT = 'Containment';
/** `, in the {name} role` (UAT2-Q1, option B, as recommended until ruled): around the reference's own `source.name`. */
export const ROLE_SUFFIX_TEXT = [', in the ', ' role'];
export const UNRESOLVED_TEXT = ' (not resolved: this SDD has no type mapping for it)';
export const ARROW_TEXT = ' → ';
export const RECORD_CLASS_ROW = 'Information classification';
export const REFERENT_ROW = 'Describes';
export const NO_RELATION_LABEL = 'No relation';
/** UI-CONTRACT UAT-2's locators that name the `Accepted by` column and cell (`data-column`, `data-testid` values, not shown text). */
export const ACCEPTED_COLUMN = 'accepted';
export const ACCEPTED_BY_TESTID = 'accepted-by';

/**
 * UAT2-Q1 (pending the registrar's ruling; recommended B): whether a reference from a type to itself reads `, in the
 * {name} role` after its target. One switch, so the ruling is a one-line change.
 */
export const SAME_TYPE_SUFFIX = true;

const isRel = (m) => m && (m.kind === 'reference' || m.kind === 'containment');

/**
 * The saved model of `sdd` (a parsed version-4 SDD value) with the term index `terms` (src/core/terms.mjs):
 * - `nodes`: one per type mapping, in the SDD's order: {key, name, dup, mapping, thing};
 * - `rows`: one per reference and containment mapping, in the SDD's order (see `rowOf`);
 * - `node(key)`: the node of a type key, or null; `outgoing(key)`, `incoming(key)`: its rows, in the SDD's order.
 */
export function savedModel(sdd, terms) {
  const mappings = Array.isArray(sdd.mappings) ? sdd.mappings : [];
  const things = new Map((Array.isArray(sdd.things) ? sdd.things : []).map((t) => [t.key, t]));
  const types = mappings.filter((m) => m && m.kind === 'type');
  const count = new Map();
  for (const m of types) count.set(m.source?.name, (count.get(m.source?.name) ?? 0) + 1);
  // A node's name is its `source.name`; when two type mappings share it, each is `{name} ({key})`.
  const nodes = types.map((m) => ({ key: m.key, name: m.source?.name ?? m.key, dup: (count.get(m.source?.name) ?? 0) > 1, mapping: m, thing: things.get(m.key) ?? null }));
  const byKey = new Map(nodes.map((n) => [n.key, n]));
  const label = (c) => (c === NO_RELATION ? NO_RELATION_LABEL : terms.label(c));
  const rows = mappings.filter(isRel).map((m) => rowOf(m, m.relation, m.source, byKey));
  return {
    nodes, rows, label,
    node: (key) => byKey.get(key) ?? null,
    outgoing: (key) => rows.filter((r) => r.from.node && r.from.node.key === key),
    incoming: (key) => rows.filter((r) => r.to.node && r.to.node.key === key),
    /**
     * The row a review item shows (UAT2-Q5): its key's ends as the SDD's mapping of that key names them (else `source`,
     * the item's own source, for a key the SDD does not map), with the relation the item shows (`undefined`: it shows
     * none, and the saved one is used).
     */
    rowFor(key, kind, relation, source) {
      const m = mappings.find((x) => x && x.key === key && isRel(x));
      return rowOf(m ?? { key, kind, source, relation }, relation === undefined ? (m ?? {}).relation : relation, (m ?? {}).source ?? source, byKey);
    },
  };
}

/**
 * A relationship row (CV-O4): read in its recorded direction, a reference from its owner to its target, a containment
 * from its child to its container. {key, kind, field (null for a containment: `Containment`), from, to, relation,
 * suffix (the reference's name, or null), mapping}; each end {key, node (or null: unresolved)}.
 */
function rowOf(m, relation, source, byKey) {
  const s = source ?? {};
  const ref = m.kind === 'reference';
  const fromKey = ref ? s.owner : s.child;
  const toKey = ref ? s.target : s.container;
  const end = (k) => ({ key: k ?? null, node: k !== undefined && k !== null ? byKey.get(k) ?? null : null });
  return {
    key: m.key, kind: m.kind, field: ref ? s.name ?? null : null, from: end(fromKey), to: end(toKey), relation: relation ?? null,
    suffix: SAME_TYPE_SUFFIX && ref && fromKey !== undefined && fromKey === toKey ? s.name ?? null : null, mapping: m,
  };
}
