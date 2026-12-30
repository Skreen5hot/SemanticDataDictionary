# NSC Validator Specification (NSC-VAL) v0.3

Dec 1, 2026 · @Aaron Damiano

**Status:** Ratified for build on 2026-12-02; full ratification awaits gates G4 to G7 (section 10). The text the build is gated against is the Markdown build edition v0.3.1, which renumbers the annexes as sections 12 and 13, gives every rule a requirement id, and adds a command line and a playground. It changes no rule, verdict, report member or schema member. This document remains the record of reviews and decisions. **Supersedes:** v0.2. **Governs:** Normalized Source Contract (NSC) contract version 1.0, schema `1.0-draft.3`. **Pipeline position:** between any NSC producer and any NSC consumer.

v0.3 keeps the v0.2 architecture, the four diagnostic families, the levels, the API and the module plan. It closes the five blockers of the second review and corrects the defects that review reproduced. Annex C records how each finding was handled.

| Area | v0.2 | v0.3 |
| --- | --- | --- |
| Schema | `1.0-draft.2`; contradicted the JSON Pointer grammar | `1.0-draft.3`, reconciled with this catalogue (section 11.3) |
| Readiness | The absence of three named problems | Conformance to a capability table for `nsc-exec/1` (Annex A); seven blockers |
| Instruction coverage | Attribute normalization and attribute locators | Every executable instruction in the contract, by a stated matrix (section 5.6) |
| Internal fault | Reported as an invalid contract | `assessment: "failed"`: validity was not established |
| Semantics | Defined inside the validator sections | Separated into Annex B, held in trust for the NSC specification |
| Totality | Options could throw; arrays could run caller code | Options never invoked; arrays admitted as strictly as objects; validation runs on a private copy |
| Diagnostics | Could repeat a code at one path | At most one diagnostic per code and path, with a stated unit of emission per rule |
| Catalogue | 28 codes | 33 codes: R21 and X04 to X07 added; R08 and R12 narrowed as checks moved into the schema |
| Tests | 141 assertions, 18 groups run | 189 assertions, 19 of 21 groups run; goldens immutable; nonzero exit on failure |

## 1. Purpose and scope

The NSC Validator establishes the integrity of a contract. It does not establish the truth of the contract's contents, the completeness of its knowledge, or the success of its execution. It is also not the authority on what a contract means.

It determines whether a document conforms to the structural and internal-consistency requirements of one stated version of the Normalized Source Contract. Passing means the contract's assertions are admissible under the governing schema and this rule catalogue. It does not mean they are true of the source.

### 1.1 Three guarantees

| Guarantee | Question | Established by | Reported as |
| --- | --- | --- | --- |
| Contract validity | Is the contract well formed and internally coherent? | Levels 0 to 2, families S and R | `valid` |
| Static execution readiness | Does it satisfy the capabilities of a named execution profile? | Level 2, family X, against Annex A | `readiness.status` |
| Empirical correctness | Do real source records satisfy what the contract asserts? | Level 3, deferred | Not in this version |

A valid contract is not necessarily ready. A ready contract is not necessarily correct. The validator MUST NOT treat incomplete knowledge as invalid knowledge unless the incompleteness breaks an explicit NSC requirement.

### 1.2 Six conditions the validator keeps apart

| Condition | Meaning | Where it shows |
| --- | --- | --- |
| Invalid | The contract violates a normative requirement. | S and R diagnostics; `valid: false` |
| Incomplete | Necessary information is unresolved. | X diagnostics; `readiness: blocked` |
| Unsupported | The execution profile lacks a capability the contract needs. | X diagnostics; `readiness: blocked` |
| Unverified | An assertion has not been tested against reality. | A diagnostics |
| Incorrect | Evidence shows an assertion is false. | Level 3 only |
| Indeterminate | The validator failed and established nothing about the contract. | NSC-S99; `assessment: "failed"` |

An indeterminate result denies admission exactly as an invalid one does, because `valid` is false. It is not a finding against the contract, which may be perfectly valid.

### 1.3 Scope

The validator is a pure, deterministic, read-only component. It does not generate, modify, repair, complete or reinterpret a contract. It reads no instance data and needs no external infrastructure. Its only output is a versioned, machine-readable report from which each consumer decides admission.

| Consumer | Requires |
| --- | --- |
| Semantic Data Dictionary service | `assessment: completed`, `valid: true`, `levelReached: 2`. Unresolved contracts are admitted. |
| RML execution step | The same, plus `readiness.status: "ready"`. |

### 1.4 Which document owns what

| Document | Owns | State |
| --- | --- | --- |
| NSC Specification | The meaning of the contract: identity, cardinality, absence, locators, normalization, evidence, accounting, references | Does not exist yet. Its content is held in Annex B |
| NSC JSON Schema | Machine-readable structure | `1.0-draft.3`, proposed with this version |
| Execution profile | What an executor supports | `nsc-exec/1`, defined in Annex A |
| NSC Validator Specification (this document) | How conformance is assessed and reported | v0.3 |

The validator references requirements the first three own. Annexes A and B sit in this document only until their owners exist, and are written so they can be lifted out unchanged.

## 2. Governing principles

**P1. Edge-canonical.** The validator runs unmodified in a browser and in Node.js. It makes no network requests and needs no server, database or background worker.

**P2. Pure and deterministic.** For one validator build, the report is a pure function of the input and the effective options. Section 6.4 states which guarantees hold across builds and implementations.

**P3. Total.** For any JavaScript value passed as input or as options, `validate` returns a report and does not throw. Three mechanisms make this hold:

- Options are read only as own data properties; an accessor is never invoked, and options that cannot be inspected are ignored in favor of the defaults.
- Input is admitted under section 4, which reads members through their descriptors, never invokes an accessor, and reads each member once.
- The whole of `validate` runs inside one guard. Any exception, including one thrown by a hostile object such as a `Proxy` while it is being inspected, yields an NSC-S99 report with `assessment: "failed"`.

Resource exhaustion by the runtime is outside the guarantee; the nesting limit of section 4 bounds stack use.

**P4. Read-only.** Admission takes a private copy of the input. Every later step reads only the copy, so the caller's value is never modified and is never read twice.

**P5. Classification follows conformance.** Whether a finding is an error, a readiness blocker or an advisory is decided by the NSC requirements and the execution profile alone. It never depends on how a contract was produced. Two obligations sit with their owners:

- *Producer obligation.* A contract generated by a pipeline service, with every default accepted, MUST be valid and MUST be ready for the profile the pipeline executes. A producer that cannot meet this for some source has a defect or an unsupported source; the validator does not relax a rule for it.
- *Workflow obligation.* Unresolved information MUST have a defined path through the pipeline with no silent data loss and no unsupported assertion. Readiness blockers and advisories are that path.

**P6. Every diagnostic is addressable.** Each diagnostic names one rule code and one RFC 6901 JSON Pointer into the contract, and no two diagnostics of families R, X or A share both.

**P7. The rule catalogue is closed.** A conforming validator implements exactly the rules of the version it claims. Adding or removing a rule, or moving one between families, is a version change. There is no option to disable a rule.

**P8. The validator makes no assertions of its own.** It assesses what the producer or the user asserted. It adds nothing to a contract and infers nothing about the source.

**P9. The validator does not define the contract's meaning.** It checks a contract against semantics owned by the NSC specification, the schema and the execution profile. Where one of those is silent, the gap is recorded as a dependency (section 11.2); it is not closed by a validator rule.

## 3. Validation levels and schema binding

### 3.1 Levels

A level runs only when every earlier level produced no error.

