// core/rerun (C-S7): new schema bytes + previous SemanticDataDictionary -> Inventory + RerunPlan. Pure.
// Rules: R-S1, R-S2, R-S16, R-S17, R-S19, R-S23; for NSC input (v0.8) R-S25, R-S31, R-S32, R-S33. The inventory is
// C-S1's read of the input, unchanged; each new item's itemSha256 is computed exactly as C-S6 records it in
// `source.itemSha256` (carry.sourceOf).

import { sha256Hex, toU8, canonicalBytes, cmp, CONTEXT_IRI, NSC_FORMAT } from './canonical.mjs';
import { parseSchema, detectFormat } from './parse.mjs';
import { readContract, compareFlags, jcsSha256 } from './nsc.mjs';
import { buildSlots, UsageError } from './skeleton.mjs';
import { readPrevious, entitySnapshot } from './accept.mjs';
import { carriedMappings } from './carry.mjs';

/**
 * C-S7. Returns {inventory, plan}: `plan` is null when the new schema has source errors (the errored Inventory is
 * the domain report, R-S3/R-S23; no plan can be formed from it). Throws DomainError (E-CTX-EXTERNAL) or
 * UsageError (E-IO, E-USAGE) for a previous file that is not a usable SDD; those are checked before the schema.
 * v0.8: the input format is detected (R-S25, E-USAGE if neither) and must be the previous SDD's (R-S17, R5). NSC input
 * is read by core/nsc; a contract that is not admitted gives its errored Inventory and no plan. For an admitted
 * contract, R1 compares R-S31's item hash, R7 (R-S32) carries nothing across a change of contractId
 * (FL-SOURCE-CHANGED), and R-S33's identity snapshot is compared under the same contractId only (FL-IDENTITY-CHANGED, which reopens
 * nothing).
 */
export function rerunPlan({ schemaBytes, previousBytes, atlassianSchema, terms }) {
  const previous = readPrevious(previousBytes);
  const format = detectFormat(schemaBytes);
  if (previous.source.format !== format) {
    throw new UsageError('E-USAGE', `the previous SDD was made from another source format (${previous.source.format}); this input is ${format}`);
  }

  const nsc = format === NSC_FORMAT;
  const inventory = nsc ? readContract(schemaBytes) : parseSchema(schemaBytes, atlassianSchema);
  if (inventory.errors.length) return { inventory, plan: null };

  // Current items: one per slot. Previous items: the previous SDD's mappings (the accepted items). A matched item is
  // `unchanged` only if its acceptance is carried (R-S17: R1-R4, R6, in core/carry); every other match is `changed`.
  const slots = buildSlots(inventory);
  const prev = new Map(previous.mappings.map((m) => [m.key, m]));
  const termsChanged = previous.environment.termListSha256 !== terms.termsSha256;
  const carried = carriedMappings({ slots, inventory, previous, terms });

  const unchanged = [], changed = [], added = [], removed = [];
  const current = new Set(slots.map((x) => x.key));
  for (const { key } of slots) {
    if (!prev.has(key)) added.push(key);
    else if (carried.has(key)) unchanged.push(key);
    else changed.push(key);
  }
  for (const key of prev.keys()) if (!current.has(key)) removed.push(key);

  // R-S19: C-S7 flags. Jira input: FL-KEY-SCHEME-CHANGED, FL-TERMS-CHANGED (in code order), each with key null.
  // NSC input: FL-IDENTITY-CHANGED (R-S33), FL-SOURCE-CHANGED (R-S32), FL-TERMS-CHANGED, in R-S19's v0.8 order.
  const flags = [];
  if (nsc) {
    // R-S33 (N-3 ruling): identities are compared only under one contractId; across a change of source the keys name
    // another source's entities (R-S27), and FL-SOURCE-CHANGED is the only source flag.
    const sameSource = previous.source.contractId === inventory.source.contractId;
    const before = new Map(sameSource ? previous.entities.map((e) => [e.key, e]) : []);
    for (const e of entitySnapshot(inventory)) {
      const p = before.get(e.key);
      if (!p) continue; // an entity in only one of the two is not compared (it is added or removed)
      const prevId = { identity: p.identity ?? null, display: p.display ?? null };
      const curId = { identity: e.identity, display: e.display };
      if (jcsSha256(prevId) !== jcsSha256(curId)) flags.push({ code: 'FL-IDENTITY-CHANGED', key: e.key, previous: prevId, current: curId });
    }
    if (previous.source.contractId !== inventory.source.contractId) {
      flags.push({ code: 'FL-SOURCE-CHANGED', key: null, previous: previous.source.contractId, current: inventory.source.contractId });
    }
  } else if (previous.source.identification !== inventory.source.identification) {
    flags.push({ code: 'FL-KEY-SCHEME-CHANGED', key: null, previous: previous.source.identification, current: inventory.source.identification });
  }
  if (termsChanged) {
    flags.push({ code: 'FL-TERMS-CHANGED', key: null, previous: previous.environment.termListSha256, current: terms.termsSha256 });
  }
  if (nsc) flags.sort(compareFlags);

  const plan = {
    '@context': CONTEXT_IRI,
    '@type': 'RerunPlan',
    previousSddSha256: sha256Hex(toU8(previousBytes)),
    inventorySha256: sha256Hex(canonicalBytes(inventory)),
    unchanged: unchanged.sort(cmp),
    changed: changed.sort(cmp),
    added: added.sort(cmp),
    removed: removed.sort(cmp),
    flags,
  };
  return { inventory, plan };
}
