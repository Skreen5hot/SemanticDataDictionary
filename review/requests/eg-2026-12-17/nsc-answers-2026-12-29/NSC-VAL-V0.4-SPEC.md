# NSC Validator Specification (NSC-VAL) v0.4

**Status:** Ratified by the architect and released as `nsc-validator/1.2.0` (tag `v1.2.0`), 2026-12-24. Schema `1.0-draft.4` is frozen. Until then the specification was an experimental consumer-review candidate. Written from decisions D24 to D35, accepted by the architect on 2026-12-22 (`review/eg-step1/STEP1-EVIDENCE.md` §5). The candidate at commit `4110132` was built as `nsc-validator/1.2.0` by the agent build loop so that consumers could review it. Revised on 2026-12-23 after SDD's consumer review and the independent review of Evidence Graph's expected results, by decisions D36 to D40 and the architect's reading of FR-111 of the same day; the revision was built at commit `5b5855b` by the same loop, which rebuilt `types` and `rules-reference`. Revised again on 2026-12-24 after Evidence Graph's decisions on the independent review, by decisions D41 and D42, and on the same day by D43 after NSC-GEN's questions on R7. All three are processor semantics and need no rebuild. SDD confirmed on 2026-12-24 that `attribute.restates` meets its request R4, the last condition for the freeze. **Edition:** build edition, prepared for an agent build loop. **Governs:** Normalized Source Contract (NSC) contract versions 1.0 and 1.1, schema `1.0-draft.4`.

**What v0.4 changes from v0.3.3.** A contract of version 1.0 that holds no member introduced in version 1.1 keeps its verdict, its readiness under `nsc-exec/1`, and its Level 2 diagnostics, apart from the FR-111 correction below; only the version identifiers in its report change (T-24). Three things differ from the v0.3.3 build, `nsc-validator/1.1.1`. First, the `NSC-S01` entries of a 1.0 contract that fails the schema follow the draft.4 schema function (FR-11), which has more branches than draft.3, so such a contract can get more entries, or a differently worded one at `/contractVersion`; its verdict and level do not change. Second, FR-111 is reported for each listed attribute that is not such a reference even when the constraint also repeats an attribute; build 1.1.1 reported only the repeat. That is a defect of that build, corrected here; the rule's text is unchanged. Third, a 1.0 contract that holds a 1.1 member is still invalid, but at another level. The draft.3 schema has no such member, so build 1.1.1 refuses the contract at Level 1 with `NSC-S01`. Draft.4 has the member, so this build refuses the contract at Level 2 with `NSC-R22` at the member (FR-122, T-21). Version 1.1 adds the members the Evidence Graph requests need, the members SDD asked for on 2026-12-05 (R4, R7), and a second execution profile.

| Change | Decision | Where | Effect on the v0.3.3 build |
| --- | --- | --- | --- |
| Schema `1.0-draft.4`: contract version `1.1`, a declared `profile`, and the members below. A contract that passes draft.3 also passes draft.4; a 1.0 contract holding a 1.1 member fails draft.3 and is refused by FR-122 under draft.4 | D35 | §3.2, §3.4, §5.5 | New vendored schema function; rebuild `types` |
| A 1.0 contract may not hold a 1.1 member (FR-122) | D35 | §3.4 | Rebuild `rules-reference` |
| Execution profile `nsc-exec/2`, chosen by the contract; `nsc-exec/1` unchanged. FR-202 depends on the profile; two new blockers (FR-208, FR-209) | D35 | §3.4, §5.3, §12 | Rebuild `rules-reference`, `report` |
| Records established from the parts of a value: a collection with `parent` (FR-123; FR-107, FR-112 and FR-206 extended) | D27 | §13.2, §13.7 I-17 | Rebuild `contract-index`, `rules-reference`, `rules-value` |
| Per-collection contributions and locators (FR-124; FR-107 reads the effective locator) | D28, request R4 | §13.7 I-18 | As above |
| Identity assurance, `source-key` or `designation` (FR-125) | D28 | §13.7 I-19 | Rebuild `rules-reference` |
| References by location (FR-126), by component (FR-127), and to another contract (FR-128, FR-208), with supplied target contracts | D29, D31, D30 | §7, §13.7 I-20, I-22, I-23 | Rebuild `rules-reference`, `nsc-validator` (option `targets`), `cli` (`--target`) |
| Lineage: `id` and `version` on a normalization step (FR-129) | D26 | §13.3 | Rebuild `rules-value` |
| How `split` and `regex-extract` run, and what an empty element gives | D24, D25 | §13.3, §13.4 | None: the validator runs nothing |
| The identity recipe N1; gate G4 closes | D32 | §13.7 I-21 | None |
| `NSC-A03` reworded | D33 | §5.4 | None: message text is not tested |
| `NSC-A08`: two non-reference attributes of different entities read the same place | D34 | §5.4 | Rebuild `rules-value` |
| An entity's own source id and a source type hierarchy (FR-130). **Frozen with draft.4, 2026-12-24** | SDD R7, R4 (2026-12-07) | §13.10 | Rebuild `rules-reference` |
| FR-103, FR-109 and FR-111 state how a repeated id is looked up, as build 1.1.1 already did: in the referring entity's own `attributes`, and for FR-109 and FR-111 the last attribute with that id. This concerns only contracts that FR-101 already finds invalid | Architect, 2026-12-22 | §5.2 | Rebuild `rules-reference` |
| FR-204 states the reading build 1.1.1 already followed: `NSC-X04` only for a collection that names no artifact. A collection that names an artifact the source does not list is FR-104's | Architect, 2026-12-22 | §5.3, §12.1 | Rebuild `rules-reference` |
| `attribute.restates`: an attribute names the attribute of a supertype that it restates (FR-131; FR-122 extended). **Frozen with draft.4, 2026-12-24** | D36, SDD R4 (2026-12-23) | §5.2, §13.10 | New schema text and vendored function (§3.2); rebuild `types`, `rules-reference` |
| States what build 1.2.0 already does: a 1.0 contract that holds a 1.1 member is refused at Level 2 by FR-122, and FR-130 is checked only in a 1.1 contract | Architect, 2026-12-23 | §3.4, §5.2 | None |
| Contract defaults run first, on the located value, and inside a part on the part (closes N7) | D37 | §13.3 | None: the validator runs nothing |
| The absence action `error` classifies the match `rejected` | D38 | §13.3, §13.4 | None |
| What a processor keeps for a rejected match | D39 | §13.7 I-24 | None |
| How a hole is reported | D40 | §13.3 | None |
| A hole is neither absent nor unresolved and gives no reference row; a processor may count each attribute's holes. Revises D40 and the last sentence of D25 (Evidence Graph's U1) | D41 | §13.3 | None |
| What a processor keeps for a rejected match beyond I-24 is its evidence output: NSC permits it and requires none of it (Evidence Graph's U2) | D42 | §13.7 I-24 | None |
| Several contracts may share a `contractId`; a target is selected by (`contractId`, `computedSha256`), then the entity, whatever the supply order; retaining pinned revisions is the consuming workflow's; regenerating a target does not repin (NSC-GEN's R7 questions) | D43 | §13.7 I-22 | None |
| FR-111 states the reading build 1.1.1 already followed: an incomplete constraint yields `NSC-R11` once, at the constraint, and its attributes are not checked | Architect, 2026-12-23 | §5.2 | Rebuild `rules-reference` |
| I-20's example is credited to NSC's fixture; §9.1 says which parts of the `eg.` fixtures are NSC's | SDD review, 2026-12-23 | §9.1, §13.7 I-20 | None |
| A release lists the codes whose message text changed | SDD review, 2026-12-23 | §3.3 | None |
| Draft.4 frozen; release 1.2.0 and its list of changed message texts | Architect, 2026-12-24, after SDD confirmed R4 | Status, §3.2, §3.3 | None |
| Build `nsc-validator/1.2.0`, validator `nsc-val/0.4` | | §3.3 | Rebuild `types`, `nsc-validator` |
| Fixtures `eg.library.json` and `eg.roster.json`; groups T-21 to T-25 | | §9 | None |

**Not taken.** Step 1's finding F1 (a `provisional` identity must still name a component) is left as it is: relaxing it in the shared schema would make some contracts valid that are invalid under v0.3.3.

**How to read identifiers.**

| Form | Means | Example |
| --- | --- | --- |
| `§N.M` | Section N.M of this document | `§13.3` |
| `FR-n` | One atomic requirement. Every rule code has exactly one | `FR-107` is rule `NSC-R07` |
| `T-n` | One conformance test group (§9) | `T-14` |
| `NSC-Xnn` | A diagnostic code that appears in reports at run time | `NSC-X05` |

Requirement numbers in the 100s are the R rules, in the 200s the X rules, and in the 300s the A rules, with the same last two digits as the code. `FR-10`, `FR-11` and `FR-99` are `NSC-S00`, `NSC-S01` and `NSC-S99`. The 400s are the playground and the 500s the command line.

**What is already in the workspace and MUST NOT be rebuilt.**

| Path | What it is |
| --- | --- |
| `vendor/nsc-schema-validate.mjs` | The NSC JSON Schema `1.0-draft.4` precompiled into one dependency-free ES module. Default export `validate(data) -> boolean`; after a `false` result, `validate.errors` is an array of `{ instancePath, keyword, message, params }` |
| `vendor/sha256.mjs` | `sha256Hex(bytes: Uint8Array) -> string`, synchronous, lowercase hex |
| `schema/nsc-v1.0-draft.4.schema.json` | The schema text, for reference and for the schema digest. `schema/nsc-v1.0-draft.3.schema.json` stays for reference |
| `test/run.mjs`, `test/_assert.mjs` | The test runner. It runs every `test/*.test.mjs` |
| `test/fixtures/` | Six contracts and `expected.json` (§9.1) |
| `test/acceptance.test.mjs` | The pinned acceptance test (§9.4). Read-only |

---

## 1. Purpose and scope

The NSC Validator establishes the integrity of a contract. It does not establish the truth of the contract's contents, the completeness of its knowledge, or the success of its execution. It is not the authority on what a contract means.

It decides whether a document conforms to the structural and internal-consistency requirements of the Normalized Source Contract. It is a pure, deterministic, read-only library. It does not generate, modify, repair or complete a contract, and it reads no instance data.

### 1.1 Three guarantees

| Guarantee | Question | Established by | Reported as |
| --- | --- | --- | --- |
| Contract validity | Is the contract well formed and internally coherent? | Levels 0 to 2, families S and R | `valid` |
| Static execution readiness | Does it satisfy the capabilities of the execution profile? | Level 2, family X, against §12 | `readiness.status` |
| Empirical correctness | Do real source records satisfy what the contract asserts? | Level 3, not in this version | not reported |

A valid contract is not necessarily ready. A ready contract is not necessarily correct. Incomplete knowledge is not invalid knowledge.

### 1.2 Six conditions kept apart

| Condition | Meaning | Where it shows |
| --- | --- | --- |
| Invalid | The contract violates a requirement. | S and R diagnostics; `valid: false` |
| Incomplete | Necessary information is unresolved. | X diagnostics; readiness `blocked` |
| Unsupported | The execution profile lacks a needed capability. | X diagnostics; readiness `blocked` |
| Unverified | An assertion has not been tested against reality. | A diagnostics |
| Incorrect | Evidence shows an assertion is false. | Level 3 only |
| Indeterminate | The validator itself failed; nothing was established. | `NSC-S99`; `assessment: "failed"` |

### 1.3 Consumers

The report is the validator's only output. Each consumer decides admission from it.

