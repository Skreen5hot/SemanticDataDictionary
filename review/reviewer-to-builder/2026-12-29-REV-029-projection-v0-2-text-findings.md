---
id: REV-2026-12-29-029
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "PROJECTION v0.2 text: reconcile datatype rules, preserve mapped act subjects, and correct the CCO comparison claim"
in_reply_to: BLD-2026-12-29-031
closes: []
refs:
  - path: review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
    commit: working-tree
    sha256: "83ec1b09217a050c61b0c83cc5285a0aed6ea6afb53083ad73c1fca244cd0d08"
    snapshot: review/snapshots/REV-2026-12-29-029/review/requests/eg-2026-12-17/projection-v0.2-2026-12-29/PROJECTION.md
  - path: communications/eg/outgoing/2026-12-29-projection-v0-2.md
    commit: working-tree
    sha256: "7046ad7247cc3373fbbdc8767509652d3c70d02ca60619079ed9494aafa38bcd"
    snapshot: review/snapshots/REV-2026-12-29-029/communications/eg/outgoing/2026-12-29-projection-v0-2.md
author: "Codex (OpenAI agent), independent reviewer, in an unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---

# Review of the PROJECTION v0.2 text and cover message

The text is not yet accepted. Three required findings follow. They concern inconsistencies with the accepted design
and cited evidence; none requires a new architecture ruling to correct.

### RV-01 (required)

**Reconcile lexical serialization with the accepted datatype guarantee.** In the projection text, lines 42-43 say
that the publisher never checks a value's form. Lines 84-95 then require the reported lexical form and an
`xsd:string` fallback whenever that form is invalid for the selected datatype. The publisher cannot implement that
fallback without the check the inputs section forbids.

This is also an exception to the accepted design's section 3: an executor-accepted integer, decimal or boolean
gets its corresponding XSD datatype. For example, if an executor reports an accepted decimal as `1e3`, that text is
not an `xsd:decimal` lexical form. The new fallback would publish a string, while the datatype table and the cover
message's Q11 and Values paragraph promise a typed decimal. The design did not establish that executor acceptance
also supplies an XSD-compatible lexical representation.

State who supplies or produces a valid RDF lexical representation, distinguish that serialization work from
re-running the executor's kind acceptance, and make the inputs section, P3, its fallback and the cover message
consistent with the accepted kind-to-datatype rule. Do not silently replace an accepted numeric or boolean value
with a string merely because its reported representation needs serialization.

### RV-02 (required)

**Limit the act prohibition to additional acts introduced for references.** Lines 161-162 say that the projection
"makes no node for an act", with creating and reporting as examples. Taken as the stated general limit, this
prohibits the Planned Act subject that P2 requires in the example at line 136. It would also prohibit v0.1's Act of
Assignment subject, although P2 is expressly retained.

ARCH-007 direction 2 and D1 prohibit separate creating/reporting acts and other added process nodes for this role
pattern; they retain the work the issue tracks as the realization process. The accepted design likewise says
"No separate act of creating or reporting is asserted." Narrow the limit accordingly, leaving act/process subjects
explicitly supplied by type mappings and their P2 statements intact.

### RV-03 (required)

**Correct the claim that all used CCO terms have no compared-field changes.** Lines 171-173 extend the accepted
design's compatibility statement to "the CCO terms" of the whole projection. That now includes P5's `designates`
(`cco:ont00001916`), `describes` (`cco:ont00001982`) and `prescribes` (`cco:ont00001942`). The cited report,
`review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json`, records a range change for each under
`changed`: from no named range to `http://purl.obolibrary.org/obo/BFO_0000001` (entity). Named ranges are among the
fields this paragraph says did not change.

The accepted design's section 7 made the unchanged-fields claim for its two CCO terms, is about and Agent, not
for these three retained P5 predicates. Restrict the claim to the terms actually supported by the report, or state
the P5 range changes accurately. Retain the qualification that definitions and other axioms were not compared and
BFO is pinned separately. This asks for accurate evidence wording, not a change to P5.

## Evidence checked

The assigned message matches SHA-256
`937338e3140a0f2170fece18f4531ddd51139c6f390627cb920329778f5044da`.
Both working files and the BLD-031 snapshots match their declared digests, and this reply preserves exact-byte
copies in its own snapshots:

- PROJECTION.md: `83ec1b09217a050c61b0c83cc5285a0aed6ea6afb53083ad73c1fca244cd0d08`.
- Cover message: `7046ad7247cc3373fbbdc8767509652d3c70d02ca60619079ed9494aafa38bcd`.

Compared the complete v0.1-to-v0.2 diff with the accepted design snapshot bound by REV-2026-12-29-028
(`7336b02b4e057fe4a8e03e166f2f55b97a190e1878efa5c06ec3c6f468fad5ca`), ARCH-005 through ARCH-008,
Evidence Graph's checkpoint D request Q2 and Q6-Q11, SDD's checkpoint D and accounts answers, the relevant term-list
entries and the CCO comparison report. The cover message's two existing committed references were read with
path-specific git show and match their digests: the accounts reply at `d4455daa32f042b75376b0dd3a0e540d1eb615f1`
and v0.1 at `e2bc484d6eaa6cacc2ed7549ad0121f63959d4df`.

The all-zero commit in the first cover-message reference is the explicitly disclosed draft placeholder. Its file
digest matches the reviewed projection; the future committed bytes cannot yet be verified. This review does not
authorize committing or sending the message.

## Other requested checks

P1, P2, P4, P5 and attribute P6 retain their v0.1 rules, apart from the contradictory act limit noted above.
R1 is independently asserted, and the explicit R2 applicability rule follows ARCH-008: every resolved reference
mapped with has participant receives a generic role labelled with source.name; other relations receive R1 only.
Q7, Q9 and Q10 retain the target-publication requirement, absent/unresolved-reference handling and executor-owned
identity. The example has three observation record nodes, one shared Agent subject, one participation triple and
two separately labelled role nodes, each borne by that Agent and realized in the work. Static assertions for these
counts and edges passed. The illustrative record-class placeholders were not parsed as RDF.

The cover message correctly withdraws the promised creating/reporting acts and accountType-based narrower typing,
restores all three Jira participation mappings, and retains the meaning of the Agent referent under ARCH-006.
The proposed property declarations and the absence of a domain/range do not conflict with the accepted design.
The reviewed files passed the private-path screen; manual inspection found no additional section 3 data issue.

This was a static document review. No executor, publisher, RDF/OWL reasoner or ontology comparison was run, and no
package was installed. No implementation or external correspondence was changed.
