---
id: EG-SDD-REQ-2026-12-22-v0.3
companion: EG-NSC-REQ-2026-12-22-v0.3
from: Evidence Graph
to: SDD
date: 2026-12-22
original_date: 2026-12-17
reviewed_by: "Codex, an OpenAI agent, at Aaron Damiano's direction"
type: request
status: "corrected review revision; ready for joint scoping"
subject: "Consume the extended NSC; separate information from its referents; cross-contract relations; OWL-aware validation; recorded limitations"
requires_act: true
---

# Enhancement request: SDD for the extended NSC and explicit semantic targeting

This request is self-contained. Everything needed to reproduce it is in this document (§3 and Appendix A), in the companion NSC request, or in public repositories and packages. All examples are synthetic.

**Revision v0.3, 2026-12-22.** The supplied v0.2 is preserved unchanged in
[`../original/sdd_enhancement_request.md`](../original/sdd_enhancement_request.md). This revision distinguishes
capabilities delivered in SDD v3.0.0 from remaining enhancements and corrects the ontology-coverage count. The
companion is [`nsc_enhancement_request-v0.3.md`](nsc_enhancement_request-v0.3.md).
"Required" identifies Evidence Graph's requested outcome. Implementation scope, versions and dates require joint
agreement; this revision does not commit NSC, NSC-GEN or SDD to an unreviewed design.

## 1. Our need

We use source information to identify and describe real-world objects, roles, relationships and processes. **An information artifact is evidence about reality, not the real-world thing itself.** SDD is where interpretations are proposed, checked and accepted by a person, and it works well. In an earlier adopter's use, every SDD validated in round one with zero errors, and R-S8 caught wrong relations before they were used.

The original request reported three general limits. Their current status is:

1. **SDD can't yet read the extended NSC notation in these examples.** Companion request `EG-NSC-REQ-2026-12-22-v0.3` asks NSC to determine the required extensions and existing facilities to reuse. SDD must consume the agreed result (SDD-R5).
2. **The older baseline used structural ownership as the semantic target.** Released SDD v3.0.0 now keeps `source.owner`, `about`, `role` and the described `things` distinct. A publisher consuming the earlier format or ignoring those fields can still attach values to the wrong thing:
   - a URL on a project record may identify a related board, not the project
   - a job title owned by an assignment describes the role held in it

   SDD-R1 and R4 are substantially supported at the mapping-template level. R2 and R3 require clarification of
   multi-target needs and information-to-referent predicates. First demonstrate the examples on v3.0.0 and verify
   that the publisher reads SDD version 4 correctly.
3. **Named domain/range checks aren't enough.** Agent has an anonymous capability definition and no named subclasses in SDD's term list. V3 has the advisory `W-CHK-RANGE-AGENT` for the defined Agent cases, but does not evaluate anonymous expressions. A stated reasoning profile and clearer unchecked results remain requested (SDD-R7, §3.2).

SDD specifies class-level mapping templates. NSC describes how records and parts are obtained; the executor/publisher
applies the templates to each observation and preserves raw values. Per-instance evidence, IRI minting and RDF
publication need an explicit consumer contract, including the product owner's Python RML stand-in.

## 2. Requested changes

| Request | Position against released v3.0.0 |
|---|---|
| R1/R4 | Information classification, referent and structural ownership are separate; verify the downstream consumer |
| R2 | Several things per source are supported; one attribute mapping currently has one `about` target; clarify whether one field needs several targets |
| R3 | Explicit roles `designates`, `describes`, `prescribes` exist; arbitrary information-to-referent predicates are not the same as the human-chosen relation between referents |
| R5/R6 | Extended ingestion and pinned cross-contract semantic context require coordinated new work |
| R7 | Named checks and Agent advisories exist; unchecked diagnostics and a reasoning proposal remain |
| R8 | `rationale` is retained, but a structured human qualification and its publication policy remain |
| R9 | Open/rejected items and review traces exist; a richer standalone unresolved-evidence representation remains |
| R10 | Explicit decisions, attribution, reconsideration and safe reopening are built; preserve them through extensions |
| R11 | Existing backlog OS-9, together with the validator re-pin and consumer compatibility checks |
| R12 | Current CCO 2.0 bytes match the requested pin; confirm change governance |

### SDD-R1: Distinguish information from its referents (required)

A mapping must keep apart:
- the information entity (record or value)
- its primary real-world referent
- any additional referents

Acceptance:
- Information entities aren't typed as their referents.
- Source identity and referent identity stay distinguishable.
- Evidence stays traceable.

### SDD-R2: Additional semantic referents (required)