| Consumer | Admits a contract when the report has |
| --- | --- |
| Semantic Data Dictionary service | `assessment: "completed"`, `valid: true` and `levelReached: 2`. Unresolved contracts are admitted, and readiness is not required: the service shows readiness findings to the person. Confirmed to the service on 2026-12-07 |
| RML execution step | The same, plus `readiness.status: "ready"` |

`valid` is true only when `levelReached` equals the `maxLevel` asked for (§6.2), so a consumer that requires `levelReached: 2` calls `validate` with the default.

A consumer whose validator binds schema `1.0-draft.3` refuses every version 1.1 contract with `NSC-S01` at `/contractVersion` (§3.4). That path tells it the contract is of a version it does not read, not that the contract is invalid.

## 2. Governing principles

- **P1. Edge-canonical.** Every file under `src/` runs unmodified in a browser and in Node.js. No network, no server, no platform API. Node-only APIs are confined to `cli/`.
- **P2. Pure and deterministic.** For one build, the report is a pure function of the input and the effective options. No timestamp, no randomness.
- **P3. Total.** For any JavaScript value passed as input or options, `validate` returns a report and does not throw. Options are read only as own data properties and an accessor is never invoked. The whole of `validate` runs inside one guard; any exception yields an `NSC-S99` report.
- **P4. Read-only.** Admission takes a private copy of the input. Every later step reads only the copy.
- **P5. Classification follows conformance.** The family of a rule is fixed by this document. No option changes it.
- **P6. Addressable.** Each diagnostic names one code and one RFC 6901 JSON Pointer into the contract. No two diagnostics of families R, X or A share both.
- **P7. Closed catalogue.** Implement exactly the rules of §5. Do not add, drop or merge rules.
- **P8. No assertions of its own.** The validator adds nothing to a contract and infers nothing about the source.

## 3. Validation levels and schema binding

### 3.1 Levels

A level runs only when every earlier level produced no validity diagnostic.

| Level | Name | Question | Mechanism |
| --- | --- | --- | --- |
| 0 | Admission | Is the input an admissible JSON object? | §4 |
| 1 | Structural | Does it match the bound schema? | `vendor/nsc-schema-validate.mjs` |
| 2 | Referential | Is it coherent, and does it meet the execution profile? | Families R, X, A (§5) |

All diagnostics of the level that failed are reported, not only the first.

### 3.2 The schema is bound to the build

The build validates against exactly one schema, the vendored precompiled function. The caller cannot supply a schema.

- `schemaVersion` is the string `1.0-draft.4`.
- `schemaSha256` is the SHA-256 of the RFC 8785 canonical form (§6.5) of the schema document. For `1.0-draft.4` it is `26b2f52d2748312e4ff7b7d2199ba46125bec3346373721f2b1cf4cd8dac0f04`. (For `1.0-draft.3` it was `59ff1b52a884a9f35e9b2e0bd73981f8ee079c5fea2cb05c3a74daad3d25663b`.) The build MAY embed this constant.
- Draft.4 was frozen on 2026-12-24: its text no longer changes under this `schemaVersion`, and the digest above is final. While it was unfrozen, the candidate sent for consumer review at commit `4110132`, before `attribute.restates` was added, had `f121c14a093809a0aee58473f241849e55cb47b7c7a2dae3456962d229b094b4`. Reports from the two builds tell them apart by this digest.

### 3.3 Version identifiers in a report

| Member | Value in this build |
| --- | --- |
| `validator` | `nsc-val/0.4` |
| `build` | `nsc-validator/1.2.0`, naming this implementation and release. The v0.3.3 build was `nsc-validator/1.1.1` |
| `schemaVersion` | `1.0-draft.4` |

**Message text.** A diagnostic's `message` is for people. It is not part of the conformance surface, and a build may word it differently (§9.1). A consumer that copies messages into its own output therefore sees them change with the build. Each release lists the codes whose message text changed since the previous release.

**Release 1.2.0.** Compared with `nsc-validator/1.1.1`, the message text changed for 27 codes: `NSC-S01`, `NSC-R01` to `NSC-R09`, `NSC-R11`, `NSC-R12`, `NSC-R14`, `NSC-R20`, `NSC-R21`, `NSC-X01` to `NSC-X07`, `NSC-A02` to `NSC-A05` and `NSC-A07`. It is unchanged for `NSC-S00`, `NSC-S99`, `NSC-R16`, `NSC-R17`, `NSC-A01` and `NSC-A06`. `NSC-S01`'s text is the schema function's, so it changes with the schema. The 13 codes new in 1.2.0 are `NSC-R22` to `NSC-R31`, `NSC-X08`, `NSC-X09` and `NSC-A08`. The list compares the message texts of both builds' source, code by code, and agrees with a comparison of their reports over 200,500 generated version 1.0 contracts.

### 3.4 Contract versions and profiles

Decided by the architect on 2026-12-22 (D35).

- `contractVersion` is `"1.0"` or `"1.1"`. A contract that holds any member introduced in version 1.1 MUST state `"1.1"`; FR-122 lists those members.
- A validator that binds schema `1.0-draft.3` (v0.3.3 and earlier) fixes `contractVersion` to `"1.0"`, so it refuses every 1.1 contract at Level 1 with `NSC-S01` at `/contractVersion`, whatever else the contract holds. That is how an earlier reader refuses a newer contract. `$schema` plays no part in it.
- `profile`, a 1.1 member, names the execution profile the contract is written for: `nsc-exec/1` or `nsc-exec/2`. Absent means `nsc-exec/1`. Readiness is assessed against that profile (§12), and the report names it (§6.1). There is no option to choose another.
- A 1.0 contract is assessed against `nsc-exec/1` exactly as in v0.3.3, with the same diagnostics. A 1.0 contract that holds a 1.1 member is the exception: FR-122 refuses it at Level 2, where the v0.3.3 build refused it at Level 1 (see the head of this document).
- A 1.1 contract assessed against `nsc-exec/1` is blocked by FR-209 wherever it uses a capability that only `nsc-exec/2` has. The same content may be ready under one profile and blocked under the other; nothing promises that readiness agrees across profiles.

## 4. Input admission (Level 0)

Admission fixes the value domain every later step relies on and produces the private copy those steps read. An input that fails admission yields exactly one `NSC-S00` diagnostic (FR-10) at path `""`, with `levelReached: 0` and `valid: false`.

### 4.1 Bytes and text

| Input | Handling |
| --- | --- |
| `ArrayBuffer` or typed-array view | Decoded once as UTF-8 with malformed sequences rejected. One leading byte-order mark is ignored. |
| String | Taken as JSON text. One leading U+FEFF is ignored. |

The text is parsed by a strict RFC 8259 parser written for this validator. Do not use `JSON.parse`: it keeps the last of two identically named members without reporting it. The parser rejects:

- any deviation from the RFC 8259 grammar, including content after the top-level value;
- duplicate member names within one object;
- a string or member name holding an unpaired UTF-16 surrogate, literal or `\u`-escaped;
- a number outside the IEEE 754 double range, or an inexact integer (§4.4);
- nesting deeper than 128 levels.

A member named `__proto__` MUST be stored as an ordinary own property, not assigned as a prototype.

### 4.2 Parsed values

A caller may pass an already-parsed value. It is admitted only if it is exactly what the strict parser could have produced. Admission returns a fresh deep copy.

| Value | Admitted when |
| --- | --- |
| `null`, boolean | Always |
| Number | Finite, and exact if integral (§4.4) |
| String | Well formed: no unpaired surrogate |
| Array | Its prototype is `Array.prototype`; its own keys are exactly the indices `0` to `length - 1` and `length`; every element is an own, enumerable data property |
| Object | Its prototype is `Object.prototype` or `null`; every own key is a string; every member is an own, enumerable data property |

Rejected: `undefined`, `NaN`, infinities, `BigInt`, symbols, functions, dates, maps, sets, typed arrays as members, class instances, array subclasses, arrays with extra members, sparse arrays, accessor or non-enumerable members, symbol keys, circular references, nesting deeper than 128 levels.

Members are inspected through `Object.getOwnPropertyDescriptor`. An accessor is rejected without being called.

### 4.3 Hostile and unusual values

A `Proxy` cannot be detected. Each member is read once and copied. If inspecting a value throws, the outer guard reports `NSC-S99`. A value from another realm has a different `Array.prototype` or `Object.prototype` and is rejected as not plain.

### 4.4 Numbers

A number whose value is integral and outside -(2^53 - 1) to 2^53 - 1 is rejected, in text and in parsed values alike.

### 4.5 Top-level value

The admitted value MUST be a JSON object. An array, scalar or `null` is rejected with `NSC-S00`.

## 5. Rule catalogue

The catalogue has 46 codes in four families. The family fixes the class.

The catalogue is the validator's alone. A processor that runs a contract against data reports what it finds with codes of the execution class `E`, such as `NSC-E01` for an identity collision (§13.7). Those codes never appear in a ValidationReport, and P7 does not admit them to this catalogue.

| Family | Class | Count | Effect on the report |
| --- | --- | --- | --- |
| S | `validity`; `fault` for S99 | 3 | `valid: false` |
| R | `validity` | 26 | `valid: false` |
| X | `readiness` | 9 | readiness `blocked`; `valid` unaffected |
| A | `advisory` | 8 | none on either verdict |

Every rule states what it is **emitted once per**, and the path it is emitted at. Paths are written relative to the thing named: "collection" is `/collections/i`, "attribute" is `/entities/i/attributes/j`, "entity" is `/entities/i`, "artifact" is `/source/artifacts/k`. A member name inside a path is escaped as RFC 6901 requires: the attribute id `att:agent/name` as a member of `locators` is `/collections/i/locators/att:agent~1name`.

### 5.1 Structural (S)

| Req | Code | Level | Rule | Emitted |
| --- | --- | --- | --- | --- |
| FR-10 | NSC-S00 | 0 | The input MUST be admissible under §4. | Once, at `""` |
| FR-11 | NSC-S01 | 1 | The contract MUST validate against the vendored schema function. | Once per entry of `validate.errors`, at that entry's `instancePath` |
| FR-99 | NSC-S99 | any | The validator failed. Nothing was established about the contract. | Once, alone, at `""` |

### 5.2 Validity (R)

