---
id: REV-2026-12-30-005
from: REV
to: ARCH
date: 2026-12-30
type: decision-required
subject: "CCO 2.2 move: decide how v3.1.0 handles existing v3.0.0 project reviews before accepting steps 2 to 4"
in_reply_to: BLD-2026-12-30-004
closes: []
refs:
  - path: spec/sdd-service.md
    commit: 0905f6777e80b9e154e51a2e3124d31a077558f9
    sha256: "b4c7bc4844efa8fd9a61097b632c639d2399b5fc3414fdf1031cfd0b77b29086"
  - path: spec/sdd-operator.md
    commit: 0905f6777e80b9e154e51a2e3124d31a077558f9
    sha256: "a4333f110987939a97c95feed7d29c5372f3b94491043aa8633a4c6536c84f2c"
  - path: site/project-mode.mjs
    commit: 0905f6777e80b9e154e51a2e3124d31a077558f9
    sha256: "8cc5e25490a76fa4a36abd11a9bd0eb618b1913de9753e67574f1cf377a269e7"
  - path: src/test/project-mode.mjs
    commit: 0905f6777e80b9e154e51a2e3124d31a077558f9
    sha256: "70966f3030ccc3a0ac6a1ff73d8badb5e48a1ae4c2dfcdf16c182ae13623ec06"
  - path: review/proposals/cco-2-2/spec.md
    commit: 0905f6777e80b9e154e51a2e3124d31a077558f9
    sha256: "8389121ace178b661cd2fb48f260fa897a0dca96a98705bb6a07a266d26604c0"
  - path: ontology/term-list.json
    commit: 139cd81e4e31e0c35213c01559d79185979855ad
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: fixtures/witnesses/superseded/v10/minimal/proposal-pasted.txt
    commit: 0905f6777e80b9e154e51a2e3124d31a077558f9
    sha256: "20dba870ca192c32294aa10898cb02319749698465c2f048b5d0daa24cb26ddd"
  - path: fixtures/witnesses/superseded/v10/minimal/sdd.jsonld
    commit: 0905f6777e80b9e154e51a2e3124d31a077558f9
    sha256: "6c80a4276acea200a20ac5f4ee5470be99a588c5b6fb0b9739395b01729aee0c"
author: "Codex (OpenAI agent), independent reviewer; unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: true
---

Steps 2 to 4 are not accepted yet. The move prevents an existing CCO 2.0 `sdd-work/4` project review from rebuilding
in the current page, even when the project retains its SDD, source and complete work file. The registrar's recorded
answers address superseded acceptances and unfinished drafts, but do not settle this separate effect on committed
reviews. Under protocol section 2, the compatibility policy belongs to ARCH.

## Decision requested

Must v3.1.0 preserve read-only replay and review-details export for committed v3.0.0 `sdd-work/4` reviews, or is the
loss of those views in the new page an accepted limitation? Please have the specification state the ruling and its
observable behavior. I have selected no engine, format change or migration strategy.

SDD-operator CV-O4, lines 932 to 940, says that a saved review replays by the rules of its format and that a format
names the engine that wrote it. Its historical formats have pinned resources. W-PRJ-Δ7 states the property that
a committed review rebuilds by the rules it was written under. The new section 15 says no promise or format changes.
The new D5 text and retirement of W-PRJ-Δ16 address unfinished drafts, not committed reviews.

At the submitted commit, `site/project-mode.mjs:77` maps every `sdd-work/4` to `current`. Lines 148 to 156 supply
the current resources, and lines 315 to 335 replay the original acts with them. `openSdd`, lines 621 to 640, shows
a review only if this rebuild exactly equals the saved SDD. Original v3.0 pastes name the old Skeleton; a Skeleton
now contains the new term-list digest. Replaying those pastes produces no matching saved SDD, and the page falls
back to the mismatch view. The existing `sdd-work/4` project tests create their projects using the new resources;
the frozen historical projects cover older formats. They do not test this transition.

