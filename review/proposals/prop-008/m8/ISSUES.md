# SDD v3.0.0 candidate: consolidated issue list, remaining-work baseline and route to UAT

**For:** Aaron Damiano, registrar.
**From:** the SDD orchestrator (Claude, an agent, at Aaron Damiano's direction).
**Under:** the registrar's direction of 2026-12-16, recorded as `m8/registrar-direction-2026-12-16.md`.
**Written:** 2026-12-16.
**Status:** accepted and released as v3.0.0 on 2026-12-21 (`registrar-direction-2026-12-21b.md`; merged at `cb73b5b` under `registrar-direction-2026-12-21.md`). The backlog rows stay open for later work.

Updated the same day after CI on `116cde0`, the judge's Task Q and the project-mode UAT guide.

Updated again 2026-12-17: J-M8-6 fixed; both GitHub workflows green on `9c48972`.

Updated 2026-12-18: UAT found a clarity blocker (UAT-1); the mockup is with Aaron before any coding.

Updated 2026-12-19 (later): U5 passed; U4's grouping was observed but its usability did not pass (UAT-3, merge clarity),
under `registrar-direction-2026-12-19b.md`.

Updated 2026-12-20: UAT-3 built and judged; J-M8-10 to J-M8-14 fixed; J-M8-15 (present since before UAT-3) open, not on
the walkthrough's path. The candidate for U4 is `2e6bb806…9013` (prop-008 `bf82236`); judge §AF: H-O3 25/25, H-O1 120/120
(E-O2 once over 1 s under load), V-O on every recorded set and pin, two fresh draws (one session: J-M8-15), control caught.
CI on prop-008 `1f1e129` (page `5cafaf3f`): acceptance and V-S pass; V-O2, V-O3 300/300; V-O1 297/300 (two harness defects, J-M8-14).

Updated again 2026-12-20, under `registrar-direction-2026-12-20.md`:
- Aaron's U4 and U5 passed on `2e6bb806`, which closes UAT-3. Those passes are preserved.
- J-M8-15 is fixed.
- CI on `26208d3` found J-M8-16 and J-M8-17, both already on `2e6bb806` and outside U1–U5. Both are fixed.
- CI on `7a63e30` found one harness defect (judge §AL), now fixed.
- The current page is `5826d9b0…d200` (prop-008 `7a63e30`). The judge (§AK, §AL) ran on it:
  - H-O1 123/123 and H-O3 25/25;
  - every recorded set (25) and every pin;
  - fresh draws, 120/120 each;
  - the control is caught;
  - the self-test passes, 12/12.
- **No step of U1–U5 needs repeating.** The judge, the builder and the orchestrator's replay (`replay-5826d9b0/`) agree on
  this: U3–U5 are text-identical on `2e6bb806` and `5826d9b0`, and U1–U2 differ only in the saved file's name.
- Both GitHub workflows are green on prop-008 `b6d850e` (page `5826d9b0`): acceptance passes; release verification passes (V-S1–V-S10; V-O1–V-O3, 300 fresh sessions each; 0 violations). This followed harness fixes for CI `7a63e30` and `9d11691` (judge §AL, §AM).

Updated 2026-12-21, under `registrar-direction-2026-12-20b.md` and `registrar-direction-2026-12-21.md`:
- The decision round is built in the final candidate `19c068c2…cff6` (prop-008 `3026652`; `b45fc99` rebuilds it byte for
  byte). It covers Q-M8-3, -4, -6 (C), -7, -8 and -13, P-Q1, Y-Q1 A, V-Q1, and the settlements S1–S11, T1–T2, V1–V2 and
  W1.
- **V1, V2 and W1 are accepted by the registrar** (2026-12-21). Cross-section merges are a deferred capability.
- **Failure accounting for the round (judge §AN to §AS; CI `e9ec9ee`, `3026652`):**
  - **One page defect.** On `ff4167b8`, a split showed `… is about — (—) …` for a carried attribute about `record` or
    null, which is no text of CV-O3. It is fixed in `19c068c2` by V2: the attribute keeps its carried text and the save
    is refused. The V2 checks fail on `ff4167b8` and pass on `19c068c2`.
  - **One spec scope reversal.** Cross-section merges, offered under S2 A on `ff4167b8`, broke J-M6-6 C, Q-M7-1 A and
    Q-M7-3 B. V1 withdrew them; the V1 checks fail on `ff4167b8` and pass on `19c068c2`.
  - **The rest were harness defects, each fixed:** J-M8-18 and J-M8-19 (both withdrawn), the T1 and S9 cases (judge
    §AQ, §AR), and session 113 (§AS).
- Judge §AS on `19c068c2`: H-O1 144/144, H-O2 3/3, H-O3 25/25, runner 644/0, all 26 recorded sets and every pin, two
  fresh draws 120/120 each, control caught, self-test 12/12. U1–U5 are the same text at all 26 states.
- Both GitHub workflows are green on prop-008 `05db801` and `b45fc99`, with 0 violations.
- **No step of U1–U5 needs repeating** (`replay-19c068c2/`). Aaron's U4 and U5 passes stand.

Updated again 2026-12-18: UAT-1 built and judged on `c00482d7` (prop-008 `3104635`); J-M8-7, J-M8-8 and J-M8-9 fixed;
the UAT guide rewritten for the repeat.

Updated 2026-12-19: GitHub on `3104635` and `066f6a8`: harness defects (Task T) and one session in Task U's hands; UAT
found a second presentation gap in the saved SDD view (UAT-2).
Both GitHub workflows green on `3ac1f83` (page `15a1e422`): acceptance 469/0; V-O1–V-O3 300/300; V-S1–V-S10 pass.

The current page is `19c068c2…cff6` (prop-008 `3026652`: `5826d9b0` with the decision round of 2026-12-20, second, built). Before it, `5826d9b0…d200` (prop-008 `7a63e30`: `2e6bb806` with J-M8-15 to J-M8-17 fixed). Before that, `2e6bb806…9013` (prop-008 `bf82236`: `15a1e422` with UAT-3 and J-M8-10 to J-M8-14); before that, `15a1e422…52eb` (prop-008 `71d05be`: `c00482d7` with UAT-2); before that, the page was `c00482d7…7b17` (prop-008 `3104635`: `3f83be46` with the mapping card and save preview, and the
J-M8-7 to J-M8-9 fixes). Evidence for each row is in the record named
in its last column.

## 1. Issue list

Types:
- **Product**: a page or CLI defect.
- **Test**: an independent harness defect, corrected against the agreed text, with evidence.
- **Spec**: the text does not decide the case.

### Failures found by testing

| Issue | User impact | Type | Next action | UAT impact | Release blocker |
|---|---|---|---|---|---|
| CI `05d260d` V-O session 148 | None: the page was right. The harness took a split's moved attribute, now proposed `about: record`, as about the split's new thing | Test | Fixed (`38d0548`); in the recorded set `05d260d`; passes | None | No |
| CI `05d260d` V-O session 247 | None: the page was right. The harness wanted Clear decision on a relabelled split block to name the survivor | Test | Fixed (`38d0548`); recorded; passes | None | No |
| Fresh seed `m8-p-a`, session 25 (a merge cleared while a split of one of its things stands) | None: the page was right | Test | Fixed (`58eb124`); recorded set `m8-p-a`; passes. Raised P-Q1 below | None | No |
| Fresh seeds `m8-p-b` 1, 97, 222 and `m8-p-d` 3 | None | Test | Fixed (`8b80982`, `8feae62`, `87d55e0`); recorded | None | No |
| **J-M8-6** (CI `116cde0` V-O session 152; the same case the builder reported in `m8/builder.md` §18). A Confirm assessed on a known thing in reply A; then, in a later reply B, a split of it and a merge of it (either order). The page shows the one confirmation in B, as Q-M8-12 (ii) A2 admits. But the split block's pointer says `The confirmation of {thing} is on its block in Reply {A}.` Its Go to the confirmation goes to B | Wording and navigation only: the text names a reply that shows no confirmation; the link reaches the only one. No decision changes; the act keeps its name and time; export and save are right | Product, minor (judge §Q; `m8/j-m8-6/`, repro checked by the orchestrator: defect in both orders, none without the merge) **Fixed** (`f4247ac`, merged `9c48972`; builder §19): the pointer names the reply that shows the confirmation. Site and browser tests, the repro (three forms), recorded sets `116cde0` and `4ab8a6e`, then all 14 recorded sets, H-O3 and both GitHub workflows pass | Outside the walkthrough: needs a previous SDD, a confirmation in one reply, and a split and a merge in a later one. Listed in the guide's known issues | No (fixed) |
| CI `116cde0` V-O session 152: the harness clause | None: it required Go to the confirmation to land in a section other than the link's own, which Q-M8-12 (ii) A2 allows, and it did not check the text | Test | Fixed (`5f68f97`): the clause admits A2, and the new clause `goToNamed` checks that the reply a pointer names is the one its link reaches. All 13 v1 sets pass; drop-confirm control fails as it must | None | No |
| The UAT guide assumed the single-file page. In Edge the page shows only project mode, and a project cannot take a previous SDD from outside | Aaron could not follow U1 and U3 in his own browser | Test (the pack) | Fixed (`2b7d4c4`): the guide is now for project mode, with two prepared projects whose current SDDs are byte-identical to the witnesses. The launch and U1–U4 were run in Edge 159 | Setup now about 3 minutes | No |
| Observation A (found while checking the guide). A split of t11, then Reject thing on t11, then Save: refused with `E-ACC-THING-ACT` and Go to the split | The refusal is what R-S39 requires (the split names a thing nothing saves). The message names neither the thing nor the remedy (Clear decision on the `Split from` block) | Spec, routine wording | After UAT: add the remedy to the message (for example "Clear that act, or accept an item about its thing."). It changes an SDD message and the witnesses that quote it | Not reached: U4 does not save, and the guide says not to. On `c00482d7` the row is on the `Split from t11` block (J-M8-9's fix); the wording is unchanged | No |
| Observation B. In project mode, right after a refused save, the `Nothing was saved.` box and the status bar can cover part of the notice until the pane is scrolled | Recovery is a little slower; nothing is hidden for good and nothing is lost | Product, routine layout (no clause covers project mode's viewport) | In the builder round: bring the whole notice into view above the status bar, as W-PRO1-Δ16 requires on the single-file page | The guide says to scroll to the end | No |
| **UAT-1, clarity** (UAT 2026-12-18, U3 step 7, `ct:ot:Blade Server`). After Clear decision restored the carried acceptance, the card showed the reply's `sdd:NoRelation`, the carried `bfo:BFO_0000176` that the save uses, and an error about that relation, each in a different place | Aaron could not tell with confidence what the mapping means and which value will be saved. The information is present but has to be pieced together | Product, presentation (registrar's direction of 2026-12-18) | Mockup in two states with decisions D1–D4: `m8/mockup-blade-server/`, approved with four clarifications (`registrar-direction-2026-12-18b.md`) and UAT1-Q5 option A (`-18c.md`). **Built** (builder §20) and **judged** on `c00482d7` (judge §S9: H-O1 110/110, H-O3 20/20, V-O 14 sets 0 failures, control caught) | Repeat U1–U3 from clean copies (`V3-UAT.md`); U4's acts did not change and a replay gave the same texts | **Yes** until the repeat passes |
| **J-M8-7, J-M8-8, J-M8-9** (Task R). The card's details lines; a second row of the save check for a known thing in two sections; no row for a thing-key refusal (E-ACC-THING-ACT) | Wording and placement of the save check; no decision or saved SDD changed | Product (judge §S1; `j-m8-7/`, `j-m8-8/`, `j-m8-9/`), wording settled by S-Q1 to S-Q3 | **Fixed** on `c00482d7`: each repro as the text requires; V-O 0 failures | None | No (fixed) |
| Wording: a card's heading reads `What a {type} record is` whatever the type's first letter (`What a Organization record is`) | Grammar only | Product, routine wording | Next builder round: `a` or `an` by the following word. Found by the orchestrator's replay of the guide | Seen in U1 and U2; listed in the guide's known issues | No |
| **UAT-2, presentation** (UAT 2026-12-19, the saved SDD view). Relationships are listed detached at the bottom (`References and containments`), each with only its key and `relation {curie} {label}`; the saved view's items are in the pre-card form | Aaron could not readily tell which nodes a relationship connects | Product, presentation (registrar's direction of 2026-12-19, `registrar-direction-2026-12-19.md`) | Spec text `14e0b3f` (UAT-2 addendum; UAT2-Q1 to Q5 and V-Q1 with Aaron, recommendations applied). **Built** (builder §21: `faa74b0`, style `dd3475c`, `ab9a038`) and **judged** on `15a1e422` (judge §W: H-O3 25/25 with W-PRJ-Δ17–Δ21, H-O1 110/110, V-O 14 sets with the totals of `c00482d7`, 0 failures). Merged `71d05be` | U5 in `V3-UAT.md` (Person, Hardware, Blade Server); U4 still pending | **Closed 2026-12-19**: U5's recorded pass stands (`registrar-direction-2026-12-19b.md`) |
| **UAT-3, merge clarity** (UAT 2026-12-19, U4 steps 1–4, `minimal/proposal-things.txt`). The merge regrouped Cost Center under t1 as intended, but the page explained it only with `t1`/`t2`, three full comparison tables and, on Save with no mapping accepted, the generic `E-ACC-THING-ACT` text ("names no thing of this act in a way R-S39 does not admit") | Aaron performed the merge correctly but could not understand its meaning from the page | Product, presentation (Codex, Reviewer, at Aaron Damiano's direction, 2026-12-19: `registrar-direction-2026-12-19b.md`) | Specified (`spec/sdd-operator.md` CV-O2 *The planned structure*, CV-O3 *A merge not ready to save*; UAT3-B1 settled), built, and judged: the judge's scenes W-PRO8-Δ24–Δ30 pass, H-O1 120/120 (`m8/judge.md` §Z, §AA, §AE) | U4 (revised steps 1–9 in `V3-UAT.md`), from clean copies | **Closed 2026-12-20**: U4 and U5 passed on `2e6bb806` (`registrar-direction-2026-12-20.md`); preserved on `5826d9b0` (no U1–U5 step reached: judge §AI, §AK; `replay-5826d9b0/`) |
| Semantic-review finding: the IT asset fixture's `at:Hardware/Owner` is saved with relation cco:ont00001925 `is used by` (Hardware → is used by → Person), for a field named Owner | Whether the saved relation means ownership; a reviewer's question about the fixture, not a page defect | Semantic review (registrar, 2026-12-19) | Separate from UAT-2: not corrected in this update; shown as saved | None | No |
| CI `3104635` V-O (sessions 38, 116, 162, 230, 231): rowThing, Q-M8-12 (i), a harness exception | None: the page was right | Test (judge §T) | Fixed (`f5dc10d`); recorded set `3104635`; passes | None | No |
| CI `066f6a8` V-O session 212: Reject thing on a relabelled split block | None: the page was right (CV-O2 (b)); also so on `3f83be46`; neither Q-M8-6 nor Q-M8-8 decides it | Test (judge §U) | Fixed (`9995744`); recorded set `066f6a8`; passes | None | No |
| CI `71d05be` V-S5 seed 48: a mutated proposal validated | None: the mutation wrote the prompt's own batch (9/9), so the reply was correct; the core rejects another batch (E-CHK-BATCH) | Test (judge §X) | Fixed (`2d52c73`); V-S5 225/225 on two seeds | None | No |
| CI `ff6126c` V-O session 199: rowThing for a type accepted on one of two replies with a t1 | None: the page was right (R-S39 Construction); also so on `c00482d7`. Y-Q1 (split order under F3) is with Aaron, non-blocking | Test (judge §Y) | Fixed (`7c194a3`); recorded set `ff6126c`; passes | None | No |
| **J-M8-10** (judge §AA). The Merge dialog was taller than a small viewport, so Merge could not be reached | The merge could not be confirmed in a short window | Product | **Fixed** (builder §22.1): the dialog scrolls within the viewport; Merge reachable at five viewports (judge §AC, §AE) | None | No (fixed) |
| **J-M8-11** (judge §AA). The structure caption said `Planned structure` when every field was selected, if one was carried and reconsidered | The caption understated a structure ready to save | Product | **Fixed** (builder §22.1); judge §AC, §AE | None | No (fixed) |
| **Q-AA-1** (judge §AA). A known thing's line in the structure carried `Known from the previous SDD` in its text | Text form only | Settled by the orchestrator by the existing contract: the line is exactly `{label} ({class})`, `thing-known` its own element | **Fixed** (builder §22.2); judge §AC | None | No (fixed) |
| **J-M8-12** (judge §AC). The same in a merge's details: the merged-away known thing's line held `Known from the previous SDD` as unquoted text | Text form only | Product | **Fixed** (builder §22.3); CI `1f1e129` V-O3 300/300; judge §AE | None | No (fixed) |
| **J-M8-13** (CI `2ed987e`, judge §AD). Where two fields share a name, the merge status, the not-ready text and the dialog's effect quoted `{type}'s {name}` as one quoted element; the field node quotes the two names apart | Quoting only (RV-O1: the page's `'s ` is not part of an artifact's value) | Product | **Fixed** (builder §22.4); CI `1f1e129` V-O3 300/300; judge §AE | None | No (fixed) |
| **J-M8-14** (CI `1f1e129` session 268, judge §AE). After splits move away the accepted attributes that made two things resolve, merging them leaves the undecided attributes about the merged thing without a Relation chooser, though CV-O2 judges the survivor before splits and R-S39 rule (4) keeps a thing that is no type's referent | A relation could not be chosen for those attributes until the merge was undone | Product. Present on `15a1e422` too; not reached by U1–U5 | **Fixed** (builder §22.5): the chooser judges the survivor before splits, as CV-O2 says; recorded set `1f1e129` passes (judge §AF) | None | No (fixed) |
| **J-M8-15** (judge §AF, fresh draw `judge-af-2e6bb806` session 22). A known thing named again by an accepted mapping, while a later reply has new things whose first evidence is the same key: the known thing's `E-ACC-UNCONFIRMED` save-check row is shown on the later reply's t1 block instead of the known thing's own block (RV-O4) | The refusal is right; it is shown on the wrong block, which names another class | Product. Present on `15a1e422` too; not on the walkthrough's path | **Fixed** (builder §22.6, page `d4084a38`): the judge's independent scene (§AH) fails on `2e6bb806` and `15a1e422` and passes on `d4084a38` and `5826d9b0` (§AI, §AK) | None | No (fixed) |
| **J-M8-16** (CI `26208d3` session 180, judge §AJ). A merge's field order placed a carried, not reconsidered item by a reply's `about` instead of the proposal shown for it, its carried record (CV-O2 *Order*) | The merged block's fields were listed out of order | Product. Present on `2e6bb806`; outside U1–U5 (needs a previous SDD and a merge holding a carried item) | **Fixed** (builder §22.7, page `5826d9b0`); the judge's scene fails on `d4084a38` and `2e6bb806` and passes on `5826d9b0`; recorded set `26208d3` passes (§AK) | None | No (fixed) |
| **J-M8-17** (CI `26208d3` session 266, judge §AJ). A split's new thing whose key a known thing holds took that known thing's save-check row (RV-O4, R-S39 *Keys*); the J-M8-15 family | The refusal was shown on the split block, not the known thing's | Product. Present on `2e6bb806` and `15a1e422`; outside U1–U5 (needs a known thing holding the split's key) | **Fixed** (builder §22.7): the page keys a split `#n` as the save does; the judge's scene passes on `5826d9b0` (§AK) | None | No (fixed) |
| ~~J-M8-18~~ **withdrawn** (judge §AO AO-F1, fresh draw `judge-ao-5826d9b0` session 103) | None: the page was right. The Split was made on the known thing K's own block, so its clear names K's key, as made (third settlement T2); the harness took the relabelled `Split from t4` block for the thing split. Shown by the page's exported acts and the clicks in `judge-ap/j-m8-18/` (judge `83cca0d`); the builder could not reproduce it either | Test (judge §AP) | Fixed in the harness; T2's own case added to H-O1 (passes on `ff4167b8`) | None | No |
| ~~J-M8-19~~ **withdrawn** (judge §AP (c), §AQ; e.g. CI set `2ed987e` session 237 phase 2). A merge of two known things reopens a carried attribute (`Open after the merge: …`); Reject thing on the type then shows it `Reconsidering…` with no act | None: the page follows the text. Reject thing rejects the type, so its thing is not written and the merge's survivor is no longer determined; CV-O3's S5 rule says an item under an undetermined merge is not reopened and keeps its carried text. No decision of the item changed, so no act is due, and Reject thing did not reach it (S10). Builder §24; settled by the orchestrator as A (as built), by the text | Test (judge §AR) | Harness to follow S5 after Reject thing | None | No |
| Final run on `ff4167b8` (judge §AP, §AQ; CI `e9ec9ee` release verification, 93 violations): (a) cross-section merges, now offered under S2 A, break J-M6-6 C, Q-M7-1 A and Q-M7-3 B; (b) a split shows `about — (—)` for a carried attribute about record or null; T1 and S9 cases | (a) a second block for a thing; (b) an undefined text | (a) Spec scope: **S2 reversed to B** by the orchestrator (fourth settlement V1, 2026-12-21), **accepted by the registrar 2026-12-21**: Merge with… offers its own section's things and the known things, as before; cross-section merges are a deferred capability. (b) **Product, a page defect** on `ff4167b8` (an undefined text): fixed in `19c068c2` by the fourth settlement V2 (not reopened; carried text kept; save refused), accepted by the registrar 2026-12-21; the V2 checks fail on `ff4167b8` and pass on `19c068c2` (judge §AR). T1/S9: Test (judge §AQ) | Builder round 19; judge's harness fixes | None | (a) No, once reverted |
| CI `7a63e30` V-O session 176 (Q-M7-1 A) | None: the page was right. After a merge, two `Split from K` blocks stand; clearing one leaves the other, which is another standing split | Test (judge §AL); the same on `2e6bb806` and `d4084a38` | Fixed; recorded set `7a63e30`; passes | None | No |
| CI `9d11691` V-O sessions 230 and 274 | None: the page was right. 230: a later reply proposes a split-away attribute about its own new thing, and the page shows it there (R-S39 *Split*, CV-O2 *currently about*); the harness wanted it in a `Split from` block. 274: focus lost after Enter on a thing node on the busy runner; not reproduced locally in 15 runs, including with the CPU slowed 8× | Test (judge §AM); 230 the same on `2e6bb806` | Fixed; recorded set `9d11691`; passes. 274 is classified on evidence that does not reproduce it: if it recurs, the judge looks at the page again. Raised AM-Q1 | None | No |
| CI `aa968a3` V-O session 123 (J-M6-6 C) | None: a merge chain across sections linked through the earlier merge's other thing, which K-Q2 leaves open; the same on `15a1e422` | Test (judge §AG) | Fixed; recorded set `aa968a3`; passes | None | No |
| CI `bf82236` V-O sessions 48 and 123 | None: the page was right (48: a moved attribute proposed `about: record` names no thing, R-S37; 123: a Confirm assessed cleared on the survivor's block stays cleared). Both the same on `15a1e422` | Test (judge §AF) | Fixed; recorded set `bf82236`; passes | None | No |
| Judge §AF H-O1 E-O2 (paste to rows 1069 ms against 1 s) | None: run while about ten browsers ran; alone, three of three pass | Machine load | None | None | No |
| CI `1f1e129` V-O sessions 56 and 170 | None: the page was right (56: the harness checked before its model recorded Accept all; 170: Reject thing's reconsidered form on a carried type no reply covers, Q-M8-8) | Test (judge §AE) | Fixed; recorded set `1f1e129`; passes | None | No |
| CI `5046335` V-O session 40 (J-M6-6 C) | None: a merge chain across sections, which K-Q2 leaves open; the same on `15a1e422` | Test (judge §AB) | Fixed; pinned | None | No |
| Observation (U4, after both acceptances): a merge is saved under its survivor's key **and label**. On U4's path the survivor is t2, so the saved organization is labelled `the cost center an organization is charged to` | Possibly surprising; it is what R-S39 requires (the survivor keeps its key, class and label) | Semantics, outside UAT-3's scope | **Backlog** (registrar, 2026-12-20): merge-label editing | None | No |
| J-M8-1 to J-M8-5 (this round's page defects) | Wrong blocks, a wrong merge key in a note, and a misdirected link. None lost a decision or changed a saved SDD | Product | All fixed, each with a regression | None | No (fixed) |

### Open questions

| Issue | User impact | Type | Next action | UAT impact | Release blocker |
|---|---|---|---|---|---|
| Q-M8-3. A rejected type and several replies: the save takes every supplied reply's proposal of it into account (refusal E-ACC-ABOUT) | Changes whether a save is refused | Spec: **for Aaron** (§3) | **Decided 2026-12-20: A** (`registrar-direction-2026-12-20b.md`); in R-S39 and W-CS6-Δ107, W-PRO1-Δ38; the page already does A | None | Text only |
| Q-M8-4. A type's current `referentClass` and its effective referent | Which relations the chooser offers while a reconsidered type waits | Spec: **for Aaron** | **Decided 2026-12-20: A**; W-PRO8-Δ36; builder §23 | None | No |
| Q-M8-6. Which carried attributes Reject thing reaches when a reply moves one to another thing | Today Reject thing can overturn an accept the person made on another reply | Spec: **for Aaron** | **Decided 2026-12-20: C**, preserving an explicit acceptance that maps the attribute to another thing; a new proposal alone does not replace a carried acceptance. W-PRO8-Δ31, Δ32; builder §23 | None | **Yes**, until decided and built |
| Q-M8-7. A known thing merged in two sections: where its confirmation and acts are shown | Today one confirmation shows in two sections, each with its own Clear decision | Spec: **for Aaron** | **Decided 2026-12-20: A**; W-PRO8-Δ37 and the judge's confirmation scene; builder §23 | None | No: placement only, and the save is the same |
| Q-M8-8. Whether Reject thing's (a) and (c) reach through a merge | Changes which decisions Reject thing makes | Spec: **for Aaron** | **Decided 2026-12-20: A** (as built); W-PRO8-Δ38 | None | No |
| Q-M8-13. A carried item that a merge reopens: the save writes it open, while the page still says the carried acceptance will be saved | The page's text disagrees with the saved result | Spec: **for Aaron** | **Decided 2026-12-20: A, merges and splits**: shown as saved open, counted for Build prompt, restored by undo with no new decision, no attribution invented. W-PRO8-Δ33, Δ34; builder §23 | Rare, outside the walkthrough | **Yes**, as it bears on a user's decision. Option A is a text change |
| P-Q1. A merge is cleared while a split that moved an attribute of the other thing still stands. The page shows the attribute back on its own block. But the save is refused (E-ACC-THING-ACT) until the split is cleared | A save is refused with no visible cause; the person recovers by clearing the split | Spec: **for Aaron** | **Decided 2026-12-20**: Undo merge disabled while a dependent split stands, with a text directing to that split. W-PRO8-Δ35; builder §23 | Outside the walkthrough | No: nothing is lost or written wrongly. Fix before release |
| P-Q2. A split known thing is merged away. A later section sometimes shows the moved attributes on the merged-away thing's block, and sometimes in a `Split from` pointer block (31 and 19 times on one seed) | Inconsistent layout | Spec, routine | Take the `Split from` pointer block (the judge's recommendation); a small page change | Outside the walkthrough | No |
| Q-M8-1. Which key a refusal names when both merge references are unresolved | The wording of a refusal | Spec, routine | Take A | None | No |
| Q-M8-2. Which block shows a merge whose survivor is another thing; chain pointers | Layout | Spec, routine | Take A, A2 (as the page does) | None | No |
| Q-M8-5. Pointer wording for a known key merged away | Wording | Spec, routine | Keep (A) | None | No |
| Q-M8-9. Own times in V-S9's default-time set | None: a test input | Test, routine | Take A (generator) | None | No |
| Q-M8-10. The section of a reply whose items are all accepted on an earlier reply | Layout and text | Spec, routine | Write the page's current behaviour into the text | None | No |
| Q-M8-11. Which thing `Split from {id}` names after a later merge | Wording | Spec, routine | Take A (as built) | None | No |
| Q-M8-12. An earlier section's block for a known thing merged later: (i) its text, (ii) where its confirmation shows | Layout | Spec, routine | Take (i) A and (ii) A2 (as the page does); fix the link text above | None | No |
| AM-Q1. A known thing is split in one reply; a later reply proposes a moved attribute about its own new thing. Should the later section show the attribute in a `Split from` block, or on the reply's thing (as the page does)? | Layout only; nothing saved changes | Spec, routine (judge §AM) | **Backlog** (registrar, 2026-12-20, nonblocking presentation). It now also covers AR-Q1, where the moved attribute is reopened and the split still moves it: `Split from {thing}` is the more coherent answer once AM-Q1 is taken up | Outside the walkthrough | No |
| AR-Q1 (judge §AR; CI `9d11691` session 230). A split of a known thing reopens a carried attribute (since S3 Reject thing does not reach it), and a later reply puts it about its own new thing. CV-O2 (ii) would show it in `Split from {thing}`; the placement rule shows it on the reply's thing, as the page does | Layout only; nothing saved changes (S10: written `open`, about no thing) | Spec (spec delegate, fifth settlement) | **Settled B by the orchestrator (W1), accepted by the registrar 2026-12-21.** Shown on the reply's thing, with its `Open after the split: …` text; CV-O2 (ii) narrowed; W-PRO8-Δ39. A is the recorded alternative, with AM-Q1 in the backlog | Outside the walkthrough | No |
| Judge AR fresh draw `judge-ar-19c068c2` session 113: after Confirm assessed on t1 and on t2, a merge of t1 and t2, Reject thing and Clear decision, the merged block shows t1's earlier confirmation again | None: the page was right (CV-O2 *Confirm assessed*: one act per thing, the latest; *Merge with…*: the survivor's block holds any confirmation of either thing). The same on `5826d9b0` and `ff4167b8` | Test (judge §AS) | Harness-model defect, fixed (the harness kept one confirmation per block); passes | None | No |
| Spec gap (spec delegate, second settlement S1, 2026-12-20). A covered carried attribute whose carried record is about another thing is shown in the reply's block, so **Split…** lists it there; splitting it makes the save refuse E-ACC-THING-ACT (SDD R-S39: a split's attributes are about the thing being written). No scene reaches it | The save refuses with its stated reason; nothing wrong is saved | Spec | **Backlog**, nonblocking: the refusal is shown and nothing is written | Outside the walkthrough | No |
| O-Q1. Two splits of one thing in one section leave two identical empty `Split from` blocks | It is unclear which split each Clear decision undoes | Spec, routine | Record it as a known issue. Option A (name the moved attributes) after UAT | Rare; outside the walkthrough | No |

