# SDD v2.0 pilot plan (prop-007 N-5)

> **Superseded by the session guide** ([`PILOT-SESSION.md`](PILOT-SESSION.md)), 2026-12-11. The partner organization can give hours, not weeks, so the pilot is now one sitting with a [return form](PILOT-RETURN-FORM.md). This three-week plan is kept for reference.

Semantic Data Dictionary, release candidate `v2.0.0-rc.2` (tagged 2026-12-10 at `55ac58f`, after SDD's reference
verification passed there), paired with the contract producer NSC-GEN v0.4.1 (`nsc-gen/1.2.0`). It replaces rc.1
(2026-12-07, `4e8245a`) for this pilot. **Status:** draft for team review.

Run the SDD page on a real **Normalized Source Contract** (NSC) inside the enterprise, with our own reviewers and our
approved LLM. The pilot shows whether SDD v2.0 is usable, and whether its acceptance and rerun rules hold, on a real
contract. Its findings go to the registrar, who decides whether v2.0 is released. The first pilot, for v1 on a Jira
Assets schema, is in [`PILOT-PLAN.md`](PILOT-PLAN.md).

| | |
|---|---|
| Duration | about 3 weeks |
| Scope | one real contract, its saved SDD, and four reruns (below) |
| Decision owner | the registrar |

## 1. Goal and scope

SDD v2.0 has passed its acceptance checks on synthetic contracts. The pilot answers what those checks cannot: does it
hold up on a real contract, with our LLM, in the hands of the people who will use it?

**In scope**
- A complete dictionary for one real contract, saved twice: a partial baseline, then a fully accepted one.
- Resuming a draft after the browser is closed.
- Four reruns: continuing an unfinished review, an unchanged extract, changed mappings, and a change of source scope.
- Logging every problem, including confusing steps, and reviewer judgement on the LLM's proposals.

**Out of scope**
- **Raw-data intake.** The page does not take raw CSV or JSON. The contract is made by its producer, outside SDD. Raw
  intake waits on a workbench decision (SPW-Q12).
- **Changes to project mode.** The page's project folders work as in v1.2, standalone. Who should own folder handling
  in the end is an open workbench question (SPW-Q11). It changes nothing in this pilot.
- **RDF, bundles and traceability.** Nothing here generates RDF. The pilot cannot show that a release bundle is ready,
  or that a graph traces back to its source. RML has a Python stand-in implementation (registrar, 2026-12-07), whose
  compatibility with the SDD-RML contract has not been reviewed; RDF stays outside this pilot either way.
- **OS-11.** Saving a rerun in which every mapping carries over is not possible in this release (see §10).
- New features, or changes to the agreed contract. During the pilot only demonstrated defects get fixed.

## 2. How the tool works with a contract

The tool is one HTML page. It runs offline in Chrome or Edge, opened from a local file, and makes no network
requests after it loads. Nothing we open or paste into it leaves the machine.

1. **Open the contract** (or, in a project folder, **Add schema**: the contract is added as kind `nsc` and listed by
   its `contractId`). The page admits a contract only if it is complete and valid. It then shows a summary,
   `Ready for execution.` or `Not ready for execution. This does not block review.`, and **Contract findings (n)**.
2. **Build prompt, then copy.** A person pastes each prompt into the approved enterprise LLM.
3. **Paste reply, then check.** A rejected reply produces a repair prompt for another round.
4. **Review.** A named reviewer accepts or rejects each proposed mapping. Nothing is accepted automatically.
5. **Save SDD.** In a project folder, **Save SDD to project**; otherwise a new file `sdd-YYYYMMDDTHHMMSSZ.jsonld`.
6. **Reruns.** When a newer version of the contract (same `contractId`) is added, **New SDD from this** on the saved
   SDD starts the rerun. Otherwise, open a contract and use **Rerun from current SDD**: the project's current SDD is
   the previous SDD. Only changed and added items go back to the LLM. (Where the browser cannot open folders, the page
   offers single files instead: open the saved SDD as the previous SDD, then the contract. The pilot uses project
   folders throughout, so it does not use this route.)

A reply that passes the checks is *validated*, not correct. Only the reviewer decides whether a mapping means the
right thing.

## 3. Roles

One person may hold more than one role. Names are filled in at kickoff.

| Role | Responsibilities | Name |
|---|---|---|
| Registrar | Owns the contract of the SDD service. Rules on anything contested, decides whether a problem is a defect, and decides on release. | Aaron Damiano |
| Pilot lead | Runs the schedule, keeps the break-event log, writes the pilot report. | TBD |
| Contract producer | Produces the contract and its later versions with the contract's producer (for example NSC-GEN), at a recorded version, and explains what its entities and attributes mean. | TBD |
| Reviewers (1–3) | Accept or reject each mapping under their own name. | TBD |
| Operator | Runs the page and carries prompts and replies between the page and the LLM. | TBD |
| IT / security | Approves running the HTML file offline and sending contract text to the enterprise LLM. | TBD |

## 4. Before we start

