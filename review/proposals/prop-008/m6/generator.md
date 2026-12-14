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

## 7. Addendum: the judge's Task D (2026-12-13)

Written by the reference generator, Claude, an agent, at the direction of the orchestrator (also Claude), who acts for
Aaron Damiano, registrar and product owner. Branch `p8-m6spec2`, on the spec author's delegate's commits `e381912` to
`53bf01f`. The work is three commits:

- `e0be4b1` changes how `gen.cjs` reads a `{key}` confirmation, and adds a Q-D1 detector. No output changes.
- `6aec124` issues the three files and asserts W-CS6-Δ94 to Δ97.
- The commit that adds this section names `6aec124` in §11.

I read the same sources as before (§1's list), and also `m6/spec.md` §8 and `m6/spec-open-questions.md`. I did not read
`src/`, `site/`, `harness/`, `tools/run-witnesses.mjs`, `tools/lib/` or `tools/oracle/`. I did not run `src/cli/sdd.mjs`
or the page.

### 7.1 The files issued

SDD §11 listed three files as pending issue for W-CS6-Δ97. All three are issued, Ver `1.0`:

| File | sha256 | Bytes | Cited by |
|---|---|---|---|
| `minimal/proposal-org-cc-new.txt` | `e89d69dd1928040a4be9f8bbd845616eee2ed78483c16db07223990df85ce788` | 847 | W-CS6-Δ97 |
| `minimal/check-report-org-cc-new.jsonld` | `c08d962c26b29ec46c278743f9cbc2b9b5bb1a99fd299e478fb2d54294d0d94a` | 652 | W-CS6-Δ97 |
| `minimal/sdd-org-cc-new.jsonld` | `a7bbee9522684e56f303257159d35785d67c26361b6812e364ebd5bf56ccb7a7` | 5635 | W-CS6-Δ97 |

The "Cited by" column is the registry's, as `tools/registry-check.mjs --write` regenerated it. §11 names these files
by base name under `minimal/`, so §11 is not a citer, as for the 23 files of §1.

**How each was made.**

- **`proposal-org-cc-new.txt`** is a text edit. It is the bytes of `minimal/proposal-org-cc-known.txt` with exactly the
  two changes W-CS6-Δ97 states:
  - `"things": []` is replaced by the `things` member of `minimal/proposal-cost-center-new.txt`, cut from that file's
    bytes as it lays it out;
  - Cost Center's `"about": "th:at:Organization/Cost Center"` becomes `"about": "t1"`. Each replaced text occurs once.

  The result is also checked by parsing. It equals `proposal-org-cc-known.txt`'s object with those two members changed,
  in two-space JSON with one final LF. It is in `minimal/proposal-cost-center.txt`'s layout.
- **`check-report-org-cc-new.jsonld`** is C-S4 on `minimal/skeleton-v2.jsonld`, `minimal/prompt-org-cc-known.txt`
  (`4047eb3d`, unchanged) and the paste. It is `validated`, with `errors` and `warnings` `[]`. Its
  `previousSddSha256` is the sha256 of `minimal/sdd-things.jsonld` (`d23460ac`), copied from the prompt's `previous:`
  line.
- **`sdd-org-cc-new.jsonld`** is C-S6, W-CS6-Δ97's Control 1, with `--previous minimal/sdd-things.jsonld`. Its
  decisions are `by` "Aaron Damiano", Cost Center `accept`, and no confirmation. Its `acceptance` is by
  "Aaron Damiano" at `2026-10-27T18:00:00Z`, as §11 fixes. Every member the witness states is asserted:
  - the mappings of `ot:Organization` and Name, and the thing `ot:Organization`, are byte-identical to
    `sdd-things.jsonld`'s (carried);
  - Cost Center's mapping has R's provenance, `about` `th:at:Organization/Cost Center`, `role` `designates`, `iceClass`
    `cco:ont00000077`, `relation` null and this act's acceptance;
  - the second thing is t1's record under that key;
  - `open`, `retired` and `retiredThings` are `[]`.

  Against `minimal/sdd-org-cc-known.jsonld`, it differs only where the witness says it should:
  - `ot:Organization` is carried, not decided;
  - the Cost Center thing is t1's;
  - the provenance names the new paste and report;
  - every acceptance is the fixed one.

`python review/proposals/prop-008/aids/validate.py` prints `ok` with the new files counted: check-report-v4 46,
proposal-v3 44 and sdd-v4 56. Shapes: 56 of 56 SDD v4 files are as expected, and 55 conform.

### 7.2 A change to `gen.cjs` the witness found (`e0be4b1`)

`gen.cjs` resolved a confirmation's `{"key": K}` too loosely. It took any key that one of these held:

- the act's pool, a new thing included;
- the previous SDD's `things`.

So in W-CS6-Δ97 it resolved `th:at:Organization/Cost Center` to t1 and exited 0. This is the reading the judge found in
the CLI (J-M6-5). R-S39 reads otherwise. `{"key": K}` is "a thing of the previous SDD that this act writes before its
merges and splits (carried, or named again in this act)". Anything else "names no thing of the act", which is
E-ACC-THING-ACT (R-S38).

`gen.cjs` now resolves a confirmation's `{key}` as it already resolved a merge's or a split's:

- a thing of the previous SDD in the pool, carried or named again;
- or a key a merge of this act took away.

The rerun reproduces all 271 earlier files byte for byte, and the manifest is unchanged. Every G4 figure is identical,
so no issued witness or property depended on the loose reading.

**Mutants** (each in a scratch copy, run on this tree):

| Mutant | Caught by |
|---|---|
| a `{key}` confirmation resolved by any key in the pool or the previous SDD's `things` (the old reading) | W-CS6-Δ97 (no refusal) |
| E-ACC-UNCOVERED names the first failing entry in `decisions` order | W-CS6-Δ94 (`ot:Person`); before Task D, no witness |
| E-ACC-RELATION names the first failing member of `relations` | W-CS6-Δ96 (Name); before Task D, no witness |

In the second and third mutants, every earlier witness passed, and the run failed first at the new witness.

### 7.3 Re-derivations from the rule text

Each outcome below follows from the rules as written. The generator asserts each, with its code and key.

- **W-CS6-Δ94** follows (R-S18, R-S43).
  - S, `full/check-report-server-ct.jsonld`, covers exactly `ct:ot:Blade Server`, `ct:ot:Hard Drive` and
    `ot:Server`. It is validated and bound to `full/sdd.jsonld`, as A and B are. So no earlier refusal applies: the
    paste, the skeleton and the known binding all hold.
  - Both entries name S, which covers neither `ot:Person` nor `at:Person/Manager`. Both are E-ACC-UNCOVERED, and an
    entry's `report` overrides any other covering report (R-S43).
  - "Within a code, the first failing key in key order" is `at:Person/Manager`, since `"at:…" < "ot:…"` in JavaScript
    string order. This holds in both entry orders, (a) and (b).
  - In the control, W-CS6-Δ83 (f), only `ot:Person`'s entry names S. Manager's names A, which covers it, so the key
    is `ot:Person`.
- **W-CS6-Δ95** follows (R-S18).
  - `check-report-cost-center.jsonld` covers exactly Cost Center, bound to `sdd-things.jsonld`, the `--previous`.
  - `ot:Organization` and Name are carried keys. A decision on them needs a covering report, and none is supplied. Both
    are E-ACC-UNCOVERED.
  - `at:Organization/Name < ot:Organization`, so Name is named in both orders.
  - The control, W-CS6-Δ25's decisions, gives `minimal/sdd-merged.jsonld` byte for byte.
- **W-CS6-Δ96** follows (R-S18, R-S42).
  - There are no merges, splits or confirmations, so E-ACC-THING-ACT does not arise. E-ACC-RELATION comes next in
    R-S18's order.
  - Name's relation fails because its `about` is t1, its own type's referent. Cost Center's fails because Cost Center
    is rejected, so it is not accepted in this act.
  - `at:Organization/Cost Center < at:Organization/Name` (`C` < `N`), so Cost Center is named, whatever the order of
    the members.
  - In the control, W-CS6-Δ26 (Name's relation alone, every slot accepted), the key is Name.
- **W-CS6-Δ97** follows (R-S38, R-S39, R-S40).
  - In `minimal/skeleton-v2.jsonld` only Cost Center changed: the rerun plan's `changed` is `[Cost Center]`.
  - `sdd-things.jsonld`'s `th:at:Organization/Cost Center` has one attribute about it, Cost Center. Cost Center is
    still a slot but fails R1, so the thing is neither carried nor retired. No mapping accepted in this act names it,
    since Cost Center is accepted about t1. It is therefore reopened and not written (R-S40).
  - t1's candidate key is `th:` + its first evidence key. Neither a thing keyed in this SDD nor `retiredThings`
    (empty) holds that key, so t1 takes it, as "a thing reopened and decided again … gets its key back" (R-S39).
  - `{"key": "th:at:Organization/Cost Center"}` must name a previous thing the act writes before merges and splits.
    None exists. Keys are opaque, so the key does not name t1. The entry "names no thing of the act": E-ACC-THING-ACT
    (R-S38), with `key` the reference's `key` (R-S39).
  - (b) The merge pair's reference fails the same way, giving the same refusal and key.
  - Control 1 is the SDD issued above. In Control 2, `{report: R, id: t1}` names t1. t1 is written and its class,
    `cco:ont00001180`, is not information content, so the entry has no effect (R-S38). The SDD is the same, byte for
    byte.

**A note on (b)'s key, not a disagreement.** R-S39 says E-ACC-THING-ACT names "of a merge pair, the earlier of its two
keys", "or, for a reference that names no thing, the reference's `key`". In (b) the earlier key of the pair in key
order would be `ot:Organization`. The witness, and this generator, take the specific clause: the reference names no
thing, so the refusal carries its key, `th:at:Organization/Cost Center`. I read the text as settling this, since only
the specific clause applies to a pair one of whose references names nothing. The registrar may want the clause to say
so outright.

### 7.4 Q-D1: does any issued witness or fixture write a rejected type's reply referent as a `th:` thing?

**No.** The evidence comes from two independent checks:

1. **The acts `gen.cjs` makes.** `accept()` now records every act that both:
   - rejects a type whose reply referent is a reply thing;
   - and writes that thing as a thing that is not a referent.

   It records nothing else and changes no output. Over a full run, 0 witness-section acts hit it, and no issued file
   is among the SDDs recorded. 29 G4 acts do. They are drawn decisions, they issue no file, and in each an accepted
   attribute is about the rejected type's referent.
2. **The fixtures on disk.** For each of the 45 `th:` things, in the `things` and `retiredThings` of the 56 SDD v4
   files under `fixtures/witnesses/` (superseded excluded), I found the reply its provenance names (all 45 were found),
   and in it the reply thing with that thing's class and label. I then asked whether any type mapping of that reply
   names the thing as its `referent` while the type is not in the SDD's `mappings`. None does.

I also read W-CS6-Δ91 to Δ93, which the generator does not assert. None of them rejects a type while accepting an
attribute about its reply referent (W-CS6-Δ93's Cost Center is about t2, not the referent t1).

So under C, no issued file changes, and the same holds under A or B. One fact for the registrar: on this case
`gen.cjs` takes reading A, as the CLI does. It writes the referent as a `th:` thing, and a `{report, id}` confirmation
naming it takes effect. Under B or C, `gen.cjs` changes, but only on G4 draws.

### 7.5 Tool results

Run in the worktree after `6aec124`:

- **`node review/proposals/prop-008/aids/gen.cjs .`** exits 0: *274 files written, 82 retained under superseded/v8/, 89
  refusals, 19 figures (0 differ from the text)*. The 271 earlier files are reproduced byte for byte.
- **`python review/proposals/prop-008/aids/validate.py`** prints `ok` (§7.1).
- **`node tools/registry-check.mjs`** reports *ok: 539 registry rows recompute (current and superseded), the term-list
  hash matches, all 537 governed files are listed, every cited prefix resolves, every "Cited by" cell matches the
  rule*. It was run with `--write` once, for the three rows I added.
- **`node tools/citations.mjs`** reports *ok: 255 cross-document citations, recorded identically in both tables; 6
  mirrored seam rows identical*.
- **`node tools/witness-check.mjs`** reports *ok: 243 witness files, 4843 embedded digests; all name current governed
  files (or, for NSC contractSha256, recompute) and agree with each other; 28 prompts obey R-S11*. It lists the same
  seven plan-only RerunPlans as before.

### 7.6 Left to the spec author

As in reading 9 (§3), I changed only:

- the three markers in W-CS6-Δ97;
- the §11 entry, which now says *issued … at `6aec124`*;
- the registry rows.

Three passages still say the files are pending, and are left for the spec author's delegate:

- the status line's *Three new files are pending issue (§11)*;
- §11's Prop-008 review item 9, *Three files are pending issue*;
- the Task D block's header, *The files marked *pending* are issued …*.

## 8. Addendum: the registrar's rulings of 2026-12-14

Written by the reference generator, Claude, an agent, at the direction of the orchestrator (also Claude), who acts for
Aaron Damiano, registrar and product owner. Branch `p8-m7spec`, on the spec author's delegate's commits `61bf9f3`,
`b4c92d5` and `f6ef047`. The authority is `m6/registrar-rulings-2026-12-14.md`, and the spec's record of the rulings is
`m6/spec.md` §9. The work is three commits:

- `241d287` brings `gen.cjs`'s model up to the revised text. No issued file changes.
- `c604b46` issues the eight files and asserts W-CS6-Δ98 to Δ104.
- The commit that adds this section names `c604b46` in §11.

The sources and the exclusions are as in §1 and §7: the spec text only. I did not read `src/`, `site/`, `harness/`,
`tools/run-witnesses.mjs`, `tools/lib/` or `tools/oracle/`, and I did not run `src/cli/sdd.mjs` or the page.

### 8.1 The model brought to the revised text (`241d287`)

- **Q-D1, option C** (R-S39 *Construction*, R-S40, R-S35).
  - The referent of a type rejected in the act is never written. That referent is either the reply thing a reply's
    mapping of that type names as `referent`, or the known thing keyed by the type's key.
  - An attribute accepted about it names nothing the SDD holds, so the act is refused E-ACC-ABOUT. A confirmation does
    not change this: `{key}` is skipped by F3, and `{report, id}` finds no key.
  - Before this change, a reply referent was written as a `th:` thing, and a `{report, id}` confirmation could cover it
    (reading A). The Q-D1 detector of `e0be4b1` is now an assertion: no SDD written holds such a thing (V-S5).
- **The tie** (R-S18, R-S43). Of covering reports with the highest round, the first supplied is used. An entry's own
  `report` still overrides it.
  - **A correction to this record.** §4 question 1 said this generator "also takes the first supplied". It did not:
    its `<=` gave the tie to the last supplied. No issued file depended on it.
- **Malformed `nullEquivalents`** (R-S15, R-S18, R-S23, R-S43). The new check runs after R-S39's confirmations, so it
  is the last of the malformed decisions and comes before every binding and coverage refusal. It gives R-S15's three
  details and names the first faulty member in key order.
  - My reading: "an attribute" is a slot of kind `attribute`, as R-S15 says that "every attribute mapping MUST carry
    `nullEquivalents`". A reference or containment named there is malformed. No witness names one.
- **R-S39's key.** The code is unchanged: `gen.cjs` already applied F3 first, then the unresolved reference, then the
  pair's earlier key when both resolve. A comment now states the rule.
  - For a pair whose two references both name no thing (`m6/spec.md` §9.6, point 1), `gen.cjs` takes the first
    reference in the pair. No witness depends on this.
- **G4.** F5's act 3 now judges independently, from the reply and the decisions, whether an act rejects a type while
  accepting an attribute about that type's referent. If so, it must be refused E-ACC-ABOUT, with the first such key in
  key order. 29 of the 77 sequences are refused this way, all as predicted. The figure changes as follows:
  - `act3Written`: 77 → 48;
  - `act3Refused`: 0 → 29;
  - `mergedIntoNull`: 57 → 34.

  No other figure changes.

The rerun after `241d287` reproduced all 274 issued files byte for byte. No file had to be held back.

### 8.2 The files issued (`c604b46`)

| File | sha256 | Bytes | Cited by |
|---|---|---|---|
| `full/sdd-person-tie-a.jsonld` | `a21583d8d8ef63b762b1fabff42560535de3397b69c9765311ca420ce7ba2d54` | 58824 | W-CS6-Δ101 |
| `full/sdd-person-tie-b.jsonld` | `a312b6b4befe35fc12b80223da363139c1572c0c663fa16789259e2775d5457a` | 58824 | W-CS6-Δ101 |
| `minimal/prompt-org-cc-ice.txt` | `d806571b07d905f833cdfad283f9cea6657138c179497a42fe3495a1d0eebd8c` | 68490 | W-CS6-Δ104, W-PRO8-Δ16 |
| `minimal/proposal-org-new-cc-ice-a.txt` | `f6af3fe397a828a91b07c71f873b3089d4f26eecb5a49c3944747069fd9e9aef` | 860 | W-CS6-Δ104, W-PRO8-Δ16 |
| `minimal/proposal-org-new-cc-ice-b.txt` | `f0b86b976c012632bdb8c3323d037649f49d1ff4c05bdb4785373b0b0c636e6c` | 875 | W-CS6-Δ104, W-PRO8-Δ16 |
| `minimal/check-report-org-new-cc-ice-a.jsonld` | `4deea2dcdd0dc495e05539a49f7da69a60615f36885062b2c4c55dc0cba3397d` | 652 | W-CS6-Δ104 |
| `minimal/check-report-org-new-cc-ice-b.jsonld` | `3cc841b53d4688f469206b0cc1e766975b7996f1f2b7b4da6419988e86a57a29` | 652 | W-CS6-Δ104 |
| `minimal/sdd-org-merged-known.jsonld` | `17e805292f0613cdfec0697716fe36dfd61b086472ffbe96838d8825609dd7e0` | 5795 | W-CS6-Δ104, W-PRO8-Δ16 |

The "Cited by" column is the registry's, as regenerated with `--write`. Each file's first naming in its witness now
carries its sha256 prefix, as W-CS6-Δ78 to Δ97's do. The §11 entry says the eight files are issued.

**How each was made.**

- **`prompt-org-cc-ice.txt`** is C-S3 on `minimal/skeleton-v2.jsonld` and `minimal/inventory-v2.jsonld`, with `--keys
  [Cost Center, ot:Organization]` and `--previous minimal/sdd-thing-ice.jsonld`. It is one batch.
  - It has two DATA lines and two KNOWN lines, `ot:Organization` and `th:at:Organization/Cost Center`. The second is
    classed `cco:ont00000965`.
  - Its `previous:` line is `da00d341…`, the sha256 of `sdd-thing-ice.jsonld`.
  - It differs from `prompt-org-cc-known.txt` in exactly two lines: that `previous:` line and that KNOWN line's
    class.
- **Reply A** is `prompt-org-cc-known`'s paste, `proposal-org-cc-known.txt`, parsed and changed as W-CS6-Δ104 states:
  - `things` is exactly t1, written as stated;
  - `ot:Organization`'s `referent` is `t1`;
  - Cost Center's mapping is that file's.

  It is written in that file's layout: two-space JSON, one final LF, and members in that file's order.
- **Reply B** is A's bytes with `"label": "an organizational unit"` replaced by `"label": "an organizational unit of the
  company"`. That text occurs once.
- **The two reports** are C-S4 on skeleton-v2, that prompt and each paste. Each is `validated`, with `errors` `[]` and
  `previousSddSha256` `da00d341…`. Their `warnings` are also `[]`; the witness does not state them, and they are
  recorded as figures.
- **`sdd-org-merged-known.jsonld`** is C-S6 as W-CS6-Δ104 states.
  - Both pairs are supplied, A's first, with `--previous sdd-thing-ice.jsonld`.
  - The decisions carry the stated confirmation (10:00), merge (10:01) and entries (10:02 for `ot:Organization`, 10:03
    for Cost Center), and every stated member is asserted.
- **`sdd-person-tie-a.jsonld` and `-b.jsonld`** are C-S6 on W-CS6-Δ82's inputs, with entries without `report`. The
  `--checked` order is A, B for `-a` and B, A for `-b`.

`python review/proposals/prop-008/aids/validate.py` prints `ok`, with check-report-v4 48, proposal-v3 46 and sdd-v4
59. Shapes: 59 of 59 SDD v4 files are as expected, and 58 conform.

**Mutants** (each a scratch copy of `gen.cjs`, run on this tree; the real generator was rerun afterwards):

| Mutant | Caught by |
|---|---|
| the tie to the last supplied (the old `<=`) | W-CS6-Δ101 |
| Q-D1 C undone: a rejected type's reply referent written as a `th:` thing | W-CS6-Δ98 (no refusal) |
| no `nullEquivalents` check | W-CS6-Δ102 (a) (E-ACC-UNCOVERED) |
| `nullEquivalents` members in object order | W-CS6-Δ102 (d) |
| `nullEquivalents` looked at before the other malformed decisions | W-CS6-Δ102 (g) |
| E-ACC-THING-ACT's key always the pair's earlier key | W-CS6-Δ97 (b) (also Δ103 (a)) |

### 8.3 Re-derivations from the rule text

Each outcome below follows from the rules as revised, and the generator asserts each with its code, key and detail.

- **W-CS6-Δ98 follows** (R-S39 *Construction*, R-S35).
  - With `ot:Organization` rejected, its referent t1 is not written, so Name, which is about t1, is E-ACC-ABOUT.
  - Cost Center is about t2, which is written. Its relation's domain side is not judged while `ot:Organization` has no
    mapping, so it passes.
  - (b) A merge naming t1 is F3's: E-ACC-THING-ACT, key `ot:Organization`, with W-CS6-Δ87's message. E-ACC-THING-ACT
    comes before E-ACC-ABOUT in R-S18's order.
  - The controls give `sdd-things.jsonld` and `sdd-cc-only.jsonld` byte for byte.
- **W-CS6-Δ99 follows.**
  - In `full/proposal-agent.txt`, t9 (`cco:ont00000853`, information content) is `ot:Software`'s referent, and exactly
    the five stated attributes are about it.
  - With the type rejected, t9 is not written, so the first of the five in key order, `at:Software/Last Scanned`, is
    E-ACC-ABOUT.
  - (b) Without the confirmation the refusal is the same. It is not E-ACC-UNCONFIRMED: t9 is never written, and
    E-ACC-ABOUT precedes E-ACC-UNCONFIRMED.
  - (c) `{"key": "ot:Software"}` names the rejected type's referent (W-CS6-Δ93's rule), so it has no effect, and the
    refusal is the same.
  - The control gives `full/sdd-agent.jsonld`.
- **W-CS6-Δ100 follows** (R-S40's exception).
  - The known `ot:Organization` is keyed by the rejected type's key. It is not re-accepted although Name names it, so
    Name is E-ACC-ABOUT.
  - Cost Center names `th:at:Organization/Cost Center` again, and it passes.
  - (b) The `{key}` confirmation has no effect, and the refusal is the same.
  - The control gives `sdd-two-known.jsonld`.
- **W-CS6-Δ101 follows** (R-S18, R-S43).
  - A and B are both validated and round 1, and both cover the four keys. With A supplied first, both mappings and the
    thing `ot:Person` come from A. The thing's rationale is `Reply a: Person read as a process.`
  - (b) Supplied in the other order, everything comes from B.
  - (c) Entries naming their own reports give `sdd-person-two-replies.jsonld` byte for byte, in either order.
  - Every other member equals `sdd-person-two-replies.jsonld`'s.
- **W-CS6-Δ102 follows** (R-S15, R-S18, R-S43).
  - (a) `ot:Organization` is a type, so it is not an attribute decided "accept". Without the fault, the act is
    E-ACC-UNCOVERED on Name.
  - (b) `[]` is not an object.
  - (c) `"N/A"` is not an array of strings.
  - (d) and (e) `at:Organization/Name` is rejected and is first in key order, in either member order.
  - (f) The usage check comes before the skeleton E-ACC-MISMATCH, which is the outcome without the fault.
  - (g) `confirmations` is looked at before `nullEquivalents`.
  - The controls, W-CS6-Δ4 and W-CS6-Δ95 with `{}`, hold.
- **W-CS6-Δ103 follows** (R-S39's key).
  - (a) and (b) `th:at:Organization/Cost Center` names no thing of the act, as in W-CS6-Δ97. The specific clause keys
    the refusal by it, in either order, although `ot:Organization` is earlier.
  - (c) The reply has no t9, so the `{report, id}` reference names no thing, and the key is `null`. `ot:Organization`,
    the other reference, is carried and resolves.
  - (d) and (e) Both references resolve to referents, so the key is the pair's earlier key, `ot:Organization`, in
    either order.
  - The control gives `sdd-org-cc-new.jsonld`.
- **W-CS6-Δ104 follows** (R-S38, R-S39, R-S40, R-S43).
  - The two reports bind `sdd-thing-ice.jsonld`, the `--previous`.
  - `ot:Organization`'s referent is A's t1, keyed by the type's key.
  - Cost Center is accepted from B about the known `th:at:Organization/Cost Center`, which it names again. That thing
    is re-accepted, and it is a thing of the previous SDD that the act writes before merges, so the `{key}` merge
    reference and the confirmation both resolve.
  - The merge's survivor is the referent, by rule (1). The known thing is retired with its previous record and
    `mergedInto` `ot:Organization`. Cost Center, accepted in this act, is re-pointed to the survivor. Name is carried,
    byte-identical.
  - The survivor's evidence is `[Cost Center, ot:Organization]`. Its acceptance is the latest of the attributions that
    bear on it: the type's mapping (10:02), Cost Center's (10:03, final `about`) and the merge (10:01). That is 10:03.
  - The confirmation names the thing merged away, so it names the survivor, which is not information content, so it
    has no effect.
  - (b) Without the confirmation the SDD is the same.
  - (c) Without the merge, the re-accepted known thing is information content and unconfirmed, so the act is
    E-ACC-UNCONFIRMED with key `th:at:Organization/Cost Center`.

**Disagreements.** None between a witness and the rules. There is one point of wording in §11 and `m6/spec.md` §9.3,
not in a rule or a witness:

- they describe `sdd-person-tie-a.jsonld` as `sdd-person-two-replies.jsonld` with `ot:Person`'s mapping
  *provenance* and its thing from reply a;
- and `-b` as that file with Manager's *provenance* B's.

The mapping's `rationale` comes from the reply too, so it also differs: `Reply a: Person read as a process.` for
`ot:Person` in `-a`, and `Reply b: a person precedes their manager.` for Manager in `-b`. W-CS6-Δ101's own words, "both
mappings from A" and "both mappings and the thing from B", are exact. The files follow the witness.

**The unsettled points of `m6/spec.md` §9.6.** No derivation depends on them.

1. **A pair with both references naming no thing.** No witness has one. W-CS6-Δ103 (a)–(c) each have exactly one
   unresolved reference, and (d)–(e) have none. Only `gen.cjs`'s comment records a choice (the first in the pair).
2. **The page save with an empty name**, (3) **unnamed relation and null-equivalents edits** and (4) **the shown
   confirmation on a non-ICE survivor** are the page's. W-CS6-Δ104 (b) shows that the SDD is the same with or without
   that confirmation.
5. **The value check of `nullEquivalents`** is in R-S15's text, which W-CS6-Δ102 (c) follows. What the CLI does today
   is the builder's to confirm.

One reading of my own, which no witness reaches: with several replies, a rejected type's "reply referent" is any reply
thing that some supplied reply's mapping of that type names as `referent`, as F3 reads a `{report, id}` reference.

### 8.4 Tool results

Run in the worktree after `c604b46`:

- **`node review/proposals/prop-008/aids/gen.cjs .`** exits 0: *282 files written, 82 retained under superseded/v8/,
  111 refusals, 21 figures (0 differ from the text)*. The 274 earlier files are reproduced byte for byte.
- **`node tools/registry-check.mjs`** reports *ok: 547 registry rows recompute (current and superseded), the term-list
  hash matches, all 545 governed files are listed, every cited prefix resolves, every "Cited by" cell matches the
  rule*. It was run with `--write` once, for the eight rows.
- **`node tools/citations.mjs`** reports *ok: 266 cross-document citations, recorded identically in both tables; 6
  mirrored seam rows identical*.
- **`node tools/witness-check.mjs`** reports *ok: 251 witness files, 5361 embedded digests; all name current governed
  files (or, for NSC contractSha256, recompute) and agree with each other; 29 prompts obey R-S11*. It lists the same
  seven plan-only RerunPlans.

### 8.5 Left to the spec author

I changed only:

- the eight first namings in W-CS6-Δ101 and Δ104, which gain the sha256 prefixes;
- the §11 entry, which now says *issued … at `c604b46`*;
- the registry rows.

These passages still say *pending issue*: the status line's *Eight new files, pending issue (§11)*, and §11's Prop-008
review item 10, *Eight files are pending issue*. They are for the spec author's delegate, as in §7.6.

### 8.6 R-S39's key, corrected to the ruling's words (spec at `7e0e345`)

The spec author's delegate corrected R-S39 at `7e0e345` to match the ruling's words: *"For a refused merge containing
an unresolved reference, the specific unresolved-reference clause determines the error key; the pair's earlier-key rule
applies when both references resolve."*

R-S39 now defines a reference as **unresolved** when it names no thing of the act and is not one of F3's references to
a rejected type's referent. A refused merge is then keyed in this order:

1. by its unresolved reference (its `key`, or `null`), whatever the other reference names, F3's included. The message is
   then not F3's.
2. else, by F3: the rejected type's key, with F3's message.
3. else, by the pair's earlier key.

§8.1 records that `gen.cjs` applied F3 first. That order was wrong under the corrected text. `gen.cjs` now finds the
pair's unresolved references first: those that fail to resolve and are not F3's. Then it applies F3, then the pair's
rule.

A split is unchanged. Its one reference cannot be both unresolved and F3's, so the two orders give the same key.

When both references are unresolved, `gen.cjs` still takes the first in the pair (§9.6, point 1). No witness reaches
this case.

The rerun reproduces all 282 issued files byte for byte, the manifest gains only the new refusals, and no figure
changes.

**Re-derivation of W-CS6-Δ103 (f) to (j).** All five are W-CS6-Δ98 (b)'s act:

- `minimal/skeleton.jsonld` with W-CS4-Δ21's report R and paste, and no `--previous`;
- `ot:Organization` is rejected, and Name and Cost Center are accepted;
- Cost Center's relation is `bfo:BFO_0000178`.

In that act t1 is the rejected type's referent. t2 is written, keyed `th:at:Organization/Cost Center`, and the reply
has no t9. Each case follows from the corrected text:

- **(f)** `[{report: R, id: t9}, {report: R, id: t1}]`. t9 names no thing and is not F3's, so it is unresolved.
  Clause (1) applies, the key is `null`, and the message is not F3's.
- **(g)** The same pair in the other order gives the same result: (1) holds whichever reference comes first.
- **(h)** `[{key: th:at:Organization/Cost Center}, {key: ot:Organization}]`.
  - With no previous SDD, `{key: …}` names no thing of the previous SDD, although t2 takes that key (W-CS6-Δ97).
  - It is not F3's, so it is unresolved.
  - `{key: ot:Organization}` is F3's (W-CS6-Δ93).
  - Clause (1) gives the key `th:at:Organization/Cost Center`, and the message is not F3's.
- **(i)** The same pair in the other order gives the same result.
- **(j)** `[{report: R, id: t2}, {report: R, id: t1}]`. t2 resolves and t1 is F3's, so nothing is unresolved. Clause
  (2) applies: the key is `ot:Organization`, with F3's message. This is W-CS6-Δ98 (b) itself.

`gen.cjs` asserts each case's key, and whether its message is F3's. Each holds, and no witness disagrees with the rules.

**Mutant.** Putting F3 back first, the old order, is caught by (f): the key becomes `ot:Organization` with F3's
message. With (f) and (g) disabled, (h) catches it the same way.

**Tools**, run in the worktree:

- `node tools/registry-check.mjs`: *ok: 547 registry rows recompute (current and superseded), the term-list hash
  matches, all 545 governed files are listed, every cited prefix resolves, every "Cited by" cell matches the rule*;
- `node tools/citations.mjs`: *ok: 267 cross-document citations, recorded identically in both tables; 6 mirrored seam
  rows identical*;
- `node tools/witness-check.mjs`: *ok: 251 witness files, 5361 embedded digests; …; 29 prompts obey R-S11*. It lists
  the same seven plan-only RerunPlans.
- The generator reports *282 files written, 82 retained under superseded/v8/, 116 refusals, 21 figures (0 differ from
  the text)*.
