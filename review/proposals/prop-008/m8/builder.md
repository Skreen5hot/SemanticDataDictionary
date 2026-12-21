# prop-008 M8: the builder's record

Written by Claude (an agent), the SDD builder, at the direction of the orchestrator (Claude, an agent), who acts for
Aaron Damiano (registrar and product owner), on 2026-12-14, in the worktree branch `p8-m8build` (from `prop-008` at
`5b46b00`). It builds the registrar's review of `c9204a6` as the spec author's M8 states it (`m8/spec.md`): Q-M7-1
(option A, widened to splits and confirmations), Q-M7-2 (option A), J-M7-3, Q-M7-3 (option B), the relation's clearing,
W-CS6-Δ105 and Δ106, and the fourteen loose scene texts.

The builder read, of what it was allowed: `spec/sdd-operator.md` (CV-O2, CV-O3, V-O1, RV-O1, W-PRO1-Δ8 to Δ27,
W-PRO7-N and Δ2, W-PRO8-N to Δ23, W-PRJ-Δ4 to Δ13), `spec/sdd-service.md` (R-S38, R-S39, R-S43, W-CS6-Δ103 to Δ106),
`harness/UI-CONTRACT.md`, `review/proposals/prop-008/m8/spec.md` and `m8/generator.md`, `m6/builder-m7.md`,
`m7/builder-fix.md`, `m7/registrar-review-c9204a6.md`, `m7/j-m7-1/` and `m7/j-m7-2/`, the fixtures, `site/`,
`src/core/`, `src/cli/` and `src/test/`. It did not read any other part of `harness/`, `tools/run-witnesses.mjs`,
`tools/lib/`, `tools/oracle/`, `aids/`, `judge-m4/`, `judge-m5/`, any file named `judge*` under `prop-008/` or
`m7/ci-*`. It edited no file in `spec/`, `harness/` or `fixtures/`. Nothing was pushed or merged; `git stash` was not
used; no `node_modules` was touched.

## 1. Commits

| Commit | What |
|---|---|
| `ca788e5` | Page (`site/session.mjs`, `site/app.mjs`): anchoring, Reject thing on the effective referent and across sections, the merge note's neutral text, the Relation chooser and the relation's clearing; site tests W-PRO8-Δ18 to Δ23, six restated |
| `b081b8c` | Witnesses W-CS6-Δ105 and Δ106 (no CLI change) |
| `53043b6` | Browser scenes W-PRO8-Δ18 to Δ23, the relation's clearing, the restated control states and five restated scenes; the Q-M8-2 choice in the site test; this record |
| *(this commit)* | This record: the commit table |

Each new page test was run first on the page built from `5b46b00` (`b7a1c04f…`, the page the registrar reviewed),
then on this branch's page (§11). It failed on `b7a1c04f` except the controls that are meant to pass there: W-PRO8-Δ20
(b), Δ21 (b) and Δ22 (c) (the state with no act elsewhere, the accepted type, and reply-local ids), and the restated control states (§8: no
mismatch). The witnesses W-CS6-Δ105 and Δ106 pass on the CLI as it was (§7).

## 2. Section anchoring (Q-M7-1, option A, widened)

**The outcome from the text.** CV-O2 (2026-12-14): a **Merge with…**, **Split…** or **Confirm assessed** is made in
the section of the block whose control was pressed, and keeps that section while it stands, "also on known things";
its note, its **Clear decision** and its confirmation stay there. Another section that shows the thing shows only a
pointer (`… of Reply {h} is merged into …; the merge is on its block in Reply {h}.`, `The split of {id} is on its
block in Reply {h}.`, `The confirmation of {id} is on its block in Reply {h}.`) with `Go to the merge`, `Go to the
split` or `Go to the confirmation`, and no act. No empty duplicate `Split from` block. A section with no item stays
only while an act made there stands (the kept-for-acts text), and goes with its last such act. W-PRO8-Δ18 (V-O's
case: a merge of two known things in B, then C covering every item of B → B stays, holding the merge), Δ19 (a)(b)
and Δ20 (a)(b) are the scenes.

