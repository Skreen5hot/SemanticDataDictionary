# The CCO 2.2 move, step 2: the specification change

2026-12-30. Written by the spec author's delegate (Claude, an agent), at the direction of the orchestrator (Claude, an
agent), who acts for Aaron Damiano, SDD's registrar, architect and product owner. **Pending the registrar's review.**
*Revised the same day* on the registrar's answers to Q-CCO-1 to Q-CCO-4 (§7): option B for Q-CCO-1, Q-CCO-2 and
Q-CCO-3, and `fixtures/witnesses/superseded/v10/` for Q-CCO-4. The specification now states each witness on those
answers; §4, §5 and §8 are updated to match, and §5a names the inputs the answers change.

Branch `cco22-spec`, from `cco-2-2-interim` at `ebdc869`. This record is for the registrar, the independent reference
generator and the independent judge. The specification text is in `spec/sdd-service.md` (v1.1, §11 *The CCO 2.2
move*, and the witnesses marked *v1.1*) and `spec/sdd-operator.md` (v1.1, §15 *The CCO 2.2 move (v1.1)*). Where this
record and the specification differ, the specification governs; tell the delegate.

## 1. What I read

- `project/CCO-2-2-MOVE.md` (the assessment), `project/DECISIONS.md` (ADR-005, ADR-008, ADR-009, ADR-013).
- `spec/sdd-service.md` and `spec/sdd-operator.md`: status rows, R-S1, R-S5, R-S7, R-S8, R-S11, R-S12, R-S17, R-S18,
  R-S20, R-S21, R-S35, R-S40 to R-S42, V-S10, E-S3, every C-S3 to C-S7 witness that names a relation, a prompt size,
  a budget or a changed label, the §11 registry, rule T, *Supersession*, *Embedded digests*, OS-1 and OS-2; in
  SDD-operator, every scene that names a full-fixture reply, the person replies, the relation chooser or
  `cco:ont00000965`, and PR-O5, RV-O1 and RV-O4.
- `spec/prompt-template-v4.txt`.
- `ontology/term-list.json` (CCO 2.2, `be994b77…`) and, for the 2.0 side, `git show 139cd81:ontology/term-list.json`
  (`a9e01756…`, Ontology-Template `7cfdfbfe…`).
- `fixtures/witnesses/{full,hostile,minimal,nsc}/` (all 264 current files), the folder list of
  `fixtures/witnesses/superseded/`, `shapes/sdd-v4.shacl.ttl` (its header and pins).
- `review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json` (its change categories, to reconcile the
  counts).

I opened nothing under `src/`, `site/`, `harness/`, `aids/`, `tools/`, the review mailbox folders, or any path named
`judge*` or `m7/ci-*`, `m8/ci-*`. I ran no tool of the repository.

## 2. How the results were computed

Every result below is the author's computation from the specification and the two term lists, with scripts written
for this task outside the repository (not committed, so that the generator and the judge derive their own):

1. **The term lists compared** field by field (label, permitted, deprecated, superclasses, BFO ancestors, domain,
   range), with named ancestry taken from each list's `superclasses`.
2. **R-S8 recomputed** for every current CheckReport (52), from its prompt's DATA lines and its paste, under both
   term lists, with R-S8's Agent rule. **Check:** on the v1.0 term list it reproduces every R-S8 finding of all 52
   reports exactly (code, key, value), and the two existing W-CHK-RANGE-AGENT messages byte for byte. On the CCO 2.2
   term list, 8 reports change on unchanged inputs (§4); with the registrar's answers, 10 (replies a and b too).
3. **R-S35 recomputed** for every current SDD witness (60) under both lists: 19 change judgment, 16 from pass to
   Agent cases only (no refusal), 3 from pass to an error (the person-tie files, §4). On the replies as restated
   under Q-CCO-3 (Organization, *has subsidiary*), those 3 also fail only by Agent cases: none is refused.
4. **The CATALOGUE rebuilt** from each list by R-S11. **Check:** the v1.0 rebuild equals `full/prompt.txt`'s CATALOGUE
   byte for byte. The CCO 2.2 CATALOGUE is 58,667 bytes (sha256 `af556dac17fcba0e712b690b430c4ac3cbd3e15b3bedff74367ae7b7320b2aa2`),
   1,839 fewer than v1.0's 60,506.
5. **R-S12's batching simulated** on the full fixture. **Check:** on v1.0 it gives W-CS3-Δ2's stated range,
   71,942 to 75,831, and W-CS3-Δ4's 10 batches and 5 warnings at 68,505.
6. **The re-issue closure**: a file changes if it holds `a9e01756…` or `7cfdfbfe…`, or the sha256 of a file that
   changes; iterated to a fixed point over the 264 files. Every one of the 230 is in the registry with a matching hash.

## 3. The new environment

- `terms_sha256` `be994b7714b3aee0c4bf5725d5a2d0afb27639f7f6d6e5f87b7de12a4b6f613a`;
  `ontologyTemplateCommit` `cb4d874a0c6bb022b076ec7f714b4ae04d01db62` (ADR-013 item 5).
- Every accepted SDD that records `a9e01756…` is superseded (ADR-005, R-S17 R2): C-S7 marks every matched item
  `changed` with FL-TERMS-CHANGED; C-S6's `--previous` merge carries no mapping and no thing (R-S40). New witness
  W-CS7-Δ28 exercises this on v1.0's `minimal/sdd.jsonld` (§11 shows why its plan is not a registered file).
- **Rule C** (§11 item 5) re-issues the term-dependent witnesses. It is rule T's method with one translation: a paste
  keeps its bytes but for `skeletonSha256`. Rule T itself is history and is not re-run.
