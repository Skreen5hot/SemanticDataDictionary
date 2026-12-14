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

---

# Task G: the corrected scenes, the merge note's survivor, and the runs on `bc4dc306`

The independent judge (Claude, an agent) wrote this at the direction of Aaron Damiano, registrar, relayed by the
orchestrator. The worktree is `p8-m7judgeG`, from prop-008 `2e2152e`. The page under test is `dist/index.html`,
built by `node tools/build-site.mjs`: 2,461,089 bytes, sha256
`bc4dc306785f1fe3ced40d3bce60bfa7666bdf8b95d8465e8b613ea807f30145`. Both figures match the orchestrator's. The
earlier page `9d48efce` was built from `ec46391`, and `96c1b02e` from `b6cd6c4` (for W-PRJ-Δ16). The evidence is in
`m7/judge-g/`.

The rules were unchanged from Task F: `src/`, `site/`, `aids/` and `m7/builder-fix.md` were not read; the page and
`sdd.mjs` ran as black boxes; no Docker, `git stash`, `node_modules` change or push; no assertion was weakened to get
a pass. Where an expectation of the judge's own changed, the reason and the text are given below.

## Summary

**Verdict.** On `2e2152e` and the page `bc4dc306`, every run completed and **no page defect was found**. The one
failure is V-O1 session 60, which is open in the text (Q-M7-1, with the registrar). The builder's two changes hold: the
judge's new checks of the merge note's survivor pass on `bc4dc306` and fail on `9d48efce`. CI session 175, the page
defect of Task F, now passes. The judge can pass the build once Q-M7-1 is ruled, if the ruling leaves session 60's
behaviour as it is; otherwise the page must follow the ruling. Task G also found one gap in the text and two slips in
scene texts (G1, open points), none of which fails a run.

| Suite | Result on `bc4dc306` | Evidence |
|---|---|---|
| Runner (W-*), `witness-check`, `registry-check` | 623 pass, 0 fail, 0 pending; both checks ok | `g3-runner/` |
| H-O1 | **89/89**: the 86 issued checks (W-PRO8-Δ3, Δ15 and Δ16 as restated) and the judge's G2 (a), (b), (c) | `g3-scenes/h-o1.*` |
| H-O3 | **19/19**, W-PRJ-Δ16 with page `96c1b02e` | `g3-scenes/h-o3.*` |
| V-S1, browser half (`v-s.mjs --only V-S1`, seed `m7-g3-v-s1`) | **441/441**; 431 browser cases | `g3-v-s1-browser/` |
| V-O1 / V-O2 / V-O3, n=300, seed `m4-v1.0-vo` | **299/300** / 300/300 / 300/300, no crash; session 60 fails (Q-M7-1) | `g3-v-o/v-o10.*` |
| The G2 clauses in that run | `g2Survivor`: 309 notes judged, 0 fail (11 with a referent's type unaccepted on that reply, 19 with two referents and 11 with a rejected type counted apart); `g2Save`: 16 saves judged, 0 fail | the same |
| Named regressions in that run | J-M6-1 125/125, J-M6-2 1/1, J-M6-4 25/25, Q-D3 1/1, J-M6-6 1/1, Task-E-105 1/1 | the same |
| Recorded failing seeds, `m4-v1.0-vo` 60, 68, 101, 105, 110, 179, 271 | 6/7; 60 fails (Q-M7-1) | `g3-v-o/seeds.*`, `g3-v-o/seeds-rec/` |
| CI trial seeds (`rc-vo-b6cd6c4…`) 22, 83, 144, 169, 175, 265, 280 | **7/7**; 175 passes (it failed in Task F) | `g3-v-o/v-o-ci-seeds.*`, `g3-v-o/ci-rec/` |
| Drop-confirm control (n=12, `--control-drop-act confirm`) | fails as it must: V-O1 4/12, every failure on "one act per act-performing action" | `g3-v-o/drop-confirm-n12.*` |
| G2 on the earlier page `9d48efce` | H-O1 G2 (a), (b), (c) all fail; CI session 175 fails `g2Survivor` (the note names `ot:Contract 0`; R-S39 rule (4) gives `th:at:Contract 0/Größe`) | `g2/h-o1-g2-9d48efce.*`, `g2/v-o-ci-seeds-9d48efce.*` |

**Failures, by cause:**
- **Page defect:** none on `bc4dc306`.
- **Open in the text (Q-M7-1):** V-O1 session 60, as in Task F. The merge was made in section `1dd53bed`; that section
  is no longer shown, and the note is in `5165705a`.
- **Spec inconsistency:** none that fails a run. W-PRO8-Δ3 and Δ15 no longer contradict Q-D3 A. Three points in the
  text are listed under G1.
- **Harness defects, found and fixed in Task G:** one. V-O3's reliance corpus lacked R-S42's E-ACC-RELATION message, so
  a correct refusal row in session 6 was counted as unknown text. The judge's first version of the G2 check also
  over-reached in two ways (G2 below). Both were corrected before the G3 runs, and session 6 and session 22 pass in
  them.

## G1. The scenes on the corrected texts

The delegate's restatements (`m7/spec.md`) were applied to the harness, and the scenes were run on `bc4dc306`.

- **W-PRO8-Δ3, Δ15:** "Aaron Damiano" is typed right after the paste, before the first **Split…**. The later
  `name` calls that the Task F harness made are removed. The two "variant, not the issued text" scenes are retired.
- **W-PRO8-Δ16:** the name is typed before **Reconsider**. The export's first act is now asserted with "Aaron
  Damiano", as the restated text says ("each with "Aaron Damiano""). Task F asserted `""` for it (open point 3 of
  Task F, now closed by the text).
