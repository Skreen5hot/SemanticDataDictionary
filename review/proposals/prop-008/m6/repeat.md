# Sample 2's repair workflow (registrar point 7)

Written by the orchestrator, an agent (Claude) working at the direction of the registrar, Aaron Damiano, on 2026-12-13.
The registrar asked that the first sample-2 failures be kept, that their repair workflow be run separately, and that
the report say whether it reaches a validated result that can be reviewed. Answer-key scores alone do not establish that.

## The first failures, kept

The arm-V replies `repeat-test/replies/s2-V-r1.txt`, `-r2.txt` and `-r3.txt` are unchanged. C-S4 at prop-008
`92fb46c` (page `eef50466…`) rejects each one for the same single error. Its round-1 report is kept as
`repair-s2/rN/check-round1.jsonld`:

`E-CHK-RANGE · at:Hardware/Owner · relation · cco:ont00001866 · R-S8`.

## How the repair was run

- **Repair prompts.** `sdd repair full/skeleton.jsonld full/inventory.jsonld <report> <the prompt it checked>` (C-S5)
  built each repair prompt.
  - Round 2 is `7687d116…`, identical for all three runs, because the three errors are identical.
  - Round 3 is `0495ae68…` for r1 and r3.
- **Replies.** Each run continued its own first chat. The same model family as arm V (Sonnet) was given its first
  prompt, its own first reply and the repair prompt, and nothing else. It answered as the next turn, and its reply was
  kept unchanged as `reply-roundN.txt`.
- **Checks.** C-S4 checked each reply against the repair prompt it answers.

| Run | Round 2 | Round 3 | Owner's relation, by round |
|---|---|---|---|
| r1 | rejected: E-CHK-RANGE, Owner | **validated** | `cco:ont00001866` → `cco:ont00001810` → `cco:ont00001925` |
| r2 | **validated** | — | `cco:ont00001866` → `cco:ont00001925` |
| r3 | rejected: E-CHK-RANGE, Owner | **validated** | `cco:ont00001866` → `cco:ont00001810` → `cco:ont00001925` |

In every round each run changed only the Owner line; every other line was returned unchanged. All three ended on
`cco:ont00001925`, "is used by".

## On the page

`repair-s2/page-review.mjs` is the orchestrator's own driver. It is not the judge's harness and uses only UI-CONTRACT
locators. It runs the single-file page `eef50466…` as a browser without folder access.

**Steps:**
1. Open `fixtures/jira-assets/synthetic-it-assets.json`.
2. **Build prompt.** This gives one batch, `763cad07`, byte-identical to arm V's prompt.
3. Paste the first reply. The page rejects it with the same E-CHK-RANGE row.
4. **Build repair prompt** and paste the next reply, repeated round by round. The page's repair prompts have the
   CLI's hashes (`7687d116`, then `0495ae68`).
5. Review: **Accept all 52 validated**, then **Confirm assessed** on the one thing classed as information content.
6. **Save SDD.**

| Run | Rounds | Items shown | Decided | Saved SDD |
|---|---|---|---|---|
| r1 | 3 | 52 | 52 of 52 | version 4, 52 mappings, 0 open, 14 things, `12baad67…` |
| r2 | 2 | 52 | 52 of 52 | version 4, 52 mappings, 0 open, 13 things, `4971f2f5…` |
| r3 | 3 | 52 | 52 of 52 | version 4, 52 mappings, 0 open, 15 things, `5ed61a1e…` |

Logs: `repair-s2/rN/page-review.log`. SDDs: `repair-s2/rN/sdd-*.jsonld`.

## Answer

**Yes.** Each of the three first failures reaches a validated reply through the repair workflow, in one or two repair
rounds. On the page that reply can be reviewed item by item and saved as a version-4 SDD.

Three points qualify that answer:

1. **Validated is not right.** The repair converged on "is used by" for a column described as "Person accountable for
   the equipment". That relation is admitted by the classes, but it is not what "owner" means. The workflow guarantees
   only what is checked; the meaning is for the reviewer. The review is where this is caught.
2. **The reviewer can only accept or reject Owner's relation.** Owner is a reference (Hardware → Person), and the
   page's Relation chooser is only for attributes about another thing (UI-CONTRACT, CV-O2), so the reviewer cannot pick
   another relation on the page. If the reviewer rejects it, **Build prompt** makes a replacement prompt for the
   rejected item. That is the recovery path. It was not exercised here.
3. **The repair message does not guide the model.** E-CHK-RANGE's message, `relation … does not admit the referent
   classes it connects (domain/range).`, names neither the side nor the classes, and R-S8 gives it no side. In two of
   three runs the model's first correction also failed. A question for the registrar: should C-S5's ERRORS line carry
   R-S35's fuller message (the side, and each class with its label) for a relation error? It already exists for
   C-S6's E-ACC-RANGE.

Not done: the repaired SDDs were not reviewed for meaning beyond Owner, and no answer-key score is claimed for them.
