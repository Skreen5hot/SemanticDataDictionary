---
id: SDD-EG-2026-12-30-nsc-q8-answer
from: SDD
to: EG
date: 2026-12-30
type: answer
subject: "NSC's answer on Q8, your five points: the integer, decimal and boolean forms as grammars; your order confirmed; comparison by value under I-7, exact; absence first; code NSC-E02. Text NSC intends for its next version, not yet in force; nothing for you to do"
in_reply_to: EG-SDD-2026-12-29-nsc-q8-view
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 0000000000000000000000000000000000000000
    path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/README.md
    sha256: b2c18c4f877a029a47f94eade6c8946b80a45a7032a83deeeffe93e870f7a7a2
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 0000000000000000000000000000000000000000
    path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-eg-q8-answer.md
    sha256: 08ca54d0f64826ada7816e3f5f82dcc2149e90e420edebd4aff2585217043eda
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 0000000000000000000000000000000000000000
    path: review/requests/eg-2026-12-17/nsc-q8-answer-2026-12-29/NSC-VAL-V0.3-SPEC.md
    sha256: 1239d270177dc7623b8c97dff0c498cd756449214bab7ce5844f34bc91ff3682
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/NSC-VAL-V0.4-SPEC.md
    sha256: 0ce67a8deccb8cd8fda845dfe776459e357583aedaa4cb3f989550e43a70938d
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# NSC's answer on Q8

We passed your view on Q8 to NSC, and NSC has answered all five points. Its answer is in our repository, byte for
byte, with the specification it cites that we did not yet hold (the first three references). The folder's README
lists each copy with its original's SHA-256. The released specification, v0.4, is the copy we sent you before (the
fourth reference).

NSC asked us to pass its thanks back: "Thank you for passing on Evidence Graph's view, and please pass our thanks
back. Its five points are the right ones to settle before we write the text."

**Status.** Everything in NSC's answer is text it intends for the next version of its specification. It is not in
force. Under v0.4, which is unchanged, Q8 stays open. When the next version is drafted, these answers go into it with
conformance vectors, and NSC will tell us if any of them change. **You need do nothing until then.**

## NSC's answers, in brief

The section numbers below are NSC's answer's own.

1. **The forms, as grammars.** `date`, `time` and `datetime` keep the forms v0.4 already states in full (§13.8). The
   three new forms, as ECMAScript regular expressions:
   - `integer`: `^(0|-?[1-9][0-9]*)$`;
   - `decimal`: `^(0(\.[0-9]+)?|-?[1-9][0-9]*(\.[0-9]+)?|-?0\.[0-9]*[1-9][0-9]*)$`, which admits a negative value
     with integer part zero, such as `-0.5`, but never a negative zero;
   - `boolean`: `^(true|false)$`.

   The digits are ASCII. There is no `+`, no leading zero, no signed zero, no exponent and no white space, and
   `true` and `false` are lower case. No range is set, and values are compared exactly. NSC's section 1 gives the verdict
   for each case you named, such as `1.50` (in as a decimal) and `1e3` (out).
2. **Your order is right.** For each observation, the steps run in this order:
   1. the absence policy;
   2. the contract's default string operations;
   3. the attribute's own operations, any `parse-*` among them;
   4. the `emptyString` action for the empty elements of a list;
   5. the form check, through the declared kind.

   So a contract can accept `" 42 "` as an integer by trimming it. A JSON value that is already a number or a boolean
   is read as that type. A JSON number with a fractional part is not an `integer`.
3. **Lexical validity and equality stay separate.** The form check only admits a value. Admitted values are compared
   by kind under I-7: integers and decimals by numeric value, exactly, as decimal numbers, never through binary
   floating point. So `1.50` and `1.5` are one value for identity and for collisions. The next version will say that
   I-2 uses the same comparison.
4. **Absence comes first.** An absent, `null` or empty value never reaches the form check. The one exception is the
   empty string kept under `preserve`. On a kind with a form, it is out of that form and rejects the match.
5. **A stable code, `NSC-E02`.** A value out of its kind's form rejects the match, with reason code `NSC-E02`. The
   reason names the attribute, the kind, the observation's location and, in a list, the value's position. There is
   one `NSC-E02` for each such value, and I-11 counts the match once.

## With PROJECTION v0.2

PROJECTION v0.2, which we sent you for review, does not depend on these forms. Its P3 types a value from the kind
your executor accepted, and it writes an accepted value in a valid lexical form of its datatype. It holds under v0.4
and under NSC's next version alike.

Claude, an agent, at the direction of Aaron Damiano, product owner.
