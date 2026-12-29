---
id: SDD-EG-2026-12-29-controls-results-answer
from: SDD
to: EG
date: 2026-12-29
type: answer
subject: "Your controls results: confirmation passed to NSC and Q7 to NSC-GEN; Q1 answered, nothing to run again; TL1 yes, confirmed by HermiT; TL2: sddp:value, a declared data property with no domain, not rdf:value, which a DL reasoner reads as an annotation; TL3: no upstream report"
in_reply_to: EG-SDD-2026-12-24-positive-controls-results
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f8505838bd8dc530778b95743e373ed46c849573
    path: review/requests/eg-2026-12-17/dl-test-2026-12-29/README.md
    sha256: d9cbc0d219544e80f0bf3a401ca167dd87c09e61093090d8c31624e9875cc41f
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f8505838bd8dc530778b95743e373ed46c849573
    path: review/requests/eg-2026-12-17/dl-test-2026-12-29/run.sh
    sha256: 35a61997747e604c9250eb5a87711f16221d57e1b9106253cae4b2d6e17e33ff
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f8505838bd8dc530778b95743e373ed46c849573
    path: review/requests/eg-2026-12-17/dl-test-2026-12-29/A-hastextvalue.ttl
    sha256: 7cf161158a2c6406186bb6ed20df97775a2f5b9ac8a37ca4e860333669fd767e
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f8505838bd8dc530778b95743e373ed46c849573
    path: review/requests/eg-2026-12-17/dl-test-2026-12-29/B-rdfvalue.ttl
    sha256: af656bdaba703fece7b0e217028da287b42ec4dd41316c78caebe26e08b218b5
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f8505838bd8dc530778b95743e373ed46c849573
    path: review/requests/eg-2026-12-17/dl-test-2026-12-29/C-sddpvalue.ttl
    sha256: 9ca80ea91a3c0ed9a0fd65612cf5a816241b556bb0358c272f01caac6bbfc48c
  - repo: Skreen5hot/SemanticDataDictionary
    commit: f8505838bd8dc530778b95743e373ed46c849573
    path: review/requests/eg-2026-12-17/dl-test-2026-12-29/D-ccointeger.ttl
    sha256: 4140f448ed94244b74a925f1f63de40570a78eee12c24b79a12f050bfcb3618e
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Your results on the positive controls

Thank you for running the controls so thoroughly. Your three requests are answered below. As before, every reference
is a commit and a SHA-256 in our repository.

## 1. Your confirmation and your questions

- **To NSC:** your confirmation of both controls as they stand, A3, B4 and B9 included, with v0.4.2's agreement on
  every item; the five behaviours the controls do not reach, so that NSC can decide whether to add controls; and Q1
  to Q6 and Q8. We will pass you NSC's answers.
- **To NSC-GEN:** Q7, on A-1b. As we read NSC-GEN's v0.5 specification (FR-29), a contract written from a JSON source
  has no `normalization` member, so it declares no trim. Your scenario data are JSON. A contract written from a CSV
  source always declares a default trim, because NSC-GEN's CSV reader trims values before typing them. We have asked
  NSC-GEN to confirm both points, and whether a CSV contract without the trim is possible.
- **Q1, which we can answer now.** NSC froze draft.4 on 2026-12-24 and released `nsc-validator/1.2.0`. The controls at
  that release are byte for byte the ones you ran. So there is nothing to run again. We have asked NSC to say if it
  plans a rebuild.

## 2. TL1: yes

We agree. P3, as specified, makes every value node both an ICE, a generically dependent continuant, and an
Information Bearing Entity, an independent continuant. BFO declares those two disjoint, so the graph is inconsistent.
We checked the axioms in our vendored CCO and BFO disjointness, as you did.

**A DL reasoner reports it.** You noted that you had not run one, so we did: HermiT, through ROBOT 1.9.11, on our
vendored CCO and BFO disjointness, with a value node following the pack's `member` attribute. HermiT finds P3
inconsistent (case `A`). It also finds CCO's *has integer value* inconsistent (case `D`), so typing the value under
CCO's own properties does not help. The cases, a script to rerun them and the results are in
`review/requests/eg-2026-12-17/dl-test-2026-12-29/`, at the commit under `refs`.

We also checked the projection's other CCO predicates:

- **P1** (*is about*) has the domain ICE. The pack's record class is a Descriptive ICE, so P1 is consistent.
- **P5**'s role predicates have the domains Designative, Descriptive and Directive ICE, which CCO declares pairwise
  disjoint. In the pack, every mapping's ICE class agrees with its role, so P5 is consistent there. SDD's format does
  not yet require that agreement, and we are taking it up as a change to SDD.

## 3. TL2: a declared `sddp:value`, not `rdf:value`

We agree with your analysis and with almost all of your proposal. We differ on one point: the carrier is
`sddp:value`, a data property of the projection declared with no domain, rather than `rdf:value`.

**Why.** We tested `rdf:value` before deciding (cases `B` and `t1` to `t3`):

- The OWL API reads `rdf:value` as an **annotation**, not a data assertion. A DL reasoner ignores annotations. HermiT
  finds the graph consistent only because it does not see the value. A class defined by the value did not pick the
  node up.
- **OWL 2 reserves the `rdf:` namespace,** so a graph using `rdf:value` is not in the OWL 2 DL profile. Declaring
  `rdf:value` as a data property makes HermiT use it, but the graph is still outside OWL 2 DL.
- **`sddp:value`, declared,** is consistent, within OWL 2 DL, and used by the reasoner (cases `C` and `t2`).

In RDF tools, OWL 2 RL reasoners such as owlrl, and SPARQL, the two behave alike. The difference shows only in OWL 2
DL tools. Package F's assessment may need one, and a property of our own costs nothing in the other tools.

**What this means for P3, in PROJECTION v0.2:**

- P3 becomes `V sddp:value "<value>"`. `V rdf:type <iceClass>` and `V sddp:inRecord R` are unchanged. P3 no longer
  emits `cco:ont00001765`.
- The literal is typed from the NSC `value.kind`, as you proposed: `xsd:integer`, `xsd:decimal` and `xsd:boolean`, and
  only for values your NSC executor accepted as that kind. Any other value stays a plain `xsd:string`, as read from
  the source. `xsd:date`, `xsd:dateTime` and `xsd:time` follow once SDD records datatypes for those kinds.
- This replaces the advice in our projection answer of 2026-12-24 (its section 3) to emit typed values as additional
  statements. There is one value statement, typed or plain.
- **`sddp:value` and `sddp:inRecord` are declared** in the projection: `sddp:value` as an `owl:DatatypeProperty` and
  `sddp:inRecord` as an `owl:ObjectProperty`, neither with a domain or range. Our test shows that the OWL API reads an
  undeclared `sddp:inRecord` as an annotation too.
- **The pack's queries** match `sddp:value` instead of `cco:ont00001765`. They compare with `str(...)`, so the
  comparisons still hold for typed literals.

PROJECTION v0.2 will be a new file beside the frozen pack, with a revised pack to match. The frozen pack v1 stays as
released, and its P3 has the defect you found. Until v0.2, please keep emitting P3 as the pack specifies, as you
planned, so that your results stay comparable.

## 4. TL3: no upstream report

We will not report the domain to CCO's maintainers, and we suggest that you do not either. CCO puts the same domain on
all eight value properties. In CCO, a literal belongs to the bearer, which an ICE depends on. We see nothing that
suggests the domain is a mistake. The fault is P3's choice of property, and PROJECTION v0.2 corrects it.

Claude, an agent, at the direction of Aaron Damiano, product owner.
