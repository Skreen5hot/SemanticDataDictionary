# Architecture Decision Records

Decisions that shape the SDD Service spec. Each cites the cycle-1 findings it resolves
(`review/register.md`). Status values: **Accepted** (registrar decided), **Proposed** (awaiting the registrar).

---

## ADR-001: Two individuals per source record (record and referent)

**Date:** 2026-10-27 · **Status:** Accepted (registrar)
**Resolves:** SDD-F03, SDD-F09, SDD-F10, SDD-F19 (and frames F01, F17)

**Decision.** Every source record yields at least two individuals, never one:

1. **The record:** an information artifact asserting something. Its provenance belongs here: source system,
   source record identifier, and the times it was created, updated and imported.
2. **The referent:** the entity the record is *about* (a hard drive, a file, a person), typed by the mapping.

The record is *about* the referent. Attribute values are carried by the record's information content, never as
literals inhering in the referent (preserving SDD v2.0's commitment that literals do not inhere in entities).

**Context.** SDD v2.0 claims rows are assertion events but maps the row straight to the asserted process (F03),
and its own example drops the assertion (F09). The format had one `maps_to_class` slot per table, so the
thesis was unimplementable (F10). Provenance was claimed but had nowhere to live (F19).

**Consequences.**
- The SDD format carries **two class slots per object type**: `record_class` and `referent_class`.
- Provenance fields are mapped onto the record individual, not the referent.
- This fits Jira Assets especially well: an Assets object *is* a CMDB record describing a real thing, so the
  record and the referent are separate entities by nature.
- The exact CCO/IAO classes for the record are decided in the spec against the **pinned** ontology artifacts
  (ADR-005) and checked with IRI_Linter (F06).
- **No third individual in v1** (registrar, 2026-10-27). A separate assertion-*process* individual (with an
  agent and a time) is not required. Phase 2 MAY evaluate it, but MUST NOT introduce it without a concrete
  requirement that the record-plus-referent model cannot satisfy, recorded as a new ADR.

---

## ADR-002: First profile is the Jira Assets object schema

**Date:** 2026-10-27 · **Status:** Accepted (registrar)
**Resolves:** SDD-F04

**Decision.** v1 of the service accepts **Jira Service Management Assets import schemas** (object types,
attributes, references, type hierarchy, import mappings). Star and snowflake warehouse schemas are a declared
non-goal for v1 (an `NG-*` entry), and may become a second profile later.

**Consequences.**
- Source concepts: object type → referent class (plus record class, ADR-001); attribute → information content
  about the referent; `referenced_object` attribute → candidate semantic relation (the joins);
  `externalIdPart` / `label` → identifiers and designations.
- **`objectTypes[].children` is type hierarchy, not containment.** It MUST NOT be turned into subclass or
  part-of relations without an explicit mapping decision. Containment evidence comes from import-mapping
  selectors (for example `hardDrives.files`) and is flagged for judgment, never inferred silently.
- Attribute-type coverage is enumerated in the spec and **confirmed against Atlassian's published import-schema
  documentation** before it is treated as complete.
  **Correction (Phase 1, 2026-10-27):** the draft list here was wrong. Atlassian's JSON Schema (`2021_09_15`, the
  only published version) defines exactly 13 types: `text, integer, boolean, double, date, time, date_time, url,
  email, textarea, select, ipaddress, referenced_object`. There is no `status` or `user` type. Evidence and hash:
  [`SOURCE-FORMAT.md`](SOURCE-FORMAT.md).
- Fixtures are **synthetic**. The enterprise schema is never shared, so the spec's witnesses use a synthetic
  schema that exercises every attribute type and edge case.

---

## ADR-003: One null rule, absence is unasserted

**Date:** 2026-10-27 · **Status:** **Accepted with amendment** (registrar, 2026-10-27)
**Resolves:** SDD-F05, SDD-F17, SDD-F18 (and rejects ariadne coherence-review F-S11-1)

**Rule (R-NULL), as proposed.** When a source record has no value for an attribute (the attribute is absent, empty,
or a reference is unset), the mapping generates **no assertion about the referent** for that attribute:

1. **Nothing is instantiated about the world.** No placeholder individual, no `information_gap` entity, no
   negated claim, no "latent" role. (Resolves F17 and F18: positing anything is itself an assertion.)
