# SDD v3 user acceptance test: the primary walkthrough in project mode (about 34 minutes; this repeat about 13)

**For:** Aaron Damiano, registrar.
**From:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction). First written 2026-12-16 under
the direction of 2026-12-16 (`m8/registrar-direction-2026-12-16.md`). Rewritten 2026-12-18 for the candidate
`c00482d7`, which fixes the UAT-1 clarity blocker under the directions of 2026-12-18 (`m8/registrar-direction-2026-12-18.md`,
`-18b.md`, `-18c.md`). Revised 2026-12-19 for the candidate `15a1e422`, which adds the saved SDD's cards and directed
relationships (UAT-2) under the direction of 2026-12-19 (`m8/registrar-direction-2026-12-19.md`), and the part U5.
**Record:** this is a **v3** record. The v2 (rc.3) record is `project/RC3-CHECK.md` on branch `prop-009`. A pass
here does not close rc.3's open Go to and notice-clearing checks.

This walkthrough does not repeat the automated suite; the independent judge runs that. It asks whether you can:
1. tell the proposals from your own decisions;
2. complete and save a review with clear attribution;
3. recover from a mistaken decision and from a refused save;
4. understand what reconsidering, merging, splitting and rerunning do;
5. read a saved SDD: which nodes each relationship connects, in which direction, and who accepted it.

## What changed since `c00482d7`, and what to do now

The read-only view of a saved SDD now begins with **Saved record types**: one card per record type, with **Saved
value** and **Accepted by**, and its relationships, each reading `{field}: {source} → {relation} → {target}`, with both
ends as links. Then **Relationship index** lists the same rows. The review (prompts, replies, items) follows,
unchanged, except that each reference and containment item now begins with its row. Keys, CURIEs and provenance are
under **Details**. Drafts are unchanged.

**Do U5 (new, about 6 minutes) and U4 (still pending), from clean copies of the projects.** U1–U3 need not be
repeated: the change does not reach a draft. The judge's checks of the draft pass unchanged on this page, with the same
totals as on `c00482d7`. The one place U1–U3 show a saved SDD, U2 step 2, now shows the cards first (its expected text
below says so).

Until you rule on UAT2-Q1 to Q5 (`m8/spec.md`, the UAT-2 addendum), the page follows the recommendations. The one you
will see is Q1: `Manager: Person → is supervised by → Person, in the Manager role`.

## What changed from `3f83be46` to `c00482d7` (UAT-1)

The page now shows each mapping as a **card**. This is the design you approved on 2026-12-18 (D1–D4 with your four
clarifications, and UAT1-Q5 option A):
- each card has a table with three columns: **LLM recommends**, **Previous SDD**, **Selected for saving**. Under each
  value it says where the value came from;
- **Accept** selects a value for saving and writes nothing. Each button has a line under it that says what it does;
- a containment appears in its contained type's card (`ct:ot:Blade Server` in **Blade Server**'s card);
- the card's **Save outcome** is a preview. It is worked out with Save's own check after your last change, writes
  nothing and records no decision. **Save SDD to project** checks again. `Nothing was saved.` now appears only after a
  press of **Save SDD to project** that was refused;
- a refused mapping lists what to review, in order: the type's classification first, then **Reject**, then **No
  relation** only as a statement of meaning. It also names the other mappings blocked by the same cause.

On `c00482d7` U1–U3 were to be repeated, and U4's texts were unchanged by UAT-1.

## The candidate (keep it fixed during the sitting)

| | |
|---|---|
| Page | `sdd-v3.0.0-candidate-15a1e422.html` in this folder |
| SHA-256 | `15a1e422db4880ca5dd583dab1d1df51b97660d559941318b247bddb34ad52eb` |
| Built from | prop-008 `71d05be` (`node tools/build-site.mjs`): `c00482d7` (the mapping card and save preview, UAT-1) with the saved SDD's cards and directed relationships (UAT-2) |
| Test projects | `projects/` in this folder: `uat-project-1-minimal` and `uat-project-2-it-assets` (public test data only; unchanged since `3f83be46`) |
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

