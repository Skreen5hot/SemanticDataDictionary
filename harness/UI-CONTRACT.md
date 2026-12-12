# UI locator contract (test interface only)

The operator spec (`spec/sdd-operator.md`) defines what the page does. This file only fixes **how the H-O1 harness
finds things**, so the implementation and the independent harness can be written separately. It adds no behaviour.
Visible label texts are the spec's own (CV-O1–CV-O3, RV-O1, RV-O4).

| Thing | Locator |
|---|---|
| Open a schema | `<input type="file" aria-label="Open schema">` |
| Open a previous SDD | `<input type="file" aria-label="Open previous SDD">` |
| Inventory summary line (S-O5, RV-O1 template) | element `data-testid="summary"`, its text exactly the template |
| Flags | each flag in an element `data-testid="flag"` |
| Contract readiness (v0.9, RV-O1, PR-O7(b)) | element `data-testid="readiness"`, its text exactly `Ready for execution.` or `Not ready for execution. This does not block review.`; absent for a Jira schema and for a contract SDD does not admit |
| Contract findings (v0.9, RV-O1, RV-O4, PR-O7(b)) | element `data-testid="contract-findings"` holding the heading `Contract findings ({n})` and one `data-testid="problem-row"` per FL-NSC-FINDING, in RV-O4's form |
| Previous SDD line (RV-O1) | element `data-testid="previous"`, its text the RV-O1 template; `{name}` (a `schemaName`, or for an SDD from a contract its `contractId`) is a quoted element |
| Rerun plan (previous SDD + schema) | element `data-testid="plan"`; inside it lists `data-testid="plan-unchanged"`, `plan-changed`, `plan-added`, `plan-removed`, each holding one quoted element per key; plan flags as `data-testid="flag"` |
| Prompt budget | `<input aria-label="Budget (bytes)">`, empty = the default |
| Build prompt | button, accessible name `Build prompt` |
| One batch | element `data-testid="batch"`, containing the text `Batch i of n`, the 8-hex sha256 prefix, and a button `Copy prompt` |
| Paste box | `<textarea aria-label="Paste reply">` and button `Check reply` |
| Check status | element `data-testid="status"`, its text exactly the RV-O1 status |
| Problem rows | each row `data-testid="problem-row"`, its text exactly RV-O4's format |
| Repair | button `Build repair prompt`; the result appears as a `data-testid="batch"` element whose copy button is named `Copy repair prompt` |
| Acceptor name | `<input aria-label="Your name">` |
| An item | element `data-testid="item"` with `data-key="<slot key>"`; buttons `Accept` and `Reject`; decision text in `data-testid="decision"` (`Accepted by {name}` / `Rejected by {name}`, empty when undecided); for attributes `<input aria-label="Null-equivalents">` |
| Bulk accept | button named `Accept all {N} validated`; confirmation `role="dialog"` with the RV-O1 text and buttons `Confirm` and `Cancel` |
| Save | button `Save SDD`, a download named `sdd-YYYYMMDDTHHMMSSZ.jsonld` |
| Reconsider (v0.10, CV-O2) | on a carried item, a button `Reconsider`; on a reconsidered item with no decision in this session, a button `Keep as carried`; a carried, not reconsidered item has neither `Accept` nor `Reject` |
| Clear decision (v0.10, CV-O2) | on an item decided in this session, a button `Clear decision` |
| Carried and reconsidered texts (v0.10, CV-O2) | in the item's `data-testid="decision"`: exactly `Reconsidering. The acceptance by {name} from the previous SDD is what will be saved unless you decide again.`, or after **Clear decision** on a carried item `Carried. The acceptance by {name} from the previous SDD is what will be saved.`; `{name}` is a quoted element. The item carries `data-reconsidered` while reconsidered |
| Reconsider explained (rc.3 UX review, CV-O2) | element `data-testid="reconsider-next"` in 4. Decide, its text exactly CV-O2's |
| Refused save (rc.3 UX review, CV-O3) | element `data-testid="save-refusal"` (`role="alert"`) beside `Save SDD` / `Save SDD to project`; inside it the reason, `data-testid="save-refusal-reason"` (the refusal row's message, quoted), when the row has one, and a link `data-testid="save-refusal-link"`, its text `Go to {key}`; clicking it focuses the item (`data-testid="item"`, `data-key` = key) |
| Reopened draft (rc.3 UX review, CV-O4) | the status message (`data-testid="message"`) after New SDD from this or Rerun from current SDD on the SDD's own version: exactly `Every mapping is carried. To change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.` |
| Stale prompts (v0.10, CV-O2) | element `data-testid="prompts-stale"`, its text exactly `The prompts no longer cover every open item. Build them again.` |
| Export review details (v0.10, CV-O3) | button `Export review details` beside `Save SDD`; a download named `sdd-review-{session}.json` |
| Withdrawal notice (v0.10, CV-O3) | element `data-testid="withdrawal-note"`, its text exactly `The SDD does not record withdrawals. Keep the review details: Export review details.` |
| A refusal on save (v0.10, R-S35) | a `data-testid="problem-row"` inside the failing item, in RV-O4 format, with code `E-ACC-RANGE`; no download |
| Unclassified attribute (RV-O1, SDD v0.5) | inside an item's `From the LLM's reply` region, an element `data-testid="none-asserted"` whose text is `iceClass — none asserted` (the field name quoted), shown when the reply or carried record has `"iceClass": null` |
| Quoted text (RV-O3, RV-O4) | every string copied from an artifact (keys, values, names, descriptions, rationales, codes and messages in rows) is inside an element carrying the attribute `data-quoted`. Rationales sit in a region `aria-label="From the LLM's reply"`, source names and descriptions in a region `aria-label="From the source schema"` |
| Refusal outside a report (e.g. E-CTX-EXTERNAL on open) | a `data-testid="problem-row"` in RV-O4 format |

## Project mode (SDD-operator v0.8, CV-O4 as revised by prop-006; used by `harness/h-o3.mjs`)

Two panes and a status bar, only while a project is open. Without folder access the page is the single-file page
above, with no sidebar and no status bar.

| Thing | Locator |
|---|---|
| No folder access | element `data-testid="no-folder-access"`, its text exactly the EPS module's explanation; CV-O3's controls shown; no `navigation` "Project"; the status bar hidden |
| Open a folder | button `Open project folder`; after a restart, button `Reopen <folder name>` |
| A folder that is not a project | element `data-testid="not-a-project"`, with `<input aria-label="Project name">` and button `Make this folder a project` |
| The sidebar | `navigation` named `Project`; its header holds the folder name (`data-testid="project-name"`) and button `Project menu` (⋯, menu item `Open another folder`) |
| The tree | `tree` named `Project` (`data-testid="tree"`). Section rows `treeitem` with `aria-expanded`, `data-testid="section-schemas"`, `section-sdds`, `section-details`, in that order. One tab stop: arrow keys move, → and ← expand and collapse, Enter opens a row, the Menu key or Shift+F10 shows its actions |
| A schema row | `treeitem`, `data-testid="schema"`, `data-key="<path>"`; its name in `.label`, version and time in `.light`; its `title` starts with the path |
| A draft row | `treeitem`, `data-testid="draft"`, `data-key="<session id>"`; `.light` holds `v<n> · ○ <undecided>` (no `v1`), and an element `.sr` holds `<n> undecided`; a problem adds `data-testid="warning"` (⚠) |
| A saved SDD row | `treeitem`, `data-testid="sdd"`, `data-key="<path>"`; the current one has `data-testid="badge"` with text `current`; earlier ones follow a row `data-testid="earlier"` (`earlier (n)`) |
| Row actions | right-click, Menu or Shift+F10 → `menu` of `menuitem`s: schema `New SDD`, `Rerun from current SDD`; draft `Discard draft` (and `Continue with <file>` per copy when diverged); SDD `New SDD from this`, `Download SDD` (and `Keep this SDD` in a conflict). Escape closes the menu |
| Project details | under `section-details`: `data-testid="project-open"`; one `data-testid="stage"` per stage with `data-stage="<stage>"`, text `<stage> <status>` and, when it has heads, ` · <n> head(s)` |
| Add a schema | `<input type="file" aria-label="Add schema to project">` in the Schemas section header |
| The main pane | the `main` landmark, labelled by its title `data-testid="pane-title"`: `Schema · <name>[ v<n>]`, `Draft · …`, `SDD · …`. Its `⋯` button is named `More actions` |
| A schema open | buttons `New SDD` and `Rerun from current SDD` (disabled without one current SDD); the summary and `From the source schema` region |
| A draft open | `data-testid="decided"` (`<d> of <n> decided`); button `Next undecided` (focuses the next item with `data-undecided`); findings as `data-testid="finding"`; the operator steps above (`#draft-steps`) |
| An item in a draft | as above, plus `.mark` (✓, ✗ or ○) and, when undecided, `data-testid="undecided"` with text `undecided` and the attribute `data-undecided`; `data-testid="decision"` stays empty when undecided |
| An SDD open | `data-testid="read-only"`; buttons `Download SDD` and `New SDD from this` (`data-testid="new-from"`; *rc.3 UX review:* enabled whenever a version of its schema is in the project, with no `title`; disabled only when none is, its `title` exactly `The schema this SDD was made from is not in this project. Add it to start a new SDD from this one.`); `More actions` → `Export review details`, `Remove review details` |
| Its review | `data-testid="review"`: `review-prompts` and `review-replies` (one `details` each), `review-items` (each `data-testid="item"`, no buttons); `data-testid="review-copies"` when other copies rebuild it |
| No review | `data-testid="sdd-only"`, its text exactly `The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.`, or, when work files name it but none rebuilds it, `Review details were found, but they don't rebuild this SDD. This shows what the SDD records.`; the mappings as `data-testid="item"` in `review-items` |
| The status bar | `data-testid="statusbar"`: `data-testid="status-left"` (`<folder> · <n> schema(s), <n> SDD(s), <n> draft(s)`); `data-testid="work-status"` (`Draft saved hh:mm:ss`, `Saving draft…`, `Draft not saved …`, `nothing unsaved`) or, during a save, `data-testid="saving"` (`Saving to the project: i of 3 (SDD | record | revision)…`) |
| Save | button `Save SDD to project`; the result in `data-testid="message"` (`Saved to the project: <path>`), and the saved SDD opens |
| A newer SDD head | `role="dialog"` with `data-testid="dialog-heads"`, naming the newer SDD; buttons `Save anyway` and `Cancel` |
| Remove review details | `role="dialog"` with `data-testid="dialog-remove"`, its text exactly `This removes the review details of this SDD: its prompts, replies and check reports. The SDD itself is kept, and keeps their hashes.`; buttons `Export review details` (first), `Remove`, `Cancel` |
| Discard draft | `role="dialog"` with `data-testid="dialog-discard"`, its text exactly `This discards the draft and every decision in it. Nothing from it has been saved to the project.`; buttons `Discard` and `Cancel` |
| A conflicted SDD stage | each head's SDD row with a warning; opened, the text `This project has two current SDDs, saved on two PCs. Choose the one to keep.` and button `Keep this SDD` |
