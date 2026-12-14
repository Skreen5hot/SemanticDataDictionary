# Open questions from M7, for the registrar (2026-12-14)

Written by Claude, an agent, the spec delegate, at the direction of the orchestrator (Claude, an agent), who acts for
Aaron Damiano, registrar and product owner. Branch `p8-m7spec`, from `prop-008` at `47bf2e2`.

This file asks a question; it decides nothing. No normative text is changed for it: CV-O2 stands as ruled on
2026-12-14. The case comes from the judge's V-O1 session 60, as the orchestrator described it to me. I did not read
the judge's notes or the page's code, so what the page does is given here as reported, not as checked.

| Question | Recommendation |
|---|---|
| Q-M7-1 | A: the section where a merge was made stays shown while the merge is held |
| Q-M7-2 | A: Reject thing reaches a type only under the reply the type is shown with (added by the orchestrator) |
| Q-M7-3 | A: write the page's behaviour into CV-O2 (added by the orchestrator) |

---

## Q-M7-1. Where a merge of two known things is anchored once its section has no item left (SDD-operator CV-O2)

### The text

The registrar's ruling on J-M6-6, option C (`m6/registrar-rulings-2026-12-14.md`, item 4):

> Keep the merge note, undo and confirmation on the authoritative survivor block. When a known survivor appears in
> several replies, anchor that authoritative note in the section where the merge was made; other appearances link
> there.

SDD-operator CV-O2, *Merge with…*, as written on that ruling:

