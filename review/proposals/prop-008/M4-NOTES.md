# prop-008 — M4 notes (the page)

## Builder (M4)

Written by Claude (an agent) at the direction of Aaron Damiano (registrar and product owner), as the builder of build
milestone M4 of prop-008: the browser page (`site/`) for SDD-operator v1.0 (`spec/sdd-operator.md`, application
v3.0.0), over the v1.0 service accepted at M3 (`src/core`, `src/cli`). Branch `p8-m4`, worktree `p8m4`; prop-008 merged
at `6b63cc3` (M4 locators, 30 new rows of `harness/UI-CONTRACT.md`) and at `38f3d96` (the four side witness files,
`4a03501`), each at the coordinator's request. The independent generator and judge (`harness/` except
`harness/UI-CONTRACT.md`, `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/`, `review/proposals/prop-008/aids/`)
were not read. `spec/` and `harness/` were not edited. Nothing was pushed.

### 1. What was built, by capability

- **PR-O8 / CV-O2: things first** (`site/session.mjs` `review()`, `site/app.mjs`). Each validated reply has its own
  `things` section (`data-report` = its CheckReport's sha256) whose heading `Things ({n})` precedes every item; one block
  per reply thing in reply order, then the known things it names (`data-known`, `Known from the previous SDD`, the key
  and class); in each block the id, `{class} ({label})`, and inside `From the LLM's reply` the label, the evidence (one
  quoted element per key, in reply order) and the rationale; under it the type whose referent it is and the
  attributes about it. `About the record (n)` and `Not said (n)` follow; reference and containment items come after
  them. Rows whose key is a thing id are on that block (RV-O4); a thing no item is about says
  `No item of this reply is about this thing, so it will not be saved.`. Every slot key has one item on the page.
- **Acts on things** (CV-O2, SDD R-S38, R-S39, R-S42): **Confirm assessed** (information content only, with its own
  name and time; the confirmation text with **Clear decision**); **Reject thing** (rejects every item about the thing,
  one act per item in the log); **Merge with…** (dialog `Merge {id} with`, one radio per candidate, **Merge**,
  **Cancel**, Escape; the merge note on the survivor's block with **Clear decision**); **Split…** (dialog `Split {id}`,
  one checkbox per attribute, **Split** disabled unless some but not all are checked; the split block
  `Split from {id}` after its original, with **Clear decision**); the **Relation** chooser (`No relation` first, value
  `""`; three groups as R-S42 orders them, `{curie} ({label})`, CURIE order; the group-(c) note; the cleared note; the
  "not carried into a new acceptance" note before any act). Each act is recorded per skeleton (RV-O2) and in the review
  details, `sdd-relay-material/3`.
- **CV-O1 / CV-O3.** **Lines per batch** beside the budget (empty = 120; anything else is given to C-S3, whose E-USAGE
  is shown as one row, and no batch is shown until the next build); W-PROMPT-LINES shown. Every prompt is built with
  the open previous SDD as `--previous` (its `previous:` line and KNOWN THINGS). **Save SDD** writes SDD version 4: the
  session's decisions are folded into C-S6 acts (grouped by reply, name and time; a reply's type acts first), each
  given the opened previous SDD as `--known` and the SDD of the act before it as `--previous` (the first act: the opened
  previous SDD), with the session's confirmations, merges, splits and relations; C-S6's first refusal is shown as an
  RV-O4 row on its item or thing, and beside Save SDD (the rc.3 refused-save notice, with `Go to {key}`). A
  version-3 previous SDD is refused with R-S24's detail.
- **CV-O4.** Work format `sdd-work/4`, tool `sdd` 3.0.0. Pinned engines: v1.2.0 (`sdd-work/1`), rc.2 (`sdd-work/2`)
  and v2.0.0 (`sdd-work/3`, `vendor/sdd-v2.0.0/`, bundled with its own resources, deduplicated). Earlier drafts are
  listed with their counts, say why they are not continued (`draft-not-continued`), and offer **Discard draft** only.
  A version-3 SDD opens read-only with its review as v2.0.0 rebuilds it; its **New SDD from this** starts a draft with
  no previous SDD, every item open, and `earlier-release-sdd`'s text; its export is the pinned engine's
  (`sdd-relay-material/2`).
