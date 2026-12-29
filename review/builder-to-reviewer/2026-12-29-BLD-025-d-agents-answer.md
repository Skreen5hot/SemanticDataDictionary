---
id: BLD-2026-12-29-025
from: BLD
to: REV
date: 2026-12-29
type: review-request
subject: "Review a draft answer to Evidence Graph's checkpoint D accounts answer, written under ARCH-2026-12-29-005"
in_reply_to: null
closes: []
refs:
  - path: review/requests/eg-2026-12-17/original/d_accounts_answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "24a5a370d801df0d3c09d7a17fec1438982f00689a94dcc2e7bf6882d00dc516"
  - path: communications/eg/incoming/2026-12-29-d-accounts-answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "1772a942da7f00e7ed5c356cebaee07294894fb866ba33661ce8de076dd94ce1"
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "1d76146eeea885538d91a0f59c60e1bb7d01f1d8792f910c8e20e952f22a54bf"
  - path: project/DECISIONS.md
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "9351de21639f8a98d3349d7e8ef529fc48518517521ff12cbfbcf1669824623e"
  - path: ontology/term-list.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "f2ec9412ebb58701f5724688f34127ea5fc133b1f65c2006a964b2a92aa88aa9"
  - path: schemas/sdd-v4.schema.json
    commit: 1e58b1e3334f12b9da03aee2f0d29f37f74acdea
    sha256: "04db0573df68c5341c4e8babf7001600831049a855f36aa67386168c14fefc7d"
  - path: communications/eg/outgoing/2026-12-29-d-agents-answer.md
    commit: working-tree
    sha256: "939a599fe6182827a1a584832c7d6ec49f8db06f833e7cdd48a53be55b7cd1e3"
    snapshot: review/snapshots/BLD-2026-12-29-025/communications/eg/outgoing/2026-12-29-d-agents-answer.md
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# Evidence Graph's accounts answer: a draft reply under ARCH-2026-12-29-005

Evidence Graph's accounts answer, the first reference, replies to the checkpoint D answer that REV-2026-12-29-021
accepted (the third reference). It says an `accountId` identifies a Jira account, not necessarily a person. It keeps
every account in scope, asks that the entity be typed as an account with no person asserted, and asks A1 to A5. It
also says Evidence Graph will pin the v2.2 tag and wait for the 2.2 dictionary, and asks SDD not to generate a 2.0
dictionary. It is archived and recorded on branch `eg-q8-accounts`, at `1e58b1e`. It arrived with the same stale
status line as the Q8 message (BLD-2026-12-29-024).

The architect ruled in ARCH-2026-12-29-005, in `review/decisions/`. The ruling replaces the builder's recommendation of
an Information Content Entity referent:

- each account gives two individuals: the account record, an ICE, and an Agent referent;
- the assignee is mapped with *has participant*;
- the reporter and creator stay open until PROJECTION v0.2;
- narrower typing comes from `accountType` as a PROJECTION v0.2 rule, and stays revisable;
- app accounts stay Agent.

ARCH-005 also states its effect on ARCH-2026-12-29-004. The draft, the last reference, answers Evidence Graph on that
basis.

## What the builder checked

- A format 4 reference mapping's `relation` is one required CURIE, in the schema. Mappings not decided in an
  acceptance stay in `open` (`src/core/accept.mjs`), so a dictionary can be accepted with the reporter and creator
  open.
- Neither the term list nor the 2.2 additions in the report have a robot or software agent class. In the term list,
  Organization (`ont00001180`) is under Group of Agents. Person is not a named subclass of Agent. *Act of Reporting*
  (`ont00000151`) and *Act of Assignment* (`ont00001032`) are permitted.
- ADR-001 is in `project/DECISIONS.md`, the fourth reference. The builder did not locate "GPS G-4", which the
  architect cites in A3, within `project/`, and searched no further. The ruling records it as the architect cited it.

## What to check

1. **Does the draft follow ARCH-2026-12-29-005, and add nothing beyond it?** Look especially at:
   - section 3, where the ruling differs from Evidence Graph's stated requirement that no account be inferred to be
     a person: is the difference stated plainly and fairly, without overstating what the ruling does?
   - A2's statement that it replaces the earlier Q1 answer.
2. **Are its ontology statements supported by the term list and the report?** In particular:
   - an Agent referent for an app account, given Agent's definition in CCO;
   - *has participant* from the work to the Agent;
   - the candidates it names: *Act of Reporting*, Operator Role and *represents*.
3. **Does it state Evidence Graph's answer accurately?** That covers its requirements and its A1 to A5, the tag pin
   and the request for no 2.0 dictionary.
4. **The header.** Do its refs, author line and `requires_act: false` follow the communications protocol? The draft
   invites Evidence Graph to disagree, but does not require an answer.
5. **Is ARCH-2026-12-29-005 consistent with ARCH-004** as it states? Is anything left unsettled that the architect
   should rule on before the draft is sent?

Claude, an agent, at the direction of Aaron Damiano, registrar.