**The cause.** Before M8 a section was kept only for an act naming one of its own reply things (`m7/spec-open-questions.md`,
Q-M7-1): a merge of two known things, a split of a known thing, or a confirmation of a known thing kept no section, so
the merge note moved to C's block (V-O session 60), a split showed an empty `Split from` block in every section that
showed the known thing (J-M7-2's reply 1), and a confirmation had no section of its own.

**The fix** (`ca788e5`). Every act on a thing records its section when made (`section`: the view passes the pressed
block's reply; a split takes the block it was judged against; a work file from an earlier page has none and keeps the
earlier rule). The review anchors each act there: the section is kept (kept-for-acts) when no item is shown with it,
and its block is forced into it otherwise. The merge's authoritative block is its survivor's block in that section;
another section showing the survivor holds the `merged-from` pointer; a known thing merged away in another section is
shown by its own block only where no block of the survivor is shown. A split block is built only in its section; a
section that shows moved attributes shows a passive `Split from` block (`data-split-elsewhere`, the pointer and
`Go to the split`, no act). A confirmation made in another section is shown as the pointer (`confirmed-elsewhere-note`,
`Go to the confirmation`), with no confirmation, no ICE note and no **Confirm assessed**. `Go to the split` focuses
the authoritative `Split from` block, `Go to the confirmation` the confirmation (`tabindex=-1`), as `Go to the merge`.

## 3. Reject thing reaches a type only on its effective referent (Q-M7-2, option A)

**The outcome from the text.** CV-O2 *Reject thing's scope*, restated: (a) the type whose **effective referent** T is,
and (c) the containments, apply only when T is that type's effective referent: the referent of the proposal shown for
it (accepted → the reply accepted on; carried and decided by its carried record → the previous SDD's known thing; else
the latest validated reply that covers it, a rejected item included). W-PRO8-Δ21: (a) after K gives the known
`ot:Person`, **Reject thing** on A's t1 changes nothing and makes no act, and on K's known block makes W-PRO8-Δ12's
acts; (b) with `ot:Person` accepted on A, A's t1 stays its effective referent; (c) kept carried, A's t1 reaches nothing.

**The cause.** `rejectThing` took (a) for any type whose referent, in any shown reply, resolved to T (pages `bc4dc30`
and `b7a1c04`, the CI's V-O session 100).

**The fix.** `shownProposal(key)` and `effectiveReferent(typeKey)` implement the text's definitions; (a) and (c) apply
when `find(effectiveReferent(type)) === T`.

## 4. Reject thing's scope across sections (J-M7-3)

**The outcome from the text.** *Scope across sections*: the attributes currently about T in every section, from the
current assignments, never from the pressed block. A known key is one thing in every section; a reply-local id is its
report's. W-PRO8-Δ22 (a)(b) (the registrar's reproduction: Name and Cost Center both rejected, `ot:Organization`
untouched, two acts in key order) and (c) (reply-local ids, four **Reject thing**s).

**The cause.** On `b7a1c04` (b) was read from the items of the first block that named T, so Cost Center, shown with B,
stayed undecided.

**The fix.** (b) takes every attribute whose shown proposal is about a thing that resolves to T (`effOfAttr` through
merges and splits): a carried `about` K as `k:K`, a reply's `about` as that reply's thing or a known key. The carried
clause (a carried attribute about the type's known referent, when T is that thing or the type's effective referent) is
kept.

## 5. The merge note and the Relation chooser (Q-M7-3, option B)

**The outcome from the text.** The note reads `{a} and {b} will be saved as {key}.` only once the survivor is
**determined**: both references resolve as R-S39 would at a save made now, and they are not the referents of two types.
Until then: `{a} and {b} are to be merged; the key they will be saved as is not yet determined.` While undetermined the
merge is shown on the block R-S39's rules keep with the replies as proposed. The Relation chooser follows the same
rule; a choice it loses is cleared with no act (V-O1's exception). W-PRO8-Δ23 (1) to (6); restated W-PRO8-Δ14, Δ16,
Δ17, W-PRO1-Δ21 (b), Δ22 (§2.6 of `m8/spec.md`).

**The cause.** The note always named the reply's proposed survivor key, even when no mapping held named the things.

**The fix.** `actThings()` mirrors C-S6's construction before merges and splits (`src/core/things.mjs` steps 1 to 3:
the previous SDD's carried things, accepted types' referents keyed by the type's key, things named by accepted
attributes, F3's rejected referents left out, `th:` keys with `#n`), and `actSurvivor` applies R-S39's survivor rules to
the act's keys. A merge is determined when both things have act keys, the keys differ, they are not two referents, and
neither is part of an undetermined chain; its note then names `savedKey` and its block is the act's survivor. Otherwise
the note reads the neutral text and the block is the as-proposed survivor's. The chooser is shown, for an attribute
about an undetermined merged thing, unless the block showing the merge is the owning type's effective referent, and
otherwise when the saved key differs from the owning type's key. `settleRelations()` runs after every session method
that can change the review: a held relation whose item now has no chooser, or no longer offers it, is removed with no
act and the item says `The relation for {key} was cleared: it no longer fits.` until its next Relation act; a chooser
that comes back reads `No relation`.

## 6. The relation's clearing, automated (W-PRO8-Δ23 (3))

The browser scene W-PRO8-Δ23 performs (1) to (6) through the page's controls: the chooser absent, then present at
`No relation`, `bfo:BFO_0000178` chosen in the first group, cleared at the Accept of `ot:Organization` with the cleared
text, back at `No relation` after its Clear decision, no act for the clearing in the export, and the save equal to
`minimal/sdd-merged-new.jsonld` except `at`, Cost Center's `relation` `null`.

## 7. The CLI: W-CS6-Δ105, Δ106 and Q-M8-3

**W-CS6-Δ105** (a) to (d) and **W-CS6-Δ106** (a)(b) are new witnesses; both pass on the CLI as it stands. A pair's
failures are sorted null-first, then by key, so two unresolved `{key}` references give the earlier key in either
order; Δ103 (the control) passes too. No change to the CLI.

**Q-M8-3, what the CLI does (reported, not changed).** State of W-PRO8-Δ22 (c)'s first step: replies A
(`minimal/proposal-things.txt`, report `8b2e8bcb…`) and B (`minimal/proposal-things-mappings-first.txt`, report
`370ae374…`), both supplied with `--checked`; `ot:Organization` `reject` on B, Name `accept` on A (about A's t1):

- `sdd accept` → exit 1, `{"code":"E-ACC-ABOUT","key":"at:Organization/Name","value":"ot:Organization","rule":"R-S35"}`:
  F3 takes the referent of the rejected type in **every** supplied reply, A's t1 included, although the page (Q-M7-2)
  shows B's t1 as the type's effective referent and leaves Name accepted. The page's save is the CLI's act, so it
  refuses the same way; **Reject thing** on A's t1 recovers it (W-PRO8-Δ22 (c)'s later step).
- Merge of A's t1 and B's t2 with `ot:Organization` rejected on B and Cost Center accepted on B → exit 1,
  `E-ACC-THING-ACT` with key `ot:Organization` (F3 on A's t1).
- Control: Name accepted on A, no rejection → exit 0, the thing `th:at:Organization/Name`.

## 8. The fourteen loose scene texts (absent / present and disabled / present and enabled)

Checked against the page; no mismatch was found, so no page change. New browser checks: W-PRO1-Δ8 (the bulk control
`Accept all 3 validated`, then `Accept all 1 validated`, present and disabled until "Dana" is typed, then enabled);
W-PRO1-Δ9 (the carried items: **Reconsider** present and enabled, **Accept**/**Reject** absent; Name reconsidered and
covered: **Accept**/**Reject** present and disabled, described by the name-required text); W-PRO1-Δ12 (c) (**Keep as
carried** → **Reconsider** present and enabled, **Accept**/**Reject** absent); W-PRO1-Δ27 (Cost Center's **Accept**
present and enabled after the reply is rejected against P2); W-PRO8-N and Δ4 (Cost Center's chooser present and enabled
with **Your name** empty, Name's absent); W-PRO8-Δ1 (**Confirm assessed** present and disabled). Existing scenes cover
W-PRO8-Δ3 (t9's **Confirm assessed**, **Split** disabled with none and both) and W-PRO7-Δ2. By reading the page:
W-PRO7-N's decide controls are the same `needsName` controls (enabled once a name is typed); **Start without previous
SDD** has no name condition (present and enabled); W-PRJ-Δ4's page without folder access shows the no-folder banner and
no folder button, **Open schema** and **Save SDD** present; W-PRJ-Δ8 and Δ11's drafts show **Discard draft** with no
disabled state and no continue control (`resumable` false); W-PRJ-Δ13's **New SDD from this** is disabled only with
no target, and its draft's carried items have **Reconsider** with no name condition.

## 9. Readings and choices

1. **The section of an act from an earlier work file.** An act recorded with no `section` (pages before M8) keeps the
   earlier rule: a confirmation or split in its thing's first block's section, a merge as the reply of its first
   thing. The text says nothing of acts without a section.
2. **A kept section's block for a confirmation** keeps **Reject thing** and **Merge with…** (the text names no
   change to them). The authoritative block of a merge holds any confirmation of either thing, so it never shows the
   confirmation pointer.
3. **Undetermined chains.** A merge one of whose things is the undetermined survivor of another merge is undetermined
   too.
4. **Q-M8-1** (unruled): an unresolved `{key}` paired with an unresolved `{report, id}`: the CLI is unchanged and gives
   `key` null (the `{report, id}` failure sorts first). Recommendation A (the `{key}`'s key) is not applied.
5. **Q-M8-2** (unruled): once determined, the merge is shown on the act's survivor's block, as before M8 (the page
   at `5b46b00` already showed a merge on the act's survivor). In W-PRO8-Δ23 (2) that is t2's block; the site test
   records it as the builder's choice, not as the scene's.
6. **Q-M8-3** (unruled): §7; no change.
7. **Q-M8-4** (unruled): the domain side of a relation (`currentReferentClass`) is unchanged. It differs from the
   effective referent in one state: a carried type reconsidered with no validated reply covering it (effective referent
   the previous SDD's known thing; referentClass null, not judged).
8. **Q-M8-5**: the pointer for a known thing merged away uses the existing `merged-from` template, as W-PRO8-Δ18 says.
9. **The cleared-relation text** is shown until the item's next Relation act, also after the chooser comes back
   (W-PRO8-Δ23 (4) says the chooser reads `No relation`; the text does not say whether the cleared text stays).

## 10. Open points

- Q-M8-1 to Q-M8-5 await the registrar.
- Q-M8-3 in practice: with a type rejected on one reply, an attribute accepted on another reply about that reply's
  referent of the type is refused at the save (E-ACC-ABOUT), although the page shows it as about a thing that is not
  the type's effective referent (§7). No scene saves in that state.
- The page's locators follow `harness/UI-CONTRACT.md`'s rows of 2026-12-14 (`split-elsewhere-note`, `go-to-split`,
  `data-split-elsewhere`, `confirmed-elsewhere-note`, `go-to-confirmation`, the two merge-note texts,
  `relation-cleared`). The contract's chooser row says "the survivor determined and not the owning type's referent";
  the page tests that as "the key the save writes for it is not the owning type's key", which R-S39 step 1 makes the
  same thing.

## 11. Tests and page

**Page.** `node tools/build-site.mjs` → `dist/index.html`, 2,485,954 bytes, sha256
`71d4f8cfdb90604ab52a92b56bf1a602e86c81a0cfd33c4ac04fb8b00f0e2741` (two builds, the same bytes). The base page, built
from `5b46b00`'s `site/`, is `b7a1c04f49af71d6666e871aa64479d520114d16ec2c702ba7f13627f9cc82eb`.

| Suite | `5b46b00`'s page, new tests | This branch |
|---|---|---|
| Witnesses (`node src/test/witnesses.mjs`) | (CLI unchanged) | 280/280 |
| Schemas (`node src/test/schemas.mjs`) | — | PASS (178 witness files; 154/154 corruptions rejected) |
| Site (`node src/test/site.mjs`) | 100/111 | 111/111 |
| Project mode (`node src/test/project-mode.mjs`) | — | 45/45 |
| Browser scenes (`node src/test/browser-scenes.mjs`), three runs | 67/79 | 79/79, 79/79, 79/79 |

On `b7a1c04f`, the site suite failed W-PRO1-Δ22 and W-PRO8-Δ16 (the note's text once determined), J-M7-2 (the empty
`Split from` block in reply 1), W-PRO8-Δ18, Δ19 (a)(b), Δ20 (a), Δ21 (a)(c), Δ22 (a)(b) and Δ23. (W-PRO8-Δ14 and
W-PRO1-Δ21 (b) passed there only because that page's notes carry no `determined` member, which the test reads as the
neutral text.) The browser suite failed J-M4-2 (merge), W-PRO1-Δ22, W-PRO8-Δ14 and Δ17 (the note's neutral text),
J-M7-2 (the empty `Split from` block), and W-PRO8-Δ18, Δ19 (a)(b), Δ20 (a), Δ21 (a), Δ22 (a) and Δ23.

Restated in the suites (expected outcomes changed by M8, not by the builder): site W-PRO1-Δ22, W-PRO1-Δ21 (b),
W-PRO8-Δ14, Δ16, Δ17 (the note's text) and J-M7-2 (no empty `Split from` block in reply 1); browser J-M4-2 (merge),
W-PRO1-Δ22, W-PRO8-Δ14, Δ17 (the note's text) and J-M7-2 (the same). The new browser scenes are each wrapped so that a
missing element fails that scene alone (`… (driver)`), not the run.

## 12. The judge's Task J questions, as the spec delegate answered them (branch `p8-m8build2`)

*Added 2026-12-14 at the orchestrator's direction, for the registrar.* Worktree `C:/Users/aaron/sdd-wt/m8build2`,
branch `p8-m8build2`, from `prop-008` at `2c9ccba` (this branch's first part merged). The builder read, besides the header's
files, CV-O2's notes of 2026-12-14 on the judge's Task J questions in `spec/sdd-operator.md` (Reject thing's scope,
**Merge with…**, W-PRO8-Δ22 (c)) and `m8/spec.md`, *Addendum: the judge's Task J questions*. It did not read
`m8/judge.md`, `m8/judge-j/` or any other `judge*` file, nor any of `harness/` but `UI-CONTRACT.md`.

**Question 2: an attribute a split of T moved (a change).** The text: the scope is exact, so after a split of T an
attribute moved to the split's new thing is outside T's scope even when the previous SDD held it about T; **Reject
thing** on the split's block reaches it "instead". The page at `2c9ccba` (`71d4f8cf…`) took it through the carried
clause when its carried record was about T's **type** and T was that type's effective referent: the shown-proposal
branch excluded it (the split), but the clause `tk.has(c.about) && keys.has(c.about)` did not look at splits. Case:
`minimal/sdd-things.jsonld`, `minimal-organization-v2.json`, Reconsider `ot:Organization` and Name; a reply giving t1
as `ot:Organization`'s referent with Name and Cost Center about t1; **Split…** t1, Name; **Reject thing** on t1
rejected `ot:Organization`, Cost Center **and Name**. The fix: an attribute that a split of T moved is skipped before
(b) and the carried clause (`movedFromT`). Now **Reject thing** on t1 rejects Cost Center and `ot:Organization`, and on
the `Split from t1` block, Name. Site test and browser scene *Task J question 2*: both fail on `71d4f8cf`, pass now.

**Question 3: a known survivor of merges made in two sections (no change).** The text: the rules are per merge; in
each section the authoritative block of the merge made there holds that merge's note and **Clear decision**, and the
pointer for the other merge. The page already did so (notes filtered by the merge's section, `mergedFrom` for the
others). Case: `minimal/sdd-things.jsonld`, Reconsider `ot:Organization`; reply N (`proposal-org-cc-new.txt`), merge
N's t1 into `th:at:Organization/Cost Center` on N; reply N2 (N with another label), merge N2's t1 into the same known
thing on N2 → N's section (kept for acts) and N2's each show the known block with its own note, **Clear decision** and
`t1 of Reply {h} is merged into th:at:Organization/Cost Center; the merge is on its block in Reply {h}.` for the other;
two notes on the page; **Go to the merge** from N2 focuses N's note. **Clear decision** on N2's merge leaves N's, and
N2's t1 returns. Site test and browser scene *Task J question 3*: pass on `71d4f8cf` and now.

**W-PRO8-Δ22 (c), corrected (no change).** The site test drops the step on A's t2; a new browser scene performs the
corrected scene through the page (the three **Reject thing**s, the two **Clear decision**s, the export's five acts after
the Accept of Name). Both pass, on `71d4f8cf` and now.

**Q-M8-6 to Q-M8-9: no rule built; the page's current behaviour.**
- Q-M8-6 (carried attributes the proposal shown puts about another thing U): the union (option A). **Reject thing** on
  T reaches such an attribute through the carried clause (carried about T, or about T's type when T is its effective
  referent), and **Reject thing** on U reaches it through the proposal shown; in both states 1 and 2.
- Q-M8-7 (the block of a known survivor of two merges): each authoritative block is an ordinary block: it offers
  **Reject thing**, **Merge with…**, **Split…** (two or more attributes) and **Confirm assessed** (information content,
  unconfirmed). A confirmation of that survivor is shown on **each** of those blocks, with its **Clear decision**: a
  block holding a merge note never shows the confirmation pointer (§9, item 2), so the anchoring of the confirmation
  to its section does not apply there.
- Q-M8-8 ((a) and (c) through a merge): through the membership (option A): (a) takes a type whose effective referent
  resolves, through the session's merges, to T.
- Q-M8-9 (V-S9's default times): the generator's, not the page's; nothing here.

**Page and suites.** `dist/index.html`: 2,486,522 bytes, sha256
`4e738d38f30488cef9610425da5d2b482319e513ac74291fe991c705441b4391` (two builds, the same bytes).

| Suite | `2c9ccba`'s page (`71d4f8cf…`), new tests | This branch |
|---|---|---|
| Witnesses | (CLI unchanged) | 280/280 |
| Schemas | — | PASS |
| Site | 112/113 (Task J question 2) | 113/113 |
| Project mode | — | 45/45 |
| Browser scenes, three runs | 81/82 (Task J question 2) | 82/82, 82/82, 82/82 |

## 13. The judge's Task K question K-Q2: a chain of merges (branch `p8-m8build3`)

*Added 2026-12-15 at the orchestrator's direction, for the registrar.* Worktree `C:/Users/aaron/sdd-wt/m8build3`,
branch `p8-m8build3`, from `prop-008` at `4f3ce6e` (the second part merged). The builder read, besides the files
named above, CV-O2's note of 2026-12-15 on K-Q2 in `spec/sdd-operator.md` (*A chain of merges*) and `m8/spec.md`,
*Addendum: the judge's Task K questions*. It did not read `m8/judge.md`, `m8/judge-j/` or any other `judge*` file,
nor any of `harness/` but `UI-CONTRACT.md`.

**The text.** When a merge's survivor is merged again by a later merge, the merges form a chain. Every note of the
chain names a key only while every merge of the chain is determined, and it then names the key of the thing that
survives the chain. While any merge of the chain is undetermined, every note of the chain reads the neutral text. A
pair of two referents is never determined.

**The defect.** The page (`4e738d38…`, as `71d4f8cf…`) judged each merge on its own, in order. A later undetermined
merge made its own survivor and every later merge into it undetermined (`pending`). It left an **earlier** determined
merge of the same chain as it was. Case, from the issued fixtures:
1. Open `full/sdd-things.jsonld`, then `synthetic-it-assets.json`.
2. Reconsider `ot:Person`, then paste `full/proposal-person-a.txt` (t1 is `ot:Person`'s referent). **Accept**
   `ot:Person`.
3. **Merge with…** on t1, choose the known `th:at:Hardware/Purchase Cost` → `t1 and th:at:Hardware/Purchase Cost will
   be saved as ot:Person.` (determined).
4. **Merge with…** on t1, choose the known `ot:Hardware`. This pair is two referents, so it is never determined.

After step 4 the page showed, on `ot:Hardware`'s block, `t1 and th:at:Hardware/Purchase Cost will be saved as
ot:Hardware.` beside the neutral note of the second merge. The session-level case (the known
`th:at:Hardware/Purchase Cost` merged into the known `ot:Hardware`, then `ot:Hardware` with A's t1) showed the same.

**The fix.** After the merges are judged in order, every merge whose chain (its survivor's final root) holds an
undetermined merge is marked undetermined: no key in its note, and the chain's root counts as undetermined for the
Relation chooser and the key texts. The structure of the chain is unchanged. When the undetermined merge is cleared, the
earlier merge is determined again (`… will be saved as ot:Person.`, or `ot:Hardware.` in the session-level case).

**Kept as they are (open, Q-M8-2 extended, K-Q3; K-Q1 needs no change).**
- Every note of a chain stays on the block of the thing that survives the chain. In the case above that is
  `ot:Hardware`'s block, chosen by R-S39's rules for the replies as proposed (the known thing over the reply's new
  thing).
- The pointer's `{id}` names that thing.
- The two-referent chooser is unchanged.

**Tests.**
- Site test: *Task K question K-Q2*, the session-level case. It checks both notes, the block (`ot:Hardware`, the
  current behaviour), and the first note determined again after the second merge is cleared.
- Browser scene: *Task K question K-Q2*, the page case (steps 1 to 4), through the controls, then **Clear decision**
  on the second note.
- Both fail on `4e738d38` (site 113/114, browser 82/83) and pass now.

**Page and suites.** `dist/index.html`: 2,487,461 bytes, sha256
`8bad6d0283bba725437384a56d936764712435cd55f0313b331983052ea10ce1` (two builds, the same bytes).

| Suite | This branch |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 114/114 |
| Project mode | 45/45 |
| Browser scenes, three runs | 83/83, 83/83, 83/83 |

## 14. The judge's bug report J-M8-1, pinned as a regression test (branch `p8-m8build4`)

*Added 2026-12-15 by the SDD builder: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for
Aaron Damiano.* Worktree `C:/Users/aaron/sdd-wt/m8build4`, branch `p8-m8build4`, from `prop-008` at `0247356` (the
K-Q2 fix merged). The builder read `m8/j-m8-1/` (README, `schema.json`, `paste-1.txt`). It did not read `m8/judge.md`,
`m8/judge-j/` or any other `judge*` file.

**The report.** Here a chain's later merge is undetermined because one of its things does not resolve; it is not a
pair of two referents.
- `t3` is merged into `t1`. Both resolve (`ot:Ticket 0` and IP Address are accepted), so the note reads
  `… saved as ot:Ticket 0.`
- Then `t2` is merged into `t1`. No accepted item names `t2`.
- CV-O2 (*A chain of merges*) requires both notes to read the neutral text. The `4e738d38…` page kept the first note's
  key.

**No page change.** §13's fix marks every merge of a chain undetermined whenever any merge of the chain is undetermined,
whatever the reason. So it already covers this case. The page is unchanged.

**Tests.**
- Site test: *J-M8-1*. It runs the report's steps through the session, using the report's own `schema.json` and
  `paste-1.txt`, with 6 lines per batch, and checks:
  - the first note alone (`t3 and t1 will be saved as ot:Ticket 0.`);
  - both notes neutral after the second merge;
  - both notes on `t1`'s block.
- Browser scene: *J-M8-1*, the report's seven steps through the controls, with the same checks.
- On `4e738d38…`, built from `4f3ce6e`'s `site/session.mjs`, both fail:
  - site 113/115, the failures being J-M8-1 and K-Q2;
  - browser 82/84, the same two scenes.
  - In both, the first note still reads `t3 and t1 will be saved as ot:Ticket 0.` beside the neutral second note, as
    the report describes.
- On the current page, both pass.

**Page and suites.** `dist/index.html`: 2,487,461 bytes, sha256
`8bad6d0283bba725437384a56d936764712435cd55f0313b331983052ea10ce1`, unchanged from §13.

| Suite | This branch |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 115/115 |
| Project mode | 45/45 |
| Browser scenes, three runs | 84/84, 84/84, 84/84 |

## 15. A split whose thing a later merge takes away (Q-M8-11, the spec delegate's Task L note): checked, no change (branch `p8-m8build5`)

*Added 2026-12-15 by the SDD builder: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for
Aaron Damiano.* Worktree `C:/Users/aaron/sdd-wt/m8build5`, branch `p8-m8build5`, at `8eaf377` (prop-008 `135afc1` and
the spec delegate's Task L answers). The builder read `m8/spec.md`, *Addendum: the judge's Task L questions*, and
Q-M8-11 in `m7/spec-open-questions.md`. It did not read any `judge*` file.

**The case.** It uses the J-M8-1 inputs (`m8/j-m8-1/`): 6 lines per batch, `paste-1.txt`, name `Bob`.
- `t1` is `ot:Ticket 0`'s referent and the `about` of `at:Ticket 0/Code`, among others.
- `t2` is the `about` of `at:Ticket 0/Ports~1Protocols 2` and `at:Ticket 0/Status`. Both are accepted.
- **Split…** on `t2` moves Status. Then **Merge with…** joins `t2` and `t1`, in either order (on `t2` choosing `t1`,
  or on `t1` choosing `t2`).
- In every case below the page labels the split block `Split from t1` (Q-M8-11; kept).

**How it was checked.** A scratch driver, not committed:
1. It drives the session bundled in `dist/index.html`.
2. It captures the act the save passes to C-S6.
3. It runs the real CLI (`node src/cli/sdd.mjs accept …`) on the same skeleton, inventory, decisions, reports and
   pastes.
4. It compares the two SDDs' things, `about` values and `open` keys.

**1. What the save passes for the split's `thing`.**
- It passes `t2`'s own reference, `{"report": <sha256>, "id": "t2"}`, with the attributes `["at:Ticket 0/Status"]`.
- The merge goes in `merges` as made: `[t2, t1]` or `[t1, t2]`.
- `saveAct` passes the thing split whenever an accepted item names it. Only when none does would it pass the chain's
  survivor or another member.

**2. What the CLI does with it.** C-S6 resolves a split's `thing` as it resolves a merge's pair: through the merges
before it, to their survivor (`resolve` follows `mergedInto` in `core/things.mjs`). So it reads R-S39 as Q-M8-11's
option A, and does not refuse the split. Both merge orders give the same result:

| `ot:Ticket 0` | A `t1` attribute (Code) accepted | CLI `accept` | Page's save |
|---|---|---|---|
| accepted | no | exit 0 | saves the same things, `about` values and `open` keys |
| accepted | yes | exit 0 | the same |
| undecided | yes | exit 0 | the same |
| undecided | no | exit 1, `E-ACC-THING-ACT`, key null | refused with the same row, placed on the merge |
| rejected | yes | exit 1, `E-ACC-THING-ACT`, key `ot:Ticket 0`, R-S39's rejected-referent message | refused with the same row, placed on the thing |

- **Accepted:** the CLI writes the split's new thing `th:at:Ticket 0/Status`.
  - Its `splitFrom` is `ot:Ticket 0`.
  - Its class and label are the survivor's: `cco:ont00000141`, `the act of inspecting it`. They are not `t2`'s
    (`an organizational unit`).
  - `Status` is about it. `Ports~1Protocols 2` is about `ot:Ticket 0`.
- **Undecided, with Code accepted:** `t1` is written as a new thing, `th:at:Ticket 0/Code`, and survives by candidate
  key. The split thing has `splitFrom` `th:at:Ticket 0/Code`.

So the CLI's split takes the class and label of the thing that survives the merges. That is what `Split from t1`
names, and the class and label the page expects (`model.expected`).

**3. Refusal and `notRecorded`.**
- **Undecided, with no `t1` item accepted.** No accepted item names `t1`, so it is no thing of the act. The merge is
  refused `E-ACC-THING-ACT` with key null. This is the existing explained refusal on a merge (W-PRO8-Δ14). The same
  refusal comes without the split, so the split does not cause it.
- **Rejected type.** This is R-S39's F3 refusal, whose message tells the person to clear the act or decide the type
  again.
- **The not-recorded text.** No case reaches it: `unrecorded` is null throughout. Every save that writes saves as
  made.

**Result.** No defect under CV-O3. Nothing in `site/` or `src/` changed.
- `dist/index.html` is unchanged: 2,487,461 bytes, sha256
  `8bad6d0283bba725437384a56d936764712435cd55f0313b331983052ea10ce1`.
- No suite was rerun, because no code changed.
- For Q-M8-11, today's CLI and page already behave as option A. The R-S39 sentence and a CLI witness that the delegate
  recommends would pin behaviour that is already built.

## 16. The judge's bug reports J-M8-2 and J-M8-3 (branch `p8-m8build6`)

*Added 2026-12-15 by the SDD builder: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for
Aaron Damiano.* Worktree `C:/Users/aaron/sdd-wt/m8build6`, branch `p8-m8build6`, from `prop-008` at `5d8a3db`, then
`bb83394` merged in (the spec delegate's M-Q1 answer). The builder read:
- `m8/j-m8-2/` and `m8/j-m8-3/` (the READMEs, inputs and outputs; not `repro.mjs`, which is the judge's driver);
- `m8/spec.md`, *Addendum: the judge's Task M question*;
- CV-O2 and CV-O3 of `spec/sdd-operator.md`;
- R-S39 of `spec/sdd-service.md`.

It read no `judge*` file and nothing under `judge-m/`.

### J-M8-2: an earlier section shows a block marked as a later reply's thing

**Case.** It uses the W-PRO8-Δ16 inputs.
1. In reply A's section, **Confirm assessed** on the known `th:at:Organization/Cost Center`, and **Accept** Cost
   Center.
2. Paste reply B.
3. In B's section, **Merge with…** on B's `t1`, choosing the known thing. B's `t1` survives (R-S39 rule (1)).

**The defect.** A confirmation keeps the section where it was made, and the page anchored it there by the confirmed
thing's *survivor*. That is B's `t1`.
- So A's section showed a block for B's `t1`, marked with A's report.
- Because A's section now "showed the survivor", the removal clause also took away A's known block.
- Without the confirmation (the control), the page shows the known block by its key.

**The fix** (`review()`). A confirmation whose thing a merge has put into **another reply's** thing anchors its
section by the confirmed thing itself, not by that survivor. Everything else is as before:
- a confirmation's survivor that is a known thing, or a thing of the section's own reply;
- merges and splits.

**What A shows now** (M-Q1 decided (1) to (3)):
- exactly one block for the known thing, by its key, `Known from the previous SDD`, holding A's Cost Center;
- its own `t1`;
- nothing marked as B's `t1`.

When A holds no item, it is kept for the confirmation alone and shows only that known block (the site test's third
case).

**Kept as they are (Q-M8-12, open):**
- (i) The block says `{thing} is merged into t1 of Reply {hB} and will be saved with it.` with **Go to the merge**,
  and offers no act. This is the later-reply rendering, what the control already showed, and the delegate's
  recommendation A.
- (ii) The confirmation made in A is shown on B's `t1`, the merge's authoritative block (A2, the page's current
  behaviour).

**A related case, not fixed: it needs a ruling.** The same duplicate comes from a **merge** made in A, not a
confirmation, when a later merge in B extends its chain into B's thing:
1. In A, merge the known `th:at:Organization/Cost Center` with the known `ot:Organization`.
2. In B, merge B's `t1` with `ot:Organization`.

A's section then shows a second block marked `t1`, holding Cost Center and the first merge's note. A merge anchors
its section by the thing that survives the chain, and where a chain's notes go is Q-M8-2 (extended), which K-Q2 told
the builder to keep. Fixing this needs that answer, so the builder left it.

### J-M8-3: the note names a key no save writes

**Case** (the report's steps).
- `th:at:…version-8` is merged in the second reply's section with `th:at:…capacity-gb-2`. Both are known.
- Both were accepted at the same second, so R-S39 rule (3) keeps `capacity-gb-2` by key order.
- The only item about `version-8` is Version. It is reconsidered with no decision, so its carried record is what is
  held.
- Nothing the save holds names `capacity-gb-2`: Start, which named it in the previous SDD, is accepted again about
  reply 1's `t2`.

**The save is R-S39's, and the CLI is not involved.**
- C-S6 runs inside the page. R-S39 *Merge* says: "A carried attribute about the other thing is not re-pointed, since
  a carried mapping is byte-identical (R-S17): it moves to `open`, for the person to decide again."
- W-CS6-Δ48 pins exactly this in the CLI: Purchase Date's carried mapping "moves to `open`".
- So Version is written open. The survivor `capacity-gb-2` is then named by no mapping. Step 7 ("Every thing no
  mapping names is dropped") does not write it, and it goes to `retiredThings` with `mergedInto` null ("every
  `mergedInto` resolves, a dropped survivor moving to `retiredThings`"). `version-8` goes there with `mergedInto`
  `capacity-gb-2`.
- The page's save equals the CLI's. Its own check `notRecorded` agrees: the page has always treated a carried
  attribute that a merge reopens as open.
- No CLI change is needed, and none was made.

**The note was wrong, and is fixed.** CV-O2 (Q-M7-3, option B) says: "While it is determined, the note reads `{a} and
{b} will be saved as {survivor}.`, `{survivor}` exactly the key that a save made now writes for the thing that
survives", and an undetermined note "names no key that a save would write". The page named `th:at:…capacity-gb-2`,
which the save does not write.
- **Fix** (`thingModel`): after the merges, a chain whose survivor no mapping held by a save made now would name reads
  the neutral text. This is the same treatment as an undetermined chain (K-Q2). A save names the survivor through:
  - a type it writes (accepted, or carried with no decision);
  - an attribute accepted in this session, re-pointed;
  - a carried attribute with no decision that no merge or split reopens (`savedNames`).
- **The builder's reading.** CV-O2's definition of *determined* says a known thing resolves "when the save carries
  it". The page, like C-S6's thing references, counts a thing of the previous SDD as carried before step 7, so here
  both things resolve and R-S39's rules do choose `capacity-gb-2`.
  - The builder keeps that, and adds only that the note must not name a key the save does not write. This changes the
    page only where it named such a key.
  - **The other reading:** "carries" means "writes". Then `capacity-gb-2` would not resolve, and the note would also
    be neutral in the passing run's order. That is a question for the spec delegate if it matters.
- **The passing run's order** (a second test): `version-8` accepted a second earlier, so it survives. Version's
  carried record names it, and the note still reads `… will be saved as th:at:…version-8.`, the key the save writes,
  with both evidences.

**Not fixed: it needs a ruling.**
- While the merge stands, Version still reads `Reconsidering. The acceptance by Dana Reviewer from the previous SDD is
  what will be saved unless you decide again.`, and CV-O2 says "A reconsidered item with no decision in this session
  is decided by its carried record". But the save writes it open, as R-S39 says.
- No RV-O1 text says that a merge reopens a carried item. CV-O3's "records exactly the decisions held" reads one way or
  the other depending on whether that reopening counts as held.
- The options, for the spec delegate:
  - (a) a fixed text on such an item, saying the merge reopens it, with the save as now;
  - (b) a refusal of such a save, with its reason;
  - (c) R-S39 re-points a carried attribute to the survivor. That is a CLI change, against W-CS6-Δ48, and needs its
    own witness.
- The builder changed neither the save nor the item's text.

### Tests

- **Site tests:**
  - *J-M8-2*: the confirmed case, the control, and A kept for the confirmation alone.
  - *J-M8-3*: the note, the save as R-S39 writes it, and the control.
  - *J-M8-3, the passing run's order.*
- **Browser scenes:** *J-M8-2* and *J-M8-3*, the reports' steps through the controls.
- **Before the fix**, on the page built from `bb83394` (`8bad6d02…`):
  - site 116/118 (J-M8-2 and J-M8-3; the passing run's order already passed);
  - browser 84/86 (J-M8-2 and J-M8-3).
- **After the fix**, all pass.

**Page and suites.** `dist/index.html`: 2,490,928 bytes, sha256
`fbd2929e720977e21c30286dcceee397d2ea1b6d204e5f9ebe7defba8a19ed9c`.

| Suite | This branch |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 118/118 |
| Project mode | 45/45 |
| Browser scenes, three runs | 86/86, 86/86, 86/86 |

## 17. The J-M8-2 variant made by merges (N-Q2), and N-Q3 checked (branch `p8-m8build6`)

*Added 2026-12-15 by the SDD builder: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for
Aaron Damiano.*

**Base and reading.**
- Branch `p8-m8build6`, with `prop-008` at `98051cd` merged in: §16 as `62deda9`, and the spec delegate's N-Q1 to
  N-Q3.
- The builder read the new CV-O2 text (**Merge with…**, the dated note on N-Q2, and N-Q3's clarification of
  *determined*), the CV-O3 note on Q-M8-13, and N-Q1 to N-Q3 in `m8/spec.md`.
- It read no `judge*` file. `m8/j-m8-4/` is not on the branch.

### N-Q2: the fix

**Case** (§16's related case). The inputs are W-PRO8-Δ16's.
1. In reply A's section, **Merge with…** on the known `th:at:Organization/Cost Center` (T), choosing the known
   `ot:Organization` (K). K survives by R-S39 rule (1).
2. **Accept** Cost Center.
3. Paste reply B. In B's section, **Merge with…** on B's `t1`, choosing K.

**Before the fix**, A showed:
- its own `t1`;
- a second block marked `t1`, with A's report, holding Cost Center, the first merge's note and a pointer to B's merge;
- no block for K.

**The fix** (`review()`).
- In a section R, a thing is shown by the thing its merges lead to, but only as far as the merge that puts it into
  another reply's thing (`localRoot`).
- So:
  - a merge made in R keeps R by that thing, as a Confirm assessed already did (§16);
  - the merge's note is on that thing's block;
  - R's items about it, and about the things merged into it, are held there.
- Where no merge crosses into another reply's thing, this is the old rule unchanged.
- The note keeps the chain's text (K-Q2): it names the key of the thing that survives the chain, or reads the neutral
  text.

**What A shows now** (CV-O2, N-Q2):
- its own `t1`, with no item;
- exactly one block for K, by its key (`data-known`, A's report). It holds:
  - the first merge's note, in the chain's neutral text (B's `t1` and K are two referents), with its **Clear
    decision**;
  - Cost Center.
- T has no block in A, and nothing in A is marked as B's `t1`.
- **Clear decision** there undoes the first merge.

**Kept as they are (open):**
- **Q-M8-12 (i):** K's block also gives the merged-into text for B's merge, `ot:Organization is merged into t1 of
  Reply {hB} and will be saved with it.`, with **Go to the merge**, and offers no act but the note's **Clear
  decision**.
- **Q-M8-2 (extended):** B's `t1` holds B's merge note and the pointer for the first merge (`th:at:Organization/Cost
  Center of Reply {hA} is merged into t1; …`), as before.

**The control** (no merge in B) is unchanged. A shows K's block with Cost Center, the note `… will be saved as
ot:Organization.`, and its acts.

### N-Q3: checked, and one exactness fix

**The reading.** N-Q3 says "the save carries it" is R-S40's carried, judged before R-S39's merges, and that a
determined survivor, or chain, which a save would not write to `things` gets the neutral note.
- The page already judges *resolves* that way: `actThings` starts from `carryPrevious`, before the merges.
- §16 added the neutral note for an unwritten survivor.

**What the check found.** §16 counted a survivor as written when any mapping named it. R-S39 step 7 writes a
referent (a thing keyed by its type's key) "only while its type's mapping is in `mappings`", whatever names it.
- The page now uses step 7 exactly:
  - a referent survivor is written while its type is accepted in this session, or carried with no decision;
  - any other survivor is written while an attribute the save writes names it.
- The difference can arise only where the type's mapping is neither carried nor decided, and an attribute names its
  referent. The save is then refused (E-ACC-ABOUT), so the note used to name a key that no save writes.
- No scene reaches that case: it needs a schema whose type changed, with a reply for it. The builder verified it
  against `core/things.mjs` step 7, not by a test.

Nothing else changed. Q-M8-13 (N-Q1) is untouched: the save still writes such a carried item open, as C-S6 does.

### Tests

- **Site test** *N-Q2*: A's and B's blocks, **Clear decision** on A's note, and the control.
- **Browser scenes** *N-Q2* and *N-Q2 control*: through the controls.
- **Before the fix**, on `fbd2929e`: site 118/119 and browser 87/88. The failure was N-Q2 in both; the control passed.
- **After the fix**, all pass.

**Page and suites.** `dist/index.html`: 2,492,214 bytes, sha256
`3737e3df36486408e7abe3cd90187f95f586dfc0fa003245c5ef2cfef4a0acac`.

| Suite | This branch |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 119/119 |
| Project mode | 45/45 |
| Browser scenes, three runs | 88/88, 88/88, 88/88 |

## 18. The judge's bug report J-M8-5: a Go to pointer names one section and focuses another (branch `p8-m8build7`)

*Added 2026-12-16 by the SDD builder: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for
Aaron Damiano.*

**Base and reading.**
- Worktree `C:/Users/aaron/sdd-wt/m8build7`, branch `p8-m8build7`, from `prop-008` at `e5af1f3`.
- The builder read `m8/j-m8-5/`: the README, the inputs and the two outputs. It did not run `repro.mjs`.
- It read CV-O2, *Where an act on a thing is made*, and the **Merge with…** pointers, and UI-CONTRACT's `go-to-*`
  rows.
- It read no `judge*` file and nothing in `m8/judge-*/` or `m8/ci-*`.

**The case** (the report's steps).
1. In reply Y's section, **Confirm assessed** on the known `ot:Server 1`.
2. In X's section, merge `th:at:Server 1/Notes 2` into the known `ot:Data "Center" 0`.
3. In Y, merge `ot:Server 1` with `ot:Data "Center" 0`.
4. In X, **Split…** `ot:Data "Center" 0`.

The confirmation is then shown in both X and Y, on `ot:Data "Center" 0`'s block. Each block is authoritative for one
of the two merges, and so holds "any confirmation of either thing". Whether it should be shown in both is Q-M8-7,
open, and the builder left it as it is.

X's `Split from` block says `The confirmation of ot:Server 1 is on its block in Reply b8737c5d.` (Y). But its link
found the first confirmation on the page, which is X's.

**The cause.** Every Go to link (`goTo` in `site/app.mjs`) searched the whole page for its target: the first merge note
with the merge's id, the first `Split from` block not marked elsewhere, or the first confirmation of the thing. It
never searched the section its text names.
- That is right only while one section shows the target.
- Q-M8-7's case shows a confirmation twice, so a pointer naming the later section focused the earlier copy.

**The fix.**
- Each pointer the review gives (`confirmedElsewhere`, `splitElsewhere`, `mergedInto`, `mergedFrom`) now carries the
  full report of the section its `{h}` names (`report`).
- Its link searches that section first ("brings the authoritative … into view and focuses it", CV-O2 (iii)).
- This does not change where anything is shown or what any pointer says. It decides nothing of Q-M8-7.
- If the section a pointer names shows no target, the link falls back to the first target on the page, as before
  (below).

**The siblings, checked.**
- **`Go to the merge`, from both the merged-into and the merged-from notes.**
  - A merge note is shown only in its authoritative section (`here`), so the page-wide search could not go wrong for
    it today.
  - It now searches the named section too.
  - In the J-M8-5 state, both merge pointers (X to Y's note, Y to X's note) focus their notes in the named section,
    before and after the fix.
- **`Go to the split`.** The authoritative `Split from` block is shown only in the split's section, and blocks
  elsewhere are marked `data-split-elsewhere`. So it was right before, and it now searches the named section too.
- **`Go to the confirmation`.** This was the defect, now fixed.
- **A related case, not fixed: it needs a ruling (Q-M8-12 (ii)).**
  - The case: a confirmation made in A on a known thing that a merge in B puts into B's `t1`, then a split of B's `t1`
    in B.
  - Under Q-M8-12 (ii) the page shows the confirmation on B's `t1` (A2) and none in A, whose known block only points
    at the merge.
  - The split block in B says `The confirmation of th:at:Organization/Cost Center is on its block in Reply {hA}.`, but
    A shows no confirmation. The link falls back to B's copy, as the page did before.
  - The text and the target disagree, and only Q-M8-12 (ii) can settle it:
    - under A1, A would show the confirmation;
    - under A2, the pointer would name B.
  - The builder found it with a scratch session: `sdd-thing-ice`, `ot:Organization` and Name reconsidered, two replies
    in the W-PRO8-Δ16 shape that also map Name about `t1`, Confirm assessed in A, the merge in B, then a split of B's
    `t1` moving Name. No test pins it.

**Tests.**
- **Site** *J-M8-5*: the report's inputs and steps through the session. It checks:
  - every pointer carries the report of the section its `{h}` names;
  - that section holds the target;
  - the split block's confirmation pointer is in X and names Y;
  - the control (the same steps without Confirm assessed) has its two merge pointers right.

  W-PRO8-Δ16, Δ17 and Δ18 compare whole pointer objects, so their expectations now include `report`.
- **Browser** *J-M8-5* and *J-M8-5 control*: the same steps through the controls. Each Go to link on the page is
  clicked, and the scene checks that the focused element is the right kind, in view, and in the section the link's
  text names.
- **Before the fix**, on `3737e3df`:
  - browser 89/90: J-M8-5 fails (the confirmation link focused X's copy), and the control passes;
  - site 119/120 with the test as first written, its control then being the report's (no merge in X).
- **After the fix**, all pass.

**Page and suites.** `dist/index.html`: 2,493,382 bytes, sha256
`7872cf8ae2981c998805c1c95d11595e16f33418dff1888d2b6c8e1c9ae1da4e`.

| Suite | This branch |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 120/120 |
| Project mode | 45/45 |
| Browser scenes, three runs | 90/90, 90/90, 90/90 |

## 19. The judge's bug report J-M8-6: after a merge takes a known thing's confirmation onto its block, a split block's pointer names the reply where it was made (branch `p8-m8build8`)

*Added 2026-12-17 by the SDD builder: Claude, an agent, at the direction of the orchestrator (Claude, an agent), for
Aaron Damiano.*

**Base and reading.**
- Worktree `C:/Users/aaron/sdd-wt/m8build8`, branch `p8-m8build8`, from `prop-008` at `043bc3b`.
- The builder read `m8/j-m8-6/` (the README, `repro.mjs` and `repro-output.txt`) and ran `repro.mjs` as a black box.
- It read CV-O2, *Where an act on a thing is made*, and the passage of CV-O2 on an earlier reply's section and a known
  thing merged in a later one (the M-Q1 clarification, which quotes the merge's authoritative block as holding "any
  confirmation of either thing"), **Confirm assessed**, W-PRO8-Δ19 and W-PRO8-Δ20, and UI-CONTRACT's rows for a split
  and a confirmation shown in another reply.
- It did not read Q-M8-12's own text (`m7/spec-open-questions.md`) or `m8/ISSUES.md`: neither is in its permitted set.
  It took A2's wording from the J-M8-6 README's quotation, and the ruling that A2 stays from the orchestrator.
- It read no `judge*` file, nothing in `m8/judge-*/` or `m8/ci-*`, nothing in `harness/` but `UI-CONTRACT.md`, and
  none of `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/` or `aids/`.

**The case** (the report's steps; `L4` is the known `th:at:object-type-attribute~1contract-1~1label-4`).
1. In reply A's section (`f225f73e`), **Confirm assessed** on L4.
2. In reply B's section (`40f6311a`), **Split…** of L4 and **Merge with…** `t2`, in either order.

The page shows the one confirmation on B's L4 block, the merge's authoritative block (A2). A and the other sections
show L4 with the merged-from note only. B's `Split from L4` block said `… is on its block in Reply f225f73e.`, which
shows no confirmation, and its link focused B's. This is the case §18 left for Q-M8-12 (ii).

**The cause.** `confirmedElsewhere` (`site/session.mjs`, `review()`) always named the section where the act was made
(`b.confirmation.section`). The merge's authoritative block takes the confirmation to another section. Nothing then
checked that the named section still shows it.

**The decision: the pointer names B.** The other form was no confirmation pointer on that block. The reasons:
- CV-O2 (iii): the pointer says `The confirmation of {thing} is on its block in Reply {h}.`, and `Go to the confirmation`
  "brings the authoritative confirmation into view and focuses it". The text and the link have one target: the
  authoritative confirmation. Under A2 that is on the merge's block in B (the merge's authoritative block "alone holds …
  any confirmation of either thing"; A2: "the known block in A says the confirmation pointer, naming B"). So any
  pointer to it names B.
- The split block must still say something. **Confirm assessed** says "a confirmation of the thing split covers the
  thing the split makes", so the block may neither re-offer **Confirm assessed** nor show the ICE note as if
  unconfirmed. It also may not show a second confirmation (UI-CONTRACT: "Exactly one `confirmation` per thing on the
  page"; the README: one confirmation). With no pointer, the block would either re-offer the act or say nothing about a
  confirmation that covers it. Neither is in the text.
- (iii) speaks of "another section's block for that thing", and here the split block is in the confirmation's own
  section. That clause was written for the one block a section shows for a thing (the removal clause). A `Split from`
  block is a second block in the same section, for another thing that the confirmation covers, and the text does not
  name it. The page already gives a `Split from` block a pointer in a section that shows the confirmation: J-M8-5's
  split block in X, where X shows a copy under Q-M8-7. The §18 site test and browser scene pin that pointer. Naming B
  keeps that form, and its text and target agree.
- The fix also leaves the repro able to follow the link (step 9). Without a pointer, its click would have no element.
- This is a reading of text the spec does not settle in so many words. If the registrar prefers no pointer on a block
  in the confirmation's own section, the change is in the same pass, and only the split block's presentation is left to
  decide.

**The change** (`site/session.mjs`, `review()`, one pass after the sections are built; nothing else).
- It collects the sections whose blocks show each confirmation.
- If a pointer's named section (where the act was made) shows it, the pointer is left as it was.
- Otherwise the pointer names the pointer's own section if that shows it, else the first section that does. Its `{h}`
  and `report` are that section's, so `goTo` (J-M8-5) searches the right section.
- Placement (A2), the confirmation, the merged-from notes and every other pointer are unchanged.
- No case without a merge reaches the new branch. There the section where the act was made always shows the
  confirmation.

**Tests.**
- **Site:** *J-M8-6* (split then merge), *J-M8-6* (merge then split) and *J-M8-6 control* (no merge). The test drives
  the session with the report's inputs and steps and checks:
  - which sections show the confirmation (B; A in the control);
  - the split block's pointer `h` and `report` (B; A in the control);
  - with §18's `pointersOf`, that every pointer's named section holds its target, and that none names A for the
    confirmation.
- **Browser:** *J-M8-6*, *J-M8-6 merge first* and *J-M8-6 control*. The scene runs the same steps through the controls
  and checks:
  - exactly one `confirmation` on the page, in B (A in the control);
  - with §18's `followPointers`, every Go to link focuses its target, in view, in the section its text names;
  - the split block's Go to the confirmation names B (A in the control).
- **Before the fix**, on page `7872cf8a…da4e`:
  - site 121/123: the two merge cases fail (the pointer `h` is `f225f73e`), and the control passes;
  - browser 91/93: the same two fail (`go-to-confirmation` from `40f6311a` names `f225f73e` and focuses in
    `40f6311a`), and the control passes;
  - repro `defect: true` and `--merge-first` `defect: true`; `--no-merge` `defect: false`.
- **After the fix**, all pass.

**Page and suites.** `dist/index.html` (ignored, not committed): 2,494,659 bytes, sha256
`3f83be46f515582cf5a1080740a836a75deb1342afa4b191155fa44b8c1b9b34`.

| Suite | This branch |
|---|---|
| Witnesses (`src/test/witnesses.mjs`) | 280/280 |
| Schemas | PASS |
| Site | 123/123 |
| Project mode | 45/45 |
| Browser scenes, three runs | 93/93, 93/93, 93/93 |
| `m8/j-m8-6/repro.mjs` | `defect: false`; `--merge-first` `defect: false`; `--no-merge` `defect: false` (names `f225f73e`, unchanged) |

**Not verified.**
- `harness/` was not run: it is outside the builder's set, so `v-o10.mjs --recorded 116cde0` was not run.
- No `npm` script was run: the only `package.json` is under `harness/`, which the builder did not read.
- No case was built where a split is made in the same section as the confirmation with no merge. The page shows a
  confirmation on such a split block, and this change does not reach that branch.
- A2's own wording says A's known block "says the confirmation pointer, naming B". The page shows A's L4 block with the
  merged-from note only (`Go to the merge`). The builder left that as it is, as directed (keep A2 as the page shows
  it), and notes it for the orchestrator.
- **Disclosure:** nothing outside the permitted set was read. During a test run, one edit dropped a space in an
  unchanged line of `site/session.mjs`. The builder restored the space, rebuilt the page and ran every suite and the
  repro again on the final page.

## 20. UAT-1, the mapping card (branch `p8-m8build9`)

*Added 2026-12-18 by the SDD builder: Claude, an agent, at the direction of the SDD orchestrator (Claude, an agent), for
Aaron Damiano, registrar and product owner.*

**Base and reading.**
- Worktree `C:/Users/aaron/sdd-wt/m8build9`, branch `p8-m8build9`, from `prop-008` at `ddc4624` (the UAT-1 spec).
- The builder read CV-O2 *The mapping card* and CV-O3 *The save preview* (with *A pure preview*, *Where the outcome is
  shown*, *Nothing stale*, *Related blocks*, *Recovery for a blocked relation*, *The save outcome on a card*), RV-O1,
  RV-O4, V-O1, W-PRO1-Δ32 to Δ37 and the restated W-PRO1-Δ13, Δ16 and Δ31 in `spec/sdd-operator.md`; the UAT-1 rows
  of `harness/UI-CONTRACT.md`; the addendum of `m8/spec.md` (UAT1-Q1 to Q4 and the routine choices); and
  `m8/uat-projects/make-uat-projects.mjs`.
- It read no `judge*` file, nothing in `m8/judge-*/`, `m7/ci-*` or `m8/ci-*`, nothing in `harness/` but
  `UI-CONTRACT.md`, none of `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/` or `aids/`, and not the worktree
  `m8judge-r`.

**What changed, and why.**
- `site/session.mjs` (no act, rule, message or format changed):
  - `preview()` is `buildSdd()` itself on the state as it is, returning `{saves: true}` or the first refusal as a save
    would show it. Save's own code, so a preview and a save of one state cannot differ (D3).
  - `previewPlacement()` places the preview's rows by the rule a refused save's rows used (`placeRefusal`, factored out
    of `outcomeView`): item, thing block, merge note, split block, previous-SDD line, or the outcome area.
  - `finalMappings()` (factored out of `buildSdd`) is what a save made now would record. The card's `Selected for
    saving` column and D4 read it.
  - `sameCause(key)` (D4) judges each other reference and containment of that SDD alone, with C-S6's own
    `relationRangeFailure`. It lists those whose failure names the same type.
  - `cardBasis()` collects what the card reads. `REFERENCES_HEADING` is now `References`; the read-only review (CV-O4)
    keeps `References and containments`.
- `site/card.mjs` (new): the card model and RV-O1's fixed texts. It covers titles, the three-column comparison, the
  relation line and end-type lines, effect lines, details, the item outcome with recovery and related blocks, the five
  answers, placement (D1) and views. It reads only; every quoted value is a quoted part.
- `site/app.mjs`:
  - Each render makes the preview by calling the session, never through `doAct`. So it records no act, starts no
    autosave and commits no typed Null-equivalents entry (only Save does).
  - Save-check rows carry `data-save-check` and are only the current preview's.
  - `onSave` calls `buildSdd` again and no longer puts a refusal into `S.outcome`. The row is already the preview's,
    for the same state. The notice beside Save is unchanged.
  - Live items are mapping items: title, values table, relation line, controls under `Decide this {kind} only`, each
    with its effect line, `<details>` (closed, open state kept by the view), and the outcome.
  - Type cards sit in thing blocks, under `Contained types`, in `Carried from the previous SDD` and among the loose
    items. Views have no control. Go to opens the item's details.
  - The read-only review (CV-O4) keeps its old rendering.
- `site/style.css`: the card and the three columns (LLM dashed, previous muted, selected solid and bold).

**Decisions under the text.**
- A C-S4 row on an item stays outside the details (UAT1-Q1 A). A save-check row is inside them.
- A view shows the relation line but not the end-type lines: CV-O2 names only "its relation line".
- Answer 5, when the preview refuses on nothing of the card: `Save is blocked elsewhere; nothing is saved until that is
  decided.`, with the notice's own Go to link. `No preview yet: {save} is not available.` only with no schema, or a
  project not live.
- An item outcome for a refusal other than E-ACC-RANGE on a reference or containment shows its head and the refusal's
  own message, quoted (UAT1-Q4 A). E-ACC-ABOUT adds the hint.
- A refusal with no place of its own showed its row in the outcome area, with the preview note. Superseded by
  `d707024` (below). *Corrected 2026-12-18:* W-PRO7-Δ2 (b)'s E-ACC-MISMATCH is not such a refusal. It is the binding's,
  and its row is beside the previous-SDD line.

**Tests.**
- New: site 6 (purity; preview equals save along the U3 path and its ways out, and a save after an act judges anew; D4;
  the Δ32, Δ33 and Δ35 models); project mode 1 (W-PRO1-Δ34 (b): no file, no autosave, no act in a project; Save
  validates again); browser 23 checks covering W-PRO1-Δ32 to Δ37 (Δ34 (a) is the browser purity check).
- Restated (each with a comment citing the text):
  - *UI-CONTRACT reply sections*: the heading reads `References` (RV-O1). In Carried, a containment follows its type's
    item (D1); the others stay in skeleton order.
  - *W-PRO1-Δ31*: the row is in the details, the hint in the outcome.
  - *W-PRO7-Δ2 (b)*: its rows are counted without the save-check row.
  - The merge-note readers of *Task J question 3*, *J-M8-1*, *N-Q2* and *W-PRO8-Δ23* read the note without the save
    check's row and preview note, which CV-O3 now puts on the note.
- **Before** (the new tests on the unchanged page `3f83be46…9b34`): site 123/129 (the 6 new), project 45/46, browser
  93/113 (2 restated, 18 new; two drivers threw, hiding later checks).
- **After**: all pass (table).

**Page and suites.** `dist/index.html` (ignored, not committed): 2,553,361 bytes, sha256
`596dff1969e6fe1124571591eda765c51d26daa76d9a337ee2c3887d2319bed3`.

| Suite | Before this change | This branch |
|---|---|---|
| Witnesses (`src/test/witnesses.mjs`) | 280/280 | 280/280 |
| Schemas | PASS | PASS |
| Site | 123/123 | 129/129 |
| Project mode | 45/45 | 46/46 |
| Browser scenes, three runs | 93/93 | 116/116, 116/116, 116/116 |

**Replay (U3 in project mode).** The builder made project 2 with `make-uat-projects.mjs` into a new temp folder, then
drove the built page headless (Playwright, fresh profile) from http with a stand-in folder picker: Rerun from current
SDD, Reconsider `ot:Server`, Build prompt, paste `full/proposal-server-ct.txt`, Check reply, Accept `ot:Server`,
Reject `ct:ot:Blade Server`, Clear decision. In state 2:
- Blade Server's card, in Reply 8d7ad880 and in Carried alike:
  - the classification and Describes are carried (Computer), with `Carried from the previous SDD: the acceptance by
    Aaron Damiano, 2026-10-27T18:00:00Z. This is not a new acceptance.`;
  - `Relationship to Server` reads `Recommended in Reply 8d7ad880: No relation` and `Selected: Blade Server — continuant
    part of → Server`, carried;
  - the decision reads `Type mapping: carried from the previous SDD. Containment: carried from the previous SDD,
    reconsidered.`;
  - the outcome reads `Save blocked by this card's containment. "continuant part of" relates continuant to continuant.
    Server's selected class, process, is not continuant, so "Blade Server — continuant part of → Server" cannot be
    saved.`, then the preview note ending `Save SDD to project validates again.`
- Server's outcome: `Save blocked: ct:ot:Blade Server cannot be saved with this type's selected class, process.`, with Go to.
- Hard Drive's outcome: `Save blocked: this card's containment is blocked by the same cause as ct:ot:Blade Server.`, with Go to.
- The containment item:
  - its line: `Blade Server (Computer) — continuant part of → Server (process)`;
  - Server's class line: `process, selected in this session from Reply 8d7ad880. The previous SDD has Computer.`;
  - its outcome: the cause; step 1 on Server, with Clear decision and Go to; step 2, with Reject first, then Accept No
    relation as a statement of meaning; `Also blocked by the same cause: Hard Drive's relationship to Server`; the
    preview note last.
- The one save-check row (E-ACC-RANGE) is in its details. The page raised no error.

**Not verified.**
- `harness/` was not run: it is outside the builder's set. No `npm` script was run.
- The replay is headless. No person looked at the layout, and no screen reader was tried on the table, details or
  links.
- D4 and the recovery are judged only for E-ACC-RANGE on references and containments (UAT1-Q4 A).
- The spec restates W-PRO1-Δ13, Δ16 and Δ31 but not the merge-note scenes above, W-PRO7-Δ2 (b) or the UI-CONTRACT
  carried order. Their texts still hold as read. The builder names them for the spec delegate.

**Addendum 2026-12-18: the styling pass, and the spec delegate's answers (`d707024`).** At the orchestrator's direction.
- *Styling* (`site/style.css` only; no text, DOM order or behaviour), to match the approved mockup:
  - Readable names in cards, views, value tables, effect lines, outcomes and recovery are in the body font, with no
    chip. Keys and CURIEs in the details, and RV-O4 rows, keep the code look.
  - The three value states, in light and dark: LLM a dashed outline in its own hue; previous a grey fill with muted
    text; selected a solid accent border with a thicker left edge, bold. A cell with no value is muted and italic.
  - Each control is on its own row: the button at its natural width, its effect line beside it. Keep as carried and
    Reconsider are outlined, as Reject is.
  - The builder checked this on a headless screenshot of U3 state 2.
- *Merge.* `prop-008` at `d707024` was merged into this branch (no rebase). The builder read the answers in
  `m8/spec.md`, the dated CV-O2, CV-O3 and §13 preamble changes, and UI-CONTRACT's view, carried-order,
  texts-without-the-save-check and refusal-with-no-place rows.
  - (1) The restated tests stand as restatements; no outcome changed.
  - (3) Views show no end-type line, as already built.
  - (2) Preview rows before any save are intended (UAT1-Q5, for the registrar).
- *New for (2)*, CV-O3 answer 5 (iv) as clarified:
  - A refusal the notice gives with no link has no save-check row (the outcome-area row is dropped).
  - Each card's answer 5 then holds `outcome-text`, then `outcome-message` (the message, quoted), and no link.
  - `site/card.mjs` gives the message and `outsideRows`; `site/app.mjs` renders them.
- *Tests for (2)*:
  - *Site:* `UAT-1 CV-O3 answer 5 (iv)`. The page reaches no such refusal, so the test alters the stored paste after
    its check, which makes C-S6 refuse with E-ACC-MISMATCH (R-S18, key null) on no act and no binding. It checks that
    the preview equals the save, that no save-check row is placed, that every card reads blocked elsewhere with the
    quoted message, the preview note and no link, and that no item has an outcome.
  - *Browser:* in W-PRO7-Δ2 (b), before any Save SDD:
    - the E-ACC-MISMATCH row is directly after the previous-SDD line, then the preview note;
    - no notice is shown beside Save SDD;
    - any card's Save outcome has Go to the previous SDD and no message. That contract's review shows no type card, so
      this part is vacuous there.

| Suite | After the addendum |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 130/130 |
| Project mode | 46/46 |
| Browser scenes, three runs | 117/117, 117/117, 117/117 |

Page: `dist/index.html` 2,556,296 bytes, sha256 `3b94568e8470420245fbebc2141d2964841e8a33f88b3f70ad3d7d8ace3bad74`.

**Addendum 2026-12-18: two departures from UI-CONTRACT's *The item's outcome*, and `18112eb`.** At the orchestrator's
direction. No visible wording changed.
- *The fixes* (`site/app.mjs`, `itemOutcomeEl`; the card model is unchanged):
  - `recovery` holds its heading `What to review, in this order:` as its own text, with step 1 (`recovery-review`) and
    step 2 (`recovery-decide`) as children. Step 2 holds its first sentence, then the `recovery-option` elements.
    Until now the options were siblings of step 2, and the heading was a child paragraph.
  - On an item D4 names, `outcome-head` carries the link `Go to {key}` (`outcome-link`). Until now the link was in a
    paragraph after the head.
- *Tests* (browser; the site tests read the card model, which holds no DOM structure):
  - The scenes' outcome reader follows the contract: the heading as `recovery`'s own text, step 2's sentence without
    its options, the options counted inside step 2, and the head's link inside the head.
  - W-PRO1-Δ33 (3) checks that both options are inside step 2. W-PRO1-Δ33 (5) checks that Hard Drive's head reads
    `… by the same cause as ct:ot:Blade Server. Go to ct:ot:Blade Server`, with the link in the head. W-PRO1-Δ36 (a)
    checks Hard Drive's heading and its options inside step 2. W-PRO1-Δ37 (b) checks that Reject alone is inside
    step 2, and step 2's sentence exactly.
- *`18112eb` merged* (no rebase). The builder read the addendum *the judge's Task R questions* in `m8/spec.md` and the
  clarified W-PRO1-Δ34 (a) and Δ37 (a). Two scenes were adjusted to them:
  - W-PRO1-Δ34 (a) compares, before the first change of Your name and after it is set back, the text of every `reply`
    and `carried` section, the text of `save-refusal`, and every button with its disabled state. Until now it compared
    save-check rows and card answers, including the Erin state.
  - W-PRO1-Δ37 (a)'s "no text says an option passes" covers the item outcomes, the cards' Save outcome answers and the
    effect lines. Until now it searched the whole page's text.
  - The correction of W-PRO8-Δ22 to W-PRO8-Δ21 (a) touches no test here. The References check is in the UI-CONTRACT
    reply-sections scene.

| Suite | After this addendum |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 130/130 |
| Project mode | 46/46 |
| Browser scenes, three runs | 117/117, 117/117, 117/117 |

Page: `dist/index.html` 2,556,481 bytes, sha256 `29cc96c1f14a3ef98f9abf9f11f6a3f99121c6dba7bd4159aad94a52e60af73e`.

**Addendum 2026-12-18: the ruling on UAT1-Q5 (option A) and Task S (`e855ff7`).** At the orchestrator's direction.
`e855ff7` merged (no rebase). The builder read the addendum *UAT-1, the registrar's ruling on UAT1-Q5 and Task S* in
`m8/spec.md`, the changes to CV-O3, RV-O1 and V-O1, W-PRO1-Δ16 as restated, and the new UI-CONTRACT rows.
- *`Nothing was saved` is reserved* (CV-O3, RV-O1; UI-CONTRACT *Reserved for a refused save*). The page's own two
  refusals now have their preview forms (`site/card.mjs`, `unnamedPreview` and `notRecordedPreview`). An item's outcome
  and a card's answer 5 use them where a save's text was quoted before:
  - `A {act} act was made with no name ({target}), and an SDD records who made each decision. Clear it and make it
    again with your name.`
  - `This save would not record your decisions as made, on {key}.` With no key, the slot holds `the things`, as the
    save's own text fills it (`session.mjs`, `notRecordedRefusal`).
  - Answer 5 (iv), a refusal with no link, now gives the same message parts. Until now it quoted the save's text.
  - A C-S6 message is quoted as SDD gives it. The last fallback is `—`, no longer `Nothing was saved.`
  - `session.preview()` now says whether the refusal is the not-recorded one (`notRecorded`), because its key may be
    null. The save's texts are unchanged. So is the notice beside Save SDD.
- *W-PRO1-Δ16 restated* (browser, two scenes from W-PRO1-Δ13 to its first Save SDD):
  - (a) The notice exactly. With the details closed, the outcome head `Save blocked by this containment.`, the cause
    and the preview note last, outside the details. Opened, the details hold the one save-check row (E-ACC-RANGE, the
    notice's message). W-CHK-GENERIC stays on t1, outside any details. The decisions are unchanged.
  - (a) also checks that no `item-outcome`, `answer`, `preview-note` or `data-save-check` element holds `Nothing was
    saved`, and that the link focuses the item with its details open. Reject then moves the one row to Hard Drive.
  - (b1) Checking the same reply again leaves no notice. (b2) The outcome on Blade Server and its one save-check row,
    in its details, remain, and no preview text holds the reserved words.
- *Site tests* (two new):
  - A replayed Accept held with no name: the item's outcome and its card's Save outcome give the preview form, and the
    save's own text still holds `Nothing was saved`.
  - A not-recorded refusal, with a key and with none: the preview form on the item and in every card, never the
    reserved words.
- *One save-check row* (CV-O3 distinction 3). No change was needed:
  - The page draws save-check rows only from the current preview, which is built at each render and never kept.
  - `placeRefusal` places its single row once, where a save's row would be.
  - Rows outside an item appear only when the notice links to them.
  - Card answers, outcomes, D4 lines and the notice are not marked `data-save-check`.
  - W-PRO1-Δ16 (a) and (b), and the W-PRO1-Δ32 to Δ37 scenes that read save-check rows, compare them with an exact list.
- *V-O1 distinction 4* is confirmed, with no change:
  - Save SDD first commits a typed Null-equivalents entry through the act path (`doAct`), then calls `buildSdd`.
  - The preview of the state after that commit is made at the next render, not reused from before.
  - The project storage checks (CV-O4) are in `project.save` alone. The preview never reads or writes project storage
    and never downloads.
- *Distinction 5* (no unlisted text) touched nothing else here. The two preview forms are the only new texts.

| Suite | After this addendum |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 132/132 |
| Project mode | 46/46 |
| Browser scenes, three runs | 120/120, 120/120, 120/120 |

Page: `dist/index.html` 2,557,081 bytes, sha256 `4628b58ee2df454d187c04cb3cef1d1dbea59b4c5a3d60846720d43345dc0cea`.

**Addendum 2026-12-18: the judge's J-M8-7, J-M8-8 and J-M8-9, and S-Q1 to S-Q3 (`546bab6`).** At the orchestrator's
direction. `546bab6` merged (no rebase). The builder read the addendum *UAT-1, the judge's Task S questions* in
`m8/spec.md`, the CV-O2 *Details*, CV-O3, RV-O1 and RV-O4 changes it cites, and the UI-CONTRACT *Details* row. It also
read the bug reports `m8/j-m8-7/`, `m8/j-m8-8/` and `m8/j-m8-9/`, and ran their repros as black boxes.
- *J-M8-7, S-Q1 (the details' wording; CV-O2 Details, RV-O1).* `site/card.mjs` (`rawOf`, `heldValue`, `details`) and
  `site/app.mjs` (`detailsEl`). The details now hold CV-O2's lines, in order, each a `data-testid="detail-line"`:
  - `Key: {key}`;
  - `Owner:` and `Target:`, or `Child:`, `Container:` and `Selector:`, one line each;
  - one comparison line per row;
  - `Reply {h} · batch {b} · round {r}`;
  - `Previous SDD {object}.{member}: {value}` for every member of the previous SDD mapping's `provenance`, then
    `acceptance`, in the SDD's order.
  - Every `{value}` is quoted as held. A class or relation reads `{curie} ({label})`, with its CURIE and its label
    each a quoted element, as everywhere else on the page; `sdd:NoRelation` reads `sdd:NoRelation (No relation)`. A
    null is the quoted `null`. A cell with no value is `—`, unquoted.
  - `{object}` and `{member}` are quoted as field names. The line's text is the template's.
  - Until now the key read `Key {key} · {kind}`, and the previous SDD's mapping was one sentence that dropped members.
    A null was the bare word `null`.
  - *A question for the spec (no change made on it):* S-Q1 says "`{value}` is a quoted element", and the UI contract
    says "every `{value}` a quoted element as the artifact holds it". The builder first made `{curie} ({label})` one
    quoted element. The judge's V-O3 clause *a quoted text is a substring of the reliance set*, run as a black box on
    session 265, then failed on every such value (for example `cco:ont00000965 (Directive Information Content
    Entity)`), because no artifact holds that string. So the builder kept the CURIE and the label as two quoted
    elements, which the text's "as the artifact holds it" also reads as. If one element is meant, it is a one-line
    change in `heldParts`.
- *J-M8-8 and J-M8-9, S-Q2 (one block holds a thing's row; RV-O4).* `site/session.mjs`, `placeThingRows`, which
  `review()` calls once its sections are built. A C-S6 row on a thing key (E-ACC-UNCONFIRMED, E-ACC-THING-ACT) is
  moved onto exactly one block:
  - the authoritative block of the first standing act that names the thing (merges as made, then splits, then
    confirmations);
  - else the thing's block in the last section that shows one;
  - never a pointer block.
  - The thing is the token the row was placed under, the things merged with it, and every thing whose saved key is
    `{key}`.
  - For E-ACC-THING-ACT on a key, `refusalOf` places the row under the act C-S6 refuses on: the first merge, then the
    first split, that gives that code on that key when applied with the ones before it (`firstFailingAct(act, key)`,
    the rule the keyless case already used). That act's authoritative block then holds the row. The thing token a
    decision names cannot be used for this: in session 265 it is the rejected type's referent in reply a142, which no
    section shows. The first form of this fix matched the split's thing by the key the page predicts for it, and
    session 265 still showed no row, so that prediction did not give `{key}` there.
  - Until now the row went on every block of that token. So a known thing shown in two sections had it twice
    (J-M8-8). A rejected type's referent in a reply no section shows had it nowhere, while a later reply's split named
    it (J-M8-9).
  - `goTo` (`site/app.mjs`): the notice's `Go to {key}` and a card's answer 5 link, for a thing refusal, focus the
    block that holds the row. Before, they matched the first block by token, which could be A's copy or no block.
- *S-Q3 (a thing key equal to a type's key).* `refusalOf` now gives a thing refusal the place `thing` always. Until now
  it gave `item` when no thing token was found. `placeRefusal` never puts such a row on an item; with no thing token,
  it goes beside the save. In `site/card.mjs` (`onThing`), no item shows an outcome for it. Each card's answer 5 takes
  form (iv), `Save is blocked elsewhere; …`, with `Go to {key}`. Until now the type's card read (i), `Save blocked by
  this card's type mapping.`
- *Tests*, each run first on `4628b58e` (it failed), then on the fixed page (it passed):
  - Site (4 new):
    - J-M8-8: the judge's steps in the session; one row, on B's known block.
    - J-M8-9 in small: Reject thing on reply A's referent of `ot:Laptop` (`full/proposal-things.txt`), then reply B
      (the same reply with one rationale changed), then Split… of B's `t5`. One row, on the `Split from t5` block in
      B, and the save refuses with it.
    - S-Q3 on that case and on the judge's control case: no item outcome, and answer 5 in form (iv) with `Go to {key}`.
    - On `4628b58e`, the J-M8-8 test failed with two blocks and the J-M8-9 test with none; both S-Q3 tests found
      form (i).
  - Browser (6 new):
    - J-M8-7: `ot:Organization`'s lines exactly, with the members read from the fixture; a reply's null
      (`minimal/proposal-null.txt`) as the quoted `null`; a containment's `Child`, `Container` and `Selector` lines.
    - J-M8-8: the judge's steps, with one row at every step, after the press too; the notice's link focuses B's block.
    - J-M8-9: the small case before and after the press; the notice's link and the card's link focus the `Split from`
      block.
    - S-Q3: no item outcome, and the card in form (iv).
    - On `4628b58e`: J-M8-7 found no detail lines. J-M8-8 found two rows, with the link focusing A's block. J-M8-9
      failed in its driver, because the card gave no link.
- *The judge's repros on the new page* (`cb26b44a`):
  - J-M8-8 `repro.mjs`: rows after each step `[0,1,1,1]`, more than one at some step: false.
  - J-M8-9 `control.mjs`: refused true; no row before the press: false; rows after the press: 1. Answer 5 is now
    (iv) with `Go to ot:Organization`.
  - J-M8-7 `repro.mjs`: the lines are as above, and `a value shown as the unquoted word null: false`. Its first
    VERDICT, `previous-SDD line omits … : true`, looks for the old one-line form `Previous SDD: …`. That line is gone:
    every member is now its own line, as the output lists. The builder reads that verdict as keyed to the old wording,
    not as the defect.
  - J-M8-9 session 265, `node harness/props/v-o10.mjs --dist <page> --recorded b6cd6c4 --no-pins --sessions 265`,
    run as a black box with the harness at `546bab6`:
    - On `cb26b44a`: V-O1 7/7, V-O2 7/7, V-O3 2/7. The three *preview equals save* failures (steps 27 and 29 and the
      final press) are gone, as are the two *at most one row* failures `session-265-29cc96c1.txt` lists.
    - The first form of the fix (`2cca7819`) still failed the three, with answer 5 already in form (iv). That is what
      led to the failing-act placement above.
    - V-O3 *an unquoted text is fixed UI text or RV-O1 vocabulary* fails 46,341 times (24,687 on `29cc96c1`). The
      samples it prints are all S-Q1's new lines: `Key: {q}`, `Previous SDD {q}.{q}: {q}`, `Owner: {q}`, `Target:
      {q}`, `Child: {q}`, `Container: {q}` and `Selector: {q}`. The builder reads this as a harness that predates S-Q1
      (the judge's harness is now at `e07c93b`, not yet merged here).
    - V-O3 *a quoted text is a substring of the reliance set* passes on `cb26b44a`. It failed 6,977 times on the
      one-element form; see S-Q1 above.
  - The judge's updated repros (`j-m8-7/repro.mjs`, `j-m8-8/repro.mjs`, `j-m8-9/repro-short.mjs`, from harness
    `e07c93b`) are not yet on prop-008 (still `546bab6`), so the builder has not run them.

| Suite | After this addendum |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 136/136 |
| Project mode | 46/46 |
| Browser scenes, three runs | 126/126, 126/126, 126/126 |

Page: `dist/index.html` 2,563,515 bytes, sha256 `cb26b44a8e012692836312a2e1744ea6d93d436fae390a718ec6d11a0552a551`.

**Addendum 2026-12-18: the S-Q1 follow-up (`f1168fb`), and `{object}.{member}` as template text.** At the
orchestrator's direction.
- `f1168fb` merged (no rebase; merge `892ce09`). Its ruling is two quoted elements for `{curie} ({label})`, with
  `sdd:NoRelation` quoting only its CURIE. The page already did both (`heldParts`), so nothing changed for it.
- `{object}` and `{member}` are now template text, not quoted (`site/app.mjs`, `detailsEl`). CV-O2's template
  `Previous SDD {object}.{member}: {value}` marks only `{value}` as a quoted element. Until now the page quoted them as
  field names. The visible text is unchanged. The J-M8-7 browser scene now checks that each member line has one quoted
  element, its value.
- The judge's updated `j-m8-7/repro.mjs` (`e07c93b`), on `c00482d7`:
  - the member lines of `ot:Organization` and `at:Organization/Name` (8 each) are as the text requires;
  - so are the null line and the key line;
  - it still prints `J-M8-7 present: true`. The only lines that differ are the three class lines, which it expects as
    one quoted element. Under the `f1168fb` ruling that correction is the judge's.
- The updated `j-m8-8/repro.mjs` and `j-m8-9/repro-short.mjs`, run on `cb26b44a` before this change, print `J-M8-8
  present: false` and `J-M8-9 (short, S-Q3 part) present: false`. All their S-Q2 and S-Q3 checks are true.

| Suite | After this addendum |
|---|---|
| Site | 136/136 |
| Browser scenes, three runs | 126/126, 126/126, 126/126 |
| Witnesses, schemas, project mode | not rerun (only `detailsEl` changed): 280/280, PASS, 46/46 at `f0b30f1` |

Page: `dist/index.html` 2,563,617 bytes, sha256 `c00482d71319725b62f9114be4048584f62838e87ae8ee752a607bb1e4e67b17`.

## 21. UAT-2, the saved SDD's cards and directed relationships (branch `p8-m8build10`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano,
registrar and product owner. Sources: `m8/registrar-direction-2026-12-19.md`; SDD-operator CV-O4 **What a saved SDD
records, in cards**, RV-O1's new texts and scenes W-PRJ-Δ17 to Δ21; UI-CONTRACT *UAT-2, the saved SDD's cards and
relationships*; `m8/spec.md`, addendum *UAT-2, relationships in the saved SDD view (2026-12-19)*. The open questions
follow the recommendations until the registrar rules: UAT2-Q1 B, Q2 A, Q3 A, Q4 A, Q5 A.

### What changed

- `site/saved.mjs` (new, pure): the model of the saved view, read from the SDD's own value and the bundled term list
  alone, never from a work file or a replay, so the two forms of the view (with and without review details) are the
  same.
  - Nodes are the type mappings, in the SDD's order. A node's name is its `source.name`; if two type mappings shared
    a name, each would read `{name} ({key})` (the fixture has none).
  - A row is each reference and containment mapping, in the SDD's order, read in its recorded direction: owner to
    target, child to container. Each end is resolved by the key its `source` names, against the type nodes, and by
    nothing else. An end with no type mapping of that key is unresolved and keeps the key.
  - `outgoing(key)` and `incoming(key)` are filters of the same rows, so a card's rows and the index's rows are the
    same objects.
  - The view applies only to `sddVersion` 4 (UAT2-Q2 A).
  - The RV-O1 texts are constants here.
- `site/app.mjs` renders the saved cards, the index and the rows:
  - One function, `relRowEl`, draws a row on a card and in the index, so the text, links, `Accepted by` and details
    agree.
  - An end is an `<a>` whose activation brings its card into view and focuses it (the card has `tabindex="-1"`). It
    records nothing.
  - A read-only review item for a reference or containment shows the row's text first (UAT2-Q5 A), built from the
    relation the item shows. When the item shows none, the saved relation is used.
  - Details values are written as UAT-1's details write them: a class or relation as two quoted elements, and
    `sdd:NoRelation` quoting only its CURIE.
- `site/project-view.mjs`, `sddPane`: the two sections come after the header (and after `sdd-only` when it is shown)
  and before `review`, or before the mappings' `review-items`. In the form with no review details, each reference and
  containment mapping also shows its row's text first.
- `site/style.css`: minimal styles for the cards, the rows and the focused card.

**Where the two pending questions change.**
- UAT2-Q1 is one switch in `site/saved.mjs`: `SAME_TYPE_SUFFIX` (on or off), with the words in `ROLE_SUFFIX_TEXT`.
- UAT2-Q5 is one option, `relLine`. `site/project-view.mjs` passes it to the review (`reviewBody`) and to the form
  with no review (`sddOnlyBody`). Passing `null` there removes the first lines and changes nothing else.

**One test-driven placement.** The site suite's PR-O4(b) word scan reads every string literal in `site/app.mjs`.
UI-CONTRACT's locators `data-testid="accepted-by"` and `data-column="accepted"` are such literals but not shown text,
so the scan flagged them. They are now constants in `site/saved.mjs` (`ACCEPTED_BY_TESTID`, `ACCEPTED_COLUMN`). The
scan is unchanged.

**Not covered by the text (no question raised, the fixture never reaches it).** A type mapping whose thing is absent
from `things` shows `—` as the `Describes` label and has no `Saved thing …` lines. R-S39 makes every saved type mapping
have its thing, so this should not occur.

### Tests

- Site (`src/test/site.mjs`), four new tests on the model of `full/sdd.jsonld` as the bundle has it:
  - the ten nodes and the seven rows, with their ends and directions;
  - the Outgoing and Incoming lists and the 14 card rows;
  - the W-PRJ-Δ21 unresolved end, which counts for no card (13 card rows);
  - the version gate, and a review item's row using the relation the item shows.
- Browser scenes (`src/test/browser-scenes.mjs`), 15 new checks: W-PRJ-Δ17 to Δ21 as written, through the page, in
  folders of the origin's private file system (the stand-in picker J-M4-1 uses), served from `http://127.0.0.1`.
  - Δ17: the project made in an empty folder, the save equal to `full/sdd.jsonld` except `at`, then (1) to (6) as the
    scene states them. This covers the exact texts, order, `Accepted by` against the file, closed details, no CURIE or
    key outside details, Person's and Software's card details and the Blade Server row's details, the 14 card rows
    each equal to their index row, and the review's seven first lines.
  - Δ18: each named link, by a click and by Enter, focuses the card of its own key, in view. This includes Manager's
    Person → Person from both lists on Person's card and from the index, and `Server` (not Blade Server or Laptop).
  - Δ19:
    - The page is closed and a new one opens the folder and the SDD. Every end link (56) is activated and every
      details element opened and closed. Every file's sha256, size and `lastModified` is the same, none is added or
      removed, there is no download, and there is no resource request after load.
    - **Download SDD** gives the file's bytes. **New SDD from this** gives a draft with every item `Accepted by Aaron
      Damiano`, **Reconsider** enabled, and no cards or index. **Discard draft**.
    - The rc.2 project's SDDs (W-PRJ-Δ7) and the v2.0.0 project's version-3 SDDs (W-PRJ-Δ10) open with their reviews
      and no saved card, index or row line.
  - Δ20: **Remove review details** shows the SDD-only text, then the same two sections (texts, details and link
    targets equal) and the mappings' first lines. Δ18 (a) to (c) still focus their cards.
  - Δ21: **Reject thing** on t1, then **Accept all 49 validated** and save. `open` holds exactly the three keys, and
    Department's target is `ot:Organization`. There are nine cards. Department's row reads as the scene states, with
    `ot:Organization` a span and no link. The other six rows are as in Δ17, and cards and index agree.
- Unchanged and passing: W-PRO1-Δ32–Δ37, W-PRJ-Δ7, Δ10, Δ13 (site, project mode and browser suites as before).

| Suite | After this section |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 140/140 (136 and the 4 new) |
| Project mode | 46/46 |
| Browser scenes, three runs | 141/141, 141/141, 141/141 (126 and the 15 new) |

Page: `dist/index.html` 2,581,865 bytes, sha256 `0fe4a80e7dcbf00ff87fa3b9b832ed94aa332bff124267a4fe3dac38273e0096`.

**Addendum 2026-12-19: the saved card's headings (CSS only).** At the orchestrator's direction.
- `.saved-card-title` now has the approved card's title look: `color: var(--fg)`, weight 600 and 1rem, as
  `.card-title`. Before, it inherited `h4`'s muted colour.
- The connections heading and the `Outgoing`/`Incoming` headings use `var(--fg)` at weight 600, as the approved
  card's `.controls-heading` does. The `Outgoing`/`Incoming` headings were muted before.
- The two section headings (`h3`) are set to `var(--fg)` explicitly, as the approved card's group headings are.
- `.saved-card` has `scroll-margin: 12px 0 40px`, so a card a link scrolls to is not left under the fixed status bar
  (26px).
- Screenshots of the Person, Hardware and Blade Server cards were taken in a headless browser, about 764×485. The
  titles and list headings now read as headings.
  - The status bar and the page's sticky message cover part of an element screenshot. That comes from capturing a
    whole element beyond the viewport, not from the layout.
  - In a viewport that small, a card taller than the viewport (Person, Software) is centred, so its title is above
    the top edge. The `scrollIntoView({ block: 'center' })` call is unchanged, because the change is CSS only.

| Suite | After this addendum |
|---|---|
| Site | 140/140 |
| Browser scenes, one run | 141/141 |

Page: `dist/index.html` 2,582,254 bytes, sha256 `947e6d2e6b423d3c62225dfd162078ba769a37ad60b0d427caf0253eefe625df`.

**Addendum 2026-12-19: the link's scroll and the `Accepted by` cells.** At the orchestrator's direction; within CV-O4's
"brings that node's saved card into view and focuses it".
- `focusSavedCard` (`site/app.mjs`):
  - It now scrolls the card's start into view (`block: 'start'`) and then focuses it with `preventScroll`, so the
    card's title is in view even when the card is taller than the window.
  - The card's `scroll-margin` keeps it clear of the top edge and of the status bar.
- W-PRJ-Δ18's in-view check is tighter.
  - It now also requires the focused card's title to be whole in the window, above the 26px status bar, after a click
    and after Enter.
  - At least one link must have focused a card taller than the window.
- `Accepted by` cells (`site/style.css`):
  - The name and the time are each kept unbroken (`white-space: nowrap` on each quoted element), so a narrow pane
    wraps between them and never inside either.
  - In the saved view, names break only between words (`overflow-wrap: break-word`). Before, the narrowed column
    broke `Descriptive` inside the word.
  - The details' keys and hashes still break anywhere.
- Screenshots of the Person, Hardware and Blade Server cards and of a link to a tall card (Person, Software) were taken
  at 1360×900, 764×485 and 600×700.
  - No card, table, row, index or pane is wider than its box at any of the three.
  - After each link the card's title is at the top of the window.

| Suite | After this addendum |
|---|---|
| Site | 140/140 |
| Browser scenes, three runs | 141/141, 141/141, 141/141 |

Page: `dist/index.html` 2,582,751 bytes, sha256 `15a1e422db4880ca5dd583dab1d1df51b97660d559941318b247bddb34ad52eb`.

## 22. UAT-3, merge clarity (branch `p8-m8build12`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano,
registrar and product owner. Sources: `m8/registrar-direction-2026-12-19b.md`; `m8/spec.md`, addendum *UAT-3, merge
clarity (2026-12-19)*; SDD-operator CV-O2 **The planned structure**, CV-O3 **A merge not ready to save**, RV-O1, V-O1,
PR-O8(a), the §13 preamble's readings (1)–(5), scenes W-PRO8-Δ24 to Δ30 and the scenes restated; UI-CONTRACT *UAT-3,
merge clarity*. The open questions follow the recommendations until the registrar rules: UAT3-Q1 B, Q2 B, Q3 B, Q4 A,
Q5 A. No service rule, code, message, act, attribution, save, replay or file format changed; the view of a saved SDD
(CV-O4) and split behaviour are unchanged. The witnesses are unchanged and pass.

### What changed

- `site/session.mjs`
  - `review()` gives each draft block a readable face, `face` (label, class label, known, evidence, rationale), and
    each merge note the faces of both its things (`things`). Each attribute item carries `aboutToken`, the thing its
    shown proposal is about before the merge re-points it (CV-O2's order). `mergeOptions` entries carry the same face.
  - CV-O3 **A merge not ready to save** is one function, `mergeNotReady`, used only when the save is refused with
    `E-ACC-THING-ACT`. It finds the first merge whose replay alone is refused with that code (the first failing act,
    as C-S6 places the row). It gives nothing when either thing is the referent of a rejected type mapping (CV-O3 (c))
    or when neither thing is unresolved. Otherwise it lists, in skeleton order, the attribute items that are not
    accepted and whose shown proposal names an unresolved thing of the merge (CV-O3 (d)); with no such item it gives
    nothing. `buildSdd` attaches the result to the refusal as `notReady`, and `preview()` passes it on. The refusal
    itself (code, row, message, key) is unchanged.
  - `KEPT_FOR_ACTS_TEXT` ends `Undo merge or Clear decision removes that act.` (reading (5)).
- `site/card.mjs`: every new fixed text is a constant here (the captions, the legend, `One planned thing:`, the empty
  figure's text, the field statuses, the merge status in its three forms, `Undo merge` and its effect line, the
  not-ready text in its two forms, the notice's details summary, the dialog's title, intro, effect and no-accept
  texts, `Fields: …`, `No field is shown with it.`, `In Reply {h}`, `This thing:`/`Choice {n}:`). Names are joined
  `{a} and {b}` / `{a}, {b} and {c}`; two fields of one name read `{type}'s {name}`. Answer 5 takes the not-ready
  text with `Go to the merge` while it holds (form (iv) replaced, as the UI-CONTRACT row says). The card's note is
  `The acts on this thing are on its block, above this card; they are not acts on this card's mappings.` (UAT3-Q3 B).
- `site/app.mjs`
  - A draft thing block (`draftThingEl`) begins with the figure: caption and legend, the thing node (a button), and
    one field node per attribute item (buttons, with the drawn line `aria-hidden`), or the empty text. The thing node
    opens the block's details (and the merge's) and focuses the details' summary; a field node opens the item's review,
    brings the item into view and focuses it. Then the block's details (id or key, class, the LLM's region), then the
    merge's place (the merge note), then the block's other elements in their places as before. The read-only blocks of
    a saved or pinned view use the old function, unchanged.
  - The merge note holds the status, the not-ready text with the preview note (or another refusal's row with the
    preview note, in view, as before), **Undo merge** (the merge's Clear decision, same act) with its effect line, and
    closed details holding the note's text, the merged-away thing and, while not ready, the save check's row. Focus
    goes to the new note after **Merge** and to the thing node of the block that showed it after **Undo merge**.
  - **Merge with…**: titled `Merge {label} ({class}) with`; each choice labelled by thing and fields (and `Known…`,
    `In Reply {h}` as CV-O2 gives them), radios carrying `data-thing`, `data-report` or `data-known`; the effect line
    while a choice is selected; the no-accept line; the ids in closed details. The checked radio (or the first) has
    focus when the dialog opens.
  - The mapping item (UAT3-Q1 B, Q2 B): `<details data-testid="item-review">` whose `<summary>` is the title; inside,
    the values, the end-type lines, the effect lines and the item's details. In view: the relation line, the controls
    heading, decision, chooser, null-equivalents and buttons, the check rows and the outcome. Each control's
    `aria-describedby` lists its effect line, and `name-required` while disabled. Reviews, block details and merge
    details stay open across renders until closed (view-only sets; nothing recorded). Every `Go to {key}` opens the
    review and the item's details; after an item act, focus returns to the same control.
  - The notice, while not ready: `Nothing was saved. ` + the not-ready text + `Go to the merge`, then closed details
    `Details: the save check's diagnostic` holding the old notice's body. Every other refusal's notice is unchanged.
- `site/project-view.mjs`: **Next undecided** opens the focused item's review.
- `site/style.css`: the figure (a small CSS tree; the arrowhead at the thing node; field states by colour and, for
  undecided, a dashed border), the figure and merge note side by side on a block that shows a merge (stacked below
  760px), the review and dialog styles, and the secondary buttons (**Keep as carried**, **Reconsider**).

### Readings and questions

- **UAT3-B1 (question): W-PRO8-Δ27 (2)'s "the merge status is unchanged" against Q-M8-2.** After **Accept** Name and
  **Accept** Cost Center the merge is determined and t2 survives (R-S39 rule (4)). The page shows a determined merge
  on its survivor's block, as it has since M7 (Q-M8-2, unruled; W-PRO8-Δ23 (2) leaves it unjudged). CV-O2 puts the
  block's own thing first, so on t2's block the figure reads the cost center first and the status reads `Merge
  planned: Cost Center and Name will describe the same Organization.` The scene expects the status unchanged
  (Name first). Δ27 (3) and (4) hold: after **Reject** Cost Center, t1 survives and the merge is back on t1's block.
  I kept Q-M8-2 and CV-O2's order, since the text puts block placement out of this change. Either ruling is small:
  keep a merge on the block where it was made (a placement change that also moves J-M7-1's follow-up note), or order
  the figure by the merge rather than the block. My browser check for Δ27 (2) holds the page's reading and is marked.
- **UAT3-B2 (reading): `save-refusal` while not ready.** The UI-CONTRACT row says `save-refusal` "holds" the details,
  so they are inside it; the element is now a `div` (it was a `p`) in that case only. Its textContent therefore
  includes the closed details' summary and diagnostic; the text before them is exactly `Nothing was saved. {not
  ready} Go to the merge`.
- **UAT3-B3 (reading): "its five answers".** The type card shows answer 3 (the relationship) only for a type with a
  containment, as before; Minimal Organization's card shows four, `decision` being the scene's answer 4.
- **Other placements the text leaves open.** The block's details come before the merge's place (the contract only
  requires the note after the figure). The dialog's details come after **Merge** and **Cancel**. The effect lines are
  inside the review (Q2 B). `mergeTitle` in `session.mjs` is no longer used by the page; it is left for its tests.
- **The field node's status** is read from the item's decision state, the same state as its decision text, never
  from the save preview.

### Tests

- Site (`src/test/site.mjs`): two new model tests (W-PRO8-Δ26/Δ27: the not-ready fields through Accept, Reject and
  Accept; Δ30 (a) and W-PRO8-Δ1: not given), and the kept-for-acts text and W-PRO1-Δ21 (b) (no not-ready) restated.
- Browser scenes (`src/test/browser-scenes.mjs`): 13 new checks, W-PRO8-Δ24 to Δ30 as written (Δ29 by CDP key
  events alone: Tab, Shift+Tab, Enter, Space, Escape). Restated, each with a dated comment: the merge note read from
  `merge-note-text` (reading (2)); **Undo merge** for the note's Clear decision (reading (5)); dialog choices by
  `data-thing` (reading (4)); the kept-for-acts text; block-button lists without the figure's buttons; the card note
  (W-PRO1-Δ32 (1)); `aria-describedby` read as a list (W-PRO1-Δ28, restated Δ9); `item-details` inside the opened
  `item-review` (W-PRO1-Δ16 (a)). No restated check needed a page change.
- Screenshots at 1360px of the U4 path (before, the dialog, after the merge, refused with nothing accepted, after
  accepting Name and Cost Center, after **Undo merge**) and of the 52-item Synthetic IT Asset Register review with a
  split, and the Blade Server card with its containment review open: the texts and order as written; the only ids in
  view there are `Split from t1` and check-report rows, which CV-O2 keeps in view.

| Suite | After this section |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 142/142 (140 and the 2 new) |
| Project mode | 46/46 |
| Browser scenes, three runs | 154/154, 154/154, 154/154 (141 and the 13 new) |

Page: `dist/index.html` 2,623,949 bytes, sha256 `35befb7dbab54c64932ef54e7f6f2748067aa1d749ee3b8b965c4c31fa1a806f`.

### 22.1 UAT3-B1 settled: a merge's order is the merge's (prop-008 `f26b612` merged in, `898777e`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano.
Sources: `m8/spec.md`, *UAT3-B1, settled (clarification)*; CV-O2 *The planned structure*, **Order**; UI-CONTRACT rows
`structure-thing` and `structure-field`; the restated W-PRO8-Δ27. Q-M8-2's block placement is unchanged.

- `site/session.mjs`, `thingModel()`: each merge held (in the order made, undone ones absent) gets its **thing
  order**: the chosen thing's group (`b`), then the pressed thing's (`a`), a thing listed once. A thing's group is the
  thing order of the latest earlier merge that holds it, else the thing alone. `thingOrderOf(tok)` gives a block's
  order: the latest merge whose order holds `tok`, else `tok` alone. Nothing but the merges held enters it.
  - `review()` gives each block `order` (the faces of its thing order) and each Merge with… choice `order` (its group).
  - `mergeNotReady` (CV-O3) lists the fields to review in M's thing order, replacing "the block that shows M first".
- `site/app.mjs`:
  - The thing node's lines on a block that shows a merge are the block's thing order; other blocks show their own
    thing. A field node's `Describes {thing}` is the first line, as before.
  - The field nodes are ordered by the block's thing order (for each thing, the items whose shown proposal is about
    it, in skeleton order). The merge status's `{fields}` is the field nodes' order, so it follows.
  - The dialog's effect text lists the chosen thing's group's fields, then this thing's, each in its group's field
    order. The choice's own `Fields:` line is unchanged (skeleton order).
- In U4, after **Accept** Name and Cost Center, the merge is still shown on t2's block (Q-M8-2). It now reads `One
  planned thing:`, t1's line then t2's, `Name` then `Cost Center`, and `Merge planned: Name and Cost Center will
  describe the same Organization.`, as before the acceptances. Seen in the 1360px screenshots after the merge and after
  both acceptances.
- **Reading.** An item in a block whose shown proposal names no thing of the block's order (a moved or carried item)
  is placed with the block's own thing.
- **Tests.**
  - Site: one new test. U4's order stays t1, t2 through Accept and Reject, with the block showing it being t2's once
    determined, and CV-O3's fields in that order. The chain is the reply's t1 chosen for the known Cost Center thing,
    then the known Organization thing pressed choosing Cost Center, giving t1, Cost Center, Organization. Undoing the
    first merge gives Cost Center, Organization.
  - Browser: W-PRO8-Δ27 (2) restated as the scene is: the node's lines, the field nodes and their accessible names,
    and the status equal to (1)'s. Its block is not judged. Earlier in this section, under UAT3-B1, this check held
    the page's old reading; that reading is gone.

| Suite | After this subsection |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 143/143 (142 and the 1 new) |
| Project mode | 46/46 |
| Browser scenes, three runs | 154/154, 154/154, 154/154 |

Page: `dist/index.html` 2,626,376 bytes, sha256 `1c5481e94c3da93dc5f559f9de03a7a416eb230cbba7ca62e9eaa7ce1e1ba9c0`.

### 22.2 The judge's run on `1c5481e9`: J-M8-10, J-M8-11 and the known thing's line (prop-008 `e991c40` merged in, `5ddf343`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano.
Built from the orchestrator's description of the behaviour and from CV-O2 and the UI-CONTRACT; the judge's records
were not read.

- **J-M8-10, the dialog fits the viewport** (`site/style.css` only).
  - Every `.dialog` (Merge, Split, the bulk confirmation, Start without) has a max-height of the viewport less the
    backdrop's padding. It is a flex column that scrolls itself as a last resort.
  - A dialog's choice list (`.choices`) is the part that shrinks and scrolls, with a thin border above and below so
    that it reads as a scrolling list. The title, intro, effect text, no-accept text, **Merge**/**Cancel** and the
    details stay in view.
  - Each Merge choice keeps its radio beside its text (`flex-wrap: nowrap`). Before, a long `Fields:` line wrapped the
    text under the radio.
  - The 52-item reply's largest list is t1's, 10 choices. With the last choice selected, the dialog spans 16 to 704px
    at 1280×720 (**Merge** at 618 to 655px, the element at its centre) and 16 to 884px at 1360×900 (**Merge** at 798
    to 835px). I looked at the 1280×720 screenshot.
- **J-M8-11, the caption for carried, reconsidered fields** (`site/app.mjs`).
  - The caption's "selected for saving" now reads the field node's own state (`fieldState`): accepted in this session,
    or carried with no decision in this session. That includes a carried item reconsidered, or whose decision was
    cleared, as CV-O2 states and as **Reconsider**'s text says.
  - Before, it read the card model's selection, which counts a reconsidered item covered by a reply as open.
  - Every other part of the rule is unchanged: a preview that would save, every field node selected, and a field node
    or a selected type.
- **The known thing's line** (`site/app.mjs`).
  - Each `structure-thing-line` is exactly `{label} ({class})`.
  - `thing-known` is its own element in the node, directly after the line of the known thing it belongs to, for every
    known thing of the block's thing order.
  - Before, one tag came after the last line, so it sat under the merged-away thing's line.
- **Browser scenes**, four new checks:
  - J-M8-10 at 1280×720 and at 1360×900 (CDP device metrics): the thing with the most choices (at least 10), the last
    selected, then the dialog inside the viewport and each of its parts in view, **Merge** the element at its centre.
  - J-M8-11: `minimal/sdd.jsonld`, the three items reconsidered, `minimal/proposal-things.txt` checked. Each field
    node reads `carried from the previous SDD, reconsidered`, each caption reads `Structure selected for saving: …`,
    and Save SDD saves.
  - The known line: W-PRO8-Δ17's merge, on the known Cost Center thing's block. The node reads `One planned thing:`,
    the known line, `Known from the previous SDD` as its own element, then t1's line, and no line holds the tag.

| Suite | After this subsection |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 143/143 |
| Project mode | 46/46 |
| Browser scenes, three runs | 158/158, 158/158, 158/158 (154 and the 4 new) |

Page: `dist/index.html` 2,627,883 bytes, sha256 `d0658d5b38bf323e02d118fcf0c341ef5c341b9adec37745d9ccae3efc130863`.

### 22.3 J-M8-12: the merged-away known thing's line (branch `p8-m8build13`, from prop-008 `7f0ac00`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano.
Built from the orchestrator's description of the behaviour and from the UI-CONTRACT row "The merge note's text"; the
judge's records were not read.

- **The defect.** In `merge-details`, `merged-thing` for a known thing merged away read as one element:
  `th:at:Organization/Cost Center cco:ont00001180 (Organization) Known from the previous SDD`. The known text was
  unquoted text in the same `<p>`, not a `thing-known` element. The contract gives `merged-thing` the id or key
  (quoted), the class as `{curie} ({label})` and, for a reply's thing, its region; nothing more.
- **The fix** (`site/app.mjs`, the merge note's details in `draftThingEl`). `merged-thing`'s line is now the key
  (quoted) and the class only. For a known thing, `thing-known` (`Known from the previous SDD`) is its own element in
  `merge-details`, directly after `merged-thing` and outside it. This is the same treatment §22.2 gave the thing node.
  A reply's thing merged away is unchanged.
- **The other places a known thing is named in a merge**, checked; none needed a change:
  - The Merge dialog's choice: `choice-thing` is `{label} ({class})`, and `thing-known` is already its own element
    after `choice-fields`. The dialog's `detail-line`s give a known thing's key only (`thingRef`).
  - The merge note: `merge-status` and `merge-note-text` name keys and ids only. `merged-into-note` and
    `merged-from-note` name keys, ids and replies only.
  - The structure view: fixed in §22.2; each line is `{label} ({class})` and each known thing's `thing-known` follows
    its line.
  - The block's own `thing-details` line is the key and the class, with no known text.
  - The other rendering of a block (`thingEl`, for a saved SDD's view and outside a draft review): its merge note names
    keys only and has no `merged-thing`; its head's `thing-known` was already its own element.
- **Browser scenes**, one new check (J-M8-12): the orchestrator's reproduction. `minimal/sdd-things.jsonld`, then
  `minimal-organization-v2.json`; the name; Reconsider on `ot:Organization`; Build prompt;
  `minimal/proposal-org-cc-known.txt` checked.
  - Before merging, the dialog on `ot:Organization`'s block: the known Cost Center thing's `choice-thing` is
    `{label} ({class})` without the known text, and its one `thing-known` is outside `choice-thing` and `choice-fields`.
  - Merge with… on `th:at:Organization/Cost Center`, choosing `ot:Organization`, Merge; the merge's details opened (on
    `ot:Organization`'s block). `merged-thing` reads exactly `th:at:Organization/Cost Center cco:ont00001180
    (Organization)`. Its quoted parts are the key, the curie and the label, and it holds no `thing-known`.
  - `merge-details` holds one `thing-known`, after `merged-thing`. The status and the note's text hold no known text.
  - The structure node reads line, `thing-known`, line, `thing-known`: both things are known here, since
    `ot:Organization` is in the previous SDD. No line holds the tag.
  - The first run of the new check failed on my own expectation of one tag in the node. Both things are known, so the
    check now reads the sequence.

| Suite | After this subsection |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 143/143 |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium), three runs | 159/159, 159/159, 159/159 (158 and the 1 new) |

Page: `dist/index.html` 2,628,323 bytes, sha256 `2c80e0d129c9d2ba0224318992c8b3011aac4a87bccac543f47e259213b7f237`.

### 22.4 J-M8-13: a shared field name quoted as one element (branch `p8-m8build13`, on `22932bc`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano.
Built from the orchestrator's description of the behaviour, RV-O1 and PR-O4(b); the judge's records were not read.

- **The defect.** Where two fields of a list share a source name, the page writes `{type}'s {name}` (RV-O1, UAT-3's
  texts). The field node already quoted `{type}` and `{name}` apart, with the page's `'s ` between them. Every
  composed `{fields}` list instead quoted the whole string as one element, `Location's Name`, which no artifact holds.
  The cause was one helper: `fieldNames` (`site/card.mjs`) returned `{type}'s {name}` as a string, and `joinNames`
  quoted each string whole.
- **The fix** (`site/card.mjs`, `site/app.mjs`).
  - `fieldNameList(fields)` is new. It gives each field's name as parts: its name quoted, or `{type}` quoted, `'s `,
    `{name}` quoted, using the field node's own `fieldNameParts`.
  - `joinNames` keeps a name given as parts as those parts, and still quotes a string name whole.
  - `fieldNames` (strings) is kept only for the field node's `aria-label`. An attribute value holds no elements, so
    plain text is right there.
- **Each place `{type}'s {name}` is composed, and what was done:**
  1. `merge-status` (`mergeStatus`, `draftThingEl`): now `fieldNameList`. Fixed.
  2. `merge-not-ready` (`notReadyText`): now `fieldNameList`. That one change fixes its three copies, all built by
     `notReadyText`: the merge note, the refused-save notice's `.refusal-text`, and the card's answer 5
     (`outcome-text`, `card.mjs` *The save outcome on a card*). Fixed.
  3. `dialog-merge-effect` (`mergeEffect`, `mergeDialogEl`): now `fieldNameList`. Fixed.
  4. `choice-fields` (`choiceFields`, `mergeDialogEl`): now `fieldNameList`. It lists one thing's fields, so a shared
     name is unlikely there, but it takes the same form if one occurs. Fixed.
  5. The field node's `structure-field-name`: already `fieldNameParts`. Unchanged.
  6. The field node's `aria-label` (`{name}: {status}. Describes {thing}.`): plain text in an attribute. Unchanged.
  7. CV-O3's related blocks (`{owner}'s {name}`, `{child}'s relationship to {container}`) and the recovery texts
     (`{type}'s class …`, `{type}'s classification`, `{type}'s type mapping`, `Reply {h}'s …`): already quoted
     apart. Unchanged.
  `fieldNames` composed the only string of that form; no other site text does.
- **Reproduction.** `synthetic-it-assets.json` (Organization, Location and Software each have `Name`) and
  `full/proposal-things.txt`; the name; **Merge with…** on t1 (Organization) with t3 (Location) selected.
  - On page `2c80e0d1` (§22.3), I drove it with Playwright's Chromium (a scratch probe). The effect, `merge-status`,
    `merge-not-ready` and the notice each held the quoted elements `Location's Name` and `Organization's Name`.
  - After the fix, each holds `Location`, `Name`, …, `Organization`, `Name` as separate quoted elements.
- **Browser scenes**, one new check (J-M8-13), the same reproduction.
  - The effect reads `Merging says that Organization (Organization) and Location (Facility) are the same thing.
    Location's Name, Site Code, Country, Address, Latitude, Longitude, Organization's Name and Cost Center will then
    describe one thing.`
  - Its quoted elements are the two things' label and class, then `Location`, `Name`, `Site Code`, …, `Organization`,
    `Name`, `Cost Center`.
  - After Merge, `merge-status`, `merge-not-ready` and the Organization card's answer 5 read their exact texts, with
    the same quoted elements. The field nodes `Location's Name` and `Organization's Name` are each quoted apart.
  - After Save SDD, the notice reads `Nothing was saved. This merge is not ready to save. Review the … mappings, or
    undo the merge. Go to the merge`, with the same quoted elements.
  - No quoted element in any of them holds `'s`.

| Suite | After this subsection |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 143/143 |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium), three runs | 160/160, 160/160, 160/160 (159 and the 1 new) |

Page: `dist/index.html` 2,629,159 bytes, sha256 `5cafaf3f301e69ac305afab1eb29318a56752dca647b16af9c44bf8ca52ae5df`.

### 22.5 J-M8-14: the Relation chooser after a merge whose determined survivor no mapping names (branch `p8-m8build14`, from prop-008 `c3b454e`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano.
Built from the orchestrator's description of the behaviour and from CV-O2 (**Merge with…**, the determination rule,
N-Q3, **The Relation chooser follows the same rule**); the judge's records and the recorded session were not read.

- **Reproduced first**, with Playwright's Chromium driving the page (a scratch probe), on page `5cafaf3f`. I used the
  full fixture (`synthetic-it-assets.json`, `full/proposal-things.txt`), because no fixture holds the reduced reply as
  stated:
  - t1 is `ot:Organization`'s referent (the type undecided), with Name and Cost Center about it. t11 is no type's
    referent, with Purchase Date and Purchase Cost about it.
  - Steps: type a name; Accept Name; Split t1, moving Name; Split t11, moving Purchase Date; Accept Purchase Date;
    Merge with… on t1, choosing t11.
  - Result: the merge on t11's block, with the neutral note. Cost Center had no Relation chooser; Purchase Cost, whose
    owning type is Hardware, kept its chooser.
- **The cause** (`site/session.mjs`, `thingModel`). The determination itself is judged before merges and splits, as
  CV-O2 says (`actThings` reads each accepted mapping's own `about`):
  - Both things resolve (Name names t1, Purchase Date names t11), and neither is a referent of the act. R-S39 rule (4)
    keeps t11, so the survivor is determined and the merge is placed on t11's block.
  - Then the N-Q3 step (§16, J-M8-3) found that no accepted mapping names t11 after the splits, so the save writes no
    thing for it. It rightly gave the note the neutral text. But it also added t11 to `pending`, the set the chooser
    reads as **undetermined**.
  - The chooser then applied the undetermined rule: the thing that shows the merge (t11) took in ot:Organization's
    effective referent (t1), so Cost Center had no chooser.
  - N-Q3 says such a survivor "is determined, and R-S39's rules choose it as they choose any other". Only its note
    reads the undetermined text. The determined rule gives the chooser: t11 is no type's referent in the save. The
    page also contradicted itself: undetermined for the chooser, yet on the determined survivor's block.
- **The fix.** `model.undetermined`, read only by the chooser, is now the set of survivors left undetermined by the
  determination rule and the chain rule (K-Q2), taken before the N-Q3 step. The N-Q3 step still gives the note the
  neutral text and still adds the survivor to `pending`. So every other result is unchanged: the note's text, the
  block that shows the merge, `savedKey` (the keys a text names, and the thing a save's refusal row is placed on), and
  the save.
- **What it can change:** only a session holding a merge whose survivor is determined, but which no accepted mapping
  (and no carried one the save writes) names after the merges and splits. In such a session, an attribute about the
  merged thing whose owning type's effective referent was merged into that survivor now has the chooser, as CV-O2
  gives it. A save changes only if the person then chooses a relation there.
- **U1–U5** (`V3-UAT.md`): not reached.
  - U1–U3 and U5 make no merge.
  - U4's merge (`minimal/proposal-things.txt`, no split) is undetermined with nothing or only Name accepted (steps 3
    and 4, and step 5's first Accept). With both accepted (step 5) it is determined and written, because the accepted
    fields name the survivor after the merge.
  - U4's split (parts 7–9, the IT asset fixture) has no merge.
  - The scenes that reach N-Q3's state (J-M8-3 in the site and browser suites) pass unchanged.
- **Browser scenes**, one new check (J-M8-14), the probe's steps through the controls:
  - The merge is on t11's block, t1's block is gone, and the note reads `t1 and t11 are to be merged; the key they
    will be saved as is not yet determined.`
  - Cost Center and Purchase Cost, each shown on t11's block, each have the Relation chooser.

| Suite | After this subsection |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 143/143 |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium), three runs | 161/161, 161/161, 161/161 (160 and the 1 new) |

Page: `dist/index.html` 2,630,023 bytes, sha256 `2e6bb8061d20967e596f0a1821bf7a70dd84b4f2c9617743e222d93d3cc29013`.

### 22.6 J-M8-15: a save-check row about a known thing named again, on a later reply's new thing (branch `p8-m8build15`, from prop-008 `04d2273`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano.
Built from the orchestrator's description of the behaviour, RV-O4, SDD R-S39 *Keys* and R-S40 *Named again*; the
judge's records and regression check were not read. Under the registrar's direction of 2026-12-20 this is a correction
only: no label-selection or presentation change.

- **Reproduced first**, with Playwright's Chromium driving page `2e6bb806` (a scratch probe). No fixture holds the
  replies, so they are written as data against the CLI's skeleton for the prompt:
  - previous SDD `minimal/sdd-thing-ice.jsonld` (K = `th:at:Organization/Cost Center`, `cco:ont00000965`, information
    content, accepted and confirmed; Cost Center about it), schema `minimal-organization.json`; Name and Cost Center
    reconsidered; Build prompt.
  - Reply 1: Name and Cost Center about K by key. Accept Name (on reply 1).
  - Reply 2: t1 (`cco:ont00001196`, evidence Cost Center, nothing about it) and t2 (`cco:ont00000965`, evidence Cost
    Center, Cost Center about it); Name about `record`.
  - Result: K's one known block, in reply 1's section, holds Name. The save preview's row `E-ACC-UNCONFIRMED ·
    th:at:Organization/Cost Center · — · cco:ont00000965 · R-S38 — …` was on t1's block in reply 2's section; after
    Save SDD the row stayed there and Go to focused t1.
  - The probe used `cco:ont00000965`, the fixture's information-content class, for K, not `cco:ont00000263`; the class
    plays no part in the placement.
- **The cause** (`site/session.mjs`, `placeThingRows`). RV-O4's placement takes "the thing the save keys `{key}`" as the
  token the row was placed under (K, correctly, from `thingTokenFor`), the things merged with it, **and every thing
  whose `savedKey` is `{key}`**, then the last section in page order that shows one. `savedKey` gives a reply's thing
  the save does not write the key its reply would propose, for the page's texts: here `predictedKeys` keys only things
  a mapping is about, so t1 fell back to its candidate, `th:` + its first evidence key, `th:at:Organization/Cost
  Center`. That key names no thing of the save: K is named again and keeps it (R-S40), and R-S39 gives a key to one
  thing only (t2 would be `#2`). Reply 2's section follows reply 1's, so t1 won.
- **The fix.** In `placeThingRows`, a reply's thing (not known, not a split) is matched by `savedKey` only while the
  save made now writes it (`model.written`, new: `actThings().keyOf` is defined for it, before merges and splits). A
  known thing, a split and a thing the save writes are matched as before. The same reading also stops a type's
  undecided proposed referent (whose `savedKey` is its type's key) from taking a row about a written thing of that key.
- **Every place that resolves a thing key to a block, checked:**
  1. The row's placement (`placeThingRows`; the refused save's row and the save preview's row, which share it): fixed.
  2. Go to from the notice beside Save SDD (`goTo`, `place: 'thing'`): goes to the block that holds the row, else the
     token's block. It followed the misplaced row; with the row on K's block it now focuses K's block. No change.
  3. The notice's target and the card's form (iv) link (`card.mjs` `noticeLink`; `app.mjs` `saveRefusal.thing`): the
     token `refusalOf` gives, from `thingTokenFor`, which matches the key exactly over the things accepted mappings
     name before any candidate derivation, so it was already K. No change.
  4. "its row is on the thing" (`SAVE_REFUSED_THING_TEXT`): a fixed text; it is now true. No change.
  5. `thingTokenFor`'s own candidate fallback (`th:` + first evidence, `#n` stripped) looks only at things accepted
     mappings name, which the save writes; t1 and an undecided t2 are not among them. No change.
- **What it can change:** only a session where a save or its preview is refused with E-ACC-UNCONFIRMED or a keyed
  E-ACC-THING-ACT, and a reply's thing that the save does not write has a proposed key equal to the row's. The row then
  goes to the thing the save keys so, and Go to with it. Nothing else reads `written`.
- **U1–U5** (`V3-UAT.md`): not reached.
  - U1 and U2: the reply (`minimal/proposal-org-cc-known.txt`) has no reply things, and the save succeeds; no
    thing-keyed row is shown.
  - U3: the refusal and every preview refusal are E-ACC-RANGE, on items.
  - U4 parts 1–6: the refusal is E-ACC-THING-ACT with no key (`· — ·`), placed on the merge (CV-O3, *A merge not ready
    to save*), not by `placeThingRows`; once both fields are accepted the preview saves. Parts 7–9: no save; the
    preview's refusal is the split's, with no key.
  - U5: the saved SDD's read-only view; no draft review and no save.
  - So Aaron's U4 and U5 passes on `2e6bb806` stand; no step needs repeating.
- **Browser scenes**, one new check (J-M8-15), the probe's steps through the controls, the replies built with the
  CLI's skeleton (`cliInputs`, `replyOf`):
  - one known block of K, in reply 1's section, holding Name; the preview's E-ACC-UNCONFIRMED row on it and on no other
    block (none on t1); Save SDD refused with nothing downloaded and the row still there only; the notice `Nothing was
    saved. th:at:Organization/Cost Center: The thing … (E-ACC-UNCONFIRMED; its row is on the thing.) Go to
    th:at:Organization/Cost Center`; Go to focuses K's block in reply 1's section, in view.
  - On page `2e6bb806` (prop-008's `site/session.mjs`, the new check in place) the run was 161/162: J-M8-15 failed
    with the row on `[reply 2, t1]` before and after Save. After the fix, 162/162.

| Suite | After this subsection |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 143/143 |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium), three runs | 162/162, 162/162, 162/162 (161 and the 1 new) |

Page: `dist/index.html` 2,631,126 bytes, sha256 `d4084a389bd55b091d3e825183358688b16be536f30322da38fe5cbd6f532fc4`
(two builds, the same bytes).

### 22.7 J-M8-16 and J-M8-17: a merge's field order for a carried item, and a split keyed as a known thing (branch `p8-m8build16`, from prop-008 `d0be1ea`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano.
Built from the orchestrator's description of both defects, CV-O2 *Order* and *The proposal shown for an item*, SDD
R-S39 *Split* and *Keys*, RV-O4 and UI-CONTRACT S-Q2. The judge's records, scenes and recorded set were not read.
Both are corrections only; no presentation or label changed.

**Failing checks first.** Two browser scenes, run on page `d4084a38` (prop-008's sources, the new scenes in place).
The run was 162/164, both new checks failing as described:
- J-M8-16 read the merge's fields as `Name, Cost Center`;
- J-M8-17 had the row on K2's block before the split and on the split block (`Split from ot:Organization`) after it.

After the fix, 164/164.

**J-M8-16** (`site/session.mjs`, `review`).
- **The cause.** Each attribute item's `aboutToken`, which ranks it in a merge's field order (the figure's field
  nodes, and the merge dialog's `Fields:`), was the `about` of the reply of the section it is listed in. For a carried
  item that is not reconsidered, the proposal shown is its carried record (`shownProposal`), not that reply's.
- **The fix.** `aboutToken` is now the thing the proposal currently shown is about (`shownAboutToken`):
  - for a carried record about a thing, that known thing;
  - for a reply's proposal, that reply's thing or a known thing;
  - otherwise, as before, the section's reply's.
  Which block an item is listed on is unchanged.
- **Scene J-M8-16** (the small form):
  - `minimal/sdd-thing-ice.jsonld`; Reconsider Name and Cost Center; a reply with both about t1 (built against the
    CLI's skeleton);
  - **Keep as carried** on Cost Center; **Merge with…** on t1, choosing `th:at:Organization/Cost Center`;
  - result: the fields read Cost Center, then Name.
- **What it can change.** Only the order of fields on a block that shows a merge, and in the merge dialog's
  `Fields:`, when an item there has a proposal shown whose `about` differs from its section's reply's. That is a
  carried item, not reconsidered, which a reply also covers. Without a merge every field has the same rank.

**J-M8-17** (`site/session.mjs`, `thingModel`, `actThings`, `thingTokenFor`).
- **The cause.**
  - `savedKey` gave a split the plain candidate, `th:` + its first moved attribute, even when a thing held that key.
    R-S39 then writes `#2`.
  - In the small form, `th:at:Software/Vendor Site` is K2's, a known thing named again. So `thingTokenFor` (first
    loop) took K2's E-ACC-UNCONFIRMED row for the split, and `placeThingRows` matched the split by that key.
  - Behind them, `thingTokenFor`'s candidate fallback (a key's `#n` stripped, matched against a split's first moved
    attribute) also came before the exact known-thing match.
- **The fix.**
  - The thing model keys each split as C-S6 does (`src/core/things.mjs`, step 6). The candidate gets `#n` (smallest
    n ≥ 2) while the key is held by:
    - a thing of the act before the merges (`actThings`, which now also returns its `taken` set, retiredThings
      included);
    - a known thing merged away (it stays in retiredThings);
    - an earlier split.
    A new thing merged away frees its key.
  - `thingTokenFor` matches a previous-SDD thing's exact key before the candidate fallbacks. R-S39 never gives a new
    thing a key a previous thing holds.
  - Reading `model.written` alone would not cover this, as the orchestrator noted: the split is a thing the save writes.
- **Every reader of a split's `savedKey`, checked:**
  - `placeThingRows` and `thingTokenFor`: fixed.
  - The Relation chooser's test, `savedKey(eff) !== owner`: a split's key is `th:…`, never a type key, so the result
    is the same.
  - The merge note's key: a survivor is never a split.
  - No text shows a split's key.
- **Scene J-M8-17** (the small form, with no merge):
  - `full/sdd-split-ice.jsonld`; Reconsider Notes, Vendor Site and Version; a reply with Notes about
    `th:at:Software/Vendor Site` and Vendor Site and Version about `ot:Organization`; Accept the three;
  - the save preview's E-ACC-UNCONFIRMED row is on K2's block;
  - **Split…** on `ot:Organization`, moving Vendor Site: the split block holds Vendor Site, and the row stays on K2's
    block.
- **What it can change.** Where a thing-keyed refusal row (E-ACC-UNCONFIRMED, or E-ACC-THING-ACT with a key) is
  placed, and where Go to goes with it. This happens only when a split's candidate key is already held, or when the
  row's key is a previous-SDD thing's that a split's or new thing's candidate equals.

**U1–U5** (`V3-UAT.md`): nothing in this change reaches them.
- **U1–U3** make no merge and no split.
  - Without a merge, a block's thing order is its own thing alone, so every field ranks the same. The field order is
    skeleton order, as before, whatever `aboutToken` is.
  - No merge dialog is opened.
  - U2's save succeeds, and U3's refusals are E-ACC-RANGE, on items; no thing-keyed row is placed.
- **U4's merge** (parts 1–6): a first review (New SDD, no previous SDD), so there is no carried item.
  - Every item's proposal shown is the reply's, and its `aboutToken` is what it was.
  - Its refusal is E-ACC-THING-ACT with no key, placed on the merge.
- **U4's split** (parts 7–8): New SDD on `full/proposal-things.txt`, moving Purchase Date from t11.
  - Its candidate `th:at:Hardware/Purchase Date` is no thing's key. No thing of that reply has Purchase Date as its
    first evidence (t11's is Purchase Cost), and there is no previous SDD. So its key is unchanged.
  - The known-thing match needs a previous SDD.
- **U5** opens the prepared SDD read-only. Its replayed review makes no merge or split.
- So Aaron's U4 and U5 passes stand.

| Suite | After this subsection |
|---|---|
| Witnesses | 280/280 |
| Schemas | PASS |
| Site | 143/143 |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium), three runs | 164/164, 164/164, 164/164 (162 and the 2 new) |

Page: `dist/index.html` 2,633,840 bytes, sha256 `5826d9b023a1277a90ae72c0eeaac9638955e7a75dedcccf9046dea2612cd200`.

## 23. The registrar's decision round of 2026-12-20 (branch `p8-m8build17`, from prop-008 `cb874f7`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano,
registrar and product owner.

**What was read.**
- `m8/registrar-direction-2026-12-20b.md`.
- `m8/spec.md`, *Addendum: the registrar's decision round of 2026-12-20*, with the orchestrator's settlement of its
  four questions.
- `spec/sdd-operator.md`: CV-O2, CV-O3, CV-O4, RV-O1, V-O1's 2026-12-20 sentence, and §13's W-PRO8-Δ31 to Δ38 and
  W-PRO1-Δ38.
- `spec/sdd-service.md`: R-S39 *Construction* and W-CS6-Δ107.
- `harness/UI-CONTRACT.md`, *The registrar's decision round of 2026-12-20*.
- `m8/V3-UAT.md`, U1–U5.

The judge's records, scenes and worktree were not read.

### Failing checks first

The new checks were run on `cb874f7`'s page before any change to `site/`.

- **Browser scenes, on page `5826d9b0`:** 172/179. All 172 issued and earlier checks passed. Seven new checks failed:
  - W-PRO8-Δ31;
  - W-PRO8-Δ33 (a), its first check;
  - W-PRO8-Δ33 (builder: stale);
  - W-PRO8-Δ34, both checks;
  - W-PRO8-Δ35 (a), which stopped in its driver because the page had no `undo-merge-blocked-link`;
  - W-PRO8-Δ36.

  These new checks already passed there, as the old code already did what they check:
  - W-PRO8-Δ32;
  - W-PRO8-Δ33 (a)'s save, (b) and (c);
  - W-PRO8-Δ35 (b);
  - W-PRO8-Δ37, both forms;
  - W-PRO1-Δ38.
- **Site tests,** with `site/` put back to `cb874f7` and the new tests in place: 145/153. Eight failed:
  - W-PRO8-Δ31, Δ33, Δ34, Δ35 and Δ36;
  - Q-M8-13 (the builder's stale case);
  - Q-M8-7 (the confirmation);
  - Task J question 2, as restated below.

  These passed there:
  - W-PRO8-Δ32;
  - W-PRO8-Δ38, at the session level;
  - Y-Q1 (already so).

  `site/` was then restored from a copy. `git stash` was not used.
- **After the change:** browser scenes 180/180 three times, and site tests 153/153.

### What changed, ruling by ruling (`site/session.mjs`, `site/card.mjs`, `site/app.mjs`)

**Q-M8-13 A, merges and splits: a carried item that a merge or split reopens.**
- **The test.** `reopenedIn` and `reopenedMap` (session) decide which carried attributes are reopened. Such an
  attribute has no decision in this session; it may be reconsidered or not, and a cleared decision counts. It is
  reopened while either of these holds:
  - its carried record is about a known thing that a merge takes away (`find(t) !== t`), and the survivor is
    determined (`model.undetermined`, the set from before J-M8-14's unwritten step), so an undetermined merge reopens
    nothing;
  - a split moves it.

  The merge text takes precedence. Types are never reopened.
- **On the item.** `items()` gives each item `reopened` (`{kind, thing, survivor}`, with read-only faces) and
  `decision.reopened`.
- **Open for Build prompt.** `openKeys` counts a reopened item as open. So the stale-prompts text covers it, and the
  next prompt's `--keys` include it.
- **Deciding it.**
  - `canDecide` holds while a validated reply covers it.
  - `decide` accepts it without a Reconsider.
  - `bulkKeys` never takes it, because it still has its carried decision object.
  - `shownProposal` shows the covering reply's proposal, as for a reconsidered item with no decision.
- **The four places, in the texts of CV-O3** (the texts are in `card.mjs`: `reopenedDecision`, `reopenedSource`,
  `reopenedStatus`, `reopenedOutcome`):
  - the decision text `Open after the merge: …` or `Open after the split: …`, with `{name}`, each label and each class
    quoted;
  - `data-reopened="merge"` or `"split"`;
  - each `Selected for saving` cell, `Nothing selected.` with `The carried value is not saved after the …`;
  - the field node `open after the merge` or `open after the split`, its `aria-label`, and the caption
    `Planned structure: …`;
  - while the preview would save, the outcome `If saved now, this {kind} is listed as open.` and the preview note,
    outside the details.
- **Not shown as accepted.** A reopened item gets the class `reopened`, not `accept`, and the mark `○` in project mode.
  So it has no accepted border, and its `Nothing selected.` cell is not styled as selected.
- **Undo.** **Undo merge**, or **Clear decision** on the split, ends it, since `reopenedIn` no longer holds.
  - With no decision on the item, it reads its carried text again.
  - A decision made meanwhile is kept.
- **Unchanged:**
  - the save itself: `finalMappings` and the CLI already wrote the item open;
  - the attribution: `{name}` is the carried record's `acceptance.by`, quoted as history, and no act is made.

**Q-M8-6 C** (`rejectThing`, (b)). The changes:
- An attribute decided in this session counts only by the reply it was decided on. The carried-record clause no
  longer applies to it, so an acceptance that puts it about another thing is kept (W-PRO8-Δ31).
- A carried attribute with no decision counts by its carried record, whatever a covering reply proposes.
- A reopened attribute is not reached, as settlement 4 says.
- Any other item counts by the proposal currently shown, as before.

**Q-M8-8 A.** (a) and (c) already took `model.find(r) === t`, so a type whose effective referent was merged into T was
already reached. W-PRO8-Δ38's outcome holds at the session level, from either block. See question 2 for its dialog step.

**Q-M8-4 A** (`currentReferentClass`). The class is the shown proposal's (`shownProposal`):
- the carried record's class while that record is the proposal shown;
- else the reply's.

The one state that changes is a reconsidered carried type with no decision and no covering reply. It now gives its
carried `referentClass` instead of `null`, so the chooser keeps its groups (W-PRO8-Δ36).

**Q-M8-7 A** (`review`, `confirmedElsewhere`).
- **The acts.** The acts were already offered: such a block had `passive` false. W-PRO8-Δ37 passed on `5826d9b0`.
- **The confirmation.** Take a known survivor of merges made in two sections: a block that holds a merge's note and
  points to another (`mergedFrom`). Its confirmation is now shown only where its **Confirm assessed** was made. Its
  other blocks show the pointer.
- **Unchanged.** A merge made in one section keeps "alone holds … any confirmation" (W-PRO8-Δ16).

**P-Q1** (`dependentSplit`, `fieldOf`, the merge note).
- **The order.** Merges and splits now hold `seq`, their place in the acts, which decides "made after".
- **The test.** For each merge M, the first split in the order made counts when it:
  - stands;
  - was made after M;
  - moved an attribute whose shown proposal's `about`, grouped by every merge held but M, is not in the split thing's
    group.

  That split, with those fields and its section, is the note's `blocked`.
- **The page.** While `blocked` is set, Undo merge has `disabled`, and its `aria-describedby` names the effect line and
  `undo-merge-blocked`. After the effect line come `This merge cannot be undone while the split that moved {fields}
  stands. Clear decision on that split first, then Undo merge.` (fields as `joinNames(fieldNameList(...))`) and the
  link `Go to the split`, which goes to the split's authoritative block (`split-made`).
- **The session.** It has no guard of its own. The disabled button records nothing, and a guard in `clearMerge` would
  refuse, on replay, a work file of an earlier page that cleared such a merge.

**Y-Q1 A.** Already so: `model.splits` is the held order, and the save passes it as made. A site test checks that a
refusal names the first split made, in either order.

**Q-M8-3 A, the CLI.** No CLI change.
- W-CS6-Δ107 is added to `src/test/witnesses.mjs`. It uses R_B, written by `sdd check` at the run, as settlement 2
  says.
- It passes on `cb874f7`'s CLI, unchanged: (a) and (b) are E-ACC-ABOUT on `at:Organization/Name`, and the control's
  SDD holds Cost Center alone, with R_B's provenance, and open `["at:Organization/Name", "ot:Organization"]`.
- No SDD output or witness outcome changes.

### Tests

- **Browser** (`src/test/browser-scenes.mjs`, before J-M4-1):
  - W-PRO8-Δ31 and Δ32;
  - W-PRO8-Δ33 (a), (b), (c), and the builder's stale case (a carried item no prompt covers, reopened, then **Build
    prompt** equal to C-S3 with both keys);
  - W-PRO8-Δ34, in the builder's form (question 1);
  - W-PRO8-Δ35 (a) and (b);
  - W-PRO8-Δ36;
  - W-PRO8-Δ37, with **Reject thing** on N's block and on K's;
  - W-PRO1-Δ38.
- **Site** (`src/test/site.mjs`):
  - W-PRO8-Δ31, Δ32, Δ33 (with settlement 4, Undo merge and an Accept kept), Δ34, Δ35, Δ36;
  - W-PRO8-Δ38 at the session level;
  - Q-M8-13 (the stale case);
  - Q-M8-7 (the confirmation, with replies built from the CLI's skeleton);
  - Y-Q1.
- **Witnesses:** W-CS6-Δ107.

Two earlier checks of mine change with the rulings. Both are restated, with the reason in the test:
- **Task J question 2** (site and browser).
  - The setup: Name is carried with no decision and moved by a split.
  - The change: it now reads `Open after the split: …` and the save writes it open, so **Reject thing** on the
    `Split from` block no longer reaches it (question 3).
- **J-M8-5** (browser).
  - The setup: `ot:Data "Center" 0` is a known survivor of merges made in X and in Y, and the confirmation was made in
    Y.
  - The change: X's block now shows the pointer instead of the confirmation, so the page has four Go to links, not
    three. Each still focuses its target in the section it names.
  - For the judge: its own J-M8-5 may count these links.

### U1–U5

Nothing in this change reaches U1–U5.
- **U1–U3** make no merge and no split, so nothing is reopened and no Undo merge is shown.
  - In U1–U3, Reconsider is followed by a covering reply before any chooser is judged. So `currentReferentClass` gives
    what it gave before.
  - No **Reject thing** is pressed.
- **U4's merge** (parts 1–6) is a first review with no previous SDD.
  - There is no carried item, so nothing is reopened.
  - There is no split, so Undo merge is enabled as before.
  - The merge is made in one section.
- **U4's split** (parts 7–8) has no merge, so P-Q1 does not apply.
  - **Reject thing** on the purchase block reaches Purchase Cost, undecided and not carried, by the proposal shown, as
    before.
  - Purchase Date, moved, is not carried, so it is not reopened, and it stays undecided as before.
- **U5** opens the prepared SDD read-only. `saved.mjs` is unchanged.

### Questions (not assumed; the page follows the text where it can)

1. **W-PRO8-Δ34's first steps are not reachable as written.**
   - The scene's steps:
     - Name is carried, not reconsidered, and covered by no reply in W-PRO8-Δ33's state.
     - So the page lists it under `Carried from the previous SDD` (CV-O2, OO-5), not in `ot:Organization`'s block.
     - **Split…** there would list Cost Center alone. It is in fact absent, since a split needs two attributes.
   - Its **Build prompt** step expects `--keys ["at:Organization/Cost Center", "at:Organization/Name"]`, but Cost Center
     was accepted earlier in the scene. C-S3's keys are the open keys, so the page gives Name alone.
   - What I built: a form that reaches the same state. Name and Cost Center are both reconsidered and covered, and
     **Keep as carried** is pressed on Name.
   - Options:
     - A: restate the scene in that form, with `--keys ["at:Organization/Name"]`;
     - B: the page shows a carried attribute no reply covers in its known thing's block (a CV-O2 change).
2. **W-PRO8-Δ38's merge choice is not offered.**
   - **Merge with…** on B's t1 lists B's section's things and the known things. A's t1 is in A's section and is not
     a choice. It has been so since M4 (`mergeOptions`).
   - The text "lists the other things of the review", and `In Reply {h}` "while more than one reply section is shown",
     can be read either way.
   - The outcome the scene states holds at the session level, from either block (site test).
   - Options:
     - A: the dialog lists the things of every reply section shown, made in the pressed block's section (a change to
       the dialog's candidates);
     - B: restate the scene in one section, or at the session level.
3. **Task J question 2's clarification against Q-M8-6 C with Q-M8-13 A.**
   - The 2026-12-14 clarification says a moved attribute is reached "instead" by **Reject thing** on the split's block.
   - The 2026-12-20 text says a carried attribute that a split reopens is not reached by (b).
   - The two meet when the moved attribute is carried with no decision. I followed the later text, as settlement 4
     does for merges, and restated my two checks.
   - Options:
     - A: as built;
     - B: the split block's **Reject thing** still reaches it.
4. **Reconsider and Keep as carried on a reopened item.** Their effect lines still say "the carried value stays
   selected" (Reconsider: `Until you decide, the carried value stays selected.`; Keep as carried: `… the carried value,
   with its acceptance, stays selected …`).
   - These lines are inside the item's closed review. For a reopened item the save writes it open, so they contradict
     V-O1 (4) ("no text … says that it is accepted or selected").
   - The text gives no other wording, and I wrote none.
   - Options:
     - A: the two controls are not offered while the item is reopened;
     - B: the spec author gives these two effect lines a reopened form;
     - C: as now.
5. **Cells under an undetermined merge.** A carried attribute about a thing that an undetermined merge takes away is
   not reopened, as CV-O3 says, and keeps its carried text. Its `Selected for saving` cells read `Nothing selected.` and
   `Save SDD lists it as open.`, as before this change, because `finalMappings` follows R-S39's merge whether or not
   the survivor is determined.
   - The save is refused in that state anyway.
   - Options:
     - A: as now;
     - B: those cells show the carried value until the merge is determined.

| Suite | After this section |
|---|---|
| Witnesses | 281/281 (280 and W-CS6-Δ107) |
| Schemas | PASS |
| Site | 153/153 (143 and 10 new) |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium), three runs | 180/180, 180/180, 180/180 (164 and 16 new; two restated) |

Page: `dist/index.html` 2,647,148 bytes, sha256 `f76ad230698b944d0b685dd91e7528256656f14e981c36ab50471c193ec9a8f4`.

### 23.1 The second settlement (S1 to S11; prop-008 `1ae63e0` merged in)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano,
registrar and product owner.

**What was read.**
- `m8/spec.md`, *Second settlement (builder and judge questions, 2026-12-20)*.
- `spec/sdd-operator.md`, at each dated note "2026-12-20, second settlement, S{n}", and the restated W-PRO8-Δ34 and
  the noted W-PRO8-Δ38.
- `harness/UI-CONTRACT.md`, the two new rows (S4, S5).

The judge's records, scenes and worktree were not read.

**What changed, ruling by ruling.**
- **S1 A (Split… lists the block's attribute items).** Already so: `splitCandidates` are the attribute items the block
  shows. W-PRO8-Δ34 is now built as restated, on issued files: `minimal/sdd.jsonld`, `minimal/prompt-chain.txt`
  (the prompt the page builds is byte-equal to it) and `minimal/proposal-chain.txt`. My earlier form of the scene is
  kept as a builder's check, renamed `Q-M8-13 splits (builder)`.
- **S2 A (Merge with… lists every shown section's reply things).** `review()` now fills `mergeOptions` once every
  section's blocks are known. The choices are:
  - the reply things of every section shown, in section order, each once;
  - then the known things, as before.

  The block's own thing, its survivor and any thing merged away are left out. A reply's thing from another section is
  told apart by `In Reply {h}`, as before. W-PRO8-Δ38 is now a browser scene.
- **S3 A.** Already so since §23: **Reject thing** skips a reopened attribute, on T and on the split's block alike. A
  site test now checks both blocks in W-PRO8-Δ34's state.
- **S4 B (the reopened effect lines).**
  - **Reconsider** and **Keep as carried** on a reopened item read RV-O1's reopened forms, for a merge or for a split
    (`card.mjs`: `reopenedReconsiderEffect`, `reopenedKeepEffect`).
  - **Clear decision** reads its reopened form on a carried attribute with a decision in this session that clearing
    would leave reopened (`reopenedClearEffect`).
  - That is judged by `reopenedAfterClear` (session). It takes the decision out of the held map, makes the thing
    model, asks `reopenedIn`, and puts the map back exactly as it was, in its order. This is needed because a decision
    can change whether a merge is determined. It is read only and records nothing. `items()` gives it as
    `reopenedOnClear`.
- **S5 B (carried value under an undetermined merge).** In `card.mjs`'s `selectionOf`, a carried item with no
  decision that is not reopened is `carried`, even when `finalMappings` leaves it out. That happens only while the
  merge that would reopen it is undetermined. Its cells then hold the carried value with the carried text. Its node,
  decision text and effect lines were already carried, because `reopenedIn` already waited for the survivor. The save
  and `finalMappings` are unchanged, and the save is refused in that state.
- **S6 A.** No change. Placement (iii) already follows where each act was made and the block that shows each merge.
  `twoSections` reads only `known`, `mergeNotes` and `mergedFrom`, never whether the survivor is determined.
- **S7 B.** Already so (§23: `dependentSplit` sorts the keys in skeleton order).
- **S8.** Already so: `openKeys` counts a reopened item whether or not a reply covers it. W-PRO8-Δ34 (b) checks it on
  the page, through **Build prompt** equal to C-S3.
- **S9.** Already so: `decide` returns `unchanged` for a repeated Reject by the same name on the same reply, and
  records a new act under another name. A site test checks both.
- **S10 B.** Already so: an attribute **Reject thing** reaches that no reply covers is reconsidered, not written open
  (W-PRO8-Δ37 checks it).
- **S11.** Already so on `cb874f7`'s page and since: the relationship row reads `No relation` unquoted, and its details
  `Saved relation: sdd:NoRelation (No relation)`, with the CURIE quoted.

**CLI.** No change. No SDD output or witness outcome changes.

**Failing checks first.**
- **Browser scenes, on page `5826d9b0`** (prop-008 `cb874f7`'s page): 173/187. These new checks failed:
  - W-PRO8-Δ34 (a), restated: the split's check (no reopened Keep as carried line);
  - W-PRO8-Δ34 (b), restated: its first check;
  - S4 (merge);
  - S5;
  - W-PRO8-Δ38, which stopped in its driver: the dialog had no radio for A's t1.

  W-PRO8-Δ34 (a)'s setup and save checks, and (b)'s second check, already passed there. The other nine failures are
  §23's checks, which failed there before as well.
- **Site tests,** with `site/` put back from a copy:
  - On `cb874f7`'s sources: 145/160.
  - On §23's sources (`41cb85f`, page `f76ad230`): 154/160. The six that failed are W-PRO8-Δ38 (the choices), Δ34
    restated, Δ34 (b) restated, the two S4 tests and S5.
  - S9's test passes on both. S3's passes on `41cb85f` and fails on `cb874f7`.

  `git stash` was not used.

**Tests added.**
- **Browser:**
  - W-PRO8-Δ34 (a), restated (three checks);
  - W-PRO8-Δ34 (b), restated (two checks);
  - S4 (merge): Keep as carried, Reconsider and Clear decision lines on Cost Center under W-PRO8-Δ33's merge;
  - S5: `minimal/sdd.jsonld`, the three reconsidered, `minimal/proposal-org-process.txt`, t1 merged with
    `ot:Organization`. Two types' referents make the merge undetermined, so Name keeps its carried presentation;
  - W-PRO8-Δ38.
- **Site:**
  - W-PRO8-Δ34 and Δ34 (b), restated;
  - S3;
  - S4, under a merge, with its control;
  - S4, the split form of Clear decision;
  - S5;
  - S9.

  W-PRO8-Δ38's session test now also checks B's t1's choices.

**J-M8-5.** Unchanged by this section. With the confirmation, its case shows four Go to links:
- `go-to-merge` from X to Y;
- two `go-to-confirmation` in X, naming Y;
- `go-to-merge` from Y to X.

Its control shows two.

**U1–U5.** Not reached.
- U1–U3 make no merge or split.
- U4's merge is made in one section with no previous SDD, so its dialog lists the same choices as before and nothing
  is carried.
- U4's split has no merge.
- U5 is read-only, and `saved.mjs` is unchanged.

**Questions.** None. The orchestrator's "noticed, not settled" point (a covered carried attribute about another thing,
listed by **Split…**) is not reached by any scene of mine, and the page does not change for it.

| Suite | After 23.1 |
|---|---|
| Witnesses | 281/281 |
| Schemas | PASS |
| Site | 160/160 (153 and 7 new) |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium), three runs | 188/188, 188/188, 188/188 (180 and 8 new) |

Page: `dist/index.html` 2,651,562 bytes, sha256 `ff4167b8f8ba980f785c097319fdaf323bd8d7fc4a78871146343fd3329a680a`.

### 23.2 The third settlement (T1, T2) and J-M8-18 (branch `p8-m8build18`, from prop-008 `16995f8`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano,
registrar and product owner.

**What was read.** `m8/spec.md`, *Third settlement (judge questions AO-Q1 and AO-F1, 2026-12-20)*;
`spec/sdd-operator.md` at its dated notes (CV-O2's repeat rule and **Split…**); `harness/UI-CONTRACT.md`, *Acts
exported*; `m8/ISSUES.md`, J-M8-18. The judge's records, scenes and worktree were not read.

**J-M8-18: not reproduced, then withdrawn.** As described (split a reply's thing t4, merge t4 with a known thing K,
Clear decision on the split), the page's Split act and the Clear decision that clears it both name t4 by its report and
id, in the session and in the browser, with the merge pressed from either block and with t4 as a type's referent.
About 3,200 random sessions of split, merge, clear-split and undo-merge found no clear-split naming another thing than
the Split it clears, and no Split naming another thing than the block it was pressed on. A clear-split names K only when
the Split was made on K's own block; that is right as made (T2). The orchestrator then withdrew J-M8-18: in the judge's
session the Split was made on K's block, and the harness took the relabelled `Split from` block for the thing split.
No act needed a fix: the Split act, a re-split after the merge (made on the merged block, so on K), a known thing split
and then merged (K by its key throughout), and a merged-away thing (its block offers no Split…) each name the thing of
the block pressed.

**T1.** No page change: `decide` makes a Reject by the same name a new decision when the reply the item now takes is
not the one it was rejected on, and Reject thing's per-item rejects go through it.

**Tests added.**
- Site: T1, a Reject and a Reject thing on the reply the item now takes (B), each one act with B's report and the
  click's time; the same Reject again on B records nothing.
- Browser: T2's own case (the builder's check): Split t4 (Name), Merge t4 with `ot:Organization`, Clear decision on the
  split; the Split act and its Clear decision name t4 by its report and id, and the Clear decision clears the Split.

**U1–U5.** Not reached; the page is unchanged.

**Questions.** None.

| Suite | After 23.2 |
|---|---|
| Witnesses | 281/281 |
| Schemas | PASS |
| Site | 161/161 (160 and 1 new) |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium) | 189/189 (188 and 1 new) |

Page: unchanged, `dist/index.html` 2,651,562 bytes, sha256
`ff4167b8f8ba980f785c097319fdaf323bd8d7fc4a78871146343fd3329a680a`.

## 24. The fourth settlement (V1, V2) and J-M8-19 (branch `p8-m8build19`, from prop-008 `633780f`)

By Claude, an agent, the SDD builder, at the direction of the SDD orchestrator (Claude, an agent), for Aaron Damiano,
registrar and product owner.

**What was read.** `m8/spec.md`, *Fourth settlement (2026-12-21)*; `spec/sdd-operator.md` at its dated notes of
2026-12-21 (CV-O2's **Merge with…**, CV-O3's **A carried item that a merge or split reopens**) and the restated
W-PRO8-Δ38; `harness/UI-CONTRACT.md`, its two rows of the fourth settlement; `m8/ISSUES.md`, J-M8-19. The judge's
records, scenes and worktree were not read.

**V1 (`site/session.mjs`, `review()`).** **Merge with…** lists the reply things of the block's own section, never the
block's own thing, its survivor or a thing merged away, then the known things, as before. `In Reply {h}` is unchanged.
This retires S2 (§23.1), which listed the reply things of every shown section. The S2 checks are restated: the site test
and the browser scene W-PRO8-Δ38 now follow the restated scene, and a new check (site and browser, the UI-CONTRACT row
*Merge with… candidates*) shows that with two reply sections each t1's dialog holds its own reply's t2 alone, with its
reply's `data-report`.

**V2 (`site/session.mjs`, `reopenedIn`).** A split reopens a carried attribute with no decision only when its carried
record is about the thing split, in the SDD a save made now writes, after the session's merges. That means the known
thing it names is in the split thing's group, or is the key the save gives that thing (a reply's thing written as a
type's referent). An attribute carried about `record`, about `null` or about another thing is not reopened. Through the
S5 rule in `site/card.mjs` (unchanged), it keeps its carried text, cells, node and effect lines and shows no reopened
outcome; the save stays refused on the split (E-ACC-THING-ACT). Until this revision every carried attribute a split
moved was reopened, and one about `record` read `… is about — (—) …`. The merge rule is unchanged.

**J-M8-19: the page is unchanged; a question below.** The issued-fixture form of the judge's case is
`minimal/sdd-org-cc-known.jsonld`, `minimal-organization-v2.json`, Reconsider `ot:Organization` and Cost Center,
`minimal/proposal-org-cc-known.txt`, merge `th:at:Organization/Cost Center` into `ot:Organization`. Cost Center then
reads `Open after the merge: …` (the merge is determined, the save writes it open).
- **Reject thing on `ot:Organization`.** It records two acts: Reconsider Name, then Reject `ot:Organization`. It
  records nothing for Cost Center and changes nothing in its decision, as S10 says.
- **What then changes.** The rejected type's thing is not written. So the merge's survivor is no longer determined, its
  note reads the undetermined text, and the save is refused on it (E-ACC-THING-ACT, as SDD R-S39 gives it).
- **The S5 rule then applies.** CV-O3 says: "While a merge that would reopen it is undetermined, the save is refused
  (R-S39), so the item is not reopened and keeps its carried text". Cost Center, reconsidered, reads the Reconsidering
  text. That is what the judge saw.

So Reject thing does not reach Cost Center. Its text changes because the merge it depends on becomes undetermined. A
regression that fails on `ff4167b8` would need the page to keep Cost Center reopened under an undetermined merge, which
S5 forbids. I did not decide between the two texts. The site test and browser scene J-M8-19 record the page as built
and pass on `ff4167b8` too.
- **The split form.** Reject thing on the split thing or on the `Split from` block, against a split-reopened attribute,
  is the S3 test of §23.1 (unchanged, passing). A split's reopening does not depend on a survivor's being determined, so
  the case does not arise there.

**Failing checks first.** Run on `ff4167b8`: the browser scenes on the staged page, and the site tests with `site/`
from `633780f`, then restored by copying back.
- **Fail on `ff4167b8`, pass now:**
  - site: V1 (two sections), V2 about another thing, V2 about `record`;
  - browser: the same three.
- **Pass on both:**
  - the restated W-PRO8-Δ38, site and browser (its section holds no other reply thing, so S2's list and V1's agree);
  - J-M8-19, site and browser (the page as built; see the question).

**Tests added or restated.**
- **Site:**
  - W-PRO8-Δ38 (restated: the known-only choices, the undetermined merge, the refused save, the two acts, Name
    Reconsidering, the stale state, Cost Center undecided);
  - V1 (two sections);
  - V2 about another thing (`minimal/sdd-things.jsonld`, v2, Reconsider `ot:Organization` and Name,
    `minimal/proposal-org-name-cc-known-a.txt`, Split… of the known block `th:at:Organization/Cost Center` moving
    Name);
  - V2 about `record` (a previous SDD that the session saves with Name about `record`; in a new session on it, a reply
    puts Name and Cost Center about t4, then Split t4 moving Name; Clear decision on the split ends it);
  - J-M8-19.
- **Browser:**
  - W-PRO8-Δ38 restated as written (`Changed (1)`, the prompt equal to `minimal/prompt-org-cc-ice.txt`, Name carried
    reading `Accepted by Aaron Damiano`, the dialog's choices `data-known` with no `data-report`, the undetermined
    note, the refused save, the texts after Reject thing, the two acts at the click);
  - V1 (two sections);
  - V2 about another thing;
  - V2 about `record` (session 1 saves, and session 2 opens the download as the previous SDD); no `Open after the split`
    and no `— (—)` on the page;
  - J-M8-19.

**CLI.** No change: only `site/session.mjs` changed.

**U1–U5.** Not reached.
- V1 changes the dialog only where a block's section is not the only reply section shown. U4's merge (parts 1–6) is
  made in one section, as before S2.
- V2 changes only carried attributes. U1–U3 make no split, and U4's split moves Purchase Date, which is not carried.
- U5 opens the prepared SDD read-only.

**Questions.**
1. **J-M8-19 against S5.** After Reject thing on the type into which a merge put a known thing, which text does an
   attribute that the merge reopened show?
   - **A (as built):** S5 governs. The rejected type's thing is not written, the merge is undetermined, the save is
     refused on it, and the item keeps its carried presentation (here the Reconsidering text). Reject thing records
     nothing for it either way.
   - **B:** the item keeps `Open after the merge: …` while the merge stands, though the survivor is no longer
     determined. This needs a note to S5, and the text would describe a save that is in fact refused on the merge.

| Suite | After 24 |
|---|---|
| Witnesses | 281/281 |
| Schemas | PASS |
| Site | 165/165 (161; Δ38 restated; 4 new) |
| Project mode | 46/46 |
| Browser scenes (Playwright's Chromium) | 193/193, three runs (189; Δ38 restated; 4 new) |

Page: `dist/index.html` 2,652,296 bytes, sha256
`19c068c2f4a323fec5776d787a6f066cd76e38a43892bd5d7285ff68ed17cff6`, staged at `pages/19c068c2/dist/index.html`.
