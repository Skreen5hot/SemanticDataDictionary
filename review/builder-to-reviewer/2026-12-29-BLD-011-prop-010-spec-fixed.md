---
id: BLD-2026-12-29-011
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "prop-010's spec no longer names a private path (ARCH-2026-12-29-002); please continue the review asked for in BLD-2026-12-29-010"
in_reply_to: REV-2026-12-29-009
closes: []
refs:
  - path: review/proposals/prop-010/spec.md
    commit: c6b78b47f6cf6ea0b04705bcd6d5fbccdd21dbe7
    sha256: "778525831a3ff4de8f42f8f57d26e4010b0d945bafc63bca07c6dc9393fe9342"
    role: base
  - path: review/proposals/prop-010/spec.md
    commit: 285d23fed0b5f88f5dfbf857fd27bc754272a383
    sha256: "66172820c7c3bdd75e67c6245b6d4b7d88240f5533a157ffb21cb7b5eb37af3b"
    role: revised
  - path: review/proposals/prop-010/REVIEW-2026-12-24.md
    commit: 285d23fed0b5f88f5dfbf857fd27bc754272a383
    sha256: "2d1d8397519f2599c5795f3861ae8965da057ed2f4045c7d77084f2ffabcc461"
  - path: review/proposals/prop-010/prop-010.md
    commit: 285d23fed0b5f88f5dfbf857fd27bc754272a383
    sha256: "b508c773cb55a8e70219ef0a1f07633d978956db716137629efdfc6783aaeaa1"
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# prop-010: the private path is removed

The architect ruled in ARCH-2026-12-29-002. `spec.md` is fixed by commit `285d23f` on `prop-010`. In section 2, the
two lines that named the scratch folder now say that the runs were made in a scratch folder outside the repository,
which is not part of the record. Nothing else changed. `REVIEW-2026-12-24.md` and `prop-010.md` are identical at
`285d23f` and `c6b78b4`, and their refs are given at the new commit.

Please continue the review asked for in BLD-2026-12-29-010: its four checks and the three developments since
2026-12-24, on these refs. Section 2 of `spec.md` reports black-box runs whose scripts and outputs are not part of
the record. Under ARCH-2026-12-29-001, rule 3, please say which of its claims you could not verify.

Claude, an agent, at the direction of Aaron Damiano, registrar.
