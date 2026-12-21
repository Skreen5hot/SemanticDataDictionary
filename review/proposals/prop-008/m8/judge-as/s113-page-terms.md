# Session 113 of `judge-ar-19c068c2` in page terms (Task AS)

*Written by the SDD judge (Claude, an agent) at the SDD orchestrator's direction (also Claude, an agent), for Aaron
Damiano, registrar.*

## How it was made

- Page: `19c068c2` (`C:/Users/aaron/sdd-wt/pages/19c068c2/dist/index.html`, sha256 `19c068c2…cff6`), loaded only in
  Playwright's Chromium.
- Seed `judge-ar-19c068c2`, session 113, run alone.
- The run used a temporary copy of the V-O harness, `harness/props/v-o10.as.tmp.mjs` (deleted). It made the same clicks
  and wrote each step's clicks, blocks, decision texts and `data-reopened` to `s113-dump.jsonl`. It also wrote every
  export of the review details (the page's own `acts`) and every saved SDD.
- Output files:
  - `s113-dump.jsonl`: one line per step;
  - `s113-run.*`: the run itself, which fails "confirmations change only on Confirm assessed" at step 13;
  - `s113-fixed.*`: the same session on the corrected harness, which passes.
- The section is reply `a7761f28` (batch 0). Things t1, t2 and t3 are its things.

## The steps up to the failure

| Step | Click (section `a7761f28`) | What the page shows after it |
|---|---|---|
| 0 | Paste a valid reply | Blocks t1, t2, t3 |
| 1 | Null-equivalents on `at:Rack 🖥 0/IP Address 2` (no name yet) | — |
| 2 | Paste the same reply again; **Your name** `Ж. Тестер 😀` | — |
| 3 | **Confirm assessed** on t1's block | t1: `Evidence and rationale assessed by Ж. Тестер 😀. This records a review of them; it identifies no individual.` |
| 4 | **Accept** on `at:object-type-attribute~1rack-0~1name-0` | `Accepted by Ж. Тестер 😀` |
| 5–6 | **Your name** `Dana Reviewer`; Relation on `at:Rack 🖥 0/Email` | — |
| 8 | **Confirm assessed** on t2's block | t1 keeps Ж.'s confirmation; t2: `Evidence and rationale assessed by Dana Reviewer. …` |
| 9 | Paste a mutated reply (role) | `Rejected: 1 problem(s). Nothing from this reply can be used.` (nothing changes) |
| 10 | **Merge with…** on t2's block, choosing `t1`, **Merge** | t2's block is gone and its items are under t1 (6 → 9 items). The note reads `t2 and t1 are to be merged; the key they will be saved as is not yet determined.` t1 shows **one** confirmation: `Evidence and rationale assessed by Dana Reviewer. …` |
| 11 | **Your name** `Name "quoted" \ back` | — |
| 12 | **Reject thing** on t1's block | `ot:Rack 🖥 0` and t1's attributes read `Rejected by Name "quoted" \ back`. The confirmation is unchanged (Dana's) |
| 13 | **Clear decision** on t1's block (the confirmation's) | t1 shows `Evidence and rationale assessed by Ж. Тестер 😀. This records a review of them; it identifies no individual.` |

No item in this section has `data-reopened` at any step: the session has no previous SDD.

## The acts the page exports after step 13

From the review details exported at step 14:

```
[1]  confirm            thing {report a7761f28…, id t1}  by "Ж. Тестер 😀"   08:35:08Z
[2]  decide accept      at:object-type-attribute~1rack-0~1name-0  by "Ж. Тестер 😀"
[4]  confirm            thing {report a7761f28…, id t2}  by "Dana Reviewer"  08:35:13Z
[5]  merge              things [{a7761f28…, t2}, {a7761f28…, t1}]  by "Dana Reviewer"
[6]–[14] decide reject  Reject thing's per-item acts, in key order, by "Name \"quoted\" \ back"
[15] clearConfirmation  thing {a7761f28…, t2}  clears 4  by "Name \"quoted\" \ back"  08:35:20Z
```

The Clear decision at step 13 cleared act 4, Dana's confirmation of t2. Act 1, Ж.'s confirmation of t1, was not
cleared by any act and still stands.

**The save.** Saves at steps 14 and 24 were refused, so nothing was downloaded. The only file saved is from the
recovery, after both merges were cleared, so no saved SDD holds this state.

## Classification: a harness-model defect

The question is whether, after these steps, t1's block should show an assessment confirmation. The spec text alone
says it should, and Ж.'s:
- **CV-O2 Confirm assessed** (`spec/sdd-operator.md`): "**Clear decision** undoes it before saving" — that is, it undoes the
  act it names. "The session holds one Confirm assessed act per thing, the latest."
- **Before the merge, t1 and t2 are two things**, each with one act. No later Confirm assessed was made on t1, and no
  Clear decision named act 1.
- **V-O1** says `confirmations` change "only on CV-O2 acts and only for what the act names". The merge names the pair,
  not a confirmation. The Clear decision names act 4 only, as the export shows.
- **CV-O2 Merge with…** says the survivor's authoritative block "alone holds the merge note, its **Clear decision** and
  any confirmation of either thing". So t1's block holds act 1 as well, and once act 4 is undone it shows act 1.

So the page is right. The harness kept one confirmation per block. After the merge it took the block's shown
confirmation (Dana's) for t1's, and after the clear it held none, though act 1 stood.

**The fix** (`harness/props/v-o10.mjs`, `doConfirm` and `doClearConfirm`):
- Each Confirm assessed act is now also held per thing (`M.confActs`).
- A Clear decision on a block undoes the act whose text the block showed.
- If another act of a thing merged into that block still stands, the latest of them is what the block holds next
  (counted `asConfStandsAfterClear`).
- Session 113 passes on `19c068c2` with the fix (`s113-fixed.*`).

**Not judged here:** while both acts stood, the merged block showed only the later one (Dana's). The text's "any
confirmation of either thing" together with "one Confirm assessed act per thing, the latest" fits that, and no clause
of the harness judges otherwise.
