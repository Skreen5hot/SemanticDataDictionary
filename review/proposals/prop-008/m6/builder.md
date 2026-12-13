# prop-008 M6: the builder's response

Written by Claude (an agent), the SDD builder, at the direction of Aaron Damiano (registrar and product owner), on
2026-12-13, in the worktree branch `p8-m6build` (from `prop-008` at `92fb46c`; `prop-008` merged in at `66fab30`,
`ed93b47` and `ac2f9fa`). It answers the registrar's review of `eb3de95` (`registrar-review-eb3de95.md`), as the spec
delegate's text (`spec.md`, `spec/sdd-service.md`, `spec/sdd-operator.md`, `harness/UI-CONTRACT.md`) now settles it.

The builder read `spec/`, `site/`, `src/`, `context/`, `fixtures/`, `harness/UI-CONTRACT.md` and the notes in
`review/proposals/prop-008/` and `review/proposals/prop-008/m6/`. It did not read `aids/`, `judge-m4/` or `judge-m5/`,
any other part of `harness/`, `tools/run-witnesses.mjs`, `tools/lib/` or `tools/oracle/`. It edited no file in
`spec/`, `harness/` or `fixtures/witnesses/`. Nothing was pushed or merged elsewhere.

The first part of this record, *Save sequence* (below, under **Superseded**), described a sequence of C-S6 acts with a
scaffold (commits `43a7577`, `50d3bc4`). R-S43 replaces it: the page now saves in **one act**. That part is kept as the
record of what was tried and why it could not write every supported review (W-CS6-Δ81).

## 1. Commits

| Commit | What |
|---|---|
| `57f187f` | Service: R-S43; F1, F2, F3, F5; the R-S24 and C-S3 details; witnesses W-CS3-Δ19, W-CS6-Δ78 to Δ90, W-CS7-Δ27 on the builder's own inputs |
| `f9ff8f3` | Page: the one-act save; refusal reasons and places; reply sections; Reject thing's scope; Start without previous SDD; V-O1's act log; site and browser tests |
| `5f8e9e3` | Service: a confirmation naming a rejected type's referent has no effect without a previous SDD too (cause and fix in §4) |
| `70e0a2e` | Merge of `prop-008` (`ac2f9fa`): the 23 issued fixtures and W-CS6-Δ91 to Δ93 |
| `89211f8` | Tests on the issued fixtures; W-CS6-Δ91 to Δ93 |
| *(this record's commit)* | This record; the browser scenes assert the plan's `Changed (1)` and `Changed (3)` |

## 2. Service (`src/core/`)

- **R-S43** (`accept.mjs` `readDecisions`, `acceptMappings`; `things.mjs` `constructThings`).
  - A decisions entry may carry `report`, and `by` and `at` together. A merge may be a pair or exactly
    `{pair, by, at}`, and a split may carry `by` and `at`.
  - A malformed attribution is E-USAGE with R-S43's detail. The check looks at decisions, then merges, then splits,
    then confirmations, and runs before any other refusal.
  - An entry's `report` must be the sha256 of a supplied report (E-USAGE), and must cover its key (E-ACC-UNCOVERED,
    `Check report {sha256} does not cover {key}.`). A mapping takes its mapping and provenance from that report, and
    its `acceptance` from the entry's `by` and `at`, else from the act's.
  - A thing written with this act's acceptance takes the latest attribution that bears on it, ties going to the last:
    mappings in key order, then merges in array order, then splits in array order (`attribute`, `latestFor`).
  - The binding is unchanged.
- **F1** (`accept.mjs`, `things.mjs`). A thing of the previous SDD's `things` that an accepted mapping names is
  re-accepted. It goes to `things` only, never to `retiredThings`. A thing in `retiredThings` named again is
  E-ACC-MISMATCH with R-S18's *has retired* message, and a type's message begins *names the known thing … as its
  referent*. The *does not hold* message is kept for the other case (W-CS6-Δ42).
