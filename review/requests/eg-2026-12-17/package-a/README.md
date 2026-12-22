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
- **Consumer side (OS-13):** not started. It waits for the Python RML stand-in/publisher (see *Waiting on*).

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
| Record the chosen relation between the board and the project | Not expressible. R-S42 relates only the record type's referent (the assignment) to an attribute's thing; there is no relation between two non-record things | **Gap G1** (SDD) |
| Each parsed code maps to its own referent | Class level: `att:#/codes` `designates` a classification, `iceClass` Code Identifier. The inventory flags `FL-MULTILINE` (count 2), taken from NSC-GEN's extension `nsc-gen:generation.multiline`. The SDD does not restate the splitting: an executor must read it from the pinned contract (`source.contractSha256`) | **Class level supported.** Per-code identity and references are **awaiting NSC** (G2) |

**G1 (SDD gap, confirmed).** v3.0.0 has no relation between two things that are neither of them a record type's
referent: board to project, member to team role, member to occupation. The request's §4 asks for one. It is the
"human-chosen relation between referents" that SDD v0.3 §2 R3 keeps apart from roles. It needs its own scope
decision (gate decision 1 or 5). No change is proposed here.

**G2 (awaiting NSC, confirmed).** Splitting lines is NSC-GEN's extension, not core NSC. A part's own identity and
its references are NSC v0.3 R1 to R3 (chained derivations, identity and references from derived parts). SDD keeps
the class-level mapping and does not invent a per-part form. The contract stays the authority.

## Still to do in package A

| Case | Status |
|---|---|
| Team as an agent: W-CHK-RANGE-AGENT with and without a capability assertion (request §3.2, §4) | Next, on v3.0.0 |
| Team uses application, with a recorded limitation (request §4) | Next: the relation is supported; the limitation is `rationale` only (package E) |
| Cross-contract composite-key reference (NSC R7/R8) | **Awaiting NSC**: no conforming contract can express it; listed, not demonstrated |
| Same-observation references, multiple identity sources, one column read twice (NSC R4, R6, R11) | **Awaiting NSC**: listed, not demonstrated |
| Consumer of SDD format 4: does the publisher/Python stand-in read `things`, `about`, `role` and `relation`, and not use the structural owner as the target? (OS-13) | **Waiting on the stand-in**; `t1-roster/sdd.jsonld` is its first input |
| Confirmed gap list | At A's end, with G1, G2 and the consumer results |

## Waiting on

- **From Aaron:** where the Python RML stand-in/publisher lives, its version, and how to run it. OS-13 cannot start
  without it.
- **From NSC:** nothing new. The joint-work notice (discussion 35) is announced and awaiting their reply; SDD sends
  nothing more meanwhile.
