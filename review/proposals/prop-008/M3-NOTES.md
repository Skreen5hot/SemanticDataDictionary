# prop-008 — M3 notes (the service)

## Builder (M3)

Written by Claude (an agent) at the direction of Aaron Damiano (registrar and product owner), as the builder of build
milestone M3 of prop-008: SDD-service v1.0 (`spec/sdd-service.md`, application v3.0.0) built in `src/core/` and the CLI
`src/cli/sdd.mjs`, on branch `p8-service` (from `8c530c8`, with `p8-spec` at `1b64dbb` merged by fast-forward for
W-CS6-Δ59 and W-CS6-Δ60). The independent generator and judge (`harness/`, `tools/run-witnesses.mjs`, `tools/lib/`,
`tools/oracle/`, `review/proposals/prop-008/aids/`) were not read. `spec/` was not edited; `site/` was not changed.

### 1. What was built

- **Things (C-S6, R-S36 to R-S40).** New `src/core/things.mjs`: the KNOWN THINGS lines of a previous SDD (R-S41); thing
  references and confirmation entries `{thing, by, at}` (R-S39 as revised); the construction of the things one act
  writes: referents keyed by their type's key, reply things keyed `th:` + their first evidence key with `#n`, known
  things accepted again, merges (survivor rules 1 to 4), splits, things no mapping names dropped, confirmations (latest
  `at`, a tie to the last entry), and the things a merge retires.
