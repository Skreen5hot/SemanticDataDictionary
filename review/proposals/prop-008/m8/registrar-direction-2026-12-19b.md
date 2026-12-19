# U4 merge clarity specification (UAT-3), 2026-12-19 (recorded verbatim)

Recorded by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar and product owner.
The text is from Codex, Reviewer, at Aaron Damiano's direction; Aaron Damiano pasted it into the orchestrator's session
on 2026-12-19. It was addressed "To the Builder" and is relayed to the spec delegate, the builder and the judge as it
applies to each. Nothing below the rule is changed.

It also records two UAT results: U5's pass stands, and U4's grouping change was observed but its usability has not
passed.

---

To the Builder — U4 merge clarity specification
From Codex, Reviewer, at Aaron Damiano’s direction.

Please implement this scoped presentation update on prop-008. Merge and release approval remain held.

1. Problem and intended outcome

Aaron performed the merge correctly but could not understand its meaning from the page. The grouping changed, while technical identifiers, repeated mapping tables and a generic validation error overwhelmed the explanation.

The primary view must make this decision understandable:
These two proposed things are actually the same thing. Their fields will describe one thing.

Sharing a class alone does not establish that two things are identical.

2. Show the structure first

Use the existing Minimal Organization fixture.

Before merging, show two distinct proposed things:
- Organization described by Name.
- Cost-center organization described by Cost Center.
After merging, show one compact connected view:
```mermaid
flowchart BT
    N["Name field"] --> O["Organization"]
    C["Cost Center field"] --> O
```
Show this explanation beside it:
Merge planned: Name and Cost Center will describe the same organization.

The connections represent which thing each source field describes. They introduce no new ontology relations.

Label this as a planned structure until the relevant decisions support saving it. The picture must not imply that mappings have been accepted or an SDD saved.

3. Make the controls understandable
- Merge with… identifies its choices using readable descriptions and their associated fields. Technical identifiers belong in Details.
- Before confirming, explain which two things will become one and which fields will be grouped.
- Label the merge’s existing Clear decision action Undo merge.
- Undo restores the separate groups using the existing behaviour.
- Keep individual mapping acceptance separate from merging.
The merge’s effect must be understandable without opening Details or receiving instructions from us.

4. Reduce the initial information

The primary view shows:
- The connected structure.
- A short merge status.
- Each mapping’s decision status.
- Relevant actions and any save blocker.
Selecting a node or field opens its existing mapping review, including its recommendation, selected value and acceptance controls. Avoid displaying every comparison table and provenance block simultaneously. Preserve one authoritative set of controls for each mapping.

Keep classification identifiers, keys, hashes, provenance and technical diagnostics in expandable Details. Preserve access to the original LLM recommendation; distinguish it from the person’s planned change.

5. Explain incomplete states

For the state Aaron encountered—merge planned, with no mappings accepted—show an actionable explanation such as:
This merge is not ready to save. Review the Name and Cost Center mappings, or undo the merge.

Keep the original diagnostic available under Details. Apply this explanation only when that specific cause is established; other refusals need their own accurate explanation.

Save must continue to refuse when validation fails. A blocked save must retain the reviewer’s decisions.

6. Behaviour and scope

This is a draft-review presentation change. Preserve existing merge, acceptance, attribution, save and replay rules, along with file formats.

The approved saved-SDD relationship view remains outside this change. U5’s recorded pass stands. Split behaviour remains unchanged and its Owner UAT is still pending.

7. Acceptance checks

Using the existing fixture, demonstrate that:
1. Before merging, the two things and their associated fields are distinguishable.
2. After merging, one planned thing visibly has both fields attached.
3. The page explains the merge without requiring t1, t2 or an error code.
4. Merging alone creates no mapping acceptance.
5. The incomplete-state explanation accurately describes the blocker.
6. Reviewing mappings updates the structure and save status consistently with the engine.
7. Undo restores the separate groups and follows existing decision behaviour.
8. Keyboard users can inspect the same structure and operate its controls.
Extend the existing independent scenes and run the affected checks, followed by the required gates on the final candidate.

Return a pinned candidate, a concise change report and the specific U4 steps to repeat. U4’s grouping change was observed; its usability has not passed.
