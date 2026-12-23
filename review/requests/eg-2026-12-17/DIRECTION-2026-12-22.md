# Product-owner direction of 2026-12-22 on the builder's acceptance

Received from Aaron Damiano, product owner, in reply to `ACCEPTANCE-2026-12-22.md`. Recorded verbatim by Claude, an
agent, at his direction. Earlier text there that names a Python stand-in or publisher access is superseded by item 2:
the consumer check is enterprise-run testing, and no proprietary implementation access is required.

> Accepted with the following clarifications. Please commit these updates.
> 1. Accept the three plan adjustments. Associate A with OS-13, make B a coordinated format revision with pinned v3 replay, and plan D/E’s shared revision with mockup review. Specify affected artifact versions and migration paths before implementation.
> 2. Replace the publisher-access dependency with enterprise-run testing. Prepare a frozen pack containing the synthetic CSV, NSC, saved SDD, checksums, instructions, numbered queries and expected results. The enterprise may return:
>    - graph output; or
>    - query results produced inside its environment.
>    Include the pack hash, publisher build identifier and Aaron’s three compatibility questions. Track pack preparation and enterprise turnaround separately. OS-13 remains open until the results establish compatibility or document the remaining gaps.
> 3. Correct G2 before sharing the pack. The multiline extension is advisory; it does not declare splitting. Core NSC already supports split normalization, and this roster contract declares none. Distinguish that from the remaining derived-record identity and lineage requirements. This fixture does not demonstrate per-code execution.
> 4. Record G1 as a confirmed SDD limitation. Bring a minimal proposal and estimate for relations between two non-record referents into the D/E assessment. Do not absorb it silently into the current estimate or alter source ownership to work around it. The consumer test must not require a board-to-project edge that this SDD cannot express.
> 5. Refresh the consumer guidance. Accepting format 4 while ignoring things, about, role or relation can change meaning. Test the job-title target, preserved assignment ownership, separate board/project targets and the explicit relation’s direction against an agreed projection contract.
> Continue the Agent/application demonstrations, distinguishing v3’s class-level checks from future instance-level reasoning. Keep the hand-authored demonstration clearly labelled.
>
> No proprietary implementation access is required.

## Where each item is carried out

| Item | Where |
|---|---|
| 1 | `project/EG-ENHANCEMENT-PLAN.md` §3: packages A, B and the coordination assumptions |
| 2 | Plan §3 package A, §4 decision 7, §5; `project/PLAN.md` steps and R9; the pack in `package-a/consumer-pack/` (branch `eg-package-a`) |
| 3 | `package-a/README.md`, G2 corrected before the pack is shared |
| 4 | Plan §3 coordination assumptions; `package-a/README.md`, G1; the pack's queries require no edge SDD cannot express |
| 5 | The pack's projection contract and queries |
