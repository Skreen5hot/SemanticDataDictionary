# SDD v3.0.0 candidate: the registrar's hands-on check (second v3 candidate)

**For:** Aaron Damiano, registrar. About 110 minutes; it can be done in two sittings (checks 1–7, then 8–13).
**From:** SDD orchestrator (Claude Opus 5.5, an agent, at the direction of Aaron Damiano), 2026-12-15, under the
registrar's review of `c9204a6` (`m7/registrar-review-c9204a6.md`).
**Status:** ready. No result recorded yet.

This guide replaces `m7/V3-HANDS-ON.md`, which was written for the first v3 candidate (`b7a1c04f…`). No result was
recorded against that one. This is a **v3** record. The v2 (rc.3) record is `project/RC3-CHECK.md` on branch
`prop-009`, and it stays separate.

## The pack

Everything needed is in this folder. Nothing requires switching branches, and your rc.3 `dist/index.html` is not
touched.

| | |
|---|---|
| Page | `sdd-v3.0.0-candidate-7872cf8a.html` in this folder (a copy of `dist/index.html` built from prop-008) |
| Size | 2,493,382 bytes |
| SHA-256 | `7872cf8ae2981c998805c1c95d11595e16f33418dff1888d2b6c8e1c9ae1da4e` |
| Built by | `node tools/build-site.mjs` on prop-008 at `7090d96` or later |
| Fixtures | `fixtures/jira-assets/` (the schemas) and `fixtures/witnesses/minimal/` and `full/` (previous SDDs and replies), copied from the same commit |
| Hashes | `SHA256SUMS.txt` lists every file in the folder. In PowerShell: `Get-FileHash <file>` |

Open the page file directly from disk in your browser. Under **Schema** and **Previous SDD**, open files from this
folder's `fixtures/`. When a step says "paste", open the named `.txt` file, copy all of it, and paste it into the
reply box. The fixtures are public test files.

Every expected text below is copied from an issued scene (named in each check) that the independent judge runs
automatically. So a difference you see is worth reporting.

**What is new since the first v3 candidate:**
- A merge note names a key only once the decisions held settle which key the save would write. Until then it reads
  `{a} and {b} are to be merged; the key they will be saved as is not yet determined.` (your Q-M7-3 ruling, option B).
- The section where a merge, split or **Confirm assessed** was made stays while that act stands. Other sections show
  a pointer with **Go to the merge**, **Go to the split** or **Go to the confirmation** (Q-M7-1, option A, widened).
- **Reject thing** reaches a type only through the thing currently shown as that type's referent (Q-M7-2). It also
  reaches every current attribute about a known thing, in every section (your §3 reproduction, J-M7-3).
- A relation chosen while the type was undecided is cleared, with a note, when the type is accepted.
- An earlier reply's section shows a known thing that a later reply merged into its own thing as **one** block, by the
  known thing's key. It no longer shows a second block marked as the later reply's `t1` (J-M8-2, with a confirmation;
  J-M8-4, with a merge; check 13).
- Every **Go to** link now lands in the reply section its text names, where the same note is shown in more than one
  section (J-M8-5).
- A merge note names no key when the save would not write the surviving thing to `things` (J-M8-3). That case needs a
  generated session; the judge runs it automatically, and it is not a hand check.

## Carried forward from rc.3 (v2 results, not repeated here)

| rc.3 page | What was checked by hand | rc.3 result |
|---|---|---|
| `0234de81…` | The main walkthrough in project mode, the two-reply save, a refused save and its recovery | passed |
| `097f947d…` | Reopening an SDD (**New SDD from this**, **Rerun from current SDD**) | passed |
| `097f947d…` | The Reconsider guidance | passed |
| `47a82a54…` | The save explanation: the actual reason beside **Save SDD**, visible and clear | passed |
| `47a82a54…` | The **Go to** link, and the notice clearing at the next checked reply | **open on rc.3** |

Checks 3 and 4 below test the same behaviour on the **v3** page. **A pass there is a v3 result only. It does not
close rc.3's open checks**, which still need the rc.3 page (`dist/index.html`, `47a82a54…`) and the rc.3 record.

