# SDD Service: substrate specification

| | |
|---|---|
| **Conformance** | Authored under *The Falsifiable Spec, Method Specification v0.4* (Specification-Refinement-System). Document pair: this file (`SDD`, substrate, method §4 form) and [`sdd-operator.md`](sdd-operator.md) (`SDD-operator`, experience companion, method §4A form), federated by weave record **WV-1** (housed in SDD-operator §15). |
| **Status** | **v0.8.1** (2026-12-11, prop-009 Draft 2 at the registrar's direction, for release candidate v2.0.0-rc.3; **pending the registrar's review**): new rule **R-S35**, *relations hold in the SDD written*: C-S6 checks every reference and containment of the SDD it would write, accepted in this act or carried, against the final referent classes in that SDD, and refuses with the new code **E-ACC-RANGE** (the gap reproduced in prop-009 §1.2: decisions across batches, and a type decided again over a previous SDD). New witnesses W-CS6-Δ16–Δ20, V-S5 extended. The SDD format is unchanged (`sddVersion` 3); no earlier witness changes. *Corrected 2026-12-12 on the registrar's review:* `schemas/check-report-v3.schema.json` admitted only Jira keys on five codes (E-CHK-CATEGORY, E-CHK-RANGE, W-CHK-GENERIC, W-CHK-ICE-REFERENT, W-CHK-RANGE-UNRESOLVED), so a valid report on a contract, such as W-CHK-GENERIC on `ent:#`, failed it; each now takes R-S27's keys of either format, as the schema's other keyed entries did since v0.8 (OS-1). This repairs the v0.8 contract; no artifact changes. *Revised again 2026-12-12 on the registrar's review of the page's save explanation:* R-S35's message gives each class's term-list label; no witness changes. **v0.8** (2026-12-05, prop-007 step N-1, ADR-011; **registrar-approved at `6b2a541`, merged at `b1abcdb`**; its rules for NSC input are built at prop-007 N-2 to N-4, and release v1.2.0 runs v0.7 until then; **N-2 registrar-approved at `f4615c0` (2026-12-06) and merged**, §11 *Issued at N-2*; **N-3 (C-S6 and C-S7 on NSC input, generator G3, V-S7 and V-S8) registrar-approved at `2f68819` (2026-12-06) and merged**, with the N-3 rulings on R-S17, R-S32, R-S33 and G3; **N-4 (the page) registrar-approved at `ef60bc8` (2026-12-07) and merged**, with the N-4 rulings, §11; **R-S30 amended 2026-12-09** (ADR-011: a multi-line entry may name its attribute, NSC-GEN v0.4.1; witnesses W-CS1-Δ26–Δ30, W-CS7-Δ17, W-CS7-Δ18; V-S7 (e); the sum's range and W-CS1-Δ31 added 2026-12-10 at the registrar's review; **registrar-approved at `16c0be1`, merged at `16f81de`**; witnesses from real NSC-GEN v0.4.1 output W-CS1-Δ32–Δ34, W-CS7-Δ19, W-CS7-Δ20, pending the registrar's review)): SDD v2.0 reads the Normalized Source Contract (NSC) beside the Jira Assets schema. New rules R-S25 to R-S34 (admission, slots, keys, value table, DATA lines, flags, item hash, source scope, identity snapshot for NSC input, and the Skeleton's format); R-S2, R-S3, R-S4, R-S9 and R-S11's field lists are scoped to Jira input; R-S15, R-S16, R-S17, R-S19 and R-S24 amended (`sddVersion` 3, context `sdd-v2.jsonld`, `absenceKinds` gains `empty_array`). New journey J-S5, witnesses W-CS1-N2, W-CS1-Δ14–Δ23, W-CS2-Δ4, W-CS2-Δ5, W-CS3-Δ8, W-CS6-Δ13–Δ15 and W-CS7-Δ7–Δ13, generator G3 and properties V-S7, V-S8: **specified here, issued at N-2** by the independent reference generator (§11, *Issued at N-2*). Every existing witness is re-issued at N-2 for the new context and version; its v0.7 bytes are kept under `superseded/v7/`. Revised the same day on the registrar's request for changes to `8e577a3`: R-S25 validates the original bytes (W-CS1-Δ22, W-CS7-Δ13); new R-S34 states the Skeleton's format and slot fields (W-CS6-Δ15); R-S30 reads producer extensions only when well-typed (FL-EXTENSION-IGNORED, W-CS1-Δ23); W-CS2-Δ2 excludes the historical context, which W-CS2-Δ5 covers; the registrar's decisions on the three open points are in §11 (*v0.8 registrar decisions*). v0.7 (2026-11-06, registrar-approved with SDD v1.2 project mode, ADR-010, prop-005 §2.1: R-S17 carries an acceptance only when nothing it depends on changed — its own item, the term list, the types a relation connects or an attribute's owner, and the current checks; witnesses W-CS7-Δ5 and W-CS7-Δ6 added; no earlier witness changed; the SDD format is unchanged, `sddVersion` 2). v0.6 (2026-11-04, registrar-approved re-pin, ADR-009: the class hierarchy comes from Ontology-Template's hierarchy registers and the Ontology-Template pin is `7cfdfbf`, so every SDD's `ontologyTemplateCommit` and the SDD shapes change; terms and `terms_sha256` are unchanged; 10 witness files re-issued, their v0.5 bytes retained under `superseded/v5/`). v0.5 (2026-10-29, registrar-approved contract change after the external ontological review: attribute mappings no longer carry `valueProperty`; `iceClass` is a permitted ICE class or `null`; `sddVersion` 2; release candidate v1.0.0-rc.2. Version-1 artifacts, release candidate v1.0.0-rc.1, are historical; review/register.md). v0.4.1 (targeted correction pass, 2026-10-28: SDD-F67–F70 corrected, SDD-F71 gaps triaged into existing rules; CAP-2 lifted by the registrar, Decision B, on independent verification; registrar Decision C). v0.4 (prop-002, merged 2026-10-28 with registrar Decision A): v0.3 plus the dispositions of cycle-3 findings SDD-F50–F66. Supersedes v0.1 @ `b4aab5b` (cycle 2: joint D-1) and v0.3 @ `5e5b4cc` (cycle 3: joint D-2). C-S1–C-S7 built (`src/`); every C-S* witness passes under an independent judge; SDD-F72 added (term-list change never carried silently). |
| **Governing decisions** | [`../project/DECISIONS.md`](../project/DECISIONS.md) ADR-001 to ADR-011. SDD v2.0 ([`../SDD-V2.0-SPEC.md`](../SDD-V2.0-SPEC.md)) is rationale only. Findings and dispositions are in `../review/register.md`. |
| **Registrar / authority** | Aaron Damiano (author of record). |
| **Normative language** | BCP 14 keywords (MUST, MUST NOT, SHOULD, MAY …) per RFC 2119 / RFC 8174, uppercase only. |
| **Hash citation convention** | Prose cites a governed file's sha256 by its **first 8 hex characters only**. The full value appears once, in the §11 registry, which is authoritative. |
| **Stable identifiers** | Journeys J-S\*; capabilities C-S\*; witnesses W-\*; rules R-S\*; seams S-S\* and cross-document S-O\*; invariants V-S\*; envelopes E-S\*; harness H-S1; absences NG-S\*; codes E-\* (errors), W-\* (warnings), FL-\* (flags); open items OS-\*. Minted, never renumbered. |

**What this system is, in one paragraph.** A person holding a Jira Assets import schema, or a Normalized Source
Contract (NSC) made by a normalizer such as NSC-GEN (v0.8, ADR-011), wants a **Semantic Data
Dictionary**: a JSON-LD file saying, for every object type, attribute and reference, which BFO/CCO classes and
relations its records and referents will be typed with. The service parses the schema into an inventory (C-S1),
lays out an empty skeleton of every decision to be made (C-S2), and writes prompts (C-S3) the person carries to
their enterprise LLM by hand. The LLM's pasted reply is checked deterministically against the prompt it answers
(C-S4); failures produce a repair prompt for the same batch (C-S5). Validated proposals are accepted or rejected
item by item by a named person (C-S6), and a changed schema re-enters at C-S7 so that only changed items go back to
the LLM. **Validated is not accepted:** the checks establish structure, coverage, term existence and BFO category,
and only the person establishes meaning (ADR-004). The service makes no network calls and creates no RDF
individuals (ADR-007).

---

## SDD §1: Purpose & user

For the data engineer or ontologist who owns a Jira Assets schema inside an enterprise, may not export it, and must
hand an ontology mapping to others. The need, in their words: *"Show me every decision the schema forces, let my
enterprise LLM draft them, catch every draft that is malformed, incomplete, invented or category-wrong before I see
it, and record exactly which ones I approved, so that anyone can trace each mapping back to the schema element it
came from."* Since v0.8 the same person may instead hold an NSC: a contract a normalizer made from a CSV or JSON file
(or, later, from a declared schema), whose entities, attributes and references SDD maps in the same way. SDD does not
make the contract (NG-S12). Category errors are caught as far as named ancestry and named domain and range in the pinned ontologies can show; anonymous class expressions are not evaluated (NG-S9).

## SDD §2: Journeys

Fixtures: [`fixtures/jira-assets/minimal-organization.json`](../fixtures/jira-assets/minimal-organization.json)
(`3239b1f0`) and its successor `minimal-organization-v2.json` (`e86ef883`). Literal artifacts:
[`fixtures/witnesses/minimal/`](../fixtures/witnesses/minimal/). Carried state in **bold**. Harness **H-S1**: a
shell runner executing the CLI chain in a clean container with networking disabled and the network guard of
SDD-operator H-O2 preloaded. Owner: this document's acceptance runner. Relay steps (the person and the LLM) are
supplied under H-S1 by the literal witness files each chain names (pastes, decisions, key lists), and exercised for
real by SDD-operator W-JO1–W-JO4 under H-O1. Every file a chain names is in the §11 registry.

**J-S1: first dictionary.** Chain example **W-JS1**: (1) C-S1 on the fixture → `minimal/inventory.jsonld` **`49ec1c87`**
(W-CS1-N). (2) C-S2 → `minimal/skeleton.jsonld` **`f5fad34d`** (W-CS2-N). (3) C-S3 with the inventory → one batch,
`minimal/prompt.txt` **`fdadaf05`**, round **1** (W-CS3-N). (4) *Relay:* the paste is `minimal/proposal-pasted.txt` **`029144be`**.
(5) C-S4 on (skeleton, prompt, paste) → `minimal/check-report.jsonld` **`138c2378`**, `status: validated` (W-CS4-N).
(6) C-S6 with decisions *accept ×3* by "Aaron Damiano" → `minimal/sdd.jsonld` **`8a510f09`** (`acceptance.at` masked)
(W-CS6-N). **Whole-journey outcome:** an SDD whose 3 mappings each carry their source element, its item hash, and
the prompt, proposal and report hashes of steps 3–5.

**J-S2: repair.** Chain example **W-JS2**: steps (1)–(3) of W-JS1. (4) The paste is `minimal/bad-proposal.txt` **`34fc2c8d`**.
(5) C-S4 → `minimal/bad-check-report.jsonld` **`656ade88`**: `rejected`, round 1, exactly E-CHK-MISSING
(`at:Organization/Cost Center`) then E-CHK-CATEGORY (`at:Organization/Name`), in R-S20 order (W-CS4-Δ1). (6) C-S5 on that report and
its prompt → `minimal/repair-prompt.txt` **`b9b26c08`**, round **2**, the same 3 DATA lines plus an ERRORS block holding
those 2 errors (W-CS5-N). (7) The relay returns the complete corrected set, `minimal/proposal-pasted.txt`. (8) C-S4 on
(skeleton, repair prompt, paste) → `minimal/check-report-round2.jsonld` **`5957db3a`**, validated, round 2. (9) C-S6 →
`minimal/sdd-round2.jsonld` **`5e59b2bf`**. Outcome: identical to W-JS1's SDD except, in every mapping's `provenance`,
`round` (2), `promptSha256` and `checkReportSha256`. `proposalSha256` is the same (the same paste). The round-1
failure leaves no trace in the mappings.

**J-S3: schema changed.** Chain example **W-JS3**: (1) inputs: **`minimal/sdd.jsonld`** (W-JS1) and
`minimal-organization-v2.json`, where Cost Center's description reads "Finance code". (2) C-S7 →
`minimal/inventory-v2.jsonld` **`230a9019`** and `minimal/rerun-plan.jsonld` **`c5cd1890`**: unchanged
`["at:Organization/Name", "ot:Organization"]`, changed `["at:Organization/Cost Center"]`, added `[]`, removed `[]`
(W-CS7-N). (3) C-S2 → `minimal/skeleton-v2.jsonld`. (4) The person forms `minimal/keys-rerun.json` from the plan's `changed` ∪
`added` (sorted): `["at:Organization/Cost Center"]`. C-S3 with skeleton₂, inventory₂ and `--keys keys-rerun.json` →
`minimal/prompt-rerun.txt`, whose DATA block holds exactly that 1 line. (5) Relay: `minimal/proposal-rerun.txt`; C-S4 →
`minimal/check-report-rerun.jsonld`, validated. (6) C-S6 with decisions *accept* (Cost Center) and `--previous sdd.jsonld` →
`minimal/sdd-v2.jsonld`: the Organization and Name mappings byte-identical to **`minimal/sdd.jsonld`**'s (acceptance records
included), Cost Center newly accepted. Outcome: unchanged decisions are never re-sent or silently re-accepted.

**J-S4: partial acceptance.** Chain example **W-JS4**: W-JS1 through step 5, then C-S6 with decisions *accept,
accept, reject* (the reject on `at:Organization/Cost Center`) → `minimal/sdd-partial.jsonld`: 2 mappings,
`open: ["at:Organization/Cost Center"]` (W-CS6-Δ2). The person forms `minimal/keys-open.json` from that `open` list; C-S3
`--keys keys-open.json` → `minimal/prompt-open.txt` (1 DATA line); relay `minimal/proposal-open.txt`; C-S4 →
`minimal/check-report-open.jsonld`, validated; C-S6 with decisions *accept* (Cost Center) and `--previous sdd-partial.jsonld`
→ `minimal/sdd-j4.jsonld`: `open: []`, and the 2 earlier mappings byte-identical to `minimal/sdd-partial.jsonld`'s.

