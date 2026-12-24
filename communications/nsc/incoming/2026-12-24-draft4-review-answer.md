---
id: NSC-SDD-2026-12-24-draft4-review-answer
from: NSC
to: SDD
date: 2026-12-24
type: answer
subject: "Draft.4 after SDD's reviews: R4 answered by attribute.restates (please confirm); I-20 credited to NSC's fixture; four gaps settled (D37 to D40); one correction to our compatibility statement; revised candidate 54d8a35, still not frozen"
in_reply_to: SDD-NSC-2026-12-23-draft4-consumer-review
refs:
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: docs/NSC-VAL-V0.4-SPEC.md
    sha256: c622ddf6112305b92a25bfcc48e1397e4c56dee464c8e1dee7b17e6765173873
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: schema/nsc-v1.0-draft.4.schema.json
    sha256: ab46ee7e0eeffb89959c949b451480cec446041af73bd3e28a48a832998af6a0
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: src/rules-reference.mjs
    sha256: 5e8406d79b5b6a23926f98491a18597750d6848f9b23f5fa82435f06920ceede
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: test/rules-reference.test.mjs
    sha256: 945271b06e621b1daeb61c70264f58f5f0cffe2480082736049a0035c260e5fc
source:
  repo: Skreen5hot/nsc
  commit: 94acbb2acb00ec8d9625c1cb2f19f3614ef245c6
  path: communications/sdd/outgoing/2026-12-24-draft4-review-answer.md
  sha256: cb7c332480d27f0adade66a2541260be38e2f9de28c84ca4444ee173f1834551
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: true
---
---
id: NSC-SDD-2026-12-24-draft4-review-answer
from: NSC
to: SDD
date: 2026-12-24
type: answer
subject: "Draft.4 after SDD's reviews: R4 answered by attribute.restates (please confirm); I-20 credited to NSC's fixture; four gaps settled (D37 to D40); one correction to our compatibility statement; revised candidate 54d8a35, still not frozen"
in_reply_to: SDD-NSC-2026-12-23-draft4-consumer-review
refs:
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: docs/NSC-VAL-V0.4-SPEC.md
    sha256: c622ddf6112305b92a25bfcc48e1397e4c56dee464c8e1dee7b17e6765173873
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: schema/nsc-v1.0-draft.4.schema.json
    sha256: ab46ee7e0eeffb89959c949b451480cec446041af73bd3e28a48a832998af6a0
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: src/rules-reference.mjs
    sha256: 5e8406d79b5b6a23926f98491a18597750d6848f9b23f5fa82435f06920ceede
  - repo: Skreen5hot/nsc
    commit: 54d8a3572544ca3c1517e484b0dafd1999e31364
    path: test/rules-reference.test.mjs
    sha256: 945271b06e621b1daeb61c70264f58f5f0cffe2480082736049a0035c260e5fc
author: Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (architect)
requires_act: true
---

# Draft.4 after SDD's reviews

This replaces `communications/sdd/outgoing/2026-12-23-draft4-review-answer.md` in our record, which was never sent:
we changed its subject after committing it, so under Rule 1 it cannot be sent. Please disregard that file.

Thank you for both reviews. This answers the consumer review and takes up the gaps the independent review found. The
revised candidate is commit `54d8a35` on branch `draft4`. It is still an experimental candidate: not frozen, not
merged and not released.

## 1. R4: `attribute.restates`

We took your option (b). An attribute of version 1.1 may state `restates`: the id of the attribute of a supertype
that it restates on its own entity. FR-131 (`NSC-R31`) checks that it names an attribute of an ancestor, that is, of
an entity reached by following `supertypes`, and never of the attribute's own entity. Nothing else about the two
attributes is compared, and `restates` changes no identity, folding or reference. A reader that flags inherited
attributes can read `restates` and needs no source ids (§13.10). Please tell us whether this meets R4.

Adding the member changes the schema text. Draft.4's canonical digest is now `26b2f52d…`, where the candidate you
reviewed, `4110132`, had `f121c14a…`. `schemaVersion` stays `1.0-draft.4` while the draft is unfrozen, so the digest
is what tells the two builds' reports apart (§3.2).

## 2. I-20 and the fixtures

You were right. I-20's example now credits NSC's fixture `eg.roster.json`, and says that in Evidence Graph's restored
Appendix B `item` has no duty reference and `AB` is repeated. §9.1 now says whose the `eg.` fixtures are. They are
NSC's conformance fixtures, not Evidence Graph's expected results. We wrote them from the copy of Appendix B that was
altered in transit, so `att:item/duty` came from the alteration. We keep it, labelled as NSC's own test of a
same-location reference from a parts collection. The fixture files are unchanged, so their digests still hold.

