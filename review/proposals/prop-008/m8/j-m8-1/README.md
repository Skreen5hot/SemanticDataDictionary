# J-M8-1: in a chain of merges, an earlier note names a key while a later merge of the chain is undetermined (one thing does not resolve)

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed
by the coordinator (Task K, phase 2a). It is for the builder. It describes the page only from outside: the inputs,
the actions and what the page shows.

- **Page:** `dist/index.html` built from prop-008 `4f3ce6e`, sha256 `4e738d38…4391`.
- **Found by:** the judge's V-O run (seed `m4-v1.0-vo`): session 223, in both of its phases, and sessions 35 and 85
  (`m8/judge.md`, K9). Reproduced with the shorter steps below.
- **Related:** this is the rule of the K-Q2 clarification that session 32 also breaks, where the chain's later
  merge is a pair of two referents. Here the later merge is undetermined for another reason: one of its things does
  not resolve. A fix that only looks for two referents does not cover this case.

## Inputs (this folder)

| File | What it is |
|---|---|
| `schema.json` | the Jira Assets import schema |
| `paste-1.txt` | a reply for the first batch of the prompt built at step 2 |

The reply gives three things for `ot:Ticket 0`: `t1` (the type's `referent`), `t2` (the `about` of
`at:Ticket 0/Ports~1Protocols 2` and `at:Ticket 0/Status`) and `t3` (the `about` of `at:Ticket 0/IP Address` and
`at:Ticket 0/Cost~0Center`).

## Steps

Use a browser that cannot open folders, so the page shows **Open schema**. The judge's runs use Chromium with
`showDirectoryPicker` removed.

1. Load the page. **Open schema**: `schema.json`.
2. Type `6` in **Lines per batch** and press **Build prompt**.
3. Paste `paste-1.txt` and press **Check reply**. The page shows `Validated: …`.
4. Type `Bob` in **Your name**.
5. **Accept** `ot:Ticket 0` and **Accept** `at:Ticket 0/IP Address`.
6. On `t3`'s block, press **Merge with…**, choose `t1`, press **Merge**. The note on `t1`'s block reads
   `t3 and t1 will be saved as ot:Ticket 0.` This is right: both things resolve (`ot:Ticket 0`, accepted, names
   `t1`; IP Address, accepted, names `t3`), and only `t1` is a type's referent, so R-S39 rule (1) keeps `t1`.
7. On `t2`'s block, press **Merge with…**, choose `t1`, press **Merge**.

## What the page does

`t1`'s block holds two notes:
- `t3 and t1 will be saved as ot:Ticket 0.`
- `t2 and t1 are to be merged; the key they will be saved as is not yet determined.`

## What the text says

- **SDD-operator CV-O2, Merge with…, *A chain of merges* (2026-12-15, on the judge's K-Q2):**
  > When the thing that survives a merge is merged again by a later merge of the session, the merges form a chain.
  > … The note of each merge of a chain names a key only while every merge of the chain is determined, and it then
  > names the key of the thing that survives the chain. While any merge of the chain is undetermined, every note of
  > the chain reads the neutral text.
  - `t1` survives the first merge and is merged again by the second, so the two merges form a chain.
- **The same section, Q-M7-3 B:** a merge's survivor is determined when "each of the two references resolves (SDD
  R-S39: a reply's thing when an item accepted in this session on that reply names it, as its `about` or as its
  `referent` …)".
  - No item accepted on this reply names `t2`: Ports~1Protocols 2 and Status are undecided. So `t2` does not resolve,
    and the second merge is undetermined. The page agrees: its own note for that merge reads the neutral text.
- So both notes must read the neutral text:
  - `t3 and t1 are to be merged; the key they will be saved as is not yet determined.`
  - `t2 and t1 are to be merged; the key they will be saved as is not yet determined.`
- **Accepting Status** (so that `t2` resolves) would make the second merge determined. Then both notes name the key of
  the thing that survives the chain.

## Observed in the V-O session

Session 223 of `m4-v1.0-vo` reached this state twice:
- In its first phase, the items about `t2` had been accepted and then rejected by **Reject thing**, so no item
  accepted names `t2` (`t3 and t1 will be saved as ot:Ticket 0.`, steps 26 to 32).
- In its second phase, with a previous SDD, `ot:Ticket 0 and th:at:Ticket 0/Cost~0Center will be saved as
  ot:Ticket 0.` stood while a later merge of `ot:Ticket 0` with a reply's `t2`, which no accepted item names, was
  undetermined.

## Re-issued on CCO 2.2 (SDD v1.1, 2026-12-30)

The judge (Claude, an agent) re-issued this folder's inputs on the CCO 2.2 term list (`terms_sha256` `be994b77…`,
Ontology-Template commit `cb4d874a…`) at the registrar's direction, relayed by the builder and orchestrator, so that
the scene still occurs after the move. The method is SDD §11 rule C's. The v1.0 bytes of every changed file are kept,
byte for byte, in `superseded/v10/` here. The page, hashes and recordings named above are v1.0's and are kept as the
record of what was found. In particular, `Reply …` prefixes in the steps are v1.0 report hashes, and the page shows
the new ones.

- Every reply's `skeletonSha256` is the sha256 of the Skeleton C-S2 makes from this schema on the CCO 2.2 term list
  (`1529aefc…`). Rule C (1): that Skeleton differs from v1.0's only in `termListSha256`, and with that member set back to
  `a9e01756…` it hashes to the v1.0 value the replies carried.
- `paste-1.txt`: `at:Ticket 0/Ports~1Protocols 3`'s `relation` `cco:ont00001994` (*is paternal aunt of*, which CCO
  2.2 removes: E-CHK-TERM) becomes `bfo:BFO_0000183` (*environs*). Both name no domain or range, so R-S8 checks
  nothing for the pair, as at v1.0. The relation is not part of the scene (the merges are), and no other byte changes.
