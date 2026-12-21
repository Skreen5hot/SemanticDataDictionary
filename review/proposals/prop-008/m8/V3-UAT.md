# SDD v3 user acceptance test: the primary walkthrough in project mode (about 34 minutes; this repeat about 9)

**For:** Aaron Damiano, registrar.
**From:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction). First written 2026-12-16 under
the direction of 2026-12-16 (`m8/registrar-direction-2026-12-16.md`). Rewritten 2026-12-18 for the candidate
`c00482d7`, which fixes the UAT-1 clarity blocker under the directions of 2026-12-18 (`m8/registrar-direction-2026-12-18.md`,
`-18b.md`, `-18c.md`). Revised 2026-12-19 for the candidate `15a1e422`, which adds the saved SDD's cards and directed
relationships (UAT-2) under the direction of 2026-12-19 (`m8/registrar-direction-2026-12-19.md`), and the part U5.
Revised again 2026-12-19 for the candidate `2e6bb806`, which explains a merge in readable terms (UAT-3) under the U4
merge clarity direction (`m8/registrar-direction-2026-12-19b.md`), with U4 rewritten. Revised 2026-12-20 for the
replacement `5826d9b0` under the direction of 2026-12-20 (`m8/registrar-direction-2026-12-20.md`). Revised 2026-12-21
for the final candidate `19c068c2` under the direction of 2026-12-20 (second) (`m8/registrar-direction-2026-12-20b.md`).
**Record:** this is a **v3** record. The v2 (rc.3) record is `project/RC3-CHECK.md` on branch `prop-009`. A pass
here does not close rc.3's open Go to and notice-clearing checks.

This walkthrough does not repeat the automated suite; the independent judge runs that. It asks whether you can:
1. tell the proposals from your own decisions;
2. complete and save a review with clear attribution;
3. recover from a mistaken decision and from a refused save;
4. understand what reconsidering, merging, splitting and rerunning do;
5. read a saved SDD: which nodes each relationship connects, in which direction, and who accepted it.

## The final candidate `19c068c2` (2026-12-21): nothing to repeat

Your U4 and U5 passes on `2e6bb806` stand. `19c068c2` builds the decisions of the direction of 2026-12-20 (second):
- **Q-M8-13 (A):** a carried mapping that a merge or split will save open now reads `Open after the merge: …` or
  `Open after the split: …`, and is listed in **Build prompt**. **Undo** restores its carried status when you have made
  no new decision on it.
- **P-Q1:** **Undo merge** is disabled while a split that depends on the merge stands. The page explains this and tells
  you to undo the split first.
- **Q-M8-6 (C):** **Reject thing** follows what a save would write. It keeps an acceptance that maps the attribute to
  another thing.
- **Q-M8-3, Q-M8-4, Q-M8-7 and Q-M8-8 (A each), Y-Q1 (A: splits apply in the order made) and V-Q1** (the saved-view
  checks).
- **Narrower dialogs:** **Merge with…** offers only things of its own section's reply and the known things. A merge
  across two replies' sections is not offered (see Known issues). **Split…** lists only the items shown.
- **Not moved:** a split never reopens an attribute that the save would refuse to move. It keeps its carried text, and
  the save stays refused.

Each of these needs several replies or a previous SDD together with a merge or split that this walkthrough does not
make. **No step of U1–U5 needs repeating.** Three checks agree:
- the judge (§AP, §AR): a replay of U1–U5 on `ff4167b8` and `19c068c2` shows the same text at all 26 states, and no
  item reopened;
- the builder (§23, §24): U1–U5 are not reached;
- the orchestrator's replay on `2e6bb806` and `19c068c2` (`m8/replay-19c068c2/`): U3–U5 showed the same texts, and
  U1–U2 differed only in the saved file's name, which carries the time.

## The replacement `5826d9b0` (2026-12-20): nothing to repeat

Your U4 and U5 passes on `2e6bb806` stand. The replacement `5826d9b0` fixes three rare defects that the automated
checks found:
- **J-M8-15** and **J-M8-17:** a save-check row could be shown on the wrong thing's block.
- **J-M8-16:** a merged thing's fields could be listed out of order when one was carried from the previous SDD.

Each needs a previous SDD together with a merge or split that this walkthrough does not make. **No step of U1–U5
needs repeating.** Three checks agree on that:
- the judge (§AI, §AK);
- the builder (§22.6, §22.7);
- a replay of U1–U5 on both pages (`m8/replay-5826d9b0/`). U3, U4 and U5 showed the same texts on both pages, and U1–U2
  differed only in the saved file's name, which carries the time.

