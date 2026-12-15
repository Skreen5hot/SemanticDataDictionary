# J-M8-2: a confirmed known thing merged into a later reply's thing; the earlier reply's section shows a second block marked as its own `t1`

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed
by the coordinator (Task M). It is for the builder. It describes the page only from outside: the inputs, the actions
and what the page shows.

- **Page:** `dist/index.html` built from prop-008 `b4f66f8`, sha256 `8bad6d02…0ce1`.
- **Found by:** the judge's local V-O run on the fresh seed `m8-m-a`, n = 300: session 237, step known 7
  (`m8/judge.md`, M4). It reproduces by seed (`--recorded m8-m-a`), and with the shorter steps below.
- **Related:** J-M6-6 (V-O session 110 on pages 8551a9e7 and 96c1b02e). That was this defect's mirror image: a known
  thing merged into an *earlier* reply's thing, and a *later* reply's section showed two blocks marked as its `t1`. The
  fix for it (W-PRO8-Δ16) does not cover the case where the merge is made in the later reply and the known thing
  carries a confirmation made in the earlier one.

## Inputs (all in the repository)

| File | What it is |
|---|---|
| `fixtures/witnesses/minimal/sdd-thing-ice.jsonld` | the previous SDD (W-PRO8-Δ16's) |
| `fixtures/jira-assets/minimal-organization-v2.json` | the schema (W-PRO8-Δ16's) |
| `fixtures/witnesses/minimal/proposal-org-new-cc-ice-a.txt` | reply A |
| `fixtures/witnesses/minimal/proposal-org-new-cc-ice-b.txt` | reply B (A with another label for `t1`) |
| `repro.mjs` (this folder) | the steps below, run by Playwright on `dist/index.html` |
| `repro-output.txt` (this folder) | its output with step 4 (`--confirm-a`): the defect |
| `control-output.txt` (this folder) | its output without step 4: no defect |

`NODE_PATH=<a folder holding playwright> node repro.mjs --confirm-a` runs the steps. Both replies name `t1` (the
referent of `ot:Organization`) and the known thing `th:at:Organization/Cost Center` (the `about` of Cost Center).

## Steps

Use a browser that cannot open folders, so that the page shows **Open previous SDD** and **Open schema**.

1. Load the page. **Open previous SDD**: `sdd-thing-ice.jsonld`. **Open schema**: `minimal-organization-v2.json`.
2. Type `Aaron Damiano` in **Your name**. **Reconsider** `ot:Organization`. Press **Build prompt** (Lines per batch
   empty).
3. Paste reply A and press **Check reply**. The page shows `Validated: …`.
4. On A's known block `th:at:Organization/Cost Center`, press **Confirm assessed**.
5. **Accept** `at:Organization/Cost Center` (shown in A's section).
6. Paste reply B and press **Check reply**. The page shows `Validated: …`. The sections are A's (`Reply 4deea2dc`),
   then B's (`Reply 3cc841b5`):
   - A's section shows `t1` (no item) and the known block `th:at:Organization/Cost Center`, which holds Cost Center
     (`Accepted by Aaron Damiano`) and the confirmation.
   - B's section shows `t1`, holding `ot:Organization` (Reconsidering), and the known block (no item).
7. In B's section, on `t1`'s block, press **Merge with…**, choose `th:at:Organization/Cost Center`, press **Merge**.

## What the page does

- B's `t1` block holds the note `t1 and th:at:Organization/Cost Center are to be merged; the key they will be saved as
  is not yet determined.` with its **Clear decision**, and the confirmation. This is right: B's `t1` is the survivor's
  authoritative block.
- A's section no longer shows the known block. It shows **two** blocks, each with `data-thing="t1"` and A's report as
  `data-report`:
  1. A's own `t1`, with no item.
  2. A second `t1`, which holds Cost Center (`Accepted by Aaron Damiano`) and says
     `th:at:Organization/Cost Center of Reply 3cc841b5 is merged into t1; the merge is on its block in Reply 3cc841b5.`
     with `Go to the merge`.

**Control.** Leave out step 4, so that the known thing has no confirmation. A's section then keeps the known block by
its key, holding Cost Center and saying `th:at:Organization/Cost Center is merged into t1 of Reply 3cc841b5 and will
be saved with it.` It shows one `t1` (`control-output.txt`). So only the confirmation made in A changes what A's
section shows.

## What the text says

- **SDD-operator CV-O2** (where replies' sections are described):
  > Thing ids repeat across replies (`t1`); a thing's block is told apart by its section and its report.
  - A's section shows two blocks with the same section, the same report and the same id. Nothing tells them apart.
- **`harness/UI-CONTRACT.md`, "A thing of the reply":** the block has `data-report="<sha256 of its CheckReport>"`.
  "A thing's block is addressed by its section (`data-report`) and `data-thing`."
  - The second block stands for B's `t1`: it says the merge is "on its block in Reply 3cc841b5", the survivor's block.
    But it carries A's report. So it is marked as A's `t1`.
- **CV-O2, Merge with…** (2026-12-14, J-M6-6 option C), on a known thing merged away and shown in another section:
  > the block inherits no other reply's identity or confirmation and is never marked as another reply's thing.
- **CV-O2, the known-survivor clause:** the text `{id} of Reply {h} is merged into {thing}; the merge is on its block in
  Reply {h}.` is given only "When the survivor is a known thing", for "every other section that shows a block for that
  known thing".
  - Here the survivor is B's `t1`, not a known thing. The merge note is on B's `t1` block, and CV-O2 says the block
    that shows a merge is its survivor's.
  - So the clause that the second block's text comes from does not apply to it.
- **J-M6-6** (`m6/spec-open-questions.md`), on the mirror case:
  > Two blocks in one section, with one report, both marked `t1` …
  >
  > Under today's text the duplicate `t1` block is a page defect whichever option is chosen.
  - The registrar's ruling on J-M6-6 (option C) did not change that.

So the second `t1` block in A's section is a defect, whatever A's section should show in its place.

## What the text leaves open (not part of this defect)

CV-O2 says what a **later** reply's section shows for a known thing merged away: the known block by its key, with
`{thing} is merged into {id} of Reply {h} and will be saved with it.` It does not say what an **earlier** reply's
section shows, here A's, when it names the known thing and holds an item about it.

The control shows the page using the later-reply rendering there. The judge does not judge that rendering, and puts
it as question M-Q1 (`m8/judge.md`, M5). A fix that removes the second `t1` block needs only to show nothing marked as
A's `t1` but A's own `t1`.

## Observed in the V-O session

This is session 237 of `m8-m-a`, in the phase with a previous SDD. The section hashes below are the judge's replay's.
The reports' hashes differ from run to run of the seed; the steps are the same.
- **Known step 0:** the known thing `th:at:Cost~0Center 0/Active` was confirmed in the earlier section, `78e3316c`.
  That section also holds an item accepted there (`at:Organization 1/Status 2`) under the known block.
- **Known step 7:** in the later section, `ae852153`, the known block's **Merge with…** chose that section's `t2`. The
  merge note went on `t2`'s block.
- Section `78e3316c` then showed two blocks with `data-thing="t2"` and its own report:
  - its own `t2`;
  - a second one holding Status 2 and saying
    `th:at:Cost~0Center 0/Active of Reply ae852153 is merged into t2; the merge is on its block in Reply ae852153.`

`judge-m/replay/s237-dump.txt` holds the blocks before and after the merge, with their attributes.
