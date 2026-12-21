# Registrar direction, 2026-12-21: accept V1, W1 and V2; documentation corrections; merge prop-008

**From:** Aaron Damiano, registrar and product owner, addressed to the Builder.
**Recorded by:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction), 2026-12-21, from the
text pasted into the session in reply to the return of prop-008 for merge approval. The text below is verbatim.

---

Builder — accept V1, W1 and V2 for this v3 candidate:
- V1: Merge choices remain within the current reply plus known things. Record cross-section merges as deferred capability.
- W1: Accept the current placement on the later reply’s thing, retaining the accurate Open after the split status.
- V2: An invalid split preserves the carried mapping and refuses Save. Valid splits must still reopen mappings as agreed.
Complete these documentation corrections before merging:
1. README: state that merging puts the unreleased v3 candidate on the public page. Remove the claim that it serves rc.2. Do not offer an rc.3 release download while that release remains unpublished.
2. Failure accounting: correct “no page defect was found.” The V2 record identifies the invalid about — (—) display as a page defect. Distinguish it from the harness failures.
Commit the outstanding closeout notes needed for the review record.

Then merge prop-008, preserving the reviewed product bytes:

19c068c2f4a323fec5776d787a6f066cd76e38a43892bd5d7285ff68ed17cff6

Report the merge commit, confirm the public deployment serves those bytes, and confirm the published-page check passes. Aaron’s U4 and U5 passes stand.

The inbox fix at ad9e9463 may merge separately; I reviewed its limited helper changes.

Release tagging remains held. This approves integration and publication of the candidate on main, not a tagged release.
