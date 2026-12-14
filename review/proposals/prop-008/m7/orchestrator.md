# prop-008 M7: the correction round under the registrar's rulings of 2026-12-14

Written by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar and product owner,
2026-12-14. It continues `m6/orchestrator.md`. The rulings are recorded verbatim in
`m6/registrar-rulings-2026-12-14.md`. They authorize one correction round and **not merge, release or M4/M5
signoff, which remain held**.

## 1. The round

| Step | Who | Commit on prop-008 | Record |
|---|---|---|---|
| Rulings recorded | orchestrator | `b6cd6c4` | `m6/registrar-rulings-2026-12-14.md` |
| Spec and fixtures for the rulings; R-S39 key order corrected | spec delegate, generator | `68d836f`, `ec46391` | `m6/spec.md` §9, `m6/generator.md` §8 |
| Page for the rulings | builder | `8c1261c` | `m6/builder-m7.md` |
| Judge Task F on `ec46391` / `9d48efce` | judge | `48e8e0f` | `m7/judge.md` (Task F), `m7/judge/` |
| J-M7-1's inputs (V-O session 175) as a bug report | orchestrator | `47bf2e2` | `m7/j-m7-1/` |
| Eight scenes conformed to Q-D3 A and CV-O2; Q-M7-1 drafted | spec delegate | `76f97f7` | `m7/spec.md`, `m7/spec-open-questions.md` |
| J-M7-1 fixed; the merge note's key follows the save | builder | `2e2152e` | `m7/builder-fix.md` |
| Judge Task G on `bc4dc306` | judge | `6c46deb` | `m7/judge.md` (Task G), `m7/judge-g/` |
| GitHub Actions on `704f416` (page `bc4dc306`): both fail | orchestrator | `aadc40e`, `fa90049` | `m7/ci-704f416/` |
| Judge Task H: V-S9 `g3/17` a gap in the judge's model (fixed); V-O 90 and 120 a page defect, J-M7-2 | judge | `55e5337` | `m7/judge.md` (Task H), `m7/judge-h/`, `m7/j-m7-2/` |
| J-M7-2 fixed: Split… judged against the block it was pressed on | builder | `5274a24` | `m7/builder-fix.md` §9 |
| GitHub Actions on `5274a24` (page `b7a1c04f`): acceptance passes, release fails on session 100 | orchestrator | `5026f33` | `m7/ci-5274a24/` |
| Judge Task I on `b7a1c04f`: no page defect; session 100 open in the text | judge | `384661b` | `m7/judge.md` (Task I), `m7/judge-i/` |
| Q-M7-2 and Q-M7-3 drafted | orchestrator | `ea8f681` | `m7/spec-open-questions.md` |

The separation was kept for every new witness and check:
- The generator wrote from spec text only.
- The builder read no harness except `UI-CONTRACT.md`, and no judge record. It got J-M7-1 as inputs and user
  actions, not the judge's code.
- The judge read no `src/`, `site/`, `aids/` or builder record of this round.
- The spec delegate read no code.

## 2. The candidate

`dist/index.html`, built by `node tools/build-site.mjs` on prop-008 at `5274a24`: **2,462,434 bytes, sha256
`b7a1c04f49af71d6666e871aa64479d520114d16ec2c702ba7f13627f9cc82eb`**. Every later commit changes only `review/`. The
same file is in the registrar's working copy as `dist/sdd-v3.0.0-candidate-b7a1c04f.html` (`dist/` is not committed),
beside the rc.3 `dist/index.html`
(`47a82a54…`), which is unchanged. The hands-on check is `m7/V3-HANDS-ON.md`, kept apart from rc.3's
`project/RC3-CHECK.md`.

