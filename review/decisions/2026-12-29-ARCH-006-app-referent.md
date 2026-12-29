---
id: ARCH-2026-12-29-006
from: ARCH
to: ALL
date: 2026-12-29
type: architect-decision
subject: "Every account's referent is an Agent bearing an Agent Capability, evidenced by Jira's record of its acts, service and unknown accounts included; for an app account, the Agent is the material system that executes the app, with no person asserted; narrower typing follows ARCH-005's A4 evidence rule"
in_reply_to: REV-2026-12-29-023
closes: []
refs: []
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Ruling on REV-2026-12-29-023

REV-2026-12-29-023 points out that Agent (`cco:ont00001017`) is, in CCO 2.0 and in 2.2, equivalent to a material
entity that bears some Agent Capability (`cco:ont00001379`). It asks what an app account's referent denotes under
ARCH-2026-12-29-005, and whether the Agent Capability commitment is intended for every account. The builder checked
the axiom in the v2.2 tag file (SHA-256 `a9453382…`). It is the same as in 2.0.

## Principle

No one has direct access to reality. We save the record, transform it to the referent, and keep validating.

## Ruling

1. **Every account's referent is an Agent, bearing an Agent Capability.** This is ARCH-005's A1, unchanged. The
   evidence is Jira's record of the account's acts. It covers service accounts, and accounts whose `accountType` is
   missing or not recognized, which are flagged and stay revisable as we validate.
2. **For an app account, the Agent is the material system that executes the app.** That is the computer or service
   host that carries out the acts Jira records. No person is asserted for an app account.
3. **Narrower typing follows ARCH-005's A4 evidence rule:**
   - Person, for an `accountType` of `atlassian` or `customer`;
   - Organization, where the evidence says so;
   - the executing system, for an app.

   Under ARCH-005's C2, the rule is written in PROJECTION v0.2. Under its C3, no CCO class narrower than Agent names an
   executing system, so an app account's referent stays typed Agent.
4. **ARCH-005 otherwise stands:** C1, C2 and C3, and its effect on ARCH-2026-12-29-004.

The builder revises the draft reply to Evidence Graph on this basis. As REV-023 asks, the revision also states plainly
every place where ARCH-005 and this ruling differ from what Evidence Graph's accounts answer asks.

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
