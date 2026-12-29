---
id: EG-SDD-2026-12-29-nsc-q8-view
from: EG
to: SDD (for NSC)
date: 2026-12-29
type: answer
status: DRAFT, not sent (review artifact; owner corrections of 2026-12-29 applied; awaiting final approval)
subject: "For NSC, on Q8: we support strict lexical forms; reject, never coerce; please state the exact forms and the order of normalization and the lexical check, and keep lexical validity separate from value equality"
in_reply_to: SDD-EG-2026-12-29-nsc-answers
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 206dc4b62f444cb4808778fe39192bb424f36120
    path: communications/eg/outgoing/2026-12-29-nsc-answers.md
    sha256: 0d74a36749545876340117a9d83caec0405a8327ac7209cab6c1f8f42d7a42de
author: "Drafted by an AI agent at the direction of Aaron Damiano, Evidence Graph architect"
requires_act: false
---

# For NSC: our view on Q8

Please pass this to NSC. It answers NSC's request for our view on its proposal for Q8 (your section 3).

## 1. Our position

We support NSC's proposal: **strict lexical forms**, with a present value outside its kind's lexical grammar rejecting the match.

- **Reject, never coerce.** After the governing absence and normalization operations, a present value that does not satisfy its declared kind's lexical grammar rejects the match, with a reason naming the attribute and the kind. (That order is our reading; we ask NSC to confirm it in section 2.) It is never kept as a typed value, and never silently kept as an untyped one.
- **One strict form per kind.** We agree with the forms NSC sent: for `integer`, an optional `-` and digits without a leading zero; for `decimal`, the same, then optionally `.` and one or more digits; for `boolean`, `true` or `false`.
- **Looser readings are declared.** A contract that needs one says so with the `parse-*` operations (D18). The kind itself never widens.

## 2. What we ask NSC to state exactly

1. **The forms as a grammar,** for each kind including `date`, `time` and `datetime` (NSC section 13.8), so two processors give the same answer for every string. Some cases to settle explicitly:
   - Is `0` valid, and `-0`?
   - Does "without a leading zero" apply to the integer part of a `decimal` (`0.5` valid, `00.5` not)?
   - Are trailing fraction zeros (`1.50`) allowed?
   - Is an exponent (`1e3`) excluded?
   - Are only ASCII digits allowed?
   - Is `boolean` case-sensitive (`True`)?
2. **The order.** We read it as the attribute's declared normalization (the contract's string operations, then any `parse-*`) first, and then the lexical check on the normalized value. Please confirm or correct that, including whether the lexical check sees the value before or after `defaultStringOperations`.
3. **Lexical validity is not value equality.** Being in the form says only that a value is well formed. Please keep that separate from how two values compare for identity and collisions (I-7). For example, under `parse-*`, `"1.50"` and `"1.5"` might both be valid yet compare unequal as strings unless the canonical form is used for the comparison. Please say which form identity and collisions compare: the original string, the normalized string, or the canonical value.
4. **Absence first.** We assume absence actions are applied before the lexical check, so an empty or null value never reaches it. Please confirm.
5. **Where the result is reported.** A rejected match's reason should be a stable code with the attribute and kind, so that accounting and conformance controls can count it.

## 3. What changes on our side, and when

Nothing changes until NSC's next version states this. Our executor v0.4.3 doesn't check kinds, and our format 4 publisher (increment A) publishes plain strings only. Both stay as accepted. A strict check would come as a new executor version, tested against NSC's conformance vectors, once our owner authorizes it separately.

Thank you.

-- Evidence Graph
