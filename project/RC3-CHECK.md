# SDD v2.0.0-rc.3: the registrar's hands-on check

**For:** Aaron Damiano, registrar, in one sitting (about 50 minutes).
**From:** SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano).
**Status:** ready, revised 2026-12-12 on the registrar's review: the save fix, a sixth check for it, and your name
typed before any Reconsider. Revised again the same day on the UX review: the three fixes, their expected texts in
checks 1 and 4, and the new page hash.

## What was tested by hand (recorded 2026-12-12)

The registrar and an assistant ran the main walkthrough **in project mode** on the page with SHA-256
`0234de8186332362217ad0b194f08b05b477d8ef66fe1854c96ab80bedbbc311`. The functional paths passed, including the
two-reply save (check 6's case) and a refused save with its recovery (check 4's case).

**Not tested by hand:** the single-file page (checks 1 to 4 and 6 as written here, which open the page from disk) and
the continuation of an rc.2 draft (check 5). They are covered only by the judge's scenes (H-O1, H-O3) and the
builder's tests, and must not be recorded as manually verified.

**Three UX findings** from the walkthrough are fixed in this build (CV-O2, CV-O3 and CV-O4, revised):
- a refused save is explained beside **Save SDD**, with a link to the item (check 4 step 4);
- **New SDD from this** and **Rerun from current SDD** now reach the same draft, and the outdated tooltip is gone;
- a note says that **Reconsider** leads to building a replacement prompt (check 1 step 2).

The page hash under "Before you start" is the new build's. The walkthrough above was on the earlier page, so these
three changes have not been checked by hand yet.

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
   must be `097f947ddab9af45254207bf5a8afe9bdc123f1ff25c13892fa010ce88603b65`.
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
   - Expected: beside **Save SDD**, `Nothing was saved. ct:ot:Blade Server has a problem (E-ACC-RANGE); its row is
     on the item.` and a link **Go to ct:ot:Blade Server**. Scroll up and press the link: the page moves to that item.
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
| Anything that differed, any error, anything confusing | |
| Time taken | |
