# The reference generator: the review of `eb3de95` (2026-12-13)

Written by the reference generator, an agent (Claude), working at the direction of the registrar and product owner,
Aaron Damiano, on 2026-12-13. It issues the 23 files that `spec/sdd-service.md` v1.0 §11 (*Prop-008 review of
`eb3de95`*) marked *pending issue by the reference generator*. Each file is built from the spec text alone.

Branch `p8-m6gen`, from prop-008 at `66fab30`. The files, the generator changes and the spec edits are commit
`795a8f9`; this record, and the commit that names `795a8f9` in §11, follow it.

**What was read.** I read the spec text (`spec/sdd-service.md`, `spec/sdd-operator.md`,
`spec/prompt-template-v4.txt`), `context/`, `schemas/`, `shapes/`, `ontology/`, the term list and the issued
`fixtures/`. Of the notes, I read `m6/registrar-review-eb3de95.md`, `m6/spec.md` and `M2-NOTES.md`.

I did not read `src/`, `site/`, `harness/`, `tools/run-witnesses.mjs`, `tools/lib/` or `tools/oracle/`. I did not run
`src/cli/sdd.mjs` or the page.

## 1. The files issued

All 23 files are issued, Ver `1.0`. None was refused: the text could be satisfied for each.

| File | sha256 | Bytes | Cited by |
|---|---|---|---|
| `fixtures/jira-assets/minimal-organization-v4.json` | `ea3005de69ec9f1ac9d3bde8f0ea91633f3eef71205a1bbec4bb5f172ad9fa92` | 1373 | SDD §11, W-CS6-Δ81, W-PRO1-Δ19 |
| `minimal/skeleton-v3.jsonld` | `6902f8c2d098e42092089e61b8852616d2a8ef369ae606b62c94a539f9f7bd75` | 656 | W-CS6-Δ78 |
| `minimal/prompt-v3-known.txt` | `20a89acc45f635c3a32b2c8305cb9fea6d25029f708a4c08bfe5ace825d0864f` | 68481 | W-CS6-Δ78 |
| `minimal/proposal-v3-known.txt` | `74a7faa811e77c93e6fb29eb54f80711a308c6dd214c5a3322d102241875b9cd` | 648 | W-CS6-Δ78 |
| `minimal/check-report-v3-known.jsonld` | `d570a43db66c55501692aed3abc41db7838a7f7a4e2480fa09ba05d5b3f40b4b` | 652 | W-CS6-Δ78 |
| `minimal/sdd-v3-known.jsonld` | `f7018c2caa2044876e4ccf344edebc69d81370b3ae456d1a21c1cc4fd2782c9d` | 5771 | W-CS6-Δ78 |
| `minimal/sdd-v3-retired.jsonld` | `dbe986b4447dee73cb78bc19cb309fdf1e343d0e6c1c6de3371981e0d51dfef0` | 5761 | W-CS6-Δ78, W-CS6-Δ79 |
| `minimal/prompt-org-cc-known.txt` | `4047eb3d2089e553433194b0f9c2ae72958d6ac5e3f20b2ecebfbffdb207600a` | 68490 | W-CS6-Δ80, W-PRO1-Δ18 |
| `minimal/proposal-org-cc-known.txt` | `4047e86eeeefbbdbe4a98416e5a66e26d08278bbf31d9892f6a713b3803c8d8b` | 643 | W-CS6-Δ80, W-PRO1-Δ18 |
| `minimal/check-report-org-cc-known.jsonld` | `94098c6291c8757d97ce3814e5eb0c7eb71f52cd444be7548a37aa38dd97abd5` | 652 | W-CS6-Δ80 |
| `minimal/sdd-org-cc-known.jsonld` | `2b0365468a2e35b49aac641cb3fddc6d1ea73cf19eba3869ebc309902bb4a2e5` | 5700 | W-CS6-Δ80, W-PRO1-Δ18, W-PRO1-Δ23 |
| `minimal/inventory-v4.jsonld` | `77ec352e550fd7aff36ce65ef7bcd19957340f781b7e445c05ccf0468f33d3cd` | 1425 | W-CS6-Δ81 |
| `minimal/skeleton-v4.jsonld` | `a9002838a3947754c7f09667d52a243009ff936cf3cbb1239719a485b447e12c` | 821 | W-CS6-Δ81 |
| `minimal/prompt-two-known.txt` | `c99965471a7b947beb58ac31ddebf90857f1ebc4f9dffccf56528dec7a8c13ea` | 68655 | W-CS6-Δ81, W-PRO1-Δ19 |
| `minimal/proposal-two-known.txt` | `01f93c56dbb48887f7c10dac9ceb4998eb7d824ed68a805dd576e85bdfef90d7` | 858 | W-CS6-Δ81, W-PRO1-Δ19 |
| `minimal/check-report-two-known.jsonld` | `966175c2a774fb42e6609300485f2f5947cdee23eaa9f68577d6fee8ad1be9c9` | 652 | W-CS6-Δ81 |
| `minimal/sdd-two-known.jsonld` | `4245dba0f4ff5a6bfc6c2e250f0fb7eb28cce725690ae60d59dbfbd7aa19c714` | 5700 | W-CS6-Δ81, W-PRO1-Δ19 |
| `minimal/proposal-org-process.txt` | `e37f4749d4b00050bd2b58abd461abd5701a2e10467870198ea7d1b40885c071` | 1408 | W-CS6-Δ85, W-PRO1-Δ20 |
| `minimal/check-report-org-process.jsonld` | `a8b7f47a5719401a7c54e4b89fcf812cf3b8aaf47decb370d273ec7126c7e264` | 837 | W-CS6-Δ85 |
| `minimal/sdd-org-process-located.jsonld` | `3824054e2b6a4344d73d67910aa02d0139d194f011ae06164b11b82a99422aee` | 5713 | W-CS6-Δ85, W-PRO1-Δ20 |
| `minimal/sdd-merged-dropped.jsonld` | `29ed79df1edd677d1c3d3ab81a300ca90363791ceab8e11dbc376b5279d94dca` | 2875 | W-CS6-Δ89 |
| `minimal/sdd-cc-only.jsonld` | `af6142796f81f2aa4c0394223788618e89146accd93fe9bd4d7ed788ed21400c` | 2994 | W-CS7-Δ27 |
| `minimal/sdd-cc-precedes.jsonld` | `548c8034d30be0f920739585ac4fbd9982ab09c1d9050ce0f733dabcaba3a3c3` | 2994 | W-CS7-Δ27 |