| Level | Name | Question | Mechanism | Status |
| --- | --- | --- | --- | --- |
| 0 | Admission | Is the input an admissible JSON object? | Section 4 | v0.3 |
| 1 | Structural | Does it match the bound NSC JSON Schema? | JSON Schema Draft 2020-12 | v0.3 |
| 2 | Referential | Is it coherent, and does it meet the execution profile? | Families R, X and A | v0.3 |
| 3 | Empirical | Does a run over real records account for every record? | Accounting report from execution | Deferred |

All diagnostics of the level that failed are reported, not only the first.

### 3.2 The schema is bound to the build

A validator build validates against exactly one NSC JSON Schema, compiled into it. The caller cannot supply a schema. Every report carries `schemaVersion` and `schemaSha256`.

`schemaSha256` is the SHA-256 of the RFC 8785 canonical form of the schema document.

| Schema | Digest | Bound by |
| --- | --- | --- |
| `1.0-draft.2` | `aa2f1494469870f3cda727eabf5d7b9535e788388d3715c4894f889b804309b6` | NSC-VAL v0.2 |
| `1.0-draft.3` | `59ff1b52a884a9f35e9b2e0bd73981f8ee079c5fea2cb05c3a74daad3d25663b` | NSC-VAL v0.3 |

The production build compiles the schema ahead of time into a standalone function, so no schema engine ships with it. The compiled function is recorded by digest in the build provenance.

### 3.3 Version identifiers

| Identifier | Example | Names | Changes when |
| --- | --- | --- | --- |
| `contractVersion` | `1.0` | The contract format a document claims. Written in the contract. | The NSC format changes. |
| `schemaVersion` | `1.0-draft.3` | The exact schema text that defines that format. Written in the report. | Any edit to the schema text. |
| `validator` | `nsc-val/0.3` | This specification's version, and so the rule catalogue. Written in the report. | Any change to rules, report shape or definitions here. |
| `build` | `nsc-validator-prototype/0.3.0` | One implementation at one release. Written in the report. | Any change to the implementation, including a dependency. |

While the schema is in draft, several `schemaVersion` values describe `contractVersion` 1.0. Once it is ratified, `1.0` names one frozen schema text and one digest.

**Reproducibility.** A verdict is reproducible from (`validator`, `schemaSha256`, effective `options`, contract digest). A byte-identical report additionally needs the same `build`. A consumer that stores a result SHOULD store the whole report, which carries all five.

## 4. Input admission (Level 0)

Admission fixes the value domain every later step relies on, including the canonical hash, and produces the private copy those steps read. An input that fails admission yields exactly one NSC-S00 diagnostic at path `""`, `levelReached: 0` and `valid: false`.

### 4.1 Bytes and text

| Input | Handling |
| --- | --- |
| `ArrayBuffer` or typed-array view | Decoded once as UTF-8. Any malformed sequence is rejected. One leading byte-order mark is ignored. |
| String | Taken as JSON text. One leading U+FEFF is ignored. |

The text is parsed by a strict RFC 8259 parser owned by the validator, not by the platform's `JSON.parse`, which silently keeps the last of two identically named members. The parser rejects:

- any deviation from the RFC 8259 grammar, including content after the top-level value;
- duplicate member names within one object;
- a string or member name holding an unpaired UTF-16 surrogate, literal or escaped;
- a number outside the IEEE 754 double range, or an inexact integer (section 4.4);
- nesting deeper than 128 levels.

### 4.2 Parsed values

A caller may pass an already-parsed value. It is admitted only if it is exactly what the strict parser could have produced, and the same rules apply to arrays as to objects.

| Value | Admitted when |
| --- | --- |
| `null`, boolean | Always |
| Number | Finite, and exact if integral (section 4.4) |
| String | Well formed: no unpaired surrogate |
| Array | Its prototype is `Array.prototype`; its own keys are exactly the indices `0` to `length - 1` and `length`; every element is an own, enumerable data property |
| Object | Its prototype is `Object.prototype` or `null`; every own key is a string; every member is an own, enumerable data property |

Rejected: `undefined`, `NaN`, infinities, `BigInt`, symbols, functions, dates, maps, sets, typed arrays as members, class instances, array subclasses, arrays with extra members, sparse arrays, accessor or non-enumerable members, symbol keys, circular references, and nesting deeper than 128 levels.

Members are inspected through their property descriptors. An accessor is rejected without being called.

### 4.3 Limits of the object path

Three kinds of value cannot be handled as cleanly as text, and callers that need the strongest guarantee SHOULD pass text or bytes.

- **Proxies** cannot be detected. Inspecting one runs its traps. Each member is read once and copied, so a proxy cannot make two reads disagree; a trap that throws yields NSC-S99.
- **Cross-realm values**, such as an array from another frame, have a different `Array.prototype` or `Object.prototype` and are rejected as not plain.
- **Shared memory.** A view over a `SharedArrayBuffer` is decoded once; a concurrent writer can affect what that one decode sees.

### 4.4 Numbers

Numbers are IEEE 754 doubles, as RFC 8785 requires. A number with an integral value outside the range -(2^53 - 1) to 2^53 - 1 is rejected, in text and in parsed values alike, because two different integer literals beyond that range can denote the same double. This applies to every number in a contract: counts, cardinalities, bounds and enumerated values. A contract that needs a larger integer carries it as a string.

### 4.5 Top-level value

The admitted value MUST be a JSON object. An array, scalar or `null` is rejected with NSC-S00.

## 5. Rule catalogue

The catalogue has 33 codes in four families. The family of a code fixes its class.

| Family | Class | Count | Effect on the report |
| --- | --- | --- | --- |
| S | validity, or fault for S99 | 3 | `valid: false` |
| R | validity | 16 | `valid: false` |
| X | readiness | 7 | `readiness.status: "blocked"`; `valid` unaffected |
| A | advisory | 7 | None on either verdict |

Every rule states its **unit of emission**: the thing it is reported once for, and the path it is reported at. Two conforming implementations therefore produce the same number of diagnostics, and no two diagnostics of families R, X or A share a code and a path. A retired code is never reused (section 5.5).

### 5.1 Structural (S)

| Code | Level | Rule | Emitted |
| --- | --- | --- | --- |
| NSC-S00 | 0 | The input MUST be admissible under section 4. | Once, at `""` |
| NSC-S01 | 1 | The contract MUST validate against the bound NSC JSON Schema. | Per schema violation; number and wording follow the build |
| NSC-S99 | any | The validator failed. Nothing was established about the contract. | Once, alone, at `""`, with `assessment: "failed"` |

NSC-S99 means validation failed, not that the contract was shown to violate an NSC requirement.

### 5.2 Validity (R)

