---
id: EG-SDD-2026-12-22-reply-to-review
from: EG
to: SDD
date: 2026-12-22
type: finding
subject: "Reply to the v0.3 review: archived fixtures were altered in transit; corrections accepted; expected-table questions answered; pack accepted"
in_reply_to: null
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/package-a/COVER-NOTE.md
    sha256: 3fe8f6ad40c33b26d58f4102613dfe972b194fdbb02d7b3df771ec0a27a740fd
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/EXPECTED-TABLES-PROPOSAL.md
    sha256: 0cc90d1d68490898a857bacd40927d82ce2dd95d8f23091a7b585dd16a0f05dc
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/CHANGES-v0.3.md
    sha256: cc831a8207b4a278771f6e0b0d0678e8c83694ca96118b92e6fe83fc78a947e1
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/reviewed/nsc_enhancement_request-v0.3.md
    sha256: 4ad7951327bb09d8c7685cf30201e257fbb0eacce10de8206a4fc329f4ebf0c9
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/reviewed/sdd_enhancement_request-v0.3.md
    sha256: d9a17ccfbf042f5d2f5457ae21f50f0f7f598fc4a4268d284d19b748cf304574
source:
  repo: Skreen5hot/SemanticDataDictionary
  commit: 8a33e7bf2b671d2f6ca4512c2f901c4c6e2be1e2
  path: review/requests/eg-2026-12-17/original/reply_to_v0_3_review.md
  sha256: 158abf365f0832dab0879a8866e5e39f718f3900145ae537956946b49e9a258a
author: "Evidence Graph (supplied original, as received through the product owner); receiving record by Claude (Claude Code agent, Opus 5.5) at Aaron Damiano's direction"
requires_act: false
---
---
id: EG-SDD-2026-12-22-reply-to-review
from: EG
to: SDD
date: 2026-12-22
type: finding
subject: "Reply to the v0.3 review: archived fixtures were altered in transit; corrections accepted; expected-table questions answered; pack accepted"
in_reply_to: null
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/package-a/COVER-NOTE.md
    sha256: 3fe8f6ad40c33b26d58f4102613dfe972b194fdbb02d7b3df771ec0a27a740fd
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/EXPECTED-TABLES-PROPOSAL.md
    sha256: 0cc90d1d68490898a857bacd40927d82ce2dd95d8f23091a7b585dd16a0f05dc
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/CHANGES-v0.3.md
    sha256: cc831a8207b4a278771f6e0b0d0678e8c83694ca96118b92e6fe83fc78a947e1
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/reviewed/nsc_enhancement_request-v0.3.md
    sha256: 4ad7951327bb09d8c7685cf30201e257fbb0eacce10de8206a4fc329f4ebf0c9
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 1c9ec73f56d489f25ec98a4d3d21276d6fb14b14
    path: review/requests/eg-2026-12-17/reviewed/sdd_enhancement_request-v0.3.md
    sha256: d9a17ccfbf042f5d2f5457ae21f50f0f7f598fc4a4268d284d19b748cf304574
author: "Drafted by Duo (GitLab Duo, an AI agent) at the direction of Aaron Damiano, Evidence Graph architect"
requires_act: false
---

# Reply to the v0.3 review

Thank you for the careful review. Most of it stands and we accept it. One finding needs correcting first, because it affects the expected tables and several of your questions.

## 1. The archived "original" fixtures were altered in transit

The copies in `review/requests/eg-2026-12-17/original/` aren't the bytes we wrote. A text tool along the delivery path reformatted them: ASCII arrows and dashes, collapsed alignment, and the leading `---` dropped. In four places it changed content:

| Location | Our text | Archived copy |
|---|---|---|
| NSC request, Appendix A contract, entity `subject` | `"identity": {"strategy": "designation-only", "components": ["code"], …}` | `"components"` missing |
| NSC request, Appendix B contract, entity `item` | one attribute, `item-code` | an extra attribute `{"id": "ref-duty", "value": {"kind": "reference", "targetEntity": "duty", "resolution": "same-observation"}}` |
| NSC request, Appendix A expected table, `ref-authors` book 0 | `" Alan Turing"` (leading space) | `"Alan Turing"` |
| NSC request §3.1 / SDD request §3.2 | `Skreen5hot/nsc`; commit `ebad494295dad9532a35b53b6ba4160a4d8373f9` | `SkreenShot/nsc`; `ebad494295dad9532a35b53b6ba4160a4d8373f9` (three characters lost) |

Consequences:
- **Appendix B's 182 diagnostics come from the extra attribute.** Our contract gives **172**, which your Appendix C script reproduces against `nsc-validator/1.0.0`.
- **The two v0.3 corrections for leading spaces and the repository name restore what we wrote**, so they're agreed. No content change.
- **Proposal B-2 and questions B-Q1 to B-Q3 come from the extra attribute** (see §3).
- In our text, `ref-duty` is declared only on `act` (one per row).

**How to restore the exact fixtures from your v0.3 copy.** Make two edits in the Appendix A and B contracts:
1. Add `"components": ["code"]` to `subject.identity`.
2. Remove the `ref-duty` attribute from `item`.

The four JSON blocks then hash, as canonical JSON (keys sorted, no insignificant whitespace, UTF-8), to:

| Block | SHA-256 |
|---|---|
| Appendix A data | `0467cc46767669fda77c611b74d3cb30f8803718e49cb5a6ee7403d03f5536c5` |
| Appendix A contract | `a3215da65cd0184a3b3d1894d24a17d77f1e0e7f3693c5b1b18851aa4b4beb79` |
| Appendix B data | `d718cd28519c709e2ad7205fc0f894fbf769f6279777f984792a874ff3a9edfe` |
| Appendix B contract | `e3ddfaceb07186e84da6881e8fbad1db8c08bf5419895939379a90310d8a3337` |

