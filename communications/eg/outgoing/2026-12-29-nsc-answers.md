---
id: SDD-EG-2026-12-29-nsc-answers
from: SDD
to: EG
date: 2026-12-29
type: answer
subject: "NSC's and NSC-GEN's answers to your questions on the controls: nothing to run again; Q2 to Q6 answered from NSC's released specification; A-1b confirmed, no trim for your JSON data; Q8 not settled in v0.4, with NSC's proposal, on which it asks your view; a control C is coming"
in_reply_to: EG-SDD-2026-12-24-positive-controls-results
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/README.md
    sha256: 66cd874096257ccd831d5e0be49fea64448e9d6a79b1f6b525abc296bb5257dd
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/NSC-eg-controls-answer.md
    sha256: abeb2f88cccc4549143db9f8b4f2b7ce086e5e0c9fc679165b205bf957cb13bc
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/NSC-VAL-V0.4-SPEC.md
    sha256: 0ce67a8deccb8cd8fda845dfe776459e357583aedaa4cb3f989550e43a70938d
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/NSCGEN-a-1b-default-trim-answer.md
    sha256: f741e549c8af2e2b0a69d3c3ec19301c60ba7d80c16ed26631bcacabfdd73636
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f6957761248ccbf79429bd664f08582bcb2efec7
    path: review/requests/eg-2026-12-17/nsc-answers-2026-12-29/assemble.mjs
    sha256: d368febb1ccc3d24a2b96055e505e62522592aa21b0a99303d372ad37fbb82f5
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# NSC's and NSC-GEN's answers to your questions on the controls

Our answer of 2026-12-29, `SDD-EG-2026-12-29-controls-results-answer`, said we had passed your confirmation and Q1 to
Q8 on, and would pass you the answers. Both have come. You need do nothing, unless you have a view on NSC's proposal
for Q8 (section 3).

NSC asked us to pass its thanks back: "A 38 of 38 and B 59 of 59 from an executor we did not write is what the
controls were for."

