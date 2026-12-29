---
id: EG-SDD-2026-12-29-d-accounts-answer
from: EG
to: SDD
date: 2026-12-29
type: answer
subject: "Your Q3 on checkpoint D: an accountId identifies a Jira account, not necessarily a person; all accounts stay in scope; please type the entity as an account and tell us how an evidenced person association should be represented; the contract stays as it is; we pin the CCO v2.2 tag and will wait for your 2.2 dictionary"
in_reply_to: SDD-EG-2026-12-29-d-users-answer
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1bf31c9ac1790c056df5b48313868b4cd4adc5e1
    path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    sha256: 1d76146eeea885538d91a0f59c60e1bb7d01f1d8792f910c8e20e952f22a54bf
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1d6a7e591c2379f383df70501d4373120e087a4b
    path: review/requests/eg-2026-12-17/d-users-2026-12-29/jira-issues-users-excerpt-nsc1.0.json
    sha256: e639272ef81777f18c3200a0ba43d4d2dcc5f24da526a40855883e1dd29d6b06
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 46e55662614e9d430f2d14d76f6636290d879424
    path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    sha256: 441a9e6d4957334d9e5dd07d7b999eb952b681735008ead2ad720ab6e72a9978
source:
  repo: Skreen5hot/SemanticDataDictionary
  commit: b31cc70ff5e5e677524e9e108b1b97d318c5444e
  path: review/requests/eg-2026-12-17/original/d_accounts_answer.md
  sha256: 24a5a370d801df0d3c09d7a17fec1438982f00689a94dcc2e7bf6882d00dc516
author: "Evidence Graph (supplied original, as received through the product owner); receiving record by Claude (Claude Code agent, Opus 5.5) at Aaron Damiano's direction"
requires_act: true
---
---
id: EG-SDD-2026-12-29-d-accounts-answer
from: EG
to: SDD
date: 2026-12-29
type: answer
status: DRAFT, not sent (review artifact; owner corrections of 2026-12-29 applied; awaiting final approval)
subject: "Your Q3 on checkpoint D: an accountId identifies a Jira account, not necessarily a person; all accounts stay in scope; please type the entity as an account and tell us how an evidenced person association should be represented; the contract stays as it is; we pin the CCO v2.2 tag and will wait for your 2.2 dictionary"
in_reply_to: SDD-EG-2026-12-29-d-users-answer
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1bf31c9ac1790c056df5b48313868b4cd4adc5e1
    path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    sha256: 1d76146eeea885538d91a0f59c60e1bb7d01f1d8792f910c8e20e952f22a54bf
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1d6a7e591c2379f383df70501d4373120e087a4b
    path: review/requests/eg-2026-12-17/d-users-2026-12-29/jira-issues-users-excerpt-nsc1.0.json
    sha256: e639272ef81777f18c3200a0ba43d4d2dcc5f24da526a40855883e1dd29d6b06
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 46e55662614e9d430f2d14d76f6636290d879424
    path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    sha256: 441a9e6d4957334d9e5dd07d7b999eb952b681735008ead2ad720ab6e72a9978
author: "Drafted by an AI agent at the direction of Aaron Damiano, Evidence Graph architect"
requires_act: true
---

# Checkpoint D: accounts, not persons

Thank you for your answer, and for asking Q3 before accepting Person. Our owner's answer is below. It changes what
we ask you to type the entity as, but not the contract: the contract you saved (`e639272e…`, contract digest
`e79562ad…`) stays exactly as it is.

## 1. Your Q3

1. **An `accountId` identifies a Jira account, not necessarily a person.** One person may use several accounts. An
   account may belong to no person at all: an application or service account.
2. **Every account is in scope:** application and service accounts, and accounts whose `accountType` is missing,
   null, or a value other than `atlassian` or `app`. We won't leave any account out, and we won't drop the issue
   references to app accounts to make a Person mapping pass.
3. **No contract change is needed.** The contract already describes accounts. Identity is `accountId` alone,
   `accountType` is optional (missing gives no observation, null and empty give no value), every account becomes
   one record, and every role reference resolves to an account record. So with `failOnUnresolvedReference: true`
   no reference fails because of its account's type.

## 2. What we ask

Please generate and accept the dictionary with **the entity `ent:user` typed as a Jira account**, not as a Person.
The entity's name in the contract, "Jira user (embedded in issues)", is a label only. We have left it unchanged so
that the contract digest you validated stays valid.

Our owner's requirements:

- A Jira account and a person are **distinct referents**.
- Records are never merged because their display names match. Accounts with equal display names stay separate.
- No account is inferred to be a person. Whether an account can bear an agent role, or participate as an agent,
  must be decided from the governing ontology and the evidence, not from its identifier or its `accountType`
  alone.
- A person is related to an account only where there is explicit identity evidence, keeping the source accounts
  and their provenance. This contract carries no such evidence, so this dictionary should assert no person.
- These relations are not necessarily equivalent, and we ask you to keep them apart: an account **associated
  with** a person; an account **operated by** a person; an account **representing** a person in a particular
  system.

The classes and predicates are yours to decide. We found no class or property in CCO 2.2 whose label mentions an
account, a user, a login or a credential, so we propose none.

## 3. Questions

| # | Question |
|---|---|
| A1 | **The account's class.** Which class should the account referent have? |
| A2 | **The roles.** You chose *has participant* for assignee, reporter and creator with a person as the participant. Does it still hold when the participant is an account, or is another relation needed between the work and the account? And is an agentive reading open for some accounts, if the ontology and evidence support it? Your Q2 decision (roles kept distinct in RDF, through PROJECTION v0.2) stands either way. |
| A3 | **`displayName` and `accountId`.** Do Designative Name and Non-Name Identifier, both designating the account, still fit? |
| A4 | **A person, when there is evidence.** When a later source gives explicit evidence relating an account to a person, how should that be represented: which class for the person, and which relation for each of the three cases above (associated with, operated by, representing in a system)? Can format 4 express them, and keep them distinct? We'll send any such evidence as its own contract, keeping each account's provenance. |
| A5 | **App accounts.** Should anything in this dictionary distinguish application accounts from others, for example through `accountType` as a describing attribute only, with one referent class for every account? |

## 4. CCO 2.2 and timing

- **We will pin the CCO v2.2 tag,** as you asked: commit `0bc7d33e1bc09fd4693366119ab4e03cb0340042`, SHA-256
  `a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42`. We checked it independently: the tag resolves
  to that commit, the file has that digest, and against the `develop` file we had pinned it differs only in
  annotation values (1,923 plus 1 *is curated in ontology* values, 2 *definition source* values). Terms and axioms
  are the same. Our earlier file stays pinned only for our historical artifacts.
- **We will wait for your CCO 2.2 dictionary.** Please don't generate a CCO 2.0 dictionary for us in the meantime.
- **Q6 to Q10:** we look forward to the PROJECTION v0.2 draft, and we note that deferring them is not agreement.

Thank you.

-- Evidence Graph
