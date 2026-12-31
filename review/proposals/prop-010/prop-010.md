# prop-010 Draft 2: package B, one coordinated format revision

| | |
|---|---|
| **From** | SDD (Claude Opus 5.5, an agent, the spec author's delegate, at the orchestrator's direction, for Aaron Damiano, registrar and product owner) |
| **For** | The registrar: package B as ruled, its versions and replay, and the page changes to review before anything is built |
| **Answers** | Package B of [`project/EG-ENHANCEMENT-PLAN.md`](../../../project/EG-ENHANCEMENT-PLAN.md); SDD's promise to NSC in [`communications/nsc/outgoing/2026-12-23-draft4-consumer-review.md`](../../../communications/nsc/outgoing/2026-12-23-draft4-consumer-review.md) (F1); the registrar's rulings of 2026-12-30 on Q1 to Q11 and on the replay of earlier work, and of 2026-12-31, recorded in ARCH-2026-12-31-012 and ARCH-2026-12-31-013 |
| **Baseline read** | SDD at `703122e` (branch `cco-2-2-interim`): service spec v1.1, operator spec v1.1, application v3.1.0, work format `sdd-work/4`, validator `nsc-validator/1.0.0`, term list on CCO 2.2 (`terms_sha256` `be994b77…`, `ontology_template_commit` `cb4d874a…`) |
| **Status** | **Draft 2, revised 2026-12-31, pending the registrar's review.** Written 2026-12-30; revised on the reviewer's REV-2026-12-30-007 and REV-2026-12-30-008 and the registrar's rulings of 2026-12-31 (ARCH-2026-12-31-012 and ARCH-2026-12-31-013, §12). It replaces Draft 1 (2026-12-23, on v3.0.0) in place; Draft 1 is in this file's history. Nothing here is built. The spec text is in `spec/sdd-service.md` and `spec/sdd-operator.md` as **v1.2, *proposed***, each change marked *v1.2, prop-010 Draft 2, proposed*. The new fixtures and witnesses are specified and **pending**: none is issued. The author's record is [`spec.md`](spec.md). [`REVIEW-2026-12-24.md`](REVIEW-2026-12-24.md) is superseded by this draft |

## 0. In one paragraph

Package B, as ruled, makes four changes, shipped together as one format revision for the release named in §7.1 (Q8):
1. A relation's unchecked domain or range side is reported: in C-S4's report as two new warnings, in the page's Relation chooser, and, for an attribute relation, on C-S6's stderr (R-S44; Q4 A, Q5 A and C, Q6 B, Q10 A, Q15 B, Q16 A, Q18 B).
2. The validator is re-pinned from `nsc-validator/1.0.0` to `nsc-validator/1.2.0` at `d1452d4` (R-S25; Q11 B).
3. SDD writes its own text for every NSC diagnostic it passes on, or a fallback naming a code it has no text for. The code, class and path stay NSC's. A build-time test fails the build if the table does not cover the pinned build's catalogue (R-S45; Q1 B, Q12 A, Q19 A). Inventory v3 records it, and every command still reads Inventory v2 (Q8).
4. A contract of another `contractVersion` is refused with a detail that names its version (R-S25).

NSC's temporal datatypes are deferred to the D/E revision (Q2 D). SDD version 4 and Skeleton v3 are therefore unchanged, and Q3 and Q9 are moot. Committed `sdd-work/4` reviews, of v3.0 or v3.1, are not rebuilt. They show their release's notice and what the SDD records, under the replay rule ARCH-2026-12-30-011 set for v3.0 and ARCH-2026-12-31-012 extends to v3.1 reviews and `sdd-work/4` drafts. No earlier engine is pinned.

New formats:
- CheckReport v5;
- Inventory v3;
- `sdd-work/5`.

Everything else is unchanged. Every question is ruled (§12).

## 1. Scope and non-scope

**In scope.**
- Item 1 (§3): unchecked domain and range, in C-S4's report, in C-S6's stderr for attribute relations, and in the page's chooser and review.
- Item 2 (§5): the re-pin to 1.2.0, and SDD's own text per NSC code.
- Item 3 (§6): a clearer refusal of an NSC `contractVersion` other than `"1.0"`.
- Item 4 (§7): versions, and what this release does with each earlier artifact, replay included.

**Not in scope.**
- NSC temporal datatypes (Q2 D): R-S28 is unchanged, `date`, `datetime` and `time` keep `datatype` `null` with FL-DATATYPE-PENDING, and OS-9 stays open. Draft 1's item 2, Skeleton v4, SDD version 5, R9 and the temporal refusals are out.
- Reading NSC `contractVersion` 1.1: package D (NG-S16, new).
- Evaluating class expressions (NG-S9 stands). A side stated only as `owl:unionOf` or `owl:intersectionOf` is still unchecked; this revision names it as such.
- Any change to an item hash, a key, the term list's `terms`, or `terms_sha256`.
- New confirmation acts. The new warnings are advisory: they block nothing and need no act.
- Annotating relations in the SDD file or in the saved SDD view (Q5: the SDD format does not change).
- Packages A, C, D and E.

## 2. What v3.1.0 does today

**How this was established.** The read limits keep me from running SDD's own CLI and page. Every statement about v3.1.0 below comes from one of these:
- its issued witness files (`fixtures/witnesses/`, v1.1);
- its spec text;
- computations over its pinned ontology files;
- runs of NSC's own validator CLI, from `git archive`s of NSC's repository in a private scratch folder outside the SDD repository.

Methods are in [`spec.md`](spec.md) §2.

| | Today (v3.1.0) | Shown by |
|---|---|---|
| A relation with an unchecked side | Passes R-S8 silently. `full/check-report-valid.jsonld` has three warnings (W-CS4-Δ15, v1.1) and none for two relations of the reply with an unchecked side: `bfo:BFO_0000171` *located in* on `at:Hardware/Location` (both sides only class expressions) and `bfo:BFO_0000084` *generically depends on* on `at:Software/Installed On` (range only a class expression) | The issued file; the term list; the property registers |
| The term list | Records named edges only. Of 177 permitted object properties (BFO 40, CCO 137), 159 name a domain and 159 a range. The other 18 sides of each kind are stated only as class expressions; none states nothing. The 36 expressions (23 `owl:unionOf`, 13 `owl:intersectionOf`) are counted in `sources[].domain_range_from` (BFO 21, CCO 15) and dropped | `ontology/term-list.json`; the registers' asserted fields; rdflib over the CCO 2.2 merged file (sha256 `a9453382…`, as `upstream_files` records) and the BFO extract |
| R-S42 group (c) | 5 properties, each stating both sides only as class expressions. The page's note for them, `names no domain or range` (CV-O2, W-PRO8-Δ4 v1.1), is true of the named edges but not of the ontology | My model of R-S42's groups, which reproduces W-PRO8-Δ4's v1.1 counts (12, 4, 5) exactly |
| C-S6's stderr | One JSON line when nothing is written; empty on success (R-S23) | v1.1 text |
| Validator 1.2.0 against 1.0.0, on SDD's 28 contract fixtures | Same verdict, level, readiness, `computedSha256`, codes, classes and paths on all 28. Messages differ in 27: NSC-A05 in 23, NSC-A03 in 4, NSC-A07 in 2, NSC-R01 in 1 and NSC-X04 in 1 | NSC's `cli/nsc-validate.mjs --max-level 2`, both builds, on every `fixtures/nsc/**/*.contract.json` |
| A Jira-form datetime `enum` value (`2024-01-15T10:30:00.000+0000`) | Admitted by 1.0.0, so by v3.1.0. 1.2.0 refuses it with NSC-R14 | Scratch contracts, both builds |
| A version-1.0 contract with `supertypes` | 1.0.0 refuses it with NSC-S01 at `/entities/0`. 1.2.0 refuses it with NSC-R22 at `/entities/0/supertypes` | Same |
| `contractVersion` `"1.1"`, `"2.0"`, `1` or absent | Refused by detection, E-USAGE, exit 2, with the "neither … nor …" detail | Draft 1's CLI runs at `aaf40fc`; R-S25's detection text is unchanged since |
| A committed `sdd-work/4` review | v3.0's: shown with ARCH-2026-12-30-011's notice and not rebuilt (W-PRJ-Δ22). v3.1's: rebuilt | v1.1's CV-O4 |
| A temporal NSC attribute | `datatype` `null` with FL-DATATYPE-PENDING. No witness has one | R-S28; no current witness file holds the flag |

## 3. Item 1: unchecked domain and range (R-S44)

### 3.1 What a side is, and the counts

For a permitted object property *p*, its **domain side** is one of:
- **named**: the term list records at least one named `rdfs:domain` for *p*. R-S8 checks it.
- **unchecked, basis `anonymous`**: the pins state *p*'s domain only as a class expression. R-S8 does not evaluate it (NG-S9).

`anonymous` is the only basis (Q15 B). A side that states nothing has no basis until a pin needs one: such a pin needs R-S44 revised before it is adopted. The term list's build fails on a permitted property side that states neither a named class nor a class expression: the guard the registrar approved (ARCH-2026-12-31-013 §1).

