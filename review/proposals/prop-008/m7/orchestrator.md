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

The separation was kept for every new witness and check:
- The generator wrote from spec text only.
- The builder read no harness except `UI-CONTRACT.md`, and no judge record. It got J-M7-1 as inputs and user
  actions, not the judge's code.
- The judge read no `src/`, `site/`, `aids/` or builder record of this round.
- The spec delegate read no code.

## 2. The candidate

`dist/index.html`, built by `node tools/build-site.mjs` on prop-008 at `6c46deb`: **2,461,089 bytes, sha256
`bc4dc306785f1fe3ced40d3bce60bfa7666bdf8b95d8465e8b613ea807f30145`**. The same file is in the registrar's working
copy as `dist/sdd-v3.0.0-candidate-bc4dc306.html` (`dist/` is not committed), beside the rc.3 `dist/index.html`
(`47a82a54…`), which is unchanged. The hands-on check is `m7/V3-HANDS-ON.md`, kept apart from rc.3's
`project/RC3-CHECK.md`.

Earlier pages in this round:
- `96c1b02e` (through `b6cd6c4`);
- `9d48efce` (`ec46391`);
- `7f214f92` (the builder's first J-M7-1 commit, never on prop-008 alone).

## 3. Local results on `bc4dc306` (judge Task G, plus Task F where unchanged)

| Run | Result |
|---|---|
| Runner, `witness-check`, `registry-check` | 623 pass, 0 fail, 0 pending; both ok |
| H-O1 | 89/89 (86 issued, plus the judge's 3 new G2 scenes) |
| H-O3 | 19/19 |
| V-S1, browser half | 441/441 |
| V-O1 / V-O2 / V-O3, n = 300, seed `m4-v1.0-vo` | **299/300** / 300/300 / 300/300. Session 60 fails: open in the text, Q-M7-1. |
| Recorded failing seeds 60, 68, 101, 105 (the fixed harness case), 110, 179, 271 | 6/7; 60 fails (Q-M7-1) |
| CI-trial seeds 22, 83, 144, 169, 175, 265, 280 | 7/7; 175, the J-M7-1 page defect, passes |
| Drop-confirm control | fails as it must |
| Full H-S1 on the host | pass, exit 0, on `ec46391` (Task F). The CLI (`src/core`, `sdd.mjs`) is unchanged since then. |
| Builder's suites at `6770c6a` | witnesses 278/278, schemas pass, site 99/99, project mode 45/45, browser scenes 67/67 ×3 |

## 4. GitHub Actions on the final commit

Pending: both workflows are dispatched on the commit that adds this record. The results are added in a later commit
that changes only `review/`.

## 5. Open for the registrar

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
2. **What a merge note names before R-S39 gives a survivor** (the judge, Task G).
   - Before an Accept writes either merged thing, the note names the reply's type key, as the issued scenes
     W-PRO8-Δ14, W-PRO1-Δ21 (b) and W-PRO1-Δ22 expect.
   - On `bc4dc306` it changes to a `th:` key once attributes about the thing are accepted with its type undecided.
   - CV-O2 does not say what the note names before then.
3. **A merge whose two references are both unresolved `{key}` references.** The text does not say which key the
   refusal names. The generator keys it by the first reference. It is drawn once in H-S1's V-S9 and not judged on its
   key.
4. **Loose scene texts, not failing any run:**
   - W-PRO1-Δ12 (a) says "W-JO1 steps 1–3", which paste no reply (probably 1–4).
   - W-PRO1-Δ9 and W-PRO8-Δ1 say controls "show" before a name is typed. Under CV-O2 they are disabled and
     described.
5. **The builder's readings**, in `m6/builder-m7.md` §4 and `m7/builder-fix.md` §5 and §8:
   - Rule (1) reads "referent" as a referent of the act the save makes.
   - The merge note and the Relation chooser follow the key the save writes.
   - A relation chosen while the type is undecided is cleared, with CV-O2's text, when the type is accepted. This
     was checked by hand only.

## 6. Not verified

- The mutant run was not repeated on this round's commits. The last run (17 of 17 caught) was on `25c0fc1`.
- `tools/comms-inbox.mjs` still installs from a `requirements.txt` that the communications repository no longer
  has. The venv was repaired by hand this session; the tool needs a fallback to `pip install pyyaml`.