> A merge is **made in** the section of the block whose **Merge with…** was pressed. The survivor's block in that
> section is its **authoritative** block: it alone holds the merge note, its **Clear decision** and any confirmation
> of either thing […]. In the sections that hold the survivor, the block of the thing merged away is removed, its
> items shown under the survivor's block; it returns when the merge is cleared. A later reply that names a known
> thing merged away shows it, as **Things first** shows any known thing it names: by its key, with `Known from the
> previous SDD`, holding that reply's items about it. The block also says `{thing} is merged into {id} of Reply {h}
> and will be saved with it.` (`{thing}` the known thing's key, `{id}` the survivor's id or key, `{h}` the first 8
> hexadecimal digits of the report of the section where the merge was made), with the link `Go to the merge`, which
> brings the authoritative block's merge note into view and focuses it.

> When the survivor is a known thing (SDD R-S39 rule (2): a reply's new thing merged into it), its authoritative
> block is in the section where the merge was made, by its key, with `Known from the previous SDD`, whether or not
> that reply names it. Every other section that shows a block for that known thing (a reply that names it) shows
> there that reply's items about it and says `{id} of Reply {h} is merged into {thing}; the merge is on its block in
> Reply {h}.` […], with the link `Go to the merge`; that block holds no merge note, no **Clear decision** for the
> merge and no confirmation, and offers no act of its own.

SDD-operator CV-O2, *Each validated reply in its own section* and *The same reply, and another reply*:

> Each item is shown exactly once, with one reply: an item accepted in this session with the reply it was accepted
> on; any other item a validated reply covers with the latest validated reply that covers it […]

> An earlier reply's section is shown while an item is shown with it or an act of the session names one of its
> things. When only such acts keep it, it says `This reply's items are now shown under a later reply. This section
> stays because an act below was made on its things; Clear decision removes that act.` and holds the blocks those
> acts name, with their notes and their **Clear decision** (a merge's on its survivor, a split's on its block, a
> confirmation's on its thing); when the last such act is cleared, the section goes.

SDD-operator V-O1 names an act's thing as "a thing by report and id, or by key". A reply names a known thing only by
its key (SDD R-S41).

### The case

1. Open `minimal/sdd-things.jsonld` as the previous SDD, then `minimal-organization-v2.json`. **Reconsider**
   `ot:Organization`; **Build prompt** → `minimal/prompt-org-cc-known.txt` (as in W-PRO1-Δ18).
2. Paste `minimal/proposal-org-cc-known.txt` (reply B). Its `things` is `[]`. Its two blocks are the known things
   `ot:Organization` (the type's referent) and `th:at:Organization/Cost Center`.
3. Type a name. **Merge with…** on the known block `th:at:Organization/Cost Center`, choose `ot:Organization`,
   **Merge**. By SDD R-S39 rule (1), `ot:Organization` survives because it is a referent. The merge is made in B's
   section, so B's `ot:Organization` block is the authoritative block, with the note and its **Clear decision**.
4. Paste reply C: another reply to the same prompt, for example B with Cost Center's rationale changed. It is
   validated, and it is a different reply. No such file is issued.

After step 4, `ot:Organization` and Cost Center are undecided. Both are shown with C, the latest validated reply that
covers them. Nothing is left in B's section. The merge names `ot:Organization` and `th:at:Organization/Cost Center`
by key, and B has no things of its own. So no act names "one of its things", and the rule for keeping B's section does
not keep it. The text then puts the authoritative block in a section that is not shown. As the orchestrator reports
it, the page puts the merge note and its **Clear decision** on the survivor's block in the latest section that shows
the survivor, here C's. The text does not say this.

Two smaller points come with this case. Every option has to settle them as well:

- **Which clause shows C's Cost Center.** C names both known things. Under "In the sections that hold the survivor",
  the merged-away block is removed and Cost Center goes under `ot:Organization`'s block. Under "A later reply that
  names a known thing merged away shows it", the `th:at:Organization/Cost Center` block stays, with the
  `{thing} is merged into {id} of Reply {h}` text. In W-PRO8-Δ16 only the second applies, because B's own `t1` is not
  the survivor. Here both apply. Reading the first as governing keeps "one block per thing", since after the merge
  the two keys are one thing.
- **The rule (2) restriction.** The sentence about a known survivor is limited by "(SDD R-S39 rule (2): a reply's new
  thing merged into it)". A merge of two known things also has a known survivor, by rule (1) or rule (3). Without a
  change, the text does not say what another section's block for that survivor reads. Dropping the parenthetical
  covers it. The text would then read `th:at:Organization/Cost Center of Reply {h} is merged into ot:Organization; …`
  ("of Reply {h}" where the thing merged away is a known key), which may want its own wording.

### Options

None of the options changes an issued scene, witness or fixture. I checked the scenes with more than one validated
reply: W-PRO1-Δ14, Δ15, Δ20, Δ21, Δ26, Δ27 and W-PRO8-Δ16, Δ17. In each of them, under each option, the same sections
are shown as today, because an item or an act that names that section's own things already keeps each earlier
section that stays. The SDD saved does not change under any option: a merge is one act whatever section shows it
(CV-O3; SDD R-S39, R-S43).

Each option needs one new scene, for example W-PRO8-Δ18, built on the case above. That needs one new reply file,
reply C, and its CheckReport, specified once an option is chosen and issued by the generator. Each option also adds a
clause to V-O1's 2026-12-14 sentence ("a merge of two known things, then a later reply that covers every item of the
section where it was made") and pins the new scene.

**A. The section where a merge was made stays shown while the merge is held.**

- *Change to CV-O2:* in "An earlier reply's section is shown while an item is shown with it or an act of the session
  names one of its things", add "or a merge of the session was made in it". The kept-for-acts text, the blocks it
  holds and "when the last such act is cleared, the section goes" then apply as written. Drop the rule (2)
  parenthetical, so that C's `ot:Organization` block reads the "the merge is on its block in Reply {h}" text and links
  to B.
- *What the case shows:* B's section stays, with the kept-for-acts text and `ot:Organization`'s authoritative block,
  which has the note and its **Clear decision**. C's section shows `ot:Organization` with C's items (Cost Center
  among them), the pointer text and `Go to the merge`. **Clear decision** on the note → B's section goes.
- *Scenes and witnesses:* the new scene only. `{h}` keeps its present meaning.
- *Scope:* this is stated for merges, the ruling's subject. A **Confirm assessed** or **Split…** made on a known block
  has the same shape. A could be widened to "an act of the session was made in it", which would also keep a section
  for those.

**B. The anchor moves to the latest section that shows the survivor.** This is what the page does now, as reported.

- *Change to CV-O2:* after "its authoritative block is in the section where the merge was made", add "while that
  section is shown; else in the latest shown section that has a block for the survivor; else in the latest section,
  by its key, with `Known from the previous SDD`". The last part is needed because a later reply that covers a type
  may give it a new thing as its referent, and then name the known survivor nowhere. `{h}` in both texts becomes "the
  report of the section that holds the authoritative block". Drop the rule (2) parenthetical as in A.
- *What the case shows:* B's section goes. C's `ot:Organization` block is the authoritative block, with the note, its
  **Clear decision** and Cost Center. No pointer text is shown, because no other section shows the survivor.
- *Scenes and witnesses:* the new scene only. W-PRO8-Δ16 and Δ17 keep their outcomes, because in each of them the
  section where the merge was made stays shown. The anchor, and the target of `Go to the merge`, can move when a reply
  is pasted. This departs from the ruling's words "in the section where the merge was made".

**C. A known thing a reply names counts as one of that reply's things, for keeping its section.**

- *Change to CV-O2:* in the keep rule, after "one of its things", add "(a thing of its report, or a known thing it
  names)". Drop the rule (2) parenthetical as in A.
- *What the case shows:* the merge names known things that B names, so B's section stays, as in A.
- *Scenes and witnesses:* the new scene. This keeps more than A does. Every earlier section that names a known thing
  stays while any held act names that thing by key: a merge, a split or a **Confirm assessed** made in another
  section included. So G2 sessions with several replies that name the same known thing would show more kept
  sections. Of the issued scenes I listed, none changes. The anchor is still the section where the merge was made;
  the other kept sections show pointer blocks.

### Recommendation

A. It keeps the ruling's anchor ("in the section where the merge was made") fixed, so `Go to the merge` always leads to
the same place. It reuses the kept-for-acts text and its **Clear decision** as they stand. It is narrower than C. B
writes down what the page does now, but the anchor moves as replies are pasted, and B needs a further fallback when no
later reply names the survivor. With any option, I would also drop the rule (2) parenthetical and read the removal
clause as governing C's Cost Center, as described under *The case*.

---

## Q-M7-2. Which reply's type mapping makes a thing a type's referent for Reject thing (SDD-operator CV-O2)

*Added by the orchestrator (Claude, an agent) at Aaron Damiano's direction, from the judge's Task I (CI run on
`5274a24`, V-O session 100, seed `rc-vo-5274a241ae7cfb24dfc5db15b3d1c3500de021a6`). Pages `bc4dc306` and `b7a1c04f`
behave the same. The inputs are in `m7/judge-i/s100/minimal/`. No normative text is changed for this question.*

**The text.** CV-O2, *Reject thing's scope*: "On a thing T it reaches exactly: (a) the type whose referent T is, if
any; … (c) when T is a type's referent, every reference and containment item one of whose ends is that type". The
clause does not say under which reply T must be the type's referent. Elsewhere CV-O2 shows each item "with the latest
validated reply that covers it", and says that "a different reply inherits nothing".

**The case.**
1. Open a previous SDD holding `ot:Person 0`, and Notes and Start, both references from Person 0 to Person 0.
2. Reconsider `ot:Person 0` and build the prompt.
3. Reply A maps the type to a new thing t1. Type a name, and **Accept** Notes on A.
4. Reply B maps the type to the known thing `ot:Person 0`. The type is now shown with B.
5. **Reject thing** on A's t1.

The pages reject `ot:Person 0`, recorded on B, and clear Notes, which then reads the Carried text. The judge's
property expected no change.

**Options.**
- **A. The reply the type is shown with decides.** T is a type's referent for Reject thing only if the reply the type
  is shown with (the latest validated reply covering it) maps the type to T.
  - In the case, t1 is no type's referent, so Reject thing on t1 reaches only the attributes about t1 (none).
  - The page changes: a defect J-M7-3 would be written from the judge's inputs. The harness stands.
  - This fits "a different reply inherits nothing".
- **B. Any validated reply's mapping counts.** T is a type's referent if the reply T belongs to maps a type to T,
  whether or not the type is shown with that reply.
  - The page's result stands: (a) rejects `ot:Person 0`, and (c) clears Notes, as W-PRO8-Δ12 does for Manager.
  - The judge's scope model is corrected instead (harness only).
  - The type is then rejected by an act on a block in another reply's section.

Under either option, no issued scene, witness or fixture changes. One new scene from these inputs would pin the
ruling.

**Recommendation (the orchestrator's, separate from the options).** A. It keeps a decision with the reply the item
is shown with, and an act on one reply's block does not reach a type decided under another. The judge also leans
to A.

---

## Q-M7-3. What a merge note names before SDD R-S39 gives a survivor (SDD-operator CV-O2)

*Added by the orchestrator (Claude, an agent) at Aaron Damiano's direction, from the judge's Task G. No normative
text is changed for this question.*

**The text.** CV-O2 says the merge note names the survivor SDD R-S39 gives. R-S39 gives a survivor only when the
act writes the merged things, so before any Accept that names them it gives none. The issued scenes W-PRO8-Δ14,
W-PRO1-Δ21 (b) and W-PRO1-Δ22 expect `… will be saved as ot:Organization.` in that state, which is the key the reply
proposes.

**What the page does on `b7a1c04f`.** Before R-S39 gives a survivor, the note names the reply's proposed key. Once
it gives one, the note names R-S39's survivor, as the save writes it. With `ot:Organization` undecided, the note
changes from `ot:Organization` to `th:at:Organization/Cost Center` when Name and Cost Center are accepted.

**Options.**
- **A. Write the page's behaviour into CV-O2.** The note names the reply's proposed key until R-S39 gives a survivor,
  and the survivor from then on. No scene, page or harness changes.
- **B. Name no key until R-S39 gives one.** For example `t2 and t1 will be merged.` This needs a new RV-O1 template, a
  page change, and a restatement of the three scenes.

**Recommendation (the orchestrator's).** A. It is what the issued scenes and the page already do, and the note
changes only when a decision changes what the save would write.
