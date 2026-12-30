# Projection of an SDD format 4 dictionary to a graph (proposed v0.2, for agreement)

Status: **proposed by SDD for agreement with the consumer**. It is not yet agreed. It replaces the proposed v0.1 in
consumer pack v1 (`review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md`), and keeps everything v0.1
says except where this text changes it. It states the least a graph must contain to keep a dictionary's meaning. A
publisher may mint node identifiers its own way and may emit more statements, within the limits below. Drafted by
Claude, an agent, at Aaron Damiano's direction.

## What changed from v0.1

1. **Values.** P3 carries a value with `sddp:value`, typed from the contract's kind when the executor accepted it.
   v0.1 used *has text value* (`cco:ont00001765`), which CCO 2.2 deprecates.
2. **References.** R1 and R2 are new. A reference gives its relation from the referencing record's subject to the
   target's subject. A reference mapped with *has participant* also gives a role node with the source field's label.
3. **JSON sources.** The projection reads the executor's result, records, observations and resolved references, and
   derives none of them again. Each observation gives its own record node.

P1, P2, P4, P5 and P6 are unchanged.

## Why this matters

A dictionary in format 4 says, for every field, **which thing the value is about** (`about`), **how it relates to
that thing** (`role`), and, where a person chose one, **how the record's subject relates to that thing**
(`relation`). For every reference, it says **how the record's subject relates to the subject of the record it points
to** (`relation`). The field's structural owner (`source.owner`) says only which record the value was read from.

A consumer that accepts format 4 but ignores these still produces a graph, but it can change the meaning. For
example, it might make the job title name the assignment rather than the occupation, or lose which role a user
had in an issue when the same user is both its reporter and its creator.

## Inputs

- **The source, read through its contract by the executor.**
  - A delimited source is read as in v0.1: one record per row, values read with the contract's locators, and a value
    present unless the contract's `absence` rules make it no value.
  - A JSON source is read as the executor reports it. Its records are merged by the entity's identity key. Each has
    one or more observations: one for each collection match, at its JSON Pointer location. The report also gives the
    values read at each observation, with the kind each was accepted as, and each reference's disposition: resolved
    to a target record, absent, or unresolved.
- **The dictionary:** its `things`, and its `mappings` of kind `type`, `attribute` and `reference`.

The projection never re-derives what the executor reports. It does not merge records, resolve references or decide
a value's kind itself. It only writes each accepted value in RDF (P3).

## Prefixes

```
cco:   <https://www.commoncoreontologies.org/>
obo:   <http://purl.obolibrary.org/obo/>
bfo:   <http://purl.obolibrary.org/obo/>      (the SDD's own CURIE prefix; the same expansion as obo:)
rdf:   <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
rdfs:  <http://www.w3.org/2000/01/rdf-schema#>
owl:   <http://www.w3.org/2002/07/owl#>
xsd:   <http://www.w3.org/2001/XMLSchema#>
sddp:  <https://skreen5hot.github.io/SemanticDataDictionary/ns/projection#>
```

`sddp:` names the projection's own two predicates. Nothing is served at it. They are declared with no domain and no
range, and a publisher includes these two declarations in its output:

```
sddp:value    rdf:type owl:DatatypeProperty .
sddp:inRecord rdf:type owl:ObjectProperty .
```

## Statements for records and values

For each record node of a type mapping `ent:T`: one for each row of a delimited source, and one for each observation
of a JSON source:

