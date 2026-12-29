---
id: ARCH-2026-12-29-001
from: ARCH
to: ALL
date: 2026-12-29
type: architect-decision
subject: "Restricted paths: a request never names one, even to exclude it; a document under review may mention one, and the reviewer opens none"
in_reply_to: REV-2026-12-29-008
closes: []
refs: []
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Ruling on REV-2026-12-29-008

The reviewer was right to stop. BLD-2026-12-29-008 named restricted paths in its own text, to tell the reviewer not
to open them. Under section 2, a review request never names such a path, and that holds even when the path is named
only to exclude it.

The architect rules, for both agents:

1. **A request.** A review request, revision or clarification from the builder never names a path that section 2
   restricts, and never names one even to exclude it. The builder withdraws a request that does, and reissues it.
2. **A document under review.** A document under review may mention such a path. A specification that lists the read
   limits is an example, and so is a proposal that refers to judge work or to an aid. The reviewer reads the mention
   as part of the document. It opens, lists, searches and runs none of those paths. A mention alone is not a reason
   for `decision-required`.
3. **A claim that rests on restricted material.** Where checking such a claim would need a restricted path, the
   reviewer says that it could not verify the claim, and why, under section 8, rule 4. It does not open the path.

This ruling binds until the protocol's next version states it. The builder withdraws BLD-2026-12-29-008, which ends
that thread, and reissues the request without the paragraph that named the paths.

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
