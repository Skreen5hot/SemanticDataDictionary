---
id: EG-SDD-2026-12-21-nsc-companion-request
from: EG
to: SDD
date: 2026-12-21
type: notice
subject: "Forwarded companion request to NSC for coordinated source-contract enhancements"
in_reply_to: EG-SDD-2026-12-21-enhancement-request
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 03f3b90311125490e07a512cc25578e2aee466b3
    path: review/requests/eg-2026-12-17/original/nsc_enhancement_request.md
    sha256: b0768ccd8755d2b1b1a4dd62e16543e5947353f0c5e3f49408c78400ff6ab55f
source:
  repo: Skreen5hot/SemanticDataDictionary
  commit: 03f3b90311125490e07a512cc25578e2aee466b3
  path: review/requests/eg-2026-12-17/original/nsc_enhancement_request.md
  sha256: b0768ccd8755d2b1b1a4dd62e16543e5947353f0c5e3f49408c78400ff6ab55f
author: "Evidence Graph (supplied original); receiving record by Codex, an OpenAI agent, at Aaron Damiano's direction"
requires_act: false
---
id: EG-NSC-REQ-2026-12-17-v0.2
companion: EG-SDD-REQ-2026-12-17-v0.2
from: Evidence Graph
to: NSC (NSC spec / NSC-VAL and NSC-GEN)
date: 2026-12-17
type: request
status: final (ready to send)
subject: "Extend NSC: chained derivations, identities and references from derived parts, multiple identity sources, same-observation and cross-contract references"
requires_act: true

# Enhancement request: extend the NSC contract

This request is self-contained. Everything needed to reproduce it is in this document (§3 and Appendices A-C) or in public repositories you already maintain. All examples are synthetic.

## 1. Our need

We turn heterogeneous sources into RDF and a lossless property graph, keeping the original evidence, source identity and provenance. We rely on **one authoritative NSC per source**, consumed downstream by SDD.

We built a source-neutral NSC executor that handles source structures NSC 1.0 can't express. We'd like those structures in the **authoritative** contract, not in a private dialect and not as a second, reduced NSC per source.

Division of responsibility (unchanged):
- **NSC** describes source structure, identity, derivation and references.
- **SDD** interprets the information: referents, ontology relations, validation and human acceptance. It's covered by the companion request `EG-SDD-REQ-2026-12-17-v0.2`.

## 2. Requested changes

Examples refer to the two synthetic fixtures in Appendices A and B.

### R1: Chained derivations (required)

Let an attribute declare an ordered list of derivations, where each consumes either the original value or the results of an **earlier** derivation (`input`).

```json
"derivations": [
  { "id": "credit-parts", "version": "1", "kind": "split", "separator": ";" },
  { "id": "author-name", "version": "1", "kind": "prefix-before", "separator": " (", "input": "credit-parts" }
]
```

`"Ada Byron (ed.); Alan Turing"` -> parts `"Ada Byron (ed.)"`, `" Alan Turing"` -> names `"Ada Byron"`, `" Alan Turing"`.

Acceptance:
- A forward or unknown `input` is a contract error.
- Rule id, version and part position are kept at every step.
- The original value can always be recovered.
- Order is deterministic.
- No implicit trimming or case change (the leading space in `" Alan Turing"` is kept).

### R2: Identity from derived parts (required)

Let an identity be established by **each valid final part** of a declared derivation, never by the whole value.

Acceptance:
- Each valid part is its own identity.
- Repeated parts group to one identity, keeping every observation.
- Empty parts never establish an identity.
- Entities with missing identity follow a declared policy (quarantine or error).
- Identity assurance stays explicit.

### R3: References from derived parts (required)

```json
"value": { "kind": "reference", "targetEntity": "subject", "derivation": "subject-code" }
```

One reference is made per valid final part. In Appendix A, `"QA76.9 - Data structures||TJ211"` gives references to `QA76.9` (part 0) and `TJ211` (part 2). The empty middle part gives none.