"Take" means: written into the text by the spec delegate, then admitted or judged by the judge. Where the page already
behaves that way, no page change follows.

## 2. Routine choices made under the existing rulings

The rows marked routine choose the page's current behaviour wherever the text and earlier rulings allow it. This keeps
the candidate stable.

- **Exception: Q-M8-12 (ii).** The spec delegate had recommended A1. I recommend A2 instead, which is what the page
  does. The saved SDD is the same either way, and A2 needs only the link-text fix.
- **To change any of these**, say so. Each changes only wording or placement.

## 3. One consolidated recommendation for Aaron

These seven questions change what a save does, or what the page says will be saved.

| Question | Recommendation | Why |
|---|---|---|
| Q-M8-3 | A: keep, and state it in R-S39 | It refuses a save rather than writing a thing that another reply proposed for a rejected type |
| Q-M8-4 | A: one rule (the effective referent) | Two rules for one thing confuse |
| Q-M8-6 | C: Reject thing reaches exactly the carried attributes that would otherwise make the save refuse | It keeps Reject thing's promise that the save can proceed |
| Q-M8-7 | A: shown where made | A known thing is one thing in every section |
| Q-M8-8 | A: (a) and (c) reach through a merge | The merged thing is one thing in the save |
| Q-M8-13 | A: keep the save as it is. While the merge stands, the item says it will be saved open | The page then says what the save does. Re-pointing (C) would record an acceptance nobody made |
| P-Q1 | While a split that moved the other thing's attribute stands, the merge's Clear decision is disabled, and the page says why | The save is never refused without a visible cause, and no decision is dropped silently |