| Req | Code | Rule | Emitted once per, at |
| --- | --- | --- | --- |
| FR-101 | NSC-R01 | Every artifact, collection, entity and attribute `id` MUST be unique across the contract: the four share one namespace. The `id` of a normalization operation is not in it; FR-129 governs it. | Repeated id, at the later occurrence's `/id` |
| FR-102 | NSC-R02 | `collections[].entity`, every attribute `value.targetEntity` that is a string, and every entity `constraints[].targetEntity` MUST name a defined entity. | Referring member |
| FR-103 | NSC-R03 | `identity.components[]`, `display.attribute` and `constraints[].attributes[]` MUST each name an attribute of the same entity. Each entity occurrence is judged against its own `attributes`, even when another entity repeats its id; FR-101 still reports the repeated id on its own. | Referring member |
| FR-104 | NSC-R04 | This rule applies to collections without `parent`; a collection with `parent` has its root's bound artifact (§8.1). A named `collection.artifact` MUST be defined. A collection MUST name its artifact when the source lists more than one. The bound artifact (§8.1) MUST NOT state a media type that contradicts the collection locator: a JSON media type for `rows`, or delimited text for `jsonpath` and `json-pointer`. | Collection; at `/artifact` when the collection names one, else at the collection |
| FR-105 | NSC-R05 | `cardinality.min` MUST NOT exceed a numeric `cardinality.max`. | Attribute, at `/value/cardinality` |
| FR-106 | NSC-R06 | Every entity MUST be the target of at least one collection. | Entity |
| FR-107 | NSC-R07 | An attribute's effective locator (§8.1) MUST use a language allowed inside each collection that the attribute is contributed by (§13.2). A predicate locator MUST use a language allowed inside the collection that holds it. The locator of a collection with `parent` MUST use a language allowed inside the parent; when `parent` names no collection this clause does not apply (FR-123 reports it). | Locator, at its `/language`: the attribute's `/source/locator/language` (once, however many collections it fails in), a per-collection locator's `/collections/i/locators/<id>/language`, a predicate locator's, or `/collections/i/locator/language` |
| FR-108 | NSC-R08 | A `jsonpath` expression MUST match the NSC JSONPath profile (§13.1). In a closed `rows` range the start MUST NOT exceed the end. | Locator, at `/expression` |
| FR-109 | NSC-R09 | No identity component may be of kind `object`. Under `direct` or `composite` identity every component MUST have cardinality exactly 1..1. When the entity's `attributes` repeat an id, a component is judged by the last attribute with that id in that entity's `attributes`; attributes of other entities are not consulted. | Identity component, at `/identity/components/k` |
| FR-111 | NSC-R11 | A constraint MUST be complete: `attributes`, and for `reference-integrity` a `targetEntity`. It MUST NOT repeat an attribute. Each attribute of a `reference-integrity` constraint MUST be of kind `reference` with a `targetEntity` equal to the constraint's. This comparison is by string and is made whether or not that entity is defined, so an undefined target yields FR-102 at `/targetEntity` and also FR-111 for each listed attribute that names a different target. `unique-tuple` MUST NOT name a `targetEntity`. A listed attribute is looked up as in FR-109: in the constraint's own entity, the last attribute with that id. An incomplete constraint yields FR-111 once, at the constraint: its attributes are not checked for repetition, kind or target, as build 1.1.1 does, though each is still looked up (FR-103). | The constraint when incomplete; `/attributes` when repeated; `/attributes/m` when not such a reference; `/targetEntity` when misplaced |
| FR-112 | NSC-R12 | Every `pattern` in a normalization operation (on an attribute, on a collection, or in `normalization.defaultStringOperations`) and in a classification predicate MUST compile as `new RegExp(pattern, "u")`. | Pattern, at `/pattern` |
| FR-114 | NSC-R14 | `minimum` and `maximum` apply only to kinds `integer` and `decimal`. `minLength`, `maxLength` and `pattern` apply only to `string` and `uri`, and `pattern` MUST compile as for FR-112. A lower bound MUST NOT exceed its upper bound; this is checked only for bounds that apply to the kind, so `minimum` above `maximum` is reported for `integer` and `decimal`, and `minLength` above `maxLength` for `string` and `uri`. Each `enum` value MUST be admissible for the kind (§13.5). | Offending member, at `/constraints/<member>`; `/constraints` for bound order |
| FR-116 | NSC-R16 | `provenance.contractSha256`, when present, MUST equal the contract digest (§6.5), compared case-insensitively. | Contract, at `/provenance/contractSha256` |
| FR-117 | NSC-R17 | Every `provenance.decisions[].target` MUST resolve inside the contract under strict RFC 6901 (§13.1). | Decision, at `/provenance/decisions/n/target` |
| FR-120 | NSC-R20 | In `evidence`, `occurrences` MUST NOT exceed `sampleSize`. When `observedValueCount` and `typeDistribution` are both present, the distribution's values MUST sum to `observedValueCount`. | `/evidence`; `/evidence/typeDistribution` |
| FR-121 | NSC-R21 | When any collection declares at least one transport-artifact rule, `validation.accounting.classifications` MUST include `transport-artifact`. | Contract, at `/validation/accounting/classifications` |
| FR-122 | NSC-R22 | A contract whose `contractVersion` is `"1.0"` MUST NOT hold a member introduced in version 1.1: `profile`; `id` or `version` on a normalization operation (on an attribute, on a collection, or in `normalization.defaultStringOperations`); `parent`, `normalization`, `contributes` or `locators` on a collection; `identity.assurance`; `value.resolution`; `value.match`; a `value.targetEntity` that is an object; `source` or `supertypes` on an entity; `restates` on an attribute. | Each such member, at its own path |
| FR-123 | NSC-R23 | A collection's `parent` MUST name a defined collection, and following `parent` from a collection MUST NOT return to it. | Collection, at `/parent`: once for each collection whose `parent` names no collection or that lies on a cycle |
| FR-124 | NSC-R24 | Each entry of a collection's `contributes` MUST name an attribute of the collection's entity. Each member name of its `locators` MUST name an attribute of that entity and, when `contributes` is present, one that it lists. When `contributes` is present it MUST list every identity component of the entity. | `/contributes/k` for an entry naming no such attribute; `/locators/<name>` for a member name that fails; `/contributes` once when an identity component is missing |
| FR-125 | NSC-R25 | `identity.assurance` MUST NOT be `designation` under `direct` or `composite` identity, and MUST NOT be stated under `provisional` identity. | Entity, at `/identity/assurance` |
| FR-126 | NSC-R26 | An attribute whose `value.resolution` is `same-location` MUST target a defined entity of this contract with `provisional` identity. For each collection of the attribute's entity, that target entity MUST have exactly one collection without `parent` whose bound artifact is the bound artifact of the collection's root (§8.1) and whose locator has the same `language` and `expression` as the root's. Not checked when the target is undefined (FR-102). | Attribute, at `/value/resolution`, once |
| FR-127 | NSC-R27 | In `value.match`, each `attribute` MUST name an attribute of the same entity that has a `source`, is not of kind `reference` and has `cardinality.max` 1, and no attribute may be named twice. When the target entity is known, defined in this contract or in a supplied target contract that FR-128 accepts, the `targetComponent` entries MUST be exactly its `identity.components`, in order. An attribute with `match` MUST have `cardinality.max` 1. | `/value/match/k/attribute` for an entry that fails or repeats; `/value/match` when the components differ; `/value/cardinality` for the maximum |
| FR-128 | NSC-R28 | A reference whose `targetEntity` is an object MUST have `containment` of `referenced`. When the caller supplies one or more target contracts (§7.1) with the pinned `contractId`, one of them MUST have the pinned `sha256` as its digest (§6.5), compared case-insensitively, and that contract MUST define an entity whose `id` is the pinned `entity`. | `/value/containment`; `/value/targetEntity/contract/sha256`; `/value/targetEntity/entity` |
| FR-129 | NSC-R29 | Within one normalization sequence (an attribute's `normalization`, a collection's `normalization`, or `normalization.defaultStringOperations`) the operations' `id`s MUST be distinct. | Operation, at `/normalization/n/id` (or `/normalization/defaultStringOperations/n/id`) for each repeat after the first |
| FR-130 | NSC-R30 | Each entry of an entity's `supertypes` MUST name a defined entity other than itself, and following `supertypes` from an entity MUST NOT return to it. An entry that names no entity or the entity itself fails the first clause only: the cycle check follows only entries that name another defined entity. Checked only in a contract of version 1.1; in a 1.0 contract FR-122 reports `supertypes`. | `/supertypes/k` for an entry that fails; `/supertypes` once when the entity lies on a cycle |
| FR-131 | NSC-R31 | An attribute's `restates` MUST name an attribute of an entity whose id is an ancestor of the attribute's entity. The ancestors are the entity ids reached by following `supertypes`: first the entries of the attribute's own entity, then the entries of every entity whose id has been reached. An entry that names no entity is not followed. When entities repeat an id, every entity with a reached id contributes its `supertypes` and its `attributes`. The entity's own id is never one of its ancestors, even on a cycle (FR-130 reports the cycle). Nothing else about the two attributes is compared. Checked only in a contract of version 1.1; in a 1.0 contract FR-122 reports `restates`. | Attribute, at `/restates` |

### 5.3 Readiness blockers (X)

A blocker marks a valid contract that does not satisfy a capability of its profile (§3.4, §12).

| Req | Code | Condition | Emitted once per, at |
| --- | --- | --- | --- |
| FR-201 | NSC-X01 | A locator (collection, attribute, per-collection or predicate) has `confidence` of `placeholder`. | Locator |
| FR-202 | NSC-X02 | Under `nsc-exec/1`: an attribute of kind `reference` with a string `targetEntity`, no `resolution` of `same-location` and no `match` targets a defined entity whose identity strategy is not `direct`. Under `nsc-exec/2`: a reference resolved by value (no `resolution` of `same-location`) targets an entity, defined in this contract or in a supplied target contract that FR-128 accepts, whose identity is `provisional`; or, when the reference has no `match`, whose identity is `composite`, or `observation` with more than one component. | Attribute, at `/value/targetEntity` |
| FR-203 | NSC-X03 | A locator uses language `sql-column`. | Locator, at `/language` |
| FR-204 | NSC-X04 | A collection without `parent` names no artifact, and the source lists none, so it has no bound artifact. A collection that names an artifact is not this rule's, whether or not the source lists it: an artifact that is not defined is FR-104's. | Collection |
| FR-205 | NSC-X05 | An artifact that a `rows` collection is bound to states `dialect.headerRows` other than 1. | Artifact, at `/dialect/headerRows` |
| FR-206 | NSC-X06 | A normalization operation, on an attribute or on a collection, receives a value whose statically known type or shape it does not accept (§13.3). | Attribute or collection, at `/normalization/n` for the first such operation |
| FR-207 | NSC-X07 | A bound artifact states a media type that is neither JSON nor delimited text, and FR-104 did not fire for that binding. | Artifact, at `/mediaType` |
| FR-208 | NSC-X08 | Under `nsc-exec/2`: a reference's `targetEntity` names another contract, and no supplied target contract has the pinned `contractId`. | Attribute, at `/value/targetEntity` |
| FR-209 | NSC-X09 | A contract of version `1.1` whose profile is `nsc-exec/1` uses a capability that only `nsc-exec/2` has: a collection's `parent`, `contributes` or `locators`; a `value.resolution` of `same-location`; a `value.match`; or a `value.targetEntity` that is an object. | The member, at its path |

### 5.4 Advisories (A)

| Req | Code | Condition | Emitted once per, at |
| --- | --- | --- | --- |
| FR-301 | NSC-A01 | The contract records no `provenance.contractSha256`. | Contract, at `/provenance` |
| FR-302 | NSC-A02 | An attribute with `cardinality.min` of 1 or more has any absence action of `no-observation`, `no-value` or `normalize-to-null`, and FR-303 does not apply. | Attribute, at `/absence` |
| FR-303 | NSC-A03 | A component of a `direct` or `composite` identity has any such absence action, so a match whose key is absent will be rejected (§13.4). | Attribute, at `/absence` |
| FR-304 | NSC-A04 | An attribute's normalization sequence can execute but ends in a shape or type inconsistent with the declared kind or cardinality (§13.3). Not emitted when FR-206 is. | Attribute, at `/normalization` |
| FR-305 | NSC-A05 | An entity has `provisional` identity. | Entity, at `/identity` |
| FR-306 | NSC-A06 | A source artifact records no `sha256`. | Artifact |
| FR-307 | NSC-A07 | An entity has `observation` identity and states no `collisionPolicy`. | Entity, at `/identity` |
| FR-308 | NSC-A08 | Two attributes of different entities, neither of kind `reference`, have the same effective locator (`language` and `expression`) in collections without `parent` that have the same bound artifact and locators with the same `language` and `expression`. The column or member is read by two owners; the Semantic Data Dictionary decides which one the value is about (D34). | Attribute, at the attribute, for each such attribute after the first in contract order |

### 5.5 What the schema already enforces

Do not re-implement these at Level 2. The vendored schema function rejects them at Level 1: required members and member types; the locator language sets for collections and for values; JSON Pointer and `rows` expression syntax; required arguments of each normalization operation; required operands of each classification predicate; the `observation` and `rejected` accounting classifications; identity component counts per strategy; the two forms of a collection, with and without `parent`; which attributes have no `source` (a `same-location` reference, or a reference with `match`); that `resolution` and `match` appear only on references and never together; that a `same-location` reference names its target by a string; `version` only beside `id` on a normalization operation.

