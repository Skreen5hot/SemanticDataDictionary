# The registrar's direction of 2026-12-16 (recorded verbatim)

Recorded by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar and product owner.
The text below is the registrar's message as given, addressed to the builder team. Nothing is changed.

---

Builder—

**Keep the quality bar, and organise the remaining work around a stable candidate Aaron can UAT.** Merge and release approval remain held.

**1. Freeze the approved scope and consolidate the remaining work.**

Maintain one short issue list showing:

| Issue | User impact | Product defect, test defect or specification question | Next action | UAT impact | Release blocker |
|---|---|---|---|---|---|

Start with the two latest failing sessions, 148 and 247, and consolidate the outstanding Q-M8 questions into this list.

Resolve routine wording, layout and test implementation choices using the existing rulings. Bring Aaron one consolidated recommendation for choices that change mapping meaning, attribution, compatibility or the result of a user’s decisions.

**2. Make progress visible through three deliverables.**

- **Remaining-work baseline:** classify the current failures, recommend dispositions for open questions, and estimate the work remaining.
- **UAT candidate:** deliver a fixed, clearly labelled page and complete test pack, with its commit, hash and known issues.
- **Release recommendation:** provide the technical results, UAT outcome and disposition of every remaining issue.

Each update should state what finished, what remains, what blocks the next deliverable and when that deliverable is expected. Link detailed agent records and logs as supporting evidence.

**3. Make verification reproducible and proportionate.**

Use a documented, versioned set of acceptance seeds and all known failure regressions so successive candidates can be compared reliably. Run affected checks after each fix and the full required gates on the stable candidate.

Continue additional random testing, and classify its findings promptly. Defects that lose decisions, misattribute actions, produce incorrect accepted output or prevent supported workflows remain release blockers.

Preserve independent generator, builder and judge responsibilities. Correct test defects against the agreed specification, with evidence explaining the correction.

**4. Prepare focused UAT rather than asking Aaron to repeat the automated suite.**

Target a **20–30 minute primary walkthrough**, using supplied fixtures and saved example replies. It should establish whether Aaron can:

- Understand the proposals and distinguish them from his own decisions.
- Complete and save a review with clear attribution.
- Recover from a mistaken decision or refused save.
- Understand the effects of reconsidering, merging, splitting and rerunning.

Supply everything in one folder: the candidate, matching fixtures, a short guide and a simple results form. Keep v2 and v3 results clearly identified.

UAT may begin while disclosed issues remain outside the walkthrough, provided the tested paths work reliably and the limitations are explicit. Keep that candidate fixed during the sitting. For a replacement candidate, identify exactly which previous checks need repeating.

**5. Keep the release decision explicit.**

Release requires the required technical gates to pass, blocking defects to be resolved, UAT findings to be addressed or explicitly accepted, and registrar approval.

**Your next update should provide the consolidated issue list and the route to a UAT candidate, including an estimate and the uncertainties affecting it. Continue within the approved scope; merge and release remain held.**
