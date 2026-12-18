# J-M8-8: a known thing shown in two reply sections gets the save check's row twice

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed by
the orchestrator (Claude, an agent) in Task S. It is for the builder. It describes the page only from outside: the
inputs, the actions and what the page shows.

- **Page:** `C:/Users/aaron/sdd-wt/pages/29cc96c1/dist/index.html`, sha256 `29cc96c1…af73e` (`page-hash.txt`, taken
  before and after the run). **Still present on `4628b58e…0cea`**, the builder's corrected page
  (`repro-output-4628b58e.txt`, `page-hash-4628b58e.txt`).
- **Found by:** V-O1's clause "at most one row of the save check is shown, the current preview's". The diagnostic
  runs that show it are m4 session 271 (`m8/judge-s/v-o-eea96c4/m4.json.gz`; the earlier sets also list sessions of
  704f416 and m8-p-b).
- **Governed by:**
  - SDD-operator CV-O3, *Nothing stale*, with the sentence added on 2026-12-18 for Task S, distinction 3 (prop-008
    `e855ff7`): "A second row of the save check, or a row that is not the current preview's, is a defect of the page."
  - V-O1: "At most one row of the save check is shown, the current preview's, and it is where a save's row would be."
  - UI-CONTRACT, *One row of the save check*: "at most one `problem-row` with `data-save-check` on the page".
  - RV-O4: a C-S6 refusal about a thing "is on the block of the thing whose key it names". As answered in S-Q2
    (prop-008 `546bab6`): when more than one block stands for the thing, the row is on exactly one. It is on the
    authoritative block of the first standing act that names the thing (merges as made, then splits, then
    confirmations); otherwise on the thing's block in the last section, in page order, that shows one; never on a
    pointer block.
- **Severity:** moderate. Nothing wrong is saved, since the save is refused either way. But the page shows one
- **Resolved on `c00482d7…7b17`** (the builder's `ad81eae`; final run, hash checked before and after, `judge-s/final-c00482d7/`): rows per step `[0,1,1,1]`, the one row on B's known block
  (`j-m8-8-repro.txt`). `oneRow` and `rowThing` pass in all 14 sets.
- **On `cb26b44a…a551`** (the builder's page for J-M8-7 to -9; hash checked before and after, `page-hash-cb26b44a.txt`): resolved. Rows per step `[0,1,1,1]`; after reply B the one row is on B's known
  block (`repro-output-cb26b44a.txt`).
  refusal as two, in two places, which the ruling forbids.

## Steps

`node repro.mjs <dist dir>`, run from a folder under one whose `node_modules` holds Playwright, does the following (`repro-output.txt`):

1. **W-PRO8-Δ20 (a)'s opening.**
   - Open `minimal/sdd-thing-ice.jsonld` as the previous SDD, then `minimal-organization-v2.json`.
   - Type "Aaron Damiano".
   - Press **Reconsider** on `ot:Organization`, then **Build prompt**.
   - Paste reply A, `minimal/proposal-org-new-cc-ice-a.txt`.

   No row of the save check is shown.
2. **Accept Cost Center on A.** Do not press **Confirm assessed** on the known block. The preview refuses with
   `E-ACC-UNCONFIRMED · th:at:Organization/Cost Center · …`. Its one row is on A's known block
   `th:at:Organization/Cost Center`. This is correct.
3. **Paste reply B,** `minimal/proposal-org-new-cc-ice-b.txt`. A's section stays, since it holds the accepted item.
   B's section also shows the known block `th:at:Organization/Cost Center`. The page now shows **two** rows of the
   save check, identical, one on each known block:

   | | Section | Block | Row |
   |---|---|---|---|
   | 1 | A, `4deea2dc` | `th:at:Organization/Cost Center` (known) | `E-ACC-UNCONFIRMED · th:at:Organization/Cost Center · — · cco:ont00000965 · R-S38 — …` |
   | 2 | B, `3cc841b5` | `th:at:Organization/Cost Center` (known) | the same text |

4. **Accept `ot:Organization` on B.** There are still two rows.

The script ends with `VERDICT more than one row of the save check at some step …: true`, then the S-Q2 verdicts for
steps 3 and 4 and `VERDICT J-M8-8 present: true|false`. On `4628b58e` (`repro-output-4628b58e.txt`), the rows per
step are still `[0,1,2,2]`, and J-M8-8 is present.

The recorded V-O sessions show the same thing for E-ACC-THING-ACT (`session-271-29cc96c1.txt` and `…-failures.json`, from
`node harness/props/v-o10.mjs --dist <dist dir> --recorded m4 --sessions 271`). In m4 session 271, the known thing
`ot:object-type~1cost-center-0-0` is shown in two sections after a later reply. Each of its blocks holds the row,
through a split, a Reject thing and the save.

## Expected

One row of the save check on the page. No act names `th:at:Organization/Cost Center`: no merge, split or confirmation
was made. So by S-Q2, after steps 3 and 4 the one row is on B's known block `th:at:Organization/Cost Center`
(section `3cc841b5`, the last in page order that shows the thing), and A's block shows none. After step 2, the one
row is on A's block, as now.

V-O1 checks the same rule on every recorded set (`rowThing` in `harness/props/v-o10.mjs`, after `546bab6`).
