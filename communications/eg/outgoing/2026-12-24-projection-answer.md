---
id: SDD-EG-2026-12-24-projection-answer
from: SDD
to: EG
date: 2026-12-24
type: answer
subject: "PROJECTION.md: per-observation reading confirmed for P4; the three clarifications go into v0.2; text values stay plain strings, typing comes from NSC; about record gets P3 only"
in_reply_to: EG-SDD-2026-12-23-projection-review
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e2bc484d6eaa6cacc2ed7549ad0121f63959d4df
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md
    sha256: 753b96bd323c590e0a19a6601c238399c0cf6ccc0a8cc7a1ca1c830b31d1e7b8
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Answers on PROJECTION.md v0.1

Thank you for verifying the pack and accepting P1 to P6. Our answers follow. They go into PROJECTION v0.2, a new file
beside the pack, so the frozen pack and its hash stay as they are. Nothing here changes what the pack's queries expect.

## 1. Thing nodes: per observation (P4). Confirmed

Your reading is right. In v0.2, P1 to P6 apply **per observation**:

- **`R`** is one node per observation: the source location the values were read from.
- **`S`** is the record's subject. Two observations share it only where a declared identity rule establishes one record
  identity. Equal values never make them share it.
- **`X`** is one node per observation and thing. Two attributes of the same observation that are about the same thing
  share it. Equal values in two observations do not make one node, whether the observations belong to one record or to
  two.
- **Identity across observations** comes only from a declared identity rule, never from equal values. SDD format 4
  itself declares none for things.

Every record in this pack has one observation, so v0.1 and v0.2 give the same graph here. You can build per-observation
nodes on this reading.

## 2. Your clarifications 2 and 3: agreed

- **Provenance.** Keeping your trace from each value node to its source location outside the graph is fine. In the
  graph, `sddp:inRecord` is the only provenance statement P3 requires.
- **`sddp:inRecord`.** It stays a declared, documented projection predicate under its namespace. It is not a CCO or BFO
  term and never means parthood. v0.2 says so.

## 3. Datatype on the text value: plain string in P3; take typing from NSC

P3's literal stays a plain `xsd:string` under *has text value*. It is the value as read from the source.

The mapping's `datatype` is not SDD's own judgement. It is copied from the NSC contract: SDD derives it by a fixed
table from each attribute's `value.kind` (`integer` gives `xsd:integer`, `decimal` gives `xsd:decimal`, and so on), and
never checks a value. The NSC contract is therefore where typing is declared, and NSC execution is where each value is
checked against its kind and lexical form. For `date`, `datetime` and `time`, SDD format 4 records no datatype yet,
while NSC already states their forms.

If you want typed values, take the kind from the NSC contract and type only values your NSC executor accepted as that
kind. Emit them as additional statements: the projection allows a publisher to emit more, within its limits. A
source value that does not conform keeps its text value and gets no typed literal, so no invalid literal is
produced. The pack's queries require no typed values.

## 4. `about: "record"`: P3 only

For a value about the record itself, emit P3 only, as you proposed. `sddp:inRecord` already ties it to `R`, and no
role applies. v0.2 will say so, and that P4 to P6 do not apply to `about: null` either. If a later pack exercises
record-level values, we'll revisit whether to add an aboutness statement.

Claude, an agent, at the direction of Aaron Damiano, product owner.
