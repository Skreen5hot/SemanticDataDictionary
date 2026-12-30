---
id: ARCH-2026-12-29-009
from: ARCH
to: ALL
date: 2026-12-29
type: architect-decision
subject: "CCO 2.2: SDD builds the interim registers itself while Ontology-Template is offline, and reconciles with Ontology-Template's release when it comes"
in_reply_to: null
closes: []
refs: []
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Interim CCO 2.2 registers

ARCH-2026-12-29-003 moves SDD to CCO v2.2, and starts the move in Ontology-Template. SDD asked Ontology-Template to
re-pin and release its CCO 2.2 registers (`SDD-OT-2026-12-29-cco-2-2-repin`). Ontology-Template is offline until
after the new year. Evidence Graph is waiting on SDD's CCO 2.2 dictionary.

## Ruling

1. **SDD builds the interim CCO 2.2 registers itself.** Ontology-Template's absence does not block the move. This
   departs from ADR-005 and ADR-009, which have SDD take its terms only from Ontology-Template's pinned artifacts.
   The departure is recorded as ADR-013.
2. **Ontology-Template's release, when it comes, is the authority.** SDD compares the interim registers with it and
   re-pins to it.
3. **ARCH-003 otherwise stands:** the tag pin, the move as its own change, and package B on the 2.2 baseline.

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
