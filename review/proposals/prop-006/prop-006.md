# prop-006: the project page shows schemas and SDDs, not work sessions

| | |
|---|---|
| **From** | SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar) |
| **For** | The registrar, for confirmation before building |
| **Revises** | The project panel built for M3 (prop-005 §1–§4, operator spec v0.7 CV-O4), before M3's sign-off |
| **Status** | **Revision 2, confirmed for build**, 2026-11-07. The registrar approved revision 1 with required changes: a two-pane layout (P6) and changes 1–13, three added checks and four conditions (§8). This revision makes them. The registrar then confirmed it with rulings on Q1–Q3 (§4.1), which the build applies |

## 0. Why

From the registrar's browser check (step 2, 2026-11-07): *"These Work sessions make no sense to me. As a user I
want to see a project folder with a name, I want to see the schemas uploaded to that project. I want to see the SDD
and when I load it I want to see the full session not just what was approved. The SDD file should be 'pure' but the
tool should load the session."* The registrar also asked for a left-hand menu like VS Code.

The M3 page shows the project's storage: seven stage lines, a list of inputs, and a list of work sessions. A person
thinks in a project, its schemas, and its SDDs. This proposal changes only what the page shows, how it is laid out,
and the words it uses.

**Unchanged (condition 2):** the SDD format and `sddVersion` 2; the EPS v0.2 contract; the work file format
(`sdd-work/1`) and where it lives (`sdd/work/`); every service rule and witness. The session stays the mechanism.
It stops being something the person has to understand.

## 1. The layout (P6)

Two panes, as in VS Code: a **sidebar** on the left that always stays, and a **main pane** beside it that shows what
is open. A **status bar** runs along the bottom. Nothing replaces the sidebar, so there is no "back".

### Sketch A: an SDD open

```
┌ M3 TEST ──────────────────── ⋯ ┐┌ SDD · Organization  v2   🔒 read-only ───────── ⋯ ┐
│ ▾ SCHEMAS                 + ⟳  ││ Saved 7 Nov 10:45 by Aaron Damiano · [current]      │
│   ◇ Organization  v2 · 10:40   ││ [Download SDD]  [New SDD from this]                 │
│   ◇ Organization  10:02        ││                                                     │
│ ▾ SDDS                     +   ││ Prompt 1 of 1 ▸   Reply ▸   Check ✓ Validated       │
│   ✎ Organization  v2 · ○ 1     ││                                                     │
│ ▶ ▣ Organization  v2 [current] ││ ▣ ot:Organization        type                      │
│     ▸ earlier (1)              ││   Accepted by Aaron Damiano · carried from earlier  │
│ ▸ PROJECT DETAILS              ││   recordClass  cco:ont00000853  …                   │
│                                ││   rationale    "…"                                  │
│                                ││ ▣ at:Organization/Cost Center   attribute          │
│                                ││   Accepted by Aaron Damiano                         │
└────────────────────────────────┘└─────────────────────────────────────────────────────┘
 SDD-M3 · 2 schemas, 2 SDDs, 1 draft                                    nothing unsaved
```

### Sketch B: a draft open

```
┌ M3 TEST ──────────────────── ⋯ ┐┌ Draft · Organization  v2 ─────────────────────── ⋯ ┐
│ ▾ SCHEMAS                 + ⟳  ││ Started 7 Nov 10:50 · 2 of 3 decided  [Next undecided]│
│   ◇ Organization  v2 · 10:40   ││ ⚠ Its schema has a newer version.                   │
│   ◇ Organization  10:02        ││                                                     │
│ ▾ SDDS                     +   ││ 1 Build prompt   2 Copy   3 Paste reply   4 Check   │
│ ▶ ✎ Organization  v2 · ○ 1  ⚠  ││ Your name [Aaron Damiano          ]                 │
│   ▣ Organization  v2 [current] ││                                                     │
│     ▸ earlier (1)              ││ ✓ ot:Organization          Accepted by Aaron …      │
│ ▸ PROJECT DETAILS              ││ ✓ at:Organization/Name     Accepted by Aaron …      │
│                                ││ ○ at:Organization/Cost Center   undecided           │
│                                ││     [Accept] [Reject]   Null-equivalents [     ]    │
│                                ││                                  [Save SDD to project]│
└────────────────────────────────┘└─────────────────────────────────────────────────────┘
 SDD-M3                                                         Draft saved 10:51:02
```

(The sketches show one schema twice, as `v2` and without, because step 2 adds a second version of the same schema.)

### 1.1 The sidebar (changes 2, 4, 5, 6, 7, 8, 12, 13)