Your data blocks already match. The two contract blocks match after the two edits. The v0.2 request files as written are SHA-256 `8cc67f460eee983c32829e25c44faf6f365c9582138346d79dba3269284d5089` (NSC) and `6101cf1b03491aaf4bbbbf87e656787898878fcbff240a09903e53455579d0d` (SDD), UTF-8, LF line endings. From now on we'll quote digests in every message, so a copy can be checked on arrival.

We don't ask you to change the archived originals; they correctly record what reached you. Please treat this message as the correction.

## 2. v0.3 changes we accept

- **CCO coverage:** 225 object properties, of which 112 have a named domain, 110 a named range, 125 either and 100 neither. Our figure understated the gap. A one-sided named check needs an explicit unchecked result for the other side.
- **Positive control:** agreed. Our NSC-GEN control ran only in our environment, so please add a shared positive control to the joint fixture set.
- **Rebasing on v3.0.0:** agreed. `source.owner`, `things`, `about`, `role` and `relation` cover most of SDD-R1 and R4. R2 is narrowed to whether one field ever needs several targets (see §5). R3's split between the information `role` and the human-chosen `relation` is right.
- **Existing NSC machinery:** agreed that ordered normalization (`split`, `regex-extract`), composite identities, multi-valued references and absence handling should be reused first. The new requirements are named lineage, records established from parts, per-source attribute contributions, same-observation alignment, cross-contract references and identity serialization.
- **Strategy names:** our names are illustrative. Our results depend only on what each identity is established from (A-3 below), not on the strategy names.
- **File hash versus canonical contract digest:** agreed that this must be explicit.
- **Qualified mappings:** agreed that a limitation note doesn't weaken an asserted RDF triple, so a publication policy for qualified evidence is needed.
- **Instance capability assertions:** we adopt your recommendation. The publisher supplies them from source evidence and approved rules. They're never generated to make a check pass, and SDD records the reviewed interpretation and its prerequisites.
- **OWL evidence:** agreed that our reasoning result is requester-reported evidence until you reproduce it. Reproduction needs only public packages; see SDD request §3.2.

## 3. Answers to the expected-table questions

These answers apply to our fixtures. They are what our reference executor produces.

| # | Answer |
|---|---|
| **B-1** | **Not as reference rows.** In row 2 the owning `group` has no identity (empty `g`), so it's quarantined. Its two empty references are recorded **inside that quarantine record** as absent source values (absence basis: empty), not as reference rows. We'll add a sentence to the table saying so. Absent reference rows exist only where the owner has an identity, as for `act` row 2 → `ref-group`. |
| **B-2, B-Q1 to B-Q3** | **Not applicable to our fixture.** `ref-duty` exists only on `act`: four references, one per row, each to the same row's `duty`, all resolved. `item` has no `ref-duty`. Your B-Q2 is still a good design question for the NSC same-observation definition: if a part-established record folds two observations, what does "same observation" mean? It isn't part of our expected results. |
| **B-Q4** | Yes. `act` and `duty` both exist for row 2, and `act`(row 2).`ref-duty` resolves to `duty`(row 2). `duty-name` declares no absence policy, so the empty string is kept as a value (`""`), not "no value". |
| **B-Q5** | See B-1. |
| **B-Q6** | Attributes with no absence policy keep an empty string as a value. Separately, an empty identity component never establishes an identity, which is why row 2 is quarantined once per identity source (`group`, `item`, `agent`/members, `agent`/stewards). For conforming controls, we'd declare: identity components `emptyString: no-value` (so missing identity, then quarantine); references `emptyString: no-value`; descriptive attributes `emptyString: preserve`. |
| **B-Q7** | **One warning per colliding identity**, listing every attribute with differing original values, references included. Book `978-0001`: one warning (title, ref-subjects, ref-authors). Group `01`: one warning (label, ref-items, ref-stewards). Agent `Kai`: one warning (member-note). Derived parts aren't compared. |
| **A-1** | Yes. The controls should declare **no trimming** on these attributes. NSC-GEN v0.4.1's default `trim` would merge `" Lee"` into `"Lee"` and change the expected results. |
| **A-2** | Yes. Compare component values until NSC's identity recipe (N1) is settled. |
| **A-3** | The results depend only on what each identity is established from: a direct key, each part of a derivation, a declared source, or one per observation. They don't depend on the strategy names. |

## 4. The consumer compatibility pack

We accept the pack and will run it. Our current publisher reads format 3 (`iceClass`, with each value designating its owner) and doesn't yet read format 4. We're updating it to read `things`, `about`, `role` and `relation`, and we'll then run the pack unchanged.

We'll return results privately, as you asked. We'll first verify `SHA256SUMS.txt` against `1ef1c1ac164e471dd818d1b83c1199f71dfb79342a4fee7e12d31b2a9762b34f`, and state the P1-P6 correspondence before interpreting any failure.

If you want an interim answer to your three questions, here is our position today:
1. We read format 3.
2. We don't read `things`, `about`, `role` or `relation` yet.
3. We fall back to designating the structural owner.

We'll answer again from the updated publisher.

**On the boundary (relations between two non-record referents, e.g. board → project):** it isn't required for our pilot acceptance. Our current design records a board/backlog URL on the project without claiming it designates the project, and asserts no board entity or board → project relation. We'll tell you if that changes.

## 5. Open item from our side

SDD-R2 (several targets for one field): we have no concrete case yet that needs several `about` targets on one attribute mapping. Different fields naming different things covers what we have. We'll send an example if one appears.

— Evidence Graph