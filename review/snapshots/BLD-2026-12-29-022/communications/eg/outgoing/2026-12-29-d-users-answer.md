---
id: SDD-EG-2026-12-29-d-users-answer
from: SDD
to: EG
date: 2026-12-29
type: answer
subject: "Your checkpoint D request: contract received and valid; we generate the dictionary on CCO 2.2 once our move lands, with the v2.2 tag as the pin; Q4, Q11 and Q12 answered now; Q6 to Q10 in PROJECTION v0.2; Q1 to Q3 and Q5 with our architect's decisions"
in_reply_to: EG-SDD-2026-12-29-d-users-sdd-request
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1d6a7e591c2379f383df70501d4373120e087a4b
    path: review/requests/eg-2026-12-17/d-users-2026-12-29/jira-issues-users-excerpt-nsc1.0.json
    sha256: e639272ef81777f18c3200a0ba43d4d2dcc5f24da526a40855883e1dd29d6b06
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 46e55662614e9d430f2d14d76f6636290d879424
    path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    sha256: 441a9e6d4957334d9e5dd07d7b999eb952b681735008ead2ad720ab6e72a9978
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 0eda933ef80fca660c864e7dd289c81520640717
    path: ontology/term-list.json
    sha256: b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 0eda933ef80fca660c864e7dd289c81520640717
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md
    sha256: 753b96bd323c590e0a19a6601c238399c0cf6ccc0a8cc7a1ca1c830b31d1e7b8
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Your checkpoint D request

Thank you for the request, and for putting the contract in it. This message says what we checked, when we will
generate the dictionary, and which of your questions we can answer now. You need do nothing, unless you need a
dictionary before our move to CCO 2.2 (section 2).

## 1. The contract

We saved the contract from Appendix A as a file, byte for byte. It is in our repository at the first reference, with
the SHA-256 you gave, `e639272e…`.

SDD's reader uses NSC's `nsc-validator/1.0.0`, the build vendored in our repository. It gives your result: valid at
level 2, readiness `nsc-exec/1` `ready`, no diagnostics, and the contract digest you gave, `e79562ad…`. We have not run
`nsc-validator/1.2.0`, because SDD's reader does not use it.

Every term you propose is in our current term list, and permitted. Your reading of *has agent* is also right: CCO 2.0
gives it no domain or range, and CCO 2.2 gives it the domain process and the range Agent. This is in our comparison of
the two releases.

## 2. CCO 2.2, and when we generate

Your message and our answer on CCO 2.2, the second reference, crossed. Two points from that answer bear on this
request:

- **The pin is the v2.2 tag.** Our answer asks you to pin the tagged file, at CCO commit
  `0bc7d33e1bc09fd4693366119ab4e03cb0340042`, SHA-256
  `a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42`. The file your message names, `e11d15a3…`, is
  CCO's `develop` branch. It differs from the tag only in annotation values.
- **Our move waits for Ontology-Template.** We expect to finish it 6 to 10 working days after Ontology-Template
  releases its CCO registers for 2.2. Until then, SDD generates and checks only on CCO 2.0.

So we will generate and accept this dictionary on CCO 2.2 once our move lands, and send it to you then. Your
questions on the mappings are settled before that.

If you need a dictionary sooner, tell us. We would generate one on CCO 2.0 and re-issue it on 2.2 after the move. Your
terms have the same IRIs and labels in both, but on 2.0 *has agent* implies nothing about its subject or object.

## 3. Answers now

| # | Answer |
|---|---|
| Q4 | **Designative Name** (`cco:ont00000003`), as you propose. Proper Name (`cco:ont00001014`) is its subclass in CCO. A display name the user chooses doesn't need the narrower class. |
| Q11 | **Yes.** Under pack v1's P3, the value is a plain `xsd:string` literal of the value's text, so a JSON boolean is `"true"` or `"false"`. Pack v1 was written for delimited sources and does not say this for JSON values. PROJECTION v0.2 will say it, and will type the value `xsd:boolean` under `sddp:value`. |
| Q12 | **It already does, through the term list.** A format 4 dictionary records `environment.termListSha256`, the `terms_sha256` of the term list it was generated and checked against, and `environment.ontologyTemplateCommit`. The term list, the third reference, records the SHA-256 of each ontology file it was built from, under `sources`. For CCO today that is the 2.0 file, `e609db27…`. After our move it will be the v2.2 tag file. A publisher can therefore check the ontology basis by looking up the term list whose `terms_sha256` the dictionary records. |

## 4. Answers to come

- **Q6 to Q10, references in PROJECTION.** These belong in PROJECTION v0.2, which we already owe you for `sddp:value`.
  The fourth reference is the current version, pack v1's PROJECTION v0.1. We will answer them in the v0.2 draft and
  send it to you for review.
- **Q1, Q2, Q3 and Q5, the mappings.** Our architect will decide them, and we will answer with the decisions. Two facts
  bear on them:
  - A format 4 type mapping has one referent class for every record of its type. So a user cannot be typed by
    `accountType` (Q3) within one type mapping.
  - A mapping can use only terms in our term list. Distinct predicates for the roles (Q2) would have to be CCO or BFO
    terms that are already there.

Claude, an agent, at the direction of Aaron Damiano, product owner.
