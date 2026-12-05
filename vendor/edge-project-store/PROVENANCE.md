# Provenance: edge-project-store (EPS) module

**Source:** <https://github.com/Skreen5hot/edge-project-store>, commit `346b88600b44ad5593665f237145e486b76a9fd3`,
tag **`eps-module-v0.2.0`** (contract **EPS v0.2**; EPS-SDD-2026-11-07-m3-decisions). Re-pinned on 2026-11-07 by the
registrar's decision, from `67bcfe6` (M2): only `src/project.mjs` differs, adding the optional `expectedHeads` of
`commit()` and `merge()`. **Licence:** MIT ([`LICENSE`](LICENSE),
copied from the same commit).

**Why:** SDD v1.2 project mode (ADR-010, prop-005 §7). Each repository is self-contained, so SDD vendors the
module rather than importing it at run time. `tools/build-site.mjs` inlines these files into the single page.

**What:** exactly the files the page needs, at their paths in the EPS repository: the contract, the project API
(writer rules), the browser backend (File System Access), the memory backend (tests), and the page helpers for
folder access and for remembering the folder. Nothing else is copied and **nothing is edited**: every file is
byte-identical to the commit above, as committed (`git show <commit>:<path>`, never a working copy). This folder is
`-text` in `.gitattributes`, so its bytes never change on checkout.

**Checked by:** `node tools/vendor-eps-check.mjs`, which recomputes every SHA-256 below and fails on any difference,
any missing file and any extra file. A re-pin is the registrar's decision (as ADR-009 was for Ontology-Template).

| File | sha256 | Bytes |
|---|---|---|
| `LICENSE` | `29723f1415ea1aaa86be6c1a58736b63517def15047f81aaa265862fd06bb986` | 1091 |
| `browser/access.mjs` | `366e953925d0770b81e714fd37c918c330f2fe24eb70107b579ee3bf91221e3a` | 1689 |
| `browser/handle-store.mjs` | `d8ed1ae75d4f9a5a4a2dd7a4772c7a4cdd687b847d375fcd4c84e21d650faad5` | 1416 |
| `src/browser-backend.mjs` | `79625daa8c7effdedc25d4c8289f093d48e25acb5fe1ff2c4934c8628c54c571` | 10667 |
| `src/contract.mjs` | `711b3ecd18739de76e591ce73642dcfe88cb6cfda6f29f7ea36c25f7b72d4e2e` | 25701 |
| `src/jsonschema.mjs` | `4db531aeeb563e90a68de719419e6141ab205e432baf8fbe2037a85d34c3a59a` | 4043 |
| `src/memory-backend.mjs` | `26200ea02128367dd9f79a8d7f4329f7fe5340a89ed1f15b522da355259ad385` | 2772 |
| `src/project.mjs` | `eb1ec0dd826bbf98763d316d35df9c08a40a3d6a8921e5847e66a7ad38f0520c` | 21627 |
| `src/schemas.mjs` | `d5bd17e191bbd9503694fb71f4e6f94cc69d968d21661dbe9f20f0493858d6b8` | 18905 |
| `src/sha256.mjs` | `d8e80bf477148791f471e35df6fabcebc74685558f00f03f407b4aa1deeb2470` | 2601 |