- **Formats.** Proposal v3 (`schemas/proposal-v3.schema.json`), template v4 (`spec/prompt-template-v4.txt`, the
  `previous:` line, the KNOWN THINGS block, the catalogue in its v1.0 order), `--max-lines` (default 120, W-PROMPT-LINES),
  PromptSet v3, CheckReport v4 (`previousSddSha256`), SDD v4 in context `sdd-v3.jsonld` (`things`, `retiredThings`; an
  attribute's `about`, `role` and `relation`).
- **Checks (C-S4).** The v1.0 traversal of R-S20 (things, then mappings with `referent`, `recordClass`,
  `referentClass`, `about`, `role`, `iceClass`, `relation`), E-CHK-THING-ID, E-CHK-EVIDENCE, E-CHK-REFERENT,
  E-CHK-REFERENT-CLASS, E-CHK-ABOUT, E-CHK-ROLE, W-CHK-THING-ICE, W-CHK-RANGE-AGENT (R-S8's Agent rule, in
  `src/core/terms.mjs`, used by C-S4, R-S17's R6, R-S35 and R-S42), an attribute's `relation` as a human-only field.
- **Accept (C-S6).** Decisions with `relations`, `confirmations`, `merges` and `splits` (malformed: E-USAGE first of
  all); `--known`; the refusals in R-S18's order (E-USAGE; E-ACC-UNVALIDATED; E-ACC-MISMATCH for paste, skeleton, R-S34,
  the known binding; E-ACC-UNCOVERED; the per-key known check; E-ACC-THING-ACT; E-ACC-RELATION; E-ACC-ABOUT;
  E-ACC-RANGE; E-ACC-UNCONFIRMED); R-S35's message in the rc.3 form; SDD v4.
- **Rerun (C-S7) and carry.** R-S17's R8 and R-S40 in `src/core/carry.mjs` (a thing is carried with its mappings;
  things retired when no attribute about them is a slot any more, or when a referent's type is removed); R-S16 and
  R-S24's refusals of earlier SDDs with their details.
- **Repair (C-S5).** The repair prompt keeps the checked prompt's `previous:` line and KNOWN THINGS lines.
- **Tests.** `src/test/witnesses.mjs` extended to every v1.0 witness the CLI can be driven on (§3); `src/test/schemas.mjs`
  moved to the v1.0 schemas and `shapes/sdd-v4.shacl.ttl`; new `src/test/shacl.py` (pySHACL over every SDD witness).

### 2. Readings taken (the narrowest reading; the rule and the witnesses that depend on it)

1. **R-S36, E-CHK-REFERENT for a shared referent.** When two type mappings of a reply name one referent, the later in
   skeleton order is refused; a referent counts as named even when its own check failed. Witness: W-CS4-Δ26.
2. **R-S36, a known referent.** A type's `referent` passes when it is a thing id of the reply, or the type's own key
   when that key is a KNOWN line's; a reply id (`t` + digits) never equals a key. Witnesses: W-CS4-Δ35, W-CS4-Δ36.
3. **R-S21, E-CHK-FIELDS's `{expected}` for a type.** "The v1.0 field set in R-S20's order" is read as the field set as
   R-S20 lists it: `key, referent, referentClass, recordClass, rationale` (not the check order, which puts
   `recordClass` before `referentClass`). No witness shows a type's E-CHK-FIELDS message; W-CS4-Δ13 shows an
   attribute's.
4. **R-S10, an attribute's `relation`.** E-CHK-HUMAN-FIELD for `relation` is listed after the four human fields, in
   R-S10's order. Witness: W-CS4-Δ27.
5. **R-S37, E-CHK-ROLE.** Checked only when `about` passed; the role values themselves are the schema's (R-S13).
   Witnesses: W-CS4-Δ23, W-CS4-Δ28.
6. **R-S23, a prompt without a KNOWN THINGS block.** A prompt with no `-----BEGIN KNOWN THINGS (untrusted)-----` /
   `-----END KNOWN THINGS-----` pair after its DATA block is not one this release writes: E-USAGE, as a missing
   `previous:` line is. Witness: W-CS4-Δ41 (by analogy; it does not remove the block).
7. **R-S39, `{key}` references.** A `{key}` reference names a thing of the previous SDD that this act writes before its
   merges and splits (carried or named again); a new reply thing keyed the same is not named by `{key}`. A reference to
   a thing an earlier merge took away names the survivor. Witnesses: W-CS6-Δ25, W-CS6-Δ45, W-CS6-Δ48 to Δ52, W-CS6-Δ60.
8. **R-S39, merge rule (3).** "The earlier acceptance" compares the previous SDD's records' `acceptance.at`, then key
   order. Witnesses: W-CS6-Δ48, W-CS6-Δ49.
9. **R-S39, E-ACC-THING-ACT's key.** Every failing merge, split or confirmation reference is collected; the refusal names
   the first in key order, a `{report, id}` reference that names nothing having key `null` and coming first.
   Witnesses: W-CS6-Δ33, W-CS6-Δ44.
10. **R-S39, a split.** A split is refused (E-ACC-THING-ACT, the original's key) when its attributes are not all about the
    original, when they are all of them, or when the original would keep no evidence. Duplicate attributes in one split
    are E-USAGE (the shape of the decisions). Witness: W-CS6-Δ33.
11. **R-S38, a confirmation naming nothing.** A confirmation whose reference names neither a thing of the previous SDD
    nor a thing of a supplied reply is E-ACC-THING-ACT; one that names such a thing that this act does not write has no
    effect. A split's new thing is named by every reference that names the original, a thing merged into it in this act
    included. Witnesses: W-CS6-Δ55, W-CS6-Δ59, W-CS6-Δ60.
12. **R-S35, a type and its referent thing.** A type mapping whose key is not a thing of the SDD to be written with its
    `referentClass` is refused E-ACC-ABOUT (key the type's key), beside the `about` check, in key order. No witness
    reaches it alone (W-CS6-Δ29 is an `about` refusal).
13. **R-S35 and R-S42, an attribute's relation.** Its domain side is the owning type's `referentClass` and its range
    side the class of the thing it is `about`; when the range side fails, E-ACC-RANGE's message names the thing:
    `The range of {relation} ({label}) does not admit {thing}, whose class is {class} ({label}) in this SDD. Decide
    the relation or the thing again.` (R-S35's form for types otherwise). Witness: W-CS6-Δ27 (code and key only).
14. **R-S35, an unmapped side.** A relation whose owning type is not mapped in the SDD to be written, or whose thing is
    not in it, is not checked (R-S8's unresolved case).
15. **R-S42, E-ACC-RELATION.** Also given when the chosen relation is not a permitted object property or is
    `sdd:NoRelation` (as M2's reading 8), and for a key that is not an attribute accepted in this act. Witness:
    W-CS6-Δ26.
16. **R-S17, `retired`.** The previous SDD's `retired` list is carried forward and the mappings whose keys are no longer
    slots are added to it. Witnesses: W-CS6-Δ35, W-CS6-Δ36.
17. **R-S17 and R-S40 across a term-list change.** Nothing is carried (SDD-F72); things are still retired by R-S40's
    rule. Witness: W-CS6-Δ10 (restated), C-S6 test "another term list".
18. **R-S18, the known binding.** Checked after R-S34 and before E-ACC-UNCOVERED; `--known` is read as `--previous` is
    (R-S16, R-S24) and must have the input's source format. The per-key check applies only when `--known` differs from
    `--previous` (by sha256) and names the first failing key in key order. Witnesses: W-CS6-Δ40 to Δ43, W-CS6-Δ59.
19. **R-S39, a thing accepted again.** Its record is the previous SDD's (class, label, evidence, rationale, `splitFrom`,
    provenance) with this act's acceptance; its confirmation is decided again in this act and not carried.
    Witnesses: W-CS6-Δ38, W-CS6-Δ43, W-CS6-Δ52, W-CS6-Δ59.
20. **R-S22, the repair prompt.** The `previous:` line and KNOWN THINGS lines are copied from the checked prompt; the
    report's `previousSddSha256` is not compared with them separately (the report's `promptSha256` binds them).
    Witness: W-CS5-Δ2.
21. **R-S23, `--max-lines` and `--known`.** Both are refused at argument parsing, before any input is read.
    Witnesses: W-CS3-Δ13.

### 3. Findings

- No witness file disagreed with these readings: every v1.0 witness driven through the CLI reproduces its issued file
  (exact bytes, `acceptance.at` masked for C-S6) or its stated refusal (code, key and, where the spec gives one,
  detail).
- `minimal/sdd-recheck-previous.jsonld` (W-CS7-Δ6's previous SDD) does not conform to `shapes/sdd-v4.shacl.ttl`: its
  Name `iceClass` is `cco:ont00001180`, not information content. That is the witness's purpose (R-S17's R6);
  `src/test/shacl.py` asserts that it does not conform and checks every other SDD witness for conformance.

### 4. Not done in M3

- `site/` is unchanged (out of scope). Its tests at the start of M3 and after: `src/test/site.mjs` 19/54, then 25/54;
  `src/test/project-mode.mjs` 16/39, then 14/39.
- The H-S1 network guard ("logs no attempt", W-CS2-Δ6, W-CS7-Δ26) is the judge's harness; the builder's tests check the
  refusal and its detail only.
- Properties V-S9 and V-S10 (random sequences) are not run by the builder's tests; the witnesses only.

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

### 4. Integration triage (the builder's v1.0 service, `c2cde8a`)

The coordinator integrated the builder's service with the judge's runner at `c2cde8a`. Against that service the runner
gave 421 pass and 8 fail. The judge triaged each failure from the spec text alone, without reading `src/` or `site/`.
All 8 were faults in the runner, and none was a product defect. After the fixes the runner gives **429 pass, 0 fail,
0 pending**:

| Capability | Pass |
|---|---|
| C-S1 | 70/70 |
| C-S2 | 14/14 |
| C-S3 | 40/40 |
| C-S4 | 53/53 |
| C-S5 | 15/15 |
| C-S6 | 111/111 |
| C-S7 | 57/57 |
| W-JS | 9/9 |
| other | 2/2 |
| static | 58/58 |

1. **W-CS4-Δ39: a runner bug.**
   - First problem: `canon` was used before its definition. It is now defined with the first helpers.
   - Second problem: the static check of the paste compared member order, which R-S13 and Δ39 itself say does not
     decide validity. The two objects are now compared with member order ignored.
2. **W-CS3-Δ18: a runner bug.** The check removed the label from the prompt as `JSON.stringify` writes it, without the
   escaping of U+2028 and U+2029 that R-S41 requires, so the label was never removed. It also counted fragments such as
   `-----END DATA-----`, which the prompt holds anyway: as a delimiter line, and in the hostile DATA description.

   The check now does two things:
   - It requires the R-S41-escaped label to occur exactly once.
   - It requires every label fragment that `hostile/prompt.txt` (the same prompt without known things) does not already
     hold to occur only inside that escaped label.
3. **W-CS6-Δ6 (two checks): a stale construction in the runner.** In v1.0, `minimal/check-report-open.jsonld` is
   bound to `minimal/sdd-partial.jsonld` (`previousSddSha256`, W-JS4). So without `--previous`, R-S18's E-ACC-MISMATCH
   comes first, because R-S18's refusals are checked first. The construction now gives `--previous
   minimal/sdd-partial.jsonld`, and the service answers `E-ACC-UNCOVERED` on `ot:Organization`.
4. **C-S6 R-S17 R5 (the judge's constructed reading): a stale construction in the runner.** Its inputs were W-JS3
   step 6's, whose report is bound to `minimal/sdd.jsonld`. With `--previous nsc/sdd.jsonld` this had two factors, and
   E-ACC-MISMATCH is a correct refusal. The construction now uses W-CS6-N's inputs, whose report binds no SDD, so the
   format is the one factor. The service answers exit 2 with E-USAGE ("made from another source format").

   The spec does not say which refusal comes first when a bound report and a format mismatch occur together. The judge
   does not test that case.
5. **W-CS6-Δ10 and W-CS6-Δ52: masking in the runner.** R-S39 says each thing written in an act takes this act's
   acceptance:
   - the referent of a type accepted in the act (a reply thing keyed by the type's key);
   - a known thing named again;
   - the survivor of a merge;
   - both things of a split.

   The runner had treated a thing that equals the previous SDD's as carried. In Δ10 nothing is carried (another term
   list), and in Δ52 the survivor is re-accepted, as the witness itself states. Such things now have `acceptance.at`
   masked, but only when the CLI's time lies within ±5 s of the act. The issued files hold the generator's fixed time.
   `confirmation` is still compared exactly.
6. **C-S7 end-to-end (W-JS3): a stale construction in the runner.** W-JS3 step 4 in v1.0 gives C-S3
   `--previous minimal/sdd.jsonld`. The runner's own chain had left it out, so `proposal-rerun.txt`, which is about the
   known `ot:Organization`, was checked against a prompt with no known things. The step now gives `--previous`.

**Product defects: none found.**

## Integration and the v2.0.0 pin (SDD, orchestrator)

Written by Claude (an agent, the SDD builder and orchestrator) at the direction of Aaron Damiano, registrar, on
2026-12-12. The registrar's direction: "Begin service implementation from 8c530c8. Preserve the real --known
confirmation chain and merge-then-split confirmation case as permanent regression witnesses, through the independent
generator/judge split. Incorporate the final rc.3 changes and pin the settled v2 replay code and resources."

### 1. How the work was split

| Branch (from `8c530c8`) | Who | What |
|---|---|---|
| `p8-spec` (`f5cf9b2`, `1b64dbb`) | spec author's delegate, then the independent generator | W-CS6-Δ59 (a real `--known` chain: Alice confirms in act 1, Bob accepts in act 2 with `--known` the original SDD; negatives E-ACC-MISMATCH) and W-CS6-Δ60 (merge, then split of the survivor, confirmed by an entry naming the thing merged away; negative E-ACC-UNCONFIRMED); R-S38/R-S39 settle the generator's reading 4; operator scene W-PRO8-Δ11; eight files issued (M2-NOTES §13) |
| `p8-service` (`efc4196`, `b338ede`) | builder | `src/core` and the CLI at v1.0; `src/test/witnesses.mjs` (229 tests), `schemas.mjs`, `shacl.py` (section *Builder (M3)*) |
| `p8-judge` (`6bddbe1`) | independent judge | `tools/run-witnesses.mjs` at v1.0 (every one of the spec's 201 witness ids), `tools/lib/things-spec.mjs`, `harness/os1_judge.py` at v4 (section *Judge (M3)*) |

The branches were merged on `prop-008` (`c2cde8a`); the judge's runner then gave 421 pass and 8 fail against the
builder's CLI. The judge triaged all 8 (its §4): each was its own runner's error or an input it had built for v0.8.1,
and none was a product defect. After the runner fixes (`89d0cb2`): 429 pass, 0 fail.

### 2. The final rc.3 and the v2.0.0 pin

- `prop-009` at `bcb5013` (rc.3 as returned to the registrar on 2026-12-12) is merged (`1586c28`). The builder had
  already implemented rc.3's R-S35 message with class labels; prop-008's `accept.mjs` is kept, and R-S35's text takes
  rc.3's label sentence.
- `vendor/sdd-v2.0.0/`: 34 files, `site/session.mjs`, its import closure and its resources, each
  `git show bcb5013:<path>` unedited ([`PROVENANCE.md`](../../../vendor/sdd-v2.0.0/PROVENANCE.md)); registered in
  `tools/vendor-check.mjs`. A smoke run of the pinned session on an rc.3 SDD (`sddVersion` 3) and its schema gives 3
  items, all carried and reconsiderable, as rc.3 does. The page does not use it yet: wiring `sdd-work/3` replay to it
  is M4 (CV-O4).
- **The pin is of rc.3, not of a release.** v2.0.0's release approval is held. If v2.0.0 is released from a tree whose
  session, core or resources differ, the folder must be re-pinned from the release commit before prop-008 merges.

### 3. Results on `prop-008` (integrated)

| Check | Result |
|---|---|
| `node tools/run-witnesses.mjs` (the judge's, v1.0) | 429 pass, 0 fail, 0 pending |
| `python -I harness/os1_judge.py .` (the judge's) | 541 checks, 0 failed |
| `node tools/oracle-check.mjs` | oracle-v1 37, whole entries and `previousSddSha256` |
| Builder: `witnesses`, `schemas`, `shacl.py` | 229/229, PASS, PASS |
| `vendor-check` (6 modules, v2.0.0 included), `witness-check` (205 files), `registry-check` (500 rows), `citations` (230), `build-term-list --check` | all ok |
| Page tests (`site/` is M4) | `site.mjs` 25/54, `project-mode.mjs` 13/39 |

### 4. Open for the registrar

1. **A key freed by a merge, reused by a split in the same act.** Not settled by the text; Δ60 was built to avoid it
   (the split moves Cost Center, giving `#2`).
2. **Refusal order: a report bound to a previous SDD and a source-format mismatch together.** The spec does not say
   which refusal wins (E-ACC-MISMATCH or E-USAGE); the judge does not test it; the builder's CLI gives E-ACC-MISMATCH
   when both occur.
3. **W-CS6-Δ57 and Δ58 state only E-USAGE**, so a CLI that refuses `confirmations` altogether passes them (only Δ23
   then catches it). Stating the detail would make them bite.
4. **A second E-ACC-RANGE message.** For an attribute's relation whose range is a thing, the builder's message names
   the thing (`… whose class is {class} ({label}) in this SDD. Decide the relation or the thing again.`). R-S35/R-S42
   state only the type form; the witnesses check code and key. The text should state it.
5. The judge's editorial findings 1, 2 and 4 are corrected in the spec (`caba7a1`): thing keys opaque once written
   (V-S9, the shapes' comment), W-CS6-Δ35's re-accepted known thing, R-S13 naming proposal-v3.
6. **Not done in M3** (M4 and M5): the page; the property suites V-S9 and V-S10 against the product; mutant builds;
   H-S1's network guard over the v1.0 CLI.

## Builder (M3 corrections)

An agent (Claude), at Aaron Damiano's direction, on the registrar's review of M3. Spec at `de7ad99` (each change carries
a "2026-12-12, on the registrar's review of M3" note); the nine witness files from `p8-fix-gen` (`4677fbf`) merged.
The builder did not read `harness/`, `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/` or
`review/proposals/prop-008/aids/`, and did not edit `spec/` or `site/`.

### 1. What changed, by rule

- **R-S36 / R-S20, referent reservation** (`src/core/check.mjs`). A referent is reserved only when its type's `referent`
  check passes; a failing `referent` reserves nothing, so only the wrong type has E-CHK-REFERENT, whichever comes first
  (W-CS4-Δ42, W-CS4-Δ43). A mapping refused E-CHK-FIELDS never reaches the check, so reserves nothing; a reservation
  stands when its `referentClass` then fails. Reading 1 of "Builder (M3)" is overruled by this.
- **R-S17 / R-S40, retired history** (`src/core/accept.mjs`, `src/core/things.mjs`). `retired` = the previous SDD's
  entries whose key is not a slot of the current skeleton, byte-identical, plus the mappings this act moves there;
  `retiredThings` = the previous SDD's and those this act retires (R-S40 or a merge), less any whose key is a type
  slot's. Both are written in every act, a term-list change included. A key so dropped from `retiredThings` is not
  reserved for key assignment. Reading 16 is superseded (it kept every previous entry, which gave W-CS6-Δ64 a
  `retired` of two).
- **R-S39, key assignment with merge then split** (`src/core/things.mjs`). No change in behaviour: a split's candidate
  key was already taken only by a thing of the act holding it after the merges and earlier splits, or one in
  `retiredThings` (this act's merges included). A comment states the rule; W-CS6-Δ61 and Δ62 pin it.
- **R-S18, refusal order.** No code change: the CLI already checked the known binding (E-ACC-MISMATCH) before the
  source format of `--previous` and `--known` (E-USAGE), and that before E-ACC-UNCOVERED and the per-key known check
  (W-CS6-Δ65, W-CS6-Δ66).
- **R-S39 / R-S23, the confirmations detail** (`src/core/things.mjs` `confirmationsFault`, used by `readDecisions`). The
  E-USAGE stderr `message` is R-S39's template for the first fault: `confirmations must be an array`, else for the first
  faulty entry the members, `thing`, `by`, `at` faults in that order (W-CS6-Δ57, Δ58, Δ67). `isConfirmationEntry` is
  replaced by it.
- **R-S35 / R-S42, the thing-range message** (`src/core/accept.mjs` `relationRangeFailure`). For an attribute's relation
  the range side (the thing) is judged first; the type is named only when the range side passes and the domain side
  fails (W-CS6-Δ27 restated, W-CS6-Δ68). Reference and containment relations keep the domain side first.

### 2. Tests

- `src/test/witnesses.mjs`: W-CS4-Δ42 and Δ43 (prompt built and checked line by line against `full/prompt.txt` and
  `full/prompt-server.txt`, pastes built as the text describes, errors compared whole including `message`, then each of
  the five files byte for byte); W-CS6-Δ27 and Δ57/Δ58 with their exact messages and Δ57/Δ58's controls; Δ61–Δ64
  checked field by field from the text and then against the issued SDDs (Δ63 also as a real chain, act 1's own output as
  act 2's `--previous`, `acceptance.at` masked; Δ64 byte for byte, as it writes no acceptance); Δ65–Δ68.
- Results on `p8-fix-build` after the merge: `witnesses` 239/239 (229 before; the nine new files compared byte for byte,
  each matching its registry row's sha256); `schemas` PASS (149 witness files); `shacl.py` PASS (47 SDD witnesses, 1
  expected not to conform). Page tests unchanged: `site.mjs` 25/54, `project-mode.mjs` 13/39.
- The new `witnesses.mjs` run against the code at `de7ad99` (before these corrections): 234/239. It fails W-CS4-Δ42,
  W-CS6-Δ27, Δ57/Δ58, Δ67 and Δ64; W-CS4-Δ43, W-CS6-Δ61–Δ63, Δ65, Δ66 and Δ68 already held there and are regression
  pins for this code.

### 3. Readings

1. **R-S40's exception is applied to every retired thing**, the ones this act's merges retire included; none of those
   can have a type slot's key (a referent always survives a merge, rule 1), so the filter has no effect there.
2. **R-S39's detail covers `confirmations` only.** `readDecisions` still checks JSON, object and unknown members first,
   then `confirmations`, then `by`, `decisions` and the other members; a file with an unknown member and a malformed
   `confirmations` gets the unknown-member detail. No witness combines them.
3. **The range-side-first order is for attribute relations only**, as R-S35 says ("for an attribute's relation").
   `relationRangeFailure` is shared with `site/session.mjs`, so the page's message for such a failure changes with it;
   `site/` itself is unchanged.
4. Items 1–4 of "Open for the registrar" above are settled by the spec at `de7ad99` and pinned by W-CS6-Δ61/Δ62,
   W-CS6-Δ65/Δ66, the restated W-CS6-Δ57/Δ58 with Δ67, and W-CS6-Δ27/Δ68.

## Judge (M3 corrections)

Written by the independent judge, an agent (Claude) acting at the direction of the registrar, Aaron Damiano, on
2026-12-12. The work was done on branch `p8-fix-judge` from `de7ad99`, which holds the spec text dated "2026-12-12, on
the registrar's review of M3". The same independence rules held as before. `src/cli/sdd.mjs` was only run as a program,
never read, and `src/`, `site/` and `aids/` were not read.

### 1. Why the runner passed the product on the registrar's two points

1. **The referent claim (W-CS4-Δ42).** The case: one type wrongly names another type's known key, and the other type
   names it validly.
   - The runner judged only the witnesses the spec stated. Its E-CHK-REFERENT expectations were entries copied from the
     witness text: W-CS4-Δ25, Δ26 and Δ36. None of those puts two type mappings in one batch where one claims the
     other's known key.
   - The runner had no code of its own for R-S36's reservation rule, and it ran no G4 property suite over replies.
   - So the product's second error, on the type that was valid, was never provoked.

   The runner now has its own rule (`things-spec.mjs`, `referentErrors`): a referent is reserved only once its type's
   `referent` check passes. It runs this rule on both orders of the two types.
2. **Retired history across a later act (W-CS6-Δ63).**
   - No witness ran an act whose `--previous` already held a non-empty `retired`. W-CS6-Δ35 and Δ36 create `retired`
     from an SDD that had none, and the chains W-CS6-Δ55 and Δ59 retire nothing.
   - The runner compared each SDD only with its expected file. `sddProblems` looks at a single SDD, so no check compared
     an act's output with its `--previous`.

   The runner now checks every C-S6 run that has a `--previous` (`historyProblems`):
   - every previous `retired` entry whose key is not a slot again must be written byte-identical, and none whose key is
     a slot again;
   - the same for `retiredThings`, against type slots;
   - both lists must be sorted by key;
   - no key the previous SDD retired may key a thing, except a restored type's key.

   The product kept the history on the registrar's case: W-CS6-Δ63 passes. The new check finds the opposite fault
   instead (defect 3 in §3).

### 2. What was added (all from the spec text)

The rule code is new in `tools/lib/things-spec.mjs`:
- `referentErrors` (R-S20, R-S36);
- `splitKey`: a key a merge of this act took from a new thing is free; a retired thing's key, from the previous SDD or
  from this act's merge, is taken (R-S39);
- `confirmationsDetail` (R-S39's detail order);
- `attributeRangeMessage` (R-S35: the range side is judged first, and the type is named only when the domain side alone
  fails);
- `historyProblems` (R-S17, R-S40).

`stderrIs` now compares the stderr line's `message` exactly wherever a witness gives it (R-S23).

The witnesses added to `tools/run-witnesses.mjs`:
- **W-CS4-Δ42 and Δ43.** The judge builds the prompt: `full/prompt-server.txt` with its DATA block replaced by the
  two type lines of `full/prompt.txt`. It builds the two pastes in `proposal-server-known.txt`'s layout, and the reports.
  These run against the CLI now. The issued files will be compared with the judge's constructions once they exist.
- **W-CS6-Δ61 and Δ62.** The expected SDDs are built from Δ46's and Δ25's issued SDDs, with the judge's split key.
- **W-CS6-Δ63.**
  - Act 2 is built from S1: Status and `ot:Hardware` are accepted by Dana, and everything else is byte-identical.
  - It is also run as a real chain, with act 1's output as act 2's `--previous`.
- **W-CS6-Δ64.** Built from `sdd-purchase-retired.jsonld` by the witness text.
- **W-CS6-Δ65**, in both forms.
- **W-CS6-Δ66.** This replaces the judge's former constructed R5 reading.
- **W-CS6-Δ67 (a) to (d)**, each with its control.
- **W-CS6-Δ68**, with its exact message.
- **W-CS6-Δ27, Δ57 and Δ58 restated.** Each message is computed by the judge's rule, checked against the stated text,
  and then compared exactly with the CLI's. Δ57 and Δ58 now have controls. This answers the judge's earlier finding
  that Δ57 and Δ58 could not tell a broken CLI from a correct one.

**The nine issued files.** The generator issued them on branch `p8-fix-gen` at `4677fbf`, merged here at `1e787c4`:
- `full/prompt-org-person.txt`, `proposal-referent-claimed.txt` and `proposal-referent-claimed-after.txt`;
- `check-report-referent-claimed.jsonld` and `check-report-referent-claimed-after.jsonld`;
- `full/sdd-retired-kept.jsonld` and `full/sdd-purchase-restored.jsonld`;
- `minimal/sdd-merged-split-reuse.jsonld` and `minimal/sdd-merged-split-reserved.jsonld`.

Each file is byte-equal to the judge's own construction (the nine static checks pass), and each is also run against the
CLI. Nothing is pending.

### 3. Results against the M3 product (the CLI in this worktree)

462 pass, 11 fail, 0 pending.

| Capability | Pass |
|---|---|
| C-S1 | 70/70 |
| C-S2 | 14/14 |
| C-S3 | 40/40 |
| C-S4 | 57/59 |
| C-S5 | 15/15 |
| C-S6 | 124/133 |
| C-S7 | 57/57 |
| W-JS | 9/9 |
| other | 2/2 |
| static | 74/74 |

The product already does these correctly:
- W-CS4-Δ42's prompt;
- W-CS4-Δ43;
- W-CS6-Δ61 and Δ62;
- W-CS6-Δ63, both the direct run and the chain;
- W-CS6-Δ65, Δ66 and Δ68;
- every control.

The 11 failures are the four defects below. Defects 1 and 3 each fail twice, once on the judge's construction and once on
the issued file.

Product defects, each with the rule it breaks:

1. **W-CS4-Δ42 (R-S20, R-S36).**
   - Command: `sdd check full/skeleton.jsonld <prompt> <paste>`.
     - The prompt is `sdd prompt full/skeleton.jsonld full/inventory.jsonld --keys '["ot:Organization","ot:Person"]' --previous full/sdd.jsonld`.
       It is byte-equal to the judge's prompt, and that check passes.
     - The paste is the witness's: `ot:Organization` with referent `ot:Person`, then `ot:Person` with referent
       `ot:Person`.
   - Expected: exit 1, exactly one error, E-CHK-REFERENT on `ot:Organization` (value `ot:Person`).
   - Got: a second E-CHK-REFERENT, on `ot:Person` (value `ot:Person`).
2. **W-CS6-Δ27 (R-S35 as restated).**
   - Command: W-CS6-Δ21's inputs with `"relations": {"at:Organization/Cost Center": "cco:ont00001798"}`.
   - Expected stderr `message`: `The range of cco:ont00001798 (is supervised by) does not admit th:at:Organization/Cost Center, whose class is cco:ont00001180 (Organization) in this SDD. Decide the relation or the thing again.`
   - Got: `The domain of cco:ont00001798 (is supervised by) does not admit ot:Organization, whose referentClass is cco:ont00001180 (Organization) in this SDD. Decide the relation or the type again.`
   - So the product judges the domain side first. It names the type even when the range side, the thing, also fails.
3. **W-CS6-Δ64 (R-S17 as restated).**
   - Command: `sdd accept full/skeleton.jsonld full/inventory.jsonld <decisions: by "Aaron Damiano", decisions []> --checked full/check-report-valid.jsonld full/proposal-valid.txt --previous full/sdd-purchase-retired.jsonld`.
   - Expected `retired`: `[]`. Purchase Cost and Purchase Date are slots again, are listed in `open`, and are not written
     to `retired`.
   - Got: `retired` holds both entries of S1 while they are also in `open`.
   - This breaks R-S17's "mappings, open and retired disjoint". Everything else checked matches: 49 mappings, the three
     open keys, the ten things, and `retiredThings`.
4. **W-CS6-Δ57, Δ58 and Δ67 (a) to (d) (R-S39, R-S23 as restated).**
   - Each refusal gives exit 2 and E-USAGE as required.
   - But every one carries the same `message`:
     `decisions: "confirmations" must be an array of {"thing": <thing reference>, "by": <name>, "at": "YYYY-MM-DDTHH:MM:SSZ"}`.
   - The spec requires R-S39's fixed detail naming the index of the first faulty entry:

     | Witness | Required `message` |
     |---|---|
     | Δ57 | `confirmations[0].by must be a non-empty string` |
     | Δ58 | `confirmations[0].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ` |
     | Δ67 (a) | `confirmations[0] must be an object whose only members are thing, by and at` |
     | Δ67 (b) | `confirmations[0].thing must be a thing reference` |
     | Δ67 (c) | `confirmations must be an array` |
     | Δ67 (d) | `confirmations[1].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ` |

### 4. Findings and readings

1. **Δ61–Δ64 were judged before their files existed.** The judge built each expected SDD from an issued SDD of the same
   act without the new factor (Δ46's, Δ25's and S1), changing only what the witness text changes. This reads "the
   survivor's class, label and rationale" for the split's new thing as the survivor's whole record, with `key`,
   `evidence` and `splitFrom` replaced. The new thing has the same provenance and this act's acceptance, as R-S39 states.
2. **Δ64's `source` is read as the full fixture's `source`**, taken from `full/sdd-things.jsonld`. The runner checks it
   equals `full/sdd.jsonld`'s.
3. **When both sides of an attribute's relation fail only as Agent cases,** R-S35 and R-S42 make it a warning, so the
   judge's message function ignores Agent failures. No witness puts an Agent case in an E-ACC-RANGE message.
4. **R-S17's disjointness was not checked before.** The `historyProblems` check made the Δ64 defect visible. Without it,
   only the issued file would show it.

## The registrar's review of M3 (2026-12-12): corrections, integrated (SDD, orchestrator)

Written by Claude (an agent, the SDD builder and orchestrator) at the direction of Aaron Damiano, registrar.

**What was asked.** Two corrections before M3 signoff, each with a regression witness: (1) reserve a referent only
after its reference check passes; (2) retain retired history, stated in R-S17, with a two-act witness and the
generator and judge aligned. And four rulings on §4 of the integration notes above: a merge-freed key may be taken by a
new, unwritten thing, retired keys stay reserved; E-ACC-MISMATCH before a source-format E-USAGE; a stated
confirmation-entry detail with a valid-entry control for each negative; the full thing-range message, with labels.

**How.** The spec author's delegate wrote the text (`de7ad99`, service spec only: R-S36, R-S17/R-S40, R-S39,
R-S18, R-S23, R-S35/R-S42; witnesses W-CS4-Δ42, Δ43, W-CS6-Δ27 and Δ57/Δ58 restated, Δ61–Δ68). Then, in parallel and
each from that text: the generator issued nine files and corrected its own retired-history code (it had dropped the
previous `retired`; M2-NOTES §14), `4677fbf`; the builder corrected the product (`f561efc`, section *Builder (M3
corrections)*); the judge added its own rule code and exact-message checks, recorded why its runner had passed the
product on both points (section *Judge (M3 corrections)*), and found four product defects against the M3 product,
which are the ones the builder had corrected.

**Results on `prop-008` after the merge.**

| Check | Result |
|---|---|
| `node tools/run-witnesses.mjs` (the judge's) | 473 pass, 0 fail, 0 pending |
| `python -I harness/os1_judge.py .` | 553 checks, 0 failed |
| `node tools/oracle-check.mjs` | oracle-v1 39 (the two new referent reports included), whole entries |
| Builder: `witnesses`, `schemas`, `shacl.py` | 239/239, PASS, PASS |
| `vendor-check` (6 modules), `witness-check` (214 files), `registry-check` (509 rows), `citations` (230), `build-term-list --check` | all ok |
| Page tests (`site/` is M4) | `site.mjs` 25/54, `project-mode.mjs` 13/39 |

The builder's new tests fail on the M3 code (234/239: W-CS4-Δ42, W-CS6-Δ27, Δ57/Δ58, Δ67, Δ64), and the judge's runner
fails the M3 product on four defects, so the corrections are caught by both.

**Still open for the registrar.**
1. A reference or containment failing on **both** sides: the text does not say which side the E-ACC-RANGE message
   names. The generator and the product both name the domain; nothing pins it.
2. The source-format E-USAGE has no stated detail (only the code is asserted).
3. The generator's G4 adds the referent-claim mutation (120 draws); V-S9 and V-S10 against the product, mutant builds
   and H-S1 over the v1.0 CLI remain for M5.

### Witness references, corrected (the registrar's review of `758f7cb`)

The orchestrator's handoff for `758f7cb` named the wrong witnesses for several subjects. The specification, the
registry and the judge's runner use these, and the sections above agree with them:

| Subject | Witnesses |
|---|---|
| Referent claims (R-S36) | W-CS4-Δ42, Δ43 |
| Merge-freed key reuse and reservation (R-S39) | W-CS6-Δ61, Δ62 |
| Retired history retained and restored (R-S17, R-S40) | W-CS6-Δ63, Δ64 |
| Binding and source-format precedence (R-S18) | W-CS6-Δ65, Δ66 |
| Confirmation details and controls (R-S39, R-S23) | W-CS6-Δ57, Δ58, Δ67 |
| Thing-range messages (R-S35, R-S42) | W-CS6-Δ27, Δ68 |

The two-act retired-history witness is W-CS6-Δ63 (`sdd-retired-kept.jsonld`), with W-CS6-Δ64 the restoration
(`sdd-purchase-restored.jsonld`). The registrar accepted the M3 corrections on this review and directed M4.

## Spec author's delegate (M3 acceptance review and M4 locators)

Written by Claude (an agent, the SDD specification author's delegate) at the direction of Aaron Damiano, registrar
and product owner, on the registrar's review of `758f7cb`: "These are small specification and verification
completions." Independence kept: I read `spec/`, `schemas/`, `fixtures/`, `review/` (not `aids/`) and
`harness/UI-CONTRACT.md`, ran `node src/cli/sdd.mjs` as a black box, and read no product, generator or judge code.

### What changed

`spec/sdd-service.md` (v1.0, still pending the registrar's review; each change marked *(2026-12-12, on the
registrar's review of `758f7cb`.)*):

- **R-S35**, *Which side a reference or containment names*. A side fails by an error when one of its failures is
  not an Agent case. The domain is named when both sides fail by an error, the range when only the range side does,
  and the domain when only the domain side does. A side whose failures are all Agent cases is never named, and a
  relation with only Agent cases is not refused. A reference from a type to itself is named once, as the domain.
  The attribute rule (range first) is unchanged.
- **R-S8 and R-S21 unchanged.** C-S4's E-CHK-RANGE message names no side
  (`{field} {value} does not admit the referent classes it connects (domain/range).`), so the order is R-S35's alone.
  R-S35 now says so. No W-CS4 witness is needed.
- **R-S17**, *The detail*. C-S6 checks `--known` as well, after `--previous`. The E-USAGE detail is fixed as
  `the {which} SDD was made from another source format ({sddFormat}); this input is {inputFormat}`:
  - `{which}` is `previous` for C-S7's previous SDD and for C-S6's `--previous`, and `known` for C-S6's `--known`;
  - `previous` is named when both SDDs have another format;
  - `{inputFormat}` is the Skeleton's `source.format` at C-S6, and the format read at C-S7.
- **R-S18**, *refusal order*. The order is unchanged: malformed inputs, then the binding, then the source format.
  R-S18 now cites the detail and the new witnesses.
- **V-S5** extended and pinned to the new witnesses.
- **Status cell**: one sentence added.
- **§11**:
  - four files pending issue;
  - new entry *Prop-008 M3 acceptance review*, with both rulings quoted and the registrar's corrected witness table.

`harness/UI-CONTRACT.md`: a new section of 30 locator rows for operator spec v1.0 (below).
`spec/sdd-operator.md`: unchanged.

### Witnesses specified

| Id | One line | Inputs |
|---|---|---|
| W-CS6-Δ69 | Both sides fail by an error → the domain is named. (a) Department *precedes*: `ot:Person` named, not `ot:Organization`. (b) A self-reference: reply b's process Person against the carried Manager *is supervised by*. Each has a control. | (a) new `full/proposal-person-sides.txt` and its report. (b) issued reply b. |
| W-CS6-Δ70 | The range side alone fails → the range is named. W-CS6-Δ17's command, with W-CS6-Δ18 as the control. | issued |
| W-CS6-Δ71 | The domain side alone fails → the domain is named: `ct:ot:Hard Drive` *has participant*, with a reject control. | new `full/proposal-server-sides.txt` and its report |
| W-CS6-Δ72 | Agent cases on the domain side and an error on the range side → the range is named: Owner *has interest in*, with a reject control. | person-sides |
| W-CS6-Δ73 | An error on the domain side and Agent cases on the range side → the domain is named: Blade Server *is interest of*, with a reject control. | server-sides |
| W-CS6-Δ74 | Agent cases only → no refusal. Manager *sends* is accepted, and C-S4 warned W-CHK-RANGE-AGENT. W-CS6-Δ72 is the negative, and W-CS6-Δ28 covers both sides. | person-sides |
| W-CS6-Δ75 | The `--known` SDD's source format alone → the detail names `known`. (b) Both SDDs nsc → it names `previous`. The control exits 0. | issued |
| W-CS6-Δ76 | The binding comes before the `--known` SDD's format (E-ACC-MISMATCH). Control: `--known minimal/sdd.jsonld` → `minimal/sdd-v2.jsonld`. | issued |
| W-CS6-Δ77 | Malformed inputs come before the binding and the format: (a) `confirmations` not an array; (b) a version-3 nsc `--previous`. Control: W-CS6-Δ65's first command, E-ACC-MISMATCH. | issued (`superseded/v8/nsc/sdd.jsonld`) |
| W-CS6-Δ65, W-CS6-Δ66, W-CS7-Δ9 (restated) | Each now asserts the full detail. W-CS6-Δ66 gains a control: `--previous minimal/sdd.jsonld` → `minimal/sdd.jsonld`. | issued |

**Pending issue** (no hashes; for the generator to make from the text):

- `fixtures/witnesses/full/proposal-person-sides.txt`
- `fixtures/witnesses/full/check-report-person-sides.jsonld`
- `fixtures/witnesses/full/proposal-server-sides.txt`
- `fixtures/witnesses/full/check-report-server-sides.jsonld`

Every refusal writes nothing. The exit-0 controls are compared by their stated outcomes against issued SDDs, so no
SDD file is new.

### CLI outputs observed (`node src/cli/sdd.mjs`, worktree `p8-spec3` at `fe49a51`)

To check reachability, I built the two new replies in a scratch directory from the witness text. I then ran C-S4 on
each:

- both exit 0, `validated`, with `previousSddSha256` = `0e81e7a6…` (`full/sdd.jsonld`);
- the warnings were exactly as W-CS6-Δ69 and Δ71 state.

The scratch files are not committed: the generator issues its own.

**(a) Which side the E-ACC-RANGE message names.** The `message` member of each stderr line, exit 1 each:

- Δ69 (a), person-sides, Department accepted:
  `The domain of bfo:BFO_0000063 (precedes) does not admit ot:Person, whose referentClass is cco:ont00001262 (Person) in this SDD. Decide the relation or the type again.`
- Δ69 (b), reply b, `ot:Person` accepted:
  `The domain of cco:ont00001798 (is supervised by) does not admit ot:Person, whose referentClass is bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again.`
- Δ70, W-CS6-Δ17's command:
  `The range of bfo:BFO_0000176 (continuant part of) does not admit ot:Server, whose referentClass is bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again.`
- Δ71, server-sides, Hard Drive:
  `The domain of bfo:BFO_0000057 (has participant) does not admit ot:Hard Drive, whose referentClass is cco:ont00000117 (Information Processing Artifact) in this SDD. Decide the relation or the type again.`
- Δ72, person-sides, Owner:
  `The range of cco:ont00001984 (has interest in) does not admit ot:Person, whose referentClass is cco:ont00001262 (Person) in this SDD. Decide the relation or the type again.`
- Δ73, server-sides, Blade Server:
  `The domain of cco:ont00001866 (is interest of) does not admit ot:Blade Server, whose referentClass is cco:ont00000420 (Computer) in this SDD. Decide the relation or the type again.`

Each full stderr line is
`{"code":"E-ACC-RANGE","key":"<key>","field":"relation","value":"<curie>","rule":"R-S35","message":"…"}`.

The exit-0 cases:

- Δ74 exits 0, and only Manager's mapping differs from `full/sdd.jsonld`.
- Every reject control exits 0 with only that key moved to `open`.
- Δ69 (b)'s control exits 0. It changes `ot:Person`'s mapping, Manager's mapping and the thing `ot:Person`, and
  nothing else.

**(b) The source-format detail.** The stderr lines, verbatim:

- W-CS6-Δ66, and W-CS6-Δ65's second command (exit 2):
  `{"code":"E-USAGE","message":"the previous SDD was made from another source format (nsc/1.0); this input is jira-assets-import/2021_09_15"}`
- Δ75 (a) (exit 2):
  `{"code":"E-USAGE","message":"the known SDD was made from another source format (nsc/1.0); this input is jira-assets-import/2021_09_15"}`
- Δ75 (b): the `previous` line above.
- W-CS7-Δ9 (exit 2):
  `{"code":"E-USAGE","message":"the previous SDD was made from another source format (jira-assets-import/2021_09_15); this input is nsc/1.0"}`
- Δ76 (exit 1):
  `{"code":"E-ACC-MISMATCH","key":null,"field":null,"value":"6c80a4276acea200a20ac5f4ee5470be99a588c5b6fb0b9739395b01729aee0c","rule":"R-S18","message":"Check report 1 was made against the known things of the SDD 6c80a4276acea200a20ac5f4ee5470be99a588c5b6fb0b9739395b01729aee0c, which is not the known SDD of this act."}`
- Δ77 (a): `{"code":"E-USAGE","message":"confirmations must be an array"}`
- Δ77 (b): `{"code":"E-USAGE","message":"the previous SDD has sddVersion 3; this release reads only sddVersion 4"}`
- The controls of Δ66, Δ75 and Δ76 exit 0. Each equals its stated SDD with `acceptance.at` masked.

The template is today's text. It already names which SDD (`previous` or `known`), the SDD's format and the input's
format. So it differs from today's output in nothing.

### Does the product conform?

Yes, on both points, on every command above. **The builder needs no product change.**

| Role | What to do |
|---|---|
| Generator | Issue the four files pending issue from the witness text, in `full/proposal-server-known.txt`'s layout. Add them to the registry with their hashes. |
| Judge | Check W-CS6-Δ69 to Δ77 with exact `message` comparison and their controls. Check the restated details of W-CS6-Δ65, Δ66 and W-CS7-Δ9. Note that the message function must ignore a side whose failures are all Agent cases (Δ72, Δ73) and must not name the range when both sides fail (Δ69 (a), where the two sides name different types). |
| Builder | Add regression tests for Δ69 to Δ77 against the issued files. M4 builds the page to the new UI-CONTRACT rows. |

### Observations for the registrar (not changed here)

1. **R-S24's version detail for a `--known`.**
   - With `--previous minimal/sdd.jsonld --known superseded/v8/nsc/sdd.jsonld`, the refusal names `previous`:
     `the previous SDD has sddVersion 3; this release reads only sddVersion 4`.
   - R-S18 says a `--known` SDD "is read as `--previous` is (R-S16, R-S24)". R-S24's template names only `previous`.
   - So today's text is defensible. It is unlike the new source-format detail, which names `known`.
   - No witness pins it.
2. **C-S3's own source-format detail (R-S41) is worded differently and is not pinned.**
   - `sdd prompt` with a previous SDD of another format gives
     `{"code":"E-USAGE","message":"the previous SDD was made from nsc/1.0 input; this skeleton is jira-assets-import/2021_09_15"}`.
   - W-CS3-Δ16 asserts only the code.
   - The ruling concerned C-S6's precedence, so I left R-S41 alone. If one wording is wanted everywhere, that would
     be a product change at C-S3.

### M4 locators (`harness/UI-CONTRACT.md`)

30 rows in a new section, *Things, acts on things and the v1.0 page*:

- the things section and each thing's block, identified by `data-thing` and `data-report`, or `data-known` for a
  known thing: its id or key, `{class} ({label})`, its label, evidence and rationale, and the items about it;
- *About the record* and *Not said*;
- the unsaved-thing text;
- rows on a thing's block, W-CHK-THING-ICE among them;
- the information-content note, **Confirm assessed** and its recorded text;
- **Reject thing**;
- **Merge with…** and **Split…**, their dialogs, choices and buttons, and their recorded results, each with its own
  **Clear decision**;
- the `Relation` select, with its first option, three `optgroup` labels, option texts and values;
- the checked-for-nothing note, the relation-cleared note and the before-Accept relation-not-carried note;
- the E-ACC-ABOUT hint;
- **Lines per batch**;
- the refused version-3 previous SDD;
- things in a saved SDD's review;
- the version-3 SDD's read-only view and its *New SDD from this* note;
- the `sdd-work/3` draft that is not continued.

**Gaps for the registrar.** I did not invent behaviour for these. Each is a point where a scene or the contract
needs something the operator spec does not state:

1. **A refusal that names a thing, in the notice beside Save SDD.**
   - CV-O3's notice says `{key}: {message} ({code}; its row is on the item.)`, and its `Go to {key}` link focuses
     "the item".
   - RV-O4 and W-PRO8-Δ1 put E-ACC-UNCONFIRMED and E-ACC-THING-ACT rows on the thing's block, keyed by SDD R-S39's
     key. For a new thing that key (`th:…`) is assigned at save, and no item carries it.
   - The spec does not say:
     - whether the notice says "item" for these refusals;
     - which element the link focuses;
     - how a block shown by its reply id is found by a `th:` key.
   - The contract therefore fixes no target for that link.
2. **Several validated replies.**
   - CV-O2 puts `Things ({n})` "under a validated reply". With two replies (W-PRO1-Δ14, Δ15, V-O1), the spec does
     not say whether each reply has its own section or only the reply each item shows. It also does not say how
     thing ids that repeat across replies (`t1` in each) are told apart.
   - The contract adds `data-report` so a block can be found either way, but the number of sections is unstated.
3. **One element per item.**
   - CV-O2 shows a thing's type and attributes on its block, each with its own Accept and Reject. W-PRO8-N says the
     section "precedes every item".
   - The contract assumes each key is shown once, inside its thing's block, and places reference and containment
     items after the thing sections. The spec does not say where those items, which are about no thing, are shown.
4. **The merged-away thing's block.**
   - After **Merge**, W-PRO8-Δ2 says Cost Center is under t1's block. The spec does not say whether t2's block
     remains, nor where `{a} and {b} will be saved as {survivor}.` is shown.
   - "Clear decision on the merged thing" does not say which block holds the button.
   - The contract puts the text and its **Clear decision** in one `merge-note` element in the things section.
   - For the same reason, each thing act's **Clear decision** sits inside that act's element: a thing can hold a
     confirmation and a merge at once, and the spec does not say which act one button would clear.
5. **Dialog dismissal.** The Merge and Split dialogs name only **Merge** and **Split**. No scene needs to close one
   without acting, so the contract defines no **Cancel**.
