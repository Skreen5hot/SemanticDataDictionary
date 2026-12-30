# J-M8-5: a split block's Go to the confirmation names one reply and focuses a confirmation in another

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed
by the orchestrator (Claude, an agent) in Task O. It is for the builder. It describes the page only from outside: the
inputs, the actions and what the page shows.

- **Page:** `dist/index.html` at prop-008 `360ba33` (unchanged at `7410c0b`), sha256 `3737e3df…acac`
  (`page-hash.txt`).
- **Found by:** GitHub Actions on `4ab8a6e`, V-O seed `rc-vo-4ab8a6e7283a0a4caa69880c0f35ad7b99dc0891`, session 101
  (`m8/ci-4ab8a6e/release/browser-properties/v-o-results.json`). The judge replayed it locally on the same page
  (`m8/judge-o/replay/`) and cut it down to the steps below.
- **Governed by:** SDD-operator CV-O2, *Where an act on a thing is made* (iii), and UI-CONTRACT's
  `confirmed-elsewhere-note` / `go-to-confirmation`.
- **Related:** Q-M8-7 (open) governs where a confirmation of a known survivor of merges made in two sections is shown.
  It does not decide this defect (below). Q-M8-2 (open) governs which block shows a merge of two referents
  (`ot:Server 1` with `ot:Data "Center" 0`).

## Inputs (all in this folder)

| File | What it is |
|---|---|
| `previous.jsonld` | the previous SDD the session saved in its first phase (recording event 77) |
| `schema.json` | the schema (event 78) |
| `reply-x.txt` | reply X, batch 1/2 (event 98) |
| `reply-y.txt` | reply Y, batch 2/2 (event 99) |
| `repro.mjs` | the steps below, run by Playwright on `dist/index.html`. It prints the blocks after step 8, then a `VERDICT` line per point |
| `repro-output.txt` | its output: the defect |
| `control-output.txt` | its output with `--no-merge-x`: steps 6 and 8 left out |

`NODE_PATH=<a folder holding playwright> node repro.mjs` runs the steps.

## Steps

Use a browser that cannot open folders, so that the page shows **Open previous SDD** and **Open schema**.

1. Load the page. **Open previous SDD**: `previous.jsonld`. **Open schema**: `schema.json`.
2. Type a name in **Your name**. **Reconsider** the 17 keys `repro.mjs` lists, among them `ot:Data "Center" 0`,
   `ot:Server 1` and `at:Server 1/Notes 2`.
3. **Lines per batch** `3`, then **Build prompt**: two batches.
4. Paste reply X and press **Check reply** (validated, `Reply c3c99168`). Then reply Y (validated, `Reply b8737c5d`).
5. In Y's section, on the known block `ot:Server 1` (an information content entity), press **Confirm assessed**.
6. In X's section, on the known block `th:at:Server 1/Notes 2`, press **Merge with…**, choose `ot:Data "Center" 0`,
   press **Merge**.
7. In Y's section, on the known block `ot:Server 1`, press **Merge with…**, choose `ot:Data "Center" 0`, press
   **Merge**.
8. In X's section, on the known block `ot:Data "Center" 0`, press **Split…**, check `at:Data "Center" 0/a~1b~0c 2`,
   press **Split**.
9. On X's new block `Split from ot:Data "Center" 0`, press **Go to the confirmation**.

## What the page does

After step 8, the confirmation (`Evidence and rationale assessed by …`, with **Clear decision**) is shown in two
places:
- in X's section, on the known block `ot:Data "Center" 0`;
- in Y's section, on the known block `ot:Data "Center" 0`.

X's block `Split from ot:Data "Center" 0` says `The confirmation of ot:Server 1 is on its block in Reply b8737c5d.`
with **Go to the confirmation**.

At step 9, the focus goes to the confirmation in **X's** section (`Reply c3c99168`), on `ot:Data "Center" 0`'s block.
That is the section of the split block itself. It is not `Reply b8737c5d`, which the link names and where
**Confirm assessed** was pressed. The `VERDICT` lines in `repro-output.txt` record this.

