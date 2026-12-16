# SDD v3 user acceptance test: the primary walkthrough (about 25 minutes)

**For:** Aaron Damiano, registrar.
**From:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction), 2026-12-16, under the
direction of 2026-12-16 (`m8/registrar-direction-2026-12-16.md`).
**Record:** this is a **v3** record. The v2 (rc.3) record is `project/RC3-CHECK.md` on branch `prop-009`. A pass
here does not close rc.3's open Go to and notice-clearing checks.

This walkthrough does not repeat the automated suite; the independent judge runs that. It asks whether you can:
1. tell the proposals from your own decisions;
2. complete and save a review with clear attribution;
3. recover from a mistaken decision and from a refused save;
4. understand what reconsidering, merging, splitting and rerunning do.

## The candidate (keep it fixed during the sitting)

| | |
|---|---|
| Page | `sdd-v3.0.0-candidate-7872cf8a.html` in this folder |
| SHA-256 | `7872cf8ae2981c998805c1c95d11595e16f33418dff1888d2b6c8e1c9ae1da4e` |
| Built from | prop-008 `7090d96` (`node tools/build-site.mjs`) |
| Fixtures | `fixtures/` in this folder: public test files only |
| Hashes | `SHA256SUMS.txt`; in PowerShell, `Get-FileHash <file>` |

Open the page file from disk in your browser. To open a file, use **Schema** or **Previous SDD** and pick it from this
folder's `fixtures/`. "Paste X" means: open X, copy all of it, paste it into the reply box. Every quoted text below
comes from a scene the judge runs on this page. A difference is worth writing down.

## U1. Proposals and your own decisions (about 6 minutes)

1. Open `minimal-organization.json` under **Schema**. Press **Build prompt**. Paste `minimal/proposal-things.txt` and
   press **Check reply**. Leave **Your name** empty.
   - Expected: the reply's proposals are shown under **From the LLM's reply**, and every item is undecided.
   - Expected: **Accept**, **Reject** and the thing acts are disabled, and the page says exactly: `Type your name in
     Your name first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge,
     Split and Reject thing are off until then.`
2. Reload. Open `minimal/sdd-things.jsonld` under **Previous SDD**, then `minimal-organization-v2.json` under
   **Schema**.
   - Expected: `Changed (1)`. `ot:Organization` and Name read `Accepted by Aaron Damiano` (carried from the previous
     SDD). Cost Center is undecided.
   - This is a **rerun**: the previous SDD's decisions are carried; only what the schema changed is open.
3. Type your name. **Reconsider** `ot:Organization`. Press **Build prompt**. Paste
   `minimal/proposal-org-cc-known.txt`, then **Check reply**.
   - Expected: two blocks, each reading `Known from the previous SDD`.
4. **Ask yourself:** can you tell what the LLM proposed, what was carried, and what you have decided (nothing yet)?

## U2. Complete and save, with attribution (about 6 minutes)

Continue from U1.

1. Type your name. **Accept** `ot:Organization`. Wait a few seconds, change **Your name** to "Dana", and **Accept**
   Cost Center.
   - Expected: each item reads `Accepted by` the name that was in **Your name** when it was accepted.
2. Press **Save SDD**.
   - Expected: a file downloads. In it, `ot:Organization`'s mapping and thing are by you. Cost Center's mapping and the
     thing `th:at:Organization/Cost Center` are by Dana, at the later time.
3. **Ask yourself:** before the save, could you tell on the page who decided what? After it, in the file?

## U3. Recover from a mistake and from a refused save (about 7 minutes)

1. Reload the page. Open `full/sdd.jsonld` under **Previous SDD**, then `synthetic-it-assets.json`. Type your name.
   **Reconsider** `ot:Server`. **Build prompt**, paste `full/proposal-server-ct.txt`, **Check reply**.
2. **Accept** `ot:Server` only. Press **Save SDD**.
   - Expected: nothing downloads. Beside **Save SDD**, exactly: `Nothing was saved. ct:ot:Blade Server: The range of
     bfo:BFO_0000176 (continuant part of) does not admit ot:Server, whose referentClass is bfo:BFO_0000015 (process)
     in this SDD. Decide the relation or the type again. (E-ACC-RANGE; its row is on the item.)` with the link
     **Go to ct:ot:Blade Server**.
3. Press the link. Expected: the page moves to `ct:ot:Blade Server`, whose problem row has the same message.
4. Treat accepting `ot:Server` as a mistake: press **Clear decision** on it. Expected: it no longer reads
   `Accepted by` your name. **Accept** it again, then **Reject** `ct:ot:Blade Server`. Expected: the notice goes.
5. **Ask yourself:** was it clear why nothing was saved, where to go, and how to undo a decision?

## U4. Merging and splitting (about 7 minutes)

1. Reload. Open `minimal-organization.json`, **Build prompt**, paste `minimal/proposal-things.txt`, **Check reply**.
   Type your name.
2. **Merge with…** on t2, choose `t1`, **Merge**.
   - Expected: t1's block holds `t2 and t1 are to be merged; the key they will be saved as is not yet determined.`
     with **Clear decision**. t2's block is gone, and Cost Center is now under t1.
3. **Accept** Name, then Cost Center.
   - Expected: the note reads `t2 and t1 will be saved as th:at:Organization/Cost Center.`
4. **Clear decision** on the merge note. Expected: t2's block is back, with Cost Center under it.
5. Reload. Open `synthetic-it-assets.json`, **Build prompt**, paste `full/proposal-things.txt`, **Check reply**. Type
   your name. **Split…** on t11, check Purchase Date, **Split**.
   - Expected: a block `Split from t11` holds Purchase Date.
6. **Reject thing** on t11.
   - Expected: Purchase Cost reads `Rejected by` your name. Purchase Date, which moved with the split, stays undecided.
7. **Ask yourself:** is it clear what a merge and a split do, what each **Reject thing** covered, and how to undo them?

## Known issues (outside this walkthrough)

These are disclosed and are not reached by the steps above. The full list is `m8/ISSUES.md`.
- Seven open questions await your decision (`m8/ISSUES.md` §3). They concern multi-reply chains of merges, splits and
  confirmations, and a carried item that a merge reopens (Q-M8-13: the page says the carried acceptance will be saved;
  the save writes it open).
- A "Go to the confirmation" link's text can name the wrong reply after a confirmation, a merge into another reply's
  thing, and a split there. The link goes to the right place; nothing saved is affected.
- Two splits of one thing in one section leave two identical empty `Split from` blocks (O-Q1).
- Clearing a merge while a split of one of its things stands can leave the save refused until the split is cleared
  (P-Q1).

## If the candidate is replaced

Each replacement names which of U1–U4 its changes can reach. Only those need repeating. A change to text the
walkthrough does not show needs none.

## Results form (v3 UAT, page `7872cf8a…da4e`)

| | |
|---|---|
| Date; page hash matched `7872cf8a…da4e` (yes / no) | |
| U1: proposals, carried decisions and your own decisions told apart (yes / no / partly); notes | |
| U2: saved file attributes each decision to the right person and time (yes / no); clear on the page? | |
| U3: refusal understood; Go to worked; mistake undone (yes / no); notes | |
| U4: merge, split and Reject thing understood and undone (yes / no); notes | |
| Anything that differed from an expected text, any error | |
| Anything confusing, and how much it matters (blocker / should fix / acceptable) | |
| Overall: accept for release, subject to the open questions (yes / no / with conditions) | |
| Time taken | |