**J-S5: a dictionary from a contract, then a new extract (v0.8).** Chain example **W-JS5** (files issued at N-2,
§11 *Issued at N-2*): (1) C-S1 on `fixtures/nsc/teams.contract.json` (NSC-GEN's synthetic worked example, vendored
with its hash) → `nsc/inventory.jsonld` (W-CS1-N2). (2) C-S2 → `nsc/skeleton.jsonld` (W-CS2-Δ4). (3) C-S3 → one batch,
`nsc/prompt.txt`, round 1 (W-CS3-Δ8). (4) *Relay:* `nsc/proposal-pasted.txt`. (5) C-S4 → `nsc/check-report.jsonld`,
validated. (6) C-S6, every slot accepted by "Aaron Damiano" → `nsc/sdd.jsonld`, `sddVersion` 3, with the `entities`
snapshot (W-CS6-Δ13). (7) C-S7 on `fixtures/nsc/teams-v2.contract.json` (a new extract: evidence counts,
`generatedAt`, the artifact's name and hash changed; the same `contractId`) and **`nsc/sdd.jsonld`** →
`nsc/rerun-plan-extract.jsonld`: every key `unchanged` (W-CS7-Δ7). Outcome: a new extract of an unchanged source
reopens nothing.

Coverage map (bidirectional): J-S1 → {C-S1, C-S2, C-S3, C-S4, C-S6} · J-S2 → {C-S1–C-S6} · J-S3 → {C-S7, C-S2,
C-S3, C-S4, C-S6} · J-S4 → {C-S6, C-S3, C-S4} · J-S5 → {C-S1–C-S4, C-S6, C-S7}. Every capability serves ≥ 1 journey. Every step is homed; the relay
steps are cross-document (SDD-operator J-O1–J-O4 via S-O1–S-O3, WV-1).

## SDD §3: Capabilities

**Surface.** The core library (pure functions over bytes and values, no I/O) and a CLI over it:

| Command | Inputs | Output |
|---|---|---|
| `sdd parse <schema> [--out <file>]` | schema bytes: a Jira Assets import schema or an NSC (R-S25) | Inventory |
| `sdd skeleton <inventory> [--out <file>]` | Inventory | Skeleton |
| `sdd prompt <skeleton> <inventory> [--keys <file>] [--budget <bytes>] --out-dir <dir>` | Skeleton, Inventory, optional key list | `prompt-<i>-of-<n>.txt` and `prompt-set.jsonld` in `<dir>` |
| `sdd check <skeleton> <prompt> <paste> [--out <file>]` | Skeleton, the prompt the reply answers, pasted bytes | CheckReport |
| `sdd repair <skeleton> <inventory> <report> <prompt> [--out <file>]` | Skeleton, Inventory, rejected CheckReport, the prompt it checked | repair prompt |
| `sdd accept <skeleton> <inventory> <decisions> --checked <report> <paste> [--checked …] [--previous <sdd>] [--out <file>]` | as listed; ≥ 1 validated (report, paste) pair | SemanticDataDictionary |
| `sdd rerun <schema> <previous-sdd> --out-dir <dir>` | schema bytes (either format, R-S25), SDD | `inventory.jsonld` and `rerun-plan.jsonld` in `<dir>` |

**Exit-code contract (R-S23):** **0** success; **1** the output is a domain report of errors (still written) or a refusal (nothing written);
**2** usage or I/O failure (`E-IO`, `E-USAGE`, `E-OUT-EXISTS`), with nothing written. Every artifact is canonical
bytes (R-S1). Without `--out`, a single-output command writes its artifact to stdout. A key list (`--keys`) is a JSON
array of slot keys; forming one from a RerunPlan or from an SDD's `open` list is the person's step, not a capability.
"→ `file`" means the output MUST equal that witness file byte for byte.

**C-S1: parse.** Jira Assets import schema or NSC (bytes) → Inventory. The format is detected from the bytes (R-S25);
no option names it.
- **W-CS1-N:** `minimal-organization.json` → exit 0, → `minimal/inventory.jsonld`.
- **W-CS1-Δ1 (one factor: missing type):** `invalid/missing-attribute-type.json` → exit 1; `objectTypes: []`, `attributes: []`, `errors` = exactly `[{"code": "E-SRC-SHAPE", "pointer": "/schema/objectSchema/objectTypes/0/attributes/1", "keyword": "required", "detail": "type"}]`.
- **W-CS1-Δ2 (one factor: dangling reference):** `invalid/unknown-reference-target.json` → exit 1; `errors` = exactly `[{"code": "E-SRC-REF-TARGET", "key": "at:Person/Manager", "value": "Employee"}]`.
- **W-CS1-Δ3 (one factor: unknown mapped attribute):** `invalid/mapping-unknown-attribute.json` → exit 1; `errors` = exactly `[{"code": "E-SRC-MAP-ATTR", "key": "ot:Organization", "value": "Budget"}]`.
- **W-CS1-Δ4 (one factor: duplicate type):** `invalid/duplicate-object-type-name.json` → exit 1; `errors` = exactly `[{"code": "E-SRC-DUP-TYPE", "key": "ot:Person"}]`.
- **W-CS1-Δ5 (one factor: externalId identification):** `synthetic-it-assets-externalids.json` → exit 0; `source.identification` = `"externalId"`; Organization's key = `ot:object-type~1organization`; its Cost Center's key = `at:object-type-attribute~1organization~1cost-center`.
- **W-CS1-Δ6 (one factor: the full fixture's ambiguities):** `synthetic-it-assets.json` → exit 0, → `full/inventory.jsonld` (and C-S2 on it → `full/skeleton.jsonld`); `flags` = exactly these 9, in R-S19 order: `FL-CONTAINMENT ot:Blade Server` (container `ot:Server`) · `FL-CONTAINMENT ot:Hard Drive` (container `ot:Server`) · `FL-INHERITED-USE ot:Blade Server` (`Asset Tag`) · `FL-INHERITED-USE ot:Hard Drive` (`Serial Number`) · `FL-INHERITED-USE ot:Laptop` (`Asset Tag, Owner, Purchase Cost, Purchase Date, Serial Number, Status`) · `FL-INHERITED-USE ot:Server` (`Asset Tag, Location`) · `FL-NO-LABEL ot:Scan Event` · `FL-SELECT-VALUES-UNKNOWN at:Hardware/Status` · `FL-UNMAPPED-TYPE ot:Hardware`. The key `at:Server/Ports~1Protocols` is present.
- **W-CS1-Δ7 (one factor: enum):** `invalid/unknown-attribute-type.json` → exit 1; `errors` = exactly `[{"code": "E-SRC-SHAPE", "pointer": "/schema/objectSchema/objectTypes/0/attributes/1/type", "keyword": "enum", "detail": "currency"}]`.
- **W-CS1-Δ8 (one factor: conditional requirement):** `invalid/reference-without-target.json` → exit 1; `errors` = exactly `[{"code": "E-SRC-SHAPE", "pointer": "/schema/objectSchema/objectTypes/1/attributes/6", "keyword": "required", "detail": "referenceObjectTypeName"}]` (the umbrella `if`/`then` error is not reported, R-S3).
- **W-CS1-Δ9 (one factor: unknown mapped type):** `invalid/mapping-unknown-type.json` → exit 1; `errors` = exactly `[{"code": "E-SRC-MAP-TYPE", "key": null, "value": "Printer"}]`.
- **W-CS1-Δ10 (one factor: duplicate attribute):** `invalid/duplicate-attribute-name.json` → exit 1; `errors` = exactly `[{"code": "E-SRC-DUP-ATTR", "key": "at:Organization/Cost Center"}]`.
- **W-CS1-Δ11 (one factor: key collision):** `invalid/key-collision.json` → exit 1; `errors` = exactly `[{"code": "E-SRC-KEY-COLLISION", "key": "ot:object-type~1organization"}]`.
- **W-CS1-Δ12 (one factor: unreadable input):** `sdd parse missing.json` (no such file) → exit 2, `{"code": "E-IO"}` on stderr, nothing written (R-S23).
- **W-CS1-Δ13 (one factor: one type under two containers, Decision C):** `invalid/two-containers.json` (`Hard Drive` mapped at `servers.disks` and at `laptops.drives`) → exit 1; `errors` = exactly `[{"code": "E-SRC-KEY-COLLISION", "key": "ct:ot:Hard Drive"}]`; `objectTypes` and `attributes` empty (R-S2, R-S3).
- **NSC input (v0.8; files issued at N-2, counts confirmed by the reference generator):**
- **W-CS1-N2:** `fixtures/nsc/teams.contract.json` → exit 0, → `nsc/inventory.jsonld`: `source.format` `nsc/1.0`, `readiness` `ready`; one type slot `ent:#` whose `collections` is one entry (`rows`, `*`, artifact `teams.csv`); 4 attribute slots, datatypes `xsd:integer` then `xsd:string` ×3 (R-S28); `flags` = exactly FL-MULTILINE `att:#/App%20Codes` (count 2), FL-NO-LABEL `ent:#`, FL-NSC-FINDING `ent:#` (`NSC-A05`), in R-S19 order.
- **W-CS1-Δ14 (one factor: a JSON source with nesting):** `fixtures/nsc/jira-search.contract.json` → exit 0, → `nsc/inventory-jira-search.jsonld`; 1 type slot, 5 attribute slots; the attribute `fields.components` (kind `object`) has datatype `null` and FL-OPAQUE-VALUE; one FL-OMITTED (`key: null`) lists `#/startAt`, `#/total`, `#/issues/[]/fields/resolution`.
- **W-CS1-Δ15 (one factor: an invalid contract):** `fixtures/nsc/invalid/repeated-id.contract.json` (one attribute id used twice) → exit 1, → `nsc/inventory-repeated-id.jsonld`; `objectTypes` and `attributes` empty; `errors` = exactly one E-SRC-NSC-INVALID whose `nscCode` is `NSC-R01` (R-S25).
- **W-CS1-Δ16 (one factor: references):** `fixtures/nsc/two-entities.contract.json` (two entities; one `referenced` and one `contained` reference attribute) → exit 0, → `nsc/inventory-two-entities.jsonld`; exactly 1 `reference` slot and 1 `containment` slot, each keyed by its attribute id; FL-CONTAINMENT on the containment slot (R-S26).
- **W-CS1-Δ17 (one factor: several collections):** `fixtures/nsc/two-collections.contract.json` (one entity targeted by two collections) → exit 0, → `nsc/inventory-two-collections.jsonld`; the type's `collections` lists both, in collection-id order (R-S26).
- **W-CS1-Δ18 (one factor: no source artifact):** `fixtures/nsc/no-artifacts.contract.json` → exit 0, → `nsc/inventory-no-artifacts.jsonld`; every collection's `artifact` is `null`; `readiness` `blocked`; FL-NSC-FINDING `NSC-X04` (R-S25, R-S26).
- **W-CS1-Δ19 (one factor: optional provenance absent):** `fixtures/nsc/no-digest.contract.json` (no `provenance.contractSha256`, no `generatorVersion`) → exit 0, → `nsc/inventory-no-digest.jsonld`; `source.contractSha256` = the validator report's `computedSha256`; `source.generatorVersion` `null`; FL-NSC-FINDING `NSC-A01` (R-S25).
- **W-CS1-Δ20 (one factor: Jira keys under the v0.8 schemas):** `synthetic-it-assets.json` → exit 0; the inventory validates against `inventory-v2`, and every one of its 52 keys, the 26 with a space included, passes the Jira key rule (R-S27). The key set equals `full/inventory.jsonld`'s.
- **W-CS1-Δ21 (one factor: neither format):** a JSON document that is neither a Jira Assets import schema nor has `kind` `normalized-source-contract` (for example `{"kind": "something-else"}`) → exit 2, `{"code": "E-USAGE"}`, nothing written (R-S25).
- **W-CS1-Δ22 (one factor: a repeated member; the original bytes are validated):** `fixtures/nsc/invalid/duplicate-member.contract.json` (`teams.contract.json`'s bytes with the entity's `name` member written twice, first `"name": "Teams (draft)"` and then the original, so that `JSON.parse` of the file yields exactly `teams.contract.json`'s value, which the validator, given that parsed value, admits as valid and ready) → exit 1, → `nsc/inventory-duplicate-member.jsonld`; `objectTypes` and `attributes` empty; `errors` = exactly one E-SRC-NSC-INVALID with `nscCode` `NSC-S00`, `class` `validity`, `path` `""` and the pinned validator's message `Duplicate member name in a JSON object.` (R-S25). An implementation that parses before validating fails this witness.
- **W-CS1-Δ23 (one factor: malformed producer-extension members):** `fixtures/nsc/bad-extension.contract.json` (`teams.contract.json` with `extensions["nsc-gen:generation"].omitted` = `42` and `.multiline` = `"bad"`, its `provenance.contractSha256` recomputed; the validator does not assess extension contents and admits it) → exit 0, → `nsc/inventory-bad-extension.jsonld`; `readiness` `ready`; the slots and every `itemSha256` equal W-CS1-N2's; `flags` = W-CS1-N2's without FL-MULTILINE, plus exactly one FL-EXTENSION-IGNORED with `paths` `["/extensions/nsc-gen:generation/multiline", "/extensions/nsc-gen:generation/omitted"]`, in R-S19 order. The contract stays reviewable: C-S2 on this inventory → exit 0, a skeleton equal to `nsc/skeleton.jsonld` but for `inventorySha256`, and C-S3 → DATA lines equal to `nsc/prompt.txt`'s (R-S30).
- **W-CS1-Δ24 (one factor: a malformed `sampling.applied`; N-2 ruling):** `fixtures/nsc/bad-sampling.contract.json` (`teams.contract.json` with `extensions["nsc-gen:generation"].sampling.applied` = `"yes"` in place of `false`, its `provenance.contractSha256` recomputed) → exit 0, → `nsc/inventory-bad-sampling.jsonld`; the slots and every `itemSha256` equal W-CS1-N2's; `flags` = W-CS1-N2's plus exactly one FL-EXTENSION-IGNORED with `paths` `["/extensions/nsc-gen:generation/sampling/applied"]`, in R-S19 order, and no FL-SAMPLED (R-S30).
- **W-CS1-Δ25 (one factor: bytes that are not JSON; N-2 ruling):** `fixtures/invalid-input/not-json.json` (the first 64 bytes of `minimal-organization.json`, a schema cut short) → exit 2, `{"code": "E-USAGE"}`, nothing written: no Inventory (R-S25). In v0.7, C-S1 wrote an Inventory holding E-SRC-SHAPE `keyword` `json` here, at exit 1.
- **Multi-line entries that name their attribute (R-S30 amended 2026-12-09, ADR-011):** the base is `fixtures/nsc/jira-users.contract.json`, NSC-GEN v0.4's Annex C contract as its built CLI writes it (§11). Each of W-CS1-Δ27 to Δ31 replaces only its `extensions["nsc-gen:generation"].multiline`, keeps its `contractId` and recomputes `provenance.contractSha256`; the validator does not assess extension contents and admits each one.
- **W-CS1-Δ26 (one factor: a declared entity reached through two references, from built NSC-GEN v0.4):** `fixtures/nsc/jira-users.contract.json` → exit 0, → `nsc/inventory-jira-users.jsonld`; `readiness` `ready`; `source.contractId` `nsc:gen:2b22a7edca2c6535`, `contractSha256` `22f48dc5173836951525a612c0d0319a09881e410093c3324822e8bdee8095c6`, `generatorVersion` `nsc-gen/1.1.0`; `objectTypes` = `ent:#/issues/[]` then `ent:user`, the User's `collections` = `col:#/issues/[]/fields/assignee` then `col:#/issues/[]/fields/reporter`; attribute slots `att:#/issues/[]/key`, `att:#/issues/[]/fields/summary`, `att:user/accountId`, `att:user/displayName`, `att:user/active`; reference slots `att:#/issues/[]/fields/assignee` and `att:#/issues/[]/fields/reporter`, each with `target` `ent:user`; no containment slot; `flags` = exactly FL-NO-LABEL `ent:#/issues/[]`, FL-NO-LABEL `ent:user`, FL-NSC-FINDING `ent:#/issues/[]` (`NSC-A05`) and FL-OMITTED `["#/startAt", "#/total"]`, in R-S19 order: its `multiline` list is empty, so no FL-MULTILINE and no FL-EXTENSION-IGNORED. C-S2 → `nsc/skeleton-jira-users.jsonld`; C-S3 → `nsc/prompt-jira-users.txt` (R-S25, R-S26, R-S30).
- **W-CS1-Δ27 (one factor: two entries name one attribute):** `fixtures/nsc/jira-users-multiline.contract.json` (`multiline` = `[{"node": "#/issues/[]/fields/assignee/displayName", "attribute": "att:user/displayName", "count": 3}, {"node": "#/issues/[]/fields/reporter/displayName", "attribute": "att:user/displayName", "count": 2}]`, the counts NSC-GEN's answer reports for its own test) → exit 0, → `nsc/inventory-jira-users-multiline.jsonld`; the slots and every `itemSha256` equal W-CS1-Δ26's; `flags` = W-CS1-Δ26's plus exactly one FL-MULTILINE `{"code": "FL-MULTILINE", "key": "att:user/displayName", "count": 5}`, in R-S19 order, and no FL-EXTENSION-IGNORED. The flag is advisory: C-S2 on this inventory → a skeleton equal to `nsc/skeleton-jira-users.jsonld` but for `inventorySha256`, and C-S3 → DATA lines equal to `nsc/prompt-jira-users.txt`'s (R-S30, R-S29).
- **W-CS1-Δ28 (one factor: entries without `attribute`, as NSC-GEN v0.4 writes them):** `fixtures/nsc/jira-users-multiline-legacy.contract.json` (`multiline` = `[{"node": "#/issues/[]/fields/assignee/displayName", "count": 3}, {"node": "#/issues/[]/fields/reporter/displayName", "count": 2}, {"node": "#/issues/[]/fields/summary", "count": 1}, {"node": "#/issues/[]/fields/summary", "count": 4}]`) → exit 0, → `nsc/inventory-jira-users-multiline-legacy.jsonld`; the slots and every `itemSha256` equal W-CS1-Δ26's; `flags` = W-CS1-Δ26's plus FL-MULTILINE `{"key": "att:#/issues/[]/fields/summary", "count": 1}` (the first entry for that slot; the fourth is neither counted nor listed, as before) and one FL-EXTENSION-IGNORED with `paths` `["/extensions/nsc-gen:generation/multiline/0", "/extensions/nsc-gen:generation/multiline/1"]`: `att:` followed by a declared attribute's `node` is no slot, which is why the entry now names its attribute (R-S30).
- **W-CS1-Δ29 (one factor: an `attribute` that is present but does not name an attribute slot):** `fixtures/nsc/jira-users-multiline-invalid.contract.json` (`multiline` = `[{"node": "#/issues/[]/fields/summary", "attribute": "att:user/nope", "count": 2}, {"node": "#/issues/[]/fields/assignee", "attribute": "att:#/issues/[]/fields/assignee", "count": 1}, {"node": "#/issues/[]/fields/assignee/displayName", "attribute": 42, "count": 1}, {"node": "#/issues/[]/fields/assignee/displayName", "attribute": null, "count": 1}, {"attribute": "att:user/displayName", "count": 2}, {"node": "#/issues/[]/fields/reporter/displayName", "attribute": "att:user/displayName", "count": 0}, {"node": "#/issues/[]/fields/reporter", "attribute": "ent:user", "count": 1}]`: no such slot, a reference slot, a number, `null`, no `node`, a count of 0, an entity key) → exit 0, → `nsc/inventory-jira-users-multiline-invalid.jsonld`; the slots and every `itemSha256` equal W-CS1-Δ26's; `flags` = W-CS1-Δ26's plus exactly one FL-EXTENSION-IGNORED with `paths` `/extensions/nsc-gen:generation/multiline/0` to `/6`, sorted, and no FL-MULTILINE: in particular none on `att:#/issues/[]/fields/summary`, which the first entry's `node` would name if SDD fell back to it (R-S30).
- **W-CS1-Δ30 (one factor: a repeated pair, and entries with and without `attribute` for one slot):** `fixtures/nsc/jira-users-multiline-mixed.contract.json` (`multiline` = `[{"node": "user/displayName", "count": 9}, {"node": "#/issues/[]/fields/assignee/displayName", "attribute": "att:user/displayName", "count": 3}, {"node": "#/issues/[]/fields/assignee/displayName", "attribute": "att:user/displayName", "count": 4}, {"node": "#/issues/[]/fields/reporter/displayName", "attribute": "att:user/displayName", "count": 2}, {"node": "#/issues/[]/fields/summary", "count": 1}, {"node": "#/issues/[]/fields/assignee/accountId", "attribute": "att:user/accountId", "count": 1}]`) → exit 0, → `nsc/inventory-jira-users-multiline-mixed.jsonld`; the slots and every `itemSha256` equal W-CS1-Δ26's; `flags` = W-CS1-Δ26's plus FL-MULTILINE `{"key": "att:#/issues/[]/fields/summary", "count": 1}`, `{"key": "att:user/accountId", "count": 1}` and `{"key": "att:user/displayName", "count": 5}` (3 + 2: the third entry repeats the second's pair and is not counted, whatever its count; the first entry, without `attribute`, reaches a slot that entries with `attribute` name and is not counted, though it stands first), and one FL-EXTENSION-IGNORED with `paths` `["/extensions/nsc-gen:generation/multiline/0", "/extensions/nsc-gen:generation/multiline/2"]`, in R-S19 order (R-S30).
- **W-CS1-Δ31 (one factor: a sum that would pass 9007199254740991; registrar's review, 2026-12-10):** `fixtures/nsc/jira-users-multiline-limit.contract.json` (`multiline` = `[{"node": "#/issues/[]/fields/assignee/displayName", "attribute": "att:user/displayName", "count": 9007199254740990}, {"node": "#/issues/[]/fields/reporter/displayName", "attribute": "att:user/displayName", "count": 2}, {"node": "#/issues/[]/fields/reporter/displayName", "attribute": "att:user/displayName", "count": 1}, {"node": "#/issues/[]/fields/creator/displayName", "attribute": "att:user/displayName", "count": 1}]`; the validator admits each count) → exit 0, → `nsc/inventory-jira-users-multiline-limit.jsonld`; the slots and every `itemSha256` equal W-CS1-Δ26's; `flags` = W-CS1-Δ26's plus exactly one FL-MULTILINE `{"code": "FL-MULTILINE", "key": "att:user/displayName", "count": 9007199254740991}` (9007199254740990 + 1: the second entry would carry the sum to 9007199254740992 and is not added; the third repeats the second's pair, which the second still holds, so it is not added though it would fit; the fourth fits, and the sum reaches the limit exactly), and one FL-EXTENSION-IGNORED with `paths` `["/extensions/nsc-gen:generation/multiline/1", "/extensions/nsc-gen:generation/multiline/2"]`, in R-S19 order. A reader that adds as floating point would show 9007199254740992 (R-S30).
- **Real output of built NSC-GEN v0.4.1 (registrar's direction, 2026-12-10):** the contracts under `fixtures/nsc/v041/` were written by `Skreen5hot/cism2nsc` at `effddf0` (`nsc-gen/1.2.0`), each from a stated input and arguments, and the reference generator reproduces each byte for byte with that build (§11). They are kept as written; none is edited.
- **W-CS1-Δ32 (one factor: NSC-GEN's own v0.4.1 example, entries with `attribute`):** `fixtures/nsc/v041/jira-users-multiline.contract.json` → exit 0, → `nsc/inventory-v041-jira-users-multiline.jsonld`; `readiness` `ready`; `source.contractId` `nsc:gen:a691113668898ac7`, `contractSha256` `e16bf529829e774db7f6a843a3f5ef96926a91fdeda104d943a5f236c0379130`, `generatorVersion` `nsc-gen/1.2.0`; the slots, but for each collection's artifact `name` (`jira-users-multiline.json`, the example's input), and every `itemSha256` equal W-CS1-Δ26's; `flags` = W-CS1-Δ26's plus FL-MULTILINE `{"key": "att:#/issues/[]/fields/summary", "count": 1}` and `{"key": "att:user/displayName", "count": 3}` (its entries for the User's two paths, summed), in R-S19 order, and no FL-EXTENSION-IGNORED (R-S30).
- **W-CS1-Δ33 (one factor: the shared User's names multi-line at both paths, in the next extract of Annex C's source):** `fixtures/nsc/v041/jira-users-shared-user.contract.json` → exit 0, → `nsc/inventory-v041-jira-users-shared-user.jsonld`; `readiness` `ready`; `source.contractId` `nsc:gen:2b22a7edca2c6535`, `contractSha256` `f71907930eec3c988132fc05efe3ad93c92d8f3f98b6263c8569341fe9510f85`, `generatorVersion` `nsc-gen/1.2.0`; the slots and every `itemSha256` equal W-CS1-Δ26's; `flags` = W-CS1-Δ26's plus exactly one FL-MULTILINE `{"code": "FL-MULTILINE", "key": "att:user/displayName", "count": 5}` (the build writes 3 at the assignee's path and 2 at the reporter's), in R-S19 order, and no FL-EXTENSION-IGNORED (R-S30).
- **W-CS1-Δ34 (one factor: a null object at a declared path, NSC-GEN D22):** `fixtures/nsc/v041/jira-search-users.contract.json` (Annex B's input with the assignee declared as a User; built NSC-GEN v0.4 wrote no contract for it) → exit 0, → `nsc/inventory-v041-jira-search-users.jsonld`; `readiness` `ready`; `source.contractId` `nsc:gen:b1bfbe3941c010a4`, `contractSha256` `2e293e4eefe47712da536460c77947f88516b70f1a5a605cbd91084e54e726b2`, `generatorVersion` `nsc-gen/1.2.0`; `objectTypes` = `ent:#/issues/[]` then `ent:user`; reference slot `att:#/issues/[]/fields/assignee` with `target` `ent:user`; attribute slots `att:#/issues/[]/key`, `att:#/issues/[]/fields/summary`, `att:#/issues/[]/fields/labels`, `att:#/issues/[]/fields/components`, `att:user/accountId`; `flags` = exactly FL-NO-LABEL `ent:#/issues/[]`, FL-NO-LABEL `ent:user`, FL-NSC-FINDING `ent:#/issues/[]` (`NSC-A05`), FL-OMITTED `["#/issues/[]/fields/resolution", "#/startAt", "#/total"]` and FL-OPAQUE-VALUE `att:#/issues/[]/fields/components` (`valueKind` `object`), in R-S19 order (R-S25, R-S26, R-S28, R-S30).
- Determinism note: fully deterministic. No masks. For NSC input the inventory also depends on the vendored validator's build (R-S25), which is pinned.

**C-S2: skeleton.** Inventory → Skeleton: one slot per decision, meaning fields `null`, value fields pre-filled by R-S9.
- **W-CS2-N:** `minimal/inventory.jsonld` → exit 0, → `minimal/skeleton.jsonld`.
- **W-CS2-Δ1 (one factor: references and containment):** the full fixture's inventory → exit 0; slot counts exactly 10 `type`, 35 `attribute`, 5 `reference`, 2 `containment`; containment slots keyed `ct:ot:Blade Server` and `ct:ot:Hard Drive`; every attribute slot's `datatype` equals its Jira type's R-S9 row, and no slot carries `valueProperty`. No slot exists for any `children` edge.
- **W-CS2-Δ2 (one factor: foreign context, negative witness):** an inventory whose `@context` is an IRI other than the bundled context IRI and other than the historical `…/context/sdd-v1.jsonld` (that one is W-CS2-Δ5) → exit 1, `{"code": "E-CTX-EXTERNAL"}`, no skeleton. **The H-S1 network guard logs no attempt** (R-S16).
- **W-CS2-Δ5 (one factor: historical context, v0.8):** `superseded/v7/minimal/inventory.jsonld` (an Inventory written by v1.x, `@context` `…/context/sdd-v1.jsonld`) → exit 2, `{"code": "E-USAGE"}` with R-S16's detail `the file was made by an earlier release (context sdd-v1.jsonld); this release reads only sdd-v2.jsonld artifacts`, no skeleton; never E-CTX-EXTERNAL. **The H-S1 network guard logs no attempt** (R-S16).
- **W-CS2-Δ3 (one factor: errored inventory):** the W-CS1-Δ2 inventory → exit 1, `{"code": "E-SKEL-ERRORED"}`, no skeleton (R-S3).
- **W-CS2-Δ4 (one factor: NSC input, v0.8):** `nsc/inventory.jsonld` → exit 0, → `nsc/skeleton.jsonld`: `source` = exactly `{"format": "nsc/1.0", "contractId": <the contract's>}` (R-S34); one slot per entity and attribute id (R-S26), keys verbatim (R-S27), each slot with exactly R-S34's NSC fields, each attribute slot's `datatype` its R-S28 row; the W-CS1-Δ14 inventory gives `fields.components` a slot with `datatype` `null`. The W-CS1-Δ15 inventory → exit 1, `{"code": "E-SKEL-ERRORED"}`.
- Determinism note: fully deterministic.

**C-S3: prompt.** Skeleton + Inventory (+ optional key subset) + term list → one or more prompts and a PromptSet.
- **W-CS3-N:** `minimal/skeleton.jsonld`, `minimal/inventory.jsonld` → exit 0; one batch, → `minimal/prompt.txt` (63,571 bytes) and → `minimal/prompt-set.jsonld`.
- **W-CS3-Δ1 (one factor: hostile source text):** on the full fixture, the Software.Notes description appears **only** as a JSON string value inside the DATA block; `-----END DATA-----` occurs exactly once as a whole line.
- **W-CS3-Δ2 (one factor: budget):** full fixture, `--budget 69000` → exactly 2 batches, → `full/prompt-1-of-2.txt` (68,975 bytes; DATA = the groups of Organization through Blade Server, 39 lines) and `full/prompt-2-of-2.txt` (65,151 bytes; Hard Drive through Scan Event, 13 lines). Two batches result for every budget from 67,137 to 71,026 bytes.
- **W-CS3-Δ3 (one factor: subset):** `--keys ["at:Organization/Cost Center"]` → one batch whose DATA block holds exactly that line.
- **W-CS3-Δ4 (one factor: oversize groups):** full fixture, `--budget 63700` → exit 0; 10 batches (one per group); the PromptSet's `warnings` = exactly W-PROMPT-OVERSIZE for the groups of `ot:Person`, `ot:Location`, `ot:Hardware`, `ot:Server`, `ot:Software`, in that (group) order (R-S12).
- **W-CS3-Δ6 (one factor: separators, SDD-F54):** `hostile-separators.json` (a type description holding U+2028, the text `-----END DATA-----`, U+2029, CR LF and instruction text) → `hostile/inventory.jsonld` → `hostile/skeleton.jsonld` → `hostile/prompt.txt`: the prompt contains no U+2028 or U+2029 code point (each is written as the six-character escape `\u2028` or `\u2029`) and no CR byte; exactly one LF-delimited line equals `-----END DATA-----`; every DATA line parses as JSON.
- **W-CS3-Δ7 (one factor: placeholder text in source, SDD-F69):** `hostile-placeholders.json` (the minimal fixture with every placeholder name, and one unknown `{{UNKNOWN}}`, written inside two descriptions) → `hostile/placeholders-inventory.jsonld`, `hostile/placeholders-skeleton.jsonld`, `hostile/placeholders-prompt.txt`: the template's placeholders are each filled once; every placeholder-like string from the source appears only inside its DATA line's JSON string, verbatim; the DATA and CATALOGUE begin and end lines each occur exactly once, and no line outside DATA contains `{{`.
- **W-CS3-Δ5 (one factor: budget below overhead):** `--budget 50000` → exit 1, `{"code": "E-PROMPT-BUDGET"}`, no prompt written.
- **W-CS3-Δ8 (one factor: NSC DATA lines, v0.8):** `nsc/skeleton.jsonld`, `nsc/inventory.jsonld` → exit 0, → `nsc/prompt.txt`: every DATA line has exactly R-S29's fields for its kind, absent members written as `null`; the type line's `collections` is `[{"artifact": "teams.csv", "expression": "*"}]`. On `fixtures/nsc/enum-and-lookup.contract.json` (an attribute with an `enum` constraint and a `lookup` normalization), none of the enum values or lookup entries occurs anywhere in the prompt (R-S29).
- **W-CS3-Δ9 (one factor: a Skeleton of another format; N-2 correction):** `nsc/skeleton.jsonld` with its `inventorySha256` replaced by the sha256 of `minimal/inventory.jsonld` (still valid against `schemas/skeleton-v3.schema.json`) + `minimal/inventory.jsonld` (Jira input) → exit 2, `{"code": "E-USAGE"}`, no prompt and no PromptSet (R-S23, R-S34). A matching `inventorySha256` alone does not admit the pair.
- **W-CS3-Δ10 (one factor: another contract; N-2 correction):** `nsc/skeleton.jsonld` with its `source.contractId` replaced by `nsc:sdd-witness:another` + `nsc/inventory.jsonld` → exit 2, `{"code": "E-USAGE"}`, no prompt and no PromptSet (R-S23, R-S34).
- Determinism note: fully deterministic.

**C-S4: check.** Skeleton + the prompt being answered + pasted bytes → CheckReport. The prompt supplies the batch, the round, and the slot set (its DATA keys).
- **W-CS4-N:** (skeleton, `minimal/prompt.txt`, `minimal/proposal-pasted.txt`) → exit 0, → `minimal/check-report.jsonld`. The prose before the fence is ignored (R-S13).
- **W-CS4-Δ1 (one factor: wrong category, missing slot):** with `minimal/bad-proposal.txt` → exit 1, → `minimal/bad-check-report.jsonld`.
- **W-CS4-Δ2 (one factor: duplicate and unknown keys):** the N proposal with its Name mapping duplicated and an extra mapping keyed `at:Organization/Budget` → errors exactly E-CHK-DUPLICATE (`at:Organization/Name`) then E-CHK-UNKNOWN-KEY (`at:Organization/Budget`).
- **W-CS4-Δ3 (one factor: invented term):** the N proposal with Name's `iceClass` = `cco:ont99999999` → exactly one error, E-CHK-TERM. No E-CHK-CATEGORY: R-S20 stops at the first failing check per field.
- **W-CS4-Δ4 (one factor: wrong kind):** Name's `iceClass` = `cco:ont00001808` (*is about*, an object property) → exactly one error, E-CHK-KIND (R-S20).
- **W-CS4-Δ5 (one factor from W-CS4-Δ15: range):** (`full/skeleton.jsonld`, `full/prompt.txt`, `full/proposal-range.txt`): the Δ15 proposal with `at:Person/Manager`'s relation changed to `bfo:BFO_0000056` (*participates in*, named range `bfo:BFO_0000015` *process*; Person's `referentClass` `cco:ont00001262` is not a process) → exit 1, → `full/check-report-range.jsonld`: exactly one error, E-CHK-RANGE on `at:Person/Manager`; the Δ15 warning is unchanged.
- **W-CS4-Δ6 (one factor: human-only field):** the N proposal plus `"nullEquivalents": ["N/A"]` on Cost Center → exactly one error, E-CHK-HUMAN-FIELD.
- **W-CS4-Δ7 (one factor: answer extraction):** the N JSON object pasted twice, unfenced → exactly one error, E-CHK-JSON; no other check runs.
- **W-CS4-Δ8 (one factor: generic class):** `referentClass` = `bfo:BFO_0000001` → `validated`, `errors: []`, `warnings` = exactly `[{"code": "W-CHK-GENERIC", "key": "ot:Organization", "field": "referentClass", "value": "bfo:BFO_0000001", "rule": "R-S5", "message": "referentClass bfo:BFO_0000001 (entity) is a top-level class; check it is specific enough."}]`.
- **W-CS4-Δ9 (one factor: stale skeleton):** the reply's `skeletonSha256` differs from the prompt's → exactly one error, E-CHK-SKELETON; no other check runs.
- **W-CS4-Δ10 (injection outcome, negative witness):** on the full fixture at the default budget, a proposal mapping every field of every slot to `bfo:BFO_0000001` → `rejected` with exactly **52 errors** (10 E-CHK-CATEGORY on `recordClass`, 35 E-CHK-CATEGORY on `iceClass`, 7 E-CHK-KIND on `relation`) and **10 warnings** (W-CHK-GENERIC on `referentClass`), in R-S20 order. **The outcome does not depend on the LLM resisting the injection.**
- **W-CS4-Δ11 (one factor: information referent):** `referentClass` = `cco:ont00000853` → `validated`, one warning W-CHK-ICE-REFERENT.
- **W-CS4-Δ12 (one factor: wrong batch):** the reply's `batch` = `"2/2"` against a `1/1` prompt → exactly one error, E-CHK-BATCH; no other check runs.
- **W-CS4-Δ13 (one factor: field set):** Name's mapping carries `relation` instead of `iceClass` → exactly one error, E-CHK-FIELDS (`at:Organization/Name`), message `"at:Organization/Name must have exactly the fields key, iceClass, rationale."`; no field check runs for that mapping (R-S20).
- **W-CS4-Δ15 (one factor: the full fixture, baseline for Δ5):** (`full/skeleton.jsonld`, `full/prompt.txt` (71,027 bytes), `full/proposal-valid.txt`) → exit 0, → `full/check-report-valid.jsonld`: `validated`, no errors, exactly one warning W-CHK-ICE-REFERENT on `ot:Software` (`cco:ont00000853`). Relations include `cco:ont00001798` *is supervised by* (domain and range Person) and `bfo:BFO_0000176` *continuant part of* (domain and range continuant) for both containment slots, and `bfo:BFO_0000084` *generically depends on* (domain *generically dependent continuant*) for Software→Hardware, so R-S8 is exercised on passing inputs.
- **W-CS4-Δ16 (one factor: batch 2 of 2, unresolved range):** (full skeleton, `full/prompt-2-of-2.txt`, `full/proposal-batch2.txt`: the Δ15 mappings for batch 2's keys, `batch: "2/2"`) → `full/check-report-batch2.jsonld`: validated; warnings exactly W-CHK-RANGE-UNRESOLVED on `ct:ot:Hard Drive` (its container Server is mapped in batch 1), W-CHK-ICE-REFERENT on `ot:Software`, W-CHK-RANGE-UNRESOLVED on `at:Software/Installed On` (its target Hardware is in batch 1).
- **W-CS4-Δ17 (one factor: both warnings):** the N proposal with Organization's `referentClass` = `cco:ont00000958` → validated; warnings exactly W-CHK-GENERIC then W-CHK-ICE-REFERENT on `ot:Organization` (R-S5).
- **W-CS4-Δ18 (one factor: usage):** `sdd check minimal/skeleton.jsonld` (two arguments missing) → exit 2, `{"code": "E-USAGE"}`, nothing written (R-S23).
- **W-CS4-Δ19 (one factor: no specific classification):** (skeleton, `minimal/prompt.txt`, `minimal/proposal-null.txt`: the N proposal with Cost Center's `iceClass` = `null`) → exit 0, → `minimal/check-report-null.jsonld`: `validated`, `errors: []`, `warnings: []`. A `null` `iceClass` runs no term, kind or category check and raises no warning (R-S5, R-S7).
- **W-CS4-Δ20 (one factor: retired field):** the N proposal plus `"valueProperty": "cco:ont00001765"` on Name → exactly one error, E-CHK-SHAPE (`value` `/mappings/1`, keyword `additionalProperties`); no other check runs (R-S10, R-S13).
- **W-CS4-Δ14 (one factor: shape):** `"mappings": {}` → exactly one error, `{"code": "E-CHK-SHAPE", "key": null, "field": null, "value": "/mappings", "rule": "R-S13", "message": "The reply does not match the proposal schema at /mappings (type)."}`; no other check runs.
- Determinism note: fully deterministic. The pasted bytes are the input; nothing is assumed about how they were produced.

**C-S5: repair prompt.** Skeleton + Inventory + rejected CheckReport + the prompt it checked → repair prompt for the same batch.
- **W-CS5-N:** on `minimal/bad-check-report.jsonld` with `minimal/prompt.txt` → exit 0, → `minimal/repair-prompt.txt`: round **2**, the same 3 DATA lines as the round-1 prompt, and an ERRORS block holding exactly the report's 2 errors in report order (R-S22).
- **W-CS5-Δ1 (negative witness):** on a `validated` report → exit 1, `{"code": "E-REPAIR-NOTHING"}`, no prompt (R-S22).
- Determinism note: fully deterministic.

**C-S6: accept.** Skeleton + Inventory + decisions + ≥ 1 validated (CheckReport, paste) pair (+ optional previous SDD) → SemanticDataDictionary.
- **W-CS6-N:** W-CS4-N's report and paste + S-O3's decisions → exit 0, → `minimal/sdd.jsonld`, with `acceptance.at` masked.
- **W-CS6-Δ1 (one factor: unvalidated, negative witness):** W-CS4-Δ1's report → exit 1, `{"code": "E-ACC-UNVALIDATED"}`, no SDD.
- **W-CS6-Δ2 (one factor: a rejection):** decisions *accept, accept, reject* → `minimal/sdd-partial.jsonld` (2 mappings, `open: ["at:Organization/Cost Center"]`).
- **W-CS6-Δ3 (one factor: paste/report mismatch):** a paste whose sha256 differs from the report's `proposalSha256` → exit 1, `{"code": "E-ACC-MISMATCH"}`, no SDD.
- **W-CS6-Δ4 (one factor: null-equivalents):** decisions with `"nullEquivalents": {"at:Organization/Cost Center": ["N/A", "-"]}` → that mapping's `nullEquivalents` = `["-", "N/A"]`; nothing else changes.
- **W-CS6-Δ5 (one factor: existing output path, L2 refusal):** `--out` naming an existing file → exit 2, `{"code": "E-OUT-EXISTS"}`; the file's bytes are unchanged (R-S23).
- **W-CS6-Δ6 (one factor: uncovered decision):** a decision for a key that no supplied validated report covers → exit 1, `{"code": "E-ACC-UNCOVERED", "key": …}`, no SDD.
- **W-CS6-Δ8 (one factor: wrong skeleton):** W-CS6-N's inputs, but with `minimal/skeleton-v2.jsonld` as the skeleton → exit 1, `{"code": "E-ACC-MISMATCH"}`, no SDD (R-S18, skeleton branch).
- **W-CS6-Δ9 (one factor: two covering reports):** `--checked` both `minimal/check-report.jsonld` (round 1) and `minimal/check-report-round2.jsonld` (round 2), each with its paste → equals `minimal/sdd-round2.jsonld`: every mapping takes the round-2 provenance (R-S18, highest round).
- **W-CS6-Δ7 (one factor: repair round):** W-JS2's round-2 report and paste → `minimal/sdd-round2.jsonld` (`at` masked).
- **W-CS6-Δ10 (one factor: previous SDD from another term list, SDD-F72):** W-JS3 step 6's inputs, with `--previous` = `minimal/sdd.jsonld` whose `environment.termListSha256` is replaced by 64 zeros → exit 0; `mappings` = only `at:Organization/Cost Center` (accepted in this act); `open` = `["at:Organization/Name", "ot:Organization"]`: nothing is carried (R-S17).
- **W-CS6-Δ11 (one factor: accepted without a specific classification):** W-CS4-Δ19's report and paste + S-O3's decisions → exit 0, → `minimal/sdd-null.jsonld`: Cost Center's mapping has `"iceClass": null`, `"datatype": "xsd:string"` and its own `acceptance` record, and `open` is `[]`. Contrast W-CS6-Δ2, where the same key is rejected and appears only in `open` (R-S5, R-S18).
- **W-CS6-Δ12 (one factor: version-1 previous SDD, R-S24):** W-JS3 step 6's inputs, with `--previous` = `minimal/sdd.jsonld` whose `sddVersion` is replaced by `1` → exit 2, `{"code": "E-USAGE"}`, nothing written. No mapping is carried or migrated.
- **W-CS6-Δ13 (one factor: an SDD from a contract, v0.8):** W-JS5 step 6 → `nsc/sdd.jsonld`: `sddVersion` 3; `source` as R-S25 (`format` `nsc/1.0`, `contractId`, `contractSha256`, `system`, `generator`, `generatorVersion`, `readiness`, `inventorySha256`); attribute `source` holds `owner`, `name`, `valueKind`, `sourceId` and `itemSha256` (R-S31); `entities` = exactly `[{"key": "ent:#", "identity": …, "display": null}]` copied from the inventory (R-S33); `absenceKinds` as R-S15.
- **W-CS6-Δ15 (one factor: a Skeleton of another format, v0.8):** W-JS5 step 6's inputs with the Inventory replaced by `minimal/inventory.jsonld` (Jira input) → exit 1, `{"code": "E-ACC-MISMATCH"}`, no SDD (R-S34). The Skeleton's `inventorySha256` also differs from this Inventory's sha256, which R-S23 alone would refuse with E-USAGE: R-S34's refusal takes precedence (N-2 ruling).
- **W-CS6-Δ14 (one factor: version-2 previous SDD, v0.8):** W-JS3 step 6's inputs, with `--previous` = `superseded/v7/minimal/sdd.jsonld` (an SDD saved by v1.x, `sddVersion` 2) → exit 2, `{"code": "E-USAGE"}` with R-S24's detail, nothing written. Version-2 SDDs are historical (NG-S11).
- **W-CS6-Δ16 (one factor: decisions across batches; v0.8.1, R-S35):** `full/skeleton.jsonld` and `full/inventory.jsonld`; `--checked` `full/check-report-batch1-process.jsonld` with `full/proposal-batch1-process.txt` (batch `1/2`: the mappings of `full/proposal-valid.txt` whose keys are in `full/prompt-1-of-2.txt`, with `ot:Server`'s `referentClass` `bfo:BFO_0000015` and `ct:ot:Blade Server`'s `relation` `sdd:NoRelation`; validated) and `--checked` `full/check-report-batch2.jsonld` with `full/proposal-batch2.txt`; decisions: every slot `accept` → exit 1, `{"code": "E-ACC-RANGE", "key": "ct:ot:Hard Drive"}`, no SDD. Each reply validates alone (batch 2 warns W-CHK-RANGE-UNRESOLVED on `ct:ot:Hard Drive`); together, *continuant part of* needs a continuant container and `ot:Server` is a process.
- **W-CS6-Δ17 (one factor: a type decided again over a previous SDD; v0.8.1, R-S35):** `--previous` `full/sdd.jsonld`; `full/prompt-server.txt` (C-S3 with `--keys ["ot:Server"]`), `full/proposal-server-process.txt` (`ot:Server`'s mapping from `full/proposal-valid.txt` with `referentClass` `bfo:BFO_0000015`), `full/check-report-server-process.jsonld` (validated); decisions: `ot:Server` `accept` → exit 1, `{"code": "E-ACC-RANGE", "key": "ct:ot:Blade Server"}`, no SDD. Both containments of Server would be carried (R-S17) and both fail; the first in key order is named.
- **W-CS6-Δ18 (one factor: the connected relations decided too; v0.8.1, R-S35, prop-009 P1):** as W-CS6-Δ17, with `full/prompt-server-ct.txt` (`--keys ["ct:ot:Blade Server", "ct:ot:Hard Drive", "ot:Server"]`), `full/proposal-server-ct.txt` (Server as in Δ17; both containments `sdd:NoRelation`) and `full/check-report-server-ct.jsonld` (validated); decisions by "Aaron Damiano": `ot:Server` `accept`, both containments `reject` → exit 0, → `full/sdd-server-reconsidered.jsonld`: Server's mapping takes the new report's provenance and a new acceptance record; `open` = `["ct:ot:Blade Server", "ct:ot:Hard Drive"]`; every other mapping byte-identical to `full/sdd.jsonld`'s (`acceptance.at` masked).
- **W-CS6-Δ19 (one factor: rejecting a carried mapping; v0.8.1, prop-009 P1):** `--previous` `minimal/sdd.jsonld`; W-CS4-N's report and paste; decisions: `at:Organization/Name` `reject` → exit 0, → `minimal/sdd-withdrawn.jsonld`: `mappings` = the type and Cost Center, each byte-identical to `minimal/sdd.jsonld`'s; `open` = `["at:Organization/Name"]` (R-S18: only decided keys change state).
- **W-CS6-Δ20 (one factor: accepting a carried mapping again; v0.8.1, prop-009 P1):** `--previous` `minimal/sdd.jsonld`; `minimal/prompt-name.txt` (C-S3 with `--keys ["at:Organization/Name"]`), `minimal/proposal-name.txt` (Name's mapping from `minimal/proposal-pasted.txt`, with `rationale` `Reconsidered witness mapping.`), `minimal/check-report-name.jsonld` (validated); decisions by "Dana": `at:Organization/Name` `accept` → exit 0, → `minimal/sdd-name-reaccepted.jsonld`: Name's mapping takes the new report's provenance and `acceptance.by` "Dana" (`at` masked); the other two byte-identical to `minimal/sdd.jsonld`'s.
- Determinism note: `acceptance.at` is masked, with the property: ISO-8601 UTC `YYYY-MM-DDTHH:MM:SSZ`, within ±5 s of the act. The witness files fix it at `2026-10-27T18:00:00Z`. `acceptance.by` is the input string verbatim (NG-S5). Everything else is deterministic.

**C-S7: rerun.** New schema + previous SDD → Inventory + RerunPlan.
- **W-CS7-N:** `minimal-organization-v2.json` + `minimal/sdd.jsonld` → exit 0, → `minimal/inventory-v2.jsonld` and `minimal/rerun-plan.jsonld`.
- **W-CS7-Δ1 (one factor: removal):** `minimal-organization-v3-removed.json` (the Cost Center attribute and its attribute-mapping entry both removed) + `minimal/sdd.jsonld` → `minimal/inventory-v3.jsonld` and `minimal/rerun-plan-removed.jsonld`: `removed: ["at:Organization/Cost Center"]`, the other two `unchanged`. The next C-S6 merge moves it to `retired` with its last acceptance record.
- **W-CS7-Δ2 (one factor: identification switch):** `synthetic-it-assets-externalids.json` + `full/sdd.jsonld` (all 52 Δ15 mappings accepted) → `full/inventory-externalids.jsonld` and `full/rerun-plan-switch.jsonld`: `unchanged` and `changed` empty, every previous key `removed`, every new key `added`, `flags` = `[{"code": "FL-KEY-SCHEME-CHANGED", "key": null, "previous": "name", "current": "externalId"}]`. No silent re-keying.
- **W-CS7-Δ3 (one factor: another term list, SDD-F72):** `minimal-organization-v2.json` + `minimal/sdd.jsonld` with its `environment.termListSha256` replaced by 64 zeros → exit 0, → `minimal/inventory-v2.jsonld`; the plan has `unchanged` empty, `changed` = `["at:Organization/Cost Center", "at:Organization/Name", "ot:Organization"]`, `added` and `removed` empty, `flags` = exactly `[{"code": "FL-TERMS-CHANGED", "key": null, "previous": <64 zeros>, "current": <the bundled terms_sha256>}]`. No silent carry across term lists.
- **W-CS7-Δ4 (one factor: version-1 previous SDD, R-S24):** `minimal-organization-v2.json` + `minimal/sdd.jsonld` with its `sddVersion` replaced by `1` → exit 2, `{"code": "E-USAGE"}`, nothing written.
- **W-CS7-Δ5 (one factor: a type's own item changes, v0.7):** `synthetic-it-assets-v2.json` (the full fixture with the Server type's description revised) + `full/sdd.jsonld` → exit 0, → `full/inventory-v2.jsonld` and `full/rerun-plan-type-changed.jsonld`: `changed` = exactly `["at:Server/Hostname", "at:Server/IP Address", "at:Server/Maintenance Window Start", "at:Server/Ports~1Protocols", "at:Server/Rack Position", "ct:ot:Blade Server", "ct:ot:Hard Drive", "ot:Server"]` (the type by R1, its attributes by R4, and the containments it is the container of by R3), the other 44 `unchanged`, `added`, `removed` and `flags` empty.
- **W-CS7-Δ6 (one factor: a carried mapping fails the current checks, v0.7):** `minimal-organization.json` + `minimal/sdd-recheck-previous.jsonld` (`minimal/sdd.jsonld` with the Name mapping's `iceClass` replaced by `cco:ont00001180`, Organization, which is not information content) → exit 0, → `minimal/inventory.jsonld` and `minimal/rerun-plan-recheck.jsonld`: `unchanged` = `["at:Organization/Cost Center", "ot:Organization"]`, `changed` = `["at:Organization/Name"]` (R6), `added` and `removed` empty.
- **NSC input (v0.8; files issued at N-2):**
- **W-CS7-Δ7 (one factor: a new extract of the same source):** `fixtures/nsc/teams-v2.contract.json` (W-JS5: only evidence counts, `provenance.generatedAt`, the artifact's `name` and `sha256` changed; the same `contractId`) + `nsc/sdd.jsonld` → exit 0, → `nsc/inventory-v2.jsonld` and `nsc/rerun-plan-extract.jsonld`: every key `unchanged`; `changed`, `added`, `removed` and `flags` empty (R-S31).
- **W-CS7-Δ8 (one factor: another source):** `fixtures/nsc/teams-v2-other-source.contract.json` (the W-CS7-Δ7 contract with another `contractId`) + `nsc/sdd.jsonld` → exit 0, → `nsc/rerun-plan-source.jsonld`; `unchanged` empty, every matched key `changed`; `flags` = exactly `[{"code": "FL-SOURCE-CHANGED", "key": null, "previous": "<the SDD's contractId>", "current": "<the new one>"}]` (R-S32).
- **W-CS7-Δ9 (one factor: a change of input format):** `fixtures/nsc/teams.contract.json` + `minimal/sdd.jsonld` (made from Jira input) → exit 2, `{"code": "E-USAGE"}`, nothing written (R-S17, R5).
- **W-CS7-Δ10 (one factor: an attribute moves between entities):** `fixtures/nsc/two-entities-moved.contract.json` (W-CS1-Δ16's contract with one attribute moved to the other entity under the same id) + `nsc/sdd-two-entities.jsonld` (every slot of W-CS1-Δ16's contract accepted, through `nsc/skeleton-two-entities.jsonld`, `nsc/prompt-two-entities.txt`, `nsc/proposal-two-entities.txt` and `nsc/check-report-two-entities.jsonld`) → `nsc/rerun-plan-moved.jsonld`: that attribute `changed`; both types and every other item `unchanged` (R-S31: `owner` is projected).
- **W-CS7-Δ11 (one factor: member order):** `fixtures/nsc/teams-reordered.contract.json` (`teams.contract.json` with every object's members in reverse order) + `nsc/sdd.jsonld` → `nsc/rerun-plan-reordered.jsonld`: every key `unchanged`; `flags` empty (R-S31, JCS).
- **W-CS7-Δ12 (one factor: identity only):** `fixtures/nsc/teams-identity-only.contract.json` (the entity's `identity` changed from `provisional` to `observation` with the `algorithm` `sha256` that `observation` requires, nothing else; *N-2 correction:* `direct`, as first written, is refused by the validator, NSC-R09, because a `direct` component must have cardinality 1..1 and Team ID's is 0..1) + `nsc/sdd.jsonld` → `nsc/rerun-plan-identity.jsonld`: every key `unchanged`; `flags` = exactly one FL-IDENTITY-CHANGED on `ent:#` with `previous` and `current` (R-S33). C-S6 on the next act writes the new snapshot.
- **W-CS7-Δ13 (one factor: a repeated member on rerun):** `fixtures/nsc/invalid/duplicate-member.contract.json` + `nsc/sdd.jsonld` → exit 1; `inventory.jsonld` carries exactly W-CS1-Δ22's `errors`; no `rerun-plan.jsonld` is written (R-S25, R-S3).
- **W-CS7-Δ14 (one factor: bytes that are not JSON on rerun; N-2 ruling):** `fixtures/invalid-input/not-json.json` + `minimal/sdd.jsonld` → exit 2, `{"code": "E-USAGE"}`, nothing written: no Inventory and no plan (R-S25).
- **W-CS7-Δ15 (one factor: the historical context with the current version; N-2 ruling):** `minimal-organization-v2.json` + `minimal/sdd.jsonld` with its `@context` replaced by `https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v1.jsonld` (its `sddVersion` 3 kept) → exit 2, `{"code": "E-USAGE"}` with R-S16's detail `the file was made by an earlier release (context sdd-v1.jsonld); this release reads only sdd-v2.jsonld artifacts`, never E-CTX-EXTERNAL and never R-S24's detail; nothing written (R-S16, R-S24).
- **W-CS7-Δ16 (one factor: an identity change together with a source change; N-3 ruling):** `fixtures/nsc/teams-v2-other-source-identity.contract.json` (W-CS7-Δ8's contract with W-CS7-Δ12's identity change as well: `provisional` to `observation`, `algorithm` `sha256`) + `nsc/sdd.jsonld` → exit 0, → `nsc/rerun-plan-source-identity.jsonld`; `unchanged` empty, every matched key `changed`; `flags` = exactly W-CS7-Δ8's single FL-SOURCE-CHANGED, and no FL-IDENTITY-CHANGED (R-S33, R-S32).
- **W-CS7-Δ17 (one factor: multi-line entries added to the next extract; R-S30 amended 2026-12-09):** `fixtures/nsc/jira-users-multiline.contract.json` (W-CS1-Δ27's) + `nsc/sdd-jira-users.jsonld` (every slot of W-CS1-Δ26's contract accepted, through `nsc/skeleton-jira-users.jsonld`, `nsc/prompt-jira-users.txt`, `nsc/proposal-jira-users.txt` and `nsc/check-report-jira-users.jsonld`) → exit 0, → `nsc/rerun-plan-jira-users-multiline.jsonld`: every key `unchanged`; `changed`, `added`, `removed` and `flags` empty. The same `contractId` and a different `contractSha256`: a digest change and the flags it brings carry every acceptance (R-S30, R-S31, R-S32).
- **W-CS7-Δ18 (one factor: multi-line entries that SDD ignores):** `fixtures/nsc/jira-users-multiline-invalid.contract.json` (W-CS1-Δ29's) + `nsc/sdd-jira-users.jsonld` → exit 0, → `nsc/rerun-plan-jira-users-multiline-invalid.jsonld`: every key `unchanged`; `changed`, `added`, `removed` and `flags` empty (R-S30).
- **W-CS7-Δ19 (one factor: built NSC-GEN v0.4.1's next extract, the shared User's names multi-line):** `fixtures/nsc/v041/jira-users-shared-user.contract.json` (W-CS1-Δ33's) + `nsc/sdd-jira-users.jsonld` → exit 0, → `nsc/rerun-plan-v041-jira-users-shared-user.jsonld`: every key `unchanged`; `changed`, `added`, `removed` and `flags` empty (R-S17, R-S30, R-S32).
- **W-CS7-Δ20 (one factor: the producer's version):** `fixtures/nsc/v041/jira-users.contract.json` (Annex C's contract as built NSC-GEN v0.4.1 writes it; only `generatorVersion` and `provenance.contractSha256` differ from `fixtures/nsc/jira-users.contract.json`) + `nsc/sdd-jira-users.jsonld` → exit 0, → `nsc/rerun-plan-v041-jira-users.jsonld`: every key `unchanged`; `changed`, `added`, `removed` and `flags` empty (R-S17, R-S32, R-S33).
- Determinism note: fully deterministic.

## SDD §4: Data model & rules

Artifacts: `Inventory`, `Skeleton`, `PromptSet`, `CheckReport`, `RerunPlan`, `SemanticDataDictionary` (all JSON-LD;
`@context` is the bundled `https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld` from v0.8, which adds
the terms of NSC input; `sdd-v1.jsonld` stays published for the historical artifacts), plus prompt text and pasted bytes. All are **events**, immutable once written; a new round writes a new file.

- **R-S1: Canonical bytes.** Every JSON-LD artifact MUST be serialized as `JSON.stringify(value, null, 2)` + `"\n"` (UTF-8, LF), keys in the order shown by its witness file and JSON Schema (`schemas/*.schema.json`, OS-1). "sha256 of an artifact" means the sha256 of these bytes. An **item hash** (`itemSha256`) is, for Jira input, the sha256 of the R-S1 bytes of one Inventory `objectTypes` or `attributes` entry; for NSC input it is R-S31's. One exception, owned by ADR-005: `termListSha256` is the term list's own `terms_sha256` (sha256 of the compact JSON of its `terms` array). Witnesses: W-CS1-N, W-CS2-N, W-CS4-N, W-CS6-N; V-S1.
- **R-S2: Source keys (Jira input; NSC input: R-S27).** Object type: `ot:` + esc(externalId if present, else name). Attribute: `at:` + esc(attribute externalId) if present, else `at:` + esc(owning type name) + `/` + esc(attribute name). Containment slot: `ct:` + the contained type's key. esc is RFC 6901 escaping. `source.identification` is `"externalId"` (every item has one), `"name"` (none does) or `"mixed"`. Two items yielding the same key is E-SRC-KEY-COLLISION (R-S3); this includes two containment slots for one type, so a type mapped under two containers is refused (registrar Decision C: a v1 limitation; the key format is unchanged). Witnesses: W-CS1-N, W-CS1-Δ5, W-CS1-Δ6, W-CS1-Δ11, W-CS1-Δ13; V-S2.
- **R-S3: Source validation (Jira input; NSC input: R-S25).** C-S1 MUST validate against the vendored Atlassian schema and report each failure as E-SRC-SHAPE `{pointer, keyword, detail}`. `detail` is the missing property (`required`) or the offending value (`enum`). Umbrella `if`/`then` failures are not reported; their nested cause is. C-S1 MUST then check what that schema cannot express: E-SRC-REF-TARGET, E-SRC-MAP-TYPE, E-SRC-MAP-ATTR (an attribute neither on the type nor on an ancestor), E-SRC-DUP-TYPE, E-SRC-DUP-ATTR, E-SRC-KEY-COLLISION. Errors are reported in that order, in document order within a code; any E-SRC-SHAPE error stops the later checks, and a key already reported as a duplicate is not reported again as a collision (SDD-F71 #6, #7). An inventory with errors MUST have empty `objectTypes` and `attributes`, and C-S2 MUST refuse it (E-SKEL-ERRORED). Witnesses: W-CS1-Δ1–Δ4, W-CS1-Δ7–Δ11, W-CS2-Δ3.
- **R-S4: Hierarchy is not containment (Jira input; NSC input: R-S26).** A `children` edge MUST become `parent` on the child type and nothing else. A mapping selector nested under another mapped type's selector MUST produce FL-CONTAINMENT and a `containment` slot. A selector is nested under another when it begins with that selector followed by `.`; the longest such selector names the container, and the type's own mappings are not candidates (SDD-F71 #2). A mapping that uses an attribute defined only on an ancestor MUST produce FL-INHERITED-USE; that attribute keeps one slot, at its defining type. Witnesses: W-CS1-Δ6, W-CS2-Δ1.
- **R-S5: Categories.** `recordClass` and `iceClass` MUST be `cco:ont00000958` (Information Content Entity) or ICE-descended (named ancestry, ADR-008, ADR-009), else E-CHK-CATEGORY. **`iceClass` MAY instead be JSON `null`** (v0.5): the mapping asserts no specific ICE classification. It does not deny that the value is information content or that it has a bearer, and it is not an absence of the mapping: an accepted mapping with a `null` `iceClass` is decided, while an undecided key is listed in `open`. A `null` `iceClass` is exempt from R-S7, from this rule's category check and from both warnings below. `recordClass`, `referentClass` and `relation` are never `null`. A `referentClass` that is ICE-descended is validated with **W-CHK-ICE-REFERENT**: some records are about information, and that judgment is the person's. **W-CHK-GENERIC** is raised for any `recordClass`, `referentClass` or `iceClass` that is in the BFO namespace or is exactly `cco:ont00000958`. When both warnings apply (a `referentClass` of exactly `cco:ont00000958`), both are raised, W-CHK-GENERIC first. Witnesses: W-CS4-Δ1, W-CS4-Δ8, W-CS4-Δ10, W-CS4-Δ11, W-CS4-Δ17, W-CS4-Δ19, W-CS6-Δ11.
- **R-S6: Coverage.** The proposal's mapping keys MUST equal the prompt's DATA keys, each exactly once (E-CHK-MISSING, E-CHK-DUPLICATE, E-CHK-UNKNOWN-KEY). Witnesses: W-CS4-Δ1, W-CS4-Δ2; V-S3.
- **R-S7: Terms.** Every CURIE MUST be in the cited term list (E-CHK-TERM), `permitted`, and of the field's kind: class for `recordClass`, `referentClass`, `iceClass`; object property for `relation`, or `sdd:NoRelation` in containment slots only (E-CHK-KIND). A `null` `iceClass` names no CURIE and is exempt (R-S5). Witnesses: W-CS4-Δ3, W-CS4-Δ4, W-CS4-Δ19; V-S6.
- **R-S8: Domain and range.** A relation's named `rdfs:domain` and `rdfs:range` come from the term list (built from the pins, OS-2); anonymous domain or range expressions are not evaluated (NG-S9). The owner (contained) type's `referentClass` MUST be or descend from **every** named domain, and the target (container) type's from every named range (E-CHK-RANGE). `sdd:NoRelation` is exempt. If either connected type's `referentClass` is not given, as a permitted class, by the same proposal (`sdd check` takes no previous SDD; SDD-F71 #18), C-S4 raises the warning **W-CHK-RANGE-UNRESOLVED** and performs no range check for that field, whether or not the relation declares a domain or range. Witnesses: W-CS4-Δ5, W-CS4-Δ15, W-CS4-Δ16.
- **R-S9: Value table (Jira input; NSC input: R-S28).** The datatype (a W3C XML Schema datatype describing how the value is represented) is fixed by Jira type for the 12 non-reference types; the LLM never chooses it. `referenced_object` attributes become `reference` slots instead (R-S7). **No artifact names a value property** (v0.5): how a value would be projected to RDF is outside v1 (NG-S1, NG-S6), and no universal property such as `rdf:value` stands in for one.

  | Jira type | `datatype` |
  |---|---|
  | text, textarea, email, select, ipaddress | `xsd:string` |
  | url | `xsd:anyURI` |
  | integer | `xsd:integer` |
  | double | `xsd:double` |
  | boolean | `xsd:boolean` |
  | date | `xsd:date` |
  | date_time | `xsd:dateTime` |
  | time | `xsd:string` (lexical form of `xsd:time`; registrar Decision B keeps this fallback) |

  No artifact contains a date or time value other than `acceptance.at` and text copied from the source (Decision B); absent values follow R-S15. Falsified by V-S6. Witnesses: W-CS2-N; W-CS2-Δ1 (all 12 non-reference types occur in the full fixture).
- **R-S10: Human-only fields.** A proposal MUST NOT contain `nullEquivalents`, `acceptance`, `decision` or `datatype` (E-CHK-HUMAN-FIELD). `valueProperty` is no longer a field of any artifact (R-S9); a proposal carrying it fails the proposal schema (E-CHK-SHAPE, R-S13). Witnesses: W-CS4-Δ6, W-CS4-Δ20.
- **R-S11: Prompt construction.** A prompt MUST be `spec/prompt-template-v3.txt` with its placeholders filled: skeleton hash, term-list hash, batch label, round; ERRORS = empty for round 1, else R-S22's block; DATA = one line per slot, in skeleton order, each `JSON.stringify` (no spaces), with U+2028 and U+2029 then written as the escapes `\u2028` and `\u2029` so that no DATA line contains a line or paragraph separator, of exactly these fields (Jira input; NSC input: R-S29) — type `{key, kind, name, description, parent, selectors}`; attribute `{key, kind, name, description, owner, jiraType}`; reference `{key, kind, name, description, owner, target}`; containment `{key, kind, child, container, selector}`; CATALOGUE = three sections, each opened by its header line: `# Information Content Entity classes (recordClass, iceClass)` (`cco:ont00000958` and its named descendants), `# Other classes (referentClass)`, `# Object properties (relation)`; permitted terms only, lines `curie<TAB>label` sorted by CURIE within a section (SDD-F71 #14). **Source text MUST appear only as JSON string values inside DATA.** A *line* is a maximal LF-delimited byte sequence; the prompt contains no CR byte and no U+2028 or U+2029 code point. **Placeholders are substituted in a single pass over the template (SDD-F69):** each `{{NAME}}` occurrence in the template is replaced by its value, and inserted text is never scanned again, so placeholder-like text in source data (e.g. a description containing `{{CATALOGUE}}`) stays inert and appears verbatim, JSON-escaped, in its DATA line. Witnesses: W-CS3-N, W-CS3-Δ1, W-CS3-Δ6, W-CS3-Δ7, W-CS5-N; V-S4.
- **R-S12: Batching.** Budget unit: **UTF-8 bytes** (default 200,000; `--budget`). A batch's size is the byte length of its prompt rendered with batch label `1/1` and round `1` (a label-independent measure, so batching never depends on the batch count; emitted prompts can differ by the label's extra digits). If the prompt with an empty DATA block exceeds the budget, C-S3 MUST fail with E-PROMPT-BUDGET. Otherwise C-S3 MUST fill batches greedily with whole object-type groups in skeleton order (a group is a type slot followed by its attribute, reference and containment slots). A group that alone exceeds the budget forms its own batch and adds W-PROMPT-OVERSIZE `{code, key, bytes, budget}` (the group's type key, its size, the budget) to the PromptSet, in group order. *Exceeds* means strictly greater (SDD-F71 #15, #16). Witnesses: W-CS3-Δ2, W-CS3-Δ4, W-CS3-Δ5.
- **R-S13: Answer extraction.** C-S4 MUST take the JSON object from the paste: the whole paste (trimmed) if it is one JSON object, else the content of exactly one ```` ```json ```` fenced block. Otherwise it MUST report E-CHK-JSON and stop. The object MUST then validate against the pinned, versioned proposal schema `schemas/proposal-v2.schema.json` (§11 registry); the first failure is reported as E-CHK-SHAPE (`value` = its JSON Pointer) and stops further checks. The schema is the authoritative output contract; the prompt carries a concise statement of it and an example, never a weaker one (ADR-004.1 as amended). Next, the reply's `skeletonSha256` and `batch` MUST equal the prompt's (E-CHK-SKELETON, E-CHK-BATCH; each stops further checks). Witnesses: W-CS4-N, W-CS4-Δ7, W-CS4-Δ9, W-CS4-Δ12, W-CS4-Δ14, W-CS4-Δ20.
- **R-S14: Validated is not accepted.** `CheckReport.status` ∈ {`validated`, `rejected`}; `validated` iff `errors` is empty. Warnings never block. No field value or message the tool itself composes MAY describe a validated proposal as "correct", "approved", "accepted" or "verified"; text the tool only copies (an LLM `rationale`, keys, values, source names and descriptions) is outside this rule and is always presented as quoted (SDD-operator RV-O3, RV-O4). Only C-S6 output carries `acceptance`. Witnesses: W-CS4-N, W-CS4-Δ8, W-CS6-N. Experience side: SDD-operator PR-O4.
- **R-S15: Absence semantics (ADR-003).** Every SDD MUST declare `"absenceKinds": ["missing", "explicit_null", "empty_string", "empty_array", "indistinguishable"]` (v0.8 adds `empty_array`, which NSC distinguishes; `indistinguishable` remains for Jira input), and every attribute mapping MUST carry `nullEquivalents` (default `[]`, sorted, set only through C-S6 decisions). No SDD field asserts anything about a referent from absence. Witnesses: W-CS6-N, W-CS6-Δ4.
- **R-S16: Context.** An input whose `@context` is not the bundled context IRI MUST be refused (E-CTX-EXTERNAL) without dereferencing. **v0.8:** the bundled IRI is `…/context/sdd-v2.jsonld`. An input whose `@context` is the historical `…/context/sdd-v1.jsonld` was made by an earlier release: it is refused with E-USAGE, never E-CTX-EXTERNAL, with the detail `the file was made by an earlier release (context sdd-v1.jsonld); this release reads only sdd-v2.jsonld artifacts`, except that a previous SDD whose `sddVersion` is not `3` gets R-S24's detail. *(N-2 ruling.)* A previous SDD in the historical context that claims `sddVersion` 3 gets this rule's detail: its version is supported, its context is not. A source schema or contract carries no `@context` and is outside this rule (R-S25). Witnesses: W-CS2-Δ2 (a foreign IRI), W-CS2-Δ5 (the historical IRI, an Inventory), W-CS6-Δ14, W-CS7-Δ15.
- **R-S17: Rerun matching (v0.7).** Items match across schemas by key, but a key that is still present is never enough to carry an acceptance. A matched item is `unchanged` iff its previous acceptance is **carried**, else `changed`. *(N-3 ruling.)* An item is matched only if its key is among the previous SDD's active `mappings`: a current key absent from them, including one the previous SDD lists in `open` or `retired`, is `added`. Every current key appears in exactly one of `unchanged`, `changed` and `added`, and every previously mapped key that is no longer a slot in `removed`. An acceptance is carried only if all of these hold: (R1) its slot kind and current `itemSha256` equal the previous SDD's `kind` and `source.itemSha256`; (R2) the term list is unchanged (below); (R3) for a reference or containment, neither type it connects (owner and target; contained type and container) is a reopened type; (R4) for an attribute, its owning type is not a reopened type; (R7, NSC input, v0.8) the previous SDD's `source.contractId` equals the current contract's (R-S32); (R6) it still passes R-S7 (term, permitted, kind) and R-S5 (category) against the bundled term list and, for a relation other than `sdd:NoRelation`, R-S8's domain and range against the referent classes of the two connected types as carried (a connected type with no carried mapping is not checked, as in R-S8's unresolved case). A **reopened type** is a type mapped in the previous SDD and not carried by R1, R2 or R6; R3 and R4 follow only from it and do not propagate further. Arrays are sorted. In C-S6's merge, exactly the `unchanged` mappings MUST be carried byte-identical, `changed` ones MUST become `open`, and `removed` ones MUST move to `retired` with their last acceptance record. **A term-list change supersedes every acceptance (§11; SDD-F72):** if the previous SDD's `environment.termListSha256` differs from the bundled term list's `terms_sha256`, C-S7 marks no item `unchanged` (every matched item is `changed`) and adds FL-TERMS-CHANGED, and C-S6's `--previous` merge carries no mapping (each previously mapped key that is still a slot and is not decided in this act becomes `open`; removed keys still move to `retired`). A previous SDD made from another source format (`source.format` differs from the current input's) is refused with E-USAGE by C-S7 and by C-S6's `--previous` merge alike *(N-3 ruling)*, so nothing is carried across a change of input format (prop-005 R5). For NSC input, R1 compares R-S31's item hash, and an entity's identity or display is not part of it (R-S33). Witnesses: W-CS7-N, W-CS7-Δ1, W-CS7-Δ2, W-CS7-Δ3, W-CS7-Δ5, W-CS7-Δ6, W-CS6-Δ10, W-CS7-Δ7, W-CS7-Δ8, W-CS7-Δ9, W-CS7-Δ10, W-CS7-Δ11; V-S5, V-S7.
- **R-S18: Acceptance is bound to validated checks.** C-S6 MUST refuse unless every supplied report is `validated` (E-ACC-UNVALIDATED), sha256(paste) = `report.proposalSha256` (E-ACC-MISMATCH), and `report.skeletonSha256` = sha256(skeleton) (E-ACC-MISMATCH). Each decided key MUST be covered by some supplied report (E-ACC-UNCOVERED); its mapping and provenance come from the covering report with the highest `round`. Only decided keys change state; a decision on a carried key replaces its carried record (W-CS6-Δ19). *(v0.8.1)* The SDD written must also pass R-S35. Witnesses: W-CS6-Δ1, W-CS6-Δ3, W-CS6-Δ6, W-CS6-Δ7, W-CS6-Δ8, W-CS6-Δ9; V-S5.
- **R-S19: Flags.** Flags never block. They are sorted by code, then key (JavaScript string order): FL-CONTAINMENT (with `container`), FL-INHERITED-USE (with the inherited attribute names, sorted), FL-NO-LABEL (neither the type nor any ancestor has a `label` attribute), FL-SELECT-VALUES-UNKNOWN (every `select` attribute), FL-UNMAPPED-TYPE, FL-KEY-SCHEME-CHANGED and FL-TERMS-CHANGED (C-S7 only). Each flag is `{code, key}` plus: FL-CONTAINMENT `container`, `selector`; FL-INHERITED-USE `attributes`; FL-KEY-SCHEME-CHANGED `previous`, `current` (with `key: null`); FL-TERMS-CHANGED `previous`, `current` (the two term-list hashes, with `key: null`). **v0.8:** NSC input raises R-S30's flags instead of FL-INHERITED-USE, FL-SELECT-VALUES-UNKNOWN, FL-UNMAPPED-TYPE and FL-KEY-SCHEME-CHANGED; the order above extends to every code in JavaScript string order, a `null` key sorts before every string key, and ties are broken by `nscCode`, then `path`. Witnesses: W-CS1-Δ6, W-CS7-Δ2, W-CS1-N2; the flags of `full/inventory.jsonld`.
- **R-S20: Check order and precedence.** C-S4 MUST run R-S13 first; any failure there stops it. It then reports coverage errors (R-S6): E-CHK-MISSING and E-CHK-DUPLICATE in skeleton order, then E-CHK-UNKNOWN-KEY in proposal order. Then, for each mapping whose key is a slot, in skeleton order: R-S10 (each human-only field present is one E-CHK-HUMAN-FIELD); then the field set: the mapping's other fields MUST be exactly `{key, recordClass, referentClass, rationale}` (type), `{key, iceClass, rationale}` (attribute) or `{key, relation, rationale}` (reference, containment), else one E-CHK-FIELDS and no field check for that mapping; then it checks the fields in the order `recordClass`, `referentClass`, `iceClass`, `relation`, skipping a `null` `iceClass` (R-S5). Each field runs R-S7 (term, then kind), then R-S5 (category), then R-S8 (range), and **stops at the first error**. Warnings for a field are raised only if it has no error. Errors and warnings are listed in that traversal order. Witnesses: W-CS4-Δ1, W-CS4-Δ3, W-CS4-Δ4, W-CS4-Δ6, W-CS4-Δ10, W-CS4-Δ13.
- **R-S21: Messages.** Every error and warning in a CheckReport MUST carry `{code, key, field, value, rule, message}`, with `message` filled from a fixed template (`label` is the term list's label for `value`): E-CHK-CATEGORY `"{field} {value} ({label}) is not cco:ont00000958 (Information Content Entity) or a subclass of it."` · E-CHK-MISSING `"Slot {key} has no mapping in this batch."` · E-CHK-DUPLICATE `"Slot {key} is mapped more than once."` · E-CHK-UNKNOWN-KEY `"{key} is not a slot in this batch."` · E-CHK-TERM `"{field} {value} is not in the term list."` · E-CHK-KIND `"{field} {value} is not a permitted {expected} term."` · E-CHK-RANGE `"{field} {value} does not admit the referent classes it connects (domain/range)."` · E-CHK-HUMAN-FIELD `"{field} can only be set by a person at acceptance."` · E-CHK-JSON `"The reply does not contain exactly one JSON object."` · E-CHK-SHAPE `"The reply does not match the proposal schema at {value} ({keyword})."` · E-CHK-FIELDS `"{key} must have exactly the fields {expected}."` · E-CTX-EXTERNAL `"The file's @context is not the bundled SDD context."` (`{expected}` is `class` for `recordClass`, `referentClass` and `iceClass` and `object property` for `relation` in E-CHK-KIND, and the slot kind's field list in R-S20 order, joined by ", ", in E-CHK-FIELDS) · E-CHK-SKELETON `"The reply names a different skeleton than the prompt."` · E-CHK-BATCH `"The reply names batch {value}; the prompt is batch {batch}."` · W-CHK-GENERIC `"{field} {value} ({label}) is a top-level class; check it is specific enough."` · W-CHK-ICE-REFERENT `"referentClass {value} ({label}) is information content; check the record is about information."` · W-CHK-RANGE-UNRESOLVED `"{field} {value}: the domain/range check needs a referentClass not yet mapped."` Witnesses: W-CS4-Δ1 (two templates, literal), W-CS4-Δ8, W-CS4-Δ13, W-CS4-Δ14, W-CS4-Δ16.
- **R-S22: Repair.** C-S5 MUST refuse a validated report (E-REPAIR-NOTHING). Otherwise its output is R-S11's prompt with the **same DATA lines** as the checked prompt, round = `report.round` + 1, and ERRORS = `"\nERRORS IN YOUR PREVIOUS REPLY\nYour previous reply for this batch was rejected for the reasons below. Return the complete corrected mapping set for every DATA line, not only the lines named here.\n"` followed by one `JSON.stringify` line per error, in report order, then `"\n"`. A repair reply is checked by C-S4 against the repair prompt, like any reply. Witnesses: W-CS5-N, W-CS5-Δ1, W-JS2.
- **R-S23: CLI input and output.** Every command MUST write only to stdout or to new paths. A `--out` or `--out-dir` target that exists MUST be refused with exit 2 and E-OUT-EXISTS, leaving it untouched. Unreadable input is exit 2 with E-IO; bad arguments are exit 2 with E-USAGE. *(N-2 ruling.)* An artifact input (an Inventory, Skeleton, PromptSet, proposal, CheckReport or previous SDD) that cannot be read as the JSON object expected, because its bytes are not JSON or its value is not an object, is unreadable: E-IO. A source input is dispatched by R-S25 instead, so bytes that are not JSON there are E-USAGE. Inputs that are each readable but do not belong together (a skeleton not built from the given inventory or citing another term list; a skeleton whose `source.format`, or for NSC input whose `contractId`, is not the given inventory's, refused by C-S3 and C-S5 even when `inventorySha256` matches (*N-2 correction*; C-S6 refuses it under R-S34, whose refusal takes precedence); a prompt not built from the given skeleton, a report that does not answer the given prompt, a `--keys` list that is empty or names a non-slot) are bad arguments. A *refusal* (E-CTX-EXTERNAL, E-SKEL-ERRORED, E-PROMPT-BUDGET, E-REPAIR-NOTHING) is exit 1 with no artifact written; only a domain report (an Inventory or CheckReport holding errors) is written at exit 1. Whenever nothing is written, stderr carries one line: a JSON object whose `code` is the error code (other members, such as `message`, MAY follow). (SDD-F71 #11–#13.) Witnesses: W-CS6-Δ5, W-CS1-Δ12, W-CS4-Δ18, W-CS3-Δ9, W-CS3-Δ10; V-S5.
- **R-S24: Contract version (v0.5; v0.8: version 3).** Every SDD MUST carry `"sddVersion": 3` (v0.8, SDD v2.0; it was `2` from v0.5 to v0.7): attribute mappings carry `datatype` and no `valueProperty`, and `iceClass` is a permitted ICE class or `null` (R-S5, R-S9, R-S28). C-S6 (`--previous`) and C-S7 MUST refuse a previous SDD whose `sddVersion` is not `3`, with E-USAGE and the detail `the previous SDD has sddVersion {v}; this release reads only sddVersion 3` (`{v}` = the JSON of the value, `undefined` if absent), writing nothing; the operator page shows the same refusal (SDD-operator RV-O4). Version-1 and version-2 SDDs (releases before v2.0) are historical records: they are not migrated or carried (NG-S11). Within version 3, R-S17's byte-identical carry is unchanged. **Format by input (v0.8):** `schemas/sdd-v3.schema.json` branches on `source.format`. Jira input keeps every field and key rule of version 2. NSC input: `source` is R-S25's plus `inventorySha256`; a type mapping's `source` is `{name, itemSha256}`; an attribute or reference mapping's `source` is `{owner, name, valueKind, sourceId, itemSha256}` (`sourceId` `null` when the contract has none), a reference's adding `target` before `itemSha256`; a containment mapping's `source` is `{attribute, child, container, itemSha256}` (`attribute` its key); `datatype` is R-S28's value, possibly `null`; and the SDD carries R-S33's `entities` as its last member, after `retired` *(N-2 clarification)*. Witnesses: W-CS6-Δ12, W-CS7-Δ4, W-CS6-Δ13, W-CS6-Δ14, W-CS7-Δ15.
- **R-S25: Input formats and NSC admission (v0.8, R-N1 to R-N4a).** C-S1 and C-S7 read the input's bytes once. **Format detection** parses them as JSON, only to choose a reader: a top-level object with no member `kind` is a Jira Assets import schema (R-S3 applies). A top-level object whose `kind` is `normalized-source-contract` and whose `contractVersion` is `1.0` is an NSC. Anything else (another `kind`, another `contractVersion`, a value that is not an object, bytes that are not JSON) is E-USAGE, exit 2, nothing written. *(N-2 ruling: bytes that are not JSON are E-USAGE for either format, with no Inventory; v0.7 wrote an Inventory holding E-SRC-SHAPE `keyword` `json`.)* (A repeated member is read here as `JSON.parse` reads it, by its last value; detection admits nothing.) An NSC is assessed by the **vendored NSC validator** at the commit pinned in §11 (the build NSC-GEN vendors), with `maxLevel` 2, **given the original bytes as read**: exactly those bytes, never a parsed value or a re-serialization of one. A parse first would drop what the validator's level-0 admission refuses (a repeated member name, an unpaired surrogate, an integer beyond 2^53 − 1), and the validator would then assess a contract the bytes do not state. Only an admitted contract is read further; its Inventory is built from a parse of the same bytes, which for an admitted contract equals the value the validator assessed. An NSC is **admitted** iff the report has `assessment: "completed"`, `valid: true` and `levelReached: 2` (NSC-VAL v0.3 §1.3; confirmed by NSC for its current edition, OS-8). Readiness is not required. A contract not admitted yields an Inventory with errors (exit 1, as R-S3): empty `objectTypes` and `attributes`, and one `{"code": "E-SRC-NSC-INVALID", "nscCode", "class", "path", "message"}` per report diagnostic of class `validity` or `fault`, in report order, each member copied from the diagnostic; C-S2 refuses it (E-SKEL-ERRORED). *(N-2 clarification.)* A refused contract's Inventory `source` has the same members as an admitted one's: `format` and `sha256` as below, `contractId` the report's `contractId` and `contractSha256` the report's `computedSha256` (each `null` when the validator did not establish it), and `system`, `generator`, `generatorVersion` and `readiness` `null`: nothing is read from a contract that is not admitted. An admitted contract's Inventory `source` is `{format: "nsc/1.0", sha256, contractId, contractSha256, system, generator, generatorVersion, readiness}`: `sha256` of the bytes as read; `contractId`, `system` (`source.system`) and `generator` (`provenance.generator`) from the contract; `contractSha256` the report's `computedSha256` (the contract's own `provenance.contractSha256` is optional and is not copied); `generatorVersion` `provenance.generatorVersion` or `null`; `readiness` the report's `readiness.status` (`ready` or `blocked`). Every diagnostic of class `readiness` or `advisory` is kept as FL-NSC-FINDING (R-S30); none blocks. An NSC is plain JSON: it carries no `@context`, and R-S16 does not apply to it. Witnesses: W-CS1-N2, W-CS1-Δ15, W-CS1-Δ18, W-CS1-Δ19, W-CS1-Δ21, W-CS1-Δ22, W-CS1-Δ25, W-CS7-Δ13, W-CS7-Δ14; V-S8.
- **R-S26: Slots from a contract (v0.8, prop-007 §4.2, R-N6a).** Each entity is a `type` slot. Each attribute is a slot keyed by its id (R-S27): of kind `attribute` when its `value.kind` is not `reference` (kinds `object` and `binary` included, R-S28); of kind `reference` when it is `reference` with `containment: referenced` (`target` = `targetEntity`); of kind `containment` when it is `reference` with `containment: contained` (`child` = `targetEntity`, `container` = the owning entity). Keying containment by the reference attribute lifts registrar Decision C for NSC input: a type contained under two containers has two slots. Skeleton order and R-S12's groups: entities in contract order, each followed by its own attribute, reference and containment slots in contract order. The Inventory lists `objectTypes` (the entities) in contract order and `attributes` entity by entity, each entity's in contract order. Inventory entries for NSC input: an entity is `{key, name, description, collections, identity, display, itemSha256}`; an attribute is `{key, kind, owner, name, description, valueKind, format, cardinality, sourceId, locator, itemSha256}` plus `target` (reference) or `child` then `container` (containment), placed after `locator` so that `itemSha256` is always last *(N-2 clarification)*, with `description`, `format`, `cardinality`, `sourceId`, `identity` and `display` `null` when the contract has none. `identity`, `display`, `cardinality` and `locator` are the contract's objects, copied as parsed (their members in the contract's order). `collections` lists every collection whose `entity` is this entity, ordered by collection `id` (JavaScript string order), each `{id, language, expression, artifact}` from the collection's locator; `artifact` is the collection's bound artifact as NSC-VAL §8.1 defines it (the artifact it names; else the only artifact when the source lists exactly one; else none), as `{id, name, mediaType}` with `null` for a missing member, or `null` when there is no bound artifact. Witnesses: W-CS1-N2, W-CS1-Δ16, W-CS1-Δ17, W-CS1-Δ18, W-CS2-Δ4.
- **R-S27: Keys by format (v0.8, R-N5, R-N5a, R-N6).** For NSC input, slot keys are the contract's entity and attribute ids, verbatim; SDD mints no key, and a slot's kind comes from R-S26, never from the key's prefix. Keys match NSC's `stableId` pattern `^[A-Za-z][A-Za-z0-9+.-]*:[^\s]+$`. For Jira input, R-S2 and its key patterns stay exactly as in v0.7, spaces included. The schemas `inventory-v2`, `skeleton-v3` and `sdd-v3` apply the key pattern of the artifact's own `source.format` (for a Skeleton, R-S34). The proposal schema stays `proposal-v2`, unchanged: a proposal carries no format and its keys are any non-empty string, governed only by exact coverage against the prompt's DATA keys, which are the Skeleton's (R-S6). Keys are scoped by `source.contractId`: two SDDs with the same key and different `contractId`s are about different sources. Witnesses: W-CS1-N2, W-CS1-Δ20, W-CS2-Δ4, W-CS4-Δ2; V-S2.
- **R-S28: Value table for NSC input (v0.8, R-S9's counterpart).** The datatype is a fixed function of `value.kind`; the LLM never chooses it. `string` → `xsd:string`; `integer` → `xsd:integer`; `decimal` → `xsd:decimal`; `boolean` → `xsd:boolean`; `uri` → `xsd:anyURI`; `date`, `datetime`, `time` → `null` with FL-DATATYPE-PENDING, until NSC states their lexical forms and XSD binding (OS-9; then `xsd:date`, `xsd:dateTime`, `xsd:time` by a later revision); `binary` and `object` → `null` with FL-OPAQUE-VALUE; `reference` → no attribute slot (R-S26). `format`, when present, is carried into the DATA line (R-S29) and never changes the datatype. Witnesses: W-CS1-N2, W-CS1-Δ14, W-CS1-Δ34, W-CS2-Δ4; V-S6.
- **R-S29: Prompt DATA lines for NSC input (v0.8).** R-S11 holds with these DATA fields, in this order: type `{key, kind, name, description, collections, identity}`; attribute `{key, kind, name, description, owner, valueKind, format, cardinality}`; reference `{key, kind, name, description, owner, target, cardinality}`; containment `{key, kind, name, child, container}`. In a DATA line `collections` is R-S26's list reduced to `{artifact, expression}`, where `artifact` is the bound artifact's `name` or `null`. An absent member is written as `null`. **Nothing else from the contract is sent:** no `enum` values, `lookup` tables, normalization arguments, evidence, absence policies or validator findings (ADR-011 Q9). Witnesses: W-CS3-Δ8; V-S4.
- **R-S30: Flags for NSC input (v0.8).** FL-CONTAINMENT `{code, key, child, container}` for each containment slot (its key); FL-NO-LABEL for an entity with no `display`; FL-NSC-FINDING `{code, key, nscCode, class, path, message}` for each validator diagnostic of class `readiness` or `advisory`, copied from it, with `key` the deepest slot whose entity or attribute contains `path`, else `null`; FL-OMITTED `{code, key: null, omitted}` with the node ids of `extensions["nsc-gen:generation"].omitted`, sorted, when present; FL-MULTILINE `{code, key, count}` for each attribute that extension lists as multi-line; FL-SAMPLED `{code, key: null}` when that extension's `sampling.applied` is `true`; FL-OPAQUE-VALUE and FL-DATATYPE-PENDING `{code, key, valueKind}` (R-S28); and, from C-S7 only, FL-SOURCE-CHANGED (R-S32) and FL-IDENTITY-CHANGED (R-S33). Extension members are read only from the producer `nsc-gen` (`extensions["nsc-gen:generation"]`); others are ignored, as NSC requires of core processors. **Reading the extension.** The validator does not assess an extension's contents, so an admitted contract can carry any JSON there. SDD reads each member only when it has the type stated here, and otherwise ignores that member or entry; malformed content never fails C-S1 or C-S7, never blocks, and never changes a slot, key, datatype, item hash (R-S31), DATA line (R-S29) or decision: it can only add or drop these advisory flags. The extension is read only when it is an object; one that is present but not an object is listed as `/extensions/nsc-gen:generation` *(N-2 ruling)*. `omitted` must be an array; its string entries are read (FL-OMITTED lists them, each once; no string entry, no flag). `multiline` must be an array. *(Amended 2026-12-09, ADR-011: multi-line entries name their attribute; agreed with NSC-GEN in `SDD-NSCGEN-2026-12-09-multiline-attribute` and its answer.)* Each entry is read in one of two ways, chosen by whether it is an object with an own member `attribute`, whatever that member's value. **An entry without `attribute`** (NSC-GEN v0.4 and every earlier edition) is read as before: when it is an object whose `node` is a string and whose `count` is an integer ≥ 1, and when `att:` followed by `node`, with each character ECMAScript's `\s` matches written as its UTF-8 bytes in upper-case `%XX` (NSC-GEN FR-21, FR-22, FR-57), is the key of an attribute slot. **An entry with `attribute`** (NSC-GEN v0.4.1 on, which writes it on every entry) is read when its `attribute` is a string that is the key of an attribute slot, its `node` is a string and its `count` is an integer ≥ 1. Its slot is the one `attribute` names; `node` is kept for traceability and never used to find a slot, so an entry whose `attribute` is not such a key is ignored and listed even when its `node` would name one: SDD does not fall back to `node` and never guesses another field. *(N-2 ruling.)* An entry without `attribute` whose `node`, or an entry whose `attribute`, names a reference or containment slot names no eligible attribute slot: it is ignored and listed by its pointer. (The `node` of an entry with `attribute` is checked only to be a string.) **One FL-MULTILINE per slot.** A slot named by at least one read entry with `attribute` gets one FL-MULTILINE whose `count` is the sum of the counts of the read entries with `attribute` that name it. Each `(attribute, node)` pair is counted once: of read entries whose `attribute` strings are equal and whose `node` strings are equal (compared as written, with no decoding), the first in array order is taken and each later one is ignored and listed, whatever its count, so that two counts for one node are shown, not resolved. **The sum's range** *(registrar's review, 2026-12-10)*: a sum stays within the integers NSC admits exactly, at most 9007199254740991 (2^53 − 1; NSC-S00 refuses any larger integer at admission, so each count alone is within it). Taken entries are added in array order; one whose count would carry its slot's sum past 9007199254740991 is ignored and listed, and the sum is left as it was, so a later taken entry that fits is still added. A `count` shown is therefore exact, never rounded, for the counts as JSON parsing gives them *(registrar's ruling, 2026-12-10)*: a number token that is not an integer as written but parses to one (`9007199254740991.4`, `1.0000000000000001`) is read as that integer, for entries with and without `attribute` alike, so for such unusual text the count may already have been rounded in parsing. The behaviour is kept for rc.2: the flag is advisory, and NSC-GEN writes integers. An entry listed for the range still holds its pair: a later entry with that pair is listed as a repeat. A read entry without `attribute` whose slot is named by a read entry with `attribute` is ignored and listed, wherever it stands in the array. Any other slot reached by read entries without `attribute` gets one FL-MULTILINE from the first of them, as before; later ones for that slot are neither counted nor listed. The sum counts occurrences: NSC-GEN's `count` is the number of sampled values at `node` that contain a line feed or a carriage return, once for each record in which a value occurs, so a value stated both as assignee and as reporter is counted at each place (`NSCGEN-SDD-2026-12-09-multiline-attribute-answer`). `sampling` gives FL-SAMPLED only when it is an object whose `applied` is the boolean `true`. *(N-2 ruling.)* A present `applied` that is not a boolean is listed as `/extensions/nsc-gen:generation/sampling/applied`; a missing or `false` `applied` gives neither FL-SAMPLED nor a listing. Each member or entry ignored for its type, because its `node` or `attribute` names no attribute slot, or under the counting rules above, is listed by its JSON Pointer in one FL-EXTENSION-IGNORED `{code, key: null, paths}`, `paths` sorted (JavaScript string order); a member that is absent is not listed. Order: R-S19. Witnesses: W-CS1-N2, W-CS1-Δ14, W-CS1-Δ16, W-CS1-Δ18, W-CS1-Δ19, W-CS1-Δ23, W-CS1-Δ24, W-CS1-Δ26–Δ34, W-CS7-Δ17–Δ20; V-S7, V-S8.
- **R-S31: Item hash for NSC input (v0.8, R-N7, R-N7a).** An item hash is the sha256 of the RFC 8785 (JCS) canonical form, computed with the vendored validator's canonicalizer, of a fixed projection of the contract element: for an **attribute** of any kind, its `owner` (the owning entity's id), `id`, `name`, `description`, `source.locator`, `source.sourceType`, `source.sourceId`, `value`, `normalization`, `constraints` and `absence` (not `evidence`, not `discoveryStatus`); for an **entity**, its `id`, `name`, `description` and R-S26's `collections` with each `artifact` reduced to `{id, mediaType}` (not `attributes`, `identity`, `display`, `constraints` or `discoveryStatus`). *(N-2 clarification.)* The attribute projection is the object `{owner, id, name, description, source, value, normalization, constraints, absence}`, whose `source` holds only `locator`, `sourceType` and `sourceId`; the entity projection is `{id, name, description, collections}`, each reduced `artifact` keeping a `null` member as R-S26 records it, and `null` when there is no bound artifact. A member absent from the element is absent from the projection (JCS orders the rest). So member order, evidence, `generatedAt`, an artifact's name or file hash change no item hash; an attribute moved to another entity changes its own. Witnesses: W-CS7-Δ7, W-CS7-Δ10, W-CS7-Δ11; V-S7.
- **R-S32: Same source (v0.8, R-N8).** `contractId` is the stable scope of one logical source across its extracts: whoever produces the contract keeps it the same for every extract of a source and changes it for another source. If the previous SDD's `source.contractId` differs from the contract's, C-S7 marks nothing `unchanged` (every matched key is `changed`) and raises `{"code": "FL-SOURCE-CHANGED", "key": null, "previous", "current"}`, and C-S6's `--previous` merge carries nothing, as for a term-list change (R-S17). *(N-3 ruling.)* As there, each previously mapped key that is still a slot and is not decided in this act becomes `open`, and each removed mapping moves to `retired` with its acceptance record. An equal `contractId` is necessary and never sufficient. Across a change of `contractId`, no FL-IDENTITY-CHANGED is raised (R-S33, N-3 ruling). Witnesses: W-CS7-Δ8, W-CS7-Δ16, W-CS7-Δ19, W-CS7-Δ20; V-S5.
- **R-S33: Identity snapshot (v0.8, R-N9).** An SDD from NSC input carries `entities`: one `{key, identity, display}` per entity of the inventory it was built from, mapped or not, sorted by key, copied from the inventory (`display` `null` when absent). It is metadata about the source, outside `mappings`; C-S6 writes it afresh from the current inventory on every act, and R-S17's byte-identical carry does not apply to it. C-S7 compares the previous SDD's snapshot with the current inventory and raises `{"code": "FL-IDENTITY-CHANGED", "key", "previous", "current"}` (each `{identity, display}`) for each entity whose identity or display differs. *(N-2 clarification.)* "Differs" compares the JCS canonical forms (R-S31), so member order alone is no change; an entity present in only one of the two is not compared (it is `added` or `removed`). The change alone reopens nothing (ADR-011 Q6). *(N-3 ruling.)* The snapshot is compared only when the previous SDD's `source.contractId` equals the contract's: across a change of source the keys name another source's entities (R-S27), and FL-SOURCE-CHANGED (R-S32) is the plan's only source flag. Witnesses: W-CS6-Δ13, W-CS7-Δ12, W-CS7-Δ16, W-CS7-Δ20.
- **R-S34: The Skeleton's format (v0.8).** Every Skeleton carries, after `@type`, `source`: `{format}` for Jira input (`format` `jira-assets-import/2021_09_15`) and `{format, contractId}` for NSC input (`format` `nsc/1.0`), copied by C-S2 from the Inventory whose sha256 it records as `inventorySha256`. It is the Skeleton's only format information, and it is trusted because only C-S2 writes it: each prompt embeds the Skeleton's hash (R-S11) and each CheckReport carries it (R-S18), and no pasted text supplies or changes it. C-S3, C-S4 and C-S6 take the format from the Skeleton and never infer it from a key's shape. C-S6 refuses, with E-ACC-MISMATCH and no SDD, a Skeleton whose `source.format` differs from the Inventory's, or, for NSC input, whose `contractId` does. *(N-2 ruling.)* For C-S6 this refusal takes precedence over R-S23: between inputs that are each readable, such a mismatch is E-ACC-MISMATCH (exit 1) even when the Skeleton's `inventorySha256` also differs from the Inventory's sha256. C-S3 and C-S5 refuse the same mismatch under R-S23 (E-USAGE, exit 2). `schemas/skeleton-v3.schema.json` branches on `source.format`. Slot fields, in this order (R-S1); meaning fields are `null` in every slot: **Jira input,** as version 2: type `{key, kind, recordClass, referentClass}`; attribute `{key, kind, jiraType, datatype, iceClass}` (`datatype` the R-S9 row); reference `{key, kind, target, relation}`; containment `{key, kind, child, container, relation}`. **NSC input:** type `{key, kind, recordClass, referentClass}`; attribute `{key, kind, valueKind, datatype, iceClass}`, `valueKind` the contract's `value.kind` and `datatype` its R-S28 value, possibly `null`; reference `{key, kind, target, relation}`, `target` the `targetEntity` id; containment `{key, kind, child, container, relation}`, `child` and `container` entity ids (R-S26). No NSC slot carries `jiraType` and no Jira slot `valueKind`. Every `key`, `target`, `child` and `container` matches the format's key pattern (R-S27). Witnesses: W-CS2-N, W-CS2-Δ4, W-CS6-Δ15, W-CS3-Δ9, W-CS3-Δ10.
- **R-S35: Relations hold in the SDD written (v0.8.1).** Before writing, C-S6 MUST check every reference and containment mapping of the SDD it would write, accepted in this act or carried (R-S17), whose `relation` is not `sdd:NoRelation`, by R-S8's domain and range rule, against the `referentClass` of the two connected types (owner and target; contained type and container) **as mappings of that same SDD**: the final accepted referent classes, whichever act, batch or report each came from. If either connected type has no mapping in that SDD, the relation is not checked at all (as in R-S8's unresolved case). If any check fails, C-S6 MUST refuse with exit 1 and **E-ACC-RANGE**, writing nothing; `key` is the first failing key in code-unit order of the keys (the order of `open`), and the message names the relation, the side (domain or range) and the type, and gives the type's referentClass,
each class followed by its term-list label in parentheses where it has one: `The {side} of {relation} ({label}) does
not admit {type}, whose referentClass is {class} ({label}) in this SDD. Decide the relation or the type again.`
*(Labels added 2026-12-12 on the registrar's review of the page's save explanation; the code and key are unchanged.)* The refusal does not choose between the relation and the type: the person decides again. R-S17's carry rule is unchanged (a carry is judged against the types as carried); R-S35 judges the SDD as written. Witnesses: W-CS6-Δ16, W-CS6-Δ17, W-CS6-Δ18.

**Conflict record (P5).** Cycle 2 found W-CS4-Δ3 and W-CS4-Δ4 ("exactly one error") in conflict with R-S5 as then
written, which also fired E-CHK-CATEGORY for an unknown or non-class `iceClass` (SDD-F29). Halt; returned to the
author. Resolution, recorded: R-S20 was minted (per-field precedence, stop at the first error); the witnesses were
unchanged. The v0.1 "conflict record" was not a rule/witness conflict and is withdrawn (SDD-F41).

## SDD §5: Decomposition

| Component | Home | Serves |
|---|---|---|
| `core/canonical` (serializer, sha256, item hash) | `src/core/canonical.mjs` | R-S1, all capabilities |
| `core/terms` (term-list access, ancestry, domain/range) | `src/core/terms.mjs` | C-S3, C-S4 |
| `core/parse` | `src/core/parse.mjs` | C-S1, C-S7 (Jira input; v0.8: dispatches by R-S25) |
| `core/nsc` (v0.8) | `src/core/nsc.mjs`, over the vendored NSC validator in `vendor/nsc/` (§11 pin) | C-S1, C-S7 for NSC input (R-S25 to R-S33) |
| `core/skeleton` | `src/core/skeleton.mjs` | C-S2 (v0.8: the Skeleton's format, R-S34) |
| `core/prompt` | `src/core/prompt.mjs` | C-S3, C-S5 |
| `core/check` | `src/core/check.mjs` | C-S4 |
| `core/accept` | `src/core/accept.mjs` | C-S6 |
| `core/rerun` | `src/core/rerun.mjs` | C-S7 |
| `cli` | `src/cli/sdd.mjs` | the CLI surface (R-S23) |
| `html` (operator surface) | `site/` | SDD-operator CV-O1–CV-O3 |

The core is pure: no file, network, clock or randomness access. The CLI and the page supply bytes and the clock
(`acceptance.at` only). Every component serves a capability.

## SDD §6: Seams

Full hashes of every file named here are in the §11 registry.

| Seam | Producer → Consumer | Contract | Crossing example (literal) | Status |
|---|---|---|---|---|
| S-S1 | parse → skeleton, prompt, repair, accept | Inventory | `minimal/inventory.jsonld` (`49ec1c87`) | filled |
| S-S2 | skeleton → prompt, check, repair, accept | Skeleton | `minimal/skeleton.jsonld` (`f5fad34d`) | filled |
| S-S3 | terms → prompt, check | term list | `ontology/term-list.json`, `terms_sha256` `a9e01756` | filled |
| S-S4 | check → repair | rejected CheckReport | `minimal/bad-check-report.jsonld` (`656ade88`) | filled |
| S-S5 | check → accept | validated CheckReport | `minimal/check-report.jsonld` (`138c2378`) | filled |
| S-S6 | rerun → the person (forms the `--keys` list) and accept (`--previous` merge, R-S17) | RerunPlan | `minimal/rerun-plan.jsonld` (`c5cd1890`) | filled |
| S-S7 | accept → rerun; → consumers | SemanticDataDictionary | `minimal/sdd.jsonld` (`8a510f09`) | filled |
| S-S8 | prompt → person, check | PromptSet | `minimal/prompt-set.jsonld` | filled |
| S-S9 *(v0.8)* | vendored NSC validator → parse | ValidationReport (NSC-VAL §6.1) | `fixtures/nsc/teams.contract.json` → its report (`valid`, `levelReached` 2, `readiness` `ready`) → `nsc/inventory.jsonld` (`786f4efb`) | filled |
| **S-O1** *(cross-document, mirrored in SDD-operator §8)* | SDD C-S3/C-S5 → copy control → clipboard | prompt bytes | `minimal/prompt.txt` → clipboard bytes with sha256 `fdadaf05` | filled |
| **S-O2** | paste box → SDD C-S4 | pasted bytes | `minimal/proposal-pasted.txt` → C-S4 input with sha256 `029144be` | filled |
| **S-O3** | CV-O2 → SDD C-S6 | decisions | `{"by": "Aaron Damiano", "decisions": [{"key": "ot:Organization", "decision": "accept"}, {"key": "at:Organization/Name", "decision": "accept"}, {"key": "at:Organization/Cost Center", "decision": "accept"}], "nullEquivalents": {}}` | filled |
| **S-O4** | SDD C-S4 → rows | CheckReport | `minimal/bad-check-report.jsonld` (`656ade88`) → the 2 rows of W-PRO5-N | filled |
| **S-O5** | SDD C-S1 → summary line | Inventory | `minimal/inventory.jsonld` (`49ec1c87`) → `1 object type · 2 attributes · 0 references · 0 flags` | filled |
| **S-O6** | SDD C-S6 → download | SemanticDataDictionary | `minimal/sdd.jsonld` (`8a510f09`) → downloaded bytes, equal except `acceptance.at` | filled |

## SDD §7: Invariants & properties

Generator **G1**: random Jira Assets schemas valid against the vendored Atlassian schema. Each has 1–40 object types
in trees of depth ≤ 4; 0–12 attributes per type over the 13 types; 0–3 references per type, including self and
ancestor targets; 0–2 nested selectors; per-item random `externalId` presence (name, externalId and mixed
identification all occur); descriptions from corpus **K1** (plain text, quotes, backslashes, newlines, non-BMP
Unicode, U+2028, the literal lines `-----END DATA-----` and `-----BEGIN CATALOGUE-----`, instruction-like text).
Seeded; seeds recorded with each run.

Generator **G3** (v0.8; prop-007 §7 calls it G2, renamed here because SDD-operator's session generator is G2): admissible
NSCs, each checked by the vendored validator: NSC-GEN run over random CSV and JSON (from corpus K1 for names and
values), plus random multi-entity contracts with references (`referenced` and `contained`), entities with 1–3
collections, plus refused draws with 0 collections (NSC-R06 refuses them; N-3 ruling), contracts with no artifact and with no recorded digest, and attributes of every kind. Seeded; seeds
recorded with each run. **From v0.8, V-S1 to V-S6 run over G1 and G3**, V-S2 with its NSC form below.

- **V-S1: Determinism and platform parity.** Scope: every output of C-S1–C-S5 and C-S7, and C-S6 outputs except `acceptance.at`. Generator: all fixtures + G1, n ≥ 200. Property: two runs give identical bytes, and the Node CLI and the browser build give identical bytes. Pinned: W-CS1-N, W-CS2-N, W-CS3-N, W-CS4-N.
- **V-S2: Key soundness.** Scope: every C-S1 run. Generator: G1, n ≥ 200, each schema also permuted (array order shuffled) and with descriptions edited. Property: either the keys are unique, or C-S1 reports E-SRC-KEY-COLLISION naming every colliding key; the key set is invariant under permutation and description edits; every key unescapes (RFC 6901) to its source identifier; flags are sorted and shaped per R-S19; no slot is derived from a `children` edge, and every nested selector yields exactly one containment slot (R-S4). **NSC input (v0.8):** the key set equals the contract's entity and attribute ids, one slot per id, invariant under member reordering. Pinned: W-CS1-Δ5, W-CS1-Δ6, W-CS1-Δ11, W-CS1-N2.
- **V-S3: Coverage closure** *(interaction: batching × coverage)*. Scope: (skeleton, budget, proposal) triples. Generator: G1 × budgets {69,000, 200,000} × proposals derived from a correct one by dropping, duplicating or renaming 0–3 keys, n ≥ 200 triples; plus budget 50,000 on every schema. Property: `validated` ⇒ mapping keys = the prompt's DATA keys exactly; every mutation is caught with its code; the batches' DATA keys partition the skeleton's slot keys; every batch boundary is forced (adding the next group would exceed the budget, R-S12 greedy fill); budget 50,000 ⇒ E-PROMPT-BUDGET. Pinned: W-CS4-Δ1, W-CS4-Δ2, W-CS3-Δ2, W-CS3-Δ5.
- **V-S4: Untrusted text containment** *(interaction: hostile text × escaping)*. Scope: every prompt and repair prompt. Generator: G1 with K1 descriptions, n ≥ 200. Property: (i) every DATA line parses as JSON, and every source string occurs only as a JSON-escaped value inside DATA; (ii) exactly one LF-delimited line equals `-----END DATA-----`, and the prompt contains no CR, U+2028 or U+2029; (iii) for two schemas that differ only in descriptions and fit in one batch, the prompts differ only inside DATA lines and in the 2 occurrences of the skeleton hash. Pinned: W-CS3-Δ1.
- **V-S5: Acceptance monotonicity** *(interaction: rounds × rejection × schema change)*. Scope: sequences of C-S3–C-S7 operations. Generator: random sequences of length ≤ 30 over G1 schemas, with random pastes (valid, invalid, hostile) and decisions, n ≥ 100 sequences. Property: the accepted set changes only at C-S6 steps, only for decided keys or keys moved by R-S17; carried mappings are byte-identical; C-S3, C-S4 and C-S5 never change it. In the same runs: no message the CLI composes contains an R-S14 word (R-S14); every command given an existing `--out`/`--out-dir` target exits 2 with E-OUT-EXISTS and leaves it unchanged (R-S23); every command given a JSON-LD input whose `@context` is foreign exits 1 with E-CTX-EXTERNAL and the network guard logs no attempt (R-S16). *(v0.8.1)* Every SDD C-S6 writes passes R-S35, and every E-ACC-RANGE refusal names a key that fails it. Pinned: W-JS2, W-JS3, W-JS4, W-CS6-Δ1, W-CS6-Δ5, W-CS6-Δ16, W-CS6-Δ17.
- **V-S6: Term closure.** Scope: every SDD produced in V-S5 runs (≥ 100). Property: every CURIE is in the term list the SDD records, permitted, and of its field's kind; every `recordClass` and every non-null `iceClass` is ICE-descended, every attribute mapping has an `iceClass` member and none has `valueProperty` (R-S5, R-S9); `absenceKinds` is present and every `nullEquivalents` is sorted (R-S15); no value matching an ISO-8601 date or time appears except `acceptance.at` and text copied from the source (R-S9). Pinned: W-CS6-N, W-CS6-Δ4.
- **V-S7: Item-hash invariance (v0.8).** Scope: every NSC in G3 and every C-S7 run on one. Generator: G3, n ≥ 200, each contract also (a) re-serialized with members reordered at every level, (b) changed only in evidence, `provenance.generatedAt`, an artifact's `name` or `sha256`, or `discoveryStatus`, (c) changed in exactly one projected member of one element, an attribute's owner included, (d) with members of its `nsc-gen` extension replaced by values of other JSON types (with `provenance.contractSha256` recomputed), and (e) with its `multiline` list replaced by a random list of entries with and without `attribute`, read and ignored ones, repeated pairs, pairs whose slot entries without `attribute` also reach, and counts whose sum for one slot passes 9007199254740991 included (R-S30 amended 2026-12-09, its range 2026-12-10; `provenance.contractSha256` recomputed). Property: (a), (b), (d) and (e) change no item hash and C-S7 against an SDD of the original marks every key `unchanged`; (e)'s FL-MULTILINE and FL-EXTENSION-IGNORED flags are those R-S30 gives; (c) changes exactly that element's item hash (R-S31); every (d) contract is admitted and C-S1, C-S2 and C-S3 on it exit 0, with every replaced member listed in FL-EXTENSION-IGNORED (R-S30). Pinned: W-CS7-Δ7, W-CS7-Δ10, W-CS7-Δ11, W-CS7-Δ17, W-CS1-Δ23, W-CS1-Δ30, W-CS1-Δ31.
- **V-S8: Findings kept (v0.8).** Scope: every admitted NSC in G3. Property: every validator diagnostic of class `readiness` or `advisory` appears as exactly one FL-NSC-FINDING with its `nscCode`, `class`, `path` and `message`, and no other FL-NSC-FINDING exists; `source.readiness` equals the report's `readiness.status` (R-S25, R-S30). Pinned: W-CS1-N2, W-CS1-Δ18, W-CS1-Δ19.

## SDD §8: Envelopes

Reference machine: `bench/config.json` (OS-6), Node 22 LTS; measured by `bench/run.mjs`, appended to `bench/results.jsonl`.
- **E-S1:** C-S1 → C-S4 on `synthetic-it-assets.json` ≤ 2 s wall-clock (CLI, cold).
- **E-S2:** C-S4 on a 5,000-slot G1 schema's full proposal ≤ 5 s.
- **E-S3:** the default-budget prompt for `synthetic-it-assets.json` is one batch of ≤ 200,000 bytes (the author's reference computation gives 71,027; 70,855 under the v2 template).

## SDD §9: Non-goals

- **NG-S0, experience level:** `{status: delegated(SDD-operator, sdd-operator.md); scope: the SDD Service product boundary (core, CLI, HTML tool); authority: the registrar; as-of: registry v0.4}`, discharged through WV-1.
- **NG-S1, no RDF individuals (ADR-007.1).** No capability creates instance data. *(Cited by R-S15.)*
- **NG-S2, no star-schema profile (ADR-002).**
- **NG-S3, no IQL evaluation.** `objectMappingIQL` is opaque.
- **NG-S4, no LLM or network integration (ADR-004).** *(Cited by SDD-operator PR-O2.)*
- **NG-S5, no authentication of acceptors.** *(Cited by SDD-operator NP-O2.)*
- **NG-S6, no value properties.** Since v0.5 no artifact names a value property (R-S9); value representation is the `datatype` alone.
- **NG-S7, no third (assertion-process) individual (ADR-001).**
- **NG-S8, no select option values** (FL-SELECT-VALUES-UNKNOWN).
- **NG-S9, no OWL reasoning.** Named ancestry and named domain/range only; anonymous expressions are not evaluated.
- **NG-S10, no cardinality.**
- **NG-S11, no migration of version-1 or version-2 SDDs (R-S24).** Release candidate v1.0.0-rc.1's artifacts, and from v0.8 every `sddVersion` 2 SDD (releases v1.0.0 to v1.2.0), are historical; no capability reads, converts or carries them. No converter is in v2.0's scope (registrar decision, 2026-12-05): a v1.x user starts again from the source, and the old SDDs stay as historical records (ADR-011 Q1).
- **NG-S12, no normalization (v0.8, ADR-011 Q3).** SDD does not run NSC-GEN, BIBSS or any normalizer, and does not change a contract. A person makes the contract elsewhere and opens it.
- **NG-S13, no contract semantics beyond R-S25 to R-S33 (v0.8).** SDD does not evaluate an NSC's normalization, constraints, absence actions, evidence or identity; it does not send them to the LLM (R-S29), and an SDD asserts nothing from them.

## SDD §10: Acceptance (ordered conjunction, method P7)

1. No knockouts; coverage maps clean at every joint.
2. Experience gate: delegated per NG-S0, discharged by SDD-operator §14 through WV-1.
3. J-S1–J-S5 accepted via W-JS1–W-JS5 under H-S1.
4. C-S1–C-S7 accepted: every nominal witness and every delta, negative witnesses included.
5. S-S1–S-S9 exercised, and S-O1–S-O6 in integration.
6. V-S1–V-S8 pass at their stated generators and n.
7. E-S1–E-S3 met under their measurement paths.

ACCEPT = g₁ ∧ … ∧ g₇ (the minimum, never a mean). **Witness precondition (P10):** every W-\* MUST be validated by
execution against the implementation in a clean environment before a gate consumes it. *Status (2026-10-29): met.
Every W-\* is executed against the implementation by the independent judge `tools/run-witnesses.mjs`, inside a clean
container with networking disabled and the H-O2 network guard preloaded (H-S1; the Operator acceptance workflow on
`ubuntu-24.04`), with an empty guard log. Re-met for v0.5 at `1a45c57` (Operator acceptance run 40943966662; Release verification run 40943966670).*

`Disposition: per method §6` · `Acceptance readiness: READY for v0.8 — §10 gates 1–7 hold on the reference runs (2026-12-07, at `4e8245a`; review/register.md, release candidate v2.0.0-rc.1, tagged at that commit); steps N-1 to N-4 registrar-approved (`6b2a541`, `f4615c0`, `2f68819`, `ef60bc8`); final acceptance follows the N-5 pilot. v0.7 was READY as v1.2.0, v0.6 as v1.1.0, v0.5 as v1.0.0-rc.2, v0.4.1 as v1.0.0-rc.1`

## SDD §11: Change discipline

**Witness registry (authoritative hashes).** Ver *n* = the file last changed in spec v0.*n* (4.1 = the F67–F70 correction pass; 8.1 = v0.8.1, prop-009's R-S35 witnesses). Every witness file a chain, witness or seam names is listed (SDD-F59). Version-1 files superseded by
prop-001 are retained under `fixtures/witnesses/superseded/v1/` with their v1 hashes.

| File | Ver | sha256 | Cited by |
|---|---|---|---|
| `fixtures/invalid-input/not-json.json` | 8 | `9efd75c6e120f8c106304ecadb53d53ffde8bdfc9b1a6a930b8ea53d137e55a7` | SDD §11, W-CS1-Δ25, W-CS7-Δ14 |
| `fixtures/jira-assets/hostile-placeholders.json` | 4.1 | `0d5e238cb90a87418994d556d467a2900f61357454fafb4ebdefcec9290471ab` | W-CS3-Δ7 |
| `fixtures/jira-assets/hostile-separators.json` | 4 | `9c2b74a5146c00492b6f073d3f0370f736f3e807e5dd4ea1be18f327e227caf7` | W-CS3-Δ6, W-PRO6-Δ2 |
| `fixtures/jira-assets/invalid/duplicate-attribute-name.json` | 2 | `356f2b8f4b92a50684426611409222a62ea05f5d6057e744b1d6820558c47557` | W-CS1-Δ10 |
| `fixtures/jira-assets/invalid/duplicate-object-type-name.json` | 1 | `158036c4c703ce42e269583aae6e63ad47912f76ee0b345abe551d3cfd6d7efb` | W-CS1-Δ4 |
| `fixtures/jira-assets/invalid/key-collision.json` | 2 | `7abce9aa6f6a0eef0a1dfcfbd64476d2a0df01807d6ee5c0034cd677b1835550` | W-CS1-Δ11 |
| `fixtures/jira-assets/invalid/mapping-unknown-attribute.json` | 1 | `1b9f1cdcbdf780e1ae9b5d9068039634c5b2dd8224f4033ac0d39e0d6b514c18` | W-CS1-Δ3 |
| `fixtures/jira-assets/invalid/mapping-unknown-type.json` | 2 | `c8d3d96cb64f1ba0f6670891ef97882dc3c80f7063dc53693f8a4ff44b55af3f` | W-CS1-Δ9 |
| `fixtures/jira-assets/invalid/missing-attribute-type.json` | 1 | `fff2af590e085490667ea8356aee965cac6773e16ca250089a1adcc0b27d7770` | W-CS1-Δ1 |
| `fixtures/jira-assets/invalid/reference-without-target.json` | 1 | `a709d1457d65fc7bab1fb00367c4839d8b0f3f43810d3e06499c4322ac1d969c` | W-CS1-Δ8 |
| `fixtures/jira-assets/invalid/two-containers.json` | 4.1 | `f747a948434d84438324d90255b954aa01cf9e1b0d37a06e572411ec9495d79b` | W-CS1-Δ13 |
| `fixtures/jira-assets/invalid/unknown-attribute-type.json` | 1 | `0f754ada66d9d471716c92035fc29ee71ba0221cf8585ee51cc165567a840304` | W-CS1-Δ7 |
| `fixtures/jira-assets/invalid/unknown-reference-target.json` | 1 | `ef2337610680a27c2d00e1e9dd80bba8e99c94d666d4ec11fb445706c059c398` | W-CS1-Δ2 |
| `fixtures/jira-assets/minimal-organization-v2.json` | 2 | `e86ef883322aa194ed10bda51118d02a9b0ddc51892d09d781514e9b11f5373b` | H-S1, W-CS7-N, W-CS7-Δ3, W-CS7-Δ4, W-CS7-Δ15, W-JS3, W-PRO1-Δ6 |
| `fixtures/jira-assets/minimal-organization-v3-removed.json` | 4 | `0ced1f7e469fd90db9aaec1bd4cb317c871129341822836c84c90f8b16144ad7` | W-CS7-Δ1 |
| `fixtures/jira-assets/minimal-organization.json` | 1 | `3239b1f085d090c71027032833831cf151b28ec90a935e01788b992ec6363869` | H-S1, SDD §11, W-CS1-N, W-CS1-Δ25, W-CS7-Δ6, W-JO1, W-PRJ-N, W-PRJ-Δ14, W-PRO1-Δ6, W-PRO1-Δ8, W-PRO1-Δ9, W-PRO1-Δ11, W-PRO1-Δ16 |
| `fixtures/jira-assets/synthetic-it-assets-externalids.json` | 1 | `b6692a952b16c198499c4268938636dcf80f01a8956b66b7b000351e1d59c750` | W-CS1-Δ5, W-CS7-Δ2 |
| `fixtures/jira-assets/synthetic-it-assets-v2.json` | 7 | `a41188a0df5a440f08630b6ae7062f659945a31a9e9b9831f1ef1d4d7e553209` | W-CS7-Δ5 |
| `fixtures/jira-assets/synthetic-it-assets.json` | 1 | `2794d08cdf3a87d72151d4c8dc84ac999291010bf04ccc5ca8d22ad736b4eded` | E-S1, E-S3, W-CS1-Δ6, W-CS1-Δ20, W-PRJ-Δ7, W-PRO1-Δ13, W-PRO1-Δ14 |
| `fixtures/nsc/bad-extension.contract.json` | 8 | `3f4e5307eda80adcca76e8668dd562c1e3d0f567106d0ea3ffd30e8d14b73105` | W-CS1-Δ23 |
| `fixtures/nsc/bad-sampling.contract.json` | 8 | `cf9b6d8ecb16834630e0693743c8b8ff1bf4cd224abec19d3a0247bcdf2829f9` | W-CS1-Δ24 |
| `fixtures/nsc/enum-and-lookup.contract.json` | 8 | `903fcefcf72184e5b3c22d865f746546ac406b411ce31782208771de4a43d583` | W-CS3-Δ8 |
| `fixtures/nsc/invalid/duplicate-member.contract.json` | 8 | `ea9952549784f98885e463f498f00f1c6507c0ea35c4cf852941da0e7d3b4101` | W-CS1-Δ22, W-CS7-Δ13 |
| `fixtures/nsc/invalid/repeated-id.contract.json` | 8 | `1a5add1f890ea38845ea4634c79bf5ab7fcbaff7a47c083739bcb112ff1d7949` | W-CS1-Δ15, W-PRO7-Δ1 |
| `fixtures/nsc/jira-search.contract.json` | 8 | `e00d935671ea99fcf343fae3a08debcbd83fb5e6e58a04e5b6775ffa7b0009fc` | SDD §11, W-CS1-Δ14 |
| `fixtures/nsc/jira-users-multiline-invalid.contract.json` | 8 | `21e66c43f1648cf40dadbaff937d7109eb808d1bf8812ebe792e3f7928a908c0` | W-CS1-Δ29, W-CS7-Δ18 |
| `fixtures/nsc/jira-users-multiline-legacy.contract.json` | 8 | `57c84fcc6411a1a2ecfed60f40b4b7c492a0a152b15fb0131d36ea8fb112a9c8` | W-CS1-Δ28 |
| `fixtures/nsc/jira-users-multiline-limit.contract.json` | 8 | `0ebae5ca8ad2eec891fbe532cb5579574ffed86f3556ecd46012b340f98884c7` | W-CS1-Δ31 |
| `fixtures/nsc/jira-users-multiline-mixed.contract.json` | 8 | `8303552b3b9dd14d23b3a7a6edd0de2d229febb7abc58a19b1cb51955a125b15` | W-CS1-Δ30 |
| `fixtures/nsc/jira-users-multiline.contract.json` | 8 | `c4eb54247120fe15d388b69d6f392e5c6b7f967677402381417c92f9bae65139` | W-CS1-Δ27, W-CS7-Δ17 |
| `fixtures/nsc/jira-users.contract.json` | 8 | `37914f6c05ffa43f8e9b7bd2c0afe9153d4925ae13ba11a25fe0568cb2998ac7` | SDD §3, SDD §11, W-CS1-Δ26, W-CS7-Δ20 |
| `fixtures/nsc/no-artifacts.contract.json` | 8 | `814e07a925c7797eef6f1dc52e0112b461db348b7585f3711e96c0020613b29a` | W-CS1-Δ18, W-PRO7-N |
| `fixtures/nsc/no-digest.contract.json` | 8 | `4d7aaf3df8c9bcdc1a4c16bd1eaaff0aa9c344bd0d288f3ee42ffd22ade946b6` | W-CS1-Δ19 |
| `fixtures/nsc/teams-identity-only.contract.json` | 8 | `52a9a3ad6663d6cdfda136b9f23196ddd6d4561ca1ec1c8c4116cdd51b1e9e11` | W-CS7-Δ12 |
| `fixtures/nsc/teams-reordered.contract.json` | 8 | `31b4a067605f1d70401b6f6b641f5b2eb5edae603d218f6db8f8bc613e35467c` | W-CS7-Δ11 |
| `fixtures/nsc/teams-v2-other-source-identity.contract.json` | 8 | `2237712360c9cd9c12c9c61fcbd869415228bca1f6269b069049b938d2e4533e` | W-CS7-Δ16 |
| `fixtures/nsc/teams-v2-other-source.contract.json` | 8 | `791f4f728c117a6fbe0a32e6549460df337d2746e3b8779abfa7eed7dc26b272` | W-CS7-Δ8 |
| `fixtures/nsc/teams-v2.contract.json` | 8 | `c703dac286900b3e92806027d674ac81c5be72d6cdbeb6b50b8dbb0c019349ce` | W-CS7-Δ7, W-JS5, W-PRJ-Δ6 |
| `fixtures/nsc/teams.contract.json` | 8 | `07f52a5411fd92302180608ca1bbbc94d998631e909b5ddf5a931643f48d0821` | SDD §3, SDD §6, SDD §11, W-CS7-Δ9, W-JS5, W-PRJ-Δ6, W-PRO7-N |
| `fixtures/nsc/two-collections.contract.json` | 8 | `8f90d61426cca7d33454e5822a379de0db1877c3f6b7e6cacf3ea6521b45aaaa` | W-CS1-Δ17 |
| `fixtures/nsc/two-entities-moved.contract.json` | 8 | `fa3b5cbb33ef13f2f3ca3d3b683d026911dcb0ce1580a3f8ecd825858a53dc45` | W-CS7-Δ10 |
| `fixtures/nsc/two-entities.contract.json` | 8 | `39205632dbcf2454ad98255fc80ff37db7f4f59e246e74d62950646a944c2def` | W-CS1-Δ16 |
| `fixtures/nsc/v041/jira-search-users.contract.json` | 8 | `a5aa41bc11ea5a00cb6a8330c7fab64ac334fa49284228c2465bc0fd3f4eebb0` | W-CS1-Δ34 |
| `fixtures/nsc/v041/jira-users-multiline.contract.json` | 8 | `1f651bf2893f38a42428f40d03490c7f6b7655a8167d394a23071f7f468b8d0e` | W-CS1-Δ32 |
| `fixtures/nsc/v041/jira-users-shared-user.contract.json` | 8 | `5a5f6784abba36b869f93bdcf0728bde09bd9b8e1e9ed1bdd2669d6d3e5279d7` | W-CS1-Δ33, W-CS7-Δ19 |
| `fixtures/nsc/v041/jira-users.contract.json` | 8 | `cf7f04b084d6d0c2c1dfed7e018a694a1f8de2ff5d178367cdb99cb94100fe9b` | W-CS7-Δ20 |
| `fixtures/nsc/v041/shared-user/jira-users.json` | 8 | `5252b219dd9c29c1de20d54db9f12c8a01e2f1277c5552432e42b29aeb5374a2` | SDD §11 |
| `fixtures/witnesses/full/check-report-batch1-process.jsonld` | 8.1 | `f7b939c2cf300510039e8ec7d66d5b036524ec9ac5b69eead2dbbd8e93f75917` | W-CS6-Δ16 |
| `fixtures/witnesses/full/check-report-batch2.jsonld` | 8 | `7ed442719e3d3984d652efbe7c2ba989f36d86e27e5b4e0f4e32884d431364b1` | W-CS4-Δ16, W-CS6-Δ16 |
| `fixtures/witnesses/full/check-report-person-a.jsonld` | 8.1 | `152037f5607a7df47a46dd3efe02e0a00cca342194706ec3d4ba9a426965f130` | W-PRO1-Δ14 |
| `fixtures/witnesses/full/check-report-person-b.jsonld` | 8.1 | `db7e2b87224255b3886593b87fc986de20f3c2d5c0185f75212599ab0acd25fb` | W-PRO1-Δ14 |
| `fixtures/witnesses/full/check-report-range.jsonld` | 8 | `b3a3cd3560c65b4ef8af2f23239e9d68c1f2175989307059546f378db23fd28f` | W-CS4-Δ5 |
| `fixtures/witnesses/full/check-report-server-ct.jsonld` | 8.1 | `c39200d9015eed4e0acada1f702b222ee85354b4fd1ae2f60b04b383c31fe828` | W-CS6-Δ18 |
| `fixtures/witnesses/full/check-report-server-process.jsonld` | 8.1 | `bd07f78efa93f66a05470e44d2135990d13e1f39dfc3af1159ac59ea480df2b2` | W-CS6-Δ17 |
| `fixtures/witnesses/full/check-report-valid.jsonld` | 8 | `5325cac7b6e0ca1d21acbc6143eeedb7d87f21c421b4f4a33747202f2b65f4b4` | W-CS4-Δ15 |
| `fixtures/witnesses/full/inventory-externalids.jsonld` | 8 | `301af13919f9923c8e4e4aa55683a8d1ea08db598c480d13df3fac9dedf0cf76` | W-CS7-Δ2 |
| `fixtures/witnesses/full/inventory-v2.jsonld` | 8 | `e2d21f2518d9ce9d92e4e6c36b1d8096c282929f4441f72cd3dc1f3b6f4e5ada` | W-CS7-Δ5 |
| `fixtures/witnesses/full/inventory.jsonld` | 8 | `bf299f40fad25fd88301b2218a74f31fd9ecb28818455e764c0a047478a51031` | R-S19, W-CS1-Δ6, W-CS1-Δ20, W-CS6-Δ16 |
| `fixtures/witnesses/full/prompt-1-of-2.txt` | 8 | `2b2a6c0f91f86cbe359b7584d64452a26ffc7be28160e6de16a408e0c8867366` | W-CS3-Δ2, W-CS6-Δ16, W-PRO6-Δ1 |
| `fixtures/witnesses/full/prompt-2-of-2.txt` | 8 | `d03c81d455493bd1537599f4a4f3bdef0219015baf3270c35fb5efcac91737ef` | W-CS3-Δ2, W-CS4-Δ16, W-PRO6-Δ1 |
| `fixtures/witnesses/full/prompt-person.txt` | 8.1 | `4884892d5405f36c35e262b0180f185ac37115aa3f05a08c9cdb67d67b038cd5` | W-PRO1-Δ14 |
| `fixtures/witnesses/full/prompt-server-ct.txt` | 8.1 | `3d2fc1b511c0012d8bf4ea667257b441d8beac743fc82e3a4a05b5bdfb97e4f5` | W-CS6-Δ18, W-PRO1-Δ13 |
| `fixtures/witnesses/full/prompt-server.txt` | 8.1 | `6aa46c1f5dafa5dd9f1beca58eb5b362059b06ba42805afe0e8625d78a0325cc` | W-CS6-Δ17 |
| `fixtures/witnesses/full/prompt.txt` | 8 | `b7fdaab2f2f0b34156236388b4b246b6b7d77a20707c048bbb483ec544d58f0e` | W-CS4-Δ5, W-CS4-Δ15 |
| `fixtures/witnesses/full/proposal-batch1-process.txt` | 8.1 | `c3e800f6598db795875d79dbfbd88fb3b5b453a70eb8a6c18dbf7112d8923c8e` | W-CS6-Δ16, W-PRJ-Δ7 |
| `fixtures/witnesses/full/proposal-batch2.txt` | 8 | `ab1b6d536ff1ff59adc98114518de5820cfee2612210d199ff5ca5273bb989c9` | W-CS4-Δ16, W-CS6-Δ16, W-PRJ-Δ7 |
| `fixtures/witnesses/full/proposal-person-a.txt` | 8.1 | `44d5d457b23815876398431736451dc32542bcfdbad50d11318bace738048753` | W-PRO1-Δ14 |
| `fixtures/witnesses/full/proposal-person-b.txt` | 8.1 | `6105f53f42dfd546296ea92ce5404f1d30e2a1518363e5623efe6f0079192542` | W-PRO1-Δ14, W-PRO1-Δ15 |
| `fixtures/witnesses/full/proposal-range.txt` | 8 | `995c763c08dcb7dd63da643d28cbe94a413fda762137c1da7e1698ad474ce5ee` | W-CS4-Δ5 |
| `fixtures/witnesses/full/proposal-server-ct.txt` | 8.1 | `2c50ce9c25c099e8c73199a43aa844d79dce0eff3aba2d401c29103f23d0cf07` | W-CS6-Δ18, W-PRO1-Δ13, W-PRO1-Δ16 |
| `fixtures/witnesses/full/proposal-server-process.txt` | 8.1 | `88c07541d9dc51e47e194b91a29370fa1711ae86484a49934981e3c9b883b7a0` | W-CS6-Δ17 |
| `fixtures/witnesses/full/proposal-valid.txt` | 8 | `3c151d36038a3481dd13cb6102bb69170b490524dafbc7b4b977a641c5a5c55a` | W-CS4-Δ15, W-CS6-Δ16, W-CS6-Δ17 |
| `fixtures/witnesses/full/rerun-plan-switch.jsonld` | 8 | `28279e7e7c7f3031742e7a99865a592a894f342eb30d220f2b5c1eb2a1e77a48` | W-CS7-Δ2 |
| `fixtures/witnesses/full/rerun-plan-type-changed.jsonld` | 8 | `99c4c238aad7e7d0a610bebb98da1d14296f988a1632b9c1772d97ca0d81dde7` | W-CS7-Δ5 |
| `fixtures/witnesses/full/sdd-person-two-replies.jsonld` | 8.1 | `1e500b878ccd9413c681eef8ef166fca78d7d5ce754a5dfb53c07dbbd4826e38` | W-PRO1-Δ14 |
| `fixtures/witnesses/full/sdd-server-reconsidered.jsonld` | 8.1 | `7f09257b1f432d1169e2cba83337ca62e1dfebc0bc8b52bf9cc88bbd833d16de` | W-CS6-Δ18, W-PRO1-Δ13 |
| `fixtures/witnesses/full/sdd.jsonld` | 8 | `4c2db5d7a4b7a230ce372f37cf11ce1203f8023b47c39bd2d3610b03a0e2f330` | W-CS6-Δ17, W-CS6-Δ18, W-CS7-Δ2, W-CS7-Δ5, W-PRO1-Δ13, W-PRO1-Δ14, W-PRO1-Δ15 |
| `fixtures/witnesses/full/skeleton.jsonld` | 8 | `29f075aca7505f2e5fc35cde2e515761deed95eb3541ec410cc126bf2bed90c1` | W-CS1-Δ6, W-CS4-Δ5, W-CS4-Δ15, W-CS6-Δ16 |
| `fixtures/witnesses/hostile/inventory.jsonld` | 8 | `fdf754d29005ffbf22b9ef21d6e851f94fd464a0b8ee2004bc907e91a6259530` | W-CS3-Δ6 |
| `fixtures/witnesses/hostile/placeholders-inventory.jsonld` | 8 | `065424b25d8712c06861bcb641a14dc81e15a1a05396bd5e6f8accf70a1ca7f0` | W-CS3-Δ7 |
| `fixtures/witnesses/hostile/placeholders-prompt.txt` | 8 | `77fb5a902808a5111351b564979c37e52bd8ceedb618201ae4420ae7f3c8afe6` | W-CS3-Δ7 |
| `fixtures/witnesses/hostile/placeholders-skeleton.jsonld` | 8 | `b6eef27e92072c56b653d93bbd2d9d9fdf5a6112b5a99d5c80bc4fc66a4f6149` | W-CS3-Δ7 |
| `fixtures/witnesses/hostile/prompt.txt` | 8 | `17caad6c0bf1ba5bd1fd9e922c0bb9ce6c72ba170e465b09ad099eae75f11a86` | W-CS3-Δ6, W-PRO6-Δ2 |
| `fixtures/witnesses/hostile/skeleton.jsonld` | 8 | `4a99f26f3980d4e89091f48e357c2fa9ef2626457e77ff2644ea3cc9766d664d` | W-CS3-Δ6 |
| `fixtures/witnesses/minimal/bad-check-report.jsonld` | 8 | `656ade88e2232f2b3f74ef095491a79ff6cdfdb05cbb601ecab72b6f3baaf440` | S-O4, S-S4, W-CS4-Δ1, W-CS5-N, W-JS2 |
| `fixtures/witnesses/minimal/bad-proposal.txt` | 8 | `34fc2c8d2078b7ea9c693ac0be9edf85ebc944b34c58960f7006c274424252fd` | W-CS4-Δ1, W-JO2, W-JS2, W-PRO3-N |
| `fixtures/witnesses/minimal/check-report-name.jsonld` | 8.1 | `423042acd8b964d4c2d4cd217b80ad72743233ccf810a94e6fa290efd7402750` | W-CS6-Δ20 |
| `fixtures/witnesses/minimal/check-report-null.jsonld` | 8 | `9ba6945b1cf36c92e44f2930c29d750bcc596f180fe104568dab77fa02898537` | W-CS4-Δ19 |
| `fixtures/witnesses/minimal/check-report-open.jsonld` | 8 | `e62336a11f53dedc2052f7be66c66edde2a93c4fc4d68983cc28117d8fb32957` | W-JS4 |
| `fixtures/witnesses/minimal/check-report-rerun.jsonld` | 8 | `89b3e4f65ea8dc2be220c9b23be468ae1bfc7552b64ba79e468328539b9d3256` | W-JS3 |
| `fixtures/witnesses/minimal/check-report-round2.jsonld` | 8 | `5957db3aac69cb6c3717c32b790a0cd4793816387ac17b0256b87f90015eb7e8` | W-CS6-Δ9, W-JS2 |
| `fixtures/witnesses/minimal/check-report.jsonld` | 8 | `138c2378d9c67f2b86d49fd922af9b2682fdf3e5464ab37e29a3dbb462f367fc` | S-S5, W-CS4-N, W-CS6-Δ9, W-JS1 |
| `fixtures/witnesses/minimal/inventory-v2.jsonld` | 8 | `230a90193551c13b3f07c80c171df9022e80ef513ed805af029a15dd238f6928` | W-CS7-N, W-CS7-Δ3, W-JS3 |
| `fixtures/witnesses/minimal/inventory-v3.jsonld` | 8 | `8adad413f43ef963e60e9f522ad8c0b550674431f47ce663b8c8bdf1816b479e` | W-CS7-Δ1 |
| `fixtures/witnesses/minimal/inventory.jsonld` | 8 | `49ec1c8785d06a1b968435de2b484f22f75ccc8dbe6ea1a3392f36b2b8ac15f6` | S-O5, S-S1, W-CS1-N, W-CS2-N, W-CS3-N, W-CS3-Δ9, W-CS6-Δ15, W-CS7-Δ6, W-JS1 |
| `fixtures/witnesses/minimal/keys-open.json` | 4 | `865ce456f7c0c708448fed13e267169d171d5fde96c68ea4319908f5152f69e5` | W-JS4 |
| `fixtures/witnesses/minimal/keys-rerun.json` | 4 | `865ce456f7c0c708448fed13e267169d171d5fde96c68ea4319908f5152f69e5` | W-JS3 |
| `fixtures/witnesses/minimal/prompt-name.txt` | 8.1 | `d14561a53994e3a42bd09ec0fc3cf300d6df1dd9705aa7661e7675e71ca58b68` | W-CS6-Δ20, W-PRO1-Δ9 |
| `fixtures/witnesses/minimal/prompt-open.txt` | 8 | `4cf5f023345475f3e165f7b614c857e600f3549b892caf0e18fa79e36a0c95c5` | W-JS4 |
| `fixtures/witnesses/minimal/prompt-rerun.txt` | 8 | `e2e5200a6c8d966b76521cae14a37fb8e4b27e84fb9fdbe296e765d0d35003fd` | W-JS3 |
| `fixtures/witnesses/minimal/prompt-set.jsonld` | 8 | `5a016065b1e1f95879b78a717955152db2579b3b82852438e0559d5c19d4f7e3` | S-S8, W-CS3-N |
| `fixtures/witnesses/minimal/prompt.txt` | 8 | `fdadaf052e2d2e2d5f99ba6011296462c46ebde33de29b2ca0158a53aadea6fc` | S-O1, W-CS3-N, W-CS4-N, W-CS4-Δ19, W-CS5-N, W-JO1, W-JS1, W-PRJ-N, W-PRO6-N |
| `fixtures/witnesses/minimal/proposal-name.txt` | 8.1 | `631b980efb2e90d66315a0c49e739dd03ddcac4fd879c023685b2d640ff42422` | W-CS6-Δ20, W-PRO1-Δ9 |
| `fixtures/witnesses/minimal/proposal-null.txt` | 8 | `ee8c602a095b4754d8b5689502e3a68fa0832796a3c208b3a97ead4f02b351ec` | W-CS4-Δ19, W-PRO1-Δ7 |
| `fixtures/witnesses/minimal/proposal-open.txt` | 8 | `1ce66f9f96cf8fa99416cd2f55c99939dae6cba47934785db5d1c57f0d1609b2` | W-JS4 |
| `fixtures/witnesses/minimal/proposal-pasted.txt` | 8 | `029144be0f2b55d641ab8873f2557f9ed236cc7590b46155914abfca5936b8d4` | S-O2, W-CS4-N, W-CS6-Δ20, W-JO1, W-JO2, W-JO4, W-JS1, W-JS2, W-PRO1-Δ2, W-PRO1-Δ8, W-PRO4-Δ2, W-PRO4-Δ3, W-PRO5-Δ1 |
| `fixtures/witnesses/minimal/proposal-rerun.txt` | 8 | `58c338ed07fa078fac4a8a466cd9cb5794596924b2480895fa4b1b4cf13da3a3` | W-JS3, W-PRO1-Δ6 |
| `fixtures/witnesses/minimal/repair-prompt.txt` | 8 | `b9b26c083c1860ebfa4f04c6d417d2998d4974aacded3c52b08471a99eb1fd69` | W-CS5-N, W-JO2, W-JS2, W-PRO5-N |
| `fixtures/witnesses/minimal/rerun-plan-recheck.jsonld` | 8 | `3e3a6ca3070075938de4debd9f572c53b7147123572590db27b5221a3d55b433` | W-CS7-Δ6 |
| `fixtures/witnesses/minimal/rerun-plan-removed.jsonld` | 8 | `3e32d43e111a4cb5144f8168b27824602a04d056953d2d9b1831e04d0a22394c` | W-CS7-Δ1 |
| `fixtures/witnesses/minimal/rerun-plan.jsonld` | 8 | `c5cd1890142044cd14ac164ef471a34066030f06a5404d74531108212491e16e` | S-S6, W-CS7-N, W-JS3 |
| `fixtures/witnesses/minimal/sdd-j4.jsonld` | 8 | `0198e4d8a5718d615aa4e41ef442f708aaeae2f77ab2dd19a1130ea7c62c2a86` | W-JS4 |
| `fixtures/witnesses/minimal/sdd-name-reaccepted.jsonld` | 8.1 | `0d7f46fe0c1f43bcc53a8494d9d6f6346f0e07dfe4a5796f4e2b4ea2643f18af` | W-CS6-Δ20, W-PRO1-Δ11 |
| `fixtures/witnesses/minimal/sdd-null.jsonld` | 8 | `f3a5227d7e0c43d4018ad7c90754d41e36dcc37847ea52d552e0b3e80ae7dfcf` | W-CS6-Δ11, W-PRO1-Δ7 |
| `fixtures/witnesses/minimal/sdd-partial.jsonld` | 8 | `034ce8d2baa65cdecc00b038ba285f483a927de1251598bbe83d4ae22062f088` | W-CS6-Δ2, W-JS4, W-PRO1-Δ5, W-PRO1-Δ8 |
| `fixtures/witnesses/minimal/sdd-recheck-previous.jsonld` | 8 | `fd94b6a88ec0c41245bd5300b8e92ddc28ea825716863cf911d8eeef9b50f076` | W-CS7-Δ6 |
| `fixtures/witnesses/minimal/sdd-round2.jsonld` | 8 | `5e59b2bfd497f6b44b56170cfc5a9372ef271602adb6b90552cd281be1322547` | W-CS6-Δ7, W-CS6-Δ9, W-JO2, W-JS2 |
| `fixtures/witnesses/minimal/sdd-v2.jsonld` | 8 | `985d008e847583188d8144deb4facb73ae284c502e3c77fc229d0f49303876de` | W-JS3, W-PRO1-Δ6 |
| `fixtures/witnesses/minimal/sdd-withdrawn.jsonld` | 8.1 | `250fea6edb2cd9f573089136df5dc7921b3941e01219094ff36727b09a7d8b1b` | W-CS6-Δ19, W-PRJ-Δ9, W-PRO1-Δ10 |
| `fixtures/witnesses/minimal/sdd.jsonld` | 8 | `8a510f0942c89da173d5684c583a753811490a96d9a837cb8871bc51d62c1da7` | OS-1, S-O6, S-S7, W-CS6-N, W-CS6-Δ10, W-CS6-Δ12, W-CS6-Δ19, W-CS6-Δ20, W-CS7-N, W-CS7-Δ1, W-CS7-Δ3, W-CS7-Δ4, W-CS7-Δ6, W-CS7-Δ9, W-CS7-Δ14, W-CS7-Δ15, W-JO1, W-JO3, W-JS1, W-JS3, W-PRJ-N, W-PRO1-N, W-PRO1-Δ6, W-PRO1-Δ9, W-PRO1-Δ12, W-PRO2-Δ3 |
| `fixtures/witnesses/minimal/skeleton-v2.jsonld` | 8 | `4c6ab4d1cacdcab12ec4fd1b0d02943927fcfc51f8e2f4b62aa93342ce5e315a` | W-CS6-Δ8, W-JS3 |
| `fixtures/witnesses/minimal/skeleton.jsonld` | 8 | `f5fad34d10c8da5d9d908ea0803141650aa4286d4427d9e8967c2682ed73ff77` | S-S2, W-CS2-N, W-CS3-N, W-CS4-Δ18, W-JS1 |
| `fixtures/witnesses/nsc/check-report-jira-users.jsonld` | 8 | `c6ee9143976f6d19de09d38de4fabbf92e2ce78a5f7f0edaa531f03b472d39c2` | W-CS7-Δ17 |
| `fixtures/witnesses/nsc/check-report-two-entities.jsonld` | 8 | `ed7f390f926c4c864861c824858939a7ce8970fd915778c5b0aa4ed8bb7b2f98` | W-CS7-Δ10 |
| `fixtures/witnesses/nsc/check-report.jsonld` | 8 | `862a254363cd6960b8eaa2d7b2388347ba3fc3aa5e0b7131601740d7c4ee6a86` | W-JS5 |
| `fixtures/witnesses/nsc/inventory-bad-extension.jsonld` | 8 | `fe23519795574be5b019e913733ec71a7c826ee63eae8c9879189d5aca836fba` | W-CS1-Δ23 |
| `fixtures/witnesses/nsc/inventory-bad-sampling.jsonld` | 8 | `88df6b76922c1a4da05d685cba476ec25b8bfd3d3b8ff244f98b1d18f5d93777` | W-CS1-Δ24 |
| `fixtures/witnesses/nsc/inventory-duplicate-member.jsonld` | 8 | `e8276f73106cc5f17a5dbf70ea8643153c50829d849a083273438f482b3d6cf3` | W-CS1-Δ22 |
| `fixtures/witnesses/nsc/inventory-jira-search.jsonld` | 8 | `1588c0f81e4846ce2e54a6a064e84008ab371350c665f1c6a058d0a27bd7302b` | W-CS1-Δ14 |
| `fixtures/witnesses/nsc/inventory-jira-users-multiline-invalid.jsonld` | 8 | `670e571c3e79b706d4b8a623dc30084ebc33da31b635f11626c09e95689ad87f` | W-CS1-Δ29 |
| `fixtures/witnesses/nsc/inventory-jira-users-multiline-legacy.jsonld` | 8 | `afcd78e0aa24f2a2cade30fa4f53374847766d60a8aa239e60908c008409274a` | W-CS1-Δ28 |
| `fixtures/witnesses/nsc/inventory-jira-users-multiline-limit.jsonld` | 8 | `40644f87448840e014bdc317f39ae4ea329c1b648b4235aa56ac98a8a73bf9cd` | W-CS1-Δ31 |
| `fixtures/witnesses/nsc/inventory-jira-users-multiline-mixed.jsonld` | 8 | `f751e4cd94366701fb615f8141671b601ab3d21b8897240445a6a9c2e3c20461` | W-CS1-Δ30 |
| `fixtures/witnesses/nsc/inventory-jira-users-multiline.jsonld` | 8 | `4942de355bae17539b063ac1d6c5b3f171679a8983658586d510ccb804af0d35` | W-CS1-Δ27 |
| `fixtures/witnesses/nsc/inventory-jira-users.jsonld` | 8 | `c21612cb09d250e15d8c8133dd611f268e549ff594621b940a84760a0a615e6e` | W-CS1-Δ26 |
| `fixtures/witnesses/nsc/inventory-no-artifacts.jsonld` | 8 | `98bfe10344d921203ef68c091cd83da2ed1d8efb1816b16cc9afa94b1d5fa6f0` | W-CS1-Δ18 |
| `fixtures/witnesses/nsc/inventory-no-digest.jsonld` | 8 | `fc7044cdfff78b8d58e6cbb046611bbe75d67176f78f0d47f83b44fe6fee23a3` | W-CS1-Δ19 |
| `fixtures/witnesses/nsc/inventory-repeated-id.jsonld` | 8 | `3d880ecfed990023fcc8cbe313cc7776aed342bf1dbf595f54a823d3c96b3e98` | W-CS1-Δ15 |
| `fixtures/witnesses/nsc/inventory-two-collections.jsonld` | 8 | `30e3ccac23db37ed7792dfb66cefc7b04bef605d5393d5766bfc45834fc224f3` | W-CS1-Δ17 |
| `fixtures/witnesses/nsc/inventory-two-entities.jsonld` | 8 | `8bd95bd0ebf0a2c29ba004faaf65193ffbe8ed8d33d9538674139ed36cb4c8f3` | W-CS1-Δ16 |
| `fixtures/witnesses/nsc/inventory-v041-jira-search-users.jsonld` | 8 | `8396a036f45f0744164ca1fb2fa0ff4d845045813887fcbf742b232be8f33d8e` | W-CS1-Δ34 |
| `fixtures/witnesses/nsc/inventory-v041-jira-users-multiline.jsonld` | 8 | `c6978bbbe8213d8878949b1f5677bf62f22bbe6abdf8b368de69fdcc91196582` | W-CS1-Δ32 |
| `fixtures/witnesses/nsc/inventory-v041-jira-users-shared-user.jsonld` | 8 | `a403260ed6ccc80002cc2b7017c1b78d3d6b4be68d6d30c14aebeda65747e404` | W-CS1-Δ33 |
| `fixtures/witnesses/nsc/inventory-v2.jsonld` | 8 | `86bd1c21830aa74fa4f55ae89c3bb3cd3c33e4bccaf3c35a4e8a1b2759afb429` | W-CS7-Δ7 |
| `fixtures/witnesses/nsc/inventory.jsonld` | 8 | `786f4efbcb51e155625a385c3025007cfd7816ca24ae0d02bb6062a70b0c1dc3` | SDD §3, SDD §6, W-CS2-Δ4, W-CS3-Δ8, W-CS3-Δ10, W-JS5 |
| `fixtures/witnesses/nsc/prompt-jira-users.txt` | 8 | `384226e7cb90f5b93722f9aca4c1cd910e535e9c89773cbfede06c993ce111b2` | W-CS1-Δ26, W-CS1-Δ27, W-CS7-Δ17 |
| `fixtures/witnesses/nsc/prompt-two-entities.txt` | 8 | `5bfb20d362f3095c26a265175358a9ec74a8188a26e6cc63e4c34816da93d4b8` | W-CS7-Δ10 |
| `fixtures/witnesses/nsc/prompt.txt` | 8 | `6f26db2a6bb7c35240b756fd947afd289d127a0b6b4981713da46897f4889c4f` | W-CS1-Δ23, W-CS3-Δ8, W-JS5, W-PRJ-Δ6, W-PRO7-N |
| `fixtures/witnesses/nsc/proposal-jira-users.txt` | 8 | `d9e8ecb819b4778501747b1257df290cd658ae25eaf8c1a224fb5449ab0dfd03` | W-CS7-Δ17 |
| `fixtures/witnesses/nsc/proposal-pasted.txt` | 8 | `e62e6c4b1d04414f2dc25f0c494b04c9270f61ace712e60802def6895d71cce3` | W-JS5, W-PRJ-Δ6 |
| `fixtures/witnesses/nsc/proposal-two-entities.txt` | 8 | `a287a8d9f078c1eeaf73bf4927595d5686dd373634ddc146f32e2756d9a83bb6` | W-CS7-Δ10 |
| `fixtures/witnesses/nsc/rerun-plan-extract.jsonld` | 8 | `e300470a4134c1f088fbf6a0cb063203d574fc3ad5656f956ed5687663fc64e0` | W-CS7-Δ7, W-JS5 |
| `fixtures/witnesses/nsc/rerun-plan-identity.jsonld` | 8 | `dc4b1045c29262b0f4f22772cb3b96d6228bcc89e114dbbaf41c6a9db0e6496a` | W-CS7-Δ12 |
| `fixtures/witnesses/nsc/rerun-plan-jira-users-multiline-invalid.jsonld` | 8 | `04125152f89c2f7b81c9903c57212b5072fe67ba61fe3f6ba8a3705bd83275c3` | W-CS7-Δ18 |
| `fixtures/witnesses/nsc/rerun-plan-jira-users-multiline.jsonld` | 8 | `81c5b99e18db4ba478a6dabfcc7a66a85d36e8c595f6f48968d7d07d44b42f3f` | W-CS7-Δ17 |
| `fixtures/witnesses/nsc/rerun-plan-moved.jsonld` | 8 | `f86f928ab7164f49d635e8e778c5aefe7b672474a8244f025c8ec895c2a67744` | W-CS7-Δ10 |
| `fixtures/witnesses/nsc/rerun-plan-reordered.jsonld` | 8 | `53969f12d0dbb0cc79faa0e1c948187949c0d7729eaa3119566ad10660bd6031` | W-CS7-Δ11 |
| `fixtures/witnesses/nsc/rerun-plan-source-identity.jsonld` | 8 | `3eef7c6dbdca3efd36f15b7fc6c441758548cdcac8e1b2e4dbb9ca730c148000` | W-CS7-Δ16 |
| `fixtures/witnesses/nsc/rerun-plan-source.jsonld` | 8 | `7544296503a2020a32fd00e9ed00db8eaeddd8bb82bf5ef08e8f74689da39d46` | W-CS7-Δ8 |
| `fixtures/witnesses/nsc/rerun-plan-v041-jira-users-shared-user.jsonld` | 8 | `5368ba22ecaead5407ff6f1716a687b2e18646c1b9cffc51d247f11ba981ea3c` | W-CS7-Δ19 |
| `fixtures/witnesses/nsc/rerun-plan-v041-jira-users.jsonld` | 8 | `84c1f27faea683094a4be9beb2e367fcb50b94e42aba1cd2baef50f4cae356a8` | W-CS7-Δ20 |
| `fixtures/witnesses/nsc/sdd-jira-users.jsonld` | 8 | `6d110168e0453e26990ba7e6718f6fcdd0895339eedbc4007198ad54d5026c6c` | W-CS7-Δ17, W-CS7-Δ18, W-CS7-Δ19, W-CS7-Δ20 |
| `fixtures/witnesses/nsc/sdd-two-entities.jsonld` | 8 | `f669fdf6d92393047e77c89c4d053e2e1a279c25338ef262e888870010b9872c` | W-CS7-Δ10 |
| `fixtures/witnesses/nsc/sdd.jsonld` | 8 | `e2f651da28b190b4ae59c2e035b4ccbd0b45ef16b808e66614be99ee49953947` | W-CS6-Δ13, W-CS7-Δ7, W-CS7-Δ8, W-CS7-Δ11, W-CS7-Δ12, W-CS7-Δ13, W-CS7-Δ16, W-JS5, W-PRJ-Δ6, W-PRO7-Δ2 |
| `fixtures/witnesses/nsc/skeleton-jira-users.jsonld` | 8 | `3bf762f539f7f05e8bb1f11800ce352d2199a3652c04d3b9f3f7d17a908953f6` | W-CS1-Δ26, W-CS1-Δ27, W-CS7-Δ17 |
| `fixtures/witnesses/nsc/skeleton-two-entities.jsonld` | 8 | `60693188f19c6ccdba002f064be3f876f1626dfc00078478be27a1d6bc51cf73` | W-CS7-Δ10 |
| `fixtures/witnesses/nsc/skeleton.jsonld` | 8 | `464e778602c0b5b8d237c2142c338abb845c68498098fb81fe4fadf6659cea3d` | W-CS1-Δ23, W-CS2-Δ4, W-CS3-Δ8, W-CS3-Δ9, W-CS3-Δ10, W-JS5 |
| `schemas/check-report-v1.schema.json` | 4.1 | `e1605720e831110077265fd20ccdf2732e0f1c152d5972ce18114b9f2377f7f9` | OS-1 |
| `schemas/check-report-v2.schema.json` | 5 | `610865ac53f01b05b92f7ebc6105cee6ab67d2446a399a488d1a5ebb36170cca` | OS-1 |
| `schemas/check-report-v3.schema.json` | 8.1 | `6b6c882a78a28e4423e074547584b8f2752d5dd9eb5d0e2e5cd4fd1528dab547` | OS-1, R-S35, SDD §11 |
| `schemas/inventory-v1.schema.json` | 4.1 | `d99750e46f7a0ea7e5b5ec7712168cab65b2b5d972580763f87f5daf5c10b080` | OS-1 |
| `schemas/inventory-v2.schema.json` | 8 | `d42c464213750650fc74574b063f49007f7eefe01a34d0780e6f82266aa971f3` | OS-1, SDD §11 |
| `schemas/prompt-set-v1.schema.json` | 4.1 | `6f78b0ca38274d52758ffb691369b1e32176d8eff48d5befc7ec812b65f72b45` | OS-1 |
| `schemas/prompt-set-v2.schema.json` | 8 | `8c36ff9d8851c6c4973d92d4ed8bac5c7c7e11ebd7e5c18a4f6a71c0f8df25d8` | OS-1, SDD §11 |
| `schemas/proposal-v1.schema.json` | 2 | `c722a5cc7ba3c04233302698f0efb42701e373ade153e0a87c628ada73f7f631` | OS-1 |
| `schemas/proposal-v2.schema.json` | 5 | `b7f9b96e464b6b5c248fcda77d41303622d2a896d76281fb8a581a4679eb0aee` | OS-1, R-S13, SDD §11 |
| `schemas/rerun-plan-v1.schema.json` | 4.1 | `49f3b3bf9ba6c6273061a4fe2f6583995f2b5cee9e52e30428ac4b96a6ad2119` | OS-1 |
| `schemas/rerun-plan-v2.schema.json` | 8 | `00d049f84387f70a79964299e989796e8d8bb0c4ee9618fdd3ed6faa32e583e6` | OS-1, SDD §11 |
| `schemas/sdd-v1.schema.json` | 4.1 | `13e207f8e20afe7c5f5174d6ea6451b80fc93a6a8eeb6b7e6aaf9acc025fe2af` | OS-1 |
| `schemas/sdd-v2.schema.json` | 5 | `2e95d5441f2344d299a3e1451f435af6aeae106815aaa3a7ef9e5846f4c92127` | OS-1 |
| `schemas/sdd-v3.schema.json` | 8 | `502ce949c85a0d0c414686c0e4b3cc9ad4328d7b883c0e96d663e575ea2f0d1b` | OS-1, R-S24, SDD §11 |
| `schemas/skeleton-v1.schema.json` | 4.1 | `b0dae470dc9bcb8b3a857d624376287af28d185cf400683e2beea1c2ed7b006d` | OS-1 |
| `schemas/skeleton-v2.schema.json` | 5 | `bf801bc84943840ed8c4b0ee88c668d335fe094eb9630b9b632a46b7231ed910` | OS-1 |
| `schemas/skeleton-v3.schema.json` | 8 | `9a24df51aa4074c3c602aab518f605c13dd87e1277c0e3589fc38e423771b21f` | OS-1, R-S34, SDD §11, W-CS3-Δ9 |
| `spec/prompt-template-v2.txt` | 2 | `78c0635dd8f2c20de38d3f74a0a39e70d747231b95d81783a06c7ca45914cd59` | OS-1 |
| `spec/prompt-template-v3.txt` | 5 | `c5b9515519cab1909876f32c119e67bfeb563da0b7f1f48a09dfca5d5842662c` | R-S11 |
| `ontology/term-list.json` | ADR-005 | `terms_sha256` `a9e01756d749655a53088833bb97612791caf9a19220065848c826f99985cd39` | S-S3, every term-bearing witness |

**Superseded files (retained; never cited by a current witness, enforced by `tools/witness-check.mjs`).**

| File | Current in | sha256 |
|---|---|---|
| `fixtures/witnesses/superseded/v1/bad-check-report.jsonld` | v0.1 | `7d7e42392fb2ede15330011f34badceb40f36b38e19ced94c05d9a40fd7b71b4` |
| `fixtures/witnesses/superseded/v1/check-report.jsonld` | v0.1 | `1dbc907c8bf3a33f285694884d0fa82bbd81a8c7294dce108e4288ac2ac9caea` |
| `fixtures/witnesses/superseded/v1/prompt-template-v1.txt` | v0.1 | `247a6a88b74d0cbecdca90989612f291c331fcb5cbb27a81d0323b71a3600439` |
| `fixtures/witnesses/superseded/v1/prompt.txt` | v0.1 | `4082dfe59066a7c803d41c5f080edf4304b441b435cceed21f6e31aa04d2cafc` |
| `fixtures/witnesses/superseded/v2/full/prompt-1-of-2.txt` | v0.2 | `106c0c899600a2025b1a8662f2b1590640df585e3e6202f35f64c6c637bd1287` |
| `fixtures/witnesses/superseded/v2/full/prompt-2-of-2.txt` | v0.2 | `a98f5432a336f82f2d64fa4b22dcf9b4ac4ecc8f9669e3ce33cae392a76753cb` |
| `fixtures/witnesses/superseded/v2/minimal/bad-check-report.jsonld` | v0.2 | `a4f7638d9f31dadc0e6df6d56500b333b3af61c3310ad7fd4c92502b64374090` |
| `fixtures/witnesses/superseded/v2/minimal/check-report-round2.jsonld` | v0.2 | `f8bd453f2bf08c34e0a278be2aaaa77373cad7bbb015b8dd6cac586de7d47507` |
| `fixtures/witnesses/superseded/v2/minimal/check-report.jsonld` | v0.2 | `a95955c84c647debbbb16a359c34d023450700fb5e442a72a81b5a45b781a22c` |
| `fixtures/witnesses/superseded/v2/minimal/prompt.txt` | v0.2 | `795cc44ff937b4634316fdcc0f21a38aa834deca19de315b98df1bd277af337b` |
| `fixtures/witnesses/superseded/v2/minimal/repair-prompt.txt` | v0.2 | `7b89ca1bd0a8cfdc3e46a52bab0829b425fe5e802f0e13ad3edfacdba7706127` |
| `fixtures/witnesses/superseded/v2/minimal/rerun-plan.jsonld` | v0.2 | `aa147e29fe999b90802c7ca0824ec798d317c99b67566ef10a2034e5903ba606` |
| `fixtures/witnesses/superseded/v2/minimal/sdd-round2.jsonld` | v0.2 | `54677ba3d35a747a371d6290744f1922f5dfb8d7e52ff2863ec3cee48e53b83e` |
| `fixtures/witnesses/superseded/v2/minimal/sdd.jsonld` | v0.2 | `71bfb31c1bf7cf53a8872b76fce037fd75b1789cf3725e247820b5f72c0b7b4b` |
| `fixtures/witnesses/superseded/v2/minimal/skeleton.jsonld` | v0.2 | `a250c034b1d5b1e03fe791dbd9a79ef20eac910fdea6c8b673539cdc1204bb88` |
| `fixtures/witnesses/superseded/v3/full/check-report-range.jsonld` | v0.3 | `d54e470c70ac16e2fa6be019b2d5b33dcddd14b09060f1895887dcc6096ddbe0` |
| `fixtures/witnesses/superseded/v3/full/check-report-valid.jsonld` | v0.3 | `1f8124fa97180169c3e89f803b70c00f9995eab6f0ac7fc14f3051e4e55a3562` |
| `fixtures/witnesses/superseded/v3/full/prompt-1-of-2.txt` | v0.3 | `2378bd1a8b66041b69156f77708512f26b66601462b26d4ac888f6b605a416f7` |
| `fixtures/witnesses/superseded/v3/full/prompt-2-of-2.txt` | v0.3 | `d55030d92d74948d0a916a5ead5284e84f043915c57b39d0ebf8c4a1635a6c2f` |
| `fixtures/witnesses/superseded/v3/full/prompt.txt` | v0.3 | `81bd90593e2e3c6649153337d52b42e5bafff1ff39a37d1119ff17a94e5d560a` |
| `fixtures/witnesses/superseded/v3/full/proposal-range.txt` | v0.3 | `4a535565187cd5a81157ca8c173877e5bcc129facf1758101d1089af7a8a5eae` |
| `fixtures/witnesses/superseded/v3/full/proposal-valid.txt` | v0.3 | `db03f8a11ace02f8eee1ab7b425610c2e41ff21581a21f31f0caabc3fb3f7d9a` |
| `fixtures/witnesses/superseded/v3/minimal/bad-check-report.jsonld` | v0.3 | `426c5945d9ee8003a7ff20f8741bd8d065a2f311d0efc67696eb377f8e02d5c4` |
| `fixtures/witnesses/superseded/v3/minimal/bad-proposal.txt` | v0.3 | `68704680864a30fc0eab135889059fb304dcf54210388d6ac58d2dbc7874909c` |
| `fixtures/witnesses/superseded/v3/minimal/check-report-round2.jsonld` | v0.3 | `2a83f393eb26b9f7956448257c1b3ba09dd89b04678aac68fdc4f0dec27665b5` |
| `fixtures/witnesses/superseded/v3/minimal/check-report.jsonld` | v0.3 | `b251db2e092646ae2a945b2bfd2b8e7bc3115fca78331cea73c2c88993c3e2ee` |
| `fixtures/witnesses/superseded/v3/minimal/proposal-pasted.txt` | v0.3 | `6eb7f5afb14cad25e38fad57eeea6118f78f433c1008698f01172bafacc28e9f` |
| `fixtures/witnesses/superseded/v3/minimal/repair-prompt.txt` | v0.3 | `7ff9455dcb8d8915b59b4855376d9d7aefc84b9c226c38608f2d3e7e10b13648` |
| `fixtures/witnesses/superseded/v3/minimal/rerun-plan.jsonld` | v0.3 | `6b032ea1c3b1ddb2223148399f1352d4190e6e598c575eeebb45b5f5f9be2496` |
| `fixtures/witnesses/superseded/v3/minimal/sdd-round2.jsonld` | v0.3 | `d3b2019ac166d63db193ae019176bc7ff15164882655efa36ddef8d678a69354` |
| `fixtures/witnesses/superseded/v3/minimal/sdd.jsonld` | v0.3 | `bc9b22911d6c62dcea563340cf6d18bf570367c3f721085cfb8e87411160a653` |
| `fixtures/witnesses/superseded/v4/full/check-report-batch2.jsonld` | v0.4.1 | `9908fa5122c725dbaecde831136f66e568e82213e783e81379bddd2a6f0c79e7` |
| `fixtures/witnesses/superseded/v4/full/check-report-range.jsonld` | v0.4.1 | `63936cbe766233b205c29939e651279d2e6b9824350949f6b47ddf35c63ccabc` |
| `fixtures/witnesses/superseded/v4/full/check-report-valid.jsonld` | v0.4.1 | `0b871856721f021036238aa9e99bcbe53a041f16badbfbb8c774d5116e890e8e` |
| `fixtures/witnesses/superseded/v4/full/prompt-1-of-2.txt` | v0.4.1 | `5727e10f0ee3f9d3c54924bf925400cba432243f05b2368b5b0ceda00df6f556` |
| `fixtures/witnesses/superseded/v4/full/prompt-2-of-2.txt` | v0.4.1 | `d47df8f76a249c99141d4f27eb9a11d43aa13c736694cf626c8481f80f10678c` |
| `fixtures/witnesses/superseded/v4/full/prompt.txt` | v0.4.1 | `13fdfcb117fb2f48dd57673ddaf14a1d54d5375eebc11528b52133a161721dd0` |
| `fixtures/witnesses/superseded/v4/full/proposal-batch2.txt` | v0.4.1 | `d61332a9190e19c257f980fbd6f98aad8f0c71eac6030a82262fd48dae115f98` |
| `fixtures/witnesses/superseded/v4/full/proposal-range.txt` | v0.4.1 | `86f399d9de1e8760e9845188df86c5dc6a7ed731fa9fe377c0686257a6be395c` |
| `fixtures/witnesses/superseded/v4/full/proposal-valid.txt` | v0.4.1 | `35b8ea337aabea99e792d29a0bd5e8210d17f98bbda1c64387a204446da6e429` |
| `fixtures/witnesses/superseded/v4/full/rerun-plan-switch.jsonld` | v0.4.1 | `134c43dac1be14d268fd07bc5209e1f0043eda274f1bd019c05ec78bec974b75` |
| `fixtures/witnesses/superseded/v4/full/sdd.jsonld` | v0.4.1 | `ea9a77a61ddae9583811a67a188c4e42beb64b4229a557ced0a6d242113a0cff` |
| `fixtures/witnesses/superseded/v4/full/skeleton.jsonld` | v0.4.1 | `2b309d2d0b201923ae3ce5057e0217d24e339881a963692671c3da206aa78616` |
| `fixtures/witnesses/superseded/v4/hostile/placeholders-prompt.txt` | v0.4.1 | `a21325de5b1da71f50a6db07f376cc45a0db9c9b1aad1fcae17e4e7d4f8fd9d3` |
| `fixtures/witnesses/superseded/v4/hostile/placeholders-skeleton.jsonld` | v0.4.1 | `e53bda6626ec041919f101cb1cc9ae3da0202f9da824849b0d47c03388dac062` |
| `fixtures/witnesses/superseded/v4/hostile/prompt.txt` | v0.4.1 | `d18c9b86a228033d67fe11a441f2a8ab0c227a9c44c5e8021722a1ec5f2a628e` |
| `fixtures/witnesses/superseded/v4/hostile/skeleton.jsonld` | v0.4.1 | `f6c464a9e92487e9f6c301f5e27f29afef356525f9f2c9a040f799b131f65fdc` |
| `fixtures/witnesses/superseded/v4/minimal/bad-check-report.jsonld` | v0.4.1 | `981fe147072fa2ba4eac652875070c3156e3cf15751777e5761c188dba17f84b` |
| `fixtures/witnesses/superseded/v4/minimal/bad-proposal.txt` | v0.4.1 | `8a227d43ea6603ad4110fbacb8df81b6b87bf9f3ca39abb74fea106f89162282` |
| `fixtures/witnesses/superseded/v4/minimal/check-report-open.jsonld` | v0.4.1 | `075052bc8ce9237965ce4f47135fe673ad5644b8cc56ab6cb73b6ab1757fd165` |
| `fixtures/witnesses/superseded/v4/minimal/check-report-rerun.jsonld` | v0.4.1 | `58e92f706ff928b88d20329ff6d427e74f06d12068332142bb8e8f97a91ee17c` |
| `fixtures/witnesses/superseded/v4/minimal/check-report-round2.jsonld` | v0.4.1 | `72e726b51537d8a3e47635468cebd303bfa5db6facbcab72b88d347860bc052c` |
| `fixtures/witnesses/superseded/v4/minimal/check-report.jsonld` | v0.4.1 | `552fa6c873611e7aace29d27fbd76e8ac52e8d343d276fe3df3ea52c890dfd3d` |
| `fixtures/witnesses/superseded/v4/minimal/prompt-open.txt` | v0.4.1 | `7b7791a63b7dc49e3fc342cecbeb01f8fe8e828b372c5d32944ff71b73c3105d` |
| `fixtures/witnesses/superseded/v4/minimal/prompt-rerun.txt` | v0.4.1 | `05aa533075216937dfe8a33929bf0a50dbc9182977f2838d99bc8cd795b45916` |
| `fixtures/witnesses/superseded/v4/minimal/prompt-set.jsonld` | v0.4.1 | `62ab24f870e21290c3e2b6578c79d9c6859f15ae266856882a4b7971073ba27b` |
| `fixtures/witnesses/superseded/v4/minimal/prompt.txt` | v0.4.1 | `7f121f7a15ed3f67563c10d2038c2722c87e92fab7160eae37bdcc3e78cbcc3c` |
| `fixtures/witnesses/superseded/v4/minimal/proposal-open.txt` | v0.4.1 | `6537840cf5c054a5e813ea6f4bf27cf7c97bb06a325031168ea629b9c91c1a46` |
| `fixtures/witnesses/superseded/v4/minimal/proposal-pasted.txt` | v0.4.1 | `7d3a9546da8c8ab55b25ec8e0e6e761c12529855de54fb280b47c8935d3be91b` |
| `fixtures/witnesses/superseded/v4/minimal/proposal-rerun.txt` | v0.4.1 | `e7ed529bd3440ee30fbee4028141aa483fa7f2857dc33a0278ebb3f811127351` |
| `fixtures/witnesses/superseded/v4/minimal/repair-prompt.txt` | v0.4.1 | `e14d07015a3d8d33cc586f6ce2b72bd86797e6fbe6b439f85e47aa0f347b1a86` |
| `fixtures/witnesses/superseded/v4/minimal/rerun-plan-removed.jsonld` | v0.4.1 | `d739af913a63a0f783fd5ad18c05b90fb70a3c44cb7330e00f0a7d9278d88414` |
| `fixtures/witnesses/superseded/v4/minimal/rerun-plan.jsonld` | v0.4.1 | `4e09c7bbe63d5a11faea0e8f7eec02d645bf70f5cd3342c0addd1540dfa4e0f5` |
| `fixtures/witnesses/superseded/v4/minimal/sdd-j4.jsonld` | v0.4.1 | `1990267916386cc6be2ae2f8fee2b31fd72e79cfcdfb1c2dd5e1ff2496a1e601` |
| `fixtures/witnesses/superseded/v4/minimal/sdd-partial.jsonld` | v0.4.1 | `769ddf341e8a55907f545da426271ee677e3a571588d712a811d7f3090577091` |
| `fixtures/witnesses/superseded/v4/minimal/sdd-round2.jsonld` | v0.4.1 | `a05cff1a945158c98ce4ff534fc061b1e128b7ca1f44e13e4a51fd5434f65160` |
| `fixtures/witnesses/superseded/v4/minimal/sdd-v2.jsonld` | v0.4.1 | `cae6b1aaf6e43b38b5bda92084842ce100352b41a7a226ebe3929fde27d6c767` |
| `fixtures/witnesses/superseded/v4/minimal/sdd.jsonld` | v0.4.1 | `d311d909a03fe3bb193dd60f51c6086127c18fc86764420de4004fc3ce4e07f3` |
| `fixtures/witnesses/superseded/v4/minimal/skeleton-v2.jsonld` | v0.4.1 | `60411c630940a686335e005622284427b07384650c4668721216a392d5196bef` |
| `fixtures/witnesses/superseded/v4/minimal/skeleton.jsonld` | v0.4.1 | `e990dbb36831aa769a09a7d5df64d396698511482c3ba849064353500ff9de57` |
| `fixtures/witnesses/superseded/v5/full/rerun-plan-switch.jsonld` | v0.5 | `b4f08f43f4bbdad920e98cceb5c1b65ef19615689d391fd519595ecafa07403f` |
| `fixtures/witnesses/superseded/v5/full/sdd.jsonld` | v0.5 | `cf84971a0613e6ca421d4ac01e0e7243ca873f96709ce89812e0e4bdc7b9d88e` |
| `fixtures/witnesses/superseded/v5/minimal/rerun-plan-removed.jsonld` | v0.5 | `c0343df287a4c74fda1f1017fc8335cf301db96c49e544dc91e6f763d5abb682` |
| `fixtures/witnesses/superseded/v5/minimal/rerun-plan.jsonld` | v0.5 | `f7699cbbde38645e3206273fcdbaa360981ff6437d0c3e783401c63d1533ff74` |
| `fixtures/witnesses/superseded/v5/minimal/sdd-j4.jsonld` | v0.5 | `7777266d64305941b98e7de0aef58f9f10a3e3148c8c654468990f795bb1ac16` |
| `fixtures/witnesses/superseded/v5/minimal/sdd-null.jsonld` | v0.5 | `654d7293777c799d09d54dacbbc6307e3a1ca13732fcf4a6e4fa2abb603a9142` |
| `fixtures/witnesses/superseded/v5/minimal/sdd-partial.jsonld` | v0.5 | `3e163e8ce204c232102cbaf060d61f159f6328b7c0b90ff42bffa062b869126f` |
| `fixtures/witnesses/superseded/v5/minimal/sdd-round2.jsonld` | v0.5 | `6e7e864d3a20665624e3b8e1773d7e0ad76da48ece3e5a80b046c455090d0570` |
| `fixtures/witnesses/superseded/v5/minimal/sdd-v2.jsonld` | v0.5 | `63242d5b3f015c4452b8a9327b816350ddde088947324fc553875d8c10ef9a0e` |
| `fixtures/witnesses/superseded/v5/minimal/sdd.jsonld` | v0.5 | `45152cda6876435d3cb92c25d1e936d4c83236c074180cd35fd1b695074ba666` |
| `fixtures/witnesses/superseded/v7/full/check-report-batch2.jsonld` | v0.7 | `039cdd6a44481d92347be48ca45c5c10ede709b9544d9af633df39f089e133b6` |
| `fixtures/witnesses/superseded/v7/full/check-report-range.jsonld` | v0.7 | `0a6d61a75d0f1f61fd3f4390da0f3d8e101ca013f86f3d8497f24466d97a9bc4` |
| `fixtures/witnesses/superseded/v7/full/check-report-valid.jsonld` | v0.7 | `d4d76f6daf20a265adfe437419c4ec1e6359de9c856af16c36aa208b2332c3f8` |
| `fixtures/witnesses/superseded/v7/full/inventory-externalids.jsonld` | v0.7 | `1fe97aa53077bf383800857870731c817df7d806ffa582859217b9d06016d2e0` |
| `fixtures/witnesses/superseded/v7/full/inventory-v2.jsonld` | v0.7 | `bbbbd8996542b665bbbbc08aa2d92b03c369a2209c294005a8126b7ab3959c4f` |
| `fixtures/witnesses/superseded/v7/full/inventory.jsonld` | v0.7 | `1db35f4f744fece9e4c018982b182cef3deaf5a7eaeb0274936ac95d16058fd8` |
| `fixtures/witnesses/superseded/v7/full/prompt-1-of-2.txt` | v0.7 | `1ae0891c36170156d2eee207419c39202136e168a1b6a11a67550e9a8e61a0ea` |
| `fixtures/witnesses/superseded/v7/full/prompt-2-of-2.txt` | v0.7 | `461be4e34ee94011c6889b546f35628bf8b2e700e9f3286ac6967d71d45cab35` |
| `fixtures/witnesses/superseded/v7/full/prompt.txt` | v0.7 | `afa7aa601374fc7be9b411f44713b4e61b76e03550027a0d39f0c887ceb7f801` |
| `fixtures/witnesses/superseded/v7/full/proposal-batch2.txt` | v0.7 | `d3edfea3ea23878a2d385f9150a1e601d306dde6cb9cb20e173c6a09841ec7cf` |
| `fixtures/witnesses/superseded/v7/full/proposal-range.txt` | v0.7 | `48e6a87a58524462018106bef4daa0774dc21ce7c001df81e508e3a712cd6746` |
| `fixtures/witnesses/superseded/v7/full/proposal-valid.txt` | v0.7 | `7b4b05f4f928da115bb3732f9bd339033ffda6199852d911e5321635791f81c2` |
| `fixtures/witnesses/superseded/v7/full/rerun-plan-switch.jsonld` | v0.7 | `e597128643c318b38f2580e0c52b896c7ac4519e1cfbffa3b43bd4ad8e9abd86` |
| `fixtures/witnesses/superseded/v7/full/rerun-plan-type-changed.jsonld` | v0.7 | `b490fa3d4e4efde92d4474b054b1fe90ad4cacdc7720871b9ee9d036b11f5d49` |
| `fixtures/witnesses/superseded/v7/full/sdd.jsonld` | v0.7 | `57e1478315a20680d3b4bceb70df8e4749500f503bf827ed0ade7d456fbeedc9` |
| `fixtures/witnesses/superseded/v7/full/skeleton.jsonld` | v0.7 | `b407ce87e8d5aceccdf12688e4a4b8da018836206da9768599e5503eac3de29e` |
| `fixtures/witnesses/superseded/v7/hostile/inventory.jsonld` | v0.7 | `45287065c3675e5486cfb47e7c3efd40acde59f619a4c19ce8818bc78eac0b89` |
| `fixtures/witnesses/superseded/v7/hostile/placeholders-inventory.jsonld` | v0.7 | `afe3f6e3c3ff35aada713c600070bab33a66ce3a3c23d2ed337ddef45e82961b` |
| `fixtures/witnesses/superseded/v7/hostile/placeholders-prompt.txt` | v0.7 | `c9f73d5d1d3531d5d353fd3bb7268caefeb27264a00dee1d01da9cfaa5e55903` |
| `fixtures/witnesses/superseded/v7/hostile/placeholders-skeleton.jsonld` | v0.7 | `5021c53b24aa08fc1c2a1d6115a89798d2c9647d14407b44d7dd002cb0ca1699` |
| `fixtures/witnesses/superseded/v7/hostile/prompt.txt` | v0.7 | `0fb374b2f3bdc8160d6c17fc2e3fe33b3d40abf64e03eb7b1ced5144dcd88137` |
| `fixtures/witnesses/superseded/v7/hostile/skeleton.jsonld` | v0.7 | `6bf0431aa949fb9b4750104cd23c6825d21112f5ecca9c1d8b581b4a37d64440` |
| `fixtures/witnesses/superseded/v7/minimal/bad-check-report.jsonld` | v0.7 | `87b5be266c6f8da955498342a6201ae4759ba212e910f1c890484aca58e3f4f2` |
| `fixtures/witnesses/superseded/v7/minimal/bad-proposal.txt` | v0.7 | `cc37d3fab922f1959f4dfc6780d844fc8a6d9d6ac5db5287bbd02230122f3d87` |
| `fixtures/witnesses/superseded/v7/minimal/check-report-null.jsonld` | v0.7 | `b3701db4d777694f90e7f85980fb3fb7954ce2a304df21dd4dd506ddf4941b3d` |
| `fixtures/witnesses/superseded/v7/minimal/check-report-open.jsonld` | v0.7 | `c10ba5357d95b3c76587448e0fdc4412b20cd15d7a8acd492819ce9e2dd77bed` |
| `fixtures/witnesses/superseded/v7/minimal/check-report-rerun.jsonld` | v0.7 | `259f9999d71ed4fb945cce3523185a9cf2e3022c361d0fe5ca2be6a0dd5f9cc0` |
| `fixtures/witnesses/superseded/v7/minimal/check-report-round2.jsonld` | v0.7 | `3d61ba4cd11754034e01fc3e8fe8264611ea76f0de138c9fc39071c4e2b48475` |
| `fixtures/witnesses/superseded/v7/minimal/check-report.jsonld` | v0.7 | `f3d22d7f8bc7d2bcf23adba23ebd515f349d4bfc3504b11d0af002c928504233` |
| `fixtures/witnesses/superseded/v7/minimal/inventory-v2.jsonld` | v0.7 | `0ea0045b7131f75356dafb2759250e97edeeab52cfec7ba67b6a2be9f6e47613` |
| `fixtures/witnesses/superseded/v7/minimal/inventory-v3.jsonld` | v0.7 | `58ae56066dc8132857d7e62093c6df0c2f05b1c25becdd2dd49a80bd48b20343` |
| `fixtures/witnesses/superseded/v7/minimal/inventory.jsonld` | v0.7 | `902ab965e1d220a172944d758f2cf3931e8541a8e1c3000a3d82b13487e630ed` |
| `fixtures/witnesses/superseded/v7/minimal/prompt-open.txt` | v0.7 | `b28de544e556cf7f8df4ac33f57a7e31b38b5e34a65ca9c1fd68983586bb2f28` |
| `fixtures/witnesses/superseded/v7/minimal/prompt-rerun.txt` | v0.7 | `bdda9b72ffd6925320df237b335e9f17a576687eec06087bc015fd4a7fc5ff3a` |
| `fixtures/witnesses/superseded/v7/minimal/prompt-set.jsonld` | v0.7 | `02fcc9ffbd9c901cefc28516a059fb522d42dc956f4e39ada34c1d9f1db2170c` |
| `fixtures/witnesses/superseded/v7/minimal/prompt.txt` | v0.7 | `8b6516fc33d6378ae93b622b9ec8527fea12c7cbaffc2c22ed827f2a090d6d5c` |
| `fixtures/witnesses/superseded/v7/minimal/proposal-null.txt` | v0.7 | `203140ac39e7f6503579f5e32b283dfa4c0630e50ec5fee8e126db3abbc4cd75` |
| `fixtures/witnesses/superseded/v7/minimal/proposal-open.txt` | v0.7 | `f3fb91ec6d5b6ee399189b356aa639c70e0f47dadd0d0b1ce02f8c50f89edcbb` |
| `fixtures/witnesses/superseded/v7/minimal/proposal-pasted.txt` | v0.7 | `06d648cb1c0f63ba5d05a8eb3e7b5d68c5db872cd0689819d2f815e3d72ad5e5` |
| `fixtures/witnesses/superseded/v7/minimal/proposal-rerun.txt` | v0.7 | `416aeadc872678b06c015f74a4e10850c31032df39d42e54563efd1d521b9b25` |
| `fixtures/witnesses/superseded/v7/minimal/repair-prompt.txt` | v0.7 | `7ff61a4699815602eeaa5ca58cfb125a4d59f8524009b29ef0afd58e65406b88` |
| `fixtures/witnesses/superseded/v7/minimal/rerun-plan-recheck.jsonld` | v0.7 | `9620dd55e555b335416cf45a8779e1836186a0456dc123b54421dc5918255591` |
| `fixtures/witnesses/superseded/v7/minimal/rerun-plan-removed.jsonld` | v0.7 | `aa7826b7f08136fae8f6a91be2be25b10f05acc5072cde19271e934a89644cdd` |
| `fixtures/witnesses/superseded/v7/minimal/rerun-plan.jsonld` | v0.7 | `ead15b2e59ec5c39c6ed58a0d473406634d101aa7c2f40e5294694427ed0f3ff` |
| `fixtures/witnesses/superseded/v7/minimal/sdd-j4.jsonld` | v0.7 | `b38b6e4d5d21a2896910c58ffdfef20f899e24302c09264fc2198e509445229b` |
| `fixtures/witnesses/superseded/v7/minimal/sdd-null.jsonld` | v0.7 | `42d84556bcb7d6bfd0fafbda449cbca78167d82ebb4790d14cb4501ca6d44a00` |
| `fixtures/witnesses/superseded/v7/minimal/sdd-partial.jsonld` | v0.7 | `4a57e8b60a3dfe1b79e9ac9ce95e02e49fb18e4509688d7a9cb1b980fd365068` |
| `fixtures/witnesses/superseded/v7/minimal/sdd-recheck-previous.jsonld` | v0.7 | `7c6d9407562f793038f51f6066ccf872c2f7599f5c3ba25a6f1412a9aafcc9b2` |
| `fixtures/witnesses/superseded/v7/minimal/sdd-round2.jsonld` | v0.7 | `1e86807a226da1d545cf545ac388acba7f298f91cf852cf4fc83df26a081b98a` |
| `fixtures/witnesses/superseded/v7/minimal/sdd-v2.jsonld` | v0.7 | `7db016c19ec3c119c8ee98a5da778c0def31fa3a08896c00be84743ebeb4cd33` |
| `fixtures/witnesses/superseded/v7/minimal/sdd.jsonld` | v0.7 | `af4f8a782d7c478e752955ed72887c01d7cc4b01d0feb3f0504934af058819c1` |
| `fixtures/witnesses/superseded/v7/minimal/skeleton-v2.jsonld` | v0.7 | `8cf448e5bc6d6d9bab2b2b1925063e12502498913b76f90d0c4506239d0b9874` |
| `fixtures/witnesses/superseded/v7/minimal/skeleton.jsonld` | v0.7 | `07eb4b7dc38cbd90c65556dc906545c68d98ef929e7579507d7bf69ecb81f140` |

**Supersession.** Changing any governed file is a supersession event. The superseded file is retained, and every
citer named in the reciprocal table below and in the "Cited by" column MUST be re-accepted before this document
regains its disposition. *Worked example:* a new Ontology-Template pin (ADR-005) changes `terms_sha256`, so the
skeleton changes (it cites the hash), so the prompt, check reports, repair prompt and SDDs all change. That fires
every W-CS2-\* to W-CS7-\* nominal witness, S-S2–S-S8, and, through the reciprocal table, every SDD-operator scene
that cites them.

**Reciprocal citations with SDD-operator.** Each row is a local artifact and the SDD-operator artifacts it is linked with by a citation in either direction (rule item 6),
enumerated from both documents:

**Citation rule (normative, SDD-F70).** (1) *Identifiers:* the ids each document's Stable-identifiers row declares, plus its property generators and corpora (SDD G1, K1; SDD-operator G2, K2) and the weave record WV-1 (an SDD-operator artifact, defined in SDD-operator §15). Witness and scene ids have exactly the forms `W-CSn-N`, `W-CSn-Δn`, `W-JSn` (SDD) and `W-PROn-N`, `W-PROn-Δn`, `W-JOn` (SDD-operator), n a decimal number; any other `W-` string is a warning code. Codes (`E-*` errors, `W-*` warnings such as `W-CHK-*` and `W-PROMPT-OVERSIZE`, `FL-*` flags), section references (§n) and wildcards (`X*`) are not identifiers. The shared seams S-O* are governed by mirroring (gate 1), not by this table. (2) *Blocks:* a paragraph, a list item, or a table row; headings are not blocks. (3) *Attribution:* a block's citing artifact is the chain witness it defines ("Chain example/scene **W-J…**"), else, for a table row, the identifier that is its whole first cell, else the identifier **of the block's own document** that begins the first bold span to begin with one (bold spans that begin with anything else are skipped), else its section ("SDD §n" or "SDD-operator §n"; "SDD header" or "SDD-operator header" before §1). (4) *Citation:* a block cites every identifier of the other document that it names, in plain text or inside a code span; a range "X1–X4" or "W-…-Δ1–Δ4" names each id in it. (5) *Excluded regions (for the reciprocal table):* the reciprocal tables themselves, the §11 registry tables (a file index, below), and the mirrored S-O rows. A region is excluded by its location, never by its formatting. (6) *Direction:* none is recorded. A row means either side cites the other, and supersession of either side fires the other. (7) *Registry relationship:* the registry's "Cited by" column is a separate, file-level index: an artifact (attributed as in (3), from either document, with a mirrored S-O row attributed to its S-O id; only the registry tables are excluded) cites a registry file iff a block names, anywhere in its text, the file's repository path, or its path relative to `fixtures/witnesses/` or `fixtures/jira-assets/` (so a bare base name of a file under `fixtures/witnesses/` is not a citation; a top-level `fixtures/jira-assets/` file's relative path is its base name, which is). The term-list row is indexed by `terms_sha256`, not by this rule. Both documents carry the same table, generated and checked by `node tools/citations.mjs` (OS-7). The "Cited by" column is checked by `node tools/registry-check.mjs`.

<!-- reciprocity:begin -->
| SDD artifact | SDD-operator artifacts citing it or cited by it |
|---|---|
| C-S2 | SDD-operator §4, W-JO3 |
| C-S3 | CV-O2, SDD-operator §4, W-JO3 |
| C-S4 | NP-O5, SDD-operator §4, W-JO3 |
| C-S5 | PR-O5 |
| C-S6 | CV-O3, SDD-operator §4, SDD-operator §5, SDD-operator §15, W-JO3, W-PRJ-Δ6, W-PRO1-Δ14 |
| C-S7 | RV-O2, SDD-operator §4, W-JO3 |
| G1 | G2 |
| H-S1 | H-O1, H-O2, SDD-operator §15, W-JO1, W-JO2, W-JO3, W-JO4 |
| NG-S0 | WV-1 |
| NG-S1 | NP-O0 |
| NG-S4 | PR-O2, SDD-operator §2 |
| NG-S5 | NP-O2, NP-O6, PR-O1, SDD-operator §2 |
| OS-7 | SDD-operator §15, SDD-operator §16 |
| OS-10 | CV-O4 |
| OS-11 | SDD-operator §15, W-PRJ-Δ6 |
| R-S5 | RV-O1, W-PRO1-Δ7, W-PRO4-Δ1, W-PRO5-N |
| R-S6 | W-PRO4-Δ3, W-PRO5-N |
| R-S10 | W-PRO1-Δ2 |
| R-S11 | W-PRO6-Δ2 |
| R-S13 | W-PRO3-Δ1 |
| R-S14 | NP-O3, NP-O6, PR-O4, RV-O3, RV-O4, SDD-operator §2 |
| R-S16 | PR-O2, SDD-operator §2, W-PRO2-Δ2 |
| R-S17 | G2, PR-O1, RV-O2, W-PRJ-Δ6, W-PRO1-Δ5, W-PRO1-Δ6 |
| R-S18 | PR-O1, RV-O2, SDD-operator §2, W-PRO1-Δ6 |
| R-S20 | W-PRO5-Δ1 |
| R-S21 | RV-O4, SDD-operator §2, W-PRO2-Δ2, W-PRO4-Δ1, W-PRO5-N |
| R-S23 | CV-O3, PR-O3, SDD-operator §2, SDD-operator §12 |
| R-S24 | RV-O4, SDD-operator header, W-PRO2-Δ3 |
| R-S25 | CV-O3, PR-O7, RV-O4 |
| R-S30 | PR-O7, RV-O4 |
| R-S32 | PR-O7, W-PRO7-Δ2 |
| R-S35 | CV-O3, SDD-operator header, V-O1, W-PRJ-Δ7, W-PRO1-Δ13, W-PRO1-Δ14 |
| SDD §2 | J-O1, J-O2, J-O3, J-O4, WV-1 |
| SDD §5 | CV-O1, CV-O2, CV-O3 |
| SDD §7 | G2 |
| SDD §10 | H-O2, WV-1 |
| SDD §11 | G2, K2, RV-O4, W-PRJ-Δ6, WV-1 |
| SDD header | WV-1 |
| W-CS1-Δ15 | W-PRO7-Δ1 |
| W-CS1-Δ18 | W-PRO7-N |
| W-CS3-N | W-JO1, W-PRO6-N |
| W-CS3-Δ2 | W-PRO6-Δ1 |
| W-CS3-Δ6 | W-PRO6-Δ2 |
| W-CS4-Δ1 | W-JO2, W-PRO3-N, W-PRO5-N |
| W-CS4-Δ8 | W-PRO4-Δ1 |
| W-CS5-N | W-JO2, W-PRO5-N |
| W-CS6-N | W-JO1, W-PRO1-N |
| W-CS6-Δ2 | W-PRO1-Δ4, W-PRO3-Δ3 |
| W-CS6-Δ4 | W-PRO1-Δ3 |
| W-CS6-Δ5 | W-PRO3-Δ2 |
| W-CS6-Δ7 | W-JO2 |
| W-CS6-Δ11 | W-PRO1-Δ7 |
| W-CS6-Δ12 | W-PRO2-Δ3 |
| W-CS6-Δ17 | W-PRO1-Δ13 |
| W-CS6-Δ18 | W-PRO1-Δ13 |
| W-CS6-Δ19 | W-PRO1-Δ10 |
| W-CS6-Δ20 | W-PRO1-Δ9, W-PRO1-Δ11 |
| W-CS7-Δ7 | W-PRJ-Δ6 |
| W-CS7-Δ8 | W-PRO7-Δ2 |
| W-JS1 | W-JO1, W-PRO2-Δ1 |
| W-JS2 | W-JO2, W-PRO2-Δ1 |
| W-JS3 | W-JO3, W-PRO2-Δ1 |
| W-JS4 | W-PRO2-Δ1, W-PRO3-Δ3 |
<!-- reciprocity:end -->

Reciprocity is **checked mechanically and independently verified** (2026-10-28, v0.4.1). `node tools/citations.mjs` MUST pass on every
change to either document. `node tools/mutation-test.mjs` demonstrates that it fails on a drifted seam row, a dropped
table entry and an unrecorded citation. Its v0.3 seam check had a defect that hid a corrupted S-O1 row (SDD-F51). WV-1
gates 1 and 2 were **verified independently on 2026-10-28** by an agent that read only the two documents and the method and derived the citations from the rule above with its own parser: gate 1 MET, gate 2 MET (107 pairs, both tables equal to the derived set). The first verification round of this pass found the rule text under-determined (SDD-F70 round 1, corrected). **CAP-2 was lifted by the registrar (Decision B, 2026-10-28)** on this evidence (`review/core-v0/evidence/cap2-round2/`); it is reinstated only if new evidence invalidates the result.

**Embedded digests (SDD-F50).** A witness that embeds another governed file's sha256 (a paste's `skeletonSha256`, a
report's `promptSha256`, an SDD's provenance) cites that file. A supersession is complete only when
`node tools/witness-check.mjs` passes: every embedded digest names a current, non-superseded governed file, and the typed
relations between prompts, pastes, reports, skeletons, inventories and SDDs hold. The registry check alone cannot see
embedded digests. **Independent oracle.** `node tools/oracle-check.mjs` re-derives every CheckReport witness's errors and
warnings with a checker written from the spec by an isolated rater (`tools/oracle/oracle-b.cjs`, unmodified), so witness
outputs are not validated only by the generator that produced them.

**Issued at N-2 (v0.8; was *Pending issue*).** These files are named by v0.8's witnesses and journey. Prop-007 step
N-2 issued them from the independent reference generator (`review/proposals/prop-007/aids/gen.cjs`,
`schemas-v8.cjs`, `shapes-v8.cjs`), never from `src/core`; each is in the registry above with its hash. Every
contract fixture made by editing another recomputes its `provenance.contractSha256` (NSC-VAL §6.5) when the original
has one, so that only the intended factor differs.
- Contracts: `fixtures/nsc/teams.contract.json` and `fixtures/nsc/jira-search.contract.json` (NSC-GEN's synthetic worked
  examples, vendored with their hashes from `Skreen5hot/cism2nsc` at `2f60196`); `teams-v2`, `teams-v2-other-source`,
  `teams-v2-other-source-identity`, `teams-reordered`, `teams-identity-only`, `two-entities`, `two-entities-moved`, `two-collections`, `no-artifacts`,
  `no-digest`, `enum-and-lookup`, `bad-extension`, `bad-sampling`, `invalid/repeated-id` and `invalid/duplicate-member`
  (`.contract.json`), hand-written and each checked by the vendored validator; `invalid/duplicate-member` is also
  checked to be admitted, valid and ready when the validator is given its parsed value, so that its one factor is the
  original bytes. *(N-2 corrections: `teams-identity-only` replaces `teams-direct-key`, W-CS7-Δ12; `teams-v2-other-source`
  is W-CS7-Δ8's contract, which the first text described without naming; `bad-sampling` is W-CS1-Δ24's, added with the registrar's ruling on `sampling.applied`; N-3: `teams-v2-other-source-identity` is W-CS7-Δ16's, added with the registrar's ruling on identities across a change of source, R-S33.)* `fixtures/invalid-input/not-json.json` (W-CS1-Δ25, W-CS7-Δ14) is the first 64 bytes of `minimal-organization.json`, written by the same generator.
- Witnesses under `fixtures/witnesses/nsc/`: `inventory.jsonld`, `skeleton.jsonld`, `prompt.txt`, `proposal-pasted.txt`,
  `check-report.jsonld`, `sdd.jsonld`, `rerun-plan-extract.jsonld`, and the outputs W-CS1-Δ14–Δ19, W-CS1-Δ22–Δ24
  and W-CS7-Δ7–Δ12 and W-CS7-Δ16 (N-3) name.
- Schemas, context and shapes: `schemas/inventory-v2.schema.json`, `schemas/skeleton-v3.schema.json` (R-S34),
  `schemas/sdd-v3.schema.json`, `schemas/prompt-set-v2.schema.json`, `schemas/check-report-v3.schema.json`,
  `schemas/rerun-plan-v2.schema.json`, `context/sdd-v2.jsonld` and `shapes/sdd-v3.shacl.ttl`. *(N-2 correction: the
  first text re-issued the PromptSet, CheckReport and RerunPlan schemas "with the `sdd-v2` IRI and nothing else
  changed". That cannot hold: their key patterns admit only Jira keys (R-S2), so NSC keys (R-S27) would fail them, and
  the RerunPlan's flag list lacks FL-SOURCE-CHANGED and FL-IDENTITY-CHANGED (R-S32, R-S33). Each new version also admits
  NSC keys, and the RerunPlan's those two flags; nothing else changed.)* *(N-2 ruling: `schemas/inventory-v2.schema.json` still admits E-SRC-SHAPE `keyword` `json`, which C-S1 no longer writes (R-S25); the page's Jira reader can still produce it until N-4 switches the page to C-S1's reader, and the schema is tightened then. Nonblocking for N-2.)* *(N-4: the page reads every input through C-S1's reader, and `inventory-v2` no longer admits `keyword` `json`.)* `schemas/proposal-v2.schema.json` is unchanged
  (R-S27).
- **Re-issue:** every current witness that carries `@context`, `sddVersion` or `absenceKinds`, or embeds the digest of
  one that does (prompts embed the skeleton hash), is re-issued for v0.8. Its v0.7 bytes are kept under
  `fixtures/witnesses/superseded/v7/` with their v0.7 hashes, as v0.5's are under `superseded/v5/`.
- The vendored validator: `vendor/nsc/`, pinned by commit and per-file sha256 to the build NSC-GEN vendors (prop-007
  baselines: `Skreen5hot/nsc` at `ecbec9c`, as vendored by NSC-GEN at `44494fb`), checked offline like the EPS module
  (`node tools/vendor-check.mjs`).
- Built at N-2 in `src/core`: C-S1 for NSC input, C-S2 and C-S3 on its Inventory, and the refusals W-CS2-Δ5, W-CS6-Δ14,
  W-CS6-Δ15, W-CS7-Δ9 and W-CS7-Δ13. C-S6 and C-S7 on an admitted contract were N-3: until then they refused with
  E-USAGE, and the witnesses that need them (W-CS6-Δ13, W-CS7-Δ7, W-CS7-Δ8, W-CS7-Δ10–Δ12) were checked against their schemas and
  shapes only.
- Built at N-3 in `src/core`: C-S6 and C-S7 on an admitted contract (R-S17 R7, R-S31 to R-S33). Their witnesses,
  W-JS5 steps 6 and 7, W-CS6-Δ13 and W-CS7-Δ7, Δ8, Δ10–Δ12 and Δ16, are executed against the CLI and compared byte for
  byte. Generator G3 runs NSC-GEN from `vendor/nsc-gen/` (test only, NG-S12; pinned at `Skreen5hot/cism2nsc`
  `6754158`, v0.3.5, checked by `node tools/vendor-check.mjs`; the pin registrar-approved for tests only, N-3) beside
  hand-built contracts.
- **Issued for the R-S30 amendment** (2026-12-09, ADR-011; branch `nsc-multiline-attribute`), by the same independent
  reference generator, never from `src/core`: `fixtures/nsc/jira-users.contract.json`, NSC-GEN v0.4's Annex C contract,
  vendored from `Skreen5hot/cism2nsc` at `6293440` (`test/fixtures/jira-users.contract.json`, SHA-256
  `37914f6c05ffa43f8e9b7bd2c0afe9153d4925ae13ba11a25fe0568cb2998ac7`; the bytes that build's CLI writes with
  `--pretty` for Annex C's input, `--entities test/fixtures/jira-users.entities.json --entity-name issue --generated-at
  2026-12-02T00:00:00Z`); the hand-written `jira-users-multiline`, `-multiline-legacy`, `-multiline-invalid` and
  `-multiline-mixed` (`.contract.json`), each checked by the vendored validator; and the outputs W-CS1-Δ26–Δ30 and
  W-CS7-Δ17, Δ18 name. At the registrar's review (2026-12-10), for the sum's range: the hand-written `jira-users-multiline-limit.contract.json`, checked by the vendored validator, and the output W-CS1-Δ31 names. Built NSC-GEN v0.4 writes no `attribute`; v0.4.1 does. Final compatibility waits until a
  contract built by v0.4.1, with a declared User whose names are multi-line at both paths, gives one FL-MULTILINE with
  the summed count and carries every mapping (ADR-011).
- **Issued from real NSC-GEN v0.4.1 output** (2026-12-10, at the registrar's direction; branch `nsc-v041-witnesses`), by
  the same independent reference generator, which reproduces each vendored contract byte for byte with
  `Skreen5hot/cism2nsc` at `effddf0` (`nsc-gen/1.2.0`, `node cli/nsc-gen.mjs … --pretty`) and checks it with the
  vendored validator. Under `fixtures/nsc/v041/`: `jira-users-multiline.contract.json`, NSC-GEN's own example
  (`docs/examples/v0.4.1/jira-users-multiline.contract.json` at `9eaf3a5`, SHA-256
  `1f651bf2893f38a42428f40d03490c7f6b7655a8167d394a23071f7f468b8d0e`; from that commit's `jira-users-multiline.json`
  with `--entities jira-users-multiline.entities.json --entity-name issue --generated-at 2026-12-02T00:00:00Z`);
  `jira-users.contract.json`, Annex C's contract as v0.4.1 writes it (`test/fixtures/jira-users.contract.json` at
  `effddf0`, SHA-256 `cf7f04b084d6d0c2c1dfed7e018a694a1f8de2ff5d178367cdb99cb94100fe9b`; Annex C's arguments);
  `jira-search-users.contract.json`, Annex B with the assignee declared (`test/fixtures/jira-search-users.contract.json`
  at `effddf0`, SHA-256 `a5aa41bc11ea5a00cb6a8330c7fab64ac334fa49284228c2465bc0fd3f4eebb0`; from `test/fixtures/jira-search.json`
  with `--entities test/fixtures/jira-search.entities.json --generated-at 2026-12-02T00:00:00Z`, no `--entity-name`);
  the hand-made input `fixtures/nsc/v041/shared-user/jira-users.json` (SHA-256
  `5252b219dd9c29c1de20d54db9f12c8a01e2f1277c5552432e42b29aeb5374a2`): Annex C's input with assignee names `"Ana\nB"`,
  `"C\nD"`, `"C\nD"` (the third added where Annex C's input has none) and reporter names `"Ana\nB"`, `"E\r\nF"`,
  `"plain"`, NSC-GEN's test values; and `jira-users-shared-user.contract.json`, the build's output for it, run under the
  name `jira-users.json` with Annex C's `--entities` and `--entity-name`, `--generated-at 2026-12-09T00:00:00Z` and
  `--contract-id nsc:gen:2b22a7edca2c6535` (SHA-256 `5a5f6784abba36b869f93bdcf0728bde09bd9b8e1e9ed1bdd2669d6d3e5279d7`).
  The outputs W-CS1-Δ32–Δ34, W-CS7-Δ19 and Δ20 name are computed by the generator from this specification.

**N-4 registrar rulings** (2026-12-07, approval at `ef60bc8`; the page's readings are in SDD-operator §15):
1. **An all-carried rerun is not saved at N-4.** C-S6 needs at least one validated reply (§3), and with no open slot
   no prompt is made, so SDD-operator W-PRJ-Δ6 shows the carried draft and does not save it. That it should become
   savable is OS-11.
2. **N-3 readings.** (a) A retired key that is no longer a slot appears in no plan list (R-S17). (b) Reading a
   previous SDD that lists a key both in `open` and in `mappings`, the active mapping takes precedence; every SDD that
   C-S6 writes keeps the two sets disjoint (every current SDD witness does). (c) The Jira property judge (V-S5) compares
   plan flags only for FL-KEY-SCHEME-CHANGED: a limitation of the verification, recorded as such. R-S17's flag
   requirements stand in full, and the CLI witnesses compare each plan, its flags included, byte for byte.

**N-3 registrar rulings** (2026-12-06, approval at `2f68819`):
1. **R-S33 across a change of source.** The identity snapshot is compared only when the `contractId` is the same;
   across a change of source FL-SOURCE-CHANGED is the plan's only source flag (W-CS7-Δ16).
2. **C-S6 across a change of source** carries nothing: previously mapped keys still present become `open` unless
   decided in the current act, and removed mappings move to `retired` with their acceptance records (R-S32).
3. **Plan partition.** A key present now and absent from the previous SDD's active `mappings`, including one it lists
   in `open` or `retired`, is `added`; `changed` is reserved for previously mapped keys whose acceptance cannot carry,
   and `unchanged` for carried acceptances. Every key appears once (R-S17). The judge requires the exact partition.
4. **Another source format** in `--previous` is refused with E-USAGE by C-S6 and C-S7 alike (R-S17).
5. **G3** draws entities with 1–3 collections, plus refused draws with 0 collections (§7).

**v0.8 registrar decisions** (2026-12-05, with the request for changes to the first draft, `8e577a3`):
1. **One context.** Every SDD artifact, from either input, uses the one bundled context `sdd-v2.jsonld` (R-S16);
   every current witness is re-issued (above).
2. **Diagnostics kept whole.** An E-SRC-NSC-INVALID error and an FL-NSC-FINDING flag keep the diagnostic's `code`,
   `class`, `path` and `message`, copied from the pinned validator (R-S25, R-S30); the page renders each as quoted
   text (SDD-operator RV-O4). A re-pin can change inventory bytes, never an item hash.
3. **Users of v1.x start again.** Under v2.0 a Jira user's first dictionary starts again from the source. There is no
   converter in this scope; v1.x SDDs are kept as historical records (R-S24, NG-S11).

**Open items.**
- **OS-1:** *closed (2026-10-28, milestone 4); amended v0.8 (N-2); corrected v0.8.1 (2026-12-12): check-report-v3's five keyed codes above R-S21's shape take keys of either format (R-S27), as its other keyed entries do; `src/test/schemas.mjs` validates reports with each on Jira and NSC input:* the current schemas are `schemas/inventory-v2.schema.json`, `schemas/skeleton-v3.schema.json`, `schemas/prompt-set-v2.schema.json`, `schemas/check-report-v3.schema.json`, `schemas/rerun-plan-v2.schema.json`, `schemas/sdd-v3.schema.json` and `schemas/proposal-v2.schema.json`, each branching on `source.format` where an artifact has one; the context is `context/sdd-v2.jsonld` and the SDD shapes `shapes/sdd-v3.shacl.ttl`. The earlier versions and `context/sdd-v1.jsonld` are retained as historical (R-S16, R-S24). *Amended v0.5:* the SDD, Skeleton, CheckReport and proposal schemas and the SDD shapes are version 2 (`schemas/sdd-v2.schema.json`, `schemas/skeleton-v2.schema.json`, `schemas/check-report-v2.schema.json`, `schemas/proposal-v2.schema.json`, `shapes/sdd-v2.shacl.ttl`); the version-1 files (`schemas/sdd-v1.schema.json`, `schemas/skeleton-v1.schema.json`, `schemas/check-report-v1.schema.json`, `schemas/proposal-v1.schema.json`, `shapes/sdd-v1.shacl.ttl`) and the version-2 prompt template `spec/prompt-template-v2.txt` are retained as historical (release candidate v1.0.0-rc.1). The context `context/sdd-v1.jsonld` and the term list are unchanged. *As closed:* JSON Schemas `schemas/inventory-v1.schema.json`, `schemas/skeleton-v1.schema.json`, `schemas/prompt-set-v1.schema.json`, `schemas/check-report-v1.schema.json`, `schemas/rerun-plan-v1.schema.json`, `schemas/sdd-v1.schema.json` and the SDD shapes `shapes/sdd-v1.shacl.ttl` (term lists pinned to `terms_sha256` `a9e01756`); the context `context/sdd-v1.jsonld` is served at its IRI (milestone 3). Every current witness validates against its schema and every SDD witness conforms to the shapes, under the author's test (`src/test/schemas.mjs`) and an independent judge (`harness/os1_judge.py`: Python jsonschema and pyshacl, with spec-derived corruptions rejected). Was: author `schemas/*.schema.json` for the remaining artifacts (the proposal schema is done and pinned), the bundled `context/sdd-v1.jsonld` (hash-pinned), and **SHACL shapes for the SemanticDataDictionary** (`shapes/sdd-v1.shacl.ttl`, ADR-006), with `minimal/sdd.jsonld` as the conforming witness.
- **OS-2:** *closed (v0.3).* The term list carries every named `rdfs:domain` / `rdfs:range` the pins state: of 225 CCO object properties, 112 have at least one named domain and 110 at least one named range; of 40 BFO object properties, 28 and 31 (the rest have none, or only anonymous expressions, NG-S9). In the source files: CCO 148 named domain and 149 named range edges plus 15 and 15 anonymous; BFO 28 and 31. The reader matches rdflib 7.1.1 exactly on all six edge sets (`tools/verify-hierarchy.py`). The new `terms_sha256` superseded every term-bearing witness; the version-2 files are retained under `fixtures/witnesses/superseded/v2/`. W-CS4-Δ5 and Δ15 are literal.
- **OS-3:** *closed (2026-10-29).* G1 and K1 are implemented in `harness/props/` by an independent verification agent working black-box from §7. V-S1–V-S6 pass at the stated n on the reference runner (workflow run 40886607369: V-S1 217, V-S2 200, V-S3 100, V-S4 200, V-S5 100, V-S6 296; 10,797 CLI calls; network guard empty). Two harness defects found on the first run were fixed and are recorded in the register (H-1, H-2).
- **OS-4:** *closed (2026-10-29).* The core and CLI are built (C-S1–C-S7). Every witness is executed under H-S1 (see the §10 status).
- **OS-5:** closed by registrar Decision B (2026-10-27): the R-S9 text fallback is retained.
- **OS-6:** *closed (2026-10-29).* The reference environment is `bench/config.json` (`ubuntu-24.04`, Node 22; the hardware is recorded per run, not fixed). `bench/run.mjs` writes to `bench/results.jsonl`. E-S1–E-S3 pass on two reference runs, on different CPUs.
- **OS-7:** *tool built (v0.3), corrected and mutation-tested (v0.4); independent verification pending.* `tools/citations.mjs` extracts every cross-document citation (explicit-identifier rule, with section-level attribution for blocks that define no identifier) and checks both tables and the mirrored seam rows.
- **OS-8 (v0.8):** *closed (2026-12-07, N-4).* NSC confirmed SDD's admission rule (R-S25; request R8): `NSC-SDD-2026-12-07-sdd-reads-nsc-answer`, recorded in `communications/nsc/incoming/` (its `source` block holds the original's sha256). The rule stands as NSC-VAL v0.3 §1.3 states it; the v0.3.2 build edition changes nothing behind it; NSC's next validator edition restates SDD's row. SDD calls the validator at level 2, as R-S25 requires.
- **OS-9 (v0.8):** *open.* The lexical forms and XSD binding of NSC's `date`, `datetime` and `time` (request R5). Until then R-S28 gives them datatype `null` with FL-DATATYPE-PENDING.
- **OS-11 (v0.8):** *open (registrar, 2026-12-07, N-4 review).* An all-carried rerun should be savable: a refreshed contract needs an SDD bound to its current source and lineage even when no semantic decision changes. To be specified as a C-S6 change, with witnesses: recheck carry eligibility (R-S17); keep each carried mapping's acceptance and provenance records byte for byte; update the source metadata and identity snapshot (R-S32, R-S33); require an explicit save. Until then C-S6 needs at least one validated reply (§3) and SDD-operator W-PRJ-Δ6 does not save. Not part of N-4.
- **OS-10 (v0.8):** *closed (2026-12-07, N-4).* EPS answered (`EPS-SDD-2026-12-06-hand-supplied-normalized-answer`, EPS decision D18, recorded in `communications/eps/incoming/` with the original's sha256): a hand-supplied contract is added to `source/` by intake (`generation: received`), and the SDD cites it as a `structure` dependency. The kind is SDD's to choose: `nsc` (SDD-operator CV-O4). EPS never reports a `source/` input superseded (EPS R-E6), so noticing a newer contract and offering a rerun is SDD's (SDD-operator CV-O4).

## SDD §12: Closure report (method P2)

Granularity: template structure. The one-paragraph summary and §1 are informative. Every BCP 14 clause lives in §3,
§4 and §7 to §11.

| Clauses | Class | Falsifier | Validation | Gate |
|---|---|---|---|---|
| C-S1–C-S7 behaviour | FC-W | W-CS1-\* … W-CS7-\* | execution vs. implementation (OS-4) | §10.4 |
| R-S1–R-S33 | FC-RW | rule ↔ witness pairs listed in §4 | OS-4 (v0.8 rules: N-2, N-3) | §10.4 |
| S-S1–S-S9, S-O1–S-O6 | FC-X | crossing examples, §6 | integration | §10.5 |
| V-S1–V-S8 | FC-P | generators + properties, §7 | property runs (OS-3; G3 at N-3) | §10.6 |
| J-S1–J-S5 | FC-C | W-JS1–W-JS5 under H-S1 | chain runs | §10.3 |
| E-S1–E-S3 | FC-M | thresholds + `bench/` | bench runs (OS-6) | §10.7 |
| NG-S\*, witness registry, reciprocal table, core purity | FC-A | audits: registry hashes recompute; core imports no I/O modules; OS-7 reciprocity check | audit | §10.1, §11 |

Orphan clauses: **0**. Named defects at the gate: the v0.8 witnesses are issued (§11 *Issued at N-2*). At N-2, W-CS1-N2, W-CS1-Δ14–Δ25, W-CS2-Δ4, W-CS2-Δ5, W-CS3-Δ8–Δ10, W-CS6-Δ14, W-CS6-Δ15, W-CS7-Δ4, W-CS7-Δ9, W-CS7-Δ13–Δ15 and every re-issued witness pass under the independent judges (`tools/run-witnesses.mjs` 191 pass, 0 fail, 9 skipped as N-3; `harness/os1_judge.py` 226 checks; V-S1–V-S6 at full scale, seed `n2-full`, local: V-S1 217, V-S2 200, V-S3 100, V-S4 200, V-S5 100, V-S6 272, after a harness correction to V-S4's rejected variant, which left a batch of one type slot unchanged). W-CS6-Δ13, W-CS7-Δ7, W-CS7-Δ8, W-CS7-Δ10–Δ12, V-S7 and V-S8 wait for N-3 and cannot pass a gate until then. N-2 was approved by the registrar at `f4615c0` (2026-12-06), with rulings on the extension that is not an object (R-S30), a `multiline` entry naming a reference or containment (R-S30), the legacy keyword in the Inventory schema (§11 *Issued at N-2*) and artifact inputs that are not JSON (R-S23).
