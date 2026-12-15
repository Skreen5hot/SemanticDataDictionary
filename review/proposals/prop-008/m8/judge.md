# Judge: independent coverage for the registrar's review of `c9204a6` (Task J)

The independent judge wrote this: Claude, an agent, working at the direction of Aaron Damiano, registrar, as relayed
by the orchestrator (also Claude, an agent). The worktree is `C:/Users/aaron/sdd-wt/m8judge`, branch `p8-m8judge`,
from prop-008 `5b46b00`. The page under test is `dist/index.html`, built by `node tools/build-site.mjs`: sha256
`b7a1c04f49af71d6666e871aa64479d520114d16ec2c702ba7f13627f9cc82eb`, the page the registrar reviewed. Its sha256 was
checked before every browser run. The CLI is `src/cli/sdd.mjs` at `5b46b00`.

The evidence is in `m8/judge-j/`. Task F to I's notes stay in `m7/judge.md`.

The judge's rules were unchanged:
- `src/`, `site/` and `aids/` were not read, nor `m7/builder-fix.md`, `m6/builder*.md` or anything named
  `m8/builder*`. The page and `sdd.mjs` ran as black boxes.
- Docker was not started. Nothing was pushed or merged. No `node_modules` was touched, and `git stash` was not used.
  Playwright 1.56.1 (Chromium 141) came from `C:/Users/aaron/sdd-wt/node_modules`, as in earlier tasks.
- No assertion was weakened to get a pass. Where an expectation changed, the change cites the text.
- Q-M8-1 to Q-M8-5 (`m7/spec-open-questions.md`) are not ruled. No open case is judged; every case that reaches one is
  counted apart.

Two sub-agents did parts of the work. Both were Claude agents that the judge started, with the same rules. One did
V-S9 (J4). The other did V-O (J3, and the V-O halves of J5 and J6). The judge read their reports and evidence summaries, checked that their files pass
`node --check`, sent the V-O agent back once (see J3), and takes responsibility for both. The judge did not re-read
every line of their diffs.

## Summary

**Verdict.** The coverage the brief asks for is in place, and it bites. On page `b7a1c04f`:
- every new or restated check that the text says the page must now meet fails;
- every control passes;
- every other failure follows from one of the registrar's rulings.

The CLI at `5b46b00` already meets W-CS6-Δ105 and W-CS6-Δ106. A mutant CLI that names the first reference fails
W-CS6-Δ105. No harness defect is left that the judge knows of. Six points in the text are put as questions; none is
judged.

