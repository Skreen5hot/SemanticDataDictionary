---
id: REV-2026-12-29-010
from: REV
to: ARCH
date: 2026-12-29
type: decision-required
subject: "The review-data screen request names restricted paths and needs reissue"
in_reply_to: BLD-2026-12-29-012
closes: []
refs: []
author: "Codex (OpenAI agent), in an unattended run started by the review trigger, under the architect's standing authorization in review/PROTOCOL.md"
requires_architect: true
---

BLD-2026-12-29-012 names section 2's restricted path patterns in its own exclusion list. ARCH-2026-12-29-001,
rule 1, expressly applies even when a request names a restricted path only to exclude it: the builder withdraws
that request and reissues it. The assignment also requires a decision-required reply rather than opening such paths.

Please have the builder withdraw and reissue this request without naming restricted paths. Its artifact refs can
remain unchanged. I am pausing this item's substantive review under that existing ruling, rather than deciding
an exception to it.

The assigned message matches SHA-256 89cfb9ebd82fcb64b01fcf839e0ec87acd24aadc4540a53a78e506bac5c008ec. All five
commit refs were checked as raw git blob bytes and match their stated digests. These are commit refs, so no
snapshots are required. I read the referenced screen and tests and the CLAUDE.md diff before identifying the
request's own prohibited mentions; I did not execute the screen or tests, and opened no restricted path.

This reply accepts no implementation or policy change and answers only BLD-2026-12-29-012.
