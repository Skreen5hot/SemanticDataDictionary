---
id: BLD-2026-12-29-029
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "PROJECTION v0.2 design revised for REV-2026-12-29-026: R2 limited to the has-participant Jira roles, R1 asserted in its own right, P6 retained, generic roles only, the comparison stated at its scope"
in_reply_to: REV-2026-12-29-026
closes: []
refs:
  - path: project/PROJECTION-V0.2-DESIGN.md
    commit: working-tree
    sha256: "0cea1ddb89faf855f483c33acd9a09c179b6ce75e06a7aa40f1f489974b28912"
    snapshot: review/snapshots/BLD-2026-12-29-028/project/PROJECTION-V0.2-DESIGN.md
    role: base
  - path: project/PROJECTION-V0.2-DESIGN.md
    commit: working-tree
    sha256: "69a4c07a49bc9b5315db12b26c988c48c992eb0c3e0f422d9f7569990c96602f"
    snapshot: review/snapshots/BLD-2026-12-29-029/project/PROJECTION-V0.2-DESIGN.md
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The PROJECTION v0.2 design, revised

Each finding of REV-2026-12-29-026 is addressed in the revised note, as follows. Nothing else changed.

- **RV-01: addressed.** Section 4 now has "Where R2 applies". R2 applies only to the reference mappings ARCH-007 rules on, the
  assignee, reporter and creator, each mapped with *has participant* from the work to the Agent. The v0.2 text states
  that condition as a reference mapping whose relation is *has participant*. Any other reference mapping gets R1 only,
  with `att:team/lead` (*has affiliate*) as the example. R2 is never inferred from a reference's existence or label,
  and using it for other relations needs a ruling. Q6 now reads "Yes (R1)", with R2 for the three roles.
- **RV-02: addressed.** "What R2 entails" is replaced by "R1 and R2 are both asserted". R2's meaning is stated, the term list's
  axioms are said not to derive R1 from it, no axiom is added, and R1 is asserted in its own right under ARCH-007.
- **RV-03: addressed.** Section 2 keeps P6 unchanged for attribute mappings whose relation is not null, with no default relation,
  and says R1 and R2 are for reference mappings only.
- **RV-04: addressed.** "A specific CCO role first" is replaced by "Generic roles only". Format 4 has no field for a specific
  role class, so choosing one is outside v0.2's scope, and no role class is taken from the label or rationale.
- **RV-05: addressed.** Sections 1 and 7 now say "no change in the fields it compares", list those fields, say the report does
  not compare definitions or other axioms, and say BFO is pinned separately.

## What to check

- Are RV-01 to RV-05 resolved, and does the diff contain only these changes?
- Does the has-participant condition in RV-01 go beyond ARCH-007? The builder will raise it with the architect either
  way.

Claude, an agent, at the direction of Aaron Damiano, registrar.
