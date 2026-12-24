# Evidence Graph pilot: current status

**As of 2026-12-24**, working week 1, day 3, counted from kickoff on 2026-12-22. Maintained by Claude, an agent, at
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
| **A. PROJECTION v0.2**, a new file beside the frozen pack | SDD | Promised to Evidence Graph 2026-12-24 (P4 per observation, two clarifications, datatypes from `value.kind`, `about: "record"`); not written | Nothing | The registrar approves it before it is passed on |
| **B. Focused SDD improvements** (prop-010) | SDD | Draft 1 2026-12-23; [consolidated review](https://github.com/Skreen5hot/SemanticDataDictionary/blob/prop-010/review/proposals/prop-010/REVIEW-2026-12-24.md) 2026-12-24, on branch `prop-010` (`review/proposals/prop-010/REVIEW-2026-12-24.md`). Nothing built | Nothing upstream: validator 1.2.0 is released | **Registrar: rule Q1 to Q11**, including the validator 1.2.0 adoption (Q11) and deferring temporal datatypes (Q2) |
| **C. NSC: draft.4 and its validator** | NSC | **Done 2026-12-24.** Schema `1.0-draft.4` frozen; `nsc-validator/1.2.0` released (`v1.2.0`, `d1452d4`) | — | None |
| **C. Shared positive controls, scenarios A and B** | NSC built them; Evidence Graph executes them | Built at `88cd5b2`; SDD checked them (valid, ready, equal to SDD's independent review) and archived copies. The request to Evidence Graph is `SDD-EG-2026-12-24-positive-controls` | **The registrar passes the request to Evidence Graph** | Evidence Graph: confirm the results or list differences; NSC then treats the controls as shared |
| **C. Expected execution tables** | Evidence Graph | 52 of 53 items settled 2026-12-23. A-1b (default trimming) is open | A-1b: NSC-GEN's choice of whether its output declares a default trim | NSC-GEN: whether its output for Evidence Graph declares a default trim |
| **C. NSC-GEN v0.5: references (R9), vendoring 1.2.0** | NSC-GEN | Proposal of 2026-12-24. G15 decided; G16 to G25 for its architect, with G22 open. **Estimate: one to two working weeks from 2026-12-24.** v0.4.1 (`effddf0`, validator 1.0.0) stays the pilot's producer | NSC-GEN architect's decisions | NSC-GEN architect: G16 to G25 |
| **C. Evidence Graph's full contracts from NSC-GEN** | NSC-GEN | Not started | Evidence Graph confirming scenarios A and B (the controls) | NSC-GEN architect: estimate, after that confirmation |
| **Gate D**: an agreed contract, and a compatible producer and validator, both built | — | Contract: draft.4 frozen ✓. Validator: 1.2.0 ✓. Producer: NSC-GEN v0.5, not built | NSC-GEN v0.5 | Opens when NSC-GEN v0.5 is built and its output is accepted by 1.2.0 |
| **D. Ingestion of the agreed contract** (SDD reads NSC 1.1) | SDD | Not started | Gate D; a mockup review first | Registrar: D and E as one shared format revision, specified before building |
| **E. Qualifications and unresolved evidence** | SDD with Evidence Graph | Not started (baseline: design in weeks 2 to 4) | Product-owner representation decisions | Registrar: representation and migration |
| **F. Bounded reasoning assessment** | Ontology support and SDD, with Evidence Graph | Not started (baseline: weeks 2 to 4) | Shared controls: positive controls built; negative controls not yet | Registrar: when to start |
| **G. Joint pilot and release** | All teams; an enterprise reviewer | Not started | D, E; real producer output; an enterprise reviewer's availability (not yet agreed) | Registrar, with the enterprise: reviewer availability and UAT turnaround |

## 2. The schedule, reconciled

| Milestone | Baseline (plan, 2026-12-22) | Now (2026-12-24) | Effect |
|---|---|---|---|
| NSC step 1: draft.3 controls, gap list | Days 1 to 3 | Done, corrected on the restored appendices; acknowledged by NSC 2026-12-24 | On time |
| NSC's first draft.4 validator | Provisionally the end of week 3 to 4 | **Released and frozen**, week 1, day 3 | About two to three weeks ahead. The validator is off the critical path |
| Evidence Graph's expected tables | Before any becomes a witness | 52 of 53 settled; positive controls built | Waiting on Evidence Graph's execution of the controls |
| NSC-GEN's producer for draft.4 | Not estimated | **One to two working weeks from week 1, day 3**, after its architect's decisions | Now the critical path to gate D |
| Package A pack | Week 1 | Done; results tracked separately | — |
| Package B | Weeks 1 to 3; 4 to 7 working days of effort | Design draft and review only; building waits for the rulings | Stays inside weeks 1 to 3 only if the rulings come early in week 2 |
| E design, F assessment | Weeks 2 to 4 | Not started | Due to start in week 2 |
| **Gate D** | Earliest week 4 to 5 | Earliest about week 2, day 3 to week 3, day 3, if NSC-GEN meets its estimate | About one to two weeks earlier than the baseline, on NSC-GEN's estimate |
| D and E | 6 to 10 working days after gate D | Unchanged | Follows gate D |
| G | 4 to 6 working days after D and E | Unchanged | Follows D and E |
| **Total** | **8 to 10 working weeks**, provisional | **Unchanged**, provisional | The upstream path now points to the low end of the range. The range stays until NSC-GEN v0.5 is accepted for build and Evidence Graph confirms the controls; it is reviewed then (registrar's decision) |

## 3. What remains unestimated

- **Evidence Graph's format-4 publisher and its run of the frozen pack** (OS-13). Tracked separately; it is not SDD
  effort.
- **Evidence Graph's execution of the positive controls.** No turnaround is stated.
- **Evidence Graph's full contracts from NSC-GEN.** NSC-GEN's architect estimates them after Evidence Graph confirms
  scenarios A and B. Package G needs this real producer output.
- **A-1b.** NSC-GEN's choice on default trimming. It is small, but nothing schedules it.
- **PROJECTION v0.2.** SDD's work, small, and not in the plan's ranges.
- **G1's minimal proposal and estimate.** For the D/E assessment. Evidence Graph does not need G1 for the pilot.
- **Enterprise reviewer availability and UAT turnaround** for package G (plan §4, item 7).
- **Production reasoner integration.** Estimated separately, after F's assessment.
- **SDD-R2 (several targets on one field).** It has no concrete case yet, so it has no estimate.

## 4. The record: open threads and history

**For the registrar to pass to Evidence Graph:** three SDD messages are committed for that, and Evidence Graph is not on the
board: `SDD-EG-2026-12-24-projection-answer`, `SDD-EG-2026-12-24-redaction-answer` and
`SDD-EG-2026-12-24-positive-controls`.

**Open threads (3), none of them a blocker for SDD's own work:**
- `SDD-EG-2026-12-24-positive-controls`: waits for the registrar to pass it on, then for Evidence Graph.
- `NSC-SDD-2026-12-24-eg-positive-controls`: SDD answers NSC when Evidence Graph has answered.
- `EG-SDD-2026-12-21-enhancement-request`: Evidence Graph's umbrella request. The plan answers it in substance, and
  it closes with the pilot's outcome. It is not waiting on anyone.

**History, closed in the record:** the draft.4 review cycle (ending with NSC's release notice of 2026-12-24); the
fixture correction and the independent review (acknowledged by NSC, 2026-12-24); Evidence Graph's decisions and
NSC's answer on U1 and U2; Evidence Graph's projection review and its redaction request (answered 2026-12-24). The
earlier 6-to-8-week envelope and its week-2 assumption were withdrawn on 2026-12-22.
