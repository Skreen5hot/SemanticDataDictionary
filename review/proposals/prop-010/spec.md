# prop-010 Draft 1: the spec author's record

**Written by Claude (Claude Opus 5.5), an agent, the spec author's delegate, at the direction of Aaron Damiano,
registrar and product owner, through the orchestrator.** 2026-12-23. This record covers writing package B as a
specification. Nothing was built, and no fixture was created or edited.

## 1. What I read, and what I did not

**Read:**
- `spec/sdd-service.md` and `spec/sdd-operator.md`.
- `spec/prompt-template-v4.txt`.
- `harness/UI-CONTRACT.md`, the rows on the Relation chooser, a draft not continued, a refused previous SDD and the five answers.
- `schemas/` and `shapes/sdd-v4.shacl.ttl`.
- `fixtures/`: witness files read as data and given to the CLI. None was edited.
- `ontology/term-list.json`.
- `vendor/cco-upstream/CommonCoreOntologiesMerged.ttl` and `vendor/ontology-template/bfo-core-extract.ttl`, computed over with rdflib.
- `project/EG-ENHANCEMENT-PLAN.md`; `project/PLAN.md` (the rows around OS-9); `project/DECISIONS.md` (ADR-011, ADR-012); `project/KNOWN-LIMITATIONS-v2.0.md` (item 6 only, by search).
- `review/proposals/prop-009/prop-009.md`; parts of `review/proposals/prop-008/prop-008.md` (its header and §3.6 to §4).
- `review/requests/eg-2026-12-17/reviewed/sdd_enhancement_request-v0.3.md`, in parts.
- NSC's checkout in the session scratchpad (`nsc-main`): `docs/NSC-VAL-V0.3.3-SPEC.md`, `src/` and `vendor/`, including their git history between `44494fb`, `4651336` and `324edf3`.
- `vendor/nsc/PROVENANCE.md` and `vendor/sdd-v2.0.0/PROVENANCE.md`, for the pin convention.
- `communications/nsc/outgoing/2026-12-23-draft4-consumer-review.md`, for what SDD promised NSC.
- `tools/build-term-list.mjs` (its first 130 lines). I ran `tools/registry-check.mjs`, `tools/citations.mjs`, `tools/witness-check.mjs` and `tools/vendor-check.mjs` as tools.

**Not read:**
- `src/` and `site/`;
- `harness/`, except `UI-CONTRACT.md`;
- `tools/run-witnesses.mjs`, `tools/lib/` and `tools/oracle/`;
- any `aids/` folder;
- builder records (`M*-NOTES.md`, `builder*.md`, `orchestrator.md`);
- any `judge*` path. I did not look for `judge.md` "Task Z".

The CLI was run only as a black box (§2). I opened nothing else in the scratchpad.

## 2. Black-box checks and their results

Every run is `node src/cli/sdd.mjs …` at `aaf40fc` (v3.0.0), or NSC's validator run directly. The scratch folder is
`C:/Users/aaron/AppData/Local/Temp/claude/s/945613247032/scratchpad/p10spec-runs/`. Its scripts are `anon.py`,
`anon2.py`, `cmp.mjs`, `val.mjs`, `mk.mjs`, `predict.mjs` and `closure.mjs`.

1. **Unchecked relations pass silently.** `sdd check full/skeleton.jsonld full/prompt.txt full/proposal-valid.txt` gives output identical to `full/check-report-valid.jsonld`: validated, with the only warning W-CHK-THING-ICE on `t9`. The reply uses four relations with an unchecked side:
   - `cco:ont00001939`, both sides anonymous;
   - `cco:ont00001925`, none/none;
   - `bfo:BFO_0000171`, both anonymous;
   - `bfo:BFO_0000084`, range anonymous.
