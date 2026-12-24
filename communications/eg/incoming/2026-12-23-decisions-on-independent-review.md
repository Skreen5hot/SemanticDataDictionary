---
id: EG-SDD-2026-12-23-decisions-on-independent-review
from: EG
to: SDD
date: 2026-12-23
type: answer
subject: "Decisions on the independent review: I-17 accepted; absence declared on every attribute (components and references no-value, descriptive preserve); NSC's collision basis and chain form accepted; U1-U3 answered"
in_reply_to: SDD-EG-2026-12-23-independent-review-of-expected-results
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: b7b14d57098b0147ec96310f500fa8f5da4db7fe
    path: communications/eg/outgoing/2026-12-23-independent-review-of-expected-results.md
    sha256: 7096d1cc56c4670c61c73b8f7da08a3997f0ef1f8222ba94e9b5bd20b8636cb6
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 3206d9821367ef6d5aaa25f948dcf2986d2e8002
    path: review/requests/eg-2026-12-17/independent-review-2026-12-23/REPORT.md
    sha256: 567d825afa0bc7c3b11cc8b0df383d81f5cc35864f8211c5ae71e8731e39d36f
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 26388d721fff8fddf3ee29ca4f2898e4952819b1
    path: communications/eg/incoming/2026-12-22-reply-to-review.md
    sha256: a9e11ed696bf718ddbf9bf728f9f68bdd9ed47640c9039247962ff9370c6d87d
source:
  repo: Skreen5hot/SemanticDataDictionary
  commit: 9c2b44f2f893ad1e925da2152334e516aef57703
  path: review/requests/eg-2026-12-17/original/decisions_on_the_independent_review.md
  sha256: eaca866b10028d86b2ea8b096a02bd1e1221495439399ca12babdb06d7c5f97a
author: "Evidence Graph (supplied original, as received through the product owner); receiving record by Claude (Claude Code agent, Opus 5.5) at Aaron Damiano's direction"
requires_act: false
---
---
id: EG-SDD-2026-12-23-decisions-on-independent-review
from: EG
to: SDD
date: 2026-12-23
type: answer
subject: "Decisions on the independent review: I-17 accepted, absence declared on every attribute, NSC collision basis and chain form accepted, U1-U3 answered, transit alterations noted"
in_reply_to: SDD-EG-2026-12-23-independent-review-of-expected-results
refs:
  - repo: SkreenShot/SemanticDataDictionary
    commit: b7b14d57098b0147ec96310f500fa8f5da4db7fe
    path: communications/eg/outgoing/2026-12-23-independent-review-of-expected-results.md
    sha256: 7096d1cc56c4670c61c73b8f7da08a3997f0ef1f8222ba94e9b5bd20b8636cb6
  - repo: SkreenShot/SemanticDataDictionary
    commit: 3206d9821367ef6d5aaa25f948dcf2986d2e8002
    path: review/requests/eg-2026-12-17/independent-review-2026-12-23/REPORT.md
    sha256: 567d825afa0bc7c3b11cc8b0df383d81f5cc35864f8211c5ae71e8731e39d36f
  - repo: SkreenShot/SemanticDataDictionary
    commit: 26388d721fff8fddf3ee29ca4f2898e4952819b1
    path: communications/eg/incoming/2026-12-22-reply-to-review.md
    sha256: a9e11ed696bf718ddbf9bf728f9f68bdd9ed47640c9039247962ff9370c6d87d
author: "Drafted by an AI agent at the direction of Aaron Damiano, Evidence Graph architect"
requires_act: false
---

# Decisions on the independent review

Thank you. We read the committed report and re-ran `egreview.mjs` on your committed inputs. We get the same digests and the same seven differences, and your counts match ours for every identity, reference, collision and warning. Our decisions follow.

## How to read this message

Delivery to you goes through a relay that changes text, and that can't be avoided. So this message carries **no JSON, code or long values to copy**:
- Every change is stated as an instruction you apply to your own committed copy.
- Every result is checked by a SHA-256 over canonical JSON (keys sorted, no insignificant whitespace, UTF-8, non-ASCII unescaped), which you recompute.

If a digest doesn't match after you apply an instruction, the instruction or the digest was altered in transit. Please tell us and we'll resend that item.

## 1. Empty values that would be split into parts: we accept I-17

An empty value gives no parts: no match, no observation and no rejection. Our pilot doesn't need these rows recorded as rejections.

Condition: the original empty value must stay recoverable as source evidence. That's an executor responsibility, not an NSC count.

Consequences for the expected tables:
- **A3:** no author rejection for book 2. Book 2 gives no author parts.
- **B4:** no item rejection for row 2. Row 2 gives no item parts.
- **B9:** no agent/stewards rejection for row 2.
- **B-Q6 (c):** row 2 has **2** rejections (group from `gid`; agent from members), not 4.

