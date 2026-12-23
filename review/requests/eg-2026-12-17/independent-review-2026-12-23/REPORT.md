# Independent check of EG's Appendix A and B execution expectations

Claude (an agent), for SDD at the direction of Aaron Damiano (registrar), 2026-12-23.

**Inputs:** `reviewed/nsc_enhancement_request-v0.3.md` (Appendices A and B), `original/reply_to_v0_3_review.md`
(§1, §3), and `NSC-VAL-V0.4-SPEC.md` §13 (in the nsc-d4 clone). Nothing else was read.

**Reference:** NSC-VAL v0.4 is an *unfrozen consumer-review candidate* (schema `1.0-draft.4`). Every verdict that
cites I-17 to I-23, D24 to D26 or D32 rests on that candidate text and could change if it changes. Where I cite
I-1 to I-16 or §13.4, the text predates v0.4.

## 1. Digest check

I extracted the four JSON blocks from Appendices A and B and applied EG's two edits: I added
`"components": ["code"]` to `subject.identity` and removed `ref-duty` from `item`. Canonical JSON (keys sorted,
no whitespace, UTF-8, non-ASCII not escaped) then hashes as follows:

| Block | SHA-256 | EG §1 |
|---|---|---|
| A data | `0467cc46767669fda77c611b74d3cb30f8803718e49cb5a6ee7403d03f5536c5` | match |
| A contract (restored) | `a3215da65cd0184a3b3d1894d24a17d77f1e0e7f3693c5b1b18851aa4b4beb79` | match |
| B data | `d718cd28519c709e2ad7205fc0f894fbf769f6279777f984792a874ff3a9edfe` | match |
| B contract (restored) | `e3ddfaceb07186e84da6881e8fbad1db8c08bf5419895939379a90310d8a3337` | match |

The contracts as held, for the record: A `b398ff48…a497a`, B `fe306156…0aaf1c`.

**Validator counts (§3.1, and EG §1).** I ran SDD's vendored validator as a black box, without reading its source.
It reports `nsc-validator/1.0.0`, `nsc-val/0.3`, schema `1.0-draft.3`. I did not verify the commit `44494fb`.

| Contract | Result |
|---|---|
| A as held | `valid=false level=1`, 113 diagnostics |
| A restored | 113 |
| B as held | 182 |
| B restored | 172 |

I did not run Appendix C's `readContract` "0 object types" check, because it needs SDD `src/`, which was out of
scope.

## 2. Interpretations

NSC does not define several of EG's members. I read them as follows; the script header repeats this list.