What the current page does, from the builder's read-only check of `7090d96` (reading only, no run):

| Question | Page today | Change to follow the recommendation |
|---|---|---|
| Q-M8-3 | A (the CLI as built) | none |
| Q-M8-4 | B: the domain is not judged while a reconsidered type waits for a reply | small (one condition) |
| Q-M8-6 | A: Reject thing on T also replaces an accept made on a reply that puts the attribute about another thing | small (about 10 lines), plus one new test for each of the two states |
| Q-M8-7 | neither: the acts follow A, but the confirmation shows on every such block (J-M8-5's state: in both sections) | small to medium |
| Q-M8-8 | A | none |
| Q-M8-13 | A for the save; the item's text is missing | small (text) |

**Effect on the UAT candidate:**
- Taking all six recommendations means one builder round: Q-M8-4, Q-M8-6, Q-M8-7 and Q-M8-13, plus the link text in §1.
- None of these cases is reached by the UAT walkthrough. UAT can start on `7872cf8a` and does not wait for these
  decisions.
- The replacement candidate repeats no walkthrough check.

**Q-M8-6 matters most for the result of a user's decisions.** On today's page, **Reject thing** can overturn an
accept the person made on another reply. Under C it cannot. I recommend C, and I recommend treating today's
behaviour as a release blocker.

## 4. Remaining-work baseline and route to the UAT candidate

**Finished:**
- the review's corrections (Q-M7-1/2/3, Reject thing across sections, the merge-key texts, V-S9 reproducibility,
  relation clearing);