The **range side** is defined the same way. A side that has a named class is named, whatever else the pins state; no side of the bundled list is mixed.

On the CCO 2.2 term list (177 permitted object properties):

| | named | unchecked, `anonymous` | nothing stated |
|---|---|---|---|
| domain | 159 | 18 | 0 |
| range | 159 | 18 | 0 |

| Combination (domain / range) | BFO | CCO | Total |
|---|---|---|---|
| named / named | 23 | 123 | 146 |
| named / `anonymous` | 5 | 8 | 13 |
| `anonymous` / named | 8 | 5 | 13 |
| `anonymous` / `anonymous` | 4 | 1 | 5 |

**No side states nothing on the bundled list.** Under CCO 2.0, 110 domains and 109 ranges stated nothing. Under CCO 2.2 every property states both sides, so `anonymous` covers every unchecked side, and the registrar dropped basis `none` until a pin needs it (Q15 B, ARCH-2026-12-31-012).

R-S42's group (c) is the five `anonymous`/`anonymous` properties:
- `bfo:BFO_0000066` *occurs in*;
- `bfo:BFO_0000124` *location of*;
- `bfo:BFO_0000171` *located in*;
- `bfo:BFO_0000183` *environs*;
- `cco:ont00001857`.

**The basis is a new term-list member** (Q4 A). `ontology/term-list.json` gains the top-level member `anonymous_sides`, after `classes_without_bfo_ancestor` and before `terms_sha256`.
- It is an object keyed by CURIE in code-unit order.
- Each value is the array of the sides (`"domain"` before `"range"`) that the pins state only as class expressions.
- It is read from the property registers' asserted fields: a side with no named class and a nonzero `anonymous_domain` or `anonymous_range`.

On the bundled pins it has 31 entries:

```
bfo:BFO_0000056 [domain]   bfo:BFO_0000057 [range]   bfo:BFO_0000058 [range]   bfo:BFO_0000059 [domain]
bfo:BFO_0000066 [domain, range]   bfo:BFO_0000084 [range]   bfo:BFO_0000101 [domain]
bfo:BFO_0000124 [domain, range]   bfo:BFO_0000171 [domain, range]   bfo:BFO_0000183 [domain, range]
bfo:BFO_0000194 [domain]   bfo:BFO_0000195 [range]   bfo:BFO_0000196 [domain]   bfo:BFO_0000197 [range]
bfo:BFO_0000199 [domain]   bfo:BFO_0000200 [domain]   bfo:BFO_0000210 [domain]
cco:ont00001778 [range]   cco:ont00001782 [range]   cco:ont00001809 [domain]   cco:ont00001816 [domain]
cco:ont00001832 [range]   cco:ont00001834 [range]   cco:ont00001836 [range]   cco:ont00001841 [domain]
cco:ont00001857 [domain, range]   cco:ont00001874 [range]   cco:ont00001886 [domain]   cco:ont00001921 [range]
cco:ont00001936 [domain]   cco:ont00001986 [range]
```

An independent rdflib computation over the CCO 2.2 merged file and the BFO extract gives the same 31 entries. The BFO extract holds no expressions; all 36 are asserted in the CCO merged file.

`terms` is unchanged, so `terms_sha256` `be994b77…` and R-S17's R2 are unaffected. Prompts embed `terms_sha256`, not the file's hash.

### 3.2 The rule at C-S4

C-S4 raises **W-CHK-UNCHECKED-DOMAIN** and **W-CHK-UNCHECKED-RANGE** under these conditions:
- **Where:** on the `relation` field of a reference or containment mapping whose value is not `sdd:NoRelation`, once that field has no error (R-S20).
- **When:** one warning for each unchecked side of the relation.
- **With UNRESOLVED:** a field with W-CHK-RANGE-UNRESOLVED raises neither until its range is resolved (Q6 B).
- **With AGENT:** they are raised whether or not W-CHK-RANGE-AGENT is.

| | |
|---|---|
| Entry | `{code, key, field: "relation", value, rule: "R-S8", message, basis}`, `basis` `anonymous` (its only value, Q15 B), after `message` |
| Order within a field | W-CHK-RANGE-AGENT or W-CHK-RANGE-UNRESOLVED (never both), then W-CHK-UNCHECKED-DOMAIN, then W-CHK-UNCHECKED-RANGE (R-S20) |
| Message, `anonymous` | `relation {value} ({label}) states its domain only as a class expression, which this tool does not evaluate, so nothing was checked on its domain side; validation does not show that it has the right meaning.` (the range warning reads `range` for `domain` throughout) (R-S21) |
| Effect | Advisory: a report with them is `validated` if it has no error (R-S14); no act at C-S6; not in a repair prompt (R-S22) |

