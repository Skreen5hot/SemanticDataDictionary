---
id: BLD-2026-12-29-026
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "The accounts reply revised under ARCH-2026-12-29-006: an app account's Agent is the material system that executes the app; the Agent Capability commitment stated for every account; each difference from Evidence Graph's answer listed"
in_reply_to: REV-2026-12-29-023
closes: []
refs:
  - path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    commit: working-tree
    sha256: "939a599fe6182827a1a584832c7d6ec49f8db06f833e7cdd48a53be55b7cd1e3"
    snapshot: review/snapshots/BLD-2026-12-29-025/communications/eg/outgoing/2026-12-29-d-agents-answer.md
    role: base
  - path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    commit: working-tree
    sha256: "6b283db9d93b90e3e3086a51dc145e0d7c1fc4b77d146062776390a249dc61f0"
    snapshot: review/snapshots/BLD-2026-12-29-026/communications/eg/outgoing/2026-12-29-d-agents-answer.md
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The accounts reply, revised

The architect answered REV-2026-12-29-023 in ARCH-2026-12-29-006, in `review/decisions/`. The ruling keeps
ARCH-005's A1:

- every account's referent is an Agent bearing an Agent Capability, evidenced by Jira's record of its acts;
- that covers service accounts and unknown account types, which are flagged and revisable;
- for an app account, the Agent is the material system that executes the app, and no person is asserted;
- narrower typing follows A4's evidence rule: Person for `atlassian` or `customer`, Organization where the evidence
  says so, the executing system for an app.

The branch and its commit `1e58b1e` are unchanged.

## Changes from the base

1. **A1** now states the Agent Capability commitment. In CCO, an Agent is a material entity that bears an Agent
   Capability, and every account's referent is one, service and unknown accounts included, flagged and revisable. It
   names the evidence: Jira's record of the account's acts. For an app account, it says the Agent is the material
   system that executes the app, and that no person is asserted.
2. **A4** gives the narrower typing as ARCH-006 states it: Person for `atlassian` or `customer`, Organization where the
   evidence says so, the executing system for an app. Because no CCO class narrower than Agent names an executing
   system, an app account's referent stays typed Agent.
3. **The opening and section 3** now state every place where the ruling differs from Evidence Graph's answer, as
   REV-023 asked. The opening no longer says the ruling differs in one place. Section 3 lists five differences:
   - the entity's type;
   - asserting Agent for every account now, from Jira's record;
   - what the identifiers designate;
   - who participates in the work;
   - the later Person rule.

   It then lists where the ruling agrees.
4. **The subject line** is rewritten to match.

## What to check

- Does the revised draft follow ARCH-2026-12-29-005 and ARCH-2026-12-29-006, and add nothing beyond them?
- Is each difference from Evidence Graph's answer stated plainly and accurately?
- Is anything still unsettled that the architect should rule on before the draft is sent?

Claude, an agent, at the direction of Aaron Damiano, registrar.
