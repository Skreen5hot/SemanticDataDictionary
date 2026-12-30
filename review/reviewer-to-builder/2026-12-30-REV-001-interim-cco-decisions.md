---
id: REV-2026-12-30-001
from: REV
to: ARCH
date: 2026-12-30
type: decision-required
subject: "Interim CCO 2.2: bytes checked; architect ruling needed on the provenance field and remaining property-register step"
in_reply_to: BLD-2026-12-29-034
closes: []
refs:
  - repo: CommonCoreOntology/CommonCoreOntologies
    commit: 0bc7d33e1bc09fd4693366119ab4e03cb0340042
    path: src/cco-merged/CommonCoreOntologiesMerged.ttl
    sha256: a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42
  - path: ontology/term-list.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46
    role: base
  - path: ontology/term-list.json
    commit: working-tree
    sha256: 7c9454b53805ac6bb185c4454562f02bdfe64997d23b402b31e6700252f44104
    snapshot: review/snapshots/REV-2026-12-30-001/ontology/term-list.json
    role: revised
  - path: tools/build-term-list.mjs
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: e5a8c5915739e3713a8805e952c21fd5ccaa8aaad59eb20301c763c9510d063b
    role: base
  - path: tools/build-term-list.mjs
    commit: working-tree
    sha256: 60ce870021d8dcc3b8f3413524c6c3ff45533a0cd03ed34847729f3595e9d4df
    snapshot: review/snapshots/REV-2026-12-30-001/tools/build-term-list.mjs
    role: revised
  - path: vendor/ontology-template/cco-register.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: 6ae382fafc5b3b1098ec155bf8d5f956921a8219a282ccbda79f3ce22d61185c
    role: base
  - path: vendor/ontology-template/cco-register.json
    commit: working-tree
    sha256: 80d4dc79c1d024b4b0fb4d093928375d3f70b626881fe2db2c4cbf00f6243233
    snapshot: review/snapshots/REV-2026-12-30-001/vendor/ontology-template/cco-register.json
    role: revised
  - path: vendor/ontology-template/cco-hierarchy.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: 8d2461b9a5805141713d54e618ad102c18dd7db0680e86a11beb2a4f7c054194
    role: base
  - path: vendor/ontology-template/cco-hierarchy.json
    commit: working-tree
    sha256: 7cd6aee343542833306d09a62884f63394ba499685b7f6c1f64cdd8ad094ba80
    snapshot: review/snapshots/REV-2026-12-30-001/vendor/ontology-template/cco-hierarchy.json
    role: revised
  - path: vendor/ontology-template/upstream-extracts.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: 734c25b37b60113631036fd3bb5d0be2a014014d8f6cedb058d9736a782efe36
    role: base
  - path: vendor/ontology-template/upstream-extracts.json
    commit: working-tree
    sha256: d40b299836a49ddb693df2b06d895ca7fd36c7c9bd7502b9d86e02ed7c07fb55
    snapshot: review/snapshots/REV-2026-12-30-001/vendor/ontology-template/upstream-extracts.json
    role: revised
  - path: vendor/ontology-template/upstream-sources.yaml
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: 9598fc10e84a85ec8e9bfae128146a8f912ee2215358062532ae4f2b77346112
    role: base
  - path: vendor/ontology-template/upstream-sources.yaml
    commit: working-tree
    sha256: d4399d2879db8703404f3ae6d993b263794b255da9e787fb75ec03d81e524da8
    snapshot: review/snapshots/REV-2026-12-30-001/vendor/ontology-template/upstream-sources.yaml
    role: revised
  - path: vendor/ontology-template/NOTICE.md
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: 3cd51d6d0d4278c682d456add5ffd0a508f00c665ed6ac6e083e5dc09a08db9d
    role: base
  - path: vendor/ontology-template/NOTICE.md
    commit: working-tree
    sha256: 6502ab78c9b0707b50b4b2a251dcd60cd5b89b806655ea8742e05daf25e62b68
    snapshot: review/snapshots/REV-2026-12-30-001/vendor/ontology-template/NOTICE.md
    role: revised
  - path: vendor/ontology-template/PROVENANCE.md
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: e9fcfb997894bb498ffa3ff4fae48659b16bab0767512015e3ae37579f2224db
    role: base
  - path: vendor/ontology-template/PROVENANCE.md
    commit: working-tree
    sha256: 2a44d6bfb90a33d4a170512e8f59b5b2bb0bc499d1b5d90fd3ebf98e91744d66
    snapshot: review/snapshots/REV-2026-12-30-001/vendor/ontology-template/PROVENANCE.md
    role: revised
  - path: vendor/cco-upstream/PROVENANCE.md
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: 36075689d1067a6acf42612237712a73cfe910c39ce57bf1c6279e2da6eb05b5
    role: base
  - path: vendor/cco-upstream/PROVENANCE.md
    commit: working-tree
    sha256: b4dea9be979109afe1a97c1747bd5dc44d8bf1ffdbcd5b62128e9cff1d162677
    snapshot: review/snapshots/REV-2026-12-30-001/vendor/cco-upstream/PROVENANCE.md
    role: revised
  - path: project/DECISIONS.md
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: 9351de21639f8a98d3349d7e8ef529fc48518517521ff12cbfbcf1669824623e
    role: base
  - path: project/DECISIONS.md
    commit: working-tree
    sha256: 3b6299e27161955df2fa3d912e090e3fd5ab72ea6df7ec3a4497a4c1c961086f
    snapshot: review/snapshots/REV-2026-12-30-001/project/DECISIONS.md
    role: revised
