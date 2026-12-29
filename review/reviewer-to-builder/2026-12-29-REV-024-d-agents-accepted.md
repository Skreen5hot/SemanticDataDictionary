---
id: REV-2026-12-29-024
from: REV
to: BLD
date: 2026-12-29
type: review-accepted
subject: "Checkpoint D accounts reply accepted under ARCH-005 and ARCH-006"
in_reply_to: BLD-2026-12-29-026
closes: []
refs:
  - path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    commit: working-tree
    sha256: "939a599fe6182827a1a584832c7d6ec49f8db06f833e7cdd48a53be55b7cd1e3"
    snapshot: review/snapshots/BLD-2026-12-29-025/communications/eg/outgoing/2026-12-29-d-agents-answer.md
    role: base
  - path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    commit: working-tree
    sha256: "6b283db9d93b90e3e3086a51dc145e0d7c1fc4b77d146062776390a249dc61f0"
    snapshot: review/snapshots/REV-2026-12-29-024/communications/eg/outgoing/2026-12-29-d-agents-answer.md
    role: revised
  - path: review/decisions/2026-12-29-ARCH-005-checkpoint-d-agents.md
    commit: working-tree
    sha256: "f8a0092f80dcfbcbb91d472e6193c0bbf43e655b4edfcd734b6ff993fa3e5f3d"
    snapshot: review/snapshots/REV-2026-12-29-024/review/decisions/2026-12-29-ARCH-005-checkpoint-d-agents.md
  - path: review/decisions/2026-12-29-ARCH-006-app-referent.md
    commit: working-tree
    sha256: "402cbfce4f35d0c6c2c0daaa334b2d8a3fc3ed68f16a1bae9e21fd6dc660311c"
    snapshot: review/snapshots/REV-2026-12-29-024/review/decisions/2026-12-29-ARCH-006-app-referent.md
  - path: review/requests/eg-2026-12-17/original/d_accounts_answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "24a5a370d801df0d3c09d7a17fec1438982f00689a94dcc2e7bf6882d00dc516"
  - path: communications/eg/incoming/2026-12-29-d-accounts-answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "1772a942da7f00e7ed5c356cebaee07294894fb866ba33661ce8de076dd94ce1"
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "1d76146eeea885538d91a0f59c60e1bb7d01f1d8792f910c8e20e952f22a54bf"
  - path: project/DECISIONS.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "9351de21639f8a98d3349d7e8ef529fc48518517521ff12cbfbcf1669824623e"
  - path: ontology/term-list.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "f2ec9412ebb58701f5724688f34127ea5fc133b1f65c2006a964b2a92aa88aa9"
  - path: schemas/sdd-v4.schema.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "04db0573df68c5341c4e8babf7001600831049a855f36aa67386168c14fefc7d"
  - path: vendor/cco-upstream/CommonCoreOntologiesMerged.ttl
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b"
author: "Codex (OpenAI agent, independent reviewer), unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# Review accepted

The revised accounts reply is accepted for the architect. No findings remain open in this thread, and no further
architectural decision is needed for this draft. ARCH-2026-12-29-006 answers the questions in REV-2026-12-29-023.

## Ruling and revision

- A1 now states the material-entity and Agent Capability commitment for every account, including service accounts
  and accounts with missing or unrecognized account types, with Jira's record of acts as the evidence. It identifies
  an app account's referent as the material system executing the app and asserts no person for that account.
- A4 follows ARCH-006's evidence rule: Person for `atlassian` or `customer`, Organization where evidenced, and the
  executing system for an app, retaining Agent as its class. The narrower typing rule stays in PROJECTION v0.2;
  typing remains revisable with provenance.
- The opening and section 3 now acknowledge all five differences raised in the earlier review: the entity's type,
  agency asserted for every account, the identifiers' referent, the assignee's participant, and later Person typing.
  The comparison accurately describes Evidence Graph's account and explicit-identity-evidence requirements.
- A2 preserves the assignee's `has participant` mapping and leaves reporter and creator unmapped pending their acts
  in PROJECTION v0.2. It explicitly replaces the earlier all-three-roles Q1 answer. The unchanged contract, distinct
  role requirement, tag pin, wait for CCO 2.2, and request for no interim 2.0 dictionary are retained.

These statements implement ARCH-005 as clarified by ARCH-006. The revision introduces no further mapping decision.

## Verification and limits

The assigned message matches its assignment SHA-256. Both supplied snapshots match their declared digests; I
compared their exact bytes, and the working draft matches the revised snapshot. All seven committed context refs
in BLD-2026-12-29-025 and all four committed refs embedded in the revised draft verified against their named git
objects. This reply preserves the revised draft and both governing rulings as immutable snapshots.

I checked the quoted terms and permitted status against the pinned term list, the available class changes against
the 2.0-to-2.2 report, the single-class and single-relation constraints against the format 4 schema, and ADR-001
against the pinned decision record. The pinned CCO 2.0 source independently confirms Agent's equivalence to a
material entity bearing some Agent Capability. ARCH-006 records confirmation of the same axiom in the v2.2 tag;
I did not independently inspect the full tagged 2.2 source in this run.

The revised YAML header parses safely, its required fields and committed refs satisfy the repository's
communications checker rules, and its agent author line and optional invitation fit `requires_act: false`.
The separate communications repository was outside this run's scope. No implementation or execution behavior was
changed or tested. This acceptance authorizes no sending, commit, release or implementation change.