- **Build** (`tools/build-site.mjs`): v4 resources, the `sdd-v3` context, v2.0.0's pinned resources; the bundle is
  deterministic. **Fixture** `src/test/fixtures/v200-build-project.json` (written once by
  `make-v200-build-project.mjs` in a `bcb5013` tree, v2.0.0's own code) for W-PRJ-Δ10 and Δ11.

### 2. Readings taken (the narrowest reading; the rule → the reading → the scenes)

The coordinator's five gaps:

1. **The refused-save notice for a thing key** (CV-O3, RV-O4; E-ACC-UNCONFIRMED and E-ACC-THING-ACT, whose key is a
   thing's key, e.g. `th:at:Organization/Cost Center`). The notice reads as for an item, with the row "on the item"
   wording unchanged; `Go to {key}` brings the thing's block into view and focuses it (the block carries `data-token`
   for it). The row itself is on that block. → W-PRO8-Δ1 (checked in the browser).
2. **Several validated replies.** One `things` section per reply, each with `data-report`; ids such as `t1` are told
   apart by the section's `data-report`. The items of a reply are under that reply's section; an item is shown once,
   under the latest validated reply that covers it. → W-PRO1-Δ14, Δ15, CV-O3 cross-reply tests.
3. **Reference and containment items.** After `about-record` and `not-said` of their reply, with no heading of their
   own; carried items with no reply in a section of their own after the replies. → UI-CONTRACT "Reference and
   containment items (v1.0)", W-PRO1-Δ13.
4. **The merged-away thing.** Its block is removed; its items move to the survivor's block; the merge note
   `{a} and {b} will be saved as {survivor}.` is on the survivor's block (inside `things`) with the **Clear decision**
   for the merge; `{a}` is the thing whose **Merge with…** was pressed. → W-PRO8-Δ2.
5. **Cancel on the Merge and Split dialogs.** Both have **Cancel** (and Escape), which performs no act (as the bulk
   confirmation does). → W-PRO8-Δ2, Δ3.

Others:

6. **A thing's acceptance in the page's save** (SDD R-S39 in a sequence of acts). A thing is written by every act
   that names it, so it carries the acceptance of the last act (in fold order) that writes it; the mappings keep their
   own clicks' times (CV-O1). → W-PRO1-N (thing `at` = the last click), W-PRO8-N.
7. **Merges and splits in the fold.** Each is applied in the C-S6 act that writes its things (a merge where both
   things resolve and one is fresh, else the last act; a split where the last attribute it moves is accepted); the
   person's name and time for it are in the acts of the review details. → W-PRO8-Δ2, Δ3.
8. **Merge candidates**: the same reply's things (not split, not known) and the previous SDD's things. Two referents
   may be chosen; C-S6 refuses that with E-ACC-THING-ACT on save. → W-PRO8-Δ2.
9. **Confirm assessed needs a name** (it records `by`); Merge, Split and Relation are recorded with the name typed, which
   may be empty, as Reconsider is.
10. **Known-thing blocks** show the key, `Known from the previous SDD` and the class (no reply region: the reply says
    nothing about a known thing).
11. **A refused build shows no batch** (CV-O3, "builds nothing"): the last prompt set is marked refused; the prompts
    are not stale. → W-PRO6-Δ3.
12. **`about-record` and `not-said`** are shown only when the reply has such mappings.
13. **W-PRO6-Δ1** still says budget 69,000; it cites SDD W-CS3-Δ2, restated in v1.0 as 69,000 + Δ_T = 73,805 for the
    template-v4 files. The page test uses 73,805.
14. **W-PRO1-Δ10 and W-PRJ-Δ9** still name `sdd-relay-material/2`; CV-O1/CV-O3 v1.0 make a v1.0 session's export
    `/3` (version 2's members plus the acts on things). Checked as `/3`.
15. **W-PRJ-Δ8 and prop-009 §4.3's continuation of an rc.2 draft** are superseded by CV-O4 v1.0 (question 12: a
    `sdd-work/2` draft is listed and can be discarded, not continued; it says the v1.2 text). Restated so.
16. **W-PRJ-Δ7 (amended)** says the current engine "would refuse it with E-ACC-RANGE". Under v1.0 the current engine
    does not validate rc.2's replies at all (they name no things), so it builds nothing; the test checks that, and the
    R-S35 failure on the committed SDD itself.
17. **W-PRO7-Δ2**: with the other contract's SDD open as the previous SDD, **Build prompt** gives it to C-S3 as
    `--previous` (CV-O1), which C-S3 refuses (E-USAGE, R-S41); the page shows that row and no batch. (Until rc.3 every
    key was prompted.) See Finding 2.
18. **W-PRO8-Δ8** "Maintainer is undecided" before the paste: as since v0.10, an open item is listed by the plan
    (`Changed (1)`) and becomes an item when a reply covers it; the test checks the open key.
19. **D5 on rc.2 drafts**: their tool version 2.0.0 now differs from 3.0.0, so D5-TOOL-CHANGED is listed (it was not
    when rc.3 was also 2.0.0).
20. **"Rerun from current SDD"** on a version-3 SDD starts as **New SDD from this** does (no previous, `earlierSdd`).

### 3. Findings

1. **`context/sdd-v2.jsonld` does not name `maxLines` and `lines`**, which PromptSet v3 uses
   (`minimal/prompt-set.jsonld`, `full/prompt-set-lines.jsonld` name `sdd-v2.jsonld`); `sdd-v3.jsonld` does not name
   them either. The terms still expand by `@vocab`. The site test that every term a witness uses is in the context it
   names fails on this one (68/69). `context/` is not mine to change; for the registrar. *(Closed by the orchestrator at `664eeb3`: the context names both terms; `site.mjs` 69/69.)*
2. **No way forward in the single-file page after W-PRO7-Δ2.** With another contract's SDD open as the previous SDD,
   **Build prompt** is refused (Reading 17) and the page offers no control to set the previous SDD aside; only a reload
   does. The spec is silent; the narrowest reading was taken.
3. **Limits of the page's save fold** (not reached by any scene; each is refused with the not-recorded text, nothing
   saved, decisions kept): an attribute accepted in a later act about a known thing that no earlier act wrote is
   E-ACC-MISMATCH under `--known` (SDD R-S18's per-key check); an attribute relation accepted in a type's act can be
   reopened by R-S17's R6 when another act decides its owner type; a merge or split whose things are written in acts
   the fold cannot join.

### 4. Tests

- `node src/test/site.mjs`: **68/69** at the builder's handback (the failure is Finding 1; **69/69** since `664eeb3`). rc.3-encoded tests restated from the spec, each with
  a comment: contexts checked per artifact against the context it names; the prompt hash `e6a50e31`; mapping `at`s
  separately from thing `at`s (Reading 6); DATA lines counted between the DATA markers; W-PRO3-Δ3 against C-S3 with no
  previous and a v1.0 reply; W-PRO4-Δ1 on t1's block; W-PRO6-Δ1 (Reading 13); W-PRO7-Δ2 (Reading 17); the prop-009
  scenes on the issued `proposal-name.txt`, `proposal-server-ct.txt`, `proposal-person-a/b.txt`,
  `proposal-batch1-process.txt` and their witnesses; the templates (v4 bundled, v3 pinned twice). New: W-PRO8-N to
  Δ11, W-PRO6-Δ3, W-PRO2-Δ4.
- `node src/test/project-mode.mjs`: **42/42**. Restated: resources v4 with rc.2 and v2.0.0 pinned; tool 3.0.0;
  `sdd-work/4` and sddVersion 4; W-PRJ-Δ7 (Readings 15, 16, 19), W-PRJ-Δ8 (Reading 15), W-PRJ-Δ9 on
  `minimal/sdd-withdrawn.jsonld`. New: W-PRJ-Δ10 (two tests), Δ11, Δ12.
- `node src/test/browser-scenes.mjs` (new): **21/21** in headless Chrome over the DevTools protocol, as a browser
  without folder access: W-PRO8-N, Δ1 (with the refused-save notice and its Go to), Δ2, Δ3, Δ4, Δ9, W-PRO6-Δ3, W-PRO2-Δ4
  through the page's controls, the UI-CONTRACT v1.0 locators, and the downloaded SDDs against the witnesses.
- `node src/test/witnesses.mjs`: **249/249** (239 + 10 new: W-CS6-Δ69 (a), (b), Δ70 to Δ77; W-CS6-Δ65, Δ66 and
  W-CS7-Δ9 restated with exact messages). The product passed them unchanged.
- `node src/test/schemas.mjs` PASS; `python -I src/test/shacl.py` PASS (47 SDD witnesses, 10/10 corruptions);
  `tools/vendor-check.mjs`, `witness-check.mjs`, `registry-check.mjs`, `citations.mjs`, `build-term-list.mjs --check`:
  ok.

**Addendum (flaky `browser-scenes.mjs`, after merging prop-008 at `664eeb3`).** The coordinator saw W-PRO8-Δ3
("Accept all 52 validated differs") and the W-PRO8-Δ1 refused save ("nothing downloaded") fail on some runs. Cause:
the test, not the page. It found "the download" by scanning the download folder for the first new file that did not
end in `.crdownload`, and checked the refused save by comparing the folder's file count before and after fixed sleeps.
Chrome keeps a download in progress for about a second after its last byte. In some runs the folder also gained files
not asked for by any Save SDD (`downloads.htm`, HTML, growing). One diagnostic run read such a file as the Δ3 SDD,
hence "differs"; a `.crdownload` being renamed, or such a stray file arriving, changes the count, hence the Δ1
failure. Two reproduction runs of the old test that logged every download event from the page saw only the page's own
`sdd-*.jsonld` downloads, so the stray files did not come from the page. No race in the page was found: Save SDD,
Build prompt, Check reply, the bulk acts and the refusal notice all update synchronously in their click handlers, and
the failing runs showed the right labels and states. `site/` is unchanged.

Fix (test only):
- Downloads are counted from Chrome's own download events (`Browser.setDownloadBehavior` with `allowAndName` and
  events on). Each download is tied to the step that was running and is read by its guid, only once it is complete.