| Code | Rule | Emitted once per |
| --- | --- | --- |
| NSC-R01 | Every `id` MUST be unique across the contract. One namespace covers artifact, collection, entity and attribute ids. | Repeated id, at the later occurrence |
| NSC-R02 | `collections[].entity`, every `value.targetEntity` and every `constraints[].targetEntity` MUST name a defined entity. | Referring member |
| NSC-R03 | `identity.components[]`, `display.attribute` and `constraints[].attributes[]` MUST each name an attribute of the same entity. | Referring member |
| NSC-R04 | A named `collection.artifact` MUST be defined. A collection MUST name its artifact when the source has more than one. The bound artifact, named or implicit, MUST NOT state a media type that contradicts the collection locator: JSON for `rows`, or delimited text for `jsonpath` and `json-pointer`. | Collection; at `artifact` when named, else at the collection |
| NSC-R05 | `cardinality.min` MUST NOT exceed a numeric `cardinality.max`. | Attribute, at `value/cardinality` |
| NSC-R06 | Every entity MUST be the target of at least one collection. | Entity |
| NSC-R07 | An attribute or predicate locator MUST use a language allowed inside every collection that evaluates it (Annex B.2). | Locator, at `language` |
| NSC-R08 | A `jsonpath` expression MUST match the NSC JSONPath profile (Annex B.1). In a closed `rows` range the start MUST NOT exceed the end. | Locator, at `expression` |
| NSC-R09 | No identity component may be of kind `object`. Under `direct` or `composite` identity every component MUST have cardinality exactly 1..1. | Identity component |
| NSC-R11 | A constraint MUST be complete: attributes, and for `reference-integrity` a target entity. It MUST NOT repeat an attribute. Each attribute of a `reference-integrity` constraint MUST be a reference to its target. `unique-tuple` MUST NOT name a target entity. | Constraint when incomplete; `attributes` when repeated; attribute entry when not a reference; `targetEntity` when misplaced |
| NSC-R12 | Every `pattern` in a normalization operation, whether on an attribute or in the contract defaults, and in a classification predicate, MUST compile as an ECMAScript regular expression with the `u` flag. | Pattern |
| NSC-R14 | `minimum` and `maximum` apply only to `integer` and `decimal`. `minLength`, `maxLength` and `pattern` apply only to `string` and `uri`, and `pattern` MUST compile as for R12. A lower bound MUST NOT exceed its upper bound. Each `enum` value MUST be admissible for the kind (Annex B.5). | Offending constraint member; `constraints` for bound order |
| NSC-R16 | `provenance.contractSha256`, when present, MUST equal the contract digest of section 6.5. | Contract |
| NSC-R17 | Every `provenance.decisions[].target` MUST resolve inside the contract under strict RFC 6901: own members only, array indices as `0` or a digit string without leading zero, and `-` never resolving. | Decision |
| NSC-R20 | In `evidence`, `occurrences` MUST NOT exceed `sampleSize`. When `observedValueCount` and `typeDistribution` are both present, the distribution MUST sum to `observedValueCount` (Annex B.6). | `evidence`; `typeDistribution` |
| NSC-R21 | When any collection declares transport-artifact rules, `validation.accounting.classifications` MUST include `transport-artifact`. | Contract, at `classifications` |

### 5.3 Readiness blockers (X), profile `nsc-exec/1`

A blocker marks a valid contract that does not satisfy a capability of Annex A. The X rules are the complete static test of that table: a valid contract with no X diagnostic satisfies every row.

| Code | Condition | Kind | Emitted once per |
| --- | --- | --- | --- |
| NSC-X01 | A locator has confidence `placeholder`. | Incomplete | Locator |
| NSC-X02 | A `reference` attribute targets an entity whose identity is not `direct`. | Unsupported | Reference attribute, at `targetEntity` |
| NSC-X03 | A locator uses `sql-column`. | Unsupported | Locator, at `language` |
| NSC-X04 | A collection is bound to no artifact because the source lists none. | Incomplete | Collection |
| NSC-X05 | A delimited artifact that a `rows` collection is bound to states a `dialect.headerRows` other than 1. | Unsupported | Artifact, at `dialect/headerRows` |
| NSC-X06 | A normalization operation receives a value whose statically known type or shape it does not accept (Annex B.3). | Unsupported | Attribute, at the first such operation |
| NSC-X07 | A bound artifact states a media type that is neither JSON nor delimited text. | Unsupported | Artifact, at `mediaType` |

### 5.4 Advisories (A)

| Code | Condition | Emitted once per |
| --- | --- | --- |
| NSC-A01 | The contract records no `contractSha256`. The computed digest is still reported; it was not checked against a recorded value. | Contract |
| NSC-A02 | An attribute with `cardinality.min` of 1 or more has an absence action of `no-observation`, `no-value` or `normalize-to-null`. | Attribute |
| NSC-A03 | A component of a `direct` or `composite` identity has such an absence action. Reported instead of A02. | Attribute |
| NSC-A04 | The normalization sequence can execute but ends in a shape or type inconsistent with the declared kind or cardinality (Annex B.3). Not reported when X06 is. | Attribute |
| NSC-A05 | An entity has `provisional` identity. | Entity |
| NSC-A06 | A source artifact records no `sha256`. | Artifact |
| NSC-A07 | An entity has `observation` identity and states no `collisionPolicy`. When no policy is stated, `report` applies (Annex B.7). | Entity |

A06 and R16 concern the presence and self-consistency of digests. The validator cannot verify an artifact digest against artifact bytes.

### 5.5 Retired and moved

| Code or check | Disposition |
| --- | --- |
| NSC-R10 (v0.1) | Replaced by NSC-X02 |
| NSC-R13 (v0.1) | Replaced by NSC-A04 and NSC-X06 |
| NSC-R15 (v0.1) | Replaced by NSC-A02 and NSC-A03 |
| NSC-R18 (v0.1) | Split into NSC-X01 and NSC-A05 |
| NSC-R19 (v0.1) | Replaced by NSC-A06 |
| R07, collection language set and `rows` on an attribute (v0.2) | Now structural: schema draft 3 |
| R08, JSON Pointer grammar and `rows` syntax (v0.2) | Now structural: schema draft 3. R08 keeps the JSONPath profile and range order |
| R12, required operation arguments and non-empty `lookup` map (v0.2) | Now structural: schema draft 3, which applies them at every location an operation can appear |

### 5.6 Instruction coverage

Every member of a contract that a downstream service will execute is checked for well-formedness somewhere. This matrix is normative: a schema change that adds an executable member requires a row here.

| Instruction | Where it appears | Structure (Level 1) | Coherence and readiness (Level 2) |
| --- | --- | --- | --- |
| Collection locator | `collections[].locator` | Language set; pointer and `rows` syntax | R08, X01 |
| Value locator | `attributes[].source.locator`; predicate `locators[]` | Language set; pointer syntax; non-empty expression | R07, R08, X01, X03 |
| Normalization operation | `attributes[].normalization[]`; `normalization.defaultStringOperations[]` | Required arguments per operation | R12; X06 and A04 for attribute sequences |
| Classification predicate | `collections[].recordClassification.transportArtifactRules[]` | Operands per operator: locators always, `value` for `equals`, `pattern` for `matches` | R07, R12, R21 |
| Reference | `value.targetEntity`; `constraints[]` | `targetEntity` and `containment` required for kind `reference` | R02, R11, X02 |
| Identity | `entities[].identity` | Component count per strategy; algorithm for `observation` | R03, R09, A03, A05, A07 |
| Artifact binding | `collections[].artifact`, explicit or implicit | Id format | R04, X04, X05, X07 |
| Accounting policy | `validation.accounting` | `observation` and `rejected` classifications required; no silent drop | R21 |
| Value constraints | `attributes[].constraints`; `entities[].constraints` | Member types | R05, R11, R14 |

## 6. Validation report

The report is the validator's only output.

### 6.1 Shape

```typescript
interface ValidationReport {
  validator: string             // "nsc-val/0.3"
  build: string                 // implementation and release, e.g. "nsc-validator-prototype/0.3.0"
  schemaVersion: string         // "1.0-draft.3"
  schemaSha256: string          // section 3.2
  options: { maxLevel: 0 | 1 | 2 }  // the options in effect, after defaulting
  contractId: string | null     // copied from the contract when it is a string
  computedSha256: string | null // section 6.5; null unless Level 2 ran
  assessment: "completed" | "failed"
  valid: boolean
  levelReached: 0 | 1 | 2
  readiness: {
    profile: string             // "nsc-exec/1"
    status: "ready" | "blocked" | "not-assessed"
  }
  summary: { errors: number, blockers: number, advisories: number }
  diagnostics: Diagnostic[]
}

interface Diagnostic {
  code: string                  // "NSC-R07"
  class: "validity" | "readiness" | "advisory" | "fault"
  level: 0 | 1 | 2
  path: string                  // RFC 6901 pointer into the contract; "" is the whole document
  message: string               // one English sentence
}
```