- **Header:** the project's name. Its **⋯** menu holds **Open another folder**.
- **Sections**, each collapsible, in this order:
  - **SCHEMAS**, with **+** (Add schema) and **⟳** (Refresh: read the folder again, for example after OneDrive
    syncs) in its header;
  - **SDDS**, with **+** (New SDD: a small menu of the schemas, newest first) in its header;
  - **PROJECT DETAILS**, collapsed, at the bottom: the stage lines, file names, the project id and the folder's
    guarantee level, as the M3 panel shows them now (P3).
- **Rows and icons.** Each kind of row has its own icon:
  - ◇ a schema;
  - ▣ a saved SDD;
  - ✎ a draft.

  The current SDD carries a **current** badge, not ●, which VS Code users read as "unsaved".
- **Labels (P4 as modified).** The label is the schema's own name (`objectSchema.name` for Jira). The details follow
  in lighter text: `v2 · 10:40` for a schema (the version, then when it was added); the version, when it was saved,
  and by whom for an SDD; the version and the undecided count for a draft. A first version shows no `v1`. Versions
  number the schemas of one name in the order they were added.
- **Earlier SDDs** sit nested under the current one, collapsed: `▸ earlier (n)`.
- **Drafts** sit at the top of SDDS, above the saved SDDs.
- **Clicking a row opens it** in the main pane, and the row is highlighted (▶ in the sketches). Other actions appear
  as icons when the pointer is over the row, and in its right-click menu:

  | Row | Actions |
  |---|---|
  | schema | New SDD · Rerun from current SDD |
  | draft | Discard draft |
  | saved SDD | New SDD from this · Download SDD |
  | conflicted SDD | Keep this SDD |
  | diverged draft copy | Continue with this one |
- **Keyboard (change 7).** The sidebar is a tree:
  - the arrow keys move through it, and → and ← expand and collapse;
  - **Enter** opens a row;
  - the **Menu** key or **Shift+F10** opens the row's actions.
- **Warnings (change 12):** ⚠ on every affected row, and on a section's header when that section is collapsed. It
  appears for:
  - a conflict (two current SDDs);
  - a draft that is out of date or saved on two PCs;
  - a draft that cannot be read.

  The wording is revision 1's, shown in the main pane and as the row's tooltip:
  `This project has two current SDDs, saved on two PCs. Choose the one to keep.` ·
  `This draft was saved on two PCs.` · `Its schema has a newer version.` ·
  `A newer SDD was saved since this draft started.` · `A draft cannot be read now (…).`
- **Tooltips (change 13):** a row's tooltip gives its file's storage path (`source/schema-….json`,
  `sdd/sdd-….jsonld`, `sdd/work/session-….json`), and any warning.
- **Room for later stages (change 4):** the layout's grid has a first column, left of the sidebar, for an icon
  column (RML, the Schema service). It is empty and takes no width now; nothing is built there.

### 1.2 The main pane

One thing is open at a time, with no tabs. Its title names its kind: `Schema · Organization v2`,
`SDD · Organization v2`, or `Draft · Organization v2` (change 6). Its own **⋯** menu holds what is used rarely.

- **A schema:** the schema's types and attributes (the source view the page already has), with **New SDD** and
  **Rerun from current SDD**.
- **A draft:** the working screen M3 has (build, copy, paste, check, decide, save), under the title. **Next
  undecided** moves to the next undecided item (change 11).
- **A saved SDD:** its full review, read-only (§2).

### 1.3 The status bar (change 3)

