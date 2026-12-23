# Minimal projection of an SDD format 4 dictionary to a graph (proposed v0.1, for agreement)

Status: **proposed by SDD for agreement with the consumer**. It is not yet agreed. It states the least a graph must
contain for the pack's queries to test meaning. A publisher may mint node identifiers its own way and may emit more
statements, within the limits below. Drafted by Claude, an agent, at Aaron Damiano's direction.

## Why this matters

A dictionary in format 4 says, for every field, **which thing the value is about** (`about`), **how it relates to
that thing** (`role`), and, where a person chose one, **how the record's subject relates to that thing**
(`relation`). The field's structural owner (`source.owner`) says only which record the value was read from.

A consumer that accepts format 4 but ignores `things`, `about`, `role` or `relation` still produces a graph, but
it can change the meaning. For example, it might make the job title name the assignment rather than the occupation,
or merge the board and the project into one thing.

## Inputs

- The source rows (`inputs/roster.csv`). Values are read with the contract's locators (`inputs/roster.contract.json`):
  the column named in each attribute's `source.locator.expression`. The contract declares no split normalization; its
  default string operation `trim` changes none of these values. A value is **present** unless the contract's
  `absence` rules make it no value (here: an empty cell).
- The dictionary (`inputs/sdd.jsonld`): its `things`, and its `mappings` of kind `type` and `attribute`.

## Prefixes

```
cco:   <https://www.commoncoreontologies.org/>
obo:   <http://purl.obolibrary.org/obo/>
rdf:   <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
bfo:   <http://purl.obolibrary.org/obo/>      (the SDD's own CURIE prefix; the same expansion as obo:)
sddp:  <https://skreen5hot.github.io/SemanticDataDictionary/ns/projection#>
```

`sddp:` is an identifier for one projection predicate, `sddp:inRecord`. Nothing is served at it. The SDD's CURIEs
(`cco:`, `bfo:`) expand as above.

## Statements, for each source record of the type mapping `ent:#`

| # | Statement | Meaning |
|---|---|---|
| P1 | a record node `R`, `R rdf:type <recordClass>`, and `R cco:ont00001808 S` (*is about*) | The record is information about its subject |
| P2 | a subject node `S`, `S rdf:type <referentClass>`, where `referentClass` is the type mapping's | The record's subject is what the type mapping says (here an Act of Assignment) |
| P3 | for each attribute mapping owned by `ent:#` (`source.owner`) whose value is present: a value node `V`, `V cco:ont00001765 "<value>"` (*has text value*, a plain `xsd:string` literal), `V sddp:inRecord R`, and `V rdf:type <iceClass>` when `iceClass` is not null | The value keeps its structural owner: it was read from this record |
| P4 | the value's target node `X`: `S` itself when `about` is the type's own referent key (`ent:#`); otherwise the node for the thing `about` names, **one node per record and thing** (two attributes about the same thing in one record share it), with `X rdf:type <class of that thing>` | The value is about the thing the dictionary names, which is not necessarily the record's subject |
| P5 | `V <rolePredicate> X`, where `designates` is `cco:ont00001916`, `describes` is `cco:ont00001982` and `prescribes` is `cco:ont00001942` | The value's role toward that thing |
| P6 | when the mapping's `relation` is a property `P`: `S P X`. The subject is the record's subject; the object is the attribute's thing | The relation a person chose, in its recorded direction |

## Limits of the projection

- **No relation is invented.** No statement, in either direction, links `S` to a thing's node except P6, and P6
  only when `relation` is not null. A missing relation means "not chosen", not a default property. This holds for
  any extra output too, inferred statements included.
- **No identity is inferred.** P4's thing nodes belong to their record: equal values in two records do not make
  one node, and two different things are never one node. Extra output must not merge them either (for example with
  `owl:sameAs` or by reusing a node). Identity of real things across records is outside SDD format 4.
- **There is no edge between two things.** Format 4 records no relation between two things neither of which is the
  record's subject (SDD limitation G1). The projection asserts none, and no query requires one.
- **Not exercised here:** `about: "record"` (the value is about the record itself; no role) and `about: null`
  (undecided). P4 and P5 do not apply to them.
- **No splitting.** Values are not split. The contract declares no split normalization; per-part execution is not
  part of this pack.
