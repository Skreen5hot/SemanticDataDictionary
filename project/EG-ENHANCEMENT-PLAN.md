# Evidence Graph: coordinated enhancement plan and planning estimate

2026-12-22. Prepared by Codex, an OpenAI agent, at Aaron Damiano's direction.

**State:** approved for intake, compatibility assessment, coordination and planning. This document is a forecast
for review, not a commitment by NSC or NSC-GEN and not authority to implement every proposed feature.

**Baseline:** SDD v3.0.0 (`188c8e6`), service/operator specifications v1.0, SDD format 4. The released HTML has
SHA-256 `19c068c2f4a323fec5776d787a6f066cd76e38a43892bd5d7285ff68ed17cff6`. Keep that release unchanged.

## 1. Enterprise estimate to share

> We can demonstrate what the released v3.0.0 already supports within 2-3 working days of kickoff. The first
> targeted consumer compatibility pack is ready; the enterprise runs it in its own environment, and its turnaround
> is tracked separately. The first focused improvements are a 1-2 working-week increment that does not wait for
> upstream work. For a coordinated end-to-end pilot of the agreed NSC extensions and SDD enhancements, use a
> provisional planning range of 8-10 working weeks, pending NSC's three-day assessment and NSC-GEN's estimate. This
> includes independent verification, one enterprise UAT/correction cycle and integration contingency. The ingestion
> work starts only when the extended contract is agreed and a compatible producer and validator are both built; NSC's
> provisional estimate for a first validator alone is 3-4 working weeks from kickoff. We will confirm scope,
> dependencies and dates after those estimates. A general OWL reasoner, unbounded multi-target redesign, relations
> between two things neither of which is a record's subject, optional expert-editing UI and enterprise production
> rollout are not included in that range.

*Revised 2026-12-22 (`review/requests/eg-2026-12-17/DIRECTION-2026-12-22b.md`), on NSC's answer
`NSC-SDD-2026-12-22-evidence-graph-joint-work-answer`: the earlier 6-8-week envelope assumed an upstream producer
and validator by the end of week 2. That assumption is withdrawn.*

Working weeks do not imply a particular holiday calendar or team availability. No calendar completion date is
promised here. The product owner and NSC lead confirm actual kickoff, capacity and dependencies before a date is
given to the enterprise. If the enterprise requires a production reasoning component or broad multi-target model
in its first pilot, rebaseline the estimate after choosing those designs. Relations between two non-record referents
(such as board to project, G1) are a separately scoped and estimated gap: if the enterprise requires that capability
for pilot acceptance, bring back its impact before the pilot estimate is confirmed. *2026-12-22:* Evidence Graph
answered that G1 is not required for its pilot acceptance; its design asserts no board entity or board-to-project
relation (`communications/eg/incoming/2026-12-22-reply-to-review.md`). G1 stays a confirmed limitation for the D/E assessment.

## 2. Evidence behind the forecast

| Observed delivery | Evidence | What the estimate learns from it |
|---|---|---|
| V3 specification work present on 2026-12-11; release on 2026-12-21 | `bffd8d4`, `188c8e6` | Approximately ten calendar days for a substantial reviewed increment; this is elapsed time, not person-days |
| M3 service integration on 2026-12-12 | `2e833df`, `758f7cb` | A core build can finish well before the complete operator experience and release |
| First green v3 candidate on 2026-12-17; release on 2026-12-21 | `9c48972`, `188c8e6` | Reserve time after green automation for user clarity, independent-model corrections and release closure |
| Multiline boundary review and permanent producer-output witnesses on 2026-12-10 | `16c0be1`, `55ac58f` | A small agreed boundary change is far smaller than a new contract model; real producer output is still needed |

Do not infer effort from commit counts or equate round-the-clock agent work with normal enterprise working days.
The 8-10-week range allows several reviewed increments and coordination rather than extrapolating a core-only
build. It is an initial range. Record actual milestone elapsed time and revise the remaining forecast at each gate.

## 3. Work packages