- [ ] **A real contract.** A Normalized Source Contract (`nsc/1.0`) for one enterprise source, produced inside the
  enterprise. It must be complete and pass the NSC validator; it need not be ready for execution. Record its
  `contractId`, its producer and the producer's version (`generator` and `generatorVersion`), and its SHA-256.
- [ ] **A plan for its later versions.** The reruns in phase 3 need, from the contract producer:
  - an **unchanged extract**: a new extract of the same source, same `contractId`, with nothing mapped changed;
  - a **changed extract**: same `contractId`, in which at least one entity or attribute that survives is added or
    changed (a change that only removes items leaves nothing to prompt, and cannot be saved: OS-11);
  - a **contract for another source**, with another `contractId`.
- [ ] **Security approval** to open a single local HTML file in Chrome or Edge. No install and no server; its
  content-security policy forbids network connections.
- [ ] **LLM approval** to send contract text to the enterprise LLM. From our contract, prompts carry these fields
  and no others (SDD R-S29):
  - each **entity**: key, kind, name, description, collections (each one's artifact name and expression), identity;
  - each **attribute**: key, kind, name, description, owner, value kind, format, cardinality;
  - each **reference**: key, kind, name, description, owner, target, cardinality;
  - each **containment**: key, kind, name, child, container.

  They carry no data values, enum values, lookup tables, normalization arguments, evidence, absence policies or
  validator findings. The rest of each prompt is the tool's fixed instructions and the BFO/CCO term list.
- [ ] **The verified release candidate** (below), saved once and used for the whole pilot.
- [ ] **Named reviewers**, each with time booked.
- [ ] **A project folder inside the enterprise** (keep its path under about 140 characters), plus a copy of the
  break-event log template.

### Getting and checking the page

Download the release asset once, check its hash, and use that saved file for the whole pilot. Do not use the online
page: it follows the repository's main branch and can change during the pilot.

```powershell
Invoke-WebRequest https://github.com/Skreen5hot/SemanticDataDictionary/releases/download/v2.0.0-rc.2/sdd-v2.0.0-rc.2.html -OutFile sdd-v2.0.0-rc.2.html
Get-FileHash .\sdd-v2.0.0-rc.2.html -Algorithm SHA256
```

The hash must equal the release asset's:

```
8f805ee9d5a8fd1c06206814f8a1908c31a41cb7c16b666c52f6e1928b56f836
```

The same bytes can be rebuilt from the repository: check out tag `v2.0.0-rc.2` and run `node tools/build-site.mjs`;
`dist/index.html` is the asset.

## 5. Phases

### Phase 1 — Prepare (week 1)

- Kickoff: confirm roles, the contract and the timeline.
- Complete every item in [Before we start](#4-before-we-start).
- Dry run in a scratch project folder with the synthetic contracts shipped with the tool:
  `fixtures/nsc/teams.contract.json`, then `fixtures/nsc/teams-v2.contract.json` as its later version. Every mapping
  carries over to the second, so the dry run also shows the unsavable carried draft (OS-11, §10).

**Done when** the dry run produced a saved SDD and every prerequisite is checked off.

### Phase 2 — First dictionary and its two baselines (weeks 1–2)

The reruns need two saved SDDs, each a known starting point. Record each one's SHA-256 and its counts (accepted,
rejected, open).

- **Add schema** with the contract. Record the summary line, the readiness line and the number of contract findings.
- Relay each prompt batch to the LLM. Check each reply and use repair prompts until it validates. Log the rounds.
- **Resume.** Partway through, close the browser. Reopen the page and the project folder, and **Resume** the draft.
  Confirm that every decision made before closing is still there.
- **Baseline P (partial).** With some items accepted and some still undecided or rejected, **Save SDD to project**.
- **Continuing an unfinished review.** Open the same contract and use **Rerun from current SDD** (**New SDD from
  this** is disabled while the contract has no newer version). Expected: the accepted mappings are unchanged and keep
  their acceptance; the open items are listed under Added and go back to the LLM.
- **Baseline F (fully accepted).** Accept every item, so that none is rejected or open, and **Save SDD to project**.
  If the reviewers cannot accept every item, log which and why; the unchanged-extract case then cannot be run as
  designed, and the report says so.

**Done when** Baselines P and F are saved and their hashes recorded.

### Phase 3 — Reruns (weeks 2–3)

Run the cases in this order. Cases 1 and 2 start from Baseline F, the project's current SDD; case 3 starts from the
SDD saved in case 2, which is then the current one. For each case, record the previous SDD's SHA-256 and compare the page's plan (unchanged, changed,
added and removed) with what actually changed.

| Case | How | Expected |
|---|---|---|
| **1. Unchanged extract** | **Add schema** with the unchanged extract (a newer version of the contract), then **New SDD from this** on Baseline F | Every mapping is unchanged and keeps its acceptance; nothing goes to the LLM. **The draft cannot be saved** (OS-11, §10): record that it happened, then **Discard draft**. It is a known limitation, not a defect |
| **2. Changed mappings** | **Add schema** with the changed extract (at least one surviving item added or changed), then **New SDD from this** on Baseline F | Only changed and added items go back to the LLM; unchanged mappings keep their original acceptance; removed ones are retired. The merged SDD saves |
| **3. Source-scope change** | **Add schema** with the contract for another source, select it, then **Rerun from current SDD** | Nothing carries over: the plan shows the source change, and every item is reviewed again |

**Done when** each case is run and logged, and every SDD that can be saved is saved.

### Phase 4 — Report (week 3)

- Compile the measures and the break-event log.
- Collect each reviewer's assessment: would they rely on the dictionary, and what slowed them down?
- Send the report to the registrar with a recommendation (see [Exit criteria](#11-exit-criteria)).

## 6. Guidance for reviewers

The guidance of the first pilot holds ([`PILOT-PLAN.md`](PILOT-PLAN.md) §6): validated is not correct; record and
referent are different; nesting is not parthood; be specific, or say you can't be; when unsure, reject. With a
contract:

- **Findings do not block review.** A contract that is not ready for execution can still be reviewed. Read the
  findings; they describe the contract, not your mappings.
- **Identity is the producer's.** An entity's identity and display come from the contract. A change to them alone does
  not reopen a mapping.
- **Note what each attribute is about.** For each attribute, note whether its values name or describe something other
  than what the record is about, such as a person, an organization, a place, a system or an event. Answer *yes*, *no*
  or *unsure*, and for *yes* give the kind of thing in a few general words. This is evidence for a later change
  (prop-008). It does not affect whether you accept the mapping.

## 7. What we record

**Measures**
- The contract: `contractId`, producer and its version, SHA-256, readiness, number of findings; entities,
  attributes, references, containments; flags.
- The page: the release candidate's SHA-256.
- Baselines P and F: each one's SHA-256 and counts; for each rerun, the previous SDD's SHA-256.
- Prompt batches, and relay rounds per batch; share of replies validated on the first round.
- Mappings accepted, accepted without a specific classification, rejected and left open.
- Attributes whose values are about another thing: counts of *yes*, *no* and *unsure*, and for *yes* a count per
  kind of thing (person, organization, place, system, event, other). Counts only, never the attribute names.
- Person-time per phase.
- Each rerun: items in each list, and whether each list was right.

**Break-event log** (one row per event): date, phase and step; what happened and what we expected; severity (*blocks
the pilot*, *has a workaround*, *cosmetic / confusing*); the code and message shown, copied exactly; the SHA-256 of
the files involved, never their content; the workaround used.

## 8. Data handling

- The contract, prompts, replies and saved SDDs stay inside the enterprise.
- The page works without a network, and the LLM is our approved enterprise instance.
- The pilot is reported outside the enterprise in general terms only: codes, counts, steps and file hashes. Never
  contract text, names, descriptions or values.
- Reviewer names are recorded as typed. The tool does not authenticate them; agree up front who reviews under which
  name.

## 9. When something breaks

1. Log it straight away, with the exact message shown.
2. For anything that blocks, tell the pilot lead the same day; the pilot lead tells the registrar.
3. The maintainers reproduce it with a synthetic contract of the same shape, since ours is never shared.
4. If the registrar rules it a defect, the fix ships as a new release candidate. Re-check its hash and continue.
5. A missing feature, rather than a defect, goes on the list for later.

## 10. Known limits

These are deliberate in this release. They are not defects, but log any that cause real trouble.

- **OS-11: an all-carried rerun cannot be saved.** When every mapping carries over, or a change only removes items, no
  prompt is made, and saving needs at least one validated reply. The carried draft is shown and is not saved. The SDD therefore cannot yet be re-bound
  to a refreshed extract when no mapping changed. The registrar has asked for this to be specified and fixed later.
- **Dates and times.** An attribute whose value kind is `date`, `datetime` or `time` gets no datatype yet, with a
  flag, until NSC states their formats (OS-9).
- **Opaque values.** `binary` and `object` attributes get no datatype, with a flag.
- **Not sent to the LLM.** Enum values, lookup tables and validator findings stay out of prompts (§4).
- **Dictionaries from v1.x** cannot be opened as the previous SDD. Start again from the contract.
- Prompts and replies move by copy and paste, one batch at a time.

## 11. Exit criteria

The pilot is complete when Baselines P and F are saved, every rerun case is run and logged, every blocking event is
resolved or ruled on, and the report is with the registrar. The report recommends one of three outcomes; the
registrar decides.

| Outcome | When |
|---|---|
| **Release v2.0** | Reviewers would rely on the dictionary, the reruns behaved as expected (OS-11 aside), and no defect remains open. |
| **Fix, then release** | Specific, demonstrated defects must be fixed first. They ship as a new release candidate and are re-checked on our contract. |
| **Stop and reassess** | A problem goes beyond fixing defects, for example no real contract can be produced. This goes back to the registrar as a scope decision. |

The pilot establishes SDD's usability and acceptance only. It does not establish that a release bundle is ready, or
that the workbench's traceability chain is complete; those wait on a reviewed RML implementation.

---

Source and specifications: <https://github.com/Skreen5hot/SemanticDataDictionary> (tag `v2.0.0-rc.2`).