1. **Fresh working copies (required).** `C:\Users\aaron\SDD-v3-UAT\` still holds your first sitting's drafts and
   saved SDD. Close any page that has a project open, then run in PowerShell:
   ```
   Remove-Item -Recurse -Force "$env:USERPROFILE\SDD-v3-UAT"
   Copy-Item -Recurse "$env:USERPROFILE\OneDrive\Documents\SemanticDataDictionary\dist\sdd-v3-uat-15a1e422\projects" "$env:USERPROFILE\SDD-v3-UAT"
   ```
   Use these copies, never this folder's `projects\` (that is the clean copy). Run the same two lines to start again at
   any time. Keep project folders out of `AppData`: Edge refuses them there ("can't open this folder because it
   contains system files"). They are also kept out of OneDrive, so no file is ever waiting to download.
2. **Never open your rc.3 project with this page.** v2 and v3 pages remember the last folder in the same place. If
   the page offers **Reopen …** for any folder whose name does not start with `uat-project-`, do not press it; use
   **Open project folder**. After the sitting, the rc.3 page may offer **Reopen uat-project-…**: do not press that
   either; open your rc.3 project with **Open project folder** as usual.
3. **Open the page.** In Edge, open `sdd-v3.0.0-candidate-15a1e422.html` from this folder (drag it onto Edge, or
   right-click it, **Open with**, **Microsoft Edge**). If Edge still has the old page open, close that tab first.
   - Expected: the heading **Semantic Data Dictionary** and, under **Project**, the button **Open project folder**
     (or **Reopen uat-project-…**, which is safe to press once the copies are fresh).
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

How to read a card: the top lines say, for each part of the mapping, what is **Selected** and where it came from;
**Current decision** says what you have decided; **Save outcome** says what a save would do now. The table below them
compares the three sources. **Details: keys, terms and provenance** is closed at first. It holds the keys and terms
behind the card; you do not need it for this walkthrough.

## U1. Proposals and your own decisions (about 7 minutes; project 1)

1. Click `Minimal Organization` under **SCHEMAS**, then **New SDD** in the pane. Press **Build prompt**. Paste
   `minimal/proposal-things.txt` and press **Check reply**. Leave **Your name** empty.
   - Expected: the reply's proposals are shown under **From the LLM's reply**, in **Things (2)**, and every item reads
     `undecided`.
   - Expected: under t1, a card **Organization**. Its first line reads `The acts on the thing t1 are on its block,
     above this card; they are not acts on this card's mappings.` In its table, **LLM recommends** holds the reply's
     values (`Reply 8b2e8bcb`), **Previous SDD** reads `No previous SDD is open.`, and **Selected for saving** reads
     `Nothing selected.`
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
   - Expected: the **Organization** card under **Carried from the previous SDD** has, in **Selected for saving**,
     `The previous SDD's value, carried. This is not a new acceptance.`, and in **Previous SDD**, `The acceptance by
     Aaron Damiano, 2026-10-27T18:00:00Z.`
   - This is a **rerun**: the previous SDD's decisions are carried; only what the schema changed is open.