Acceptance:
- Part positions and the full derivation chain are kept on every reference.
- Empty intermediate parts make no reference.
- An unresolved target (`TJ211` isn't in the subject index) stays distinct from an absent source value (R5).

### R4: Multiple identity sources (required)

Let one entity type receive identities from several declared sources. In Appendix B, `agent` identities come from a `member` column **and** from each part of a `stewards` column.

Acceptance:
- Sources are declared explicitly.
- Each source's attributes attach only to identities that source established.
- Observations stay traceable to their source.
- Merging happens only on exact identity value; conflicting observations are kept.
- Designation-level assurance isn't silently strengthened.

### R5: Absence on derived references (required, narrowed)

NSC 1.0 already has `absencePolicy` (`missing`, `null`, `emptyString`, `emptyArray`) and the `no-value` action. Please specify how it applies to derived values and references.

Acceptance:
- An absent original value gives exactly **one** absent outcome per declared reference.
- No target is fabricated.
- Derived and non-derived references behave alike.
- Absent and unresolved stay distinguishable.

### R6: Same-observation references (required)

Let a reference target the entity established by the **same source observation**, without inventing a source column. In Appendix B, a row-scoped `act` refers to the row-scoped `duty` of the same row.

```json
{ "id": "ref-duty", "value": { "kind": "reference", "targetEntity": "duty", "resolution": "same-observation" } }
```

Acceptance:
- Both identities stay independently declared.
- The reference keeps the observation's provenance.
- A target that isn't observation-scoped is a contract error.

### R7: References to an entity in another contract (required)

Let `value.targetEntity` name an entity in another contract, pinned by identity and content. The string form keeps today's meaning (same contract).

```json
"value": {
  "kind": "reference",
  "targetEntity": { "contract": { "contractId": "<target contractId>", "sha256": "<target contract SHA-256>" }, "entity": "customer" }
}
```

Suggested validator rules:
- Check the shape, and that the target entity exists when the target contract is supplied; values don't need resolving.
- Reuse the existing unresolved-reference rules (`failOnUnresolvedReference`, quarantine).
- A missing target contract gives an actionable diagnostic.
- The reference never implies identity equivalence.

### R8: Composite-key matching (required)

```json
"match": [
  { "source": { "locator": { "kind": "column", "column": "Account Number" } }, "targetComponent": "account-number" },
  { "source": { "locator": { "kind": "column", "column": "Line Code" } }, "targetComponent": "line-code" }
]
```

If `match` is absent, the target's single identity component is used. Please confirm that composite identity (more than one entry in `identity.components`) is fully supported for entities that other contracts reference. Without it, one adopter fell back to a synthetic row id.

Acceptance:
- Component names and order are explicit.
- Serialization is deterministic (R10).
- Missing components follow the declared policy.

### R9: NSC-GEN accepts caller-declared references (required)

NSC-GEN rightly doesn't infer keys or joins. We ask that a caller can **declare** them, as `EntityDeclaration` does:

```ts
interface ReferenceDeclaration {
  attribute: string;
  target: { contractId: string; sha256: string; entity: string };
  match?: { attribute: string; targetComponent: string }[];
}
```

Acceptance:
- The declaration is written as an R7/R8 reference and recorded as a declared decision.
- **The output is identical to the equivalent hand-written contract.**

### R10: Canonical identity serialization (clarification)

Please state normatively how identity values are serialized and compared:
- component order
- string form
- whitespace (we preserve it)
- case
- number-to-string conversion
- null handling
- hash input

Acceptance: independent implementations produce identical identity representations.

### R11: One column read by more than one attribute (required)

A source column has exactly **one owning attribute**, on the entity the value names. The same column may also be read by **structural references** on other entities. For example, a project-key column is owned by the project entity and also read by a team's reference to that project.

Acceptance:
- One owning attribute per original column can be declared.
- Other readers are marked as references, not owners.
- Original locations and derivation provenance are kept.

(Ensuring downstream semantics don't rewrite ownership is SDD's job; see the companion request, SDD-R4.)

## 3. How to reproduce the evidence

### 3.1 The current NSC 1.0 validator rejects these constructs

You need: Node.js 20 or later, and a checkout of **SemanticDataDictionary** at commit `ebad494295dad9532a35b53b6ba4160a4d8373f9`. It vendors the NSC validator from `SkreenShot/nsc` commit `44494fb902e335f47b29c8000bf7e4229604b69b` (`nsc-validator/1.0.0`, schema `1.0-draft.3`), which is byte-identical to NSC-GEN's copy.

1. Save Appendix C as `check-nsc.mjs` in the SDD checkout root.
2. Save Appendix A's contract as `library-nsc.json` and Appendix B's as `group-nsc.json`.
3. Run `node check-nsc.mjs library-nsc.json`, then `node check-nsc.mjs group-nsc.json`.

Expected:

| Contract | Result | Diagnostics | Conformance gaps (our side) | NSC 1.0 capability gaps (this request) |
|---|---|---|---|---|
| Appendix A | `valid=false level=1`, 0 object types | 113 | 101 | 12 |
| Appendix B | `valid=false level=1`, 0 object types | 172 | 151 | 21 |

**What we are, and aren't, asking for.** The conformance gaps are things NSC 1.0 already defines that our fixtures omit for brevity: id format, `name`, `discoveryStatus`, `locator.language` / `confidence`, the four absence keys, reference `containment` / `cardinality`, and header fields. **We aren't asking NSC to change for those**, and we'll conform.

The capability gaps are the constructs NSC 1.0 has no place for, reported as:

| Diagnostic (path) | Construct | Request |
|---|---|---|
| additional properties at `/entities/#/attributes/#` | `derivations` | R1 |
| additional properties at `/entities/#/attributes/#/value` | `value.derivation`, `value.resolution` | R3, R6 |
| additional properties at `/entities/#/identity` | `identity.sources`, a per-entity missing-identity policy | R4, R2 |
| allowed values at `/entities/#/identity/strategy` | strategies `designation-only`, `observation-scoped` | R2 (question 1) |
| `components` required / at least 1 item | identities from declared sources only, or per observation | R2, R4, R6 |
| `source` required at `/entities/#/attributes/#` | a reference with no source locator | R6 |

(A control we ran ourselves, not reproducible by you: a contract produced by NSC-GEN passes the same reader with `valid=true level=2`, readiness `ready`. So the reader and harness are sound.)

### 3.2 The capabilities work as specified

Appendices A and B give the input data and the exact expected output of our executor (a source-neutral reference implementation, with no source-specific rules). Any implementation of R1-R6 should produce the same identities, references, positions and quarantines. We'd welcome these as candidate NSC-VAL fixtures.

We also exercised the same executor, unchanged, on a real flat-file source of several thousand rows. On that source:
- every original cell was preserved exactly once
- every derived reference was checked against its own source row, owner, target and full derivation chain
- every empty derived-reference cell produced one absent outcome and no target
- replay was byte-identical

That data can't be shared. The synthetic fixtures cover each capability.

## 4. Backward compatibility

Please preserve:
- existing NSC 1.0 contracts and locators
- `direct`, `composite`, `observation` and `provisional` behaviour
- the string form of `targetEntity`
- existing absence and provenance semantics
- current NSC-GEN and NSC-VAL regressions

We'd welcome your versioning and migration proposal.

## 5. Proposed acceptance

1. **R1-R5:** Appendix A's identities, references and absences match its expected table.
2. **R2-R6:** Appendix B's identities, references, quarantines and diagnostics match its expected table.
3. **R7/R8:** contracts X and Y, where X's reference to Y resolves for every row, one missing key follows the declared policy, and a two-component composite key resolves.
4. **No regression:** a same-contract string `targetEntity` validates as today.
5. **R9:** NSC-GEN output is identical to the hand-written equivalent.
6. **R10:** two implementations serialize the same identities identically, including edge whitespace.

**Negative tests:**
- a derivation `input` naming a later or unknown rule
- an attribute claimed by two identity sources
- an empty part producing an identity or reference
- a reference resolved to the wrong target
- a missing target contract
- a same-observation reference to a non-observation-scoped entity
- an unsupported contract version

## 6. Requested deliverables

- Proposed schema changes and versioning.
- NSC-GEN and NSC-VAL impact.
- A backward-compatibility strategy.
- Acceptance fixtures (Appendices A and B, or your equivalents).
- A coordination plan with SDD, which pins the validator.
- An estimate and dependencies.

## 7. Not requested

- No inference of keys, joins or equivalence.
- No identity merging across sources.
- No semantic or ontology decisions in NSC.
- No new ontology terms.
- No implementation-specific fields.
- No second NSC.
- No change to the locator language: NSC's `rows`/`column` locators are correct, and our fixtures use JSONPath only because our executor reads it. We'll align with NSC.

## 8. Questions

1. Do `designation-only` (grouped by a name, lower assurance) and `observation-scoped` (one identity per observation, no components) map to `provisional` and `observation`, or do they need new values?
2. Where should a per-entity missing-identity policy (quarantine) sit, relative to the existing validation policy?
3. R7: pin the target by `contractId` alone or with SHA-256? We recommend both.
4. R8: does `match` belong under `value` or with the target's `identity`?
5. Which NSC-VAL version would carry this, and is it compatible with D21?

---

## Appendix A: library catalogue (nested JSON)

**Source data**

```json
{
  "catalogue": {
    "books": [
      {"isbn": "978-0001", "title": "Graphs", "subjects": "QA166 - Graph theory|QA76.9 - Data structures", "authors": "Ada Byron (ed.); Alan Turing"},
      {"isbn": "978-0002", "title": "Machines", "subjects": "QA76.9 - Data structures||TJ211", "authors": "Alan Turing"},
      {"isbn": "978-0003", "title": "Untitled", "subjects": "", "authors": ""},
      {"isbn": "978-0004", "title": "Graphs 2e", "subjects": "QA166 - Graph theory", "authors": " Ada Byron"},
      {"isbn": "978-0001", "title": "Graphs (reprint)", "subjects": "QA166 - Graph theory", "authors": "Ada Byron"}
    ],
    "subjectIndex": [
      {"code": "QA166", "label": "Graph theory"},
      {"code": "QA76.9", "label": "Data structures"}
    ]
  }
}
```

**Contract** (our executor's notation; NSC 1.0 conformance fields omitted, see §3.1)

```json
{
  "version": "demo-library-nsc/1-synthetic",
  "source": {},
  "collections": [
    {"id": "book-rows", "entity": "book", "locator": {"expression": "$.catalogue.books[*]"}},
    {"id": "author-credits", "entity": "author", "locator": {"expression": "$.catalogue.books[*]"}},
    {"id": "subject-index", "entity": "subject", "locator": {"expression": "$.catalogue.subjectIndex[*]"}}
  ],
  "entities": [
    {
      "id": "book",
      "identity": {"strategy": "direct", "components": ["isbn"], "collisionPolicy": "report", "missingPolicy": "quarantine"},
      "attributes": [
        {"id": "isbn", "source": {"locator": {"expression": "$.isbn"}}},
        {"id": "title", "source": {"locator": {"expression": "$.title"}}},
        {
          "id": "ref-subjects",
          "source": {"locator": {"expression": "$.subjects"}},
          "absence": {"empty": "no-value"},
          "derivations": [
            {"id": "subject-entries", "version": "1", "kind": "split", "separator": "|"},
            {"id": "subject-code", "version": "1", "kind": "prefix-before", "separator": " - ", "input": "subject-entries"}
          ],
          "value": {"kind": "reference", "targetEntity": "subject", "derivation": "subject-code"}
        },
        {
          "id": "ref-authors",
          "source": {"locator": {"expression": "$.authors"}},
          "absence": {"empty": "no-value"},
          "derivations": [
            {"id": "credit-parts", "version": "1", "kind": "split", "separator": ";"},
            {"id": "author-name", "version": "1", "kind": "prefix-before", "separator": " (", "input": "credit-parts"}
          ],
          "value": {"kind": "reference", "targetEntity": "author", "derivation": "author-name"}
        }
      ]
    },
    {
      "id": "author",
      "identity": {
        "strategy": "designation-only", "collisionPolicy": "report", "missingPolicy": "quarantine",
        "sources": [{"id": "book-credits", "components": ["credit"], "derivation": "author-name", "attributes": ["credit"]}]
      },
      "attributes": [
        {
          "id": "credit",
          "source": {"locator": {"expression": "$.authors"}},
          "absence": {"empty": "no-value"},
          "derivations": [
            {"id": "credit-parts", "version": "1", "kind": "split", "separator": ";"},
            {"id": "author-name", "version": "1", "kind": "prefix-before", "separator": " (", "input": "credit-parts"}
          ]
        }
      ]
    },
    {
      "id": "subject",
      "identity": {"strategy": "designation-only", "collisionPolicy": "report", "missingPolicy": "quarantine"},
      "attributes": [
        {"id": "code", "source": {"locator": {"expression": "$.code"}}},
        {"id": "label", "source": {"locator": {"expression": "$.label"}}}
      ]
    }
  ]
}
```

**Expected result**

| Entity | Identities (exact strings) | Notes |
|---|---|---|
| book | `978-0001` (books 0 and 4), `978-0002`, `978-0003`, `978-0004` | `978-0001` is a collision under `report`: both titles kept, one warning |
| author | `Ada Byron` (books 0 and 4), ` Ada Byron` (book 3), `Alan Turing` (book 1), ` Alan Turing` (book 0) | leading spaces kept; no merge. Book 2 (empty) quarantined |
| subject | `QA166`, `QA76.9` | from the index |

| Reference | Book | Target | Status | Part chain |
|---|---|---|---|---|
| ref-subjects | 0 | `QA166` | resolved | [0, 0] |
| ref-subjects | 0 | `QA76.9` | resolved | [1, 0] |
| ref-subjects | 1 | `QA76.9` | resolved | [0, 0] |
| ref-subjects | 1 | `TJ211` | **unresolved** | [2, 0] (empty part 1 skipped, positions not renumbered) |
| ref-subjects | 2 | none | **absent** (empty cell) | none |
| ref-subjects | 3, 4 | `QA166` | resolved | [0, 0] |
| ref-authors | 0 | `Ada Byron` | resolved | [0, 0] |
| ref-authors | 0 | `Alan Turing` | resolved | [1, 0] |
| ref-authors | 1 | `Alan Turing` | resolved | [0, 0] |
| ref-authors | 2 | none | **absent** (empty cell) | none |
| ref-authors | 3 | ` Ada Byron` | resolved | [0, 0] |
| ref-authors | 4 | `Ada Byron` | resolved | [0, 0] |

No reference has an empty-string target.

## Appendix B: group roster (flat rows)

**Source data**

```json
{"rows": [
  {"g": "01", "label": "One", "items": "AB - Alpha\nCD - Gamma\n\nEF", "stewards": "Kai/ Lee", "member": "Kai", "note": "n1", "duty": "lead"},
  {"g": "01", "label": "Uno", "items": "AB - Alpha", "stewards": "Kai", "member": "Lee", "note": "n2", "duty": "x"},
  {"g": "", "label": "None", "items": "", "stewards": "", "member": "", "note": "", "duty": ""},
  {"g": "02", "label": "Two", "items": "ZZ - Zeta", "stewards": "Ghost", "member": "Kai", "note": "n3", "duty": "y"}
]}
```

**Contract** (our executor's notation; NSC 1.0 conformance fields omitted)

```json
{
  "source": {},
  "collections": [
    {"id": "group-rows", "entity": "group", "locator": {"expression": "$.rows[*]"}},
    {"id": "item-rows", "entity": "item", "locator": {"expression": "$.rows[*]"}},
    {"id": "agent-rows", "entity": "agent", "locator": {"expression": "$.rows[*]"}},
    {"id": "act-rows", "entity": "act", "locator": {"expression": "$.rows[*]"}},
    {"id": "duty-rows", "entity": "duty", "locator": {"expression": "$.rows[*]"}}
  ],
  "entities": [
    {
      "id": "group",
      "identity": {"strategy": "direct", "components": ["gid"], "collisionPolicy": "report", "missingPolicy": "quarantine"},
      "attributes": [
        {"id": "gid", "source": {"locator": {"expression": "$.g"}}},
        {"id": "label", "source": {"locator": {"expression": "$.label"}}},
        {"id": "ref-items", "source": {"locator": {"expression": "$.items"}}, "absence": {"empty": "no-value"},
          "derivations": [{"id": "lines", "version": "1", "kind": "split", "separator": "\n"},
                          {"id": "code", "version": "2", "kind": "prefix-before", "separator": " - ", "input": "lines"}],
          "value": {"kind": "reference", "targetEntity": "item", "derivation": "code"}},
        {"id": "ref-stewards", "source": {"locator": {"expression": "$.stewards"}}, "absence": {"empty": "no-value"},
          "derivations": [{"id": "slash", "version": "1", "kind": "split", "separator": "/"}],
          "value": {"kind": "reference", "targetEntity": "agent", "derivation": "slash"}}
      ]
    },
    {
      "id": "item",
      "identity": {"strategy": "designation-only", "collisionPolicy": "report", "missingPolicy": "quarantine",
        "sources": [{"id": "item-lines", "components": ["item-code"], "derivation": "code", "attributes": ["item-code"]}]},
      "attributes": [
        {"id": "item-code", "source": {"locator": {"expression": "$.items"}}, "absence": {"empty": "no-value"},
          "derivations": [{"id": "lines", "version": "1", "kind": "split", "separator": "\n"},
                          {"id": "code", "version": "2", "kind": "prefix-before", "separator": " - ", "input": "lines"}]},
        {"id": "ref-duty", "value": {"kind": "reference", "targetEntity": "duty", "resolution": "same-observation"}}
      ]
    },
    {
      "id": "agent",
      "identity": {"strategy": "designation-only", "collisionPolicy": "report", "missingPolicy": "quarantine",
        "sources": [{"id": "members", "components": ["member-name"], "attributes": ["member-name", "member-note"]},
                    {"id": "stewards", "components": ["steward-cell"], "derivation": "slash", "attributes": ["steward-cell"]}]},
      "attributes": [
        {"id": "member-name", "source": {"locator": {"expression": "$.member"}}},
        {"id": "member-note", "source": {"locator": {"expression": "$.note"}}},
        {"id": "steward-cell", "source": {"locator": {"expression": "$.stewards"}},
          "derivations": [{"id": "slash", "version": "1", "kind": "split", "separator": "/"}]}
      ]
    },
    {
      "id": "act",
      "identity": {"strategy": "observation-scoped", "components": [], "collisionPolicy": "report"},
      "attributes": [
        {"id": "ref-group", "source": {"locator": {"expression": "$.g"}}, "absence": {"empty": "no-value"},
          "value": {"kind": "reference", "targetEntity": "group"}},
        {"id": "ref-duty", "value": {"kind": "reference", "targetEntity": "duty", "resolution": "same-observation"}}
      ]
    },
    {
      "id": "duty",
      "identity": {"strategy": "observation-scoped", "components": [], "collisionPolicy": "report"},
      "attributes": [
        {"id": "duty-name", "source": {"locator": {"expression": "$.duty"}}}
      ]
    }
  ]
}
```

**Expected result**

| Entity | Identities | Notes |
|---|---|---|
| group | `01` (rows 0, 1), `02` | `01` collision under `report` (labels and parts differ; all kept). Row 2 quarantined |
| item | `AB` (rows 0, 1), `CD`, `EF`, `ZZ` | one per parsed line; the empty line in row 0 makes none; row 2 quarantined |
| agent | `Kai` (sources `members` and `stewards`), `Lee` (`members`), ` Lee` (`stewards`), `Ghost` (`stewards`) | `member-note` attaches only to `members` identities: `Kai` -> n1, n3; `Lee` -> n2. One collision warning, on `member-note` only. Row 2 quarantined once per source |
| act, duty | one per row (4 each) | observation-scoped |

| Reference | Row | Target | Status | Part chain |
|---|---|---|---|---|
| ref-items | 0 | `AB`, `CD`, `EF` | resolved | [0,0], [1,0], [3,0] |
| ref-items | 1 | `AB` | resolved | [0,0] |
| ref-items | 3 | `ZZ` | resolved | [0,0] |
| ref-stewards | 0 | `Kai`, ` Lee` | resolved | [0], [1] |
| ref-stewards | 1 | `Kai` | resolved | [0] |
| ref-stewards | 3 | `Ghost` | resolved | [0] |
| ref-group | 0, 1 / 3 | `01` / `02` | resolved | none |
| ref-group | 2 | none | **absent** | none |
| ref-duty | 0-3 | the same row's `duty` | resolved (same-observation) | none |

## Appendix C: `check-nsc.mjs`

Runs SDD's own NSC reader. Save it in the root of a `SemanticDataDictionary` checkout.

```js
// Usage (from an SDD checkout root): node check-nsc.mjs path/to/contract.json
import { readFileSync } from 'node:fs';
import { readContract } from './src/core/nsc.mjs';
import { NSCValidator } from './vendor/nsc/src/nsc-validator.mjs';
const bytes = new Uint8Array(readFileSync(process.argv[2]));
const r = NSCValidator.validate(bytes, { maxLevel: 2 });
const inv = readContract(bytes);
const groups = {};
for (const d of r.diagnostics) { const k = d.message + ' @ ' + d.path.replace(/\/\d+/g, '/#'); groups[k] = (groups[k] || 0) + 1; }
console.log(`valid=${r.valid} level=${r.levelReached} diagnostics=${r.diagnostics.length} objectTypes=${inv.objectTypes.length} attributes=${inv.attributes.length}`);
for (const [k, n] of Object.entries(groups).sort((a, b) => b[1] - a[1])) console.log(String(n).padStart(4), k);
```