| # | EG member | Read as (NSC v0.4) |
|---|---|---|
| I1 | `derivations` | Attribute `normalization` with an `id` and `version` on each step (D26). `input` must name the immediately earlier step (R1); this is checked. |
| I2 | `split` | ECMAScript split with a literal separator. Empty elements are kept (D24). |
| I3 | `prefix-before` | The text before the first occurrence of the separator, or the whole string when the separator is absent. NSC has no such operation. The NSC equivalent is `regex-extract` `^([\s\S]*?)(?:<sep>\|$)` with the `u` flag; the script checks that the two agree on every fixture value (0 disagreements). It is a scalar step, so it adds no list position (D26). |
| I4 | `absence: {"empty": A}` | `absencePolicy.emptyString: A`. It applies to the source value and then to each empty final element (D25). An attribute with no `absence` gets the action of the policy variant under test, chosen by its role: component, reference or descriptive. |
| I5 | `identity.sources[]` with `derivation` | A collection with `parent` (I-17). Its normalization is the component's derivations, up to and including the named step. Each non-empty final scalar is one part match, and its identifier is the part (I-21). A missing or empty value gives **no parts: no match and no rejection**. |
| I6 | `identity.sources[]` without `derivation` | A collection without `parent`, with `contributes` (I-18). The component must yield exactly one value, or the match is `rejected` (I-21, §13.4). |
| I7 | Separate component attributes per source (`member-name`, `steward-cell`) | One NSC component, located per collection (I-18 `locators`). Components never disagree (I-8). |
| I8 | `designation-only` | `observation` identity with one component and `assurance: designation` (I-19). The identifier is the string (I-21 `concatenate`). |
| I9 | `observation-scoped` | `provisional`: the identifier is `[collection, artifact, pointer]` (I-21). |
| I10 | `missingPolicy: quarantine` | A lenient action on the component, which gives `rejected` (§13.4). "Quarantined" = rejected. |
| I11 | `collisionPolicy: report` | I-9 `report`: one NSC-E01 warning per record in collision (I-12). Outcomes are compared after normalization (I-7), components are excluded (I-8), and an attribute a source does not contribute contradicts nothing (I-6, I-18). |
| I12 | `resolution: same-observation` | `same-location` (I-20). The target is the match in the aligned collection (same artifact and locator, FR-126) at the owner's location. |
| I13 | References by value | Resolved against retained records after collisions (I-16). Only observations carry references; rejected matches do not. A hole is absent, never unresolved (D25). |
| I14 | Part chain | Two forms are computed: NSC's (positions only for steps that produce a list, D26) and EG's (one entry per step, with 0 for a scalar step). |
| I15 | Artifact | One artifact per fixture, with id `data`. |

**Policy variants run.**

- **Main:** EG's proposal from B-Q6. Components `no-value`, references `no-value`, descriptive `preserve`. Declared
  `absence` members always win.
- **Components `preserve`.**
- **Descriptive `error`.**
- **Trim the source value before the derivations.**
- **Trim each final element.**

## 3. Computed results (main variant)

**Appendix A.**

- **book:** `978-0001` (books 0 and 4, in collision), `978-0002`, `978-0003`, `978-0004`.
- **author:** `Ada Byron` (book 0 part [0] and book 4 part [0], repeated), ` Alan Turing` (book 0 part [1]),
  `Alan Turing` (book 1), ` Ada Byron` (book 3).
- **subject:** `QA166`, `QA76.9`.
- **Rejections:** none.
- **No parts:** author from book 2. Under I-17 this is not a match and is not counted.
- **NSC-E01:** one warning, book `978-0001`, on `title`, `ref-subjects` and `ref-authors`.
- **References:** 10 resolved, 1 unresolved (`TJ211`, book 1, NSC chain [2]), 2 absent (`emptyString`; book 2, one
  per reference attribute), and 1 hole (book 1 `ref-subjects` position 1).
- **I-11 counts:**

  | Entity | Records | Observations | Repeated | In collision |
  |---|---|---|---|---|
  | book | 4 | 5 | 1 | 1 |
  | author | 4 | 5 | 1 | 0 |
  | subject | 2 | 2 | 0 | 0 |

**Appendix B.**

- **group:** `01` (rows 0 and 1, in collision) and `02`.
- **item:** `AB` (rows 0 and 1, repeated, *not* in collision), `CD`, `EF`, `ZZ`.
- **agent:**
  - `Kai`: four observations, from members rows 0 and 3 and stewards rows 0 [0] and 1 [0]; in collision on
    `member-note` (n1 / n3).
  - `Lee`: members row 1.
  - ` Lee`: stewards row 0 [1].
  - `Ghost`: stewards row 3 [0].
- **act, duty:** 4 provisional records each.
- **Rejected:** group row 2 and agent/members row 2 (component yields no value).
- **No parts:** item row 2 and agent/stewards row 2.
- **NSC-E01:** two warnings, group `01` (`label`, `ref-items`, `ref-stewards`) and agent `Kai` (`member-note`).
- **References:** 16 resolved, 1 absent (act row 2 `ref-group`), 1 hole (row 0 `ref-items` position 2), 0
  unresolved.
