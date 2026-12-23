# Reviewed request revision v0.3

2026-12-22. Prepared by Codex, an OpenAI agent, at Aaron Damiano's direction.

The originals are preserved unchanged under `original/`; this change log concerns only `reviewed/*-v0.3.md`.
The product owner accepted the review recommendations and authorized corrections, local recording, public NSC
coordination and an enterprise planning estimate. Feature implementation and upstream commitments require scoped
specifications and agreement.

## NSC request

- Rebased reproduction instructions on released SDD v3.0.0, whose validator pin remains `nsc-validator/1.0.0`.
- Corrected the source repository spelling to `Skreen5hot/nsc`.
- Corrected Appendix B's reproduced diagnostic total from 172 to 182. A remains 113. Both are invalid at level 1
  and produce zero object types. Removed unverified conformance/capability subtotals; they must be reconciled against
  conforming fixtures rather than treated as established evidence.
- Corrected Appendix A's book-0 author-reference target to ` Alan Turing`, retaining the leading space. The input,
  derivation example and identity table already preserve that space.
- Recognized existing ordered normalization, scalar operations over lists, composite identities, multi-valued
  references and absence handling. Named derivation lineage and derived records remain proposed extensions.
- Corrected the strategy discussion: `observation` derives an identifier from selected values; `provisional` names
  a collection match. The illustrative new names are not an automatic request to add enum values.
- Clarified source-record identity versus real-world identity, same-row alignment across collections, file hashes
  versus canonical contract digests, and the metadata controls needed for byte-equality tests.
- Kept the illustrative executor contracts visibly distinct from a conforming or approved future NSC schema.

## SDD request

- Rebased the ownership/targeting gap on v3.0.0: `source.owner`, `things`, `about` and `role` are distinct. Added a
  current-capability matrix and a single-field multi-target clarification before further model work.
- Distinguished fixed information roles from arbitrary information-to-referent predicates, and from the separate
  human-chosen relation between referents.
- Recognized the existing Agent advisory, acceptance workflow, open/rejected items, review traces and retained
  rationale without claiming they already meet the richer qualification and unresolved-evidence requirements.
- Corrected CCO coverage to 112 named domains, 110 named ranges and 125 properties with either, out of 225;
  100 have neither. Named checks for only one side do not establish both sides were checked.
- Distinguished a failed named check, a logical inconsistency, absence of entailment and a human interpretation.
  The OWL program remains requester-reported evidence, not an independently reproduced SDD-review result.
- Recorded that the three example properties have no named domain/range entries in SDD's term list; some intended
  semantics are in definitions or anonymous expressions. Agent membership alone does not validate business meaning.
- Made qualified-publication semantics explicit: a note does not weaken an ordinary asserted RDF predicate.
- Recognized OS-9 and the already-built validator 1.1.1 temporal definitions; actual source values remain an
  executor/publisher concern. The broader NSC extensions are not supplied by that temporal re-pin.
- Recommended that instance capability assertions come from evidence and approved publisher rules.
- Updated the ontology-governance question to the v3 maintenance line and retained the existing CCO 2.0 pin.

## Verification performed for this review

- Ran the two supplied contract payloads in memory through SDD's pinned validator and `readContract`: A 113, B 182
  diagnostics; both refused, level 1, zero object types. No fixture or product file was changed by that check.
- Checked the current schemas, reader, acceptance code, term list and ontology bytes. The CCO file matches
  `e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b`.
- Checked current upstream NSC-VAL v0.3.3 and NSC-GEN v0.4.1 documentation.
- Did not independently execute Evidence Graph's OWL reproduction or its private executor. Shared positive and
  negative fixtures, including owner-specific same-observation results, remain a joint-work deliverable.
