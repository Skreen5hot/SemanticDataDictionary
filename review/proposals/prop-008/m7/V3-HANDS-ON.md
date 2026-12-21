# SDD v3.0.0 candidate: the registrar's hands-on check

**For:** Aaron Damiano, registrar, in one sitting (about 60 minutes).
**From:** SDD orchestrator (Claude Opus 5.5, an agent, at the direction of Aaron Damiano), 2026-12-14, under the
registrar's rulings of the same day (`m6/registrar-rulings-2026-12-14.md`).
**Status:** ready. No result recorded yet. Revised the same day for the candidate `b7a1c04f…`, which replaces `bc4dc306…`.
The replacement fixes a Split… on a known thing's block in a later reply's section (J-M7-2). The checks are unchanged.

This is the **v3** record. The v2 (rc.3) record is `project/RC3-CHECK.md` on branch `prop-009`, and it stays
separate. Results from that record are carried forward below as rc.3 results. They were not repeated on this
candidate, and this file does not record them as v3 passes.

## The page

| | |
|---|---|
| File | `dist/sdd-v3.0.0-candidate-b7a1c04f.html` (a copy of `dist/index.html` built from prop-008) |
| Size | 2,462,434 bytes |
| SHA-256 | `b7a1c04f49af71d6666e871aa64479d520114d16ec2c702ba7f13627f9cc82eb` |
| Built by | `node tools/build-site.mjs` on prop-008 at `5274a24` or later. Commits after `5274a24` change only records under `review/`. |

Your local `dist/index.html` is still rc.3 (`47a82a54…`), and this check does not replace it. Open the candidate file
directly from disk. The fixtures are under `fixtures/jira-assets/` (schemas) and `fixtures/witnesses/` (`minimal/`,
`full/`). They are public, so you may paste the fixture replies named below or use an LLM on the built prompts.

**What is new since rc.3:**
- the review shows **things**: the reply proposes things, and the types and attributes are about them;
- **Merge with…**, **Split…** and **Reject thing**;
- known things carried from the previous SDD, with **Confirm assessed**;
- the name gate: decisions are off until **Your name** holds a name;
- a refused save explains its reason beside **Save SDD**, with a link to the item, merge or split.

## Carried forward from rc.3 (v2 results, not repeated here)

| rc.3 page | What was checked by hand | rc.3 result |
|---|---|---|
| `0234de81…` | The main walkthrough in project mode, the two-reply save, a refused save and its recovery | passed |
| `097f947d…` | Reopening an SDD (**New SDD from this**, **Rerun from current SDD**) | passed |
| `097f947d…` | The Reconsider guidance | passed |
| `47a82a54…` | The save explanation: the actual reason beside **Save SDD**, visible and clear | passed |
| `47a82a54…` | The **Go to** link, and the notice clearing at the next checked reply | **open**: checks 3 and 4 below |

## Check 1. Attribution: the name gate (about 5 minutes)

