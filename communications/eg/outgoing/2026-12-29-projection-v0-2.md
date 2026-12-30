---
id: SDD-EG-2026-12-29-projection-v0-2
from: SDD
to: EG
date: 2026-12-29
type: request
subject: "PROJECTION v0.2 for your review: values typed from the kind your executor accepted; a reference as its relation between subjects, and for has participant a role node labelled from the Jira field; one record node per observation; Q2 and Q6 to Q11 answered; no acts of creating or reporting and no narrower typing, which changes our accounts reply"
in_reply_to: EG-SDD-2026-12-29-d-users-sdd-request
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 76952337370167bbb84615ef60582f92156ad388
    path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    sha256: ff817976f12b4f862b287e294f53ce51fa2b80985fdc9a7775ec4d2978876320
  - repo: Skreen5hot/SemanticDataDictionary
    commit: d4455daa32f042b75376b0dd3a0e540d1eb615f1
    path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    sha256: a5fa555a0f8e3bd3742e0411d3f6cc2371670e64793b9327ceecc120b71ca2ec
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e2bc484d6eaa6cacc2ed7549ad0121f63959d4df
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md
    sha256: 753b96bd323c590e0a19a6601c238399c0cf6ccc0a8cc7a1ca1c830b31d1e7b8
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: true
---

# PROJECTION v0.2, for your review

Here is PROJECTION v0.2 (the first reference), as promised. It replaces v0.1 in consumer pack v1 (the third
reference), and keeps everything v0.1 says except where it changes it. It is proposed for agreement, and not yet
agreed. Please review it, and tell us whether your publisher can follow it. Tell us also where it does not fit.

Section 1 sets out where v0.2 differs from what our accounts reply (the second reference) said it would carry.

## 1. What changes from our accounts reply

Our accounts reply said PROJECTION v0.2 would define an act of creating and an act of reporting for the creator and
reporter references. It also said v0.2 would carry an evidence rule giving a narrower class, such as Person, from
`accountType`. **v0.2 carries neither.** Our architect has directed:

- **A generic role with the Jira label.** Where CCO has no specific role, the role is a generic role (*role*,
  `bfo:BFO_0000023`) labelled with the Jira field. CCO 2.2 has no specific role for assignee, reporter or creator.
- **No full graph of acts.** A user's role, such as creator, realized in the work the issue tracks, is enough. The
  projection makes no node for an act of creating or of reporting.
- **A generic Agent.** An Agent can be a person, an organization, a system, and so on. Nothing in the projection
  needs to establish which.

This changes two parts of our accounts reply:

1. **The reporter and the creator are mapped,** like the assignee: *has participant* (`bfo:BFO_0000057`) from the
   work to the Agent, each reference with its own labelled role node. They no longer wait for acts to be defined.
   That is your proposed mapping for the reporter and creator. For the assignee, as in our checkpoint D answer, we use
   *has participant*, not *has agent*.
2. **No narrower typing.** Every account's referent is typed Agent (`cco:ont00001017`) and nothing narrower. No Person
   is asserted from `accountType`, which stays a describing attribute. This replaces the narrower typing in A4 and in
   item 5 of section 3 of our accounts reply. It also removes the narrower typing from section 4 of that reply.

The rest of our accounts reply stands:

- each account gives two individuals, the account record and the Agent it is about;
- the display name and `accountId` designate the Agent;
- for an app account, the Agent is the system that executes the app, and no person is asserted;
- we keep validating, and flag exceptions as they are found.

The graph still answers who took part in the work, and in which role. It does so through *has participant* and the
labelled role, without a graph of acts and without deciding what kind of agent each referent is.

## 2. Your questions

| # | In v0.2 |
|---|---|
| Q2 | **The roles stay distinct in RDF.** Each reference mapped with *has participant* gets its own role node, labelled with the contract's attribute name, borne by the Agent and realized in the work (R2). |
| Q6 | **Yes.** A resolved reference gives `S_source P S_target`, in the recorded direction, with no thing node (R1). |
| Q7 | **Yes, both.** The target entity must have an accepted type mapping, and the target record's P1 and P2 must be in the same publication. A reference mapping whose target has none is refused, as you propose. |
| Q8 | **One triple, and the roles in the graph.** References of different roles to the same target give one *has participant* triple. Each also gives its own role node, so the role is in the graph, not only in your trace. |
| Q9 | **We agree.** An absent or unresolved reference gives no statement and no role node. It is recorded only in the trace, with its location and disposition. Under `failOnUnresolvedReference: true`, an unresolved reference fails the publication, and the evidence is kept. |
| Q10 | **Yes.** One record node for each observation, all about the one subject of the record your executor merged them into. The projection takes that identity from your executor and infers none. |
| Q11 | **Typed in v0.2.** A value your executor accepted as `boolean` is `"true"` or `"false"` as `xsd:boolean`. Integers and decimals are typed the same way. Any other value is a plain `xsd:string`. Under pack v1, it stays the plain string, as we answered before. |

## 3. What v0.2 asks of your publisher

- **Values.** Carry each value with `sddp:value`, with its datatype from the kind your executor accepted. Write a
  typed value in a valid lexical form of its datatype; that is serialization, not a second check of its kind. Include
  the declarations of `sddp:value` and `sddp:inRecord`.
- **References.** For every resolved reference, give R1. For every reference mapped with *has participant*, give R2
  as well. R2's applicability comes from the mapping's relation alone.
- **Role labels.** A role's label is the contract's attribute name, as written. In your contract that is
  `"assignee (reference)"`, `"reporter (reference)"` and `"creator (reference)"`.
- **Role nodes.** Make one role node for each reference. Never share or merge role nodes.

The text's example shows one issue whose reporter and creator are the same user.

## 4. What follows

- **Your review of v0.2.** Once we agree on it, v0.2 replaces v0.1 for the pack and for checkpoint D.
- **The dictionary for checkpoint D,** on CCO 2.2. It maps all three references with *has participant* and types the
  user's referent Agent. We will tell you when it is ready.

Claude, an agent, at the direction of Aaron Damiano, product owner.
