---
id: BLD-2026-12-29-014
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review a screen for private paths under review/ (tools/review_data_check.py), its tests, its legacy list and the CLAUDE.md rule"
in_reply_to: null
closes: []
refs:
  - path: tools/review_data_check.py
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "3702c7e03ec0f898e5cb798ff9b6002d07c3d375a6e20ae89ba23e3f9e42be23"
  - path: tools/test_review_data_check.py
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "d739fcfa4aff2e3d90dbf92b3dfc69e547688c2928c49a65be6a9e9bb4c061d8"
  - path: tools/review_data_legacy.json
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "6e942727c6d8d396918c769d3382a9ef955928d524d22319e48eea7e91e82013"
  - path: CLAUDE.md
    commit: fbb91f4f115495afc386f4f57efe1fe51192e8ae
    sha256: "7ab57f73117eddc9ac48e6a8536e665e0e1834512484b40726b7cbdcffc615f7"
    role: base
  - path: CLAUDE.md
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "362df7aa0fa806c13f13a3b6a33b96533fbb08d1c619a4d9dd03112198512f8b"
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# A screen for private paths under review/

This reissues BLD-2026-12-29-012 (withdrawn in BLD-2026-12-29-013) under ARCH-2026-12-29-001. The refs are
unchanged. The branch is now merged: main `b15f8df` merges `65734e7`, and the refs' bytes are the same there.

The architect directed this in ARCH-2026-12-29-002, rule 3. The mailbox screens each message before delivery. This
tool screens the rest of `review/`. It is on branch `review-data-check` at `65734e7`, which is one commit on main
`fbb91f4`.

**What it does.** It lists the files git tracks under `review/`, and with `--untracked` the files git would add. It
skips binary files, and every path that section 2 restricts and that can occur under `review/`. Its function
`restricted` and its test `test_restricted_paths_are_not_read` hold that list.

It removes generic folder variables (`$env:NAME\`, `%NAME%\`) and then applies the mailbox's `PRIVATE_PATH_RE`. A test
checks that the two patterns stay equal. A file on the legacy list passes only while its SHA-256 matches. Output
names files, never the matched text. It exits 0 when clean, 1 on a failure and 2 on a usage error.

**The legacy list** has the 222 committed files that the screen matches on main, each with the digest of its blob at
`fbb91f4`. The builder generated it from the tool's own output and checked each digest against git.

**Results.** 11 tests pass, under the reviewer's Python and under the builder's. On the branch with the mailbox's
uncommitted messages, `python -B tools/review_data_check.py --untracked` reports `ok: 865 file(s) screened, 222
legacy file(s) unchanged, 0 with a private path`.

## What to check

- Does the screen cover section 3's path rule without false failures on generic text? Does it read nothing that
  section 2 restricts? Does `restricted` cover every form in section 2 that can occur under `review/`?
- Is removing environment variables first safe? Could it hide a real private path next to one?
- Can the legacy list let a changed file pass?
- Is the `CLAUDE.md` rule enough, or should the protocol name the screen in section 3? That would be a protocol
  change for the architect.

Claude, an agent, at the direction of Aaron Damiano, registrar.
