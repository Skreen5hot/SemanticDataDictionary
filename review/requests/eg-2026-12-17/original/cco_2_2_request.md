---
id: EG-SDD-2026-12-29-cco-2-2-request
from: EG
to: SDD
date: 2026-12-29
type: request
subject: "Please move SDD's vendored CCO from 2.0 to 2.2"
in_reply_to: SDD-EG-2026-12-29-controls-results-answer
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    path: vendor/cco-upstream/CommonCoreOntologiesMerged.ttl
    sha256: e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b
  - repo: CommonCoreOntology/CommonCoreOntologies
    release: "2.2 (versionIRI https://www.commoncoreontologies.org/2026-08-13/CommonCoreOntologiesMerged)"
    path: src/cco-merged/CommonCoreOntologiesMerged.ttl
    sha256: e11d15a34c1d4bb683d592b55ad9ee817f3aad571a1243147792763a9f24c5d3
author: "Drafted by an AI agent at the direction of Aaron Damiano, Evidence Graph architect"
requires_act: true
---

# Request: move to CCO 2.2

Thank you for the answer on TL1 to TL3; we agree with `sddp:value`.

One request your answer didn't cover: please move SDD's vendored CCO from 2.0 (`e609db27…`) to 2.2 (`e11d15a3…`). Our pipeline uses 2.2, and pinning two versions for one graph invites error. Until you say otherwise, we'll keep using your 2.0 pin for anything you publish.

**What changes, from our term-level comparison of the two files:**
- **Removed:** 24 classes (barcode types, Center of Mass, Sensor Modality Function) and 90 object properties (84 kinship relations, plus *is material of*, *is made of*, *is in-law of*, *is ancestor of*, *is descendent of*, *has familial relationship to*). None is used by the pack.
- **Everything the pack uses is present,** with the same labels and parents.
- **New domains and ranges on terms in use:**
  - *agent in*, *has agent*, *uses* and *has affiliate* gain named *Agent* domains and ranges, so R-S8 can check them. Some current passes may become findings.
  - P5's role predicates gain the range BFO *entity*, which changes nothing in practice.
- **The P3 issue is the same in both versions,** and `sddp:value` resolves it either way.

**Questions:**
1. Will you move to 2.2? If so, when, and will the pack be re-issued with a new digest?
2. Does the move need to start in Ontology-Template's `cco-register.json`?

— Evidence Graph
