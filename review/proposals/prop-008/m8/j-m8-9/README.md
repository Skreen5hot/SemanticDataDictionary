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
  - The spec's answers of 2026-12-18 (prop-008 `546bab6`):
    - J-M8-9: "a refusal with a thing key must show its row before and after the press, and a page that shows none is
      at fault". In session 265 the thing is named by a split, "so by S-Q2 the row goes on the split's authoritative
      `Split from` block".
    - S-Q3: a refusal that names a thing key "names no item, even when the key equals a mapping's key". "No item
      shows an outcome for such a refusal", and "every card's answer 5 takes form (iv), `Save is blocked elsewhere;
      nothing is saved until that is decided.`, with `Go to {key}` to the thing's block".
- **Severity:** moderate. Nothing wrong is saved. But the refusal's row, which the notice points to, is on no block,
- **Resolved on `c00482d7…7b17`** (the builder's `ad81eae`; final run, hash checked before and after, `judge-s/final-c00482d7/`): session 265 passes `previewEqSave`, `rowThing` and
  `thingKeyNoItem` (`j-m8-9-session-265.txt`), and the short repro is as S-Q3 requires (`j-m8-9-repro-short.txt`).
- **On `cb26b44a…a551`** (the builder's page for J-M8-7 to -9; hash checked before and after, `page-hash-cb26b44a.txt`): the short repro's S-Q3 part is resolved: answer 5 is form (iv) with
  `Go to ot:Organization`, before and after the press, and the row stays on t1's block
  (`repro-short-output-cb26b44a.txt`). Session 265 is left to the final V-O run.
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

## The short repro (S-Q3 part)

`node repro-short.mjs <dist dir>`, run from a folder under one whose `node_modules` holds Playwright, does the
following:
- W-PRO8-N's paste (`minimal-organization.json`, **Build prompt**, `minimal/proposal-things.txt`);
- types a name, and presses Accept on the three items;
- merges t2 with t1;
- rejects `ot:Organization`, the type whose referent t1 is;
- presses **Save SDD**.

It prints the rows of the save check, each card's answer 5, every `item-outcome` and the notice, before and after the
press, and then VERDICT lines. On `29cc96c1` (`repro-short-output-29cc96c1.txt`) and on `4628b58e`
(`repro-short-output-4628b58e.txt`, `repro-short-page-hash-4628b58e.txt`), the following holds:
- **The row is right.** It is on t1's block, before and after the press, as S-Q2 requires: the merge is the standing
  act that names the thing. So this case does not show the missing row.
- **Answer 5 is wrong under S-Q3.** It is form (i), `Save blocked by this card's type mapping. A merge or split names
  ot:Organization, …`, with no link. Under S-Q3 it must be form (iv), `Save is blocked elsewhere; nothing is saved
  until that is decided.`, with `Go to ot:Organization`.
- **No item shows an outcome** on `4628b58e`, as S-Q3 requires. The run on `29cc96c1` was made with the earlier
  script, which did not record item outcomes.

The script ends with `VERDICT J-M8-9 (short, S-Q3 part) present: true`. The missing row needs the split's thing in an
earlier reply's section, as in session 265; the judge did not narrow it further.

## Expected

- **Session 265.** Before the press, the preview shows the row on the split's authoritative `Split from` block of
  `ot:Laptop 0` (S-Q2). After the press, the same row is there. Go to `ot:Laptop 0` brings that block into view. No
  item shows an outcome. Every card's answer 5 is form (iv) with `Go to ot:Laptop 0` (S-Q3).
- **The short repro.** Every card's answer 5 is form (iv) with `Go to ot:Organization`, before and after the press.
  The row stays on t1's block.

V-O1 checks these rules on every recorded set (`previewEqSave`, `rowThing` and `thingKeyNoItem` in
`harness/props/v-o10.mjs`, after `546bab6`).
