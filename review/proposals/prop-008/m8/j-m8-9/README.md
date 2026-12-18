# J-M8-9: a save refused with E-ACC-THING-ACT on a thing key shows no row, before or after the press

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed by
the orchestrator (Claude, an agent) in Task S. It is for the builder. It describes the page only from outside: the
inputs, the actions and what the page shows.

- **Page:** `C:/Users/aaron/sdd-wt/pages/29cc96c1/dist/index.html`, sha256 `29cc96c1…af73e`. The page was checked
  before and after the run. **Still present on `4628b58e…0cea`**, the builder's corrected page: the final b6cd6c4 run
  gives the same three failures, at steps 27 and 29 and the final press (`m8/judge-s/v-o-4628b58e/b6cd6c4.json.gz`).
- **Found by:** V-O1's clause "the save preview shown … equals the outcome of Save SDD pressed next in the same state".
  The case is recorded set b6cd6c4, session 265, at the presses of steps 27 and 29 and at the final press. It was found
  in the diagnostic run with harness `eea96c4` (`m8/judge-s/v-o-eea96c4/b6cd6c4.json.gz`), and again alone with harness
  `5e235b7` (`session-265-29cc96c1.txt`, `session-265-29cc96c1-failures.json`, which holds the whole session's trace).
- **Governed by:**
  - CV-O3, *Every refused save says its own reason*. For a refusal that names a thing key: "`Nothing was saved. {key}:
    {message} ({code}; its row is on the thing.)` and the link `Go to {key}`, which brings into view and focuses the
    block that holds the row: the block of the reply thing the key was assigned to, a known thing's, a split's, or for
    a thing merged away its survivor's".
  - CV-O3, *Where the outcome is shown*: "When the preview refuses, its row (RV-O4) is where a refused save's row is".
  - V-O1: "At most one row of the save check is shown, the current preview's, and it is where a save's row would be".
  - RV-O4: the row "is on the block of the thing whose key it names".
- **Severity:** moderate. Nothing wrong is saved. But the refusal's row, which the notice points to, is on no block,
  and Go to `ot:Laptop 0` cannot bring it into view.

## What the page shows (session 265, before the press of step 27)

The session's acts include, in this order (the full trace, with rejected pastes and name changes, is in the JSON):
1. **Reject thing** on t1 of reply a142….
2. Accept and Accept all on reply 0f53…'s items.
3. **Split…** on t1, then **Reject thing** on the split's block, in reply 93cb….
4. Accept all, then Accept on 0f53…'s Purchase Date.

Then the page shows:
- **The preview:** no `problem-row[data-save-check]` anywhere on the page. The type card `ot:Laptop 0` reads, in
  answer 5: `Save blocked by this card's type mapping. A merge or split names ot:Laptop 0, the referent of a type this
  act rejects; this act does not write it. Clear that act or decide the type again.`
- **Save SDD:** nothing is downloaded. The notice reads `Nothing was saved. ot:Laptop 0: A merge or split names ot:Laptop
  0, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.
  (E-ACC-THING-ACT; its row is on the thing.)`.
- **After the press:** still no row of the save check on the page.

The same holds at step 29 and at the final press.

## Steps

`node harness/props/v-o10.mjs --dist <dist dir> --recorded b6cd6c4 --no-pins --sessions 265` (with `NODE_PATH` set to
a folder holding Playwright) replays the session. It reports the case as three `previewEqSave` failures, whose detail
begins `after the press, rows of the save check []`.

A shorter case was tried and does **not** show the defect (`control.mjs`, `control-output.txt`, and on `4628b58e`
`control-output-4628b58e.txt`). In that case:
- W-PRO8-N's paste;
- Accept on the three items;
- Merge t2 with t1;
- Reject `ot:Organization`.

There the preview's row is on t1's block, and the save's row is the same. The defect seems to need the split's thing
in an earlier reply's section, as in session 265. The judge did not narrow it further.

## Expected

The preview shows the row on the block the notice names, before the press. After the press, the same row is there.
Go to `ot:Laptop 0` brings that block into view.

Whether answer 5 of `ot:Laptop 0`'s card should read form (i), as here, or form (iv) is a separate matter. Form (i)
says that the refusal names "one of the card's mappings". Form (iv) is `Save is blocked elsewhere; …` with the link.
Here the refusal names the thing key `ot:Laptop 0`, which is also the card's type key. That is put to the spec as S-Q3.
