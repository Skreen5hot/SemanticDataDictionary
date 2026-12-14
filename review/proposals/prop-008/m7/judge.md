# Judge: the registrar's rulings of 2026-12-14, the CI fix, and the final runs (Task F)

The independent judge (Claude, an agent) wrote this at the direction of Aaron Damiano, registrar, relayed by the
orchestrator. The worktree is `p8-m7judge`. It began at prop-008 `68d836f`, and prop-008 `ec46391` was merged into
it (`fe8454e`). The page under test is `dist/index.html`, built by `node tools/build-site.mjs`: 2,458,039 bytes,
sha256 `9d48efce1ca38b6f487c373fffc1ab64764d3c64aebc0850f1dce9b7b92b0e40`. That is the figure the orchestrator gave.

The evidence is in `m7/judge/`. Task E's notes stay in `m6/judge.md`.

The judge's rules were unchanged:
- `src/`, `site/`, `aids/` and the generator's `aids/gen.cjs` were not read. The page and `sdd.mjs` were run as
  black boxes.
- Docker was not started, and nothing was pushed or merged.
- No `node_modules` was touched, and `git stash` was not used.
- No assertion was weakened to get a pass. Where an expectation changed, the change cites the text.

## Summary

**Verdict.** On `ec46391` and the page `9d48efce`, every run in F6 ran to completion. The judge cannot pass the
build yet: one page defect remains, and two points in the text are open. Everything else passed after each harness
defect was fixed and the affected cases were run again by seed.

| Suite | Result on `ec46391` / `9d48efce` |
|---|---|
| Runner (W-*) | 623 pass, 0 fail, 0 pending; `witness-check` and `registry-check` ok |
| H-O1 | 86/88; the two failures are issued scenes that contradict Q-D3 A (W-PRO8-Δ3, Δ15); their name-first variants pass |
| H-O3 | 19/19 |
| Full H-S1 on the host | pass, exit 0 (V-S1 to V-S10 all passing at the stated n, guard log empty) |
| V-S1, browser half | 441/441 |
| V-O1 / V-O2 / V-O3, n=300 | 299/300 / 300/300 / 300/300 after the harness fixes; session 60 fails (open in the text) |
| Drop-confirm control | fails as it must (8 of 8 sessions with a Confirm assessed act) |
| Recorded failing seeds | Task D and E V-S regressions and the CI trial's V-S cases: all pass (as Q-D1 regressions now expecting E-ACC-ABOUT). Sessions 68, 105 and 110: pass. The CI trial's V-O seeds: 6/7; 175 fails |

**Failures, by cause:**
- **Page defect, 1:** CI V-O session 175. A valid workflow reaches the save refusal "This save would not record
  your decisions as made, on at:Contract 0/Email". It is present on `96c1b02e` and on `9d48efce`.
- **Open in the text, 1 case:** V-O1 session 60. CV-O2 does not say where a known survivor's authoritative block goes
  when the section where the merge was made is no longer shown.
- **Spec inconsistency, 2 scenes:** W-PRO8-Δ3 and Δ15 press Split… before a name is typed.
- **Open and counted apart:** a merge with two unresolved `{key}` references, drawn once in H-S1's V-S9, and not
  judged on its key.
- **Defects in the judge's own model and harness, found and fixed in F6:** five (listed in F6), each run again by
  seed.

The CI trial (F5) classified every case:
- 26 V-S cases are Q-D1.
- V-O 22 is Q-D3.
- V-O 83, 265, 169 and 280 were harness defects.
- V-O 175 is the page defect above.
- V-O 144 did not reproduce.

The CI checkout now fetches full history and tags.

## F1. Runner checks for W-CS6-Δ98 to Δ104

`tools/run-witnesses.mjs` gained 40 checks, written from the spec text. A later commit added W-CS6-Δ103 (f) to (j)
for the corrected R-S39 order (`7e0e345`).

The (f) to (j) checks:
- **(f)** `[{R, t9}, {R, t1}]`: t9 names no thing. Expect `key` `null`.
- **(g)** The same pair, reversed. Expect `key` `null`.
- **(h)** `[{key: th:at:Organization/Cost Center}, {key: ot:Organization}]`, with `ot:Organization` rejected.
  Expect the unresolved key. The F3 message must not be used.
