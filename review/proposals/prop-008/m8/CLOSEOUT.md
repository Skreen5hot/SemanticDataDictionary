# prop-008 M8 closeout: the final v3.0.0 candidate `19c068c2`

**For:** Aaron Damiano, registrar and product owner.
**From:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction), 2026-12-21.
**Under:** the directions of 2026-12-20 (second) (`registrar-direction-2026-12-20b.md`) and of 2026-12-21
(`registrar-direction-2026-12-21.md`). The latter approves the merge into main and publication of the candidate on the
public page. The registrar's direction of 2026-12-21 (second) (`registrar-direction-2026-12-21b.md`) lifted the
release-tagging hold. **The candidate is released as v3.0.0** (`review/register.md`).

This record closes the round. `orchestrator.md` was a working record kept up to `05d260d`; its open sections are
answered here and in `ISSUES.md`.

## 1. The candidate

| | |
|---|---|
| Page | `dist/index.html`, 2,652,296 bytes |
| SHA-256 | `19c068c2f4a323fec5776d787a6f066cd76e38a43892bd5d7285ff68ed17cff6` |
| Built from | prop-008 `3026652`; rebuilt byte for byte on `05db801`, `b45fc99` and the merge-ready head |
| Changes since `5826d9b0` | The decision round of 2026-12-20 (second): Q-M8-3, -4, -6 (C), -7, -8, -13; P-Q1; Y-Q1 A; V-Q1; settlements S1–S11, T1–T2, V1–V2, W1 (`spec.md`) |
| UAT | Aaron's U4 and U5 passes on `2e6bb806` stand; no step of U1–U5 needs repeating (`replay-19c068c2/`; judge §AP, §AR, §AS; builder §23, §24) |
| UAT pack | `dist\sdd-v3-uat-19c068c2\` in the OneDrive checkout (copied, not built there), with `SHA256SUMS.txt` |

## 2. Decisions

- From the registrar (2026-12-20, second): as listed above.
- From the orchestrator, **accepted by the registrar on 2026-12-21**:
  - **V1.** Merge with… offers the things of the block's own reply and the known things. Cross-section merges are a
    deferred capability.
  - **V2.** A split never reopens an attribute that R-S39 refuses to move. The attribute keeps its carried mapping,
    and the save is refused. Valid splits still reopen as agreed: W-PRO8-Δ34 and the S4/S5 checks pass.
  - **W1 (AR-Q1 B).** A moved attribute that a later reply puts about its own thing is shown on that thing's block,
    keeping its `Open after the split: …` status. AM-Q1, which also covers AR-Q1, stays in the backlog.

## 3. Failure accounting for this round

Judge §AN to §AS; CI `e9ec9ee`, `3026652`, `05db801`, `b45fc99`.

| Kind | What | Outcome |
|---|---|---|
| **Page defect** | On `ff4167b8`, a split showed `… is about — (—) …` for a carried attribute about `record` or null. This is no text of CV-O3. | Fixed in `19c068c2` (V2). The V2 checks fail on `ff4167b8` and pass on `19c068c2` |
| Spec scope | Cross-section merges (S2 A) on `ff4167b8` broke J-M6-6 C, Q-M7-1 A and Q-M7-3 B (CI `e9ec9ee`, 93 violations) | Withdrawn (V1). The V1 checks fail on `ff4167b8` and pass on `19c068c2` |
| Spec question | AR-Q1: where a reopened, split-moved attribute shows under a later reply | Settled (W1). Layout only; nothing saved changes |
| Harness defects | J-M8-18 and J-M8-19 (both withdrawn); the T1 and S9 cases (judge §AQ, §AR); session 113 (§AS); `116cde0` 152, `066f6a8` 212 (§AR) | Each fixed in the judge's harness; each passes |

Earlier rounds' page defects, J-M8-1 to J-M8-17, are in `ISSUES.md`. All are fixed.

## 4. Gates on the final candidate

- **Judge §AS** (final harness, one browser at a time):
  - H-O1 144/144; H-O2 3/3 and H-O3 25/25 (§AR, inputs unchanged); witness runner 644/0; self-test 12/12;
  - all 26 recorded sets of V-O with every pin;
  - two fresh draws, 120/120 each, with no crash;
  - the control is still caught.
- **GitHub:**
  - `05db801`: acceptance 50760986932 and release verification 50760994403 both pass, 0 violations (`ci-05db801/`);
  - `b45fc99`: acceptance 50786980899 (H-O1 144/144) and release verification 50786986382 (V-S1–V-S10; V-O1–V-O3
    300/300 each; 0 violations) both pass (`ci-b45fc99/`).
- **Builder** (§24): witnesses 281/281, site 165/165, project mode 46/46, browser 193/193 ×3.

## 5. Disclosures

- Session 274 (CI `9d11691`) was an intermittent focus failure whose cause was not conclusively established.
- In judge §AS, set `m4` failed once on act times, during a 1.49 s backward step of the Windows clock
  (`judge-as/19c068c2/clock-steps-2026-12-21.txt`). Run again, it passed. The failed run is kept, and is not counted.
- In judge §AR, `m4` failed twice under memory pressure, with seven runs on one machine. Both runs passed alone.
- `ff4167b8` was not rerun in full after §AR. It is superseded.

## 6. Backlog (not in this release)

- Cross-section merges (V1, deferred capability).
- Merge-label editing, and the other non-blocking presentation improvements.
- AM-Q1, together with AR-Q1.
- Attribute relations not shown on the saved SDD's cards (UAT2-Q3, a presentation limitation).
- Card heading grammar (`What a Organization record is`).
- O-Q1 (two identical empty `Split from` blocks).
- Observation A (the refusal after a split and Reject thing names neither the thing nor the remedy).
