# SDD v3 user acceptance test: the primary walkthrough in project mode (about 28 minutes)

**For:** Aaron Damiano, registrar.
**From:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction), 2026-12-16, under the
direction of 2026-12-16 (`m8/registrar-direction-2026-12-16.md`). Revised the same day for Edge's project mode, with
prepared test projects; every step below was run in Microsoft Edge 159 on this page, launch steps included (see
"How this guide was checked").
**Record:** this is a **v3** record. The v2 (rc.3) record is `project/RC3-CHECK.md` on branch `prop-009`. A pass
here does not close rc.3's open Go to and notice-clearing checks.

This walkthrough does not repeat the automated suite; the independent judge runs that. It asks whether you can:
1. tell the proposals from your own decisions;
2. complete and save a review with clear attribution;
3. recover from a mistaken decision and from a refused save;
4. understand what reconsidering, merging, splitting and rerunning do.

## The candidate (keep it fixed during the sitting)

| | |
|---|---|
| Page | `sdd-v3.0.0-candidate-7872cf8a.html` in this folder |
| SHA-256 | `7872cf8ae2981c998805c1c95d11595e16f33418dff1888d2b6c8e1c9ae1da4e` |
| Built from | prop-008 `7090d96` (`node tools/build-site.mjs`); unchanged at `116cde0` and later |
| Test projects | `projects/` in this folder: `uat-project-1-minimal` and `uat-project-2-it-assets` (public test data only) |
| Replies and schema | `fixtures/` in this folder: public test files only |
| Hashes | `SHA256SUMS.txt`; in PowerShell, `Get-FileHash <file>` |

In Edge the page opens in **project mode**: it shows **Open project folder** and no **Schema** or **Previous SDD**
pickers. A project cannot take a previous SDD from outside it, so U1 and U3 use prepared projects whose current SDD is
already the previous SDD they need:
- `uat-project-1-minimal`: the Minimal Organization schema and its current SDD, accepted by Aaron Damiano (byte for
  byte the witness `minimal/sdd-things.jsonld`);
- `uat-project-2-it-assets`: the Synthetic IT Asset Register schema and its current SDD, accepted by Aaron Damiano
  (byte for byte the witness `full/sdd.jsonld`), and the Minimal Organization schema with no SDD.

They were made with the candidate's own project code (`m8/uat-projects/make-uat-projects.mjs`), which refuses to
write a project unless its SDD is byte-identical to the witness.

"Paste X" means: open X from this folder's `fixtures/` in Notepad, copy all of it, paste it into the box under
**3. Reply** (its label is **Paste reply**). A difference from a quoted text is worth writing down.

## Before you start (about 3 minutes)

