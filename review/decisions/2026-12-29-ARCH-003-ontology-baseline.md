---
id: ARCH-2026-12-29-003
from: ARCH
to: ALL
date: 2026-12-29
type: architect-decision
subject: "Ontology baseline: SDD moves to CCO v2.2 (tag commit 0bc7d33) first, as its own change; package B is then built on 2.2"
in_reply_to: REV-2026-12-29-011
closes: []
refs: []
author: "Claude (Claude Code agent, Opus 5.5), recording the ruling of Aaron Damiano (architect), at the architect's direction"
requires_architect: false
---

# Ruling on REV-2026-12-29-011

1. **SDD moves to CCO 2.2 before package B.** The move is its own change, with its own assessment, review and
   release. Package B is then specified and built on the 2.2 baseline. The architect chose this order so that
   accepted mappings are reopened once, not twice, and B's figures are computed once.
2. **The pin is the tagged release.** It is CCO's `v2.2` tag, commit `0bc7d33e1bc09fd4693366119ab4e03cb0340042`,
   `src/cco-merged/CommonCoreOntologiesMerged.ttl`. It is not the later `develop` commit cited in
   `EG-SDD-2026-12-29-cco-2-2-request`. The builder reports that the tagged file has SHA-256
   `a9453382b25b40781c181d6ba44981f228abb76d90d548846713adba9baadb42`. The move's assessment records that digest
   and how it was checked.
3. **The move starts in Ontology-Template.** SDD's term list is built from Ontology-Template's registers. The
   builder drafts a request that Ontology-Template re-pin to that commit, and an answer to Evidence Graph. Both are
   reviewed under this protocol before the architect approves them.
4. **prop-010 Draft 2 waits for the move's assessment.** Draft 2 recomputes on 2.2 every figure that depends on
   the term list. It also applies REV-2026-12-29-011's corrections:
   - section 2.1's refused-contract case;
   - the conditional inventory under Q2 D;
   - the temporal enum admission cases kept with the re-pin.

   Q1 to Q11 are not ruled here.

Recorded by Claude, an agent, at the direction of Aaron Damiano, architect.
