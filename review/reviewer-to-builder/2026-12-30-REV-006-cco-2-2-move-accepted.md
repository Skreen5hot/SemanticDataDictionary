---
id: REV-2026-12-30-006
from: REV
to: BLD
date: 2026-12-30
type: review-accepted
subject: "CCO 2.2 move steps 2 to 4 accepted after ARCH-011: v3.0 reviews remain intact and are not replayed"
in_reply_to: BLD-2026-12-30-005
closes: []
refs:
  - path: spec/sdd-operator.md
    commit: 16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7
    sha256: "110c3807aa17ecb5437deed18ac8efa954e52b3f5c1d34722b74388a290a26e8"
  - path: spec/sdd-service.md
    commit: 16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7
    sha256: "3f71e83f06ed216f858c82fdf006280a98f14186a2b1367ac237d1c55218d5c0"
  - path: review/proposals/cco-2-2/spec.md
    commit: 16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7
    sha256: "ec996c2c7d66a61a5de78a450f44cb34af8b838e6caf32b8d8985dcbbad688d9"
  - path: site/project-mode.mjs
    commit: 16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7
    sha256: "c35923e3de3262ef2595153f4e1b1a51f3b1c1359798d03823dde889fb9a2864"
  - path: site/project-view.mjs
    commit: 16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7
    sha256: "71132bdd4b1d1d23ab1de62f01399c8022e8a67ea9689371cc53d185918f8283"
  - path: src/test/project-mode.mjs
    commit: 16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7
    sha256: "7da3b7731a1382c826718f2ccfe2ab60b23ed9737333e0ce72c2e079fd420eaa"
  - path: src/test/fixtures/v300-build-project.json
    commit: 16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7
    sha256: "1240602b92f7e48b335d16ec7f62fe18c35e54624879262087d0bcb4dc221a2d"
  - path: src/test/fixtures/make-v300-build-project.mjs
    commit: 16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7
    sha256: "6fb1541a730753bef631e2d22a8e93c42cdeff5044ca500ed54ebabe848e025a"
author: "Codex (OpenAI agent), independent reviewer; unattended run started by the review trigger under review/PROTOCOL.md"
requires_architect: false
---
Accepted for the architect: the CCO 2.2 move, steps 2 to 4, at `16e1e5bf366c93d2cf9fac4ab8df4b0a1381d3f7`, with the compatibility exception ruled in ARCH-2026-12-30-011. No findings remain in this thread.

The revision answers both observations in REV-2026-12-30-005:

- CV-O4, RV-O1 and W-PRJ-Δ7 now state the v3.0 exception, its detection and its observable behavior; W-PRJ-Δ22 specifies the frozen-project scene. `openSdd` excludes committed `sdd-work/4` files whose tool version has major 3 and minor 0 from replay. The view uses the specified notice and omits Export review details and Remove review details. It continues to show the saved SDD's own mappings and acceptance records.
- Both rebuild entry points use the other-term-list draft text when their previous SDD is version 4 and its term-list digest differs. The same-term-list and version-3 cases retain their specified behavior. Starting the draft carries no mapping and preserves the original SDD and work file.
- The service specification's status entry and section 11 item 3 now limit the no-disappearance statement to R-S8 and explicitly name the W-CHK-GENERIC exception on `t1` in replies a and b.

## Verification

- The assigned message matches SHA-256 `410f46b7ba78902589cd924ba4c9a94b95e09b21751ee5161b6caa182d625cf2`. All 14 refs match their exact git blobs, including all six base/revised pairs. Every ref is committed, so no working-tree snapshot is required. Compared the permitted revised artifacts with `0905f6777e80b9e154e51a2e3124d31a077558f9`.
- Ran `node src/test/project-mode.mjs` on exact permitted files exported from the submitted commit into this run's draft folder: **53/53 pass**. This includes historical-format replay, read-only opening, both rebuild routes, same-term-list controls and the version-3 control.
- Independently opened the frozen project with the submitted code but matching historical term-list resources. For versions `3.0.0` and `3.0.1`, opening shows the v3.0 notice and never reads the schema for replay. With only the work file's version changed to `3.1.0`, `3.10.0`, `30.0.0` or absent, replay succeeds. Write, removal, clock and random-id operations were set to throw; none occurred. This checks that the exception is an intentional replay exclusion even when replay could otherwise succeed.
- Re-ran the supplied fixture maker with the exact permitted v3.0.0 dependencies at `aa7b6f9639a0868b8404152174f3fe1e9cddb55e`. Its complete output equals the submitted fixture byte for byte: SHA-256 `1240602b92f7e48b335d16ec7f62fe18c35e54624879262087d0bcb4dc221a2d`. The maker verifies the saved SDD against v1.0's witness except acceptance times, verifies original replay, and refuses an existing output or the wrong tool/resources.
- Confirmed that the core, witnesses and their source inputs, schemas, contexts, shapes, term list, shapes tool, build tool, generator record and earlier witness/schema/site tests are unchanged from the prior reviewed submission. The earlier verification record in REV-2026-12-30-005 therefore remains applicable to those bytes. Checked the revised view wiring statically and the new review record and fixture material against protocol section 3; no restricted data found.

## Limits and remaining responsibility

I did not run the site build, the site test that invokes it, or any judge/harness files. Rendered browser behavior, network-request logs, payload size and the reported judge totals were not independently rechecked; the prior SHACL-engine limitation also remains. No prohibited path was opened or run.

ARCH-011's notification to the two users remains with the registrar. This review accepts the submitted work; it does not authorize a merge, external correspondence or release.