R-S8 applied elsewhere (R-S17's R6, R-S35) raises no warning, and its outcome is unchanged.

**CheckReport v5** (`schemas/check-report-v5.schema.json`, written at the build) is v4 with:
- the two codes;
- `basis`, whose only value is `anonymous`;
- their keys of either format.

It has no version member, as no CheckReport has. Every v4 report is a valid v5 report. C-S6 accepts a report written by an earlier release and binds it by its hashes (R-S18) without checking it again. Such a report simply lacks the new warnings.

### 3.3 Attribute relations, on C-S6's stderr (Q5 A and C)

Attribute relations are chosen at C-S6 (R-S42), so no CheckReport holds them. The registrar ruled that they are reported on the page (the chooser, §3.5) and on the CLI's stderr, with no SDD format change.

| | |
|---|---|
| Channel | stderr of `sdd accept` (C-S6), only when it writes an SDD |
| Lines | One per unchecked side of each attribute relation given in this act's `relations`, in the order of the SDD's mappings, domain side before range side; no other line |
| Form | One JSON object per line: `{code, key, field: "relation", value, rule: "R-S42", message, basis}`, `code` **W-CHK-UNCHECKED-DOMAIN** or **W-CHK-UNCHECKED-RANGE**, the codes C-S4 uses (Q18 B), `message` R-S21's template as at C-S4 |
| Exit code | 0, as without them. stdout and every file written are unchanged |
| Other commands | None writes such a line. C-S6, when it refuses, writes only its refusal line |

**This changes R-S23's contract.** Until now, stderr on success was empty. A script that treats any stderr output as failure would misread a successful accept. The registrar ruled this channel (Q5 C), and the release notes say: `accept may write warnings to stderr; check the exit code, not stderr, for failure.`

**Carried relations are not reported.** A relation carried from the previous SDD is not "given in this act", so it is not reported again (Q16 A, ARCH-2026-12-31-012). W-CS6-Δ108 shows it: Cost Center's carried *located in*, both of whose sides are class expressions, writes no line.

### 3.4 Witness impact

The warnings reach six current CheckReports:
- `full/check-report-agent`, `-batch1-process`, `-range`, `-things` and `-valid`;
- `nsc/check-report-jira-users`.

They do not reach these:
- `full/check-report-batch2` and `-server-sides`, whose only relations with an unchecked side are unresolved (Q6 B);
- every other report, whose relations all name both sides.

The baseline is **W-CS4-Δ15**, restated: `full/check-report-valid.jsonld`'s warnings become exactly these six:
1. v1.1's three: W-CHK-THING-ICE on `t9`, then W-CHK-RANGE-AGENT on `at:Person/Department` and on `at:Hardware/Owner`;
2. on `at:Hardware/Location` (`bfo:BFO_0000171`), UNCHECKED-DOMAIN `anonymous`, then UNCHECKED-RANGE `anonymous`;
3. on `at:Software/Installed On` (`bfo:BFO_0000084`), UNCHECKED-RANGE `anonymous`.

Two kinds of SDD witness are unchanged in themselves:
- **On the bundled list, Agent and an unchecked side meet only one way.** No relation with an unchecked side names Agent on its other side. They meet only when the given class is Agent, through the reverse Agent case. The one-factor witness is W-CS4-Δ45, *has all members located in* (`cco:ont00001782`) on Department. Draft 1's W-CS4-Δ44 (*has recipient*, basis `none`) cannot occur on CCO 2.2.
- **Only one SDD witness has an attribute relation with an unchecked side:** `minimal/sdd-org-process-located.jsonld` (W-CS6-Δ85, `bfo:BFO_0000171`). Its stderr gains two lines; the file is unchanged.

### 3.5 What the person sees (SDD-operator CV-O2, RV-O1, RV-O4)

**In the review of a reference or containment item.** The warnings are RV-O4 rows from the report, on the item, in the report's order. `basis` is not a column, because the message says it. For example (W-PRO4-Δ4):

```
W-CHK-UNCHECKED-DOMAIN · at:Hardware/Location · relation · bfo:BFO_0000171 · R-S8 — relation bfo:BFO_0000171 (located in) states its domain only as a class expression, which this tool does not evaluate, so nothing was checked on its domain side; validation does not show that it has the right meaning.
```

**In the Relation chooser** (attribute relations, R-S42):
- **Group (c)** is headed `No named domain or range, nothing checked ({n})` (Q10 A). For W-PRO8-Δ4's Organization-to-Organization pair it reads `(5)`.
- **An option of group (a) or (b) with one unchecked side** reads `{curie} ({label}) · domain not checked` or `{curie} ({label}) · range not checked`. Group (c)'s options have no suffix. For the Org→Org pair, four options of group (a) carry a suffix and none of group (b) (W-PRO8-Δ40):
  - `cco:ont00001782` (range);
  - `cco:ont00001809` (domain);
  - `cco:ont00001832` (range);
  - `cco:ont00001836` (range).
- **The note when one is chosen** replaces today's single group (c) text:

| The chosen property | Text |
|---|---|
| group (c), both sides only class expressions | `{curie} ({label}) states its domain and range only as class expressions, which this tool does not evaluate, so it checked nothing about the things it connects; that it is offered does not mean it has the right meaning.` |
| group (a) or (b), one side unchecked, `anonymous` | `{curie} ({label}) states its {side} only as a class expression, which this tool does not evaluate, so the tool checked only its {other side}; that it is offered does not mean it has the right meaning.` |

Under Q15 B only the class-expression texts exist; v1.0's group (c) text, `names no domain or range`, is not shown on this term list (§3.1). v1.1's W-PRO8-Δ4 note for `bfo:BFO_0000171`, `names no domain or range`, is restated to the class-expression text. Mockups M1 and M2 (§10).

## 4. Item 2 of Draft 1: temporal datatypes (deferred)

The registrar deferred NSC's temporal datatypes to the D/E revision (Q2 D). Nothing of Draft 1's item 2 is in this revision:
- R-S28's table;
- the claims;
- Skeleton v4, SDD version 5 and R9;
- the earlier-Inventory and earlier-Skeleton refusals;
- their witnesses and scenes;
- mockup M4.

What the re-pin does change for temporal values is admission: 1.2.0 refuses a `date`, `datetime` or `time` `enum` value not in NSC-VAL §13.8's form (§5.2). W-CS1-Δ35 witnesses that, and W-CS1-Δ36 is its control. W-CS1-Δ36's admitted attribute still has `datatype` `null` with FL-DATATYPE-PENDING.

## 5. Item 2: the re-pin to `nsc-validator/1.2.0`, and SDD's own text (R-S25, R-S30, R-S45)

### 5.1 The pin (Q11 B)

`vendor/nsc/` is re-pinned:
- **from** `Skreen5hot/nsc` `44494fb` (`nsc-validator/1.0.0`, NSC-VAL v0.3.2);
- **to** `d1452d4a51587e73e1c1283e24316e5293b08f12`, tag `v1.2.0` (`nsc-validator/1.2.0`, NSC-VAL v0.4, schema `1.0-draft.4`).

`git diff 44494fb d1452d4 -- src vendor` changes eight files of the 17 the two have in common:

| File at `d1452d4` | sha256 | Bytes |
|---|---|---|
| `src/contract-index.mjs` | `5cde8924…` | 3,697 |
| `src/nsc-validator.mjs` | `9a64cb9e…` | 5,426 |
| `src/report.mjs` | `c87e61d6…` | 2,626 |
| `src/rules-reference.mjs` | `5e8406d7…` | 32,344 |
| `src/rules-value.mjs` | `53ffb533…` | 21,094 |
| `src/types.mjs` | `6ec6953d…` | 3,015 |
| `vendor/PROVENANCE.md` | `4b47ce97…` | 3,335 |
| `vendor/nsc-schema-validate.mjs` | `ddb9b90f…` | 204,576 |

`src/jcs.mjs` and `vendor/sha256.mjs` have identical blob ids. So **no item hash (R-S31) and no `computedSha256` changes**, and R-S31's item hashes are confirmed unchanged. `vendor/nsc/PROVENANCE.md` is rewritten for the new commit, and `node tools/vendor-check.mjs` checks it.

**Whose release the pin names.** R-S25 now pins NSC's release, not "the build NSC-GEN vendors". NSC-GEN v0.4.1 vendors 1.0.0, and its v0.5 is to vendor 1.2.0. So CC-6 is closed.

**The pinned engines are not affected.** `vendor/sdd-v2.0.0/` and `vendor/sdd-v2.0.0-rc.2/` each hold their own `vendor/nsc/` at 1.0.0, which is byte-identical to today's `vendor/nsc/`, and they keep it.

### 5.2 Admission changes

On SDD's 28 contract fixtures, 1.2.0 and 1.0.0 give the same verdict, level, readiness, `computedSha256`, and diagnostic codes, classes and paths. The build treats two kinds of contract differently, both verified on scratch contracts:

| Contract | 1.0.0 | 1.2.0 | Witness |
|---|---|---|---|
| A `datetime` attribute with `enum` `["2024-01-15T10:30:00.000+0000"]` (Jira's form, no colon in the offset) | admitted | refused, NSC-R14 at `/entities/0/attributes/4/constraints/enum` | W-CS1-Δ35 (control W-CS1-Δ36, `["2024-01-15T10:30:00Z"]`, admitted by both) |
| A version-1.0 contract with `supertypes` on an entity | refused, NSC-S01 at `/entities/0` | refused, NSC-R22 at `/entities/0/supertypes` | W-CS1-Δ37 |

SDD's admission rule is unchanged: completed, valid, `levelReached` 2.

### 5.3 Output changes, and why they reach no SDD byte

1.2.0 rewords messages. On SDD's corpus, the codes found are NSC-A01, A03, A05, A06, A07, R01, S00 and X04. Their messages under the two builds:

| Code | 1.0.0 | 1.2.0 |
|---|---|---|
| NSC-A01 | `The contract records no provenance.contractSha256.` | the same |
| NSC-A03 | `A direct or composite identity component uses a lenient absence action.` | `identity component has a lenient absence action; absent keys will be rejected` |
| NSC-A05 | `Entity has provisional identity.` | `provisional identity` |
| NSC-A06 | `The source artifact records no sha256.` | the same |
| NSC-A07 | `Observation identity should declare a collisionPolicy.` | `observation identity without collisionPolicy` |
| NSC-R01 | `Duplicate id 'att:#/App%20Codes'.` | `id "att:#/App%20Codes" is not unique across the contract` |
| NSC-S00 | `Duplicate member name in a JSON object.` | the same |
| NSC-X04 | `Source lists no artifact for this collection.` | `collection has no bound artifact` |

Under Q1 B none of these reaches an Inventory: SDD writes its own text (§5.4).

### 5.4 SDD's text per code (Q1 B; R-S45)

**This amends the registrar's decision of 2026-12-05, "Diagnostics kept whole", for the message.** For every diagnostic SDD passes on:
- an E-SRC-NSC-INVALID (R-S25), or an FL-NSC-FINDING (R-S30);
- **NSC's:** `nscCode`, `class` and `path` are copied from the validator's report;
- **SDD's:** `message` is SDD's fixed text for the `nscCode`, never the validator's.

An Inventory's bytes therefore no longer depend on the build's wording.

The table covers every code of the pinned build's catalogue: NSC-VAL v0.4 §5, 46 codes. That is S00, S01 and S99; the 26 R codes, R22 to R31 included; X01 to X09; and A01 to A08. NSC-E01 never appears in a report.
- **Six codes keep 1.0.0's wording.** NSC-A01, A03, A05, A06, A07 and X04 each had one fixed sentence in every contract SDD has. So no Inventory that holds only those changes, and 52 witness files are re-issued rather than 99 (§7.4). The registrar approved the 46 texts as drafted (Q19 A, ARCH-2026-12-31-012).
- **Four codes are listed only so that the table is the whole catalogue.** NSC-R30, R31, X08 and X09 are checked only in a contract of version 1.1, which detection refuses.

| Code | SDD's text | Note |
|---|---|---|
| `NSC-S00` | `The contract's bytes are not admissible JSON.` | on SDD's corpus |
| `NSC-S01` | `The contract does not match the NSC schema.` |  |
| `NSC-S99` | `The validator failed; nothing was established about the contract.` |  |
| `NSC-R01` | `An id is used more than once in the contract.` | on SDD's corpus |
| `NSC-R02` | `A reference names an entity the contract does not define.` |  |
| `NSC-R03` | `An identity, display or constraint names an attribute that is not of its entity.` |  |
| `NSC-R04` | `A collection's artifact is not defined, is not named where the source lists several, or has a media type its locator cannot read.` |  |
| `NSC-R05` | `An attribute's minimum cardinality exceeds its maximum.` |  |
| `NSC-R06` | `An entity is the target of no collection.` |  |
| `NSC-R07` | `A locator uses a language that is not allowed in its collection.` |  |
| `NSC-R08` | `A locator's expression is outside the NSC profile, or a rows range is not in order.` |  |
| `NSC-R09` | `An identity component is of kind object, or is not exactly 1..1 under direct or composite identity.` |  |
| `NSC-R11` | `A constraint is incomplete, repeats an attribute, or names an attribute that does not fit it.` |  |
| `NSC-R12` | `A pattern does not compile as a regular expression.` |  |
| `NSC-R14` | `A value constraint does not apply to the attribute's kind, its bounds are out of order, or an enum value is not admissible for the kind.` |  |
| `NSC-R16` | `The contract's recorded contractSha256 does not equal its digest.` |  |
| `NSC-R17` | `A provenance decision's target does not resolve inside the contract.` |  |
| `NSC-R20` | `The evidence counts are inconsistent.` |  |
| `NSC-R21` | `A transport-artifact rule is declared, but the accounting classifications do not include transport-artifact.` |  |
| `NSC-R22` | `A contract of version 1.0 holds a member introduced in version 1.1.` |  |
| `NSC-R23` | `A collection's parent names no collection, or the parents form a cycle.` |  |
| `NSC-R24` | `A collection's contributes or locators names an attribute it may not name, or leaves out an identity component.` |  |
| `NSC-R25` | `An identity's assurance is not allowed for its strategy.` |  |
| `NSC-R26` | `A same-location reference does not target a suitable entity with provisional identity.` |  |
| `NSC-R27` | `A reference's match does not name suitable attributes or the target's identity components.` |  |
| `NSC-R28` | `A reference to another contract is not referenced containment, or no supplied target contract matches its pin.` |  |
| `NSC-R29` | `Two normalization operations in one sequence have the same id.` |  |
| `NSC-R30` | `An entity's supertypes name no other defined entity, or form a cycle.` | checked only in a 1.1 contract |
| `NSC-R31` | `An attribute restates an attribute that is not of an ancestor entity.` | checked only in a 1.1 contract |
| `NSC-X01` | `A locator has placeholder confidence.` |  |
| `NSC-X02` | `A reference targets an entity whose identity its profile cannot resolve it by.` |  |
| `NSC-X03` | `A locator uses sql-column, which no execution profile supports.` |  |
| `NSC-X04` | `Source lists no artifact for this collection.` | 1.0.0's wording; on SDD's corpus |
| `NSC-X05` | `A rows artifact states a header row count other than 1.` |  |
| `NSC-X06` | `A normalization operation receives a value it does not accept.` |  |
| `NSC-X07` | `An artifact's media type is neither JSON nor delimited text.` |  |
| `NSC-X08` | `A reference names another contract, and no target contract with that contractId was supplied.` | checked only in a 1.1 contract |
| `NSC-X09` | `A contract of version 1.1 under nsc-exec/1 uses a capability that only nsc-exec/2 has.` | checked only in a 1.1 contract |
| `NSC-A01` | `The contract records no provenance.contractSha256.` | 1.0.0's wording; on SDD's corpus |
| `NSC-A02` | `A mandatory attribute has a lenient absence action.` |  |
| `NSC-A03` | `A direct or composite identity component uses a lenient absence action.` | 1.0.0's wording; on SDD's corpus |
| `NSC-A04` | `An attribute's normalization can end in a value that does not fit its kind or cardinality.` |  |
| `NSC-A05` | `Entity has provisional identity.` | 1.0.0's wording; on SDD's corpus |
| `NSC-A06` | `The source artifact records no sha256.` | 1.0.0's wording; on SDD's corpus |
| `NSC-A07` | `Observation identity should declare a collisionPolicy.` | 1.0.0's wording; on SDD's corpus |
| `NSC-A08` | `Two attributes of different entities read the same place in the source.` |  |

### 5.5 A code with no text (Q12 A), and the build-time test

**The fallback.** A diagnostic whose `nscCode` has no text in SDD's table has as `message`:

```
This release of SDD has no text for {nscCode}.
```

`{nscCode}` is its own code, for example `This release of SDD has no text for NSC-R32.`. Its `nscCode`, `class` and `path` are still the validator's, and on the page it is a row like any other (RV-O4).

**The build-time test** is `tools/nsc-text-check.mjs`. It is written at the build and run among the build's checks, beside `node tools/vendor-check.mjs`; a nonzero exit fails the build. It finds the pinned build's codes from the vendored build itself:
1. It imports `CLASS_OF` from `vendor/nsc/src/types.mjs`, the build's own lookup of a code's class. It keeps each candidate code, `NSC-` followed by one of `S`, `R`, `X` and `A` and two digits (400 candidates), for which `CLASS_OF` gives a class. On `d1452d4` that is exactly the 46 codes of §5.4: I checked this by running the same enumeration against NSC's archive of that commit.
2. It fails if a code so found has no text in SDD's table.
3. It fails if the table holds a code not so found, so that the table stays the catalogue.
4. It fails if a string `NSC-` followed by a capital letter and two digits, in a file of `vendor/nsc/src/`, is not among the codes found. This catches a code the build emits without giving it a class. On `d1452d4` those strings are the same 46 codes.
5. It fails if the closed set of `schemas/inventory-v3.schema.json` is not the table's 46 texts and the fallback.

Under the pin, then, no diagnostic carries the fallback, and no CLI witness can show it: the test is its check.

### 5.6 Inventory v3, and its schema

**Inventory v3** (`schemas/inventory-v3.schema.json`, written at the build) is Inventory v2 with one narrowing. Each FL-NSC-FINDING's and E-SRC-NSC-INVALID's (`nscCode`, `message`) pair is one of the 46 pairs of §5.4, by one `const` per code, or, for an `nscCode` the table does not hold, `message` is the fallback for that code (§5.5), by the pattern `^This release of SDD has no text for NSC-[A-Z][0-9]{2}\.$`. The closed set is the 46 texts and the fallback (Q12 A). That the code the fallback names is the entry's own `nscCode` is R-S45's, which the schema cannot state. Nothing else changes: members, order, flags and the `source` block are the same. An Inventory has no version member. So an Inventory whose messages are the table's is a valid v3 Inventory, and every v3 Inventory is a valid v2 Inventory.

### 5.7 Reading Inventory v2 (Q8)

The registrar's condition for the release number of §7.1 is that this release reads Inventory v2 and writes v3.

**Every command that takes an Inventory** (C-S2, C-S3, C-S5 and C-S6) accepts one of version 2, with its NSC messages as written. **Every command that writes one** (C-S1, C-S7) writes version 3.

**What reading v2 costs:**
- **Schema:** no reader branch. v3 is v2 narrowed, so an input is checked against v2's shape as today. Only the writer's output is v3.
- **What C-S2 to C-S6 do with v2's messages:** nothing. No command copies a message out of an Inventory:
  - a Skeleton, PromptSet, CheckReport and SDD bind an Inventory only by its digest (`inventorySha256`, `source.inventorySha256`) and by its item hashes (R-S31);
  - prompts carry no findings.

  So a v2 Inventory gives artifacts with the same semantic content and the same item hashes as the v3 Inventory of the same contract. Its digest differs, so every digest and binding that depends on it is recomputed, transitively. The Skeleton's `inventorySha256` changes the Skeleton's bytes and digest, and with them the prompt, the proposals, the CheckReports and the SDD's provenance that embed it. *(Corrected on REV-2026-12-30-007: Draft 2 first said the artifacts were equal except for that digest.)*
- **Carry:** no effect. R-S17 compares item hashes, never an Inventory's digest, so it carries alike over both.
- **Errored Inventories:** C-S2 refuses an Inventory with errors whatever its version, so a v2 E-SRC-NSC-INVALID message reaches nothing.
- **Bytes:** an Inventory v3.1.0 wrote for an admitted contract in SDD's corpus is byte-identical to the v3 Inventory, because its codes are the six whose wording is kept.
- **Witnesses added:** one, W-CS2-Δ7. `nsc/inventory.jsonld` with NSC-A05's message replaced by `provisional identity` is a valid v2 Inventory but not a v3 one. It gives a Skeleton equal to `nsc/skeleton.jsonld` except `inventorySha256`.

**Reading v2 is cheap.** So the condition of the Q8 ruling is met, and ARCH-2026-12-31-012 records the release as v3.2.0 (§7.1).

### 5.8 The operator page (RV-O4)

In an E-SRC-NSC-INVALID or FL-NSC-FINDING row, `{message}` is SDD's text. It is rendered as the tool's own text and not quoted as the validator's. `{nscCode}`, `{class}` and `{path}` are still the validator's, each rendered as quoted text. W-PRO7-Δ5 shows teams' NSC-A05 row in SDD's text, and that `provisional identity` is shown nowhere.

### 5.9 The effect of Q1 B together with Q11

With SDD's own text, the re-pin to 1.2.0 changes Inventory bytes only where SDD's text differs from 1.0.0's message. Of the corpus codes, those are NSC-R01, whose 1.0.0 message named the id, and NSC-S00.
- **Re-issued:** two Inventories, `nsc/inventory-repeated-id.jsonld` and `nsc/inventory-duplicate-member.jsonld`. Neither is embedded in another witness.
- **Not re-issued:** the 27 contracts whose 1.2.0 messages differ reach no byte.

A future re-pin changes Inventory bytes only if a diagnostic's code, class or path changes, or if a new code needs a text.

## 6. Item 3: refusing another `contractVersion` (R-S25)

Format detection is unchanged in what it admits. Only the refusal's detail changes, and only for an object whose `kind` is `normalized-source-contract`:

| Input | Detail (the `message` of the E-USAGE stderr line) |
|---|---|
| `contractVersion` present and not `"1.0"` | `the input is a Normalized Source Contract of contractVersion {v}; this release reads only contractVersion "1.0"`, `{v}` the JSON of the value (`"1.1"`, `"2.0"`, `1`) |
| no `contractVersion` | `the input is a Normalized Source Contract with no contractVersion; this release reads only contractVersion "1.0"` |
| anything else refused by detection | today's detail (W-CS1-Δ21) |

C-S1 and C-S7 give it alike. The refusal is made by detection, before the validator, so a contract of another version is never assessed. On the page it is one RV-O4 row, `E-USAGE · — · — · — · — — {detail}` (W-PRO7-Δ3, mockup M3).

**E-USAGE is kept, not a new code**, as Draft 1 §6.2 argued and Draft 2 does not change:
- it is how R-S24 and R-S16 refuse a version SDD does not read;
- exit 2 and the stderr shape are unchanged;
- package D will narrow the case.

## 7. Item 4: versions, replay and migration (R-S46)

### 7.1 Versions

| Artifact | From | To | Why, or why not |
|---|---|---|---|
| Application | v3.1.0 | **v3.2.0** (Q8, ARCH-2026-12-31-012) | Every SDD v3.1.0 writes is read and carried, and every Inventory it writes is read (§5.7). The new formats are additions. This row is the one place this proposal names the version |
| Work format | `sdd-work/4` | **`sdd-work/5`** | A `/4` file's reports lack R-S44's warnings and its Inventories may hold the validator's messages, so the page must tell a `/4` review from a `/5` one (§7.2) |
| CheckReport | v4 | **v5** | Two warning codes with `basis`; every v4 report is valid v5 |
| Inventory | v2 | **v3**, and v2 still read | SDD's text per code (§5.6, §5.7) |
| Validator | `nsc-validator/1.0.0` | **`nsc-validator/1.2.0`** (`d1452d4`) | Q11 B |
| Term list | | new member `anonymous_sides` | `terms` and `terms_sha256` unchanged, so not a term-list change in R-S17's sense |
| SDD | `sddVersion` 4 | **4, unchanged** | Q2 D. No SDD member changes (Q5) |
| Skeleton | v3 | **v3, unchanged** | No temporal datatypes |
| RerunPlan, PromptSet, proposal | v2, v3, v3 | **unchanged** | None holds a warning or a message |
| Prompt template | v4 | **unchanged** | Catalogue lines are CURIE and label only |
| Contexts | `sdd-v2.jsonld`, `sdd-v3.jsonld` | **unchanged** | |
| Review details | `sdd-relay-material/3` | **unchanged** | It carries reports as they are. Its readers must accept v5 entries with `basis` (CC-9) |
| NSC `contractVersion` read | `"1.0"` | **`"1.0"`** | NG-S16 |

### 7.2 What this release does with each earlier artifact

| Input | What this release does |
|---|---|
| An SDD of `sddVersion` 4 written by v3.1.0, as previous (C-S3, C-S6, C-S7; the page) | Read and carried by R-S17: it cites this term list |
| An SDD of `sddVersion` 4 written by v3.0.0 | Read; by R2 nothing carries (another term list), as under v3.1.0 |
| An SDD of `sddVersion` 3 or earlier, or another value | As today (R-S24) |
| An Inventory written by v3.1.0 or earlier (C-S2, C-S3, C-S5, C-S6) | Read with its messages as written (§5.7) |
| A Skeleton, PromptSet or proposal written by v3.1.0 | Read as today |
| A CheckReport written by v3.1.0 or earlier (C-S5, C-S6) | Accepted, bound by its hashes (R-S18) |
| An NSC contract of another `contractVersion` | Refused, E-USAGE (§6) |
| A committed `sdd-work/4` review, of v3.0 or v3.1 (page) | **Not rebuilt.** The view is ARCH-2026-12-30-011's: what the SDD records and its own records, and, where the mismatch text would stand, the notice naming the release that made the review (`{release}`, `v3.0` or `v3.1`, from its `basis.version`, major and minor). No review details are shown, and there is no **Export review details** or **Remove review details**. **New SDD from this** is enabled. Opening writes nothing, and the work files stay committed and byte-identical (ARCH-2026-12-30-011, extended by ARCH-2026-12-31-012, which amends, for v3.0 and v3.1 reviews, CV-O4's rule that a committed review rebuilds by the rules it was written under) |
| — its notice, v3.0 (SDD cites `a9e01756…`) | Exactly ARCH-011's text: `This review was made with SDD v3.0, and this release does not rebuild it. The SDD is intact: this shows what it records. Its details open with SDD v3.0's page, or after a rebuild here: New SDD from this starts a new review, in which every mapping is decided again.` (W-PRJ-Δ22, unchanged; kept by Q14) |
| — its notice, v3.1 (SDD cites `be994b77…`) | Exactly `This review was made with SDD v3.1, and this release does not rebuild it. The SDD is intact: this shows what it records. Its details open with SDD v3.1's page. New SDD from this starts a new review, in which unchanged mappings carry and changed ones are decided again.` (Q14, ARCH-2026-12-31-012: the notice is release-specific; the registrar's text, ARCH-2026-12-31-013 §2). I checked each clause. This release does not rebuild the review. The SDD and its work file are untouched. v3.1's page rebuilds v3.1 reviews (v1.1's CV-O4). **New SDD from this** carries every mapping whose item is unchanged, because a v3.1 SDD cites the bundled term list and this release changes no item hash, key or `terms_sha256`, and reopens a mapping whose item has changed in the project's schema (R-S17). In W-PRJ-Δ23 the schema is unchanged, so every mapping carries |
| An `sdd-work/4` draft, of v3.0 or v3.1 (page) | Listed with its counts and can be discarded. **Not continued** (Q7 A): `This draft was started by an earlier release (sdd-work/4, SDD {release}) and cannot be continued here. To finish it, open the project with that release's own page; or discard it and start a new SDD from its schema.` (W-PRJ-Δ24, mockup M5). The text replaces D5 for such a draft, and **Discard draft** is its only control (CC-10 A, ARCH-2026-12-31-012) |
| `sdd-work/3` | Its pinned v2.0.0 replay, unchanged |
| `sdd-work/2`, `/1` | As today |