- **I-11 counts:**

  | Entity | Records | Observations | Repeated | In collision |
  |---|---|---|---|---|
  | group | 2 | 3 | 1 | 1 |
  | item | 4 | 5 | 1 | 0 |
  | agent | 4 | 7 | 3 | 1 |
  | act | 4 | 4 | 0 | 0 |
  | duty | 4 | 4 | 0 | 0 |

## 4. Verdicts: Appendix A

| # | Expected row | Verdict | Basis |
|---|---|---|---|
| A1 | book: `978-0001` (books 0 and 4), `-0002`, `-0003`, `-0004`; `978-0001` is a collision under `report`, both titles kept, one warning | **Confirmed** | I-1, I-9, I-12 |
| A2 | author: `Ada Byron` (0 and 4), ` Ada Byron` (3), `Alan Turing` (1), ` Alan Turing` (0); leading spaces kept, no merge | **Confirmed** | I-17, I-21 (no trimming), D24 |
| A3 | author: "Book 2 (empty) quarantined" | **Differs** | EG: one quarantined author match. NSC v0.4 I-17: an empty-string value gives **no parts**. That is not a match, an observation or a rejection, and I-11 does not count it. Rejected author matches: 0. The only NSC model that gives one identifier per part is I-17. A collection without `parent` and a multi-valued component would reject book 0 as well (I-21). |
| A4 | subject: `QA166`, `QA76.9`, from the index | **Confirmed** | Needs EG edit 1. As held, `subject` has no identity component. |
| A5 | ref-subjects 0 → `QA166` resolved [0,0] | **Confirmed** | |
| A6 | ref-subjects 0 → `QA76.9` resolved [1,0] | **Confirmed** | |
| A7 | ref-subjects 1 → `QA76.9` resolved [0,0] | **Confirmed** | |
| A8 | ref-subjects 1 → `TJ211` **unresolved** [2,0]; empty part 1 skipped, positions not renumbered | **Confirmed** | D25. The spec's own example. |
| A9 | ref-subjects 2 → none, **absent** (empty cell) | **Confirmed** | Declared `empty: no-value`, so a statement of no value: one absent outcome (R5, I-5) |
| A10 | ref-subjects 3, 4 → `QA166` resolved [0,0] | **Confirmed** | |
| A11 | ref-authors 0 → `Ada Byron` resolved [0,0] | **Confirmed** | |
| A12 | ref-authors 0 → ` Alan Turing` resolved [1,0] (v0.3 and EG restoration) | **Confirmed** | |
| A13 | ref-authors 1 → `Alan Turing` resolved [0,0] | **Confirmed** | |
| A14 | ref-authors 2 → none, **absent** | **Confirmed** | as A9 |
| A15 | ref-authors 3 → ` Ada Byron` resolved [0,0] | **Confirmed** | |
| A16 | ref-authors 4 → `Ada Byron` resolved [0,0] | **Confirmed** | |
| A17 | "No reference has an empty-string target" | **Confirmed** | Holds because `empty: no-value` is declared, so empty elements become holes (D25). Under `preserve`, book 1 would carry an unresolved key `""`. Under `error`, book 1's observation would fail. |
| A18 | Part-chain form `[i, 0]` | **Differs** (form only) | Positions agree. NSC D26 / I-17 records positions only for steps that produce a list, so NSC's chain is `[i]` with ids and versions `subject-entries/1` and `subject-code/1`. The trailing `0` for the scalar `prefix-before` has no NSC counterpart; no NSC operation used here produces a list there. A control must say which form it asserts. |

## 5. Verdicts: Appendix B

