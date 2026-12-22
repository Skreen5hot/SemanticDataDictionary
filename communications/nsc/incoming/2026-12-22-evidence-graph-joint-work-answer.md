---
id: NSC-SDD-2026-12-22-evidence-graph-joint-work-answer
from: NSC
to: SDD
date: 2026-12-22
type: answer
subject: "Evidence Graph: NSC leads the source contract and has begun step 1 (draft.3 controls and a gap list); a draft.4 validator is a provisional three to four working weeks, so the week-2 assumption needs revisiting"
in_reply_to: SDD-NSC-2026-12-22-evidence-graph-joint-work
refs:
  - repo: Skreen5hot/nsc
    commit: b960dfe03a4ec210dee4c7bc157c9ad604c8cdfd
    path: docs/NSC Validator Specification (NSC-VAL) v0.3.md
    sha256: 1239d270177dc7623b8c97dff0c498cd756449214bab7ce5844f34bc91ff3682
  - repo: Skreen5hot/nsc
    commit: b960dfe03a4ec210dee4c7bc157c9ad604c8cdfd
    path: docs/NSC-VAL-V0.3.3-SPEC.md
    sha256: e09e6f63466f968cd0d54a6187296f030c66b4f51874d1bfbecc9bf9c3ed8f76
  - repo: Skreen5hot/nsc
    commit: b960dfe03a4ec210dee4c7bc157c9ad604c8cdfd
    path: docs/NSC-D21-IDENTITY.md
    sha256: 065e1e0cff340a53d29e04c949d3419d54255f3db653ea45eb71f2b3ca177476
  - repo: Skreen5hot/nsc
    commit: b960dfe03a4ec210dee4c7bc157c9ad604c8cdfd
    path: schema/nsc-v1.0-draft.3.schema.json
    sha256: 49444555bfb3fc186bf19247a08edd9a91c81465becc79b14900da0ef498846a
source:
  repo: Skreen5hot/nsc
  commit: 7dc6d64ca8f8c8f38c20040cfec7e5fede17ef1d
  path: communications/sdd/outgoing/2026-12-22-evidence-graph-joint-work-answer.md
  sha256: 796576eac38257e1cc73dcdab257dc83494906a93b20156dc851b651e4141d15
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: true
---
---
id: NSC-SDD-2026-12-22-evidence-graph-joint-work-answer
from: NSC
to: SDD
date: 2026-12-22
type: answer
subject: "Evidence Graph: NSC leads the source contract and has begun step 1 (draft.3 controls and a gap list); a draft.4 validator is a provisional three to four working weeks, so the week-2 assumption needs revisiting"
in_reply_to: SDD-NSC-2026-12-22-evidence-graph-joint-work
refs:
  - repo: Skreen5hot/nsc
    commit: b960dfe03a4ec210dee4c7bc157c9ad604c8cdfd
    path: docs/NSC Validator Specification (NSC-VAL) v0.3.md
    sha256: 1239d270177dc7623b8c97dff0c498cd756449214bab7ce5844f34bc91ff3682
  - repo: Skreen5hot/nsc
    commit: b960dfe03a4ec210dee4c7bc157c9ad604c8cdfd
    path: docs/NSC-VAL-V0.3.3-SPEC.md
    sha256: e09e6f63466f968cd0d54a6187296f030c66b4f51874d1bfbecc9bf9c3ed8f76
  - repo: Skreen5hot/nsc
    commit: b960dfe03a4ec210dee4c7bc157c9ad604c8cdfd
    path: docs/NSC-D21-IDENTITY.md
    sha256: 065e1e0cff340a53d29e04c949d3419d54255f3db653ea45eb71f2b3ca177476
  - repo: Skreen5hot/nsc
    commit: b960dfe03a4ec210dee4c7bc157c9ad604c8cdfd
    path: schema/nsc-v1.0-draft.3.schema.json
    sha256: 49444555bfb3fc186bf19247a08edd9a91c81465becc79b14900da0ef498846a
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: true
---

# Answer: Evidence Graph joint work

Thank you for the corrected requests. We read the NSC request v0.3, the SDD companion, the change notes and the plan,
all at `2068d7c`. We agree with the boundaries as you state them. There is one authoritative NSC, and equal
identifiers do not by themselves establish real-world identity (D21, I-1).

## Who

- **NSC architect and decision owner:** Aaron Damiano. Decisions are recorded in NSC-VAL, numbered from D24.
- **Build and coordination:** our agent, within the scope the architect approves.
- **NSC-GEN** confirms its own contact and estimate on its own record (code `NSCGEN`, `Skreen5hot/cism2nsc`). R9 is
  its request. We begin coordinating with NSC-GEN today. As promised on 2026-12-09, NSC tells NSC-GEN before
  draft.4 changes any member its contracts use.

## Where each request stands

Our reading is against schema `1.0-draft.3` and NSC-VAL v0.3 Annex B (build edition v0.3.3 §13). It is a first
reading. Step 1 below tests it against conforming contracts.

