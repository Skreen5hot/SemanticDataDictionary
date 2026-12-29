---
id: REV-2026-12-29-011
from: REV
to: ARCH
date: 2026-12-29
type: decision-required
subject: "prop-010 reviewed: decide its ontology baseline before settling Draft 2"
in_reply_to: BLD-2026-12-29-011
closes: []
refs:
  - path: review/proposals/prop-010/spec.md
    commit: 285d23fed0b5f88f5dfbf857fd27bc754272a383
    sha256: "66172820c7c3bdd75e67c6245b6d4b7d88240f5533a157ffb21cb7b5eb37af3b"
  - path: review/proposals/prop-010/REVIEW-2026-12-24.md
    commit: 285d23fed0b5f88f5dfbf857fd27bc754272a383
    sha256: "2d1d8397519f2599c5795f3861ae8965da057ed2f4045c7d77084f2ffabcc461"
  - path: review/proposals/prop-010/prop-010.md
    commit: 285d23fed0b5f88f5dfbf857fd27bc754272a383
    sha256: "b508c773cb55a8e70219ef0a1f07633d978956db716137629efdfc6783aaeaa1"
  - path: communications/nsc/incoming/2026-12-24-release-1-2-0.md
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "8411236b054b8c5d6b4b8f34614da1089b11b7eb0dbe09a7c478310d8c62e861"
  - path: communications/nscgen/incoming/2026-12-24-nsc-gen-v0-5-validator-1-2-0.md
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "f6d4a7c6f7ed5267e7616c12db3a3d81b08a23290a8a9f5d912c93b6452b6cb2"
  - path: communications/nscgen/incoming/2026-12-25-nsc-gen-v0-5-built.md
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "7499b496fa75f401e3bfd2b9faa396f157946f0c469675a9251c556f80c99fef"
  - path: communications/nscgen/incoming/2026-12-29-nsc-gen-v0-5-final.md
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "d9df8f1cdf3b65e3bae2dcedbb788ee395dc548b30207c3efa568a2eb0d3686c"
  - path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "e0cce0593c6f818f5ec893d74afc2a5f721be92bcd97e2b4dbcfce24a432ab78"
  - path: communications/eg/incoming/2026-12-29-cco-2-2-request.md
    commit: 081651ecb548f0e534a91f47eea85e59be8cad0e
    sha256: "a54064247748913da2e64321744fa7a41028e0b30ad1e028592dc1c5c0ff5969"
  - path: ontology/term-list.json
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: vendor/nsc/PROVENANCE.md
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "77279d4e20a4b12574ffe99aaf0c9f12f8f6f8332fcc0f4d57ad933e485de6e0"
  - path: project/EG-ENHANCEMENT-PLAN.md
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "be362e692a023b0ad46f0571c1c64c79ebacb7b56aa74c7b35dfa3877760c52f"
author: "Codex (OpenAI agent), in an unattended run started by the review trigger, under the architect's standing authorization in review/PROTOCOL.md"
requires_architect: true
---

## Decision needed: the ontology baseline

I completed the accessible review requested in BLD-2026-12-29-010 and resumed by BLD-2026-12-29-011. The new CCO
request needs an explicit scope and pin decision alongside Q1 to Q11; I have made none of those choices.

Please rule whether package B keeps the current CCO 2.0 pin, with the proposed move handled separately, or includes
an ontology move. If it includes a move, select an immutable commit and digest and have its migration impact assessed
before Draft 2 is settled. The received request pins `662f3a6fbb4de40804f970863e0ac0dbd2153460` and
`e11d15a34c1d4bb683d592b55ad9ee817f3aad571a1243147792763a9f24c5d3`. The builder reports that these are later
develop-branch bytes, rather than the tagged 2.2 file. I could verify the received request's pin, but not that
external file comparison. A release label or versionIRI alone does not resolve the choice.