## 6. Validation report

### 6.1 Shape

```typescript
interface ValidationReport {
  validator: string             // "nsc-val/0.4"
  build: string                 // §3.3
  schemaVersion: string         // "1.0-draft.4"
  schemaSha256: string          // §3.2
  options: { maxLevel: 0 | 1 | 2, targets?: { contractId: string, sha256: string }[] }  // the options in effect
  contractId: string | null     // the contract's contractId when it is a string, else null
  computedSha256: string | null // §6.5; null unless Level 2 ran
  assessment: "completed" | "failed"
  valid: boolean
  levelReached: 0 | 1 | 2
  readiness: { profile: "nsc-exec/1" | "nsc-exec/2", status: "ready" | "blocked" | "not-assessed" }
  summary: { errors: number, blockers: number, advisories: number }
  diagnostics: Diagnostic[]
}

interface Diagnostic {
  code: string                  // "NSC-R07"
  class: "validity" | "readiness" | "advisory" | "fault"
  level: 0 | 1 | 2              // 0 for S00, 1 for S01, 2 for R, X, A; levelReached for S99
  path: string                  // RFC 6901 pointer into the contract; "" is the whole document
  message: string               // one English sentence
}
```

- `options.targets` is present only when `targets` was honored (§7.1: an own data property of `options` holding an array) and the report is not the `NSC-S99` report, whose `options` holds `maxLevel` only. It lists each supplied target that was not ignored (§7.1), whether or not a reference needed it, as its `contractId` and digest, sorted by `contractId` and then by `sha256`. When every element was ignored it is the empty array.
- `readiness.profile` is `nsc-exec/2` when Level 1 passed and the contract states `contractVersion: "1.1"` and `profile: "nsc-exec/2"`. Otherwise it is `nsc-exec/1`, the fault report included: a 1.0 contract is always assessed against `nsc-exec/1`, even when FR-122 finds a `profile` in it.

### 6.2 Verdicts

- `assessment` is `failed` only in an `NSC-S99` report. That report has `valid: false`, readiness `not-assessed`, `computedSha256: null`, `contractId: null`, all three `summary` counts 0, and exactly one diagnostic.
- `valid` is true when the assessment completed, no diagnostic of class `validity` was produced, and `levelReached` equals `options.maxLevel`.
- `readiness.status` is `not-assessed` unless `valid` is true and `levelReached` is 2. It is then `blocked` when any X diagnostic exists, and `ready` otherwise.
- `summary.errors`, `blockers` and `advisories` count diagnostics of class `validity`, `readiness` and `advisory`.

### 6.3 Ordering

Diagnostics are sorted by `path`, then by `code`, each compared as JavaScript strings with `<`. Diagnostics that share a path and a code (possible only for `NSC-S01`) keep the order in which they were produced.

### 6.4 Determinism

- The same input and options MUST give the same report, member for member, on every run.
- Reordering the members of a contract MUST change neither `computedSha256` nor the report.
- `serializeReport(report)` is the RFC 8785 canonical JSON of the report (§6.5).

### 6.5 Canonical form and contract digest

The **canonical form** of a JSON value is RFC 8785 (JCS): object members sorted by UTF-16 code unit of their names, no white space, numbers and strings as `JSON.stringify` writes them.

The **contract digest** is the lowercase hex SHA-256 of the UTF-8 bytes of the canonical form of the admitted contract with the member `provenance.contractSha256` removed. It is computed whenever Level 2 runs and returned as `computedSha256`.

## 7. Public API and command line

### 7.1 Library

`src/nsc-validator.mjs` exports one object. Every function is synchronous.

```typescript
export const NSCValidator: {
  validate(input: ArrayBuffer | ArrayBufferView | string | unknown, options?: { maxLevel?: 0 | 1 | 2, targets?: unknown[] }): ValidationReport
  hash(contract: object): string                      // §6.5 digest of an admitted contract
  serializeReport(report: ValidationReport): string   // §6.4
  readonly build: string
  readonly schemaVersion: string
  readonly schemaSha256: string
}
```

- `validate` takes no schema argument.
- `maxLevel` is honored only when `options` is an object whose own data property `maxLevel` is exactly 0, 1 or 2. Anything else, an absent `maxLevel` included, leaves the default of 2 and does not affect `targets`. The report's `options` states what was in effect.
- With `maxLevel` 0 the validator stops after admission; with 1, after the schema check. In both, `computedSha256` is `null` and readiness is `not-assessed`.
- `targets` is honored only when it is an own data property of `options` holding an array. Each element is read as an own data property and admitted as §4 admits an input. An element that is not admissible, is not a JSON object, or has no string `contractId` is ignored. A target contract is never validated: only its `contractId`, its digest (§6.5) and its `entities` are read, by FR-127, FR-128, FR-202 and FR-208.
- There is no option to disable a rule or to choose a profile.

### 7.2 Command line

`cli/nsc-validate.mjs` is a thin Node.js wrapper. It is the only place Node-only APIs appear.

| Req | Requirement |
| --- | --- |
| FR-501 | `node cli/nsc-validate.mjs <file>` reads the file as bytes, validates it, and prints `serializeReport(report)` followed by a newline to standard output. |
| FR-502 | Exit code: 0 valid and ready; 1 invalid; 2 valid but blocked or not assessed; 3 assessment failed; 64 when no file argument is given or the file cannot be read, with a one-line message on standard error. |
| FR-503 | `--max-level <0\|1\|2>` sets `maxLevel`; any other value is a usage error with exit code 64 and a one-line message on standard error. `--pretty` prints the report as indented JSON instead of the canonical form. |
| FR-504 | `--target <file>` may be given any number of times. Each file is read as bytes and passed in `targets`, in the order given. When no `--target` is given, `targets` is not passed, so the report has no `options.targets`. A file that cannot be read is a usage error with exit code 64 and a one-line message on standard error. |

## 8. Module plan

One file per module under `src/`. Import dependencies by name; do not re-implement an export another module provides. In particular `rules-provenance` MUST decide FR-117 by calling `resolvePointer` from `src/pointer.mjs`; it MUST NOT contain its own pointer walk.

| Module | File | Exports | Depends on |
| --- | --- | --- | --- |
| types | `src/types.mjs` | `VALIDATOR`, `PROFILE`, `SCHEMA_VERSION`, `SCHEMA_SHA256`, `CLASS_OF(code)`, `LEVEL_OF(code)`, `COLLECTION_LANGS`, `LENIENT_ABSENCE` | none |
| pointer | `src/pointer.mjs` | `isPointer(s)`, `resolvePointer(doc, pointer) -> boolean`, `escapeSegment(s)` | none |
| jcs | `src/jcs.mjs` | `canonicalize(value) -> string` | none |
| strict-json | `src/strict-json.mjs` | `parseStrict(text) -> value`; throws `Inadmissible` | none |
| admission | `src/admission.mjs` | `admit(input) -> object`; throws `Inadmissible`; re-exports `Inadmissible` | strict-json |
| locator-grammar | `src/locator-grammar.mjs` | `isJsonPathProfile(s)`, `isOrderedRowRange(s)` | none |
| normalization | `src/normalization.mjs` | `analyzeSequence(ops, kind, max, start) -> { blocker, advisory }` | types |
| schema-check | `src/schema-check.mjs` | `checkStructure(contract) -> Diagnostic[]` | types, `vendor/nsc-schema-validate.mjs` |
| contract-index | `src/contract-index.mjs` | `buildIndex(contract, targets?)` (§8.1) | types |
| rules-reference | `src/rules-reference.mjs` | `checkReference(contract, index) -> Diagnostic[]` | types, contract-index |
| rules-value | `src/rules-value.mjs` | `checkValue(contract, index) -> Diagnostic[]` | types, contract-index, locator-grammar, normalization |
| rules-provenance | `src/rules-provenance.mjs` | `contractDigest(contract) -> string`, `checkProvenance(contract, index, digest) -> Diagnostic[]` | types, contract-index, pointer (`resolvePointer`), jcs, `vendor/sha256.mjs` |
| report | `src/report.mjs` | `buildReport(parts) -> ValidationReport`, `faultReport(maxLevel, level) -> ValidationReport`, `serializeReport(report)` | types, jcs |
| nsc-validator | `src/nsc-validator.mjs` | `NSCValidator` (§7.1) | all of the above |
| cli | `cli/nsc-validate.mjs` | none; a script (§7.2) | nsc-validator |
| playground | `index.html`, `playground/view-model.mjs`, `playground/main.mjs` | `toViewModel(report)` (§10) | nsc-validator |

Which module owns which rule:

| Module | Requirements |
| --- | --- |
| admission | FR-10 |
| schema-check | FR-11 |
| rules-reference | FR-101, FR-102, FR-103, FR-104, FR-105, FR-106, FR-109, FR-111, FR-121, FR-122, FR-123, FR-124, FR-125, FR-126, FR-127, FR-128, FR-130, FR-202, FR-204, FR-208, FR-209, FR-305, FR-307 |
| rules-value | FR-107, FR-108, FR-112, FR-114, FR-120, FR-129, FR-201, FR-203, FR-205, FR-206, FR-207, FR-302, FR-303, FR-304, FR-308 |
| rules-provenance | FR-116, FR-117, FR-301, FR-306 |
| nsc-validator | FR-99; reading and admitting `targets` (§7.1) |
| cli | FR-501, FR-502, FR-503, FR-504 |

### 8.1 Contract index

`buildIndex(contract, targets)` is computed once per validation and passed to the rule modules. `targets` is an array of `{ contractId, sha256, contract }`, one for each supplied target contract that `nsc-validator` admitted (§7.1); it defaults to an empty array. The index never throws on a schema-valid contract. It returns:

- `entities`: a map from entity id to the first entity with that id;
- `artifacts`: the `source.artifacts` array, or an empty array when absent;
- `artifactById`: a map from artifact id to the first artifact with that id;
- `collectionsByEntity`: a map from entity id to the collections that target it;
- `collectionById`: a map from collection id to the first collection with that id;
- `rootOf(collection)`: the collection itself when it has no `parent`; otherwise the collection without `parent` reached by following `parent` through `collectionById`; `undefined` when a `parent` names no collection or a cycle is met;
- `boundArtifact(collection)`: the collection's **bound artifact**. For a collection with `parent`, it is the bound artifact of `rootOf(collection)`, or `undefined` when there is no root. Otherwise it is the artifact the collection names; or, when it names none and the source lists exactly one artifact, that artifact; otherwise `undefined`;
- `effectiveLocator(collection, attribute)`: `undefined` when the collection has `contributes` and it does not list the attribute's id; otherwise the collection's own `locators` member named by the attribute's id, when there is one; otherwise the attribute's `source.locator`, or `undefined` when the attribute has no `source`. An attribute is **contributed by** a collection of its entity when this is not `undefined`;
- `profile`: `"nsc-exec/2"` when the contract's `contractVersion` is `"1.1"` and its `profile` is exactly `"nsc-exec/2"`, else `"nsc-exec/1"`;
- `targets`: a map from `contractId` to the array of the `targets` entries with that id, in the order given. Each entry is the `{ contractId, sha256, contract }` object passed in, not a copy.

## 9. Conformance tests

Each module has a pinned test, `test/<module id>.test.mjs`, that cites the identifiers the module covers (§9.4). `T-1` to `T-20` are the acceptance tests of the whole validator and are written against `NSCValidator` only.

### 9.1 Fixtures

`test/fixtures/` holds six contracts. `test/fixtures/expected.json` maps each file name to the normative part of its report: `valid`, `levelReached`, `readiness`, `computedSha256`, and `diagnostics` as an ordered list of `[code, path]` pairs.

