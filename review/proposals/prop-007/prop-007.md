# prop-007 (draft): SDD reads the Normalized Source Contract

| | |
|---|---|
| **From** | SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar) |
| **For** | The registrar, for direction. Then, once directed, the NSC and NSC-GEN teams for the requests in §8 |
| **Builds on** | ADR-010 and prop-005 revision 2 (A1: "SDD's input is a normalized schema"; N1–N9, K1–K4) |
| **Baselines read** | SDD `main` at `8e83ae4` (spec v0.6, v1.1.0) and branch `m3-project-mode` at `2f15005` (spec v0.7, project mode). NSC validator spec v0.3 and its v0.3.2 build edition, schema `1.0-draft.3` (`Skreen5hot/nsc` at `ecbec9c`; NSC-GEN vendors it at `44494fb`). NSC-GEN spec v0.3.3, as built (`Skreen5hot/cism2nsc` at `2f60196`) |
| **Status** | **Draft 2**, 2026-12-05. A review of Draft 1 supported the direction, including Q3, Q4, Q6 and Q7, and found seven gaps that needed explicit rules and two claims that needed correcting. This draft closes them (§12). The registrar checked Draft 2 and approved it for merging into the record on 2026-12-05, then **accepted every answer in §9 as recommended** the same day (ADR-011). Request R1 was sent. Nothing is implemented |

## 0. In one paragraph

ADR-010 already says SDD's input is a normalized schema from a normalizer, and that the Jira Assets reader is a
stopgap until one exists. The Normalized Source Contract (NSC) is that normalized schema. It has a JSON Schema, a
built validator, and a built producer (NSC-GEN, which turns any CSV or JSON file into a contract through BIBSS). The
NSC validator spec already lists SDD as a consumer and says what SDD admits. This proposal makes C-S1 read an NSC
into the same Inventory SDD uses today. Everything after the Inventory (skeleton, prompt, check, repair, accept)
stays as it is, apart from key patterns, the value table and the rerun rule. The SDD format moves to `sddVersion` 3.
The Jira reader stays beside it, with its own key and source rules, until a Jira-to-NSC producer exists. It is then
retired by the registrar's decision, as prop-005 §1 already plans.

## 1. Why NSC fits SDD

| SDD commitment | What NSC already says |
|---|---|
| ADR-010 A1, O1: the normalizer owns structure, source identities and datatypes; SDD owns meaning | NSC owns structure, identity, cardinality, absence, locators and kinds. NSC-GEN "decides nothing about meaning" and leaves "mapping to an ontology" out of scope (NSC-GEN §1) |
| ADR-010 O2: keys are the normalizer's; SDD uses them verbatim | Every artifact, collection, entity and attribute has a `stableId`, unique across the contract (NSC-VAL FR-101) |
| ADR-001: record and referent are two individuals | "An NSC identifier names a **record**, not the thing the record is about. Whether two records concern the same real-world entity is decided downstream" in the SDD (NSC-VAL v0.3.2 §13.7, v0.3 Annex B.7) |
| ADR-003: missing, explicit null and empty string are kept apart; absence asserts nothing | Every attribute has an absence policy for `missing`, `null`, `emptyString` and `emptyArray` |
| A3: RML joins the SDD to the normalized schema by key and needs locators | Every collection and attribute has a locator (`rows`, `column`, `jsonpath`, …) |
| ADR-004, ADR-007.2: offline, pure, browser and Node | The validator and NSC-GEN are pure ES modules with no network or file access, run in the browser and on Node 20+ |
| ADR-004: the prompt carries only what the tool chooses to send | SDD sends the LLM only the DATA fields of §4.6. An NSC can hold values (an `enum` constraint, a `lookup` table, normalization arguments); none of them is a DATA field, so none reaches a prompt |
| Admission | NSC-VAL v0.3 §1.3: "Semantic Data Dictionary service: `assessment: completed`, `valid: true`, `levelReached: 2`. Unresolved contracts are admitted." The v0.3.2 build edition does not repeat the consumer table (Q12) |

## 2. Review: where SDD depends on Jira today

The core is cleanly layered: one reader (C-S1) produces an Inventory, and C-S2 to C-S6 work only on the Inventory and
skeleton. The Jira coupling is concentrated in these places.

