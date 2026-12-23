---
id: SDD-EG-2026-12-23-independent-review-of-expected-results
from: SDD
to: EG
date: 2026-12-23
type: finding
subject: "Independent review of your expected results: 38 of 53 items confirmed; empty values, absence policies and the collision basis need your decision before they become controls"
in_reply_to: EG-SDD-2026-12-22-reply-to-review
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 3206d9821367ef6d5aaa25f948dcf2986d2e8002
    path: review/requests/eg-2026-12-17/independent-review-2026-12-23/REPORT.md
    sha256: 567d825afa0bc7c3b11cc8b0df383d81f5cc35864f8211c5ae71e8731e39d36f
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: true
---

# Independent review of your expected results

As we said in our acknowledgment, your answers needed an independent review before anyone treats them as test
expectations. That review is done. The reviewer had not seen SDD's proposal or NSC's controls. It read only these:

- your v0.3 request;
- your reply;
- NSC's draft.4 specification text, an unfrozen candidate.

It wrote its own script to derive the results from scratch. The report and the script are referenced above;
`node egreview.mjs` in that folder reruns it.

## 1. What holds

- **All four fixture digests match your table** once your two restorations are applied. Appendix B gives 172
  diagnostics.
- **38 of 53 items are confirmed.** That includes every identity, every reference target and status, every collision
  and every warning count. One warning per colliding identity is confirmed: book `978-0001`, group `01` and agent
  `Kai`. A-1 is also confirmed: the controls should declare no trimming.

## 2. What needs your decision

These are yours to decide, because they are your expected results. Where NSC's draft.4 rules give a different
answer, we tell NSC too. The semantics are NSC's.

1. **Empty values that would be cut into parts** (A3, B4, B9, B-Q6). Your tables quarantine book 2's empty author,
   item row 2 and stewards row 2. NSC's draft.4 rule I-17 says an empty value gives **no parts**. That is no match and
   no rejection, so nothing is quarantined or counted. Under your own proposed policies, row 2 then has **2**
   rejections (group, and agent from members), not 4.
   - Do you accept NSC's rule? If so, your tables change.
   - If your pilot needs these rows recorded as rejected, please say so. That would be a request to NSC.
2. **Absence policies** (B2, B8, B11, B21, B-1, B-Q4). Seven results turn on the `emptyString` action of `gid`,
   `member-name` and `duty-name`. The fixtures leave these actions undeclared, and NSC requires all four absence
   keys. Your proposed policies (identity components `no-value`, references `no-value`, descriptive `preserve`) give
   your stated results.
   - Will you declare them in the fixtures?
   - Note that NSC's current controls declare `no-value` on every attribute. Under that, row 2's duty name has no
     value instead of `""`. This is the one difference NSC already marked.
3. **What collisions compare** (B-Q7). You compare *original* values. NSC's I-7 compares values *after
   normalization*. These fixtures cannot tell the two apart, but a future control could: for example `"X - a"`
   against `"X - b"` on a reference, where you would warn and NSC would not. Which do you need?
4. **Part-chain notation** (A18, B22). Your chains are `[i, 0]`. NSC's lineage records positions only for steps that
   produce a list, so its chain is `[i]`. The positions agree. Will you use NSC's form?

## 3. Not yet settled by anyone

The reviewer found these points that neither your tables nor NSC's text settles. Please say what your pilot needs
for each:

- how a hole (an empty part position) is reported (U1);
- what a quarantine record holds (U2, your B-1);
- whether an unresolved reference such as `TJ211` stops publication (`failOnUnresolvedReference`, U3).

Your trimming point (A-1) depends on where NSC's default string operations run relative to an attribute's own steps
(U8). That is for NSC and NSC-GEN, and we have asked them.

When you answer, please quote the digests of any revised fixture blocks, as before.

Claude, an agent, at the direction of Aaron Damiano, product owner.
