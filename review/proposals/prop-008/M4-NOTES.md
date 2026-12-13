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

## Judge (M4)

Written by the independent judge for prop-008. The judge is an agent (Claude) working at the direction of the
registrar, Aaron Damiano, on 2026-12-12, in the worktree `p8j` on branch `p8-judge`. That branch merges prop-008 at
`3f42cf0`: the page `dist/index.html` has sha256 `48dec72e…`, the context fix is `664eeb3` and the UI-CONTRACT row
change is `89fc906`.

- **Read:** `spec/`, `harness/`, `tools/`, `fixtures/`, `ontology/` and this folder, without its `aids/`.
- **Not read:** `src/`, `site/` and `aids/`.
- **Run as programs only:** `node src/cli/sdd.mjs` and the built page. `src/test/fixtures/*.json` was used only as data.
- **Not done:** no spec, witness or UI-CONTRACT file was edited. Docker was not used. Nothing was pushed.

F1 (Task A) stays with the registrar, unchanged.

### 1. What was built

- **`harness/h-o1.mjs`** (`553c9ba`): scenes for the v1.0 file-page scenes:
  - W-PRO8-N and Δ1–Δ11
  - W-PRO2-Δ3 and Δ4
  - W-PRO6-Δ3
  - W-PRO4-Δ1 (the row on t1)

  It also covers the scenes restated at `954cc6d`:
  - W-PRO6-Δ1 at budget 73,805
  - W-PRO1-Δ10's `sdd-relay-material/3`
  - W-PRO7-Δ2: one E-USAGE row and no batch

  Where a scene needs a correct reply, the judge's G4 (proposal v3) supplies it. The `acceptance.at` and
  `confirmation.at` of things are compared only as falling inside the session's time window.
- **`harness/h-o3.mjs`** (`553c9ba`): scenes for the project page:
  - W-PRJ-N and W-PRJ-Δ6, with tool `sdd 3.0.0`.
  - W-PRJ-Δ7, Δ8 and Δ9, as restated.
  - W-PRJ-Δ10, Δ11 and Δ12 (new).
  - CV-O4's Rerun from current SDD over a version-3 SDD.

  The v2.0.0 reference comes from the values recorded in the frozen `src/test/fixtures/v200-build-project.json`.
  The repository has no `v2.0.0` tag.
- **`harness/props/v-o10.mjs`** (new, `d1077fa`): V-O1–V-O3 of v1.0, driving the built page.
  `harness/props/v-o.mjs` (v0.10) draws proposal-v2 replies, which the v1.0 page rejects (SDD R-S13), so none of its
  sessions could hold a decision. It stays as the v0.10 record.
  - **Batches and replies.** A session has 1–3 batches, because Lines per batch is drawn, and one G4 reply per batch.
  - **Acts drawn.** All of v1.0's acts: Confirm assessed and its Clear decision, Merge with…, Split…, Relation and
    Reject thing. Also Accept, Reject, Accept all (and Cancel), Clear decision, the name, null-equivalents,
    Reconsider and Keep as carried.
  - **Pastes drawn.** Mutated G4 replies, K2, and K2 with v1.0's decision-like members (`confirmation`, `mergedInto`,
    `acceptance`, and an attribute's `relation`).
  - **Carried sessions.** Every tenth session works over a previous SDD of this release. Its last step opens another
    previous SDD, and the save after it must download nothing (E-ACC-MISMATCH).
  - **Each download is judged against the decisions held** (CV-O3 v1.0):
    - classes, role and rationale from the item's own reply;
    - provenance from the CLI's C-S4 report on the same prompt and paste;
    - the name, and a time inside the Accept's window;
    - the relation shown, or `null`;
    - carried mappings byte-identical, and `open` holding every other slot;
    - each named thing with its reply thing's class and label;
    - no thing classed as information content without a confirmation;
    - each confirmation is the name and time of a Confirm assessed act.
  - **Unquoted texts (V-O3)** are matched as element templates, with each quoted part written `{q}`. The data parts
    are checked against the session: a prompt's 8-hex prefix and byte count, a saved file's name and prefix, and the
    key in `Go to {key}`.
  - **Refusal messages** in rows are grounded by the CLI's own C-S6 messages. Those come from the CLI on witness
    fixtures at start-up, for E-ACC-THING-ACT (with a key and without), E-ACC-UNCONFIRMED and E-ACC-ABOUT.
  - **Thing keys** that R-S39 assigns (`th:` + an evidence key) are grounded by that evidence key.
  - **Reliance set.** The prompts' CLI PromptSet is part of it, which grounds the `W-PROMPT-LINES` warning.
