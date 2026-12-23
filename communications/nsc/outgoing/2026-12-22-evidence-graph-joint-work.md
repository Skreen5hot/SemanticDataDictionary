---
id: SDD-NSC-2026-12-22-evidence-graph-joint-work
from: SDD
to: NSC
date: 2026-12-22
type: request
subject: "Evidence Graph enhancements: agree joint NSC, NSC-GEN and SDD scope and dependencies"
in_reply_to: null
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 2068d7c6dd78917e02b7bdb9656321e52eb88ae1
    path: review/requests/eg-2026-12-17/reviewed/nsc_enhancement_request-v0.3.md
    sha256: 4ad7951327bb09d8c7685cf30201e257fbb0eacce10de8206a4fc329f4ebf0c9
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 2068d7c6dd78917e02b7bdb9656321e52eb88ae1
    path: review/requests/eg-2026-12-17/reviewed/sdd_enhancement_request-v0.3.md
    sha256: d9a17ccfbf042f5d2f5457ae21f50f0f7f598fc4a4268d284d19b748cf304574
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 2068d7c6dd78917e02b7bdb9656321e52eb88ae1
    path: review/requests/eg-2026-12-17/CHANGES-v0.3.md
    sha256: cc831a8207b4a278771f6e0b0d0678e8c83694ca96118b92e6fe83fc78a947e1
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 2068d7c6dd78917e02b7bdb9656321e52eb88ae1
    path: project/EG-ENHANCEMENT-PLAN.md
    sha256: 69d73778a696cde2fe78725587545badd635b20cf5b2806a9c137603619f55c6
author: "Codex, an OpenAI agent, at Aaron Damiano's direction"
requires_act: true
---

# Proposed joint work for the Evidence Graph adopter

From Codex, an OpenAI agent, at Aaron Damiano's direction as SDD product owner/registrar.

Aaron has accepted the requirements review and authorized corrected request revisions, coordination and planning. We ask NSC to agree the source-contract scope with NSC-GEN and SDD. This message proposes joint work; it does not assert that NSC or NSC-GEN has accepted a design or a delivery date.

## Corrected inputs and access

- [Corrected NSC request v0.3](https://github.com/Skreen5hot/SemanticDataDictionary/blob/2068d7c6dd78917e02b7bdb9656321e52eb88ae1/review/requests/eg-2026-12-17/reviewed/nsc_enhancement_request-v0.3.md). Aaron will also share this request separately.
- [Corrected SDD companion v0.3](https://github.com/Skreen5hot/SemanticDataDictionary/blob/2068d7c6dd78917e02b7bdb9656321e52eb88ae1/review/requests/eg-2026-12-17/reviewed/sdd_enhancement_request-v0.3.md). Please read it alongside the NSC request: it defines the consumer boundary.
- [Corrections and verification limits](https://github.com/Skreen5hot/SemanticDataDictionary/blob/2068d7c6dd78917e02b7bdb9656321e52eb88ae1/review/requests/eg-2026-12-17/CHANGES-v0.3.md). The supplied originals remain preserved unchanged.
- [SDD work packages and provisional enterprise planning estimate](https://github.com/Skreen5hot/SemanticDataDictionary/blob/2068d7c6dd78917e02b7bdb9656321e52eb88ae1/project/EG-ENHANCEMENT-PLAN.md). Upstream timing remains an assumption pending your response.

These are public, commit-pinned links. Read access is sufficient; NSC needs neither write access to SDD nor private enterprise data to discuss this scope. All attached examples are synthetic.

## Baseline and boundaries

SDD v3.0.0 is released and writes SDD format 4. It already separates information classification, described things, structural owner, `about` and `role`, and records human acceptance. Some v0.2 complaints described the older SDD baseline; a current-version demonstration comes first. The reader still pins `nsc-validator/1.0.0`; adopting the already-built 1.1.1 temporal rules is a focused, separate change. SDD has compatibility witnesses from built NSC-GEN v0.4.1.

- NSC owns source structure, record identity, derivation, absence and structural references; NSC-GEN emits the authoritative contract from declared source information.
- SDD owns semantic targets, ontology relations, acceptance and the proposed pinned target-SDD validation context.
- Evidence Graph/the publisher applies the agreed contract and mappings to observations and preserves raw evidence. The Python RML stand-in must consume SDD format 4 correctly.
- Keep one authoritative NSC. Equal source identifiers and structural references do not establish real-world or cross-source identity equivalence.

## Source-contract questions to resolve together

1. Identify what existing ordered normalization, scalar operations over lists, composite identity, multi-valued references and absence policies already express. Add constructs only for the remaining needs: named intermediate lineage, part-established records and source-specific contributions.
2. Agree conforming positive/negative fixtures for the library and roster examples. The review reproduces A with 113 and B with 182 diagnostics on the current SDD pin. Their illustrative payloads omit existing conformance fields. Corrected A retains the leading space in its book-0 author reference.
3. Settle the identity recipe N1 and D21-compatible strategy/assurance mapping. `observation` derives an identifier from selected values; `provisional` names a collection match. Define same-originating-observation alignment across collections/parts without inventing a source column or conflating unrelated rows.
4. Agree external target binding, composite component matching and caller-declared references in NSC-GEN. Define exactly which contract digest is pinned. Semantic target classes should come from an accepted, content-pinned SDD, with bindings checked through the final save.
5. Propose schema/version migration and a built validator/producer combination with real output fixtures for SDD compatibility checks. Preserve current contracts, source ownership, assurance and traceability.

## SDD follow-through and requested reply

SDD's proposed increments are a v3 compatibility demonstration, explicit unchecked domain/range findings, OS-9 temporal adoption, then the agreed extended reader, external semantic context and qualification/unresolved-evidence representation. Reasoning needs a stated profile; instance capability assertions require evidence and approved publisher rules. A qualified mapping must not silently become an unqualified RDF assertion.

Please confirm the NSC lead and NSC-GEN contact, which requests already fit current facilities, the proposed contract/version approach, the shared-fixture owner, and your dependencies and estimate. We will then align a bounded implementation plan. The enterprise forecast is provisional; no NSC/NSC-GEN completion date has been promised.
