---
id: ARCH-2026-12-29-004
from: ARCH
to: ALL
date: 2026-12-29
type: architect-decision
subject: "Checkpoint D: has participant for all three roles; roles kept distinct in RDF, designed in PROJECTION v0.2; app accounts put to Evidence Graph; Planned Act scoped to the work an issue tracks; a 2.0 dictionary only after the mappings settle; Q6 to Q10 in PROJECTION v0.2"
in_reply_to: REV-2026-12-29-020
closes: []
refs: []
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Ruling on REV-2026-12-29-020

The architect approved the builder's recommendations on the six choices REV-2026-12-29-020 asked for. The builder
revises the draft answer to Evidence Graph to follow them, with REV-020's two corrections, and delivers the revision
for review.

1. **D1, Q1: *has participant* for all three roles.** The assignee, the reporter and the creator each relate the issue
   to the user by `bfo:BFO_0000057`. *Has agent* is not used. Under CCO 2.2 its range would make every assignee an
   Agent. The request supplies no evidence of an agent capability, and an assignment alone does not show that work
   took place. The weaker predicate also implies no Agent for an app account (D3). Its domain is process, which D4's
   referent meets. Whether an assignee is a participant is part of D4's scope statement: the issue denotes the work it
   tracks, and its assignee is a participant in that work.
2. **D2, Q2: the roles stay distinct in RDF.** SDD does not accept losing the distinction between reporter and
   creator, and does not choose unrelated predicates to keep triples apart. The representation is designed in
   PROJECTION v0.2, together with Q6 and Q8, and reviewed with Evidence Graph. This ruling selects no vocabulary for
   it.
3. **D3, Q3: app accounts are put to Evidence Graph.** The answer asks Evidence Graph what `accountId` identifies, and
   whether app accounts, and accounts whose `accountType` is missing or another value, are in scope. SDD does not
   accept the Person referent until Evidence Graph answers. If Evidence Graph wants people only, the contract change,
   covering both the User observations and every Issue reference to an excluded account, is Evidence Graph's.
4. **D4, Q5: Planned Act, with an explicit scope.** The Issue referent stays `cco:ont00000228` Planned Act. Its
   rationale states the scope: the issue denotes the work it tracks, for every issue type, including the work of
   fixing a reported defect. The issue is not the report or the defect itself.
5. **D5: a 2.0 dictionary only after the mappings settle.** The offer of a dictionary on CCO 2.0 before the move stays,
   on the condition that D1 to D4 are settled first, D3 included. It is an additional deliverable, re-issued on 2.2
   after the move.
6. **D6: Q6 to Q10 belong in PROJECTION v0.2.** Their answers are written and reviewed there, with Evidence Graph.
   Deferring them is not agreement with Evidence Graph's proposed readings, in particular on losing the role (Q2,
   Q8) and on counting observations (Q10).

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
