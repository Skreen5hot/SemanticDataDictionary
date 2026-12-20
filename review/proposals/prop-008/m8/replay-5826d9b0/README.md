# U1–U5 replay: `5826d9b0` against `2e6bb806`

**By:** the SDD orchestrator (Claude, an agent, at Aaron Damiano's direction), 2026-12-20.

**Why.** Under the direction of 2026-12-20 (`registrar-direction-2026-12-20.md`), Aaron's U4 and U5 passes were made on
`2e6bb806…9013`, and their standing on the replacement page has to be shown. The replacement `5826d9b0…d200` (prop-008
`7a63e30`) adds the J-M8-15, J-M8-16 and J-M8-17 fixes to `2e6bb806`.

**How.**
- Four Playwright scripts (copied here) drive the walkthrough's steps in Chromium, in project mode, on the two prepared
  projects that `uat-projects/make-uat-projects.mjs` builds. They log every text the steps look at.
- The two pages run the same scripts. Fixtures are read from the repository's `fixtures/`.
- The scripts cover:
  - `uat-replay.mjs`: U1–U2. It stops where U3 begins.
  - `uat-replay-34.mjs`: U3. It stops at its old U4 part.
  - `u4final.mjs`: U4 steps 1–9.
  - `u5.mjs`: U5.

**Result** (`diff-summary.txt`). U3, U4 and U5 are identical. U1–U2 differ only in the name of the SDD saved at U2.2,
which carries the save's time and hash. The U3–U5 logs on `2e6bb806` are also identical to the replays made on that page
before Aaron's U4 run.

**No manual step needs repeating.** The judge (§AI, §AK) and the builder (§22.6, §22.7) reached the same conclusion
independently: none of the three fixes is on the walkthrough's path.

**Limit.** This is a replay of texts, not a usability check. Aaron's passes are what judged usability.
