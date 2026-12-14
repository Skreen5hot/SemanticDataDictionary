# prop-008 M7: the builder's fix for the judge's J-M7-1

Written by Claude (an agent), the SDD builder, at the direction of the orchestrator (Claude, an agent), who acts for
Aaron Damiano (registrar and product owner), on 2026-12-14, in the worktree branch `p8-m7fix` (from `prop-008` at
`47bf2e2`). It answers the judge's finding J-M7-1 (V-O1 property run, CI trial seed, session 175): a valid workflow
ends in the save refusal `This save would not record your decisions as made, on at:Contract 0/Email.`, on page
`96c1b02e` and on page `9d48efce` (built from `ec46391`).

The builder read, of what it was allowed: `spec/sdd-service.md` (R-S39 and the status line) and
`spec/sdd-operator.md` (CV-O1 to CV-O3, V-O1, W-PRO8-Δ16 and Δ17); `site/session.mjs` and `site/app.mjs`;
`src/core/things.mjs` and `src/test/`; and, in `review/proposals/prop-008/`, `m6/registrar-rulings-2026-12-14.md`,
`m6/builder-fix.md`, `m6/builder-m7.md` and the judge's inputs in `m7/j-m7-1/`. It ran the build script. It did not
read `harness/UI-CONTRACT.md`, `m6/spec.md`, `m6/builder.md` or `m6/generator.md`, which it was allowed, and it did
not read any other part of `harness/`,
`tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/`, `aids/`, `judge-m4/`, `judge-m5/`, `m6/judge/`, `m6/judge.md`,
`m7/judge/` or `m7/judge.md`. It edited no file in `spec/`, `harness/` or `fixtures/`. Nothing was pushed or merged.

## 1. Commits