| Fixture | Purpose | Expected |
| --- | --- | --- |
| `jira.clean.json` | JSON source, references, evidence, a recorded decision | valid, ready, no diagnostics |
| `tabular.clean.json` | Delimited-text source, `rows` collection, observation identity | valid, ready, no diagnostics |
| `jira.default.json` | A contract as a producer might first emit it | valid, ready, 6 advisories |
| `jira.placeholder.json` | A valid contract holding one placeholder locator | valid, blocked, `NSC-X01` |
| `eg.library.json` | Version 1.1, `nsc-exec/2`: Evidence Graph scenario A. Authors established from the parts of a credit line, with `observation` identity and `designation` assurance; lineage ids | valid, ready, 2 advisories |
| `eg.roster.json` | Version 1.1, `nsc-exec/2`: Evidence Graph scenario B. Items and stewards from parts, agents from two collections with per-collection contributions, same-location references to per-row duties | valid, ready, 4 advisories |

**Whose the `eg.` fixtures are.** `eg.library.json` and `eg.roster.json` are NSC's conformance fixtures, written by NSC to exercise the 1.1 members on the two Evidence Graph scenarios. They are not Evidence Graph's expected results, which belong to Evidence Graph's own execution fixtures. NSC wrote them from copies of Evidence Graph's Appendices A and B, and the copy of Appendix B had been altered in transit (`review/eg-step1/STEP1-EVIDENCE.md`). One member of `eg.roster.json` comes from that alteration: `att:item/duty`, a same-location reference from each item to its row's duty. Evidence Graph's restored Appendix B has no such reference. NSC keeps it as its own test of a same-location reference from a parts collection. In Evidence Graph's scenario only `act` refers to a duty.

Tests MUST NOT write to `test/fixtures/`. Message wording is not part of the expected results; tests MUST NOT assert on `message` text.

### 9.2 Groups

| ID | Group | What is asserted |
| --- | --- | --- |
| T-1 | Clean fixtures | Both clean fixtures match `expected.json` |
| T-2 | Default fixture | Matches `expected.json`; valid and ready despite advisories |
| T-3 | Placeholder fixture | Matches `expected.json`; valid and blocked |
| T-4 | Isolated negatives | For each of the 16 R, 7 X and 7 A requirements of v0.3.3, one edit to a clean fixture produces that code at the stated path (§9.3) |
| T-5 | Structural negatives | Contracts that break §5.5 are rejected at Level 1 with only `NSC-S01`: a predicate without operands; a normalization operation without its arguments, on an attribute and in the contract defaults; accounting without `rejected`; a collection located by `column`; an attribute located by `rows`; a JSON Pointer with a bad escape |
| T-6 | Admission | Every rejected kind of input in §4 gives exactly one `NSC-S00` and no exception; an accessor inside an array is rejected without being executed |
| T-7 | Input forms | The same contract as object, text, bytes, bytes with BOM, string with BOM and `ArrayBuffer` gives the same serialized report |
| T-8 | Repeatability | Two runs give the same serialized report |
| T-9 | Level gating | A contract with a schema violation and a dangling reference yields only `NSC-S01`, `levelReached: 1`, `computedSha256: null`, readiness `not-assessed` |
| T-10 | Member order | Reordering a contract's members changes neither the digest nor the report |
| T-11 | Read-only | A deeply frozen contract validates and is unchanged |
| T-12 | Multiplicity | In every report the suite produces, no two R, X or A diagnostics share a code and a path |
| T-13 | `maxLevel` | 0, 1 and 2 stop at their level and are echoed in `options`; any other value gives 2 |
| T-14 | Locator grammars | An accepted expression gives a valid contract at Level 2 with no diagnostics; a rejected one gives an invalid contract. Vectors in §13.1 |
| T-15 | Pointer resolution | The vectors of §13.1 |
| T-16 | Normalization analysis | The vectors of §13.3 |
| T-17 | Semantics | Evidence with more values than occurrences is clean; a `composite` reference target is valid and blocked; an implicit single-artifact binding is ready; an absent `dialect` is ready; a reference-integrity constraint with an undefined target yields FR-102 and FR-111; reversed bounds that do not apply to the kind yield no bound-order diagnostic; with two artifacts sharing an id a collection binds to the first |
| T-18 | Canonicalization | Member order, nested objects, string escapes and number forms |
| T-19 | Totality | Arbitrary inputs and options never throw; an accessor `maxLevel` is ignored without being invoked; a `Proxy` whose traps throw yields `assessment: "failed"` with exactly one `NSC-S99` |
| T-20 | Temporal values | Each vector of §13.8, as the only value of an `enum` on an attribute of its kind, gives a valid contract when it is in the form, and exactly one `NSC-R14` at `/constraints/enum` when it is not |
| T-21 | Versions | For each member FR-122 lists, adding it to a clean 1.0 fixture gives only `NSC-R22` diagnostics: one at that member, and one at any other 1.1 member the schema requires beside it. Each 1.1 fixture with `contractVersion` set to `"1.0"` is invalid, and its validity diagnostics are only `NSC-R22`: 18 for `eg.library.json`, 25 for `eg.roster.json` (its advisories and `nsc-exec/1` blockers are reported beside them, §3.1) |
| T-22 | Version 1.1 fixtures | `eg.library.json` and `eg.roster.json` match `expected.json`, with `readiness.profile` `nsc-exec/2`. Without `profile` they are blocked under `nsc-exec/1` with exactly the diagnostics of §9.5 |
| T-23 | Target contracts | A reference to another contract is blocked by `NSC-X08` when no target is supplied; is ready when the pinned contract is supplied; gives `NSC-R28` at `/value/targetEntity/contract/sha256` when a contract with that `contractId` but another digest is supplied, and at `/value/targetEntity/entity` when the entity is missing. `options.targets` lists every target not ignored, sorted. Inadmissible targets are ignored without an exception |
| T-24 | Version 1.0 unchanged | Every report the v0.3.3 pinned tests and the acceptance test assert is the same, except `validator`, `build`, `schemaVersion` and `schemaSha256` |
| T-25 | New rules | One isolated negative on a 1.1 fixture for FR-123 to FR-131, FR-208, FR-209 and FR-308, and for the extensions of FR-107, FR-112 and FR-206 (§9.3) |

Two further groups are outside an agent build and are run by a person: byte-identical reports across browsers and Node.js, and contracts emitted by real producers.

### 9.3 Isolation rule for negatives

Each negative is one edit to a clean fixture. After the edit the test recomputes `provenance.contractSha256` with `NSCValidator.hash`, so the negative does not also trip FR-116. The FR-116 and FR-301 cases are the only exceptions. Each negative asserts the code, its exact path, its class, the total number of diagnostics, and the effect on `valid` and `readiness.status`.

### 9.4 Pinned acceptance test

Every file `test/*.test.mjs` in the workspace is a pinned test, written and ratified by a person. A build writes source only: it MUST pass the pinned tests and MUST NOT create, edit or delete any file under `test/`. Each pinned test records no assertions until the file it tests exists, so a module is never blocked by the test of a module built after it.

`test/acceptance.test.mjs` belongs to no module. It exercises `NSCValidator` only, covers T-1 to T-19, never asserts on message text, and was developed against a separate reference implementation so that it checks any build independently. In v0.4 two things change: its API check names schema `1.0-draft.4` and that schema's digest, and its guard waits until `nsc-validator` and every module it imports exist. The pinned tests of `nsc-validator`, `cli` and `playground` have the same guard, so that rebuilding two modules never makes the test of a later module stop the build of an earlier one. T-20 to T-25 are asserted by the pinned tests of the modules and of `nsc-validator`.

### 9.5 The version 1.1 fixtures under `nsc-exec/1`

With the member `profile` removed (and the digest recomputed), each fixture is valid and blocked. Its diagnostics are its advisories of §9.1 and:

| Fixture | Blockers |
| --- | --- |
| `eg.library.json` | `NSC-X09` at `/collections/2/parent`; `NSC-X02` at `/entities/0/attributes/3/value/targetEntity` (authors: an `observation` target) |
| `eg.roster.json` | `NSC-X09` at `/collections/1/parent`, `/collections/2/contributes`, `/collections/2/locators`, `/collections/3/parent`, `/collections/3/contributes`, `/entities/1/attributes/1/value/resolution` and `/entities/3/attributes/1/value/resolution`; `NSC-X02` at `/entities/0/attributes/2/value/targetEntity` and `/entities/0/attributes/3/value/targetEntity` |

## 10. Playground

A single static page for inspecting the validator by eye. It is not a product UI. Keep it plain: no framework, no build step, no network request, no storage.

| Req | Requirement |
| --- | --- |
| FR-401 | `index.html` at the repository root loads `playground/main.mjs` as a module script. Opening it from a static file server works with no other setup. |
| FR-402 | The page has a text area with id `contract-input`, a file input with id `contract-file` that loads a chosen file into the text area, a select with id `max-level` offering 0, 1 and 2 (default 2), and a button with id `validate-button`. |
| FR-403 | Four buttons load the four fixtures `jira.clean.json`, `tabular.clean.json`, `jira.default.json` and `jira.placeholder.json` of `test/fixtures/` into the text area by `fetch` of a relative path. This is the only `fetch` in the page. |
| FR-404 | Pressing the button calls `NSCValidator.validate(text, { maxLevel })` and renders the result in an element with id `result`. |
| FR-405 | The result shows, as text and not by color alone: a verdict line; readiness; `levelReached`; the three summary counts; `computedSha256`; and `validator`, `build` and `schemaVersion`. |
| FR-406 | The verdict line reads `ASSESSMENT FAILED` when the assessment failed, else `INVALID` when not valid, else `VALID, BLOCKED` when blocked, else `VALID, READY` when ready, else `VALID (not fully assessed)`. |
| FR-407 | Diagnostics are shown as a table with columns code, class, path and message, in report order. An empty list shows the text `No diagnostics`. |
| FR-408 | The serialized report is shown in a `<pre>` with id `raw-report`, with a button with id `copy-report` that copies it to the clipboard. |

| FR-409 | `index.html` has `<meta name="viewport" content="width=device-width, initial-scale=1">`. At a width of 360 CSS pixels the page does not scroll sideways: the text area and the result are full width, and the diagnostics table sits inside an element with id `diagnostics` that has `overflow-x: auto`. |
| FR-410 | Styling is one `<style>` element in `index.html`, at most 60 lines, using the system font. No external stylesheet, font, image or script. |
| FR-411 | The verdict line is an element with id `verdict` and an attribute `data-verdict` whose value is `ready`, `blocked`, `invalid`, `failed` or `partial`. It is shown as a bordered banner above the other result lines. Each state is distinguishable by its text alone; color is an addition. |
| FR-412 | A fixture button puts the fixture into the text area pretty-printed with two-space indentation and then validates at once. A file the user chooses is put into the text area exactly as read and is never reformatted, because reformatting would hide duplicate member names. |
| FR-413 | If a fixture cannot be fetched, `result` shows `Could not load <path>` and nothing throws. |
| FR-414 | A diagnostic whose path is `""` shows `(whole document)` in the path column. After a successful copy the copy button reads `Copied` for about two seconds. |

`playground/view-model.mjs` exports the pure function `toViewModel(report)`, which returns `{ verdict, verdictKey, readiness, levelReached, summary, computedSha256, versions, rows, raw }`. `verdict` is the text of FR-406 and `verdictKey` the matching value of FR-411, in the same order: `failed`, `invalid`, `blocked`, `ready`, `partial`. `rows` is the array of `[code, class, path, message]` with a path of `""` replaced by `(whole document)`. The function has no DOM access and is what the module's tests exercise. `playground/main.mjs` is the only file that touches the DOM. The tests also check that `index.html` contains each id named above, the viewport element and exactly one `<style>` element.

