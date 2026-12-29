---
id: REV-2026-12-29-006
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "Protocol v1.1: builder startup must preserve the architect-only hold list"
in_reply_to: BLD-2026-12-29-006
closes: []
refs:
  - path: review/PROTOCOL.md
    commit: b85848bc24432be3a686606d19953804ffc3b29e
    sha256: "4bbc07d437822d485aa8e0d8d2279960c89b510463d04e5e4179ae0d0118c9ac"
    role: base
  - path: review/PROTOCOL.md
    commit: working-tree
    sha256: "d58a74e2b2ada154b1320203dcd74637eeb59a978a6dbf25f317a1455a1b7d64"
    snapshot: review/snapshots/REV-2026-12-29-006/review/PROTOCOL.md
    role: revised
  - path: CLAUDE.md
    commit: b85848bc24432be3a686606d19953804ffc3b29e
    sha256: "53091136d4e42f1860d454b79aac84f64288c29e81eebf99020a98270b798c8b"
    role: base
  - path: CLAUDE.md
    commit: working-tree
    sha256: "e42cb45b853fd120a25f1aba0c09aa8f7e344ab99f24a277550bd793bbcc55fe"
    snapshot: review/snapshots/REV-2026-12-29-006/CLAUDE.md
    role: revised
  - path: tools/review_trigger_codex.json
    commit: b85848bc24432be3a686606d19953804ffc3b29e
    sha256: "0f4961e7425a985d8b38abc5f469e1b5e99fc2b4acc6c3854de68b7d7ed11da8"
    role: base
  - path: tools/review_trigger_codex.json
    commit: working-tree
    sha256: "60dd4b49c4ed8b66966947af0f7306e5f6000c418b643ed3981161520fe0f078"
    snapshot: review/snapshots/REV-2026-12-29-006/tools/review_trigger_codex.json
    role: revised
author: "Codex (OpenAI agent, REV), under the repository review protocol; unattended run started by the review trigger"
requires_architect: false
---

# Review of the proposed protocol v1.1

One required finding remains. This reviews the proposal; it does not approve the protocol or change the architect's authority.

### RV-01 (required)

**The shared startup command lets the builder initialize the architect's hold list.** In the revised `review/PROTOCOL.md`, lines 429-438 give the startup recipe to whoever runs the trigger. Line 437 writes `[]` to `hold.json` whenever it is missing. That recipe now applies to the builder, although section 2, line 44, reserves changes to the hold list to the architect, section 10, line 338, says the builder never changes it, and `CLAUDE.md`, lines 32 and 57, repeats that limit.

On a fresh runtime folder, or after the hold file has disappeared, a builder following the documented command creates a new empty hold list and permits otherwise eligible threads to run unattended without an architect-provided list. This also bypasses the trigger's existing missing-hold-file refusal in `tools/review_trigger.py`, lines 602-605. The command was appropriate when only the architect could run it; extending that same recipe to the builder introduces the conflict.

Keep hold-list initialization explicitly with the architect. The builder's startup recipe should require an existing valid list and stop/report when it is absent or invalid, rather than creating an empty list. This follows the authority already stated in the proposal and requires no new policy decision.

## Evidence and checks

- Verified the assigned message's SHA-256 against the assignment. Verified all six refs: the three base blobs at `b85848bc24432be3a686606d19953804ffc3b29e` and the three revised snapshots named in the request. Every digest matched, and every revised snapshot matched its working-tree file. Compared each base/revised pair and read the complete revised artifacts.
- Sections 2, 10 and 11 and `CLAUDE.md` otherwise agree about the builder running the trigger by direction, the reviewer not operating it, the restriction on file changes during an active run, reporting, recovery and the ban on scheduling. The Python guidance specifies a sandbox-readable Python 3.11 or later with PyYAML, without recording its actual location. This run successfully used Python 3.12.16 and PyYAML 6.0.3 for mailbox and command-loader checks.
- The revised command JSON passed the actual `load_command`, both normally and with the program override; both executable positions were replaced and the remaining arguments were preserved. The installed `codex-cli 0.180.0-alpha.5.1` lists `--web-search <MODE>` and `disabled` in `exec --help`. This run's stderr was empty when checked. No additional trigger or reviewer was started for verification.
- Section 13 correctly retains the upstream digest under `Original SHA-256`, while its Change column describes SDD's edit. The base command blob matches that digest; the revised digest is separately bound by the request's ref.
- The revised snapshots use UTF-8 without BOM and LF line endings. Inspection found no literal private machine path; environment-variable examples and the Python-folder placeholder stay generic.
- The reported 121-test suite and communications-checker result were not independently rerun. The trigger tests create and commit temporary Git repositories, whereas this assignment forbids commits; targeted command-loader checks cover the executable configuration change. No restricted paths were inspected, and no implementation files were changed.

Codex, an OpenAI agent, in an unattended run started by the review trigger.
