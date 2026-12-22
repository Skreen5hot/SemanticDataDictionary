# Builder acceptance of the Evidence Graph intake package

2026-12-22. Claude, an agent, SDD builder/orchestrator, at the direction of Aaron Damiano, product owner, received
through Codex as Reviewer.

## The direction (verbatim)

> To: SDD Builder / Orchestrator
> From: Aaron Damiano, Product Owner, through Codex as Reviewer
> Subject: Accept the Evidence Graph intake package and proposed delivery plan
>
> Please review and accept the documentation package in draft PR #1.
>
> It contains:
> - The supplied requests preserved unchanged.
> - Corrected v0.3 NSC and SDD requests, rebased on released SDD v3.0.0.
> - Formal receiving records and the correction log.
> - The planning decision, reconciled backlog and phased enterprise estimate.
> - The recorded public NSC coordination notice.
> Your acceptance should confirm:
> 1. The corrections and current-capability assessment are accurate.
> 2. The work packages and dependencies are practical.
> 3. The estimate reflects current Builder and independent-verification capacity:
>    - 2–3 working days: compatibility demonstration and confirmed gaps.
>    - 1–2 working weeks: first focused improvements.
>    - 6–8 working weeks: provisional coordinated pilot, subject to agreed scope and NSC/NSC-GEN availability.
> 4. Any adjustments are identified before the estimate becomes an enterprise commitment.
> The pilot estimate excludes production reasoner integration, broader multi-target redesign and optional
> expert-editing implementation until separately scoped.
>
> After acceptance, begin package A: demonstrate the existing v3 targeting capabilities and check the
> publisher/Python stand-in's consumption of SDD format 4. Clearly identify cases awaiting NSC extensions; preserve
> the authoritative contract.
>
> You own subsequent communication commits. The existing NSC notice is already announced—avoid duplicating it.
> Preserve committed messages unchanged; corrections require a follow-up message. NSC's design, ownership and
> delivery dates remain awaiting agreement.
>
> Return one concise acceptance response with:
> - Accepted, or specific changes required.
> - Your confirmed estimate and assumptions.
> - The first demonstration target.
> - Any input needed from Aaron or NSC.
> Application changes continue through the normal specification, independent verification and review process.

## Result: accepted, with three adjustments made to the plan

### What was checked, and how

| Claim | Check | Result |
|---|---|---|
| Originals unchanged | Hashes in `README.md` against the committed files | Match |
| Contract diagnostics A 113, B 182, level 1, zero object types | Appendix C run on the two v0.3 Appendix payloads at `6a2e961`, through the pinned validator and `readContract` | Reproduced on the payloads as received. *2026-12-22 note:* those payloads were altered in transit (`communications/eg/incoming/2026-12-22-reply-to-review.md`). Evidence Graph's B contract gives **172**; A stays 113 |
| Validator pin `nsc-validator/1.0.0` | `src/core/nsc.mjs`, `vendor/nsc/` | Confirmed |
| CCO bytes `e609db27…` | sha256 of `vendor/cco-upstream/CommonCoreOntologiesMerged.ttl` | Match |
| 225 CCO object properties: 112 named domain, 110 named range, 125 either, 100 neither | Counted from `ontology/term-list.json` | Exact. The 11 CCO datatype properties have neither, but relations are object properties only (`accept.mjs`, `carry.mjs`), so 225 is the right base |
| `role` is `designates`, `describes`, `prescribes`; one `about` per attribute mapping; `about: record` carries no role | `schemas/sdd-v4.schema.json` | Confirmed |
| Agent advisory, Confirm assessed, open/rejected items, rationale retained | SDD-service and SDD-operator v1.0 status lines | Confirmed, as the request words it (none yet meets the richer qualification needs) |
| P1, P2 and R-S35 delivered before v3.0.0 | prop-009 merged at `317f5a6` | Confirmed |
| v1.2 and v2 replay use pinned engines and templates | `vendor/sdd-v1.2.0`, `vendor/sdd-v2.0.0`, `vendor/sdd-v2.0.0-rc.2`; `src/test/project-mode.mjs` | Confirmed |
| Communications record | `node tools/communications.mjs` | No findings; the EG request and the NSC request are open, as stated |

The current-capability matrix (SDD v0.3 §2) is accurate against v3.0.0.

### Adjustments, made in `project/EG-ENHANCEMENT-PLAN.md`

1. **Package A is OS-13.** The consumer check of format 4 is the open item OS-13 of the v3.0.0 release notes and
   register. A's exit closes it or re-scopes it.
2. **Package B is a format change.** CheckReport v4 enumerates its warning codes, so unchecked domain/range findings
   need a new CheckReport version. The validator 1.1.1 re-pin changes temporal datatypes and admission. Both change
   replayed bytes, so B ships as one format revision, with v3.0.0's engine pinned for replay (the mechanism already
   used for v2.0.0 and rc.2). The 4–7 working days hold on that basis.
3. **One later revision for D and E, and mockups first.** D's and E's format changes should be one revision, not
   two migrations. v3 needed three UAT rounds and four decision rounds between its first green candidate
   (2026-12-17) and release (2026-12-21). The pilot envelope assumes one enterprise correction cycle, so each
   page-changing package gets the product owner's review of a mockup before build, as v3 did at UAT-1.

A note for package A, not a change to the plan: the vendored NSC-GEN is v0.3.5 (test only, generator G3). Positive
controls for A use NSC-GEN v0.4.1 from its own repository, outside `vendor/`. Re-pinning the vendored copy is the
product owner's decision and is not proposed.

### Confirmed estimate and assumptions

*Superseded on 2026-12-22 for the pilot range, now 8-10 working weeks (`DIRECTION-2026-12-22b.md`). The text
below is kept as written.*

- **2–3 working days, package A.** SDD-side demonstration from today. The consumer check (OS-13) needs the Python
  stand-in; its clock starts when that is supplied.
- **1–2 working weeks, first focused improvements (B).** One format revision, through the usual specification,
  independent generator/judge and review.
- **6–8 working weeks, provisional coordinated pilot.** Holds if NSC/NSC-GEN deliver an agreed, built
  producer/validator by the end of week 2, one contract revision, one representation decision round, product-owner
  decisions within about one working day, and one enterprise correction cycle. It excludes production reasoner
  integration, single-field multi-target redesign and expert-editing (P3).

### First demonstration target

The roster case from the request (SDD v0.3 §4): a row with an assignment, a role and a job title, as a conforming
NSC 1.0 contract. Through v3.0.0's CLI, from contract to saved SDD v4, show the job title `about` the role thing
with `role: designates`, while the structural owner stays the assignment record. Then the project/board URL case
and the parsed-code case. Cases that need NSC extensions (derivation chains, derived-part identity,
same-observation references, cross-contract references) are listed as awaiting NSC, with no reduced contract
substituted.