3. Type your name. Read the line under **Reconsider** on `ot:Organization`, then press it.
   - Expected, under **Reconsider**: `Opens this type mapping for a new decision. Next: build a replacement prompt,
     then check the reply. Until you decide, the carried value stays selected.`
   Press **Build prompt**. Paste `minimal/proposal-org-cc-known.txt`, then **Check reply**.
   - Expected: **Things (2)**: two blocks, each reading `Known from the previous SDD`.
   - Expected: the **Organization** card in the reply's section reads `Reconsidering. The acceptance by Aaron Damiano
     from the previous SDD is what will be saved unless you decide again.`, with **Accept**, **Reject** and **Keep as
     carried**, each with a line saying what it does.
4. **Ask yourself:** can you tell what the LLM proposed, what was carried, what you have decided (nothing yet), and
   which value a save would record?

## U2. Complete and save, with attribution (about 5 minutes; continue in the same draft)

1. **Accept** `ot:Organization`. Wait a few seconds, change **Your name** to "Dana", and **Accept** Cost Center.
   - Expected: `ot:Organization` reads `Accepted by` your name and Cost Center `Accepted by Dana`. Name still reads
     `carried from the previous SDD` and `Accepted by Aaron Damiano`.
   - Expected: the **Organization** card's **Selected for saving** reads `Selected in this session from Reply
     94098c62 by` your name, and its **Save outcome** `If saved now, the type mapping is recorded as you selected
     it.` Nothing has been written yet.
2. Scroll to **5. Save** and press **Save SDD to project**.
   - Expected: `Saved to the project: sdd/sdd-<time>-<hash>.jsonld`. The pane shows the saved SDD:
     `SDD · Minimal Organization v2`, `read-only`, `Saved … by Dana, Aaron Damiano`, `current`; then `Saved record
     types (1)`: the **Organization** card, whose **Accepted by** reads your name and the time of step 1, and `No
     relationships mapped`; `Relationship index (0)`; then the review, with each item and who decided it (Cost Center
     is there, an attribute, not a card). In the sidebar the new SDD is `current` and the prepared one is under `earlier (1)`.
3. Look in the file: in File Explorer, open `C:\Users\aaron\SDD-v3-UAT\uat-project-1-minimal\sdd\` and open the
   newest `sdd-….jsonld` in Notepad (not the file beside it whose name ends in record.jsonld); or press **Download SDD** in the pane.
   - Expected: `ot:Organization`'s mapping and thing are by you, at the time of step 1. Cost Center's mapping and the
     thing `th:at:Organization/Cost Center` are by Dana, at the later time. Name is still by Aaron Damiano at
     `2026-10-27T18:00:00Z` (carried; that is the prepared SDD's time).
4. **Ask yourself:** before the save, could you tell on the page who decided what? After it, in the file?

## U3. Recover from a mistake and from a refused save (about 8 minutes; project 2)

1. Open project 2: press **⋯** at the top of the sidebar, **Open another folder**, choose
   `C:\Users\aaron\SDD-v3-UAT\uat-project-2-it-assets`, **Select Folder**, **Allow**.
   - Expected: the status bar reads `uat-project-2-it-assets · 2 schemas, 1 SDD, 0 drafts`; under **SDDS**,
     `Synthetic IT Asset Register 27 Oct · Aaron Damiano`, `current`.
2. Click `Synthetic IT Asset Register` under **SCHEMAS**, then **Rerun from current SDD**.
   - Expected: `52 of 52 decided` and `Previous SDD open: Synthetic IT Asset Register, 52 mapping(s), 0 open, 0
     retired.`
3. Type your name. **Reconsider** `ot:Server`. **Build prompt**, paste `full/proposal-server-ct.txt`, **Check reply**.
4. **Accept** `ot:Server` only. **Before you press Save**, find the **Blade Server** card in the reply's section (the
   one with **Accept**, **Reject** and **Keep as carried** under **Relationship to Server**).
   - Expected, at the top of the card: **Relationship to Server** `Recommended in Reply 8d7ad880: No relation
     Selected: Blade Server — continuant part of → Server Carried from the previous SDD: the acceptance by Aaron
     Damiano, 2026-10-27T18:00:00Z. This is not a new acceptance.`, and **Save outcome** `Save blocked by this card's
     containment. "continuant part of" relates continuant to continuant. Server's selected class, process, is not
     continuant, so "Blade Server — continuant part of → Server" cannot be saved.`, then `Preview: worked out with
     Save's own validation after your last change. Nothing is written, no decision is recorded, and no name or time
     changes. Save SDD to project validates again.`
   - Expected, under **Relationship to Server**: the line `Blade Server (Computer) — continuant part of → Server
     (process)`, then `Server's class: process, selected in this session from Reply 8d7ad880. The previous SDD has
     Computer.` with **Go to ot:Server**. Under the buttons, `Save blocked by this containment.`, the same reason, and
     `What to review, in this order:`
     1. `First, review Server's classification: …` (if process is not what you meant, **Clear decision** on Server's
        type mapping), with **Go to ot:Server**;
     2. `If Server's class stays process, this containment must be decided again …`: **Reject** it, `Or Accept Reply
        8d7ad880's No relation, but only if you judge that no relation holds between Blade Server and the Server that
        lists it. That is a statement of meaning, not a way to pass the check.`

     Then `Also blocked by the same cause:` `Hard Drive's relationship to Server` with **Go to ct:ot:Hard Drive**, and
     `Deciding only this containment does not unblock them.`
   - The words `Nothing was saved` appear nowhere yet: nothing has been pressed.
