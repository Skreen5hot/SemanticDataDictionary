# prop-009: verification evidence for v2.0.0-rc.3

**From:** SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar and product owner).
**For:** the registrar's review before merging `prop-009` and deciding on v2.0.0.
**Branch:** `prop-009`. Closed out for merge approval at `9df2843` under the direction of 2026-12-20 (the first section
below). First returned at `2caa3fa` (2026-12-11); revised on the registrar's review and returned again
(2026-12-12); revised on the registrar's UX review and returned a third time (2026-12-12); revised on the review of
the save explanation and returned a fourth time (2026-12-12, the first section below).
Nothing is merged to `main`. Merge and release approval are held.

## Closeout under the registrar's direction of 2026-12-20

The direction ([`registrar-direction-2026-12-20.md`](registrar-direction-2026-12-20.md)) separates this v2 closeout
from the v3 work on `prop-008`. It asks for the two open rc.3 checks to be verified on the pinned rc.3 page, with who
performed them and how, and with automated evidence kept apart from the registrar's hand checks. Recorded by the SDD
orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction). Evidence is in
[`closeout-2026-12-20/`](closeout-2026-12-20/).

**The pinned page.** `47a82a54c264717327084a0bd1ddf57021b86b8a978b5aa511368c6043d70141`, 1,892,312 bytes. Built by
`node tools/build-site.mjs` from `2da0399` and again from `9df2843`, byte for byte.
`9df2843` changes only the acceptance workflow's checkout (below), so no product file has changed since `2da0399`.

### The two open checks

These are check 7 steps 3 and 4 of [`project/RC3-CHECK.md`](../../../project/RC3-CHECK.md): **Go to** the affected
item, and the notice clearing at the next checked reply.

| | Who, how | Result |
|---|---|---|
| **By hand** | The registrar, in his own browser, on `47a82a54…`, 2026-12-12 | Steps 1 and 2 passed: the refusal's reason is visible and clear beside **Save SDD**. **Steps 3 and 4 have not been performed by hand.** |
| **Automated: the judge's scene** | W-PRO1-Δ16, written by the judge (Claude, an agent) from the spec. Playwright's Chromium, single-file page, 1280 × 720. Run on the final tree by the orchestrator, 2026-12-20 (`closeout-2026-12-20/local/h-o1.txt`), and by GitHub on `9df2843` | Pass, in both runs. Scrolled to the top, the link `Go to ct:ot:Blade Server` brings the item into view, focused. **Reject** removes the notice. (b) Pasting the reply again and pressing **Check reply** removes the notice and the item's problem row. (c) Opening a schema removes it. (d) So does a refused opened file. |
| **Automated: the orchestrator's replay of check 7 as written** | Steps 1 to 4 exactly as the guide gives them, on the pinned page opened from disk (`file://`), with folder access absent so that the single-file page shows (as the judge's scenes do). Playwright's Chromium, 1280 × 720, 2026-12-20 (`closeout-2026-12-20/check7/`: script, log, screenshots) | Step 2: nothing downloaded, and the notice reads exactly the guide's text with **Go to ct:ot:Blade Server**. It is wholly in the viewport at the page's end. The decisions are unchanged. Step 3: from the top, the item is off-screen; after the link it is in view and focused, and its problem row has the same message. Step 4: after **Check reply**, there is no notice and no problem row. There were no page errors. |

None of the automated runs is a hand check, and none is recorded as one.

### Is the registrar's confirmation still required?

That is the registrar's decision. The automated evidence covers both behaviours exactly as check 7 describes them.
Every earlier hand check in this record was the registrar's own, and the record so far calls steps 3 and 4 "open:
not yet confirmed by hand".

If a hand confirmation is wanted, the request is **only check 7 steps 3 and 4**, about 4 minutes, done the same way
as steps 1 and 2 were. Repeat step 1 and step 2's **Accept** and **Save SDD** only to bring the notice back. No other
check is to be repeated.

### The required checks on the final branch (`9df2843`)