Ranges below include the package's own tests and independent review. They are planning ranges, not promises.
Some work can overlap upstream coordination; summing all maximums is not a calendar schedule. Assume one SDD
implementation stream with independent generator/judge support, and a separate NSC/NSC-GEN stream.

| Package | Deliverable and exit | Owner/dependency | Planning range |
|---|---|---|---|
| A: baseline and examples | Demonstrate job-title/role, project/board URL and Agent/application mappings on v3; test consumption of format 4 by enterprise-run testing: a frozen consumer pack (synthetic CSV, NSC, saved SDD, checksums, instructions, numbered queries, expected results, proposed projection contract) run by the enterprise inside its own environment, returning graph output or query results with the pack hash and publisher build identifier. This is open item OS-13 of the v3.0.0 release, which stays open until the results establish compatibility or document the remaining gaps; produce a confirmed gap list | SDD and Evidence Graph; the enterprise runs the pack. No proprietary implementation access is required | Pack preparation: 2-3 working days (SDD). Enterprise turnaround: tracked separately, not SDD effort |
| B: focused SDD improvements | Specify and build explicit unchecked-domain/range findings; OS-9 plus validator 1.1.1 with agreed versioning and compatibility checks. Both change replayed bytes (CheckReport v4 enumerates its warning codes; the re-pin changes temporal datatypes and admission), so B ships as one coordinated format revision with v3.0.0's engine pinned for replay. Its affected artifact versions and migration paths are specified before implementation | SDD, independent reference/judge; NSC temporal rules already exist | 4-7 working days; first useful increment about 1-2 weeks from kickoff |
| C: authoritative source contract | Decide reuse of normalization, derivation lineage, part-established records, source-specific attributes, same-observation alignment, external references, composite matching and identity recipe; build NSC-VAL/NSC-GEN and supply real outputs | NSC leads, with NSC-GEN and Evidence Graph; SDD reviews consumer impact | NSC: step 1 assessment, three working days from 2026-12-22; a first draft.4 validator provisionally 3-4 working weeks from kickoff, reviewed at the end of step 1. NSC-GEN: not yet estimated. Neither is a commitment |
| D: ingestion and external semantic context | Inventory the complete agreed contract; pin accepted target SDDs; check both endpoints and preserve bindings through final save; no identity equivalence | SDD, after an agreed contract and a compatible built producer/validator combination (NSC-GEN's output accepted by the matching validator); the validator alone does not unblock D | 6-10 working days after that gate |
| E: qualifications and unresolved evidence | Versioned human qualifications, unresolved reasons/source links and an agreed publisher policy; preserve explicit acceptance and historical evidence | SDD and Evidence Graph; settle representation and migration first | 4-7 working days |
| F: bounded reasoning assessment | Reproduce shared positive/negative controls; propose profile, evidence inputs, tool/human result distinctions and integration contract | Ontology support and SDD, with Evidence Graph | 3-5 working days; production reasoner integration estimated separately after review |
| G: joint pilot and release | Independently checked real producer output, consumer replay, focused enterprise UAT, one correction cycle, frozen release and hashes | All teams; enterprise reviewer available | 4-6 working days after component gates |

### Dependency schedule (provisional, revised 2026-12-22)

Working weeks from kickoff (2026-12-22 = week 1, day 1). The ranges are planning ranges, not dates. Upstream
ranges are the other teams' own estimates, and none is a commitment.

*2026-12-24:* this schedule stays as the baseline of 2026-12-22. NSC released `nsc-validator/1.2.0` with draft.4
frozen in week 1, and NSC-GEN estimated its draft.4 producer (v0.5, R9) at one to two working weeks. The current
status of each deliverable and the reconciliation against this baseline are in [`STATUS.md`](STATUS.md).

| Track | Work | When | Depends on |
|---|---|---|---|
| A | v3 demonstrations, frozen consumer pack v1, confirmed gap list | Week 1 (the pack is frozen) | Nothing upstream |
| A, enterprise | Run the pack; return the graph or the query results | Tracked separately from SDD effort | Aaron sends the pack; the enterprise's turnaround. OS-13 stays open until the evidence returns. *2026-12-22:* pack released for pull and accepted; interim answer: the publisher reads format 3 and falls back to designating the structural owner; it will run the pack once updated for format 4 |
| B | One coordinated format revision: unchecked findings, OS-9, validator 1.1.1, pinned v3 replay. Versions and migration specified first | Weeks 1-3; first increment 1-2 working weeks of effort | Nothing upstream (NSC-VAL v0.3.3 is built). Continues independently |
| C, NSC | Step 1: draft.3 controls and a gap list | Days 1-3 | Evidence Graph's scenarios as supplied |
| C, NSC | Decisions D24+, then the first draft.4 validator | Provisionally to the end of week 3-4 | The architect's decisions on step 1 |
| C, NSC-GEN | Producer for draft.4 (R9 and the needed members) | Not yet estimated | The R7/R8 members agreed |
| C, Evidence Graph | Confirm the expected execution tables | Before any of them becomes a witness | Aaron takes the proposed corrections and questions to Evidence Graph |
| E, F | E's representation design (with G1's minimal proposal and estimate); F's reasoning assessment | Weeks 2-4, beside C | Product-owner decisions; G1 is assessed here, not built |
| **Gate D** | **An agreed contract, and a compatible built producer and validator** | Earliest about week 4-5, if NSC-GEN follows the validator closely | C complete. The validator alone does not open this gate |
| D, E | The shared format revision: ingestion of the agreed contract, and qualifications | 6-10 working days after gate D | Gate D; mockup review first |
| G | Joint pilot: real producer output, consumer replay, enterprise UAT, one correction cycle, release | 4-6 working days after D/E | All component gates |
| Total | Provisional coordinated pilot | **8-10 working weeks** | Confirmed after NSC's step 1 and NSC-GEN's estimate. An enterprise requirement for G1 brings its impact back first |

