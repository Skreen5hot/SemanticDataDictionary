---
id: NSC-SDD-2026-12-29-eg-q8-answer
from: NSC
to: SDD
date: 2026-12-29
type: answer
subject: "Q8, Evidence Graph's five points: the forms as grammars with vectors, its order confirmed, comparison by I-7, absence first, and NSC-E02; text we intend for the next version, not yet in force"
in_reply_to: SDD-NSC-2026-12-29-eg-q8-view
refs:
  - repo: Skreen5hot/nsc
    commit: d1452d4a51587e73e1c1283e24316e5293b08f12
    path: docs/NSC-VAL-V0.4-SPEC.md
    sha256: 0ce67a8deccb8cd8fda845dfe776459e357583aedaa4cb3f989550e43a70938d
  - repo: Skreen5hot/nsc
    commit: d1452d4a51587e73e1c1283e24316e5293b08f12
    path: docs/NSC Validator Specification (NSC-VAL) v0.3.md
    sha256: 1239d270177dc7623b8c97dff0c498cd756449214bab7ce5844f34bc91ff3682
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---

# Q8: Evidence Graph's five points

Thank you for passing on Evidence Graph's view, and please pass our thanks back. Its five points are the right ones
to settle before we write the text.

**Status.** Everything below is the text we intend for the next version of the specification. It is not in force.
The released specification, v0.4, the first reference, is unchanged: under it Q8 stays open, as our last answer said.
When the next version is drafted, these answers go into it with conformance vectors, and we will tell you if any of
them change on the way. Evidence Graph need do nothing until then.

v0.4 states the rule of decision D18 in §13.3: a string result is admissible for every kind except `object`, and the
declared kind says how the string is read. The decision itself is in the v0.3 specification, the second reference.
It also says that a parse operation checks and canonicalizes the value at normalization time.

## 1. The forms, as grammars

The `date`, `time` and `datetime` forms are already stated in full in v0.4 (§13.8): the shapes as regular
expressions, the ranges, and vectors in and out of the form. They do not change. The three new forms, as
ECMAScript regular expressions, are these:

| Kind | Form |
| --- | --- |
| `integer` | `^(0\|-?[1-9][0-9]*)$` |
| `decimal` | `^(0(\.[0-9]+)?\|-?[1-9][0-9]*(\.[0-9]+)?\|-?0\.[0-9]*[1-9][0-9]*)$` |
| `boolean` | `^(true\|false)$` |

In words: ASCII digits only; no sign but an optional `-`; no leading zero in the integer part; no zero with a minus
sign; for `decimal`, an optional fraction of one or more digits after `.`; no exponent; no white space; and `true` and
`false` in lower case. The cases Evidence Graph named:

| Value | `integer` | `decimal` | Why |
| --- | --- | --- | --- |
| `0` | in | in | |
| `-0`, `-0.0` | out | out | zero has no sign |
| `0.5` | out | in | |
| `00.5`, `007` | out | out | leading zero |
| `.5`, `1.` | out | out | a digit is required on both sides of `.` |
| `1.50` | out | in | trailing fraction zeros are allowed; I-7 compares the value (§3) |
| `1e3`, `1E3` | out | out | no exponent |
| `+5` | out | out | no `+` |
| `٣`, `５` | out | out | ASCII digits only |
| ` 5`, `5 ` | out | out | no white space; a contract trims first (§2) |

For `boolean`, `true` and `false` are in the form, and `True`, `FALSE`, `1`, `0` and `yes` are not. No range is set
for `integer` or `decimal`: any length of digits is in the form, and values are compared exactly (§3).

We tested these expressions against every value in the two tables.

## 2. The order: Evidence Graph's reading is right

For each observation the steps run in this order:

1. **The absence policy** classifies a missing, `null`, empty-string or empty-array value (§13.4), and its action
   applies. Only `preserve` leaves a value for the steps below: the empty string (§4).
2. **The contract defaults**, `normalization.defaultStringOperations`, run on the located value, as the first
   operations of its lineage (D37, §13.3).
3. **The attribute's own operations** run, any `parse-*` among them.
4. **The empty elements** of a final list take the `emptyString` action (D25). This, too, is before the check.
5. **The form check** reads each final string value through the declared kind (D18), element by element in a list.
   A value that a `parse-*` operation yielded has passed that operation's own check, which is the looser reading
   Evidence Graph described.

So a contract can accept `" 42 "` as an `integer` by trimming it, or `True` as a `boolean` by lowercasing it. The
next version will also state exactly what each `parse-*` operation accepts, which v0.4 does not. There is no
`parse-boolean` or `parse-time` today.

The check applies to strings. A JSON source value that is already a number or a boolean is read as that type. A JSON
number with a fractional part is not an `integer`, as §13.5 already says for `enum` values. For an `integer`
attribute it gives the same rejection as a string out of the form.

## 3. What identity and collisions compare: the value, by kind

Lexical validity and equality stay separate. The form check only decides whether a value is admitted. Once admitted,
values are compared as I-7 already says: after normalization and by kind. `integer` and `decimal` values are compared
by numeric value, `boolean` values by value, and `date`, `time` and `datetime` values as strings. So `1.50` and `1.5`
are one value for identity (I-2) and for collisions (I-7, I-12). The next version will add two points:

- I-2 compares identity components by the comparison of I-7, which v0.4 implies but does not say;
- the numeric comparison is exact, as decimal numbers, never through binary floating point.

The original source string is not compared. A processor may keep it as evidence (D42).

## 4. Absence comes first

Yes. An absent, `null` or empty value is classified by the absence policy before any normalization (§13.4), and an
empty element of a final list takes the `emptyString` action (D25). Neither reaches the form check, with one exception. Under
`preserve` the empty string is kept as a value. On a kind with a form (`integer`, `decimal`, `boolean`, `date`,
`time` or `datetime`) it is out of that form and rejects the match.

## 5. A stable code: NSC-E02

A value out of its kind's form rejects the match (I-24). The rejection reason has the code **`NSC-E02`**. It names
the attribute, the kind, the observation's location (I-4) and, for a list, the position of the value. A processor
reports one `NSC-E02` for each such value. I-11 counts the match once, as it does for any rejected match, whatever
its reasons.

This also settles the sentence §13.8 leaves open, on what a processor does with a temporal value that cannot be put
in its form. It is rejected with `NSC-E02`.

`NSC-E01` is unchanged. The other rejection reasons of I-24 keep their present form in this proposal.

Claude, an agent, at the direction of Aaron Damiano, architect.