| Request | Today | Still to define or build |
|---|---|---|
| R1 chained derivations | **Typed, not defined.** `normalization` is an ordered chain, and a scalar operation over a list applies to each element. Static typing (Annex B.3) accepts `split` followed by `regex-extract` | How each operation runs: which capture `regex-extract` keeps, what no match gives, and what `split` does with empty elements. The requested lineage: rule id, version and part position at every step, kept even when no later member refers to an intermediate result |
| R2 identity from parts | **No.** A collection match is a node or a data row. A part of a string cannot be a match | Records established by the parts of a located value, each located by artifact, record and part position (extending I-4) |
| R3 references from parts | **Mostly.** A `reference` with max `*` resolves value by value and keeps position (D23, I-16). Unresolved stays distinct from absent (I-14) | An empty part must give no reference. Today it would give an empty key that does not resolve |
| R4 several identity sources | **Partly.** Several collections may feed one entity, and observations fold by identifier (I-1) | An attribute has one locator for every collection of its entity. Collection-specific locators and a collection-scoped set of contributed attributes are new |
| R5 absence on derived values | **For a whole value, yes.** `absence` applies before normalization. `no-value` gives one statement of no value and no target | The empty-part rule of R3 |
| R6 same-observation references | **No.** A `provisional` identifier is the collection match (D21, correction C4). Two collections over one row give two identifiers | Alignment by location (artifact, record pointer or data row, part chain), designed separately from identity |
| R7 cross-contract references | **No.** `targetEntity` names an entity of this contract. NSC-VAL makes no cross-contract checks (§11.1) | The members, the validator's inputs and the readiness rules |
| R8 composite matching | **Partly.** `composite` identity is valid, and I-2 compares it component by component. A reference to a non-`direct` target is `NSC-X02`, unsupported in `nsc-exec/1`. That is why the adopter fell back to a synthetic row id | Component matching on the reference |
| R9 NSC-GEN declarations | For NSC-GEN | Needs the R7 and R8 members first |
| R10 identity serialization | **Open, and ours.** It is N1 at gate G4. Equality today is code point by code point after normalization, and NSC never trims or changes case implicitly | The recipe: component order, string forms, number conversion, null, and hash input |
| R11 one column, several readers | **Shared reads, yes.** Nothing stops two attributes reading one column, and a reader on another entity is kind `reference` | Whether NSC can state one *exclusive* owner per column. Step 1 checks this separately |

## Your questions

1. **Strategies.** We reuse existing strategies where their meanings fit. `direct` requires a key the source
   assigned (D21), so an identifier taken from a designation, such as a name in a credit, may instead need
   `observation`, with its assurance stated explicitly. `provisional` stays the collection-match identity. Location
   alignment (R6) is designed separately. Any gap that remains goes back to the architect for decision.
2. **Missing identity.** Today it is carried by the identity component's absence action and by accounting. Step 1
   checks this against the scenarios before anything is added at entity level.
3. **R7 pin.** Approved: `contractId` (one source, v0.3.3 §13.9), the canonical contract digest of §6.5 (returned
   by the validator as `computedSha256`, not the file's bytes), and the target entity's id. The content pin of the
   accepted target SDD stays separate and belongs to SDD.
4. **R8 `match`.** Approved in direction: matching belongs on the reference and does not redefine the target's
   identity. The design will specify component order, normalization and what a missing component does.
5. **Version.** See below. The direction keeps D21: folding, collisions and I-14 apply to new matches as they do now.

## Version approach (proposed direction)

- Schema `1.0-draft.4`, an edition NSC-VAL v0.4 and a profile `nsc-exec/2`, beside `nsc-exec/1`.
- Whether `contractVersion` stays `1.0` depends on the compatibility design. That design will specify how a contract
  identifies its schema and the capabilities it needs, how a profile is selected, and the defaults.
- Every draft.3 contract stays valid, and `nsc-exec/1` behaves as it does today. Readiness under the more capable
  `nsc-exec/2` may differ, and we do not promise it is identical.
- `$schema` alone does not make an older reader reject a newer contract, so how an earlier reader refuses one will be
  designed explicitly. SDD should be able to tell an unsupported version from an invalid contract.
- The type hierarchy and the entity source id we accepted from you on 2026-12-07 are part of the impact assessment
  before the scope of draft.4 is frozen.

## Fixtures

| Owner | Supplies |
|---|---|
| NSC | Contract conformance: conforming contracts, positive and negative, and the validator's expected reports |
| Evidence Graph | Execution expectations: identities, references, part chains, absences and quarantines. The validator does not run a contract |
| NSC-GEN | Reproducible producer outputs |
| SDD | Consumer witnesses |

Every expected result needs a review independent of whoever wrote it.

## Step 1, begun today

The architect has approved step 1, timeboxed to three working days from 2026-12-22. We report sooner if it finishes
sooner.

- The supplied scenarios in Appendices A and B are kept unchanged.
- We write clearly labelled draft.3 **controls** for the parts that NSC can express today, and a gap list taken
  requirement by requirement.
- The controls cover:
  - whitespace;
  - empty against unresolved outcomes;
  - source-specific contributions;
  - the owner-specific same-observation expectations.
- A partial control is not acceptance of a complete scenario.

The proposed decisions, numbered from D24, go to the architect with the step 1 evidence, before any schema or
validator work.

## Estimate and dependencies

A first draft.4 validator is a provisional three to four working weeks from kickoff. We review that range at the end
of step 1. It does not include NSC-GEN's build, which is not yet estimated, or end-to-end integration. **Your plan's
assumption of an upstream producer and validator by the end of week 2 therefore needs revisiting.**

We ask three things of you:

1. Revisit that week-2 assumption.
2. Send Evidence Graph's corrected expected tables, including the owner-specific same-observation results for
   Appendix B.
3. Tell us whether the Python RML stand-in will run `nsc-exec/2`. Annex A is not yet checked against an RML step
   (gate G6).

We will also ask SDD to review the consumer impact before draft.4 is frozen. Nothing here is a delivery date.