**Scope question before implementation:** does this mean different fields naming different things (already
supported), or several targets for one field mapping? Supply one concrete example of the latter if needed. A
single-field multi-target model is a versioned mapping change, not an assumption for a patch release.

Acceptance:
- Zero or more additional referents per mapping, each with an explicit target and its own class.
- Original observations aren't duplicated.
- Unresolved referents stay as evidence (SDD-R9).

### SDD-R3: Explicit information-to-referent relation (required)

`designates` must not be assigned automatically from structural ownership. The relation (`designates`, `is about`, or another existing CCO/BFO property you judge correct) must be an explicit, justified and checked choice.

V3's `role` is an explicit classification of the information's function, not an arbitrary ontology-property field.
Its attribute `relation` connects the owning record type's referent to the thing the attribute is about. Keep that
relation distinct from a proposed information-entity-to-referent predicate.

Acceptance:
- Target and relation are explicit and checked against the pinned ontology.
- Unsupported interpretations aren't published.

### SDD-R4: Ownership stays independent of targeting (required)

Acceptance:
- NSC structural ownership (companion R11) is never rewritten.
- SDD may name a different target.
- Source pointers and identity assurance are unchanged.
- The distinction reaches downstream publication.

### SDD-R5: Consume the extended NSC (required)

Once the companion NSC changes ship:
- SDD's vendored validator and `readContract` admit them.
- The inventory keeps derivation chains, derived-part identities and references, identity sources, absence, and same-observation, cross-contract and composite-key references.
- Proposals can be generated.

Acceptance:
- The companion request's Appendix A and B fixtures (once NSC-conformant) are admitted, inventoried and proposable.
- An unsupported construct gives an actionable error.
- No second, reduced NSC is needed.

The existing `nsc-validator/1.1.1` temporal upgrade does not itself add the requested new contract constructs.
Negotiate those constructs and supported versions with NSC first. Preserve the full agreed NSC and distinguish
unsupported-version diagnostics from ordinary invalid-contract findings.

### SDD-R6: Reference slots for cross-contract references (required)

When an NSC reference names an entity in another contract, the inventory should produce a reference slot. To check R-S8, SDD needs the target's `referentClass`. We propose a pinned `check` input: the target contract's **accepted SDD**, cited by path and SHA-256 and recorded in the CheckReport. Then:
- `relation` is checked against both referent classes (R-S7, R-S8).
- The accepted SDD records the target contract and target SDD.
- A missing target SDD gives a warning, as R-S8 does today for an unknown endpoint class.
- Correspondence is never treated as identity equivalence.

We know gap-triage item 18 removed R-S8's "supplied previous SDD". This brings it back deliberately, scoped to cross-contract references and cited by hash.

Treat this as a distinct validation context, not as the same-source `--previous`/`--known` carry mechanism. Bind the
accepted target SDD to the intended target contract and entity, distinguish file hashes from canonical contract
digests, and preserve the binding through final-save checks. A missing target context is unchecked with a warning,
not evidence of compatibility. Source identifiers and reference matches imply no cross-source identity equivalence.

### SDD-R7: OWL-aware ontology validation (required)

Please reconsider NG-S9. We ask that `sdd check` evaluate domain, range and class compatibility beyond named subclass edges, either directly or through an approved validation component. That means at least equivalent-class definitions and existential restrictions, plus relevant consistency checks. We don't prescribe a reasoner or require full OWL 2 DL. The profile used must be stated.

Acceptance:
- Reasoning uses the pinned ontology and records its profile.
- Results are reported in four categories: **entailed**, **compatible only by interpretation**, **unchecked by the tooling**, and **failed by name or inconsistent**.
- Preserve these distinctions in the detailed results: a failed named check and a logical inconsistency are different findings; compatibility by interpretation is a human assessment, separate from a machine entailment result.
- Automated validation never substitutes for human acceptance.

**Minimum fallback** if reasoning isn't adopted: warn when a chosen relation's domain or range can't be checked by name, e.g. `W-CHK-UNCHECKED-DOMAIN` / `W-CHK-UNCHECKED-RANGE`. The current term list has 225 CCO object properties: 112 have a named domain, 110 a named range, 125 at least one of those, and 100 neither. A property with only one checked side still needs an explicit unchecked result for the other. Anonymous expressions and absent constraints should be distinguishable in the report.