- **F2** (`accept.mjs` `relationRangeFailure`; `carry.mjs` R6). An attribute relation whose owning type has no mapping
  is judged on its range side. This holds at accept (R-S35, now always checked) and at carry (R-S17 R6 →
  `changed`).
- **F3** (`things.mjs` `rejectedTypeOf`, `judge`). A merge or split naming a rejected type's referent, in either
  reference form, is E-ACC-THING-ACT with the type's key and R-S39's message; a null-key failure sorts first. A
  confirmation naming it has no effect, with or without a previous SDD (`5f8e9e3`; W-CS6-Δ93).
- **F5** (`things.mjs`). A survivor the act does not write moves to `retiredThings` with its previous record and
  `mergedInto` null. R-S40's type-slot exception gives way while a `mergedInto` names the entry and no thing holds its
  key. Both are computed to a fixed point over the SDD written (W-CS6-Δ88, Δ89, Δ92).
- **Details.** R-S24's version detail names `previous` or `known` (`readPrevious(bytes, which)`; W-CS6-Δ90). The
  version check comes before the old-context check. C-S3's source-format and contract details are R-S41's texts
  (`prompt.mjs`; W-CS3-Δ16, Δ19).

## 3. Page (`site/session.mjs`, `site/app.mjs`)

- **The one-act save (CV-O3; W-PRO1-Δ14, Δ18 to Δ21, W-PRO8-Δ11).** `buildSdd` → `saveAct` → `applyAct`.
  - `--previous` is the open previous SDD, which is also the SDD the prompts name, so there is no `--known`.
  - `--checked` is every validated reply that a decision, merge, split or confirmation names, once each, in the order
    checked.
  - Each decision carries the `report` of the reply it was decided on, and its own `by` and `at`. Each merge, split and
    Confirm assessed act carries its own `by` and `at`.
  - The act's `by` is Your name, else the latest decision's. A merge or split made while Your name was empty bears the
    act's `by` and the save time.
  - The SDD written is then compared with what the session holds (`notRecorded`). This is a defect check: no case in
    the tests reaches it.