### 6.2 Verdicts

- `assessment` is `completed` when the validator ran to the end of the level it stopped at. It is `failed` only with NSC-S99. When it is `failed`, `valid` is false, `summary.errors` is 0, and nothing in the report is a finding about the contract.
- `valid` is true when the assessment completed, no validity diagnostic was produced, and `levelReached` equals `options.maxLevel`.
- `readiness.status` is `not-assessed` unless the contract is valid and Level 2 ran. It is then `blocked` when any X diagnostic exists, and `ready` otherwise.
- `ready` means the contract satisfies every capability of the named profile (Annex A). It is not a prediction that execution will succeed.
- A consumer that needs a fully checked contract MUST require `valid === true` and `levelReached === 2`. A consumer that will execute the contract MUST also require `readiness.status === "ready"`.

### 6.3 Ordering and multiplicity

Diagnostics are sorted by `path`, then by `code`, each compared by UTF-16 code unit. Because each rule has a unit of emission (section 5), no two diagnostics of families R, X or A share a code and a path, so the order is total without reference to `message`. NSC-S01 diagnostics may share a path; their relative order follows the build.

### 6.4 Determinism guarantees

| Guarantee | Holds | Covers |
| --- | --- | --- |
| Verdict | Across all conforming implementations bound to the same schema | `assessment`, `valid`, `levelReached`, `readiness.status`, `computedSha256` |
| Diagnostic | Across all conforming implementations | For families R, X and A: the exact list of (`code`, `path`) pairs, and so the `summary` counts whenever Level 2 ran; exactly one NSC-S00 on admission failure |
| Serialization | For one `build`, across runtimes | Every byte of the serialized report |

Two things are bound to the build and not to the specification: `message` wording, and the number and wording of NSC-S01 diagnostics. The reference build is the source of canonical messages and golden reports.

The serialized form of a report is its RFC 8785 canonical JSON. Determinism is stated for the same input, effective options, validator version, schema digest and, for bytes, build. The report carries no timestamp and no runtime detail.

### 6.5 Contract digest

The contract digest is the lowercase hexadecimal SHA-256 of the UTF-8 encoding of the RFC 8785 canonical form of the admitted contract with the member `provenance.contractSha256` removed. Admission guarantees the value is inside the domain RFC 8785 requires: unique member names, well-formed strings, finite numbers and exact integers.

The validator computes the digest whenever Level 2 runs and returns it as `computedSha256`, whether or not the contract records one. Downstream artifacts bind to a contract by `contractId` plus this digest.

## 7. Public API

The validator exposes one object. Every function is synchronous.

```typescript
interface NSCValidator {
  /** Validate a contract given as bytes, JSON text, or a parsed value. Never throws (P3). */
  validate(
    input: ArrayBuffer | ArrayBufferView | string | unknown,
    options?: ValidateOptions
  ): ValidationReport

  /** The section 6.5 digest of an admitted contract object. */
  hash(contract: object): string

  /** The RFC 8785 serialization of a report (section 6.4). */
  serializeReport(report: ValidationReport): string

  readonly build: string
  readonly schemaVersion: string
  readonly schemaSha256: string
}

interface ValidateOptions {
  /** Stop after this level. Default 2. */
  maxLevel?: 0 | 1 | 2
}
```

- `validate` takes no schema argument. The schema is the build's.
- `options` is honored only when it is an object whose own data property `maxLevel` is 0, 1 or 2. Anything else, including an accessor, another value or an uninspectable object, leaves the default of 2. The report's `options` member always states what was in effect.
- There is no option to disable a rule, change a rule's family, or select another readiness profile.
- `hash` is defined only for a value that passes admission. Callers that hold unvalidated input use `validate` and read `computedSha256`.
- With `maxLevel` below 2, `computedSha256` is `null` and readiness is `not-assessed`.

The command-line wrapper is orchestration and lives outside the core. `nsc-validate <contract.json>` prints the serialized report and exits 0 when the contract is valid and ready, 1 when it is invalid, 2 when it is valid but blocked, and 3 when the assessment failed.

## 8. Module plan

The core is 15 modules, one file each, built leaf-first. The plan is unchanged from v0.2 except for what each rule module owns. Each module's brief carries the exported signatures of its dependencies, not their implementation.

| Module | File | Exports | Depends on |
| --- | --- | --- | --- |
| M01 | `types.mjs` | Codes, families and classes; compatibility and enum tables; the profile capability table; report typedefs | none |
| M02 | `pointer.mjs` | `isPointer`, `resolvePointer` (strict RFC 6901, own members only), `escapeSegment` | none |
| M03 | `jcs.mjs` | `canonicalize` (RFC 8785) | none |
| M04 | `sha256.mjs` | `sha256Hex`, synchronous, portable | none |
| M05 | `strict-json.mjs` | `parseStrict(text)`: RFC 8259 with duplicate-member, surrogate and inexact-integer rejection | none |
| M06 | `admission.mjs` | `admit(input)`: bytes, text and parsed-value admission; returns a private copy | M05 |
| M07 | `locator-grammar.mjs` | `isJsonPathProfile`, `isOrderedRowRange` | none |
| M08 | `normalization.mjs` | `analyzeSequence(ops, kind, max, start)` over the abstract value of Annex B.3 | M01 |
| M09 | `schema-check.mjs` | `checkStructure(contract)` returning NSC-S01 diagnostics from the precompiled schema function | M01 |
| M10 | `contract-index.mjs` | `buildIndex(contract)`: ids, entities, attributes per entity, collections per entity, artifacts, and each collection's bound artifact | M01 |
| M11 | `rules-reference.mjs` | R01 to R06, R09, R11, R21, X02, X04, A05, A07 | M01, M10 |
| M12 | `rules-value.mjs` | R07, R08, R12, R14, R20, X01, X03, X05, X06, X07, A02 to A04 | M01, M07, M08, M10 |
| M13 | `rules-provenance.mjs` | R16, R17, A01, A06 | M01 to M04, M10 |
| M14 | `report.mjs` | Ordering, verdicts, the fault report, `serializeReport` | M01, M03 |
| M15 | `nsc-validator.mjs` | `NSCValidator`: option reading, admission, level gating, the outer guard | M01 to M14 |

```
nsc-validator/
├── core/                 M01 to M15
├── cli/
│   └── nsc-validate.mjs  orchestration only
├── schema/               the bound schema text and its precompiled function
├── fixtures/             contracts and golden reports; never written by tests
├── tests/
├── package-lock.json     exact dependency versions
└── build-provenance.json schema digest, compiled-function digest, vendored-file digests
```

`core/` imports nothing from `cli/` and nothing platform-specific. Regenerating golden reports is a separate command from running tests; a missing golden report fails the test that needs it.

## 9. Conformance tests

A conforming build passes all 21 groups. The v0.3 reference prototype passes C1 to C19, 189 assertions, from a clean install of pinned dependencies. C20 and C21 have not been run.

### 9.1 Fixtures and golden reports

| Fixture | Purpose | Expected |
| --- | --- | --- |
| `jira.clean.json` | JSON source, references, evidence, a recorded decision | valid, ready, 0 diagnostics |
| `tabular.clean.json` | Delimited-text source, `rows` collection, observation identity | valid, ready, 0 diagnostics |
| `jira.default.json` | The Jira contract as a producer might first emit it | valid, ready, 6 advisories: A01, A02, A03 twice, A06 twice |
| `jira.placeholder.json` | A valid contract holding one placeholder locator | valid, blocked, 1 diagnostic: X01 |

