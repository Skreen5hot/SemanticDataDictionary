# prop-009 (draft): correcting a decision

| | |
|---|---|
| **From** | SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar) |
| **For** | The registrar, for review and a scope decision against v2.0.0 |
| **Answers** | The save-and-reopen check of 2026-12-11 ([`PILOT-RESULT.md`](../../../project/PILOT-RESULT.md#the-save-and-reopen-check-2026-12-11)) and the registrar's direction the same day: bring back a focused correction-workflow proposal, recovery from a mistaken acceptance first |
| **Baseline read** | SDD `main` at `ebad494`: service spec v0.8, operator spec v0.9, release candidate v2.0.0-rc.2 (page `8f805ee9…f836`), work format `sdd-work/2` |
| **Status** | **Draft 1**, 2026-12-11. Nothing is implemented. Final release approval is held for the scope decision (§6). Separate from prop-008, which changes what a mapping says; this proposal changes only how a person corrects a decision |

## 0. In one paragraph

The check showed that decisions persist, including a mistaken one. Once saved, a mistaken acceptance cannot be
recovered in the page. When the SDD is reopened, every accepted mapping is carried and shows no Accept or Reject. A
new prompt never includes a carried mapping, so no reply can cover it. The only way out is to review every item
again without the previous SDD, which also redoes the decisions that were right. The engine already supports the
recovery: a decision on a carried key, covered by a validated reply, replaces the carried record, and every other
record stays as it was. We confirmed this on the witness fixtures (§1). The page is missing a way to put a carried
mapping back in front of the LLM. This proposal adds that (P1), a way to return a decision to undecided before
saving (P2), and, assessed separately, an expert's own corrected proposal (P3). P1 and P2 change the page and the
operator spec only. P3 changes the SDD format.

## 1. What the page does today (verified)

| | Today | Where |
|---|---|---|
| Before saving, change a decision | Accept and Reject stay on a decided item; pressing the other one replaces the decision | `site/app.mjs` `itemEl`; operator spec CV-O2 ("changeable until saved") |
| Before saving, clear a decision | Not possible. A rejected and an undecided mapping both end in `open`, so the saved SDD is the same, but the page and the review details show "Rejected" | `site/session.mjs` `decide` |
| After reopening, reconsider an accepted mapping | Not possible. A carried mapping is decided and has no buttons. An item is decidable only when a validated reply covers it, and the page's prompts cover open keys only | `site/session.mjs` `items`, `openKeys`, `buildPromptSet` |
| The engine, given a reply that covers a carried key | A decision on that key replaces the carried record; every other carried record is kept as it was (R-S17, R-S18: "only decided keys change state") | `src/core/accept.mjs`, step 5 |
| Enter a corrected mapping | Not possible as such. Editing the LLM's reply before pasting it would pass the checks, and the SDD would then record the edit as the LLM's proposal (see Q6) | C-S4, R-S13 |

**The engine check.** With the witness fixtures (`fixtures/witnesses/minimal/`): the earlier SDD `sdd.jsonld`
accepts all three items; the same schema reopened with it carries all three. With a validated reply covering
the three keys and one decision, **Reject** `at:Organization/Name` by a second reviewer, `sdd accept --previous`
gives `mappings` = the type and Cost Center, each identical to the earlier SDD's record, and `open` =
`["at:Organization/Name"]`. The earlier SDD's file is not touched. So P1 needs no change to C-S6 or the SDD format.

**A gap found while designing P1.** When a record type is decided again in the same act, C-S6 does not re-check the
carried references and containments that connect it against the type's new referent (R-S8). Their carry was checked
against the type *as carried* (R-S17 R6). This is reachable today only from the command line, or in the page when a
reply happens to cover a carried type. P1 would make it reachable in the page, so §3.1 handles it. We found it by
reading the code; no witness shows it yet.

## 2. Priorities

| | Gap | Why this order |
|---|---|---|
| **P1** | Reconsider an accepted mapping after reopening | The case the check found: an acceptance the reviewer already knows is wrong, after saving. Today's way out redoes every other decision, and a new reply may propose those differently |
| **P2** | Return a decision to undecided before saving | Reject already gives the same saved SDD, so this is about an honest state in the page and in the review details. Small |
| **P3** | An expert's corrected proposal, checked and explicitly accepted | The reviewer's observation 3. It changes who proposes, so it changes the SDD format and needs its own review |

## 3. Design

### 3.1 P1: Reconsider an accepted mapping

- **The act.** A carried item gets a **Reconsider** button. The item then reads "Reconsidering: accepted by <name> in
  the previous SDD. It needs a new reply." Until a new decision is made, the carried record is what gets saved.
  **Keep as carried** undoes the act.
- **The prompt.** A reconsidered key counts as open for **Build prompt**, so the next prompt includes it. If prompts
  were built before the act, the page says that they no longer cover every open key.
- **The decision.** When a validated reply covers the key, the item shows the new proposal with Accept and Reject:
  - **Accept** writes a new acceptance record, with the new reply's provenance and the acceptor's name and time;
  - **Reject** leaves the key in `open`;
  - **no decision** keeps the carried record, byte for byte.

  This is C-S6 as it is today (§1).
- **A record type.** Reconsidering a type also reconsiders every carried reference and containment that connects it,
  so they go into the same prompt and the reply's own R-S8 check covers them. One that is left undecided keeps its
  carried record only while it still passes R-S8 against the type as decided. Otherwise the page asks for a decision
  on it before saving. Attributes are not reconsidered with their type: an ICE class does not depend on the type's
  referent (Q2).
- **The earlier record.** The previous SDD is never written. In project mode it stays as the earlier revision. The
  new SDD does not say that an acceptance was withdrawn; the review details do (the act, with the name and time).
  Recording it in the SDD itself needs a format change (Q4).
- **Not here.** Withdrawing without a new reply. R-S18 needs a covering reply for every decided key, and C-S6 needs at
  least one validated reply before it saves anything (the constraint behind OS-11). Lifting either is a service
  change, left to OS-11.

### 3.2 P2: Clear a decision before saving

- **The act.** **Clear decision** on an item decided in this session. The item becomes undecided again, and **Accept
  all N validated** counts it again. A carried item uses **Reconsider** (§3.1) instead.
- **The saved SDD.** It is the same as if the item had never been decided.
- **The review details.** They keep the earlier act and the clear act, in order.

### 3.3 P3: An expert's corrected proposal (assessed separately)

- **The act.** **Propose a correction** opens a form for the item's fields, chosen from the permitted catalogue rather
  than typed, with a rationale that the expert writes.
- **The check.** The page runs the existing per-mapping checks on it:
  - fields (R-S20);
  - terms, permitted and kind (R-S7);
  - category (R-S5);
  - domain and range against the types as they stand (R-S8).

  Batch-level checks (coverage, skeleton hash, batch label) do not apply. So C-S4 needs a correction mode, and the
  CheckReport needs to say which kind it is.
- **The acceptance.** The correction is never accepted by being entered. It takes an explicit **Accept**, which gives
  it a fresh acceptance record (Q5).
- **The record.** The mapping's provenance must say that a reviewer proposed it and who, and it has no prompt. The
  SDD schema allows no extra fields (`additionalProperties: false`), so this is a new format: `sddVersion` 4, a new
  context, and readers of version 3 (C-S7, `--previous`, RML) to consider.
- **Why separately.** It changes the rule that the LLM proposes and the person decides (NP-O3, R-S14), and the format.
  That is v2.1 work at the earliest, and independent of prop-008.

## 4. Acceptance conditions

| | Condition | How it is shown |
|---|---|---|
| **AC1** | **Corrections require validation and fresh acceptance.** A reconsidered or corrected mapping enters an SDD only by an Accept act on a validated proposal that covers it. Its acceptance record is new: name, time and the new report's provenance | Scenes: reconsider, then reply, then (a) no decision, giving the carried record byte-identical; (b) Reject, giving the key in `open`; (c) Accept, giving a new record. A witness in C-S6 for (b), which no witness pins today |
| **AC2** | **Earlier records remain intact.** The previous SDD's bytes and its project revision are unchanged, and a work file's earlier acts are unchanged (acts are only appended) | The scenes compare hashes before and after |
| **AC3** | **Unrelated accepted mappings stay unchanged.** Every carried mapping not reconsidered (and not connected to a reconsidered type, §3.1) is saved byte-identical to the previous SDD's record | V-O1 extended: the carried-mapping sessions of G2 gain Reconsider and Clear acts, and every untouched carried record is compared byte for byte |
| **AC4** | **Saving and reopening preserve the resulting state.** After saving and reopening, a freshly accepted mapping reads "Accepted by" its new acceptor; a withdrawn or cleared one is undecided; every other one is as before | A scene that saves, reopens and compares what the page shows. It does not re-save, because an all-carried rerun cannot be saved (OS-11) |
| **AC5** | **Replay is unchanged.** Every existing `sdd-work/1` and `sdd-work/2` file replays to identical bytes, and the prompt template is not touched | `src/test/site.mjs` and the project-mode replay tests (prop-006 Q3 condition 1), the two that failed on `rc3-template-wording`, pass unchanged |

## 5. What changes where

| | P1 and P2 | P3 |
|---|---|---|
| Service spec, C-S6 | No rule change. One new witness (AC1 b) | C-S4 correction mode; provenance origin |
| SDD format | None (`sddVersion` 3) | `sddVersion` 4 |
| Operator spec | v0.10: CV-O2 gains Reconsider and Clear decision; PR-O1(a) says a reconsidered mapping needs a new Accept; new scenes; G2 and V-O1 extended | Correction form, scenes |
| Work file | New acts. Files that contain them are written as `sdd-work/3`, so an older page skips them rather than failing on an unknown act (Q3); `/2` files replay as today | The same |
| Prompt template | Unchanged | Unchanged |
| Who does what | Builder: `site/`, `src/`, tests, spec drafts. Judge: scenes in `harness/`. Generator: the C-S6 witness. Neither side edits the other's files | The same |

## 6. Scope against v2.0.0 (the registrar decides)

- **A. Release v2.0.0 now.** Known limitations 11 to 13 with their workarounds; P1 and P2 come first after the
  release. The cost: v2.0.0 ships with no way to recover a known-wrong acceptance except a full re-review.
- **B. rc.3 with P1 and P2, then release (recommended).** P3 stays separate. This touches no service rule, SDD
  format or template. The engine already does the recovery (§1). The risk that withdrew the last rc.3 (replay) is
  gated by AC5.

  The cost is a full cycle: operator spec v0.10 for approval, the judge's scenes, the build, a new page hash, and a
  hands-on check. The partner has closed its engagement, so this check cannot be on the real contract. We propose a
  scripted scene on the public fixtures, plus one hands-on run by the registrar on a public contract. Whether that
  replaces the real-contract check is the registrar's call.
- **C. All three before release.** Not recommended. P3 changes the SDD format and who proposes, and needs its own
  review.

## 7. Questions for the registrar

1. **Q1. Scope.** A, B or C (§6)? We recommend B.
2. **Q2. A reconsidered type.** Should it bring its connected references and containments with it, and leave its
   attributes alone (§3.1)? We recommend yes.
3. **Q3. Work format.** Should files with the new acts be written as `sdd-work/3`? We recommend yes.
4. **Q4. Recording a withdrawal.** Should a withdrawal be recorded only in the review details for now, and in the SDD
   itself only when P3 changes the format? We recommend this.
5. **Q5. P3, self-acceptance.** May the expert who enters a correction also accept it? Names are not authenticated
   (NG-S5), so a second-person rule would be nominal. We suggest allowing it and recording the author and the
   acceptor separately.
6. **Q6. Editing a reply before pasting it.** Should the known limitations warn against this? The checks would pass
   and the SDD would record the edit as the LLM's proposal. We recommend the warning, under item 13.
7. **Q7. The C-S6 gap in §1.** Should it go to the backlog as a service change with a witness? It is needed whatever
   is decided on P1 here. We recommend yes.

## 8. Not in this proposal

- prop-008 (what an attribute is about).
- The Agent warning.
- Template pinning.
- OS-9.
- OS-11. Withdrawing without a new reply waits for OS-11 (§3.1).
