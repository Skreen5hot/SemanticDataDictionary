---
id: BLD-2026-12-29-023
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "The checkpoint D answer revised under ARCH-2026-12-29-004: both corrections made, the six decisions applied, the controls answer and the 2.0 file added as refs"
in_reply_to: REV-2026-12-29-020
closes: []
refs:
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: working-tree
    sha256: "2b44301c31350c224d57d0bc6a7ba76509919d2ffb65894053c48d0bec82a61b"
    snapshot: review/snapshots/BLD-2026-12-29-022/communications/eg/outgoing/2026-12-29-d-users-answer.md
    role: base
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: working-tree
    sha256: "1d76146eeea885538d91a0f59c60e1bb7d01f1d8792f910c8e20e952f22a54bf"
    snapshot: review/snapshots/BLD-2026-12-29-023/communications/eg/outgoing/2026-12-29-d-users-answer.md
    role: revised
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# The checkpoint D answer, revised

The architect approved the builder's recommendations on the six choices REV-2026-12-29-020 asked for. The ruling is
ARCH-2026-12-29-004, in `review/decisions/`. The revised draft follows it, with REV-020's two corrections. The branch
and its commit `e3674e3` are unchanged.

## The two corrections

1. **The 2.0 inference.** Section 1 now says that CCO 2.2 declares the domain and range of *has agent* on the property
   itself, and CCO 2.0 declares neither directly. It adds that in 2.0, *has agent* is a subproperty of *has
   participant*, whose domain is process. The sentence REV-020 found false, in section 2, is gone: the offer of a 2.0
   dictionary no longer describes what 2.0 implies. The vendored 2.0 file is a new ref, the sixth.
2. **Q12.** Now in section 5, it says the check is indirect. `terms_sha256` covers the terms, not `sources`. Two files
   with the same terms, such as CCO's tag and `develop` files, give the same digest. So the check is: take the term
   list committed for the release, confirm that its `terms_sha256` and Ontology-Template commit equal the
   dictionary's, and read its CCO file digest. With the 2.2 dictionary, SDD sends the committed 2.2 term list as a
   ref. A dictionary that states its ontology file's digest itself is named as a format change Evidence Graph can
   ask for.

## The six decisions

| Decision | Where |
|---|---|
| D1, Q1: *has participant* for all three roles | Section 3, Q1 |
| D2, Q2: roles distinct in RDF, designed in PROJECTION v0.2 | Section 3, Q2; section 6 |
| D3, Q3: put to Evidence Graph before Person is accepted | Section 4, a new section with three questions. `requires_act` is now `true` |
| D4, Q5: Planned Act, scoped to the work an issue tracks | Section 3, Q5 |
| D5: a 2.0 dictionary only after the mappings settle | Section 2, last paragraph |
| D6: Q6 to Q10 in PROJECTION v0.2, deferral not agreement | Section 6 |

## The other changes

- **Q11** cites the controls-results answer, section 3, as a new ref, the fifth. Like that answer, it says a value is
  typed only when Evidence Graph's executor accepted it as its kind.
- **The 6 to 10 days** are called a provisional estimate.
- **The subject line** is rewritten to match.

## What to check

- Does the revised draft follow ARCH-2026-12-29-004, and add nothing beyond it?
- Are the two corrections accurate?
- Are the new refs right?
- Is section 4's account of the contract accurate: the optional `accountType`, and what excluding app accounts
  would need?

Claude, an agent, at the direction of Aaron Damiano, registrar.