| # | Expected row | Verdict | Basis |
|---|---|---|---|
| B1 | group: `01` (rows 0 and 1), `02`; `01` collision under `report`, labels and parts differ, all kept | **Confirmed** | I-9 |
| B2 | group: "Row 2 quarantined" | **Depends on a declared policy** | It depends on `gid`'s `emptyString` action, which the fixture leaves undeclared. `no-value`, `no-observation` or `normalize-to-null`: rejected (§13.4), as EG expects. `error`: the observation fails and is rejected. `preserve`: a record `""` exists with label `None` and two absent references. |
| B3 | item: `AB` (rows 0 and 1), `CD`, `EF`, `ZZ`; one per line; the empty line makes none | **Confirmed** | I-17, D25. `AB` is repeated, not in collision. |
| B4 | item: "row 2 quarantined" | **Differs** | Under I-17 the empty `items` gives no parts: no match and no rejection. NSC rejections from item: 0. |
| B5 | agent: `Kai` (members and stewards), `Lee` (members), ` Lee` (stewards), `Ghost` (stewards) | **Confirmed** | I-1, I-18, I-21 |
| B6 | `member-note` attaches only to members: `Kai` → n1, n3; `Lee` → n2 | **Confirmed** | I-18, I-9 `report` keeps both outcomes |
| B7 | One collision warning, on `member-note` only | **Confirmed** | Steward observations have no observation of `member-note` (I-6). Components are excluded (I-8). |
| B8 | agent: row 2 quarantined, source `members` | **Depends on a declared policy** | It depends on `member-name`'s `emptyString` action. Lenient or `error`: rejected. `preserve`: a record `""` (with `member-note` `""`). |
| B9 | agent: row 2 quarantined, source `stewards` | **Differs** | I-17: no parts, so no rejection. |
| B10 | act: one per row (4) | **Confirmed** | `provisional`, I-21 |
| B11 | duty: one per row (4) | **Depends on a declared policy** | It depends on `duty-name`'s `emptyString` action. Any action except `error` gives 4. `error` gives 3: duty row 2 is rejected (my assumption, see U9). |
| B12 | ref-items 0 → `AB`, `CD`, `EF` resolved [0,0], [1,0], [3,0] | **Confirmed** | Position 2 is a hole (see U1) |
| B13 | ref-items 1 → `AB` | **Confirmed** | |
| B14 | ref-items 3 → `ZZ` | **Confirmed** | |
| B15 | ref-stewards 0 → `Kai`, ` Lee` [0], [1] | **Confirmed** | The chain form agrees with D26 here, since there is a single split. |
| B16 | ref-stewards 1 → `Kai` [0] | **Confirmed** | |
| B17 | ref-stewards 3 → `Ghost` [0] | **Confirmed** | It resolves because the same column establishes `Ghost`. |
| B18 | ref-group 0, 1 / 3 → `01` / `02` resolved | **Confirmed** | It resolves to a record in collision under `report` (References paragraph). |
| B19 | ref-group 2 → **absent** | **Confirmed** | `empty: no-value` is declared. It holds under every policy for `gid`. |
| B20 | ref-duty rows 0, 1, 3 → same row's duty, resolved | **Confirmed** | I-20 / FR-126: `act-rows` and `duty-rows` share the locator `$.rows[*]` |
| B21 | ref-duty row 2 → resolved | **Depends on a declared policy** | Under `duty-name` `error`, duty row 2 is not retained, so the reference is unresolved with the key `["duty-rows","data","/rows/2"]` (I-20). It is resolved otherwise. |
| B22 | Part-chain form `[i, 0]` for ref-items | **Differs** (form only) | As A18. NSC's chain is `[i]`. |

## 6. Verdicts: EG's answers (reply §1, §3)