Paths under `minimal/` are relative to `fixtures/witnesses/`. The "Cited by" column is the registry's, as
`tools/registry-check.mjs --write` regenerated it.

**`full/sdd-person-two-replies.jsonld`** (cited by W-CS6-Δ82) was already issued, so it is not one of the 23. It was
checked, not reissued: W-CS6-Δ82's one act, with each decisions entry carrying its own `report`, reproduces it byte for
byte (`434bcdce`).

## 2. How the files were made

The files come from `review/proposals/prop-008/aids/gen.cjs`, run as `node review/proposals/prop-008/aids/gen.cjs .`.
A new section, *the registrar's review of eb3de95*, issues the 23 files and asserts W-CS6-Δ78 to Δ90, W-CS7-Δ27 and
W-CS3-Δ19. Each refusal is asserted with its code, key and detail, and each control with its outcome.

- **Bytes.** SDDs, inventories, skeletons and CheckReports are canonical: two-space JSON with one final LF, as every
  issued witness of their format.
- **Proposals.** Proposals are in `minimal/proposal-cost-center.txt`'s layout, which the witnesses name.
  `proposal-org-process.txt` is `minimal/proposal-things.txt` with the two replacements W-CS6-Δ85 states, and nothing
  else changed. It is checked by parse equality as well as by its bytes.
- **Times.** Times are those the witness files fix: `acceptance.at` `2026-10-27T18:00:00Z`, by "Aaron Damiano",
  unless a witness gives an entry its own name and time.
- **`minimal-organization-v4.json`.** This is `minimal-organization-v2.json` with the one description replaced, as
  W-CS6-Δ81 states.
