# prop-008 M3 notes

## Judge (M3)

Written by the independent judge for prop-008. The judge is an agent (Claude) working at the direction of the registrar,
Aaron Damiano, on 2026-12-12, in the worktree branch `p8-judge`. That branch merges `p8-spec` at `1b64dbb`, which holds the spec text
`f5cf9b2` and the eight files issued for W-CS6-Δ59 and Δ60. The judge read only `spec/`, `schemas/`, `shapes/`,
`context/`, `ontology/`, `fixtures/`, `vendor/`, `harness/`, `tools/` and this folder, without its `aids/`. It did not read
`src/` (it only ran `src/cli/sdd.mjs` as a program), `site/`, or the generator. It edited no spec or witness file.

### 1. What was built

- **`tools/run-witnesses.mjs`** (helpers in the new `tools/lib/things-spec.mjs`). The runner now judges every C-S\*
  witness of `spec/sdd-service.md` v1.0 and the journeys W-JS1–W-JS6. All 201 witness ids in the spec are named by at least
  one check:

  | Capability | Witness ids | Checks |
  |---|---|---|
  | C-S1 | 36 | 70 |
  | C-S2 | 7 | 14 |
  | C-S3 | 19 | 40 |
  | C-S4 | 42 | 53 |
  | C-S5 | 3 | 15 |
  | C-S6 | 61 | 111 |
  | C-S7 | 27 | 57 |
  | W-JS | 6 | 9 |
  | other | – | 2 |
  | static | – | 58 |
  | **Total** | **201** | **429** |

  "Static" checks judge an issued witness file against the spec text alone, with no CLI run. One example: each paste must be
  its stated source file with exactly the stated edits, in that file's layout. Another: each SDD's things, keys,
  confirmations and evidence must be the ones the judge's own R-S36–R-S39 compute.

  How the runner checks:
  - Every SDD the CLI writes is checked against the judge's V-S9-style constraints (`things-spec.mjs` `sddProblems`) as
    well as compared to the witness.
  - The rule-stated outcomes come from the judge's own code:
    - the prompt's KNOWN block and `previous:` line, and the batching by `--max-lines`;
    - R-S39 survivors, candidate keys, `#n` suffixes and merge-carried attributes;
    - the confirmation each entry covers (R-S38);
    - the plans for C-S7 (`expectedPlanV1`).
  - `acceptance.at` is masked within ±5 s, but only where the rule says this act writes it: mappings decided `accept`, and
    things that are new, changed, re-accepted or named again. `confirmation` is compared exactly.
  - The pending mechanism is kept (`pendingWitness`: "fixture not yet issued: …"). Nothing is pending now.

- **`harness/os1_judge.py`** now covers v1.0:
  - schemas sdd-v4, check-report-v4, prompt-set-v3 and proposal-v3, and shapes sdd-v4;
  - an SDD is checked in `sdd-v3.jsonld`, every other artifact in `sdd-v2.jsonld`;
  - replies are extracted as R-S13 states, then validated;
  - superseded/v7 files must be rejected. Superseded/v8 SDDs, CheckReports and PromptSets must be rejected. Superseded/v8
    RerunPlans must stay valid, because that format is unchanged;
  - new corruptions for things, confirmations, `retiredThings`/`mergedInto`, `about`/`role`/`relation`,
    `previousSddSha256`, `maxLines`, W-CHK-RANGE-AGENT, and the two contexts swapped;
  - new SHACL corruptions for R-S36, R-S37, R-S38 and R-S42;
  - `minimal/sdd-recheck-previous.jsonld` must still be exactly the document W-CS7-Δ6 describes, and must not conform.

### 2. Results

- **`python -I harness/os1_judge.py <root>`:** 541 checks, 0 failed.
  - 143 current witness artifacts validate: CheckReport 37, Inventory 31, PromptSet 2, RerunPlan 19, SDD 43, Skeleton 11. Of these, 46 are NSC.
  - All 37 current replies validate against proposal-v3, and each one's CheckReport agrees (none says E-CHK-SHAPE).
  - Every superseded reply is rejected.
  - Every current SDD witness conforms to sdd-v4 under sdd-v3.jsonld, except the one the spec defines as invalid.