Left: the folder, and counts of schemas, SDDs and drafts. Right: the open draft's save state (`Draft saved
10:51:02`, `Saving draft…`, `Draft not saved: …`) and a commit's progress
(`Saving to the project: 2 of 3 (record)…`). For an SDD it says `nothing unsaved`. The page's existing messages
(`Added to the project: …`) stay where they are.

### 1.4 What does not change

- **Without folder access** (M3-7), the single-file page of v1.1 is shown, with no sidebar and no status bar.
- **On a narrow window** (under 720 px), the sidebar stacks above the main pane.

## 2. Opening an SDD: its full review

**The SDD file is not changed and gains nothing.** Each work file records the SDD it committed
(`committed.sdd`). To show an SDD, the page finds that work file and replays its acts, the same replay **Continue**
uses. It never attaches the replay as a draft (added check 1, §6).

- **Header:**
  - `SDD · <name> v<n>`, then `🔒 read-only`;
  - `Saved <time> by <name>`, then the **current** badge or `earlier`;
  - **Download SDD** and **New SDD from this** (change 9). The **⋯** menu holds **Export review details** and
    **Remove review details** (change 10).
- **Body:** the prompts, each reply as pasted (collapsed), each check report, and every item: accepted, rejected or
  carried. Each item shows the AI's terms and rationale and who decided it. None of this is in the SDD file alone.
- **No work file** (its review details were removed, or the SDD was made elsewhere): the page shows what the SDD
  holds: each accepted mapping, its terms and rationale, and who accepted it and when. It says:
  `The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD
  records.`
- **Duplicate work files (added check 2):** two work files can record the same SDD, for example copies of one session
  saved on two PCs. **The rule:** the page shows a work file only if replaying it rebuilds the SDD **byte for byte**.
  A replay already reproduces the committed bytes exactly (M3-4's test).
  - If several work files do, the page shows the first by file name and says
    `This review is also kept in <n> other copies.`
  - If none does, the page shows the SDD-only view, with `The review details in this project do not match this SDD.`

  The review shown is therefore always one that provably produced the SDD.
- **New SDD from this** starts a draft whose previous SDD is this one, on the newest version of its schema: a rerun,
  with R-S17 deciding what is carried. See Q1 for an SDD already made from the newest schema.

## 3. Words

- **A draft** is what M3 calls an unfinished session. **Continue**, M3's **Resume**, becomes opening the draft's
  row.
- **Review details** are a saved SDD's prompts, replies and check reports.
- The word *session* no longer appears on the page.
- **The dialogs** (P1, as approved):

  | Where | Action | Dialog text |
  |---|---|---|
  | a draft row | **Discard draft** | `This discards the draft and every decision in it. Nothing from it has been saved to the project.` |
  | an opened SDD's ⋯ menu | **Remove review details** | `This removes the review details of this SDD: its prompts, replies and check reports. The SDD itself is kept, and keeps their hashes.` with **Export review details** first |

  **Remove review details** replaces M3's **Remove session**.
- **Undecided items (change 11):** each one carries ○ and the word `undecided`. Decided items carry ✓ (accepted)
  or ✗ (rejected). A border color is never the only sign.

## 4. Decisions

| # | Decision | Ruling (2026-11-07) |
|---|---|---|
| P1 | The words *draft* and *review details*, and the dialog and status texts | Approved, with the type icons and pane titles (§1.1, §1.2) |
| P2 | An opened SDD is read-only; changes go through a new SDD | Approved, with **New SDD from this** in its header (§2) |
| P3 | Stage lines and file names in a collapsed **Project details** | Approved, as the bottom sidebar section, with path tooltips (§1.1) |
| P4 | Schemas named by their own name | Modified: the version and time in lighter text beside the name (§1.1) |
| P5 | Done within M3, before sign-off, with step 2 rewritten | Approved, only with P6 in the same change |
| P6 | Two-pane, VS Code-style layout | Approved, as changes 1–4, with the sidebar regions as locators (§6) |

**For confirmation in this revision:**

| # | Question | Proposed |
|---|---|---|
| Q1 | **New SDD from this** on an SDD made from the newest schema. A rerun on the same schema carries every mapping, and a carried mapping cannot be decided again, so the new draft would have nothing to change. Letting a person reopen a carried mapping by hand would be a new operator act, and it would change what R-S17 carries: a service change | Keep the button. On such an SDD it says, before starting: `Every mapping would be carried unchanged: this SDD is from the newest schema. Add a newer version of the schema to rerun.` Reopening by hand is left for a separate decision |
| Q2 | The undecided count on a draft row. The memo shows `⚠1`, but ⚠ also marks conflicts and out-of-date drafts (change 12) | `○ 1` for undecided items, keeping ⚠ for problems only, so a draft with nothing wrong never shows a warning |
| Q3 | The duplicate work file rule (§2) | As written: show only a review that rebuilds the SDD byte for byte |

### 4.1 The registrar's rulings on Q1–Q3 (2026-11-07)

Revision 2 is confirmed for build, with these rulings. Where they differ from §1–§3, the rulings apply.

- **Q1: modified.** A dialog after the click is a dead end. Instead:
  - when a rerun would change nothing (the SDD is from the newest version of its schema), **New SDD from this** is
    disabled, with the tooltip `All mappings carry over to a new SDD from the same schema. Reopening a mapping isn't
    available yet.`;
  - when a newer version exists, it stays enabled and works as proposed.

  Reopening a carried mapping is **required**, not optional: without it, P2's promise that changes go through a new
  SDD cannot be kept on the newest schema. It is recorded as a required follow-up service-spec decision, outside M3,
  and as a known limitation in step 2 of the validation, so sign-off is made knowing it.
- **Q2: approved.** `○ 1` for undecided items; ⚠ only ever means a problem. The count has a text label for screen
  readers (`1 undecided`), because ○ and ◇ look alike at small sizes.
- **Q3: approved, with three conditions.**
  1. **The replay is pinned** to the rules of the `sdd-work/1` format and the `sddVersion` the work file was written
     under, so a later code change cannot make a genuine review fail the match. A test checks that a work file from
     the M3 build still matches.
  2. **"First" is deterministic:** earliest saved, then file name.
  3. **The mismatch is worded calmly:** `Review details were found, but they don't rebuild this SDD. This shows what
     the SDD records.`

## 5. What changes

- **Code:**
  - `site/project-view.mjs`: the sidebar, the main pane frame, the status bar and the tree's keyboard handling.
  - `site/project-mode.mjs`:
    - listing schemas with their names and versions;
    - listing SDDs (current, earlier, conflicted) with their schema and acceptor;
    - listing drafts with their undecided counts;
    - finding an SDD's review by the byte-for-byte rule;
    - the SDD-only view.
  - `site/app.mjs`: the read-only review, the item icons and **Next undecided**.
  - `site/index.html`: the grid.
- **Specs:** operator spec v0.8:
  - CV-O4 restated for this screen;
  - the W-PRJ scenes reworded;
  - new scenes for opening an SDD (with its review, without it, and with copies), and for the tree's keyboard.

  No service-spec change.
- **Not touched:** `src/core/`, the CLI, the vendored EPS module, every witness and fixture.

## 6. How it is checked

- **New tests in `src/test/project-mode.mjs`:**
  - the listings (schemas with versions; SDDs current, earlier and conflicted; drafts with undecided counts);
  - **Opening is read-only (added check 1):** the sha256 of every file in the project, before and after opening an
    SDD, must be equal. Opening writes no draft and no lock, and changes no timestamp;
  - **Duplicate work files (added check 2):**
    - two copies that both rebuild the SDD (the first by name is shown, with the count);
    - a copy that does not (it is never shown);
    - none left (the SDD-only view);
  - **Every item renders after Resume (added check 3):** after reopening a draft, the items the page lists equal the
    items in its replayed state, one for one, with each one's decision.
- **H-O3, rewritten for this screen:**
  - the same five M3 scenes;
  - opening an SDD, with and without its review;
  - the keyboard path: Enter opens, Menu shows the actions;
  - added check 3 in the browser: the count of `item` elements equals the replayed item count.
- **`harness/UI-CONTRACT.md`:** locators for the sidebar (`navigation` "Project", its tree and its rows by kind),
  the main pane (`main`, titled), and the status bar (`status`).
- **Condition 3:** every step 1 check runs unchanged, plus these, and the results go into the validation record.

## 7. Validation

Step 2 of `validation/M3-validation.md` is rewritten once, for the two-pane screen (condition 4). The registrar walks
it through before sign-off.

## 8. How this revision answers the registrar's decision (2026-11-07)

| Required | Where |
|---|---|
| P6 and changes 1–4 (layout, sidebar, status bar, room for stages) | §1, §1.1, §1.3 |
| 5 current marker · 6 icons and pane titles · 7 row actions and keyboard · 8 earlier SDDs nested | §1.1, §1.2 |
| 9 New SDD from this · 10 removal in the ⋯ menu | §2, §3 (and Q1) |
| 11 undecided icon, count, Next undecided | §1.1, §1.2, §3 (and Q2) |
| 12 warning icons · 13 path tooltips | §1.1 |
| Added checks 1–3 | §2, §6 (and Q3) |
| Conditions 1–4 | this revision; §0; §6; §7 |

## 9. As built (2026-11-07)

Built on branch `m3-project-mode` with the Q1–Q3 rulings applied. Where the build differs from the text above:

- **The draft header says `Last saved`, not `Started`.** The work file records no start time, and adding one would
  change its format (condition 2).
- **A conflicted stage's SDDs are read from the head revisions.** EPS reports no current SDDs for a conflicted stage,
  so the M3 panel's list of **Keep this SDD** buttons would have been empty: an M3 bug, found while building this and
  now tested.
- **Saving a draft closes it and opens the saved SDD** with its review. Before, the session stayed live after its
  commit, and a later act would have been recorded in a work file that had already been committed.
- **Leaving a draft is refused while its last save failed,** so decisions held only in the page are not dropped.
- **The pinned replay (Q3, condition 1)** is pinned to the work format and its `sddVersion`, and tested against a
  project written by the M3 build (`src/test/fixtures/m3-build-project.json`). It replays with the term list and
  prompt template bundled in the page. A later release that changes either cannot rebuild an older SDD byte for byte,
  so its review would show the calm mismatch view. Keeping those reviews would mean bundling the earlier term lists;
  that is a separate decision.
- **The single-file page is unchanged** (no icons, no `undecided` word), because §1.4 keeps it as v1.1 and the V-O3
  property checks its every text against the page as loaded.

## Not in this proposal

- Editing a committed SDD, or reopening a carried mapping by hand (Q1).
- Tabs, or more than one thing open at a time.
- Anything in the reserved icon column.
- Any change to what a rerun carries (R-S17) or to the files on disk.
