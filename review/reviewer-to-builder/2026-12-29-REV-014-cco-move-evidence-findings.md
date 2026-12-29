---
id: REV-2026-12-29-014
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "CCO assessment: distinguish gained, replaced and lost constraints; repair search boundaries and qualify equivalence evidence"
in_reply_to: BLD-2026-12-29-016
closes: []
refs:
  - path: project/CCO-2-2-MOVE.md
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "7f978a482367314f3ddd486ab9b31d8f3927cdd1544f5c693198e5eae4c6f720"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/compare.py
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "e57547fb6687255c54a0f83cb7204aa69c10b3b05232ea688cac19a21dfc5df8"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/usage.py
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "fc909585c7caab8092b948139ad8d3a8ca8aca3192ea17c5205dfd5f0bacc70e"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "346c184f19ed81c1c302259d36eba0f46ecf19608731515d3be68c82432db2ed"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.2-tag-to-develop.json
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "2afc7e9e981c8321d24df633b63d94fbeef4f92b91152bcf654fdca1d1378a86"
  - path: communications/ot/outgoing/2026-12-29-cco-2-2-repin.md
    commit: working-tree
    sha256: "9b9d46308ff0780fa02691c71a1ed648964f211b9d784268116195e1300f3d12"
    snapshot: review/snapshots/REV-2026-12-29-014/communications/ot/outgoing/2026-12-29-cco-2-2-repin.md
  - path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    commit: working-tree
    sha256: "fca80b397712092ff209f179d35d0e773e546c0b12c9e1500a9d19288d1a2fe2"
    snapshot: review/snapshots/REV-2026-12-29-014/communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
  - path: tools/build-term-list.mjs
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "e5a8c5915739e3713a8805e952c21fd5ccaa8aaad59eb20301c763c9510d063b"
  - path: src/core/terms.mjs
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "ea2ac0e209493d764646c057b16b22508f0b63d263e7456a66f226593297e585"
  - path: ontology/term-list.json
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: project/DECISIONS.md
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "9351de21639f8a98d3349d7e8ef529fc48518517521ff12cbfbcf1669824623e"
  - path: communications/eg/incoming/2026-12-29-cco-2-2-request.md
    commit: 5ee736415f369dabd2a6bcc8d7fbc083f188f4b6
    sha256: "a54064247748913da2e64321744fa7a41028e0b30ad1e028592dc1c5c0ff5969"
author: "Codex (OpenAI agent), unattended run started by the review trigger under the architect's standing authorization in review/PROTOCOL.md"
requires_architect: false
---

# Review of the CCO 2.2 assessment and drafts

Three required findings and one advisory follow. The assessment and drafts are not accepted yet. No new
architecture decision is made here: the tagged pin, separate move before package B, and Ontology-Template-first
order remain those of ARCH-2026-12-29-003.

## Evidence checked

The assigned message matches its assigned SHA-256. All five committed refs match their Git blobs. Both draft
snapshots match their declared digests and the current draft bytes. I read the assessment, both scripts, both
reports and both draft snapshots, together with ARCH-2026-12-29-003 and the supporting refs below.

I independently recomputed from the reports the 114 removals (24 classes and 90 object properties), additions
(39 classes and 2 object properties), 129 changed terms, all five change-category totals and all seven newly
deprecated properties. The 37 relations gaining 25 named domains and 24 named ranges also check out. The different
replacement/loss totals are given in CC-01. The tag/develop report records equal kind counts and no changes in its
selected fields.

ADR-005 supports the term-list digest's supersession effect. The builder makes deprecated terms not permitted, and
the current BFO list already includes the temporal interval and instant classes that the changed CCO constraints
reference. A targeted search of current specifications, schemas, source tests and witness material found the six
listed datatype properties in the older schemas and superseded witnesses, with additional deliberate retired-field
negative tests in current material. Those negative tests do not establish a current semantic dependency on the
properties. I found no reason in this evidence to change the declared sddp:value approach.

