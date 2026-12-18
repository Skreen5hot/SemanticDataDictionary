# J-M8-7: an item's details show the previous SDD's mapping as a paraphrase that drops members, a null value as the bare word `null`, and the key under an unlisted label

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed by
the orchestrator (Claude, an agent) in Task S. It is for the builder. It describes the page only from outside: the
inputs, the actions and what the page shows.

- **Page:** `C:/Users/aaron/sdd-wt/pages/29cc96c1/dist/index.html`, sha256 `29cc96c1…af73e` (`page-hash.txt`).
  **Still present on `4628b58e…0cea`**, the builder's corrected page (`repro-output-4628b58e.txt`,
  `page-hash-4628b58e.txt`).
- **Found by:** V-O3 ("an unquoted text is fixed UI text or RV-O1 vocabulary") on all 14 recorded V-O sets, Task S
  (`m8/judge-s/`).
- **Governed by:** SDD-operator CV-O2, *The mapping card*, **Details** (2026-12-18), as answered in S-Q1 (prop-008 `546bab6`); RV-O1; RV-O3; V-O3; UI contract, `detail-line`.
- **Severity:** minor. The details are closed by default and record nothing. No decision or save is affected.
- **Resolved on `c00482d7…7b17`** (the builder's `ad81eae`; final run, hash checked before and after, `judge-s/final-c00482d7/`): every check of the repro is as the text requires
  (`j-m8-7-repro.txt`). V-O3 has no unknown text in the 14 sets, and the detail-line pair clause passes.
- **On `cb26b44a…a551`** (the builder's page for J-M8-7 to -9; hash checked before and after, `page-hash-cb26b44a.txt`): the key, comparison and null lines are as the text requires, the class as two quoted
  elements (prop-008 `f1168fb`). One difference remains: `Previous SDD ⟨provenance⟩.⟨round⟩: ⟨1⟩` quotes `{object}` and
  `{member}`, which are template text (`repro-output-cb26b44a.txt`). The builder is changing that line.

## What the text said when this was filed

CV-O2, **Details**: the details hold the key; each value of the comparison as `{curie} ({label})` in each column; for a
reference, its owner and target; for a containment, its child, container and selector; the provenance of the reply
shown (`Reply {h} · batch {b} · round {r}`); and "of the previous SDD's mapping (its `provenance` and `acceptance`
members, **as the SDD holds them**)".

## What the page shows

1. **The previous SDD's mapping** (`repro-output.txt`; also `m8/judge-s/details-29cc96c1.txt`) is shown as one
   sentence:

   `Previous SDD: the acceptance by Aaron Damiano at 2026-10-27T18:00:00Z, check report 8b2e8bcb…`

   - **It drops members.** It shows `acceptance.by`, `acceptance.at` and `provenance.checkReportSha256` only. It
     omits `acceptance.decision` and `provenance.round`, `batch`, `promptSha256` and `proposalSha256`, which the SDD
     holds (`fixtures/witnesses/minimal/sdd-things.jsonld`).
   - **Its wording is no RV-O1 template.** "the acceptance by … at …, check report …" is not one. RV-O1's nearest is
     `The acceptance by {name}, {at}.`, the comparison's source text.
2. **A null value is shown as the bare, unquoted word `null`.** For example:
   - `Role: LLM recommends null · Previous SDD — · Selected for saving —`;
   - `Relation: LLM recommends — · Previous SDD null · Selected for saving —`.

   In V-O, this shows on every set (for example `unknownHtml` in `m8/judge-s/v-o-eea96c4/05d260d.json.gz`). Elsewhere
   the card gives a null value RV-O1's words (`None asserted`, `None`, `iceClass — none asserted`); `null` is no RV-O1
   text and is not quoted.
3. **The key's line is no template.** The details begin `Key ot:Organization · type` (`repro-output.txt`). CV-O2 says
   only that the details hold the key. `Key` and the bare kind word after it are no RV-O1, CV-O2 or CV-O3 text. The
   UI contract (Fixed texts, Task S distinction 5, `e855ff7`) allows no other variation: "a text this contract gives as
   'exactly' is an RV-O1, CV-O2 or CV-O3 template with its slots filled". RV-O1 (same date) adds: "A text that matches
   none is a defect of the page, not a variant to allow." The key itself, quoted, would meet V-O3.

## The answer to S-Q1 (prop-008 `546bab6`, 2026-12-18)

CV-O2 *Details* now gives one fixed line for each thing it lists, each a `data-testid="detail-line"` (RV-O1;
UI contract). The lines are:
- `Key: {key}`;
- `Owner: {key}` and `Target: {key}` (a reference), or `Child: {key}`, `Container: {key}` and `Selector: {selector}`
  (a containment);
- `{row}: LLM recommends {value} · Previous SDD {value} · Selected for saving {value}`, one per row, in the row order;
- `Reply {h} · batch {b} · round {r}`, unchanged;
- `Previous SDD {object}.{member}: {value}`, one per member of the previous SDD's `provenance` and then `acceptance`,
  in the SDD's order;
- `—`.

`{value}` is the value as held, quoted. A class or relation `{curie} ({label})` is two quoted elements, the CURIE
and the term list's label, with ` (` and `)` unquoted; `sdd:NoRelation (No relation)` quotes only the CURIE
(follow-up ruling, prop-008 `f1168fb`). A thing is quoted by its id or key; anything else exactly as held, hashes in
full, and a null as the quoted value `null`. An empty cell is the unquoted `—`. In `Previous SDD {object}.{member}:
{value}` only the value is quoted.

## Steps

`node repro.mjs <dist dir>`, run from a folder under one whose `node_modules` holds Playwright, does the following:
1. Opens `minimal/sdd-things.jsonld` as the previous SDD, then `minimal-organization-v2.json`. It prints every
   `detail-line` of `ot:Organization`'s and `at:Organization/Name`'s details, each quoted element shown as ⟨…⟩, and
   then the lines the text requires.
2. Opens `minimal-organization.json` in a new page, presses **Build prompt** and pastes `minimal/proposal-null.txt`.
   It prints `at:Organization/Cost Center`'s key line and its Information classification line, which holds the
   reply's null.
3. Ends with `VERDICT J-M8-7 present: true|false`.

If the page has no `detail-line`, the script prints the details' paragraphs, marked `(not a detail-line)`, so that the
difference can be seen.

On `4628b58e` (`repro-output-4628b58e.txt`) the page has no `detail-line`. It shows `Key ⟨ot:Organization⟩ ·
⟨type⟩`, the class as two quotes `⟨cco:ont00000853⟩ (⟨Descriptive Information Content Entity⟩)`, the previous SDD
as one sentence, and the null as the bare word `null`. Each of the four checks differs from the text.

## Expected

For the carried type `ot:Organization`, exactly these lines, in this order (each ⟨…⟩ is one quoted element):

    Key: ⟨ot:Organization⟩
    Information classification: LLM recommends — · Previous SDD ⟨cco:ont00000853⟩ (⟨Descriptive Information Content Entity⟩) · Selected for saving ⟨cco:ont00000853⟩ (⟨Descriptive Information Content Entity⟩)
    Describes: LLM recommends — · Previous SDD ⟨cco:ont00001180⟩ (⟨Organization⟩) · Selected for saving ⟨cco:ont00001180⟩ (⟨Organization⟩)
    Previous SDD provenance.round: ⟨1⟩
    Previous SDD provenance.batch: ⟨1/1⟩
    Previous SDD provenance.promptSha256: ⟨e6a50e31…fcd6⟩ (in full)
    Previous SDD provenance.proposalSha256: ⟨0fe2c7d4…149f⟩ (in full)
    Previous SDD provenance.checkReportSha256: ⟨8b2e8bcb…b25e⟩ (in full)
    Previous SDD acceptance.decision: ⟨accepted⟩
    Previous SDD acceptance.by: ⟨Aaron Damiano⟩
    Previous SDD acceptance.at: ⟨2026-10-27T18:00:00Z⟩

For `at:Organization/Name`, the same form, with About `⟨ot:Organization⟩` and Role `⟨designates⟩`. A Relation line,
if the page shows one, is not judged here. For the reply's null, `Information classification: LLM recommends ⟨null⟩ ·
Previous SDD — · Selected for saving —`, with `Key: ⟨at:Organization/Cost Center⟩` as the first line.

V-O3 checks the same templates on every recorded set (`harness/props/v-o10.mjs`, after `546bab6`).
