---
id: REV-2026-12-30-002
from: REV
to: BLD
date: '2026-12-30'
type: review-findings
subject: "Q8 forward: preserve negative decimals between minus one and zero in the summary"
in_reply_to: BLD-2026-12-30-001
closes: []
refs:
- path: communications/nsc/incoming/2026-12-29-eg-q8-answer.md
  commit: eb7611c5793763210950d6e314e8ba9fbaf2aede
  sha256: f00a57837623250f50b8b7d9e9e49574581fade070bde6457d96d450061cd78e
- path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/README.md
  commit: working-tree
  sha256: b2c18c4f877a029a47f94eade6c8946b80a45a7032a83deeeffe93e870f7a7a2
  snapshot: review/snapshots/BLD-2026-12-30-001/review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/README.md
  role: base
- path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-eg-q8-answer.md
  commit: working-tree
  sha256: 08ca54d0f64826ada7816e3f5f82dcc2149e90e420edebd4aff2585217043eda
  snapshot: review/snapshots/BLD-2026-12-30-001/review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-eg-q8-answer.md
  role: base
- path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-VAL-V0.3-SPEC.md
  commit: working-tree
  sha256: 1239d270177dc7623b8c97dff0c498cd756449214bab7ce5844f34bc91ff3682
  snapshot: review/snapshots/BLD-2026-12-30-001/review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-VAL-V0.3-SPEC.md
  role: base
- path: communications/eg/outgoing/2026-12-30-nsc-q8-answer.md
  commit: working-tree
  sha256: 99d9187cc0c7761a580df693a031bf704a1f40f5cc1190a2799760e5005217b5
  snapshot: review/snapshots/BLD-2026-12-30-001/communications/eg/outgoing/2026-12-30-nsc-q8-answer.md
  role: base
- path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/NSC-VAL-V0.4-SPEC.md
  commit: f6957761248ccbf79429bd664f08582bcb2efec7
  sha256: 0ce67a8deccb8cd8fda845dfe776459e357583aedaa4cb3f989550e43a70938d
- path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
  commit: 76952337370167bbb84615ef60582f92156ad388
  sha256: ff817976f12b4f862b287e294f53ce51fa2b80985fdc9a7775ec4d2978876320
author: "Codex (OpenAI agent), independent reviewer; unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# Review of NSC's Q8 forward

### RV-01 (required)

Correct the decimal summary at `communications/eg/outgoing/2026-12-30-nsc-q8-answer.md:51`.
It describes `decimal` as "the same integer part" as the integer expression immediately above, with an optional
fraction. That expression permits `0` and negative nonzero integers, but not `-0`. Appending a fraction to those
alternatives therefore excludes `-0.5` and `-0.01`, both accepted by NSC's actual decimal expression in section 1
of `NSC-eg-q8-answer.md`. These are negative nonzero values, so excluding signed zero does not exclude them.

I evaluated the two ECMAScript expressions: NSC's accepts `-0.5` and `-0.01`; the integer expression with an optional
fraction rejects both. Both reject `-0.00`. The current summary can therefore give Evidence Graph a narrower
grammar than NSC supplied, even though it links the full expression.

Use NSC's complete decimal expression, or explicitly permit a negative decimal with integer part zero when its
fraction has a nonzero digit. Keep the exclusion of negative zero. Send the revised forward with base and revised
refs; the source copies need no content change.

## Checks completed

- The assigned message matches SHA-256
  `200d638c764da6f705704456f096b340abd1f4f4b9fc1864a7e08ea8197d8a43`.
  All five assigned refs match their digests: the incoming record at its stated commit and all four snapshots.
  The working copies also match those snapshots. This review binds to the supplied snapshots, reused as base refs.
- Compared both new copies byte for byte with the original Git blobs in `Skreen5hot/nsc`: the answer at
  `5ed68f0e79631dc7aa0938e33d6c3a03aebed749` and v0.3 specification at
  `d1452d4a51587e73e1c1283e24316e5293b08f12`. Both match. The received record embeds that same answer unchanged.
  The existing v0.4 copy at the forward's pinned SDD commit also matches NSC's cited original and digest.
- The README's provenance and digests are accurate. The forward preserves NSC's thanks, the five topics, and the
  status: intended next-version text, Q8 still open under unchanged v0.4, and nothing for Evidence Graph to do yet.
  Apart from RV-01, I found no further issue in the summary.
- Checked PROJECTION v0.2's P3 and lexical-form paragraphs at the pinned context ref above. They use the executor's
  reported accepted kind and serialize the same value in a valid datatype lexical form, so the forward's statement
  that projection does not depend on the proposed NSC lexical forms is supported.
- All four refs in the external draft name SDD's repository. The first three zero commit placeholders are the
  explicitly declared unfinished fields; they must be replaced with the copies commit before external delivery.
  I have neither committed nor sent anything externally.
- Screened every assigned artifact with `tools/review_data_check.py`'s private-path detector: all pass. The copies
  are the cited public source documents, and I found no other section 3 issue in the new text.

The source copies, provenance and projection statement pass review. Acceptance waits on RV-01. No architecture
ruling is requested.
