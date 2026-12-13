# prop-008 M6: the builder's response

Written by Claude (an agent), the SDD builder, at the direction of Aaron Damiano (registrar and product owner), on
2026-12-13, in the worktree branch `p8-m6build` (from `prop-008` at `92fb46c`). It answers the registrar's review of
`eb3de95` (`registrar-review-eb3de95.md`). The builder read `spec/`, `site/`, `src/`, `context/`, `fixtures/`,
`harness/UI-CONTRACT.md` and the notes of `review/proposals/prop-008/` (not `aids/`, `judge-m4/` or `judge-m5/`). It did
not read any other part of `harness/`, `tools/run-witnesses.mjs`, `tools/lib/` or `tools/oracle/`. It edited no file in
`spec/`, `harness/` or `fixtures/witnesses/`. Nothing was pushed or merged.

## Save sequence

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