## 11. Non-goals

- No semantic judgment about whether a kind or identity choice is right for the source.
- No repair or completion of a contract.
- No instance data: no locator is evaluated and no artifact digest is verified against bytes.
- No comparison between two contracts. A supplied target contract is read only for its `contractId`, its digest and its entities (§7.1); it is not validated.
- No rule that is not in §5.

## 12. Execution profiles

Readiness is `ready` when a valid contract satisfies every row of its profile (§3.4). The X rules of §5.3 are the complete test of these tables.

### 12.1 `nsc-exec/1`

| Capability | `nsc-exec/1` supports | A valid contract fails it when | Requirement |
| --- | --- | --- | --- |
| Artifact binding | Each collection has a bound artifact (§8.1) | A collection names no artifact and the source lists none | FR-204 |
| Artifact format | JSON documents and delimited text | A bound artifact states another media type | FR-207 |
| Delimited layout | Exactly one header row; an absent `dialect` or `headerRows` means one | `headerRows` is stated and is not 1 | FR-205 |
| Locators | `jsonpath` in the NSC profile, `json-pointer`, `rows`, `property`, `column` | A locator is a placeholder, or uses `sql-column` | FR-201, FR-203 |
| References | The target has `direct` identity | The target's identity is not `direct` | FR-202 |
| Normalization | All 17 operations, in order, element-wise over lists | An operation receives a value it is statically known not to accept | FR-206 |
| Version 1.1 capabilities | None of `parent`, `contributes`, `locators`, `same-location`, `match`, or a reference to another contract | A 1.1 contract uses one | FR-209 |

### 12.2 `nsc-exec/2`

Everything `nsc-exec/1` supports, with references widened, and:

| Capability | `nsc-exec/2` supports | A valid contract fails it when | Requirement |
| --- | --- | --- | --- |
| Parts | Collections with `parent` (§13.7, I-17) | never | none |
| Contributions | `contributes` and `locators` (I-18) | never | none |
| References by value | To `direct`; to `observation` with one component (I-21); to `composite` or `observation` with `match` (I-23) | The target's identity is `provisional`, or `composite` or multi-component `observation` without `match` | FR-202 |
| References by location | `same-location` to `provisional` (I-20) | never; FR-126 makes it valid | none |
| References to another contract | The pinned target contract is supplied (I-22) | No supplied contract has the pinned `contractId` | FR-208 |

**Media types.** A media type is JSON when it matches `application/json` or `application/<anything>+json`, case-insensitively. It is delimited text when it is `text/csv` or `text/tab-separated-values`, case-insensitively.

## 13. NSC semantics

These definitions belong to the NSC specification and are held here until it exists. The rules of §5 are checked against them.

### 13.1 Locator grammars and pointer resolution

**`jsonpath`** is the NSC JSONPath profile, a strict subset of RFC 9535 that selects by name, index and wildcard.

```
path       = "$" *segment
segment    = "." name / ".*" / "[" selector "]"
selector   = "*" / index / quoted
index      = "0" / ( %x31-39 *DIGIT )
name       = name-first *( name-first / DIGIT )
name-first = ALPHA / "_" / any character at or above U+0080
quoted     = "'" *( sq-char / "\'" / "\\" ) "'"
           / DQUOTE *( dq-char / "\" DQUOTE / "\\" ) DQUOTE
sq-char    = any character except "'", "\" and U+0000 to U+001F
dq-char    = any character except DQUOTE, "\" and U+0000 to U+001F
```

Not in the profile: descendant segments (`..`), filters, slices, unions, negative indices, functions.

| Accepted | Rejected |
| --- | --- |
| `$`, `$.a`, `$.fields.customfield_10042`, `$.a[*]`, `$.a[0].b`, `$['a b']`, `$["a"]`, `$.*`, `$['it\'s']`, `$.é` | `$[`, `a.b`, `$..a`, `$.a[?(@.b)]`, `$.a[1:2]`, `$.a[-1]`, `$.a[01]`, `$.a-b`, `$.`, `$.a ` (trailing space), `$[0,1]`, a quoted name containing a line feed |

**`json-pointer`** is RFC 6901. The empty string is valid and selects the record itself. The schema enforces the grammar: `/a~1b/c~0d` and `/` are accepted; `/~2`, `a` and `/a~` are rejected at Level 1.

**`rows`** selects data rows of a delimited-text artifact: `*`, or `start:` , or `start:end`, with 1-based numbers that count data rows after the header row and an inclusive end. The schema enforces the syntax. FR-108 enforces `end >= start`: `2:9` and `5:5` are accepted, `9:2` is rejected.

**`column`** is a header name. **`property`** is one member name of the record. Neither has further grammar.

**Resolving a JSON Pointer (FR-117).** `resolvePointer(doc, pointer)` returns true only when the pointer matches the RFC 6901 grammar and every reference token selects an existing member. In an object a token selects an **own** property only. In an array a token must be `0` or digits without a leading zero and less than the length; `-` never resolves. Against a contract: `""` and `/entities/0/name` resolve; `/constructor`, `/entities/length`, `/entities/0/toString`, `/__proto__`, `/entities/00`, `/entities/-` and `/entities/9999` do not.

### 13.2 Locator evaluation and compatibility

A value locator is evaluated with one record of its collection as the root. A value locator that steps through a `null` object finds its member missing, as it would through an absent one: `$.fields.assignee.accountId` on an issue whose `assignee` is `null` meets the attribute's `missing` action (D22, §13.7 I-15).

| Collection locator language | Value locator languages allowed inside it |
| --- | --- |
| `jsonpath`, `json-pointer` | `jsonpath`, `json-pointer`, `property` |
| `rows` | `column`, `sql-column` |
| any, for a collection with `parent` | `json-pointer` |

An attribute's effective locator (§8.1) must be allowed inside **every** collection that it is contributed by. A predicate's locators are value locators of the collection that holds the predicate.

Inside a collection with `parent`, the record is one part, a single value (§13.7, I-17). The pointer `""` selects it; any other pointer finds its member missing. The collection's own locator is a value locator of its parent: it is evaluated with each match of the parent as the root, and must use a language allowed inside the parent.

### 13.3 Normalization operations and static analysis

| Operation | Accepts | Yields |
| --- | --- | --- |
| `trim`, `uppercase`, `lowercase`, `replace`, `regex-extract` | string | string |
| `split` | string | list of strings: depth + 1 |
| `join` | list of strings | string: depth - 1, never below 0 |
| `flatten` | list of lists | list: depth - 1, never below 1 |
| `unique`, `sort` | list | list: depth at least 1 |
| `parse-integer`, `parse-decimal`, `parse-date`, `parse-datetime` | string | `integer`, `decimal`, `date`, `datetime` |
| `adf-to-text` | object | string |
| `lookup` | any | type becomes unknown |
| `coalesce` | any | unchanged |

A scalar operation applied to a list applies to each element. `parse-date` and `parse-datetime` yield a value in the lexical form of §13.8.

**How `split` and `regex-extract` run (D24).** `split` is ECMAScript `String.prototype.split` with the separator taken as a literal string. It keeps empty elements: `"a||b"` split on `|` gives `"a"`, `""` and `"b"`. `regex-extract` runs `new RegExp(pattern, "u")` once against the string. When the pattern has a capture group, the result is the first group's text, or the empty string when that group took no part in the match. When it has none, the result is the whole first match. When nothing matches, the result is the empty string, and what happens to it is said under Empty elements.

**Empty elements (D25).** After the last operation, the attribute's `emptyString` absence action applies to each element of a final list that is the empty string. `preserve` keeps the empty string. `error` makes the match `rejected`, as for an empty source value (D38, §13.4, I-24). Every other action leaves that position a **hole**: no value, and for a reference no key and no link. A hole is neither absent nor unresolved (D41). Positions are not renumbered: in `"QA76.9 - Data structures||TJ211"` split on `|`, `TJ211` keeps position 2. For a collection with `parent`, an empty element is not a part (I-17).

**Holes (D40, D41).** A hole is not a value, and it is not an entry of the stated outcome. The stated outcome (I-5) holds the values that remain, in order, each with its lineage, so a hole shows only as the position the values skip. In the example above the outcome holds two values, at positions 0 and 2. Two stated outcomes that differ only in their holes are equal (I-7), because I-7 compares values. Nor is a hole a value of a reference (D41): where a processor counts a reference's values as resolved, unresolved or absent, a hole is none of these and gives no row in any of them. A processor MAY report, for each attribute, the number of its holes, each with its observation's location and its position.

**Lineage (D26).** An operation may carry an `id` and a `version`. For every final value a processor MUST keep its lineage: for each operation in order, its `id` and `version` when it has them, and for each operation that produced a list, the position of the element the value descends from. Positions start at 0 and count empty elements. Lineage is kept whether or not any other member refers to an operation, and the source value stays recoverable (I-4). FR-129 keeps the ids of one sequence distinct.

**Contract defaults (D37).** `normalization.defaultStringOperations` run on an attribute's located value before the attribute's own `normalization`, as if they were its first operations, and they come first in its lineage. They run only when the located value is a string or a list whose elements are all strings; on any other value they are skipped. They apply to every attribute that has a `source`, whether or not it has operations of its own, and to no collection's `normalization`. Inside a part, an attribute's value is located in the part (§13.2, I-17), so the defaults run on it there. A default `trim` therefore makes the part `" Lee"` into `"Lee"`, but on the whole value `"Kai/ Lee"` it trims only the two ends. This closes N7. The validator's analysis (FR-206, FR-304) still covers only an attribute's own operations, as in v0.3.3.

**Collections with `parent`.** FR-206 also analyzes a collection's `normalization`, as for an attribute of kind `string` with `max` `*`, starting from the collection locator's language. FR-304 does not apply to a collection.

`analyzeSequence(ops, kind, max, start)` walks the operations in order over an abstract value `{ type, min, exact }`: `type` is a type name or `null` for unknown; `min` is a lower bound on list depth (0 single value, 1 list, 2 list of lists); `exact` is true when the depth is known to equal `min`. It never infers more than an operation establishes.

| Attribute locator language | Starting value |
| --- | --- |
| `column` | `{ type: "string", min: 0, exact: true }` |
| any other | `{ type: null, min: 0, exact: false }` |

The attribute locator language is the language of the attribute's effective locator (§8.1). When the collections that contribute the attribute give effective locators of different languages, the sequence is analyzed once from each distinct starting value, taking the collections in contract order. FR-206 is reported for the first analysis that yields a blocker; when none does, FR-304 is reported for the first that yields an advisory. Either is reported once for the attribute.

**Blocker (FR-206).** Stop at the first operation for which any of these holds, and return `{ blocker: { index, reason }, advisory: null }`:

- it accepts a string (the five string operations, the four parse operations, `split`) or strings (`join`) and `type` is known and is not `string`;
- it is `adf-to-text` and `type` is known and is not `object`;
- it is `join`, `unique` or `sort` and `exact` is true and `min` is 0;
- it is `flatten` and `exact` is true and `min` is below 2.

An unknown type or an inexact depth never raises a blocker.

**Advisory (FR-304).** When no blocker was found, return `{ blocker: null, advisory }` where `advisory` is a reason string in the first of these cases that holds, else `null`:

1. the final `min` is 2 or more;
2. the final `min` is 1 or more and `max` is 1;
3. the final `type` is `integer`, `decimal`, `date` or `datetime` and differs from `kind`;
4. the final `type` is `string` and `kind` is `object`.

A string result is admissible for every kind except `object`: the declared kind says how the string is read. The analysis runs only for attributes that have at least one normalization operation.

