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

## Outcome (2026-12-23)

Evidence Graph answered in `communications/eg/incoming/2026-12-23-decisions-on-independent-review.md`. That settles
52 of the 53 items:

- **The seven that differed.** Evidence Graph accepts NSC's rules:
  - I-17: an empty value cut into parts gives no parts and no rejection (A3, B4, B9, B-Q6);
  - I-7: collisions compare values after normalization (B-Q7b);
  - NSC's part-chain form (A18, B22).
- **The seven that depended on a declared policy.** Evidence Graph declares absence on every attribute that has a
  source locator: identity components and references `no-value`, descriptive attributes `preserve`. That settles
  B2, B8, B11, B21, B-1, B-Q4 and B-Q5.
- **Still open: A-1b**, the trimming order (U8). Evidence Graph leaves it to NSC and NSC-GEN. Its controls declare no
  trimming on these attributes.

Evidence Graph's own requirements for U1 to U3:

- **U1, holes:** counted, but not reference entries. Positions are not renumbered.
- **U2, rejection records:** each holds the collection, the source location, the artifact digest, the reason, the
  original values of the rejected match's attributes, and any absent or unresolved reference evidence they carried.
- **U3, `failOnUnresolvedReference`:** `false`. An unresolved reference such as `TJ211` is kept and reported.

**Checked by the orchestrator:**

- **Contract digests.** Evidence Graph's ten `absence.empty` additions applied to the restored contracts give
  `51567a956cdb0b6a9c8bead247fd1c3d4a3324c34d4adc631930ef28a1565755` (A) and
  `62329b4f52d558fc619a2b0f99aa995caab25e167380068d5808c24a1555fb03` (B), the digests Evidence Graph states. The two
  data blocks are unchanged. Every other attribute already declared `no-value`, except `ref-duty`, which has no source
  locator.
- **Results.** `results.json`'s variant with these policies gives no rejections for A and two for B (`group-rows`
  row 2 and agent `members` row 2), as Evidence Graph now expects.
