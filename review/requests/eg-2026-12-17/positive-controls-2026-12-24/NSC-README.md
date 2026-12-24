# Shared positive controls: Evidence Graph scenarios A and B

These are NSC's shared positive controls for Evidence Graph's scenarios A (library catalogue) and B (roster). They
are built on the restored Appendices A and B and state Evidence Graph's decisions of 2026-12-23
(`SDD-NSC-2026-12-23-evidence-graph-decisions`). They are written against the unfrozen draft.4 candidate
(`docs/NSC-VAL-V0.4-SPEC.md`, decisions D24 to D42). If draft.4 changes before it is frozen, they are rebuilt.

## Files

| File | What it is |
|---|---|
| `A.contract.json`, `B.contract.json` | The controls: NSC 1.1 contracts, profile `nsc-exec/2` |
| `expected-A.json`, `expected-B.json` | The expected results of executing each control on its source data |
| `build-controls.mjs` | Writes the two contracts from NSC's fixtures and checks them with this repository's validator |
| `execute.mjs` | A reference execution, written from §13, that writes the expected results |

The source data are the restored Appendix data blocks, `review/eg-step1/scenarios/A.source.json` and
`B.source.json`. Their canonical-JSON digests match Evidence Graph's (`make-restored.mjs` checks this), and each
control names its data file by the file's SHA-256.

## The controls

Each control starts from NSC's conformance fixture for its scenario (`test/fixtures/eg.library.json` or
`eg.roster.json`, §9.1). `build-controls.mjs` then makes the changes below, which the contract also lists under
`extensions["nsc-eg:control"].changes`. That extension also maps every NSC id to Evidence Graph's name.