### Coordination assumptions and schedule changes

- A and the start of C run together. B does not wait for a new NSC schema: its temporal dependency already exists.
- E's design and F's assessment can progress while upstream decisions are pending. D waits for an agreed, built
  producer/validator combination; spec-text fixtures alone are insufficient for its final compatibility gate.
- The initial envelope assumes approximately one agreed contract revision, one SDD representation decision round,
  timely answers and one enterprise UAT/correction cycle. Further changes are re-estimated explicitly.
- Delayed upstream output shifts dependent milestones; report the dependency and revised date rather than counting
  waiting time as completed SDD implementation. Review the range at the end of NSC's step 1
  and again when NSC-GEN gives its estimate; report a slip of the producer/validator gate as a dependency change.
- Plan D's and E's format changes as one shared revision, not two migrations, its affected artifact versions and
  migration paths specified before implementation.
- G1, relations between two things neither of which is a record type's referent (package A), is a confirmed SDD
  limitation. A minimal proposal and estimate for it are brought to the D/E assessment; it is not absorbed into the
  current estimate, and source ownership is not altered to work around it.
- Each page-changing package (B, D, E) gets
  the product owner's review of a mockup before it is built, as v3 did at UAT-1; v3 needed three UAT rounds and four
  decision rounds between its first green candidate and release, so more than one correction cycle per package
  draws on the contingency and is reported.
- Each weekly update names a pinned usable candidate, completed acceptance criteria, blockers and changed estimate.
  Run affected checks during a package and the required gates on its final candidate; avoid whole-UAT repetition
  when the evidence shows the affected steps only.

## 4. Decisions at the initial gate

1. Does one field genuinely need several simultaneous semantic targets, or do separate fields describing separate
   things meet the user's need? If a wider model is required, approve its version/migration design and re-estimate.
2. Which supplied constructs are already expressible with normalization, existing identity and references? Keep one
   authoritative NSC and standard locators. Produce conforming positive controls before negative extension tests.
3. Define canonical identity serialization, namespace, source-record assurance and the precise meaning of
   same-observation across collections and derived parts. Do not infer real-world identity from equal names.