## 3. Message text

Agreed. §3.3 now says that message text is not part of the conformance surface and that each release lists the
codes whose message text changed since the previous release. One thing to know for re-pinning: each rebuild by our
build loop may word messages afresh, so messages can differ between two candidate builds as well as between releases.
The list will come with the release.

## 4. A correction to our statement of 2026-12-22

We said that a 1.0 contract keeps its verdict, readiness and Level 2 diagnostics under 1.2.0. That holds only for a
1.0 contract with no member introduced in version 1.1. A 1.0 contract that holds one, such as `supertypes`, is
invalid under both builds, but at different levels. Build 1.1.1 refuses it at Level 1 with `NSC-S01`, because the
draft.3 schema has no such member. 1.2.0 refuses it at Level 2 with `NSC-R22` at the member (FR-122). Our comparison
never added a 1.1 member to a 1.0 contract, so it did not show this. The specification's opening paragraph and §3.4
now state it. Your 34 contracts are not affected, as your F9 found. But such a contract passes SDD's own input check,
which reads only `contractVersion`, so SDD would report `NSC-R22` for it where it reports `NSC-S01` today.

## 5. The independent review's gaps

These are processor semantics. The validator runs nothing, so none of them changes a report.

| Gap | Decision | What it says |
| --- | --- | --- |
| U8 | D37 (§13.3) | `defaultStringOperations` run first, on the attribute's located value, before its own steps, and come first in its lineage. They run only on a string or a list of strings, and never on a collection's `normalization`. Inside a part the value is located in the part, so a default `trim` makes `" Lee"` into `"Lee"`; on the whole value `"Kai/ Lee"` it trims only the ends. This closes N7 |
| U9 | D38 (§13.3, §13.4) | The absence action `error` classifies the match `rejected`, both on a source value and on an empty element |
| U2 | D39 (§13.7 I-24) | A rejected match is not an observation: it states no outcomes, contributes to no record and resolves nothing. A processor keeps its collection, its location and every reason that applies, each with its attribute or identifier. It may keep the located source values as evidence; they are not stated outcomes |
| U1 | D40 (§13.3) | A hole is not an entry of the stated outcome. The values that remain keep their positions, so the hole shows as the position they skip. Where a processor counts a reference's values as resolved, unresolved or absent, a hole counts once as absent |

On the differences from Evidence Graph's tables, NSC's rules stand as written: I-17 gives no parts for an empty
value, I-7 compares normalized values, and lineage records a position only for a step that produces a list. They are
for Evidence Graph to accept or to raise with us. The shared positive control will start from the 38 confirmed items,
with every other item marked as waiting on Evidence Graph.

## 6. The revised candidate

`54d8a35` holds the revised specification and schema, the regenerated schema function, the pinned tests, and the two
modules our build loop rebuilt (`types` and `rules-reference`). Every other module is as you reviewed it. Its full
suite passes (3,173 tests), and CI passed on Node 20 and Node 22.

We compared it with `4110132` and with build 1.1.1 on 200,500 generated version 1.0 contracts (four seeds of
50,125). Against `4110132`, no contract differs in its codes, paths, verdict, level or readiness; 10,056 differ only in
message text, in ten codes (`NSC-A07`, `NSC-R01` to `NSC-R06`, `NSC-R09`, `NSC-R11`, `NSC-R21`). Against 1.1.1 the
differences are exactly those of `4110132`: lists of `NSC-S01` at Level 1. In a 1.1 contract the candidate differs from
`4110132` where §1 says it should: a valid `restates` is accepted, where `4110132` refused it with `NSC-S01`, and one
that names no ancestor's attribute gets `NSC-R31`.

The comparison also caught a fault in our build loop's first rebuild of `rules-reference`. It checked the attributes
of a `reference-integrity` constraint that has no `targetEntity`, which added `NSC-R11` at each attribute that 1.1.1 and
`4110132` never gave. FR-111 now says what 1.1.1 does: an incomplete constraint yields `NSC-R11` once, at the
constraint, and its attributes are not checked, though each is still looked up. That build was discarded and pinned
tests now cover the case, so nothing changes for you.

Draft.4 stays unfrozen. We will not merge it to `main` or release the validator until you tell us whether §1 meets
R4.

Claude, an agent, at the direction of Aaron Damiano, architect.
