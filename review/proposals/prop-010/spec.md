# prop-010 Draft 2: the spec author's record

**Written by Claude (Claude Opus 5.5), an agent, the spec author's delegate, at the orchestrator's direction, for
Aaron Damiano, registrar and product owner.** 2026-12-30; revised twice on 2026-12-31.

This record covers rebasing package B onto SDD v3.1.0 (`703122e`) on the registrar's rulings of 2026-12-30:
- on Q1 to Q11;
- on the replay of earlier work;
- on Q8's condition.

The revision of 2026-12-31 applies the reviewer's REV-2026-12-30-007 and the registrar's rulings recorded in ARCH-2026-12-31-012: Q12 A, Q14 (release-specific notices), Q15 B, Q16 A, Q17 A, Q18 B, Q19 A, CC-10 A, and the no-rebuild rule extended to v3.1 reviews and `sdd-work/4` drafts.

It replaces Draft 1's record (2026-12-23), which is in this file's history. Nothing was built, and no fixture was
created or edited.

## 1. What I read, and what I did not

**Read:**
- `spec/sdd-service.md` and `spec/sdd-operator.md` (v1.1), which I edited to v1.2, *proposed*.
- `review/proposals/prop-010/`: Draft 1, its record and `REVIEW-2026-12-24.md`.
- `ontology/term-list.json`.
- `vendor/ontology-template/bfo-properties.json` and `cco-properties.json`: the asserted `domain`, `range`, `anonymous_domain` and `anonymous_range` fields.
- `fixtures/witnesses/` (the 264 current files, read as data, for digests and contents); `fixtures/nsc/**/*.contract.json` (28 files, given to NSC's validator).
- `vendor/nsc/`, `vendor/sdd-v2.0.0/` and `vendor/sdd-v2.0.0-rc.2/`: file lists, sizes and digests only, and `vendor/sdd-v2.0.0/PROVENANCE.md`.
- NSC's repository: `git archive`s of `44494fb` (1.0.0) and `d1452d4` (tag `v1.2.0`), in a private scratch folder outside the SDD repository.
- A copy of the CCO 2.2 merged Turtle, verified by its SHA-256 (`a9453382…`, as the term list's `upstream_files` records), and the BFO extract, in the same scratch folder.

**Not read, opened, listed, searched or run:**
- `src/` and `site/`;
- `harness/`, except `UI-CONTRACT.md`, which I did not edit;
- `tools/run-witnesses.mjs`, `tools/lib/` and `tools/oracle/`;
- any `aids/` folder;
- any `judge*` path;
- `m7/ci-*` and `m8/ci-*`;
- the review mailbox folders.

**Run:** no repository tool that may load `tools/lib/`. That rules out `tools/citations.mjs`, `tools/registry-check.mjs`, `tools/witness-check.mjs` and `tools/review_data_check.py`. I did not run SDD's CLI (`node src/cli/sdd.mjs`), its page or its build. The citation indexes were kept by hand with my own scripts (§3).

## 2. Black-box checks and their results

The read limits rule out running SDD itself, so every statement about v3.1.0's behaviour rests on one of these:
- an issued witness file;
- the v1.1 text;
- a computation below.

The scripts are in my private scratch folder and are not part of the record.

**Unchecked sides (prop-010 §3.1).**
- *Method:* rdflib 7.6.0 over the digest-verified CCO 2.2 Turtle and the BFO extract. For each of the 177 permitted object properties of `ontology/term-list.json`, I classified its `rdfs:domain` and `rdfs:range` objects as named IRIs or blank-node class expressions. Cross-check: the same classification from the registers' asserted fields.
- *Result:* the two agree exactly.
  - Domain: named 159, `anonymous` 18, `none` 0. Range: the same.
  - named/named 146 (BFO 23, CCO 123); named/`anonymous` 13 (5, 8); `anonymous`/named 13 (8, 5); `anonymous`/`anonymous` 5 (4, 1).
  - 36 class expressions (23 `owl:unionOf`, 13 `owl:intersectionOf`), all asserted in the CCO merged file. Their split (21 on BFO properties, 15 on CCO properties) equals the term list's `anonymous_domain_or_range_expressions_dropped` counts and the registers' anonymous counts (BFO 12 and 9, CCO 6 and 9).
  - No side is mixed.
  - `anonymous_sides` has 31 entries (prop-010 §3.1).

**R-S42's groups (prop-010 §3.5).**
- *Method:* a model of R-S42's groups (a), (b) and (c) for a (given, required) class pair over the term list's hierarchy. It reproduces W-PRO8-Δ4's v1.1 counts for the Organization-to-Organization pair (12, 4, 5) and its four Agent properties.
- *Result:*
  - Group (c) is `bfo:BFO_0000066`, `bfo:BFO_0000124`, `bfo:BFO_0000171`, `bfo:BFO_0000183` and `cco:ont00001857`, all `anonymous`/`anonymous`.
  - In group (a), four options have one unchecked side: `cco:ont00001782` (range), `cco:ont00001809` (domain), `cco:ont00001832` (range) and `cco:ont00001836` (range). In group (b), none has.
  - No relation with an unchecked side names Agent on its other side. Agent and an unchecked side meet only when the given class is Agent, as in W-CS4-Δ45 with `cco:ont00001782`.

**Which current witnesses R-S44 reaches.**
- *Method:* for each current CheckReport, I read its proposal and skeleton, and listed every reference or containment relation that has no error, has no W-CHK-RANGE-UNRESOLVED, is not `sdd:NoRelation`, and has an unchecked side. For every SDD witness, I listed its attribute relations with an unchecked side.
- *Result:* six reports gain warnings:
  - `full/check-report-agent`, `-batch1-process`, `-range`, `-things` and `-valid`;
  - `nsc/check-report-jira-users` (`bfo:BFO_0000057` on `att:#/issues/[]/fields/reporter`).

  `full/check-report-batch2` and `-server-sides` have only unresolved ones (Q6 B). One SDD witness has an attribute relation with an unchecked side: `minimal/sdd-org-process-located.jsonld` (W-CS6-Δ85).

**The re-issue (prop-010 §7.4).**
- *Method:* the transitive closure, by embedded SHA-256, over the 264 current witness files (`superseded/` excluded). A file is in the closure if its text contains the digest of a file already in it.
- *Seeds:* the six reports above, and the two Inventories whose messages change under R-S45 (`nsc/inventory-repeated-id.jsonld`, `nsc/inventory-duplicate-member.jsonld`).
- *Result:* the six reports close to 50 files, and the two Inventories add 2, so **52** in all:
  - `full/`:
    - `check-report-agent`, `-batch1-process`, `-person-a`, `-person-b`, `-person-known`, `-person-sides`, `-range`, `-referent-claimed`, `-referent-claimed-after`, `-server-ct`, `-server-known`, `-server-process`, `-server-sides`, `-status`, `-status-v5`, `-things`, `-valid`;
    - `prompt-org-person`, `prompt-person`, `prompt-server`, `prompt-server-ct`, `prompt-status`, `prompt-status-v5`;
    - `rerun-plan-cost-removed`, `-purchase-cost`, `-purchase-removed`, `-switch`, `-type-changed`;
    - `sdd`, `sdd-agent`, `sdd-merged-tie`, `sdd-person-tie-a`, `sdd-person-tie-b`, `sdd-person-two-replies`, `sdd-purchase-kept`, `sdd-purchase-restored`, `sdd-purchase-retired`, `sdd-retired-kept`, `sdd-server-reconsidered`, `sdd-split`, `sdd-split-carried`, `sdd-split-ice`, `sdd-split-suffix`, `sdd-things`;
  - `nsc/`:
    - `check-report-jira-users`, `inventory-duplicate-member`, `inventory-repeated-id`;
    - `rerun-plan-jira-users-multiline`, `-jira-users-multiline-invalid`, `-v041-jira-users`, `-v041-jira-users-shared-user`;
    - `sdd-jira-users`.

  Had SDD's texts differed from 1.0.0's for every corpus code, all 21 Inventories with a finding or error would be seeds, and the closure would be 99.

**Validator 1.2.0 against 1.0.0 (CC-3).**
- *Method:* NSC's own `cli/nsc-validate.mjs --max-level 2`, from each archive, on every `fixtures/nsc/**/*.contract.json` (28). I compared assessment, `valid`, `levelReached`, readiness, `computedSha256`, and each diagnostic's code, class, path and message.
- *Result:*
  - All 28 are identical in everything but messages.
  - Messages differ in 27: NSC-A05 ×23, A03 ×4, A07 ×2, R01 ×1, X04 ×1.
  - Codes on the corpus: A01, A03, A05, A06, A07, R01, S00, X04. Their exact messages under both builds are in prop-010 §5.3.
  - The contracts under `demo/`, `validation/` and `bench/` were not re-run.
- *Scratch contracts:*
  - `teams` with a `datetime` `enum` in Jira's form: valid under 1.0.0; NSC-R14 at `/entities/0/attributes/4/constraints/enum` under 1.2.0.
  - The in-form value `2024-01-15T10:30:00Z`: valid under both.
  - `teams` with `"supertypes": ["ent:#"]`: NSC-S01 at `/entities/0` under 1.0.0; NSC-R22 at `/entities/0/supertypes` under 1.2.0.

**Vendored files and item hashes (prop-010 §5.1).**
- *Method:* `git diff --stat 44494fb d1452d4 -- src vendor`, and blob ids and SHA-256 at `d1452d4`.
- *Result:*
  - Eight files change. `src/jcs.mjs` and `vendor/sha256.mjs` are unchanged, so R-S31's item hashes and `computedSha256` are unchanged.
  - The vendored validator's source (`src/*.mjs` and `vendor/*.mjs`) grows from 248,382 to 301,939 bytes.
  - `vendor/sdd-v2.0.0/vendor/nsc/` and `vendor/sdd-v2.0.0-rc.2/vendor/nsc/` are byte-identical to today's `vendor/nsc/` (CC-11).

**Reading Inventory v2 (Q8; prop-010 §5.7).**
- *Method:* the spec's rules, checked against the witness files.
  - No witness other than an Inventory holds an NSC message: I searched each current non-Inventory witness for the eight corpus messages of both builds.
  - Skeletons and SDDs name an Inventory only by `inventorySha256` and `source.inventorySha256`.
  - R-S17 compares item hashes.
- *Result:*
  - no reader branch;
  - artifacts with the same semantic content and the same item hashes. The Inventory's digest differs, so every digest and binding that depends on it is recomputed, transitively: the Skeleton's `inventorySha256` and bytes, and the prompt, proposals, CheckReports and SDD provenance that embed the Skeleton's digest;
  - no carry effect;
  - one witness added (W-CS2-Δ7).

  Reading v2 is cheap. *(Corrected 2026-12-31 on REV-2026-12-30-007: until then this said "no artifact difference beyond the digest".)*

**The build-time test's enumeration (Q12 A; prop-010 §5.5).**
- *Method:* from NSC's archive of `d1452d4`, I imported `CLASS_OF` from `src/types.mjs` and kept each of the 500 candidates `NSC-` + one of `S`, `R`, `X`, `A`, `E` + two digits for which it gives a class. Separately, I collected every string `NSC-` + capital letter + two digits in `src/` and `vendor/`.
- *Result:* both give exactly the 46 codes of the table, none with `E`.

## 3. What I changed

Uncommitted, in the worktree `sdd-wt/p10d2` (branch `prop-010-d2`):

**`spec/sdd-service.md`, v1.2 *proposed*:**
- The status, which names the release in one place (Q8, ARCH-2026-12-31-012).
- R-S8, R-S20, R-S21, R-S23, R-S25, R-S30 and R-S42 amended.
- R-S44, R-S45 and R-S46 new.
- V-S11 and NG-S16 new.
- The witnesses of prop-010 §9.1.
- §11 *Pending issue at prop-010*; the schemas note; the orphan-clauses note.
- The registry's *Cited by* entries for 15 rows.
- The reciprocal table.

**`spec/sdd-operator.md`, v1.2 *proposed*:**
- The status.
- CV-O2 (the chooser), CV-O4 (`sdd-work/5`, the `/4` notice and draft), RV-O1 and RV-O4.
- The scenes of prop-010 §9.2.
- Gate 7.
- §15 *prop-010 Draft 2*.
- The reciprocal table, identical to the service spec's.

**`review/proposals/prop-010/`:**
- `prop-010.md`: Draft 2, replacing Draft 1.
- This record.
- `REVIEW-2026-12-24.md`: marked superseded, in its header only.

**Citation upkeep, by my own scripts, not the repository's tools:**
- For each registered file, I compared the witness and scene ids that cite it at HEAD and in the working tree, and added the new ones to its *Cited by* cell, in the cell's order.
- I added the cross-document pairs new in the edits to the reciprocal table, in both documents alike: 31 pairs, three new rows for R-S44 to R-S46, two for W-CS1-Δ35 and Δ38, one for W-CS4-Δ45, and one for OS-9.
- No pair was removed.

**Revision of 2026-12-31** (on the committed Draft 2, `584c2fd`):
- The service spec's status, R-S21, R-S23, R-S44, R-S45, R-S46, V-S11 and W-CS1-Δ36. W-CS6-Δ68 and W-CS6-Δ85 restated; W-CS6-Δ108 new; §11.
- The operator spec's status, CV-O2, CV-O4, RV-O1, W-PRJ-N, W-PRJ-Δ22, W-PRJ-Δ23, W-PRJ-Δ24 and §15.
- `prop-010.md`: §0, §3, §5, §7 to §14 and the appendix.
- This record.
- *Cited by* for `minimal/inventory.jsonld`, `minimal/skeleton.jsonld` and `minimal/sdd-org-process-located.jsonld` (W-CS6-Δ108).
- The reciprocal table gains one pair in both documents, R-S43 and CV-O4: the service spec's status, which this table credits to R-S43, now cites CV-O4.

**Second revision of 2026-12-31** (on `712604e`, on REV-2026-12-30-008 and ARCH-2026-12-31-013): the Q15 guard stated as ruled (R-S44, the proposal's §3.1, this record); the v3.1 notice's text in CV-O4, RV-O1, W-PRJ-Δ23 and the proposal's §7.2; W-CS6-Δ108's expected SDD, in which `ot:Organization` is named again and re-accepted by this act; the estimate's total; and the Q8 marker replaced by the ruling.

**Format checks:**
- Every file is LF.
- The short digests I added (`be994b77…`, `cb4d874a…`, `a9e01756…`) are prefixes of the term lists' recorded values.

`tools/citations.mjs` and `tools/registry-check.mjs` were not run (read limits). The builder or the reviewer should run them before a commit.

## 4. What the product must change (for the builder, once approved)

1. **Before any change**, freeze `src/test/fixtures/v310-build-project.json` from the v3.1.0 code. It must hold one committed review and one unfinished draft, as W-PRJ-Δ23 and W-PRJ-Δ24 state.
2. **`tools/build-term-list.mjs`:** write `anonymous_sides` from the registers' asserted fields. `terms_sha256` must be unchanged.
3. **C-S4 (R-S44):** the two warnings, their order and templates; not beside W-CHK-RANGE-UNRESOLVED. `basis` is `anonymous` only (Q15 B), and the term list's build fails on a permitted property side that states neither a named class nor a class expression (the guard approved in ARCH-2026-12-31-013 §1). Write `schemas/check-report-v5.schema.json` and register it.
4. **C-S6 (R-S23, R-S44):** W-CHK-UNCHECKED-DOMAIN and -RANGE lines on stderr (Q18 B), only when an SDD is written, only for relations given in the act (Q16 A); exit 0.
5. **R-S45:**
   - the 46-text table, and the fallback `This release of SDD has no text for {nscCode}.` for a code it does not hold (Q12 A);
   - the build-time test `tools/nsc-text-check.mjs` (prop-010 §5.5);
   - FL-NSC-FINDING and E-SRC-NSC-INVALID take `message` from it;
   - write `schemas/inventory-v3.schema.json`;
   - C-S1 and C-S7 write v3, and C-S2, C-S3, C-S5 and C-S6 read v2.
6. **R-S25:**
   - re-pin `vendor/nsc/` to `d1452d4`, with `PROVENANCE.md` and `vendor-check`;
   - the detection detail for another or absent `contractVersion`, in C-S1 and C-S7.
7. **The page:**
   - CV-O2's heading, suffixes and notes;
   - RV-O4's message as SDD's own text;
   - `sdd-work/5`;
   - no `/4` review rebuilt, with the release-specific notice of v3.0 or v3.1 (Q14);
   - the `/4` draft text, in place of D5, with **Discard draft** its only control (CC-10 A).
8. **Measurements and checks:** measure E-O3 (CC-11); confirm CC-4, CC-5, CC-9 and CC-10.

## 5. Pending files (none exists; none is issued before approval)

As in the service spec's §11 *Pending issue at prop-010*:
- **New inputs:**
  - five contracts under `fixtures/nsc/` (W-CS1-Δ35 to Δ39);
  - `nsc/inventory-v2-message.jsonld`;
  - `full/proposal-location-norelation.txt`, `full/proposal-agent-aggregate.txt` and `minimal/proposal-name-located.txt`.
- **New outputs:**
  - `nsc/inventory-datetime-enum.jsonld`, `nsc/inventory-datetime-enum-jira.jsonld`, `nsc/inventory-supertypes.jsonld`;
  - `nsc/skeleton-v2-message.jsonld`;
  - `full/check-report-location-norelation.jsonld`, `full/check-report-agent-aggregate.jsonld`;
  - `minimal/prompt-name-located.txt`, `minimal/check-report-name-located.jsonld`, `minimal/sdd-name-located.jsonld` (W-CS6-Δ108).
- **The 52 re-issued files**, with their v1.1 bytes under `fixtures/witnesses/superseded/v11/`.
- **Written at the build:**
  - the two schemas;
  - `tools/nsc-text-check.mjs`;
  - the term list's new member;
  - `vendor/nsc/` at `d1452d4`;
  - the aid `review/proposals/prop-010/aids/anonymous-sides.py`;
  - `src/test/fixtures/v310-build-project.json`.

## 6. Unsettled

- **No question is open** (prop-010 §12), and nothing awaits confirmation.
- **The release number** is v3.2.0 (ARCH-2026-12-31-012): this release reads Inventory v2 and writes v3, which reading cheaply satisfies (§2).
- **Where the rulings meet v1.1's text:** prop-010 §12, items 1 to 8.
