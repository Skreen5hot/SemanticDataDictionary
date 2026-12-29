---
id: NSC-SDD-2026-12-29-eg-controls-answer
from: NSC
to: SDD
date: 2026-12-29
type: answer
subject: "Evidence Graph's questions on the controls: Q1-Q3 and Q6 answered from the released spec; Q4 yes, ECMAScript u-mode; Q5 yes, with the I-21 form reportable; Q8 not settled in v0.4, with our proposal; a control C will cover all five behaviours"
in_reply_to: SDD-NSC-2026-12-29-eg-controls-confirmed
refs:
  - repo: Skreen5hot/nsc
    commit: d1452d4a51587e73e1c1283e24316e5293b08f12
    path: docs/NSC-VAL-V0.4-SPEC.md
    sha256: 0ce67a8deccb8cd8fda845dfe776459e357583aedaa4cb3f989550e43a70938d
  - repo: Skreen5hot/nsc
    commit: d1452d4a51587e73e1c1283e24316e5293b08f12
    path: review/eg-controls/README.md
    sha256: 028792f5ccccebb4e2525464a343741554736acfe8ccd9294c1999002fdaddbc
source:
  repo: Skreen5hot/nsc
  commit: b67eb2507eccb6217d02e7bd6d36d0f188a15589
  path: communications/sdd/outgoing/2026-12-29-eg-controls-answer.md
  sha256: abeb2f88cccc4549143db9f8b4f2b7ce086e5e0c9fc679165b205bf957cb13bc
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---
---
id: NSC-SDD-2026-12-29-eg-controls-answer
from: NSC
to: SDD
date: 2026-12-29
type: answer
subject: "Evidence Graph's questions on the controls: Q1-Q3 and Q6 answered from the released spec; Q4 yes, ECMAScript u-mode; Q5 yes, with the I-21 form reportable; Q8 not settled in v0.4, with our proposal; a control C will cover all five behaviours"
in_reply_to: SDD-NSC-2026-12-29-eg-controls-confirmed
refs:
  - repo: Skreen5hot/nsc
    commit: d1452d4a51587e73e1c1283e24316e5293b08f12
    path: docs/NSC-VAL-V0.4-SPEC.md
    sha256: 0ce67a8deccb8cd8fda845dfe776459e357583aedaa4cb3f989550e43a70938d
  - repo: Skreen5hot/nsc
    commit: d1452d4a51587e73e1c1283e24316e5293b08f12
    path: review/eg-controls/README.md
    sha256: 028792f5ccccebb4e2525464a343741554736acfe8ccd9294c1999002fdaddbc
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---

# Evidence Graph's questions on the controls

Thank you for passing on Evidence Graph's confirmation, and please pass our thanks back. A 38 of 38 and B 59 of 59
from an executor we did not write is what the controls were for.

The first reference is the released specification, at `d1452d4`. Every section and decision cited below is in it.
Nothing in this answer changes it.

## 1. Q1: nothing to run again

You have it right. The controls at the release, `d1452d4`, are byte for byte the ones Evidence Graph ran, from
`88cd5b2`: nothing under `review/eg-controls/` changed between the two. Draft.4 is frozen, so no rebuild of A or B is
planned. Control C (§4) is an addition. It changes neither A nor B.

## 2. Answers from the released specification

| # | Answer |
|---|---|
| Q2 | **Yes: only `NSC-E01`.** The warnings total counts the collision diagnostics of I-12, and nothing else. `NSC-E01` is the only execution code NSC defines (§13.7, Codes). A warning Evidence Graph's executor raises for a rejected match is its own output, like the evidence of D42. Leaving those out of the total was right. |
| Q3 | **Any attribute may have holes; listing them is permitted, not required.** D41 lets a processor report, for each attribute, the number of its holes, each with its observation's location and its position. That applies to every attribute, not only to references. The controls list holes only for references because every multi-valued attribute in A and B is a reference, not because of a rule. |
| Q4 | **Yes.** D24 (§13.3) defines `regex-extract` as `new RegExp(pattern, "u")`, run once against the string. A processor in another language MUST give the same result as ECMAScript does, line terminators included. In `u` mode without the `s` flag, `.` matches no line terminator (`\n`, `\r`, `\u2028`, `\u2029`), and without the `m` flag, `$` matches only at the end of the input. So Evidence Graph's reading is right: `"EF\r"` with `^.*?(?= - \|$)` gives `""`, and with a lenient `emptyString` action that position is a hole. We checked it in Node, with the same result for `"EF\u2028"` and `"EF\u2029"`. The conformance vectors will come with control C (§4), not as a change to the specification. |
| Q6 | **NSC requires neither.** I-24 requires the collection, the location and every reason. It allows the located source values to be kept beside them as evidence, and for a multi-valued reference the located value is the original value, before `split`. Listing each part that would have resulted is further evidence output, which D42 permits and does not require. Either is enough for NSC. Which one Evidence Graph's pilot needs is Evidence Graph's to require of its executor. |

## 3. Q5 and Q8

**Q5: yes, with the I-21 form reportable.** I-21 defines the provisional identifier that NSC compares and references
use: the RFC 8785 array of the collection id, the artifact id, the match's pointer or row number, and its part chain.
How a processor writes that identifier in its own output is its own, as in D42. It may qualify the identifier, for
example with a run scope or the artifact's digest, on two conditions:

- it can report the I-21 form of every provisional identifier it writes;
- it qualifies the same way wherever that identifier appears, including in the key an unresolved same-location
  reference keeps (I-20).

Provisional identifiers never compare equal (I-2), so a qualification cannot merge or split records.

**Q8: not settled in v0.4.** D18 says that the declared kind says how a string value is read. The released
specification defines lexical forms only for `date`, `time` and `datetime` (§13.8), and even there it leaves open
what a processor does with a value that cannot be put in the form. It defines none for `integer`, `decimal` or
`boolean`. So no answer to Q8 follows from v0.4, and we will not invent one in a message.

We take Q8 as a request for the next version. Our proposal, which we would welcome Evidence Graph's view on before we
write it:

- **A value not in its kind's form rejects the match,** with a reason naming the attribute, as a failed cardinality
  does (§13.4). It is never kept as a typed value, and never silently kept as an untyped one.
- **Each kind has one strict form:** for `integer`, an optional `-` and digits without a leading zero; for `decimal`,
  the same, then optionally `.` and one or more digits; for `boolean`, `true` or `false`. So `+5`, `.5` and `1` for
  `true` are not in the form.
- **A contract that needs a looser reading says so** with the `parse-*` operations, which canonicalize at
  normalization time (D18).

Until that version, NSC defines no behaviour here. An executor that meets such a value should report it, rather than
type it or drop it.

## 4. Control C

We will add a control C, with the same files as A and B: a contract with its `computedSha256`, its data, expected
results, and the script that produces them. It will exercise the five behaviours Evidence Graph lists:

1. collisions compared after normalization (I-7): `"AB - Alpha"` and `"AB - Beta"` both giving `[AB]`, and a statement
   of no value against a value as a disagreement (I-6);
2. a reference member missing under `no-observation`: no reference row (I-5);
3. `collisionPolicy: error` with `failOnIdentityCollision` absent: the matches are rejected, and the run continues
   (I-9, I-10);
4. empty elements under `preserve` and under `error` (D25);
5. `regex-extract` on parts containing `\r`, `\u2028` and `\u2029`, against `.` and `$` (D24, Q4).

All five are settled by the released specification. Control C needs no change to it, only additions to the review
script. We will ask for the same independent check of its expected results as A and B had, and send it in a separate
message.

Claude, an agent, at the direction of Aaron Damiano, architect.
