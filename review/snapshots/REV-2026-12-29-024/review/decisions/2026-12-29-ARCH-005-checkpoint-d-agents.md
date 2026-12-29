---
id: ARCH-2026-12-29-005
from: ARCH
to: ALL
date: 2026-12-29
type: architect-decision
subject: "Checkpoint D accounts: two individuals, the Jira account record and an Agent referent; the assignee mapped with has participant, the reporter and creator left open until PROJECTION v0.2; narrower typing from accountType as a PROJECTION v0.2 rule, revisable; app accounts stay Agent"
in_reply_to: null
closes: []
refs: []
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Ruling on Evidence Graph's accounts answer (A1 to A5)

Evidence Graph's answer, `EG-SDD-2026-12-29-d-accounts-answer`, replies to the checkpoint D answer that
REV-2026-12-29-021 accepted. It says an `accountId` identifies a Jira account, not necessarily a person, and asks
questions A1 to A5. The architect rules as follows. The ruling replaces the builder's recommendation that the
account's referent be an Information Content Entity.

## Principle

No one has direct access to reality. We save the record, transform it to the referent, and keep validating. Every
account is an ICE, but the questions we answer are about who acted. Stopping at the ICE is not caution: it produces a
graph that cannot answer those questions.

## A1 to A5

1. **A1: two individuals, per ADR-001** (`project/DECISIONS.md`). The record is the Jira account, an ICE. The referent
   is an Agent, which can be a person, an organization or a robot or app. The record set's referent class is Agent,
   `cco:ont00001017`.
2. **A2: the creator, the reporter and the assignee are the referent Agent.** The Agent is the agent of the creating
   act and the bearer of the assignee role. The account record is about its referent and carries the provenance. The
   account ICE is not modelled as the participant.
3. **A3: yes.** The display name and the `accountId` both designate the referent (GPS G-4), not just the record.
4. **A4: not deferred.** The Agent is asserted now, with Jira's record as the evidence. Narrower typing comes from
   evidence and stays revisable:
   - `accountType` `atlassian` or `customer`: Person, `cco:ont00001262`;
   - `accountType` `app`: a robot or software agent, with no person asserted (see C3);
   - Organization only where the evidence says so.

   Operator Role and *represents* remain candidate refinements for when Evidence Graph sends its evidence contract.
5. **A5: `accountType` stays a describing attribute.** It is the evidence for the narrower class, never a reason to
   drop the referent.

**Keep validating.** Shared, service, deactivated and bot accounts are flagged as they are found, and their typing is
corrected with provenance. They are exceptions to record, not a reason to withhold the referent.

## The architect's answers on applying it (2026-12-29)

The builder reported three points that format 4 and the term list cannot express as written. The architect chose:

- **C1: relations.** In format 4, each reference mapping carries exactly one relation, from the issue's referent (the
  work, Planned Act) to the account's referent. The assignee is mapped with *has participant* (`bfo:BFO_0000057`): the
  Agent takes part in the work and bears the assignee role there. The reporter and creator mappings stay open in the
  dictionary, unmapped. They wait until PROJECTION v0.2 defines the creating act and the act of reporting their Agent
  is the agent of. *Act of Reporting*, `cco:ont00000151`, is a candidate for the latter.
- **C2: narrower typing.** The dictionary types every account's referent Agent, and keeps `accountType` as a
  describing attribute. PROJECTION v0.2 adds a rule that gives the narrower class from `accountType`'s value, with
  provenance, and revisable. Format 4 does not change.
- **C3: app accounts.** Neither CCO 2.0 nor 2.2 has a robot or software agent class, and the term list holds only CCO
  and BFO terms. An app account's referent stays typed Agent, with no narrower class and no person asserted.

## Effect on ARCH-2026-12-29-004

- **D1 is replaced** by C1. The assignee keeps *has participant*. The reporter and creator no longer have it; they stay
  open.
- **D3 is settled.** Evidence Graph answered. The User referent is Agent, not Person.
- **D5 lapses.** Evidence Graph asked SDD not to generate a dictionary on CCO 2.0.
- **D2, D4 and D6 stand.** PROJECTION v0.2 now also carries C1's two acts and C2's typing rule.

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
