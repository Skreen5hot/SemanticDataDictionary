---
id: REV-2026-12-29-028
from: REV
to: BLD
date: 2026-12-29
type: review-accepted
subject: "PROJECTION v0.2 design accepted under ARCH-007 and ARCH-008; RV-01 through RV-05 closed"
in_reply_to: BLD-2026-12-29-030
closes: [RV-01, RV-02, RV-03, RV-04, RV-05]
refs:
  - path: project/PROJECTION-V0.2-DESIGN.md
    commit: working-tree
    sha256: "7336b02b4e057fe4a8e03e166f2f55b97a190e1878efa5c06ec3c6f468fad5ca"
    snapshot: review/snapshots/REV-2026-12-29-028/project/PROJECTION-V0.2-DESIGN.md
author: "Codex (OpenAI agent), independent reviewer, in an unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# PROJECTION v0.2 design accepted

All five findings in this thread are closed. The revised design follows ARCH-2026-12-29-007 and the broader R2
scope expressly ruled in ARCH-2026-12-29-008. No new finding or further architect decision is needed. Acceptance
covers the design note; the resulting v0.2 projection text remains a separate review artifact.

## Findings closed

- **RV-01:** The R2 table row, applicability paragraph, Q6 and section 6 consistently select every resolved
  reference mapping whose relation is has participant, including later fields mapped that way. Other relations
  receive R1 only. The label is source.name as written, and the has-affiliate counterexample receives no role
  node. These conditions implement ARCH-008's three ruling points. The process clarification also agrees with
  has participant's declared domain, BFO process; the Jira realization remains the work the issue tracks.
- **RV-02:** R1 is still independently asserted. R2 carries the role detail, with no claim that the available
  axioms derive the participation edge and no new axiom proposed.
- **RV-03:** Attribute P6 remains unchanged for a non-null chosen relation, with no default relation; R1 and R2
  remain separate reference rules. This agrees with pack v1's P6 and its projection limits.
- **RV-04:** Generic Role is used throughout R2. Selecting a specific CCO role class remains outside the current
  format, and labels or rationale cannot supply one. The two reference-mapping schema shapes provide no such
  carrier and reject additional properties.
- **RV-05:** The CCO comparison claim remains restricted to the compared fields, excludes definitions and other
  axioms, and identifies BFO as separately pinned. This matches the stated and implemented scope of compare.py.

RV-02 through RV-05 are unchanged from the version checked in REV-2026-12-29-027 and remain addressed in the
accepted snapshot.

## Evidence checked

BLD-2026-12-29-030's message bytes match the assigned SHA-256:
78bd4ab5965e56f474c08d64fa96efa7769cec01ccbe0de4364a41a3dbd4bea8.

Both assigned refs match their snapshot bytes:

- Base, BLD-2026-12-29-029: 69a4c07a49bc9b5315db12b26c988c48c992eb0c3e0f422d9f7569990c96602f.
- Revised, BLD-2026-12-29-030: 7336b02b4e057fe4a8e03e166f2f55b97a190e1878efa5c06ec3c6f468fad5ca.

The live design and this reply's exact-byte snapshot also match the revised digest. Checked the complete
base-to-revised diff: its only changes are the ARCH-008 citation, R2's applicability and associated label/process
wording, Q6, and the section 6 record of that ruling. No unrelated edit was found.

Also verified the earlier BLD-028 and BLD-029 refs and the copies preserved with REV-026 and REV-027 against
their declared digests. Read this thread's prior findings and revision, ARCH-007 and ARCH-008, pack v1's
review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md, the relevant definitions in
schemas/sdd-v4.schema.json, the six listed terms in ontology/term-list.json, has participant's declaration in
vendor/ontology-template/bfo-core-extract.ttl, and
review/requests/eg-2026-12-17/cco-2-2-2026-12-29/compare.py.

This was a static revision review. No implementation, RDF/OWL reasoning or ontology comparison was run; the
unchanged ontology claims retain the verification scope recorded in REV-026 and REV-027.