5. Scroll to the end and press **Save SDD to project**.
   - Expected: nothing is saved (the sidebar still has one SDD). A box `Nothing was saved.` appears at the bottom.
     Scroll to the end of the pane: beside **Save SDD to project**, exactly: `Nothing was saved. ct:ot:Blade Server:
     The range of bfo:BFO_0000176 (continuant part of) does not admit ot:Server, whose referentClass is
     bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again. (E-ACC-RANGE; its row is on the
     item.)` with the link **Go to ct:ot:Blade Server**.
   - Known (layout): right after the press, the box and the status bar can cover part of the notice until you scroll
     to the end.
   Press the link. Expected: the page moves to `ct:ot:Blade Server`, whose problem row has the same message.
6. **Reject** `ct:ot:Blade Server`. Expected: the notice goes, and the item reads `Rejected by` your name.
   - Expected: **Hard Drive**'s relationship to Server still reads `Save blocked by this containment.`, as Blade
     Server's card said in step 4: it has the same cause. Leave it.
7. Treat that **Reject** as a mistake: press **Clear decision** on `ct:ot:Blade Server`.
   - Expected: it reads `Carried. The acceptance by Aaron Damiano from the previous SDD is what will be saved.`, with
     **Accept**, **Reject** and **Keep as carried**.
   - Expected, in the card's table under **Relationship to Server**: **LLM recommends** `No relation` (`Reply
     8d7ad880`); **Previous SDD** `continuant part of` (`The acceptance by Aaron Damiano, 2026-10-27T18:00:00Z.`);
     **Selected for saving** `continuant part of` (`The previous SDD's value, carried. This is not a new
     acceptance.`). The **Save outcome** is again `Save blocked by this card's containment. …`.
8. **Ask yourself:** was it clear, before and after the press, why nothing would be saved, where to go and what to
   review first? At step 7, could you tell what the mapping means and which value a save would use (the point UAT-1
   raised)? How to undo a decision?

## U4. Merging and splitting (about 7 minutes; project 2) — still pending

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

## U5. The saved SDD's relationships (about 6 minutes; project 2)

It opens project 2's prepared SDD only, and changes nothing. Note the status bar before step 1.

1. Open project 2 (as in U3 step 1, or with **Open project folder** if it is the first project you open), then click `Synthetic IT Asset Register 27 Oct · Aaron Damiano` under **SDDS**.
   - Expected: the pane `SDD · Synthetic IT Asset Register`, `read-only`. First `Saved record types (10)`, one card per
     record type, then `Relationship index (7)`, then the review (**Prompts**, **Replies and checks**, **Items**) as
     before.