4. Define external contract pins and distinguish byte hashes from canonical contract digests. Keep semantic classes
   in accepted SDD context, not in the structural NSC. A missing context is unchecked, not established compatibility.
5. Agree a qualification/unresolved-evidence representation and what the publisher may assert. A note does not weaken
   an ordinary RDF predicate. Do not manufacture capability assertions or predicates to satisfy validation.
6. Confirm the reasoning profile and the boundary between machine evidence and human interpretation. Use explicit
   unchecked diagnostics for the first increment; production reasoning integration is a separately estimated choice.
7. Obtain NSC/NSC-GEN ownership and dates, agree the projection contract the enterprise's consumer test runs against
   and its turnaround, and agree enterprise reviewer availability. P3 expert correction is an adjacent backlog assessment, not automatically an implementation
   requirement of this plan.

## 5. Acceptance and compatibility

- Preserve the original requests and publish corrections as separate reviewed revisions. Keep requester-reported
  evidence distinct from checks reproduced by SDD. The reviewed originals/changes are linked below.
- Fix whitespace-sensitive expected results and diagnostic totals before turning them into executable witnesses.
  Specify owner-specific same-observation references, absence counts and independent positive controls.
  *2026-12-22:* Evidence Graph answered the expected-table questions (`communications/eg/incoming/2026-12-22-reply-to-review.md`). Appendix B's contract was altered in
  transit (172 diagnostics, not 182), and the owner-specific `item` question is withdrawn. Evidence Graph asks for a
  shared positive control in the joint fixture set. SDD-R2 (several targets on one field) has no concrete case yet.
- NSC-GEN produces the real contract, NSC-VAL validates it and SDD inventories/proposes the full agreed content.
  No reduced second NSC, silent dropping of required constructs or source-owner rewriting.
- Test derived part order/lineage, empty versus unresolved outcomes, source-specific contributions, composite and
  external matches, unsupported versions and mismatched pins. Preserve the raw original evidence in the executor.
- Keep class-level mapping templates distinct from per-observation execution. Confirm by enterprise-run testing that
  the publisher reads `things`, `about`, `role` and `relation` instead of using structural owner as the semantic
  target: a consumer that accepts format 4 while ignoring them can change meaning.
- Temporal adoption checks stricter enum admission, actual producer forms (including Jira offset spelling) and
  consumer compatibility. The validator does not validate the whole source dataset.
- Final acceptance checks all mappings/contexts against the SDD actually saved, including decisions across replies;
  newly structured mappings do not acquire historical acceptance automatically. Existing eligible carry remains.
- Qualification notes, unresolved reasons and authorship survive export and publication under the agreed policy.
- Pin ontology, validator, producer and reasoning profile. Keep existing artifacts/replay deterministic and establish
  an explicit format migration before changing strict schemas or prompt/work formats.

## 6. Backlog priorities

Advance the v3 compatibility demonstration, unchecked findings and OS-9; start joint NSC scoping now. Assess P3 manual
expert correction with human qualifications because the requester already has expert-reviewed interpretations.
Keep raw-data intake, workbench folder ownership, Jira-reader retirement, general merge-label editing and unrelated
presentation work separately governed. Do not interpret this plan as approval to implement those items.

## 7. Inputs and communication

- Original and reviewed requests: `review/requests/eg-2026-12-17/`.
- Corrections and verification limits: `review/requests/eg-2026-12-17/CHANGES-v0.3.md`.
- Incoming request: `EG-SDD-2026-12-21-enhancement-request` (forwarded NSC companion recorded separately).
- Public coordination: `SDD-NSC-2026-12-22-evidence-graph-joint-work`.
- Product-owner decision: `project/DECISIONS.md`, ADR-012.

NSC needs read access to both corrected requests and the boundary/acceptance proposal. Write access to the SDD
repository and private enterprise data are unnecessary. Aaron shares the corrected NSC request separately; SDD's
notice supplies immutable links to the corrected SDD companion and the coordination inputs.