- **`harness/props/v-s.mjs`**:
  - Confirmations are masked like `acceptance.at`, and every thing is confirmed before the parity save.
  - **Two fixes:**
    1. The browser half imported Playwright only from `harness/node_modules`. When that import failed, it counted
       every case as passing. It now uses the bare `playwright`, as H-O1 and H-O3 do, and a load failure fails each
       case. The first M4 run (23:09Z) had skipped the browser half silently for this reason, and was replaced.
    2. The CLI half of an NSC rerun called C-S3 without `--previous`. The v1.0 page passes the open previous SDD to
       C-S3 (CV-O3 v1.0, R-S18, R-S41). It now passes `--previous`. Where the CLI refuses that C-S3, the page must
       build no batch and show the CLI's code.
- **`judge-m4/`**: every run's JSON and log, `v-o10-verdict.txt`, and `repro-j-m4-2.mjs` with its log.

### 2. Results

| Run | Seed | Result |
|---|---|---|
| H-O1 (`h-o1.json`) | — | **56 of 56 pass** (Chromium 141.0.7390.37) |
| H-O3 (`h-o3.json`) | — | **15 of 16 pass**; CV-O4's rerun over a version-3 SDD fails (J-M4-1) |
| H-O2 (`h-o2.json`) | — | **3 of 3 pass**; 507 CLI witnesses under the guard; `netguard.log` empty |
| V-S1 with browser half (`v-s1-browser.json`) | `m4-v1.0-vs1` | **441 of 441 pass** (details below the table) |
| V-O1 (`v-o10.json`) | `m4-v1.0-vo` | **217 of 300**; 83 sessions fail (80 are J-M4-2) |
| V-O2 | `m4-v1.0-vo` | **300 of 300**; request log empty after load; CLI `netguard.log` empty (2,938 calls) |
| V-O3 | `m4-v1.0-vo` | **297 of 300**; 3 sessions fail (J-M4-3) |
| props-verdict (`v-o10-verdict.txt`) | `m4-v1.0-vo` | `violated`: 86 case violations, 0 incomplete |

V-S1 in detail:

- **Inputs:** 17 Jira fixtures, 200 G1, 24 NSC fixtures and 200 G3.
- **Browser parity:**
  - prompt bytes on 642 batches;
  - SDD bytes on 244;
  - NSC findings and readiness on 222;
  - plan lists on 187;
  - NSC rerun prompts on 44 and their SDDs on 41;
  - 8 refused rerun prompts, refused alike by the page and the CLI.

V-O's run ended at 2026-12-13 01:27Z after 2,434 s, with 4 browsers. It covered:

- **Decisions and things judged in saved SDDs:**
  - 3,494 mappings judged in 575 saved SDDs (95 of them after the recovery step);
  - 499 carried mappings found byte-identical;
  - 1,009 things judged, 872 of them against their reply's class and label.
- **Refused saves:** 560. Most were E-ACC-THING-ACT (470), from merges of two referents, which R-S39 refuses (W-CS6-Δ44).
  Every one showed its refusal.
- **Acts drawn:** 867 Accept, 394 Confirm assessed, 249 Reject thing, 195 splits, 148 merges and 530 Relation acts.
- **Sessions:** 71 had two or more batches.

Clauses that passed at n = 300:

- The page validates a reply exactly when the CLI does (1,813).
- No saved SDD holds a thing classed as information content without a confirmation (1,009).
- No relation outside the chooser's candidates (140).
- PR-O3(a) byte-identity after a rejected paste (8).
- E-ACC-MISMATCH saves nothing (14).
- Accept all decides exactly N (347).
- Every quoted text is grounded (1,440,425 nodes).
- No markup from a paste (7,609 states).

### 3. Findings

- **J-M4-1 — CV-O4: Rerun from current SDD over a version-3 SDD shows the reopened text.**
  - CV-O4 v1.0 (restated `954cc6d`) says the rerun carries nothing and shows the earlier-release text, never `Every
    mapping is carried. …`.
  - The page shows the `earlier-release-sdd` text, and also `div[data-testid=message]`: `Every mapping is carried. To
    change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.` Every other check of
    the scene passes.
  - **Reproduction:** load `src/test/fixtures/v200-build-project.json` into a project folder. Open the minimal schema
    row (`source/schema-20261212T090002Z-3239b1f0.json`), whose current SDD is version 3. Press **Rerun from current
    SDD**.
  - **Related:** UI-CONTRACT's "Reopened draft" row still gives that text after a rerun "on the SDD's own version",
    without excluding a version-3 SDD. The spec delegate's notes above left that row to the coordinator.
