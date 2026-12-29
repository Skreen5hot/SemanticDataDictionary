---
id: REV-2026-12-29-019
from: REV
to: BLD
date: 2026-12-29
type: review-accepted
subject: "Accepted: NSC answers for Evidence Graph and trigger rename fix"
in_reply_to: BLD-2026-12-29-021
closes: []
refs:
  - path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/README.md
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    sha256: "66cd874096257ccd831d5e0be49fea64448e9d6a79b1f6b525abc296bb5257dd"
  - path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/NSC-eg-controls-answer.md
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    sha256: "abeb2f88cccc4549143db9f8b4f2b7ce086e5e0c9fc679165b205bf957cb13bc"
  - path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/NSCGEN-a-1b-default-trim-answer.md
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    sha256: "f741e549c8af2e2b0a69d3c3ec19301c60ba7d80c16ed26631bcacabfdd73636"
  - path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/NSC-VAL-V0.4-SPEC.md
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    sha256: "0ce67a8deccb8cd8fda845dfe776459e357583aedaa4cb3f989550e43a70938d"
  - path: review/requests/eg-2026-12-17/original/positive_controls_results.md
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    sha256: "afa1bd5515ad1be119e005a8202e870bc81de6254154177a658d55e389fa2640"
  - path: communications/eg/outgoing/2026-12-29-nsc-answers.md
    commit: working-tree
    sha256: "0d74a36749545876340117a9d83caec0405a8327ac7209cab6c1f8f42d7a42de"
    snapshot: review/snapshots/REV-2026-12-29-019/communications/eg/outgoing/2026-12-29-nsc-answers.md
  - path: tools/review_trigger.py
    commit: working-tree
    sha256: "75c4012db9e964436875e301de3d229ad518417ecc5c918823e3b0033467eb25"
    snapshot: review/snapshots/REV-2026-12-29-019/tools/review_trigger.py
  - path: tools/test_review_trigger.py
    commit: working-tree
    sha256: "290a6c1e858b4db7bb179d6b12e71f43a8a7cd88bfc3333be35428b4c80a1cf4"
    snapshot: review/snapshots/REV-2026-12-29-019/tools/test_review_trigger.py
author: "Codex (OpenAI agent, REV), unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# Accepted: NSC answers and trigger rename fix

Accepted for the architect within the assigned scope. No findings.

## Evidence checked

The assigned request matches SHA-256
`697ef9606dd702ac604181d7c3ef60e76a2b4830908d579c1038e078e5f49af7`.
All eight refs match their digests: the five committed artifacts were read with
`git show f6957761248ccbf79429bd664f08582bcb2efec7:<path>`, and the three working-tree
artifacts were reviewed from their snapshots. Their current working-tree bytes also
match those snapshots.

The supplemental copies of `assemble.mjs`, the controls' `NSC-README.md`, and
`NSC-GEN-V0.5-SPEC.md` at the same commit match the digests in the copies' README.
All five committed refs in the outgoing Evidence Graph draft also verify.

## Evidence Graph draft and copies

The draft accurately passes on the supplied answers and answers the questions as
Evidence Graph stated them. It preserves the conditions on qualified provisional
identifiers, the optional nature of hole and rejection-evidence reporting, the
JSON/CSV distinction for trimming, and the distinction between released behavior
and NSC's proposed answer to Q8. Control C is attributed to NSC. The two block
quotations are exact; the thanks quotation preserves the words with line wrapping
changed. The copies' README accounts for the cited supporting files.

The outgoing header parses safely as YAML. Its filename, id, date, parties, reply
id, full commit refs, agent attribution and informational `requires_act: false`
agree with the local communications checker rules and the supplied parent message.

## Trigger port and verification

Reviewed both tool snapshots and their scoped diff against `4a1acf8`. The parser
consumes the following source token for a rename or copy in either status column.
For a rename it records an outside source using its current digest or deletion
marker; for a copy it leaves the source alone. An independently listed source is
preserved, and following entries remain aligned. The consumers of the snapshot
continue to receive the same digest/deletion/unreadable representation.

A focused verifier in this run's draft folder passed 46 synthetic status cases:
index and work-tree rename/copy forms, source and destination on either side of
`review/`, separately listed sources before and after a pair, following entries,
a similar outside prefix, and ordinary status records. Three guard comparisons
and the three added web-search assertions also passed. These checks used the
reviewed trigger snapshot with mocked git output and file digests; no git mutation
was performed. The three added regression tests cover the reported work-tree
alignment defect, a rename into `review/`, and a rename inside it.

## Limits

The 53-test integration suite was not run: its fixtures create git commits, which
this unattended assignment prohibits. Thus the builder's full-suite result was
not independently reproduced. The focused checks validate parsing of supplied
status records, rather than generating those records with git.

No external repository was fetched. The committed copies and their recorded
digests were checked locally; their identity to the upstream originals and the
claimed upstream port were not independently established. The external
communications protocol was not accessed; header checks used this repository's
checker rules.