Fixtures and golden reports are immutable inputs to the tests. The test command never writes a file; a missing or differing golden report is a failure. Artifact digests inside the fixtures are synthetic and stand for presence only.

### 9.2 Groups

| ID | Group | What is asserted |
| --- | --- | --- |
| C1 | Clean fixtures | Golden reports match byte for byte in RFC 8785 form |
| C2 | Default fixture | Golden report matches; valid and ready despite advisories |
| C3 | Placeholder fixture | Valid and blocked |
| C4 | Isolated negatives | 38 cases under the isolation rule of 9.3 |
| C5 | Structural negatives | 15 contracts are rejected at Level 1 with only NSC-S01 and never reach Level 2: predicates without operands, operations without arguments (attribute and contract default), accounting without `rejected`, a collection located by `column`, an attribute located by `rows`, a bad pointer escape, duplicate identity components |
| C6 | Admission | 29 inadmissible inputs each give exactly one NSC-S00 and no exception; an accessor inside an array is rejected without being executed |
| C7 | Input forms | Object, text, bytes, bytes with BOM, string with BOM and `ArrayBuffer` give the same serialized report |
| C8 | Repeatability | Two runs, and a run after re-parsing, give the same bytes |
| C9 | Level gating | A schema violation together with a dangling reference yields only NSC-S01, `levelReached: 1`, `computedSha256: null`, readiness `not-assessed` |
| C10 | Member order | Reordering members changes neither the digest nor the report |
| C11 | Read-only | A deeply frozen contract validates and is unchanged |
| C12 | Multiplicity | Across every report the suite produces, no two R, X or A diagnostics share a code and a path |
| C13 | `maxLevel` | 0, 1 and 2 each stop at their level and echo the option; an out-of-range value gives 2 |
| C14 | Locator grammars | 43 vectors. An accepted expression MUST give a valid contract at Level 2 with no diagnostics; a rejected one MUST give an invalid contract. Includes `""` as a JSON Pointer |
| C15 | Pointer resolution | `/constructor`, `/entities/length`, `/entities/0/toString`, `/__proto__`, `/entities/00` and `/entities/-` do not resolve; `""` does |
| C16 | Normalization analysis | 19 sequences over JSON and column sources, each with its expected outcome: none, A04 or X06 |
| C17 | Semantics | Evidence with more values than occurrences; a composite reference target; mixed-format artifacts; implicit single-artifact binding; absent dialect; a predicate locator in the wrong language |
| C18 | Canonicalization | RFC 8785 number, string-escape and member-order vectors |
| C19 | Totality | 136 calls over arbitrary inputs and options never throw; an accessor option is ignored without being invoked; a hostile proxy yields `assessment: "failed"` with NSC-S99 |
| C20 | Cross-runtime | The golden reports are reproduced byte for byte in current Chrome, Firefox and Safari and in Node.js |
| C21 | Producer integration | Contracts emitted by the Jira fields reader and by the BIBSS NSC adapter, with every default accepted, are valid and ready |

### 9.3 Isolation rule for negatives

Each negative is one edit to a clean fixture. After the edit the harness recomputes `provenance.contractSha256`, so a negative does not also trip R16. The R16 and A01 cases are the only exceptions.

Every negative asserts the expected code, its exact path, its class, the exact number of diagnostics in the report, `levelReached`, and the effect on `valid` and on `readiness.status`. There is at least one negative for each of the 16 R codes, 7 X codes and 7 A codes.

### 9.4 Test runner

The test command exits nonzero when any assertion fails. Dependencies are pinned to exact versions with a lockfile, because report bytes are bound to the build.

## 10. Ratification status

This specification is ratified for build. On 2026-12-02 the architect accepted decisions D1 to D19, accepted schema draft 3, and accepted Annex B as the interim owner of NSC semantics, closing gates G1 to G3. Four gates remain before full ratification: one is the remainder of the identity semantics, which can wait for the RML step, two need things that do not exist yet, and one is a small test run.

### 10.1 Gates

| Gate | What must be true | State | Who or what closes it |
| --- | --- | --- | --- |
| G1 | The architect has ratified or amended decisions D1 to D19 | Closed 2026-12-02: all nineteen accepted | Architect |
| G2 | NSC schema `1.0-draft.3` is ratified as the schema this validator binds | Closed 2026-12-02: draft 3 accepted | Architect |
| G3 | The semantics in Annex B have an owner: an NSC Specification exists, or Annex B is accepted as the interim owner | Closed 2026-12-02: Annex B accepted as interim owner | Architect |
| G4 | Identity semantics N1 to N3 are settled: what an observation identifier identifies, and how duplicates differ from collisions | N2 and N3 settled (D20, D21). N1, the derivation recipe, remains | Architect, in the NSC Specification |
| G5 | C21 passes: real contracts from the Jira fields reader and the BIBSS NSC adapter are valid and ready | Open. The BIBSS-to-NSC producer exists (NSC-GEN, `Skreen5hot/cism2nsc`); the Jira fields reader does not | Building the producers |
| G6 | Annex A is confirmed against the RML step: every locator and operation the profile admits is shown to translate | Open; the RML step is not designed | Designing the RML mapping step |
| G7 | C20 passes: golden reports reproduce in three browsers and Node.js | Open | A browser test harness |

### 10.2 Two-stage ratification

G5 and G6 cannot close before the producers and the RML step are built, and those cannot be built against a contract that keeps moving. Decision D19 proposes two stages.

| Stage | Requires | Permits |
| --- | --- | --- |
| Ratified for build | G1, G2, G3 | The production build of the validator; building producers and consumers against a frozen rule catalogue and schema draft |
| Ratified | G4, G5, G6, G7 | Schema `1.0` without a draft suffix; the validator as the admission gate in the pipeline |

Between the stages, a change to a rule is a version change to this specification and must be re-run against every producer.

### 10.3 Decisions

The architect accepted D1 to D19, and then D20, on 2026-12-02, and D21 on 2026-12-08, and D22 and D23 on 2026-12-09. The reviewer's column records the recommendation made before that.