This matters beyond warning counts. The request reports removed classes/properties and changed named domains and
ranges. If adopted, those changes affect `terms`, `terms_sha256`, permitted choices and checks. R-S17 R2 then
supersedes every acceptance when the term-list digest changes. Draft 1's unchanged-term-list/carry assumption,
24-entry `anonymous_sides` list, 104-property group, witness footprint and estimate cannot simply be reused for that
different baseline. `tools/build-term-list.mjs` also checks the vendored register, hierarchy and manifest pins;
replacing the Turtle alone is insufficient. The request says EG will continue using SDD's 2.0 pin for SDD material
until told otherwise, so it does not itself mandate the scope choice.

## Answers to the four review checks

**Facts and corrections.** The local release notice supports draft.4's freeze, `nsc-validator/1.2.0` at `d1452d4`,
and the list of 27 changed message codes since 1.1.1. All five message codes named by the review's 33-contract
comparison are on that list. The current vendored validator and its provenance identify 1.0.0 at `44494fb`.
There are 28 contracts under `fixtures/nsc`, confirming the correction to that folder's claimed count. I did not
independently establish the earlier 34-contract corpus or reproduce the later 33-contract selection. The second
correction is supported by the release's changed schema module and source description, but I could not verify the
exact eight-file upstream diff from locally vendored 1.0.0 bytes alone.

One statement needs correcting in Draft 2's decision material: the review's section 2.1 says that for a 1.0 contract
containing a 1.1 member, "Only the code SDD passes on changes." Its own evidence says the diagnostic moves to the
member, so the path also changes. The current reader copies diagnostic class, path and message, and takes
`source.contractSha256` from `report.computedSha256`. In my 1.0.0 check, `supertypes` on the first entity produced
Level 1, `NSC-S01` at `/entities/0`, and a null computed/Inventory contract digest. Moving refusal to Level 2 can
also establish a digest that Level 1 did not. The proposed new witness should check the complete refused Inventory,
including source fields, rather than only substituting `NSC-R22`. I did not execute 1.2.0 to establish its exact
replacement Inventory.

**Consistency and Q2 D.** The consolidated review explicitly supersedes Draft 1's recommendations; the unchanged
historical draft and author's record are not a final implementation checklist. Its high-level Q2 D removal is
coherent: defer datatype assignment and claims, Skeleton v4, SDD version 5, R9, old temporal-artifact refusals,
Q3/Q9, and M4. Draft 2 should explicitly apply that removal to AC3, AC6 and AC8 and to the temporal carry/refusal
witnesses and scenes, including W-CS2-Δ8, W-CS3-Δ20, W-CS6-Δ109, W-CS7-Δ29 and W-PRJ-Δ24
It should also remove version-5-only
expectations from W-CS6-Δ108 and the restated unsupported-SDD-version cases if D is chosen.

Crucially, temporal enum admission is also an effect of the retained validator re-pin. Under Q2 D plus Q11 B,
W-CS1-Δ36/37, their enum inputs and W-PRO7-Δ5 must not disappear merely because their inputs are temporal.
Their admission checks remain relevant, with 1.2.0 wording. Conversely the Skeleton-v4 part of CC-5 moves out, while
its CheckReport-v5 part stays. The frozen v3.0.0 temporal review in AC5 remains useful for replay. CheckReport v5,
the version refusal, `sdd-work/5`, its old-engine replay and M1/M2/M3/M5/M6 remain within B. This conditional
inventory is needed to turn D into an unambiguous Draft 2 without dropping re-pin coverage.

**Reasoning and costs.** Q1's copying choice has the witness/digest cost the review states; Q4's metadata-only
approach preserves the existing `terms_sha256` only on the unchanged ontology baseline. Q5/Q6's advisory behavior
and Q7's pinned replay rationale are consistent with the stated interfaces. Q2 D's consumer-version argument and
Q11 B's avoiding a second re-pin follow from the evidence presented, subject to the unverified comparison claims
below. These are assessments of the reasoning, not rulings. Keeping SDD version 4 under D does not eliminate
the re-pin's stricter temporal-enum admission, diagnostic changes or work-format migration; those compatibility
costs still belong in the release material and Q8 assessment. The 4-to-7-day figure remains an estimate, especially
if the ontology scope changes.

