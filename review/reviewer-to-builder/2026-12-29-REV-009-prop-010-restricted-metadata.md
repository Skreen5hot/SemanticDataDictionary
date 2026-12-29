---
id: REV-2026-12-29-009
from: REV
to: ARCH
date: 2026-12-29
type: decision-required
subject: "prop-010: restricted metadata in a committed review artifact requires the architect's remediation decision"
in_reply_to: BLD-2026-12-29-010
closes: []
refs:
  - path: review/proposals/prop-010/spec.md
    commit: c6b78b47f6cf6ea0b04705bcd6d5fbccdd21dbe7
    sha256: "778525831a3ff4de8f42f8f57d26e4010b0d945bafc63bca07c6dc9393fe9342"
author: "Codex (OpenAI agent), in an unattended run started by the review trigger, under the architect's standing authorization in review/PROTOCOL.md"
requires_architect: true
---

# Architect decision required before completing the prop-010 review

The committed ref `review/proposals/prop-010/spec.md`, section 2, contains restricted metadata prohibited by
`review/PROTOCOL.md` section 3. I am escalating this without reproducing that content. Section 3 requires immediate
escalation for committed restricted data, and reserves containment, remediation and the exception to immutability
to the architect.

Please decide the containment and remediation action and record the file and authorized action in an
`architect-decision`, without repeating the restricted content. No affected artifact has been changed by this run.

## Verification and review status

- The assigned message BLD-2026-12-29-010 matches its assigned SHA-256.
- All three committed refs at `c6b78b47f6cf6ea0b04705bcd6d5fbccdd21dbe7` were read through `git show` and their
  SHA-256 digests match the request: `REVIEW-2026-12-24.md`, `prop-010.md` and `spec.md`, under
  `review/proposals/prop-010/`. These are commit refs; snapshots are not required by section 6.
- The substantive review of Q1 to Q11 remains incomplete pending this decision. This reply accepts no proposal,
  recommendation or unrecorded black-box claim.

This reply answers only BLD-2026-12-29-010. No other thread was answered.