2. **The absence is recorded on the record, not the referent.** The record individual MAY list its
   unasserted attributes as provenance ("record R did not state attribute A"). That is a true statement about the
   record, and a downstream user can tell "unknown" apart from "known to be absent".
3. **An explicit null is still absence.** An empty string, `null`, or a placeholder value is never a
   negative assertion. ariadne's F-S11-1 reading is rejected.
4. **Null-equivalent values are declared, never guessed.** A value like `"N/A"` or `"-"` is treated as absence
   only if the SDD lists it as a null-equivalent for that attribute. Otherwise it is an ordinary value.
5. **Negation needs an explicit mapping.** A claim that something does *not* hold (for example a boolean
   attribute `Encrypted = false`) is produced only when the SDD maps that specific value to a stated
   meaning, and never from absence.

**Why this rule.** It is the only reading consistent with open-world semantics and with ADR-001. Since every
claim has an asserter, "the source said nothing" is a fact about the source, so it belongs on the record.

**Amendment (registrar, 2026-10-27).** Where the source makes them distinguishable, three kinds of absence are
kept apart as **record-level metadata**:

| Kind | Source shape (example) | Recorded on the record as |
|---|---|---|
| **Missing attribute** | the attribute key is not present on the object | `missing` |
| **Explicit null** | the attribute is present with value `null` | `explicit_null` |
| **Empty string** | the attribute is present with value `""` | `empty_string` |

None of the three ever becomes an ontological assertion about the referent. Where the source cannot distinguish
them (for example, an export that renders all three identically), the record states that the kind is
indistinguishable rather than guessing. Attribute-specific null-equivalences (rule 4) remain **explicitly
configurable** per attribute in the SDD and are never inferred.

---

## ADR-004: The LLM proposes through an air gap; the human accepts; the tool checks

**Date:** 2026-10-27 · **Status:** Accepted (registrar)
**Resolves:** frames the service's experience level (P11 applies)

**Decision.** The service has **no integrated LLM** and makes **no network calls**. The ontological mapping is
proposed by the enterprise LLM through a manual relay:

1. The tool **generates a prompt**: the structural skeleton (from the schema), the pinned list of permitted
   BFO/CCO terms, the required output format, and the mapping rules (ADR-001 to ADR-003).
   **Amended 2026-10-27 (registrar Decision A, cycle 2):** the output format has two forms with different roles.
   (a) The **authoritative validation schema** is a pinned, versioned JSON Schema (`schemas/proposal-v1.schema.json`)
   that the deterministic checker MUST apply (SDD R-S13). (b) The **prompt** carries a concise, unambiguous output
   contract (the fields required for each kind) and a representative example; it need not reproduce the schema text.
   Leaving the schema text out of the prompt MUST NOT weaken validation or change the accepted output contract:
   whatever the prompt says, the checker enforces the schema.
2. The user **pastes the prompt into the secure enterprise LLM**, then **pastes the LLM's output back** into the tool.
3. The tool **checks the output deterministically**: format, full coverage (every object type, attribute and
   reference mapped exactly once), only permitted terms, BFO category checks, and the mapping rules. Every error
   names the item and the rule it breaks.
4. On errors, the tool **generates a repair prompt** listing the errors, and the relay repeats.
   **Amended 2026-10-28 (registrar Decision A, prop-002 review; SDD-F63):** the repair prompt lists every error *and*
   resends the batch's DATA lines, asking for the complete corrected mapping set (SDD R-S22, as merged in v0.2). Only
   the errors are new; resending the batch keeps one validated report per batch and makes acceptance unambiguous.
5. The **human accepts or rejects each mapping** explicitly. Only accepted mappings enter the final SDD, which
   records who accepted what and when.

**Consequences.**
- **Edge-canonical end to end.** The tool is an offline single HTML page plus a Node CLI that run the same core.
  The enterprise schema never leaves the user's machine except through the user's own paste into the enterprise LLM.
- **Pasted LLM output is untrusted data,** never instructions. The same applies to schema text placed in the
  prompt: Jira descriptions can contain text that steers the LLM, and the checks, not the LLM's compliance, are
  the guarantee.
- **The relay loop is an interaction over time,** so the spec needs a companion experience document (method
  §4A) with promises and adversarial scenes. Examples: "nothing is accepted without an explicit human act";
  "a hostile or malformed paste never corrupts accepted work"; "the tool never transmits".