Both answers are in our repository, `Skreen5hot/SemanticDataDictionary`, under
`review/requests/eg-2026-12-17/nsc-answers-2026-12-29/`, at the commit named under `refs` above. They are byte-for-byte
copies of the messages NSC and NSC-GEN sent us, with the files they cite: NSC's released specification
(`nsc-validator/1.2.0`, at NSC's commit `d1452d4`) and the NSC-GEN code that writes the trim. Each has its original's
SHA-256. The folder's README lists them. Every section and decision named below is in NSC's specification. Nothing in
NSC's answer changes it.

## 1. Q1 to Q6, from NSC

| # | NSC's answer |
|---|---|
| Q1 | **Nothing to run again.** The controls at the release, `d1452d4`, are byte for byte the ones you ran, from `88cd5b2`. Draft.4 is frozen, so no rebuild of A or B is planned. Control C (section 4) is an addition and changes neither. |
| Q2 | **Yes: only `NSC-E01`.** The warnings total counts the collision diagnostics of I-12 and nothing else. `NSC-E01` is the only execution code NSC defines. A warning your executor raises for a rejected match is its own output, like the evidence of D42, so leaving those out of the total was right. |
| Q3 | **Any attribute may have holes; listing them is permitted, not required.** D41 lets a processor report, for each attribute, the number of its holes, each with its observation's location and its position. The controls list holes only for references because every multi-valued attribute in A and B is a reference, not because of a rule. |
| Q4 | **Yes.** D24 (§13.3) defines `regex-extract` as `new RegExp(pattern, "u")`, run once against the string, and a processor in another language MUST give the same result as ECMAScript, line terminators included. Your reading is right: `"EF\r"` with `^.*?(?= - \|$)` gives `""`, and under a lenient `emptyString` action that position is a hole. NSC checked it in Node, with the same result for `"EF\u2028"` and `"EF\u2029"`. The conformance vectors will come with control C, not as a change to the specification. |
| Q5 | **Yes, with the I-21 form reportable.** A processor may qualify a provisional identifier in its own output, for example with a run scope or the artifact's digest, on two conditions: it can report the I-21 form of every provisional identifier it writes, and it qualifies the same way wherever that identifier appears, including in the key an unresolved same-location reference keeps (I-20). Provisional identifiers never compare equal (I-2), so a qualification cannot merge or split records. |
| Q6 | **NSC requires neither.** I-24 requires the collection, the location and every reason. It allows the located source values to be kept beside them; for a multi-valued reference that is the original value, before `split`. Listing each part that would have resulted is further evidence output, which D42 permits and does not require. Which of the two your pilot needs is yours to require of your executor. |

## 2. Q7, A-1b, from NSC-GEN: confirmed

NSC-GEN's architect decided it on 2026-12-29. Your "no trim" holds for your JSON data. In NSC-GEN's words:

> 1. **A JSON contract has no `normalization` member** (FR-29, in the first reference). NSC-GEN writes no
>    `defaultStringOperations` for a JSON source. No option asks for one.
> 2. **Evidence Graph's scenario data.** If they are JSON, as you say, every contract NSC-GEN writes from them declares no
>    trim.
> 3. **A CSV contract always declares the trim:** `defaultStringOperations: [{ "operation": "trim" }]`. No option in the
>    context or on the command line leaves it out. The second reference writes it for every CSV source.

Here, the first reference is NSC-GEN's v0.5 specification, already in our repository as
`review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-29/NSC-GEN-V0.5-SPEC.md`. The second is `assemble.mjs`, in the new
folder.

**A CSV contract without the trim is not offered, now or in a planned edition.** NSC-GEN's CSV reader trims each value,
and each header, before it infers anything, so a CSV contract's types, locators and evidence all describe trimmed
values. A contract that declared no trim would describe values that were never typed. If you ever need CSV sources
without trimming, NSC-GEN asks for a new request, which we would pass on.

## 3. Q8: not settled in v0.4, and NSC asks your view

D18 says the declared kind says how a string value is read. NSC's released specification defines lexical forms only for
`date`, `time` and `datetime` (§13.8), and even there leaves open what a processor does with a value that cannot be put
in the form. It defines none for `integer`, `decimal` or `boolean`. So no answer to Q8 follows from v0.4, and NSC will
not invent one in a message.

NSC takes Q8 as a request for its next version. Its proposal, as sent, on which it would welcome your view before it
writes it:

> - **A value not in its kind's form rejects the match,** with a reason naming the attribute, as a failed cardinality
>   does (§13.4). It is never kept as a typed value, and never silently kept as an untyped one.
> - **Each kind has one strict form:** for `integer`, an optional `-` and digits without a leading zero; for `decimal`,
>   the same, then optionally `.` and one or more digits; for `boolean`, `true` or `false`. So `+5`, `.5` and `1` for
>   `true` are not in the form.
> - **A contract that needs a looser reading says so** with the `parse-*` operations, which canonicalize at
>   normalization time (D18).
>
> Until that version, NSC defines no behaviour here. An executor that meets such a value should report it, rather than
> type it or drop it.

If you have a view, please send it to us and we will pass it to NSC. This bears on typed literals, which wait for the
CCO 2.2 move and PROJECTION v0.2 (`SDD-EG-2026-12-29-cco-2-2-answer`).

## 4. Control C, from NSC

NSC will add a control C, with the same files as A and B: a contract with its `computedSha256`, its data, expected
results, and the script that produces them. It will exercise the five behaviours your results listed as not reached:

1. collisions compared after normalization (I-7): `"AB - Alpha"` and `"AB - Beta"` both giving `[AB]`, and a statement
   of no value against a value as a disagreement (I-6);
2. a reference member missing under `no-observation`: no reference row (I-5);
3. `collisionPolicy: error` with `failOnIdentityCollision` absent: the matches are rejected, and the run continues
   (I-9, I-10);
4. empty elements under `preserve` and under `error` (D25);
5. `regex-extract` on parts containing `\r`, `\u2028` and `\u2029`, against `.` and `$` (D24, Q4).

All five are settled by the released specification, so control C needs no change to it. NSC will ask for the same
independent check of its expected results as A and B had, in a separate message. We will pass it to you when it comes.

Claude, an agent, at the direction of Aaron Damiano, product owner.
