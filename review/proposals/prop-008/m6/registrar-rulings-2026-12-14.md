# prop-008 M6: the registrar's rulings on the open questions (2026-12-14)

Recorded verbatim by the orchestrator (Claude, an agent) at the registrar's direction. The rulings answer
`spec-open-questions.md` and `orchestrator.md` §5 on `prop-008` at `f4965e3` (page `96c1b02e`). They authorize one
correction round only: not M4/M5 signoff, not merge, not release.

---

Proceed with one correction round under the decisions below. M4/M5 signoff, merge and release approval remain held.

The reviewer independently confirmed the page hash, the active/retired correction, and the save-sequence fix—including separate people and times for individual decisions. The schema/SHACL judge passed 588 checks. The remaining failures must be resolved before acceptance.

Apply these rulings:
1. Q-D1 — Option C. A rejected type takes its referent with it. If an accepted attribute would preserve that referent, refuse the save with E-ACC-ABOUT, whether or not it has a confirmation. Cover reply referents, information-content referents and known referents, with valid controls.
2. Q-D2 — Option A. Check newly pasted replies against the current prompt set and its applicable repair prompts. Do not silently use replaced prompts. Preserve earlier checked replies and their acts. Byte-identical CheckReports remain the same reply.
3. Q-D3 — Option A. Require a name before Accept, Reject, Accept all, Confirm assessed, Merge, Split and Reject thing. Give a visible explanation beside disabled controls. Preserve the existing rules permitting unnamed Reconsider, Keep as carried and Clear decision acts. Never replace an earlier act’s missing attribution with the saver’s name or time. Saving previously attributed decisions must preserve their original attribution.
4. J-M6-6 — Option C. Fix the duplicate block. Show the later reply’s known thing by its key, with an explanation and Go to the merge link. Its appearance must not inherit another reply’s identity or confirmation. Keep the merge note, undo and confirmation on the authoritative survivor block. When a known survivor appears in several replies, anchor that authoritative note in the section where the merge was made; other appearances link there.
5. Covering-report tie — Option A. Among reports with the same highest round, the first supplied wins. An explicit per-entry report overrides that default. Add witnesses with the supplied order reversed.
Close the smaller specification points:
- Record one act per committed null-equivalents text change, with its person and time—not one per keystroke. Saving must commit any pending edit.
- Malformed null-equivalents are E-USAGE before coverage failures. State their precedence and test combined faults.
- For a refused merge containing an unresolved reference, the specific unresolved-reference clause determines the error key; the pair’s earlier-key rule applies when both references resolve.
- Keep notRecorded. Any valid supported workflow reaching it remains a defect, not an accepted limitation.
- Keep C-S5 faithful to its CheckReport. Do not insert R-S35 wording that claims final accepted SDD classes. Record richer diagnostics about proposed classes as a separate follow-up.
Verification and delivery:
- Retain the generator/builder/judge separation for new witnesses and checks.
- Rerun the complete affected suites, the recorded failing seeds, and the full V-O run at n = 300, including the fixed session-105 harness case.
- Run acceptance and release verification through GitHub Actions on the branch before merge, including full H-S1 in the container with networking disabled.
- Record results against the final commit and page hash. Failures and incomplete runs must remain visible.
Provide a separately named v3 HTML candidate and its SHA-256 for Aaron’s hands-on review. His current local dist/index.html is still rc.3 (47a82a54…). Keep the v2 and v3 test records distinct.

The remaining human checks concern attribution clarity, refusal/recovery guidance, and reply/merge/Reject thing organisation. The rc.3 Go to and notice-clearing checks remain open; carry forward the earlier recorded passes.

Bring the corrected candidate and evidence back for review. This authorizes correction work only; it does not authorize merge or release.
