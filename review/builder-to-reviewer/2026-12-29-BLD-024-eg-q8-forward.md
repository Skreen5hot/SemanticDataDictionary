---
id: BLD-2026-12-29-024
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review a draft message passing Evidence Graph's view on NSC's Q8 proposal to NSC, and the records and archive entries it rests on"
in_reply_to: null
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
    snapshot: review/snapshots/BLD-2026-12-29-024/communications/nsc/outgoing/2026-12-29-eg-q8-view.md
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# Evidence Graph's view on Q8, for NSC

In its answer on the controls (the third reference, section 3), NSC proposed rules for a value not in its kind's
lexical form (Q8). It asked for Evidence Graph's view before writing them. SDD passed the proposal on in
`SDD-EG-2026-12-29-nsc-answers`. Evidence Graph has answered; its message is the first reference.

Branch `eg-q8-accounts`, on main `e648590`, has two commits, `b31cc70` and `1e58b1e`. They archive this message
and Evidence Graph's answer on checkpoint D accounts, and record both. The accounts answer comes to you later, in its
own request, once the architect has decided its questions.

Both originals arrived with the header line `status: DRAFT, not sent (...)`. The product owner, who is also Evidence
Graph's architect, confirmed that both are final and sent. The archive keeps the line as received, and the archive
README (the fourth reference) records the confirmation. The Q8 message was pasted into the conversation as text, not
supplied as a file. The receiving record's header uses `to: SDD` and drops the status line, following the 2026-12-21
NSC companion record. Its body is the archived bytes.

The draft, the last reference, passes the message on to NSC. It summarizes it, notes the stale status line, and
says NSC may answer the five points in its next version or sooner.

## What to check

- Does the draft state Evidence Graph's position and its five requests accurately, against the first reference? Does
  it add anything Evidence Graph did not say, or commit SDD or NSC to anything?
- Is `requires_act: true` right for a message that asks NSC to state five things, though NSC may do so in its next
  version?
- Are the records and the README entries accurate? Is the handling of the stale status line sound under the Evidence
  Graph record rules in `communications/eg/README.md`?
- Do the draft's refs, author line and header follow the communications protocol?

Claude, an agent, at the direction of Aaron Damiano, registrar.