- **(i)** The same pair, reversed. Expect the same as (h).
- **(j)** Control: `[{R, t2}, {R, t1}]`, where t1 is the rejected type's referent. Expect `ot:Organization` with F3's
  exact message.

Every check asserts exit 1, `E-ACC-THING-ACT`, the key, and that nothing is written.

| CLI | Result | Evidence |
|---|---|---|
| Before the builder's work (`68d836f`) | 608 pass, 9 fail, 0 pending. The failures were W-CS6-Δ98; Δ99 and its (b), (c); Δ102 (a) to (d) and (f). Each failed where the rulings change the CLI. | `f1-runner/` |
| `ec46391` | **623 pass, 0 fail, 0 pending**, exit 0. `witness-check` ok; `registry-check` ok. | `f6-runner/` |

## F2. Scenes

Added from the scene text and the 2026-12-14 locators in `harness/UI-CONTRACT.md`:
- **H-O1:** W-PRO1-Δ27 to Δ31, W-PRO8-Δ16 and W-PRO8-Δ17.
- **H-O3:** W-PRJ-Δ16, run with the earlier page `96c1b02e` (`--old-dist`), and W-PRO1-Δ30 (c).

Results on the earlier page `96c1b02e`:
- H-O1: 81/86.
- H-O3: 18/19.
- Every earlier scene passed.
- Each new scene that failed did so where the rulings change the page: Δ28 (a), (c); Δ31; W-PRO8-Δ16 and Δ17;
  W-PRJ-Δ16.

The evidence is in `f2-scenes/`. The results on `9d48efce` are under F6.

**A spec inconsistency (for the registrar).** W-PRO8-Δ16 says every act is recorded with "Aaron Damiano". Its
**Reconsider** comes before the name is typed, so that act's name is empty. CV-O2 says Reconsider takes "the name in
Your name (which may be empty)". The scene asserts `""` for the Reconsider and "Aaron Damiano" for every later act.

## F3. The judge's V-S model (`tools/lib/accept-model.mjs`)

The model was brought to the revised text:
- **Q-D1 C.** An attribute accepted about a rejected type's referent gives E-ACC-ABOUT, whether or not it has a
  confirmation. The referent can be the reply's referent, or the known thing keyed by the type's key.
- **R-S42 under Q-D1 C.** An attribute about its own rejected type's reply referent still "names its owning type's
  referent". A relation on it is E-ACC-RELATION, which R-S18 orders before its E-ACC-ABOUT. F6 found this through a
  Task D regression, below.
- **The tie.** The first supplied report of equal rounds wins. The model no longer flags the tie as ambiguous.
- **Malformed `nullEquivalents`.** E-USAGE (exit 2) after the malformed confirmations, before binding and coverage.
  The first faulty member is named in key order, with the ruling's three fixed messages.
- **R-S39's key, in the corrected order.**
  1. An unresolved reference keys the pair: `null` for `{report, id}`, its key for `{key}`, with no F3 message.
  2. Otherwise F3: the rejected type's key, with F3's message.
  3. Otherwise the pair's earlier key.
- **Still open.** Two unresolved `{key}` references. This case is left out of the model, as instructed: the model
  marks it ambiguous with the words "both references of a merge are unresolved", and F6 counts it apart.

**Named regressions.** The former Q-D1 cases now expect E-ACC-ABOUT. Each runs under its original seed:
- **V-S5** (`regq-*`):
  - Task D, `d-h-s1-host`: 16, 35, 62, g3/69, g3/79, g3/83, g3/93.
  - Task E, `e-h-s1-host`: 17, 18, 97, g3/53.
  - CI H-S1, `h-s1-b6cd6c4…`: 8, 11, 13, 43, 63, 78, 80, 87.
  - CI release verification, `rc-b6cd6c4…`: 47, 55, 68, 71, g3/68, g3/94.
- **V-S9:**
  - CI H-S1: 4, 15, 74, 97, g3/15, g3/18, g3/25.
  - CI release verification: 50.
  - Task D's `regd-64` and `regd-96` were already named.

## F4. V-O1 (`harness/props/v-o10.mjs`)