| Where | Jira-specific today | Change under this proposal |
|---|---|---|
| C-S1, R-S3 | Validates against the vendored Atlassian schema; E-SRC-REF-TARGET, -MAP-TYPE, -MAP-ATTR, -DUP-* | A second reader: NSC admission by the vendored NSC validator (§4.1) |
| R-S2 | Mints `ot:`, `at:`, `ct:` keys from names or external ids | Kept for Jira input. NSC ids are used verbatim for NSC input (§4.3) |
| R-S4 | `children` → `parent`; nested selectors → containment; FL-INHERITED-USE | Kept for Jira input. For NSC input, containment comes from `reference` attributes marked `contained` (§4.2). NSC has no type hierarchy (gap G3) |
| R-S9 | The 13 Jira types fix the XSD datatype | Kept for Jira input. NSC `value.kind` fixes it for NSC input (§4.4) |
| R-S11 | DATA lines carry `jiraType`, `parent`, `selectors` | NSC fields for NSC input (§4.6) |
| R-S19 | FL-INHERITED-USE, FL-SELECT-VALUES-UNKNOWN, FL-UNMAPPED-TYPE | NSC-derived flags for NSC input (§4.7) |
| `sdd-v2.schema.json` | `source.format` is the constant `jira-assets-import/2021_09_15`; key patterns `ot:`/`at:`/`ct:`; `jiraType`; the datatype enum | `sdd-v3.schema.json`, with rules conditional on `source.format` (§5) |
| `inventory-v1.schema.json` | `type` is a Jira type; `externalId`, `selectors`, `identity`, `label` | `inventory-v2`, conditional on `source.format` (§5) |
| Operator page | "Open schema" takes a Jira Assets JSON | Also takes an NSC; shows the contract's findings (§6) |
| Fixtures, G1 | Synthetic Jira schemas | Add synthetic NSCs and a generator G2 (§7) |

**Unchanged:** the term list and its pin (ADR-005, ADR-009); R-S5 to R-S8 (categories, coverage, terms, domain and
range); R-S10, R-S12 to R-S14, R-S18, R-S20 to R-S23; C-S3's batching; C-S5; acceptance (C-S6), apart from the merge
rule and the identity snapshot of §4.8; the operator's relay and decision screens. Jira input keeps every rule it has
today.

## 3. NSC against what SDD asked of a normalizer (prop-005 §1)

"Format" says whether the NSC schema can carry it. "NSC-GEN" says whether NSC-GEN v0.3.3, the only producer today,
fills it.

| # | SDD needs | NSC member | Format | NSC-GEN |
|---|---|---|---|---|
| N1 | A key for every element | `id` on entities and attributes | Yes | Yes: `ent:` and `att:` plus the encoded CISM path (FR-21, FR-22) |
| N2 | The source system's own identifiers | `attribute.source.sourceId`, `sourceType` | **Partly:** attributes only. An entity has no field for a source type's own identifier, such as a Jira object type's external id (gap G5) | No (instance data has none) |
| N3 | Types with name, description and parent | `entities[]`: `name`, `description` | Partly: **no parent** (G3) | One entity, named `row` (CSV) or `record` (JSON) unless the caller sets `entityName`; no description |
| N4 | Attributes with owner, name, description, datatype | `attributes[]` under their entity; `value.kind`, `format`, `cardinality` | Yes, as a kind, not an XSD type (§4.4) | Yes; kinds `string`, `integer`, `decimal`, `boolean`, `object` only; no description (FR-33) |
| N5 | References with their target | `value.kind: reference`, `targetEntity`, `containment: referenced` | Yes | No (out of scope: "several entities", NSC-GEN §14) |
| N6 | Identity parts and the label | `identity` (`strategy`, `components`), `display.attribute` | Yes | `provisional` by default, `direct` with `--key`; no `display` |
| N7 | Nesting as candidate containment | `containment: contained` on a reference | Yes | No: nested objects are flattened into dotted attributes; lists of objects become kind `object` |
| N8 | Known ambiguities, flagged | The validator's readiness blockers and advisories; producer extensions | Yes, through the validator report (§4.7) | `extensions["nsc-gen:generation"]`: `omitted`, `multiline`, `sampling` |
| N9 | Locators | `locator` on collections and attributes | Yes | Yes |

| # | Key property | NSC |
|---|---|---|
| K1 | Source-scoped | **Gap G1.** Ids are unique within a contract, but they are not scoped to a source: two unrelated CSV files with a `Team ID` column both give `att:#/Team%20ID`. The scope comes from the contract's `contractId` (R-N8). NSC-GEN's default `contractId` is `nsc:gen:` plus the first 16 hex characters of the file's SHA-256, which changes with every new extract |
| K2 | Deterministic | Yes. NSC-GEN derives ids from the record path and column names, with no counter |
| K3 | Unique, collisions are errors | Yes. FR-101 rejects a repeated id |
| K4 | Stable across revisions | Yes for NSC-GEN while a column or path keeps its name. A renamed column is a removal plus an addition, as K4 requires |

