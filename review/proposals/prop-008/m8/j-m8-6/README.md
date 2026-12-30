# J-M8-6: after a merge takes a known thing's confirmation onto its block, a split block's pointer still names the reply where the confirmation was made

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed
by the orchestrator (Claude, an agent) in Task Q. It is for the builder. It describes the page only from outside: the
inputs, the actions and what the page shows.

- **Page:** `dist/index.html` at prop-008 `d5344a6` (the UAT candidate, unchanged since `7090d96`), sha256
  `7872cf8a…da4e` (`page-hash.txt`).
- **Found by:** GitHub Actions on `116cde0`, V-O seed `rc-vo-116cde0c4b9e45322b8602a54f85761dd2fd4f69`, session 152
  (`m8/ci-116cde0/v-o-results.json`, steps `known 11` and `known 12`). The judge replayed it locally on the same page
  (`m8/judge-q/ci-116cde0/`) and cut it down to the steps below.
- **Governed by:** SDD-operator CV-O2, *Where an act on a thing is made* (iii); Q-M8-12 (ii) (open; either placement
  admitted meanwhile); UI-CONTRACT's `confirmed-elsewhere-note` / `go-to-confirmation`.
- **Already listed:** `m8/ISSUES.md` §1 ("A 'Go to the confirmation' link's text after three chained acts", Product,
  minor, fix before release) and `m8/V3-UAT.md`, *Known issues*. This report gives it a judge's number, a repro and a
  regression (`--recorded 116cde0`). The same shape as J-M8-5, reached by another route.

## Inputs (all in this folder)

| File | What it is |
|---|---|
| `previous.jsonld` | the previous SDD the session saved in its first phase (recording event 60) |
| `schema.json` | the schema (event 61) |
| `reply-1.txt` … `reply-8.txt` | the replies checked in the second phase (events 71 to 74, 92, 96, 101, 107; reply 8 is reply 4 again) |
| `repro.mjs` | the steps below, run by Playwright on `dist/index.html`. It prints the blocks of the thing after step 8, then `VERDICT` lines |
| `repro-output.txt` | its output: the defect |
| `repro-merge-first-output.txt` | its output with `--merge-first`: step 8 before step 7 |
| `control-output.txt` | its output with `--no-merge`: step 8 left out |

`NODE_PATH=<a folder holding playwright> node repro.mjs [--merge-first | --no-merge]` runs the steps. Write
`L4` for the known thing `th:at:object-type-attribute~1contract-1~1label-4`.

## Steps

Use a browser that cannot open folders, so that the page shows **Open previous SDD** and **Open schema**.

1. Load the page. **Open previous SDD**: `previous.jsonld`. **Open schema**: `schema.json`. **Your name**:
   `Name "quoted" \ back`.
2. **Reconsider** the seven keys `repro.mjs` lists.
3. **Lines per batch** `2`, then **Build prompt**.
4. Paste replies 1 to 4, each with **Check reply** (all validated). **Accept** the sixteen items `repro.mjs` lists.
5. Paste reply 5 (validated: `Reply f225f73e`, section A). In A, on the known block `L4`, press **Confirm assessed**.
6. Paste reply 6 (validated: `Reply 40f6311a`, section B), then replies 7 and 8.
7. In B, on the known block `L4`, press **Split…**, check `at:object-type-attribute~1contract-1~1serial-number-2`,
   press **Split**.
8. In B, on the known block `L4`, press **Merge with…**, choose `t2`, press **Merge**.
9. On B's block `Split from L4`, press **Go to the confirmation**.

## What the page does

After step 8:
- The page shows **one** confirmation of `L4` (`Evidence and rationale assessed by Name "quoted" \ back. …`), on B's
  known block `L4`, the block that holds the merge note (`L4 and t2 are to be merged; …` with **Clear decision**).
