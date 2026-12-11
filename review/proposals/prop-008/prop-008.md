# prop-008 (draft): the things a source is about

| | |
|---|---|
| **From** | SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar) |
| **For** | The registrar, for decision |
| **Answers** | The owner's concern of 2026-12-09, "the SDD prompt loses the real-world things behind columns" ([`input/owner-concern.md`](input/owner-concern.md)), and its four asks (§6 there) |
| **Baseline read** | SDD `main` at `bd5bcfb`: service spec v0.8, release candidate v2.0.0-rc.2, template v3, term list `ontology/term-list.json` |
| **Status** | **Draft 1, revised 2026-12-11** after the registrar corrected three points of our review (§1.3). The review (§1) and the repeat test's kit (§2) are done. **No test runs have been made yet**, so the design in §3 is a recommendation to be confirmed by them. Nothing is implemented, and nothing here is for the pilot on rc.2 |

## 0. In one paragraph

The concern is right about the service. An attribute has one class slot, and the checker allows only information
content there, so a column that names a person, a supplier or a place cannot say so. We confirmed every finding in
its §2 and reproduced every number in its §3. We found one gap in the tool that the concern's R4 depends on: Agent
covers persons, organizations and other agents by its definition, but our term list does not record that, so the
checks cannot see it (§1.2).

The repeat test is built and waits on runs (§2). The design we recommend (§3) keeps the owner's things step, `about` and
`role`, and takes `relation` away from the model. It is a format break: SDD v3.0.0, after the pilot.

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
   - Our term list records only asserted superclasses (ADR-009), and none of them leads to Agent. A reasoner would infer the membership from the definition; the checks have no reasoner. So the tool's ancestry and R-S8 do not know it.
   - **An example:** *has interest in* has the domain Agent, and R-S8 rejects it for a Person referent today. Only 8 of the 265 properties name Agent as a domain or range, so this rarely bites now. Under R4 it will bite more.
   - **The fix belongs upstream:** Ontology-Template would record the superclasses inferred from definitions such as Agent's. Until then, the checks need a stated rule (Q2).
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
- **Runs.** Three runs of each arm on each sample, in tiers: A and B (24 runs), then D (12), then C on s2 (3). They are pasted by hand into fresh chats and saved with a log.
- **Answer keys.** An agent wrote them blind, from the schema lines and the term list only. They list the expected things, with the classes a reviewer would accept, and the expected `about` for each attribute. Contested attributes are marked open and not scored. **The registrar approves them before scoring** (Q1). On 2026-12-11 the registrar ruled that Information Processing Artifact is right for applications, and the keys for s1 and s3 now accept it.

**Indicative only:** the owner's six replies (one run each, the owner's v4 template for 1B and 2B), scored against the keys:

| Measure | 1A | 1B | 2A | 2B | 3A | 3B |
|---|---|---|---|---|---|---|
| Record types' referents within the key | 1/1 | 1/1 | 9/10 | 9/10 | 1/1 | 1/1 |
| Required things found | n/a | 3/3 | n/a | 9/11 | n/a | 7/7 |
| Things the key does not list | n/a | 0 | n/a | 1 | n/a | 0 |
| `about` as the key has it | n/a | 4/4 | n/a | 28/29 | n/a | 11/11 |

In s2, both replies miss on its Software record type, whose key still accepts only Directive Information Content Entity (Q1), and 2B lists no country. The `about` answers agree with the key
almost everywhere. That is the owner's main claim, and it survives a key written without seeing the replies.

## 3. Recommended design (subject to the runs)

### 3.1 What stays

- ADR-001's record and referent, ADR-003's null rule, and ADR-004: a person accepts everything.
- ADR-007: definitions, not instances.
- The pinned term list and the seven capabilities.

### 3.2 The reply

- **Things (R1, as the owner proposes).**
  - `things` lists each kind of real-world thing, with `class`, `label`, `evidence` (slot keys) and `rationale`.
  - Each record type's referent is a thing.
  - Things come before mappings in the reply.
