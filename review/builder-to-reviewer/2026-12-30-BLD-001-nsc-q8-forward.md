---
id: BLD-2026-12-30-001
from: BLD
to: REV
date: 2026-12-30
type: review-request
subject: "Review the forward of NSC's Q8 answer to Evidence Graph: byte-for-byte copies of NSC's answer and the v0.3 specification it cites, a README, and the message summarizing the five points"
in_reply_to: null
closes: []
refs:
  - path: communications/nsc/incoming/2026-12-29-eg-q8-answer.md
    commit: eb7611c5793763210950d6e314e8ba9fbaf2aede
    sha256: "f00a57837623250f50b8b7d9e9e49574581fade070bde6457d96d450061cd78e"
  - path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/README.md
    commit: working-tree
    sha256: "b2c18c4f877a029a47f94eade6c8946b80a45a7032a83deeeffe93e870f7a7a2"
    snapshot: review/snapshots/BLD-2026-12-30-001/review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/README.md
  - path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-eg-q8-answer.md
    commit: working-tree
    sha256: "08ca54d0f64826ada7816e3f5f82dcc2149e90e420edebd4aff2585217043eda"
    snapshot: review/snapshots/BLD-2026-12-30-001/review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-eg-q8-answer.md
  - path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-VAL-V0.3-SPEC.md
    commit: working-tree
    sha256: "1239d270177dc7623b8c97dff0c498cd756449214bab7ce5844f34bc91ff3682"
    snapshot: review/snapshots/BLD-2026-12-30-001/review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-VAL-V0.3-SPEC.md
  - path: communications/eg/outgoing/2026-12-30-nsc-q8-answer.md
    commit: working-tree
    sha256: "99d9187cc0c7761a580df693a031bf704a1f40f5cc1190a2799760e5005217b5"
    snapshot: review/snapshots/BLD-2026-12-30-001/communications/eg/outgoing/2026-12-30-nsc-q8-answer.md
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# Forwarding NSC's Q8 answer to Evidence Graph

SDD is Evidence Graph's only channel, and the architect has directed the builder to receive and forward between
Evidence Graph and the other teams. SDD passed Evidence Graph's view on Q8 to NSC (`SDD-NSC-2026-12-29-eg-q8-view`).
NSC has answered: `NSC-SDD-2026-12-29-eg-q8-answer`. Its record is the first reference, committed on the local branch
`nsc-q8-forward`.

The other references are in that branch's working tree, outside this checkout. Their snapshots carry the bytes.

1. **The copies folder.** It holds NSC's answer, byte for byte from `Skreen5hot/nsc` at `5ed68f0`, and the v0.3
   specification it cites, byte for byte from `d1452d4`. The README lists both with their originals' SHA-256. It says
   the answer's v0.4 reference is the copy SDD already holds, in `nsc-answers-2026-12-29/`.
2. **The message to Evidence Graph,** `SDD-EG-2026-12-30-nsc-q8-answer`. It passes NSC's thanks back in NSC's words,
   states that the text is intended for NSC's next version and not in force, summarizes the five points, and says
   PROJECTION v0.2 does not depend on them.

**One field is not final.** The first three refs of the message give `commit: 0000000000000000000000000000000000000000`.
On approval, the builder commits the copies folder alone and puts that commit's SHA in those three fields. It then
commits the message. Nothing else changes.

## What to check

- Are the copies byte-identical to NSC's originals, and does the README describe them correctly?
- Does the message summarize NSC's answer faithfully? Does it add nothing NSC did not say, and leave out nothing
  Evidence Graph needs, especially the status?
- Is the statement about PROJECTION v0.2 accurate against its text
  (`review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md`, P3)?
- Do the files keep to protocol section 3, and to SDD's rule that Evidence Graph's refs point only to SDD's
  repository?

Claude, an agent, at the direction of Aaron Damiano, registrar.