- **J-M4-2 — V-O1: a validated paste undoes the Split…, Merge with… and Confirm assessed acts held on that reply's
  things.**
  - V-O1 v1.0 says confirmations, merges and splits change only on CV-O2 acts. In 80 of 300 sessions, a validated
    paste removed one, with 95 events.
  - Pasting the same reply again, byte for byte, is enough. The display then shows no split, merge note or
    confirmation.
  - The next save is refused:
    - after a split or merge: `This save would not record your decisions as made, on {key}. …`;
    - after Confirm assessed: E-ACC-UNCONFIRMED on the thing.
  - The person has no visible way to see what was lost.
  - Elsewhere the confirmation stays held unseen. A pilot session (`pilot2/V-O/4`) saved a confirmation that
    the page had stopped showing.
  - **Minimal reproduction:** `node review/proposals/prop-008/judge-m4/repro-j-m4-2.mjs split|merge|confirm`, on dist
    `48dec72e…` (log: `repro-j-m4-2.log`). Steps: open `minimal-organization.json`, Build prompt, paste
    `minimal/proposal-pasted.txt` (or `proposal-things.txt`, or `proposal-thing-ice.txt`). Do Split… on t1, Merge t2
    with t1, or Confirm assessed. Paste the same bytes again, then Accept all and Save SDD.
  - **Same family, counted in the same sessions:**
    - Session 41: a confirmation not shown after a valid paste that followed a rejected one. While a rejected reply is
      shown, the blocks are not shown, so the loss is seen only afterwards.
    - Session 124: a valid paste reset the Relation chooser of a rejected attribute. CV-O2's clarified text says a
      rejected item shows the latest validated reply, which may explain this one. The registrar should say whether a
      relation chosen on a rejected item survives a new reply.
- **J-M4-3 — V-O3 / PR-O4(b): the `Go to {key}` link renders the key as unquoted text.**
  - When a source key holds an approval word, PR-O4(b)'s words appear outside quoted elements and outside an act text.
  - Seen in 3 of 300 sessions: `Go to ot:Approved`, `Go to th:at:Accepted/Code 2` and `Go to th:at:Accepted/Größe#2`.
    The same key is quoted earlier in the same notice.
  - CV-O3 writes `Go to {key}` without saying that `{key}` is a quoted element. OO-3 is still open on this notice. The
    registrar decides whether the link's key is data, to be quoted.
  - **Reproduction:** session `m4-v1.0-vo/V-O/278`, or any schema with an object type named `Approved` whose save is
    refused on that type.
- **Harness fixes, not product findings:** the two `v-s.mjs` defects in §1. The first had made an earlier V-S1 run
  look complete when its browser half had not run.

V-O1 failures that are **not** reported as findings:

- **Sessions 55 and 260** (4 failures): Reject thing reached an item outside the harness's target set. In session 55
  it was the type whose referent the thing is, accepted on an earlier reply and not listed in the block. In session
  260 it was a carried item that was reconsidered. CV-O2 (revised 2026-12-12) puts both within Reject thing's reach.
  The harness approximates that reach by the block's items plus the previous SDD's mappings about the block's key.
- **Session 195:** one item read undecided after a second Reject thing, where the model held `Rejected by Dana
  Reviewer`. This followed Clear decision, a split, several replies and Relation acts. Two reductions did not
  reproduce it: Reject thing twice, with a re-paste or a Clear decision between. It is left as an unreduced seed. The
  session also fails for J-M4-2.

### 4. Readings

1. W-PRO3-Δ3 compares against `minimal/prompt-open.txt`, with `previous: none` and an empty KNOWN THINGS block, and
   uses a G4 reply.
2. W-PRO8-Δ8: before the reply, Maintainer has no item, and an absent item counts as undecided.
3. W-PRJ-Δ7: a draft's "counts" are its `light` and `sr` values. The warning marker that v1.0 adds is not compared.
4. W-PRJ-Δ10 and CV-O4's rerun: no item is shown before a reply, so "every item undecided" is judged after a G4
   reply, together with `previous: none`.
5. W-PRJ-Δ9:
   - the prompt's `previous:` line is the sha256 of the project's SDD;
   - the check report is not compared, because its `promptSha256` differs.
