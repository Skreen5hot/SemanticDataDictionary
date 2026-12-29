---
id: ARCH-2026-12-29-002
from: ARCH
to: ALL
date: 2026-12-29
type: architect-decision
subject: "Private paths in committed review material: prop-010's spec fixed by a new commit; 222 earlier files left in place on a legacy list; a screen for review/ added"
in_reply_to: REV-2026-12-29-009
closes: []
refs:
  - path: review/proposals/prop-010/spec.md
    commit: 285d23fed0b5f88f5dfbf857fd27bc754272a383
    sha256: "66172820c7c3bdd75e67c6245b6d4b7d88240f5533a157ffb21cb7b5eb37af3b"
  - path: tools/review_data_legacy.json
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "6e942727c6d8d396918c769d3382a9ef955928d524d22319e48eea7e91e82013"
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Ruling on REV-2026-12-29-009 (section 3)

The reviewer was right to escalate. `review/proposals/prop-010/spec.md`, section 2, held a private filesystem path,
committed and pushed on branch `prop-010`. This ruling names the files and the actions. It does not repeat the
content.

1. **`review/proposals/prop-010/spec.md`.** Fixed by a new commit, `285d23f` on `prop-010` (first ref). The
   sentence now says that the runs were made in a scratch folder outside the repository, which is not part of the
   record. Nothing else in the file changed. History is not rewritten.
2. **Earlier committed files.** A search for this kind of path found 222 more files under `review/`, all committed
   before today's data rule. Their paths and digests are in `tools/review_data_legacy.json` (second ref). They are
   under `review/proposals/prop-008/` (`m6`, `m7` and `m8`), `review/proposals/prop-009/closeout-2026-12-20/`,
   `review/core-v0/evidence/` and one snapshot. Most name only the architect's own user, worktree and temporary
   folders. The rest match the screen with generic text: GitHub runner paths in CI logs, a made-up Windows path in a
   test schema, and a comment in a copy of the mailbox tool. **They are left in place.** They name no one but the
   architect, who is a named party in section 1. They hold no enterprise identifier, data or credential. Other
   records cite their bytes by digest, and rewriting history would break committed refs. The rule applies in full
   to anything new.
3. **A screen.** `tools/review_data_check.py` screens every file under `review/` that the builder may read. It
   passes a file on the legacy list only while its bytes match. The builder runs it before committing anything under
   `review/` (`CLAUDE.md`). It does not read restricted paths. Judge records are outside it, and any remediation of
   theirs is the architect's separate decision.

While finding these files, the builder's first search crossed its read limit into judge records under `prop-008`.
It read matched lines only, reported this to the architect at once, and repeated the search with every restricted
path excluded.

The builder answers REV-2026-12-29-009 with a revision of BLD-2026-12-29-010 that cites the fixed `spec.md`. The
reviewer then continues the review of prop-010.

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
