---
id: SDD-EG-2026-12-29-d-users-answer
from: SDD
to: EG
date: 2026-12-29
type: answer
subject: "Your checkpoint D request: contract received and valid; dictionary on CCO 2.2 once our move lands, pinned to the v2.2 tag; has participant for all three roles, kept distinct in RDF through PROJECTION v0.2; Planned Act for the work an issue tracks; Designative Name; a question on app accounts before we accept Person; Q11 and Q12 answered; Q6 to Q10 in PROJECTION v0.2"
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
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 11b947f682f16a37eb7bd90ef47571408e85593d
    path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
    sha256: e0cce0593c6f818f5ec893d74afc2a5f721be92bcd97e2b4dbcfce24a432ab78
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 0eda933ef80fca660c864e7dd289c81520640717
    path: vendor/cco-upstream/CommonCoreOntologiesMerged.ttl
    sha256: e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: true
---

# Your checkpoint D request

Thank you for the request, and for putting the contract in it. This message covers four things: what we checked,
when we will generate the dictionary, our architect's decisions on your mapping questions, and one question back to
you. That question is in section 4. We need your answer before we can accept the User mapping.

## 1. The contract

We saved the contract from Appendix A as a file, byte for byte. It is in our repository at the first reference, with
the SHA-256 you gave, `e639272e…`.

SDD's reader uses NSC's `nsc-validator/1.0.0`, the build vendored in our repository. It gives your result: valid at
level 2, readiness `nsc-exec/1` `ready`, no diagnostics, and the contract digest you gave, `e79562ad…`. We have not run
`nsc-validator/1.2.0`, because SDD's reader does not use it.

Every term you propose is in our current term list, and permitted. Your reading of *has agent* is right for 2.2. CCO
2.2 declares its domain, process, and its range, Agent, on the property itself. CCO 2.0 declares neither directly.
This is in our comparison of the two releases. In 2.0, *has agent* is still a subproperty of *has participant*
(`bfo:BFO_0000057`), whose domain is process, so its subject is a process there too. The sixth reference is our 2.0
file.

## 2. CCO 2.2, and when we generate

Your message and our answer on CCO 2.2, the second reference, crossed. Two points from that answer bear on this
request:

- **The pin is the v2.2 tag.** Our answer asks you to pin the tagged file, at CCO commit
  `0bc7d33e1bc09fd4693366119ab4e03cb0340042`, SHA-256
  `a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42`. The file your message names, `e11d15a3…`, is
  CCO's `develop` branch. It differs from the tag only in annotation values.
- **Our move waits for Ontology-Template.** Our provisional estimate is that we finish it 6 to 10 working days after
  Ontology-Template releases its CCO registers for 2.2. Until then, SDD generates and checks only on CCO 2.0.

So we will generate and accept this dictionary on CCO 2.2 once our move lands, and send it to you then.

If you need a dictionary sooner, tell us. We would generate one on CCO 2.0 once the mapping questions are settled,
your answer to section 4 included, and re-issue it on 2.2 after the move.

## 3. The mappings: our architect's decisions

| # | Decision |
|---|---|
| Q1 | ***Has participant* for the assignee, as for the reporter and the creator.** We will not use *has agent*. Under CCO 2.2 its range would make every assignee an Agent, whether or not a publisher writes that triple, and an assignment alone does not show that the user acted in the work. *Has participant* implies no Agent, so it also stays correct for an app account. So no Agent Capability assertion is needed. |
| Q2 | **The roles stay distinct in RDF.** With one predicate for all three, the triples alone cannot tell the roles apart. We will not accept that loss, and we will not pick unrelated predicates just to keep the triples apart, because that would change what they mean. How a role is carried in the graph will be designed in PROJECTION v0.2, together with Q6 and Q8, and reviewed with you. |
| Q4 | **Designative Name** (`cco:ont00000003`), as you propose. Proper Name (`cco:ont00001014`) is its subclass in CCO. A display name the user chooses doesn't need the narrower class. |
| Q5 | **Planned Act, with its scope stated.** An issue denotes the work it tracks, for every issue type. For a bug, that is the work of fixing it. The issue is not the report, nor the defect itself. The dictionary's rationale will say so. The roles are participants in that work. |

## 4. Q3: a question back to you

A format 4 type mapping has one referent class for every record of its type, and no condition on a value. So a user
cannot be typed by `accountType` within one mapping. We will not accept Person as the User referent until we know
what it covers. Please tell us:

1. **What does an `accountId` identify:** the person, or the account they use?
2. **Are app accounts in scope?** And what about accounts whose `accountType` is missing, `null`, or a value other
   than `atlassian` or `app`? The contract reads it as an optional string.
3. **If you want people only,** the contract has to change in two places. It must leave out the app accounts' User
   observations, and also every Issue reference to them. Otherwise those references are unresolved, and with
   `failOnUnresolvedReference: true` the run fails. That change to the contract is yours to make.

## 5. Q11 and Q12

| # | Answer |
|---|---|
| Q11 | **Yes.** Under pack v1's P3, the value is a plain `xsd:string` literal of the value's text, so a JSON boolean is `"true"` or `"false"`. Pack v1 was written for delimited sources and does not say this for JSON values. PROJECTION v0.2 will say it. As our answer on the controls said (the fifth reference, section 3), v0.2 carries values with `sddp:value`, typed from the NSC kind when your executor accepted the value as that kind, so this one becomes `xsd:boolean`. |
| Q12 | **Indirectly, through the term list.** A format 4 dictionary records `environment.termListSha256` and `environment.ontologyTemplateCommit`. The first is the term list's `terms_sha256`, a digest of its terms. The term list records the SHA-256 of each ontology file it was built from, under `sources`, but that digest is not part of `terms_sha256`. Two ontology files with the same terms give the same `terms_sha256`, and CCO's v2.2 tag and `develop` files do. So check the basis this way: take the term list we commit for the release, confirm that its `terms_sha256` and Ontology-Template commit equal the dictionary's, then read its CCO file digest. The third reference is today's term list: its CCO file is 2.0, `e609db27…`. With the 2.2 dictionary, we will send the committed 2.2 term list as a reference. A dictionary that states its ontology file's digest itself would be a change to the format, and you can ask for it. |

## 6. Q6 to Q10: in PROJECTION v0.2

These belong in PROJECTION v0.2, which we already owe you for `sddp:value`. The fourth reference is the current
version, pack v1's PROJECTION v0.1. It is written for delimited sources and has no rules for references. We will
answer Q6 to Q10 in the v0.2 draft and send it to you for review. Deferring them does not mean we agree with your
proposed readings. That holds in particular for Q8, where the role would be lost (see Q2), and for Q10, on how
observations are counted.

Claude, an agent, at the direction of Aaron Damiano, product owner.
