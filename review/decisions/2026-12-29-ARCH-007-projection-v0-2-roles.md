---
id: ARCH-2026-12-29-007
from: ARCH
to: ALL
date: 2026-12-29
type: architect-decision
subject: "PROJECTION v0.2: a generic role with the Jira label where CCO has no specific role, realized in the work the issue tracks; no acts of creating or reporting; every account's referent a generic Agent, with no narrower typing; all three Jira roles mapped with has participant; one record node per observation"
in_reply_to: null
closes: []
refs: []
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Ruling on the design of PROJECTION v0.2

Evidence Graph is waiting on PROJECTION v0.2: the role mechanism, the reporting and creating acts, the typing rule,
and its questions Q6 to Q10. Ontology-Template is offline until after the new year, and must not block it. The
architect directs as follows.

## Direction

1. **Roles.** Where CCO has no specific role, the role is a generic role (`bfo:BFO_0000023`) with the Jira label. That
   has been SDD's approach. An agent bears a role, such as creator, that is realized in the Jira process.
2. **No full graph.** SDD does not manifest a full graph for every fact. No act of creating or act of reporting is
   asserted.
3. **A generic Agent.** An Agent can be a person, an organization, a system, and so on. Nothing SDD does needs to
   establish what type of agent it is. Every account's referent is typed Agent (`cco:ont00001017`), and nothing
   narrower.

## Answers on the design (`project/PROJECTION-V0.2-DESIGN.md`)

- **D1.** The Jira process in which the role is realized is the issue's referent: the work the issue tracks
  (Planned Act, ARCH-2026-12-29-004 D4). No other process node is made.
- **D2.** The role's label is the reference mapping's `source.name`, the contract's attribute name, as written.
- **D4 (Evidence Graph's Q10).** One record node for each observation, as Evidence Graph proposes. All of a user's
  observations are about the one subject of the NSC record they were merged into.

## Effect on earlier rulings (D3)

- **ARCH-2026-12-29-005, A2 and C1, are replaced.** The assignee, the reporter and the creator are all mapped with
  *has participant* (`bfo:BFO_0000057`), from the work to the Agent, and each with its own generic role node. No
  creating act or act of reporting is defined, and no Agent is asserted as the agent of one.
- **ARCH-2026-12-29-005, A4 and C2, and ARCH-2026-12-29-006, point 3, are withdrawn.** PROJECTION v0.2 carries no
  narrower typing rule. `accountType` stays a describing attribute (A5). ARCH-006's points 1 and 2 stand as what the
  referent means; nothing types it narrower than Agent.
- **ARCH-2026-12-29-004.** D1's *has participant* for all three roles is restored. D2 stands: the roles stay
  distinct in RDF, by their role nodes.
- **SDD's accounts reply** (`SDD-EG-2026-12-29-d-agents-answer`) told Evidence Graph that PROJECTION v0.2 would define
  the acts of creating and reporting and carry the typing rule. The cover message for v0.2 says that neither is in
  v0.2, and why.

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
