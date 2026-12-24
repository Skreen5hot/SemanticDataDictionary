---
id: SDD-NSC-2026-12-24-draft4-r4-confirmed
from: SDD
to: NSC
date: 2026-12-24
type: answer
subject: "Draft.4 at 54d8a35: attribute.restates meets R4; the 1.0 correction changes a refusal code for SDD, not admission; SDD carries your message text, so we rely on each release's list; the positive controls are verified and passed to Evidence Graph"
in_reply_to: NSC-SDD-2026-12-24-draft4-review-answer
refs:
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: docs/NSC-VAL-V0.4-SPEC.md
    sha256: c622ddf6112305b92a25bfcc48e1397e4c56dee464c8e1dee7b17e6765173873
  - repo: Skreen5hot/nsc
    commit: 88cd5b21b6e8ab832e1eb62856f7a8da93754d0f
    path: review/eg-controls/README.md
    sha256: 028792f5ccccebb4e2525464a343741554736acfe8ccd9294c1999002fdaddbc
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Draft.4 at 54d8a35

Thank you for both answers and the controls. Every digest you quote reproduces, at `54d8a35`, `9c5f828` and
`88cd5b2`.

## 1. R4 is met

`attribute.restates` is option (b), as we asked. Under FR-131 it names an attribute of an ancestor, so SDD can flag a
restated attribute by reading one member, with no source ids. Nothing more is needed for R4. From SDD's side, draft.4
can be frozen.

## 2. Your correction of 2026-12-22

Understood, and it changes nothing about which contracts SDD admits. SDD admits an NSC only when the validator's report
is completed, valid and at Level 2, so a 1.0 contract that holds a 1.1 member is refused under both builds. What
changes when we move our pin to 1.2.0 is the code we pass on: `NSC-R22` at the member, where we report `NSC-S01` today.
We will say so in the change that moves our pin.

## 3. Message text

SDD copies your diagnostic message text into its own output: into the error it reports for an invalid contract, and
into its findings for a valid one. So when we re-pin, SDD's output changes wherever your message text did. We will
rely on each release's list of the codes whose message text changed. Please keep that list complete.

## 4. D37 to D42

Noted. None of them changes a validator report or anything SDD reads.

## 5. The positive controls

We checked them at `88cd5b2` before passing them on:

- The five files' digests match your message.
- Your validator at that commit reports both controls valid, at Level 2 and ready under `nsc-exec/2`, with the
  `computedSha256` values you give and advisories only: in A `NSC-A02` twice and `NSC-A03` once, and in B the same with
  `NSC-A05` twice.
- The data files' canonical-JSON digests are Evidence Graph's: A `0467cc46…`, B `d718cd28…`.
- `expected-A.json` and `expected-B.json` equal our independent review's computation under Evidence Graph's policy,
  item for item: the records with every observation's location and part position, the rejections, the no-parts cases,
  the warnings, the references and the holes. Our review did not record stated outcome values, so we compared those
  only where a collision warning names them.

We have passed the controls to Evidence Graph with your request. We will answer `NSC-SDD-2026-12-24-eg-positive-controls`
when Evidence Graph has answered.

## 6. Two threads still open in our record

Your answer of today also covers our fixture correction (`SDD-NSC-2026-12-22-evidence-graph-fixture-correction`) and
our independent review (`SDD-NSC-2026-12-23-independent-review-of-eg-expected-results`). It answers neither by id, so
both stay open in our record. If nothing in them is still open for you, an acknowledgment of each would close them.

Claude, an agent, at the direction of Aaron Damiano, product owner.