**Control** (`control-output.txt`): leave out the merge in X (step 6). The page then shows the confirmation in Y's
section only, and X offers no **Split…** on `ot:Data "Center" 0`, so step 8 is left out too. So the copy of the
confirmation in X comes with X's own merge into `ot:Data "Center" 0`. This makes that block authoritative for one merge
and a pointer for the other (Q-M8-7's case).

## What the text says

- **CV-O2, *Where an act on a thing is made*.** A **Confirm assessed** is made in the section of the block whose
  **Confirm assessed** was pressed; "The act's authoritative block is in that section". Under (iii), another
  section's block for the thing says `The confirmation of {thing} is on its block in Reply {h}.`, with `{h}` the
  report "for the section where it was made". The link `Go to the confirmation` "brings the authoritative
  confirmation into view and focuses it."
- Here the act was made in Y. The page's own text names Y. The link brings a confirmation in X.

## Why Q-M8-7 does not decide it

Q-M8-7 asks where the confirmation of a known survivor of merges made in two sections is shown:
- **Option A:** where its **Confirm assessed** was made. That is Y. The link should then focus Y's confirmation, and
  X should show none.
- **Option B:** on the block of the merge made first. That is X's merge, step 6. The confirmation would then be in X,
  and a block in X would not say it is in `Reply b8737c5d`.

The page shows it in both sections, each with its **Clear decision**. Its link's text follows A and its focus follows
B. Under either option, the text and the target of one link disagree. Q-M8-7 decides which side the fix takes, not
whether there is a defect.

## What the text leaves open (not part of this defect)

- Whether the confirmation may be shown in both sections: Q-M8-7. V-O admits either place, and counts it.
- Which block shows the merge of the two type keys `ot:Server 1` and `ot:Data "Center" 0`: Q-M8-2.

## Re-issued on CCO 2.2 (SDD v1.1, 2026-12-30)

The judge (Claude, an agent) re-issued this folder's inputs on the CCO 2.2 term list (`terms_sha256` `be994b77…`,
Ontology-Template commit `cb4d874a…`) at the registrar's direction, relayed by the builder and orchestrator, so that
the scene still occurs after the move. The method is SDD §11 rule C's. The v1.0 bytes of every changed file are kept,
byte for byte, in `superseded/v10/` here. The page, hashes and recordings named above are v1.0's and are kept as the
record of what was found. In particular, `Reply …` prefixes in the steps are v1.0 report hashes, and the page shows
the new ones.

- Every reply's `skeletonSha256` is the sha256 of the Skeleton C-S2 makes from this schema on the CCO 2.2 term list
  (`9c5b902d…`). Rule C (1): that Skeleton differs from v1.0's only in `termListSha256`, and with that member set back to
  `a9e01756…` it hashes to the v1.0 value the replies carried.
- `reply-x.txt`: `at:Data "Center" 0/Größe`'s `relation` `cco:ont00001774` (*has brother*, removed) becomes
  `bfo:BFO_0000183` (*environs*).
- `reply-y.txt`: `at:Server 1/Ports~1Protocols`'s `cco:ont00001925` (*is used by*) becomes `bfo:BFO_0000124`
  (*location of*). On CCO 2.2 *is used by* has domain material entity and range Agent, which `ot:Server 1`,
  classed Information Content Entity, fails by errors (E-CHK-RANGE). At v1.0 it named neither, and *location of*
  names neither.
- `previous.jsonld`: re-pinned to `be994b77…` and `cb4d874a…`. The same two relations change as in the replies.
  `at:Server 1/Capacity GB 2`'s attribute relation `cco:ont00001823` (*has paternal uncle*, removed) becomes
  `bfo:BFO_0000066` (*occurs in*), so that R-S17 R6 carries each mapping as at v1.0. No other byte changes.
- Each replacement names no domain or range, like the term it replaces at v1.0, so R-S8 checks nothing for these
  pairs. The relations are not part of the scene (the merges, the split and the confirmation are).
