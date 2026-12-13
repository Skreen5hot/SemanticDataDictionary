// core/prompt (C-S3): Skeleton + Inventory (+ key subset) (+ previous SDD) + term list -> prompts + PromptSet. Pure.
// Rules: R-S11 (construction), R-S12 (batching), R-S16 (context), R-S29 (DATA lines for NSC input), R-S34 (the format
// is the Skeleton's); v1.0 (prop-008): template v4, the `previous:` line and the KNOWN THINGS block (R-S11, R-S41), the
// line limit and PromptSet v3 (R-S12).

import { sha256Hex, toU8, utf8, utf8Length, CONTEXT_IRI, NSC_FORMAT } from './canonical.mjs';
import { readJsonLd, formatOf, checkSameSource, DomainError, UsageError } from './skeleton.mjs';
import { readPrevious } from './accept.mjs';
import { knownThingLines } from './things.mjs';

export const DEFAULT_BUDGET = 200000;
/** R-S12 (v1.0): the default limit of DATA lines per batch (`--max-lines`). */
export const DEFAULT_MAX_LINES = 120;

/** JSON.stringify with U+2028/U+2029 written as escapes (R-S11): no DATA line holds a line/paragraph separator. */
export function dataLine(obj) {
  return JSON.stringify(obj).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const nul = (v) => (v === undefined ? null : v);

/** DATA objects per slot kind for NSC input, fields exactly as R-S29 lists them; an absent member is null. */
function nscDataObject(slot, typesByKey, attrsByKey) {
  const item = slot.kind === 'type' ? typesByKey.get(slot.key) : attrsByKey.get(slot.key);
  if (!item) throw new UsageError('E-USAGE', `slot ${slot.key} is not in the inventory`);
  switch (slot.kind) {
    case 'type': {
      const collections = Array.isArray(item.collections)
        ? item.collections.map((c) => ({ artifact: c.artifact ? nul(c.artifact.name) : null, expression: nul(c.expression) }))
        : null;
      return { key: slot.key, kind: 'type', name: nul(item.name), description: nul(item.description), collections, identity: nul(item.identity) };
    }
    case 'attribute':
      return {
        key: slot.key, kind: 'attribute', name: nul(item.name), description: nul(item.description), owner: nul(item.owner),
        valueKind: nul(slot.valueKind), format: nul(item.format), cardinality: nul(item.cardinality),
      };
    case 'reference':
      return {
        key: slot.key, kind: 'reference', name: nul(item.name), description: nul(item.description), owner: nul(item.owner),
        target: nul(slot.target), cardinality: nul(item.cardinality),
      };
    case 'containment':
      return { key: slot.key, kind: 'containment', name: nul(item.name), child: nul(slot.child), container: nul(slot.container) };
    default:
      throw new UsageError('E-USAGE', `skeleton slot ${slot.key} has unknown kind ${slot.kind}`);
  }
}

/** DATA objects per slot kind (Jira input), fields exactly as R-S11 lists them. */
function dataObject(slot, typesByKey, attrsByKey, containmentSelector) {
  switch (slot.kind) {
    case 'type': {
      const t = typesByKey.get(slot.key);
      if (!t) throw new UsageError("E-USAGE", `slot ${slot.key} is not in the inventory`);
      return { key: slot.key, kind: 'type', name: t.name, description: t.description, parent: t.parent, selectors: t.selectors };
    }
    case 'attribute': {
      const a = attrsByKey.get(slot.key);
      if (!a) throw new UsageError("E-USAGE", `slot ${slot.key} is not in the inventory`);
      return { key: slot.key, kind: 'attribute', name: a.name, description: a.description, owner: a.owner, jiraType: slot.jiraType };
    }
    case 'reference': {
      const a = attrsByKey.get(slot.key);
      if (!a) throw new UsageError("E-USAGE", `slot ${slot.key} is not in the inventory`);
      return { key: slot.key, kind: 'reference', name: a.name, description: a.description, owner: a.owner, target: slot.target };
    }
    case 'containment':
      return { key: slot.key, kind: 'containment', child: slot.child, container: slot.container, selector: containmentSelector(slot) };
    default:
      throw new UsageError('E-USAGE', `skeleton slot ${slot.key} has unknown kind ${slot.kind}`);
  }
}

/**
 * CATALOGUE text (R-S11, v1.0): things in the world (permitted classes neither cco:ont00000958 nor ICE-descended), ICE
 * classes, object properties; permitted only; sorted by CURIE.
 */
export function catalogueText(terms) {
  const { ice, other, props } = terms.catalogue();
  const lines = (xs) => xs.map((t) => `${t.curie}\t${t.label}\n`).join('');
  return (
    '# Things in the world (class of a thing, referentClass)\n' + lines(other) +
    '# Information Content Entity classes (recordClass, iceClass)\n' + lines(ice) +
    '# Object properties (relation)\n' + lines(props)
  );
}

/**
 * Fill the template in a single pass, so placeholder-like text inside DATA or KNOWN THINGS is never re-expanded.
 * v1.0: `previous` (the previous SDD's sha256, or null for `none`) and `knownLines` (R-S41).
 */
export function renderPrompt(template, { skeletonSha256, termsSha256, batch, round, previous = null, errors, dataLines, knownLines = [], catalogue }) {
  const vals = {
    SKELETON: skeletonSha256,
    SKELETON2: skeletonSha256,
    TERMS: termsSha256,
    BATCH: batch,
    BATCH2: batch,
    ROUND: String(round),
    PREVIOUS: previous === null ? 'none' : previous,
    ERRORS: errors,
    DATA: dataLines.map((l) => l + '\n').join(''),
    KNOWN: knownLines.map((l) => l + '\n').join(''),
    CATALOGUE: catalogue,
  };
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, name) => (name in vals ? vals[name] : m));
}

