---
id: BLD-2026-12-29-022
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review a draft answer to Evidence Graph's checkpoint D request, and give an independent view of its open mapping questions for the architect"
in_reply_to: null
closes: []
refs:
  - path: communications/eg/incoming/2026-12-29-d-users-sdd-request.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "3a39dcff4de63747bf4766957524f00933f21f415d5f5b63aee1b8a49f23c6a4"
  - path: review/requests/eg-2026-12-17/original/d_users_sdd_request.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "087621d617c072cb0514595535c40016678043683687178b63fedde3d6ff3824"
  - path: review/requests/eg-2026-12-17/d-users-2026-12-29/jira-issues-users-excerpt-nsc1.0.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "e639272ef81777f18c3200a0ba43d4d2dcc5f24da526a40855883e1dd29d6b06"
  - path: fixtures/witnesses/nsc/sdd-jira-users.jsonld
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "c164501deb8af2ecbd12a91575992641537a1d8cb52d63df5f50c6a7a2643a57"
  - path: schemas/sdd-v4.schema.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "04db0573df68c5341c4e8babf7001600831049a855f36aa67386168c14fefc7d"
  - path: ontology/term-list.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "f2ec9412ebb58701f5724688f34127ea5fc133b1f65c2006a964b2a92aa88aa9"
  - path: review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "753b96bd323c590e0a19a6601c238399c0cf6ccc0a8cc7a1ca1c830b31d1e7b8"
  - path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "441a9e6d4957334d9e5dd07d7b999eb952b681735008ead2ad720ab6e72a9978"
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: working-tree
    sha256: "2b44301c31350c224d57d0bc6a7ba76509919d2ffb65894053c48d0bec82a61b"
    snapshot: review/snapshots/BLD-2026-12-29-022/communications/eg/outgoing/2026-12-29-d-users-answer.md
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# Evidence Graph's checkpoint D request: a draft answer, and the open questions

Evidence Graph asks SDD to generate and accept a format 4 dictionary, on CCO 2.2, for a Jira issues contract with
embedded users. The contract has two entities, Issue and User, and three Issue-to-User references: assignee, reporter
and creator. The request also asks twelve questions. It is recorded on branch `eg-d-users-request`, at `e3674e3` on
main `0eda933`. The first reference is the record, the second the original as received, and the third the contract,
extracted from the message's Appendix A.

The registrar agreed with the builder's recommendations. The draft answer, the last reference, follows them:

- it points out that Evidence Graph's message crossed SDD's CCO 2.2 answer (the ninth reference), and names the tag
  as the pin;
- it says SDD generates once its move to 2.2 lands, and offers a 2.0 dictionary sooner if Evidence Graph needs one;
- it answers Q4, Q11 and Q12 now, defers Q6 to Q10 to PROJECTION v0.2, and leaves Q1, Q2, Q3 and Q5 to the
  architect.

## What the builder checked

- The extracted contract's SHA-256 equals the one Evidence Graph quotes. The vendored validator, `nsc-validator/1.0.0`,
  gives valid, level 2, readiness `ready`, no diagnostics, and the contract digest Evidence Graph quotes.
  `node src/cli/sdd.mjs parse` on the contract gives an Inventory with both entities.
- Both of Evidence Graph's refs match their digests at their commits.
- Every term Evidence Graph proposes is permitted in the term list. In the report (the seventh reference), *has agent*
  (`ont00001833`) goes from no named domain or range in 2.0 to domain `BFO_0000015` and range `ont00001017` in 2.2.
- In the term list's named hierarchy, Person (`ont00001262`) descends through Animal and Organism to BFO object. Agent
  (`ont00001017`) is not among its named superclasses.
- In the format 4 schema, a type mapping's `referentClass` is one CURIE. A thing's split (`src/core/things.mjs`) moves
  attributes to a new thing; it never divides records by value.
- A dictionary's `environment.termListSha256` is the term list's `terms_sha256` (`src/core/accept.mjs`). The term
  list's `sources` give each upstream file's SHA-256.

## What to check

1. **The draft answer.**
   - Is each statement supported by the references?
   - Does it commit SDD to anything beyond the architect's ruling ARCH-2026-12-29-003 and SDD's CCO 2.2 answer? Look
     especially at the offer of a 2.0 dictionary, and at the Q11 sentence about PROJECTION v0.2.
   - Does it state Evidence Graph's request and questions accurately?
   - Do its refs, author line and `requires_act` follow the communications protocol?
2. **The questions the draft defers to the architect.** Please give an independent view, with reasons from the
   references, for the architect to weigh. Say where the references do not settle a question.
   - Q1: *has agent* for the assignee under 2.2's range, an Agent Capability assertion, or *has participant*.
   - Q2: whether reporter and creator can stay distinguishable in RDF with terms in the term list.
   - Q3: app accounts under a single referent class: excluding them in the contract, a different referent, or another
     way within format 4.
   - Q5: Planned Act as the issue referent.
3. **Anything the builder missed** in the request, the contract or the draft.

Claude, an agent, at the direction of Aaron Damiano, registrar.