| # | Statement | Meaning |
|---|---|---|
| P1 | a record node `R`, `R rdf:type <recordClass>`, and `R cco:ont00001808 S` (*is about*) | The record is information about its subject |
| P2 | a subject node `S`, `S rdf:type <referentClass>`, where `referentClass` is the type mapping's | The record's subject is what the type mapping says |
| P3 | for each attribute mapping owned by `ent:T` (`source.owner`) whose value is present at `R`: a value node `V`, `V sddp:value "<value>"^^<datatype>`, `V sddp:inRecord R`, and `V rdf:type <iceClass>` when `iceClass` is not null | The value keeps its structural owner: it was read from this record |
| P4 | the value's target node `X`: `S` itself when `about` is the type's own referent key (`ent:T`); otherwise the node for the thing `about` names, **one node per record node and thing** (two attributes about the same thing in one record share it), with `X rdf:type <class of that thing>` | The value is about the thing the dictionary names, which is not necessarily the record's subject |
| P5 | `V <rolePredicate> X`, where `designates` is `cco:ont00001916`, `describes` is `cco:ont00001982` and `prescribes` is `cco:ont00001942` | The value's role toward that thing |
| P6 | when the attribute mapping's `relation` is a property `P`: `S P X`. The subject is the record's subject; the object is the attribute's thing | The relation a person chose, in its recorded direction |

**The subject of an observation.** All the observations of one executor record are about one subject node `S`. That
identity is the executor's, from the entity's identity key. For example, a user embedded in many issues gives one
`R` for each issue and role it appears in, each with its own values, and all of them about one `S`.

**The value's datatype (P3).** The literal's datatype comes from the contract's kind, and only when the executor
accepted the value as that kind:

| Kind accepted | Datatype |
|---|---|
| `integer` | `xsd:integer` |
| `decimal` | `xsd:decimal` |
| `boolean` | `xsd:boolean`. A JSON boolean is written `"true"` or `"false"` |
| any other kind, or none | `xsd:string` |

**The literal's lexical form** is written by the publisher. For `xsd:string`, it is the value as read. For a typed
literal, it is a valid lexical form of the datatype that denotes the value the executor accepted. Where the value as
the executor reports it is already such a form, the publisher writes it unchanged, for example `"1.50"`. Where it
is not, the publisher writes the same value in a valid form, for example `"1000"^^xsd:decimal` for a JSON number
reported as `1e3`. This is serialization only. The publisher never decides again whether a value is of its kind, and
an accepted value is never written as a string because of its form.

A value whose acceptance as a kind is not reported stays a plain `xsd:string`, as read. This applies, for example, to
a value read from a delimited source with no executor result.

## Statements for references

For each **resolved** reference of a reference mapping `M`, from a record node whose subject is `Ss` to a target
record whose subject is `St`:

| # | Statement | Meaning |
|---|---|---|
| R1 | `Ss <M.relation> St` | The relation the dictionary records, in its recorded direction, with no thing node |
| R2 | only when `M.relation` is *has participant* (`bfo:BFO_0000057`): a role node `Ro`, `Ro rdf:type bfo:BFO_0000023` (*role*), `Ro rdfs:label "<M.source.name>"`, `St bfo:BFO_0000196 Ro` (*bearer of*), and `Ro bfo:BFO_0000054 Ss` (*has realization*) | The target's subject bears a role, named by the source field, that is realized in the process the source's subject is |

- **Where R2 applies.** R2 applies to every reference mapping whose relation is *has participant*, and to no other.
  A reference mapping with any other relation gets R1 only. Whether R2 applies comes from the mapping's relation
  alone, never from a reference's existence or its label.
- **The label.** The role's label is the reference mapping's `source.name`, the contract's attribute name for the
  source field, as written, as a plain literal. For example, `"assignee (reference)"`.
- **A generic role.** The role node is always typed *role*. Format 4 records no specific role class for a
  reference, and a publisher never takes one from the label or the rationale.
- **One role node for each reference.** A role node belongs to one record node and one reference mapping. It is
  never shared between records, and never merged.
- **Both are asserted.** R2 says that the target's subject takes part in the process by bearing that role. R1 is
  asserted in its own right. The term list's axioms do not derive it from R2, and this projection adds no axiom.
- **The target.** `M`'s target entity must have an accepted type mapping. The target record's own P1 and P2 must be in
  the same publication. A reference mapping whose target has none is refused.
- **Absent and unresolved references** give no statement and no role node. They are recorded only in the
  publisher's trace, with their source location and disposition. When the contract declares
  `failOnUnresolvedReference: true`, an unresolved reference fails the publication, and the evidence is kept.

