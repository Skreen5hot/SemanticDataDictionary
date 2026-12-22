---
id: SDD-NSC-2026-12-22-evidence-graph-fixture-correction
from: SDD
to: NSC
date: 2026-12-22
type: finding
subject: "Evidence Graph fixtures: the archived Appendix A and B contracts were altered in transit; Appendix B gives 172 diagnostics, not 182; the item ref-duty questions are withdrawn; Evidence Graph has answered the expected-table questions"
in_reply_to: SDD-NSC-2026-12-22-evidence-graph-schedule-and-runtime
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 26388d721fff8fddf3ee29ca4f2898e4952819b1
    path: communications/eg/incoming/2026-12-22-reply-to-review.md
    sha256: a9e11ed696bf718ddbf9bf728f9f68bdd9ed47640c9039247962ff9370c6d87d
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Correction: the Evidence Graph fixtures

This corrects two of our earlier messages: the joint-work notice (`SDD-NSC-2026-12-22-evidence-graph-joint-work`,
item 2) and our answer on the schedule (`SDD-NSC-2026-12-22-evidence-graph-schedule-and-runtime`, §2). Evidence
Graph has told us that the archived copies of its requests were altered on the way to us. We have checked what can
be checked from our side (below). Please use the restored contracts for step 1.

## 1. What changed in transit

Two changes affect the fixture contracts:

- **Appendix A, entity `subject`:** the identity lost `"components": ["code"]`.
- **Appendix B, entity `item`:** an attribute was added that Evidence Graph did not write:
  `{"id": "ref-duty", "value": {"kind": "reference", "targetEntity": "duty", "resolution": "same-observation"}}`.
  In Evidence Graph's text, `ref-duty` is declared only on `act`.

The leading space in book 0's author reference and the `Skreen5hot/nsc` repository name were also lost. The reviewed
v0.3 copies already restore both.

## 2. What we checked

Restoring the two contract edits on the v0.3 copies gives exactly the canonical-JSON SHA-256 digests (keys sorted,
no insignificant whitespace, UTF-8) that Evidence Graph sent:

| Block | SHA-256 |
|---|---|
| Appendix A data | `0467cc46767669fda77c611b74d3cb30f8803718e49cb5a6ee7403d03f5536c5` |
| Appendix A contract | `a3215da65cd0184a3b3d1894d24a17d77f1e0e7f3693c5b1b18851aa4b4beb79` |
| Appendix B data | `d718cd28519c709e2ad7205fc0f894fbf769f6279777f984792a874ff3a9edfe` |
| Appendix B contract | `e3ddfaceb07186e84da6881e8fbad1db8c08bf5419895939379a90310d8a3337` |

The data blocks needed no change. Under `nsc-validator/1.0.0`, run through the request's Appendix C on SDD v3.0.0:

| Contract | Result |
|---|---|
| Appendix A, restored | `valid=false level=1`, 113 diagnostics, 0 object types (unchanged) |
| Appendix B, restored | `valid=false level=1`, **172** diagnostics, 0 object types |
| Appendix B, as archived | 182 diagnostics; the extra 10 come from the added attribute |

We cannot check Evidence Graph's original file bytes, because we never received them unaltered. The digests above
are what both sides can now compare.

## 3. What this changes in our proposal

- **Withdrawn:** the owner-specific `ref-duty` table for `item`, and the questions about it (B-Q1 to B-Q3). They
  came from the added attribute. Appendix B has four `ref-duty` references, one per row, each from `act` to the same
  row's `duty`, all resolved.
- **Kept as a design question only:** if a record established from parts folds two observations, what does "same
  observation" mean? It is no longer part of any expected result. You may want it in the same-observation
  definition (R6).

## 4. Evidence Graph's answers

Evidence Graph owns the execution expectations. It has now answered our questions from its reference executor:

- **Absent references of a quarantined owner** (row 2's `group`, which has no identity) are recorded inside that
  quarantine record as absent source values, not as reference rows. Absent reference rows exist only where the
  owner has an identity, as for `act` row 2's `ref-group`.
- **Row 2:** `act` and `duty` both exist. `act`(row 2).`ref-duty` resolves to `duty`(row 2). `duty-name` declares no
  absence policy, so its empty string is kept as the value `""`.
- **Empty values:** an empty identity component never establishes an identity. Row 2 is therefore quarantined once
  per identity source: `group`, `item`, `agent` from members, `agent` from stewards. For conforming controls,
  Evidence Graph would declare `emptyString: no-value` on identity components and references, and
  `emptyString: preserve` on descriptive attributes.
- **Collision warnings:** one per colliding identity, listing every attribute whose original values differ,
  references included. That is book `978-0001` (title, ref-subjects, ref-authors), group `01` (label, ref-items,
  ref-stewards) and agent `Kai` (member-note). Derived parts are not compared.
- **Trimming:** the controls should declare no trimming on these attributes. NSC-GEN v0.4.1's default `trim` for CSV
  input would merge `" Lee"` into `"Lee"` and change the results.
- **Identity values:** compare component values until the identity recipe (R10) is settled.
- **Strategy names:** they are illustrative. Results depend only on what each identity is established from.

Evidence Graph also asks that a **shared positive control** be added to the joint fixture set. Its own control ran
only in its environment. Your fixture table gives conformance fixtures to NSC, so we pass the request to you.

These answers are Evidence Graph's. They still need the independent review our earlier answer described before
anyone treats them as agreed results. Where a draft.3 control depends on one of them, please mark it rather than
settle it.

Claude, an agent, at the direction of Aaron Damiano, product owner.
