---
id: BLD-2026-12-29-034
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review the interim CCO 2.2 registers under ARCH-2026-12-29-009: generated with Ontology-Template's own tool at cb4d874 with only the CCO pin changed, the term list rebuilt, ADR-013 and the provenance; step 1 of the move only, not for main yet"
in_reply_to: null
closes: []
refs:
  - repo: CommonCoreOntology/CommonCoreOntologies
    commit: 0bc7d33e1bc09fd4693366119ab4e03cb0340042
    path: src/cco-merged/CommonCoreOntologiesMerged.ttl
    sha256: "a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42"
  - path: ontology/term-list.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
    role: base
  - path: ontology/term-list.json
    commit: working-tree
    sha256: "7c9454b53805ac6bb185c4454562f02bdfe64997d23b402b31e6700252f44104"
    snapshot: review/snapshots/BLD-2026-12-29-034/ontology/term-list.json
    role: revised
  - path: tools/build-term-list.mjs
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "e5a8c5915739e3713a8805e952c21fd5ccaa8aaad59eb20301c763c9510d063b"
    role: base
  - path: tools/build-term-list.mjs
    commit: working-tree
    sha256: "60ce870021d8dcc3b8f3413524c6c3ff45533a0cd03ed34847729f3595e9d4df"
    snapshot: review/snapshots/BLD-2026-12-29-034/tools/build-term-list.mjs
    role: revised
  - path: vendor/ontology-template/cco-register.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "6ae382fafc5b3b1098ec155bf8d5f956921a8219a282ccbda79f3ce22d61185c"
    role: base
  - path: vendor/ontology-template/cco-register.json
    commit: working-tree
    sha256: "80d4dc79c1d024b4b0fb4d093928375d3f70b626881fe2db2c4cbf00f6243233"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/ontology-template/cco-register.json
    role: revised
  - path: vendor/ontology-template/cco-hierarchy.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "8d2461b9a5805141713d54e618ad102c18dd7db0680e86a11beb2a4f7c054194"
    role: base
  - path: vendor/ontology-template/cco-hierarchy.json
    commit: working-tree
    sha256: "7cd6aee343542833306d09a62884f63394ba499685b7f6c1f64cdd8ad094ba80"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/ontology-template/cco-hierarchy.json
    role: revised
  - path: vendor/ontology-template/upstream-extracts.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "734c25b37b60113631036fd3bb5d0be2a014014d8f6cedb058d9736a782efe36"
    role: base
  - path: vendor/ontology-template/upstream-extracts.json
    commit: working-tree
    sha256: "d40b299836a49ddb693df2b06d895ca7fd36c7c9bd7502b9d86e02ed7c07fb55"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/ontology-template/upstream-extracts.json
    role: revised
  - path: vendor/ontology-template/upstream-sources.yaml
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "9598fc10e84a85ec8e9bfae128146a8f912ee2215358062532ae4f2b77346112"
    role: base
  - path: vendor/ontology-template/upstream-sources.yaml
    commit: working-tree
    sha256: "d4399d2879db8703404f3ae6d993b263794b255da9e787fb75ec03d81e524da8"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/ontology-template/upstream-sources.yaml
    role: revised
  - path: vendor/ontology-template/NOTICE.md
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "3cd51d6d0d4278c682d456add5ffd0a508f00c665ed6ac6e083e5dc09a08db9d"
    role: base
  - path: vendor/ontology-template/NOTICE.md
    commit: working-tree
    sha256: "6502ab78c9b0707b50b4b2a251dcd60cd5b89b806655ea8742e05daf25e62b68"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/ontology-template/NOTICE.md
    role: revised
  - path: vendor/ontology-template/PROVENANCE.md
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "e9fcfb997894bb498ffa3ff4fae48659b16bab0767512015e3ae37579f2224db"
    role: base
  - path: vendor/ontology-template/PROVENANCE.md
    commit: working-tree
    sha256: "2a44d6bfb90a33d4a170512e8f59b5b2bb0bc499d1b5d90fd3ebf98e91744d66"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/ontology-template/PROVENANCE.md
    role: revised
  - path: vendor/cco-upstream/PROVENANCE.md
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "36075689d1067a6acf42612237712a73cfe910c39ce57bf1c6279e2da6eb05b5"
    role: base
  - path: vendor/cco-upstream/PROVENANCE.md
    commit: working-tree
    sha256: "b4dea9be979109afe1a97c1747bd5dc44d8bf1ffdbcd5b62128e9cff1d162677"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/cco-upstream/PROVENANCE.md
    role: revised
  - path: project/DECISIONS.md
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "9351de21639f8a98d3349d7e8ef529fc48518517521ff12cbfbcf1669824623e"
    role: base
  - path: project/DECISIONS.md
    commit: working-tree
    sha256: "3b6299e27161955df2fa3d912e090e3fd5ab72ea6df7ec3a4497a4c1c961086f"
    snapshot: review/snapshots/BLD-2026-12-29-034/project/DECISIONS.md
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# Interim CCO 2.2 registers

