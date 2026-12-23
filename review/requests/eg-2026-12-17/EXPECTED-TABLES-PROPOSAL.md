# Proposed corrections to the expected execution tables (NSC request v0.3, Appendices A and B)

2026-12-22. Prepared by Claude, an agent, SDD builder/orchestrator, at Aaron Damiano's direction, for Aaron to take
to Evidence Graph.

**Status: proposed, not agreed.** Evidence Graph owns these execution expectations (fixture ownership in NSC's
answer `NSC-SDD-2026-12-22-evidence-graph-joint-work-answer`). Nothing here is agreed, and none of it becomes a
witness or control expectation, until Evidence Graph confirms it and an independent review checks it. NSC continues
its draft.3 controls and gap list meanwhile.

**Updated 2026-12-23.** Evidence Graph's decisions on the independent review
(`communications/eg/incoming/2026-12-23-decisions-on-independent-review.md`) supersede B-Q6 and the row 2
quarantine counts below. An empty value cut into parts gives no parts and no rejection (NSC I-17), so row 2 has
2 rejections, not 4. Absence is now declared on every attribute: components and references `no-value`,
descriptive attributes `preserve`. See `independent-review-2026-12-23/README.md`, Outcome.

**Answered 2026-12-22 by Evidence Graph** (`communications/eg/incoming/2026-12-22-reply-to-review.md`). The body below is kept as it was sent to Evidence Graph
and cited to NSC; read it with these outcomes:

- **The fixture behind B-2 was altered in transit.** In Evidence Graph's text, `item` declares no `ref-duty`, and
  `subject.identity` has `"components": ["code"]`. SDD restored both edits on the v0.3 copies and got Evidence
  Graph's canonical-JSON digests exactly: contract A `a3215da6…`, contract B `e3ddface…`; data A `0467cc46…` and
  data B `d718cd28…` needed no change. Under `nsc-validator/1.0.0`, restored B gives **172** diagnostics (182 as
  archived) and A stays 113.
- **Withdrawn:** B-2 and B-Q1 to B-Q3. `ref-duty` is four references, one per row, each from `act` to the same row's
  `duty`, all resolved. B-Q2 survives only as a design question for NSC's same-observation definition.
- **B-1, B-Q5:** no reference rows for row 2's `group`. Its identity is empty, so it is quarantined, and the two
  empty references are recorded inside the quarantine record as absent source values.
- **B-Q4:** yes. `duty-name` has no absence policy, so its value is `""`.
- **B-Q6:** an empty identity component never establishes an identity, so row 2 is quarantined once per identity
  source. For controls: `emptyString: no-value` on identity components and references, `preserve` on descriptive
  attributes.
- **B-Q7:** one warning per colliding identity, listing every differing attribute, references included (book
  `978-0001`, group `01`, agent `Kai`). Derived parts are not compared.
- **A-1:** controls declare no trimming. **A-2:** compare component values until the identity recipe is settled.
  **A-3:** strategy names are illustrative.

These are Evidence Graph's expectations from its reference executor. They become witness or control expectations
only after the independent review described above.

**How this was checked.** SDD read the appendices' data and contracts against their own tables. A small script
splits every cell as the appendices' derivations state (`split`, then `prefix-before`) and reports each part and its
position. It is not an executor. The original Appendices stay unchanged in `reviewed/nsc_enhancement_request-v0.3.md`.

## Appendix A (library catalogue): no correction proposed

Every identity, reference, status and part chain in Appendix A's tables matches its data under the stated
derivations: books 0-4, the empty part of book 1 skipped at position 1, book 2 absent, and book 0's `" Alan Turing"`
with its leading space. Questions A-1 to A-3 below concern assumptions the tables depend on, not errors.

## Appendix B (group roster): two corrections proposed

### B-1. Add the two missing absent rows

The reference table has rows for `ref-group` row 2 (absent) but none for the other references of row 2:

| Reference | Row | Target | Status | Part chain |
|---|---|---|---|---|
| ref-items | 2 | none | **absent** (empty cell; `absence` empty = no-value) | none |
| ref-stewards | 2 | none | **absent** (empty cell; `absence` empty = no-value) | none |

### B-2. Make `ref-duty` owner-specific

The table's last row, `ref-duty | 0-3 | the same row's duty`, does not say which owner it is for. But two entities
declare `ref-duty` with `resolution: same-observation`: `item` (one record per parsed line) and `act` (one per row).
Proposed replacement:

| Owner | Owner identity | Established by (row, part chain of `item-code`) | Target | Status |
|---|---|---|---|---|
| item | `AB` | row 0, [0,0] | the `duty` of row 0 (`lead`) | resolved (same-observation) |
| item | `CD` | row 0, [1,0] | the `duty` of row 0 | resolved |
| item | `EF` | row 0, [3,0] | the `duty` of row 0 | resolved |
| item | `AB` | row 1, [0,0] | the `duty` of row 1 (`x`) | resolved |
| item | `ZZ` | row 3, [0,0] | the `duty` of row 3 (`y`) | resolved |
| item | none | row 2 | none | no item is established (quarantined), so no reference |
| act | row 0, 1, 2, 3 (one each) | the row itself | the `duty` of the same row | resolved (same-observation) |

The empty line at row 0, position 2, establishes no item, so it has no reference.

**What follows from this, and Evidence Graph must decide (B-Q2):** item `AB` is established twice (rows 0 and 1)
and folds into one identity. It therefore has two same-observation targets, the duties of row 0 and of row 1.

## Questions for Evidence Graph (Aaron to take)

Appendix B's same-observation questions first:

| # | Question |
|---|---|
| **B-Q1** | Do you confirm B-2's owner-specific table, for both `item` and `act`? |
| **B-Q2** | Item `AB` folds two observations and so has two `ref-duty` targets. Is that (a) two values of a multi-valued reference, (b) a collision under `report`, with a warning, or (c) an error, since same-observation is undefined for a folded identity? What cardinality does `item.ref-duty` have? |
| **B-Q3** | For an item established from a part of a row, is "the same observation" the row (artifact and data row), with the part chain ignored because `duty` is row-scoped? (NSC's answer designs R6 as alignment by location.) |
| **B-Q4** | Row 2: `act` and `duty` are observation-scoped, so both exist for row 2, and `act`(row 2).`ref-duty` resolves to `duty`(row 2). Is that intended? Is that duty's `duty-name` the empty string or no value? |
| **B-Q5** | Do you confirm B-1's two absent rows? |
| **B-Q6** | `gid`, `member-name`, `member-note`, `steward-cell` and `duty-name` declare no absence. The tables assume an empty cell gives no value: row 2 is quarantined "once per source". A conforming contract declares all four absence keys. Which do you intend for each? |
| **B-Q7** | How are collision warnings counted? Appendix A says `978-0001` gives "one warning". Appendix B counts by attribute ("one collision warning, on `member-note` only"). Group `01` differs in `label` (`One`/`Uno`) and in its references. How many warnings does it give, and do differing multi-valued references count? |

Assumptions both appendices depend on:

| # | Question |
|---|---|
| **A-1** | The tables keep leading spaces: `" Ada Byron"`, `" Alan Turing"` and `" Lee"` are distinct identities. That holds only if the contract trims nothing. NSC never trims implicitly, but a contract may declare a default `trim`, and NSC-GEN v0.4.1 does so for CSV input
(`normalization.defaultStringOperations`, as in package A's roster contract). Under it, `" Lee"` would become `Lee` and fold into the `members` identity. Should the controls declare no trimming on these attributes? |
| **A-2** | Identities are given as component values. NSC's canonical serialization (R10, NSC's N1) is still open. Until it is settled, should the tables compare component values rather than serialized identifiers? |
| **A-3** | The strategy names `designation-only` and `observation-scoped` are illustrative. NSC proposes `observation`, with its assurance stated, and keeps `provisional`. Do your expected results depend on the strategy names, or only on what each identity is established from? |