The rest of this guide describes the page as you tested it, and is unchanged for `5826d9b0` and `19c068c2`.

## What changed since `15a1e422` (UAT-3)

In a draft review, each thing now begins with its **planned structure**: the thing, by its description and class
(`an organizational unit (Organization)`), with the source fields that describe it attached, each with its decision
(`undecided`, `selected for saving by {name}`, `rejected by {name}`). The caption says whether the decisions yet support
saving it; nothing in the figure means a mapping is accepted or a file written. Ids such as `t1` and `t2`, CURIEs and
the LLM's raw evidence are under **Details: keys, terms and provenance**.
- **Merge with…** lists its choices by description and fields, says what merging means (a shared class is not
  enough), and that it accepts no mapping. After a merge the block shows **One planned thing:** with both fields, and
  beside it `Merge planned: … will describe the same …` with **Undo merge** (the former **Clear decision** of the
  merge, unchanged in effect).
- A save refused because the merge's things are not yet decided now says `This merge is not ready to save. Review the
  … mappings, or undo the merge.`, on the merge and beside **Save SDD**; the original check is under **Details: the save
  check's diagnostic**. Other refusals keep their own texts.
- Each mapping's comparison table, effect lines and details are now in its **review**, closed at first. Click the
  item's title, or its field in the structure, to open it (Enter works too); **Go to** and **Next undecided** open it
  for you. The card's top lines (Selected, Current decision, Save outcome) and every button stay in view.
- Five smaller defects found by the automated checks are fixed. None is on this walkthrough's path:
  - the Merge dialog now fits a small window;
  - the caption is right when a field is carried and reconsidered;
  - a known thing's lines keep `Known from the previous SDD` apart;
  - fields sharing a name are quoted name by name;
  - a Relation chooser now shows after a split and then a merge (`ISSUES.md`, J-M8-10 to J-M8-14).

For the sitting on `2e6bb806` (done 2026-12-19/20; U4 and U5 passed): **Do U4 only, from clean copies of the projects** (about 9 minutes). U5 passed and stands; the saved SDD's view did not
change. U1–U3 need not be repeated: their decisions and texts are the same, except that the comparison tables they
quote are now inside each item's review (open it by its title to see them).

Until you rule on UAT3-Q1 to Q5 (`m8/spec.md`, the UAT-3 addendum), the page follows the recommendations. The one you
will notice is Q1: every item's review is closed at first, not only those in a thing's block.

## What changed from `c00482d7` to `15a1e422` (UAT-2)

The read-only view of a saved SDD now begins with **Saved record types**: one card per record type, with **Saved
value** and **Accepted by**, and its relationships, each reading `{field}: {source} → {relation} → {target}`, with both
ends as links. Then **Relationship index** lists the same rows. The review (prompts, replies, items) follows,
unchanged, except that each reference and containment item now begins with its row. Keys, CURIEs and provenance are
under **Details**. Drafts are unchanged.

On `15a1e422` you were asked to **do U5 (new) and U4 (still pending), from clean copies of the projects**; U5 passed. U1–U3 need not be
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
| Page | `sdd-v3.0.0-candidate-19c068c2.html` in this folder |
| SHA-256 | `19c068c2f4a323fec5776d787a6f066cd76e38a43892bd5d7285ff68ed17cff6` |
| Built from | prop-008 `3026652` (`node tools/build-site.mjs`; prop-008 `05db801` rebuilds it byte for byte): `5826d9b0` with the decisions of 2026-12-20 (second) built; `5826d9b0` is `2e6bb806` (prop-008 `bf82236`, where U4 and U5 passed) with J-M8-15 to J-M8-17 fixed; `2e6bb806` is `15a1e422` (the mapping card and save preview, UAT-1; the saved SDD's cards and directed relationships, UAT-2) with the planned structure and readable merge (UAT-3) |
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
   Copy-Item -Recurse "$env:USERPROFILE\OneDrive\Documents\SemanticDataDictionary\dist\sdd-v3-uat-19c068c2\projects" "$env:USERPROFILE\SDD-v3-UAT"
   ```
   Use these copies, never this folder's `projects\` (that is the clean copy). Run the same two lines to start again at
   any time. Keep project folders out of `AppData`: Edge refuses them there ("can't open this folder because it
   contains system files"). They are also kept out of OneDrive, so no file is ever waiting to download.
2. **Never open your rc.3 project with this page.** v2 and v3 pages remember the last folder in the same place. If
   the page offers **Reopen …** for any folder whose name does not start with `uat-project-`, do not press it; use
   **Open project folder**. After the sitting, the rc.3 page may offer **Reopen uat-project-…**: do not press that
   either; open your rc.3 project with **Open project folder** as usual.
3. **Open the page.** In Edge, open `sdd-v3.0.0-candidate-19c068c2.html` from this folder (drag it onto Edge, or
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
compares the three sources; it is inside the card's **review**, which you open by clicking the card's title (new on
this page). **Details: keys, terms and provenance** is closed at first. It holds the keys and terms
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

## U4. Merging and splitting (about 9 minutes; project 2)

Parts 1–6 are the merge (the change to judge); parts 7–9 are the split, whose page is unchanged.

1. Click `Minimal Organization` under **SCHEMAS**, then **New SDD**. **Build prompt**, paste
   `minimal/proposal-things.txt`, **Check reply**. Type your name.
   - Expected: under **Things (2)**, two blocks, each beginning `Planned structure: the decisions below do not yet
     support saving it.` and `Each line shows which thing a source field describes. It adds no ontology relation.`
     The first shows `an organizational unit (Organization)` with the field `Name` `undecided`; the second
     `the cost center an organization is charged to (Organization)` with `Cost Center` `undecided`. No `t1`, `t2`
     or code is in view (they are under each block's **Details**).
2. On the second block (the cost center), press **Merge with…**.
   - Expected: the dialog `Merge the cost center an organization is charged to (Organization) with`, then `Merge only
     if both are the same thing. Sharing a class alone does not make two things the same thing.`, one choice
     `an organizational unit (Organization)` with `Fields: Name`, and `Merging accepts no mapping. You still decide
     each field on its own.`
   - Select the choice. Expected: `Merging says that the cost center an organization is charged to (Organization) and
     an organizational unit (Organization) are the same thing. Name and Cost Center will then describe one thing.`
   - Press **Merge**.
3. Expected: one block. Its figure reads `One planned thing:`, `an organizational unit (Organization)`, `the cost
   center an organization is charged to (Organization)`, with `Name` `undecided` and `Cost Center` `undecided`
   attached. Beside it: `Merge planned: Name and Cost Center will describe the same Organization.`, then `This merge is
   not ready to save. Review the Name and Cost Center mappings, or undo the merge.`, and **Undo merge** with `Undoes
   the merge: the two things and their fields are shown apart again. Your Accept and Reject decisions on the fields do
   not change.` Nothing reads `Accepted by`: the merge accepted nothing.
   - Using the keyboard, Tab to the `Name` field in the figure and press Enter. Expected: Name's review opens below,
     with **LLM recommends** `Proper Name` (`Reply 8b2e8bcb`), **Previous SDD** `No previous SDD is open.` and
     **Selected for saving** `Nothing selected.`
4. Press **Save SDD to project**.
   - Expected: beside the button, `Nothing was saved. This merge is not ready to save. Review the Name and Cost Center
     mappings, or undo the merge.` with **Go to the merge**, and a closed **Details: the save check's diagnostic**
     (it holds the original `E-ACC-THING-ACT` text). Every item is still undecided; nothing was lost.
5. **Accept** Name. Expected: `Name` reads `selected for saving by` your name; the explanation now reads `Review the
   Cost Center mapping, or undo the merge.` **Accept** Cost Center. Expected: the caption reads `Structure selected
   for saving: nothing is written until Save SDD to project.`, both fields read `selected for saving by` your name,
   the not-ready text is gone, and the merge status still reads `Merge planned: Name and Cost Center will describe the
   same Organization.` (Do not save; see the known issues on the saved label.)
6. Press **Undo merge**. Expected: two blocks again, as in step 1, but each field reads `selected for saving by` your
   name: undoing the merge kept your Accept decisions.
7. Click `Synthetic IT Asset Register` under **SCHEMAS**, then **New SDD** (not Rerun). **Build prompt**, paste
   `full/proposal-things.txt`, **Check reply**. Expected: validated, and `Accept all 52 validated`. Type your name.
   Find the block `the purchase of the equipment (Act of Purchasing)` (fields `Purchase Date`, `Purchase Cost`) and
   press its **Split…**; check `at:Hardware/Purchase Date`, **Split**.
   - Expected: a new block with `Purchase Date` attached, labelled `Split from t11` (the split's texts are unchanged
     and still use ids; see the known issues).
8. **Reject thing** on the purchase block.
   - Expected: Purchase Cost reads `Rejected by` your name and, in the figure, `rejected by` your name. Purchase Date,
     which moved with the split, stays undecided.
   - Do not save this draft: see the known issues.
9. **Ask yourself:** from the page alone, is it clear what the merge meant (two proposed things are the same thing),
   that it accepted nothing, why the save was refused and what to do, and how to undo it? Is the split still clear
   enough?

The drafts made in each part stay in the sidebar (✎); leave them. They are in the test projects only.

## U5. The saved SDD's relationships (about 6 minutes; project 2) — passed 2026-12-19; not repeated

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
- The seven questions of `m8/ISSUES.md` §3 are decided (direction of 2026-12-20, second) and built in `19c068c2`. A
  carried item that a merge or split reopens now reads `Open after the merge: …` or `Open after the split: …`, which is
  what the save writes.
- **Merge with… offers no thing from another reply's section.** It offers only things of the block's own reply and
  the known things. A merge across two replies' sections is a deferred capability. This narrows the settlement S2
  (V1, accepted 2026-12-21).
- **Attribute relations are not on the saved SDD's cards.** The saved SDD keeps every attribute's `relation`, but the
  cards and the `Relationship index` list only references and containments. The view shows an attribute relation only
  in the review below the cards (UAT2-Q3 A; recorded as a presentation limitation under the direction of 2026-12-20,
  second). U5's fixture has none.
- The review under a saved SDD's cards keeps the earlier item form (CURIEs first, as before UAT-1); the cards above it
  are the readable form. This preserves the historical review, as directed.
- A card's table heading reads `What a {type} record is` whatever the type's first letter, so U1 and U2 show `What a
  Organization record is` (wording; routine fix in the next builder round).
- Two splits of one thing in one section leave two identical empty `Split from` blocks (O-Q1).
- **Undo merge** is disabled while a split of one of its things stands. The page explains this and tells you to undo
  the split first (P-Q1, as decided).
- Editing a merge's label, and the other non-blocking presentation improvements listed in `m8/ISSUES.md`, are in the
  backlog.
- **The split is unchanged by UAT-3** (the direction keeps split behaviour as it is): its dialog reads `Split t11` with
  keys, its block `Split from t11`, and while a split is not yet saveable its block shows the technical save-check row
  (`E-ACC-THING-ACT · R-S39 — …`) in view (UAT3-Q4: other refusals keep that row for now).
- **A merge is saved under its survivor's key and label** (SDD R-S39, unchanged). In U4 after step 5 the merged thing
  would be saved as `th:at:Organization/Cost Center` with the label `the cost center an organization is charged to`,
  though it also stands for the organizational unit; the key is under the merge's **Details**. This is a semantic
  question about the service rule, not part of the presentation change.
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
- **GitHub, on prop-008 `3ac1f83`** (page `15a1e422`, rebuilt there byte for byte): acceptance (H-S1, H-O1–H-O3) and release
  verification (V-S1–V-S10; V-O1–V-O3, 300 random sessions each) all pass. Earlier runs on this candidate found only
  harness defects (`m8/judge.md` §T, §U, §X, §Y), each fixed.
- **2026-12-19 and 2026-12-20, on `1c5481e9`, `d0658d5b`, `5cafaf3f` and `2e6bb806`**, by the orchestrator, in
  the same way. Every step of the revised U4 (1–9) was replayed, and every expected text in U4 is what each page
  showed: the two figures, the dialog's texts, One planned thing, the merge status, the not-ready text narrowing to
  the Cost Center mapping, the caption after both acceptances, Undo merge, the keyboard path, the split and Reject
  thing. There were no page errors. U3 and U5 showed the same texts as on `15a1e422`, except that U3's tables are
  inside the closed reviews. The launch code is unchanged.
- The judge's runs on the UAT-3 pages (`m8/judge.md` §Z to §AF). The new scenes for UAT-3 (W-PRO8-Δ24 to Δ30) and
  every restated scene pass. On `2e6bb806` the results were:
  - H-O3 25/25 and H-O1 120/120; one timing check ran over once while about ten browsers were running, and passed
    three times out of three when run alone;
  - V-O on all 14 recorded sets, the five CI sets and every pin, and two fresh draws of 120 sessions: everything
    passes except one session of the second draw, J-M8-15. That defect is a save-check row shown on the wrong
    block, in a case with two replies and a known thing. It was already present on `15a1e422`, is not on this
    walkthrough's path, and is listed in `ISSUES.md` to fix after U4;
  - the control is still caught.

  Five page defects found along the way (J-M8-10 to J-M8-14) are fixed.
- **GitHub, on prop-008 `bf82236`** (this page, rebuilt there byte for byte):
  - acceptance passes;
  - V-S1 to V-S10 pass;
  - V-O2 and V-O3 pass 300/300, and every pin passes;
  - V-O1 passes 298/300. The two failing sessions were harness defects (judge §AF); with the fix they pass, and they
    fail the same way on `15a1e422`.
  - A second run on `aa968a3`, with the same page and a new seed: everything passes except one V-O1 session. It was
    a harness defect (judge §AG), already present on `15a1e422`, and now passes.

- **2026-12-20, on `d4084a38` and `5826d9b0`** (J-M8-15 to J-M8-17 fixed):
  - The judge (§AH to §AL):
    - Its independent scenes for the three defects fail on `2e6bb806` and pass on `5826d9b0`.
    - H-O1 123/123 and H-O3 25/25.
    - V-O passes on all 25 recorded sets and every pin. Two fresh draws pass 120/120 each.
    - The control is still caught.
  - GitHub, on `26208d3`, found J-M8-16 and J-M8-17. On `7a63e30` and `9d11691` it found harness defects only, now
    fixed. On `b6d850e` (this page) both workflows pass, with 0 violations.
  - The orchestrator's replay of U1–U5 on `2e6bb806` and `5826d9b0` is in `m8/replay-5826d9b0/`. Only the name of
    U2's saved file differs.
- **2026-12-21, on `19c068c2`** (the decisions of 2026-12-20, second, and the settlements S1–S11, T1–T2, V1–V2 and W1):
  - The judge (§AP to §AS):
    - The checks for V1 and V2 fail on `ff4167b8` and pass on `19c068c2`.
    - H-O1 144/144, H-O2 3/3 and H-O3 25/25; the witness runner 644/0; the self-test 12/12.
    - V-O passes on all 26 recorded sets and every pin, and two fresh draws pass 120/120 each.
    - The control is still caught.
    - **One page defect** was found and fixed. On `ff4167b8`, a split showed `… is about — (—) …` for a carried
      attribute about `record` or null, which is no text of the spec. `19c068c2` keeps that attribute's carried text,
      and the save is refused (V2).
    - Cross-section merges broke existing rules, and are no longer offered (V1).
    - Every other failure was a defect in the judge's own checks (J-M8-18, J-M8-19, session 113, the T1 cases), and
      each is fixed.
    - Its replay of U1–U5 shows the same text at all 26 states.
  - GitHub, on prop-008 `05db801` and `b45fc99` (this page, rebuilt there byte for byte): both workflows pass, with
    0 violations. On `b45fc99`, H-O1 is 144/144 and V-O1 to V-O3 are 300/300 each.
  - The orchestrator's replay of U1–U5 on `2e6bb806` and `19c068c2` is in `m8/replay-19c068c2/`. Only the name of U2's
    saved file differs.

## Results form (v3 UAT, page `2e6bb806…9013`; U4 and U5 passed there, preserved on `5826d9b0` and `19c068c2`)

| | |
|---|---|
| Date; page hash matched `2e6bb806…9013` (yes / no); working copies reset (yes / no) | |
| Setup: page opened in project mode; both projects opened with Open project folder and Allow (yes / no); notes | |
| U1: proposals, carried decisions and your own decisions told apart; the value a save would record clear (yes / no / partly); notes | |
| U2: saved file attributes each decision to the right person and time (yes / no); clear on the page? | |
| U3: preview before Save, refusal and review order understood; Go to worked; mistake undone; step 7 clear (yes / no); notes | |
| U4 steps 1–6: from the page alone, the merge's meaning, that it accepted nothing, the refused save's reason and remedy, and Undo merge are clear (yes / no / partly); keyboard step worked (yes / no); notes | |
| U4 steps 7–9: split and Reject thing still clear enough (yes / no); notes | |
| U5: for Person, Hardware and Blade Server, which nodes each relationship connects, its direction and who accepted it are clear; links landed right (yes / no / partly); notes | |
| Anything that differed from an expected text, any error | |
| Anything confusing, and how much it matters (blocker / should fix / acceptable) | |
| UAT-1 resolved (yes / no / partly) | |
| UAT-2 resolved (yes / no / partly) | yes (U5 passed 2026-12-19) |
| UAT-3 resolved (yes / no / partly) | |
| Overall: accept for release, subject to the open questions (yes / no / with conditions) | |
| Time taken | |
