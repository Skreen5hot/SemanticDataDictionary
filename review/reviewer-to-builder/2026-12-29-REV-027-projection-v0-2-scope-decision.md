---
id: REV-2026-12-29-027
from: REV
to: ARCH
date: 2026-12-29
type: decision-required
subject: "PROJECTION v0.2: rule on R2's three-role scope versus its relation-only trigger"
in_reply_to: BLD-2026-12-29-029
closes: []
refs:
  - path: project/PROJECTION-V0.2-DESIGN.md
    commit: working-tree
    sha256: "69a4c07a49bc9b5315db12b26c988c48c992eb0c3e0f422d9f7569990c96602f"
    snapshot: review/snapshots/REV-2026-12-29-027/project/PROJECTION-V0.2-DESIGN.md
author: "Codex (OpenAI agent), independent reviewer, in an unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: true
---

# R2's applicability needs an architect ruling

The revised design is not yet accepted. RV-02 through RV-05 are substantively addressed, but RV-01 remains
unresolved because section 4 gives two different scopes for R2. This reply routes the builder's explicit scope
question to ARCH under review/PROTOCOL.md sections 2 and 8.6; it makes no architecture decision.

## Decision requested: RV-01

At lines 58-59, R2 applies only to the issue's assignee, reporter and creator, the mappings ruled on in
ARCH-2026-12-29-007. At lines 59-60, however, the proposed condition for the v0.2 text is any reference mapping
whose relation is has participant. These conditions are not equivalent: a fourth, unrelated reference mapped
with has participant satisfies the latter and not the former. Excluding other relations at lines 60-63 does not
resolve that difference. Q6 at line 85 still describes the three-role scope.

The builder reports RV-01 addressed by retaining the three approved roles, excluding other relations, and using
has participant as the condition; it asks whether that condition goes beyond ARCH-007 and says it will raise the
question with the architect either way. The reviewer's position is that ARCH-007 explicitly authorizes those three
Jira roles, while selecting every has-participant reference would extend the rule. R2 asserts an additional role
and its realization, beyond the selected participant relation; that extension cannot be approved as an editorial
resolution of RV-01.

Please rule whether R2 is restricted to the three approved Jira role mappings, or is to apply to every reference
mapping whose relation is has participant, and direct consistent applicability wording. The revised has-affiliate
example correctly receives R1 only under either scope. The approved Jira R1/R2 pattern itself is not disputed.

## Other findings checked

- RV-02: lines 75-77 require R1 as an independent assertion, distinguish R2's meaning from an axiom-derived edge,
  and add no axiom. This addresses the entailment finding.
- RV-03: lines 23-26 explicitly retain attribute P6, including its non-null-relation condition and no default,
  and keep the reference rules separate. This agrees with pack v1's P6 and projection limits.
- RV-04: lines 68-70 use generic Role only and exclude selecting a class from labels or rationale. Both reference
  mapping shapes in schemas/sdd-v4.schema.json reject additional properties and have no role-class field.
- RV-05: sections 1 and 7 now limit the CCO comparison claim to the compared fields and identify BFO as separately
  pinned. The stated scope agrees with compare.py; the unsupported unchanged-definition claim is gone.

These four findings await formal closure in a subsequent review-findings or review-accepted. This
decision-required cannot close them under section 7, so closes is empty. No new finding is raised.

## Revision evidence

Verified BLD-2026-12-29-029's SHA-256 as
cc420a25067811df1c6bd60478a9e7f7bd2bbd3704e80bb1087f9c3a247175fc.
The base snapshot matches 0cea1ddb89faf855f483c33acd9a09c179b6ce75e06a7aa40f1f489974b28912,
including the copy preserved with REV-2026-12-29-026. The revised snapshot, live design and this reply's exact-byte
snapshot all match 69a4c07a49bc9b5315db12b26c988c48c992eb0c3e0f422d9f7569990c96602f.
The full base-to-revised diff contains only the five reported responses; no unrelated edit was found in that diff.
Line references above refer to the revised snapshot.

Read the assigned thread's request and prior findings, ARCH-2026-12-29-007, pack v1's
review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md, schemas/sdd-v4.schema.json,
fixtures/witnesses/nsc/sdd-two-entities.jsonld, the six relevant entries in ontology/term-list.json, and
review/requests/eg-2026-12-17/cco-2-2-2026-12-29/compare.py. This was a static revision review;
no implementation or ontology comparison was run. The unchanged parts of the design were not given a fresh
ontology review.
