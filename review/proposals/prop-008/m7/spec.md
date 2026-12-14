# prop-008 M7: the spec delegate's record (2026-12-14)

Written by Claude, an agent, the SDD spec delegate, at the direction of the orchestrator (Claude, an agent), who acts
for Aaron Damiano, registrar and product owner. Worktree `C:/Users/aaron/sdd-wt/m7spec`, branch `p8-m7spec`, from
`prop-008` at `47bf2e2`. Not pushed or merged.

## 1. What I read

- `review/proposals/prop-008/m6/registrar-rulings-2026-12-14.md`, in full.
- `spec/sdd-operator.md`: §4 (journeys), CV-O2 and CV-O3 in §5, RV-O1, §9 (G2, V-O1), §12, all of §13 and the
  end of §15.
- `spec/sdd-service.md`: R-S39's survivor rules, for Q-M7-1.
- `review/proposals/prop-008/m6/spec-open-questions.md`, for its form (Q-D3 and J-M6-6).
- `harness/UI-CONTRACT.md`: only a search for the scenes changed here. Its one mention, in the paragraph on the
  2026-12-14 rulings, still holds.
- Fixtures, read and not changed: the `"by"` names in `full/sdd-split.jsonld`, `minimal/sdd-round2.jsonld`,
  `minimal/sdd-org-merged-known.jsonld` and `minimal/sdd-merged-new.jsonld` (each one name throughout, "Aaron Damiano");
  `minimal/proposal-org-cc-known.txt` (its `things` is `[]`) and the KNOWN THINGS rule of
  `minimal/prompt-org-cc-known.txt`.

I did not read `src/`, `site/`, `aids/`, `tools/lib/`, `tools/oracle/`, any other part of `harness/`,
`m6/judge/`, `m6/judge.md` or anything under `m7/` other than the two files I wrote. The case for Q-M7-1 (V-O1
session 60) is as the orchestrator gave it to me.

## 2. Task 1: the three scenes the judge ran

The ruling on Q-D3, option A, disables **Split…** while **Your name** is empty. CV-O2 says Reconsider records "the
name in **Your name** at the act (which may be empty)". CV-O3 refuses to save an act held with no name. Each change
moves the typing of "Aaron Damiano" earlier and adds a dated note to the scene.

### W-PRO8-Δ3

Before: "… t11's block holds Purchase Date and Purchase Cost. **Split…** on t11 → the dialog `Split t11` … **Split** →
a block `Split from t11` holds Purchase Date. Type "Aaron Damiano"; **Confirm assessed** on t9; …"

After: "… t11's block holds Purchase Date and Purchase Cost. Type "Aaron Damiano"; **Split…** on t11 → the dialog
`Split t11` … **Split** → a block `Split from t11` holds Purchase Date. **Confirm assessed** on t9; …", followed by
the note *(Restated 2026-12-14 on the registrar's ruling on Q-D3, option A, …)*.

Outcomes:

- "t9's block has **Confirm assessed**" still holds. The control is shown before the name is typed, though disabled.
- `full/sdd-split.jsonld` still matches except `at`. Every `by` in it is "Aaron Damiano", which is now also the split's
  name. As issued, the split had no name, and CV-O3 would have refused the save.

### W-PRO8-Δ15

Before: "→ RV-O1(validated). **Split…** on t11, check Purchase Date, then **Cancel** … **Split** → a block `Split from
t11` holds Purchase Date. Type "Aaron Damiano"; **Reject thing** on t11 →"

After: "→ RV-O1(validated). Type "Aaron Damiano"; **Split…** on t11, check Purchase Date, then **Cancel** … **Split** →
a block `Split from t11` holds Purchase Date. **Reject thing** on t11 →", with a dated note.

Outcomes:

- The scene still tests **Cancel** and Escape, which now open an enabled dialog.
- `Rejected by Aaron Damiano` on Purchase Cost and on Purchase Date still holds.
- The save still equals `full/sdd-split.jsonld` except `at`.

### W-PRO8-Δ16

Before: "→ `Changed (1)`. **Reconsider** `ot:Organization`; **Build prompt** … then confirm.`). Type "Aaron Damiano";
**Confirm assessed** on the known block."

After: "→ `Changed (1)`. Type "Aaron Damiano"; **Reconsider** `ot:Organization`; **Build prompt** … then confirm.`).
**Confirm assessed** on the known block.", with a dated note at the end of the scene.

Outcomes:

- The export's "each with "Aaron Damiano" and its click's time" now holds for the Reconsider as well. As issued, the
  Reconsider's name was `""`.
- No other outcome depends on when the name is typed. The Reconsidering text names the previous SDD's acceptor, and no
  SDD records a name for a Reconsider.
- `minimal/sdd-org-merged-known.jsonld` (all "Aaron Damiano") still matches except `at`.

