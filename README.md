# Semantic Data Dictionary (SDD)

An edge-canonical service for building **Semantic Data Dictionaries**: machine-readable JSON artifacts that map an
existing data schema (object types, attributes, references) onto realist BFO / CCO terms — without restructuring the
source system.

**Status:** `v1.2.0` (service spec v0.7, operator spec v0.8) is the current release: SDD v1.2, project mode, accepted
by the registrar on 2026-12-05 (EPS milestone M3, [`validation/M3-validation.md`](validation/M3-validation.md)) and
verified on the reference runs. The page works on a shared project folder
([edge-project-store](https://github.com/Skreen5hot/edge-project-store)), and a rerun carries an acceptance only when
nothing it depends on changed (ADR-010). **Next:** SDD v2.0 reads the Normalized Source Contract (ADR-011,
[prop-007](review/proposals/prop-007/prop-007.md)). See [`project/PLAN.md`](project/PLAN.md).

## Use the application

**Online:** <https://skreen5hot.github.io/SemanticDataDictionary/>. The page loads once and then makes no network
request. Everything runs in your browser, and nothing you open or paste leaves your machine.

**Offline (recommended inside an enterprise):**

1. Get the page as a single file. Either open the URL above and save it (*Save page as… → Webpage, HTML only*), or
   build it yourself with `node tools/build-site.mjs` and take `dist/index.html`.
2. Copy that one file to the offline machine and open it in a current Chromium-based browser (Chrome, Edge). It
   needs no server, network or install; it works from `file://`.

**SDD v1.2: project mode.** Where the browser can open folders (Chrome or Edge on a computer), the page works on a
**project folder** that every tool in the pipeline shares (schema → normalized → SDD → RML → RDF → graph):

1. **Open project folder** and pick a folder (OneDrive is fine; keep its path under about 140 characters). An empty
   folder can be made a project.
2. **Add schema to project**, then **Start a new SDD from this schema**. Work through steps 2–4 below as usual: every
   act is saved as you go in the project's `sdd/work/`, so closing the browser loses nothing (**Resume**).
3. **Save SDD to project** commits the SDD under `sdd/`, with a record of the exact schema it was built from. When the
   schema changes, add the new one and **Rerun from this schema**: mappings carry over only when nothing they depend
   on changed.
4. Another PC or page saving an SDD in the meantime is detected, never silently overwritten.

Where the browser cannot open folders, the page says so and works with single files, as below.

**The workflow (single files):**

1. **Open schema** (your Jira Assets import schema JSON).
2. **Build prompt**, then **Copy prompt**. Paste it into your enterprise LLM yourself.
3. Paste the LLM's reply into **Paste reply** and press **Check reply**. You get one of two results:
   - *Validated* means only that its structure, coverage, terms and categories passed the checks. The meaning is
     still yours to judge.
   - *Rejected* lists every problem; use **Build repair prompt** and relay again.
4. Type your name, then **Accept** or **Reject** each mapping. Nothing is ever accepted for you. A reply may leave an
   attribute without a specific classification; the page then shows `iceClass — none asserted`, and accepting it
   records that no specific information content class is asserted (it is still a decision, unlike a rejected item,
   which stays open).
5. **Save SDD**. Each save is a new file, `sdd-YYYYMMDDTHHMMSSZ.jsonld`. Keep it: work that is not saved does not
   survive a reload.
6. **When the schema changes:**
   1. **Open previous SDD**, then **Open schema** with the new schema. The page shows what is unchanged, changed,
      added and removed.
   2. Only the changed and added items go back to the LLM.
   3. Unchanged mappings keep their original acceptance.

   A different term list re-opens everything for your decision. An SDD saved by release candidate `v1.0.0-rc.1`
   (`sddVersion` 1) cannot be opened as the previous SDD: start a new dictionary.

**CLI (Node 22+), same core:** `node src/cli/sdd.mjs parse | skeleton | prompt | check | repair | accept | rerun …`.
The commands are listed in [`spec/sdd-service.md`](spec/sdd-service.md) §3.

## Verification

- `node tools/run-witnesses.mjs`: the independent judge for every CLI witness.
- `node harness/h-o2.mjs`: the CLI under a network guard.
- `node harness/h-o1.mjs`: every operator scene, in Chromium via Playwright (`cd harness && npm ci` first).
- The Operator acceptance workflow runs all three on `ubuntu-24.04` with Node 22 (see
  [`bench/config.json`](bench/config.json)), and again against the published page.

## Specification

The v1 contract is the spec pair [`spec/sdd-service.md`](spec/sdd-service.md) and [`spec/sdd-operator.md`](spec/sdd-operator.md),
governed by the decisions in [`project/DECISIONS.md`](project/DECISIONS.md). Its commitments:

- **Record and referent are distinct.** Each object type maps to the class of the source record (an information
  content entity) and, separately, to the class of the thing the record is about (ADR-001).
- **Source structure is not ontology.** A type hierarchy does not become subclassing, and nesting does not become
  parthood; a nested selector only asks the person to accept or reject a containment relation (R-S4).
- **Open world.** A missing value asserts nothing about the referent: no placeholder, no negation, no latent role.
  The SDD records only which forms of absence a source uses (ADR-003, R-S15).
- **Scalar attributes carry a W3C XML Schema datatype.** An information content entity class is recorded when one
  is justified; otherwise `iceClass` is `null`, meaning no specific classification is asserted. No value property
  and no RDF projection is prescribed (R-S5, R-S9).
- **Validated is not accepted.** Mechanical checks establish structure, coverage, terms and categories; only a
  named person accepts a mapping (ADR-004, R-S14).
- **A mapping contract, not instance data.** v1 creates no RDF individuals, information bearers or
  assertion-process individuals (ADR-007, NG-S1, NG-S7).

**Historical background (not the v1 contract):** [`SDD-V2.0-SPEC.md`](SDD-V2.0-SPEC.md) — *Formalizing Semantic
Data Dictionaries for Realist Star Schemas, Version 2.0* (Draft, January 2026), moved from the FNSR spec library
(`Skreen5hot/ariadne` → `docs/03-specifications/semantic-data-dictionary.md`, introduced in `e10529d`, copied
byte-identical from ariadne `10eef18`). It is kept as a record; only a historical banner was added at
the top (v0.5). Several of its positions were not adopted
and are superseded by the ADRs, among them rows as assertion events, `iao:information_gap` for missing values,
qualities treated as realizable entities, role and temporal-region modelling, and its illustrative terms, which are
not verified BFO/CCO terms.

## Principles

- **Edge-canonical:** every deterministic step runs offline — in a browser or with Node — with zero network calls.
- **Deterministic where possible, judgment where necessary:** structural extraction and validation are mechanical
  and reproducible; ontological mapping decisions are proposals (from a human or an LLM) that must pass
  deterministic validation and human acceptance.

## License

[MIT](LICENSE)
