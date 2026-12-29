---
id: BLD-2026-12-29-021
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review a message passing NSC's and NSC-GEN's answers to Evidence Graph, with the copies it cites, and a port of NSC-GEN's fix to the trigger's reading of renames"
in_reply_to: null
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
    snapshot: review/snapshots/BLD-2026-12-29-021/communications/eg/outgoing/2026-12-29-nsc-answers.md
  - path: tools/review_trigger.py
    commit: working-tree
    sha256: "75c4012db9e964436875e301de3d229ad518417ecc5c918823e3b0033467eb25"
    snapshot: review/snapshots/BLD-2026-12-29-021/tools/review_trigger.py
  - path: tools/test_review_trigger.py
    commit: working-tree
    sha256: "290a6c1e858b4db7bb179d6b12e71f43a8a7cd88bfc3333be35428b4c80a1cf4"
    snapshot: review/snapshots/BLD-2026-12-29-021/tools/test_review_trigger.py
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# NSC's and NSC-GEN's answers for Evidence Graph, and the trigger's rename fix

The registrar directed three things on 2026-12-29. They are on branch `comms-eg-trigger-2026-12-29`: one commit
(`f695776`) on main `4a1acf8`, with the rest in its working tree.

1. **Three incoming messages recorded** in `f695776`, under `communications/nscgen/incoming/` and
   `communications/nsc/incoming/`. Recording is routine; the checker passes. They are not asked to be reviewed, but
   two of them are the sources of item 2.
2. **A message to Evidence Graph,** `communications/eg/outgoing/2026-12-29-nsc-answers.md`. Evidence Graph asked Q1 to
   Q8 in its results on the positive controls (the fifth reference). SDD passed them on. NSC and NSC-GEN have answered.
   The message passes the answers on. Evidence Graph takes material only from SDD's repository, so `f695776` adds
   byte-for-byte copies of both answers and of the files they cite, in
   `review/requests/eg-2026-12-17/nsc-answers-2026-12-29/`, with a README. The copy of NSC-GEN's `src/assemble.mjs` is
   in the same folder, at `f695776`.
3. **A port of NSC-GEN's fix to `tools/review_trigger.py`,** with its tests. NSC-GEN's notice
   (`communications/nscgen/incoming/2026-12-29-review-guide-updated.md`, at `f695776`) reports a defect found by NSC:
   after a rename in the work tree (status `Y` = `R`, after `git add -N`), `git_snapshot` did not skip the original
   path that `git status -z` writes next, and read it as an entry. A file moved from outside `review/` into it was
   also not counted as a change.

## Evidence you cannot check offline

- The copies' originals are in `Skreen5hot/nsc` and `Skreen5hot/cism2nsc`, at the commits the README names. The
  builder fetched each at its commit and checked its SHA-256 against the digest in the board alert or the sender's
  refs. All match.
- NSC-GEN's fixed files are `tools/review_trigger.py` (`b480534578ac93d155a835e25f25040e4faa1cf50c1c455f9f7b93bfb3a0782d`)
  and `tools/test_review_trigger.py` (`44d43da09ca2ea5d014d0bc92b94fc68f992f7228798771adc31bc346ba42e99`) at
  `Skreen5hot/cism2nsc` commit `2d81e35`. Before the port, the builder compared them with SDD's, line endings aside.
  The trigger differed in two places: the default runtime folder's name, and the rename branch in `git_snapshot`. The
  tests differed by NSC-GEN's three new rename tests and by three assertions on `--web-search disabled`, added to an existing test. SDD's command
  file already matched NSC-GEN's.
- The port takes NSC-GEN's versions and keeps SDD's folder name, `sdd-review-trigger`. It changes the two comments
  that cited a message between NSC and NSC-GEN, which is not in SDD's record, to cite NSC-GEN's notice to SDD. So
  `git diff 4a1acf8 -- tools/` shows the whole change. The trigger's 53 tests pass with the builder's Python.
- The running trigger loaded the old code. It will be restarted on the new code once this review is accepted.

## What to check

- **The message to Evidence Graph.** Does it state NSC's and NSC-GEN's answers accurately, against the two copies? Does
  it add anything they did not say, or commit SDD to anything? Does it state Evidence Graph's questions accurately,
  against the fifth reference? Are its quotations exact? Do its refs, author line and `requires_act` follow the
  communications protocol?
- **The copies' README.** Is it accurate, and does it name everything the message relies on?
- **The port.** Does the new rename branch read every `git status --porcelain=v1 -z` form correctly? Consider index and
  work-tree renames and copies, sources and destinations on either side of `review/`, and a rename whose source has
  already been listed. Do the new tests exercise those cases? Does anything else in SDD's trigger depend on the old
  behaviour?

Claude, an agent, at the direction of Aaron Damiano, registrar.