These checks were written from the spec text:
- **Name gating (Q-D3 A; CV-O2, RV-O1).**
  - With Your name empty, every Accept, Reject, Accept all, Confirm assessed, Merge with…, Split… and Reject thing
    must be disabled and described by the `name-required` text. The text must appear once at the top of 4. Decide
    and once after each reply heading.
  - Unnamed attempts are drawn from their own stream, so the session draws do not change. Each attempt must find the
    control disabled, record no act and change nothing.
  - Reconsider, Keep as carried and Clear decision stay allowed with no name.
  - No saved SDD holds a name or time that no act was made with. An unnamed act is never filled in with the saver's
    name.
- **Q-D2 A.** A paste is checked against the current prompt of its batch, never against a replaced one. Each prompt
  text is kept, so a paste against a replaced prompt is detectable.
- **J-M6-6 C.**
  - No duplicate block in a section.
  - Exactly one merge note per merge, in the section where the merge was made.
  - A known thing merged away and shown by a later reply appears by its key, with `data-merged-into`, the
    merged-into note and `go-to-merge`. A known survivor elsewhere carries the merged-from note.
  - The block offers no acts and shows no confirmation.
- **Null-equivalents.**
  - One act per committed change.
  - A save commits a pending edit; the commit modes are Tab, Enter, save, and an unchanged no-op.
  - The act's time is the commit's.
- **Regressions** (`REGRESSIONS`, seed `m4-v1.0-vo`), now expecting the new behaviour:
  - `Q-D3` [68];
  - `J-M6-6` [110];
  - `Task-E-105` [105].

On the earlier page `96c1b02e`, V-O1 was 0/8 (sessions 0 to 4, 68, 105 and 110). That page has no name gate. The
drop-confirm control failed V-O1 as it must. The evidence is in `f4-v-o/`.

## F5. The CI checkout, and the CI trial's cases

### (a) The checkout

The failure was `git archive: fatal: not a valid object name: v2.0.0-rc.2^{commit}`. `actions/checkout`'s default
clone is shallow and has no tags. On such a clone, `git rev-parse` prints the unresolved name on stdout and exits 128.

The fix (`2a6373a`):
- **Workflow.** `.github/workflows/acceptance.yml`, job `local`, checks out with `fetch-depth: 0` and
  `fetch-tags: true`.
- **Harness.** `harness/h-o3.mjs` now resolves the tag with `rev-parse --verify --quiet` and requires 40 hex
  digits. When the tag does not resolve, it stops with a clear error naming the fix. It also checks tar's exit
  status again; that check had been commented out.
- **Checked.** The old form was reproduced on a `--depth 1 --no-tags` clone.
- **Other jobs.** No other job needs history or tags. `h-o3.mjs` is the only harness that calls git.

### (b) The CI trial on `b6cd6c4` (page `96c1b02e`), reproduced locally by seed

The V-S cases ran against the CLI at `b6cd6c4` (a detached worktree). The V-O sessions ran against `96c1b02e`. Both
seed runs reproduced CI's counts exactly:
- H-S1 seed: V-S5 339/347 and V-S9 138/147.
- Release-verification seed: V-S5 341/347 and V-S9 144/147.

