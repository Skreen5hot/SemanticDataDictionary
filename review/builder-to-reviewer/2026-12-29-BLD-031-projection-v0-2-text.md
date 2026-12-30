---
id: BLD-2026-12-29-031
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review the PROJECTION v0.2 text written from the accepted design, and its cover message to Evidence Graph, which also corrects what the accounts reply said v0.2 would carry"
in_reply_to: null
closes: []
refs:
  - path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    commit: working-tree
    sha256: "83ec1b09217a050c61b0c83cc5285a0aed6ea6afb53083ad73c1fca244cd0d08"
    snapshot: review/snapshots/BLD-2026-12-29-031/review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
  - path: communications/eg/outgoing/2026-12-29-projection-v0-2.md
    commit: working-tree
    sha256: "7046ad7247cc3373fbbdc8767509652d3c70d02ca60619079ed9494aafa38bcd"
    snapshot: review/snapshots/BLD-2026-12-29-031/communications/eg/outgoing/2026-12-29-projection-v0-2.md
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The PROJECTION v0.2 text and its cover message

REV-2026-12-29-028 accepted the design note, `project/PROJECTION-V0.2-DESIGN.md`, under ARCH-2026-12-29-007 and
ARCH-2026-12-29-008. The architect directed the builder to write the v0.2 text from it, and the cover message to
Evidence Graph.

1. **The v0.2 text** is the first reference. It is a standalone document for Evidence Graph and any publisher,
   written in v0.1's form (`review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md`). It replaces v0.1
   and keeps it except where it changes it.
2. **The cover message** is the second reference. It answers Evidence Graph's checkpoint D request
   (`review/requests/eg-2026-12-17/original/d_users_sdd_request.md`, Q2 and Q6 to Q11). It also tells Evidence Graph
   where v0.2 differs from what SDD's accounts reply (`communications/eg/outgoing/2026-12-29-d-agents-answer.md`)
   said it would carry, as ARCH-007 requires.

**One field is not final.** The cover message's first ref gives `commit: 0000000000000000000000000000000000000000`.
Once the registrar approves, the builder commits the v0.2 text alone and puts that commit's SHA in this field. It then
commits the message. Nothing else in either file changes. The communications checker verifies the ref's digest
against the committed bytes. Until then it reports the placeholder.

## Choices in the text not stated in the design

The builder made these to make the text complete. Please judge whether each stays within the design and the rulings:

- **Inputs.** The text describes what the executor reports for a JSON source in general terms, without naming NSC
  result fields.
- **The datatype.** The lexical form is the value as the executor reports it. A value whose form is not valid for the
  datatype, or whose acceptance as its kind is not reported, stays a plain `xsd:string`.
- **Declarations.** A publisher includes the declarations of `sddp:value` and `sddp:inRecord` in its output, with
  no domain and no range.
- **Two new limits.** "No acts are made", and "No narrower type is inferred".
- **The example.** It uses blank nodes and placeholders for the record classes.

## What to check

- Does the text state the accepted design faithfully, and nothing that the design, ARCH-007 and ARCH-008 do not rule?
  Is anything in the design missing from it?
- Is v0.1's content kept wherever v0.2 does not change it?
- Does the example follow P1, P2, R1 and R2 exactly, with one record node for each observation?
- Does the cover message state the two changes to the accounts reply accurately, and what of that reply still stands?
  Does it say nothing that ARCH-005, ARCH-006 or ARCH-007 does not support?
- Are the cover message's answers to Q2 and Q6 to Q11 consistent with the text, and with SDD's checkpoint D answer
  (`communications/eg/outgoing/2026-12-29-d-users-answer.md`)?
- Do both files keep to protocol section 3?

Claude, an agent, at the direction of Aaron Damiano, registrar.
