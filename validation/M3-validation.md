# M3 validation: SDD v1.2, project mode

| | |
|---|---|
| **Milestone** | EPS M3, *SDD project mode (SDD v1.2)*: the SDD tool opens a project, saves SDDs as committed artifacts, resumes unfinished work and reopens a mapping |
| **Built from** | prop-005 revision 2 ([`../review/proposals/prop-005/prop-005.md`](../review/proposals/prop-005/prop-005.md)), approved in direction by the registrar on 2026-11-06 (ADR-010) |
| **Delivered in** | Branch `m3-project-mode` of this repository (local, not pushed): spec v0.7 and R-S17 (`408648f`), the vendored EPS module (`35d41ca`), project mode (`c91e2b9`), and the documents and checks after them. `git log main..m3-project-mode` lists them |
| **EPS pinned at** | `346b88600b44ad5593665f237145e486b76a9fd3`, tag `eps-module-v0.2.0` (EPS v0.2; re-pinned on 2026-11-07 from `67bcfe6`, M2, for `expectedHeads`), [`../vendor/edge-project-store/PROVENANCE.md`](../vendor/edge-project-store/PROVENANCE.md) |
| **Prepared** | 2026-11-07, by Claude (an agent) at the direction of Aaron Damiano, registrar, on Windows 11 with Node v24.11.1 and Chromium 141 |
| **For** | The registrar's validation and sign-off. As agreed, this document is in the SDD repository; EPS's `MILESTONES.md` links to it |

## What M3 delivers

- **Project mode** in the page (CV-O4):
  - open a project folder, or make an empty folder a project;
  - add a schema to `source/`;
  - start a new SDD or a rerun;
  - save the SDD to the project as a committed artifact, with its record and a revision.
- **Work that survives the browser:** every act is recorded in `sdd/work/session-<id>.json` and autosaved, one save at
  a time. **Resume** rebuilds the session exactly.
- **Stale work detected, not prevented** (D1–D6):
  - a newer schema;
  - a newer SDD (never superseded without a confirmation that names it);
  - another page writing the same session;
  - a OneDrive copy of a session;
  - a tool or term-list change;
  - a work file that cannot be read offline.
- **Reruns that do not over-carry** (spec v0.7, R-S17): an acceptance is carried only when nothing it depends on
  changed.