**No `vendor/sdd-v3.0.0/` or `vendor/sdd-v3.1.0/` is written.** Draft 1's pinned-engine replay, CC-1 and CC-2 are withdrawn.

### 7.3 What v3.1.0 does with this release's artifacts (forward)

| Input to v3.1.0 | Expected | Status |
|---|---|---|
| An `sdd-work/5` file (page) | Listed as not readable, failing on none, writing nothing, as v3.1.0 does for an unknown work format | **Not verified**: CC-4 |
| A CheckReport v5 with the new warnings (C-S6) | Accepted: C-S6 binds by hashes and does not re-check | CC-5 |
| An Inventory v3 (C-S2 to C-S6) | Accepted: a v3 Inventory is a valid v2 Inventory | CC-5 |
| A version-4 SDD written by this release | Read and carried: the same format and term list | by construction |

### 7.4 What the generator re-issues

**52 of the 264** current witness files change. They are found by the transitive closure of embedded sha256 digests over the current files (`superseded/` excluded):
- **From R-S44 (closure 50):** the six CheckReports of §3.4, and every file that embeds a re-issued file's digest. That is:
  - the SDDs made from those reports;
  - the CheckReports, prompts and rerun plans that embed those SDDs, as previous or known;
  - `nsc/sdd-jira-users.jsonld` and its four rerun plans.