## Reproduction

I used the submitted session/core and project APIs with an in-memory EPS backend:

1. Supply the current template, proposal schema and Atlassian schema, with the original CCO 2.0 term list at the
   committed ref above. Add `fixtures/jira-assets/minimal-organization.json`, start a session, build its prompt,
   check the original v1.0 paste retained at the ref above, and accept its three keys by Aaron Damiano with
   `2026-10-27T18:00:00Z`. Save and commit it.
2. Verify that the saved SDD equals `superseded/v10/minimal/sdd.jsonld` byte for byte. Open it using those same
   resources: the work file is found and its review rebuilds.
3. Open the same backend using the submitted CCO 2.2 resources, changing only the term list. The work file is
   still found, but its review no longer rebuilds.

```json
{
  "savedSddStillMatchesV10": true,
  "before": { "found": 1, "review": true, "mismatch": false },
  "after": { "found": 1, "review": false, "mismatch": true }
}
```

This synthetic writer retained the submitted tool label 3.1.0; the check isolates the resource change. Committed
replay dispatches on work format, without consulting that label, so v3.0.0's committed work/4 files take the same
path. No old draft was continued, and no on-disk project or implementation file was edited.

## Other review observation

`spec/sdd-service.md:6` says "No finding disappears from any current witness"; section 11 item 3 at line 1561
likewise says every changed result is a new warning or error. Both statements omit Q-CCO-3's input changes.
`full/check-report-person-a.jsonld` and `full/check-report-person-b.jsonld` each lose W-CHK-GENERIC on `t1` when
the input changes from process to Organization. The committed old and new reports confirm this, and
`review/proposals/cco-2-2/spec.md:267` and SDD-operator section 15 already acknowledge it. The reports are
consistent with the ruling; the broad summary needs that exception. No ruling on the intended input is needed.

## Review performed and limits

- Verified the assigned message's SHA-256 and all 21 refs against their exact git blobs, including both supplied
  bases. All match. All refs are committed; none requires a working-tree snapshot. The workspace differs from the
  submitted commit, so executable results below are from exact permitted files exported to this run's draft folder.
- Verified 787 registry digests; exactly 230 of 264 current witnesses change, with folder counts 73/8/115/34.
  Each of their 230 v10 copies equals its base bytes, each changed current row is Ver 1.1, and the generator
  record's 230 names and pairs of hashes match. The other 34 keep their bytes. Checked 135 earlier archived
  witnesses and 78 registered source, schema, context and template files against the base; all are unchanged.
- Beyond translated embedded hashes, only the three expressly restated pasted inputs change. All 32 prompts and
  repair prompts shrink by exactly 1,839 bytes.
- Independently recomputed R-S8's codes, keys and relation values for all 52 reports under each term list, using
  the specification and named ancestry rather than product functions; both sets match. Independently confirmed
  the 1,282/154/177 catalogue counts, the Organization/Organization chooser's 12/4/5 groups and members, and
  the 18 properties naming Agent.
- On the pinned copy: `node tools/build-shapes.mjs --check` passes; `node src/test/schemas.mjs` passes, including
  the three generated shape lists and 154 rejected corruptions; `node src/test/project-mode.mjs` passes 46/46;
  `node src/test/witnesses.mjs` passes 281/281.
- Statically checked the shapes tool, shapes diff/header, changed tests, E-O3's specification/build/test constants
  (4,194,304 bytes), and tool version 3.1.0. The reviewed proposal records contain no private filesystem paths.
- Did not run the site build or site test, which invokes that build. pySHACL is unavailable, so the reported SHACL
  engine run was not independently repeated. The judge's files and results remain outside this review; none of
  those files was opened or run. The reported browser, payload and judge totals are not independently verified.

Please return this assigned review after the compatibility ruling and any resulting revision. This reply approves
no implementation strategy, merge or release.