| # | Claim | Verdict | Basis / both results |
|---|---|---|---|
| E1 | §1: the two edits restore the four blocks to the stated digests | **Confirmed** | §1 above |
| E2 | §1: B's 182 diagnostics come from the extra attribute; the restored B gives 172; A gives 113 | **Confirmed** | `nsc-validator/1.0.0` as vendored; commit not verified |
| B-1 | Row 2 `group` is quarantined. Its two empty references are recorded inside the quarantine record as absent values, not as reference rows. Absent reference rows exist only where the owner has an identity (act row 2 → ref-group). | **Depends on a declared policy** | It depends on the `gid` action (see B2). Under a lenient action the result follows: a rejected match is not an observation, so it has no stated outcomes (I-5) and no reference rows. Under `preserve` there is a group `""` with two reference rows, both **absent**. What a quarantine record contains, including "absent source values, basis empty", is not specified by NSC v0.4 (U2). The act row 2 claim is confirmed. |
| B-2, B-Q1–Q3 | `ref-duty` exists only on `act`: four references, all resolved. `item` has none. | **Confirmed** | The restored contract hash `e3ddface…` has no `item.ref-duty`. **However, NSC v0.4 I-20's own illustration** ("item `AB` … is in collision on its duty reference") **rests on the altered copy** (U6). |
| B-Q4 | act and duty both exist for row 2; act(2).ref-duty resolves; `duty-name` keeps `""` as a value | **Depends on a declared policy** | `duty-name` `emptyString`: `preserve` gives `""`, as EG says. `no-value` gives a statement of no value. `no-observation` gives no observation. `normalize-to-null` gives null. `error` rejects duty row 2, and ref-duty is then unresolved. Existence and resolution hold for every action except `error`. |
| B-Q5 | "See B-1" | **Depends on a declared policy** | as B-1 |
| B-Q6 | (a) No policy: `""` is kept. (b) An empty identity component never establishes an identity. (c) Hence row 2 is quarantined once per identity source: group, item, agent/members, agent/stewards (**4**). (d) Controls will declare components `no-value`, references `no-value`, descriptive `preserve`. | **Differs** | (c): under (d)'s policy, NSC gives **2** rejections (`group-rows` row 2, agent `members` row 2), not 4. Item and stewards give no parts and no rejection (I-17). (a) depends on policy: NSC 1.0 requires all four absence keys, so "no policy" is not an NSC state. (b) is confirmed for part-established sources (I-17). For whole-value components it depends on the action: `preserve` makes `""` an identifier (I-21 forbids only none or several values). (d) reproduces every identity, reference and collision in the tables except the quarantine count. |
| B-Q7a | One warning per colliding identity: book `978-0001` (title, ref-subjects, ref-authors), group `01` (label, ref-items, ref-stewards), agent `Kai` (member-note) | **Confirmed** | I-9, I-12. Execution diagnostics: A 1 × NSC-E01, B 2 × NSC-E01. |
| B-Q7b | The basis: "attributes with differing **original** values … Derived parts aren't compared" | **Differs** (latent) | I-7 compares stated outcomes **after normalization**. These fixtures do not tell the two apart: every listed attribute differs both before and after normalization, and the only attributes whose originals differ while their parts agree are identity components, which are excluded anyway (I-8). They would diverge for, say, `"X - a"` against `"X - b"` on a reference: EG warns, NSC does not. |
| A-1a | Controls should declare no trimming; trimming would change the expected results | **Confirmed** | Trimming the final elements gives 2 authors (not 4) and folds ` Lee` into `Lee` (agent `Lee` then has members and stewards observations). Trimming the source value gives 3 authors (` Ada Byron` merges) and leaves B unchanged. |
| A-1b | "NSC-GEN v0.4.1's default `trim` would merge ` Lee` into `Lee`" | **Underdetermined** | I cannot verify NSC-GEN's defaults from my inputs. The ` Lee` merge happens only if trim runs on each split element. Trimming the whole value `"Kai/ Lee"` leaves ` Lee` unchanged. NSC v0.4 does not say where `normalization.defaultStringOperations` runs relative to an attribute's own steps. Settling this needs NSC-GEN v0.4.1's emitted contract for the fixture, or a spec statement of the ordering. |
| A-2 | Compare component values until N1 is settled | **Confirmed** | Every by-value identity here has one string component, and I-21 makes the identifier the string itself, so the two rules agree. The candidate closes G4 by D32, so the interim rule is superseded there but equivalent here. Provisional identifiers are never equal. |
| A-3 | Results depend only on what each identity is established from, not on strategy names | **Confirmed** (for the tabulated results) | In NSC the strategy also fixes assurance (I-19, FR-125) and readiness (FR-202), and the empty-component outcome is set by the absence action, not the strategy. None of these appears in the tables (U5). |

