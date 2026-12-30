# J-M7-2: Split… on a known thing's block in a later reply's section splits nothing

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, relayed by
the orchestrator (Task H). It is for the builder. It describes the page only from outside: the inputs, the actions
and what the page shows.

- **Page:** `dist/index.html` built from prop-008 `704f416`, sha256 `bc4dc306…0145`.
- **Found by:** the release workflow's V-O run (seed `rc-vo-704f416aa853be23fdb6254b9bb6dac208e00c7b`), sessions
  120 and 90. Reproduced locally by seed, and then with the shorter steps below.

## Inputs (this folder)

| File | What it is |
|---|---|
| `schema.json` | the Jira Assets import schema |
| `previous-sdd.jsonld` | the previous SDD, made from that schema by an earlier save |
| `paste-1.txt` | reply 1, for the prompt built at step 4 |
| `paste-2.txt` | reply 2, for the prompt built again at step 8 |

## Steps

Use a browser that cannot open folders, so the page shows **Open previous SDD** and **Open schema**. The V-O runs use
Chromium with `showDirectoryPicker` removed.

1. Load the page. **Open previous SDD**: `previous-sdd.jsonld`. **Open schema**: `schema.json`.
2. Press **Reconsider** on each of these 13 carried items:
   - `at:object-type-attribute~1gro-e-0~1ip-address-2-6`
   - `at:Größe 0/Cost~0Center 2`
   - `at:object-type-attribute~1gro-e-0~1ip-address-0`
   - `at:object-type-attribute~1gro-e-0~1purchase-date-1`
   - `at:object-type-attribute~1gro-e-0~1ip-address-3-12`
   - `at:Größe 0/Start`
   - `at:object-type-attribute~1gro-e-0~1code-2`
   - `at:Größe 0/Cost~0Center`
   - `at:object-type-attribute~1gro-e-0~1owner-3`
   - `at:object-type-attribute~1ticket-1~1email-2-8`
   - `at:Ticket 1/Größe`
   - `at:object-type-attribute~1ticket-1~1cost-center-2-10`
   - `ct:ot:object-type~1ticket-1-1`
3. **Build prompt**, with **Lines per batch** empty. One batch is built.
4. Paste `paste-1.txt` and press **Check reply**. The page shows `Validated: …`.
5. Type `Bob` in **Your name**.
6. Decide these items:
   - **Keep as carried** on `ct:ot:object-type~1ticket-1-1`;
   - **Accept** on `at:object-type-attribute~1gro-e-0~1purchase-date-1`;
   - **Keep as carried** on `at:object-type-attribute~1gro-e-0~1ip-address-2-6`;
   - **Accept** on `at:Ticket 1/Größe`.
7. **Build prompt** again, with **Lines per batch** empty.
8. Paste `paste-2.txt` and press **Check reply**. The page shows `Validated: …`.
   - Reply 1's section stays, because items decided on it are shown there.
   - Each of the two sections now shows a block for the known thing `ot:Größe 0` (`Known from the previous SDD`):
     - in reply 1's section, holding `at:object-type-attribute~1gro-e-0~1ip-address-2-6`;
     - in reply 2's section, holding `at:Größe 0/Start` and `at:Größe 0/Cost~0Center`.
9. Type `Dana Reviewer` in **Your name**.
10. On the `ot:Größe 0` block in **reply 2's** section, press **Split…**.
    - The dialog lists `at:Größe 0/Start` and `at:Größe 0/Cost~0Center`.
    - Check `at:Größe 0/Cost~0Center` only. **Split** is enabled. Press **Split**.

## What the page does

- The dialog closes, but no block `Split from ot:Größe 0` appears, and both `ot:Größe 0` blocks are unchanged.
- The page's status message reads `Choose some but not all of the attributes about this thing.`
- **Export review details** holds no split act for this Split.

## What the text says

- **SDD-operator CV-O2, Split…:**
  > a dialog titled `Split {id}` lists those attributes as checkboxes; **Split** is enabled only when some but not
  > all are checked (SDD R-S39); the moved attributes are shown under a new block `Split from {id}`.
  - Here one of the two listed attributes is checked, and **Split** is enabled. So the split must be applied, and
    `at:Größe 0/Cost~0Center` must be shown under a new block `Split from ot:Größe 0`.
  - CV-O2 also says that each Split act is recorded in the session, so the export must hold it (CV-O3).
- **SDD-operator RV-O1:** the page's status texts are exactly RV-O1's templates.
  `Choose some but not all of the attributes about this thing.` is not one of them.
- If the act could not be saved, CV-O3 has the page show that at the save, as a C-S6 refusal row (for a split, SDD
  R-S39's E-ACC-THING-ACT, with `Nothing was saved. {message} ({code}; its row is on the split.)`). It is not refused
  when the split is made.

## Observed in both sessions

In both sessions, an earlier section also shows a block for the same known thing, and that earlier block does not
hold the attribute that was checked.
- **Session 120:** the steps above.
- **Session 90:** `ot:Rack 1` had been split once already, in an earlier section. The second **Split…**, on its block
  in a later reply's section, checked `at:Rack 1/Serial Number` of the two attributes listed and got the same message.

Where the block of a known thing shown in several sections fits in the text is open (Q-M7-1 asks that for merges).
That does not change this report: in both cases the dialog offers the split, and then the page refuses it.

## Re-issued on CCO 2.2 (SDD v1.1, 2026-12-30)

The judge (Claude, an agent) re-issued this folder's inputs on the CCO 2.2 term list (`terms_sha256` `be994b77…`,
Ontology-Template commit `cb4d874a…`) at the registrar's direction, relayed by the builder and orchestrator, so that
the scene still occurs after the move. The method is SDD §11 rule C's. The v1.0 bytes of every changed file are kept,
byte for byte, in `superseded/v10/` here. The page, hashes and recordings named above are v1.0's and are kept as the
record of what was found. In particular, `Reply …` prefixes in the steps are v1.0 report hashes, and the page shows
the new ones.

- Every reply's `skeletonSha256` is the sha256 of the Skeleton C-S2 makes from this schema on the CCO 2.2 term list
  (`b48da358…`). Rule C (1): that Skeleton differs from v1.0's only in `termListSha256`, and with that member set back to
  `a9e01756…` it hashes to the v1.0 value the replies carried.
- `previous-sdd.jsonld`: `environment.termListSha256` `be994b77…` and `environment.ontologyTemplateCommit` `cb4d874a…`
  (were `a9e01756…` and `7cfdfbfe…`). On `a9e01756…`, R-S17 R2 carries nothing, and there would be no carried item to
  reconsider at step 2. No other byte changes. Every term in it and in both replies is permitted on CCO 2.2 and passes
  R-S8 as before.