| Check | Result |
|---|---|
| GitHub acceptance on `9df2843` (`closeout-2026-12-20/ci-9df2843/`) | Pass: witnesses 283/283; H-O1 42/42; H-O2 3/3; H-O3 12/12 |
| GitHub release verification on `2da0399` (`closeout-2026-12-20/ci-2da0399/`; same product as `9df2843`) | Pass: V-S1 to V-S10 and V-O1 to V-O3, 0 violations, 0 incomplete; `pageSha256` `47a82a54…` |
| Local, on the final tree (`closeout-2026-12-20/local/`) | Witnesses 283/283; H-O1 42/42; H-O2 3/3; H-O3 12/12 |

**One CI configuration fix, `9df2843`.** GitHub acceptance on `2da0399` failed only W-PRJ-Δ7 and Δ8 (`git archive:
not a valid object name: v2.0.0-rc.2`). The workflow's default shallow checkout has no tags, so those scenes cannot
build the rc.2 page from its tag. Locally they pass. The checkout now fetches history and tags, as `prop-008`'s
workflow already does. No product file changed.

### For the merge decision

- **Ready for merge approval:** `prop-009` alone, at its head: `9df2843` and the commit of this closeout record, which
  changes only records. It contains no v3 work. J-M8-15 belongs to `prop-008`
  and does not concern this branch.
- **Merging `prop-009` into `main` updates the public page.** The Pages workflow publishes `main`, so the published
  page becomes rc.3, `47a82a54…`. Tagging `v2.0.0-rc.3`, or a v2.0.0 release, is a separate decision.
- **Open for the registrar:** whether steps 3 and 4 need a hand confirmation (above). Item 3 under "For the
  registrar's review" (the generator's `open` order) is backlog and predates prop-009.

## Revision after the registrar's review of the save explanation (2026-12-12)

### What was tested by hand

| Page | Checked by hand by the registrar | Result |
|---|---|---|
| `0234de81…` | The main walkthrough in project mode (functional paths, the two-reply save, a refused save and its recovery) | passed |
| `097f947d…` | Reopening an SDD (**New SDD from this** and **Rerun from current SDD** reach the same draft) | passed |
| `097f947d…` | The Reconsider guidance | passed |
| `097f947d…` | The save explanation | **open**: an item key and error code alone are not enough |

Not tested by hand: the single-file page's checks 1 to 4 and 6, the rc.2 draft continuation (check 5), and everything
changed in this round. The save explanation's hand check is check 7 of
[`project/RC3-CHECK.md`](../../../project/RC3-CHECK.md).

### Changes

- **The reason beside Save SDD (CV-O3).** The notice now reads `Nothing was saved. {key}: {message} ({code}; its row
  is on the item.)`, `{message}` being the refusal row's own message, quoted. R-S35's message gives each class's
  term-list label (SDD service R-S35; code and key unchanged; no witness changes). On the guide's case it reads
  `Nothing was saved. ct:ot:Blade Server: The range of bfo:BFO_0000176 (continuant part of) does not admit ot:Server,
  whose referentClass is bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again. (E-ACC-RANGE;
  its row is on the item.)`. **Go to**, the item's own problem row, the decisions held and the notice's clearing are
  unchanged. W-PRO1-Δ16 is restated: the whole notice is read in the viewport while the item is off-screen, and the
  item still has its row and the decisions are unchanged.
- **New SDD from this with no version of its schema (CV-O4).** New judge scene W-PRJ-Δ14: the SDD's schema file is
  deleted outside the page; the control is disabled with its title, starts nothing and writes nothing.
- **A defect W-PRJ-Δ14 found (also on `097f947d…`):** after the schema was added again, **New SDD from this** stayed
  disabled, because the page looked for the deleted file rather than for a version of the schema. CV-O4 now says a
  version is a schema of the same kind and name; the page takes the newest, and a copy with the SDD's own bytes
  counts as its own version. The scene continues to the draft on the re-added schema, every item carried.
- **A judge-side fix:** the judge's own R-S8 ancestry (`tools/lib/nsc-spec.mjs`) missed BFO ancestors given only in
  the term list's `bfo_ancestors` (74 classes); a V-O1 run flagged a correct save. Fixed in the judge's code; the
  page was right.