- No format, schema, context or template changes. The prompt template's Sensor example stays: `cco:ont00000569` is
  still a permitted class of `# Things in the world`, with the same label; only its superclass changes, which the
  example does not quote.

## 4. Witnesses whose expected outcome changes

All follow from rules that do not change, applied to the CCO 2.2 term list. "Agent warning" is W-CHK-RANGE-AGENT.
The two new messages used most are, exactly (with a third, on *uses*, below the table):

- Department, *is affiliated with*: `relation cco:ont00001939 (is affiliated with) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent), nor that cco:ont00001180 (Organization) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.`
- Owner, *is used by*: `relation cco:ont00001925 (is used by) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.`

| Witness | v1.0 | v1.1 | Why |
|---|---|---|---|
| W-CS4-Δ15 (`full/check-report-valid.jsonld`) | validated; W-CHK-THING-ICE `t9` | validated; `t9`, then Agent warning on `at:Person/Department`, then on `at:Hardware/Owner` | *is affiliated with* gains Agent/Agent, *is used by* material entity/Agent |
| W-CS4-Δ5 (`full/check-report-range.jsonld`) | rejected; E-CHK-RANGE Manager; `t9` | same error; W-CS4-Δ15's three warnings | as Δ15 |
| W-CS4-Δ26 (no file) | E-CHK-REFERENT; Δ15's warning | same error; Δ15's three warnings | as Δ15 |
| W-CS4-Δ32 (`full/check-report-agent.jsonld`) | `t9`, Agent Manager | `t9`, Agent Department (range: Organization), Agent Manager | Person given as Agent passes the domain; Owner passes |
| W-CS4-Δ33 (no file; input restated, Q-CCO-1 B) | validated; `t9`, Agent Department (*receives*) | validated; `t9`, Agent Department (*uses*, `cco:ont00001813`), Agent Owner | on unchanged input *receives* gains range Act of Communication and Organization fails it; restated with *uses* (domain Agent, range material entity), Person fails the domain by an Agent case only |
| W-CS4-Δ34 (no file) | E-CHK-RANGE Department; `t9` | same error; `t9`, Agent Owner | as Δ15, for Owner |
| W-CS4-Δ38 (`full/check-report-things.jsonld`) | `t9` | Δ15's three | as Δ15 |
| W-CS4-Δ30 and two other reports on `cco:ont00000965` | message `(Directive Information Content Entity)` | `(Prescriptive Information Content Entity)` | label |
| `full/check-report-batch1-process.jsonld` (W-CS6-Δ16's input) | W-CHK-GENERIC `t6` | `t6`, Agent Department, Agent Owner; W-CS6-Δ16 unchanged | as Δ15 |
| `nsc/check-report-jira-users.jsonld` (W-CS7-Δ17's input) | no warning | Agent warning on `att:#/issues/[]/fields/assignee` (`cco:ont00001833`) | *has agent* gains process/Agent; Person fails the range by an Agent case |
| `nsc/check-report-two-entities.jsonld` (W-CS7-Δ10's input) | no warning | Agent warning on `att:team/lead` (`cco:ont00001977`) | *has affiliate* gains Agent/Agent |
| W-CS6-Δ69 (a) check (`full/check-report-person-sides.jsonld`; paste restated, Q-CCO-2 B) | validated; unresolved, Agent Manager (*sends*), unresolved | validated; unresolved, Agent Manager (*uses*, same claim), unresolved | Manager's relation becomes `cco:ont00001813`; on unchanged input *sends* would gain a range and reject the report |
| W-CS6-Δ69 (a) act, W-CS6-Δ72 | E-ACC-RANGE Department (domain); E-ACC-RANGE Owner (range) | unchanged: same keys and messages | the carried *is used by* and *is affiliated with* fail for Person only by Agent cases |
| W-CS6-Δ74 | exit 0, Manager `cco:ont00001993` | exit 0, Manager `cco:ont00001813` | the restated paste; Agent case only |
| `full/check-report-person-a.jsonld`, `-b.jsonld` (replies restated, Q-CCO-3 B) | validated; W-CHK-GENERIC `t1`, two unresolved | validated; the two unresolved only | t1 and `ot:Person` read as `cco:ont00001180` Organization, no top-level class; Manager `cco:ont00001794` *has subsidiary* |
| W-CS6-Δ69 (b) | E-ACC-RANGE `at:Person/Manager`, domain, `… referentClass is bfo:BFO_0000015 (process) …` | E-ACC-RANGE `at:Person/Manager`, domain, `… referentClass is cco:ont00001180 (Organization) …` | *is supervised by* (Person, Person) fails an organization by errors; the carried Department and Owner fail only by Agent cases |
| W-CS6-Δ69 (b) control | exit 0, Person `bfo:BFO_0000015`, Manager `bfo:BFO_0000063` | exit 0, Person `cco:ont00001180`, Manager `cco:ont00001794` | the restated reply b |
| W-CS6-Δ82, W-CS6-Δ101 (a) to (c) | exit 0, `sdd-person-two-replies`, `-tie-a`, `-tie-b` | exit 0, the same three files re-issued with the new class, relation and rationales | the restated replies; *has subsidiary* admits an organization on both sides |
| SDD-operator W-PRO1-Δ14, W-PRO1-Δ15 | saved | saved, with the new class and relation | as W-CS6-Δ82 |
| W-CS3-N, W-CS4-Δ15, E-S3 | 68,376; 75,832; 75,832 bytes | 66,537; 73,993; 73,993 | Δ_C = −1,839 |
| W-CS3-Δ2 | `--budget` 73,805; files 73,780 and 69,956 | `--budget` 71,966; same batches; 71,941 and 68,117; range 70,103 to 73,992 | Δ_C; at 73,805 the split would change |
| W-CS3-Δ4 | `--budget` 68,505; 10 batches, 5 warnings | `--budget` 66,666; same; warnings 1,839 smaller | Δ_C; at 68,505 there would be 4 batches and no warning |
| W-CS3-Δ17, R-S11 | 1,291, 130, 265 lines | 1,282, 154, 177 | the CCO 2.2 CATALOGUE |
| R-S42, V-S10, SDD-operator W-PRO8-Δ4 | group (c) 104; 8 Agent properties; Org-Org 12, 4 (`…1844`, `…1922`, `…1978`, `…1993`), 104 | 5; 18; 12, 4 (`…1813`, `…1925`, `…1939`, `…1977`), 5 | named sides gained |
| SDD-operator W-PRO8-Δ1 | `(Directive …)` | `(Prescriptive …)` | label |
| W-CS7-Δ28 | (new) | FL-TERMS-CHANGED, every key `changed` | R-S17 R2 |

The third message, on *uses* (W-CS4-Δ33, and `at:Person/Manager` in `full/check-report-person-sides.jsonld`):
`relation cco:ont00001813 (uses) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.`

**No R-S8 finding disappears.** *(Corrected 2026-12-30 on Codex's REV-2026-12-30-005:* one other finding does: W-CHK-GENERIC
on `t1` in `full/check-report-person-a.jsonld` and `-b.jsonld`, by Q-CCO-3's restated replies.*)* No current witness names one of the seven relations that lose a named side; every
changed result is a new warning or a new error.

**Checked and unchanged** (outcome; bytes change by rule C): every other C-S4 report (42 of 52; replies a and b, restated under Q-CCO-3, change as well, losing W-CHK-GENERIC); every other SDD
witness's acceptance, the SDDs whose relations now fail only by Agent cases included (R-S35 passes them; 16 on unchanged inputs, and the three person SDDs as restated under Q-CCO-3):
W-CS6-Δ16, Δ17, Δ18, Δ27, Δ28, Δ37, Δ38, Δ68, Δ70, Δ71, Δ73, Δ85, Δ86, Δ96, Δ99 and the rest; W-CS6-Δ83 (f) and
Δ94 (E-ACC-UNCOVERED comes first); every rerun plan (the SDDs the 19 plans are made over still carry: their relations fail, if at all, only by Agent cases, which R6 passes);
W-CS4-Δ10 (its relations fail by E-CHK-KIND first); W-CS4-Δ20 (R-S13 first); W-CS3-Δ5 (the empty-DATA prompt,
66,065 bytes, still exceeds 50,000); W-CS3-Δ11 and Δ12 (line limits only); Δ_T (4,805).

**The live save preview in W-PRO1-Δ14 and W-PRO1-Δ15 (CV-O3), checked again under option B.** Between Dana's Accept
of `at:Person/Manager` (*has subsidiary*, on reply a) and the Accept of `ot:Person`, the state holds Person's carried
class, `cco:ont00001262`, which *has subsidiary* does not admit: the preview shows E-ACC-RANGE on `at:Person/Manager`,
as it did at v1.0 with *precedes*. Once `ot:Person` is accepted on reply b (Organization), it shows none: the carried
Department and Owner fail only by Agent cases. The earlier caution (a row on `at:Hardware/Owner` before any save) no
longer holds; W-PRO1-Δ14's v1.1 note says what the preview shows.

## 5. The re-issue list

**230 files are re-issued** by rule C (v1.0 bytes to `fixtures/witnesses/superseded/v10/`, same relative path):

| Kind | `full/` | `hostile/` | `minimal/` | `nsc/` | All |
|---|---|---|---|---|---|
| Skeletons | 3 | 2 | 4 | 4 | 13 |
| Prompts and repair prompts | 11 | 3 | 14 | 4 | 32 |
| PromptSets | 1 | 0 | 1 | 0 | 2 |
| Pasted replies | 19 | 1 | 27 | 5 | 52 |
| CheckReports | 18 | 1 | 28 | 5 | 52 |
| SDDs | 16 | 1 | 38 | 5 | 60 |
| Rerun plans | 5 | 0 | 3 | 11 | 19 |
| **All** | 73 | 8 | 115 | 34 | **230** |

**None is retired** (Q-CCO-3, option B): `full/sdd-person-two-replies.jsonld`, `full/sdd-person-tie-a.jsonld` and
`full/sdd-person-tie-b.jsonld` are written again, with the new class and relation. 222 of the 230 carry registry Ver
`1.0` today and 8 Ver `8`. The answers change no count: every file they touch was already among the 230.

The files, by folder:

- `full/` (73): `check-report-agent.jsonld`, `check-report-batch1-process.jsonld`, `check-report-batch2.jsonld`, `check-report-person-a.jsonld`, `check-report-person-b.jsonld`, `check-report-person-known.jsonld`, `check-report-person-sides.jsonld`, `check-report-range.jsonld`, `check-report-referent-claimed-after.jsonld`, `check-report-referent-claimed.jsonld`, `check-report-server-ct.jsonld`, `check-report-server-known.jsonld`, `check-report-server-process.jsonld`, `check-report-server-sides.jsonld`, `check-report-status-v5.jsonld`, `check-report-status.jsonld`, `check-report-things.jsonld`, `check-report-valid.jsonld`, `prompt-1-of-2.txt`, `prompt-2-of-2.txt`, `prompt-lines-1-of-2.txt`, `prompt-lines-2-of-2.txt`, `prompt-org-person.txt`, `prompt-person.txt`, `prompt-server-ct.txt`, `prompt-server.txt`, `prompt-set-lines.jsonld`, `prompt-status-v5.txt`, `prompt-status.txt`, `prompt.txt`, `proposal-agent.txt`, `proposal-batch1-process.txt`, `proposal-batch2.txt`, `proposal-person-a.txt`, `proposal-person-b.txt`, `proposal-person-known.txt`, `proposal-person-sides.txt`, `proposal-range.txt`, `proposal-referent-claimed-after.txt`, `proposal-referent-claimed.txt`, `proposal-server-ct.txt`, `proposal-server-known.txt`, `proposal-server-process.txt`, `proposal-server-sides.txt`, `proposal-shared-referent.txt`, `proposal-status-v5.txt`, `proposal-status.txt`, `proposal-things.txt`, `proposal-valid.txt`, `rerun-plan-cost-removed.jsonld`, `rerun-plan-purchase-cost.jsonld`, `rerun-plan-purchase-removed.jsonld`, `rerun-plan-switch.jsonld`, `rerun-plan-type-changed.jsonld`, `sdd-agent.jsonld`, `sdd-merged-tie.jsonld`, `sdd-person-tie-a.jsonld`, `sdd-person-tie-b.jsonld`, `sdd-person-two-replies.jsonld`, `sdd-purchase-kept.jsonld`, `sdd-purchase-restored.jsonld`, `sdd-purchase-retired.jsonld`, `sdd-retired-kept.jsonld`, `sdd-server-reconsidered.jsonld`, `sdd-split-carried.jsonld`, `sdd-split-ice.jsonld`, `sdd-split-suffix.jsonld`, `sdd-split.jsonld`, `sdd-things.jsonld`, `sdd.jsonld`, `skeleton-v4.jsonld`, `skeleton-v5.jsonld`, `skeleton.jsonld`.
- `hostile/` (8): `check-report-things.jsonld`, `placeholders-prompt.txt`, `placeholders-skeleton.jsonld`, `prompt-known.txt`, `prompt.txt`, `proposal-things.txt`, `sdd-things.jsonld`, `skeleton.jsonld`.
- `minimal/` (115): `bad-check-report-rerun.jsonld`, `bad-check-report.jsonld`, `bad-proposal-rerun.txt`, `bad-proposal.txt`, `check-report-chain.jsonld`, `check-report-cost-center-ice.jsonld`, `check-report-cost-center-new.jsonld`, `check-report-cost-center.jsonld`, `check-report-name.jsonld`, `check-report-null.jsonld`, `check-report-open.jsonld`, `check-report-org-cc-known-c.jsonld`, `check-report-org-cc-known.jsonld`, `check-report-org-cc-new.jsonld`, `check-report-org-name-cc-known-a.jsonld`, `check-report-org-name-cc-known-b.jsonld`, `check-report-org-new-cc-ice-a.jsonld`, `check-report-org-new-cc-ice-b.jsonld`, `check-report-org-process.jsonld`, `check-report-rerun.jsonld`, `check-report-round2.jsonld`, `check-report-thing-ice.jsonld`, `check-report-things.jsonld`, `check-report-two-known.jsonld`, `check-report-two-things-ice.jsonld`, `check-report-two-things-tie.jsonld`, `check-report-two-things.jsonld`, `check-report-unreferenced.jsonld`, `check-report-v3-known.jsonld`, `check-report.jsonld`, `prompt-chain.txt`, `prompt-cost-center-ice.txt`, `prompt-cost-center.txt`, `prompt-name.txt`, `prompt-open.txt`, `prompt-org-cc-ice.txt`, `prompt-org-cc-known.txt`, `prompt-org-name-cc-known.txt`, `prompt-rerun.txt`, `prompt-set.jsonld`, `prompt-two-known.txt`, `prompt-v3-known.txt`, `prompt.txt`, `proposal-chain.txt`, `proposal-cost-center-new.txt`, `proposal-cost-center.txt`, `proposal-name.txt`, `proposal-null.txt`, `proposal-open.txt`, `proposal-org-cc-known-c.txt`, `proposal-org-cc-known.txt`, `proposal-org-cc-new.txt`, `proposal-org-name-cc-known-a.txt`, `proposal-org-name-cc-known-b.txt`, `proposal-org-new-cc-ice-a.txt`, `proposal-org-new-cc-ice-b.txt`, `proposal-org-process.txt`, `proposal-pasted.txt`, `proposal-rerun.txt`, `proposal-thing-ice.txt`, `proposal-things-mappings-first.txt`, `proposal-things.txt`, `proposal-two-known.txt`, `proposal-two-things-ice.txt`, `proposal-two-things-tie.txt`, `proposal-two-things.txt`, `proposal-unreferenced.txt`, `proposal-v3-known.txt`, `repair-prompt-rerun.txt`, `repair-prompt.txt`, `rerun-plan-recheck.jsonld`, `rerun-plan-removed.jsonld`, `rerun-plan.jsonld`, `sdd-cc-only.jsonld`, `sdd-cc-precedes.jsonld`, `sdd-chain-alice.jsonld`, `sdd-chain-bob.jsonld`, `sdd-confirm-alice.jsonld`, `sdd-confirm-bob.jsonld`, `sdd-confirm-other.jsonld`, `sdd-j4.jsonld`, `sdd-merged-dropped.jsonld`, `sdd-merged-ice.jsonld`, `sdd-merged-new.jsonld`, `sdd-merged-previous.jsonld`, `sdd-merged-split-ice.jsonld`, `sdd-merged-split-reserved.jsonld`, `sdd-merged-split-reuse.jsonld`, `sdd-merged-two-new-tie.jsonld`, `sdd-merged-two-new.jsonld`, `sdd-merged.jsonld`, `sdd-name-reaccepted.jsonld`, `sdd-null.jsonld`, `sdd-org-cc-ice-confirmed.jsonld`, `sdd-org-cc-known.jsonld`, `sdd-org-cc-new.jsonld`, `sdd-org-merged-known.jsonld`, `sdd-org-process-located.jsonld`, `sdd-partial.jsonld`, `sdd-recheck-previous.jsonld`, `sdd-round2.jsonld`, `sdd-thing-ice.jsonld`, `sdd-thing-rejected.jsonld`, `sdd-things.jsonld`, `sdd-two-known.jsonld`, `sdd-unreferenced.jsonld`, `sdd-v2.jsonld`, `sdd-v3-known.jsonld`, `sdd-v3-retired.jsonld`, `sdd-withdrawn.jsonld`, `sdd.jsonld`, `skeleton-v2.jsonld`, `skeleton-v3.jsonld`, `skeleton-v4.jsonld`, `skeleton.jsonld`.
- `nsc/` (34): `check-report-jira-users.jsonld`, `check-report-maintainer.jsonld`, `check-report-things.jsonld`, `check-report-two-entities.jsonld`, `check-report.jsonld`, `prompt-jira-users.txt`, `prompt-maintainer.txt`, `prompt-two-entities.txt`, `prompt.txt`, `proposal-jira-users.txt`, `proposal-maintainer.txt`, `proposal-pasted.txt`, `proposal-things.txt`, `proposal-two-entities.txt`, `rerun-plan-extract.jsonld`, `rerun-plan-identity.jsonld`, `rerun-plan-jira-users-multiline-invalid.jsonld`, `rerun-plan-jira-users-multiline.jsonld`, `rerun-plan-maintainer.jsonld`, `rerun-plan-moved.jsonld`, `rerun-plan-reordered.jsonld`, `rerun-plan-source-identity.jsonld`, `rerun-plan-source.jsonld`, `rerun-plan-v041-jira-users-shared-user.jsonld`, `rerun-plan-v041-jira-users.jsonld`, `sdd-jira-users.jsonld`, `sdd-things-v2.jsonld`, `sdd-things.jsonld`, `sdd-two-entities.jsonld`, `sdd.jsonld`, `skeleton-jira-users.jsonld`, `skeleton-maintainer.jsonld`, `skeleton-two-entities.jsonld`, `skeleton.jsonld`.

**34 keep their bytes:** every `inventory*.jsonld` (`full/` 5, `hostile/` 2 with `placeholders-inventory.jsonld`,
`minimal/` 4, `nsc/` 21), `minimal/keys-open.json` and `minimal/keys-rerun.json`.

**Outside `fixtures/witnesses/`:** `shapes/sdd-v4.shacl.ttl` (pins `be994b77…` and `cb4d874a…`; term sets 154,
1,436 and 177; regenerated in place by the builder, Q-CCO-6); `ontology/term-list.json`'s registry row (done in this change). Unchanged: `schemas/`,
`context/`, `spec/prompt-template-v*.txt`, `fixtures/jira-assets/`, `fixtures/nsc/`, `fixtures/invalid-input/`,
shapes v1 to v3, and every file already under `superseded/`. The prompt test cases under `src/test` are the
builder's and outside this list.

**At issue:** the registry rows take the new hashes and Ver `1.1`; *Superseded files* gains 230 rows (current in
v1.0); every 8-hex prefix in prose for a re-issued file (the journeys of §2, W-CS6-Δ85's, W-CS7-Δ27's and others) is
updated from the registry; `node tools/witness-check.mjs` must pass (SDD-F50).

## 5a. Inputs whose bytes the registrar's answers change

Beyond rule C's translation of `skeletonSha256`, the generator writes these inputs as their witnesses state (all in
`fixtures/witnesses/full/`; no Skeleton, inventory or prompt changes because of the answers):

- `full/proposal-person-sides.txt` (Q-CCO-2): `at:Person/Manager`'s `relation` `cco:ont00001813`; every other member
  as in v1.0 (W-CS6-Δ69 (a), v1.1).
- `full/proposal-person-a.txt` and `full/proposal-person-b.txt` (Q-CCO-3): t1's `class` and `ot:Person`'s
  `referentClass` `cco:ont00001180`; both rationales
  `Reply a (a test of a wrong reading): the Person type classified as an organization.`
  (in reply b, `Reply b (a test of a wrong reading): the Person type classified as an organization.`);
  `at:Person/Manager`'s `relation` `cco:ont00001794` with rationale
  `Reply a (a test of a wrong reading): Manager mapped as has subsidiary.`
  (in reply b, `Reply b (a test of a wrong reading): Manager mapped as has subsidiary.`); every other member and the layout as in v1.0 (W-CS6-Δ69 (b), v1.1). The registrar set
  this wording on 2026-12-30.
- W-CS4-Δ33 (Q-CCO-1) has no file: its input is `full/proposal-valid.txt` with `at:Person/Department`'s `relation`
  `cco:ont00001813`, made in the test.

The outputs that follow from them, all already in the 230: `full/check-report-person-sides.jsonld`,
`full/check-report-person-a.jsonld`, `full/check-report-person-b.jsonld`, `full/sdd-person-two-replies.jsonld`,
`full/sdd-person-tie-a.jsonld` and `full/sdd-person-tie-b.jsonld`. No other file embeds their digests, but one is built
from reply b's bytes: reply K, `full/proposal-person-known.txt` (SDD-operator W-PRO8-Δ21). Its construction in SDD §11
named v1.0 reply b's values; it is now stated by member (§11, *v1.1* note), and so made its bytes are v1.0's but for
`skeletonSha256`, as the generator issued it.

## 6. What changed in the specification, and why

- `spec/sdd-service.md`: the **v1.1** status entry; governing decisions add ADR-013; R-S8 notes that the CCO 2.2 list
  still has no class under Agent; R-S11's line counts; R-S17 names W-CS7-Δ28; R-S42's group (c); V-S10's list and
  count; the *v1.1* restatements of W-CS3-N, W-CS3-Δ2, W-CS3-Δ4, W-CS3-Δ17, W-CS4-Δ5, Δ15, Δ20, Δ26, Δ30, Δ32, Δ33,
  Δ34, Δ38, W-CS6-Δ16, Δ69, Δ72, Δ74, Δ82, Δ83, Δ94, Δ101 and E-S3; new W-CS7-Δ28; the S-S3 seam's digest; the
  registry row of `ontology/term-list.json`; rule T's quoted label; the §11 block *The CCO 2.2 move* (environment,
  supersession, term changes, results, rule C, the re-issue list); OS-2's note on the property registers (ADR-013);
  new open item OS-15.
- `spec/sdd-operator.md`: the **v1.1** status entry; W-PRO8-Δ1's label; W-PRO8-Δ4's counts and candidates;
  W-PRO1-Δ14's and W-PRO1-Δ15's refusals; the §15 block *The CCO 2.2 move (v1.1)*.
- Every restatement is added beside the v1.0 text, in the documents' style, so that the v1.0 statement stays
  readable; nothing is deleted.
- **Citation indexes (SDD-F70), kept by hand.** I may not run `tools/citations.mjs` or `tools/registry-check.mjs`
  here, so I applied the citation rule to the new text with a script of my own (outside the repository; it
  reproduces HEAD's tables except for the same 21 rows before and after the edits, which are where my reading of
  attribution differs from the tool's, not where the edits are). The reciprocal tables, identical in both
  documents, gain five pairs: W-CS4-Δ15 with SDD-operator §15 (a new row); R-S35 and W-CS6-Δ82 with SDD-operator
  §15; SDD §11 with W-PRO1-Δ15; R-S17 with PR-O8 (the operator status row is attributed to PR-O8, and its v1.1
  entry names SDD R-S17). The registry's "Cited by" column gains the new citers on 23 rows: SDD §11 (the §11
  block's file paths), W-CS7-Δ28 (`minimal-organization.json`, `minimal/inventory.jsonld`,
  `minimal/sdd.jsonld`), W-CS4-Δ30 (`minimal/check-report-chain.jsonld`, `minimal/check-report-two-things-ice.jsonld`)
  and SDD-operator §15 (`full/proposal-batch1-process.txt`, `proposal-person-a.txt`, `proposal-things.txt`,
  `proposal-valid.txt`). The service status entry names no witness file, so the status row (attributed to R-S43)
  cites nothing new. **Both tools should be run on this branch before the registrar reviews it.**
- *On the registrar's answers (second commit):* the v1.1 notes of W-CS4-Δ33, W-CS6-Δ69, Δ72, Δ74, Δ82, Δ83, Δ94 and
  Δ101 and of SDD-operator W-PRO1-Δ14 and W-PRO1-Δ15 state the restated inputs and their outcomes; the status entries,
  §11 items 3 to 6 (*uses* and *has subsidiary* added to item 3; item 4's two refusal items replaced by the restated
  inputs; rule C's (3) covers them; no output is retired), OS-15 and SDD-operator §15 item (4) follow. Citation
  indexes: the reciprocal tables gain the row W-CS6-Δ69 with SDD-operator §15, W-PRO1-Δ14 and W-PRO1-Δ15; "Cited by"
  gains W-CS6-Δ69 on `full/check-report-person-a.jsonld` and `full/proposal-person-a.txt`, SDD §11 on
  `full/proposal-person-sides.txt`, and SDD-operator §15 on `full/sdd-person-two-replies.jsonld`. R-S42, V-S10,
  W-PRO8-Δ4 and the CATALOGUE do not change with the answers: they depend on the term list, not on the witnesses.

- *Third commit, on the registrar's ruling and the generator's findings (2026-12-30):* SDD-operator E-O3 is ≤ 4 MB
  (the ruling: the page carries CCO 2.0's term list for the pinned v2.0.0 and v2.0.0-rc.2 engines beside CCO 2.2's;
  `dist/index.html` 2,652,296 bytes on `main`, 3,421,734 with the move, against 3,145,728); W-PRO6-Δ1's budget is
  71,966, as SDD W-CS3-Δ2's (v1.1); W-PRJ-Δ7 notes that the `full/` replies are now v1.1 re-issues; reply K's
  construction is stated by member; SDD-operator's status entry follows. No other SDD-operator witness cites an SDD
  budget, size or digest that v1.1 restated: W-PRO6-N, W-PRO6-Δ2 and W-PRO6-Δ3 cite files only, by bytes or lines,
  and every 8-hex prefix in SDD-operator names a current file.
- *On the judge's report (2026-12-30):* the Ontology-Template commit and the superseded term-list digest are written
  `cb4d874a…` and `a9e01756…` wherever a bare 8-hex form stood (service status, S-S3, OS-1; operator status and
  W-PRJ-N), since `tools/registry-check.mjs` reads a bare backticked 8-hex string as a file-hash prefix;
  SDD-operator W-PRO1-Δ37 (b) gains the v1.1 cause sentence and step 2 for reply a as restated, derived from
  SDD-operator §5's recovery template (they agree with the page's texts the judge quotes).
- *On the registrar's ruling on W-PRJ-Δ16 (2026-12-30): the scene is retired.* From v3.1.0 every draft from an
  earlier page has another tool version and another term list, so D5 applies and the draft is not continued; an act
  with no name from an earlier page can never reach a save (the judge confirmed it on page 96c1b02e with v1.0's
  paste). The scene's text is kept, marked retired, in SDD-operator; W-PRO1-Δ28 and W-PRO1-Δ29 cover the no-name rule
  on the current page. Its "Cited by" entries stay, since the citation rule still reads its kept text.
- *On the registrar's ruling ARCH-2026-12-30-011 (2026-12-30), on Codex's REV-2026-12-30-005:* a review committed under v3.0 is
  not rebuilt. SDD-operator CV-O4 states the rule, its detection, the notice, what a rebuild is and that nothing is
  written; W-PRJ-Δ7's property names the exception; RV-O1 lists the notice; new scene W-PRJ-Δ22 (H-O3, gate 7); the
  status entry and §15 item (7) follow. **Detection** keys on the tool version: format `sdd-work/4` with
  `basis.version` a 3.0 release (3.0.0). A term-list key (`basis.termsSha256` `a9e01756…`) would name the same files
  today, but the ruling names the release, and after the Q-CCO-8 re-pin `terms_sha256` stays `be994b77…`, so the term
  list cannot be what separates releases. **The notice** (exact):
  `This review was made with SDD v3.0, and this release does not rebuild it. The SDD is intact: this shows what it records. Its details open with SDD v3.0's page, or after a rebuild here: New SDD from this starts a new review, in which every mapping is decided again.`
  **The rebuild** is **New SDD from this**: nothing carries (SDD R-S17 R2, R-S40), every mapping and thing is decided
  again. **The fixture** for W-PRJ-Δ22, for the builder to make from v3.0.0 at `main`:
  `src/test/fixtures/v300-build-project.json`, holding `minimal-organization.json`, the SDD committed from it (equal
  to `superseded/v10/minimal/sdd.jsonld` except each `acceptance.at`, made with the paste
  `superseded/v10/minimal/proposal-pasted.txt`) and its `sdd-work/4` work file (`basis.version` `3.0.0`).
  *The draft's text, set by the registrar (Aaron Damiano, 2026-12-30):* the builder confirmed that the draft started
  by **New SDD from this** on a v3.0 SDD showed CV-O4's same-version text `Every mapping is carried. …`, untrue there,
  since nothing carries. **The condition:** a draft from **New SDD from this**, or by the same rule the schema's
  **Rerun from current SDD**, whose previous SDD is `sddVersion` 4 and whose `environment.termListSha256` is not the
  bundled list's (SDD R-S17 R2). **The text** (exact):
  `This SDD was made with an earlier release of SDD on another term list, so no mapping is carried: every mapping is open and is decided again. Build prompt makes the prompt for them.`
  `Every mapping is carried. …` stays the text when the term list is the same, and a version-3 SDD keeps its own
  text. SDD-operator CV-O4 and RV-O1 state it, §15 item (7) names it, and W-PRJ-Δ22 gains the step: **New SDD from
  this** on the v3.0 SDD → a draft with exactly this text, its three items open and none carried.
  *The judge's Q-J22-1, answered (a clarification of the wording, 2026-12-30, at the orchestrator's direction):* CV-O4
  said the v3.0 view shows no "item with who decided it", and the judge could not tell whether that barred the SDD's
  own acceptance records. It does not. It follows from ARCH-2026-12-30-011's "this shows what it records": an SDD
  records each mapping's acceptance (`by`, `at`), so the view shows the SDD's mappings with their acceptance, as
  every record-only view does. What it bars are the review's details: prompts, replies as pasted, check reports,
  and the review's items as the work file would rebuild them, with their acts. CV-O4 and W-PRJ-Δ22 now say so; no
  rule changes.
- *Also on REV-2026-12-30-005:* SDD's status entry and §11 item 3 now say that no R-S8 finding disappears, and name
  the one finding that does: W-CHK-GENERIC on `t1` in `full/check-report-person-a.jsonld` and `-b.jsonld`.

## 7. Open questions for the architect

**Q-CCO-1 to Q-CCO-8 were all answered by the registrar on 2026-12-30** and are written into the specification;
none is open.

- **Q-CCO-1. W-CS4-Δ33 (the Agent forward case) loses its factor.** *Answered 2026-12-30 by the registrar: option B
  (restate with *uses*).* *receives* now names a range that Organization
  fails. (A) Keep the input: the witness becomes a range error beside an Agent case, close to W-CS4-Δ34. (B) Restate
  it with `cco:ont00001813` *uses* (domain Agent, range material entity), the only CCO 2.2 property on which Person to
  Organization fails only on the domain by an Agent case. On (B), the author's computation: validated; `warnings`
  exactly W-CHK-THING-ICE on `t9`, then the Agent warning on `at:Person/Department` with `message`
  `relation cco:ont00001813 (uses) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.`, then the Agent warning on `at:Hardware/Owner`. No CCO 2.2 property names Agent as its
  domain and no range. V-S10 pins this witness.
- **Q-CCO-2. `full/proposal-person-sides.txt` (*sends* on Manager) is now rejected**, *answered 2026-12-30 by the
  registrar: option B (Manager's relation becomes *uses*)*, so W-CS6-Δ69 (a), W-CS6-Δ72 and
  W-CS6-Δ74 stop at E-ACC-UNVALIDATED and no longer show which side R-S35 names. (A) Keep. (B) Change Manager's
  relation in that paste to `cco:ont00001813` *uses*. On (B), the author's computation: the report is validated, its
  warnings exactly W-CHK-RANGE-UNRESOLVED on Department, the Agent warning on Manager (the *uses* message above), and
  W-CHK-RANGE-UNRESOLVED on Owner; Δ69 (a) and Δ72 refuse as in v1.0, with the same keys and messages; Δ74 exits 0
  with Manager's `relation` `cco:ont00001813`.
- **Q-CCO-3. Replies a and b read Person as a process**, *answered 2026-12-30 by the registrar: option B (restate both
  replies: Organization and *has subsidiary*; the three SDDs are rewritten, not retired)*, which the carried *is affiliated with* and *is used by* no
  longer admit. W-CS6-Δ69 (b) and its control, W-CS6-Δ82, W-CS6-Δ101 and SDD-operator W-PRO1-Δ14 and W-PRO1-Δ15 are
  refused, and the three files they wrote are retired. (A) Keep, and mint other witnesses for a decision's own report
  and for the tie later. (B) Restate both replies: Person read as `cco:ont00001180` *Organization* and Manager as
  `cco:ont00001794` *has subsidiary* (domain and range Organization), with rationales to match. On (B), the author's
  computation: both reports validated, with the two W-CHK-RANGE-UNRESOLVED as before and without v1.0's W-CHK-GENERIC on `t1` (an organization is no BFO class); the carried Department and Owner
  fail only by Agent cases; Δ69 (b) names `at:Person/Manager`, domain, `The domain of cco:ont00001798 (is supervised
  by) does not admit ot:Person, whose referentClass is cco:ont00001180 (Organization) in this SDD. Decide the
  relation or the type again.`, and its control exits 0; Δ82 and Δ101 exit 0 and write the three files with the new
  class; W-PRO1-Δ14's premise holds (Person's carried class fails *has subsidiary*, an organization passes it).
  (C) Keep the replies and have the acts also reject Department and Owner (as W-CS6-Δ18 does), which changes what
  those SDDs hold.
  *Wording set by the registrar on 2026-12-30:* the replies' rationales say that each is a test of a wrong reading
  (§5a gives the exact strings); the option stays B.
- **Q-CCO-4. The folder for v1.0's bytes.** *Answered 2026-12-30 by the registrar: `fixtures/witnesses/superseded/v10/`.* Proposed `fixtures/witnesses/superseded/v10/` (spec v1.0; `v1/` already
  holds v0.1's). Alternatives: `v1.0/`, `v1-0/`. Only paths change.
- **Q-CCO-5. Versions.** *Answered 2026-12-30 by the registrar: "Release as v3.1.0 before Ontology-Template publishes."
  The application release is v3.1.0, on the interim registers (ADR-013); the specification stays v1.1, and
  `sddVersion` and the formats are unchanged. SDD-operator W-PRJ-N's record names tool `sdd` 3.1.0, and a draft
  saved under v3.0.0 shows D5 (the tool version and the term list both differ).* The specification is marked v1.1 (formats unchanged; an environment change, as v0.6 was for
  ADR-009). The application's version for the release (v3.0.0 now; for example v3.1.0), and whether to release
  before Ontology-Template releases its own CCO 2.2 registers (ADR-013, interim), are the registrar's.
- **Q-CCO-6. The shapes.** *Answered 2026-12-30 by the registrar: "Regenerate the shapes in place, builder does it." The
  builder regenerates the file in place; as under ADR-009, no v1.0 bytes are kept apart from git history.*
  `shapes/sdd-v4.shacl.ttl` must pin the new digest and commit and carry the new term sets.
  Its header says the build derives its lists from the term list. Who regenerates it (the builder, as at M1), whether
  it is regenerated in place (as ADR-009 did for `sdd-v2.shacl.ttl`) and whether its v1.0 bytes are kept (ADR-009
  kept none) are open.
- **Q-CCO-7. W-CS7-Δ28.** *Answered 2026-12-30 by the registrar: keep W-CS7-Δ28, and add no C-S6 counterpart.* Keep the
  new witness? Add its C-S6 counterpart (`--previous` on a v1.0 SDD carries no
  mapping and no thing, R-S17, R-S40)? It was not specified here, because its expected SDD needs choices about the
  decisions that the specification does not make.
- **Q-CCO-8. The later re-pin.** *Answered 2026-12-30 by the registrar: "Confirm the Q-CCO-8 re-pin path as described."
  The path below is confirmed, and the interim commit `cb4d874a…` stays recorded as it is now (SDD §11 item 1, OS-15).* When Ontology-Template releases its CCO 2.2 registers and they equal these byte for
  byte, `terms_sha256` stays `be994b77…` and only `ontologyTemplateCommit` changes. As under ADR-009, acceptances
  then carry (R-S17 keys on `termListSha256`), but every SDD witness, and every witness that embeds an SDD's hash,
  is re-issued again. Confirm that this is the intended path, or say whether the interim commit should be recorded
  differently.

## 8. For the generator and the judge

- Work from the specification; this record's numbers are the author's computation and are to be confirmed, not
  copied. Where a computation of yours differs, report it; the delegate will correct the specification.
- The order of warnings is R-S20's: things first, then mappings in skeleton order, so `at:Person/Department`'s
  warning precedes `at:Hardware/Owner`'s in the full fixture.
- The witnesses Q-CCO-1 to Q-CCO-3 name are specified on the registrar's answers (option B each); §5a lists the inputs
  to write. Recomputed with the author's evaluator after the answers: every outcome in §4 is as the record computed
  for option B before the answers.