| Case | Seed | Class | Reason |
|---|---|---|---|
| V-S5 8, 11, 13, 43, 63, 78, 80, 87 | `h-s1-b6cd6c4…` | **Q-D1** | The model expected E-ACC-UNCONFIRMED on the thing, and the CLI wrote the SDD. The type is rejected and an attribute is accepted about its referent (`f5-ci-repro/ci-vs-qd1.txt`). |
| V-S5 47, 55, 68, 71, g3/68, g3/94 | `rc-b6cd6c4…` | **Q-D1** | The same shape. |
| V-S9 4, 15, 74, 97, g3/15, g3/25, and Task D's 64, 96 | `h-s1-b6cd6c4…` | **Q-D1** | The same shape. |
| V-S9 g3/18 | `h-s1-b6cd6c4…` | **Q-D1** | The same signature: E-ACC-UNCONFIRMED expected on `th:att:#/paragraph%E2%80%A9separator`, and the SDD was written. The detector did not match it, apparently because of the U+2029 in the key. It passes as a regression on `ec46391`. |
| V-S9 50, and Task D's 64, 96 | `rc-b6cd6c4…` | **Q-D1** | The same shape. |
| V-O 22 | `rc-vo-b6cd6c4…` | **Q-D3** | A split was made with Your name empty and saved under the saver's name. |
| V-O 83, 265 | the same | **Harness** (the judge's Task E fix 4) | The page records a per-item act for an item already rejected, and no act for a later Reject thing that changes nothing. The rule is now CV-O2's key order: an unchanged item's act is taken only while it comes after the last one, in key order. |
| V-O 169 | the same | **Harness** | Clearing the confirmation of a thing merged away names the survivor in the work file, as the export does (Task D session 37). |
| V-O 280 | the same | **Harness** | A known thing's split block is named by key (V-O1: "a thing by report and id, or by key"). The first version of this fix lost a backslash, so every split block counted as a known thing's (F6, session 179). With the corrected rule, 280 passes on `9d48efce`; on `96c1b02e` it fails only on the name gate. |
| V-O 175 | the same | **Page defect** on `96c1b02e`, and still on `9d48efce` (F6) | A valid workflow reaches `notRecorded`: paste reply A; merge in A; edit null-equivalents; paste reply B; accept three items on B; check B again; paste reply C; save. The save is refused with "This save would not record your decisions as made, on at:Contract 0/Email". V-O3's unknown text follows from that refusal. |
| V-O 144 | the same | **Not reproduced** | It passes locally with the same seed, on both runs. |

With the final harness on `96c1b02e`, the seven sessions fail only the name-gate clauses, which that page predates.
Session 175 also fails on the save refusal (`f5-ci-repro/v-o-ci-sessions-final-harness-96c1b02e.*`; the run before the
regex fix is `…-fixed-harness-96c1b02e.*`).

## F6. The final runs on `ec46391` and `9d48efce`

All runs used the tree of `ec46391` with the judge's harness on top, and the page `9d48efce`. The harness changed
during F6, and each change is listed under "Harness defects found in F6". Every session or case that failed was run
again by its seed with the final harness.

| Run | Result | Evidence |
|---|---|---|
| Runner, `witness-check`, `registry-check` | 623 pass, 0 fail, 0 pending; both checks ok | `f6-runner/` |
| H-O1 | **86/88**: every scene passes, including all the new ones (W-PRO1-Δ27 to Δ31, W-PRO8-Δ16, Δ17) and the variants of W-PRO8-Δ3 and Δ15, except W-PRO8-Δ3 and Δ15 as issued (a spec inconsistency, below) | `f6-scenes/` |
| H-O3 | **19/19**, W-PRJ-Δ16 and W-PRO1-Δ30 (c) included | `f6-scenes/h-o3.*` |
| Full H-S1 on the host (`sh harness/h-s1.sh … 1 h-s1-e358d9c`, guard on) | **pass, exit 0**. Guard controls pass; runner 623/0/0; V-S1 441, V-S2 400, V-S3 200, V-S4 400, V-S5 380, V-S6 687, V-S7 200, V-S8 200, V-S9 155, V-S10 18, all passing; guard log empty. V-S1's browser half is out of H-S1's scope (SCOPE). | `f6-h-s1/` |
| V-S1's browser half (`v-s.mjs --only V-S1`) | **441/441**, browser half included (431 browser cases: prompt, repair-prompt and saved-SDD bytes equal the CLI's, no request after load). As before, the page has no control that yields the Inventory, Skeleton, PromptSet, CheckReport or RerunPlan as bytes, so their parity is judged through the rendered text and the prompt and SDD bytes. | `f6-v-s1-browser/` |
| V-O1 to V-O3, n=300, seed `m4-v1.0-vo` | V-O1 **296/300**, V-O2 300/300, V-O3 300/300; no crash. Sessions 60, 101, 179 and 271 failed. Run again with the final harness: **101, 179 and 271 pass; 60 fails** (below). | `f6-v-o/v-o10.*`, `f6-v-o/rerun-final-harness.*` |
| The named regressions in that run | Q-D3 [68], J-M6-6 [110], Task-E-105 [105] and J-M6-2 [209] pass. J-M6-1 (125 sessions) and J-M6-4 (25) failed only at 101 and 271, which pass with the final harness. | the same |
| Drop-confirm control (n=12, `--control-drop-act confirm`) | Fails as it must: V-O1 4/12. Every session with a Confirm assessed act (8) fails "one act per act-performing action"; the four that pass made none. | `f6-v-o/drop-confirm-n12.*` |
| The CI trial's V-O seeds (`rc-vo-b6cd6c4…`: 22, 83, 144, 169, 175, 265, 280) | 6/7. **175 fails**: a page defect (below). | `f6-v-o/v-o-ci-seeds.*`, `f6-v-o/ci-rec/` |
| The V-S regressions (Task D, Task E, CI trial) | All pass inside H-S1 (V-S5 25 named cases, V-S9 25). Before H-S1, `f6-vs-regressions/` found one model defect (below). | `f6-h-s1/`, `f6-vs-regressions/` |

