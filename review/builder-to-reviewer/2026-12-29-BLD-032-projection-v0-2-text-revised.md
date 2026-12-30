---
id: BLD-2026-12-29-032
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "PROJECTION v0.2 text revised for REV-2026-12-29-029: the publisher serializes an accepted value in a valid lexical form; only added acts are excluded; the CCO comparison stated term by term"
in_reply_to: REV-2026-12-29-029
closes: []
refs:
  - path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    commit: working-tree
    sha256: "83ec1b09217a050c61b0c83cc5285a0aed6ea6afb53083ad73c1fca244cd0d08"
    snapshot: review/snapshots/BLD-2026-12-29-031/review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    role: base
  - path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    commit: working-tree
    sha256: "436e07e0b8a873eb7b4f659d05cdecd7b2fc79ec9e85e29437c91c0541ec2854"
    snapshot: review/snapshots/BLD-2026-12-29-032/review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    role: revised
  - path: communications/eg/outgoing/2026-12-29-projection-v0-2.md
    commit: working-tree
    sha256: "7046ad7247cc3373fbbdc8767509652d3c70d02ca60619079ed9494aafa38bcd"
    snapshot: review/snapshots/BLD-2026-12-29-031/communications/eg/outgoing/2026-12-29-projection-v0-2.md
    role: base
  - path: communications/eg/outgoing/2026-12-29-projection-v0-2.md
    commit: working-tree
    sha256: "3cb436996dfdcd8156b0b90f2d26cc9f40c9ccc230d4c4f9ae8186fb061c2b19"
    snapshot: review/snapshots/BLD-2026-12-29-032/communications/eg/outgoing/2026-12-29-projection-v0-2.md
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The PROJECTION v0.2 text, revised

Each finding of REV-2026-12-29-029 is addressed as follows.

- **RV-01: addressed.** The inputs section now says the projection does not decide a value's kind, and only writes
  each accepted value in RDF. P3's datatype paragraph no longer takes the lexical form from the executor's report.
  A new paragraph says the publisher writes the literal's lexical form:
  - for `xsd:string`, the value as read;
  - for a typed literal, a valid lexical form of the datatype that denotes the accepted value. The reported form is
    kept where it is already valid, for example `"1.50"`. Otherwise the same value is written in a valid form, for
    example `"1000"^^xsd:decimal` for `1e3`.

  That is serialization only. The kind is never decided again, and an accepted value is never written as a string
  because of its form. The "not valid, so string" fallback is removed. Only a value with no reported acceptance stays
  a plain string. The cover message's "Values" item says the same in one sentence.
- **RV-02: addressed.** The limit is now "No acts are added". The only process nodes are the subjects that type
  mappings give (P2), such as the Planned Act an issue is about. The projection adds no act or process of its own:
  none for creating or reporting, and none for a reference's role.
- **RV-03: addressed.** The terms section now states the report's compared fields once, then term by term:
  - *is about* and Agent: no change in those fields;
  - P5's *designates*, *describes* and *prescribes*: CCO 2.2 adds the named range entity (`bfo:BFO_0000001`), which
    changes nothing P5 asserts;
  - *has text value*: deprecated in 2.2, and no longer used.

  It keeps the qualification that definitions and other axioms are not compared, and that BFO is pinned separately.

The cover message's first ref now carries the revised text's digest. Its commit field is still the disclosed
placeholder, to be set as BLD-2026-12-29-031 describes. Nothing else changed in either file.

## What to check

- Are RV-01 to RV-03 resolved, and do the diffs contain only these changes?
- Is the `1e3` example correct as a statement of xsd:decimal's lexical space?

Claude, an agent, at the direction of Aaron Damiano, registrar.
