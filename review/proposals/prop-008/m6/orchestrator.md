# prop-008 M6: the orchestrator's record

Written by Claude (an agent), the SDD orchestrator, at the direction of Aaron Damiano, registrar and product owner,
2026-12-13. This round answers the registrar's review of `eb3de95` (`registrar-review-eb3de95.md`), which authorized
continued correction work, not merge or release. Merge to `main` and release are still held.

## 1. Where the round stands

| | |
|---|---|
| Branch | `prop-008` at `4e4c469` (pushed) |
| Page | `node tools/build-site.mjs` → `dist/index.html`, 2,440,904 bytes, sha256 `96c1b02e183cb8ccf07fa8c1d4ff40a118c67e15e1e3bf11459f8cf210c270b9` |
| Spec | SDD-service v1.0 and SDD-operator v1.0, revised 2026-12-13, still pending the registrar's review |

The agents and what each wrote (each worked under the independence rules of earlier rounds):

| Agent | Record | What it did |
|---|---|---|
| Spec author's delegate | `spec.md` §7–§8, `spec-open-questions.md` | R-S43 (one act) and the review's points as spec text; regression witnesses for the judge's findings; the open questions with options |
| Generator | `generator.md` §6–§7 | Fixtures from spec text alone, including W-CS6-Δ78–Δ97's files; re-derived every new witness |
| Builder | `builder.md`, `builder-fix.md` | Service and page for the review, then the fixes for J-M6-1 to J-M6-5 |
| Judge | `judge.md` (Tasks C, D, E), `judge/` | H-S1 that can fail, CI wiring, V-O1 against the acts performed, new runner checks, scenes and properties, the runs below |
| Orchestrator | this file, `repeat.md`, `mutants/` | Integration, the sample-2 repair test, the mutants |

## 2. The judge's results on the build of record (Task E, page `96c1b02e`)

| Suite | Result |
|---|---|
| Witness runner | 577 pass, 0 fail, 0 pending |
| H-O1 / H-O3 scenes | 76/76, 17/17 |
| V-S1 (CLI and browser halves) | 441/441 each |
| V-S2–V-S4, V-S6–V-S8, V-S10 | all pass |
| V-S5 | 343/347: the 4 failures are Q-D1 |
| V-S9 (with 14 kept regressions) | 145/147: the 2 failures are Q-D1 |
| V-O1, n = 300 | 297/300: session 68 is Q-D3; session 105 was a harness defect, fixed and passing when rerun by seed; session 110 is J-M6-6 |
| V-O2 / V-O3, n = 300 | 300/300 each |
| H-S1 on the host, guard on | exit 1 (fail), 0 incomplete; guard controls pass; guard log empty; the 6 failing cases are Q-D1 |

Every remaining failure is either open for the registrar (Q-D1, Q-D3) or the new page defect J-M6-6. That defect is not
a regression: page `8551a9e7` shows it too. No assertion was weakened. Each harness change cites the spec text it
follows (`judge.md`, Tasks D and E).

## 3. The registrar's points, and where each stands

1. **F1 (a known thing re-accepted stays active).** Fixed (R-S40). Pinned by W-CS6-Δ78, with `things` and
   `retiredThings` disjoint in every saved SDD (V-S9). The F1 cases of the M6 host run are kept as named regressions.
2. **The save sequence.** One C-S6 act (R-S43), where each decision keeps its own reply, name and time. The registrar's
   sequence is scene W-PRO1-Δ18. The three save limitations are W-PRO1-Δ19, Δ20 and Δ21. All pass.
3. **Refusals and reply identity.**
   - Keys are quoted in every refusal.
   - The reason sits beside **Save SDD**.
   - A refusal with no key goes on the act's own block.
   - The same reply checked again keeps its acts (W-PRO1-Δ22, Δ26).
   - A different reply inherits nothing.
   - V-O1 compares the acts exported with the actions performed, and catches the missing-confirmation-act mutant
     (§4).
