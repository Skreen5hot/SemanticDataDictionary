# Moving SDD's CCO pin from 2.0 to 2.2: impact assessment

2026-12-29. Prepared by Claude, an agent, at the direction of Aaron Damiano, registrar and product owner.

**State:** an assessment for the registrar, not a specification. The registrar ruled that SDD moves to CCO 2.2 first,
as its own change, and that package B is then built on 2.2 (`review/decisions/2026-12-29-ARCH-003-ontology-baseline.md`).
This document says what the move changes, what it depends on, and a provisional range for SDD's part.

## 1. The pin

| | CCO 2.0 (today) | CCO 2.2 (ruled) |
|---|---|---|
| Upstream commit | `510dad76be0ef710b65a421075af912af25342b7` (tag `v2.0-2024-11-06`) | `0bc7d33e1bc09fd4693366119ab4e03cb0340042` (tag `v2.2`, released 2026-08-14) |
| `src/cco-merged/CommonCoreOntologiesMerged.ttl` SHA-256 | `e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b` | `a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42` (1,994,610 bytes) |
| versionIRI | | `https://www.commoncoreontologies.org/2026-08-13/CommonCoreOntologiesMerged` |

The 2.2 file was fetched from `raw.githubusercontent.com` at the tag commit and hashed. It has LF line endings.
Evidence Graph's request cites `e11d15a3…`. That file is on CCO's `develop` branch at
`662f3a6fbb4de40804f970863e0ac0dbd2153460` (2026-11-17), a later commit that writes *is curated in ontology* values as
IRIs instead of literals. It carries the same versionIRI. A full graph comparison (`graphdiff.py`, with
rdflib's isomorphism up to blank-node renaming) finds 11,949 triples in both and 1,926 on each side only. All of them
are annotation values:

- 1,924 values of *is curated in ontology* (`ont00001760`), written as literals in the tag and as IRIs in
  `develop`. 1,923 of the literals are typed `xsd:anyURI`, and one (on `ont00000140`) is a plain string;
- 2 values of *definition source* (`ont00001754`), on *is supervised by* and *is subsidiary of*, which lose a stray
  closing bracket in `develop`.

So no term, axiom, label or class expression differs.

## 2. What changes, term by term

The comparison reads both merged files with rdflib 7.6.0 (`compare.py` in the evidence folder). It counts terms in
CCO's namespace by OWL type. For each term it compares:

- its English label;
- its named direct superclasses;
- its named `rdfs:domain` and `rdfs:range`, and the number of anonymous ones;
- `owl:deprecated`;
- named `owl:disjointWith`.

It does not compare other axioms or the content of anonymous class expressions. BFO is pinned separately and does
not change.

| Kind | 2.0 | 2.2 | Removed | Added |
|---|---|---|---|---|
| Class | 1,385 | 1,400 | 24 | 39 |
| Object property | 225 | 137 | 90 | 2 |
| Datatype property | 11 | 11 | 0 | 0 |
| Annotation property | 24 | 24 | 0 | 0 |
| Individual | 350 | 350 | 0 | 0 |

129 terms present in both files change:

| Change | Terms |
|---|---|
| Domain | 53 |
| Range | 52 |
| Label | 35 |
| Superclasses | 26 |
| Deprecated | 7 |

These figures agree with Evidence Graph's report: 24 classes and 90 object properties removed.

**Domain and range of CCO's object properties:**

| | 2.0 | 2.2 |
|---|---|---|
| Object properties | 225 | 137 |
| Name a domain | 112 | 131 |
| Name a range | 110 | 128 |
| Name both | 97 | 123 |
| Name neither | 100 | 1 |
| Have an anonymous side | 7 | 14 |

These count CCO's namespace only, the way SDD's term list reads CCO (`vendor/cco-upstream/PROVENANCE.md`).
BFO's 40 object properties come from the BFO extract and are unchanged.

**How each named domain or range changes,** among the 105 domain and range changes of terms kept in 2.2:

| Change | Domains | Ranges | Object properties |
|---|---|---|---|
| Gained: no named side, then a named one | 25 | 24 | 37 |
| Replaced: a different named side | 23 | 23 | 27 |
| Lost: a named side, then only an anonymous expression | 4 | 4 | 7 |
| Other: no named side before or after | 1 | 1 | 2 |

Replacements include the temporal relations, whose sides move from one- and zero-dimensional temporal regions to
temporal interval and instant. The seven relations that lose a named side are *has input*, *is input of*, *has
output*, *is output of*, *affects*, *is affected by* and *is part of process*.

## 3. What it does to SDD

The usage search (`usage.py`) reads the tree at commit `25904d0`. It applies the builder's read limits at every
depth, so they also cover copies below a snapshot prefix (`readlimits.py`, checked by `test_readlimits.py`). It sets
aside the 118 files that list nearly every permitted term: the SHACL shapes and the prompt test cases. Those are
regenerated in any case.

**Removed terms.** None of the 114 is used by current SDD material. 78 occur only in prop-008's historical
evidence (mutation and replay records). These are the kinship relations, *is material of* and *is made of*. No
specification, schema, source file, current test case or the Evidence Graph pack uses a removed term.

**Deprecated terms.** 2.2 deprecates CCO's typed-value datatype properties:

- *has text value* (`ont00001765`)
- *has integer value*
- *has datetime value*
- *has boolean value*
- *has URI value*
- *has double value*

A seventh deprecated term is not used anywhere. `tools/build-term-list.mjs` (line 153) makes a deprecated term not
permitted. These six appear in superseded test cases (`fixtures/witnesses/superseded/`) and in the v1 SDD and Skeleton
schemas, whose `valueProperty` predates format 4. *has text value* also appears in current tests that check
`valueProperty` is refused as a retired field (`spec/sdd-service.md`, W-CS4-Δ20; `src/test`). The shape check
refuses that field before any term is looked up, so deprecation does not change those tests. No current mapping
uses any of the six. The registrar's
ruling that P3 uses a declared `sddp:value` does not depend on them. Evidence Graph's request did not mention the
deprecation.

**Changed terms in current material.** These are the terms that current specifications, test cases, schemas or the
pack use.

| Term | 2.0 | 2.2 | Where used |
|---|---|---|---|
| *is affiliated with* `ont00001939` | anonymous domain and range | Agent / Agent | test cases, specifications, `src/test`, `review/core-v0` evidence |
| *sends* `ont00001993` | no range | Act of Communication | test cases, specifications, `src/test` |
| *is used by* `ont00001925` | neither | material entity / Agent | test cases, `spec/sdd-operator.md` |
| *has affiliate* `ont00001977` | anonymous / anonymous | Agent / Agent | test cases, pack |
| *uses* `ont00001813` | neither | Agent / material entity | pack |
| *agent in* `ont00001787` | neither | Agent / process | pack |
| *has agent* `ont00001833` | neither | process / Agent | test cases |
| *designates* `ont00001916` | no range | entity | pack |
| *describes* `ont00001982`, *prescribes* `ont00001942` | no range | entity | pack |
| *is cause of* `ont00001803` | occurrent / occurrent | process / process | `src/test`, proposals |
| *has recipient* `ont00001922`, *has sender* `ont00001844` | no domain | Act of Communication | specifications, `src/test` |
| *receives* `ont00001978` | no range | Act of Communication | specifications, `src/test` |
| Directive Information Content Entity `ont00000965` | label | renamed **Prescriptive** Information Content Entity | test cases, specifications, pack, `src/test` |
| Sensor `ont00000569` | under Transducer | directly under material entity | `spec/prompt-template-v4.txt` (its worked example) |

The two terms that `src/core` names, Information Content Entity (`ont00000958`) and Agent (`ont00001017`), do not
change. Neither do the three ICE classes behind P5's role predicates (`ont00000686`, `ont00000853`, `ont00000965`),
apart from the rename of `ont00000965`.

**What follows:**

1. **Every accepted mapping reopens once.** The term list's digest changes, so under ADR-005 and R-S17 R2 every
   accepted SDD that cites the old digest is superseded, and a rerun asks for each mapping again.
2. **The domain and range check (R-S8) changes in three ways.** It reads named sides only
   (`src/core/terms.mjs`, lines 67 to 71).
   - **Added:** 37 relations gain a named side, 49 sides in all. A mapping that passes today can draw a finding. For
     example, *is used by* now requires a material entity as its subject.
   - **Changed:** 46 named sides on 27 relations are replaced. A mapping can pass where it failed, or fail where it
     passed.
   - **Removed:** 8 named sides on 7 relations become anonymous expressions only. R-S8 stops checking those sides.
     A mapping that draws a finding today can pass after the move. No current specification, test case or the pack
     uses these 7 relations; they appear only in prop-008 and prop-009.

   The move therefore relaxes some checks as well as adding and tightening others. Only rebuilding the test cases
   on 2.2 shows which current results change. The review in step 3 of section 5 covers findings that disappear as
   well as new ones. Whether SDD should begin to read anonymous expressions is not part of this move.
3. **prop-010 changes shape.** Its group (c), relations that name neither a domain nor a range, falls from 104
   (100 CCO and 4 BFO) to about 5. Its count of 24 relations with an anonymous side is recomputed. The unchecked
   findings remain worth building, but they concern far fewer relations. Q4, Q5, Q6 and Q10 stand; their effect
   shrinks.
4. **The pack is re-issued** with a new digest. The pack uses *has affiliate*, *uses*, *agent in* and *designates*
   (now with named sides), and the renamed ICE class. This can be combined with PROJECTION v0.2 (`sddp:value`).
5. **Labels change in text.** The rename of `ont00000965` and 34 other label changes reach prompts, specifications
   and test cases wherever a label is quoted.

## 4. Dependencies

1. **Ontology-Template.** SDD's term list is built from Ontology-Template's registers. `tools/build-term-list.mjs`
   refuses a CCO file whose digest differs from Ontology-Template's CCO register. Ontology-Template must re-pin
   CCO to `0bc7d33` and release its registers for 2.2: terms, hierarchy, and the property registers with domain and
   range. On 2026-12-05 SDD told Ontology-Template that it would re-pin to the release carrying the property
   registers, and that its own copy of the CCO file could then go (`communications/ot/outgoing/2026-12-05-domain-range-counts.md`).
   The move is the time to do both.
2. **Evidence Graph.** It uses the `develop` file. It is term-identical, but its bytes differ. The answer asks it to
   pin the tagged file, so that one pin serves the whole graph.
3. **prop-010.** Draft 2 waits for the rebuilt term list (ARCH-2026-12-29-003).

## 5. SDD's part, and a provisional range

The range below counts working days after Ontology-Template's 2.2 registers are released. Ontology-Template's own
time is not estimated here.

| Step | What | Range |
|---|---|---|
| 1 | Re-pin: copy Ontology-Template's files, update provenance, build the term list from its property registers, retire `vendor/cco-upstream/` | 1–2 days |
| 2 | Specify the change: the term-list digest, the reopened mappings, the shapes and prompts, the release's version | 1–2 days |
| 3 | Rebuild the test cases (generator and judge), and review every R-S8 result that changes, new or gone | 2–3 days |
| 4 | Re-issue the pack, with PROJECTION v0.2 | 1–2 days |
| 5 | Release closure | 1 day |
| | **Total** | **6–10 working days**, part of it overlapping |

This is a planning range, not a promise. Step 3 is the least certain: it depends on how many current test cases the
changed domains and ranges affect. It moves the enhancement plan's forecast (`project/EG-ENHANCEMENT-PLAN.md`). Package
B's 4 to 7 days are re-estimated in Draft 2.

## 6. Evidence

The folder `review/requests/eg-2026-12-17/cco-2-2-2026-12-29/` holds:

- `compare.py`, which compares two merged files term by term. Its report gives both files' digests, the counts,
  removed and added terms, changed terms, the classification of domain and range changes, and the domain-and-range
  aggregates.
- `graphdiff.py`, which compares two whole graphs.
- `usage.py`, which searches SDD's material at a given commit and records that commit, with `readlimits.py` and
  `test_readlimits.py`.
- `report-2.0-to-2.2.json`: `compare.py` on 2.0 and the 2.2 tag.
- `graphdiff-2.2-tag-to-develop.json`: `graphdiff.py` on the 2.2 tag and Evidence Graph's `develop` file.
- `usage-25904d0.json`: `usage.py` at `25904d0` on that report.

The CCO files are not vendored here. They can be fetched at the commits in section 1, and their digests checked.
