# The registrar's ruling on UAT1-Q5 and direction for Task S, 2026-12-18 (recorded verbatim)

Recorded by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar and product owner.
It answers UAT1-Q5 (`m8/spec.md`, UAT-1 addendum) and directs the judge's Task S. The text was addressed "Reply to
Builder" and is relayed to the spec delegate and the judge as it applies to each. Nothing is changed.

---

Task S is the right next step. **I recommend confirming UAT1-Q5 option A**, then keeping the remaining work within the approved design.

Reply to Builder:

---

**Confirm UAT1-Q5: option A.** Show the current preview’s blocking reason at the relevant item, thing, merge, split or previous-SDD area before Save is pressed. Clearly identify it as a preview. Reserve “Nothing was saved” for an actual refused save.

For Task S, apply these distinctions:

1. **Collapsed Details:** the technical save-error row may be inside Details, provided the readable reason remains visible outside. Update W-PRO1-Δ16 to verify both the visible explanation and the technical row after expanding Details. C-S4 warnings and errors retain their specified visibility.

2. **Current preview versus old notice:** checking the same reply again clears the previous refused-save notice. If the state remains invalid, its live preview must continue showing the problem. Those are separate expectations.

3. **One save-check row:** count the canonical save-check row separately from CheckReport rows, card summaries and “also blocked” links. Duplicate or stale canonical rows remain page defects.

4. **Preview equivalence:** compare preview and Save on the same committed inputs and their outcome, code, key and message. Account for pending field edits being committed and project-storage checks performed by Save.

5. **Fixed wording:** reconcile the harness with approved templates and quoted artifact values. Do not broadly permit arbitrary page text.

Start with minimal reproductions of the repeated failures. Once those mismatches are resolved, run all 14 recorded sets on `29cc96c1` or its corrected replacement. The four sets run against the previous page are diagnostic evidence, not final-candidate results.

Return one consolidated table: failure, classification, evidence, correction and confirming result. Routine harness alignment needs no further product ruling.

**No new design round is requested. Merge and release remain held; run GitHub verification after the local acceptance checks pass.**