- **Readings taken by the judge** and written into the spec: W-PRO1-Δ16's viewport (scroll down until **Save SDD** is
  at the top or the page ends; it is in the last viewport), and W-PRJ-Δ14's hover action (enabled with its own name
  as its tooltip; the pane's control has no `title`).

### Results

The page has SHA-256 `47a82a54c264717327084a0bd1ddf57021b86b8a978b5aa511368c6043d70141` and is 1,892,312 bytes.

| Check | Result |
|---|---|
| `node harness/h-o1.mjs` (the judge's) | 42/42 |
| `node harness/h-o3.mjs` (the judge's) | 12/12 |
| V-O1–V-O3, n = 300, seed `rc3-ux3-2026-12-12` (the judge's) | 300/300 each; `props-verdict` pass. The notice with its reason was shown in 29 sessions, each grounded on a problem row with the same message; never with its row gone |
| `node tools/run-witnesses.mjs`; `node harness/h-o2.mjs` | 283 pass, 0 fail; 3/3 |
| Builder: `witnesses`, `schemas`, `project-mode`, `site` | 146/146, PASS, 39/39, 54/54 |
| `registry-check`, `citations`, `oracle-check`, `vendor-check`, `witness-check`, `build-term-list --check` | all ok (319 registry rows, 147 citations, 119 witness files) |

**Against `097f947d…`** (built from `7c3e392`): the restated W-PRO1-Δ16 fails (the notice without its reason), and
W-PRJ-Δ14 fails at the step after **Add schema**.

## Revision after the registrar's UX review (2026-12-12)

### What was tested by hand

The registrar and an assistant ran the main walkthrough in **project mode**, on the page with SHA-256 `0234de81…`.
The functional paths passed. They included the two-reply save (check 6's case) and a refused save with its recovery
(check 4's case).

**Not tested by hand**, and not to be recorded as manually verified:
- the single-file page (the guide's checks 1 to 4 and 6, which open the page from disk);
- the continuation of an rc.2 draft (check 5).

They are covered only by the judge's scenes and the builder's tests. The three changes below are also not yet checked
by hand: the walkthrough was on the earlier page.

### The three UX findings, fixed

| Finding | Change (operator spec v0.10, revised) | Judge's scenes |
|---|---|---|
| A refused save is not explained near **Save SDD** | CV-O3: beside **Save SDD**, `Nothing was saved. {key} has a problem ({code}); its row is on the item.` and a link **Go to {key}** that brings the item into view and focuses it. For the "would not record" refusal, that text and the same link; for any other refusal, its own text | W-PRO1-Δ16 |
| Inconsistent routes to reopen an SDD, and an outdated tooltip | CV-O4: **New SDD from this** is offered on the SDD's own schema version too, so it and **Rerun from current SDD** reach the same draft. Where the SDD's schema version is not in the project, the control says why. The opened draft says every mapping is carried and how to change one | W-PRJ-Δ13; W-PRJ-Δ5 and Δ6 restated |
| **Reconsider** does not say what comes next | CV-O2: while a reconsidered item has neither a decision nor a validated reply, a note says to build a replacement prompt, paste the reply and decide | W-PRO1-Δ17 |

**A fourth fix, from the judge's random sessions.** V-O3 found the new notice outliving its subject. After a paste
removed the item's problem row, the notice still said "its row is on the item"; after another schema was opened, its
link named an item no longer on the page. The first spec text ("until the next act or save") allowed both. CV-O3 now
says the notice goes at the next act, save, checked reply or opened file (refused or not). W-PRO1-Δ16 gains cases (b)
and (c), and the judge added (d) for a refused file.

### Results

The page has SHA-256 `097f947ddab9af45254207bf5a8afe9bdc123f1ff25c13892fa010ce88603b65` and is 1,890,583 bytes.

| Check | Result |
|---|---|
| `node harness/h-o1.mjs` (the judge's) | 42/42 |
| `node harness/h-o3.mjs` (the judge's) | 11/11 |
| V-O1–V-O3, n = 300, seed `rc3-ux-2026-12-12` (the judge's) | 300/300 each; `props-verdict` pass, 0 violations. The Reconsider note was shown in 30 sessions and the problem notice in 29, never with its row gone |
| `node tools/run-witnesses.mjs`; `node harness/h-o2.mjs` | 283 pass, 0 fail; 3/3 |
| Builder: `witnesses`, `schemas`, `project-mode`, `site` | 146/146, PASS, 39/39, 54/54 |
| `registry-check`, `citations`, `oracle-check`, `vendor-check`, `witness-check`, `build-term-list --check` | all ok (319 registry rows, 147 citations, 119 witness files) |

**Against the earlier pages:**
- On `e67cf59`, the page before these UX fixes, the five new or restated scenes fail: W-PRO1-Δ16, Δ17, W-PRJ-Δ5,
  Δ6 and Δ13.
- On `95ddc67`, the page before the fourth fix, W-PRO1-Δ16 fails at (b), a probe shows the case (c) failure, and V-O3
  fails the four sessions that showed the stale notice.

**Not covered:** the disabled **New SDD from this** where no schema version of the SDD is in the project. It is
stated in CV-O4. A builder test, added in this round, checks that such an SDD has no target and is refused
(`NOTHING-TO-RERUN`). No judge scene covers it, and no test checks the control's text on the page.

The hands-on guide ([`project/RC3-CHECK.md`](../../../project/RC3-CHECK.md)) has the new hash, the expected texts
in checks 1 and 4, and the record of what was tested by hand.

## Revision after the registrar's review (2026-12-12)

The registrar's review asked for two fixes before merging. Both are made and verified on the page with SHA-256
`0234de8186332362217ad0b194f08b05b477d8ef66fe1854c96ab80bedbbc311` (1,886,649 bytes).

**1. A save could discard an explicit acceptance.** The registrar's sequence on the public fixtures:
- Reconsider `ot:Person`.
- Accept the reconsidered `at:Person/Manager` on one validated reply, then `ot:Person` on a second.
- The page showed Manager accepted, but the saved SDD put it in `open`.

It is broader than the case first reported here (an undecided relation). One reply is enough, if the relation is
accepted before the type at a different time. The cause: the page applies decisions one C-S6 act per (reply, name,
time), each act carrying the last, and the carry judged the relation against the type as it was before the type's own
act.

- **Fix:** type decisions are applied first. Then the SDD built is compared with the decisions held, and any
  difference refuses the save. Nothing is written and the session is kept, with the text `This save would not record
  your decisions as made, on {key}. …` (CV-O3, revised).
- **Spec:** CV-O3 states the guarantee; new scenes W-PRO1-Δ14 (the registrar's sequence) and Δ15 (one reply, the
  relation accepted first, by another name); V-O1 draws decisions on several replies in either order. CV-O2 now says
  which reply an already-decided item shows, and that a repeated Accept keeps its first time (the page already did;
  the judge asked for it to be written).
- **Generator:** issued the six fixtures (`full/prompt-person.txt`, the two replies and their reports,
  `full/sdd-person-two-replies.jsonld`). It found that my description of the witness was wrong: accepting Person
  alone, in a CLI act, is refused by R-S35. The scene's note now says how the witness was made.
- **Judge (independent, from the spec text):** H-O1 40/40 with the two new scenes. V-O1, V-O2 and V-O3 each 300/300
  (seed `rc3-review-vo-9939dfa`), with every save checked against the judge's own model of the decisions held:
  - 30 carried sessions with decisions on two or more replies;
  - 58 such saves, and 2 refusals that the model predicted;
  - your exact case saved 4 times;
  - 2,798 accepted mappings checked against their own reply.
- **Against the page you reviewed** (`2caa3fa`, rebuilt in a scratch copy): W-PRO1-Δ14 and Δ15 fail, and V-O1 fails at
  session 10 with Manager in `open`. The new checks catch the defect.
- **Builder:** four regression tests: the registrar's sequence, the reverse order, one reply with two names, and the
  issued witness.
- **A planted fault:** applying types last again, with the new comparison kept. Every one of those cases then refuses
  the save with the new text; none writes a wrong SDD.

**2. The CheckReport schema refused NSC keys.** `schemas/check-report-v3.schema.json` now admits keys of either format
for E-CHK-CATEGORY, E-CHK-RANGE, W-CHK-GENERIC, W-CHK-ICE-REFERENT and W-CHK-RANGE-UNRESOLVED, as its other keyed
entries did. It is corrected in place as a repair of the v0.8 contract (service spec v0.8.1 status line, OS-1,
registry row).
- **Root cause:** the script that derived the v0.8 schemas (`prop-007/aids/schemas-v8.cjs`) widened only the shared
  key definition, not the five per-code patterns.
- **Coverage:** `src/test/schemas.mjs` builds NSC reports with each code, including W-CHK-GENERIC on `ent:#`. Against
  the old schema all six fail; against the corrected one all pass. The Jira cases still pass.

**3. The hands-on guide** now has you type your name before any Reconsider, so each exported act carries it, and a
check 6 for the two-reply case. Its page hash is the one above.

**4. The registrar's interactive walkthrough** was then done in project mode; see the UX review section above for
what was and was not tested by hand.

### Results on the revised tree

| Check | Result |
|---|---|
| `node tools/run-witnesses.mjs` | 283 pass, 0 fail |
| `node harness/h-o1.mjs` | 40/40 (the judge's run on this page) |
| `node harness/h-o2.mjs`, `h-o3.mjs` | 3/3, 10/10 |
| V-O1–V-O3, n = 300 | 300/300 each; verdict pass, 0 violations |
| Builder: `witnesses`, `schemas`, `project-mode`, `site` | 146/146, PASS, 38/38, 53/53 |
| `registry-check`, `citations`, `oracle-check`, `vendor-check`, `witness-check`, `build-term-list --check` | all ok (319 registry rows, 147 citations, 119 witness files) |

The results below are the first return's, at `2caa3fa`.

## Who did what

The three roles stayed separate. Each worked in its own worktree from the spec text, and I merged their branches.

| Role | Wrote | Did not read |
|---|---|---|
| Generator | `review/proposals/prop-007/aids/gen.cjs` (R-S35 from the spec text); 14 witness files; the registry rows | `src/`, `site/`, `harness/` |
| Judge | `tools/run-witnesses.mjs`, `tools/lib/nsc-spec.mjs` (its own R-S35), `harness/h-o1.mjs`, `h-o3.mjs`, `relay-material.mjs`, `props/` | `src/`, `site/` |
| Builder | `src/core/accept.mjs` (R-S35); `site/`; `vendor/sdd-v2.0.0-rc.2/`; the frozen rc.2 projects; `src/test/` | `harness/`, the generator |
| SDD (me) | the specs (service v0.8.1, operator v0.10), `harness/UI-CONTRACT.md` rows, the mutants, this record | (none) |

## Results on the final tree

| Check | Result |
|---|---|
| `node tools/run-witnesses.mjs` (the judge's) | 283 pass, 0 fail |
| `node harness/h-o1.mjs` (browser scenes, single-file page) | all 38 pass |
| `node harness/h-o2.mjs` (CLI under the network guard) | all 3 pass |
| `node harness/h-o3.mjs` (project mode; a real rc.2 page built from the tag, both frozen projects) | all 10 pass |
| V-S5 (the judge's, full scale; run at `19f2ec5`, whose product is unchanged since) | 200/200; 37 E-ACC-RANGE refusals, each on a key that fails the judge's own R-S35, the first in code-unit order; 660 SDDs written, none fails R-S35 |
| V-O1–V-O3, n = 300 (the judge's; run at `19f2ec5`) | 300/300 each. 30 carried sessions with 124 Reconsider, 30 Keep as carried and 60 Clear decision acts; 486 saves, none fails R-S35; 53 refused saves, each with the key the CLI also names; 948 carried mappings byte-identical; no network request |
| `node src/test/witnesses.mjs`, `schemas.mjs`, `site.mjs`, `project-mode.mjs` (the builder's) | 146/146, PASS, 49/49, 38/38 |
| `registry-check`, `citations`, `oracle-check`, `vendor-check`, `witness-check`, `build-term-list --check` | all ok (313 registry rows, 145 citations) |
| The gap reproduction (`aids/cs6-gap-repro.py`) on rc.3 | both cases now refuse with E-ACC-RANGE |
| The prompt template | unchanged (`c5b95155…`), tested |

**The page:** `dist/index.html`, published as `sdd-v2.0.0-rc.3.html`. It is 1,883,854 bytes, with SHA-256
`e5e3693799e0c607187515360667e8aeeb35648215d1a7cc6340c2f42cc6eec0`. It is larger than rc.2 (1,473,921 bytes) because
it bundles the pinned rc.2 engine. The application version is still 2.0.0, and SDDs are still `sddVersion` 3.

## Historical replay (AC5)

| Frozen project | Written by | What rc.3 does with it |
|---|---|---|
| `src/test/fixtures/m3-build-project.json` | M3 build, `sdd-work/1` | shows its review, by the pinned v1.2.0 engine |
| `src/test/fixtures/rc2-build-project.json` | rc.2 code at `3f7fb69`, before any rc.3 change | 3 committed reviews (a Jira schema, a contract, a carried rerun) rebuild byte for byte; 3 drafts are listed with rc.2's counts; each draft, resumed and saved with no new act, gives the bytes rc.2 saved from it, and its file becomes `sdd-work/3` with its earlier acts unchanged |
| `src/test/fixtures/rc2-gap-project.json` | the `v2.0.0-rc.2` tag's code | a committed review that rc.2 saved although it fails R-S35 (the gap's case A) rebuilds byte for byte by the pinned engine. The current engine would refuse it |

H-O3 compares each of them with what a real rc.2 page, built from the tag, shows.

## Mutants (planted faults; the judge's checks must catch each)

| Mutant | Caught by |
|---|---|
| (a) C-S6 without R-S35 | W-CS6-Δ16, W-CS6-Δ17 (exit 0, want 1) |
| (b) Reconsider does not open the key for Build prompt | W-PRO1-Δ9 to Δ13, and the stale-prompts check |
| (c) a reconsidered type does not bring its containments | W-PRO1-Δ13 |
| (d) Clear decision on a carried item drops the carried record | W-PRO1-Δ12 |
| (e) `sdd-work/2` replayed by the current engine | W-PRJ-Δ7 on `rc2-gap-project.json`. **The first run missed it:** no review in the first frozen project differs between the engines. The second frozen project, with a review that fails R-S35, was added to the spec and the fixtures for this reason |

## Spec changes made during the build, from the agents' findings

- R-S35's key order is code-unit order. R-S1 defines no key order. (Generator)
- R-S35 skips a relation entirely if either connected type has no mapping. (Judge)
- The stale-prompts notice does not appear for a reconsidered key that a validated reply of this session already
  covers. (Judge; rc.3 already behaved so)
- **Accept all N validated** neither counts nor takes a reconsidered item that has no decision. (Judge)
- W-PRO1-Δ13 types "Aaron Damiano", the acceptor W-CS6-Δ18 records. (Judge: the scene and its witness disagreed)
- W-PRJ-Δ7 also replays the rc.2 gap project. (Mutant e)

## For the registrar's review

1. **The fold.** *Fixed at the registrar's review (above).* As first reported it was described wrongly: the effect
   was on an accepted relation, as the registrar found, not on an undecided one.
2. **The check-report schema for v2.0.** *Fixed in rc.3 at the registrar's ruling (above).*
3. **The generator lists `open` in skeleton order;** R-S17 and the product sort it. No issued witness depends on the
   difference. This predates prop-009.
4. **The partner did not test rc.3.** Its pilot and save-and-reopen check were on rc.2. rc.3's person check is the
   registrar's, by [`project/RC3-CHECK.md`](../../../project/RC3-CHECK.md) on the public fixtures.
5. **An incident during the build:** the judge's clean-up of its scratch copies emptied the shared
   `harness/node_modules` (test dependencies, not tracked). It was reinstalled from the lock file (`npm ci`), and every
   harness was then run again. No tracked file was affected.