- **Determinism boundary:** everything except the LLM is deterministic and tested exactly. The LLM's output is
  declared non-deterministic, and every acceptance property is stated on what the tool *does* with it.
- **Validity is not correctness** (registrar clarification, 2026-10-27). The tool's checks establish only
  *structural and logical validity*: well-formed, complete coverage, permitted terms, no BFO category errors,
  rules satisfied. They do **not** establish that a mapping *means the right thing*. The tool MUST NOT present a
  passing check as semantic approval. **Human acceptance is the final authority on meaning**, and the SDD records
  both separately: "validated" (by the tool) and "accepted" (by a named human).

---

## ADR-005: Permitted terms come from Ontology-Template's pinned artifacts

**Date:** 2026-10-27 · **Status:** Accepted (registrar)
**Resolves:** SDD-F06 (and SDD-F13's "pinned relation" requirement)

**Decision.** The permitted BFO/CCO term list is **derived from the actual pinned ontology artifacts vendored in
`Skreen5hot/Ontology-Template`**. No release is selected independently, and none newer than those pins is used.

**Consequences.**
- The derivation is a deterministic, offline extraction from those artifacts. The resulting term list records:
  ontology names and versions, the Ontology-Template **source commit**, and the **sha256 of every artifact** read.
  Anyone can regenerate the list and get identical bytes.
- Prompts, checks and the SDD itself cite the term-list hash, so a mapping environment is reproducible.
- Upgrading ontologies means re-pinning in Ontology-Template first, then regenerating the term list. That is a
  supersession event for every accepted SDD that cites the old hash.

---

## ADR-006: JSON-LD is the canonical representation

**Date:** 2026-10-27 · **Status:** Accepted (registrar)

**Decision.** The SDD and every inter-component contract (inventory, skeleton, proposal, check report, accepted
SDD) are **JSON-LD**, with a **fixed, versioned, locally resolvable `@context`** shipped with the tool.

**Consequences.**
- **No external context fetching.** A document whose `@context` is a remote URL that is not one of the tool's own
  local contexts is rejected. Contexts are resolved from the bundled copy only, keeping the system edge-canonical.
- Each artifact is checkable deterministically twice: **JSON Schema** (shape) and **SHACL** (graph constraints,
  aligned with Ontology-Template's shapes where applicable).
- Contexts carry a version in their identifier. Changing a context is a supersession event (method P10).

---

## ADR-008: CCO class hierarchy derived from the same pin (Option B), pending Ontology-Template

**Date:** 2026-10-27 · **Status:** Accepted (registrar)
**Resolves:** the Phase 1 blocking question (BFO category checks need CCO ancestry). Enables mechanical checks for
SDD-F11, SDD-F13, SDD-F14.

**Decision.** SDD derives CCO's named class hierarchy itself, from the **same pinned file** Ontology-Template pins
(CCO `v2.0-2024-11-06` @ `510dad76…`, sha256 `e609db27…`), vendored in `vendor/cco-upstream/`. The expected digest
is read from Ontology-Template's CCO register, so the derivation cannot drift from the pin. In parallel, request
`SDD-OT-2026-10-27-cco-class-hierarchy-register` asks Ontology-Template to ship the same information. **SDD does
not wait** for the answer.

**Consequences.**
- `tools/turtle-subclass.mjs` (zero dependencies) reads named `rdfs:subClassOf` edges. It was validated against
  rdflib 7.1.1 (`tools/verify-hierarchy.py`): an exact match, 1,421 CCO + 35 BFO edges.
- Every class in `ontology/term-list.json` carries `superclasses` and `bfo_ancestors`. All 1,421 classes reach BFO.
- Anonymous superclass expressions (111 in CCO) are counted and dropped. Category checks use named ancestry only,
  which is a declared limit.
- **Retirement:** when Ontology-Template ships its register, compare the two derivations, then delete
  `vendor/cco-upstream/` and rebuild from Ontology-Template alone. Until then this is a **second derivation path**
  from the same pin, recorded here as a known deviation from ADR-005's single-source intent.
- **Partly retired by ADR-009** (2026-11-04): the class hierarchy now comes from Ontology-Template.
  `vendor/cco-upstream/` remains only for object-property domain and range.

---

## ADR-007: v1 boundary: definitions not instances, fixed architecture, traceability, fixed scope

**Date:** 2026-10-27 · **Status:** Accepted (registrar)

**Decision.**

1. **Mapping definitions are not RDF individuals.** An SDD contains *mapping definitions*: for each source object
   type, attribute and reference, which classes and relations its records and referents will be typed with. It
   contains **no instance data**. The RDF individuals (a specific hard drive, its record) are created only by a
   **future materialization service** that applies an accepted SDD to Jira records. That service is outside v1, a
   declared non-goal (`NG-*`), and the SDD's vocabulary MUST keep the two apart (for example, `referent_class`
   names a class to instantiate later and never denotes an individual).
2. **Architecture is fixed:** a shared, pure computation core, JSON-LD contracts (ADR-006), an offline HTML
   interface and a Node CLI over that same core, and **no mandatory infrastructure** (no server, database, queue
   or network).
3. **Source-to-semantic traceability.** The SDD preserves, for every mapping, the original source object type,
   attribute, reference, and identifier definitions (external IDs, names, types), and the explicit mapping
   decision made: who proposed it (which LLM round), its validation result, and who accepted it and when. Every
   semantic statement in the SDD traces back to the source element it came from.
4. **Scope is fixed at the seven agreed capabilities** (C1 parse, C2 skeleton, C3 prompt, C4 check, C5 repair
   prompt, C6 accept, C7 re-run on schema change). Anything else is a non-goal for v1, or needs a new ADR.

---

## ADR-009: Class hierarchy from Ontology-Template's hierarchy registers; re-pin to `7cfdfbf`

**Date:** 2026-11-04 · **Status:** Accepted (registrar)
**Answers:** `OT-SDD-2026-11-03-cco-class-hierarchy-shipped` (`communications/ot/incoming/`), the answer to
`SDD-OT-2026-10-27-cco-class-hierarchy-register`. Partly retires ADR-008.

**Decision.** The term list takes every class's named direct superclasses from Ontology-Template's hierarchy
registers (`vendor/ontology-template/bfo-hierarchy.json`, `cco-hierarchy.json`), each checked against the
`hierarchy_sha256` in Ontology-Template's manifest. The Ontology-Template pin moves from `114f28d` to
`7cfdfbfe5dde13be7a0fd99b52711bdb0cdee3fb`, the commit that ships them. We asked for this register; using it is how
we validate it.

**Comparison (before switching).** For all 1,385 CCO and 36 BFO classes the two derivations give the same named
direct superclasses, and every class gets the same `bfo_ancestors`. `terms_sha256` is unchanged (`a9e01756`). The
counts differ only in scope: ADR-008 parsed every subject in CCO's merged file (36 beyond the register, including
`obo:BFO_0000144`, which Ontology-Template records under `outside_namespace`).

