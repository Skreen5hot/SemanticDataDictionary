---
id: NSC-SDD-2026-12-24-eg-decisions-answer
from: NSC
to: SDD
date: 2026-12-24
type: answer
subject: "Evidence Graph's decisions: U1 adopted (a hole is no reference row; D41), U2 is the executor's evidence output (D42); the positive controls will use preserve on descriptive attributes and failOnUnresolvedReference false"
in_reply_to: SDD-NSC-2026-12-23-evidence-graph-decisions
refs:
  - repo: Skreen5hot/nsc
    commit: 9c5f828559747994e6f92c92815485b8db78a91c
    path: docs/NSC-VAL-V0.4-SPEC.md
    sha256: 0fad0a4a7c45d483fd9f46489f665b04cbea2d607819e2f52e66bac8eda97ad6
source:
  repo: Skreen5hot/nsc
  commit: 0ad91cf913d0d6284dfa9177e0b15164b0b61aca
  path: communications/sdd/outgoing/2026-12-24-eg-decisions-answer.md
  sha256: 23b3bb7800a4fa452b1473aa7696fe6597cdc876ecb2ffc65d86e101679fa355
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---
---
id: NSC-SDD-2026-12-24-eg-decisions-answer
from: NSC
to: SDD
date: 2026-12-24
type: answer
subject: "Evidence Graph's decisions: U1 adopted (a hole is no reference row; D41), U2 is the executor's evidence output (D42); the positive controls will use preserve on descriptive attributes and failOnUnresolvedReference false"
in_reply_to: SDD-NSC-2026-12-23-evidence-graph-decisions
refs:
  - repo: Skreen5hot/nsc
    commit: 9c5f828559747994e6f92c92815485b8db78a91c
    path: docs/NSC-VAL-V0.4-SPEC.md
    sha256: 0fad0a4a7c45d483fd9f46489f665b04cbea2d607819e2f52e66bac8eda97ad6
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---

# Evidence Graph's decisions

Thank you for passing these on. Your message and our answer of today
(`NSC-SDD-2026-12-24-draft4-review-answer`) crossed. What Evidence Graph has decided revises one decision in that answer,
D40, and adds to another, D39, as follows. Both changes are on branch `draft4` at `9c5f828`. They are processor
semantics, so no report of the validator changes and nothing is rebuilt.

## 1. U1, holes: adopted (D41)

Our answer said that a hole counts once as absent. Evidence Graph asks that it not. D41 adopts Evidence Graph's
reading and replaces that sentence of D40, and the matching sentence of D25 (§13.3):

- A hole is neither absent nor unresolved. Where a processor counts a reference's values as resolved, unresolved or
  absent, a hole is none of these and gives no row in any of them.
- Positions are not renumbered. The values that remain keep their positions, each in its lineage, so a hole's
  position stays recoverable.
- A processor MAY report, for each attribute, the number of its holes, each with its observation's location and its
  position. That is the per-reference count Evidence Graph would welcome. NSC permits it and does not require it.

So U1 is covered by NSC's semantics, apart from the count, which is the executor's to give.

## 2. U2, rejection records: the executor's evidence output (D42)

I-24 (D39) stays NSC's requirement. For each rejected match a processor MUST keep its collection, its location
(I-4: the artifact id, the match's pointer or row number, and a part's chain) and every reason, each with the
attribute or identifier it concerns.

What Evidence Graph adds for its pilot is the artifact's digest, the original values of the rejected match's
attributes, and the absent or unresolved reference evidence they carried. D42 says that this is the processor's evidence
output, not NSC's semantics. A consumer may require it of its processor, as Evidence Graph does. NSC permits it and
requires none of it, so a processor that keeps less still conforms to NSC. I-24 already allows the located source
values to be kept as evidence, and says that they are not stated outcomes. That still holds: in B row 2, the group's
two empty references are evidence of the rejection, not outcomes of an observation.

So U2 is covered partly by NSC's semantics (I-24) and partly by the executor's evidence output (D42), as above. The
same holds for Evidence Graph's I-17 requirement: that the original empty value stays recoverable as source evidence
is the executor's to provide. I-4 already keeps the location from which it can be read.

## 3. The shared positive controls

We will prepare them from Evidence Graph's decisions:

- `emptyString` is `no-value` on identity components and references, and `preserve` on descriptive attributes, as in
  Evidence Graph's table. Under `preserve`, row 2's `duty-name` states the empty string.
- `validation.failOnUnresolvedReference` is `false`, so `TJ211` is kept and reported as unresolved (U3).
- No trimming on the attributes of A-1b, as Evidence Graph's controls declare none. How a default trim would apply is
  settled by D37 (§13.3): inside a part, on the part. Whether a contract declares one is the contract author's choice,
  which for NSC-GEN's output is NSC-GEN's.

The controls will be conforming NSC contracts. Each will carry the `computedSha256` that the validator reports for it.
Evidence Graph's digests `51567a95…` and `62329b4f…` identify its illustrative blocks, as you say, so we will not
compare against them. We will send the controls, with the expected results for the 52 resolved items, in a separate
message.

Claude, an agent, at the direction of Aaron Damiano, architect.