2. **W-CS4-Δ44's input.** `full/proposal-valid.txt` with `at:Hardware/Owner`'s relation set to `cco:ont00001922` (*has recipient*) checks validated. It gives W-CHK-THING-ICE, then W-CHK-RANGE-AGENT on Owner with the message `relation cco:ont00001922 (has recipient) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). …`.
3. **Term list counts.** Of 265 permitted object properties:
   - CCO: 112 name a domain, 110 a range, 97 both, 100 neither;
   - BFO: 28 name a domain, 31 a range, 23 both, 4 neither;
   - group (c), properties naming neither: 104.
4. **Anonymous sides (rdflib 7.6.0).** There are 30 class expressions as `rdfs:domain` or `rdfs:range`, all in the CCO merged file: 15 domain and 15 range, 19 `owl:unionOf` and 11 `owl:intersectionOf`. They give 24 properties with an anonymous side, listed in prop-010 §3.1. No side is mixed. The output is `unnamed-sides.json`.
5. **Validator 1.0.0 against 1.1.1** on every `fixtures/nsc/**/*.contract.json` (34). Verdict, level, readiness, `computedSha256`, codes and paths are identical. Messages differ only in NSC-A03, in `two-entities.contract.json` and `two-entities-moved.contract.json`.
6. **Which files changed.** Between `44494fb` and `4651336`, only `src/nsc-validator.mjs` and `src/rules-value.mjs` differ, and nothing under `src/` or `vendor/` differs from `4651336` to `324edf3`. Every message `rules-value` emits is reworded. The S00 fallback is now `inadmissible input`. S99 and the `rules-provenance` and `rules-reference` messages are unchanged.
7. **The 1.1.1 verdict change.** I built scratch contracts from `teams.contract.json` plus attributes Founded (`date`), Updated (`datetime`) and Standup (`time`):
   - an `enum` of `["2024-01-15T10:30:00.000+0000"]` on Updated is valid under 1.0.0 and invalid under 1.1.1, with NSC-R14 at `/entities/0/attributes/5/constraints/enum`, `one or more enum values are not admissible for the declared kind.`;
   - in-form enums are valid under both.
8. **Today's temporal output.** `sdd parse` on that contract exits 0, with FL-DATATYPE-PENDING ×3 (keys Founded, Standup, Updated), FL-MULTILINE, FL-NO-LABEL and FL-NSC-FINDING NSC-A05. Its Skeleton slots have `datatype` `null`.
9. **C-S3 does not check the Skeleton's schema.** `sdd prompt` accepted a Skeleton edited to `xsd:date` on an NSC date slot, exiting 0.
10. **Today's refusal.** `contractVersion` `"1.1"`, `"2.0"`, `1.0` (a number), absent, and `{"kind": "something-else"}` all exit 2 with `the input is neither a Jira Assets import schema (no member "kind") nor a Normalized Source Contract (kind normalized-source-contract, contractVersion 1.0)`. `sdd rerun` with the 1.1 contract gives the same.
11. **A version-5 SDD.** Given as `sdd rerun --previous` with `sddVersion` 5, it exits 2 with `the previous SDD has sddVersion 5; this release reads only sddVersion 4`.
12. **Corpus.** No witness or fixture contract has a temporal NSC attribute. FL-DATATYPE-PENDING appears only in `schemas/inventory-v2.schema.json`.
13. **Witness impact, by embedded digests.** Unchecked warnings change 13 CheckReports and 54 files in all. The re-pin changes 7 files. Both together change 58. With `sddVersion` 5 written for every SDD, 142 of 264 change (`closure-all.txt`, `closure-nobump.txt`).
14. **rdflib.** An indication only, not the enterprise stand-in: rdflib 7.6.0 accepts `2024-01-15T10:30:00.000+0000` and `2024-01-15T10:30:00` as `xsd:dateTime` without marking them ill-typed.

After the edits:
- `node tools/registry-check.mjs` reports `ok: 557 registry rows recompute …`.
- `node tools/citations.mjs` reports `ok: 371 cross-document citations …` (345 at baseline).
- `node tools/witness-check.mjs` and `node tools/vendor-check.mjs` pass unchanged.

