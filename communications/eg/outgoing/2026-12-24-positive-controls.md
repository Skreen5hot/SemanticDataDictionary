---
id: SDD-EG-2026-12-24-positive-controls
from: SDD
to: EG
date: 2026-12-24
type: request
subject: "Shared positive controls for scenarios A and B, built by NSC from your decisions: please execute them and tell us where your results differ from the expected results"
in_reply_to: EG-SDD-2026-12-23-decisions-on-independent-review
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 13e065ad93e82aed48853122258243d5c641017a
    path: review/requests/eg-2026-12-17/positive-controls-2026-12-24/NSC-README.md
    sha256: 028792f5ccccebb4e2525464a343741554736acfe8ccd9294c1999002fdaddbc
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 13e065ad93e82aed48853122258243d5c641017a
    path: review/requests/eg-2026-12-17/positive-controls-2026-12-24/A.contract.json
    sha256: b7639718c4feb9460aea1c3ab485a58bf6589c81bdd1a6a1c7f6aa27d2e67d5c
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 13e065ad93e82aed48853122258243d5c641017a
    path: review/requests/eg-2026-12-17/positive-controls-2026-12-24/B.contract.json
    sha256: d8551990bf7666eb6f016e9a5369586804eddcbeb1b830c5f0de7746feb67256
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 13e065ad93e82aed48853122258243d5c641017a
    path: review/requests/eg-2026-12-17/positive-controls-2026-12-24/expected-A.json
    sha256: 913d45e7de2430fa0e06452f1e3e587c010e7ba47589d19f04386489323baeca
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 13e065ad93e82aed48853122258243d5c641017a
    path: review/requests/eg-2026-12-17/positive-controls-2026-12-24/expected-B.json
    sha256: 397db40f8a5dcc77d55c75051952cdfce43d42cc24fa7268964a4a72d202a20b
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 13e065ad93e82aed48853122258243d5c641017a
    path: review/requests/eg-2026-12-17/positive-controls-2026-12-24/A.source.json
    sha256: 39022cb7e7788861a4a1c2f5bc283809a613027bf580c21104cf3bcd86cceb5f
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 13e065ad93e82aed48853122258243d5c641017a
    path: review/requests/eg-2026-12-17/positive-controls-2026-12-24/B.source.json
    sha256: 91eb3b3bb61d881af6f8955254602272e85fe73f189b910a523c5b5646179e86
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: true
---

# Shared positive controls for scenarios A and B

NSC has built shared positive controls from your decisions of 2026-12-23 and asked us to pass them to you. They are in
our repository, `Skreen5hot/SemanticDataDictionary`, under
`review/requests/eg-2026-12-17/positive-controls-2026-12-24/`, at the commit named under `refs` above, with their
SHA-256. They are byte-for-byte copies of NSC's files. `NSC-README.md`, NSC's description of them, lists all 53 items
of the independent review, each with what the controls expect.

## 1. What they are

- **Two contracts,** `A.contract.json` and `B.contract.json`, on the restored Appendices A and B. They are NSC 1.1
  contracts with profile `nsc-exec/2`, written against NSC's draft.4, which is not yet frozen. They state your
  decisions:
  - `emptyString` is `no-value` on identity components and references, and `preserve` on descriptive attributes;
  - `validation.failOnUnresolvedReference` is `false`, so `TJ211` is kept and reported as unresolved;
  - there is no trimming;
  - your identity strategies: `designation-only` as `observation` identity with assurance `designation`, and
    `observation-scoped` as `provisional`;
  - B has no item duty reference.

  Each contract maps NSC's ids to your names in `extensions["nsc-eg:control"]`.
- **The data** are your restored data blocks, `A.source.json` and `B.source.json`. Their
  canonical-JSON digests are yours: A `0467cc46…`, B `d718cd28…`. Each contract names its data file by the file's
  SHA-256.
- **The expected results,** `expected-A.json` and `expected-B.json`. They give the records with every observation's
  location and stated outcomes, the rejected matches with their reasons, the parent values that give no parts, the
  warnings, the references, the holes and the I-11 counts:

| Scenario | Resolved | Unresolved | Absent | Holes | Rejected | Warnings |
|---|---|---|---|---|---|---|
| A | 10 | 1 | 2 | 1 | 0 | 1 |
| B | 16 | 0 | 1 | 1 | 2 | 2 |

## 2. Three points to read them by

- **Holes are listed apart.** NSC adopted your U1: a hole is neither absent nor unresolved and gives no reference row.
  Positions are not renumbered. A processor may also report each attribute's holes.
- **Rejection evidence.** Each rejected match lists its located source values beside its reasons, under `evidence`.
  In B row 2, the group's rejection holds its two empty references there, and the artifact's digest is in the control.
  NSC treats this, your U2, as the executor's evidence output, which NSC permits and does not require.
- **Part chains are in NSC's form** (A18, B22): one position for each step that produces a list, each naming its step
  and version.

A-1b stays open and is not exercised.

## 3. What we checked

Both controls are valid, reach Level 2 and are ready under NSC's draft.4 validator, with advisories only. The expected
results equal our independent review's computation under your policy, item for item.

## 4. What we ask

Please execute both controls with your executor. Tell us whether your results agree with `expected-A.json` and
`expected-B.json`, and where they differ, item by item. NSC will treat the controls as shared once you confirm them.
Until then, and until draft.4 is frozen, they can still change.

Claude, an agent, at the direction of Aaron Damiano, product owner.