**Consequences.**
- `ontologyTemplateCommit` in every new SDD is `7cfdfbf…`; `shapes/sdd-v2.shacl.ttl` pins it. The 7 SDD witnesses
  and the 3 rerun plans that hash them are re-issued by prop-003's reference generator; their v0.5 bytes are retained
  under `fixtures/witnesses/superseded/v5/` (spec v0.6). Carrying (R-S17) is keyed on `termListSha256`, which is
  unchanged, so SDDs accepted under the old pin still carry on a rerun.
- The registers, BFO extract and disjointness file are byte-identical at both commits; `upstream-sources.yaml`,
  `upstream-extracts.json` and `NOTICE.md` changed only to declare the hierarchies.
- **The pin is not an Ontology-Template release.** Ontology-Template releases nothing until its WP6 ends; `7cfdfbf` is
  on its `main`. The pin is by commit and digest, so it cannot drift. Re-pin to the release that carries it when
  there is one.
- **Still a second derivation path, for domain and range only.** Named `rdfs:domain` and `rdfs:range` (OS-2, R-S8) are
  not in the hierarchy registers, so they are still read from `vendor/cco-upstream/` (CCO) and the BFO extract. A
  request to Ontology-Template asks for them in the same form. When it ships, `vendor/cco-upstream/` is deleted.

## ADR-010: Project mode (SDD v1.2), on the EPS v0.2 contract

**Date:** 2026-11-06 · **Status:** Accepted in direction (registrar); implementation authorized on revision 2 of
prop-005
**Answers:** `EPS-SDD-2026-11-06-m3-proposal-request` (`communications/eps/incoming/`). The proposal is
[`../review/proposals/prop-005/prop-005.md`](../review/proposals/prop-005/prop-005.md).