## 3. Commits (branch `prop-010`, worktree `sdd-wt/p10spec`)

- `32fed35`: prop-010 Draft 1 and the spec text in both documents, with the generated tables regenerated.
- This record follows in the next commit.

Nothing is pushed or merged.

## 4. What the product must change (for the builder, once approved)

**First, before any other change:**
1. Freeze `src/test/fixtures/v300-build-project.json` from the v3.0.0 code before any change (AC5, W-PRJ-Δ22). It must hold:
   - committed `sdd-work/4` reviews of a Jira schema, of `teams.contract.json`, and of a contract with `date`, `datetime` and `time` attributes;
   - a carried rerun;
   - an attribute relation chosen from the third group;
   - one unfinished draft, with the SDD bytes v3.0.0 saves from it.
2. Pin v3.0.0's engine in `vendor/sdd-v3.0.0/`, as `vendor/sdd-v2.0.0/` is: `site/session.mjs` and its import closure, `src/core`, `vendor/nsc` at 1.0.0, the term list as v3.0.0 has it, template v4 and the schemas. Add a `PROVENANCE.md` and extend `tools/vendor-check.mjs`.

**The term list:**

3. `tools/build-term-list.mjs` writes the top-level member `anonymous_sides` before `terms_sha256` (R-S44), from the class-expression `rdfs:domain` and `rdfs:range` of the two pinned files. `terms` and `terms_sha256` (`a9e01756`) must not change, and `--check` must still pass.

**The engine:**

4. C-S4 raises W-CHK-UNCHECKED-DOMAIN and W-CHK-UNCHECKED-RANGE: entry `{code, key, field, value, rule, message, basis}`, with R-S20's order and R-S21's templates. Write `schemas/check-report-v5.schema.json` (v4 plus the two codes and `basis`, keys of either format). C-S5 is unchanged: warnings are not in a repair prompt.
5. R-S28: `date` → `xsd:date`, `datetime` → `xsd:dateTime`, `time` → `xsd:time`. FL-DATATYPE-PENDING is no longer raised. Write `schemas/skeleton-v4.schema.json`.
6. C-S2 refuses an Inventory holding FL-DATATYPE-PENDING, with R-S46 (b)'s detail.
7. C-S3, C-S4, C-S5 and C-S6 refuse a Skeleton with a temporal NSC slot whose `datatype` is `null`, with R-S46 (c)'s detail. The check comes after R-S23's and R-S34's checks.
8. Write `sddVersion` 5, with `schemas/sdd-v5.schema.json` and `shapes/sdd-v5.shacl.ttl`. Read a previous or known SDD of version 4 or 5, and refuse any other with the detail `… this release reads only sddVersion 4 or 5`.
9. Apply R-S17's R9 in C-S6's `--previous` merge, in C-S7's judgment and in the page's carry. R-S40 stays on R1 to R7.

**The validator:**

10. Re-pin `vendor/nsc/` to `Skreen5hot/nsc` `4651336`: `src/nsc-validator.mjs` and `src/rules-value.mjs`, byte-identical to that commit. Rewrite `vendor/nsc/PROVENANCE.md` and update the pins `vendor-check` checks.
11. Detection (C-S1, C-S7, and the page's reader, which is C-S1's) gives R-S25's new details for `kind` `normalized-source-contract` with another or no `contractVersion`. Every other refusal keeps its detail.

**The page:**

