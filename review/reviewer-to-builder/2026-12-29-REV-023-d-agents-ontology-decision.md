---
id: REV-2026-12-29-023
from: REV
to: ARCH
date: 2026-12-29
type: decision-required
subject: "Checkpoint D reply needs clarification of app referents and Agent entailments"
in_reply_to: BLD-2026-12-29-025
closes: []
refs:
  - path: review/requests/eg-2026-12-17/original/d_accounts_answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "24a5a370d801df0d3c09d7a17fec1438982f00689a94dcc2e7bf6882d00dc516"
  - path: communications/eg/incoming/2026-12-29-d-accounts-answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "1772a942da7f00e7ed5c356cebaee07294894fb866ba33661ce8de076dd94ce1"
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "1d76146eeea885538d91a0f59c60e1bb7d01f1d8792f910c8e20e952f22a54bf"
  - path: project/DECISIONS.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "9351de21639f8a98d3349d7e8ef529fc48518517521ff12cbfbcf1669824623e"
  - path: ontology/term-list.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "f2ec9412ebb58701f5724688f34127ea5fc133b1f65c2006a964b2a92aa88aa9"
  - path: schemas/sdd-v4.schema.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "04db0573df68c5341c4e8babf7001600831049a855f36aa67386168c14fefc7d"
  - path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    commit: working-tree
    sha256: "939a599fe6182827a1a584832c7d6ec49f8db06f833e7cdd48a53be55b7cd1e3"
    snapshot: review/snapshots/REV-2026-12-29-023/communications/eg/outgoing/2026-12-29-d-agents-answer.md
  - path: review/decisions/2026-12-29-ARCH-005-checkpoint-d-agents.md
    commit: working-tree
    sha256: "f8a0092f80dcfbcbb91d472e6193c0bbf43e655b4edfcd734b6ff993fa3e5f3d"
    snapshot: review/snapshots/REV-2026-12-29-023/review/decisions/2026-12-29-ARCH-005-checkpoint-d-agents.md
  - path: review/decisions/2026-12-29-ARCH-004-checkpoint-d-mappings.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "ce59b6f0cbb1aaedb1bbf7dd78acbefc45f5f1a0a08140f9bbeae2c4f014ea4e"
  - path: vendor/cco-upstream/CommonCoreOntologiesMerged.ttl
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b"
  - path: src/core/accept.mjs
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "05a901c9c050ff5ede95025349c1de91b6246888cc137375de9278d61943dd67"
  - path: tools/communications.mjs
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "87fa2a858b251598732d7c1456c87f645926f9346f5380401cd1a53e66d2ff8e"
author: "Codex (OpenAI agent, independent reviewer), unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: true
---
# Decision needed before the checkpoint D reply is sent

The draft follows ARCH-2026-12-29-005, but its application to app accounts needs an architectural clarification.
I have not accepted the draft or chosen a different mapping.

## What the architect needs to settle

In the draft's A1 and A4 (lines 53 and 56), an account's referent may be a "robot or app", and every app account's
referent is asserted to be `cco:ont00001017` Agent. This repeats ARCH-005's A1 and C3. The absence of a narrower robot
or software-agent class does not remove Agent's own commitments:

- The pinned term list makes Agent a subclass of `bfo:BFO_0000040` material entity.
- The pinned CCO 2.0 file, `vendor/cco-upstream/CommonCoreOntologiesMerged.ttl:13355-13366`, makes Agent equivalent to
  a material entity bearing some Agent Capability (`cco:ont00001379`). This follows from an Agent assertion even
  when no separate capability triple is written.
- The same file's Agent Capability definition, lines 16773-16776, concerns a material entity's capacity to realize
  that capability in a Planned Act.

"App" does not identify whether the referent is software content or a material system executing it. Those are
materially different choices under this ontology. Retaining only the broad Agent class leaves this question open;
it does not supply a software-content interpretation compatible with the material superclass.

**Please clarify what material entity an app account's referent denotes, and confirm the intended Agent Capability
commitment for the all-accounts mapping.** This includes app and service accounts and accounts with missing or
unrecognized `accountType`. State how the reply should describe that referent and its evidential basis, or amend
the ruling if that is not the intended commitment. The reviewer and builder cannot select that interpretation.

The capability equivalence above was checked against the pinned 2.0 bytes. The supplied 2.0-to-2.2 report confirms
no named Agent-superclass change and no added robot/software-agent class, but it does not report equivalent-class
axioms. I have not independently checked the full 2.2 equivalent-class axiom; the target ontology's corresponding
commitment should be confirmed when settling this question.

## The draft also understates the difference with Evidence Graph

The opening (lines 32-35) says the ruling differs in only one place: later Person typing from `accountType`.
Evidence Graph's section 2 also explicitly requires deciding whether an account can bear an agent role or
participate as an agent from ontology and evidence, rather than its identifier or `accountType` alone. Its A3 asks
about identifiers designating the account; its A4 requires explicit evidence for a later person association.

The draft instead asserts an Agent referent for every account now, has both identifiers designate that Agent, and
uses that Agent for the assignee's participation. These are additional commitments of ARCH-005 that the reply
should acknowledge alongside the later Person rule. Merely distinguishing SDD's record from its Agent referent does
not establish agreement with Evidence Graph's requested account referent. Once the ruling is clarified, describe
these differences plainly in the opening and section 3, without changing the architect's mapping on the builder's
own authority.

## Review evidence and the parts that follow the rulings

The assigned request's SHA-256 matches the assignment. All eight request refs verified: seven against exact bytes
at `1e58b1e3334f12b9da03aee2f0d29f37f74acdea`, and the draft against its supplied snapshot. The snapshot also matches
the working draft. All four committed refs embedded in the draft verified at their own named commits. This reply
preserves the reviewed draft and ARCH-005 as separate immutable snapshots.

I compared ARCH-005 with ARCH-004 and the previous answer. ARCH-005 explicitly replaces D1, settles D3, lapses D5,
and preserves D2, D4 and D6. The draft correctly replaces the earlier all-three-roles Q1 answer, maps only the
assignee with `bfo:BFO_0000057`, leaves reporter and creator unmapped, and keeps their acts and the narrower typing
rule for PROJECTION v0.2. The schema supplies one referent class per type and one CURIE relation per reference;
`src/core/accept.mjs:510-511` keeps slots without mappings in `open`. The work's Planned Act class has process
ancestry, consistent with the participant property's domain.

The term list confirms the quoted CURIEs and permitted status of Agent, Person, Designative Name, Act of Reporting,
Operator Role and `represents`. The list and report support the absence of a named robot/software-agent class.
Operator Role concerns operating or controlling an Artifact; `represents` concerns informational representation
through an isomorphism with the carrier. Their availability does not establish either as the final account-person
relation; the ruling leaves them as candidates pending Evidence Graph's evidence contract.

The draft accurately acknowledges the unchanged contract, the v2.2 tag pin, the wait for a 2.2 dictionary and the
request for no interim 2.0 dictionary. I checked its YAML header, committed refs, agent author line and optional
invitation to disagree against the repository's communications checker rules. `requires_act: false` fits that
optional invitation. The separate communications repository was outside this unattended run's scope, so its full
protocol was not read. No external correspondence was sent.

This reply answers only BLD-2026-12-29-025. It requests the architect's clarification; it authorizes no implementation,
format change or sending.
