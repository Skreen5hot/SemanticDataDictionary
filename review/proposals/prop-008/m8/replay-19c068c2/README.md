# U1–U5 replay: `19c068c2` against `2e6bb806`

**By:** the SDD orchestrator (Claude, an agent, at Aaron Damiano's direction), 2026-12-20.

**Why.** The registrar's direction of 2026-12-20 (second, `registrar-direction-2026-12-20b.md`) keeps Aaron's U4 and U5
passes, made on `2e6bb806…9013`, and asks only for retests that are specifically affected. The final candidate
`19c068c2…cff6` (prop-008 `3026652`) adds the decision round to `5826d9b0`: Q-M8-3, -4, -6, -7, -8 and -13 and P-Q1,
with the settlements of 2026-12-20 and 2026-12-21 (S2 reversed by the fourth settlement, V1). This replay shows whether the walkthrough's path is changed.

**How.** The four Playwright scripts are the ones in `replay-5826d9b0/` and are copied here. They run on the same two
prepared projects, in Chromium and in project mode. The `2e6bb806` logs are the ones recorded in `replay-5826d9b0/`.

**Result** (`diff-summary.txt`). U3, U4 and U5 are identical. U1–U2 differ only in the name of the SDD saved at U2.2,
which carries the save's time and hash. The scripts for U1–U2 and U3 end with a timeout at their known stopping points
(U3's start and the old U4 part); this is expected.

**No manual step needs repeating.** The builder reports independently that U1–U5 are not reached. U4's merge is made in
one section with no previous SDD, so its dialog offers the same choices as before.

**Limit.** This replays the texts the walkthrough reads. It is not a usability check: Aaron's passes judged usability.
