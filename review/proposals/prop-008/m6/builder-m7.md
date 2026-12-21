# prop-008 M7: the builder's record of the registrar's rulings of 2026-12-14

Written by Claude (an agent), the SDD builder, at the direction of the orchestrator (Claude, an agent), who acts for
Aaron Damiano (registrar and product owner), on 2026-12-14, in the worktree branch `p8-m7build` (from `prop-008` at
`f6ef047`; `prop-008` at `68d836f` merged in at `93457bb`, at the orchestrator's request, for the generator's eight
issued files of `c604b46`). It builds `registrar-rulings-2026-12-14.md` as the specs state it since `b4c92d5` and
`f6ef047`.

The builder read `spec/sdd-service.md`, `spec/sdd-operator.md`, `harness/UI-CONTRACT.md`, `site/`, `src/`, the build
scripts, `fixtures/witnesses/` and, in this folder, `registrar-rulings-2026-12-14.md`, `spec.md`, `generator.md`,
`builder.md` and `builder-fix.md`. It did not read any other part of `harness/`, `tools/run-witnesses.mjs`,
`tools/lib/`, `tools/oracle/`, `aids/` (this folder's included, which the merge brought in), `judge-m4/`, `judge-m5/`,
`m6/judge/` or `m6/judge.md`. It edited no file in `spec/`, `harness/` or `fixtures/`. Nothing was pushed; the only
merge is `93457bb`, which the orchestrator asked for.

## 1. Commits

| Commit | What |
|---|---|
| `3abf32e` | Service: Q-D1 option C (a rejected type takes its referent with it: E-ACC-ABOUT); R-S39's key order (first cut) |
| `1b6b8c3` | Service: a malformed `nullEquivalents` is E-USAGE before the binding and coverage, first faulty member in key order |
| `240e13a` | Witnesses W-CS6-Δ98 to Δ104 and the builder's own cases for the rulings |
| `f9ec6cd` | Service: in a merge pair, a reference that names no thing keys the act before F3 (the ruling's words; W-PRO8-Δ14) |
| `846e881` | Page: Q-D2 (the current prompt), Q-D3 (a name before a decision), J-M6-6 (the authoritative block), the null-equivalents commits; site tests |
| `93457bb` | Merge of `prop-008` at `68d836f` (the issued fixtures) |
| `31ac4d8` | Page: a project's work file does not record an act refused for want of a name; project-mode tests W-PRJ-Δ16 and that guard |
| `a79d1e8` | Browser scenes W-PRO1-Δ28, Δ30 (a)–(c), Δ31, W-PRO8-Δ16, Δ17; W-PRO8-Δ3 and Δ15 type a name before Split… |
| *(this record's commit)* | This record |

## 2. The rulings, as built

### Q-D1, option C: a rejected type takes its referent with it (service and page)

**The text.** Ruling 1; SDD R-S35, R-S39 (F3: a reference to a rejected type's referent), W-CS6-Δ98 (reply referent),
Δ99 (information-content referent, confirmed), Δ100 (known referent); SDD-operator W-PRO1-Δ31.

**The change.** `src/core/things.mjs`: a referent of a rejected type (the reply thing it names, or the known thing keyed
by the type's key) is never written. Step 2 (which things are kept) skips an `about` that names such a referent; step 4
writes the accepted attribute's `about` as the rejected type's key, so C-S6 refuses with E-ACC-ABOUT on that
attribute, confirmed or not. The page needs no change of its own: it saves through the same core, shows the refusal
row on the attribute with the existing `refusal-hint`, and **Reject thing** remains the one-act recovery.

**Tests.** Witnesses W-CS6-Δ98, Δ99 (failed before, pass after), Δ100 (held before: a known referent was already not
written); site W-PRO1-Δ31 and the browser scene W-PRO1-Δ31 (both failed before).

### The covering-report tie, option A (service)

**The text.** Ruling 5; SDD R-S15, R-S18, R-S43; W-CS6-Δ101.

**The finding.** The generator's record says its predecessor's model gave the tie to the last report. The CLI gives it
to the first supplied: `src/core/accept.mjs` replaces a covering report only on a strictly higher round
(`if (!prior || r.round > prior.report.round)`), so the first of one round stays. W-CS6-Δ101 passes byte for byte
against the issued `full/sdd-person-tie-a.jsonld` (A first) and `full/sdd-person-tie-b.jsonld` (B first). The code was
not changed; its comments now say "the first supplied". W-CS6-Δ101 held before: the code already did what the ruling
states. The per-entry `report` override is the existing behaviour (R-S43) and was not changed.

### Malformed null-equivalents: E-USAGE before coverage (service)

**The text.** The ruling's second smaller point; SDD R-S15, R-S18 (refusal order), R-S43; W-CS6-Δ102.

**The change.** `src/core/accept.mjs`: `readDecisions` checks `relations` before `nullEquivalents` (R-S43's order
among malformed members), and the shape check is "an object". A new `nullEquivalentsFault(dec, kindOf)` runs right
after the skeleton is read, before the source format, binding and coverage: for each key in key order, a key that is
not an attribute decided `accept` in these decisions, or a value that is not an array of strings, is E-USAGE with the
message W-CS6-Δ102 gives. The old check after UNCOVERED is gone.

**Tests.** W-CS6-Δ102 failed before and passes after. So do the builder's cases "R-S15 (2026-12-14): nullEquivalents'
member faults": a key that is not in the skeleton, a type's key with a non-array value (the name check comes first), a
non-array value after a good member (key order), and `null`.

### The merge pair's key (service)

**The text.** The ruling's third smaller point ("the specific unresolved-reference clause determines the error key;
the pair's earlier-key rule applies when both references resolve"); SDD R-S39; W-CS6-Δ103; SDD-operator W-PRO8-Δ14.

**The change.** `src/core/things.mjs`: when a merge pair fails, the faults of the references that resolve to no thing
key the act first; only when both resolve (a reference to a rejected type's referent, F3) does the earlier key of the
pair decide. See §4, reading 1.

**Tests.** W-CS6-Δ103 held before. The builder's case "R-S39 (2026-12-14): an unresolved reference keys a pair before
F3, either order" failed on `f6ef047` and passes now. `f9ec6cd` set the final precedence after `3abf32e`'s F3-first cut
broke the issued W-PRO8-Δ14, which passes now.

### Δ104: a known thing merged into a reply's referent (service)

**The text.** J-M6-6's CLI act (SDD R-S38, R-S39, R-S43; W-CS6-Δ104).

**Tests.** W-CS6-Δ104 compares the prompt and replies it builds from the spec text with the issued
`minimal/prompt-org-cc-ice.txt`, `proposal-org-new-cc-ice-a/-b.txt` and `check-report-org-new-cc-ice-a/-b.jsonld`, and
the SDD with `minimal/sdd-org-merged-known.jsonld`. It held before: no service change was needed.

### Q-D2, option A: a paste is checked against the current prompt (page)

**The text.** Ruling 2; SDD-operator W-PRO1-Δ27.

**The change.** `site/session.mjs` `targetPrompt()`: a paste is checked against the current prompt set only (the
latest build's batches and their repair prompts, newest first). It picks the paste's own batch label among them, else
the current batch 1, else the latest. A replaced prompt is never used. Earlier checked replies and their acts are kept;
a byte-identical CheckReport is the same reply (unchanged).

**Tests.** Site W-PRO1-Δ27 held before. The builder's Q-D2 case failed before and passes after: the schema
`synthetic-it-assets.json` at 10 lines per batch, rebuilt at the default; a paste carrying the old batch label is
checked against the current batch 1.

### Q-D3, option A: a name before a decision (page)

**The text.** Ruling 3; SDD-operator CV-O2, CV-O3, RV-O1; W-PRO1-Δ28, Δ29; W-PRJ-Δ16; `harness/UI-CONTRACT.md`'s new
section (`name-required`).

**The change.**
- `site/session.mjs`: `decide`, `acceptAll`, `confirmThing`, `mergeThings`, `splitThing` and `rejectThing` answer
  `Type your name first.` (now `NAME_FIRST_TEXT`) and make no act while Your name is empty. `reconsider`,
  `keepCarried`, `clearDecision` and the clear acts stay allowed unnamed.
- The page disables Accept, Reject, Accept all, Confirm assessed, Merge with…, Split… and Reject thing, each
  `aria-describedby` the `name-required` text. The text sits at the top of the decide step (`#bulk`) and directly
  after each reply heading.
- A missing attribution is never filled in. `buildSdd` finds the first unnamed act (accept decisions, then merges,
  splits, confirmations) and refuses with `Nothing was saved. A {act} act was made with no name ({target}), and an SDD
  records who made each decision. Clear it and make it again with your name.` The link goes to its place. The SDD's
  top-level `by` is the latest named act's name, never the saver's.
- `site/project-mode.mjs`: a work file's acts are replayed with `state.replaying` set, so that an earlier page's
  unnamed act is replayed as it was made (and then refused at the save). Since that flag would also replay an act this
  page refused, the work file no longer records an act the session refused for want of a name (found while writing
  W-PRJ-Δ16's test).

**Tests.** Site W-PRO1-Δ28 and Δ29 (W-PRJ-Δ16's session included) failed before. The browser scenes W-PRO1-Δ28 (the
text, the disabled controls and their description, unnamed Clear decision; Split… on t11 in W-PRO8-Δ15) failed
before. The project-mode tests W-PRJ-Δ16 and "an act the session refuses for want of a name is not written to the
work file" failed before. W-PRO8-Δ3 and Δ15 now type a name before Split….

### Null-equivalents: one act per committed change; a save commits a pending edit (page)

**The text.** The ruling's first smaller point; SDD-operator CV-O2, CV-O3, V-O1; W-PRO1-Δ30.

**The change.**
- `setNullEquivalents` makes no act when the text equals the last committed text.
- Typing records nothing: the entry is committed on `change` (leaving the field), as before.
- Save SDD (and Save SDD to project) first commits every entry typed and not yet committed, as one act each, then saves.
- A project's draft holds committed acts only.

**Tests.** Site W-PRO1-Δ30 (session) failed before. The browser scene W-PRO1-Δ30 (a)(b) failed before ((b), the save's
commit). The browser scene (c), in a project, holds the work file to no act while the field is being typed in and to
one after Tab. It is expected to have held before: the commit on `change` predates M7 (J-M6-2's fix). It was not run
on the old page, which stops the scene driver at W-PRO8-Δ16 first.

### J-M6-6, option C: the authoritative block (page)

**The text.** Ruling 4; SDD-operator W-PRO8-Δ16, Δ17; UI-CONTRACT's `go-to-merge`, `merged-into-note`,
`merged-from-note`, `data-merged-into`.

**The change.** `site/session.mjs` `review()`:
- Each merge has one authoritative block: the survivor's block in the section where the merge was made, if that
  section shows it, else the latest section showing it.
- The merge note, its undo and the confirmation sit there only.
- A later reply naming a known thing merged into a reply's thing shows it by its key, with `data-merged-into` the
  survivor's id, the note `{key} is merged into {id} of Reply {h} and will be saved with it.` and **Go to the merge**.
  It has no acts, no confirmation and no ICE note.
- A later reply naming the survivor of a merge made elsewhere shows `{id} of Reply {h} is merged into {key}; the merge
  is on its block in Reply {h}.` with the link.
- Attributes are placed in the block they are shown in, and keep the survivor's relation semantics. No reply shows
  t1 twice.
- `mergeThings` records the section it was made in (its new 4th argument; an earlier page's act infers it).

**Tests.** Site W-PRO8-Δ16 (with the issued files, compared with the CLI's one act and
`minimal/sdd-org-merged-known.jsonld`) and Δ17 failed before. The browser scenes W-PRO8-Δ16 and Δ17 failed before (on
the old page Δ16 stops the driver at **Go to the merge**, which the old page lacks).

### Keep notRecorded

No change: `notRecorded` stays a check against a defect (CV-O3).

## 3. Test counts (final tree)

All runs are against the tree of `a79d1e8` (this record changes no code), with `dist/index.html` built from it:
2458039 bytes, sha256 `9d48efce1ca38b6f487c373fffc1ab64764d3c64aebc0850f1dce9b7b92b0e40`.

| Suite | Result |
|---|---|
| Witnesses (`node src/test/witnesses.mjs`) | 278/278 passed, none pending (the issued files are all present) |
| Site (`node src/test/site.mjs`) | 97/97 passed |
| Project mode (`node src/test/project-mode.mjs`) | 45/45 passed |
| Browser scenes (`node src/test/browser-scenes.mjs`), three runs | 65/65, 65/65, 65/65 passed |

Before the changes, as checked by putting `f6ef047`'s `site/` and `src/core/` files back, rebuilding and running:
- The browser scenes gave 55/60: every new scene failed, and the driver stopped at W-PRO8-Δ16.
- The project-mode suite gave 43/45: both new tests failed.
- The site and witness figures are in §2, per ruling.

## 4. Readings and open points

1. **R-S39's key order for a merge pair (open, for the spec author).** R-S39's text gives F3 (a reference to a
   rejected type's referent) a place in the order of the pair's checks. The ruling's words are that "the specific
   unresolved-reference clause determines the error key; the pair's earlier-key rule applies when both references
   resolve", and the issued W-PRO8-Δ14 expects a pair holding a reference to no thing keyed by that reference. Where a
   pair holds one reference to no thing and one F3 reference, R-S39's order and the ruling give different keys. The
   build follows the ruling and W-PRO8-Δ14 (`f9ec6cd`). `3abf32e`'s first cut followed R-S39's F3-first order and
   broke W-PRO8-Δ14.
2. **The decisions' `by` (delegated point 2).** The SDD's top-level `by` is the name of the latest named act (decisions,
   merges, splits, confirmations), else `-`. It is never the saver's name (ruling 3: "Never replace an earlier act's
   missing attribution with the saver's name").
3. **Unnamed edits (delegated point 3).** Relation and Null-equivalents edits stay allowed with Your name empty. Ruling
   3's list does not name them, and CV-O2 records them with the name at the act, which may be empty.
4. **A confirmation moved to a survivor that is not information content (delegated point 4).** It stays on the
   authoritative block and has no effect on the SDD (R-S38).
5. **The null-equivalents value check (delegated point 5).** Before: the check ran after UNCOVERED, over the entries in
   their order, and only for an array of strings. Now: it runs before the source format, binding and coverage, in key
   order, and the name check (an attribute decided `accept`) comes before the value check for each key, as W-CS6-Δ102
   gives.
6. **The unnamed-act order.** The save names the first unnamed act in the order accept decisions, merges, splits,
   confirmations. That is SDD's own order of the members (R-S43), since the spec gives no other.
7. **The current prompt's fallback.** A paste whose batch label names no current batch is checked against the current
   batch 1, and with no batch label against the latest. Q-D2 says the current set; the batch within it is the
   builder's reading.
8. **The replay flag.** `state.replaying` allows a work file's unnamed act only while the file is replayed. A person's
   act needs a name again at once.
9. **The merge's section.** `mergeThings(a, b, at, section)` takes the section as a 4th argument after `at`. An
   earlier page's work file has none, and the reply of `a` (else of `b`) is taken.
10. **A passive block** (merged-into, or merged-from with no note of its own) omits the ICE note with the
    confirmation: J-M6-6 says the appearance must not inherit another reply's confirmation.
11. **notRecorded** is kept, unchanged.
12. **Held before.** W-CS6-Δ100, Δ101, Δ103, Δ104 and W-PRO1-Δ27 passed before the changes (the code already did
    what they state). So is W-PRO1-Δ30 (c) expected to, as said above.
13. **The v3 candidate.** Ruling "Provide a separately named v3 HTML candidate and its SHA-256" is the orchestrator's
    to issue. The builder reports `dist/index.html` as built from the final commit (§3).
