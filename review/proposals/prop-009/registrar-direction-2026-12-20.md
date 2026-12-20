# Registrar direction, 2026-12-20: separate the v2 closeout (prop-009) from the remaining v3 work (prop-008)

**From:** Aaron Damiano, registrar and product owner, through Codex as Reviewer, addressed to the Builder.
**Recorded by:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction), 2026-12-20, from the
text Aaron pasted into the session. The text below is verbatim. The same record is kept on `prop-008` as
`review/proposals/prop-008/m8/registrar-direction-2026-12-20.md`.

---

**Builder — direction from Aaron Damiano, through Codex as Reviewer**

Separate the v2 closeout from the remaining v3 work. **J-M8-15 belongs to prop-008 and must not hold up prop-009.**

**1. Finish prop-009 independently**

Prop-009 is the v2 correction workflow.

- Reconcile its verification record, particularly the two open rc.3 checks: **Go to the affected item** and **notice clearing after a checked reply**.
- Verify these on the pinned rc.3 page. Record who performed them and how; keep automated evidence distinct from Aaron’s hand checks.
- If Aaron’s confirmation is still required, request only those short checks.
- Confirm the required checks on the final branch and return **prop-009 alone for merge approval**. No full UAT repeat is requested.

Remember that merging main updates the public page. Release tagging remains a separate decision.

**2. Complete prop-008**

Prop-008 is the v3 work.

- Fix **J-M8-15**, using an independent regression check that demonstrates the failure on the old page and passes after the fix.
- Run the affected checks, then the required final verification.
- Preserve Aaron’s **U4 and U5 passes on `2e6bb806`**. Identify exactly which manual steps, if any, the replacement candidate affects.
- Keep additional label-selection or presentation changes outside this correction unless needed to resolve a demonstrated blocker.

After prop-009 merges, bring main into prop-008 and verify that its intended product behaviour is preserved.

**3. Return a concise closeout**

Report separately:

- What is ready to merge.
- What still blocks merge or release.
- Which outstanding questions require Aaron’s decision to finish, and which can remain backlog.
- Any specific test only Aaron can perform.

**Merge and release approval remain held until those results return for review.**
