# prop-009 (draft): correcting a decision

| | |
|---|---|
| **From** | SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar and product owner) |
| **For** | The registrar: the record of the direction, and the design the rc.3 build follows |
| **Answers** | The save-and-reopen check of 2026-12-11 ([`PILOT-RESULT.md`](../../../project/PILOT-RESULT.md#the-save-and-reopen-check-2026-12-11)) |
| **Baseline read** | SDD `main` at `ebad494`: service spec v0.8, operator spec v0.9, release candidate v2.0.0-rc.2 (`src/` and `site/` identical to the tag), work format `sdd-work/2` |
| **Status** | **Closed out for merge approval**, 2026-12-20, under the registrar's direction of that day ([`registrar-direction-2026-12-20.md`](registrar-direction-2026-12-20.md)): check 7 steps 3 and 4 (**Go to** and the notice clearing) verified automatically on `47a82a54…`, not by hand; GitHub acceptance and release verification pass; one CI checkout fix ([`VERIFICATION.md`](VERIFICATION.md)). Merge and release approval are held. Earlier: **Hand check partly passed**, 2026-12-12: on `47a82a54…` the registrar confirmed the refusal's reason is visible and clear beside **Save SDD** (check 7 steps 1 and 2); the **Go to** link and the notice clearing (steps 3 and 4) remain unconfirmed by hand ([`RC3-CHECK.md`](../../../project/RC3-CHECK.md)). Merge and release approval are held. Earlier: **revised on the registrar's review of the save explanation and returned a fourth time**, 2026-12-12: the notice beside **Save SDD** gives the refusal's reason, with class labels; **New SDD from this** with no version of its schema is tested (W-PRJ-Δ14), and a defect it found is fixed; the registrar's hand passes on `097f947d…` are recorded and check 7 is open ([`VERIFICATION.md`](VERIFICATION.md)). Merge and release approval are held. Earlier: **revised on the registrar's UX review and returned a third time**, 2026-12-12: a refused save is explained beside **Save SDD** with a link to the item; **New SDD from this** and **Rerun from current SDD** reach the same draft; a note says Reconsider leads to a replacement prompt; the refused-save notice goes at a checked reply or an opened file (the judge's V-O3 finding); the tests performed by hand are recorded as such ([`VERIFICATION.md`](VERIFICATION.md)). Merge and release approval are held. Earlier: **revised on the registrar's review and returned again**, 2026-12-12: the review found a save that discarded an explicit acceptance and a CheckReport schema that refused NSC keys; both are fixed and verified (§4.2, [`VERIFICATION.md`](VERIFICATION.md)). Earlier: **built and returned for review**, 2026-12-11: rc.3 is built on this branch and verified ([`VERIFICATION.md`](VERIFICATION.md)); it waits for the registrar's review and hands-on check before merging. **Draft 2**, 2026-12-11. The registrar reviewed Draft 1 and directed **option B**: P1 and P2 for v2.0.0-rc.3, with the rulings in §2. This draft records them and the gap reproduction (§1.2), and states the design the build follows (§3, §4). Final release approval stays held until the correction workflow passes review. P3 is assessed separately (§6) |

## 0. In one paragraph

The save-and-reopen check showed that decisions persist, including a mistaken one, and that the page cannot then
reconsider it. P1 lets a reviewer **reconsider** an accepted mapping after reopening; P2 lets a reviewer **clear** a
decision before saving. While designing P1 we found, and have now reproduced, a gap in C-S6: it can save an SDD in
which a relation fails its domain or range against the referent classes that SDD finally holds. New rule R-S35 closes
it, and P1 is not enabled without it. rc.3 writes `sddVersion` 3 and keeps application version 2.0.0; its new acts are
written in work format `sdd-work/3`; committed `sdd-work/2` reviews replay with the rc.2 engine, pinned.

## 1. What the page and the engine do today (verified)

### 1.1 The page

| | Today | Where |
|---|---|---|
| Before saving, change a decision | Accept and Reject stay on a decided item; pressing the other replaces the decision | `site/app.mjs` `itemEl`; CV-O2 ("changeable until saved") |
| Before saving, clear a decision | Not possible. A rejected and an undecided mapping both end in `open`, so the saved SDD is the same, but the page and the review details say "Rejected" | `site/session.mjs` `decide` |
| After reopening, reconsider an accepted mapping | Not possible. A carried mapping is decided and has no buttons. An item is decidable only when a validated reply covers it, and the page's prompts cover open keys only | `site/session.mjs` `items`, `openKeys`, `buildPromptSet` |
| The engine, given a reply that covers a carried key | A decision on that key replaces the carried record; every other carried record is kept byte for byte (R-S17; R-S18 "only decided keys change state"). Shown on the witness fixtures: **Reject** `at:Organization/Name` over `minimal/sdd.jsonld` moves it to `open` and leaves the other two records identical | `src/core/accept.mjs` step 5 |
| Review history in the single-file page | None is kept. Only project mode has a work file and **Export review details** | `site/project-view.mjs` `exportReview` |

### 1.2 The C-S6 gap, reproduced

[`aids/cs6-gap-repro.py`](aids/cs6-gap-repro.py) runs the rc.2 CLI on the public `full` witness fixtures; its output
is [`aids/cs6-gap-repro.out.txt`](aids/cs6-gap-repro.out.txt). In both cases `sdd accept` exits 0 and writes an SDD
whose containment `continuant part of` needs a continuant container, while the SDD's own `ot:Server` is a process.

- **Case A, decisions across batches (no previous SDD).** Batch 1's reply classes `ot:Server` as a process; batch 2's
  reply has `ct:ot:Hard Drive` as `continuant part of`. C-S4 checks each reply alone, so batch 2 only warns
  W-CHK-RANGE-UNRESOLVED (its container is in batch 1). C-S6 checks nothing across replies.
- **Case B, a type decided again over a previous SDD.** A reply covering only `ot:Server`, accepted over the witness
  `full/sdd.jsonld`: both containments of Server are carried byte for byte, and both now fail. The next rerun (R-S17
  R6) reopens them, but the invalid SDD has already been written and can be passed on.

The same path is open in the page today whenever a reply covers a carried type, and P1 would make it the normal path.
**So R-S35 (§3.1) is part of rc.3, and P1 is not enabled without it.**

## 2. The registrar's direction (2026-12-11)

1. **Option B.** P1 (reconsider) and P2 (clear) for rc.3, as requirements arising from observed usability gaps. P3 is
   assessed separately.
2. **A reconsidered record type** also reconsiders its connected references and containments. Attributes stay as they
   are unless another dependency rule requires otherwise (R-S17's R3 and R4 already apply on a rerun).
3. **Before saving,** relations are checked against the **final accepted referent classes**, including decisions made
   across batches. No workflow may save the invalid state the gap shows.
4. **Clear** removes the current session's decision. Where that restores a carried acceptance, the page says
   explicitly that the earlier acceptance is what will be saved.
5. **Compatibility.** The new acts are written in `sdd-work/3`. Unchanged replay is proved with frozen historical
   drafts and committed reviews, rc.2's among them.
6. **History.** Earlier SDDs and decisions stay intact. Withdrawals are recorded in the review details, and
   single-file users are told how to keep or export them.
7. **Authorship.** The documents say that the checks validate the pasted proposal and do not authenticate its
   authorship.
8. **Versions.** rc.3 is a candidate for application **v2.0.0** and still writes **`sddVersion` 3**. prop-008 is
   application **v3.0.0** and writes the coordinated **`sddVersion` 4**. P3 must not publish a format of its own called
   version 4: it may join prop-008's version 4 only through an approved amendment before that format is final, and an
   incompatible addition after that needs another format version. Under P3, the same expert may propose and accept,
   with authorship and acceptance recorded separately.
9. **Review before merge.** Generator, builder and judge stay separate. The return includes the verification
   evidence and the historical replay results. rc.3's check is scripted public-fixture checks plus the registrar's
   hands-on check, recording that the partner did not test this candidate.

## 3. Service: SDD-service v0.8.1

### 3.1 R-S35: relations hold in the SDD written

Before writing, C-S6 checks every reference and containment mapping of the SDD it would write, accepted in this act
or carried, whose relation is not `sdd:NoRelation`, by R-S8's domain and range rule against the `referentClass` of the
two connected types **in that same SDD**: the final accepted referent classes, whichever act, batch or report each
came from. A connected type with no mapping in that SDD is not checked (R-S8's unresolved case). If any check fails,
C-S6 refuses with **E-ACC-RANGE**: nothing is written; `key` is the first failing key in code-unit order, and the message
names the relation, the side and the type. The refusal does not choose between the relation and the type; the person
does, by deciding again.

- R-S17's carry rule is unchanged: carry is decided against the types *as carried*; R-S35 judges the SDD as written.
- No witness SDD changes. Every existing witness passes R-S35 (the script's baseline line).

### 3.2 Witnesses (issued by the reference generator)

| Witness | Inputs | Expected |
|---|---|---|
| **W-CS6-Δ16** (one factor: decisions across batches; case A) | `full/` skeleton and inventory; new `full/proposal-batch1-process.txt` (batch 1/2: `proposal-valid.txt`'s batch-1 mappings, `ot:Server`'s `referentClass` `bfo:BFO_0000015`, `ct:ot:Blade Server`'s relation `sdd:NoRelation`) with its report `full/check-report-batch1-process.jsonld` (validated); W-CS4's batch-2 pair; every slot accepted | exit 1, `{"code": "E-ACC-RANGE", "key": "ct:ot:Hard Drive"}`, no SDD |
| **W-CS6-Δ17** (one factor: a type decided again over a previous SDD; case B) | `--previous full/sdd.jsonld`; new `full/prompt-server.txt` (`--keys ["ot:Server"]`), `full/proposal-server-process.txt` (Server's mapping, `referentClass` `bfo:BFO_0000015`), `full/check-report-server-process.jsonld`; accept `ot:Server` | exit 1, `{"code": "E-ACC-RANGE", "key": "ct:ot:Blade Server"}`, no SDD |
| **W-CS6-Δ18** (one factor: deciding the connected relations too) | as Δ17, but the prompt, proposal and report cover `ot:Server`, `ct:ot:Blade Server` and `ct:ot:Hard Drive` (`full/prompt-server-ct.txt`, `full/proposal-server-ct.txt` with both relations `sdd:NoRelation`, `full/check-report-server-ct.jsonld`); accept Server, reject both containments | exit 0, `full/sdd-server-reconsidered.jsonld`: Server's new record; both containment keys in `open`; every other mapping byte-identical to `full/sdd.jsonld`'s |
| **W-CS6-Δ19** (one factor: rejecting a carried mapping; P1) | `--previous minimal/sdd.jsonld`; W-CS4-N's report and paste; decisions: reject `at:Organization/Name` | exit 0, `minimal/sdd-withdrawn.jsonld`: `open` = `["at:Organization/Name"]`; the other two mappings byte-identical to `minimal/sdd.jsonld`'s |
| **W-CS6-Δ20** (one factor: accepting a carried mapping again; P1) | `--previous minimal/sdd.jsonld`; new `minimal/prompt-name.txt` (`--keys ["at:Organization/Name"]`), `minimal/proposal-name.txt`, `minimal/check-report-name.jsonld`; accept Name as "Dana" | exit 0, `minimal/sdd-name-reaccepted.jsonld`: Name's new record; the other two byte-identical |

V-S5 (the C-S6 properties) gains: every SDD C-S6 writes passes R-S35, and every refusal names a failing key.

## 4. Page: SDD-operator v0.10

### 4.1 Acts (CV-O2)

- **Reconsider** on a carried item.
  - The item reads `Reconsidering. The acceptance by {name} from the previous SDD is what will be saved unless you
    decide again.`
  - Its key counts as open for **Build prompt**, so the next prompt includes it.
  - Reconsidering a **type** also reconsiders every carried reference and containment that connects it (as owner,
    target, child or container). Its attributes are not reconsidered.
  - **Keep as carried** undoes Reconsider on an item that has no decision in this session.
- **Clear decision** on an item decided in this session removes that decision. **Accept all N validated** counts the
  item again.
  - On a carried item, the item then reads `Carried. The acceptance by {name} from the previous SDD is what will be
    saved.`
  - On any other item, it reads `undecided`.
- A reconsidered item that a validated reply covers shows that reply's proposal and **Accept** and **Reject**, as
  today:
  - **Accept** writes a new acceptance record;
  - **Reject** leaves its key in `open`;
  - no decision keeps the carried record byte for byte.
- If prompts were built before a Reconsider act, the page says `The prompts no longer cover every open item. Build
  them again.`

### 4.2 Saving (CV-O3)

- Before saving, the page applies R-S35 to the SDD it would save. On a failure, it saves nothing and shows the
  refusal as a problem row (RV-O4) on the failing item, as for any C-S6 refusal.
- In the single-file page, **Export review details** sits beside **Save SDD**. It downloads the session's prompts,
  replies, check reports and, new, the acts (format `sdd-relay-material/2`), including every Reconsider and Clear
  act with its name and time. Project mode's export gains the acts too.
- After a save in which a carried acceptance was withdrawn, the page says `The SDD does not record withdrawals. Keep
  the review details: Export review details.` In project mode they are kept in the project.
- *(Registrar's review, 2026-12-12.)* **The saved SDD records the decisions held.** The page applies each decision with
  its own reply, name and time, one C-S6 act per group. A step's carry judged a relation accepted earlier against
  the types as they stood in the previous step's SDD, so a relation accepted before a later decision on a type it
  connects was moved to `open`, though the page showed it accepted. Type decisions are now applied first. The SDD
  built is then compared with the decisions held, and any difference refuses the save, with nothing written and the
  session unchanged: `This save would not record your decisions as made, on {key}. Nothing was saved, and your
  decisions are kept.` Scenes W-PRO1-Δ14 and Δ15; V-O1 extended.

### 4.3 Work format and replay

| Format | Written by | Replayed by | Resumed |
|---|---|---|---|
| `sdd-work/1` | v1.2.x | v1.2.0's engine, pinned (as today) | no (as today) |
| `sdd-work/2` | v2.0.0-rc.1 and rc.2 | **rc.2's engine and resources, pinned** in `vendor/sdd-v2.0.0-rc.2/` | yes, by the current engine; the file becomes `sdd-work/3` at its first write, its earlier acts unchanged |
| `sdd-work/3` | rc.3 and later | the current engine | yes |

- A format names the engine that wrote it, so a committed rc.2 review always rebuilds by rc.2's rules, whatever rc.3
  changes.
- An older page lists no `sdd-work/3` file, rather than failing on an act it does not know.

### 4.4 Scenes (H-O1, H-O3; written by the judge)

New scenes, W-PRO1-Δ9 to Δ13 and W-PRJ-Δ7 to Δ9:
- reconsider, reply, and each of no decision, Accept and Reject (AC1);
- reconsidering a type brings its containments (`full/`);
- Clear on a fresh item and on a carried one (the text above);
- an E-ACC-RANGE refusal in the page;
- the single-file export;
- replay of the frozen projects (§5).

G2's carried-mapping sessions gain Reconsider and Clear acts. V-O1 is extended so that every carried record the acts
did not touch is byte-identical (AC3).

## 5. Acceptance conditions and how they are shown

| | Condition | Evidence |
|---|---|---|
| **AC1** | A reconsidered mapping enters an SDD only by an Accept on a validated proposal that covers it, with a new acceptance record | W-CS6-Δ18–Δ20; scenes W-PRO1-Δ9–Δ11, W-PRJ-Δ9 |
| **AC2** | Earlier records stay intact: the previous SDD's bytes and project revision, and a work file's earlier acts | Hashes before and after in the scenes; the conversion from `/2` to `/3` keeps every act |
| **AC3** | Unrelated accepted mappings stay byte-identical | V-O1 extended; W-CS6-Δ18's "every other mapping" |
| **AC4** | Saving and reopening keep the resulting state | Scene W-PRO1-Δ11: save, reopen, compare what the page shows (no re-save; OS-11) |
| **AC5** | Replay is unchanged | Scenes W-PRJ-Δ7, W-PRJ-Δ8. **Frozen before any code change**, from the rc.2 code: a project with committed `sdd-work/2` reviews (Jira and contract input, a carried rerun) and unfinished `sdd-work/2` drafts, with the SDD bytes rc.2 saves from each draft; the existing M3 `sdd-work/1` project. rc.3 must rebuild every committed review byte for byte, list every draft with the same counts, and, when an rc.2 draft is resumed with no new act, save the bytes rc.2 saved |
| **AC6** | No workflow saves the gap's state | W-CS6-Δ16, Δ17; scene W-PRO1-Δ13; V-S5 extended |

## 6. P3, assessed separately

As in Draft 1 (an expert's corrected proposal, checked by the existing per-mapping checks and explicitly accepted),
with the registrar's rulings: the same expert may propose and accept, with authorship and acceptance recorded
separately; and P3 joins `sddVersion` 4 only through an approved amendment to prop-008's format before it is final.

**Authorship (documented now, item 7 of §2).** The checks validate the pasted proposal. They do not authenticate who
wrote it: a reply edited before pasting passes the same checks, and the SDD records it as the reply. The known
limitations and the operator spec say so.

## 7. Plan

| Step | Who | What |
|---|---|---|
| 1 | Builder | Freeze the rc.2 projects and drafts (AC5) from the rc.2 code, before any change |
| 2 | SDD (spec) | Service v0.8.1 (R-S35, E-ACC-RANGE, W-CS6-Δ16–Δ20) and operator v0.10 (§4) |
| 3 | Generator | Extend the reference generator from the spec text; issue the new fixtures and witnesses; every earlier witness byte-identical |
| 4 | Judge | `tools/run-witnesses.mjs` for W-CS6-Δ16–Δ20; the scenes and the extended G2, V-O1 and V-S5; the UI contract additions |
| 5 | Builder | R-S35 in `src/core/accept.mjs`; the acts, texts and export in `site/`; `sdd-work/3`; the pinned rc.2 engine; tests |
| 6 | SDD | Every check of PLAN.md; mutant builds; the replay results; the rc.3 page and its hash; the scripted public-fixture check; a guide for the registrar's hands-on check |
| 7 | Registrar | Review, then the merge and the release decision |

## 8. Changes from Draft 1

- Option B chosen; Q2–Q7 settled by the registrar's direction (§2). Q4: withdrawals in the review details.
- The C-S6 gap is reproduced (§1.2). It is broader than Draft 1 said: decisions across batches reach it with no
  previous SDD. It needs a service rule (R-S35), not a page rule alone, so "no service rule change" no longer holds.
- `sdd-work/2` is now replayed by a pinned rc.2 engine (§4.3), so that R-S35 cannot change how a committed rc.2 review
  rebuilds.
- Single-file users get **Export review details**.
