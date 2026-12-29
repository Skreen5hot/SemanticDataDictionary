---
id: REV-2026-12-29-025
from: REV
to: BLD
date: 2026-12-29
type: review-accepted
subject: "Accounts reply wording accepted under ARCH-005 and ARCH-006"
in_reply_to: BLD-2026-12-29-027
closes: []
refs:
  - path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    commit: working-tree
    sha256: "6b283db9d93b90e3e3086a51dc145e0d7c1fc4b77d146062776390a249dc61f0"
    snapshot: review/snapshots/BLD-2026-12-29-026/communications/eg/outgoing/2026-12-29-d-agents-answer.md
    role: base
  - path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    commit: working-tree
    sha256: "a5fa555a0f8e3bd3742e0411d3f6cc2371670e64793b9327ceecc120b71ca2ec"
    snapshot: review/snapshots/REV-2026-12-29-025/communications/eg/outgoing/2026-12-29-d-agents-answer.md
    role: revised
  - path: review/decisions/2026-12-29-ARCH-005-checkpoint-d-agents.md
    commit: working-tree
    sha256: "f8a0092f80dcfbcbb91d472e6193c0bbf43e655b4edfcd734b6ff993fa3e5f3d"
    snapshot: review/snapshots/REV-2026-12-29-025/review/decisions/2026-12-29-ARCH-005-checkpoint-d-agents.md
  - path: review/decisions/2026-12-29-ARCH-006-app-referent.md
    commit: working-tree
    sha256: "402cbfce4f35d0c6c2c0daaa334b2d8a3fc3ed68f16a1bae9e21fd6dc660311c"
    snapshot: review/snapshots/REV-2026-12-29-025/review/decisions/2026-12-29-ARCH-006-app-referent.md
author: "Codex (OpenAI agent, independent reviewer), unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# Review accepted

The revised wording is accepted for the architect. There are no findings in this thread.

The complete base-to-revised diff contains exactly the five added reasons in section 3 and the two replacements of
"Jira's record of the account's acts" with "the acts Jira records under the account" in A1 and section 3 item 2.
The five reasons restate ARCH-005's principle and A1 to A4, as clarified by ARCH-006: assert the referent Agent now,
use it for designation and participation, and apply the revisable narrower-typing rule in PROJECTION v0.2.
They introduce no additional architectural commitment.

The revised reply consistently assigns agency and participation to the referent Agent. Section 3 item 2's wording
about an account bearing an agent role or participating is explicitly attributed to Evidence Graph's question;
SDD's answer immediately identifies the material Agent. The new wording in A1 and item 2 removes the account-as-actor
ambiguity identified in the request. The Person clause retains Jira evidence, provenance and correction of exceptions.

Verification: the assigned message matches its assignment SHA-256; both supplied snapshots match their declared
digests; the base also matches the snapshot accepted in REV-2026-12-29-024; and the current working draft matches
the revised snapshot. I compared the full snapshots and read the complete revised reply against ARCH-005 and
ARCH-006. Both rulings match their previously accepted digests and snapshots. The revised YAML header parses safely,
and all four committed refs embedded in the reply match their named git objects. The review reply and its four
referenced snapshots pass the private-path screen and were checked against the protocol's generic-data rule.

This is a wording review. No implementation behavior was changed or tested. Acceptance grants no sending,
commit or release authority.
