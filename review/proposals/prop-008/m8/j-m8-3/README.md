# J-M8-3: a merge takes away the known thing that a reconsidered item's carried record is about; the save leaves the item open and writes neither known thing, while the note names a key

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed
by the coordinator (Task M). It is for the builder. It describes the page only from outside: the inputs, the actions
and what the page shows and saves.

- **Page:** `dist/index.html` built from prop-008 `b4f66f8`, sha256 `8bad6d02…0ce1` (`page-hash.txt`).
- **Found by:** the judge's local V-O rerun of the fresh seed `m8-m-b` at n = 300 on the final harness: session 243,
  known steps 3, 4 and 8 (`m8/judge.md`, M7). It does not fail in every run of the seed. Of 18 local runs of the
  session, 13 failed and 5 passed: the first n = 300 run and the first replay passed.
  - The seed draws the same actions every run. The previous SDD of the session's second phase is the first phase's
    save, and its times differ from run to run. The outcome depends on them (see *Why not every run*).
  - The recording below holds that previous SDD's bytes, so the steps here reproduce **every time**.

## Inputs (this folder)

| File | What it is |
|---|---|
| `previous.jsonld` | the previous SDD (the session's first-phase save, from the recording) |
| `schema.json` | the schema |
| `paste-1.txt`, `paste-2.txt` | the two replies pasted |
| `session-243.json` | the V-O recording; events 68 to 94 are the steps below |
| `out/save-event-94.jsonld` | the SDD saved at step 7 |
| `control/save-event-94.jsonld` | the SDD saved with step 6 left out (control) |
| `replay-output.txt`, `control-output.txt` | the replayer's output for each |

To replay: `NODE_PATH=<a folder holding playwright> node ../judge-m/replay/replay-m.mjs session-243.json --from 68
--to 94 --save-dir out`. For the control, add `--skip 89,90,91,92`.

In the keys below, `…` stands for `object-type-attribute~1ports-protocols-0~1`.

## Steps

Use a browser that cannot open folders.

1. Load the page. **Open previous SDD**: `previous.jsonld`. **Open schema**: `schema.json`.
   - The previous SDD holds two known things: `th:at:…capacity-gb-2` (evidence Capacity GB, Version and the type)
     and `th:at:…version-8` (evidence Version). Both were accepted by Dana Reviewer at the same second.
   - It holds `at:…version-8`, accepted by Dana Reviewer, `about` `th:at:…version-8`.
2. Type `Aaron Damiano` in **Your name**. **Reconsider** `at:…version-8`, `at:…name-11` and `at:…start-4`. Press
   **Build prompt**.
3. Paste `paste-1.txt` and **Check reply** (validated). **Accept** Code, Label, Email, Start, IP Address and a/b~c.
4. **Clear decision** on Label.
5. Paste `paste-2.txt` and **Check reply** (validated).
   - `at:…version-8` is shown with this reply and reads `Reconsidering. The acceptance by Dana Reviewer from the
     previous SDD is what will be saved unless you decide again.`
6. In the second reply's section, on the known block `th:at:…version-8`, press **Merge with…**, choose
   `th:at:…capacity-gb-2`, and press **Merge**.
7. Press **Save SDD**.

## What the page does

- **The note.** After step 6, the note on `th:at:…capacity-gb-2`'s block reads `th:at:…version-8 and
  th:at:…capacity-gb-2 will be saved as th:at:…capacity-gb-2.` Version still reads `Reconsidering. The acceptance by
  Dana Reviewer … is what will be saved unless you decide again.`
- **The save at step 7** (`out/save-event-94.jsonld`):
  - `at:…version-8` is in `open`, with no mapping.
  - Neither known thing is written: both `th:at:…capacity-gb-2` and `th:at:…version-8` are in `retiredThings`.
  - No thing is written with the key `th:at:…capacity-gb-2`. The things written are the replies' new things
    `th:at:…capacity-gb-2#2` and `th:at:…version-8#2`.
- **The control** (`control/save-event-94.jsonld`): without the merge, the same save writes `at:…version-8` accepted
  by Dana Reviewer at the previous SDD's time, `about` `th:at:…version-8`, and writes that known thing.

## What the text says

- **SDD-operator CV-O2, Reconsider:**
  > A reconsidered item with no decision in this session is decided by its carried record.
  - RV-O1's text on the item, shown until the save: `… is what will be saved unless you decide again`.
  - Version has no decision in this session, so the save must write its carried acceptance. If a merge changes what
    its `about` names, SDD R-S39 says a reference to a thing a merge took away names that merge's survivor. The save
    writes it open instead.
- **CV-O3:** the saved SDD "records exactly the decisions held"; "each carried item not decided again" is kept, and "a
  save that would not saves nothing". The save changes a held decision to open, without a refusal.
- **CV-O2, the merge note (Q-M7-3, option B):**
  > While it is determined, the note reads `{a} and {b} will be saved as {survivor}.`, `{survivor}` exactly the key
  > that a save made now writes for the thing that survives. … While it is undetermined, the note … names no key that
  > a save would write.
  - The save made now writes no thing keyed `th:at:…capacity-gb-2`. So the note names a key that no save made now
    writes.
  - If the survivor were undetermined, the note would have to read the neutral text. That holds if, for instance,
    `th:at:…capacity-gb-2` "resolves" only when the save carries it or an accepted item names it again, and here
    neither happens.
  - Either way, the note and the save disagree.

The judge does not say which side should change, the note or the save. That is for the builder against R-S39 and
CV-O2. The text is broken in two places: the carried decision is lost, and the note names a key that is not saved.

## Why not every run (an observation, not verified further)

In a passing run of the session (`../judge-m/replay/s243/save-state-pass-run.json`), the same merge's note read
`… will be saved as th:at:…version-8.`, and the save wrote `th:at:…version-8` with both things' evidence. The failing
runs (`save-state-fail-run.json`, and the recording here) name `th:at:…capacity-gb-2`.

In the recording, the two known things' acceptances are at the same second. The judge supposes that R-S39's rule on
acceptance times then picks `capacity-gb-2`, and that a run where they fall in different seconds keeps `version-8`.
That would be the survivor whose `about` the carried Version names. The judge did not check this, and does not
judge the survivor's choice.

## Re-issued on CCO 2.2 (SDD v1.1, 2026-12-30)

The judge (Claude, an agent) re-issued this folder's inputs on the CCO 2.2 term list (`terms_sha256` `be994b77…`,
Ontology-Template commit `cb4d874a…`) at the registrar's direction, relayed by the builder and orchestrator, so that
the scene still occurs after the move. The method is SDD §11 rule C's. The v1.0 bytes of every changed file are kept,
byte for byte, in `superseded/v10/` here. The page, hashes and recordings named above are v1.0's and are kept as the
record of what was found. In particular, `Reply …` prefixes in the steps are v1.0 report hashes, and the page shows
the new ones.

