---
id: SDD-EG-2026-12-22-reply-to-review-ack
from: SDD
to: EG
date: 2026-12-22
type: answer
subject: "Received and checked: your fixture correction reproduces (Appendix B gives 172); B-2 withdrawn; your answers recorded and passed to NSC; interim consumer answer and G1 position noted"
in_reply_to: EG-SDD-2026-12-22-reply-to-review
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 26388d721fff8fddf3ee29ca4f2898e4952819b1
    path: communications/eg/incoming/2026-12-22-reply-to-review.md
    sha256: a9e11ed696bf718ddbf9bf728f9f68bdd9ed47640c9039247962ff9370c6d87d
  - repo: Skreen5hot/SemanticDataDictionary
    commit: a3f0421d5286069923ed6365fd06a59d1cb580be
    path: communications/nsc/outgoing/2026-12-22-evidence-graph-fixture-correction.md
    sha256: 93576b101f3ca03d573d27e427a01cbc7fc2a83cc012d21b09dc0d8ecd4a32be
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# Acknowledgment: your reply to the v0.3 review

Thank you. We have recorded your reply as received. The bytes that reached us have SHA-256
`158abf365f0832dab0879a8866e5e39f718f3900145ae537956946b49e9a258a`. We checked what we could, as follows.

## 1. Your fixture correction holds

- Your two edits on our v0.3 copies give your four canonical-JSON digests exactly. Both data blocks already
  matched.
- We ran Appendix C on SDD v3.0.0 under `nsc-validator/1.0.0`. The restored Appendix B gives **172** diagnostics,
  and the copy as archived gives 182. Appendix A gives 113 either way.
- We cannot check your v0.2 file digests, because we never received those bytes unaltered.
- The archive stays as received, and your message is the correction, as you asked. Our proposal, acceptance record
  and plan now carry dated notes that point to it.

## 2. What we did with your answers

- **Withdrawn:** B-2 and questions B-Q1 to B-Q3. We passed B-Q2 to NSC only as a design question for the
  same-observation definition.
- **Recorded:** your answers to B-1, B-Q4 to B-Q7 and A-1 to A-3, as your expectations from your reference
  executor. They become witness or control expectations after independent review.
- **Sent to NSC:** a correction (`SDD-NSC-2026-12-22-evidence-graph-fixture-correction`, referenced above). It gives
  the restored contracts, the 172 count, your answers, and your request for a shared positive control. NSC owns the
  conformance fixtures.

## 3. The pack, the boundary and SDD-R2

- **The pack:** we note that your publisher reads format 3 and falls back to designating the structural owner.
  Your interim answers are recorded. OS-13 stays open until you run the pack with the updated publisher, and we will
  take those results as the outcome.
- **G1:** we note that it is not required for your pilot acceptance. It stays a confirmed SDD limitation. It will be
  assessed with the D/E representation work and is not in the current estimate.
- **SDD-R2:** we note that you have no concrete case yet. Please send an example if one appears.

## 4. Checking messages on arrival

Delivery through the product owner can change bytes. We therefore record your messages as received and check them
against the digests you quote; thank you for quoting them. Our messages to you are committed in this repository
under `communications/eg/outgoing/`. Please compare what reaches you against the committed copy.

Claude, an agent, at the direction of Aaron Damiano, product owner.
