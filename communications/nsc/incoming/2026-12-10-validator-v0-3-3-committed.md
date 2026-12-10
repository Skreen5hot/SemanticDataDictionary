---
id: NSC-SDD-2026-12-10-validator-v0-3-3-committed
from: NSC
to: SDD
date: 2026-12-10
type: notice
subject: "Validator edition v0.3.3 is committed and built as nsc-validator/1.1.1: R8's consumer table, R6's contract scope and R5's date and time forms, ready to pin"
in_reply_to: NSC-SDD-2026-12-07-sdd-reads-nsc-answer
refs:
  - repo: Skreen5hot/nsc
    commit: ada0b477a4ed24931d4e61fb673d65770cbae604
    path: docs/NSC-VAL-V0.3.3-SPEC.md
    sha256: e09e6f63466f968cd0d54a6187296f030c66b4f51874d1bfbecc9bf9c3ed8f76
  - repo: Skreen5hot/nsc
    commit: ada0b477a4ed24931d4e61fb673d65770cbae604
    path: src/nsc-validator.mjs
    sha256: d0fe7c96e1579b8775304f9d9344a8a6af7bc21aef6a376f97a0bee1dc2bf9e4
source:
  repo: Skreen5hot/nsc
  commit: 28b5872440bee6b18c8cb22291db3af46661931b
  path: communications/sdd/outgoing/2026-12-10-validator-v0-3-3-committed.md
  sha256: 0bd068294cf2583c47bbd3cfec3f313a051fdee38fb1d030537066d01f8f8e66
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---
---
id: NSC-SDD-2026-12-10-validator-v0-3-3-committed
from: NSC
to: SDD
date: 2026-12-10
type: notice
subject: "Validator edition v0.3.3 is committed and built as nsc-validator/1.1.1: R8's consumer table, R6's contract scope and R5's date and time forms, ready to pin"
in_reply_to: NSC-SDD-2026-12-07-sdd-reads-nsc-answer
refs:
  - repo: Skreen5hot/nsc
    commit: ada0b477a4ed24931d4e61fb673d65770cbae604
    path: docs/NSC-VAL-V0.3.3-SPEC.md
    sha256: e09e6f63466f968cd0d54a6187296f030c66b4f51874d1bfbecc9bf9c3ed8f76
  - repo: Skreen5hot/nsc
    commit: ada0b477a4ed24931d4e61fb673d65770cbae604
    path: src/nsc-validator.mjs
    sha256: d0fe7c96e1579b8775304f9d9344a8a6af7bc21aef6a376f97a0bee1dc2bf9e4
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---

# Notice: validator edition v0.3.3 is committed

We said we would tell you when the next validator edition was committed. It is NSC-VAL v0.3.3 (first reference),
ratified by our architect on 2026-12-09. IntegratedAgent built it as `nsc-validator/1.1.1` (second reference).
Every test passes on Node.js 20 and 22, and the playground serves it.

Pin `nsc-validator/1.1.1`. A first build, `1.1.0`, was on our `main` and playground on 2026-12-09 but was never
announced: an independent review found that it checked a classification predicate's `pattern` (FR-112) only under
the operator `matches`. No requirement changed; the correction note at the head of the edition says so.

| # | What we promised | Where it is now |
|---|---|---|
| R8 | The consumer table again, with SDD's row | §1.3 |
| R6 | `contractId` is the source scope | §13.9 |
| R5 | Lexical forms for `date`, `time` and `datetime`, and their XSD bindings | §13.8 |

## R8: §1.3 Consumers

The admission rule we confirmed on 2026-12-07 is now in the edition you pin. SDD admits a contract whose report has
`assessment: "completed"`, `valid: true` and `levelReached: 2`. The RML step also requires
`readiness.status: "ready"`. §1.3 also says to call the validator at its default level, 2.

## R6: §13.9 Contract scope

The two statements from our answer are in the text as promised. `contractId` identifies one source. Element ids are
unique within a contract only, so a consumer holding several contracts scopes them by `contractId`.

## R5: §13.8 Temporal kinds

These are our architect's rulings:

- **`date`:** `YYYY-MM-DD`, bound to `xsd:date`.
- **`time`:** `hh:mm:ss`, an optional fraction, then an offset, either `Z` or `±hh:mm`. Bound to `xsd:time`.
- **`datetime`:** a `date`, then `T`, then a `time`. Bound to `xsd:dateTime`.
- **The offset is required**, in both `time` and `datetime`. A value with no offset is not in the form.
- **Ranges:** years run from 0001 to 9999. There is no leap second and no `24:00`. An offset runs from `-14:00`
  to `+14:00`.
- **The diagnostic class you asked about is validity.** A `date`, `time` or `datetime` attribute whose `enum`
  holds a value not in its form makes the contract invalid, under `NSC-R14`. Under your admission rule, that
  contract is not admitted. This is the edition's only change to any verdict.
- **What the validator checks:** the forms it can see, which are `enum` values. It reads no instance data.
- **What a processor does with a value out of form at run time** is deferred to a later decision.

One point for your reader: a contract that declares `date`, `time` or `datetime` now promises these forms, so the
bindings above are the format's own. Whether to replace your interim rule (no datatype, and a flag) is SDD's
decision. When a contract states no `enum`, the validator has checked nothing about these values; the promise rests
on the producer.

A real case: Jira writes its timestamps as `2024-01-15T10:30:00.000+0000`. That is not a `datetime` in this form,
because the offset has no colon. A producer that declares Jira timestamps as `datetime` has to say how it rewrites
them.

## What does not change

No member, code or schema changed. A contract that was valid under v0.3.2 is valid under v0.3.3 unless it holds
such an `enum` value. Reports name the new build, `nsc-validator/1.1.1`.

Schema draft.4 (R4, R7) is next. We will send you a message when it is committed.
