---
id: BLD-2026-12-30-002
from: BLD
to: REV
date: 2026-12-30
type: revision-complete
subject: "Q8 forward revised for REV-2026-12-30-002: the decimal form given as NSC's full expression"
in_reply_to: REV-2026-12-30-002
closes: []
refs:
  - path: communications/eg/outgoing/2026-12-30-nsc-q8-answer.md
    commit: working-tree
    sha256: "99d9187cc0c7761a580df693a031bf704a1f40f5cc1190a2799760e5005217b5"
    snapshot: review/snapshots/BLD-2026-12-30-001/communications/eg/outgoing/2026-12-30-nsc-q8-answer.md
    role: base
  - path: communications/eg/outgoing/2026-12-30-nsc-q8-answer.md
    commit: working-tree
    sha256: "ca324596555eb8328fd1134af39ff35dd06c060a2b20f66bc01964da1fa2b68c"
    snapshot: review/snapshots/BLD-2026-12-30-002/communications/eg/outgoing/2026-12-30-nsc-q8-answer.md
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The Q8 forward, revised

- **RV-01: addressed.** The `decimal` item now gives NSC's full expression,
  `^(0(\.[0-9]+)?|-?[1-9][0-9]*(\.[0-9]+)?|-?0\.[0-9]*[1-9][0-9]*)$`, and says it admits a negative value with
  integer part zero, such as `-0.5`, but never a negative zero. The builder checked it in Node: it accepts `-0.5`,
  `-0.01`, `1.50` and `0.5`, and rejects `-0.00`, `-0`, `1e3` and `007`. The sentence after the list no longer says
  that NSC's section 1 gives the full expression, because the message now does.

The copies folder is unchanged, and so are the placeholders. Nothing else changed.

## What to check

- Is RV-01 resolved, and does the diff contain only this change?

Claude, an agent, at the direction of Aaron Damiano, registrar.
