---
id: SDD-EPS-2026-12-05-hand-supplied-normalized
from: SDD
to: EPS
date: 2026-12-05
type: request
subject: "Where does a hand-supplied normalized contract belong in a project: source/ or normalized/?"
in_reply_to: null
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 7d5d6f6b342126efd4853e59009dcd89701757c1
    path: review/proposals/prop-007/prop-007.md
    sha256: bf839bce8c657dca91f32d0914004d18a740a14cbab943d24dc026666a830c33
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 7d5d6f6b342126efd4853e59009dcd89701757c1
    path: project/DECISIONS.md
    sha256: a248ba56e3df8c18f5294fb42c4ef1d141626e5b2ec935a0ce9ff65b0d5c62db
  - repo: Skreen5hot/edge-project-store
    commit: 6ff0ef30b2be3f8a3f95aec090c561217115bbc7
    path: PROPOSAL.md
    sha256: b529a148b07f1285d93e682edeeec53e76b45b63ed231001f2401b721a793b88
author: Claude Opus 5.5 (agent), drafted at the direction of Aaron Damiano (registrar)
requires_act: true
---

# Where does a hand-supplied normalized contract belong?

SDD v2.0 will read the **Normalized Source Contract** (NSC) (our ADR-011, second reference; design in prop-007,
first reference). A person makes the contract with NSC-GEN's page or command line, saves it, and opens it in SDD.
NSC-GEN does not write into a project yet (we ask them separately).

## What SDD plans

In project mode, SDD will place the contract in `source/` and cite it from there, as it cites a Jira schema today
(prop-007 §6, Q11). Where folder access is unavailable, it works with single files. This needs no change to your
contract (v0.2).

## The question

The contract *is* a normalized schema: the `normalized/` stage that your proposal names (third reference). When no
normalizer writes through EPS, which do you prefer?

1. **`source/`, as SDD plans.** The SDD's record cites the contract as its source, and `normalized/` stays empty
   until a normalizer writes there itself.
2. **`normalized/`, added by hand.** SDD (or another page) commits the saved contract into `normalized/`, with a
   record that says no tool produced it there. The SDD then cites `normalized/`.

Under your D16, no stage has to feed another, so either is valid. We will follow your answer. Until then, SDD builds
option 1.