**What this means in practice.** The NSC format meets almost everything SDD asked for. NSC-GEN's output is
deliberately narrow: one entity with structural names and no descriptions. An SDD built from it has one type slot
and one attribute slot per column or field, and the LLM proposes from names and kinds alone. That is a useful
dictionary for a spreadsheet or an API response. Multi-type dictionaries such as today's Jira ones need a producer
of declared, multi-entity contracts (§8, R3).

## 4. Proposed design

### 4.1 Input and admission

- **R-N1.** C-S1 accepts an NSC: a JSON document whose `kind` is `normalized-source-contract` and whose
  `contractVersion` is `1.0`. Anything else that is not a Jira Assets import schema is E-USAGE.
- **R-N2.** SDD vendors the NSC validator at a pinned commit (A5), the same one NSC-GEN vendors, so that both
  agree on what is admissible. C-S1 runs it and admits the contract only when the report has
  `assessment: "completed"`, `valid: true` and `levelReached: 2` (NSC-VAL v0.3 §1.3). Readiness is not required.
- **R-N3.** A contract that is not admitted yields an Inventory with errors (exit 1, as R-S3), one
  `E-SRC-NSC-INVALID` per validator diagnostic of class `validity` or `fault`, in the report's order, carrying its
  `code` and `path`. C-S2 refuses it (E-SKEL-ERRORED), as today.
- **R-N4.** The Inventory's `source` records, for NSC input:

  | Member | Value |
  |---|---|
  | `format` | `nsc/1.0` |
  | `sha256` | SHA-256 of the bytes as read |
  | `contractId` | The contract's `contractId` (required by the NSC schema) |
  | `contractSha256` | The validator report's `computedSha256`, which is present whenever Level 2 runs (NSC-VAL §6.5). The contract's own `provenance.contractSha256` is optional and is not copied; when it is absent the validator reports NSC-A01, which §4.7 keeps |
  | `system` | `source.system` (required) |
  | `generator` | `provenance.generator` (required) |
  | `generatorVersion` | `provenance.generatorVersion`, or `null` when the contract has none |
  | `readiness` | The report's `readiness.status`: `ready` or `blocked` |

- **R-N4a.** The Inventory also keeps the report's readiness blockers and advisories (§4.7). They are shown to the
  person and never block semantic review.
- NSC is plain JSON, not JSON-LD, so R-S16 does not apply to it, as it does not apply to a Jira schema today.

### 4.2 Slots from a contract

| NSC element | SDD slot | Slot key | Fields carried into the Inventory |
|---|---|---|---|
| Entity | `type` | Entity `id` | `name`, `description`, `collections` (below), `identity`, `display` |
| Attribute of a scalar kind | `attribute` | Attribute `id` | `owner` (the entity id), `name`, `description`, `kind`, `format`, `cardinality`, locator |
| Attribute of kind `object` | `attribute`, datatype `null`, flag FL-OPAQUE-VALUE (Q4) | Attribute `id` | As above |
| Attribute of kind `reference`, `containment: referenced` | `reference` | Attribute `id` | As above, plus `target` (`targetEntity`) |
| Attribute of kind `reference`, `containment: contained` | `containment`: child is `targetEntity`, container is the owner | Attribute `id` | As above |

Keying containment by the reference attribute, not by the child type, lifts registrar Decision C's limitation: a
type contained under two containers has two slots, one per reference.

**An entity's collections (R-N6a).** An entity may be the target of several collections (NSC FR-106 requires at least
one), and a contract may list no source artifact at all (valid, with readiness blocker NSC-X04). So an entity carries
a list, never a single collection:

- `collections` holds one entry per collection whose `entity` is this entity, ordered by collection `id` in
  JavaScript string order.
- Each entry is `{id, language, expression, artifact}`. `language` and `expression` are the collection locator's.
- `artifact` is the collection's **bound artifact** as NSC-VAL §8.1 defines it (the artifact it names; else the
  only artifact when the source lists exactly one; else none). It is `{id, name, mediaType}` with `name` and
  `mediaType` `null` when the artifact lacks them, or `null` when there is no bound artifact.

### 4.3 Keys

- **R-N5.** For NSC input, slot keys are the NSC ids, verbatim (O2). SDD mints no key. The slot kind comes from the
  table in §4.2, never from the key's prefix.
- **R-N5a.** **Key rules depend on `source.format`.** For Jira input, R-S2 and its key patterns (`ot:`, `at:`,
  `ct:`, RFC 6901 escaping, spaces kept) stay exactly as today. For NSC input, keys follow NSC's `stableId` pattern
  `^[A-Za-z][A-Za-z0-9+.-]*:[^\s]+$`. One pattern cannot serve both: NSC's forbids white space, and 26 of the 52
  mappings in the current full SDD witness have a space in their key (for example `at:Organization/Cost Center`).
