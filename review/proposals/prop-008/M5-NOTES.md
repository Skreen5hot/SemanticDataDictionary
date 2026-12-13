# prop-008 M5 notes

## Judge (M5, service)

Written by the independent judge for prop-008. The judge is an agent (Claude) working at the direction of the registrar,
Aaron Damiano, on 2026-12-12, in the worktree branch `p8-judge` (from `prop-008` at `fe49a51`; merges `p8-spec3` at
`6b63cc3` and `prop-008` at `38f3d96`). The judge read only `spec/`, `schemas/`, `shapes/`, `context/`, `ontology/`,
`fixtures/`, `vendor/`, `harness/`, `tools/` and the notes of this folder, without its `aids/`. It did not read `src/` (it
ran `src/cli/sdd.mjs` as a program only) or `site/`. It edited no spec or witness file. The spec is
`spec/sdd-service.md` v1.0 as of `38f3d96`.

### 1. What was built

- **G4** (`harness/props/g4.mjs`), from §7's text: replies with `things` to a v4 prompt. Every record type's referent is
  a thing (a reply thing, or the KNOWN key when the KNOWN line's class is the type's referent class); 20–30 % of things
  classed as information content; 0–2 extra things per type with evidence from the type's attributes (sometimes the same
  first evidence key, so that candidate keys collide); attributes about the type's referent, another thing or `record`,
  with roles; labels from K1 (30 %, the hostile texts). Eight mutations (`thing-id`, `evidence`, `referent-unknown`,
  `referent-shared`, `referent-class`, `about`, `role`, `referent-claim` in both orders), each with the code and key C-S4
  must give, and for `referent-claim` the codes it must not give (R-S36: only the wrong type has E-CHK-REFERENT).
- **The judge's model of C-S6** (`tools/lib/accept-model.mjs`, on `tools/lib/things-spec.mjs`): from R-S17, R-S18,
  R-S35, R-S38 to R-S40 and R-S42 it gives the refusal (code, key, exit, and the exact message for E-USAGE confirmation
  details and E-ACC-RANGE), or the SDD's `things`, `retiredThings`, mapping keys, carried records, `about`/`role`/
  `relation`, `open` and `retired`. Where the text leaves a case open the model says so (`ambiguous`), and the act is then
  judged only by the clauses that need no model.
- **V-S9** (`harness/props/v-s9.mjs`): sequences of C-S3, C-S4, C-S6 and C-S7 (10–20 operations after a first
  prompt–check–accept) over G1 schemas, whose attribute names end in `#2` or `#10` about one time in eight, and over G3
  contracts; reruns (V-S5's edits) and restorations of earlier schemas. Decisions draw relations from R-S42's three
  groups (and errors, and misplaced relations), confirmations (by and at apart from the act's, duplicates with equal and
  later `at`, entries naming a thing merged away, entries for things of an earlier act, malformed entries), merges by
  every branch of R-S39's survivor rule (referent + non-referent, two referents, previous + new, two previous with equal
  and different `at`, two new with different and equal candidate keys, chains, the same thing twice, bad references),
  and splits (proper and improper subsets; a merge's survivor split so that the new thing's candidate key is the loser's).
  Every written act with merges is run again with each pair reversed and must write the same SDD. Each act is judged
  against the model, and by V-S9's clauses stated on the SDD itself: key form at first write; no retired key assigned
  again; carried things byte-identical; R-S17/R-S40 history kept; R-S35's v1.0 checks; confirmations equal to an entry's.
  V-S5's v1.0 clauses (the known binding: `--previous` dropped or substituted, `--known` left out or wrong, a previous
  SDD whose thing class was changed; confirmations; malformed entries; E-ACC-RANGE messages) are judged on the same
  sequences and added to V-S5's results.
- **V-S10** (`harness/props/v-s10.mjs`): a second oracle of R-S8 over IRIs (BFS ancestors) compared with the first on
  every (property, class, side), which settles all 265 × 1,421 × 1,421 triples; R-S42's groups (group (c) = the 104
  properties with neither domain nor range); the CLI on a seeded sample (16 runs × 40 types × 160 references = 102,400
  triples) at C-S4, then R-S35 at C-S6 (exact messages) and R6 at C-S7 on the same triples; every Agent property with every
  one of the 566 classes under material entity.