## Check 1. Attribution: the name gate (about 5 minutes)

1. Open `minimal-organization.json` under **Schema**. Press **Build prompt**. Paste `minimal/proposal-things.txt` and
   press **Check reply**. Leave **Your name** empty.
   - Expected: **Accept** and **Reject** on every item, **Accept all 3 validated**, and **Merge with…**, **Split…**
     and **Reject thing** on every block are present but disabled.
   - Expected: at the top of **4. Decide** and under the reply's heading, exactly: `Type your name in Your name
     first: the SDD records who made each decision, so Accept, Reject, Accept all, Confirm assessed, Merge, Split
     and Reject thing are off until then.`
2. Type your name, and **Accept** Cost Center.
   - Expected: the text goes, and the controls are enabled.
3. Clear **Your name**.
   - Expected: the controls are disabled again, and Cost Center still reads **Accepted by** your name.
   - Press **Clear decision** on Cost Center. Expected: it works without a name, and Cost Center reads `undecided`.
4. **Ask yourself:**
   - Is it clear why the controls are off, and what to do?
   - Is it clear that clearing a decision needs no name?

## Check 2. Attribution: two people, two times (about 8 minutes)

1. Reload the page. Open `minimal/sdd-things.jsonld` under **Previous SDD**, then `minimal-organization-v2.json`.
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

## Check 3. Refusal and recovery: Go to (v3; about 8 minutes)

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

## Check 4. Refusal and recovery: the notice clearing (v3; about 5 minutes)

1. Repeat check 3's steps 1 and 2 to bring the notice back.
2. Paste `full/proposal-server-ct.txt` again and press **Check reply**.
   - Expected: the notice is gone, and `ct:ot:Blade Server` has no problem row.
3. Repeat check 3's steps 1 and 2 again. Then open `minimal-organization.json` under **Schema**.
   - Expected: the notice is gone.
4. **Ask yourself:** did the notice clear when you expected it to? Did it ever linger, or vanish too soon?

## Check 5. Merge, Reject thing and a refused merge (about 10 minutes; scene W-PRO8-Δ14)

1. Reload. Open `minimal-organization.json`, **Build prompt**, paste `minimal/proposal-things.txt`, **Check
   reply**. Type your name.
2. **Merge with…** on t2, choose `t1`, then **Cancel**. Do it again, and press Escape this time.
   - Expected: nothing changed either time.
3. **Merge with…** on t2, choose `t1`, then **Merge**.
   - Expected: t1's block holds the note `t2 and t1 are to be merged; the key they will be saved as is not yet
     determined.` and its **Clear decision**. (Nothing is accepted yet, so the page does not name a key.)
   - Expected: t2's block is gone, and Cost Center is now under t1.
4. **Reject thing** on t1.
   - Expected: `ot:Organization`, Name and Cost Center each read `Rejected by` your name. The note still reads the
     undetermined text.
5. Press **Save SDD**.
   - Expected: nothing downloads. Beside it: `Nothing was saved. A merge, split or confirmation of these decisions
     names no thing of this act in a way R-S39 does not admit. (E-ACC-THING-ACT; its row is on the merge.)`, with
     the link **Go to the merge**.
   - Press the link. Expected: it takes you to the merge note.
6. **Clear decision** on the merge note.
   - Expected: t2's block is back, with Cost Center under it, still rejected.
7. **Ask yourself:**
   - Is it clear what was rejected, what the merge did, and why the save was refused?
   - Does the undetermined note make sense to you before anything is accepted?

## Check 6. Split and Reject thing (about 8 minutes; scene W-PRO8-Δ15)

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

## Check 7. Two replies and a merged known thing (about 10 minutes; scene W-PRO8-Δ16)

1. Reload. Open `minimal/sdd-thing-ice.jsonld` under **Previous SDD**, then `minimal-organization-v2.json`. Type your
   name. **Reconsider** `ot:Organization`, then **Build prompt**.
2. Paste `minimal/proposal-org-new-cc-ice-a.txt` (reply A) and press **Check reply**.
   - **Confirm assessed** on the known block `th:at:Organization/Cost Center`.
   - **Merge with…** on t1, choose `th:at:Organization/Cost Center`, then **Merge**.
   - Expected: t1's block holds `t1 and th:at:Organization/Cost Center are to be merged; the key they will be saved
     as is not yet determined.`, the confirmation, and Cost Center.
3. **Accept** `ot:Organization`. Expected: the note is unchanged.
4. Paste `minimal/proposal-org-new-cc-ice-b.txt` (reply B) and press **Check reply**.
   - Expected: A's section, then B's. A's section still holds the merge note and the confirmation.
   - Expected: B's section holds B's own t1 block (no item) and the known block, which holds Cost Center and reads
     `th:at:Organization/Cost Center is merged into t1 of Reply {h} and will be saved with it.` (`{h}` is the first
     8 characters of A's report hash), with the link **Go to the merge**.
5. Press **Go to the merge**.
   - Expected: the page moves to the merge note in A's section.
6. **Accept** Cost Center.
   - Expected: A's note now reads `t1 and th:at:Organization/Cost Center will be saved as ot:Organization.`
7. **Save SDD**. Expected: it saves.
8. **Ask yourself:**
   - With two replies, is it clear which section each decision lives in?
   - Is it clear where the merge was made, and that the known thing in B's section is the same thing?
   - Did the note's change at step 6 make sense?

## Check 8. Reject thing on a known thing shown in two replies: your §3 reproduction (about 8 minutes; W-PRO8-Δ22)

1. Reload. Open `minimal/sdd-things.jsonld` under **Previous SDD**, then `minimal-organization-v2.json`. Type your
   name. **Reconsider** `ot:Organization` and Name. **Build prompt**.
2. Paste `minimal/proposal-org-name-cc-known-a.txt` (reply A), **Check reply**. **Accept** Name.
3. Paste `minimal/proposal-org-name-cc-known-b.txt` (reply B, another rationale for Cost Center), **Check reply**.
   - Expected: A's section, then B's. Name is in A's known block `th:at:Organization/Cost Center`; Cost Center is in
     B's block of the same name.
4. **Reject thing** on B's known block `th:at:Organization/Cost Center`.
   - Expected: **Name and Cost Center** each read `Rejected by` your name. `ot:Organization` still reads the
     Reconsidering text. (On the first v3 candidate, Cost Center stayed undecided.)
5. Optional: reload and repeat steps 1–3, then press **Reject thing** on **A's** block instead.
   - Expected: the same two items are rejected. A known thing is the same thing in every section.
6. **Ask yourself:** is it clear that the two blocks are one thing, and what Reject thing covered?

## Check 9. A merge keeps its section (about 10 minutes; W-PRO8-Δ18)

1. Reload. Open `minimal/sdd-things.jsonld` under **Previous SDD**, then `minimal-organization-v2.json`. Type your
   name. **Reconsider** `ot:Organization`. **Build prompt**.
2. Paste `minimal/proposal-org-cc-known.txt` (reply B), **Check reply**.
3. **Merge with…** on the known block `th:at:Organization/Cost Center`, choose `ot:Organization`, **Merge**.
   - Expected: B's `ot:Organization` block holds Cost Center and the note `th:at:Organization/Cost Center and
     ot:Organization are to be merged; the key they will be saved as is not yet determined.`
4. Paste `minimal/proposal-org-cc-known-c.txt` (reply C, which covers every item B covered), **Check reply**.
   - Expected: both items are now shown in C's section, in C's `ot:Organization` block, which reads
     `th:at:Organization/Cost Center of Reply {h} is merged into ot:Organization; the merge is on its block in Reply
     {h}.` with **Go to the merge**. That block has no merge note and no **Merge with…**, **Split…** or **Reject
     thing**.
   - Expected: **B's section stays**, reading `This reply's items are now shown under a later reply. This section
     stays because an act below was made on its things; Clear decision removes that act.`, with the merge note. The
     page has exactly one merge note.
5. Press **Go to the merge**. Expected: it moves to B's note.
6. **Accept** Cost Center. Expected: the note reads `th:at:Organization/Cost Center and ot:Organization will be
   saved as ot:Organization.` **Clear decision** on Cost Center. Expected: the undetermined text again.
7. **Clear decision** on the merge note.
   - Expected: B's section goes. C's section shows its own `th:at:Organization/Cost Center` block again, holding
     Cost Center.
8. **Ask yourself:** is it clear why B's section stayed, where the merge lives, and how to undo it?

## Check 10. A confirmation keeps its section (about 6 minutes; W-PRO8-Δ20 (a))

1. Reload. Open `minimal/sdd-thing-ice.jsonld` under **Previous SDD**, then `minimal-organization-v2.json`. Type
   your name. **Reconsider** `ot:Organization`. **Build prompt**.
2. Paste `minimal/proposal-org-new-cc-ice-a.txt` (reply A), **Check reply**. **Confirm assessed** on the known block
   `th:at:Organization/Cost Center`.
   - Expected: `Evidence and rationale assessed by {you}. This records a review of them; it identifies no
     individual.`
3. Paste `minimal/proposal-org-new-cc-ice-b.txt` (reply B), **Check reply**.
   - Expected: B's known block reads `The confirmation of th:at:Organization/Cost Center is on its block in Reply
     {h}.` with **Go to the confirmation**, and has no **Confirm assessed**.
   - Expected: A's section stays, with the kept-for-acts text and the confirmation. The page has exactly one
     confirmation.
4. Press **Go to the confirmation**. Expected: it moves to A's confirmation.
5. **Ask yourself:** is it clear that the thing is already confirmed, and where?

## Check 11. The merge note's key, and a cleared relation (about 10 minutes; W-PRO8-Δ23)

1. Reload. Open `minimal-organization.json`, **Build prompt**, paste `minimal/proposal-things.txt`, **Check reply**.
   Type your name.
2. **Merge with…** on t2, choose `t1`, **Merge**.
   - Expected: `t2 and t1 are to be merged; the key they will be saved as is not yet determined.` Neither Name nor
     Cost Center has a **Relation** chooser.
3. **Accept** Name. Expected: the note is unchanged.
4. **Accept** Cost Center.
   - Expected: the note reads `t2 and t1 will be saved as th:at:Organization/Cost Center.` Name and Cost Center now
     each have a **Relation** chooser reading `No relation`.
   - In Cost Center's chooser, choose `bfo:BFO_0000178 (has continuant part)`.
5. **Accept** `ot:Organization`.
   - Expected: the note reads `t2 and t1 will be saved as ot:Organization.` The choosers are gone. Cost Center's item
     says `The relation for at:Organization/Cost Center was cleared: it no longer fits.`
6. **Clear decision** on `ot:Organization`.
   - Expected: the note reads `… will be saved as th:at:Organization/Cost Center.` again. The choosers are back,
     reading `No relation` (your earlier choice is not restored).
7. **Ask yourself:**
   - Is it clear why the note's key changes as you decide?
   - Is the cleared-relation note clear, and is it acceptable that your choice is not restored?

## Check 12. Reject thing and the type's current referent (about 8 minutes; W-PRO8-Δ21 (a))

1. Reload. Open `full/sdd.jsonld` under **Previous SDD**, then `synthetic-it-assets.json`. **Reconsider**
   `ot:Person`. **Build prompt**.
2. Paste `full/proposal-person-a.txt` (reply A: a new thing t1 as Person's referent), **Check reply**. Type "Dana";
   **Accept** `at:Person/Manager`.
3. Paste `full/proposal-person-known.txt` (reply K: the known `ot:Person` as Person's referent), **Check reply**.
   - Expected: `ot:Person`, undecided, is shown in K's known block `ot:Person`. Manager stays in A's section,
     `Accepted by Dana`.
4. Type your own name. **Reject thing** on **A's t1**.
   - Expected: **nothing changes.** A's t1 is no longer the type's referent: K's proposal is the one shown. (On the
     first v3 candidate this rejected `ot:Person` and cleared Manager.)
5. **Reject thing** on K's known block `ot:Person`.
   - Expected: `ot:Person` reads `Rejected by` your name. Person's five carried attributes read the Reconsidering
     text, with `The prompts no longer cover every open item. Build them again.` Manager reads `Carried. The
     acceptance by Aaron Damiano from the previous SDD is what will be saved.` No reference reads `Rejected by …`.
6. **Ask yourself:** is it clear which block stands for the type, and why Reject thing on A's t1 did nothing?

## Check 13. A known thing merged into a later reply's thing (about 8 minutes; J-M8-2)

This check has no issued scene. Its expected texts are those of the judge's repro `m8/j-m8-2/` run on page `3737e3df`
(`m8/judge-n/repro/j-m8-2-confirm-output.txt`). The one fix since (J-M8-5) changes only where a **Go to** link lands.

1. Reload. Open `minimal/sdd-thing-ice.jsonld` under **Previous SDD**, then `minimal-organization-v2.json`. Type
   your name. **Reconsider** `ot:Organization`. **Build prompt**.
2. Paste `minimal/proposal-org-new-cc-ice-a.txt` (reply A), **Check reply**. On A's known block
   `th:at:Organization/Cost Center`, press **Confirm assessed**. **Accept** `at:Organization/Cost Center`.
3. Paste `minimal/proposal-org-new-cc-ice-b.txt` (reply B), **Check reply**.
4. In B's section, on `t1`'s block, **Merge with…**, choose `th:at:Organization/Cost Center`, **Merge**.
   - Expected: B's `t1` block holds the note `t1 and th:at:Organization/Cost Center are to be merged; the key they
     will be saved as is not yet determined.` with **Clear decision**.
   - Expected: A's section shows its own `t1` (no item) and **one** block `th:at:Organization/Cost Center`, holding
     Cost Center (`Accepted by` your name) and reading `th:at:Organization/Cost Center is merged into t1 of Reply
     {h} and will be saved with it.` with **Go to the merge**. A's section has no second `t1`. (On the previous
     candidate it showed a second `t1` holding Cost Center, and no known block.)
   - Where the confirmation is shown now is open (Q-M8-12 (ii)). The page shows it on B's `t1`. Note where you would
     expect it.
5. Press **Go to the merge**. Expected: it moves to B's note.
6. **Ask yourself:** is it clear that the known thing is merged, where the merge is, and where its confirmation is?

## Not checked by hand here

- **Project mode with this candidate.** The judge's H-O3 covers it, including the refusal of an unnamed act from
  an earlier page (W-PRJ-Δ16), which needs an old page.
- **Open questions Q-M8-1 to Q-M8-13** (`m7/spec-open-questions.md`). Check 13 shows the page's current answer to
  Q-M8-12 (where the merge and the confirmation are shown); you may judge whether it reads well. None of the others is
  reached by the checks above.

## Return form (v3, page `7872cf8a…`)

| | |
|---|---|
| Date; page hash matched `7872cf8a…da4e` (yes / no) | |
| Check 1: gate text as expected; Clear decision works without a name (yes / no); clear to you? | |
| Check 2: file attributes Organization to you and Cost Center to Dana (yes / no); clear on the page? | |
| Check 3 (v3 only): refusal text exact; Go to moves to `ct:ot:Blade Server` (yes / no) | |
| Check 4 (v3 only): notice gone after Check reply; gone after opening a file (yes / no) | |
| Check 5: undetermined note, Reject thing and refusal as expected; Go to the merge works (yes / no); clear? | |
| Check 6: split and Reject thing as expected (yes / no); clear to you? | |
| Check 7: sections, notes, Go to the merge and save as expected (yes / no); clear to you? | |
| Check 8: both Name and Cost Center rejected (yes / no); clear to you? | |
| Check 9: B's section stays with the one note; Go to the merge; clearing removes it (yes / no); clear? | |
| Check 10: one confirmation, pointer and Go to the confirmation (yes / no); clear to you? | |
| Check 11: note texts and the cleared relation as expected (yes / no); acceptable? | |
| Check 12: Reject thing on A's t1 changes nothing; on K's block as expected (yes / no); clear? | |
| Check 13: one known block in A, nothing in A marked `t1` twice; Go to the merge (yes / no); clear? | |
| Anything that differed, any error, anything confusing | |
| Time taken | |

rc.3's open checks (Go to and the notice clearing on `47a82a54…`) are recorded in `project/RC3-CHECK.md`, not here.
