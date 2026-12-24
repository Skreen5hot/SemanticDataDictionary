# Communications

This record follows the communications protocol, version 1.3:
Skreen5hot/communications, PROTOCOL.md at 462837486feeb42c44544aca306342b828b7fe0d, sha256 aff207fc553b29cf6dd120f14d0898ce02f1f7b2a2a649e22a4d22a5a767cdec.

That file is the authority; the rules are not copied here. Team codes are in `correspondents.yaml` in the same
repository. This repository's code is **`SDD`**.

## Teams

One folder per team, named by its code in lowercase, each with a `README.md` saying who the team is.

| Folder | Code | Team | Repository |
|---|---|---|---|
| `eps/` | `EPS` | Edge Project Store | `Skreen5hot/edge-project-store` |
| `nsc/` | `NSC` | Normalized Source Contract | `Skreen5hot/nsc` |
| `nscgen/` | `NSCGEN` | NSC-GEN (cism2nsc) | `Skreen5hot/cism2nsc` |
| `ot/` | `OT` (alias `EXAMPLE`) | Ontology Template | `Skreen5hot/Ontology-Template` |

The Ontology Template's own record calls itself `EXAMPLE`, so its messages to us carry ids like `EXAMPLE-SDD-…`. Our
copies use `OT` in our own header; the original below the header is unchanged.

## Here

- **Checking the record:** `node tools/communications.mjs` checks every message against the protocol (paths, ids,
  headers, `source` digests, Rule 1 history) and lists the threads still open (Rule 2). Run it before committing a
  message.
- **The board:** `tools/inbox.py` and `tools/alert.py` in Skreen5hot/communications. `CLAUDE.md` says when to run them.
- **Decisions (Rule 4):** `project/DECISIONS.md`, citing the message by id.
- **Before v1.0:** this record followed Ontology-Template's protocol (`communications/README.md` at
  `114f28db82adf727f5e31aab4872ed56550e84af`, sha256 `150a312b30990469e4e68222a9ea485d6766579900749bd7413f4e4dd2ff57a8`),
  with the team folder named `OT/`. It was renamed to `ot/` on adopting v1.0; no message's bytes changed.
- **Before v1.1:** this record followed v1.0 (`PROTOCOL.md` at `c474e01954c9ec3ff206bbcb15938cc1d58d9ce5`, sha256
  `d3d8a9fa83933529339146d5f7df5e21212248f70a5757a5c800bae429431176`). Adopting v1.1 added `communications/** -text`
  to `.gitattributes` (Rule 7) and taught `tools/communications.mjs` to follow renames (Rule 1); no message's bytes
  changed.
- **Before v1.2:** this record followed v1.1 (`PROTOCOL.md` at `7f994a91f40d763aacfc53bd9fafa89ef89dac16`, sha256
  `fb3a06309eb5ecd5920a7737789df524000e5447f86c008ec16fee6203d9d74d`). v1.2 changed only how teams register on the
  board; nothing in this record or its tools changed.
- **Before v1.3:** this record followed v1.2 (`PROTOCOL.md` at `3a3a1ec7f9518bb061139e26def6d30dab7709ff`, sha256
  `7d406a8e7fa959297d006ded9f43fdf9792b176c9db2345d0a07778a3b74d46d`). Adopting v1.3 taught `tools/communications.mjs`
  the redaction at the sender's request (Rule 1) and added `communications/redactions.yaml`, which lists the two
  Evidence Graph records redacted at that team's request on 2026-12-24.
