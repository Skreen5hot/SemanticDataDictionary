# SDD Service: plan

**Goal.** Turn a source's structure, a Jira Assets object schema or a Normalized Source Contract (NSC), into an
accepted, validated **Semantic Data Dictionary**: a JSON artifact mapping every object type (or entity), attribute,
reference and containment onto BFO/CCO. The structural work is mechanical and offline; the meaning is proposed by the
enterprise LLM through a copy-paste relay and accepted by a named person.

**Governing documents.**
- Decisions: [`DECISIONS.md`](DECISIONS.md), ADR-001 to ADR-011 (ADR-011: SDD reads the NSC).
- Spec pair: [`../spec/sdd-service.md`](../spec/sdd-service.md) v1.0 and
  [`../spec/sdd-operator.md`](../spec/sdd-operator.md) v1.0, both READY on the reference runs of 2026-12-21 and
  released as v3.0.0. (v0.8 and v0.9 were READY on 2026-12-07 for the v2.0 candidates.)
- Evidence and rulings: [`../review/register.md`](../review/register.md). Latest proposal released:
  [prop-008](../review/proposals/prop-008/prop-008.md) (v3.0.0); before it,
  [prop-007](../review/proposals/prop-007/prop-007.md).
- Messages to and from other teams: `communications/`, under the shared protocol in `Skreen5hot/communications`
  (see [`../CLAUDE.md`](../CLAUDE.md)).
- Method: *The Falsifiable Spec v0.4* (Specification-Refinement-System).

## Where things stand (2026-12-21)

| | Version | State |
|---|---|---|
| Current release | `v3.0.0`: service v1.0, operator v1.0, `sddVersion` 4 (prop-008) | Accepted by the registrar 2026-12-21; asset `sdd-v3.0.0.html`, sha256 `19c068c2…cff6`. Reads a Jira Assets schema or an NSC; a reply names the things a source is about (`review/register.md`) |
| Previous release | `v1.2.0` (`7d5d6f6`): service v0.7, operator v0.8, `sddVersion` 2 | Accepted by the registrar 2026-12-05 (project mode, EPS milestone M3). Reads Jira Assets schemas only |
| v2.0 release candidate | `v2.0.0-rc.2` (`55ac58f`): service v0.8 (R-S30 amended), operator v0.9, `sddVersion` 3; paired with NSC-GEN v0.4.1 (`effddf0`, `nsc-gen/1.2.0`) | Reference-verified 2026-12-10 and published as a prerelease, asset `sdd-v2.0.0-rc.2.html`, sha256 `8f805ee9…f836`. Reads a Jira Assets schema or an NSC. Final acceptance follows the pilot (N-5) |
| Earlier candidate | `v2.0.0-rc.1` (`4e8245a`) | Kept, unchanged (asset sha256 `fc5a0009…12317f`). Reads v0.4.1's multi-line entries as ignored extensions |
| `main` | v3.0.0, plus documentation | The online page serves `main`, so it shows v3.0.0. The v2.0 line's rc.3 (prop-009, page `47a82a54`) was merged to `main` on 2026-12-20 but not published as a release |

**v3.0.0 released** (2026-12-21), by the registrar's directions of 2026-12-21
(`review/proposals/prop-008/m8/registrar-direction-2026-12-21.md` and `-21b.md`). prop-008 was merged at `cb73b5b`,
and the reference runs passed there. The round's record is `review/proposals/prop-008/m8/CLOSEOUT.md`.