- **R-N6.** Keys are scoped by the Inventory's `source.contractId` (K1, gap G1). Two SDDs with the same key but
  different `contractId`s are about different sources.
- V-S2 changes for NSC input: the key set equals the contract's entity and attribute ids, one slot per id. For Jira
  input it is unchanged.

### 4.4 Datatype (replaces R-S9's table for NSC input)

The datatype stays a fixed function of the source, never the LLM's choice (O1). For an NSC, the source is
`value.kind`.

| NSC kind | `datatype` | Note |
|---|---|---|
| `string` | `xsd:string` | |
| `integer` | `xsd:integer` | |
| `decimal` | `xsd:decimal` | New to SDD. BIBSS's `number` becomes NSC `decimal` |
| `boolean` | `xsd:boolean` | |
| `uri` | `xsd:anyURI` | |
| `date`, `datetime`, `time` | **Pending** (Q5): `xsd:date`, `xsd:dateTime`, `xsd:time` once NSC confirms their lexical forms | Until then, datatype `null` and flag FL-DATATYPE-PENDING. The validator gives no lexical guarantee today (gap G4). NSC-GEN emits none of these kinds (it detects no dates, P1) |
| `binary` | `null`, flag FL-OPAQUE-VALUE (Q5) | Kept opaque: NSC states no encoding |
| `object` | `null`, flag FL-OPAQUE-VALUE (Q4) | A structured value carried whole |
| `reference` | none: a reference or containment slot | |

`format`, when present, is carried into the DATA line for the LLM to read, and does not change the datatype.

### 4.5 Absence and null-equivalents

- `absenceKinds` gains `empty_array`: `["missing", "explicit_null", "empty_string", "empty_array", "indistinguishable"]`.
  NSC distinguishes all four forms, so `indistinguishable` stays only for Jira input.
- The absence *actions* (`no-observation`, `no-value`, …) say how an executor treats an absent value. They are
  NSC's and RML's, and SDD does not restate them.
- `nullEquivalents` stays a human decision recorded in the SDD (ADR-003 rule 4), unchanged (Q8).
- **Where they apply (proposed, for RML to confirm).** RML applies an attribute's `nullEquivalents` to each value
  after the attribute's NSC normalization operations, and before cardinality is checked. A value equal to a listed
  null-equivalent is then treated as an explicit null under the attribute's absence policy. Applying them after
  normalization means `" N/A "` and `"N/A"` match the same entry once a CSV value is trimmed.

### 4.6 Prompt DATA lines for NSC input (R-S11)

| Slot | Fields, in order |
|---|---|
| type | `{key, kind, name, description, collections, identity}` |
| attribute | `{key, kind, name, description, owner, valueKind, format, cardinality}` |
| reference | `{key, kind, name, description, owner, target, cardinality}` |
| containment | `{key, kind, name, child, container}` |

- `collections` in a DATA line is the list of §4.2 reduced to `{artifact, expression}`, where `artifact` is the
  bound artifact's `name` or `null`. With NSC-GEN's structural entity names, the file name and the collection's
  path are the LLM's best clue to what a record is.
- Absent optional members are written as `null`, so every line of a kind has the same fields.
- **Nothing else from the contract is sent.** In particular no `enum` values, `lookup` tables, normalization
  arguments, evidence or validator findings (Q9).
- The template, placeholder, batching and containment rules of R-S11 and R-S12 are unchanged.

### 4.7 Flags (R-S19, for NSC input)

| Flag | Raised for | Source |
|---|---|---|
| FL-CONTAINMENT | Each `contained` reference | §4.2 |
| FL-NO-LABEL | An entity with no `display` | As today |
| FL-NSC-FINDING | Each validator diagnostic of class `readiness` or `advisory`, with its `code` and `path`. `key` is the slot whose entity or attribute contains `path` (the deepest one), else `null` | The validator report. Covers, for example, NSC-A05 (provisional identity), NSC-X04 (no bound artifact), NSC-A04 and NSC-X06 (normalization inconsistent with the kind) and NSC-A01 (no recorded digest) |
| FL-OMITTED | Members the producer left out, with their node ids (`key: null`) | `nsc-gen:generation.omitted`, when present |
| FL-MULTILINE | A string attribute with multi-line values, with the count | `nsc-gen:generation.multiline`, when present |
| FL-OPAQUE-VALUE | An attribute of kind `object` or `binary` | §4.4 |
| FL-DATATYPE-PENDING | An attribute of kind `date`, `datetime` or `time`, until Q5 is settled | §4.4 |
| FL-SAMPLED | The contract's evidence comes from a sample (`key: null`) | `nsc-gen:generation.sampling.applied` |
| FL-SOURCE-CHANGED | A rerun on a contract with another `contractId` (C-S7 only) | §4.8 |
| FL-IDENTITY-CHANGED | A rerun where an entity's identity or display differs from the SDD's snapshot, with `previous` and `current` (C-S7 only) | §4.8 |

