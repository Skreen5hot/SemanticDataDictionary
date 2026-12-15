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