prop-007 steps N-1 to N-4 are done and merged. **N-5, the pilot, was run on 2026-12-11** ([`PILOT-RESULT.md`](PILOT-RESULT.md)): the technical path worked first time; the review found that attributes are not classified by what they are about (prop-008). **The registrar's decision (2026-12-11, revised the same day):** release v2.0.0 with rc.2's behaviour unchanged and its [known limitations](KNOWN-LIMITATIONS-v2.0.md), the template wording among them, after a short save-and-reopen check by the partner on the unchanged rc.2 page ([`PILOT-RECHECK.md`](PILOT-RECHECK.md)). **The check passed the same day** ([result](PILOT-RESULT.md#the-save-and-reopen-check-2026-12-11)): decisions persist, including a mistaken acceptance, which the page cannot then reconsider. **Final release approval is held** while the registrar reviews a focused correction-workflow proposal, [prop-009](../review/proposals/prop-009/), and decides its scope against v2.0.0. No rc.3. The decision was first *fix, then release*, with the template wording as rc.3's only fix; building it showed that a template change breaks the replay of saved reviews (backlog: *Template pinning*), so the registrar withdrew it. The Agent warning stays separate, for its own review, and none of this approves prop-008's implementation.

**The product owner's direction (2026-12-11, after reviewing prop-009 Draft 1).** Three lines of work:

- **prop-009 P1 and P2, option B:** the correction workflow in release candidate **v2.0.0-rc.3**, still `sddVersion` 3, including R-S35 for the C-S6 gap reproduced in [prop-009 §1.2](../review/proposals/prop-009/prop-009.md). Branch `prop-009`; the builder, judge and generator work separately; returned for review before merging. Final v2.0.0 approval stays held until it passes review. rc.3's check is scripted public-fixture checks plus the registrar's hands-on check; the partner did not test rc.3.
- **prop-008, the build authorized:** application **v3.0.0**, `sddVersion` 4, on branch `prop-008` (Draft 2, §5's milestones M1 to M5), progressing independently.
- **prop-007:** release closure (step 4) once the correction workflow passes review. N-6 stays deferred.

**R-S30 amended, merged at `16f81de`** (2026-12-10, registrar-approved at `16c0be1`): a multi-line entry may name its
attribute (ADR-011, agreed with NSC-GEN for its v0.4.1), and a slot's sum stays at most 2^53 − 1. Context `sdd-v2`
gains an explicit `collisionPolicy` term (`@vocab` already mapped it, so rc.1 loses nothing). Final compatibility on
built NSC-GEN v0.4.1 (`effddf0`, `nsc-gen/1.2.0`) passes (`review/register.md`).

**rc.2 published** (2026-12-10), by the registrar's sequence: the R-S30 amendment merged; permanent witnesses from
real v0.4.1 output merged at `55ac58f`; every reference suite passed there; `v2.0.0-rc.2` tagged at `55ac58f` with
its asset and hash, rc.1 kept. Still to do: the results notice to NSC-GEN, brought to the registrar before it is
sent.

## Next steps, when work resumes

1. **Check the board** for messages to SDD (the session hook runs `node tools/comms-inbox.mjs`), and record any.
2. **Confirm nothing drifted:** `main` still builds the rc.2 bytes (`node tools/build-site.mjs`, then compare
   `dist/index.html` with the asset's sha256), unless a later change was approved.
3. **Run the pilot (N-5)** as one sitting by [`PILOT-SESSION.md`](PILOT-SESSION.md), on the saved rc.2 asset (2026-12-11; it supersedes
   [`PILOT-PLAN-v2.md`](PILOT-PLAN-v2.md)). The partner organization makes one contract with NSC-GEN v0.4.1, makes one pass with its approved LLM,
   and has a domain expert review a sample. Its [return form](PILOT-RETURN-FORM.md) comes back to the registrar. The
   rerun cases are covered by the witnesses, not the pilot. *Done 2026-12-11:* [`PILOT-RESULT.md`](PILOT-RESULT.md).
4. **On the pilot's outcome** (the registrar decides):
   - *Release v2.0* (**chosen, 2026-12-11**, after the save-and-reopen check, which passed the same day; **held** for the scope decision on prop-009): record the acceptance (specs' status lines, ADR-011, register), tag `v2.0.0` with its HTML asset
     and sha256, update the README's status, and tell EPS and the other teams by message.
   - *Fix, then release* (chosen first on 2026-12-11, then withdrawn; see above): fix only demonstrated defects, through the usual builder and judge split; tag `v2.0.0-rc.3`
     after the reference runs pass; re-check it on the real contract.
   - *Stop and reassess:* a scope decision for the registrar.
5. **After v2.0:** the backlog below, in the order the registrar sets.

## Backlog and open items

None of these blocks the pilot.

| Item | What | Waiting on |
|---|---|---|
| **Correction workflow (prop-009)** | P1 Reconsider and P2 Clear decision, with R-S35: in progress for rc.3 (option B). P3, an expert's corrected proposal, is assessed separately; it may join `sddVersion` 4 only by an approved amendment before that format is final | P1 and P2: the review of rc.3. P3: a separate assessment |
| **Template pinning** | Any change to the prompt template breaks the replay of saved reviews, because every work format's replay receives the current template. Found while building rc.3 (branch `rc3-template-wording`, kept unmerged for reference) and confirmed by the registrar: a v1.2 review no longer rebuilds; an unfinished rc.2 draft resumes without an error but with the changed prompt and different SDD bytes; a committed rc.2 SDD stays readable but its review details become unavailable. Needs explicit template selection for each work format and version, with tests for both unfinished drafts and committed reviews. Only then the template wording ("the source record") | Its own design and review (registrar, 2026-12-11) |
| **OS-11** | An all-carried rerun should be savable: recheck carry eligibility, keep acceptance and provenance records byte for byte, update source metadata and the identity snapshot, explicit save. A C-S6 change with witnesses. Today such a rerun (or a removal-only change) ends at a carried draft that cannot be saved | Registrar's scheduling. Could also add a check that `open` and `mappings` stay disjoint (N-4 ruling) |
| **OS-9 and validator 1.1.1** | Datatypes for NSC `date`, `datetime` and `time` (today `null` with FL-DATATYPE-PENDING), and the re-pin to `nsc-validator/1.1.1` (NSC-VAL v0.3.3: their forms and XSD bindings; an `enum` value out of form makes a contract invalid). A separate reviewed change after the pilot (registrar, 2026-12-10): check the stricter admission, producers' timestamp formats (Jira's `+0000` offset is not in the form) and compatibility with the Python RML stand-in. The validator checks `enum` values only, never source data | After the pilot |
| **Raw-data intake** | Opening raw CSV or JSON in the page and producing a contract | On hold: outside N-5, until the workbench settles SPW-Q12 (capability-owned steps) |
| **Project-folder ownership** | SPW-Q11. Proposed split, not decided: EPS owns persistence and integrity, the workbench folder access and cross-stage coordination, SDD its semantic session, replay and acceptance rules. Project mode stays as it is meanwhile | The workbench (SPW-ARCH) |
| **N-6: retire the Jira reader** | Only after a Jira-to-NSC producer exists (R3) | NSC-GEN: fits, not scheduled |
| **R2** | NSC-GEN writing contracts into a project's `normalized/` | Held by NSC-GEN until the workbench decides who writes to projects |
| **R4, R6, R7** | NSC gaps: type hierarchy, source scope, entity-level `sourceId` | NSC, accepted for later editions (R6 answered: `contractId` is the source scope) |
| **R9** | When RML applies null-equivalents | RML. A Python stand-in implementation exists (registrar, 2026-12-07); its compatibility with the SDD-RML contract has not been reviewed |
| **OS-7** | Independent verification of `tools/citations.mjs` | Built and mutation-tested; independent check pending |
| **Domain and range from Ontology-Template** | OT's property files are on its `main` (`037e464`), unreleased; SDD still derives domain and range from `vendor/cco-upstream/` | An OT release, then a re-pin |

**Outside this repository.** SPW-ARCH v0.4.1 (the workbench architecture, updated with SDD's facts) is drafted in
`ariadne/docs/03-specifications/`, not yet committed there.

## How the work is done

- **The registrar decides.** Nothing merges to `main` without the registrar's approval. Each prop-007 step was built
  on its own branch, reviewed, recorded (spec status lines, ADR-011, register), then merged.
- **Builder and judge are independent.** A builder agent writes `src/`, `site/` and their tests from the spec. A
  judge agent writes the harnesses (`harness/`, `tools/run-witnesses.mjs`, `tools/lib/nsc-spec.mjs`) from the spec
  without reading the product's code. Witness files are issued by an independent reference generator
  (`review/proposals/prop-007/aids/gen.cjs`). Neither side edits the other's files. Mutant builds check that the
  judge catches faults.
- **Messages to other teams** go through `communications/` and are announced on the board (`tools/alert.py`);
  recording a message is not agreeing with it.

### Checks

Before any commit to `spec/`, `fixtures/`, `src/`, `site/` or `tools/`:

```
node tools/build-site.mjs
node tools/run-witnesses.mjs          node tools/witness-check.mjs
node tools/registry-check.mjs         node tools/citations.mjs
node tools/oracle-check.mjs           node tools/vendor-check.mjs
node tools/build-term-list.mjs --check
node src/test/witnesses.mjs           node src/test/schemas.mjs
node src/test/project-mode.mjs        node src/test/site.mjs
node harness/h-o1.mjs   node harness/h-o2.mjs   node harness/h-o3.mjs
PYTHONIOENCODING=utf-8 python harness/os1_judge.py
```

After a spec edit, `node tools/citations.mjs --write` rebuilds the citation tables and
`node tools/registry-check.mjs --write` the "Cited by" cells. Property runs: `node harness/props/v-s.mjs` (V-S1 to
V-S8) and `node harness/props/v-o.mjs --n 300` (V-O1 to V-O3); full size takes about half an hour on the reference
runner. `node tools/mutation-test.mjs` when a check changes.

**On GitHub:** *Operator acceptance* (every push to `main`: witnesses, tests, H-O1 to H-O3, then H-O1 against the
published page), *pages* (deploys `main`), and *Release verification* (os1_judge, envelopes, V-S1 to V-S8 at full
size over G1 and G3, V-O1 to V-O3 at n = 300; limit 240 minutes, first full run 26 and 30 minutes).

### Working notes

- The repository is under OneDrive, which can lock files in `.git`. A merge once failed with `unable to write
  .git/index`; checking that the working tree matched the branch and writing the merge with `git read-tree` and
  `git commit-tree` recovered it. Two stale worktree folders (`.git/worktrees/rc1-src`, `sdd-main`) could not be
  deleted while locked; they are safe to remove by hand.
- Run `harness/os1_judge.py` with `PYTHONIOENCODING=utf-8` on Windows.

## The workflow the service implements

```
 Jira Assets schema JSON, or a Normalized Source Contract (nsc/1.0)
        │  (1) parse: offline, deterministic; a contract is admitted only if complete and valid
        ▼
 Structural inventory ── types or entities, attributes + types, identity, references, containment;
        │                ambiguities and contract findings flagged
        │  (2) skeleton
        ▼
 SDD skeleton ── every item present, meaning fields empty
        │  (3) prompt: skeleton + pinned BFO/CCO term list + output JSON Schema + rules
        ▼
 ┌──────────── air gap (manual relay, ADR-004) ────────────┐
 │  user pastes prompt → enterprise LLM → user pastes reply │
 └──────────────────────────────────────────────────────────┘
        │  (4) check: format · coverage · permitted terms · BFO categories · rules
        ├── errors ──► (5) repair prompt (errors only) ──► relay again
        ▼
 Proposed mappings ── (6) a named person accepts or rejects each one
        ▼
 Accepted SDD (+ acceptance record: who, what, when, which LLM round)
        │  (7) rerun: a new schema or contract + the previous SDD → only what changed goes back to the LLM
```

Applying an accepted SDD to data to produce RDF is a separate service (RML), out of SDD's scope.

## Capabilities

| Id | Capability | Status |
|---|---|---|
| C1 | **Parse**: Jira Assets schema or NSC → structural inventory, with flagged ambiguities and contract findings | Built (NSC in v2.0) |
| C2 | **Skeleton**: inventory → SDD skeleton (all items, meaning fields empty) | Built |
| C3 | **Prompt**: skeleton + term list + output schema + rules → prompt text | Built |
| C4 | **Check**: pasted LLM reply → itemized errors, or a validated proposal | Built |
| C5 | **Repair prompt**: errors → follow-up prompt for the same batch | Built |
| C6 | **Accept**: per-mapping accept or reject → accepted SDD plus acceptance record | Built |
| C7 | **Rerun**: new schema or contract and the previous SDD → only new or changed items go back to the LLM | Built (NSC in v2.0, scoped by `contractId`) |

## History

- **v1 (2026-10-27 to 2026-11-02).** Decisions ADR-001 to ADR-008 and the ground truth (pinned ontologies, term list,
  fixtures, Atlassian schema); the spec pair graded over three cycles (prop-001, prop-002); then incremental build with
  independent executable verification: the core C1 to C6, rerun C7, the offline page, and release verification
  (`v1.0.0-rc.1`, 2026-10-29). The simplified attribute contract (`sddVersion` 2, `v1.0.0-rc.2`) followed the external
  ontological review. The enterprise pilot on a real Jira Assets schema ([`PILOT-PLAN.md`](PILOT-PLAN.md)) ended in
  "fix, then accept": one usability defect fixed in `v1.0.0-rc.3`; the registrar accepted v1 on 2026-11-02 (`v1.0.0`).
- **`v1.1.0` (2026-11-04).** The class hierarchy comes from Ontology-Template's registers (ADR-009, pin `7cfdfbf`).
  The BFO category checks needed it (ADR-008 chose a derivation from the pinned CCO file until Ontology-Template
  shipped the register).
- **`v1.2.0` (2026-12-05).** Project mode on an edge-project-store folder (ADR-010, prop-005, prop-006; EPS M3), and
  reruns carry an acceptance only when nothing it depends on changed.
- **v2.0 (prop-007, 2026-12-05 to 2026-12-07).** N-1, specs v0.8 and v0.9 (`6b2a541`); N-2, the NSC reader and
  re-issued witnesses (`f4615c0`); N-3, accept and rerun on NSC input, generator G3 (`2f68819`); N-4, the page and
  project mode (`ef60bc8`); `v2.0.0-rc.1` at `4e8245a`. Each step's rulings are in the spec's §11 and the register.

The full record is in [`../review/register.md`](../review/register.md) and the git history.
