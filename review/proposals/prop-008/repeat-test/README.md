# prop-008 repeat test

This repeats the owner's prompt test (`../input/owner-concern.md` §3), as asked in §6.1:
- at least three runs per prompt;
- on the owner's three samples and one more contract;
- built and scored with the service's own code.

**What it measures:**
- whether a prompt that first lists the real-world things a source is about finds the things behind columns;
- what it costs in errors.

## The arms

Each arm changes one thing from the one before it.

| Arm | Template | Catalogue order | What it isolates |
|---|---|---|---|
| **A** | `spec/prompt-template-v3.txt` (as released in v2.0.0-rc.2) | Information classes first | The baseline |
| **C** | The same as A | Real-world classes first, under the owner's heading | Whether the catalogue order alone changes the referent classes chosen |
| **B** | `templates/B-owner-v4.2.txt` (the owner's v4.2, unchanged) | Real-world classes first | The owner's proposal: things, `about`, `role`, and a `relation` for each attribute |
| **D** | `templates/D-proposal-no-attribute-relation.txt` | Real-world classes first | B without the attribute's `relation` (the owner's R3). The only change from B is that one field and its instruction |

## The samples

| Sample | Source | Lines | Why |
|---|---|---|---|
| **s1** | `fixtures/witnesses/nsc/` (teams.csv) | 5 | The owner's sample 1 |
| **s2** | `fixtures/witnesses/full/` (an asset schema) | 52 | The owner's sample 2 |
| **s3** | `samples/s3/applications.csv` | 14 | The owner's sample 3. The owner supplied the CSV; we produced its contract with NSC-GEN v0.4.1 |
| **s4** | `samples/s4/jira-issues.contract.json` | 8 | Our choice: NSC-GEN v0.4.1 run on `fixtures/nsc/v041/shared-user/jira-users.json` without declarations |

**Why s4:** the assignee and reporter appear only as columns. The same source run with declarations lifts them out as a User (`fixtures/nsc/v041/jira-users-shared-user.contract.json`). That gives an answer the producer itself supports, and it has the shape the pilot is likely to have.

**Checks on the prompts:**
- s1 and s2 under arm A are byte-identical to the stored witness prompts. `build.mjs` checks this.
- s3 is byte-identical to the owner's 3A and 3B prompts, except for the skeleton hash in the header. The owner's contract came from an earlier run of NSC-GEN.

**How s3 and s4 were made** (Node.js 25, cism2nsc at `effddf0`, nsc-gen/1.2.0):
```
node cli/nsc-gen.mjs applications.csv --generated-at 2026-12-10T00:00:00Z --pretty > applications.contract.json
node cli/nsc-gen.mjs jira-users.json  --generated-at 2026-12-10T00:00:00Z --pretty > jira-issues.contract.json
node src/cli/sdd.mjs parse <contract> --out inventory.jsonld
node src/cli/sdd.mjs skeleton inventory.jsonld --out skeleton.jsonld
```

To rebuild every prompt, run `node review/proposals/prop-008/repeat-test/build.mjs`. It writes `prompts/` and `prompts/manifest.json`.

## How to run it

**For each run:**
1. Open a **new chat** with the model. Attach nothing and say nothing else.
2. Paste the whole prompt file, `prompts/<sample>-<arm>.txt`.
3. Copy the reply exactly as it comes, even if it is wrong, cut off or wrapped in text. Do not ask again and do not edit it.
4. Save it as `replies/<sample>-<arm>-r<run>.txt`, for example `replies/s3-B-r2.txt`.
5. Add a line to the log below: the date and time, and the model name the chat shows, if any.

**Run order:** work down the run sheet. It runs every prompt once before any prompt is run a second time, so a change in the model over the day falls on all arms alike.

**Priority:**
- **Tier 1 (24 runs):** A and B on every sample. This is the owner's ask.
- **Tier 2 (12 runs):** D on every sample. It tests R3.
- **Tier 3 (3 runs):** C on s2 only. It tests the catalogue order.

## Scoring

Run `node review/proposals/prop-008/repeat-test/score.mjs`. It prints one table, with one column for each sample and arm (mean, with the range across runs). `--json` prints each reply's detail. `--keys keys-v1` scores against the keys as first used.

**What it measures:**
- **Checks the service already makes:**
  - every line mapped once;
  - every term permitted and of the right kind;
  - `recordClass` and `iceClass` are information content;
  - domain and range, by the service's own R-S8.
- **Fields:** an entry with a field missing or extra (the owner's "dropped field").
- **Things:** how many, how many sit behind columns, whether each has evidence, and whether its class is top-level or information.
- **Against the answer key** (`keys/<sample>.json`):
  - whether each record type's referent class falls within the key's accepted classes;
  - how many of the key's required things were found, and how many of those sit behind columns rather than being a record type's referent;
  - how many things the key does not list;
  - whether each attribute's `about` matches the key: the owner's referent, another thing (within its accepted classes), the record itself, or open (not scored).
- **Relations:**
  - an attribute's `relation`: arm B only;
  - between record types: every arm.

**The answer keys:**
- An agent wrote them blind: it saw the schema lines and the term list, never a reply.
- The registrar ruled on two points in them before any reply of the repeat test existed. Approval of the keys came later.
- After the scores, two reviews led to a revised set, which the registrar approved on 2026-12-11, after the replies were available. `keys/` holds the revised keys and `keys-v1/` the keys as first used. Both are scored in [`RESULTS.md`](RESULTS.md), with the order of events; the reviews are in [`reviews/`](reviews/).
- A thing the key does not list is not counted as wrong. A reviewer reads it.

## Limits

- **The model is not pinned.** The owner's test used Gemini in its "Auto" mode, which picks a model itself. Record the date and whatever the chat shows, and read differences between days with care.
- **The samples are small.** s3's column names were written to make things easy to see. The pilot on rc.2 is the real-data check (`project/PILOT-RESULT.md`).
- **What the test can show:** a direction and its spread across runs, not a measured size.
- **What the scores establish:** agreement with the keys, not correct target identity or complete coverage (`RESULTS.md`).

## Run sheet and log

**2026-12-11:** all 39 runs were performed by SDD at the registrar's direction, on Claude Sonnet 5.5, one fresh agent per run (see `RESULTS.md`). The sheet below is kept for runs on another model.

**2026-12-12 (prop-008 M5):** arm V, the prompt v3.0.0 builds (`build-v.mjs`), 12 runs by SDD on Claude Sonnet 5.5, one fresh agent per run, r1 of all four samples before r2, r2 before r3; scored with both key sets (`RESULTS.md`, *Arm V*).

| # | Prompt | Tier | Saved as | When, and the model shown |
|---|---|---|---|---|
| 1 | s1-A | 1 | s1-A-r1 | |
| 2 | s1-B | 1 | s1-B-r1 | |
| 3 | s2-A | 1 | s2-A-r1 | |
| 4 | s2-B | 1 | s2-B-r1 | |
| 5 | s3-A | 1 | s3-A-r1 | |
| 6 | s3-B | 1 | s3-B-r1 | |
| 7 | s4-A | 1 | s4-A-r1 | |
| 8 | s4-B | 1 | s4-B-r1 | |
| 9 | s1-D | 2 | s1-D-r1 | |
| 10 | s2-D | 2 | s2-D-r1 | |
| 11 | s3-D | 2 | s3-D-r1 | |
| 12 | s4-D | 2 | s4-D-r1 | |
| 13 | s2-C | 3 | s2-C-r1 | |
| 14–26 | the same 13, second time | | …-r2 | |
| 27–39 | the same 13, third time | | …-r3 | |