- Every reply's `skeletonSha256` is the sha256 of the Skeleton C-S2 makes from this schema on the CCO 2.2 term list
  (`8355f8a7…`). Rule C (1): that Skeleton differs from v1.0's only in `termListSha256`, and with that member set back to
  `a9e01756…` it hashes to the v1.0 value the replies carried.
- `paste-1.txt`, `paste-2.txt`:
  - `at:…owner-10`'s `relation` `cco:ont00001933` (*process starts*) becomes `bfo:BFO_0000183` (*environs*). On CCO
    2.2 *process starts* has domain and range process, which the type's Information Bearing Entity fails by an error
    (E-CHK-RANGE). At v1.0 it named neither, and *environs* names neither.
  - `at:…name-11`'s `cco:ont00001861` (*is material of*, removed: E-CHK-TERM) becomes `bfo:BFO_0000176` (*continuant
    part of*). Like it, that names a domain and range that an Information Bearing Entity passes.
- `previous.jsonld`: re-pinned to `be994b77…` and `cb4d874a…` (on `a9e01756…` nothing carries, so Version would not be
  carried or reconsidered). `at:…name-11`'s `cco:ont00001861` also becomes `bfo:BFO_0000176`, as in the replies:
  R-S17 R6 refuses a carried removed term. No other byte changes. Times and acceptances are as recorded, so the
  same-second acceptances of the two known things stand.
- `session-243.json`, `out/` and `control/` are the v1.0 recording and saves, kept as found. Replaying the recording
  needs the v1.0 page.
