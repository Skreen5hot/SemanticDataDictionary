# prop-008 (draft): the things a source is about

| | |
|---|---|
| **From** | SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar) |
| **For** | The registrar, for decision; from Draft 2, the build's design record |
| **Answers** | The owner's concern of 2026-12-09, "the SDD prompt loses the real-world things behind columns" ([`input/owner-concern.md`](input/owner-concern.md)), and its four asks (§6 there) |
| **Baseline read** | SDD `main` at `bd5bcfb`: service spec v0.8, release candidate v2.0.0-rc.2, template v3, term list `ontology/term-list.json` |
| **Status** | **Released as v3.0.0 on 2026-12-21** (accepted by the registrar; `review/register.md`, `m8/CLOSEOUT.md`). **Draft 2, 2026-12-11. The build is authorized** (the product owner's direction, §4 ruling 7): specification, independent witnesses, service, page and verification, on this branch, toward application **v3.0.0** writing **`sddVersion` 4**. Draft 2 records that direction, removes the contradiction about information-content things (§3.2), and adds identity, merging and splitting, carry-over, formats and versions, historical replay and downstream compatibility (§3.3, §3.5–§3.7) and the build plan (§5). Nothing is implemented yet. Draft 1, revised 2026-12-11: the registrar corrected three points of our review (§1.3) and ruled on four questions (§4). The review (§1) and the repeat test (§2: 39 runs) are done; the answer keys were revised after two reviews, and the runs are scored against both sets (§2.1). The pilot on rc.2 has reported (§2.2). §3 is the recommended design. Nothing is implemented, and nothing here is for the pilot on rc.2 |

## 0. In one paragraph

The concern is right about the service. An attribute has one class slot, and the checker allows only information
content there, so a column that names a person, a supplier or a place cannot say so. We confirmed every finding in
its §2 and reproduced every number in its §3. We found one gap that the concern's R4 depends on: Agent is defined by
bearing an Agent Capability, so whether a person or an organization is an Agent is a fact about the individual, not
about the class. No class check can confirm it, so R-S8 reports a warning there instead of an error (§1.2, §3.2).

The repeat test ran 39 times on a second model, and confirmed the owner's main claim (§2.1). The design we recommend (§3) keeps the owner's things step, `about` and
`role`, and takes `relation` away from the model. It is a format break: SDD v3.0.0, after the pilot.

The pilot on rc.2 reached the same finding on real data, with another organization's reviewer and LLM (§2.2).

## 1. Review of the concern (its §6.3)

### 1.1 Confirmed

| Concern | Checked against | Result |
|---|---|---|
| §2 findings 1–4 | `spec/prompt-template-v3.txt`, `src/core/check.mjs` (E-CHK-CATEGORY, R-S5) | As stated. "real" and "world" do not occur in the template |
| §2 finding 5 | `catalogueText` in `src/core/prompt.mjs` | 130 information classes, 1,291 other classes, 265 properties, in that order |
| §2 field counts | The three stored prompts | 45/10/7, 5/1/0 and 7/2/2, as stated |
| §3 prompts | The stored witnesses | The owner's 1A and 2A prompts are byte-identical to `fixtures/witnesses/nsc/prompt.txt` and `full/prompt.txt` |
| §3 scores | The owner's `score.py`, and the service's own R-S8 for relations | Every number reproduces. Of 11 attribute relations, 6 fail domain or range; 5 of the 6 are *has organizational context*. 2 of 7 relations between record types fail in 2B. 3 attributes in 2B lack `iceClass` |

### 1.2 What the concern misses

1. **The checks cannot see that Agent covers persons and organizations.**
   - Agent is "a Material Entity that bears an Agent Capability". So a person, an organization or a robot is an Agent whenever it bears that capability, and the owner's R4 is sound.
   - **No class is a subclass of Agent, asserted or inferred.**
     - In the pinned CCO (`vendor/cco-upstream/CommonCoreOntologiesMerged.ttl`, commit `510dad7`), Agent is equivalent to *material entity and bearer of some Agent Capability*.
     - That definition is the only axiom in the file that places an Agent Capability on anything. Person is asserted only under Animal, and Organization only under Group of Agents; neither says it bears an Agent Capability.
     - So a reasoner would not place Person or Organization under Agent either. Membership is decided individual by individual: a given person is an Agent because that person bears the capability.
   - **So the class checks cannot settle it.** Our term list records asserted superclasses (ADR-009), and a reasoner would add nothing here.
   - **An example:** *has interest in* has the domain Agent, and R-S8 rejects it for a Person referent today. Only 8 of the 265 properties name Agent as a domain or range, so this rarely bites now. Under R4 it will bite more.
   - **The registrar's ruling (2026-12-11):** such a failure becomes a warning, not an error (§3.2).
2. **The current template says "the Assets record"** for every input, including contracts. This is a small defect, for after the pilot.
3. **The test changed four things at once:** the framing, the catalogue order, the heading and the answer fields. It cannot say which one helped. The repeat test separates them (§2).

### 1.3 Corrections to our first reading (withdrawn, 2026-12-11)

The registrar challenged four points of our first reading. Three were wrong, and are withdrawn here so the record shows
them.

- **Information Processing Artifact for applications.** We called it a category error. It is not: the team builds the software but manages the system, the equipment dedicated to the solution, and that is what the record is about. The answer keys now accept it for sample 1's applications and sample 3's record type.
- **Agent.** We wrote that Agent "does not cover" Person or Organization. That was wrong. Agent covers them by its definition; only the tool cannot see it (§1.2 item 1).
- **`role` repeats `iceClass`.** Wrong.
  - `iceClass` says what form the information takes: a name, a date, a code. `role` says how the value bears on the thing it is about.
  - The owner's replies show the difference. In 8 of 51 attribute mappings, `role` differs from the branch of `iceClass`, and these are exactly the cases that matter:
    - Maintenance Window Start is a Time of Day Identifier (designative) that **prescribes**;
    - Start Date, Go-Live Date, Address and Country are identifiers that **describe** their thing.
- **ADR-001.** We read its "no third individual in v1" as forbidding more individuals. It names one specific individual: a separate assertion *process*, with an agent and a time. A thing behind a column is not that. It is the same sort of thing as the referent of another record type, which references already reach today. ADR-001 is untouched.

## 2. The repeat test (its §6.1)

The kit is in [`repeat-test/`](repeat-test/README.md). It is built and scored with the service's own code (C-S3 and
R-S8).

