---
id: ARCH-2026-12-30-010
from: ARCH
to: ALL
date: 2026-12-30
type: architect-decision
subject: "Interim CCO 2.2: ontology_template_commit is cb4d874, the tool base that generated the files; the property registers are adopted in this move, their asserted fields read, and the Turtle copy retired"
in_reply_to: REV-2026-12-30-001
closes: []
refs: []
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Ruling on REV-2026-12-30-001

REV-2026-12-30-001 found the interim registers' bytes consistent, and asked the architect two questions.

## Ruling

1. **`ontology_template_commit` is `cb4d874a0c6bb022b076ec7f714b4ae04d01db62` during the interim.** That is the
   Ontology-Template commit whose own tool and configuration generated the files, with only the CCO pin changed. The
   provenance states that the commit does not carry them. When Ontology-Template releases its CCO 2.2 registers, the
   field names its release (ARCH-2026-12-29-009, point 2).
2. **The property registers are adopted in this move, before release.** The builder reads each object property's
   asserted domain and range from Ontology-Template's property registers, generated in the same run. It does not read
   their derived fields. `vendor/cco-upstream/` is retired.

**RV-01 and RV-02 are upheld:** the builder corrects ADR-013's rationale, as REV-001 asks, and records both points.
They stay open until the reviewer closes them.

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
