# Semantic Data Dictionary (SDD)

An edge-canonical service for building **Semantic Data Dictionaries**: machine-readable JSON artifacts that map an
existing data schema (object types, attributes, references), a Jira Assets schema or a Normalized Source Contract,
onto realist BFO / CCO terms — without restructuring the source system.

**Status:** **`v3.0.0` is the current release** (service spec v1.0, operator spec v1.0, `sddVersion` 4;
[prop-008](review/proposals/prop-008/prop-008.md)). The registrar accepted it on 2026-12-21. A reply first names the
**things** a source is about. Each record type's referent is one of those things, and each attribute says which thing
it is about and in what role (see the workflow below). Like v2.0, it reads a Jira Assets schema or a **Normalized
Source Contract** (NSC). Its page has SHA-256 `19c068c2f4a323fec5776d787a6f066cd76e38a43892bd5d7285ff68ed17cff6`.
- **The previous release** is `v1.2.0` (project mode, `sddVersion` 2).
- **The v2.0 line** (ADR-011, [prop-007](review/proposals/prop-007/prop-007.md)) reads the NSC. Its release candidates
  `v2.0.0-rc.1` and `v2.0.0-rc.2` stay available; rc.2 ran the enterprise pilot
  ([`project/PILOT-SESSION.md`](project/PILOT-SESSION.md)). Its rc.3 was not published as a release.

See [`project/PLAN.md`](project/PLAN.md).

## Use the application

**Online:** <https://skreen5hot.github.io/SemanticDataDictionary/>. It serves the `main` branch and changes when `main`
does. Today it serves the v3.0.0 release's bytes. To keep a fixed version, use an offline page. The page loads once and then makes no network request. Everything
runs in your browser, and nothing you open or paste leaves your machine.

**Offline (recommended inside an enterprise):**

1. Download one release's page from [Releases](https://github.com/Skreen5hot/SemanticDataDictionary/releases):
   `sdd-v3.0.0.html` (the current release), `sdd-v1.2.0.html` (the previous release) or `sdd-v2.0.0-rc.2.html` (the last
   v2.0 release candidate). Check its SHA-256
   against the release notes (`Get-FileHash <file> -Algorithm SHA256`). The same bytes can be built from the release's
   tag with `node tools/build-site.mjs` (`dist/index.html`).
2. Copy that one file to the offline machine and open it in a current Chromium-based browser (Chrome, Edge). It
   needs no server, network or install; it works from `file://`.