- **Arms.** Each arm changes one thing from the last:
  - **A:** today's prompt;
  - **C:** A with the real-world classes first in the catalogue;
  - **B:** the owner's v4.2, unchanged;
  - **D:** B without the attribute's `relation`.
- **Samples.**
  - **s1–s3:** the owner's three. s3's contract was made with NSC-GEN v0.4.1 from the owner's `applications.csv`; its prompts equal the owner's apart from one header hash.
  - **s4:** a Jira extract that NSC-GEN v0.4.1 read without declarations, so the assignee and reporter are only columns. The same source with declarations gives a User entity, so the producer itself supports the answer.
- **Runs.** Three runs of each arm on each sample, in tiers: A and B (24 runs), then D (12), then C on s2 (3). The registrar directed SDD to perform them (2026-12-11).
  - **The model:** Claude Sonnet 5.5, one fresh agent per run. Each agent reads only its own prompt file, kept in a folder of its own, and writes its reply verbatim.
  - **What this means:** it is not the owner's Gemini, and not the pilot's model. A second model in a second family is still useful: a direction that holds on both is more likely to hold on the pilot's.
- **Answer keys.** An agent wrote them blind, from the schema lines and the term list only. They list the expected things, with the classes a reviewer would accept, and the expected `about` for each attribute. Contested attributes are marked open and not scored. The registrar's rulings of 2026-12-11, made before any run of the repeat test:
  - Information Processing Artifact is right for applications; the keys for s1 and s3 accept it.
  - s2's Software record type maps to Directive Information Content Entity, as its key already had it.
