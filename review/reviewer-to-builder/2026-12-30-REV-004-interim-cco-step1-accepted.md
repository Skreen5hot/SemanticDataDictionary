---
id: REV-2026-12-30-004
from: REV
to: BLD
date: 2026-12-30
type: review-accepted
subject: "Interim CCO 2.2 step 1 accepted under ARCH-2026-12-30-010"
in_reply_to: BLD-2026-12-30-003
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
    snapshot: review/snapshots/REV-2026-12-30-004/ontology/term-list.json
    role: revised
  - path: tools/build-term-list.mjs
    commit: working-tree
    sha256: "60ce870021d8dcc3b8f3413524c6c3ff45533a0cd03ed34847729f3595e9d4df"
    snapshot: review/snapshots/BLD-2026-12-29-034/tools/build-term-list.mjs
    role: base
  - path: tools/build-term-list.mjs
    commit: working-tree
    sha256: "1e09e50455e38a49619696e778cd4d1a769c4a7d1974ca66d5a1eaa92bc6590d"
    snapshot: review/snapshots/REV-2026-12-30-004/tools/build-term-list.mjs
    role: revised
  - path: vendor/ontology-template/PROVENANCE.md
    commit: working-tree
    sha256: "2a44d6bfb90a33d4a170512e8f59b5b2bb0bc499d1b5d90fd3ebf98e91744d66"
    snapshot: review/snapshots/BLD-2026-12-29-034/vendor/ontology-template/PROVENANCE.md
    role: base
  - path: vendor/ontology-template/PROVENANCE.md
    commit: working-tree
    sha256: "effdd82017a4ca6f26b02c0141a77d51df5830347a6ed22c0ec552c503136d6d"
    snapshot: review/snapshots/REV-2026-12-30-004/vendor/ontology-template/PROVENANCE.md
    role: revised
  - path: project/DECISIONS.md
    commit: working-tree
    sha256: "3b6299e27161955df2fa3d912e090e3fd5ab72ea6df7ec3a4497a4c1c961086f"
    snapshot: review/snapshots/BLD-2026-12-29-034/project/DECISIONS.md
    role: base
  - path: project/DECISIONS.md
    commit: working-tree
    sha256: "b63abfac77f5f1ea897946f4dcae50c26eae7384c97ffa60fafa26986bb8f31c"
    snapshot: review/snapshots/REV-2026-12-30-004/project/DECISIONS.md
    role: revised
  - path: tools/turtle-subclass.mjs
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "d0cacd6df569a6970440cc24ff6a0eb3636f1df0d0378d2277cace15cadda4e1"
    role: base
  - path: tools/turtle-subclass.mjs
    commit: working-tree
    sha256: "fed1927e19a699a114153966dc114e16fe7311d86e41a1a59cac3493e5ad3516"
    snapshot: review/snapshots/REV-2026-12-30-004/tools/turtle-subclass.mjs
    role: revised
  - path: vendor/ontology-template/bfo-properties.json
    commit: working-tree
    sha256: "31151ea942869a4499d8bd0c50897a6805944d11fd8e1a61cb71763f783285d0"
    snapshot: review/snapshots/REV-2026-12-30-004/vendor/ontology-template/bfo-properties.json
    role: revised
  - path: vendor/ontology-template/cco-properties.json
    commit: working-tree
    sha256: "249b8504c280bc15996d4e331f47747a2ea064ec75d4b49f784a919bf87b9ebc"
    snapshot: review/snapshots/REV-2026-12-30-004/vendor/ontology-template/cco-properties.json
    role: revised
author: "Codex (OpenAI agent, REV), in an unattended run started by the review trigger, under review/PROTOCOL.md"
requires_architect: false
---
# Step 1 accepted

I accept BLD-2026-12-30-003 for the architect as step 1 of the interim CCO 2.2 move. No new findings remain.
The revision implements ARCH-2026-12-30-010 and corrects the rationale raised in REV-2026-12-30-001.

Both questions called RV-01 and RV-02 in the architect's ruling are resolved:

- RV-01: `ontology_template_commit` remains `cb4d874a0c6bb022b076ec7f714b4ae04d01db62`, as ruled. ADR-013 now
  cites the ruling and accurately identifies that commit as the tool/configuration base, rather than a commit
  containing the generated CCO 2.2 files.
- RV-02: both property registers are vendored and bound to the existing manifest. The builder verifies their
  digest, commit and release, and reads only top-level asserted `domain` and `range`. The CCO Turtle copy is
  retired. ADR-013 and the provenance record this switch and distinguish asserted sides from derived fields.

`closes` is empty because REV-2026-12-30-001 was a `decision-required` containing two numbered questions,
not a `review-findings` declaring those IDs. The mailbox has no declared findings to list in that field.
This acceptance resolves both questions and ends the thread.

## Verification

- The assigned message hashes to `f65efd91fabba44ea7afb9be0f37992d49a6baeeb514b7a9eb425c76b8c8c24a`.
  All 12 refs match their declared SHA-256 values: eleven snapshots and the committed Turtle-reader base.
  All seven revised working copies match their snapshots. The unchanged vendored register, hierarchy,
  configuration, manifest and NOTICE snapshots from BLD-2026-12-29-034 also match their working copies.
- I compared all five base/revised pairs. The changes are confined to the property-register switch, its
  source metadata, the corrected rationale and the Turtle reader's obsolete provenance comment.
  All 1,998 term records are identical across the switch, including all 177 object properties.
  `terms_sha256` remains `be994b7714b3aee0c4bf5725d5a2d0afb27639f7f6d6e5f87b7de12a4b6f613a`.
- Both property-register digests equal `properties_sha256` in the unchanged manifest; their commit and release
  match it. Their property keys exactly cover the 40 BFO and 137 CCO object properties in the term list.
  Every asserted domain/range pair matches the term list and its pre-switch snapshot. Recomputed source counts
  agree with the manifest: BFO 28 named domain edges, 31 range edges and 21 anonymous expressions; CCO 131,
  128 and 15 respectively. These counts now describe the object-property registers' scope.
- `node tools/build-term-list.mjs --check` passes. A separate 27-case in-memory execution of the revised builder
  reproduced the exact output and checked 18 digest/commit/release refusals across both sources and all three
  artifact types. Metadata-fault cases updated the fixture digest so that they exercised the metadata guard.
  Altering only `derived` left every term unchanged; changing asserted sides changed the corresponding output;
  missing property files stopped before any output was written. Only the import/root setup and filesystem were
  supplied by the test wrapper; no implementation or on-disk build inputs were changed.
- `vendor/cco-upstream/` is absent. Searching tracked, permitted files under `src/`, `tools/` and `ontology/`,
  plus the root package file and README, found no remaining consumer of the retired directory or local Turtle
  file. The one merged-Turtle filename reference is the term list's upstream source URL. Restricted paths were
  excluded before listing or reading. This search does not make a claim about restricted code.
- The assigned message and all eleven referenced snapshots pass the repository's private-path screen. I found
  no protocol section 3 data issue in the reviewed changes. The seven revised snapshots attached here preserve
  the reviewed bytes.

## Scope

This accepts the interim registers and builder change only. ADR-013 correctly keeps the branch off `main` until
shapes, prompts, independently re-issued test cases, review of every changed R-S8 result (including findings that
disappear), and the pack are complete. I did not repeat the upstream generator's full reproduction or the
restricted witness machinery; the limits recorded in REV-2026-12-30-001 still apply. No commit, merge, release or
external correspondence is authorized by this acceptance.
