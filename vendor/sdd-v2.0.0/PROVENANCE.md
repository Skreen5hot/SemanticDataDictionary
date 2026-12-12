# Provenance: SDD v2.0.0's operator session, core and resources (the `sdd-work/3` replay engine)

**Source:** this repository, commit `bcb5013ef7ece1a174f5f7f73efa0ec12cdec6d4` on branch `prop-009`: release
candidate v2.0.0-rc.3 as returned for the registrar's review on 2026-12-12 (service spec v0.8.1, operator spec v0.10,
`sddVersion` 3, work format `sdd-work/3`).

**Status of the pin.** The registrar directed prop-008 M3 to "pin the settled v2 replay code and resources". v2.0.0 is
not yet released: merge and release approval of rc.3 are held. These are the files of the final rc.3 build. If
v2.0.0 is released from a tree whose `site/session.mjs`, `src/core/` or resources differ from these, this folder must be
re-pinned from the release commit before prop-008 merges, and the difference recorded here. Otherwise it is history and
is never re-pinned.

**Why:** prop-008 §3.6 and SDD-operator v1.0 CV-O4: a format names the engine that wrote it. From v3.0.0 `src/core`
writes SDD version 4 and new sessions are saved as `sdd-work/4`. A committed `sdd-work/3` review is replayed with these
files and these resources, never with the current core or the current resources, so that it always rebuilds by the
rules it was written under.