1. **Your working copies.** The two projects are ready in `C:\Users\aaron\SDD-v3-UAT\`. Use those, never this
   folder's `projects\` (that is the clean copy). To start again from clean copies at any time, close the page and run
   in PowerShell:
   ```
   Remove-Item -Recurse -Force "$env:USERPROFILE\SDD-v3-UAT"
   Copy-Item -Recurse "$env:USERPROFILE\OneDrive\Documents\SemanticDataDictionary\dist\sdd-v3-uat-7872cf8a\projects" "$env:USERPROFILE\SDD-v3-UAT"
   ```
   Keep project folders out of `AppData`: Edge refuses them there ("can't open this folder because it contains system
   files"). They are also kept out of OneDrive, so no file is ever waiting to download.
2. **Never open your rc.3 project with this page.** v2 and v3 pages remember the last folder in the same place. If
   the page offers **Reopen …** for any folder whose name does not start with `uat-project-`, do not press it; use
   **Open project folder**. After the sitting, the rc.3 page may offer **Reopen uat-project-…**: do not press that
   either; open your rc.3 project with **Open project folder** as usual.
3. **Open the page.** In Edge, open `sdd-v3.0.0-candidate-7872cf8a.html` from this folder (drag it onto Edge, or
   right-click it, **Open with**, **Microsoft Edge**).
   - Expected: the heading **Semantic Data Dictionary** and, under **Project**, the button **Open project folder**.
4. **Open project 1.** Press **Open project folder**. In the Windows dialog **Select where this site can save
   changes**, go to `C:\Users\aaron\SDD-v3-UAT\uat-project-1-minimal` and press **Select Folder**. Edge asks
   **Allow this site to edit files?**: press **Allow**.
   - Expected: the sidebar is headed `UAT-PROJECT-1-MINIMAL`; under **SCHEMAS**, `Minimal Organization 27 Oct`;
     under **SDDS**, `Minimal Organization 27 Oct · Aaron Damiano` with the badge `current`. The status bar reads
     `uat-project-1-minimal · 1 schema, 1 SDD, 0 drafts`.

How the page works in a project: click a row in the sidebar to open it in the main pane. On a schema, the pane's
button **New SDD** starts a fresh review; **Rerun from current SDD** starts one from the project's current SDD (the
"previous SDD"). (The small **+** on a schema row is a shortcut for **New SDD**; use the pane's buttons here.) A review in
progress is a **draft** (✎ in the sidebar); it is saved as you go ("Draft saved hh:mm:ss", bottom right). Its steps run
from **1. Open** to **5. Save**, which holds **Save SDD to project**. No reload is needed between parts.

## U1. Proposals and your own decisions (about 7 minutes; project 1)

1. Click `Minimal Organization` under **SCHEMAS**, then **New SDD** in the pane. Press **Build prompt**. Paste
   `minimal/proposal-things.txt` and press **Check reply**. Leave **Your name** empty.
   - Expected: the reply's proposals are shown under **From the LLM's reply**, in **Things (2)**, and every item reads
     `undecided`.
   - Expected: **Accept**, **Reject** and the thing acts are disabled, and the page says exactly: `Type your name in
     Your name first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge,
     Split and Reject thing are off until then.`
2. Press the **+** beside **SCHEMAS** and choose `minimal-organization-v2.json` from `fixtures\jira-assets\`.
   - Expected: a second schema row `Minimal Organization v2 · <time>`, open in the pane as `Schema · Minimal
     Organization v2`. The draft from step 1 now shows ⚠ `Its schema has a newer version.`; leave it.
   Press **Rerun from current SDD**.
   - Expected: `Previous SDD open: Minimal Organization, 3 mapping(s), 0 open, 0 retired.`; under **Rerun plan**,
     `Unchanged (2)` and `Changed (1)` (`at:Organization/Cost Center`). Under **Carried from the previous SDD**,
     `ot:Organization` and Name read `Accepted by Aaron Damiano`. Cost Center is undecided.
   - This is a **rerun**: the previous SDD's decisions are carried; only what the schema changed is open.
3. Type your name. **Reconsider** `ot:Organization`. Press **Build prompt**. Paste
   `minimal/proposal-org-cc-known.txt`, then **Check reply**.
   - Expected: **Things (2)**: two blocks, each reading `Known from the previous SDD`.
4. **Ask yourself:** can you tell what the LLM proposed, what was carried, and what you have decided (nothing yet)?

## U2. Complete and save, with attribution (about 5 minutes; continue in the same draft)

1. **Accept** `ot:Organization`. Wait a few seconds, change **Your name** to "Dana", and **Accept** Cost Center.
   - Expected: `ot:Organization` reads `Accepted by` your name and Cost Center `Accepted by Dana`. Name still reads
     `carried from the previous SDD` and `Accepted by Aaron Damiano`.
2. Scroll to **5. Save** and press **Save SDD to project**.
   - Expected: `Saved to the project: sdd/sdd-<time>-<hash>.jsonld`. The pane shows the saved SDD:
     `SDD · Minimal Organization v2`, `read-only`, `Saved … by Dana, Aaron Damiano`, `current`, and each item with who
     decided it. In the sidebar the new SDD is `current` and the prepared one is under `earlier (1)`.
3. Look in the file: in File Explorer, open `C:\Users\aaron\SDD-v3-UAT\uat-project-1-minimal\sdd\` and open the
   newest `sdd-….jsonld` in Notepad (not the file beside it whose name ends in record.jsonld); or press **Download SDD** in the pane.
   - Expected: `ot:Organization`'s mapping and thing are by you, at the time of step 1. Cost Center's mapping and the
     thing `th:at:Organization/Cost Center` are by Dana, at the later time. Name is still by Aaron Damiano at
     `2026-10-27T18:00:00Z` (carried; that is the prepared SDD's time).
4. **Ask yourself:** before the save, could you tell on the page who decided what? After it, in the file?

## U3. Recover from a mistake and from a refused save (about 7 minutes; project 2)

1. Open project 2: press **⋯** at the top of the sidebar, **Open another folder**, choose
   `C:\Users\aaron\SDD-v3-UAT\uat-project-2-it-assets`, **Select Folder**, **Allow**.
   - Expected: the status bar reads `uat-project-2-it-assets · 2 schemas, 1 SDD, 0 drafts`; under **SDDS**,
     `Synthetic IT Asset Register 27 Oct · Aaron Damiano`, `current`.
2. Click `Synthetic IT Asset Register` under **SCHEMAS**, then **Rerun from current SDD**.
   - Expected: `52 of 52 decided` and `Previous SDD open: Synthetic IT Asset Register, 52 mapping(s), 0 open, 0
     retired.`
3. Type your name. **Reconsider** `ot:Server`. **Build prompt**, paste `full/proposal-server-ct.txt`, **Check reply**.
4. **Accept** `ot:Server` only. Scroll to the end and press **Save SDD to project**.
   - Expected: nothing is saved (the sidebar still has one SDD). A box `Nothing was saved.` appears at the bottom.
     Scroll to the end of the pane: beside **Save SDD to project**, exactly: `Nothing was saved. ct:ot:Blade Server:
     The range of bfo:BFO_0000176 (continuant part of) does not admit ot:Server, whose referentClass is
     bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again. (E-ACC-RANGE; its row is on the
     item.)` with the link **Go to ct:ot:Blade Server**.
   - Known (layout): right after the press, the box and the status bar can cover part of the notice until you scroll
     to the end.
5. Press the link. Expected: the page moves to `ct:ot:Blade Server`, whose problem row has the same message.
6. **Reject** `ct:ot:Blade Server`. Expected: the notice goes, and the item reads `Rejected by` your name.
7. Treat that **Reject** as a mistake: press **Clear decision** on `ct:ot:Blade Server`.
   - Expected: it reads `Carried. The acceptance by Aaron Damiano from the previous SDD is what will be saved.`, with
     **Accept**, **Reject** and **Keep as carried**.
8. **Ask yourself:** was it clear why nothing was saved, where to go, and how to undo a decision?

## U4. Merging and splitting (about 7 minutes; still project 2)

1. Click `Minimal Organization` under **SCHEMAS**, then **New SDD**. **Build prompt**, paste
   `minimal/proposal-things.txt`, **Check reply**. Type your name.
2. **Merge with…** on t2, choose `t1`, **Merge**.
   - Expected: t1's block holds `t2 and t1 are to be merged; the key they will be saved as is not yet determined.`
     with **Clear decision**. t2's block is gone, and Cost Center is now under t1.
3. **Accept** Name, then Cost Center.
   - Expected: the note reads `t2 and t1 will be saved as th:at:Organization/Cost Center.`
4. **Clear decision** on the merge note. Expected: t2's block is back, with Cost Center under it.
5. Click `Synthetic IT Asset Register` under **SCHEMAS**, then **New SDD** (not Rerun). **Build prompt**, paste
   `full/proposal-things.txt`, **Check reply**. Expected: validated, and `Accept all 52 validated`. Type your name.
   **Split…** on t11, check `at:Hardware/Purchase Date`, **Split**.
   - Expected: a block `Split from t11` holds Purchase Date.
6. **Reject thing** on t11.
   - Expected: Purchase Cost reads `Rejected by` your name. Purchase Date, which moved with the split, stays undecided.
   - Do not save this draft: see the known issues.
7. **Ask yourself:** is it clear what a merge and a split do, what each **Reject thing** covered, and how to undo them?

The drafts made in each part stay in the sidebar (✎); leave them. They are in the test projects only.

## Known issues (outside this walkthrough)

These are disclosed and are not reached by the steps above. The full list is `m8/ISSUES.md`.
- Seven open questions await your decision (`m8/ISSUES.md` §3). They concern multi-reply chains of merges, splits and
  confirmations, and a carried item that a merge reopens (Q-M8-13: the page says the carried acceptance will be saved;
  the save writes it open).
- A "Go to the confirmation" link's text can name the wrong reply after a confirmation, a merge into another reply's
  thing, and a split there. The link goes to the right place; nothing saved is affected.
- One automated release run (CI on `116cde0`, browser session 152) failed on **Go to the confirmation** in a
  multi-reply case. Its classification is in `m8/ISSUES.md`; U1–U4 do not use that link.
- Two splits of one thing in one section leave two identical empty `Split from` blocks (O-Q1).
- Clearing a merge while a split of one of its things stands can leave the save refused until the split is cleared
  (P-Q1).
- Saving U4's second draft (a split of t11, then **Reject thing** on t11) is refused with `E-ACC-THING-ACT` and
  **Go to the split**. Seen while checking this guide; its classification is in `m8/ISSUES.md`.
- In project mode, right after a refused save, the `Nothing was saved.` box and the status bar can cover part of the
  notice until you scroll to the end (layout).
- The single-file page (**Schema** and **Previous SDD** pickers) is not shown in Edge, so it is not part of this
  walkthrough; the judge's scenes cover it.

## If the candidate is replaced

Each replacement names which of U1–U4 its changes can reach. Only those need repeating. A change to text the
walkthrough does not show needs none. Use clean copies of the projects for any repeat (step 1 of "Before you start").

## How this guide was checked (2026-12-16, by the orchestrator)

In Microsoft Edge 159.0.4402.55 on this PC, with a fresh profile (yours was not touched), on this page opened from this
folder:
- the launch: **Open project folder**, the Windows dialog, **Allow**, the sidebar and status bar above;
- **Open another folder**, and **Reopen** after a reload;
- every step of U1 to U4, on copies of these projects.

The native dialog and Edge's prompt were driven through Windows UI Automation, and the page through Edge's
DevTools port. All expected texts above are what the page showed, or the judge's scenes for this page. The run also
showed that Edge refuses project folders under `AppData`, and the two observations listed under the known issues.
Your working copies in `C:\Users\aaron\SDD-v3-UAT\` are fresh copies, not the ones used for the check.

## Results form (v3 UAT, page `7872cf8a…da4e`)

| | |
|---|---|
| Date; page hash matched `7872cf8a…da4e` (yes / no) | |
| Setup: page opened in project mode; both projects opened with Open project folder and Allow (yes / no); notes | |
| U1: proposals, carried decisions and your own decisions told apart (yes / no / partly); notes | |
| U2: saved file attributes each decision to the right person and time (yes / no); clear on the page? | |
| U3: refusal understood; Go to worked; mistake undone (yes / no); notes | |
| U4: merge, split and Reject thing understood and undone (yes / no); notes | |
| Anything that differed from an expected text, any error | |
| Anything confusing, and how much it matters (blocker / should fix / acceptable) | |
| Overall: accept for release, subject to the open questions (yes / no / with conditions) | |
| Time taken | |
