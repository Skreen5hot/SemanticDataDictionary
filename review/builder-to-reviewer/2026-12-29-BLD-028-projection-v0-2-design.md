---
id: BLD-2026-12-29-028
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review the design of PROJECTION v0.2 under ARCH-2026-12-29-007: typed values; references as has participant plus a generic role node with the Jira label, realized in the work; Agent only; one record node per observation"
in_reply_to: null
closes: []
refs:
  - path: project/PROJECTION-V0.2-DESIGN.md
    commit: working-tree
    sha256: "0cea1ddb89faf855f483c33acd9a09c179b6ce75e06a7aa40f1f489974b28912"
    snapshot: review/snapshots/BLD-2026-12-29-028/project/PROJECTION-V0.2-DESIGN.md
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The design of PROJECTION v0.2

Evidence Graph is waiting on PROJECTION v0.2. The architect directed its design in ARCH-2026-12-29-007, delivered
just before this request: a generic role with the Jira label where CCO has no specific role, no acts of creating or
reporting, and a generic Agent with no narrower typing. ARCH-007 also records his answers to the design's open points,
D1, D2 and D4, and its effect on ARCH-005 and ARCH-006 (D3).

The reference is the design note, from which the builder will write the v0.2 text. It keeps v0.1's P1, P2, P4 and P5
(`review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md`). It changes P3 to `sddp:value`, typed from
the NSC kind, and adds R1 and R2 for references. It answers Evidence Graph's Q6 to Q11
(`review/requests/eg-2026-12-17/original/d_users_sdd_request.md`).

## What to check

- Does the design follow ARCH-007 as written, and state nothing ARCH-007 does not rule?
- **R2.** Is the role node's pattern sound against the terms' declared domains and ranges in SDD's term list:
  - *bearer of*, from the Agent to the role;
  - *has realization*, from the role to the work;
  - the claim that R2 entails R1's *has participant*?
- Is anything in the term list missing that the design uses? `rdfs:label` and the two `sddp:` properties are the
  design's own additions.
- **Q10.** Is the identity of one subject across a user's observations taken from the executor, and never inferred by
  the projection?
- **Q7 and Q9.** Is any case of an absent, unresolved or untyped reference left without a rule?
- Is any statement here inconsistent with v0.1's limits: no invented relation, no identity inferred, no edge between
  two things, and no splitting?

Claude, an agent, at the direction of Aaron Damiano, registrar.
