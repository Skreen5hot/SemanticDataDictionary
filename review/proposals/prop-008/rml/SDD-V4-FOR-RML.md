# SDD version 4: what changes for an RML consumer

**For:** the team that maintains an RML implementation reading SDDs (the projection of a source into RDF).
**From:** SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar).
**Status:** for assessment before the SDD v4 format is final (prop-008 §3.7). Nothing here changes what RML does
until that team decides it.

## In short

SDD v3.0.0 writes `sddVersion` 4. A version-4 SDD still says, for each line of a source, what record it is and what
information class its values are. It adds one thing: **which real-world thing each value is about.** It lists those
things once, each with a class, and points each attribute at one of them. Nothing is removed from the mapping of a
line, so a consumer that reads only today's fields keeps working once it accepts the new version and context.

What it does not do:
- **It does not identify individuals.** A thing is a *kind* of thing in the schema, such as "the maintainer of a
  team's applications". It never says that a particular person or record has been found. Deciding which node a value
  belongs to, row by row, stays with the consumer.
- **It does not resolve references.** Two things are never asserted to be the same individual.

## What changed in the file

| | Version 3 (`sddVersion` 3) | Version 4 (`sddVersion` 4) |
|---|---|---|
| `@context` | `…/context/sdd-v2.jsonld` | `…/context/sdd-v3.jsonld`. It makes a thing's `class` an IRI by a property-scoped term; every other term is as in v2 |
| Top level | `mappings`, `open`, `retired` | Adds **`things`** and **`retiredThings`** |
| A type mapping | `recordClass`, `referentClass` | Unchanged. The type's own key is also the key of a thing, its **referent**, whose `class` equals the type's `referentClass` |
| An attribute mapping | `iceClass`, `datatype`, `nullEquivalents` | Adds **`about`**, **`role`** and **`relation`** |
| Reference and containment mappings | `relation` | Unchanged |

**A thing** (`things[]`):
- `key`: stable across reruns. A type's referent has the type's key. A thing behind columns has `th:` plus its first
  evidence key (for example `th:att:#/Maintainer`), and may take a `#2` suffix.
- `class`: an ontology class from the pinned term list.
- `label` and `rationale`: what it is, in words.
- `evidence`: the slot keys it was found from.
- `splitFrom`: the thing it was split from, or `null`.
- `provenance` and `acceptance`: who accepted it, and on what checked reply.
- `confirmation`: set only for a thing classed as information content, which a person must confirm they assessed.

**On each attribute:**
- **`about`** says which thing the value is about. It is one of:
  - **the owning type's key:** the value is about the record's own referent, as every attribute implicitly was in v3;
  - **another thing's key:** the value is about a different thing, such as a column naming a maintainer;
  - **`"record"`:** the value is about the record itself, such as its own identifier or when it was last changed;
  - **`null`:** the reply did not say, and the person accepted that.
- **`role`** is said of that thing:
  - `designates`: the value names or identifies it;
  - `describes`: the value states a quality, measure or other fact about it;
  - `prescribes`: the value states what should be done with it.
  It is `null` exactly when `about` is `"record"` or `null`.
- **`relation`** is an object property from the owning type's referent to the thing the attribute is about, or
  `null`. A person alone chooses it, from candidates the term list admits. It may be `null` even when `about` names
  another thing.

**`retiredThings`** keeps the things that are no longer used, with their last acceptance. A retired key is never
reused for another thing.

## What it may mean for a projection (for your assessment)

These are the readings an RML consumer would have to decide on. SDD does not prescribe them.

1. **One subject or several.** In v3 a row projects one subject, the record's referent. In v4, attributes about
   another thing point at a second kind of node in the same row, for example the maintainer behind a `Maintainer`
   column. Does RML mint a node for each such thing per row, and how is its IRI formed? The thing's `key` is stable,
   but it names a kind, not an individual.
2. **Linking them.** When `relation` is given, it is the property from the row's referent node to that thing's node.
   When it is `null`, the SDD makes no claim about how they are linked.
3. **`designates`.** A designating value is an identifier or name *of* the thing, under the attribute's `iceClass`. A
   consumer that already projects identifiers as information content entities can attach them to the thing's node
   instead of the record's referent.
4. **`"record"` and `null`.** `"record"` values belong to the record (the information content entity). `null`
   values have no stated subject; projecting them as before (about the referent) would assume what the reviewer left
   open.
5. **Information-content things.** A thing classed as information content (for example, the software a record
   lists) is allowed when the source supports that reading. Its `confirmation` records that a person assessed its
   evidence, not that an individual was identified.

## Examples (public fixtures)

Each version-4 SDD below was issued by the independent reference generator from the public fixtures. Its version-3
counterpart is the same witness as released in v2.0.0, kept under `fixtures/witnesses/superseded/v8/`. Both answer
the same source and acts, but their replies were re-issued for v4, so a mapped class can differ between the two.

| Example | Version 4 | Version 3 counterpart | Shows |
|---|---|---|---|
| A two-line organization schema | `minimal/sdd.jsonld` | `superseded/v8/minimal/sdd.jsonld` | The smallest SDD: one thing, the referent |
| An asset schema, 52 lines | `full/sdd.jsonld` | `superseded/v8/full/sdd.jsonld` | Ten referents; an information-content thing with its `confirmation` |
| A flat table from a contract | `nsc/sdd.jsonld` | `superseded/v8/nsc/sdd.jsonld` | A contract source (NSC) |
| Things behind columns | `nsc/sdd-things.jsonld` | (as `nsc/sdd.jsonld`) | Two things behind columns (`th:att:#/App%20Codes`, `th:att:#/Maintainer`); `Maintainer` designates its thing and carries a person-chosen `relation` |
| A split | `full/sdd-split.jsonld` | (as `full/sdd.jsonld`) | `th:at:Hardware/Purchase Date` split from `th:at:Hardware/Purchase Cost` (`splitFrom`) |
| A merge | `minimal/sdd-merged.jsonld` | (as `minimal/sdd.jsonld`) | A thing merged away, kept in `retiredThings` |
| Retired history across saves | `full/sdd-retired-kept.jsonld`, `full/sdd-purchase-restored.jsonld` | (as `full/sdd.jsonld`) | `retired` kept byte-identical across saves, and dropped when its key is a slot again |
| Two record types from one contract | `nsc/sdd-two-entities.jsonld` | `superseded/v8/nsc/sdd-two-entities.jsonld` | Two record types, two referents |

All paths are under `fixtures/witnesses/`. The formats are `schemas/sdd-v4.schema.json` and
`shapes/sdd-v4.shacl.ttl`; the rules are SDD-service v1.0, R-S36 to R-S42 (`spec/sdd-service.md`).

## What we ask

Please read the examples and say, before the format is final:
- whether an RML consumer can project a version-4 SDD as it stands;
- which of the readings above it would take, or which it needs SDD to state;
- whether anything in the format blocks it.

A version-3 SDD stays readable by SDD and is not rewritten. A consumer that does not yet read version 4 can keep
reading version 3 until it does.
