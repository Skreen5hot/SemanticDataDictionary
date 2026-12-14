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
| Refused save (rc.3 UX review, CV-O3) | element `data-testid="save-refusal"` (`role="alert"`) beside `Save SDD` / `Save SDD to project`; inside it the reason, `data-testid="save-refusal-reason"` (the refusal row's message, quoted), when the row has one, and a link `data-testid="save-refusal-link"`, its text `Go to {key}`; clicking it focuses the item (`data-testid="item"`, `data-key` = key). *(2026-12-13, CV-O3.)* Every key in the notice, the one inside the link included, is a quoted element (`data-quoted`); for the other notices and links see **Refused save, v1.0** below |
| Reopened draft (rc.3 UX review, CV-O4) | the status message (`data-testid="message"`) after New SDD from this or Rerun from current SDD on the SDD's own version, for a version-4 SDD (not a version-3 SDD, over which nothing is carried: CV-O4 v1.0, 2026-12-12): exactly `Every mapping is carried. To change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.` |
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

## Things, acts on things and the v1.0 page (SDD-operator v1.0, prop-008; for M4)

*(2026-12-12, on the registrar's review of `758f7cb`; written by Claude, an agent, the spec author's delegate at the
direction of Aaron Damiano, registrar.)* These rows fix how the harness finds what operator spec v1.0 adds (PR-O8,
CV-O2 to CV-O4, RV-O1, RV-O4; scenes W-PRO8-N to W-PRO8-Δ11, W-PRO6-Δ3, W-PRO2-Δ4, W-PRJ-Δ10 to W-PRJ-Δ12; V-O1's
acts). Texts are the spec's own; every rule of the table above still holds (an item is still `data-testid="item"`,
rows are still `data-testid="problem-row"`, artifact text is still quoted). Where a scene needs something the spec
does not state, it is listed for the registrar in `review/proposals/prop-008/M3-NOTES.md` (*Spec author's delegate
(M3 acceptance review and M4 locators)*), not fixed here.