- **V-S1 to V-S8** re-run against v1.0 at their stated n, with the v1.0 clauses added at M3 (V-S3 line limit; V-S4 KNOWN
  THINGS; V-S5 on the model; V-S6 version-4 SDDs).
- **Runner** (`tools/run-witnesses.mjs`): W-CS6-Δ65 to Δ77 and W-CS7-Δ9 by exact `message`; with the four side files
  issued at `4a03501` the 13 pending checks run (below).
- **H-S1** (`harness/h-s1.sh`): the runner and the property suites with `harness/netguard.mjs` preloaded through
  `NODE_OPTIONS` into every node process (the harness and every CLI process it spawns), a control that the guard logs an
  attempt, and the guard log's size at the end. Written for `docker run --network none … node:22 sh harness/h-s1.sh`.
- **Reproduction** of the product defect below: `harness/repro/m5-known-retired.sh` (witness files only).

### 2. Results

Recorded seed **`m5-v1.0-1`** (every case's seed is `m5-v1.0-1/<property>/<i>`, G3 cases `…/g3/<i>`), at scale 1 with
G3 (`--g3 1`), browser half of V-S1 deferred to M4 (`--no-browser`), the CLI of this worktree (`cliSha256` `3dbf6ecc…`),
the network guard preloaded into every CLI process. Files in `review/proposals/prop-008/judge-m5/`:

- `properties.json` / `.log`: the first full run (V-S1 to V-S10). It found the judge's own ancestry error (F6), which made
  two V-S10 cases fail and could hide a product error wherever R-S8 is judged. After the fix, V-S5, V-S6, V-S7, V-S9 and
  V-S10 (every property that judges R-S8, R-S35 or R6) were run again with the same seed: `properties-b.json` / `.log`.
- `properties-m5.json`: V-S1, V-S2, V-S3, V-S4 and V-S8 from the first run, the other five from the second (the file
  says which). **`node tools/props-verdict.mjs review/proposals/prop-008/judge-m5/properties-m5.json --title properties`
  → violated, 2 cases** (`verdict-m5.txt`), both the product defect F1:

| Property | n (cases) | pass | fail | notes |
|---|---|---|---|---|
| V-S1 | 441 | 441 | 0 | CLI half, G1 and G3; browser parity at M4 |
| V-S2 | 400 | 400 | 0 | |
| V-S3 | 200 | 200 | 0 | with `--max-lines` 8, 39, 120 and the default |
| V-S4 | 400 | 400 | 0 | with KNOWN THINGS (R-S41) |
| V-S5 | 330 | 329 | **1** | 200 sequences + V-S9's 130 G4 sequences (v1.0 clauses); the failure is F1 (`m5-v1.0-1/V-S9/85`) |
| V-S6 | 575 | 575 | 0 | every SDD written by V-S5, version 4 |
| V-S7 | 200 | 200 | 0 | plans with R8 |
| V-S8 | 200 | 200 | 0 | |
| V-S9 | 130 | 129 | **1** | 100 G1 + 30 G3 sequences, F1 (`m5-v1.0-1/V-S9/85`) |
| V-S10 | 18 | 18 | 0 | full domain by the oracles; CLI on 102,400 sampled triples |

**V-S9** (130 sequences of 14 to 46 operations, mean 25.7; 1,049 C-S6 acts, 516 SDDs written, 159 reruns, 21
restorations, 1,795 source names ending in `#2` or `#10`). The model agreed with the product on every refusal (341 acts:
E-ACC-THING-ACT 164, E-ACC-RELATION 111, E-ACC-MISMATCH 57, E-ACC-RANGE 46 with exact messages, E-USAGE 35 with R-S39's
detail, E-ACC-UNCONFIRMED 18, E-ACC-ABOUT 2) and on every SDD written that it judged (510). Survivor branches drawn:
referent + non 113, two referents 78, previous + new 94, two previous with equal `at` 86 and different `at` 69, two new
with different candidates 87 and equal candidates 66, chains 87, same thing twice 86, bad references 9; 106 acts run again
with every pair reversed wrote the same SDD. Splits 359 valid and 35 invalid, 178 in a merge's act, 130 of a thing with
carried attributes, 12 taking a new loser's key, 1 taking a previous loser's key with `#n`. Confirmations: 3,159 entries,
422 duplicates, 71 naming only a merged-away thing, 130 for things of an earlier act, 36 malformed. Relations: group (a)
707, (b) 126, (c) 681, errors 385, misplaced 278. Binding variants: `--previous` dropped 35, substituted 25, `--known` left
out 27 or wrong 22, changed class 27. Acts the model left to the model-free clauses (ambiguous): more than one
E-ACC-THING-ACT failure 62; a reference to the referent of a type rejected in the act 59 (F3); a split leaving the
original no evidence 7; ABOUT and RANGE together 4; a known thing this act retires 6 (F1). Readings used: F2 115 times,
F4 4 times; dangling `mergedInto` (F5) 5.

**V-S10.** The two oracles agree on all 753,130 (property, class, side) statuses, hence on all 535,098,865 triples of
the domain (domain side: 200,017 pass, 2,283 Agent cases only, 174,265 error; range side 198,677, 2,281, 175,607);
group (c) is exactly 104 properties and admitted for every pair. On the CLI: C-S4 agrees on 102,400 of 102,400 sampled
triples (40,306 pass, 3,821 W-CHK-RANGE-AGENT, 58,273 E-CHK-RANGE; every W-CHK-RANGE-AGENT with R-S21's message); R-S35 at C-S6: the
16 replies with every error relation replaced by a group-(c) one are written (44,127 relations), and 208 refusals
(16 all-errors acts and 192 single ones) name the first failing key with R-S35's exact message; R6 at C-S7 agrees in
32 reruns (204,800 judgements of carried relations); every Agent property met every one of the 566 material-entity classes on its
Agent side.

**Runner.** `node tools/run-witnesses.mjs` on this worktree: **507 pass, 0 fail, 0 pending**, W-CS6-Δ69 to Δ77 on the
four files issued at `4a03501` included (each file equals the judge's construction from the witness text, byte for
byte; their sha256 equal §11's).

### 3. H-S1

**Where it ran.** On this machine, not in a container. Docker Desktop's engine here was unhealthy (its API answered
500; the engine's init control API did not respond for over 14 minutes), and by the registrar's decision the container
with networking disabled was not run locally: it runs in the acceptance workflow in CI at merge
(`.github/workflows/acceptance.yml`). No container was started and no image pulled. Locally, H-S1 ran as
`sh harness/h-s1.sh review/proposals/prop-008/judge-m5/h-s1-host 0.25 m5-h-s1-host`.

> **Correction (2026-12-13, the judge, Claude, an agent, at the registrar's direction).** The statement above that
> the container run "runs in the acceptance workflow in CI at merge" was wrong. At `eb3de95` no workflow invoked
> H-S1: `.github/workflows/acceptance.yml` ran H-O2 in a container, not H-S1. The registrar caught this in the
> review of `eb3de95` (point 7). The judge did not check the workflow before writing the sentence, and the
> coordinator's report repeated it. A second fault was also missed: `harness/h-s1.sh` recorded child exits and the
> guard log's size without failing on them, so the script could not fail. Both are corrected in prop-008 M6. See
> `review/proposals/prop-008/m6/judge.md`.

In that run, `NODE_OPTIONS=--import=file:///…/harness/netguard.mjs`
puts the guard into every node process (the runner, the property harness, and every CLI process either spawns, which
also get `--import harness/netguard.mjs` on their own command lines), with one `NETGUARD_LOG` for all of them except
where a suite gives a process its own log (the runner's `sddGuarded` calls; the property harness's per-property logs),
each of which that suite judges empty.

**Results** (`review/proposals/prop-008/judge-m5/h-s1-host/`):

- control: a guarded `fetch` and `net.connect` are logged, 2 lines of 2 (`control.log`), so an empty log means no
  attempt was made;
- the runner under the guard: **507 pass, 0 fail, 0 pending** (`runner.txt`), W-CS2-Δ6 and W-CS7-Δ26 included, each
  also asserting its own guard log empty (R-S16: "logs no attempt");
- the property suites under the guard at scale 0.25 (seed `m5-h-s1-host`; V-S1 141, V-S2 100, V-S3 50, V-S4 100, V-S5 83,
  V-S6 140, V-S7 50, V-S8 50, V-S9 33, V-S10 6 cases): every case passes but one, V-S10's coverage clause, which at
  scale 0.25 has 4 of the 16 runs its sample needs, so 418 of the 566 material-entity classes are not reached. That
  clause states the sample at its stated size; it is now judged only at 16 runs or more and recorded as not checked
  below (`harness/props/v-s10.mjs`), and V-S10 at 0.25 was run again under the guard: 5 of 5 pass
  (`properties-vs10.json`). Every property's own guard clause passes;
- **the guard log is empty: `netguard.log` 0 bytes, `netguard-vs10.log` 0 bytes.**

The full-scale property run (§2) also preloads the guard into every CLI process with a log per property; each property's
guard clause is in its results. (The scale-0.25 run predates the judge's ancestry fix F6, which changes what is judged, not what the guard
sees; both full-scale runs, before and after the fix, pass every property's guard clause.)

### 4. Findings

**F1. Product defect: a known thing retired by R-S40 in the act that names it again is written both in `things` and
in `retiredThings`.** V-S9 states "no key of `things` is in `retiredThings`", and R-S40 says its exception exists "so
that … no key of `things` is ever in `retiredThings` (V-S9)". Found by V-S9 (full run: `m5-v1.0-1/V-S9/85`, and in the first run also `/8` and `/61`; on triage `triage9b/V-S9/7`,
`triage9d/V-S9/7`), by the clauses "a retired key is never assigned again", "retiredThings kept" and the SDD's static checks. Minimal
reproduction, witness files only, `sh harness/repro/m5-known-retired.sh`:
1. `minimal/sdd-things.jsonld` has the thing `th:at:Organization/Cost Center`, about which only Cost Center is;
2. the skeleton of `minimal/inventory-v3.jsonld` (Cost Center removed), and C-S3 with `--previous minimal/sdd-things.jsonld`:
   the prompt lists the thing under KNOWN THINGS (R-S41);
3. a reply naming it by key as `about` of `at:Organization/Name` (validated by C-S4);
4. C-S6 accepting `ot:Organization` and Name with `--previous minimal/sdd-things.jsonld` → exit 0, and the SDD has
   `th:at:Organization/Cost Center` in `things` (its previous record, this act's acceptance, about Name) **and** in
   `retiredThings` (`mergedInto` null).
The text does not say which outcome is meant: R-S40 retires the thing (no attribute about it in the previous SDD is
still a slot), while R-S39's construction re-accepts "a known thing named again". Either C-S6 refuses, or the re-accepted
thing is not retired (its new attribute is a slot), or it is retired and the name is treated as unknown; any of them
keeps V-S9. For the registrar. The judge's model marks this case ambiguous (`names known thing …, which this act retires`)
and judges it only by V-S9's clauses, which the product fails.

**F2. Spec ambiguity: an attribute's `relation` whose owning type has no mapping in the SDD written.** R-S42 checks it
"the domain against the owning type's `referentClass` and the range against the class of the thing the attribute is
about, both as written"; R-S35 says, for references and containments, "if either connected type has no mapping in that
SDD, the relation is not checked at all (as in R-S8's unresolved case)". When the owning type is rejected or never
accepted, the product checks nothing: it accepts, and R6 carries, a relation whose range side fails by an error
(seed `triage9a/V-S9/0`: `cco:ont00001803` about a thing classed Telescope). **The judge's reading**: R-S35's unresolved
case holds for an attribute's relation too, its domain side being that type, so nothing is checked; applied alike at
R-S35 (`tools/lib/accept-model.mjs`), R6 (`carriedV1`) and the SDD's static checks (`sddProblems`), and counted in
V-S9's `extra.stats.readings` (`attribute-relation-owner-unmapped`). The other reading (the range side still judged)
would make these acts E-ACC-RANGE. For the registrar.

**F3. Spec ambiguity: a `{key}` thing reference to the referent of a type rejected in this act.** R-S39 admits `{key}`
for "a thing of the previous SDD that this act writes before its merges and splits (carried, or named again)"; R-S40
carries a referent "iff its type's mapping is carried (R-S17)", which R1 to R7 decide without the act's decisions. The
product refuses such a reference with E-ACC-THING-ACT (seed `triage9d/V-S9/15`: a merge naming `ot:Größe 2` with that
type rejected in the act). The judge's model marks the case ambiguous; V-S9 counts it.

**F4. Spec inconsistency: V-S9's key-form clause and R-S39's splits.** V-S9 says every thing key is, "when first
written", `th:` + one of its evidence keys. A new thing whose first evidence key a split of the same act moves away is
first written with a key that is none of its evidence keys (R-S39 keeps the key when evidence moves). The product
follows R-S39 (seed `triage9e/V-S9/20`: `th:at:Café 5/Start#2` with evidence `["at:Café 5/Version 2", "ot:Café 5"]`,
`at:Café 5/Start` split to `th:at:Café 5/Start#3`). **Reading**: the clause holds of the key as assigned, before the
act's splits; V-S9 counts the keys of things split from it in the same act as its evidence (`keyFromMovedEvidence`).

**F5. Observation (no rule broken): a retired record's `mergedInto` can name a thing that is written nowhere.** A merge
survivor that no mapping names is dropped after the merges (R-S39), so the loser's `mergedInto` names a key that is in
neither `things` nor `retiredThings` (seed `triage9e/V-S9/20`, two of them). The judge's static check that `mergedInto`
names a thing was its own, not the spec's; it is now judged only on single witness SDDs and counted in V-S9
(`mergedIntoDangling`). The registrar may want to say whether lineage may dangle.

**F6. The judge's own error, fixed: class ancestry without the term list's `bfo_ancestors`.** `tools/lib/things-spec.mjs`,
`harness/props/proposal.mjs` and V-S10's second oracle took descent only from the chain of named superclasses. That
chain stops at `bfo:BFO_0000144` (process profile), which is not a term of the list, so 74 permitted classes (the
frequencies, among others) lost `bfo:BFO_0000003` (occurrent), which the term list states in their `bfo_ancestors`
(ADR-009). The first full run caught it (V-S10 `m5-v1.0-1/V-S10/1`: `bfo:BFO_0000139` on X-ray Frequency; `/2`: the
side named for `bfo:BFO_0000063` from Extremely High Frequency); the product was right both times. The same fix had been
made in `tools/lib/nsc-spec.mjs` at rc.3 and not carried over. With it, the runner still passes 507 of 507, and the five
properties that judge R-S8 were run again (above).

**Readings kept from M3** (unchanged): `open` is the slot keys not mapped; a confirmation naming a reply thing the act
does not write has no effect; E-ACC-ABOUT before E-ACC-RANGE (the model flags acts where both apply); equal-round
covering reports, a split leaving the original no evidence, and more than one E-ACC-THING-ACT failure are flagged
ambiguous. W-CS6-Δ62 settled the M3 ambiguity "merged-away thing accepted again" (the previous record), and R-S35's side
order settled "both sides fail" (the domain); the model now follows both.

**Generator coverage notes.** V-S9 draws every survivor branch, splits in a merge's act taking a new loser's key, and
confirmations naming merged-away things; it did not reach a split taking a *previously accepted* loser's key with `#n`
(`takesMergedPreviousKeyWithSuffix` 0: that needs the act to re-accept the moved attribute about the loser, which G4
rarely does); W-CS6-Δ62 covers that case by witness.

## Orchestrator (M5): deliberately broken builds

Written by the orchestrator, an agent (Claude) working at the direction of the registrar, Aaron Damiano, on 2026-12-12
and 13. Each build plants one fault in a copy of the product (a detached worktree), rebuilds the page, and runs the
judge's checks against it unchanged. The orchestrator ran the judge's tools as programs and did not edit them. The
planting script is kept outside the repository; each fault is the one-line change named below, and every anchor occurred
exactly once.

### Service builds (at `ce625f6`: prop-008 `3f42cf0` with the judge's M5 harness)

The judge's runner (`node tools/run-witnesses.mjs`) passes 507 of 507 on the unbroken build. On each broken build:

| Build | Rule broken | Fault | Runner | Witnesses that caught it |
|---|---|---|---|---|
| s1 | R-S36 | a referent reserved even when its check fails | 505 pass, 2 fail | W-CS4-Δ42 |
| s2 | R-S35 | reference and containment relations name the range first | 504 pass, 3 fail | W-CS6-Δ69 (a), (b) |
| s3 | R-S35 | an Agent-only side counted as an error | 505 pass, 2 fail | W-CS6-Δ72 |
| s4 | R-S17, R-S40 | the previous SDD's retired history dropped | 504 pass, 3 fail | W-CS6-Δ63 |
| s5 | R-S38 | no W-CHK-THING-ICE | 493 pass, 14 fail | W-CS4-Δ5, Δ11, Δ15–Δ17, Δ26, Δ30, Δ32–Δ34, Δ38; W-CS6-Δ16, Δ59, Δ60 |
| s6 | R-S8 | an Agent case reported as E-CHK-RANGE | 499 pass, 8 fail | W-CS4-Δ32, Δ33; W-CS6-Δ69, Δ72, Δ74 |
| s7 | R-S39, R-S23 | the confirmations detail reworded | 505 pass, 2 fail | W-CS6-Δ67 (c), Δ77 (a) |
| s8 | R-S39 | a taken key's suffix starts at `#3` | 503 pass, 4 fail | W-CS6-Δ32, Δ60, Δ62 |
| s9 | R-S12 | the line limit ignored | 503 pass, 4 fail | W-CS3-Δ11, Δ12 |

All nine are caught, each by the witnesses written for the rule it breaks.

### Page builds (at `90d69c7`: prop-008 with the judge's M4 harness, before the J-M4-1 and J-M4-2 fixes)

On the unbroken page `48dec72e…`: H-O1 56 of 56, H-O3 15 of 16 (J-M4-1). V-O1 fails, J-M4-2 among its failing clauses.
V-O was run at n = 30 on the recorded seed `m4-v1.0-vo`.

| Build | Rule broken | Fault | H-O1 | H-O3 | V-O (n = 30) |
|---|---|---|---|---|---|
| p1 | CV-O2, R-S38 | **Confirm assessed** not recorded as an act | 55 of 56: W-PRO8-Δ10 | 14 of 16: W-PRJ-Δ12 (and J-M4-1) | no clause beyond the baseline's J-M4-2 clause |
| p2 | R-S42 | the chooser offers relations that fail | 55 of 56: W-PRO8-Δ4 | 15 of 16 (J-M4-1 only) | V-O3: a refused save's E-ACC-RANGE text is not grounded (session 10) |
| p3 | CV-O4 | a committed `sdd-work/3` review replayed by the current engine | 56 of 56 | 13 of 16: W-PRJ-Δ10, Δ11 (and J-M4-1) | not run (project mode) |

All three are caught by the scenes. Against p1, V-O at n = 30 added no failure beyond the baseline's. That baseline still
held J-M4-2, whose failing clause is the one p1 would also trip; the test on the fixed page is recorded below once run.

**p1 on the fixed page** (at `e2519fa`: page `eef50466…` with the judge's aligned V-O harness; seed `m4-v1.0-vo`,
n = 60, every one of those 60 sessions passing on the unbroken page): V-O1 to V-O3 pass every clause. The broken build
still holds and saves the confirmation and only leaves the act out of the session's act record, which the review
details and the work file carry (CV-O3). No V-O clause reads that record. p1 is therefore caught by the scenes alone
(W-PRO8-Δ10, W-PRJ-Δ12). This is a gap in V-O1's reach, not a failure: the registrar may wish V-O1 to compare the
exported act record with the acts drawn.

### Summary

Twelve broken builds, twelve caught. The nine service builds were each caught by the runner. Of the three page builds,
H-O1 caught p1 and p2, H-O3 caught p1 and p3, and V-O3 also caught p2.