**What:** exactly the files the v2.0.0 session needs, at their paths in the repository, so that their relative imports
resolve unchanged: `site/session.mjs` and its import closure (every `src/core/` module it imports and the NSC
validator under `vendor/nsc/`, with its licence); and the session's resources (`createSession({termList, template,
proposalSchema, atlassianSchema})`): the term list, the prompt template v3, the proposal schema v2 and the Atlassian
schema. Nothing else is copied and **nothing is edited**: every file is `git show bcb5013:<path>`, written by
`node <script> <commit> vendor/sdd-v2.0.0` (the import closure computed from the files themselves). This folder is
`-text` in `.gitattributes` (`vendor/**`).

**Checked by:** `node tools/vendor-check.mjs`, as the other vendored modules.

| File | sha256 | Bytes |
|---|---|---|
| `ontology/term-list.json` | `b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46` | 932067 |
| `schemas/proposal-v2.schema.json` | `b7f9b96e464b6b5c248fcda77d41303622d2a896d76281fb8a581a4679eb0aee` | 1559 |
| `site/session.mjs` | `5008d98400aef5c5f886b9b10982e30383c3f8fbd52b6fb10ab06bde58412cb3` | 41636 |
| `spec/prompt-template-v3.txt` | `c5b9515519cab1909876f32c119e67bfeb563da0b7f1f48a09dfca5d5842662c` | 2511 |
| `src/core/accept.mjs` | `319488eb6f0b97ac3ebcbd82f83f77e4055838cdee218980a38333f888c49c1e` | 19689 |
| `src/core/canonical.mjs` | `a573933e163f93c25fb79b8a3d3df35dcbe95b4aa1cf061d49c196257aca4115` | 5402 |
| `src/core/carry.mjs` | `b8fde9a3dba4e54b72fcdf3467c1e5f617673eabe37ffb73612518fc879a1f4d` | 6722 |
| `src/core/check.mjs` | `245f524a6b12056b0acbf2dd96c617bb5ac46853cbcf02cbcd5492e69d1faf44` | 10770 |
| `src/core/jsonschema.mjs` | `bcb47a3d2045640c5dc05a621030a968c77e20b2223552c0a60991d9e535bbe5` | 5888 |
| `src/core/nsc.mjs` | `0a0180a1a96f3a3b2e510e1597332e56bdb55144b9eb03c12e87fe90f7b016eb` | 14960 |
| `src/core/parse.mjs` | `233a1ae7e36923f7e531e27a1ec03a69b2ec1519344f6bc4d01c959e25cc475a` | 11981 |
| `src/core/prompt.mjs` | `1505a4e05c5a54c44d90dacd0f712d60250479248eb78b4ea4ec7d28cb8acf62` | 9693 |
| `src/core/repair.mjs` | `e7842e565319e64533ebf7f200356a9c52cdec73ebeee46be89d194972892234` | 4942 |
| `src/core/rerun.mjs` | `013c0a9b56b5e18ff711ed6a63c37f6ea821d7668128dde82374f32236f2bc24` | 5119 |
| `src/core/skeleton.mjs` | `1a3cb3c9855dbca115676e17ba507276bb5e935fd6989c9e068640059e5cb008` | 7633 |
| `src/core/terms.mjs` | `0d23986c9f04745b28bca47256347fb28669808ca4f7d70e12b659b4901e20d6` | 2358 |
| `vendor/atlassian/assets-import-schema-2021_09_15.json` | `d42180cd9a47b7eeaf3ae59ed9bd4010f9f06f07c6c6b63dc00fd46cdd43242f` | 7074 |
| `vendor/nsc/LICENSE` | `2154e0221f7e5119b2d45842fcd4be421c11c5d64a459601f2c35f53710c487a` | 1070 |
| `vendor/nsc/src/admission.mjs` | `3eded7c3403d0bf5234f2e3aa87f6795474fc87842fc4dae8c2247f14a2fc7cd` | 4391 |
| `vendor/nsc/src/contract-index.mjs` | `aff4dc9e1b9087ca2cbf9a2329676167e25922c27af2f7901d73cf23cbee673c` | 1308 |
| `vendor/nsc/src/jcs.mjs` | `6c49af25021e2002cc6c4ff4ac41ee7699dae4bc11368fdf09717cffbd6b6a7b` | 673 |
| `vendor/nsc/src/locator-grammar.mjs` | `422f7b73c6420b85aff8d14aeabcb7d6036b4f0be40fb617ebe231fcb31912d8` | 3401 |
| `vendor/nsc/src/normalization.mjs` | `818c8119c7ecc7ca42ec91273e1cab792239b11b2ae961c12c6ef379cb853316` | 3550 |
| `vendor/nsc/src/nsc-validator.mjs` | `bfb2c4217a6f4ac211953d0fe81b3059cb09834af8a75370ae8e882b4dde2c65` | 5282 |
| `vendor/nsc/src/pointer.mjs` | `b9bee1b947ab87ff3eabdb0f9da5ec11e53eeae7795e5dce0db070749f226238` | 2090 |
| `vendor/nsc/src/report.mjs` | `faa60f6536e093bbddfdbb4bbd6b3c4d8c559017b912b5806da81e6226f2b278` | 2606 |
| `vendor/nsc/src/rules-provenance.mjs` | `8896940dd6d111ea6d3e138ad9bb4d6b9d21044dcb4801a9877dcd349357827c` | 3291 |
| `vendor/nsc/src/rules-reference.mjs` | `d975550f90819fdec55d0c35e794a47f1924a0bfd6def7b885ae505a17e1a3ed` | 12412 |
| `vendor/nsc/src/rules-value.mjs` | `e9cbcd57c4fc5a920a4f4848c84b68d4879d58265aea021d990a9b7a30607a84` | 15196 |
| `vendor/nsc/src/schema-check.mjs` | `65683cf0f33648ed2f2706b0b935045ff8d18d4c863af3ddeaf5b45c1b25d2d6` | 1019 |
| `vendor/nsc/src/strict-json.mjs` | `2fa149af5d79edd203046f6916564603eb8417191026caeac2830db2cbb2e997` | 8194 |
| `vendor/nsc/src/types.mjs` | `2962587e4ec82fd200ea90378134c580fc4b6ab52bec64644a617fc25e71cb27` | 2437 |
| `vendor/nsc/vendor/nsc-schema-validate.mjs` | `839416d04c767e8c01e232e3def2f99b77274865bea7e14fa8b69aee48ccab7e` | 179980 |
| `vendor/nsc/vendor/sha256.mjs` | `0164567a23b7235bd8aca33dca9681be4a4913345da9a2b103887b9be8b3d9d4` | 2552 |
