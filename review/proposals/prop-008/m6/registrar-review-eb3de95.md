# The registrar's review of `eb3de95` (2026-12-13)

Recorded by the orchestrator, an agent (Claude), at the registrar's direction. The text below is the registrar's,
verbatim. Each role's response goes in its own file in this folder: `spec.md`, `generator.md`, `builder.md`,
`judge.md`, `repeat.md`, `orchestrator.md`.

---

The progress is substantial, but M4 and M5 are not accepted yet. Merge and release approval remain held. Apply the following decisions and corrections within prop-008.

1. F1: keep a known thing active when this act validly accepts it again.

An accepted mapping that names the known thing keeps that thing under its existing key. Removing its former columns must not also retire it when an accepted current mapping still names it.

A mention in a reply alone is insufficient. Preserve the distinction between re-accepting a previously active thing and resurrecting an already retired key. Add witnesses covering both outcomes, and require things and retiredThings to remain disjoint.

2. Fix the page’s save sequence; do not defer it as a general limitation.

The reviewer independently reproduced this case:
- Open minimal/sdd-things.jsonld, then minimal-organization-v2.json.
- Reconsider Organization and check a reply covering Organization and Cost Center, naming the existing known things.
- Accept Organization, then Cost Center at a different time.
- The service accepts the combined decisions and writes a valid SDD. The page refuses with E-ACC-MISMATCH because an intermediate save step has already removed the known Cost Center thing.
This is a supported review sequence. Fix the page’s sequencing while preserving each decision’s proposal, person and time. Do not weaken --known binding or invent attribution to make it save.

Turn all three reported save-sequence limitations into executable cases. Valid combinations must save the decisions made; invalid combinations must give a specific reason and recovery path.

3. Close the refusal-message and reply-identity questions.
- Keys are quoted source data everywhere, including inside Go to links.
- Every refused save must explain its actual reason beside Save.
- When the refusal has no key, place its explanation on the failing act’s block and link there.
- Identical checked replies in the same context are the same reply; re-pasting must preserve their acts.
- A different reply does not inherit an earlier reply’s acts by matching ids or evidence.
- Keep an earlier block when an act still needs it, explain why it remains, and provide the existing controls to clear that act.
Extend V-O1 to compare exported acts with the actions performed, including their targets, names, times and clearing actions. The missing-confirmation-act mutant should then be caught by that property as well as the scenes.

4. Make Reject thing’s scope explicit.

Reject the type and attributes currently about that thing, using the established per-item rules.

Connected reference and containment mappings whose either endpoint is that type must be reconsidered. Reconsidering them does not itself record a rejection of their meaning.

After a merge, use the resulting thing’s membership. Attributes moved to a separate thing by a split are outside the original thing’s reach. Cover incoming, outgoing and self-references, containments, merges and splits.

Also state V-O1’s existing exception for a relation choice that becomes unavailable after a new reply: clear it with the specified explanation.

5. Resolve the remaining service questions as follows.

| Finding | Direction |
|---|---|
| F2: attribute relation with an unmapped owner | Check the known range even though the missing owner prevents a domain check. An unresolved domain must not excuse a provably wrong range. Apply this consistently to saving and carrying. |
| F3: reference to a rejected type’s referent | Refuse the thing reference. It must not restore the rejected type or its referent indirectly. |
| F4: split moves the original key’s evidence | State that the key rule applies when the key is assigned, before splits. Later evidence movement does not rename it. |
| F5: missing merge-history target | Preserve sufficient retired history for mergedInto to resolve. Preserving history must not restore an active mapping. Add a regression for a merge survivor subsequently dropped from active things. |

6. Close OO-4 through OO-8.

Use distinguishable sections for checked replies. Show an accepted item with the proposal it was accepted on; otherwise use the latest validated proposal covering it. Show each item once.

Give references and containments a clear heading, and distinguish carried items. Put the merge result and its undo control on the survivor. Cancel and Escape perform no merge or split.

After an incompatible previous SDD blocks Build prompt, offer Start without previous SDD, explaining that it starts a fresh review. Protect existing unsaved work before clearing it.

Add the missing different-contract witness for R-S41. Make version refusals correctly identify previous or known, and specify C-S3’s source-format detail.

7. Complete the actual acceptance gates.

At eb3de95:
- No workflow invokes H-S1.
- h-s1.sh records child failures and log sizes without making them fail the script.
- Release verification still invokes the older v-o.mjs, rather than v-o10.mjs.

Wire the correct checks into CI. H-S1 must fail on failed child checks, a failed guard control or network attempts. Keep incomplete coverage distinguishable from passing coverage.

Preserve the initial sample-2 failures. Exercise their repair workflow separately and report whether it reaches a validated, reviewable result; answer-key scores alone do not establish that.

Bring back the corrected build, independent witnesses and judge results, with no unexplained failures or weakened assertions. Include a short hands-on checklist for the remaining UX judgements.

The rc.3 save-reason readability check remains passed; its Go to and notice-clearing hand checks remain open. This reply authorizes continued correction work, not merge or release.