- **`sdd-cc-precedes.jsonld`.** This is `sdd-cc-only.jsonld` with its one `"bfo:BFO_0000178"` replaced, as
  W-CS7-Δ27 states.
- **Earlier files.** A rerun from a clean tree reproduces every earlier issued file byte for byte. No earlier issued
  file changes.
- **The manifest.** `aids/gen-manifest.json` lists the 23 new files, and the refusals and figures of this section.

### Changes to `gen.cjs`, for the rules of the review

- **F1 (R-S40, R-S18).**
  - A known thing named by a mapping accepted in the act is re-accepted. It is written to `things` and taken out of
    `retiredThings`, so the two lists are disjoint.
  - R-S18's per-key messages are now distinct. A thing the previous SDD has retired gets the *has retired; a retired
    thing is not accepted again* message. A thing it does not hold with that class and label gets the *does not hold*
    message. For a type, the message reads *names the known thing … as its referent*.
- **R-S43.**
  - **Malformed attributions.** These are E-USAGE before any other refusal, with R-S43's details. Decisions are
    checked first, then merges, then splits, then confirmations.
  - **A merge entry.** A merge may now be `{pair, by, at}`.
  - **A mapping's acceptance.** A mapping takes its entry's `by`, `at` and `report`. The entry's report replaces the
    covering report.
  - **A thing's acceptance.** A thing takes the latest attribution that bears on it: its mappings in key order, then
    its merge, then its split. Of equal `at`, the last wins.
- **F2 (R-S35, R-S17 R6).** An attribute relation's range side is judged when the owning type has no mapping. This
  holds at accept and at carry, and the missing domain side is skipped.
- **F3 (R-S39).**
  - A merge or split one of whose references names a rejected type's referent is E-ACC-THING-ACT. It carries the
    type's key and R-S39's message.
  - A confirmation naming that referent has no effect, whether in `{key}` form or `{report, id}` form, with or
    without a previous SDD.
- **F5 (R-S39, R-S40).**
  - A survivor the act does not write moves to `retiredThings` with its previous record and `mergedInto` null.
  - R-S40's type-slot exception gives way while a `mergedInto` names the entry and no thing holds its key.
  - Both are computed over the SDD written, to a fixed point.
- **R-S24.** The version detail names `previous` or `known`.
- **R-S41.** C-S3's source-format and contract details take the fixed text.

### Effect on earlier refusals

Two earlier refusals now carry the detail the current text fixes:

- W-CS6-Δ42 now has R-S18's *does not hold* message.
- W-CS3-Δ16 now has R-S41's source-format detail.

Their files are unchanged.

## 3. Readings

Where the text was open, I issued the closest reading. Each reading below is recorded with its spec citation.

1. **A reject entry's `report`, `by` and `at`** (R-S43, R-S18). These bear on nothing written, so they have no effect.
   A rejected key still needs a covering report (R-S18's E-ACC-UNCOVERED). The entry's `report` is still validated
   as a supplied report.
2. **W-CS6-Δ84 (c)'s act time** (R-S43). The witness's act is later than Cost Center's own `at`, so I assert it with
   an act at `2026-12-13T12:00:00Z`. At the fixed `2026-10-27T18:00:00Z`, Cost Center's attribution would be the
   latest instead. I asserted that too, and it holds.
3. **E-ACC-THING-ACT with both an F3 failure and another failure** (R-S39). The refusal names the first key in key
   order. On equal keys it gives F3's message, since R-S39 names *that type's key* for the F3 case.
4. **R-S40's type-slot exception under F5** (R-S39, R-S40). It is applied after keys are assigned, so it changes no
   key assigned in the act. A key stays reserved while it is in `retiredThings`.
5. **R-S41's order.** The version check comes before the old-context check, in reading the previous or known SDD
   (R-S24, R-S41).
6. **W-CS6-Δ87's control and W-CS6-Δ89's acts.** These assert `retiredThings` `[]` and `retired` `[]` where the
   witness does not state them. Both follow from R-S40 and R-S39's F5 rule.
7. **A malformed merge** (R-S43). A merge that is neither a pair of thing references nor exactly `{pair, by, at}` is
   E-USAGE with R-S43's `merges[{i}]` detail. Before R-S43 it was E-ACC-THING-ACT.
8. **A confirmation `{key: K}`, with K a rejected type's key and no previous SDD** (R-S39: *a `confirmations` entry
   naming such a thing is not refused and has no effect*). It has no effect. The generator had refused it
   E-ACC-THING-ACT, because the key names no thing of the act. The G4 property below found this; no witness covers
   it, and no issued file changes.