- five page defects, fixed with regressions;
- 29 of 29 mutants caught: the original 28, plus p15 for J-M8-5;
- full local gates on page `7872cf8a` (Task P, final harness):
  - runner 641/0, H-O1 102/102, H-O3 19/19, V-S1 browser 441/441;
  - H-S1 on the host: exit 0, with V-S9 fixed-seed, default-time and replay sets;
  - every recorded failure set: 0 failures;
  - a fresh seed: 300/300;
- GitHub acceptance passed on `05d260d`.

**Remaining before the UAT candidate:**

| Step | Who | Estimate |
|---|---|---|
| 1. Classify `m8-p-a` session 25; publish the versioned acceptance seed set (version 1) | judge | **done**: a test defect; seed set v1 in `m8/judge.md` P5 (harness `58eb124`) |
| 2a. Merge the judge's harness, then run both GitHub workflows on a commit whose page is still `7872cf8a` | orchestrator | **done** on `116cde0`: acceptance passed; release verify 608/0; browser properties failed in one session (152), classified as J-M8-6 (not a blocker) and a harness clause (fixed) |
| 2b. (Not needed: session 25 was not a page defect) | | |
| 3. The UAT pack: a 20–30 minute walkthrough guide and a one-page results form, fixed to that page | orchestrator | **done**: `m8/V3-UAT.md` (U1–U4), rewritten for Edge's project mode with two prepared projects (`2b7d4c4`); launch and U1–U4 run in Edge 159 |

