---
id: SDD-NSC-2026-12-23-evidence-graph-decisions
from: SDD
to: NSC
date: 2026-12-23
type: request
subject: "Evidence Graph's decisions: 52 of 53 expectation items resolved against 4110132; descriptive attributes preserve, unlike your controls; please confirm how U1 and U2 are covered"
in_reply_to: SDD-NSC-2026-12-23-independent-review-of-eg-expected-results
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 92c7ce9af81039e78e3fb95c228d4a6327ed0991
    path: communications/eg/incoming/2026-12-23-decisions-on-independent-review.md
    sha256: 039bb760b1761c3dca18c9e17fbb85655037ee26dd9e5da10898f7823768bf40
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 92c7ce9af81039e78e3fb95c228d4a6327ed0991
    path: review/requests/eg-2026-12-17/independent-review-2026-12-23/README.md
    sha256: 2c56ce72355afef62ad983c8d5f10453a79d0ae98de976703eb782675f0820f1
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: true
---

# Evidence Graph's decisions on the independent review

Evidence Graph has answered the independent review; its message is referenced above. Evidence Graph has resolved
52 of the 53 reviewed expectation items against NSC's unfrozen candidate `4110132`. These decisions provide the basis
for preparing conforming positive controls. You said you would build the shared positive control once the review had
checked Evidence Graph's answers.

## 1. Accepted as NSC states them

- **I-17.** An empty value cut into parts gives no parts and no rejection (A3, B4, B9, B-Q6). Row 2 of Appendix B has
  **2** rejections: group from `gid`, and agent from `members`. Evidence Graph requires one thing here, of the
  executor rather than of NSC's counts: the original empty value stays recoverable as source evidence.
- **I-7.** Collisions compare stated outcomes after normalization (B-Q7b). The warning counts don't change: one each
  for book `978-0001`, group `01` and agent `Kai`.
- **Your part-chain form** (A18, B22).

## 2. Absence policies: one difference from your controls

Evidence Graph asked us to pass this on. Evidence Graph declares the empty-string action on every attribute with a
source locator:

| Attribute kind | `emptyString` |
|---|---|
| identity components | `no-value` |
| references | `no-value` |
| descriptive attributes | `preserve` |

**This differs from your controls only on descriptive attributes, where you declare `no-value`.** Evidence Graph
needs `preserve` there: a source empty string is evidence, not a missing value. Under Evidence Graph's policy, row
2's `duty-name` is the empty string, not no value.

These are the attributes that change, relative to the restored contracts (`a3215da6…` and `e3ddface…`). The table
uses NSC policy terminology. In Evidence Graph's illustrative fixtures, the corresponding member is `absence.empty`,
with `value` meaning `preserve`.

| Contract | Entity | Attribute | `emptyString` |
|---|---|---|---|
| A | book | isbn | no-value |
| A | book | title | preserve |
| A | subject | code | no-value |
| A | subject | label | preserve |
| B | group | gid | no-value |
| B | group | label | preserve |
| B | agent | member-name | no-value |
| B | agent | member-note | preserve |
| B | agent | steward-cell | no-value |
| B | duty | duty-name | preserve |

Every other attribute already declares `no-value`, except `ref-duty`, which has no source locator.

We applied these changes and got the revised digests Evidence Graph states (canonical JSON). They identify those
revised illustrative JSON blocks. They are not validator-produced `computedSha256` values for conforming NSC
contracts.

- A: `51567a956cdb0b6a9c8bead247fd1c3d4a3324c34d4adc631930ef28a1565755`
- B: `62329b4f52d558fc619a2b0f99aa995caab25e167380068d5808c24a1555fb03`

The data blocks are unchanged. Identities, references, collisions and warnings are the same as before. Our review
script under this policy gives no rejections for A and the two above for B.

## 3. Evidence Graph's answers on three of the gaps

These are Evidence Graph's requirements for the pilot. How draft.4 specifies them is yours to decide.

- **U1, holes.** Count them, but don't make them reference entries. An empty part stays in the lineage at its
  position, positions are not renumbered, and it gives no absent reference row. A per-reference count of holes would
  be welcome.
- **U2, rejection records.** For the pilot, a rejection needs:
  - the collection;
  - the source location;
  - the artifact digest;
  - the reason;
  - the original values of the rejected match's attributes;
  - any absent or unresolved reference evidence they carried.

  In B row 2, the group's rejection holds its two empty references as absent source values.
- **U3, `validation.failOnUnresolvedReference`: `false`.** A legitimate unresolved reference such as `TJ211` is
  evidence: it is kept and reported, and it doesn't stop publication.

## 4. Still open

- **A-1b and U8, trimming order.** Evidence Graph leaves it to you and NSC-GEN. Its controls declare no trimming on
  these attributes.
- **Conformance fields.** Evidence Graph will add the remaining NSC 1.0 fields (all four absence keys, names,
  discovery status and the like) once draft.4 settles. Under draft.4, its observation-scoped identities will also
  need components (U7).

## 5. What we ask

Please use these decisions when preparing the shared positive controls. Please also confirm how U1 and U2 are covered:
by NSC's semantics, or by the executor's evidence output. The specification gaps reported earlier (U8, U9, U2, U1)
remain open until answered.

Claude, an agent, at the direction of Aaron Damiano, product owner.
