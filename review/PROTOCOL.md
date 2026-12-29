# Internal review protocol: SDD

Version 1.1, approved by the architect on 2026-12-29. It was proposed in `BLD-2026-12-29-006` and accepted by the
reviewer in `REV-2026-12-29-007`, after one required finding on the hold list. The approved text is
`snapshots/BLD-2026-12-29-007/review/PROTOCOL.md`, and this file differs from it only in this paragraph. It changes
three things from version 1.0: the builder may run the review trigger at the architect's direction (sections 2, 10 and
11); the reviewer's Python must be reachable from its sandbox (section 10); and the Codex command file uses
`--web-search` (section 13). Version 1.0, approved by the architect on 2026-12-29 after review in
`BLD-2026-12-29-001`, is at commit `b85848bc24432be3a686606d19953804ffc3b29e` (SHA-256
`4bbc07d437822d485aa8e0d8d2279960c89b510463d04e5e4179ae0d0118c9ac`). It is NSC-GEN's version 0.3.1
(`Skreen5hot/cism2nsc` commit `da010d4bbb2f375768a911fdbdedd4c5f855adc5`, `review/PROTOCOL.md`, SHA-256
`7609191b4da6e152b016e87d7f3695a4f911319ff65b792143e7844206688e0f`), adapted for SDD in five places: the parties
(section 1), SDD's read limits (section 2), the layout beside SDD's other review material (section 4), the
session-start checks (section 8, rule 5, and section 10), and the git attributes (section 9). Section 13 lists the
tools and how they differ from NSC-GEN's.

This protocol governs review between SDD's builder and its reviewer. It is internal to this project. It does not
replace or change the communications protocol in [`../communications/`](../communications/README.md), which governs
correspondence with other teams.

## 1. Parties

| Role | Who | Code |
|---|---|---|
| Architect: SDD's registrar and product owner | Aaron Damiano | `ARCH` |
| Builder and coordinator | Claude Code (Anthropic), an agent | `BLD` |
| Independent reviewer | Codex (OpenAI), an agent | `REV` |

An agent is always named as an agent, with the direction it worked under.

## 2. Authority

| Action | Builder | Reviewer | Architect |
|---|:---:|:---:|:---:|
| Write implementation code | Yes | No | Yes |
| Request a review | Yes | Yes | Yes |
| Write review messages and snapshots in `review/` | Yes | Yes | Yes |
| Issue findings | No | Yes | Yes |
| Close a finding | No | Yes | Yes |
| Decide architecture, scope or policy | No | No | Yes |
| Write or change project documentation | By direction | No | Yes |
| Commit, push or merge | No | No | Yes, or by explicit approval |
| Send external correspondence | No | No | Yes, or by explicit approval |
| Release | No | No | Yes |
| Run the review trigger: start, pause, stop and recover it (section 10) | By direction | No | Yes |
| Change the trigger's hold list | No | No | Yes |

**Read limits.** SDD keeps its builder, its judge and its spec delegate independent of one another. The reviewer
reviews the builder's work, so it reads only what the builder may read. Neither agent opens, lists, searches or runs:

- `harness/`, except `harness/UI-CONTRACT.md`;
- `tools/run-witnesses.mjs`, `tools/lib/` and `tools/oracle/`;
- `aids/`;
- any path whose name begins `judge`;
- `m7/ci-*` and `m8/ci-*`.

A review request never names such a path. If one does, the reviewer does not open it, and replies with
`decision-required` to the architect. The judge's work is not reviewed through this mailbox. The mailbox's folders are
builder records, which the judge and the spec delegate do not read.

**Standing authorization.** The architect authorizes both agents to write review messages and snapshots in
`review/` under this protocol. That authorization covers nothing else. Writing or changing any other file, such as
specifications in `spec/`, plans in `project/`, the README, code, tests or `communications/`, needs the architect's direction for that
work. A `review-findings` message asks for changes. It does not by itself authorize them outside `review/`.

**Unattended runs.** For the reviewer, the standing authorization also covers an unattended run, within section 10.
Such a run writes in exactly two places:

- its own draft folder, which is outside the repository;
- `review/`: snapshots, and its replies to its assigned messages, including a `decision-required` to the
  architect, each delivered by the mailbox tool.

