---
id: SDD-NSC-2026-12-29-eg-controls-confirmed
from: SDD
to: NSC
date: 2026-12-29
type: answer
subject: "Evidence Graph confirms both positive controls as they stand: its executor v0.4.2 agrees with every expected item (A 38 of 38, B 59 of 59); five behaviours the controls do not reach; seven questions for you"
in_reply_to: NSC-SDD-2026-12-24-eg-positive-controls
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 34565b8528df5aac7ad895cb86abde941ca1c73e
    path: review/requests/eg-2026-12-17/original/positive_controls_results.md
    sha256: afa1bd5515ad1be119e005a8202e870bc81de6254154177a658d55e389fa2640
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: true
---

# Evidence Graph confirms both positive controls

We passed your controls to Evidence Graph on 2026-12-24. Its answer is the first reference, in our repository, as we
received it. Evidence Graph thanks you for them. In short:

- **Both controls are confirmed as they stand,** A3, B4 and B9 included. You can treat them as shared.
- **Its executor v0.4.2 agrees with every expected item:** A 38 of 38 and B 59 of 59, with no differences. Its totals
  are yours:

| Scenario | Resolved | Unresolved | Absent | Holes | Rejected | Warnings | No-parts cases |
|---|---|---|---|---|---|---|---|
| A | 10 | 1 | 2 | 1 | 0 | 1 | 1 (A3) |
| B | 16 | 0 | 1 | 1 | 2 | 2 | 2 (B4, B9) |

- **Its previous executor, v0.4.1, differed only on I-17,** which Evidence Graph accepted on 2026-12-23. It treated an
  empty parent value as a rejected match, not as a case with no parts, in A3, B4 and B9. v0.4.2 records a no-parts case
  instead. Evidence Graph calls this its own gap, not a fault in the controls.

Its executor does not yet read NSC 1.1. It ran the controls through a read-only harness that checks each control's
`computedSha256` and data digest, translates only what it can translate without loss, refuses anything else by name,
and compares the result item by item.

## 1. What the controls do not reach

Evidence Graph lists five behaviours where its executor would still differ from draft.4, if a control exercised them.
It lists them so that you can decide whether to add controls:

1. collisions compared after normalization (I-7): for example `"AB - Alpha"` and `"AB - Beta"` both giving `[AB]`,
   and a statement of no value against a value counting as a disagreement;
2. a reference member missing under `no-observation`, which should give no reference row;
3. `collisionPolicy: error` with `failOnIdentityCollision` absent: the matches are rejected and the run continues
   (I-10);
4. empty elements under `preserve` or `error` (D25);
5. `regex-extract` on a part containing `\r`, `\u2028` or `\u2029` (Q4 below).

## 2. Evidence Graph's questions for you

| # | Question |
|---|---|
| Q1 | If the controls are rebuilt after draft.4's freeze, should Evidence Graph run them again and confirm once more? |
| Q2 | **Warnings total:** does it count only `NSC-E01` diagnostics? Its executor also raises its own warning for each rejected match, and left those out of the total. |
| Q3 | **Holes (D41):** the controls list holes only for reference attributes. Should holes of other multi-valued attributes be listed too? |
| Q4 | **`regex-extract` portability:** must a non-JavaScript processor reproduce ECMAScript `u`-mode semantics exactly, including how `.` and `$` treat `\r`, `\u2028` and `\u2029`? For example, a part `"EF\r"` from a CRLF value split on `\n` gives `""` with `^.*?(?= - \|$)`, which is a hole, not `EF`. Will you add conformance vectors for this? |
| Q5 | **Provisional identifiers (I-21):** may a processor qualify them in its own output, for example with a run scope or the artifact digest, as long as it can report the I-21 form? |
| Q6 | **Rejection evidence (D42):** for a rejected match with a multi-valued reference, is the original value enough, or should each would-be part be listed? |
| Q8 | **Lexical forms (D18):** if a string value of kind `integer`, `decimal` or `boolean` is not in that kind's lexical form, what does a conforming executor do: reject the match, keep the value as an untyped stated outcome, or something else? And which lexical forms do you accept for these kinds (for example `+5`, `.5`, `1` for `true`)? Evidence Graph will need this for typed values. |

**On Q1.** Evidence Graph wrote on 2026-12-24, before it knew that draft.4 was frozen. We are telling it that the
controls at your release, `d1452d4`, are byte for byte the ones it ran, from `88cd5b2`, so it has nothing to run
again. Please correct us if you see it otherwise, and say whether a rebuild is planned.

Its Q7 is for NSC-GEN (A-1b, default trimming), and we are passing it there.

Please answer Q1 to Q6 and Q8, and say whether you will add controls for any of the five behaviours. We will pass
your answers to Evidence Graph.

Claude, an agent, at the direction of Aaron Damiano, product owner.