4. **Reject thing's scope.**
   - It reaches the type and the attributes about the thing, after merges and splits.
   - References and containments are reconsidered, never rejected.
   - Covered by W-PRO8-Δ12–Δ15 and V-O1.
   - V-O1 states the relation-cleared exception.
5. **F2–F5.** Fixed in the service and pinned by witnesses; V-S checks them.
6. **OO-4 to OO-8.** Closed in the spec and the page:
   - reply sections;
   - the references and containments heading;
   - the merge note and its undo on the survivor;
   - **Cancel** and Escape;
   - **Start without previous SDD**;
   - the version refusals;
   - C-S3's detail.
7. **Acceptance gates.**
   - `h-s1.sh` now exits 0 for pass, 1 for fail and 3 for incomplete. A failed child, a failed guard control or a
     network attempt is a fail. Controls show each mode.
   - `acceptance.yml` runs H-S1 in a container with networking off, on pull requests to `main`.
   - `release-verification.yml` runs `v-o10.mjs`, and an incomplete run fails the step.
   - M5-NOTES carries a dated correction: H-S1 was not in CI at `eb3de95`.
   - **Not verified:** that GitHub Actions runs these workflows. No Actions run has happened, and the container command
     has not been run here.
   - **The sample-2 repair** (`repeat.md`, three runs). Each run reached a validated reply that could be reviewed: one
     in a single repair round, two in two. The page's repair prompts equal the CLI's. Every run ended with Owner
     mapped to `cco:ont00001925` ("is used by"). That validates, but does not mean "owner": validated is not correct.

## 4. Deliberately broken builds (mutants) at `25c0fc1`

Each mutant plants one fault in its own detached worktree (`mutants/make-v2.py`, `mutants/run-v2.sh`). The output is in
`mutants/run-v2.out.txt` and the logs are in `mutants/logs/`. As a clean baseline, the unmutated page ran V-O at
n = 30: it passes.

| Mutant | Fault | Caught by |
|---|---|---|
| s1 | R-S36: referent reserved before its check | runner: W-CS4-Δ42 |
| s2 | R-S35: range named first | runner (3) |
| s3 | R-S35: an Agent-only side counted as an error | runner: W-CS6-Δ72 |
| s4 | R-S17: retired history dropped | runner (4) |
| s5 | R-S38: no W-CHK-THING-ICE | runner (14) |
| s6 | R-S8: an Agent case as E-CHK-RANGE | runner (8) |
| s7 | R-S39: confirmations detail reworded | runner (2) |
| s8 | R-S39: key suffix starts at #3 | runner (8) |
| s9 | R-S12: line limit ignored | runner (4) |
| s10 *(new)* | R-S18: E-ACC-UNCOVERED in decisions order (J-M6-3) | runner: W-CS6-Δ94, Δ95 |
| s11 *(new)* | R-S39: any `{key}` confirmation admitted (J-M6-5) | runner: W-CS6-Δ97 |
| s12 *(new)* | R-S40: a re-accepted known thing also retired (F1) | runner: W-CS6-Δ78 |
| p1 | Confirm assessed not recorded as an act | H-O1 (W-PRO8-Δ10, W-PRO1-Δ23), H-O3 (W-PRJ-Δ12), **and now V-O1**: act order, 46 failures |
| p2 | Chooser offers failing relations | H-O1 (W-PRO8-Δ4, W-PRO1-Δ20), V-O3 |
| p3 | A `sdd-work/3` review replayed by the current engine | H-O3 (W-PRJ-Δ10, Δ11) |
| p4 *(new)* | The null-equivalents act without name and time (J-M6-1) | H-O1 (W-PRO1-Δ24, Δ25), H-O3 (W-PRJ-Δ15), V-O1: name and time |
| p5 *(new)* | An earlier reply checked again becomes the latest (J-M6-4) | H-O1 (W-PRO1-Δ22, Δ26), V-O1 (5 clauses) |