- **`about` on each attribute (R2, as proposed):** a thing's id, `"record"`, or null with a reason (R5).
- **`role` on each attribute (R2, as proposed):** designates, describes or prescribes, said of the thing in `about`. It is independent of `iceClass` (§1.3), so no check ties the two together.
- **No `relation` on an attribute (R3).**
  - The relation from the owner's referent to the other thing becomes a **human-only field** (R-S10). The reviewer picks it from candidates that pass R-S8 for the two classes.
  - Properties that name a domain or range and admit the pair are listed first. The 104 that name neither are listed apart, because they always pass.
  - Arm D tests whether removing the field costs anything else.
- **A covering class (R4, as proposed).** Agent is allowed where a name could be a person or an organization. Because the checks cannot yet see what Agent covers (§1.2 item 1), R-S8 can reject a correct relation between Agent and Person or Organization. The lasting fix is Ontology-Template recording inferred superclasses. That is a request to another team, so it is the registrar's call (Q2).

### 3.3 The owner's questions (its §5)

1. **Identity of a thing.**
   - A thing's key is made from source keys, never from the model's `t1`:
     - a referent's key is its type's key;
     - a thing behind columns is `th:` plus the first of its evidence keys in canonical order, fixed when a person accepts it.
   - Acceptance still carries per slot under R-S17 (ADR-010). A thing carries when every attribute that is about it carries; otherwise it is reopened with them.
   - No new matching unit is needed.
2. **Checks.**
   - **Errors:**
     - each thing's `class` passes R-S7 (term and kind);
     - its `evidence` names slots of this batch;
     - every `about` names a listed thing, `"record"` or null;
     - a referent's thing and the type's `referentClass` agree.
   - **Warnings:**
     - a thing classed as information content (allowed, as the owner's v4.2 allows it, but flagged);
     - a top-level `bfo:` class.
3. **Review.**
   - The page shows the things first, each with the attributes that are about it.
   - A person accepts or rejects each attribute's mapping as today; the thing's class is accepted with the first of them.
   - Rejecting a thing reopens every attribute that is about it.
   - Merging two things keeps one class and one key.
4. **Relations.** The reviewer alone, from checked candidates (§3.2).
5. **Upstream.** An accepted thing behind columns is a candidate entity declaration for NSC-GEN's `--entities`. Offering it back is a request to the NSC-GEN team and a new export. We suggest raising it after this proposal is decided, not in it.
6. **Cost.** Measured on the kit's prompts:
   - **The prompt:** B adds 4.4 KB and D 4.1 KB to a prompt of 63 KB without data, so batching (R-S12) barely changes.
   - **The reply:** this is the real cost. The owner's 2B reply was 263 bytes for each line, against 149 for 2A.
   - **At the default budget,** a batch holds about 900 lines like s2's, so a full batch's reply would be about 134 KB today and 237 KB under B. Both may exceed what a chat model writes in one reply. **The risk exists today, and B makes it worse.** We recommend a limit on lines per batch, set from the reply size (Q5).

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

## 4. Questions for the registrar

1. **Answer keys.** Will you approve them? One point is open: s2's Software record type (it has a version and a vendor site, and is installed on Hardware). Is its referent the program, accepted as Directive Information Content Entity, or the system, accepted as Information Processing Artifact as for applications?
2. **Agent in the checks.** Until Ontology-Template records what Agent covers, should R-S8 (a) stay as it is, (b) report a warning instead of an error when a relation fails only because of Agent, or (c) should we ask Ontology-Template now?
3. **Reply size.** Should the batch limit by reply size be part of this proposal, or a separate fix sooner, since it affects the service today?
4. **Runs.** Who pastes the 39 runs, and on which model? The owner's test used Gemini's "Auto" mode, which does not name or fix its model. We can also run the kit on a second model (Claude, through our agent tooling) for a comparison, at some cost in tokens.
