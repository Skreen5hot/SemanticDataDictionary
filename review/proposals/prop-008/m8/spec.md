# prop-008 M8: the spec delegate's record (2026-12-14)

Written by Claude, an agent, the SDD spec author's delegate, at the direction of the orchestrator (Claude, an agent),
who acts for Aaron Damiano, registrar and product owner. Worktree `C:/Users/aaron/sdd-wt/m8spec`, branch `p8-m8spec`,
from `prop-008` at `a4aa4d4`. Not pushed or merged.

The work is the registrar's review of `c9204a6` (`review/proposals/prop-008/m7/registrar-review-c9204a6.md`): its
rulings on Q-M7-1 (option A, widened), Q-M7-2 (option A, with the effective referent), Q-M7-3 (option B), J-M7-3, and
its §5 (the loose scene texts, the key of two unresolved references, V-S9's seed, the UI contract).

## 1. What I read

- The registrar's review of `c9204a6`, in full, and `review/proposals/prop-008/m7/spec-open-questions.md` (Q-M7-1 to
  Q-M7-3, for their options and form), and `review/proposals/prop-008/m7/spec.md`, for this record's form.
- `spec/sdd-operator.md`: CV-O2 (Things first, Reject thing's scope, the section rules, Merge with…, Split…,
  Relation), CV-O3, RV-O1, V-O1, §13's scenes named in this record and those of W-PRO8, W-PRO1-Δ8 to Δ27, W-PRO7 and
  W-PRJ, the Status line and §15.
- `spec/sdd-service.md`: R-S39 (references, survivor rules, *Construction*, the 2026-12-14 key clause), R-S43, F3, V-S9,
  H-S1, the W-CS6-Δ97 to Δ104 witnesses, §11's pending-issue paragraphs, the Status line.
- `harness/UI-CONTRACT.md`, the whole file.
- Fixtures, read and not changed, to write the scenes and the new files from issued bytes: `minimal/sdd-things.jsonld`,
  `minimal/sdd-thing-ice.jsonld`, `minimal/proposal-org-cc-known.txt`, `minimal/proposal-two-known.txt`,
  `minimal/proposal-things.txt`, `minimal/proposal-org-new-cc-ice-a.txt` and `-b.txt`, `minimal/prompt-org-cc-known.txt`,
  `minimal/prompt-org-cc-ice.txt`, `full/sdd.jsonld` (`ot:Person`'s thing and mapping, Manager's relation),
  `full/proposal-person-a.txt` and `-b.txt`.

I did not read `src/`, `site/`, `aids/`, `tools/lib/`, `tools/oracle/`, any part of `harness/` other than
`UI-CONTRACT.md`, `m7/judge*`, `m7/builder-fix.md`, `m7/ci-*` or `m7/j-m7-*`. `m7/ci-704f416` V-S9 `g3/17` is cited in
V-S9 as data only; I did not open it. I created and edited no fixture.

## 2. Changes, with before and after

Every changed or added passage carries a dated note naming the review and me. Quotations are shortened with "…".

### 2.1 Q-M7-1, option A, widened (CV-O2)

- **Section rule.** Before: "An earlier reply's section is shown while an item is shown with it or an act of the session
  names one of its things." After: "… while an item is shown with it, or an act of the session names one of its things
  or was made in it", and the section goes when the last such act is cleared "unless an item shown with it, or another
  act, still keeps it".
- **New bullet, *Where an act on a thing is made*.** A merge, split or **Confirm assessed** is made in the section of the
  block where it was pressed; that section stays while the act stands, also when the act names known things by key; its
  authoritative block holds the note and **Clear decision**. Other sections link to it: (i) merges, as before; (ii) a
  split of a known thing: a `Split from {thing}` block in another section only when it holds moved attributes, reading
  `The split of {thing} is on its block in Reply {h}.` with `Go to the split`, no **Clear decision** and no acts; no empty
  duplicate; the authoritative block stays even when empty; (iii) a confirmation of a known thing: other sections show no
  confirmation, no ICE note and no **Confirm assessed**, and read `The confirmation of {thing} is on its block in Reply
  {h}.` with `Go to the confirmation`.
- **Merge with…, the removal clause.** Added: it governs every section that shows a block for the survivor, also when that
  section's reply names the known thing merged away; the following clause (pointer to a survivor elsewhere) applies only
  in a section that shows no block for the survivor.
- **Rule (2) parenthetical dropped.** Before: "When the survivor is a known thing (SDD R-S39 rule (2): a reply's new thing
  merged into it) …". After: "(… by any of SDD R-S39's rules, a merge of two known things included …)". `{id}` is now
  "its id, or for a known thing its key".
- **RV-O1.** Four templates added: the neutral merge note, the split and confirmation pointers, and the two link texts.
- **V-O1.** The exception for acts kept with a section is widened to acts made in it; W-PRO8-Δ18 to Δ23 are pinned.

### 2.2 Q-M7-2, option A, with the effective referent (CV-O2, Reject thing's scope)

- (a) Before: "the type whose referent T is". After: adds "(*restated 2026-12-14:* the type whose **effective referent**,
  below, T is)". (c) Before: "when T is a type's referent". After: "when T is a type's effective referent".
- The carried-attribute sentence is restated: a carried attribute about a type's referent (the known thing keyed by the
  type's key) is about T when T is that known thing or that type's effective referent.
- New paragraph: **the proposal shown** for an item (accepted → the reply accepted on; carried and decided by its carried
  record → the previous SDD; else the latest validated covering reply, a rejected item included) and a type's
  **effective referent** (the referent of that proposal). A thing that another reply gives as the type's referent is
  not that type's referent for Reject thing; it reaches only (b).
- **SDD R-S39 / Q-D1, E-ACC-ABOUT.** The review asked whether this keeps the save's referent rule. It does at the CLI:
  R-S39 *Construction* is unchanged. I read it, with F3, as: every supplied reply's referent of a rejected type is not
  written. I recorded that reading in SDD §11, with no rule change. The page can now reach a state where that reading
  takes a thing that the page no longer shows as the type's referent, and refuses with E-ACC-ABOUT. **Reject thing** on
  that thing still recovers, through (b). That is Q-M8-3. No scene saves in that state.

### 2.3 J-M7-3, Reject thing's scope across sections

New paragraph, **Scope across sections**: the scope is computed from the current assignments of every item, whatever
section shows it, never from the pressed block's items or the first block naming T. A known key is one thing in every
section. A reply-local id is scoped to its report. Things first's sentence now points to the scope.

### 2.4 Q-M7-3, option B, the merge note (CV-O2, Merge with…)

- Before: the note always read `{a} and {b} will be saved as {survivor}.` After: that text only once the survivor is
  **determined**. Determined means that both references resolve as R-S39 would at a save made now, and the two are not
  the referents of two types. Until then the note reads `{a} and {b} are to be merged; the key they will be saved as is
  not yet determined.`
- **The block that shows the merge** while undetermined is the one R-S39's rules keep when applied to the replies as
  proposed. This is the block that the issued scenes name. Where the merge is shown once a determined survivor differs
  is left to Q-M8-2, and no scene judges it.
- **The Relation chooser follows the same rule.** It has no key text, but whether it is present depends on the
  survivor, by the same determined/undetermined split. When a decision removes the chooser, the choice it held is
  cleared with `The relation for {key} was cleared: it no longer fits.` and no act. The **Relation** bullet says so.
  W-PRO8-Δ23 covers it.

### 2.5 R-S39, two unresolved `{key}` references (SDD)

Before (the 2026-12-14 ruling): "keyed by that reference" for an unresolved reference. That clause did not say which
key, when both references are unresolved `{key}` references. After: within (1), such a pair "is keyed by the earlier of
their two keys in key order (JavaScript string order, by UTF-16 code units, the order this rule uses throughout),
whichever comes first in the pair". The case of a `{key}` paired with a `{report, id}`
is Q-M8-1. Witness W-CS6-Δ105 covers both orders, with two pairs.

### 2.6 The loose scene texts (§5): absent, present and disabled, present and enabled

Restated, each with the note "*(Restated 2026-12-14 on the registrar's review of `c9204a6`, §5 (the loose scene texts);
by Claude, …: …)*":

| Scene | What changed |
|---|---|
| W-PRO1-Δ8 | The bulk control is present and disabled while **Your name** is empty. |
| W-PRO1-Δ9 | Each control is named as absent, present and disabled, or present and enabled. Until then Name "shows" controls. |
| W-PRO1-Δ12 | (a) starts from W-JO1 steps 1–4, since steps 1–3 paste no reply. (c) names each control as present or absent. |
| W-PRO1-Δ27 | Cost Center's controls are stated by their state. |
| W-PRO7-N | The decide controls are enabled only once a name is typed (W-JO1 step 5). Until then "every control of steps 2–6 is enabled". |
| W-PRO7-Δ2 | The button's state is stated. |
| W-PRO8-N | The chooser is present and enabled with its stated text. |
| W-PRO8-Δ1 | Controls stated by state. |
| W-PRO8-Δ3 | t9's **Confirm assessed** is stated by state. |
| W-PRO8-Δ4 | Each chooser is present and enabled, or absent. |
| W-PRJ-Δ4 | **Save SDD** is present. The scene does not judge whether it is enabled. |
| W-PRJ-Δ8, Δ11, Δ13 | Each control is stated by state. |

Scenes restated for the merge note (Q-M7-3, option B). Their outcomes change: see §4.

- W-PRO8-Δ14 and W-PRO1-Δ22 make no **Accept** before the merge is judged. The note reads the neutral text throughout.
- W-PRO1-Δ21 (b) reads the neutral text until the three Accepts determine the survivor.
- W-PRO8-Δ16 reads the neutral text until Cost Center's Accept names the known thing again. Then it reads `… will be
  saved as ot:Organization.`
- W-PRO8-Δ17 reads the neutral text throughout.

### 2.7 V-S9 and H-S1 (SDD)

V-S9 now says:

- **Reproducible from the seed alone.** Every drawn entry, merge and split carries its own `by` and `at` (R-S43), drawn
  from the seed. No draw depends on a value that a command wrote. SDD needs no option to set the act's time.
- **Default times.** A separate, named set, *V-S9 default time*, holds at least one sequence in ten and at least 10. It
  judges `acceptance.at` taken from the act by its form and by the command's run window. Rule (3) is judged on the SDD
  as written. A run reports the two sets apart.
- **Regressions.** The saved inputs of `review/proposals/prop-008/m7/ci-704f416`, V-S9 `g3/17`, are replayed on every
  run.

H-S1 says that its sequences come from the seed alone.

### 2.8 UI contract

Added a section to `harness/UI-CONTRACT.md`, "The registrar's review of `c9204a6`", with rows for:

- the merge note by the survivor's state (found by `data-testid="merge-note"` alone where Q-M8-2 is open);
- a section kept for an act made in it;
- a known survivor shown in another reply;
- a split shown in another reply: `data-split-elsewhere`, `split-elsewhere-note`, `go-to-split`;
- a confirmation in another reply: `confirmed-elsewhere-note`, `go-to-confirmation`;
- **Reject thing** on a block;
- the Relation chooser after a merge.

### 2.9 Status and §15

Both specs' Status lines carry a 2026-12-14 revision note. SDD-operator §15 has a new paragraph, "**The registrar's
review of c9204a6**". SDD §11 has "**Prop-008 review of c9204a6**", items 1–3, and the pending-issue paragraph for the
ten new files.

## 3. New scenes and witnesses

| Id | What it judges |
|---|---|
| W-PRO8-Δ18 | A merge of two known things in reply B (survivor `ot:Organization`, rule (1)), and reply C covering every item. B is kept. C's `ot:Organization` block holds Cost Center, with no `th:at:Organization/Cost Center` block, under the removal clause. The pointer is used where C shows no survivor block. The note becomes determined on Accept of Cost Center. Export and save. The session-60 case. |
| W-PRO8-Δ19 | A split of known `th:at:Organization/Cost Center` in A; then B. (a) B's `Split from` block gets the pointer and `Go to the split`. A's authoritative block stays, empty. (b) With the moved attribute in A only, B shows no empty duplicate. |
| W-PRO8-Δ20 | **Confirm assessed** on known Cost Center in A of `org-new-cc-ice`. B's known block gets the confirmation pointer and no control. The save equals `minimal/sdd-org-cc-ice-confirmed.jsonld` except `at`. (b) Clear decision on the confirmation, then save, gives E-ACC-UNCONFIRMED. |
| W-PRO8-Δ21 | The effective referent. (a) **Reject thing** on A's t1, after K gives known `ot:Person`, changes nothing. On K's known block it gives W-PRO1-Δ12's outcomes. (b) Control: the type accepted on A, so A's t1 is the effective referent. (c) Control: a carried type kept. |
| W-PRO8-Δ22 | The registrar's reproduction: **Reject thing** on B's known block rejects Name (in A) and Cost Center (in B). (b) The same on A's block. (c) Reply-local ids: the same id in two reports are two things. |
| W-PRO8-Δ23 | The note's transitions (1) to (6): neutral; rule (4) gives Cost Center; Accept `ot:Organization` gives `ot:Organization` and clears the chosen relation `bfo:BFO_0000178` with no act; the Clear decisions; the save equals `minimal/sdd-merged-new.jsonld` except `at`. |
| W-CS6-Δ105 | Two unresolved `{key}` references. (a)/(b) Name and Location, each order, → `th:at:Organization/Location`. (c)/(d) Name and Cost Center, each order, → `th:at:Organization/Cost Center`. Writes nothing. |
| W-CS6-Δ106 | The CLI act of W-PRO8-Δ20 → `minimal/sdd-org-cc-ice-confirmed.jsonld`, with times 10:00, 10:02, 10:03. (b) Without the confirmation → E-ACC-UNCONFIRMED. |

## 4. Files for the generator, and issued witnesses whose outcomes change

**New files (10), pending issue.** The exact text is SDD §11's paragraph "*Added 2026-12-14 on the registrar's review of
`c9204a6` (10 files, pending issue …)*". In short:

- `minimal/proposal-org-cc-known-c.txt`: `minimal/proposal-org-cc-known.txt` with Cost Center's `rationale` replaced by
  `The finance department assigns each cost center its code.`
- `minimal/check-report-org-cc-known-c.jsonld`: C-S4 on `minimal/skeleton-v2.jsonld`, `minimal/prompt-org-cc-known.txt`
  and that paste.
- `minimal/prompt-org-name-cc-known.txt`: C-S3 on `minimal/skeleton-v2.jsonld` and `minimal/inventory-v2.jsonld` with
  `--keys ["at:Organization/Cost Center", "at:Organization/Name", "ot:Organization"]` and
  `--previous minimal/sdd-things.jsonld`.
- `minimal/proposal-org-name-cc-known-a.txt`: `minimal/proposal-two-known.txt` with three changes:
  - `skeletonSha256` becomes that of `minimal/skeleton-v2.jsonld`;
  - Name's `about` becomes `th:at:Organization/Cost Center`;
  - Name's `rationale` becomes `The label names the cost center the organization is charged to.`
- `minimal/proposal-org-name-cc-known-b.txt`: A with Cost Center's `rationale` as in C.
- `minimal/check-report-org-name-cc-known-a.jsonld` and `-b.jsonld`.
- `minimal/sdd-org-cc-ice-confirmed.jsonld`: C-S6 as W-CS6-Δ106 states.
- `full/proposal-person-known.txt`: `full/proposal-person-b.txt` with these changes:
  - `"things": [],`;
  - `ot:Person`'s `referent` becomes `ot:Person`, its `referentClass` `cco:ont00001262`, and its `rationale`
    `Reply k: each record is about the known person.`;
  - Manager's `relation` becomes `cco:ont00001798`, and its `rationale` `Reply k: a person is supervised by their
    manager.`
- `full/check-report-person-known.jsonld`: C-S4 on `full/skeleton.jsonld`, `full/prompt-person.txt` and that paste.

Every report is expected `validated`, with `errors` `[]`. No issued file changes bytes.

**Issued witnesses whose outcomes change.**

- SDD-operator W-PRO8-Δ14, W-PRO8-Δ16, W-PRO8-Δ17, W-PRO1-Δ21 (b) and W-PRO1-Δ22: the merge note's text, as in §2.6.
- The §5 scenes in §2.6 now state each control's state. Where the old wording said "shows" or "is enabled", an outcome
  that was loose is now exact. W-PRO1-Δ12 (a) now pastes a reply.
- No SDD (CLI) witness changes outcome. W-CS6-Δ105 is new. If the CLI already names the earlier key, nothing changes.
  If it names the first reference, it is wrong for W-CS6-Δ105 (a) and (c), the orders where the later key comes first.

## 5. Tool results

After `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`:

- `node tools/citations.mjs`: `ok: 285 cross-document citations, recorded identically in both tables; 6 mirrored seam
  rows identical` (was 267).
- `node tools/registry-check.mjs`: `ok: 547 registry rows recompute (current and superseded), the term-list hash
  matches, all 545 governed files are listed, every cited prefix resolves, every "Cited by" cell matches the rule`.
- `node tools/witness-check.mjs`: `ok: 251 witness files, 5361 embedded digests; …; 29 prompts obey R-S11`, with the
  same 7 rerun-plan notes as before.

One fault, found and fixed: I first cited the page builds `bc4dc306` and `b7a1c04f` with eight hex digits. The
registry check took them for hash prefixes and failed. They are now cited as `bc4dc30` and `b7a1c04`, as the spec
cites `c9204a6`.

## 6. Open questions

Written as "Open questions from M8" in `review/proposals/prop-008/m7/spec-open-questions.md`. No answer is assumed in
the normative text, except Q-M8-5, where W-PRO8-Δ18 uses the existing template.

- **Q-M8-1.** The key of an unresolved `{key}` paired with an unresolved `{report, id}`. Recommendation A: the
  `{key}`'s key.
- **Q-M8-2.** Which block shows the merge once a determined survivor is not the thing it was shown on, and for two
  referents. Recommendation A: it stays where it was first shown.
- **Q-M8-3.** R-S39 *Construction*: a rejected type takes every supplied reply's referent, not the page's effective
  referent. Recommendation A: keep it, state it outright, add a witness.
- **Q-M8-4.** A type's current `referentClass` and its effective referent differ for one state. Recommendation A:
  align them.
- **Q-M8-5.** The wording of the pointer when the thing merged away is a known key. Recommendation A: keep it this
  round.

**Asked in the brief:**

- Does the Relation chooser follow the merge note? Yes. Its presence follows the same determined/undetermined rule, and
  a choice it loses is cleared with no act.
- Does Q-M7-2 keep R-S39/Q-D1's E-ACC-ABOUT? Yes at the CLI, with no rule change. The page case is Q-M8-3.

## Addendum: the judge's Task J questions (2026-12-14)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar. Worktree `C:/Users/aaron/sdd-wt/m8spec2`, branch `p8-m8spec2`, from `prop-008` at
`86fc9d6`. Not pushed or merged.

**Read.** Of the judge's record, only `review/proposals/prop-008/m8/judge.md`, *Questions on the text*. Also
`m7/registrar-review-c9204a6.md`, CV-O2 of `spec/sdd-operator.md` (Reject thing, the sections, **Where an act on a
thing is made**, **Merge with…**), W-PRO8-Δ22, W-PRO8-Δ18 and W-PRO1-Δ27, and R-S43 and V-S9 of
`spec/sdd-service.md`. I did not read `m8/builder.md`, any other part of the judge's record, `src/`, `site/`,
`aids/`, `tools/lib/`, `tools/oracle/` or `harness/`. I created no fixture.

Each change below carries a dated note naming the judge's question and me.

### 1. Carried items held about T (CV-O2, Reject thing)

**Answer: partly a clarification, partly open.**

**Decided.** The scope "reaches exactly" (a), (b) and (c). It is later than the *Revised 2026-12-12* sentence on
carried items ("each carried item the previous SDD holds about the thing"), and (b)'s sentence on carried attributes
restates that set. So the scope governs, and the earlier sentence says how a carried item within it is decided. I
added this clarification after *Scope across sections*.

**Open, Q-M8-6.** Which carried attributes (b) reaches when the proposal shown puts one about another thing U than its
carried record does. There are two states:
1. Accepted in this session on a reply that puts it about U.
2. Reconsidered, undecided, and covered by a reply that puts it about U. The save still writes it as carried, about T.

I recommend option C: reach what a save made now would write about T, which is state 2 and not state 1. The judge's
V-O (both rules together) is option A.

### 2. V-O session 48: an attribute moved by a split (CV-O2)

**Answer: decided, a clarification.** (b) governs. After a split of T, the moved attributes are not in T's scope:
**Reject thing** on the split's block reaches them "instead". The clarification is in the same note as question 1.

### 3. A known survivor of merges made in two sections (CV-O2, Merge with…)

**Answer: partly a clarification, partly open.**

**Decided.** The rules are per merge. The general bullet says "no note, no **Clear decision** and no confirmation of
that act". The pointer clause says "no **Clear decision** for the merge". The review's §1 says "Its authoritative note,
undo and confirmation must remain there; other appearances link to it". So K's block in each section holds the
note and **Clear decision** of the merge made there, plus the pointer to the other merge. I added this after the
known-survivor pointer clause.

**Open, Q-M8-7.** Whether such a block offers acts, and where a confirmation of K is shown. I recommend option A: an
ordinary block of its section, with the confirmation where its **Confirm assessed** was made.

### 4. W-PRO8-Δ22 (c), its last step

**Answer: the step is dropped.** After **Reject thing** on A's t1, Name is rejected, so it is shown with B. A's section
then goes, and A's t2 has no block. Reordering would not help: before that step, it is not settled whether A's
section shows a block for A's t2, which has no item shown with A.

The scene now ends with the export, whose last act is the Reject of Name. The phrase "no act for the last Reject
thing" is removed. Reply-local scoping is still judged by the steps on B's t1, B's t2 and A's t1.

### 5. Reject thing's (a) and (c) through a merge

**Answer: open, Q-M8-8.** The text gives the membership only to (b). Read literally, (a) and (c) need T itself, and
the review's §2 says "only when the targeted thing is the type's effective referent". Yet the type is shown under T's
block, and a thing merged away has no block. I recommend option A: through the membership. The case is reached by a
pair of two referents (Q-M8-2). Meanwhile no scene reaches it.

### 6. V-S9 default time (SDD V-S9)

**Answer: decided, a clarification, plus Q-M8-9.**

"A function of the seed alone" bounds what the draws depend on, not the method. A draw may use a value a command wrote
only when the seed fixes it, given that the acts run in order. In the default-time set, a value that compares a time
taken from an act (R-S43's *latest*, rule (3), and what follows from them) is fixed only when the generator fixes
that order.
- **Distinct seconds?** Not required. Distinct seconds plus own times before any run is one way to fix the order. A
  generator whose draws use no such value needs neither.
- **Must own times precede any run?** No. R-S43 sets no order between an own `at` and the act's time.

**Open, Q-M8-9.** Whether the default-time set should also draw own times later than any run, to cover that side of
*latest*. I recommend option A. Meanwhile the judge's method (a new second per act, own times in 2020–2025) meets
V-S9.

### What the page and the judge's harness must change

**The page:**
- Question 2: **Reject thing** on T must not reach an attribute that a split of T moved to its new thing, even when
  the previous SDD held it about T. If the page reaches it today, that is a fault.
- Question 3: a known survivor of merges made in two sections must show, in each section, that section's merge note
  and **Clear decision**, plus the pointer to the other. Nothing else changes until Q-M8-6 to Q-M8-8 are answered.

**The judge's harness:**
- W-PRO8-Δ22 (c): drop the step on A's t2 and the expected "no act for the last Reject thing".
- V-O: apply (b)'s exclusion of attributes moved by a split (question 2).
- V-O: judge merge notes and **Clear decision**s per merge (question 3).
- V-O: admit either outcome in the open states:
  - Q-M8-6's states 1 and 2 (its current union is option A);
  - the acts and the confirmation of Q-M8-7's block;
  - (a) and (c) through a merge (Q-M8-8).
- V-S9: no change.

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`. Neither changed any file.