All 17 are caught. At M5, p1 was caught only by the scenes. V-O1 now catches it as well, as point 3 of the review asked.

## 5. Decisions waiting on the registrar

All but the last two are set out with options and wording in `spec-open-questions.md`:

| Question | Recommendation (spec delegate) |
|---|---|
| Q-D1: a confirmation of a type rejected in the same act | C: refuse with E-ACC-ABOUT (this changes the CLI) |
| Q-D2: checking a reply against a replaced prompt | A: current prompts only |
| Q-D3: acts made while Your name is empty | A: offer no act until a name is typed |
| J-M6-6: a known thing merged into an earlier reply's thing, shown in a later reply | C: by its key, with a note and a link to the merge. The duplicate block is a defect under today's text, whatever the choice |
| R-S18 tie between covering reports | A: the report supplied first wins (what the product does) |
| R-S39's key for E-ACC-THING-ACT on a merge pair | Say outright that the more specific clause wins |
| The null-equivalents act's boundary | Written into the new scenes as one act per committed entry. The registrar may want it in CV-O2's text |
| The nullEquivalents E-USAGE ordering (the builder's note) | No rule states it. If it counts as a malformed decision, R-S18 puts it before E-ACC-UNCOVERED |
| Keep the page's `notRecorded` guard | The judge recommends keeping it: it never fired in about 870 saves |
| C-S5's ERRORS line: carry R-S35's fuller message? (`repeat.md`) | Open |

## 6. Hands-on checklist: what the registrar should look at by hand

The automated runs cover behaviour. These are the judgements about readability and feel. Build the page
(`node tools/build-site.mjs`) and open `dist/index.html`. The files are under `fixtures/`. Step 1 is the registrar's
own sequence (W-PRO1-Δ18).

1. **The save sequence.**
   - Open `minimal/sdd-things.jsonld` as the previous SDD, then `minimal-organization-v2.json`.
   - **Reconsider** Organization, then **Build prompt**, and paste `minimal/proposal-org-cc-known.txt`.
   - Accept Organization as one name, then Cost Center as another a little later, and **Save SDD**.
   - Is it clear before and after the save who decided what?
2. **The rc.3 Go to check (still open).** On a refused save, does **Go to** beside **Save SDD** take you to the item,
   with the key quoted? Is the notice still readable while the item is off-screen?
3. **The rc.3 notice clearing (still open).** After you fix the cause, check a reply or open a file. Does the notice
   clear, or update, when it should?
4. **Refusal reasons.** Are the reasons beside **Save SDD** understandable for a thing, a merge, a split and the
   previous SDD? Is a refusal with no key easy to find on its act's block?
5. **Reply sections.**
   - With two replies checked, is each reply's section clear?
   - Is an accepted item shown with its own proposal?
   - Is the references and containments heading clear, and can you tell carried items apart?
   - Check the first reply again: nothing should move.
6. **Merge and split.**
   - Is the merge note on the survivor, with its undo, clear?
   - Does **Cancel** or Escape on each dialog really leave nothing behind?
   - Look at J-M6-6's case to see the duplicate block (V-O session 110). The steps are in
     `judge/e-v-o-96c1b02e/diag/repro-110/`.
7. **Reject thing.** On a type with references, does the page make clear what was rejected and what was only
   reconsidered, and what to do next?
8. **Start without previous SDD.** After a refused **Build prompt**, is the offer clear, and is unsaved work protected?
9. **Null-equivalents.** Type an entry and press Tab. Does it feel like one recorded act, and is the record in
   **Export review details** what you expect?

## 7. Not verified

- GitHub Actions has not run the new workflows. The container form of H-S1 is untested here.
- Whether a full H-S1 run fits CI's time limits (156 minutes on 8 cores here, against a limit of 340). If it overruns,
  the step fails; it does not pass.
- The judge's last V-O1 harness fix was confirmed by seed on session 105, not by a second full run.
- J-M6-2 in a project's export, and a minimal scene for J-M6-6.