**The UAT candidate is ready (2026-12-16):** page `7872cf8a`, pack `dist\sdd-v3-uat-7872cf8a\` (25 files plus
`SHA256SUMS.txt`), working projects in `C:\Users\aaron\SDD-v3-UAT\`. Its known issues are the guide's list.

The candidate stays fixed during the sitting.

**After UAT, toward the release recommendation:**
- Aaron's decisions on §3.
- The spec text for the routine dispositions.
- The two small text changes (Q-M8-13, the link text of J-M8-6), and observation B's layout fix.
- A replacement candidate, naming exactly which UAT checks need repeating. For those text changes, that is none of
  the walkthrough's checks. Observation B's fix touches U3 step 4 (where the notice shows) only.
- The full gates and both workflows on the replacement.

Estimate: 1–1.5 days after Aaron's decisions.

**Uncertainties:**
- Every n = 300 fresh-seed run this round found something:
  - mostly test defects;
  - five page defects, each in multi-reply chains of merges, splits and confirmations.

  Further random testing may find more of that kind.
- The judge's usage limit stopped it once (2026-12-16, overnight).
- Release verification passed for the first time on v3 (`9c48972`, 2026-12-17). Each new fresh seed may still find a multi-reply case.
- Q-M8-12 (ii) A2's wording mentions a confirmation pointer on the earlier reply's block; the page shows the merged-from note and Go to the merge there. Routine: the spec text states the page's behaviour (builder §19).
- §3's recommendations mean one builder round (Q-M8-4, Q-M8-6, Q-M8-7 and Q-M8-13, observation B). That round
  repeats the affected checks, then the full gates and both workflows. Estimate: 1–1.5 days after the decisions.

## 5. Gates for the release recommendation

- **Technical:**
  - runner, H-O1, H-O3, H-S1 (host and container);
  - V-S1 browser;
  - V-O on the versioned seed set (now version 2: the 13 v1 sets plus `116cde0`) plus a fresh seed;
  - both GitHub workflows green on the release commit.
- **Blocking defects resolved:** none lose decisions, misattribute acts, or write incorrect accepted output.
- **UAT:** findings addressed or explicitly accepted.
- **Approval:** the registrar's.
