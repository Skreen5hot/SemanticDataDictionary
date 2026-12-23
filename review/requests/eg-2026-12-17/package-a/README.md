# Package A: v3.0.0 targeting demonstration and consumer check

Started 2026-12-22 by Claude, an agent, SDD builder/orchestrator, at the direction of Aaron Damiano, product owner
(`../ACCEPTANCE-2026-12-22.md`). Baseline: released SDD v3.0.0 (`188c8e6`), unchanged. Nothing here changes the
application, a schema, a witness or a fixture. These are demonstration records, not witnesses.

## What is demonstrated, and what is not

- **Demonstrated:** what SDD v3.0.0's format and checks can record, and what they refuse, for each case.
- **Not demonstrated:** that an LLM would propose these mappings. Each reply here is **hand-authored** by the agent
  in place of the enterprise LLM, and named `reply-hand-authored.txt`. It went through the same `check` and `accept`
  as a real reply.
- **The data is synthetic:** invented rows with no enterprise content.
- **Consumer side (OS-13):** enterprise-run testing of the frozen pack in `consumer-pack/` (the direction of
  2026-12-22, `../DIRECTION-2026-12-22.md`). No proprietary implementation access is required.

## T1: roster (assignment, role, job title, project, board URL, codes): done

Input `t1-roster/roster.csv` has four synthetic rows. The contract `roster.contract.json` was made by NSC-GEN
v0.4.1 (`Skreen5hot/cism2nsc` at `effddf0`, `nsc-gen/1.2.0`, the build SDD's v0.4.1 witnesses use), run from its
own repository:

```
node cli/nsc-gen.mjs roster.csv --contract-id nsc:example:roster --entity-name Assignment --key assignment_id \
  --generated-at 2026-12-22T00:00:00Z --pretty
```

The contract is unedited. SDD's pinned `nsc-validator/1.0.0` gives `valid=true`, level 2, readiness `ready`, 0
diagnostics. Then, with v3.0.0's CLI (`node src/cli/sdd.mjs`):

```
parse roster.contract.json --out inventory.jsonld
skeleton inventory.jsonld --out skeleton.jsonld
prompt skeleton.jsonld inventory.jsonld --out-dir .
check skeleton.jsonld prompt-1-of-1.txt reply-hand-authored.txt --out report.jsonld      # validated
accept skeleton.jsonld inventory.jsonld decisions.json --checked report.jsonld reply-hand-authored.txt --out sdd.jsonld
```

Every step exited 0. The check was `validated`, with the expected advisories: W-CHK-THING-ICE and W-CHK-GENERIC on
the two things classed as information content. `decisions.json` confirms both things (R-S38) and chooses one
relation. The acceptance time in `sdd.jsonld` is the time of the run, so a rerun gives different bytes.

| Request case (SDD v0.3 §4) | What `sdd.jsonld` records | Result |
|---|---|---|
| Job title names the role; ownership stays on the assignment | `att:#/job_title`: `source.owner` `ent:#`; `about` `th:att:#/job_title`, an Occupation Role (`cco:ont00000984`); `role` `designates`; `iceClass` Designative Name. The record type's referent stays the Act of Assignment | **Supported by v3.0.0** |
| Team role, member and team as their own things | `att:#/role`, `att:#/member` and `att:#/team` are each `about` their own thing; `member` has the person's checked relation `bfo:BFO_0000057` (*has participant*) from the assignment | **Supported** |
| Board URL does not designate the project | `att:#/board_url` is `about` the board (its own thing, confirmed); the project is a separate thing named by `att:#/project` | **Supported** |
| Record the chosen relation between the board and the project | Not expressible. R-S42 relates only the record type's referent (the assignment) to an attribute's thing; there is no relation between two non-record things | **G1: confirmed SDD limitation** |
| Each parsed code maps to its own referent | **Not demonstrated by this fixture.** The contract declares no split for `codes` (one string, cardinality at most 1), so a row's value is the whole cell. The accepted mapping says that one value designates one classification, which does not hold for a multi-code cell. See G2 | **Not demonstrated** (G2, corrected) |

**G1: a confirmed SDD limitation.** v3.0.0 cannot record a relation between two things when neither is a record
type's referent: board to project, member to team role, member to occupation. The request's §4 asks for one. It is
the "human-chosen relation between referents" that SDD v0.3 §2 R3 keeps apart from roles. A minimal proposal and
estimate go to the D/E assessment. G1 is not absorbed into the current estimate, and source ownership is not altered
to work around it (the direction of 2026-12-22, item 4). The consumer pack requires no such edge.

**G2: corrected 2026-12-22 (direction, item 3).** The first version of this section said that splitting
lines is NSC-GEN's extension and that an executor reads it from the contract. That was wrong.
`nsc-gen:generation.multiline` is advisory. It reports that observed values span lines, and SDD's inventory turns
it into `FL-MULTILINE`, but it declares no splitting. Core NSC 1.0 already supports split normalization (the `split`
operation of an attribute's `normalization`). This roster contract declares none: `att:#/codes` is one string with
cardinality at most 1, so this fixture does not demonstrate per-code execution. Two needs are separate:

- **Per-code values:** a contract that declares split normalization on the column. Core NSC already expresses this;
  no extension is needed. NSC-GEN v0.4.1 did not declare it for this input. Whether it should is for NSC-GEN.
- **What core NSC cannot yet express:** a derived part's own record identity and its lineage to the source value,
  and references from derived parts (NSC v0.3 R1 to R3). These remain awaiting NSC.

The consumer pack leaves out the `codes` column for this reason.

## T2: team as an agent, and a team that uses an application: done

`t2-team-application/` was made the same way as T1. It has three synthetic rows (usage, team, capability,
application, usage note), and its contract was made by NSC-GEN v0.4.1 at `effddf0`: valid, level 2, `ready`, 0
diagnostics. The reply is **hand-authored** (`reply-hand-authored.txt`). The check was `validated`, with one
advisory: W-CHK-THING-ICE on the application. The accept exited 0, and all times are fixed (`decisions.json`).

The record type's referent is the team, a Group of Agents (`cco:ont00000300`). The person's relations
(`decisions.json`) are:

| Field | `about`, `role` | Relation chosen | What v3.0.0 checks (class level, R-S8, R-S42) | What the saved SDD says |
|---|---|---|---|---|
| `capability` | the capability (Agent Capability), `designates` | `cco:ont00001954` *has capability* (domain Agent, range Agent Capability) | Range passes. Domain fails only as an **Agent case**: the term list does not state that Group of Agents is under Agent, so it is admitted in the chooser's second group, "fail only by Agent cases" | Only the CURIE. Nothing in `sdd.jsonld` records that it was admitted as an Agent case |
| `application` | the application (Directive ICE, confirmed), `designates` | `cco:ont00001813` *uses* | *uses* has no named domain or range. It passes because nothing about it can be checked (the chooser's third group) | Only the CURIE. Nothing records that it was **checked for nothing** |
| `usage_note` | the team, `describes` | none | — | The note qualifies the *use*, but v3 can only make it describe the team. It is `rationale`-level evidence, not a limitation attached to the relation |
| `usage_id` | `record`, no role | none | — | The row's own identifier, about the record, not the team |

**Class level now, instance level later.** v3.0.0 judges classes only. A team becomes an Agent when it has an Agent
Capability (request §3.2), which is a fact about instances. SDD neither reads nor infers it. So the `capability`
column, which is that capability in the data, changes no check result: with the column or without it, *has
capability* gives the same Agent case, and the decision is left to the person. Showing that this team is an Agent
needs instance-level reasoning over published data, which is package F's assessment. Nothing in v3 claims it.

**Findings, confirmed on v3.0.0:**

- **T2-a (package B):** the saved SDD does not say how a relation passed: by a named check, as an Agent case, or
  checked for nothing. A consumer cannot tell them apart. The page shows the groups while the person chooses, but
  the SDD does not record them. B's unchecked findings, and their place in the format, cover this.
- **T2-b (package E):** a qualification of a chosen relation (here "read-only reporting") has no place in format 4.
  It is the qualification need of request R8.
- **T2-c (ontology governance, R12):** the pinned CCO 2.0 term list has no Software class, so the application is
  classed as Directive Information Content Entity and must be confirmed. This is an observation, not a proposed
  change.

## Consumer pack v1 (OS-13): prepared and frozen

`consumer-pack/` is frozen. **Pack hash** (the SHA-256 of `consumer-pack/SHA256SUMS.txt`, which lists all 32
files): `1ef1c1ac164e471dd818d1b83c1199f71dfb79342a4fee7e12d31b2a9762b34f`. Any change makes a new pack version.

- **Inputs:** a separate roster run without the `codes` column (G2), from NSC-GEN v0.4.1 to SDD v3.0.0. The
  reply is hand-authored and labelled so. All times are fixed, so the saved SDD (`a6b7195c…`) is byte-identical
  across two runs.
- **Projection contract:** `PROJECTION.md`, proposed for agreement, not yet agreed. Its queries test the
  job-title target, preserved assignment ownership, separate board and project targets, and the chosen relation's
  direction. No query requires a board-to-project edge (G1).
- **Expected results, checked independently:** an agent that read only `PROJECTION.md`, the inputs and the query
  bodies wrote its own projection. On all 11 queries, its results agreed with its reasoned answers and with
  `expected.json`. Its seven findings on the text were all corrected before freezing: the `bfo:` expansion, the
  predicate count, the `trim` default, limits on extra output, one node per record and thing, presence under the
  contract's absence rules, and the literal's datatype.
- **Controls:** the reference projection passes Q01–Q10. Each required query is failed by at least one of four
  deliberately wrong projections (owner as target; relation reversed; ownership moved to the target; relations
  invented).

**Tracking:** pack preparation is SDD's effort and is done. Enterprise turnaround starts when Aaron sends the pack,
and is tracked apart. OS-13 stays open until the results establish compatibility or document the remaining gaps.

## Still to do in package A

| Case | Status |
|---|---|
| Cross-contract composite-key reference (NSC R7/R8) | **Awaiting NSC**: no conforming contract can express it; listed, not demonstrated |
| Same-observation references, multiple identity sources, one column read twice (NSC R4, R6, R11) | **Awaiting NSC**: listed, not demonstrated |
| Consumer of SDD format 4: does the publisher read `things`, `about`, `role` and `relation`, and not use the structural owner as the target? (OS-13) | Pack prepared and frozen (above). Enterprise turnaround: not yet started, tracked separately. OS-13 stays open until the results establish compatibility or document the remaining gaps |
| Confirmed gap list | At A's end, with G1, G2 and the consumer results |

## Waiting on

- **The enterprise:** results of the consumer pack, relayed by Aaron, the sole enterprise liaison. Its turnaround is
  tracked apart from SDD's effort. The pack was released for pull on 2026-12-22 with [COVER-NOTE.md](COVER-NOTE.md);
  turnaround counts from that date. A fresh `git clone` with `core.autocrlf=true` and GitHub's branch ZIP were both
  checked that day and reproduce the pack hash.
- **From NSC:** nothing new. The joint-work notice (discussion 35) is announced and awaiting their reply; SDD sends
  nothing more meanwhile.
