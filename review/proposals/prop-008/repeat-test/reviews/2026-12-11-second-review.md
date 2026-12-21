# prop-008 repeat test: second review of the answer keys

**Reviewer:** Claude, at the registrar's request. **Date:** 2026-12-11.
**Read against:** `Skreen5hot/SemanticDataDictionary`, branch `prop-008`, at `90eb5fc`. The four files I was sent are byte-identical to `review/proposals/prop-008/repeat-test/keys/s1.json` to `s4.json` on that branch.
**Checked with:** the branch's own `ontology/term-list.json`, the arm A prompts for each sample, and the key-matching rules in `score.mjs`.

## Verdict

The keys are sound to score with. I found no wrong class, no missing line and no broken reference. There is one internal inconsistency I would fix (K1), and four points that are the registrar's to rule on (K2 to K5). The rest are minor.

## 1. How independent this review is

This matters more than usual, so it comes first.

| Sample | My exposure | Standing |
|---|---|---|
| s1, s2 | I saw the owner's Gemini replies 1A, 1B, 2A and 2B and scored them | Not blind |
| s3 | As above for 3A and 3B, and I wrote the sample's column names | Not blind, and I am its author |
| s4 | I have seen no reply | Blind |
| All | I have not opened `RESULTS.md` or anything in `repeat-test/replies/` | Blind to the 39 runs |

The mechanical checks in section 2 do not depend on blindness. The judgement points in section 3 do. For s1 to s3, treat my judgements as a non-isolated second opinion. If the method needs an isolated rater for those three, it has to be an agent that has seen no reply and did not write the prompts.

## 2. What I checked and found correct

| Check | Result |
|---|---|
| Every record type and attribute line in the sample appears in the key exactly once | Correct in all four: 1 + 4, 10 + 35, 1 + 13, 1 + 7 |
| Counts stated in the request | Correct: 3, 17, 10 and 3 things; eight `open` attributes, six in s2 and two in s3 |
| Every accepted class is in the term list, permitted, and a class | Correct: all 51 entries, 19 distinct classes |
| Every evidence key exists in the sample | Correct |
| `about: other` always names a thing that exists, and that attribute is in the thing's evidence | Correct |
| Every required thing is reached by a record type or an attribute | Correct |
| The registrar's two rulings are applied as described | Correct: s1 k2 and s3 k1 accept Information Processing Artifact and Directive Information Content Entity; s2 k9 accepts only the second |
| The only change to the keys since the blind version (`a8294fc`) | Those two added classes, and reformatting. Nothing else |

**Claims in the notes, tested against the term list.** The scorer accepts a class or anything under it, so each of these holds:

| Note says | Term list |
|---|---|
| Organization and Group of Persons descend from Group of Agents | True for both |
| Neither Person nor Group of Agents is asserted under Agent | True. Organization is not under Agent either |
| The term list has no Software class and no portable-computer class | True |
| Digital Storage Device is the precise class for a drive | It exists and is under the accepted Information Medium Artifact |
| Act of Employment is the precise class | It exists (`cco:ont00001226`) and is under the accepted Act of Association |
| Act of Maintenance is the precise class | It exists (`cco:ont00000950`) and is under the accepted Act of Artifact Processing |
| Equipment Mount is the precise class for a rack | It exists and is under the accepted Material Artifact |
| A country as Domain of a Country | It is under the accepted Geospatial Region |

## 3. Findings

| # | Weight | Where | Finding | Recommendation |
|---|---|---|---|---|
| **K1** | Fix | s3, Cost Center | The thing k8 is optional because "reviewers may also see it as a mere code". Yet the attribute is scored as `other`, about k8. A reply that reads the cost center as a code of the application is not penalised on the thing and is marked wrong on the attribute. It is the only scored attribute in the four keys that points at an optional thing | Make the attribute `open`, or make k8 required. `open` fits the note |
| **K2** | Registrar | s2 k9, Software | The two rulings differ: an application in s1 and s3 may be an Information Processing Artifact, and installed software in s2 may not. That is defensible, since an installation is not a system. But the s2 key does not record the ruling or the reason, so the difference reads as an oversight. It also means a reply is scored right only when the record's referent is information, which the released checker flags with `W-CHK-ICE-REFERENT` | Add the ruling and its reason to k9's note. Confirm the asymmetry is intended |
| **K3** | Registrar | s2, Last Scanned | Scored as `other`, about the scan run. The description is "when discovery last saw the installation". That has the same three readings the s3 key gives for "Last Reviewed", which is `open`: a fact about the installation, about the scan act, or about the freshness of the row | Make it `open`, for consistency with s3 |
| **K4** | Registrar | s1 k1, s2 k1, s3 k4, s3 k8 | Group-like things accept only Group of Agents. Because the term list does not place Group of Agents under Agent, a reply that classes a team or a support group as Agent is scored wrong. For person-or-group things the keys do accept Agent, and the owner has said Agent is acceptable where a name could be either | Decide whether Agent is acceptable for a thing the key itself calls a group. I would leave these as they are: "Support Group" and "team" do say which kind |
| **K5** | Registrar | Order of events | The README says the registrar approves the keys before any reply is scored. The keys last changed at 03:35 on 2026-12-11 and the runs and scores were committed at 03:51. The record does not say whether the two rulings were made before the scores were seen | State the order in `RESULTS.md`. Any change adopted from this review comes after scoring: rerun the scorer and report both sets of numbers |
| K6 | Minor | s2, Person/Active | Scored `owner`, while "Start Date" is `open` because it may be about the act of employment. "Active" has the same ambiguity, and it is listed as evidence for that act | Make it `open`, or say in the note why it differs |
| K7 | Minor | s4, reporter/active | Scored as about the reporter. Whether an account is active is arguably a fact about the account. The key's stance that the account stands for the person covers it | Leave it. Say so in the note |
| K8 | Note | s4 k2 and k3; s3 k2, k3, k7 | The assignee and the reporter are one kind of thing in two roles, and the README's own reason for s4 is that the producer lifts them out as one User. The scorer handles this well: a reply with one thing for both, and a reply with two, both score in full. I traced the matching rule to confirm it | Say in the key that one thing may satisfy both. Do not compare raw counts of things between replies |
| K9 | Note | What "required things found" measures | In s2, 10 of the 11 required things are the record types' own referents. Only one, the country, sits behind a column. The owner's concern is the things behind columns: 2 in s1, 1 in s2, 6 in s3 and 2 in s4 | Report required things behind columns as its own line, apart from record-type referents |
| K10 | Note | Acts | Breadth is uneven. The scan run accepts Act; the go-live and review acts accept Planned Act; the purchase accepts only Act of Purchasing. A reply that calls a go-live an "Act" then shows as a thing the key does not list. All of these are optional and are not counted as wrong | No change needed. Keep it in mind when reading "things not in the key" |

## 4. What I did not review

- The 39 replies and their scores.
- The scorer as a whole. I read the part that applies the keys (`score.mjs`, lines 136 to 180) and nothing else.
- The prompts for arms B, C and D.
- Whether each `required` flag in s1 to s3 is right. I have a view, but I formed it after seeing replies, so I have left those flags alone apart from K1.