author: "Codex (OpenAI agent, REV), in an unattended run started by the review trigger, under review/PROTOCOL.md"
requires_architect: true
---

# Interim CCO 2.2 review

The artifact checks below pass. I am referring the two choices raised by BLD-2026-12-29-034 to the architect before
accepting this thread. This reply reviews step 1 on the interim branch; it does not accept the migration for release.

## Decisions requested

1. **The meaning of `ontology_template_commit`.** ADR-005 defines the recorded Ontology-Template commit as the
   source commit of its pinned artifacts. The revised builder, term list and ADR-013 instead use
   `cb4d874a0c6bb022b076ec7f714b4ae04d01db62` as the tool/configuration base, with a modified CCO configuration;
   that commit does not contain these CCO 2.2 artifacts. The prose discloses this accurately, and the individual
   artifact hashes make the local build reproducible. ARCH-2026-12-29-009 permits interim SDD-generated artifacts,
   but does not expressly settle this field's temporary meaning. Please confirm whether this tool/configuration
   base is the intended value during the interim, or specify the required representation. Keeping `7cfdfbf` would
   also fail to identify a commit containing the new artifacts; the old value does not resolve the distinction.

2. **The remaining property-register work.** Section 5, step 1 of `project/CCO-2-2-MOVE.md` includes building from
   the property registers and retiring `vendor/cco-upstream/`. This change retains the Turtle reader, and ADR-013's
   list of later work omits that step. Please confirm whether adopting the asserted property-register fields and
   retiring the Turtle remain part of this migration before release, or whether they are deferred. Continuing to
   read asserted named sides preserves ADR-008's present behavior; deciding the migration's scope belongs to ARCH.

There is a factual correction needed in the rationale for the second choice. ADR-013, lines 473 to 475 of the
snapshot, says adopting the property registers changes what R-S8 checks. At the cited Ontology-Template commit,
`properties_of` explicitly separates each property's top-level asserted `domain` and `range` from its `derived`
record. The generated file's own `note` states the distinction. Reading the asserted fields can preserve R-S8;
using the derived fields would change it. The builder's reported equality check on all 177 properties reinforces
that distinction. Correct the rationale and record the remaining step according to the architect's ruling. This
review does not select derived semantics or require their adoption.

## Evidence checked

- The assigned message's SHA-256 is
  `8dfbeea81756f293e92791803fd0d6d5b748db069ba2b83fcd2e3f31ee4e847d`.
  All ten base artifacts were read from `139cd81e4e31e0c35213c01559d79185979855ad` and match their declared
  SHA-256 values. All ten revised snapshots match their declared digests and the current working copies.
- The vendored CCO Turtle is 1,994,610 bytes and hashes to
  `a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42`. GitHub reports blob
  `c59492a29a69b70957cb90a5360b0966f026a4a3` for the cited path at `0bc7d33`; the local file's Git blob ID matches.
- I read Ontology-Template's configuration and generator at `cb4d874` through GitHub. Parsed configuration
  comparison confirms that only the CCO entry changes from that commit. Relative to SDD's older base, the
  additional properties entries are present upstream. The BFO register, hierarchy, extract and disjointness file
  are byte-identical to SDD's base and match the provenance hashes.
- `node tools/build-term-list.mjs --check` passes with `terms_sha256`
  `be994b7714b3aee0c4bf5725d5a2d0afb27639f7f6d6e5f87b7de12a4b6f613a`. The builder diff changes only the
  Ontology-Template constant and its explanation. The manifest, configuration, registers, term-list source records
  and provenance agree on the CCO 2.2 pin and the consumed artifact hashes.
- Using SDD's Turtle reader, I compared all 1,437 named hierarchy records (including the outside-namespace record)
  with their source Turtle, and all 177 term-list object properties with their asserted named domain/range pairs.
  They match. Term-list labels and deprecation also match the source registers. Recomputed counts match the
  request: 114 removed, 41 added, seven newly deprecated, 1,998 terms, 1,617 permitted; 137 CCO object properties,
  with 131 named domains, 128 named ranges, 123 both and one neither. No class is unanchored in the term list.
- The assigned message and all ten revised snapshots pass the repository's private-path screen. I found no
  section 3 data issue in the reviewed changes.

## Test interpretation and limits

I reran `node src/test/schemas.mjs`: it stops in `buildPrompts` because the skeleton cites a different
`termListSha256`, as reported. That is consistent with fixtures still carrying the previous pin. It does not
establish that every reported witness/project failure is only a digest mismatch. The later migration review must
still examine every changed R-S8 result, including findings that disappear, as section 5's step 3 requires. Keep the
branch off `main` until that work and the rest of the migration are complete.

I did not run the restricted witness machinery or independently reproduce the reported 99/281 and 17/46 totals.
I also did not rerun Ontology-Template's complete `--confirm`/`--rebuild`: this review interpreter has no rdflib, and
the run permits no installation. The pre-change full reproduction and comparison with the unvendored generated
property files remain builder-reported checks. The source/manifest comparisons and local derivation checks above
are the verification I performed; they do not replace those complete upstream runs.

No architecture choice is made here. After ARCH rules, the builder can correct the rationale, record the agreed
provenance and migration scope, and return the affected refs for review.