1. Open `minimal-organization.json` under **Schema**. Press **Build prompt**. Paste `minimal/proposal-things.txt` and
   press **Check reply**. Leave **Your name** empty.
   - Expected: **Accept** and **Reject** on every item, **Accept all 3 validated**, and **Merge with…**, **Split…**
     and **Reject thing** on every block are disabled.
   - Expected: at the top of **4. Decide** and under the reply's heading, exactly: `Type your name in Your name
     first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge, Split
     and Reject thing are off until then.`
2. Type your name, and **Accept** Cost Center.
   - Expected: the text goes, and the controls are enabled.
3. Clear **Your name**.
   - Expected: the controls are off again, and Cost Center still reads **Accepted by** your name.
   - Press **Clear decision** on Cost Center. Expected: it works without a name, and reads `undecided`.
4. **Ask yourself:**
   - Is it clear why the controls are off, and what to do?
   - Is it clear that clearing a decision needs no name?

## Check 2. Attribution: two people, two times (about 8 minutes)

1. Reload. Open `minimal/sdd-things.jsonld` under **Previous SDD**, then `minimal-organization-v2.json`.
   - Expected: `Changed (1)`. `ot:Organization` and Name read `Accepted by Aaron Damiano` (carried); Cost Center is
     undecided.
2. Type your name. **Reconsider** `ot:Organization`. Press **Build prompt**, paste
   `minimal/proposal-org-cc-known.txt`, then **Check reply**.
   - Expected: two blocks, each reading `Known from the previous SDD`.
3. **Accept** `ot:Organization`. Wait a few seconds. Change **Your name** to "Dana", and **Accept** Cost Center.
   Press **Save SDD**.
   - Expected: in the file, `ot:Organization`'s mapping and thing are by you; Cost Center's mapping and the thing
     `th:at:Organization/Cost Center` are by Dana, at the later time.
4. **Ask yourself:**
   - Before the save, could you tell on the page who decided what?
   - After it, could you tell the same in the file?

## Check 3. Refusal and recovery: Go to (rc.3's open check, about 8 minutes)

1. Reload. Open `full/sdd.jsonld` under **Previous SDD**, then `synthetic-it-assets.json`. Type your name.
   **Reconsider** `ot:Server`. Press **Build prompt**, paste `full/proposal-server-ct.txt`, then **Check reply**.
2. **Accept** `ot:Server` only. Scroll down and press **Save SDD**.
   - Expected: nothing downloads. Beside **Save SDD**, exactly: `Nothing was saved. ct:ot:Blade Server: The range of
     bfo:BFO_0000176 (continuant part of) does not admit ot:Server, whose referentClass is bfo:BFO_0000015
     (process) in this SDD. Decide the relation or the type again. (E-ACC-RANGE; its row is on the item.)` and the
     link **Go to ct:ot:Blade Server**.
3. Scroll to the top, then press the link.
   - Expected: the page moves to `ct:ot:Blade Server`. Its problem row has the same message.
4. **Reject** `ct:ot:Blade Server`.
   - Expected: the notice goes.

## Check 4. Refusal and recovery: the notice clearing (rc.3's open check, about 5 minutes)

1. Repeat check 3's steps 1 and 2 to bring the notice back.
2. Paste `full/proposal-server-ct.txt` again and press **Check reply**.
   - Expected: the notice is gone, and `ct:ot:Blade Server` has no problem row.
3. Repeat steps 1 and 2 of check 3 again. Then open `minimal-organization.json` under **Schema**.
   - Expected: the notice is gone.
4. **Ask yourself:** did the notice clear when you expected it to? Did it ever linger, or vanish too soon?

## Check 5. Merge, Reject thing and a refused merge (about 10 minutes)

1. Reload. Open `minimal-organization.json`, **Build prompt**, paste `minimal/proposal-things.txt`, **Check
   reply**. Type your name.
2. **Merge with…** on t2, choose `t1`, then **Cancel**. Do it again, and press Escape this time.
   - Expected: nothing changed either time.
3. **Merge with…** on t2, choose `t1`, then **Merge**.
   - Expected: t1's block holds the note `t2 and t1 will be saved as ot:Organization.` and its **Clear decision**.
   - Expected: t2's block is gone, and Cost Center is now under t1.
4. **Reject thing** on t1.
   - Expected: `ot:Organization`, Name and Cost Center each read `Rejected by` your name.
5. Press **Save SDD**.
   - Expected: nothing downloads. Beside it: `Nothing was saved. A merge, split or confirmation of these decisions
     names no thing of this act in a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the merge.)`, with
     the link **Go to the merge**.
   - Press the link. Expected: it takes you to the merge note.
6. **Clear decision** on the merge note.
   - Expected: t2's block is back.
7. **Ask yourself:**
   - Is it clear what was rejected, what the merge did, and why the save was refused?
   - Does the refusal tell you what to do next?

## Check 6. Split and Reject thing (about 8 minutes)

1. Reload. Open `synthetic-it-assets.json`, **Build prompt**, paste `full/proposal-things.txt`, **Check reply**.
   Type your name.
2. **Split…** on t11, check Purchase Date, then **Cancel**. Do it again, and press Escape this time.
   - Expected: no `Split from t11` block either time.
3. **Split…** on t11, check Purchase Date, then **Split**.
   - Expected: a block `Split from t11` holds Purchase Date.
4. **Reject thing** on t11.
   - Expected: Purchase Cost reads `Rejected by` your name. Purchase Date, which moved with the split, stays
     undecided.
5. **Reject thing** on the `Split from t11` block.
   - Expected: Purchase Date reads `Rejected by` your name.
6. **Ask yourself:** is it clear which attributes went with the split, and what each Reject thing covered?

## Check 7. Two replies and a merged known thing (about 10 minutes)

1. Reload. Open `minimal/sdd-thing-ice.jsonld` under **Previous SDD**, then `minimal-organization-v2.json`. Type your
   name. **Reconsider** `ot:Organization`, then **Build prompt**.
2. Paste `minimal/proposal-org-new-cc-ice-a.txt` (reply A) and press **Check reply**.
   - **Confirm assessed** on the known block `th:at:Organization/Cost Center`.
   - **Merge with…** on t1, choose `th:at:Organization/Cost Center`, then **Merge**.
   - Expected: t1's block holds `t1 and th:at:Organization/Cost Center will be saved as ot:Organization.`, the
     confirmation, and Cost Center.
3. **Accept** `ot:Organization`. Paste `minimal/proposal-org-new-cc-ice-b.txt` (reply B) and press **Check reply**.
   - Expected: A's section, then B's.
   - Expected: B's section holds B's own t1 block (no item) and the known block, which reads
     `th:at:Organization/Cost Center is merged into t1 of Reply {h} and will be saved with it.`, with the link
     **Go to the merge**.
4. Press **Go to the merge**.
   - Expected: the page moves to the merge note in A's section.
5. **Accept** Cost Center, then **Save SDD**.
   - Expected: it saves.
6. **Ask yourself:**
   - With two replies, is it clear which section each decision lives in?
   - Is it clear where the merge was made, and that the known thing in B's section is the same thing?

## Not checked by hand here

- **Project mode with this candidate.** The project's refusal of an unnamed act from an earlier page (W-PRJ-Δ16)
  needs the old page `96c1b02e`. It is covered by the judge's H-O3 only.
- **Q-M7-2 and Q-M7-3 (open, awaiting your ruling).** Reject thing on one reply's thing when the type is shown
  with a later reply, and what a merge note names before a survivor is settled. See `m7/spec-open-questions.md`.
- **Q-M7-1 (open, awaiting your ruling).** A merge of known things whose reply section stops being shown, because a
  later reply covers all its items. The page currently moves the merge to the latest section showing the
  survivor. Check 7 does not reach this case.

## Return form

| | |
|---|---|
| Date; page hash matched `b7a1c04f…82eb` (yes / no) | |
| Check 1: gate text as expected; Clear decision works without a name (yes / no); clear to you? | |
| Check 2: file attributes Organization to you and Cost Center to Dana (yes / no); clear on the page? | |
| Check 3: refusal text exact; Go to moves to `ct:ot:Blade Server` (yes / no) | |
| Check 4: notice gone after Check reply; gone after opening a file (yes / no) | |
| Check 5: merge and refusal as expected; Go to the merge works (yes / no); clear to you? | |
| Check 6: split and Reject thing as expected (yes / no); clear to you? | |
| Check 7: sections, note, Go to the merge and save as expected (yes / no); clear to you? | |
| Anything that differed, any error, anything confusing | |
| Time taken | |