- **From R-S45 (2):** `nsc/inventory-repeated-id.jsonld` and `nsc/inventory-duplicate-member.jsonld`.

The full list is in [`spec.md`](spec.md) §2. Their v1.1 bytes are kept under `fixtures/witnesses/superseded/v11/` with their hashes, as v1.0's are under `superseded/v10/` (Q17 A, ARCH-2026-12-31-012). No input fixture changes. The rulings of 2026-12-31 change no count: no current file holds a `none` basis or a C-S6 stderr line (Q15 B, Q16 A, Q18 B). W-CS6-Δ108 adds four new files (§9.1). Had SDD's texts differed from 1.0.0's for every corpus code, 21 Inventories would change and 99 files in all.

## 8. Compatibility checks

| | Check | Who | Status |
|---|---|---|---|
| CC-1, CC-2 | Draft 1's pinned v3.0.0 engine | | **withdrawn** (the replay ruling) |
| CC-3 | Validator 1.2.0 against 1.0.0 on SDD's contracts: same verdict, level, readiness, `computedSha256`, codes, classes and paths; only messages differ | Spec | **done** for the 28 under `fixtures/` (`spec.md` §2). The contracts under `demo/`, `validation/` and `bench/`, which the draft.4 review counted, were not re-run here |
| CC-4 | v3.1.0's page given a project with `sdd-work/5` files: lists them as not readable, fails on none, writes nothing | Builder | pending |
| CC-5 | v3.1.0's CLI given this release's CheckReport v5 and Inventory v3: the outcome of §7.3 | Builder | pending |
| CC-6 | Which build NSC-GEN vendors | | **closed**: 1.0.0 now, 1.2.0 next; R-S25 pins NSC's release |
| CC-7 | EG and the RML consumer accept a new `sddVersion` and temporal datatypes | | **moot** (Q2 D: SDD version 4 unchanged) |
| CC-8 | `anonymous_sides` equals an independent rdflib computation, and `terms_sha256` is unchanged | Spec, then generator | **done by the spec** (31 entries, `spec.md` §2); the aid script is pending |
| CC-9 | Each reader of `sdd-relay-material/3` accepts CheckReport v5 entries with `basis` | Builder | pending |
| CC-10 | On an `sdd-work/4` draft, of v3.0 or v3.1, the page shows only the `sdd-work/4` text, not D5, and **Discard draft** is the only control (the registrar's ruling, CC-10 A, ARCH-2026-12-31-012) | Builder | pending |
| CC-11 | E-O3 (≤ 4,194,304 bytes) after the re-pin. The current engine's validator grows from 248,382 to 301,939 bytes of source. If the bundle holds identical modules once, today it holds one copy shared with the pinned engines, and afterwards two. The page would then grow by up to about 302 KB, from 3,421,734 to at most about 3.72 MB. Not measured | Builder | pending |

## 9. Witnesses, fixtures and scenes (all pending)

Each file below is specified for the reference generator to issue from the spec, never from `src/core`. None exists yet.

### 9.1 Service witnesses

| Witness | Inputs | Expected |
|---|---|---|
| **W-CS1-Δ35** (a datetime `enum` value not in NSC's form) | new `fixtures/nsc/invalid/datetime-enum-jira.contract.json`: teams with `att:#/Updated` (kind `datetime`, `enum` `["2024-01-15T10:30:00.000+0000"]`), `provenance.contractSha256` recomputed by the pinned validator | exit 1, → `nsc/inventory-datetime-enum-jira.jsonld`; `errors` exactly one E-SRC-NSC-INVALID, NSC-R14, `validity`, `/entities/0/attributes/4/constraints/enum`, R14's text |
| **W-CS1-Δ36** (control: in form) | new `fixtures/nsc/datetime-enum.contract.json`: Δ35's contract with `["2024-01-15T10:30:00Z"]`, and `provenance.contractSha256` recomputed for those bytes (without it the validator refuses with NSC-R16) | exit 0, → `nsc/inventory-datetime-enum.jsonld`; admitted; FL-DATATYPE-PENDING on Updated |
| **W-CS1-Δ37** (a 1.1 member in a 1.0 contract) | new `fixtures/nsc/invalid/supertypes.contract.json`: teams with `"supertypes": ["ent:#"]`, `provenance.contractSha256` recomputed | exit 1, → `nsc/inventory-supertypes.jsonld`; NSC-R22 at `/entities/0/supertypes`, R22's text |
| **W-CS1-Δ38** (`contractVersion` `"1.1"`) | new `fixtures/nsc/invalid/contract-version-1.1.contract.json` | exit 2, §6's detail, nothing written |
| **W-CS1-Δ39** (no `contractVersion`) | new `fixtures/nsc/invalid/contract-version-absent.contract.json` | exit 2, the "with no contractVersion" detail |
| **W-CS1-Δ15**, **Δ22**, restated | as today | R01's and S00's texts; `nscCode`, `class`, `path` the validator's; Δ22 still fails an implementation that parses before validating |
| **W-CS2-Δ7** (a v2 Inventory whose message is not SDD's text) | new `nsc/inventory-v2-message.jsonld` | exit 0, → `nsc/skeleton-v2-message.jsonld`, equal to `nsc/skeleton.jsonld` except `inventorySha256`. Control W-CS2-Δ4 |
| **W-CS4-Δ15**, restated | | the six warnings of §3.4 |
| **W-CS4-Δ5, Δ32, Δ38**, restated | | Δ15's unchecked warnings where their fields have no error. Δ5's Manager (`bfo:BFO_0000056`, domain a class expression) has an error and gets none |
| **W-CS4-Δ16** | | unchanged (Q6 B), stated |
| **W-CS4-Δ44** (`sdd:NoRelation` where the relation would be unchecked) | new `full/proposal-location-norelation.txt` | → `full/check-report-location-norelation.jsonld`: Δ15's six without Location's two. Control W-CS4-Δ15 |
| **W-CS4-Δ45** (an unchecked side beside an Agent warning) | new `full/proposal-agent-aggregate.txt`: `proposal-agent` with Department's relation `cco:ont00001782` | → `full/check-report-agent-aggregate.jsonld`: on Department W-CHK-RANGE-AGENT (*Agent is a subclass of object aggregate* not stated), then UNCHECKED-RANGE `anonymous`. Control W-CS4-Δ32 |
| **W-CS6-Δ85**, restated | as today | exit 0, the SDD as before; stderr exactly two lines, W-CHK-UNCHECKED-DOMAIN then -RANGE (Q18 B) on `at:Organization/Cost Center`, `bfo:BFO_0000171`, `basis` `anonymous` |
| **W-CS6-Δ21**, restated | | stderr empty (both sides named): Δ85's control |
| **W-CS6-Δ68**, restated | | stderr only the refusal line, though *has participant*'s range is a class expression |
| **W-CS6-Δ108** (a carried relation is not reported; Q16 A) | `--previous minimal/sdd-org-process-located.jsonld`; new `minimal/prompt-name-located.txt` (C-S3, `--keys ["at:Organization/Name"]` and that previous SDD), new `minimal/proposal-name-located.txt`, new `minimal/check-report-name-located.jsonld`; decisions by "Dana": Name `accept`, no `relations` | exit 0, → new `minimal/sdd-name-located.jsonld`: Name re-accepted by Dana; the thing `ot:Organization`, which Name's `about` names again (R-S40), re-accepted with this act's acceptance (`by` "Dana", the act's fixed time), its other fields kept; the Cost Center thing, `ot:Organization`'s mapping and Cost Center's mapping, carried `bfo:BFO_0000171` included, byte-identical to the previous SDD's; **stderr empty**. Control W-CS6-Δ85 |
| **W-CS6-Δ16**, restated | | its report also warns on Location; still validated |
| **W-CS7-Δ17**, restated | | `nsc/check-report-jira-users.jsonld` gains UNCHECKED-RANGE on `att:#/issues/[]/fields/reporter` (`bfo:BFO_0000057`); the plan's keys as stated |
| **W-CS7-Δ29** (another contract version on rerun) | the 1.1 contract + `nsc/sdd.jsonld` | exit 2, W-CS1-Δ38's detail; no Inventory, no RerunPlan |

**Property V-S11 (unchecked sides).**
- *Scope:* C-S4's reference and containment `relation` fields.
- *Generator:* each of the 177 permitted object properties and `sdd:NoRelation` (178 values), in turn as the relation of each slot:
  - the 7 reference and containment slots of `full/proposal-valid.txt` give 1,246 cases;
  - the 2 of `full/proposal-batch2.txt` give 356 cases;
  - in all 1,602 cases, exhaustively.
- *Property:* a field with no error, no W-CHK-RANGE-UNRESOLVED and a value other than `sdd:NoRelation` has exactly one W-CHK-UNCHECKED-DOMAIN iff the term list names no domain for its value, and exactly one -RANGE likewise.
  - Each has `basis` `anonymous`, and `anonymous_sides` lists that side. V-S11 has no `none` branch (Q15 B).
  - No other field has either (none of batch 2's, which are unresolved).
  - The order is R-S20's.

### 9.2 Operator scenes (H-O1 and H-O3, written by the judge)

| Scene | Expected |
|---|---|
| **W-PRO8-Δ4**, restated | Group (c) heading `No named domain or range, nothing checked (5)`; choosing `bfo:BFO_0000171` shows the class-expression note, not `… names no domain or range …` |
| **W-PRO8-Δ40** (one-sided options and notes) | Group (a) `(12)` holds exactly the four suffixed options of §3.5, and no other option has a suffix. Choosing `cco:ont00001809` shows the `anonymous` domain note; choosing `cco:ont00001782` shows the `anonymous` range note; choosing `bfo:BFO_0000178` shows no note |
| **W-PRO4-Δ4** (unchecked rows) | `full/proposal-valid.txt` → validated; exactly W-CS4-Δ15's six rows, each on its item, in order |
| **W-PRO4-Δ5** (Agent row, then unchecked row) | `full/proposal-agent-aggregate.txt` → on Department, W-CHK-RANGE-AGENT's row, then W-CHK-UNCHECKED-RANGE's |
| **W-PRO7-Δ3** (a 1.1 contract) | One row, `E-USAGE · — · — · — · — — the input is a Normalized Source Contract of contractVersion "1.1"; this release reads only contractVersion "1.0"` |
| **W-PRO7-Δ4** (a Jira-form enum) | One row, `E-SRC-NSC-INVALID · — · NSC-R14 · /entities/0/attributes/4/constraints/enum · R-S25 — validity: A value constraint does not apply to the attribute's kind, its bounds are out of order, or an enum value is not admissible for the kind.` |
| **W-PRO7-Δ5** (SDD's text) | teams: `FL-NSC-FINDING · ent:# · NSC-A05 · /entities/0/identity · R-S30 — advisory: Entity has provisional identity.`; `provisional identity` shown nowhere |
| **W-PRJ-N**, noted | the record names this release; a v3.1.0 draft is not continued |
| **W-PRJ-Δ22** | unchanged: the v3.0 notice |
| **W-PRJ-Δ23** (a v3.1.0 review, not rebuilt) | The frozen `src/test/fixtures/v310-build-project.json` (written by v3.1.0's code before any v1.2 change; `minimal-organization.json`; one committed SDD from `minimal/proposal-pasted.txt`; its work file with `basis.version` `3.1.0`, `basis.termsSha256` `be994b77…`; one draft). The view shows what the SDD records, its own records and exactly the v3.1 notice of §7.2; no mismatch text, no review details, no Export or Remove; opening writes nothing; requests `[]`. **New SDD from this** → `Every mapping is carried. To change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.`, every item `Accepted by Aaron Damiano`. Control W-PRJ-N |
| **W-PRJ-Δ24** (a v3.1.0 draft, not continued) | In Δ23's project, its draft (W-PRJ-Δ1's steps up to its close) is listed with `○ 1`; opening it shows the `sdd-work/4` text with `SDD v3.1` and **Discard draft**, and no control that continues it; D5's state and text are not shown, and **Discard draft** is its only control (CC-10 A); its work file is byte-identical. Control W-PRJ-Δ1 |

**UI contract additions** (pending, for the contract's owner; this draft does not edit `harness/UI-CONTRACT.md`):
- the third `<optgroup>` label and the suffixed option texts;
- the chooser's notes;
- the `sdd-work/4` draft text;
- the v3.1 notice.

### 9.3 Aid

`review/proposals/prop-010/aids/anonymous-sides.py` (pending; the generator writes it) does two things:
- it recomputes `anonymous_sides` from the property registers;
- given the pinned CCO 2.2 merged file, verified by its SHA-256 in the term list's `sources`, it recomputes the member with rdflib from the Turtle.

It then compares both with the term list's member (CC-8). The Turtle is no longer in the repository, so the second check runs only where the file is supplied.

## 10. Mockups, for the product owner's review before building

Each mockup describes one state of the page. The texts are §3.5's, §6's and §7.2's, exactly.

- **M1, the Relation chooser.** Cost Center, Organization to Organization, with the chooser open. First comes `No relation`, then three groups:
  - `Admitted by domain and range (12)`, with, among its options, `cco:ont00001809 (inheres in aggregate) · domain not checked` and `cco:ont00001782 (has all members located in) · range not checked`;
  - `Admitted only with an Agent warning (4)`;
  - `No named domain or range, nothing checked (5)`.

  The suffix is in the option's own text, after a middle dot, with no colour or icon, so screen readers read it as part of the option. Once a property is chosen, its note shows below the chooser in the item's ordinary note style, where today's group (c) note is.
- **M2, the review of a reference item.**
  - `at:Hardware/Location`, in a validated reply, lists two warning rows in RV-O4's format, under the status `validated` (RV-O1), with no new control: the W-CHK-UNCHECKED-DOMAIN row, then the W-CHK-UNCHECKED-RANGE row.
  - `at:Person/Department`, in the Agent case of W-PRO4-Δ5, lists the W-CHK-RANGE-AGENT row, then the W-CHK-UNCHECKED-RANGE row.
- **M3, a 1.1 contract opened.** No inventory summary, no items and no **Build prompt**. One problem row: `E-USAGE · — · — · — · — — the input is a Normalized Source Contract of contractVersion "1.1"; this release reads only contractVersion "1.0"`.
- **M5, an `sdd-work/4` draft.** Its entry in the project list shows its counts. Opening it shows the `sdd-work/4` text naming `SDD v3.0` or `SDD v3.1`, and **Discard draft**, with no other control. D5's tool-changed state is not shown (CC-10 A).
- **M6, contract findings in SDD's text.** Under `Contract findings (n)`, a finding's message is SDD's text, for example `Entity has provisional identity.`. It is shown as the tool's own text, not quoted as the validator's. The code, class and path are quoted as today. The layout is unchanged.
- **M7, a v3.1 review opened.** The saved-SDD view of W-PRJ-Δ23: the notice where the mismatch text would stand, exactly §7.2's v3.1 text. Below it, what the SDD records. The SDD's **⋯** has no **Export review details** and no **Remove review details**, and **New SDD from this** is enabled.

(Draft 1's M4, the temporal contract, is withdrawn.)

## 11. Acceptance conditions

| | Condition | Evidence |
|---|---|---|
| **AC1** | Every unchecked side of a relation in a validated reply, other than one beside W-CHK-RANGE-UNRESOLVED, is named in its report and shown on its item | W-CS4-Δ15, Δ16, Δ44, Δ45; V-S11; W-PRO4-Δ4, Δ5 |
| **AC2** | The chooser never offers a property with an unchecked side without saying so | W-PRO8-Δ4, Δ40 |
| **AC3** | C-S6 writes each unchecked side of an attribute relation given in its act on stderr, with exit 0, and writes no such line for a carried relation, a refused act or a relation with both sides named | W-CS6-Δ85; W-CS6-Δ108 (carried, not reported); W-CS6-Δ21, Δ68 |
| **AC4** | The validator is 1.2.0, and item hashes and `computedSha256` are unchanged on every contract | `vendor-check`; CC-3; only §7.4's 52 files change |
| **AC5** | Replay as ruled (ARCH-2026-12-30-011, extended by ARCH-2026-12-31-012). **Frozen before any v1.2 change**, from the v3.1.0 code: a project with a committed `sdd-work/4` review and an unfinished `sdd-work/4` draft (`src/test/fixtures/v310-build-project.json`). This release rebuilds neither: the review shows the v3.1 notice and what its SDD records, and the draft is listed, can be discarded and is not continued. Opening writes nothing, and both work files stay byte-identical. v3.0's frozen project still shows the v3.0 notice. `sdd-work/3` is still replayed by the pinned v2.0.0 engine | W-PRJ-Δ22, Δ23, Δ24; the existing `sdd-work/3` scenes |
| **AC6** | Every NSC diagnostic carries SDD's text for its code, or the fallback for a code the table does not hold, with the validator's code, class and path. The build fails if the table does not cover the pinned build's catalogue. Every Inventory written is v3, and every v2 Inventory is read | W-CS1-Δ15, Δ22, Δ35, Δ37; W-CS2-Δ7; W-PRO7-Δ4, Δ5; `tools/nsc-text-check.mjs` |
| **AC7** | Another `contractVersion` is refused, with its version named, before validation | W-CS1-Δ38, Δ39; W-CS7-Δ29; W-PRO7-Δ3 |

## 12. Rulings, and what is still open

No question is open. The registrar's rulings of 2026-12-30 (Q1 to Q11, and the replay of earlier work) are applied throughout. Those of 2026-12-31 are recorded in ARCH-2026-12-31-012:

| # | Question | Ruling | Where it lands |
|---|---|---|---|
| **Q12** | A diagnostic whose code has no SDD text | **A.** A generic text naming the code, `This release of SDD has no text for {nscCode}.`. A build-time test fails the build if the table does not cover every code of the pinned validator. The closed set is the 46 texts and that fallback | §5.5, §5.6; R-S45 |
| **Q13** | Does this release read Inventory v2? | Ruled with Q8 (2026-12-30): it does | §5.7; R-S45 |
| **Q14** | The notice for a v3.1 review | **Release-specific.** v3.0 reviews keep ARCH-2026-12-30-011's text; v3.1 reviews have their own text, the registrar's (ARCH-2026-12-31-013 §2) | §7.2; CV-O4, RV-O1; W-PRJ-Δ22, W-PRJ-Δ23 |
| **Q15** | Basis `none` | **B.** Dropped until a pin needs it; `basis` is `anonymous` only. The guard, the term list's build failing on a side that states neither a named class nor a class expression, is approved (ARCH-2026-12-31-013 §1) | §3.1, §3.2, §3.5, §9.1; R-S21, R-S44, CV-O2, RV-O1, V-S11 |
| **Q16** | Which attribute relations C-S6's stderr reports | **A.** Only those given in that act | §3.3, §11; R-S23, R-S44; W-CS6-Δ108 |
| **Q17** | The folder for the v1.1 bytes | **A.** `fixtures/witnesses/superseded/v11/` | §7.4; SDD §11 |
| **Q18** | The codes on C-S6's stderr | **B.** W-CHK-UNCHECKED-DOMAIN and W-CHK-UNCHECKED-RANGE, reused | §3.3; R-S21, R-S23, R-S44; W-CS6-Δ85 |
| **Q19** | The six codes' wording | **A.** The 46 texts approved as drafted | §5.4; R-S45 |
| **CC-10** | D5 and the `sdd-work/4` text on such a draft | **A.** The `/4` text replaces D5 | §7.2, §8; CV-O4, W-PRJ-N, W-PRJ-Δ24 |

ARCH-2026-12-31-012 also records the extension of ARCH-2026-12-30-011's no-rebuild rule to v3.1 reviews and `sdd-work/4` drafts (§7.2).

**The reviewer's two corrections** (REV-2026-12-30-007), applied:
- (a) **W-CS1-Δ36** recomputes `provenance.contractSha256` after changing the enum, as its recipe now says (§9.1). Without it, the validator refuses with NSC-R16.
- (b) **R-S45, §5.7 and the record** now state equality of semantic content and item hashes, with dependent digests and bindings recomputed transitively. They no longer claim byte equality except for the Inventory digest. W-CS2-Δ7's narrower claim about the Skeleton stays.

**Added by ARCH-2026-12-31-013:** the Q15 guard, the term list's build failing on a side that states neither a named class nor a class expression, is approved (§1); and the v3.1 notice's text is the registrar's (§2). Nothing awaits confirmation.

**Where the rulings meet v1.1's text** (each is resolved in the v1.2 text):
1. **The notice** (Q14): ARCH-011's text was written for v3.0 reviews, whose SDDs cite another term list. It is kept for them, and v3.1 reviews have their own text.
2. **The decision of 2026-12-05.** "Diagnostics kept whole" is amended for the message (Q1 B). R-S25 and R-S30 no longer copy it, and RV-O4 no longer quotes it as the validator's.
3. **R-S23.** v1.1 has stderr empty on success. Q5 C adds lines to a successful C-S6 (§3.3).
4. **R-S25's pin sentence.** v1.1 pins "the build NSC-GEN vendors"; v1.2 pins NSC's release (§5.1).
5. **v1.1's group (c) note.** `names no domain or range` for `bfo:BFO_0000171` (W-PRO8-Δ4) is inaccurate on CCO 2.2; it is restated (§3.5).
6. **CV-O4.** "Sessions saved by this release are `sdd-work/4`" becomes `sdd-work/5`. v1.1 rebuilds v3.1 reviews; v1.2 does not.
7. **Draft 1's basis-`none` witnesses** (W-CS4-Δ44 with *has recipient*, Owner's `cco:ont00001925`) cannot occur on CCO 2.2 and are replaced (§3.4), and basis `none` is dropped (Q15 B).
8. **D5.** v1.1's W-PRJ-N says a draft saved under v3.0.0 shows D5. Under v1.2 an `sdd-work/4` draft, of v3.0 or v3.1, shows its own text instead (CC-10 A).

## 13. Plan

| Step | Who | What |
|---|---|---|
| 1 | Reviewer (Codex) | Review the revised Draft 2 under `review/PROTOCOL.md` (after REV-2026-12-30-007) |
| 2 | Registrar | Review Draft 2 and the mockups |
| 3 | Builder | **Before any change**, freeze `src/test/fixtures/v310-build-project.json` from the v3.1.0 code: a committed review and an unfinished draft (AC5). No engine is pinned |
| 4 | SDD (spec) | The final text on the rulings |
| 5 | Generator | `anonymous_sides` and its aid; the new fixtures and witnesses (§9.1); the re-issue of §7.4, with the v1.1 bytes under `superseded/v11/` |
| 6 | Builder | `anonymous_sides` in `tools/build-term-list.mjs` (`terms_sha256` unchanged). R-S44 in the checker, with CheckReport v5. C-S6's stderr lines. R-S45's table and fallback, with Inventory v3 written and v2 read, and the build-time test `tools/nsc-text-check.mjs`. The re-pin to `d1452d4`, with `PROVENANCE.md`. The detection detail. On the page: the chooser's heading, suffixes and notes; RV-O4's message; `sdd-work/5`; the `/4` notice and draft text. Tests; E-O3 measured (CC-11); CC-4, CC-5, CC-9, CC-10 |
| 7 | Judge | The witnesses, V-S11, the scenes, the UI contract additions |
| 8 | SDD | Known Limitations; release notes. They must say `accept may write warnings to stderr; check the exit code, not stderr, for failure.`; that an `sdd-work/4` draft is not continued, so finish it before upgrading; and that v3.0 and v3.1 reviews are shown, not rebuilt |
| 9 | Registrar | Merge and release decision |

## 14. Estimate

**About 6.5 to 7.75 agent-days of effort, and about 4 to 6 working days elapsed** from the registrar's approval to a release candidate. The generator and judge work alongside the builder. This is within the 3 to 6 days the orchestrator gave the registrar, but not at its low end.

| Role | Work | Days |
|---|---|---|
| Builder | Freeze the v3.1.0 project (0.25); `anonymous_sides` (0.25); R-S44 and CheckReport v5 (0.5); C-S6's stderr (0.25); R-S45, its fallback, Inventory v3 and reading v2 (0.5); the build-time test (0.25); the re-pin and the detection detail (0.5); the page (1 to 1.5); tests, site build, browser harnesses, SHACL, CC-4, CC-5, CC-9, CC-10 and CC-11 (0.5 to 0.75) | 4 to 4.75 |
| Generator | Five contracts, a v2 Inventory, three proposals, nine new outputs (W-CS6-Δ108's four files included), the aid, and the re-issue of 52 files | about 1 |
| Judge | 10 new and 12 restated service witnesses, stderr included; V-S11 (1,602 cases); 8 new scenes, two of them H-O3 project scenes, and 3 restated or noted | about 1 |
| Review | Codex on Draft 2 and on the build; the spec's final text | 0.5 to 1 |

**Against Draft 1's scope:**
- **Removed:**
  - the pinned v3.0.0 engine, CC-1 and CC-2 (about 1 day);
  - temporal datatypes, with Skeleton v4, SDD v5, R9, two refusals and their witnesses (about 1.5 days);
  - the 142-file re-issue, now 52 files.
- **Added:**
  - SDD's text table and Inventory v3 (about 0.5 day);
  - C-S6's stderr channel (0.25);
  - the fallback's build-time test (0.25), on the ruling of 2026-12-31;
  - the v3.1 notice and draft scenes (0.25).

**Risks:**
- E-O3 (CC-11) is unmeasured.
- If the builder finds that a reader of `sdd-relay-material/3` rejects `basis` (CC-9), that reader needs a change.

## Appendix: Draft 1 to Draft 2

| Draft 1 | Draft 2 | Why |
|---|---|---|
| Baseline v3.0.0, CCO 2.0 (265 properties, 24 `anonymous_sides`) | v3.1.0, CCO 2.2 (177, 31) | Rebased |
| Item 2, temporal datatypes; Skeleton v4; SDD v5; R9; R-S45 (temporal claims) | out | Q2 D |
| R-S45 | SDD's text per NSC code | Q1 B |
| R-S46 | formats and earlier artifacts, with the replay rule | the replay ruling |
| W-CS1-Δ35, Δ36 (temporal), Δ37 (Jira enum) | Δ35 (Jira enum), Δ36 (its control), Δ37 (supertypes, new) | Q2 D, Q11 B |
| W-CS2-Δ7 (temporal slots), W-CS2-Δ8 | W-CS2-Δ7 (a v2 Inventory); Δ8 dropped | Q8 |
| W-CS3-Δ20, W-CS6-Δ108, Δ109, W-CS7-Δ29 (R9) | dropped | Q2 D |
| W-CS7-Δ28 (the 1.1 rerun) | **W-CS7-Δ29** | v1.1 has W-CS7-Δ28 |
| W-CS4-Δ44 (*has recipient*, `none`), Δ45 (NoRelation on Owner) | W-CS4-Δ44 (NoRelation on Location), Δ45 (Agent and `anonymous`) | CCO 2.2 has no `none` side |
| W-PRO7-Δ3 (temporal), Δ4 (1.1), Δ5 (Jira enum) | W-PRO7-Δ3 (1.1), Δ4 (Jira enum), Δ5 (SDD's text) | Q2 D, Q1 B |
| W-PRO4-Δ4, W-PRO5-Δ2 | W-PRO4-Δ4, W-PRO4-Δ5 | rebased |
| W-PRO2-Δ3, Δ4 restated | not restated | SDD version 4 unchanged |
| W-PRJ-Δ22, Δ23, Δ24 (v3.0.0 engine, draft, rerun from version 4) | W-PRJ-Δ22 (v1.1's, unchanged), **W-PRJ-Δ23** (v3.1 review), **W-PRJ-Δ24** (v3.1 draft) | v1.1 has W-PRJ-Δ22 |
| OS-15, OS-16 | none new | OS-15 is v1.1's CCO move; OS-16's subject (temporal claims) is out |
| `superseded/v1.0/` | `superseded/v11/` | v1.1 has `superseded/v10/` |
| Validator 1.1.1 at `4651336` | 1.2.0 at `d1452d4` | Q11 B |
| Q1 to Q10 | ruled 2026-12-30; Q12 to Q19 and CC-10 ruled 2026-12-31 | ARCH-2026-12-31-012 |