2. **Person.** Find the card **Person**.
   - Expected: a table with **Saved value** and **Accepted by**: `Information classification` `Descriptive Information
     Content Entity` and `Describes` `Person (Person)`, each `Aaron Damiano, 2026-10-27T18:00:00Z`.
   - Expected, under `Relationships between the things described`:
     - `Outgoing (2)`: `Department: Person → is affiliated with → Organization` and `Manager: Person → is supervised by →
       Person, in the Manager role`;
     - `Incoming (2)`: the same Manager row, and `Owner: Hardware → is used by → Person`.
   - Press **Organization** in the Department row. Expected: the page moves to the **Organization** card, whose
     `Incoming (1)` holds the same Department row.
3. **Hardware.** Find the card **Hardware** (`Describes` `Hardware (Material Artifact)`).
   - Expected: `Outgoing (2)`: `Owner: Hardware → is used by → Person` and `Location: Hardware → located in →
     Location`; `Incoming (1)`: `Installed On: Software → generically depends on → Hardware`.
   - The Owner row shows the relation as saved. Whether "is used by" is right for a field named Owner is a separate
     review finding (`m8/ISSUES.md`); this step asks only whether the row says clearly what was saved.
4. **Blade Server.** Find the card **Blade Server** (`Describes` `Blade Server (Computer)`).
   - Expected: `Outgoing (1)`: `Containment: Blade Server → continuant part of → Server`.
   - Press **Server** in that row. Expected: the page moves to the **Server** card (`Describes` `Server (Computer)`),
     not to Blade Server or Laptop, which are Computer too. Its `Incoming (2)` holds the Blade Server and Hard Drive
     containments.
   - The cards **Laptop** and **Scan Event** read `No relationships mapped`.
