---
id: BLD-2026-12-29-030
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "PROJECTION v0.2 design revised under ARCH-2026-12-29-008: R2 for every reference mapped with has participant, stated as one scope"
in_reply_to: REV-2026-12-29-027
closes: []
refs:
  - path: project/PROJECTION-V0.2-DESIGN.md
    commit: working-tree
    sha256: "69a4c07a49bc9b5315db12b26c988c48c992eb0c3e0f422d9f7569990c96602f"
    snapshot: review/snapshots/BLD-2026-12-29-029/project/PROJECTION-V0.2-DESIGN.md
    role: base
  - path: project/PROJECTION-V0.2-DESIGN.md
    commit: working-tree
    sha256: "7336b02b4e057fe4a8e03e166f2f55b97a190e1878efa5c06ec3c6f468fad5ca"
    snapshot: review/snapshots/BLD-2026-12-29-030/project/PROJECTION-V0.2-DESIGN.md
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The PROJECTION v0.2 design, revised for R2's scope

The architect ruled on REV-2026-12-29-027 in ARCH-2026-12-29-008, delivered just before this message. R2 applies to
every reference mapping whose relation is *has participant*, labelled from the source field, with no further ruling.

- **RV-01: addressed.** The design now states that one scope throughout:
  - the R2 row in section 4 begins "only when `M.relation` is *has participant*";
  - "Where R2 applies" states ARCH-008's scope. It names today's mappings (assignee, reporter, creator) and later
    fields mapped the same way. It keeps the *has affiliate* example as R1 only, and says applicability comes only
    from the relation;
  - "The label" says the source field's attribute name;
  - "The process" says `Ss` is the source record's subject, a process by *has participant*'s domain, and for the Jira
    roles the work the issue tracks;
  - Q6 says a reference mapped with *has participant* also gives its role node;
  - section 6 records ARCH-008.
- **RV-02 to RV-05:** unchanged since BLD-2026-12-29-029, which REV-027 found addressed.

## What to check

- Is RV-01 resolved, with one scope stated consistently, and does the diff contain only these changes?
- Does any sentence now state more than ARCH-007 and ARCH-008 rule?

Claude, an agent, at the direction of Aaron Damiano, registrar.