Some of what the V-O1 run exercised:
- 594 unnamed attempts.
- 59 pastes against a replaced prompt; none was validated.
- 32 null-equivalents edits committed by a save, and 42 no-op commits.
- 12 Go to the merge links followed.
- 1,154 exports and 194 work files compared with the acts performed.

### Failures, by case

| Case | Class | Account |
|---|---|---|
| V-O1 session 60, "exactly one merge note per merge, on the survivor's authoritative block in the section where the merge was made" | **Open in the text** | Two known things are merged, from a block in reply B's section. Reply C, a later reply for the same batch, then covers all of B's items, and B's section goes. The note is then shown in C's section. CV-O2 says a known survivor's authoritative block "is in the section where the merge was made, by its key … whether or not that reply names it". It also says an earlier reply's section stays only while "an item is shown with it or an act of the session names one of its things". A merge of two known things names known things by key, not B's things, so the text does not keep B's section. The two sentences then cannot both hold. The builder's reading (m6/builder-m7.md, J-M6-6: "the section where the merge was made, if that section shows it, else the latest section showing it") is not in the text. The clause stays as written and the failure stays visible. Recording: `f6-v-o/s60/`. |
| CI V-O session 175, "no save gives `This save would not record your decisions as made, on {key}.`", and V-O3's unknown text that follows from it | **Page defect**, on `96c1b02e` and on `9d48efce` | A valid workflow: paste reply A; merge in A; edit null-equivalents; paste reply B; accept Serial Number, Email and IP Address on B; check B again; paste reply C (a different reply for the same batch); **Save SDD**. The save is refused with "This save would not record your decisions as made, on at:Contract 0/Email". CV-O3 keeps `notRecorded` as a check against a defect, and the builder kept it unchanged (builder-m7.md, "Keep notRecorded"). Reaching it through a valid workflow is a defect. Recording: `f6-v-o/ci-rec/session-175*.json`. |
| H-O1 W-PRO8-Δ3 and W-PRO8-Δ15, as issued | **Spec inconsistency** (issued scenes against Q-D3 A) | Both scenes press Split… before "Type "Aaron Damiano"". Under the 2026-12-14 CV-O2, Split… is disabled while Your name is empty, so the scenes cannot be performed as written on a conforming page. They are run as written and fail. A variant of each types the name right after the paste. Each variant is marked as not the issued text and passes. |
| The both-unresolved `{key}` merge | **Open, counted apart** | H-S1's V-S9 drew it once (1 act of 1,162). The model marks it ambiguous, so its key was not judged. That act was still judged on writing nothing when refused. |

### Defects found in F6 in the judge's own model and harness (fixed, then run again by seed)

- **The model, R-S42 under Q-D1 C** (V-S9 regression `m6-h-s1-host/V-S9/3`).
  - `at:Licence 5/Version` is about its own rejected type's reply referent and has a relation.
  - The CLI on `ec46391` gives E-ACC-RELATION on it. The CLI on `b6cd6c4` gave it on `at:Organization 8/Status 3`.
  - R-S42 requires an about that "names a thing other than its owning type's referent", and this attribute's about
    names that referent. The model now agrees and passes.