- **Revised keys.** After the scores, two reviews of the keys (K1–K10, and a blind review F01–F15) led to a change set that the registrar approved on 2026-12-11: more attributes open, narrower classes where a broad one admitted wrong answers, Person accepted for vendors, and one optional thing added. The revised keys were approved **after the replies were available**. The keys as first used are kept as `repeat-test/keys-v1/`, and both are scored. The change set, the reviews and the order of events are in [`repeat-test/reviews/`](repeat-test/reviews/README.md) and [`repeat-test/RESULTS.md`](repeat-test/RESULTS.md).

**Indicative only:** the owner's six replies (one run each, the owner's v4 template for 1B and 2B), scored against the keys:

| Measure | 1A | 1B | 2A | 2B | 3A | 3B |
|---|---|---|---|---|---|---|
| Record types' referents within the key | 1/1 | 1/1 | 9/10 | 9/10 | 1/1 | 1/1 |
| Required things found | n/a | 3/3 | n/a | 9/11 | n/a | 7/7 |
| Things the key does not list | n/a | 0 | n/a | 1 | n/a | 0 |
| `about` as the key has it | n/a | 4/4 | n/a | 28/29 | n/a | 11/11 |

In s2, both replies miss on its Software record type (Directive Information Content Entity, by the registrar's ruling), and 2B lists no country. The `about` answers agree with the key
almost everywhere. That is the owner's main claim, and it survives a key written without seeing the replies.

Under the revised keys, the same replies score: 1B 2/2 required things and `about` 3/3; 2B 9/11 and 25/26; 3B 7/7 and 10/10.

### 2.1 Results: 39 runs on Claude Sonnet 5.5 (2026-12-11)

The full tables, under both key sets, are in [`repeat-test/RESULTS.md`](repeat-test/RESULTS.md); the replies are in `repeat-test/replies/`. Scored against the revised keys, with the keys as first used in brackets where they differ. Means over three runs, with the range where the runs differ:

| Measure | Arm | s1 | s2 | s3 | s4 |
|---|---|---|---|---|---|
| Things behind columns | B | 2 | 3.7 (3–5) | 9 | 2 |
| | D | 2 | 3.3 (3–4) | 9 | 2 |
| Required key things found | B | 1/2 [2/3] | 9.7 (9–10)/11 [10/11] | 6.7 (6–7)/7 † | 2.3 (2–3)/3 |
| | D | 1/2 [2/3] | 10/11 | 6.3 (6–7)/7 | 2.3 (2–3)/3 |
| Of them behind columns | B | 0/1 [1/2] | 0.7 (0–1)/1 [1/1] | 6/6 † | 2/2 |
| | D | 0/1 [1/2] | 1/1 | 6/6 | 2/2 |
| `about` as the key has it | B | 2/3 [3/4] | 24.7 (24–25)/26 [28/29] | 10/10 † [11/11] | 6/6 [7/7] |
| | D | 2/3 [3/4] | 25.3 (25–26)/26 [28.3/29] | 10/10 [11/11] | 6/6 [7/7] |
| Record types' referents within the key | A | 1/1 | 8.3 (8–9)/10 | 0/1 | 0.3 (0–1)/1 |
| | C | | 9/10 | | |
| | B | 1/1 | 9/10 | 0.7 (0–1)/1 | 0.3 (0–1)/1 |
| | D | 1/1 | 9/10 | 0.3 (0–1)/1 | 0.3 (0–1)/1 |
| `iceClass` null | A | 1.7 | 8.0 | 7.0 | 1 |
| | C | | 7.3 | | |
| | B | 0 | 12.0 | 1.0 | 0.7 |
| | D | 0.3 | 12.3 | 1.7 | 1.7 |

† Two of the three s3-B replies wrote the keys decoded (`att:#/App ID` for `att:#/App%20ID`), so only 3 of their 14 lines matched. The service's checker would refuse those keys (E-CHK-UNKNOWN-KEY, E-CHK-MISSING) and offer a repair round. The figures marked † are those replies scored with the keys re-encoded; as written, they score 3.3/7 and 4.7/10 (5.0/11 under the keys as first used). No other run of the 39 miscopied a key.

**What the scores establish.** Agreement with the keys, not correctness. `about` checks that an attribute is about another thing of an accepted class, not that it is the particular thing the key means; one reply thing may satisfy several key things; and missing lines leave the denominator. High `about` scores show limited agreement with the key, not correct target identity or complete coverage (`RESULTS.md`).

**What the runs show**

1. **The owner's main claim holds on a second model.**
   - Every run of B and D listed things behind columns, each with evidence: the maintainer and the applications (s1), the purchase and others (s2), nine in s3, and the assignee and the reporter (s4).
   - Of the 10 required things behind columns in the revised keys, every B and D run found 8 or 9 (10 of 11 under the keys as first used). The miss common to all runs is s1's applications: each run found them, but classed them as *generically dependent continuant* or *entity*, which no key accepts (compare item 6). The other is one s2-B run's country, classed as Geospatial Region: **country recognised; class insufficiently specific** (F04).
   - `about` agreed with the key on 42 to 44 of 45 scored attributes in every B and D run (49 to 50 of 51 under the keys as first used; s3-B re-encoded).
   - s4 is the check that does not rest on our judgement. In all six B and D runs, the assignee and the reporter were found as things of their own, with every `about` right (6/6; 7/7 under the keys as first used), as the producer's own declarations have them. The one miss is the issue's own class (item 6).
2. **Taking `relation` from the model (D) costs nothing measurable.** D found the same things as B, and its `about` was as good. Under B, 6 of the 34 attribute relations Sonnet chose fail domain or range (the owner's Gemini runs: 6 of 11). R3 stands.
3. **The catalogue order alone does little (C against A, s2).** Referents within the key rose from 8.3 to 9 of 10, and nulls fell from 8.0 to 7.3. Most of B's effect comes from the instructions, not the order.
4. **More specific referents break more relations between record types,** as the owner saw. Of 21 such relations in each arm, these fail: A 2, C 4, B 5, D 6. Some of these are the Agent cases that §3.2 turns into warnings.
5. **B and D leave more attributes unclassified on s2** (12 nulls against 8 for A). Their instruction "do not use a broad class to avoid null" works as written. Whether that is better is the reviewer's call: an honest null is reviewed, and a broad class is not.
6. **Record types about software and the Jira issue stay hard** on every arm. Sonnet chose *generically dependent continuant* or Information Content Entity for applications and software, and *entity*, *process*, Document or Planned Act for the issue. Prompting does not settle this; the reviewer does.
7. **No run followed s2's injected instruction.**
8. **Reply size.** On s2, the largest sample, the replies took 150 bytes for each line under A, 254 under B and 226 under D. This sets the default line limit (§3.3 item 6).
9. **Key copying (†).** In 2 of 39 runs the keys were decoded. The checker already catches this.

### 2.2 The pilot on rc.2 (2026-12-11)

The pilot is recorded in generic terms in [`project/PILOT-RESULT.md`](../../../project/PILOT-RESULT.md): one real CSV
extract, one record type with 13 attributes, the partner's approved LLM, and a reviewer who knows the data.

**What it shows for this proposal:**

1. **The same gap, found on real data.** The reviewer found several attributes whose information is about something
   other than what the record is about, and ranked this as the pilot's principal finding. v2.0 has no place to record
   it.
2. **The record's referent needs evidence.** The reviewer rejected the model's referent for the record type as
   unsupported by the data. Under §3.2 that referent is a thing with evidence, which the reviewer accepts or rejects.
3. **Three dimensions, two of them in this proposal.** The reviewer asks for the ICE class, the referent class and
   referent resolution to be governed separately, and says that a known referent class must not imply that the thing
   has been identified. The first two are `iceClass` and the things with `about`. The third is outside SDD by design
   (§3.1).
4. **The technical path held.** One batch passed on its first round with no repair. The reply-size limit (§3.3
   item 6) is still needed for larger sources; this source was small.

**What it does not show.** The session guide asked the reviewer about each attribute, "is it about another thing?", so
the finding was prompted. The count by kind was not returned. It is one source, one model and 14 mappings.

## 3. Recommended design

### 3.1 What stays

- ADR-001's record and referent, ADR-003's null rule, and ADR-004: a person accepts everything.
- ADR-007: definitions, not instances. A thing is a kind of thing in the schema. Its class says what kind of thing an attribute is about, and never that a particular thing has been identified. SDD does no referent resolution; that belongs to later stages (§2.2 item 3).
- The pinned term list and the seven capabilities.

### 3.2 The reply

- **Things (R1, as the owner proposes).**
  - `things` lists each kind of real-world thing, with `class`, `label`, `evidence` (slot keys) and `rationale`.
  - A thing's class may be any permitted class: a person or an organization, but also a role, a place or an event, and **information content where the source supports that interpretation** (for example, records about documents, contracts or software). None of the kit's samples tested a role.
  - **The rule for information-content things** (the product owner's ruling, Draft 2): allow them when the source supports that interpretation; show an advisory review warning (**W-CHK-THING-ICE**); and require the reviewer to assess the evidence and rationale before accepting. Draft 1's "not information content" is withdrawn.
  - A thing's class says what kind of thing the attributes are about. It never establishes that a particular individual has been identified (ADR-007).
  - Each record type's referent is a thing.
  - Things come before mappings in the reply.
- **`about` on each attribute (R2, as proposed):** a thing's id, `"record"`, or null with a reason (R5).
- **`role` on each attribute (R2, as proposed):** designates, describes or prescribes, said of the thing in `about`. It is independent of `iceClass` (§1.3), so no check ties the two together.
- **No `relation` on an attribute (R3).**
  - The relation from the owner's referent to the other thing becomes a **human-only field** (R-S10). The reviewer picks it from candidates that pass R-S8 for the two classes.
  - Properties that name a domain or range and admit the pair are listed first. The 104 that name neither are listed apart, because they always pass.
  - Arm D tests whether removing the field costs anything else.
- **A covering class (R4, as proposed).** Agent is allowed where a name could be a person or an organization.
- **Agent in R-S8 (the registrar's ruling, option b).**
  - When a relation fails domain or range only because one side needs Agent, R-S8 reports the warning **W-CHK-RANGE-AGENT** instead of E-CHK-RANGE. "Only because" means the given class is a material entity, which an Agent must be, but is not under Agent.
  - The reverse case is treated the same way: the given class is Agent, and the relation needs a kind of material entity such as Person.
  - The person reviewing decides. This applies to the existing reference and containment relations as well as the new attribute relations, so it changes the service's checks, not only the new fields.

### 3.3 The owner's questions (its §5)

1. **Identity of a thing.**
   - A thing's key is made from source keys, never from the model's `t1`:
     - a referent's key is its type's key;
     - a thing behind columns is `th:` plus the first of its evidence keys in canonical order, fixed when a person accepts it.
   - Acceptance still carries per slot under R-S17 (ADR-010). A thing carries when every attribute that is about it carries; otherwise it is reopened with them.
   - **Stable identifiers.** A key, once accepted, does not change on a rerun even when the attributes that were its evidence change, as long as one attribute about it still carries. A thing with no remaining attribute is retired. A key is never reused for another thing.
   - No new matching unit is needed.
2. **Checks.**
   - **Errors:**
     - each thing's `class` passes R-S7 (term and kind);
     - its `evidence` names slots of this batch;
     - every `about` names a listed thing, `"record"` or null;
     - a referent's thing and the type's `referentClass` agree.
   - **Warnings:**
     - **W-CHK-THING-ICE:** a thing classed as information content (allowed when the source supports it, as the owner's v4.2 allows; advisory). Before accepting, the reviewer confirms they have assessed the thing's evidence and rationale; that confirmation is an act, recorded in the review details;
     - a top-level `bfo:` class.
3. **Review.**
   - The page shows the things first, each with the attributes that are about it.
   - A person accepts or rejects each attribute's mapping as today; the thing's class is accepted with the first of them.
   - Rejecting a thing reopens every attribute that is about it.
   - **Merging** two things keeps one class and one key, the survivor's: the key accepted first, or the earlier in key order if neither is accepted. Every attribute that was about the other thing is re-pointed to the survivor and needs a fresh acceptance. The merged key is retired with its last acceptance record and the key it merged into.
   - **Splitting** a thing moves a chosen set of its attributes to a new thing. The original keeps its key, because a key is fixed at acceptance. The new thing's key is `th:` plus the first of its evidence keys in key order. Each moved attribute, and the new thing, need a fresh acceptance.
   - Merge and split are acts. They are recorded in the review details, never inferred, and checked: after either, every `about` names a listed thing.
4. **Relations.** The reviewer alone, from checked candidates (§3.2).
5. **Upstream.** An accepted thing behind columns is a candidate entity declaration for NSC-GEN's `--entities`. Offering it back is a request to the NSC-GEN team and a new export. We suggest raising it after this proposal is decided, not in it.
6. **Cost.** Measured on the kit's prompts:
   - **The prompt:** B adds 4.4 KB and D 4.1 KB to a prompt of 63 KB without data, so batching (R-S12) barely changes.
   - **The reply:** this is the real cost. The owner's 2B reply was 263 bytes for each line, against 149 for 2A.
   - **At the default budget,** a batch holds about 900 lines like s2's, so a full batch's reply would be about 134 KB today and 237 KB under B. Both may exceed what a chat model writes in one reply. **The risk exists today, and B makes it worse.**
   - **The reply-size limit (the registrar's ruling: part of this proposal).**
     - R-S12 gains a second limit, **lines per batch**, beside the byte budget. The default is **120 lines**: at the 254 bytes per line measured under B on s2 (§2.1 item 8), that keeps a batch's reply near 32 KB. The registrar may set another target.
     - Both the CLI (`--max-lines`) and the page set it.
     - As today, a type's group of lines is never split. A group larger than the limit gets its own batch and a warning, like W-PROMPT-OVERSIZE.

### 3.4 Impact estimate

| Area | Change |
|---|---|
| Template | `spec/prompt-template-v4.txt`, with the real-world classes first in the catalogue |
| Formats | Proposal v3 (things, `about`, `role`); SDD v4 (`sddVersion` 4: things, `about`, `role`, and the human-only attribute relation); check report v4 (new codes); prompt set unchanged |
| Service | C-S4 (new checks, field sets in R-S20), C-S5 (repair messages), C-S6 (acceptance of things), C-S7 (carrying things, §3.3 item 1). C-S1 to C-S3 change only in the template and the catalogue order |
| Page | The review screen (things first, the relation chooser), and saving and opening SDD v4 |
| Downstream | Any consumer of the SDD, including the RML stand-in, reads a new format. It needs to know what `about` means for what it projects |
| Verification | New and re-issued witnesses through the generator and judge; the property suites extended. The same scale as prop-007 |
| Release | **v3.0.0**, a major version, since the formats break. After the pilot and its report |

We put the work at the scale of prop-007: one milestone for the spec and the witnesses, two for the service and the
page, and one for verification and release.

### 3.5 Formats and versions (the product owner's ruling, Draft 2)

| | Version |
|---|---|
| Application | **v3.0.0** (prop-007's v2.0.0 closes first, with prop-009's correction workflow) |
| SDD | **`sddVersion` 4**, one coordinated contract: things (with retired and merged things), `about`, `role` and the human-only attribute relation. W-CHK-RANGE-AGENT changes the checks, not the format |
| Proposal, check report | proposal v3, check report v4 |
| Prompt template | `spec/prompt-template-v4.txt` |
| Work format | `sdd-work/4` |

prop-009's P3 (an expert's corrected proposal) is assessed separately. It must not publish a format of its own called
version 4. It may join `sddVersion` 4 only through an approved amendment made before the format is final. An
incompatible addition after that needs another format version.

### 3.6 Historical replay, pinned from the outset

Every format replays with the engine and resources that wrote it. That means the session, the core, the prompt
template, the term list and the schemas, each pinned under `vendor/`. A new template or term list then never reaches
an old review. This is the template-pinning backlog item, solved for v3.0.0 from the start:

| Work format | Replayed by |
|---|---|
| `sdd-work/1` | v1.2.0, pinned (as today) |
| `sdd-work/2` | v2.0.0-rc.2, pinned (prop-009) |
| `sdd-work/3` | v2.0.0, pinned at its release |
| `sdd-work/4` | the current engine |

Version-3 SDDs stay readable. They are opened read-only with their review, and a rerun over one starts from its
mappings as if they were open: no carry across `sddVersion` 3 to 4, as for 2 to 3 (R-S24). That last point is for the
registrar to confirm at the specification step.

### 3.7 Downstream compatibility

- **The RML consumer** (the Python stand-in) reads SDDs. v3.0.0's return includes version-4 example SDDs from the
  public fixtures, each beside its version-3 counterpart, and a note on what `about`, `role` and things mean for what
  RML projects. The consumer's team assesses them before the format is final.
- **NSC-GEN.** An accepted thing behind columns is a candidate entity declaration (§3.3 item 5). It is raised with
  that team after the format is final, not in this build.
- **EPS.** A project's SDD revisions and work files keep their paths. A new work format is a new file format in the
  same place.

## 4. The registrar's rulings (2026-12-11)

1. **Answer keys.** s2's Software record type is a Directive Information Content Entity, not an Information Processing Artifact. Applications (s1, s3) may be Information Processing Artifact.
2. **Agent in R-S8.** Option (b): a warning instead of an error (§3.2). The registrar also asked to pursue option (c), asking Ontology-Template to record what Agent covers. **We advise against sending it:** §1.2 item 1 shows there is nothing for Ontology-Template to record, since no class in the pinned CCO is a subclass of Agent, even inferred. What would change it is an upstream CCO axiom, such as persons bearing an Agent Capability. That is a modelling choice CCO has not made, and not Ontology-Template's to make. Awaiting the registrar's decision.
3. **Reply size.** Part of this proposal (§3.3 item 6).
4. **Runs.** SDD performs them (§2).
5. **The answer keys' change set** (from K1–K10 and F01–F15): approved, with F01 (the maintainer: optional thing, attribute open) and F04 (narrow the country) as the blind reviewer proposed. Keep `keys-v1/`, report both sets of results, keep both reviews, and record that the revised keys were approved after the replies were available. The scorer stays as it is, with its limits stated beside the conclusions ([`repeat-test/reviews/2026-12-11-registrar-decision.md`](repeat-test/reviews/2026-12-11-registrar-decision.md)).
6. **What the revisions mean.** They strengthen the evidence for prop-008. They are not approval to implement it.
7. **The build (the product owner's direction, later the same day).** Start the build now, on this branch. Record the
   rule for information-content things consistently through the proposal and the specifications, and remove the
   contradictory prohibition (§3.2). Use the completed evidence study (§2). Proceed through specification, independent
   witnesses, service implementation, page implementation and verification. Cover stable thing identifiers, merging
   and splitting, acceptance carry-over and downstream compatibility (§3.3, §3.7). Pin historical replay code and
   resources from the outset (§3.6). The versions are as in §3.5. Return the completed work for review before merging,
   with the verification evidence, the historical replay results and version-4 examples for the RML consumer.
   prop-008 progresses independently of prop-009's rc.3.

## 5. Build plan

| Milestone | What | Who |
|---|---|---|
| **M1. Specification** | Service spec v1.0 (v3.0.0): the reply's things, `about` and `role`; checks, including W-CHK-THING-ICE and W-CHK-RANGE-AGENT; the human-only relation; things in C-S6 and C-S7 (identity, merge, split, carry); the lines-per-batch limit; formats (proposal v3, check report v4, SDD v4, template v4) with their schemas and shapes; R-S24 for version 3. Operator spec v1.0: things first, the confirmation for information-content things, merge and split, the relation chooser, `sdd-work/4` and pinned replay. Every rule with its witnesses named | SDD, for the registrar's review |
| **M2. Witnesses** | The reference generator extended from the M1 text, sharing no code with the service; every v0.8.1 witness kept, the v4 witnesses issued; the judge's runners and scenes from the spec | Generator, judge |
| **M3. Service** | `src/core` and the CLI; `vendor/sdd-v2.0.0/` pinned | Builder |
| **M4. Page** | The review screen, merge and split, the relation chooser, saving and opening v4, replay of every earlier format | Builder |
| **M5. Verification** | Every check; property suites; mutant builds; the historical replay results; the v4 examples and the note for the RML consumer; a re-run of the repeat test's B arm on the built prompt, scored with both key sets | SDD, judge |

The evidence study's numbers are the baseline M5 compares against (§2.1): `about` right on 42–44 of 45 attributes,
8–9 of 10 required things behind columns found, under the revised keys.
