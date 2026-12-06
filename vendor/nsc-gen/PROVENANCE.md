# Provenance: NSC-GEN (test only: generator G3)

**Source:** <https://github.com/Skreen5hot/cism2nsc>, commit `675415856e5be260d80f2f00750bd4e32dcbe429` (NSC-GEN
v0.3.5; R1, a contract id and entity name supplied by the caller, done in v0.3.4,
`NSCGEN-SDD-2026-12-05-contract-id-and-entity-name-answer`). **Licence:** MIT ([`LICENSE`](LICENSE), copied from the
same commit). BIBSS and the NSC validator come with it as NSC-GEN vendors them (`vendor/PROVENANCE.md`, NSC-GEN's own
record); its `vendor/nsc-validator/` is byte-identical to SDD's `vendor/nsc/`.

**Why:** SDD-service §7, generator **G3**: admissible NSCs from NSC-GEN run over random CSV and JSON. The property
harness (`harness/props/`) runs it to make contracts. **The product never imports it** (NG-S12: SDD does not run
NSC-GEN, BIBSS or any normalizer): nothing under `src/`, `site/` or `dist/` refers to this folder.

**What:** exactly `LICENSE`, `src/` and `vendor/` at the commit above, at their paths in that repository, so that
their relative imports resolve unchanged. Nothing else is copied and **nothing is edited**: every file is
`git show <commit>:<path>`. Every BIBSS and validator file also matches NSC-GEN's own pin in `vendor/PROVENANCE.md`.
This folder is `-text` in `.gitattributes`.

**Checked by:** `node tools/vendor-check.mjs`, as the other vendored modules. A re-pin is the registrar's decision.

