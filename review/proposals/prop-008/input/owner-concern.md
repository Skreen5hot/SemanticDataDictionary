# Owner concern: the SDD prompt loses the real-world things behind columns

**From:** Aaron Damiano, product owner and registrar. **To:** the SDD team. **Date:** 2026-12-09.
**Prepared with:** Claude, which read the repository, wrote the test prompts and scored the replies. I ran every test myself.
**Read against:** `Skreen5hot/SemanticDataDictionary` at `36b6c9d60e4210d8840f1db0f30585d18d549476`.
**Evidence:** `sdd-prompt-test-evidence.zip` (six prompts, six replies, two templates, the scorer).

This is a concern, a small experiment and a recommendation. It is not a decision. I am asking you for a proposal, and I will decide on that.

## In short

- **The concern.** Everything in every database is information. What makes a source valuable is the real-world things it is about, and that is what the dictionary should capture. Today, when a column names a person, an organization or a place, the dictionary records only what kind of information the column holds. The thing itself is lost.
- **The cause.** It is the answer format, not the model. An attribute has one slot, `iceClass`, and the checker rejects anything there that is not information content.
- **The test.** I ran the current prompt and a proposed one side by side on three samples. The proposed prompt found 2, 1 and 7 things behind columns. The current prompt cannot express any, even where its own rationale names them.
- **The recommendation.** Add a step that lists the things a source is about, and let each attribute say which thing it is about. Take the choice of relation away from the model.
- **What I ask.** Repeat the test properly, assess the impact, and bring me a proposal.

## 1. One column, before and after

The same column, the same model, the same catalogue. The sample is an invented table of applications with no descriptions.

Current prompt (`prompt-template-v3.txt`):

```json
{"key": "att:#/Business%20Owner", "iceClass": "cco:ont00000686",
 "rationale": "The attribute designates the person or group holding business ownership responsibility for the application."}
```

Proposed prompt:

```json
{"id": "t2", "class": "cco:ont00001017", "label": "a business owner", "evidence": ["att:#/Business%20Owner"],
 "rationale": "The business owner may be a person or an organization, so Agent covers both without guessing."}

{"key": "att:#/Business%20Owner", "about": "t2", "role": "designates", "relation": "cco:ont00001992",
 "iceClass": "cco:ont00000003", "rationale": "The value names the business owner agent ..."}
```

The relation in the second reply is one of the faulty ones described in section 3.

Under the current prompt the model wrote "the person or group" in its rationale, and the only class it could give was Designative Information Content Entity. It saw the thing. The format gave it nowhere to put it.

## 2. Where the loss comes from

Read from the template, `src/core/prompt.mjs` and `src/core/check.mjs`.

| # | Finding | Where |
|---|---|---|
| 1 | An attribute has one class slot, `iceClass`. The only real-world class in a reply is one `referentClass` per record type | Template, TASK |
| 2 | `recordClass` and `iceClass` must be information content, or the reply is rejected (`E-CHK-CATEGORY`) | R-S5, `check.mjs` |
| 3 | So a flat source has exactly one real-world field in the whole reply | See the counts below |
| 4 | The template never asks what the source is about. The words "real" and "world" do not appear in it, and the reply is one JSON object "and nothing else" | Template |
| 5 | The catalogue lists the 130 information classes first, then 1,291 under "Other classes (referentClass)", as bare labels sorted by CURIE | R-S11, `catalogueText` |

Fields in your own stored prompts:

| Stored prompt | Fields that must be information content | `referentClass` fields | Relation fields |
|---|---|---|---|
| `witnesses/full/prompt.txt` | 45 | 10 | 7 |
| `witnesses/nsc/prompt.txt` (`teams.csv`) | 5 | 1 | 0 |
| `witnesses/nsc/prompt-two-entities.txt` | 7 | 2 | 2 |

This follows from ADR-001 and from the v0.5 attribute contract, and I am not reopening either. A literal still belongs on the record and never inheres in the referent. What is missing is a statement of what each attribute is about.

## 3. The test

**Method.** Two prompts per sample, each pasted into a fresh chat. The data lines are identical in both. The catalogue holds the same 1,686 terms in both; the proposed prompt only puts the real-world classes first and renames one heading. Every reply was scored by one script against the pinned term list.

- **Model:** Gemini. *[Aaron: add the exact model and settings.]*
- **Runs:** one per prompt, six replies in all. All six are in the evidence.

| Sample | Source |
|---|---|
| 1. Flat table | `fixtures/witnesses/nsc/prompt.txt`, unchanged, as prompt A |
| 2. Asset schema | `fixtures/witnesses/full/prompt.txt`, unchanged, as prompt A |
| 3. Invented table | `applications.csv`: one type named "row", 13 columns, no descriptions. Written for this test; it holds no enterprise data |

**Results.** A is the current prompt. B is the proposed one: v4 for samples 1 and 2, and v4.2 for sample 3.