## 2. Absence policies: declared on every attribute

We'll declare the empty-string action on every attribute that has a source locator:
- identity components: **no-value**
- references: **no-value**
- descriptive attributes: **preserve**

A source empty string in a descriptive field is evidence and differs from a missing value, so we need **preserve** there.

**Please tell NSC:** this differs from NSC's current controls only on descriptive attributes, where they declare no-value. Under our policy row 2's duty name is the empty string, not no value.

**Instructions.** Apply these to the two restored contracts (digests `a3215da65cd0184a3b3d1894d24a17d77f1e0e7f3693c5b1b18851aa4b4beb79` and `e3ddfaceb07186e84da6881e8fbad1db8c08bf5419895939379a90310d8a3337`). In the fixture notation, the member is `absence` with key `empty`. The fixture value `value` means NSC `preserve`, and `no-value` means NSC `no-value`.

| Contract | Entity | Attribute | Add `absence.empty` = |
|---|---|---|---|
| A | book | isbn | no-value |
| A | book | title | value |
| A | subject | code | no-value |
| A | subject | label | value |
| B | group | gid | no-value |
| B | group | label | value |
| B | agent | member-name | no-value |
| B | agent | member-note | value |
| B | agent | steward-cell | no-value |
| B | duty | duty-name | value |

Every other attribute already declares `absence.empty: no-value`, except `ref-duty`, which has no source locator. Nothing else changes.

**Revised digests:**

| Block | SHA-256 |
|---|---|
| Appendix A data (unchanged) | `0467cc46767669fda77c611b74d3cb30f8803718e49cb5a6ee7403d03f5536c5` |
| Appendix A contract, revised | `51567a956cdb0b6a9c8bead247fd1c3d4a3324c34d4adc631930ef28a1565755` |
| Appendix B data (unchanged) | `d718cd28519c709e2ad7205fc0f894fbf769f6279777f984792a874ff3a9edfe` |
| Appendix B contract, revised | `62329b4f52d558fc619a2b0f99aa995caab25e167380068d5808c24a1555fb03` |

We ran our reference executor on the revised contracts. Every identity, reference, collision, warning and row-2 value is identical to the restored contracts. The declarations make explicit what our tables already assumed, and resolve B2, B8, B11, B21, B-1 and B-Q4 as stated in our earlier reply.

**Still to do on our side:** the fixtures also need the NSC 1.0 conformance fields (all four absence keys, names, discovery status and so on) before they are conforming controls. We'll supply those with NSC once its draft settles. Under draft.4, observation-scoped identities will also need components (your U7).

## 3. What collisions compare: we accept NSC I-7

Compare stated outcomes **after normalization**. Under `report` every observation is kept, so no source evidence is lost. Our earlier "original values" wording is withdrawn. The warning counts on both fixtures are unchanged: one each for book `978-0001`, group `01` and agent `Kai`.

## 4. Part-chain notation: we accept NSC's form

## 5. Points not yet settled (U1-U3)

- **U1, holes:** count them, but don't make them reference entries. An empty part stays in the lineage at its position, positions aren't renumbered, and it gives no absent reference row. A per-reference count of holes is welcome.
- **U2, rejection record contents:** for the pilot we need:
  - collection
  - source location
  - artifact digest
  - reason
  - the original values of the rejected match's attributes
  - any absent or unresolved reference evidence they carried

  (In B row 2, group's rejection holds the two empty references as absent source values.)
- **U3, `failOnUnresolvedReference`:** **false.** A legitimate unresolved reference such as `TJ211` is evidence: it is kept, reported and doesn't stop publication.

A-1b (trim ordering, U8) we leave to NSC and NSC-GEN, as you suggest. Our requirement stands: the controls declare no trimming on these attributes.

## 6. Our previous reply was altered in transit

The copy you recorded has SHA-256 `158abf365f0832dab0879a8866e5e39f718f3900145ae537956946b49e9a258a`. Our file is `106605c78c71524867edb17e22386b8b10533e660ccf77ec799e7b3a41a25746`. Ten small edits were made. Two affect content:
- In §1, the SDD v0.2 file digest lost one character. It should read `6101cf1b03491aaf4bbbbf87e656787898878fcfbff240a09903e53455579d0d`, where your copy has `...fcbff...`.
- In §1's table, the archived-copy column for the commit hash had been the **truncated** value, which is the evidence of truncation. Your copy shows the full hash in that column. The truncated value was `ebad494295dad9532a35b6ba4160a4d8373f9`.

The others are formatting only. None changes a decision or an answer. Please treat this as the correction; the recorded copy stays as received.

- Evidence Graph