Earlier pages in this round:
- `96c1b02e` (through `b6cd6c4`);
- `9d48efce` (`ec46391`);
- `7f214f92` (the builder's first J-M7-1 commit, never on prop-008 alone);
- `bc4dc306` (`2e2152e` to `aadc40e`; J-M7-2 found on it by GitHub Actions).

## 3. Local results on `b7a1c04f` (judge Task I)

| Run | Result |
|---|---|
| Runner, `witness-check`, `registry-check` | 623 pass, 0 fail, 0 pending; both ok |
| H-O1 | 89/89 |
| H-O3 | 19/19 |
| V-S1, browser half | 441/441 |
| V-O1 / V-O2 / V-O3, n = 300, seed `m4-v1.0-vo` | **299/300** / 300/300 / 300/300. Session 60 fails: open in the text, Q-M7-1. |
| Recorded failing seeds 60, 68, 101, 105 (the fixed harness case), 110, 179, 271 | 6/7; 60 fails (Q-M7-1) |
| CI-trial seeds 22, 83, 144, 169, 175, 265, 280 | 7/7 |
| CI `704f416` seeds 90 and 120 (J-M7-2) | 2/2 |
| CI `5274a24` session 100 | **fails**: open in the text, Q-M7-2. It fails the same way on `bc4dc306`, so the J-M7-2 fix did not cause it. |
| Drop-confirm control | fails as it must |
| Builder's suites at `0cfcdc7` | witnesses 278/278, schemas pass, site 100/100, project mode 45/45, browser scenes 68/68 ×3 |

## 4. GitHub Actions

| Commit (page) | Workflow, run | Result |
|---|---|---|
| `704f416` (`bc4dc306`) | Acceptance 49337253095 | **fail**. `local` pass. `h-s1` exit 1, 0 incomplete: V-S9 `g3/17` (the judge's model lacked R-S39's non-empty `attributes` check; the CLI was right). |
| | Release verification 49337259660 | **fail**. `verify` pass. `browser-properties` 4 violations in V-O sessions 90 and 120 (J-M7-2, a page defect, since fixed). |
| `5274a24` (`b7a1c04f`) | Acceptance 49352470949 | **pass**. `local` pass. `h-s1` in docker `node:22` with `--network none`: exit 0, 0 failed, 0 incomplete; every V-S suite at its stated n; guard log empty. |
| | Release verification 49352477150 | **fail**. `verify` pass. `browser-properties` (n = 300, 300 completed): V-O1 299/300 (session 100, Q-M7-2), V-O2 and V-O3 300/300. |

The judge's Task I changed no harness file, so these runs stand for `b7a1c04f`. The workflows have not been run since
the open questions were drafted, because a ruling will change the page or the harness.

## 5. Open for the registrar

The candidate cannot pass while Q-M7-1 (session 60) and Q-M7-2 (session 100) are open. Each one's ruling decides
whether the page or the harness changes.

1. **Q-M7-1** (`m7/spec-open-questions.md`).
   - The case: a merge of known things made in a reply whose section is no longer shown, because a later reply
     covers all its items. CV-O2 does not say where the authoritative block goes.
   - V-O1 session 60 fails on this. The page moves it to the latest section showing the survivor, which the text
     does not say.
   - Options:
     - A: keep the section where the merge was made while the merge is held.
     - B: write the page's fallback into the text.
     - C: count a known thing a reply names as that reply's own, for keeping its section.
   - The spec delegate recommends A. Under A or C the page must change; under B the text must.
2. **Q-M7-2: Reject thing on a reply's thing when the type is shown with a later reply** (CI session 100).
   - Option A: only the reply the type is shown with makes T its referent. The page changes (J-M7-3).
   - Option B: any reply's mapping counts. The judge's scope model changes.
   - The orchestrator recommends A, and the judge leans to it.
3. **Q-M7-3: what a merge note names before R-S39 gives a survivor** (the judge, Task G).
   - Before an Accept writes either merged thing, the note names the reply's type key, as the issued scenes
     W-PRO8-Δ14, W-PRO1-Δ21 (b) and W-PRO1-Δ22 expect.
   - On `bc4dc306` it changes to a `th:` key once attributes about the thing are accepted with its type undecided.
   - CV-O2 does not say what the note names before then.
4. **A merge whose two references are both unresolved `{key}` references.** The text does not say which key the
   refusal names. The generator keys it by the first reference. It is drawn once in H-S1's V-S9 and not judged on its
   key.
5. **Loose scene texts, not failing any run:**
   - W-PRO1-Δ12 (a) says "W-JO1 steps 1–3", which paste no reply (probably 1–4).
   - W-PRO1-Δ9 and W-PRO8-Δ1 say controls "show" before a name is typed. Under CV-O2 they are disabled and
     described.
6. **The builder's readings**, in `m6/builder-m7.md` §4 and `m7/builder-fix.md` §5 and §8:
   - Rule (1) reads "referent" as a referent of the act the save makes.
   - The merge note and the Relation chooser follow the key the save writes.
   - A relation chosen while the type is undecided is cleared, with CV-O2's text, when the type is accepted. This
     was checked by hand only.

## 6. Not verified

- Some V-S9 cases cannot be reproduced from their seed alone. Partway through a run, the draws come to depend on the
  CLI's act time (the judge, Task H; not fixed). The failing CI case was checked on its saved inputs instead.
- After the J-M7-2 split, an empty `Split from` block also appears in the other section that shows the known thing.
  No clause fails on it, and the text does not say where such a block goes (the same ground as Q-M7-1).

- The mutant run was not repeated on this round's commits. The last run (17 of 17 caught) was on `25c0fc1`.
- `tools/comms-inbox.mjs` still installs from a `requirements.txt` that the communications repository no longer
  has. The venv was repaired by hand this session; the tool needs a fallback to `pip install pyyaml`.
