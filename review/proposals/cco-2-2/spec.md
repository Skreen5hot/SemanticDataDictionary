# The CCO 2.2 move, step 2: the specification change

2026-12-30. Written by the spec author's delegate (Claude, an agent), at the direction of the orchestrator (Claude, an
agent), who acts for Aaron Damiano, SDD's registrar, architect and product owner. **Pending the registrar's review.**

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
   term list, 8 reports change (§4).
3. **R-S35 recomputed** for every current SDD witness (60) under both lists: 19 change judgment, 16 from pass to
   Agent cases only (no refusal), 3 from pass to an error (the person-tie files, §4).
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
The two new messages used most are, exactly:

- Department, *is affiliated with*: `relation cco:ont00001939 (is affiliated with) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent), nor that cco:ont00001180 (Organization) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.`
- Owner, *is used by*: `relation cco:ont00001925 (is used by) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.`

| Witness | v1.0 | v1.1 | Why |
|---|---|---|---|
| W-CS4-Δ15 (`full/check-report-valid.jsonld`) | validated; W-CHK-THING-ICE `t9` | validated; `t9`, then Agent warning on `at:Person/Department`, then on `at:Hardware/Owner` | *is affiliated with* gains Agent/Agent, *is used by* material entity/Agent |
| W-CS4-Δ5 (`full/check-report-range.jsonld`) | rejected; E-CHK-RANGE Manager; `t9` | same error; W-CS4-Δ15's three warnings | as Δ15 |
| W-CS4-Δ26 (no file) | E-CHK-REFERENT; Δ15's warning | same error; Δ15's three warnings | as Δ15 |
| W-CS4-Δ32 (`full/check-report-agent.jsonld`) | `t9`, Agent Manager | `t9`, Agent Department (range: Organization), Agent Manager | Person given as Agent passes the domain; Owner passes |
| W-CS4-Δ33 (no file) | validated; `t9`, Agent Department | **rejected**; E-CHK-RANGE Department (`cco:ont00001978`); `t9`, Agent Owner | *receives* gains range Act of Communication; Organization fails, no Agent case (Q-CCO-1) |
| W-CS4-Δ34 (no file) | E-CHK-RANGE Department; `t9` | same error; `t9`, Agent Owner | as Δ15, for Owner |
| W-CS4-Δ38 (`full/check-report-things.jsonld`) | `t9` | Δ15's three | as Δ15 |
| W-CS4-Δ30 and two other reports on `cco:ont00000965` | message `(Directive Information Content Entity)` | `(Prescriptive Information Content Entity)` | label |
| `full/check-report-batch1-process.jsonld` (W-CS6-Δ16's input) | W-CHK-GENERIC `t6` | `t6`, Agent Department, Agent Owner; W-CS6-Δ16 unchanged | as Δ15 |
| `nsc/check-report-jira-users.jsonld` (W-CS7-Δ17's input) | no warning | Agent warning on `att:#/issues/[]/fields/assignee` (`cco:ont00001833`) | *has agent* gains process/Agent; Person fails the range by an Agent case |
| `nsc/check-report-two-entities.jsonld` (W-CS7-Δ10's input) | no warning | Agent warning on `att:team/lead` (`cco:ont00001977`) | *has affiliate* gains Agent/Agent |
| W-CS6-Δ69 (a) check (`full/check-report-person-sides.jsonld`) | validated; unresolved, Agent Manager, unresolved | **rejected**; E-CHK-RANGE Manager (`cco:ont00001993`); the two unresolved | *sends* gains range Act of Communication (Q-CCO-2) |
| W-CS6-Δ69 (a) act, W-CS6-Δ72, W-CS6-Δ74 | E-ACC-RANGE Department; E-ACC-RANGE Owner; exit 0 | E-ACC-UNVALIDATED, nothing written | their report is rejected (Q-CCO-2) |
| W-CS6-Δ69 (b) | E-ACC-RANGE `at:Person/Manager`, domain message | E-ACC-RANGE `at:Hardware/Owner`, range message; the control refused alike | the carried Owner and Department fail for a process, and Owner is first in key order (Q-CCO-3) |
| W-CS6-Δ82 | exit 0, `full/sdd-person-two-replies.jsonld` | E-ACC-RANGE `at:Hardware/Owner`; no file | as Δ69 (b) (Q-CCO-3) |
| W-CS6-Δ101 (a) to (c) | exit 0, `sdd-person-tie-a`, `-tie-b`, `-two-replies` | E-ACC-RANGE `at:Hardware/Owner`; no files | as Δ69 (b) (Q-CCO-3) |
| SDD-operator W-PRO1-Δ14, W-PRO1-Δ15 | saved | refused at **Save SDD** (E-ACC-RANGE on `at:Hardware/Owner`) | W-CS6-Δ82 (Q-CCO-3) |
| W-CS3-N, W-CS4-Δ15, E-S3 | 68,376; 75,832; 75,832 bytes | 66,537; 73,993; 73,993 | Δ_C = −1,839 |
| W-CS3-Δ2 | `--budget` 73,805; files 73,780 and 69,956 | `--budget` 71,966; same batches; 71,941 and 68,117; range 70,103 to 73,992 | Δ_C; at 73,805 the split would change |
| W-CS3-Δ4 | `--budget` 68,505; 10 batches, 5 warnings | `--budget` 66,666; same; warnings 1,839 smaller | Δ_C; at 68,505 there would be 4 batches and no warning |
| W-CS3-Δ17, R-S11 | 1,291, 130, 265 lines | 1,282, 154, 177 | the CCO 2.2 CATALOGUE |
| R-S42, V-S10, SDD-operator W-PRO8-Δ4 | group (c) 104; 8 Agent properties; Org-Org 12, 4 (`…1844`, `…1922`, `…1978`, `…1993`), 104 | 5; 18; 12, 4 (`…1813`, `…1925`, `…1939`, `…1977`), 5 | named sides gained |
| SDD-operator W-PRO8-Δ1 | `(Directive …)` | `(Prescriptive …)` | label |
| W-CS7-Δ28 | (new) | FL-TERMS-CHANGED, every key `changed` | R-S17 R2 |

**No finding disappears.** No current witness names one of the seven relations that lose a named side; every
changed result is a new warning or a new error.

**Checked and unchanged** (outcome; bytes change by rule C): every other C-S4 report (44 of 52); every other SDD
witness's acceptance, the 16 SDDs whose relations now fail only by Agent cases included (R-S35 passes them):
W-CS6-Δ16, Δ17, Δ18, Δ27, Δ28, Δ37, Δ38, Δ68, Δ70, Δ71, Δ73, Δ85, Δ86, Δ96, Δ99 and the rest; W-CS6-Δ83 (f) and
Δ94 (E-ACC-UNCOVERED comes first); every rerun plan (the SDDs the 19 plans are made over still carry: their relations fail, if at all, only by Agent cases, which R6 passes);
W-CS4-Δ10 (its relations fail by E-CHK-KIND first); W-CS4-Δ20 (R-S13 first); W-CS3-Δ5 (the empty-DATA prompt,
66,065 bytes, still exceeds 50,000); W-CS3-Δ11 and Δ12 (line limits only); Δ_T (4,805).

**A caution for the judge on SDD-operator.** CV-O3's live save preview shows a row whenever the state would be
refused. In W-PRO1-Δ14 and W-PRO1-Δ15, once `ot:Person` is accepted on a process reply, the preview now shows
E-ACC-RANGE on `at:Hardware/Owner` before any save; v1.0 showed none there. No scene states the absence of a row in
those states, so no scene's words were changed for it.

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

Of these, three are written by no act under unchanged inputs (`full/sdd-person-two-replies.jsonld`,
`full/sdd-person-tie-a.jsonld`, `full/sdd-person-tie-b.jsonld`): their v1.0 bytes go to `superseded/v10/` and their
rows are removed, unless Q-CCO-3 restates the replies. 222 of the 230 carry registry Ver `1.0` today and 8 Ver `8`.

The files, by folder:

- `full/` (73): `check-report-agent.jsonld`, `check-report-batch1-process.jsonld`, `check-report-batch2.jsonld`, `check-report-person-a.jsonld`, `check-report-person-b.jsonld`, `check-report-person-known.jsonld`, `check-report-person-sides.jsonld`, `check-report-range.jsonld`, `check-report-referent-claimed-after.jsonld`, `check-report-referent-claimed.jsonld`, `check-report-server-ct.jsonld`, `check-report-server-known.jsonld`, `check-report-server-process.jsonld`, `check-report-server-sides.jsonld`, `check-report-status-v5.jsonld`, `check-report-status.jsonld`, `check-report-things.jsonld`, `check-report-valid.jsonld`, `prompt-1-of-2.txt`, `prompt-2-of-2.txt`, `prompt-lines-1-of-2.txt`, `prompt-lines-2-of-2.txt`, `prompt-org-person.txt`, `prompt-person.txt`, `prompt-server-ct.txt`, `prompt-server.txt`, `prompt-set-lines.jsonld`, `prompt-status-v5.txt`, `prompt-status.txt`, `prompt.txt`, `proposal-agent.txt`, `proposal-batch1-process.txt`, `proposal-batch2.txt`, `proposal-person-a.txt`, `proposal-person-b.txt`, `proposal-person-known.txt`, `proposal-person-sides.txt`, `proposal-range.txt`, `proposal-referent-claimed-after.txt`, `proposal-referent-claimed.txt`, `proposal-server-ct.txt`, `proposal-server-known.txt`, `proposal-server-process.txt`, `proposal-server-sides.txt`, `proposal-shared-referent.txt`, `proposal-status-v5.txt`, `proposal-status.txt`, `proposal-things.txt`, `proposal-valid.txt`, `rerun-plan-cost-removed.jsonld`, `rerun-plan-purchase-cost.jsonld`, `rerun-plan-purchase-removed.jsonld`, `rerun-plan-switch.jsonld`, `rerun-plan-type-changed.jsonld`, `sdd-agent.jsonld`, `sdd-merged-tie.jsonld`, `sdd-person-tie-a.jsonld`, `sdd-person-tie-b.jsonld`, `sdd-person-two-replies.jsonld`, `sdd-purchase-kept.jsonld`, `sdd-purchase-restored.jsonld`, `sdd-purchase-retired.jsonld`, `sdd-retired-kept.jsonld`, `sdd-server-reconsidered.jsonld`, `sdd-split-carried.jsonld`, `sdd-split-ice.jsonld`, `sdd-split-suffix.jsonld`, `sdd-split.jsonld`, `sdd-things.jsonld`, `sdd.jsonld`, `skeleton-v4.jsonld`, `skeleton-v5.jsonld`, `skeleton.jsonld`.
- `hostile/` (8): `check-report-things.jsonld`, `placeholders-prompt.txt`, `placeholders-skeleton.jsonld`, `prompt-known.txt`, `prompt.txt`, `proposal-things.txt`, `sdd-things.jsonld`, `skeleton.jsonld`.
- `minimal/` (115): `bad-check-report-rerun.jsonld`, `bad-check-report.jsonld`, `bad-proposal-rerun.txt`, `bad-proposal.txt`, `check-report-chain.jsonld`, `check-report-cost-center-ice.jsonld`, `check-report-cost-center-new.jsonld`, `check-report-cost-center.jsonld`, `check-report-name.jsonld`, `check-report-null.jsonld`, `check-report-open.jsonld`, `check-report-org-cc-known-c.jsonld`, `check-report-org-cc-known.jsonld`, `check-report-org-cc-new.jsonld`, `check-report-org-name-cc-known-a.jsonld`, `check-report-org-name-cc-known-b.jsonld`, `check-report-org-new-cc-ice-a.jsonld`, `check-report-org-new-cc-ice-b.jsonld`, `check-report-org-process.jsonld`, `check-report-rerun.jsonld`, `check-report-round2.jsonld`, `check-report-thing-ice.jsonld`, `check-report-things.jsonld`, `check-report-two-known.jsonld`, `check-report-two-things-ice.jsonld`, `check-report-two-things-tie.jsonld`, `check-report-two-things.jsonld`, `check-report-unreferenced.jsonld`, `check-report-v3-known.jsonld`, `check-report.jsonld`, `prompt-chain.txt`, `prompt-cost-center-ice.txt`, `prompt-cost-center.txt`, `prompt-name.txt`, `prompt-open.txt`, `prompt-org-cc-ice.txt`, `prompt-org-cc-known.txt`, `prompt-org-name-cc-known.txt`, `prompt-rerun.txt`, `prompt-set.jsonld`, `prompt-two-known.txt`, `prompt-v3-known.txt`, `prompt.txt`, `proposal-chain.txt`, `proposal-cost-center-new.txt`, `proposal-cost-center.txt`, `proposal-name.txt`, `proposal-null.txt`, `proposal-open.txt`, `proposal-org-cc-known-c.txt`, `proposal-org-cc-known.txt`, `proposal-org-cc-new.txt`, `proposal-org-name-cc-known-a.txt`, `proposal-org-name-cc-known-b.txt`, `proposal-org-new-cc-ice-a.txt`, `proposal-org-new-cc-ice-b.txt`, `proposal-org-process.txt`, `proposal-pasted.txt`, `proposal-rerun.txt`, `proposal-thing-ice.txt`, `proposal-things-mappings-first.txt`, `proposal-things.txt`, `proposal-two-known.txt`, `proposal-two-things-ice.txt`, `proposal-two-things-tie.txt`, `proposal-two-things.txt`, `proposal-unreferenced.txt`, `proposal-v3-known.txt`, `repair-prompt-rerun.txt`, `repair-prompt.txt`, `rerun-plan-recheck.jsonld`, `rerun-plan-removed.jsonld`, `rerun-plan.jsonld`, `sdd-cc-only.jsonld`, `sdd-cc-precedes.jsonld`, `sdd-chain-alice.jsonld`, `sdd-chain-bob.jsonld`, `sdd-confirm-alice.jsonld`, `sdd-confirm-bob.jsonld`, `sdd-confirm-other.jsonld`, `sdd-j4.jsonld`, `sdd-merged-dropped.jsonld`, `sdd-merged-ice.jsonld`, `sdd-merged-new.jsonld`, `sdd-merged-previous.jsonld`, `sdd-merged-split-ice.jsonld`, `sdd-merged-split-reserved.jsonld`, `sdd-merged-split-reuse.jsonld`, `sdd-merged-two-new-tie.jsonld`, `sdd-merged-two-new.jsonld`, `sdd-merged.jsonld`, `sdd-name-reaccepted.jsonld`, `sdd-null.jsonld`, `sdd-org-cc-ice-confirmed.jsonld`, `sdd-org-cc-known.jsonld`, `sdd-org-cc-new.jsonld`, `sdd-org-merged-known.jsonld`, `sdd-org-process-located.jsonld`, `sdd-partial.jsonld`, `sdd-recheck-previous.jsonld`, `sdd-round2.jsonld`, `sdd-thing-ice.jsonld`, `sdd-thing-rejected.jsonld`, `sdd-things.jsonld`, `sdd-two-known.jsonld`, `sdd-unreferenced.jsonld`, `sdd-v2.jsonld`, `sdd-v3-known.jsonld`, `sdd-v3-retired.jsonld`, `sdd-withdrawn.jsonld`, `sdd.jsonld`, `skeleton-v2.jsonld`, `skeleton-v3.jsonld`, `skeleton-v4.jsonld`, `skeleton.jsonld`.
- `nsc/` (34): `check-report-jira-users.jsonld`, `check-report-maintainer.jsonld`, `check-report-things.jsonld`, `check-report-two-entities.jsonld`, `check-report.jsonld`, `prompt-jira-users.txt`, `prompt-maintainer.txt`, `prompt-two-entities.txt`, `prompt.txt`, `proposal-jira-users.txt`, `proposal-maintainer.txt`, `proposal-pasted.txt`, `proposal-things.txt`, `proposal-two-entities.txt`, `rerun-plan-extract.jsonld`, `rerun-plan-identity.jsonld`, `rerun-plan-jira-users-multiline-invalid.jsonld`, `rerun-plan-jira-users-multiline.jsonld`, `rerun-plan-maintainer.jsonld`, `rerun-plan-moved.jsonld`, `rerun-plan-reordered.jsonld`, `rerun-plan-source-identity.jsonld`, `rerun-plan-source.jsonld`, `rerun-plan-v041-jira-users-shared-user.jsonld`, `rerun-plan-v041-jira-users.jsonld`, `sdd-jira-users.jsonld`, `sdd-things-v2.jsonld`, `sdd-things.jsonld`, `sdd-two-entities.jsonld`, `sdd.jsonld`, `skeleton-jira-users.jsonld`, `skeleton-maintainer.jsonld`, `skeleton-two-entities.jsonld`, `skeleton.jsonld`.

**34 keep their bytes:** every `inventory*.jsonld` (`full/` 5, `hostile/` 2 with `placeholders-inventory.jsonld`,
`minimal/` 4, `nsc/` 21), `minimal/keys-open.json` and `minimal/keys-rerun.json`.

**Outside `fixtures/witnesses/`:** `shapes/sdd-v4.shacl.ttl` (pins `be994b77…` and `cb4d874a…`; term sets 154,
1,436 and 177; Q-CCO-6); `ontology/term-list.json`'s registry row (done in this change). Unchanged: `schemas/`,
`context/`, `spec/prompt-template-v*.txt`, `fixtures/jira-assets/`, `fixtures/nsc/`, `fixtures/invalid-input/`,
shapes v1 to v3, and every file already under `superseded/`. The prompt test cases under `src/test` are the
builder's and outside this list.

**At issue:** the registry rows take the new hashes and Ver `1.1`; *Superseded files* gains 230 rows (current in
v1.0); every 8-hex prefix in prose for a re-issued file (the journeys of §2, W-CS6-Δ85's, W-CS7-Δ27's and others) is
updated from the registry; `node tools/witness-check.mjs` must pass (SDD-F50).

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

## 7. Open questions for the architect

No answer is assumed in the specification. Where a question names options, the specification states option A, the
outcome of the unchanged inputs, which the rules decide.

- **Q-CCO-1. W-CS4-Δ33 (the Agent forward case) loses its factor.** *receives* now names a range that Organization
  fails. (A) Keep the input: the witness becomes a range error beside an Agent case, close to W-CS4-Δ34. (B) Restate
  it with `cco:ont00001813` *uses* (domain Agent, range material entity), the only CCO 2.2 property on which Person to
  Organization fails only on the domain by an Agent case. On (B), the author's computation: validated; `warnings`
  exactly W-CHK-THING-ICE on `t9`, then the Agent warning on `at:Person/Department` with `message`
  `relation cco:ont00001813 (uses) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.`, then the Agent warning on `at:Hardware/Owner`. No CCO 2.2 property names Agent as its
  domain and no range. V-S10 pins this witness.
- **Q-CCO-2. `full/proposal-person-sides.txt` (*sends* on Manager) is now rejected**, so W-CS6-Δ69 (a), W-CS6-Δ72 and
  W-CS6-Δ74 stop at E-ACC-UNVALIDATED and no longer show which side R-S35 names. (A) Keep. (B) Change Manager's
  relation in that paste to `cco:ont00001813` *uses*. On (B), the author's computation: the report is validated, its
  warnings exactly W-CHK-RANGE-UNRESOLVED on Department, the Agent warning on Manager (the *uses* message above), and
  W-CHK-RANGE-UNRESOLVED on Owner; Δ69 (a) and Δ72 refuse as in v1.0, with the same keys and messages; Δ74 exits 0
  with Manager's `relation` `cco:ont00001813`.
- **Q-CCO-3. Replies a and b read Person as a process**, which the carried *is affiliated with* and *is used by* no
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
- **Q-CCO-4. The folder for v1.0's bytes.** Proposed `fixtures/witnesses/superseded/v10/` (spec v1.0; `v1/` already
  holds v0.1's). Alternatives: `v1.0/`, `v1-0/`. Only paths change.
- **Q-CCO-5. Versions.** The specification is marked v1.1 (formats unchanged; an environment change, as v0.6 was for
  ADR-009). The application's version for the release (v3.0.0 now; for example v3.1.0), and whether to release
  before Ontology-Template releases its own CCO 2.2 registers (ADR-013, interim), are the registrar's.
- **Q-CCO-6. The shapes.** `shapes/sdd-v4.shacl.ttl` must pin the new digest and commit and carry the new term sets.
  Its header says the build derives its lists from the term list. Who regenerates it (the builder, as at M1), whether
  it is regenerated in place (as ADR-009 did for `sdd-v2.shacl.ttl`) and whether its v1.0 bytes are kept (ADR-009
  kept none) are open.
- **Q-CCO-7. W-CS7-Δ28.** Keep the new witness? Add its C-S6 counterpart (`--previous` on a v1.0 SDD carries no
  mapping and no thing, R-S17, R-S40)? It was not specified here, because its expected SDD needs choices about the
  decisions that the specification does not make.
- **Q-CCO-8. The later re-pin.** When Ontology-Template releases its CCO 2.2 registers and they equal these byte for
  byte, `terms_sha256` stays `be994b77…` and only `ontologyTemplateCommit` changes. As under ADR-009, acceptances
  then carry (R-S17 keys on `termListSha256`), but every SDD witness, and every witness that embeds an SDD's hash,
  is re-issued again. Confirm that this is the intended path, or say whether the interim commit should be recorded
  differently.

## 8. For the generator and the judge

- Work from the specification; this record's numbers are the author's computation and are to be confirmed, not
  copied. Where a computation of yours differs, report it; the delegate will correct the specification.
- The order of warnings is R-S20's: things first, then mappings in skeleton order, so `at:Person/Department`'s
  warning precedes `at:Hardware/Owner`'s in the full fixture.
- Until the registrar answers Q-CCO-1 to Q-CCO-3, the witnesses they name are specified on their unchanged inputs.
