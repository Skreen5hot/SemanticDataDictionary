# Registrar direction, 2026-12-20 (second): merge prop-009; bring main into prop-008; the decision round

**From:** Aaron Damiano, registrar and product owner, through Codex as Reviewer, addressed to the Builder.
**Recorded by:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction), 2026-12-20, from the
text pasted into the session in reply to the closeout of the direction of 2026-12-20. The text below is verbatim.

---

Builder — complete the work in this order.

1. Merge prop-009 at e8c4fb1.

This approves its merge and the public page changing to rc.3 47a82a54. Release tagging remains held. Preserve the distinction between automated checks and Aaron’s hand checks.

2. Bring main into prop-008.

Confirm that integration preserves candidate 5826d9b0 byte for byte. Report any unexpected product change.

Keep prop-008 out of public main until the remaining decision round is complete:
- Q-M8-6: choose C. Reject thing follows what would actually be saved. It must preserve an explicit acceptance that now maps the attribute to another thing. A new proposal alone does not replace a carried acceptance.
- Q-M8-13: choose A, including merges and splits. Clearly show when a carried mapping will instead be saved open. Include it in Build prompt. Undo restores its carried status when no new mapping decision has been made. Do not invent or transfer acceptance attribution.
- Adopt Q-M8-3 A, Q-M8-4 A, Q-M8-7 A and Q-M8-8 A.
- Adopt P-Q1: prevent Undo merge while its dependent split stands, with a visible explanation directing the person to undo that split first.
3. Settle the presentation readings.

Confirm the current UAT-2, UAT-3 and Z recommendations. Record the omitted saved attribute relationships as a presentation limitation.

Choose Y-Q1 A: splits apply in the order made. Approve V-Q1 as an extension of the existing saved-view checks.

Keep merge-label editing and the listed nonblocking presentation improvements in backlog.

4. Return the final candidate.

Update the specifications and independent checks to require these decisions, then run the required gates. Aaron’s U4 and U5 passes stand; request only specifically affected retests.

Keep session 274 disclosed as an intermittent focus failure whose cause was not conclusively established.

Return prop-008 for merge approval after this round. Prop-008 merge and release approval remain held.

---

## Done on receipt (orchestrator)

- **1. Done.** prop-009 at `e8c4fb1` was merged into main as `317f5a6` and pushed.
  - The merged tree is identical to `e8c4fb1`, and it builds `47a82a54…0141` byte for byte.
  - The branch was deleted on GitHub and locally. No tag was made.
- **2. Done.** main was merged into prop-008.
  - Only records came in (20 files under `review/` and `project/`). No product, spec, harness, tool, fixture or workflow file changed.
  - The page builds `5826d9b0…d200` byte for byte.