**Project mode.** Where the browser can open folders (Chrome or Edge on a computer), the page works on a **project
folder** ([edge-project-store](https://github.com/Skreen5hot/edge-project-store)) that every tool in the pipeline
shares (schema → normalized → SDD → RML → RDF → graph):

1. **Open project folder** and pick a folder (OneDrive is fine; keep its path under about 140 characters). An empty
   folder can be made a project (**Make this folder a project**).
2. **Add schema** with a Jira Assets schema or a contract (a contract is added as kind `nsc` and listed by its
   `contractId`), then **New SDD**. Work through steps 2–4 below as usual: every act is saved as you go in the
   project's `sdd/work/`, so closing the browser loses nothing. Open the draft from the sidebar to continue.
3. **Save SDD to project** commits the SDD under `sdd/`, with a record of the exact schema or contract it was built
   from. When it changes, add the newer version and use **New SDD from this** on the saved SDD; or open a schema and
   use **Rerun from current SDD**. Mappings carry over only when nothing they depend on changed (ADR-010).
4. Another PC or page saving an SDD in the meantime is detected, never silently overwritten.

Where the browser cannot open folders, the page says so and works with single files, as below.

**The workflow (single files):**

1. **Open schema**: your Jira Assets import schema JSON, or a Normalized Source Contract (`nsc/1.0`). A contract is
   admitted only if it is complete and valid. The page then shows whether it is ready for execution, and its own
   findings; neither blocks review.
2. **Build prompt**, then **Copy prompt**. Paste it into your enterprise LLM yourself.
3. Paste the LLM's reply into **Paste reply** and press **Check reply**. You get one of two results:
   - *Validated* means only that its structure, coverage, terms and categories passed the checks. The meaning is
     still yours to judge.
   - *Rejected* lists every problem; use **Build repair prompt** and relay again.
4. Type your name, then **Accept** or **Reject** each item. Nothing is ever accepted for you.
   - **Things (v3.0.0):** the reply first proposes the things the source is about, each with a class, a label,
     evidence and a rationale. You decide each thing as well as each mapping.
   - **Relations:** a relation from a record's referent to another thing is yours alone, chosen from checked
     candidates.
   - **Information content:** a thing classed as information content needs **Confirm assessed** before it can be
     accepted.
   - **Corrections:** **Merge with…** and **Split…** correct how the reply divided the things. **Reject thing**
     rejects a thing and what a save would write about it. A reply may leave an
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

   A different term list re-opens everything for your decision, and so does a contract for another source (another
   `contractId`). In v3.0.0 the previous SDD must be `sddVersion` 4. An SDD saved by v2.0 (`sddVersion` 3) opens
   read-only, and a new dictionary from the source starts with every item open and carries no acceptance. SDDs saved
   by v1.x (`sddVersion` 1 or 2) are historical records and cannot be the previous SDD either.

   **Known limit (OS-11):** a rerun in which every mapping carries over, or a change that only removes items,
   makes no prompt and cannot be saved yet.

**CLI (Node 22+), same core:** `node src/cli/sdd.mjs parse | skeleton | prompt | check | repair | accept | rerun …`.
The commands are listed in [`spec/sdd-service.md`](spec/sdd-service.md) §3.

## Verification

- `node tools/run-witnesses.mjs`: the independent judge for every CLI witness.
- `node harness/h-o2.mjs`: the CLI under a network guard.
- `node harness/h-o1.mjs`: every operator scene, in Chromium via Playwright (`cd harness && npm ci` first).
- `node harness/h-o3.mjs`: the project-mode scenes.
- The Operator acceptance workflow runs these on `ubuntu-24.04` with Node 22 (see
  [`bench/config.json`](bench/config.json)), and H-O1 again against the published page. The Release verification
  workflow adds the property runs (V-S1–V-S8, V-O1–V-O3) and the envelopes.

## Specification

The contract is the spec pair [`spec/sdd-service.md`](spec/sdd-service.md) (v1.0) and
[`spec/sdd-operator.md`](spec/sdd-operator.md) (v1.0), governed by the decisions in
[`project/DECISIONS.md`](project/DECISIONS.md). Its commitments:

- **Record and referent are distinct.** Each object type maps to the class of the source record (an information
  content entity) and, separately, to the class of the thing the record is about (ADR-001).
- **Source structure is not ontology.** A type hierarchy does not become subclassing, and nesting does not become
  parthood; a nested selector only asks the person to accept or reject a containment relation (R-S4).
- **Open world.** A missing value asserts nothing about the referent: no placeholder, no negation, no latent role.
  The SDD records only which forms of absence a source uses (ADR-003, R-S15).
- **Scalar attributes carry a W3C XML Schema datatype**, fixed by the source's value type and never chosen by the LLM;
  where none is fixed yet (a contract's dates and times, opaque values) it is `null`, with a flag (R-S9, R-S28). An
  information content entity class is recorded when one is justified; otherwise `iceClass` is `null`, meaning no
  specific classification is asserted. No value property and no RDF projection is prescribed (R-S5).
- **Things are explicit (v3.0.0).** A reply names the things a source is about. Every attribute says which thing it
  is `about` and its `role`. Merges and splits of things are recorded as acts, with the person and time (R-S36 to
  R-S43).
- **Validated is not accepted.** Mechanical checks establish structure, coverage, terms and categories; only a
  named person accepts a mapping (ADR-004, R-S14).
- **A mapping contract, not instance data.** SDD creates no RDF individuals, information bearers or
  assertion-process individuals (ADR-007, NG-S1, NG-S7).

**Historical background (not SDD's contract):** [`SDD-V2.0-SPEC.md`](SDD-V2.0-SPEC.md) — *Formalizing Semantic
Data Dictionaries for Realist Star Schemas, Version 2.0* (Draft, January 2026; its "Version 2.0" is that paper's own
numbering, unrelated to SDD v2.0), moved from the FNSR spec library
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