## 3. The other scenes and witnesses I checked

I checked §4's journeys, every scene in §13, and G2 and V-O1 in §9.

### Changed in the same way, each with a dated note

| Scene | Before | After | Why |
|---|---|---|---|
| W-JO2 (J-O2 step 7) | "(7) Accept ×3, save → equals `minimal/sdd-round2.jsonld` …" | "(7) Type "Aaron Damiano"; Accept ×3, save → …" | No step typed a name before the Accepts, and the expected SDD's acceptances are by "Aaron Damiano". |
| W-PRO1-Δ4 | "Accept all three, then click **Reject** on Cost Center → … `Rejected by Aaron Damiano`" | "after W-JO1 step 4, type "Aaron Damiano"; Accept all three, then …" | The scene named no start and no typed name, but shows the name. |
| W-PRO3-Δ3 | "W-JO1 steps 1–4; Accept Organization and Name, Reject Cost Center" | "W-JO1 steps 1–4; type "Aaron Damiano"; Accept Organization and Name, …" | W-JO1 steps 1–4 type no name. |
| W-PRJ-Δ1 | "accept two items, wait for `Draft saved`, …" | "type "Aaron Damiano", accept two items, …" | The scene expects `Accepted by Aaron Damiano` and "the name field holds the typed name", but typed none. |
| W-PRJ-Δ16 | "W-JO1 steps 2–5 with the paste `minimal/proposal-things.txt`; with **Your name** empty, **Merge with…** …" | "W-JO1 steps 2–4 with the paste …" | Step 5 types "Aaron Damiano" and accepts ×3. After it, the name was not empty for the Merge, and the scene accepted ×3 again. |

I also added one paragraph to §15, after the 2026-12-14 rulings paragraph, recording these corrections and pointing
to Q-M7-1.

### Checked and not changed

- **W-PRO1-N, Δ1, Δ3, Δ5 to Δ8, Δ10, Δ11, Δ13 to Δ16, Δ19 to Δ26, Δ28 to Δ31:** each types a name before its first
  gated act, or follows a scene that does. W-PRO1-Δ10 already gives the Reconsider no name ("the reject with the name
  "Dana"").
- **W-PRO1-Δ9, Δ17:** Reconsider and Keep as carried with no name. Neither claims a name.
- **W-PRO1-Δ18:** Reconsider with no name. Its export says "the Reconsider and then the two Accepts, each with its key,
  the reply's report, its name and the time the SDD records". A Reconsider has no report and no time in the SDD, so I
  read "each" as the two Accepts, and the sentence claims no name for the Reconsider. Left unchanged.
- **W-PRO1-Δ27:** Reconsider with no name, and its export claims none.
- **W-PRO8-Δ11, Δ12, Δ17:** Reconsider with no name. W-PRO8-Δ12 claims "Aaron Damiano" only for the acts after it was
  typed. W-PRO8-Δ17 claims no name.
- **W-PRO8-N, Δ1, Δ2, Δ6 to Δ10, Δ13, Δ14:** a name is typed before each gated act.
- **W-PRO8-Δ4, Δ5:** a Relation choice only, or no act.
- **W-JO1, W-JO4, W-PRO1-Δ2, W-PRO3-N, W-PRO7-Δ2 (b):** no issue.
- **W-PRJ-N, Δ6, Δ9, Δ12, Δ15:** no issue.
- **W-PRJ-Δ2:** "each build an SDD" claims no name.
- **G2 and V-O1:** the 2026-12-14 sentence already draws the decide controls with **Your name** empty and expects no
  gated act.

### Noticed, outside this task, and not changed

W-PRO1-Δ12 (a) reads "W-JO1 steps 1–3 (3 items undecided); type "Dana"; **Accept** Name". Steps 1–3 paste no reply,
so no item can be accepted. The name is typed before the act, so this is not a naming issue. It probably means steps
1–4. I leave it for the orchestrator.

## 4. Task 2

Q-M7-1 is in `review/proposals/prop-008/m7/spec-open-questions.md`. It has three options:

- **A:** the section where a merge was made stays shown while the merge is held.
- **B:** the anchor moves to the latest section that shows the survivor. This is the page's present behaviour, as
  reported.
- **C:** a known thing a reply names counts as one of its things, for keeping its section.

I recommend A, stated separately in that file. CV-O2 is not changed for Q-M7-1.

## 5. Commit

On branch `p8-m7spec`: one commit, "M7 spec: three scenes typed the name after a gated act (Q-D3); Q-M7-1 drafted".
It holds `spec/sdd-operator.md`, `review/proposals/prop-008/m7/spec-open-questions.md` and this file. The commit's
hash is in the delegate's report to the orchestrator; a file cannot name the commit that contains it.