Flags never block, as today. The Inventory's `source.readiness` says whether the contract is ready for execution;
the page shows it, and the findings in words, beside the review (§6). Extension members are read only from a
producer SDD knows (`nsc-gen`); others are ignored, as NSC requires of core processors.

### 4.8 Item hash, identity snapshot and rerun (R-S1, R-S17)

An NSC-GEN contract changes on every new extract even when nothing about its structure did: `evidence` counts,
`contractId` (by default), the artifact's `name` and `sha256`, and `provenance.generatedAt` all move. Hashing whole
elements would reopen every mapping on every rerun.

- **R-N7. The projection.** For NSC input, an item hash is computed over a fixed projection of the element:
  - an **attribute** (of any kind, references and containment included): `owner` (the id of the entity that holds
    it), `id`, `name`, `description`, `source.locator`, `source.sourceType`, `source.sourceId`, `value`,
    `normalization`, `constraints`, `absence`. Not `evidence` or `discoveryStatus`. `owner` is included so that an
    attribute moved to another entity is `changed`, even when both entities are carried.
  - an **entity**: `id`, `name`, `description`, and its `collections` from §4.2 with each `artifact` reduced to its
    `id` and `mediaType`. So a new collection, a changed locator or a changed artifact binding reopens the type; a new
    file name or file hash does not. Not `attributes`, which are items in their own right, and not `identity` or
    `display` (Q6, R-N9).
  - Members absent from the element are absent from the projection.
- **R-N7a. Canonical bytes.** The item hash is the SHA-256 of the RFC 8785 (JCS) canonical form of the projection,
  computed with the vendored validator's canonicalizer (NSC-VAL §6.5). JCS orders members recursively, inside
  `value`, `absence`, `constraints` and each normalization operation, so reordering a contract's members (which
  leaves its digest unchanged, NSC-VAL §6.4) never changes an item hash. Jira input keeps R-S1's item hash.
- **R-N8. Same source.** Carrying needs the same logical source. If the previous SDD's `source.contractId` differs
  from the new contract's, C-S7 marks nothing `unchanged`, raises FL-SOURCE-CHANGED, and C-S6 carries nothing, as
  for a term-list change. An equal `contractId` is necessary but never sufficient: every other carry rule still
  applies. `contractId` is the **stable scope of a logical source across its extracts**: whoever produces the
  contract keeps it the same for every extract of the same source, and changes it for a different source. A
  stable `contractId` is therefore needed for useful reruns (Q7, request R1).
- **R-N9. Identity snapshot.** An SDD from NSC input carries `entities`: one entry per entity of the contract it was
  built from, mapped or not, sorted by key, each `{key, identity, display}` (`display` is `null` when absent). This is
  metadata about the source, outside `mappings`, so R-S17's byte-identical carry of mappings does not apply to it.
  C-S6 writes it afresh from the current Inventory on every act, rerun or not. C-S7 compares the previous SDD's
  snapshot with the current Inventory and raises FL-IDENTITY-CHANGED for each entity whose identity or display
  differs, with both values. The change alone reopens nothing (Q6); each attribute still follows its own carry rule.
- v0.7's rules R1 to R6 apply unchanged. A previous SDD from Jira input is refused with E-USAGE (R5): nothing is
  carried across the change of format.

## 5. Format changes (`sddVersion` 3)

`sdd-v3.schema.json` and `inventory-v2` branch on `source.format`. Jira input keeps every field and rule of
`sddVersion` 2 under the new version number. NSC input uses the following.

| Artifact | Change for NSC input |
|---|---|
| SDD | `sddVersion: 3`. `source` is `{format: "nsc/1.0", sha256, contractId, contractSha256, system, generator, generatorVersion, readiness, inventorySha256}` (R-N4). Keys follow the `stableId` pattern (R-N5a). Attribute, reference and containment `source` hold `owner`, `name`, `valueKind` and `sourceId` (nullable) instead of `jiraType` and `externalId`; containment `source` names `child`, `container` and the `attribute`. `datatype` adds `xsd:decimal` and, once Q5 is settled, `xsd:date`, `xsd:dateTime` and `xsd:time`, and allows `null`. New top-level `entities` snapshot (R-N9) |
| Both formats | `absenceKinds` gains `empty_array` |
| Inventory | `inventory-v2`: the fields of §4.2, R-N4 and R-N4a, the item hashes of R-N7 |
| Skeleton, proposal | Key patterns branch on format; slot fields unchanged |
| JSON-LD context | `sdd-v2.jsonld`, a new versioned IRI (ADR-006: changing a context is a supersession event) |
| SHACL shapes | `sdd-v3.shacl.ttl` |

