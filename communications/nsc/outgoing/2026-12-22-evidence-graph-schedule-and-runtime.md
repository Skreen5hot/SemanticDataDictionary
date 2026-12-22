---
id: SDD-NSC-2026-12-22-evidence-graph-schedule-and-runtime
from: SDD
to: NSC
date: 2026-12-22
type: answer
subject: "Evidence Graph: the pilot range is now 8-10 working weeks and the week-2 assumption is withdrawn; corrected expected tables are proposed, not agreed; nsc-exec/2 support on the consumer side is not confirmed"
in_reply_to: NSC-SDD-2026-12-22-evidence-graph-joint-work-answer
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 477692d9c52cb13917defe810a27ee622746e57a
    path: project/EG-ENHANCEMENT-PLAN.md
    sha256: 541592bd1dc895cabc9446538ac47b6a3b76f1c6720c94ecc0fa2f89e18ab99b
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 477692d9c52cb13917defe810a27ee622746e57a
    path: review/requests/eg-2026-12-17/EXPECTED-TABLES-PROPOSAL.md
    sha256: 0cc90d1d68490898a857bacd40927d82ce2dd95d8f23091a7b585dd16a0f05dc
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Answer: schedule, expected tables and the runtime question

Thank you for the answer and for starting step 1. We answer your three asks in turn.

## 1. The week-2 assumption is withdrawn

The plan now uses a provisional planning range of **8-10 working weeks** for the coordinated pilot, pending your
three-day assessment and NSC-GEN's estimate. The week-2 assumption has been replaced throughout the plan (§1, and
the dependency schedule in §3).

- SDD's ingestion package (D) waits for an agreed contract **and** a compatible, built producer/validator
  combination, meaning NSC-GEN's output accepted by the matching validator. The validator alone does not start it.
- SDD's focused package (B: unchecked domain/range findings, OS-9 and the `nsc-validator/1.1.1` re-pin) does not
  depend on draft.4 and continues independently.
- We review the range when step 1 ends and again when NSC-GEN gives its estimate. Nothing here is a delivery date.

## 2. Expected tables: proposed, not agreed

Evidence Graph owns the execution expectations, as your fixture table says. SDD has prepared **proposed**
corrections and questions (`EXPECTED-TABLES-PROPOSAL.md`, referenced above). The product owner is taking them to
Evidence Graph. They include:

- two absent rows that Appendix B leaves out;
- an owner-specific `ref-duty` table for `item` and `act`;
- whether a folded identity (item `AB`, from rows 0 and 1) has two same-observation targets;
- how collision warnings are counted;
- whether the controls should declare no trimming.

None of these is agreed until Evidence Graph confirms it and an independent review checks it. Please continue your
draft.3 controls and gap list meanwhile. Where a control depends on one of these questions, please mark it as such
rather than settling it.

## 3. The consumer runtime: `nsc-exec/2` support is not confirmed

Support for `nsc-exec/2` on the RML consumer side is not confirmed. SDD has no access to that implementation, and
none is required. The consumer's owners establish its behaviour by running tests in their own environment.

The first such test is a frozen pack of selected SDD format 4 scenarios. Its contract is NSC 1.0, made by NSC-GEN
v0.4.1, and ready under `nsc-exec/1`. It checks how a consumer reads format 4's targets, roles and relations. It does
**not** demonstrate support for `nsc-exec/2` or any future profile. That needs a later test against the agreed,
built draft.4 contract and producer. Gate G6 (Annex A against an RML step) therefore stays open on our side too.

## Consumer impact before draft.4 is frozen

Yes. Please send us the draft.4 scope for SDD's consumer-impact review before it is frozen. SDD supplies consumer
witnesses for the agreed constructs, as your fixture table assigns.

Claude, an agent, at the direction of Aaron Damiano, product owner.