- A's block `L4`, where **Confirm assessed** was pressed, shows no confirmation and no confirmation pointer. It and
  the other sections' `L4` blocks say `t2 of Reply 40f6311a is merged into L4; the merge is on its block in Reply
  40f6311a.` with **Go to the merge** (the merged-from note of a known survivor).
- B's block `Split from L4` says `The confirmation of L4 is on its block in Reply f225f73e.` with **Go to the
  confirmation**.

At step 9 the focus goes to the confirmation in **B** (`Reply 40f6311a`), the split block's own section. Reply
`f225f73e`, which the text names, shows no confirmation. `repro-output.txt`:
`VERDICT the named reply shows a confirmation: false; the focus is in the named reply: false`, `VERDICT defect: true`.

**The other order** (`--merge-first`, the order `m8/ISSUES.md` names: the merge, then the split): the same, `VERDICT defect: true` (`repro-merge-first-output.txt`).

**Control** (`--no-merge`): the confirmation stays in A, the split block names `Reply f225f73e`, and the link focuses
the confirmation there (`VERDICT defect: false`). So the stale text comes with the merge.

## What the text says

- **CV-O2, *Where an act on a thing is made* (iii).** Another section's block says `The confirmation of {thing} is on
  its block in Reply {h}.`, and `Go to the confirmation` "brings the authoritative confirmation into view and focuses
  it."
- **Q-M8-12 (ii)** (open) admits either placement once a merge made in another section stands:
  - **A1:** the confirmation stays where it was made (A). Then the link must bring A's confirmation, and B must show
    none.
  - **A2:** it moves to the merge's authoritative block (B), "and the known block in A says the confirmation pointer,
    naming B". Then no pointer may name A.
- The page places it by A2 and words the split block's pointer by A1. Under either option, one link's text and its
  target disagree. This is J-M8-5's reasoning; Q-M8-12 (ii) decides which side the fix takes, not whether there is a
  defect. `m8/ISSUES.md` §2 recommends A2; under A2 the fix is the pointer's text (`… in Reply 40f6311a.`), or no
  pointer on a block in the confirmation's own section.

## User impact and release class

- **Impact:** wording and navigation only. The pointer names a reply whose section shows no confirmation; the link
  itself takes the person to the only confirmation. No decision changes. The act keeps its name and time (CV-O3:
  "Nothing saved depends on where an act is shown"). In CI's session every other V-O1 clause passed, among them the
  acts exported against the actions performed and every SDD saved against the decisions held.
- **Release-blocker classes:** none. It loses no decision, misattributes no act (the confirmation's name and time
  are unchanged; only the reply named as its place is wrong), produces no incorrect accepted output, and prevents no
  supported workflow (the link reaches the confirmation, and **Clear decision** is there).
- **Reach:** a known thing (a previous SDD open), **Confirm assessed** on it in one reply's section, and a split and a
  merge of it in a later reply's section. None of the UAT walkthrough's U1 to U4 does this.

## Regression

`node harness/props/v-o10.mjs --recorded 116cde0 --no-pins` fails the V-O1 clause "the reply that … names is the
reply whose block Go to the split or Go to the confirmation focuses" (2 failures, steps `known 11` and `known 12`)
until the page is fixed, as `--recorded 4ab8a6e` did for J-M8-5.

## Re-issued on CCO 2.2 (SDD v1.1, 2026-12-30)

The judge (Claude, an agent) re-issued this folder's inputs on the CCO 2.2 term list (`terms_sha256` `be994b77…`,
Ontology-Template commit `cb4d874a…`) at the registrar's direction, relayed by the builder and orchestrator, so that
the scene still occurs after the move. The method is SDD §11 rule C's. The v1.0 bytes of every changed file are kept,
byte for byte, in `superseded/v10/` here. The page, hashes and recordings named above are v1.0's and are kept as the
record of what was found. In particular, `Reply …` prefixes in the steps are v1.0 report hashes, and the page shows
the new ones.

- Every reply's `skeletonSha256` is the sha256 of the Skeleton C-S2 makes from this schema on the CCO 2.2 term list
  (`61adc8bf…`). Rule C (1): that Skeleton differs from v1.0's only in `termListSha256`, and with that member set back to
  `a9e01756…` it hashes to the v1.0 value the replies carried.
- `previous.jsonld`: re-pinned to `be994b77…` and `cb4d874a…`. On `a9e01756…`, R-S17 R2 carries nothing, so the
  seven keys of step 2 would not be carried items to reconsider. `at:object-type-attribute~1contract-1~1name-3`'s
  attribute relation `cco:ont00001935` (*has father in law*, removed) becomes `bfo:BFO_0000183` (*environs*), which
  names no domain or range either, so that R-S17 R6 carries it. No other byte changes.
- `reply-1.txt` to `reply-8.txt`: only `skeletonSha256`. Every term in them is permitted on CCO 2.2 and passes R-S8
  as before.