R-S24 then reads only `sddVersion` 3. Version-2 SDDs are historical records, as version 1 is now (NG-S11): they are
not carried or migrated. A Jira user's first v2.0 rerun therefore starts from a version-3 SDD made from scratch, or
the registrar directs a one-off conversion of version 2 to version 3 for Jira input, which changes no mapping
(Q1).

## 6. Surfaces

- **CLI:** `sdd parse` and `sdd rerun` detect the input format: an NSC by its `kind`, else the Jira schema. No new
  command.
- **Page:** "Open schema" accepts either. The summary line reads, for example, `1 entity · 4 attributes · 0
  references · 3 flags`, and says whether the contract is ready for execution. A refused contract lists the
  validator's codes in words. An admitted contract's findings (FL-NSC-FINDING) are listed in words beside the
  review, and do not block it.
- **Project mode (M3):** the NSC is placed in `source/` and cited directly, as the Jira stopgap is (O4), with the
  single-file fallback when folder access is unavailable. EPS is asked whether a hand-supplied NSC belongs in
  `normalized/` (Q11).
- **SDD does not run NSC-GEN or BIBSS** (Q3). A person makes the contract with NSC-GEN's page or CLI, saves it, and
  opens it in SDD.

## 7. Verification

The repository's rules hold: witness files are issued only by an independent reference generator, never from
`src/core`, and the frozen oracles are not edited.

**Fixtures.** NSC-GEN's two public, synthetic worked examples (`teams.contract.json`, `jira-search.contract.json`),
vendored with their hashes, plus hand-written synthetic contracts for references, containment, collections and
refusals. Each hand-written contract is checked by the vendored validator.

**Witness sketches** (counts to be confirmed by the reference generator):

| Witness | Input | Expected |
|---|---|---|
| W-CS1-N2 | `teams.contract.json` | Exit 0. 1 type slot `ent:#` with one collection (`rows`, `*`, artifact `teams.csv`), 4 attribute slots (`xsd:integer`, then `xsd:string` ×3). `readiness: ready`. Flags: FL-MULTILINE `att:#/App%20Codes` (2), FL-NO-LABEL `ent:#`, FL-NSC-FINDING `NSC-A05` on `ent:#` |
| W-CS1-Δ14 | `jira-search.contract.json` | Exit 0. 1 type slot, 5 attribute slots; `fields.components` has datatype `null` and FL-OPAQUE-VALUE; FL-OMITTED lists `#/startAt`, `#/total`, `#/issues/[]/fields/resolution` |
| W-CS1-Δ15 | A contract with a repeated attribute id | Exit 1; errors exactly one E-SRC-NSC-INVALID carrying `NSC-R01` |
| W-CS1-Δ16 | A two-entity contract with one `referenced` and one `contained` reference | 1 reference slot, 1 containment slot, each keyed by its attribute id |
| W-CS1-Δ17 | One entity targeted by two collections | Its `collections` lists both, ordered by collection id |
| W-CS1-Δ18 | A contract with no source artifacts | Exit 0; every `artifact` is `null`; `readiness: blocked`; FL-NSC-FINDING `NSC-X04` |
| W-CS1-Δ19 | A contract with no `provenance.contractSha256` and no `generatorVersion` | Exit 0; `contractSha256` is the report's `computedSha256`; `generatorVersion` is `null`; FL-NSC-FINDING `NSC-A01` |
| W-CS1-Δ20 | The full Jira fixture under `sddVersion` 3 | Its keys, including the 26 with spaces, pass the Jira key rule |
| W-CS7-Δ7 | `teams.contract.json` with only evidence counts, `generatedAt`, the artifact's name and hash changed, same `contractId` | Every item `unchanged` |
| W-CS7-Δ8 | The same with another `contractId` | Nothing `unchanged`; FL-SOURCE-CHANGED |
| W-CS7-Δ9 | An NSC with a previous SDD made from Jira input | Exit 2, E-USAGE (R5) |
| W-CS7-Δ10 | A two-entity contract with one attribute moved to the other entity under the same id | That attribute `changed`; both types and every other attribute `unchanged` |
| W-CS7-Δ11 | A contract re-serialized with every object's members in reverse order | Every item `unchanged` |
| W-CS7-Δ12 | A contract whose only change is `identity` (`provisional` → `direct`) | Every item `unchanged`; FL-IDENTITY-CHANGED with `previous` and `current`; C-S6 then writes the new snapshot |

