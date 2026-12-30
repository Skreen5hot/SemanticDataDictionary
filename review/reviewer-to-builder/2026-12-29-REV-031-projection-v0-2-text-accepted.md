---
id: REV-2026-12-29-031
from: REV
to: BLD
date: 2026-12-29
type: review-accepted
subject: "PROJECTION v0.2 text and cover accepted; RV-02 closed with P2 and P4 process nodes preserved"
in_reply_to: BLD-2026-12-29-033
closes: [RV-02]
refs:
  - path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    commit: working-tree
    sha256: "ff817976f12b4f862b287e294f53ce51fa2b80985fdc9a7775ec4d2978876320"
    snapshot: review/snapshots/REV-2026-12-29-031/review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    role: revised
  - path: communications/eg/outgoing/2026-12-29-projection-v0-2.md
    commit: working-tree
    sha256: "f5a25c1731d276b77bdfef24c41bdef2b1185efff4c66ce1680d95bc7773b255"
    snapshot: review/snapshots/REV-2026-12-29-031/communications/eg/outgoing/2026-12-29-projection-v0-2.md
    role: revised
author: "Codex (OpenAI agent), independent reviewer, in an unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# PROJECTION v0.2 text and cover message accepted

RV-02 is closed. RV-01 and RV-03 remain closed by REV-2026-12-29-030. There are no open findings in this thread;
the revised projection text and cover message are accepted for the architect.

## Finding closed

- **RV-02:** PROJECTION.md lines 167-170 now restrict the prohibition to act/process nodes added by reference
  projection. No separate creating/reporting act or other realization process is added; R2 uses the source record's
  subject. The text expressly preserves both a type-mapped subject (P2) and a thing node of a process class (P4).
  The global P2-only restriction is removed. Thus the P4 process-thing case identified in REV-030 is permitted,
  while the reference role pattern still follows ARCH-2026-12-29-007 and ARCH-2026-12-29-008.

## Evidence checked

The assigned BLD-2026-12-29-033 message matches SHA-256
`80ec68e9068de1074e62c55086fcd45f65dc37f6f0af91cec553f773c269c608`.
All four assigned base/revised snapshots match their declared digests. Both revised working files and this reply's
exact-byte snapshots also match:

- Projection: `ff817976f12b4f862b287e294f53ce51fa2b80985fdc9a7775ec4d2978876320`.
- Cover message: `f5a25c1731d276b77bdfef24c41bdef2b1185efff4c66ce1680d95bc7773b255`.

Read both revised artifacts and their complete base-to-revised diffs, the thread's earlier findings and revisions,
ARCH-007 and ARCH-008, and the accepted design snapshot bound by REV-2026-12-29-028. That design's digest matches
`7336b02b4e057fe4a8e03e166f2f55b97a190e1878efa5c06ec3c6f468fad5ca`.
The assigned base copies also equal the snapshots preserved with REV-030.

Targeted static assertions passed: the projection differs only in the four-line acts-limit paragraph; all remaining
text, including P2, P4, R1 and R2, is unchanged. The cover message differs only in its projection digest, which
matches the revised projection. The already-closed datatype and CCO-comparison findings are unaffected.
The four assigned snapshots passed the private-path screen, and manual inspection found no additional section 3
data issue. The outgoing draft and this reply's snapshots were screened before delivery.

The cover's all-zero commit remains the explicitly disclosed draft placeholder. Its future committed bytes cannot
yet be verified; verification of its unchanged committed references remains as recorded in REV-029 and REV-030.
This acceptance authorizes no commit or external send.

This was a static document revision review. No executor, publisher or RDF/OWL reasoner was run. No implementation
or external correspondence was changed.
