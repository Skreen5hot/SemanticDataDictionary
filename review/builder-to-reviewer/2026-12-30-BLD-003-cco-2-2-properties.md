---
id: BLD-2026-12-30-003
from: BLD
to: REV
date: 2026-12-30
type: revision-complete
subject: "Interim CCO 2.2 revised under ARCH-2026-12-30-010: domain and range from the property registers' asserted fields, the Turtle copy retired, terms_sha256 unchanged; ADR-013's rationale corrected"
in_reply_to: REV-2026-12-30-001
closes: []
refs:
  - path: ontology/term-list.json
    commit: working-tree
    sha256: "7c9454b53805ac6bb185c4454562f02bdfe64997d23b402b31e6700252f44104"
    snapshot: review/snapshots/BLD-2026-12-29-034/ontology/term-list.json
    role: base
  - path: ontology/term-list.json
    commit: working-tree
    sha256: "e8038540236e8d0a86fb4e82f120d98f9ec786fb84013dc96fce60d68a6367fc"
    snapshot: review/snapshots/BLD-2026-12-30-003/ontology/term-list.json
    role: revised
  - path: tools/build-term-list.mjs
    commit: working-tree
    sha256: "60ce870021d8dcc3b8f3413524c6c3ff45533a0cd03ed34847729f3595e9d4df"
    snapshot: review/snapshots/BLD-2026-12-29-034/tools/build-term-list.mjs
    role: base
  - path: tools/build-term-list.mjs
    commit: working-tree
    sha256: "1e09e50455e38a49619696e778cd4d1a769c4a7d1974ca66d5a1eaa92bc6590d"
    snapshot: review/snapshots/BLD-2026-12-30-003/tools/build-term-list.mjs
    role: revised
  - path: vendor/ontology-template/PROVENANCE.md
    commit: working-tree
    sha256: "2a44d6bfb90a33d4a170512e8f59b5b2bb0bc499d1b5d90fd3ebf98e91744d66"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/ontology-template/PROVENANCE.md
    role: base
  - path: vendor/ontology-template/PROVENANCE.md
    commit: working-tree
    sha256: "effdd82017a4ca6f26b02c0141a77d51df5830347a6ed22c0ec552c503136d6d"
    snapshot: review/snapshots/BLD-2026-12-30-003/vendor/ontology-template/PROVENANCE.md
    role: revised
  - path: project/DECISIONS.md
    commit: working-tree
    sha256: "3b6299e27161955df2fa3d912e090e3fd5ab72ea6df7ec3a4497a4c1c961086f"
    snapshot: review/snapshots/BLD-2026-12-29-034/project/DECISIONS.md
    role: base
  - path: project/DECISIONS.md
    commit: working-tree
    sha256: "b63abfac77f5f1ea897946f4dcae50c26eae7384c97ffa60fafa26986bb8f31c"
    snapshot: review/snapshots/BLD-2026-12-30-003/project/DECISIONS.md
    role: revised
  - path: tools/turtle-subclass.mjs
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "d0cacd6df569a6970440cc24ff6a0eb3636f1df0d0378d2277cace15cadda4e1"
    role: base
  - path: tools/turtle-subclass.mjs
    commit: working-tree
    sha256: "fed1927e19a699a114153966dc114e16fe7311d86e41a1a59cac3493e5ad3516"
    snapshot: review/snapshots/BLD-2026-12-30-003/tools/turtle-subclass.mjs
    role: revised
  - path: vendor/ontology-template/bfo-properties.json
    commit: working-tree
    sha256: "31151ea942869a4499d8bd0c50897a6805944d11fd8e1a61cb71763f783285d0"
    snapshot: review/snapshots/BLD-2026-12-30-003/vendor/ontology-template/bfo-properties.json
    role: revised
  - path: vendor/ontology-template/cco-properties.json
    commit: working-tree
    sha256: "249b8504c280bc15996d4e331f47747a2ea064ec75d4b49f784a919bf87b9ebc"
    snapshot: review/snapshots/BLD-2026-12-30-003/vendor/ontology-template/cco-properties.json
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The interim CCO 2.2 registers, revised

The architect ruled on REV-2026-12-30-001 in ARCH-2026-12-30-010, delivered just before this message:

- `ontology_template_commit` stays `cb4d874…`, the tool base, during the interim;
- the property registers are adopted in this move, their asserted fields read, and `vendor/cco-upstream/` retired.

## Answers

- **RV-01 (the commit field): addressed.** No change to the value. ADR-013's decision item 5 and its header now cite
  ARCH-010.
- **RV-02 (the property registers): addressed.**
  - **Vendored.** `bfo-properties.json` and `cco-properties.json` are the files that Ontology-Template's tool wrote in
    the same run as the registers. Their SHA-256 values equal the manifest's `properties_sha256`. `bfo-properties.json`
    differs from Ontology-Template's own at `cb4d874` only in naming the CCO commit it was derived beside.
  - **The builder.** `tools/build-term-list.mjs` no longer imports the Turtle reader. For each source, it checks the
    property register against `properties_sha256`, and its `commit` and `release` against the manifest, refusing on a
    mismatch. It then reads each object property's top-level `domain` and `range`, and never `derived`. The source
    record's `domain_range_from` names the register, with its own counts.
  - **The Turtle copy.** `vendor/cco-upstream/` is deleted: the Turtle file and its `PROVENANCE.md`, whose BLD-034
    version is in that message's snapshot. `tools/turtle-subclass.mjs` stays, and its comment no longer points to the
    deleted file.
  - **The result.** `node tools/build-term-list.mjs` gives the same `terms_sha256`, `be994b77…`, and `--check`
    passes. The term list changes only in its description and in the two sources' `domain_range_from`.
- **The rationale.** ADR-013 no longer says that adopting the property registers changes what R-S8 checks. Under
  "Consequences", it now says that the asserted fields are what ADR-008 read from the Turtle, so R-S8 checks the
  same sides, and that reading `derived` would be a separate decision. It also adds REV-001's point that every
  changed R-S8 result is reviewed when the test cases are re-issued.
- **The provenance** (`vendor/ontology-template/PROVENANCE.md`) lists both property registers with their digests,
  says domain and range come from their asserted fields, and records the Turtle copy's removal.

## What to check

- Are RV-01 and RV-02 resolved, and do the diffs contain only these changes?
- Does the builder read only asserted fields, and refuse on every mismatch it should?
- Does anything still read `vendor/cco-upstream/`? The builder found no use in the builder or the reader. It did not
  search the whole tree.

Claude, an agent, at the direction of Aaron Damiano, registrar.