- **W-JO2, W-PRO1-Δ4, W-PRO3-Δ3 (H-O1) and W-PRJ-Δ1, W-PRJ-Δ16 (H-O3):** the harness already typed the name first
  (Task F), and W-PRJ-Δ16 already did W-JO1 steps 2–4 before the unnamed merge. No change was needed.

All of them pass (H-O1 89/89, H-O3 19/19).

**Still wrong or loose in the corrected texts** (not fixed here):
1. **W-PRO1-Δ12 (a)** reads "W-JO1 steps 1–3 (3 items undecided); type "Dana"; **Accept** Name". Steps 1–3 paste no
   reply, so there is no item to accept; it probably means steps 1–4. The delegate noted the same and left it.
2. **W-PRO1-Δ9 and W-PRO8-Δ1** still say that controls "show" before a name is typed. Under CV-O2 (2026-12-14) such
   controls are disabled and described, not hidden. The harness reads "shows" as enabled, or disabled and described
   (Task F). The texts could say so.
3. **The merge note when R-S39 gives no survivor.** See G2 below, point (a). This is a gap the corrected texts did not
   touch.

## G2. The merge note's key, the save's key, and an unaccepted referent type

**Did anything check this before?** No. The Task F harness checked that the note's text was well formed and that
it sat on the survivor's block, and the issued scenes check the note only where the type is accepted (W-PRO8-Δ2)
or where nothing is accepted (W-PRO8-Δ14, W-PRO1-Δ22). Nothing compared the note's survivor with R-S39's rules
(1)–(4) under the decisions held, or with the key the save writes, and nothing covered a referent whose type is not
accepted on the merge's reply.

**The reading, from the text alone.**
- SDD R-S39, *Construction*: "For each type mapping accepted in this act, its referent thing is written keyed by the
  type's key". *Keys*: a thing that is not a referent is keyed `th:` + the first of its evidence keys. *Merge*: rule
  (1), a referent survives a non-referent, two referents are E-ACC-THING-ACT; rule (4), of two new things, the earlier
  candidate key.
- R-S43: a decision carries its own report, so the referent of an accepted type mapping is the thing *that* reply
  names. A reply's thing is a referent only while the type mapping naming it is accepted on that reply.
- R-S36: a thing that no accepted mapping names is checked and not written. A merge that names one is refused
  E-ACC-THING-ACT (W-PRO1-Δ21 (b)).
- CV-O2: "the survivor is SDD R-S39's, and the page says which: `{a} and {b} will be saved as {survivor}.`" The
  Relation chooser is offered "per attribute whose `about` names a thing other than its owning type's referent"
  (R-S42).

The CLI, run as a black box, agrees with this reading in all three cases below (`judge-g/g2c/`, and the scenes'
own CLI acts).