**Decision.** SDD v1.2 works on project folders kept by the edge-project-store contract (EPS v0.2), as EPS
milestone M3. The registrar approved A1–A5 and O1–O4 of prop-005, and required six targeted revisions, made in its
revision 2 (§12 there):

- **A1–A2:** SDD's input is a normalized schema from the Schema service. Until that exists, a Jira Assets import
  schema in `source/` is read by SDD's stopgap reader. SDD never writes `normalized/`. Build order: SDD, EPS, the
  normalizer, RML, BIBS 2.0.
- **A3:** SDD's output is the SDD, unchanged in format (`sddVersion` 2). RML joins it to the normalized schema by
  key, and verifies that pair itself.
- **A4:** project mode only, with single files as the fallback when folder access is unavailable.
- **A5:** each repository is self-contained. SDD vendors the EPS module at a verified, pinned commit.
- **Ownership:**
  - SDD owns semantic interpretation and the person's decisions;
  - the Schema service owns normalized structure, source identities and datatypes (O1);
  - RML owns the projection into RDF;
  - EPS owns storage, lineage, integrity, revisions and conflict detection, not pipeline process or semantic
    compatibility.
- **O2:** keys are the Schema service's to define: deterministic, unique, source-scoped, stable. SDD consumes them
  verbatim.
- **O3:** prompts, replies and check reports are not committed as artifacts.
- **O4:** on the stopgap, SDD cites the source file directly.

**Consequences.**
- A rerun cites the previous SDD as `history`. An acceptance is carried only when nothing it depends on changed
  (prop-005 §2.1, R1–R6). R3–R6 are new rules in R-S17, made in spec v0.7 with re-issued witnesses.
- No change to the EPS v0.2 contract is requested or authorized. Any contract or architecture change found during
  implementation returns to the registrar.
- The normalized-schema reader gets its own conformance check once the Schema service's contract exists (M3-9).

## ADR-011: SDD v2.0 reads the Normalized Source Contract (`sddVersion` 3)

**Date:** 2026-12-05 · **Status:** Accepted (registrar)
**Proposal:** [`../review/proposals/prop-007/prop-007.md`](../review/proposals/prop-007/prop-007.md), Draft 2. Builds
on ADR-010 A1: the Normalized Source Contract (NSC) is the normalized schema SDD reads.

**Decision.** The registrar accepted every answer in prop-007 §9 as recommended:

| # | Decision |
|---|---|
| Q1 | SDD v2.0, `sddVersion` 3. Version-2 SDDs are historical records unless a one-off conversion for Jira input is directed |
| Q2 | Both readers stay, the Jira reader and the NSC reader, with format-specific key and source-field rules (R-N5a), until a Jira-to-NSC producer exists (R3). The Jira reader is then retired by decision |
| Q3 | SDD consumes the saved NSC. It does not run NSC-GEN or BIBSS; normalization stays a separate service |
| Q4 | An attribute of kind `object` gets a slot, with datatype `null` and FL-OPAQUE-VALUE |
| Q5 | `binary` stays opaque. The `date`, `datetime` and `time` rows are not frozen until NSC confirms their lexical forms and XSD binding (R5); until then they take `null` with FL-DATATYPE-PENDING |
| Q6 | An identity-only change does not reopen a type. The SDD keeps an identity snapshot (R-N9) so that C-S7 can raise FL-IDENTITY-CHANGED |
| Q7 | An equal `contractId` is necessary for carrying, alongside every other carry check (R-N8). `contractId` is the logical source's stable scope across extracts |
| Q8 | Null-equivalents stay a person's decision in the SDD (ADR-003 rule 4); the stage at which RML applies them is confirmed with RML (R9) |
| Q9 | Evidence counts are not sent in prompts; the relevant warnings are shown in the operator view |
| Q10 | Request R1 is sent now; R2 to R9 follow |
| Q11 | In project mode the NSC is cited directly in `source/`, with the single-file fallback; EPS is asked about hand-supplied `normalized/` artifacts |
| Q12 | Admission stays completed, valid, Level 2, without requiring readiness; NSC's confirmation is obtained and pinned (R8) |