**Properties.** A generator G2 of admissible NSCs: NSC-GEN run over random CSV and JSON, plus random multi-entity
contracts with references, several collections, absent artifacts and absent digests, each checked by the vendored
validator. V-S1 (determinism and Node/browser parity), V-S2 (as amended in §4.3), V-S3, V-S4 (hostile names and
descriptions inside DATA lines), and V-S5 to V-S6 run over G2 as they run over G1. Two properties are added:

- **V-S7 (item-hash invariance).** Reordering a contract's members, or changing only evidence, `generatedAt`, an
  artifact's name or hash, or `discoveryStatus`, changes no item hash. Changing any projected member, an
  attribute's owner included, changes that item's hash.
- **V-S8 (findings kept).** Every readiness or advisory diagnostic of an admitted contract appears as exactly one
  FL-NSC-FINDING.

## 8. Requests to other teams (to send only once the registrar directs)

| # | To | Request | Why |
|---|---|---|---|
| R1 | NSCGEN | Expose `contractId` and `entityName` in the CLI (`--contract-id`, `--entity-name`) and on the page. Both are already library options (§4) | A stable `contractId` gives keys their source scope (G1) and makes reruns carry (R-N8). A meaningful entity name is the LLM's main clue to what a record is |
| R2 | NSCGEN | Later: write contracts into a project's `normalized/` through EPS | Project mode without placing the contract in `source/` |
| R3 | NSC, NSCGEN | Later: a producer of declared, multi-entity contracts, first for Jira Assets import schemas (entities, references, `contained` nesting, identity from `externalIdPart`, `display` from `label`, attribute external ids as `sourceId`, object-type external ids as agreed under R7) | Lets SDD retire its Jira reader with no loss of what SDD maps today |
| R4 | NSC | Gap G3: a way to state a source type hierarchy (core member or a registered extension) | N3; today's FL-INHERITED-USE and the `parent` DATA field |
| R5 | NSC | Gap G4: the lexical forms of `date`, `time` and `datetime` values, and their binding to XSD, as a validator guarantee | Settles the pending rows of §4.4 |
| R6 | NSC | Gap G1: whether the contract should carry a source scope that survives new extracts, apart from `contractId`; otherwise, state in the NSC that `contractId` is that scope | K1, R-N8 |
| R7 | NSC | Gap G5: an entity-level counterpart of `attribute.source.sourceId`, for a source type's own identifier | N2 and ADR-007.3 traceability for Jira object types under R3 |
| R8 | NSC | Confirm that SDD's admission rule of NSC-VAL v0.3 §1.3 still holds, and state it in the current edition | Q12 |
| R9 | RML (when it exists) | Confirm the stage at which null-equivalents apply (§4.5) | Q8 |

## 9. Questions for the registrar

The review of Draft 1 agreed with every recommendation below and refined several. The answers remain the
registrar's.

| # | Question | Recommendation |
|---|---|---|
| Q1 | Is this SDD v2.0 with `sddVersion` 3? | **Yes.** Key patterns, `source.format`, the value table and `absenceKinds` change. Version-2 SDDs are historical (§5), unless a one-off conversion for Jira input is directed |
| Q2 | What happens to the Jira reader? | **Keep both readers**, with format-specific key and source-field rules (R-N5a, §5), until a Jira-to-NSC producer exists (R3). Then retire it by decision, as prop-005 §1 plans |
| Q3 | Should SDD embed NSC-GEN and BIBSS, so a person can open a CSV directly? | **No.** SDD consumes the saved NSC; normalization stays a separate service (O1) |
| Q4 | An attribute of kind `object`: a slot, or left out? | **A slot**, with datatype `null` and FL-OPAQUE-VALUE. Every element of the contract gets a decision (ADR-007.3) |
| Q5 | `binary` and the temporal kinds | **`binary` stays opaque.** Do not freeze the `date`, `datetime` and `time` rows until NSC confirms their lexical forms and XSD binding (R5); until then they take `null` with FL-DATATYPE-PENDING. NSC-GEN emits none of them today |
| Q6 | Should a change of identity reopen a type? | **No.** Identity says which record is which, not what it is about (NSC §13.7). The SDD keeps an identity snapshot (R-N9) so C-S7 can raise FL-IDENTITY-CHANGED. Attribute changes still follow their own carry rules |
| Q7 | Source scope for reruns | **An equal `contractId` is necessary, alongside every other carry check** (R-N8), documented as the logical source's stable scope across extracts. Ask NSC-GEN for R1 and NSC for R6 |
| Q8 | Do null-equivalents move into the contract, as an NSC normalization? | **No**, they stay a person's decision in the SDD (ADR-003 rule 4). The stage at which RML applies them is documented (§4.5) and confirmed with RML (R9) |
| Q9 | Should the prompt carry evidence, such as how often a field is present? | **No.** Evidence counts stay out of prompts; the warnings that matter (FL-NSC-FINDING, FL-SAMPLED, FL-MULTILINE) are shown in the operator view |
| Q10 | Send R1 now? | **Yes**, through the registrar's direction. It is small and helps the first use. R2 to R9 after this proposal is directed |
| Q11 | Project mode before a producer writes `normalized/` | **Cite the NSC in `source/` directly**, as the stopgap does, with the single-file fallback when folder access is unavailable. Ask EPS about hand-supplied `normalized/` artifacts |
| Q12 | SDD's admission rule is stated only in NSC-VAL v0.3, not in the v0.3.2 build edition | **Obtain and pin NSC's confirmation** (R8). Keep admission at completed, valid, Level 2, without requiring readiness |