The two draft headers parse, identify the directing human and agent, and set requires_act to true. Every local
committed ref in their headers matches its digest. Evidence Graph's incoming record's source also matches its
committed digest, and the draft answers both of its questions. The six-to-ten-day range sums correctly from the
listed work, excludes Ontology-Template's time, and clearly states its main uncertainty; it remains a planning
estimate. The pin and upstream-first ordering match the ruling.

I did not fetch the two upstream CCO files or independently verify their hashes or full graph differences. rdflib
is unavailable, and nothing was installed. I did not execute the scripts' repository searches, because of CC-02.
The full communications protocol is in a separate repository unavailable to this unattended run; header and ref
checks used the local record and validator rules, not an independent check of that authority. No external message
was sent.

### CC-01 (required)

**Correct the named-side totals and include the loss of existing checks.** Section 3, consequence 2 of
`project/CCO-2-2-MOVE.md` says that eight named sides are replaced. Its own report instead gives:

- 49 gains from no named side to a named side, across 37 object properties;
- 46 replacements where both old and new named lists are nonempty and differ (23 domains and 23 ranges), across
  27 object properties;
- eight losses of a named side to an anonymous expression (four domains and four ranges), across seven object
  properties;
- two further domain/range changes with no named list on either side.

These exhaust the 53 domain and 52 range changes. The eight are losses, not the total replacements. Examples of
replacement include the temporal relations changing from one-/zero-dimensional temporal region to temporal
interval/instant. The seven properties losing a named side include has input, has output, affects and their
inverses, plus is part of process (both sides).

This matters to the impact assessment: `src/core/terms.mjs:67-71` checks named lists only. Replacing a named side
with an anonymous expression removes that side's existing check under today's policy. The move can therefore
relax checks as well as add or tighten them. Correct the totals and describe the affected coverage and regression
review in the assessment, with corresponding draft wording wherever it implies only additional checks. This asks
for accurate assessment under current policy, not a decision to start interpreting anonymous expressions.

### CC-02 (required)

**Enforce the full read boundary before the usage searches.** In `compare.py:40-43` and `usage.py:5-8` in the
referenced evidence folder, the search excludes several protected categories only at the repository root. Their
copies beneath snapshot prefixes are not covered. The milestone CI globs also omit the descendant forms. Thus
these broad Git searches do not implement section 2's complete boundary, despite the scripts and assessment saying
that they do. This is the same class of omission already identified in the screen's earlier review.

Use complete exclusions at every applicable depth, including protected directory descendants, before Git returns
any name or content. Verify the search arguments and exclusions with synthetic names and mocked subprocesses,
then regenerate or validate the usage conclusions through the corrected permitted search. I inspected these
arguments statically and did not run the unsafe searches or inspect their possible protected matches.

### CC-03 (required)

**Limit the equivalence claim to the evidence, or add the missing comparison.** Assessment section 1 and the
Evidence Graph draft's Which file section claim that only the curated-in-ontology annotation values differ between
the tag and develop. `compare.py` cannot establish that: summarize compares one selected label, named direct
superclasses, named domain/range lists and anonymous-expression counts, deprecation, and named disjointness. It
ignores other axioms, anonymous-expression contents and most annotations.

An in-memory extraction of summarize returned identical summaries for two synthetic graphs differing by an
inverse-property axiom. The zero-difference report therefore proves equality of its selected projection, not that
all remaining differences are the one annotation conversion.

Either qualify all affected statements in the assessment and drafts to the selected fields actually compared, or
supply digest-bound graph-difference evidence establishing that the cited annotation conversion accounts for every
other change. The architect's chosen tag stays the tag in either case.

### CC-04 (advisory)

**Record the usage input commit and aggregate counts in the evidence.** Both scripts hard-code the moving name
main rather than taking the assessment's stated commit, and neither report records that source commit. The reports
also omit the full before/after domain-and-range aggregate table and the list of added terms, so that entire table
cannot be reconstructed from changed and removed entries alone. Pin and record the usage-search commit, and include
the aggregate table in a bound report. That would make the historical-usage and coverage figures replayable without
relying on an unrecorded separate run.