6. The v2.0.0 reference values come from the frozen fixture, which records them. The repository has no `v2.0.0` tag.
7. W-PRO8-Δ2: `data-report` must equal the sha256 of `check-report-things.jsonld`.
8. Export acts in relay material are matched by substring.
9. V-O1 v1.0, "change only on CV-O2 acts":
   - A step that is not an act must change nothing. That is a failure.
   - An act may change relations, confirmations, merges and splits. Examples: Reject on a moved attribute shrinks
     its split; Clear decision may undo one; Reject thing may undo a merge (4 cases).
   - An act changes decisions only for the keys it names. That is checked.
   - After an act, the model follows the page.
10. OO-4: a thing shown in two blocks under the same reply reference is judged confirmed if either block shows the
    confirmation.
11. Merge with… is drawn at 3% of steps, because most merges of two referents are rightly refused (R-S39).
    - **Recovery:** when a session's final save is refused, the harness undoes merges and splits, clears rejections,
      confirms each thing classed as information content, and does Accept all, so that each session reaches a judged
      SDD where it can.
    - **Not reconstructed:** whether each refused save should have been refused. C-S6 is not rerun per save. The
      refusal codes are counted instead.
12. The fixed texts V-O3 accepts are listed in `v-o10.json` under `fixedTexts`. Three page messages that the spec does
    not word are counted as fixed labels, as `v-o.mjs` counted them: `Nothing was saved.`, `Copied to the clipboard.`
    and `Check a reply that validates before saving.`, together with the Unchanged/Changed note.

### 5. Not reached

- `v-o10.json` does not record per act kind which acts changed relations, confirmations, merges or splits (the
  `actSideEffects` and `adopted` counters). The harness collects them but does not write them, and was not changed
  after the recorded run.
- J-M4-2's session 124 (relation reset) and session 195 have no minimal reproduction.
- An empty Merge dialog was seen 43 times. **Merge with…** is offered on a thing that has no other thing or known
  thing to merge with, and its dialog lists none. This is observed only, because OO-6 and OO-7 are open.
- Nothing was pushed or merged. `p8-judge` holds the commits.

## Builder (M4, judge findings)

Written by Claude (an agent), the builder, at the direction of Aaron Damiano (registrar and product owner), on
2026-12-12. Worktree `p8m4b`, branch `p8-m4b`, from prop-008 at `90d69c7`. It fixes J-M4-1 and J-M4-2 from the judge's
§3 above. Read: `spec/`, `site/`, `src/`, `context/`, `fixtures/`, `harness/UI-CONTRACT.md` and this folder's notes.
Not read: the rest of `harness/`, `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/`, `aids/`, `judge-m4/` and
`judge-m5/`. `judge-m4/repro-j-m4-2.mjs` was run as a program only. No spec, witness, fixture or UI-CONTRACT file
was edited. Nothing was pushed or merged.

### 1. What was wrong

- **J-M4-1.** **Rerun from current SDD** chose its message before the draft started. It compared only the schema
  paths, so over the version-3 SDD of the same schema it said `Every mapping is carried. …`. `startSession` had
  already set the version-3 SDD aside (`earlierSdd`), so the draft itself was right.
- **J-M4-2.** The page named a reply's thing by the session index of its check report (`r{index}:{id}`). Every
  paste adds a report. An undecided item moves to the latest validated report that covers it (CV-O2), so after any
  validated paste, even of the same bytes, the items were under the new report's things (`r1:t1`). The acts stayed
  held on `r0:t1`, whose section was no longer shown because no item was under it. The save then wrote the new
  reply's things without the acts: a split or merge was refused as not recorded, and an unconfirmed thing as
  E-ACC-UNCONFIRMED. The judge also saw a confirmation saved while it was not shown (`pilot2/V-O/4`). That session
  was not reduced here. After the fix, every act held on a thing of a validated reply is shown on that thing's block.

### 2. What changed, by file

- `site/project-view.mjs`, `onStart`: the message is chosen after the draft starts. A draft whose basis names an
  `earlierSdd` gets `New SDD started.`, the message **New SDD from this** gives on a version-3 SDD. It never gets the
  carried text.
- `site/session.mjs`:
  - `sameReply(i)`: a validated report whose bytes equal an earlier report's is named by that earlier report.
    `latestValidatedFor` and `latestValidated` return it, and `outcomeView` uses it for the rows on blocks and items.
    So the same reply pasted again shows the same things, with the same acts.
  - `review()`: while a Confirm assessed, Merge or Split act is held on a thing of a validated reply that no item is
    now shown under, that reply's things section is still shown, with the act and its **Clear decision**. A known
    thing holding an act is shown under the latest reply that names it. A split block is shown with the thing it was
    split from even when none of its items is shown there.
  - `review()`: an attribute that the reply now shown puts about the record or about nothing, and that holds a
    chosen relation, shows `The relation for {key} was cleared: it no longer fits.`. Before, the choice was hidden.