## 10. Plan, once directed

| Step | Content | Done when |
|---|---|---|
| N-1 | Spec v0.8 (service and operator) and ADR-011 from the answers to §9 | Registrar-approved |
| N-2 | Vendor the NSC validator; C-S1's NSC reader; `inventory-v2`, `sdd-v3`, context and shapes | W-CS1-N2 and Δ14 to Δ20 pass under the independent judge |
| N-3 | C-S7 and C-S6 for NSC input (R-N7 to R-N9) | W-CS7-Δ7 to Δ12 pass; V-S5, V-S7 and V-S8 over G2 |
| N-4 | Operator page | The browser harness covers opening, refusing, showing findings and rerunning an NSC |
| N-5 | Pilot on a real contract inside the enterprise, reported in general terms only | Registrar's acceptance |
| N-6 | After R3 ships: retire the Jira reader | Registrar's decision |

## 11. Risks

- **Thin input.** From NSC-GEN, the LLM sees column names, kinds and a file name, with no descriptions. Proposals
  will be weaker than from a described Jira schema. The checks still catch category errors, and the person still
  decides, but a person will reject more. A person can name the entity (R1) and, later, add descriptions to the
  contract.
- **Provisional identity.** Most instance data has no declared key. SDD can map such records, but RML cannot give
  them identifiers that survive a new extract. FL-NSC-FINDING (NSC-A05) makes this visible; it does not block.
- **Sampled contracts.** A contract built from a sample may miss rare fields. FL-SAMPLED says so; NSC-GEN samples
  nothing unless asked.
- **Unstable `contractId`.** With NSC-GEN's default, every new extract is a new source and nothing carries (R-N8),
  until R1 lets a person set a stable one.
- **Two input formats** for a while (Q2) mean two readers and format-conditional schemas to test. They meet at the
  Inventory; only the reader, the key rule, the value table, the item hash and the flags differ.

## 12. Changes from Draft 1

| # | Review finding | Resolution |
|---|---|---|
| 1 | The attribute hash omitted its owner, so an attribute moved between two carried entities kept its hash | `owner` is in every attribute projection, references and containment included (R-N7); W-CS7-Δ10, V-S7 |
| 2 | FL-IDENTITY-CHANGED had nothing to compare: the SDD stored neither identity nor display | The SDD keeps an `entities` snapshot outside `mappings`, rewritten by every C-S6 act (R-N9); W-CS7-Δ12 |
| 3 | One key pattern for both formats would reject 26 of the 52 keys in the full Jira witness | Key rules depend on `source.format` (R-N5a, §5); W-CS1-Δ20 |
| 4 | An entity may have several collections, and a contract may have no artifacts | An ordered `collections` list with a nullable bound artifact, defined for the Inventory, DATA lines and item hashes (R-N6a, §4.6, R-N7); W-CS1-Δ17, Δ18 |
| 5 | Fixing the projection's outer order does not order nested members | Item hashes use JCS over the projection (R-N7a); W-CS7-Δ11 |
| 6 | `provenance.contractSha256` is optional | `contractSha256` is the report's `computedSha256`; `generatorVersion` is nullable (R-N4); W-CS1-Δ19 |
| 7 | Admitted contracts lost their readiness findings | `readiness` is recorded and every readiness and advisory diagnostic becomes FL-NSC-FINDING (R-N4a, §4.7); V-S8 |
| — | N2 was overstated | N2 is partly covered: no entity-level source id (gap G5, request R7) |
| — | "An NSC holds no data values" was wrong | Restated: SDD sends only the DATA fields of §4.6; enums, lookups and arguments are never sent (§1, §4.6) |
| — | Decisions | §9 takes the review's refinements of Q1, Q2, Q5, Q7, Q8, Q9, Q11 and Q12, and adds requests R6 to R9 |
