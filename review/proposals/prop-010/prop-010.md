# prop-010 (draft): package B, one coordinated format revision

| | |
|---|---|
| **From** | SDD (Claude Opus 5.5, an agent, the spec author's delegate, at the direction of Aaron Damiano, registrar and product owner, through the orchestrator) |
| **For** | The registrar: the design of package B, its versions and migration paths, and the page changes to review before anything is built |
| **Answers** | Package B of [`project/EG-ENHANCEMENT-PLAN.md`](../../../project/EG-ENHANCEMENT-PLAN.md); OS-9 of [`project/PLAN.md`](../../../project/PLAN.md); NSC-VAL v0.3.3 §13.8; SDD's promise to NSC in [`communications/nsc/outgoing/2026-12-23-draft4-consumer-review.md`](../../../communications/nsc/outgoing/2026-12-23-draft4-consumer-review.md) (F1) |
| **Baseline read** | SDD `main` at `aaf40fc`: service spec v1.0, operator spec v1.0, application v3.0.0, work format `sdd-work/4`, validator `nsc-validator/1.0.0` |
| **Status** | **Draft 1, pending the registrar's review**, 2026-12-23. Nothing here is built. The spec text it proposes is in `spec/sdd-service.md` and `spec/sdd-operator.md`, each change marked *prop-010 Draft 1, pending review*. The new fixtures and witnesses are specified and **pending**: none is issued. The author's record is [`spec.md`](spec.md) |

## 0. In one paragraph

Package B makes five changes, shipped together as one format revision for application **v3.1.0** (Q8).
1. A relation's unchecked domain or range side is reported explicitly, as two new CheckReport warnings, on the page and in the CLI.
2. NSC's `date`, `datetime` and `time` get the XSD datatypes NSC-VAL §13.8 binds them to. The SDD says what that claims and what it does not.
3. The validator is re-pinned from `nsc-validator/1.0.0` to `1.1.1`.
4. A contract of another `contractVersion` is refused with a detail that names its version.
5. Saved v3.0.0 work replays unchanged, under a pinned v3.0.0 engine.

New formats:
- **CheckReport v5**, a superset of v4.
- **Skeleton v4** and **SDD version 5**, both for the temporal datatypes.
- **`sdd-work/5`**, so that a format names the engine that wrote it.

Inventory v2, RerunPlan v2, PromptSet v3, proposal v3, template v4 and the contexts are unchanged. A version-4 SDD is still read and carried, except its temporal NSC attributes, which reopen. Ten open questions are in §12, each with a recommendation.

## 1. Scope and non-scope

**In scope.**
- Item 1 (§3): unchecked domain and range, the one-sided case included, in C-S4's report and in the page's Relation chooser and review.
- Item 2 (§4): NSC temporal datatypes, producers' forms, and claims.
- Item 3 (§5): the re-pin to 1.1.1, its admission and output changes, and whether SDD keeps copying NSC's message text.
- Item 4 (§6): a clearer refusal of an NSC `contractVersion` other than `"1.0"`.
- Item 5 (§7): replay and migration for saved v3.0.0 artifacts, with a version table.

**Not in scope.**
- **Reading NSC `contractVersion` 1.1.** That is package D, after NSC's freeze; it is NG-S16, new.
- Evaluating anonymous class expressions (NG-S9 stands). A side stated only as `owl:unionOf` or `owl:intersectionOf` is still unchecked. This revision only names that side as such.
- Checking source data. SDD reads no instance value, and neither does the validator (NSC-VAL §1, *reads no instance data*).
- Jira's `time` (R-S9). It stays `xsd:string` under registrar Decision B. The Jira time form is not stated anywhere SDD can cite.
- Any change to an item hash, a key, the term list's `terms`, or `terms_sha256` `a9e01756`.
- New confirmation acts. The new warnings are advisory, like W-CHK-RANGE-AGENT: they block nothing and need no act.
- Annotating relations in the saved SDD view (CV-O4's relationship index) or in the SDD file (Q5).
- Packages A, C, D and E of the enhancement plan.

## 2. What v3.0.0 does today (verified)

All checks are black-box runs of `node src/cli/sdd.mjs` at `aaf40fc`, in a scratch folder, plus computations over the pinned ontology files. Details are in [`spec.md`](spec.md) §2.

| | Today | Shown by |
|---|---|---|
| A relation with no named domain or range | Passes R-S8 silently. `full/proposal-valid.txt` checks `validated`, its only warning W-CHK-THING-ICE, yet four of its relations have an unchecked side: `cco:ont00001939` on Person/Department and `bfo:BFO_0000171` on Hardware/Location (both sides stated only as class expressions), `cco:ont00001925` on Hardware/Owner (nothing stated), and `bfo:BFO_0000084` on Software/Installed On (range a class expression) | `sdd check` on the W-CS4-Δ15 inputs equals `full/check-report-valid.jsonld` |
| The term list | Records named edges only. Of 265 permitted object properties, 140 name a domain, 141 name a range, 120 name both, and 104 name neither. It does not say whether a missing side is absent or a class expression: 30 class expressions (CCO 30, BFO 0) are counted in `sources[].domain_range_from` and dropped | `ontology/term-list.json`; rdflib over `vendor/cco-upstream/CommonCoreOntologiesMerged.ttl` and `vendor/ontology-template/bfo-core-extract.ttl` |
| NSC `date`, `datetime`, `time` | `datatype` `null` with FL-DATATYPE-PENDING, in the Inventory, the Skeleton and the SDD | `sdd parse` on a contract with one attribute of each kind |
| A Jira-form datetime enum (`2024-01-15T10:30:00.000+0000`) | Admitted by 1.0.0 | Same contract with that enum |
| Validator 1.1.1 on SDD's 34 contracts | Same verdict, level, readiness, `computedSha256`, codes and paths as 1.0.0. Only the NSC-A03 message differs, in two contracts | Both builds run on every `fixtures/nsc/**/*.contract.json` |
| `contractVersion` `"1.1"`, `"2.0"`, `1.0` (a number), absent | `sdd parse` and `sdd rerun` exit 2 with `the input is neither a Jira Assets import schema (no member "kind") nor a Normalized Source Contract (kind normalized-source-contract, contractVersion 1.0)` | Scratch contracts from `teams.contract.json` |
| A previous SDD of `sddVersion` 5 | Exit 2, `the previous SDD has sddVersion 5; this release reads only sddVersion 4` | `sdd rerun` |
| C-S3 on a Skeleton edited to `xsd:date` on an NSC date slot | Exit 0: C-S3 checks the Skeleton's `inventorySha256`, not its schema | `sdd prompt` |

No existing witness has an NSC attribute of kind `date`, `datetime` or `time`, and FL-DATATYPE-PENDING appears in no witness file. Item 2 therefore changes no existing witness bytes.

## 3. Item 1: unchecked domain and range (R-S44)

### 3.1 What a side is

For a permitted object property *p*, its **domain side** is one of:
- **named**: the term list records at least one named `rdfs:domain`. R-S8 checks it.
- **unchecked, basis `none`**: the pins state no `rdfs:domain` for *p*.
- **unchecked, basis `anonymous`**: the pins state an `rdfs:domain` for *p* only as a class expression. R-S8 does not evaluate it (NG-S9).

The **range side** is defined the same way. A side that has a named class and also an anonymous one counts as named, and the anonymous part is not evaluated. On the bundled term list no side is mixed.

Counts on the bundled term list (265 permitted object properties):

| | named | unchecked, `none` | unchecked, `anonymous` |
|---|---|---|---|
| domain | 140 | 110 | 15 |
| range | 141 | 109 | 15 |

| Combination (domain / range) | CCO | BFO | Total |
|---|---|---|---|
| named / named | 97 | 23 | 120 |
| named / unchecked | 15 (11 `none`, 4 `anonymous`) | 5 (all `anonymous`) | 20 |
| unchecked / named | 13 (12 `none`, 1 `anonymous`) | 8 (all `anonymous`) | 21 |
| unchecked / unchecked | 100 (98 `none`/`none`, 2 `anonymous`/`anonymous`) | 4 (all `anonymous`/`anonymous`) | 104 |

Group (c) of R-S42 is therefore 98 properties with nothing stated and 6 whose domain and range are both stated only as class expressions:
- `cco:ont00001939` *is affiliated with* and `cco:ont00001977` *has affiliate*;
- `bfo:BFO_0000066` *occurs in*, `bfo:BFO_0000124` *location of*, `bfo:BFO_0000171` *located in* and `bfo:BFO_0000183` *environs*.

Today's page note for them, `names no domain or range`, is true of their named edges but not of the ontology. This revision corrects the note (§3.4).

**The basis is a new term-list member** (Q4). `ontology/term-list.json` gains a top-level member `anonymous_sides`, placed before `terms_sha256`. It is an object keyed by CURIE in code-unit order. Each value is the array of the sides (`"domain"`, then `"range"`) that the pins state only as class expressions. On the bundled pins it has 24 entries:

```
bfo:BFO_0000056 [domain]   bfo:BFO_0000057 [range]   bfo:BFO_0000058 [range]   bfo:BFO_0000059 [domain]
bfo:BFO_0000066 [domain, range]   bfo:BFO_0000084 [range]   bfo:BFO_0000101 [domain]
bfo:BFO_0000124 [domain, range]   bfo:BFO_0000171 [domain, range]   bfo:BFO_0000183 [domain, range]
bfo:BFO_0000194 [domain]   bfo:BFO_0000195 [range]   bfo:BFO_0000196 [domain]   bfo:BFO_0000197 [range]
bfo:BFO_0000199 [domain]   bfo:BFO_0000200 [domain]   bfo:BFO_0000210 [domain]
cco:ont00001782 [range]   cco:ont00001809 [domain]   cco:ont00001832 [range]   cco:ont00001836 [range]
cco:ont00001874 [range]   cco:ont00001939 [domain, range]   cco:ont00001977 [domain, range]
```

`tools/build-term-list.mjs` writes it from the same pinned files it reads today. The 30 expressions (19 `owl:unionOf`, 11 `owl:intersectionOf`) are exactly the class-expression counts `sources[].domain_range_from` already records. An aid script checks the member independently with rdflib (pending, §9.3).

`terms` is unchanged, so `terms_sha256` `a9e01756` is unchanged. Nothing about carry changes: R-S17's R2 compares `terms_sha256`, and prompts embed it, not the file's hash.

### 3.2 The rule

C-S4 raises **W-CHK-UNCHECKED-DOMAIN** and **W-CHK-UNCHECKED-RANGE** under these conditions:
- **Where:** on the `relation` field of a reference or containment mapping, once that field has no error (R-S20), when the relation is not `sdd:NoRelation`.
- **When:** for each unchecked side of the relation (§3.1), domain first.
- **With UNRESOLVED:** the warnings are raised whether or not W-CHK-RANGE-UNRESOLVED applies (Q6). An unresolved field checks nothing yet, and the unchecked warning says that even once resolved, that side will not be checked.
- **With AGENT:** they are raised beside W-CHK-RANGE-AGENT too. That warning concerns a named side, and these concern the other side.

| | |
|---|---|
| Entry | `{code, key, field: "relation", value, rule: "R-S8", message, basis}`. `basis` is `"none"` or `"anonymous"` and follows `message` |
| Order within a field | W-CHK-RANGE-AGENT or W-CHK-RANGE-UNRESOLVED (never both), then W-CHK-UNCHECKED-DOMAIN, then W-CHK-UNCHECKED-RANGE |
| Message, `none` | `relation {value} ({label}) names no domain, so nothing was checked on its domain side; validation does not show that it has the right meaning.` (the range warning reads `range` for `domain` throughout) |
| Message, `anonymous` | `relation {value} ({label}) states its domain only as a class expression, which this tool does not evaluate, so nothing was checked on its domain side; validation does not show that it has the right meaning.` (the range warning likewise) |
| Effect | Advisory only. A report with them is `validated` if it has no error (R-S14). C-S6 needs no act for them. They are not in C-S5's repair prompt, which carries errors only |

Where else R-S8 is applied:
- **R-S17 R6 and R-S35 (C-S6):** they raise no warning, and their outcome is unchanged.
- **Attribute relations (R-S42):** they are not in any CheckReport, because the person chooses them at C-S6. They are shown on the page only (§3.4). The SDD records nothing new, and C-S6 writes nothing new on stdout or stderr (Q5).

The new codes mean a new CheckReport version, **v5** (`schemas/check-report-v5.schema.json`). It is v4 with the two codes added to the warning enum, each with `basis`, and with their keys of either format, as v4's other keyed warnings have. It has no version member, as no CheckReport does. Every v4 report is a valid v5 report.

**A report written by v3.0.0 is still accepted by C-S6.** R-S18 binds a report by its hashes and `status`, and C-S6 does not check again. A v3.0.0 report on the same skeleton and prompt simply lacks the new warnings. The page uses only its own reports (§7.3), so a page review is always made with v5 reports.

### 3.3 Witness impact

The warnings change 13 current CheckReport witnesses:
- `full/check-report-agent`, `-batch1-process`, `-batch2`, `-person-a`, `-person-b`, `-person-known`, `-person-sides`, `-range`, `-server-sides`, `-things` and `-valid`;
- `nsc/check-report-jira-users` and `nsc/check-report-two-entities`.

Through embedded digests, 54 witness files change in all (§7.4).

Baseline, W-CS4-Δ15 restated: `full/check-report-valid.jsonld` gains seven warnings. Its warnings become exactly:
1. W-CHK-THING-ICE on `t9`;
2. on `at:Person/Department` (`cco:ont00001939`): UNCHECKED-DOMAIN `anonymous`, then UNCHECKED-RANGE `anonymous`;
3. on `at:Hardware/Owner` (`cco:ont00001925`): UNCHECKED-DOMAIN `none`, then UNCHECKED-RANGE `none`;
4. on `at:Hardware/Location` (`bfo:BFO_0000171`): UNCHECKED-DOMAIN `anonymous`, then UNCHECKED-RANGE `anonymous`;
5. on `at:Software/Installed On` (`bfo:BFO_0000084`): UNCHECKED-RANGE `anonymous`.

The new one-factor witness for the one-sided case beside an Agent warning is W-CS4-Δ44 (§9.1).

### 3.4 What the person sees (SDD-operator CV-O2, RV-O1, RV-O4)

**In the review of a reference or containment item.** The warnings are RV-O4 rows from the report, on the item, as W-CHK-RANGE-AGENT's rows are today. For example:

```
W-CHK-UNCHECKED-DOMAIN · at:Hardware/Owner · relation · cco:ont00001925 · R-S8 — relation cco:ont00001925 (is used by) names no domain, so nothing was checked on its domain side; validation does not show that it has the right meaning.
```

`basis` is not shown as a column of its own, because the message already says it.

**In the Relation chooser** (attribute relations, R-S42):
- **Group (c) heading.** Group (c) is headed `No named domain or range, nothing checked ({n})` (Q10). This restates W-PRO8-Δ4's heading.
- **Options with one unchecked side.** In groups (a) and (b), an option whose property has one unchecked side reads `{curie} ({label}) · domain not checked` or `{curie} ({label}) · range not checked`. Group (c)'s options have no suffix, because the heading says it. On the bundled list, 41 properties can carry a suffix: 20 with `range not checked` and 21 with `domain not checked`.
- **Note when one is chosen.** The item says one of these, replacing today's single group (c) text:

| The chosen property | Text |
|---|---|
| group (c), nothing stated | `{curie} ({label}) names no domain or range, so the tool checked nothing about the things it connects; that it is offered does not mean it has the right meaning.` (today's text, kept) |
| group (c), both sides class expressions | `{curie} ({label}) states its domain and range only as class expressions, which this tool does not evaluate, so it checked nothing about the things it connects; that it is offered does not mean it has the right meaning.` |
| one side unchecked, `none` | `{curie} ({label}) names no {side}, so the tool checked only its {other side}; that it is offered does not mean it has the right meaning.` |
| one side unchecked, `anonymous` | `{curie} ({label}) states its {side} only as a class expression, which this tool does not evaluate, so the tool checked only its {other side}; that it is offered does not mean it has the right meaning.` |

`{side}` is `domain` or `range`; `{other side}` is `range` or `domain`. The mockups are M1 and M2 (§10).

## 4. Item 2: NSC temporal datatypes (R-S28, R-S45; OS-9)

### 4.1 The table

R-S28 maps `date` to `xsd:date`, `datetime` to `xsd:dateTime` and `time` to `xsd:time`. That is NSC-VAL §13.8's binding, which answers request R5. FL-DATATYPE-PENDING is no longer raised. Inventory v2's schema still lists the code, so earlier inventories stay valid, but this release refuses them (§7.2). `format`, when present, still goes only into the DATA line (R-S29).

### 4.2 What SDD claims, and does not (R-S45)

**SDD claims:**
- An NSC attribute of kind `date`, `datetime` or `time` is mapped to the XSD datatype NSC-VAL §13.8 binds that kind to.
- Every value written in §13.8's form is in that datatype's lexical space (NSC-VAL §13.8).
- An admitted contract's `enum` values of these kinds are in §13.8's form. The validator checks them (FR-114, NSC-R14; build 1.1.1, §5).

**SDD does not claim:**
- **Source values.** SDD never reads a source value, and nor does the validator (NSC-VAL §1). A `datatype` says how a value in the contract's stated form is represented. It says nothing about whether any source value is in that form, nor whether a processor's normalization yields it.
- **What a processor does with a value not in the form.** NSC leaves this unsettled. A processor never emits another form, and NSC-VAL compares values as strings.
- **Meaning beyond the lexical form.** That covers time zones beyond the stated offset, the order of values, the precision of fractional seconds, and calendar validity beyond the form.
- **The kind itself.** SDD never infers a temporal kind from a `format`, a pattern or a value, and never changes the kind a producer stated.

**Producers' forms.** Jira writes datetimes as `2024-01-15T10:30:00.000+0000`. NSC-VAL §13.8 says this is not a datetime, because its offset has no colon. A contract states such a source value as `string` unless its normalization (`parse-datetime`, for example) yields §13.8's form. SDD then maps it `xsd:string`, and the RML consumer gets a plain string. If a contract declares a Jira-form value as `datetime` in an `enum`, it is refused by NSC-R14 under 1.1.1. A Jira-form source value under a `datetime` with no `enum` is not detected by anyone: that is the source-data limit above, and the Known Limitations gain it.

### 4.3 Formats

- **Skeleton v4** (`schemas/skeleton-v4.schema.json`): v3 with the NSC attribute slot's `datatype` enum gaining `xsd:date`, `xsd:dateTime` and `xsd:time`. Every v3 Skeleton without a temporal slot is byte-identical under v4.
- **SDD version 5** (`schemas/sdd-v5.schema.json`, `shapes/sdd-v5.shacl.ttl`): v4 with `sddVersion` 5. The NSC value table maps the three kinds to their datatypes, and the shapes check `sh:hasValue 5`. The contexts already define `xsd` and make `datatype` an `@id` term, so no context changes. Whether every SDD is written as 5, or only one with temporal content, is Q2.

## 5. Item 3: the re-pin to `nsc-validator/1.1.1`

### 5.1 The pin

`vendor/nsc/` is re-pinned from `Skreen5hot/nsc` `44494fb` (`nsc-validator/1.0.0`, NSC-VAL v0.3.2) to `4651336` (`nsc-validator/1.1.1`, NSC-VAL v0.3.3, schema `1.0-draft.3`). Nothing changed under `src/` or `vendor/` between `4651336` and NSC's current `324edf3`.

Two files change:
- `src/nsc-validator.mjs`: sha256 `d0fe7c96e1579b8775304f9d9344a8a6af7bc21aef6a376f97a0bee1dc2bf9e4`, 4151 bytes.
- `src/rules-value.mjs`: sha256 `0d3ea1f2ac5b519d2fa5dfae3fabd5e71c532d75d54adc1ec3102cac60ab276c`, 14998 bytes.

Every other file is byte-identical, `jcs.mjs`, `vendor/sha256.mjs` and `vendor/nsc-schema-validate.mjs` included. So no item hash (R-S31) and no `computedSha256` changes. `vendor/nsc/PROVENANCE.md` is rewritten for the new commit, and `node tools/vendor-check.mjs` checks it.

Today R-S25 pins "the build NSC-GEN vendors". If NSC-GEN still vendors 1.0.0, that sentence and this re-pin disagree. See CC-6 and OS-15.

### 5.2 Admission changes

NSC-VAL v0.3.3 names one verdict change: an `enum` value of kind `date`, `time` or `datetime` must have §13.8's form (FR-114). Such a contract was valid under 1.0.0 and is invalid under NSC-R14 under 1.1.1. This was verified:
- `["2024-01-15T10:30:00.000+0000"]` on a `datetime`: valid under 1.0.0. Under 1.1.1 it is invalid, with NSC-R14 at `/entities/0/attributes/5/constraints/enum` and the message `one or more enum values are not admissible for the declared kind.`
- In-form enums: valid under both.

The 1.1.0 defect (FR-112 checked only under `matches`) is not in either pinned build. 1.1.1 checks a classification predicate's `pattern` under every operator, as 1.0.0 did. The schema allows predicates only under `recordClassification.transportArtifactRules`, so the rebuilt traversal admits and refuses the same contracts there.

SDD's admission rule is unchanged (completed, valid, `levelReached` 2), and NSC-VAL §1.3 restates it.

### 5.3 Output changes

The report's members are unchanged. Every message that `rules-value.mjs` emits is reworded, and the level-0 fallback in `nsc-validator.mjs` changes from `The input is not an admissible JSON object.` to `inadmissible input`. The messages from `rules-provenance`, `rules-reference` and `report.mjs` are unchanged: A01, A05, A06, A07, X02, X04, the R0x codes and S99.

| Code | 1.1.1 message (examples) |
|---|---|
| NSC-A02 | `mandatory attribute has a lenient absence action.` |
| NSC-A03 | `identity component under direct or composite identity has a lenient absence action.` (1.0.0: `A direct or composite identity component uses a lenient absence action.`) |
| NSC-A04 | the reason text, with no fallback |
| NSC-R07 | `attribute locator language is not allowed inside every targeting collection.`; `predicate locator language is not allowed inside this collection.` |
| NSC-R08 | `jsonpath expression is outside the NSC profile.`; `rows range is not ordered.` |
| NSC-R12, R14 pattern | `pattern does not compile as RegExp with the u flag.` |
| NSC-R14 | `minimum applies only to kinds integer and decimal.` (and the like); `minimum must not exceed maximum.`; `minLength must not exceed maxLength.`; `one or more enum values are not admissible for the declared kind.` |
| NSC-R20 | `occurrences must not exceed sampleSize.`; `typeDistribution values must sum to observedValueCount.` |
| NSC-X01 | `… locator has placeholder confidence.` |
| NSC-X03 | `sql-column is not a supported locator language.` |
| NSC-X05 | `headerRows must be 1 for the nsc-exec/1 profile.` |
| NSC-X06 | fallback `normalization operation does not accept the current value shape.` |
| NSC-X07 | `media type is neither JSON nor delimited text.` |

On SDD's corpus only NSC-A03 occurs. It occurs in `fixtures/nsc/two-entities.contract.json` and `two-entities-moved.contract.json`. Seven witness files change:
- `nsc/inventory-two-entities.jsonld`;
- the skeleton, prompt, proposal (its paste embeds `skeletonSha256`), check report and SDD of `two-entities`;
- `nsc/rerun-plan-moved.jsonld`.

### 5.4 Does SDD keep copying NSC's text? (Q1)

The registrar's decision of 2026-12-05 ("Diagnostics kept whole") has E-SRC-NSC-INVALID and FL-NSC-FINDING copy the validator's code, class, path and message, and says "a re-pin can change inventory bytes, never an item hash". This re-pin is the first to test that. It changes inventory bytes and nothing that decides carry. The options:
- **(A) Keep copying** (recommended). No format change. The page keeps showing NSC's own words as quoted text (RV-O4). The cost is that inventories and their dependants change on a re-pin, as here (seven files).
- **(B) SDD-owned text.** SDD writes a fixed message per `nscCode` and drops NSC's. Inventory bytes stop depending on the validator's wording, but the detail NSC gives is lost, SDD must keep a table for codes it does not own, and the Inventory changes (Inventory v3).
- **(C) Copy and record the build.** Keep copying and add `validatorBuild` (`nsc-validator/1.1.1`) to the Inventory's `source`, so a reader can tell which wording it has. Inventory v3, and every NSC Inventory changes.

Recommendation: A. The diagnostics stay whole, as decided, and the message is NSC's to word. A re-pin is the registrar's decision, so wording changes are seen and approved in each re-pin's witness diff. As SDD's draft.4 review told NSC, that is SDD's decision, and NSC's rewording needs nothing from NSC.

## 6. Item 4: refusing another `contractVersion` (R-S25)

### 6.1 The detail

Format detection is unchanged in what it admits. Only the refusal's detail changes, and only for an object whose `kind` is `normalized-source-contract`:

| Input | Detail (the `message` of the E-USAGE stderr line) |
|---|---|
| `kind` `normalized-source-contract`, `contractVersion` present and not `"1.0"` | `the input is a Normalized Source Contract of contractVersion {v}; this release reads only contractVersion "1.0"`, where `{v}` is the JSON of the value (`"1.1"`, `"2.0"`, `1`) |
| `kind` `normalized-source-contract`, no `contractVersion` | `the input is a Normalized Source Contract with no contractVersion; this release reads only contractVersion "1.0"` |
| anything else refused by detection | today's detail, unchanged |

C-S1 and C-S7 give it alike. The refusal stays at SDD's own input check, before the validator, as SDD told NSC. A 1.1 contract is never given to a 1.0 validator. On the page it is one RV-O4 row, `E-USAGE · — · — · — · — — {detail}` (mockup M3).

### 6.2 E-USAGE or a new code

**Keep E-USAGE** with the new detail. Reasons:
1. It is how SDD already refuses an input of a version it does not read: R-S24 for `sddVersion` and R-S16 for an earlier context. Both use E-USAGE with a detail that names the version.
2. Exit 2 and the stderr shape are unchanged, so no script that handles today's refusal breaks.
3. Nothing is written, so no schema carries the code, and a new code would need a home it does not have.
4. Package D will read 1.1 and narrow the case. Codes are minted and never retired, so a code for a case that is about to shrink is a poor trade.

The alternative, **E-SRC-NSC-VERSION** at exit 2, would let a script tell this case from other usage errors by code alone. Its cost is a new code for every reader of stderr. Not recommended. The detail already distinguishes the case exactly, and the page shows it.

## 7. Item 5: versions, replay and migration (R-S46)

### 7.1 Versions

| Artifact | From | To | Why, or why not |
|---|---|---|---|
| Application | v3.0.0 | **v3.1.0** (Q8) | Every v3.0.0 SDD is still read and carried, temporal attributes aside, so this is not a break for the SDD's users. The new formats are additions |
| Work format | `sdd-work/4` | **`sdd-work/5`** | A format names the engine that wrote it. A `/4` file's reports were made without the new warnings and its skeleton may hold `null` temporal datatypes, so a `/4` review must replay with v3.0.0's engine, and the format is how the page knows that |
| SDD | `sddVersion` 4 | **5** (Q2) | The NSC value table changes, and a temporal NSC attribute's `datatype` is no longer `null`. A version-4 reader (`schemas/sdd-v4.schema.json`, v3.0.0, a consumer pinned to v4) rejects such a file, so it must not carry the number 4 |
| CheckReport | v4 | **v5** | Two new warning codes with `basis`. A superset: every v4 report is valid v5 |
| Skeleton | v3 | **v4** | The NSC `datatype` enum gains three values. Bytes are unchanged unless a temporal slot exists |
| Validator | `nsc-validator/1.0.0` | **`1.1.1`** | NSC-VAL v0.3.3, §5 |
| Term list | | new member `anonymous_sides` | `terms` and `terms_sha256` unchanged, so not a term-list change in R-S17's sense |
| Inventory | v2 | **v2, unchanged** | FL-DATATYPE-PENDING is no longer written, and the schema keeps it so earlier inventories stay valid. Messages change with the re-pin (Q1 A), but members do not |
| RerunPlan | v2 | **v2, unchanged** | No new flag. The reason a temporal key is `changed` is shown on the page (Q9) |
| PromptSet, proposal | v3, v3 | **unchanged** | Neither holds a datatype or a warning |
| Prompt template | v4 | **unchanged** | Catalogue lines are CURIE and label only. Domain and range are not in the prompt |
| Contexts | `sdd-v2.jsonld`, `sdd-v3.jsonld` | **unchanged** | `xsd` and `datatype` are already defined. Version 5 is written in `sdd-v3.jsonld`, as version 4 is |
| Review details | `sdd-relay-material/3` | **unchanged** | It carries reports as they are. Its readers accept v4 and v5 reports alike, which the builder confirms (§11, item 9) |
| NSC `contractVersion` read | `"1.0"` | **`"1.0"`** | Reading 1.1 is package D (NG-S16) |

### 7.2 What this release does with each earlier artifact

| Input | What v3.1.0 does | Detail or result |
|---|---|---|
| An SDD of `sddVersion` 4, as previous (C-S3, C-S6, C-S7; the page) | **Read and carried** by R-S17 with a new condition, **R9**: an NSC attribute's `datatype` equals R-S28's current value for its `value.kind`. A version-4 temporal NSC attribute (`null`) is therefore `changed` and reopens. Everything else carries byte for byte, and the SDD written is version 5 | R9 does not propagate: R-S40 still reads R1 to R7, so the thing such an attribute is about stays carried (Q3) |
| An SDD of `sddVersion` 3 or earlier | As today: refused by the CLI, opened read-only on the page, nothing carried | The detail becomes `…this release reads only sddVersion 4 or 5` |
| An SDD of `sddVersion` 6 or another value | Refused | Same detail |
| An Inventory holding FL-DATATYPE-PENDING (C-S2) | **Refused**, E-USAGE, exit 2, nothing written | `the inventory was made by an earlier release (FL-DATATYPE-PENDING on {key}); make it again from the source` (`{key}` the first such flag's key) |
| A Skeleton whose NSC attribute slot of kind `date`, `datetime` or `time` has `datatype` `null` (C-S3, C-S4, C-S5, C-S6) | **Refused**, E-USAGE, exit 2, nothing written | `the skeleton was made by an earlier release (slot {key}, value kind {kind}, has datatype null); make it again from its inventory` (`{key}` the first such slot in skeleton order). This closes the gap where C-S3 does not check the Skeleton's schema |
| Any other v3.0.0 Inventory or Skeleton | Read as today. It is byte-identical to what v3.1.0 writes, except Inventory messages after the re-pin, which bind to nothing but the Skeleton's `inventorySha256` | A Skeleton made from a v3.0.0 Inventory still matches it, and the pair is consistent |
| A CheckReport written by v3.0.0 (C-S5, C-S6) | Accepted | §3.2 |
| An NSC contract of another `contractVersion` | Refused, E-USAGE | §6 |
| A committed `sdd-work/4` review (page) | **Replayed by v3.0.0's own session, core and resources, pinned in `vendor/sdd-v3.0.0/`** (validator 1.0.0, term list, template v4, schemas), read-only, byte for byte | As `sdd-work/3` is by `vendor/sdd-v2.0.0/` |
| An `sdd-work/4` draft (page) | Listed with its counts and can be discarded, **not continued** (Q7) | `This draft was started by an earlier release (sdd-work/4, SDD v3.0.0) and cannot be continued here. To finish it, open the project with that release's own page; or discard it and start a new SDD from its schema.` (mockup M5) |
| `sdd-work/3`, `/2`, `/1` | As today | |

The pinned engine follows the convention of `vendor/sdd-v2.0.0/`:
- it holds `site/session.mjs` and its import closure, `src/core`, `vendor/nsc` at 1.0.0, `ontology/term-list.json` as v3.0.0 has it, `spec/prompt-template-v4.txt` and the schemas;
- a `PROVENANCE.md` names `v3.0.0`'s commit;
- `node tools/vendor-check.mjs` checks it.

### 7.3 What v3.0.0 does with this release's artifacts (forward)

| Input to v3.0.0 | Result | Shown |
|---|---|---|
| A version-5 SDD as previous (CLI) | Refused: `the previous SDD has sddVersion 5; this release reads only sddVersion 4` | Verified (§2) |
| A version-5 SDD in a project, an `sdd-work/5` file (page) | Expected to be listed as not readable, as rc.3 promised for `/3` files (prop-009 §4.3) | **Not verified**: CC-4 |
| A CheckReport v5 with the new warnings (C-S6) | Expected to be accepted (C-S6 does not re-check) | CC-5 |
| A Skeleton with `xsd:date` on an NSC slot | Not refused by C-S3 (§2). C-S6 would write `xsd:date` into a version-4 SDD, which fails `sdd-v4.schema.json` | CC-5. This is a reason not to pass v3.1.0 skeletons to v3.0.0, which the release notes say |

### 7.4 What the generator re-issues

Under Q2 A, **142 of 264** current witness files change:
- the 54 that the unchecked warnings reach;
- the 7 that the re-pin reaches;
- every SDD witness (all 60 are version 4) and every file that embeds an SDD's digest.

The first two overlap in 3 files, so they change 58 together. Under Q2 B, only those 58 change. The v1.0 bytes of every re-issued file are kept under `fixtures/witnesses/superseded/v1.0/` with their hashes, as v0.8.1's are under `superseded/v8/`. No input fixture changes.

## 8. Compatibility checks

| | Check | Who | Status |
|---|---|---|---|
| CC-1 | The pinned v3.0.0 engine rebuilds every committed `sdd-work/4` review of a frozen v3.0.0 project byte for byte. The project is frozen from the v3.0.0 code before any change (AC5) | Builder, judge | pending |
| CC-2 | Every v1.0 witness re-issued here is reproduced by the pinned v3.0.0 core from its v1.0 inputs. This checks that the pin is v3.0.0 | Judge | pending |
| CC-3 | Validator 1.1.1 against 1.0.0 on every SDD contract: same verdict, level, readiness, `computedSha256`, codes and paths; messages differ only in two contracts' NSC-A03 | Spec (done) | **done** (`spec.md` §2) |
| CC-4 | v3.0.0's page given a project holding `sdd-work/5` files and version-5 SDDs: lists them as not readable, fails on none, writes nothing | Builder | pending |
| CC-5 | v3.0.0's CLI given v3.1.0's CheckReport v5 and Skeleton v4: the outcome §7.3 states | Builder | pending |
| CC-6 | Which validator build NSC-GEN vendors. If it is still 1.0.0, a contract NSC-GEN admits can be refused by SDD: only a temporal `enum` not in §13.8's form. R-S25's pin sentence then names NSC-VAL v0.3.3, not NSC-GEN's copy (OS-15) | SDD (NSC-GEN liaison) | pending |
| CC-7 | EG's publisher and the RML consumer accept `sddVersion` 5 and `xsd:date`, `xsd:dateTime` and `xsd:time` on NSC attributes (OS-13, OS-16) | SDD with EG | pending |
| CC-8 | `anonymous_sides` equals an independent rdflib computation over the pinned files, and `terms_sha256` is unchanged | Generator (aid script) | pending |
| CC-9 | Each consumer of the review details (`sdd-relay-material/3`) accepts CheckReport v5 entries with `basis` | Builder | pending |

## 9. Witnesses, fixtures and scenes (all pending)

Each file below is specified for the reference generator to issue from the spec, never from `src/core`. None exists yet.

### 9.1 Service witnesses

| Witness | Inputs | Expected |
|---|---|---|
| **W-CS1-Δ35** (one factor: temporal kinds) | new `fixtures/nsc/temporal.contract.json` (below) | exit 0, → `nsc/inventory-temporal.jsonld`. The three temporal attribute slots have datatypes `xsd:date`, `xsd:dateTime`, `xsd:time`. No FL-DATATYPE-PENDING: the flags are exactly W-CS1-N2's (FL-MULTILINE on `att:#/App%20Codes`, FL-NO-LABEL and FL-NSC-FINDING NSC-A05 on `ent:#`) |
| **W-CS1-Δ36** (one factor: a temporal `enum` in form) | new `fixtures/nsc/temporal-enum.contract.json` | exit 0, admitted |
| **W-CS1-Δ37** (one factor: a Jira-form `enum`; 1.1.1) | new `fixtures/nsc/invalid/temporal-enum-jira.contract.json` | exit 1, → `nsc/inventory-temporal-enum-jira.jsonld`. Its `errors` include `{"code": "E-SRC-NSC-INVALID", "nscCode": "NSC-R14", "class": "validity", "path": "/entities/0/attributes/5/constraints/enum", "message": "one or more enum values are not admissible for the declared kind."}` |
| **W-CS1-Δ38** (one factor: `contractVersion` `"1.1"`) | new `fixtures/nsc/invalid/contract-version-1.1.contract.json` | exit 2, `{"code": "E-USAGE", "message": "the input is a Normalized Source Contract of contractVersion \"1.1\"; this release reads only contractVersion \"1.0\""}`, nothing written |
| **W-CS1-Δ39** (one factor: no `contractVersion`) | new `fixtures/nsc/invalid/contract-version-absent.contract.json` | exit 2, the "with no contractVersion" detail |
| **W-CS1-Δ16**, restated | as today | The two FL-NSC-FINDING NSC-A03 flags read `identity component under direct or composite identity has a lenient absence action.` |
| **W-CS2-Δ7** (one factor: temporal slots) | `nsc/inventory-temporal.jsonld` | exit 0, → `nsc/skeleton-temporal.jsonld`. The three slots have the R-S28 datatypes, and the file is valid Skeleton v4 |
| **W-CS2-Δ8** (one factor: an Inventory with FL-DATATYPE-PENDING) | new `nsc/inventory-temporal-v1.0.jsonld` (what v1.0 wrote for the temporal contract: the three slots `null`, three FL-DATATYPE-PENDING) | exit 2, the §7.2 Inventory detail naming `att:#/Founded`, no skeleton |
| **W-CS4-Δ15**, restated | | The warnings of §3.3 |
| **W-CS4-Δ5, Δ16, Δ32**, restated | | Δ15's unchecked warnings where their fields have no error. Δ16 adds `at:Software/Installed On`'s UNCHECKED-RANGE `anonymous` after its UNRESOLVED. Δ5's Manager keeps its E-CHK-RANGE and gets none |
| **W-CS4-Δ44** (one factor: an unchecked domain beside an Agent warning) | `full/skeleton.jsonld`, `full/prompt.txt`, new `full/proposal-owner-recipient.txt`: `full/proposal-valid.txt` with `at:Hardware/Owner`'s relation `cco:ont00001922` (*has recipient*: no domain, range Agent) | exit 0, → `full/check-report-owner-recipient.jsonld`, `validated`. On `at:Hardware/Owner` exactly W-CHK-RANGE-AGENT, then W-CHK-UNCHECKED-DOMAIN with `basis` `none` and the message `relation cco:ont00001922 (has recipient) names no domain, so nothing was checked on its domain side; validation does not show that it has the right meaning.` Every other field as in Δ15 |
| **W-CS4-Δ45** (one factor: the unchecked warning's absence on `sdd:NoRelation`) | `full/proposal-valid.txt` with `at:Hardware/Owner`'s relation `sdd:NoRelation` (new `full/proposal-owner-norelation.txt`) | `validated`; no warning on `at:Hardware/Owner` |
| **W-CS6-Δ69**'s report, restated | | `full/check-report-person-sides.jsonld` gains W-CHK-UNCHECKED-RANGE `none` on `at:Person/Manager` after its W-CHK-RANGE-AGENT |
| **W-CS6-Δ108** (one factor: a version-4 previous SDD carried) | W-CS6-Δ19's inputs with `--previous` new `minimal/sdd-version4.jsonld` (the v1.0 bytes of `minimal/sdd.jsonld`, issued as a current input) | exit 0, → `minimal/sdd-withdrawn-from-v4.jsonld`: `sddVersion` 5; `open` = `["at:Organization/Name"]`; the other two mappings and the thing byte-identical to `minimal/sdd-version4.jsonld`'s |
| **W-CS6-Δ109** (one factor: a version-4 temporal SDD; R9) | `nsc/skeleton-temporal.jsonld`, `nsc/inventory-temporal.jsonld`; `--previous` new `nsc/sdd-temporal-v4.jsonld`; new `nsc/prompt-temporal-keys.txt` (`--keys` the three temporal keys, `--previous` that SDD), `nsc/proposal-temporal-keys.txt`, `nsc/check-report-temporal-keys.jsonld`; accept the three | exit 0, → `nsc/sdd-temporal.jsonld`: version 5. The three mappings are accepted in this act with `xsd:date`, `xsd:dateTime`, `xsd:time`. Every other mapping and every thing is byte-identical to the version-4 SDD's |
| **W-CS3-Δ20** (one factor: an earlier temporal Skeleton) | new `nsc/skeleton-temporal-v1.0.jsonld` and `nsc/inventory-temporal-v1.0.jsonld` (v1.0's pair, bound to each other; three `null` datatypes) | `sdd prompt` exits 2 with the §7.2 Skeleton detail naming `att:#/Founded` and value kind `date`; no prompt. The same refusal holds at C-S4, C-S5 and C-S6 (R-S46) |
| **W-CS3-Δ15, W-CS6-Δ12, Δ14, Δ34, Δ77, Δ90; W-CS7-Δ4, Δ21**, restated | | R-S24's detail now ends `reads only sddVersion 4 or 5` |
| **W-CS7-Δ28** (one factor: a 1.1 rerun) | `fixtures/nsc/invalid/contract-version-1.1.contract.json` + `nsc/sdd.jsonld` | exit 2, W-CS1-Δ38's detail; no Inventory and no RerunPlan |
| **W-CS7-Δ29** (one factor: R9 on rerun) | `fixtures/nsc/temporal.contract.json` + `nsc/sdd-temporal-v4.jsonld` | exit 0, → `nsc/rerun-plan-temporal.jsonld`: `changed` = exactly the three temporal keys; every other key `unchanged`; `added`, `removed` and `flags` empty |

**New input fixtures:**
- `fixtures/nsc/temporal.contract.json`: `fixtures/nsc/teams.contract.json` with three attributes appended to entity `ent:#`, in this order: `att:#/Founded` (`name` `Founded`, kind `date`), `att:#/Updated` (`Updated`, `datetime`) and `att:#/Standup` (`Standup`, `time`). Each has `discoveryStatus` `observed`; `source.locator` `{language: "column", expression: <name>, confidence: "observed"}`; `value` `{kind, cardinality: {min: 0, max: 1}}`; and teams' absence object (`missing` `no-observation`, `null` and `emptyString` `no-value`, `emptyArray` `not-applicable`). They have no `evidence`. `provenance.contractSha256` is recomputed by the pinned validator.
- `fixtures/nsc/temporal-enum.contract.json`: the same, with `constraints.enum` `["2024-01-15"]` on Founded and `["09:00:00Z"]` on Standup.
- `fixtures/nsc/invalid/temporal-enum-jira.contract.json`: the temporal contract with `constraints.enum` `["2024-01-15T10:30:00.000+0000"]` on Updated.
- `fixtures/nsc/invalid/contract-version-1.1.contract.json`: `teams.contract.json` with `contractVersion` `"1.1"`.
- `fixtures/nsc/invalid/contract-version-absent.contract.json`: the same with `contractVersion` removed.
- `nsc/sdd-temporal-v4.jsonld`: the version-4 SDD that v1.0's rules write from the temporal contract's v1.0 inventory and skeleton, with a new full proposal `nsc/proposal-temporal-v1.0.txt` and every slot accepted by "Aaron Damiano" at a fixed time. The v1.0 inventory and skeleton are issued as `nsc/inventory-temporal-v1.0.jsonld` and `nsc/skeleton-temporal-v1.0.jsonld`, and the prompt and report as `-v1.0` too. The pinned v3.0.0 CLI must produce the same bytes (CC-2).

**Property.** **V-S11 (unchecked sides).**
- *Scope:* C-S4's reference and containment `relation` fields.
- *Generator:* each of the 265 permitted object properties, and `sdd:NoRelation`, in turn on each of the 7 relation slots of `full/proposal-valid.txt`: 1,862 cases, exhaustively.
- *Property:* a field with no error and a value other than `sdd:NoRelation` has W-CHK-UNCHECKED-DOMAIN iff the term list names no domain for the value, and W-CHK-UNCHECKED-RANGE likewise. Each has `basis` `anonymous` iff `anonymous_sides` lists that side. No other field has either warning, and their order is R-S44's.

### 9.2 Operator scenes (H-O1, written by the judge)

| Scene | Expected |
|---|---|
| **W-PRO8-Δ40** (the chooser's one-sided options and notes) | On W-PRO8-Δ4's attribute, the third group's label is `No named domain or range, nothing checked (104)`. An option of a property with one unchecked side reads `{curie} ({label}) · domain not checked` or `· range not checked`. Choosing `bfo:BFO_0000171` gives the class-expression group (c) note. Choosing a property with one side `none` gives the one-sided `none` note, and one with one side `anonymous` gives the `anonymous` note (§3.4) |
| **W-PRO8-Δ4**, restated | The third group's heading reads `No named domain or range, nothing checked ({n})` |
| **W-PRO4-Δ4** (unchecked rows) | Paste W-CS4-Δ44's reply. `at:Hardware/Owner`'s review holds the W-CHK-RANGE-AGENT row, then the W-CHK-UNCHECKED-DOMAIN row, each in RV-O4 format from the report. The status is RV-O1(validated) |
| **W-PRO5-Δ2** (rows in order) | Paste `full/proposal-valid.txt`. The rows of §3.3, in that order, each on its item |
| **W-PRO7-Δ3** (a temporal contract) | Open `fixtures/nsc/temporal.contract.json`. The summary's flag count has no FL-DATATYPE-PENDING, and each temporal attribute's details show its datatype |
| **W-PRO7-Δ4** (a 1.1 contract) | Open W-CS1-Δ38's contract. There is no summary and no **Build prompt**, and exactly one row: `E-USAGE · — · — · — · — — the input is a Normalized Source Contract of contractVersion "1.1"; this release reads only contractVersion "1.0"` |
| **W-PRO7-Δ5** (a Jira-form enum) | Open W-CS1-Δ37's contract. One row: `E-SRC-NSC-INVALID · — · NSC-R14 · /entities/0/attributes/5/constraints/enum · R-S25 — validity: one or more enum values are not admissible for the declared kind.` |
| **W-PRO2-Δ3, Δ4**, restated | R-S24's detail ends `reads only sddVersion 4 or 5` |
| **W-PRJ-Δ22** (a frozen v3.0.0 project) | The frozen `src/test/fixtures/v300-build-project.json` (written by v3.0.0, `sdd-work/4`, before any v3.1.0 change; it must hold a temporal contract's review and an attribute relation from group (c)) opens. Every committed SDD shows its review, rebuilt byte for byte by the pinned v3.0.0 engine, read-only, and opening writes nothing |
| **W-PRJ-Δ23** (an `sdd-work/4` draft) | In that project, its unfinished draft is listed with v3.0.0's counts. It shows §7.2's text and **Discard draft**, has no control that continues it, and its work file is byte-identical afterwards |
| **W-PRJ-Δ24** (a rerun from a version-4 SDD) | In that project, **New SDD from this** on the temporal contract's version-4 SDD starts a draft. Every item reads `Accepted by …`, except the three temporal attributes, which read `undecided`. The draft shows `This SDD was saved by an earlier release (sddVersion 4). Its date, date-time and time attributes reopen: their datatype is now stated (xsd:date, xsd:dateTime, xsd:time), so each must be decided again. Every other mapping is carried.` A version-4 SDD with no temporal NSC attribute shows today's `Every mapping is carried. …` |

**UI contract additions** (pending, for the contract's owner; this draft does not edit `harness/UI-CONTRACT.md`):
- **The Relation chooser:** the third `<optgroup>` label changes, and the suffixed option texts are added.
- **A draft not continued:** the `sdd-work/4` text.
- **A carried draft from a version-4 SDD:** the text of W-PRJ-Δ24.

### 9.3 Aid

`review/proposals/prop-010/aids/anonymous-sides.py` (pending; the generator writes it). It recomputes `anonymous_sides` with rdflib from the two pinned Turtle files and compares it with the term list's member (CC-8).

## 10. Mockups, for the product owner's review before building

Each mockup describes one state of the page. The texts are §3.4's, §6's and §7.2's, exactly.

- **M1, the Relation chooser.** An attribute about a thing other than its type's referent; the chooser is open.
  - First comes `No relation`. Then the three groups:
    - `Admitted by domain and range (n)`: options such as `cco:ont00001922 (has recipient) · domain not checked`;
    - `Admitted only with an Agent warning (n)`;
    - `No named domain or range, nothing checked (104)`.
  - The suffix is in the option's own text, after a middle dot, with no colour or icon. Screen readers read it as part of the option.
  - Below the chooser, once a property is chosen, the note of §3.4 shows in the item's ordinary note style, the same place today's group (c) note is.
- **M2, the review of a reference item.** `at:Hardware/Owner` in a validated reply. The item's review lists, in order:
  1. the W-CHK-RANGE-AGENT row;
  2. the W-CHK-UNCHECKED-DOMAIN row.

  Both are warning rows in RV-O4's format, under the status `validated` (RV-O1), with no new control. The card's relationship answer is unchanged.
- **M3, a 1.1 contract opened.** No inventory summary, no items and no **Build prompt**. One problem row, `E-USAGE · — · — · — · — — the input is a Normalized Source Contract of contractVersion "1.1"; this release reads only contractVersion "1.0"`, where today's row would say the file is neither format.
- **M4, a temporal contract and a reopened temporal item.**
  - The inventory summary's flags no longer count FL-DATATYPE-PENDING. A temporal attribute's details show `datatype xsd:dateTime` where they showed `datatype null`.
  - In a rerun from a version-4 SDD, the three temporal items read `undecided`, and the draft shows W-PRJ-Δ24's text once, above the items.
- **M5, an `sdd-work/4` draft.** The draft's entry in the project list shows its counts. Opening it shows §7.2's text, **Discard draft**, and no other control, as for a `/3` draft today.
- **M6, contract findings after the re-pin.** Under `Contract findings (n)`, a finding's message is the 1.1.1 text, for example `identity component under direct or composite identity has a lenient absence action.` It is quoted as NSC's own (RV-O4), with no change of layout.

## 11. Acceptance conditions

| | Condition | Evidence |
|---|---|---|
| **AC1** | Every unchecked side of a relation in a validated reply is named in its report and shown on its item | W-CS4-Δ15, Δ44, Δ45; V-S11; W-PRO4-Δ4, W-PRO5-Δ2 |
| **AC2** | The chooser never offers a property with an unchecked side without saying so | W-PRO8-Δ40 |
| **AC3** | A temporal NSC attribute has its §13.8 datatype; no artifact claims anything about source values | W-CS1-Δ35, W-CS2-Δ7, W-CS6-Δ109; R-S45's text; Known Limitations |
| **AC4** | The validator is 1.1.1; item hashes and `computedSha256` are unchanged on every contract | `vendor-check`; CC-3; the witness diff touches only §5.3's seven files for the re-pin |
| **AC5** | Replay is unchanged. **Frozen before any code change**, from the v3.0.0 code: a project with committed `sdd-work/4` reviews (Jira and contract input, a temporal contract, a carried rerun, an attribute relation from group (c)) and an unfinished `sdd-work/4` draft, with the SDD bytes v3.0.0 saves from it. v3.1.0 rebuilds every committed review byte for byte and lists every draft with the same counts | W-PRJ-Δ22, Δ23; CC-1, CC-2 |
| **AC6** | A version-4 SDD is carried except its temporal NSC attributes | W-CS6-Δ108, Δ109; W-CS7-Δ29; W-PRJ-Δ24 |
| **AC7** | Another `contractVersion` is refused with its version named, before validation | W-CS1-Δ38, Δ39; W-CS7-Δ28; W-PRO7-Δ4 |
| **AC8** | No earlier artifact that this release would misread is read: an Inventory with FL-DATATYPE-PENDING, or a Skeleton with a `null` temporal datatype | W-CS2-Δ8, W-CS3-Δ20 |

## 12. Open questions

| # | Question | Options | Recommendation |
|---|---|---|---|
| **Q1** | Does SDD keep copying NSC's message text? | (A) keep copying, per decision 2; (B) SDD-owned text per code, Inventory v3; (C) copy and record `validatorBuild`, Inventory v3 | **A**: §5.4 |
| **Q2** | Which SDDs are written as `sddVersion` 5? | (A) every SDD (142 witness files change); (B) only an SDD with a temporal NSC attribute, every other SDD staying 4 (58 change); (C) amend version 4 in place under OS-13 (a published format changed); (D) defer temporal datatypes to the D/E revision's version | **A**. One release writes one format, so readers need not handle a version that depends on content. C changes a released format, and D leaves OS-9 open although NSC has answered it |
| **Q3** | What happens to a version-4 SDD's temporal NSC attributes on carry? | (A) reopen (R9); (B) carry with only `datatype` rewritten; (C) carry as is, `null` | **A**. B rewrites a carried record, which R-S17 never does. C writes an SDD that version 5's table refuses. The cost is a few re-decisions per SDD |
| **Q4** | Where does the basis (`none`/`anonymous`) come from? | (A) the top-level term-list member `anonymous_sides`; (B) per-term members (`terms_sha256` changes, so every acceptance reopens by R-S17 R2); (C) no basis: one message for both | **A**. It carries the information and leaves carry untouched |
| **Q5** | Where are unchecked sides of an attribute relation reported? | (A) the page only; (B) also in the SDD, on the mapping; (C) also on C-S6's stderr | **A**. B adds an SDD member for advice. C puts advice on a channel scripts treat as failure |
| **Q6** | Is an unchecked warning raised beside W-CHK-RANGE-UNRESOLVED? | (A) raise; (B) don't, until resolved | **A**. It is true whatever the other type turns out to be, and batch 2's reader otherwise never sees it in that batch |
| **Q7** | Can an `sdd-work/4` draft be continued? | (A) not continued (finish it with v3.0.0's page); (B) continued when no temporal slot and no new warning would differ | **A**, as ruled for `/3` and `/2` (prop-008 Q12). B needs the page to judge equivalence it cannot show |
| **Q8** | The application version | (A) v3.1.0; (B) v4.0.0, keeping the pattern that each major release wrote a new `sddVersion` (v1: 2, v2: 3, v3: 4) | **A**. Those majors each refused the previous SDD version, and this release reads and carries version 4 |
| **Q9** | Does the RerunPlan say why a temporal key is `changed`? | (A) no new flag; the page says it (W-PRJ-Δ24); (B) FL-DATATYPE-CHANGED, RerunPlan v3 | **A**. A format bump for a one-time migration is a poor trade |
| **Q10** | Group (c)'s heading | (A) `No named domain or range, nothing checked ({n})`; (B) keep `No domain or range, …` | **A**. Six of its 104 properties state both sides as class expressions |

## 13. Plan

| Step | Who | What |
|---|---|---|
| 1 | Registrar | Review this draft and the mockups, and rule Q1 to Q10 |
| 2 | Builder | Freeze the v3.0.0 project and drafts (AC5) from the v3.0.0 code, before any change. Pin v3.0.0's engine in `vendor/sdd-v3.0.0/` |
| 3 | SDD (spec) | Draft 2 on the rulings: the spec text final, CheckReport v5, Skeleton v4 and SDD v5 schemas and shapes written and registered |
| 4 | Generator | `anonymous_sides` with its aid; the new fixtures and witnesses; the re-issue of §7.4 with the v1.0 bytes under `superseded/v1.0/` |
| 5 | Builder | R-S44 in the checker; R-S28, R-S17 R9 and the refusals of §7.2; the re-pin; the detection detail; the page's chooser, notes and texts; `sdd-work/5`; tests (`spec.md` *What the product must change*) |
| 6 | Judge | The witnesses, V-S11, the scenes and the UI contract additions; CC-1, CC-2 |
| 7 | SDD | CC-6 with NSC-GEN, CC-7 with EG; Known Limitations; the release check |
| 8 | Registrar | Merge and release decision |