| Suite | Result | Evidence |
|---|---|---|
| Runner (W-*), CLI at `5b46b00` | **641 pass, 0 fail**: 616 issued + 25 new (Δ105, Δ106, SDD §11's ten files) | `judge-j/runner/run-witnesses.txt` |
| Runner, mutant CLI (first reference keys the refusal) | 636 pass, **5 fail**: W-CS6-Δ105 (a), (c), its control, Δ103 (b), (i) | `judge-j/runner/mutant-first-key.*` |
| H-O1 on `b7a1c04f` | **87/102**, 1 counted apart. All 15 failures are page defects under the rulings: 10 of the 13 new checks, and the 5 restated merge-note scenes | `judge-j/scenes/h-o1.*` |
| H-O3 on `b7a1c04f` | **19/19**, W-PRJ-Δ16 on page `96c1b02e`, which the harness built from `b6cd6c4` and checked by sha256 | `judge-j/scenes/h-o3.*` |
| V-S1, browser half (seed `m8-j-v-s1`) | **all ok, exit 0**; 431 browser cases, 40/40 saved bytes equal the CLI's | `judge-j/v-s1-browser/` |
| H-S1 V-S9 (seed `m8-j-vs9`), two runs | V-S9 **130/130**, *V-S9 default time* **26/26**, V-S5/V-S6 G4 155/155 each. The draws are identical across a clock 3.6 years ahead and another time zone | `judge-j/vs9/` |
| V-O1 / V-O2 / V-O3, n=300, seed `m4-v1.0-vo` | **192/300** / 300/300 / 300/300, no crash. Every V-O1 failure is a page defect under J-M7-3, Q-M7-1 A, Q-M7-2 A or Q-M7-3 B | `judge-j/v-o/vo-n300.json`, `vo-m4-rerun-after-fixes.json` |
| V-O, recorded seeds (m4 7, CI b6cd6c4 7, CI 704f416 2, CI 5274a24 1) | V-O1 2/7, 2/7, 0/2, 0/1; V-O2 and V-O3 all pass. Every failure is classified below | `judge-j/v-o/vo-m4-recorded.json`, `vo-rc-*.json` |
| V-O pins: session 60, CI 100, J-M7-3 (a), (b), control (c) | 60, CI 100, (a), (b) **fail**; (c) **passes** | the same |
| Drop-confirm control (n=12) | fails as it must: "one act per act-performing action" fails in exactly the 8 sessions with a Confirm assessed | `judge-j/v-o/vo-control-drop-confirm.json` |

**Failures on `b7a1c04f`, by cause:**
- **Page defects under the registrar's rulings:** all of them (detail in J5 and J6).
  - J-M7-3, scope across sections.
  - Q-M7-1 A, widened to splits and confirmations: where an act on a thing is made.
  - Q-M7-2 A: Reject thing reaches a type only on its effective referent.
  - Q-M7-3 B: the neutral merge note, and the chooser that follows it.
  - The registrar's §5: a cleared relation choice is restored.
- **CLI defects:** none.
- **Harness defects:** none left. Those found and fixed are listed in *Harness defects fixed*.
- **Open in the text, counted apart:**
  - V-O counts these cases apart: Q-M8-2 (145 notes, 224 two-referent pairs), the Q-M8-5 pointer wording (48), and a
    known survivor of merges made in two sections (7).
  - V-S9 drew the Q-M8-1 shape 0 times.
  - The last step of W-PRO8-Δ22 (c) cannot be followed on this page; it is counted apart (question 4).
- **Spec inconsistencies:** two are put as questions (3 and 4).

## J1. Runner checks: W-CS6-Δ105, W-CS6-Δ106 and SDD §11's ten files

The new checks in `tools/run-witnesses.mjs` follow W-CS6-Δ104 (c). They were written from the witness text at
`5b46b00`. The texts used are:
- R-S39's clause on two unresolved `{key}` references: the refusal is keyed by the earlier key in JS string order,
  whichever reference comes first;
- W-CS6-Δ105 and W-CS6-Δ106;
- SDD §11, *Added 2026-12-14 on the registrar's review of `c9204a6`*.

Each refusal is checked by its exit code, its `{code, key}`, a message that is not F3's, and an empty output path.
Each file is checked by its bytes, rebuilt from the text, and its sha256 prefix.

- **Static key order.**
  - `th:at:Organization/Location` and `th:at:Organization/Cost Center` each sort before `th:at:Organization/Name` in
    UTF-16 code units.
  - W-CS6-Δ21's SDD writes exactly `ot:Organization` and `th:at:Organization/Cost Center`, so `Name` and `Location`
    resolve to no thing of the act.
- **W-CS6-Δ105, both orders.**
  - (a) and (b): `[{key: Name}, {key: Location}]` and the reverse are keyed `Location`.
  - (c) and (d): W-CS6-Δ97 (b)'s act with `[{key: Name}, {key: Cost Center}]` and the reverse are keyed `Cost Center`.
  - Two controls are the W-CS6-Δ103 (a)/(b) shape: when one reference resolves and one does not, the unresolved one
    keys the refusal, although the other key is earlier.
- **W-CS6-Δ106.**
  - A static check: B's report is bound to `minimal/sdd-thing-ice.jsonld`, and the known thing is classed information
    content.
  - The act gives `minimal/sdd-org-cc-ice-confirmed.jsonld` (`8830a6a4`) byte for byte. Every fact the witness states
    is also asserted, including the confirmation `{by, at}` and B's provenance.
  - (b): with no confirmation, the act is refused E-ACC-UNCONFIRMED on the known key, and nothing is written.
  - A control: W-CS6-Δ104's act still gives `minimal/sdd-org-merged-known.jsonld`.
- **SDD §11's ten files.** Each is rebuilt from the text, chained through C-S3 and C-S4 where §11 says it is made
  that way, and checked against its sha256 prefix:
  - reply C, `191cde8a`, and its report, `bfc81237`;
  - `prompt-org-name-cc-known.txt`, `94fb1a4a`: one batch, 3 DATA lines, KNOWN THINGS `ot:Organization` and the
    Cost Center thing, and the `previous:` line;
  - replies A and B, `046be4ad` and `c2f5aa15`, and their reports, `c4f37d22` and `578b17e5`;
  - `proposal-person-known.txt`, `44eee595`, rebuilt from `proposal-person-b` with the stated changes, then
    `JSON.stringify(…, null, 2)` and a final newline;
  - its report, `6013b7d1`.

**Results.**
- **641 pass, 0 fail** on the CLI at `5b46b00`. The CLI already names the earlier key.
- **The coverage bites.** `judge-j/runner/mutant-first-key.mjs` wraps the real CLI and rewrites each
  E-ACC-THING-ACT key to the pair's first `{key}`. With it, the runner gives 636 pass and 5 fail:
  - Δ105 (a) and (c);
  - the Δ105 control on Δ103 (b);
  - Δ103 (b) and (i).

  Δ105 (b) and (d) pass under the mutant, as they must: there the earlier key is also the first.

The model's twin, `tools/lib/accept-model.mjs`, follows R-S39's new clause. Two unresolved `{key}` references now give
`fk` of the earlier key in JS order. They were counted as ambiguous before. A `{key}` paired with a `{report, id}` is
still counted apart (Q-M8-1).

## J2. H-O1 and H-O3 scenes

All scenes were written from §13's scene texts, CV-O2 and the UI contract's rows of the review (`harness/UI-CONTRACT.md`,
*The registrar's review of `c9204a6`*). Locators come from those rows only.

**New scenes in `harness/h-o1.mjs`.** There are 13 checks:
- W-PRO8-Δ18;
- W-PRO8-Δ19 (a) and (b);
- W-PRO8-Δ20 (a) and (b);
- W-PRO8-Δ21 (a), (b) and (c);
- W-PRO8-Δ22 (a), (b) and (c);
- W-PRO8-Δ23.

Each follows its scene's steps in order and judges every observable the text names:
- the sections and their order, and the kept-for-acts text;
- blocks by section and `data-thing`;
- merge notes, by text and count;
- the merged-from, split-elsewhere and confirmed-elsewhere texts, each name a quoted element;
- the links and what they focus (in view and focused);
- which controls are absent;
- the decisions;
- the exported acts, by kind, keys, name and click window;
- the save, byte for byte except `at`.

Some points need care:
- **W-PRO8-Δ23** automates the Relation-choice clearing at step (3). Cost Center's item must hold
  `The relation for at:Organization/Cost Center was cleared: it no longer fits.`, both choosers must be absent, and the
  export must hold no act for the clearing. At (4) the choosers return reading `No relation` ("the cleared choice is not
  restored"). Which block holds the note at (2) is not judged (Q-M8-2); the note is found by `merge-note` alone.
- **W-PRO8-Δ22 (c), last step.** **Reject thing** on A's `t2` is pressed only if A's section shows it. If not, the step
  is counted apart and not judged (question 4).
- **W-PRO8-Δ21.** "Nothing changes" is judged over every item on the page: each item's decision before and after
  the click, and the export's act count.

**Restated texts.**
- **The merge notes.** These take the undetermined text
  `{a} and {b} are to be merged; the key they will be saved as is not yet determined.` where the restated scene says,
  and the determined text where it names the survivor:
  - W-PRO8-Δ14: after the merge, and after Reject thing;
  - W-PRO8-Δ16: after the merge and after Accept `ot:Organization`, determined after Cost Center's Accept;
  - W-PRO8-Δ17: after the merge, and in N's kept section;
  - W-PRO1-Δ21 (b): A's note, unchanged after the three Accepts;
  - W-PRO1-Δ22: after the recheck, determined after the three Accepts.
- **The 14 control states.** Under the registrar's §5, each control a scene names is now judged as absent, present
  and disabled, or present and enabled (`ctl`, `ctlIs`, `gatedIs`, `ctlOf`). Each scene's restatement note is
  followed:
  - W-PRO1-Δ8, Δ9, Δ12, Δ27;
  - W-PRO7-N, W-PRO7-Δ2;
  - W-PRO8-N, Δ1, Δ3, Δ4;
  - in H-O3, W-PRJ-Δ4, Δ8, Δ11, Δ13.

  Where a scene says why a control is disabled (Your name empty), the name-required description is also required.

  Some of the 14 needed no change, because the check already demanded the stated state:
  - W-PRO7-N: `RELAY_REQUIRED` already required the decide controls enabled.
  - W-PRJ-Δ13: **Reconsider** was already required visible and enabled.
  - W-PRJ-Δ8 and Δ11: **Discard draft** was already required enabled.

  "No control continues it (absent)" in W-PRJ-Δ8 and Δ11 now also fails on a disabled continuing control. Until now
  only enabled ones were seen.

  W-PRJ-Δ4 now requires **Open schema** present and enabled and **Save SDD** present, and does not judge whether
  **Save SDD** is enabled.

**A coverage gap found and fixed.** W-PRO1-Δ8 had no scene in H-O1. It now has one, written from its restated
text:
- the bulk control is present and disabled while Your name is empty, with the gate's text;
- `Accept all 1 validated` turns enabled after "Dana";
- the bulk accept is made, and the facts of the save follow.

**On `b7a1c04f`.**
- Of the 13 new checks, W-PRO8-Δ21 (b) and Δ22 (c) pass; both are controls. The other 10 fail (J5).
- W-PRO1-Δ8 and the control-state restatements pass. Those restatements make loose wording exact; the text does not
  say that the page must change there.
- The five restated merge-note scenes fail on their notes, as Q-M7-3 B says they must.

## J3. V-O (`harness/props/v-o10.mjs`, `tools/lib/accept-model.mjs`)

The V-O agent brought V-O1 to the text:
- **Q-M7-1 A, widened.** V-O1 now judges:
  - where an act is made (madeIn);
  - one merge note per merge (oneNote);
  - the survivor's section and no block for the thing merged away (survivorSection);
  - the split-elsewhere and confirmed-elsewhere texts, and the sections those acts keep (sectionGoes).
- **Q-M7-2 A and J-M7-3.** Reject thing's scope is computed from every item's current assignment, whatever section
  shows it, and reaches a type only on its effective referent (rtScope).
- **Q-M7-3 B.** The note's text is judged by the survivor's state (noteText, noteKey, noteBlock), and so is the
  Relation chooser. A cleared choice must show CV-O2's text and leave no act.
- **V-O1's extensions.** The new scenes are pinned. The known phase now accepts a subset of items first, so that a
  known block appears in two sections.

**Known things in several replies (n=300).**
- 117 sessions ran the known phase (990 known steps).
- In 74 sessions a known thing was named by two or more replies.
- 211 observations showed one known block in two sections.
- Acts on a known thing shown in two or more sections: 29 Reject thing, 21 merges, 10 splits and 6 Confirm assessed,
  across 36 sessions.
- 176 observations were of an act whose section shows no item (39 confirm, 68 split, 69 merge, in 47 sessions).

**Pins.** These are regressions, with a control:
- session 60 (Q-M7-1);
- CI session 100 (Q-M7-2; seed `rc-vo-5274a241…`);
- the registrar's J-M7-3 reproduction, W-PRO8-Δ22 (a) and (b), scripted;
- control: W-PRO8-Δ22 (c), reply-local ids.

**One loosening, checked and narrowed.** The V-O agent's first pass changed one rule: through a standing merge, Reject
thing may also clear a reference or containment item, beside rejecting or reconsidering it. The judge sent the agent
back to remove any change the text does not support.

The agent kept the change but narrowed it to the text. CV-O2 says (c)'s items are "reconsidered, not rejected: … one
with a decision in this session has it cleared, as Clear decision does" (`spec/sdd-operator.md` lines 201–209). So the
clearing is admitted only:
- for a reference or containment item;
- with an end whose type's effective referent is T, or a thing merged with T (`endOfT`, lines 1030–1036 of the file).

The narrowed rule fails one more session, 196. There the page cleared a self-reference whose type's effective
referent is another reply's `t1`: a Q-M7-2 A page defect, since (a) and (c) apply only on the effective referent (line
221). That is why V-O1 is 193/300 in `vo-n300.json`, which ran before the narrowing, and 192/300 with it.

## J4. V-S9 in H-S1, reproducible from the seed alone (`harness/props/v-s9.mjs`)

- **Own attributions.** Outside the default-time set, every entry, merge, split and confirmation of the act carries
  its own `by` and `at`. Each `at` is drawn from the seed (`drawOwnAt`, 2020–2025), never from the clock.
  - In 104 sequences and 772 acts, there were 15,583 own attributions and 0 fallbacks to the act.
- **V-S9 default time.** This is a fixed, named set: case indices with i mod 5 = 4, 26 of 130 here (20 G1, 6 G3).
  - In it, half of the attributions are left to the act: 1,958 fallbacks in 57 acts, and 221 acceptances taken from
    the act.
  - It is reported apart, as `V-S9 default time`, with its own clauses:
    - each `at` taken from the act has the fixed form and the act's `by`, and lies within the command's run;
    - every fallback in one act has one `at`.
  - Before each act in this set, the harness waits until the clock is in a later second than the end of the case's
    last act.
- **The CI inputs.** ci-704f416's V-S9 `g3/17` inputs (`m7/judge-h/vs9-g3-17/case-inputs/`) are replayed as
  `reg-ci704-g3-17`, with their sha256s pinned, and pass.
- **Reproducibility.** The seed was `m8-j-vs9`. Run 2 ran under a clock about 3.6 years ahead and the time zone
  `Pacific/Kiritimati` (`skew-clock.cjs`).
  - Both sets' draw digests are identical: V-S9 `22a3f6ff…`, default time `469a4878…`.
  - The own set's output digest is identical (`6cf514e6…`).
  - The default set's outputs differ in 19 cases, as they must: they hold the act times.
  - (`compare.mjs`, `compare.txt`.)
- **Coverage.**
  - Survivors by rule in the own set: (1) 44, (2) 14, (3) different `at` 7, (4) 20. The default set adds 1 case of (3)
    with an equal `at`.
  - Two unresolved `{key}` references were drawn once. This is thin, and W-CS6-Δ105 in the runner covers both orders
    exactly.
  - The Q-M8-1 shape was drawn 0 times, and is not judged.
- **A harness defect fixed.** The draws used one branch counter shared across cases. With `--jobs 3`, the order in
  which cases finished could change another case's draws. Each case now counts its own branches.

## J5. The coverage bites on `b7a1c04f` and the CLI at `5b46b00`

Every check that the text changed fails on the old page, and every control passes.

| Ruling | Fails on `b7a1c04f` (expected) | Passes (controls) |
|---|---|---|
| J-M7-3 (scope across sections) | W-PRO8-Δ22 (a), (b): Cost Center stays undecided; one act, not two. V-O pins (a), (b). V-O1 "Reject thing rejects the items about the thing", 9 sessions in another section | W-PRO8-Δ22 (c)'s judged steps; V-O pin (c) |
| Q-M7-1 A, widened | W-PRO8-Δ18, Δ19 (a), (b), Δ20 (a), (b). V-O1 madeIn 9, oneNote 17, survivorSection 23, splitElsewhere 21, confElsewhere 13. Session 60 | — |
| Q-M7-2 A | W-PRO8-Δ21 (a), (c): Reject thing on A's `t1` rejects the type and changes eight items. V-O1 same-section misses (6 sessions), rtScope (sessions 68, 78, 196). CI session 100 | W-PRO8-Δ21 (b) |
| Q-M7-3 B | W-PRO8-Δ23 (1) and (5): the note names a key before any acceptance. W-PRO8-Δ18, after the merge. Restated W-PRO8-Δ14, Δ16, Δ17, W-PRO1-Δ21 (b), Δ22 (see J6). V-O1 noteText 876 in 82 sessions, noteBlock 9, chooser 285 | W-PRO8-Δ23 (2), (3): the determined texts, and the clearing at (3) |
| §5, the cleared relation | W-PRO8-Δ23 (4): Cost Center's chooser comes back reading `bfo:BFO_0000178 (has continuant part)`; V-O1 "relations change only on the Relation act", 4 (sessions 37, 134, 187) | W-PRO8-Δ23 (3): the relation-cleared text and no act |
| W-CS6-Δ105 (CLI) | the mutant CLI: Δ105 (a), (c) and the control | the CLI at `5b46b00`: 641/641 |

**No gap was left.** These pass on the old page, and the text does not say that the page must change them:
- W-PRO8-Δ21 (b) is a control. Its text says that A still governs the type.
- W-PRO8-Δ22 (c)'s steps up to the last are a control.
- The clearing at W-PRO8-Δ23 (3) was checked only by hand until now (orchestrator §5). The page already clears the
  choice, with no act.

## J6. Baselines on `b7a1c04f`, every failure classified

**H-O1, 87/102, 1 counted apart** (`judge-j/scenes/h-o1.log`, `.json`). Every failure is a page defect under a
ruling:
- **Q-M7-3 B, 5 restated scenes.** The page shows a determined note where the text says the survivor is
  undetermined:
  - W-PRO8-Δ14 (`t2 and t1 will be saved as ot:Organization.` before any acceptance);
  - W-PRO8-Δ16 (after the merge and after Accept `ot:Organization`);
  - W-PRO8-Δ17 (`… will be saved as th:at:Organization/Cost Center.`, with no Accept);
  - W-PRO1-Δ21 (b);
  - W-PRO1-Δ22.

  The later steps of Δ16 and Δ17 also fail, on the sections Q-M7-1 A keeps.
- **Q-M7-1 A, widened: W-PRO8-Δ18, Δ19 (a), (b), Δ20 (a), (b).**
  - The earlier section is dropped, so there is no kept-for-acts text and no pointer, link or authoritative block
    there.
  - In Δ18 the later reply shows the merge note, with Clear decision, Reject thing and Merge with…, on its own block.
  - In Δ19 (a) the later reply shows a full "Split from" block with Clear decision and Reject thing. In Δ19 (b) it
    shows an empty one.
  - In Δ20 (a) the later reply's known block shows the confirmation and the information-content text. Δ20 (b) cannot
    start: A's section, with the confirmation to clear, is not shown.
  - Δ18 also fails Q-M7-3 B: its note is determined after the merge.
- **Q-M7-2 A: W-PRO8-Δ21 (a), (c).** Reject thing on A's `t1` rejects `ot:Person`, reconsiders the five attributes,
  clears Manager to Carried, shows the stale-prompts text, and records 7 acts. The text says that nothing changes.
  Δ21 (b), the control, passes.
- **J-M7-3: W-PRO8-Δ22 (a), (b).** Name is rejected; Cost Center, in the other section, stays undecided; one act, not
  two. This is the registrar's reproduction. Δ22 (c), the control, passes in every step it judges; its last step is
  counted apart (question 4).
- **Q-M7-3 B and §5: W-PRO8-Δ23.**
  - (1) and (5): the note names a key while the survivor is undetermined.
  - (4): Cost Center's chooser comes back holding the cleared choice `bfo:BFO_0000178 (has continuant part)`.
  - (2), (3) and (6) pass, the clearing at (3) and its lack of an act included.

**H-O3, 19/19** (`judge-j/scenes/h-o3.*`). This includes the restated W-PRJ-Δ4, Δ8, Δ11 and Δ13, and W-PRJ-Δ16 on
`96c1b02e`.

**V-O at n=300 (`m4-v1.0-vo`).** V-O1 failed in 108 of 300 sessions (192/300 pass). Every failure clause belongs to
one of the following classes. The generic clauses were traced by script: each failure's key fails a Reject thing
clause in the same session, at the same or an earlier step.
- **Q-M7-3 B, page defects.**
  - **noteText, 876 failures in 82 sessions.** Each is an undetermined note that names a key. Every determined note
    passes.
    - 855 are undetermined because a reference does not resolve: no item accepted on that reply names the thing, or
      no mapping names it.
    - 21 are pairs of two referents (sessions 5, 91 and 245), which lines 329–331 make undetermined.
  - **noteBlock, 9** (sessions 47 and 294). The note is on `t2`'s block, but R-S39 keeps `t1`, as proposed.
  - **The chooser, 285** (sessions 58, 93, 101, 126, 129, 139, 177, 183 and 271). 275 cases should have no chooser.
    10, in session 101, should have one: there the type's effective referent is another reply's `t1`.
  - **"Relations change only on the Relation act", 4** (sessions 37, 134 and 187). The chooser went away on a merge
    or Accept, with "The relation for {key} was cleared" shown, and came back holding the old relation. Line 354
    says "a choice it held is cleared". This is the same defect as W-PRO8-Δ23 (4).
- **Q-M7-1 A (widened), page defects.**
  - madeIn, 9: sessions 42, 60, 95, 162, 175, 203, 205, 210 and 271.
  - oneNote, 17.
  - survivorSection, 23: sessions 5, 11, 33, 60, 105 and 223.
  - splitElsewhere, 21: 11 sessions. The page shows a second "Split from" block with Clear decision and no pointer.
  - confElsewhere, 13: sessions 51, 60, 145, 165 and 205. The page shows two confirmations of one known thing.
- **mergedInto, 18 (session 32): page defect, cause not visible from outside.** Blocks for
  `th:at:Rack 0/Label 🏷` say they are merged into `t1` of Reply `931e0fbf`. No merge note names that key; the only
  merge there is `ot:Rack 0` with `t1`.
- **Reject thing missed an item currently about T, 19 failures.**
  - J-M7-3, an item in another section: sessions 2, 6, 51, 86, 116, 132, 198, 210 and 228.
  - Q-M7-2 A, the same section: sessions 48, 58, 198, 205, 210 and 271. In each, the item's current proposal is
    about T, but its carried record is about another thing.
- **Reject thing changed items outside its scope (rtScope 7, actKeys 10).**
  - Sessions 58, 71, 138 and 151: an item in a "Split from T" block was rejected. This is a page defect: CV-O2 (b),
    "after a split of T, not the attributes moved", lines 228–229.
  - Sessions 68 and 78: page defects under Q-M7-2 A.
  - Session 48 reaches a point the text leaves open (question 2). It is counted with the failures, but the judge does
    not call it a defect.
- **Generic clauses, all cascades of the Reject thing failures above:**
  - the decisions shown, 72 of 72;
  - an act changes only the keys it names, 10 of 10;
  - every SDD saved, 6 of 6;
  - one act per act-performing action, 3 of 3 (session 78).

**Recorded seeds.**
- **m4:**
  - 60 fails on Q-M7-1 A.
  - 68 fails on Q-M7-2 A.
  - 101 fails on Q-M7-3 B.
  - 105 fails on Q-M7-1 A.
  - 110 and 179 pass.
  - 271 fails on Q-M7-3 B, Q-M7-1 A and Q-M7-2 A, plus cascades.
- **CI b6cd6c4:**
  - 22 fails on CV-O2 (b), J-M7-3 and Q-M7-1 A.
  - 83 and 144 pass.
  - 169, 175 and 265 fail on Q-M7-3 B.
  - 280 fails on Q-M7-1 A.
- **CI 704f416:**
  - 90 fails on Q-M7-1 A and Q-M7-3 B.
  - 120 fails on Q-M7-1 A.
- **CI 5274a24:** 100 fails on Q-M7-2 A, plus cascades. The type and Notes are changed outside the scope.

The older regression lists still fail only in sessions that fail the Task J clauses above:
- J-M6-1, 52 of 125;
- J-M6-4, 12 of 25;
- Q-D3 [68], Task-E-105 [105], J-M6-2 [209] and Q-M7-1 [60].

J-M6-6 passes.

**V-S1 browser half.** All ok, exit 0, with seed `m8-j-v-s1`. 431 browser cases ran, and 40/40 saved files equal the
CLI's bytes (`acceptance.at` masked). The network guard log is empty.

## Harness defects fixed

1. **H-O1 had no scene for W-PRO1-Δ8.** A coverage gap; added (J2).
2. **H-O3's not-continued check saw only enabled controls.** A disabled control that continues a draft passed.
   Fixed (W-PRJ-Δ8, Δ11).
3. **H-O1's `blockView` could match a split block.** It matched by `data-thing` alone, and it removed only the
   `go-to-merge` link from a note's text. It now skips `data-split-from` blocks and removes any `go-to-*` link. No
   earlier result changes, because no earlier scene shows a split block and a block of the same thing together.
4. **One of the judge's own new checks was too strict.** W-PRO8-Δ22 (c) required the exported Clear decision acts to
   carry no `decision` field, which the text does not say. It now judges their kind and key only. This was fixed
   before the baseline.
5. **`accept-model.mjs`** counted two unresolved `{key}` references as ambiguous. It now applies R-S39's new clause
   (J1).
6. **V-S9's shared branch counter** (J4).
7. **V-O, found by the V-O agent:**
   - Reject thing's scope now includes the carried items the previous SDD holds about T (line 187). Without them, the
     harness wrongly failed the page in sessions 2, 3 and 11; the page agrees in all 110 such cases.
   - The merge dialog's chosen thing is read from the radio value. Ambiguous cases went from 61 to 0.
   - Scripted pins read their fixtures with LF line endings, as committed.
   - `mergedFrom` allows one pointer per merge into a survivor.
   - A split's new thing is scoped by its own split act, so two splits of one thing are two new things.
   - Two-referent pairs, Q-M8-5 wording and known survivors of merges made in two sections are counted apart.
   - The through-merge (c) form is narrowed (J3).
   - Failure details show the model's view; this changes no judgement.

## Questions on the text (not fixes; none is judged)

1. **Carried items held about T.** Line 187 reads "each carried item the previous SDD holds about the thing". Line 228
   reads "currently about" as the proposal currently shown. These differ when a later reply says the item is about
   another thing. V-O uses both together, and the page agrees 110 of 110 times. Which governs?
2. **V-O session 48.** An attribute was moved to "Split from t1", and the previous SDD held it about T. Does (b)'s
   "after the session's merges and splits" win over line 187?
3. **A known survivor of merges made in two sections (V-O session 223).** Lines 320–322 say a known survivor's block
   in another section holds no merge note and offers no act. That cannot hold when the survivor also has its own
   merge in that section. Which rule governs?
4. **W-PRO8-Δ22 (c), last step.** It presses **Reject thing** on A's `t2` after Name is rejected. Name is not accepted,
   so by CV-O2 it is shown with B, the latest reply that covers it (lines 238–239). A's section then holds no item
   and no act on its things, so it goes (lines 252–253). Does the scene mean the step to be made before A's section
   goes, or should it be dropped? The judge counts it apart; every other step of (c) is judged.
5. **Through a merge.** Do (a) or (c) reach a type whose effective referent was merged into T? V-O admits only (c)'s
   clearing there, as in J3.
6. **V-S9 default time.** Must acts in the default-time set run in distinct seconds? Or may the draws depend on the
   outputs only through their time-free parts? And how do the drawn own times relate to the act's time: must they
   precede any possible run? The harness waits for a new second and draws 2020–2025. The text does not say which it
   intends.

The **Go to the split** and **Go to the confirmation** clauses were judged 0 times in V-O, because page `b7a1c04f`
shows neither link. The H-O1 scenes W-PRO8-Δ19 (a) and Δ20 (a) judge both links once a page shows them.

## Not verified

- No run on a corrected page. Task K runs everything on the builder's page.
- The full H-S1 was not run. Only its V-S9 (with V-S5 and V-S6 on G4) was run, twice, and V-S1's browser half.
- The CI workflows were not run on the changed harness, and nothing was pushed.
- V-O's classification of each failure rests on the V-O agent's tracing. It traced sessions 2, 6, 32, 37, 48, 58,
  68, 71, 78, 134, 138, 151, 187, 196, 205 and 223, and checked the cascades by script. The judge did not trace them
  again.
