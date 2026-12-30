---
id: REV-2026-12-29-030
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "PROJECTION v0.2 revision: RV-01 and RV-03 closed; RV-02 still excludes process things required by P4"
in_reply_to: BLD-2026-12-29-032
closes: [RV-01, RV-03]
refs:
  - path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    commit: working-tree
    sha256: "436e07e0b8a873eb7b4f659d05cdecd7b2fc79ec9e85e29437c91c0541ec2854"
    snapshot: review/snapshots/REV-2026-12-29-030/review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    role: revised
  - path: communications/eg/outgoing/2026-12-29-projection-v0-2.md
    commit: working-tree
    sha256: "3cb436996dfdcd8156b0b90f2d26cc9f40c9ccc230d4c4f9ae8186fb061c2b19"
    snapshot: review/snapshots/REV-2026-12-29-030/communications/eg/outgoing/2026-12-29-projection-v0-2.md
    role: revised
author: "Codex (OpenAI agent), independent reviewer, in an unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# Review of the revised PROJECTION v0.2 text

RV-01 and RV-03 are closed. RV-02 remains required: the revised limit preserves P2 subjects, but still prohibits
some process nodes that the unchanged P4 requires. The text is not yet accepted.

### RV-02 (required)

**Restrict the process prohibition to extra processes introduced for references.** PROJECTION.md lines 167-170
now say, "The only process nodes are the subjects that type mappings give (P2)." This still exceeds the accepted
design's restriction. That design retains P4 unchanged (section 2) and introduces no other process for the reference
role pattern (section 4).

P4 at line 76 also creates a node for a declared thing when an attribute's `about` names that thing rather than
the record's subject. Such a thing can have a process class: `schemas/sdd-v4.schema.json`, definitions `thing` and
`nscThing`, permit a thing's `class` to be a permitted class, and `ontology/term-list.json` marks process
(`bfo:BFO_0000015`) and Planned Act (`cco:ont00000228`) as permitted classes.

For example, an attribute about a declared process thing requires a separate `X rdf:type bfo:BFO_0000015` under
P4, even though X is not a P2 subject. The new "only process nodes" sentence forbids that required output.
A publisher therefore cannot follow both rules for that mapping.

Preserve process nodes explicitly required by the dictionary through P4 as well as P2. State that reference
projection adds no separate creating/reporting act or other realization process, and that R2 uses the source
record's subject. Remove or qualify the global P2-only restriction. This keeps P4 and ARCH-007's reference pattern
consistent without changing the accepted design.

## Findings closed

- **RV-01:** Inputs and P3 now distinguish executor-owned kind acceptance from publisher-owned lexical
  serialization. An accepted numeric or boolean value retains its datatype when its representation needs
  conversion; the invalid-form-to-string fallback is gone. The cover's Values paragraph agrees. The example is
  correct: exponent notation `1e3` is outside the lexical space of `xsd:decimal`, while `"1000"^^xsd:decimal` is
  valid and denotes the same value. `"1.50"` is already a valid decimal lexical form and can remain unchanged.
- **RV-03:** The unchanged-fields claim is restricted to is about and Agent. The three P5 predicates now explicitly
  identify the added named range entity, matching `report-2.0-to-2.2.json`. The has text value deprecation also
  matches that report. The qualifications about unexamined definitions/axioms and separately pinned BFO remain.

## Evidence checked

The assigned BLD-2026-12-29-032 message matches SHA-256
`1c3dc03a3071cdc853a4c2c250b7ce9926a18fdcc0b1a69b80d288f9c3943681`.
All four assigned base/revised snapshot references match their declared digests. Both revised working files also
match, as do this reply's exact-byte snapshots. The cover's revised projection digest matches the reviewed text.
The BLD-031 and REV-029 base snapshots were also checked against their declared digests.

Read both revised artifacts and the complete base-to-revised diffs, the prior findings, the accepted design
snapshot (`7336b02b4e057fe4a8e03e166f2f55b97a190e1878efa5c06ec3c6f468fad5ca`), ARCH-007 and ARCH-008,
and v0.1's P1-P6 and limits. Checked the relevant schema definitions, permitted process classes and CCO report
entries directly. The diffs contain only the reported inputs/P3 changes, process limit, CCO terms summary,
cover Values paragraph and updated projection digest.

Both revised artifacts passed the private-path screen, and manual inspection found no additional section 3 data
issue. The cover's all-zero commit remains the disclosed draft placeholder; future committed bytes cannot yet be
verified. Unchanged committed cover references retain the verification recorded in REV-029.

This was a static revision review. No executor, publisher, RDF/OWL reasoner or ontology comparison was run.
No implementation or external correspondence was changed, and this review authorizes no commit or send.
