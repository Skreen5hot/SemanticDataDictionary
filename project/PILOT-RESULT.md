# SDD v2.0 pilot: result

**Session:** 2026-12-11, one sitting by [`PILOT-SESSION.md`](PILOT-SESSION.md), on the release candidate
`v2.0.0-rc.2`.
**Recorded by:** SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar), from the partner
organization's report to the registrar. Only counts, codes, hashes and times are recorded here, as that report allows.
It names no source, attribute or value.

## Outcome

The technical path worked on real data. A contract made by NSC-GEN from a real extract was admitted and ready, and the
partner's approved LLM gave a reply that passed every check on its first round, in one batch, with no repair.

The review found a semantic coverage limitation, not a defect. SDD v2.0 classifies the information in each attribute
(its ICE class) and gives one referent for each record type. It does not say which real-world thing each attribute is
about. The reviewer found several attributes whose information is about something other than what the record is
about, and ranked this as the pilot's principal finding. This is the subject of
[prop-008](../review/proposals/prop-008/) (draft), for v3.0.0.

The partner recommends continuing toward the v2.0 release, with prop-008 prioritized after it, and leaves to the
registrar whether the limitation blocks the release. A draft of the release's known limitations is in
[`KNOWN-LIMITATIONS-v2.0.md`](KNOWN-LIMITATIONS-v2.0.md).

## A. Environment

| | |
|---|---|
| Page hash matched `8f805ee9d5a8fd1c06206814f8a1908c31a41cb7c16b666c52f6e1928b56f836` | Yes |
| Browser | Edge, version not recorded |
| LLM | The partner's approved LLM |
| Known limit on reply length | Not recorded |
| Page opened and worked locally | Yes; no network needed was reported |

## B. The contract

| | |
|---|---|
| Extract type | CSV |
| Size | 13 columns, 3,840 rows |
| Contract SHA-256 | `51c8d125b1d6f6e1d155bf50f96908f5ce7a0157847d7e9c64ae69c7e24ee7cd` |
| `contractId` | `nsc:gen:3e2cda6e3653ee99` |
| `generatorVersion` | `nsc-gen/1.2.0` (NSC-GEN v0.4.1) |
| Declarations used | No |
| Shape | 1 entity, 13 attributes, 0 references |
| Readiness | Ready for execution |
| Contract findings | 1 (`NSC-A05`, advisory: provisional entity identity) |
| Flags | 4: `FL-MULTILINE` ×2 (1,647 occurrences across two attributes), `FL-NO-LABEL` ×1, and the finding above as `FL-NSC-FINDING` ×1 |

None of the flags or the finding prevented review.

## C. Prompts and replies

| | |
|---|---|
| Budget | Default |
| Batches | 1, of 65,535 bytes |
| First-round check | Passed |
| Repair rounds | 0 |
| Reply cut off | No |
| Time for the prompt and reply | 2 minutes |

## D. Review

All 14 mappings were assessed: the one record type and its 13 attributes.

| Recommendation | Count |
|---|---|
| Accept | 11 |
| Reject | 1 |
| Leave open | 2 |

These are the reviewer's recommendations from an assessment outside the page, not decisions saved in SDD. The page's
review screen (Your name, Accept, Reject, Save) was therefore not exercised.

- **Rejected (1):** the record type's proposed referent was not supported by the data.
- **Open (2):** two attributes' ICE classes need clarification.
- **Accepted (11):** most ICE classes were judged reasonable.

### About another thing?

The reviewer reports that multiple attributes are about something other than what the record is about. The count by
kind that section D of the form asks for was not returned.

The session guide asked this question for each reviewed attribute, so the finding was prompted. Ranking it as the
principal limitation was the reviewer's own judgment.

## E. The reviewer's view

- **Mostly right?** At the level of ICE classes, yes. The weakness is incomplete referent modelling, including the
  rejected record referent.
- **Would they rely on it?** Yes, as a reviewed classification of the information, but not as a complete model for
  interoperability.
- **What slowed the review?** Telling apart the classification of the information from the classification of what it
  is about. The page has no place to record the second for each attribute.

The reviewer recommends three separately governed dimensions:

1. **ICE class:** what kind of information it is.
2. **Referent class:** what kind of thing the information is about.
3. **Referent resolution:** whether a particular thing has been identified from evidence.

A known referent class must not imply that the thing has been identified.

## F. Problems and observations

| Finding | Severity | Partner's recommendation |
|---|---|---|
| Attribute-level referents not captured | Semantic coverage | Prioritize prop-008 |
| Record referent not supported by the data | Mapping quality | Reviewer rejects or corrects it |
| Two ICE classes need clarification | Not blocking | Leave open |
| `NSC-A05` provisional entity identity | Not blocking | Keep the diagnostic |
| Multi-line values | Not blocking | Keep the flags |

No failure of the page was reported.

## G. Time

The prompt and reply took 2 minutes. Preparation, contract generation, review and reporting were not measured.

## The save-and-reopen check (2026-12-11)

The first session's reviewer ran [`PILOT-RECHECK.md`](PILOT-RECHECK.md) the same day, in 20 minutes, on the same page
and contract. **Result: passed.** There were no errors.

| Field | Result |
|---|---|
| Page hash; contract hash; summary line | matched; matched; the same as the first session |
| Batches; first-round check; repair rounds | 1; validated; 0 |
| Record type | rejected |
| Attributes: accepted / rejected / left undecided | 12 / 0 / 1 |
| Saved SDD's SHA-256 | `e83763bbf5029a5239bc7b46894cbb566f6e79e626741bd9d05a9643ac149c38` |
| After reopening: accepted mappings read **Accepted by** the reviewer | all |
| After reopening: the rejected and the undecided show as undecided | yes |

A second reply from the same LLM on the same prompt also validated on the first round. SDD does not hold the saved
file; its hash is the reviewer's.

**Accepted is not the same as judged correct.** The saved SDD holds 12 acceptance decisions. The reviewer reports that
one of them was made by mistake, so at most 11 are mappings the reviewer judged correct. The persistence check
passed; the review it saved contains a decision the reviewer knows is wrong.

The reviewer's observations:

1. **Saving and reopening worked.** All 12 accepted mappings came back with the reviewer's name. This closes the
   gap the first session left.
2. **Observed usability gap: a mistaken acceptance cannot be recovered after saving.** The page saved the mistaken
   acceptance as it was told to. We confirmed in the code what the registrar also found: after reopening, an
   accepted mapping is carried from the saved SDD and shows no Accept or Reject, so the page cannot reconsider it.
   It stays in every later SDD unless the review starts again without the previous SDD, which redoes every other
   decision as well. Before saving, a decision can be switched (Accept and Reject stay on a decided item), but it
   cannot be returned to undecided.
3. **Observed usability gap: an expert cannot enter a corrected mapping.** The reviewer can accept or reject the
   LLM's proposal only. A rejected mapping stays open until a later reply proposes something acceptable.
4. **Attribute ICE classes do not say what they describe or designate.** The same finding as the first session's
   review: known limitation 1, prop-008's work.

Observations 2 and 3 are recorded as known limitations 11 to 13, by priority, and a correction-workflow proposal,
[prop-009](../review/proposals/prop-009/), goes to the registrar for a scope decision. The release waits on that
decision.

## What the pilot did not test

- Reruns (covered by the witnesses, as planned).
- RDF generation, entity resolution and graph traceability, which are outside SDD v2.0.
