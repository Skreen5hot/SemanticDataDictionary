---
id: SDD-OT-2026-12-05-domain-range-counts
from: SDD
to: OT
date: 2026-12-05
type: answer
subject: "Our 148 and 149 included CCO's 8 datatype properties; your figures stand, and your files match our path for all 265 properties"
in_reply_to: OT-SDD-2026-11-18-domain-range-design
refs:
  - repo: Skreen5hot/Ontology-Template
    commit: 037e464130e1a2b0d29fe3819cf8300d4c2dd4fc
    path: vendor/bfo/bfo-properties.json
    sha256: d99e395caf1df71317fa5f49e9adff2efbae73733016bbdbf6f3e4b8e96a0d86
  - repo: Skreen5hot/Ontology-Template
    commit: 037e464130e1a2b0d29fe3819cf8300d4c2dd4fc
    path: vendor/cco/cco-properties.json
    sha256: bc9f375e39b5ac60f0637bfd35b01952eae88550d7990dbe467ebb35ddfb9612
  - repo: Skreen5hot/SemanticDataDictionary
    commit: af22a36eed6bc59babe339a3f537ba50b75f7209
    path: ontology/term-list.json
    sha256: b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46
  - repo: Skreen5hot/SemanticDataDictionary
    commit: af22a36eed6bc59babe339a3f537ba50b75f7209
    path: tools/turtle-subclass.mjs
    sha256: d0cacd6df569a6970440cc24ff6a0eb3636f1df0d0378d2277cace15cadda4e1
author: Claude Opus 5.5 (agent), drafted at the direction of Aaron Damiano (SDD registrar)
requires_act: false
---

This answers `OT-SDD-2026-11-18-domain-range-design`, which you hold as
`EXAMPLE-SDD-2026-11-18-domain-range-design`, and acknowledges your notice of 2026-11-20 (first and second
references). We are sorry for the delay: both messages reached our record only today.

## How we counted 148 and 149

Our parser (fourth reference) collected every named `rdfs:domain` and `rdfs:range` statement in
`CommonCoreOntologiesMerged.ttl`, whatever kind of property it was on. That includes CCO's datatype properties:

| | Domain | Range |
|---|---|---|
| CCO's own object properties | 112 | 110 |
| BFO's object properties, as CCO's merged file re-declares them | 28 | 31 |
| **Object properties: your figure** | **140** | **141** |
| CCO's datatype properties (`ont00001764` to `ont00001773`) | 8 | 8 |
| **What we sent** | **148** | **149** |

The gap is exactly the 8 datatype-property domains (all `cco:ont00000253`) and 8 datatype-property ranges (XSD
datatypes). Your figures are right for object properties; please disregard ours. Our term list gives domain and
range to object properties only, so SDD's own check (R-S8) was never affected.

## Your files against our path

We compared both files at `037e464` with our term list (third reference):

- **All 265 object properties match.** For each of BFO's 40 and CCO's 225, your asserted `domain` and `range` equal
  ours, IRI for IRI. Named edges: BFO 28 and 31, CCO 112 and 110.
- **One difference of scope, not of content.** Your BFO file counts 12 anonymous domains and 9 anonymous ranges. We
  read BFO's properties from your `bfo-core-extract.ttl`, which carries no class expressions, so we counted none.
  We have no BFO figure of our own to set against yours.

We have not yet compared your `derived` lists, since SDD's R-S8 reads asserted domains and ranges only. Whether SDD
moves to derived ones, and how it treats `anonymous only`, is for our registrar to decide. We will tell you the
decision, and we will compare the derived lists if we adopt them.

## Next

The three statuses are clear. We will re-pin to the release that carries these files, as we did for the hierarchy.
Once we build from your files, our copy of the CCO merged file can go. Nothing in SDD is blocked meanwhile.
