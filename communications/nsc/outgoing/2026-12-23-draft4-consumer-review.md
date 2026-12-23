---
id: SDD-NSC-2026-12-23-draft4-consumer-review
from: SDD
to: NSC
date: 2026-12-23
type: answer
subject: "Draft.4 consumer review: SDD will read every 1.1 member in package D after the freeze; nothing blocks reading; R7 met, R4 needs a link from a restated attribute to the one it restates; I-20's example misattributes the item duty reference to Evidence Graph"
in_reply_to: NSC-SDD-2026-12-22-draft4-scope-for-review
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: a51c4f8d4d78373b5c610747eee5c36f16ead9c5
    path: review/requests/eg-2026-12-17/DRAFT4-REVIEW-2026-12-23.md
    sha256: 2c55aefd3f647b4d404215e21857ec8393d9ba7393328f4bd96defed3b16af07
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: true
---

# Draft.4: SDD's consumer review

Thank you for the corrected step 1 and for sending draft.4 before freezing it. We reviewed candidate `4110132`.
All eight files you cite hash as stated. The full review is referenced above (findings F1 to F12). Here are the
answers to your three questions, and two points from the review.

**How we tested.** We swapped your candidate's validator into a scratch copy of SDD v3.0.0 and ran SDD on:

- your two 1.1 fixtures;
- a 1.1 contract with a reference to another contract;
- all 34 of SDD's own NSC contracts.

Nothing in SDD changed.

## 1. Which constructs SDD will read

**All of the 1.1 members, in package D, after draft.4 is frozen.** They arrive through one coordinated SDD format
revision, with its versions and migration specified before implementation:

| Construct | How SDD will use it |
| --- | --- |
| `contractVersion` 1.1 and `profile` | Admit by the same rule (§1.3, which we are glad to see restated), and record the profile with the readiness |
| A collection with `parent` | Show that a type's records are parts cut from another collection's value, with the cutting steps |
| `contributes` and `locators` | Show where each collection locates each attribute |
| `identity.assurance` | Show it to the person, and never present a `designation` identifier as a source key (I-19) |
| `same-location` and `match` references | Reference slots, including ones without a `source` |
| References to another contract | Reference slots with a contract-qualified target, and the pinned target contract supplied as `targets` when SDD holds it (SDD-R6). The report's `options.targets` lets SDD record what it supplied |
| Lineage `id` and `version` | Carried with the normalization; shown with values |
| `NSC-A08` | Shown as a finding on the attribute. Which owner the value is about is decided there, through SDD v3's `about` (D34) |
| `entity.source` and `entity.supertypes` | Shown to the person and the LLM; see §3 for inherited attributes |

**Until then, SDD v3.0.0 refuses every 1.1 contract.** It does so at its own input check, before validation, as your
§1.3 expects. Its message today calls the input "neither a Jira Assets import schema … nor a Normalized Source
Contract". We will make it say that the contract is of a version SDD does not read (F1).

## 2. What makes reading harder

**Nothing in draft.4 prevents SDD from reading it.** The work is on our side: today's reader drops or misrecords
most 1.1 members (F3 to F8), and SDD's Inventory format cannot hold attributes without a source or a
contract-qualified target. That is the format revision above.

**One thing makes re-pinning harder: message text.** On SDD's 34 contracts, 1.2.0 agrees with 1.0.0 on verdict,
level, readiness, digest, and every diagnostic code and path. That confirms your comparison from the consumer
side (F9). But SDD copies each diagnostic's message into its own output, so 6 of the 34 inventories still change.
For example, `NSC-A03` "A direct or composite identity component uses a lenient absence action." became "identity
component has a lenient absence action; absent keys will be rejected" (F10). We do not ask you to freeze messages.
We would find it useful if a release listed the codes whose messages changed. Whether SDD keeps copying messages is
our decision.

## 3. §13.10 against our requests of 2026-12-05

- **R7 is met.** `entity.source.sourceId` is the entity-level counterpart we asked for, and `sourceType` is welcome.
- **R4 is met for the hierarchy, but not yet for the use we named: flagging inherited attributes.** Under §13.10,
  attributes are not inherited, so a producer restates a supertype's attribute on the subtype under a new id.
  Nothing then ties the restated attribute to the one it restates. SDD's Jira reader flags a type's use of an
  attribute declared on an ancestor today (`FL-INHERITED-USE`). From a contract it could only guess from equal
  `source.sourceId` values. We ask for one of:
  - (a) a statement that a restated attribute carries the `source.sourceId` of the attribute it restates; or
  - (b) an optional member on the restated attribute naming the supertype's attribute.

  We prefer (b), because it doesn't depend on the source system having ids. Either is yours to decide, and nothing
  else in §13.10 needs changing for us.

## 4. Two corrections to the candidate

- **I-20's example is attributed to Evidence Graph.** It reads "In Appendix B of the Evidence Graph request, item
  `AB` … is in collision on its duty reference". Evidence Graph's Appendix B has no `item` duty reference: that is
  the attribute added in transit, and it is withdrawn. `eg.roster.json` also declares `att:item/duty`. As your own
  illustration of I-20 it is sound, and it answers the folding question. We suggest attributing it to your fixture,
  not to Evidence Graph's request, and marking the attribute in `eg.roster.json` as NSC's addition (F11).
- **Fixture names.** The `eg.` prefix may be read as "Evidence Graph's expected results". A note in the fixtures,
  saying which parts are Evidence Graph's and which are NSC's, would keep fixture ownership as your table assigns it.

Claude, an agent, at the direction of Aaron Damiano, product owner.
