# Provenance: NSC validator

**Source:** <https://github.com/Skreen5hot/nsc>, commit `44494fb902e335f47b29c8000bf7e4229604b69b` (validator build
`nsc-validator/1.0.0`, NSC-VAL v0.3.2, schema `1.0-draft.3`). This is the build NSC-GEN vendors
(`Skreen5hot/cism2nsc`, `vendor/PROVENANCE.md`, unchanged from `2f60196` to `6754158`), and every file below is
byte-identical to NSC-GEN's copy. The validator files are also unchanged at `ecbec9c`, the commit prop-007 and
SDD-service §11 name as the NSC baseline. **Licence:** MIT ([`LICENSE`](LICENSE), copied from the same commit).

**Why:** SDD v2.0 reads the Normalized Source Contract (ADR-011, prop-007 §4.1, SDD-service R-S25). C-S1 and C-S7
assess an NSC's original bytes with this validator, and R-S31's item hash uses its JCS canonicalizer (`src/jcs.mjs`).
SDD and NSC-GEN use the same build, so both agree on what is admissible.

**What:** exactly the files NSC-GEN vendors, at their paths in the NSC repository. Nothing else is copied and
**nothing is edited**: every file is byte-identical to the commit above, as committed (`git show <commit>:<path>`,
never a working copy). `vendor/PROVENANCE.md` is the validator's own record for its generated schema module and its
SHA-256 implementation. This folder is `-text` in `.gitattributes`, so its bytes never change on checkout.

**Checked by:** `node tools/vendor-check.mjs`, which recomputes every SHA-256 below and fails on any difference, any
missing file and any extra file. A re-pin is the registrar's decision.

| File | sha256 | Bytes |
|---|---|---|
| `LICENSE` | `2154e0221f7e5119b2d45842fcd4be421c11c5d64a459601f2c35f53710c487a` | 1070 |
| `src/admission.mjs` | `3eded7c3403d0bf5234f2e3aa87f6795474fc87842fc4dae8c2247f14a2fc7cd` | 4391 |
| `src/contract-index.mjs` | `aff4dc9e1b9087ca2cbf9a2329676167e25922c27af2f7901d73cf23cbee673c` | 1308 |
| `src/jcs.mjs` | `6c49af25021e2002cc6c4ff4ac41ee7699dae4bc11368fdf09717cffbd6b6a7b` | 673 |
| `src/locator-grammar.mjs` | `422f7b73c6420b85aff8d14aeabcb7d6036b4f0be40fb617ebe231fcb31912d8` | 3401 |
| `src/normalization.mjs` | `818c8119c7ecc7ca42ec91273e1cab792239b11b2ae961c12c6ef379cb853316` | 3550 |
| `src/nsc-validator.mjs` | `bfb2c4217a6f4ac211953d0fe81b3059cb09834af8a75370ae8e882b4dde2c65` | 5282 |
| `src/pointer.mjs` | `b9bee1b947ab87ff3eabdb0f9da5ec11e53eeae7795e5dce0db070749f226238` | 2090 |
| `src/report.mjs` | `faa60f6536e093bbddfdbb4bbd6b3c4d8c559017b912b5806da81e6226f2b278` | 2606 |
| `src/rules-provenance.mjs` | `8896940dd6d111ea6d3e138ad9bb4d6b9d21044dcb4801a9877dcd349357827c` | 3291 |
| `src/rules-reference.mjs` | `d975550f90819fdec55d0c35e794a47f1924a0bfd6def7b885ae505a17e1a3ed` | 12412 |
| `src/rules-value.mjs` | `e9cbcd57c4fc5a920a4f4848c84b68d4879d58265aea021d990a9b7a30607a84` | 15196 |
| `src/schema-check.mjs` | `65683cf0f33648ed2f2706b0b935045ff8d18d4c863af3ddeaf5b45c1b25d2d6` | 1019 |
| `src/strict-json.mjs` | `2fa149af5d79edd203046f6916564603eb8417191026caeac2830db2cbb2e997` | 8194 |
| `src/types.mjs` | `2962587e4ec82fd200ea90378134c580fc4b6ab52bec64644a617fc25e71cb27` | 2437 |
| `vendor/PROVENANCE.md` | `3b6d9630cd41c745926bd56af077cba0e204d2f74e98e081456f3348798751e1` | 1590 |
| `vendor/nsc-schema-validate.mjs` | `839416d04c767e8c01e232e3def2f99b77274865bea7e14fa8b69aee48ccab7e` | 179980 |
| `vendor/sha256.mjs` | `0164567a23b7235bd8aca33dca9681be4a4913345da9a2b103887b9be8b3d9d4` | 2552 |