- Each Save SDD waits for no download to be in progress, clicks, and then waits on the page's own answer: the message
  "Saved as a new download: <name>" or the `save-refusal` notice. A save must give exactly one new download, with that
  name, completed. A refused save must give none.
- Navigation and the other steps wait on the page's state (summary, batch, status, the buttons present), not on
  sleeps. The only waits left are a 25 ms poll interval and the connect retry.
- New final check: exactly one download per successful Save SDD, and no other download in the whole run.

Nothing the scenes check was removed or loosened. Result: **22/22** (21 + the downloads check), five runs in a row:
22/22, 22/22, 22/22, 22/22, 22/22. `site.mjs` 69/69, `project-mode.mjs` 42/42.

### 5. The page

`node tools/build-site.mjs` → `dist/index.html`, 2,411,346 bytes, 111 modules, sha256
`48dec72ef4442db74f99c9214837378f49d41b315f2893ed30b4848d3c01ebe0` (two builds identical).

### 6. Not done in M4

- Project mode in a real browser (W-PRJ-Δ10 to Δ12 need a folder picker): covered over EPS's memory backend only.
- W-PRO8-Δ5 to Δ8, Δ10, Δ11 are checked on the bundled session (`site.mjs`), not in the browser.
- Finding 1 (`context/`) is left for the registrar.

