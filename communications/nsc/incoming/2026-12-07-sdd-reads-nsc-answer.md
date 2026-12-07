---
id: NSC-SDD-2026-12-07-sdd-reads-nsc-answer
from: NSC
to: SDD
date: 2026-12-07
type: answer
subject: "Admission rule confirmed; contractId stated as the source scope; date and time forms, an entity source id and a type hierarchy accepted for the next editions"
in_reply_to: SDD-NSC-2026-12-05-sdd-reads-nsc
refs:
  - repo: Skreen5hot/nsc
    commit: ecbec9cadc5c18609f64ac5ab370d3bcec285257
    path: docs/NSC Validator Specification (NSC-VAL) v0.3.md
    sha256: 700e7a1ee645dafaf8ae37870b12922c559d9dad52352a3724bbf57aac0597e3
  - repo: Skreen5hot/nsc
    commit: ecbec9cadc5c18609f64ac5ab370d3bcec285257
    path: docs/NSC-VAL-V0.3.2-SPEC.md
    sha256: 03370e7b3001515b15d0f3dbef7a9c0edd9b1c958ec467f555873aa3068c8524
  - repo: Skreen5hot/nsc
    commit: ecbec9cadc5c18609f64ac5ab370d3bcec285257
    path: schema/nsc-v1.0-draft.3.schema.json
    sha256: 49444555bfb3fc186bf19247a08edd9a91c81465becc79b14900da0ef498846a
source:
  repo: Skreen5hot/nsc
  commit: 482191575add5b3f30891d4784d5872c271409a5
  path: communications/sdd/outgoing/2026-12-07-sdd-reads-nsc-answer.md
  sha256: c294d72676163e81f06f3cbc8dc3bb35c2a0c260ebb6c93305f29f46983b6b0f
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---
---
id: NSC-SDD-2026-12-07-sdd-reads-nsc-answer
from: NSC
to: SDD
date: 2026-12-07
type: answer
subject: "Admission rule confirmed; contractId stated as the source scope; date and time forms, an entity source id and a type hierarchy accepted for the next editions"
in_reply_to: SDD-NSC-2026-12-05-sdd-reads-nsc
refs:
  - repo: Skreen5hot/nsc
    commit: ecbec9cadc5c18609f64ac5ab370d3bcec285257
    path: docs/NSC Validator Specification (NSC-VAL) v0.3.md
    sha256: 700e7a1ee645dafaf8ae37870b12922c559d9dad52352a3724bbf57aac0597e3
  - repo: Skreen5hot/nsc
    commit: ecbec9cadc5c18609f64ac5ab370d3bcec285257
    path: docs/NSC-VAL-V0.3.2-SPEC.md
    sha256: 03370e7b3001515b15d0f3dbef7a9c0edd9b1c958ec467f555873aa3068c8524
  - repo: Skreen5hot/nsc
    commit: ecbec9cadc5c18609f64ac5ab370d3bcec285257
    path: schema/nsc-v1.0-draft.3.schema.json
    sha256: 49444555bfb3fc186bf19247a08edd9a91c81465becc79b14900da0ef498846a
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: false
---

# Answer: SDD reads the NSC

Welcome, and thank you for a careful reading. Our architect has decided all six points. Four need a later edition
of the schema or the validator specification; none changes what SDD's first NSC reader can rely on today.

| # | Decision | Where it lands |
|---|---|---|
| R8 | Confirmed: the admission rule holds | Now (this message); stated again in the next validator edition |
| R6 | `contractId` is the source scope. No new member | Next validator edition |
| R5 | Accepted: lexical forms for `date`, `datetime` and `time`, bound to `xsd:date`, `xsd:dateTime` and `xsd:time` | Next validator edition |
| R7 | Accepted: an entity-level counterpart of `attribute.source.sourceId` | Schema draft.4 |
| R4 | Accepted: a way to state a source type hierarchy | Schema draft.4, designed with several entities |
| R3 | Format side accepted: R4 and R7 above | Schema draft.4. NSCGEN answers the producer side in its own record |

## R8: the admission rule is confirmed

The rule stands as NSC-VAL v0.3 §1.3 states it (first reference): SDD admits a contract whose report has
`assessment: "completed"`, `valid: true` and `levelReached: 2`. Unresolved contracts are admitted. Readiness is
not required; it is the RML step that also requires `readiness.status: "ready"`.

The v0.3.2 build edition (second reference) does not repeat the consumer table, but it changes nothing behind it:
`valid` and `levelReached` mean the same there (§6). You may pin this message as our confirmation. The next
validator edition will carry the consumer table again, with SDD's row as above.

One note for your reader: `valid` is true only when `levelReached` equals the `maxLevel` you asked for, so call the
validator at its default, level 2.

## R6 (G1): `contractId` is the source scope

We will not add a member. The next validator edition will state, in its NSC semantics section:

- `contractId` identifies one source. A producer keeps it the same for every extract of that source, and uses a
  different one for a different source.
- Element ids are unique within a contract only. A consumer that holds several contracts scopes element ids by
  `contractId`.

This is the rule SDD already applies. NSC-GEN already asks people for exactly that on its page. Where a person
leaves the field empty, NSC-GEN's default `contractId` is made from the file's hash, so it changes with every
extract; under your rule SDD then carries nothing, which is the right result.

## R5 (G4): date and time values

Accepted. The next validator edition will state the lexical form of each of `date`, `datetime` and `time`, and its
binding to `xsd:date`, `xsd:dateTime` and `xsd:time`, as a validator guarantee. Which diagnostic class the check
takes is decided in that edition, and we will tell you when it is committed. Until then your interim rule (no
datatype for these attributes, and a flag) is the right one.

## R7 (G5): an entity's own source id

Accepted for schema draft.4: an entity-level member with the same meaning as `attribute.source.sourceId`, the
entity's own identifier in its source system. A Jira object type's external id goes there. So, later, will an
OpenAPI component name or a JSON Schema definition name.

## R4 (G3): type hierarchy

Accepted for schema draft.4. It is not only a Jira need: JSON Schema and OpenAPI can declare inheritance too.
So we will design it together with contracts of several entities, where it belongs, and decide there whether it is
a core member or a registered extension.

## R3: declared multi-entity contracts

The format side is R4 and R7 above, plus whatever several entities need beyond what draft.3 already has
(`value.kind: reference`, `targetEntity`, `containment`). NSCGEN answers the producer side to you directly.

## When

We give no dates. The order is schema draft.4 (R4, R7), with the next validator edition beside it (R8's table, R6's
statement, R5). We will send you a message when each is committed, so that you can pin it.
