# prop-008 M8 mutant checks

Written by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar, 2026-12-15, under the
registrar's review of `c9204a6`, §5: "repeat the mutant checks, keeping 17/17 as historical".

Each mutant plants one fault in a detached worktree, builds the page, and runs the independent suites against it. A
mutant is **caught** when at least one suite fails on it while the clean build passes the same suite. The faults are
defined in `make-v3.py`. Its anchors must each occur exactly once at the commit used, or the script stops.

## Runs

| Run | Commit, page | Harness | Mutants | Output |
|---|---|---|---|---|
| First (inconclusive) | `86fc9d6`, `71d4f8cf` | Task J | s1–s13, p1–p12 | `run-v3.out.txt` only. The clean page failed V-O under that harness, so the page mutants' V-O lines say nothing. The logs were not kept. |
| Second | `0247356`, `8bad6d02` | Task K phase 2a | s1–s13, p1–p12; s14 planted by hand | `run-v3b.sh`, `run-v3b.out.txt`, `logs-final/` |
| **Final, page mutants** | **`4ab8a6e`, `3737e3df`** | **Task N (`e596678`)** | **p1–p14** | `run-v3c.sh`, `run-v3c.out.txt`, `run-v3c-repros.sh`, `run-v3c-repros.out.txt`, `logs-n/` |
| **p15** | **`05d260d`, `7872cf8a`** | orchestrator, after the J-M8-5 fix | p15 | `run-v3d.sh`, `run-v3d.out.txt`, `logs-p15/` |

The service mutants are not rerun in the final run. Between `0247356` and `4ab8a6e` only `site/session.mjs` changed
among `src/core`, `site` and the runner (`git diff --stat 0247356 4ab8a6e -- src/core site tools/run-witnesses.mjs`).
So the second run's service results stand for the final commit.

The repro lines in `run-v3c.out.txt` are void. The mutant worktree paths ended in `/`, so the page never loaded and every
repro timed out before its first step. `run-v3c-repros.sh` reran them correctly:
- **J-M8-2:** its output is stable between two clean runs, so it is compared byte for byte.
- **J-M8-4:** its output prints the page's hash, so it is compared by its `VERDICT` lines.

## Clean baselines

| | Second run (`8bad6d02`) | Final run (`3737e3df`) |
|---|---|---|
| Runner | 641/0 | (unchanged service; Task N: 641/0) |
| H-O1 | 102/0 | 102/0 |
| H-O3 | 19/0 | first run 18/1 (W-PRJ-Δ5: `locator.waitFor` timeout); two reruns 19/0 |
| V-O n = 30 (seed `m4-v1.0-vo`, with the pins) | pass | pass |
| Recorded seeds | 704f416, 5274a24, m4-60: pass | the same, and m8-m-a, m8-m-b (twice): pass |
| J-M8-2 / J-M8-4 repros | — | baseline; J-M8-4's verdicts all as wanted |

H-O3's one W-PRJ-Δ5 failure on the clean page was a timeout. It passed in both reruns. None of the mutants' H-O3 failures below is
W-PRJ-Δ5:
- p1 fails W-PRJ-Δ12;
- p3 fails W-PRJ-Δ10 and Δ11;
- p4 fails W-PRJ-Δ15.

They are listed in `logs-n/<mutant>.h-o3.log`.

## Results

### Service mutants (second run, `0247356`; they stand for `4ab8a6e`)

| Mutant | Fault | Caught by |
|---|---|---|
| s1 | R-S36: a referent reserved even when its check fails | runner (2) |
| s2 | R-S35: the range named first when both sides fail | runner (3) |
| s3 | R-S35: an Agent-only side counted as an error | runner (2) |
| s4 | R-S17: the previous SDD's retired history dropped | runner (4) |
| s5 | R-S38: no W-CHK-THING-ICE | runner (14) |
| s6 | R-S8: an Agent case reported as E-CHK-RANGE | runner (8) |
| s7 | R-S39/R-S23: the confirmations detail reworded | runner (3) |
| s8 | R-S39: a taken key's suffix starts at #3 | runner (8) |
| s9 | R-S12: the line limit ignored | runner (4) |
| s10 | uncovered decisions out of order | runner (3) |
| s11 | a key confirmation accepted for any thing | runner (1) |
| s12 | a re-accepted thing also retired | runner (1) |
| s13 | R-S39: an unresolved merge's key from its first reference | runner (2) |
| s14 (by hand) | retired keys not reserved | runner (2), V-S9 (2; clean V-S9 on the same seed `m8-s14-vs9` 132/132) |

### Page mutants (final run, `4ab8a6e`, page `3737e3df`, Task N harness)

| Mutant | Fault | H-O1 | H-O3 | V-O n = 30 | Recorded seeds | Repros | Caught |
|---|---|---|---|---|---|---|---|
| p1 | Confirm assessed records no act | 4 fail | fail | fail | 704f416, m4-60, m8-m-a | — | yes |
| p2 | the Relation chooser offers failing relations | 2 fail | — | fail (V-O3) | — | — | yes |
| p3 | project mode opens a v3 SDD with the current engine | — | 2 fail | (not run) | — | — | yes |
| p4 | a null-equivalents edit without by/at | 4 fail | fail | fail | m8-m-a, m8-m-b | — | yes |
| p5 | Check reply again treated as the latest reply | 2 fail | — | fail | all six | — | yes |
| p6 | Reject thing's scope only through decided items | 6 fail | — | fail | m8-m-a, m8-m-b | — | yes |
| p7 | any reply's mapping makes a type's referent | 3 fail | — | fail | 5274a24 | — | yes |
| p8 | a merge does not keep its section | 3 fail | — | fail (pins) | 5274a24, m4-60, m8-m-a, m8-m-b | — | yes |
| p9 | Split… judged against the thing's first block | — | — | — | **704f416 only** | — | yes |
| p10 | the note names a key while undetermined | 7 fail | — | fail | 704f416, 5274a24, m8-m-a, m8-m-b | J-M8-2 | yes |
| p11 | a Confirm assessed does not keep its section | 2 fail | — | fail | — | — | yes |
| p12 | a relation no longer offered is kept | **1 fail (W-PRO8-Δ23) only** | — | — | — | — | yes |
| p13 | a merge or confirmation keeps its section by another reply's survivor (undoes J-M8-2, N-Q2) | — | — | — | **m8-m-a (237) only** | **J-M8-2, J-M8-4** | yes |
| p14 | the note names a survivor the save does not write (undoes J-M8-3) | — | — | — | **m8-m-b (243) only**, both runs | — | yes |
| p15 | Go to the confirmation focuses a copy in any section, not the one its text names (undoes J-M8-5) | — (102/102) | — (19/19) | — | **4ab8a6e only** | **J-M8-5** | yes |

**All 15 page mutants and all 14 service mutants are caught: 29 of 29.** The earlier 17/17 on `25c0fc1` is historical.

**Thin coverage, for the record:**
- p9, p13, p14 and p15 are each caught by one recorded seed (p15 also by the J-M8-5 repro), and not by the issued scenes or a fresh V-O at n = 30.
- p13 is also caught by the judge's repros.
- p12 is caught only by the scene W-PRO8-Δ23.
- The builder's own site and browser tests (not independent) also pin J-M8-2, J-M8-3 and N-Q2.