| Check | Result |
|---|---|
| `citations.mjs` | `ok: 285 cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical` |
| `registry-check.mjs` | `ok: 557 registry rows recompute (current and superseded), …, all 555 governed files are listed, every cited prefix resolves, …` |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11`, with the same 7 rerun-plan notes |

The Status lines of both specs, and SDD-operator §15, carry a short note on these clarifications.

## Addendum: the judge's Task K questions (2026-12-15)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar. Worktree `C:/Users/aaron/sdd-wt/m8spec3`, branch `p8-m8spec3`, from `prop-008` at
`640ad96`. Not pushed or merged.

**Read.**
- Of the judge's record, only `review/proposals/prop-008/m8/judge.md`, *K6. Questions on the text*.
- From `spec/sdd-operator.md`, CV-O2:
  - **Reconsider**, **Keep as carried** and **Clear decision**;
  - the clarification of 2026-12-12;
  - the proposal shown and the effective referent;
  - **Merge with…** and its Q-M7-3 paragraph;
  - W-PRO1-Δ12.
- From `spec/sdd-service.md`, R-S39 (*Merge*: array order, chains; rule (1): two referents).
- Q-M8-2 in `m7/spec-open-questions.md`.

I did not read any builder record, any other part of the judge's record, `src/`, `site/`, `aids/`, `tools/lib/`,
`tools/oracle/` or `harness/`. I created no fixture.

### K-Q1. A carried item whose session decision was cleared

**Answer: decided, a clarification.** The item is still reconsidered, so the page's reading is the text's. Four
passages decide it:
- **Clear decision** "removes that decision", and nothing more.
- **Keep as carried** "undoes Reconsider on an item with no decision in this session".
- W-PRO1-Δ12 (c) presses **Keep as carried** after **Clear decision**, which brings back `Accepted by {name}`. That
  undo would have nothing to undo if Clear decision had ended the Reconsider.
- The clarification of 2026-12-12 has a reconsidered item with no decision show the latest validated reply that
  covers it.

The `Carried. …` text says what the save writes, as the Reconsidering text does. It marks no other state.

So for *The proposal shown for an item* and the effective referent, such an item is "reconsidered with no decision in
this session":
- covered by a validated reply: its proposal shown is the latest such reply's;
- covered by none: its proposal shown is its carried record.

I added the clarification after **Clear decision**, with a pointer in the proposal-shown definition.

**V-O sessions 68, 78 and 208.**
- Sessions 68 and 208 and the type and reference of session 78 (`ot:Hardware 1`, rejected; `at:Hardware 1/Code`,
  cleared as (c)) follow the text.
- In session 78, `at:Hardware 1/Version` and `Name 2` are Q-M8-6's state 2: their carried records are about
  `ot:Hardware 1`, while the reply puts them about `t2`. Either outcome is admitted until Q-M8-6 is answered.

### K-Q2. A chain of merges (V-O session 32)

**The key in the note: decided, a clarification.** In a save, merges are applied in array order. A reference to a
thing that an earlier merge took away names that merge's survivor (R-S39, *Merge*). So the first merge's things are
written as the thing that survives the chain, and their key depends on every merge of the chain. Two passages then
decide it:
- The determined text's `{survivor}` is "exactly the key that a save made now writes for the thing that survives".
- The review's §4 asks for "neutral merge-intent text without asserting a saved key".

So every note of a chain names a key only while every merge of the chain is determined. It then names the key of the
thing that survives the chain. Otherwise it reads the neutral text.

A pair of two referents is never determined. Session 32's second merge (`ot:Rack 0` and `t1`, both referents) is
such a pair. So the first note's `… will be saved as ot:Café 2.` is a page defect.

**Where the first note goes, and what the pointer's `{id}` names: open.** I extended Q-M8-2 rather than add a
question. The text decides only that `ot:Rack 0`, merged away, has no block, so the note is not on it.

I recommend option A, which is what page `71d4f8cf` shows:
- the block of the thing that survives the chain holds every note of the chain;
- `{id}` names that thing.

### K-Q3. The Relation chooser for a pair of two referents

**Answer: open, under Q-M8-2 as extended.** The rule's input, "the thing that shows the merge", is Q-M8-2's second
case, so it is not decided for this pair. The options are:
- **A1:** the rule takes the shown block. Under A1, the 197 observations are page defects.
- **A2:** each attribute keeps its own type's referent, with no chooser. This is the page's behaviour.

I recommend A2: the save refuses such a pair (E-ACC-THING-ACT), so no attribute's thing changes in any save. The 197
are not defects meanwhile.

### What the page and the judge's harness must change

**The page:**
- **K-Q2:** in a chain of merges, every note of the chain must read the neutral text while any merge of the chain is
  undetermined, including any pair of two referents. Page `71d4f8cf` names `ot:Café 2` in session 32.
- **K-Q1:** no change.
- **K-Q3:** no change until Q-M8-2 is answered.

**The judge's harness:**
- **K-Q1:**
  - read a carried item that was reconsidered, decided and cleared as still reconsidered;
  - V-O sessions 68, 208 and 78's type and reference then pass;
  - 78's `at:Hardware 1/Version` and `Name 2` are admitted either way (Q-M8-6).
- **K-Q2:**
  - judge the neutral text for every note of a chain while any of its merges is undetermined (`noteChain`);
  - admit either block for an earlier merge's note, and either `{id}` in the chain's pointer (`mergeChainPointer`).
- **K-Q3:** admit either chooser outcome for attributes about the things of a pair of two referents. The 197 are not
  page defects meanwhile.

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`. Neither changed any file.

| Tool | Result |
|---|---|
| `citations.mjs` | `ok: 285 cross-document citations, …` |
| `registry-check.mjs` | `ok: 557 registry rows recompute …, all 555 governed files are listed, every cited prefix resolves, …` |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

SDD-operator's Status line and §15 carry a short note on these clarifications. `spec/sdd-service.md` is unchanged.

## Addendum: the judge's Task L questions (2026-12-15)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar. Worktree `C:/Users/aaron/sdd-wt/m8spec4`, branch `p8-m8spec4`, from `prop-008` at
`135afc1`. Not pushed or merged.

**Read.**
- Of the judge's record, only `review/proposals/prop-008/m8/judge.md`, the Task L questions: L5, and L2 item 5 and L3
  items 2 and 5, which they cite.
- CV-O2 of `spec/sdd-operator.md`: *Each validated reply in its own section*, *The same reply, and another reply*,
  **Split…**, **Merge with…**.
- R-S39's *Merge* and *Split* in `spec/sdd-service.md`.

I did not read any builder record, `src/`, `site/`, `aids/`, `tools/lib/`, `tools/oracle/` or `harness/`. I created no
fixture.

**Result.** The text decides neither question. CV-O2 now names each as open where it applies, in a dated note.

### L-Q1. A reply every item of which is accepted on an earlier reply

**Answer: open, Q-M8-10.**
- "The validated replies of the session are shown … each in a section" shows the section.
- The keep rule is written for "an earlier reply". Its text, `This reply's items are now shown under a later reply.`,
  fits no latest reply.
- Neither passage says what such a section holds.

I recommend option A: show the section with no blocks, and a fixed text saying that its items are accepted on an
earlier reply and shown there.

### L-Q2. `Split from {id}` after a later merge takes the thing split away

**Answer: open, Q-M8-11.**
- `{id}` is the thing split.
- The thing merged away has no block.
- R-S39 applies merges before splits. It names a merged-away thing by its survivor for a merge's pair and for a
  confirmation, but says nothing of a split's `thing`. "A thing reference that names no such thing is
  E-ACC-THING-ACT" could even be read to refuse it.

I recommend option A: name the merge's survivor, which is what the page shows. R-S39 should then say the same of a
split's `thing`, with a CLI witness. The builder should report what the CLI and the page's save do with such a split
today.

### What the page and the judge's harness must change

- **The page:** nothing until the questions are answered. If the CLI refuses a split whose `thing` a merge of the
  same act took away, the page's save of sessions 172, 206 and 266 is a separate fault. The builder should check.
- **The harness:** nothing. It already admits either outcome for both (`lQ1`, `splitRelabelled`). No scene draws
  either case.

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`. Neither changed any file.

| Tool | Result |
|---|---|
| `citations.mjs` | `ok: 285 cross-document citations, …` |
| `registry-check.mjs` | `ok: 557 registry rows recompute …, all 555 governed files are listed, …` |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

SDD-operator's Status line and §15 carry a short note. `spec/sdd-service.md` is unchanged.

## Addendum: the judge's Task M question (2026-12-15)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar. Worktree `C:/Users/aaron/sdd-wt/m8spec5`, branch `p8-m8spec5`, from `prop-008` at
`5d8a3db`. Not pushed or merged.

**Read.**
- `review/proposals/prop-008/m8/judge.md` M5 (M-Q1), and `m8/j-m8-2/README.md`.
- CV-O2 of `spec/sdd-operator.md`: *Things first*, *Each validated reply in its own section*, *Where an act on a thing
  is made* and **Merge with…**.
- The registrar's review of `c9204a6`, §1.

I read nothing else of the judge's record, no builder record, nothing under `src/`, `site/`, `aids/`, `tools/lib/`,
`tools/oracle/` or `harness/`, and created no fixture.

### M-Q1. An earlier section's view of a known thing merged in a later section

**Answer: decided in part (a clarification in CV-O2), open in part (Q-M8-12).**

**Decided.**
- (1) The earlier section shows the known thing's block by its key, `Known from the previous SDD`, holding that
  section's items about it. This is how **Things first** shows any known thing a reply names. The removal clause
  governs only a section that shows a block for the survivor, and the earlier reply's `t1` is another thing.
- (2) That is the only block there for the known thing. Nothing in that section is marked with the survivor's id or
  as the survivor ("told apart by its section and its report"; "never marked as another reply's thing", J-M6-6 C).
- (3) The section stays while its items or an act made in it, the confirmation included, keep it.

**Open (Q-M8-12).**
- (i) What the block says of the merge, and whether it offers acts. I recommend A: the later reply's rendering, the
  merged-into text with `Go to the merge` and no acts of its own.
- (ii) Where a confirmation made in that earlier section is shown once the merge stands. Two rules meet: **Where an act
  on a thing is made** (iii), and J-M6-6's "alone holds … any confirmation of either thing". I recommend A1: the
  confirmation stays where it was made, and the merge's block gets the confirmation pointer. The page does A2: it
  moves the confirmation to B's `t1`.

### What the page and the judge's harness must change

**The page:**
- In the earlier section, show exactly one block for the known thing, by its key, holding that section's items about
  it, and remove the second block marked as `t1`. This is the builder's J-M8-2 fix. With the confirmation present, the
  page now shows no known block at all, so the block must also be restored there.
- What the block says, and where the confirmation goes, wait for Q-M8-12.

**The harness:**
- It may now judge decided points (1) and (2) in earlier sections too, in both J-M8-2 cases.
- It should admit either outcome for (i) and (ii).

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`. Neither changed any file.

| Check | Result |
|---|---|
| `citations.mjs` | `ok: 285 cross-document citations, …` |
| `registry-check.mjs` | `ok: 557 registry rows recompute …, all 555 governed files are listed, …` |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

SDD-operator's Status line and §15 carry a short note. `spec/sdd-service.md` is unchanged.

## Addendum: the builder's J-M8-2 and J-M8-3 points (2026-12-15)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar. Worktree `C:/Users/aaron/sdd-wt/m8spec6`, branch `p8-m8spec6`, from `prop-008` at
`62deda9`. Not pushed or merged.

**Read.**
- `m8/j-m8-2/README.md` and `m8/j-m8-3/README.md`, the judge's M4 item 5 and M5 in `m8/judge.md`.
- The builder's three points, as the orchestrator described them (behaviour only).
- CV-O2 and CV-O3 of `spec/sdd-operator.md`, and R-S39, R-S40, W-CS6-Δ48, W-CS6-Δ49, W-CS6-Δ50 and W-CS6-Δ88 in
  `spec/sdd-service.md`.

I read no builder record and nothing under `src/`, `site/`, `aids/`, `tools/lib/`, `tools/oracle/` or `harness/`. I
created no fixture.

### N-Q1. The carried item that a merge reopens (J-M8-3's Version)

**Answer: open, Q-M8-13.** Three passages disagree:
- R-S39, *Merge*: a carried attribute about the thing taken away "is not re-pointed … it moves to `open`"
  (W-CS6-Δ48). *Split* says the same (W-CS6-Δ50).
- CV-O2: the item "is decided by its carried record", which "is what will be saved unless you decide again".
- CV-O3 holds both "for each carried item not decided in this session, its carried record byte-identical" and "each
  merge and split as SDD R-S39 applies it". Its self-check text is a page defect wherever a valid workflow reaches it.

