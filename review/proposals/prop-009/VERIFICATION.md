# prop-009: verification evidence for v2.0.0-rc.3

**From:** SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar and product owner).
**For:** the registrar's review before merging `prop-009` and deciding on v2.0.0.
**Branch:** `prop-009` at `9ca9473` plus this record. Nothing is merged to `main`.

## Who did what

The three roles stayed separate. Each worked in its own worktree from the spec text, and I merged their branches.

| Role | Wrote | Did not read |
|---|---|---|
| Generator | `review/proposals/prop-007/aids/gen.cjs` (R-S35 from the spec text); 14 witness files; the registry rows | `src/`, `site/`, `harness/` |
| Judge | `tools/run-witnesses.mjs`, `tools/lib/nsc-spec.mjs` (its own R-S35), `harness/h-o1.mjs`, `h-o3.mjs`, `relay-material.mjs`, `props/` | `src/`, `site/` |
| Builder | `src/core/accept.mjs` (R-S35); `site/`; `vendor/sdd-v2.0.0-rc.2/`; the frozen rc.2 projects; `src/test/` | `harness/`, the generator |
| SDD (me) | the specs (service v0.8.1, operator v0.10), `harness/UI-CONTRACT.md` rows, the mutants, this record | (none) |

## Results on the final tree

| Check | Result |
|---|---|
| `node tools/run-witnesses.mjs` (the judge's) | 283 pass, 0 fail |
| `node harness/h-o1.mjs` (browser scenes, single-file page) | all 38 pass |
| `node harness/h-o2.mjs` (CLI under the network guard) | all 3 pass |
| `node harness/h-o3.mjs` (project mode; a real rc.2 page built from the tag, both frozen projects) | all 10 pass |
| V-S5 (the judge's, full scale; run at `19f2ec5`, whose product is unchanged since) | 200/200; 37 E-ACC-RANGE refusals, each on a key that fails the judge's own R-S35, the first in code-unit order; 660 SDDs written, none fails R-S35 |
| V-O1–V-O3, n = 300 (the judge's; run at `19f2ec5`) | 300/300 each. 30 carried sessions with 124 Reconsider, 30 Keep as carried and 60 Clear decision acts; 486 saves, none fails R-S35; 53 refused saves, each with the key the CLI also names; 948 carried mappings byte-identical; no network request |
| `node src/test/witnesses.mjs`, `schemas.mjs`, `site.mjs`, `project-mode.mjs` (the builder's) | 146/146, PASS, 49/49, 38/38 |
| `registry-check`, `citations`, `oracle-check`, `vendor-check`, `witness-check`, `build-term-list --check` | all ok (313 registry rows, 145 citations) |
| The gap reproduction (`aids/cs6-gap-repro.py`) on rc.3 | both cases now refuse with E-ACC-RANGE |
| The prompt template | unchanged (`c5b95155…`), tested |

**The page:** `dist/index.html`, published as `sdd-v2.0.0-rc.3.html`. It is 1,883,854 bytes, with SHA-256
`e5e3693799e0c607187515360667e8aeeb35648215d1a7cc6340c2f42cc6eec0`. It is larger than rc.2 (1,473,921 bytes) because
it bundles the pinned rc.2 engine. The application version is still 2.0.0, and SDDs are still `sddVersion` 3.

## Historical replay (AC5)

| Frozen project | Written by | What rc.3 does with it |
|---|---|---|
| `src/test/fixtures/m3-build-project.json` | M3 build, `sdd-work/1` | shows its review, by the pinned v1.2.0 engine |
| `src/test/fixtures/rc2-build-project.json` | rc.2 code at `3f7fb69`, before any rc.3 change | 3 committed reviews (a Jira schema, a contract, a carried rerun) rebuild byte for byte; 3 drafts are listed with rc.2's counts; each draft, resumed and saved with no new act, gives the bytes rc.2 saved from it, and its file becomes `sdd-work/3` with its earlier acts unchanged |
| `src/test/fixtures/rc2-gap-project.json` | the `v2.0.0-rc.2` tag's code | a committed review that rc.2 saved although it fails R-S35 (the gap's case A) rebuilds byte for byte by the pinned engine. The current engine would refuse it |

H-O3 compares each of them with what a real rc.2 page, built from the tag, shows.

## Mutants (planted faults; the judge's checks must catch each)

| Mutant | Caught by |
|---|---|
| (a) C-S6 without R-S35 | W-CS6-Δ16, W-CS6-Δ17 (exit 0, want 1) |
| (b) Reconsider does not open the key for Build prompt | W-PRO1-Δ9 to Δ13, and the stale-prompts check |
| (c) a reconsidered type does not bring its containments | W-PRO1-Δ13 |
| (d) Clear decision on a carried item drops the carried record | W-PRO1-Δ12 |
| (e) `sdd-work/2` replayed by the current engine | W-PRJ-Δ7 on `rc2-gap-project.json`. **The first run missed it:** no review in the first frozen project differs between the engines. The second frozen project, with a review that fails R-S35, was added to the spec and the fixtures for this reason |

## Spec changes made during the build, from the agents' findings

- R-S35's key order is code-unit order. R-S1 defines no key order. (Generator)
- R-S35 skips a relation entirely if either connected type has no mapping. (Judge)
- The stale-prompts notice does not appear for a reconsidered key that a validated reply of this session already
  covers. (Judge; rc.3 already behaved so)
- **Accept all N validated** neither counts nor takes a reconsidered item that has no decision. (Judge)
- W-PRO1-Δ13 types "Aaron Damiano", the acceptor W-CS6-Δ18 records. (Judge: the scene and its witness disagreed)
- W-PRJ-Δ7 also replays the rc.2 gap project. (Mutant e)

## For the registrar's review

1. **The fold.** When a save applies decisions grouped by reply, name and time, the R-S17 carry rule can move a
   reconsidered relation that was never decided into `open` at an intermediate step. The saved SDD is never invalid,
   because R-S35 is checked on the whole SDD first, but the move is not an act of the person's. We suggest a later fix:
   check that the saved SDD equals the intended one, and refuse otherwise. (Builder)
2. **The check-report schema for v2.0** (`schemas/check-report-v3.schema.json`) admits only Jira keys for five codes,
   so a report on contract input carrying one of them fails the published schema. The product does not validate
   against it at run time. Fix it in rc.3, or list it as a known limitation? (Found by the prop-008 specification
   work)
3. **The generator lists `open` in skeleton order;** R-S17 and the product sort it. No issued witness depends on the
   difference. This predates prop-009.
4. **The partner did not test rc.3.** Its pilot and save-and-reopen check were on rc.2. rc.3's person check is the
   registrar's, by [`project/RC3-CHECK.md`](../../../project/RC3-CHECK.md) on the public fixtures.
5. **An incident during the build:** the judge's clean-up of its scratch copies emptied the shared
   `harness/node_modules` (test dependencies, not tracked). It was reinstalled from the lock file (`npm ci`), and every
   harness was then run again. No tracked file was affected.