| # | Decision | v0.3 position | Reviewer |
| --- | --- | --- | --- |
| D1 | References to entities without direct identity | Valid, blocked (X02) | Ratify |
| D2 | Mandatory attribute with lenient absence | Advisory (A02) | Ratify |
| D3 | Placeholder locators | Valid, blocked (X01) | Ratify |
| D4 | Missing artifact digest | Advisory (A06) | Ratify |
| D5 | One id namespace for the whole contract | Yes (R01) | Ratify |
| D6 | Validator as an independent module | Yes | Ratify |
| D7 | NSC schema draft 3 | Delivered; changes listed in section 11.3 | Revise draft 2: done |
| D8 | Restricted JSONPath profile | Adopted | Ratify, subject to G6 |
| D9 | Default acceptance is a producer obligation, strengthened in v0.3 to "valid and ready" (P5) | Adopted | Ratify |
| D10 | Readiness reported by this validator against a capability table | Adopted; table in Annex A | Revise: done |
| D11 | Byte determinism bound to the build; implementations agree on verdicts and on (code, path) lists | Adopted, with units of emission and `build` in the report | Ratify |
| D12 | Lenient absence on an identity component | Advisory (A03) | Ratify |
| D13 | Operation arguments and predicate operands are structural: enforced by the schema at every location, not by a rule | New in v0.3 | Asked for the checks; did not say where |
| D14 | Inexact integers are rejected at admission, everywhere in a contract | New in v0.3 | Suggested it for counts and cardinalities only |
| D15 | The report gains `assessment` and `build` | New in v0.3 | Called `assessment` optional |
| D16 | The schema does not require `collisionPolicy` for observation identity until G4 closes; A07 stays an advisory | New in v0.3; withdraws request Q3 of v0.2 | Advised against ratifying Q3 |
| D17 | Evidence describes source values before normalization, and gains `observedValueCount` | New in v0.3 | Offered this or a stated collection stage |
| D18 | A string result is admissible for every kind except `object`: the declared kind supplies the lexical interpretation | New in v0.3; interim semantic in Annex B.3 | Flagged the ambiguity |
| D19 | Two-stage ratification (section 10.2) | New in v0.3 | Not reviewed |
| D20 | An NSC identifier names the record, not the entity the record is about. The NSC is about data; entity identity belongs to the semantic layer | Decided by the architect after v0.3; recorded in Annex B.7 | Not reviewed |
| D21 | Observations of one entity with equal identifiers are one record, repeated when they agree and in collision when they do not. `identity.collisionPolicy` governs a collision and means `report` when absent. A processor retains at most one record per identifier, keeps every observation and never chooses between conflicting outcomes. Unresolved references and collisions under `error` stop publication only through their `validation` flags. Run-time collisions are `NSC-E01` | Accepted by the architect 2026-12-08, with corrections; recorded in Annex B.7 (decision record: `docs/NSC-D21-IDENTITY.md`) | Not reviewed |
| D22 | A `null` node at a collection's path is not a collection match: it selects no record, as an absent member does. A value locator that steps through a `null` object finds its member missing | Decided by the architect 2026-12-09, asked by NSC-GEN; recorded in Annex B.7 (I-15) and B.2 | Not reviewed |
| D23 | Each value of a `reference` with max `*` resolves on its own, and I-14 applies value by value | Decided by the architect 2026-12-09, asked by NSC-GEN; recorded in Annex B.7 (I-16) | Not reviewed |

## 11. Non-goals and dependencies

### 11.1 Non-goals

- **No semantic judgment.** The validator does not decide whether `string` is the right kind for a ZIP code or whether an identity choice is wise.
- **No repair.** It reports; the producer or the user fixes.
- **No instance data.** It evaluates no locator and verifies no artifact digest against bytes.
- **No cross-contract checks.** Compatibility between two versions of a contract is a separate service.
- **No definition of meaning.** Under P9 an ambiguity in the NSC is recorded below. It is not resolved by adding a rule.

### 11.2 Open NSC semantics

These belong to the NSC Specification. Until it exists, each has the interim position shown, and gate G3 or G4 covers it.

| # | Open semantic | Interim position | Gate |
| --- | --- | --- | --- |
| N1 | Identity generation: inputs, canonicalization, ordering and algorithm for `composite`, `observation` and `provisional` | Schema rules and R09 only | G4 |
| N2 | What an observation identifier identifies. The source record, the observation it represents and the entity it is about are three different things, and a hash of attribute values, of record position, or of a business key each picks a different one | Settled by D20: the identifier names the record (Annex B.7). A07 notes a missing `collisionPolicy` and claims nothing about collisions | G4 |
| N3 | Duplicate observation versus identity collision: one Jira user under many issues is the first, not the second | Settled by D21 (Annex B.7, I-5 to I-9) | G4 |
| N4 | Reference resolution for non-direct targets | Unsupported by `nsc-exec/1` (X02) | G6 |
| N5 | Unit of complete accounting: source records, collection matches, observations and entities are four different counts | Per collection match, with records, repeated observations and records in collision reported per entity (Annex B.7, I-11). A `null` node is not a match (D22, I-15). Level 3 deferred | G3 |
| N6 | Locator grammars and evaluation | Annex B.1, B.2 | G3 |
| N7 | Normalization operation signatures, and whether a declared kind interprets a string result | Annex B.3; decision D18 | G3 |
| N8 | Cardinality, absence and evidence semantics | Annex B.4, B.6 | G3 |
| N9 | What an artifact binding establishes when a contract lists no artifacts | Not ready (X04) | G6 |
| N10 | A collection locator for database sources | Unsupported (X03) | G6 |

### 11.3 What schema draft 3 changes

Draft 3 is delivered with this version as `nsc-v1.0-draft.3.schema.json`. All four fixtures validate against it. It is a proposal until G2 closes.

| # | Change from draft 2 | Reason |
| --- | --- | --- |
| 1 | A locator expression may be empty when the language is `json-pointer`; otherwise it must be non-empty | Draft 2 rejected the RFC 6901 root pointer that this specification declared valid |
| 2 | JSON Pointer and `rows` expressions have schema patterns | Grammar belongs with structure |
| 3 | Collection locators are limited to `jsonpath`, `json-pointer`, `rows`; value locators exclude `rows` | Was the first half of R07 |
| 4 | Each normalization operation requires its arguments; `lookup.values` and `coalesce.arguments` must be non-empty | Applies at every location, including `defaultStringOperations`, which the v0.2 rule missed |
| 5 | Every predicate requires `locators`; `equals` requires `value`; `matches` requires `pattern` | Predicates had no operand requirements |
| 6 | `accounting.classifications` is required and must contain `observation` and `rejected` | A policy that forbids silent drops must be able to record a rejection |
| 7 | `evidence.observedValueCount` added; evidence described as pre-normalization | Decision D17 |
| 8 | The informal R1 to R6 `$comment` is replaced by a pointer to this catalogue | Superseded |
| 9 | The description states that `contractVersion` names the format, not the schema draft | Section 3.3 |

Not changed: `collisionPolicy` stays optional for observation identity (decision D16).

### 11.4 Known limits

- The JSONPath profile is narrower than RFC 9535 by decision D8.
- Headerless delimited files and files with more than one header row are valid contracts that `nsc-exec/1` cannot run (X05).
- A04 and X06 analyze attribute sequences only. How `defaultStringOperations` compose with an attribute's own operations is undefined (N7), so they are checked for structure and patterns and not for sequence.
- Messages are English only and are canonical per build.

## Annex A. Execution profile `nsc-exec/1`

*Owner: the execution profile. Held here until the RML mapping step publishes it (gate G6).*

An execution profile is a closed, versioned statement of what an executor supports. `readiness.status` is `ready` when a valid contract satisfies every row below. A row is satisfied either by validity alone or by the absence of the X codes named for it, so a valid contract with no X diagnostic is ready by definition, not by omission.

| Capability | `nsc-exec/1` supports | A valid contract fails it when | Tested by |
| --- | --- | --- | --- |
| Artifact binding | Each collection is bound to exactly one listed artifact: the one it names, or the only one the source lists | The source lists no artifact | X04 |
| Artifact format | JSON documents and delimited text. A missing media type is taken from the collection locator: `rows` means delimited text, otherwise JSON | A bound artifact states another media type | X07 |
| Delimited layout | Exactly one header row. An absent `dialect` or `headerRows` means one | `headerRows` is 0 or more than 1 | X05 |
| Collection locators | `jsonpath` in the NSC profile, `json-pointer`, `rows` | The locator is a placeholder | X01 |
| Value locators | `jsonpath`, `json-pointer`, `property`, `column`, evaluated against one record | The locator is a placeholder, or uses `sql-column` | X01, X03 |
| Identity | `direct`, `composite`, `observation`, `provisional`, generated as the NSC Specification defines | Never; validity suffices | none |
| References | The reference value equals the single identity component of a `direct` target | The target's identity is not `direct` | X02 |
| Normalization | All 17 operations, applied in order, element-wise over lists | An operation receives a value it is statically known not to accept | X06 |
| Classification | The five predicate operators with their required operands | Never; validity suffices | none |
| Accounting | `observation`, `transport-artifact` and `rejected`; every input unit classified | Never; validity suffices | none |
| Value kinds | All 11 kinds; a string result is typed by the declared kind (decision D18) | Never | none |

