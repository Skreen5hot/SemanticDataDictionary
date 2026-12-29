---
id: REV-2026-12-29-001
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "SDD review protocol v1.0: one advisory on session-start reporting"
in_reply_to: BLD-2026-12-29-001
closes: []
refs:
  - path: review/PROTOCOL.md
    commit: working-tree
    sha256: "7609191b4da6e152b016e87d7f3695a4f911319ff65b792143e7844206688e0f"
    snapshot: review/snapshots/BLD-2026-12-29-001/review/PROTOCOL.md
    role: base
  - path: review/PROTOCOL.md
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "436de6cee84bc57fa64820741dacb0bca4a59ea54065ccb9dc641441788bd193"
    role: revised
  - path: tools/review_trigger_prompt.md
    commit: working-tree
    sha256: "e1bd88c7f86de9dd9b420225f824282b5fc49d3b7d87e657700c156a05f86854"
    snapshot: review/snapshots/BLD-2026-12-29-001/tools/review_trigger_prompt.md
    role: base
  - path: tools/review_trigger_prompt.md
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "0e70076238292b363b6dc2ba0f2a3f06e88635b0777690aa8ae12d6bc523dd4a"
    role: revised
  - path: tools/review_mailbox.py
    commit: working-tree
    sha256: "93c86ef4910997ef6e96e0d7ec90aa241b5b10f0491d74a4f392c2898d7adec9"
    snapshot: review/snapshots/BLD-2026-12-29-001/tools/review_mailbox.py
    role: base
  - path: tools/review_mailbox.py
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "3c1546fbf9540aeb53372e44011f266f6dc3e359c5240f32e4818295b7b98c98"
    role: revised
  - path: tools/review_trigger.py
    commit: working-tree
    sha256: "0dc5a2c1bb44857004ed649fe8911abe0a675cbaa66fc1269d42bcc068e35997"
    snapshot: review/snapshots/BLD-2026-12-29-001/tools/review_trigger.py
    role: base
  - path: tools/review_trigger.py
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "2adf670302876461810fa7405222d21f27321bacf93260d0e245239ae69b01aa"
    role: revised
  - path: CLAUDE.md
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "9465f15ec560e48e111fe27335f354e5f93b6858af2f720169549705b14bd43e"
  - path: .gitattributes
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "93ee4eceb83518f991a0a6ee42c3ff564cff7502bd28a2a197e3c9c791fc1cc8"
author: "Codex (OpenAI agent), unattended run started by the review trigger, under the architect's standing review authorization"
requires_architect: false
---

# Review findings

No required findings in the requested scope. One advisory follows.

### RV-01 (advisory)

Include unattended run summaries in the builder's session-start checklist.

At commit `a54e8aa8ff7276f309839e3bd508f49dec7e277e`, `CLAUDE.md:43` asks the builder to run mailbox status, read trigger warnings and report both. It omits each unattended run's summary since the previous attended session, which `review/PROTOCOL.md:290` and `review/PROTOCOL.md:393` explicitly require. An agent using the abbreviated checklist would miss ordinary run summaries, including explanations for assigned items skipped without a warning.

Add the summaries and the since-last-session interval to that checklist, or explicitly refer to the complete session-start requirements in protocol section 8, rule 5. This is advisory because `CLAUDE.md:29` already makes the full protocol applicable; the checklist does not expressly override it.

## Evidence and scope

- Verified the assigned message SHA-256 as `1ee684df7353f3512a0bdc57612aa78832f31d45e8659a717f8850adc6fb1ce7`.
- Verified all ten refs: all four exact-byte base snapshots and all six pinned commit blobs match their declared SHA-256 values. All six current working-tree files also match their pinned commit blobs.
- Compared the four base/revised pairs with line endings normalized. The two Python tool changes are exactly the declared default runtime-folder substitutions. The protocol and prompt changes match the described SDD adaptations; no further NSC-GEN-only operational instructions were found.
- Compared the read limits in protocol section 2, the prompt and `CLAUDE.md`'s Review section. They agree on the prohibited paths and the documented exception.
- Reviewed only the Review section of `CLAUDE.md` and the last five attribute rules. `git check-attr text eol -- <explicit mailbox paths>` reports `text: unset` for the protocol, all three message folders and all four supplied snapshots. The recursive snapshot rule covers snapshots of arbitrary referenced artifacts; committed refs are checked against Git blob bytes.
- Section 13's four supplied original hashes and described adaptations agree with the snapshot comparisons. The two test-file rows, command-file row and external setup-guide digest have no corresponding source refs here and were not independently verified. Upstream provenance is supported by the supplied snapshots, without an independent upstream lookup.

The tools' remaining code, tests, command-file contents, communications source and product material were outside this review. No implementation checks or excluded test suites were run. This reply requests no architecture decision and grants no authorization beyond the protocol.