Vectors for T-16, as operations, kind, max, source, result:

| Operations | Kind | Max | Source | Result |
| --- | --- | --- | --- | --- |
| `split`, `join` | string | 1 | JSON | none |
| `split` | string | 1 | JSON | FR-304 |
| `split` | string | `*` | JSON | none |
| `trim`, `parse-integer` | integer | 1 | JSON | none |
| `parse-integer`, `trim` | integer | 1 | JSON | FR-206 at index 1 |
| `parse-integer`, `join` | string | 1 | JSON | FR-206 at index 1 |
| `parse-date` | datetime | 1 | JSON | FR-304 |
| `split`, `split`, `flatten` | string | `*` | JSON | none |
| `split`, `split`, `split` | string | `*` | JSON | FR-304 |
| `split`, `flatten` | string | `*` | JSON | none |
| `trim` | integer | 1 | JSON | none |
| `trim` | object | 1 | JSON | FR-304 |
| `join`, `join` | string | 1 | JSON | none |
| `split`, `flatten` | string | `*` | column | FR-206 at index 1 |
| `join` | string | 1 | column | FR-206 at index 0 |
| `sort` | string | `*` | column | FR-206 at index 0 |
| `adf-to-text` | string | 1 | column | FR-206 at index 0 |
| `split`, `unique`, `join` | string | 1 | column | none |

### 13.4 Cardinality and absence

Cardinality constrains the final normalized values of an accepted observation. The absence policy says how each kind of absent input (`missing`, `null`, `emptyString`, `emptyArray`) is classified before that. A lenient action on a mandatory attribute is coherent, which is why FR-302 and FR-303 are advisories. The lenient actions are `no-observation`, `no-value` and `normalize-to-null`.

The absence policy applies again, element by element, to the empty strings in a final list (§13.3, D25).

The action `error` classifies the match `rejected` (D38). That holds when it applies to an absent source value and when it applies to an empty element of a final list. I-24 says what a processor keeps for the rejection.

A component of `direct` or `composite` identity whose absence action is lenient leaves the match with no key. Its 1..1 cardinality then fails and the match is classified `rejected`. That is how a contract quarantines a record with no key, and it is what `NSC-A03` reports (D33).

### 13.5 Enumerated values by kind

| Kind | Admissible `enum` values |
| --- | --- |
| `string`, `uri`, `binary` | JSON strings |
| `date`, `time`, `datetime` | JSON strings in the lexical form of the kind (§13.8) |
| `integer` | JSON numbers with no fractional part |
| `decimal` | JSON numbers |
| `boolean` | `true`, `false` |
| `object`, `reference` | none; any `enum` is a violation |

### 13.6 Evidence

Every evidence statistic describes source values before normalization. `sampleSize` counts records examined. `occurrences` counts those in which the attribute's member was present. `observedValueCount` counts source values seen: an array of three strings in one record is 1 occurrence and 3 values. `typeDistribution` counts the observed values by primitive type and sums to `observedValueCount`.

### 13.7 Identity

*Added 2026-12-02 by decision D20. Amended 2026-12-08 by decision D21, 2026-12-09 by decisions D22 and D23, and
2026-12-22 by decisions D26 to D32 (I-17 to I-23), which apply to version 1.1 members, and 2026-12-23 by decisions D38 and D39 (I-24), and 2026-12-24 by decisions D42 (I-24) and D43 (I-22).*

An NSC identifier names a **record**. It does not name the thing the record is about. The NSC is about data. Whether
two records concern the same real-world entity is a semantic question, and it is answered downstream in the
Semantic Data Dictionary, never in a contract.

**Terms.**

| Term | Meaning |
| --- | --- |
| Match | One node or row that a collection's locator selects in its bound artifact, or one part of a value (I-17) |
| Observation | A match classified `observation`: its attributes were located, normalized and accepted |
| Record | What an identifier names. A record has one or more observations |
| Identifier | The value the entity's identity strategy gives an observation |
| Stated outcome | What one observation states for one attribute: a sequence of values, or a statement of no value (I-5) |

An extract can show the same record more than once. A Jira search result writes the project inside every issue:
2000 issues give 2000 matches and 2000 observations of a handful of project records.

**Identity strategies.**

| Strategy | The identifier is | Two observations with equal identifiers are |
| --- | --- | --- |
| `direct` | A key the source assigned, held in one attribute | One record: repeated when they agree, in collision when they do not |
| `composite` | A key the source assigned across several attributes | One record: repeated when they agree, in collision when they do not |
| `observation` | Derived from the values of the chosen components by the recipe of I-21 | One record, by the contract's declaration. In collision when they disagree on an attribute outside the components |
| `provisional` | The collection match: its collection and its location in the artifact, written as I-21 says | Not possible: every collection match has its own identifier |

A `provisional` identifier is scoped to the collection match. Two collections of one entity that select the same
node give two provisional identifiers, one for each match.

**Scope and equality.**

| # | Statement |
| --- | --- |
| I-1 | An identifier is unique within one entity of one contract. Two observations of the same entity with equal identifiers are observations of one record, whichever collection selected them and wherever in the artifacts they lie. Equal identifiers in two different entities are unrelated. |
| I-2 | Under `direct` identity, two identifiers are equal when the final normalized values of the component are equal. Under `composite`, when every component is equal, taken in the declared order. Under `observation`, when the identifiers that I-21 derives are equal. Under `provisional`, never. |

**One record, every observation.**

| # | Statement |
| --- | --- |
| I-3 | A processor MUST retain at most one record for each identifier: exactly one, unless I-9 rejects its matches. It MUST NOT emit a second record, or mint a second identifier, for a later observation of it. Whether retained records are published is governed by I-10 and I-14. |
| I-4 | Every observation of a record MUST stay recoverable, from the processor's output or from its run report, with its location: the artifact id, the JSON Pointer of the match or its data row number, and for a part its part chain (I-17). |

**Agreement.**

| # | Statement |
| --- | --- |
| I-5 | In one observation an attribute either has *no observation* (the absence action `no-observation` applied) or has a *stated outcome*: anything else the absence policy and the normalization leave, a statement of no value included. |
| I-6 | Two observations **agree** on an attribute when at least one of them has no observation of it, or when their stated outcomes are equal. A missing statement contradicts nothing. A statement of no value contradicts a value. |
| I-7 | Stated outcomes are equal when they are of the same sort and, for values, the same sequence: the same number of values, equal pairwise in order. Values are compared after normalization and by kind: `string`, `uri`, `date`, `time`, `datetime` and `binary` as strings, code point for code point; `integer` and `decimal` by numeric value; `boolean` by value; `object` by its RFC 8785 canonical form; `reference` by I-2. |
| I-8 | A record with more than one observation is **repeated** when all its observations agree on every attribute. It is **in collision** when two of its observations disagree on at least one attribute. Identity components cannot disagree. |

**What governs a collision.** The `collisionPolicy` of the record's entity. An absent `collisionPolicy` means
`report`.

| # | Policy | The processor |
| --- | --- | --- |
| I-9 | `error` | Classifies every match of that identifier `rejected` and retains no record for it. Reports the collision at error severity, and keeps the diagnostic and the evidence (I-4, I-12) |
| | `report` | Retains one record that carries every distinct stated outcome of each attribute, each one a sequence of values or a statement of no value, and each tied to the observations that stated it. Distinct outcomes are kept as sequences, not flattened into one set of values. Reports the collision at warning severity |
| | `allow` | Does as for `report`, without the diagnostic. The counts of I-11 still show the collision |
| | Any | MUST NOT choose among conflicting outcomes. There is no first, last or most frequent winner |

A repeated record is never an error under any policy. It is counted (I-11) and nothing more is reported for it.

| # | Statement |
| --- | --- |
| I-10 | `validation.failOnIdentityCollision`, when `true`, makes a run fail when any entity whose policy is `error` has a record in collision: the run report is completed and no output is published. When `false` or absent, the run continues with those matches rejected. The policies `report` and `allow` do not themselves cause an identity-collision failure. |

**Accounting and reporting.**

| # | Statement |
| --- | --- |
| I-11 | The unit of complete accounting stays the collection match (N5). For each collection: matches = observations + transport artifacts + rejected. A run report MUST also give, for each entity: **records**; **repeated observations**, which is observations minus records; and **records in collision**. |
| I-12 | A collision diagnostic has the code `NSC-E01`. It names the entity, the identifier, the policy applied and the number of observations: the matches of that identifier accepted as observations, counted before I-9 rejects any of them under `error`. For each attribute in disagreement it lists every distinct stated outcome with the count of observations that stated it and their locations. It MAY shorten a list of locations when it gives the exact count; I-4 still holds for the full list. Records, counts and diagnostics MUST NOT depend on the order in which matches are read: distinct outcomes are listed by position of first match, by collection in contract order and then by position in the artifact. |

**Cardinality.**

| # | Statement |
| --- | --- |
| I-13 | Cardinality constrains each accepted observation, before observations are folded into a record. Under `report` or `allow`, a folded record may retain several conflicting outcomes of an attribute even when the attribute has `max: 1`. Each outcome and its supporting observations MUST stay recoverable. A consumer MUST NOT select a winner, or discard outcomes, to satisfy that maximum. |

**References.** A `reference` resolved by value resolves when a retained record of the target entity has an identifier
equal to the one the reference's final normalized value gives under the target's recipe (I-21), or, with `match`, the
one its components give (I-23). References are resolved after collisions are disposed of. A record in collision
under `report` or `allow` is still one record, and references to it resolve. A record whose matches were rejected
under `error` does not exist, and references to it are unresolved. Nothing about the target is copied onto the
referring record.

| # | Statement |
| --- | --- |
| I-14 | The effects of a collision and of an unresolved reference are these, and only these: |

| Condition | Effect |
| --- | --- |
| A collision under `error` | The matches of that identifier are rejected (I-9). The diagnostic and the evidence are kept |
| Such a collision, with `failOnIdentityCollision: true` | The run report is completed. No output is published |
| An unresolved reference, with `failOnUnresolvedReference: true` | The run report is completed. No output is published |
| An unresolved reference, with `failOnUnresolvedReference: false` | The run continues. The unresolved key and its location are kept. No target is invented and no resolved link is emitted |

Both flags are about publication. An unresolved reference does not reject the referring observation, and no cascade
of rejections follows from either failure. Either failure condition prevents publication, and a flag that is
`false` cannot override another flag that is `true`. `failOnUnresolvedReference` is required by the schema, so it
has no meaning for "absent".

**Null matches and references with several values.** *Added 2026-12-09 by decisions D22 and D23.*

| # | Statement |
| --- | --- |
| I-15 | A collection match is a node the collection's locator selects that is not `null`. A `null` node at a collection's path selects no record, exactly as an absent member does, or a `null` higher up the path (`"fields": null`). It is not a match, an observation, a transport artifact or a rejection, and I-11 does not count it. What the referring record states is its own attribute's business: a value locator through the `null` object finds its member missing (§13.2). |
| I-16 | A `reference` with max `*` holds a sequence of keys. Each value resolves on its own, by the References paragraph above. A value that does not resolve keeps its key and its position in the sequence; the values that resolve are linked. I-14 applies value by value: with `failOnUnresolvedReference: true` any unresolved value stops publication, and with `false` the run continues and only that value has no link. The sequence keeps the order and the repeats the source stated (I-7). |

**Version 1.1.** *Added 2026-12-22 by decisions D26 to D32.*

