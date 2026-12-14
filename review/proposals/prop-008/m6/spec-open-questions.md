# Open questions from the judge's Task D, for the registrar (2026-12-13)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar. Branch `p8-m6spec2`, from `prop-008` at `a657d9a`. Sources:

- the judge's notes, `m6/judge.md` D6.1, D6.4, D7 and D8;
- the spec at `a657d9a`, quoted below;
- my predecessor's question 6 (`m6/spec.md` §5) and the generator's question 1 (`m6/generator.md` §4).

I read no `src/`, `site/` or harness code.

These are questions only. I wrote no normative text for them. Each option gives the wording change it would need,
for the registrar to choose from. The regression witnesses for the five defects the judge found are already in the
specs: W-CS6-Δ94 to Δ97, W-PRO1-Δ24 to Δ26 and W-PRJ-Δ15 (`m6/spec.md` §8). None of them depends on an answer here.

| Question | Recommendation |
|---|---|
| Q-D1 | C: a rejected type takes its referent with it for reply attributes too (E-ACC-ABOUT); A if the CLI's behaviour should stay |
| Q-D2 | A: check a paste against the current prompts only |
| Q-D3 | A: do not offer an attributed act while **Your name** is empty |
| Q-T (R-S18's tie) | A: the report supplied first wins, stated and pinned |
| J-M6-6 (added from Task E) | C: a later reply shows the merged-away known thing by its key, with a note pointing to the survivor; the duplicate `t1` block is a defect under today's text |

---

## Q-D1. A confirmation naming the referent of a rejected type that an accepted attribute keeps (SDD R-S39, F3)

### The text

SDD R-S39, *a reference to a rejected type's referent*:

> A merge or split one of whose references names the referent thing of a type whose decision in this act is `reject`
> (`{"key": K}` with K that type's key, or `{"report": H, "id": "tN"}` naming the thing H's reply gives as that type's
> referent) is refused **E-ACC-THING-ACT** with `key` the type's key and `message` exactly `A merge or split names
> {key}, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type
> again.` The reference never restores the type, its mapping or its referent, and no merge or split of the act is
> applied. A `confirmations` entry naming such a thing is not refused and has no effect (R-S38), with or without a
> previous SDD.

SDD R-S39, *Construction*:

> For each type mapping accepted in this act, its referent thing is written keyed by the **type's key** […]. A thing
> named by an attribute accepted in this act is written likewise: a reply thing becomes a new record […]. Then merges
> are applied, then splits; then every thing that no mapping of the SDD names is dropped, and a referent thing is
> written only while its type's mapping is in `mappings`.

SDD R-S38:

> C-S6 MUST refuse to write such a thing [classed as information content] with this act's acceptance […] unless the
> decisions' `confirmations` name it […]: **E-ACC-UNCONFIRMED** with `key` the thing's key.

SDD R-S35 and W-CS6-Δ29, for a carried attribute:

> a type rejected while attributes about its referent stay carried is E-ACC-ABOUT

> the referent thing goes with its type, and the carried Name and Cost Center would be about a thing the SDD does not
> hold

SDD-operator RV-O1, the text under that refusal:

> `A rejected type takes the thing it is about with it. Decide the attributes about that thing as well: Reject thing
> does so in one act.`

SDD R-S36:

> A type mapping's `referentClass` MUST equal the referent's `class`

### What the judge observed

The judge reports this in D6.4 and D8 ("open, Q-D1"), in 11 acts across 9 cases of H-S1: V-S5/16, /35, /62, g3/69,
g3/79, g3/83, g3/93 and V-S9/64, /96.

Each act does the following:

- it rejects a type;
- it accepts an attribute about that type's referent, the reply thing t;
- t is classed as information content;
- its only confirmation names t as `{report, id}`.

Read one way, the text writes t as a thing that is not a referent, keyed `th:` + its first evidence key. This is the
judge's model and the CLI's reading of *Construction*. On that reading F3 says the confirmation has no effect, so the
act must be refused E-ACC-UNCONFIRMED. The CLI applies the confirmation and exits 0. F3's message, "this act does not
write it", is false here.

The text does not settle the question. *Construction* writes "a thing named by an attribute accepted in this act". The
same paragraph also says that "a referent thing is written only while its type's mapping is in `mappings`". W-CS6-Δ29
says, of carried attributes, that "the referent thing goes with its type".

The same gap reaches merges and splits. A merge naming t would be refused with the message "this act does not write
it", although the act writes t.

### Options

**A. The confirmation applies (today's CLI).**

F3 covers only a referent the act does not write. In R-S39, replace

> A merge or split one of whose references names the referent thing of a type whose decision in this act is `reject`
> (…) is refused

with

> A merge or split one of whose references names the referent thing of a type whose decision in this act is `reject`
> (…), when no attribute accepted in this act is about that thing, is refused

After "with or without a previous SDD.", add:

> When an attribute accepted in this act is about that thing, the act writes it as a thing that is no referent, keyed
> by *Keys* below and never by the type's key. A `{report, id}` reference to it is then an ordinary thing reference:
> a confirmation naming it takes effect (R-S38), and a merge or split may name it. `{"key": K}`, with K the type's
> key, still names no thing of the act.

The product does not change. A witness is needed for the judge's case: a type rejected, an attribute about its
information-content referent accepted, and that referent confirmed by `{report, id}`. It exits 0, with the
confirmation written. A merge control is needed too.

**B. The text as written: the confirmation has no effect.**

The CLI changes to refuse the act with E-ACC-UNCONFIRMED. In R-S39, the message becomes `A merge or split names {key},
the referent of a type this act rejects. Clear that act or decide the type again.` (dropping "this act does not
write it"). After "with or without a previous SDD.", add:

> This holds also when an attribute accepted in this act is about that thing and the act writes it. If that thing is
> classed as information content, no confirmation in this act covers it, and the act is refused E-ACC-UNCONFIRMED
> (R-S38).

This is a dead end. Such a thing can never be confirmed: `{"key": K}` is only for things of the previous SDD, and the
page names a reply thing by report and id. The person's only way out is to reject the attribute too or accept the
type. The page would show a Confirm assessed act that does nothing.

**C. A rejected type takes its referent with it, for reply attributes as for carried ones.**

In R-S39 *Construction*, after "a referent thing is written only while its type's mapping is in `mappings`.", add:

> The referent of a type whose decision in this act is `reject` (the reply thing that type names as its `referent`,
> or the known thing keyed by the type's key) is not written, whatever names it. An attribute accepted in this act
> about it is about a thing the SDD does not hold: E-ACC-ABOUT (R-S35), as for a carried attribute (W-CS6-Δ29).

F3's text then stays as it is, and is true: the act does not write the thing. The confirmation's "no effect" is
harmless, because E-ACC-ABOUT comes before E-ACC-UNCONFIRMED in R-S18's order. The CLI changes: these 11 acts become
E-ACC-ABOUT on the attribute. The judge's model changes the same way.

The page needs no new text. Rejecting a type alone while accepting attributes about its referent is refused with the
existing row and the hint `A rejected type takes the thing it is about with it. …`. The way on is **Reject thing**.

Witnesses needed:

- a type rejected and an attribute about its reply referent accepted, refused E-ACC-ABOUT;
- the same with the referent classed as information content and confirmed, also E-ACC-ABOUT;
- a known referent named by an attribute while its type is rejected.

### Recommendation

I recommend **C**, for three reasons:

1. **The class the person rejected.** R-S36 makes the type's `referentClass` equal its referent's `class`. A person
   who rejects the type because its referent's class is wrong would, under A, still save that thing with that class,
   through the attribute.
2. **The page already says it.** R-S35, W-CS6-Δ29 and the page's own text tell the person that "a rejected type takes
   the thing it is about with it". C makes that true for reply attributes as well as carried ones. A makes the page's
   text wrong in a case the page can reach.
3. **F3 becomes true.** F3's message and its "no effect" become true without rewording. The registrar's F3 direction
   was that a reference "must not restore the rejected type or its referent indirectly". An accepted attribute that
   keeps the referent alive is such a way.

C changes the CLI and the judge's model. If the registrar prefers no behaviour change, **A** is consistent and needs
only text and one witness. I do not recommend **B**: it leaves a supported review that can never be saved.

The generator should first check that no issued witness writes a rejected type's reply referent as a `th:` thing. I
found none in the text, but I did not open the fixtures.

---

## Q-D2. Which prompt a pasted reply is checked against (SDD-operator CV-O1, CV-O2)

### The text

SDD-operator CV-O1:

> build prompt(s); copy; accept a paste; show the check report as rows (S-O4)

SDD-operator CV-O2, *the same reply*:

> Two checked replies are the **same reply** when their CheckReports are byte-identical (the same sha256): the same
> skeleton, the same prompt (its `previous:` line and KNOWN THINGS included) and the same paste bytes, since C-S4 is a
> function of these three (SDD R-S41).

SDD-operator CV-O2, *Reconsider*:

> If prompts were built before a Reconsider act and they do not include a reconsidered key that no validated reply
> covers, the page says `The prompts no longer cover every open item. Build them again.`

SDD-operator CV-O2, *(rc.3 UX review)*:

> In 2. Prompt, press Build prompt: it makes a replacement prompt for the reconsidered items.

SDD-operator CV-O3:

> Every prompt the page builds names, on its `previous:` line, the previous SDD open when it was built (SDD R-S11),
> and every check report records it (`previousSddSha256`).

The spec says that a new **Build prompt** makes a *replacement*. It never says which prompt a paste is checked
against.

### What the judge observed

The page checks a paste against the latest prompt of the session that has the reply's `batch`, including a prompt
that a later **Build prompt** replaced (D6.2 item 1, D8). In the run of record, 62 replies were checked again after
their section went. Of those, 41 were validated against a replaced prompt.

The judge's harness now runs C-S4 on every prompt built in the session. It accepts a validated reply if the page shows
the report of one of those prompts. The judge inferred the page's choice from the black box; it did not read the page.

### Options

**A. The current prompts only.**

In CV-O1, after "accept a paste;", add:

> a paste is checked (SDD C-S4) against the current prompt of the reply's `batch`: the one the latest **Build prompt**
> made with that batch label, or the latest repair prompt built from it. A prompt that a later **Build prompt**
> replaced is never used. A paste whose `batch` no current prompt has is rejected with C-S4's E-CHK-BATCH row against
> the current prompt of batch 1.

**B. Any prompt of the session with the reply's batch label, the latest first (today's page).**

In CV-O1, add:

> a paste is checked against the latest prompt built in the session whose batch label is the reply's `batch`, whether
> or not a later **Build prompt** replaced it.

Also add to CV-O3:

> A report from a replaced prompt names the previous SDD open when that prompt was built, and the save is bound to it
> (E-ACC-MISMATCH if another is open).

**C. The prompt the reply answers.**

In CV-O1, add:

> a paste is checked against each prompt built in the session with the reply's batch label, newest first. The first
> against which it validates gives its report; if none does, the newest gives the rows.

### Recommendation

I recommend **A**:

- **"Replacement" means replaced.** The spec calls the new prompt a replacement. A reply to the old prompt answered
  other DATA and KNOWN lines, and C-S4 against the current prompt will validate it if it still fits and give rows if
  it does not.
- **"The same reply" stays exact.** The same paste checked after a rebuild is a different CheckReport. Under CV-O2's
  definition it is a different reply, so it inherits nothing, and the earlier reply's acts keep their section. CV-O2
  already provides for that.
- **No surprise refusal at save.** Under B, a reply validated against a replaced prompt can carry another
  `previous:` line than the session's. The save is then refused by the binding.

B keeps today's page, but a person cannot see which prompt a reply was checked against. C hides the replacement
altogether.

Whichever is chosen, a scene is needed: build, reconsider, build again, then paste a reply to the first prompt.

---

## Q-D3. A merge or split made while **Your name** is empty (SDD-operator CV-O2, CV-O3, V-O1; SDD R-S43)

### The text

SDD-operator CV-O2:

> Each Reconsider, Keep as carried and Clear decision act is recorded in the session with the name in **Your name**
> at the act (which may be empty) and its time.

> Each Confirm assessed, Merge, Split and Relation act is recorded in the session, as CV-O2's other acts are.

SDD-operator CV-O3:

> each merge and split as SDD R-S39 applies it, with the name and time of its act

> All of it is applied in the one act: each merge and split with the name and time of its act (SDD R-S43)

SDD-operator V-O1:

> each with its kind, its target […], its arguments […], the name in **Your name** and the time of the click […] A
> missing, extra, reordered, retargeted or misattributed act fails the property

SDD R-S43:

> A merge or a split bears its own `by` and `at`, else the act's (the decisions' `by` and the time of the act).

R-S43 also lists among its malformed attributions:

> `merges[{i}].by must be a non-empty string` … `splits[{i}].by must be a non-empty string`

SDD-operator PR-O1(c):

> The acceptor's name is typed by the person, never taken from an artifact

### What the judge observed

This is session 68 (D6.1, D7 reading 4). A split was made with **Your name** empty, and is exported `{"act": "split",
…, "by": ""}`. At the next save, made with the name "Bob", the SDD records both split things as accepted by Bob, at
the save's time. Bob made neither the split nor an Accept on them.

The builder's reading 4 is the same: a merge or split made with the name empty bears the act's `by` and the save time.

### What the text says, and what it leaves open

The spec allows an empty name for Reconsider, Keep as carried and Clear decision. None of these is attributed in the
SDD. For Merge and Split, CV-O2 says only "as CV-O2's other acts are". CV-O3 says each is saved "with the name and time
of its act". R-S43 refuses an empty `by`. So the text has no consistent outcome:

- an empty name cannot be saved;
- saving another name is a misattributed act under V-O1;
- the save time is not "the time of its act".

The same gap may reach Accept and Confirm assessed. The spec does not say whether they are offered with the name
empty. W-PRO1-Δ2 shows an empty name field only with no decision.

### Options

**A. Not offered while the name is empty.**

In CV-O2, after the sentence on Reconsider, Keep as carried and Clear decision, add:

> **Accept**, **Reject**, **Accept all N validated**, **Confirm assessed**, **Merge with…** and **Split…** are
> disabled while **Your name** is empty, each with the tooltip `Type your name in Your name first: the SDD records who
> made this decision.`

Add that text to RV-O1. Add a locator row to `harness/UI-CONTRACT.md` and a scene. No service change.

**B. Offered, but the save refuses an act without a name.**

In CV-O3, add:

> A save holding an Accept, Confirm assessed, Merge or Split act made with **Your name** empty saves nothing and says
> `Nothing was saved. {act} on {target} was made with no name; an SDD records who made each decision. Clear it and
> make it again with your name.`, with a link to the act's item, block or note.

Add the text to RV-O1. No service change.

**C. Save the empty name and the click time.**

In SDD R-S43, remove `merges[{i}].by must be a non-empty string` and `splits[{i}].by must be a non-empty string`, and
allow `by` `""`. Do the same in R-S38 for confirmations, and in R-S24's schema for `acceptance.by`. This changes the
SDD format (`sdd-v4`) and lets an SDD record an anonymous acceptance.

**D. Keep today's page: the save's name and time.**

In CV-O3, add:

> A merge or split made with **Your name** empty bears the name in **Your name** at the save and the save's time.

### Recommendation

I recommend **A**:

- **No invented attribution.** In point 2 the registrar said not to invent attribution. D does exactly that, and V-O1
  already counts it as a failure.
- **No format change.** C changes the SDD format and records no one.
- **The person is stopped earlier.** B lets the person make an act that the save will refuse. A stops it at the
  moment of the act.
- **Every attributed act.** A should cover every act whose name an SDD records: Accept, Confirm assessed, Merge and
  Split. Reject's `by` has no effect, but it is shown as `Rejected by {name}`. Covering one but not the others would
  leave the same gap.

The existing "(which may be empty)" stays for Reconsider, Keep as carried and Clear decision, which no SDD attributes.

---

## Q-T. The tie between two covering reports of the same round (SDD R-S18)

This is my predecessor's question 6 and the generator's question 1, restated so that it can be decided with the
others.

### The text

SDD R-S18:

> Each decided key MUST be covered by some supplied report (E-ACC-UNCOVERED); its mapping and provenance come from the
> covering report with the highest `round`.

SDD R-S43:

> An entry's `report` names the report its mapping and provenance come from, in place of R-S18's covering report with
> the highest `round`

The text says nothing about two covering reports with the same highest round. The product (the builder's
`orderReports`, "argument order on a tie") and the generator both take the first supplied with `--checked`.

The page always sends R-S43's `report` (CV-O3), so only the command line reaches the tie. No failure in Task D
depends on it (D6.1, D8).

### Options

**A. The first supplied (today's product and generator).**

In R-S18, after "the covering report with the highest `round`", add:

> ; of two or more with that round, the one supplied first (`--checked` order)

Add a witness: W-CS6-Δ82's inputs (`full/check-report-person-a.jsonld` and `-b`, both round 1, covering the same four
keys) with no `report` in the entries. The mappings take A's provenance, and with the two `--checked` swapped, B's.

**B. The last supplied.**

In R-S18, add the same clause with "the one supplied last". This parallels R-S43's "of equal times, the last". The
product and the generator change; the witness is as in A with the outcomes swapped.

**C. Refused as ambiguous.**

In R-S18, add:

> ; when two or more covering reports have that round, the decisions entry MUST name one with `report` (R-S43), else
> E-USAGE with the detail `decisions[{i}] is covered by more than one report of round {r}; name one with report`

This is a new refusal. The product and the generator change, and a witness is needed.

### Recommendation

I recommend **A**:

- **No change.** It is what the product and the generator already do. It changes no issued file, and it makes a
  silent behaviour explicit and pinned.
- **The order is the person's own choice.** At the command line, `--checked` order is chosen explicitly. R-S43's
  `report` already gives an exact way to choose otherwise.

B buys a parallel with R-S43's tie rule at the cost of a behaviour change. C is the safest against mistakes, but it
refuses inputs that work today.

---

## A note on R-S39's key for E-ACC-THING-ACT (raised by the reference generator, 2026-12-13)

R-S39 gives a merge pair's refusal "the earlier of its two keys" and a reference that names no thing "the reference's
`key`". W-CS6-Δ97 (b) is a pair one of whose references names no thing, and the witness uses the second clause. Should
R-S39 say outright that the more specific clause, a reference that names no thing, wins over the pair's?

---

## J-M6-6. How a later reply shows a known thing that a merge has put into an earlier reply's thing (SDD-operator CV-O2)

*Added 2026-12-13 on the judge's Task E (`m6/judge.md`, E5 and E6; V-O session 110). By the same delegate, Claude, an
agent, at the orchestrator's direction for the registrar. Worktree branch `p8-m6spec3`, from `prop-008` at
`25c0fc1`.* I read the judge's reproduction (`m6/judge/e-v-o-96c1b02e/diag/repro-110/`) only to understand the case.
No normative text is changed here.

### The text

SDD-operator CV-O2, *Things first*:

> Under a validated reply, a section headed `Things ({n})` precedes the items: one block per thing, in reply order,
> then the known things the reply names. A block shows the thing's id (or, for a known thing, its key and `Known from
> the previous SDD`) […]; then the type whose referent it is and the attributes about it

SDD-operator CV-O2, *Each validated reply in its own section*:

> Each item is shown exactly once, with one reply: an item accepted in this session with the reply it was accepted
> on; any other item a validated reply covers with the latest validated reply that covers it, the reply an act on it
> takes (above); a type or an attribute inside the block of the thing it is about in that reply (**Things first**).
> […] Thing ids repeat across replies (`t1`); a thing's block is told apart by its section and its report.

SDD-operator CV-O2, *the same reply, and another reply*:

> Any other CheckReport is a **different reply** and inherits nothing from an earlier one, whatever ids, labels or
> evidence they share: an act on an earlier reply's thing stays on that thing and names that reply's report (SDD
> R-S39).

SDD-operator CV-O2, *Merge with…*:

> The note and its **Clear decision**, which undoes the merge, are on the survivor's block. The block of the thing
> merged away is removed, its items shown under the survivor's block; it returns when the merge is cleared.

SDD-operator V-O1 names a thing as "a thing by report and id, or by key". A reply names a known thing only by its key
(SDD R-S41).

### What the judge observed

The judge replayed the session's 86 recorded interactions on page 96c1b02e, and on 8551a9e7 with the same result. In
short:

1. A known thing of the previous SDD, `th:at:Network 0/Email`, is named by reply `6cbf33d9` and gets **Confirm
   assessed**.
2. It is merged with that reply's `t1`. `t1` is the referent of `ot:Network 0`, so `t1` survives (SDD R-S39, rule
   (1)). The known block goes, and `t1`'s block shows the merge note and the confirmation, as the merge paragraph
   above says.
3. A different reply, `280cb684`, is checked. It maps `owner-2` `about` `th:at:Network 0/Email`. Its own `t1` is the
   referent of `ot:Network 0`.
4. Reply `280cb684`'s section then shows **two blocks, both headed and marked as that reply's `t1`**:
   - one holds `ot:Network 0` and `at:Network 0/Email`, unconfirmed;
   - the other holds `owner-2` and carries the step-1 confirmation.

No save or export was compared at that point (judge E7).

### What the text decides, and what it leaves open

Where `owner-2` goes is settled in part. It is shown with the later reply, the latest that covers it, "inside the
block of the thing it is about in that reply". That thing is the known thing, and a merge has taken it away.

The text gives two answers that do not fit together:

- the merge paragraph says the known thing's block "is removed, its items shown under the survivor's block";
- the survivor is a thing of another reply, whose block belongs to that reply's section.

The text does not say how a later reply's section shows a thing that a merge has put into an earlier reply's thing. A
later reply can name another reply's thing only through a known thing, because a reply names only its own ids and
known keys (SDD R-S36, R-S41). So the open case is exactly this: a known thing merged away into a thing of an earlier
reply.

**Is the duplicate block a defect under today's text, whichever option is chosen? Yes.** Two blocks in one section,
with one report, both marked `t1`, break three things:

- "a thing's block is told apart by its section and its report";
- "one block per thing";
- "inherits nothing": the second block presents an earlier reply's survivor, with a confirmation made on another
  thing, as the later reply's own `t1`.

None of the options below keeps that block. The open part is only what should be shown in its place.

### Options

Each option needs one scene. The scene would use files to be specified when an option is chosen, and issued by the
generator; none exists today:

- a prompt like `minimal/prompt-org-cc-known.txt`, but built with `--previous minimal/sdd-thing-ice.jsonld`, whose
  `th:at:Organization/Cost Center` is classed as information content;
- reply A, with `t1` the referent of `ot:Organization`, Name about `t1`, and Cost Center about the known thing;
- reply B, which is reply A with `t1`'s label changed, so that it is a different reply.

The steps common to every option are:

1. Open `minimal/sdd-thing-ice.jsonld` as the previous SDD, then `minimal-organization-v2.json`.
2. **Reconsider** `ot:Organization`, then **Build prompt**.
3. Paste A.
4. **Confirm assessed** on the known block `th:at:Organization/Cost Center`.
5. **Merge with…** on A's `t1`, choosing the known thing. `t1` survives, as a referent (SDD R-S39 rule (1)).
6. Paste B.

**A. The item goes to the survivor's block, in the survivor's section.**

In CV-O2, after "it returns when the merge is cleared.", add:

> When a later reply's item is about a known thing that a merge of the session took away, it is shown under the
> survivor's block, in the survivor's section, as an item shown with the later reply: it shows that reply's proposal,
> and **Accept** takes that reply. The later reply's section has no block for that thing.

Also amend "A section holds that reply's `Things ({n})` …" to allow items of a later reply inside an earlier
section.

Scene: after step 6, Cost Center is in A's section, inside `t1`'s block, beside the merge note and the confirmation.
B's section has one thing block, its own `t1`, with no confirmation. **Accept** Cost Center, then **Export review
details**: the act names B's report.

**B. A reference block for the survivor in the later section.**

In CV-O2, after "it returns when the merge is cleared.", add:

> When a later reply's item is about a known thing that a merge of the session took away, the later reply's
> `Things ({n})` shows, after its own blocks and the known things it names, one block for the survivor, headed `{id}
> of Reply {h}` (`{id}` the survivor's id, `{h}` the first 8 hexadecimal digits of its report). It says `{thing} is
> merged into this thing; the merge and its Clear decision are on its block in Reply {h}.` and has the link `Go to
> the merge`. It holds the later reply's items about the thing merged away, and offers no act of its own (no Confirm
> assessed, Merge, Split or Reject thing, and no confirmation text). The survivor's own block keeps the merge note and
> any confirmation.

Add both texts to RV-O1. Add a locator: the block carries the survivor's `data-report` and `data-thing`, inside the
later reply's section.

Scene: after step 6, B's section holds B's `t1` (unconfirmed) and a block headed `t1 of Reply {hA}` holding Cost
Center, with that text and no confirmation. A's `t1` keeps the note and the confirmation. **Go to the merge** focuses
A's merge note.

**C. The known thing as the later reply names it, with a note that points to the survivor.**

In CV-O2, replace "The block of the thing merged away is removed, its items shown under the survivor's block; it
returns when the merge is cleared." with:

> In the sections that hold the survivor, the block of the thing merged away is removed, its items shown under the
> survivor's block; it returns when the merge is cleared. A later reply that names a known thing merged away shows
> it, as **Things first** shows any known thing it names: by its key, with `Known from the previous SDD`, holding that
> reply's items about it. The block also says `{thing} is merged into {id} of Reply {h} and will be saved with it.`,
> with the link `Go to the merge`. It offers no act of its own; the merge note, its **Clear decision** and any
> confirmation stay on the survivor's block.

Add the text to RV-O1, and a locator row (a known block with `data-merged-into`).

Scene: after step 6, B's `Things ({n})` holds B's `t1` block (`ot:Organization`, Name; no confirmation) and the
known block `th:at:Organization/Cost Center` (`Known from the previous SDD`, holding Cost Center, with the text
`th:at:Organization/Cost Center is merged into t1 of Reply {hA} and will be saved with it.` and no Confirm assessed
control). No block of B's section is marked as B's `t1` other than the first. **Go to the merge** focuses A's merge
note. **Accept** Cost Center, then **Export review details**: the act names B's report. **Save SDD**: Cost Center is
`about` `ot:Organization` (the survivor), whose `confirmation` is the step-4 act's name and time (SDD R-S38: an entry
naming a thing merged away names the survivor).

### Recommendation

I recommend **C**, for four reasons:

1. **The block is the thing the reply names.** The later reply names the known thing by key. A known thing is one
   thing in every reply (V-O1: "a thing by report and id, or by key"). **Things first** already shows "the known
   things the reply names" in the reply's own section. So the block shown is exactly the thing the reply's item is
   about, and no thing of another reply is put into this section.
2. **No other rule is bent.** "Each item shown exactly once, with one reply" holds. So does "a section holds that
   reply's things", and so does "the reply an act on it takes".
3. **Nothing is inherited.** The block carries no act. The merge note, its **Clear decision** and the confirmation
   stay on the survivor's block in the earlier reply's section.
4. **The change is narrow.** Only "the block of the thing merged away is removed" is narrowed, to the sections that
   hold the survivor.

A puts a later reply's item inside an earlier reply's section, against "each item … with one reply". B shows another
reply's thing inside this section, which makes two blocks for one thing. I do not recommend either.

Under today's text the duplicate `t1` block is a page defect whichever option is chosen, and the builder can remove it
now. What replaces it waits for the ruling.

One case is left out of all three options: the merge's survivor is the known thing itself, because an earlier reply's
new thing was merged into it (SDD R-S39 rule (2)). The known thing then has a block in each reply that names it, and
the text does not say which block carries the merge note. That case was not observed, and I raise it only so that
the ruling can cover it.
