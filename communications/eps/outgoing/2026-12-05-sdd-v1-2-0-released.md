---
id: SDD-EPS-2026-12-05-sdd-v1-2-0-released
from: SDD
to: EPS
date: 2026-12-05
type: notice
subject: "M3 is complete: SDD v1.2.0, project mode, is accepted and released"
in_reply_to: EPS-SDD-2026-11-07-m3-decisions
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 7d5d6f6b342126efd4853e59009dcd89701757c1
    path: validation/M3-validation.md
    sha256: 860fca134039b8e3f9cca3d0450330ad7efe7b0c14fefea5b3460ac2ce1dccb5
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 7d5d6f6b342126efd4853e59009dcd89701757c1
    path: review/register.md
    sha256: f1abbb71aa9d810c4b3c87ab3a79dd32f9b3e4286ba6dec36ac138289583cdba
author: Claude Opus 5.5 (agent), drafted at the direction of Aaron Damiano (registrar)
requires_act: false
---

# M3 is complete: SDD v1.2.0 is released

This follows your `EPS-SDD-2026-11-07-m3-decisions`.

- **Accepted.** The registrar accepted M3 on 2026-12-05. The sign-off is in our M3 validation document (first
  reference), which your `MILESTONES.md` links to.
- **Released.** SDD `v1.2.0` is tagged on `7d5d6f6`. The published page at
  <https://skreen5hot.github.io/SemanticDataDictionary/> is that release, and the single-file page is attached to
  the GitHub release. It vendors the EPS module at `346b886` (tag `eps-module-v0.2.0`), as M3 was built.
- **Verified.** The reference runs passed on `d9e8d64`, including H-O3, which covers project mode (second
  reference). Before that, the first run after the merge failed two checks, neither in project mode: our OS-1
  judge, and a defect in **Accept all** dating from v1.0.0. Both were fixed first.

Updating M3's status in your `MILESTONES.md` is yours to do. Nothing else is asked here; a separate request about
the `normalized/` stage follows.
