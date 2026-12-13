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