## 7. In the expected tables or the fixtures but not covered by the answers

| # | Item | Status |
|---|---|---|
| U1 | **Holes.** D25 counts book 1 `ref-subjects` position 1 and B row 0 `ref-items` position 2 as **absent**. The tables show no row for them ("skipped"). | **Underdetermined.** NSC says a hole is counted as absent but not how it is reported. A control must say whether a hole is an absent entry, a count, or nothing. |
| U2 | What a rejected match's record holds (B-1's "absent source values inside the quarantine record") | **Underdetermined** by NSC v0.4. I-11 counts rejections; it defines no rejection-record content. |
| U3 | Unresolved `TJ211`: neither fixture declares `validation.failOnUnresolvedReference` | **Underdetermined.** With `true`, nothing is published (I-14). With `false`, the run continues and the key is kept. NSC defines no E code for an unresolved reference, so the diagnostic count stays 1 either way. |
| U4 | I-11 accounting (records, repeated observations, records in collision, and matches = observations + rejected) | Not stated by EG. Computed in §3. Part matches: A author 5. B item 5, stewards 4. |
| U5 | Assurance (R2, R4, I-19) | Not stated. Under I8: book and group are `source-key`; author, subject, item and agent are `designation`. `Kai`, folded across two sources, stays a designation. Act and duty state none. |
| U6 | **NSC v0.4 I-20's example** says item `AB` is in collision on its duty reference | **Differs** from the restored fixture: `item` has no `ref-duty`, and `AB` is *repeated*, not in collision. The example was written from the altered copy and should be corrected before NSC derives controls from it. It is spec text, not an EG claim. |
| U7 | NSC-exec readiness | `nsc-exec/1` would block every by-value reference to a non-`direct` target (subject, author, item, agent; FR-202). `nsc-exec/2` allows them as one-component `observation` targets. `provisional` also still requires a component in draft.4 ("Not taken", F1), so EG's `components: []` is invalid there. |
| U8 | Ordering of `defaultStringOperations` | **Underdetermined** in NSC v0.4. It matters for A-1b. |
| U9 | What `error` does to a match | §13.3 says it "makes the observation fail". I treated that as `rejected`, but NSC v0.4 does not name the classification. It affects only the `error` variants (B11, B21, B-Q4). |

## 8. Verdict counts

| Scope | Confirmed | Differs | Depends on a declared policy | Underdetermined |
|---|---|---|---|---|
| Appendix A (18) | 16 | 2 | 0 | 0 |
| Appendix B (22) | 15 | 3 | 4 | 0 |
| EG answers (13) | 7 | 2 | 3 | 1 |
| **Total (53)** | **38** | **7** | **7** | **1** |

Not counted above: in §7, U6 Differs, and U1, U2, U3, U8 and U9 are Underdetermined.

## 9. How to rerun

You need Node 20 or later; this run used v25.2.1.

```
cd review/requests/eg-2026-12-17/independent-review-2026-12-23
node egreview.mjs [request.md] [reply.md]   # digests, all variants, diffs against EG; writes results.json
node valcount.mjs [SDD checkout root]       # validator diagnostic counts, as held and restored
```

The default paths are the SDD checkout files named above. `egreview.mjs` exits 1, before executing anything, if a
digest does not match. Lines beginning `DIFF` are departures from EG's tables under the variant shown. `NO-PARTS`
marks the I-17 cases in A3, B4 and B9.