| File | sha256 | Bytes |
|---|---|---|
| `LICENSE` | `2154e0221f7e5119b2d45842fcd4be421c11c5d64a459601f2c35f53710c487a` | 1070 |
| `src/assemble.mjs` | `10362f947ba3f40a0db013ca5e02a37f30b95153ec7c58302318654f405fe88d` | 3639 |
| `src/context.mjs` | `f4aa76b5076ba71ae0f8746616819f84e16181314c7eeee3884ece5bfc8bf537` | 5267 |
| `src/identity.mjs` | `0adfe27e156e05f4a05a3accffd7edb201ac6af0cc825badeda400f6911ce8e4` | 2840 |
| `src/ids.mjs` | `6537bc3848da8419d82d6aa5148d4e0dd992b05e35a8c7e9ef103a859b172e04` | 2625 |
| `src/mapping.mjs` | `0af23a723839e52c9d25d702885a199b81d74b564128d4b10c984cc0ee5fdd03` | 7356 |
| `src/nsc-gen.mjs` | `c3afee77901efd290f51ed20e2fe2dfee5a5f1ec5e3871c1821f18e746366899` | 6867 |
| `src/record-set.mjs` | `70eb6aac6a74ad63a20f27a2459a9b68130a784d7cad9ebe4770145dfc2d8101` | 5076 |
| `vendor/PROVENANCE.md` | `e200fddc6305593749014d8b53ffb5d652c07dd1998bdc3fbfbf5b6529a8b153` | 5808 |
| `vendor/bibss/LICENSE` | `2154e0221f7e5119b2d45842fcd4be421c11c5d64a459601f2c35f53710c487a` | 1070 |
| `vendor/bibss/src/adapter-cism-raw.mjs` | `35344432c8f6b47438fb598a9b83ca7fa15d338cbef720a40e87f131f780f5b4` | 1948 |
| `vendor/bibss/src/adapter-jsonschema.mjs` | `4768d01c7da0aff6d1adbd9a81ef0b35996e9a731b71149087541a3dd0726d48` | 2877 |
| `vendor/bibss/src/adapter-registry.mjs` | `3c2a10d65f54cd6fe54c6fa1306251e280a333bec887e66f6a80db888f030243` | 787 |
| `vendor/bibss/src/array-infer.mjs` | `e26b9048f41dc23a2ba41a13f12f9698354c723748de22ae4175c6e11aab5701` | 5188 |
| `vendor/bibss/src/bibss.mjs` | `a52b1f302f3438588e248e5ce59ddffab1f506b08549d723822134beff32ca3a` | 4820 |
| `vendor/bibss/src/cross-kind-union.mjs` | `1dba90d5a75877aa1b006d7e0927d5c57fe4700a1653cd1f22bcbd8218932b4b` | 4293 |
| `vendor/bibss/src/csv-narrow.mjs` | `274a26f1a606a29f39402d2079e0318fccdfc4fc1523723e10dab66b4d94448a` | 1422 |
| `vendor/bibss/src/csv-normalize.mjs` | `91bd5797328dfb558d19831a258d38a6941da8a65564e40297b05ebdc1429ab8` | 6784 |
| `vendor/bibss/src/ids.mjs` | `17bf6fa5f93b51ae26d45fb314e7540010711c28f4eeb809f46f5a7613fe32e7` | 1165 |
| `vendor/bibss/src/inference-engine.mjs` | `d2bd03a2d69bff893f88beb2be087a00d7c4e911ad7aac70fd4730d78e943d67` | 4691 |
| `vendor/bibss/src/json-normalize.mjs` | `df4bcba60fc1a534bb9a0f3f90837f371f75ce49dd0530b8085bc34d55a4675f` | 2159 |
| `vendor/bibss/src/primitive-resolve.mjs` | `1be197b8b5ab8a9529d25f134b40628e51e30a7db64129bd2adbb1ddd0e42e4b` | 1486 |
| `vendor/bibss/src/property-merge.mjs` | `9d9ff2b408508d0f87758d2ace24b7555aa9c1cf60e96c95de40867b47058756` | 2701 |
| `vendor/bibss/src/sampling.mjs` | `4b38c1e7fe0758c18fc40cda525745428a350656d86ca752a78a6d2e4d508845` | 1545 |
| `vendor/bibss/src/sha256.mjs` | `0164567a23b7235bd8aca33dca9681be4a4913345da9a2b103887b9be8b3d9d4` | 2552 |
| `vendor/bibss/src/type-distribution.mjs` | `1469b2b2b30b3913033adda25e58339080f9d271eed2746b3b2ee7153effa0a3` | 1968 |
| `vendor/bibss/src/types.mjs` | `6836388a1cc46668ab98f959a31792c6e3f3dd2b829645ed7d462396a89dd9b8` | 4252 |
| `vendor/bibss/vendor/PROVENANCE.md` | `b57ffb7dae5300906290260fc9f55a1488296f492aeb87ad80a0bdd0d9181cd4` | 986 |
| `vendor/bibss/vendor/papaparse.mjs` | `eb321aae09b96a6e5c0797250145809ccdc46319fcc2b569d6af15d8106f4368` | 19735 |
| `vendor/nsc-validator/LICENSE` | `2154e0221f7e5119b2d45842fcd4be421c11c5d64a459601f2c35f53710c487a` | 1070 |
| `vendor/nsc-validator/src/admission.mjs` | `3eded7c3403d0bf5234f2e3aa87f6795474fc87842fc4dae8c2247f14a2fc7cd` | 4391 |
| `vendor/nsc-validator/src/contract-index.mjs` | `aff4dc9e1b9087ca2cbf9a2329676167e25922c27af2f7901d73cf23cbee673c` | 1308 |
| `vendor/nsc-validator/src/jcs.mjs` | `6c49af25021e2002cc6c4ff4ac41ee7699dae4bc11368fdf09717cffbd6b6a7b` | 673 |
| `vendor/nsc-validator/src/locator-grammar.mjs` | `422f7b73c6420b85aff8d14aeabcb7d6036b4f0be40fb617ebe231fcb31912d8` | 3401 |
| `vendor/nsc-validator/src/normalization.mjs` | `818c8119c7ecc7ca42ec91273e1cab792239b11b2ae961c12c6ef379cb853316` | 3550 |
| `vendor/nsc-validator/src/nsc-validator.mjs` | `bfb2c4217a6f4ac211953d0fe81b3059cb09834af8a75370ae8e882b4dde2c65` | 5282 |
| `vendor/nsc-validator/src/pointer.mjs` | `b9bee1b947ab87ff3eabdb0f9da5ec11e53eeae7795e5dce0db070749f226238` | 2090 |
| `vendor/nsc-validator/src/report.mjs` | `faa60f6536e093bbddfdbb4bbd6b3c4d8c559017b912b5806da81e6226f2b278` | 2606 |
| `vendor/nsc-validator/src/rules-provenance.mjs` | `8896940dd6d111ea6d3e138ad9bb4d6b9d21044dcb4801a9877dcd349357827c` | 3291 |
| `vendor/nsc-validator/src/rules-reference.mjs` | `d975550f90819fdec55d0c35e794a47f1924a0bfd6def7b885ae505a17e1a3ed` | 12412 |
| `vendor/nsc-validator/src/rules-value.mjs` | `e9cbcd57c4fc5a920a4f4848c84b68d4879d58265aea021d990a9b7a30607a84` | 15196 |
| `vendor/nsc-validator/src/schema-check.mjs` | `65683cf0f33648ed2f2706b0b935045ff8d18d4c863af3ddeaf5b45c1b25d2d6` | 1019 |
| `vendor/nsc-validator/src/strict-json.mjs` | `2fa149af5d79edd203046f6916564603eb8417191026caeac2830db2cbb2e997` | 8194 |
| `vendor/nsc-validator/src/types.mjs` | `2962587e4ec82fd200ea90378134c580fc4b6ab52bec64644a617fc25e71cb27` | 2437 |
| `vendor/nsc-validator/vendor/PROVENANCE.md` | `3b6d9630cd41c745926bd56af077cba0e204d2f74e98e081456f3348798751e1` | 1590 |
| `vendor/nsc-validator/vendor/nsc-schema-validate.mjs` | `839416d04c767e8c01e232e3def2f99b77274865bea7e14fa8b69aee48ccab7e` | 179980 |
| `vendor/nsc-validator/vendor/sha256.mjs` | `0164567a23b7235bd8aca33dca9681be4a4913345da9a2b103887b9be8b3d9d4` | 2552 |
