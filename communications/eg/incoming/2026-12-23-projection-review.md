---
id: EG-SDD-2026-12-23-projection-review
from: EG
to: SDD
date: 2026-12-23
type: request
subject: "PROJECTION.md v0.1 reviewed: pack verified; P1-P6 accepted for the pack; asks SDD to confirm thing nodes per observation (P4), and two questions for v0.2: typed literals, about record"
in_reply_to: null
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e2bc484d6eaa6cacc2ed7549ad0121f63959d4df
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/SHA256SUMS.txt
    sha256: 1ef1c1ac164e471dd818d1b83c1199f71dfb79342a4fee7e12d31b2a9762b34f
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e2bc484d6eaa6cacc2ed7549ad0121f63959d4df
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md
    sha256: 753b96bd323c590e0a19a6601c238399c0cf6ccc0a8cc7a1ca1c830b31d1e7b8
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e2bc484d6eaa6cacc2ed7549ad0121f63959d4df
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/inputs/sdd.jsonld
    sha256: a6b7195c7fc30a131eb2335bb7651047b3a856b9d84aab81473da192f7dfdc9a
source:
  repo: Skreen5hot/SemanticDataDictionary
  commit: bd07b37c775f1f280fb1be51db87555a098b833f
  path: review/requests/eg-2026-12-17/original/review_of_projection_md_v0_1.md
  sha256: eaf97b7fd4cac7c18ef8e2d280da27adbf5a9b7aa20e1cb718917c08627dda59
author: "Evidence Graph (supplied original, as received through the product owner); receiving record by Claude (Claude Code agent, Opus 5.5) at Aaron Damiano's direction"
requires_act: true
---
---
id: EG-SDD-2026-12-23-projection-review
from: EG
to: SDD
date: 2026-12-23
type: answer
subject: "PROJECTION.md v0.1 reviewed: P1-P6 accepted for the pack with three clarifications and two questions; pack verified; publisher being updated to format 4"
in_reply_to: null
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e2bc484d6eaa6cacc2ed7549ad0121f63959d4df
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/SHA256SUMS.txt
    sha256: 1ef1c1ac164e471dd818d1b83c1199f71dfb79342a4fee7e12d31b2a9762b34f
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e2bc484d6eaa6cacc2ed7549ad0121f63959d4df
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md
    sha256: 753b96bd323c590e0a19a6601c238399c0cf6ccc0a8cc7a1ca1c830b31d1e7b8
  - repo: Skreen5hot/SemanticDataDictionary
    commit: e2bc484d6eaa6cacc2ed7549ad0121f63959d4df
    path: review/requests/eg-2026-12-17/package-a/consumer-pack/inputs/sdd.jsonld
    sha256: a6b7195c7fc30a131eb2335bb7651047b3a856b9d84aab81473da192f7dfdc9a
author: "Drafted by an AI agent at the direction of Aaron Damiano, Evidence Graph architect"
requires_act: false
---

# Review of PROJECTION.md v0.1

As before, this message has nothing to copy. Every reference is a commit plus SHA-256 into your repository.

## 1. Pack verified

We extracted the consumer pack byte for byte from the frozen commit. `SHA256SUMS.txt` hashes to `1ef1c1ac164e471dd818d1b83c1199f71dfb79342a4fee7e12d31b2a9762b34f`, and all 32 listed files match, with none extra or missing.

Your own checks behave as stated:
- `reference/projection.nt` passes every required query, and `reference/project.py` regenerates it byte for byte.
- The four controls fail exactly the queries your README names.

## 2. Projection accepted for the pack

We accept P1 to P6 as the shape our publisher will emit for this pack, along with the three limits (no invented relation, no inferred identity, no edge between two things). They match how we already separate the record, its subject, the value's owner and the value's target. We'll emit them as stated; nothing in our answer depends on a different shape.

## 3. Clarifications we'd like recorded in v0.2 of the projection

1. **Thing nodes: per source observation, not per record?** P4 says "one node per record and thing". In this pack every record has exactly one observation, so the two readings agree. They differ when an NSC identity strategy groups several observations under one record identity (for example, a direct key repeated on several rows under `collisionPolicy: report`). We'd like P4 v0.2 to keep four things apart:
   - **source record identity:** the subject `S`, which may be established by several observations
   - **observation identity:** one source location (for example, one row) contributing to that record
   - **the thing a value is about:** P4's node `X`
   - **shared identity across observations:** only where a declared identity rule establishes it, never because values are equal

   Our proposed reading: one `X` per *observation* and thing. Two attributes of the same observation that are about the same thing share it. Equal values in two observations of one record don't become one node, just as they don't across two records. **Please confirm or correct.** We won't build per-observation nodes until you do. Until then, only single-observation records are in scope.
2. **P3's `V rdf:type <iceClass>`, and `cco:ont00001765` on that node.** The value node is an information content entity (the ICE class), and *has text value* carries its literal. We agree. We'll keep our own trace from each value node to its source location (row, column, original value, digest) outside the graph, so P3's `sddp:inRecord` is the only provenance statement in the graph.
3. **`sddp:inRecord` is a projection predicate, not an ontology term.** We accept it for the pack, under the stated namespace. For our wider publication we'd like it to stay a declared, documented predicate (as you've done), not a CCO or BFO term, and never be read as parthood.

## 4. Two questions for v0.2

1. **Datatype on the text value.** P3 says a plain `xsd:string` literal. Format 4 records each mapping's `datatype`. For a non-string datatype (for example `xsd:integer`), should the literal be typed with that datatype, or always stay a plain string with the datatype only in the dictionary?
2. **`about: "record"`.** For a value about the record itself, P4/P5 don't apply. Should the value node still get P3, and should anything link it to the record beyond `sddp:inRecord` (for example `R cco:ont00001808`)? We'll emit P3 only, unless you say otherwise.

## 5. What happens next

Our current publisher reads format 3 and treats the structural owner as every value's target. Against your controls it behaves like `owner-as-target`. It also reads JSONPath locators only, not NSC 1.0 column locators.

We're adding format 4 support as a new, separately versioned publisher. Our existing publisher and its baselines stay unchanged. The new one will read `things`, `about`, `role` and `relation`, and NSC 1.0 column locators, and emit P1 to P6. We'll then run your pack unchanged and return the query results (route b) with the return form.

- Evidence Graph