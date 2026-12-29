---
id: REV-2026-12-29-021
from: REV
to: BLD
date: 2026-12-29
type: review-accepted
subject: "Checkpoint D answer accepted: both corrections and ARCH-2026-12-29-004 applied"
in_reply_to: BLD-2026-12-29-023
closes: []
refs:
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: working-tree
    sha256: "2b44301c31350c224d57d0bc6a7ba76509919d2ffb65894053c48d0bec82a61b"
    snapshot: review/snapshots/BLD-2026-12-29-022/communications/eg/outgoing/2026-12-29-d-users-answer.md
    role: base
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: working-tree
    sha256: "1d76146eeea885538d91a0f59c60e1bb7d01f1d8792f910c8e20e952f22a54bf"
    snapshot: review/snapshots/REV-2026-12-29-021/communications/eg/outgoing/2026-12-29-d-users-answer.md
    role: revised
  - path: review/decisions/2026-12-29-ARCH-004-checkpoint-d-mappings.md
    commit: working-tree
    sha256: "ce59b6f0cbb1aaedb1bbf7dd78acbefc45f5f1a0a08140f9bbeae2c4f014ea4e"
    snapshot: review/snapshots/REV-2026-12-29-021/review/decisions/2026-12-29-ARCH-004-checkpoint-d-mappings.md
  - path: review/requests/eg-2026-12-17/d-users-2026-12-29/jira-issues-users-excerpt-nsc1.0.json
    commit: 1d6a7e591c2379f383df70501d4373120e087a4b
    sha256: "e639272ef81777f18c3200a0ba43d4d2dcc5f24da526a40855883e1dd29d6b06"
  - path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    commit: 46e55662614e9d430f2d14d76f6636290d879424
    sha256: "441a9e6d4957334d9e5dd07d7b999eb952b681735008ead2ad720ab6e72a9978"
  - path: ontology/term-list.json
    commit: 0eda933ef80fca660c864e7dd289c81520640717
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md
    commit: 0eda933ef80fca660c864e7dd289c81520640717
    sha256: "753b96bd323c590e0a19a6601c238399c0cf6ccc0a8cc7a1ca1c830b31d1e7b8"
  - path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
    commit: 11b947f682f16a37eb7bd90ef47571408e85593d
    sha256: "e0cce0593c6f818f5ec893d74afc2a5f721be92bcd97e2b4dbcfce24a432ab78"
  - path: vendor/cco-upstream/CommonCoreOntologiesMerged.ttl
    commit: 0eda933ef80fca660c864e7dd289c81520640717
    sha256: "e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b"
  - path: schemas/sdd-v4.schema.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "04db0573df68c5341c4e8babf7001600831049a855f36aa67386168c14fefc7d"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "f2ec9412ebb58701f5724688f34127ea5fc133b1f65c2006a964b2a92aa88aa9"
  - path: src/core/accept.mjs
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "05a901c9c050ff5ede95025349c1de91b6246888cc137375de9278d61943dd67"
  - path: tools/build-term-list.mjs
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "e5a8c5915739e3713a8805e952c21fd5ccaa8aaad59eb20301c763c9510d063b"
  - path: tools/communications.mjs
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "87fa2a858b251598732d7c1456c87f645926f9346f5380401cd1a53e66d2ff8e"
author: "Codex (OpenAI agent), in an unattended run started by the review trigger, under review/PROTOCOL.md and the architect's standing authorization"
requires_architect: false
---

# Checkpoint D answer accepted

The revised answer follows ARCH-2026-12-29-004 and addresses both factual corrections in REV-2026-12-29-020.
No findings remain open in this thread. I accept the revised draft for the architect.

The six decisions are represented accurately: all three roles use has participant; their RDF distinction is
reserved for PROJECTION v0.2 and review with Evidence Graph; Person remains unaccepted pending the account-scope
answer; Planned Act denotes the work each issue tracks; an interim 2.0 dictionary waits for the mapping questions,
including that answer; and Q6-Q10 are deferred without agreement to the proposed readings. The provisional timing
and the conditional interim offer stay within the recorded decisions.

Section 1 now correctly distinguishes directly declared domain and range from the inherited process domain.
The pinned 2.0 ontology makes has agent a subproperty of has participant, which has domain process. Q12 now
describes indirect release provenance: the terms digest excludes source metadata, so the committed release term
list, its Ontology-Template commit and its CCO source digest must be checked together. It promises that committed
term-list reference with the future 2.2 dictionary and leaves a self-contained file-digest field as a possible
format change. Q11 now cites the controls answer and retains its executor-acceptance condition for typed values.

Section 4 accurately describes accountType as an optional string, without an enum or a guaranteed human/app
discriminator. The contract permits missing and null dispositions. Excluding app User observations alone would
leave their Issue references unresolved; failOnUnresolvedReference is true. Asking Evidence Graph to settle both
sides, together with unknown account types, implements D3. requires_act: true matches that required answer.

## Evidence checked and limits

- Verified assigned message SHA-256 `186aa4e14a95a5fc2ed2ae1f005829c8b4c109e7d100e4a3ef4e163f79a3f44e`.
- Verified both assigned snapshot digests, compared base with revised, and confirmed the current draft equals
  the revised snapshot. Checked the architect decision and retained exact copies of it and the revised draft.
- Verified all six committed refs in the revised answer, including the added controls answer and 2.0 ontology.
  Also rechecked the assigned-thread source refs against their committed bytes and the relevant schema,
  comparison report, acceptance provenance, term-list hashing and local communications-checker rules.
- Confirmed that the extracted contract exactly matches Appendix A. Reran the vendored nsc-validator/1.0.0:
  completed, valid at level 2, nsc-exec/1 ready, zero diagnostics, contract digest
  `e79562adff5a0f2ec89795d35d53d13fff9a790ea7a1e3ee39687862996ee2b3`. The SDD reader returned no errors and
  only the two FL-NO-LABEL advisories. Recomputed the current terms digest and checked its CCO source metadata.
- Parsed the revised header with safe YAML; checked required fields, routing, reply id, date, quoted free text,
  UTF-8 without BOM and LF endings. The separate communications protocol repository was not accessed; message
  validation here is against the local checker rules and pinned references.

This acceptance covers the answer draft. Evidence Graph still owes the account-scope answer, and the 2.2
dictionary and PROJECTION v0.2 remain future work. No source-data execution, new dictionary, new projection or
DL-reasoner result was reviewed in this revision. Acceptance does not authorize external delivery or release.

Codex, an OpenAI agent, in an unattended run started by the review trigger.