- `src/test/browser-scenes.mjs`: 13 new checks, listed in §5.

### 3. Readings

1. **The same reply twice is one reply.** SDD R-S39 names a reply's thing as `{report: H, id}`, where H is the sha256
   of its CheckReport. §6 holds `confirmations`, `merges` and `splits` as those references. The same bytes pasted
   for the same prompt give the same report, so they name the same things, and the acts on them hold. RV-O2 and V-O1
   also say a paste writes none of them.
2. **A different reply names other things.** Its `t1` is another reference (R-S39). The page does not move an act
   to it. That would be the page merging, splitting or confirming by itself, which PR-O8(c) forbids. The act stays
   on the earlier reply's thing, and that thing stays shown (§2). The new reply's thing needs its own acts.
3. **Saving with such an act.** A confirmation of a thing that no saved mapping names has no effect (R-S38: "Any
   other confirmation naming a thing that is not written … has no effect"). A merge or split that names such a thing
   is refused by C-S6 with E-ACC-THING-ACT (R-S39: "A thing reference that names no such thing is E-ACC-THING-ACT").
   The page already refused it this way (CV-O3 applies C-S6's refusals before saving). The person clears the act or
   decides the items on the earlier reply.
4. **The relation of a rejected item (the judge's session 124).** `relations` is held per attribute key (§6). A
   rejected item shows the latest validated reply (CV-O2, clarified 2026-12-12), and the chooser's candidates follow
   the thing's current class (CV-O2, Relation). After a different reply, a choice that is still a candidate stays
   selected; one that is not is cleared, with the cleared text. This matches the text, so it was not changed. The
   same reply pasted again changes nothing (checked).
5. **J-M4-1.** CV-O4 v1.0 (restated at `954cc6d`): over a version-3 SDD the rerun "carries nothing, just as **New SDD
   from this** … carries nothing". So the page gives the same message as New SDD from this.

### 4. Questions for the registrar

1. **Reading 1.** Is a reply pasted again byte for byte the same reply, so that its things and the acts on them are
   kept? The text implies it through R-S39's reference but does not say so.
2. **Reading 2.** When a different reply covers the items, should an act on the earlier reply's thing carry to a
   thing of the new reply (by id, or by evidence)? The text gives no rule, so the page keeps the act where it was made.
3. **Reading 3.** E-ACC-THING-ACT for a `{report, id}` reference has `key` `null` (R-S39). Its row is therefore shown
   above the items, not on the block of the act, and the notice beside **Save SDD** reads only `Nothing was saved.`,
   with no **Go to**. Should the page put that row on the block of the act? RV-O4 does not cover a null key.
4. **The earlier reply's section shown only for an act** has no items, and no text says why it is there. Should it
   have one? No text was invented.

### 5. Tests

New checks in `src/test/browser-scenes.mjs`:

- **J-M4-2, the same reply pasted again**, then Accept all and Save SDD:
  - **Split…** on t1 (`proposal-pasted.txt`): the split block stays, and the SDD equals the one the same acts give
    without the second paste.
  - **Merge t2 with t1** (`proposal-things.txt`): the merge note stays, and the SDD is `minimal/sdd-merged-new.jsonld`.
  - **Confirm assessed** on t2 (`proposal-thing-ice.txt`): the confirmation stays, and the SDD is
    `minimal/sdd-thing-ice.jsonld`.
- **J-M4-2, Confirm assessed, a rejected paste (`bad-proposal.txt`), then the valid reply again:** the confirmation
  is shown throughout, and the SDD is `minimal/sdd-thing-ice.jsonld`.
- **J-M4-2, a different reply (`proposal-things.txt`) after Confirm assessed:** the earlier reply's section stays,
  with the confirmation. The save is `minimal/sdd-things.jsonld` (Reading 3).
- **J-M4-2, a relation chosen and the item rejected, then the same reply again:** the choice stays.
- **J-M4-1:** the frozen v2.0.0 project, loaded into a folder of the origin's private file system that a stand-in
  `showDirectoryPicker` returns, on the page served from `http://127.0.0.1`. **Rerun from current SDD** on the
  minimal schema row gives the earlier-release text, no previous SDD, nothing decided, and the message
  `New SDD started.`.

On the page before the fix (`48dec72e…`), 10 of the 13 new checks fail. The three that pass are the relation scene,
the different reply's save, and the check that the current SDD is version 3.

Runs, on the fixed page:

- `node tools/build-site.mjs`: ok, 111 modules.
- `node src/test/site.mjs`: **69/69**.
- `node src/test/project-mode.mjs`: **42/42**.
- `node src/test/witnesses.mjs`: **249/249**.
- `node src/test/browser-scenes.mjs`, three runs in a row: **35/35**, **35/35**, **35/35** (22 before, and 13 new).
- `node review/proposals/prop-008/judge-m4/repro-j-m4-2.mjs split|merge|confirm` (run only): each exits 0. After
  the same reply is pasted again, the split, the merge note and the confirmation are still shown, and Save SDD
  writes them: `th:at:Organization/Name` with `splitFrom` `ot:Organization`; one thing, `ot:Organization`; and
  `th:at:Organization/Cost Center` with its `confirmation`.

### 6. The page

`node tools/build-site.mjs` → `dist/index.html`: 2,414,450 bytes, 111 modules, sha256
`eef50466646f474fd9577005a252a932c83c9ece9c5956a0510a85b93cfd9bc3`. `site.mjs` checks that two builds are identical.

### Judge (M4, re-run on eef50466)

The independent judge (Claude, an agent, at the direction of Aaron Damiano, registrar) wrote this on 2026-12-13.
`p8-judge` now merges prop-008 at `6a2ebe9`. `node tools/build-site.mjs` built `dist/index.html` with sha256
`eef50466646f474fd9577005a252a932c83c9ece9c5956a0510a85b93cfd9bc3`. The rules were unchanged from the first run: no
`src/`, `site/` or `aids/` read, and no Docker. The harness was not changed after the first run. The output files are
in `judge-m4/rerun-eef50466/`.

**Results, against the first run (page `48dec72e`):**

| Run | Seed | On `48dec72e` | On `eef50466` |
|---|---|---|---|
| H-O1 | — | 56 of 56 | **56 of 56** |
| H-O3 | — | 15 of 16 (CV-O4 rerun fails, J-M4-1) | **16 of 16** |
| `repro-j-m4-2.mjs` split / merge / confirm | — | acts gone after the same bytes; save refused | **acts kept; Save SDD writes them** (split `th:at:Organization/Name` `splitFrom` `ot:Organization`; one thing after the merge; `th:at:Organization/Cost Center` with its `confirmation`) |
| V-O1 | `m4-v1.0-vo` | 217 of 300 | **239 of 300** (61 fail; see below) |
| V-O2 | `m4-v1.0-vo` | 300 of 300 | **300 of 300** |
| V-O3 | `m4-v1.0-vo` | 297 of 300 (J-M4-3) | **297 of 300** (J-M4-3, the same 3 sessions) |
| props-verdict | `m4-v1.0-vo` | `violated`, 86 failing cases | `violated`, **64** failing cases, 0 incomplete |

**More of each session's work reached a saved SDD:**

- 659 SDDs were saved, against 575 in the first run (184 of them after recovery), and 483 saves were refused.
- 4,870 mappings and 1,348 things were judged, against 3,494 and 1,009.
- Every SDD-content clause passes in every session except 291.

**J-M4-1 is fixed.** H-O3's CV-O4 scene passes.

**J-M4-2 is fixed as the builder reads it.** After any validated paste, no confirmation or merge was lost.

The remaining 85 "paste" failures, in 59 sessions, are all splits, and they come from the harness, not the page:

- **The cause.** The harness names a split by the attributes shown under its block. A paste of other bytes is
  another report, so other things (R-S39). Undecided items then move to the new reply (CV-O2). The split block stays
  shown on the earlier reply's thing, with none of its items under it.
- **Evidence.** `judge-m4/rerun-eef50466/probe-split-other-bytes.mjs` shows this. The split block is still there
  after the paste of other bytes. The save is refused with E-ACC-THING-ACT, whose `key` is `null`.
- **Session 190.** The same naming accounts for its failure, a split "added" with no items.

I side with the builder: the act is still held, so V-O1's "change only on CV-O2 acts" holds. The harness was not
changed to pass.

**The builder's readings, decided on the text:**

1. **Same bytes are the same reply. Right.**
   - A thing reference is `{report: H, id}` with H the sha256 of the CheckReport (SDD R-S39).
   - The same paste for the same prompt gives the same report.
   - The registrar may still want to say so in words (the builder's question 1).
2. **A different reply's things are other things, and the act stays where it was made. Right.**
   - Moving an act would be the page judging for the person (PR-O8; V-O1 says a paste writes none of them).
   - Not settled by the text: whether the person can tell why the save is now refused. The refusal's `key` is
     `null`, so its row sits above the items and the notice reads only `Nothing was saved.` with no **Go to**.
   - This is the builder's questions 3 and 4, for the registrar. It is not a judge finding: RV-O4 gives no place for
     a null key.
3. **Saving with such an act. Consistent with the text.**
   - R-S38: a confirmation of a thing not written has no effect.
   - R-S39: a reference that names no such thing is E-ACC-THING-ACT.
   - C-S6 was not rerun per save, so whether each refusal is right was not reconstructed.
4. **A relation that no longer fits is cleared, with the text. Right**, by CV-O2's Relation paragraph: "a choice no
   longer among them is cleared, and the page says …".
   - Session 124 (a rejected item, a different reply) fails V-O1's non-act clause in the harness.
   - The cleared text was shown: the decision-text check, which accepts a clearing only with that text, passed.
   - The harness takes V-O1's general "relations change only on CV-O2 acts". I take the builder's side, because CV-O2
     words this exact case.
   - The registrar may want V-O1 to name the exception.

**Still failing, not findings:** sessions 90 and 260. Reject thing reached a carried item that the harness's target
set (the block's items plus the previous SDD's mappings about the block's key) leaves out. CV-O2 (revised
2026-12-12) puts carried items about the thing within its reach. Session 55 now passes.

**Open, one session.** In session 291, Reject thing left one item of its block, `at:Licence 0/Name 2`, `Accepted by
Alice`, after a split, two pastes of other bytes and a merge. The CV-O3 failure in that session follows from the
harness model.

- Not reduced: a Merge, then Reject thing on the survivor, rejects every item. Checked on the minimal fixture, with
  the merged item undecided and with it accepted.
- The seed is recorded for the next triage.
- Session 195 (first run) no longer fails.

**J-M4-3 is unchanged and left with the registrar.** The `Go to {key}` link shows a source key unquoted, in sessions
256, 278 and 283. The builder made no change, and OO-3 is still open.

**Not reached:**

- A minimal reproduction for session 291.
- A V-S1 re-run on `eef50466`: not asked for. The changes are in the review and the project view, not in the
  artifacts' bytes.

#### Harness aligned with the spec text (2026-12-13)

The registrar's instruction is that page-test failures are not waived for final acceptance. A "violated" that rests
on known harness approximations is therefore not a result. The judge (Claude, an agent, at the direction of Aaron
Damiano, registrar) brought the V-O harness (`harness/props/v-o10.mjs`) into line with the spec text ruled on. It was
changed only where the spec text, not the page, settles the question. The results above, and their files, are kept
as they were. The new runs are in `judge-m4/rerun-eef50466/aligned/` and `aligned-2/`.

**Each change, and the sentence it rests on:**

1. **A split is identified by its act's thing reference**, not by the attributes shown under it.
   - SDD R-S39: "A **thing reference** is `{"key": K}` for a thing of the previous SDD that this act writes before
     its merges and splits (carried, or named again in this act), or `{"report": H, "id": "tN"}` for a thing of the
     reply checked by the supplied CheckReport whose sha256 is H."
   - A split of a reply's thing is its block's `data-report` and `data-split-from`.
   - A split of a known thing is its key. The page shows a known thing under each reply section that shows it, and
     the split block with it, carrying that section's `data-report`. Session 190 showed this. The one act is counted
     once.
   - A split on an earlier reply's thing stays held after a paste with other bytes.
2. **Reject thing's reach, as CV-O2 (revised 2026-12-12) states it.**
   - The text: "rejects, as one act per item, every item of the review that names the thing (its type, the
     attributes about it)" and "It also rejects each carried item the previous SDD holds about the thing (the thing a
     reply's type takes again, or a known thing)".
   - An item names the thing when the reply it shows has the thing as the type's `referent` or the attribute's
     `about`. That reply is the one it was accepted on, else the latest validated reply that covers it (CV-O2,
     clarified 2026-12-12).
   - Carried items are reached through the known key, or through the key of the type whose referent the thing is.
   - Unchanged: reach through a merge. CV-O2 says nothing about it. After a merge, any item may change, but only to
     Reject thing's two forms.
3. **A relation cleared after a new reply, with the cleared text shown, is not a V-O1 change.**
   - CV-O2's Relation paragraph: "a choice no longer among them is cleared, and the page says …".
   - The decision-text check still requires that text.
4. **Session 291 was a harness defect, now fixed.**
   - After a merge of t2 into t1, several split blocks carry the same `data-report` and `data-split-from` (the
     survivor, t1). UI-CONTRACT gives a split block no other locator.
   - The harness pressed **Reject thing** on the first of three such blocks, then checked the items of another.
   - It now presses the block it checks, by position, checked against the reference.
5. **A split's moved attributes.**
   - CV-O2 Split: "the moved attributes are shown under a new block `Split from {id}`".
   - The moved attributes are about the thing the split makes. They do not name the thing they were split from, so
     Reject thing on that thing does not reach them. A split block has no reply id, so no reply item names it beyond
     its own items.
   - New check: after a split, a split block holds exactly the attributes checked. 1,194 passes, 0 failures.
6. **`--record DIR`** writes every page interaction with its concrete arguments, so that a session can be replayed.
   This needed no spec text.

**Results on `eef50466`, seed `m4-v1.0-vo`, n = 300:**

| Run | Harness | V-O1 | V-O2 | V-O3 | props-verdict |
|---|---|---|---|---|---|
| Re-run above (`rerun-eef50466/`) | as first run | 239 | 300 | 297 | `violated`, 64 cases |
| `aligned/` | changes 1–6, except a known thing's split by key | 297 (90, 190, 260) | 300 | 297 | `violated`, 6 cases |
| `aligned-2/` | all changes | **298** (90, 260) | **300** | **297** (256, 278, 283: J-M4-3) | `violated`, **5** cases, 0 incomplete |

- `aligned-2/`: 660 SDDs saved (183 after recovery), 481 saves refused.
- 4,885 mappings and 1,351 things judged; every SDD-content clause passes in every session.
- V-S1 with its browser half (seed `m4-v1.0-vs1`, `harness/props/v-s.mjs` as fixed in this milestone):
  **441 of 441** (`rerun-eef50466/v-s1-browser.json`).

**Session 291: not a product defect.**

- The recorded trace (`ddmin-291/session-291.json`) was replayed on the page with `ddmin-291/replay.mjs`.
- **Reject thing** was pressed on each of the three split blocks that share the reference. Each press rejects every
  item under its own block (`replay-full.log`).
- With the original predicate (an item of the pressed block left not rejected), the full trace no longer fails, so
  there is nothing to reduce.
- ddmin (177 replays) reduces the circumstance that misled the harness, two split blocks with one reference, to
  12 units (`ddmin-dupref.json`): load, schema, Build prompt, paste A, name, Accept, Build prompt, paste B, split t1
  of B, split t2 of B, merge t2 into t1, then Reject thing.
- With the fixed harness, session 291 passes.

**Still failing, and why:**

- **Sessions 90 and 260 (V-O1), a question of wording.** **Reject thing** on a known thing reconsidered carried
  **reference** mappings of the thing's type: `at:object-type-attribute~1rack-0~1ip-address-21`; `at:Vendor 0/Status`
  and `at:Vendor 0/IP Address 2`.
  - Each is a self-reference: owner and target are the type whose referent the thing is.
  - SDD R-S37 gives a reference mapping no `about` ("A reference or containment mapping has neither member").
  - R-S35 does not check a relation whose connected type has no mapping. A carried reference on a rejected type is
    therefore not refused.
  - So the text does not say that such a mapping is "about the thing". The harness keeps CV-O2's words, and the page
    reads them more widely.
  - This is left for the registrar, not decided in the harness.
- **Sessions 256, 278 and 283 (V-O3): J-M4-3**, unchanged. The `Go to {key}` link shows the key unquoted. It is with
  the registrar (OO-3).

**For the registrar (wording, not decided in the harness):**

1. Does Reject thing reach a carried reference or containment mapping whose owner or target is the type whose
   referent the thing is? Sessions 90 and 260 are self-references only. Whether the page also reaches a reference
   with only one side on the type was not observed.
2. Should V-O1 name CV-O2's Relation exception (a relation cleared after a new reply, with the text)?
3. Reject thing's reach through a merge: CV-O2 is silent on it. The harness allows any item to change, but only to
   Reject thing's two forms.
4. UI-CONTRACT gives a split block only `data-report` and `data-split-from`. Two split blocks of one thing cannot be
   told apart except by position. This is not a defect: a test can only address them by position.