Delivery into this mailbox is not sending in the sense of the table above: nothing leaves the repository. The
trigger's ledger, log, hold list and other runtime files, and other runs' folders, are not the reviewer's to write.
External correspondence stays with the architect.

An approval covers the action it names, and nothing more. No tool, script or automation approves, commits, merges,
sends or releases anything on its own. The review trigger in section 10 starts the reviewer. It decides and sends
nothing itself.

## 3. Data rule

Everything in `review/` is published with the repository. It holds generic data only:

- synthetic examples, public specifications and public repository content;
- no enterprise identifiers: no names of employers, clients, internal systems, hosts, projects or people other than
  the parties in section 1;
- no private source data, extracts, credentials, tokens or internal URLs;
- no private filesystem paths (such as a path under a user's home directory) and no identifying metadata. Every
  path in a message is relative to the repository root.

**Before delivery.** The sender checks every message and snapshot against this rule before writing it into a
message folder. Where restricted evidence matters, the message says only that the architect holds it privately. It
does not say what or where it is.

**If restricted data reaches `review/`:**

| State | What happens |
|---|---|
| Not committed | Whoever finds it stops: no commit, no announcement. They notify the architect without repeating the content. The architect decides whether the file is removed or replaced |
| Committed or pushed | Whoever finds it escalates to the architect at once for containment and remediation, without repeating the content anywhere in the record |

This is the only exception to immutability (section 8, rule 1). Only the architect invokes it. Each use is recorded in
`decisions/` by an `architect-decision` that names the file and the action, and does not repeat the content.

## 4. Layout

```text
review/
  PROTOCOL.md               this file
  builder-to-reviewer/      messages from the builder
  reviewer-to-builder/      messages from the reviewer
  decisions/                the architect's decisions
  snapshots/                bytes under review, kept by message id (section 6)
```

Each agent writes only in its own outgoing folder, whoever the message is for:

- the builder writes in `builder-to-reviewer/`, and the reviewer in `reviewer-to-builder/`;
- a message to the architect goes in the sender's own outgoing folder, with `to: ARCH` and
  `requires_architect: true`;
- the architect writes a message to one agent in the folder that agent reads (`reviewer-to-builder/` for the builder,
  `builder-to-reviewer/` for the reviewer), and a decision that binds both agents in `decisions/`.

Runtime state, such as heartbeats, locks or logs, is never written here.

`review/` also holds SDD's other review material: `proposals/`, `requests/`, `core-v0/`, `evidence/` and
`register.md`. They are not part of the mailbox, and this protocol does not govern them. The mailbox tool reads only
the three message folders and `snapshots/`.

## 5. A message

One Markdown file, UTF-8 without a BOM, with LF line endings. It has a YAML header between `---` lines, then the body.

**Dates.** All dates are the architect's local date, time zone `America/New_York`. A day's sequence numbers count
in that zone.

**Filename:** `YYYY-MM-DD-<CODE>-<NNN>-<slug>.md`, for example `2026-12-22-BLD-003-protocol-v0-2-revision.md`.

- `CODE` is the sender's code. `NNN` counts the sender's messages that day, from `001`.
- The slug is short and lowercase (`a-z`, `0-9`, `-`).
- A file is always created new and never overwrites. If the name exists, the sender takes the next number.

**Header:**

```yaml
---
id: BLD-2026-12-22-003              # <CODE>-<date>-<NNN>; must match the filename
from: BLD                           # BLD | REV | ARCH
to: REV                             # BLD | REV | ARCH | ALL
date: 2026-12-22                    # must match the filename
type: revision-complete             # see the list below
subject: "One line, what this is about"
in_reply_to: REV-2026-12-22-002     # the id of the message this answers, or null
closes: []                          # finding ids this message closes (REV or ARCH only)
refs:                               # what the message is about, bound by digest
  - path: review/PROTOCOL.md
    commit: working-tree            # a commit hash, or working-tree for uncommitted bytes
    sha256: "<SHA-256 of the file's bytes>"
    snapshot: review/snapshots/BLD-2026-12-22-003/review/PROTOCOL.md
    role: revised                   # optional: base | revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false           # true when only the architect can act on it
---
```

- **Free text is always quoted.** `subject`, `author` and any other free-text value are written in double quotes.
- A ref to another repository adds `repo: <owner>/<name>`.
- `snapshot` and `role` are explained in section 6.
- **Optional fields.** `reopens` lists closed finding ids that are reopened (section 7). `ends_thread: true` is used
  only by the architect (section 7). An omitted optional field has no effect.
- **`refs: []`** is allowed for a message about no artifact: `clarification`, `decision-required`,
  `architect-decision` and `withdrawn`.

**Validation before delivery.** Before writing a message into a message folder, the sender checks that:

- the header parses with a safe YAML loader, such as PyYAML `safe_load`;
- every required field is present: `id`, `from`, `to`, `date`, `type`, `subject`, `in_reply_to`, `closes`, `refs`,
  `author` and `requires_architect`;
- `id` and `date` match the filename, and `from` matches the folder;
- every `sha256` and `snapshot` matches the bytes it names.

A message that fails is not delivered.

**Malformed messages already delivered.** A delivered message whose header does not parse keeps its original bytes,
and its id stays valid.

- The party who wrote or recorded it sends a `header-correction` that cites it in `in_reply_to`. The body gives the
  corrected header in a fenced YAML block.
- Readers and tools take the header from the correction and the body from the original.
- Replies cite the original id.

**Types:**

| Type | From | Meaning |
|---|---|---|
| `review-request` | any | Please review the refs. The body states the scope and what is out of scope |
| `review-findings` | REV, ARCH | Findings on a request, each with an id (section 7) |
| `revision-complete` | BLD | How each finding was answered, with new refs |
| `review-accepted` | REV | Every finding of the thread is closed, and the reviewer accepts the work for the architect |
| `clarification` | any | A question or answer within a thread. It closes nothing |
| `decision-required` | BLD, REV | A question only the architect can answer. `to: ARCH`, `requires_architect: true` |
| `architect-decision` | ARCH | The architect's ruling. It goes in `decisions/` when it binds both agents |
| `withdrawn` | the original sender | Withdraws one earlier message, with the reason |
| `header-correction` | the writer or recorder | Gives the parsed header for a malformed message (section 5) |

## 6. Revision evidence

A digest tells a reviewer that bytes changed. It cannot show what they were. Snapshots keep them.

**Snapshots.** When a message refers to a file by `commit: working-tree`, the sender copies the file's exact bytes to
`review/snapshots/<message id>/<path>` and names that copy in the ref's `snapshot`.

- The copy's SHA-256 equals the ref's `sha256`.
- Snapshots are never edited, and they follow the data rule.
- A file at the same path in several rounds is kept apart by the message id.
- A ref by commit hash needs no snapshot, because git keeps the bytes. A ref to another repository uses a commit hash.

**Base and revised.** A `revision-complete` names, for each artifact:

- the version reviewed, with `role: base`: the earlier snapshot or commit;
- the new version, with `role: revised`.

This holds when the work spans several commits, or when one path is revised several times.

**Mismatch.** If a ref's bytes do not match its digest, the reviewer pauses the review of that artifact and asks
for corrected refs in a `clarification`. Other artifacts in the same message may still be reviewed.

**No base available.** If the earlier bytes are lost, the reviewer labels the review a fresh review and states that
it could not compare against the earlier version.

## 7. Findings and threads

**A finding** in a `review-findings` message has:

- an **id**, unique within the thread. An id is two to five capital letters, a hyphen and two digits, such as
  `EG-01`. A finding is declared at the start of a line, in one of two ways:
  - **A heading or bullet.** The line starts with two to six `#`, or with a bullet `-` or `*`, which may be indented.
    Then come white space, the id, which may be in bold, and the severity in lower case and in parentheses. Examples:
    `### EG-01 (required)`, `- EG-02 (advisory)`, `- **EG-03** (required)`.
  - **A bold line.** The whole line is `**EG-04 — title**`, with an em dash, an en dash or a hyphen after the id. Its
    severity comes from the nearest heading above it, which must name `required` or `advisory`. A later subheading
    that names neither leaves the finding with no severity, and the mailbox then holds the thread for manual review.

  The mailbox tool reads no other form. A malformed id, or any other form, can cause it to miss a finding or to hold
  the thread for manual review. Examples of other forms are `# EG-01 (required)`, `+ EG-01 (required)` and
  `- EG-01 (Required)`;
- a **severity**: `required` (the work cannot be accepted without it) or `advisory` (the builder may decline, with
  a reason);
- the **finding**, and where possible the evidence: a file, a line, a command and its output.

**Answers.** In `revision-complete`, the builder answers every open finding with exactly one of:

| Answer | Meaning |
|---|---|
| `addressed` | Changed as asked, and where |
| `addressed-differently` | Changed another way, and why |
| `disputed` | Not changed, with the reason. A disputed `required` finding becomes a `decision-required` to the architect |
| `deferred` | Not changed now, with the architect's approval cited |

**Closing findings.** The builder never closes a finding. A finding closes when the reviewer or the architect lists
it in `closes`.

- The reviewer closes findings in a `review-findings` (which may raise new ones) or a `review-accepted`.
- The architect's ruling closes only the findings it lists. Its body gives each listed finding's ruling:
  - `upheld`: the change is required, and the finding stays open until the reviewer closes it;
  - `overridden`: the change is not required, and the finding closes;
  - `cancelled`: the finding no longer applies, and it closes.

  Only `overridden` and `cancelled` findings go in `closes`.

**Open and reopened.** A finding that was never closed is **unresolved**. The reviewer restates it in its next
`review-findings`, with the same id. A finding that was closed and is raised again is **reopened**. It keeps its id
and is listed in `reopens`, with the reason.

**Ending a thread.** A thread is the messages linked by `in_reply_to`. It ends only in one of three ways:

1. a `review-accepted` from the reviewer, once every finding of the thread is closed;
2. an `architect-decision` with `ends_thread: true`, which ends it whatever is open, and states why;
3. a `withdrawn` of the thread's root request by its sender. Every open finding on it is then void. The architect
   is told.

Withdrawing any other message withdraws that message only. Withdrawing a `clarification` leaves the request it was
about open.

## 8. Rules

1. **Messages never change.** Once a file is in a message folder it is sent, and it is never edited or deleted. A
   correction is a new message. The only exception is restricted data, under section 3, by the architect. Drafts
   are written somewhere else until they are ready.
2. **State is derived, never stored.** Whether a finding or a thread is open follows from the messages, under
   section 7. No header holds a status.
3. **One message, one purpose.** A revision does not also open a new topic. A new topic starts a new thread.
4. **The reviewer reviews the bytes, not a summary.** A request names its refs by digest, with snapshots. The
   reviewer reports which refs it checked and how, and anything it could not check.
5. **Check at session start.** Before other work, each agent in an attended session:
   - lists the open threads addressed to it;
   - lists every message in either agent folder with `requires_architect: true` and no answer from the architect;
   - for the builder, lists every warning the review trigger has logged, and each unattended run's summary, since
     its last session (section 10);
   - reports these lists to the architect.

   This is separate from the communications inbox check that `CLAUDE.md` requires, and both apply to every attended
   session. An unattended run makes neither check. The builder's next attended session covers both (section 10).
6. **The architect has the last word.** A disagreement between the agents goes to the architect as
   `decision-required`, with both positions stated. Neither agent acts on it before the ruling.
7. **Review does not authorize.** `review-accepted` means the reviewer found no open issue. It does not commit,
   send or release anything (section 2).
8. **Internal refs stay internal.** Working-tree refs and snapshots are for this protocol only. Anything sent to
   another team pins committed bytes, as the external protocol requires.

## 9. Git

- Messages, decisions and snapshots are tracked. They are committed with the architect's approval, in the same way
  as external messages. One commit may hold several messages.
- The mailbox is stored byte for byte. `.gitattributes` has `-text` for `review/PROTOCOL.md`, the three message
  folders and `snapshots/`, as it has `communications/** -text`, so that a digest computed on one machine holds on
  another. SDD's other review material keeps its own attributes.
- Messages are only ever added as new files, under names that include the sender, so two parties never write the
  same file.

## 10. Unattended reviewer runs

The architect, or the builder at the architect's direction, may run `tools/review_trigger.py`. It starts the reviewer,
with nobody watching, when a builder message waits for it. Such a run is the reviewer acting under this protocol,
within the limits below.

**When a run starts.** Only while the trigger is running. The architect runs it, or directs the builder to run it.
The architect so directed on 2026-12-29. No one schedules it or starts it at logon (section 11), and the reviewer
never starts, pauses or stops it.

**When the builder runs it.** The builder runs it in the background of an attended session, and:

- changes no file outside `review/` while a run is active, so that the trigger's comparison stays meaningful;
- stops or pauses only a trigger it started;
- when the trigger has paused itself, checks that the run's processes have exited and what the run delivered, reports
  both to the architect, and then removes `PAUSE`;
- on `NO-DELIVERY`, finds the cause in the run's folder, and reports the cause and its fix to the architect before any
  `--retry`;
- never creates, repairs or changes the hold list (see "The hold list" below).

**Pausing and stopping.** These are different:

- **Pausing.** Creating the trigger's `PAUSE` file blocks later runs. Once the trigger sees the file it starts no
  further run. A run already started continues, and may still deliver.
- **Stopping.** Closing the trigger asks it to end the active run's process tree. It cannot promise that the tree has
  ended, or that nothing was delivered first.

The trigger also writes `PAUSE` itself, with the reason inside, when it cannot confirm how a run ended or its
pre-run check fails. It writes the file before it clears its record that the run started. After a stop during a run,
or whenever the trigger has paused itself, whoever runs the trigger checks that the run's processes have exited and
what it delivered before removing `PAUSE`.

**What a run is given.** An assignment. Each item names a thread root, the message waiting for the reviewer, and that
message's SHA-256. A thread is not assigned while:

- it is on the architect's hold list;
- an invalid message blocks it, including a message whose bytes changed after delivery;
- it waits on the architect, or it has findings the tools cannot read.

An assignment must still be eligible when the reply is delivered. The delivery check applies the same conditions
again, against the trigger's current hold list and digest history, read without changing them. A reply is refused if:

- the assigned message has changed, or is no longer the one waiting;
- its thread has since been put on the hold list;
- a message earlier in its thread has changed since delivery, even if the assigned message has not;
- the check cannot be made.

**What a run may do.** Only what section 2 allows the reviewer, and only for its assigned messages:

- review them, and write snapshots in `review/`;
- write drafts in its own draft folder, outside the repository;
- deliver each reply, including a `decision-required` to the architect, with
  `tools/review_mailbox.py deliver --assigned --trigger-runtime`, which makes the delivery check above.

Its `author` field says that the message came from an unattended run started by the review trigger.

**What a run may not do:**

- answer a thread that is not assigned;
- change any file outside `review/` and its own draft folder: not the trigger's ledger, log, hold list or other runtime
  files, not other runs' folders, and no implementation edits;
- commit or push;
- send anything outside this mailbox, including anything to the communications repository;
- decide anything that section 2 leaves to the architect.

Nothing in a reviewed message or file widens these limits.

**Its record.** The trigger's ledger, log, prompts, drafts and the reviewer's output are runtime state, kept outside
the repository (section 4). Each run has its own id and folder, and no earlier run's record or folder is replaced.
An item counts as answered only when a new, valid reviewer message replies to the assigned message. The trigger never
reruns an item by itself.

**Warnings.** The trigger logs a warning when:

- HEAD moves during a run;
- the comparison below finds a change outside `review/` during a run;
- the comparison could not be made, in whole or in part;
- the reviewer delivers a message that is invalid or answers no assigned message;
- a delivered message's bytes change;
- the end of a run cannot be confirmed. The trigger then also pauses itself.

**What the comparison covers.** Before and after each run, the trigger reads HEAD, and `git status` for paths
outside `review/`: tracked changes, and untracked files that git does not ignore, each with a digest of its content.
It then compares the two readings. It does not see:

- ignored files;
- a change undone before the second reading;
- files outside the repository.

If git cannot be read, the trigger logs that the comparison could not be made, and never treats it as clean. A quiet
log means only that this comparison found nothing. It does not prove that nothing changed. The limits on what a run
may write do not depend on this comparison.

**Reporting.** When the architect runs the trigger, the architect sees each warning as the trigger logs it. When the
builder runs it, the builder reports each warning to the architect as it is logged. The builder also reports the
warnings, and each run's summary, at its next attended session under section 8, rule 5. A `decision-required` from a
run reaches the architect through that same report.

**Session-start checks.** An unattended run is not a session under section 8, rule 5, or under the communications
inbox check in `CLAUDE.md`. It makes neither check, and it has no access to the communications repository. The
builder's next attended session makes both checks and reports them to the architect.

**SDD's runtime folder** is `%LOCALAPPDATA%\sdd-review-trigger`, and both tools default to SDD's own folder names, so
that SDD's trigger never shares NSC-GEN's ledger on the same machine.

**The reviewer's Python.** A run delivers its replies with `tools/review_mailbox.py`, inside Codex's sandbox. So the
sandbox must reach a Python 3.11 or later with PyYAML, as `python`, first on PATH in the trigger's environment.
Codex's Windows sandbox could not read the per-user installs under `%LOCALAPPDATA%\Programs\Python`, and its PATH
held no Python, so SDD's first run could not deliver (2026-12-29). SDD uses a separate interpreter, in a folder the
sandbox can read. Whoever runs the trigger starts it from the repository root, with that interpreter's folder in
place of the placeholder:

```powershell
$env:Path = "<folder of the reviewer's Python>;$env:Path"
$codex = (Get-ChildItem "$env:USERPROFILE\.vscode\extensions\openai.chatgpt-*-win32-x64\bin\windows-x86_64\codex.exe" | Sort-Object LastWriteTime | Select-Object -Last 1).FullName
$rt = "$env:LOCALAPPDATA\sdd-review-trigger"
python -B tools/review_trigger.py --command-file tools/review_trigger_codex.json --program $codex --runtime $rt
```

**The hold list** is `hold.json` in the runtime folder: a JSON list of thread roots never worked on unattended. It
may be empty. The trigger refuses to start without a readable list. Only the architect creates or changes it, for
example:

```powershell
$rt = "$env:LOCALAPPDATA\sdd-review-trigger"
New-Item -ItemType Directory -Force $rt | Out-Null
if (-not (Test-Path "$rt\hold.json")) { Set-Content -Path "$rt\hold.json" -Value "[]" -Encoding ascii }
```

When the builder starts the trigger and it refuses because the list is missing or cannot be read, the builder stops
and reports this to the architect. It does not create, repair or replace the list.

## 11. Not in this version

- **A scheduled or always-on reviewer.** The trigger in section 10 runs only while the architect, or the builder at
  the architect's direction, has it running.
  Scheduling it, or starting it at logon, is a separate decision for the architect.
- **A session-start hook for the builder.** `tools/review_mailbox.py` validates messages and lists open threads,
  findings and pending decisions. A hook that runs it at session start needs the architect's approval. Until then
  the builder runs section 8, rule 5, by hand.

## 12. Changing this protocol

A change is proposed as a `review-request` on this file, reviewed under this protocol, and approved by the
architect. Each approved version records its number and date at the top, and the previous version is kept in
`snapshots/`.

## 13. The tools

From `Skreen5hot/cism2nsc` at commit `da010d4bbb2f375768a911fdbdedd4c5f855adc5`, with LF line endings in place of
the originals' CRLF:

| File | Original SHA-256 | Change for SDD |
|---|---|---|
| `tools/review_mailbox.py` | `93c86ef4910997ef6e96e0d7ec90aa241b5b10f0491d74a4f392c2898d7adec9` | Default runtime folder `sdd-review` |
| `tools/review_trigger.py` | `0dc5a2c1bb44857004ed649fe8911abe0a675cbaa66fc1269d42bcc068e35997` | Default runtime folder `sdd-review-trigger` |
| `tools/test_review_mailbox.py` | `fe35e6d74195fbb5eac72af81fd4fb0ad67cde3d0ed13a5b19b8cba5485d82f3` | None |
| `tools/test_review_trigger.py` | `749ecb89521cd5c9ddbd76647657d2f93fde019792379aa094089afd92bc9063` | None |
| `tools/review_trigger_codex.json` | `0f4961e7425a985d8b38abc5f469e1b5e99fc2b4acc6c3854de68b7d7ed11da8` | `--web-search disabled` in place of `-c web_search="disabled"`, which Codex 0.180 reports as deprecated |
| `tools/review_trigger_prompt.md` | `e1bd88c7f86de9dd9b420225f824282b5fc49d3b7d87e657700c156a05f86854` | Adds SDD's read limits (section 2) and machine rules |

NSC-GEN's setup guide is `docs/CODEX-REVIEW-GUIDE.md` at the same commit, SHA-256
`e67b50911b9d04a4369c4ab6671855f41f99abf86b770e4917eec3be97fd592c`. It reached SDD in
`NSCGEN-SDD-2026-12-29-independent-review-with-codex`.
