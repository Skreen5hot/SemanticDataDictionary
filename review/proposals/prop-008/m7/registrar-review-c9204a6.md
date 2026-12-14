# prop-008 M7: the registrar's review of `c9204a6` and rulings on Q-M7-1 to Q-M7-3 (2026-12-14)

Recorded verbatim by the orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar and product
owner. The review answers `m7/orchestrator.md` §5 and `m7/spec-open-questions.md` on `prop-008` at `c9204a6` (page
`b7a1c04f`). It authorizes further correction work only: **not M4/M5 signoff, not merge, not release.**

In short:
- Q-M7-1: option A, extended to splits and confirmations made on known things.
- Q-M7-2: option A, with the effective-referent clarification.
- Q-M7-3: option B, not the recommended A.
- A new Reject thing defect (§3 of the review, J-M7-3 here).
- §5's gaps and §6's hands-on pack.

---

Builder—

I reviewed `c9204a6` and independently rebuilt the candidate: its bytes match `b7a1c04f…82eb`. The schema/SHACL judge passes **598 checks**, and the registry, citations, witness digests and independent report checker pass. The earlier save and attribution fixes still hold.

**M4/M5 signoff, merge and release remain held. I reproduced both reported failures and found another Reject thing defect. Apply the following corrections.**

**1. Q-M7-1: choose A—retain the originating section.**

Keep the section where the merge was made while that merge stands. Its authoritative note, undo and confirmation must remain there; other appearances link to it.

Apply the same principle consistently to splits and confirmations made on known things. Do not produce empty duplicate `Split from` blocks in other sections. Clearing the last anchored act removes the section only when nothing else requires it.

Add independent coverage for known things appearing in several replies.

**2. Q-M7-2: choose A—with an important clarification.**

Determine a type’s referent from the proposal **currently shown for that type**:

- If accepted, use the reply it was accepted on.
- Otherwise, use the latest applicable validated reply.
- For an unchanged carried mapping, use the previous SDD.

A historical proposal must not make an unrelated current type rejectable. Preserve the control where the type remains accepted on A even after B arrives: A still governs that accepted mapping.

References and containments are reconsidered only when the targeted thing is the type’s effective referent.

**3. Fix the additional Reject thing defect across reply sections.**

The implementation currently takes the first matching block. That misses current attributes shown elsewhere.

I reproduced this using the minimal fixture:

- Open `minimal/sdd-things.jsonld`, then `minimal-organization-v2.json`; reconsider Organization and Name.
- Check reply A covering all three slots, with Name and Cost Center both about the known Cost Center thing.
- Accept Name.
- Check reply B with a different Cost Center rationale.
- Press **Reject thing** on the known Cost Center block in B.

**Actual:** Name is rejected, but Cost Center remains undecided.  
**Required:** both current attributes about that known thing are rejected.

Compute scope from current assignments across the review, rather than the first block. A known key identifies the same thing across replies; a reply-local id remains scoped to its report. Pin this case and its controls independently.

**4. Q-M7-3: choose B—distinguish merge intent from a determined result.**

While the saved survivor is undetermined, show neutral merge-intent text without asserting a saved key. Once current accepted or carried mappings determine the survivor, show exactly the key the save would write.

Update the affected scenes. Cover the transitions before acceptance, attributes accepted with the type undecided, and the type subsequently accepted or cleared.

**5. Close the remaining specification and verification gaps.**

- When both merge references are unresolved `{key}` references, report the earlier invalid key in the established code-unit order, independently of pair order. Test both orders.
- Correct the loose scene instructions. Distinguish controls being present, disabled and enabled.
- Make V-S9 test generation reproducible independently of wall-clock timing. Retain separate coverage of default timestamps and preserve the saved CI failure inputs as regressions.
- Repeat the mutant checks against the corrected candidate. Keep the earlier 17/17 result labelled as historical evidence.
- Automate the reported Relation-choice clearing transition that currently has only a hand check.
- Repair the inbox dependency bootstrap separately; it needs no new product ruling.

**6. Deliver a complete hands-on test pack.**

The candidate HTML is present locally, but Aaron’s checkout is still `prop-009`: the v3 guide and required fixtures such as `proposal-org-cc-known.txt` are absent, and the existing minimal SDD is version 3.

Provide one clearly labelled folder containing the corrected candidate, guide and all matching public fixtures, with hashes. Testing must not require switching branches or disturbing rc.3.

Keep v2 and v3 results separate. **A pass on the v3 page does not close rc.3’s outstanding Go to or notice-clearing checks.**

After these corrections, rerun the independent regressions, full browser properties and both GitHub workflows on the final commit. Bring back the candidate, evidence and updated hands-on pack.

**Continue correction work; no merge or release is authorized.**
