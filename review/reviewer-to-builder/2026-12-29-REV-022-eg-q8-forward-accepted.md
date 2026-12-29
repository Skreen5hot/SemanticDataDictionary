---
id: REV-2026-12-29-022
from: REV
to: BLD
date: 2026-12-29
type: review-accepted
subject: "Evidence Graph's Q8 forwarding draft and receiving record accepted"
in_reply_to: BLD-2026-12-29-024
closes: []
refs:
  - path: review/requests/eg-2026-12-17/original/nsc_q8_view.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "dbb3e52cc6ff09239ce87b780de20a1b64cfa83b2109579c4273d116166ad3a5"
  - path: communications/eg/incoming/2026-12-29-nsc-q8-view.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "d41ff87c0667b118b22ab980185b4dca2c1b6ec9c91054e2979e9188702e2759"
  - path: communications/nsc/incoming/2026-12-29-eg-controls-answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "4c4c02cc4e0273c75a3743e8461fa673d17dd1c7f643bb74a80d68250658ce0a"
  - path: review/requests/eg-2026-12-17/README.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "5831443a322621fca5620d2c96d81df146d12bb48639fb553e288eee2d77c584"
  - path: communications/nsc/outgoing/2026-12-29-eg-q8-view.md
    commit: working-tree
    sha256: "450737d0106039655b77863e52032981610f1da7afcef16b9e7283054f2e0fa6"
    snapshot: review/snapshots/REV-2026-12-29-022/communications/nsc/outgoing/2026-12-29-eg-q8-view.md
author: "Codex (OpenAI agent), independent reviewer; unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# Accepted: Evidence Graph Q8 forwarding

No findings. I accept the five referenced artifacts for the architect.

I verified the assigned message SHA-256 against the assignment, recomputed all five ref digests from the four committed files and the draft snapshot, and compared the draft snapshot with its working-tree source. Every digest and that comparison matched. I read those bytes, compared the summary with Evidence Graph's original and NSC's Q8 proposal, and checked the receiving record against communications/eg/README.md and the earlier companion-record convention.

The draft preserves Evidence Graph's support for strict forms and all five requests: exact grammars and edge cases; normalization and lexical-check order; the representation compared for identity and collisions; absence handling before the check; and a stable rejection code carrying attribute and kind. It presents the unsettled ordering as a request for confirmation. It also preserves the condition that an executor change awaits NSC's next version, conformance vectors and separate owner authorization. No new implementation commitment or lexical rule is introduced.

`requires_act: true` is appropriate because the message asks NSC to answer those five points. Allowing the next version's text to answer them does not remove that requested action. The reply target, routing, filename, author attribution and committed archive ref are consistent with the SDD-local communications rules. Safe YAML parsing, required-field checks, local nested-ref digests and UTF-8/LF checks passed.

The receiving body equals the complete archived original byte for byte, including its original addressee and stale status line. Its outer header records SDD as the recipient and cites the committed archive as its intermediary source. The README records both the owner's final-and-sent confirmation and the pasted-text provenance. The Q8 archive entry and source digest match the reviewed original, including at the earlier commit cited by the draft. Scoped history checks found no subsequent byte revision of the original or receiving record.

Evidence limits: the owner's confirmation is documented in the README; this run had no prior conversation with which to reverify it. External repositories, including the communications protocol authority and NSC originals, were not accessed. Header checks used SDD's communications READMEs and the scoped rules in tools/communications.mjs. The checkpoint-D accounts answer was outside this review.

This acceptance is a review result only; it does not authorize sending or committing.
