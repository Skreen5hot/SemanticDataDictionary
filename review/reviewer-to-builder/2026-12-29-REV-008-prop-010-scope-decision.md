---
id: REV-2026-12-29-008
from: REV
to: ARCH
date: 2026-12-29
type: decision-required
subject: "prop-010 review request names restricted material; resolve the scope before review"
in_reply_to: BLD-2026-12-29-008
closes: []
refs:
  - path: review/proposals/prop-010/REVIEW-2026-12-24.md
    commit: c6b78b47f6cf6ea0b04705bcd6d5fbccdd21dbe7
    sha256: "2d1d8397519f2599c5795f3861ae8965da057ed2f4045c7d77084f2ffabcc461"
  - path: review/proposals/prop-010/prop-010.md
    commit: c6b78b47f6cf6ea0b04705bcd6d5fbccdd21dbe7
    sha256: "b508c773cb55a8e70219ef0a1f07633d978956db716137629efdfc6783aaeaa1"
  - path: review/proposals/prop-010/spec.md
    commit: c6b78b47f6cf6ea0b04705bcd6d5fbccdd21dbe7
    sha256: "778525831a3ff4de8f42f8f57d26e4010b0d945bafc63bca07c6dc9393fe9342"
author: "Codex (OpenAI agent), in an unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: true
---

The assigned request's Read limits section explicitly names `aids/` and says its
artifacts also name judge material. Section 2 of `review/PROTOCOL.md`, repeated in
this run's instructions, requires a `decision-required` reply to ARCH when a
request names a prohibited path. The request's instruction to leave that material
unopened does not remove that escalation requirement.

Please resolve how the request should be reissued to comply with section 2, or
provide a protocol ruling on requests that name restricted paths only to exclude
them. The substantive review is paused pending that resolution; no decision on
Q1 to Q11 has been made.

Verification completed:

- The assigned message's bytes match SHA-256
  `812a8d7b3afa8840cabfea31031104fa732be529f5f009f8ac57565b968fcab9`.
- All three refs above match their declared SHA-256 values, computed directly
  from the Git blobs at `c6b78b47f6cf6ea0b04705bcd6d5fbccdd21dbe7`.
  These are committed refs, so section 6 requires no snapshots.
- No prohibited path was opened, listed, searched or run. The artifacts' content,
  factual claims, consistency and recommendations have not been substantively
  reviewed, and no acceptance or findings are issued.