- **Refusals (CV-O3, RV-O4; W-PRO1-Δ16, Δ21, Δ23, W-PRO8-Δ14).** `refusalOf` returns the row and its `place`:
  - a thing key (E-ACC-UNCONFIRMED, E-ACC-THING-ACT with a key) goes on the thing's block;
  - E-ACC-THING-ACT with no key goes on the first failing merge, then split (`firstFailingAct`);
  - the binding (E-ACC-MISMATCH, no key, a known SDD's sha256 as value) goes beside the previous-SDD line;
  - any other refusal goes on its item, or nowhere.

  The notice beside **Save SDD** is the contract's text for each place: the reason quoted, the key quoted in the
  notice and in the link. `Go to …` focuses the item, the thing's block, the `merge-note`, the split's block or
  `data-testid="previous"`.
- **Reply sections (CV-O2; UI-CONTRACT `reply`, `reply-heading`, `references`, `carried`, `kept-for-acts`).**
  - There is one section per validated reply, in the order checked; the same reply checked again is the same
    section and keeps its acts (W-PRO1-Δ22).
  - An item is shown on the reply it was accepted on, else on the latest validated reply that covers it, else under
    *Carried from the previous SDD*.
  - A reply none of whose items is shown stays only for blocks its acts name, with the kept-for-acts text
    (W-PRO1-Δ21 (b)).
- **A type's current `referentClass`** (for relation choosers): the accepted reply's; else the carried record's, unless
  reconsidered; else the latest validated covering reply's. A relation that no longer fits is shown cleared, with no
  act (W-PRO1-Δ20 (b); V-O1's exception).
- **Reject thing (CV-O2; W-PRO8-Δ6, Δ7, Δ12 to Δ15).**
  - It rejects the type whose referent the thing is.
  - It rejects the attributes now about the thing, including those of things merged into it and excluding those a
    split moved.
  - It reconsiders the carried items about the thing.
  - References and containments connecting its types are cleared (with a decision in this session) or reconsidered
    (carried, not yet reconsidered), never rejected.
  - The acts are recorded in key order, all at the click's time.
- **The merge note** is on the survivor's block (OO-6). **Cancel** and Escape close the Merge and Split dialogs with
  no act, and focus returns to the dialog's button (OO-7).
- **Start without previous SDD (OO-8; W-PRO7-Δ2).** It is offered under a Build prompt refused by R-S41. The
  confirmation dialog appears only when the session holds a reply, decision or act. Its **Export review details**
  leaves the dialog open.
- **V-O1's act log.** A decide act carries its `report`. `acceptAll` carries `reports`. Clear acts carry `clears`, the
  index of the act they undo. A paste, Cancel or Escape adds no act.

## 4. Causes and fixes found while testing

1. **A confirmation `{key: K}` naming a rejected type's referent, with no previous SDD, was refused.**
   - Cause: the confirmation check asked only whether K named a thing of the previous SDD.
   - Fix (`5f8e9e3`): a reference that names a rejected type's referent is skipped first. This was found from the
     generator's reading 8 before W-CS6-Δ93 was issued. W-CS6-Δ87 gained the no-previous case, and W-CS6-Δ93 now pins
     it.
2. **The reply heading's `{b}`.** The builder's first browser check expected `batch 1`. The page shows the report's
   `batch` field, `1/1`, which is what CV-O2 says (`{b}` and `{r}` are *that report's `batch` and `round`*). The test was
   wrong, not the page. The heading reads `Reply 6e0b7016 · batch 1/1 · round 1`.
3. **A second previous SDD with the same schema** draws the same previous-SDD line (it names the schema, not the file).
   The browser scene waits on a new element, not on new text. This is a test fix only.

No product defect was found by the issued fixtures. Every issued file is reproduced byte for byte where the CLI writes
it: prompts, check reports, skeletons, inventory and SDDs.

## 5. Readings

1. **Reject thing (c), which of "reconsidered or cleared".** A connected reference or containment that has a decision
   in this session is cleared (Clear decision act). One carried and not yet reconsidered is reconsidered. One already
   reconsidered with no decision gets no act (W-PRO8-Δ12: Department and Owner stay Reconsidering, with no act).
2. **Where an E-ACC-THING-ACT with no key goes.** C-S6 names no merge or split. The page tries the merges in the order
   made, then the splits, each with those before it, and places the row on the first that C-S6 refuses alone.
3. **The binding row's place.** E-ACC-MISMATCH with no key, rule R-S18, and a `value` that is the `previousSddSha256`
   of one of the session's reports.
4. **The act's top-level `by`.** It is Your name at the save, else the latest decision's. It is written only where no
   entry, merge or split carries its own.
5. **A cleared relation adds no act**, and the Relation act stays in the log (W-PRO1-Δ20 (b), V-O1's exception). The
   save writes `relation` null because the chosen relation is not effective, not because it was cleared.

## 6. Questions for the registrar

1. **The not-recorded check** (`notRecorded`) is still in the page as a guard after C-S6's one act. No case reaches it.
   Should it stay, or go now that the save is one act?

The spec delegate's questions (`spec.md` §5) and the generator's (`generator.md` §4) are theirs. The builder has
nothing to add to them except this: question 2 (F2 for references and containments) is unchanged in the product. A
reference or containment with either type unmapped is still not checked.

## 7. Fixtures

Until `ed93b47`, the M6 witnesses and scenes used the builder's own inputs, built as the spec text describes. Since
the merge, every test uses the issued files, and the constructions are retired:

- `knownPair` checks that C-S3 and C-S4 give the issued prompt and report byte for byte. The issued files concerned:
  `prompt-`, `proposal-` and `check-report-v3-known`, `-org-cc-known` and `-two-known`; `skeleton-v3`;
  `minimal-organization-v4.json`; `inventory-v4` and `skeleton-v4` (C-S1 and C-S2 give them); `proposal-org-process`
  and its report; `sdd-cc-only` and `sdd-cc-precedes`.
- Every SDD the witnesses name is compared byte for byte, or with `acceptance.at` masked where the act's time is
  written. That covers `sdd-v3-known`, `sdd-v3-retired`, `sdd-org-cc-known`, `sdd-two-known`, `sdd-org-process-located`,
  `sdd-merged-dropped`, `sdd-cc-only` and `sdd-cc-precedes`.
- A missing witness file now fails, instead of being listed as pending.
- The browser scenes paste `proposal-org-cc-known.txt`, `proposal-two-known.txt` and `proposal-org-process.txt`, and
  open `minimal-organization-v4.json`. W-PRO1-Δ18 also checks the page's prompt against `prompt-org-cc-known.txt`.

## 8. Tests and the page

- `node tools/build-site.mjs` → `dist/index.html`, **2,438,035 bytes**, sha256
  **`8551a9e7c7ca7175b2c19169cbbaf0a9136c90501e6e2f3561ec50afd8a5105a`**.
- `node src/test/witnesses.mjs`: **267/267**. These are the 249 earlier ones plus W-CS3-Δ19, W-CS6-Δ78 to Δ93 and
  W-CS7-Δ27; W-CS3-Δ16 is restated. Nothing is pending.
- `node src/test/site.mjs`: **87/87**:
  - the M6 one-act tests: W-PRO1-Δ18, the limits, and the merge, split and retire cases, each compared byte for byte
    with `sdd accept` given the same act;
  - W-PRO1-Δ18's act log, Δ20 (b), Δ21 (b) and Δ22;
  - W-PRO8-Δ12 to Δ15;
  - W-PRO7-Δ2 (a) and (b).
- `node src/test/project-mode.mjs`: **42/42**.
- `node src/test/browser-scenes.mjs`: **55/55**, three runs in a row: 55/55, 55/55, 55/55 (the same page hash after the runs). Each saved SDD is compared, `at` masked,
  with the CLI's one act and with its witness where one exists. The scenes are:
  - W-PRO1-Δ18 (a), (b), with the plan's `Changed (1)` and the page's prompt; Δ19 (a), (b), with `Changed (3)`;
    Δ20 (a), (b); Δ21 (a), (b); Δ22; Δ23 (a), (b);
  - W-PRO8-Δ12 with the reply-section locators; W-PRO8-Δ14, Δ15 (Cancel and Escape);
  - W-PRO7-Δ2 (b) (the dialog, Export, Start).

  Downloads are counted from Chrome's events: one per successful save or export, and no other.

---

## Superseded: the save sequence (commits `43a7577`, `50d3bc4`)

*Kept as the record. R-S43 (2026-12-13) replaced the sequence with one act; the page no longer forms a sequence,
scaffold, `placeMerges` or `placeSplits`, and the questions below were answered by the spec (`spec.md` §1, point 2).*

The registrar's point 2: "Fix the page's save sequence; do not defer it as a general limitation."

### 1. The cause

C-S6 takes one `by` and one `at` per act (S-O3's decisions carry a single `by`; the CLI reads the clock once per act).
So the page saves the decisions as a sequence of C-S6 acts, one for each (reply, name, time). Each act after the first
takes the SDD of the act before it as `--previous` and the opened SDD as `--known` (CV-O3 v1.0; SDD R-S18). Until now
each act carried only its own decisions. An intermediate SDD was therefore the result of a partial set of decisions, and
the later acts were judged against it:

- **The reviewer's case.** Opening `minimal/sdd-things.jsonld` and then `minimal-organization-v2.json` changes Cost
  Center's item hash. Cost Center becomes `changed`, and its thing `th:at:Organization/Cost Center` is reopened
  (R-S17 R1, R-S40). The first act (Organization) writes no mapping about that thing, so its SDD does not hold the thing.
  The second act (Cost Center) names it as a known thing, and R-S18's per-key binding requires it to be in `--previous`'s
  `things`. The result is E-ACC-MISMATCH. `sdd accept` refuses this sequence too (Organization's act, then Cost Center's
  with `--known`), but accepts the same two decisions as one act. A sequence with Cost Center's act first is also
  accepted.
- **Limit 1** has the same cause: an attribute about a known thing, accepted in a later act, when no earlier act wrote
  the thing.
- **Limit 2.** A relation carried into an intermediate SDD is judged in the next act by R-S17's R6, against the classes
  that intermediate SDD holds. When an act reclassifies the owner type so that the relation fails, R6 reopens the
  relation in the following act, and the save ends with the not-recorded text. One C-S6 act over the same decisions
  instead refuses with E-ACC-RANGE (R-S35). So the page gave a different reason from the service.
- **Limit 3.** A merge or split is the effect of one act (R-S39). The old fold applied it in whichever act first wrote
  both things. A later act that named a merged or split thing again either undid part of the effect or used a different
  survivor rule. A new thing written by an earlier act counts as a previous thing in the later act: rule 2 replaces
  rule 4, and the fresh reply thing's evidence is merged back into a split thing. Or the later act was refused:
  E-ACC-THING-ACT for a split, E-ACC-MISMATCH for a known thing a merge had retired.

### 2. The fix, by file

**`site/session.mjs`**, the save (`buildSdd` and the functions after it):

- **`wholeAct`**: C-S6's verdict on the decisions held, as one act. Every effective decision goes into one act, each on
  the reply it was decided on. `--previous` is the opened SDD, which is also the known SDD. The act includes the Confirm
  assessed acts (each with its own `by` and `at`), the merges, the splits, the relations and the null-equivalents, and
  R-S35 is checked. This is what `sdd accept` gives for the same decisions. If it refuses, the save is refused with that
  row: C-S6's own code, key, field, value, rule and message, in R-S18's order, shown as an RV-O4 row on the item or the
  thing. Its `by` and `at` are the first step's, and its SDD is never saved. `wholeAct` is not formed when no single act
  can give each decided key the mapping of the reply it was decided on. That happens when two replies cover a key at the
  same round and were used for different keys in opposite orders, or when a higher round covers a key decided on a lower
  one (`orderReports`: R-S18, "the covering report with the highest round", argument order on a tie).
- **`scaffoldOf` and `fold`**: each act of the sequence carries its own decisions and also the decisions of every later
  step that the same act can carry on its own reply (`orderReports`). As a result, every intermediate SDD already holds
  the things, referent classes and relations that the later acts decide:
  - no act's `--previous` lacks a known thing that the act names (R-S18's binding is kept as it is);
  - R6 never judges a relation against a class that a later act changes.

  Each scaffolded decision is decided again in its own act, with its own reply, name and time, and that is the record
  the SDD keeps. `--known` is still the opened SDD for every act after the first. The fold also returns every act's SDD
  (`values`).
- **`placeMerges`**: a merge that retires a thing of the previous SDD must happen in the first act. There, `--previous`
  is the opened SDD, so the retired thing keeps that SDD's record and the survivor is chosen as C-S6 would choose it
  (R-S39, rule 3 on `acceptance.at`). The decisions that name the retired thing must therefore all be in one step, and
  that step is moved first.
- **`placeSplits`**: the attributes a split moves that this session accepts must all be accepted in one step. That step
  is moved after every other step that names a thing of the split's merge. Otherwise a later act would name the
  original again and give back the moved evidence, or would re-accept a moved attribute that is no longer re-pointed
  (R-S39: "a moved carried attribute is not re-pointed and moves to open").
- **`differsFromWhole`**: the SDD of the sequence must equal C-S6's single act in everything except the `acceptance` of
  mappings and things, which each act sets for itself. `retired` and `retiredThings` must be equal byte for byte. Any
  other difference refuses the save. CV-O3's existing check (`notRecorded`) still runs: each mapping has its own reply,
  name and time, carried items are byte-identical, and things carry their class, label, evidence and confirmation.
- **`reopenedRange`**: used only when no single act can be formed. If a carried key that the session holds ends up open
  because an intermediate SDD did not satisfy its relation (R6 reopened it), the save gives R-S35's E-ACC-RANGE for that
  key against that intermediate SDD. This is the refusal `sdd accept` gives for the same decisions in either order.
- **`notRecordedRefusal`**: the not-recorded refusal now also carries a `reason`:
  - `differs`;
  - `differs-from-whole`;
  - `sequence` (an act was refused although C-S6 accepts the decisions as one act);
  - `split-across-acts`;
  - `merge-across-acts`.

  The view still shows CV-O3's existing text, `This save would not record your decisions as made, on {key}. Nothing was
  saved, and your decisions are kept.`, with `Go to {key}`. **TODO(M6, spec delegate)** in `notRecordedRefusal`: the
  recovery text for each reason goes there.
- `thingTokenFor` reads each decision on its own reply, because an act now carries decisions on several replies.
- `tokenNamedBy` and `decisionsFor` are shared by the single act and the fold.

The order of the steps is unchanged except where `placeMerges` or `placeSplits` move one: type acts first, then
reference and containment decisions and attributes given a relation (rc.3), and within each group by reply, time and
name. `site/app.mjs` is unchanged: it already shows a row's code, key and message, or the not-recorded text, beside
**Save SDD**.

**`src/test/site.mjs`**: nine M6 tests. Each runs `src/cli/sdd.mjs accept` as a program on the session's own skeleton,
inventory, reports and pastes, either as one act or as a sequence with `--known`.

**`src/test/browser-scenes.mjs`**: five M6 scenes, driven through the page's controls (Open previous SDD, Open schema,
Reconsider, Build prompt, Check reply, Accept, Merge with…, Save SDD). Each compares the result with a CLI pipeline run
from the fixtures: `sdd parse`, `skeleton`, `prompt --previous`, `check`, then `accept`. Downloads are counted from
Chrome's download events. A click that must have a time of its own waits until the page's clock passes the next second;
nothing sleeps.

### 3. The four cases

"Before" is the page at `eb3de95`. "CLI" is `sdd accept` given the same decisions. "As one act" is one act; "acts" is a
sequence, each act with its own name and `--known` the opened SDD. Every saved SDD is compared with `at` masked, as the
existing tests do. Each mapping's `acceptance.at` is also checked to be its own click's time.

| Case | Before | Now | CLI | Tests |
|---|---|---|---|---|
| **Reviewer's case**: sdd-things, then minimal-organization-v2; Reconsider Organization; a reply naming `ot:Organization` and `th:at:Organization/Cost Center`; Accept Organization, then Cost Center at another time | E-ACC-MISMATCH on Cost Center | Saved. Equal to the CLI's single act. Organization at its own time, Cost Center at its own; Name carried byte-identical | Single act: accepted. M4's sequence [Organization; Cost Center `--known`]: E-ACC-MISMATCH | site ×2 (one name; Alice and Bob = CLI [Cost Center by Bob; Organization by Alice]), browser ×1 |
| **Limit 1**: Reconsider Name; Alice accepts Name (about `ot:Organization`), then Bob accepts Cost Center (about the known `th:at:Organization/Cost Center`) | E-ACC-MISMATCH on Cost Center | Saved. Equal to the CLI acts [Cost Center by Bob; Name by Alice]; with one name, equal to the single act | Accepted (in that order, or as one act). [Name; Cost Center]: E-ACC-MISMATCH | site ×1 (both forms), browser ×1 |
| **Limit 2**: Cost Center carried with `bfo:BFO_0000178`; Dana accepts Name; Aaron Damiano accepts Organization as a process (`bfo:BFO_0000015`) | Not-recorded text on Cost Center | Refused with C-S6's own row: E-ACC-RANGE on Cost Center, the CLI's message, the row on the item and beside Save SDD | Single act: E-ACC-RANGE, `The domain of bfo:BFO_0000178 (has continuant part) does not admit ot:Organization, whose referentClass is bfo:BFO_0000015 (process) in this SDD. …` | site ×1, browser ×1 |
| Limit 2 on two replies (no single act can carry them): Reconsider `ot:Person`; Dana accepts Department on reply a; Aaron Damiano accepts `ot:Person` (a process) on reply b; Manager carried | Not-recorded text on Manager | E-ACC-RANGE on `at:Person/Manager`, the CLI's row | Acts in either order: E-ACC-RANGE | site ×1 |
| **Limit 3**: merge of two new things across acts (`proposal-two-things`: t3 merged with t2; Alice accepts Organization and Name, Bob accepts Cost Center) | Not-recorded text on Name (rule 2 picked a different survivor) | Saved. Equal to the CLI acts; with one name, equal to `minimal/sdd-merged-two-new.jsonld` | Accepted | site ×1, browser ×1 |
| Limit 3: split applied after the other acts on its thing (`proposal-pasted`: t1 split, Name moved; Organization, Name and Cost Center each at its own time) | E-ACC-THING-ACT on `ot:Organization` | Saved. Equal to the CLI's single act; three different times | Accepted | site ×1 |
| Limit 3: merge that retires a known thing (`th:at:Organization/Cost Center` merged into `ot:Organization`; Alice accepts Name, Bob accepts Cost Center) | E-ACC-MISMATCH on Cost Center | Saved. Equal to the CLI acts [Cost Center and the merge by Bob; Name by Alice `--known`]; `retiredThings` holds the previous record with `mergedInto` `ot:Organization` | Accepted (in that order) | site ×1 |
| Limit 3: combinations no sequence records: (a) a split's moved attributes accepted in two acts (full, t2 Person, Email in Accept all, Start Date by Bob); (b) a known thing a merge retires, named by two acts | (a) not-recorded text on Email; (b) refused | Refused. Not-recorded text on the later key (Start Date; Cost Center), `reason` `split-across-acts` or `merge-across-acts`; nothing saved; decisions and acts unchanged | Single act: accepted. No sequence of acts, each with its own name and time, records them (§4, reading 5) | site ×1, browser ×1 (b) |

All nine site tests fail on the page at `eb3de95`: 69/78 with `site/session.mjs` of `92fb46c`, built the same way.

### 4. Readings (the narrowest reading; the rule → the reading)

1. **"The service accepts the combined decisions"** is C-S6 run as one act over every decision held, each on the reply
   it was decided on, with the opened previous SDD as `--previous`. That is what `sdd accept` does with several
   `--checked` pairs. Its refusal is the save's refusal (CV-O3 v1.0: "before saving the page applies every C-S6 refusal
   … and shows the first as an RV-O4 row"; SDD R-S18's refusal order). Its `by` and `at` are never written.
2. **The sequence is kept.** CV-O3: "Each act is applied by C-S6 with its own reply, name and time, the later acts with
   `--known` the SDD the prompts name". C-S6 has one `by` and one `at` per act, so a single act cannot keep each
   decision's person and time. The scaffold changes only what the intermediate SDDs hold. Those SDDs are never written
   (`acceptMappings`' `checkRelations` note). Every decision is decided last in its own act. Each mapping therefore
   records its own name and time, checked by `notRecorded`, and a thing records the act that last names it in fold order
   (M4 reading 6, unchanged). No record in a saved SDD carries a name or time that no act of the session had. The
   `--known` binding is unchanged: every act after the first is given the opened SDD.
3. **A merge or split is one act's effect** (SDD R-S39: "Every merge and split is recorded by its effect on the things
   written"; the survivor's rules 2 and 3; "a moved carried attribute is not re-pointed and moves to open"; "A previously
   accepted thing merged away keeps its own record"). So:
   - a merge that retires a known thing is applied in the first act, and all decisions naming that thing are in that act;
   - a split's accepted moved attributes are in one act, applied after the other acts that name the split thing.

   A merge of new things is applied in the first act that writes both. Later acts merge the same reply's thing into the
   key that act gave it (M4 reading 7).
4. **The page may reorder acts** to satisfy reading 3 (CV-O3: "in whatever order and at whatever times they were
   made"). The only visible effect is which act a shared thing's `acceptance` comes from.
5. **Combinations no sequence records are refused** with the not-recorded text, as before, and now with a specific
   `reason`. When a split's moved attributes were accepted at different times, any C-S6 act that applies the split
   either accepts all of them, which gives each the wrong name and time, or carries the earlier ones, which moves them
   to `open` (R-S39). When a known thing that a merge retires is named in two acts, the earlier act re-accepts it, so the
   retired record is no longer the previous SDD's. A later act cannot name it at all (R-S18: E-ACC-MISMATCH). No
   sequence of acts, each with its own name and time, records these decisions. A single act would record them, but only
   under one name and one time. This conflicts with the letter of "where the service accepts … the page must save
   exactly them" (question 1).
6. **When no single act can carry the decisions** (two replies, as in W-PRO1-Δ14), the sequence's own refusals stand.
   A carried relation that R6 reopens in an intermediate act is refused as R-S35 refuses it in that act's SDD: this is
   what `sdd accept` gives for those decisions in either order.
7. **Limit 2's case.** The M4 note says "an attribute relation accepted in a type's act". The executable case is a
   carried attribute relation (Cost Center's `bfo:BFO_0000178`) whose owner type a later act reclassifies. With the
   scaffold, R6 always judges against the final classes, so the outcome is the service's: E-ACC-RANGE when the relation
   does not hold, saved when it does (W-PRO1-Δ14 and Δ15, unchanged).

### 5. Questions for the registrar

1. **Splits and merges across acts** (§3, the last row; reading 5). Should the page refuse, as now, with a recovery
   text such as "accept the attributes this split moves together (Accept all, or Clear decision and accept them again),
   or clear the split"? Or should one of these acts carry the decisions under the name and time of the Split or Merge
   act? That would be attribution the person did not give the accepts. The builder refuses until ruled.
2. **Recovery texts** for `split-across-acts`, `merge-across-acts`, `sequence` and `differs-from-whole`. The spec
   delegate is writing them. Until then the existing CV-O3 text is shown (TODO in `notRecordedRefusal`). No case found
   reaches `sequence` or `differs-from-whole`. They are guards, and their text could be the existing one.
3. **A thing's `acceptance` when several acts name it.** It is the last act in fold order: type acts first, then by
   reply, time and name, with merges and splits placed as reading 3 requires. Should it instead be the latest act by
   time?
4. **Decisions on two replies that no single act can carry** (reading 6). Should the verdict be the sequence's own, as
   now, or should the spec define C-S6's verdict for such a combination in another way?

### 6. Tests and the page

- `node tools/build-site.mjs` → `dist/index.html`, **2,429,856 bytes**, sha256
  **`6cd7cd787d95cd37a56db03b7fb845c0b8124008cac270d5aeb588a44524776c`**.
- `node src/test/site.mjs`: **78/78** (69 + 9 M6). Against `92fb46c`'s `site/session.mjs`: 69/78, and the nine M6 tests
  fail.
- `node src/test/project-mode.mjs`: **42/42**.
- `node src/test/witnesses.mjs`: **249/249**.
- `node src/test/browser-scenes.mjs`: **40/40** (35 + 5 M6), three runs in a row: 40/40, 40/40, 40/40 (same page hash after the runs).