- **Absence (Evidence Graph's decision §2).** `emptyString` is `no-value` on identity components and references,
  and `preserve` on descriptive attributes (A: `title`, `label`; B: group `label`, agent `note`, `duty`). The other
  absence keys are NSC's choice until Evidence Graph adds its own: components `no-value`, other attributes
  `no-observation` when missing and `no-value` when null, and `not-applicable` for an empty array.
- **No trimming.** No contract defaults and no trim step (A-1a).
- **`validation.failOnUnresolvedReference` is `false`** (U3), so `TJ211` is kept and reported as unresolved.
- **Identity strategies are Evidence Graph's,** as the independent review read them:
  - `designation-only` is `observation` identity with `assurance: designation`;
  - `observation-scoped` is `provisional`;
  - book and group keep `direct`.
  
  So, unlike NSC's fixture, A's `subject` has `observation` identity.
- **B has no item duty reference,** as in the restored Appendix B. NSC's fixture keeps it as NSC's own test (§9.1).

Both controls are valid, reach Level 2 and are ready under `nsc-exec/2`:

| Control | `computedSha256` |
|---|---|
| A | `627d882463eaef2bdb012e25ece1f976d860e1c20cc7a5701edc8e09ab9884f2` |
| B | `e041ee6c23dab9bce17fa725bc329b084626938e0931ca2a5227d4cf3dbd7ab9` |

The validator also reports only advisories, all expected from Evidence Graph's policy:
- `NSC-A03`: a `direct` key with a lenient action, so a match with an empty key is rejected;
- `NSC-A02`: the same for a required component of a non-`direct` identity;
- `NSC-A05`: `provisional` identity, on B's act and duty.

## The expected results

`execute.mjs` is review tooling, not part of the validator. It implements only the members these controls use, and
it refuses anything else. Each `expected-<scenario>.json` gives:

- the records, with every observation's location and stated outcomes;
- the rejected matches, with their reasons;
- the parent values that give no parts (I-17);
- the collision warnings (`NSC-E01`);
- the references;
- the holes;
- the I-11 counts.

Locations follow I-4: artifact id, JSON Pointer, and for a part its part chain. Each chain position names its step
and version (D26).

**Checked against the independent review.** The independent review of 2026-12-23
(`SDD-NSC-2026-12-23-independent-review-of-eg-expected-results`, §3) computed results under the same policy, which
was its main variant. Every record, rejection, no-parts case, warning, hole and unresolved or absent reference here
equals that review's. So do the I-11 counts:

| Scenario | Resolved | Unresolved | Absent | Holes | Rejected | Warnings |
|---|---|---|---|---|---|---|
| A | 10 | 1 | 2 | 1 | 0 | 1 |
| B | 16 | 0 | 1 | 1 | 2 | 2 |

**Two points of reading:**
- **Holes (D41).** A hole is listed under `holes`, never under `references`: it is neither absent nor unresolved.
- **Rejection evidence (D42).** Under `rejected[].evidence`, a rejected match's located source values are the
  executor's evidence output, which Evidence Graph requires for its pilot. NSC permits it and does not require it
  (I-24). The artifact digest is the control's `artifact.sha256`.

## Evidence Graph's items

The 53 items of the independent review, with what the controls expect. Evidence Graph resolved 52 of them on
2026-12-23. A-1b is left to NSC and NSC-GEN.

**Appendix A**

| Item | Expected |
|---|---|
| A1 | Book records `978-0001` (books 0 and 4), `978-0002`, `978-0003`, `978-0004`. `978-0001` is in collision under `report`. Both titles are kept, and there is one warning |
| A2 | Author records `Ada Byron` (book 0 part 0, book 4 part 0), ` Alan Turing` (book 0 part 1), `Alan Turing` (book 1), ` Ada Byron` (book 3). Leading spaces are kept and nothing merges |
| A3 | Book 2's empty `authors` gives no parts: no match, no rejection, not counted (I-17; accepted by Evidence Graph) |
| A4 | Subject records `QA166` and `QA76.9`, from the index |
| A5–A7, A10 | Book 0 → `QA166` at [0] and `QA76.9` at [1]; book 1 → `QA76.9` at [0]; books 3 and 4 → `QA166` at [0]. All resolved |
| A8 | Book 1 → `TJ211` at [2], unresolved. Position 1 is a hole, and positions are not renumbered |
| A9, A14 | Book 2 → one absent reference on each of `subjects` and `authors` (`emptyString`, `no-value`) |
| A11–A13, A15, A16 | Book 0 → `Ada Byron` at [0] and ` Alan Turing` at [1]; book 1 → `Alan Turing`; book 3 → ` Ada Byron`; book 4 → `Ada Byron`. All resolved |
| A17 | No reference has an empty-string key: book 1's empty element is a hole |
| A18 | Part chains in NSC's form, one position per step that produces a list: `[i]` (accepted by Evidence Graph) |

**Appendix B**

| Item | Expected |
|---|---|
| B1 | Group records `01` (rows 0 and 1, in collision, both outcomes kept) and `02` |
| B2 | Group row 2 is rejected: `gid` yields no value |
| B3 | Item records `AB` (rows 0 and 1, repeated, not in collision), `CD`, `EF`, `ZZ`. The empty line makes none |
| B4 | Row 2's empty `items` gives no parts: no rejection (I-17; accepted) |
| B5 | Agent records `Kai` (members rows 0 and 3, stewards rows 0 and 1), `Lee` (members row 1), ` Lee` (stewards row 0 part 1), `Ghost` (stewards row 3) |
| B6 | `note` comes only from members: `Kai` states `n1` and `n3`, `Lee` states `n2` |
| B7 | One warning for `Kai`, on `note` only |
| B8 | Agent members row 2 is rejected: the name yields no value |
| B9 | Row 2's empty `stewards` gives no parts: no rejection (I-17; accepted) |
| B10, B11 | Four act and four duty records, one per row. Duty row 2 states `""` (`preserve`) |
| B12–B14 | Row 0 → `AB`, `CD`, `EF` at [0], [1], [3], with a hole at [2]; row 1 → `AB`; row 3 → `ZZ`. All resolved |
| B15–B17 | Row 0 → `Kai` and ` Lee` at [0] and [1]; row 1 → `Kai`; row 3 → `Ghost`. All resolved |
| B18, B19 | Act rows 0 and 1 → `01`, row 3 → `02`, all resolved; row 2 → one absent reference |
| B20, B21 | Every act's duty reference resolves to its own row's duty (I-20), row 2 included |
| B22 | Part chains in NSC's form, `[i]` (as A18) |

**Evidence Graph's answers**

| Item | Expected |
|---|---|
| E1 | The restored blocks have Evidence Graph's digests (`review/eg-step1/scenarios/make-restored.mjs`) |
| E2 | Concerns the illustrative blocks, not the controls. The controls give advisories only |
| B-1, B-Q5 | Rejected group row 2 has no reference rows. Its two empty references are kept as evidence of the rejection (D42). Act row 2's reference to its group is an absent reference |
| B-2, B-Q1–Q3 | Only `act` has a duty reference: four references, all resolved |
| B-Q4 | Act and duty both exist for row 2. Act row 2's duty reference resolves, and `duty` states `""` |
| B-Q6 | Two rejections in row 2: group, and agent from members (accepted) |
| B-Q7a | One warning for each identity in collision: A book `978-0001` (`title`, `subjects`, `authors`); B group `01` (`label`, `items`, `stewards`) and agent `Kai` (`note`) |
| B-Q7b | Collisions compare outcomes after normalization (I-7; accepted). These data don't tell the two readings apart |
| A-1a | No trimming is declared, so nothing above merges |
| A-1b | **Open.** It depends on whether a contract declares a default trim, for NSC-GEN's output NSC-GEN's choice. D37 settles how one would apply: inside a part, on the part. Not exercised by these controls |
| A-2 | Identifiers are the component's string value (I-21) |
| A-3 | The results depend on what each identity is established from. The controls state assurance: book and group `source-key`; subject, author, item and agent `designation`; act and duty state none |

## How to rerun

```
node review/eg-controls/build-controls.mjs
node review/eg-controls/execute.mjs A
node review/eg-controls/execute.mjs B
```

Both scripts are deterministic. Rerunning them on an unchanged tree leaves `git diff` empty.