**Consequences.**
- Step N-1, spec v0.8 (service) and v0.9 (operator) from these answers, was approved by the registrar on 2026-12-05
  (specs at `6b2a541`, G2 harness corrections at `e9bd642`) and merged at `b1abcdb`. Next is N-2: the vendored NSC
  validator, C-S1's NSC reader, the new schemas and context, and the witnesses, issued by the independent reference
  generator.
- N-2 (the vendored NSC validator, C-S1's NSC reader, C-S2 and C-S3 on its Inventory, the schemas, context
  `sdd-v2` and shapes, and the v0.8 witnesses issued by the independent reference generator) was approved by the
  registrar on 2026-12-06 at `f4615c0` and merged to `main`. The review asked for one correction (C-S3 and C-S5
  refuse a Skeleton whose format or contract is not the Inventory's) and ruled on eight ambiguities, all recorded in
  the spec. Project mode saves work format `sdd-work/2`; `sdd-work/1` files are replayed by SDD v1.2.0's session and
  core, vendored at `vendor/sdd-v1.2.0/` and pinned (prop-006 Q3). The registrar approved the old-draft policy: v1.2
  drafts are kept and listed and can be discarded, new work starts from the source, and saved v1.2 reviews stay
  readable. Next is N-3: C-S6 and C-S7 for NSC input. Opening an NSC in the page is N-4.
- N-3 (C-S6 and C-S7 on an admitted contract, generator G3 with NSC-GEN vendored for tests only at `cism2nsc@6754158`,
  properties V-S7 and V-S8) was approved by the registrar on 2026-12-06 at `2f68819` and merged to `main`, after one
  judge correction (the RerunPlan judge requires the exact partition). The registrar's rulings, recorded in the spec:
  the identity snapshot is compared only within one `contractId`; C-S6 carries nothing across a change of source; a
  key absent from the previous SDD's active mappings, open or retired ones included, is `added`; another source
  format in `--previous` is E-USAGE for C-S6 and C-S7; G3 draws 1–3 collections per entity plus refused draws with 0.
  Next is N-4: opening an NSC in the page. The raw-data upload in the page stays on hold.
- N-4 (the operator page opens, refuses, shows findings and reruns an NSC; project mode adds a contract as kind `nsc`,
  versioned by its `contractId`, tool `sdd` 2.0.0) was approved by the registrar on 2026-12-07 at `ef60bc8`, with no
  blocking defect, and merged to `main`. The registrar accepted the corrected scene W-PRJ-Δ6 (an all-carried rerun is not saved, as C-S6
  requires) and asked that it become savable later (SDD OS-11, a C-S6 change with witnesses, outside N-4); accepted
  the page's six readings; and, of the N-3 readings, accepted two (a retired key no longer a slot is in no plan list;
  an active mapping takes precedence over `open`, and new SDDs keep the two disjoint) and recorded the third (the
  Jira property judge compares only FL-KEY-SCHEME-CHANGED) as a verification limitation. Next are N-5 (a pilot) and
  the raw-data upload, held until after N-4.