/**
 * Data lines of a skeleton, grouped by object type (R-S12 group = a type slot followed by its
 * attribute, reference and containment slots).
 */
export function slotLines(skeleton, inventory) {
  const nsc = formatOf(skeleton, 'skeleton') === NSC_FORMAT; // R-S34: the format is the Skeleton's
  const typesByKey = new Map(inventory.objectTypes.map((t) => [t.key, t]));
  const attrsByKey = new Map(inventory.attributes.map((a) => [a.key, a]));
  const ctFlags = inventory.flags.filter((f) => f.code === 'FL-CONTAINMENT');
  const containmentSelector = (slot) => {
    const f = ctFlags.find((x) => x.key === slot.child && x.container === slot.container);
    if (!f) throw new UsageError('E-USAGE', `no containment flag for ${slot.key} in the inventory`);
    return f.selector;
  };
  const groups = [];
  for (const slot of skeleton.slots) {
    if (slot.kind === 'type' || groups.length === 0) groups.push({ key: slot.key, slots: [] });
    const obj = nsc ? nscDataObject(slot, typesByKey, attrsByKey) : dataObject(slot, typesByKey, attrsByKey, containmentSelector);
    groups[groups.length - 1].slots.push({ key: slot.key, line: dataLine(obj) });
  }
  return groups;
}

/**
 * C-S3. Returns {promptSet, prompts: [{file, text, bytes(Uint8Array)}]}. `previousBytes` (v1.0, `--previous`) is a
 * version-4 SDD of the Skeleton's source whose things the KNOWN THINGS block lists (R-S41); `maxLines` the line limit
 * (R-S12). Throws DomainError (E-CTX-EXTERNAL, E-PROMPT-BUDGET) or UsageError.
 */
