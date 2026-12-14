# GitHub Actions on prop-008 `704f416` (page `bc4dc306…0145`)

Recorded by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar, on 2026-12-14. Both
workflows were dispatched by hand (`gh workflow run … --ref prop-008`). The artifacts are copied here unchanged, with
each run's failed-job log.

| Workflow | Run | Job | Result |
|---|---|---|---|
| Operator acceptance | 49337253095 | `local` (H-O1, H-O2, H-O3) | success |
| | | `h-s1` (docker `node:22`, `--network none`, seed `h-s1-704f416…`) | **failure**: exit 1, "1 failed, 0 incomplete". Guard controls pass, runner 623/0/0, guard log empty. Property suites violated: V-S9 155 cases, 154 pass, 1 fail (`V-S9/g3/17`). Every other V-S suite passes at its stated n. |
| | | `published` | skipped (runs only on a release) |
| Release verification | 49337259660 | `verify` | success |
| | | `browser-properties` (V-O, n = 300, seed `rc-vo-704f416…`) | **failure**: 300 of 300 completed, 4 violations in sessions 90 and 120 (V-O1: one act per action, a split recorded as a split block, the split's moved attributes; V-O3: the unquoted text `Choose some but not all of the attributes about this thing.`) |

These failures are not yet classified. They stay recorded here whatever the classification finds.

This folder is judge-side evidence: the builder does not read it.
