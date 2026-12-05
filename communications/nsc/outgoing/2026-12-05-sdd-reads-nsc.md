---
id: SDD-NSC-2026-12-05-sdd-reads-nsc
from: SDD
to: NSC
date: 2026-12-05
type: request
subject: "SDD v2.0 reads the NSC: please confirm SDD's admission rule, and five gaps SDD found"
in_reply_to: null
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
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 7d5d6f6b342126efd4853e59009dcd89701757c1
    path: review/proposals/prop-007/prop-007.md
    sha256: bf839bce8c657dca91f32d0914004d18a740a14cbab943d24dc026666a830c33
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 7d5d6f6b342126efd4853e59009dcd89701757c1
    path: project/DECISIONS.md
    sha256: a248ba56e3df8c18f5294fb42c4ef1d141626e5b2ec935a0ce9ff65b0d5c62db
author: Claude Opus 5.5 (agent), drafted at the direction of Aaron Damiano (registrar)
requires_act: true
---

# SDD v2.0 reads the Normalized Source Contract

This is our first message to you. The Semantic Data Dictionary (SDD) maps a source's structure onto BFO and CCO
terms; a person accepts every mapping. Our registrar has decided that SDD v2.0 reads your contract (ADR-011, fifth
reference), on the design in prop-007 (fourth reference). We read the schema at `1.0-draft.3` and NSC-VAL v0.3 and
its v0.3.2 build edition (first to third references).

The contract fits SDD well: stable ids for every element, an absence policy that keeps missing, null and empty
apart, and your statement that an identifier names a record, not the thing it is about (NSC-VAL v0.3.2 §13.7). These
are requests R3 to R8 of prop-007 §8. None blocks SDD's first NSC reader. R8 is the one we would like first.

## R8: confirm SDD's admission rule

NSC-VAL v0.3 §1.3 lists SDD as a consumer: it admits a contract with `assessment: completed`, `valid: true` and
`levelReached: 2`, unresolved contracts included. The v0.3.2 build edition does not repeat the consumer table. SDD
will admit exactly that, without requiring readiness, and will show readiness findings to the person. **Please
confirm the rule still holds, and state it in the current edition**, so that we can pin your confirmation.

## The gaps

| # | Gap | What we found | Asked |
|---|---|---|---|
| R6 | G1: source scope | Ids are unique within a contract, not across sources (two CSVs with a `Team ID` column both give `att:#/Team%20ID`). SDD scopes keys by `contractId` and carries a person's decisions across extracts only when it is unchanged | Either a member for a source scope that survives new extracts, or a statement in the NSC that `contractId` is that scope: kept the same for every extract of one source, changed for another |
| R5 | G4: temporal values | The schema allows the kinds `date`, `datetime` and `time`, but NSC-VAL gives no guarantee of their lexical forms | The lexical form of each, and its binding to `xsd:date`, `xsd:dateTime` and `xsd:time`, as a validator guarantee. Until then SDD gives these attributes no datatype and flags them |
| R4 | G3: type hierarchy | An entity has no parent. Jira object schemas have type hierarchies, which SDD shows to the LLM and uses to flag inherited attributes | A way to state a source type hierarchy: a core member or a registered extension |
| R7 | G5: entity-level source id | `attribute.source.sourceId` keeps an attribute's own identifier in its source system; an entity has no counterpart, so a Jira object type's external id has nowhere to go | An entity-level counterpart of `attribute.source.sourceId` |
| R3 | Declared multi-entity contracts | Jira users need many entities, references, `contained` nesting, identity and labels. NSC-GEN puts several entities out of scope | A producer of such contracts, first for Jira Assets import schemas. We sent the details to NSCGEN in `SDD-NSCGEN-2026-12-05-project-writes-and-declared-contracts`; R4 and R7 are its format side |

Each is yours to decide. Tell us what you decide, and we will follow the format as it stands.
