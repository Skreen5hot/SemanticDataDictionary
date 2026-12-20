# SDD v2.0.0-rc.3: the registrar's hands-on check

**For:** Aaron Damiano, registrar, in one sitting (about 50 minutes).
**From:** SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano).
**Status:** ready, revised 2026-12-12 on the registrar's review: the save fix, a sixth check for it, and your name
typed before any Reconsider. Revised again the same day on the UX review: the three fixes, their expected texts in
checks 1 and 4, and the new page hash. Revised a third time the same day: your hand results on `097f947d…`, the
save explanation with its reason, and check 7 for it. Revised a fourth time the same day: your partial pass of check 7
on `47a82a54…` (the reason beside **Save SDD**); its link and clearing steps remain.

## What was tested by hand (recorded 2026-12-12)

| Page | What the registrar checked by hand | Result |
|---|---|---|
| `0234de81…` | The main walkthrough in **project mode**: the functional paths, the two-reply save (check 6's case), a refused save and its recovery (check 4's case) | passed |
| `097f947d…` | **Reopening an SDD**: **New SDD from this** and **Rerun from current SDD** reach the same draft, with its message | passed |
| `097f947d…` | **The Reconsider guidance**: the note that a reconsidered item needs a replacement prompt | passed |
| `097f947d…` | **The save explanation** beside **Save SDD** | not passed: an item key and error code alone are not enough. Fixed in `47a82a54…` |
| `47a82a54…` | **The save explanation**, check 7 steps 1 and 2: the actual refusal reason beside **Save SDD**, visible and clear | passed |
| `47a82a54…` | Check 7 steps 3 and 4: the **Go to** link, and the notice clearing at the next checked reply | **open**: not yet confirmed by hand |

