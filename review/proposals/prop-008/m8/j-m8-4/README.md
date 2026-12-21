# J-M8-4: J-M8-2's variant made by merges; the earlier reply's section shows a second block marked as `t1`, holding its merge note

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed
by the orchestrator (Claude, an agent) in Task N. It is for the builder. It describes the page only from outside: the
inputs, the actions and what the page shows.

- **Page:** `dist/index.html` built from prop-008 `62deda9`, sha256 `fbd2929e…ed9c` (`page-hash.txt`).
- **Found by:** the orchestrator's case (b) in Task N, reproduced by the judge with `repro.mjs`. No V-O session has
  drawn it yet.
- **Related:** J-M8-2 (`m8/j-m8-2/`), fixed on this page for a known thing merged in the later section with no merge of
  its own in the earlier one.
- **Governed by:** SDD-operator CV-O2, M-Q1's decided points (1) and (2), and the spec delegate's N-Q2 (`m8/spec.md`,
  *Addendum: the builder's J-M8-2 and J-M8-3 points*), decided. Not Q-M8-2: that question covers only what B's `t1`
  shows for the first merge, and which block shows a pair of two referents in B.

## Inputs (all in the repository)

| File | What it is |
|---|---|
| `fixtures/witnesses/minimal/sdd-thing-ice.jsonld` | the previous SDD (W-PRO8-Δ16's): known things `ot:Organization` and `th:at:Organization/Cost Center` |
| `fixtures/jira-assets/minimal-organization-v2.json` | the schema |
| `fixtures/witnesses/minimal/proposal-org-new-cc-ice-a.txt` | reply A |
| `fixtures/witnesses/minimal/proposal-org-new-cc-ice-b.txt` | reply B (A with another label for `t1`) |
| `repro.mjs` (this folder) | the steps below, run by Playwright on `dist/index.html`; it prints the blocks after each step and a `VERDICT` line per decided point |
| `repro-output.txt` | its output: the defect |
| `control-output.txt` | its output with `--no-merge-b` (step 7 left out): no defect |

`NODE_PATH=<a folder holding playwright> node repro.mjs` runs the steps.

## Steps

Use a browser that cannot open folders, so that the page shows **Open previous SDD** and **Open schema**.

1. Load the page. **Open previous SDD**: `sdd-thing-ice.jsonld`. **Open schema**: `minimal-organization-v2.json`.
2. Type `Aaron Damiano` in **Your name**. **Reconsider** `ot:Organization`. Press **Build prompt**.
3. Paste reply A and press **Check reply** (validated).
4. **Accept** `at:Organization/Cost Center` (shown in A's section).
5. In A's section, on the known block `th:at:Organization/Cost Center`, press **Merge with…**, choose
   `ot:Organization` (the known thing, radio value `k:ot:Organization`), press **Merge**.
   - A's section now shows `t1` and the known block `ot:Organization`, which holds Cost Center and the note
     `th:at:Organization/Cost Center and ot:Organization will be saved as ot:Organization.` with **Clear decision**.
     This is right.
6. Paste reply B and press **Check reply** (validated).
7. In B's section, on `t1`'s block, press **Merge with…**, choose `ot:Organization`, press **Merge**.

## What the page does after step 7

A's section (`Reply 4deea2dc`) shows **no** block for `ot:Organization` and **two** blocks with `data-thing="t1"` and
A's report as `data-report`:
1. A's own `t1`, with no item.
2. A second `t1`, which holds Cost Center (`Accepted by Aaron Damiano`), says
   `ot:Organization of Reply 3cc841b5 is merged into t1; the merge is on its block in Reply 3cc841b5.` with `Go to the
   merge`, and holds the first merge's note `th:at:Organization/Cost Center and ot:Organization are to be merged; the
   key they will be saved as is not yet determined.` with its **Clear decision**, and the acts **Reject thing** and
   **Merge with…**.

B's section shows its `t1` with the second merge's note and a pointer for the first merge (`th:at:Organization/Cost
Center of Reply 4deea2dc is merged into t1; …`). Both notes read the neutral text, as a chain holding a pair of two
referents must (K-Q2). Those are not part of this defect.

**Control.** Leave out step 7. A's section keeps the known block `ot:Organization`, holding Cost Center and the first
merge's note with its **Clear decision**, and one `t1` (`control-output.txt`).

## What the text says

- **CV-O2, M-Q1 (1) and (2)** (clarified 2026-12-15): an earlier section that names a known thing which a later merge
  put into a later reply's thing shows it "by its key, with `Known from the previous SDD`", and "No block in that section
  is marked as the survivor or carries the survivor's id".
- **N-Q2** (decided 2026-12-15, this case): A must show one block for `ot:Organization` by its key, with A's report and
  no `data-thing` of B's, holding the first merge's note, its **Clear decision**, and A's items about
  `ot:Organization` and Cost Center; and no other block marked as `t1` but A's own. "The page's second block marked as
  B's `t1` is a defect, as in J-M8-2."
- **CV-O2, Where an act on a thing is made** (Q-M7-1 A): the first merge's authoritative block is in A, the survivor's
  block there; here that is `ot:Organization`'s, not a `t1`.
- **J-M6-6:** two blocks in one section with one report, both marked `t1`, are a page defect whichever option is chosen.

`repro-output.txt`'s `VERDICT` lines: known blocks `ot:Organization` in A 0 (want 1); the first merge's note on it
false; Cost Center in it false; blocks in A marked `t1` 2 (want 1).

## What the text leaves open (not part of this defect)

- What `ot:Organization`'s block in A says of B's merge, and whether it offers acts other than the first merge's
  **Clear decision**: Q-M8-12 (i).
- What B's `t1` shows for the first merge (the pointer and its `{id}`), and which block shows B's pair of two
  referents: Q-M8-2 as extended.

## On the final page `3737e3df` (Task N): fixed

`repro.mjs` was run again on prop-008 `360ba33`'s page, sha256 `3737e3df…acac` (before and after:
`m8/judge-n/repro/page-hash.txt`). Outputs: `m8/judge-n/repro/j-m8-4-output.txt` (steps 1 to 7) and
`j-m8-4-control-output.txt` (`--no-merge-b`).

- **After step 7.** A's section shows:
  - its own `t1`, with no item;
  - one known block `ot:Organization` (A's report), holding Cost Center (`Accepted by Aaron Damiano`), the
    merged-into note `ot:Organization is merged into t1 of Reply 3cc841b5 and will be saved with it.` with **Go to the
    merge**, and the first merge's note (neutral) with its **Clear decision**. It offers no act but that
    **Clear decision**.
- **`VERDICT` lines, all as N-Q2 wants:**
  - known blocks `ot:Organization` in A: 1;
  - the first merge's note is on it;
  - Cost Center is in it;
  - blocks in A with B's report: 0;
  - blocks in A marked `t1`: 1 (A's own, holding none of A's items about the two things).
- **What the text leaves open.** The merged-into note on that block is Q-M8-12 (i), option A, admitted. B's `t1` shows
  the second merge's note and a pointer for the first merge (Q-M8-2 as extended, admitted).
- **The control** is the same as on `fbd2929e`.
