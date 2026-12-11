# SDD pilot session: return form

Fill this in during or after the [session](PILOT-SESSION.md), and send it back by the route agreed with us.

**Never write here:** names, descriptions or values from your data, file paths, or the names of people other than
yourself. Codes, counts, hashes and times only.

**Date of the session:** ____________ **Filled in by (name or role):** ____________

## A. Environment

| | |
|---|---|
| Page hash matched `8f805ee9…f836` (yes / no) | |
| Browser and version | |
| LLM (as you are allowed to name it) | |
| Known limit on reply length, if any | |
| Did the page open and work offline? (yes / no; if no, what happened) | |

## B. The contract

| | |
|---|---|
| Extract type (CSV / JSON) | |
| Rough size of the extract: columns or fields, and rows (to the nearest 10, or a range) | |
| Contract SHA-256 | |
| `contractId` | |
| `generatorVersion` (expected `nsc-gen/1.2.0`) | |
| Declarations used? (yes / no; if yes, how many entities declared) | |
| Summary line shown by the page, copied exactly (e.g. `1 object type · 42 attributes · 0 references · 3 flags`) | |
| Readiness line (`Ready for execution.` / `Not ready for execution. …`) | |
| Number of contract findings | |
| Flag codes shown, with a count of each (e.g. `FL-MULTILINE ×2`) | |

## C. Prompts and replies

| | |
|---|---|
| Budget (bytes) used: empty (the default 200000) or the value entered | |
| Number of batches | |

For each batch:

| Batch | Prompt size (bytes, as shown) | Reply whole or cut off? | Round 1: validated, or the codes shown with a count of each | Repair rounds until validated | Minutes |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

## D. The review sample

| | |
|---|---|
| Mappings reviewed | |
| Accepted | |
| Rejected | |
| Left open (unsure) | |
| Of those accepted: attributes with no specific class (the page shows `iceClass — none asserted`) | |
| Saved the SDD? (yes / no). If yes, its SHA-256 | |

**About another thing?** For the attributes you reviewed:

| Answer | Count |
|---|---|
| Yes: the values name or describe something else | |
| No: about what the record is about | |
| Unsure | |

For "yes", a count by kind:

| Kind | Count |
|---|---|
| Person | |
| Organization or group | |
| Place or facility | |
| System, equipment or software | |
| Event or activity (such as a purchase or a review) | |
| Other (say what kind in a word or two) | |

## E. The reviewer's view

One or two sentences each, in general terms.

1. **Were the proposed mappings mostly right?** Where were they most often wrong?
2. **Would you rely on a dictionary made this way,** after review? Why or why not?
3. **What slowed you down or confused you?**

## F. Problems

One row for each problem, including confusing steps.

| Step | What happened, and what you expected | Code or message shown, copied exactly | How bad (blocked / worked around / confusing) | Workaround, if any |
|---|---|---|---|---|
| | | | | |
| | | | | |

## G. Time

| Step | Minutes |
|---|---|
| Before you start | |
| 1. Contract | |
| 2. Prompts and replies | |
| 3. Review | |
| 4. This form | |
