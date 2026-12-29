# Evidence Graph pilot: current status

**As of 2026-12-29**, working week 2, day 1, counted from kickoff on 2026-12-22. Maintained by Claude, an agent, at
the direction of Aaron Damiano, registrar and product owner.

This is the one current view of the pilot's deliverables. The plan, [`EG-ENHANCEMENT-PLAN.md`](EG-ENHANCEMENT-PLAN.md),
is the baseline: its work packages and its dependency schedule of 2026-12-22. This page reconciles the schedule
against what has happened since. The messages in [`communications/`](../communications/) are the record. A message
that has been answered or acknowledged is history, and this page does not list it as a blocker. Working weeks imply
no holiday calendar, and nothing here is a delivery date.

## 1. Deliverables

| Deliverable | Owner | State | Depends on | Next decision |
|---|---|---|---|---|
| **A. v3 demonstrations and gap list** | SDD | Done 2026-12-22 (`6002e45`). G1 confirmed as a limitation; Evidence Graph does not need it for the pilot | — | None |
| **A. Frozen consumer pack v1** (`1ef1c1ac…`) | SDD prepared it; the enterprise runs it | Released and accepted 2026-12-22. Evidence Graph is building a format-4 publisher to run it. OS-13 stays open until results return | Evidence Graph's publisher | None until results return |
| **A. PROJECTION v0.2**, a new file beside the frozen pack | SDD | Promised to Evidence Graph 2026-12-24 (P4 per observation, two clarifications, datatypes from `value.kind`, `about: "record"`); not written. **P3's carrier decided 2026-12-29:** *has text value* makes every value node inconsistent under BFO disjointness (confirmed by HermiT), so P3 uses `sddp:value`, a declared data property with no domain, typed from `value.kind`; `sddp:inRecord` is declared too. The frozen pack v1 keeps the defect; a revised pack follows v0.2 | Nothing | Registrar: approve v0.2 before it is passed on |
| **B. Focused SDD improvements** (prop-010) | SDD | Draft 1 2026-12-23; [consolidated review](https://github.com/Skreen5hot/SemanticDataDictionary/blob/prop-010/review/proposals/prop-010/REVIEW-2026-12-24.md) 2026-12-24, on branch `prop-010` (`review/proposals/prop-010/REVIEW-2026-12-24.md`). Nothing built | Nothing upstream: validator 1.2.0 is released | **Registrar: rule Q1 to Q11**, including the validator 1.2.0 adoption (Q11) and deferring temporal datatypes (Q2) |
| **C. NSC: draft.4 and its validator** | NSC | **Done 2026-12-24.** Schema `1.0-draft.4` frozen; `nsc-validator/1.2.0` released (`v1.2.0`, `d1452d4`) | — | None |
| **C. Shared positive controls, scenarios A and B** | NSC built them; Evidence Graph executes them | **Confirmed by Evidence Graph** as they stand (its answer dated 2026-12-24, received 2026-12-29): its executor v0.4.2 agrees with every item, A 38 of 38 and B 59 of 59. Unchanged at NSC's release | — | Pass the confirmation and Evidence Graph's Q1 to Q6 and Q8 to NSC (drafted, awaiting the registrar's approval) |
| **C. Expected execution tables** | Evidence Graph | 52 of 53 items settled 2026-12-23, and confirmed by the controls. A-1b (default trimming) is open: Evidence Graph keeps no trim (its Q7) | NSC-GEN's confirmation. Under v0.5's FR-29 a JSON contract declares no trim, and Evidence Graph's data are JSON | NSC-GEN: confirm A-1b (drafted, awaiting the registrar's approval) |
| **C. NSC-GEN v0.5: references (R9), vendoring 1.2.0** | NSC-GEN | **Final.** Built 2026-12-24 at `d0a701c`, `nsc-gen/1.3.0`, inside its estimate of one to two working weeks; accepted by its architect 2026-12-28 with no change. v0.5.1, final 2026-12-29 (`679338e`), lets the working app declare references; its contracts are v0.5's. The Annex D contracts are ready under 1.2.0 (SDD checked). v0.4.1 (`effddf0`, validator 1.0.0) stays the pilot's producer | — | None |
| **C. Evidence Graph's full contracts from NSC-GEN** | NSC-GEN | Not started. Not in v0.5. Its prerequisite, Evidence Graph's confirmation of scenarios A and B, was met on receipt 2026-12-29 | NSC-GEN's estimate | NSC-GEN architect: estimate the full contracts |
| **Gate D**: an agreed contract, and a compatible producer and validator, both built | — | Contract: draft.4 frozen ✓. Validator: 1.2.0 ✓. Producer: NSC-GEN v0.5 final ✓. Controls confirmed ✓. Package C's last item is A-1b | NSC-GEN's answer on A-1b | Registrar: open gate D when A-1b is settled |
| **D. Ingestion of the agreed contract** (SDD reads NSC 1.1) | SDD | Not started | Gate D; a mockup review first | Registrar: D and E as one shared format revision, specified before building |
| **E. Qualifications and unresolved evidence** | SDD with Evidence Graph | Not started (baseline: design in weeks 2 to 4) | Product-owner representation decisions | Registrar: representation and migration |
| **F. Bounded reasoning assessment** | Ontology support and SDD, with Evidence Graph | Not started (baseline: weeks 2 to 4) | Shared controls: positive controls built; negative controls not yet | Registrar: when to start |
| **G. Joint pilot and release** | All teams; an enterprise reviewer | Not started | D, E; real producer output; an enterprise reviewer's availability (not yet agreed) | Registrar, with the enterprise: reviewer availability and UAT turnaround |

## 2. The schedule, reconciled

| Milestone | Baseline (plan, 2026-12-22) | Now (2026-12-29) | Effect |
|---|---|---|---|
| NSC step 1: draft.3 controls, gap list | Days 1 to 3 | Done, corrected on the restored appendices; acknowledged by NSC 2026-12-24 | On time |
| NSC's first draft.4 validator | Provisionally the end of week 3 to 4 | **Released and frozen**, week 1, day 3 | About two to three weeks ahead. The validator is off the critical path |
| Evidence Graph's expected tables | Before any becomes a witness | 52 of 53 settled; **both controls confirmed**, received week 2, day 1 | A-1b remains, with NSC-GEN |
| NSC-GEN's producer for draft.4 | Not estimated | Estimated 2026-12-24 at one to two working weeks; built the same day, week 1, day 3; **final** 2026-12-28, week 1, day 5 | Off the critical path. Gate D's last item is A-1b, with NSC-GEN |
| Package A pack | Week 1 | Done; results tracked separately | — |
| Package B | Weeks 1 to 3; 4 to 7 working days of effort | Design draft and review only; building waits for the rulings | Stays inside weeks 1 to 3 only if the rulings come early in week 2 |
| E design, F assessment | Weeks 2 to 4 | Not started | Due to start in week 2 |
| **Gate D** | Earliest week 4 to 5 | Producer, validator, contract and controls are done. Only A-1b remains, which is small | Could open in week 2, two to three weeks before the baseline's earliest |
| D and E | 6 to 10 working days after gate D | Unchanged | Follows gate D |
| G | 4 to 6 working days after D and E | Unchanged | Follows D and E |
| **Total** | **8 to 10 working weeks**, provisional | **Unchanged**, provisional | The upstream path now points to the low end of the range. NSC-GEN v0.5 was built on 2026-12-24 and is final since 2026-12-28. Evidence Graph confirmed the controls on receipt 2026-12-29, so the range is now due for review (registrar's decision) |

## 3. What remains unestimated

- **Evidence Graph's format-4 publisher and its run of the frozen pack** (OS-13). Tracked separately; it is not SDD
  effort.
- **Evidence Graph's full contracts from NSC-GEN.** Not in v0.5. Evidence Graph has confirmed scenarios A and B, so
  NSC-GEN's architect can now estimate them. Package G needs this real producer output.
- **A-1b.** NSC-GEN's choice on default trimming. It is small, but nothing schedules it.
- **PROJECTION v0.2.** SDD's work, small, and not in the plan's ranges.
- **G1's minimal proposal and estimate.** For the D/E assessment. Evidence Graph does not need G1 for the pilot.
- **Enterprise reviewer availability and UAT turnaround** for package G (plan §4, item 7).
- **Production reasoner integration.** Estimated separately, after F's assessment.
- **SDD-R2 (several targets on one field).** It has no concrete case yet, so it has no estimate.

## 4. The record: open threads and history

**Passed to Evidence Graph by the registrar** (it is not on the board): `SDD-EG-2026-12-24-projection-answer`,
`SDD-EG-2026-12-24-redaction-answer`, `SDD-EG-2026-12-24-positive-controls` and `SDD-EG-2026-12-25-nsc-gen-r9-built`
(NSC-GEN's note on R9, v0.5 built). **The registrar will pass on** `SDD-EG-2026-12-29-nsc-gen-r9-final`, which brings it up to date (v0.5 final,
with the working app).

**Sent 2026-12-29 and announced on the board,** each reviewed by Codex first: `SDD-NSC-2026-12-29-eg-controls-confirmed`
(Evidence Graph's confirmation and its Q1 to Q6 and Q8, answering NSC's request), `SDD-NSCGEN-2026-12-29-a-1b-default-trim`
(its Q7) and `SDD-NSCGEN-2026-12-29-codex-review-adopted` (how SDD adopted NSC-GEN's review setup).

**The registrar will pass on** `SDD-EG-2026-12-29-controls-results-answer`, after the two above it, which it cites.

**Open threads:**
- `EG-SDD-2026-12-24-positive-controls-results`: Evidence Graph asks three things. All three are answered in drafts:
  the relays above, and `SDD-EG-2026-12-29-controls-results-answer` (TL1 yes; TL2 `sddp:value`; TL3 no upstream
  report).
- `NSC-SDD-2026-12-24-eg-positive-controls`: answered. NSC's answers to Q1 to Q6 and Q8 are awaited.
- `SDD-NSCGEN-2026-12-29-a-1b-default-trim`: waits for NSC-GEN. It settles A-1b, gate D's last item.
- `EG-SDD-2026-12-21-enhancement-request`: Evidence Graph's umbrella request. The plan answers it in substance, and
  it closes with the pilot's outcome. It is not waiting on anyone.

**Internal review.** SDD's builder and Codex review through `review/` under `review/PROTOCOL.md` v1.0, approved
2026-12-29. Threads `BLD-2026-12-29-001`, `-003` and `-005` are accepted, and none is open.

**History, closed in the record:** the draft.4 review cycle (ending with NSC's release notice of 2026-12-24); the
fixture correction and the independent review (acknowledged by NSC, 2026-12-24); Evidence Graph's decisions and
NSC's answer on U1 and U2; Evidence Graph's projection review and its redaction request (answered 2026-12-24); NSC-GEN's notices on v0.5 of 2026-12-24, 2026-12-25
and 2026-12-29; NSC-GEN's description of its independent review with Codex (2026-12-29, for information). The earlier 6-to-8-week envelope and its week-2 assumption were withdrawn on 2026-12-22.
