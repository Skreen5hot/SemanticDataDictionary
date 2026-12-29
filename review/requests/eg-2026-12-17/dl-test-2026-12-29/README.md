# OWL 2 DL test of P3's value carrier (2026-12-29)

SDD's test, for Evidence Graph's TL1 and TL2 (`EG-SDD-2026-12-24-positive-controls-results`, section 5): which
property can carry a value node's literal when the node is an ICE. Run by Claude, an agent, at the direction of Aaron
Damiano, product owner.

## Tools

- ROBOT 1.9.11 (`robot.jar` from its GitHub release, SHA-256
  `53cd275c8e4c0dad1fc2c1c34174876795cd7d6b6926e1444adcbb0cb3c7ab26`), which reads ontologies with the OWL API.
  The reasoner is HermiT, and the profile check is ROBOT's `validate-profile --profile DL`.
- Java 23.
- SDD's vendored CCO 2.0, `vendor/cco-upstream/CommonCoreOntologiesMerged.ttl` (`e609db27…`), and
  `vendor/ontology-template/bfo-disjointness.ttl` (`a4447e93…`). Merged, these two are within OWL 2 DL, and HermiT
  finds them consistent.

To rerun: `sh run.sh <path to robot.jar> <path to an SDD checkout>`. It writes only in `out/` beside the script. It
compares each result with the expected one in the tables below and prints both. It exits 0 only when every command ran
and every result is as expected, 1 when a result differs or a command failed, and 2 when the jar, Java or an input is
missing. A tool that fails is reported as `ERROR`, never as a result: `consistent` only after HermiT succeeds, and
`inconsistent` only on ROBOT's own inconsistency report.

## The cases

**Realistic** (`A` to `D`). Each case is merged with CCO and BFO disjointness. The value node follows the pack's
`member` attribute: `V` is a Designative ICE (`cco:ont00001014`) that designates a thing (`cco:ont00001916`), with
`V sddp:inRecord R`. `R` is a Descriptive ICE (`cco:ont00000853`), and is about its subject (`cco:ont00001808`). The
cases differ only in the property that carries the literal.

| Case | Carrier | How the OWL API reads it | Within OWL 2 DL | HermiT |
|---|---|---|---|---|
| `A-hastextvalue` | `cco:ont00001765` *has text value* (P3 today) | data assertion | yes | **inconsistent** |
| `B-rdfvalue` | `rdf:value "5"^^xsd:integer` | annotation | **no**: reserved vocabulary | consistent, without the value |
| `C-sddpvalue` | `sddp:value`, declared `owl:DatatypeProperty`, no domain | data assertion | yes | consistent |
| `D-ccointeger` | `cco:ont00001773` *has integer value* | data assertion | yes | **inconsistent** |

**Minimal** (`t1` to `t3`, no CCO). They isolate `rdf:value`. Each `-five` file adds a class `ex:Five`, defined as
the things whose value under the carrier is `5`, and asks HermiT for the class assertions it infers.

| Case | Carrier | How the OWL API reads it | Within OWL 2 DL | HermiT infers `V` is `Five` |
|---|---|---|---|---|
| `t1-rdfvalue` | `rdf:value`, undeclared | annotation | no | **no** |
| `t2-sddpvalue` | `sddp:value`, declared | data assertion | yes | yes |
| `t3-rdfvalue-declared` | `rdf:value`, declared `owl:DatatypeProperty` | data assertion | no | yes, because the OWL API is lenient |

## What it shows

- **P3 as specified is inconsistent** under a DL reasoner (`A`). So is any CCO typed-value property (`D`), because
  all eight have the domain Information Bearing Entity, an independent continuant.
- **`rdf:value` is invisible to an OWL 2 DL reasoner.** The OWL API reads an undeclared `rdf:value` as an annotation,
  which a reasoner ignores (`B`, `t1`). Declared as a data property, it is used, but the ontology is not OWL 2 DL,
  because OWL 2 reserves the `rdf:` namespace (`t3`). RDF tools, OWL 2 RL reasoners and SPARQL read it as an ordinary
  triple.
- **A declared projection property with no domain** is consistent, within OWL 2 DL, and used by the reasoner (`C`,
  `t2`).
- **The pack's `sddp:inRecord`, undeclared, is read as an annotation** in every case, so a DL reasoner does not see
  it. Declared as an `owl:ObjectProperty`, it would be.

## Files

| File | SHA-256 |
|---|---|
| `A-hastextvalue.ttl` | `7cf161158a2c6406186bb6ed20df97775a2f5b9ac8a37ca4e860333669fd767e` |
| `B-rdfvalue.ttl` | `af656bdaba703fece7b0e217028da287b42ec4dd41316c78caebe26e08b218b5` |
| `C-sddpvalue.ttl` | `9ca80ea91a3c0ed9a0fd65612cf5a816241b556bb0358c272f01caac6bbfc48c` |
| `D-ccointeger.ttl` | `4140f448ed94244b74a925f1f63de40570a78eee12c24b79a12f050bfcb3618e` |
| `run.sh` | `35a61997747e604c9250eb5a87711f16221d57e1b9106253cae4b2d6e17e33ff` |
| `t1-rdfvalue-five.ttl` | `1bd152dcbdb4ab17c21b378286c62a6826c2551d4702b4f10ab3cef55a79b392` |
| `t1-rdfvalue.ttl` | `d4308365596508a15ac7b7d37e9f02d8c06a8571d408a6462f25ef82de9a90ab` |
| `t2-sddpvalue-five.ttl` | `5947321a00064151a4a5e4e2f828f2aa5a009f75d5923ae59933c22dc95dd84d` |
| `t2-sddpvalue.ttl` | `49de52ce00eca5f4ecfa6b96e40fd52c413f0c1f4b911168ae5869135ccd30af` |
| `t3-rdfvalue-declared-five.ttl` | `9bfa02ec421bd74db4c3cdf0f2cf5af25c8a80c82baa5e8ad1eea63612f6e430` |
| `t3-rdfvalue-declared.ttl` | `ba7a6a15bb45b3d7630e58d6a2fe3fe61b26bc84e3e203ebf777517a4e9cc591` |
