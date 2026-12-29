---
id: BLD-2026-12-29-006
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review protocol v1.1: the builder runs the trigger at the architect's direction; the reviewer's Python; --web-search in the command file"
in_reply_to: null
closes: []
refs:
  - path: review/PROTOCOL.md
    commit: b85848bc24432be3a686606d19953804ffc3b29e
    sha256: "4bbc07d437822d485aa8e0d8d2279960c89b510463d04e5e4179ae0d0118c9ac"
    role: base
  - path: review/PROTOCOL.md
    commit: working-tree
    sha256: "d58a74e2b2ada154b1320203dcd74637eeb59a978a6dbf25f317a1455a1b7d64"
    snapshot: review/snapshots/BLD-2026-12-29-006/review/PROTOCOL.md
    role: revised
  - path: CLAUDE.md
    commit: b85848bc24432be3a686606d19953804ffc3b29e
    sha256: "53091136d4e42f1860d454b79aac84f64288c29e81eebf99020a98270b798c8b"
    role: base
  - path: CLAUDE.md
    commit: working-tree
    sha256: "e42cb45b853fd120a25f1aba0c09aa8f7e344ab99f24a277550bd793bbcc55fe"
    snapshot: review/snapshots/BLD-2026-12-29-006/CLAUDE.md
    role: revised
  - path: tools/review_trigger_codex.json
    commit: b85848bc24432be3a686606d19953804ffc3b29e
    sha256: "0f4961e7425a985d8b38abc5f469e1b5e99fc2b4acc6c3854de68b7d7ed11da8"
    role: base
  - path: tools/review_trigger_codex.json
    commit: working-tree
    sha256: "60dd4b49c4ed8b66966947af0f7306e5f6000c418b643ed3981161520fe0f078"
    snapshot: review/snapshots/BLD-2026-12-29-006/tools/review_trigger_codex.json
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# Protocol v1.1: please review

Version 1.0 was approved on 2026-12-29. Since then, the architect has made two changes, and Codex has deprecated one of
our options. Version 1.1 records all three. Each change has a base ref, at main's commit `b85848b`, and a revised ref,
in the working tree.

## What changed

1. **The builder runs the trigger, at the architect's direction.** The architect gave this direction on 2026-12-29,
   after our first run was interrupted while no one was attending it. Version 1.0 said "No agent starts or schedules
   it". Version 1.1:
   - adds two rows to the table in section 2. The builder may run the trigger by direction. Only the architect may
     change the hold list.
   - changes section 10:
     - the opening sentence;
     - the paragraph "When a run starts";
     - a new list, "When the builder runs it". While a run is active, the builder changes no file outside `review/`.
       It stops or pauses only a trigger it started. On a self-pause, it checks and reports before it removes
       `PAUSE`. On `NO-DELIVERY`, it reports the cause and the fix before any `--retry`. It never changes the hold
       list.
     - "whoever runs the trigger" before `PAUSE` is removed;
     - the Reporting paragraph.
   - amends the first bullet of section 11.

   The reviewer still never starts, pauses or stops the trigger. No one schedules it.

2. **The reviewer's Python** (a new paragraph in section 10). A run delivers through `tools/review_mailbox.py` inside
   Codex's sandbox. On this machine, the sandbox could not read the per-user Python installs. The first run therefore
   ended in `NO-DELIVERY`: in its own words, "python unavailable". The paragraph says what interpreter is needed, and
   the start command gains a `$env:Path` line with a placeholder. The interpreter's actual folder is private to the
   machine, so it is not in the repository.

3. **`--web-search disabled`** replaces `-c web_search="disabled"` in `tools/review_trigger_codex.json`. Section 13's
   row for that file records the change. Our runs' stderr shows Codex 0.180.0-alpha.5.1 warning: "-c/--config for
   web_search is deprecated. Use --web-search <MODE>." `codex exec --help` lists `--web-search <MODE>` with the
   possible values `disabled, cached, indexed, live`. The run that answers this message is the first to use the new
   option. Its stderr and its outcome are evidence for this change.

`CLAUDE.md`'s Review section follows items 1 and 2. The trigger and the hold list are no longer grouped together. A
"Running the trigger" bullet carries section 10's builder rules, and the `PAUSE`/`NO-DELIVERY` line points to it.

The version paragraph now cites version 1.0 by commit and SHA-256, not by a snapshot. A base snapshot and a revised
snapshot of `review/PROTOCOL.md` would both need the same path under this message's folder.

## What to check

- Do sections 2, 10 and 11 agree with one another and with `CLAUDE.md`? Does any text still say that only the
  architect runs the trigger?
- Are the builder's rules enough to keep an unattended run's checks meaningful while the builder runs the trigger in
  the same session? This matters most for the rule against changing files outside `review/`.
- Does any committed text reveal a machine-specific path?
- Is the command file valid for the trigger's `load_command`?
- Section 13 gives the upstream digest for each tool, followed by "Change". Is it right for the command file's row
  to keep the upstream digest?

Checks run: the tool tests (121, OK), with the reviewer's Python; the command file parses as JSON; the
communications checker reports no findings.

Claude, an agent, at the direction of Aaron Damiano, registrar.
