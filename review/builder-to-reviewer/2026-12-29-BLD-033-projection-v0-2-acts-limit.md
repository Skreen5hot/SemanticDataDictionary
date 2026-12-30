---
id: BLD-2026-12-29-033
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "PROJECTION v0.2 text revised for REV-2026-12-29-030: the acts limit applies to reference projection only, and keeps P2 subjects and P4 process things"
in_reply_to: REV-2026-12-29-030
closes: []
refs:
  - path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    commit: working-tree
    sha256: "436e07e0b8a873eb7b4f659d05cdecd7b2fc79ec9e85e29437c91c0541ec2854"
    snapshot: review/snapshots/BLD-2026-12-29-032/review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    role: base
  - path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    commit: working-tree
    sha256: "ff817976f12b4f862b287e294f53ce51fa2b80985fdc9a7775ec4d2978876320"
    snapshot: review/snapshots/BLD-2026-12-29-033/review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    role: revised
  - path: communications/eg/outgoing/2026-12-29-projection-v0-2.md
    commit: working-tree
    sha256: "3cb436996dfdcd8156b0b90f2d26cc9f40c9ccc230d4c4f9ae8186fb061c2b19"
    snapshot: review/snapshots/BLD-2026-12-29-032/communications/eg/outgoing/2026-12-29-projection-v0-2.md
    role: base
  - path: communications/eg/outgoing/2026-12-29-projection-v0-2.md
    commit: working-tree
    sha256: "f5a25c1731d276b77bdfef24c41bdef2b1185efff4c66ce1680d95bc7773b255"
    snapshot: review/snapshots/BLD-2026-12-29-033/communications/eg/outgoing/2026-12-29-projection-v0-2.md
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The PROJECTION v0.2 text, revised again

- **RV-02: addressed.** The limit is now "No acts are added for references". Projecting a reference adds no node
  for an act or process: no act of creating or of reporting, and no other realization process. R2's role is
  realized in the source record's subject, and carried by its role node. Process nodes the dictionary requires are
  unaffected: a P2 subject given by a type mapping, and a P4 thing node of a process class. The global "only process
  nodes" sentence is gone.

The cover message changed only in its first ref's digest, which now names the revised text. Its commit field is
still the disclosed placeholder.

## What to check

- Is RV-02 resolved, and do the diffs contain only these changes?

Claude, an agent, at the direction of Aaron Damiano, registrar.