5. Open one row's **Details: keys, terms and provenance**. Expected: the keys and CURIEs, for example `Key:
   ct:ot:Blade Server`, are there and nowhere else on the card.
6. Scroll to `Relationship index (7)`. Expected: the seven rows above, each once, with the same text and links. In the
   review's **Items**, each reference and containment item now begins with its row.
7. Expected: the status bar's counts are as they were before step 1 (on clean copies, `uat-project-2-it-assets · 2
   schemas, 1 SDD, 0 drafts`). Opening and navigating wrote nothing.
8. **Ask yourself:** can you tell, for Person, Hardware and Blade Server, which nodes each relationship connects, in
   which direction, and who accepted it? Did each link land on the node you expected?

## Known issues (outside this walkthrough)

These are disclosed and are not reached by the steps above unless a step says so. The full list is `m8/ISSUES.md`.
- Seven open questions await your decision (`m8/ISSUES.md` §3). They concern multi-reply chains of merges, splits and
  confirmations, and a carried item that a merge reopens (Q-M8-13: the page says the carried acceptance will be saved;
  the save writes it open).
- The review under a saved SDD's cards keeps the earlier item form (CURIEs first, as before UAT-1); the cards above it
  are the readable form. This preserves the historical review, as directed.
- A card's table heading reads `What a {type} record is` whatever the type's first letter, so U1 and U2 show `What a
  Organization record is` (wording; routine fix in the next builder round).
- Two splits of one thing in one section leave two identical empty `Split from` blocks (O-Q1).
- Clearing a merge while a split of one of its things stands can leave the save refused until the split is cleared
  (P-Q1).
- Saving U4's second draft (a split of t11, then **Reject thing** on t11) is refused with `E-ACC-THING-ACT`.
  The notice reads `Nothing was saved. A merge, split or confirmation of these decisions names no thing of this act in
  a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the split.)` with **Go to the split**, and the row is on
  the `Split from t11` block. The refusal is correct, but the message names neither the thing nor the remedy
  (**Clear decision** on the `Split from` block): Observation A in `m8/ISSUES.md`.
- In project mode, right after a refused save, the `Nothing was saved.` box and the status bar can cover part of the
  notice until you scroll to the end (layout).
- The single-file page (**Schema** and **Previous SDD** pickers) is not shown in Edge, so it is not part of this
  walkthrough; the judge's scenes cover it.

## If the candidate is replaced

Each replacement names which of U1–U5 its changes can reach. Only those need repeating. A change to text the
walkthrough does not show needs none. Use clean copies of the projects for any repeat (step 1 of "Before you start").

## How this guide was checked

- **2026-12-16 on `7872cf8a` and 2026-12-17 on `3f83be46`**, by the orchestrator, in Microsoft Edge 159.0.4402.55
  on this PC, with a fresh profile (yours was not touched), on the page opened from the pack folder: the launch
  (**Open project folder**, the Windows dialog, **Allow**, the sidebar and status bar), **Open another folder**,
  **Reopen** after a reload, and every step of U1 to U4 on copies of these projects. The native dialog and Edge's
  prompt were driven through Windows UI Automation, and the page through Edge's DevTools port. That run also showed
  that Edge refuses project folders under `AppData`.
- **2026-12-18 on `c00482d7`**, by the orchestrator: every step of U1 to U4 replayed in Chromium (Playwright, headless)
  on copies of these projects, regenerated and checked byte-identical to `projects/`. The projects were held in the
  browser's own storage, and a stand-in for the folder dialog returned them. Every expected text above for U1–U3 is
  what this page showed in that replay. The U4 texts were the same as on `3f83be46`. The launch code is unchanged
  since `3f83be46` (the changes are in the review pane's rendering, Go to and Save), so the Edge launch check above
  still applies.
- The judge's final run on `c00482d7` (`m8/judge.md` §S9): every acceptance check (H-O1 110/110, H-O3 20/20), the
  repros of J-M8-7, J-M8-8 and J-M8-9, and all 14 recorded sets of V-O (3,163,430 checks, 0 failures) pass; the
  control is still caught.
- **2026-12-19 on `15a1e422`**, by the orchestrator, in the same way: every step of U5, U2 (to its step 2) and U3–U4
  replayed; every expected text of U5 and U2 step 2 is what this page showed, and U3–U4 showed the same texts as on
  `c00482d7`. The launch code is again unchanged (UAT-2 changes only the saved SDD's view).
- The judge's full run on `15a1e422` (`m8/judge.md` §W): H-O3 25/25, with its own scenes for UAT-2 (W-PRJ-Δ17 to Δ21:
  all seven relationships, both ends by key, cards and index agreeing, 16 links by click and by Enter, nothing written);
  H-O1 110/110; V-O on all 14 sets with exactly the totals of `c00482d7` (3,163,450 checks, 0 failures), so no draft
  behaviour moved; the control is still caught.
- **GitHub, on prop-008 `3ac1f83`** (this page, rebuilt there byte for byte): acceptance (H-S1, H-O1–H-O3) and release
  verification (V-S1–V-S10; V-O1–V-O3, 300 random sessions each) all pass. Earlier runs on this candidate found only
  harness defects (`m8/judge.md` §T, §U, §X, §Y), each fixed.

## Results form (v3 UAT, page `15a1e422…52eb`)

| | |
|---|---|
| Date; page hash matched `15a1e422…52eb` (yes / no); working copies reset (yes / no) | |
| Setup: page opened in project mode; both projects opened with Open project folder and Allow (yes / no); notes | |
| U1: proposals, carried decisions and your own decisions told apart; the value a save would record clear (yes / no / partly); notes | |
| U2: saved file attributes each decision to the right person and time (yes / no); clear on the page? | |
| U3: preview before Save, refusal and review order understood; Go to worked; mistake undone; step 7 clear (yes / no); notes | |
| U4: merge, split and Reject thing understood and undone (yes / no); notes | |
| U5: for Person, Hardware and Blade Server, which nodes each relationship connects, its direction and who accepted it are clear; links landed right (yes / no / partly); notes | |
| Anything that differed from an expected text, any error | |
| Anything confusing, and how much it matters (blocker / should fix / acceptable) | |
| UAT-1 resolved (yes / no / partly) | |
| UAT-2 resolved (yes / no / partly) | |
| Overall: accept for release, subject to the open questions (yes / no / with conditions) | |
| Time taken | |
