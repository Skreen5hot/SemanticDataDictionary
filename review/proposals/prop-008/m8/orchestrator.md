# prop-008 M8: the correction round under the registrar's review of `c9204a6`

Written by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar and product owner,
2026-12-15 and 16. It continues `m7/orchestrator.md`.
- **The review:** recorded verbatim in `m7/registrar-review-c9204a6.md`. It authorizes correction work only: "M4/M5
  signoff, merge and release remain held".
- **Who did the work:**
  - the spec delegate: `m8/spec.md`, `m7/spec-open-questions.md`;
  - the generator: `m8/generator.md`;
  - the builder: `m8/builder.md`;
  - the independent judge: `m8/judge.md`, `m8/judge-*/`, `m8/j-m8-*/`.
- **Independence:** each worked under its own rules. The judge disclosed three minor breaches (§7).

## 1. The round

| Step | Who | Commit on prop-008 | Record |
|---|---|---|---|
| Review recorded | orchestrator | `a4aa4d4` | `m7/registrar-review-c9204a6.md` |
| Rulings written into the specs; ten fixtures; V-S9 drawn from the seed alone | spec delegate, generator | `5b46b00` | `m8/spec.md`, `m8/generator.md` |
| Section anchoring, Reject thing's effective referent and scope across sections (J-M7-3), the note under Q-M7-3 B; page `71d4f8cf` | builder | `8a9ab3c` | `m8/builder.md` §1–§11 |
| Judge Task J: coverage for the review, shown to fail on `b7a1c04f` | judge | `86fc9d6` | `m8/judge.md` J |
| Task J's questions answered; Q-M8-6 to Q-M8-9 | spec delegate | `2c9ccba` | `m8/spec.md` |
| A split's moved attribute left to the split's block; page `4e738d38` | builder | `0225b4b` | `m8/builder.md` §12 |
| Judge Task K, phase 1 | judge | `640ad96` | `m8/judge.md` K |
| K-Q2: a chain's notes neutral while any merge in it is undetermined; page `8bad6d02` | spec delegate, builder | `4f3ce6e`, `e8f8fce` | `m8/spec.md`, `m8/builder.md` §13 |
| Hands-on guide, second v3 candidate | orchestrator | `bb11c95` | `m8/V3-HANDS-ON.md` |
| Judge Task K, phases 2a and 2b; J-M8-1 (fixed by K-Q2) pinned | judge, builder | `c298e5c`, `1c19263`, `620b72b` | `m8/judge.md` K, `m8/j-m8-1/`, `m8/builder.md` §14 |
| GitHub Actions on `620b72b` (both fail) | orchestrator | `6026adb` | `m8/ci-620b72b/` |
| Judge Task L: CI's failures five harness defects; session 80 open (Q-M8-10) | judge | `135afc1` | `m8/judge.md` L |
| Q-M8-10 and Q-M8-11 framed; split after merge saves as made | spec delegate, builder | `1e68b28` | `m8/spec.md`, `m8/builder.md` §15 |
| GitHub Actions on `135afc1` (acceptance passes; release fails) | orchestrator | `b4f66f8` | `m8/ci-135afc1/` |
| Judge Task M: CI's cases harness defects; fresh seeds find J-M8-2 and J-M8-3 | judge | `5d8a3db` | `m8/judge.md` M, `m8/j-m8-2/`, `m8/j-m8-3/` |
| M-Q1 decided in part; Q-M8-12 open | spec delegate | `bb83394` | `m8/spec.md` |
| J-M8-2 and J-M8-3 fixed; page `fbd2929e` | builder | `62deda9` | `m8/builder.md` §16 |
| N-Q2 and N-Q3 decided; Q-M8-13 open | spec delegate | `98051cd` | `m8/spec.md`, `m7/spec-open-questions.md` |
| N-Q2 (J-M8-4) fixed; page `3737e3df` | builder | `360ba33` | `m8/builder.md` §17 |
| Judge Task N: no page defect on `3737e3df`; J-M8-4 filed and shown fixed | judge | `731d030` | `m8/judge.md` N, `m8/j-m8-4/` |
| Hands-on guide to `3737e3df`, check 13 | orchestrator | `4ab8a6e` | `m8/V3-HANDS-ON.md` |
| GitHub Actions on `4ab8a6e` (acceptance passes; release fails on V-O 61, 101) | orchestrator | `7410c0b` | `m8/ci-4ab8a6e/` |
| Page mutants p1–p14 on `4ab8a6e` | orchestrator | `45a7c65` | `m8/mutants/README.md` |
| Judge Task O: 61 a harness defect; 101 a page defect, J-M8-5; O-Q1 | judge | `e5af1f3` | `m8/judge.md` O, `m8/j-m8-5/` |
| J-M8-5 fixed; page **`7872cf8a`** | builder | `7090d96` | `m8/builder.md` §18 |
| Hands-on guide to `7872cf8a` | orchestrator | `05d260d` | `m8/V3-HANDS-ON.md` |
| Judge Task P on `7872cf8a` | judge | see `m8/judge.md` P | `m8/judge.md` P |
| GitHub Actions on `05d260d` | orchestrator | see the record | `m8/ci-05d260d/` |

## 2. The candidate

Not completed in this working record, which stops at `05d260d`. The round's outcome is in `m8/ISSUES.md` and `m8/CLOSEOUT.md` (2026-12-21).

## 3. Local results on the candidate (judge Task P)

Not completed in this working record, which stops at `05d260d`. The round's outcome is in `m8/ISSUES.md` and `m8/CLOSEOUT.md` (2026-12-21).

## 4. GitHub Actions

| Commit (page) | Workflow, run | Result |
|---|---|---|
| `620b72b` (`8bad6d02`) | Acceptance | **fail**: h-s1 V-S9 67, 73 (harness defects, fixed in Task L) |
| | Release verification | **fail**: V-O 53, 61, 80, 172, 183, 206, 266 (harness defects, fixed; 80 open, Q-M8-10, since admitted) |
| `135afc1` (`8bad6d02`) | Acceptance | **pass**. H-S1 in docker `node:22`, `--network none`: exit 0, 0 failed, 0 incomplete, guard log empty; runner 641 |
| | Release verification | **fail**: V-O 58, 148, 198 (harness defects, fixed in Task M) |
| `4ab8a6e` (`3737e3df`) | Acceptance 49673602601 | **pass**. H-S1 in the container exit 0, guard log empty |
| | Release verification 49673607695 | **fail**. `verify` pass. V-O 298/300: 61 (harness defect, fixed), 101 (J-M8-5, page defect, fixed) |
| `05d260d` (`7872cf8a`) | Acceptance 49733106294 | see `m8/ci-05d260d/` |
| | Release verification 49733110528 | see `m8/ci-05d260d/` |

## 5. Mutants

Not completed in this working record, which stops at `05d260d`. The round's outcome is in `m8/ISSUES.md` and `m8/CLOSEOUT.md` (2026-12-21).

## 6. Open for the registrar

Not completed in this working record, which stops at `05d260d`. The round's outcome is in `m8/ISSUES.md` and `m8/CLOSEOUT.md` (2026-12-21).

## 7. Not verified, and disclosures

Not completed in this working record, which stops at `05d260d`. The round's outcome is in `m8/ISSUES.md` and `m8/CLOSEOUT.md` (2026-12-21).