Nothing says that a merge reopens a carried item on the page.

I recommend option A: keep R-S39. While the merge or split stands, the item says that it will be saved open, and it
counts as open for **Build prompt**.
- B, refusing the save, refuses what C-S6 accepts.
- C, re-pointing in R-S39, changes the CLI against three witnesses. It would also record an acceptance that nobody
  made, against "Attribution is never invented" and SDD R-S43.

CV-O3 now names the question in a dated note.

### N-Q2. A J-M8-2 variant made by merges

**Answer: decided, by M-Q1's points (1) and (2) and by Q-M7-1 A. I added a clarification in CV-O2.**

The case:
- In A, the known Cost Center (T) is merged with the known `ot:Organization` (K). K survives by rule (1).
- In B, B's `t1` is merged with K.

A must show:
- **One block for K, by its key**, `Known from the previous SDD`, with A's report and no `data-thing` of B's.
  M-Q1 (1): an earlier section shows a known thing that a later merge put into a later reply's thing "by its key …
  as **Things first** does". The removal clause governs only a section that shows a block for the survivor, and A
  shows none for B's `t1`.
- **The first merge's note and its Clear decision on that block.** "The act's authoritative block is in that
  section" (**Where an act on a thing is made**, Q-M7-1 A), and "The survivor's block in that section is its
  authoritative block" (**Merge with…**). The first merge's survivor is K. A's section must therefore stay while that
  merge stands.
- **A's items about K and about T in that block.** A shows a block for the first merge's survivor, so T has no block
  in A (the removal clause).
- **No other block marked as `t1`** but A's own `t1` (if A has one), holding only its own items. M-Q1 (2): "never
  marked as another reply's thing".
- **The note's text** is the chain's (K-Q2). It is neutral while either merge is undetermined, and otherwise names
  the key that a save made now writes for the thing that survives the chain.

What the text leaves open:
- What K's block says of B's merge, and whether it offers acts other than the first merge's Clear decision. This is
  Q-M8-12 (i). Recommended: the merged-into text with `Go to the merge`.
- What B's `t1` block shows for the first merge (a pointer, and its `{id}`). This is Q-M8-2 as extended.

The page's second block marked as B's `t1` is a defect, as in J-M8-2.

### N-Q3. What "carries" means for the survivor

**Answer: decided, a clarification in CV-O2.** "The save carries it" is SDD R-S40's **carried**, judged before
R-S39's merges and splits. It does not mean "writes to `things`". The text says so in four places:
- "C-S6 starts from the things the previous SDD carries (R-S40)".
- A `{"key": K}` reference names "a thing of the previous SDD that this act writes before its merges and splits
  (carried, or named again in this act)". CV-O2's definition of determined repeats "as things of its act before its
  merges and splits".
