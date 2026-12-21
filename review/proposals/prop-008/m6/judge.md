# Judge: response to the registrar's review of `eb3de95` (Task C)

Written by the independent judge (Claude, an agent) at the direction of Aaron Damiano, registrar, relayed by the
coordinator. It covers point 7 (the acceptance gates) and V-O1's act record (point 3). Worktree `p8-m6judge`,
which branches from prop-008 at `92fb46c`.

The judge's rules are unchanged:
- `src/`, `site/` and `aids/` were not read.
- Docker was not started.
- `harness/node_modules` was not touched.
- Nothing was pushed.

## 0. Correction

M5-NOTES §3 said that H-S1's container run "runs in the acceptance workflow in CI at merge". That was wrong. At
`eb3de95`, no workflow invoked H-S1. A dated correction now stands under that sentence in
`review/proposals/prop-008/M5-NOTES.md`.

The registrar also found that `harness/h-s1.sh` could not fail. It recorded child exits and the size of the guard
log, and exited 0 whatever they were. §1 corrects that.

## 1. H-S1 can fail

`harness/h-s1.sh <out-dir> [scale] [seed]` judges each check. It writes one line per check to `summary.txt`, each
`PASS`, `FAIL`, `INCOMPLETE` or `SCOPE`, then one verdict line. Its exit status:

| Exit | Verdict | When |
|---|---|---|
| 0 | pass | Every check ran to completion and passed, at the stated n. |
| 1 | fail | Any of the following: a guard control failed (the guard did not log a planted attempt, in a process or in a child it spawns); the runner reported a failed witness or exited non-zero; a property suite violated a clause, or exited non-zero with no verdict to explain it; the guard log is not empty. |
| 3 | incomplete | Nothing failed, but coverage is not complete: a witness is pending; the runner printed no total; a suite did not run or did not finish; a case did not complete (a harness exception); a clause could not be judged at this size (V-S10's coverage below 16 runs); or the run is below the stated n (`--scale` < 1, `--g3` < 1). |

A failure outranks incompleteness.

Outside H-S1's scope, and listed as `SCOPE` in the summary: V-S1's browser half. The container has no browser, and
release verification judges that half.

The property suites are judged by `tools/props-verdict.mjs`, which now has three outcomes:

| Exit | Verdict |
|---|---|
| 0 | pass |
| 1 | violated |
| 3 | incomplete |

`--expect` names the suites that must be present. `--require-full` makes a run below the stated n incomplete. A
missing or unreadable results file is incomplete. Its exit status was 1 before; it is 3 now.

A clause that a run could not judge is now recorded in its own list, `Prop.incomplete`
(`harness/props/common.mjs`). Before, it went into `notChecked` beside the standing scope notes, so it read as a
pass. V-S10's coverage clause below 16 runs is the first entry recorded this way.

**Controls** (`harness/h-s1-controls.sh`, output in `m6/judge/h-s1-controls/`). Each control plants one failure
mode in a copy of the committed tree (`git archive HEAD`) and runs `h-s1.sh` there. To keep the controls short, each
copy runs one suite (V-S3 at scale 0.05) and a stub runner. The clean copy is therefore incomplete, and each planted
failure must turn it red.

| Control | What is planted | Exit (expected) | The summary line that decides it |
|---|---|---|---|
| clean | nothing | **3** (3) | `INCOMPLETE property suites: … "V-S1: did not run", …, "below the stated n"` |
| runner-fails | the runner prints `0 pass, 1 fail` and exits 1 | **1** (1) | `FAIL runner: 0 pass, 1 fail, 0 pending, exit 1` |
| suite-fails | the first clause judged fails (`harness/props/common.mjs`) | **1** (1) | `FAIL property suites: violated (suite exit 1)` |
| suite-absent | the property harness exits before writing results | **3** (3) | `INCOMPLETE property suites: … no readable results` |
| network-attempt | the runner calls `fetch('http://example.invalid/')` | **1** (1) | `FAIL guard log: 69 bytes, 1 attempt(s); first: … fetch ["http://example.invalid/"]` |
| guard-silent | `harness/netguard.mjs` neither blocks nor logs | **1** (1) | `FAIL guard control (process): 0 of 2 lines logged …` and `FAIL guard control (child): 0 of 1 line logged: children are not guarded` |

All six give their expected status. The script exits 0 only if they all do.

**The full run on this machine** (not in a container, because Docker was not started):

```
sh harness/h-s1.sh review/proposals/prop-008/m6/judge/h-s1-host 1 m6-h-s1-host
```

It runs on prop-008 at `92fb46c`, at full scale. Results: see §4.

## 2. CI

`.github/workflows/acceptance.yml`:
- It now also runs on `pull_request` to `main`.
- A new job, `h-s1`:
  1. runs `sh harness/h-s1-controls.sh h-s1-controls`;
  2. then runs
     `docker run --rm --network none -v "$PWD":/w -w /w node:22 sh harness/h-s1.sh h-s1-results 1 h-s1-${{ github.sha }}`.
- Only exit 0 passes each step.
- Both result folders are uploaded as `h-s1-results`.
- `timeout-minutes: 340`, because the full-scale property suites take about 2.5 hours on 8 cores here.
- The job does not run on `workflow_run`, as the existing `local` job does not.

`.github/workflows/release-verification.yml`:
- V-O1–V-O3 are now run by `harness/props/v-o10.mjs`. Before, `v-o.mjs` judged the pre-v1.0 page.
- `--shots` was dropped: `v-o10.mjs` has no such option.
- The V-S step and the V-O step each run their verdict with `--expect` (all ten V-S suites; V-O1, V-O2, V-O3) and
  `--require-full`. A missing suite, a clause not judged, a crashed session or a reduced n is therefore exit 3, which
  fails the step.
- The V-S step's name and comment now say V-S1–V-S10, because the suite has run V-S9 and V-S10 since M5.

**Verified here:**
- All three workflow files parse with PyYAML 6.0.3 (`yaml.safe_load`). The triggers and each job's steps are as
  intended: acceptance has `push`, `pull_request`, `workflow_dispatch` and `workflow_run`, and jobs `local`, `h-s1`
  and `published`.
- `h-s1-controls.sh` and `h-s1.sh` run as written, with `sh` (Git Bash) on Windows. The controls are in §1.
- `props-verdict.mjs` was run on the earlier results files and on the controls' results.

**Not verified here:**
- That Actions runs the workflows. No actionlint was available, and Actions cannot run locally.
- The `docker run --network none … node:22 sh harness/h-s1.sh` command itself, because Docker was not started.
- That the `node:22` image's `sh` handles `h-s1.sh`. The script is POSIX `sh` with `cut`, `sed`, `grep`, `wc` and
  `tr`, but it was run only under Git Bash.
- That the runner's `git archive` and `tar` work for the controls. Both are standard on `ubuntu-24.04`.
- The duration of the full H-S1 in CI. The runner has 4 vCPUs here, against 8 locally, and the timeout is 340
  minutes against a 360-minute limit. If it runs out, the step fails; it does not pass.
- That V-O on `v-o10.mjs` with `--jobs 3` fits the job's 240 minutes. Here, 300 sessions with 4 workers took 46
  minutes when run alone, and 79 minutes beside the full H-S1 run.

## 3. V-O1: the act record compared with the actions performed

The registrar asked that V-O1 compare the exported acts with the actions performed: their targets, names, times
and clearing actions. The missing-confirmation mutant should then be caught by V-O1 as well as by the scenes.

**What V-O1 now compares** (`harness/props/v-o10.mjs`):

1. **The review details.** After every save attempt and at the end of each session, the harness presses **Export
   review details** and reads `sdd-review-{session}.json`. It must have format `sdd-relay-material/3`. Its `acts` are
   compared with the acts the harness performed since the page loaded.
2. **The work file.** Every fifth session that is not a carried one (60 of 300) runs in project mode:
   - The folder is a real `FileSystemDirectoryHandle` in the origin-private file system, as in H-O3.
   - The session opens the folder, makes it a project, adds the schema, opens it and starts with **New SDD**.
   - Its work file `sdd/work/session-*.json` (`sdd-work/4`) is compared in the same way, where a file-mode session
     would save and at the end.
   - A project session is not saved, because saving ends its draft. The SDD-content clauses are judged on the
     file-mode sessions.
   - V-O3 is also judged only on the file-mode sessions: a project session's tree and status texts are not in its
     fixed list.

**How an act is read.** The spec fixes the members of the review details, not the shape of an act. As in
`harness/relay-material.mjs`, an act is read by:
- its kind;
- the strings it holds: keys, thing references (`{report, id}`, or a known key), the relation chosen, the
  null-equivalents text;
- an ISO-8601 time.

The name is the act's `by` in the review details. In the work file it is the work file's last `setName` before the
act. A thing of a reply is `r<k>:<id>` in the work file, mapped to the k-th reply the harness checked.

**The comparison.** Acts are matched one for one and in order against the acts performed. They are:
- Accept and Reject;
- Accept all N, with exactly the keys it decided;
- Clear decision, with the decision cleared;
- Confirm assessed, and the clearing of a confirmation;
- Merge, with both things;
- Split, with the thing and the moved attributes;
- clearing a merge or a split;
- Relation, including a choice of `No relation`;
- null-equivalents;
- Reconsider and Keep as carried;
- Reject thing.

Some acts need special handling:
- Reject thing is matched as "one act per item" (CV-O2): a reject for each item it rejected, a reconsider for each
  carried item it reconsidered. The work file records it as one `rejectThing` act on the thing.
- An act that changed nothing may or may not be recorded. An example is Accept on an item that the same name has
  already accepted, or choosing the relation already chosen. Such an act is taken as recorded only when the act in
  its place matches it in every respect: kind, targets, relation value, name and time. Otherwise a later act of the
  same kind on the same key would be consumed in its place.
- A block split off a thing shows the thing it was split from. A Confirm assessed act on it must name that thing's
  report and id. After a merge, the block shows the survivor, and the page's act names the thing that was merged
  into it. In session 92, `t3` was split and then merged into `t2`; the block then read "split from `t2`" and the
  act named `t3`. So the id is judged up to the merges recorded before the act.
- **Clear decision** on a confirmed split block is the one Clear decision the block offers. On this page it undoes
  the split (`clearSplit`), not the confirmation (session 93). The harness expects whichever of the two the click
  did, judged by whether the split block is gone afterwards. Which of the two the button should do is a question for
  the spec, not for the act record.
- Reject thing's acts are its reject decisions, one per item, and its reconsiders. An Accept made just after it, in
  the same second, is the next act and is not taken as one of Reject thing's (sessions 91, 226 and 291).
- The recovery's **Clear decision** on a merge note or a split block is matched as `clearMerge` or `clearSplit`,
  according to which button was pressed. Two identical merge notes read as one note, so a cleared note cannot be
  told from the notes that remain (sessions 177, 216 and 291).
- After filling **Null-equivalents**, the harness leaves the field, as a person moving on to the next thing does.
- A name, time or null-equivalents judgement is made once for each act performed and each record. The same act
  re-read at every later export is not counted again. In the first run, the J-M6-1 failures were counted once per
  export (653 of them), and they filled the 400-entry failure list.

**Clauses.** Their names follow the registrar's words. They will be aligned with the spec delegate's text when it
lands on `p8-m6spec`.
- `V-O1 act record: the exported acts are the acts performed, one for one and in order`
- `V-O1 act record: each exported act names what was acted on`
- `V-O1 act record: each exported act carries the name in Your name at the act`
- `V-O1 act record: each exported act carries the time of its action` (the act's second lies within its click)
- `V-O1 act record: each clearing action is exported as its act`
- `V-O1 act record: a null-equivalents act carries its name and time`. This clause is kept apart because of J-M6-1,
  below.

**Control** (`m6/judge/v-o1-act-record-controls/`): `--control-drop-act confirm` removes the Confirm assessed acts
from what the page recorded before the comparison. This is the record that the registrar's mutant would produce.
The page and `site/` were not touched.

| Sessions 0–11, seed `m4-v1.0-vo` | V-O1 cases passing | `…one for one and in order` |
|---|---|---|
| clean | 5 of 12 (the 7 failures are all J-M6-1) | 116 pass, 0 fail |
| `--control-drop-act confirm` | 1 of 12 | 87 pass, **29 fail**: every session with a Confirm assessed act. The 8 sessions that drew Confirm assessed include sessions 0 and 10 (carried) and session 4 (project: the work file), e.g. `confirm at step 12 (["r0:t2"]): the work file's act in its place is ["clearConfirmation","r0:t2",…]` |
| `--control-drop-act confirm`, again with the final harness (`9cb417a`) | 1 of 12 | 87 pass, **29 fail** (`drop-confirm-n12-r3.*`) |

The coordinator's mutant (the line `s.acts.push({ act: 'confirm', … })` removed from `site/session.mjs`) is for the
coordinator to plant. To run the harness against a page built from it:

```
node harness/props/v-o10.mjs --n 300 --seed m4-v1.0-vo --dist <dir> --out <file>
```

**J-M6-1 (finding): the null-equivalents act carries no name and no time.**
- In the review details, every `setNullEquivalents` act is `{"act": "setNullEquivalents", "key": …, "text": …}`, with
  no `by` and no `at`.
- In the work file, it is `["setNullEquivalents", key, text]`, with no time. The name follows from `setName`.
- CV-O3 says the review details hold "`acts`, every act in order with its arguments, name and time". CV-O2 lists the
  null-equivalents entry among its decide controls. V-O1 counts `nullEquivalents` among what changes only on CV-O2
  acts.
- Every other kind of act carries both.
- If the spec text that is coming says that a null-equivalents entry is not an act with a name and time, the clause
  will be aligned to it. Until then it is a finding for the registrar.
- Seen in 7 of sessions 0–11, and in 135 of the 300 sessions of §4.2.

**J-M6-2 (observation): two edits of one item's null-equivalents in a row left one act in the work file.**
- Session 209 is a project session. At step 27 it set `<b>x</b>, approved`, then at the next step ` N/A , -, `, on
  the same key.
- The work file holds one `setNullEquivalents` act for that key, with the second text.
- The harness left the field after each edit, so each edit was complete.
- In the review details, no case of two such edits in a row occurred in the 240 file-mode sessions, so the harness
  cannot say whether the export does the same.
- If the page merges a run of edits to one field into one act by design, the spec should say so, and the clause
  will follow. Until then the clause reports it, and the case is counted against V-O1.

## 4. Results

### 4.1 H-S1, full scale, on this machine (prop-008 at `92fb46c`)

This run used the guard but no container: Docker was not started. It took 156 minutes. Output is in
`m6/judge/h-s1-host/`. **Exit 1: fail.**

```
PASS  guard control (process): a guarded fetch and net.connect are logged, 2 of 2 lines
PASS  guard control (child): a fetch in a child node process is logged, 1 of 1 line
PASS  runner: 507 pass, 0 fail, 0 pending, exit 0
FAIL  property suites: violated (suite exit 1); see properties-verdict.txt
SCOPE  V-S1 browser half: not in H-S1 (no browser in the container); judged by release verification
PASS  guard log: empty: no network attempt
H-S1 fail (exit 1): 1 failed, 0 incomplete
```

| Suite | n | Pass | Fail |
|---|---|---|---|
| V-S1 | 441 | 441 | 0 |
| V-S2 | 400 | 400 | 0 |
| V-S3 | 200 | 200 | 0 |
| V-S4 | 400 | 400 | 0 |
| V-S5 | 330 | 327 | **3** |
| V-S6 | 530 | 530 | 0 |
| V-S7 | 200 | 200 | 0 |
| V-S8 | 200 | 200 | 0 |
| V-S9 | 130 | 128 | **2** |
| V-S10 | 18 | 18 | 0 |

All five failures are F1, the product defect M5 found:
- Cases `m6-h-s1-host/V-S9/3`, `/43` and `/60`.
- In each, a thing key is written both in `things` and in `retiredThings` (for example `th:at:Location 5/Code 2`),
  or a retired key is assigned again.
- The registrar's review requires that F1 be fixed (its point 1). The fix is not on `92fb46c`.

H-S1 at `eb3de95`'s script would have exited 0 on this run. Now it exits 1, which is what the registrar asked for.

### 4.2 V-O1 to V-O3 on `eef50466` (prop-008's page), seed `m4-v1.0-vo`, n = 300

Command:

```
node harness/props/v-o10.mjs --n 300 --seed m4-v1.0-vo --jobs 4 --out <dir>/v-o10.json
```

followed by `props-verdict --expect V-O1,V-O2,V-O3 --require-full`.

The run was made three times. The first two found defects in the new comparator, which §3 lists. Their results are
kept in `m6/judge/v-o-eef50466/` and `…-r2/`. The run of record is the third, `m6/judge/v-o-eef50466-r3/`, made with
the harness at `9cb417a`. It ran 300 of 300 sessions, with no crash, in 2015 s. The verdict is **violated (exit 1)**:
140 cases, 0 incomplete.

| Property | Pass | Fail | Failing sessions |
|---|---|---|---|
| V-O1 | 163 | 137 | J-M6-1 in 135 sessions (134 of them for that alone); Reject thing reach in 90 and 260; J-M6-2 in 209 |
| V-O2 | 300 | 0 | none (the CLI's guard log has 0 lines) |
| V-O3 | 297 | 3 | 256, 278, 283: J-M4-3 |

The five known cases are all present, and no others outside J-M6-1 and J-M6-2:
- J-M4-3 in 256, 278 and 283;
- Reject thing reach in 90 and 260.

| Act-record clause (V-O1) | Pass | Fail |
|---|---|---|
| the exported acts are the acts performed, one for one and in order | 2681 | 0 |
| each exported act names what was acted on | 9444 | 1 (J-M6-2) |
| each exported act carries the name in Your name at the act | 3758 | 0 |
| each exported act carries the time of its action | 3758 | 0 |
| each clearing action is exported as its act | 2164 | 0 |
| a null-equivalents act carries its name and time | 0 | 203 (J-M6-1) |

What the first two runs found, all in the harness (none in the page):

| Run | V-O1 | Cause | Fix |
|---|---|---|---|
| 1 | 154/300, 1 crash (169) | Split-block refs read as `split:…` (52, 59, 92, 103); Clear decision on a confirmed split block (93); an unchanged act that consumed a later act of the same kind (87, 133); J-M6-1 counted per export, which filled the failure list; a marked click lost to a re-render (169) | `349808d` |
| 2 | 159/300, no crash | Reject thing taking the Accept that followed it in the same second (91, 226, 291); identical merge notes read as one (177, 216, 291); 125, unexplained (below) | `9cb417a` |

**Session 125 is not explained.** In run 2, an Accept pressed on `at:Rack 🖥 0/Größe` at step 7 was exported as
`decide` on `at:Rack 🖥 0/Ports~1Protocols`, while the page showed `Größe` accepted. The session passed when run
alone afterwards, and in run 3. The harness's click goes through a mark on the element, retried after a re-render
since `349808d`. So the failure could be the harness clicking a re-rendered list, or the page recording the wrong
key once. It is reported here, not counted away. A scene that accepts quickly in a list being re-rendered would
settle it.

Between the runs, the drop-confirm control was rerun with each harness. It caught the dropped acts each time: 29
failures of the order clause in sessions 0–11.

---

# Task D: judging the m6 build (prop-008 `16090c6`, page `8551a9e7`)

Written by the independent judge (Claude, an agent) at the direction of Aaron Damiano, registrar, relayed by the
orchestrator. The rules are unchanged: `src/`, `site/` and `aids/` were not read; the page (`dist/index.html`) and
`src/cli/sdd.mjs` were used as black boxes only; Docker was not started; nothing was pushed. Parts of D2, D3 and D4
were done by worker forks of the judge (agents, at the judge's direction); the judge reviewed their changes, reproduced
the one product defect they found, and made every commit.

## D1. Merge

`16090c6` merged into `p8-m6judge` with no conflict (`c15cc33`). `node tools/build-site.mjs` gives `dist/index.html`
with sha256 `8551a9e7c7ca7175b2c19169cbbaf0a9136c90501e6e2f3561ec50afd8a5105a`, the builder's hash.

The spec delegate's text was merged into prop-008 (`66fab30`, then `ac2f9fa`), not kept on `p8-m6spec`; it is read
here at `16090c6`.

## D2. Runner (`tools/run-witnesses.mjs`; commit `d02728f`)

**560 pass, 0 fail, 0 pending** (`m6/judge/d-runner/run-witnesses.txt`; it was 507). `witness-check`: ok, 240 files,
4,816 digests, 28 prompts. `registry-check`: ok, 536 rows.

New or restated checks, each asserting what the witness text states besides byte equality: W-CS3-Δ16 (restated: the
exact source-format detail), W-CS3-Δ19, W-CS6-Δ78 to Δ93, W-CS7-Δ27, W-CS6-Δ32 restated with Δ31 its control (F4), and
W-CS6-Δ43 (restated wording; its check unchanged). Examples: Δ78, the known thing is in `things` and not in
`retiredThings`, the two disjoint; Δ79, R-S18's exact retired-thing message; Δ80 and Δ81, each mapping's and thing's own
`by`/`at`, and the refused two-act orders with their exact messages; Δ83, R-S43's exact E-USAGE details; Δ88, every
`mergedInto` resolves; Δ91, the tie rule's three parts; Δ92, both `retiredThings` entries byte-identical.

`tools/lib/things-spec.mjs`, the judge's reading of the rules, was brought to the amended text (R-S40's type-slot
exception, F5; F2's range side at carry and in the SDD written). No assertion was weakened.

## D3. V-S (`harness/props/v-s9.mjs`, `tools/lib/accept-model.mjs`, `tools/lib/things-spec.mjs`; commit `5ba0bca`)

The F1 cases of the M6 host run (`m6-h-s1-host/V-S9/3`, `/43`, `/60`) were rerun first on `16090c6`. They no longer
show F1, but they failed the model clauses, because the judge's model was behind the amended spec (F2 and F3). The
model was brought to the spec text; the three cases now pass and run in every V-S9 run as named regressions, under
their original seeds (`--cases reg-3,reg-43,reg-60` runs them alone).

Clauses added (in V-S9, V-S5 and V-S6; names quote the spec):
- "`things` and `retiredThings` are disjoint in every SDD written (R-S40; V-S9)" (F1);
- "every `mergedInto` names a key of the `things` or the `retiredThings` of the same SDD (R-S39, R-S40, merge history resolves)" (F5);
- "a known thing named again by a mapping accepted in the act is in `things` with its key (R-S40, named again; F1)";
- "every key holds as assigned before splits: the thing a split is applied to keeps its key (R-S39, F4; W-CS6-Δ32)";
- "every merge or split that names the referent of a type rejected in the act is refused E-ACC-THING-ACT with the type's key (R-S39), and R-S39's message" (F3; a confirmation naming it has no effect, judged by the model's SDD);
- "(v1.0) a malformed attribution is refused E-USAGE with R-S43's detail for the first fault (decisions, then merges, then splits, then confirmations)";
- "each later act that names a known thing an earlier act retired is refused E-ACC-MISMATCH with R-S18's retired message" (F1);
- "(v1.0) a later act naming a known thing changed in --previous is refused E-ACC-MISMATCH with R-S18's per-key message";
- "(v1.0) every mapping accepted has its entry's attribution, or the act's when the entry has none (R-S43)";
- "(v1.0) every thing written with the act's acceptance has the latest attribution that bears on it (R-S43; of equal times the last: mappings in key order, then merges, then splits)";
- V-S6: "(v1.0) every acceptance of a mapping or a thing is {decision, by, at} with a non-empty by and an at of the fixed form (R-S43)", and its date/time clause extended to R-S43's attributions.

F2 is judged by the model (R-S35, R-S42 at save; R-S17 R6 at carry through the judge's `carriedV1`). G4's sequences now
draw per-entry `report`/`by`/`at`, merges as objects, splits with `by`/`at`, and R-S43's malformed attributions.

**J-M6-3 (product defect, C-S6).** An act in which two or more `accept` entries carry a `report` that does not cover
their key is refused E-ACC-UNCOVERED naming the first such entry in `decisions` order, not in key order. R-S18: "within
a code, the first failing key in key order is named", and "an entry whose `report` does not cover its key is
E-ACC-UNCOVERED, in that code's place in this order". Found 9 times in a scale-0.2 check run (`m6/judge/d-vs/`), and
reproduced by the judge directly: `d3-check/V-S9/9`, entries 123 `ot:Café 17` and 138 `at:Site 16/IP Address`; the CLI
names `ot:Café 17`; key order names `at:Site 16/IP Address`. W-CS6-Δ83 (f) has one failing entry, so no witness sees it.

## D4. Scenes (`harness/h-o1.mjs`; commit `b13a0ec`)

H-O1 **72/72** (was 56), H-O3 **16/16** (`m6/judge/d-scenes/`). New: W-PRO1-Δ18 (with (b), the Accepts in the other
order), Δ19 (and (b)), Δ20 (a) and (b), Δ21 (a) and (b), Δ22, Δ23 (a) and (b); W-PRO8-Δ12, Δ13, Δ14, Δ15; W-PRO7-Δ2 (b).
Restated: W-PRO1-Δ14, Δ16, W-PRO7-Δ2 (a), W-PRO8-Δ2, Δ11.

The registrar's sequence (W-PRO1-Δ18) saves as made, in one act: the SDD equals `minimal/sdd-org-cc-known.jsonld` except
the times; the mapping and thing `ot:Organization` by Aaron Damiano, Cost Center's by Dana, each `at` within its own
Accept click, Dana's the later; Name's mapping byte-identical; the not-recorded text never appears; the export holds
exactly reconsider, decide, decide with the SDD's names and times.

One H-O3 run had W-PRJ-Δ5 fail once (the context menu not shown within 30 s after Shift+F10). It passed alone three
times and in the next full run; it is reported as open, intermittent, and kept (`h-o3-run1.*`). Three readings were made
in writing the scenes, for the registrar to confirm: W-PRO8-Δ14 compares `open` as a set ("all three keys"); the
start-without note is read without its button's label; in W-PRO7-Δ2 (a), "no row" means none beyond the contract's own
FL-NSC-FINDING rows. Not covered: the registrar's sequence and the Reject thing scenes in project mode (H-O3 has no new
scenes).

## D5. V-O1 to SDD-operator V-O1 "Acts as performed" (`harness/props/v-o10.mjs`; commits `f48377d`, and the fixes of D6)

Clause names now quote V-O1 (2026-12-13): "one act per act-performing action, in order (a missing, extra or reordered
act fails)"; "each act with its kind, its target and its arguments (a retargeted act fails)"; "each act with the name
in Your name (a misattributed act fails)"; "each act with the time of the click"; "every Clear decision with the act
it clears"; "Reject thing as CV-O2's per-item acts, in key order"; "an act on an item names the reply it was made on";
the save: no save gives `This save would not record your decisions as made, on {key}.`; the one exception (a chosen
relation that no longer fits is cleared with CV-O2's text and no act); the same reply checked again keeps its acts (one
clause) and changes nothing (another); a different reply inherits nothing; Cancel or Escape records no act.

- **Reject thing's scope (CV-O2).** (a) the type, (b) the attributes currently about the thing, (c) every reference and
  containment with an end at the type, reconsidered (carried, not yet reconsidered) or cleared (decided in the
  session), never rejected; one with neither is left as it is. The ends come from the inventory (a reference's owner
  and target; a containment's key and container). 114 Reject thing acts reached (c), 269 items.
- **J-M6-1 is a page failure.** The exemption for the null-equivalents act is gone: V-O1 says every act carries "the
  name in **Your name** and the time of the click", so an act without them fails the name and time clauses.
- **The not-recorded text fails** wherever a save gives it.
- **Cancel and Escape** are drawn on the Merge and Split dialogs (15%); the state must not change, and the next export
  must show no act in its place.

Six harness defects were found in the D6 runs and fixed (D6.2), with the failure cap raised. None of the fixes
weakens a clause: each makes the harness's expectation follow the spec text it quotes.

## D6. Runs on `8551a9e7`

### D6.1 V-O1 to V-O3, seed `m4-v1.0-vo`, n = 300

```
node harness/props/v-o10.mjs --n 300 --seed m4-v1.0-vo --jobs 4 --out <dir>/v-o10.json
```

Two runs were made. The first used the harness at `f48377d` (`m6/judge/d-v-o-8551a9e7/`). The second used the harness
with the fixes of D6.2 (`m6/judge/d-v-o-8551a9e7-fixed/`, the run of record). Four sessions were then rerun by seed
with the last two fixes (`…-fixed/rerun-by-seed/`). Both runs completed 300 of 300 sessions with no crash, and the
CLI's guard log is empty in both (2,925 and 3,127 calls).

| Property | Run 1 (`f48377d`) | Run of record | After the reruns by seed |
|---|---|---|---|
| V-O1 | 155 / 300 (145 fail) | 163 / 300 (137 fail) | 165 / 300 (135 fail) |
| V-O2 | 300 / 300 | 300 / 300 | |
| V-O3 | 300 / 300 | 300 / 300 | |

`props-verdict --expect V-O1,V-O2,V-O3 --require-full` on the run of record gives **violated (exit 1)**: 137 cases
and 0 incomplete (`…-fixed/v-o10-verdict.txt`).

Run 1's `props-verdict` counted 129 violations, not 145. Its failure list stopped at 400 entries
(`failuresTruncated`). `harness/props/common.mjs` now keeps up to 5,000. Sessions 271–297 were rerun alone with the old
harness and the raised cap (`…/d-v-o-8551a9e7/rerun-271-297/`). Each of the 27 sessions passed or failed as in run 1, and
the rerun gave the failures that were not listed: 271, 273 and 280 are J-M6-4 (and J-M6-1).

The run of record's counts:

- exports compared: 1,116;
- work files compared: 193;
- saves judged: 876 (549 downloaded, 327 refused), and none gave the not-recorded text;
- Reject thing acts reaching CV-O2 (c): 117, with 277 items;
- Reject thing after a merge: 40;
- the same reply checked again after its section went: 62;
- of those checked again, validated against a superseded prompt: 41 (Q-D2).

**Every failing session, by case (the run of record, with the four reruns).** There are 135 failing sessions.

| Sessions | Class |
|---|---|
| 108 sessions | **J-M6-1** only |
| 4, 7, 12, 122, 143, 176, 222, 255 | **J-M6-4** only |
| 6, 15, 49, 67, 78, 88, 93, 96, 110, 149, 164, 177, 248, 257, 271, 273, 280 | **J-M6-4** and J-M6-1 |
| 68 | **open, Q-D3** (the builder's reading 4) |
| 209 | **J-M6-2**, which recurs |

**Not J-M6-1.** Ten failing sessions do not fail J-M6-1: the eight J-M6-4-only sessions, 68 and 209. Every name and
time failure in both runs is on a `setNullEquivalents` act, and every such act lacks both. No other act kind fails the
name or the time clause.

- **J-M6-4** fails "checking the same reply again changes nothing: no second section, the sections and the reply each
  item is shown with as they were (CV-O2)". When a reply that is not the latest checked is checked again, the page
  moves the items back to it, and it removes or empties the sections of later replies.
  - Session 4: checking `90617fe7` again takes the sections from 3 to 2, and the items of reply `5387b515` disappear.
  - CV-O2: "Pasting and checking the same reply again is not an act and changes nothing: no second section, and every
    decision and act made on it … is kept".
  - The clause that the acts are kept passes in every session. What changes is which reply an item is shown with, and
    so which reply a later Accept takes.
- **68** fails "every SDD saved records exactly the decisions held (CV-O3 v1.0)".
  - A Split was made while Your name was empty. It is exported `{"act":"split",…,"by":""}`.
  - At the next save, made with Your name "Bob", the SDD records the split things (`ot:object-type~1ports-protocols-2-2`
    and `th:at:Ports~1Protocols 2/Owner`) as accepted by Bob. Bob made neither an Accept on them nor the split.
  - This is the builder's reading 4 (D7). The spec does not say what an empty name at a split saves as.
- **209** (a project session) fails "each act with its kind, its target and its arguments". Two null-equivalents edits
  in a row on one key (`<b>x</b>, approved`, then ` N/A , -, `) leave one act in the work file, with the second text.
  - This is Task C's J-M6-2, which recurs on `8551a9e7`.
  - V-O1 compares the acts "in a project, in the work file (`sdd-work/4`)" with the actions, "one act per act-performing
    action". So it is a page failure.
  - The harness does not compare exports in a project session. Whether the review details do the same is still not seen.

**The failures of run 1 that were the harness's.** Ten sessions fail only in run 1: 32, 37, 60, 105, 179, 200, 210, 218,
247 and 249. The other failures that went away are 47, 68, 78, 93, 111, 264 and 268's reliance and provenance failures,
and 110's inheritance failure. Sessions of each cause were rerun alone with the page's act record kept (`…/d-v-o-8551a9e7/diag/`: 37, 47, 68, 78,
93, 105, 200, 209 and 218), and every failure of run 1 was matched to a cause. The defects and their fixes are listed in D6.2.

**No session depends on R-S18's tie.** No failing clause of V-O1 to V-O3 judges which key a refusal names, so
the tie between covering reports is not reached.

**The drop-confirm control on `8551a9e7`** (n = 12, with the harness at `f48377d`, `--control-drop-act confirm`) catches
the drop. The order clause gives 81 pass and 25 fail, in 8 of the 12 sessions, and every failure is a missing `confirm`
act ("the act exported in its place is …"). The control was rerun with the fixed harness
(`…-fixed/drop-confirm-n12.*`). It gives the same 81 pass and 25 fail in the same 8 sessions, every failure a missing
`confirm` act. Its other failures are J-M6-1, and J-M6-4 in sessions 4, 6 and 7, as in the run of record.

### D6.2 Harness defects found and fixed (`harness/props/v-o10.mjs`, `harness/props/common.mjs`)

Each defect was found from a run-1 failure, reproduced alone by seed, and fixed so that the expectation follows the text
the clause quotes. No clause was removed or loosened.

1. **The same reply checked again was checked against the wrong prompt.**
   - Affected: reliance and provenance in 32, 47, 78, 93, 111, 179, 247, 249, 264 and 268; 68's reliance; 47, 78 and
     93's SDD clause, which followed from it.
   - The draw had the CLI check the old text against the current prompt of the paste's batch.
   - The page checks a reply against the latest prompt of the session that has the reply's `batch`, a superseded one
     included. Which prompt is meant is not stated (Q-D2).
   - The CLI is now run on every prompt built in the session, and every output joins V-O3's corpus.
   - A reply the page validates must be shown under the report that the CLI gives for one of those prompts, on the same
     inputs. A reply it rejects must be one the CLI rejects on one of them.
   - Otherwise reliance fails and lists the CLI's verdict on each prompt.
2. **The different-reply check counted a known thing's confirmation and split as inherited.**
   - Affected: 60, 110, 200 and 210.
   - A known thing is one thing in every reply, named by key (V-O1: "a thing by report and id, or by key"; SDD R-S39).
     Its Confirm assessed and its split are on the key and are shown under whichever section shows it.
   - A known block, and a split block of a known thing, are no longer counted.
3. **Clear decision on a confirmation carried by a merge.**
   - Affected: 37.
   - A confirmation is shown on the block of the thing that survives the merges. R-S38: an entry naming a thing merged
     into the survivor covers it.
   - So Clear decision on t1's block clears the Confirm assessed act that named t2 when t2 was merged into t1.
   - The act cleared is now judged by its `clears` index: a `confirm` act on the same thing.
4. **The thing's acceptance name was checked against the names of Accepts only.**
   - Affected: 105, 200 and 218.
   - R-S43: a thing written with the act's acceptance takes "the latest attribution that bears on it". That includes
     merges and splits. A split by a name that made no Accept is a name the thing may bear.
   - The names of the merges and splits since the reload now count.
   - Session 68 is not covered by this fix: its split was made with the empty name, and the SDD shows Bob.
5. **The pick of the report shown, for a reply checked again after its section went.** (Found in the run of record.)
   - Affected: 69, 256 and 282.
   - The pick now falls back to the report the reply had before, then to the first that validates.
6. **The fix of point 2 still counted a split block of a known thing whose block was not shown.** (Found in the run of
   record, 110.) Fixed as described in point 2.
7. **The failure cap was 400** (`common.mjs`). It is now 5,000.

Fixes 5 and 6 came after the run of record. They can change only sessions that failed on reliance or on inheritance:
the pick's new choices come after the old ones, and the inheritance check only narrows. So 69, 110, 256 and 282 were
rerun by seed:

| Session | Result |
|---|---|
| 69 | pass |
| 282 | pass |
| 256 | J-M6-1 only |
| 110 | J-M6-4 and J-M6-1 |


### D6.3 H-S1 on the host (`m6/judge/d-h-s1-host/`)

`harness/h-s1.sh` at full scale, guard on, no Docker, prop-008 `16090c6` (CLI sha256 `3dbf6ecc…`): **exit 1 (fail)**,
0 incomplete. Guard controls 2/2 and 1/1; runner 560/0/0; guard log empty (no network attempt in 32,525 CLI calls).

| Suite | n | pass | violated |
|---|---|---|---|
| V-S1 (CLI half) | 441 | 441 | 0 |
| V-S2 | 400 | 400 | 0 |
| V-S3 | 200 | 200 | 0 |
| V-S4 | 400 | 400 | 0 |
| V-S5 | 333 | 326 | 7 |
| V-S6 | 672 | 672 | 0 |
| V-S7 | 200 | 200 | 0 |
| V-S8 | 200 | 200 | 0 |
| V-S9 | 133 | 119 | 14 |
| V-S10 | 18 | 18 | 0 |

After the model fix (D6.4), V-S5 and V-S9 were rerun in full under the same seed
(`m6/judge/d-vs-classify/v-s5-v-s9-model-fix.*`): V-S5 326/333 (the same 7 cases, Q-D1), V-S9 120/133 (13: J-M6-3 in
11 cases (/64 also Q-D1), Q-D1 alone in /96, J-M6-5 in /97; g3/4 passes), V-S6 (G4 sequences) 133/133; the runner still 560/0/0. Which
cases reach J-M6-3 moves a little between runs (V-S9/85 out, /49 in): the CLI's outputs carry the act's time, and
later draws read them. Every key-order failure of both runs is J-M6-3 (`replay-d-h-s1-host-key-order.txt`).

### D6.4 The 21 V-S cases of H-S1, by case

Each case was reproduced from its kept inputs: the CLI rerun on them (black box) and the judge's model run on the same
inputs (`m6/judge/d-vs-classify/`).

| Case | Clause(s) | Class | Why |
|---|---|---|---|
| V-S5/16, /35, /62, g3/69, g3/79, g3/83, g3/93 (7) | C-S6 refuses exactly when the model does (want E-ACC-UNCONFIRMED, got exit 0); a refused accept writes nothing | **open, for the spec (Q-D1)** | the act rejects a type and accepts an attribute about that type's referent thing, so the thing is written (keyed `th:…`); the only confirmation names it as `{report, id}`, "the thing H's reply gives as that type's referent". R-S39 (F3): "A `confirmations` entry naming such a thing is not refused and has no effect". Read as written, the thing is written unconfirmed: E-ACC-UNCONFIRMED. The CLI applies the confirmation. F3 says of the referent "this act does not write it", which is false here; the text did not foresee a rejected type's referent kept by an attribute. |
| V-S9/5, /6, /7, /11, /12, /57, /63, /81, /85, /93 (10) | the refusal names the first failing key in key order (16 acts) | **service defect J-M6-3** (R-S18) | every act: two or more `accept` entries whose own `report` does not cover their key; the CLI names the first in `decisions` order, R-S18 the first in key order. Checked on each act: the CLI's key is the first in decisions order, the model's the first in key order. No act depends on R-S18's tie between covering reports: every failing entry carries its own `report` (R-S43), and the model flags a tie as ambiguous and does not judge it. |
| V-S9/64, /96 (2) | J-M6-3 as above, and want E-ACC-UNCONFIRMED, got exit 0 | **J-M6-3** and **open (Q-D1)** | as above; the second act has F3's case (rejected type, attribute about its referent accepted, confirmation by `{report, id}`) |
| V-S9/97 | want E-ACC-THING-ACT, got exit 0 | **service defect J-M6-5** (R-S39 thing reference) | a confirmation `{"key": K}` with K a thing of `--previous` that this act neither carries nor names again (its attributes are decided again on a reply's thing `t2`); the reply thing takes the free key K ("gets its key back"). R-S39: `{"key": K}` is "for a thing of the previous SDD that this act writes before its merges and splits (carried, or named again in this act)"; R-S38: "one naming no thing of the act is E-ACC-THING-ACT". The CLI resolves K to the new thing by its key ("SDD never … infers identity … from a key"). |
| V-S9/g3/4 | the model writes, the CLI refuses E-ACC-THING-ACT `ent:e0` (3 acts); key `ent:e0`, want `ent:e1` (1 act) | **judge-model defect, fixed** | a known referent named again by an attribute while its type is open, merged with a carried referent. The model counted a thing as a referent only while its type's mapping was in the act; R-S39 rule (1) ("a referent's key being its type's"), R-S39 ("a referent thing is written only while its type's mapping is in `mappings`") and R-S40 ("a referent thing is carried iff its type's mapping is carried") make a referent the thing keyed by its type's key. Two referents: E-ACC-THING-ACT, the earlier key `ent:e0`, as the CLI says. Fixed in `tools/lib/accept-model.mjs`; V-S5 and V-S9 rerun in full under the same seed (below). |

### D6.5 V-S1's browser half

Command: `node harness/props/v-s.mjs --only V-S1 --seed d-vs1-browser --jobs 4` (`m6/judge/d-vs1-browser/`). It ran on
the page `8551a9e7`, after the V-O runs, with nothing else running.

The result is **V-S1 441/441, exit 0**, in 1,851 s. The CLI half runs every case. Of those, 10 finish early and 431 go
on to browser parity. Every browser clause passes:

- batch count: 429;
- prompt bytes (Copy prompt): 639;
- saved SDD bytes, with `acceptance.at` masked: 243;
- the browser SDD is canonical: 243;
- repair prompt bytes: 243;
- no request after load: 431;
- the FL-NSC-FINDING rows and the readiness text are the CLI inventory's: 222 each;
- the NSC plan lists: 191;
- the refused contract: 2;
- C-S3 and C-S6 after C-S7: 10, 50, 50 and 43.

The guard log is empty for every CLI call.

## D7. The builder's readings, the notRecorded guard, and session 125

The readings are judged against the spec at `16090c6` (`m6/builder.md` §3 and §5). The page was used as a black box.

1. **Reject thing (c): a carried item that is already reconsidered, with no decision, gets no act.**
   - Consistent with CV-O2: a carried item not yet reconsidered is reconsidered; one decided in the session is cleared;
     "one with neither is left as it is".
   - V-O1's scope clause holds it: 117 Reject thing acts reached (c), with 277 items, and none failed.
2. **Where a keyless E-ACC-THING-ACT goes: the first merge, then split, that C-S6 refuses alone with those before it.**
   - Consistent with CV-O3's "the first such act in the order the save gives them".
   - W-PRO1-Δ23 and W-PRO8-Δ14 pass.
3. **The binding row: E-ACC-MISMATCH with no key, rule R-S18, and a `value` that is one report's
   `previousSddSha256`.**
   - This is narrower than CV-O3's "E-ACC-MISMATCH with no key" (beside the previous SDD).
   - Any such refusal from the page's own save is the binding, so the narrowing changes nothing a person sees. Noted,
     not a defect.
   - W-PRO8-Δ15 passes.
4. **The act's top-level `by` is Your name at the save, else the latest decision's. A merge or split made with Your
   name empty bears the act's `by` and the save time.**
   - The first half is harmless: under R-S43 an entry's, a merge's or a split's own `by` and `at` win.
   - The second half departs from V-O1 ("each act with the name in **Your name** and the time of the click") and from
     CV-O3 ("each merge and split with the name and time of its act"). A merge made at 10:00 with the name empty and
     saved at 10:05 is recorded at 10:05 under another name.
   - **For the registrar:** either the page should not offer Merge and Split while Your name is empty, or the saved
     attribution should be the empty name and the click time. R-S43 requires a non-empty `by`, so the first is the
     consistent choice.
   - **V-O1 reaches it** (session 68; D6.1). This is classed as open (Q-D3), not as a page defect, because the spec does
     not say what an empty name at a merge or split saves as.
5. **A cleared relation adds no act. The save writes `relation` as null, because the relation is not effective.**
   - Consistent with V-O1's exception and CV-O2's text.
   - V-O1's relation-cleared clause holds it, with no failure.

**The notRecorded guard.** CV-O3 keeps the text as a defect check: "no valid combination of decisions reaches it, and
V-O1 counts it as a failure".

- The guard should stay. It costs nothing when it is not reached, and it turns a silent mis-record into a refusal.
- V-O1 fails any save that gives the text. No save gave it: 876 saves in the run of record and 873 in run 1.
- H-O1's W-PRO1-Δ18 to Δ23 never show it.

**Session 125 (the mis-keyed Accept of Task C) does not recur.**

- On `8551a9e7`, session 125 fails only the name and time clauses on its null-equivalents act (J-M6-1), in both runs.
- Every Accept in it is exported with its own key, reply, name and time.
- No session of either run fails the target clause on an Accept. The only target failure is 209's null-equivalents act
  in the work file (J-M6-2).
- Task C's question, whether it was the harness or the page, stays unsettled. Nothing like it was seen in 600 sessions.

## D8. Findings for the registrar

**Page and service defects**

- **J-M6-1 (page; V-O1, "each act with the name in Your name … and the time of the click").**
  - The null-equivalents act is exported (`sdd-relay-material/3`) and written to the work file (`sdd-work/4`) with no
    name and no time: `{"act":"setNullEquivalents","key":…,"text":…}`.
  - Every other kind of act carries both.
  - It fails V-O1 in 125 of the 300 sessions, and alone in 108.
- **J-M6-2 (page; V-O1, the work file) recurs.**
  - Two null-equivalents edits in a row on one key leave one act in the work file.
  - Seen in session 209 (project mode), as in Task C.
- **J-M6-3 (service, C-S6; R-S18).**
  - When two or more `accept` entries carry a `report` that does not cover their key, E-ACC-UNCOVERED names the first
    entry in `decisions` order, not the first key in key order.
  - 18 acts in 12 H-S1 cases.
  - It does not depend on the tie between covering reports: every failing entry carries its own `report`.
- **J-M6-4 (page; CV-O2, the same reply).**
  - Checking a reply again when it is not the latest checked moves its items back to it, and removes or empties the
    sections of later replies.
  - CV-O2: "Pasting and checking the same reply again is not an act and changes nothing: no second section …".
  - The acts are kept, but which reply an item is shown with changes. So the provenance of a later Accept changes.
  - 25 sessions. W-PRO1-Δ22 has one reply, so it does not see this.
  - If "the latest validated reply" is meant as the latest *checked*, the text needs to say so.
- **J-M6-5 (service, C-S6; R-S39, thing reference).**
  - The defect: a confirmation `{"key": K}` names a thing of `--previous` that the act neither carries nor names again.
    It is resolved to the new reply thing that takes the free key K. R-S38 requires E-ACC-THING-ACT.
  - One case, V-S9/97.
  - The page names reply things by report and id, so it does not reach this.

**Open, for the spec**

- **Q-D1 (R-S39, F3).** The case is a type rejected in the act, whose referent an accepted attribute still names.
  - The thing is written. F3 says a confirmation naming it "has no effect", which leads to E-ACC-UNCONFIRMED.
  - F3's message says "this act does not write it".
  - The CLI applies the confirmation.
  - Which is meant? 11 acts in 9 H-S1 cases.
- **Q-D2 (CV-O2, RV-O1).** Which prompt is a pasted reply checked against?
  - The page checks it against the latest prompt of the session that has the reply's `batch`, including a superseded
    prompt.
  - Of the replies checked again, 41 were validated against a prompt that a later Build prompt had replaced.
  - Is a reply to a superseded prompt to be checked against it at all?
- **Q-D3 (the builder's reading 4).** A merge or split made with Your name empty is saved under the name and time at
  the save. V-O1 reaches it in session 68.
- **R-S18's tie** between covering reports of one round (spec.md §5, question 6) is still open. No failure in Task D
  depends on it.

**Judge-model and harness defects (fixed).**

- The model's definition of a referent (D6.4, V-S9/g3/4).
- Seven V-O harness defects (D6.2).

## D9. Not verified

- **J-M6-2's export.** The harness does not compare the review details in a project session. Whether two edits in a row
  in the review details also make one act is not seen. The case was not reduced to a minimal scene.
- **An empty-name merge.** How the SDD attributes it was not seen. Only the split of session 68 reached Q-D3.
- **The page's prompt choice** for a reply (Q-D2). It was inferred from the black box, from which prompt's CheckReport
  the page shows. The page was not read.
- **Project mode.** H-O3 still has no scenes for the registrar's sequence or Reject thing (as in D4).
- **W-PRJ-Δ5's intermittent failure** (D4) was not explained.
- **J-M6-3's set of cases** moves a little between runs: the CLI's outputs carry the act's time, and later draws read
  them. Every key-order failure in both runs was checked and is J-M6-3. The exact set is not reproducible run to run.
- **The run of record predates fixes 5 and 6.** Those fixes were checked on the four sessions they can change, not by a
  third full run.

---

# Task E: judging the fixed build (prop-008 `ea847f4`, page `96c1b02e`)

Written by the independent judge (Claude, an agent) at the direction of Aaron Damiano, registrar, relayed by the
orchestrator. Worktree `p8-m6judge2`, from prop-008 at `ea847f4`. `node tools/build-site.mjs` gives `dist/index.html`,
2,440,904 bytes, sha256 `96c1b02e183cb8ccf07fa8c1d4ff40a118c67e15e1e3bf11459f8cf210c270b9`, as the orchestrator gave
it. The rules are unchanged: `src/`, `site/` and `aids/` were not read; the page and `src/cli/sdd.mjs` were used as
black boxes; Docker was not started; nothing was pushed or merged. `m6/builder-fix.md` was read as claims to test.

## E0. Summary

**Verdict: the five fixes hold. The release still fails H-S1 and V-O1, but on nothing the builder was asked to fix.**

- No fixed defect fails in any run. J-M6-1 to J-M6-5 each pass their witnesses, their scenes, and the Task D cases kept
  as regressions.
- Every remaining failure is one of two things:
  - open for the registrar: Q-D1 (6 H-S1 cases) and Q-D3 (V-O session 68), as in Task D;
  - one new page defect, J-M6-6 (V-O session 110). It is not a regression: the page of Task D, `8551a9e7`, does the
    same on the same steps.
- No harness defect is left. One was found in the run of record (session 105) and fixed, and the session passes when
  rerun by seed.

**Counts per suite, on `96c1b02e` and prop-008 `ea847f4`**

| Suite | Result | Failures |
|---|---|---|
| Runner (`tools/run-witnesses.mjs`) | 577 pass, 0 fail, 0 pending | none |
| H-O1 | 76/76 | none |
| H-O3 | 17/17 | none |
| H-S1 on the host, guard on | exit 1: runner 577/0/0, guard controls 2/2 and 1/1, guard log empty | 6 cases, all Q-D1 |
| V-S1 (CLI half, in H-S1) | 441/441 | |
| V-S1 browser half (alone, after the other runs) | 441/441, exit 0 | none |
| V-S2, V-S3, V-S4 | 400/400, 200/200, 400/400 | |
| V-S5 | 343/347 | /17, /18, /97, g3/53: Q-D1 |
| V-S6, V-S7, V-S8 | 720/720, 200/200, 200/200 | |
| V-S9 (with the 14 Task D regressions) | 145/147 | regd-64, regd-96: Q-D1 |
| V-S10 | 18/18 | |
| V-O1, seed `m4-v1.0-vo`, n = 300 | 297/300, 0 crashed | 68: Q-D3; 105: harness, fixed; 110: J-M6-6 |
| V-O2, V-O3 | 300/300, 300/300 | |
| drop-confirm control (n = 12) | V-O1 4/12: 27 failures of the order clause | the 8 sessions with a Confirm assessed act, as it should |

**Remaining failures, grouped by cause**

| Cause | Cases | Count |
|---|---|---|
| Open, Q-D1 (R-S39, F3) | V-S5/17, /18, /97, g3/53; V-S9 regd-64, regd-96 | 6 cases (12 clause failures) |
| Open, Q-D3 (an attributed act with Your name empty) | V-O 68 | 1 session (4 clause failures) |
| Open, Q-D2 or R-S18's tie | none fails on them | 0 |
| New page defect J-M6-6 (CV-O2) | V-O 110 | 1 session (2 clause failures) |
| Fixed-defect regression | none | 0 |
| Harness defect still open | none (105 fixed, passes by seed) | 0 |

## E1. Runner (`tools/run-witnesses.mjs`; commit `f579bdd`)

**577 pass, 0 fail, 0 pending** (`m6/judge/e-runner/run-witnesses.txt`; it was 560).

- `witness-check`: ok, 243 files, 4,843 digests, 28 prompts.
- `registry-check`: ok, 539 rows, 537 governed files.

Seventeen checks were added, each from the witness text at `ea847f4`. A refusal is judged by its exit, its one-line
`{code, key}` and nothing written. A file is judged by its bytes, and every fact the text states is asserted.

| Witness | What the runner checks |
|---|---|
| W-CS6-Δ94 | The server report covers exactly `ct:ot:Blade Server`, `ct:ot:Hard Drive` and `ot:Server`, and is bound to `full/sdd.jsonld` as A and B are. (a) and (b) give `at:Person/Manager` in both orders. The control (Δ83 (f)) gives `ot:Person`. |
| W-CS6-Δ95 | The Cost Center report covers exactly Cost Center. (a) and (b) give Name. The control, Δ25's decisions, gives `minimal/sdd-merged.jsonld`. |
| W-CS6-Δ96 | E-ACC-RELATION on Cost Center, with `relations`' members in either order. The control, Δ26, gives Name. |
| W-CS6-Δ97 | `proposal-org-cc-new.txt` is rebuilt byte for byte from the two changes the text states. The sha256 prefixes `e89d69dd`, `4047eb3d`, `c08d962c` and `a7bbee95` are checked. C-S4 gives the report's bytes. The confirmation and the merge (b) by `{key}` are E-ACC-THING-ACT with that key. Control 1 gives `minimal/sdd-org-cc-new.jsonld`, with every fact the text lists. Control 2 (`{report, id}` of t1) gives the same SDD. |

## E2. Scenes (`harness/h-o1.mjs`, `harness/h-o3.mjs`; commit `f579bdd`)

H-O1 **76/76** (it was 72) and H-O3 **17/17** (it was 16), on `96c1b02e` (`m6/judge/e-scenes/`).

New scenes:

- W-PRO1-Δ24 (a) and (b);
- W-PRO1-Δ25;
- W-PRO1-Δ26, with its control session that has no second check;
- W-PRJ-Δ15.

**How the field is driven.** Each null-equivalents entry is made as the scenes say: "enter ` N/A , -, ` and leave the
field (Tab)". The harness focuses the field, replaces its text key by key, and presses Tab. The act's window runs from
the first keystroke to leaving the field ("a time within the window from the entry's first keystroke to leaving the
field").

**Controls.** The new scenes were run on Task D's page `8551a9e7`, built from `a657d9a`
(`e-scenes/*-on-8551a9e7.*`). Each fails there as its finding says:

- Δ24 (a) and (b): act 4 has no name (J-M6-1).
- Δ25: one null-equivalents act, not two (J-M6-2).
- Δ26: after A is checked again, `ot:Organization` is back in A's section (J-M6-4).
- W-PRJ-Δ15: the work file holds one act, `["setNullEquivalents", key, "TBD, N/A"]`, with no time (J-M6-1, J-M6-2).

## E3. Regressions

- **V-S9** (`harness/props/v-s9.mjs`): `d-h-s1-host/V-S9/5`, /6, /7, /11, /12, /49, /57, /63, /64, /81, /85, /93 and /96
  (J-M6-3), and /97 (J-M6-5).
  - They run in every V-S9 run, under their own seeds and with Task D's generator, as `regd-N`.
  - `--cases regd-5,…` runs them alone.
- **V-O** (`harness/props/v-o10.mjs`): the 125 J-M6-1 sessions, 209 (J-M6-2) and the 25 J-M6-4 sessions of Task D.
  - They are sessions of seed `m4-v1.0-vo`, so every n = 300 run with that seed runs them.
  - `--regressions` runs them alone, and the output names each set with its failing sessions.

**Run alone on `96c1b02e`** (`e-regressions/`, kept with `--keep`):

- V-S9 regressions: 15/17 pass. The two that fail, /64 and /96, fail only Q-D1's clause (open).
- `e-regressions/replay-reach.txt` replays each case on the CLI. 14 acts in 11 cases reach J-M6-3: two or more
  uncovered entries, the first in `decisions` order not the first in key order. The CLI names the first in key order in
  every one.
- /49, /85 and /96 no longer reach it. Their draws move, because the CLI's outputs carry the act's time.
- /97 reaches J-M6-5: op 12's confirmation `{key: th:at:object-type-attribute~1vendor-2~1serial-number-13}` is refused
  E-ACC-THING-ACT with that key, as the model says.

**Harness changes in V-O for the fixed page.** Each cites the text it follows; no clause was loosened.

1. **The null-equivalents entry** is typed and left with Tab (W-PRO1-Δ24, Δ25, W-PRJ-Δ15). Before, it was `fill` and
   then `blur`, which also commits one entry.
2. **An entry that leaves the text as it was** (the same text typed again) commits no change. The scenes speak of
   entries made, and the spec does not say whether such an entry is an act. So either is taken, and an act only when it
   is that act in every respect, as for choosing the relation already chosen. Counted as `nullEqUnchanged`.
3. **The same reply checked again no longer makes it the harness's latest reply.** CV-O2: "changes nothing". W-PRO1-Δ26:
   "the replies keep the order in which they were first checked", and an undecided item stays with "the latest validated
   reply that covers it".
   - Before, the harness moved its model to the reply checked again, as the page at `8551a9e7` did. J-M6-4's own clause
     caught the page.
   - On `96c1b02e`, session 4 showed the old expectation was wrong: Reject thing on the later reply's t2. It is a harness
     defect, fixed before the run of record.
4. **Reject thing's group no longer takes the next action's act** (found in the run of record, session 105; E5.2).
   CV-O2: Reject thing's "acts are those per-item acts, recorded in the key order of their items". An item that
   Reject thing left as it was, and that the next action (an Accept or Reject) decides, is not in the group's reach.
   The next action's act is still required by "one act per act-performing action". The fix was made after the run of
   record started, so the run used the harness without it. 105 was rerun by seed with it.
5. **A different-reply failure now prints every block shown**, with its report, id, items and confirmation. This is
   for diagnosis only: no assertion changed.

## E4. Runs on `96c1b02e`

### E4.1 V-O1 to V-O3, seed `m4-v1.0-vo`, n = 300 (`m6/judge/e-v-o-96c1b02e/`)

`node harness/props/v-o10.mjs --n 300 --seed m4-v1.0-vo --jobs 4`, with the harness of `f579bdd`. The result is
**V-O1 297/300, V-O2 300/300, V-O3 300/300, 0 crashed**, in 3,920 s, with 3,125 CLI calls. `tools/props-verdict.mjs
--expect V-O1,V-O2,V-O3 --require-full`: violated, 3 cases, 0 incomplete (`props-verdict.txt`).

The run covered 4,000 mappings, 1,118 exports and 193 work files. It made 200 null-equivalents entries. 302
same-reply checks were made, 43 of them validated against a prompt that a later Build prompt had
replaced (Q-D2's case, which no clause judges).

**The fixed defects' clauses**, all on the run of record:

| Clause | Pass | Fail |
|---|---|---|
| each act with the name in Your name (J-M6-1) | 3,952 | 0 |
| each act with the time of the click (J-M6-1) | 3,952 | 0 |
| one act per act-performing action, in order (J-M6-2) | 2,622 | 0 |
| checking the same reply again changes nothing (J-M6-4) | 302 | 0 |
| checking the same reply again keeps every decision and act made on it and records none (J-M6-4) | 302 | 0 |

**The Task D sessions kept as regressions** (the JSON's `regressions`):

- J-M6-1: 125 sessions run. Only 110 fails, and not on a name or time clause (J-M6-6, E5).
- J-M6-2: session 209 passes.
- J-M6-4: 25 sessions run. Only 110 fails, and not on a same-reply clause.

**The drop-confirm control** (`--control-drop-act confirm`, n = 12, `drop-confirm-n12.*`). V-O1 is 4/12, with 79
pass and 27 fail on "one act per act-performing action, in order". The 8 failing sessions are exactly those with a
Confirm assessed act, and the 4 that pass have none. The harness still sees a dropped act.

**Rerun by seed** with the final harness (`rerun-by-seed/v-o10-68-105-110.*`; `--sessions 68,105,110`): 105 passes;
68 and 110 fail as in the run of record.

### E4.2 H-S1 on the host (`m6/judge/e-h-s1-host/`)

`sh harness/h-s1.sh` at full scale, seed `e-h-s1-host`, guard on, no Docker, prop-008 `ea847f4`. The result is
**exit 1 (fail)**, 0 incomplete:

- the guard controls pass, 2/2 and 1/1;
- the runner is 577/0/0;
- the guard log is empty: no network attempt.

| Suite | n | pass | violated |
|---|---|---|---|
| V-S1 (CLI half) | 441 | 441 | 0 |
| V-S2 | 400 | 400 | 0 |
| V-S3 | 200 | 200 | 0 |
| V-S4 | 400 | 400 | 0 |
| V-S5 | 347 | 343 | 4 |
| V-S6 | 720 | 720 | 0 |
| V-S7 | 200 | 200 | 0 |
| V-S8 | 200 | 200 | 0 |
| V-S9 | 147 | 145 | 2 |
| V-S10 | 18 | 18 | 0 |

V-S9's 147 are Task D's 133 and the 14 regressions of E3. **No case fails on key order (J-M6-3) or on a thing reference
(J-M6-5)**; in Task D, 12 cases did.

### E4.3 V-S1's browser half (`m6/judge/e-vs1-browser/`)

Command: `node harness/props/v-s.mjs --only V-S1 --seed e-vs1-browser --jobs 4`. It ran on the page `96c1b02e`,
after the V-O runs and H-S1, with nothing else running.

The result is **V-S1 441/441, exit 0**, in 1,744 s. The CLI half runs every case. Of those, 10 finish early and 431 go
on to browser parity. Every browser clause passes:

- batch count: 429;
- prompt bytes (Copy prompt): 619;
- saved SDD bytes, with `acceptance.at` masked: 246;
- the browser SDD is canonical: 246;
- repair prompt bytes: 246;
- no request after load: 431;
- the FL-NSC-FINDING rows and the readiness text are the CLI inventory's: 222 each;
- the NSC plan lists: 194;
- the refused contract: 2;
- C-S3 and C-S6 after C-S7: 49, 49, 43 and 7.

The guard log is empty for every CLI call.

## E5. Every failure, by case

### E5.1 H-S1's 6 V-S cases: open, Q-D1

Each case was replayed on the CLI (black box) from its kept inputs, with the judge's model on the same inputs
(`m6/judge/e-classify/replay-accepts.mjs`, outputs in `m6/judge/e-h-s1-classify/`). The detector prints Q-D1's shape:
the CLI exits 0, the model refuses E-ACC-UNCONFIRMED, and a confirmation `{report, id}` names the referent of a type
rejected in the act while an attribute accepted in the act is about it.

| Case | Clauses | Class | The act |
|---|---|---|---|
| V-S5/17 | C-S6 refuses exactly when the model does; a refused accept writes nothing | **open, Q-D1** | op 0: `13012d0a\|t8`, type `ot:object-type~1cafe-4-4` rejected, `…cafe-4~1start-25` accepted about it (and `t14` likewise) |
| V-S5/18 | the same | **open, Q-D1** | op 1: `cac8a76c\|t8`, type `ot:object-type~1rack-26-26` rejected, `…rack-26~1label-153` accepted about it |
| V-S5/97 | the same | **open, Q-D1** | op 2: `57cc18d0\|t4`, type `ot:Data "Center" 11` rejected, `at:Data "Center" 11/Status 4` accepted about it |
| V-S5/g3/53 | the same | **open, Q-D1** | op 1: `fd36e01d\|t5`, type `ent:e2` rejected, an `att:e2/…` attribute accepted about it |
| V-S9/regd-64 | the same (V-S9's wording) | **open, Q-D1** | op 4: `75083012\|t17`, type `ot:object-type~1ticket-9-9` rejected, `…ticket-9~1ip-address-2-25` accepted about it. Its J-M6-3 act (op 7, four uncovered entries) now names the first in key order |
| V-S9/regd-96 | the same | **open, Q-D1** | op 5: `d4ae6c4e\|t2`, type `ot:object-type~1cost-center-25-25` rejected, `…cost-center-25~1serial-number-172` accepted about it |

In every case the model's refused key is the key of that thing, and the CLI writes the SDD with the confirmation
applied. Nothing else fails. The model's ties are empty in all six (`ambiguous []`), so none depends on R-S18's tie.

### E5.2 V-O: 68, 105, 110

| Session | Clauses | Class |
|---|---|---|
| 68 | every SDD saved records exactly the decisions held (CV-O3 v1.0), 4 failures | **open, Q-D3**, as in Task D. The split at trace step 2 is made with Your name empty. The saves at steps 12 and 26 attribute the thing to the name at the save (Bob, then `Name "quoted" \ back`). |
| 105 | Reject thing as CV-O2's per-item acts, in key order | **harness defect, fixed and rerun by seed** (below) |
| 110 | a different reply inherits nothing from an earlier one (CV-O2); confirmations change only on Confirm assessed | **new page defect J-M6-6** (below) |

**105, the harness.** Here is what happened in the recording (`diag/rec/session-105-acts.json`):

- Alice rejected `at:Rack 🖥 0/Start` at 00:46:25.
- At 00:46:30.7, Alice pressed Reject thing on `t2`. Its acts are the three rejects of `Active`, `a~1b~0c` and
  `object-type-attribute~1rack-0~1name-0`, in key order.
- At 00:46:31.6, she rejected `Start` again, on another reply. That act is stamped 00:46:31Z.

The harness counts in Reject thing's reach any item already "Rejected by" the same name. It took `Start`'s act, made
in the same second, as a fourth act of the group, and then found the group out of key order. Item 4 of the harness
changes fixes this: an item the act did not change, which the next action decides, is not in the group's reach. The
next action's own act is still required, so a missing or extra act still fails "one act per act-performing action".
The page `8551a9e7` fails the same way on the same seed (`diag/s105-110-on-8551a9e7.*`). With the final harness,
105 passes when rerun by seed.

**110, J-M6-6.** It was reproduced by replaying the session's recorded interactions on the page
(`diag/repro-110/replay.mjs` on `diag/rec/session-110.json`; `replay-96c1b02e.txt`). These are the steps:

1. The previous SDD has the known thing `th:at:Network 0/Email`. Its block holds
   `at:object-type-attribute~1network-0~1owner-2`.
   It gets Confirm assessed by `Name "quoted" \ back`.
2. Reply `6cbf33d9`'s `t1` is merged with `th:at:Network 0/Email`. The known block goes, and `6cbf33d9`'s `t1` now
   shows the confirmation. This agrees with "The block of the thing merged away is removed, its items shown under the
   survivor's block".
3. A different reply is checked (`280cb684` in the replay). It maps `owner-2` with `"about": "th:at:Network 0/Email"`,
   and its own `t1` is `ot:Network 0` and `at:Network 0/Email`.
4. The new reply's section then shows **two blocks, each headed `t1` and marked as that reply's `t1`**:
   - one with `ot:Network 0` and `at:Network 0/Email`, unconfirmed;
   - one with `owner-2`, carrying the step-1 confirmation
     `Evidence and rationale assessed by Name "quoted" \ back. …`.

The text:

- CV-O2: "Thing ids repeat across replies (`t1`); a thing's block is told apart by its section and its report." Here
  two blocks in one section, with one report, both say `t1`.
- CV-O2: "Any other CheckReport is a **different reply** and inherits nothing from an earlier one, whatever ids … they
  share: an act on an earlier reply's thing stays on that thing and names that reply's report." The confirmation was
  made on the known thing, which is merged into `6cbf33d9`'s `t1`. The page shows it on a block that it presents as
  the new reply's `t1`.

What the text gives for `owner-2` is clear: it is shown with the new reply, "inside the block of the thing it is about
in that reply", and that thing is merged away into the survivor. What the text does not give is how that survivor,
a thing of an earlier reply, is headed in a later reply's section. The page heads it as the later reply's `t1`, and
that cannot be right under either sentence above.

- The same replay on `8551a9e7` shows the same two blocks (`replay-8551a9e7.txt`; that replay diverges harmlessly at
  one dismissed Split dialog). So the defect predates the fixes and is not a regression.
- No save or export was compared at this point. Whether the SDD's confirmation is right is not shown here (E7).

### E5.3 Where the open questions stand

- **Q-D1:** 6 cases (E5.1). In Task D there were 9 cases.
- **Q-D3:** 1 session (68).
- **Q-D2:** no failure, because no clause judges which prompt a paste is checked against. 43 same-reply checks were
  validated against a replaced prompt.
- **R-S18's tie:** no failure. The model reports no tie in any failing act.
- **R-S39's key for E-ACC-THING-ACT** (the generator's note): the runner's W-CS6-Δ97 (b) check passes, so the CLI
  gives the reference's own key (`CCK`), the more specific clause, as the witness says. V-S9/regd-97 gives the key
  the model expects.
### E5.4 The builder's readings tested (`m6/judge/e-readings/`, CLI as a black box)

**Reading 5: a confirmation's `{report, id}` still names any thing of a supplied reply. Agrees with the spec text.**

- R-S39 defines a thing reference as `{"report": H, "id": "tN"}` "for a thing of the reply checked by the supplied
  CheckReport whose sha256 is H".
- The 2026-12-13 narrowing is stated for "A `{report, id}` reference in a merge or split".
- R-S38: "Any other confirmation naming a thing that is not written … has no effect".
- On the CLI, a confirmation of t1, which no mapping accepted in the act names, exits 0 with the control's SDD. The same
  t1 in a merge is E-ACC-THING-ACT, `key` null, as the narrowing says. An id that is not in the reply, and a report not
  supplied, are E-ACC-THING-ACT, `key` null.

**The nullEquivalents E-USAGE and R-S18's order. The spec text does not give this refusal, so it cannot agree or
disagree. Its place is open.**

- The CLI refuses E-USAGE (exit 2) with `nullEquivalents names {k}, which is not an attribute decided "accept" in these
  decisions` for a type, or for an attribute decided reject.
- With uncovered keys in the same act, it gives **E-ACC-UNCOVERED** instead. Every other malformed-decisions E-USAGE
  comes first, before E-ACC-UNCOVERED: a malformed entry, and a `nullEquivalents` that is not an object.
- Its detail names the first such key in member order: Name before `ot:Organization`, and the reverse when the members
  are swapped.
- R-S18: "malformed decisions … keep their earlier precedence over every refusal below". If this check is a malformed
  decision, the CLI's order disagrees with R-S18, and its detail does not follow "the first failing key in key order".
- No rule states the check (S-O3 and R-S39 list `nullEquivalents` only as a member). This is the builder's open point 2,
  for the registrar.

## E6. Findings for the registrar

**The builder's fixes, tested as claims**

| Defect | Claim | Evidence on `96c1b02e` | Result |
|---|---|---|---|
| J-M6-1 (page) | the null-equivalents act carries name and time | W-PRO1-Δ24 (a), (b), W-PRJ-Δ15; V-O1 name and time clauses 3,952/0; the 125 Task D sessions | **holds** |
| J-M6-2 (page) | two entries in a row are two acts | W-PRO1-Δ25, W-PRJ-Δ15; V-O1 order clause 2,622/0; session 209 | **holds** |
| J-M6-3 (service) | refusals name the first key in key order | W-CS6-Δ94, Δ95, Δ96; the V-S9 regressions (14 acts in 11 cases reach it, all in key order); no key-order failure in H-S1 | **holds** |
| J-M6-4 (page) | checking an earlier reply again changes nothing | W-PRO1-Δ26 and its control; V-O1 same-reply clauses 302/0 each; the 25 Task D sessions | **holds** |
| J-M6-5 (service) | a confirmation `{key}` names only a thing the act writes | W-CS6-Δ97; V-S9/regd-97 | **holds** |

**Page defect, new**

- **J-M6-6 (page; CV-O2, "a thing's block is told apart by its section and its report"; "a different reply inherits
  nothing").**
  - A known thing confirmed and then merged into an earlier reply's thing is shown, when a later reply maps an attribute
    `about` it, as a second block of the later reply's section.
  - That block is headed and marked as the later reply's `t1`, and it carries the confirmation.
  - V-O session 110. It reproduces on `8551a9e7`, so it is not a regression of the fixes.
  - The text does not say how an earlier reply's survivor is headed in a later reply's section. That may need a
    sentence from the spec, as well as a fix.

**Open, for the spec (unchanged from Task D)**

- **Q-D1:** 6 H-S1 cases. Every one has Q-D1's shape and no other failure.
- **Q-D3:** V-O session 68.
- **Q-D2:** 43 replies were validated against a replaced prompt, and no clause fails on it.
- **R-S18's tie:** nothing depends on it.
- **The nullEquivalents E-USAGE's place** (the builder's open point 2; E5.4).

**Readings**

- The builder's reading 5 (`{report, id}` in a confirmation) agrees with the spec text.
- The nullEquivalents E-USAGE ordering cannot be judged, because no rule states the check. If it is a malformed
  decision, the CLI's order disagrees with R-S18.

**Harness**

- One defect was found in the run of record (session 105) and fixed (E3, item 4).
- Session 4's defect was fixed before the run (E3, item 3).
- The drop-confirm control still catches a dropped act.

## E7. Not verified

- **The run of record predates harness fix 4.** It was checked on 105 by seed, not by a second full run. The fix can
  only remove an act from a Reject thing group when the next action decides an item the group left unchanged.
- **J-M6-6's SDD.** No save was compared at the step where the two `t1` blocks show. Whether the saved confirmation
  and merge are right there is not known. The case was not reduced to a minimal scene. The reproduction is the
  session's 86 recorded interactions.
- **Which cases reach J-M6-3** still moves between runs, because the CLI's outputs carry the act's time. Three of
  Task D's cases (/49, /85, /96) no longer reach it. In the 11 that do, the CLI names the first key in key order.
- **The kept H-S1 case directories** were classified in place, in the run's temporary work directory. They are not
  committed, because they hold 21 MB. Every case is named by its seed, and H-S1 regenerates them.
- **Project mode** in V-O: J-M6-2's export, as in D9.
- **The builder's reading 1** (a null-equivalents act with Your name empty records `by` `""`) was not judged; it was
  not asked. V-O1's name clause passed for every null-equivalents act.
