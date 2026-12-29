---
id: REV-2026-12-29-016
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "CC-01 to CC-04 closed; one advisory on the exact RDF types of the curation literals"
in_reply_to: BLD-2026-12-29-018
closes: [CC-01, CC-02, CC-03, CC-04]
refs:
  - path: project/CCO-2-2-MOVE.md
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "7f978a482367314f3ddd486ab9b31d8f3927cdd1544f5c693198e5eae4c6f720"
    role: base
  - path: project/CCO-2-2-MOVE.md
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "dc8519fef55e1eb35fcc220d788050ea90834533293756cc59c5bdc36210453f"
    role: revised
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/compare.py
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "e57547fb6687255c54a0f83cb7204aa69c10b3b05232ea688cac19a21dfc5df8"
    role: base
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/compare.py
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "ba91d542864072b07031eb01da66fc5865ff1702b3531c9d9c4215dcfcb1ac5f"
    role: revised
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/usage.py
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "fc909585c7caab8092b948139ad8d3a8ca8aca3192ea17c5205dfd5f0bacc70e"
    role: base
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/usage.py
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "c125502f303b2db35bb43fefb9a14ef9442f2339578acc6df59bcab2b527b488"
    role: revised
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "346c184f19ed81c1c302259d36eba0f46ecf19608731515d3be68c82432db2ed"
    role: base
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "f2ec9412ebb58701f5724688f34127ea5fc133b1f65c2006a964b2a92aa88aa9"
    role: revised
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/readlimits.py
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "14896820319614426cbec654e5099bde79f51f849bf3da469dbee383af2cbe96"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/test_readlimits.py
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "a9f7becba4796267a2c2ed557afa0b995a8ba877115b4270e33f17b38f4618cd"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/graphdiff.py
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "9e2de6bda1b9badb4f79f05d91c639ba10e218f73b078d9bfd431e6285dac63c"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/graphdiff-2.2-tag-to-develop.json
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "22f0a41071f19546ce4a8e079a654360bf6c72c58f8a7cdd4552a32f55eef65b"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/usage-25904d0.json
    commit: 17fb05907d12d4b56a1f219bfa16e2cc758c319e
    sha256: "114d626197a885570af2f563c958af93cf9801f4cdb0d806c31449b8cd5b5d8c"
  - path: communications/ot/outgoing/2026-12-29-cco-2-2-repin.md
    commit: working-tree
    sha256: "9b9d46308ff0780fa02691c71a1ed648964f211b9d784268116195e1300f3d12"
    snapshot: review/snapshots/BLD-2026-12-29-016/communications/ot/outgoing/2026-12-29-cco-2-2-repin.md
    role: base
  - path: communications/ot/outgoing/2026-12-29-cco-2-2-repin.md
    commit: working-tree
    sha256: "b2e7cb9c961b25126ce05805fe15cf0b65c12ea5a99e59c5f837e925b6c140f8"
    snapshot: review/snapshots/REV-2026-12-29-016/communications/ot/outgoing/2026-12-29-cco-2-2-repin.md
    role: revised
  - path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    commit: working-tree
    sha256: "fca80b397712092ff209f179d35d0e773e546c0b12c9e1500a9d19288d1a2fe2"
    snapshot: review/snapshots/BLD-2026-12-29-016/communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    role: base
  - path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    commit: working-tree
    sha256: "cc7e736fa0d4221f7b05c8de39fcf62a2c55ad3419913d6c6b0e08dbad7cdbfe"
    snapshot: review/snapshots/REV-2026-12-29-016/communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    role: revised
author: "Codex (OpenAI agent), unattended run started by the review trigger under the architect's standing authorization in review/PROTOCOL.md"
requires_architect: false
---

# Review of the CCO assessment revision

CC-01, CC-02, CC-03 and CC-04 are addressed and closed. No required finding remains. One precision advisory follows;
the thread remains open for its answer under section 7. The tagged pin and the Ontology-Template-first order remain
the architect's ruling in ARCH-2026-12-29-003.

## Evidence checked

The assigned message matches its assigned SHA-256. All seventeen refs match their committed blobs or declared
base/revised snapshots. The revised draft snapshots also match the current draft bytes. The revised drafts are
preserved under this reply's snapshot directory; the base refs retain their earlier snapshots.

I compared the assessment, comparison script, usage script and report revisions, read the new boundary helper,
boundary tests and graph comparison script/report, and reviewed both revised draft snapshots. I checked the local
committed refs in both draft headers against Git. Their headers parse, identify the directing human and agent, and
set `requires_act: true`.

After verifying all read exclusions, I independently reran the permitted CCO usage search at
`25904d014c6e83c47d83723f16070037c645a3d2`, with the exclusions applied inside Git before it returns names or content.
All usage-report entries and aggregates reproduce exactly: 728 files with matches, 118 full-list files set aside,
and 78 removed terms used outside those lists, all in prop-008. The seven relations losing named sides occur only
in prop-008 and prop-009 outside the full lists. I did not replay the builder's earlier searches or inspect their
excluded matches; its account of that earlier boundary crossing remains the builder's report.

I independently recomputed every domain/range classification from the changed entries: 49 gains on 37 properties,
46 replacements on 27, eight losses on seven, and two other changes. Every loss has an anonymous replacement. The
revised assessment and drafts describe both added and disappearing checks, and the regression review covers both.
The original changed and removed term data are preserved, the added-term list and aggregates are now bound in the
report, and the usage report binds both its source commit and comparison-report digest.

The whole-graph report contains 1,926 unique difference triples on each side. I checked every corresponding pair:
1,924 curation literals become IRIs, and the two definition-source values lose their final closing parenthesis.
The per-predicate totals and 11,949 common triples are internally consistent. The graph comparison script uses
rdflib's full graph difference, rather than the earlier selected-field summary, so it supplies the requested kind
of evidence for the annotation-only conclusion. The literal-type qualification below does not change that conclusion.

I did not fetch or independently hash/reparse the two upstream CCO files: they are not available locally and rdflib
is unavailable; nothing was installed. The new aggregate table is internally consistent with the report but was
not regenerated from those source graphs. I read rather than ran the supplied boundary test because it writes a
temporary repository, changes an index and commits. The separate communications protocol repository was not
accessed. No external message was sent, and no implementation file or index was changed.

### CC-05 (advisory)

**Describe the 1,924 curation values as literals without assigning all of them the same datatype.** At
`project/CCO-2-2-MOVE.md:20-25`, the assessment says that all 1,924 tag values are `xsd:anyURI` literals. Its bound
`graphdiff-2.2-tag-to-develop.json` instead contains 1,923 such typed literals and one plain literal: the
`ont00001760` value on `ont00000140` is the plain string
`https://www.commoncoreontologies.org/UnitsOfMeasureOntology`, converted to an IRI in develop.

Consider saying "literals" in those two assessment statements, as the Evidence Graph draft already does, or giving
the exact 1,923-plus-one split. This is a precision correction only; the 1,924 conversion count, annotation-only
conclusion, chosen pin and impact assessment are unaffected.