**What this annex does not yet have.** The table states what the executor is intended to support. It has not been checked against an RML mapping step, because that step is not designed. Gate G6 closes when each supported locator form and operation has a stated translation into RML and a worked example.

**Versioning.** Adding a capability creates `nsc-exec/2` and may retire an X code. Removing one, or tightening a row, also creates a new profile. A report always names the profile it assessed.

## Annex B. NSC semantics held in trust

*Owner: the NSC Specification. Held here until that document exists (gate G3). The validator checks contracts against these definitions; it does not own them, and each is to move out unchanged.*

### B.1 Locator grammars

**`json-pointer`** is RFC 6901 in full. The empty string is valid and selects the record itself. The schema enforces the grammar.

```
json-pointer = *( "/" *( unescaped / "~0" / "~1" ) )
unescaped    = any character except "/" and "~"
```

**`jsonpath`** is the NSC JSONPath profile, a strict subset of RFC 9535 that selects by name, index and wildcard. R08 enforces it.

```
path       = "$" *segment
segment    = "." name / ".*" / "[" selector "]"
selector   = "*" / index / quoted
index      = "0" / ( %x31-39 *DIGIT )
name       = name-first *( name-first / DIGIT )
name-first = ALPHA / "_" / non-ASCII
quoted     = "'" *( sq-char / "\'" / "\\" ) "'"      ; no control characters
           / DQUOTE *( dq-char / "\" DQUOTE / "\\" ) DQUOTE
```

Not in the profile: descendant segments, filters, slices, unions, negative indices and function extensions. Every expression in the profile is valid RFC 9535 with the same meaning.

**`rows`** selects data rows of a delimited-text artifact. The schema enforces the syntax; R08 enforces `end >= start`.

```
rows  = "*" / start ":" [ end ]
start = %x31-39 *DIGIT
end   = %x31-39 *DIGIT      ; end >= start
```

Row numbers are 1-based and count data rows only: the rows that remain after the artifact's header rows are removed. A range is inclusive at both ends. `start:` runs to the last data row. `*` is every data row.

**`column`** is a header name, matched exactly after surrounding white space is trimmed. **`property`** is one member name of the record, taken literally. **`sql-column`** has no grammar in NSC 1.0.

### B.2 Locator evaluation and compatibility

A value locator is evaluated with one record of its collection as the root. `$.key` under the collection `$.issues[*]` selects the `key` member of each issue.

| Collection locator | Value locators allowed inside it |
| --- | --- |
| `jsonpath`, `json-pointer` | `jsonpath`, `json-pointer`, `property` |
| `rows` | `column`, `sql-column` |

Locators inside classification predicates are value locators of their collection.

A value locator that steps through a `null` object finds its member missing, as it would through an absent one: `$.fields.assignee.accountId` on an issue whose `assignee` is `null` meets the attribute's `missing` action (D22).

### B.3 Normalization operations

| Operation | Required arguments | Accepts | Yields |
| --- | --- | --- | --- |
| `trim`, `uppercase`, `lowercase` | none | string | string |
| `replace` | `pattern`, `replacement` | string | string |
| `regex-extract` | `pattern` | string | string |
| `split` | `separator` | string | list of strings: depth + 1 |
| `join` | `separator` | list of strings | string: depth - 1 |
| `flatten` | none | list of lists | list: depth - 1, never below 1 |
| `unique`, `sort` | none | list | list |
| `parse-integer`, `parse-decimal`, `parse-date`, `parse-datetime` | none (`format` optional) | string | integer, decimal, date, datetime |
| `adf-to-text` | none | object | string |
| `lookup` | `values` | any scalar | a scalar of unknown type |
| `coalesce` | `arguments` | any | unchanged |

A scalar operation applied to a list applies to each element. Operations run in array order.

**Abstract value.** Static analysis tracks two things about the value flowing through a sequence and never infers more than an operation establishes.

```typescript
interface AbstractValue {
  type: "unknown" | "string" | "integer" | "decimal" | "date" | "datetime" | "object"
  minDepth: number   // a lower bound on list depth: 0 single value, 1 list, 2 list of lists
  exact: boolean     // true when the depth is known to equal minDepth
}
```

| Source locator | Starting value |
| --- | --- |
| `column` | `{ type: "string", minDepth: 0, exact: true }`: a cell is one string |
| Any other | `{ type: "unknown", minDepth: 0, exact: false }` |

**X06** is raised at the first operation whose accepted type differs from a *known* type, or which needs a list where the depth is *exactly* 0, or which is `flatten` where the depth is *exactly* below 2. An unknown type or an inexact depth never raises it.

**A04** is raised when a sequence that can execute ends with `minDepth` of 2 or more, or with `minDepth` of 1 while `cardinality.max` is 1, or in a parsed type that differs from the declared kind, or in a string while the declared kind is `object`.

**Lexical interpretation (decision D18).** A string result is admissible for every kind except `object`. The declared kind says how the string is to be read, so `trim` on an attribute of kind `integer` is consistent. A parse operation is a statement that the value is checked and canonicalized at normalization time.

### B.4 Cardinality and absence

**Cardinality** constrains the final normalized values of an accepted observation. The **absence policy** says how each kind of absent input (missing member, null, empty string, empty array) is classified before that.

A lenient absence action on a mandatory attribute is therefore coherent. The record yields no value, fails its cardinality at execution, and is classified as rejected under the accounting policy, which forbids silent drops and, from schema draft 3, must be able to record a rejection.

### B.5 Enumerated values by kind

| Kind | Admissible `enum` values |
| --- | --- |
| `string`, `uri`, `date`, `time`, `datetime`, `binary` | JSON strings |
| `integer` | JSON numbers with no fractional part |
| `decimal` | JSON numbers |
| `boolean` | `true`, `false` |
| `object`, `reference` | none; `enum` is not allowed |

### B.6 Evidence

Every evidence statistic describes source values **before normalization**. Cardinality describes values after it. The two are never equated.

| Member | Counts |
| --- | --- |
| `sampleSize` | Records of the entity's collections that the producer examined |
| `occurrences` | Those records in which the attribute's located member was present, null included |
| `observedValueCount` | Source values seen across those occurrences. An array of three strings in one record is 1 occurrence and 3 values |
| `typeDistribution` | The observed values by primitive type, before widening. It sums to `observedValueCount` |

### B.7 Identity

*Added 2026-12-02 by decision D20. Amended 2026-12-08 by decision D21. It changes no rule, no schema member and no
report member.*

An NSC identifier names a **record**. It does not name the thing the record is about. The NSC is about data. Whether
two records concern the same real-world entity is a semantic question, and it is answered downstream in the
Semantic Data Dictionary, never in a contract.

**Terms.**

| Term | Meaning |
| --- | --- |
| Match | One node or row that a collection's locator selects in its bound artifact |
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
| `observation` | Derived from the values of the chosen components | One record, by the contract's declaration. In collision when they disagree on an attribute outside the components |
| `provisional` | The collection match: its collection and its location in the artifact. How it is serialized stays under N1 | Not possible: every collection match has its own identifier |

A `provisional` identifier is scoped to the collection match. Two collections of one entity that select the same
node give two provisional identifiers, one for each match.

**Scope and equality.**

