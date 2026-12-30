# Provenance: pinned CCO source (Option B, ADR-008)

`CommonCoreOntologiesMerged.ttl` is the CCO file of the **interim CCO 2.2 pin** (ADR-013), byte for byte: the file
named by `../ontology-template/cco-register.json`. It is vendored so object-property domain and range can be read
offline. Until ADR-009 it also supplied the class hierarchy, which now comes from the hierarchy registers.

- **Upstream:** `CommonCoreOntology/CommonCoreOntologies`, commit `0bc7d33e1bc09fd4693366119ab4e03cb0340042`
  (tag `v2.2`, released 2026-08-14), path `src/cco-merged/CommonCoreOntologiesMerged.ttl`. Its versionIRI is
  `https://www.commoncoreontologies.org/2026-08-13/CommonCoreOntologiesMerged`.
- **sha256:** `a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42` (1,994,610 bytes, LF line endings).
  This equals `files[0].sha256` in `../ontology-template/cco-register.json`, which is where `tools/build-term-list.mjs`
  reads the expected value from. A mismatch refuses the build.
- **Retrieved:** 2026-12-29 from `raw.githubusercontent.com` at the pinned commit (`project/CCO-2-2-MOVE.md`
  section 1). Ontology-Template's tool fetched it again on 2026-12-30 and checked the same digest.
- **Licence:** BSD-3-Clause. Attribution: *Common Core Ontologies v2.2. Copyright (c) 2017 CUBRC, Inc., licensed
  BSD-3-Clause.* (see `../ontology-template/NOTICE.md`). Licence text at the pin:
  https://github.com/CommonCoreOntology/CommonCoreOntologies/blob/0bc7d33e1bc09fd4693366119ab4e03cb0340042/LICENSE
- **Previously:** commit `510dad76be0ef710b65a421075af912af25342b7` (release `v2.0-2024-11-06`), sha256
  `e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b`.

## How it is used

`tools/turtle-subclass.mjs` (zero dependencies) reads its named `rdfs:domain` and `rdfs:range` edges. For all 137 CCO
object properties of v2.2, they agree with the asserted named domains and ranges in the `cco-properties.json` that
Ontology-Template's tool generated for the interim pin (ADR-013).

## Retirement

The class hierarchy part is retired (ADR-009). This directory remains for domain and range only. It is removed when
SDD adopts Ontology-Template's property registers.
