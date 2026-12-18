# J-M8-7: an item's details show the previous SDD's mapping as a paraphrase that drops members, a null value as the bare word `null`, and the key under an unlisted label

The independent judge (Claude, an agent) wrote this report at the direction of Aaron Damiano, registrar, as relayed by
the orchestrator (Claude, an agent) in Task S. It is for the builder. It describes the page only from outside: the
inputs, the actions and what the page shows.

- **Page:** `C:/Users/aaron/sdd-wt/pages/29cc96c1/dist/index.html`, sha256 `29cc96c1…af73e` (`page-hash.txt`).
  **Still present on `4628b58e…0cea`**, the builder's corrected page (`repro-output-4628b58e.txt`,
  `page-hash-4628b58e.txt`).
- **Found by:** V-O3 ("an unquoted text is fixed UI text or RV-O1 vocabulary") on all 14 recorded V-O sets, Task S
  (`m8/judge-s/`).
- **Governed by:** SDD-operator CV-O2, *The mapping card*, **Details** (2026-12-18); RV-O1; RV-O3; V-O3.
- **Severity:** minor. The details are closed by default and record nothing. No decision or save is affected.

## What the text says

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

## Steps

`NODE_PATH=<a folder holding playwright> node repro.mjs <dist dir>` does the following:
- opens the page;
- opens `minimal/sdd-things.jsonld` as the previous SDD, then `minimal-organization-v2.json`;
- prints the `p.detail` lines of `ot:Organization`'s and `at:Organization/Name`'s details;
- prints the line `VERDICT previous-SDD line omits provenance members … : true`, which is the defect.

The null value needs a reply that holds `null` in a field. The V-O sessions cited reach it.

## Expected

- **The previous SDD's mapping.** Its `provenance` and `acceptance` members, as the SDD holds them. Every value is
  quoted.
- **A null value.** RV-O1's words for it, or a quoted value. Never the bare word `null`.
- **The key.** The key, quoted, with no unlisted label.

The judge does not judge how the members are laid out; the text says only "as the SDD holds them". If a set wording is
wanted, that is for the spec (judge.md Task S, S-Q1).
