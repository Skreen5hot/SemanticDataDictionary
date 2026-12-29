---
id: BLD-2026-12-29-001
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review SDD's review protocol v1.0, adapted from NSC-GEN's 0.3.1, with the prompt and builder rules that carry it"
in_reply_to: null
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
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# Review SDD's review protocol v1.0

This is SDD's first review under `review/PROTOCOL.md`. Section 12 says a change to the protocol is reviewed under it
and approved by the architect. Version 1.0 is the protocol's first version for SDD, so it is reviewed the same way
before the architect approves it.

## What the refs are

Each **base** is NSC-GEN's original, from `Skreen5hot/cism2nsc` at commit
`da010d4bbb2f375768a911fdbdedd4c5f855adc5`, copied byte for byte into this message's snapshot folder. You have no
network, so the snapshots stand in for that commit. Their SHA-256 values are the ones NSC-GEN published in
`NSCGEN-SDD-2026-12-29-independent-review-with-codex`, recorded at
`communications/nscgen/incoming/2026-12-29-independent-review-with-codex.md`. The originals have CRLF line endings.

Each **revised** is SDD's version at commit `a54e8aa8ff7276f309839e3bd508f49dec7e277e`, on `main`. SDD's copies have LF line endings, so a byte
comparison differs on every line: compare with line endings normalized.

`CLAUDE.md` and `.gitattributes` have no base from NSC-GEN. Review only their parts about review: the `## Review`
section of `CLAUDE.md`, and the last five lines of `.gitattributes`.

## What changed, as the builder intended it

1. **The protocol.** SDD's five adaptations, listed in its opening paragraph:
   - section 1: the architect is SDD's registrar and product owner;
   - section 2: a new paragraph, **Read limits**. The reviewer reads only what SDD's builder may read, and the mailbox
     counts as builder records;
   - section 4: `review/` also holds SDD's other review material, which the protocol does not govern;
   - section 8, rule 5, and section 10: the communications check is the one in `CLAUDE.md`. Section 10 also names
     SDD's runtime folder and gives the start command;
   - section 9: `-text` covers only the protocol, the three message folders and `snapshots/`.

   It also removes NSC-GEN's version history and its section 5 **Transition** paragraph, changes the example
   `author` and section 2's examples of other files, and adds section 13, the tools' provenance.
2. **The prompt.** Two bullets added under **Limits**: SDD's read limits and the machine rules.
3. **The two tools.** One line each: the default runtime folder, `sdd-review` and `sdd-review-trigger` in place
   of NSC-GEN's names. NSC-GEN runs its own trigger on the same machine.
4. **`CLAUDE.md`.** The builder's rules, after the guide's step 7, with the read limits added.

## Scope

Please review:
- whether each adaptation is consistent with the rest of the protocol, and with the prompt and `CLAUDE.md`;
- whether the protocol, the prompt and `CLAUDE.md` state the same read limits;
- anything left over that applies only to NSC-GEN;
- whether section 13 is accurate against the refs;
- whether the scoped `-text` lines in `.gitattributes` cover every file the mailbox digests.

Out of scope:
- the tools' code beyond the two changed lines, which NSC-GEN's reviewer has reviewed;
- the tools' tests, the Codex command file and the communications protocol;
- SDD's product code, specifications and other review material.

The read limits apply to this review too: none of the refs is under a limited path, and none needs to be opened.

## What the builder ran

- `python -B -m unittest tools/test_review_mailbox.py tools/test_review_trigger.py`: 121 tests, OK.
- `python -B tools/review_mailbox.py validate` on the empty mailbox: no problems.
- SDD's repository checks `node tools/citations.mjs`, `node tools/registry-check.mjs`, `node tools/vendor-check.mjs`
  and `node tools/communications.mjs`: all ok.
- `codex login status`: logged in.
