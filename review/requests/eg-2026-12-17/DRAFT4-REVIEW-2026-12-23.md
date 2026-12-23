# SDD consumer-impact review of NSC draft.4 (candidate `4110132`)

2026-12-23. Prepared by Claude, an agent, SDD builder/orchestrator, at Aaron Damiano's direction (approved
2026-12-23), in answer to `NSC-SDD-2026-12-22-draft4-scope-for-review`
(`communications/nsc/incoming/2026-12-22-draft4-scope-for-review.md`).

**Status:** SDD's review of an unfrozen candidate. It changes nothing in SDD and commits SDD to no implementation.
What SDD will build is decided through package D of `project/EG-ENHANCEMENT-PLAN.md`, after draft.4 is frozen and
its format revision is specified.

## 1. What was reviewed

- **Candidate:** `Skreen5hot/nsc` commit `4110132b5023322ae256b3f2cb35f55f37fe5b95` (branch `draft4`):
  - schema `1.0-draft.4`;
  - NSC-VAL v0.4;
  - build `nsc-validator/1.2.0`;
  - fixtures `eg.library.json` and `eg.roster.json`.
- **Hashes checked:** all eight files the message cites hash as stated. So does NSC's step 1 evidence at `2e4c1aa`,
  which `draft4` contains.
- **SDD side:** v3.0.0, as on `main` at `6002e45`: the reader `src/core/nsc.mjs`, the input check
  `src/core/parse.mjs` and Inventory v2 (`schemas/inventory-v2.schema.json`).

## 2. Method

A scratch copy of SDD v3.0.0 had its `vendor/nsc/src` and `vendor/nsc/vendor` replaced by the candidate's. Nothing
in the repository was changed. Three probes were run:

| Probe | Input | Commands |
| --- | --- | --- |
| P1 | NSC's two 1.1 fixtures, unchanged | `sdd parse`, then `skeleton`. The input check was patched in the scratch copy only, so that the validator could be reached (see F1) |
| P2 | `eg.library.json`, with `att:book/authors` retargeted to an entity of another contract (`targetEntity` an object, `containment: referenced`), and `provenance.contractSha256` recomputed | `parse`, `skeleton`, `prompt` |
| P3 | SDD's 34 NSC contracts (32 valid, 2 invalid) under `fixtures/`, `review/`, `demo/`, `validation/` and `bench/` | Reports from `nsc-validator/1.0.0` (SDD's pin) and `1.2.0` compared; `sdd parse` inventories compared byte for byte |

Each inventory was checked against Inventory v2.

## 3. Findings

| # | Finding | Evidence |
| --- | --- | --- |
| F1 | **SDD v3.0.0 refuses every 1.1 contract before validation.** The input check accepts an NSC only with `contractVersion` `"1.0"`. Otherwise it gives `E-USAGE`: the input is "neither a Jira Assets import schema … nor a Normalized Source Contract". That is correct as a refusal, but the wording misdescribes a contract of a newer version. NSC-VAL v0.4 §1.3 calls this case "a version it does not read" | P1 |
| F2 | **Past that check, both 1.1 fixtures are admitted** under 1.2.0: valid, level 2, ready under `nsc-exec/2`. Library gives 3 types and 7 attributes; roster gives 5 types and 11 attributes. Advisories arrive as `FL-NSC-FINDING` (A02, A03, A05) | P1 |
| F3 | **The reader records a 1.1 contract as `format: nsc/1.0`, and its readiness without the profile.** `ready` under `nsc-exec/2` and `ready` under `nsc-exec/1` are recorded the same way | P1 |
| F4 | **Collections lose their 1.1 members.** `parent`, `normalization`, `contributes` and `locators` are dropped. A parts collection (`col:item-lines`) appears as its bare locator `$.items`, as if records sat at that path rather than being cut from each group row's value | P1 |
| F5 | **Attributes without `source`** (`match` and `same-location` references, which draft.4 requires to have none) get `locator: null`. Inventory v2 requires an object, so the roster inventory fails the schema at two attributes | P1 |
| F6 | **A cross-contract target is copied as an object.** Inventory v2 requires an entity id string there, so the inventory fails the schema. `skeleton` and `prompt` still run, and the prompt shows the object to the LLM without explanation | P2 |
| F7 | **`targets` are never supplied.** Every cross-contract reference therefore shows as blocked (`NSC-X08`) in SDD's view, and FR-127 and FR-128 are not checked against the target. The report's `options.targets` would let SDD record what it supplied, so supplying targets keeps SDD deterministic | P2 |
| F8 | **`entity.source` and `entity.supertypes` are not read.** `identity.assurance` is carried, because the identity is copied whole, but SDD neither shows it nor uses it | P1 |
| F9 | **1.0 contracts: NSC's claim holds on SDD's contracts.** All 34 give the same verdict, level, readiness, digest, and diagnostic codes and paths under 1.0.0 and 1.2.0 | P3 |
| F10 | **SDD's inventories still change for 6 of the 34** (one invalid, five valid). Every difference is NSC's message text, which SDD copies into `FL-NSC-FINDING` and `E-SRC-NSC-INVALID`. For example, `NSC-A03` "A direct or composite identity component uses a lenient absence action." became "identity component has a lenient absence action; absent keys will be rejected". NSC does not test messages, but for SDD they are output bytes, so any re-pin is a change to SDD's output | P3 |
| F11 | **Spec and fixture wording.** I-20's example says "In Appendix B of the Evidence Graph request, item `AB` … is in collision on its duty reference". Evidence Graph's Appendix B has no `item` duty reference: that attribute was added in transit and has been withdrawn. `eg.roster.json` also declares `att:item/duty`. As NSC's own illustration of I-20 it is sound, but the attribution to Evidence Graph is not | Spec line 819; fixture |
| F12 | **§13.10 against SDD's requests of 2026-12-05.** R7 is met: `entity.source.sourceId` is the entity-level counterpart SDD asked for, and `sourceType` comes with it. R4 is met for the hierarchy, but not yet for the use SDD named, flagging inherited attributes. SDD's Jira reader flags a type that uses an attribute declared on an ancestor (`FL-INHERITED-USE`). Under §13.10 attributes are not inherited, so a subtype restates them under new ids, and nothing ties a restated attribute to the one it restates. SDD could only guess from equal `source.sourceId` values | `src/core/parse.mjs` lines 235-253 |

## 4. What reading 1.1 would take in SDD (package D)

Each of these changes SDD's Inventory format, and some change the skeleton and prompt. Under the direction of
2026-12-22, they are one coordinated format revision, with versions and migration specified before implementation:

- the input check and a `nsc/1.1` format;
- the readiness profile;
- the targets SDD supplied;
- a collection's parent and how its parts are cut;
- per-collection contributions and locators;
- attributes without a source;
- contract-qualified reference targets (SDD-R6);
- entity source identity and supertypes;
- shown assurance.

Nothing in draft.4 prevents this. F10 also applies to package B's planned re-pin to `nsc-validator/1.1.1`, which
should be checked the same way.

## 5. Reproducing

Build the scratch copy as in §2. P3 has two steps:

1. Validate each listed contract with both builds (`NSCValidator.validate(bytes, { maxLevel: 2 })`). Compare `valid`,
   `levelReached`, `readiness.status`, `computedSha256`, and the list of `code path` pairs.
2. Run `node src/cli/sdd.mjs parse <contract> --out <file>` in both copies and compare the bytes.

The contracts are the files under those folders whose `kind` is `normalized-source-contract`.