- **`node tools/run-witnesses.mjs` against the v0.8.1 CLI** (what `src/cli/sdd.mjs` is at this commit): 206 pass, 223 fail,
  0 pending.
  - All 58 static checks pass, so the issued files agree with the judge's reading of the spec, W-CS6-Δ59 and Δ60 included.
  - Every witness that v0.8.1 can still satisfy passes: C-S1 69/70, C-S2 13/14, plus the refusals that do not depend on
    the new formats.
  - Every failure is v1.0 behaviour the v0.8.1 CLI does not have yet:

  | Cause | Failures |
  |---|---|
  | E-CTX-EXTERNAL on a version-4 SDD or the `sdd-v3.jsonld` context | 61 |
  | The CLI fails before the output can be judged (mostly C-S4 or C-S6 runs inside a chain or construction) | ~40 |
  | C-S6 refuses the v1.0 decisions members (`relations`, `confirmations`, `merges`, `splits`) | 23 |
  | E-CHK-SHAPE on proposal-v3 replies | 20 |
  | "Paste does not hold the reply its report describes": v0.8.1 cannot read a v1.0 CheckReport | 15 |
  | Unknown `--previous`, `--max-lines` or `--known` (C-S3 and C-S6) | 21 |
  | Template v3 instead of v4: no `previous:` line (byte 187) | 10 |
  | The R-S24 detail says "only sddVersion 3" | 9 |
  | CheckReport v3: no `previousSddSha256` (byte 210) | 3 |
  | Other: the old CATALOGUE headers (W-CS3-Δ17), batching without the line limit (W-CS3-Δ2, Δ4), W-CS7-Δ21 accepted | – |

  - **W-CS6-Δ59** has 10 checks:
    - prompt;
    - static paste;
    - check;
    - act 1, with `--known` and without;
    - static S1;
    - act 2;
    - the real chain, where act 1's own output is act 2's `--previous`;
    - static S2;
    - the two E-ACC-MISMATCH negatives: no `--known`, and `--known` = S1.

    The statics pass. The CLI runs fail (unknown `--previous` and `--known`; E-CTX-EXTERNAL).
  - **W-CS6-Δ60** has 5 checks: static paste, check, accept, static SDD by the judge's R-S38/R-S39, and the t1 negative.
    - The judge computes that t2 survives the merge (both are new things from one report with no `at`, so the earlier
      candidate key wins: `th:at:Organization/Cost Center` < `th:at:Organization/Name`).
    - The split's thing takes `th:at:Organization/Cost Center#2`.
    - The entry naming t3 covers both, so the expected negative is `E-ACC-UNCONFIRMED` on `th:at:Organization/Cost Center`.

    The statics pass. The CLI runs fail (unknown `confirmations` member).

### 3. Findings

1. **V-S9 and the shapes' header against the ruling that keys are opaque.**
   - V-S9 says "every thing key is a type key or `th:` + an evidence key".
   - The header comment of `shapes/sdd-v4.shacl.ttl` says the same.
   - W-CS6-Δ32's `full/sdd-split-suffix.jsonld` keeps `th:at:Hardware/Purchase Cost`, whose evidence is
     `[Purchase Date]` after the split moved Purchase Cost away. So do the survivors of Δ46 and Δ60.

   Narrowest reading taken: R-S39 as ruled ("keys are opaque"). A key is built from an evidence key when the thing is first
   keyed, and is kept after that. V-S9 and the shapes' comment should say so. No SHACL constraint depends on it, because the
   pattern checks key syntax only.
2. **W-CS6-Δ35 and Δ36 say "the other ten things byte-identical".** R-S39 re-accepts a known thing that an accepted
   mapping names again (`ot:Hardware` there).
   - The two agree only because the witness acts use the same `by` and a fixed `at`.
   - The runner masks such a thing's `acceptance.at` as re-accepted.
   - The issued `sdd-name-reaccepted` agrees, with ORG accepted by Dana.

   The spec could say "byte-identical except the re-accepted ones".
3. **W-CS6-Δ57 and Δ58 do not discriminate on their own.** They state only `E-USAGE`, exit 2, so v0.8.1 passes both by
   refusing the `confirmations` member altogether. They have force only together with W-CS6-Δ23 (a well-formed entry is
   accepted). A stated detail would make each one bite.
4. **R-S13's first sentence still names `schemas/proposal-v2.schema.json`.** Its v1.0 sentence corrects this to
   proposal-v3. Read as proposal-v3. Editorial.
5. **Unstated details, so not compared:**
   - the `value` of W-CS4-Δ27's E-CHK-HUMAN-FIELD;
   - the `rule` member, except where a witness gives an entry in full;
   - the refusal code for R-S35's type-thing class mismatch, which no witness pins.

   The R-S39 members of the decisions are optional, and the runner sends them only where a witness gives them.
6. **Inputs the spec describes but no file holds.** The runner builds these from the stated recipe and checks them:
   - W-CS6-Δ43 and Δ49 expected SDDs. Δ49's builder is first checked against Δ48's issued file.
   - W-CS6-Δ10's previous SDD, built from `minimal/sdd.jsonld`.
   - W-CS4's one-factor pastes, built from `proposal-things` or `proposal-valid`. Under rule T, W-CS4-Δ2's Budget mapping
     is given `about`/`role` and Δ19's variant is given `role` `describes`, the narrowest edits that keep each one factor.
7. **Gaps in W-CS3:**
   - W-CS3-Δ3 (subset) names no file. `prompt-open.txt` needs `--previous minimal/sdd-partial.jsonld`, so the runner
     checks only Δ3's DATA keys. It runs the W-JS4 prompt as a separate check.
   - W-CS3-Δ11 says "from 52 up, one batch" and is silent on 42–51. The runner checks 40, 41, 52 and 120 only.
   - W-CS3-Δ18's "the label occurs only inside its KNOWN line" is checked with fragments longer than 12 characters.
8. **Readings for W-CS6-Δ59 and Δ60.**
   - Δ59's act 1 is also run without `--known`, because the spec says the file is then the same.
   - Δ59 is also run as a real chain, with act 1's output as act 2's `--previous`.
   - Δ59's negatives expect exit 1 and no SDD, exactly as stated.
   - Δ60's survivor, keys and coverage are computed by the judge (§2) and agree with the issued
     `minimal/sdd-merged-split-ice.jsonld`.