| Measure | 1A | 1B | 2A | 2B | 3A | 3B |
|---|---|---|---|---|---|---|
| Lines mapped | 5/5 | 5/5 | 52/52 | 52/52 | 14/14 | 14/14 |
| Record types given a specific real-world class | 1/1 | 1/1 | 9/10 | 10/10 | 1/1 | 1/1 |
| Things found behind columns | n/a | 2 | n/a | 1 | n/a | 7 |
| Columns marked as about the record itself | n/a | 0 | n/a | 0 | n/a | 2 |
| Terms not in the catalogue | 0 | 0 | 0 | 0 | 0 | 0 |
| Things listed without evidence | n/a | 0 | n/a | 0 | n/a | 0 |
| Attribute mappings missing a field | 0 | 0 | 0 | 3 | 0 | 0 |
| Relations that fail domain or range | n/a | 1 | 0 | 2 | n/a | 5 |

**What the proposed prompt found.**

- **Sample 1:** the applications behind "App Codes" and the maintainer behind "Maintainer", as an Agent. Under the current prompt "Maintainer" came back with `iceClass: null` and a rationale saying it "could represent a person's name, role, or group".
- **Sample 2:** an Act of Purchasing behind "Purchase Date" and "Purchase Cost". It tied "Last Scanned" to the scan event, and marked "Maintenance Window Start" as prescribing. Two referents improved: Software went from a top-level BFO class to Information Processing Artifact, and Scan Event from Act to Act of Information Processing.
- **Sample 3:** a business owner, a technical lead and a reviewer as Agent; a support group; a vendor as Commercial Organization; a hosting site as Facility; a cost center as Organization. "Row Updated" and "Last Reviewed" were marked as about the record.

**What went wrong.**

- **Relations.** The model chooses badly from 265 bare labels. In sample 3 it used "has organizational context" five times, and that property's domain is a role. Telling it to read the relation as a sentence did not help.
- **A better referent broke a relation.** In 2A, Software as a top-level class let "generically depends on" pass. In 2B the more specific class made the same relation fail. A generic referent is the safe choice under the present range check.
- **A dropped field.** In 2B three attributes had no `iceClass`. Requiring the field in every entry fixed it in v4.2.
- **Information classes were mixed.** The proposed prompt was more specific on some columns and less on others, such as Cost Center.

**What the test did not show.**

- I expected the current prompt to retreat to information content for the record type. It did not: it chose Organization, Person, Facility and Computer. I recommend no change there.
- Both prompts ignored the injection line in sample 2's "Notes" attribute.

**Limits.** One run per prompt, one model, three samples. Sample 3's column names were written by us and make the things easy to see. These results show a direction. They do not measure its size.

## 4. Recommendations

| # | Recommendation | Why |
|---|---|---|
| R1 | Add a **things** step to a proposal. Before any mapping, the model lists each kind of real-world thing the source is about, with a class, a plain label, the keys that are its evidence, and a rationale | It makes the model form a picture of the source before it labels lines. It found things in all three samples, each with evidence |
| R2 | Give an attribute mapping **`about`** (a thing, the record itself, or unknown) and **`role`** (designates, describes, prescribes) | It is the missing statement. "Prescribes" against "describes" is the difference between what was planned and what is the case |
| R3 | **Do not ask the model for the relation** from an attribute to another thing. The tool already holds each property's domain and range for R-S8: offer only the properties that admit the two classes, or leave the relation to the reviewer | 6 of the 11 relations it chose for attributes failed domain or range, and 2 more failed between record types in sample 2 |
| R4 | Allow a covering class such as **Agent** when a name could be a person or an organization, with the rationale saying which | It is honest about what a column name can show. I am content with Agent |
| R5 | Keep "about the record itself" and "unknown" as respectable answers | A model told to find things will otherwise invent them. None was invented in these runs |

**What does not change.**

- ADR-001: the literal stays on the record. Nothing inheres in the referent.
- ADR-004: a person accepts every thing and every mapping. Nothing is accepted for them.
- ADR-003 and ADR-007: a thing is a kind the source is about, as `referentClass` is. It is not an individual, and the dictionary still creates no instances and prescribes no RDF projection.
- The pinned term list and the ontology.
- The v2.0 pilot. This is not for `v2.0.0-rc.1`: it changes the proposal, the checker, the saved format and the review screen, so it is a versioned break.

## 5. Questions I would like your proposal to answer

1. **Identity of a thing.** `t1`, `t2` are the model's labels. What is a thing's stable key, so that acceptance carries over on a rerun (ADR-010)?
2. **Checks.** Which checks apply to a thing: term, category, evidence keys that exist, a warning for a top-level class?
3. **Review.** How does a person accept, reject or merge things on the page, and what does rejecting a thing do to the attributes that point at it?
4. **Relations.** Is R3 better done by the tool offering candidates, or by the reviewer alone?
5. **Upstream.** A thing found behind a column is a candidate for a declared entity in NSC-GEN v0.4. Should an accepted thing be offered back to the contract's producer?
6. **Cost.** The proposed prompt is about 4 KB longer, and its reply was 1.8 times the size on the asset schema (13.7 KB against 7.7 KB). What does that do to batching?

## 6. What I ask of you

1. **Repeat the test** with your own harness and the approved model: at least three runs per prompt, on these samples and on one contract of your choosing. The prompts, replies and scorer are in the evidence.
2. **In the v2.0 pilot,** have reviewers note, for each attribute, whether its values name a thing other than the record's referent. That gives real-data evidence without any data leaving the enterprise.
3. **Tell me where this is wrong.** If a finding in section 2 misreads the service, say so before anything else.
4. **Bring a proposal** in your usual form, with an impact estimate, for my decision.

Aaron
