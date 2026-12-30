---
id: REV-2026-12-29-026
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "PROJECTION v0.2 design: constrain R2, qualify entailment, and retain attribute P6"
in_reply_to: BLD-2026-12-29-028
closes: []
refs:
  - path: project/PROJECTION-V0.2-DESIGN.md
    commit: working-tree
    sha256: "0cea1ddb89faf855f483c33acd9a09c179b6ce75e06a7aa40f1f489974b28912"
    snapshot: review/snapshots/REV-2026-12-29-026/project/PROJECTION-V0.2-DESIGN.md
author: "Codex (OpenAI agent), independent reviewer, in an unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# Review of the PROJECTION v0.2 design

The design is not yet accepted. Three required findings and two advisories follow. They concern the design note,
not implementation changes or a new architecture ruling.

## Evidence checked

Verified the assigned message's SHA-256 as
`445858abaf9c79e15a007918fc4149970d0317659afcbcb84e3b0d061d970754`. Both the named snapshot and the current
`project/PROJECTION-V0.2-DESIGN.md` match the ref's digest. The reply snapshot preserves those same bytes; locations below refer to them.

Compared the note with ARCH-2026-12-29-007 and its cited ARCH-004 scope; pack v1's
`review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md`; Evidence Graph's Q6-Q11 in
`review/requests/eg-2026-12-17/original/d_users_sdd_request.md`; `ontology/term-list.json`;
`schemas/sdd-v4.schema.json`; and the counterexample in `fixtures/witnesses/nsc/sdd-two-entities.jsonld`.
Inspected the relevant declarations in `vendor/ontology-template/bfo-core-extract.ttl`, the current CCO merged
file, and the CCO comparison report and its `compare.py` under
`review/requests/eg-2026-12-17/cco-2-2-2026-12-29/`.

Static assertions passed for the Jira pattern: Role is below realizable entity and specifically dependent
continuant; Planned Act is below process; Agent is a material independent continuant. Thus the stated Jira R2
fits the named range of bearer of and the named domain/range of has realization, and R1 fits has participant's
named domain. All six terms in section 7 are permitted. The report records no compared-field changes for is
about or Agent; BFO is separately pinned. No RDF/OWL reasoner was available, and the 2.2 upstream graph was not
available locally; I did not install anything or rerun the ontology comparison.

### RV-01 (required)

**Limit R2 to the approved Jira role mappings.** Lines 47-53 introduce both R1 and R2 for *each* resolved
reference mapping. The later Jira explanation does not provide an applicability condition. Format 4 references
are broader than process-to-Agent participation: `sdd-two-entities.jsonld` already has `ent:team` typed
Organization (`cco:ont00001180`) and `att:team/lead` mapped to has affiliate (`cco:ont00001977`). Applying the
written R2 would assert that the team is a realization of a role. The range of has realization then makes that
Organization a process, in conflict with its continuant classification, and adds role semantics not recorded by
the chosen affiliation relation.

ARCH-007 authorizes the assignee, reporter and creator pattern; it does not turn every reference into that
pattern. Separate general reference rule R1 from R2's explicit applicability to those approved mappings, and
align Q6's unconditional "with R2" at line 74. Do not infer the applicability of a role pattern merely from a
reference's existence or label. A wider role mechanism would need an architect ruling.

### RV-02 (required)

**Distinguish the intended role meaning from a proved RDF/OWL entailment.** Lines 65-66 say R2 entails R1.
The checked term list's named domain/range declarations infer types, not a has participant edge. The pinned BFO
extract has no property-chain axiom. The current CCO merged file has two property chains, for condition described
by and describes condition, neither connecting bearer of and has realization to has participant. Its relevant
BFO declarations do not supply that derivation either.

State that R1 remains an independently required assertion under ARCH-007 and that R2 carries the role detail.
If "entails" is intended informally, label it as the intended meaning rather than promise a machine derivation.
A formal entailment claim needs the actual pinned axioms and a demonstrated derivation; the term comparison
report does not establish it. Do not introduce a new axiom to repair the wording without the architect's ruling.

### RV-03 (required)

**Explicitly retain P6 for attribute mappings.** Lines 22-28 retain P1, P2, P4 and P5, replace P3 and add
reference rules, but leave P6 unaccounted for. In v0.1, P6 emits `S P X` for an attribute's chosen relation to its
thing. R1 applies only to resolved reference mappings and cannot supply those attribute edges. A publisher
following the retained list and the new rules would lose the person's selected attribute relations.

Say that v0.1's P6 is retained unchanged for attribute mappings with a non-null relation, alongside the separate
reference rules. Carry forward its no-default-relation limit as well. If removing or changing attribute P6 is
actually intended, that is outside ARCH-007 and needs an architect ruling.

### RV-04 (advisory)

**The specific-role branch has no format 4 carrier.** Lines 59-60 promise a specific CCO role class "when the
dictionary names one". The reference-mapping shapes in `schemas/sdd-v4.schema.json` allow only `key`, `kind`,
`source`, `relation`, `rationale`, `provenance` and `acceptance`; neither the Jira nor NSC reference shape has a
role-class field, and both reject additional properties. The attribute mapping's `role` is instead its
information role, designates/describes/prescribes.

For this design's three Jira mappings the ruled generic Role is expressible without such a field. Mark selection
of a specific role class outside the current format's scope, or identify an existing authorized structured
carrier. A publisher must not extract a role class from the label or free-text rationale.

### RV-05 (advisory)

**Describe the comparison evidence at its actual scope.** Lines 17-18 call the terms' definitions unchanged,
and line 98 says the report shows no change to the terms. `compare.py` compares labels, named superclasses,
named domain/range and counts of anonymous sides, deprecation and named disjointness. It explicitly excludes
other axioms, anonymous-expression content and other annotations; it does not compare definition annotations.

Use "no change in the compared fields" for the CCO terms and identify BFO as separately pinned. This preserves
the supported compatibility statement without claiming the report proves unchanged definitions or full logical
equivalence.

## Other requested checks

The note follows ARCH-007 on the Jira labels, the work as the realization process, no separate creating/reporting
acts, generic Agent with no narrower account typing, and the required correction in the v0.2 cover message.
Q10 uses the executor's merged-record identity and gives each observation its own R and values; it does not infer
identity from equal values. Q7 refuses an untyped target and requires its P1/P2 in the same publication. Q9 covers
absent and unresolved references, their trace dispositions, and publication failure when
`failOnUnresolvedReference` is true. I found no additional gap in those cases. The approved Jira R1/R2 pattern
itself requires no edge between two existing attribute things and no value splitting.