- Dropping a thing that no mapping names comes after the merges and splits ("Then merges are applied, then splits;
  then every thing that no mapping of the SDD names is dropped").
- R-S39 and W-CS6-Δ88 give a determined survivor that is then not written: "A survivor of the previous SDD that this
  act then does not write to `things` … moves to `retiredThings` … `mergedInto` null".

What this means for J-M8-3:
- Both things resolve, and the page's survivor is right: `th:at:…capacity-gb-2` by rule (3), equal times and then
  key order, as in W-CS6-Δ48. In the other order, `th:at:…version-8` survives by the earlier time (W-CS6-Δ49).
- Read as "writes", W-CS6-Δ88's merge would be refused, E-ACC-THING-ACT, since its survivor is not written. It exits 0.

The note:
- In the failing order, no "key that a save made now writes for the thing that survives" exists. The survivor is
  written only to `retiredThings` (R-S39 uses "write" for `things`, apart from "moves to `retiredThings`"). So the
  note reads the neutral text, the only text that names no key. This is the same reasoning as K-Q2's for a chain.
- In the passing order, it reads `… will be saved as th:at:…version-8.`
- The builder's fix is right.

I added the sentence after **A chain of merges**: a determined survivor that a save made now would not write to
`things`, and every note of such a chain, gets the neutral text.

### What the page and the judge's harness must change

**The page:**
- **N-Q2:** fix the merge variant as J-M8-2 was fixed. In A's section, show K's known block by key, holding the first
  merge's note, its **Clear decision** and A's items about K and T. Remove the second block marked as B's `t1`. If A
  shows no block for K at all now, restore it.
- **N-Q3:** no change. The J-M8-3 note fix stands.
- **N-Q1:** no change until Q-M8-13 is answered. The save must keep writing such an item open, as C-S6 does.

**The judge's harness:**
- **N-Q2:** judge M-Q1's decided points for an earlier section that a merge made there keeps:
  - one known block by key;
  - the first merge's note and Clear decision on it;
  - T's items under it;
  - no block in that section with the later reply's report or marked as its `t1`.

  Admit either Q-M8-12 (i) rendering, and Q-M8-2's chain outcomes in B (`noteChain`, `mergeChainPointer`).
- **N-Q3:** judge J-M8-3's note.
  - The survivor follows R-S39 with R-S40's carried (the times decide, rule (3)).
  - The note names a key only when the save writes that key to `things`, and then exactly that key. Look the key up in
    the save's `things`, not by evidence.
  - When the save moves the survivor to `retiredThings`, the note must read the neutral text.
  - Session 243 should then pass in either order.
- **N-Q1:** admit a save that writes such an item open, and the item's carried text while the merge stands. Count it
  apart. Do not admit a save that writes the carried record, or the text `This save would not record your decisions
  as made, …`.

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`.

| Check | Result |
|---|---|
| `citations.mjs` | `ok: 295 cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical`. It added the new citations to the generated tables: R-S40 (CV-O2, PR-O8, §15), W-CS6-Δ48, Δ49, Δ50 and Δ88, and CV-O2 under C-S6, CV-O3 under R-S17. |
| `registry-check.mjs` | `ok: 557 registry rows recompute …, all 555 governed files are listed, every cited prefix resolves, …`; no file changed |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

SDD-operator's Status line and §15 carry a short note. In `spec/sdd-service.md`, only the generated citation tables
changed.

## Addendum: UAT-1, the mapping card (2026-12-18)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar and product owner. Worktree `C:/Users/aaron/sdd-wt/p8`, branch `prop-008`, from
`ea113b6`. Not pushed or merged.

**Read.**
- `m8/registrar-direction-2026-12-18.md` (the finding), `m8/mockup-blade-server/README.md` (D1–D4, the replay table,
  *Approved*), `m8/registrar-direction-2026-12-18b.md` (the approval and its four clarifications, binding), the
  approved mockup `m8/mockup-blade-server/index.html`, `m8/ISSUES.md` row UAT-1 and `m8/V3-UAT.md` U3.
- `spec/sdd-operator.md` (CV-O2, CV-O3, RV-O1, RV-O4, V-O1, §13, §15), `harness/UI-CONTRACT.md`, and R-S5, R-S8,
  R-S35, R-S37, R-S42, W-CS4-Δ15, W-CS6-Δ17 and W-CS6-Δ18 in `spec/sdd-service.md`.
- Values: `fixtures/witnesses/full/sdd.jsonld`, `full/proposal-valid.txt` (Reply `6060198e`),
  `full/proposal-server-ct.txt` (Reply `8d7ad880`), `full/proposal-person-a.txt` (Reply `6e0b7016`) and
  `ontology/term-list.json` (labels, domains and ranges).

I read nothing under `src/`, `site/`, `harness/` (but `UI-CONTRACT.md`), `tools/lib/`, `tools/oracle/` or `aids/`, no
builder record and nothing named `judge*`. I created no fixture.

### What the text now says

All in `spec/sdd-operator.md`, dated 2026-12-18, with the locators in `harness/UI-CONTRACT.md`, *UAT-1, the mapping
card*.

**(a) The comparison (CV-O2, *The mapping card*).** Every mapping item has a table headed `LLM recommends`, `Previous
SDD` and `Selected for saving`:
- the LLM column is the proposal of the reply an **Accept** on the item takes, with `Reply {h}`;
- the previous column has the acceptance's name and `at` exactly as the SDD holds them;
- the selected column is what a save made now records, with `Selected in this session from Reply {h} by {name}.` or
  `The previous SDD's value, carried. This is not a new acceptance.`

Rows, from the SDD fields a decision sets:

| Kind | Rows |
|---|---|
| type | `Information classification` (recordClass), `Describes` (referent: `{label} ({class})`) |
| attribute | `Information classification` (iceClass), `About`, `Role`, and `Relation` only while it has the chooser or a previous relation |
| reference | `Relation` |
| containment | `Relation` |

Keys, CURIEs, provenance, `From the LLM's reply` and the save check's row are in a `<details>` element, closed at
first, which **Go to** opens.

**(b) The type card.** Five answers, then the type mapping and its containment. Inside a thing block the card stands
where the type item stood; the block keeps **Merge with…**, **Split…**, **Reject thing** and **Confirm assessed**, and
the card says the thing's acts are on the block.

**(c) D1.**
- A containment is always in its contained type's card.
- A card is shown in each section that shows one of its items: in the thing block that holds the type item, or
  under a new heading `Contained types` when the section shows only the containment.
- References stay where they were, under a heading now reading `References`. I found no reason to move them.
- Each key keeps exactly one item. Elsewhere a card shows a **view**: values, `This {kind}'s controls are {where}.` and
  `Go to {key}`.

**(d) Effect lines.** One fixed line beside each control, the names unchanged.
- **Accept** "selects … as your acceptance" and ends "Nothing is written until {save}".
- **Reconsider** says `Next: build a replacement prompt, then check the reply.`
- No act, scope or attribution changes.

**(e) D3, the preview (CV-O3).**
- It is the save's own checks on the same inputs, worked out again after every change of the state a save reads.
- **Pure:** no file, no autosave, no act, no session change, no name or time. The save validates again.
- **Not stale:** the save check's rows are only the current preview's (at most one, marked `data-save-check`). The
  refused-save notice and all its texts are kept.
- **Testable:** V-O1 compares each preview with the save in the same state; W-PRO1-Δ34 checks that no download, no
  project file and no act comes from a preview, that the work file is unchanged while idle, and that every saved
  name and time is its act's.

**(f) D4.** The cause type is the type that R-S35's message names. The page judges every other reference and
containment of the SDD the preview would write, each alone, by R-S8 as R-S35 applies it and by the save's own code.
One is listed when its check fails and its message would name the same type.
- The oracle is C-S6 itself: with every other failing reference and containment rejected, C-S6 refuses on that key,
  naming the cause type.
- Nothing in SDD changes.

**(g) Recovery.**
- The cause in readable words; then `1. First, review {type}'s classification…`, with the **Clear decision** sentence
  only when that type has a decision in this session and the previous SDD has another class for it; then `2. If
  {type}'s class stays {class}, this {kind} must be decided again…`.
- The options are listed by the item's controls and the reply's recommendation alone, never by whether they pass:
  **Reject**, then the reply's relation as "a statement of meaning, not a way to pass the check", then
  **Reconsider**.
- This holds for any E-ACC-RANGE on a reference or containment. W-PRO1-Δ37 (b) is a reference with a carried type.

**(h) Scenes.**
- New: W-PRO1-Δ32 (state 1), Δ33 (state 2), Δ34 (purity), Δ35 (D1 links), Δ36 (D4), Δ37 (recovery order, a
  containment and a reference).
- Restated: W-PRO1-Δ13, Δ16, Δ31, W-PRO8-Δ7, Δ12 and Δ13 (the row is inside the details; the E-ACC-ABOUT hint is in
  the item's outcome), and W-PRO8-Δ21 (a) (the heading `References`; corrected on R-Q1, this line first named Δ22).
- PR-O5(b) is clarified: it counts the check report's rows only. RV-O1 lists every new text, and RV-O4 and V-O1 are
  extended.

**Fixed texts kept:** the `decision` texts (`Accepted by {name}`, `Rejected by {name}`, `Reconsidering. …`, `Carried.
…`), `reconsider-next`, `The prompts no longer cover every open item. Build them again.`, the refused-save notice and
its links, `A rejected type takes the thing it is about with it. …` (moved into the item's outcome), the control names,
`Reply {h} · batch {b} · round {r}`, `Carried from the previous SDD`, and `No relation`.

### Routine choices (mine, consistent with the approval)

1. **Times:** the previous acceptance's `at` is shown verbatim (`2026-10-27T18:00:00Z`), not as "27 Oct 2026". A
   reformatted date is not a substring of an artifact, and V-O3 requires one; verbatim is also exact for scenes.
2. **Relations:** `{from} — {relation} → {to}` replaces the mockup's "Blade Server is continuant part of Server". A
   fixed "is" fails for labels such as "has continuant part" or "is affiliated with". `sdd:NoRelation` reads `No
   relation`.
3. **Things:** `{label} ({class})`, as the mockup's thing line, rather than "Blade Server, a Computer", which needs
   "a" or "an".
4. **State-1 hypothetical dropped:** the mockup's "If you accept … this relation passes the save check" is left out.
   The preview judges the state as it is, as Save does; a hypothetical is not what Save would do, and it praises an
   option for passing, which clarification 4 warns against.
5. **History replaced by states:** answer 4 uses fixed states instead of the mockup's history sentence ("You rejected
   the containment, then cleared that rejection").
6. **Smaller mockup items dropped:** the header pill and the "Jira object type" sub-line. The view does not repeat
   "There, Reconsider opens it…", which the item's own effect line says.
7. **No times on session selections:** `Selected in this session from Reply {h} by {name}.` carries no time. Session
   times are in the review details and the SDD, and a time here would need masking in every scene.
8. **Previewed rows:** rows on things, merge notes, split blocks and the previous-SDD line are previewed too, where a
   save puts them. Otherwise a save's old row there would be stale.
9. **Related blocks named twice:** they are named on the blocked item, and also on their own item and card ("blocked
   by the same cause as {key}").
10. **Answer 5 order:** this card's mapping, then the cause type, then the same cause, then elsewhere. This keeps one
    text per card.
11. **Attribute titles:** an attribute's `Role` is shown in R-S37's own words ("names or identifies it" and so on).

### Questions for the registrar (no answer assumed beyond what the text states; I carried on with the recommendation)

**UAT1-Q1. Check-report rows and the details element.** The direction says the problem row goes in details. I put
the **save check's** row (E-ACC-\*, from a save or the preview) in details, with a readable outcome outside. A
**check report's** rows (C-S4 warnings and errors on an item) stay visible, because PR-O4(c) promises that every
warning "is shown in its item's row" and PR-O5 counts them.
- A (as written): the save check's row in details, C-S4 rows visible.
- B: C-S4 rows in details too, with a readable line outside. This changes what PR-O4(c) promises.
- *Recommended: A.*

**UAT1-Q2. W-PRO1-Δ16 (b)'s expected outcome.** The issued scene expects no problem row after the same reply is
checked again. Under D3 the preview of that unchanged state still refuses, so the row stays (marked as the save
check's); the notice still goes, as CV-O3 says. This changes an issued scene's outcome, so I name it.
- A (as written): the row stays. It is current, not stale.
- B: rows go at a checked reply and come back only at the next act. The page would then show no problem while Save
  would refuse, which D3 was approved to prevent.
- *Recommended: A.*

**UAT1-Q3. The read-only review of a saved SDD (CV-O4).** It is left unchanged: no cards, no comparison. The README
says the builder implements the pattern "on every mapping card", meaning the draft's review.
- A (as written): unchanged.
- B: show the comparison there too, with `Selected for saving` reading the SDD's own value.
- *Recommended: A for this focused correction.*

**UAT1-Q4. Scope of D4 and of the recovery.** Both cover E-ACC-RANGE on references and containments, as the task
says. An E-ACC-RANGE on an **attribute's** relation (SDD R-S42) shows its message in the item's outcome, with no
structured recovery, and attribute relations are not judged for related blocks. Mappings blocked by a different cause
are not named, as D4 says "the same cause".
- A (as written).
- B: extend both to attribute relations: the thing's or the owning type's class first, then the relation.
- *Recommended: A now; B if UAT shows the need.*

### What a builder or judge is most likely to misread

1. **`Selected for saving` is what the save records,** not the reply's proposal and not the decision text. For a
   reconsidered carried item with no decision, it is the carried value, with the carried text, even while a reply
   recommends something else.
2. **The LLM column is the reply an Accept takes.** For an item accepted in this session, that is the reply it was
   accepted on, not the latest reply.
3. **A view is not an item.** `data-testid="item"` stays one per key; views have no buttons, no decision text and no
   details. Two cards for one type in two sections is right (W-PRO1-Δ33).
4. **Save-check rows now appear before any Save** (from the act that makes the preview refuse) and carry
   `data-save-check`. Row counts in older scenes count C-S4 rows only.
5. **The preview is pure.** It must not commit an uncommitted null-equivalents entry, start an autosave, set an
   `acceptance.at`, or be reused by the save in place of its own check.
6. **Recovery options come from controls and the reply alone.** The page must never test an option for passing
   before listing it; the oracle checks that the options are exactly CV-O3's.
7. **D4's "same cause"** is the type R-S35's message would name for that mapping, not merely a failing side.

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`.

| Check | Result |
|---|---|
| `citations.mjs` | `ok: 308 cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical`. New pairs, among them W-CS6-Δ17 and W-CS6-Δ18 with W-PRO1-Δ33/Δ34/Δ36, R-S8 with CV-O2 and CV-O3, and C-S4 with PR-O5 and RV-O4 |
| `registry-check.mjs` | `ok: 557 registry rows recompute …, every "Cited by" cell matches the rule`. The *Cited by* cells of `full/prompt.txt`, `full/proposal-valid.txt`, `full/proposal-server-ct.txt`, `full/sdd.jsonld`, `full/sdd-server-reconsidered.jsonld` and `minimal/sdd.jsonld` gained the new scenes |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

## Addendum: UAT-1: the builder's three questions (2026-12-18)

Written by Claude, an agent, the spec author's delegate, at the direction of the orchestrator (Claude, an agent), who
acts for Aaron Damiano, registrar. Same worktree and branch as the addendum above, from `ddc4624`; same independence
rules. I read only the builder's questions as the orchestrator relayed them, not the builder's code or tests.

**(1) Tests restated for scenes the spec did not list. Yes, they are restatements; the text now says so.**
- *The merge-note scenes.* While the preview refuses on a merge (E-ACC-THING-ACT, key null), CV-O3 puts the save
  check's row and the preview note inside the `merge-note`. So a merge note's text, read exactly, must be read
  without them. §13's preamble now says this for every note or block read exactly. It names W-PRO8-Δ23, W-PRO1-Δ21,
  Δ22, W-PRO8-Δ2, Δ14, Δ16 and Δ17 as restated with no outcome changed, and W-PRO8-Δ23 carries its own dated
  note. Task J q3, J-M8-1 and N-Q2 are not scenes of the spec; the same reading governs the tests built on them.
- *W-PRO7-Δ2 (b).* From the opening of `nsc/sdd-jira-users.jsonld`, the preview refuses with E-ACC-MISMATCH, and its
  row is beside the previous-SDD line. "One E-USAGE row" counts rows without it. The preamble's counting rule now reads
  "counts no row of the save check unless it names one", replacing "the check report's rows", which missed refusals
  outside a report such as E-USAGE. The scene carries a dated note.
- *The carried order.* CV-O2 already placed a card "at the place of the first of its items" and holding the type
  before its containment. The UI contract's row, which still said "in skeleton order", is now widened: a containment
  follows its type's item in `carried`.

**(2) A refusal shown before any save. It is intended, and CV-O3 now says so, with one point for the registrar.**
- *Intended (D3).* The approved live check makes the page "always current", and "nothing stale" requires the save
  check's row to be the current preview's wherever a save's row would be. E-ACC-MISMATCH's place is beside the
  previous-SDD line, so it shows there from the moment the state would be refused, with the preview note. The notice
  beside **Save SDD** still appears only after a refused press.
- *A refusal with no place* (CV-O3's "any other refusal with no key") has no row. It was shown only as "blocked
  elsewhere" with no link, so its reason could not be read before a save. Answer 5 (iv) now adds its message, quoted:
  the same message the notice would give.
- *For the registrar (UAT1-Q5).* The approval names "the card" and "the item a blocking row names". Showing preview
  rows on a thing, a merge note, a split block or beside the previous-SDD line before any save is my reading of D3,
  not words of the approval. It changes when, not what, a person is told: the same row and message the save would
  show.
  - A (as written): rows wherever a save puts them.
  - B: outside items, only answer 5 until a save is pressed. Rows outside items would then stay hidden while the
    state is refused, or show a stale result after an act.
  - *Recommended: A.*
  - *Ruled 2026-12-18: option A* (`m8/registrar-direction-2026-12-18c.md`). See the addendum *UAT-1: the registrar's ruling on UAT1-Q5 and Task S* below.

**(3) Views show no end-type lines. Confirmed, and now stated.** A view shows the item's title, its comparison and, for
a containment, its relation line. The lines under the relation line, `{name}'s class: …` with their `Go to {key}`
links, are on the item only. CV-O2 and the contract's view row now say "no end-type line". This keeps a view to
values and one link to the authoritative controls (D1).

No point here touches meaning, decision scope, attribution or format.

## Addendum: UAT-1, the judge's Task R questions (2026-12-18)

*Written by Claude, an agent: the SDD spec author's delegate, at the SDD orchestrator's direction for Aaron Damiano,
registrar.* These answer R-Q1, R-Q2 and R-Q4 of the judge's Task R. R-Q3 waits on the registrar; nothing here bears on
it.

**R-Q1. The log was wrong; the scene is right.** The heading `References` is in W-PRO8-Δ21 (a), which carries the dated
note. W-PRO8-Δ22 (the registrar's reproduction of **Reject thing**) was not changed. The status line, the §15 entry,
the UI contract's section intro and my addendum above all named Δ22, and each now names W-PRO8-Δ21 (a). The §15 entry
carries a dated correction. The judge's reading of Δ21 (a) stands.

**R-Q2. The rule is narrower than "the page", and W-PRO1-Δ37 (a) now says so.** Clarification 4 is about how recovery
is offered. So the rule covers the texts that present a recovery option: the item outcomes (`item-outcome`, with
`recovery` and its options), the cards' `Save outcome` answers, and the effect lines (`effect`). The check's status
line ("A check that passes…") and other texts elsewhere on the page are outside it. This is the judge's reading, now
written into the scene. No outcome changed.

**R-Q3.** Waits on the registrar; no action from me.

**R-Q4. "Nothing shown changes" now names what is compared.** W-PRO1-Δ34 (a) compares, before the first change of
**Your name** and after it is set back:
- the text of every `reply` and `carried` section (with its cards, items, views, outcomes, save-check rows and preview
  notes);
- the text of `save-refusal`;
- which buttons are present and which are `disabled`.

The **Your name** field's own value and the rest of the page are not compared. The step's purpose is unchanged: a
name typed and then set back makes no preview, act or save, and leaves no trace on a card. No outcome changed.

No point here touches meaning, decision scope, attribution or format.

## Addendum: UAT-1, the registrar's ruling on UAT1-Q5 and Task S (2026-12-18)

*Written by Claude, an agent: the SDD spec author's delegate, at the SDD orchestrator's direction for Aaron Damiano,
registrar.* This writes into the spec the registrar's ruling on UAT1-Q5 and his direction for Task S, recorded
verbatim in `m8/registrar-direction-2026-12-18c.md`. It adds no design.

**UAT1-Q5: ruled option A.** CV-O3 had marked it as my reading, pending; it now records the ruling.
- Before **Save SDD** is pressed, the preview's blocking reason shows where the refusal names: at the item, thing
  block, merge note, split block or previous-SDD line.
- It is identified as a preview. Its row is marked as the save check's and followed by the preview note. On an item,
  the outcome begins `Save blocked by this {kind}.` and ends with the note.
- `Nothing was saved` is reserved for the notice after an actual refused save.
  - I checked every fixed text. The C-S6 refusals' preview texts never held it. Two of the page's own refusals do:
    an act held with no name, and decisions that would not be recorded as made.
  - When a preview shows either of them (in an item's outcome or a card's answer 5), it now gives the reason alone:
    `A {act} act was made with no name ({target}), and an SDD records who made each decision. Clear it and make it
    again with your name.` and `This save would not record your decisions as made, on {key}.`
  - Both are added to RV-O1 and the UI contract. This is the ruling's direct consequence: the reason is kept, and the
    words are dropped. A save's own texts are unchanged.

**Distinction 1 and 2: W-PRO1-Δ16 restated.**
- (a), with the item's details closed, checks the readable reason outside them: the outcome's head, the cause
  sentence and the preview note. It then opens the details and checks the save check's row (E-ACC-RANGE, the
  notice's message), the only such row.
- Reply 8d7ad880's one check-report row (W-CHK-GENERIC on t1) stays on t1's block, outside any details.
- (b) now has two separate expectations:
  - (b1) checking the same reply again clears the refused-save notice;
  - (b2) the state is still refused, so the live preview still shows the reason and the row.
- No outcome changed.

**Distinction 3: one save-check row.** The spec already said "at most one row of the save check … the current
preview's" (CV-O3, V-O1). It also said a check report's rows are not rows of the save check. It did not say that a
card's answer 5, an item's outcome, the D4 lines and links, and the notice are not rows either. CV-O3 now says so, and
says a second or stale row is a defect of the page. The UI contract has a matching row.

**Distinction 4: the preview equivalence (V-O1).**
- Preview and save are compared on the same committed inputs, and on outcome, code, key and message (and place).
- A save pressed with a null-equivalents entry uncommitted commits it first, as an act. Its outcome is compared with
  the preview after that commit, not the one shown before it.
- The checks only the save makes are outside the equivalence: in a project, the commit's storage checks (an SDD
  saved since the draft started, a conflicting head or one arriving after the confirmation, CV-O4), and the writing
  itself.

**Distinction 5: fixed wording.** RV-O1 said status and summary texts are exactly its templates, but did not say how
quoted values are compared, or that unlisted text is a defect. It now says that an exact text is a template (of RV-O1,
CV-O2 or CV-O3) with its slots filled, and that a quoted artifact value is compared as the artifact gives it. A text
that matches none is a defect, not a variant to allow. The UI contract has a matching row.

The only change in wording is the shortened preview form of the page's two refusals, which the ruling requires. No
point here touches meaning, decision scope, attribution or format.

## Addendum: UAT-1, the judge's Task S questions (2026-12-18)

*Written by Claude, an agent: the SDD spec author's delegate, at the SDD orchestrator's direction for Aaron Damiano,
registrar.* The orchestrator passed on the judge's S-Q1 to S-Q3 as routine alignment, to be decided under the
registrar's direction ("Routine harness alignment needs no further product ruling"). I read the bug reports
`j-m8-7`, `j-m8-8` and `j-m8-9`, not `judge.md`. None of these answers changes a save's outcome, an SDD rule, message
or format, or attribution.

**S-Q1. The details' wording: option A.** CV-O2 *Details* now gives one fixed line for each thing it lists, and RV-O1
lists the lines.
- `Key: {key}`.
- For a reference, `Owner: {key}` and `Target: {key}`. For a containment, `Child: {key}`, `Container: {key}` and
  `Selector: {selector}`. These are the mapping's `source` members.
- One comparison line per row, in the row order:
  `{row}: LLM recommends {value} · Previous SDD {value} · Selected for saving {value}`.
- `Reply {h} · batch {b} · round {r}` (unchanged), when a validated reply is shown with the item.
- The previous SDD's mapping, one line per member of its `provenance` and then of its `acceptance`, in the SDD's
  order: `Previous SDD {object}.{member}: {value}`. For example, `Previous SDD provenance.round: 1` or
  `Previous SDD acceptance.by: Aaron Damiano`. This shows every member "as the SDD holds them", with nothing
  paraphrased or dropped.
- How `{value}` reads:
  - `{value}` is a quoted element: a class or relation as `{curie} ({label})`, with `sdd:NoRelation (No relation)`;
    a thing by its id or key; anything else exactly as held, `null` included and hashes in full.
  - An empty cell reads `—`, not quoted.
  - Details are the technical view, so a null is shown as the quoted value `null`, not as the card's readable
    words. That meets J-M8-7's expectation ("or a quoted value") and needs no mapping from fields to words.

Why A: B (values alone) would leave the lines unreadable without a label, and C leaves the builder no target. The UI
contract adds `data-testid="detail-line"` for each line.

**S-Q2. Which block holds a thing's row: option C, refined.** When more than one block stands for the thing, the row
is on exactly one.
- If an act that names the thing stands, the row goes on that act's authoritative block. If several stand, it is the
  first in the save's order: merges in the order made, then splits, then confirmations.
- Otherwise, the row goes on the thing's block in the last section, in page order, that shows one.
- A pointer block (`Split from` elsewhere, or a merge pointer) never holds it.

Why this is consistent with the existing rules:
- It matches *Where an act on a thing is made*: the authoritative block holds the act's note, its undo and any
  confirmation, so the fix the row asks for is made there.
- It matches the order the save already uses for a refusal with no key.
- It matches the notice's link, which goes "to the block that holds the row". CV-O3's list of link targets now points
  to RV-O4 for the several-blocks case.
- In J-M8-8 no act names Cost Center, so after reply B the one row is on B's known block.

**S-Q3. A thing key equal to the card's type key: option A.** A refusal that names a thing key (E-ACC-UNCONFIRMED,
E-ACC-THING-ACT) names no item, even when the key equals a mapping's key. R-S39 keys a type's referent by the type's
key.
- No item shows an outcome for such a refusal.
- Every card's answer 5 takes form (iv), `Save is blocked elsewhere; nothing is saved until that is decided.`, with
  `Go to {key}` to the thing's block.

This agrees with the notice ("its row is on the thing") and with RV-O4.

**J-M8-9. The text already decided this; S-Q2 makes it exact.**
- RV-O4 put the row "on the block of the thing whose key it names".
- CV-O3 shows a preview's row where a refused save's row is, and lists the link's targets ("… a split's …").
- V-O1 requires the row "where a save's row would be".

So a refusal with a thing key must show its row before and after the press, and a page that shows none is at fault.
What the text did not fix was which block, when there are several. In session 265 the thing is named by a split, so
by S-Q2 the row goes on the split's authoritative `Split from` block.

**New fixed texts** (RV-O1; UI contract): `Key: {key}` · `Owner: {key}` · `Target: {key}` · `Child: {key}` ·
`Container: {key}` · `Selector: {selector}` · `{row}: LLM recommends {value} · Previous SDD {value} · Selected for
saving {value}` · `Previous SDD {object}.{member}: {value}` · `—`. No text was changed.

**S-Q1 follow-up (2026-12-18): two quoted elements.** In the details, `{curie} ({label})` is two quoted elements: the
CURIE as the SDD or reply holds it, and the label as the term list gives it. The parentheses are not quoted. No
artifact holds the combined string, so quoting it as one element would fail V-O3's rule that a quoted text is
reliance-set text. `sdd:NoRelation (No relation)` quotes only the CURIE, because the term list has no label for it and
`No relation` is RV-O1's own text. This matches how the rest of the page shows a class. CV-O2 *Details* and the UI
contract now say so. *(Claude, an agent, the spec author's delegate, at the orchestrator's direction.)*

## Addendum: UAT-2, relationships in the saved SDD view (2026-12-19)

*Written by Claude, an agent: the SDD spec author's delegate, at the SDD orchestrator's direction for Aaron Damiano,
registrar and product owner.* Worktree `C:/Users/aaron/sdd-wt/p8`, branch `prop-008`, from `a7a24b3`. Not pushed or
merged.

**Read.**
- `m8/registrar-direction-2026-12-19.md` (binding, verbatim), `m8/registrar-direction-2026-12-18b.md` and
  `m8/mockup-blade-server/README.md` (the approved card pattern), this record's UAT-1 addenda.
- `spec/sdd-operator.md` (PR-O4, CV-O2 *The mapping card*, CV-O3, CV-O4, RV-O1, RV-O3, §13 W-PRJ scenes, §15) and
  `harness/UI-CONTRACT.md`; in `spec/sdd-service.md`, R-S8, R-S17, R-S24, R-S35, R-S36, R-S39 and R-S42.
- Values: `fixtures/witnesses/full/sdd.jsonld`, `full/proposal-valid.txt`, the other version-4 SDD witnesses (scanned
  for unmapped ends and attribute relations), `nsc/sdd-two-entities.jsonld`, `ontology/term-list.json`, and the header
  of `m8/uat-projects/make-uat-projects.mjs` (how the UAT project's SDD is made; I read none of the code it imports).

I read nothing under `src/`, `site/`, `harness/` (but `UI-CONTRACT.md`), `tools/lib/`, `tools/oracle/` or `aids/`, no
builder record and nothing named `judge*`. I created no fixture.

### What the text now says

All in `spec/sdd-operator.md` CV-O4, a new passage **What a saved SDD records, in cards**, dated 2026-12-19, with the
locators in `harness/UI-CONTRACT.md`, *UAT-2, the saved SDD's cards and relationships*.

**Scope.** The direction's "v3 saved-SDD view" is the view in application v3.0.0, which saves `sddVersion` 4 (the
fixture SDD is version 4). The passage applies to a version-4 SDD, in both of the view's forms. An SDD of an earlier
version is shown as before (UAT2-Q2).

**(a) The saved card.**
- One card per type mapping in the SDD's `mappings`, in their order, under `Saved record types ({n})`, placed before the
  review.
- Heading: the type's `source.name`.
- A table with the columns `Saved value` and `Accepted by`, and two rows named as UAT-1's card names them:
  - `Information classification`: the `recordClass` label.
  - `Describes`: `{label} ({class})`, the referent thing's label and the `referentClass` label. This is the referent
    class the direction asks for.
- Each `Accepted by` cell is `{name}, {at}`, exactly as the SDD's `acceptance` holds them.
- Under `Relationships between the things described`: `Outgoing ({n})`, `Incoming ({n})`, or `No relationships
  mapped`.
- A closed details element holds `Key: {key}`, `Saved recordClass/referentClass/provenance.*/acceptance.*: {value}`,
  and the referent thing's key, class, label, acceptance and confirmation (`Saved thing …`).
- **Both forms.** The cards and the index are read from the SDD's bytes and the term list alone, so they are identical
  with and without review details (W-PRJ-Δ20).
- **The review is kept.** It follows the index, unchanged except that each reference and containment item gains its
  row's text, with the links, as its first line.
- **Carried acceptances are not shown differently.** An SDD does not record whether an acceptance was carried: R-S17
  carries the mapping byte-identical. The card shows what the SDD holds and never says `carried`. The replayed review
  still shows carrying where a work file rebuilds it.

**(b) Directed rows.** `{field}: {source} → {relation} → {target}{suffix}`.
- **Direction.** A reference reads from its owner to its target, and a containment from its child to its container.
  I checked this against SDD R-S8 ("the owner (contained) type's `referentClass` MUST be or descend from every named
  domain, and the target (container) type's from every named range") and R-S35. They agree, and nothing needs asking.
- **`{field}`** is the reference's `source.name`, or `Containment`.
- **`{relation}`** is the term-list label of the saved relation, with `sdd:NoRelation` read as `No relation`. Nothing is
  substituted.
- **Ends are resolved by key alone.** An end is resolved by the key its `source` names (`owner`, `target`, `child` or
  `container`) against the SDD's type mappings, never by a class, a label or a name. A resolved end is a link that
  focuses that card, as Go to links do. Server, Blade Server and Laptop are all Computer and stay three nodes.
- **An unresolved end** reads exactly `{key} (not resolved: this SDD has no type mapping for it)` and is no link. This
  covers a type in `open` or `retired`, or one not in the SDD.
- **`{suffix}`** is `, in the {name} role` on a reference from a type to itself (UAT2-Q1).
- **Each row has its own details:** `Key`, `Owner`/`Target` or `Child`/`Container`/`Selector` (`Attribute` for a
  contract's containment), `Saved relation`, provenance and acceptance.

**(c) Cards and index.**
- A row is listed under `Outgoing` on the card of its source end and under `Incoming` on the card of its target end. A
  reference from a type to itself is in both lists of that card.
- `Relationship index ({n})` follows the cards.
- **The testable agreement:** each index row appears exactly once, as an equal row, on each card its resolved ends
  name. Equal means the same text, link targets, `Accepted by` and details. Every card row is such a row. In the
  fixture this gives 7 index rows and 14 card rows.

**(d) Preservation, as statements in CV-O4 and scenes.**
- The cards and the index hold no control.
- Opening the view, following a link and opening details write nothing: no file's bytes, size or time changes, there is
  no download, the request log is `[]`, and **Download SDD** gives the file's bytes (W-PRJ-Δ19).
- The draft shows no card or index, and its review is unchanged. W-PRO1-Δ32–Δ37 and W-PRJ-Δ13 pass as written.
- The pinned replays are unchanged: W-PRJ-Δ7 and W-PRJ-Δ10 pass, and their views gain nothing.
- Classification and relationships stay apart. The classification row is in the first table and never in a
  relationship list or the index.

**(e) Scenes.** W-PRJ-Δ17 to Δ21 (H-O3), all on the Synthetic IT Asset Register:
- Δ17 covers the cards, the seven rows, the connections, the agreement and the details.
- Δ18 covers navigation: by key across Computer nodes, the same-type Manager reference from both lists, and the review's
  lines.
- Δ19 checks that nothing is written and that the draft and replays are unchanged.
- Δ20 covers the form without review details.
- Δ21 covers an unresolved end. It needs no new fixture: **Reject thing** on Organization's t1, then Accept all 49, saves
  `at:Person/Department` with its target in `open` (R-S35 leaves such a relation unchecked).
- No scene is restated, because none reads the changed texts exactly.
- RV-O1 lists the new texts. §15 and the status line carry the dated note.

**New fixed texts:** `Saved record types ({n})` · `Relationship index ({n})` · `Saved value` · `Accepted by` · `{name},
{at}` · `Relationships between the things described` · `Outgoing ({n})` · `Incoming ({n})` · `No relationships mapped`
· `{field}: {source} → {relation} → {target}{suffix}` · `Containment` · `, in the {name} role` · `{key} (not resolved:
this SDD has no type mapping for it)` · `{name} ({key})` · `Saved {member}: {value}` · `Saved thing {member}: {value}` ·
`Attribute: {key}`. No existing text was changed.

### Routine choices (mine, consistent with the direction)

1. **Saved results first.** Order: cards, then the index directly after them, then the history. The direction keeps
   the bottom section "as an index if useful" and fixes no place.
2. **The field prefix is always shown.** The registrar's examples show `Department:` even where the row is unique.
3. **A node is a type mapping, named by its `source.name`,** as the registrar's examples are. `{name} ({key})` is used
   only if two type mappings share a name.
4. **A same-type reference is listed under both `Outgoing` and `Incoming`.** That keeps the agreement rule uniform.
5. **Lists with no rows are not shown.** `No relationships mapped` appears only when both are empty, with nothing added.
6. **Times are shown verbatim,** as in UAT-1 (its choice 1).
7. **`Describes` shows the type mapping's acceptance.** The referent thing's own acceptance and confirmation are in
   the details.
8. **Types in `open` or `retired` get no card.** The SDD holds only their keys, so ends that name them are unresolved.
9. **Full hashes in scene texts are written as `{p}`, `{q}`, `{r}`,** with 8-hex prefixes in prose, per the hash
   citation convention.

### Questions for the registrar (the text follows each recommendation until ruled)

**UAT2-Q1. `, in the manager role`.** The direction's Manager example ends with this phrase. The `Manager:` prefix
already names the field. The phrase adds which end holds the role. The direction does not say whether it is a rule.
- A: the prefix only, with no suffix.
- B (as written): on a reference from a type to itself, `, in the {name} role`, with the field name as held. It reads
  `, in the Manager role`.
- C: as B, but lowercased as in the example. The page would then show a text that no artifact holds, which V-O3's
  grounding does not allow without a new case rule.
- The words gloss the field. They name no role class.
- *Recommended: B.*

**UAT2-Q2. Version-3 and earlier SDDs.** Their views are replayed by pinned engines, and the direction says to
preserve replay behaviour.
- A (as written): those views are unchanged.
- B: add cards and an index from the version-3 SDD's bytes. They have no `things`, so `Describes` would show the class
  alone.
- *Recommended: A.*

**UAT2-Q3. Attribute relations (SDD R-S42).** An attribute's `relation` relates its owning type's referent to the thing
the attribute is about, so it is a relationship between things described. That thing is often no type's referent
(`th:at:…`), so it has no card to link to.
- A (as written): not a row in this update; it is shown as the review shows it. The fixture's SDD has none: the seven
  are its references and containments.
- B: rows for them, which needs a new card for things that are no type's referent.
- *Recommended: A now, and B if UAT shows the need.*

**UAT2-Q4. The draft's relation line.** UAT-1's line `{from} ({fromClass}) — {relation} → {to} ({toClass})` already
names both ends, with their classes. It is not in the saved form.
- A (as written): the draft is unchanged. The direction names the saved view.
- B: give the draft the saved row's form, which restates W-PRO1-Δ32–Δ37.
- *Recommended: A.*

**UAT2-Q5. A line added to the preserved review.** "Preserve the historical prompt/reply review" sits beside "give every
row the same complete … wording and navigation". The bottom section the registrar saw belongs to the review.
- A (as written): each reference and containment item in the review gains its row's text as its first line. Nothing is
  removed or reworded.
- B: leave the review's items as they are. Only the cards and index read fully.
- *Recommended: A.*

None of these changes a mapping's meaning, a decision's scope, attribution, a format, an SDD rule or message, or a
witness outcome. The fixture's `Owner` → `is used by` mapping is quoted as saved, in the scenes and here, and is not
judged.

### What a builder or judge is most likely to misread

1. **Ends are resolved by `source` key only.** Laptop is a Computer too. A lookup by class or label would make the
   `Server` link land on the wrong card.
2. **A saved card is not UAT-1's type card.** It has no `LLM recommends`, `Previous SDD` or `Selected for saving`
   columns, no controls, and no `item` or `type-card` test ids.
3. **The cards and index come from the SDD's bytes, not from the replay.** They are identical with and without review
   details. A review item's line is built from the relation that item shows.
4. **`{at}` is the SDD's own `acceptance.at`** (masked in scenes), not the time of opening or of the save.
5. **`No relationships mapped` is exact,** with no period and no further sentence.
6. **Δ21's save is expected to succeed** (R-S35). If it is refused, that is a finding to report, not a reason to change
   the scene.
7. **The `Owner` row must show `is used by`,** with nothing substituted.

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`.

| Check | Result |
|---|---|
| `citations.mjs` | `ok: 318 cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical` (new pairs among them R-S8, R-S24 and R-S42 with SDD-operator §5, and R-S35 with W-PRJ-Δ21) |
| `registry-check.mjs` | `ok: 557 registry rows recompute …, every "Cited by" cell matches the rule`. The *Cited by* cells of `synthetic-it-assets.json`, `full/prompt.txt`, `full/proposal-valid.txt` and `full/sdd.jsonld` gained W-PRJ-Δ17 and, where cited, W-PRJ-Δ21 |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

## Addendum: UAT-3, merge clarity (2026-12-19)

*Written by Claude, an agent: the SDD spec author's delegate, at the SDD orchestrator's direction for Aaron Damiano,
registrar and product owner.* Worktree `C:/Users/aaron/sdd-wt/m8spec7`, branch `p8-m8spec7`, from `prop-008` at
`8fe51c8`. Not pushed or merged.

**Read.**
- `m8/registrar-direction-2026-12-19b.md` (binding, verbatim: the U4 merge clarity specification from Codex,
  Reviewer, at Aaron Damiano's direction), the UAT-1 approvals (`m8/registrar-direction-2026-12-18.md`, `-18b.md`,
  `-18c.md`), this record's UAT-1 and UAT-2 addenda, and `m8/V3-UAT.md` U4.
- `spec/sdd-operator.md`: PR-O4, PR-O8, CV-O2 (**Things first**, **Where an act on a thing is made**, **Merge with…**
  with the note and Q-M7-3 B, **Split…**, **Reject thing**, **The mapping card**), CV-O3 (the refused-save notice, D3's
  preview, the card's answer 5), RV-O1, RV-O4, V-O1, and the §13 scenes that touch merges (W-PRO8-N, Δ2, Δ14, Δ16–Δ18,
  Δ23, W-PRO1-Δ21, Δ22, Δ28, Δ29, W-PRJ-Δ16) and the UAT-1 scenes W-PRO1-Δ32–Δ37; `harness/UI-CONTRACT.md`.
- `spec/sdd-service.md`: R-S18's order of refusals, R-S38, R-S39 (thing references, F3, the survivor and key rules)
  and W-CS6-Δ103.
- Values: `fixtures/witnesses/minimal/proposal-things.txt`, `fixtures/jira-assets/minimal-organization.json`, and the
  `things`, `mappings` and `open` of `minimal/sdd-merged.jsonld`, `sdd-cc-only.jsonld` and siblings (to check what a
  merged save writes).

I read nothing under `src/`, `site/`, `aids/`, `tools/lib/`, `tools/oracle/` or `harness/` (but `UI-CONTRACT.md`), no
builder record and nothing named `judge*`. One repository-wide text search for the E-ACC-THING-ACT message returned
matching lines from files under `review/proposals/prop-008/judge-m4/` and `m6/judge/`; I opened none of them and used
nothing from them (the message is quoted from W-PRO8-Δ14). I created no fixture; no scene needs one.

### What the text now says

All in `spec/sdd-operator.md`, dated 2026-12-19, with the locators in `harness/UI-CONTRACT.md`, *UAT-3, merge clarity*.

**(a) The planned structure (CV-O2, a new passage after the mapping card).**
- Every thing block of a draft review begins with a compact figure, HTML and CSS (or inline SVG), no external library.
- One thing node, `{label} ({class})`, with `Known from the previous SDD` for a known thing.
- One field node per attribute item shown in the block, with its status, joined to the thing node by a line.
- On the block that shows a merge, the node reads `One planned thing:` and both things' lines; the fields of both
  things hang from it, the block's own thing's first.
- The record type is not a node (its card follows; a node joined to the thing would read as a relation).
- The caption says the figure is planned until a preview would save and every field is selected; the legend says the
  lines add no ontology relation.
- Selecting a field node opens that item's review and focuses the item; selecting the thing node opens the block's
  details. Neither records anything.

**(b) The technical record moves into details.** A thing block's id or key, its class's CURIE and its `From the LLM's
reply` go into the block's details. The merge note's text (Q-M7-3 B, unchanged in rule and wording), the merged-away
thing's proposal and, for the cause in (e), the save check's row go into the merge's details. Notes, pointer texts,
check-report rows, acts and cards stay where they were. PR-O8(a) carries a dated pointer.

**(c) The merge note** is now the merge's place beside the figure (same locator, same **Go to the merge** target). It
shows the merge status, the not-ready text when (e) holds, any other refusal's row as before, **Undo merge** with its
line, and its details. **Undo merge** is the merge's **Clear decision**, relabelled: the same act, scope, attribution
(the name may be empty) and export. Focus moves to the merge note after **Merge**, and to the thing node after
**Undo merge**.

**(d) Merge with…** is titled `Merge {thing} with`. Each choice is labelled by its thing and its fields (and `Known from
the previous SDD`, or `In Reply {h}` when more than one reply section is shown). The dialog says that a shared class
does not make two things one, what the merge will mean for the selected choice, and that merging accepts no mapping.
Ids and keys are in its details. The candidates, **Merge**, **Cancel**, Escape and the act are unchanged.

**(e) A merge not ready to save (CV-O3).** The exact cause: the save check (preview or press) refuses with
E-ACC-THING-ACT, and
- (a) the first act R-S39 refuses, in the save's order (merges in the order made, then splits), is a merge M;
- (b) at least one of M's references is unresolved (R-S39's first key rule): a reply's thing that no mapping accepted
  in this session on that reply names (as `about`, or as the referent of a type accepted from that report), or a known
  thing the save neither carries nor names again;
- (c) neither reference names the referent of a type rejected in this session (F3);
- (d) each unresolved thing could be named by accepting an attribute item not now accepted, whose proposal currently
  shown (the reply its **Accept** takes) gives that thing as `about`.

The fields to review are the items of (d), the thing whose block shows M first. The text appears on M's note (the
save check's row then in M's details), in each card's answer 5 of form (iv) with `Go to the merge`, and in the notice
after a refused press, which keeps the original diagnostic in closed details. Every other refusal keeps its texts.

**(f) The mapping review (CV-O2).** Every mapping item of a draft review keeps in view:
- its title, relation line, outcome and decision;
- the Relation chooser and its notes, and the null-equivalents entry;
- `Decide this {kind} only` with every control, where it was and as it was.

The comparison, the end-type lines, the effect lines and the item's details are in the item's review, a `<details>`
element whose summary is the title. The review is opened by its title, its field node, every `Go to {key}` and **Next
undecided**, and stays open across acts until it is closed. Each control's accessible description names its effect
line. The type card's five answers stay in view; views are unchanged.

**(g) Two texts changed with the relabelling.** The card's note no longer names the block's id (UAT3-Q3), and the
kept-for-acts text names **Undo merge**.

**(h) RV-O1, V-O1, PR-O8, §13, §15 and the status lines.**
- RV-O1 lists every new text.
- V-O1 adds two things to check after every action: each structure's statuses are the items' decisions, and the merge
  explanation is shown exactly when (e) holds, with exactly its fields. Sessions draw merges, decisions, **Reject
  thing**, **Undo merge** and saves around it.
- §13's preamble gives five readings that restate the touched scenes with no outcome changed.
- SDD (`sdd-service.md`) gains a dated note in its status line and §11 saying that nothing of it changes.

### Fixed texts (exact)

- Structure: `Planned structure: the decisions below do not yet support saving it.` · `Structure selected for saving:
  nothing is written until {save}.` · `Each line shows which thing a source field describes. It adds no ontology
  relation.` · `One planned thing:` · `No field about this thing is shown in this section.` · statuses `undecided` ·
  `selected for saving by {name}` · `rejected by {name}` · `carried from the previous SDD` · `carried from the previous
  SDD, reconsidered` · `{type}'s {name}` · field node accessible name `{name}: {status}. Describes {thing}.`
- Merge: `Merge planned: {fields} will describe the same {class}.` · `Merge planned: {fields} will describe the same
  thing.` · `Merge planned: these two proposed things will be one thing.` · `Undo merge` · `Undoes the merge: the two
  things and their fields are shown apart again. Your Accept and Reject decisions on the fields do not change.`
- Not ready: `This merge is not ready to save. Review the {fields} mappings, or undo the merge.` · `This merge is not
  ready to save. Review the {field} mapping, or undo the merge.` · in the notice `Nothing was saved. ` + that text ·
  `Details: the save check's diagnostic`.
- Dialog: `Merge {thing} with` · `Merge only if both are the same thing. Sharing a class alone does not make two
  things the same thing.` · `Fields: {fields}` · `No field is shown with it.` · `In Reply {h}` · `Merging says that
  {this} and {chosen} are the same thing.` · ` {fields} will then describe one thing.` · `Merging accepts no mapping.
  You still decide each field on its own.` · `This thing: {ref}` · `Choice {n}: {ref}` · `{id} of Reply {h}`.
- Changed: `The acts on this thing are on its block, above this card; they are not acts on this card's mappings.`
  (was `The acts on the thing {thing} …`) · `This reply's items are now shown under a later reply. This section stays
  because an act below was made on its things; Undo merge or Clear decision removes that act.` (was `…; Clear decision
  removes that act.`) · `Merge {thing} with` replaces `Merge {id} with`.
- Kept, now in details: `{a} and {b} are to be merged; the key they will be saved as is not yet determined.` · `{a}
  and {b} will be saved as {survivor}.`
- Lists of names are joined `{a} and {b}`, `{a}, {b} and {c}`.

In U4's state these give `Merge planned: Name and Cost Center will describe the same Organization.` and `This merge is
not ready to save. Review the Name and Cost Center mappings, or undo the merge.`

### Scenes

- **New** (W-PRO8, H-O1, `minimal-organization.json` with `minimal/proposal-things.txt`; no fixture):
  - Δ24: two groups before a merge (check 1); selecting opens a review and records nothing.
  - Δ25: the dialog's description, explanation and details; Cancel and Escape (checks 3, 4).
  - Δ26: one planned thing with both fields, the explanation and not-ready text, nothing accepted, no `t1`, `t2`,
    `R-S39` or `E-ACC-…` in view (checks 2, 3, 4).
  - Δ27: Accept and Reject change the nodes, the not-ready text (Name and Cost Center → Cost Center → gone → Cost
    Center), the caption and answer 5 as the preview does; a refused save's notice, its diagnostic and its kept
    decisions; then a save whose one thing is the note's key (checks 5, 6).
  - Δ28: **Undo merge** restores the groups, keeps the decisions, is exported as the merge's Clear decision, and works
    with the name empty (check 7).
  - Δ29: the same by keyboard (check 8).
  - Δ30: the control. W-PRO8-Δ14's F3 refusal, W-PRO1-Δ21 (b)'s other-reply refusal and W-PRO8-Δ1's E-ACC-UNCONFIRMED
    keep their texts, with no not-ready text.
- **Restated** (each with a dated note, no outcome changed): W-PRO8-N, W-PRO8-Δ2, W-PRO8-Δ14, W-PRO8-Δ16, W-PRO8-Δ17,
  W-PRO8-Δ18, W-PRO8-Δ23, W-PRO1-Δ21, W-PRO1-Δ22, W-PRO1-Δ32 and W-PRJ-Δ16. Reading (1) of the preamble also covers,
  with no note, W-PRO1-Δ33–Δ37 and every scene that reads an item's comparison, effect lines or details, or a thing's
  id, class or `From the LLM's reply`.

### Routine choices (mine, consistent with the direction)

1. **Labels as the term list gives them.** The thing node reads `an organizational unit (Organization)`, not the
   direction's informal "Organization described by Name". The direction's two descriptions are each thing with its
   field, which the figure shows as a node and a field node. The reply's labels are grounded (V-O3); invented ones are
   not.
2. **No record-type node** (reason in (a)).
3. **Status words for the nodes.** `selected for saving by {name}`, following UAT-1's "selects", not `Accepted by`.
   The reply hash is left out, to keep the node short.
4. **Field order:** the block's own thing first. That gives the direction's "Name and Cost Center". *Superseded 2026-12-19 by UAT3-B1, settled
   (clarification), below: the order is the merge's, not the block's.*
5. **The not-ready text in answer 5 as well.** It is "the save preview" on a card, and "blocked elsewhere" reads oddly
   on the card inside the merged block.
6. **Go to the merge** does not open the merge's details: the readable reason is outside them.
7. **The thing node opens the thing's details**, the LLM's own proposal for it. The type card is already in view.
8. **The merged-away thing's proposal is in the merge's details**, so the LLM's two things stay visible beside the
   person's plan. Before, it had no place at all.
9. **The kept-for-acts text and the card's note changed** as the relabelling and the "no id in view" check require.
10. **Dialog wording** avoids the word "accepted" (PR-O4(b) forbids it before any act): `You still decide each field on
    its own.`
11. **Undo merge with an empty name** stays enabled, as **Clear decision** is.
12. **`In Reply {h}`** only when more than one reply section is shown. Otherwise two `t1` choices from two replies
    would read alike.
13. **The keyed row.** When (e) holds for a refusal keyed by a known thing, its row goes into the merge's details. It
    stays inside the same block, which RV-O4 (S-Q2) already names.

### Questions for the registrar (the text follows each recommendation until ruled)

**UAT3-Q1. Which items get the closed review.** The direction asks that comparison tables not all be shown at once. The
UAT-1 approved card showed each item's comparison open.
- A: only items inside thing blocks (the U4 path).
- B (as written): every mapping item of a draft review, the Blade Server card's included. Its five answers and the
  blocked item's outcome and recovery stay in view.
- *Recommended: B.* One rule; the card's summary stays visible; it reduces the U1–U3 views as well. U1–U3's texts are
  unchanged but now partly behind the title.

**UAT3-Q2. Where the effect lines go.** UAT-1 D2 put "a fixed line beside each control".
- A: keep them in view beside the controls.
- B (as written): put them in the review, each named as its control's accessible description, with the controls
  staying in view.
- *Recommended: B.* It is the orchestrator's recommendation and the direction's reduction. If UAT finds **Accept**
  pressed without its line, A is a one-line change.

**UAT3-Q3. The type card's note.** `The acts on the thing {thing} …` put the block's id in view. That was a UAT-1 text.
- A: keep it.
- B (as written): `The acts on this thing are on its block, …`.
- C: name the thing as `{label} ({class})`.
- *Recommended: B.* The card stands in the block. W-PRO1-Δ32 is restated.

**UAT3-Q4. Other refusals on a merge.** These are F3 after **Reject thing**, two referents, a chain that names one
thing twice, and an unresolved thing that no **Accept** can name. They keep the visible row with R-S39's message
(accurate, but technical), under the readable merge status.
- A (as written): as now.
- B: give each its own readable text, from R-S39's clauses.
- *Recommended: A now, and B if UAT shows the need.* The direction asks for this text only where its cause is
  established.

**UAT3-Q5. `the same Organization`.** The direction's example ends "the same organization". The page fills `{class}`
with the term-list label, capitalised. A lowercased label is a text no artifact holds (V-O3; compare UAT2-Q1).
- A (as written): the label as given.
- B: a case rule.
- *Recommended: A.*

None of these changes a mapping's meaning, a decision's scope, attribution, a format, an SDD rule or message, or a
witness outcome.

### What a builder or judge is most likely to misread

1. **(e) is narrower than "a merge with nothing accepted".**
   - W-PRO8-Δ14 (F3) and W-PRO1-Δ21 (b) (the Accepts take B) are E-ACC-THING-ACT on a merge and do **not** get the
     text.
   - With Name accepted, the text names Cost Center only.
   - The fields to review are attributes only, never the type.
2. **Undo merge is not a new act.** The export is the Clear decision of the merge, byte for byte as before.
3. **`merge-note` is still the focus target and the row's container.** The note's text moves to `merge-note-text`, in
   its details. A scene's "the note reads" reads that element.
4. **Nothing moves the controls.** Accept, Reject, Clear decision, Keep as carried, Reconsider, the chooser and the
   null-equivalents entry stay in view where they were; only the comparison, effect lines and details close.
5. **An open review must survive re-rendering** after an act or a preview.
6. **The caption's "selected for saving" needs the preview to save *and* every field selected.** A preview that saves
   with a field undecided is still "Planned".
7. **The field node's status is derived, not stored.** It must equal the item's decision text and answer 4.
8. **Δ27's final save** writes one thing, `th:at:Organization/Cost Center` (R-S39 rule (4), as W-PRO8-Δ23 (2)), with
   `open` `["ot:Organization"]`.
9. **Saved SDD view unchanged.** CV-O4's cards and review get no figure, review disclosure or merge status.

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`.

| Check | Result |
|---|---|
| `citations.mjs` | `ok: 330 cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical` (new pairs among them R-S39 with W-PRO8-Δ26, Δ27, Δ30 and SDD-operator §5, and SDD §11 with V-O1 and W-PRO8-Δ24–Δ30) |
| `registry-check.mjs` | `ok: 557 registry rows recompute …, every "Cited by" cell matches the rule`. The *Cited by* cells of `minimal-organization.json`, `minimal/prompt.txt` and `minimal/proposal-things.txt` gained W-PRO8-Δ24 (and `proposal-things.txt` CV-O3) |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

### UAT3-B1, settled (clarification)

*2026-12-19. Written by Claude, an agent, the spec author's delegate, at the direction of the SDD orchestrator (Claude,
an agent), who directed this settlement for Aaron Damiano, registrar and product owner. Worktree `p8-m8spec8`, from
prop-008 `4f4fc2a`.*

**The finding (the builder's UAT3-B1, as the orchestrator stated it).**

- In W-PRO8-Δ27 (2), after **Accept** Name and **Accept** Cost Center, the merge is determined and t2 survives (SDD
  R-S39 rule (4)).
- The page shows a determined merge on its survivor's block (Q-M8-2, unruled), so the merge moves from t1's block to
  t2's.
- The order clause put "the block's own thing first". On t2's block the status therefore read `Merge planned: Cost
  Center and Name will describe the same Organization.`
- Δ27 (2) expects the status unchanged: `Name and Cost Center`.

The text contradicted itself as soon as the block that shows a merge changed.

**The orchestrator's direction.** Order by the merge, not by the block that currently shows it, so the explanation
does not change order while the reviewer decides fields. Fix one stable order and define it precisely, including
chains of merges and known things. Keep Q-M8-2 unruled.

**The rule, as CV-O2 *The planned structure*, Order, now reads (exact text, after its dated note):**

> A merge M has a **thing order**: the group of the thing chosen in M's dialog, then the group of the thing whose
> **Merge with…** was pressed for M, a thing already listed not listed again. Each of the two is the thing M's act
> names (a reply's thing by its report and id, a known thing by its key). A thing's **group** is the thing order of
> the latest merge made before M, and not undone, whose thing order holds it; with no such merge, the thing alone. A
> thing order therefore depends only on the merges made and not undone, in the order made: no Accept, Reject or other
> decision, no survivor, no save and no block that shows the merge changes it, and no merge made after M changes M's;
> undoing an earlier merge takes that merge's things out of it. M's **field order** is, for each thing of its thing
> order in turn, the attribute items about it (by the `about` of the proposal currently shown for each, before a
> merge re-points it), in skeleton order: CV-O2's within-thing order. A block's **thing order** is that of the latest
> merge, made and not undone, whose thing order holds the block's thing; with none, the block's thing alone. The
> block's field nodes are its attribute items in that order's field order. The same orders give the merge status's
> `{fields}`, CV-O3's fields to review and the dialog's effect text (below). In U4's merge (**Merge with…** pressed on
> t2, t1 chosen) the thing order is t1, t2 and the field order Name, Cost Center, whatever the survivor and whichever
> block shows it.

**What it governs.**

- The figure's field nodes on a block that holds a merge's things.
- The thing node's lines. These had to follow the same order:
  - a field node's accessible name ends `Describes {thing}`, where `{thing}` is the thing node's *first* line;
  - under the old clause, both that name and the first line would have changed when the merge moved to t2's block.
  - The lines now read `One planned thing:` and then one line per thing of the block's thing order. For U4 that is
    t1, then t2, as W-PRO8-Δ26 states.
- The merge status: `{fields}` remains "the figure's field nodes in its order", and that order is now the merge's.
- CV-O3's fields to review: the items of (d), in M's field order. This replaces "those of the thing whose block shows
  M first".
- The Merge dialog's effect text: the field order the merge would have if **Merge** were pressed now. That is the
  chosen thing's group, then this thing's. It replaces "the order of their blocks on the page".
  - The choice's own `Fields:` line is unchanged: its fields are listed in skeleton order.

**Chains and known things.**

- A thing's group is found through the latest earlier merge, not undone, whose thing order *holds* it. It is not
  found through the merge that named it. So a later merge that names a thing merged away earlier still gets that
  thing's whole current group. Example: M1 joins a and s, M2 joins s and d, then M3 names a; M3 gets M2's order,
  which holds d.
- A known thing is one more thing, named by its key, and it gets no special place in the order.
- A thing named twice is listed once, at its first place.
- Undoing an earlier merge recomputes the orders of later merges without it.
- A block that holds no merge's things uses its own thing alone. That is the earlier rule for unmerged blocks.

**Scenes.**

- W-PRO8-Δ27 is restated in the dated style.
  - In (2) and (4), whichever block shows the merge, the thing node reads t1's line and then t2's. The field nodes
    read `Name` then `Cost Center`.
  - "The merge status is unchanged" reads exactly `Merge planned: Name and Cost Center will describe the same
    Organization.`
  - The scene does not judge which block shows the merge in (2) (Q-M8-2).
  - In (3), "still on t1's block" judges (3)'s state only: the survivor is undetermined again there.
  - Δ27 (2) holds as written. The restatement adds the structure's order, which the rule gives. No stated outcome
    changes.
- W-PRO8-Δ25, Δ26, Δ29 and Δ30 (a) are unchanged and still hold. In each, t2 is pressed and t1 chosen, so the order is
  Name, Cost Center and t1's line comes first. Δ29's `Describes an organizational unit (Organization).` keeps t1 as
  the first line.
- W-PRO8-Δ28 and Δ30 (b) and (c) are unaffected. After the undo in Δ28 the blocks are apart; Δ30 (b) has no field;
  Δ30 (c) has no merge.
- No other scene judges the order of a merged figure or a merge's field list.

**Other edits.**

- CV-O2: the thing-node clause, Order, the merge status's `{fields}` and the dialog's effect `{fields}`.
- CV-O3: the fields to review.
- V-O1: a block that shows a merge has its thing order in its node. No Accept, Reject or **Clear decision** on a field,
  no change of survivor and no save changes the order, whichever block shows the merge.
- The Status line and the §15 UAT-3 entry each have a dated sentence.
- `harness/UI-CONTRACT.md`: `structure-thing` has one line per thing of the block's thing order, replacing "the
  block's thing first"; `structure-field` uses the field order of the block's thing order.

**No escalation.**

- This is presentation order only. No act, act scope, attribution, mapping meaning, format, SDD rule, code or message
  changes.
- No witness outcome a scene states changes.
- Q-M8-2 is untouched.
- The direction's example order, chosen thing's fields first and then the pressed thing's, is used as given. The only
  additions are the definitions it asked for: chains through groups, known things by key, duplicates, and undo.

**Tool results (UAT3-B1).** Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`
(neither changed a table).

| Check | Result |
|---|---|
| `citations.mjs` | `ok: 330 cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical` |
| `registry-check.mjs` | `ok: 557 registry rows recompute (current and superseded), the term-list hash matches, all 555 governed files are listed, every cited prefix resolves, every "Cited by" cell matches the rule` |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

## Addendum: the registrar's decision round of 2026-12-20

*Written by Claude, an agent: the SDD spec author's delegate, at the SDD orchestrator's direction for Aaron Damiano,
registrar and product owner.* Worktree `C:/Users/aaron/sdd-wt/m8spec9`, branch `p8-m8spec9`, from `prop-008` at
`53af0ed`. Not pushed or merged. Prop-008's merge and release approval remain held.

**Read.**
- `m8/registrar-direction-2026-12-20b.md` (binding, verbatim), `m8/ISSUES.md` §1 *Open questions* and §3, and
  `m8/V3-UAT.md` U1–U5 and its known issues.
- Each question's options: `m7/spec-open-questions.md` (Q-M8-3, Q-M8-4, Q-M8-6 to Q-M8-8, Q-M8-13) and this record's
  UAT-2 and UAT-3 questions.
- From `m8/judge.md`, only the *Task Z* section's Z6 (Z-Q1 to Z-Q4), as the brief allowed.
- `spec/sdd-operator.md` (CV-O1 to CV-O4, RV-O1, V-O1, §13, §15), `spec/sdd-service.md` (R-S39, W-CS4-Δ39, W-CS6-Δ25,
  Δ29, Δ48–Δ50, Δ62, Δ97, Δ98), `harness/UI-CONTRACT.md`.
- Fixture values: the `minimal/` replies, prompts and SDDs that the new scenes use, and the sha256 of each
  `minimal-organization*.json` (to confirm that `minimal/sdd-things.jsonld` was made from `minimal-organization.json`).

I read nothing under `src/`, `site/`, `aids/`, `tools/lib/`, `tools/oracle/` or `harness/` (but `UI-CONTRACT.md`), no
builder record, and nothing named `judge*` except that one section. I created no fixture.

**P-Q1, Y-Q1 and V-Q1 are defined only in the judge's records**, which I may not read. I wrote P-Q1 from its row in
`m8/ISSUES.md` (§1 and §3). I wrote Y-Q1 from the direction's own words ("splits apply in the order made"). V-Q1 I
recorded as approved, with no text of mine: see question 1.

### What the text now says, ruling by ruling

1. **Q-M8-6, C** (CV-O2, *Reject thing's scope*, new paragraph **Reject thing follows what would be saved**).
   - (b) reaches exactly the attributes that a save made now would write about T, or about a thing merged into T.
   - An attribute decided in this session counts by the reply it was decided on. So an acceptance that maps the
     attribute to another thing is never reached.
   - A carried attribute with no decision counts by its carried record, whatever a covering reply proposes. That is
     the direction's "a new proposal alone does not replace a carried acceptance".
   - A carried attribute that a merge or split reopens is written open, and (b) does not reach it. That follows from
     "what would actually be saved" together with Q-M8-13.
2. **Q-M8-8, A**: (a) and (c) reach a type whose effective referent is a thing merged into T.
3. **Q-M8-4, A** (CV-O2, *Relation*): a type's current `referentClass` is that of the proposal shown for it, the
   effective referent's.
   - The one state that changes: a reconsidered carried type, with no decision and no covering reply, now gives its
     carried record's class instead of no domain side.
4. **Q-M8-7, A** (CV-O2, after the per-merge clarification).
   - A known survivor's block that holds one merge's note and points to another is an ordinary block of its section,
     with its acts. "Offers no act of its own" applies only to a block that is nothing but a pointer.
   - A confirmation of that survivor is shown only where its **Confirm assessed** was made. Every other block of it says
     (iii)'s pointer.
   - This applies only to a known survivor of merges made in two sections. A merge made in one section keeps "alone
     holds … any confirmation of either thing" (W-PRO8-Δ16 is unchanged).
5. **Q-M8-13, A, merges and splits** (CV-O3, new paragraph **A carried item that a merge or split reopens**, replacing
   N-Q1's open sentence; CV-O3's "carried record byte-identical" gains its exception).
   - **Reopened** means: a carried item with no decision whose carried record R-S39 would move to `open`, because a
     determined merge takes its thing away or a split moves it.
   - While an item is reopened, the page shows it in four places:
     - its decision text reads `Open after the merge: …` or `Open after the split: …`;
     - its `Selected for saving` cells read `Nothing selected.` with `The carried value is not saved after the …`;
     - its field node reads `open after the merge` or `open after the split`;
     - while the preview would save, its outcome reads `If saved now, this {kind} is listed as open.`
   - It counts as open for **Build prompt**, and the stale-prompts text covers it.
   - Undo (**Undo merge**, or **Clear decision** on the split) restores its carried status when it has no decision.
   - No acceptance is invented or transferred. The previous record's `acceptance.by` is quoted only as history.
6. **Q-M8-3, A** (SDD R-S39 *Construction*): it now says outright that a rejected type takes the referent that any
   supplied reply gives it. The new CLI witness is SDD W-CS6-Δ107; the page scene is W-PRO1-Δ38.
7. **P-Q1** (CV-O2, *The merge, in the primary view*, after **Undo merge**).
   - **Undo merge** is **present and disabled** while a split **depends on** the merge.
   - Depends on: the split stands, was made after the merge, and moved an attribute that the merge brought to the
     thing it splits. That is judged by the UAT3-B1 groups: were the merge undone, the attribute's thing and the
     split's thing would be in different groups.
   - After the effect line, the note shows `This merge cannot be undone while the split that moved {fields} stands.
     Clear decision on that split first, then Undo merge.` with `Go to the split`. The text is the button's accessible
     description.
   - I chose present and disabled rather than absent. The control stays where the person learned to find it, and the
     reason sits beside it, as with the disabled controls under an empty **Your name**.
8. **Y-Q1, A** (CV-O3): the page gives the splits in the order made. A refusal names the first failing split in that
   order. R-S39 already applies splits in array order.
9. **V-Q1** is approved as an extension of the existing saved-view checks. No text of mine changes (question 1).
10. **Confirmed as recommended and built:**
    - UAT2-Q1 B, Q2 A, Q3 A, Q4 A, Q5 A;
    - UAT3-Q1 B, Q2 B, Q3 B, Q4 A, Q5 A;
    - Z-Q1 A, Z-Q2 A (CV-O2 now says the thing node focuses the details' `<summary>`), Z-Q3 A (CV-O3: "two of the
      fields listed"), Z-Q4 A (CV-O3 (d): only reply proposals count).
11. **UAT2-Q3, the limitation** (CV-O4): the saved SDD keeps every attribute `relation`; the cards and the index do not
    show it; the view shows it only in the review.
12. **Backlog** (SDD-operator §15 and SDD §11), not in this release:
    - merge-label editing (R-S39 keeps the survivor's label);
    - observation A's wording (an SDD message change);
    - observation B's layout;
    - `a`/`an`;
    - O-Q1, P-Q2 and AM-Q1;
    - the routine Q-M8 items (Q-M8-1, Q-M8-2, Q-M8-5, Q-M8-9 to Q-M8-12), which stay as the text now reads them.

The texts are in RV-O1; the locators are in the UI contract's new section *The registrar's decision round of
2026-12-20*. It covers:
- `data-reopened`, the cells, the node status and the outcome;
- `undo-merge-blocked`, with its link and the `disabled` attribute;
- Z-Q2's focus target.

### New scenes, for the judge (fixtures: issued files only)

| Scene | Ruling | Fixtures | Controls asserted |
|---|---|---|---|
| W-PRO8-Δ31 | Q-M8-6 C, state 1: an acceptance about another thing is kept | `minimal/sdd-things.jsonld`, `minimal-organization-v2.json`, `prompt-org-name-cc-known.txt`, `proposal-org-name-cc-known-a.txt` | Reject thing on the known block; the save is expected to succeed |
| W-PRO8-Δ32 | Q-M8-6 C, state 2: a carried attribute that a reply proposes elsewhere is reached; the E-ACC-ABOUT hint holds | as Δ31 | E-ACC-ABOUT row and hint; acts in key order |
| W-PRO8-Δ33 | Q-M8-13 A, merge: text, cells, node, preview outcome, save writes it open; (b) Undo restores; (c) a decision made meanwhile is kept | `minimal/sdd-things.jsonld`, `minimal-organization.json`, `prompt-cost-center.txt`, `proposal-cost-center.txt` (W-CS6-Δ25's inputs) | **Accept** and **Reject** present and enabled on the reopened item |
| W-PRO8-Δ34 | Q-M8-13 A, split: a carried, not reconsidered item is reopened, the stale-prompts text appears, **Build prompt** includes it, and Clear decision on the split restores it | as Δ33 | **Undo merge** present and enabled (control for P-Q1) |
| W-PRO8-Δ35 | P-Q1: **Undo merge** present and disabled, with text and link; (b) a non-dependent split leaves it enabled | `minimal/proposal-things.txt` | disabled, then enabled after the split's Clear decision |
| W-PRO8-Δ36 | Q-M8-4 A: the chooser is unchanged by reconsidering an uncovered type | as Δ33 | chooser options and group counts compared before and after |
| W-PRO8-Δ37 | Q-M8-7 A, acts: both blocks of a known survivor of two merges offer **Merge with…** and **Reject thing**, present and enabled; Reject thing from either gives the same acts | `minimal/sdd-things.jsonld`, `minimal-organization-v2.json`, `prompt-org-cc-known.txt`, `proposal-org-cc-new.txt`, `proposal-org-cc-known.txt` | pointer-only block: acts absent; **Confirm assessed** absent (not information content) |
| W-PRO8-Δ38 | Q-M8-8 A: Reject thing reaches the type through a merge of two proposed referents, whichever block shows it (Q-M8-2 untouched) | `minimal/proposal-things.txt`, `proposal-things-mappings-first.txt` | Reject thing on the block that shows the merge |
| W-PRO1-Δ38 | Q-M8-3 A, on the page | as Δ38 | the refusal, then recovery by Reject thing |
| SDD W-CS6-Δ107 | Q-M8-3 A, the CLI | `check-report-things.jsonld` and its paste, and B's report written by C-S4 at the run (W-CS4-Δ39) | exit codes and the refusal key |

**No issued scene is restated.** I checked every scene that combines a previous SDD with **Reject thing**, a merge or
a split:
- W-PRO8-Δ7, Δ12, Δ13 and Δ21: each carried attribute they reach is covered by no reply, or its carried record
  already counts as about T.
- W-PRO8-Δ22: Name is accepted about the thing Reject thing is pressed on.
- W-PRO8-Δ16 to Δ19: Cost Center is changed, so not carried, in `minimal-organization-v2.json`, and Name is about the
  survivor.
- W-PRO8-Δ28 and Δ29 undo merges with no split.

**A fixture is needed for one point, and I stopped there.** Q-M8-7's confirmation placement needs a known survivor,
classed as information content, of merges made in two sections. No issued reply gives a second section a thing that
such a survivor keeps.
- **What it needs:** two validated replies to `minimal/prompt-org-cc-ice.txt` (previous SDD
  `minimal/sdd-thing-ice.jsonld`, schema `minimal-organization-v2.json`), each with a new thing that is no type's
  referent. For example, `minimal/proposal-org-new-cc-ice-a.txt` plus a thing t2, `cco:ont00000965`, evidence
  `["at:Organization/Cost Center"]`, which a merge with the known `th:at:Organization/Cost Center` would give way to
  (SDD R-S39 rule (2)).
- **What the scene would then judge:** Confirm assessed on that survivor in section A, merges in A and B, then the
  confirmation shown only in A, and B's block saying `The confirmation of … is on its block in Reply {hA}.`

### What V-O1 now judges (its 2026-12-20 sentence)

1. Reject thing's scope as ruled (Q-M8-6 C, Q-M8-8 A), with no E-ACC-ABOUT left on an attribute it reached.
2. The chooser by the effective referent's class (Q-M8-4).
3. The acts and the single confirmation of a known survivor of merges in two sections (Q-M8-7).
4. Reopened items (Q-M8-13):
   - the text exactly while reopened, with the cells, node and outcome agreeing;
   - saved in `open` (the v0.10 "byte-identical" clause excepts them);
   - in the next `--keys`;
   - restored by the undo;
   - no attribution given.
5. **Undo merge** disabled exactly while a split depends on it (P-Q1).
6. Splits saved in the order made (Y-Q1).
7. Z-Q2 to Z-Q4, judging A only. Until now the harness admitted either outcome on these.

### What reaches the CLI, the SDD output, the prompt bytes and the witnesses

- **CLI and SDD output: no change.**
  - Q-M8-3 states what the CLI does. W-CS6-Δ107 is a new witness with no new file.
  - Q-M8-13 keeps R-S39, and W-CS6-Δ48 to Δ50 are unchanged.
  - Y-Q1 is R-S39's array order.
- **The page's saved SDDs change in one way: a different decision.** Under Q-M8-6 C, **Reject thing** no longer
  rejects an acceptance that maps the attribute to another thing. A session in that state now saves that acceptance
  where the old page saved the attribute open.
- **Prompt bytes: the page's prompt changes in one state, and no issued witness changes.**
  - The state: a carried, not reconsidered item reopened by a merge or split. The page now passes its key in `--keys`.
  - So **Build prompt** in that state writes a prompt with one more DATA line than today's page would. It is the C-S3
    prompt for those keys.
  - No issued prompt witness is made in such a state. `minimal/prompt-cost-center.txt`, which W-PRO8-Δ33 uses, is
    built before the merge.
  - W-PRO8-Δ34's second prompt is compared with C-S3's output for the two keys, not with an issued file.
  - A reconsidered item reopened by a merge was already open for the prompt.
- **Witness files: none change.** `witness-check.mjs` passes as before (261 files).

### U1–U5 (`m8/V3-UAT.md`), step by step

| Step | Can a ruling reach it? |
|---|---|
| U1.1 | No: no previous SDD, no act |
| U1.2 | No: the rerun opens; no type is reconsidered yet |
| U1.3 | No. After **Reconsider** `ot:Organization` and before the paste, the type is reconsidered and uncovered (Q-M8-4's state), but no attribute has a **Relation** chooser then: Cost Center has no proposal until the reply, so nothing in view changes. After the paste the reply covers the type |
| U1.4, U2.1–U2.4 | No: Accept, save and the saved view; no merge, split or Reject thing |
| U3.1–U3.8 | No. Reconsider of `ot:Server` is covered by the reply at once; the containment's recovery and Clear decision are unchanged; no merge, split or Reject thing |
| U4.1–U4.6 | No: no previous SDD, so no carried item (Q-M8-13 and Q-M8-6 do not arise); no split stands when **Undo merge** is pressed in step 6 (P-Q1); the merge is in one section (Q-M8-7) |
| U4.7–U4.8 | No: Split then Reject thing on `full/proposal-things.txt` with no previous SDD; Reject thing on t11 reaches what it did (no carried item; the type is not merged) |
| U5.1–U5.8 | No: the saved view is unchanged; the limitation is recorded, not changed |

**No retest is needed.** Aaron's U4 and U5 passes stand.

`m8/V3-UAT.md`'s known issues now need updating; that is the orchestrator's document, so I have not edited it:
- the first bullet says that the page claims the carried acceptance will be saved (Q-M8-13);
- the P-Q1 bullet.

### Routine choices (mine, consistent with the direction)

1. **No reopening while the survivor is undetermined.** A merge with an undetermined survivor reopens nothing: the save
   is then refused anyway, and no one can say which thing is taken away.
2. **Accept all leaves reopened items alone.** **Accept all N validated** neither counts nor takes a reopened item, as
   for any carried item (PR-O1(a)).
3. **The reopen texts name things readably.** They use `{label} ({class})`, as UAT-3 does, so that no id appears in
   view.
4. **The merge text takes precedence.** When a merge and a split both reopen an item, the merge text is shown.
5. **The text names only the first dependent split.** When several splits depend on a merge, P-Q1's text names the
   first in the order made; its `Go to the split` reaches that split.

### Questions (the text follows my recommendation in each until ruled)

1. **V-Q1's content.** V-Q1 is defined in the judge's record, which I may not read, so this text says only that it is
   approved.
   - A: the judge's harness carries it, and no spec text changes.
   - B: the orchestrator sends me its wording to add to V-O3's saved-view clause.
   - *Recommended: A*, since the direction calls it an extension of the existing checks.
2. **R_B in W-CS6-Δ107.** B's CheckReport is written by C-S4 at the run (W-CS4-Δ39), not issued.
   - A: keep it so.
   - B: the generator issues `minimal/check-report-things-mappings-first.jsonld`.
   - *Recommended: A*. W-CS4-Δ39 already fixes its bytes, as `check-report-things.jsonld` but for `proposalSha256`.
3. **The Q-M8-7 confirmation scene.** It needs the fixture named above.
   - A: issue it and add the scene in the next round.
   - B: leave the placement judged by V-O1 alone.
   - *Recommended: A*, since the page changes there (J-M8-5's state).
4. **Reject thing and reopened items (a consequence of Q-M8-6 C with Q-M8-13 A).** Take a carried attribute about a
   known thing that a determined merge takes into T. Until now **Reject thing** on T reached it, through the
   membership. Now it does not, since the save writes it open.
   - A: as written.
   - B: still reach it, and reject it.
   - *Recommended: A*: it is what would actually be saved, and rejecting it changes nothing that is saved.

None of these changes a mapping's meaning, attribution, a format, an SDD rule or message, or an issued witness's
outcome.

### Tool results

Run after `node tools/citations.mjs --write` and `node tools/registry-check.mjs --write`.

| Check | Result |
|---|---|
| `citations.mjs` | `ok: 344 cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical` (up from 330: the new scenes' citations of R-S35, R-S39, R-S42 and C-S3, and W-CS6-Δ107's of SDD-operator W-PRO1-Δ38) |
| `registry-check.mjs` | `ok: 557 registry rows recompute (current and superseded), the term-list hash matches, all 555 governed files are listed, every cited prefix resolves, every "Cited by" cell matches the rule` (the *Cited by* cells of the fixtures the new scenes use gained them) |
| `witness-check.mjs` | `ok: 261 witness files, 5409 embedded digests; …; 30 prompts obey R-S11` |

### The orchestrator's settlement of the delegate's four questions (2026-12-20)

By the SDD orchestrator (Claude, an agent, at Aaron Damiano's direction). These are routine, within the direction of
2026-12-20 (second). Each one follows the delegate's recommendation or the direction's own wording:
1. **V-Q1's wording: A.** It stays in the judge's harness, as an extension of the existing saved-view checks. There is
   no spec text.
2. **R_B in W-CS6-Δ107: A.** It is written by C-S4 at the run. W-CS4-Δ39 already fixes its bytes.
3. **The Q-M8-7 confirmation scene: neither A nor B as offered.** The judge writes the scene with its replies built
   in the scene from the CLI's skeleton, as it did for J-M8-15 (judge §AH). No fixture is issued, and the scene is
   independent of V-O1.
4. **Reject thing and a carried attribute reopened by a determined merge: A.** It is written open, so Reject thing
   does not reach it. This is what "Reject thing follows what would actually be saved" requires.

### Second settlement (builder and judge questions, 2026-12-20)

By Claude, an agent, the SDD spec author's delegate, at the SDD orchestrator's direction (the orchestrator is also
Claude, an agent) for Aaron Damiano, registrar and product owner. Eleven questions on the decision-round text, raised
independently by the builder (1 to 5) and the judge (AN-Q1 to AN-Q9). Each is settled from the direction of 2026-12-20
or from the text; none needs a product choice the direction leaves open, so none is put to the registrar. Every ruling
is in `spec/sdd-operator.md` with a dated note "2026-12-20, second settlement, S{n}".

1. **S1 (builder 1 = AN-Q1), W-PRO8-Δ34: A.** **Split…**'s "those attributes" are the attribute items its block
   shows. An item is shown exactly once, and a carried item that no reply covers is shown under `Carried from the
   previous SDD`, in no block, so Split cannot list it. Under B a split would move an item that the page shows nowhere
   near the split. CV-O2 **Split…** clarified. Δ34 is restated on issued fixtures (`minimal/sdd.jsonld`,
   `minimal/prompt-chain.txt`, `minimal/proposal-chain.txt`, as in W-PRO8-Δ11). Name is reconsidered and covered,
   so it is in the known block `ot:Organization`. Cost Center is accepted on t1, and t1 is merged into
   `ot:Organization`, so the block holds two attributes. Splitting Name reopens it: its carried record is about
   `ot:Organization` and it has no decision (SDD R-S39, as in W-CS6-Δ50). Part (b) adds **Keep as carried**, the
   reopened **Reconsider** line, and **Build prompt** before and after clearing the split.
2. **S2 (builder 2 = AN-Q2), W-PRO8-Δ38: A, the page is at fault.** The text decides it. The dialog lists "the
   other things of the review", and UAT-3 labels a reply's thing with `In Reply {h}` "while more than one reply section
   is shown". That label has no use unless choices come from other sections. CV-O2 **Merge with…, readable**
   clarified: the choices are the things of every shown section, except the block's own thing and any thing merged
   away. Δ38's steps are unchanged, with a dated note.
3. **S3 (builder 3 = AN-Q5): A, not reached.** The direction decides it: Reject thing "follows what would actually be
   saved", and a reopened attribute is saved in `open`, about no thing. The Task J clarification of 2026-12-14 ("the
   split's block reaches it instead") is retired for a moved carried attribute with no decision. It still holds for a
   moved attribute with a decision in this session, which a save writes about the split's new thing.
4. **S4 (builder 4): B, reopened forms.** "Stays selected" breaks V-O1 (4) and Q-M8-13's "clearly show". Withholding
   the acts (A) would take away acts the text offers, and they still matter: each one changes what the item becomes
   once the merge is undone or the split cleared. **Clear decision** had the same defect: on a carried item whose
   clearing would leave it reopened, its line said that the carried value "is selected again". It gets reopened forms
   too. The exact texts are below.
5. **S5 (builder 5): B, carried value until determined.** The text already decides it. Under an undetermined merge
   the item "is not reopened and keeps its carried text", and the cell rule for a carried item with no decision shows
   its carried value. Clarified in CV-O3 and in the cell rule. The page's `Nothing selected.` is at fault.
6. **S6 (AN-Q3): A, as scripted.** Placement (iii) follows where each act was made and which block shows each merge
   (CV-O2's as-proposed rule while the survivor is undetermined). It never follows what a save would write. This is
   consistent with S5: the survivor's determination governs only what a save made now writes (the note's key, and
   whether an item is reopened), and placement is not one of those.
7. **S7 (AN-Q4): B, in skeleton order.** The order is the same as the merge status's `{fields}` and the dialog's
   `Fields:`, whatever order the boxes were checked in. The splits themselves are still taken in the order made
   (Y-Q1).
8. **S8 (AN-Q6): yes.** The text decides it: a reopened item "counts as open for Build prompt (C-S3 `--keys`), as a
   reconsidered item does", and a reconsidered key counts whether or not a reply covers it. Stated outright. Δ34 (b)
   judges it.
9. **S9 (AN-Q7): B under another name, A under the same name on the same reply.** The text decides it: Reject thing's
   acts are per-item Rejects, and CV-O2 (2026-12-12) says that a repeated Reject "by the same name on the same reply,
   changes nothing; with another name, it is a new decision". Stated in Reject thing's scope. The unchanged case
   records no act.
10. **S10 (AN-Q8): B, the clause narrowed.** A (write it open) would overturn the ruling of 2026-12-13 that such an
    item "is saved as carried until it is decided". It would also drop a carried acceptance on an act that gave no
    reply for it, against Q-M8-6 C ("a new proposal alone does not replace a carried acceptance"). Q-M8-13 reopens
    only through a merge or split. The clause now says that reaching an attribute is not resolving it. V-O1 (1) said
    "no save … is refused E-ACC-ABOUT on an attribute (b) reached". It is corrected to the attributes a reply covers.
11. **S11 (AN-Q9): fixed text.** The existing checks decide it. The saved row's `{relation}` reads `No relation` as
    RV-O1's text, not as a quoted element (the term list holds no label for it). The row's details read
    `Saved relation: sdd:NoRelation (No relation)`, with the CURIE quoted and `No relation` not, as clarified on
    S-Q1 (2026-12-18).

**Exact new texts** (RV-O1; CV-O2 **Controls and effect lines**). In each pair below, the first line is for a reopened
item that a merge reopens, and the second for one that a split reopens.

- **Reconsider**:
  - `Marks this {kind} for a new decision. Nothing changes while the merge stands: {save} lists this {kind} as open. If the merge is undone before you decide, the carried value is what will be saved unless you decide again, and the next Build prompt includes it.`
  - `Marks this {kind} for a new decision. Nothing changes while the split stands: {save} lists this {kind} as open. If the split is cleared before you decide, the carried value is what will be saved unless you decide again, and the next Build prompt includes it.`
- **Keep as carried**:
  - `Stops reconsidering. Nothing changes while the merge stands: {save} lists this {kind} as open, and the next Build prompt includes it. If the merge is undone before you decide, the carried value, with its acceptance, is saved again.`
  - `Stops reconsidering. Nothing changes while the split stands: {save} lists this {kind} as open, and the next Build prompt includes it. If the split is cleared before you decide, the carried value, with its acceptance, is saved again.`
- **Clear decision**, on a carried item whose clearing would leave it reopened:
  - `Undoes your decision in this session. While the merge stands, the carried value is not saved: {save} lists this {kind} as open.`
  - `Undoes your decision in this session. While the split stands, the carried value is not saved: {save} lists this {kind} as open.`

**What changed.**

- In `spec/sdd-operator.md`:
  - CV-O2: **Split…** (S1); **Merge with…, readable** (S2); Reject thing's scope (S9), the Task J clarification
    (S3), and **Reject thing follows what would be saved** (S10); the Q-M8-7 ruling (S6); the cell rule (S5);
    **Controls and effect lines** (S4); P-Q1's `{fields}` (S7).
  - CV-O3: the reopened paragraph's undetermined sentence (S5) and its **Build prompt** bullet (S8).
  - CV-O4: the relationship row's `{relation}` (S11).
  - RV-O1 (the six lines); V-O1's 2026-12-20 sentence, (1) and (4); the status line; §15.
  - W-PRO8-Δ34 restated; W-PRO8-Δ38 noted, with its steps unchanged.
- In `harness/UI-CONTRACT.md`, the decision-round section has two new rows: the reopened effect lines (S4), and an
  item under an undetermined merge (S5).
- Unchanged: no SDD output, CLI behaviour, witness or issued prompt changes, and no fixture is made. Δ34 uses issued
  files only.

**Noticed, not settled (for the orchestrator).** The text does not make **Split…** check that a listed attribute is
about the block's thing in the save. Take a covered carried attribute with no decision whose carried record is about
another thing, for example Name in W-PRO8-Δ19's setup. A reply shows it in the block of a thing it proposes, so S1's
reading lists it there. But SDD R-S39 requires a split's attributes to be "about the thing in the SDD being written",
so a save would refuse E-ACC-THING-ACT. No scene reaches this. It sits beside Q-M8-6 C (what a save writes decides
"about"), and it is not raised here as a registrar question.

**Tool results.** `node tools/citations.mjs`: ok, 344 cross-document citations. `node tools/registry-check.mjs`: ok,
557 rows; `--write` updated the "Cited by" cells of `spec/sdd-service.md` for Δ34's new fixtures, and C-S3 is no
longer cited by Δ34. `node tools/witness-check.mjs`: ok, 261 files and 5409 digests.

### Third settlement (judge questions AO-Q1 and AO-F1, 2026-12-20)

By Claude, an agent, the SDD spec author's delegate, at the SDD orchestrator's direction (the orchestrator is also
Claude, an agent) for Aaron Damiano, registrar and product owner. The text decides both questions, so neither needs a
product choice or goes to the registrar. Each ruling is in `spec/sdd-operator.md` with a dated note "2026-12-20, third
settlement".

1. **T1 (AO-Q1): a new decision, with an act and the click's time. The page is right.**
   - CV-O2's rule (2026-12-12) lets a repeat change nothing only "by the same name on the same reply". The reply is a
     condition of its own, or the words "on the same reply" would do nothing.
   - A rejected item shows the latest validated reply that covers it, and "an act on it takes that reply". So a
     Reject by the same name on a rejected item, when that reply is not the one it was rejected on, is not a repeat.
     It is a new decision on that reply, with the time of the click, and it is recorded as an act.
   - The decision text reads the same either way.
   - Reject thing's per-item rejects follow the same rule (S9 extended).
   - An accepted item always takes the reply it was accepted on, so an Accept never meets this case.
   - Clarified in CV-O2's repeat rule and in S9's sentence.
2. **T2 (AO-F1): the clear-split act names `t4` by its report and id. The page is at fault, and the check is right.**
   - The UI contract's *Acts exported* row says that "a **Clear decision** entry names the act it clears".
   - The Split act names its thing as made: a reply's thing by its report and id, a known thing by its key. The text
     names things this way for every act. CV-O2 says that "an act on an earlier reply's thing stays on that thing and
     names that reply's report", and CV-O2's **Order** says the same of a merge's things. Nothing in the text renames
     an act's thing after a later act. A thing order "depends only on the merges made and not undone, in the order
     made".
   - Q-M8-11 (recommendation A, as built) is about something else. It asks which thing the `Split from {id}` label
     names, and which thing SDD R-S39 moves the attributes from in a save. It does not touch the record of the acts.
     It stays as it reads, as the decision round left it.
   - Clarified after CV-O2 **Split…**'s Q-M8-11 note: the acts exported, like the split's attributes, its Clear
     decision and what is saved, do not depend on that label.
   - No scene in the text draws this case, and none is added. The judge's check stands as written.

**Changed text.** In `spec/sdd-operator.md`: the repeat rule and Reject thing's scope (S9's sentence) in CV-O2 (T1);
CV-O2 **Split…** (T2); the status line; §15. The UI contract, the SDD service text, the witnesses and the fixtures are
unchanged.

**Tool results.** `node tools/citations.mjs`: ok, 344 citations. `node tools/registry-check.mjs`: ok, 557 rows, with
no cell changed. `node tools/witness-check.mjs`: ok, 261 files and 5409 digests.

### Fourth settlement (2026-12-21)

By Claude, an agent, the SDD spec author's delegate, at the SDD orchestrator's direction (the orchestrator is also
Claude, an agent) for Aaron Damiano, registrar and product owner. Each change in `spec/sdd-operator.md` has a dated
note, "2026-12-21, fourth settlement".

1. **V1: S2 reversed to B.** This is the orchestrator's decision, for the stability of the candidate; Aaron may
   overturn it.
   - **Why the reversal.** S2 A widened **Merge with…** to the things of every shown section. The page built that way
     failed in a family that the earlier page never reached: a later section showed two blocks of its own `t1`, and
     the thing merged away still held an attribute. Those failures break J-M6-6 C, Q-M7-1 A, Q-M7-3 B, the UAT-3
     chain pins and CI's release verification. The page that U4 passed on never offered such a merge.
   - **What CV-O2 now says** (**Merge with…, readable**, and a pointer in **Merge with…**). The choices are the reply
     things of the block's own section, except the block's own thing and any thing merged away, plus the known things.
     No thing of another reply section is a choice. S2 A is retired by name.
   - **Limitation and backlog** (§15). Version 3 does not offer a merge with another reply section's thing. Merges
     across reply sections are a backlog item, needing a design and a test round of their own.
   - **`In Reply {h}` stays.** Under B, a reply's thing that is a choice is always of the block's own section. While
     more than one reply section is shown, the label names that section's reply, as it did before S2. The label is
     not dead text. It no longer tells two `t1` choices apart, since they cannot both appear (UAT-3 routine choice 12),
     but removing it would change a page that passed U4.
   - **W-PRO8-Δ38 restated** so that the merge is one the page offers: in one section, with a known thing.
     - Setup: as in W-PRO8-Δ20, with `minimal/sdd-thing-ice.jsonld` as the previous SDD and
       `minimal-organization-v2.json`; **Reconsider** `ot:Organization`; `prompt-org-cc-ice.txt`; reply A,
       `proposal-org-new-cc-ice-a.txt`. All are issued files.
     - Merge: **Merge with…** on A's t1, which is the type's effective referent, choosing the known thing
       `ot:Organization`.
     - **Reject thing** on the block that shows the merge rejects `ot:Organization` through the merge, by (a).
     - Name is carried and uncovered, with its carried record about the known thing, so (b) reaches it. It is
       reconsidered, not rejected (S10).
     - The acts after the Merge are the Reconsider of `at:Organization/Name`, then the Reject of `ot:Organization`.
     - Like the original, this is a merge of two referents. It is the only kind in which the type's effective referent
       can be merged into the block that shows the merge, since otherwise the referent survives and its own block shows
       the merge. Which block shows it is Q-M8-2, and either block gives the same outcome.
   - **UI contract:** a row saying that a reply thing's `merge-choice` carries the block's own reply's `data-report`
     and never another.

2. **V2 (AP-Q1): not reopened. SDD R-S39 refuses the split. This settles what the text already decides.**
   - **Reason.**
     - CV-O3 reopens an item only "while SDD R-S39, applying the session's merges and splits as a save made now gives
       them, moves it to `open`".
     - R-S39 lets a split name only "the attributes about the thing in the SDD being written", and refuses any other,
       E-ACC-THING-ACT.
     - A carried attribute with no decision whose carried record is about `record` or `null` is not about the thing,
       so R-S39 never moves it to `open`. The same holds for a record about another thing, unless a merge of the
       session puts that thing into the thing split.
   - **What it shows.** Its carried text, cells, node and effect lines, unchanged, and no reopened outcome. No
     `Open after the split: …` text is shown for it, so `{thing}` never reads `— (—)`.
   - **What the save writes.** Nothing while that split stands: a save made now, and its preview, are refused on the
     split, as R-S39 gives it.
   - **What the person does.** Clear the split, or accept the item on a reply that covers it about the thing split.
     The split then moves it as accepted.
   - **Attribution** (Q-M8-13 A). No acceptance or name is invented or transferred. The carried record is neither
     written to `open` nor given to the split, its new thing or the save.
   - **Where it is written.** In CV-O3 (the reopened paragraph), with a pointer in CV-O2 **Split…**, V-O1 (4), and a
     UI contract row.
   - **The earlier gap.** This also settles the gap I recorded under the second settlement, "Noticed, not settled": a
     covered carried attribute whose carried record is about another thing.
   - **The page is at fault.** On ff4167b8 it showed `… is about — (—) …`, which is no text of CV-O3.

**Accepted by the registrar, 2026-12-21** (`registrar-direction-2026-12-21.md`): V1 and V2 are accepted for this v3
candidate, and cross-section merges are recorded as a deferred capability. The paragraph below is kept as written.

**Left for the registrar.** V1 is the orchestrator's decision, and the registrar may overturn it. If he wants merges
across reply sections, that is a new capability with its own design. V2 needs nothing. If he would rather the page not
let a person make a split that the save refuses, the option would be for **Split…** to withhold such items; it is not
written here.

**Unchanged.** No SDD output, CLI behaviour, witness, issued prompt or fixture changes.

**Tool results.** `node tools/citations.mjs`: ok, 345 cross-document citations (one added: R-S39 is now cited by
W-PRO8-Δ38). `node tools/registry-check.mjs`: ok, 557 rows; `--write` updated the "Cited by" cells of
`spec/sdd-service.md` for Δ38's fixtures. `node tools/witness-check.mjs`: ok, 261 files and 5409 digests.

### Fifth settlement, AR-Q1 (2026-12-21)

**Settled B by the orchestrator, 2026-12-21 (W1); accepted by the registrar, 2026-12-21 (`registrar-direction-2026-12-21.md`).** Option A's text is kept below as
the recorded alternative. What was applied is listed under *Applied (W1)* at the end of this entry. The text from
here to *Applied (W1)* is the proposal as written.

By Claude, an agent, the SDD spec author's delegate, at the SDD orchestrator's direction (the orchestrator is also
Claude, an agent) for Aaron Damiano, registrar and product owner. Nothing in `spec/` or `harness/` changes in this
commit. The entry proposes a ruling and the narrowest text for it; the orchestrator decides.

**The case (the judge's AR-Q1).**
1. A carried SDD holds the known thing K (`ot:Rack 🖥 0`). Start (`at:Rack 🖥 0/Start`) is carried about K and is not
   reconsidered.
2. In section A, **Split…** on K's block moves Start. Start is reopened (`Open after the split: …`). Since it is not
   reconsidered, the proposal shown for it is still its carried record, about K.
3. A later reply C covers Start and proposes it about C's own `t1`.

Where does C's section show Start?

**What the text says.** It does not settle the question. Two passages each reach the case.
- *Each validated reply in its own section*: "Each item is shown exactly once, with one reply: … any other item a
  validated reply covers with the latest validated reply that covers it …; a type or an attribute inside the block of
  the thing it is about in that reply". Start's latest covering reply is C, and the thing Start is about in C is `t1`.
  This passage puts Start on `t1`'s block.
- *Where an act on a thing is made*, (ii): "for a split of a known thing, the attributes the split moved that are
  shown with another section's reply are shown in that section in a block `Split from {thing}`". Start was moved by a
  split of a known thing and is shown with another section's reply. This passage puts Start in `Split from K`.

(ii) was written for W-PRO8-Δ19, where the later reply puts the moved attribute about the known thing itself. The
earlier AM-Q1 reading kept the page's placement (on the reply's thing) because the attribute was no longer "currently
about" K, the proposal shown being the reply's (`m8/ISSUES.md`, CI `9d11691` session 230). That ground does not hold
here. Start is not reconsidered, so the proposal shown is "its carried record, from the previous SDD" (*The proposal
shown for an item*), about K. The split therefore still moves it, as its reopened text says.

**What is saved: the same under either reading. The text confirms this.**
- Reopening depends on the save alone. An item is reopened "while SDD R-S39, applying the session's merges and splits
  as a save made now gives them, moves it to `open`" (CV-O3). R-S39 applies the split of K to Start, which the SDD
  being written holds about K, carried with no decision, so Start goes to `open`.
- "A carried attribute that a merge or split reopens … is written to `open`, about no thing" (CV-O2, *Reject thing
  follows what would be saved*).
- Placement is never an input to the save: "Nothing saved depends on where an act is shown: an act is one act,
  whatever section shows it" (CV-O2, *Where an act on a thing is made*).
- C's `t1` is named by no accepted mapping, so it is not written.
- Under both readings, then, Start is in `open`, and no mapping, thing or attribution comes from C.

One consequence holds under both readings and is not changed here. If the person accepts Start on C, its decision puts
it about `t1`. The split of K then names an attribute that is not about K in the SDD written, and SDD R-S39 refuses
it, E-ACC-THING-ACT. This is the fourth settlement's V2 reasoning, applied to an accepted item. The way out is the
same: clear the split, or decide the item another way.

**Options.**
- **A. In `Split from K`, in C's section.** This applies (ii) as it reads. It agrees with the item's own text ("the
  split moves this field to a new thing") and with "currently about" K.
  - The page changes: it now shows reading B.
  - Narrowest text: one sentence after (ii): "(ii) governs a moved attribute whatever thing the other section's reply
    puts it about, while the split still moves it (its proposal shown is about the thing split, or it is reopened);
    the base placement rule yields to it."
- **B. On C's `t1`, as the page does.** This applies the base placement rule. It is the reading the project kept for
  AM-Q1.
  - The page does not change.
  - Narrowest text: one sentence after (ii): "(ii) governs a moved attribute that the other section's reply puts about
    the thing split. One that the reply puts about another thing is shown in that thing's block, as **Each validated
    reply in its own section** places every item, whether or not the split still moves it (a reopened item keeps its
    `Open after the split: …` text there). Whether it belongs in `Split from {thing}` instead is AM-Q1 (backlog)."

**Recommendation: B for this release.**
- It needs no page change.
- It matches the registrar's handling of AM-Q1, the same layout question, which he placed in the backlog on
  2026-12-20 as nonblocking presentation.
- Nothing saved depends on it.
- The item still reads `Open after the split: …`, so the page does not hide that the split leaves it open.
- A is the more coherent answer once AM-Q1 is taken up. I suggest that the backlog entry for AM-Q1 name AR-Q1 and
  this note.

**The narrowest spec change, if B is taken.** Append to (ii) in CV-O2, *Where an act on a thing is made*, the
sentence of option B with a dated note "2026-12-21, fifth settlement, AR-Q1". Add one parenthesis to the UI contract row *A split shown in another reply*, after "holding as `item`s the moved
attributes shown with that reply": "(those that reply puts about the thing split; AR-Q1)". Nothing else changes: no
RV-O1 text and no V-O1 clause.

**A check (proposed W-PRO8-Δ39), if B is taken.**
- **What it needs.** It needs a reply that issued fixtures do not hold: a reply that covers a moved carried attribute
  about its own new thing. The judge writes that reply in the scene, as for the Q-M8-7 confirmation scene (the
  orchestrator's settlement of 2026-12-20, point 3). No fixture is issued.
- Proposed text:

> **W-PRO8-Δ39 (a reopened attribute covered by a later reply about its own thing; AR-Q1, option B; CV-O2, CV-O3):**
> W-PRO8-Δ34 (b)'s steps to its **Keep as carried** on Name (Name reopened by the split, not reconsidered, its
> proposal shown its carried record, about `ot:Organization`). **Build prompt** → one batch whose DATA block holds
> Name's line. Paste reply C, written in the scene for that batch: for each of its DATA lines, the mapping
> `minimal/proposal-chain.txt` gives, except that Name's `about` is a new thing `t2` (class `cco:ont00001180`, label
> `the body whose name is registered`, evidence `["at:Organization/Name"]`, with its own rationale) → RV-O1(validated).
> In C's section, Name is shown in `t2`'s block and reads exactly the `Open after the split: …` text of W-PRO8-Δ34 (a),
> with **Accept** and **Reject** present and enabled; C's section has no block `Split from ot:Organization`. The
> `Split from ot:Organization` block of the section where the split was made stays, with its **Clear decision**, and
> holds no item. **Save SDD** → the download W-PRO8-Δ34 (a) describes: `open` exactly `["at:Organization/Name"]`,
> `mappings` with `ot:Organization`'s byte-identical to `minimal/sdd.jsonld`'s and Cost Center's about
> `ot:Organization`, none for Name, and no thing from C. Property: a later reply's placement of a reopened attribute
> changes nothing saved.

**Left for the orchestrator.** Choose A or B. If B, the AM-Q1 backlog entry should name AR-Q1. If A, the page changes,
and the harness check that once wanted a `Split from` block (session 230) returns for the reopened case only.

**Tool results.** Unchanged texts. `node tools/citations.mjs`, `node tools/registry-check.mjs` and
`node tools/witness-check.mjs` all pass (see the commit).

**Applied (W1), 2026-12-21.**
- **`spec/sdd-operator.md`, CV-O2 (ii):** option B's sentence, with a dated note "2026-12-21, fifth settlement, W1"
  and a pointer to W-PRO8-Δ39.
- **W-PRO8-Δ39:** added as a required witness, with the text proposed above, after W-PRO8-Δ38.
- **§15:**
  - The AM-Q1 backlog entry now names AR-Q1. It says that this release shows such an attribute on the later reply's
    thing, and that `Split from {thing}` is the more coherent answer once AM-Q1 is taken up.
  - A fifth-settlement paragraph.
- **The status line:** a fifth-settlement sentence.
- **`harness/UI-CONTRACT.md`:** the row *A split shown in another reply* gains "(those that reply puts about the thing
  split; AR-Q1, fifth settlement W1, 2026-12-21)".
- **Not changed:** `m8/ISSUES.md`'s AM-Q1 row is the orchestrator's record. I have not edited it, and it may name
  AR-Q1 too.
- **Tool results:** citations, registry (`--write` updated the "Cited by" cells for W-PRO8-Δ39's fixtures) and
  witnesses all pass (see the commit).