On 2026-12-20, check 7 steps 3 and 4 were **verified automatically, not by hand**, on `47a82a54…`: by the judge's
scene W-PRO1-Δ16, and by the orchestrator's replay of steps 1 to 4 as written (Playwright's Chromium, single-file page).
Whether a hand confirmation is still wanted is the registrar's decision. If it is, only steps 3 and 4 are asked for
([`VERIFICATION.md`](../review/proposals/prop-009/VERIFICATION.md#closeout-under-the-registrars-direction-of-2026-12-20)).

**Not tested by hand:** the single-file page (checks 1 to 4 and 6 as written here, which open the page from disk) and
the continuation of an rc.2 draft (check 5). They are covered only by the judge's scenes (H-O1, H-O3) and the
builder's tests, and must not be recorded as manually verified.

The page hash under "Before you start" is the current build's. It differs from `097f947d…` in two ways:
- the save explanation: the reason beside **Save SDD**, and the class label in the message;
- in a project, **New SDD from this** on an SDD whose schema file was removed and added again: it now starts there,
  as for the SDD's own version (it stayed disabled before; found by the judge's new scene W-PRJ-Δ14).

## Why

rc.3 adds two acts:
- **Reconsider**, to correct an accepted mapping after reopening;
- **Clear decision**, to undo a decision before saving.

It also adds rule R-S35, so no relation is saved against a referent class it fails
([prop-009](../review/proposals/prop-009/prop-009.md)). The judge's scenes check all of this on the public fixtures.
This check is a person's run of the same paths.

**The partner did not test rc.3.** Its pilot and save-and-reopen check were on rc.2
([`PILOT-RESULT.md`](PILOT-RESULT.md)). This check uses only the public fixtures in this repository. You may paste
the fixture replies given below, or use an LLM on the built prompts; public fixtures may be sent to an LLM.

## Before you start

1. **The page:** `dist/index.html` (published as `sdd-v2.0.0-rc.3.html`), built by `node tools/build-site.mjs` from the rc.3 commit. Its SHA-256
   must be `47a82a54c264717327084a0bd1ddf57021b86b8a978b5aa511368c6043d70141`.
2. **The files:**
   - from `fixtures/jira-assets/`: `minimal-organization.json` and `synthetic-it-assets.json`;
   - from `fixtures/witnesses/`: the `minimal/` and `full/` files named below.
3. Open the page directly from disk, not in a project folder, for checks 1 to 4 and 6. Check 5 uses a project.
4. **Type your name in Your name before the first act of each check**, Reconsider included. Each act is recorded
   with the name in that field at the time. A Reconsider made with the field empty is recorded with no name.

## Check 1. Reconsider, then reject (about 8 minutes)

1. In **1. Open**, choose `minimal/sdd.jsonld` under **Previous SDD (optional)**, then `minimal-organization.json`
   under **Schema**.
   - Expected: all three items read **Accepted by Aaron Damiano**.
   - Expected: each has **Reconsider** and no Accept or Reject.
2. Type your name. Press **Reconsider** on Name.
   - Expected: Name reads `Reconsidering. The acceptance by Aaron Damiano from the previous SDD is what will be
     saved unless you decide again.`
   - Expected: above the items, the note `A reconsidered item needs a new reply before you can decide it again. In 2.
     Prompt, press Build prompt: it makes a replacement prompt for the reconsidered items. Paste the reply in 3. Reply
     and press Check reply; then Accept or Reject the item here.` It goes once the reply is validated.
3. Press **Build prompt**.
   - Expected: one batch containing Name only.
   - Paste `minimal/proposal-name.txt` (or an LLM's reply) and press **Check reply**.
   - Expected: validated, and Name shows Accept and Reject.
4. Press **Reject** on Name, then **Save SDD**.
   - Expected: the page says `The SDD does not record withdrawals. Keep the review details: Export review details.`
   - Record the saved file's SHA-256. With the fixture reply, it should equal `minimal/sdd-withdrawn.jsonld`'s.
5. Press **Export review details**.
   - Expected: a file `sdd-review-….json` whose `acts` show the Reconsider and the reject on Name, with your name and
     the times.

## Check 2. Reconsider, accept, reopen (about 8 minutes)

1. Reload the page and repeat check 1 steps 1 to 3.
2. Press **Accept** on Name, then **Save SDD**.
3. Reload. Choose the file you just saved under **Previous SDD**, then `minimal-organization.json`.
   - Expected: Name reads **Accepted by** your name.
   - Expected: the other two read **Accepted by Aaron Damiano**.

## Check 3. Clear decision (about 5 minutes)

1. Reload. Open `minimal-organization.json` alone, build the prompt, and paste `minimal/proposal-pasted.txt`.
2. Type your name and **Accept** Name.
   - Expected: the bulk control reads **Accept all 2 validated**.
3. Press **Clear decision** on Name.
   - Expected: Name reads `undecided`.
   - Expected: the bulk control reads **Accept all 3 validated**.
4. Reload. Do check 2 steps 1 and 2 up to **Accept**, then press **Clear decision** on Name instead of saving.
   - Expected: `Carried. The acceptance by Aaron Damiano from the previous SDD is what will be saved.`

## Check 4. A record type reconsidered (about 10 minutes)

1. Reload. Choose `full/sdd.jsonld` under **Previous SDD**, then `synthetic-it-assets.json` under **Schema**.
2. Type your name. Press **Reconsider** on `ot:Server`.
   - Expected: `ot:Server`, `ct:ot:Blade Server` and `ct:ot:Hard Drive` read Reconsidering.
   - Expected: Server's attributes do not.
3. **Build prompt**, then paste `full/proposal-server-ct.txt`.
   - This reply classes Server as a process. The carried containments say a part is a *continuant part of* Server,
     which needs Server to be a continuant.
4. **Accept** `ot:Server` only, then **Save SDD**.
   - Expected: nothing downloads.
   - Expected: beside **Save SDD**, the notice of check 7 and a link **Go to ct:ot:Blade Server**. Scroll up and press
     the link: the page moves to that item.
   - Expected: `ct:ot:Blade Server` shows a problem row with `E-ACC-RANGE`.
5. **Reject** both containments, then **Save SDD**.
   - Expected: the notice beside **Save SDD** goes at the first Reject.
   - Expected: it saves. Record the SHA-256.

## Check 5. An rc.2 draft continued (optional, about 10 minutes)

1. With the **rc.2** page (`sdd-v2.0.0-rc.2.html`, hash `8f805ee9…f836`), open an empty folder and make it a project.
2. Add `minimal-organization.json` and start a new SDD. Build the prompt, paste the reply, and accept one item.
3. Close the page without saving the SDD.
4. Open the same folder with the **rc.3** page and continue the draft.
   - Expected: the accepted item still reads **Accepted by** your name.
5. Save the SDD to the project.
   - Expected: the session file under `sdd/work/` now says `"format": "sdd-work/3"`.
   - Expected: its first acts are the ones rc.2 wrote.

## Check 6. Decisions on two replies (about 8 minutes)

This is the case from your review: a relation accepted on one reply, then the type it connects on another.

1. Reload. Choose `full/sdd.jsonld` under **Previous SDD**, then `synthetic-it-assets.json` under **Schema**.
2. Type "Dana". Press **Reconsider** on `ot:Person`.
   - Expected: `ot:Person`, `at:Person/Department`, `at:Person/Manager` and `at:Hardware/Owner` read Reconsidering.
3. **Build prompt**, then paste `full/proposal-person-a.txt` and press **Check reply**.
   - Expected: validated. This reply classes Person as a process, and Manager as *precedes*, which Person's old
     class does not admit.
4. **Accept** `at:Person/Manager`.
5. Paste `full/proposal-person-b.txt` and press **Check reply**. Expected: validated.
6. Type your own name. **Accept** `ot:Person`, then **Save SDD**.
   - Expected: it saves. In the file, `at:Person/Manager` is under `mappings`, accepted by Dana; `ot:Person` is
     accepted by you; `open` is empty.
   - Record the SHA-256. With its two `at` times masked, the file equals `full/sdd-person-two-replies.jsonld`.

## Check 7. The save explanation (steps 3 and 4 open)

**Steps 1 and 2 passed by hand on `47a82a54…`** (recorded 2026-12-12): the reason is visible and clear beside
**Save SDD**. They are not to be judged again. Only steps 3 and 4 remain. They need the refused-save notice on the
screen: if your page still shows it, start at step 3; if not, repeat step 1 and step 2's **Accept** and **Save SDD**
only to bring the notice back (about 2 minutes), then do steps 3 and 4.

Open the page from disk, as for checks 1 to 4: the case needs `full/sdd.jsonld` as the previous SDD, which a project
cannot take from outside.

1. Do check 4's steps 1 to 3: `full/sdd.jsonld` as the previous SDD, `synthetic-it-assets.json` as the schema,
   your name, **Reconsider** `ot:Server`, **Build prompt**, paste `full/proposal-server-ct.txt`, **Check reply**.
2. **Accept** `ot:Server` only. Scroll down to **Save SDD** and press it.
   - Expected, beside it, without scrolling: `Nothing was saved. ct:ot:Blade Server: The range of bfo:BFO_0000176
     (continuant part of) does not admit ot:Server, whose referentClass is bfo:BFO_0000015 (process) in this SDD.
     Decide the relation or the type again. (E-ACC-RANGE; its row is on the item.)` and the link
     **Go to ct:ot:Blade Server**.
   - Ask yourself: can you tell from this text alone what went wrong and what to do?
   - Expected: your decisions are unchanged (`ot:Server` accepted by you; the containments still Reconsidering).
3. Press the link. Expected: the page moves to `ct:ot:Blade Server`, whose problem row has the same message.
4. Paste the reply again and press **Check reply**. Expected: the notice is gone.

## Return form

| | |
|---|---|
| Date; page hash matched (yes / no) | |
| Check 1: texts as expected; saved hash; export has the acts (yes / no) | |
| Check 2: reopened names as expected (yes / no) | |
| Check 3: counts and texts as expected (yes / no) | |
| Check 4: refused with E-ACC-RANGE; then saved; hash | |
| Check 5 (optional): draft continued; format became `sdd-work/3` (yes / no) | |
| Check 6: Manager saved accepted by Dana, Person by you, `open` empty (yes / no); hash | |
| Check 7 steps 1–2: the reason readable beside Save SDD | passed on `47a82a54…`, 2026-12-12 |
| Check 7 step 3: Go to moves to `ct:ot:Blade Server`, same message (yes / no) | |
| Check 7 step 4: notice gone after the next Check reply (yes / no) | |
| Anything that differed, any error, anything confusing | |
| Time taken | |
