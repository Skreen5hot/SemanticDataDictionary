# Independent review of Evidence Graph's expected results (2026-12-23)

The reviewer was Claude, an agent, commissioned by the SDD orchestrator at Aaron Damiano's direction (approved
2026-12-23). The orchestrator also recorded the review here.

**What the reviewer could read:**

- the reviewed NSC request v0.3 (`../reviewed/nsc_enhancement_request-v0.3.md`);
- Evidence Graph's reply (`../original/reply_to_v0_3_review.md`);
- the NSC-VAL v0.4 specification text of candidate `Skreen5hot/nsc` `4110132` (unfrozen).

**What it could not read:**

- SDD's expected-tables proposal, acceptance, change-log and review files;
- the `communications/` record;
- NSC's step-1 controls and its draft.4 fixtures;
- SDD's `src/`, `site/`, `aids/`, `harness/`, `tools/` and `judge*`.

The point was independence from both SDD's proposal and NSC's controls.

| File | What it is |
|---|---|
| `REPORT.md` | The reviewer's report: digest check, interpretations, verdicts (38 confirmed, 7 differ, 7 depend on a declared policy, 1 underdetermined, of 53), and items the answers do not cover |
| `egreview.mjs` | Reference script: restores the fixtures, checks the four digests, computes every policy variant, lists departures from Evidence Graph's tables, and writes `results.json` |
| `valcount.mjs` | Validator diagnostic counts with SDD's pinned `nsc-validator/1.0.0`: A 113; B 182 as held, 172 restored |
| `results.json` | The script's output |

**Recording changes.** The orchestrator made two kinds of change. Only these two, and nothing in the content:

- the scripts' default input paths, from absolute paths on the review machine to paths relative to this folder;
- the rerun directory in `REPORT.md` §9.

Rerun in this folder with `node egreview.mjs`, then `node valcount.mjs`. The rerun reproduced `results.json` byte for
byte.

**Status.** This is evidence, not agreement. Evidence Graph owns the execution expectations, and NSC owns the
semantics, which are unfrozen. Each item marked Differs, or as depending on a declared policy, is for those teams to
settle.