- **The project screen** (prop-006, built after the registrar's first browser check): a sidebar with the project's
  schemas, SDDs and drafts, beside one main pane, with a status bar. A saved SDD opens with its full review, read-only:
  its prompts, replies as pasted, check reports and every item with who decided it. The SDD file is unchanged; the
  page rebuilds the review from the work file that saved it, and writes nothing to open it.
- **The fallback:** where the browser cannot open folders, the page says so and keeps the v1.1 single-file workflow.
- **Unchanged:**
  - the SDD format and `sddVersion` 2;
  - the EPS v0.2 contract;
  - the offline, single-file, byte-reproducible page.

## Step 1: automated checks (about 15 minutes; V-S takes longer)

From the repository root, on the branch:

```
git switch m3-project-mode
node tools/vendor-eps-check.mjs
node tools/run-witnesses.mjs
node src/test/witnesses.mjs
node src/test/schemas.mjs
node src/test/project-mode.mjs
node tools/registry-check.mjs
node tools/witness-check.mjs
node tools/citations.mjs
node tools/oracle-check.mjs
node tools/build-site.mjs
node src/test/site.mjs
node harness/h-o2.mjs
node harness/h-o1.mjs
node harness/h-o3.mjs
```

**Expected:**

| Command | Expected |
|---|---|
| `vendor-eps-check` | `ok: 10 vendored EPS files match their pins at 346b886` |
| `run-witnesses` | `ok: all 119 witnesses pass` (115 before, plus W-CS7-Δ5, W-CS7-Δ6 and their two named outcomes) |
| `witnesses.mjs` | `100/100 passed` (97 before, plus 3 R-S17 tests) |
| `schemas.mjs` | `PASS` |
| `project-mode.mjs` | `26/26 passed` (19 for M3, 7 for prop-006) |
| `registry-check` | `ok: 166 registry rows recompute …` |
| `witness-check` | `ok: 54 witness files, 404 embedded digests …` |
| `citations` | `ok: 109 cross-document citations …` |
| `oracle-check` | `ok: … oracle-b 8, oracle-n 9 …` |
| `build-site` | `dist/index.html: about 1,078,000 bytes, 23 modules` (under E-O3's 3 MB) |
| `site.mjs` | `29/29 passed` |
| `h-o2` | `ok: all 3 H-O2 checks pass` |
| `h-o1` | `ok: all 28 H-O1 checks pass` (the v1.1 scenes, in the single-file fallback) |
| `h-o3` | `ok: all 6 H-O3 checks pass` (the project screen in Chromium on a real directory handle) |

**The demo** (needs the EPS checkout beside this one): `node demo/m3-demo.mjs --eps ../edge-project-store`. It
drives project mode against a real folder through EPS's Node backend, makes a first SDD and a rerun, and runs EPS's
own `eps status` on the result. **Expected:** the rerun's record cites `previous (history)` and `structure
(dependency)`, `status: clean`, the rerun SDD `[up to date]`, then `DEMO PASSED`. It prints the folder; open it in
File Explorer to see the layout.

Optional, slow: `node tools/mutation-test.mjs` (every planted corruption detected) and
`node harness/props/v-s.mjs --seed <any>` (the V-S properties, including V-S5 on R-S17). Read the verdict from
the `--out` JSON with `node tools/props-verdict.mjs <that file>`, which says `pass`, `incomplete` or `violated`
(the property script itself exits 1 on any failed case).

**How to read property results.** A property is a rule SDD must obey for every input. The harness generates many
random inputs (cases) and checks the rule against each one. A **pass** means the rule held for that case. A **fail**
has one of three causes:
1. a bug in SDD, which is the one that matters;
2. an out-of-date expectation in the test (the tool is right; the earlier V-S5 failures were this);
3. the test could not finish. The output marks these as `harness exception`; it is not a wrong answer.

| Property | The rule, in plain words |
|---|---|
| V-S1 | The same input always gives the same bytes, and the browser page gives the same bytes as the CLI. |
| V-S2 | Every item gets one unique key, unchanged by reordering or description edits; a duplicate key is reported. |
| V-S3 | The paste check catches every missing, duplicated or renamed item, with the right error. |
| V-S4 | Source-schema text appears only inside a prompt's data section, so it cannot act as instructions. |
| V-S5 | Accepted mappings change only on the operator's acts; a rerun keeps an acceptance only as R-S17 allows, byte for byte. |
| V-S6 | Every term in an SDD is on the approved term list and used where it is permitted. |
| V-O1–V-O3 | The page: only the operator's acts change decisions, it makes no network requests, and paste text never becomes page content. |

**Measured here (2026-11-07):**
- **Mutation test:** 94 corruptions, each detected by its expected check.
- **V-S2, V-S3, V-S4, V-S6:** all cases pass.
- **V-S5 (R-S17):** 100 of 100, after its oracle was brought to the v0.7 rule. Before that, it failed exactly where
  v0.7 reopens more than v0.6 did: an edited type's attributes.
- **V-S1:** 215 of 217. The 2 failures are harness exceptions (cause 3 above): the browser filling a 66 KB paste in more than the harness's 30 s on this
  PC's slow CPU. The same fill takes 36–50 s on `main`'s page, so they are not caused by M3. The release workflow
  runs V-S on CI's faster runners.

**Rerun after prop-006 and the re-pin to `eps-module-v0.2.0` (2026-11-07):** every command above, unchanged, exits 0: 10 vendored files match at `346b886`, 119 witnesses, 100/100, schemas PASS, project-mode 26/26, 166 registry rows, 54 witness files, 109 citations, the oracles, the build (1,080,369 bytes, 23 modules), site 29/29, H-O2 3/3, H-O1 28/28 and H-O3 6/6. The demo passes (`status: clean`, `DEMO PASSED`). The mutation test and V-S were not rerun. V-O is rerun at n = 300 before the release (registrar's decision): the single-file page it drives renders the same, as H-O1 shows, but its code was refactored (one item renderer shared with the new screen).

## Step 2: project mode in the browser, on this PC (about 25 minutes)

*Rewritten for the two-pane screen of prop-006 (2026-11-07).* Build the page (`node tools/build-site.mjs`), copy
`dist/index.html` to a folder of your own, and open the copy **as a file** in Chrome or Edge. That is the saved copy
that enterprise users run (M3-1, `file:` page). Use a new empty folder in OneDrive, for example `Documents\SDD-M3`,
as the project.

| # | Do | Expected |
|---|---|---|
| 1 | **Open project folder**, pick the empty folder | `This folder is not a project yet.` with a name field |
| 2 | Type a name, **Make this folder a project** | The screen becomes two panes. The sidebar's header is the folder's name, with **⋯** (**Open another folder**). Three sections: **SCHEMAS**, **SDDS**, **PROJECT DETAILS** (collapsed). The status bar reads `SDD-M3 · 0 schemas, 0 SDDs, 0 drafts` and `nothing unsaved` |
| 3 | **+** beside SCHEMAS: `fixtures/jira-assets/minimal-organization.json` | A row `◇ Minimal Organization` with the time in lighter text. It opens in the main pane: `Schema · Minimal Organization`, its types and attributes, **New SDD**. Hovering the row shows its `source/schema-…json` path |
| 4 | **New SDD**. Build, copy, paste `fixtures/witnesses/minimal/proposal-pasted.txt`, type your name, accept two items | `Draft · Minimal Organization`. Accepted items show ✓; the third shows ○ and `undecided`; `2 of 3 decided`. After each act the status bar reads `Draft saved hh:mm:ss` |
| 5 | **Close the browser** completely. Open the copy again, **Reopen** (or **Open project folder**) | Under SDDS, a draft row `✎ Minimal Organization` reading `○ 1`, with no ⚠. **Click it:** all **three** items, two ✓ with `Accepted by <you>` and the third ○ `undecided`, and your name in the field. **Next undecided** moves to the third. (This is the case reported on 2026-11-07, when the third item was easy to miss) |
| 6 | Accept the third, **Save SDD to project** | The status bar shows `Saving to the project: 1 of 3 (SDD)…` through `3 of 3 (revision)…`, then `Saved to the project: sdd/sdd-….jsonld`. The draft row is gone; the SDD opens: `SDD · Minimal Organization`, `🔒 read-only`, `Saved … by <you>`, **current** |
| 7 | Read the opened SDD | **Prompts (1)** and **Replies and checks (1)**, each expandable to the exact text; then every item with ✓ and who accepted it, and no Accept or Reject buttons. **New SDD from this** is greyed out; hovering it reads `All mappings carry over to a new SDD from the same schema. Reopening a mapping isn't available yet.` |
| 8 | **Close the browser**, reopen the folder, click the SDD row | The same full review as #7: your request of 2026-11-07, the SDD file unchanged and the review loaded with it |
| 9 | In File Explorer, open the folder | `edge-project.jsonld`, `source\`, `sdd\` with the SDD, its `.record.jsonld`, `revisions\` and `work\` |
| 10 | **+** beside SCHEMAS: `minimal-organization-v2.json`. Open the SDD, **New SDD from this** | The new schema row reads `Minimal Organization  v2 · hh:mm`. **New SDD from this** is now enabled; it opens a draft on v2 with the rerun plan: two unchanged, `at:Organization/Cost Center` changed. The two carried items show `carried from the previous SDD` |
| 11 | Build, copy, paste `fixtures/witnesses/minimal/proposal-rerun.txt`, accept Cost Center, save | A second SDD opens, **current**, `SDD · Minimal Organization v2`. The first sits under `▸ earlier (1)`. Its record has `previous` as `history` and the v2 schema as `structure`; **PROJECT DETAILS** reads `sdd ok · 1 head(s)` |
| 12 | Keyboard only: **Tab** into the sidebar, then the arrow keys, **→**/**←**, **Enter**, and **Shift+F10** (or the Menu key) on an SDD row; **Esc** | The arrows move through the rows; → and ← open and close sections; Enter opens a row; Shift+F10 shows its actions (**New SDD from this**, **Download SDD**); Esc closes them |
| 13 | Expand `earlier (1)`, open the first SDD, **⋯** → **Remove review details** | The dialog reads `This removes the review details of this SDD: its prompts, replies and check reports. The SDD itself is kept, and keeps their hashes.`, with **Export review details** first (it downloads them). **Remove**: the pane then reads `The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.` and lists the three mappings with who accepted them |
| 14 | Optional, with Node: `node ../edge-project-store/bin/eps.mjs status <the folder>` | `status: clean`, with the second SDD listed under `sdd` as `[up to date]`. This is the independent EPS check of what SDD wrote |

**Known limitation (registrar ruling on prop-006 Q1, 2026-11-07).** An accepted mapping cannot be reopened by hand.
A rerun carries every mapping whose source did not change (R-S17), so on the newest version of a schema **New SDD
from this** has nothing to change and is disabled (#7). Changing an accepted mapping therefore needs a new version of
the schema. Reopening a carried mapping is **required** before P2's promise ("changes go through a new SDD") holds on
the newest schema. It is recorded as a follow-up service-spec decision, outside M3; sign off knowing it.

## Step 3: two PCs (M3-5, M3-6; needs the second PC)

Both PCs open the same OneDrive project folder with the saved copy of the page.

| # | Where | Do | Expected |
|---|---|---|---|
| 1 | both | Wait until OneDrive shows the folder synchronized. On each PC, start a rerun (or a new SDD) and save it **before** the other PC's save arrives (for example with one PC offline) | Each save succeeds locally |
| 2 | both | Reconnect and wait for OneDrive; reopen the folder | Both SDD rows show ⚠, and **PROJECT DETAILS** reads `sdd conflicted · 2 head(s)`. Opening either SDD shows `This project has two current SDDs, saved on two PCs. Choose the one to keep.` and **Keep this SDD**. **Save SDD to project** from a draft first shows the newer-SDD dialog; **Save anyway** is then refused with the two-SDDs message, and nothing becomes current |
| 3 | PC 1 | **Keep this SDD** on one | That SDD is **current**, the other is under `earlier`, and `sdd ok · 1 head(s)`; on PC 2, after sync, the same |
| 4 | PC 1 | Start a draft, accept one item, close the page. On PC 2, after sync, open the draft and accept another; on PC 1, reopen before PC 2's save arrives and accept a third | After sync, one draft row with ⚠ (`This draft was saved on two PCs.`). Opening it lists each copy with **Continue with this one**. Nothing is merged. Note what OneDrive named the copy |
| 5 | PC 2 | With a draft open, have PC 1 save an SDD; then **Save SDD to project** on PC 2 | The draft shows `A newer SDD was saved since this draft started.` after **⟳**; saving shows a dialog naming PC 1's SDD; **Cancel** writes nothing |
| 6 | PC 2 | In File Explorer, **Free up space** on `sdd\work\`, go offline, reopen the folder | A draft row with ⚠: `A draft cannot be read now (…)`, not lost and not fatal. Note the error shown |
| 7 | both | Look at every screen above | Note any `.eps-tmp-…` file or other surprise |

## Step 4: no folder access (M3-7)

Open the same saved copy in **Firefox**, which has no File System Access API. Or, in Chrome, block folder access
by policy (`DefaultFileSystemWriteGuardSetting` = 2).

**Expected:** the page shows `This browser cannot open folders: …` (Firefox), or the blocked-by-policy text on
**Open project folder** (Chrome). **Open schema** and **Save SDD** work as in v1.1.

## Acceptance criteria

| AC | Criterion (prop-005 §10) | Evidence | Status |
|---|---|---|---|
| M3-1 | Opens a project (`file:` page and published page), shows each stage's status, lists inputs | H-O3 W-PRJ-N and W-PRJ-Δ5 (served from `localhost`); step 2 (`file:`). The published page can be checked once the branch is merged and Pages deploys | built; `file:` and published page **for the registrar** |
| M3-2 | A first SDD from `source/` is committed with the §2 record and is up to date | `project-mode.mjs` M3-2 (record, inputs, EPS evaluation, bytes = `minimal/sdd.jsonld`); the commit interrupted after write 1 and after write 2 (nothing current, session unfinished, a retry commits); H-O3 W-PRJ-N; step 2 #6, #11 | pass (see point 10) |
| M3-3 | Rerun: `history` (EX-19), the `dependency` regression (EX-20), never `dependency` on an SDD, R1–R6 reopen exactly what §2.1 requires, the rest carried byte for byte | `project-mode.mjs` M3-3 ×3; W-CS7-Δ5 (R3, R4) and W-CS7-Δ6 (R6), from the independent generator and byte-equal to `src/core`; `witnesses.mjs` R-S17 ×3 (R3 on both ends, R6 range, C-S6 = plan); every earlier witness unchanged | pass (see note 1 on R5) |
| M3-4 | Resume after closing the browser; no overlapping autosaves; a failed save loses nothing; a committed session stays until removed, and removal says what it discards | `project-mode.mjs` M3-4 ×2, §3.1, and prop-006's (an opened SDD's review; opening writes nothing; duplicate work files; a work file from the M3 build); H-O3 W-PRJ-Δ1 (every item renders), W-PRJ-Δ3; step 2 #5, #8, #13 | pass |
| M3-5 | D1–D6 detected; no commit supersedes a newer head without a named confirmation; the after-commit check; D4 as one diverged session | `project-mode.mjs` D1–D6 and both window cases; H-O3 W-PRJ-Δ2; step 3 | pass in tests; **two-PC check for the registrar** |
| M3-6 | A fork from two PCs is conflicted, and a person resolves it from the page | `project-mode.mjs` M3-6 (the SDD not chosen stays on disk byte for byte with its record; the merge revision names both heads as parents); step 3 #1–#3 | pass in tests; **two-PC check for the registrar** |
| M3-7 | With folder access disabled, the page explains and the fallback works | H-O3 W-PRJ-Δ4; all 28 H-O1 scenes run in this mode; step 4 | pass; policy case **for the registrar** |
| M3-8 | Vendored module matches its pins; offline; byte-reproducible; works from `file:`; format unchanged; every scene and witness passes; changed witnesses re-issued independently | `vendor-eps-check` (changing a byte fails it); `site.mjs` (determinism, the bundled vendored code equals its source); H-O1 E-O1 (`file:` offline); no witness changed, two added through the generator | pass |
| M3-9 | Later: the normalized-schema reader's own conformance check | Not built: waits for the Schema service's contract (A2) | not part of M3 sign-off |

## For the registrar to confirm

These are choices I made while building, within the approved scope. Each is reversible.

1. **R5 is the existing refusal.** prop-005 named a flag, `FL-FORMAT-CHANGED`. In M3 the only reader is Jira's, and
   a previous SDD from another source format is already refused (`E-USAGE`), so nothing can be carried across a
   format change. Adding the flag now would change the RerunPlan schema for a case that cannot occur yet. It is
   added with the normalized reader (M3-9).
2. **A reopened mapping becomes `open`, not `retired`.** prop-005 §2.1 said its previous acceptance "moves to
   `retired`". The code and R-S17 have always kept `retired` for keys that no longer exist, and changing that would
   change what the SDD format means. The earlier acceptance stays in the previous SDD, which the new one cites as
   `history`. I changed the code and spec, not the format; prop-005's sentence is the one that is wrong.
3. **PR-O3(c) restated** (operator spec v0.7; v0.8 names the acts **Remove review details** and **Discard draft**). "The tool never overwrites or deletes a file" is still true outside
   a project's `sdd/work/`. Inside it, the live session's file is replaced at each autosave, and a session file is
   deleted only by **Remove session** (now **Remove review details** or **Discard draft**). Committed files are never overwritten (EPS R-W1).
4. **Remove session uses the folder handle directly.** The EPS backend interface has no delete, and `work/` is the
   tool's own (R-P6), so the page calls `removeEntry` itself. Nothing outside `sdd/work/` is ever deleted.
5. **Normalized schemas are not offered as inputs yet.** SDD has no reader for the Schema service's format, so
   offering one would read it as a Jira schema. The page says they will appear once SDD reads that format.
6. **Harness changes** (H-O1 and H-O3 below; the property harnesses V-S and V-O likewise run their browser parts
   with folder access absent, and V-S5's oracle now states the v0.7 R-S17 rule, written from the spec text):
   - H-O1 now runs with folder access absent. Its scenes are the single-file ones, which v0.7 keeps as the fallback.
   - H-O1 waits for a file input to be taken before reading the page. It failed once in three runs on a fast
     schema reopen without this.
   - The new H-O3 replaces the folder picker with a folder in the origin-private file system. The picker itself
     cannot be automated, so step 2 is where you see the real one.
7. **Tooling:**
   - `build-site.mjs` accepts `export { a, b };`, which the vendored contract uses. The site test checks that the
     vendored modules are bundled unchanged.
   - `tools/lib/spec-blocks.mjs` knows the new `W-PRJ-*` scene IDs.
8. **Closed: a head that arrives between SDD's check and EPS's start** (registrar's decision, 2026-11-07). M3 at
   first reported such a head after the commit, which had superseded it. EPS module v0.2.0 (tag `eps-module-v0.2.0`,
   EPS-SDD-2026-11-07-m3-decisions) added `expectedHeads`: EPS writes nothing unless the heads are those the person
   confirmed. SDD re-pinned to it (only `src/project.mjs` changed) and passes the confirmed heads to `commit()` and to
   **Keep this SDD**'s `merge()`. When the heads have moved, nothing is written and the page asks again, naming the
   new SDD. One arriving while EPS writes is still refused (`STAGE-CHANGED`), and the after-commit check stays for the
   cross-origin case (a website and a saved copy, or two PCs), where the checked level narrows the window but cannot
   close it (EPS R-W9).

9. **Property failures and the release: corrected.** An earlier version of this point said that
   `harness/props/v-s.mjs` exits 0 when cases fail, so a property failure could never fail the release job. **That
   was wrong.** It has exited 1 on any failed case since it was written (`fbc466c`), and so has `v-o.mjs`. Rerun on
   2026-11-07, the pre-v0.7 V-S5 check found 1 failing case and exited 1. The 0 I had reported came from a summary
   command run after the test, not from the test.

   What was really missing is the distinction the registrar asked for (2026-11-07): a **violation** (a completed
   case broke a property) and an **incomplete** case (a harness exception, or a V-O session that crashed) were
   reported alike. `tools/props-verdict.mjs` now gives the verdict in the release workflow: `::error` for each
   violation, `::warning` for each incomplete case, and a summary with the verdict. Either outcome fails the job; an
   incomplete run fails it until it is resolved, never as a pass. A missing or unreadable results file fails it too.
   What fails the job is unchanged.
10. **Found, not changed: an interrupted commit leaves its partial files behind.** If the browser closes after the
    SDD (or the SDD and its record) are written but before the revision, nothing becomes current, the session stays
    unfinished, and saving again commits the SDD. The retry writes a new copy, because the SDD's file name carries
    the commit time, so the partial files stay and EPS keeps reporting them (`W-UNREGISTERED` or `W-UNCOMMITTED`). They
    are never mistaken for a committed SDD. **Registrar, 2026-11-07: keep this behavior; no reuse of partial files
    for M3** (to be evaluated separately if interrupted saves become common).

    **Removing the leftover files.** Only once the retry has succeeded: the page said `Saved to the project:
    sdd/sdd-….jsonld` and the SDD stage reads `ok`. Then run `node ../edge-project-store/bin/eps.mjs status <the
    folder>`. Each leftover is listed by path under `diagnostics:`:
    - `W-UNREGISTERED  sdd/sdd-….jsonld`: an SDD file with no record. Remove that one file.
    - `W-UNCOMMITTED  sdd/sdd-….jsonld`: an SDD file and its record that no revision lists. Remove that file and the
      file of the same name ending `.record.jsonld`.

    Remove only the files named on those lines. Never remove a file the SDD stage lists as current, anything under
    `revisions\`, or any other project file. Leaving them is harmless: EPS goes on reporting them, and nothing uses
    them.
11. **Tightened: Remove session.** The name a session file may have allowed a `/` or `\` after the session id. The
    browser refuses such a name, so nothing outside `sdd/work/` could be deleted, but the pattern now refuses it too,
    and a test tries six names that are not session files. **Registrar, 2026-11-07: accepted.**

12. **The project screen (prop-006), built 2026-11-07.** After the registrar's first browser check found the M3 panel
    hard to use, prop-006 revision 2 was confirmed with rulings on Q1–Q3 and built on this branch. The SDD format,
    the EPS contract, the work file format and every witness and service rule are unchanged. Every step 1 check ran
    unchanged and passes; the new tests are in `project-mode.mjs` (7) and H-O3 (rewritten, 6 scenes). Found and
    changed while building it:
    - **An M3 bug: Keep this SDD had no buttons.** For a conflicted stage, EPS reports no current SDDs, and the M3
      panel listed the conflict's SDDs from that empty list. Step 3 #2 would have shown no **Keep this SDD**. The page
      now reads each head's revision, and a test covers it.
    - **A saved draft is closed.** In M3 the session stayed live after its commit, so a later act would have been
      recorded in a work file that was already committed. Saving now closes the draft and opens the SDD.
    - **Leaving a draft whose last save failed is refused,** so decisions held only in the page are not dropped.
    - The draft header says `Last saved`, not `Started`: the work file records no start time, and its format is fixed.
    - The single-file page is unchanged, as prop-006 §1.4 requires and the V-O3 property checks.

## External review (2026-11-07)

A review of this document, which the registrar shared, recommended accepting M3 with conditions. What each finding
comes to, checked against the code:

| Finding | What the code does | Change |
|---|---|---|
| 1. Property failures do not block a release | Not so: the property scripts exit 1 on a failed case, which fails the job. The point 9 that the review relied on was wrong (corrected there) | The release verdict now tells violations from incomplete cases (point 9) |
| 2. Does R-S17 notice a change of meaning? | An item's `itemSha256` covers its whole entry, description included, so a description edit reopens it (R1) and, for a type, its attributes and relations (R3, R4). W-CS7-Δ5 is exactly this case: only the Server type's description is revised. V-S2's "keys unchanged by description edits" is about keys, not about carrying | None needed |
| 3. An interrupted three-write commit | Tested now, after write 1 and after write 2 | Two tests added; point 10 |
| 4. Remove session loses evidence | True, by design: the page says what is discarded and offers **Export relay material** first. Removal is limited to session files | A scope test added; point 11. Retention policy confirmed (below) |
| 5. The SDD not chosen in a conflict | EPS never deletes or overwrites a committed file (R-W1); the SDD not chosen keeps its bytes and record, and the merge revision names both heads | M3-6 now checks this |

**Registrar's dispositions (2026-11-07):**

| Finding | Disposition |
|---|---|
| 1. Property failure gating | Approved: a violation fails the release; an incomplete case is not a pass. Already true of the job; the verdict step now labels the two (point 9) |
| 2. Meaning-bearing description changes | Closed: the whole-entry item hash and W-CS7-Δ5 cover it |
| 3. Interrupted three-write save | Closed with a documented limit (point 10) |
| 4. Session removal and evidence | Closed. **Retention policy confirmed:** the committed SDD keeps the accepted decisions and their traceability (mappings, rationales, source identity, recorded provenance); it does not promise to keep every prompt, reply or check report. The removal warning and the export are sufficient |
| 5. The SDD not chosen in a conflict | Closed: both SDDs and their records remain, and the resolution names both |

Still required before release: the registrar's browser (step 2) and two-PC (step 3) checks, and a release-verification run on CI after the merge.

The review also draws a line worth keeping: `eps status` reporting `clean` and `[up to date]` is evidence about the
project's files, history and freshness. It says nothing about whether a mapping is ontologically right. That is
SDD's checks and the person who accepts.

## Known limits

- The SDD path a project can hold depends on the folder's own path. In Chrome on Windows keep the folder under about
  140 characters (EPS M2). A `NotFoundError` on a project file comes with a hint that says so.
- The website and a saved copy remember their folders separately, and share no lock (EPS M2-d). Use one of them per
  project; a race between them is detected as a conflict or as damage, never silently.
- **An accepted mapping cannot be reopened by hand** (prop-006 Q1; step 2's known limitation). A required follow-up
  service-spec decision, outside M3.
- **An SDD's review is rebuilt with the term list and prompt template bundled in the page.** A later release that
  changes either cannot rebuild an older SDD byte for byte, so that SDD shows `Review details were found, but they
  don't rebuild this SDD. This shows what the SDD records.` The work file is not lost, and **Export review details**
  is not offered for it then. Keeping such reviews would need the earlier term lists bundled: a separate decision.
- Version 1.2.0 was released on 2026-12-05 (tag `v1.2.0`), after the reference runs passed on `d9e8d64`
  (review/register.md). The EPS milestone update is EPS's.

## Sign-off

| | |
|---|---|
| Step 1 (automated checks) | ☑ pass — notes: re-run on 2026-12-05 on `main` after the merge (Windows 10, Node v25.2.1). 12 of the 14 commands gave exactly the expected results. `h-o1` and `h-o3` were not run on that PC (no Playwright browser installed); `h-o1` runs in the Operator acceptance workflow on CI |
| Step 2 (this PC, `file:` page) | Covered by the registrar's acceptance below; no separate notes recorded |
| Step 3 (two PCs) | Covered by the registrar's acceptance below; no separate notes recorded |
| Step 4 (no folder access) | Covered by the registrar's acceptance below; no separate notes recorded |
| Points 1–12 above | Covered by the registrar's acceptance below; no separate notes recorded |
| M3 accepted | ☑ yes |
| Registrar, date | Aaron Damiano, 2026-12-05 ("M3 is approved"). Merged to `main` the same day |