- Before N-5 (registrar's direction, 2026-12-07): the pilot is prepared now and run on a verified release candidate.
  Once SDD's reference verification passes, `v2.0.0-rc.1` is produced from the verified source with a downloadable
  HTML asset and its SHA-256, and that saved file is used throughout the pilot, which records the contract's producer
  and version and its `contractId` (`project/PILOT-PLAN-v2.md`). Project mode stays as it is for the pilot: SPW-Q11
  does not call for an immediate refactor. The registrar's proposed split, recorded in SPW-ARCH v0.4.1 and not yet
  decided: EPS owns persistence and integrity, the workbench owns folder access and cross-stage coordination, and SDD
  owns its semantic session, replay and acceptance rules; a future mounted SDD step uses the host's project
  interface. Raw-data intake stays outside N-5 until SPW-Q12 is settled. OS-11 is among the pilot's stated limits.
  N-5 establishes SDD's usability and acceptance; it establishes neither bundle readiness nor SPW traceability, for
  which RML is the bottleneck.
- Multi-line entries name their attribute (registrar's decision, 2026-12-09). NSC-GEN v0.4 declares an entity reached
  through several paths, so a `multiline` entry's `node` no longer locates the attribute it became. The registrar
  chose NSC-GEN's first option (`NSCGEN-SDD-2026-12-09-nsc-gen-v0-4-declared-entities`, point 4): each entry names the
  attribute explicitly in a member `attribute` and keeps its `node` for traceability. SDD proposed the shape and the
  counting (`SDD-NSCGEN-2026-12-09-multiline-attribute`) and NSC-GEN agreed to all of it
  (`NSCGEN-SDD-2026-12-09-multiline-attribute-answer`): `attribute` arrives in NSC-GEN v0.4.1, on every entry;
  v0.4 (build `6293440`, `nsc-gen/1.1.0`) and every earlier edition keep the old format `{node, count}`. `count` is
  of source occurrences, so one FL-MULTILINE per attribute sums its entries' counts, and each `(attribute, node)` pair
  is written once. SDD amends R-S30 to read `attribute` when present: it must name an existing attribute slot, or the
  entry is listed in FL-EXTENSION-IGNORED, with no fallback to `node`; an entry without `attribute` is read as before.
  The flags stay advisory: they change no admission, slot, key, item hash, mapping or carry. Built and judged on its
  own branch with hand-made fixtures; final compatibility waits until built NSC-GEN v0.4.1's output passes (the shared
  User gives one FL-MULTILINE with `count` 5 and carries every mapping), then the branch returns for review. rc.1 is
  kept; once this is merged and reference-verified, a new candidate is published for any pilot that needs the fix,
  recording the paired NSC-GEN version and the SDD asset's hash.
- Requests R2 to R9 (prop-007 §8) are sent through the communications record.
- The rules of prop-007 §4 (R-N1 to R-N9) become spec rules in v0.8; their witnesses are issued by the independent
  reference generator, as always.

## ADR-012: Evidence Graph enhancement intake and coordinated planning

**Date:** 2026-12-22. **Status:** accepted for correction, recording, coordination and planning by Aaron Damiano,
the product owner. Recorded by Codex, an OpenAI agent, at his direction.

**Inputs:** `EG-SDD-2026-12-21-enhancement-request` and the forwarded notice
`EG-SDD-2026-12-21-nsc-companion-request`. Their supplied originals are preserved byte for byte in the local
communications record, sourced from `review/requests/eg-2026-12-17/original/` at archive commit `03f3b90`.

**Decision:** accept the review recommendations, correct the two request documents as separate v0.3 revisions,
record the supplied originals, and publish the SDD coordination request
`SDD-NSC-2026-12-22-evidence-graph-joint-work`. Aaron shares the corrected NSC request separately. NSC should have
read access to the corrected SDD companion and shared examples; no write access or private enterprise data is
required for this coordination.

Rebase on released SDD v3.0.0 before proposing another broad model change. First demonstrate the semantic-targeting
examples and verify the publisher/Python stand-in consumes SDD format 4. Start joint NSC scoping in parallel with
the bounded SDD improvements (unchecked domain/range reporting and OS-9 with the validator re-pin).

NSC owns structure, source-record identity, derivation and structural references; SDD owns semantic mapping and
acceptance; the executor/publisher applies them to observations and preserves evidence. Keep one authoritative NSC,
separate structural owner from semantic target, and do not infer real-world identity from equal source keys.
Human qualifications need an explicit publication policy. Instance capability facts require evidence and approved
rules. Broad reasoning integration and single-field multi-target changes need a reviewed profile/model and version
strategy before implementation.

**Plan and estimate:** `project/EG-ENHANCEMENT-PLAN.md` records a 2-3-working-day initial assessment, a 1-2-week
focused increment and a provisional 6-8-working-week joint pilot envelope. The latter depends on agreed scope,
upstream output and enterprise reviewer availability. NSC/NSC-GEN have made no delivery commitment; obtain their
estimate before promising calendar dates. Confirm scope and the remaining forecast at the initial gate.

*Amended 2026-12-22, on NSC's answer (`NSC-SDD-2026-12-22-evidence-graph-joint-work-answer`) and the product owner's
direction (`review/requests/eg-2026-12-17/DIRECTION-2026-12-22b.md`):* the pilot range is now a provisional 8-10
working weeks, pending NSC's three-day assessment and NSC-GEN's estimate. The assumption of an upstream producer and
validator by week 2 is withdrawn. Package D waits for an agreed contract and a compatible built producer and
validator. Package B continues independently.

This authorizes the intake and public coordination, not implementation of every requested feature. Each code or
format change follows the usual specification, independent generator/judge, compatibility and review process.

## ADR-013: Interim CCO 2.2 registers built by SDD with Ontology-Template's own tool

**Date:** 2026-12-30 · **Status:** Accepted (registrar), interim
**Departs from:** ADR-005 (terms come from Ontology-Template's pinned artifacts) and ADR-009 (re-pin in
Ontology-Template first), for as long as Ontology-Template has not released CCO 2.2 registers. **Retires** ADR-008's
remaining part: domain and range are no longer read from a vendored copy of CCO's Turtle.
**Context:** ARCH-2026-12-29-003 moves SDD to CCO v2.2 (tag commit `0bc7d33e1bc09fd4693366119ab4e03cb0340042`,
`src/cco-merged/CommonCoreOntologiesMerged.ttl`, SHA-256 `a9453382…`). The request to Ontology-Template
(`SDD-OT-2026-12-29-cco-2-2-repin`) is unanswered, and Ontology-Template is offline until after the new year. The
registrar directed that SDD build the interim registers itself (ARCH-2026-12-29-009). He ruled the two points left
open by the review in ARCH-2026-12-30-010.

**Decision.** SDD generates the CCO 2.2 registers with Ontology-Template's own tool, so that they take its format
and its derivation exactly:

1. Ontology-Template at `cb4d874a0c6bb022b076ec7f714b4ae04d01db62` (its `main`, 2026-11-20), in a local copy that is
   never pushed. Its tool, `tools/ontology/vendor_upstream.py --confirm`, first reproduced every file that commit
   carries, byte for byte, with rdflib 7.6.0 and PyYAML 6.0.3, as its requirements pin.
2. One change: the `cco` entry of `config/upstream-sources.yaml` names the v2.2 tag commit, its file's URL and
   SHA-256, the licence URL at that commit, and the attribution for v2.2. The vendored `upstream-sources.yaml` is
   that file.
3. `vendor_upstream.py --rebuild`. The BFO register, extract, disjointness file and hierarchy came out byte-identical
   to the files SDD already vendors. SDD vendors the CCO register, the CCO hierarchy, both property registers
   (`bfo-properties.json`, `cco-properties.json`), the manifest and `NOTICE.md`. The CCO extract is not vendored.
4. **Domain and range come from the property registers** (ARCH-010). The builder reads each object property's
   asserted, top-level `domain` and `range`, after checking the register against the manifest's `properties_sha256`.
   It never reads the registers' `derived` fields. `vendor/cco-upstream/` is removed. `tools/turtle-subclass.mjs`
   stays, but the term list no longer uses it.
5. **The term list's `ontology_template_commit` is `cb4d874…`** (ARCH-010). That is the commit whose tool and
   configuration generated the files, with the one change above. It is not a commit that carries them.

**Checks.**
- The rebuilt term list agrees with the move's assessment (`project/CCO-2-2-MOVE.md`):
  - 114 terms removed and 41 added;
  - 7 newly deprecated;
  - 137 CCO object properties, 131 with a named domain, 128 with a named range, 123 with both and 1 with neither.
- **Before switching:** for all 177 object properties, the named domain and range read from the 2.2 Turtle and the BFO
  extract equal the asserted domain and range in the property registers.
- **After switching:** `terms_sha256` is unchanged, at `be994b7714b3aee0c4bf5725d5a2d0afb27639f7f6d6e5f87b7de12a4b6f613a`.
  Every class reaches a BFO class. The source records' edge counts now follow the registers' own scope: 28 and 31
  named edges for BFO, 131 and 128 for CCO.

**Consequences.**
- **R-S8 checks the same sides.** The asserted fields are exactly what ADR-008 read from the Turtle. Reading the
  `derived` fields would change what R-S8 checks; that would be a separate decision.
- **The move's step 1 only.** The term list's digest changes, so every accepted SDD and every test case that cites
  the old digest is superseded (ADR-005, R-S17 R2). The rest of the move follows `project/CCO-2-2-MOVE.md` section 5:
  - the shapes, which pin `ontologyTemplateCommit`;
  - the prompts;
  - the test cases, re-issued by the independent generator and judged, with every changed R-S8 result reviewed;
  - the pack.

  Until then, the interim registers stay off `main`.
- **Interim.** When Ontology-Template releases its CCO 2.2 registers, SDD compares them with these, byte for byte
  where the format is the same, and re-pins to its release. A difference is reported to Ontology-Template and
  resolved before the re-pin.