12. Save sessions as `sdd-work/5`. Replay `sdd-work/4` with the pinned v3.0.0 engine. List an `sdd-work/4` draft, but do not continue it (RV-O1's text).
13. In a new SDD from a version-4 SDD, carry all but the temporal NSC attributes, with RV-O1's version-4 text.
14. The Relation chooser: the third group's label `No named domain or range, nothing checked ({n})`, the option suffixes, and the texts shown when a property is chosen (CV-O2).
15. Unchecked rows on their items (RV-O4). The E-USAGE row for another `contractVersion`. A temporal attribute's datatype in its details.

**Checks and release:**

16. Check that every reader of `sdd-relay-material/3` accepts CheckReport v5 entries (CC-9). Run CC-4 and CC-5 against v3.0.0's page and CLI.
17. The application version becomes v3.1.0 (Q8). The release notes say that a v3.1.0 Skeleton is not to be given to v3.0.0.
18. Known limitations:
    - replace item 6 (dates and times);
    - add that no tool checks a source value against a temporal datatype;
    - add that a relation's unchecked side is reported, not judged.

**Not the builder's:**
- The generator issues the fixtures and witnesses of §5 and the aid.
- The judge adds R-S44 to the independent oracle and the UI-contract additions (SDD-operator §15).

## 5. Pending files (none exists; none is issued before approval)

**New inputs:**
- `fixtures/nsc/temporal.contract.json`
- `fixtures/nsc/temporal-enum.contract.json`
- `fixtures/nsc/invalid/temporal-enum-jira.contract.json`
- `fixtures/nsc/invalid/contract-version-1.1.contract.json`
- `fixtures/nsc/invalid/contract-version-absent.contract.json`
- `fixtures/witnesses/full/proposal-owner-recipient.txt`
- `fixtures/witnesses/full/proposal-owner-norelation.txt`
- `fixtures/witnesses/minimal/sdd-version4.jsonld`
- `fixtures/witnesses/nsc/inventory-temporal-v1.0.jsonld`
- `fixtures/witnesses/nsc/skeleton-temporal-v1.0.jsonld`
- `fixtures/witnesses/nsc/prompt-temporal-v1.0.txt`
- `fixtures/witnesses/nsc/proposal-temporal-v1.0.txt`
- `fixtures/witnesses/nsc/check-report-temporal-v1.0.jsonld`
- `fixtures/witnesses/nsc/sdd-temporal-v4.jsonld`

**New outputs:**
- `nsc/inventory-temporal.jsonld`
- `nsc/inventory-temporal-enum.jsonld`
- `nsc/inventory-temporal-enum-jira.jsonld`
- `nsc/skeleton-temporal.jsonld`
- `nsc/prompt-temporal-keys.txt`
- `nsc/proposal-temporal-keys.txt`
- `nsc/check-report-temporal-keys.jsonld`
- `nsc/sdd-temporal.jsonld`
- `nsc/rerun-plan-temporal.jsonld`
- `full/check-report-owner-recipient.jsonld`
- `full/check-report-owner-norelation.jsonld`
- `minimal/sdd-withdrawn-from-v4.jsonld`

**Schemas, shapes, vendor and term list:**
- `schemas/check-report-v5.schema.json`
- `schemas/skeleton-v4.schema.json`
- `schemas/sdd-v5.schema.json`
- `shapes/sdd-v5.shacl.ttl`
- `ontology/term-list.json` with `anonymous_sides`
- `vendor/nsc/` at `4651336`
- `vendor/sdd-v3.0.0/`

**Aid:** `review/proposals/prop-010/aids/anonymous-sides.py`.

**Re-issue:** 142 current witness files under Q2 (A), or 58 under (B). Their v1.0 bytes go to
`fixtures/witnesses/superseded/v1.0/`.

**Frozen by the builder:** `src/test/fixtures/v300-build-project.json`.

## 6. Unsettled

- **CC-6:** which validator build NSC-GEN vendors (OS-15).
- **CC-7:** whether EG's publisher and the RML consumer read version 5 (OS-16).
- **CC-4:** what v3.0.0's page does with `sdd-work/5` files. It is not verified, because I may not read `site/`.
- **The UI-contract additions** are listed, not made.
- **The pinned engine's exact file list** follows `vendor/sdd-v2.0.0/` by convention. The builder fixes it.