**What was added.**
- **H-O1, three judge's scenes** (marked "judge, Task G"; not issued scenes):
  - **G2 (a):** W-PRO8-N's paste; merge t2 with t1, `ot:Organization` undecided; accept Name and Cost Center. The
    note must be `t2 and t1 will be saved as th:at:Organization/Cost Center.` (rule (4)), with a Relation chooser on
    both, and the save must equal the CLI's act on the same decisions. Then accept `ot:Organization`: the note must
    become `… as ot:Organization.` (rule (1)), with no chooser, and the save must equal `minimal/sdd-merged-new.jsonld`.
  - **G2 (b):** `ot:Organization` accepted on reply A; reply B (`minimal/proposal-things-mappings-first.txt`); merge
    B's t2 with B's t1; accept Name and Cost Center on B. B's t1 is no referent, so the note must name
    `th:at:Organization/Cost Center`, with choosers, and the save must equal the CLI's act.
  - **G2 (c):** the rule (1) case across replies. Reply A is `full/proposal-things.txt`, reply B the same reply
    with compact JSON. `ot:Organization` is accepted on A; `ot:Person` and Name on B; merge B's t1 with B's t2. The
    note must be `t1 and t2 will be saved as ot:Person.`, Name must have a chooser, and the save must equal the
    CLI's act (things `ot:Organization`, and `ot:Person` with both evidences).
- **V-O1, two clauses** (`harness/props/v-o10.mjs`):
  - `g2Survivor`, after every step: each merge note of two things of one reply names the survivor R-S39 gives for
    the decisions held, once a mapping accepted on that reply names each thing. Chains of merges, F3 (a rejected
    type) and two referents are counted apart.
  - `g2Save`, at every save that downloads: each held merge note names the key the SDD written gives the thing that
    holds both things' evidence.
- **V-O3's reliance corpus** gains W-CS6-Δ26's E-ACC-RELATION message, from the CLI on that witness's inputs. Without
  it, a correct E-ACC-RELATION row on the page (session 6) was counted as unknown text. This was a harness gap.

**Shown failing on `9d48efce` where it should** (`judge-g/g2/h-o1-g2-9d48efce.*`): all three scenes fail there. The
note stays `… as ot:Organization.` after Name and Cost Center are accepted, no chooser is offered, and the save is
refused ("This save would not record your decisions as made, on at:Organization/Name", or no download at all). On
`bc4dc306` all three pass (`judge-g/g2/h-o1-g2-bc4dc306.*`).

**Where the judge's first version over-reached, and was corrected before the G3 runs:**
- **(a) The note before any Accept.** The first version of G2 (a) and (b) also asserted the `th:` key right after
  the merge, before any Accept. But then no mapping names either thing, so R-S39 writes neither and gives no
  survivor. The issued scenes W-PRO8-Δ14, W-PRO1-Δ22 and W-PRO1-Δ21 (b) pin `t2 and t1 will be saved as
  ot:Organization.` in exactly that state, and the page shows that. Those assertions were removed; nothing that the
  text determines was dropped. The consequence is a point for the text: on `bc4dc306`, with `ot:Organization`
  undecided, the note reads `ot:Organization` after the merge and changes to `th:at:Organization/Cost Center` when
  Name and Cost Center are accepted. An attribute's Accept changes the survivor the note names. That follows from
  R-S39 once something is written, but CV-O2 does not say what the note names before that.