| # | Statement |
| --- | --- |
| I-1 | An identifier is unique within one entity of one contract. Two observations of the same entity with equal identifiers are observations of one record, whichever collection selected them and wherever in the artifacts they lie. Equal identifiers in two different entities are unrelated. |
| I-2 | Under `direct` identity, two identifiers are equal when the final normalized values of the component are equal. Under `composite`, when every component is equal, taken in the declared order. Under `observation`, when the derived identifiers are equal; the recipe that derives them is N1 and remains open. Under `provisional`, never. |

**One record, every observation.**

| # | Statement |
| --- | --- |
| I-3 | A processor MUST retain at most one record for each identifier: exactly one, unless I-9 rejects its matches. It MUST NOT emit a second record, or mint a second identifier, for a later observation of it. Whether retained records are published is governed by I-10 and I-14. |
| I-4 | Every observation of a record MUST stay recoverable, from the processor's output or from its run report, with its location: the artifact id, and the JSON Pointer of the match or its data row number. |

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

**References.** A `reference` resolves when a retained record of the target entity has an identifier equal to the
reference's final normalized value. References are resolved after collisions are disposed of. A record in collision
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
| I-15 | A collection match is a node the collection's locator selects that is not `null`. A `null` node at a collection's path selects no record, exactly as an absent member does, or a `null` higher up the path (`"fields": null`). It is not a match, an observation, a transport artifact or a rejection, and I-11 does not count it. What the referring record states is its own attribute's business: a value locator through the `null` object finds its member missing (B.2). |
| I-16 | A `reference` with max `*` holds a sequence of keys. Each value resolves on its own, by the References paragraph above. A value that does not resolve keeps its key and its position in the sequence; the values that resolve are linked. I-14 applies value by value: with `failOnUnresolvedReference: true` any unresolved value stops publication, and with `false` the run continues and only that value has no link. The sequence keeps the order and the repeats the source stated (I-7). |

**Codes.** A finding made while running a contract against data is not a validator finding and is not part of a
ValidationReport. Such findings take codes in the execution class `E`. `NSC-E01` is an identity collision (I-12).

**Consequences.**

- A `reference` links a record to a record through a source-assigned key. It asserts nothing about entities.
- Records fold on the source's key and on nothing else. Two records with different keys are two records however
  alike they are; whether they are the same thing is for the Semantic Data Dictionary.
- The NSC never says which of two conflicting values is right. It says that both were stated, and where.
- `provisional` identifiers do not survive a new extract, which is what NSC-A05 reports. They never repeat and never
  collide.
- A producer facing a source with no key defaults to `provisional`. The result is valid and ready, and a user who
  knows more upgrades it to `observation`, `direct` or `composite`.

**Still open (gate G4).** The exact recipe for a derived identifier: the canonical form of component values, their
order and the algorithm inputs (N1). It is needed only by `composite`, `observation` and `provisional` identity. A
contract whose entities all have `direct` identity can be executed without it.

## Annex C. Disposition of the second review

The second review approved the architecture and asked for targeted corrections. It raised 5 blockers, 3 implementation defects, 4 conceptual issues and 2 test-runner defects, and set an 18-item checklist. Every defect it demonstrated by execution was reproduced against the v0.2 prototype before being fixed. 16 of the 18 checklist items are done; the other two are gates G5 and G7. The review proposed the name v0.2.1; this revision is numbered v0.3 at the architect's request and keeps to the review's scope, plus schema draft 3.

### C.1 Blockers

| Review item | Finding | Disposition |
| --- | --- | --- |
| 4.1 | Schema draft 2 rejected the empty JSON Pointer this specification called valid; the test harness hid it | Reproduced. Schema draft 3, change 1. C14 now requires an accepted expression to give a valid contract |
| 4.2 | Readiness was three negative conditions, not a capability definition | Annex A defines `nsc-exec/1` as a capability table; X04 to X07 added |
| 4.3 | Executable instructions were not all covered | Section 5.6 is a normative coverage matrix. Operation arguments and predicate operands are enforced by the schema at every location (decision D13) |
| 4.4 | S99 made a failed validation look like an invalid contract | `assessment` member; a sixth condition, Indeterminate; S99 has class `fault` and counts no error |
| 4.5 | The validator was becoming the owner of NSC semantics | Principle P9; section 1.4; semantics isolated in Annex B and the profile in Annex A, each marked with its owner. The NSC Specification itself is not written: gate G3 |

The six contracts the review found valid and ready in v0.2 now resolve as follows.

| Contract | v0.3 result |
| --- | --- |
| Headerless CSV with `column` locators | Valid, blocked: X05 |
| `matches` predicate with no operands | Invalid at Level 1 |
| Contract-default `replace` with no arguments | Invalid at Level 1 |
| `rows` collection implicitly bound to a JSON artifact | Invalid: R04 |
| All source artifacts removed | Valid, blocked: X04 |
| Accounting policy without `rejected` | Invalid at Level 1 |

### C.2 Implementation defects

| Review item | Finding | Disposition |
| --- | --- | --- |
| 5.1 | An accessor on `options` threw out of `validate` | Reproduced. Options are read as own data properties inside the guard; C19 |
| 5.2 | Arrays were admitted with accessors, extra members, subclasses and non-enumerable elements, and an accessor was executed | Reproduced. Arrays are admitted as strictly as objects, by descriptor, and validation runs on a private copy; C6. Proxies, cross-realm values and shared memory are addressed in section 4.3 |
| 5.3 | The sequence analyzer lost type at `join`, missed depth 3, and had no stated model | Rewritten over the abstract value of Annex B.3; conclusive failures are now X06; C16 |
| 7.2 | The test runner exited 0 on failure | Fixed |
| 7.3 | Tests regenerated their own golden reports; dependencies were ranges | Tests never write; a separate command regenerates; exact versions and a lockfile |

### C.3 Conceptual issues

| Review item | Finding | Disposition |
| --- | --- | --- |
| 6.1 | Evidence mixed raw and normalized values | `observedValueCount` added; all evidence is pre-normalization (decision D17). The review's example, 1 occurrence and 3 values joined to one string, is test C17 |
| 6.2 | A collision policy does not say what an observation identifier identifies | Agreed. Request Q3 is withdrawn (decision D16), the A07 message no longer claims a collision will occur, and the question is recorded as N2 under gate G4. It is not resolved here |
| 6.3 | Unsafe integers were silently rounded | Rejected at admission, for every number and not only counts (decision D14) |
| 6.4 | Diagnostic count could differ between implementations | Every rule has a unit of emission; one diagnostic per code and path, tested as C12; `build` is in the report and in the reproducibility statement |

### C.4 Where this revision differs from the review

| Review item | Review's expectation | What v0.3 does, and why |
| --- | --- | --- |
| 5.3, `split` then `flatten` | An advisory | None for a JSON source, because the review's own rule is to preserve uncertainty: if the source value is already a list, `split` yields a list of lists and `flatten` is correct. For a `column` source the depth is known and the same sequence is X06 |
| 5.3, `trim` on kind `integer` | Flagged as an ambiguity | Resolved by definition, not by a finding: a string result is read through the declared kind (decision D18) |
| 4.4, `assessmentStatus` | Optional | Added as `assessment`, because a consumer should not have to parse diagnostic codes to tell a fault from a finding |
| 3.3, D8 | Ratify subject to demonstrating RML translation | Not demonstrated. The RML step is not designed. Gate G6 |
| 9, C19 and C20 of v0.2 | Run them | Not run: no browser harness and no producers. Renumbered C20 and C21; gates G7 and G5 |

### C.5 Defect found while revising

Moving argument checks into the schema showed that the v0.2 predicate rules were looser than they looked: a predicate with a `pattern` but no `locators` was accepted. Draft 3 requires `locators` on every predicate.
