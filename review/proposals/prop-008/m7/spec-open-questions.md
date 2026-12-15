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

---

# Open questions from M8, for the registrar (2026-12-14)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar and product owner. Branch `p8-m8spec`, from `prop-008` at `a4aa4d4`, on the
registrar's review of `c9204a6` (`m7/registrar-review-c9204a6.md`). The record of what was written into the specs is
`review/proposals/prop-008/m8/spec.md`.

These questions are what the review leaves undecided. No product rule is written for any of them: the normative text
names each question where it applies and says that no answer is assumed, and no scene judges the open case. Each
states what I assumed in writing the scenes around it.

| Question | Recommendation |
|---|---|
| Q-M8-1 | A: an unresolved `{key}` paired with an unresolved `{report, id}` gives the `{key}`'s key |
| Q-M8-2 | A: the merge stays on the block it was first shown on; only the note's text follows the save |
| Q-M8-3 | A: keep R-S39 as it reads (every supplied reply's referent of a rejected type), and say so outright |
| Q-M8-4 | A: make a type's current `referentClass` the class of its effective referent's proposal |
| Q-M8-5 | A: keep the pointer's wording for a known thing merged away |

## Q-M8-1. The key of a merge whose two references are unresolved, one by key and one by report and id (SDD R-S39)

**The text.** As revised on the review's §5, R-S39 keys a pair of two unresolved `{key}` references by the earlier
key in key order, whatever the pair's order (W-CS6-Δ105), and a pair of two unresolved `{report, id}` references by
`null` (each gives `null`). The ruling names the `{key}` case only. When one reference is an unresolved `{key}` and the
other an unresolved `{report, id}`, rule (1) says "keyed by that reference", and both are.

**Reachable.** On the page, a merge of a known thing that the save would not write with a reply thing that no mapping
held names, both left undecided, is saved with exactly this pair.

**Options.**
- **A. The `{key}` reference's key**, whatever the pair's order. A refusal names a key where one exists, and the row
  goes on the known thing's block.
- **B. `null`**, the row on the merge's note. This treats the pair like W-PRO8-Δ14's, whose refusal is on the note.
- **C. The first reference in the pair.** This is what the reference generator did for the `{key}` case, and the
  registrar ruled it out there.

**Recommendation.** A. It extends "the earlier invalid key" to the only key the pair has, and it is independent of
the pair's order, as the ruling asks for the `{key}` case.

**Assumed.** Nothing. No witness or scene draws this pair.

## Q-M8-2. Which block shows a merge once its determined survivor is not the thing it was shown on (SDD-operator CV-O2)

**The text.** Under Q-M7-3, option B, the note names a key only once the decisions held determine R-S39's survivor.
While the survivor is undetermined, CV-O2 now says that the merge is shown on the block of the thing R-S39 keeps for
the replies as proposed. This is the block the issued scenes already name: t1's in W-PRO8-Δ14, W-PRO1-Δ21 (b) and
W-PRO1-Δ22, and the known thing's in W-PRO8-Δ17. The decisions can later determine another survivor. In W-PRO8-Δ23
(2), with Name and Cost Center accepted and `ot:Organization` undecided, R-S39 rule (4) keeps t2, while the merge was
shown on t1's block. CV-O2 says "the note and its Clear decision … are on the survivor's block", and does not say
whether that block moves.

There is a second, smaller case. A pair of two referents has no survivor under R-S39, as proposed or as decided.

**Options.**
- **A. The block stays where the merge was first shown.** Only the note's text changes. For two referents, the block
  is the one whose **Merge with…** was pressed. `Go to the merge` always leads to the same place, as the registrar
  ruled for Q-M7-1's anchor.
- **B. The block follows the determined survivor.** t1's block is removed and its items move under t2's block while
  `ot:Organization` is undecided, and they move back when it is accepted. The page then shows the save's view, but
  blocks move as decisions are made.

**Recommendation.** A.

**Assumed.** Nothing normative. W-PRO8-Δ23 judges the note's text in that state, not its block, and the UI contract
tells the harness to find the note by `data-testid="merge-note"` alone there.

### Q-M8-2, extended 2026-12-15 on the judge's Task K questions K-Q2 and K-Q3

Added by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar (branch `p8-m8spec3`, from `prop-008` at `640ad96`). The judge's questions are in
`review/proposals/prop-008/m8/judge.md`, K6. Both are about where a merge is shown, so they belong here.

**K-Q2, a chain (V-O session 32).** In one section, the known `th:at:Rack 0/Label 🏷` is merged into the known
`ot:Rack 0`, and then `ot:Rack 0` is merged into the reply's `t1`. The text decides two things:
- `ot:Rack 0`, merged away, has no block, so the first merge's note is not on it.
- While the second merge is undetermined, the first note names no key (CV-O2, *A chain of merges*, clarified
  2026-12-15).

It does not decide two others:
- (i) which block shows the first merge's note and its **Clear decision**;
- (ii) which thing `{id}` names in another section's pointer for the known thing merged away first, in
  `{thing} is merged into {id} of Reply {h} and will be saved with it.`: the thing it was merged with (`ot:Rack 0`) or
  the thing that survives the chain (`t1`).

- **A. The block of the thing that survives the chain.** In that section, the block that holds the items of the
  thing merged away (here `t1`'s) holds every note of the chain, in the order the merges were made, each with its own
  **Clear decision**. `{id}` names the thing that survives the chain, where `Go to the merge` leads. If a later
  merge of the chain is cleared, each note goes back to the block of its own survivor.
- **B. The merge's own survivor keeps a block.** `ot:Rack 0`'s block stays in that section while it carries a note,
  holding only the note and its **Clear decision**. `{id}` names `ot:Rack 0`. This is against "a thing merged away
  has no block".

**Recommendation.** A, which is what page `71d4f8cf` shows. It keeps one block per surviving thing, as the save has.

**K-Q3, the Relation chooser for a pair of two referents.** CV-O2 removes the chooser from an attribute about a
merged thing "while it is undetermined and the thing that shows the merge is the type's effective referent". A pair of
two referents is never determined, since the save refuses it, E-ACC-THING-ACT (SDD R-S39 rule (1)). Which block shows
it is this question's second case, so the rule's input is not decided there.

- **A1. The rule takes the block that shows the merge.** The attributes of the type whose effective referent shows
  the merge have no chooser. Those of the other type have the chooser, since their thing is now shown as another
  type's referent. On page `71d4f8cf`, 197 observations would be defects.
- **A2. Each attribute keeps its own type's referent.** While the pair is of two referents, an attribute about either
  thing that its own type's effective referent is has no chooser, whichever block shows the merge. This is the page's
  behaviour.

**Recommendation.** A2. The save never writes such a merge: while both things are referents it is refused, so no
attribute about either thing changes what it is about in any save. A1 would offer a relation to the other type's
referent, for a merge that no save writes.

**Admitted meanwhile.**
- For a chain: either block for an earlier merge's note, and either `{id}` in the pointer. The neutral text while any
  merge of the chain is undetermined is decided, and is judged.
- For a pair of two referents: either chooser outcome for the attributes about either thing.
- No scene draws either case.

## Q-M8-3. What a rejected type takes with it when several replies are supplied (SDD R-S39 *Construction*)

**The text.** R-S39 *Construction*, on the Q-D1 ruling: "The referent of a type whose decision in this act is
`reject` (the reply thing that type names as its `referent`, or the known thing keyed by the type's key) is not
written". At the CLI a `reject` entry has no reply of its own: R-S43 gives its `report` no effect. F3 reads the same
words for any supplied report: "`{"report": H, "id": "tN"}` naming the thing H's reply gives as that type's
referent". I read *Construction* the same way: every supplied reply's referent of the rejected type is not written.
I wrote that reading into SDD §11 as a reading, with no rule change. It does not use the page's effective referent.

**The page case that Q-M7-2 makes reachable.** Take W-PRO8-Δ22 (c)'s replies. **Accept** Name on reply A (about A's
t1). Paste B, so the type is shown with B. **Reject** `ot:Organization` (on B), and save. The save passes both reports,
since Name's decision names A. By the reading above, A's t1 is taken with the rejected type, and the save is refused
E-ACC-ABOUT on Name, with CV-O2's hint. **Reject thing** on A's t1 recovers, since it reaches Name, which is
currently about A's t1. Under Q-M7-2 the person no longer sees A's t1 as the type's referent: A's proposal for the
type is historical.

**Options.**
- **A. Keep it.** A rejected type takes the referent that any supplied reply gives it, and the known thing keyed by
  its key. Say so outright in *Construction*, and add a CLI witness and this page scene. Nothing in the product
  changes if the CLI already reads it so.
- **B. Only the referent of the decision's own reply.** Give a `reject` entry's `report` an effect for this purpose
  (R-S43), and have the page pass the reply the type was rejected on. A's t1 would then be written as a thing that is
  no referent, keyed `th:at:Organization/Name`. This is the shape Q-D1 ruled out for the reply that proposed it.

**Recommendation.** A. It refuses the save rather than writing a thing that a reply proposed as the rejected type's
referent, and the page already gives the way on. The builder should confirm what the CLI does today with two
supplied replies.

**Assumed.** Nothing. No new scene saves in this state.

## Q-M8-4. A type's current `referentClass` and its effective referent (SDD-operator CV-O2)

**The text.** CV-O2's **Relation** bullet (2026-12-13): "A type's current `referentClass` is that of the reply it was
accepted on in this session; else, for a carried type not reconsidered, its carried record's; else that of the latest
validated reply that covers it. A type with none of these gives no domain side." The registrar's effective referent
(Q-M7-2): "If accepted, the reply it was accepted on. Otherwise, the latest applicable validated reply. For an
unchanged carried mapping, the previous SDD."

The two differ for one state only. A carried type that is reconsidered, has no decision in this session, and is
covered by no validated reply has no current `referentClass`, so the domain is not judged. Its effective referent,
however, is the previous SDD's known thing, because the save carries the mapping unchanged. I wrote the effective
referent as the registrar worded it and left the `referentClass` rule as it stands.

**Options.**
- **A. Align them.** The current `referentClass` becomes the class of the effective referent's proposal, here the
  carried record's. The chooser's domain side is then judged against what the save will write, which R-S35 checks.
- **B. Leave them apart.** The chooser does not judge the domain while the reconsidered type waits for a reply.

**Recommendation.** A, for one rule in place of two.

**Assumed.** No scene reaches the state with a chooser in it.

## Q-M8-5. The pointer's wording when the thing merged away is a known key (SDD-operator CV-O2, RV-O1)

**The text.** Dropping the rule (2) parenthetical, as Q-M7-1's options described, makes the known-survivor pointer
apply to a merge of two known things. W-PRO8-Δ18 then reads `th:at:Organization/Cost Center of Reply {hB} is merged
into ot:Organization; the merge is on its block in Reply {hB}.` Q-M7-1 noted that "of Reply {h}" reads as if the
known thing belonged to that reply. The registrar's review did not address the wording.

**Options.**
- **A. Keep the template.** "of Reply {h}" names where the merge was made.
- **B. A separate template for a known thing merged away**, for example `{id} is merged into {thing} in Reply {h};
  the merge is on its block there.`

**Recommendation.** A for this round, since a new template means another locator and another restatement. B if the
hands-on review finds the text unclear.

**Assumed.** A: W-PRO8-Δ18 expects the existing template.

---

# Open questions from the judge's Task J, for the registrar (2026-12-14)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar and product owner. Branch `p8-m8spec2`, from `prop-008` at `86fc9d6`. The judge
asked six questions on the M8 text (`review/proposals/prop-008/m8/judge.md`, *Questions on the text*). Three are
answered by the text as clarified, and one by a fix to the scene. The record is
`review/proposals/prop-008/m8/spec.md`, *Addendum: the judge's Task J questions*. What the text leaves undecided
follows.

| Question | Recommendation |
|---|---|
| Q-M8-6 | C: (b) reaches a carried attribute that a save made now would write about T |
| Q-M8-7 | A: a block that is the authoritative block of one merge is otherwise an ordinary block of its section |
| Q-M8-8 | A: (a) and (c) reach a type whose effective referent is T or a thing merged into T |
| Q-M8-9 | A: the default-time set also draws own times later than any run |

## Q-M8-6. Which carried attributes Reject thing's (b) reaches when a reply puts one about another thing (SDD-operator CV-O2)

**The text.** CV-O2 now says that Reject thing's scope governs the earlier sentence on carried items (*Revised
2026-12-12*: "each carried item the previous SDD holds about the thing"). Within (b), two sentences meet:
- "a carried attribute about … a known thing T, is about T";
- "an attribute is currently about T when the proposal currently shown for it has T as its `about`".

They differ for a carried attribute whose carried record is about T while the proposal currently shown for it is
about another thing U. That happens in two states:

1. **Accepted on a reply.** The attribute was accepted in this session on a reply that puts it about U. The save
   writes it about U.
2. **Covered, not decided.** The attribute was reconsidered, has no decision, and is covered by a validated reply
   that puts it about U. The proposal shown is that reply's. The save, however, writes it as carried, about T
   (CV-O2's Reconsidering text: "The acceptance by {name} from the previous SDD is what will be saved unless you
   decide again"; W-PRO8-Δ18: `ot:Organization`, "reconsidered with no decision, is carried" while two validated
   replies cover it).

**Options.**
- **A. The carried record.** Reach every carried attribute that the previous SDD holds about T, as the 2026-12-12
  sentence reads alone. Both states are reached. In state 1, this rejects an attribute that the person accepted
  about another thing. This is what the judge's V-O does today, and the page agrees 110 of 110 times.
- **B. The proposal shown.** Reach neither state. In state 2, if T goes with a rejected type, the save writes the
  attribute about T and is refused E-ACC-ABOUT. The hint under that refusal says that Reject thing decides those
  attributes, but here it does not.
- **C. What a save made now would write.** State 1 is not reached, because it is written about U. State 2 is
  reached, because it is written about T.

**Recommendation.** C. It reaches exactly the attributes that would otherwise refuse the save, so the hint holds. It
leaves an accepted decision alone, as Q-M7-2 does for types ("a type accepted on a reply stays governed by that
reply").

**Assumed meanwhile.** No scene presses Reject thing in either state. V-O should admit either outcome for an
attribute in state 1 or state 2, and judge the rest of the scope as written. The page need not change until this is
answered.

## Q-M8-7. A known survivor's block that is authoritative for one merge and points to another (SDD-operator CV-O2)

**The text.** As clarified for the judge's question 3, merge notes, **Clear decision**s and pointers are per merge.
Take a known survivor K of two merges made in two sections:
- In each section, K's block holds that section's merge note and **Clear decision**, plus the pointer to the other
  merge.
- The pointer clause also says that the pointing block "offers no act of its own" and shows no confirmation.
- The merge clause says that the authoritative block "alone holds … any confirmation of either thing".
- **Where an act on a thing is made** (iii) shows a confirmation where its **Confirm assessed** was made.

The text does not say which of these governs a block that is both authoritative and a pointer.

**Options.**
- **A. The block is a block of its section.** It offers what K's block offers in a section where K was merged in
  place (**Confirm assessed**, **Merge with…**, **Split…**, **Reject thing**). "Offers no act of its own" applies
  only to a block that is nothing but a pointer. A confirmation of K is on K's block in the section where the
  **Confirm assessed** was made, per (iii). Every other K block says (iii)'s pointer.
- **B. The pointer rule wins.** The block offers no act, and acts on K are made from the other section. The
  confirmation is on the block of the merge made first.

**Recommendation.** A. A known thing is one thing in every section (J-M7-3), so **Reject thing** reaches the same
items from either block. A **Merge with…** or **Split…** pressed there is made in that section, like any other act.

**Assumed meanwhile.** No scene draws K. V-O judges each merge's note and **Clear decision** per merge, which is
decided. For acts offered and for where the confirmation is shown, it admits either outcome.

## Q-M8-8. Whether Reject thing's (a) and (c) reach through a merge (SDD-operator CV-O2)

**The text.** (b) reaches the attributes about T "or about a thing merged into T (the survivor's membership)". (a)
and (c) apply "only when T is the type's effective referent". The review's §2 says that references and containments
are reconsidered "only when the targeted thing is the type's effective referent". When the type's effective referent
U is merged into T, there are two facts in tension:
- The type is shown under T's block, since U's block is removed.
- A thing merged away has no block, so no Reject thing at all reaches that type.

**Reachable.** For example, the type is accepted on A with referent A's t1, and B gives B's t1 as its referent. The
merge of A's t1 with B's t1 is pressed on B's t1, a pair of two referents (Q-M8-2). The case is also reached by
Q-M8-2's option B.

**Options.**
- **A. Through the membership.** (a) and (c) reach a type whose effective referent is T or a thing merged into T, as
  (b) does.
- **B. T itself only**, as the text reads literally.

**Recommendation.** A. The merged thing is one thing in the save. Under B, the type is shown on a block whose
**Reject thing** leaves it undecided.

**Assumed meanwhile.** No scene reaches this. V-O should admit either outcome for the type and its references and
containments there, and judge (b). The judge's V-O now admits only (c)'s clearing.

## Q-M8-9. Own times later than the act in V-S9's default-time set (SDD V-S9)

**The text.** As clarified for the judge's question 6, V-S9 requires that the draws be fixed by the seed. Distinct
seconds and own times before any run are one way to meet that. R-S43 places no order between an entry's own `at`
and the act's time. A generator that draws own times only before any run never draws an act in which an own time is
later than the act's own. In such an act, R-S43's *latest* and rule (3) would choose the own time.

**Options.**
- **A. Draw both sides.** The default-time set also draws, for some acts that fall back to the act's time, own `at`
  values later than any possible run (for example, in 2090–2099). Both orders are then drawn, and each is still fixed
  by the seed.
- **B. Leave it.** Own times before any run are enough.

**Recommendation.** A. It is a small change to the generator, and it covers the branch of R-S43's *latest* that is
not drawn now.

**Assumed meanwhile.** A generator that draws own times only before any run meets V-S9. The judge's harness, which
draws 2020–2025, needs no change until this is answered.

---

# Open questions from the judge's Task L, for the registrar (2026-12-15)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar and product owner. Branch `p8-m8spec4`, from `prop-008` at `135afc1`. The judge's
questions are in `review/proposals/prop-008/m8/judge.md`, L5. The text decides neither question, and CV-O2 now says
so where each applies.

| Question | Recommendation |
|---|---|
| Q-M8-10 | A: show the section, with a fixed text saying where its items are |
| Q-M8-11 | A: `Split from {id}` names the merge's survivor, and R-S39 says the same of a split's `thing` |

## Q-M8-10. The section of a reply every item of which is accepted on an earlier reply (SDD-operator CV-O2)

**The case.** A paste is checked against the current prompt and validates. It is a different reply, with another
CheckReport. Every item it covers is accepted in this session on an earlier reply, so each is shown with that reply
("an item accepted in this session with the reply it was accepted on"). No item is shown with the new reply, and no
act names its things. CI `620b72b`, V-O session 80: the reply covers only `ot:Ticket 0`, which is accepted on reply
`1efa52c3`. The page shows no section for it.

**The text.** Two passages meet, and neither decides:
- "The validated replies of the session are shown in the order they were checked, each in a section" shows the
  section.
- "An earlier reply's section is shown while an item is shown with it, or an act of the session names one of its
  things or was made in it" keeps a section only while something keeps it. It is written for "an earlier reply",
  though, and its text, `This reply's items are now shown under a later reply. …`, fits no latest reply.

Neither says what such a section would hold. Its things' blocks would hold no item.

**Options.**
- **A. Show the section, holding no blocks**, with a fixed text such as `Every item of this reply is accepted on an
  earlier reply and shown there. Clear decision on an item there to decide it on this reply.` A paste that the page
  reports as validated is then never without a trace. The section goes as any earlier reply's does once a later
  reply is checked and nothing keeps it.
- **B. No section.** The rule for an earlier reply applies to every reply: a section is shown only while an item is
  shown with it or an act keeps it. This is the page's behaviour. The validated status is then the only sign of the
  paste.
- **C. Show the section as Things first would**, with its things' blocks and no items. This adds blocks that hold
  nothing to decide.

**Recommendation.** A. It needs one template in RV-O1 and a locator, and it tells the person why a validated reply
shows nothing to decide.

**Admit meanwhile.** Either a section or none, for such a reply. The harness already does this (`lQ1`). No scene
draws the case.

## Q-M8-11. Which thing `Split from {id}` names once a later merge takes the thing split away (SDD-operator CV-O2; SDD R-S39)

**The case.** A split of the session is made on `t2`, and a later merge of the session takes `t2` into `t1`. The page
shows `Split from t1`, in CI `620b72b`, V-O sessions 172, 206 and 266.

**The text.**
- `{id}` is the thing split, as the dialog's title `Split {id}` names it.
- The thing merged away has no block.
- In a save, merges are applied before splits (SDD R-S39, *Split*).
- R-S39 says that a reference to a thing that an earlier merge took away names that merge's survivor, but it says so
  only for a merge's pair and for a `confirmations` entry's `thing` (*Merge*). It says nothing of a split's `thing`.
  There, "a thing reference that names no such thing is E-ACC-THING-ACT" could also be read to refuse it.

**Options.**
- **A. The merge's survivor (`Split from t1`).** This is the page's behaviour, and it matches the thing the attributes
  are moved from in a save. It follows Q-M8-2's recommendation for a chain's pointer, which names the thing that
  survives. R-S39 should then say outright that a split's `thing` naming a thing merged away names the thing that
  survives the merges, as it says for a confirmation, with a CLI witness.
- **B. The thing split (`Split from t2`).** The label keeps the person's act as made. It then names a thing that has
  no block.

**Recommendation.** A, together with the R-S39 sentence. Ask the builder what the CLI does today with a split whose
`thing` a merge of the same act took away, and what the page passes for it.

**Admit meanwhile.** Either `{id}` in `Split from {id}` after such a merge. The harness already does this
(`splitRelabelled`). No scene draws the case.

---

# An open question from the judge's Task M, for the registrar (2026-12-15)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar and product owner. Branch `p8-m8spec5`, from `prop-008` at `5d8a3db`. The judge's
question is M-Q1 (`review/proposals/prop-008/m8/judge.md`, M5), and the case is `m8/j-m8-2/README.md`.

## Q-M8-12. What an earlier section's block says of a known thing merged in a later section, and where a confirmation made there goes (SDD-operator CV-O2)

**The case (J-M8-2).**
1. With `minimal/sdd-thing-ice.jsonld` as the previous SDD, reply A names the known thing
   `th:at:Organization/Cost Center`.
2. **Confirm assessed** is made on its block in A's section, and Cost Center is accepted on A.
3. Reply B is checked.
4. In B's section, B's `t1` is merged with the known thing. B's `t1` is a referent, and so the survivor.

**What the text decides** (CV-O2, clarified 2026-12-15):
- A's section stays, for the item and the confirmation.
- It shows the known thing's block by its key, `Known from the previous SDD`, holding Cost Center.
- No block in A is marked as `t1` other than A's own `t1`. The page's second `t1` block is a defect.

**What it does not decide.**
- (i) **What the known block in A says of the merge.** CV-O2 gives a later reply's block for a known thing merged away
  the text `{thing} is merged into {id} of Reply {h} and will be saved with it.`, with `Go to the merge`, and no act
  of its own. It says this only for "a later reply".
- (ii) **Where the confirmation made in A is shown once the merge stands.** Two rules point different ways:
  - **Where an act on a thing is made** (iii), on the review's widened Q-M7-1: a **Confirm assessed** has its
    authoritative block in the section where it was made, and other sections link to it.
  - **Merge with…** (J-M6-6, option C): the merge's authoritative block "alone holds the merge note, its **Clear
    decision** and any confirmation of either thing".

  They differ only when the confirmation and the merge were made in different sections. Page `8bad6d02` puts the
  confirmation on B's `t1`.

**Options for (i).**
- **A. The later reply's rendering.** The block holds that section's items and says `{thing} is merged into {id} of
  Reply {h} and will be saved with it.` with `Go to the merge`. It offers no **Merge with…**, **Split…** or
  **Reject thing**. This is what the page does when there is no confirmation (J-M8-2's control).
- **B. A plain known block.** It says nothing of the merge and offers its acts as before. The person then sees no
  sign there that the thing will be saved with B's `t1`.

**Options for (ii).**
- **A1. The confirmation stays where it was made.** It stays on the known block in A, with its **Clear decision**. B's
  `t1` block says `The confirmation of {thing} is on its block in Reply {hA}.` with `Go to the confirmation`. Nothing
  moves when the merge is made or cleared. The confirmation keeps the anchor the review gave it.
- **A2. The confirmation moves to the merge's block.** It is shown on B's `t1`, the merge's authoritative block, and
  the known block in A says the confirmation pointer, naming B. This is the page's behaviour. It moves back when the
  merge is cleared.

**Recommendation.** A for (i), and A1 for (ii).
- A for (i) gives one rendering for a known thing merged away in every section other than the merge's.
- A1 follows the later and wider ruling (the review's §1, "Apply the same principle consistently to splits and
  confirmations made on known things"), and keeps an act's anchor fixed, as Q-M8-2's recommendation does for merges.
- J-M6-6's "any confirmation of either thing" would then read: any confirmation made in the section where the merge
  was made.
- What is saved is the same either way: a confirmation of the thing merged away names the survivor (SDD R-S39).

**Admit meanwhile.**
- Either rendering of the known block's merge text, and its acts, in an earlier section.
- Either placement of a confirmation made in that section.
- The decided parts are to be judged: one block by key, holding the section's items about it, and nothing else in
  that section marked with the survivor's id or as the survivor.
- No scene draws the case.

---

# An open question from the builder's J-M8-3 fix, for the registrar (2026-12-15)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar and product owner. Branch `p8-m8spec6`, from `prop-008` at `62deda9`. The builder
could not settle three points after fixing J-M8-2 and J-M8-3 (`m8/j-m8-3/README.md`); they are N-Q1 to N-Q3 in
`review/proposals/prop-008/m8/spec.md`. N-Q2 and N-Q3 are decided by the text. N-Q1 is this question.

| Question | Recommendation |
|---|---|
| Q-M8-13 | A: keep R-S39; the item says, while the merge or split stands, that it will be saved open |

## Q-M8-13. A carried item that a merge or split reopens (SDD-operator CV-O2, CV-O3; SDD R-S39)

**The case (J-M8-3).**
1. The previous SDD holds the known things `th:at:…capacity-gb-2` and `th:at:…version-8`, accepted by Dana Reviewer at
   the same second, and the item `at:…version-8`, accepted by her, `about` `th:at:…version-8`.
2. `at:…version-8` is reconsidered and not decided again. It reads `Reconsidering. The acceptance by Dana Reviewer
   from the previous SDD is what will be saved unless you decide again.`
3. `th:at:…version-8` is merged with `th:at:…capacity-gb-2`. With equal acceptance times, SDD R-S39 rule (3) keeps
   `th:at:…capacity-gb-2`, the earlier key.
4. The save writes `at:…version-8` in `open`. Without the merge, it writes the carried acceptance.

The same holds for a carried item that is not reconsidered (it reads `Accepted by {name}`), and for a carried item
that a split moves to its new thing (SDD W-CS6-Δ50).

**The text.** Three passages meet, and they disagree here:
- SDD R-S39, *Merge*: "A carried attribute about the other thing is not re-pointed, since a carried mapping is
  byte-identical (R-S17): it moves to `open`, for the person to decide again." *Split* says the same of a moved carried
  attribute. W-CS6-Δ48, W-CS6-Δ49 and W-CS6-Δ50 witness it, and the CLI does it.
- CV-O2, **Reconsider**: "A reconsidered item with no decision in this session is decided by its carried record". Its
  text says that record "is what will be saved unless you decide again".
- CV-O3, *The SDD records the decisions held*: "for each carried item not decided in this session, its carried record
  byte-identical", and in the same paragraph "each merge and split as SDD R-S39 applies it". A save whose SDD would
  differ is to be refused with `This save would not record your decisions as made, …`, and the registrar ruled on
  2026-12-14 that any valid workflow reaching that text is a page defect.

No passage says that a merge or a split reopens a carried item on the page. The page today saves the item open, as
R-S39 does, with no refusal, and the item keeps its Reconsidering or Accepted text.

**Options.**
- **A. Keep R-S39, and say it on the item.** While a merge or split of the session stands, its survivor is determined,
  and a carried item with no decision in this session is about the thing taken away (or is moved by the split), the
  item reads a fixed text instead of its carried text. For example:
  `Open after the merge: {thing} is merged into {survivor}, and a carried record is saved only as it was, so this item
  will be saved open. Accept or Reject it to decide it again.` For a split: `Open after the split: …`.
  - The item counts as open for **Build prompt**, as a carried item reached by **Reject thing** does.
  - CV-O3's sentence gains "unless a merge or split of the session moves it to `open` (SDD R-S39)".
  - It needs RV-O1 templates and one scene. The CLI and its witnesses are unchanged.
  - **Clear decision** on the merge or split restores the carried text.
- **B. Refuse the save.** A save in which a merge or split would move a carried item with no decision in this session
  to `open` saves nothing and names the item, for example `Nothing was saved. {key}: the merge of {a} and {b} takes
  away the thing this carried item is about, so it would be saved open. Accept or Reject it, or clear the merge.`
  - Nothing changes silently, but the page refuses what C-S6 accepts (W-CS6-Δ48 exits 0). CV-O3 says the page applies
    C-S6's refusals, so this is a page-only refusal, a new rule.
- **C. Re-point carried attributes in R-S39.** A carried attribute about the thing taken away is written about the
  survivor.
  - This is a CLI change against W-CS6-Δ48, W-CS6-Δ49 and W-CS6-Δ50, and needs its own witness.
  - The mapping is then no longer the carried record. Either it keeps Dana Reviewer's acceptance, which recorded
    `about` another thing, or it takes the merge's name and time, which records an acceptance that nobody made. Both
    go against "Attribution is never invented" (CV-O3, the ruling on Q-D3) and SDD R-S43.

**Recommendation.** A.
- R-S39's rule was ruled on 2026-12-12 ("M1's four rules accepted"), and its reason stands: a carried record is saved
  only as it was.
- A tells the person before the save what the save will write. The merge or split is a decision held, so CV-O3's
  "records exactly the decisions held" still holds.
- B blocks a valid act and adds a refusal that C-S6 does not have. C changes the CLI and records a decision that was not
  made.

**What follows for the merge note in J-M8-3.** Under A or B, in J-M8-3's order no mapping names
`th:at:…capacity-gb-2`, and the note reads the neutral text (CV-O2, N-Q3). Under C, `at:…version-8` would name it,
and the note would read `… will be saved as th:at:…capacity-gb-2.`

**Admit meanwhile.**
- A save that writes such an item open, as R-S39 does.
- The item's carried text (`Reconsidering. …` or `Accepted by {name}`) while the merge or split stands. No fixed text
  is in RV-O1 yet, so none can be judged.
- Not admitted: the save writing the carried record for an item that R-S39 moves to `open`. The page's save must equal
  C-S6's. The text `This save would not record your decisions as made, …` is not admitted either: it is still a page
  defect wherever a valid workflow reaches it.
- No scene draws the case. It is V-O `m8-m-b` session 243.