export function buildPrompts({ skeletonBytes, inventoryBytes, keys = null, budget = DEFAULT_BUDGET, maxLines = DEFAULT_MAX_LINES, previousBytes = null, template, terms }) {
  if (!Number.isInteger(maxLines) || maxLines < 1) throw new UsageError('E-USAGE', '--max-lines must be a positive integer');
  const skeleton = readJsonLd(skeletonBytes, 'skeleton');
  const inventory = readJsonLd(inventoryBytes, 'inventory');
  if (!Array.isArray(skeleton.slots)) throw new UsageError('E-USAGE', 'skeleton is not a Skeleton');
  if (!Array.isArray(inventory.objectTypes) || !Array.isArray(inventory.attributes) || !Array.isArray(inventory.flags)) {
    throw new UsageError('E-USAGE', 'inventory is not an Inventory');
  }
  if (skeleton.inventorySha256 !== sha256Hex(toU8(inventoryBytes))) {
    throw new UsageError('E-USAGE', 'the skeleton was not built from this inventory (inventorySha256 differs)');
  }
  checkSameSource(skeleton, inventory);
  if (skeleton.termListSha256 !== terms.termsSha256) {
    throw new UsageError('E-USAGE', 'the skeleton cites a different term list (termListSha256 differs)');
  }
  const skeletonSha256 = sha256Hex(toU8(skeletonBytes));

  // R-S41: the previous SDD whose things the prompt lists: version 4 (R-S24), of the Skeleton's source format and, for
  // NSC input, its contractId; else E-USAGE.
  let previous = null;
  let previousSddSha256 = null;
  if (previousBytes !== null && previousBytes !== undefined) {
    previous = readPrevious(previousBytes);
    const format = formatOf(skeleton, 'skeleton');
    if (previous.source.format !== format) {
      // R-S41 (2026-12-13): R-S17's source-format detail.
      throw new UsageError('E-USAGE', `the previous SDD was made from another source format (${previous.source.format}); this input is ${format}`);
    }
    if (format === NSC_FORMAT && previous.source.contractId !== skeleton.source.contractId) {
      // R-S41 (2026-12-13): the contract detail names both contractIds.
      throw new UsageError('E-USAGE', `the previous SDD was made from another contract (${previous.source.contractId}); this input is ${skeleton.source.contractId}`);
    }
    previousSddSha256 = sha256Hex(toU8(previousBytes));
  }
  const knownLines = previous ? knownThingLines(previous) : [];

  let groups = slotLines(skeleton, inventory);
  if (keys !== null) {
    if (!Array.isArray(keys) || keys.length === 0 || !keys.every((k) => typeof k === 'string')) {
      throw new UsageError('E-USAGE', '--keys must be a non-empty JSON array of slot keys');
    }
    const all = new Set(groups.flatMap((g) => g.slots.map((s) => s.key)));
    const unknown = keys.filter((k) => !all.has(k));
    if (unknown.length) throw new UsageError('E-USAGE', `--keys names keys that are not slots: ${unknown.join(', ')}`);
    const want = new Set(keys);
    groups = groups
      .map((g) => ({ key: g.key, slots: g.slots.filter((s) => want.has(s.key)) }))
      .filter((g) => g.slots.length > 0);
  }

  const catalogue = catalogueText(terms);
  const base = { skeletonSha256, termsSha256: terms.termsSha256, previous: previousSddSha256, errors: '', knownLines, catalogue };
  // R-S12: size = byte length of the prompt rendered with label 1/1 and round 1 (its KNOWN THINGS block included). DATA
  // is a plain concatenation, so a batch's size is the empty-DATA size plus its lines' bytes (+1 LF each).
  const emptySize = utf8Length(renderPrompt(template, { ...base, batch: '1/1', round: 1, dataLines: [] }));
  if (emptySize > budget) {
    throw new DomainError('E-PROMPT-BUDGET', { key: null, field: null, value: String(budget), rule: 'R-S12' });
  }
  const groupBytes = (g) => g.slots.reduce((n, s) => n + utf8Length(s.line) + 1, 0);

  // Greedy fill with whole groups: a group joins the current batch only if the batch stays within the budget and the
  // line limit. A group over either limit alone forms its own batch (never split), with W-PROMPT-OVERSIZE, then
  // W-PROMPT-LINES, in group order.
  const batches = [];
  const warnings = [];
  let cur = null;
  for (const g of groups) {
    const gb = groupBytes(g);
    const gl = g.slots.length;
    const overBytes = emptySize + gb > budget;
    const overLines = gl > maxLines;
    if (overBytes || overLines) {
      if (cur) { batches.push(cur); cur = null; }
      batches.push({ groups: [g], size: emptySize + gb, lines: gl });
      if (overBytes) warnings.push({ code: 'W-PROMPT-OVERSIZE', key: g.key, bytes: emptySize + gb, budget });
      if (overLines) warnings.push({ code: 'W-PROMPT-LINES', key: g.key, lines: gl, maxLines });
      continue;
    }
    if (cur && cur.size + gb <= budget && cur.lines + gl <= maxLines) {
      cur.groups.push(g);
      cur.size += gb;
      cur.lines += gl;
    } else {
      if (cur) batches.push(cur);
      cur = { groups: [g], size: emptySize + gb, lines: gl };
    }
  }
  if (cur) batches.push(cur);

  const n = batches.length;
  const prompts = batches.map((b, i) => {
    const label = `${i + 1}/${n}`;
    const dataLines = b.groups.flatMap((g) => g.slots.map((s) => s.line));
    const text = renderPrompt(template, { ...base, batch: label, round: 1, dataLines });
    const bytes = utf8(text);
    return { file: `prompt-${i + 1}-of-${n}.txt`, batch: label, text, bytes, lines: dataLines.length, sha256: sha256Hex(bytes) };
  });

  const promptSet = {
    '@context': CONTEXT_IRI,
    '@type': 'PromptSet',
    skeletonSha256,
    previousSddSha256,
    round: 1,
    budget,
    maxLines,
    prompts: prompts.map((p) => ({ batch: p.batch, file: p.file, bytes: p.bytes.length, lines: p.lines, sha256: p.sha256 })),
    warnings,
  };
  return { promptSet, prompts };
}