9. **The header sentence and the status line.** §11's sentence *Files marked pending are issued …* and the status
   line's *23 new files pending issue* still say *pending*. The brief allowed only the markers and the §11 entry to
   change, so these are left for the spec author's delegate.

## 4. Questions for the registrar

1. **The tie between two covering reports of the same round** (m6/spec.md Q6). This generator also takes the first
   supplied, but no text says so. This matters only without R-S43's `report`.
2. **R-S43's tie rule has no witness.** The rule is that, of equal `at`, the last attribution wins, in the order
   mappings, merge, split. A mutant that gives the tie to the first passes every witness; only G4 catches it (§6).
   Should a witness pin the tie rule?
3. **F5's type-slot condition has no witness.** A mutant that applies R-S40's type-slot exception unconditionally
   passes W-CS6-Δ89. Act 3 there accepts Organization again, so the entry leaves `retiredThings` either way. Only the
   extra assertion in §6 catches it: an act deciding only Cost Center over `sdd-merged-dropped.jsonld`. Should a
   witness pin it?
4. **`tools/registry-check.mjs` accepts a malformed empty cell.** It accepts a registry row whose "Cited by" cell is
   empty as `| |` (one space). Its row pattern requires two spaces, so such a row is skipped, not checked. I wrote
   the cells as `|  |` and regenerated them with `--write`. Should the tool refuse a row it cannot parse?
5. **`minimal/sdd-cc-only.jsonld`'s citations.** W-CS6-Δ86 does not name this file. Only W-CS7-Δ27 names it, as
   *W-CS6-Δ86's control SDD*. The registry therefore cites it from W-CS7-Δ27 alone. Should W-CS6-Δ86 name it?

## 5. Tool results

Run at `795a8f9` in the worktree:

- **`node review/proposals/prop-008/aids/gen.cjs .`** exits 0: *271 files written, 82 retained under
  superseded/v8/, 79 refusals, 19 figures (0 differ from the text)*. Every earlier issued file is reproduced byte for
  byte.
- **`python review/proposals/prop-008/aids/validate.py`** prints `ok`. Schema validation counts: check-report-v4 45, inventory-v2 32,
  prompt-set-v3 2, proposal-v3 43, rerun-plan-v2 19, sdd-v4 55, skeleton-v3 13, plus 2 pasted proposals that are not one
  JSON value, as intended. Shapes: 55 of 55 SDD v4 files as expected against `shapes/sdd-v4.shacl.ttl`; 54 conform,
  and `sdd-recheck-previous.jsonld` does not, as W-CS7-Δ6 intends.
- **`node tools/witness-check.mjs`** reports *ok: 240 witness files, 4816 embedded digests; all name current governed
  files (or, for NSC contractSha256, recompute) and agree with each other; 28 prompts obey R-S11*. It also reports
  the same seven plan-only RerunPlans as before.
- **`node tools/registry-check.mjs`** (run with `--write` once, for the 23 rows I added) reports *ok: 536 registry
  rows recompute (current and superseded), the term-list hash matches, all 534 governed files are listed, every cited
  prefix resolves, every "Cited by" cell matches the rule*.
- **`node tools/citations.mjs`** reports *ok: 252 cross-document citations, recorded identically in both tables; 6
  mirrored seam rows identical*.

## 6. G4 and V-S9 (`props.cjs`), seeds recorded

`aids/props.cjs` gains the following functions, each written from the spec text. `gen.cjs`'s G4 block runs them
against its own C-S4 and C-S6.

