# For agents working here

## Communications

This repository's record (`communications/`) follows the shared protocol in `Skreen5hot/communications`; the version
it follows is named in `communications/README.md`. That repository is the authority. Do not copy its rules here. This
team's code is `SDD`.

- **When a session starts, check the board** for alerts addressed to SDD that our record does not hold yet. The
  SessionStart hook runs `node tools/comms-inbox.mjs`, which clones or updates `Skreen5hot/communications` into the
  temp directory and runs
  `python <path to communications>/tools/inbox.py --code SDD --record communications`.
  If there is no GitHub token, read <https://github.com/Skreen5hot/communications/discussions/categories/alerts> and
  compare each alert's `record.sha256` with the `source.sha256` values in `communications/*/incoming/`. Tell the user
  what is waiting before doing other work.
- **Check again before a session ends.**
- **Recording a message:** copy the original into `communications/<team>/incoming/` byte for byte, under our own
  header with a `source` block, and run `node tools/communications.mjs`. Recording a message is not agreeing with it;
  what it asks for is the registrar's decision (Rule 4).
- **After committing an outgoing message,** announce it with `tools/alert.py <message.md> --post`. If you cannot post
  (no token), run it without `--post` and give the user the printed title and YAML block to post by hand. Never write
  the alert YAML by hand.
- **Name yourself as an agent** in every message, alert and board comment (Rule 5), and say at whose direction.
- **The board holds no status** (Rule 2). Do not mark Discussions answered or closed; only a message in the record
  closes a thread.

## Review

Internal review between the builder and an independent reviewer (Codex) follows `review/PROTOCOL.md`. The registrar,
as architect, authorizes the builder and the reviewer to work review rounds to completion without asking: fix
findings, deliver revisions, repeat until `review-accepted`. That covers the mailbox in `review/` only. Committing,
pushing, sending to other teams and the hold list stay with the registrar. At the registrar's direction
(2026-12-29), the builder runs the trigger, under protocol section 10.

- **Read limits.** The reviewer keeps the builder's read limits (protocol section 2). A review request never names
  `harness/` (except `harness/UI-CONTRACT.md`), `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/`, `aids/`,
  `judge*`, `m7/ci-*` or `m8/ci-*`.
- Write drafts outside the repository. Name them `YYYY-MM-DD-BLD-NNN-slug.md`.
- **Before committing anything under `review/`,** run `python -B tools/review_data_check.py --untracked`. It must
  report `ok`. It screens for private paths (protocol section 3), skips what the builder may not read, and passes a
  file on its legacy list only while that file is unchanged (ARCH-2026-12-29-002).
- Deliver with `python -B tools/review_mailbox.py deliver <draft> --folder builder-to-reviewer`.
- For an uncommitted file, use `commit: working-tree`, and copy its bytes to `review/snapshots/<message id>/<path>`.
- A revision names each artifact twice: `role: base` (the version reviewed) and `role: revised`.
- Wait for the trigger's `DELIVERED` line for your message id, then read the reply in `review/reviewer-to-builder/`.
  If the log shows `NO-DELIVERY` for your message, or a `PAUSE` file appears, stop and act as below.
- **At the start of a session**, make the checks of protocol section 8, rule 5, and report them to the registrar,
  beside the communications check: run `python -B tools/review_mailbox.py status` for the open threads and any
  message waiting on the registrar; read the trigger log in `%LOCALAPPDATA%\sdd-review-trigger` for every warning
  since the last attended session; and read each unattended run's summary since then, in `runs/<run id>/last.txt`
  there, including any assigned item a run skipped.
- **Running the trigger** (protocol section 10). Start it in the background with the reviewer's Python first on
  PATH: the protocol gives the command, and the interpreter's folder is in the builder's memory, not in the repository.
  - While a run is active, change no file outside `review/`.
  - When the trigger pauses itself, check that the run's processes have exited and what it delivered, tell the
    registrar both, then remove `PAUSE`.
  - On `NO-DELIVERY`, find the cause in the run's folder, and tell the registrar the cause and its fix before any
    `--retry`.
  - Report each trigger warning to the registrar when it is logged.
  - Stop or pause only a trigger you started. Never schedule it, and never create, repair or change the hold list:
    if the trigger refuses to start because `hold.json` is missing or unreadable, stop and tell the registrar.