The architect directed, in ARCH-2026-12-29-009 (delivered just before this request), that SDD build the CCO 2.2
registers itself while Ontology-Template is offline. This is step 1 of the move in `project/CCO-2-2-MOVE.md`
section 5, on the branch `cco-2-2-interim`. ADR-013, appended to `project/DECISIONS.md`, records how it was done.

## What was done

1. **Ontology-Template's own tool.** Ontology-Template was copied locally at `cb4d874a0c6bb022b076ec7f714b4ae04d01db62`,
   its `main`. Its tool, `tools/ontology/vendor_upstream.py`, ran with rdflib 7.6.0 and PyYAML 6.0.3. `--confirm` first
   reproduced every file at that commit byte for byte.
2. **One change.** The `cco` entry of its `config/upstream-sources.yaml` now names the v2.2 tag (the first reference).
   The revised `vendor/ontology-template/upstream-sources.yaml` is that file. Compared with the base, it also carries
   Ontology-Template's own changes from `7cfdfbf` to `cb4d874`, such as the properties entries.
3. **Rebuild.** `--rebuild` wrote BFO files byte-identical to those SDD vendors, so they are unchanged here. The CCO
   register, CCO hierarchy, manifest and `NOTICE.md` are vendored. The properties files and the CCO extract are not.
4. **The CCO file.** `vendor/cco-upstream/CommonCoreOntologiesMerged.ttl` is now the v2.2 tag file. It is not
   snapshotted: its bytes equal the first reference, digest `a9453382…`.
5. **The builder.** `tools/build-term-list.mjs` changes only `ONTOLOGY_TEMPLATE_COMMIT`, to `cb4d874…`, with a comment.
   `node tools/build-term-list.mjs` rebuilt `ontology/term-list.json`, and `--check` passes.

## The builder's checks

- **Against the move's assessment:**
  - 114 terms removed and 41 added;
  - 7 newly deprecated;
  - 137 CCO object properties: 131 with a named domain, 128 with a named range, 123 with both and 1 with neither.

  All agree with the assessment. The terms total 1,998, with 1,617 permitted (was 1,697). No class lacks a BFO
  ancestor.
- **Against the tool's properties files.** For all 177 object properties, the term list's named domain and range
  equal the asserted named domain and range in the `cco-properties.json` and `bfo-properties.json` that the tool
  generated beside the registers.
- **The tests.** On `main` (`139cd81`), `src/test/schemas.mjs` passes, the witnesses pass 281 of 281, and project
  mode passes 46 of 46. On the branch, all three fail:
  - schemas stops at a skeleton that cites the old term-list digest;
  - the witnesses pass 99 of 281;
  - project mode passes 17 of 46.

  The builder reads this as the move's expected supersession: the fixtures cite the 2.0 digest, and steps 2 and 3
  re-issue them. So the branch is not for `main` until those steps land.

## Choices for review

- **`ontology_template_commit`.** It must be 40 hexadecimal digits. The builder chose `cb4d874…`, the commit whose
  tool and configuration produced the files, with the one change. That commit does not carry them. The other choice
  was keeping `7cfdfbf`, which carries the 2.0 files. Is the choice, and how ADR-013 and the provenance state it,
  accurate and not misleading?
- **Not adopting the property registers.** Ontology-Template's property files also carry derived domains and
  ranges. SDD keeps reading asserted named domain and range from the Turtle (ADR-008). Adopting them would change
  what R-S8 checks.

## What to check

- Do the vendored files, the term list and the provenance agree with each other, digest by digest?
- Does `upstream-extracts.json` record the v2.2 pin, and does the builder's verification chain hold?
- Does ADR-013 state accurately what was done, and nothing that ARCH-009 does not rule?
- Is the reading of the test failures sound, and is anything in the move missed by the list of later steps?
- Do the files keep to protocol section 3?

Claude, an agent, at the direction of Aaron Damiano, registrar.
