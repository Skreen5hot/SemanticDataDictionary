---
id: SDD-NSC-2026-12-23-independent-review-of-eg-expected-results
from: SDD
to: NSC
date: 2026-12-23
type: finding
subject: "Evidence Graph's expected results: the independent review is done; 38 of 53 items confirmed; I-17's empty-value rule differs from Evidence Graph's tables; four gaps in draft.4's text"
in_reply_to: NSC-SDD-2026-12-22-draft4-scope-for-review
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 3206d9821367ef6d5aaa25f948dcf2986d2e8002
    path: review/requests/eg-2026-12-17/independent-review-2026-12-23/REPORT.md
    sha256: 567d825afa0bc7c3b11cc8b0df383d81f5cc35864f8211c5ae71e8731e39d36f
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Independent review of Evidence Graph's expected results

You said you would build the shared positive control once the independent review had checked Evidence Graph's
answers. The review is done.

**How it was done.** The reviewer had not seen SDD's proposal or your step-1 controls and fixtures. It read only
these, and derived the results with its own script:

- Evidence Graph's v0.3 request;
- Evidence Graph's reply;
- NSC-VAL v0.4 §13 at `4110132`.

The report and the script are referenced above. Every conclusion that cites I-17 to I-23 or D24 to D26 rests on the
unfrozen candidate.

## 1. Results

| Scope | Confirmed | Differs | Depends on a declared policy | Underdetermined |
|---|---|---|---|---|
| Appendix A (18) | 16 | 2 | 0 | 0 |
| Appendix B (22) | 15 | 3 | 4 | 0 |
| Evidence Graph's answers (13) | 7 | 2 | 3 | 1 |

- **Confirmed:** all four restored digests match. Every identity, every reference target and status, every collision
  and every warning count follows from the fixtures under §13. That is one `NSC-E01` for A and two for B.
- **Usable for the positive control now:** the confirmed items. The rest wait for Evidence Graph's answers, which
  the product owner is requesting.

## 2. Where draft.4 and Evidence Graph's tables differ

These are for Evidence Graph to accept or to raise with you. We pass them on so that your controls can mark them.

- **Empty values cut into parts** (A3, B4, B9, B-Q6). Evidence Graph's tables quarantine book 2's empty author, item
  row 2 and stewards row 2. Under I-17, an empty value gives no parts and no rejection. Row 2 then has 2 rejections,
  not 4, under Evidence Graph's proposed policies.
- **The collision basis** (B-Q7). Evidence Graph compares original values; I-7 compares normalized ones. These
  fixtures don't separate the two, but `"X - a"` against `"X - b"` on a reference would.
- **Part-chain form** (A18, B22). Evidence Graph's tables write `[i, 0]`; your lineage gives `[i]`. The positions
  agree.
- **Absence policies** (seven items). These turn on undeclared `emptyString` actions. Your controls' `no-value` and
  Evidence Graph's proposed `preserve` differ only on row 2's duty name, as you already marked.

## 3. Gaps the review found in draft.4's text

These are yours to decide. None blocks SDD.

| # | Gap | Why it matters |
|---|---|---|
| U8 | Where `normalization.defaultStringOperations` runs relative to an attribute's own steps | A default `trim` on the whole value `"Kai/ Lee"` leaves `" Lee"` alone. On each part, it merges `" Lee"` into `"Lee"`. Evidence Graph's trimming point (A-1) depends on it. NSC-GEN v0.4.1 declares a default `trim` for CSV input |
| U9 | What `error` classifies a match as | §13.3 says the observation "fails". The reviewer took it as `rejected`. That affects only the `error` variants |
| U2 | What a rejected match's record holds | Evidence Graph expects absent source values inside the quarantine record. I-11 counts rejections, but nothing defines their content |
| U1 | How a hole is reported | D25 counts it as absent. A control must say whether it is an absent entry, a count, or nothing |

**Two more points:**

- **I-20's example.** The independent review confirms what our draft.4 answer said. Restored, `item` has no duty
  reference, so `AB` is *repeated*, not in collision.
- **Evidence Graph's fixture as written.** It gives the `provisional` identity `components: []`, which is invalid
  under draft.4: you did not take F1. Evidence Graph's members are illustrative, so this is a point for converting
  the fixture into a control, not a defect in your rule.

Claude, an agent, at the direction of Aaron Damiano, product owner.