- **(b) A thing that is no thing of the act.** In V-O session 22 (`m4-v1.0-vo`), one of the merged things was the
  referent of a type accepted on another reply, and no mapping accepted on the merge's reply named it. The first
  version judged the note there and failed it (`ot:Server 1` against rule (1)'s `ot:object-type~1licence-0-0`). The
  CLI refuses such a merge with E-ACC-THING-ACT ("names no thing of this act"; `judge-g/g2c/cli-without-name.txt`),
  so R-S39 gives no survivor. The clause now requires each thing to be named by a mapping accepted on that reply.
  G2 (c) is the determinate form of session 22's case, and `bc4dc306` passes it.

## G3. The runs on `bc4dc306`

Every run used the tree of `2e2152e` with the judge's harness at `063f232` and the
page `bc4dc306`.

- **Runner.** `node tools/run-witnesses.mjs`: 623 pass, 0 fail, 0 pending. `witness-check` and `registry-check`
  are ok. The CLI and the witnesses are unchanged since Task F.
- **H-O1, 89/89.** These include the restated W-PRO8-Δ3, Δ15 and Δ16, the judge's G2 (a)–(c), and every other issued
  scene. No scene fails.
- **H-O3, 19/19.** W-PRJ-Δ16 makes its draft on `96c1b02e` (`--old-dist`, sha256 confirmed) and passes.
- **V-S1, browser half, 441/441.** 10 cases finished in the CLI part, and 431 were compared in the browser (prompt,
  repair-prompt and saved-SDD bytes equal to the CLI's; no request after load).
- **V-O1 to V-O3, n=300, 299/300, 300/300, 300/300.** No crash. Session 60 fails as in Task F (Q-M7-1). The run
  checked 1,149 exports and 194 work files against the acts performed, made 597 unnamed attempts and 59 pastes against
  a replaced prompt (none validated), and followed 12 Go to the merge links. Saves: 567 downloaded and 342 refused.
- **The recorded failing seeds, by seed.** `m4-v1.0-vo` 68, 101, 105, 110, 179 and 271 pass; 60 fails (Q-M7-1).
- **The CI trial's V-O seeds, 7/7.** Session 175 passes. In Task F it was a page defect: a valid workflow reached "This
  save would not record your decisions as made, on at:Contract 0/Email". On `9d48efce` it still fails that way, and
  it also fails the new `g2Survivor` clause. A merge note there named `ot:Contract 0` while `ot:Contract 0` was
  not accepted on that reply and both things were things of the act. So both of Task F's 175 failures came from the
  survivor that the builder's fix corrects.
- **Drop-confirm control.** V-O1 is 4/12. All eight failing sessions fail "one act per act-performing action"; V-O2
  and V-O3 pass. The control fails as it must, so V-O1 still sees a dropped Confirm assessed act.

## Readings and open points (Task G)

1. **The merge note before R-S39 gives a survivor** (G2 (a), (b)). CV-O2 says the note names R-S39's survivor. When
   nothing on the reply names the merged things, or only one of them, R-S39 writes no thing of the pair and gives no
   survivor. The scenes fill the first case with the type's key. The text could say what the note names until both
   things are things of the act, or say that the note may change when an attribute is decided.
2. **Q-M7-1** (session 60) is still with the registrar. Session 60 fails on `bc4dc306` as it did on `9d48efce`.
3. W-PRO1-Δ12 (a)'s step numbers, and "shows" in W-PRO1-Δ9 and W-PRO8-Δ1 (G1).

## Not verified (Task G)

- **V-O1's G2 clauses on `9d48efce` at n=300.** That run was stopped before the end, to save time, and is not
  kept. The clause was shown failing there with CI session 175, and the H-O1 scenes G2 (a)–(c) fail there.
- **`g2Save`** was judged 16 times at n=300 and twice in the CI seeds, and always passed. It was not shown failing on
  `9d48efce`: there, every save holding such a merge was refused (G2 (a)–(c), CI 175), so there was no SDD to compare.
- Full H-S1 was not run: the CLI is unchanged since Task F (`2e2152e` changed `site/` only), as the brief says.

---

# Task H: the GitHub Actions failures on `704f416` (page `bc4dc306`)

The independent judge (Claude, an agent) wrote this at the direction of Aaron Damiano, registrar, relayed by the
orchestrator. The worktree is `p8-m7judgeH`, from prop-008 `aadc40e`, whose `m7/ci-704f416/` holds the CI evidence.
The page was built locally from that tree: 2,461,089 bytes, sha256 `bc4dc306…0145`, as in CI. The rules were as
before: `src/`, `site/`, `aids/` and `m7/builder-fix.md` were not read; the page and `sdd.mjs` ran as black boxes; no
Docker, `git stash`, `node_modules` change or push. The evidence is in `m7/judge-h/`.

## Summary

| Failure | Class | Account |
|---|---|---|
| H-S1, V-S9 `g3/17` (seed `h-s1-704f416…`): the model wants E-ACC-THING-ACT, the CLI gives E-USAGE | **Harness defect** (the judge's model), fixed | The decisions drawn hold a split whose `attributes` is `[]`. R-S39 gives `splits` as "an array of `{thing, attributes}`, `attributes` a non-empty array of attribute keys", so the decisions are malformed and E-USAGE comes first (R-S18's order). The CLI is right. The model did not check that shape. It now does, and the CI case's inputs give E-USAGE from both. The U+2028 in the thing key plays no part. |
| V-O sessions 90 and 120 (seed `rc-vo-704f416…`): a split recorded wrongly; `Choose some but not all of the attributes about this thing.` | **Page defect**, J-M7-2 | **Split…** on a known thing's block in a later reply's section: the dialog lists two attributes, one is checked, **Split** is enabled, and pressing it splits nothing and shows that text. CV-O2 says the moved attributes are shown under a new block `Split from {id}`; RV-O1 has no such text. The bug report is `m7/j-m7-2/`. |

No CLI defect, no text left open and no spec inconsistency was found in these cases.

## H1. V-S9 `g3/17`

**Reproduction.**
- The case alone (`v-s.mjs --only V-S9 --cases g3-17`, the CI seed) passes, on Node 25 and on Node 24.
- The whole V-S9 suite with the CI seed and `--jobs 4` reproduces it: 154/155, the same case, the same model
  expectation and the same CLI refusal (`judge-h/vs9-full/v-s9.*`).
- The two runs' decisions files are byte-identical up to act 022. The SDDs the CLI wrote differ only in `at` (the
  act's own time). From act 026 the draws differ. So a V-S9 case is not reproduced by its seed alone: its draw
  depends on the time its acts were run. Where in the draw that enters was not found, and this was not fixed. It is a
  reproducibility defect of the harness, and it shows no fault in the CLI or in the model.

**The act** (`judge-h/vs9-g3-17/case-inputs/`, copied from the reproducing run).
- `026-decisions.json` holds two splits.
- The second, on `{"key": "th:att:#/Mixed:…"}`, has `"attributes": []`. It is V-S9's "invalid split" draw (all of
  the thing's attributes), made on a thing about which, in that act, no attribute is.
- The CLI refuses it E-USAGE, exit 2.

**The text.**
- SDD R-S39, *Decisions*: `splits` is "an array of `{thing, attributes}`, `attributes` a non-empty array of attribute
  keys".
- R-S18: malformed decisions are refused E-USAGE before every other refusal.
- So the CLI is right. The model went on to R-S39's split rule and wanted E-ACC-THING-ACT.

**Fix** (`tools/lib/accept-model.mjs`): a split whose `attributes` is not a non-empty array of strings is a malformed
decision, E-USAGE, exit 2. No message is expected, because the text fixes no detail for it. This adds a check that
was missing; no assertion is weakened.

**Checked again.**
- `judge-h/vs9-g3-17/model-on-026.mjs` on the CI case's inputs: the model now gives E-USAGE (exit 2), and so does the
  CLI. The unfixed model gave E-ACC-THING-ACT, as CI recorded.
- V-S5 and V-S9 with the CI seed and the fixed model: 380/380 and 155/155 (`judge-h/vs9-full/v-s5-v-s9-fixed-model.*`).
  Because the draw depends on time, that run need not have drawn the empty split again. The case's own inputs above
  are the check that it did.

**Not a defect of the text, but worth noting:** the CLI's E-USAGE detail says "[distinct attribute keys]". R-S39
does not say "distinct". No draw reached a repeated key, and it is not judged here.

## H2. V-O sessions 90 and 120

**Reproduction.**
- `v-o10.mjs --seed rc-vo-704f416… --sessions 90,120` on the local build of `bc4dc306` fails both sessions with the
  CI's four clauses (`judge-h/vo/v-o-90-120.*`, recordings in `judge-h/vo/rec/`).
- Locally, session 120 also fails the two split clauses. In CI it failed only the text clause, but its V-O1 failure is
  the same act.
- `v-o10.mjs` itself was not changed.

**What happens** (from a dump of the dialog and the blocks at the Split, made with a temporary copy of the harness,
and from `judge-h/replay-vo.mjs`, which replays a recording on the page):
- In session 120, two sections each show a block for the known thing `ot:Größe 0`:
  - reply 1's section, holding one attribute;
  - reply 2's section, holding `at:Größe 0/Start` and `at:Größe 0/Cost~0Center`.
- **Split…** on the second block lists those two. Cost Center is checked, and **Split** is enabled.
- After **Split**, the dialog closes, no `Split from` block appears, the status message is
  `Choose some but not all of the attributes about this thing.`, and no split act is recorded.
- Session 90 is the same, on `ot:Rack 1`, after an earlier split of that thing made in another section.

**The text.**
- CV-O2, Split…: "**Split** is enabled only when some but not all are checked (SDD R-S39); the moved attributes are
  shown under a new block `Split from {id}`". Each Split act is recorded (CV-O2), and so appears in the export
  (CV-O3).
- RV-O1 fixes the page's status texts, and this text is not among them.
- If the split could not be saved, CV-O3 has the save refuse it with R-S39's E-ACC-THING-ACT row on the split.
- So V-O1 and V-O3 judged correctly. This is a page defect.

**Bug report** (`m7/j-m7-2/`): the schema, the previous SDD and two replies, all extracted byte for byte from the
session 120 recording, with 10 steps in plain words.
- The steps are a shortened form of session 120. The replay script checked them: from a fresh load, with every other
  act of the session skipped (`judge-h/vo/session-120-minimal-skip.txt`), the page shows the defect.
- Neither the recording nor the replay script is needed to use the report.

## Notes

- The CI's `browser-properties/v-o-results.json` is not in `ci-704f416/`: `.gitignore` excludes `v-o-results.json`.
  The failures were read from `failed-jobs.log`, and the sessions were reproduced by seed.
- Because the V-S9 draw depends on the act time (H1), a CI V-S9 failure may not reproduce from its seed alone. Here
  `g3/17` reproduced only in a run of the whole suite (`--jobs 4`), not when run alone.

---

# Task I: the J-M7-2 fix on `b7a1c04f`, and CI session 100

The independent judge (Claude, an agent) wrote this at the direction of Aaron Damiano, registrar, relayed by the
orchestrator. The worktree is `p8-m7judgeI`, from prop-008 `5274a24`, with prop-008 `5026f33` merged in for the CI
evidence in `m7/ci-5274a24/` (that merge adds review files only). The page under test is `dist/index.html`, built by
`node tools/build-site.mjs`: 2,462,434 bytes, sha256 `b7a1c04f49af71d6666e871aa64479d520114d16ec2c702ba7f13627f9cc82eb`.
Both figures match the orchestrator's. For the comparison, page `bc4dc306` was built again from `git archive aadc40e`
(the Task H worktree is gone) and its sha256 checked. The rules were as before: `src/`, `site/`, `aids/` and
`m7/builder-fix.md` were not read (but see *Notes*); the page and `sdd.mjs` ran as black boxes; no Docker,
`git stash`, `node_modules` change or push; no assertion was weakened. **No harness file was changed in Task I**, so
the workflows need not run again on the judge's account. The evidence is in `m7/judge-i/`.

## Summary

**Verdict.** The J-M7-2 fix holds: the bug report's steps now split, and CI 704f416 sessions 90 and 120 pass. On
`b7a1c04f` every run completed and **no page defect was found**. Two failures are left, and both are open in the
text: V-O1 session 60 (Q-M7-1, as before), and **CI session 100**, a new question (I1 below, proposed as
**Q-M7-2**). Session 100 is **not** written up as `j-m7-3`: the page does what one reading of CV-O2 says, and the
harness does what the other says. Page `bc4dc306` already shows it, identically, so the J-M7-2 fix did not cause it.

| Suite | Result on `b7a1c04f` | Evidence |
|---|---|---|
| Runner (W-*), `witness-check`, `registry-check` | 623 pass, 0 fail, 0 pending; both checks ok | `judge-i/runner/` |
| H-O1 | **89/89** (the 86 issued checks and the judge's G2 (a), (b), (c)) | `judge-i/scenes/h-o1.*` |
| H-O3 | **19/19**, W-PRJ-Δ16 with page `96c1b02e` | `judge-i/scenes/h-o3.*` |
| V-S1, browser half (`v-s.mjs --only V-S1`, seed `m7-i-v-s1`) | **441/441**; 431 browser cases | `judge-i/v-s1-browser/` |
| V-O1 / V-O2 / V-O3, n=300, seed `m4-v1.0-vo` | **299/300** / 300/300 / 300/300, no crash; session 60 fails (Q-M7-1) | `judge-i/v-o/v-o10.*` |
| In that run | splits 179/179 recorded and shown under `Split from {id}` with the moved attributes; Reject thing 250 acts, scope (c) 246/246; `g2Survivor` 309 judged, 0 fail; `g2Save` 16 judged, 0 fail; regressions J-M6-1 125/125, J-M6-2 1/1, J-M6-4 25/25, Q-D3 1/1, J-M6-6 1/1, Task-E-105 1/1 | the same |
| Recorded failing seeds, `m4-v1.0-vo` 60, 68, 101, 105, 110, 179, 271 | 6/7; 60 fails (Q-M7-1) | `judge-i/v-o/seeds.*`, `seeds-rec/` |
| CI trial seeds (`rc-vo-b6cd6c4…`) 22, 83, 144, 169, 175, 265, 280 | **7/7** | `judge-i/v-o/v-o-ci-seeds.*`, `ci-rec/` |
| CI 704f416 seeds (`rc-vo-704f416…`) 90, 120 (J-M7-2) | **2/2**; split clauses 3/3 | `judge-i/v-o/v-o-ci704-seeds.*`, `ci704-rec/` |
| J-M7-2's steps, by the judge's replay | **fixed**: the dialog lists Start and Cost Center, Cost Center is checked, **Split** is enabled; after it, no message, and `Split from ot:Größe 0` holds Cost Center | `judge-i/j-m7-2/` |
| Drop-confirm control (n=12, `--control-drop-act confirm`) | fails as it must: V-O1 4/12, every failure on "one act per act-performing action" | `judge-i/v-o/drop-confirm-n12.*` |
| CI 5274a24 session 100 (`rc-vo-5274a24…`), by seed | fails on `b7a1c04f` **and on `bc4dc306`**, with CI's four V-O1 clauses; open in the text (I1) | `judge-i/s100/` |

**Failures, by cause:**
- **Page defect:** none.
- **CLI defect:** none. The CLI is unchanged, and H-S1 was not run, as the brief says.
- **Open in the text:** V-O1 session 60 (Q-M7-1); CI session 100 (I1, proposed Q-M7-2).
- **Spec inconsistency:** none found.
- **Harness defect:** none found, and no harness file changed.

## I1. CI session 100: Reject thing on an earlier reply's thing, when a later reply maps the type to a known thing

**Reproduction.** `v-o10.mjs --seed rc-vo-5274a241ae7cfb24dfc5db15b3d1c3500de021a6 --sessions 100` fails on
`b7a1c04f` with the four clauses CI recorded: "an act changes decisions only for the keys it names", "the decisions
shown are exactly those held", "acts as performed" and "every SDD saved records exactly the decisions held". The last
three follow from the first, at one act. With `--dist` on `bc4dc306`, the same four fail (`s100-b7a1c04f.*`,
`s100-bc4dc306.*`, recordings in `rec-*`). The reply hashes differ from CI's (`ad531a91` there, `af281725` here)
because the prompt names a previous SDD whose save time differs; the case is the same.

**What happens.** `judge-i/s100/replay-s100.mjs` is the Task H replayer with `--to` and `--dump` added. It replays the
recording and prints every item before and after the act. Six steps are enough (`minimal-skip.txt`,
`replay-minimal.txt`). The inputs are in `judge-i/s100/minimal/`, taken byte for byte from the recording.
1. Open `previous.jsonld` as the previous SDD and `schema.json` as the schema. The previous SDD holds the type
   `ot:Person 0`, its thing `ot:Person 0`, and two references, `at:Person 0/Notes` and `at:Person 0/Start`, each
   from `Person 0` to `Person 0`, all accepted by Alice.
2. **Reconsider** `ot:Person 0`. The page records one Reconsider whose keys are the type and both references.
   **Build prompt**.
3. Paste `reply-a.txt` (reply A): one new thing, `t1`, the referent of `ot:Person 0`. Validated.
4. Type `Ж. Тестер 😀`. **Accept** Notes (on reply A).
5. Paste `reply-b.txt` (reply B): no new thing; `ot:Person 0`'s referent is the known thing `ot:Person 0`. Validated.

Before the act, the page shows two sections. Reply A's (`af281725`) holds `t1`'s block, with no item in it, and
Notes under its references, `Accepted by Ж. Тестер 😀`. Reply B's (`83dd4520`) holds the known block `ot:Person 0`
with the type in it, and Start; both read the Reconsidering text.

6. **Reject thing** on reply A's `t1`.

The page then shows `ot:Person 0` as `Rejected by Ж. Тестер 😀` and Notes as `Carried. The acceptance by Alice from
the previous SDD is what will be saved.` Start is unchanged. Reply A's section is gone. The export records a Clear
decision on Notes, then a Reject of `ot:Person 0` on report `83dd4520` (B), both at the click. The harness expected no
item to change (`items: []`, `carried: []`, `scopeC: []`). The same replay on `bc4dc306` prints the same, byte for
byte (`replay-to-37-bc4dc306.txt`).

**The text.** CV-O2's Reject thing scope reaches "(a) the type whose referent T is, if any"; and "when T is a type's
referent", (c) every reference with that type at an end, reconsidered and not rejected, where "one with a decision
in this session has it cleared". The earlier paragraph says it "also rejects each carried item the previous SDD holds
about the thing (the thing a reply's type takes again, or a known thing)". The text does not say whether reply A's
`t1` is still `ot:Person 0`'s referent once reply B covers the type and names another thing.
- **Reading A (the harness's).** An item is shown "exactly once, with one reply". An undecided type is shown with
  "the latest validated reply that covers it, the reply an act on it takes", here B. In B the type's referent is the
  known thing, and "any other CheckReport is a different reply and inherits nothing from an earlier one". So A's `t1`
  is no type's referent, and nothing is in scope: (a) and (c) do not apply, and Notes, a reference, is not in (b).
- **Reading B (the page's).** A is still a validated reply; in A the type's referent is `t1`, "the thing a reply's
  type takes again". So (a) reaches the type: carried, reconsidered and covered by a validated reply, it is rejected.
  (c) reaches Notes and Start. Notes, accepted in this session, has its decision cleared, which gives the Carried
  text, as W-PRO8-Δ12 shows for `at:Person/Manager`. Start, reconsidered and undecided, is left as it is.

Under reading B, each of the page's three results is what CV-O2 says. Under reading A, both of the page's changes are
wrong and the harness is right. The judge leans to A: the type is shown inside the known thing's block in B's
section, its Reject is recorded on B, and A's `t1` block held no item. But the scope paragraph names no reply, so
this is a question for the registrar, not a defect. **Proposed Q-M7-2:** when a later validated reply covers a type
and names another referent, does Reject thing on an earlier reply's thing, which was that type's referent there,
still reach the type and its references? A ruling for A makes session 100 a page defect, to be written up as J-M7-3
from `judge-i/s100/minimal/`. A ruling for B makes it a harness defect in `v-o10.mjs`'s scope model.

## I2. The J-M7-2 fix, and one observation

- J-M7-2's steps, replayed from the Task H recording with the Task H skip list, now split. The dialog lists
  `at:Größe 0/Start` and `at:Größe 0/Cost~0Center`; Cost Center is checked; **Split** is enabled. After **Split**
  the message is empty, `ot:Größe 0` in section `baaa9b78` holds Start, and `Split from ot:Größe 0` in that section
  holds Cost Center. The full session 120 replay gives the same. The session 90 replay stops at its merge events,
  which the replayer does not support; session 90 passes by seed in V-O.
- **Observation, not judged.** After the split, section `8575aebd` shows an empty `Split from ot:Größe 0` block as
  well. That section is reply 1's, which also shows the known block `ot:Größe 0` with one other attribute. CV-O2 says
  the moved attributes are shown under a new block `Split from {id}`. It does not say in which sections the split of
  a known thing shown in several sections appears, nor whether an empty one is shown. No clause fails on it. It is
  the same ground as Q-M7-1: where a known thing's act is anchored across sections.

## Notes

- **A slip of the judge's.** A `grep` for `Q-M7-1` over `m7/` printed three lines of `m7/builder-fix.md` (its lines
  243, 319 and 335, which say that Q-M7-1's section-display point and J-M7-1 are unchanged). The file was not opened,
  and those lines play no part in any classification here.
- V-O was run at n=300 with the seed `m4-v1.0-vo`, as asked. The CI seed `rc-vo-5274a24…` was run for session 100
  only.