- `attributionFault`: R-S43's first fault and its detail.
- `g4Attribute`: draws attributions on decisions, some of them malformed.
- `withoutAttributions`.
- `expectedAttributed`: R-S43's latest attribution, judged independently.
- `g4RejectedReferent`: F3.
- `g4OwnerRejected`: F2, with R-S39's single-act keys in `singleActKeys`.
- `survivorOfKeys`: R-S39's rules 1 and 3.

The block uses its own seeds, so no earlier draw moves:

| Property | Seeds | Result |
|---|---|---|
| R-S43, one act. Contexts: minimal, full, hostile and NSC, 60 replies each, each in three modes (valid, one merge, merge then split). Attributions are drawn; 25% carry one malformed attribution. | from 21061212 | 544 acts. 136 malformed, each E-USAGE with `attributionFault`'s exact detail. 369 written, each equal to `expectedAttributed` over the same act without attributions. 39 refused the same with or without attributions. 3687 mappings took their own entry's attribution. 1280 things took an attribution other than the act's, 157 of them decided by a tie of `at`. 116 merges, 46 splits. |
| F3 | from 21061212 | 240 acts (120 references in `{key}` form, 120 in `{report, id}` form; 95 merges, 145 splits). Each was refused with the type's key and R-S39's message. In each, a confirmation naming the referent had no effect: the same SDD as without it. |
| F2 | from 21061212 | 152 acts with the owning type rejected and relations drawn on its other attributes. 86 were refused E-ACC-RANGE, naming the expected key and the thing message for the first range-side failure. 66 were written. |
| F1 | from 21111212 | 120 acts on the two prompts that list known things (`minimal/prompt-rerun.txt` over `minimal/sdd.jsonld`; `full/prompt-org-person.txt` over `full/sdd.jsonld`). 93 written; 27 refused E-ACC-RANGE. 97 known things were named again, each in `things` with its previous record and none in `retiredThings`. |
| F5 and V-S9 | from 21061212 | 77 sequences of four acts. Act 1 accepts all. Act 2 merges two carried things; its survivor is R-S39's (`survivorOfKeys`), and the other thing is retired with `mergedInto` naming the survivor. Act 3 rejects slots drawn at random, the survivor's mappings more often. Act 4 accepts all again. In 57 sequences act 3 drops the survivor to `retiredThings` with `mergedInto` null. After every act, `things` and `retiredThings` are disjoint, keys are unique and every `mergedInto` resolves. |

There is one extra assertion that is not a witness. Over `sdd-merged-dropped.jsonld`, an act deciding only Cost Center
keeps `ot:Organization` in `retiredThings`: a `mergedInto` names it and no thing holds its key.

**Mutants.** `gen.cjs` was mutated once per new rule in a scratch copy of the tree, and each mutant was run there:

| Mutant | Caught by |
|---|---|
| F1: a re-accepted thing also left in `retiredThings` | W-CS6-Δ78 |
| R-S43: every fresh thing takes the act's acceptance | W-CS6-Δ80 |
| R-S43: an entry's `by` and `at` ignored for mappings | W-CS6-Δ80 |
| R-S43: an entry's `report` ignored | W-CS6-Δ82 |
| R-S43: a merge's attribution ignored | W-CS6-Δ84 |
| R-S43: ties go to the first, not the last | G4 R-S43 (seed 21061213); no witness |
| F2: the range side skipped when the owner is unmapped, at accept | W-CS6-Δ86 |
| F2: the same, at carry | W-CS7-Δ27 |
| F3: a rejected type's referent resolved like any reference | W-CS6-Δ87 (a) |
| F3: a confirmation `{key}` naming a rejected type's referent refused when there is no previous SDD | G4 F3 (seed 21061212); no witness |
| F5: a dropped survivor not moved to `retiredThings` | W-CS6-Δ88 |
| F5: the type-slot exception applied unconditionally | the extra F5 assertion above; no witness |
| R-S18: one message for both per-key cases | W-CS6-Δ79 |
| R-S24: the version detail always names `previous` | W-CS6-Δ90 |
| R-S41: the contract checked with the source-format detail | W-CS3-Δ19 |

All 15 mutants are caught, 12 of them by a witness. Before the G4 extension, the tie and type-slot mutants passed
every check.