| Thing | Locator |
|---|---|
| One item per key (v1.0) | each slot key has exactly one `data-testid="item"` on the page, wherever it is shown; the harness never needs to choose between two |
| Things section (CV-O2, RV-O1) | element `data-testid="things"` under a validated reply; its heading `data-testid="things-heading"`, text exactly `Things ({n})`, precedes every `data-testid="item"` in document order |
| A thing of the reply | inside `things`, element `data-testid="thing"` with `data-thing="<id>"` (the reply's id, e.g. `t1`) and `data-report="<sha256 of its CheckReport>"`; blocks in reply order, then known things |
| A known thing | `data-testid="thing"` with `data-thing="<key>"` and the attribute `data-known`; inside it `data-testid="thing-known"`, text exactly `Known from the previous SDD` |
| A thing's id or key | inside the block, `data-testid="thing-id"`, a quoted element whose text is the id (or, for a known thing, the key) |
| A thing's class | inside the block, `data-testid="thing-class"`, its text exactly `{class} ({label})` (the term list's label), the CURIE and the label each a quoted element |
| A thing's label, evidence and rationale | inside the block's region `aria-label="From the LLM's reply"`: `data-testid="thing-label"` (quoted); `data-testid="thing-evidence"` holding one quoted element per evidence key, in the reply's order; `data-testid="thing-rationale"` (quoted, rendered as text) |
| The items about a thing | inside the block, the type whose referent it is and then the attributes about it, each a `data-testid="item"` with `data-key`, with its own `Accept` and `Reject` |
| About the record, not said | after `things`: element `data-testid="about-record"` with heading text exactly `About the record ({n})`, and `data-testid="not-said"` with heading text exactly `Not said ({n})`; the attributes about `record` or `null` are `data-testid="item"` inside them |
| Reference and containment items (v1.0; revised 2026-12-13, CV-O2) | `data-testid="item"` inside the `data-testid="references"` region of the reply section they are shown with (below), outside `things`, `about-record` and `not-said` |
| A thing no item is about (CV-O2, SDD R-S36) | inside the block, `data-testid="thing-unsaved"`, text exactly `No item of this reply is about this thing, so it will not be saved.`; absent on every other block |
| Rows about a thing (RV-O4) | warnings and errors whose `{key}` is the thing's id (W-CHK-THING-ICE, W-CHK-GENERIC, E-CHK-THING-ID, E-CHK-EVIDENCE) are `data-testid="problem-row"` inside that thing's block; a C-S6 refusal about a thing (E-ACC-UNCONFIRMED, E-ACC-THING-ACT), with the thing's key as SDD R-S39 assigns it, is a `problem-row` inside the block of the thing it concerns |
| Information content (CV-O2, SDD R-S38) | inside the block, `data-testid="thing-ice-note"`, text exactly `Information content: assess its evidence and rationale, then confirm.`, and a button `Confirm assessed` |
| Confirm assessed, recorded | inside the block, `data-testid="confirmation"`, text exactly `Evidence and rationale assessed by {name}. This records a review of them; it identifies no individual.` (`{name}` a quoted element); inside it a button `Clear decision`, which undoes this act; absent while no Confirm assessed act is held |
| Reject thing (CV-O2) | inside the block, a button `Reject thing` |
| Merge with… (CV-O2) | inside the block, a button `Merge with…` (U+2026); it opens `role="dialog"` with `data-testid="dialog-merge"`, its accessible name exactly `Merge {id} with`, one radio button (`<input type="radio">`) per candidate, each named by the candidate's id or key, and a button `Merge`; *(2026-12-13)* and a button `Cancel`. `Cancel` and Escape close it with no merge and no act; focus returns to `Merge with…` |
| A merge, recorded (revised 2026-12-13, CV-O2) | inside the survivor's block (`data-testid="thing"`), element `data-testid="merge-note"`, text exactly `{a} and {b} will be saved as {survivor}.` (each name a quoted element); inside it a button `Clear decision`, which undoes the merge. While the merge is held, the thing merged away has no `data-testid="thing"` block, and its items are inside the survivor's block |
| Split… (CV-O2) | inside the block of a thing at least two attributes are about, a button `Split…`; it opens `role="dialog"` with `data-testid="dialog-split"`, its accessible name exactly `Split {id}`, one checkbox (`<input type="checkbox">`) per such attribute, named by its key, and a button `Split`, `disabled` unless some but not all are checked; *(2026-12-13)* and a button `Cancel`. `Cancel` and Escape close it with no split and no act; focus returns to `Split…` |
| A split, recorded | inside `things`, a block `data-testid="thing"` with `data-split-from="<id>"`, whose `data-testid="split-from"` reads exactly `Split from {id}` and which holds the moved attributes as `data-testid="item"`; inside it a button `Clear decision`, which undoes the split |
| The Relation chooser (CV-O2, SDD R-S42) | inside the item of an attribute whose `about` names a thing other than its owning type's referent, and only there: `<select aria-label="Relation">`. Its first `<option>` has text `No relation` and `value=""` and is selected by default; then three `<optgroup>`s whose `label` attributes are exactly `Admitted by domain and range ({n})`, `Admitted only with an Agent warning ({n})` and `No domain or range, nothing checked ({n})`, in that order; each `<option>` in a group has text exactly `{curie} ({label})` and `value` the CURIE, in CURIE order. The option selected is the relation held |
| A property checked for nothing (CV-O2) | inside the item, `data-testid="relation-note"`, text exactly `{curie} ({label}) names no domain or range, so the tool checked nothing about the things it connects; that it is offered does not mean it has the right meaning.`; present only while a property of the third group is chosen |
| A relation cleared (CV-O2) | inside the item, `data-testid="relation-cleared"`, text exactly `The relation for {key} was cleared: it no longer fits.` |
| Before Accept: no relation carried (CV-O2, SDD R-S42) | inside the item, `data-testid="relation-not-carried"`, text exactly `Accepting {key} again saves no relation unless you choose one: the previous SDD's relation {curie} ({label}) is not carried into a new acceptance.`, shown before any act on it |
| After E-ACC-ABOUT (CV-O2) | inside the item that holds the E-ACC-ABOUT `problem-row`, directly after that row, `data-testid="refusal-hint"`, text exactly `A rejected type takes the thing it is about with it. Decide the attributes about that thing as well: Reject thing does so in one act.` |
| Lines per batch (CV-O3, SDD R-S12) | `<input aria-label="Lines per batch">` beside `Budget (bytes)`; empty = the default (120); a refusal is one `data-testid="problem-row"` (E-USAGE) and no `data-testid="batch"` |
| A refused previous SDD (CV-O3, SDD R-S24) | one `data-testid="problem-row"` in RV-O4 format, as for a version-1 or version-2 SDD (`E-USAGE · — · — · — · — — {detail}`) |
| A thing in a saved SDD's review (CV-O4) | inside `data-testid="review"`, the same `things`, `thing`, `thing-id`, `thing-class`, `confirmation` and `merge-note` locators, with no buttons |
| A version-3 SDD (CV-O4) | as **An SDD open** (Project mode): `data-testid="read-only"`, its review in `data-testid="review"` as the pinned v2.0.0 engine rebuilds it, and `New SDD from this` (`data-testid="new-from"`) |
| A new SDD from a version-3 SDD (CV-O4, RV-O1) | in the draft, element `data-testid="earlier-release-sdd"`, text exactly `This SDD was saved by an earlier release (sddVersion 3). A new SDD from it reopens every item: no acceptance in it is carried, and every item must be decided again.`; no `data-testid="previous"` |
| A draft not continued (CV-O4, RV-O1) | opening a `sdd-work/3` draft: element `data-testid="draft-not-continued"`, text exactly `This draft was started by an earlier release (sdd-work/3, SDD v2.0.0-rc.3 to v2.x) and cannot be continued here. To finish it, open the project with that release's own page; or discard it and start a new SDD from its schema.` (for a v1.2 or `sdd-work/2` draft, CV-O4's v1.2 text); a button `Discard draft`; no `#draft-steps`, no `Accept`, `Reject` or `Build prompt` |

## The review of `eb3de95` (SDD-operator v1.0 as revised 2026-12-13)

*(2026-12-13, on the registrar's review of `eb3de95`; written by Claude, an agent, the spec author's delegate at the
direction of Aaron Damiano, registrar.)* These rows fix how the harness finds what the revision adds (CV-O2, CV-O3,
RV-O1, RV-O4; scenes W-PRO1-Δ18 to Δ23, W-PRO7-Δ2, W-PRO8-Δ12 to Δ15; V-O1's acts). Every row above still holds.

| Thing | Locator |
|---|---|
| A reply's section (CV-O2) | element `data-testid="reply"` with `data-report="<sha256 of its CheckReport>"`, one per validated reply, in the order checked; its heading `data-testid="reply-heading"`, text exactly `Reply {h} · batch {b} · round {r}` (`{h}` the first 8 hexadecimal digits of that sha256, a quoted element); inside it, in this order, its `things`, `about-record`, `not-said` and `references`. A thing's block is addressed by its section (`data-report`) and `data-thing`; the harness never relies on `data-thing` alone |
| References and containments (CV-O2) | inside a `reply`, element `data-testid="references"` whose heading text is exactly `References and containments`; the reference and containment items shown with that reply are `data-testid="item"` inside it |
| Carried, no reply covers it (CV-O2) | after every `reply`, element `data-testid="carried"` whose heading text is exactly `Carried from the previous SDD`; the carried items no validated reply covers are `data-testid="item"` inside it, in skeleton order; absent when there are none |
| One item, one place (CV-O2) | each slot key still has exactly one `data-testid="item"`: inside the `reply` it was accepted on, else inside the `reply` of the latest validated reply that covers it, else in `carried` or where it is shown before any reply |
| A section kept for acts (CV-O2) | inside a `reply` that no shown item belongs to, element `data-testid="kept-for-acts"`, text exactly `This reply's items are now shown under a later reply. This section stays because an act below was made on its things; Clear decision removes that act.`; the section holds only the blocks its acts name, with their `merge-note`, split block or `confirmation` and each `Clear decision`; absent from every other section |
| The same reply checked again (CV-O2) | after a second **Check reply** of the same paste for the same prompt, still exactly one `reply` with that `data-report`, and no new act |
| Refused save, v1.0 (CV-O3, RV-O1) | the same `save-refusal`, `save-refusal-reason` and `save-refusal-link`. For a thing key, the text `Nothing was saved. {key}: {message} ({code}; its row is on the thing.)` and the link `Go to {key}`, which focuses the `data-testid="thing"` block holding the row. With no key and a failing merge or split, `Nothing was saved. {message} ({code}; its row is on the merge.)` or `… on the split.)`, the link `Go to the merge` or `Go to the split`, which focuses the `merge-note` or the split's `thing` block. For the binding, `Nothing was saved. {message} ({code}; its row is beside the previous SDD.)` and the link `Go to the previous SDD`, which focuses `data-testid="previous"`. Any other refusal with no key: `Nothing was saved. {message} ({code}).` and no link. Keys and messages are quoted elements |
| A refusal row on an act (CV-O3, RV-O4) | for E-ACC-THING-ACT with `key` null, one `data-testid="problem-row"` inside the `merge-note` or the split's `thing` block of the first failing act; its key part reads `—` |
| A refusal row on the binding (CV-O3, RV-O4) | for E-ACC-MISMATCH with no key, one `data-testid="problem-row"` in the same parent as `data-testid="previous"`, directly after it |
| Start without previous SDD (CV-O3, RV-O1) | after a **Build prompt** refused for SDD R-S41, under its `problem-row`, element `data-testid="start-without-previous-note"`, text exactly `This previous SDD was made from another source, so no prompt can name it. Start without previous SDD starts a fresh review of this source: nothing is carried from it, and every item is open.`, and a button `Start without previous SDD`; absent otherwise |
| Its confirmation (CV-O3, RV-O1) | `role="dialog"` with `data-testid="dialog-start-without"`, its text exactly `Starting without the previous SDD clears this session's replies, decisions and acts. Nothing from them has been saved. Export review details first to keep them.`; buttons `Export review details` (first; the download `sdd-review-{session}.json`, the dialog left open), `Start without previous SDD` and `Cancel`; Escape is `Cancel`. Shown only when the session holds a checked reply, a decision or an act |
| Started without the previous SDD (CV-O3) | no `data-testid="previous"` and no `data-testid="plan"`; every `item` undecided; no `reply`; the next `batch`'s prompt has the line `previous: none` |
| Acts exported (CV-O3, V-O1) | the review details' `acts` (format `sdd-relay-material/3`) and, in a project, the work file's (`sdd-work/4`): one entry per act in order, each with its kind, its target, its arguments, its name and its time; a **Clear decision** entry names the act it clears. A paste, a second check of the same reply, `Cancel` or Escape on a dialog and a relation cleared because it no longer fits add none |

## The registrar's rulings of 2026-12-14 (SDD-operator v1.0 as revised 2026-12-14)

*(2026-12-14, on the registrar's rulings of that date; written by Claude, an agent, the spec author's delegate at the
orchestrator's direction for Aaron Damiano, registrar; pending the registrar's review.)* These rows fix how the harness
finds what the revision adds (CV-O1, CV-O2, CV-O3, RV-O1; scenes W-PRO1-Δ27 to Δ31, W-PRO8-Δ16, W-PRO8-Δ17,
W-PRJ-Δ16; V-O1). Every row above still holds.

| Thing | Locator |
|---|---|
| A name required (CV-O2, RV-O1) | while `<input aria-label="Your name">` is empty: element `data-testid="name-required"`, text exactly `Type your name in Your name first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge, Split and Reject thing are off until then.`, once at the top of 4. Decide, beside `Accept all {N} validated`, and once inside each `reply`, directly after its `reply-heading`; every button `Accept`, `Reject`, `Accept all {N} validated`, `Confirm assessed`, `Merge with…`, `Split…` and `Reject thing` has the `disabled` attribute and an `aria-describedby` naming a `name-required` element. With a name typed, no `name-required` element and none of these disabled for want of a name. `Reconsider`, `Keep as carried`, `Clear decision`, the `Relation` select and `Null-equivalents` are never disabled for want of a name |
| A known thing merged away, in a later reply (CV-O2, RV-O1) | inside a later `reply`, the known block `data-testid="thing"` with `data-known`, `data-thing="<key>"` and `data-merged-into="<survivor id or key>"`; inside it `data-testid="merged-into-note"`, text exactly `{thing} is merged into {id} of Reply {h} and will be saved with it.` (each name a quoted element), and a link `Go to the merge` (`data-testid="go-to-merge"`) that focuses the authoritative `merge-note`; no `merge-note`, no `confirmation`, no button `Confirm assessed`, `Merge with…`, `Split…` or `Reject thing` |
| A known survivor, in another reply (CV-O2, RV-O1) | inside a `reply` other than the one where the merge was made, the known block `data-testid="thing"` with `data-known` and `data-thing="<key>"`; inside it `data-testid="merged-from-note"`, text exactly `{id} of Reply {h} is merged into {thing}; the merge is on its block in Reply {h}.`, and the link `Go to the merge` (`data-testid="go-to-merge"`); no `merge-note`, no `confirmation`, none of those buttons |
| The authoritative block (CV-O2) | the survivor's `thing` block inside the `reply` where the merge was made (whose `Merge with…` was pressed) holds the `merge-note` with its `Clear decision`, and any `confirmation` of either thing; there is exactly one `merge-note` per merge on the page |
| A refused save, an act with no name (CV-O3, RV-O1) | the same `save-refusal`, `save-refusal-reason` and `save-refusal-link`; the text exactly `Nothing was saved. A {act} act was made with no name ({target}), and an SDD records who made each decision. Clear it and make it again with your name.`; the link `Go to {key}`, `Go to the merge` or `Go to the split`, focusing the item, the `thing` block, the `merge-note` or the split's block |
| Null-equivalents acts (CV-O2, V-O1) | `<input aria-label="Null-equivalents">`, unchanged; an act is recorded at a commit (the input's `change`: leaving it or Enter; or a save while its value differs from its last committed value), never per `input` event; a commit with the value unchanged records no act |
| The current prompt (CV-O1) | a paste is checked against the `data-testid="batch"` elements shown after the latest `Build prompt` (and the repair prompts built since for their batches); the harness computes the expected report by C-S4 on that prompt |

## The registrar's review of `c9204a6` (SDD-operator v1.0 as revised 2026-12-14)

*(2026-12-14, on the registrar's review of `c9204a6`; written by Claude, an agent, the spec author's delegate at the
orchestrator's direction for Aaron Damiano, registrar; pending the registrar's review.)* These rows fix how the harness
finds what the revision adds (CV-O2, RV-O1; scenes W-PRO8-Δ18 to Δ23 and the restated W-PRO8-Δ14, Δ16, Δ17,
W-PRO1-Δ21, Δ22; V-O1). Every row above still holds, except where a row below says it widens one.

| Thing | Locator |
|---|---|
| The merge note, by the survivor's state (CV-O2, RV-O1; widens **A merge, recorded**) | the same `data-testid="merge-note"` with its button `Clear decision`; while CV-O2 says the survivor is undetermined, its text is exactly `{a} and {b} are to be merged; the key they will be saved as is not yet determined.`; while it is determined, exactly `{a} and {b} will be saved as {survivor}.`, `{survivor}` the key the save would write. Each name is a quoted element. Exactly one `merge-note` per merge on the page. While the survivor is undetermined the note is inside the `thing` block CV-O2 names (the thing R-S39 keeps for the replies as proposed); where a determined survivor is another thing (Q-M8-2) the harness finds the note by `data-testid="merge-note"` alone and judges no block |
| A section kept for an act made in it (CV-O2) | the same `data-testid="kept-for-acts"` and its text, now also inside a `reply` in which a merge, a split or a `Confirm assessed` was made (the `reply` of the block whose `Merge with…`, `Split…` or `Confirm assessed` was pressed), also when the act names only known things; absent once no act made in it stands, and the `reply` itself is then absent when no item is shown with it |
| A known survivor in another reply (CV-O2, RV-O1; widens the row of 2026-12-14) | `merged-from-note` and `go-to-merge` as in *The registrar's rulings of 2026-12-14*, for a known survivor by any of SDD R-S39's rules, a merge of two known things included; `{id}` is then the key of the known thing merged away. A `reply` that has a block for the survivor has no `thing` block for the thing merged away; that reply's items about it are inside the survivor's block |
| A split shown in another reply (CV-O2, RV-O1) | inside a `reply` other than the one where the split was made: a `data-testid="thing"` block with `data-split-from="<key>"` and the attribute `data-split-elsewhere`, holding as `item`s the moved attributes shown with that reply; inside it `data-testid="split-from"` (`Split from {thing}`), `data-testid="split-elsewhere-note"`, text exactly `The split of {thing} is on its block in Reply {h}.` (each name a quoted element), and a link `Go to the split` (`data-testid="go-to-split"`) that focuses the authoritative split block; no button `Clear decision`, `Confirm assessed`, `Merge with…`, `Split…` or `Reject thing`. A `reply` that shows none of the moved attributes has no block with that `data-split-from`. The authoritative split block (no `data-split-elsewhere`) stays in the `reply` where the split was made, with its `Clear decision`, also when it holds no `item` |
| A confirmation shown in another reply (CV-O2, RV-O1) | inside a `reply` other than the one where the `Confirm assessed` of a known thing was made, that thing's known block (`data-known`, `data-thing="<key>"`) holds `data-testid="confirmed-elsewhere-note"`, text exactly `The confirmation of {thing} is on its block in Reply {h}.` (each name a quoted element), and a link `Go to the confirmation` (`data-testid="go-to-confirmation"`) that focuses the authoritative `data-testid="confirmation"`; no `confirmation`, no `thing-ice-note` and no button `Confirm assessed` in that block. Exactly one `confirmation` per thing on the page |
| Reject thing on a block (CV-O2) | no new locator: a reply's thing is addressed by its `reply` (`data-report`) and `data-thing`; a known thing by its `reply` and `data-known` with `data-thing="<key>"`. The harness judges the acts and the items' `decision` texts, whatever section shows each item |
| The Relation chooser after a merge (CV-O2) | the same `<select aria-label="Relation">`, present on an attribute about a merged thing exactly as CV-O2's rule gives (the survivor determined and not the owning type's referent; or undetermined and the thing that shows the merge not the type's effective referent); when a decision takes it away, the item holds `data-testid="relation-cleared"` with its text, and the acts exported hold no act for the clearing |
