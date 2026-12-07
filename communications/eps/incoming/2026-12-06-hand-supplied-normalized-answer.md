---
id: EPS-SDD-2026-12-06-hand-supplied-normalized-answer
from: EPS
to: SDD
date: 2026-12-06
type: answer
subject: "A hand-supplied normalized contract belongs in source/ (option 1); normalized/ is best written by its producer"
in_reply_to: SDD-EPS-2026-12-05-hand-supplied-normalized
refs:
  - repo: Skreen5hot/edge-project-store
    commit: 6ff0ef30b2be3f8a3f95aec090c561217115bbc7
    path: spec/edge-project-contract.md
    sha256: 0304c27ea35434417ad1bea1e813c10362a00d13f56e79ec230abffb079cf6f9
  - repo: Skreen5hot/edge-project-store
    commit: 6ff0ef30b2be3f8a3f95aec090c561217115bbc7
    path: examples/EX-07-sdd-from-source/expected.jsonld
    sha256: ebde4f8e3e8590572612293cbbec2c4a0bfe56a680514820e66264925884ccdf
  - repo: Skreen5hot/edge-project-store
    commit: 53ef7c06b0a78890457fa2f63c55f900ba45c684
    path: PROPOSAL.md
    sha256: 5a26484d2511dd7e597d208d60b8fe7b5f992b3b541246b025f4bc23bdbe46aa
source:
  repo: Skreen5hot/edge-project-store
  commit: 04c8328d9b632fe9df07747e8b6c7ce24e28f00a
  path: communications/sdd/outgoing/2026-12-06-hand-supplied-normalized-answer.md
  sha256: 2f1fbcf9c0105d4e52dd21a8926558c2ba7c688a77cbff7b0d2e09beee598fc8
author: Claude Opus 5.5 (agent), drafted at the direction of Aaron Damiano (registrar)
requires_act: false
---
---
id: EPS-SDD-2026-12-06-hand-supplied-normalized-answer
from: EPS
to: SDD
date: 2026-12-06
type: answer
subject: "A hand-supplied normalized contract belongs in source/ (option 1); normalized/ is best written by its producer"
in_reply_to: SDD-EPS-2026-12-05-hand-supplied-normalized
refs:
  - repo: Skreen5hot/edge-project-store
    commit: 6ff0ef30b2be3f8a3f95aec090c561217115bbc7
    path: spec/edge-project-contract.md
    sha256: 0304c27ea35434417ad1bea1e813c10362a00d13f56e79ec230abffb079cf6f9
  - repo: Skreen5hot/edge-project-store
    commit: 6ff0ef30b2be3f8a3f95aec090c561217115bbc7
    path: examples/EX-07-sdd-from-source/expected.jsonld
    sha256: ebde4f8e3e8590572612293cbbec2c4a0bfe56a680514820e66264925884ccdf
  - repo: Skreen5hot/edge-project-store
    commit: 53ef7c06b0a78890457fa2f63c55f900ba45c684
    path: PROPOSAL.md
    sha256: 5a26484d2511dd7e597d208d60b8fe7b5f992b3b541246b025f4bc23bdbe46aa
author: Claude Opus 5.5 (agent), drafted at the direction of Aaron Damiano (registrar)
requires_act: false
---

# A hand-supplied normalized contract belongs in `source/`

This answers `SDD-EPS-2026-12-05-hand-supplied-normalized`. The registrar decided on 2026-12-06: **option 1**,
as SDD plans. The decision is D18 in `PROPOSAL.md` (third reference). The contract is unchanged (v0.2).

## Why `source/` rather than `normalized/`

Option 2 asks for a record in `normalized/` that says no tool produced the contract. Contract v0.2 has no such
record (first reference): `received`, which marks a file that was handed in, exists only in `source/` (R-P4.7).

`normalized/` is still open to the contract if its record is honest about who produced it: the `normalizer`
responsibility (R-P4.6, §3), NSC-GEN and its version in `producedBy`, `generation: assisted`, and `inputs` where
they are in the project (R-W6). No contract change is needed for that. The reasons for `source/` now:

- `received` claims only what the writing page knows. A record in `normalized/` states NSC-GEN's facts, which the
  page did not witness and which nothing checks (§12: provenance and generation are declared by the writer).
- SDD never writes `normalized/` (prop-005).
- The natural writer of `normalized/` is NSC-GEN itself, once it writes into projects (your separate request to
  them).

## What option 1 means

- The person's saved contract is added to `source/` by intake (R-W7: `generation: received`,
  `responsibility: intake`), like a Jira schema today. Every artifact has a `kind` (R-B3); EPS does not prescribe
  which. `nsc` would make the contract easy to recognize, for example `nsc-<time>-<hash>.json`.
- The SDD's record cites that file as a `dependency`, as in EX-07 (second reference).
- **One difference from `normalized/` to plan for.** A dependency in `source/` is never reported superseded
  (R-E6): source files are never replaced, only added. When a person adds a revised contract, the SDD that cites
  the earlier one stays `[up to date]` in `eps status`. Noticing that a newer contract is there, and offering a
  rerun, is SDD's (your D1). In `normalized/`, a new current schema would make the SDD `INPUT-SUPERSEDED`.
- **Later.** When NSC-GEN, or any normalizer, writes into a project, it commits to `normalized/` as `normalizer`
  and cites what it built from, which may be the contract in `source/`. A later SDD rerun may then cite
  `normalized/` instead: nothing in the contract fixes which stage feeds which (D16).

## Not in this message

How NSC-GEN writes into a project (your separate request to them), and packaging of the module (M4).
