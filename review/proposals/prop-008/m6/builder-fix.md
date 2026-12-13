# prop-008 M6: the builder's fixes for the judge's findings on 16090c6

Written by Claude (an agent), the SDD builder, at the direction of the orchestrator (Claude, an agent), who acts for
Aaron Damiano (registrar and product owner), on 2026-12-13, in the worktree branch `p8-m6fix` (from `prop-008` at
`a657d9a`). It answers the judge's five findings J-M6-1 to J-M6-5 on the build of `16090c6` (page sha256
`8551a9e7…105a`).

The builder read `spec/sdd-service.md`, `spec/sdd-operator.md`, `harness/UI-CONTRACT.md`, `site/`, `src/`, the build
scripts, `fixtures/witnesses/` and, in this folder, `registrar-review-eb3de95.md`, `spec.md`, `builder.md` and
`generator.md`. It did not read any other part of `harness/`, `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/`,
`aids/`, `judge-m4/`, `judge-m5/`, `m6/judge/` or `m6/judge.md`. It edited no file in `spec/`, `harness/` or
`fixtures/`. Nothing was pushed or merged.

## 1. Commits

| Commit | What |
|---|---|
| `c490a0f` | Service: J-M6-3 (refusals in key order) and J-M6-5 (a `{key}` confirmation must name a thing of the act); witnesses J-M6-3, J-M6-5 |
| `1b5146b` | Page: J-M6-1 and J-M6-2 (each null-equivalents edit an act, with its name and time), J-M6-4 (a reply checked again changes nothing); site, project-mode and browser tests |
| *(this record's commit)* | This record |

## 2. The fixes

### J-M6-1: the null-equivalents act's name and time (page)

**The text.** SDD-operator V-O1, *Acts as performed*: the acts exported, "in the review details
(`sdd-relay-material/3`'s `acts`) and, in a project, in the work file (`sdd-work/4`)", are compared with the actions
performed: "one act per act-performing action, in order, each with its kind, its target …, its arguments …, the name in
**Your name** and the time of the click". V-O1 also says `nullEquivalents` "change only on CV-O2 acts", and CV-O2 lists
the per-attribute null-equivalents entry among its controls. CV-O3: `acts`, "every act in order with its arguments,
name and time". UI-CONTRACT, *Acts exported*: "one entry per act in order, each with its kind, its target, its
arguments, its name and its time".

**The fix.** `site/session.mjs` `setNullEquivalents(key, text, at)` records `{act, key, text, by, at}`, `by` the name
in Your name at the act. `site/app.mjs` passes the time of the input event (`actTime(new Date())`), so the work file's
act is `['setNullEquivalents', key, text, at]`. The work file records no `by` for any act. The name of each act comes
from the `setName` acts before it on replay, as for Accept and Reconsider.

**An empty Your name.** CV-O2 says that Reconsider, Keep as carried and Clear decision record "the name in **Your
name** at the act (which may be empty)". It says nothing about refusing a null-equivalents edit without a name, and the
page never refused one. So the edit is still taken with an empty name, and the act records `by` `""`. This is a
reading (§3, reading 1). It does not touch Q-D3, which is about merges and splits: a null-equivalents edit puts no
attribution into the SDD.

### J-M6-2: two edits in a row are two acts (page)

**The text.** V-O1: "one act per act-performing action, in order … A missing … act fails the property." The spec text
nowhere says that edits merge. CV-O2 says only "per-attribute null-equivalents entry (comma-separated; each value
trimmed; empty values dropped; sorted on save)". G2 draws "edit null-equivalents" as one action.

**The fix.** The session no longer drops the previous act when the next edit is on the same item. Project mode's
`act()` no longer drops the previous work-file act. Each `input` event of the field is one act. That means one per
keystroke when typing, and one per `fill` from a harness. The SDD still takes the last text (`nullEquivalents` holds the
text, and the save parses it). The work file still records a run of **Your name** keystrokes as the last one. That run
is not exported as an act, and no act's name changes by it (§3, reading 2).

### J-M6-3: refusals name the first key in key order (service)

**The text.** SDD R-S18: "C-S6's refusals, checked in this order: R-S18's, then E-ACC-THING-ACT (R-S39), E-ACC-RELATION
(R-S42), E-ACC-ABOUT and E-ACC-RANGE (R-S35), E-ACC-UNCONFIRMED (R-S38); within a code, the first failing key in key
order is named." R-S43: "an entry whose `report` does not cover its key is E-ACC-UNCOVERED, in that code's place in
this order".

**The fix.** `src/core/accept.mjs` judges E-ACC-UNCOVERED over the decisions sorted by key, not in the act's array
order. This covers both forms: no supplied report covers the key, or the entry's own `report` does not.

**Every other refusal path in C-S6, checked:**

- R-S18's per-key E-ACC-MISMATCH (`--known`): already in key order.
- E-ACC-THING-ACT: already sorted. A null key comes first (the earlier builder's reading, unchanged), then keys in key
  order.
- E-ACC-RELATION, E-ACC-ABOUT, E-ACC-RANGE (`relationRangeFailure` sorts the relations by key) and E-ACC-UNCONFIRMED (the
  things are written in key order): already in key order.
- E-ACC-UNVALIDATED and the per-report E-ACC-MISMATCH name no key. They go in argument order.
- **Changed as well:** `core/things.mjs`'s E-ACC-MISMATCH for a known thing that the previous SDD does not hold (`The
  known thing {key} is not a thing of the previous SDD.`). It was thrown at the first type, then the first attribute, in
  skeleton order. It is now collected over steps 1 and 2 and thrown on the first such key in key order. This refusal is
  defensive: with the binding in force, a validated reply cannot name a known thing that the previous SDD lacks. Only
  a hand-made report could reach it.
- **Not changed:** the E-USAGE detail `nullEquivalents names {k}, which is not an attribute decided "accept" …` names
  the first such key in the object's member order. It is a detail, not a refusal that names a key, and no rule orders
  it. It also runs after E-ACC-UNCOVERED, while R-S18 puts malformed decisions first. Whether this check counts as a
  malformed decision is open (§4, point 2).

### J-M6-4: checking an earlier reply again (page)

**The text.** CV-O2 (2026-12-13):

- "The validated replies of the session are shown in the order they were checked, each in a section"
- "Each item is shown exactly once, with one reply: an item accepted in this session with the reply it was accepted
  on; any other item a validated reply covers with the latest validated reply that covers it, the reply an act on it
  takes"
- "Pasting and checking the same reply again is not an act and changes nothing: no second section, and every decision
  and act made on it … is kept"
- "An earlier reply's section is shown while an item is shown with it or an act of the session names one of its
  things"

The clarification of 2026-12-12 says that an undecided item "shows the latest validated reply that covers it, and an act
on it takes that reply".

**Reading.** "Changes nothing" covers which section each item is shown in and which reply an Accept takes. So the
"latest validated reply" is the latest by when each reply was first checked, the order of the sections. A second check
of the same reply does not make it the latest. The other rules are unchanged:

- an item accepted in this session stays with the reply it was accepted on;
- a **different** reply checked later is the latest for the items it covers.

**The fix.** `site/session.mjs` `latestValidatedFor` and `latestValidated` consider only the first check of each reply
(`sameReply(i) === i`).

- The sections, the items in them and the kept-for-acts sections are exactly as before the second check.
- No act is recorded for it.
- An Accept on an undecided item takes the same reply as before.

### J-M6-5: a confirmation `{"key": K}` of a thing the act does not carry (service)

**The text.**

- SDD R-S39: "A **thing reference** is `{"key": K}` for a thing of the previous SDD that this act writes before its
  merges and splits (carried, or named again in this act), or `{"report": H, "id": "tN"}` for a thing of the reply
  checked by the supplied CheckReport whose sha256 is H." Also: "A thing reference that names no such thing is
  E-ACC-THING-ACT", and E-ACC-THING-ACT names "for a reference that names no thing, the reference's `key`".
- R-S38: "Any other confirmation naming a thing that is not written … has no effect; one naming no thing of the act is
  E-ACC-THING-ACT (R-S39)."
- R-S40: a thing "neither carried nor retired is **reopened**: it is not written", and "a thing reopened and decided
  again from the same first evidence key gets its key back" (R-S39, *Keys*).

**The fix.** `src/core/things.mjs` judged a confirmation's `{key}` against every key in the previous SDD's `things`. It
now judges it against the things of the previous SDD that the act writes before its merges and splits: carried, or
named again (`prevWritten`, the set the merges and splits already used). Three cases:

- A K of a reopened thing, or of a referent whose type this act decides again on a new reply thing, now names no thing
  of the act: **E-ACC-THING-ACT** with `key` K, nothing written. This holds even when a new reply thing has taken K back.
- A carried thing that is then dropped, or merged into another, is still named. It has no effect, or names the
  survivor, as before.
- F3's case comes first, unchanged: a `{key}` naming a rejected type's referent has no effect. So Q-D1, which concerns
  the `{report, id}` form, is untouched.

**What the builder saw at `a657d9a`.** It used a reply on `skeleton-v2` with a new thing `t2` (information content)
about Cost Center, with `--previous` `sdd-things.jsonld`. The confirmation `{key: th:at:Organization/Cost Center}` was
not refused. It had no effect on the new thing, which then failed **E-ACC-UNCONFIRMED**. With a thing not classed as
information content, the SDD would have been written without a refusal. The builder did not reproduce the judge's
"applied to the new reply thing" literally. In either case the reference was admitted, and it is now refused as R-S39
says.

## 3. Readings

1. **The null-equivalents act with Your name empty** is recorded, with `by` `""`. The spec says the name of
   Reconsider, Keep as carried and Clear decision "may be empty". It is silent on the null-equivalents entry and does
   not refuse it. Refusing it would add behaviour the text does not give.
2. ~~**One act per edit is one act per `input` event.**~~ *Superseded by §6:* W-PRO1-Δ24, Δ25 and W-PRJ-Δ15 now
   settle the unit as one act per committed entry.
3. **A run of Your name keystrokes** is still recorded in the work file as its last one. That run is not one of
   V-O1's exported acts. Every act's `by` on replay is the same either way, and the judge did not report it.
4. **"Latest validated reply" is by first check** (J-M6-4, above), because a second check "changes nothing".
5. **`{key}` in a confirmation follows R-S39's general definition** of a thing reference: carried or named again. The
   2026-12-13 narrowing for `{report, id}` is stated for "a merge or split" only, so a confirmation's `{report, id}` still
   names any thing of a supplied reply, as before.

## 4. Open points

1. Q-D1, Q-D2 and Q-D3 are unchanged, and no fix forced a choice on any of them. J-M6-5 changes only the `{key}` form,
   after F3's check. J-M6-4 does not touch which prompt a paste is checked against. The null-equivalents edit is not a
   merge or split.
2. **The nullEquivalents E-USAGE** (§2, J-M6-3) is raised after E-ACC-UNCOVERED, though R-S18 puts malformed decisions
   first, and its detail names the first key in member order. Is it a malformed decision (R-S18's first group), and
   should its detail name the first such key in key order? Left as it is for the registrar.
3. The R-S18 tie between covering reports is not touched, as directed.
4. The earlier builder's question on `notRecorded` (`builder.md` §6) is still open.

## 5. Tests and the page

Each new test fails on `a657d9a` and passes now. The page tests were checked with `site/` reverted and the page
rebuilt; the service tests with `src/core/` reverted.

- `node src/test/witnesses.mjs`: **269/269**. These are the 267 earlier ones plus J-M6-3 and J-M6-5. Before the
  service fix: 267/269.
- `node src/test/site.mjs`: **89/89**. These are the 87 earlier ones plus J-M6-1/J-M6-2 and J-M6-4. Before the page
  fix: 87/89.
- `node src/test/project-mode.mjs`: **43/43**. These are the 42 earlier ones plus J-M6-1/J-M6-2 (the work file, the
  export, the resumed session). Before: 42/43.
- `node src/test/browser-scenes.mjs`: **57/57**, three runs in a row: 57/57, 57/57, 57/57 (the same page hash before and after the runs). These are the 55 earlier ones plus the
  scenes J-M6-1/J-M6-2 (three edits through the field; Export review details; Save SDD) and J-M6-4 (A, B, A again;
  the sections; Accept takes B). Before the page fix: 55/57.
- `node tools/build-site.mjs` → `dist/index.html`, **2,440,000 bytes**, sha256 **`0c4eac8f768153e0ed42b27adede3296f5b04735a39456ebd2eec01e4e268b50`**.

## 6. Follow-up: one act per committed entry (W-PRO1-Δ24, Δ25, Δ26, W-PRJ-Δ15)

*Added 2026-12-13 at the orchestrator's direction.* The spec author's delegate added scenes on `p8-m6spec2` (commit
`3fb1c34`). The builder read them read-only in that worktree, in `spec/sdd-operator.md` only.

**The scenes.**

- W-PRO1-Δ24: in the field "enter ` N/A , -, ` and leave the field (Tab)". The export then holds "exactly one
  null-equivalents act", with "a time within the window from the entry's first keystroke to leaving the field".
- W-PRO1-Δ25: a second entry `TBD, N/A`, also left with Tab, gives "exactly two null-equivalents acts", each "within
  its own entry's window". The SDD holds `["N/A", "TBD"]`.
- W-PRJ-Δ15: the same two acts in the work file (`sdd-work/4`) and in the saved SDD's review details.

So the unit is one act per committed entry, not one per keystroke. §3's reading 2 is superseded.

**The change.**

- `site/app.mjs`: the Null-equivalents field records its act on the field's `change` event, which fires when the
  person leaves the field (Tab or a click elsewhere) or presses Enter. Typing records nothing and changes no session
  state.
- The act's `at` is the time of that commit, and its `by` is Your name then.
- Each committed entry is its own act; entries are never folded together. A click on Save SDD, Accept or Export review
  details first leaves the field, so a committed entry is recorded before that click's act.
- Text typed and not yet committed is kept by the view only (`neTyped`), so a re-render does not lose it. It is not
  session state and records no act.
- `site/session.mjs` and `site/project-mode.mjs` are unchanged in behaviour (comments only).

**J-M6-4 against W-PRO1-Δ26.** The scene's expected outcome matches the builder's reading, that "latest" means latest
by first check, which is section order. After A, Accept Cost Center, B, Accept Name and A checked again:

- there are still two sections, A's then B's;
- Cost Center is in A's section; Name and `ot:Organization` are in B's;
- no section shows the kept-for-acts text, and the second check records no act;
- Accept `ot:Organization` takes B's report;
- the SDD gives Organization and Name B's provenance and Cost Center A's, and equals the session without the second
  check except `at`.

The scene's own text gives the same reason: "the replies keep the order in which they were first checked". No change
was needed.

**Tests.**

- Browser scene J-M6-1/J-M6-2 now drives the field as a person does: it focuses the field, selects its text, types
  the entry key by key (one input event each) and leaves with Tab. It makes Δ24's and Δ25's entries on Cost Center,
  then one on Name after Your name becomes Dana. It checks:
  - exactly three acts, one per entry, in order;
  - each act's key, entry and name, and a time within its entry's window;
  - the Accepts keep "Aaron Damiano" and come earlier;
  - the SDD's `["N/A", "TBD"]`.

  This scene fails on `1b5146b`'s page, which recorded one act per keystroke: 56/57.
- New browser scene W-PRO1-Δ26, run as the spec states it, against a control session without the second check.
- The site and project-mode J-M6-1/J-M6-2 tests now use Δ24's and Δ25's entries. They call the session and the work
  session directly with two committed entries and check two acts.

The W-PRO1-Δ26 scene, the J-M6-4 scene and the J-M6-1/J-M6-2 scene each fail on `a657d9a`'s `site/session.mjs`
(55/58).

**Counts after the follow-up** (they supersede §5's):

- witnesses: **269/269**;
- site: **89/89**;
- project-mode: **43/43**;
- browser scenes: **58/58**, three runs in a row: 58/58, 58/58, 58/58. That is §5's 57 plus W-PRO1-Δ26.
- `node tools/build-site.mjs` → `dist/index.html`, **2,440,904 bytes**, sha256
  **`96c1b02e183cb8ccf07fa8c1d4ff40a118c67e15e1e3bf11459f8cf210c270b9`** (the same before and after the runs).