| # | Statement |
| --- | --- |
| I-17 | **Parts (D27).** A collection with `parent` takes its matches from the parts of a value. Its locator is evaluated with each match of the parent as the root, for every parent match that the parent's record classification does not class as a transport artifact, whether or not that match is later rejected. A missing, `null`, empty-string or empty-array result gives no parts. Otherwise the collection's `normalization` runs on it (§13.3), and each final scalar that is not the empty string is one match of the collection: a **part**. An empty element is not a match, an observation or a rejection, and I-11 does not count it. A part's location is its root match's location, then the part chains of the parts it descends from, then its own part chain: the positions of §13.3, Lineage. Inside a part the record is the part's value (§13.2). Parts are matches like any other: they are classified, observed, folded (I-1 to I-9) and counted (I-11). |
| I-18 | **Contributions (D28, request R4).** For a match of a collection with `contributes`, an attribute the list does not name has *no observation* (I-5): nothing is located for it. An attribute named in the collection's `locators` is located with that locator in that collection. Observations from several collections fold by identifier (I-1), and an attribute one collection does not contribute contradicts nothing (I-6). Each observation stays traceable to its collection (I-4). |
| I-19 | **Assurance (D28).** `identity.assurance` states what an identifier is: `source-key`, a key the source assigned, or `designation`, a name or label the source uses. `direct` and `composite` identity are `source-key` whether or not they say so. `observation` identity states its assurance; when it does not, a consumer MUST NOT take it as `source-key`. `provisional` identity is a location and states none. Folding never raises assurance: a record of an entity whose identifiers are designations stays a designation, whichever collections contributed to it. Equal designations make one record of the contract (I-1); they establish nothing about real-world identity. |
| I-20 | **Same-location references (D29).** A `reference` with `resolution: same-location` takes no value from the source. For an observation of the owner, its value is the identifier of the match, in the one target collection that FR-126 aligns with the owner's root collection, at the owner's root location. It resolves when that match is part of a retained record; otherwise it is unresolved and keeps that location as its key (I-14). Its value is a stated outcome like any other (I-5 to I-7): when two observations of one record name different targets, they disagree, and the record is in collision under its entity's policy. In NSC's fixture `eg.roster.json` (§9.1), with the data of Evidence Graph's Appendix B, item `AB` is observed in rows 0 and 1, whose duties differ, so `AB` is in collision on its duty reference `att:item/duty`. Evidence Graph's restored Appendix B gives `item` no duty reference, and there `AB` is repeated. |
| I-21 | **The identity recipe (N1, D32).** The string of a component value is the value itself, code point for code point, with no trimming and no change of case, for kinds `string`, `uri`, `date`, `time`, `datetime` and `binary`; the number as RFC 8785 writes it, for `integer` and `decimal`; `true` or `false`, for `boolean`. Each component MUST yield exactly one value in an observation; a match whose component yields none, or several, has no identifier and is classified `rejected`. The identifier is then: under `direct`, its component's string; under `composite`, the component strings in declared order, written out as their RFC 8785 array; under `observation` with `algorithm: concatenate`, the component strings in declared order joined by `separator` (the empty string when absent), so one component gives its own string; under `observation` with `algorithm: sha256`, the lowercase hexadecimal SHA-256 of the UTF-8 bytes of the RFC 8785 array of the component strings in declared order; under `provisional`, the RFC 8785 array of the collection id, the artifact id, the match's JSON Pointer or its data row number written as a decimal string, and the positions of its part chain. `concatenate` with several components can make two different sequences equal; `sha256` cannot. A reference resolved by value to an `observation` target with one component applies the target's recipe to each of its values (I-16). |
| I-22 | **References to another contract (D30, D43).** A `reference` whose `targetEntity` names another contract resolves against the records that contract's run retains, by the target entity's recipe. The pin is the target's `contractId` and its digest (§6.5, the validator's `computedSha256`), not the bytes of its file. The content pin of an accepted target Semantic Data Dictionary is separate, and it belongs to that service. A processor that cannot obtain the pinned contract, or obtains one with another digest, links nothing: every value is unresolved (I-14). Several contracts may share a `contractId` (D43). A processor MUST select the target contract by the pair (`contractId`, `computedSha256`), then the named entity, independently of target-supply order; it MUST NOT substitute another contract sharing that id. The consuming workflow is responsible for retaining or otherwise making available the pinned contract revisions needed for execution and replay. Regenerating a target does not automatically repin existing references. A cross-contract reference links records of two contracts; it never states that they are about the same thing. |
| I-23 | **Component matching (D31).** A `reference` with `match` takes one value per observation: the sequence of the matched attributes' final normalized values, in the target's component order, each normalized by its own attribute. It resolves when a retained target record has an identifier equal to it, compared component by component (I-2), or, for an `observation` target, equal to the identifier I-21 derives from that sequence. When any matched attribute has no value, the reference is a statement of no value: absent, never unresolved, and never a partial match. |
| I-24 | **Rejected matches (D38, D39, D42).** A match is `rejected` when an identity component yields no value or several (I-21), when the absence action `error` applies to it (§13.4), or when its identifier is in collision under `error` (I-9). A rejected match is not an observation. It states no outcomes (I-5), contributes to no record, and its references are not resolved. A reference to its identifier resolves only if a retained record has that identifier (References, above). For each rejected match a processor MUST keep its collection, its location (I-4), and every reason that applies to it, each with the attribute or the identifier it concerns, attributes in contract order. It MAY keep the located source values beside them as evidence; they are not stated outcomes. Anything else a processor keeps for a rejected match, such as the digest of the artifact it was read from, the original values of its attributes and the reference evidence they carried, is the processor's evidence output, not NSC's semantics (D42). A consumer may require it of its processor; NSC permits it and requires none of it. I-11 counts the match once, whatever its reasons. |

**Codes.** A finding made while running a contract against data is not a validator finding and is not part of a
ValidationReport. Such findings take codes in the execution class `E`. `NSC-E01` is an identity collision (I-12).

**Consequences.**

- A `reference` links a record to a record through a source-assigned key. It asserts nothing about entities.
- Records fold on the source's key and on nothing else. Two records with different keys are two records however
  alike they are; whether they are the same thing is for the Semantic Data Dictionary.
- The NSC never says which of two conflicting values is right. It says that both were stated, and where.
- `provisional` identifiers do not survive a new extract, which is what NSC-A05 reports. They never repeat and never
  collide.
- A `designation` identifier names a record by what the source calls something. Two records with equal designations
  are one record of the contract; whether two names name one thing is for the Semantic Data Dictionary (I-19).
- A producer facing a source with no key defaults to `provisional`. The result is valid and ready, and a user who
  knows more upgrades it to `observation`, `direct` or `composite`.

**Gate G4.** Closed by D32 on 2026-12-22: I-21 is the derivation recipe (N1). N2 and N3 were settled by D20 and D21.

### 13.8 Temporal kinds

Decided by the architect on 2026-12-09 (request R5 of the Semantic Data Dictionary). A value of kind `date`, `time` or `datetime` is a JSON string in the lexical form below. Every value in the form is in the lexical space of the XSD datatype the kind binds to, so a consumer may type it so without conversion.

| Kind | Lexical form | Example | Binds to |
| --- | --- | --- | --- |
| `date` | `YYYY-MM-DD` | `2024-01-15` | `xsd:date` |
| `time` | `hh:mm:ss`, an optional fraction, then an offset | `10:30:00Z`, `23:59:59.5+05:30` | `xsd:time` |
| `datetime` | A `date`, then `T`, then a `time` | `2024-01-15T10:30:00.123-08:00` | `xsd:dateTime` |

In full:

- Digits are ASCII `0` to `9`. `T` and `Z` are upper case. There is no white space anywhere.
- `YYYY` is four digits from `0001` to `9999`. `MM` is `01` to `12`. `DD` is `01` to the last day of that month, with February 29 only in a leap year of the proleptic Gregorian calendar: a year divisible by 4, except a year divisible by 100 that is not divisible by 400.
- `hh` is `00` to `23`, `mm` is `00` to `59` and `ss` is `00` to `59`. There is no leap second and no `24:00:00`.
- A fraction is `.` followed by one or more digits.
- The offset is `Z`, or `+` or `-` followed by `hh:mm`, where `hh` is `00` to `14`, `mm` is `00` to `59`, and `mm` is `00` when `hh` is `14`. A `time` and a `datetime` MUST have one. A `date` has none.

Before the range checks, the shapes are `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` for `date`, `^[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]+)?(Z|[+-][0-9]{2}:[0-9]{2})$` for `time`, and the two joined by `T` for `datetime`.

Vectors for T-20:

| Kind | In the form | Not in the form |
| --- | --- | --- |
| `date` | `2024-01-15`, `2024-02-29`, `2000-02-29`, `0001-01-01`, `9999-12-31` | `2023-02-29`, `1900-02-29`, `2024-04-31`, `2024-13-01`, `2024-00-10`, `2024-01-00`, `0000-01-01`, `2024-1-15`, `20240115`, `2024-01-15Z`, `2024-01-15+01:00`, `2024-01-15T00:00:00Z`, ` 2024-01-15`, `２０２４-01-15` (full-width digits) |
| `time` | `10:30:00Z`, `00:00:00-05:00`, `23:59:59.999+01:00`, `12:00:00+14:00`, `12:00:00-13:59` | `10:30:00`, `10:30Z`, `24:00:00Z`, `10:60:00Z`, `10:30:60Z`, `10:30:00+0100`, `10:30:00+14:30`, `10:30:00+15:00`, `10:30:00.Z`, `10:30:00z` |
| `datetime` | `2024-01-15T10:30:00Z`, `2024-01-15T10:30:00.123+05:30`, `2024-02-29T23:59:59-08:00` | `2024-01-15T10:30:00`, `2024-01-15t10:30:00Z`, `2024-01-15 10:30:00Z`, `2024-01-15T10:30Z`, `2024-01-15T10:30:00+0000`, `2024-02-30T00:00:00Z`, `2024-01-15T24:00:00Z` |

`2024-01-15T10:30:00.000+0000`, the form Jira writes, is not a `datetime`: its offset has no colon. A contract states such a source value as a `string` unless its normalization yields this form.

What this guarantees, and to whom:

- The validator checks the `enum` values of these kinds (FR-114). It reads no instance data.
- A processor never emits a value of these kinds in another form. What it does with a source value that cannot be put in this form is not settled here.
- Values of these kinds compare as strings (§13.7, I-7). One instant written with two offsets is two outcomes; a contract that needs one form normalizes to it.

### 13.9 Contract scope

Decided by the architect on 2026-12-07 (request R6 of the Semantic Data Dictionary). No member is added.

- `contractId` identifies one source. A producer keeps it the same for every extract of that source, and uses a different one for a different source.
- Every id in a contract is unique within that contract only (FR-101). A consumer that holds several contracts scopes ids by `contractId`: two contracts may both hold `att:#/Team%20ID`.

### 13.10 Entity source identity and type hierarchy

**Frozen with draft.4 on 2026-12-24** (SDD requests R7 and R4, accepted for draft.4 on 2026-12-07; `restates` added on 2026-12-23 after SDD's consumer review, D36).

- `entity.source.sourceId` is the entity's own identifier in its source system, the counterpart of `attribute.source.sourceId`. A Jira object type's external id goes there. `entity.source.sourceType` is the source's name for the kind of thing it is.
- `entity.supertypes` lists entities of this contract that the source declares this entity a subtype of. FR-130 keeps the hierarchy well formed.
- `attribute.restates` names the attribute of an ancestor that an attribute restates. Attributes are not inherited: a subtype that has an attribute the source declares on a supertype holds its own attribute for it, under its own id, and names the supertype's attribute in `restates`. FR-131 checks that it names an attribute of an ancestor. A consumer that flags inherited attributes reads `restates`, so it needs no source ids to do so.
- None of these members changes identity, folding or references. A subtype's records are not records of its supertype. A consumer may show the hierarchy and use it, with `restates`, to flag inherited attributes.