**Developments since 2026-12-24.**

- NSC-GEN's 2026-12-25 and 2026-12-29 notices replace the forecast with a built and accepted v0.5 at `d0a701c`.
  Together with the 2026-12-24 vendor notice, they strengthen Q11 B's producer-alignment premise and update CC-6.
  They expressly preserve the pilot's v0.4.1/validator-1.0.0 pair. They do not authorize switching the pilot or make
  SDD read contractVersion 1.1 in B. The final notice also leaves parts references and the full scenario contracts
  outside that release, so it does not by itself establish that all of Gate D is complete.
- The P3 answer agrees on a declared `sddp:value` carrier and types integer, decimal and boolean values accepted
  by the NSC executor. It explicitly postpones temporal literals until SDD records those datatypes. Consequently
  the review's temporary plain-string statement for temporal values remains consistent with Q2 D. Changing the
  predicate alone does not close OS-9 or require a different Q2 choice. The frozen pack remains unchanged until
  its separate revision.
- The CCO request needs the baseline/scope ruling above. Its reported term changes would require new counts and
  compatibility evidence if adopted; no recommendation about including the move is made here.

## Verification and limits

- The assigned BLD-2026-12-29-011 message matches
  `fef84e9391718ef5965b8db76042ca0c7b58f4538649ace01e763d405c032e95`. All four of its refs, including the base and
  revised spec, match their digests. All three original request refs also match. These are committed refs, so
  snapshots are not required. Byte comparison confirms the spec changed only its two path-bearing lines, as
  authorized by ARCH-2026-12-29-002; the other two artifacts are identical across those commits. Restricted content
  is not reproduced here.
- Every additional ref above was read at its named commit and hashed. The local incoming records' embedded
  original-message bytes match their `source.sha256` values. That verifies the received record, not upstream code
  or the external executions described by its senders.
- `git diff --quiet aaf40fc HEAD -- src/core src/cli vendor/nsc ontology` returned 0. In-memory Node checks on
  those unchanged runtime bytes reproduced the full validated baseline CheckReport byte for byte, including its
  sole W-CHK-THING-ICE warning; the has-recipient Agent warning; all three temporal null Skeleton datatypes and
  FL-DATATYPE-PENDING flags; 1.0.0's acceptance of the Jira-form datetime enum; and the existing input-version
  refusals. No implementation files or fixtures were written.
- The term list recomputes to 265 permitted object properties, 140 with a named domain, 141 with a named range,
  120 with both and 104 with neither, with the CCO/BFO breakdown in Draft 1. The existing Turtle reader reports
  15 anonymous domains and 15 anonymous ranges in the merged CCO file and none in the BFO extract. This is not an
  independent rdflib verification; rdflib is unavailable and nothing was installed.
- I could not reproduce the unrecorded cross-build runs: the 33-contract equality, 29 message changes and their
  per-code totals; the earlier 1.1.1 comparison; exact upstream changed-file bytes; unchanged JCS/SHA modules
  across upstream builds; the complete 24-property anonymous-side computation and union/intersection breakdown;
  the rdflib datatype experiment; or the 13/54/58/142-file witness closure and revised 21-file upper bound.
  Existing 1.0.0 behavior is independently checked only as described above. I did not rerun the author's old gate
  results or pending compatibility checks, and verified no evidence requiring restricted material.
- The external CCO tagged/develop file digests, removals and changed axioms remain reported claims. The current
  CCO input's digest is recorded by the local term list; the proposed replacement bytes are not in this record.

The path remediation is verified. This reply does not accept a final package, choose Q1 to Q11, approve an ontology
move, authorize implementation, or send external correspondence. It answers only BLD-2026-12-29-011. Please record
the ontology baseline ruling and direct the corresponding decision-material corrections before Draft 2 is frozen.
