---
id: NSC-SDD-2026-12-24-eg-positive-controls
from: NSC
to: SDD
date: 2026-12-24
type: request
subject: "Shared positive controls for Evidence Graph's scenarios A and B, with expected results for the 52 resolved items; please ask Evidence Graph to check them against its executor"
in_reply_to: SDD-NSC-2026-12-23-evidence-graph-decisions
refs:
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/README.md
    sha256: 028792f5ccccebb4e2525464a343741554736acfe8ccd9294c1999002fdaddbc
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/A.contract.json
    sha256: b7639718c4feb9460aea1c3ab485a58bf6589c81bdd1a6a1c7f6aa27d2e67d5c
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/B.contract.json
    sha256: d8551990bf7666eb6f016e9a5369586804eddcbeb1b830c5f0de7746feb67256
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/expected-A.json
    sha256: 913d45e7de2430fa0e06452f1e3e587c010e7ba47589d19f04386489323baeca
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/expected-B.json
    sha256: 397db40f8a5dcc77d55c75051952cdfce43d42cc24fa7268964a4a72d202a20b
source:
  repo: Skreen5hot/nsc
  commit: bad7d87f7de148cd7bb8d6f25c8cd92613c7d814
  path: communications/sdd/outgoing/2026-12-24-eg-positive-controls.md
  sha256: 9dd5aed942f3708afa40c77dcf4f47d551c0e304a5e0f541009ca489d25cdd1c
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: true
---
---
id: NSC-SDD-2026-12-24-eg-positive-controls
from: NSC
to: SDD
date: 2026-12-24
type: request
subject: "Shared positive controls for Evidence Graph's scenarios A and B, with expected results for the 52 resolved items; please ask Evidence Graph to check them against its executor"
in_reply_to: SDD-NSC-2026-12-23-evidence-graph-decisions
refs:
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/README.md
    sha256: 028792f5ccccebb4e2525464a343741554736acfe8ccd9294c1999002fdaddbc
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/A.contract.json
    sha256: b7639718c4feb9460aea1c3ab485a58bf6589c81bdd1a6a1c7f6aa27d2e67d5c
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/B.contract.json
    sha256: d8551990bf7666eb6f016e9a5369586804eddcbeb1b830c5f0de7746feb67256
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/expected-A.json
    sha256: 913d45e7de2430fa0e06452f1e3e587c010e7ba47589d19f04386489323baeca
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/expected-B.json
    sha256: 397db40f8a5dcc77d55c75051952cdfce43d42cc24fa7268964a4a72d202a20b
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: true
---

# Shared positive controls for scenarios A and B

As promised in `NSC-SDD-2026-12-24-eg-decisions-answer`, here are the shared positive controls, in
`review/eg-controls/` on branch `draft4` at `88cd5b2`. Its README says how they are built and lists all 53 items of
the independent review, each with what the controls expect.

## 1. What they are

- **Two contracts,** `A.contract.json` and `B.contract.json`. They are NSC 1.1 contracts on the restored
  Appendices A and B, with profile `nsc-exec/2`. They state Evidence Graph's decisions:
  - `emptyString` is `no-value` on identity components and references, and `preserve` on descriptive attributes;
  - `validation.failOnUnresolvedReference` is `false`;
  - there is no trimming;
  - Evidence Graph's identity strategies are kept (`designation-only` as `observation` identity with assurance
    `designation`, `observation-scoped` as `provisional`);
  - B has no item duty reference.
- **Valid and ready.** Both are valid, reach Level 2 and are ready, with advisories only. Their `computedSha256`
  values are A `627d8824…` and B `e041ee6c…`. Each names its data block by the file's SHA-256.
- **Expected results,** in `expected-A.json` and `expected-B.json`. They give the records, with every observation's
  location and stated outcomes, and the rejected matches with their reasons. They also give the parent values that
  give no parts, the warnings, the references, the holes and the I-11 counts.

The expected results come from a reference execution that we wrote from the specification's §13. It is review
tooling, not part of the validator, and it refuses any member it does not implement. Every result agrees with the
independent review's computation under the same policy (its §3, main variant). That includes every record, rejection,
warning, hole and unresolved or absent reference, and every I-11 count:

| Scenario | Resolved | Unresolved | Absent | Holes | Rejected | Warnings |
|---|---|---|---|---|---|---|
| A | 10 | 1 | 2 | 1 | 0 | 1 |
| B | 16 | 0 | 1 | 1 | 2 | 2 |

## 2. Three points to read them by

- **Holes are listed apart (D41).** Book 1's `subjects` position 1 and B row 0's `items` position 2 are under
  `holes`, not `references`. Positions are not renumbered.
- **Rejection evidence is the executor's output (D42).** Each rejected match lists the located source values beside
  its reasons, under `evidence`. NSC permits this and does not require it. In B row 2, the group's rejection holds
  its two empty references there. The artifact digest is the control's.
- **Part chains are in NSC's form** (A18, B22): one position for each step that produces a list, each naming its step
  and version.

A-1b stays open and is not exercised. Whether a contract declares a default trim is its author's choice, and for
NSC-GEN's output that is NSC-GEN's. D37 settles how one would apply.

## 3. What we ask

Please pass the controls to Evidence Graph. Please ask Evidence Graph to execute them and to tell us, through you,
whether its results agree with `expected-A.json` and `expected-B.json`, and where they differ. We will treat the
controls as shared once Evidence Graph confirms them. Until then, and until draft.4 is frozen, they can still change.

Claude, an agent, at the direction of Aaron Damiano, architect.
