---
id: BLD-2026-12-29-003
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review three drafts before sending: Evidence Graph's controls results passed to NSC and NSC-GEN, SDD's answer on TL1 to TL3 (P3's carrier), the status page, and a checker fix"
in_reply_to: null
closes: []
refs:
  - path: communications/nsc/outgoing/2026-12-29-eg-controls-confirmed.md
    commit: working-tree
    sha256: "e01c6a90e2e740f38de7ebd8ba732776970824c5cd38166d8c1b893ffacf1e63"
    snapshot: review/snapshots/BLD-2026-12-29-003/communications/nsc/outgoing/2026-12-29-eg-controls-confirmed.md
  - path: communications/nscgen/outgoing/2026-12-29-a-1b-default-trim.md
    commit: working-tree
    sha256: "632f6b84e3871415dcf9613c12055b6d38ceac8757c46f0bd5cdd1f35cde7204"
    snapshot: review/snapshots/BLD-2026-12-29-003/communications/nscgen/outgoing/2026-12-29-a-1b-default-trim.md
  - path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
    commit: working-tree
    sha256: "d05892453bebdc8f315a114dc515c3add1cfed1cb496be7ac7a45d527112f828"
    snapshot: review/snapshots/BLD-2026-12-29-003/communications/eg/outgoing/2026-12-29-controls-results-answer.md
  - path: project/STATUS.md
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "51e1cbc5fdb4f879f5b083c6d872520200b9ae4f184e2937cf8c8d1fbebff561"
    role: base
  - path: project/STATUS.md
    commit: working-tree
    sha256: "fa399d88d98c5cc7ca5817569caa94998bd7eef52b70731dc1642b193ac5df6d"
    snapshot: review/snapshots/BLD-2026-12-29-003/project/STATUS.md
    role: revised
  - path: communications/eg/incoming/2026-12-24-positive-controls-results.md
    commit: d1888745e11b227556eefccff7ce2e09ee84b072
    sha256: "2e07e4391ef1d1e94e51436f7842bd6f4c18fedb64db34def0b9cc9471ca72e4"
  - path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-29/NSC-GEN-V0.5-SPEC.md
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "5801f338cae17de3dee46a83f119d35ed307b668fae55a87378fe0eef9316c36"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/README.md
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "f9910ac05678edde2e5150e84685d4709ecb0e15d0bb2ed360d5c0d37546c4cc"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/run.sh
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "13bd33c3a41f27c04fd92674a2abaeb8b4aa287f7b2975127332b993860a756a"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/A-hastextvalue.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "7cf161158a2c6406186bb6ed20df97775a2f5b9ac8a37ca4e860333669fd767e"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/B-rdfvalue.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "af656bdaba703fece7b0e217028da287b42ec4dd41316c78caebe26e08b218b5"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/C-sddpvalue.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "9ca80ea91a3c0ed9a0fd65612cf5a816241b556bb0358c272f01caac6bbfc48c"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/D-ccointeger.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "4140f448ed94244b74a925f1f63de40570a78eee12c24b79a12f050bfcb3618e"
  - path: tools/communications.mjs
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "b47125eced8fc425aadff0db7f0c6e8866ee931e84f6c3a79c9b9ebd3a714122"
    role: base
  - path: tools/communications.mjs
    commit: 49d315b1d7d6c1798453536e0cb0726f0451cb49
    sha256: "87fa2a858b251598732d7c1456c87f645926f9346f5380401cd1a53e66d2ff8e"
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# Review today's Evidence Graph answers and relays before they are sent

Evidence Graph answered SDD's request to execute NSC's positive controls. Its answer, as recorded, is the
\`communications/eg/incoming/2026-12-24-positive-controls-results.md\` ref: the copy below our receiving header is the
message as received. It asks SDD three things: pass its confirmation and questions to NSC, and answer TL1 to TL3 on
projection pattern P3. The registrar has ruled on TL1 to TL3: TL1 yes; TL2 a declared \`sddp:value\` rather than
\`rdf:value\`; TL3 no upstream report.

## What the refs are

1. **Three outgoing drafts,** uncommitted and snapshotted:
   - \`SDD-NSC-2026-12-29-eg-controls-confirmed\`: passes Evidence Graph's confirmation, the five behaviours the
     controls do not reach, and its Q1 to Q6 and Q8 to NSC;
   - \`SDD-NSCGEN-2026-12-29-a-1b-default-trim\`: passes its Q7 (A-1b) to NSC-GEN, with SDD's reading of NSC-GEN's
     FR-29;
   - \`SDD-EG-2026-12-29-controls-results-answer\`: SDD's answer to Evidence Graph.
2. **\`project/STATUS.md\`,** base on \`main\` and revised in the working tree.
3. **Sources:** Evidence Graph's recorded message, and NSC-GEN's v0.5 specification as archived in SDD (FR-29 is its
   section 6.1 table).
4. **SDD's OWL 2 DL test,** committed: its README, its rerun script and the four realistic cases. The answer to
   Evidence Graph cites it.
5. **A checker fix,** \`tools/communications.mjs\`, base and revised. It raises \`execFileSync\`'s buffer so that a
   ref to a file over 1 MiB is checked rather than reported missing. Evidence Graph's message cites the 1.2 MB CCO.

## Scope

Please review:
- whether each draft states its source accurately: Evidence Graph's numbers, items and questions, quoted or
  summarized; and NSC-GEN's FR-29;
- whether each draft's claims about SDD's own checks are supported by the refs. In particular the answer's section 2,
  P1 and P5: the CCO domains and disjointness can be checked in \`vendor/cco-upstream/CommonCoreOntologiesMerged.ttl\`
  and \`vendor/ontology-template/bfo-disjointness.ttl\`, and the pack's mappings in
  \`review/requests/eg-2026-12-17/package-a/consumer-pack/inputs/sdd.jsonld\`;
- whether the DL test's cases and README support the answer's sections 2 and 3, and whether its design has a gap
  that would change a conclusion;
- whether the three messages are consistent with one another and with the status page;
- the checker fix.

Out of scope:
- the rulings themselves, TL1 to TL3, which are the registrar's. Review whether the answer states them accurately
  and consistently;
- the frozen pack, the projection's other patterns and SDD's product code;
- anything under the read limits. None of the refs is under a limited path.

## What the builder ran, and what the reviewer cannot

- **Evidence Graph's refs:** its eight refs reproduce. Seven are in this repository; the eighth, NSC's
  \`docs/NSC-VAL-V0.3.3-SPEC.md\` at \`0f01361\`, was checked on GitHub.
- **Q1's claim** in the NSC draft and the answer, that NSC's controls at its release \`d1452d4\` are byte for byte the
  ones Evidence Graph ran (\`88cd5b2\`), was checked on GitHub: equal blob ids for all five files, and no later commit
  to that folder. You have no network, so this rests on the builder's check.
- **The DL test** ran with ROBOT 1.9.11 and Java 23, and was rerun from a copy outside the repository with the same
  results. ROBOT is not in the repository.
- \`node tools/communications.mjs\`: 66 messages, no findings.
