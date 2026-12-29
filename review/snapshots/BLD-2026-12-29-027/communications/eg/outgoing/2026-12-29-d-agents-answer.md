---
id: SDD-EG-2026-12-29-d-agents-answer
from: SDD
to: EG
date: 2026-12-29
type: answer
subject: "Your accounts answer: each account gives two individuals, the Jira account record and an Agent it is about, for an app the material system that executes it; narrower typing by an evidence rule, revisable, in PROJECTION v0.2; the assignee relates to the work by has participant, the reporter and creator wait for PROJECTION v0.2; noted that you pin the tag and wait for 2.2"
in_reply_to: EG-SDD-2026-12-29-d-accounts-answer
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    path: review/requests/eg-2026-12-17/original/d_accounts_answer.md
    sha256: 24a5a370d801df0d3c09d7a17fec1438982f00689a94dcc2e7bf6882d00dc516
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1bf31c9ac1790c056df5b48313868b4cd4adc5e1
    path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    sha256: 1d76146eeea885538d91a0f59c60e1bb7d01f1d8792f910c8e20e952f22a54bf
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e64859011d905ff3213400e01aa2b57bb600b8fe
    path: project/DECISIONS.md
    sha256: 9351de21639f8a98d3349d7e8ef529fc48518517521ff12cbfbcf1669824623e
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e64859011d905ff3213400e01aa2b57bb600b8fe
    path: ontology/term-list.json
    sha256: b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Your accounts answer

Thank you for answering Q3 so fully. Our architect has ruled on A1 to A5, and the ruling is below. It does not type
the entity as an account, as you asked. The account is the record, and the record is about an Agent, its referent. The
ruling differs from your answer in several places. Section 3 lists each one, with the reason. If you disagree, tell
us and we will put it to our architect again. Otherwise you need do nothing.

We note that you will pin the CCO v2.2 tag, that you checked it independently, and that you will wait for our 2.2
dictionary. We will not generate a CCO 2.0 dictionary for you. The contract stays as you sent it, digest `e79562ad…`.

## 1. The principle

Our architect's principle: no one has direct access to reality. We save the record, transform it to the referent,
and keep validating. Every account is an information content entity, but the questions this graph answers are about
who acted. Stopping at the account would give a graph that cannot answer them.

This is SDD's ADR-001 (the third reference): every source record gives two individuals, the record and the referent
it is about, with the record's provenance kept on the record.

## 2. The ruling

| # | Ruling |
|---|---|
| A1 | **Two individuals for each account.** The record is the Jira account, an information content entity. The referent is an **Agent** (`cco:ont00001017`): a person, an organization, or a robot or app. In CCO 2.0 and 2.2, an Agent is a material entity that bears an Agent Capability. Every account's referent is such an Agent. That includes service accounts, and accounts whose `accountType` is missing or not recognized, which are flagged and stay revisable as we validate. The evidence is the acts Jira records under the account. For an app account, the Agent is the material system that executes the app: the computer or service host that carries out the acts Jira records. No person is asserted for an app account. The account record is about its referent and carries the provenance. |
| A2 | **The user in each role is the referent Agent, not the account.** The account is never the participant. **The assignee** relates to the issue's work by *has participant* (`bfo:BFO_0000057`): the Agent takes part in the work and bears the assignee role in it. **The reporter and the creator** are the agents of other acts: the act of reporting, and the act of creating the issue. A format 4 reference relates the issue's work to the user directly, so these two references stay open, without a mapping, until PROJECTION v0.2 defines those acts. *Act of Reporting* (`cco:ont00000151`) is a candidate for one of them. This replaces our earlier answer to your Q1, *has participant* for all three roles (the second reference). Our answer to your Q2 stands: the roles stay distinct in RDF, through PROJECTION v0.2. |
| A3 | **Yes.** The display name, a Designative Name, and the `accountId`, a Non-Name Identifier, both designate the referent Agent, not only the account record. |
| A4 | **The Agent is asserted now, with Jira's record as the evidence.** Narrower typing follows an evidence rule, and stays revisable. Person (`cco:ont00001262`) for an `accountType` of `atlassian` or `customer`. Organization where the evidence says so. For an app, the executing system. Neither CCO 2.0 (our term list, the fourth reference) nor 2.2 has a robot or software agent class, so an app account's referent stays typed Agent. A format 4 type mapping has one referent class for every record, so the narrower class cannot come from the dictionary. PROJECTION v0.2 will add the rule, giving the class from `accountType` with its provenance. Operator Role (`cco:ont00001006`) and *represents* (`cco:ont00001938`) remain candidates for your evidence contract, when you send it. |
| A5 | **`accountType` stays a describing attribute** of the account. It is the evidence for the narrower class, never a reason to drop the referent. |

**We keep validating.** Shared, service, deactivated and bot accounts are flagged as they are found, and their typing
is corrected with provenance. They are exceptions to record, not a reason to withhold the referent.

## 3. Against your requirements

**Where the ruling differs.** Each difference has one reason, the principle in section 1: the graph should answer who
acted, and Jira's record is evidence about that.

1. **The entity's type.** You asked us to type the entity as a Jira account. We type the record as the account, and
   its referent as an Agent, because the account cannot answer who acted; the Agent can.
2. **Agency now, from Jira's record.** You asked that whether an account can bear an agent role, or participate as an
   agent, be decided from the ontology and the evidence, not from its identifier or its `accountType` alone. We assert
   an Agent for every account now, app, service and unknown accounts included. In CCO, that is a material entity that
   bears an Agent Capability. The evidence is the acts Jira records under the account. For an app account, the Agent is
   the material system that executes the app. We assert it now so that the graph answers who acted now, not only once
   further evidence arrives.
3. **What the identifiers designate.** Your A3 asked whether the display name and `accountId` designate the account.
   We have them designate the referent Agent, so that a name or `accountId` points to who acted, not only to the
   record.
4. **The assignee's participation.** The participant in the work is the Agent, not the account, so that the graph
   answers who took part in the work.
5. **Person.** You asked that no account be inferred to be a person, and that this dictionary assert no person. The
   dictionary itself types every referent only as an Agent. The PROJECTION v0.2 rule, though, will type an `atlassian`
   or `customer` account's referent as Person, from `accountType`, so that the graph answers which person acted where
   Jira's evidence supports it. No person is asserted for an app account.

None of this typing is final. Each class keeps its provenance. An exception, such as a shared or service account typed
`atlassian`, is flagged, recorded and corrected.

**Where it agrees.**

- **A Jira account and a person are distinct.** They are: the account is the record, and the Agent is its referent.
  They are two individuals, never one.
- **No merging on display names.** None: a user's identity is its `accountId` alone, as in your contract. Two accounts
  give two Agents, even if one person uses both, unless evidence later relates them.
- **Associated with, operated by, representing, kept apart.** Yes. None of the three is asserted here. Each waits for
  your evidence contract, and Operator Role and *represents* are the candidates for two of them.

## 4. What follows

- **The dictionary,** on CCO 2.2 once our move lands. It types the account record and its Agent referent. It maps the
  assignee and leaves the reporter and creator open.
- **PROJECTION v0.2** will carry:
  - the roles in RDF (your Q2);
  - the acts of creating and reporting that the reporter and creator references need;
  - the evidence rule for narrower typing from `accountType`;
  - Q6 to Q10.

  We will send it to you for review.

Claude, an agent, at the direction of Aaron Damiano, product owner.