- **V-O1: Accept and Accept all read controls observed before the name was typed** (sessions 33, 34, 41, 46, 49 and
  58 of the stopped first run).
  - Under the name gate, those controls are disabled.
  - The draws now re-read the items and blocks after typing the name.
  - The stopped run is kept in `f6-v-o/stopped-pre-fix/`.
- **V-O1: the merge note's section, counted by text** (sessions 101 and 271).
  - A second merge of `t1` and `t2` in another reply's section has the same note text.
  - The section of a merge is now recorded per note added, counted by occurrence.
- **V-O1: the split-block rule lost a backslash** (session 179).
  - The F5 fix for a known thing's split (CI 280) tested `/^td+$/`, so every split block counted as a known thing's.
  - It is restored to `/^t\d+$/`.
  - CI 280 was checked again with it, and passes on `9d48efce`. The seven CI sessions on `96c1b02e` fail as
    classified in F5 (`f5-ci-repro/v-o-ci-sessions-final-harness-96c1b02e.*`).
  - The other regular expressions added in Task F were checked for the same loss.
- **H-O1: "shows" read as "enabled"** (W-PRO1-Δ9, W-PRO8-Δ1).
  - These issued scenes say a control "shows" before a name is typed.
  - CV-O2 (2026-12-14) disables such controls and describes them by the name-required text; it does not hide them.
  - A shown control is now one that is enabled, or disabled and so described.
  - W-PRO1-Δ9's "no Accept or Reject" on carried items is now checked against both.
  - The run before this change is kept in `f6-scenes/h-o1-before-gate-reading.*`.

### The builder's notes, as claims

These claims in `m6/builder-m7.md` were tested:
- **Q-D1 C, the tie, the null-equivalents order and messages, and R-S39's order.** The runner (623/0/0) and H-S1's
  V-S5 and V-S9 agree.
- **Q-D3 A.** V-O1's gate and attempt clauses, W-PRO1-Δ28, Δ29 and W-PRJ-Δ16 agree.
- **Q-D2 A.** No paste was checked against a replaced prompt in 59 attempts, and W-PRO1-Δ27 passes.
- **The null-equivalents commit.** V-O1 and W-PRO1-Δ30 agree.
- **J-M6-6 C.** W-PRO8-Δ16 and Δ17 pass, and V-O1 passes except session 60. Session 60 shows the builder's fallback,
  which the text does not give (its J-M6-6 section; open point 1 below).
- **"Keep notRecorded".** The check is kept, but a valid workflow reaches it (CI 175).

## Readings and open points

1. **J-M6-6: where the authoritative block goes when its section goes** (V-O1 session 60).
   - CV-O2 places a known survivor's authoritative block in the section where the merge was made.
   - CV-O2's rule for keeping an earlier section does not keep that section when the merge names only known things.
   - The registrar is asked which one gives way. Either the section stays while a merge made in it is held, or the
     authoritative block moves, as the builder built it.
2. **W-PRO8-Δ3 and Δ15** press Split… before typing a name, which Q-D3 A now disables. They need the name typed
   first.
3. **W-PRO8-Δ16** says every act is recorded with "Aaron Damiano". Its Reconsider comes before the name is typed, and
   CV-O2 records it with the name "(which may be empty)". The scene asserts `""` for that act.
4. **A merge with two unresolved `{key}` references** is open, as the orchestrator said. It was drawn once and counted
   apart.
5. **A stale note in V-O1.** V-O1's notes say a different validated reply for a batch already answered is "not drawn".
   In fact, the same correct reply pasted in another layout is a different CheckReport, so a different reply. Sessions
   60, 101 and 175 draw such replies. The note understates the coverage; it is left as it is, and said here.

## Not verified

- **H-S1 in a container.** It ran on the host only, with Node 25.2.1 on Windows. No Docker was used.
- **CI V-O session 144** did not reproduce locally, on either page.
- **The CI workflow fix** (`fetch-depth: 0`, `fetch-tags: true`) was checked on a shallow local clone, not on GitHub
  Actions.
- **V-O1's clauses that are not checked:**
  - which name "accepted" a thing named by items accepted under different names;
  - the keys a merge or split gives, which are judged through the page's note and `splitFrom`, and by V-S5 and V-S9
    for the CLI.
- **The case of two unresolved `{key}` references** was not judged on its key.