## Spec author's delegate (M4 scene restatements)

Written by Claude (an agent), the specification author's delegate, at the direction of Aaron Damiano (registrar and
product owner). Branch `p8-spec4`, worktree `p8s4`, from prop-008 at `664eeb3`. Only `spec/sdd-operator.md` and these
notes were edited; `harness/UI-CONTRACT.md` needed no new locator. `src/`, `site/`, the independent harness,
`tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/` and `review/proposals/prop-008/aids/` were not read. The
CLI (`node src/cli/sdd.mjs`) was run only as a black box. Nothing was pushed or merged.

The builder's readings 13 to 20 were taken as evidence. Each outcome below is restated from SDD-service v1.0's rules
and witnesses and from SDD-operator v1.0's CV-O\* text, and each change is marked *(2026-12-12, on the builder's M4
notes.)*.

### 1. Scenes restated (old outcome → new outcome)

- **W-PRO6-Δ1** (reading 13): budget 69,000 → budget 73,805. SDD W-CS3-Δ2 v1.0 gives the two batches at 69,000 + Δ_T,
  and R-S12 gives Δ_T = 4,805. CLI check: `sdd prompt` on `full/skeleton.jsonld` and `full/inventory.jsonld` with
  `--budget 73805` writes `prompt-1-of-2.txt` and `prompt-2-of-2.txt`, byte-identical to the issued files. With
  `--budget 69000` it writes 9 batches.
- **W-PRO1-Δ10** (reading 14): export `format` `sdd-relay-material/2` → `sdd-relay-material/3` (CV-O3 v1.0).
- **W-PRJ-Δ9** (reading 14): work file `sdd-work/3` → `sdd-work/4` (CV-O4 v1.0), and the export is
  `sdd-relay-material/3`. The builder's notes named only the export, but the scene also stated the rc.3 work format.
