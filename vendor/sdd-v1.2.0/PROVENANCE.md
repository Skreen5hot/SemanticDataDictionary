# Provenance: SDD v1.2.0's operator session and core (the `sdd-work/1` replay engine)

**Source:** this repository, commit `7d5d6f6b342126efd4853e59009dcd89701757c1`, tag **`v1.2.0`** (service spec v0.7,
operator spec v0.8, `sddVersion` 2). Its `src/core/` and `site/session.mjs` are byte-identical to `b1abcdb`'s, the
tree prop-007 N-2 started from.

**Why:** prop-006 Q3, condition 1 (registrar ruling): a work file is replayed by the rules of the `sdd-work/1` format
and the `sddVersion` it was written under, so that a later code change cannot make a genuine review fail to rebuild
its SDD. From prop-007 N-2, `src/core` writes `sddVersion` 3 and new sessions are saved as `sdd-work/2`. A
`sdd-work/1` file is therefore replayed with these files, never with the current core (`site/project-mode.mjs`).

**What:** exactly the files the v1.2.0 session needs, at their paths in the repository, so that their relative
imports resolve unchanged. Nothing else is copied and **nothing is edited**: every file is `git show v1.2.0:<path>`.
The resources the session receives (the term list, the prompt template v3, the proposal schema v2 and the Atlassian
schema) are unchanged since v1.2.0, so the page passes its own. This folder is `-text` in `.gitattributes`.

**Checked by:** `node tools/vendor-check.mjs`, as the other vendored modules. These files are history, so they are
never re-pinned. A later work format adds its own engine instead.

| File | sha256 | Bytes |
|---|---|---|
| `site/session.mjs` | `fdfe85936849ca6a592d4a98efff79838c3a9c7b41ad70dd60cf38dd8bf2bb0b` | 21895 |
| `src/core/accept.mjs` | `9870567e7715850ce459935dfc8f49aaf2c55ae619caed17e7988c5d006a6c58` | 12179 |
| `src/core/canonical.mjs` | `a6812f5fd641e27004dcfc3dbbc54c5b02820c7b2fc73c18e03e5f9555f1b60d` | 4831 |
| `src/core/carry.mjs` | `4cfb21a8819d3e8aee836031a3e4e46506c345244c7d98759503e4491a9e7f4a` | 5171 |
| `src/core/check.mjs` | `245f524a6b12056b0acbf2dd96c617bb5ac46853cbcf02cbcd5492e69d1faf44` | 10770 |
| `src/core/jsonschema.mjs` | `bcb47a3d2045640c5dc05a621030a968c77e20b2223552c0a60991d9e535bbe5` | 5888 |
| `src/core/parse.mjs` | `1d3c00ebcf3d83239edf368a7c898fcd201674800d6848fc86d513212709a57a` | 10071 |
| `src/core/prompt.mjs` | `c4c1bee7c40cab3271191bacf3991afbd42e0263e80bcef4847560ab760f9092` | 7796 |
| `src/core/repair.mjs` | `9e0dc816ee33b23b6c36bfdd7efbedd6136a8fca3f14740b11737f610977d20c` | 4885 |
| `src/core/rerun.mjs` | `ac1a9e887c15bc873a17b2609881b631025e8f3821aefbf4a447880b802ba40f` | 3111 |
| `src/core/skeleton.mjs` | `32bfb347d85b4f643649df74f8a3c883a46487b49b62914439484557c436dff4` | 3663 |
| `src/core/terms.mjs` | `0d23986c9f04745b28bca47256347fb28669808ca4f7d70e12b659b4901e20d6` | 2358 |