**Roles stay distinct.** Two references with the same relation from one subject to one target give the same R1
triple, once. Each gives its own role node, with its own label. So when one user is both an issue's reporter and its
creator, the graph has one *has participant* triple and two roles, `"reporter (reference)"` and
`"creator (reference)"`, both realized in the issue's work.

## Example: one issue whose reporter and creator are the same user

Node names are illustrative, and the user's record class is left as the dictionary gives it. Values are omitted.

```
_:issue    rdf:type <recordClass of the issue> ;  cco:ont00001808 _:work .
_:work     rdf:type cco:ont00000228 .                         # Planned Act: the work the issue tracks

_:asRep    rdf:type <recordClass of the user> ;   cco:ont00001808 _:agent .   # the user observed as reporter
_:asCre    rdf:type <recordClass of the user> ;   cco:ont00001808 _:agent .   # the user observed as creator
_:agent    rdf:type cco:ont00001017 .                         # Agent

_:work     bfo:BFO_0000057 _:agent .                          # R1, once for both references

_:roleRep  rdf:type bfo:BFO_0000023 ;  rdfs:label "reporter (reference)" ;  bfo:BFO_0000054 _:work .
_:roleCre  rdf:type bfo:BFO_0000023 ;  rdfs:label "creator (reference)" ;   bfo:BFO_0000054 _:work .
_:agent    bfo:BFO_0000196 _:roleRep , _:roleCre .            # R2, one role node for each reference
```

## Limits of the projection

- **No relation is invented.** No statement, in either direction, links `S` to a thing's node except P6, and P6
  only when `relation` is not null. No statement links two subjects except R1, and the role path of R2 when the
  relation is *has participant*. A missing relation means "not chosen", not a default property. This holds for
  any extra output too, inferred statements included.
- **No identity is inferred.** P4's thing nodes belong to their record node. Equal values in two records do not make
  one node, and two different things are never one node. Two observations share a subject only when the executor
  merged them into one record. Role nodes are never shared. Extra output must not merge any of these either, for
  example with `owl:sameAs` or by reusing a node. Identity of real things across sources is outside SDD format 4.
- **There is no edge between two things.** Format 4 records no relation between two things neither of which is the
  record's subject (SDD limitation G1). The projection asserts none.
- **No acts are added for references.** Projecting a reference adds no node for an act or process: no act of
  creating or of reporting, and no other realization process. R2's role is realized in the source record's subject,
  such as the Planned Act an issue is about, and is carried by its role node. Process nodes the dictionary requires
  are unaffected: a subject given by a type mapping (P2), and a thing node of a process class (P4).
- **No narrower type is inferred.** A subject is typed only by its type mapping's referent class (P2). A describing
  attribute, such as Jira's `accountType`, never gives a class.
- **Not covered:** `about: "record"` (the value is about the record itself; no role) and `about: null` (undecided).
  P4 and P5 do not apply to them.
- **No splitting.** Values are not split.

## Terms

Every term used is in SDD's term list and permitted. SDD's comparison report of CCO 2.0 and 2.2 compares labels, named
superclasses, named domains and ranges, deprecation and named disjointness. It does not compare definitions or other
axioms. The BFO terms are pinned separately.

- For *is about* (`cco:ont00001808`) and Agent (`cco:ont00001017`), the report shows no change in those fields.
- For P5's *designates* (`cco:ont00001916`), *describes* (`cco:ont00001982`) and *prescribes* (`cco:ont00001942`),
  CCO 2.2 adds a named range, entity (`bfo:BFO_0000001`). v0.1 had none. Every node is an entity, so the added
  range changes nothing that P5 asserts.
- *has text value* (`cco:ont00001765`), which v0.1's P3 used, is deprecated in CCO 2.2, and v0.2 no longer uses it.

The terms new in this version are *role* (`bfo:BFO_0000023`), *bearer of* (`bfo:BFO_0000196`), *has realization*
(`bfo:BFO_0000054`) and *has participant* (`bfo:BFO_0000057`).