Keep reasoning and validation evidence distinct. OWL domain/range axioms can infer types from asserted relations;
that is not an independent demonstration that the source supports the relation. Failure to infer a class does not
prove its negation. No consistency or entailment result substitutes for semantic approval. See the
[W3C OWL Primer](https://www.w3.org/TR/owl2-primer/Overview.html#Domain_and_Range_Restrictions).

### SDD-R8: Record limitations on accepted mappings (required)

An owner may accept the closest available predicate while noting that it isn't exact. For example:
- `uses`, accepted for a team's operational responsibility for an application
- `has affiliate`, accepted for a person who maintains a team's record but isn't a member

Acceptance:
- The limitation note is a first-class part of the mapping.
- It survives acceptance and is passed downstream.
- Acceptance never turns an approximate predicate into an exact one.

The publisher must honour this qualification. A note attached to an ordinary asserted RDF triple does not weaken
that predicate's logical meaning. Agree a publication policy for qualified evidence and for cases where the
unqualified assertion is not supported. A retained LLM rationale is not automatically a human qualification note.

### SDD-R9: Represent unresolved semantic evidence (required)

Acceptance:
- A value or reference with no defensible ontology relation is reported as unresolved and kept as traced evidence.
- No predicate is fabricated and no RDF assertion is emitted for it.

We **don't** ask for accepted `relation: null` mappings at this stage. Please propose how unresolved evidence can be recorded without weakening the meaning of accepted mappings.

Current open keys and exported review details are useful starting points. The design must give the publisher a
traceable reason and source/mapping reference; raw-value preservation remains the executor's responsibility. A
linked review/evidence artifact is an option and does not require a second NSC.

### SDD-R10: Keep the human acceptance workflow (required)

Acceptance:
- Proposal and acceptance stay distinct.
- Approver and timestamp are recorded.
- Candidate evaluations stay traceable.
- **Historical acceptance never transfers automatically** to restructured mappings.
- Limitations are kept.
- No acceptance metadata is generated without a human decision.

Unchanged eligible mappings may continue to carry their original acceptance under existing rules. Restructured
mappings must be reviewed as required by the new model; assess hashes, producer changes and format/profile changes
explicitly. Expert-authored corrections are the existing P3 backlog and should retain their true authorship if
included in the agreed workflow.

### SDD-R11: Remaining NSC datatypes (recommended)

SDD already maps NSC `string`, `integer`, `decimal`, `boolean` and `uri` (`NSC_VALUE_TABLE`). Please complete `date`, `datetime` and `time`, which are currently `FL-DATATYPE-PENDING`.

Acceptance: an NSC date attribute gets the agreed XSD datatype, and the lexical value stays recoverable.

NSC-VAL v0.3.3 (`nsc-validator/1.1.1`) already defines these forms and bindings. SDD has not adopted them; it still
pins 1.0.0. This is backlog OS-9. Review stricter enum admission, actual producer timestamp formats and the Python
RML stand-in together. The validator checks contract enum values, not every source-data value.

### SDD-R12: CCO pin governance (informational)

We treat your vendored **CCO 2.0** (`vendor/cco-upstream/CommonCoreOntologiesMerged.ttl`, SHA-256 `e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b`) as canonical, and verify it before every use. Please announce pin changes in advance, with a term-list diff. Accepted mappings must never be silently reinterpreted.

### Open question: instance-level capability assertions

The reasoning result (§3.2) depends on each team instance asserting that it bears an Agent Capability. SDD mappings are class-level. Who should supply such instance assertions: an SDD mapping that publication expands per instance, or the publisher alone? We'd like your view and aren't prescribing a design.

**SDD review recommendation:** the publisher supplies instance facts from source evidence and approved rules. SDD
records the reviewed interpretation and prerequisites. Capability assertions must not be fabricated to make a
predicate pass. A separate approved validation component with a declared profile may evaluate the evidence.

## 3. How to reproduce the evidence

### 3.1 SDD's reader rejects the extended constructs today

Follow the companion NSC request, §3.1 and Appendix C. It runs SDD's `readContract` on the two illustrative contract
payloads. The review reproduced `valid=false level=1` and zero object types: 113 diagnostics for A, 182 for B.
These totals include ordinary conformance omissions. Do not use them alone to classify every requested behaviour
as an absent NSC capability; first try the existing normalization and identity facilities.

### 3.2 OWL reasoning: a team is an Agent only given an Agent Capability

You need:
- Python 3.10 or later, with `pip install rdflib==7.6.0 owlrl==7.6.2`
- a `SemanticDataDictionary` v3.0.0 checkout (release commit `188c8e6`; the earlier baseline was `ebad494`), which provides the same pinned ontology files:
  - `vendor/cco-upstream/CommonCoreOntologiesMerged.ttl` (SHA-256 `e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b`)
  - `vendor/ontology-template/bfo-core-extract.ttl` (`8bbeda8fe261f74e766fb186e51e9b28e1c42948403c66c776247f84e641ecd2`)
  - `vendor/ontology-template/bfo-disjointness.ttl` (`a4447e93b2024d8f93c06800cf0e35580ec097246fe08f984593272c43bdbfa5`)

Steps:
1. Save the three files in Appendix A into one directory.
2. From that directory, run:
   `python reproduce.py <SDD>/vendor/cco-upstream/CommonCoreOntologiesMerged.ttl <SDD>/vendor/ontology-template/bfo-core-extract.ttl <SDD>/vendor/ontology-template/bfo-disjointness.ttl`

Expected output reported by Evidence Graph (the SDD review did not independently execute this Python reproduction):

```
owlrl 7.6.2 rdflib 7.6.0
P  (with capability)    : team1 is Agent = True; app1 material entity = True; project1 process = True; inconsistencies = 0 []
N1 (without capability) : team1 is Agent = False; app1 material entity = True; project1 process = True; inconsistencies = 0 []
K  (clash control)      : team1 is Agent = False; app1 material entity = False; project1 process = False; inconsistencies = 1 ['Disjoint classes http://purl.obolibrary.org/obo/BFO_0000002 and http://purl.obolibrary.org/obo/BFO_0000003 have a common individual urn:example:clash']
```

What this shows:
- **P:** a *Group of Agents* that bears an *Agent Capability* is inferred an *Agent*, from CCO 2.0's own definition `Agent ≡ material entity ⊓ bearer of some Agent Capability`, with no inconsistency.
- **N1:** without the capability assertion, Agent membership was **not inferred by this run**. That does not prove non-membership. CCO 2.0 alone does not make every group an agent.
- **K:** the reasoner does detect disjointness clashes.
- With P's classification:
  - `uses` (agent -> material entity) is compatible.
  - `has affiliate` is compatible. Its named domain {Agent, Organization, Person} otherwise fails for a Group of Agents.
  - `agent in` (agent -> process) is compatible.

These compatibility descriptions include interpretation of the property definitions. In SDD's current term list,
`uses`, `has affiliate` and `agent in` each have no named domain or range entries; `has affiliate` has anonymous
union expressions in the ontology. The demonstration of Agent membership alone does not establish that SDD has
formally checked all three property choices or their intended business meaning.

These are OWL 2 RL results. Positive entailments are sound. The negative and consistency results are complete only within the RL profile, not as an OWL 2 DL proof. This is exactly the kind of check, and of stated limitation, that SDD-R7 asks for.

### 3.3 Semantic review (summary; not reproducible outside our environment)

For one real source, we classified 8 entity types and 8 structural relations against the pinned CCO 2.0. For each one we recorded definitions, named domain/range checks, rejected alternatives and the four R7 categories. The owner approved all 16. Two predicates were accepted with recorded limitations (the SDD-R8 examples). The source data can't be shared. The patterns are reproduced generically in §4.

## 4. Proposed acceptance

These use synthetic examples shared with the companion NSC request; each team tests only its own responsibility.

| Example | SDD responsibility |
|---|---|
| Multi-line coded values, one code per line (NSC Appendix B `items`) | Map each parsed code (Code Identifier) to its own referent |
| Row with an assignment, a role and a job title | Name the role as the target of the job title; ownership stays on the assignment |
| Project record with a board/backlog URL | Don't assert that the URL designates the project; record the chosen relation explicitly |
| Team -> application | Accept `uses` with its recorded limitation |
| Team as agent (§3.2) | Report compatibility in the four R7 categories, with and without a capability assertion |
| Cross-contract composite-key reference (NSC R7/R8) | Produce a slot; check the relation against both referent classes via the pinned target SDD |

**Negative tests:**
- incorrect semantic target
- unsupported predicate
- incompatible domain/range
- invalid ontology hash
- unsupported NSC contract version
- attempted cross-source identity equivalence
- acceptance metadata without a human decision

## 5. Migration and compatibility

Please preserve:
- valid NSC 1.0 ingestion
- existing accepted SDDs and their meaning
- deterministic output
- provenance
- explicit human acceptance

No accepted mapping may change meaning without review.

## 6. Requested deliverables

- Proposed contract changes.
- An NSC ingestion plan, coordinated with the validator re-pin.
- A semantic-targeting representation.
- A reasoning or validation proposal.
- Impact on the acceptance workflow.
- A migration strategy.
- A test plan.
- An estimate and dependencies.

## 7. Not requested

- No new BFO/CCO classes or properties.
- No automatic cross-source identity equivalence.
- No implementation-specific logic.
- No second NSC.
- No unreviewed ontology assertions.
- No automatic acceptance of historical mappings.
- No accepted `relation: null` at this stage.

## 8. Ownership and sequence

| Responsibility | Owner |
|---|---|
| NSC schema, NSC-GEN, NSC-VAL | NSC team |
| SDD ingestion, mappings, validation and reasoning integration | SDD team (with ontology support) |
| Synthetic examples and expected results | Evidence Graph |
| Semantic approval for our sources | Our architect |
| Publication | Evidence Graph, after contract agreement |

Sequence:
1. Agree the shared examples.
2. Receive contract proposals.
3. Agree versioning.
4. Implement upstream changes.
5. We resume SDD generation and publication.

## 9. Questions

1. R1-R3: what representation would you propose for primary and additional referents and their relations?
2. R6: is a pinned target SDD the right `check` input, or should the target's `referentClass` be copied into the NSC reference?
3. R7: would you integrate reasoning in `sdd check` or in a separate component, and with which profile?
4. R9: how would you represent unresolved semantic evidence?
5. Who should supply instance-level capability assertions?
6. R12: will SDD retain the stated CCO 2.0 pin for the v3 maintenance line, with advance notice and a term-list diff for a proposed change?

---

## Appendix A: reasoning reproduction files

**`base.ttl`**

```turtle
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix cco: <https://www.commoncoreontologies.org/> .
@prefix obo: <http://purl.obolibrary.org/obo/> .
@prefix ex: <urn:example:> .
ex:team1    rdf:type cco:ont00000300 .
ex:app1     rdf:type cco:ont00000117 .
ex:person1  rdf:type cco:ont00001262 .
ex:project1 rdf:type cco:ont00000228 .
ex:team1 cco:ont00001813 ex:app1 .
ex:team1 cco:ont00001977 ex:person1 .
ex:team1 cco:ont00001787 ex:project1 .
```

(Group of Agents, Information Processing Artifact, Person, Planned Act; *uses*, *has affiliate*, *agent in*.)

**`capability.ttl`**

```turtle
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix cco: <https://www.commoncoreontologies.org/> .
@prefix obo: <http://purl.obolibrary.org/obo/> .
@prefix ex: <urn:example:> .
ex:team1 obo:BFO_0000196 ex:capability1 .
ex:capability1 rdf:type cco:ont00001379 .
```

(*bearer of* an *Agent Capability*.)

**`reproduce.py`**

```python
"""Reproduce: is a Group of Agents inferred an Agent (CCO 2.0) with / without an Agent Capability?"""
import hashlib, sys
import owlrl, rdflib
from rdflib import RDF, OWL, URIRef

CCO_FILE, BFO_FILE, DISJ_FILE = sys.argv[1:4]
assert hashlib.sha256(open(CCO_FILE, 'rb').read()).hexdigest() == \
    'e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b', 'not the pinned CCO 2.0'
C, O, EX = 'https://www.commoncoreontologies.org/', 'http://purl.obolibrary.org/obo/', 'urn:example:'
AGENT, PROCESS, MATERIAL = URIRef(C + 'ont00001017'), URIRef(O + 'BFO_0000015'), URIRef(O + 'BFO_0000040')
ERR = URIRef('http://www.daml.org/2002/03/agents/agent-ont#error')

def run(name, files, extra=()):
    g = rdflib.Graph()
    for f in [CCO_FILE, BFO_FILE, DISJ_FILE] + files:
        g.parse(f, format='turtle')
    for t in extra:
        g.add(t)
    owlrl.DeductiveClosure(owlrl.OWLRL_Semantics).expand(g)
    errors = [str(o) for o in g.objects(None, ERR)]
    team = URIRef(EX + 'team1')
    print(f"{name}: team1 is Agent = {(team, RDF.type, AGENT) in g}; "
          f"app1 material entity = {(URIRef(EX + 'app1'), RDF.type, MATERIAL) in g}; "
          f"project1 process = {(URIRef(EX + 'project1'), RDF.type, PROCESS) in g}; "
          f"inconsistencies = {len(errors)} {errors[:1]}")

print('owlrl', owlrl.__version__, 'rdflib', rdflib.__version__)
run('P  (with capability)   ', ['base.ttl', 'capability.ttl'])
run('N1 (without capability)', ['base.ttl'])
clash = URIRef(EX + 'clash')
run('K  (clash control)     ', [], [(clash, RDF.type, PROCESS), (clash, RDF.type, MATERIAL)])
```