| Commit | What |
|---|---|
| `c2ac50f` | Page: a merge's survivor follows the act the save makes (R-S39 rule (1)); site test J-M7-1 and browser scene J-M7-1 |
| `bd09d15` | This record, first version |
| `180243e` | Page: the key texts and the Relation chooser follow the act's referents (§6, open point 1, at the orchestrator's direction); site test and browser scene |
| `6770c6a` | This record, §6 and §8 |
| `7880539` | Page: J-M7-2, a split is judged against the block whose **Split…** was pressed; site test and browser scene (branch `p8-m7fix2`) |
| *(this revision's commit)* | This record, §9 (branch `p8-m7fix2`) |

## 2. The correct outcome, from the text

The judge's steps, on a fresh page: open `schema.json`; **Build prompt**; check `paste-1.txt` (empty) and
`paste-2.txt` (a decisions file), both rejected; check `paste-3.txt`, reply A, report `0d46676a…`; type
`Ж. Тестер 😀`; **Merge with…** on t1's block in A's section, `t2`, **Merge**; enter `unknown , ? ,  —` in the
null-equivalents field of `at:Contract 0/Cost~0Center` and leave it with Tab; check `paste-4.txt`; **Accept** Serial
Number and Email; clear **Your name** (Reject on Start is disabled); type the name again; **Accept** IP Address; check
`paste-5.txt` and `paste-6.txt`; **Save SDD**.

**Is a re-pasted identical reply a new reply?** No. CV-O2, *The same reply, and another reply*: "Two checked replies
are the **same reply** when their CheckReports are byte-identical … since C-S4 is a function of these three (SDD
R-S41)", and "Pasting and checking the same reply again is not an act and changes nothing: no second section, and
every decision and act made on it … is kept". `paste-4.txt` and `paste-5.txt` are byte-identical to `paste-3.txt`
(same prompt, same skeleton), so their reports are `0d46676a…` again: the same reply A. The judge's "reply B" is A.
`paste-6.txt` has other bytes (no prose, no fence), so its CheckReport differs (`2470fd04…`): "Any other CheckReport is
a **different reply** and inherits nothing from an earlier one, whatever ids, labels or evidence they share". Call it C.

**Where are the decisions shown?** CV-O2, *Each validated reply in its own section*: sections "in the order they were
checked", and "Each item is shown exactly once, with one reply: an item accepted in this session with the reply it was
accepted on; any other item a validated reply covers with the latest validated reply that covers it". So there are two
sections, A's then C's. Serial Number, Email and IP Address (accepted on A) are shown in A's section; the eleven other
items, `ot:Contract 0` included, in C's. The Accepts named A's report because A was the latest reply when they were
made (the second check of A does not change that; `m6/builder-fix.md` J-M6-4). The merge note goes on "the survivor's
block" in the section "where the merge was made" (CV-O2, *Merge with…*, 2026-12-14), A's, and "the survivor is SDD
R-S39's, and the page says which".

**What does the save record?** CV-O3: one C-S6 act, `--checked` "every validated reply that a held decision or act
names" (here A only: C has no decision or act), the three Accepts with A's report and their own name and time, and the
merge with its own name and time. The null-equivalents act is in the review details' `acts`, but Cost~0Center is not
accepted, so the SDD holds no null-equivalents for it (S-O3, R-S43: `nullEquivalents` only for an attribute decided
`accept`). R-S39 then decides the things:

- "For each type mapping accepted in this act, its referent thing is written keyed by the **type's key**"; "A thing
  that is not a referent is keyed `th:` + the first of its evidence keys in key order". `ot:Contract 0` is not accepted,
  so A's t1 is not a referent of the act. It is written because IP Address, accepted on A, is about it: "a mapping
  accepted in this act names that reply thing, as its `about`". Its candidate key is `th:at:Contract 0/IP Address`.
  t2 (Email's `about`) has `th:at:Contract 0/Größe`.
- The survivor, "decided by the first of these rules that tells the two apart": (1) does not ("a referent survives a
  thing that is not one": neither is one), (2) and (3) do not (both are new), (4) does: "the earlier candidate key".
  `th:at:Contract 0/Größe` comes before `th:at:Contract 0/IP Address`, so **t2 survives**. It keeps its class
  `cco:ont00000465`, label `the purchase of it` and key, takes the union of both evidences, and Email and IP Address are
  about it.

So the correct outcome is that the save succeeds. The SDD holds one thing, `th:at:Contract 0/Größe` (class
`cco:ont00000465`, evidence `Größe`, `IP Address`, `Start`, `Status`, `ot:Contract 0`). Email and IP Address are about
it, with relation `null`. Serial Number has relation `cco:ont00001803`. Each of the three has A's provenance and its
own name and time. Every other key is in `open`. A's merge note reads
`t1 and t2 will be saved as th:at:Contract 0/Größe.` on t2's block. This is the CLI's one act byte for byte (the site
test compares them).

## 3. The cause

`site/session.mjs` models the things a save will write (`thingModel`), and `notRecorded` compares the SDD that C-S6
writes with that model. The model's `survivorOf` applied R-S39 rule (1) to `referentOf`, which is the type a thing is
the referent of **in its reply's proposal**, whether or not the session accepted that type. So for A's t1, the referent
A gives `ot:Contract 0`, the page predicted that t1 survives the merge (rule (1)): its class `cco:ont00000613`, and the
note `t1 and t2 will be saved as ot:Contract 0.` C-S6 (correctly, R-S39) kept t2. `notRecorded` found that the thing
Email is about has class `cco:ont00000465`, not the model's `cco:ont00000613`, and gave the not-recorded text on Email,
the first such key in skeleton order. This was a defect in the page's model. `notRecorded` did what it is for.

The paste steps do not matter. The refusal comes as soon as the merge and the Accepts of Email and IP Address are held
(the builder reproduced it right after step 13, and with only those three acts). The same cause reaches any merge in
which a reply thing, whose type its reply names but the session has not accepted on that reply, is written through an
accepted attribute: rule (2) against a known thing, for one.

## 4. The fix

`site/session.mjs` (`c2ac50f`):

- `thingInfo` gives each thing `actReferentOf`, whether it is a referent of the act the save makes:
  - **A known thing** whose key is a type's key: its key, as before (C-S6: `referent: typeKeys.has(rec.key)`).
  - **A reply thing whose type is accepted in this session on its reply** (the same reply, by CheckReport): the type's
    key. R-S39: "the referent of a type accepted from that report".
  - **Else, a reply thing that an attribute accepted on its reply is about**: `null`. The act writes it as a thing that
    is not a referent, whatever its reply says of its type (undecided, or accepted on another reply).
  - **Else** the act does not write the thing at all, and a save that names it in a merge is refused (E-ACC-THING-ACT).
    The page keeps showing what the reply proposes, its type's key. This keeps W-PRO8-Δ16 as specified: there the merge
    is made before `ot:Organization` is accepted, and the note reads
    `t1 and th:at:Organization/Cost Center will be saved as ot:Organization.`
- `survivorOf` applies rules (1) and the two-referents tie to `actReferentOf` instead of `referentOf`.
- `referentOf` (the reply's proposal) is unchanged everywhere else. That covers where a type is shown (in its
  referent's block), **Reject thing**'s scope, the key texts (`savedKey`) and the Relation chooser. *(The key texts
  and the chooser were changed afterwards, at `180243e`: §8.)*

`notRecorded`, `NOT_RECORDED_TEXT`, `notRecordedRefusal` and the call in `buildSdd` are unchanged. The check runs on
every save as before, against the model, and the model now predicts R-S39's survivor. Nothing for the name gate,
Q-D1, Q-D2, Q-D3 or J-M6-6 was changed. The section where a merge is made, and the open point on where the
authoritative block goes when that section stops being shown, are as before.

**What a person sees change.** Before the fix, the merge note of a thing whose type is not yet accepted named the
reply's referent as the survivor as soon as an accepted attribute wrote that thing. It now names R-S39's survivor for
the decisions held, and so does the block that holds the note. If the type is accepted later on the same reply, the
survivor becomes the referent: the note and the block follow (the site test's control A). If the type is accepted on
another reply, the survivor stays t2 (control C), as C-S6 has it.

## 5. Readings

1. **"Referent" in R-S39's survivor rule (1)** is a referent of the act: a thing keyed by its type's key because that
   type is in the act's `mappings` (accepted in the act, or, for a known thing, a type's key). R-S39 keys every other
   thing `th:` + its first evidence key, and C-S6 (`src/core/things.mjs`, step 1) does the same. The text does not say
   "referent of the act" in rule (1) in so many words. It defines referent things only through accepted type mappings,
   and "a referent's key being its type's" cannot hold for a thing whose type is not in the act.
2. **The note before the act writes the thing** (fourth case in §4). CV-O2 says that "the survivor is SDD R-S39's,
   and the page says which". When a merge names a thing that no accepted mapping writes, there is no R-S39 survivor to
   state: the save would be refused E-ACC-THING-ACT. The page then states the survivor that the reply's proposal gives,
   as W-PRO8-Δ16 expects. The text leaves this case open except through that scene.
3. **The survivor may change after the merge**, as decisions change (an Accept of the type, Clear decision on it). The
   note and its block then move within the same section. CV-O2 says that the page says which thing survives; the
   builder reads that as R-S39's survivor for the decisions held at the time, since that is what a save then writes
   (CV-O3).
4. **Same reply, other reply, sections and the save:** as §2, from CV-O2 and CV-O3. No reading beyond the text was
   needed.

## 6. Open points

1. ~~**The key texts (`savedKey`) still follow the reply's proposal.**~~ *Fixed at `180243e`, at the orchestrator's
   direction: §8.* If a reply thing that is not a referent of the act
   (its type not accepted on its reply, an accepted attribute about it) itself survives a merge by rule (4), the note
   would name the type's key, though the save writes its `th:` key. The same applies to the Relation chooser:
   CV-O2 offers it on "an attribute whose `about` names a thing other than its owning type's referent", which the page
   reads in the reply's terms. Neither reaches `notRecorded`, which compares the SDD's things and `about` keys among
   themselves and with the model's classes, labels and evidence, not with `savedKey`. Neither is J-M7-1's, so neither
   was changed. The builder found this case by reading the code and did not test it.
2. As directed, the open point on CV-O2 (where the authoritative block goes when the section where a merge of known
   things was made stops being shown) is left as it was, for the registrar.

## 7. Tests and the page

Each new test fails on `47bf2e2`'s page and passes now. They were checked by putting `47bf2e2`'s `site/session.mjs`
back, rebuilding (that page is `9d48efce`) and running them.

- **Site test J-M7-1** (`src/test/site.mjs`): the judge's steps 1 to 16 on the bundled session, from the files in
  `m7/j-m7-1/`. It checks:
  - the checks;
  - the same reply and the other reply;
  - the name gate;
  - the acts as performed;
  - the sections;
  - the merge note;
  - the save, compared byte for byte with `sdd accept` on the one act written by hand from the spec;
  - the SDD's things, mappings and `open`.

  Two controls: `ot:Contract 0` accepted on A (t1 survives as `ot:Contract 0`) and accepted on C (t2 survives; C's t1
  is `ot:Contract 0`), each compared with the CLI. Before the fix: `This save would not record your decisions as made,
  on at:Contract 0/Email. …`.
- **Browser scene J-M7-1** (`src/test/browser-scenes.mjs`): the same steps through the page's controls:
  - **Open schema**, **Build prompt**, **Check reply** for each paste;
  - **Merge with…** on A's t1 block, `t2`, **Merge**;
  - the null-equivalents entry typed key by key and left with Tab;
  - **Accept**, and **Reject** disabled while Your name is empty.

  It checks the sections, the merge note, **Export review details**' acts and the downloaded SDD. On page `9d48efce`
  it fails with the judge's refusal: `This save would not record your decisions as made, on at:Contract 0/Email.
  Nothing was saved, and your decisions are kept. Go to at:Contract 0/Email`.

Counts on `c2ac50f` (superseded by §8's):

| Suite | Result |
|---|---|
| Witnesses (`node src/test/witnesses.mjs`) | 278/278 passed |
| Schemas (`node src/test/schemas.mjs`) | PASS |
| Site (`node src/test/site.mjs`) | 98/98 passed (97 earlier + J-M7-1; 97/98 before the fix) |
| Project mode (`node src/test/project-mode.mjs`) | 45/45 passed |
| Browser scenes (`node src/test/browser-scenes.mjs`), three runs | 66/66, 66/66, 66/66 passed (65 earlier + J-M7-1; 65/66 before the fix) |

`node tools/build-site.mjs` → `dist/index.html`, **2,460,325 bytes**, sha256
**`7f214f92a8a28b0ce5ae2626d801a58a3155f9a7b9369a29da3993256b91e130`** (the same before and after the browser runs).

## 8. Follow-up: the key the save writes, in the merge note and the Relation chooser (§6, open point 1)

*Added 2026-12-14 at the orchestrator's direction, under the same reading rules.* The orchestrator asked the builder to
fix §6's open point 1: when a thing that is no referent of the act survives a merge by R-S39 rule (4), the merge note
and the Relation chooser must name the key the save writes. CV-O2: "the survivor is SDD R-S39's, and the page says
which"; the chooser is offered on an attribute "whose `about` names a thing other than its owning type's referent";
R-S39: "A relation may be given only for an attribute accepted in this act whose final `about` names a thing other than
its owning type's referent".

**The case is reachable through the page.** The builder used the judge's `paste-6.txt` with t2's evidence cut to
`["at:Contract 0/Status"]`, which validates against the same prompt. t1's candidate key, `th:at:Contract 0/IP Address`,
then comes before t2's, `th:at:Contract 0/Status`. Then: **Merge with…** on t1, `t2`; **Accept** Email (about t2) and
IP Address (about t1); `ot:Contract 0` left undecided. The J-M7-1 fix already gives the right survivor, t1, and the save
writes one thing, `th:at:Contract 0/IP Address`, which both attributes are about. On `c2ac50f`'s page:

- the note read `t1 and t2 will be saved as ot:Contract 0.`, a key the save does not write;
- neither Email nor IP Address offered the Relation chooser. The page compared the reply's referent key,
  `ot:Contract 0`, with the owning type's key. The save, though, admits a relation on both, because their final
  `about` is not the owning type's referent (that type is not in the act).

**Tests first.** Both failed on `c2ac50f`:

- **Site test** *J-M7-1 follow-up* (`src/test/site.mjs`; 98/99 before). It checks:
  - the note `t1 and t2 will be saved as th:at:Contract 0/IP Address.` on t1's block;
  - the chooser on Email and IP Address;
  - a relation chosen on IP Address (the first candidate the chooser offers) and saved;
  - the save, byte for byte the CLI's one act, with that relation;
  - a control with `ot:Contract 0` accepted on A: the note names `ot:Contract 0`, there is no chooser, and the save
    equals the CLI's.
- **Browser scene** *J-M7-1 follow-up* (`src/test/browser-scenes.mjs`; 66/67 before). It runs the same steps through
  the page's controls and checks:
  - the note's quoted keys;
  - the two `select[aria-label="Relation"]`;
  - a relation chosen in the select;
  - the downloaded SDD's thing and mappings, the relation included.

**The fix** (`site/session.mjs`, `180243e`):

- `savedKey` keys a reply thing by its type's key only while `actReferentOf` says it is a referent of the act. That is
  the J-M7-1 rule of §4: still the reply's proposal for a thing that no accepted mapping writes, so W-PRO8-Δ16's note
  is unchanged.
- `predictedKeys` treats such a thing as a thing that is not a referent: `th:` + its first evidence key, with `#n`
  while taken.

The merge note's `{survivor}`, the Relation chooser's test (`savedKey` against the owning type's key) and the placing of
a refusal on a thing block (`thingTokenFor`) now all use the key the save writes. `survivorOf`, `actReferentOf`,
`notRecorded` and the Q-M7-1 section-display point are unchanged.

**What a person sees change.** An accepted attribute about a thing whose type is not accepted on that reply offers the
Relation chooser, and a relation can be chosen and saved, as R-S39 allows. If the type is then accepted on that reply,
the thing becomes its referent, and the chosen relation no longer fits. It is cleared with CV-O2's existing text, `The
relation for {key} was cleared: it no longer fits.` (the one change to `relations` that is not an act, V-O1). The builder
checked this in the bundled session, though not in a committed test: with `bfo:BFO_0000056` chosen and
`ot:Contract 0` then accepted on A, the item shows the relation as cleared, and the save writes IP Address about
`ot:Contract 0` with relation `null`. The chooser is also offered on the undecided attributes about the merged thing
(Ports/Protocols, Cost~Center, Größe, Purchase Date), since an Accept of one of them now would be about
`th:at:Contract 0/IP Address` too. The
builder reads CV-O2's "owning type's referent" here as the referent **in the act the save writes** (R-S39's own words
for when a relation may be given), as with the survivor in §5, reading 1.

**Counts on the final tree (`180243e`)** (they supersede §7's):

| Suite | Result |
|---|---|
| Witnesses (`node src/test/witnesses.mjs`) | 278/278 passed |
| Schemas (`node src/test/schemas.mjs`) | PASS |
| Site (`node src/test/site.mjs`) | 99/99 passed (98 + the follow-up; 98/99 on `c2ac50f`) |
| Project mode (`node src/test/project-mode.mjs`) | 45/45 passed |
| Browser scenes (`node src/test/browser-scenes.mjs`), three runs | 67/67, 67/67, 67/67 passed (66 + the follow-up; 66/67 on `c2ac50f`) |

`node tools/build-site.mjs` → `dist/index.html`, **2,461,089 bytes**, sha256 **`bc4dc306785f1fe3ced40d3bce60bfa7666bdf8b95d8465e8b613ea807f30145`** (the same before and after the
browser runs).

## 9. J-M7-2: Split… on a known thing's block in a later reply's section splits nothing

*Added 2026-12-14 at the orchestrator's direction, for the registrar.* The release workflow's V-O run on page
`bc4dc306` (seed `rc-vo-704f416…`, sessions 120 and 90) found it, and the judge reproduced it in
`m7/j-m7-2/README.md`. This work is on a new worktree branch, `p8-m7fix2`, from `prop-008` at `fa90049`.

The builder read, besides §1's files, `m7/j-m7-2/` (the README and its inputs), and in `spec/sdd-operator.md`
CV-O2 (*Split…*, *Things first*, *Each validated reply in its own section*, *Reject thing's scope*), CV-O3 and RV-O1,
and R-S39's *Split* in `spec/sdd-service.md`. It did not read `m7/judge/`, `m7/judge-g/` or `m7/judge-h/` (the replay
script there included), `m7/judge.md`, `m7/ci-704f416/`, or any harness file. It edited no file in `spec/`,
`harness/` or `fixtures/`.

**The finding.** The known thing `ot:Größe 0` has a block in reply 1's section, holding
`at:object-type-attribute~1gro-e-0~1ip-address-2-6`, and one in reply 2's, holding `at:Größe 0/Start` and
`at:Größe 0/Cost~0Center`. **Split…** on reply 2's block lists Start and Cost~Center. With Cost~Center checked,
**Split** is enabled. Pressing it split nothing, recorded no act, and the status read `Choose some but not all of the
attributes about this thing.`, which is not an RV-O1 text.

**The cause.** The dialog lists `splitCandidates` of the block it was opened on: the attributes shown in that block, in
its section. `splitThing` found the thing's block with `blockOf(token)`, which returns the first block of that token in
**any** section. For a known thing shown in two sections, that is reply 1's block, whose only candidate is
ip-address-2-6. So Cost~Center was "not among the candidates", and the session refused the act with its own text. A
reply thing has a block only in its reply's section, so the defect needed a known thing, or a survivor, shown in more
than one section. Session 90 fits too: a second **Split…** of `ot:Rack 1`, on its block in a later section, was judged
against its block in the earlier one. The builder did not reproduce session 90; it had no inputs for it.

**What the text requires (readings).**

1. **What the dialog lists.** CV-O2: "**Split…** (per thing about which at least two attributes are): a dialog titled
   `Split {id}` lists those attributes as checkboxes; **Split** is enabled only when some but not all are checked (SDD
   R-S39); the moved attributes are shown under a new block `Split from {id}`". **Split…** is a control of a block.
   *Things first* says a block shows "the type whose referent it is and the attributes about it", and *Each validated
   reply in its own section* puts each item in "the block of the thing it is about in that reply". So the builder reads
   "those attributes" as the attributes the block shows, in its section. Here that is Start and Cost~Center, as the
   page lists them. This is the page's behaviour, unchanged.
   - *Reject thing's scope* defines "the attributes currently about T" across the review, for **Reject thing** only.
     The text does not carry that definition over to **Split…**.
   - Listing the thing's attributes from every section, and the carried ones, in one dialog would be a new design that
     the text does not give. So it was not made.
2. **Whether the split may be made.** CV-O2 enables **Split** for "some but not all" of the attributes the dialog
   lists. That is all the page may require when the split is made. Whether the split can be **saved** is R-S39's:
   "`attributes` MUST be a proper, non-empty subset of the attributes about the thing in the SDD being written (else
   E-ACC-THING-ACT)". That is judged at the save, as CV-O3 says ("before saving the page applies every C-S6 refusal
   (E-ACC-THING-ACT, …) and shows the first as an RV-O4 row"; for a split, "`Nothing was saved. {message}
   ({code}; its row is on the split.)`"). So a split the dialog enables is made and recorded ("Each Confirm assessed,
   Merge, Split and Relation act is recorded in the session"). Its new block `Split from ot:Größe 0` holds
   Cost~Center in the section where it was made.
3. **The other section.** The split's block is also shown, empty, in reply 1's section. Since J-M4-2, "a split is shown
   with the thing it was split from, even when no item about it is shown here". That is unchanged. Where a block of a
   thing shown in several sections belongs is open (Q-M7-1 asks it for merges); nothing about it was changed.

**What the save then writes (R-S39, checked against the CLI).** Cost~Center's carried mapping is about `ot:Größe 0`
in the previous SDD. With Cost~Center undecided, the split moves only a carried attribute: R-S39 says "a moved carried
attribute is not re-pointed and moves to `open`", and "a split that moves only carried attributes leaves its new thing
named by no mapping: the thing is not written". The save succeeds, with Cost~Center open, and equals `sdd accept` on the
one act. After **Accept** of Start and Cost~Center on reply 2, the save writes the new thing, with `splitFrom`
`ot:Größe 0`, and Cost~Center about it. That too equals the CLI's act.

**The fix** (`7880539`):

- `site/session.mjs`: `splitThing(token, attributes, at, section)` and `blockOf(token, section)` judge the act against
  the thing's block **in the section of reply `section`**. These are exactly the attributes its dialog listed.
- `site/app.mjs`: the Split dialog passes the block's section (`b.reportId`), as the Merge dialog has done since
  J-M6-6.
- The project's work file records the act with its arguments, so a replay passes the section too.
- J-M7-1, its follow-up, `notRecorded`, the Q-M7-1 behaviour and the export's act format are unchanged.

**Whether the session's text can still be reached.** From the page, it cannot:

- The dialog enables **Split** only when 0 < checked < n of its block's list. The session now judges against the same
  block's list.
- The dialog is modal, so no act can change the block while it is open.
- **Split…** is offered on no split block and no passive block.

The text stays only as a guard for a call without a section: an act in a work file written by an earlier page
(`bc4dc306` or before). Such an act is replayed as it was made: the first block, as then. So a split that page refused
is refused again on replay, and the draft is unchanged. No new message was added.

**Tests.** Both failed on `fa90049` and pass now:

- **Site test** *J-M7-2* (`src/test/site.mjs`; 99/100 before, with the session's text). It runs the README's steps 1
  to 10 on the bundled session and checks:
  - the blocks of `ot:Größe 0` in both sections before and after the split (their items, their split lists and
    whether **Split…** is offered);
  - the one split act, with Dana Reviewer and its time;
  - the save, byte for byte the CLI's one act, with Cost~Center open;
  - after **Accept** of Start and Cost~Center, the save again equal to the CLI's, with Cost~Center about the new thing.
- **Browser scene** *J-M7-2* (`src/test/browser-scenes.mjs`; 67/68 before). It runs the README's ten steps through
  the page's controls and checks:
  - the dialog's two boxes, Split enabled, the dialog closed and no status text (on `bc4dc306`: `Choose some but not
    all of the attributes about this thing.`, as the judge saw);
  - the `Split from ot:Größe 0` block in reply 2's section, holding Cost~Center;
  - reply 1's block unchanged;
  - **Export review details**' split act;
  - Save SDD.

**Counts on `7880539`:**

| Suite | Result |
|---|---|
| Witnesses (`node src/test/witnesses.mjs`) | 278/278 passed |
| Schemas (`node src/test/schemas.mjs`) | PASS |
| Site (`node src/test/site.mjs`) | 100/100 passed (99 + J-M7-2; 99/100 on `fa90049`) |
| Project mode (`node src/test/project-mode.mjs`) | 45/45 passed |
| Browser scenes (`node src/test/browser-scenes.mjs`), three runs | 68/68, 68/68, 68/68 passed (67 + J-M7-2; 67/68 on `fa90049`) |

`node tools/build-site.mjs` → `dist/index.html`, **2,462,434 bytes**, sha256 **`b7a1c04f49af71d6666e871aa64479d520114d16ec2c702ba7f13627f9cc82eb`** (the same before and after the
browser runs).