- **W-PRJ-Δ8** (reading 15): an rc.2 draft resumed and saved with rc.2's bytes, becoming `sdd-work/3` → the draft is
  listed with rc.2's counts. Opening it shows CV-O4's v1.2 text and **Discard draft**, and no control continues it.
  Opening writes nothing. CV-O4's v0.10 sentence on continuing a `sdd-work/2` draft (prop-009 §4.3, AC5's "resumed")
  is marked superseded in place. `review/proposals/prop-009/prop-009.md` is not mine to edit, and its §4.3 table
  still says "Resumed: yes" for `sdd-work/2`.
- **W-PRJ-Δ7** (reading 16): "the current engine would refuse it with E-ACC-RANGE" → the current engine makes nothing
  from that review, because it validates none of the replies. They name no things, so proposal v3's shape check fails
  (E-CHK-SHAPE). CLI check: the v0.8.1 `proposal-batch1-process.txt`, checked against `full/prompt-1-of-2.txt`, is
  `rejected` with one E-CHK-SHAPE. The committed SDD still fails R-S35. A second correction to the same scene: the
  frozen project's replies are the v0.8.1 issues of `full/proposal-batch1-process.txt` and `full/proposal-batch2.txt`.
  Their bytes are now at `superseded/v8/full/`, and `full/` holds the v1.0 re-issues. Checked by sha256 at `0243f0b`,
  where the scene was written.
- **W-PRO7-Δ2** (reading 17): Build prompt was not stated, and until v1.0 every key was prompted → **Build prompt**
  gives one E-USAGE row and no batch. CV-O3 v1.0 passes the open previous SDD to C-S3, and R-S41 refuses one from
  another `contractId`. CLI check: `sdd prompt` on that contract's skeleton with `--previous nsc/sdd.jsonld` exits 2
  with E-USAGE. Without `--previous` it builds one batch. The way forward: the text names no control within the
  session, and its only route is a new session (OO-8).
- **CV-O4, Rerun from current SDD** (reading 20): read for a version-3 SDD, the rc.3 sentence "Rerun from current
  SDD … starts the same draft with the same text" ("Every mapping is carried …") said the opposite of v1.0. It now
  says that over a version-3 SDD, the rerun carries nothing, just as **New SDD from this** carries nothing: every
  item is open, no previous SDD is open, and the `earlier-release-sdd` text shows. The basis is R-S24 and prop-008
  §3.6.
- **Reading 19** (D5-TOOL-CHANGED on rc.2 drafts): no scene or CV-O\* text says that an rc.2 draft shows no D5.
  N-4 ruling (4), "a draft from tool 1.2.0 shows D5", already reads the same way. No change was made.

### 2. Left open for the registrar (§15, OO-3 to OO-8)

- OO-3: the refused-save notice and **Go to** for a thing key.
- OO-4: several validated replies.
- OO-5: where reference and containment items are shown (and carried items no reply covers).
- OO-6: the merged-away thing's block.
- OO-7: Cancel and Escape on the Merge and Split dialogs.
- OO-8: what the person can do after W-PRO7-Δ2's refused Build prompt. No control was invented.

These were also found and not changed, because the files are outside this delegate's remit:

- R-S41's `contractId` branch has no service witness. W-CS3-Δ16 covers only the other-format branch (a Jira
  skeleton with a contract's SDD). W-PRO7-Δ2's refusal is now the only scene that reaches it. The CLI's detail for
  it, `the previous SDD was made from another contract than this skeleton (contractId differs)`, is not in the
  service text. The scene therefore states only the code.
- `harness/UI-CONTRACT.md`'s "Reopened draft" row gives `Every mapping is carried. …` after New SDD from this or Rerun
  from current SDD "on the SDD's own version". It does not exclude a version-3 SDD, which under CV-O4 v1.0 (above)
  shows the `earlier-release-sdd` text instead. This is not a locator change, so it was left for the coordinator.
- prop-009 §4.3 and AC5 still describe continuing an rc.2 draft. CV-O4 v1.0 supersedes them.

### 3. Checks

`node tools/citations.mjs`: ok, 230 cross-document citations. `node tools/registry-check.mjs`: ok, 513 rows. No new
cross-document citation was added, so the service specification's mirrored table is unchanged.
