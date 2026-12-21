# Judge: independent coverage for the registrar's review of `c9204a6` (Task J)

*Task K, phase 1 (the harness brought to the spec delegate's answers, run on the builder's page `71d4f8cf`), is at
the end of this file.*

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

# Task K, phase 1: the harness brought to the spec delegate's answers, and the builder's page `71d4f8cf`

The independent judge wrote this: Claude, an agent, working at the direction of Aaron Damiano, registrar, as relayed
by the coordinator (also Claude, an agent). The worktree is `C:/Users/aaron/sdd-wt/m8judgek`, branch `p8-m8judgek`,
from prop-008 `2c9ccba` (the spec delegate's answers to the judge's Task J questions, merged). The page under test is
the builder's corrected page, `dist/index.html` built by `node tools/build-site.mjs`: sha256
`71d4f8cfdb90604ab52a92b56bf1a602e86c81a0cfd33c4ac04fb8b00f0e2741`, checked when the phase began and again at its end; it was
not rebuilt in between. The CLI is
`src/cli/sdd.mjs` at `2c9ccba`. The evidence is in `m8/judge-k/`.

The rules were those of Task J. `src/`, `site/`, `aids/`, `m7/builder-fix.md` and `m8/builder*` were not read; the
page and the CLI ran as black boxes. No `git stash`, no change to `node_modules`, no Docker; nothing was pushed or
merged. No assertion was weakened to get a pass: each change below cites the text or the delegate's answer, and each
case the text leaves open is counted apart, with either outcome admitted only in a form the text allows. No sub-agent
was used in Task K.

During phase 1 the coordinator said that the page had changed (prop-008 `0225b4b`, page `4e738d38…4391`): the
builder fixed the Task J question 2 case (below, K3). As directed, phase 1 finished on `71d4f8cf`, that case is
classified, and no bug report is written for it. The full H-S1, the V-S1 browser half and the mutants were not run
(phase 2).

## K1. The harness changes, answer by answer

**Q1 (Q-M8-6, open; the scope "reaches exactly" (a)–(c)).** `harness/props/v-o10.mjs` `rtScope`: a carried attribute
whose proposal currently shown is a reply's and puts it about another thing than its carried record does is open in
two states: state 1, accepted in this session on that reply, with T its carried record's thing; state 2,
reconsidered, undecided and covered by that reply, with T either thing. Such an item leaves the scope as judged and
is checked only for its form: unchanged, or `Rejected by {name}`. Each case is counted by state and outcome
(`openScope`). Every other carried item is judged as (a)–(c) state it.

**Q2 ((b) wins: an attribute a split of T moved is outside T's scope).** `rtScope`: the attributes that a split of T,
or of a thing merged with T, moved are outside T's scope wherever they are shown, also when the previous SDD held them
about T. Until Task K the harness left out the items of every `Split from` block, whatever thing was split; that hid
Q-M8-6's state 1 behind another thing's split (sessions 5 and 48). It now leaves out only those of splits of T and its
members.

**Q3 (the rules are per merge).** The pointer check (`mergedFrom`): a known survivor's block in a section where
another merge into it was made must hold that merge's note, made there, with its **Clear decision**, and the pointer
for the other merge. Whether that block offers acts, and whether it shows the survivor's confirmation, is Q-M8-7:
counted (`q87`), not judged.

**Q4 (W-PRO8-Δ22 (c)'s step on A's `t2` dropped).** `harness/h-o1.mjs` and V-O's scripted pin: the step is gone, and
with it "no act for the last Reject thing". The scene now ends with the export, whose last act is the Reject of Name.

**Q5 (Q-M8-8, open: (a) and (c) through a merge).** `rtScope` now rebuilds T's membership from the merges standing
(`membersOf`, transitively), so (b) is judged through a merge: `rtMembershipJudged` 64, `rtMembershipUnknown`
0. A type whose effective referent is a member other than T, and each reference or containment with an end such a
type and none a type of T, are open: either outcome is admitted, in the form Reject thing gives (a type rejected; a
reference or containment reconsidered or cleared, never rejected), counted apart.

**Q6 (V-S9 needs no change).** No change.

## K2. Results on `71d4f8cf`

| Suite | Result | Evidence |
|---|---|---|
| Runner (W-*), CLI at `2c9ccba` | **641 pass, 0 fail** | `judge-k/runner/run-witnesses.txt` |
| H-O1 | **102/102**, none counted apart (W-PRO8-Δ22 (c) as corrected) | `judge-k/scenes/h-o1.*` |
| H-O3 | **19/19** | `judge-k/scenes/h-o3.*` |
| V-O1 / V-O2 / V-O3, n=300, seed `m4-v1.0-vo`, final harness | **294/300** / 300/300 / 300/300, no crash. The 6 V-O1 failures are classified in K3 | `judge-k/v-o/final/vo-n300.*` |
| V-O pins: J-M7-3 (a), (b), control (c); CI session 100 (W-PRO8-Δ21 (a)) | **all pass** (4/4) | the same log |
| V-O, recorded seeds: m4 (60, 68, 101, 105, 110, 179, 271) | V-O1 **6/7** (68 fails: K-Q1); 60, the Q-M7-1 pin session, passes; V-O2, V-O3 7/7 | `judge-k/v-o/final/seed-m4.*` |
| V-O, CI `b6cd6c4` (22, 83, 144, 169, 175, 265, 280) | V-O1 **6/7** (22 fails: the Q2 case, K3); V-O2, V-O3 7/7 | `judge-k/v-o/final/seed-b6cd6c4.*` |
| V-O, CI `704f416` (90, 120) | **2/2** all three (90 passes after K4.5) | `judge-k/v-o/final/seed-704f416.*` |
| V-O, CI `5274a24` (100) | **1/1** all three | `judge-k/v-o/final/seed-5274a24.*` |

The first n=300 run, on the harness as brought to the answers (K1) but before the harness defects of K4 were found,
gave V-O1 280/300 (`judge-k/v-o/vo-n300.*`). Its 20 failing sessions were traced (K3, K4) and run again on the final
harness (`judge-k/v-o/recheck*.json`, `check-704.json`).

## K3. Every failure, classified

No failure is a harness defect left, and none is a page defect that needs a bug report. Every V-O1 failure of the
final run falls in one of two classes; H-O1, H-O3 and the runner have none.

- **Page defect, fixed on `4e738d38` (the coordinator's word), no bug report: the Task J question 2 case.** V-O
  sessions 5, 71 and 138 of `m4-v1.0-vo`, and CI `b6cd6c4` session 22. Reject thing on a known thing T rejected an
  attribute that a split of T had moved to `Split from T`, and whose carried record is about T (session 5:
  `at:Laptop 1/Start`, Reject thing on `ot:Laptop 1`; session 71: `at:Server 0/Start`; session 138:
  `at:object-type-attribute~1laptop-0~1notes-2-3`; CI 22: `at:object-type-attribute~1location-1~1owner-4-18` and
  `…email-2-19`). CV-O2's clarification of 2026-12-14 (the answer to question 2): "after a split of T, an attribute
  moved to the split's new thing is outside T's scope even when the previous SDD held it about T". The failing
  clauses are "Reject thing changes no item outside its scope" and its echo "an act changes decisions only for the
  keys it names".
- **Open in the text: a carried item whose session decision was cleared (question K-Q1).** Sessions 68 and 208 of
  `m4-v1.0-vo` (and 68 among the recorded m4 seeds), and 78. In each, Reject thing reached a carried item that was
  reconsidered, decided and then cleared (`Carried. …`) and that a later reply puts about T. Whether it is reached
  turns on whether such an item is still "reconsidered". In session 78 the same question decides the type
  `ot:Hardware 1`'s effective referent, and the other failures of that session ("the decisions shown", 10; "acts as
  performed", 3: the harness's expected acts) follow from it.

The cases the text leaves open are counted apart, not failed:
- Q-M8-6: state 1 (T the carried record's thing) 18; state 2 with T the carried record's thing 61, and with T the
  shown proposal's thing 29. The page reaches the item each time.
- Q-M8-8: a type whose effective referent is merged with T, 2 (the page reaches 1 and leaves 1); a reference or
  containment with an end such a type, 3 (the page leaves them). The Q-M8-6 and Q-M8-8 cases fall in 46 sessions.
- Q-M8-7: 7, all in session 223. The block offers acts and shows no confirmation.
- Carried over from Task J: Q-M8-2 notes 153, two-referent pairs 233, the Q-M8-5 wording 63, chains not judged 395
  (notes) and 18 (pointers). New: the chooser of a two-referent pair, 291 (K4.2, question K-Q3).

The older regression lists fail only in sessions of the two classes above: J-M6-1 [5, 78, 208], J-M6-4 [78] and
Q-D3 [68]. J-M6-2, J-M6-6, Task-E-105 and Q-M7-1 pass.

## K4. Harness defects found and fixed in Task K

Each was found by tracing a V-O failure on `71d4f8cf` with a recording (`--record`, `judge-k/rec/`) replayed against
the page (`judge-k/replay/replay-k.mjs`, the Task I replayer extended to merges, dialogs and a dump of merge notes,
block texts and Relation choosers; dumps in `judge-k/replay/`). None changes what an earlier passing check required.

1. **The Relation chooser on an attribute a split moved (sessions 58, 101, 126, 177, 271).** The chooser check judged
   every attribute about either merged thing by the merge's rule. But an attribute that a split of either thing moved
   is about the split's new thing, and "a split's new thing is no type's referent" (CV-O2 (b)); so by **Relation**
   ("per attribute whose `about` names a thing other than its owning type's referent") it has the chooser. The page
   showed it, in a `Split from t1` block (session 58: `at:object-type-attribute~1gro-e-0~1a-b-c-1` and `…active-3`;
   session 101: `…licence-0~1active-4`, about `t2`, moved by the split of the survivor `t1`). Such an attribute is now
   judged by its own clause: it must have the chooser (`chooserSplitMoved`, 481 judged, all pass).
2. **The chooser for a pair of two referents (sessions 22, 91, 93, 164).** In each, both merged things are types'
   referents as proposed (session 164: `t7`, referent of `ot:object-type~1network-2-2`, and `t8`, of `ot:Network 3`,
   in both replies). The chooser's rule turns on "the thing that shows the merge", which CV-O2 defines by R-S39's
   survivor rules applied to the replies as proposed; a pair of two referents has none, and which block shows it is
   Q-M8-2. These are now counted apart (`chooserQ82`), not judged; see question K-Q3.
3. **The pointer of a chain of merges (session 32).** `th:at:Rack 0/Label 🏷` was merged into `ot:Rack 0`, and then
   `ot:Rack 0` into `t1`, both in reply `ca640a19`'s section. The first merge's note then stands on `t1`'s block,
   which is neither of its two things, and the pointer blocks in the other sections say `th:at:Rack 0/Label 🏷 is
   merged into t1 of Reply ca640a19`. The harness could not read a note on a third block, so it said that no merge
   note named the thing. Chains are not judged (Task J: `noteChain`); such a pointer is now counted apart
   (`mergeChainPointer`), and the chain is put as question K-Q2.
4. **A split's new thing and an attribute a later reply covers (session 132).** `at:Laptop 0/URL` was moved by the
   split of `t1` in reply `46d3239f`; a later reply, `5cf44c3a`, then covered it (reconsidered, undecided), about its
   own `t1`. The harness reached it by Reject thing on `Split from t1`, from the split act's list. But (b) reaches the
   attributes **currently** about the thing, "the proposal currently shown for it has T as its `about`, after the
   session's merges and splits", and a reply's id names a thing only within its report: URL is now about
   `5cf44c3a`'s `t1`, so the split of `46d3239f`'s `t1` no longer applies to it. The page shows it in no `Split from`
   block and leaves it alone. The harness now reaches only the moved attributes still currently about the split
   thing, or about a thing merged into it (`rtSplitMovedElsewhere`, 3 in the final n=300). The first form of this
   fix left out the merge's membership, and a run of all 300 sessions on it failed session 223, where a split of `t1` had moved
   attributes about `t2`, merged into `t1`, and the page rightly rejected them by Reject thing on `Split from t1`;
   that run was discarded and the final run made on the corrected form.
5. **Two splits of one known thing in two sections (CI `704f416` session 90).** `ot:Rack 1` was split in reply
   `bbf26197`'s section (moving `at:Rack 1/Start 2`) and again in `2459cc68`'s (moving `at:Rack 1/Serial Number`).
   The page did exactly what the per-act rule (**Where an act on a thing is made**) gives: in `2459cc68`'s section, a
   pointer block for the first split holding Start 2 and an authoritative block for the second holding Serial Number,
   with **Clear decision**; in `bbf26197`'s section, the first split's authoritative block, empty, with **Clear
   decision**. The harness counted a known thing's split blocks as the most any one section showed, so the second
   split did not add one ("a split is recorded as a split block" failed), and its (ii) check took each split's
   authoritative block for a pointer of the other. It now counts each authoritative block, and attributes a section's
   blocks to a split by where the split was made and what its pointer names (`splitTwoSections`,
   16 times in CI session 90).

**Task J's classifications that these defects touch.** Task J called the chooser failures on `b7a1c04f` (285, in
sessions 58, 93, 101, 126, 129, 139, 177, 183 and 271) page defects under Q-M7-3 B, and session 32's `mergedInto`
failures a page defect. The same sessions fail the same way on `71d4f8cf` for the reasons in 1 to 3 above, so those
Task J classifications are withdrawn: they may rest on these harness defects. Session 90's Q-M7-1 A failure on
`b7a1c04f` (J-M7-2's case) is not withdrawn: there the page split nothing. The judge did not run `b7a1c04f` again.

## K5. Bug reports

None. The only page defect found on `71d4f8cf` is the Task J question 2 case (K3), which the coordinator says
`4e738d38` fixes and for which no report is to be written. So no `m8/j-m8-n/` folder is made. Task J's chooser and
session 32 failures, which might have been page defects, turned out to be harness defects (K4).

## K6. Questions on the text (not fixes; none is judged)

1. **K-Q1. A carried item whose session decision was cleared (V-O sessions 68, 78 and 208).** A carried item was
   reconsidered, then accepted, then **Clear decision**; it reads `Carried. The acceptance by {name} from the previous
   SDD is what will be saved.` (CV-O2, Clear decision). A later validated reply covers it. Is it still
   "reconsidered" for **The proposal shown for an item** ("for a carried item decided by its carried record (not
   reconsidered, or reconsidered with no decision in this session and covered by no validated reply of this
   session), its carried record")? **Keep as carried** says it "undoes Reconsider"; **Clear decision** says only that
   it removes the decision, and its text differs from both `Accepted by {name}` and the Reconsidering text.
   - If it is not reconsidered, its proposal shown is its carried record, and for a type its effective referent is
     the known thing keyed by the type's key ("for an unchanged carried mapping"). Then Reject thing on the thing a
     later reply puts it about must not reach it. The harness reads it so.
   - If it is still reconsidered, its proposal shown is the latest validated reply's, and the page is right.
   The page takes the second reading. In session 68 it rejected
   `at:object-type-attribute~1ports-protocols-2~1gro-e-4` (carried record about
   `ot:object-type~1ports-protocols-2-2`; the reply puts it about the known thing whose Reject thing was pressed). In session
   78 it rejected the cleared carried type `ot:Hardware 1` (the reply's referent `t1`, the thing pressed), cleared the
   reference `at:Hardware 1/Code` as (c), and rejected `at:Hardware 1/Version` and `Name 2`, whose carried records
   are about `ot:Hardware 1` while the reply puts them about `t2` (Q-M8-6's state 2 under the second reading). In
   session 208 it rejected `at:object-type-attribute~1ports-protocols-0~1notes-2-7`, whose carried record is about
   `record`. The judge counts these as failures until the text answers; they are classified as open.
2. **K-Q2. A chain of merges (V-O session 32).** In one section, the known `th:at:Rack 0/Label 🏷` is merged into
   the known `ot:Rack 0`, and then `ot:Rack 0` into the reply's `t1`. The page then shows both notes on `t1`'s block: `th:at:Rack
   0/Label 🏷 and ot:Rack 0 will be saved as ot:Café 2.` and `ot:Rack 0 and t1 are to be merged; the key they will be
   saved as is not yet determined.` The other sections' blocks for the first thing say `th:at:Rack 0/Label 🏷 is
   merged into t1 of Reply ca640a19 and will be saved with it.` The text does not say:
   - which block holds a merge's note once its survivor is itself merged away;
   - which thing a pointer's `{id}` ("the survivor's id or key") names then: the thing it was merged with, or the last
     survivor;
   - whether the first note may name a key (`ot:Café 2`, the key of `t1`'s type) while the second merge, on which
     that key depends, is undetermined. "While it is determined, the note reads … `{survivor}` exactly the key that a
     save made now writes", but a save made now may not write either merge.
   The harness judges no chain (`noteChain`, `mergeChainPointer`).
3. **K-Q3. The Relation chooser for a pair of two referents.** CV-O2 gives an attribute about a merged thing no
   chooser "while it is undetermined and the thing that shows the merge is the type's effective referent". For a pair of two
   referents, which block shows the merge is Q-M8-2, and R-S39 applied to the replies as proposed keeps neither. Does
   the rule apply to the block the page shows the merge on, whichever it is? Or does such an attribute keep, or lose,
   the chooser whatever the block? On `71d4f8cf`, with the block the page shows, the attributes whose type's
   effective referent shows the merge had no chooser 94 times. Those whose type's effective referent is the other
   thing had no chooser 197 times, and the chooser never. If the rule applies to the shown block, those 197 are page
   defects; the page treats each as an attribute about its own type's referent.

## K7. Not verified

- The full H-S1, the V-S1 browser half and the mutants were not run (phase 2).
- Page `4e738d38` was not run. The coordinator says that it fixes the K3 Q2 case; phase 2 will show it.
- The withdrawn Task J classifications (K4) were not rechecked on `b7a1c04f`.

# Task K, phase 2a: the harness brought to the answers to K-Q1 to K-Q3, run on page `4e738d38`

The independent judge wrote this: Claude, an agent, working at the direction of Aaron Damiano, registrar, as relayed
by the coordinator. The worktree is `C:/Users/aaron/sdd-wt/m8judgek2`, branch `p8-m8judgek2`, from prop-008 `4f3ce6e`
(the spec delegate's answers, `m8/spec.md` *Addendum: the judge's Task K questions*, and the dated CV-O2 notes). The
page is `dist/index.html` built from `4f3ce6e`: sha256
`4e738d38f30488cef9610425da5d2b482319e513ac74291fe991c705441b4391`, checked before the runs. The rules were those of
phase 1; `m8/builder*` was not read. The evidence is in `m8/judge-k/phase2a/`.

## K8. The harness changes

- **K-Q1 (decided: a carried item reconsidered, decided and cleared is still reconsidered).** `v-o10.mjs`: such an
  item (`Carried. …`) now counts as reconsidered (`isRecon`) for the proposal shown, and so for a type's effective
  referent and for Q-M8-6's state 2. Its proposal shown is the latest validated reply that covers it, else its carried
  record. The decision text it must show is unchanged.
- **K-Q2 (decided in part: a chain of merges).** `noteJudge` no longer skips a chain. A chain is the set of merges of
  the session that share a thing. Each merge's determination is the single merge's (both references resolve, and not
  two referents). Judged (`chainNote`):
  - while any merge of the chain is undetermined, every note of the chain reads the neutral text;
  - once every merge is determined, every note has the determined form, and all notes of the chain name the same key.
  - Not computed: which key that is (the survivor of the chain under R-S39 *Merge*, in array order), counted as
    `chainKeyNotComputed`. Not judged (Q-M8-2 as extended): which block holds an earlier merge's note, and the
    pointer's `{id}` (`mergeChainPointer`, as in phase 1).
  - A chain whose merges are not all modelled is still counted apart (`noteChain`).
- **K-Q3 (open under Q-M8-2).** Unchanged from phase 1: the chooser for attributes about the things of a pair of two
  referents is counted apart, either outcome admitted (`chooserQ82`).
- The Task I replayer, `judge-k/replay/replay-k.mjs`, can now choose a merge partner by its label.

## K9. Results on `4e738d38`

| Suite | Result | Evidence |
|---|---|---|
| H-O1 | **102/102** | `judge-k/phase2a/scenes/h-o1.*` |
| V-O1 / V-O2 / V-O3, n=300, seed `m4-v1.0-vo` | **296/300** / 300/300 / 300/300, no crash | `judge-k/phase2a/v-o/vo-n300.*` |
| V-O pins: J-M7-3 (a), (b), control (c); CI session 100 | **4/4 pass** | the same log |
| V-O, recorded seeds: m4 (60, 68, 101, 105, 110, 179, 271) | **7/7** all three | `judge-k/phase2a/v-o/seed-m4.*` |
| V-O, CI `b6cd6c4` (22, 83, 144, 169, 175, 265, 280) | **7/7** all three | `judge-k/phase2a/v-o/seed-b6cd6c4.*` |
| V-O, CI `704f416` (90, 120) | **2/2** all three | `judge-k/phase2a/v-o/seed-704f416.*` |
| V-O, CI `5274a24` (100) | **1/1** all three | `judge-k/phase2a/v-o/seed-5274a24.*` |

Phase 1's two failure classes are gone: the Task J question 2 case (sessions 5, 71, 138, CI 22) is fixed on this page,
and K-Q1's sessions 68, 78 and 208 pass under the answer. In session 78, `at:Hardware 1/Version` and `Name 2` now fall
in Q-M8-6's state 2 and are admitted.

**Every failure, classified.** All 24 V-O1 failures are one clause, `chainNote`, in sessions 32, 35, 85 and 223, and
all are one page defect: a note of a chain of merges names a key while a later merge of the chain is undetermined. In
each the later merge is undetermined because one of its things does not resolve (no item accepted in this session
names it). Session 32 also holds the two-referent pair that the addendum names.
- **Session 32:** `th:at:Rack 0/Label 🏷 and ot:Rack 0 will be saved as ot:Café 2.` while `ot:Rack 0` and the reply's
  `t1` are undetermined. This is the case the builder is fixing; as directed, no bug report.
- **Sessions 35, 85 and 223, bug report J-M8-1 (`m8/j-m8-1/`):**
  - 35: `ot:Laptop 0 and th:at:Laptop 0/Version will be saved as ot:Laptop 0.` and `th:at:Laptop 0/Version#2 and
    ot:Laptop 0 will be saved as ot:Laptop 0.`, in a chain of three merges whose third, `ot:Laptop 0` with a reply's
    `t2`, is undetermined.
  - 85: `th:at:object-type-attribute~1organization-0~1purchase-date-1 and ot:object-type~1organization-0-0 will be
    saved as ot:object-type~1organization-0-0.`, its second merge (with a reply's `t1`) undetermined.
  - 223: `t3 and t1 will be saved as ot:Ticket 0.` while `t2` and `t1` are undetermined; and, in its second phase,
    `ot:Ticket 0 and th:at:Ticket 0/Cost~0Center will be saved as ot:Ticket 0.` while `ot:Ticket 0` and a reply's `t2`
    are undetermined.
  - J-M8-1 reduces 223's first case to seven steps on one reply (replayed: `judge-k/phase2a/replay/j-m8-1-*`). It
    says that a fix that looks only for a pair of two referents does not cover it.

The older regression lists fail only in session 223 (J-M6-1), for this defect.

**Counted apart (open):**
- Q-M8-6: state 1, 18; state 2, T the carried record's thing 66 and T the shown proposal's thing 28. The page reaches
  the item each time. Q-M8-8: 5 (the page reaches 1 and leaves 4).
- Q-M8-7: 7, in session 223.
- Q-M8-2 notes 153, two-referent pairs 233, Q-M8-5 wording 63; the chooser of a two-referent pair 291 (K-Q3); chain
  pointers 18; chains not modelled 217 notes.

**Judged that phase 1 counted apart:** chain notes, 178 (162 neutral-text cases, 16 determined, whose keys agree in
every chain).

## K10. No new questions. Not verified

- The runner, H-O3, the full H-S1, the V-S1 browser half and the mutants were not run (phase 2b).
- The key a determined chain names is checked for agreement across the chain's notes, not computed.

**V-O on one recorded seed**, from the worktree root, for the mutants (`--dist` names the folder holding the page's
`index.html`; the default is `dist/`):

```sh
node harness/props/v-o10.mjs --seed rc-vo-704f416aa853be23fdb6254b9bb6dac208e00c7b --sessions 90,120 --n 121 --no-pins --jobs 2 --out <file>.json [--dist <folder>]
node harness/props/v-o10.mjs --seed rc-vo-5274a241ae7cfb24dfc5db15b3d1c3500de021a6 --sessions 100 --n 101 --no-pins --jobs 1 --out <file>.json [--dist <folder>]
node harness/props/v-o10.mjs --seed rc-vo-b6cd6c4daf31fa13ff4f27ef48e25591a6d9c153 --sessions 22,83,144,169,175,265,280 --n 281 --no-pins --jobs 3 --out <file>.json [--dist <folder>]
node harness/props/v-o10.mjs --seed m4-v1.0-vo --sessions 60,68,101,105,110,179,271 --n 272 --no-pins --jobs 3 --out <file>.json [--dist <folder>]
```

Without `--no-pins` the run also replays the four pins first. Its exit code is 0 only when every property passes.

# Task K, phase 2b: the full runs on page `8bad6d02`

The independent judge wrote this: Claude, an agent, working at the direction of Aaron Damiano, registrar, as relayed
by the coordinator. The worktree is `C:/Users/aaron/sdd-wt/m8judgek3`, branch `p8-m8judgek3`, from prop-008 `0247356`
(phase 2a merged). The page is `dist/index.html` built from `0247356`: sha256
`8bad6d0283bba725437384a56d936764712435cd55f0313b331983052ea10ce1`. Its hash was checked before and after each browser
run (`page-hash.txt` in each evidence folder); it did not change. The CLI is `src/cli/sdd.mjs` at `0247356` (sha256
`3dbf6ecc…3b1c`); Node v25.2.1 on Windows 10 (`h-s1/environment.txt`). The harness is phase 2a's, unchanged. The rules
were those of phase 1; `m8/builder*` was not read and no sub-agent was used. The evidence is in `m8/judge-k/phase2b/`.

## K11. Results on `8bad6d02`

| Suite | Result | Evidence |
|---|---|---|
| Runner `witness-check` | **ok**, exit 0: 261 witness files, 5409 digests, 30 prompts obey R-S11 | `phase2b/runner/witness-check.txt` |
| Runner `registry-check` | **ok**, exit 0: 557 rows recompute, 555 governed files listed | `phase2b/runner/registry-check.txt` |
| Runner (W-*), in H-S1 | **641 pass, 0 fail, 0 pending**, exit 0 | `phase2b/h-s1/runner.txt` |
| H-O1 | **102/102**, exit 0; nothing counted apart | `phase2b/scenes/h-o1.*` |
| H-O3 | **19/19**, exit 0 | `phase2b/scenes/h-o3.*` |
| H-S1 on the host, `sh harness/h-s1.sh <out> 1 m8-k3-h-s1` | **pass, exit 0**: 0 failed, 0 incomplete; guard controls 2/2 and 1/1; **guard log empty** (`netguard.log`, 0 bytes) | `phase2b/h-s1/summary.txt`, `h-s1.out` |
| V-S1 (CLI half) / V-S2 / V-S3 / V-S4 | **441/441** / **400/400** / **200/200** / **400/400** | `phase2b/h-s1/properties.*` |
| V-S5 / V-S6 / V-S7 / V-S8 | **380/380** / **676/676** / **200/200** / **200/200** | the same |
| V-S9 (n=130, with its named regressions and the replay of `ci-704f416` V-S9 g3/17's saved inputs) | **130/130**; the g3/17 replay passes ("the judge model refuses E-USAGE, exit 2": 1 pass, 0 fail) | the same |
| V-S9 default time (the second set) | **26/26** | the same |
| V-S10 | **18/18** | the same |
| `props-verdict --require-full` | **pass**: 0 violations, 0 incomplete, every suite at its stated n | `phase2b/h-s1/properties-verdict.txt` |
| V-S1 browser half, seed `m8-k3-v-s1` | **441/441**, exit 0: all 35 clauses ok; 431 browser cases ran; saved files equal the CLI's bytes (`acceptance.at` masked) 246/246, and after C-S7 (NSC) 57/57; guard log empty | `phase2b/v-s1-browser/` |
| V-O1 / V-O2 / V-O3, n=300, seed `m4-v1.0-vo` | **300/300** / **300/300** / **300/300**, no crash; `chainNote` 186 pass, 0 fail | `phase2b/v-o/vo-n300.*` |
| V-O pins: J-M7-3 (a), (b), control (c); CI session 100 (W-PRO8-Δ21 (a)) | **4/4 pass** | the same log |
| V-O regression lists (J-M6-1, J-M6-2, J-M6-4, Q-D3, J-M6-6, Task-E-105, Q-M7-1) | **none failing** | the same |
| V-O, recorded seeds: m4 (60, 68, 101, 105, 110, 179, 271) | **7/7** all three | `phase2b/v-o/seed-m4.*` |
| V-O, CI `b6cd6c4` (22, 83, 144, 169, 175, 265, 280) | **7/7** all three | `phase2b/v-o/seed-b6cd6c4.*` |
| V-O, CI `704f416` (90, 120) | **2/2** all three | `phase2b/v-o/seed-704f416.*` |
| V-O, CI `5274a24` (100) | **1/1** all three | `phase2b/v-o/seed-5274a24.*` |
| Drop-confirm control: `--n 12 --control-drop-act confirm --no-pins` | **bites**: V-O1 4/12; "acts as performed" fails 33 times, in exactly the 8 sessions holding a Confirm act (0, 1, 2, 3, 4, 6, 7, 10) and in no other; V-O2, V-O3 12/12 | `phase2b/v-o/control-drop-confirm.*` |

The recorded seeds were run with the K10 command lines. The page under the V-O runs, H-O1 and H-O3 was checked
before and after (`v-o/page-hash.txt`, 6 lines; `scenes/page-hash.txt`, 2 lines; all `8bad6d02…`).

## K12. Every failure, classified

There is no failure on `8bad6d02` other than the control's, which is the intended one (K11). Phase 2a's one failure
class is gone: sessions 32, 35, 85 and 223, whose chain notes named a key while a later merge was undetermined
(J-M8-1 and the two-referent case), pass, and `chainNote` holds in all 300 sessions. No J-M8-n bug report is written.

## K13. Counted apart (open)

Counted in the n=300 V-O run; either outcome is admitted only in the form the text allows (K1, K8).
- **Q-M8-6:** state 1, 18; state 2, T the carried record's thing, 66; state 2, T the shown proposal's thing, 28. The
  page reaches the item each time.
- **Q-M8-8:** 5. Of these, (a), a type whose effective referent is merged with T: the page reaches 1 and leaves 1;
  (c), a reference or containment with an end such a type: the page leaves 3.
- The Q-M8-6 and Q-M8-8 cases fall in 46 sessions.
- **Q-M8-7:** 7, all in session 223, all "acts offered, confirmation not shown".
- **Q-M8-2 and its extension (K-Q2, K-Q3):** notes 153; two-referent pairs 233; the chooser of a two-referent pair
  291 (no chooser: 197 about the thing that does not show the merge, 94 about the one that does); chain pointers 18;
  notes of chains not modelled 217.
- **Q-M8-5 (wording):** 63.
- **K-Q2's key, not computed:** 16 determined chain notes, whose keys agree in every chain.

Judged in the same run, for scale: chain notes 178 (162 neutral, 16 determined); choosers 2345, of which 481 for a
split-moved attribute; T's membership through a merge 64 (unknown 0); `Split from` blocks in another section 30, and attributes a split moved elsewhere in Reject thing's scope 3; a
previous SDD's about 100; known survivors in two sections 7. Nothing was counted apart in H-O1, H-O3 or H-S1.

## K14. Not verified

- The mutants: not asked for in phase 2b.
- The key a determined chain names is checked for agreement across the chain's notes, not computed (as in K10).
- The withdrawn Task J classifications (K4) were not rechecked on `b7a1c04f`.
- H-S1 ran on the host, not in the container; the V-S1 browser half ran apart, as H-S1's `SCOPE` line says.

# Task L: the failures of GitHub Actions on `620b72b`, classified

The independent judge wrote this: Claude, an agent, working at the direction of Aaron Damiano, registrar, as relayed
by the coordinator. The worktree is `C:/Users/aaron/sdd-wt/m8judgel`, branch `p8-m8judgel`, from prop-008 `6026adb`
(phase 2b merged; CI's logs and artifacts in `m8/ci-620b72b/`). The page is `dist/index.html` built from `6026adb`:
sha256 `8bad6d0283bba725437384a56d936764712435cd55f0313b331983052ea10ce1`, the page CI ran (`pageSha256` in its V-O
results), checked before and after each browser run. The rules were those of Task K; `m8/builder*` was not read and no
sub-agent was used. The evidence is in `m8/judge-l/`: `replay/` the replays by seed on the harness as CI ran it,
`rerun/` the runs on the harness as fixed.

## L1. What failed, and the replays by seed

- **Acceptance (H-S1, docker `node:22`, `--network none`).** Exit 1: V-S9 128/130, run tag
  `h-s1-620b72b1f35b99cd169cb41f753006936689e5ed`, cases 67 and 73, clause "a retired key is never assigned again
  (R-S39, R-S40)". Everything else passed: the runner 641/0, every other suite at its n, the guard log empty.
- **Release verification (browser properties, seed `rc-vo-620b72b1f35b99cd169cb41f753006936689e5ed`, n = 300).**
  V-O1 293/300; V-O2 and V-O3 300/300. **Seven** sessions fail, not four: 53, 61 (Go to the merge), 80 (Q-D2 A), 172,
  206, 266 (the Relation chooser) and **183** (a known survivor's pointer with no note naming it). The other suites of
  the release (`os1-judge`, 608 checks; V-S1 browser half) passed.

Every case reproduces locally, with the same clauses, steps and details (reply hashes aside, which carry the act's
time):

| Case | Replay | Result |
|---|---|---|
| V-S9 67, 73 | `node harness/props/v-s.mjs --only V-S9 --scale 1 --g3 1 --seed h-s1-620b72b1f35b99cd169cb41f753006936689e5ed --cases 67,73 --keep` | both fail, same details (`replay/vs9-67-73.*`) |
| V-O 53, 61, 80, 172 | `node harness/props/v-o10.mjs --seed rc-vo-620b72b… --sessions 53,61,80,172 --n 173 --no-pins` | 0/4 V-O1; failure counts per session, clause and step equal to CI's (`replay/vo-53-61-80-172.*`) |
| V-O 183, 206, 266 | the same, `--sessions 183,206,266 --n 267` | 0/3 V-O1; equal to CI's (`replay/vo-183-206-266.*`) |

**V-S9 is reproducible from the seed alone.** On Windows with Node 25, cases 67 and 73 give CI's `outputs` digest
(every byte of every file of the case, the case directory masked) exactly. Their `draws` digest differed only because
the harness digested the case's paths with the OS's separator; with paths digested with `/` (L3.1), both digests equal
CI's, for 67, 73 and for the regressions that run them (`rerun/vs9-67-73.json`). The full V-S9 under CI's tag: L4.

## L2. Every failure, classified

No failure is a page or CLI defect. Five are harness defects (fixed, L3); one is a case the text leaves open (L5).

1. **V-S9 67 and 73: harness defect.** The clause kept one set of retired keys for the whole sequence. A sequence
   branches: an act with no `--previous` starts a new SDD, and an act from an earlier SDD starts a branch. In 67 the
   key `th:ot:Software 14` is retired by a merge (`mergedInto ot:Organization 6`) in `011-sdd`, and keys the same thing
   again in `024-sdd`, which act 13 wrote **without** `--previous`. In 73 `th:at:Data "Center" 30/Start#2` is retired in
   `013-sdd` (from `010`), and is in `things` of `025-sdd`, which act 13 wrote from `010`, a sibling branch where it was
   never retired. Neither SDD's own lineage retired the key (`replay/vs9-67-trace.txt`, `vs9-73-trace.txt`). The text
   reaches the lineage: "The previous SDD's `retiredThings` are kept" and "Every other retired key stays reserved"
   (R-S40); "a key in the previous SDD's `retiredThings` is never assigned to a thing written" (V-S9).
2. **V-O 172, 206, 266 (the Relation chooser): harness defect.** In each, a split of `t2` moves some attributes, then
   a merge of `t1` and `t2`, determined, keeps `t1`, its type's referent. The page then shows the split's block as
   `Split from t1`, with the moved attributes and their Relation chooser (`replay/s172-to34.txt`, after event 34). The
   harness kept a split only while a block read `Split from t2`; it dropped the split, and judged its moved attributes
   by the merge's chooser rule. They are about the split's new thing, which "is no type's referent" (CV-O2 (b)), so they
   have the chooser (**Relation**: "per attribute whose `about` names a thing other than its owning type's referent"),
   as Task K's split-moved clause judges. 69, 3 and 3 failures.
3. **V-O 53 and 61 (Go to the merge): harness defect.** Each is a chain of merges. In 53 (known phase), `Code#2` is
   merged with `t1` of reply 93dbdb69, then `Code#2` with `ot:Data "Center" 0`. The known block `ot:Data "Center" 0` in
   another section has two pointers: `t1 of Reply 93dbdb69 is merged into ot:Data "Center" 0; …` and `Code#2 of Reply
   93dbdb69 is merged into …`. The first one's **Go to the merge** focuses the note `th:at:Data "Center" 0/Code#2 and t1
   are to be merged; …`, in reply 93dbdb69, in view (`replay/s53-known.txt`). The harness required the note to name the
   block's thing. In a chain, the note the pointer leads to names the pointer's `{id}` and the thing it was merged with;
   which note, and which `{id}`, are Q-M8-2 as extended (K-Q2). 61 is the same, with `location-0-0` and `capacity-gb-6`,
   then `contract-1-1` and `location-0-0`.
4. **V-O 183 (a known survivor's pointer): harness defect.** A chain of two known merges in two sections:
   `gro-e-21` with `ticket-2-2` in reply c8746340, then `scan-event-0-0` with `ticket-2-2` in reply ba52f72d. The block
   `scan-event-0-0` in ba52f72d reads `th:at:…gro-e-21 of Reply c8746340 is merged into ot:…scan-event-0-0; the merge is
   on its block in Reply c8746340. Go to the merge`; that merge's note, on `scan-event-0-0`'s block in c8746340, names
   `gro-e-21` and `ticket-2-2` (`replay/s183-known.txt`). Task K's chain exemption took only a note that names the
   block's own thing; this one names the pointer's `{id}`. Q-M8-2 as extended, as in 3.
5. **V-O 80 (Q-D2 A): open in the text (L5, question L-Q1); the harness admitted only one outcome.** In the known
   phase, **Build prompt** made nothing (`No open slots: there is nothing to put in a prompt.`), so the prompt of the
   first Build prompt after loading stays current; no replaced prompt exists in that load. The first phase's reply is
   pasted again; it covers only `ot:Ticket 0`. Page and CLI (on the current prompt) both validate. It is a different
   reply (another CheckReport), but `ot:Ticket 0` is accepted in this session on reply 1efa52c3 and is shown there, so
   no item is shown with the new reply, and the page shows no section for it (`replay/s80-to38.txt`). The harness read
   Q-D2 A off "a section shows that check's report": nothing here says that the page checked against a replaced prompt.

## L3. The harness changes

1. `harness/props/v-s9.mjs`: the retired keys a written SDD must not reassign are those of its lineage: the
   `retiredThings` of its `--previous` and of the SDDs that one was written from (`retiredLine`, by path). An act with
   no `--previous` has none. The exemption for a restored type's key is unchanged. The draws digest writes case paths
   with `/`. CI's 67 and 73 are named regressions (`regl-620b-67`, `regl-620b-73`) that run in the reproducible mode
   they were drawn in, under their seeds (a named regression used to run in the old mode only).
2. `harness/props/v-o10.mjs`, `reconcileMade`: a split of a reply's thing whose block, after a merge, reads
   `Split from {another id}` in the same section with only its moved attributes is the same split; the model follows
   the label (counted, `splitRelabelled`). Which `{id}` that label should name is not judged (L5, L-Q2).
3. `v-o10.mjs`, **Go to the merge**: the pointer whose link is pressed is read before the click. When the note focused
   names that pointer's `{id}`, not the block's thing, and another merge note links it to the block's thing (a chain),
   it is admitted and counted (`goToChain`); the focus must still be in a merge note, in another section, in view.
4. `v-o10.mjs`, the merged-from and merged-into blocks: a pointer whose `{id}` a note in another section names, linked
   to the block's thing by another merge note, is a chain pointer (Q-M8-2 as extended): counted (`mergeChainPointer`).
5. `v-o10.mjs`, Q-D2 A: when the reply is a different reply every key of which is accepted in this session on
   another reply and shown there, its section is L-Q1: either outcome admitted, counted (`lQ1`). The verdict is still
   judged against the CLI on the current prompt.
6. `v-o10.mjs`, `--recorded <name>`: the recorded seeds as named regressions, each with its seed and sessions: `m4`,
   `b6cd6c4`, `704f416`, `5274a24` (K10) and `620b72b` (sessions 53, 61, 80, 172, 183, 206, 266).

No assertion is weakened beyond what L2 cites: each change admits only the form the text, or the open question,
allows, and counts it.

## L4. Reruns on the fixed harness, page `8bad6d02`

| Run | Result | Evidence |
|---|---|---|
| V-S9 cases 67, 73 and their regressions `regl-620b-67`, `regl-620b-73` (`--cases 67,73,regl-620b-67,regl-620b-73`) | **4/4**; `draws` and `outputs` digests equal CI's | `rerun/vs9-67-73.*` |
| Full V-S9 under CI's tag (`--only V-S9 --scale 1 --g3 1 --seed h-s1-620b72b…`) | **V-S9 132/132** (CI's 130 and the two new regressions), **V-S9 default time 26/26**, V-S5 and V-S6 157/157, exit 0. Every one of CI's 104 own-attribution cases has CI's `draws` and `outputs` digests; the 26 default-time cases have CI's `draws`, and their outputs differ, as they must, by the act's time (R-S43) | `rerun/vs9-full-ci-tag.*` |
| V-O `--recorded 620b72b` (sessions 53, 61, 80, 172, 183, 206, 266) | **7/7** V-O1, V-O2, V-O3 | `rerun/vo-620b72b.*` |
| V-O n = 300, CI's seed `rc-vo-620b72b…`, with the pins (CI's release run) | **300/300 / 300/300 / 300/300**, no crash, pins **5/5**, no regression failing | `rerun/vo-n300-ci-seed.*` |
| V-O `--recorded m4` / `b6cd6c4` / `704f416` / `5274a24` | **7/7** / **7/7** / **2/2** / **1/1**, all three properties | `rerun/recorded-*.*` |

Counted in the n = 300 run under CI's seed:
- `splitRelabelled`: 7.
- `goToChain`: 4 of 54 **Go to the merge** presses.
- `mergeChainPointer`: 8.
- `lQ1`: 1, no section, session 80.
- Split-moved choosers: 266. Choosers judged: 1596. Chain notes: 80 neutral and 46 determined.
- Q-M8-6: 155. The page reaches the item each time.
- Q-M8-8: 11. The page reaches 3 and leaves 8.
- Q-M8-7: 18.
- K-Q3 choosers: 365. Q-M8-2 notes: 209. Two-referent pairs: 319. Q-M8-5 wording: 106.

The page hash was `8bad6d02…` before and after every browser run (`rerun/page-hash.txt`, `replay/page-hash.txt`).

## L5. Questions on the text (not fixes; none is judged)

**L-Q1 (CV-O2, *Each validated reply in its own section*).** A paste checked against the current prompt validates
and is a different reply (CV-O2: another CheckReport), but every item it covers is accepted in this session on an
earlier reply. That item is then shown with the earlier reply ("an item accepted in this session with the reply it
was accepted on"), so no item is shown with the new reply, and no act names its things. Is the new reply's section
shown?
- Yes, read from "The validated replies of the session are shown in the order they were checked, each in a section".
- No, read from the rule for an earlier reply ("An earlier reply's section is shown while an item is shown with it,
  or an act of the session names one of its things or was made in it"), if it applies to the latest reply too.

The page shows no section. No scene covers it; W-PRO1-Δ26 covers only the same reply checked again. Case: CI
`620b72b`, V-O session 80, known step 9 (`rc-vo-620b72b…/V-O/80`).

**L-Q2 (CV-O2, *Split…* after a merge).** A split of the session is made on `t2`, and a later merge of the session
takes `t2` away into `t1` ("the thing merged away has no block"). Which `{id}` does the split's block name in
`Split from {id}`: the thing split (`t2`), or the merge's survivor (`t1`)? The page shows `Split from t1` (sessions
172, 206, 266). SDD R-S39 applies merges before splits, and names a thing that an earlier merge took away by that
merge's survivor; the operator text says only "a new block `Split from {id}`". Counted, not judged.

## L6. Not verified

- The V-S9 fix narrows the retired-key clause to the lineage the text names. No case of a key reassigned within one
  lineage was drawn to show that the clause still catches one on this CLI (its regressions `reg-3`, `reg-43`, `reg-60`
  were found on the CLI before M5-NOTES F1's fix).
- CI was not rerun; the coordinator runs CI.

# Task M: the V-O failures of GitHub Actions on `135afc1`, classified; two fresh seeds

The independent judge wrote this: Claude, an agent, working at the direction of Aaron Damiano, registrar, as relayed
by the coordinator. The worktree is `C:/Users/aaron/sdd-wt/m8judgem`, branch `p8-m8judgem`, from prop-008 `b4f66f8`
(Task L merged; the spec delegate's answers: L-Q1 is Q-M8-10 and L-Q2 is Q-M8-11, both open, either admitted, as the
harness already counts them, `lQ1` and `splitRelabelled`). The page is `dist/index.html` built from `b4f66f8`: sha256
`8bad6d0283bba725437384a56d936764712435cd55f0313b331983052ea10ce1`, CI's `pageSha256`, checked before and after every
browser run. The rules were those of Task K. No sub-agent was used, and `m8/builder*` was not opened; one search printed three of its lines (M8). The evidence is in
`m8/judge-m/`.

## M1. What CI found, and the replays by seed

CI on `135afc1`: acceptance passed (full H-S1 in the container, exit 0). Release verification's V-O, seed
`rc-vo-135afc11cbd14bdd8c750e52570eebd3bc4c957b`, n = 300: V-O1 297/300, V-O2 and V-O3 300/300; sessions 58, 148 and
198 fail.

Replayed with `node harness/props/v-o10.mjs --seed rc-vo-135afc1… --sessions 58,148,198 --no-pins --record …`
(`replay/vo-58-148-198.*`, recordings in `replay/rec/`):
- **148 and 198 reproduce**: the failures per session, clause and step equal CI's.
- **58 does not reproduce**: it passes locally, with the same 39 actions as CI's trace. M2.1 explains why.

## M2. Every failure, classified

No failure of CI's is a page defect: all four are harness defects. (The fresh seeds found one page defect, M4.)

1. **Session 58 (acts as performed): harness defect, not a misattributed act.**
   - **The actions.** Three Reject thing actions on the same `t1` follow one another: step 19 and step 22 by Dana
     Reviewer; **step 24**, by Dana Reviewer, which changes nothing (every item already reads `Rejected by Dana
     Reviewer`); and **step 28**, after **Your name** is set to "Aaron Damiano", which changes the five items to `Rejected
     by Aaron Damiano`.
   - **What the page exported.** Locally, steps 24 and 28 are three seconds apart. The export holds no act for step 24
     and five acts by Aaron Damiano for step 28, in key order (`replay/rec/session-58-acts.json`). In CI, step 28's five
     acts carry `14:27:55`, the second of step 24's click.
   - **What the harness did.** For a Reject thing it takes, as the group's acts, the reject acts of every item in reach,
     including an item the act left as it was. It did not check whose name those acts carry, so step 24 consumed step
     28's five acts. Its name clause then saw "Aaron Damiano" on step 24, and step 28 had no acts left.
   - **Why this is not the page.** "Aaron Damiano" is typed only after step 24 (CI's own trace, event 27), so no act by
     that name can be step 24's.
   - **Shown on CI's timing.** `replay/m58-same-second.mjs` takes the local export, moves step 28's acts and window into
     step 24's second, and applies the grouping as CI ran it and as fixed. It reproduces CI's signature exactly, and the
     fix binds the acts to step 28 (`replay/m58-same-second.txt`).
   - **The text.** CV-O2: each act carries the name in **Your name** at the act.
2. **Session 148, the split blocks in another section: harness defect.**
   - **The splits.** Two splits of the known `ot:Vendor 0` are made in the same section (CI's b4873756; local
     d3859c9f), moving `email-2` and `ip-address-1`.
   - **What the page shows.** Section 611f6ec2 (local a7bc97c0) shows two blocks `Split from ot:Vendor 0`, each
     `data-split-elsewhere`, each with `The split of ot:Vendor 0 is on its block in Reply …` and **Go to the split**, and
     each holding its own split's moved attribute (`replay/s148-known.txt`). That is CV-O2 (ii), per split ("the rules
     are per act").
   - **What the harness did.** It told two splits of one known thing apart only by section, so with both made in the
     same section it took both blocks as each split's.
3. **Session 148, Go to the confirmation: harness defect.**
   - **What the page does.** The link pressed is on the split block in d3859c9f, which reads `The confirmation of
     ot:Vendor 0 is on its block in Reply a7bc97c0. Go to the confirmation`. It focuses the known `ot:Vendor 0`'s
     confirmation in a7bc97c0, in view. That is the thing split, whose confirmation covers the split's thing (R-S38).
   - **What the harness did.** It compared the focused thing with the pressed block's `data-thing`, which a split block
     does not have.
4. **Session 198, the Relation chooser: harness defect (Task L's fix incomplete).**
   - **The acts.** In reply e2a659e7, a split of `t1` (moving one attribute) and a split of `t2` (moving `Status` and
     `owner-1`) are made, then a determined merge of `t1` and `t2` that keeps `t1`.
   - **What the page shows.** The split of `t2` is relabelled `Split from t1` (Q-M8-11, either admitted), and the moved
     attributes keep their chooser, as they should: they are about the split's new thing, which is no type's referent
     (CV-O2 (b)).
   - **What the harness did.** Task L's fix followed a relabel only onto a label no other split of the section had.
     Here the split of `t1` had it, so the split of `t2` was dropped. The blocks are told apart by their moved
     attributes: those of two splits are disjoint.

## M3. The harness changes (`harness/props/v-o10.mjs`)

1. **Reject thing.** An act for an item that the Reject thing left as it was is taken as the group's only when it
   carries the act's name. An act for an item it changed is always the group's, so a misattributed act still fails the
   name clause.
2. **Split blocks in another section.** When two splits of one known thing are made in the same section, a split's
   block in another section is the one holding its moved attributes. Counted: `splitTwoInOneSection`.
3. **Go to the confirmation.** On a split block of a known thing, the link is judged against the thing split (its
   `Split from` key).
4. **`reconcileMade`.** A relabelled split is told by its moved attributes alone, also when another split already
   has the label.
5. **`--recorded 135afc1`** runs sessions 58, 148 and 198 of CI's seed.

## M4. The fresh seeds `m8-m-a` and `m8-m-b`, n = 300, classified

Both were run with the pins on the harness of M3, before M6's changes: `node harness/props/v-o10.mjs --seed m8-m-a
--n 300 --jobs 3` (and `m8-m-b`), with `fresh/vo-m8-m-*.{json,log}` as the evidence. The page was `8bad6d02` before
and after each run (`fresh/page-hash-*.txt`). Every pin passed, 5/5 on each seed.

| Seed | V-O1 | V-O2 | V-O3 | Failing sessions |
|---|---|---|---|---|
| `m8-m-a` | 296/300 | 300/300 | 299/300 | 41, 162, 197, 237 (V-O1); 246 (V-O3) |
| `m8-m-b` | 299/300 | 300/300 | 300/300 | 28 (V-O1) |

Each case was replayed by its seed, with a recording (`replay/vo-m8-m-a-5.*`, `replay/vo-m8-m-b-28.*`, recordings in
`replay/rec-a/` and `replay/rec-b/`). **All six reproduce** with the same clause at the same step. One case is a page
defect; five are harness defects.

1. **`m8-m-a` session 237 (no reply section shows two blocks of one thing): page defect, J-M8-2
   (`m8/j-m8-2/README.md`).**
   - **The acts.** The known `th:at:Cost~0Center 0/Active` is confirmed in the earlier section (known step 0). At known
     step 7, in the later section, its **Merge with…** chooses that section's `t2`. The note goes on `t2`'s block, so
     the survivor is the later reply's `t2`.
   - **What the page shows.** The earlier section then shows two blocks with `data-thing="t2"` and its own report:
     - its own `t2`;
     - a second one, holding the item accepted there and saying
       `th:at:Cost~0Center 0/Active of Reply {later} is merged into t2; …`.
   - **The text.** CV-O2: "a thing's block is told apart by its section and its report"; and a block for a known thing
     merged away "is never marked as another reply's thing". J-M6-6 holds the duplicate block a defect whichever option
     is chosen.
   - **Shorter steps.** W-PRO8-Δ16's fixtures, with the merge made in reply B instead of A (`m8/j-m8-2/repro.mjs`).
     The confirmation made in A is the trigger: without it, A keeps the known block by its key, with the merged-into
     note (`control-output.txt`).
   - **What replaces the block is not judged:** M-Q1 (M5).
2. **`m8-m-a` sessions 41, 162 and 197 (a known survivor in another reply has the merged-from note …): harness
   defect.**
   - **The rule.** CV-O2's rules are per merge. A known survivor's block in another section therefore says one pointer
     for each merge into it made elsewhere.
   - **What the page shows.** In each session it shows one pointer for the merge judged, and one for a merge the
     harness does not judge:
     - **162:** `ot:Café 1` merged with `t1`, then with `t2`, in one section. The reply gives `t1` as the referent of
       `ot:Organization 0`, and `ot:Café 1` is a type's key. So the first pair is a pair of two referents (Q-M8-2).
       The other section's `ot:Café 1` block says both pointers, `t1 of Reply …` and `t2 of Reply …`
       (`replay/s162-dump.txt`).
     - **41:** `ot:…vendor-1-1`, a known type key, merged into `ot:…location-0-0`, also a known type key: a pair of
       two referents.
     - **197:** a chain. `th:ot:…ticket-2-2` was merged with `…code-3-4#2` in one section, and `…code-3-4#2` with
       `…code-3-4` in another. The first merge's note moved to `…code-3-4`'s block, where the harness's `pairOf`
       cannot place it (Q-M8-2 as extended). A third merge, of `t1` into `…code-3-4`, is the judged one
       (`replay/s197-dump.txt`).
   - **What the harness did.** It counted the expected pointers only over the merges it judges, so the extra pointer
     failed "one pointer per merge".
3. **`m8-m-a` session 246 (V-O3: a quoted text is a substring of the reliance set): harness defect.**
   - **The paste.** At step 21 the prompt is rebuilt into two batches. At steps 22 and 23 the session pastes again a
     reply made for batch `2/3` of the earlier prompt set.
   - **What the page shows.** `The reply names batch 2/3; the prompt is batch 1/2.`
   - **The text.** CV-O1 (Q-D2, option A): "A paste whose `batch` no current prompt has is rejected with C-S4's
     E-CHK-BATCH row against the current prompt of batch 1." So the page is right.
   - **What the harness did.** It checked the reply with the CLI against the prompt of the batch it pasted for (2/2).
     The page's message (against 1/2) was therefore not in the reliance set.
4. **`m8-m-b` session 28 (every Clear decision with the act it clears): harness defect (Q-M8-11, the M3.4 relabel).**
   - **The acts.** A split of `t1` in reply 320ee0d0 (local) moves `at:Rack 🖥 0/Owner` and `at:Rack 🖥 0/a~1b~0c`.
     A later reply covers those two attributes, so the split's block holds no item; its section is kept for the act.
     At known step 7, `t1` is merged with the known `ot:Data "Center" 1`.
   - **What the page shows.** The split block becomes `Split from ot:Data "Center" 1` (Q-M8-11, either admitted;
     `replay/s28b-dump.txt`). Its **Clear decision** exports `clearSplit` naming `t1` of 320ee0d0 and the two moved
     attributes. That is right: a split is saved as made.
   - **What the harness did.** M3.4 follows a relabel by the block's items. This block had none, so the harness
     dropped the split. It then read the relabelled block as a split of the known key, and wanted the act to name
     `ot:Data "Center" 1`.

5. **`m8-m-b` session 243 (at a save, each merge note names as its survivor the key the SDD written gives the
   merged thing): page defect, J-M8-3 (`m8/j-m8-3/README.md`).** The final rerun found it (M7). It passed in the run
   above.
   - **The acts.** In the second phase, `at:…version-8` is reconsidered, with no decision. Its carried record is about
     the known `th:at:…version-8`. That known thing is then merged with the known `th:at:…capacity-gb-2`.
   - **What the page shows.** The note reads `… will be saved as th:at:…capacity-gb-2.`, and Version still reads
     `Reconsidering. The acceptance by Dana Reviewer … is what will be saved unless you decide again.`
   - **What the save writes.** Version is `open`. Neither known thing is written; both are in `retiredThings`. No thing
     has the key the note names.
   - **The control.** Without the merge, the same save writes Version's carried acceptance and the known thing.
   - **The text.** CV-O2: "A reconsidered item with no decision in this session is decided by its carried record".
     CV-O3: the save "records exactly the decisions held". The merge note (Q-M7-3 B) names "exactly the key that a save
     made now writes", or no key.
   - **Not every run.** The session's previous SDD is its own first-phase save, so it carries that run's times. 13 of 18
     local runs failed.
   - **Reproduced every time.** The recording holds the previous SDD's bytes, so its replay fails on every run
     (`replay-m.mjs … --from 68 --to 94 --save-dir`; `replay-m.mjs` now keeps each recorded save's download when given
     `--save-dir`).
   - **The harness's check.** It found the merged thing by evidence, and took the reply's `th:at:…capacity-gb-2#2`,
     whose evidence happens to cover both. The verdict does not rest on that: no thing written has the key the note
     names, and the save drops a held decision.
   - **Where the evidence is.** `judge-m/replay/s243/` holds the runs, the recordings, and the save states of a passing
     and a failing run.

## M5. A question on the text (not a fix; not judged)

- **M-Q1. What an earlier reply's section shows for a known thing that a merge made in a later section put into that
  later reply's thing.**
  - **What the text covers.** CV-O2 says what a **later** reply shows for a known thing merged away: the known block
    by its key, holding that reply's items, with `{thing} is merged into {id} of Reply {h} and will be saved with it.`
    and no act. The known-survivor pointer is only for a known survivor.
  - **What it leaves open.** Neither says what an **earlier** section shows when it names the known thing and holds
    items about it.
  - **What the page does.** Without a confirmation, it shows the later-reply rendering there (J-M8-2's control).
    With one, it shows the defective second block.
  - **The question.** Is the later-reply rendering also the earlier section's? The harness judges it in neither case:
    the merged-into check stays limited to later replies, as the text is.

## M6. The harness changes for the fresh seeds (`harness/props/v-o10.mjs`)

6. **A pointer for a merge not judged** (M4.2).
   - A pointer on a known survivor's block is set aside only when a merge note of the section the pointer names holds
     its thing and is not judged here. Such a merge is a pair of two referents, a chain's earlier merge, or a merge
     with another survivor. Counted: `pointerNotJudged`.
   - The pointer for the merge judged is still required, exactly once, with the same count of the merges judged.
   - Cited: CV-O2, "These rules are per merge"; Q-M8-2 and its extension.
7. **The prompt a reply is checked against** (M4.3).
   - The CLI's reliance check now uses the current prompt of the reply's own `batch`. When no current prompt has that
     batch, it uses the current prompt of batch 1. Counted: `batchNoCurrent`.
   - Cited: CV-O1 as quoted in M4.3.
   - A batch label names the number of batches as well, so a label that some current prompt has is always the batch
     pasted for. This changes only replies made for a replaced prompt set, which both the page and the CLI reject.
8. **A relabelled split whose block holds no item** (M4.4).
   - `reconcileMade` also follows the relabel when the block holds no item. The block is then the one in the split's
     section labelled with the thing that a merge made in that section paired with the thing split, and no other split
     of the model has that label there.
   - The act is judged by the split's moved attributes, kept with the relabel, not by the block's items.
   - Cited: SDD R-S39, a split is saved as made; Q-M8-11.
9. **`--recorded m8-m-a`** (sessions 41, 162, 197, 237, 246) and **`--recorded m8-m-b`** (sessions 28 and 243).
   - 237 fails until J-M8-2 is fixed, and is its regression.
   - 243 is J-M8-3's regression. It fails in most runs, not all.

## M7. Results on the final harness, page `8bad6d02`

| Run | Result | Evidence |
|---|---|---|
| `--recorded 135afc1` after M3 | **3/3** V-O1, V-O2, V-O3 | `rerun/vo-135afc1.*` |
| Session 58 at CI's timing (the grouping as CI ran it, and as fixed) | CI's failure reproduced; with the fix, the five acts are step 28's | `replay/m58-same-second.*` |
| `m8-m-a` sessions 41, 162, 197, 237, 246 after M6 | V-O1 4/5 (237, J-M8-2), V-O2 5/5, V-O3 5/5 | `replay/vo-m8-m-a-5-fixed.*` |
| `m8-m-b` session 28 after M6 | **1/1** | `replay/vo-m8-m-b-28-fixed.*` |
| `--recorded m4` (with the pins) | **7/7**; pins J-M7-3 (a), (b), (c) and Q-M7-2 A pass. Q-M7-1 A's pin is m4's session 60, which this set runs itself | `recorded/vo-m4.*` |
| `--recorded b6cd6c4` | **7/7** | `recorded/vo-b6cd6c4.*` |
| `--recorded 704f416` | **2/2** | `recorded/vo-704f416.*` |
| `--recorded 5274a24` | **1/1** | `recorded/vo-5274a24.*` |
| `--recorded 620b72b` | **7/7** | `recorded/vo-620b72b.*` |
| `--recorded 135afc1` | **3/3** | `recorded/vo-135afc1.*` |
| `--recorded m8-m-a` | V-O1 **4/5**: 237 only (J-M8-2); V-O2 5/5, V-O3 5/5 | `recorded/vo-m8-m-a.*` |
| `--recorded m8-m-b` (28 and 243, after 243 was added) | V-O1 **1/2**: 243 only (J-M8-3); V-O2 2/2, V-O3 2/2 | `recorded/vo-m8-m-b.*` |
| **`m8-m-a`, n = 300, again on the final harness, with the pins** | pins 5/5; V-O1 **299/300**: 237 only (J-M8-2); V-O2 300/300, V-O3 300/300; crashed 0 | `final/vo-m8-m-a.*` |
| **`m8-m-b`, n = 300, again on the final harness, with the pins** | pins 5/5; V-O1 **299/300**: 243 only (J-M8-3); V-O2 300/300, V-O3 300/300; crashed 0 | `final/vo-m8-m-b.*` |
| `m8-m-b` session 243, 18 local runs | 13 fail, 5 pass (J-M8-3, timing of the previous SDD) | `replay/s243/`, M4.5 |

The page was `8bad6d02` before and after every run (`*/page-hash*.txt`).

Counts on the final n = 300 runs (`m8-m-a` / `m8-m-b`):
- `pointerNotJudged` 17 / 0;
- `batchNoCurrent` 30 / 21;
- `splitRelabelled` 9 / 14;
- `splitTwoInOneSection` 0 / 0;
- Q-M8-2 two-referent pairs 324 / 135;
- chains not judged 121 / 135;
- exports checked 1389 / 1377.

## M8. Not verified

- **Session 58 was not reproduced live.** Locally, steps 24 and 28 fall in different seconds. The same-second case
  is shown only on the local export moved to CI's timing (`replay/m58-same-second.*`).
- **J-M8-2 was not looked at in the page's code.** The judge does not read `src/`. The report gives the shorter steps,
  and the control without the confirmation. Whether other acts made in the earlier section also trigger it (a split,
  say) was not tried.
- **J-M8-3's cause is not established.** That the survivor turns on the two acceptances falling in one second is a
  supposition. Which side of J-M8-3 is wrong, the note or the save, is not judged.
- **M-Q1** (what an earlier section shows for a known thing merged into a later reply's thing) is not judged in
  either case.
- **CI was not rerun.** The coordinator runs CI.
- **A breach of the rules, disclosed.** A `grep` for `Q-M8-2` over `m8/*.md`, meant for `spec.md` and `judge.md`,
  also printed three lines of `m8/builder.md`. They were its table row for `53043b6`, its point 5 (Q-M8-2: "once
  determined, the merge is shown on the act's survivor's block, as before M8") and a heading ("Kept as they are …").
  - No classification here draws on them. The Q-M8-2 cases in M4.2 are judged from the page, the recordings and
    the operator text.
  - Later searches either left out `m8/builder*`, or printed only identifiers. One counted the `J-M8-n` ids in
    `prop-008/*.md` to number the new reports, and so counted any in `m8/builder*` as well.


# Task N: the final independent regressions on the corrected v3 candidate

The independent judge wrote this: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for Aaron
Damiano, registrar and product owner. The worktree is `C:/Users/aaron/sdd-wt/m8judgeN`, branch `p8-m8judgeN`, from
prop-008 `62deda9`. During the task the orchestrator sent two updates, and the branch merged them:
- prop-008 `98051cd`: the spec delegate's answers N-Q1 to N-Q3 (`m8/spec.md`, *Addendum: the builder's J-M8-2 and
  J-M8-3 points*), CV-O2's and CV-O3's dated notes, and Q-M8-13 (`m7/spec-open-questions.md`).
- prop-008 `360ba33`: the final candidate page, `dist/index.html` built by `node tools/build-site.mjs`, 2,492,214
  bytes, sha256 `3737e3df36486408e7abe3cd90187f95f586dfc0fa003245c5ef2cfef4a0acac`. Between `62deda9` and `360ba33`,
  `src/cli/` and `src/core/` did not change, so the CLI under test is the same in both passes.

So Task N has two groups of runs:
- **The first pass, on `fbd2929e`** (`fbd2929e720977e21c30286dcceee397d2ea1b6d204e5f9ebe7defba8a19ed9c`, 2,490,928
  bytes, built from `62deda9`). It was stopped when the final page came, as directed. Evidence:
  `m8/judge-n/first-pass-fbd2929e/`.
- **The final runs, on `3737e3df`.** Evidence: `m8/judge-n/` (outside `first-pass-fbd2929e/`).

The page hash was recorded before and after each group (`page-hash.txt` in each evidence folder).

**The rules.** `src/`, `site/`, `aids/`, `m7/builder-fix.md` and anything named `m8/builder*` were not read. No search
ran over `m8/*.md`; the files read in `m8/` were `judge.md`, `spec.md`, the `j-m8-2/` and `j-m8-3/` folders, and the
judge's own `j-m8-4/` and evidence under `judge-k/`, `judge-m/` and `judge-n/`. The
merge of `360ba33` brought a changed `m8/builder.md` into the worktree; it was not opened. The page and the CLI ran as
black boxes. No `git stash`, no change to any `node_modules`, no Docker; nothing was pushed or merged other than the
two merges into this branch that the orchestrator directed. No sub-agent was used. Playwright 1.56.1 (Chromium 141)
came from `C:/Users/aaron/sdd-wt/node_modules`.

**A breach of the rules, disclosed.** To find the replay script for session 113, the judge ran one content search
over the whole worktree for the text `Split dialog lists`. It left out `src/`, `site/`, `aids/` and `node_modules/`,
but not `m8/builder*` explicitly, as the brief requires. The search listed file names only, no lines. No file named
`m8/builder*` was among the 17 it listed: all were the judge's own replay scripts and dumps. Nothing in this section
draws on it.

**In short.**
- On the final page `3737e3df`, every run of the set passes.
- The drop-confirm control fails, as it must.
- 237, 243 (in both of its orders) and J-M8-4 pass.
- No page defect and no new question was found.
- J-M8-4 was a page defect on `fbd2929e` (N4).
- The runs found five harness defects (three on the first pass, two on the final page). All are fixed, and the runs
  were repeated on the final harness `e596678` (N1, N3).

## N1. The harness brought to M-Q1, N-Q2, N-Q3 and Q-M8-13 (`harness/props/v-o10.mjs`)

All in `harness/props/v-o10.mjs`. Commits: `fe2ff5f` (first pass), `65280bf`, `50a96e9` and its correction `3857460`,
`e596678`. Each change carries its reason in a comment at the code. Every new clause is in `RC`, and every new
count is in the summary's `counts`.

**M-Q1, decided points (1) to (3), in both J-M8-2 cases.** An earlier section than the merge's that names a known
thing K, which a later section's merge puts into that later reply's thing S. The check applies both when the earlier
section has no merge of its own (J-M8-2) and when it has one (J-M8-4, N-Q2). New clauses:
- `earlierKnown`, points (1) and (2):
  - exactly one known block K by key;
  - that section's items about K, and about the things its own merges put into K, sit in that block;
  - its own merge notes are on that block, with their **Clear decision**;
  - no block bears the later reply's report;
  - no other block stands for S, unless that section has an S of its own;
  - no merged-from note names K.
  - An own merge of the earlier section that K does not survive as proposed is counted apart
    (`earlierOwnMergeNotJudged`).
- `earlierKnownForm`, Q-M8-12 (i), open: either rendering is admitted and counted (`q812Form`):
  - A: the merged-into note with **Go to the merge**;
  - B: no merge text;
  - for a pair of two referents (Q-M8-2), the survivor's pointer (`q812TwoRefs`).
- `earlierStays`, point (3): a known Confirm made in the earlier section on a thing that a later section's merge took
  away keeps that section shown, with items or the kept-for-acts text.
  - Where the confirmation shows is Q-M8-12 (ii): either is admitted, counted in `q812Conf`.
  - So is the case where it shows on the block holding the merge note in another section (`q812ConfOnMergeBlock`).

**N-Q3: "carries" is R-S40's carried, judged before R-S39's merges.**
- A known thing (not a referent) resolves when at least one attribute about it is still a slot and every such
  attribute is carried unchanged, whether or not it is decided again in this session. Until Task N, a thing whose
  every attribute was decided again was not judged.
- A determined note whose survivor a save made now would not write to `things` may read the neutral text
  (`noteNeutralDetermined`); so may every note of a chain (`chainNeutralAllDetermined`).
- New clause `noteKeyWritten`: at each save, the key a determined note names is in the saved `things`. The key is
  looked up in `things`, not by evidence.
- New clause `noteNeutralSave`: a neutral note on a merge whose survivor is determined, and keyed exactly, is
  admitted only when that key is not in `things` (`noteNeutralSaveJudged` / `noteNeutralSurvivorRetired`).
- The evidence-based judgement of the save's key (`g2Save`) is withdrawn; where it would have disagreed is counted
  (`g2EvidenceDisagrees`).

**Q-M8-13, open.**
- New clause `q813`: a save does not write the carried record of an attribute about a known thing that a standing
  determined merge takes away and that is not decided in this session.
- Writing it `open` is admitted. The open case and the carried case are counted apart (`q813Open`, `q813Written`).
- So are split-moved items (`q813SplitOpen`, `q813SplitWritten`).
- The text `This save would not record your decisions as made, …` still fails the property (the clause
  `V-O1 the save`).

**J-M8-3 neutral text (decided by N-Q3; the judge's reading).** In `m8-m-b` session 243, `capacity-gb-2` is carried
(R-S40), so both things resolve, and rule (3) decides the survivor by the two `acceptance.at` values:
- **Failing order.** The survivor goes to `retiredThings`, the note must be neutral, and the save puts Version in
  `open` (Q-M8-13, admitted).
- **Other order.** The note names `version-8`, which the save writes.

The harness judges both, and the standalone `j-m8-3-orders.mjs` makes either order on demand.

**Harness defects found by the runs, fixed, and replayed:**

| Found by | Defect | Fix | Replay |
|---|---|---|---|
| first pass `m8-n-a` session 7 (`fbd2929e`) | a known survivor's **Clear decision** on the confirmation of a thing merged into it clears that thing's confirmation; the harness expected the export to keep it | the expectation follows the merge (`viaMergeK` in the export, `viaMergeW` in the work file), counted `clearConfirmViaKnownMerge` (`65280bf`) | `first-pass-fbd2929e/v-o/replay/vo-m8-n-a-7.*` |
| first pass `m8-n-a` session 13 | the `q813` detail threw on an undefined mapping | `String(…)` (`65280bf`) | in the final runs |
| first pass `m8-n-a` session 16 | the note's key was judged on a neutral note of a determined merge (`q[2]` undefined) | judged only on a determined text (`65280bf`) | in the final runs |
| `m8-n-b` session 45 (`3737e3df`) | a chain's unjudged note quoting the same `{id}` set aside the pointer of a judged merge into the same known survivor, so that merge lacked its pointer ("one pointer per merge") | a pointer whose `{id}` a judged merge into the same survivor takes away is that merge's pointer, counted `pointerOfJudgedInChain`. A first attempt (`50a96e9`) was wrong; `3857460` corrects it, after a dump showed one pointer per merge (`v-o/replay/s45-dump.txt`) | `v-o/replay/vo-m8-n-b-45-fixed.*` **1/1** |
| `m8-n-b` session 113 (`3737e3df`) | a chain's determined note (known `th:at:Organization 1/a~1b~0c` merged with `t3`, then with `t1`; both notes on `t1`'s block, both saved as `ot:Contract 0`) was placed by the "reply's thing survives" fallback as `t3`'s; the later reply's merged-into note names `t1`, the chain's block, and failed | such a note is not placed (Q-M8-2 as extended, K-Q2), counted `chainNoteNotPlaced` (`e596678`) | `v-o/replay/vo-m8-n-b-113-fixed.*` (113 and 45) **2/2**; dump `v-o/replay/s113-dump.txt` |


## N2. Results on the final page `3737e3df`

The harness at each run is named. The final harness is `e596678`. The page was `3737e3df` before and after every
run of this group (`page-hash.txt` in each folder).

| Run | Result | Evidence |
|---|---|---|
| Runner (`tools/run-witnesses.mjs`), `witness-check`, `registry-check` | **641 pass, 0 fail**, 0 pending; both checks ok (261 witness files, 5409 digests; 557 registry rows) | `runner/` |
| H-O1 | **102/102** | `scenes/h-o1.*` |
| H-O3 | **19/19** | `scenes/h-o3.*` |
| H-S1 on the host, `sh harness/h-s1.sh <out> 1 m8-n-h-s1-final` | **pass** (exit 0): 0 failed, 0 incomplete. Guard controls 2/2 and 1/1; guard log empty; runner 641/0. Properties: V-S1 441, V-S2 400, V-S3 200, V-S4 400, V-S5 382, V-S6 704, V-S7 200, V-S8 200, V-S9 132, V-S9 default time 26, V-S10 18, all pass | `h-s1/` |
| V-S1 browser half (`v-s.mjs --only V-S1 --scale 1 --g3 1`, seed `m8-n-v-s1-final`) | **441/441** (431 cases for browser parity, each byte-equal to the CLI; 10 finished early); network guard log empty | `v-s1-browser/` |
| V-S9: the fixed-seed set, the default-time set, the `g3/17` replay | inside H-S1: fixed-seed **132/132**, default time **26/26**, `g3/17` replay (`ci-704f416`, saved inputs: E-USAGE, exit 2) **1/1** | `h-s1/properties.log` |
| V-O `m8-n-b`, n = 300, with the pins, harness `880793c` (the merge of `360ba33` over `65280bf`) | pins **5/5**; V-O1 **298/300**: sessions 45 and 113 fail, both harness defects (N3); V-O2 300/300, V-O3 300/300; crashed 0 | `v-o/vo-m8-n-b.*` |
| Sessions 45 and 113 again, on the final harness | **2/2** | `v-o/replay/vo-m8-n-b-113-fixed.*` |
| V-O `m8-n-b`, n = 300, with the pins, **again on the final harness** | pins **5/5**; V-O1 **300/300**, V-O2 300/300, V-O3 300/300; crashed 0. The harness is `e596678`, with no edits (`harness-commit.txt`) | `v-o/final-harness/` |
| `--recorded m4` (with the pins) | **7/7**; pins J-M7-3 (a), (b), (c) and Q-M7-2 A pass (Q-M7-1 A's pin is m4's session 60, in the set) | `recorded/vo-m4.*` |
| `--recorded b6cd6c4` | **7/7** | `recorded/vo-b6cd6c4.*` |
| `--recorded 704f416` | **2/2** | `recorded/vo-704f416.*` |
| `--recorded 5274a24` | **1/1** | `recorded/vo-5274a24.*` |
| `--recorded 620b72b` | **7/7** | `recorded/vo-620b72b.*` |
| `--recorded 135afc1` | **3/3** | `recorded/vo-135afc1.*` |
| `--recorded m8-m-a` (41, 162, 197, **237**, 246) | **5/5** | `recorded/vo-m8-m-a.*` |
| `--recorded m8-m-b` (28, **243**) | **2/2**; 243 drew the failing order | `recorded/vo-m8-m-b.*` |
| `m8-m-b` session 243, runs 2 to 5, recorded | **4/4**. Runs 2, 3 and 5 drew the failing order; run 4 drew the other | `recorded/vo-m8-m-b-243-run*.*`, `recorded/rec-243-run*/` |
| Drop-confirm control (`--n 12 --seed m4-v1.0-vo --control-drop-act confirm --no-pins`) | **fails, as it must**: V-O1 4/12. "one act per act-performing action" fails 33 times, in exactly the 8 sessions holding a Confirm act (0 to 6, 10) and in no other. V-O2 12/12, V-O3 12/12 | `v-o/control-drop-confirm.*` |
| J-M8-2 with the confirmation (`m8/j-m8-2/repro.mjs`) | **conforms** (below) | `repro/j-m8-2-confirm-output.txt` |
| J-M8-2 control (no confirmation) | **conforms** | `repro/j-m8-2-control-output.txt` |
| J-M8-4 (`m8/j-m8-4/repro.mjs`) and its control | **conforms**: every `VERDICT` line as N-Q2 wants | `repro/j-m8-4-*.txt` |
| J-M8-3, failing order (`repro/j-m8-3-orders.mjs --order fail --save`) and its control | **conforms**: the note is neutral; the save retires both things and writes Version `open` (Q-M8-13, admitted) | `repro/j-m8-3-fail-*` |
| J-M8-3, other order (`--order other --save`) and its control | **conforms**: the note names `…/version-8`, which the save writes to `things` | `repro/j-m8-3-other-*` |

**237, 243 and J-M8-4 on `3737e3df`: all three pass.**
- **237** (`m8-m-a`; J-M8-2 in a session):
  - `earlierKnownJudged` 1, `earlierStaysJudged` 1;
  - `q812Form` "A (merged-into text), acts not offered, no confirmation" 1;
  - `q812Conf` "elsewhere (A2: on the merge's block)" 1, `q812ConfOnMergeBlock` 1.
- **243** (`m8-m-b`; J-M8-3) passed in all five runs, in both orders.
  - In the failing order (four runs): `noteNeutralDetermined` 7, `noteNeutralSaveJudged` 3,
    `noteNeutralSurvivorRetired` 3, and `q813Open` 3 per run (Version `open` at each of the three saves).
  - In the other order (run 4): `noteKeyWrittenJudged` 3.
- **J-M8-4**: see N4.

**J-M8-2 as the page shows it now** (both pages give the same output; the files are byte-identical):
- Reply A's section shows its own `t1` with no item, and the known block `th:at:Organization/Cost Center` holding
  Cost Center and `th:at:Organization/Cost Center is merged into t1 of Reply 3cc841b5 and will be saved with it.`
  with **Go to the merge** (Q-M8-12 (i), option A).
- The confirmation made in A is shown on B's `t1`, with the merge note (Q-M8-12 (ii), A2).
- With no confirmation (the control), the same, without it.

**Counts on the `m8-n-b` n = 300 (harness `880793c`).**
- Exports checked: 1366.
- Q-M8-13: `q813Open` 32, `q813Written` 0, `q813SplitOpen` 5, `q813SplitWritten` 0.
- N-Q3:
  - `noteNeutralDetermined` 6;
  - `noteNeutralSaveJudged` 1, `noteNeutralSurvivorRetired` 1;
  - `noteKeyWrittenJudged` 32;
  - `g2EvidenceDisagrees` 0.
- M-Q1 and Q-M8-12: `earlierKnownJudged` 0, `earlierStaysJudged` 0. No random session drew the case: M-Q1 was
  exercised by 237 and the repros only.
- Q-M8-2: two-referent pairs 292; chains, neutral notes judged 219, determined 118.
- Pointers: `pointerNotJudged` 27, `mergeChainPointer` 9.
- Q-M8-7: 11 (acts offered, confirmation shown).

**The run on the final harness** gives the same counts, save three:
- `pointerNotJudged` falls from 27 to 19;
- `pointerOfJudgedInChain` is 54 (the session-45 fix);
- `chainNoteNotPlaced` is 3 (the session-113 fix).

## N3. Every failure, classified

| Where | Failure | Class |
|---|---|---|
| First pass, `m8-n-a` sessions 7, 13, 16 | see N1's table | **harness defect**, fixed in `65280bf` |
| `m8-n-b` session 45 | a known survivor in another reply lacked the pointer of a judged merge | **harness defect**, fixed in `3857460`; 45 passes on the final harness |
| `m8-n-b` session 113 | the merged-into note of a known thing merged twice in one section (a chain) names `t1`, the chain's block; the harness wanted `t3` | **harness defect**, fixed in `e596678`; 113 passes on the final harness |
| J-M8-4 on `fbd2929e` | A shows no `ot:Organization` block and a second block marked `t1` | **page defect**, governed by M-Q1 (1), (2) and N-Q2 (decided); fixed on `3737e3df` |
| Drop-confirm control | V-O1 4/12 | **expected**: the control must fail |

**On `3737e3df`, no page defect was found and no known open question failed.**

On session 113, what the page does (dump: `v-o/replay/s113-dump.txt`; the reply hashes are the replay's):
- Reply `c19b7d24` merged the known `th:at:Organization 1/a~1b~0c` with `t3`, then with `t1`. Both notes stand on
  `t1`'s block, and both read `… will be saved as ot:Contract 0.` (`t1` is `ot:Contract 0`'s referent).
- In the later reply `acd0f1be`, the known block says:
  - `th:at:Organization 1/a~1b~0c is merged into t1 of Reply c19b7d24 and will be saved with it.`
    (`data-merged-into="t1"`);
  - and also `t3 of Reply c19b7d24 is merged into th:at:Organization 1/a~1b~0c; the merge is on its block in Reply
    c19b7d24.`
- Which `{id}` a chain's notes and pointers name is Q-M8-2 as extended (K-Q2), admitted either way. The second text,
  a merged-from pointer on a block that is itself merged away, is admitted under the same question and not judged.


## N4. J-M8-4: J-M8-2's variant made by merges

The report is filed in `m8/j-m8-4/`, in the same form as `m8/j-m8-2/`: README, `repro.mjs`, its output, the control
and the page hash.
- **On `fbd2929e` it is a page defect.** Reply A's section shows no `ot:Organization` block, and two blocks marked
  `t1` with A's report. The second holds Cost Center, a merged-from pointer and the first merge's note.
- **It is governed by M-Q1 (1) and (2), and by N-Q2 (decided)**, not by Q-M8-2. Q-M8-2 covers only what B's `t1`
  shows for the first merge, and which block shows a pair of two referents in B.
- **On `3737e3df` it is fixed.** Every `VERDICT` line is as N-Q2 wants. A's known block `ot:Organization` holds Cost
  Center, the merged-into note (Q-M8-12 (i), option A) and the first merge's neutral note with its **Clear decision**.
  B's `t1` holds a pointer for the first merge (Q-M8-2 as extended). The README has a section on the final page.
- **No V-O session drew it.** `earlierOwnMergeJudged` is 0 in every run here, so the harness's check for it
  (`earlierKnown` with an own merge) was exercised by no session. The repro is its only test.

## N5. The first pass, on `fbd2929e` (stopped when the final page came, as directed)

Evidence: `m8/judge-n/first-pass-fbd2929e/`. The harness was at `fe2ff5f`; the fixes for its V-O failures
(`65280bf`) came after the run was stopped.

| Run | Result | Evidence |
|---|---|---|
| Runner, `witness-check`, `registry-check` | **641 pass, 0 fail**; both checks ok | `runner/` |
| H-O1 | **102/102** | `scenes/h-o1.*` |
| H-O3 | **19/19** | `scenes/h-o3.*` |
| H-S1 on the host, seed `m8-n-h-s1` | **pass** (exit 0): 0 failed, 0 incomplete. Guard controls 2/2 and 1/1; guard log empty; runner 641/0. Properties: V-S1 441, V-S2 400, V-S3 200, V-S4 400, V-S5 382, V-S6 664, V-S7 200, V-S8 200, V-S9 132 (with the `g3/17` replay), V-S9 default time 26, V-S10 18: all pass | `h-s1/` |
| V-S1 browser half, seed `m8-n-v-s1` | stopped at browser case 150 of 431, none failed; the CLI part done | `v-s1-browser/` |
| V-O `m8-n-a`, n = 300, with the pins | stopped at 20/300; pins **5/5**; V-O1 **17/20**, sessions 7, 13 and 16, all harness defects (N1); V-O2 20/20, V-O3 20/20 | `v-o/vo-m8-n-a.*`, `v-o/replay/` |
| J-M8-2 with the confirmation, and its control | **conform** (the same output as on `3737e3df`) | `repro/j-m8-2-*` |
| J-M8-4 and its control | **page defect** (N4) | `m8/j-m8-4/` |
| J-M8-3, both orders, with controls and saves | **conform**, as on `3737e3df` | `repro/j-m8-3-*` |
| `--recorded` sets | not run on this page | |

Notes on this group:
- H-S1 ran on the `62deda9` tree throughout. Its page-hash file records `fbd2929e` before and `3737e3df` after,
  because the page was rebuilt while it ran. H-S1 does not use the page, and `src/cli/` and `src/core/` are the same
  in both trees.
- The first-pass repro outputs here were moved from `m8/judge-n/repro/`, where `fe2ff5f` had committed them.

## N6. Questions

None. No N-Q-n is raised. The cases found here are covered by:
- the decided points (M-Q1 (1) to (3), N-Q2, N-Q3);
- or the open questions that admit either outcome (Q-M8-2 as extended, Q-M8-12 (i) and (ii), Q-M8-13, Q-M8-5,
  Q-M8-7).

## N7. Not verified

- **CI was not run.** The coordinator runs CI.
- **No mutants were run** against the new clauses. Two things do show that the checks can fail:
  - Q-M8-13's, M-Q1's and N-Q2's checks failed on `fbd2929e` where the page was wrong (J-M8-4 by its repro);
  - the drop-confirm control fails.
- **M-Q1's and N-Q2's checks are exercised by few cases.** No random V-O session (320 on two seeds) drew a known thing
  merged into a later reply's thing and named in an earlier section (`earlierKnownJudged` 0). They are exercised by
  `m8-m-a` session 237 and by the repros only, and N-Q2's case (an own merge in the earlier section) by the J-M8-4
  repro alone.
- **The first `m8-n-b` n = 300 ran on harness `880793c`**, before the fixes for sessions 45 and 113. Its two failures
  were replayed on the final harness. The whole n = 300 was then run again on the final harness with the same seed:
  300/300.
- **Q-M8-12 (ii), option A1** (the confirmation on the known block in the earlier section) was not drawn; only A2 was
  seen.
- **Session 243's order is not chosen by the harness.** It turns on the times of the previous SDD. Five runs drew the
  failing order four times and the other order once. `j-m8-3-orders.mjs` makes either order on demand.
- **The first pass was stopped partway**: the V-O and V-S1 browser runs, as directed. Its recorded sets were not run.
- **The rules.** `m8/builder.md`, changed by the merge of `360ba33`, was not opened. One search did not leave out
  `m8/builder*` explicitly. It listed file names only, and no `m8/builder*` file among them (disclosed above).

# Task O: CI's two V-O failures on the final page (`4ab8a6e`, sessions 61 and 101), classified

The independent judge wrote this: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for Aaron
Damiano, registrar and product owner. The worktree is `C:/Users/aaron/sdd-wt/m8judgeN`, branch `p8-m8judgeN`, with
prop-008 `7410c0b` merged in.
- `7410c0b` holds CI's evidence for `4ab8a6e` in `m8/ci-4ab8a6e/`.
- Between Task N and `7410c0b`, nothing changed under `src/`, `site/`, `tools/` or `harness/`. The page is still
  `3737e3df36486408e7abe3cd90187f95f586dfc0fa003245c5ef2cfef4a0acac`. It was checked before and after each run
  (`page-hash.txt` in each folder of `m8/judge-o/`).

**What CI found.**
- Acceptance passed, and so did release verification's `verify` job.
- `browser-properties` failed. V-O on seed `rc-vo-4ab8a6e7283a0a4caa69880c0f35ad7b99dc0891`, n = 300, with the pins
  5/5, gave V-O1 298/300. Sessions 61 and 101 failed, and no other (`release.log`, lines 1199 to 1235).

**In short.**
- **Session 61 is a harness defect.** It is fixed in `e624abc`.
- The fresh seed `m8-o-a` found one more harness defect, in session 152. It is fixed in `571a21b`, and everything was
  run again on that harness.
- **Session 101 is a page defect**, filed as **J-M8-5** with a standalone repro (`m8/j-m8-5/`).
- One question is raised on the text, **O-Q1**. It was seen in session 61, and no property fails on it.
- **On the final harness `571a21b`**, every `--recorded` set passes, except 101 in the new set `4ab8a6e`, which is
  J-M8-5. `m8-o-a` at n = 300 passes 300/300 with the pins, and H-O1 passes 102/102 (O4).

## O1. The replays

Sessions 61 and 101 were run locally on `3737e3df` with the Task N harness (`e596678`), with recordings
(`m8/judge-o/replay/vo-ci-61-101.*`, `replay/rec/`). Both failed as in CI: V-O1 0/2, on the same four clauses.
`replay/s61-dump.txt` and `replay/s101-dump.txt` show the page at the failing steps (the judge's replay script,
`m8/judge-m/replay/replay-m.mjs`).

## O2. Every failing property, classified

| Session | Clause (CI's count) | Class | Cause |
|---|---|---|---|
| 61 | "a split of a known thing: a section other than the one where it was made shows the moved attributes … in a block Split from {thing}" (step known 9) | **harness defect** | below |
| 61 | "an act changes decisions only for the keys it names" (2 fails, step known 10) | **harness defect** | the same |
| 61 | "Reject thing changes no item outside its scope …" (step known 10) | **harness defect** | the same |
| 101 | "Go to the split and Go to the confirmation bring the authoritative split block or confirmation into view and focus it" (2 of 50, steps known 9 and 10) | **page defect, J-M8-5** | below |
| `m8-o-a` 152 (the judge's fresh seed, O4) | "acts as performed: one act per act-performing action, in order" and "Reject thing as CV-O2's per-item acts, in key order" | **harness defect** | below |

**Session 61 (harness).** In one section the session made two splits of the known `ot:Person 0`:
- the first moved `at:Person 0/Notes` and `…/purchase-date-2`;
- the second moved `at:Person 0/Owner 2`.

Every moved attribute is shown with a later reply. So that section holds two authoritative blocks
`Split from ot:Person 0`. Both are empty, each has its **Clear decision**, and both have one ref.

At step known 9, the harness pressed the first block's **Clear decision**. The page undid the first split: its act
log reads `clearSplit … clears 18`, and the later reply's `Split from` block for Notes and purchase-date went.

The harness took a split as undone only when no block `Split from ot:Person 0` was left in that section. One was left,
the second split's, so the model kept both splits:
- At step 9 it wanted a block elsewhere for Notes and purchase-date (the first clause).
- At step 10 it computed **Reject thing**'s scope on `ot:Person 0`'s known block without Notes and purchase-date,
  which the page rightly rejected (the other two clauses).

The page conforms here. CV-O2 says **Clear decision** undoes the split, and after it those attributes are about
`ot:Person 0` again.

The fix (`e624abc`, `doClearConfirm`): failing the old test, the split undone is the one of that thing's splits in that
section whose moved attributes no block `Split from` that thing holds after the act, when exactly one is. This is
counted as `splitOfTwoUndone`. On the fixed harness, session 61 passes (`replay/vo-ci-61-fixed.*`, 1/1;
`splitOfTwoUndone` 1).

**Session 101 (page, J-M8-5).** The steps, cut down, are in `m8/j-m8-5/README.md`:
- In reply Y's section, **Confirm assessed** on the known `ot:Server 1`.
- In reply X's section, a merge into the known `ot:Data "Center" 0`. In Y's, `ot:Server 1` is merged with
  `ot:Data "Center" 0`.
- The page then shows the confirmation, each with a **Clear decision**, on `ot:Data "Center" 0`'s block in **both**
  sections.
- A split of `ot:Data "Center" 0` made in X has a block that says `The confirmation of ot:Server 1 is on its block in
  Reply b8737c5d.` (Y). Its **Go to the confirmation** focuses the confirmation in **X**, the block's own section.

CV-O2 (iii) gives `{h}` as the section where the act was made and has the link bring "the authoritative confirmation"
there. The page's text names Y and its focus goes to X.

Q-M8-7 (open) asks where such a known survivor's confirmation is shown: option A puts it where it was made (Y), option
B on the block of the merge made first (X). The page shows it in both. Its link's text follows A and its target
follows B. Under either option, one link's text and target disagree, so this is a defect; Q-M8-7 decides only which
side the fix takes.

`repro.mjs` gives `VERDICT defect: true` (`repro-output.txt`). Its control (`control-output.txt`), without X's merge,
shows the confirmation in Y only.

**`m8-o-a` session 152 (harness; found by the fresh-seed run in O4).**
- The failing clauses were "acts as performed: one act per act-performing action, in order" and "Reject thing as
  CV-O2's per-item acts, in key order".
- At step 12, **Reject thing** on `t1` cleared, by (c), the carried accept of `at:…/ip-address-12`. Its act for that
  item is a `clearDecision`. At step 13, **Reject** on that item recorded a `decide` (reject). In the run, the two
  fell in one second.
- The harness took a reject of any item the **Reject thing** had changed as the group's. So it took step 13's act into
  step 12's group, and found the next act, a split, in step 13's place.
- The replay passes, because there the two acts fell in different seconds.
- `v-o/replay/o152-same-second.mjs` takes the replay's export and moves step 13's act into step 12's second. It then
  applies the grouping, copied from the harness. As the run ran it, the group took 12 acts and the next was the split.
  With the fix, it took 11, and the next was step 13's reject (`o152-same-second.txt`).
- The page conforms: it recorded one act per action, in key order.

## O3. The harness changes (`harness/props/v-o10.mjs`)

- `e624abc`, `doClearConfirm`: the split undone by a **Clear decision** on one of two splits of one thing in one
  section (session 61). New count: `splitOfTwoUndone`.
- `e624abc`, `RECORDED['4ab8a6e']`: seed `rc-vo-4ab8a6e7283a0a4caa69880c0f35ad7b99dc0891`, sessions 61 and 101.
  Session 101 fails until J-M8-5 is fixed, as 237 did for J-M8-2.
- `571a21b`, `actsAgree` (the Reject-thing group): a reject for an item the act changed is the group's only when the
  act left it rejected (session 152).
- `571a21b`, `RECORDED['m8-o-a']`: session 152.

## O4. Results, page `3737e3df`

**First round, on harness `e624abc`** (`m8/judge-o/scenes/`, `recorded/`, `v-o/`):

| Run | Result | Evidence |
|---|---|---|
| H-O1 | **102/102** | `m8/judge-o/scenes/` |
| `--recorded m4` (with the pins) | **7/7**; pins J-M7-3 (a), (b), (c) and Q-M7-2 A pass | `recorded/vo-m4.*` |
| `--recorded b6cd6c4` | **7/7** | `recorded/` |
| `--recorded 704f416` | **2/2** | `recorded/` |
| `--recorded 5274a24` | **1/1** | `recorded/` |
| `--recorded 620b72b` | **7/7** | `recorded/` |
| `--recorded 135afc1` | **3/3** | `recorded/` |
| `--recorded m8-m-a` | **5/5** | `recorded/` |
| `--recorded m8-m-b` | **2/2** (243 drew the failing order: `noteNeutralSurvivorRetired` 3) | `recorded/` |
| `--recorded 4ab8a6e` (new) | V-O1 **1/2**: 61 passes; 101 fails on the Go to clause alone, at known 9 and 10 (J-M8-5); V-O2 2/2, V-O3 2/2 | `recorded/vo-4ab8a6e.*` |
| V-O `m8-o-a`, n = 300, with the pins | pins **5/5**; V-O1 **299/300**: session 152, a harness defect (O2); V-O2 300/300, V-O3 300/300; crashed 0 | `v-o/vo-m8-o-a.*` |
| `m8-o-a` session 152 replayed; and at the run's timing | replay **1/1** (the two acts fell in two seconds); at the run's timing, the failure reproduced and the fix shown | `v-o/replay/` |

**Final round, on harness `571a21b`** (no edits: `m8/judge-o/final/harness-commit.txt`):

| Run | Result | Evidence |
|---|---|---|
| `--recorded m4` (with the pins) | **7/7**; pins J-M7-3 (a), (b), (c) and Q-M7-2 A pass | `final/recorded/vo-m4.*` |
| `--recorded` b6cd6c4, 704f416, 5274a24, 620b72b, 135afc1 | **7/7, 2/2, 1/1, 7/7, 3/3** | `final/recorded/` |
| `--recorded m8-m-a` | **5/5** | `final/recorded/` |
| `--recorded m8-m-b` | **2/2** (243 drew the failing order) | `final/recorded/` |
| `--recorded 4ab8a6e` | V-O1 **1/2**: 61 passes; 101 fails on the Go to clause alone (J-M8-5); V-O2 2/2, V-O3 2/2 | `final/recorded/vo-4ab8a6e.*` |
| `--recorded m8-o-a` (152) | **1/1** | `final/recorded/vo-m8-o-a.*` |
| V-O `m8-o-a`, n = 300, with the pins, again | pins **5/5**; V-O1, V-O2, V-O3 **300/300**; crashed 0 | `final/v-o/vo-m8-o-a.*` |

H-O1 was not run again for `571a21b`: it does not use `harness/props/v-o10.mjs`. Its first-round result, 102/102 on
the clean page, stands.

The page was `3737e3df` before and after every run of both rounds (`page-hash.txt` in each folder).

Counts on the `m8-o-a` n = 300 (the same in both rounds):
- exports checked 1423;
- `splitTwoInOneSection` 25, `splitOfTwoUndone` 1;
- Go to the split / confirmation pressed 43;
- Q-M8-7: 8 (acts offered, no confirmation shown).

No session of `m8-o-a` drew J-M8-5's case.
| J-M8-5 repro and its control | defect reproduced; control as described | `m8/j-m8-5/` |

## O5. A question on the text (not a failure)

**O-Q1. Two splits of one known thing in one section, each block empty (SDD-operator CV-O2, *Where an act on a thing
is made* (ii); **Split…**).**
- **The text.** A split's authoritative block "stays in the section where the split was made, with its **Clear
  decision**, even when every attribute it moved is shown with another reply". The block is `Split from {id}`.
  Unlike a merge, a split has no note naming what it did.
- **The case.** Session 61 made two splits of `ot:Person 0` in one section. All their attributes are shown with later
  replies, so that section shows two blocks `Split from ot:Person 0`. They have the same text, no item, and a
  **Clear decision** each (`replay/s61-dump.txt`, before event 112). Which split each **Clear decision** undoes can
  be told only by **Go to the split** from a later reply's block, which focuses one of them.
- **Options.**
  - **A.** An empty authoritative split block names the attributes it moved.
  - **B.** As now: the blocks are told apart only through **Go to the split**.
- **Recommendation.** A. A **Clear decision** should say what it undoes where it is pressed.
- **Assumed meanwhile.** Nothing. V-O judges which split was undone by the page's result, not by the block's text.

## O6. Not verified

- **CI was not rerun.** The coordinator runs CI.
- **No mutants were run** against the harness changes. The replays of sessions 61 and 152 show the changes in effect.
- **Session 152's fix is shown at the run's timing by a copy of the grouping**, not by the harness itself; the live
  replay fell in two seconds.
- **J-M8-5's repro uses the session's own inputs** (the previous SDD, schema and replies from the recording), not
  repository fixtures. It was not cut down further.
  - Whether the confirmation is shown in two sections without a split was not tried apart from the control.
  - Whether a block that is not a split block shows the same mismatch was not tried apart from the control.
- **J-M8-5 was not looked at in the page's code.** The judge does not read `src/`.
- **The rules.**
  - `m8/builder*` was not opened.
  - Searches made for Task O left out `m8/builder*` explicitly, except one: a content search over the worktree for
    `holds the blocks the acts made in it name`. It left out `src/`, `site/`, `aids/` and `node_modules/` but not
    `m8/builder*`. It listed file names only, and it listed one file, `harness/props/v-o10.mjs`.
  - No other breach.

# Task P: the full set on the page with J-M8-5 fixed (`05d260d`, page `7872cf8a`), and CI's two V-O failures on it

The independent judge wrote this: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for Aaron
Damiano, registrar and product owner. The worktree is `C:/Users/aaron/sdd-wt/m8judgeN`, branch `p8-m8judgeN`. The
coordinator directed two merges: prop-008 `05d260d`, then `31402a3`.
- `node tools/build-site.mjs` built `dist/index.html`:
  `7872cf8ae2981c998805c1c95d11595e16f33418dff1888d2b6c8e1c9ae1da4e`, 2,493,382 bytes, as the coordinator gave it.
- `31402a3` adds only `m8/ci-05d260d/` and `m8/mutants/`, so the page did not change.
- The page was checked before and after every run (`page-hash.txt` in each folder of `m8/judge-p/`).

**In short.**
- **No page defect was found.**
- **J-M8-5 is fixed.** Its repro gives `VERDICT defect: false`. **Go to the confirmation** now focuses the
  confirmation in Reply `b8737c5d`, the one its text names. The control is unchanged.
- **101 passes.** `--recorded 4ab8a6e` gives 2/2.
- **Every V-O failure in Task P was a harness defect**, and each is fixed. There were seven:
  - CI `05d260d` sessions 148 and 247;
  - the judge's fresh seeds: `m8-p-a` 25, `m8-p-b` 97, 222 and 1, and `m8-p-d` 3.
- **The harness changed six times**, ending at **`58eb124`** (P3). CI ran on `571a21b`, so it needs a rerun.
- **On the final harness**:
  - every `--recorded` set passes, the three new ones (`05d260d`, `m8-p-a`, `m8-p-b`) among them;
  - the drop-confirm control fails, as it must.
  - `m8-p-e` at n = 300 with the pins passes **300/300** on `87d55e0`. That is the harness before the last change,
    which touches only the model after a merge's **Clear decision** (P3).
- **Run once, on `571a21b`, all passing:** the runner, H-O1, H-O3, H-S1 on the host (with V-S9's three sets), the V-S1
  browser half and the repros.
- **Two questions on the text, P-Q1 and P-Q2 (P4).** Neither is judged.
- **The acceptance seed set, version 1** is in P5.

## P1. Results

**Run once, harness `571a21b`** (these runs do not use the V-O harness; folders under `m8/judge-p/`):

| Run | Result | Evidence |
|---|---|---|
| Runner (`tools/run-witnesses.mjs`), `witness-check`, `registry-check` | **641 pass, 0 fail**, 0 pending; both checks ok (261 witness files, 5409 digests; 557 registry rows) | `runner/` |
| H-O1 | **102/102** | `scenes/h-o1.*` |
| H-O3 | **19/19** | `scenes/h-o3.*` |
| H-S1 on the host, `sh harness/h-s1.sh <out> 1 m8-p-h-s1` | **pass** (exit 0): 0 failed, 0 incomplete. Guard controls 2/2 and 1/1; guard log empty; runner 641/0. V-S1 441, V-S2 400, V-S3 200, V-S4 400, V-S5 382, V-S6 700, V-S7 200, V-S8 200, V-S9 132, V-S9 default time 26, V-S10 18, all pass | `h-s1/` |
| V-S9: the fixed-seed set, the default-time set, the `g3/17` replay | inside H-S1: **132/132**, **26/26**, **1/1** (E-USAGE, exit 2) | `h-s1/properties.log` |
| V-S1 browser half (`v-s.mjs --only V-S1 --scale 1 --g3 1`, seed `m8-p-v-s1`) | **441/441** (431 cases for browser parity, each byte-equal to the CLI; 10 finished early); network guard log empty | `v-s1-browser/` |
| J-M8-5 (`m8/j-m8-5/repro.mjs`) | **`VERDICT defect: false`**. X (`c3c99168`) and Y (`b8737c5d`) both show the confirmation of `ot:Server 1`, on `ot:Data "Center" 0`. X's split block says `… is on its block in Reply b8737c5d.`, and **Go to the confirmation** focuses the confirmation in `b8737c5d` | `repro/j-m8-5-output.txt` |
| J-M8-5 control (`--no-merge-x`) | unchanged: the confirmation is in Y only; no link; `defect: false` | `repro/j-m8-5-control-output.txt` |
| J-M8-2 with the confirmation, and its control | **conform**; byte-identical to Task N's outputs | `repro/j-m8-2-*` |
| J-M8-4 and its control | **conform**: every `VERDICT` line is as N-Q2 wants | `repro/j-m8-4-*` |
| J-M8-3 in both orders, with controls | **conform**: failing order, neutral note and Version `open` (Q-M8-13, admitted); other order, the note names `…/version-8`, which the save writes | `repro/j-m8-3-*` |

**V-O, by harness.** Each run's folder holds its `page-hash.txt`, and `harness-commit.txt` where one was written.

| Harness | Run | Result | Evidence |
|---|---|---|---|
| `571a21b` | every `--recorded` set; the control | all pass, **101 among them**; m4's pins pass; the control fails as it must (V-O1 4/12; "one act per act-performing action" 33 times, in exactly the 8 Confirm sessions 0 to 4, 6, 7, 10) | `recorded/`, `v-o/control-drop-confirm.*` |
| `571a21b` | `m8-p-a`, n = 300, with the pins | stopped at 130/300 when the harness changed: V-O1 129/130 (session 25) | `v-o/vo-m8-p-a.log`, `v-o/replay/` |
| `571a21b` | CI `05d260d` 148 and 247, replayed | V-O1 **0/2**: CI's clauses and counts (4, 3 and 1) | `ci-05d260d/vo-ci-148-247.*`, `ci-05d260d/rec/` |
| `38d0548` | 148 and 247; every `--recorded` set; the control | **2/2**; all pass; the control as before | `ci-05d260d/vo-ci-148-247-fixed.*`, `final/` |
| `38d0548` | `m8-p-b`, n = 300, with the pins | pins 5/5; V-O1 **298/300** (97, 222); V-O2 300/300; V-O3 **299/300** (1); crashed 0 | `final/v-o/vo-m8-p-b.*`, `final/v-o/replay/` |
| `8b80982` | every `--recorded` set; the control | all pass; the control as before. `m8-p-c` was stopped at 20/300, none failed | `final2/` |
| `8feae62` | every `--recorded` set; the control | all pass; the control as before. On the first run, `05d260d` gave 0/2 on "the time of the click": a clock step (below). Run again, 2/2 | `final3/recorded/` |
| `8feae62` | `m8-p-d`, n = 300, with the pins | pins 5/5; V-O1 **300/300**; V-O2 300/300; V-O3 **299/300** (3); crashed 0 | `final3/v-o/vo-m8-p-d.*` |
| `87d55e0` | every `--recorded` set; the control | all pass; the control as before | `final4/` |
| `87d55e0` | **`m8-p-e`, n = 300, with the pins** | pins **5/5**; V-O1, V-O2, V-O3 **300/300**; crashed 0; 1405 exports checked | `final4/v-o/vo-m8-p-e.*` |
| **`58eb124`** (final) | **every `--recorded` set**, `m8-p-a` (25) new | **all pass**: m4 7/7 (its four pins pass), b6cd6c4 7/7, 704f416 2/2, 5274a24 1/1, 620b72b 7/7, 135afc1 3/3, m8-m-a 5/5, m8-m-b 2/2, **4ab8a6e 2/2**, m8-o-a 1/1, **05d260d 2/2, m8-p-a 1/1, m8-p-b 2/2**; `clearMergeSplitShrunk` 1 | `final5/recorded/` |

**The clock step.** On the first `--recorded 05d260d` run on `8feae62`, every failing act carried a time about 1.5 s
before the harness's click window. The failures were in both sessions, between 09:53:48Z and 09:53:52Z. Windows logged
a step of the system time at that moment, from 09:53:01.60Z to 09:53:03.01Z, by the time service
(`final3/recorded/clock-changes.txt`; Kernel-General event 1). No other time change was logged in Task P.

## P2. Every failure, classified

All seven are **harness defects**, and the page conforms in each. P3 lists the fixes.

| Run, session | Clause (count) | Fixed in |
|---|---|---|
| CI `05d260d` 148 | "Reject thing rejects the items about the thing" (1); "the decisions shown are exactly those held" (4) | `38d0548` |
| CI `05d260d` 247 | "every Clear decision with the act it clears" (3) | `38d0548` |
| `m8-p-b` 97 | "Reject thing rejects the items about the thing" (2); "the decisions shown …" (2) | `8b80982` |
| `m8-p-b` 222 | "every Clear decision with the act it clears" (2) | `8feae62` |
| `m8-p-b` 1, `m8-p-d` 3 | V-O3 "a quoted text is a substring of the reliance set" (17, 18: `W-PROMPT-LINES`, from step 0) | `87d55e0` |
| `m8-p-a` 25 | "a split of a known thing: a section other than the one where it was made shows the moved attributes … in a block Split from {thing}" (1) | `58eb124` |
| The control | "one act per act-performing action" (33) | (it must fail) |

**CI 148.**
- In reply `eb27cf8f`, **Split…** on `t4` moved `at:Licence 1/Label 🏷`.
- A later reply covers Label as `about: record`. Its type `ot:Licence 1` has the effective referent `t3`.
- **Reject thing** on the block `Split from t4` leaves Label undecided. That is right by CV-O2 (b): Label is now
  about another thing.
- The harness resolved `about: record` to no thing, so it still took Label as about the split's new thing.

**CI 247.**
- **Split…** on the known `ot:object-type~1laptop-0-0`, then a merge with the known `ot:Server 2`. The block then
  reads `Split from ot:Server 2` (Q-M8-11, A).
- Its **Clear decision** records `clearSplit` of `ot:object-type~1laptop-0-0`, `clears 24`. That is right: R-S39
  saves a split as made.
- The harness wanted the act to name the label's key.

**`m8-p-b` 97.**
- **Split…** on the known `th:at:Site 0/Code#2`, then a merge of that thing with the known `ot:Site 0`. The split's
  block becomes `Split from ot:Site 0`.
- **Reject thing** on `ot:Site 0` leaves the split's moved attributes alone. That is right by Task K's answer.
- The harness dropped the split from its model once no block bore the original key. It relabelled splits of reply
  things (Task L), but not of known things.
- The dump is in `final/v-o/replay/rec/dump-97.txt`. P-Q2 was seen here.

**`m8-p-b` 222.**
- Splits of `t1` and `t2`. Then `t2` is merged with a known thing, and that known thing with `t1`.
- **Clear decision** on the second `Split from t1` block records `clearSplit` of `t2`. That is right.
- The harness followed merge chains over reply ids only, so the known thing in the middle broke the chain.

**`m8-p-b` 1 and `m8-p-d` 3 (V-O3).**
- The pins J-M7-3 (a), (b) and (c) run as indices 1, 2 and 3, before the run's sessions, in the same work directory
  `WORK/<i>`. A run's session of the same index then met the pin's files.
- Its reliance `sdd prompt --out-dir` was refused with E-OUT-EXISTS, and the reliance set took the pin's PromptSet.
  So the page's quoted `W-PROMPT-LINES` was not found.
- `8feae62` added a retry and a note on that call. The note showed the code. `87d55e0` gives each pin its own
  directory.
- Shown on `m8-p-d` sessions 1 to 3 with the pins: V-O3 2/3 on `8feae62`, 3/3 on `87d55e0`
  (`final3/v-o/replay/vo-m8-p-d-1-3-pins-*`).
- This defect dates from the pins (Task J), so CI's V-O runs could also have met it.

**`m8-p-a` 25.**
- In reply `47ccd583`'s section, the known `ot:object-type~1licence-0-0` (K) is merged with the known
  `th:at:object-type-attribute~1licence-0~1notes-2` (L).
- **Split…** on K moves `…/serial-number-9` (K's) and `…/status-11`, which came with the merge (L's).
- The merge's **Clear decision** records `clearMerge … clears 22`. The split stands.
- The page then shows `status-11` on L's block again, and the split's blocks hold only `serial-number-9`, in every
  section.
- That follows CV-O2: "**Clear decision** on the act removes it … and the other sections show the thing's blocks as
  they would without the act."
- The harness's model kept `status-11` in the split, so it wanted it in a later reply's `Split from` pointer block.
- **It is not the Q-M8-12 (ii) case**: no confirmation is involved.
- Beside it, and not judged: the acts still record the split as moving both (P-Q1). From the split on, **Save SDD** is
  refused, with `ot:object-type~1licence-0-0: A merge, split or confirmation of these decisions names ot:object-type~1licence-0-0 in a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the thing.)`.
  - It is refused the same way before and after the merge is cleared.
  - A save just before the split is written.
  - Evidence: `v-o/replay/save-*`, made by `v-o/replay/replay-p.mjs`, a copy of the judge's replay script that
    prints the refusal; and the dump `v-o/replay/rec/dump-107.txt`.

## P3. The harness changes (`harness/props/v-o10.mjs`)

| Commit | Change | Count | For |
|---|---|---|---|
| `38d0548` | Reject thing on a split block: a moved attribute shown `about: record` is about its type's effective referent | `rtSplitMovedToRecord` | CI 148 |
| `38d0548` | Clear decision on a known thing's split block relabelled by a merge: the act names the thing split or a thing merged with it | `clearSplitKnownViaMerge` | CI 247 |
| `8b80982` | A known thing's split whose block a later merge relabelled stays in the model, under its own key. Where other sections show its moved attributes is counted (P-Q2) | `knownSplitKeptThroughMerge`, `pq2SplitMergedAway` | `m8-p-b` 97 |
| `8feae62` | The export check follows merge chains through known things. The reliance `sdd prompt` call is retried once on failure, and the failure is noted | `viaMergeThroughKnown`, `reliancePromptRetried` | `m8-p-b` 222, 1 |
| `87d55e0` | A pin's work directory is its own (`pin-<i>[-<script>]`) | (none) | `m8-p-b` 1, `m8-p-d` 3 |
| `58eb124` | After a merge's Clear decision, a standing split of one of its things keeps only the attributes some `Split from` block still holds, or that no block shows | `clearMergeSplitShrunk` | `m8-p-a` 25 |

The recorded sets `05d260d`, `m8-p-a` and `m8-p-b` were added.

`58eb124` changes the model only after a merge's **Clear decision**, and only for a standing split of one of its
things. As the registrar asked for proportionate verification, no n = 300 was run on it. Its effect is shown by
`--recorded m8-p-a` (`clearMergeSplitShrunk` 1) and by the other recorded sets.

## P4. Questions on the text (not fixes; not judged)

**P-Q1. What the act record says of a split after the merge it used is cleared** (SDD-operator CV-O2, *Where an act on
a thing is made*, **Clear decision**; SDD R-S39).
- **The case.** `m8-p-a` session 25 (P2). The page shows the attribute L brought back on L's block, as CV-O2 says. The
  split's act still names it, and the save is refused (E-ACC-THING-ACT).
- **The text.** Nothing says what clearing one act does to a later act that used it.
- **Options.**
  - **A.** As now: the display follows "as they would without the act", and the act keeps naming the attribute.
  - **B.** The merge's **Clear decision** also undoes such a split, or is not offered while one stands. The page says
    so.
- **Recommendation.** B. Under A, what is shown and what is recorded disagree, and the person meets a refusal at
  **Save SDD** that names K, not the split.
- **Assumed meanwhile.** A's display, which the harness now models (`58eb124`).

**P-Q2. Where another section shows a known thing's split attributes once that thing is merged away** (CV-O2 (ii);
Q-M8-12 (i)).
- **The case.** `m8-p-b` session 97 (P2). After the merge, a later section shows the split's moved attributes on the
  merged-away block, which says it is merged into `ot:Site 0`. There is no `Split from` pointer block. **Reject
  thing** on `ot:Site 0` leaves them alone, which is right by Task K's answer.
- **Counts.** The page does both, depending on the case. On `m8-p-e`: "in a block Split from" 31, "not in a split
  block" 19, in sessions 5, 57, 85, 112, 162, 166, 193, 230 and 258. On `m8-p-d`: 14 and 9. The cases were not told
  apart further.
- **The text.**
  - (ii) puts moved attributes shown in another section in a `Split from {thing}` pointer block.
  - Q-M8-12 (i) A, which is recommended and still open, has a merged-away block "hold that section's items".
- **Options.**
  - **A.** (ii) governs: a `Split from` pointer block holds them.
  - **B.** The merged-away block holds them, with the merged-into text.
- **Recommendation.** A. The attributes are the split's new thing's, and a person who sees them on a block saved with
  `ot:Site 0` would expect **Reject thing** there to reach them.
- **Assumed meanwhile.** Either; counted.

## P5. The acceptance seed set, version 1

This is the set of V-O seeds and sessions that each release candidate should pass: the recorded failures and the
pins, with the fresh seeds used so far. Every set below runs as
`node harness/props/v-o10.mjs --recorded <name> [--no-pins] --out <file>.json`.

**Version:** 1, at harness **`58eb124`** (`harness/props/v-o10.mjs`, `RECORDED` and `PINS`), page `7872cf8a`.

**Recorded sets.**

| Name | Seed | Sessions | Why |
|---|---|---|---|
| `m4` | `m4-v1.0-vo` | 60, 68, 101, 105, 110, 179, 271 | The M4 judge's V-O failures. Session 60 is the Q-M7-1 A pin. Run with the pins |
| `b6cd6c4` | `rc-vo-b6cd6c4daf31fa13ff4f27ef48e25591a6d9c153` | 22, 83, 144, 169, 175, 265, 280 | CI's V-O failures, Tasks H to K (K10) |
| `704f416` | `rc-vo-704f416aa853be23fdb6254b9bb6dac208e00c7b` | 90, 120 | CI's V-O failures, Tasks H to K (non-project sessions; K10) |
| `5274a24` | `rc-vo-5274a241ae7cfb24dfc5db15b3d1c3500de021a6` | 100 | CI session 100, Q-M7-2 A (also a pin) |
| `620b72b` | `rc-vo-620b72b1f35b99cd169cb41f753006936689e5ed` | 53, 61, 80, 172, 183, 206, 266 | CI's seven V-O1 failures (L2): split relabelled by a merge, and others |
| `135afc1` | `rc-vo-135afc11cbd14bdd8c750e52570eebd3bc4c957b` | 58, 148, 198 | CI's three V-O1 failures (M2) |
| `m8-m-a` | `m8-m-a` | 41, 162, 197, 237, 246 | Fresh-seed failures (M4); 237 is the page defect J-M8-2 |
| `m8-m-b` | `m8-m-b` | 28, 243 | 243 is the page defect J-M8-3, in either order |
| `4ab8a6e` | `rc-vo-4ab8a6e7283a0a4caa69880c0f35ad7b99dc0891` | 61, 101 | 61: two splits of one thing in one section; 101: the page defect J-M8-5 |
| `m8-o-a` | `m8-o-a` | 152 | The Reject-thing grouping within one second |
| `05d260d` | `rc-vo-05d260d2842989d07cc6009e5bd2ef088c45000b` | 148, 247 | `about: record` after a split; a known thing's split relabelled by a merge |
| `m8-p-a` | `m8-p-a` | 25 | A merge cleared under a standing split (P-Q1) |
| `m8-p-b` | `m8-p-b` | 97, 222 | A known thing's split kept through a merge (P-Q2); a merge chain through a known thing |

**Pins** (run first unless `--no-pins`; each must pass):
- Q-M7-1 A: `m4-v1.0-vo` session 60 (W-PRO8-Δ18).
- Q-M7-2 A: `rc-vo-5274a24…` session 100 (W-PRO8-Δ21 (a)).
- J-M7-3 (a), (b) and (c): scripted sessions (W-PRO8-Δ22).

**Fresh seeds used** (n = 300, with the pins unless noted):

| Seed | Task | Harness | Result |
|---|---|---|---|
| `m8-m-a`, `m8-m-b` | M | (M7) | see M4 and M7 |
| `m8-n-b` | N | `e596678` | 300/300 |
| `m8-o-a` | O | `571a21b` | 300/300 |
| `m8-p-a` | P | `571a21b` | stopped at 130 (25 → `m8-p-a`) |
| `m8-p-b` | P | `38d0548` | 97, 222, 1 → fixed |
| `m8-p-c` | P | `8b80982` | stopped at 20, none failed |
| `m8-p-d` | P | `8feae62` | 3 → fixed |
| `m8-p-e` | P | `87d55e0` | **300/300** |

**The controls.**
- Drop-confirm: `--n 12 --seed m4-v1.0-vo --control-drop-act confirm --no-pins` must fail V-O1 4/12, on "one act per
  act-performing action" (33), in sessions 0 to 4, 6, 7 and 10.
- The repros under `m8/j-m8-2/`, `m8/j-m8-4/`, `m8/j-m8-5/` and `judge-p/repro/j-m8-3-orders.mjs`, each with its
  control.

**To compare candidates.**
1. Run every recorded set, the pins, the control and the repros on the candidate's page.
2. Run one fresh seed at n = 300.
3. Record the harness commit and the page's sha256.

A change to `RECORDED`, `PINS` or the harness's judgements makes a new version of this set.

## P6. Not verified

- **CI was not rerun.** CI ran on `571a21b`; the harness is now `58eb124`.
- **No n = 300 was run on `58eb124`** (P3); the last is `m8-p-e` on `87d55e0`.
- **H-O1, H-O3, H-S1, V-S1 and the repros were run once**, on `571a21b`. They do not use the V-O harness.
- **No mutants were run** against the harness changes. The replays show the changes in effect, by their counts.
- **P-Q1 and P-Q2 have no standalone repro.** Their recordings and dumps show them.
- **Why the split in session 25 makes the save refused was not traced.**
- **The rules.**
  - The merges brought changes under `site/` and an `m8/builder*` file. Neither was opened.
  - Task P made content searches over `review/proposals/prop-008`. One was a `grep -r` for `*.md`, which left out
    `m8/builder` with a `grep -v` on its output. So `m8/builder*` files were searched, and their matching lines were
    dropped before display; no line from one was shown. The others left `m8/builder*` out by glob.
  - `spec/sdd-operator.md`, `spec/sdd-service.md` and `m7/spec-open-questions.md` were read. They are not under the
    rules.
  - No other breach.

# Task Q: CI `116cde0`'s one V-O failure (session 152), and the orchestrator's two observations (A) and (B)

The independent judge wrote this: Claude, an agent, at the direction of Aaron Damiano, registrar, dispatched by the
orchestrator (Claude, an agent). The worktree is `C:/Users/aaron/sdd-wt/m8judgeQ`, branch `p8-m8judgeQ`, from prop-008
`d5344a6`.
- `node tools/build-site.mjs` built `dist/index.html`: `7872cf8a…da4e`, the UAT candidate, as CI had it. The page was
  checked before and after the runs (`page-hash.txt` in each folder of `m8/judge-q/`).
- Harness at the start: `d5344a6` (= `58eb124`'s `harness/props/v-o10.mjs`). Final: **`5f68f97`**.

**In short.**
- **Session 152 shows a page defect, J-M8-6** (`m8/j-m8-6/`), the one `m8/ISSUES.md` §1 already lists as "a 'Go to the
  confirmation' link's text after three chained acts" (Product, minor). **Not a release blocker** by any of the four
  classes. **No UAT path U1–U4 reaches it.**
- **The clause CI failed on was itself too strict** (a harness defect against Q-M8-12 (ii)): it failed for the
  focus being in the link's own section, which A2 admits. The harness now admits that and judges instead what is
  wrong: the reply the pointer names is not the reply its link focuses (new clause `goToNamed`).
- **Acceptance seed set, version 2**: recorded set `116cde0` (session 152) added. It fails `goToNamed` until J-M8-6 is
  fixed, as `4ab8a6e` did for J-M8-5. The 13 sets of version 1 all pass on `5f68f97`; the drop-confirm control fails as
  it must.
- **Observation (A)**: the refused save is **what SDD R-S39 requires** (E-ACC-THING-ACT, key null), with CV-O3's notice
  exactly. Recovery: **Clear decision** on the split. The message does not say that; a routine wording point (Q2).
- **Observation (B)**: CV-O3 covers project mode in principle; no clause, scene or UI-CONTRACT row covers occlusion
  there. A routine layout item (Q3). Not reproduced by the judge.

## Q1. Session 152

**Replay.** `node harness/props/v-o10.mjs --seed rc-vo-116cde0c4b9e45322b8602a54f85761dd2fd4f69 --sessions 152
--no-pins --record …` on `d5344a6`: V-O1 0/1, the same clause, 5 pass and **2 fail**, at `known 11` and `known 12`, as
in CI (`judge-q/ci-116cde0/vo-ci-152.*`, `rec/`). The report hashes differ from CI's (`40f6311a` here, `e51a1755` in
CI) because the first phase's saved SDD carries the run's times; the steps are the same. A replay with a dump of every
confirmation, pointer and merge note after the acts that matter: `judge-q/ci-116cde0/replay/replay-q.mjs` (a copy of
`judge-p/v-o/replay/replay-p.mjs` with `--conf`), output `replay/replay-152.txt`.

**The steps** (second phase; `L4` = the known `th:at:object-type-attribute~1contract-1~1label-4`):
1. Previous SDD and schema open; seven carried items reconsidered; prompts built; replies checked; items accepted.
2. Event 94 (`known 1`): **Confirm assessed** on `L4` in section `f225f73e` (A). The other sections' `L4` blocks say
   `The confirmation of L4 is on its block in Reply f225f73e.` with **Go to the confirmation**, which focuses A's
   confirmation (events 97, 102, 105, 108: right).
3. Event 112–114 (`known 8`): **Split…** on `L4` in section `40f6311a` (B), moving `…/serial-number-2`. B's new block
   `Split from L4` (authoritative, with **Clear decision**) says the same pointer, naming A (R-S38: the confirmation
   covers the split's thing). Right.
4. Event 118–120 (`known 9`): **Merge with…** on `L4` in B, with B's `t2`. The merge note (undetermined) is on B's
   `L4` block. **The confirmation moves there**: B's `L4` block now shows it with **Clear decision**; A's `L4` block
   shows none, and it and every other section's `L4` block say the merged-from note with **Go to the merge**. That is
   Q-M8-12 (ii) **A2** (admitted; `m8/ISSUES.md` §2 recommends it).
5. **But B's `Split from L4` block still says `… is on its block in Reply f225f73e.`** Reply `f225f73e` shows no
   confirmation; the only one is in B.
6. Events 128 and 134 (`known 11`, `known 12`): **Go to the confirmation** on B's split block focuses the confirmation
   on B's `L4` block, in B itself.

**What the text requires.** CV-O2, *Where an act on a thing is made* (iii): the pointer `The confirmation of {thing}
is on its block in Reply {h}.` and a link that "brings the authoritative confirmation into view and focuses it".
Q-M8-12 (ii) admits either placement once a merge made in another section stands: A1, the confirmation stays in A and
the link brings it there; A2, it moves to the merge's block, "and the known block in A says the confirmation pointer,
naming B". The page places by A2 and words B's split pointer by A1. Under either, one link's text and its target
disagree: J-M8-5's reasoning (O2). **A page defect: J-M8-6.**

**The harness's expectation.** The clause `goToElse` wanted the focus in a section other than the block's own
(`fz.sec !== b.sec`). Under A2, a merge made in the split block's own section holds the confirmation, so the focus
belongs there. **That expectation conflicts with Q-M8-12 (ii)'s "either admitted"**: on a page that fixed J-M8-6 by
A2's wording, the clause would still fail. And it did not judge what is wrong here, the text. Both are harness defects,
fixed in `5f68f97` (Q4). CI's failure was therefore reported under the wrong clause, but it does point at a real
page defect.

**Is it J-M8-5 again?** No. J-M8-5 (O2) had the confirmation in two sections after merges in two sections; its fix
(page `7872cf8a`) passes its repro and `--recorded 4ab8a6e`. J-M8-6 has one confirmation, moved by a merge made in the
split's own section. Both orders (split then merge, merge then split) show it.

**J-M8-6** (`m8/j-m8-6/`: `README.md`, `repro.mjs`, inputs taken from the recording, outputs):
- `repro.mjs` → `VERDICT defect: true`; `--merge-first` → `true`; the control `--no-merge` → `false` (the confirmation
  stays in A, the pointer names A, the link focuses A).
- **User impact:** wording and navigation. The pointer names a reply that shows no confirmation; the link itself goes
  to the only confirmation. No decision is changed; the act keeps its name and time (CV-O3: "Nothing saved depends on
  where an act is shown"). In the replay, every other V-O1 clause passed, the acts exported against the actions and
  every saved SDD against the decisions held among them.
- **Release-blocker classes:** none. No decision lost; no act misattributed (the reply named as the confirmation's
  place is wrong, not who made it or when); no incorrect accepted output; no supported workflow prevented.

**UAT (`m8/V3-UAT.md`).** It needs a previous SDD, **Confirm assessed** on a known thing in one reply's section, a
second validated reply naming that thing, and a split and a merge of it in the second reply's section.
- U1 opens a previous SDD with known things but makes no confirmation, merge or split.
- U2 accepts and saves.
- U3's **Go to** is the refused save's `Go to ct:ot:Blade Server`, not a pointer's.
- U4's merge (t2 into t1) and split (on t11) are of reply things, with no previous SDD, no confirmation, in separate
  sessions after a reload.
- **A UAT tester following U1–U4 cannot meet it.** A tester going off the script with several replies and known
  things could. V3-UAT's *Known issues* already discloses it.

## Q2. Observation (A): a split, then Reject thing on the thing split, then Save SDD

**Reproduced in single-file mode** (`judge-q/obs-a/split-reject-save.mjs`, `output.txt`): `synthetic-it-assets.json`,
**Build prompt**, `full/proposal-things.txt`, name "Aaron Damiano", **Split…** on t11 with Purchase Date, **Reject
thing** on t11, **Save SDD** → nothing downloaded; the notice is exactly the orchestrator's (`… (E-ACC-THING-ACT; its
row is on the split.)` with **Go to the split**); the row is on the `Split from t11` block; the link focuses that
block, in view, which offers **Clear decision** and **Reject thing**.

**Classification: expected; the spec requires the refusal.**
- SDD R-S39: "A `{report, id}` reference in a merge or split names a thing of this act only if a mapping accepted in
  this act names that reply thing … otherwise it names no thing of this act (E-ACC-THING-ACT, `key` null)". After
  **Reject thing**, Purchase Cost is rejected and Purchase Date is undecided, so no accepted mapping names t11. t11 is
  no type's referent, so F3's rule does not apply. *Split* also requires the moved attributes to be a proper subset of
  the attributes about the thing in the SDD written, and t11 is not written.
- SDD-operator CV-O2 puts the moved attribute outside t11's **Reject thing** scope (W-PRO8-Δ15, whose save comes only
  after **Clear decision** on each act).
- CV-O3: a refusal with no key that fails on a split: `Nothing was saved. {message} ({code}; its row is on the
  split.)` with **Go to the split**. The page's text is that, with R-S39's fixed message, as W-PRO1-Δ21 and
  W-PRO8-Δ14 have it for a merge.
- The 51 undecided items do not cause it; they save as `open`.

**What recovers it** (same script, each from the same start):
- **Clear decision** on the `Split from t11` block → **Save SDD** downloads; Purchase Cost and Purchase Date are in
  `open`, no thing of the purchase is written.
- **Reject thing** on the `Split from t11` block does **not**: still refused the same way (the split still names t11).
- Not run: making t11 named again (Clear decision on Purchase Cost, then **Accept** it and Purchase Date).

**Is the text adequate?** The link takes the person to the right block, and the block offers the remedy. But the
message names neither t11 nor what to do, and cites `R-S39`, which a user cannot read. F3's message, by contrast, ends
`Clear that act or decide the type again.` A user may well try **Reject thing** on the split block next, which does not
help. **A routine wording item for the spec, not a page defect**: for example, append `Clear that act, or accept an
item about its thing.` to the key-null message. This changes an SDD message, so SDD's witnesses that quote it (among
them W-PRO1-Δ21, W-PRO8-Δ14) would change with it. Not judged.

## Q3. Observation (B): the refusal notice covered in project mode

**Not reproduced.** The judge did not run project mode for this. What follows is from the text.

**What the text says.**
- CV-O3 (*A refused save is explained beside Save SDD*) names project mode: "beside **Save SDD** (**Save SDD to
  project** in a project)", and "The reason is read beside **Save SDD**, so it can be read without scrolling to the
  item". So the rule reaches project mode. Its aim is met in the orchestrator's account: the notice is readable after
  scrolling to the end of the pane, not to the item.
- The only testable viewport clause is W-PRO1-Δ16's (1280 × 720, single-file page, H-O1 scenes run without folder
  access). No scene, and no UI-CONTRACT row, says that the notice must not be covered by `data-testid="message"` or by
  the status bar (`statusbar`, UI-CONTRACT's project rows) in project mode.

**Classification: a routine layout item**, not a defect against any clause. **User impact:** just after a refused
**Save SDD to project**, the notice's last lines (the reason and its **Go to** link) can be hidden until the person
scrolls the pane. The "Nothing was saved." message box shows the save failed, so no one is misled into thinking it was
saved, and no decision is lost. It slows recovery a little. If wanted, a W-PRJ scene could restate W-PRO1-Δ16's
viewport clause for the project pane, with the status bar.

## Q4. The harness changes (`harness/props/v-o10.mjs`, `5f68f97`)

| Change | Count | For |
|---|---|---|
| `goToElse`: **Go to the confirmation** may focus a confirmation in its own block's section when a merge made in that section names the thing, and its **Confirm assessed** was made elsewhere (Q-M8-12 (ii) A2; Q-M8-7's case too) | `q812GoToSameSection` | CI `116cde0` 152 |
| New clause `goToNamed`: the reply that `The split of … is on its block in Reply {h}.` or `The confirmation of … in Reply {h}.` names is the reply whose block the link focuses (CV-O2 (ii), (iii); J-M8-5, J-M8-6) | `goToNamedJudged`, `goToNamedNotJudged` | the same |
| `RECORDED['116cde0']`: seed `rc-vo-116cde0c4b9e45322b8602a54f85761dd2fd4f69`, session 152 | | acceptance seed set v2 |

## Q5. Results, page `7872cf8a`, harness `5f68f97`

| Run | Result | Evidence |
|---|---|---|
| CI 152 replayed on `d5344a6` | V-O1 0/1: `goToElse` 5/2, as CI | `judge-q/ci-116cde0/vo-ci-152.*` |
| `--recorded 116cde0` | V-O1 0/1: **`goToElse` 7/0** (`q812GoToSameSection` 2); **`goToNamed` 5/2**, at `known 11` and `known 12` (J-M8-6) | `judge-q/ci-116cde0/vo-ci-152-fixed.*`, `judge-q/recorded/vo-116cde0.*` |
| every version-1 `--recorded` set | **all pass**: m4 7/7 (its four pins pass), b6cd6c4 7/7, 704f416 2/2, 5274a24 1/1, 620b72b 7/7, 135afc1 3/3, m8-m-a 5/5, m8-m-b 2/2, 4ab8a6e 2/2, m8-o-a 1/1, 05d260d 2/2, m8-p-a 1/1, m8-p-b 2/2. `goToNamed` judged 19 times among them (4 in `4ab8a6e`, J-M8-5's case, now right), none failed; `q812GoToSameSection` 0 | `judge-q/recorded/` |
| drop-confirm control (`--n 12 --seed m4-v1.0-vo --control-drop-act confirm --no-pins`) | fails as it must: V-O1 4/12, "one act per act-performing action" 33, sessions 0 to 4, 6, 7, 10 | `judge-q/v-o/control-drop-confirm.*` |
| J-M8-6 repro, `--merge-first`, control | `defect: true`, `true`, `false` | `m8/j-m8-6/*-output.txt` |
| Observation (A), single-file | refused as R-S39 requires; Clear decision on the split recovers | `judge-q/obs-a/` |

## Q6. The acceptance seed set, version 2

Version 1 (P5) with one change, at harness **`5f68f97`**, page `7872cf8a`:
- **Added recorded set** `116cde0`: seed `rc-vo-116cde0c4b9e45322b8602a54f85761dd2fd4f69`, session 152. A Confirm
  assessed of a known thing, then a split and a merge of it in a later section; the page defect J-M8-6. **It fails
  `goToNamed` until J-M8-6 is fixed**; a candidate that fixes it must pass it.
- **The judgements changed**: `goToElse` admits Q-M8-12 (ii) A2 in the pointer's own section; `goToNamed` is new.
- The repros now include `m8/j-m8-6/repro.mjs` and its control.
- Everything else in P5 (the pins, the other sets, the control, the comparison steps) is unchanged.

## Q7. Not verified

- **No fresh seed at n = 300 on `5f68f97`.** The change touches only the Go to judgement; the recorded sets and the
  control were run.
- **CI was not rerun.**
- **Observation (B) was not reproduced**; Q3 is from the text. Observation (A) was reproduced in single-file mode
  only, not in project mode or Edge.
- **The saved SDD after J-M8-6's steps was not examined** in the repro. The V-O replay's save and export clauses
  passed.
- **J-M8-6 was not looked at in the page's code.** The judge does not read `src/`.
- **The rules.**
  - `src/`, `site/`, `aids/`, `m7/builder-fix.md` and `m8/builder*` were not opened. A directory listing of `m8/`
    showed the name `builder.md`.
  - `m8/ISSUES.md` (the orchestrator's issue list) was read. Its rows cite `m8/builder.md` §18 for this defect and
    summarise, in §3, the builder's read-only check of what the page does for Q-M8-4, 6, 7 and 8 (the table's header
    was in view). So a summary of builder findings was seen at second hand. The classification above rests on the
    replay and the repro, not on that row.
  - Content searches were over named files (`spec/`, `harness/`, `m7/spec-open-questions.md`, `m8/spec.md`,
    `m8/ISSUES.md`, `m8/registrar-direction-2026-12-16.md`) and never over `m8/builder*`.
  - No other breach.

# Task R: independent coverage for UAT-1, the mapping card, and its negative run

The independent judge wrote this: Claude, an agent, at the direction of Aaron Damiano, registrar, dispatched by the
orchestrator (Claude, an agent). The worktree is `C:/Users/aaron/sdd-wt/m8judge-r`, branch `p8-m8judge-r`, from prop-008
`ddc4624`. prop-008 `d707024` (the builder's three questions answered) was merged in afterwards, at the orchestrator's
message, with no rebase (merge `141b78a`).
- `node tools/build-site.mjs` built `dist/index.html`: **`3f83be46…9b34`**, as the brief expected. It was checked before
  and after every run (`page-hash.txt` in each folder of `m8/judge-r/`). `d707024` changes no page source; the page
  built after the merge has the same hash.
- The coverage was written from `spec/sdd-operator.md` (§13, CV-O2, CV-O3, RV-O1, V-O1 as revised 2026-12-18),
  `harness/UI-CONTRACT.md` (*UAT-1, the mapping card*), `m8/spec.md` (UAT-1 addendum), the registrar's directions of
  2026-12-18 and the approved mockup. The page ran as a black box.

**In short.**
- **Scenes.** H-O1 gains W-PRO1-Δ32, Δ33, Δ34 (a), Δ35, Δ36 (a), Δ36 (b), Δ37 (a) and Δ37 (b); H-O3 gains W-PRO1-Δ34 (b).
  W-PRO1-Δ13, Δ16, Δ31, W-PRO8-Δ7, Δ12, Δ13 and W-PRO8-Δ21 (a)'s `References` heading are at their 2026-12-18 texts.
- **V-O.** `harness/props/v-o10.mjs` gains V-O1's *The preview* and *The card* clauses (R2).
- **Negative run on `3f83be46`.**
  - The 15 new or restated H-O1 scenes and H-O3's Δ34 (b) **fail**; the other 95 H-O1 checks and 19 H-O3 checks pass.
  - All 14 recorded V-O sets keep **every pre-existing clause passing**. The new clauses that need the card fail.
  - The drop-confirm control is still caught.
- **Questions:** R-Q1 to R-Q4 (R5).

## R1. The scenes

Every expected text is copied from the scene, CV-O2 or CV-O3. Locators are from the contract. Readers use `textContent`,
so that text inside closed details is read (§13 preamble).

| Scene | Where | What it judges |
|---|---|---|
| W-PRO1-Δ32 | H-O1 | State 1: placement in t7's block; the five answers; the type and containment items (headings, rows, controls, effect lines, closed details and their contents); after the two Accepts the selected texts and sources, Clear decision's lines, no download until the save; the save's classes, provenance, names, times and `open` |
| W-PRO1-Δ33 | H-O1 | State 2 (shared helper `state2`): the opening (row before any save, refused save, W-PRO1-Δ16's notice, Reject then Clear); (1) placement, D1; (2) both Blade Server cards' answers; (3) the containment item, outcome in order, details closed holding the row; (4) the view; (5) the other cards, Hard Drive's outcome, carried item and view |
| W-PRO1-Δ34 (a) | H-O1 | A download log is empty to state 2. The exported acts are exactly the four, each with name and click time. The same reply checked again leaves the row, the answers and the acts unchanged. Your name changed and back changes nothing shown. Two Rejects, then the save equals `full/sdd-server-reconsidered.jsonld`, `ot:Server`'s `at` in its Accept's window and before the Rejects |
| W-PRO1-Δ34 (b) | H-O3 | In a project: no SDD file, record or revision besides the work file; the work file holds exactly the three Accepts; the card's answer 5 and note; 3 s idle leave the work bytes and `Draft saved` unchanged; Reject; Clear, then Accept; the committed SDD equals `minimal/sdd.jsonld`, with each `at` in its window |
| W-PRO1-Δ35 | H-O1 | One item per key and one view for each of four keys, in the other section; no control on a view; the three Go to links focus the right item, in view; no act; (b) no view in Δ32's review |
| W-PRO1-Δ36 (a), (b) | H-O1 | D4 as the scene states. In (a), the row and recovery move to `ct:ot:Hard Drive`, the notice changes and the save follows. In (b), the save records No relation |
| W-PRO1-Δ37 (a), (b) | H-O1 | Step and option order; no option text says it passes; Clear decision on `ot:Server` recovers, and the three mappings are byte-identical to `full/sdd.jsonld`'s. (b) runs through W-PRO1-Δ14's session (with two hooks), then its save as Δ14 |

**Restated scenes.** Each change cites the restatement's own words in a code comment.

| Scene | Change |
|---|---|
| W-PRO1-Δ13 | The row is required inside the details from the Accept on, before the save, and again after it |
| W-PRO1-Δ16 | The row is inside the details; the link opens them; after Reject, no save-check row on the item. (b) now requires the row to stay after the check (UAT1-Q2); until then (b) required no row |
| W-PRO1-Δ31, W-PRO8-Δ7, W-PRO8-Δ12 | The E-ACC-ABOUT row is inside the details; the hint is in the item's outcome (`refusal-hint`), no longer directly after the row |
| W-PRO8-Δ13 | The row is inside the details |
| W-PRO8-Δ21 (a) | K's references are under the heading `References` |

**After `d707024`.**
- **Rows and notes are read without the save check.**
  - Row counts already excluded save-check rows (`s.rows`).
  - H-O1's three merge-note readers (and their quoted parts) and H-O3's one now drop the save-check row and the
    preview note.
  - V-O's merge-note reader and its V-O3 templates now drop the preview note as well.
- **A view holds no end-type line.** Checked in W-PRO1-Δ35 and in V-O's view clause.
- **Carried order.** The carried cards in W-PRO1-Δ33 (1) are now judged in order, type before containment. The
  reply-section cards stay unordered, since the text orders only the carried ones.

**Judgements the text leaves to the harness, stated here.**
- **Texts across elements are compared ignoring whitespace**, and only where the text gives several sentences. These
  are the outcome's parts, answer 4 and answer 5. Every other character is compared. The page may split sentences
  across elements whose `textContent` carries no space.
- **"No text … says that an option passes" (Δ37 (a)) is judged on the texts that present options:** cards, item
  outcomes, effect lines, views and the notice. The page's opening line "A check that passes covers structure, …"
  matched the first, page-wide reading. See R-Q2.

## R2. V-O (`harness/props/v-o10.mjs`)

**New clauses.**

| Clause | What it checks |
|---|---|
| `previewEqSave` | At every press of Save SDD the harness already makes, the preview read just before it (every card's answer 5, the save-check row) must match the press. "If saved now" means a download. A row means a refusal whose row after the press is the same, at the same place, with its code and key in the notice. A refusal with no place (`d707024`) means every card reads "blocked elsewhere" with the same quoted message, no link and no row, and the notice holds that message. "No preview yet" means no download. A save made inside a null-equivalents act is not compared, since it commits an entry first |
| `previewShown` | Every type card has answer 5 |
| `oneRow` | At most one save-check row |
| `rowPlace` | On an item, the save-check row is inside the details |
| `pureNoDownload` | No download outside a save's or an export's window (3 s grace) |
| `pureNoProjectFile` | In a project, the files other than the work file are unchanged between work-file checks |
| `oneItem` | Exactly one item per key (D1) |
| `viewLinks` | A view's Go to names its key's one item in another section; the view holds no button, decision, details, row or end-type line |
| `viewValues` | A view's values equal its item's |
| `recoveryOpts` | Reject it and Reconsider it are listed exactly when the item has those controls; Or Accept only with Accept; a new reply only when the item is reconsidered; CV-O3's order |

**Purity, as already judged.** The existing clauses already cover the rest of "a preview is pure": the acts as
performed (review details and work file), each act's name and time (`AC`), and "no saved SDD holds a name or time that
no act was made with".

**V-O3.** All the RV-O1 templates added on 2026-12-18 are a pattern. Names, keys and times must be quoted. Class
labels may be quoted, or plain term-list text. Fixed lists are as RV-O1 gives them.

**`--compare-saves p`** draws extra presses of Save SDD from a fork of the session RNG. It is off by default, so
recorded sessions replay unchanged.

**Not done.**
- No pinned session yet draws E-ACC-RANGE preview states (V-O1: "draw states in which the preview refuses with
  E-ACC-RANGE"). The scenes cover them.
- The D4 sentence "exactly those CV-O3 defines … by C-S6" is not judged in V-O.

## R3. Results

**Page `3f83be46`, harness `75eb638` (before `d707024`).** Evidence: `m8/judge-r/`.

**H-O1** (`h-o1.txt`): 15 of 110 fail, exactly the new and restated scenes.
- **The restated scenes:**
  - W-PRO1-Δ13 and Δ16: the row has no details or save-check mark;
  - W-PRO1-Δ31, W-PRO8-Δ7 and W-PRO8-Δ12: no row inside details, and no item outcome;
  - W-PRO8-Δ13: no row inside details;
  - W-PRO8-Δ21 (a): the heading is "References and containments".
- **The new scenes:** W-PRO1-Δ32, Δ33, Δ34 (a), Δ35, Δ36 (a), Δ36 (b), Δ37 (a) and Δ37 (b) fail for want of a card,
  view, outcome or save-check row.
- **These parts pass on this page,** which checks the harness itself:
  - Δ34 (a)'s download log and its exported acts;
  - Δ36 (a)'s notice and its saves;
  - Δ35's export.
- **The other 95 pass.** Before Task R, the unchanged harness passed all 102 (`h-o1-before-task-r.txt`).

**H-O3** (`h-o3.txt`): 1 of 20 fails.
- W-PRO1-Δ34 (b) fails only on the card's answer 5 and the note.
- Its purity, acts and save parts pass.

**V-O, all 14 recorded sets of seed set v2** (`v-o/*.json`; m4 with pins `a`, `b`, `c`).
- **No pre-existing clause fails in any set** (V-O1, V-O2, V-O3; pins included). 116cde0's session 152 passed
  `goToNamed` on this page.
- **New clauses that fail everywhere, as expected:** `previewShown` (no card) and `previewEqSave` (no card, so no
  preview).
- **New clauses that pass:** `oneRow`, `oneItem` and `pureNoDownload`. `viewLinks`, `viewValues` and `recoveryOpts`
  had nothing to judge.
- **The control.** The drop-confirm control on 116cde0 still fails `acts as performed` (9 acts dropped). It was first
  run on m8-m-b, which draws no Confirm assessed, so it had nothing to drop; that run is superseded.

**After `d707024`, harness `HEAD`.** Evidence: `m8/judge-r/after-d707024/`.
The same 15 of 110 H-O1 checks and the same 1 of 20 H-O3 checks fail, for the same reasons. Every merge-note scene
and W-PRO7-Δ2 (b) still pass, so the new readers change no outcome on this page, as `d707024` says. V-O m4 (with
pins) and 620b72b fail no pre-existing clause; the control on 116cde0 still fails `acts as performed` (9 acts
dropped).

## R4. Commands, for any `dist/index.html`

Build or copy the page to `dist/index.html`, then run from the worktree root. Use `NODE_PATH=C:/Users/aaron/sdd-wt/node_modules`
here, or any Playwright 1.56.1.

```sh
sha256sum dist/index.html
node harness/h-o1.mjs --only "W-PRO1-Δ(1[36]|3[1-7])|W-PRO8-Δ(7|1[23]|21 \(a\))" --out r-h-o1.json
node harness/h-o3.mjs --only "W-PRO1-Δ34" --out r-h-o3.json
node harness/props/v-o10.mjs --recorded m4 --out r-vo-m4.json             # and each other set: --recorded <name> --no-pins
node harness/props/v-o10.mjs --recorded 116cde0 --no-pins --control-drop-act confirm --out r-vo-control.json
node review/proposals/prop-008/m8/judge-r/v-o/vosum.mjs r-vo-m4.json      # pre-existing clauses failed, Task R clauses
```

- **Scenes on another page:** use `--dist <dir>` (H-O1, H-O3) or `--dist <dir>` (V-O) instead of copying.
- **Recorded set names:** m4, b6cd6c4, 704f416, 5274a24, 620b72b, 135afc1, m8-m-a, m8-m-b, 4ab8a6e, m8-o-a,
  05d260d, m8-p-a, m8-p-b and 116cde0.
- **Extra preview comparisons on fresh seeds:** add `--compare-saves 0.2`.

## R5. Questions on the text (not judged)

- **R-Q1. W-PRO8-Δ21 or Δ22?** The §15 log names W-PRO8-Δ22 as restated for UAT-1, but the restated text (the
  `References` heading) is in W-PRO8-Δ21 (a), and W-PRO8-Δ22 carries no 2026-12-18 note.
  - (A) The log means Δ21. *(Implemented so.)*
  - (B) Δ22 was also to be restated: say how.
- **R-Q2. Δ37 (a), "no text on the page says that an option passes the check".** The page's fixed opening line reads
  "A check that passes covers structure, coverage, terms and categories; …".
  - (A) Only texts about options are meant. *(Implemented so.)*
  - (B) The whole page: that line must be reworded.
- **R-Q3. UAT1-Q5 (rows outside items).**
  - `previewEqSave` compares a refusal's row wherever the save puts it: on a thing block, a merge note, a split block
    or beside the previous-SDD line. This follows option A of `d707024`, which the registrar has not yet confirmed.
  - If he rules otherwise, the clause applies only to rows on mapping items.
  - (A) Keep. (B) Restrict.
- **R-Q4. "Nothing shown changes" (Δ34 (a), after Your name "Erin" and back).**
  - Is it all visible text, or the cards, items and rows?
  - The harness compares the items, views, cards, save-check rows and the body's `textContent`. Input values are not
    part of `textContent`.
  - (A) Enough. (B) Also each control's enabled state.

## R6. Not verified

- **The new scenes have not run on a page that has the card.**
  - They were seen to fail on `3f83be46` for want of the card, not checked against a correct card.
  - A reader defect can therefore only show on the builder's page; report any failure that looks like one.
- **D4 is not judged in V-O.** No E-ACC-RANGE pin is added (R2).
- **W-PRO1-Δ34 (b)'s "stage line and the sidebar's SDDs"** are judged through the project's files, not the stage
  line's text.
- **Edge, CI and fresh seeds at n = 300** were not run.
- **The rules.**
  - `src/`, `site/`, `aids/`, `m7/builder-fix.md`, `m6/builder*.md`, `m8/builder*` and `C:/Users/aaron/sdd-wt/m8build9`
    were not opened. A directory listing of `m8/` showed the name `builder.md`.
  - No `git stash`.
  - No `node_modules` was moved or removed.
  - No Docker, no user Edge profile.
  - No other breach.

## R7. After prop-008 `18112eb` (R-Q1, R-Q2 and R-Q4 answered)

Merged with no rebase (`051d23c`).
- **R-Q1 (answered A).** The heading is W-PRO8-Δ21 (a), as implemented. No harness change.
- **R-Q2 (answered A, scope named).** Δ37 (a)'s rule now reads, exactly, the item outcomes (`item-outcome`), the cards'
  `Save outcome` answers and the effect lines (`effect`). Before this, the harness also read whole cards, the views'
  pointers and the notice.
- **R-Q4 (answered).** Δ34 (a) now compares exactly what the amended text names, before the change of Your name to
  "Erin" and after the change back:
  - the `textContent` of every `reply` and `carried` section;
  - the text of `save-refusal`;
  - every button's name, present and `disabled`.

  The field's own value and the rest of the page are not compared.
- **R-Q3** waits on the registrar (UAT1-Q5).

Run only Δ34 (a) and Δ37 (a), on page `3f83be46` (`m8/judge-r/after-18112eb/`). Both still fail only for lack of a
card:
- **Δ34 (a)** fails on its state-2 opening (no save-check row before any save, none in details) and on the cards'
  `Save outcome` (no card). Its download log, both exports' acts, the same reply checked again, the R-Q4 comparison
  and the save pass.
- **Δ37 (a)** fails on the same opening, and then on the missing outcome, steps, option texts (nothing to judge), Go
  to link, relation line and cards. Its save, with the three mappings identical to `full/sdd.jsonld`'s, raised no
  failure.

The scene and V-O commands in R4 are unchanged.

# Task S: every failure of the Task R coverage on the builder's page, classified

The independent judge wrote this: Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the
orchestrator (Claude, an agent). The worktree is `C:/Users/aaron/sdd-wt/m8judge-r`, branch `p8-m8judge-r`.

The work followed the registrar's direction for Task S (`m8/registrar-direction-2026-12-18c.md`). prop-008 `e855ff7`
(the spec delegate's text for that direction) was merged in with no rebase (`cda16af`). The harness was brought to it.

The pages ran as black boxes. Their sha256 was checked before and after every run (`page-hash*.txt` in each folder).
- **The builder's page, `29cc96c1…af73e`.** Its failures were classified and minimally reproduced.
- **The corrected page, `4628b58e…0cea`.** Every repeated failure was checked on it. The final runs were made on it.

**In short.**
- **Harness defects, corrected.** Eight, with no assertion weakened:
  - W-PRO1-Δ16's reading of a row inside closed details;
  - three more scenes that read the LLM's-reply region the same way;
  - V-O1's preview comparison for rows with no key;
  - V-O1's card clause on pages with no type item;
  - V-O3's vocabulary, three ways;
  - V-O3's grounding of quoted messages.
- **Page defects, three, filed with reproductions:**
  - **J-M8-7:** the item details' key line, previous-SDD line and `null` values.
  - **J-M8-8:** a second row of the save check when a known thing is shown in two sections.
  - **J-M8-9:** a refusal on a thing key with no row anywhere.

  J-M8-7 and J-M8-8 are still present on `4628b58e`. J-M8-9: still present (b6cd6c4 session 265, the same three presses).
- **Brought to `e855ff7`.**
  - W-PRO1-Δ16 (a) and (b1)/(b2) as restated.
  - V-O1's preview equivalence, on committed inputs and the place.
  - The reserved words.
  - The two preview refusal forms.
- **Final runs on `4628b58e`:**
  - H-O1: all 110 checks pass. H-O3: all 20 pass.
  - V-O: every failure left is a filed page defect: `oneRow` 23 (J-M8-8), `previewEqSave` 3 (J-M8-9), V-O3 unquoted 168,239, every unknown text a J-M8-7 form; the control is still caught. No crash
- **Questions:** S-Q1 to S-Q3 (S5).

## S1. The consolidated table

This is the table the registrar asked for: failure | classification | evidence | correction | confirming result.

How to read it:
- Counts on `29cc96c1` are from the diagnostic batch with the Task R harness `eea96c4`: all 14 sets and the control
  (`judge-s/v-o-eea96c4/`, `summary.txt`). That batch started before the 18c message, so it counts as diagnostic
  evidence.
- The final runs on `4628b58e` used harness `607ea28`. They are in `judge-s/h-o-4628b58e/` and
  `judge-s/v-o-4628b58e/` (`summary.txt`).

| Failure | Classification | Evidence | Correction | Confirming result (on `4628b58e`) |
|---|---|---|---|---|
| **W-PRO1-Δ16** "problem row does not carry the same message: `""`" (H-O1) | **Harness defect.** It read the row with `innerText`, inside the item's details, which are closed when first shown. §13 preamble: texts inside details are read "whether the details are open or not". | `judge-s/h-o1-d16.*` on `29cc96c1` | `textContent` (`5e235b7`). The scene was then brought to `e855ff7` (S2). | H-O1: Δ16 passes, as restated. It also passed on `29cc96c1` (`judge-s/h-o1-d16-e855ff7.*`). |
| **W-PRO1-Δ2, Δ7, W-PRO4-Δ2** (H-O1, on `29cc96c1` with `5e235b7`): rationale or field line read as `""` | **Harness defect**, the same cause. The `From the LLM's reply` region and the `iceClass — none asserted` line are inside the details (CV-O2, 2026-12-18). | `judge-s/h-o-5e235b7/h-o1.txt` | `textContent` (`607ea28`) | H-O1: all three pass |
| **previewEqSave**, 52 of its 55 fails (all 14 sets and the control): a row keyed `—` (E-ACC-THING-ACT on a merge or split), "the notice lacks the key" | **Harness defect.** CV-O3's notices for a refusal with no key name none: `Nothing was saved. {message} ({code}; its row is on the merge.)`. | `v-o-eea96c4/summary.txt` | The key is required only when the row has one (`5e235b7`). | V-O: `previewEqSave` 220 pass, 3 fail in the 14 sets, all three J-M8-9 |
| **previewEqSave**, the other 3 fails, b6cd6c4 session 265: answer 5 reads `Save blocked by this card's type mapping. {message}`; no row before the press; the save refused with `… (E-ACC-THING-ACT; its row is on the thing.)`; no row after the press either | **Page defect J-M8-9.** CV-O3: the row is on "the block of the reply thing the key was assigned to, … a split's, …". V-O1: the preview's row "is where a save's row would be". | `j-m8-9/`. It is reproduced by replaying the session; a shorter case does not show it. | None in the harness (the clause stands) | **Still present:** the same three fails, b6cd6c4 session 265 (`v-o-4628b58e/b6cd6c4.json.gz`) |
| **oneRow**, 23 fails in 8 sets: two identical rows of the save check, on two blocks of one known thing in two sections | **Page defect J-M8-8.** CV-O3 (`e855ff7`): "A second row of the save check … is a defect of the page". UI-CONTRACT, *One row of the save check*. | `j-m8-8/repro.mjs`: steps 3 and 4 show 2 rows; m4 session 271 | None in the harness. A `place` field was added to the detail, for the record. | **Still present:** the repro gives `[0,1,2,2]` (`j-m8-8/repro-output-4628b58e.txt`). V-O: 23 fails in the same 8 sets (two rows each, five in 116cde0 and its control), each the same text on the known blocks of one thing in several sections |
| **previewShown**, 4 fails (m8-m-b session 243, m8-p-b session 222): "0 type cards" after Reconsider in a known phase | **Harness defect.** The page showed only three carried attribute items, with no type item. CV-O3 shows the outcome "On every type card, as answer 5", and a card holds a type mapping and its containment (D1). The harness required a card whenever any item was shown, which the text does not say. | the session 243 replay, detail `items [at:…@carried ×3]` | The clause applies when a type item or card is shown (`607ea28`). Type items outside a card are still a failure. | V-O: `previewShown` passes in all 14 sets (1,813 checks); the pages with no type item are counted, not judged |
| **V-O3 unquoted**: `Reply {h} · batch {b} · round {r}` and `{Row}: LLM recommends {v} · Previous SDD {v} · Selected for saving {v}` in the details | **Harness defect.** CV-O2 *Details* specifies them: the first is RV-O1's template, and the second is the comparison's RV-O1 row names and column headings with `{curie} ({label})` values, quoted, `—` for none. | `v-o-eea96c4/summary.txt` | Admitted as exactly those patterns, with every value quoted (`5e235b7`) | V-O: no such text is unknown |
| **V-O3 unquoted**: the relation line's `{class}, recommended`, ` (recommended, not selected)` and `no class selected` | **Harness defect.** These are RV-O1 templates (2026-12-18; W-PRO1-Δ32 (4)). | as above | Admitted, with the class quoted. Per direction 5, the Task R allowance of an unquoted class label is withdrawn. | V-O: none unknown |
| **V-O3 unquoted**: `Save blocked by this card's {kind}. {message}` in one text node | **Harness defect.** CV-O3 (i) gives the template, "then … the refusal's message (quoted)". UI-CONTRACT puts both in `outcome-text`. | as above | Admitted as one template (`607ea28`) | V-O: none unknown |
| **V-O3 unquoted**: `Key {key} · {kind}`, `Previous SDD: the acceptance by {q} at {q}, check report {q}`, and a value shown as the bare word `null` | **Page defect J-M8-7.** CV-O2 *Details*: "its `provenance` and `acceptance` members, as the SDD holds them". RV-O1 (`e855ff7`): "A text that matches none is a defect of the page, not a variant to allow". | `j-m8-7/` | None (not admitted) | **Still present:** `j-m8-7/repro-output-4628b58e.txt`. V-O3: 168,239 unquoted fails in all 14 sets and the m4 pins; all 167,602 unknown texts of the sets are J-M8-7 forms (`Key {q} · {q}`, the previous-SDD line, `null` values) |
| **V-O3 quoted**, 297 fails: C-S6 messages quoted in item outcomes and answer 5, and the page's own refusal text, not found in the reliance set | **Harness defect.** CV-O3 quotes the refusal's message in `outcome-message` and answer 5. The harness grounded quotes only in rows and the notice. | `v-o-eea96c4/summary.txt` | Grounding extended to those places and to the page's own messages (`5e235b7`) | V-O: the quoted clause passes in all 14 sets (no quoted text missing) |
| **acts as performed**, 5 fails, control only | **Expected.** The control drops the confirm acts. | `v-o-eea96c4/control-drop-confirm-116cde0.*` | None | Still caught: 5 fails in the control only |

On both pages, no V-O1 or V-O2 clause from before Task R failed except in the control; of V-O3's two clauses, the unquoted one fails only on J-M8-7 on `4628b58e`, and the quoted one passes.

## S2. The harness, brought to `e855ff7`

**W-PRO1-Δ16** (`harness/h-o1.mjs`):
- **(a)** With the item's details closed, the scene reads the outcome as rendered (`innerText`):
  - `Save blocked by this containment.`;
  - W-PRO1-Δ33 (3)'s cause sentence;
  - the preview note, last.

  If the page has opened the details, they are closed first, since that is no act.

  Once the details are opened (by the link, or else by the summary), they must hold:
  - the save check's row as rendered, E-ACC-RANGE, with the notice's message;
  - and it must be the only `data-save-check` row on the page.

  Reply 8d7ad880's W-CHK-GENERIC row must be on t1's block (`data-thing="t1"` in that section), outside any details,
  exactly as before the save.
- **(b)** is split into two expectations:
  - **(b1)** The notice is gone after the check.
  - **(b2)** With details closed, the same reason is shown. Once they are opened, the same row is shown, still the
    only one, and t1's row is where it was.
- **(c)** is unchanged.

**V-O1** (`harness/props/v-o10.mjs`):
- **The preview comparison.**
  - It also compares the row's place: section, and item, merge note or block.
  - Code, key and message were already compared, through the row's text, the item and the notice.
- **A save pressed with an uncommitted Null-equivalents entry.** Until now this was not compared. It is now compared
  with the preview shown after that press, which is the preview of the state after the commit. The press changes no
  other state.
- **Save-only checks.** They are outside the equivalence as `e855ff7` says. A project session never presses Save SDD in
  V-O (it would end the draft), so the project-storage checks do not arise.
- **New clause `reserved`.** No `item-outcome`, card answer 5, `preview-note` or `data-save-check` row holds
  "Nothing was saved" (UI-CONTRACT *Reserved for a refused save*). On `4628b58e`: 1,817 pass, 0 fail in the 14 sets.
- **V-O3** admits the two preview refusal forms (`A {act} act was made with no name ({target}), …` and `This save would
  not record your decisions as made, on {key}.`). Their slots are the act names and quoted values only.

**Distinction 3** was already how `oneRow` counts: only `problem-row[data-save-check]`.

## S3. Reproductions (J-M8-n)

| Report | What | Repro | On `29cc96c1` | On `4628b58e` |
|---|---|---|---|---|
| J-M8-7 | details: `Key … · …`, the previous-SDD paraphrase (drops `decision`, `round`, `batch`, `promptSha256`, `proposalSha256`), bare `null` | `j-m8-7/repro.mjs` (minimal fixtures) | present | present |
| J-M8-8 | a known thing in two sections: the save check's row on both blocks | `j-m8-8/repro.mjs`: W-PRO8-Δ20's fixtures, Accept on A without Confirm assessed, then reply B | present (`[0,1,2,2]`) | present (`[0,1,2,2]`) |
| J-M8-9 | E-ACC-THING-ACT on a thing key: no row before or after the press | b6cd6c4 session 265 (`--recorded b6cd6c4 --no-pins --sessions 265`) | present (3 presses) | still present (b6cd6c4 session 265, the same three presses) |

## S4. Commands, for any `dist/index.html`

With `NODE_PATH=C:/Users/aaron/sdd-wt/node_modules`:
- **H-O1 and H-O3.** `node harness/h-o1.mjs --dist <dir> --out <json>`, and the same with `harness/h-o3.mjs`.
- **V-O.**
  - m4: `node harness/props/v-o10.mjs --dist <dir> --recorded m4 --out <json>`.
  - The other 13 sets: `… --recorded <set> --no-pins --out <json>`.
  - The control: `… --recorded 116cde0 --no-pins --control-drop-act confirm --out <json>`.
- **Summary.** `node m8/judge-s/vosum.mjs <folder>`. The V-O result files in `m8/judge-s/v-o-*/` are stored gzipped (`*.json.gz`, about 80 times smaller); gunzip them first. Each folder's `summary.txt` is that output.
- **Repros.** `node m8/j-m8-7/repro.mjs <dir>` and `node m8/j-m8-8/repro.mjs <dir>`.

## S5. Questions on the text (not judged)

- **S-Q1. The details' wording.** CV-O2 *Details* lists what the details hold but gives wording only for
  `Reply {h} · batch {b} · round {r}`. The judge has admitted two things:
  - the comparison lines built from RV-O1's row names and column headings with quoted values;
  - `—` for an empty column.

  It has not admitted a `Key` label or a paraphrase of the previous SDD's members. That follows `e855ff7`'s "no other
  variation", but the builder has no template to write to.

  Options:
  - **(A)** The spec adds templates for the key line, the comparison lines and the previous-SDD line, including what an
    empty or null value reads.
  - **(B)** The details show only quoted values and existing RV-O1 labels, with no joining text.
  - **(C)** Keep the text as it is. The judge's reading stands, and J-M8-7 is the page's to fix.
- **S-Q2. Which block holds the row when a thing has two.** RV-O4 puts a thing's row "on the block of the thing whose
  key it names". CV-O3's notice link focuses "the block that holds the row". When a known thing is shown in two
  reply sections (J-M8-8), it has two blocks. J-M8-8 stands whatever the answer.

  Options:
  - **(A)** The block in the latest section.
  - **(B)** The block in the section where the decision that triggers the refusal was made.
  - **(C)** The authoritative block of an act, if any, else (A).
- **S-Q3. A thing key equal to the card's type key.** E-ACC-THING-ACT can name `ot:Laptop 0`, which is the thing key
  that R-S39 assigns and also the card's type key. The page then gives answer 5 form (i), `Save blocked by this card's
  type mapping.`, while the notice says the row is on the thing.

  Options:
  - **(A)** A thing key never "names one of the card's mappings". Use form (iv), with the link `Go to {key}`.
  - **(B)** Form (i) is right when the keys are equal.

  V-O accepts either today.

## S6. Not verified

- **Visibility.** Whether every V-O3 text is visible. V-O3 reads text nodes, closed details included.
- **The save-only checks of a project** (CV-O4) against a preview. V-O's project sessions do not press Save SDD.
- **A smaller case for J-M8-9.** The judge found none.
- **D4's "exactly those CV-O3 defines … by C-S6"** in V-O, as in Task R.
- **Independence.** The rules held. The judge read no `src/`, `site/`, `aids/`, builder record or builder worktree.
  The pages ran only as black boxes.

## S7. After prop-008 `546bab6` (S-Q1 to S-Q3 answered)

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the orchestrator, also Claude,
an agent) merged prop-008 `546bab6` into `p8-m8judge-r` (merge `07ba36e`, no rebase). The rules held: no `src/`,
`site/`, `aids/` or builder record was read, and the page ran as a black box, with its sha256 checked before and after
each run.

**The harness** (`harness/props/v-o10.mjs`):
- **V-O3, S-Q1.** The details lines are now exactly the nine fixed texts: `Key: {q}`, `Owner: {q}`, `Target: {q}`,
  `Child: {q}`, `Container: {q}`, `Selector: {q}`; `{row}: LLM recommends {v} · Previous SDD {v} · Selected for saving
  {v}`, where `{v}` is one quoted element or `—`; `Previous SDD {object}.{member}: {q}`; and `—`. `Reply … · batch … ·
  round …` is unchanged. A class or relation is one quoted element, `{curie} ({label})`. It is grounded when the CURIE
  is in the reliance set and the label is its label there, or when it is `sdd:NoRelation (No relation)`. Until
  `546bab6`, V-O3 admitted `{q} ({q})` values and the old key and previous-SDD lines.
- **V-O1, S-Q2 (new clause `rowThing`).** The one row with a thing key is judged against the thing's blocks on the page:
  - its own blocks, its `Split from` blocks, and a block whose merge note quotes the key;
  - for a type's referent (R-S39), the block holding item K and the split blocks of that block's thing in the same
    section.

  The row must be on the authoritative block of the standing merge, else split, else confirmation. Failing those, it
  must be on the last non-pointer block. Two cases are counted as `rowThingUnjudged` and not judged: several acts of
  one kind, and the last-section rule for a referent that is found only through its item (its blocks in later sections
  show no item).
- **V-O1, S-Q3 (new clause `thingKeyNoItem`).** A row with a thing key is on no item, and no `item-outcome` is shown.
  Every card's answer 5 reads `Save is blocked elsewhere; nothing is saved until that is decided.`, with
  `Go to {key}`.
- **Unchanged.** `oneRow` and `rowPlace` are unchanged. S-Q2 and S-Q3 refine where the one row goes; they do not change
  the count.

**The repros on `4628b58e`** (the page was unchanged before and after):

| Report | Repro | Now tests | Result |
|---|---|---|---|
| J-M8-7 | `j-m8-7/repro.mjs` | the exact `detail-line` texts of S-Q1, for a carried type, a carried attribute and a reply's null | present: no `detail-line`; the old lines |
| J-M8-8 | `j-m8-8/repro.mjs` | S-Q2: after reply B, one row, on B's known block (the last section; no act names the thing) | present: rows `[0,1,2,2]` |
| J-M8-9 | b6cd6c4 session 265; `j-m8-9/repro-short.mjs` (was `control.mjs`) | the row before and after the press; S-Q3: answer 5 form (iv) with `Go to ot:Organization`, no item outcome | present: no row in session 265; in the short repro, answer 5 is still form (i) with no link |

**A short V-O sample on `4628b58e`** (`judge-s/after-546bab6/`): b6cd6c4 session 265, m4 session 271 and the whole of
m8-o-a, all with `--no-pins`. Every failure is a filed defect:

| Clause | Pass / fail | Defect |
|---|---|---|
| `oneRow` | 568 / 7 | J-M8-8 |
| `previewEqSave` | 67 / 3 | J-M8-9 (session 265) |
| `thingKeyNoItem` (S-Q3) | 52 / 33 | J-M8-9: answer 5 form (i), no link |
| `rowThing` (S-Q2) | 17 / 25 (unjudged 43) | J-M8-8 and J-M8-9 |
| V-O3 unquoted | 426,424 / 113,851 | J-M8-7 |

The details behind the table:
- **`rowThing`.** Every failure is a row on the thing's own block, or on a block in another section, while a split
  that names the thing stands. By S-Q2 the row belongs on the split's `Split from` block.
- **V-O3.** Every one of the 100 distinct failing texts is inside `item-details`.

The last two harness changes were made after the b6cd6c4 and m4 runs:
- the referent guard on the last-section rule;
- the row's place in `rowThing`'s detail.

m8-o-a was rerun with the final harness, and m4 with the second change. Every `rowThing` failure recorded comes from
the split rule, which the guard does not touch.

## S8. After prop-008 `f1168fb` (the details' class quoting ruled)

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the orchestrator, also Claude,
an agent) merged prop-008 `f1168fb` (fast-forward). The ruling (CV-O2 *Details*, UI contract *Details*): in a detail
line a class or relation `{curie} ({label})` is two quoted elements, the CURIE as held and the term list's label, with
` (` and `)` unquoted; `sdd:NoRelation (No relation)` quotes the CURIE only. In `Previous SDD {object}.{member}:
{value}` only `{value}` is quoted (the orchestrator, 2026-12-18; V-O3 and the J-M8-7 repro already read it so).

**V-O3, corrected to the ruling.**
- The one-element pair admitted at `e07c93b` is gone: such a quote is not reliance-set text and fails the quoted check.
- The comparison lines are now split by row:
  - Information classification and Describes admit `{q} ({q})`, `{q}` or `—`;
  - Relation also admits `{q} (No relation)`;
  - About and Role admit `{q}` or `—` only, which is narrower than at `e07c93b`.
- New clause: in each `detail-line`, a pair is a CURIE in the reliance set with the term list's label for it, and
  `(No relation)` follows `sdd:NoRelation` only.

**The J-M8-7 repro** expects the class as `⟨curie⟩ (⟨label⟩)`.

**On `cb26b44a…a551`** (the builder's page; hash checked before and after each run):
- **J-M8-7:** one difference is left. `Previous SDD ⟨provenance⟩.⟨round⟩: ⟨1⟩` quotes `{object}` and `{member}`; the
  builder is changing it. The key, comparison and null lines are as the text requires.
- **J-M8-8:** resolved (`[0,1,1,1]`; the row is on B's block).
- **J-M8-9:** the short repro's S-Q3 part is resolved. Session 265 is left to the final run.
- **A check of the harness** on m8-o-a, not kept as evidence: every clause passes. `rowThing` 7/0 and
  `thingKeyNoItem` 7/0; the new pair clause 446/0.

The final 14 sets and the control wait for the coordinator's go with the new page.

## S9. The final run, on `c00482d7`

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the orchestrator, also Claude,
an agent) ran the final run with harness `52a23ff`.
- **Page.** `C:/Users/aaron/sdd-wt/pages/c00482d7/dist/index.html`, sha256 `c00482d7…7b17`, from the builder's `ad81eae`.
- **Hash.** The page's sha256 was taken before and after each of the 21 runs, and it was the same every time
  (`judge-s/final-c00482d7/hashes.txt`).
- **Evidence.** All in `judge-s/final-c00482d7/`. The V-O and H-O result files are gzipped.
- **Independence.** The rules held. No `src/`, `site/`, `aids/`, builder record or builder worktree was read. The page
  ran only as a black box.

**Results.**
- **H-O1:** all 110 checks pass (the whole of H-O1, no filter).
- **H-O3:** all 20 pass.
- **Repros:**
  - J-M8-7: all four checks are as the text requires.
  - J-M8-8: `[0,1,1,1]`, the one row on B's known block.
  - J-M8-9, the short repro: the row is on t1's block, answer 5 is form (iv) with `Go to ot:Organization` before and
    after the press, and no item shows an outcome.
  - J-M8-9, session 265 (`--recorded b6cd6c4 --no-pins --sessions 265`): `previewEqSave` 31/0, `rowThing` 32/0,
    `thingKeyNoItem` 48/0.
- **V-O, all 14 recorded sets** (m4 with its pins, the other 13 with `--no-pins`; `totals-14-sets.txt`):
  - 143 clauses, 3,163,430 checks, **0 failures**. No session crashed. All four m4 pins pass.
  - `rowThing` judged every row with a thing key (none unjudged).
- **The drop-confirm control** (116cde0): caught. Only "acts as performed: one act per act-performing action" fails,
  7 pass / 5 fail, as before.

**The consolidated table, closed on `c00482d7`** (failure | classification | evidence | correction | confirming
result). The rows from S1, and those added after it, close as follows:

| Failure | Classification | Evidence | Correction | Confirming result on `c00482d7` |
|---|---|---|---|---|
| W-PRO1-Δ16 row read as `""` (H-O1) | Harness defect (closed details read by `innerText`) | `judge-s/h-o1-d16.*` | `textContent` (`5e235b7`); scene to `e855ff7` | H-O1 110/110 |
| W-PRO1-Δ2, Δ7, W-PRO4-Δ2 read as `""` (H-O1) | Harness defect, the same cause | `judge-s/h-o-5e235b7/` | `textContent` (`607ea28`) | H-O1 110/110 |
| `previewEqSave`, 52 fails: a row keyed `—`, "the notice lacks the key" | Harness defect (CV-O3's keyless notice) | `v-o-eea96c4/summary.txt` | key required only when the row has one (`5e235b7`) | 215/0 in the 14 sets |
| `previewEqSave`, 3 fails, b6cd6c4 session 265: no row before or after the press | **Page defect J-M8-9**; the row's block made exact by S-Q2 (`546bab6`) | `j-m8-9/` | builder | **Resolved:** session 265 31/0; `rowThing` 32/0 |
| answer 5 form (i) for a thing-key refusal | **Page defect J-M8-9** under S-Q3 (`546bab6`) | `j-m8-9/repro-short.mjs`; `after-546bab6/` | harness clause `thingKeyNoItem` (`e07c93b`); builder | **Resolved:** short repro as S-Q3 requires; `thingKeyNoItem` 306/0 |
| `oneRow`, 23 fails: one row per block of a known thing in several sections | **Page defect J-M8-8**; the one block fixed by S-Q2 | `j-m8-8/` | harness clause `rowThing` (`e07c93b`; referent and guard as S7); builder | **Resolved:** repro `[0,1,1,1]`; `oneRow` 1,786/0; `rowThing` 159/0 |
| `previewShown`, 4 fails: "0 type cards" with only attribute items | Harness defect (no card without a type item) | session 243 replay | clause applies when a type item or card is shown (`607ea28`) | 1,782/0 |
| V-O3: `Reply … · batch … · round …`, the comparison lines, the relation-line and `Save blocked by this card's {kind}. {message}` templates | Harness defect (RV-O1 and CV-O2/CV-O3 templates) | `v-o-eea96c4/summary.txt` | admitted exactly (`5e235b7`, `607ea28`), then the nine detail lines of S-Q1 (`e07c93b`) | V-O3 unquoted 1,917,822/0 |
| V-O3: `Key {q} · {q}`, the previous-SDD sentence, bare `null` | **Page defect J-M8-7**; the wording settled by S-Q1 (`546bab6`) and its follow-ups (`f1168fb`: a class as two quoted elements; only `{value}` quoted in `Previous SDD {object}.{member}: {value}`) | `j-m8-7/` | V-O3 to the nine lines and the two-element pair, with the pair checked against the term list (`52a23ff`); builder | **Resolved:** repro all four as required; V-O3 unquoted 0 fails; pair clause 47,994/0 |
| A class as one quoted element, required by the harness at `e07c93b` | Harness defect, against the `f1168fb` ruling | `f1168fb` | `52a23ff` | the page's two-element pairs pass (47,994/0) |
| V-O3 quoted, 297 fails: C-S6 messages quoted in outcomes | Harness defect (grounding only in rows and the notice) | `v-o-eea96c4/summary.txt` | grounding extended (`5e235b7`) | quoted 1,054,645/0 |
| acts as performed, 5 fails, control only | Expected (the control drops confirm acts) | `control-drop-confirm-116cde0.*` | none | still caught: 7/5 |

Every failure is closed. No new J-M8-n is filed: no clause, scene or repro failed on `c00482d7`.

# Task T: the V-O failures of GitHub release verification on prop-008 `3104635`

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the SDD orchestrator, also
Claude, an agent) classified the failures of release verification run 50374616530 (`m8/ci-3104635/`). The run used seed
`rc-vo-3104635902549a15f95dcb5e94bcdb9f39838a2e`, n = 300, harness at prop-008 `3104635`, on page `c00482d7…7b17`.
It found V-O1 295/300, one crash, and three kinds of failure.

The work was done on branch `p8-m8judge-t`. Evidence is in `m8/judge-t/`. The page's sha256 was checked before and after
every run (`judge-t/hashes.txt`, `judge-t/regression-c00482d7/hashes.txt`). No `src/`, `site/`, `aids/`, builder record
or builder worktree was read, and the pages ran only as black boxes.

## T1. Reproduction

- **Recorded set.** The seed is now recorded set `3104635` (sessions 38, 116, 162, 230 and 231) in
  `harness/props/v-o10.mjs`.
- **On `c00482d7`, with the CI harness** (`judge-t/c00482d7/recorded-3104635.*`), all three kinds of failure reproduce:
  - `rowThing` in 38, 116 and 162;
  - Q-M8-12 (i) in 231, 6 fails;
  - the `TypeError` in 230, a crash.
- **On `3f83be46`** (the page before the card; copied unchanged to `pages/3f83be46/dist/index.html`, sha256
  `3f83be46…9b34`):
  - **38, 116 and 162:** `rowThing` is not judged. That page has no row of the save check (no `data-save-check`) and no
    card. Its only failures are the card's clauses, which are new with UAT-1. S-Q2 and its clause are new too, so this
    kind of failure has no earlier counterpart (`judge-t/3f83be46/s38.*`, `s116.*`, `s162.*`).
  - **230 and 231, with the CI harness:** the same `TypeError` in 230, and the same Q-M8-12 (i) failure in 231, with two
    and then three pointers (`judge-t/3f83be46/s230-231-harness-3104635.*`). Both were there before the card.

## T2. Classification

**1. `rowThing` in 38, 116 and 162: harness defect.**
- **What the CI harness assumed.** For a type key K (E-ACC-THING-ACT, "the referent of a type this act rejects"), it
  looked for K's thing only in the section that shows K's item.
- **What R-S39 says.** R-S39 (F3) refuses a merge or split naming "the thing H's reply gives as that type's referent",
  for any reply H. In each session the first act that names such a thing was made in another section.
- **What happened in each session:**
  - **38:** a merge in reply `7be32c17`, made before the split in `d8763a9b`.
  - **116:** a merge in `455d4449`, before the split in `581a16bf`.
  - **162:** a split in `9b90419a`, before the confirmation in `c0d0beed`. Splits come before confirmations.
- **What the page did.** It put the row on that act's authoritative block. That is RV-O4 (S-Q2): "the first act that
  names the thing, in the order the save gives acts (merges in the order made, then splits, then confirmations)".

**2. Q-M8-12 (i) in 231: harness defect.**
- **What the page shows.** Known thing `ot:Site 0` has a block in an earlier reply. Reply `055ca1bf` merges into it t3
  (not a referent), t1 (its reply's referent: two referents) and later t2.
- **What the text requires.** For t3 and t2 the known thing survives, so CV-O2 requires the pointer in every other
  section that shows its block: "`{id} of Reply {h} is merged into {thing}; …`", one per merge.
- **What the clause did.** The clause for the two-referent merge with t1 admits its survivor pointer (Q-M8-2). But it
  failed whenever the block held any second pointer, including the pointers that other merges require.

**3. The exception in 230: harness defect.**
- **The cause.** The harness's "same reply checked again" looked through every reply of the session, earlier phases
  included. The known phase reloads the page and resets the model's replies. So the known phase's first check of a
  reply, whose report matched one checked in the first phase, set no reply in the model.
- **The effect.** An Accept on that reply was modelled with no reply, and `judgeSdd` read `null.m`.
- **Confirmation.** The corrected harness counts this case (`sameReplyEarlierPhase`, 1 in session 230) and no longer
  crashes. No page behaviour is involved.

No page defect was found, so no J-M8-n is filed.

## T3. The harness corrections

All three are in `harness/props/v-o10.mjs`.

**(a) `rowThing`.** For a type key with no block of its own, the thing is K's referent in every reply. For a key
`th:{evidence key}`, it is the session's one reply thing whose first evidence key that is. A key with `#n`, or several
such things, is not judged.

The want is taken from the model's standing acts:
- the first merge naming that thing goes on its merge note's block;
- else the first split, on its `Split from` block;
- else the first confirmation, on its block;
- for a `th:` key with no act, its reply's block.

The observation of a thing act is taken before the model records the act, so it is not judged there; the next
observation is. Every case that is not judged is counted by reason (`rowThingUnjudgedWhy`).

**(b) `earlierKnownForm`.** A pointer for another merge into K is set aside only when a merge note of the section it
names holds that thing and K. The pointer must also match CV-O2's pointer text exactly. It is counted (`q812OtherPointers`).

**(c) `sameReply`.** It now looks only at the replies checked since the page was last loaded.

**A correction to S9's record.**
- **Rows not judged.** S9 said `rowThing` "judged every row with a thing key". The count behind that missed
  pretty-printed JSON. In fact S9's 14 sets had 147 rows with a thing key that `rowThing` did not judge.
- **Session 265.** The S9 run "`--sessions 265`" with `--recorded b6cd6c4` ran all seven recorded sessions, 265
  included, because `--recorded` sets the sessions.

Neither changes a verdict.

## T4. The table

| Failure | Classification | Evidence | Correction | Confirming result (on `c00482d7`) |
|---|---|---|---|---|
| `rowThing` (RV-O4, S-Q2), 24 fails in 38, 116 and 162: the row on the first merge's or split's block in another section, where the harness wanted the split or confirmation in the section of K's item | **Harness defect.** R-S39 F3 names every reply's referent of a rejected type; the page follows S-Q2's act order. Not judgeable on `3f83be46` (no save-check row; S-Q2 is new). | `judge-t/c00482d7/recorded-3104635.*`; traces of 38, 116, 162 | T3 (a) | set 3104635: `rowThing` 53/0, V-O1 5/5. 14 sets: 179/0 (S9: 159/0), with 127 not judged by reason (S9: 147) |
| Q-M8-12 (i), 6 fails in 231: two or three survivor pointers on `ot:Site 0`'s earlier block | **Harness defect.** The other pointers are CV-O2's required per-merge pointers. Present on `3f83be46` too. | as above; `judge-t/3f83be46/s230-231-harness-3104635.*` | T3 (b) | set 3104635: 6/0 |
| Harness exception in 230 (`null.m` in `judgeSdd`) | **Harness defect** (the same-reply test crossed the known phase's reload). Present on `3f83be46` too. | as above | T3 (c) | set 3104635: crashed 0 |

**The rerun with the corrected harness** (`judge-t/regression-c00482d7/`):
- The 14 sets (m4 with its pins), set 3104635 and the drop-confirm control were all run on `c00482d7`.
- **The 14 sets:** 143 clauses, 3,163,450 checks, 0 fails.
- **Set 3104635:** V-O1, V-O2 and V-O3 each 5/5.
- **The control:** still caught (one clause, 7 pass / 5 fail).

**Questions for the registrar:** none blocking. One clarification would help, but no verdict depends on it. RV-O4's
S-Q2 sentence gives "a known thing shown in several sections" as its example of several blocks for one thing. For a
rejected type's key, F3 makes every reply's referent "the thing". The page and the judge both read S-Q2's act order as
deciding between them, and the text could say so.

# Task U: the V-O failure of GitHub release verification on prop-008 `066f6a8`

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the SDD orchestrator, also
Claude, an agent) classified the failure of release verification run 50403051761 (`m8/ci-066f6a8/`). The run used seed
`rc-vo-066f6a85862379bcdfc63396032a073104648102`, n = 300, harness at prop-008 `066f6a8` (the same `v-o10.mjs` as
`07f80c9`), on page `c00482d7…7b17`. It found V-O1 299/300: session 212 failed two clauses at step `known 4`.

The work was done on branch `p8-m8judge-u`. Evidence is in `m8/judge-u/`. The page's sha256 was checked before and after
every run (`judge-u/hashes.txt`, `judge-u/regression-c00482d7/hashes.txt`). No `src/`, `site/`, `aids/` or builder
worktree was read, and the pages ran only as black boxes. One disclosure: during this task a search across `m8/*.md`
printed about three heading lines of `m8/builder.md` (on Q-M8-6 and Q-M8-8, naming "option A"). They were not used; the
classification below rests on the spec text and the page's behaviour only.

## U1. Reproduction

- **Recorded set.** The seed is now recorded set `066f6a8` (session 212) in `harness/props/v-o10.mjs`.
- **On `c00482d7`, with the CI harness** (`judge-u/c00482d7/s212-harness-066f6a8.*`): both failures reproduce.
  - "an act changes decisions only for the keys it names": `act rejectThing: at:Site 0/Label 🏷 "Accepted by Bob" →
    "Rejected by Bob"`.
  - CV-O2 Reject thing's scope: Reject thing on `Split from th:at:Site 0/Label 🏷` rejected `at:Site 0/Label 🏷`, and
    the harness's scope was empty.
  - The reply's hash differs from run to run (`577debf6` in CI, `4eda8380` and `2a504091` here); the session is
    otherwise the same.
- **On `3f83be46`** (the page before the card; `judge-u/3f83be46/s212-harness-066f6a8.*`): the same two failures, at
  the same step, beside the card's clauses (new with UAT-1). The behaviour was there before the card.

## U2. Classification: harness defect

**What the session does (known phase).**
1. A reply `R` puts `at:Site 0/Label 🏷` about `t2`. Its carried record has it about known thing
   `th:at:Site 0/Label 🏷` (the new thing of the first phase's split, saved). It is accepted on `R`.
2. `known 1`: **Split** of `t2` of `R`, moving `at:Site 0/Label 🏷`.
3. `known 2`: **Merge** of `t2` with `th:at:Site 0/Label 🏷` (the known thing survives). The split's block is now
   labelled `Split from th:at:Site 0/Label 🏷` (Task L: a split of a reply's thing that a later merge takes away shows the
   survivor's name; the model follows the label).
4. `known 3`: **Merge** of `th:at:Site 0/Label 🏷` with `th:at:Site 0/Purchase Date`.
5. `known 4`: **Reject thing** on that split block. The page rejects `at:Site 0/Label 🏷` (accepted → rejected).

**What the text requires.** CV-O2 Reject thing's scope (b): after a split of T, the attributes moved to the split's new
thing are not T's, and "Reject thing on that thing's block reaches instead" them. `at:Site 0/Label 🏷` is the attribute
the split moved; the proposal currently shown for it (the accepted reply's) is about `t2`, the thing split. So it is
about the split's new thing, and Reject thing on that block rejects it. The page is right.

**What the harness did.** When it relabelled the split after the merge (Task L) it replaced the split's `from` with the
label but kept the split marked as a reply thing's. Its scope then took the split's thing to be the reply's thing with
id `th:at:Site 0/Label 🏷`, which is no thing. `t2` was not in that thing's membership, so the moved attribute was taken
as "moved elsewhere" (Task K's rule for an attribute now shown about another thing) and left out of the scope. With an
empty scope, both clauses failed.

**Q-M8-6 and Q-M8-8 do not decide it.** Neither option of either changes the verdict here.
- **Q-M8-6** governs Reject thing on T reaching a carried attribute that a reply puts about another thing.
  `at:Site 0/Label 🏷` is in state 1 with T = `th:at:Site 0/Label 🏷`. But the act here is on the split's new thing,
  not on T. And the attribute was moved by a split of a thing merged with T, which keeps it out of T's scope under the
  Task K reading ("an attribute that a split of T (or of a thing merged with T) moved is outside T's scope wherever it
  is shown"). Under option A (the page's union) or option C (what a save would write about T) the split block's scope is
  the same: it holds the moved attribute.
- **Q-M8-8** governs whether (a) and (c) reach through a merge. A split's new thing is no type's effective referent, so
  its (a) and (c) are empty under either option. The attribute is reached by (b) alone, and (b)'s merge membership is
  decided text.

No page defect was found, so no J-M8-n is filed.

## U3. The harness correction

In `harness/props/v-o10.mjs`:
- At the relabel (Task L), the split keeps its own thing (`e.thing`: its report and the reply's id it split), set once.
- `splitThing(z)` gives the thing a split act split: a known thing by its key, a reply's thing by `e.thing` when
  relabelled, else by its report and id.
- Reject thing's scope on a `Split from` block uses `splitThing` and its merge membership (it used the label). Reject
  thing on T's own block leaves out the attributes moved by a split whose `splitThing` is T or a thing merged with T (it
  compared the label). A scope taken through a relabelled known label is counted (`rtSplitOfRelabelled`).

No clause was loosened: the scope is computed by the same rule; only the thing it is computed for changed.

## U4. The table

| Failure | Classification | Evidence | Correction | Confirming result (on `c00482d7`) |
|---|---|---|---|---|
| Session 212, `known 4`: Reject thing on `Split from th:at:Site 0/Label 🏷` rejected `at:Site 0/Label 🏷`, outside the harness's scope (CV-O2 scope, 1 fail) and outside the act's keys (1 fail) | **Harness defect.** The page follows CV-O2 (b): Reject thing on a split's block reaches the attributes the split moved. The harness took the relabelled split's thing to be none. Not decided by Q-M8-6 or Q-M8-8 (U2). Present on `3f83be46` too. | `judge-u/c00482d7/s212-harness-066f6a8.*`, `judge-u/3f83be46/s212-harness-066f6a8.*` | U3 | set 066f6a8: V-O1, V-O2 and V-O3 each 1/1; the scope clause 3/0; "an act changes decisions only for the keys it names" 81/0; `rtSplitOfRelabelled` 1 |

**The rerun with the corrected harness** (`judge-u/regression-c00482d7/`):
- The 14 sets (m4 with its pins), set 3104635, set 066f6a8 and the drop-confirm control were all run on `c00482d7`.
  The page was unchanged before and after every run.
- **The 14 sets:** 143 clauses, 3,163,450 checks, 0 fails, the same as Task T's rerun. No session of theirs takes a
  scope through a relabelled known label (`rtSplitOfRelabelled` 0).
- **Set 3104635:** V-O1, V-O2 and V-O3 each 5/5.
- **Set 066f6a8:** V-O1, V-O2 and V-O3 each 1/1.
- **The control:** still caught (one clause, 7 pass / 5 fail).

**Questions for the registrar:** none.

# Task V: H-O3 scenes for UAT-2, the saved SDD's cards and relationships

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the SDD orchestrator, also
Claude, an agent) wrote H-O3 scenes W-PRJ-Δ17 to Δ21 from the text alone:
- CV-O4 **What a saved SDD records, in cards** (`spec/sdd-operator.md`);
- the scenes and their preamble;
- the UI contract's rows **UAT-2, the saved SDD's cards and relationships**;
- the registrar's direction of 2026-12-19.

The text is prop-008 `14e0b3f`, merged into `p8-m8judge-u` at `327ee10`. UAT2-Q1 to Q5 are read as their
recommendations: B, A, A, A and A. No page code, builder record or builder worktree was read. Evidence is in
`m8/judge-v/`.

## V1. The scenes

All are in `harness/h-o3.mjs`, after Task R. Each scene builds its own project.

**Two layers of checks.**
- **The scene's own texts.** Δ17's ten cards and their `Describes` texts, the seven rows, the connections card by
  card, Person's card's details lines, and the Blade Server row's details lines.
- **`cv04Check`.** It derives CV-O4's general rule from the saved SDD's own bytes and `ontology/term-list.json`:
  - one card per type mapping, in order, with its title, its table and its details lines;
  - `Outgoing ({n})` and `Incoming ({n})`, or exactly `No relationships mapped`;
  - one index row per reference and containment, in order, with its text, its quoted elements, its two ends (an `<a>`
    to the key's card, or the unresolved `<span>`), `Accepted by` and details;
  - cards and index agreeing: each index row once under `Outgoing` on its source end's card and once under `Incoming`
    on its target end's card, equal in text, link targets, `Accepted by` and details; one card row per resolved end;
  - placement, no control, and every details element closed;
  - each reference and containment item's first line, in the review or the mappings.

| The direction asks | Where it is judged |
|---|---|
| All seven relationships, with the right ends and direction | Δ17 (2): the seven texts in order and the fourteen ends by `data-node`. `cv04Check`: owner or child is the source, target or container is the target. Δ21: an unresolved end |
| Cards and index agree | Δ17 (3) and (4); `cv04Check` in Δ17, Δ20 and Δ21 (Δ21: 13 card rows, the unresolved end on no card) |
| Navigation reaches the right node, same-type Manager and the three Computer nodes included | Δ18 (a) to (d): 16 links, each by click and by Enter. After each, the card with the link's `data-node` must be in view and be `document.activeElement`; the address and pane title must be unchanged. Δ20 repeats (a) to (c) with no review |
| Nothing written by opening or navigating | Δ19: snapshot before opening; then open the SDD, follow every end link (56), open and close every details element. Then compare the snapshot (sha256, size, mtime; none added or removed), check no download and the request log `[]`. Δ18 and Δ20 also compare snapshots or the request log |
| Draft controls and historical replay unchanged | Δ19: Download SDD gives the file's bytes. New SDD from this gives W-PRJ-Δ13's draft (its message; every item `Accepted by Aaron Damiano` with Reconsider), with no card or index; then Discard draft. W-PRJ-Δ7 and Δ10 now also require no `saved-cards`, `saved-card` or `relationship-index` in the views of earlier SDDs (UAT2-Q2). W-PRO1-Δ32 to Δ37 and W-PRJ-Δ13 are judged by their own scenes in the same run |

**Readings of the text (recorded).**
1. **"Does nothing else"** (an end link) is judged as: the focused element is the card, and the page address and the
   pane title are unchanged. In Δ18 and Δ19, no file changes and nothing is requested.
2. **"In view"** means the card's box meets the viewport after activation.
3. **`Containment`** is the page's word: CV-O4 names `{field}` a name only for a reference. It is admitted quoted or
   not. A reference's `{field}`, each end's name or key, the relation's label and the suffix's `{name}` must each be a
   quoted element.
4. **A review item's first line** is judged for every reference and containment item. In these scenes the relation
   each item shows is the saved one.

## V2. The run on `c00482d7`, which has no saved cards

The run is `judge-v/c00482d7/h-o3-uat2.*`. The page's sha256 was the same before and after (`judge-v/hashes.txt`).

- **W-PRJ-Δ17 to Δ21:** all five fail. Every failing clause is about the missing cards, index, ends or first lines:
  - Δ17: 30 clauses;
  - Δ18: 32 (no link to follow);
  - Δ19: 3 (no end link, no details element, no `Accepted by` cell);
  - Δ20: 34;
  - Δ21: 9.

  So the scenes fail on this page, as they should.
- **The parts the page already does pass.** These are:
  - the prompt equals `full/prompt.txt`;
  - the SDD equals `full/sdd.jsonld` except `at`;
  - read-only, with one prompt and one reply, and `Reply 6060198e · batch 1/1 · round 1`;
  - 52 items `Accepted by Aaron Damiano`;
  - opening, following and toggling write nothing, download nothing and request nothing;
  - Download SDD;
  - New SDD from this, with the reopened draft, then Discard;
  - Reject thing on t1: three items rejected and Department undecided;
  - the SDD's `open`, `things` and Department mapping.

  So the scenes' flow is sound on a real page.
- **W-PRJ-Δ7 and Δ10,** with the new absence check, pass.

## V3. Self-test of the checker

The scenes could not pass anywhere yet. So `judge-v/selftest/` checks the committed harness's Task V functions:
- **The mock.** `mock.mjs` is a page written from the contract's UAT-2 rows and CV-O4 only.
- **Correct forms pass.** The full SDD in both forms, and the Δ21 SDD (Organization open), pass `cv04Check`,
  Δ17's texts, and the links of Δ18 (a) to (d).
- **Every mutation is caught.** There are eleven:
  - a containment end resolved to Laptop;
  - a details element left open;
  - `, in the manager role`;
  - a wrong `Outgoing` count;
  - a button in a card;
  - the index after the review;
  - a word beside `No relationships mapped`;
  - a wrong `Accepted by` time in one copy of a row;
  - a review item missing its first line;
  - a link that focuses nothing;
  - a link that changes the address.
- **Result:** `SELFTEST OK` (`selftest.txt`).

## V4. A V-O clause for the saved view: not added

The text does not put the saved view in V-O's scope:
- **No session reaches it.** V-O1, V-O2 and V-O3 range over G2 sessions. G2's project sessions are never saved,
  because a save ends the draft, so no session reaches a saved SDD's view.
- **V-O1 has nothing to judge there.** Its property is about decisions and the acts that change them; the saved view
  holds no decision and offers no act.
- **CV-O4 names scenes only.** It gives W-PRJ-Δ17 to Δ21 as its scenes and names no V-O property.

Adding saves to G2 sessions would change G2, which is the spec's to change, not the judge's. So no clause is added. The
question is put to the registrar:

**V-Q1 (to the registrar).** Should V-O1 (and V-O3's grounding) extend to the saved view? G2's project sessions would
save at their end and open the SDD. The run would then judge purity and agreement on random SDDs:
- **purity:** opening, following every end link and toggling every details element writes nothing and requests
  nothing;
- **agreement:** `cv04Check` on the SDD saved.

Random SDDs would reach cases the fixture does not: two types with one `source.name`, unresolved ends at either side,
`sdd:NoRelation`, a contract containment with `attribute`, and self-references other than Manager. `cv04Check` is
already general, so the harness change would be small.
- *The judge's recommendation:* yes, as a V-O1 extension, once the builder's page passes the scenes.

# Task W: the full run on the UAT-2 page `15a1e422`

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the SDD orchestrator, also
Claude, an agent) ran the full set on the builder's UAT-2 page:
- **The page:** `pages/15a1e422/dist/index.html`, sha256 `15a1e422db4880ca5dd583dab1d1df51b97660d559941318b247bddb34ad52eb`,
  built from the builder's `ab9a038` on spec `14e0b3f`.
- **The harness:** prop-008 `40948cb` (Tasks U and V), on branch `p8-m8judge-w`.
- **Hashes:** the page's sha256 was the same before and after every run (`judge-w/hashes.txt`,
  `judge-w/regression-15a1e422/hashes.txt`).
- **Independence:** the page ran as a black box. One run of W-PRJ-Δ17 printed where elements sit in the rendered DOM,
  to locate the failure below; no page code, builder record or builder worktree was read.

An earlier start on `0fe4a80e` was stopped at the orchestrator's request, after three H-O3 scenes, before a style-only
change. Its output was discarded.

## W1. Results

- **H-O3, the first full run** (`judge-w/h-o/h-o3.*`): 20 of 25 pass. W-PRJ-Δ17 to Δ21 fail, all for one harness
  defect (W2). The strengthened W-PRJ-Δ7 and Δ10 pass.
- **H-O3, the full run with the corrected harness** (`judge-w/h-o/h-o3-corrected.*`): all 25 pass. The UAT-2 scenes were
  first rerun alone (`h-o3-uat2-corrected.*`, `h-o3-d19-corrected.*`) and pass.
- **H-O1, in full** (`judge-w/h-o/h-o1.*`): 110 of 110 pass, so the draft view, W-PRO1-Δ32 to Δ37 included, is
  unchanged.
- **V-O** (`judge-w/regression-15a1e422/`), the 14 recorded sets (m4 with its pins): 143 clauses, 3,163,450 checks,
  0 fails. This is exactly Task U's rerun on `c00482d7`: the same clause count, the same check count, no fail, so
  nothing in the draft moved.
  - Set 3104635: V-O1, V-O2 and V-O3 each 5/5.
  - Set 066f6a8: each 1/1.
  - The drop-confirm control: still caught (7 pass / 5 fail).
- **The self-test** (`judge-v/selftest/`, corrected as W2 says): `SELFTEST OK`, with the 11 mutations caught
  (`judge-w/selftest-w.txt`).

## W2. The failure and its classification

**What failed.** In the first run, W-PRJ-Δ17, Δ20 and Δ21 failed at "saved-cards and relationship-index inside the
read-only pane". `cv04Check` stops there, so nothing after it was judged. W-PRJ-Δ18 (d) and Δ19 found no link and no
details element to act on.

**Why.** The harness scoped the view to the element with `data-testid="read-only"`. On the page that element is the
pane header's lock badge (`🔒 read-only`). The UI contract gives it as a marker:
- its row "An SDD open" reads "`data-testid="read-only"`; buttons `Download SDD` and `New SDD from this`";
- W-PRJ-Δ3 reads it as a marker too.

The UAT-2 row "inside the main pane with `data-testid="read-only"`" names the pane that carries that marker. Task V's
harness read it as a container, which it is not. Task V's mock repeated the misreading, so the self-test could not
catch it.

**Classification: harness defect.**

**Correction** (`harness/h-o3.mjs`):
- `savedView` takes the `main` pane holding the marker;
- W-PRJ-Δ18 (d)'s and W-PRJ-Δ19's locators look in `main`;
- the self-test's mock now has the marker in the pane header, as the contract gives it.

No clause was weakened: the same placement is required, inside the pane, after the header, before the review.

| Failure | Classification | Evidence | Correction | Confirming result (on `15a1e422`) |
|---|---|---|---|---|
| W-PRJ-Δ17, Δ20, Δ21: the sections "not inside the read-only pane"; W-PRJ-Δ18 (d) and Δ19: no link found | **Harness defect.** `read-only` is the pane's marker (UI contract "An SDD open"), not a container | `judge-w/h-o/h-o3.*`; the DOM path of the badge and the sections from a probe run | W2 | the five scenes pass; full H-O3 25/25; self-test OK |
| V-O "acts as performed", 5 fails, control only | Expected (the control drops confirm acts) | `regression-15a1e422/control-drop-confirm-116cde0.*` | none | still caught: 7/5 |

No page defect was found, so no J-M8-n is filed. No new question for the registrar: V-Q1 (V-O1 over the saved view)
stands, and no clause for it was added.

# Task X: the V-S5 failure of GitHub release verification on prop-008 `71d05be`

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the SDD orchestrator, also
Claude, an agent) classified the one failure of release verification run 50486780312, job "verify", step "Properties
V-S1–V-S10":
- **The failure:** V-S5 n=225, 224 pass, 1 fail; `harness: mutated proposal is rejected`, seed
  `rc-71d05bec68df236e3e239b4a9f6d3bb32ccba29e/V-S5/48`, detail `validated`.
- **Branch and evidence:** the work was done on `p8-m8judge-x`. Evidence is in `m8/judge-x/`.
- **Independence:** the CLI ran only as a black box (`src/cli/sdd.mjs`). No builder record was read.

## X1. Reproduction and cause

**The failure reproduces.** `node harness/props/v-s.mjs --only V-S5 --g3 0 --seed rc-71d05be…` gave V-S5 124/125,
with the same case failing (`judge-x/vs5-71d05be-repro.*`).

**The case.** In case 48 the run edits the schema and reruns. Its `prompt` with `--budget 69000` then makes nine
batches, and the check under test answers `prompt-9-of-9.txt`.

**The mutation changed nothing.** V-S5 draws one of ten mutations; the one drawn here was `batch`, which always wrote
`"batch": "9/9"`. For the ninth of nine batches that is the prompt's own batch. So the "mutated" reply is byte-for-byte
G4's correct reply. `judge-x` recomputes it from the case's prompt and the case's assignment: `identical to the correct
reply: true`. The CLI was right to validate it.
- Of the ten mutations, only `batch` can leave a reply unchanged: each of the others adds, removes or replaces a value
  with one the correct reply never holds.
- Earlier seeds never paired `batch` with a ninth-of-nine prompt.

**The evidence** (`judge-x/case-48/`): the skeleton, the prompt and the paste from CI's case.
- `sdd check` on the paste as CI made it: exit 0, `validated`, no error.
- The same paste with `"batch": "1/9"`: exit 1, `rejected`, `E-CHK-BATCH`.

## X2. Classification and correction

**Classification: harness defect.** The mutation did not make the proposal invalid, so "must be rejected" was wrong.
No core defect: the core rejects a batch other than the prompt's, as shown above. No spec question.

**Correction** (`harness/props/v-s.mjs`): the `batch` mutation now writes `9/9`, or `1/9` when the prompt's own batch is
`9/9`. The draw is unchanged, so every other case of every seed runs as before.

| Failure | Classification | Evidence | Correction | Confirming result |
|---|---|---|---|---|
| V-S5 `harness: mutated proposal is rejected`, seed `rc-71d05be…/V-S5/48`: `validated` | **Harness defect.** The `batch` mutation wrote `9/9` to a reply for batch 9 of 9, its own batch, so the reply was the correct one | `judge-x/vs5-71d05be-repro.*`; `judge-x/case-48/` (the CLI: `9/9` validated, `1/9` E-CHK-BATCH) | X2 | V-S5 at full n (G1 and G3) on seed `rc-71d05be…`: n=225, 225 pass; the clause 424/0 (CI: 423/1); on 9c48972's seed `rc-9c48972…`: n=225, 225 pass; the clause 433/0 |

No J-M8-n is filed, and there is no question for the registrar.


# Task Y: the V-O1 failure of GitHub release verification on prop-008 `ff6126c`

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar, as relayed by the SDD orchestrator, also
Claude, an agent) classified the one failure of release verification run 50495045361 on page `15a1e422`:
- **The failure:** V-O1 299/300. Session 199 failed `rowThing` (RV-O4, S-Q2) 7 times.
- **What the clause saw:** the page put the row of `E-ACC-THING-ACT · ot:Person 0` on the block `Split from t1` in
  reply `0805f97f`; the harness wanted the `Split from t1` block in reply `2b641b28`.
- **Branch and evidence:** the work was done on `p8-m8judge-y`. Evidence is in `m8/judge-y/`. The page's sha256 was
  checked before and after every run (`judge-y/hashes.txt`, `judge-y/regression-15a1e422/hashes.txt`).
- **Independence:** the pages ran as black boxes. Three diagnostic replays printed the model and the page's blocks at
  each judged step; that print is removed.

## Y1. Reproduction

- **Recorded set.** Seed `rc-vo-ff6126ca7493341cb05ca1162c132e5ca4800962` is now recorded set `ff6126c` (session 199).
- **On `15a1e422` and on `c00482d7`** (`judge-y/<page>/s199-harness-ff6126c.*`): the same 7 `rowThing` failures. So the
  failure predates UAT-2.
- **On `3f83be46`** (before the card; no row of the save check): `rowThing` is not judged. That page fails only the
  card's clauses, which are new with UAT-1.

## Y2. What happens, and the classification

**The session.**
1. Reply `2b641b28` (first) and reply `0805f97f` (second) each name a `t1`, each the referent of `ot:Person 0`.
2. At step 5, Split… on `2b641b28`'s `t1` moves Code, Notes 2, Ports/Protocols and Purchase Date.
3. Reject thing on `2b641b28`'s `t1` rejects `ot:Person 0`. While it stands, the row reads F3's message (`… names
   ot:Person 0, the referent of a type this act rejects …`). The page puts it on the `2b641b28` split block, which the
   harness wants too.
4. `ot:Person 0` is then accepted on `0805f97f`.
5. At step 20, Split… on `0805f97f`'s `t1` moves Code (now shown with that reply).

**From step 20 on.** The row reads R-S39's general text: `A merge, split or confirmation of these decisions names
ot:Person 0 in a way R-S39 does not admit.` Code is rejected and moved by both splits. The page puts the row on the
`0805f97f` split's block.

**What the text requires.**
- R-S39, **Construction**: "for each type mapping accepted in this act, its referent thing is written keyed by the
  type's key", from the reply it was accepted on.
- R-S39: a reply's id is one thing only within its report.
- So, with `ot:Person 0` accepted on `0805f97f`, the key `ot:Person 0` names one thing: `0805f97f`'s `t1`.
- RV-O4 puts the row "on the block of the thing whose key it names": the authoritative block of the first standing act
  that names that thing. The only such act is the split in `0805f97f`. The page is right.

**What the harness did.** Task T (T3 (a)) took, for a type key, every reply's referent as "the thing". That is F3's
wording ("the thing H's reply gives as that type's referent") and is right for a type the act rejects. The harness
applied it whatever the type's decision. Once the type was accepted, the first act among every reply's referents was
the step-5 split of the other reply's `t1`.

**Classification: harness defect.** No page defect; no J-M8-n.

**Does S-Q2 decide which split block is meant?** Yes, here. Once the type is accepted, its key names one thing, and only
one of the two splits names it, so no order between the splits is needed. The order matters only for F3, where every
reply's referent is the thing. There, RV-O4's "in the order the save gives acts (merges in the order made, then splits,
then confirmations)" says "in the order made" of merges only. R-S39 applies splits "in `splits` order", which is the
order the page sends. The harness reads splits as ordered as made, as merges are, and every case so far agrees. See
Y-Q1.

## Y3. The correction

In `harness/props/v-o10.mjs`, `rowThing`, for a type key:
- **The type accepted in this session:** the thing is the referent of the reply it was accepted on. A known referent is
  not judged here.
- **Otherwise:** Task T's every-reply referent, as F3 states.
- **Counted:** `rowThingAcceptedType`.

No clause was loosened: every row judged before is judged against the same rule, now naming the thing R-S39 writes.

| Failure | Classification | Evidence | Correction | Confirming result |
|---|---|---|---|---|
| `rowThing` 7 fails in session 199: the row on the `0805f97f` `Split from t1` block, where the harness wanted `2b641b28`'s | **Harness defect.** With `ot:Person 0` accepted on `0805f97f`, its key names that reply's `t1` only (R-S39 Construction); the only act naming it is the `0805f97f` split. Present on `c00482d7` too, so it predates UAT-2; not judgeable on `3f83be46` | `judge-y/15a1e422/`, `judge-y/c00482d7/`, `judge-y/3f83be46/` (`s199-harness-ff6126c.*`) | Y3 | Session 199 on `15a1e422`: V-O1 1/1, 7 rows judged by the accepted-type rule (`judge-y/15a1e422/s199-corrected.*`). Regression on `15a1e422` below: no fail but the control. |

**Regression on `15a1e422`** (`judge-y/regression-15a1e422/`; the page's sha256 the same before and after each
of the 19 runs):
- **The 14 sets** (m4 with pins): 143 clauses, 3,163,450 checks, 0 fails, 43 sessions, none crashed. These are the
  same totals as Task W's on this page. `rowThing` passes 179/179 there, and judged 17 rows by the accepted-type rule
  (135afc1 7, m8-m-a 7, 4ab8a6e 1, m8-p-b 2).
- **3104635** V-O1 5/5 (1 row by the accepted-type rule). **066f6a8** V-O1 1/1 (2). **ff6126c** V-O1 1/1 (7).
- **The control** (`--control-drop-act confirm`, 116cde0) still fails V-O1, acts as performed 7 pass, 5 fail.

**Y-Q1 (to the registrar; a clarification, not blocking).** For F3, two standing splits can each name a referent of
the rejected type. Should RV-O4's "in the order the save gives acts (merges in the order made, then splits, then
confirmations)" read "splits in the order made" as well?
- A: yes, splits in the order made, as merges are. This is the harness's reading, and the page has agreed in every
  case seen.
- B: the order the page sends `splits` to C-S6 (R-S39's "`splits` order"), which CV-O3 does not fix.

No verdict depends on it so far.

# Task Z: UAT-3 scenes and harness

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar and product owner, as relayed by the SDD
orchestrator, also Claude, an agent) made the harness judge the UAT-3 merge clarity change, from the text alone:
- `spec/sdd-operator.md` as of prop-008 `6c720c9`: CV-O2 **The planned structure**, CV-O3 **A merge not ready to
  save**, RV-O1, V-O1 as revised 2026-12-19, the §13 preamble's five readings, and W-PRO8-Δ24 to Δ30 with the
  restated scenes;
- the UI contract's rows **UAT-3, merge clarity**;
- the registrar's direction of 2026-12-19 (`m8/registrar-direction-2026-12-19b.md`) and its eight acceptance checks;
- the spec addendum's UAT3-Q1 to Q5, read as their recommendations (B, B, B, A, A).

The branch is `p8-m8judge-z`, from prop-008 `6c720c9`. Evidence is in `m8/judge-z/`.

## Z1. The scenes

W-PRO8-Δ24 to Δ30 are in `harness/h-o1.mjs`, after the existing scenes, as the spec places them (Z-Q1). Each starts
from W-PRO8-Δ24's opening: `minimal-organization.json`, one batch equal to `minimal/prompt.txt`,
`minimal/proposal-things.txt` validated with no row, and the name typed. Every fixed text is compared exactly, with
the thing descriptions built from the reply file and the term list (`an organizational unit (Organization)`, `the cost
center an organization is charged to (Organization)`).

| Scene | What it judges | The direction's checks |
|---|---|---|
| Δ24 | Two figures before a merge: each the `<figure>` that is its block's first element, in view; the thing node a button with one line, label and class quoted; one field node each (Name; Cost Center), a button with `data-key`, status `undecided`, accessible name `{name}: {status}. Describes {thing}.`; one `aria-hidden` link per field node; the caption and the legend. Opening a review, the thing details and pressing a node record no act and write nothing (the export) | 1 |
| Δ25 | The dialog by its accessible name `Merge {thing} with`: the intro, one choice found by `data-thing`/`data-report`, labelled `{label} ({class})` and `Fields: Name`, no `In Reply` and no known line; the effect text only while the choice is selected; the no-accept text; the closed details with `This thing: t2 of Reply {h}` and `Choice 1: t1 of Reply {h}`; no `t1` or `t2` outside the details. Cancel and Escape: no act, figures unchanged | 3, 4 |
| Δ26 | After Merge: no t2 block; t1's figure reads `One planned thing:` and both lines, Name then Cost Center, both `undecided`; the note's parts in view and in order (status, not-ready text, preview note, Undo merge with its line, closed details); the note's text and the save check's row inside the details; answer 5 of the card holds the not-ready text and `Go to the merge`; focus on the new note; no `t1`, `t2`, `R-S39` or `E-ACC-*` in view; merging accepts nothing; the refused save's notice `Nothing was saved. {text}`, its link and its closed diagnostic details | 2, 3, 4 |
| Δ27 | Name accepted: its node `selected for saving by {name}`, and the text names only Cost Center. Both accepted: the caption `Structure selected for saving: …`, no not-ready text, no row, answer 5 `If saved now, …`. Cost Center rejected: Save SDD is refused with the notice, its link and its diagnostic details; every decision and act is kept; Go to the merge focuses the note. Cost Center accepted again: the save writes one thing, `th:at:Organization/Cost Center`, both mappings about it, `ot:Organization` open | 5, 6 |
| Δ28 (a) | Name accepted, Cost Center rejected, then Undo merge: two blocks again with their own statuses, decisions unchanged, focus on t1's thing node; exported as the merge's Clear decision with its name and time | 7 |
| Δ28 (b) | Undo merge with Your name empty: present, enabled, exported with the name `""` | 7 |
| Δ29 | Keyboard alone: Tab reaches the four nodes and both Merge with… once each in document order; their accessible names; Enter on a field node opens its review and focuses the item; Enter and Space on the review's summary close and open it; the dialog by Enter, the choice by Space, Escape, again, Merge by Enter; a field node by Shift+Tab, Accept by Tab and Enter, Undo merge by Tab and Enter; the export holds Merge, Accept, Clear | 8 |
| Δ30 (a) | Control: Reject thing on t1 after the merge (F3). E-ACC-THING-ACT keeps its own row and notice; no not-ready text anywhere | — |
| Δ30 (b) | Control: the merge made on an earlier reply whose items are then shown with a later one (W-PRO1-Δ21 (b)'s path). The text is absent; the note's status reads `Merge planned: these two proposed things will be one thing.` | — |
| Δ30 (c) | Control: E-ACC-UNCONFIRMED with no merge has no merge text | — |

## Z2. What moved: the harness adapted

The §13 preamble's five readings, applied to every scene that met them. No expected outcome changed except where the
spec restates it (W-PRO8-Δ2's dialog name and choice; the two replaced texts).
- **The note's text** (reading 2) is read from `merge-note-text`, inside `merge-details`: H-O1's `thingsView`,
  `replySections` and `blockView`; H-O3's `draftState`; V-O's observation, its pair of names and Go to the merge's
  focus check.
- **Undo merge is the note's Clear decision** (reading 3): H-O1 W-PRO1-Δ21 (b), W-PRO8-Δ14, Δ17, Δ18 (and the lists of
  controls Δ17 and Δ18 forbid); H-O3 W-PRJ-Δ16 (on this page; on page `96c1b02e` its old controls); V-O's known phase,
  its recovery and the controls allowed with Your name empty.
- **The dialog by description and choice by `data-thing`** (reading 4): H-O1's `mergeT2` and every scene that merges
  (G2, G2 (b) and (c), W-PRO8-Δ2, Δ14, Δ16 to Δ18, Δ23, W-PRO1-Δ21, Δ22, Δ29); H-O3's W-PRJ-Δ16; V-O's dialog pick,
  which now takes the chosen thing's reply from `data-report` or `data-known` (no longer guessed from a label).
- **Closed elements** (reading 1): scenes that read text in view open the review or details first (W-PRO1-Δ35's Go to
  type; `rowsOpened`); the card's effect lines are read from the whole item.
- **The two replaced texts** (reading 5): `kept-for-acts` (`Undo merge or Clear decision removes that act.`) and
  `thing-acts-note` (`The acts on this thing are …`).
- **V-O3:** UAT-3's fixed texts, each exact, names and classes quoted.
- **Error detail:** a scene's error now names the locator it waited for, and a merge that meets no contract dialog or
  choice stops with that reason instead of timing out later.

## Z3. V-O1: the new clauses

In `harness/props/v-o10.mjs`. The clauses are pure functions between markers (`zvCause`, `zvFigure`, `zvExplain`);
the session hands them its state. They are judged after every step and at every press of Save SDD.
- **`zStructure`.** Each block's figure: one field node per attribute item in the block, in CV-O2's order (the block's
  own thing's, then the thing merged away's, by the proposal currently shown, each in skeleton order); names
  (`{type}'s {name}` where two nodes share one); each status from the model's decision for the item; accessible names;
  links; `One planned thing:` and two lines exactly on a block that shows one merge; the caption `Structure selected
  for saving: …` exactly when the preview would save, every field node's item is selected (accepted in this session,
  or carried with no decision in this session) and there is a field node or the block's type item is selected.
- **`zExplain`.** The judge's own model of CV-O3's cause, written from its text: (a) the refusal is E-ACC-THING-ACT and
  the first merge R-S39 refuses, in the order made, is M (refused: a reference unresolved, a rejected type's referent,
  or two referents, CV-O3's own list); (b) a reference of M unresolved; (c) neither names a rejected type's referent;
  (d) each unresolved thing is the `about` of a not-accepted attribute item's reply proposal. Its fields: the thing
  whose block shows M's note first, each in skeleton order. When it holds: the exact text on M's note and on no other,
  the row inside M's details, every card's answer 5 holding the text with `Go to the merge`, and after a refused press
  the notice `Nothing was saved. {text}` with its link and closed diagnostic details. When it does not: the sentence is
  nowhere.
- **`zNever`.** Model-free: for a refusal that is not E-ACC-THING-ACT, or no refusal, the sentence is nowhere.
- **`zSelect`.** A new draw (its own fork, so earlier draws are unchanged): a structure node by click, Enter or Space
  records no act and changes nothing; a field node opens its review and focuses its item; the thing node opens and
  focuses its details (Z-Q2).
- **The UAT-3 pins.** V-O1 asks for sessions that merge, decide the merged things' items, Reject thing, Undo merge and
  save in states with and without the text. Random sessions rarely reach the U4 state. So four pinned scripted
  sessions (`UAT-3 (1)` to `(4)`) start from it and draw 16 steps among those acts, saving at 60% of steps.
- **Not judged (counted):** chains of merges, an ambiguous merge, a merge not modelled, a thing R-S39's view does not
  know, and field names where Z-Q3's two readings differ.

## Z4. Self-test

`judge-z/selftest/`, as Task V's: `mock.mjs` is a page written from the contract's UAT-3 rows and CV-O2/CV-O3's texts
only. `run.mjs` slices the Task Z helpers out of the committed `h-o1.mjs` and the V-O1 clauses out of `v-o10.mjs`.
- **The model alone:** the U4 state holds with Name then Cost Center; with Name accepted, Cost Center alone; F3, another
  code, items shown with a later reply, two referents and a refused split each do not hold; a chain is not judged;
  the five statuses; `{type}'s {name}`.
- **The mock passes** every check in the Δ24, Δ26 and Δ28 states, by H-O1's helpers and by the V-O1 clauses, with Tab,
  Enter and Space on the nodes and Undo merge.
- **Mutations caught: 10 of 10**, each by every check that applies:

| Mutation | Caught by |
|---|---|
| the explanation shown for another cause (F3, as Δ30 (a)) | H-O1 `zNotReadyIs`; V-O1 `zvCause` + `zvExplain` |
| a wrong field list (Cost Center and Name) | `zNoteIs`, `zNotReadyIs`; `zvExplain` |
| a field list missing Cost Center | `zNotReadyIs`; `zvExplain` |
| a status disagreeing with its item's decision | `zFigIs`; `zvFigure` |
| Undo merge that also clears Name's acceptance | `zFigIs` after Undo merge; `zvFigure` |
| a field node that is not keyboard-operable (a `div`) | `zFigIs`; the Tab sweep; `zvFigure` |
| `t1` in the primary text | the in-view identifier scan |
| the caption `selected for saving` with every field undecided | `zFigIs`; `zvFigure` |
| the save check's row in view, not in the merge's details | `zNoteIs`; `zvExplain` |
| Clear decision kept beside Undo merge | `zNoteIs` |

Result: `SELFTEST OK` (`selftest.txt`).

## Z5. The run on `15a1e422`, which has no UAT-3

The page `pages/15a1e422/dist/index.html` (sha256 `15a1e422db48…52eb`, Task W's UAT-2 page) has none of UAT-3. Its
sha256 was the same before and after every run (`judge-z/hashes.txt`). Logs are in `judge-z/15a1e422/`. On Task W's
harness this page passed H-O1 110 of 110 and H-O3 25 of 25 (Task W, W1).

**The new scenes** (`h-o1-new.*`): 9 of 10 fail, each at the first UAT-3 element it needs; the control Δ30 (c) passes,
as it should on a page with no merge text.

| Scene | Fails on |
|---|---|
| Δ24, Δ29 | the first field node: no `structure-field` in t1's block (the scene's error names the locator) |
| Δ25 | 14 clauses: no dialog of that name, no intro, no no-accept text, no choice by `data-thing`, no choice labels, no details, `Merge t2 with` and `t1` in the dialog, no effect text, no `structure` after Cancel or Escape |
| Δ26, Δ27, Δ28 (a), Δ28 (b), Δ30 (a), Δ30 (b) | the Merge dialog has no choice with `data-thing="t1"` and `data-report` |

**The adapted H-O1** (`h-o1-all.*`, the full set): 26 of 120 fail.
- The 9 new scenes above.
- 17 existing scenes, every one only through what UAT-3 moved or restated, at the first such element it meets:
  - the dialog by description and the choice by `data-thing` (14): W-PRO8-Δ2 (its restated dialog name), G2, G2 (b),
    G2 (c), W-PRO1-Δ21 (a) and (b), Δ22, Δ29 (a) and (b), W-PRO8-Δ14, Δ16, Δ17, Δ18, Δ23;
  - the restated `kept-for-acts` text (2): W-PRO8-Δ19 (a), Δ20 (a);
  - the restated `thing-acts-note` text (1): W-PRO1-Δ32 (1).
- The other 94 pass, as on Task W's harness: the adaptation broke nothing it did not mean to change.
- W-PRO8-Δ2 timed out in this run; it now stops at the missing dialog and says so (`h-o1-new.*`).

**The adapted H-O3** (`h-o3-all.*`): 24 of 25 pass. W-PRJ-Δ16 fails only at the moved note text: on the continued
draft, the merge note on t1's block has no `merge-note-text`. Its first part, on page `96c1b02e`, runs as before.

**V-O** (`v-o-pins.*`, the pinned sessions; `v-o-n6.*`, six random sessions):
- **Pins.** `zStructure` fails 504 of 504 (no figure on any block). `zExplain` fails 15 of 74: exactly the 15 states,
  in UAT-3 pins 1, 3 and 4, where the model finds (a)–(d) hold (fields Name and Cost Center, then one of them); the
  page shows the old text there. The other 59 pass. `zNever` passes 110 of 110. Every
  other V-O1, V-O2 and V-O3 clause passes on every pin, the four UAT-3 pins included.
- **Six random sessions** (seed `z-try`). `zStructure` fails 615 of 615, for the same reason; no other V-O1 clause
  fails (V-O1 0/6 sessions only through `zStructure`; V-O2 6/6; V-O3 6/6, as
  before). In 173 judged states the cause never held (101 had another refusal or none; 34 a refused split or
  confirmation; 22 failed (d), 8 (b), 6 (c)); 2 states with a chain of merges were not judged. So random sessions
  exercise the "not shown" side; the UAT-3 pins exercise the "shown" side.

## Z6. Questions (proceeding on the recommendation)

**Z-Q1. Where the new scenes live.** The brief says H-O3; the spec's scenes W-PRO8-Δ24 to Δ30 are single-file scenes
(W-PRO8-N's harness, H-O1).
- A: H-O1, as the spec places them.
- B: H-O3, in project mode.
- *Recommendation:* A. Done.

**Z-Q2. Where the thing node puts focus.** CV-O2: it "focuses the block's details". The contract: it focuses
`thing-details`'s `<summary>`.
- A: the summary (the contract's).
- B: the `<details>` element.
- C: either.
- *Recommendation:* A, as the element a keyboard user acts on. Until ruled the harness admits either (Δ29, `zSelect`).

**Z-Q3. `{type}'s {name}` in CV-O3's fields.** "Where two share a name": two of the fields to review, or two field
nodes of M's figure (CV-O2's rule)?
- A: two of the fields listed.
- B: two field nodes of the figure.
- *Recommendation:* A, the sentence's own list. V-O1 judges A, and where A and B differ it accepts either and counts
  the state (`zFieldNamesUnjudged`).

**Z-Q4. A carried proposal in (d).** (d) counts an item whose currently shown proposal "(the reply an Accept on it
takes)" names the thing. A carried item whose shown proposal is its carried record has no such reply.
- A: only reply proposals count.
- B: carried proposals count too.
- *Recommendation:* A. V-O1 judges A.

## Z7. Independence

Read: the spec, the UI contract, the direction, the fixtures, `tools/lib/things-spec.mjs` (already imported) and the
judge's own harness and records. The CLI (`src/cli/sdd.mjs`) ran as a black box, as the harness always has; the page
`15a1e422` ran only in Playwright's Chromium. No page code, builder record (`m8/builder*`, `m7/builder-fix.md`), `src/`,
`site/`, `aids/` or builder worktree was read.

# Task AA: UAT3-B1 (the merge's order), and the run on the builder's page

The judge (Claude, an agent, at the direction of Aaron Damiano, registrar and product owner, as relayed by the SDD
orchestrator, also Claude, an agent) brought the harness to the clarification **UAT3-B1, settled** (prop-008
`574d89b`, merged at `f26b612`). Branch `p8-m8judge-aa`, from `f26b612`. Evidence is in `m8/judge-aa/`.

## AA (part 1). The harness, brought to UAT3-B1

**What was read:** the addendum's section *UAT3-B1, settled (clarification)* (`m8/spec.md`); CV-O2 *The planned
structure*, **Order**; the merge status's and the dialog effect's `{fields}`; CV-O3's fields to review; V-O1's added
words; the UI contract's `structure-thing` and `structure-field` rows; W-PRO8-Δ27 as restated.

**The rule, as the judge models it.** A merge's thing order is the chosen thing's group, then the pressed thing's, each
thing once. A thing's group is the thing order of the latest earlier merge, not undone, that holds it; with none, the
thing alone. A block's thing order is that of the latest merge holding its thing. A field order lists, for each thing
in turn, the attribute items about it (the `about` of the proposal currently shown), in skeleton order. Nothing but the
merges made and not undone changes these orders.

**V-O (`harness/props/v-o10.mjs`).**
- New pure functions, inside the sliced block: `zvThingOrders` (each merge's thing order, from the merges in the
  order made), `zvBlockOrder` and `zvFieldOrder`. The session hands them `mergeThings`'s pair (the pressed block's
  thing, the chosen thing) for every merge in `M.made`, which drops an undone merge.
- **`zStructure`** now orders each block's field nodes by its thing order's field order, for every block whose thing
  the model knows (until now: the block's own thing first). On a block that shows a merge, the thing node's lines must
  be the thing order's things, in order, each worded `{label} ({class})` from the reply or the previous SDD and the
  term list; chains are judged (until now, only a block with one merge was, and only by its line count). The merge
  status is now judged too: `{fields}` the figure's names in that order, `{class}` the class label every thing of the
  order shares, else `thing`. Not judged (counted, `zOrderUnjudged`): a block whose items are not all about things of
  its order, a split block, and a merge the model cannot place.
- **`zExplain`:** CV-O3's fields to review now follow M's field order (until now: the thing whose block shows M first).
  Chains stay unjudged for the cause, as before: R-S39's handling of a chain is not modelled.
- **Chain pins:** two new pinned sessions, `UAT-3 chain (1)` and `(2)` (script `y`). After U4's merge, a later reply
  (`minimal/proposal-things-mappings-first.txt`, the same ids) is checked, and its t2 is merged with the earlier
  reply's t2, which the first merge took away (else its t1, else any choice). So the second merge's thing order comes
  through the first merge's group. Then 16 drawn steps, with merges on any block and any choice, Undo merge, decisions,
  Reject thing and saves.

**H-O1.** W-PRO8-Δ27 (2) and (4), as restated: the scene no longer looks for the merge on t1's block. It takes the one
block that shows the merge, whichever it is (Q-M8-2 is not judged), and requires its thing node to read t1's line then
t2's, its field nodes Name then Cost Center, and the status unchanged. (3) still requires t1's block, since its survivor
is undetermined again. Δ25, Δ26, Δ29 and Δ30 (a) already expected the merge's order (t2 pressed, t1 chosen), as the
clarification says; they are unchanged.

**Self-test** (`judge-z/selftest`, extended; output `judge-aa/selftest.txt`): `SELFTEST OK`.
- The order model: U4 gives t1, t2; the clarification's own chain (M1 joins a and s, M2 s and d, M3 names a) gives M3
  M2's order with d; undoing M1 recomputes M2 and M3 without it; a thing named twice is listed once; a known thing has no
  special place; a block's order; U4's field order; the fields to review with Name accepted.
- The mock now can show the merge on t2's block, as when t2 survives. With the merge's order it passes H-O1's
  `zFigIs` and the status, and V-O1's `zvFigure`.
- **The new mutation:** the order follows the block that shows the merge (t2's line and Cost Center first). It is
  caught by H-O1 (lines, fields, status) and by V-O1 (lines and field nodes). **Mutations caught: 11 of 11.**

**A shake-down on `15a1e422`** (no UAT-3; `judge-aa/15a1e422/v-o-pins.*`; the page's sha256 unchanged,
`hashes.txt`). Every pin, the two chain pins included, runs to its end with no crash and no failure outside the UAT-3
clauses: `zStructure` fails 613 of 613 (no figure); `zExplain` fails 28 of 120, each a state where the model finds
(a)–(d) hold and the page shows the old text; `zNever` passes 130 of 130. Each chain pin made both merges. This page's
dialog has no `data-thing`, so its second choice was drawn at random; on a UAT-3 page it is the earlier reply's t2.

**Part 2** (the run on the builder's page) follows below.

## AA (part 2). The run on the builder's page `1c5481e9`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. The page was judged as a black box. It was loaded only in Playwright's
Chromium; no builder file was read.*

**The page.** It is `C:/Users/aaron/sdd-wt/pages/1c5481e9/dist/index.html`, sha256
`1c5481e94c3da93dc5f559f9de03a7a416eb230cbba7ca62e9eaa7ce1e1ba9c0`. The hash was the same before and after every run
(`judge-aa/1c5481e9/hashes.txt`).

### AA2.0 The orchestrator's question: why the part-1 shake-down was not vacuous

My part-1 hand-back said zStructure "failed 0 of 613" on `15a1e422`. **That sentence was wrong; the harness was not.**
- The run's own summary (`judge-aa/15a1e422/v-o-pins.txt`) reads `0 pass, 613 fail`.
- Section AA (part 1) above says "fails 613 of 613 (no figure)".
- All 613 failure details read `no structure figure in the block`, counted in `v-o-pins.json`.

I inverted the numbers in the hand-back only.

**What part 1 did not change.** V-O's observation lists every shown thing block. A block with no `structure` element
is listed with `fig: false`, and `zvFigure` fails it (`no structure figure in the block`). The loop's
`if (!f) continue` skips only a block that is not shown: those are absent from the observation by design. Part 1 did
not change any of this; it is Task Z's code.

**Hardening added in AA.**
- A shown block that is missing from the observation now fails `zStructure` ("shown, but not observed"); it is never
  skipped.
- The self-test has a 12th mutation: "a draft thing block without its figure". It is caught by both H-O1
  (`no data-testid="structure" in the block`) and V-O1 (`no structure figure in the block`).
- Self-test: **12 of 12 mutations caught, `SELFTEST OK`** (`judge-aa/selftest.txt`).

### AA2.1 Results, first run (harness at part 1)

Evidence is in `judge-aa/1c5481e9/h-o/` and `judge-aa/1c5481e9/v-o/`. The JSON files are gzipped.

- **H-O1, full: 116 of 120 pass.** The 4 failures are the same as in GitHub's acceptance run on `5046335`:
  - G2 (c);
  - W-PRO8-Δ24;
  - W-PRO8-Δ28 (a);
  - W-PRO8-Δ29.

  Every other new or restated scene passes:
  - W-PRO8-Δ25, Δ26, Δ27, Δ28 (b), Δ30 (a)–(c);
  - W-PRO8-N, Δ2, Δ14, Δ16–Δ18, Δ23;
  - W-PRO1-Δ21, Δ22, Δ32.
- **H-O3, full: 25 of 25 pass**, W-PRJ-Δ16 included.
- **V-O: all 14 recorded sets, plus 3104635, 066f6a8 and ff6126c.** V-O2 passes in every set. The failures fall into
  the five kinds below, and nothing else failed. The UAT-3 pins and both chain pins pass V-O1, all 10 pins included;
  only V-O3 fails in the pins.
- **The drop-confirm control (116cde0) is still caught.** "acts as performed" fails 5 times, in the control only.

### AA2.2 Classification

| Failure | Where | Class | The spec's words, and why |
|---|---|---|---|
| The dialog's **Merge** cannot be clicked: the click times out with "element is outside of the viewport" | H-O1 G2 (c). V-O harness exceptions in m4 s60, 135afc1 s148, m8-m-a s197 and s237, b6cd6c4 s280, 620b72b s61 and s183, 704f416 s90 (8 sessions) | **Page defect J-M8-10** | See *J-M8-10* below. |
| The type card has 4 answers, and the scene wants "five answers in view" | H-O1 W-PRO8-Δ24 | **Harness defect** | See *Five answers* below. |
| After **Undo merge**, t1's caption reads `Structure selected for saving: …`, and the harness wanted `Planned structure: …` | H-O1 W-PRO8-Δ28 (a); the tail of Δ29 (t2) | **Harness defect** | See *The caption after Undo merge* below. |
| The Tab sequence repeats | H-O1 W-PRO8-Δ29 | **Harness defect** | The harness pressed Tab 160 times "to go through the page once". This short page has fewer tab stops than that, so focus wrapped around twice. The scene says "Tab reaches, in document order, …"; nothing on the page repeats. The trail now ends where focus returns to its first element. |
| V-O3 `{q} {q} ({q})` (the `merged-thing` line) | Every set | **Harness defect** | UI-CONTRACT, "The merge note's text": "`data-testid="merged-thing"` holding the thing merged away's id or key (quoted), its class as `{curie} ({label})`". The page's line is exactly that: the id, then the CURIE and the label, each quoted. Task Z's V-O3 additions missed this line. It is now admitted. |
| V-O3 `{q} {q} ({q}) Known from the previous SDD` (the `merged-thing` line of a known thing) | Most sets | **Text question Q-AA-1** | See *Q-AA-1* below. This line is not admitted, so these failures remain. |
| zStructure: a field node's accessible name "differs" when the thing's label holds line breaks, tabs or U+2029 | m4 s110 and s271, 116cde0, m8-m-a, 620b72b, 4ab8a6e, ff6126c | **Harness defect** | CV-O2: the accessible name is "exactly `{name}: {status}. Describes {thing}.`". The page writes the label as given. The harness compared that raw value with the thing line, which it reads with white space collapsed. It now collapses both. |
| zStructure: the caption reads `Planned structure: …` where V-O1 wants `Structure selected for saving: …` | m4 s110, m8-m-b s28, 3104635 s162, 4ab8a6e s61, 05d260d s247 | **Page defect J-M8-11** | See *J-M8-11* below. |

**J-M8-10. The Merge dialog does not fit a 1280 × 720 viewport and cannot be scrolled.**
- In G2 (c) the dialog offers 10 choices, each with its `choice-fields` line. The dialog is a static `div`
  1055 px tall, inside a `position: fixed` backdrop 720 px tall with `overflow: visible`.
- The dialog runs from −167 px to 887 px, and **Merge** sits at 801–838 px. Neither the top of the dialog (its name
  and intro) nor **Merge** can be brought into view: the page cannot scroll a fixed element. A mouse user cannot merge.
- Evidence: `evidence/j-m8-10-g2c-dialog-1280x720.png`, and the geometry above, read in the browser.
- The spec words: UI-CONTRACT "Merge with…" (the dialog's intro, its choices, `dialog-merge-effect` and its buttons);
  V-O1's draws of **Merge with…**; and UAT-3 check 3, "Before confirming, explain which two things will become one".
  A dialog whose top and confirming button are out of reach meets none of these.
- **Fix needed in the page.** The dialog, or its backdrop, must scroll within the viewport: for example a
  `max-height` of the viewport with `overflow: auto`.

**Five answers (W-PRO8-Δ24).** The scene says "t1's type card shows its five answers in view". CV-O2 defines the
five answers this way: "1. `Information classification` …; 2. `Describes` …; 3. **only for a contained type**,
`Relationship to {container}` …; 4. `Current decision` …; 5. …". UI-CONTRACT "The five answers" also says
"`relationship` (contained types only)". `ot:Organization` in the minimal fixture is not contained, so CV-O2 gives
four answers: classification, describes, decision and outcome. The page shows exactly those, all in view. "Five
answers" is CV-O2's name for the set, not a count. The scene now requires those four, in view.

**The caption after Undo merge (W-PRO8-Δ28 (a), Δ29).**
- In Δ28 (a), Name is accepted and Cost Center rejected. In Δ29, Cost Center is accepted and Name undecided. In both,
  the type is undecided and no merge is left.
- CV-O2's rule: "Its caption reads `Planned structure: …` until the decisions support saving it, and then
  `Structure selected for saving: nothing is written until {save}.` The decisions **support saving it** when a save
  preview is made and would save (CV-O3), every field node's item is selected for saving (accepted in this session,
  or carried with no decision in this session), and the figure has at least one field node or the block's type item
  is selected for saving."
- After the undo, the block holding the accepted field (t1 in Δ28 (a), t2 in Δ29) meets all three conditions:
  - its one field node is accepted;
  - it has a field node;
  - the preview would save, since no merge is left. An open type does not stop a save: W-PRO8-Δ27 (4) saves with
    `open` `["ot:Organization"]`.
- So the rule gives `Structure selected for saving: nothing is written until Save SDD.` on that block, and
  `Planned structure: …` on the other block (Δ28 (a): t2, rejected; Δ29: t1, undecided).
- The scenes themselves state no caption after the undo. My harness assumed `Planned`. The page is right.
- (The orchestrator's note describes Δ28 (a) as "Name and Cost Center accepted"; in the scene Cost Center is
  rejected. The rule gives the same caption for t1 either way.)

**J-M8-11. A block whose field nodes are all `carried from the previous SDD, reconsidered` gets `Planned structure`
when the save would succeed.**
- In every one of these failures, every field node of the block reads `carried from the previous SDD, reconsidered`.
  The node statuses agree with V-O1, the page's preview would save (no row of the save check), and the block shows
  `Planned structure: …`. Evidence: `evidence/j-m8-11-caption-s110.txt` and `…-s162.txt`.
- CV-O2 counts such an item as selected for saving:
  - the caption rule's "carried with no decision in this session";
  - the status `carried from the previous SDD, reconsidered`, defined as "reconsidered with no decision in this
    session";
  - Reconsider's own text: "`Reconsidering. The acceptance by {name} from the previous SDD is what will be saved
    unless you decide again.`"
- So the caption should read `Structure selected for saving: …`.
- If the spec author meant "carried" in the caption rule to exclude reconsidered items, this becomes a harness defect
  instead. I read the spec as written.

**Q-AA-1 (text question). The `merged-thing` line of a known thing.**
- UI-CONTRACT gives `merged-thing` "the thing merged away's id or key (quoted), its class as `{curie} ({label})` and
  its region `aria-label="From the LLM's reply"`".
- A known thing has no reply region. On it the page writes `{key} {curie} ({label}) Known from the previous SDD` as
  one line: the fixed text is unquoted inside the same element, not a `thing-known` element.
- The contract does not say what a known thing's `merged-thing` holds. **Recommendation:** the contract names it as
  the key and class line, then `thing-known` (`Known from the previous SDD`) as its own element, as on a known
  thing's block. That would need a one-element change in the page, and the harness would admit it.
- Until it is ruled, V-O3 keeps failing on these lines. This is the only V-O3 failure left.

### AA2.3 The harness corrections, and the run with them

**H-O1 corrections** (`harness/h-o1.mjs`):
- Δ24: the card's answers are exactly those CV-O2 gives this type, all in view.
- Δ28 (a) and Δ29: the caption after the undo follows CV-O2's rule.
- Δ29: the Tab trail ends at the wrap.

**V-O corrections** (`harness/props/v-o10.mjs`):
- V-O3 admits `merged-thing`'s line.
- zvFigure compares the accessible name with white space collapsed.
- A shown block that is missing from the observation fails.

**Self-test:** 12 of 12 mutations caught.

The full rerun with the corrected harness is in `judge-aa/1c5481e9/corrected/` (results below). The UAT-3 scenes alone,
before it, are in `h-o/h-o1-corrected-uat3.*`: 11 of 12 pass, and G2 (c) fails on J-M8-10.

**The corrected run** (`corrected/`; per set: `corrected/summary.txt`):
- **H-O1, full: 119 of 120 pass.** Only G2 (c) fails: J-M8-10.
- **V-O: the 14 sets, plus 3104635, 066f6a8 and ff6126c.**
  - 3,341,766 checks in all, pins included.
  - V-O2 passes in every set. m8-o-a and ff6126c pass in full.
  - Exactly three failures remain:
    - V-O1 harness exception, 8 sessions: each is the Merge click of **J-M8-10**.
    - V-O1 zStructure, 22 checks in 5 sessions: each is the caption of **J-M8-11**. I confirmed the cause in browser
      dumps of m4 s110, m8-m-b s28 and 3104635 s162. The other two sessions fail only on the caption.
    - V-O3, 483 checks: each is the known-thing `merged-thing` line of **Q-AA-1**.
  - No accessible-name failure and no other clause fails.
  - The UAT-3 pins and both chain pins pass V-O1.
- **The drop-confirm control (116cde0): still caught.** "acts as performed" fails 5 times; its other failures are
  Q-AA-1's V-O3 lines.
- **Self-test:** `SELFTEST OK`, with 12 of 12 mutations caught.
- **The page's hash** was the same after every run.

### AA2.4 For the builder (through the orchestrator)

- **J-M8-10:** make the Merge dialog fit the viewport and scroll.
- **J-M8-11:** count a reconsidered carried item with no decision in this session as selected for saving in the
  caption.
- **Q-AA-1:** await the spec author's ruling.

Neither defect touches the merge's order, the status, the not-ready text or Undo merge: all of UAT-3's own scenes
pass.

# Task AB: CI 5046335's release verification, rerun with the corrected harness

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-ab`, from prop-008 `e991c40`. The page was judged as a black
box; no builder file was read.*

**What was asked.** GitHub release verification on `5046335` ran V-O on page `1c5481e9` with my part-1 harness: seed
`rc-vo-50463355c4be6643e4e26f3a6f05d3cecde9904c`, `--n 300 --jobs 3`. V-O1 had 207 sessions pass, 87 violated and
6 incomplete.

One failing clause was not in my part-2 list: `V-O1 (J-M6-6 C; CV-O2, RV-O1): a known survivor shown in another reply
has the merged-from note and Go to the merge, and no act, confirmation or merge note of its own`, 3 failures. The task:
rerun the seed with my corrected harness (AA part 2, as merged in `e991c40`), classify every failure, settle whether
UAT-3 broke the J-M6-6 C clause, and pin the sessions.

**Evidence:** `judge-ab/1c5481e9/`. The page's sha256 was `1c5481e9…` before and after (`hashes.txt`).

## AB1. The J-M6-6 C failure: CI session 40

**What the page shows.**
- All three failures are session 40, at known steps 10, 11 and 12.
- Two merges hold the known thing `th:at:object-type-attribute~1vendor-0~1code-1` (here *code-1*):
  - **M1**, made in the earlier reply's section: code-1 and code-1#2, both known. Its note is on code-1's block and
    is neutral: "the key they will be saved as is not yet determined".
  - **M2**, made in the later reply's section: **Merge with…** pressed on that reply's `t1`, with code-1 chosen. The
    note `t1 and th:…code-1 are to be merged; …` is on `t1`'s block.
- In the later section, the reply says `at:Vendor 0/Status` is about code-1. The page shows Status under `t1`'s block,
  the block that shows M2. That block also carries M1's pointer:
  `th:…code-1#2 of Reply {h} is merged into t1; the merge is on its block in Reply {h}.` with `Go to the merge`.
- The later section has no block for code-1 by its key.
- State dumps: `s40-state-1c5481e9.txt`.

**What the harness wanted.** The clause's last check reads: "a reply other than the merge's that names the known thing
… and whose section shows items it says about it: that section shows the known block by its key". It applies M1's
rule to the later section. That is CV-O2: "Every other section that shows a block for that known thing (a reply that
names it) shows there that reply's items about it and says `{id} of Reply {h} is merged into {thing}; …`".

**Why the harness cannot judge it.** M2 was made in that same section and holds code-1. CV-O2's removal clause for M2
then applies there: "In the sections that hold the survivor, the block of the thing merged away is removed, its items
shown under the survivor's block". It applies whichever of the two survives: M2's note is neutral, and its block is
`t1`'s, where **Merge with…** was pressed.

CV-O2 says "These rules are per merge". Here two per-merge rules meet in one section, with one thing in both merges:
this is a chain across sections. The text leaves exactly this open: "in a chain of merges a note names a key only while
every merge of the chain is determined …" (K-Q2), and "Q-M8-2 now also asks where a chain's notes are shown and what
its pointer names". The page's choice is one coherent reading:
- the chain's items go on the block that shows M2;
- M1's pointer names `t1`.

No decided rule forbids it.

**Did UAT-3 break it? No.**
- Session 40 of the same seed on the pre-UAT-3 page `15a1e422` draws the same acts and the same two merges. It fails
  the same clause in the same three places (6 pass, 3 fail); state in `s40-state-15a1e422.txt`.
- The merged-from note and `Go to the merge` are in view on `t1`'s block on both pages: they did not move into a
  closed details.
- No merge note appears on a known survivor's block in another reply.
- The new layout did not upset the harness's reading.
- This is a case that earlier seeds never drew.

**Classification: harness defect.** The check judged a chain that Q-M8-2 / K-Q2 leave open. It now sets aside a
section where a merge made in that section also holds the known thing, and counts it (`chainAcrossSections`).

**A second reading in the same session: harness defect.** Back in M1's section, code-1's block shows the merge with
three thing lines. That is UAT3-B1's chain order: M2's order is the chosen thing's group (M1's two) and then `t1`.
CV-O2: "A block's **thing order** is that of the latest merge, made and not undone, whose thing order holds the
block's thing". So the page is right. The harness could not model this session's merges, and where it has no order it
wanted exactly two lines. It now asks only for at least two, counted under `zOrderUnjudged`.

**Pinned:** `--recorded 5046335` (session 40). With the AB harness, V-O1 passes in session 40 (`rec-5046335.*`). The
only remaining failure is the known-thing line, which the builder is fixing (below).

**No new page defect, so no J-M8-n.**

## AB2. The seed rerun (n = 300) and every failure classified

**The rerun.** Seed `rc-vo-50463355c4be6643e4e26f3a6f05d3cecde9904c`, `--n 300 --jobs 3`, page `1c5481e9`, with the
corrected harness as merged in `e991c40`. Files: `v-o-300.txt`, `v-o-300.json.gz`, and `v-o-300-kinds.txt` (every
failure, grouped).

**Results.**
- **V-O1: 270 of 300 pass; V-O2: 300 of 300; V-O3: 262 of 300.** No session is incomplete.
- **Pins:** V-O1 10 of 11 and V-O3 10 of 11. The UAT-3 pins and both chain pins pass.

**Every failure, by kind.**

| Kind | Count | Class |
|---|---|---|
| V-O1 harness exception: the dialog's **Merge** cannot be clicked ("element is outside of the viewport") | 18 sessions, plus pin m4 s60 | **Page defect J-M8-10** (AA2.2), being fixed |
| V-O1 zStructure caption: `Planned structure: …` where V-O1 wants `Structure selected for saving: …` | 11 sessions (12, 58, 61, 66, 73, 116, 132, 157, 182, 253, 260), 40 checks | **Page defect J-M8-11** (AA2.2), being fixed. Browser dumps of all 11 (`caption-states-j-m8-11.txt`) show the same cause each time. Every field node is selected for saving, at least one reads `carried from the previous SDD, reconsidered`, and the preview would save (no row). Split blocks (`Split from …`) and known blocks are included. CV-O2: "every field node's item is selected for saving (accepted in this session, or carried with no decision in this session)". |
| V-O1 J-M6-6 C | Session 40, 3 checks | **Harness defect** (AB1). The case is a chain across sections, left open by Q-M8-2 and K-Q2. |
| V-O1 zStructure: 3 thing lines where the harness wanted 2 | Session 40, 4 checks | **Harness defect** (AB1). UAT3-B1's chain order is right. |
| V-O3 `{q} {q} ({q}) Known from the previous SDD` | 38 sessions, 783 checks, plus 57 in the pins | The known thing's `merged-thing` line. **The builder is fixing it** on the orchestrator's reading of Q-AA-1: the line's text is exactly the thing line, and `thing-known` is a separate element. |

**Against CI.** The 87 sessions CI counted as violated had three causes:
- the accessible-name and `merged-thing` failures, which AA corrected;
- J-M8-10;
- J-M8-11.

What remains is listed above, and nothing else fails.

**The corrected session 40** (`--recorded 5046335`, AB harness): V-O1 1 of 1 passes.

## AB3. Harness changes in AB

All in `harness/props/v-o10.mjs`:
- the J-M6-6 C "known block by its key" check sets aside chains across sections;
- `zvFigure` accepts `nLines: null`, meaning "at least two lines", used when no thing order is modelled;
- the recorded set `5046335`.

Self-test: `SELFTEST OK`, with 12 of 12 mutations caught (`judge-ab/selftest.txt`).

# Task AC: the final judge run on page `d0658d5b`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-ac`, from prop-008 `2ed987e`; the harness is the AB harness,
unchanged. The page was judged as a black box: it was loaded only in Playwright's Chromium, and no builder file was
read.*

**The page.** `C:/Users/aaron/sdd-wt/pages/d0658d5b/dist/index.html`, sha256
`d0658d5b38bf323e02d118fcf0c341ef5c341b9adec37745d9ccae3efc130863`. The hash was the same before and after every run
(`judge-ac/d0658d5b/hashes.txt`).

## AC1. Results

All evidence is in `judge-ac/d0658d5b/`; the JSON files are gzipped.

- **H-O1, full: 120 of 120 pass.** This includes:
  - W-PRO8-Δ24 to Δ30;
  - the restated W-PRO8-N, Δ2, Δ14, Δ16–Δ18 and Δ23;
  - W-PRO1-Δ21, Δ22 and Δ32;
  - G2 (c).
- **H-O3, full: 25 of 25 pass**, W-PRJ-Δ16 included.
- **V-O on all 14 recorded sets, plus 3104635, 066f6a8, ff6126c and 5046335 (session 40), and every pin (m4's):**
  - 3,629,503 checks.
  - **V-O1 and V-O2 pass in every set and every pin**: no crash, and no caption, J-M6-6 C or accessible-name failure.
    The UAT-3 pins and both chain pins pass.
  - **V-O3 fails 573 checks, and 57 more in the pins.** Every one is the same text, the known thing's `merged-thing`
    line (J-M8-12, below).
- **CI 5046335's J-M8-10 and J-M8-11 sessions,** rerun on this page (19 with the Merge click, 11 with the caption):
  V-O1 passes 30 of 30, and V-O2 passes 30 of 30. V-O3 fails only on J-M8-12's line.
- **The drop-confirm control (116cde0): still caught.** "acts as performed" fails 5 times; its other failures are
  J-M8-12's line, 6 times.

## AC2. The three items

- **J-M8-10: fixed.** In G2 (c), the dialog has `overflow-y: auto` and a `max-height` of the viewport less 32 px. I
  checked it at 1280×720, 1024×600, 800×500, 640×400 and 390×640. At every size, the dialog's intro and **Merge** can
  be scrolled into view, each is the topmost element at its centre, and Playwright's trial click on **Merge**
  succeeds. At 640×400 the dialog scrolls (452 px of content in 366 px). Evidence:
  `evidence/j-m8-10-dialog-viewports.txt`. No Merge click timed out in any V-O session.
- **J-M8-11: fixed.** Every session that showed it before now passes V-O1:
  - from the recorded sets: m4 s110, m8-m-b s28, 3104635 s162, 4ab8a6e s61, 05d260d s247;
  - from CI 5046335: s12, 58, 61, 66, 73, 116, 132, 157, 182, 253 and 260.
- **Q-AA-1, on the orchestrator's reading (the known thing's line in the thing node): fixed.** On a known block, the
  `structure-thing-line` is exactly `{label} ({class})`, each part quoted, and `thing-known` (`Known from the previous
  SDD`) is its own element inside the thing node. V-O1's thing-line check passes. Evidence:
  `evidence/q-aa-1-thing-node-and-merged-thing-5274a24.txt`, first and third entries.
- **The `merged-thing` line of a known thing: not fixed.** This is the line my Q-AA-1 was about (AA2.2); see J-M8-12.

## AC3. The remaining failure: page defect J-M8-12

**J-M8-12. In the merge's details, a known thing merged away reads `{key} {curie} ({label}) Known from the previous
SDD` as one line.**
- UI-CONTRACT, "The merge note's text": inside `merge-details`, "`data-testid="merged-thing"` holding the thing merged
  away's id or key (quoted), its class as `{curie} ({label})` and its region `aria-label="From the LLM's reply"`".
- The contract gives that line no other text. `Known from the previous SDD` is the fixed text of the element
  `thing-known`.
- On this page the text is unquoted inside the same `<p class="detail">`. It is neither absent nor its own
  `thing-known` element, so V-O3 reads `{q} {q} ({q}) Known from the previous SDD`, which no text admits.
- The orchestrator's reading of Q-AA-1 makes `thing-known` a separate element. The thing node now follows that reading;
  this line does not.

**Reproduction (behaviour; W-PRO8-Δ18's opening):**
1. Open `minimal/sdd-things.jsonld` as the previous SDD, then `minimal-organization-v2.json`.
2. Type "Aaron Damiano"; press **Reconsider** on `ot:Organization`, then **Build prompt**.
3. Paste `minimal/proposal-org-cc-known.txt` and press **Check reply**.
4. Press **Merge with…** on the known block `th:at:Organization/Cost Center`, choose `ot:Organization`, and press
   **Merge**.
5. Open `ot:Organization`'s merge details. `merged-thing` reads, in one element:
   `th:at:Organization/Cost Center cco:ont00001180 (Organization) Known from the previous SDD`.
   (`evidence/j-m8-12-merged-thing-w-pro8-d18.txt`)

**Fix needed in the page.** Either wrap that text as `<span data-testid="thing-known">Known from the previous
SDD</span>`, as in the thing node, or leave it out.

Nothing else fails. No harness defect and no text question remain.

# Task AD: CI 2ed987e's new V-O3 failure

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-ad`, from prop-008 `d710758`. The page was judged as a black
box: it was loaded only in Playwright's Chromium, and no builder file was read.*

**The run.** GitHub release verification on prop-008 `2ed987e`, page `d0658d5b`, seed
`rc-vo-2ed987edc8f9e7fd80c2385a4d191cc79dd987fa`, n = 300. V-O1 300/300, V-O2 300/300, V-O3 238/300. The pins: V-O3
10/11. The judge's grouping of the result file is `judge-ad/d0658d5b/evidence/ci-2ed987e-breakdown.txt`. The page's
hash was the same before and after every run here (`judge-ad/d0658d5b/hashes.txt`).

## AD1. Clause (2): where it fails

"A quoted text is a substring of the reliance set" fails 394 checks in four sessions: 98 (16), 126 (160), 227 (2) and
237 (216). The recorded set `2ed987e` reruns them on the page and fails the same 394 checks (`judge-ad/d0658d5b/2ed987e.txt`).

Every failure is in `merge-status`:
- In each of those states, two field nodes of the merge's figure share a source name, for example two types that both
  have `URL`.
- Each field node reads `{type}'s {name}`. It quotes the two names apart:
  `<span data-quoted>Vendor 0</span>'s <span data-quoted>URL</span>`.
- The merge status, in the same state, quotes the composed name whole: `Merge planned: <span data-quoted>Vendor 0's
  URL</span>, … will describe the same thing.`
- No artifact holds `Vendor 0's URL`, so the reliance-set check fails.
- Evidence: `evidence/j-m8-13-merge-status.txt`. It was captured by a temporary debug copy of the harness, deleted
  afterwards.

## AD2. Page defect J-M8-13

**J-M8-13. The merge status quotes a field's `{type}'s {name}` as one quoted element, not as two quoted names.**

The spec and contract words:
- CV-O2, field node: "Where two field nodes of one figure share a source name, each reads `{type}'s {name}`, `{type}`
  its owning type's source name."
- CV-O2, merge status: "`{fields}` the source names of the figure's field nodes in its order".
- CV-O3, fields to review: "named by their source names (`{type}'s {name}` where two share a name)".
- `m8/spec.md`, *Fixed texts (exact)*: `{type}'s {name}` is listed as a fixed text. So `'s ` is the tool's text, and
  `{type}` and `{name}` are its slots.
- RV-O1 (2026-12-18): "a slot that quotes an artifact's value (… a name …) holds it as the artifact gives it. A text
  that matches none is a defect of the page, not a variant to allow."
- PR-O4(b): "Text copied from an artifact (… source names …) is always rendered inside a quoted element …; the clause
  binds the text the tool composes."
- UI-CONTRACT, the merge's place: `merge-status` "(names and class quoted)". The field node row:
  `structure-field-name` "(the source name, or `{type}'s {name}`, quoted)".
- Precedent: the S-Q1 follow-up. A pair (a CURIE and its label) is two quoted elements, never one quoted element
  "which no artifact holds".

So each slot is quoted and holds a source name as the schema gives it, and `'s ` stays unquoted. The page already does
this in the field node.

**This is not a harness defect.** Adding the composed `{type}'s {name}` to the reliance set would admit a quoted element
holding text that no artifact gives.

The contract's field-node phrase "(… `{type}'s {name}`, quoted)" can be read as quoting the whole. RV-O1 settles it, but
the spec author may want to make that phrase say "each name quoted".

**Reproduction (behaviour):**
1. Open a schema in which two object types each have an attribute with the same source name. For example, types `A`
   and `B` each have `Version`.
2. Paste a valid reply that proposes one thing about `A`'s fields and another about `B`'s fields, and check it.
3. Type a name. Press **Merge with…** on one of the two things, choose the other, and press **Merge**.
4. Read the result:
   - The field nodes read `"A"'s "Version"` and `"B"'s "Version"`, each as two quoted elements.
   - The merge status reads `Merge planned: "A's Version", … and "B's Version" will describe the same thing.` (or `…
     the same {class}.`), with each composed name in one quoted element.
   - Expected: `Merge planned: "A"'s "Version", … and "B"'s "Version" …`, quoted as the field nodes are.

The exact reproducer is `--recorded 2ed987e`. Session 126 shows it at step 1: paste a valid reply, type a name, then
Merge with….

**Fix needed in the page.** In the merge status, render `{type}'s {name}` as the field node does. The same rule holds
wherever the page names fields this way: CV-O3's `merge-not-ready` (and its copies in `outcome-text` and
`save-refusal`) and `dialog-merge-effect`. These sessions met it only in the merge status.

## AD3. Why AC did not meet it

AC ran no fresh draw. It ran the recorded sets: 82 sessions in 20 runs (the drop-confirm control among them), each session chosen for an
earlier failure, plus the 11
pins.

To meet J-M8-13, a session must make a merge between two things whose fields include two of the same source name from
different types. Merge with… is drawn at 3% of steps, and R-S39 refuses most merges of two type referents. Four of CI's
300 fresh sessions drew that state; none of AC's 82 did.

## AD4. The failing pin is J-M8-12 only

Pin Q-M7-2 A (CI session 100 of rc-vo-5274a24) passes V-O1 and V-O2. It fails 57 V-O3 checks. Every one is "an
unquoted text is fixed UI text or RV-O1 vocabulary" on `{q} {q} ({q}) Known from the previous SDD`, which is J-M8-12, as
in AC.

All 1,236 clause-(1) checks in the run are that same text, in 60 sessions.

The 62 sessions that fail V-O3 are these 60 J-M8-12 sessions together with the 4 J-M8-13 sessions; sessions 227 and 237
have both defects. Nothing else fails.

## AD5. Harness change

The only change is the recorded set `'2ed987e': { seed: 'rc-vo-2ed987edc8f9e7fd80c2385a4d191cc79dd987fa', sessions:
[98, 126, 227, 237] }`, kept as a regression pin for J-M8-13. With no harness defect, the self-test needs no new
mutation. It reports `SELFTEST OK`, 12 of 12 (`judge-ad/d0658d5b/selftest.txt`).

The recorded set's run gives V-O1 4/4 and V-O2 4/4. It fails V-O3 4/4: 394 checks of J-M8-13, plus 33 of J-M8-12 in
sessions 227 and 237.

# Task AE: the final judge run on page `5cafaf3f`, and CI 1f1e129's three V-O1 sessions

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-ae`, from prop-008 `1f1e129`. The pages were judged as black
boxes: they were loaded only in Playwright's Chromium, and no builder file was read. Temporary debug copies of the
harness printed what is quoted below; they are deleted.*

**The page.** `C:/Users/aaron/sdd-wt/pages/5cafaf3f/dist/index.html`, sha256
`5cafaf3f301e69ac305afab1eb29318a56752dca647b16af9c44bf8ca52ae5df`. Its hash, and the hashes of `d0658d5b` and
`15a1e422`, were the same before and after every run (`judge-ae/hashes.txt`). Evidence is in `judge-ae/5cafaf3f/`
(JSON gzipped) and `judge-ae/regression-<page>/`.

## AE1. Results

- **H-O1, in full: 120 of 120 pass. H-O3, in full: 25 of 25 pass.**
- **V-O on the 14 recorded sets, plus 3104635, 066f6a8, ff6126c, 5046335 and 2ed987e, and every pin: everything
  passes.** V-O1, V-O2 and V-O3 pass in every set. The pins pass 11 of 11: ten run as pins, and Q-M7-1 A within m4's
  set.
- **A fresh draw, seed `judge-ae-5cafaf3f`, n = 120:** V-O1, V-O2 and V-O3 pass 120 of 120, with no crash. That is
  4,793,233 checks, with no unknown text and no quoted text missing.
- **CI 5046335's 30 J-M8-10 and J-M8-11 sessions:** 30 of 30 pass on every property.
- **The drop-confirm control (116cde0): still caught.** "acts as performed" fails 5 checks. Nothing else fails.
- **In all, 12.15 million checks**, counting the sets, the pins, the fresh draw, the 30 sessions and the final
  1f1e129 set. The one failure is J-M8-14 (AE3).

## AE2. The items

- **J-M8-12: fixed.**
  - The pin Q-M7-2 A passes V-O3.
  - In W-PRO8-Δ18, the known `merged-thing` line now reads `{key} {curie} ({label})`, each part quoted, with no
    unquoted text (`evidence/j-m8-12-merged-thing-w-pro8-d18.txt`).
- **J-M8-13: fixed.**
  - The 2ed987e sessions (98, 126, 227 and 237) pass V-O3 4 of 4.
  - Session 126's merge status now reads `<span data-quoted>Vendor 0</span>'s <span data-quoted>URL</span>, …`, as
    the field node does (`evidence/q-aa-1-and-j-m8-13-probes.txt`).
- **J-M8-10: stays fixed.**
  - The G2 (c) dialog scrolls (`overflow-y: auto`, `max-height` of the viewport less 32 px).
  - At 1280×720, 1024×600, 800×500, 640×400 and 390×640, its intro and **Merge** each come into view and are the
    topmost element at their centre. Playwright's trial click on **Merge** succeeds at every size.
  - Evidence: `evidence/j-m8-10-dialog-viewports.txt`.
- **J-M8-11: stays fixed.** Its sessions pass: m4 s110, m8-m-b s28, 3104635 s162, 4ab8a6e s61, 05d260d s247, and the
  11 from CI 5046335.
- **Q-AA-1: stays fixed.**
  - A known block's `structure-thing-line` is exactly `{label} ({class})`.
  - `thing-known` is its own element.
  - V-O1's thing-line check passes (`evidence/q-aa-1-and-j-m8-13-probes.txt`).

## AE3. CI 1f1e129: V-O1 297/300, sessions 56, 170 and 268

The orchestrator's record: GitHub release verification on prop-008 `1f1e129`, page `5cafaf3f`, seed
`rc-vo-1f1e129cc96f3d913b75ebc0eae485ed2530b1be` (prop-008 `da2c832`, `m8/ci-1f1e129/`). The sessions are now recorded
set `1f1e129`.

**On all three pages.** Rerun on `5cafaf3f`, `d0658d5b` and `15a1e422`, each session fails the same V-O1 clauses with
the same counts:
- `d0658d5b` adds only J-M8-12's text.
- `15a1e422` adds only the UAT-3 figure clauses, since that page has no figure.

None of the three comes from J-M8-12's fix, J-M8-13's fix or UAT-3.

### Session 56: harness defect (fixed)

**What failed.** One check, `rowThing` (RV-O4, S-Q2), on the observation taken right after **Accept all**:
- The row `E-ACC-THING-ACT · ot:Server 1` is on reply `a18c8b95`'s block `Split from t2`.
- The harness wanted the block of the merge of t2 and t1 in reply `33c1c48d`.

**Why** (`evidence/s56-row-thing.txt`):
- `act()` observes the page before the model records the decisions the act made.
- **Accept all** had just accepted `ot:Server 1` on `a18c8b95`. The page shows `Accepted by …`, but the model still
  held the type undecided.
- So the harness used F3's reading, where every reply's referent is the thing, and took the first merge naming any
  reply's t2.
- At the next observation the model holds the acceptance. The harness then wants `a18c8b95`'s split block, as Task Y
  established: a type accepted on a reply names that reply's referent. That is where the page has the row.
- The harness already left thing acts unjudged on this observation. It had not done so for decision acts.

**The fix.** `rowStale` (`harness/props/v-o10.mjs`, in the new *Task AE: pure* block). When the page shows the type
with another decision than the model holds, the act's observation is not judged for that row. It is counted as "the
type's decision act just made, not yet modelled", and the next observation is judged.

### Session 170: harness defect (fixed)

**What failed.** At step 11, **Reject thing** on the known block `ot:object-type~1data-center-1-1`. The block is in
reply `1fed361d`, through a merge.

**What the page did.**
- `ot:object-type~1person-0-0` is a carried type whose effective referent is merged with T. That is Q-M8-8, which is
  open.
- It is shown by its carried record, and no validated reply covers it.
- The page reconsidered it: `Accepted by Alice` became `Reconsidering. The acceptance by Alice …`.

**The rule.** CV-O2, Reject thing's scope: "an item a validated reply covers is rejected …; a carried item a validated
reply covers is reconsidered and rejected; a carried item none covers is reconsidered".

**Why that is a harness defect.**
- Q-M8-8 leaves it open whether (a) reaches this type. Its recommendation, option A, reaches it.
- Reconsidering it is the form (a) gives this item.
- The harness admitted only `Rejected by {name}` for such a type. Its model then kept "Accepted by Alice", and every
  later observation failed "the decisions shown are exactly those held" (6 checks).

**The fix.** `openFormOk` (same block) also admits that form for a type that is carried and shown by its carried
record. The model records the reconsideration.

### Session 268: page defect J-M8-14

**J-M8-14. After splits move away the accepted attributes that make two things resolve, a determined merge of the two
takes the Relation chooser off the other attributes about the merged thing.**

The state at step 23 (`evidence/j-m8-14-s268-chooser.txt`), all in reply `2be1f286`:
- `ot:Server 0` (`ot:object-type~1server-0-0`) is undecided. Its reply gives t1 as its referent.
- `…name-1`, about t1, is accepted, then moved by a Split… of t1.
- `at:Server 0/IP Address`, about t2, is moved by a Split… of t2, then accepted.
- Then **Merge with…** on t1, choosing t2.
- Four attributes owned by `ot:Server 0` stay about t1 or t2, all undecided: `…ports-protocols-0` (t1), and
  `at:Server 0/Email`, `…name-2-3` and `at:Server 0/a~1b~0c` (t2).
- The page shows none of them with the Relation chooser. Every attribute the splits moved has it.

**What CV-O2 requires.**
- "A merge's saved survivor is determined when a save made now would write both things the merge names as things of
  its act **before its merges and splits**, and … each of the two references resolves (… a reply's thing when an item
  accepted in this session on that reply names it, as its `about` …), and the two are not the referents of two types."
  Here `…name-1` and `IP Address` are accepted on `2be1f286` with `about` t1 and t2.
- "A referent being the referent of a type accepted in this session, or of a carried type the save carries."
  `ot:Server 0` is neither, so neither thing is a referent. R-S39 rule (4) keeps t2.
- **The Relation chooser follows the same rule:** an attribute about the merged thing "has no chooser, while the
  survivor is determined and is that type's referent in the save (keyed by the type's key) …; else it has the
  chooser". t2 is no type's referent, so all four should have the chooser.

**The other reading still finds a defect.** One could read "a save made now would write both things" as false
because a save in this state is refused with `E-ACC-THING-ACT`. Then the merge is undetermined, and "the merge is
shown on the block of the thing that R-S39's survivor rules keep when they are applied to the replies as proposed".
That is t1, `ot:Server 0`'s referent as proposed. Under that reading the page's missing chooser would be right, but
it shows the merge note on t2's block, not t1's. So the page departs from CV-O2 under either reading. The harness
judges the first reading, which follows the definition's words.

The note reads the undetermined text. V-O1 admits that for a determined survivor a save made now would not write
(N-Q3), and this save is refused.

**Reproduction (behaviour).** I reduced this from the session; I did not run the reduced form separately:
1. Paste a valid reply in which type T is undecided and its referent is t1. Attributes P1 and P2 are about t1, and Q1
   and Q2 are about t2, all owned by T.
2. Type a name and accept P1.
3. Split… t1, moving P1. Split… t2, moving Q1. Accept Q1.
4. Press **Merge with…** on t1, choose t2, and press **Merge**.
5. P2 and Q2 have no Relation chooser. CV-O2 gives each the chooser: the survivor is determined, kept by rule (4),
   and is not T's referent.

The exact reproducer is `--recorded 1f1e129`, session 268, at step 23.

## AE4. Harness changes in AE

- `harness/props/v-o10.mjs`:
  - a *Task AE: pure* block with `openFormOk` (session 170) and `rowStale` (session 56);
  - their two uses;
  - recorded set `'1f1e129'` (sessions 56, 170 and 268).
- The self-test slices that block and checks ten cases. Among them are session 170's reconsideration and session
  56's stale observation, and a check that the rule before AE fails session 170. It reports `SELFTEST OK`, 12 of 12
  mutations caught (`judge-ae/5cafaf3f/selftest.txt`).
- **Recorded set `1f1e129` on `5cafaf3f` with the corrected harness:** sessions 56 and 170 pass. Session 268 fails
  only the chooser clause: 21 checks, J-M8-14 (`judge-ae/5cafaf3f/v-o/1f1e129.txt`; the run before the fixes is
  `1f1e129-before-fix.*`).
- **Not rerun with the corrected harness:** the other sets and the fresh draw. Both changes only admit or leave
  unjudged what the earlier harness failed. On those runs it failed nothing, so the result is the same.

# Task AF: the final judge run on page `2e6bb806`, CI bf82236's two V-O1 sessions, and J-M8-15

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-af`, from prop-008 `bf82236`. The pages were judged as black
boxes: they were loaded only in Playwright's Chromium, and no builder file was read. Temporary debug copies of the
harness printed what is described below; they are deleted.*

**The page.** `C:/Users/aaron/sdd-wt/pages/2e6bb806/dist/index.html`, sha256
`2e6bb8061d20967e596f0a1821bf7a70dd84b4f2c9617743e222d93d3cc29013`. Its hash, and the hashes of `5cafaf3f` and
`15a1e422`, were the same before and after every run (`judge-af/hashes.txt`). Evidence is in `judge-af/2e6bb806/`
(JSON gzipped) and `judge-af/regression-<page>/`:
- `v-o/` holds the runs with the harness as it was at `bf82236`;
- `v-o-af/` holds every set rerun with the harness as corrected in AF (AF4).

## AF1. Results

- **H-O3, in full: 25 of 25 pass.**
- **H-O1, in full: 119 of 120 pass.** The one failure is E-O2, "paste-to-rows ≤ 1 s (full fixture)": worst 1069 ms
  of [1069, 705, 528, 584, 941]. That run shared the machine with about ten browsers. Run alone afterwards on a quiet machine, three times, E-O2 passed each time (`h-o/h-o1-e-o2-quiet-{1,2,3}.txt`). So I class it as a load artefact, not a page defect.
- **V-O on the 14 recorded sets, plus 3104635, 066f6a8, ff6126c, 5046335, 2ed987e and 1f1e129, and every pin:
  everything passes**, with the harness at `bf82236` and again with the AF harness. The pins pass 11 of 11: ten run
  as pins, and Q-M7-1 A within m4's set. **1f1e129 passes 3 of 3: session 268 now passes.**
- **The fresh draw again, seed `judge-ae-5cafaf3f`, n = 120:** V-O1, V-O2 and V-O3 pass 120 of 120, with no crash:
  4,793,230 checks, no unknown text, no quoted text missing.
- **A second fresh draw, seed `judge-af-2e6bb806`, n = 120:** V-O2 and V-O3 pass 120 of 120. V-O1 passes 119 of 120:
  5,245,698 checks, no crash, no unknown text, no quoted text missing. The one failing session, 22, fails one clause
  3 times: J-M8-15 (AF5).
  Rerun with the AF harness, the result is the same: session 22 only, the same clause, 3 checks (`v-o-af/fresh-judge-af-2e6bb806.*`).
- **The drop-confirm control (116cde0): still caught**, with both harnesses. "acts as performed" fails 5 checks.
  Nothing else fails.
- **CI bf82236's sessions 48 and 123:** both are harness defects, now fixed. Both pass on `2e6bb806` with the AF
  harness (AF3).

## AF2. The items

- **J-M8-14: fixed.** Recorded set 1f1e129 passes 3 of 3. Session 268's Relation chooser clause, which failed 21
  checks on `5cafaf3f`, now passes.
- **J-M8-12 and J-M8-13: stay fixed.** The pin Q-M7-2 A passes V-O3, and 2ed987e's four sessions pass V-O3 4 of 4.
- **J-M8-10: stays fixed.** H-O1's G2 (c) passes. I did not repeat AE's probe at five viewport sizes.
- **J-M8-11: stays fixed.** Its sessions pass in m4, m8-m-b, 3104635, 4ab8a6e, 05d260d and 5046335.
- **Q-AA-1: stays fixed.** V-O1's thing-line check passes in every run.

## AF3. CI bf82236: V-O1 298/300, sessions 48 and 123

The orchestrator's record: GitHub release verification on prop-008 `bf82236`, page `2e6bb806`, seed
`rc-vo-bf8223607c577cd537e6b125d3da624ad78df049` (prop-008 `759e81b`, `m8/ci-bf82236/`). The sessions are now
recorded set `bf82236`.

**Reproduced.** With the harness at `bf82236`, both sessions fail on `2e6bb806` as in CI (`v-o/bf82236-before-fix.*`):
- session 48: "the decisions shown are exactly those held", 5 checks, and "Reject thing rejects the items about the
  thing", 1 check;
- session 123: Q-M7-1 A's "the section where a merge, a split or a Confirm assessed was made is shown while the act
  stands", 1 check.

**On `15a1e422`** (`regression-15a1e422/bf82236.*`). Each session fails the same clauses with the same counts. The page
adds only the UAT-3 clauses, since it has no figure. So neither failure comes from J-M8-14's fix or from UAT-3.

### Session 48: harness defect (fixed)

**What failed.** **Reject thing** on reply `4796f657`'s block `Split from t1`. The split had moved
`at:Vendor 0/Email`. The proposal now shown for Email is from a later reply, `9acf0528`, and its `about` is
`"record"`. The page left Email undecided. The harness wanted `Rejected by …`, and its model then held a rejection the
page does not show: the 5 later checks.

**The rule.**
- CV-O2 "Scope across sections": an attribute is currently about T when the proposal currently shown for it has T as
  its `about`.
- R-S37: `about: "record"` means the reply is about the record itself, and `about: null` means the reply does not
  say. Neither names a thing.

So Email is not about the split's new thing, and Reject thing does not reach it. The page is right.

**Why the harness erred.** In the split branch, it resolved `"record"` to its type's effective referent. That referent
is `4796f657`'s t1, the thing the split came from, so Email stayed in scope.

**The fix.** `namesNoThing` (`harness/props/v-o10.mjs`, *Task AE: pure* block). A moved attribute whose current
proposal has `about` `"record"`, `null` or absent is out of the split's scope. Such attributes are counted as
`rtSplitMovedToNoThing`.

### Session 123: harness defect (fixed)

**What failed.** One check, Q-M7-1 A's section clause:
- Step 25: Confirm assessed on reply `4473376e`'s t2.
- Step 26: a merge takes t2 into t1, so the page shows the confirmation on t1's block.
- Step 37: **Clear decision** on that confirmation. This undoes the Confirm assessed.
- Later, after the merges are undone, the harness still held the Confirm as standing. It wanted section `4473376e`
  shown as "the section where … a Confirm assessed was made". The page does not show it, and that is right: the act
  no longer stands.

**Why the harness erred.** `reconcileMade` kept a Confirm while any block on the page with the same id was confirmed,
in any section. Reply `01074d0f` has its own t2, confirmed, so the cleared Confirm was kept alive.

**The fix.** `confirmStands` (same block). A Confirm of a new thing stands only when one of these is confirmed:
- its own block, in its section;
- the block of a thing it was merged into.

A known thing is matched by its key, in any section.

## AF4. Harness changes in AF

- `harness/props/v-o10.mjs`:
  - `namesNoThing` and `confirmStands`, added to the *Task AE: pure* block, and their uses in Reject thing's split
    scope and in `reconcileMade`;
  - recorded set `'bf82236'` (sessions 48 and 123);
  - recorded set `'judge-af'` (seed `judge-af-2e6bb806`, session 22: J-M8-15).
- The self-test slices that block and now checks 16 cases, 10 from AE and 6 from AF. Among them:
  - `"record"` and `null` name no thing;
  - a Confirm stands on its own block and on its survivor's block;
  - another reply's t2 does not keep it (session 123);
  - the match before AF kept session 123's cleared confirmation.

  It reports `SELFTEST OK`, 12 of 12 mutations caught (`judge-af/2e6bb806/selftest.txt`).
- **Rerun with the AF harness (`v-o-af/`):** every set, the pins, both CI sets, the control and the second fresh
  draw. Everything passes except J-M8-15's session 22 in the fresh draw, and the control is still caught with 5 checks. `namesNoThing` took an attribute out of a split's scope three times (`rtSplitMovedToNoThing`): session 48, once in 05d260d and once in the fresh draw. None of those runs fails. Both changes only narrow what the harness expects, so nothing that passed before can now fail for
  them.

## AF5. J-M8-15: a known thing's save check row is shown on another reply's new block

**J-M8-15. When a known thing named again shares its first evidence key with new things of a later reply, the
thing's `E-ACC-UNCONFIRMED` row is shown on one of those new blocks, not on the known thing's block.**

Found by the second fresh draw: seed `judge-af-2e6bb806`, session 22, known phase. It is now recorded set
`judge-af`. The clause is V-O1's RV-O4 row clause, "a thing's row of the save check is on one block only …". It
fails 3 checks, one at each of three accepts in a row, so the row stays where it is.

**The state** (`evidence/j-m8-15-s22-row.txt`):
- The previous SDD holds the known thing `th:at:Person 1/Active`, class `cco:ont00000263` (information content).
  It is accepted and confirmed. Its one attribute, `at:Person 1/Active`, is carried and has been reconsidered.
- Reply `7efcb609` has `at:Vendor 0/Email` about the known thing, by key. The page shows the known block
  `th:at:Person 1/Active` in that reply's section, holding Email. That is the only block with that key.
- Reply `3eec605f` has two new things, both with first evidence `at:Person 1/Active`:
  - t1, class `cco:ont00001196`, no mappings;
  - t2, class `cco:ont00000263`, with the mapping `at:Person 1/Active`, undecided.
- **Accept** `at:Vendor 0/Email`. The save check row now reads
  `E-ACC-UNCONFIRMED · th:at:Person 1/Active · — · cco:ont00000263 · R-S38 — The thing th:at:Person 1/Active is
  classed as information content; …`, and it is shown on reply `3eec605f`'s **t1** block.

**What the spec requires.**
- RV-O4: an entry about a thing is rendered on the block of the thing whose key it names.
- The row names `th:at:Person 1/Active`. The thing with that key is the known thing:
  - R-S40, "Named again": a known thing that an accepted mapping names is re-accepted with its key.
  - The accepted Email names it.
  - R-S39 Keys gives a thing reopened and decided again its key back. That is the known thing here, not a new thing
    of another reply.
- The row's own text agrees. It gives class `cco:ont00000263`, which is the known thing's class, not t1's
  (`cco:ont00001196`).

The page shows the row on a block of another reply, for a thing of another class. Under no reading is t1 the block
for this row.

**On the earlier pages.** Session 22 fails the same clause, 3 checks, on `5cafaf3f` and on `15a1e422`
(`regression-5cafaf3f/fresh-s22.*`, `regression-15a1e422/fresh-s22.*`). So it predates UAT-3 and J-M8-14's fix. No
earlier draw had reached it.

**Reproduction (behaviour).** I reduced this from the session. I did not run the reduced form separately.
1. Open a previous SDD holding a confirmed information-content thing K, key `th:at:A`, with its attribute `at:A`
   about it.
2. Reconsider `at:A`.
3. Paste a valid reply with another attribute, B, about K.
4. Paste a valid reply with two new things, both with first evidence `at:A`: t1, of another class, and t2, of the
   information-content class.
5. Accept B.
6. The row `E-ACC-UNCONFIRMED · th:at:A` is shown on the second reply's t1 block. RV-O4 puts it on K's known block.

The exact reproducer is `--recorded judge-af`, session 22. Run alone on `2e6bb806` with the AF harness, it fails the same clause, 3 checks (`v-o-af/judge-af.*`).

# Task AG: CI aa968a3's V-O1 session 123

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-ag`, from prop-008 `04fd932`. The pages were judged as black
boxes: they were loaded only in Playwright's Chromium, and no builder file was read. A temporary debug copy of the
harness printed the state quoted below; it is deleted.*

**The record.** GitHub release verification on prop-008 `aa968a3`: page `2e6bb806` with the AF harness, seed
`rc-vo-aa968a3ccb2b2be5248c1cffd6f8dd0738439437` (`m8/ci-aa968a3/`). V-O1 passed 299 of 300. Session 123 failed 4 checks
of `V-O1 (J-M6-6 C; CV-O2, RV-O1): a known thing merged away, shown in a later reply, is its block by key with the
merged-into note and Go to the merge, …`, at known steps 6 to 9. Everything else passed. The session is now recorded
set `aa968a3`.

**Evidence.** `judge-ag/`. The hashes of pages `2e6bb806` and `15a1e422` were the same before and after the runs
(`judge-ag/hashes.txt`).

## AG1. What the page shows

The state at known step 6 (`judge-ag/2e6bb806/evidence/s123-state.txt`):
- **Two replies.** Both give `ot:object-type~1scan-event-0-0` (a carried type) the referent `t1`. Both say
  `at:Scan Event 0/Name` is about the known thing `th:at:Scan Event 0/Name`.
- **M1, made in the earlier reply's section.** The known `th:at:Scan Event 0/Name` is merged with the known
  `ot:object-type~1scan-event-0-0`. The note is neutral and sits on the known block `ot:object-type~1scan-event-0-0`.
- **M2, made in the later reply's section.** That reply's `t1` is merged with the same known
  `ot:object-type~1scan-event-0-0`. The note is neutral and sits on `t1`'s block.
- **The later section's one block is `t1`'s.** It holds the type, `at:Scan Event 0/a~1b~0c` (about `t1`) and
  `at:Scan Event 0/Name` (about the known Name). It has no block for `th:at:Scan Event 0/Name` by its key.

The harness applied M1's rule to the later section ("A later reply that names a known thing merged away shows it …
by its key"). It wanted a known block `th:at:Scan Event 0/Name` there.

## AG2. Classification: harness defect, the chain AB set aside, in a form AB's check missed

- **This is a chain across sections.** M1 and M2 share the known `ot:object-type~1scan-event-0-0`. In the later
  section two per-merge rules meet:
  - M1's rule: a block by key for the thing merged away;
  - M2's rule: "In the sections that hold the survivor, the block of the thing merged away is removed, its items shown
    under the survivor's block". M2 is shown on `t1`'s block.
- **The text leaves the case open.** Q-M8-2 as extended by K-Q2 leaves open which block shows a chain's notes and
  items. M2 is also a pair of two referents, which has no survivor under R-S39 (Q-M8-2, K-Q3): `t1` is the later
  reply's referent of the type, and `ot:object-type~1scan-event-0-0` is a known thing keyed by that type's key.
- **The page's choice is coherent.** It puts the chain's items on the block that shows the later merge. That is
  Q-M8-2's recommendation A, and the reading AB accepted for CI 5046335 session 40 (AB1). No decided rule forbids it.
- **Why AB's check missed it.** AB set aside a section only when a merge made there named the checked key itself. In
  session 40, M2 named `code-1`, the thing checked. Here the checked thing is M1's thing merged away (Name). M2 names
  M1's other thing (`ot:object-type~1scan-event-0-0`), which is the chain's link.

**Not new with UAT-3.** On `15a1e422`, session 123 draws the same acts and the same two merges. It fails the same
clause at the same four steps (10 pass, 4 fail), plus the UAT-3 figure clauses, since that page has no figure
(`regression-15a1e422/aa968a3-before-fix.*`). The case predates UAT-3; no earlier draw had reached it.

## AG3. The fix and the pin

- **`harness/props/v-o10.mjs`.** In the J-M6-6 C "known block by its key" check, a section is now also set aside when
  a merge made there names the checked merge's other thing (`linkOf`). It is counted as `chainAcrossSectionsByLink`.
  AB's own test is unchanged. The change only sets cases aside, so nothing that passed can now fail.
- **Recorded set `aa968a3`** (session 123).
- **With the fix:** session 123 passes V-O1, V-O2 and V-O3 on `2e6bb806`, with `chainAcrossSectionsByLink` 4 (`judge-ag/2e6bb806/aa968a3.*`; the run before the
  fix is `aa968a3-before-fix.*`). On `15a1e422` only the UAT-3 figure clauses fail.
- AB's set `5046335` still passes on `2e6bb806` (`chainAcrossSections` 3, `chainAcrossSectionsByLink` 0).
- The self-test reports `SELFTEST OK`, 12 of 12 mutations caught (`judge-ag/selftest.txt`). The changed check is not in a
  sliced block.

No J-M8-n is raised.

# Task AH: an independent regression check for J-M8-15

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. The registrar's direction of 2026-12-20 asks to "Fix J-M8-15, using an
independent regression check that demonstrates the failure on the old page and passes after the fix". The builder
fixes the page in parallel; this check was written without the builder's work. Worktree `m8judge-ah`, from prop-008
`04d2273`. The pages were loaded only in Playwright's Chromium, and no builder file was read.*

**Evidence.** `judge-ah/`. The hashes of pages `2e6bb806` and `15a1e422` were the same before and after the runs
(`judge-ah/hashes.txt`).

## AH1. The scene

The new H-O1 scene is `J-M8-15 (judge, Task AH): a known thing named again keeps its save-check row on its own block
when a later reply has new things whose first evidence is its key's`. Run it with
`node harness/h-o1.mjs --dist <dist> --only "J-M8-15"`.

It uses issued fixtures only: `minimal/sdd-thing-ice.jsonld` and `minimal-organization.json`. No new fixture was
needed. The two replies are written in the scene from the skeleton of the prompt the page builds, as V-O writes its
replies. The previous SDD holds K, `th:at:Organization/Cost Center`: class `cco:ont00000965` (information content),
confirmed, with its first evidence `at:Organization/Cost Center`.

The steps:
1. Open the previous SDD and the schema, type a name, and Reconsider `at:Organization/Cost Center` (at:A) and
   `at:Organization/Name` (B). The prompt has one batch.
2. Check reply A: Name about K, by its key; Cost Center about `"record"`. Accept Name, on reply A.
3. Check reply B. It has two new things whose first evidence is `at:Organization/Cost Center`:
   - t1, `cco:ont00001180`, about which nothing is said;
   - t2, `cco:ont00000965`, with Cost Center about t2.

   Name is about `"record"`. Reply B names no known thing and changes no decision.

The scene first checks that the state was reached:
- both replies are validated, and Name is `Accepted by Aaron Damiano`;
- reply A's section shows the known block K holding Name;
- reply B's section shows t1, and t2 holding Cost Center.

It then judges the rows of the save check twice: after the Accept, and after reply B. At each point there must be
exactly one row naming K. Its text must be exactly RV-O4's
`E-ACC-UNCONFIRMED · th:at:Organization/Cost Center · — · cco:ont00000965 · R-S38 — The thing … is classed as
information content; confirm …`, and it must be on K's known block in reply A's section (`data-known`, on no item).

**The rule.**
- RV-O4: an entry about a thing is rendered on the block of the thing whose key it names.
- UI-CONTRACT, "A row of the save check" (S-Q2): no act names K, so the row goes on K's block in the last section that
  shows one. That is reply A's.
- SDD R-S40, "Named again": the accepted Name names K, so K keeps its key. Reply B's t1 is another thing, of its own
  reply (CV-O2, *Scope across sections*), of another class.

**How it differs from the AF5 reduction.** One step is in another order: the Accept comes before reply B. With one
object type the prompt has one batch, even at one line per batch. A later reply to the same batch would then take
Name's undecided item into its own section. In V-O session 22 the two replies were in two batches, so the order did
not matter there. The defect is the same.

## AH2. Results

- **`2e6bb806`: fails.** After the Accept, the row is on K's known block in reply A's section, as it should be. After
  reply B is checked, the same row is on reply B's **t1**
  (`judge-ah/2e6bb806/h-o1-j-m8-15.*`):
  `got ["e15ef2b2…","t1",false,null], want ["9cd5c78e…","th:at:Organization/Cost Center",true,null]`.
  Two more runs read the same, so the check is deterministic.
- **`15a1e422`: fails the same way**, with the same reports and the same blocks
  (`judge-ah/15a1e422/h-o1-j-m8-15.*`). J-M8-15 predates UAT-3, as AF5 found.
- **Self-test.** The scene's judgment is a pure block in `harness/h-o1.mjs`, *Task AH: J-M8-15, pure*: `ahRowOnKnown`
  and the row's text. The self-test slices it and checks six cases:
  - the row on K's known block passes;
  - the row on reply B's t1 (what `2e6bb806` shows) fails;
  - the row on t2 fails;
  - no row, or two rows naming K, fail;
  - the row on an item, or with another class, fails;
  - another row beside it does not count.

  The self-test reports `SELFTEST OK`, 12 of 12 mutations caught (`judge-ah/selftest.txt`).

The passing run on the builder's fixed page, and the final verification, wait for that page.

# Task AI: the final verification on page `d4084a38`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-ai`, from prop-008 `26208d3`, which merges the builder's fix
for J-M8-15 and my AH scene. The pages were loaded only in Playwright's Chromium, and no builder file was read.
A temporary copy of `harness/h-o1.mjs` ran the U4 probe below; it is deleted.*

**The page.** `C:/Users/aaron/sdd-wt/pages/d4084a38/dist/index.html`, sha256
`d4084a389bd55b091d3e825183358688b16be536f30322da38fe5cbd6f532fc4`, the same before and after every run
(`judge-ai/hashes.txt`). Evidence is in `judge-ai/d4084a38/` (JSON gzipped).

## AI1. Results

- **The J-M8-15 scene (AH): passes.** It was run alone first, then within the full H-O1
  (`h-o/h-o1-j-m8-15.*`, `h-o/h-o1.*`). After reply B is checked, the E-ACC-UNCONFIRMED row stays on K's known block.
- **H-O1, in full: 121 of 121 pass**, E-O2 included. The run was made on a quiet machine. **H-O3, in full: 25 of 25
  pass.**
- **V-O on every set: everything passes.** That covers the 14 sets, plus 3104635, 066f6a8, ff6126c, 5046335, 2ed987e,
  1f1e129, bf82236, aa968a3 and judge-af. **judge-af (session 22) passes 1 of 1.** The pins pass 11 of 11: ten run as
  pins, and Q-M7-1 A within m4's set.
- **The fresh draws, 120 sessions each:** `judge-ae-5cafaf3f` and `judge-af-2e6bb806` each pass V-O1, V-O2 and V-O3
  120 of 120. There was no crash, no unknown text and no quoted text missing (4,793,227 and 5,245,697 checks).
- **The drop-confirm control (116cde0): still caught.** "acts as performed" fails 5 checks. Nothing else fails.
- **Self-test:** `SELFTEST OK`, 12 of 12 mutations caught (`selftest.txt`).
- **No failure remains to classify.**

## AI2. The items

- **J-M8-15: fixed.** Both its checks now pass: the AH scene and V-O session 22 of `judge-af-2e6bb806`, which is
  recorded set `judge-af` and is also in the fresh draw.
- **Everything earlier stays fixed:**
  - J-M8-14 (1f1e129 session 268);
  - J-M8-12 (pin Q-M7-2 A) and J-M8-13 (2ed987e);
  - J-M8-10 (H-O1 G2 (c));
  - J-M8-11 (its sessions in the sets);
  - Q-AA-1 (V-O1's thing-line check).

  The harness defects classified in AE, AF and AG stay passing in their recorded sets.

## AI3. Can the change reach the walkthrough's U1–U5?

The builder describes the change as follows: a reply thing that the save does not write no longer matches a save-check
row by its proposed key. I judged its reach from behaviour only. I see nothing that reaches U1–U5:

- **The rows the walkthrough shows are not placed by a thing's key.**
  - U3's rows are on items (`E-ACC-RANGE` on `ct:ot:Blade Server`, and the containment cards).
  - U4's rows are `E-ACC-THING-ACT` rows with no key (`· — ·`). They are placed by the act: the merge in steps 4–5,
    and the split if U4's second draft were saved.
  - U5 shows a saved SDD, which has no save check.
- **A direct probe of U4 on both pages** (`evidence/u4-probe.txt`), in single-file mode, read every `data-save-check`
  row with its block, and the refused-save notice, at each state:
  - steps 1–6: merge, Save, Accept both fields, Save;
  - steps 7–8: Split t11 moving Purchase Date, Reject thing on t11, Save.

  The outputs from `2e6bb806` and `d4084a38` are byte-identical.
- **The scenes that state the walkthrough's texts pass:** H-O1's UAT-3 scenes W-PRO8-Δ24 to Δ30 (U4), and H-O3's
  UAT-2 scenes W-PRJ-Δ17 to Δ21 (U5).

So I agree with the builder: no part of U1–U5 needs repeating for this change. One limit: the U4 probe used the
single-file page and the H-O1 fixtures, not the walkthrough's two projects.

# Task AJ: CI 26208d3's two V-O1 sessions on page `d4084a38`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-aj`, from prop-008 `f77721a`. The pages were judged as black
boxes: they were loaded only in Playwright's Chromium, and no builder file was read. Temporary debug copies of the
harness printed the states quoted below; they are deleted.*

**The record.** GitHub release verification on prop-008 `26208d3`, page `d4084a38`, seed
`rc-vo-26208d3459e41073124fd696142175ce7a4d42fe` (`m8/ci-26208d3/`). Acceptance passed. V-O1 failed in two sessions:
- **180:** UAT-3's figure clause, 4 checks;
- **266:** RV-O4's row clause, 1 check.

They are now recorded set `26208d3`. The hashes of `d4084a38`, `2e6bb806` and `15a1e422` were the same before and
after the runs (`judge-aj/hashes.txt`).

**Classification: both are page defects, and neither was introduced by `d4084a38`.** On each page, each session fails
the same clause with the same counts (`judge-aj/<page>/26208d3.*`):
- `d4084a38`: 180 fails 4 checks, 266 fails 1.
- `2e6bb806`: the same, so both were on the page of Aaron's U4 and U5 passes.
- `15a1e422`: 266 fails the same check. Session 180 also fails the same figure clause, among the UAT-3 clauses that page
  fails throughout because it has no figure.

So neither comes from J-M8-15's fix. No harness defect was found, and the harness changes only by the pin and two
scenes. The page was not touched.

## AJ1. Session 180: page defect J-M8-16

**J-M8-16. A merge's field order takes a carried item by a reply's `about`, not by the proposal currently shown for
it (its carried record).**

**The state** at steps 12–14 and save step 13 (`evidence/s180-state.txt`):
- The previous SDD holds the known thing K, `th:at:Location 2/Ports~1Protocols`. `at:Location 2/Ports~1Protocols`
  is carried, not reconsidered, and reads `Accepted by Bob`. Its carried record is about K.
- `…a-b-c-2-6` is reconsidered.
- Two validated replies each put Ports~1Protocols about their t2 and a-b-c-2-6 about their t3.
- In the later reply's section, two merges are made: **Merge with…** pressed on t3 with K chosen (M1), then on t2 with
  K chosen (M2). Both notes are on K's block.

**What CV-O2 gives.**
- *The proposal shown for an item*: "for a carried item decided by its carried record (not reconsidered, …), its
  carried record". So Ports~1Protocols is about K. a-b-c-2-6, reconsidered and covered, takes the latest reply's
  proposal, which puts it about t3.
- *Order*:
  - M1's thing order is the chosen thing's group, then the pressed thing's: K, t3.
  - M2's is the group of K (M1's order), then t2: K, t3, t2.
  - The block's thing order is that of the latest merge holding its thing, M2. Its field order is "for each thing of
    its thing order in turn, the attribute items about it (by the `about` of the proposal currently shown for each,
    before a merge re-points it)".
  - So the field nodes are Ports~1Protocols (about K), then a-b-c-2-6 (about t3).
- **The page shows a-b-c-2-6, then Ports~1Protocols.** That is the order the field nodes would have if
  Ports~1Protocols were about t2, which is the reply's `about`, not the proposal shown.

**Focused scene (independent):** `J-M8-16 (judge, Task AJ): …` in H-O1, on `minimal/sdd-thing-ice.jsonld` and
`minimal-organization.json`.
1. Reconsider Name and Cost Center.
2. Check a reply in which t1 (an organizational unit) has Name and Cost Center about it.
3. **Keep as carried** on Cost Center. It is now carried and not reconsidered, so its carried record, about
   `th:at:Organization/Cost Center`, is the proposal shown.
4. **Merge with…** on t1, choosing `th:at:Organization/Cost Center`. CV-O2's field order is Cost Center, then Name.

The page shows Name, then Cost Center:
- on `d4084a38` and `2e6bb806`: `got ["at:Organization/Name","at:Organization/Cost Center"]`;
- on `15a1e422`: the scene stops at the Merge dialog, which predates UAT-3's contract.

Evidence: `scenes-<page>/h-o1-j-m8-16-17.*`.

**Also seen, not judged.** Before the merge, the page shows Cost Center under t1's block although the proposal shown
puts it about the known thing. Where a carried item decided by its carried record is shown, when a covering reply puts
it about another thing, is near Q-M8-6. I assume no answer, and no check judges it.

## AJ2. Session 266: page defect J-M8-17

**J-M8-17. A split's new thing whose first evidence key is a known thing's key takes that known thing's
E-ACC-UNCONFIRMED row onto the split block.** It is J-M8-15's family. Here the thing matched by the key is a split's new
thing, which the save does write (under another key), not a reply thing the save does not write.

**The state** (`evidence/s266-state.txt`):
- The previous SDD holds:
  - K1, `ot:object-type~1vendor-0-0`: `cco:ont00000447`, the type's referent;
  - K2, `th:at:Vendor 0/Status 2`: `cco:ont00001010`, information content, confirmed, first evidence
    `at:Vendor 0/Status 2`.
- The reply puts `at:Vendor 0/Start` about K2 and `at:Vendor 0/Status 2` about K1. Both are accepted, so K2 is named
  again (SDD R-S40) and its row `E-ACC-UNCONFIRMED · th:at:Vendor 0/Status 2 · — · cco:ont00001010 · …` is on K2's
  known block.
- Then: Merge K1 with K2 (a determined note: saved as K1); Split… on K1, moving Status 2; then **Clear decision** on
  the merge.
- At that observation the same row is on the `Split from ot:object-type~1vendor-0-0` block. It was not on either of
  K2's known blocks.

**What the spec gives.**
- R-S39 *Split*: the new thing has K1's class (447), and its candidate key `th:at:Vendor 0/Status 2` is taken by K2,
  which this act writes. R-S39 *Keys* therefore appends `#2`.
- The row names `th:at:Vendor 0/Status 2` with class 1010. That is K2, not the split's thing.
- With the merge cleared, no act names K2 (the split names K1). So by RV-O4 and the UI contract's S-Q2 the row is on
  "the thing's block in the last section in page order". That is K2's known block in the later section, which is
  where the harness wanted it.

**Focused scene (independent)**, with no merge needed: `J-M8-17 (judge, Task AJ): …` in H-O1, on
`full/sdd-split-ice.jsonld` and `synthetic-it-assets.json`.
- K2 is `th:at:Software/Vendor Site`: information content, confirmed.
- K1 is `ot:Organization`.
- Steps:
  1. Reconsider Vendor Site, Notes and Version.
  2. Check a reply with Notes about K2, and Vendor Site and Version about K1.
  3. Accept all three. The row is on K2's known block.
  4. **Split…** on K1, moving Vendor Site.

The row moves to the split block (`got [R, null, false, null]`, want `[R, "th:at:Software/Vendor Site", true, null]`)
on `d4084a38`, `2e6bb806` and `15a1e422`. The scene uses AH's `ahRowOnKnown`, which the self-test already covers.

## AJ3. Reach, and what was run

- **U4 and U5 are not reached.**
  - U4's merge is in a first review, with no previous SDD. It has no carried item (J-M8-16), and no known thing named
    again beside a split of another thing (J-M8-17).
  - U4's split (t11) moves Purchase Date from a reply's thing with no known thing of that key.
  - U5 shows a saved SDD.

  Both defects were on `2e6bb806` when Aaron passed U4 and U5. Neither is on the walkthrough's path.
- **Harness:**
  - recorded set `26208d3` (sessions 180 and 266), which fails until the page is fixed;
  - the two H-O1 scenes above, each failing on `d4084a38` and `2e6bb806`.

  Nothing in V-O's judging changed, so the sets, pins and control were not rerun. The self-test reports
  `SELFTEST OK`, 12 of 12 mutations caught (`judge-aj/selftest.txt`).

# Task AK: the final verification of J-M8-16 and J-M8-17 on page `5826d9b0`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-ak`, from prop-008 `7a63e30`, which merges the builder's fix
for J-M8-16 and J-M8-17. The pages were loaded only in Playwright's Chromium, and no builder file was read. A
temporary copy of `harness/h-o1.mjs` ran the U4 probe below; it is deleted. No harness file is changed.*

**The page.** `C:/Users/aaron/sdd-wt/pages/5826d9b0/dist/index.html`, sha256
`5826d9b023a1277a90ae72c0eeaac9638955e7a75dedcccf9046dea2612cd200`. It was the same before and after every run
(`judge-ak/hashes.txt`). Evidence is in `judge-ak/5826d9b0/` (JSON gzipped).

## AK1. Results

- **The J-M8-15, J-M8-16 and J-M8-17 scenes (AH, AJ) pass.** They were run alone first
  (`h-o/h-o1-j-m8-15-16-17.*`), then again within the full H-O1.
  - J-M8-16: the merge's field order takes the carried item by its carried record's `about`.
  - J-M8-17: the split leaves the known thing's E-ACC-UNCONFIRMED row on its own block.
- **H-O1, in full: 123 of 123 pass.** The run was made on a quiet machine. **H-O3, in full: 25 of 25 pass.**
- **V-O on all 24 recorded sets: every one passes.**
  - The sets: m4, b6cd6c4, 704f416, 5274a24, 620b72b, 135afc1, m8-m-a, m8-m-b, 4ab8a6e, m8-o-a, 05d260d, m8-p-a,
    m8-p-b, 116cde0, 3104635, 066f6a8, ff6126c, 5046335, 2ed987e, 1f1e129, bf82236, aa968a3, judge-af and
    26208d3.
  - **26208d3 passes 2 of 2: sessions 180 and 266.**
  - The pins pass 11 of 11: ten run as pins, and Q-M7-1 A within m4's set.
- **The fresh draws, 120 sessions each:** `judge-ak-5826d9b0` (new) and `judge-af-2e6bb806` (repeated) each pass
  V-O1, V-O2 and V-O3 120 of 120. There was no crash, no unknown text and no quoted text missing (4,764,077 and
  5,245,697 checks).
- **The drop-confirm control (116cde0): still caught.** "acts as performed" fails 5 checks. Nothing else fails.
- **Self-test:** `SELFTEST OK`, 12 of 12 mutations caught (`selftest.txt`).
- **No failure to classify.**

## AK2. The items

- **J-M8-16: fixed.** Both its checks pass: the AJ scene and session 180 of `26208d3`.
- **J-M8-17: fixed.** Both its checks pass: the AJ scene and session 266 of `26208d3`.
- **Everything earlier stays fixed:**
  - J-M8-15 (its AH scene, and judge-af session 22);
  - J-M8-14 (1f1e129);
  - J-M8-12 (pin Q-M7-2 A) and J-M8-13 (2ed987e);
  - J-M8-10 (H-O1 G2 (c));
  - J-M8-11 (its sessions in the sets);
  - Q-AA-1 (V-O1's thing-line check).

  The harness defects classified in AE, AF, AG and AJ stay passing in their recorded sets.

## AK3. Can the change reach the walkthrough's U1–U5?

The builder says nothing does. I checked each of the builder's reasons against `V3-UAT.md`, and against the
page's behaviour. I agree:

- **What the two defects need.**
  - J-M8-16 needs a merge that holds a carried item, which takes a previous SDD.
  - J-M8-17 needs a split whose new thing's first evidence key is held by a known thing, which also takes a
    previous SDD.
- **U1–U3 merge and split nothing.**
  - U1 mentions Merge and Split only in the name-required text.
  - U3 is a rerun with **Reconsider** and Accept, Reject and Clear decision on items.
- **U4 is made in two New SDD drafts, not reruns.**
  - In the merge (steps 1–6), Name's review reads `Previous SDD` `No previous SDD is open.`, so nothing is carried.
  - The split (steps 7–8) is a **New SDD (not Rerun)**, so no known thing exists, and none holds
    `th:at:Hardware/Purchase Date`.
- **U5 is a saved SDD and was not repeated.**
- **A direct probe of U4 on both pages** (`evidence/u4-probe.txt`) repeated Task AI's two scenes.
  - The scenes were run in single-file mode, on steps 1–6 and steps 7–8.
  - They read every `data-save-check` row with its block, and the refused-save notice, at each state.
  - The outputs from `2e6bb806` and `5826d9b0` are byte-identical to each other, and to Task AI's outputs.
- **The scenes that state the walkthrough's texts pass:** H-O1's UAT-3 scenes W-PRO8-Δ24 to Δ30 (U4), and H-O3's
  UAT-2 scenes W-PRJ-Δ17 to Δ21 (U5).

So no part of U1–U5 needs repeating for this change. One limit, as in AI: the U4 probe used the single-file page and
the H-O1 fixtures, not the walkthrough's two projects.

# Task AL: CI 7a63e30's V-O1 session 176 on page `5826d9b0`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-al`, from `3914370`. The pages were loaded only in
Playwright's Chromium, and no builder file was read. A temporary copy of `harness/props/v-o10.mjs` printed the known
phase step by step; it is deleted.*

**The failure.** Release verification on 7a63e30 (`ci-7a63e30/release.log`, about line 528) ran seed
`rc-vo-7a63e300528c978654bbfd003459648731efde42`, session 176. It failed the clause "V-O1 (Q-M7-1 A; CV-O2): Clear
decision on an act removes its links from the other sections, and the section where it was made goes …". The detail:
at step known 6, Clear decision on the split of `ot:object-type~1hardware-1-1` (moving code-6) left one block
`Split from ot:object-type~1hardware-1-1` in the same section.

## AL1. Classification: a harness defect, not a regression from task 16

- **The failure is not new.** Session 176 fails the same way on `5826d9b0`, `d4084a38` and `2e6bb806`
  (`judge-al/repro/`). The pages before builder task 16 (J-M8-17's fix, which keys a split by `#n`) fail it too.
- **What the session does** (`evidence/s176-known-steps.txt`). K is `ot:object-type~1hardware-1-1` and E is
  `th:at:Hardware 1/Email`. Both are known things, and all of these steps happen in one reply's section:
  - known 0: Split… on K, moving code-6, gives the block `Split from K` (code-6).
  - known 2: Split… on E, moving Notes, gives the block `Split from th:at:Hardware 1/Email` (Notes).
  - known 5: Merge with… on K, choosing E. The note reads `… will be saved as ot:object-type~1hardware-1-1.` E's
    split block is now labelled `Split from K` (Notes). The section shows two `Split from K` blocks.
  - known 6: Clear decision on the code-6 block. That block goes, and code-6 returns to K's block.
- **The block that remains, `Split from K` holding Notes, is E's split.** It still stands: CV-O2 says "a merge or a
  split stands until its Clear decision". Its label follows the merge's survivor, as Q-M8-11 A (as built) has it.
- **So the page is right.** Clear decision removed exactly the split it was pressed on, and nothing else of it is
  left.
- **The harness was wrong.** Since Task P, its model keeps E's split under E's own key. `afterClear` then counted
  every block `Split from K` as one left behind by K's cleared split.

## AL2. The fix (`harness/props/v-o10.mjs`)

- **In `afterClear`**, after Clear decision on a split of a known thing, a block `Split from {that thing}` is not
  counted as left behind when it is another standing split's block. That means a standing split of another known
  thing:
  - made in the block's section;
  - whose moved attributes include every item the block holds;
  - whose thing a merge note or a standing merge joins with the thing whose split was cleared.

  Such blocks are counted as `splitClearOtherJoined`. All other blocks are judged as before.
- **Recorded set `7a63e30`:** seed `rc-vo-7a63e300528c978654bbfd003459648731efde42`, session [176].

## AL3. Results after the fix

- **Session 176 now passes on all three pages** (`judge-al/fixed/`). `splitClearOtherJoined` is 1 on each.
- **On `5826d9b0`, all 25 recorded sets pass,** 7a63e30 included (1 of 1), with the pins:
  - 10 of 10 pins pass, and Q-M7-1 A passes within m4.
- **The drop-confirm control (116cde0) is still caught:** "acts as performed" fails 5. Nothing else fails.
- **A fresh draw, `judge-al-5826d9b0`, 120 sessions:** V-O1, V-O2 and V-O3 pass 120 of 120 (5,264,357 checks).
  There was no unknown text and no quoted text missing.
- **Self-test:** `SELFTEST OK`, 12 of 12.
- The pages' hashes were the same before and after (`judge-al/hashes.txt`). Evidence is in `judge-al/` (JSON
  gzipped).

There is no page defect, so nothing reaches U1–U5. In any case, U4's split and merge are made in separate New SDD
drafts, with no known thing (Task AK, AK3).

# Task AM: CI 9d11691's V-O1 sessions 230 and 274 on page `5826d9b0`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-am`, from `aab7424`. The pages were loaded only in
Playwright's Chromium, and no builder file was read. Temporary copies of `harness/props/v-o10.mjs` printed the states
described below and slowed the CPU; they are deleted.*

**The failures.** Release verification on 9d11691 (`ci-9d11691/release.log`, lines 556–557) ran seed
`rc-vo-9d11691e783f9bc49dc42817af2b2908fbeae546` and failed two sessions:
- **Session 230**, clause "a split of a known thing: a section other than the one where it was made shows the moved
  attributes … in a block Split from {thing} (data-split-elsewhere) …".
- **Session 274**, clause "selecting a structure node … a field node opens its item's review and focuses the item".
  After Enter on a thing node the focus was on BODY.

**Both are harness defects. Neither is a regression from builder task 16 (J-M8-17).**

## AM1. Session 230: a moved attribute that a later reply puts about another thing

- **Session 230 fails the same way on all three pages:** `5826d9b0`, `d4084a38` and `2e6bb806`
  (`judge-am/repro/s230-*`). It is older than task 16's keying change.
- **What the session does** (`evidence/s230-split-elsewhere.txt`; reply hashes differ from CI's from run to run):
  - Step 4: **Split…** on the known thing `ot:Rack 🖥 0` moves `at:Rack 🖥 0/Start`.
  - **Keep as carried** on Start, then **Reject thing** on the `Split from` block.
  - A new prompt is built, and step 24 pastes a later reply.
  - That reply proposes Start about **its own new thing `t1`**. The page shows Start on that reply's `t1` block
    ("Physical IT equipment …"), not on `ot:Rack 🖥 0`'s block and not in a block `Split from ot:Rack 🖥 0`.
- **The harness expected a pointer block.** Its (ii) check took every moved attribute shown with another reply as
  needing a block `Split from ot:Rack 🖥 0`.
- **The texts.**
  - CV-O2 (ii) says "the attributes the split moved that are shown with another section's reply are shown in that
    section in a block `Split from {thing}`".
  - SDD R-S39 *Split* says a split moves "a proper, non-empty subset of the attributes about the thing in the SDD
    being written".
  - CV-O2 *Scope across sections* says an attribute is currently about a thing when "the proposal currently shown
    for it has T as its `about`, after the session's merges and splits".
  - Start's proposal shown is the later reply's, and it is about `t1`. So in that section Start is not about
    `ot:Rack 🖥 0`, and the split of `ot:Rack 🖥 0` does not apply to it.
  - Task K read a split of a reply's thing the same way (V-O session 132: "the split … no longer applies to it").
    CV-O2 (ii) does not say this for a known thing.
- **Classification: a harness defect.** The check judged a state the text does not decide, and the page's rendering
  follows the reply. I assume no answer and put question **AM-Q1** below.
- **The fix (`harness/props/v-o10.mjs`, the (ii) check).**
  - A moved attribute whose proposal shown with that section's reply puts it about another thing is counted apart,
    as `splitElsewhereAboutOther`, and is not judged. "Another thing" means not the known thing, not a thing merged
    with it, and resolved as Task K and Task P resolve `about`, `record` included.
  - Every other moved attribute is judged as before.
  - After the fix, session 230 passes on all three pages (`judge-am/fixed/s230-*`). The counter is 1, and 23 other
    such checks are still judged.

**AM-Q1 (for the spec delegate; open, either rendering admitted).** CV-O2 (ii) covers a split of a known thing K.
Suppose a later reply puts a moved attribute about another thing, such as its own new thing. Is the attribute shown
there in a block `Split from K`, or on that reply's thing, as the page does? R-S39 and *Scope across sections*
suggest the second.

## AM2. Session 274: Enter on a thing node on the CI runner

- **The failure is not reproduced.** I ran 274 with the harness as it stood at `aab7424` (`judge-am/repro/s274-*`):
  5 of 5 pass on `5826d9b0`, 5 of 5 on `2e6bb806` and 1 of 1 on `d4084a38`. (Runs 2–5 started after AM1's change
  to the (ii) check, which does not touch this clause.)
- **With the CPU slowed** through CDP `Emulation.setCPUThrottlingRate`, at 4 and 8, on `5826d9b0` and `2e6bb806`:
  4 of 4 runs pass. Every node selection passes, step 13's Enter on the thing node included.
- **The focus timeline.** I recorded the focus every 10 ms for 1.5 s after `focus()` and before the key. It stays
  on the node every time (`evidence/s274-not-reproduced.txt`).
- **What CI's detail says.** The focus was on BODY. That means the node, or the details, had left the DOM while the
  runner was busy: a render raced the key press or the read.
- **What the harness did.** It pressed the key without checking that the node held the focus, and it judged the
  state 150 ms after the press. CV-O2 *Selecting a node* sets no time, and V-O1 judges what selecting does, not how
  fast it does it.
- **Classification: a harness defect.** The check imposed a timing the clause does not state. On this evidence
  there is no page defect: the page did what the clause says every time locally, slowed down included. If the
  failure comes back with the fix below in place, I will treat it as possibly the page's.
- **The fix (`zSelect`).**
  - The key is pressed only once the node holds the focus. If a render took the focus, the node is focused once
    more (counted, `zRefocused`).
  - The state is read until it holds, for up to 2 s (counted, `zSelectLate`).
  - A page that leaves the focus elsewhere still fails.
  - Neither counter fired in any local run.

## AM3. Results after both fixes

- **Recorded set `9d11691`** (sessions 230 and 274) passes on `5826d9b0`, `d4084a38` and `2e6bb806`
  (`judge-am/fixed/9d11691-*`, and `5826d9b0/v-o/9d11691.*`).
- **On `5826d9b0`, all 26 recorded sets pass, with the pins:**
  - 10 of 10 pins pass, and Q-M7-1 A passes within m4.
  - `splitElsewhereAboutOther` fires only in `9d11691`.
- **The drop-confirm control (116cde0) is still caught:** "acts as performed" fails 5. Nothing else fails.
- **A fresh draw, `judge-am-5826d9b0`, 120 sessions:** V-O1, V-O2 and V-O3 pass 120 of 120 (4,786,087 checks).
  There was no unknown text and no quoted text missing.
- **Self-test:** `SELFTEST OK`, 12 of 12.
- The pages' hashes were the same before and after (`judge-am/hashes.txt`). Evidence is in `judge-am/` (JSON
  gzipped).

There is no page defect, so nothing reaches U1–U5.

# Task AN: independent checks for the registrar's decision round of 2026-12-20

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-an`, from prop-008 `cb874f7`. Two helper agents of the judge
wrote the H-O1 scenes and the V-O1 clauses under the same rules. No builder file or worktree was read, and no fixture was
made. Page `5826d9b0` (sha256 `5826d9b0…d200`) had the same hash before and after every run. Evidence is in
`judge-an/` (JSON gzipped).*

## AN1. H-O1 scenes (`harness/h-o1.mjs`, block "Task AN"): 15 checks; on 5826d9b0, 7 fail and 8 pass

**The ruling changes the page, so the check must fail. It does:**
- **W-PRO8-Δ31** (Q-M8-6 C). Name reads `Rejected by` after Reject thing; it should still read `Accepted by`.
- **W-PRO8-Δ33 (a)** (Q-M8-13, merge). There is no `Open after the merge: …`, no `data-reopened`, no node status and
  no outcome.
- **W-PRO8-Δ35 (a)** (P-Q1). Undo merge is enabled, with no `undo-merge-blocked`.
- **W-PRO8-Δ36** (Q-M8-4). After Reconsider of the uncovered type, Cost Center's chooser goes from 12 options to 1.
- **Q-M8-7 placement (judge, Task AN)** (CV-O2 *Where an act on a thing is made* (iii), as Q-M8-7 A governs).
  - The scene builds its replies from the page's prompt.
  - B's block shows the confirmation, and the page shows 2 confirmations, not 1.
- **Two scenes stop at an earlier step, not at their ruling:**
  - **W-PRO8-Δ34** has no Split… on the known block, which holds only Cost Center. See AN-Q1.
  - **W-PRO8-Δ38** cannot merge: the Merge dialog on B's t1 offers no choice for A's t1. See AN-Q2.

**Already so, so the check must pass. It does:** W-PRO1-Δ38 (Q-M8-3); W-PRO8-Δ32; Δ33 (b) and (c); Δ35 (b) (the
control); Δ37 (a) and (b).

**The full H-O1 run:** 130 of 137. Exactly the 7 new checks fail. **H-O3:** 25 of 25.

## AN2. W-CS6-Δ107 (`tools/run-witnesses.mjs`)

Three checks: (a), (b) and the control (c). R_B is written by C-S4 at the run. They pass on the current CLI, since
Q-M8-3 A is already so there. The runner: 644 pass, 0 fail.

## AN3. V-O1's 2026-12-20 sentence, and V-Q1 (`harness/props/v-o10.mjs`)

The new clauses, with failures across the 27 recorded sets / the fresh draw `judge-an-5826d9b0` (n 120):
- **Reject thing's scope** (`anRtScope`, Q-M8-6 C and Q-M8-8 A): 57 / 55 fail. The ruling changes the page.
  - The page still rejects carried attributes whose record is about another thing, and acceptances about another
    thing.
  - The old either-outcome admissions are removed.
- **No E-ACC-ABOUT left on an attribute Reject thing reached** (`anRtAbout`): 2 / 1 fail. These are all carried
  attributes that no reply covers (AN-Q8).
- **Reopened items** (Q-M8-13): `anReopenText` 165 / 63, `anReopenAgree` 295 / 103 and `anReopenNoAttr` 165 / 63
  fail. The ruling changes the page.
  - `anReopenSaved` and `anReopenUndo` pass.
  - `anReopenPrompt` is not reached.
- **P-Q1** (`anUndoBlocked`): 152 / 78 fail. The ruling changes the page.
- **Q-M8-7 acts** (`anQ87Acts`): pass, 12 checks. **Single confirmation** (`anQ87Conf`): not reached.
- **Y-Q1** (`anY1`): not reached.
- **Z-Q2 to Z-Q4, A only:** pass. `anZQ4` is not reached.
- **Q-M8-4** (`anQ84`): **passes 146 of 146, which contradicts Δ36.** That state is ruled to change, so the clause
  should fail where it is reached. The helper agent is reconciling this. **Open: this clause is not yet trusted.**
- **V-Q1** (`vq1`): G2's project sessions save at their end and open the saved SDD.
  - Agreement (`anVQ1Agree`, H-O3's `cv04Check`): recorded sets 5/0, fresh 23/1. The 1 is fresh session 89, on
    "No relation" quoting (AN-Q9).
  - Purity (`anVQ1Pure`): 29/0, with 526 links followed and 474 details toggled.

**Regression.**
- No other clause changed its result. The Q-M8-6 and Q-M8-8 admissions and the old Q-M8-13 clause are removed by the
  ruling.
- The pins pass 11 of 11.
- The control is still caught: "acts as performed" fails 5, and 3 new deliberate failures of the scope clause appear.
- The self-test passes, 12 of 12.
- The random draws are unchanged, apart from recovery acts appended to two project sessions.

## AN4. Questions (no answer assumed)

- **AN-Q1, W-PRO8-Δ34's Split…** Should **Split…** list a carried, uncovered attribute that the block does not
  show? A: yes, so the page is at fault. B: no, so Δ34 needs restating.
- **AN-Q2, W-PRO8-Δ38's Merge dialog.** "the other things of the review" — does that include another shown reply's
  thing? A: yes, so the page is at fault. B: no, so Δ38 needs restating.
- **AN-Q3, Q-M8-7 placement while the survivor is undetermined.** Does it apply? A: yes, as scripted. B: only once
  the survivor is determined.
- **AN-Q4, the order of {fields} in P-Q1's text.** A: any order. B: the order made.
- **AN-Q5, Reject thing on a split's block and a reopened carried attribute the split moved.** A: not reached.
  B: reached.
- **AN-Q6, a reopened item already covered by a reply.** Is it in the next Build prompt's `--keys`?
- **AN-Q7, Reject thing on an attribute already rejected on a reply about T.** A: left as it is. B: rejected again
  under the new name.
- **AN-Q8, a carried attribute that (b) reaches but no reply covers.** It stays "reconsidered", so the save refuses
  E-ACC-ABOUT. That contradicts "(b) reaches every carried attribute that would otherwise make the save refuse".
  A: write it open. B: the clause covers only rejected items.
- **AN-Q9, the saved view's `sdd:NoRelation`.** Is "No relation" a quoted value or fixed text?

# Task AO: the checks of Task AN adjusted to the second settlement of 2026-12-20 (S1 to S11)

*Written by the SDD judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar and product owner. Worktree `m8judge-an`, branch `p8-m8judge-an`. prop-008 `1ae63e0` is merged in.
The checks follow `spec/sdd-operator.md` ("2026-12-20, second settlement, S{n}"), `harness/UI-CONTRACT.md` (the two new
rows) and `m8/spec.md` (*Second settlement*). No builder file or worktree was read, no fixture was made, and no helper
agent was used. Page `5826d9b0` (sha256 `5826d9b0…d200`) had the same hash before and after every run. The evidence is
in `judge-ao/`, with JSON gzipped. `judge-ao/tools/cmp.py` and `agg.py` compare AN's results with AO's, using
`git show 2f18024:harness/props/v-o10.mjs` for AN's clause names. Their output is `compare-an-ao.txt` and
`summary-an-ao.txt`.*

## AO1. anQ84 (Q-M8-4): AN's "146 of 146" was vacuous

The uncommitted diagnostic (`q84Probe`) was reverted unrun. As written, it could only find a state that the draws had
already made.

AN reported that V-O1's `anQ84` passed 146 of 146. That pass was vacuous:
- no draw reached W-PRO8-Δ36's state (a carried type with no decision and no covering reply, and an attribute it owns
  showing the Relation chooser);
- so the chooser comparison compared no chooser.

**The change.** The clause now judges an act only when an attribute owned by the type shows the chooser before it. Any
other act is counted as `q84NoChooser` and not judged.

**On 5826d9b0, `anQ84` is not reached:**
- 0 judged in the 26 recorded sets, the pins or the fresh draw;
- `q84NoChooser`: m4 9, the fresh draw 60.

**Q-M8-4 is carried deterministically by H-O1's W-PRO8-Δ36,** which fails on 5826d9b0 as the ruling requires.

## AO2. H-O1 (`harness/h-o1.mjs`, block "Task AO"): 139 checks, 9 fail

**Changes:**
- AN's W-PRO8-Δ34 scene is removed. In its place are **W-PRO8-Δ34 (a)** and **(b)**, as restated under S1, on
  `minimal/sdd.jsonld`, `prompt-chain.txt` and `proposal-chain.txt`. (b) holds Keep as carried, the reopened Reconsider
  line (S4), and Build prompt before and after Clear decision on the split (S8).
- A judge-local scene, **S4 merge forms**, is added in W-PRO8-Δ33's state. It walks Keep as carried, then Accept, then
  Clear decision, then Keep as carried, then Undo merge. It reads CV-O2's reopened Keep as carried, Clear decision and
  Reconsider lines, and the carried Reconsider line after the undo.
- W-PRO8-Δ38 (S2) and the Q-M8-7 placement scene (S6) are kept as scripted.
- No H-O1 scene reaches S5 (an undetermined merge over a carried record) or S7 (a split that moves two fields the merge
  brought). V-O1 judges both.

**The new checks fail because the rulings change the page:**
- **W-PRO8-Δ34 (a).** The scene's state is now reached: the Split dialog lists Name and Cost Center, and the split is
  made. Name still reads the Reconsidering text. It has no `data-reopened`. Its cells read `Nothing selected.` with
  `Save SDD lists it as open.`. Its node reads `carried from the previous SDD, reconsidered`. It shows no outcome, and its
  Keep as carried line is the carried form.
  - Already so on the page: the save (open `[Name]`, ot:Organization byte-identical, Cost Center about ot:Organization),
    and Undo merge enabled.
- **W-PRO8-Δ34 (b).**
  - After Keep as carried, Name reads `Accepted by Aaron Damiano`.
  - Its Reconsider line is the carried form.
  - The next prompt's DATA block holds only `ot:Organization`, with no line for Name (S8).
  - Already so: the restore after Clear decision on the split, the second prompt, and the eight acts.
- **S4 merge forms.** The carried texts and lines are shown throughout. After Clear decision, Cost Center reads
  `Carried. …`.

**Unchanged:**
- The other six failures are AN's: Δ31, Δ33 (a), Δ35 (a), Δ36, Δ38, and Q-M8-7 placement.
- Δ38 still stops at the dialog, which has no choice for A's t1. Under S2 that is the page's fault.
- All other scenes pass as in AN: 130 pass.

**H-O3:** 25 of 25. It now carries S11 (below).

## AO3. V-O1 and V-Q1 (`harness/props/v-o10.mjs`; `harness/h-o3.mjs` for S11)

**The clauses:**

| Ruling | Clause | Change |
|---|---|---|
| S3 | `anRtScope` | None needed: AN's model already left a moved carried attribute with no decision out of both Reject things' reach |
| S4 | new `aoReopenEffect` | The reopened Reconsider and Keep as carried lines, wherever those buttons are shown. The reopened Clear decision line on a carried attribute with a decision whose clearing would leave it reopened, computed with that decision removed. The six lines are added to RV-O1's fixed texts (V-O3) |
| S5 | new `aoUndet` | Under a standing merge whose survivor is undetermined (not refused by F3, and no split moving the item): no `data-reopened`, the carried value with the carried source, the carried node status, the carried effect lines, no reopened outcome |
| S7 | `anUndoBlocked` | `{fields}` in skeleton order. Until now any order was admitted |
| S8 | `anReopenPrompt` | A reopened item that a reply covers is judged too |
| S9 | `anRtScope`'s "already rejected" | Under another name: `Rejected by {name typed}`. Under the same name: unchanged. New `aoRtRepeat`: by the same name on the same reply, no act among Reject thing's acts. Same name on another reply: AO-Q1, counted |
| S10 | `anRtAbout` | Only attributes that a validated reply covers at the act |
| S11 | `cv04Want` / `cv04Check` (V-Q1 and H-O3) | `No relation` is not a quoted element of the row. The details' `Saved relation` line quotes only `sdd:NoRelation` |

**Failures (pass/fail), over the 26 recorded sets / the fresh draw `judge-ao-5826d9b0` (n 120):**

*The ruling changes the page:*
- **`aoReopenEffect`** (S4): 0/267 in 21 sets / 0/167. The page shows the carried lines on reopened items.
- **`aoUndet`** (S5): 70/92 in 6 sets / 52/42. Under an undetermined merge, the page shows `Nothing selected.` with
  `Save SDD lists it as open.`. S5 says this is the page's fault.
- **`anRtScope`** (S9): 163/63 (AN 169/57) / 59/20.
  - Six new failures, three each in 620b72b and bf82236, all "another name". The page leaves `Rejected by Alice` where
    S9 requires `Rejected by Bob`. AN admitted either outcome.
- **`anUndoBlocked`** (S7): 863/152 / 799/106. Unchanged: the page shows no blocked text, so word order is never reached.

*Already so on the page:*
- **`aoRtRepeat`** (S9): 62/0 / 22/0.
- **`anRtAbout`** (S10): 208/0 / 256/0. AN's 2 m4 failures and 1 fresh failure were uncovered attributes; they are no
  longer judged (`rtAboutUncovered`).
- **`anVQ1Agree`** (S11): 5/0 / 24/0. AN's fresh failure, session 89, was the `No relation` quoting.

*Not reached:*
- `anReopenPrompt` (S8, still no Build prompt after a reopening in the draws). H-O1's Δ34 (b) judges it.
- `anQ84` (AO1).
- Unchanged from AN: `anQ87Conf`, `anY1`, `anZQ4`.

**Regression:**
- **Unchanged clauses.** In the recorded sets, apart from the clauses above, no clause changed its result
  (`compare-an-ao.txt`). The exit codes are AN's, except m8-m-b, which now fails on `aoReopenEffect`.
- **620b72b.** Its first run, with five browsers running, hit one harness exception: a click timed out behind a dialog
  backdrop in session 53. Rerun alone, it has none (`620b72b-first-run.*` is kept). The AO harness makes no page action
  that AN's did not.
- **Pins:** 10 of 10, and Q-M7-1 A within m4.
- **The control** is still caught: "acts as performed" fails 5, as in AN.
- **Self-test:** `SELFTEST OK`, 12 of 12. The Task Z slices are unchanged.
- **Witness runner:** 644 pass, 0 fail, the same output as AN's, with W-CS6-Δ107.
- **The fresh draw** has one failure of an unchanged clause. It existed before AO, and it is open:
  - **AO-F1, fresh session 103.** "Acts as performed: every Clear decision with the act it clears" fails 2.
  - The sequence: a split of t4 is made, then t4 is merged with the known thing `th:…a-b-c-10`, and then the split is
    cleared.
  - The exported `clearSplit` names `{"key": "th:…a-b-c-10"}`. The model wants the thing split (its report and `t4`),
    or a thing merged with it.
  - Under AN's harness (2f18024) the session fails in the same way, so this is not from AO's changes.
  - Task M's reading is that a split's acts name the thing split as made, never a key. By that reading the page is at
    fault. But the harness's "merged with it" admission compares only an `id`, never a known `{key}`, and Q-M8-11 is open.
  - So it is not classified here. It needs its own task (`fresh-session103-under-*-harness.*`).

## AO4. Questions (no answer assumed)

- **AO-Q1, S9: the same name, another reply.** S9 settles a repeated Reject by the same name on the same reply (nothing
  changes, no act) and by another name (a new decision). Reject thing may reach an item already rejected by the same
  name on another reply: the reply it takes now is the latest one that covers the item, not the one it was rejected on.
  - The text does not say whether this changes nothing or is a new decision, with an act and the click's time.
  - The decision text is the same either way. Both are admitted, and counted:
    - m4: 2, each with an act recorded;
    - the fresh draw: 2. One reached the act comparison, with an act recorded.

# Task AP: final verification on the decision round's candidate `ff4167b8`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron Damiano,
registrar and product owner.*

*Setup:*
- Worktree `m8judge-ap`, branch `p8-m8judge-ap`, from `e9ec9ee`, with prop-008 `a91b8b4` (the third settlement) merged in.
- The page `C:/Users/aaron/sdd-wt/pages/ff4167b8/dist/index.html` (sha256 `ff4167b8…680a`) had the same hash before and
  after every run.
- The page was loaded only in Playwright's Chromium. No builder file or worktree was read, no fixture file was made, and
  no helper agent was used.
- The evidence is in `judge-ap/`, with JSON gzipped.
- `judge-ap/tools/cmp.py` and `agg.py` compare AO's results on 5826d9b0 with AP's on ff4167b8. Their output is
  `compare-ao-ap.txt` and `summary-ao-ap.txt`.

## AP1. The ruled checks: every one that AO showed failing on 5826d9b0 now passes

**H-O1, full:** 139 of 139 pass (`h-o/h-o1-full.txt`):
- W-PRO8-Δ31;
- Δ33 (a);
- Δ34 (a) and (b), restated;
- the S4 merge forms;
- Δ35 (a);
- Δ36;
- Δ38 (the dialog now offers A's t1, as S2 requires);
- Q-M8-7 placement.

**V-O1 over the 26 recorded sets, pass/fail, with AO's results on 5826d9b0 for comparison** (the per-set table is in
`summary-ao-ap.txt`):

| Clause | AO on 5826d9b0 | AP on ff4167b8 |
|---|---|---|
| `aoReopenEffect` (S4) | 0/267 | 303/0 |
| `aoUndet` (S5) | 70/92 | 133/0 |
| `anUndoBlocked` (S7, P-Q1) | 863/152 | 1138/0 |
| `anRtScope` (S9) | 163/63 | 235/11 |
| `anReopenAgree` | 0/295 | 357/2 |
| `anReopenNoAttr` | 0/165 | 208/0 |
| `anReopenText` | 29110/165 | 29175/40 |

- **S7's word order is now reached.** The page shows P-Q1's blocked text: `undoDepends` 134, and each blocked state's
  `{fields}` is in skeleton order.
- **The remaining failures** of `anRtScope`, `anReopenText` and `anReopenAgree` are in AP3 (a carried item about "record")
  and AP4.
- **Unchanged:**
  - `aoRtRepeat`, `anRtAbout`, `anVQ1Agree` and `anVQ1Pure` still pass.
  - `anReopenPrompt` is now reached once, and passes.
  - `anQ84` is still not reached (`q84NoChooser` 90). H-O1's Δ36 carries Q-M8-4, and it passes.

## AP2. The third settlement (T1, T2) and J-M8-18

**The harness changes** (`harness/props/v-o10.mjs`, `harness/h-o1.mjs`):
- **T1, new clause `apRtAnother`.** A Reject by the same name on a rejected item, when the reply it now takes is not the
  one it was rejected on, is a new decision with an act. This holds for a plain Reject (the decision held before the act
  now goes with it) and for Reject thing's per-item rejects (AO-Q1, which until now was only counted).
- **T2, new clause `apClearSplit`.** A clearSplit act clears a Split act, and names that act's thing as made. For a
  clearSplit that does so, the old "or a thing merged with it" reading is superseded.
- **The H-O1 scenes `W-PRO8-T2`.** They take T2's own case on the witness fixtures, in two forms:
  - split t1 of a reply, merge t1 with a known thing (Merge with… on t1's block, or on the known block), then Clear
    decision on the split;
  - the reply is built in the scene from `minimal/proposal-org-cc-new.txt`, with Name added about its t1. No file is made.

**J-M8-18 is withdrawn: it was a harness defect, my AO-F1 classification was wrong, and the page is right.** The evidence,
in page terms, is in `judge-ap/j-m8-18/`:
- In session 103, Split… was pressed on the known thing K's own block, so the Split act names `{key: K}`.
- Merge with… was then pressed on K's block, choosing t4. The split block then reads `Split from t4`.
- The clearSplit names `{key: K}`, `clears` the Split act.
- AO's model took the relabelled block for the thing split. AO-F1's description ("a split of t4") was therefore mine,
  and wrong.

**On ff4167b8:**
- `apClearSplit` passes 55 of 55 in the recorded sets, including clearSplits after a merge with a known thing.
- `W-PRO8-T2` passes in both forms, on ff4167b8 and on 5826d9b0.
- No regression for J-M8-18 can fail on ff4167b8.

**T1 on ff4167b8: 4 failures, a page defect.** The page records no act where T1 requires one:
- `b6cd6c4` session 83: a plain Reject by Bob on `at:Laptop 0/a~1b~0c`, rejected by Bob on reply `74a9f70f` and now
  taking `b437b9d2`;
- `1f1e129` session 268: Reject thing's reject of an item already rejected by the same name on another reply.

Elsewhere such acts are recorded: 12 plain and 13 through Reject thing.

## AP3. New failures on ff4167b8, in two families that 5826d9b0 never reached

The exit codes:
- AO: 23 of 26 sets failed.
- AP: 15 of 26 fail. These are clean: 05d260d, 135afc1, 26208d3, 5274a24, 704f416, aa968a3, ff6126c, m8-m-a, m8-m-b,
  m8-o-a, m8-p-b.

But ff4167b8 fails clauses that AO never failed (`compare-ao-ap.txt`).

**(a) Merges across sections: page defect (`dup`); the rest of the family is not classified one by one.** S2's Merge
dialog now lists other sections' things, so draws and the UAT-3 chain pins make cross-section merges for the first time.
On 5826d9b0 the pins never made one (`zChainNoEarlier` 1).
- **The pin `UAT-3 chain (1)`**, a scripted session on the witness fixtures (`evidence/uat3-chain-1-ff4167b8.*`):
  - t2 is merged into t1 in reply `8b2e8bcb`;
  - reply `370ae374` (`proposal-things-mappings-first.txt`) is pasted;
  - Merge with… is pressed on its t2, choosing the earlier t1.
- **After that merge, section `370ae374` shows:**
  - two blocks with `data-thing="t1"` `data-report="370ae374…"`, one holding `ot:Organization` and Name, one empty;
  - t2, merged away, in its own block, still holding Cost Center.
- **That breaks:**
  - J-M6-6 C (`dup`: 41 in the pins, 103 in the sets);
  - Q-M7-1 A (`survivorSection` 144, `madeIn`);
  - Q-M7-3 B (`noteBlock` 31);
  - the planned structure (`zStructure`, its figure listing the cost center twice).
- **The pins:** 8 of 10 pass. Q-M7-1 A also passes within m4. The chain pins (1) and (2) fail.
- **Two blocks of one thing in one section** is wrong whatever the model says. The other clauses of the family follow the
  same states. But the harness's model of cross-section merges has had no exercise until now, so I do not classify them
  one by one:
  - `survivorSection`, `noteBlock`, `madeIn`, `oneNote`, `zStructure`;
  - RV-O4's row placement (`3104635` session 38);
  - Go to (`116cde0` session 152);
  - `splitElsewhere` (`9d11691`);
  - a clearConfirmation's report (`bf82236` session 123).

**(b) A split reopens a carried attribute whose carried record is about "record" or `null`: page text undefined; a
question.**
- The cases are in 116cde0, 2ed987e, 4ab8a6e, b6cd6c4 and bf82236. One example is `at:Laptop 0/Notes` in b6cd6c4 session
  265.
- The page reads `Open after the split: the previous SDD's acceptance by … is about — (—), and the split moves this
  field to a new thing. …`.
- That breaks:
  - V-O3, because `—` is quoted but is no reliance text (78);
  - "the decisions shown are exactly those held" (42);
  - `anReopenText` (40).
- The model holds such an item not reopened: CV-O3's condition reads "its carried record is about a thing … or one of
  those splits moves it", and R-S39 lets a split name only attributes about its thing in the SDD being written.
- **AP-Q1 (no answer assumed):** is a carried attribute about "record" or `null` that a split moves reopened? If it is,
  what is `{thing}` in its text? Either way the page's `— (—)` is no text of CV-O3.

**(c) Reject thing reaches an attribute that a merge reopens: page defect.** CV-O2 says (S10): "A carried attribute
that a merge or split reopens … is written to `open`, about no thing, and (b) does not reach it."
- **Where:**
  - `2ed987e` session 237;
  - `7a63e30` session 176;
  - `judge-af` session 22;
  - `m8-p-a`.
- **What the page does:** Reject thing on a known block changes an item that reads `Open after the merge: …` to
  Reconsidering, and exports no act for it.
- **What fails:**
  - `anRtScope` ("as ruled: none");
  - "acts as performed: one act per act-performing action" (12, the reconsider with no act).

**S9, "another name", still a page defect, as in AO:**
- **Where:** `bf82236` session 123.
- **What the page does:** after Reject thing by Bob, it leaves `Rejected by Eve <b>x</b>`.
- **What S9 requires:** `Rejected by Bob`.

**Unclassified, each one session:**
- **`1f1e129` session 56:**
  - Reject thing on t2 changes `ot:…rack-0-0` from `Accepted by Ж. Тестер 😀` to `Rejected by Aaron Damiano`.
  - It leaves an item about t2 accepted.
  - The saved SDD holds that item.
- **`m8-p-a` session 25:**
  - The Split dialog shows `Choose some but not all of the attributes about this thing.`, a text that no fixed list
    holds.
  - No split is made, though the draw chose a proper subset of the dialog's boxes.

**One harness defect, fixed.** The v1.0 clauses "a merge changes no decision" and "a split changes no decision" predate
Q-M8-13 A:
- A merge or split that reopens an item changes its text to CV-O3's `Open after …` by rule.
- Such an item is now passed over there (`apReopenExempt` 94), and `anReopenText` judges it at the same observation.
- The first pass, on the harness as merged (`ff4167b8/v-o/first-pass-e9ec9ee/`: m4, b6cd6c4, 620b72b), shows the defect.

## AP4. Regression

- **The control** is still caught: "acts as performed" fails 5, as in AO.
- **Self-test:** `SELFTEST OK`, 12 of 12.
- **Witness runner:** 644 pass, 0 fail.
- **H-O3:** 25 of 25.
- **H-O2:** 3 of 3.
- **The pins:** 8 of 10 (AP3 (a)).
- **The fresh draws, n 120, no crash:**

  | Seed | V-O1 | V-O2 | V-O3 |
  |---|---|---|---|
  | `judge-ap-ff4167b8` | 100/120 | 120/120 | 116/120 |
  | `judge-ap2-ff4167b8` | 99/120 | 120/120 | 114/120 |

  - **The ruled clauses pass** (`summary-ao-ap.txt`):
    - `aoReopenEffect` 222/0 and 178/0;
    - `aoUndet` 178/0 and 180/0;
    - `anReopenNoAttr` 144/0 and 140/0;
    - `anUndoBlocked` 980/2 and 1076/0.
  - **Every other failure falls in AP3's families (a), (b) and (c)**, or is T1 (`apRtAnother` 4 in the first draw: Reject
    thing's per-item reject with no act), with these exceptions:
    - `judge-ap-ff4167b8` session 18: Undo merge stays enabled, with no blocked text, while a split of t1 moves two
      attributes the merge brought (P-Q1). This is unclassified.
    - `judge-ap2-ff4167b8`: "an act changes decisions only for the keys it names" (5) and `rtScope` (4), like `1f1e129`
      session 56. These are unclassified.
- **Session 103** of `judge-ao-5826d9b0` on ff4167b8: V-O1 fails only `survivorSection` (8, family (a)). No act clause
  fails, and `apClearSplit` passes 4 of 4.

## AP5. Can ff4167b8 reach the walkthrough's U1–U5?

**Not in what the walkthrough shows.**
- **The replay.** U1–U4 were replayed in single-file mode on 5826d9b0 and ff4167b8 (`evidence/u-probe-*`, by a
  temporary copy of H-O1, deleted):
  - U1 step 1;
  - U1 steps 2–3 and U2 (the v2 rerun from `minimal/sdd-things.jsonld`, Reconsider, the reply, the two Accepts and the
    save);
  - U3 (state 2's steps, the refused save, Reject, Clear decision);
  - U4 steps 1–6 and 7–8.
- **What it read:** at each of 26 states, the text in view and the whole page's text (closed details included). Both
  are identical on the two pages. The saved SDD is identical with times normalized, and no item is `data-reopened`.
- **The only difference** is the saved file's name, which carries the time.
- **U5 shows `full/sdd.jsonld`, which holds no `sdd:NoRelation`**, so S11 does not reach it. H-O3's W-PRJ-Δ17 to Δ21 pass.
- **The rulings need states the walkthrough does not make:**
  - a carried item under a merge or split (U4 is made in New SDD drafts);
  - a split that depends on a merge (U4's merge and split are in separate drafts, so P-Q1's blocked Undo merge is not
    reached);
  - a merge across sections (U4's dialog has one choice, in one section).
- **The limit is as in AI and AK:** single-file mode and the H-O1 fixtures, not the walkthrough's two projects.

**So no part of U1–U5 needs repeating for ff4167b8.** AP3 (a) and (b) are not reached by the walkthrough.

# Task AR: the fourth settlement (V1, V2), the T1 fixes, J-M8-19 withdrawn, and the final verification on `19c068c2`

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron Damiano,
registrar and product owner.*

*Setup:*
- Worktree `m8judge-ar`, branch `p8-m8judge-ar`, from prop-008 `633780f` (the fourth settlement). The first harness commit is
  `e49192b`; prop-008 `3026652` (J-M8-19 withdrawn; page `19c068c2`) is merged in at `22624fe`. The harness changes
  made during the runs (AR3: `v2RefK`, `arReopenedPageOnly`, AR-Q1) are in this section's commit.
- The pages were loaded only in Playwright's Chromium, as built HTML files:
  - `ff4167b8` (`C:/Users/aaron/sdd-wt/pages/ff4167b8/dist/index.html`, sha256 `ff4167b8…680a`);
  - `19c068c2` (`C:/Users/aaron/sdd-wt/pages/19c068c2/dist/index.html`, sha256 `19c068c2…cff6`).
  Each had the same hash before and after every run (`judge-ar/hashes.txt`).
- No builder file, record or worktree was read, no fixture was made, and no helper agent was used.
- The evidence is in `judge-ar/`, with JSON gzipped. `judge-ar/tools/fails.py` lists the failing clauses per set and
  page, and the watched clauses' totals; its output is `fails-ff4167b8-19c068c2.txt`.

## AR1. The two T1 harness defects (Task AQ), fixed

`harness/props/v-o10.mjs`:
- **The stale reply.** When Reject thing by the same name rejects an item again on the reply it now takes (third
  settlement T1), its text reads the same. The model now moves the item's decision to that reply, with the click's
  time (`arT1Moved`). Until now it kept the old reply, so a later repeat on that same reply was taken for "another
  reply" and an act was wanted that T1 does not require (`b6cd6c4` session 83, `1f1e129` session 268).
- **Scope from the wrong reply.** Reject thing's scope (`rtScopeAN`) now reads a rejected item's `about` from the proposal
  shown for it (CV-O2: the latest validated reply that covers it), not from the reply it was rejected on
  (`arRejectedAboutLatest`). This was the S9 "another name" case (`bf82236` session 123) and the Task AQ T1 fresh-draw
  cases.

On `ff4167b8`, `apRtAnother` (T1) and `aoRtRepeat` (S9) now pass in every set and fresh session where they failed in
Task AP. Over the 13 sets rerun there, `apRtAnother` passes 12 of 12 and `aoRtRepeat` 191 of 191
(`compare-ap-ar.txt`). **So T1 does not fail on `ff4167b8`:** Task AQ showed its four AP failures were harness
defects, and with the fixes the page passes. It passes on `19c068c2` as well.

## AR2. H-O1

**The changes** (`harness/h-o1.mjs`):
- **W-PRO8-Δ38, restated as the spec now writes it:** a merge of A's t1 with the known `ot:Organization`, from
  `minimal/sdd-thing-ice.jsonld`. The Merge dialog on A's t1 holds the known ORG, every choice is known or of report A,
  and A's own t1 is not a choice. Then Reject thing on the block that shows the merge: ORG `Rejected by`, Name
  Reconsidering, Cost Center unchanged, and the acts `[reconsider Name, decide ORG reject]`.
- **New scene V1:** two replies (`proposal-things.txt`, then `proposal-things-mappings-first.txt`). On every block of
  both sections whose **Merge with…** is enabled, the dialog offers only known things and things of the block's own
  report, never the block's own thing, with each reply choice labelled `In Reply {h}` of its own reply.
- **New scene V2:** the Δ31 opening (`sdd-things.jsonld`, the v2 schema, Reconsider ORG and Name, paste
  `proposal-org-name-cc-known-a.txt`). On A's known block `th:at:Organization/Cost Center`, Split… moves Name, whose
  carried record is about `ot:Organization`. Name must stay as it was (no `data-reopened`, the same decision, cells and
  field status, no `— (—)`), Cost Center is not reopened, **Save SDD** downloads nothing, and the page shows
  `E-ACC-THING-ACT`.

**Results:**

| Page | H-O1 | Failing |
|---|---|---|
| `ff4167b8` | 141 of 143 | V1 (the dialogs list the other section's t1 and t2); V2 (Name gets `data-reopened="split"` and reads `Open after the split: … is about an organizational unit (Organization) …`) |
| `5826d9b0` (control, the three scenes only) | Δ38 and V1 pass | V2 (the cells change to `Nothing selected.` and `Save SDD lists it as open.`) |
| `19c068c2` | **143 of 143** | none |

`h-o/h-o1-full.*`, `h-o/h-o1-ar-5826d9b0.*`, `19c068c2/h-o/h-o1-full.*`.

## AR3. V-O1

**V1 (`arV1`).** On every Merge with… opened, each non-known radio's `data-report` must be the block's own section's.
- The draw is unchanged where no foreign choice is offered. Where one is, it draws among the allowed choices only
  (`arV1Redrawn`, `arV1OnlyForeign`: no allowed choice, Cancel). On a page that offers only allowed choices the draws are
  therefore exactly as before. On `ff4167b8`, every set whose draws differ from AP's was offered a
  choice from another section (`arV1Foreign` > 0), and every set offered none draws exactly as in AP
  (`compare-ap-ar.txt`: "changed with no other-section choice offered: []").

**V2 (`arV2`).** In the reopen model (`reopenModel`), a carried attribute with no decision that a split moves is not
reopened when its carried record is about `record`, about `null`, or about another thing not merged into the thing split.
- It must keep its carried text, have no `data-reopened`, and show no `— (—)`.
- One narrowing was found on `19c068c2` (`116cde0` session 152): t1 of a reply is the referent that a reply gives for
  the type whose key the carried record names. A save made now may write t1 as that key. That case stays unjudged, as
  before Task AR (`v2RefK`).

**J-M8-19, withdrawn and settled A by the text: my reading, from the spec alone, agrees.**
- CV-O2: a merge's survivor is **determined** only when "each of the two references resolves (… a known thing when the
  save carries it or an item accepted in this session names it again)".
- In `2ed987e` session 237, Reject thing on the known block rejects the type whose referent is the known thing the merge
  took, so the save no longer carries it and the survivor is undetermined.
- CV-O3 S5: "While a merge that would reopen it is undetermined, the save is refused (R-S39), so the item is not
  reopened and keeps its carried text."
- S10 and S3: a reopened attribute is reached by no Reject thing. So no decision of the item changes and no act is due.
- I found no text against it.

**The harness now follows that reading** (`RC.jM8_19`, restated):
- An item reopened before Reject thing is taken out of every scope set. That covers an item the page shows reopened
  where the model leaves the reopening unmodelled (`arReopenedPageOnly`; `066f6a8` session 212).
- After the act, the reopened condition is applied again to the decisions then held:
  - if the item is still reopened, it must read an `Open after …` text;
  - otherwise it must read its carried text and have no `data-reopened`;
  - for an unmodelled one, either.
- No act is wanted for it, and "acts as performed" and the act's scope pass it over (`p.extra.reoPre`).
- A rejected type now counts as an undetermined merge for S5 (`aoUndet` judges its carried presentation). Until now it
  was F3's alone and not judged.
- "An act changes decisions only for the keys it names" now also passes over a change from one `Open after` text to
  another (`7a63e30` session 176: the merge's text gives way to the split's), which `anReopenText` judges.

**AR-Q1 (for the spec delegate; open; the harness counts it apart, `arReopenedShownElsewhere`).** This is `9d11691`
session 230, failing on `ff4167b8` and `19c068c2` alike. Task AP put it in family (a); that was wrong, it is not a
cross-section merge.
- Step 4: Split… on the known `ot:Rack 🖥 0` moves `at:Rack 🖥 0/Start`, which is carried and not reconsidered.
- Since S3, Reject thing on the split's block no longer reaches Start. So Start stays carried and reopened:
  `Open after the split: …`. Its proposal shown is its carried record, about `ot:Rack 🖥 0` (CV-O2 *The proposal shown
  for an item*: "not reconsidered … its carried record").
- At step 24 a later reply covers Start about its own `t1`. The page shows Start in that section on `t1`'s block, and
  in no block `Split from ot:Rack 🖥 0`.
- CV-O2 (ii) puts "the attributes the split moved that are shown with another section's reply" in a block
  `Split from {thing}`. S10 says a reopened item is "written to `open`, about no thing".
- Task AM's reading (AM-Q1) assumed the proposal shown was the reply's, which it no longer is.
- **The question:** in the later section, is such a reopened item shown in `Split from K`, or on the reply's thing, as
  the page does? I assume neither. The check passes it over, counted; every other moved attribute is judged as before.

## AR4. The runs

**Pass/fail per set** is in `fails-ff4167b8-19c068c2.txt`. Exit codes are in `{page}/v-o/exits-final.txt`; `exits.txt` also
keeps the superseded runs. The first-pass outputs that showed the three harness defects of AR3 are in
`19c068c2/v-o/first-pass/`.

**Watched clauses, pass/fail.** For `19c068c2`: the 26 sets and the control, on the final harness. The two fresh draws ran
on the first AR harness; they are given below and are not in this table.

| Clause | `ff4167b8` (13 sets) | `19c068c2` (26 sets, control) |
|---|---|---|
| `apRtAnother` (T1) | 12/0 | 18/0 |
| `aoRtRepeat` (S9) | 191/0 | 285/0 |
| `arV1` | **31/47** | 112/0 |
| `arV2` | **0/32** | 97/0 |
| `jM8_19` (restated) | 18/0 | 24/0 |
| `aoUndet` (S5) | 167/0 | 230/0 |
| `anRtScope` | 159/0 | 230/0 |
| `dup` | 1894/0 | 3017/0 |

**`ff4167b8`**, the AR harness on 13 of the 15 sets that failed in Task AP (`ff4167b8/v-o/`):
- 12 of 13 fail, and 9d11691 passes.
- What fails is V1, V2, and V2's consequences: `anReopenText`, the planned structure (the node `open after the split`),
  and V-O3 quoted (`— (—)`).
- T1, S9, J-M8-19 and `dup` do not fail, and no cross-section merge is made. AP's family (a) does not arise once the
  draws offer none.
- The pins: 8 of 10 pass. The restated chain pins (1) and (2) fail only on `arV1`, because the page still offers the
  earlier reply's things.
- Three single failures came from the overloaded machine (memory near zero while 7 runs shared it):
  - `b6cd6c4` session 265: a click on **Merge with…** timed out under a dialog backdrop;
  - `2ed987e` session 126: a reconsider was taken for another item;
  - `m4` session 60 on `19c068c2`, below.
  Run again alone (`recheck/`), 265 fails only V1 and V2, 126 passes, and 60 passes.
- The other 13 sets were not rerun on `ff4167b8` (AR6). Task AP's runs of them stand for the clauses then in force.

**`19c068c2`**, every recorded set, with the pins (`19c068c2/v-o/`):
- **25 of 26 sets pass.**
- **`m4`** fails only in sessions 60 and 105 (`recheck/19c068c2-m4-s60-s105.*`): 60 is the timeout above, and in 105
  the page recorded a Clear decision the harness read too early. Both were under the load, and both pass when run alone.
- **The pins: 10 of 10 pass**, including the restated chain pins and Q-M7-1 A within m4.
- **The control** (`--control-drop-act confirm`, 116cde0) is still caught: "acts as performed" fails 5.
- **The fresh draws, n 120, no crash.** They ran on the first AR harness, before AR3's three fixes:

  | Seed | V-O1 | V-O2 | V-O3 |
  |---|---|---|---|
  | `judge-ar-19c068c2` | 117/120 | 120/120 | 120/120 |
  | `judge-ar2-19c068c2` | 114/120 | 120/120 | 120/120 |

  - **The failing sessions, run again with the final harness** (`fresh-recheck*`):
    - Sessions 2, 53, 55, 61, 100 and 118 pass. Each was the `v2RefK` case: the carried record is about the type's key,
      t1 is that type's referent in a reply, and the split is of t1 (`arV2RefK` counted 8 and 95).
    - Sessions 93 and 118 pass. Their Reject-thing failures were page-shown reopened items (`arReopenedPageOnly`,
      `arJ19Loose`).
    - Session 14 passes. A Clear decision on another item had been read under load.
  - **Session 113 of `judge-ar-19c068c2` still fails, and is unclassified:**
    - **What it does:** Confirm assessed on t2 (by `Ж. Тестер 😀`), a rejected paste, a merge of t1 and t2, a name
      change, Reject thing on t1, then Clear decision on t1's block. After that, the page still shows on t1 `Evidence and
      rationale assessed by Ж. Тестер 😀. …`, while the model holds no confirmation.
    - **What passes:** the exported acts pass "every Clear decision with the act it clears".
    - **It is the same on `5826d9b0` and `ff4167b8`** (`recheck/s113-*`), so it is not a regression of task 19.
    - **What I have not established:** whether t1 also held a confirmation of its own from before the trace's window.
      If it did, the model, which keys confirmations by block, would be wrong. I have not produced the clicks and acts in
      page terms; that is left open (below).

**H-O2:** 3 of 3. **H-O3:** 25 of 25. **The witness runner:** 644 pass, 0 fail. **Self-test**, on the final harness:
`SELFTEST OK`, 12 of 12 (`selftest.txt`). These are all on the tree with `3026652` merged.

**V1, V2 and T1, page against page:**

| Check | `ff4167b8` | `19c068c2` |
|---|---|---|
| H-O1 V1 | fail | pass |
| H-O1 V2 | fail | pass |
| V-O1 `arV1` | 31/47 | 112/0 |
| V-O1 `arV2` | 0/32 | 97/0 (final harness) |
| T1 (`apRtAnother`) | 12/0: **passes on both.** Its AP failures were harness defects (Task AQ), so with AR1's fixes there is no T1 failure on `ff4167b8` to show. | passes |

## AR5. U1–U5

The walkthrough's U1–U4 were replayed in single-file mode with Task AP's probe (`judge-ap/evidence/u-probe-scenes.mjs.txt`,
placed in a temporary copy of H-O1, then deleted), on `ff4167b8` and `19c068c2` (`evidence/u-probe-*`,
`tools/uprobe-cmp.py`).
- At all 26 states, the text in view and the whole page's text are identical, and no item is `data-reopened`.
- The saved SDD is identical with times normalized. The only difference is the saved file's name, which carries the time.
- U4's Merge dialog has one choice in its own section on both pages, so V1 changes nothing there.
- U5 is as in Task AP: `full/sdd.jsonld` holds no `sdd:NoRelation`, and H-O3's W-PRJ-Δ17 to Δ21 pass on `19c068c2`.
- Task AP showed `ff4167b8` identical to `5826d9b0` on these states. **So `19c068c2` reaches U1–U5 as `5826d9b0`
  did, and no part of the walkthrough needs repeating.**

## AR6. What is left

- **`judge-ar-19c068c2` session 113** (the confirmation after Clear decision on a merged block) needs its clicks and
  exported acts in page terms before it is classified. It is not specific to `19c068c2`.
- **AR-Q1** is open for the spec delegate.
- **The 13 `ff4167b8` sets not rerun** with the AR harness were left out because the machine was overloaded; `19c068c2`
  ran all 26. Two of them failed in Task AP, both in family (a), cross-section merges: `066f6a8` (`dup`, `survivorSection`,
  `noteBlock`, the planned structure) and `5046335` (`survivorSection`). V1 removes that family, and both pass on
  `19c068c2`.

# Task AS: session 113 in page terms, W-PRO8-Δ39, the fifth settlement's W1, and the reruns on `19c068c2` without load

*Written by the judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron Damiano,
registrar and product owner.*

*Setup:*
- Worktree `m8judge-as`, branch `p8-m8judge-as`, from prop-008 `05db801` (Task AR merged). prop-008 `31908d9` (the fifth
  settlement, W1: AR-Q1 settled B) is merged in at `f6d53f8`.
- The pages were loaded only in Playwright's Chromium, as built HTML files, **one browser process at a time** (Task AR's
  noise came from memory pressure):
  - `19c068c2` (`C:/Users/aaron/sdd-wt/pages/19c068c2/dist/index.html`, sha256 `19c068c2…cff6`);
  - `ff4167b8` (`C:/Users/aaron/sdd-wt/pages/ff4167b8/dist/index.html`, sha256 `ff4167b8…680a`).
  Each had the same hash before and after every run (`judge-as/hashes.txt`).
- No builder file, record or worktree was read, no fixture was made (reply C of Δ39 is written in the scene, as the
  spec directs), and no helper agent was used.
- The evidence is in `judge-as/`, with JSON gzipped.

## AS1. Session 113 of `judge-ar-19c068c2`: a harness-model defect, fixed

In page terms (`judge-as/s113-page-terms.md`, with the instrumented trace `s113-dump.jsonl.gz`; section `a7761f28`, no
previous SDD, so no item has `data-reopened`):
- step 3, **Confirm assessed** on t1 by `Ж. Тестер 😀`; step 8, **Confirm assessed** on t2 by `Dana Reviewer`;
- step 10, **Merge with…** on t2, choosing t1: the merged block shows Dana's confirmation and the note `t2 and t1 are to
  be merged; the key they will be saved as is not yet determined.`;
- step 12, **Reject thing** on t1; step 13, **Clear decision** on the merged block's confirmation: the block then shows
  Ж.'s confirmation.
- The acts exported after it: [1] confirm t1 by Ж.; [4] confirm t2 by Dana; [5] merge [t2, t1]; [6]–[14] the per-item
  rejects; [15] `clearConfirmation` of t2, `clears: 4`. The saves at steps 14 and 24 were refused, so no SDD was written.

**Classification, from the spec text alone: a harness-model defect.** CV-O2 Confirm assessed: "Clear decision undoes it",
and "The session holds one Confirm assessed act per thing, the latest". Act 1 (t1's) was never cleared, and V-O1 says
confirmations change "only on CV-O2 acts and only for what the act names". CV-O2 Merge with…: the survivor's block "alone
holds … any confirmation of either thing". So once act 4 is undone, the block rightly shows act 1. The model kept one
confirmation per block and lost act 1 at the merge.

**The fix** (`harness/props/v-o10.mjs`, `doConfirm`, `doClearConfirm`): each Confirm assessed act is also held per thing
(`M.confActs`); a Clear decision undoes the act whose text the block showed; if an act of a thing merged into the block
still stands, the latest is what the block shows next (counted `asConfStandsAfterClear`). Session 113 then passes
(`s113-run.*` before, `s113-fixed.*` after). While both acts stood, the block showed only the later one; that fits the
text and is not judged otherwise.

## AS2. W-PRO8-Δ39 in H-O1

A new scene, as the spec writes it: W-PRO8-Δ34 (b)'s steps to **Keep as carried** on Name, **Build prompt**, and reply C
written in the scene for the batch: each DATA line's mapping from `minimal/proposal-chain.txt`, except Name's `about`, a
new thing `t2` (`cco:ont00001180`, `the body whose name is registered`, evidence `["at:Organization/Name"]`, its own
rationale). Checked: in C's section Name is in `t2`'s block, reads Δ34 (a)'s `Open after the split: …` text, has
`data-reopened="split"` and **Accept** and **Reject** enabled; C's section has no `Split from ot:Organization` block; the
split's own section keeps that block with its **Clear decision** and no item; **Save SDD** writes `open`
`["at:Organization/Name"]`, mappings Cost Center and `ot:Organization` (byte-identical to `minimal/sdd.jsonld`'s), Cost
Center about `ot:Organization`, no thing from C; the request log is empty.

| Page | Δ39 | H-O1 in full |
|---|---|---|
| `19c068c2` | pass | **144 of 144** |
| `ff4167b8` | pass | 142 of 144: V1 and V2 fail, as in Task AR |

`judge-as/h-o/h-o1-*.{txt,json.gz}`.

## AS3. W1 judged in V-O1

AR-Q1's counted path (`arReopenedShownElsewhere`) is gone. Under W1 (CV-O2 (ii) as now written), for a split of a known
thing, each moved attribute shown in another section whose reply puts it about a thing other than the thing split (or a
thing merged with it) is judged (`RC.asW1`): it must be in that thing's block there, not in a block `Split from {thing}`,
and one the split reopens must read `Open after the split: …` with `data-reopened="split"`. Every other moved attribute is
judged by (ii) as before. `9d11691` session 230 now passes on both pages, with `asW1Judged` 1
(`judge-as/v-o/9d11691-s230-*`).

## AS4. The reruns on `19c068c2`, one browser at a time, on the final harness

All on the tree at this section's commit (`judge-as/19c068c2/v-o/`, exit codes in `exits.txt`, per-set clauses and the
watched totals in `fails-19c068c2.txt` from `judge-as/tools/fails.py`):

| Run | V-O1 | V-O2 | V-O3 |
|---|---|---|---|
| fresh `judge-ar-19c068c2`, n 120 | **120/120** | 120/120 | 120/120 |
| fresh `judge-ar2-19c068c2`, n 120 | **120/120** | 120/120 | 120/120 |
| the 26 recorded sets | every session passes (m4: see below) | all | all |
| control (`--control-drop-act confirm`, 116cde0) | 0/1: "acts as performed" fails 5, as it must | 1/1 | 1/1 |

- **No crash; no noise.** Every set passes in full, including `b6cd6c4`, `2ed987e`, `9d11691` (W1) and `116cde0`.
- **m4 with the pins:** the pins pass 10 of 10. In the first run, session 105 failed "acts as performed: each act with the
  time of the click" (8) and "no saved SDD holds a name or time that no act was made with" (2): every act's time was 1 to
  3 s before its click. The Windows time service stepped the system clock back by 1.49 s at 10:09:56.7Z, just before
  that session's steps (`judge-as/19c068c2/clock-steps-2026-12-21.txt`, the only clock change during the runs), so the
  page's clock and the harness's disagreed. Run again (`m4.*`), m4 passes 7 of 7 with the pins 10 of 10. The first run
  is kept as `m4-clockstep.*` and is left out of the totals. Not a page or harness defect.
- **Watched clauses, pass/fail, over the 26 sets, the control and both fresh draws:** `apRtAnother` (T1) 32/0, `arV1`
  286/0, `arV2` 313/0, `jM8_19` 44/0, `aoUndet` (S5) 464/0, `anRtScope` 432/0, `aoRtRepeat` (S9) 525/0, `dup` 10827/0,
  `asW1` 1/0, "a confirmation is the name and time of its Confirm assessed act" 150/0. Counted: `asConfStandsAfterClear`
  1 (in `judge-ar-19c068c2`, as in session 113), `asW1Judged` 1 (`9d11691` session 230), `arV2RefK` 556,
  `arReopenedPageOnly` 8.
- **H-O1:** 144 of 144 on `19c068c2` (AS2). **Self-test** on the final harness: `SELFTEST OK`, 12 of 12
  (`judge-as/selftest.txt`).
- H-O2, H-O3 and the witness runner were not rerun: their harnesses and fixtures are unchanged since Task AR (3 of 3,
  25 of 25, 644/0 on `19c068c2`), and `31908d9` changes no fixture.

**So on `19c068c2`, with the final harness and no load, nothing fails:** H-O1, both fresh draws of 120, all 26 recorded
sets and the pins pass, and the control is caught.

## AS5. What is left

- Nothing is open from Task AR: session 113 is classified and fixed (AS1), AR-Q1 is settled (W1) and judged (AS3), and
  the overloaded runs are replaced (AS4).
- AM-Q1 (whether such an attribute belongs in `Split from {thing}` instead) stays in the backlog, as W1 says; the harness
  judges W1's reading only.
- `ff4167b8` was not rerun beyond H-O1 and `9d11691` session 230; Task AR's runs of it stand.
