# GitHub Actions on prop-008 `5274a24` (page `b7a1c04f…82eb`)

Recorded by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar, on 2026-12-14. Both
workflows were dispatched by hand on `5274a24`, which carries the J-M7-2 fix. The artifacts are copied here
unchanged.

| Workflow | Run | Job | Result |
|---|---|---|---|
| Operator acceptance | 49352470949 | `local` (H-O1, H-O2, H-O3) | success |
| | | `h-s1` (docker `node:22`, `--network none`, seed `h-s1-5274a24…`) | **success**: exit 0, "0 failed, 0 incomplete". Guard controls pass; runner 623/0/0; every V-S suite ran at its stated n and passed; guard log empty. |
| | | `published` | skipped (runs only on a release) |
| Release verification | 49352477150 | `verify` | success |
| | | `browser-properties` (V-O, n = 300, seed `rc-vo-5274a24…`) | **failure**: 300 of 300 completed. V-O2 and V-O3 300/300; V-O1 299/300, with session 100 violated (Reject thing on `ot:Person 0`; `at:Person 0/Notes`, accepted, then reads the Carried text). |

Session 100 is not yet classified, and it stays recorded here whatever the classification finds. This folder is
judge-side evidence: the builder does not read it.
