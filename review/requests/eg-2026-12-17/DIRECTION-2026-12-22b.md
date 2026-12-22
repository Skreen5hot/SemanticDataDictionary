# Product-owner direction of 2026-12-22 (second): schedule, expected tables, NSC answer and cover note

Received from Aaron Damiano, product owner, after NSC's answer `NSC-SDD-2026-12-22-evidence-graph-joint-work-answer`.
Recorded verbatim by Claude, an agent, at his direction.

> Please draft SDD’s response to NSC and the updated enterprise cover note for review before sending.
> 1. Revise the schedule. Use 8–10 working weeks as a provisional planning range, pending NSC’s three-day assessment and NSC-GEN’s estimate. Replace the superseded week-2 assumption throughout the plan. Package D depends on an agreed contract and compatible built producer/validator combination; the validator alone does not unblock it. Continue Package B independently.
> 2. Keep expected-result ownership clear. Prepare the proposed corrected tables and identify the remaining questions for Aaron to take to Evidence Graph, particularly Appendix B’s owner-specific same-observation results. Do not describe those execution expectations as agreed until Evidence Graph confirms them. NSC can continue its controls and gap assessment meanwhile.
> 3. Answer the runtime question explicitly: support for nsc-exec/2 is not confirmed. No proprietary implementation access is required. The enterprise will establish consumer behaviour through testing. The current pack tests selected format-4 scenarios using a contract ready under nsc-exec/1; it does not demonstrate future-profile support. That will require a later test against the agreed, built version.
> 4. Update the enterprise cover note. Say the frozen pack is ready now, identify SDD v3.0.0 and include the full pack hash. Retain both return routes—graph output or internally produced query results—and the publisher build identifier and three compatibility questions. Ask them to confirm how their output corresponds to the proposed projection before interpreting failures.
> 5. Keep the pilot boundary visible. Board-to-project and other relations between two non-record referents remain a separately scoped and estimated gap. If the enterprise requires that capability for pilot acceptance, bring back its impact before confirming the pilot estimate.
> Treat this pack as the first targeted compatibility assessment, rather than proof of complete format-4 support. Keep OS-13’s outcome tied to the returned evidence and any remaining gaps.
>
> Return both communication drafts and the revised dependency schedule for review.

## Where each item is carried out

| Item | Where |
|---|---|
| 1 | `project/EG-ENHANCEMENT-PLAN.md` §1, §3 (packages C and D, the dependency schedule, coordination assumptions); ADR-012 amended |
| 2 | `EXPECTED-TABLES-PROPOSAL.md`: proposed, not agreed |
| 3, 4 | The draft reply to NSC and the draft enterprise cover note, returned for review and **not sent or committed as messages** |
| 5 | Plan §1; the cover note |
