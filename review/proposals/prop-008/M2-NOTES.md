# prop-008 — M2 notes (independent witness generation)

Written by Claude (an agent) at the direction of Aaron Damiano (registrar), for build milestone M2 of prop-008
(application v3.0.0; SDD-service v1.0, SDD-operator v1.0), on branch `prop-008` from `0c5f0f4`. The directive: *"Apply
these specification changes and continue to independent witness generation, incorporating the corrected rc.3
baseline."*

## 1. What was done

- **Generator.** `review/proposals/prop-008/aids/gen.cjs`, written from the specification text only (it reads `spec/`,
  `schemas/`, `ontology/`, `fixtures/`, `vendor/nsc/` and nothing under `src/`, `site/`, `harness/` or `tools/lib/`).
  It is prop-007's reference generator extended: the Jira and NSC readers, the skeleton and the DATA lines are kept;
  template v4, batching by lines, PromptSet v3, the v1.0 check, the v1.0 accept, the v1.0 rerun and rule T are new. Before
  it was extended, prop-007's generator was run on a copy of the tree and reproduced every v0.8.1 witness byte for byte.
  `node review/proposals/prop-008/aids/gen.cjs .` is deterministic (two runs give the same files and the same log) and
  writes `aids/gen-manifest.json` (every file written with its sha256, the 82 retained files, the 39 refusals with their
  expected code, key and detail, and the figures below).
- **G4 and the V-S10 oracle.** `aids/props.cjs` (independent of gen.cjs; gen.cjs runs it against its own C-S4 and C-S6):
  see §4.
- **Validation.** `aids/validate.py` (§5).
- **Files.** 224 files written: **81 new** (77 witness files and 4 sources: the three variants of
  `synthetic-it-assets.json` and `fixtures/nsc/teams-maintainer.contract.json`), **82 re-issued** with new bytes under
  rule T, 61 written again byte-identical (inventories, skeletons, contracts and the witnesses rule T does not touch).
  The **82** re-issued files' v0.8.1 bytes are retained under `fixtures/witnesses/superseded/v8/` (read from git at
  `0c5f0f4`, so the generator can be rerun). No current inventory, skeleton or contract changed.
- **Registry** (`spec/sdd-service.md` §11): 81 rows added (Ver `1.0`), 82 rows re-issued (Ver `1.0`, new hash), 82
  superseded rows (`Current in` `v0.8.1`); "Cited by" regenerated with `node tools/registry-check.mjs --write`.

## 2. Figures stated by M1, confirmed or not

| Figure | Stated | Computed |
|---|---|---|
| Δ_T (R-S12) | 4,805 | **4,805** |
| W-CS3-N `minimal/prompt.txt` | 68,376 bytes | **68,376** |
| E-S3 / W-CS4-Δ15 `full/prompt.txt` | 75,832 bytes | **75,832** (now stated in W-CS4-Δ15, which left it to M2) |
| W-CS3-Δ17 catalogue lines (things, ICE, properties) | 1,291 / 130 / 265 | **1,291 / 130 / 265** |
| W-PRO8-Δ4 group (a), Organization → Organization | 12 | **12** |
| W-PRO8-Δ4 group (b) | 4: `cco:ont00001844`, `00001922`, `00001978`, `00001993` | **the same 4** |
| W-PRO8-Δ4 / R-S42 group (c) | 104 | **104** (also from the independent oracle) |
| V-S10 properties naming Agent | the 8 listed | **the same 8** |
| W-CS3-Δ2 batch sizes (not stated) | — | `full/prompt-1-of-2.txt` 73,780, `full/prompt-2-of-2.txt` 69,956 bytes |

No M1 figure differs. Two outcomes the text states do not follow from it (§3, D-1 and D-2).

## 3. Discrepancies (the text's outcome is not what the rules give)

- **D-1: W-CS6-Δ10 is not restated for v1.0.** As stated (W-JS3 step 6's inputs with `minimal/sdd.jsonld`'s
  `termListSha256` replaced) the act is refused **E-ACC-MISMATCH**: the report `minimal/check-report-rerun.jsonld` names
  `minimal/sdd.jsonld` as its previous SDD (R-S18 binding), and the act's `--previous` is another file. With
  `--known minimal/sdd.jsonld` (rule T item 8) it is refused **E-ACC-ABOUT** `at:Organization/Cost Center`: under the
  changed term list nothing is carried, so `ot:Organization` is open and its referent thing is not written, and Cost
  Center is about it (R-S35). The stated outcome (exit 0, Cost Center mapped, Name and `ot:Organization` open) needs a
  v1.0 restatement. The generator records both refusals; no file depends on it.
- **D-2: W-CS6-Δ36 names `full/proposal-status.txt`,** which carries `full/skeleton-v4.jsonld`'s sha256. Checked against
  `full/prompt-status-v5.txt` it is **E-CHK-SKELETON**, so `full/check-report-status-v5.jsonld` could not be validated
  and the act could not run. The generator issues **`full/proposal-status-v5.txt`** (the same reply with
  `skeleton-v5.jsonld`'s sha256) and uses it; the rest of the witness holds as stated. **Spec fix needed:** name
  `full/proposal-status-v5.txt` in W-CS6-Δ36 and in §11's list. Until then `registry-check` reports the file uncited.
- **D-3: W-JS6 steps (5)–(6) name no file for the inventory C-S7 writes,** which step (6)'s C-S2 reads; the skeleton
  `nsc/skeleton-maintainer.jsonld` and the SDD `nsc/sdd-things-v2.jsonld` embed its sha256, so `witness-check` needs it
  governed. The generator issues **`nsc/inventory-maintainer.jsonld`**. **Spec fix needed:** name it in J-S6 step (5)
  (as J-S3 names `minimal/inventory-v2.jsonld`) and in §11's list. Until then `registry-check` reports it uncited.

## 4. G4 and V-S10 (props.cjs)

- **Oracle.** R-S8 with the Agent rule, judged top-down (descendant sets of Agent and material entity, ancestors by a
  breadth-first walk); gen.cjs judges bottom-up. On the 109,056 triples of seed 20261212 (100,000 drawn over every
  permitted property and class, plus the 8 Agent properties with each of the 566 material-entity classes on each side)
  the two agree on every triple: pass 41,418, W-CHK-RANGE-AGENT 4,044, E-CHK-RANGE 63,594. For 500 drawn pairs the three
  groups are disjoint, equal gen.cjs's admitted properties, and group (c) has 104 members.
- **G4.** Over the minimal, full (1/1, 1/2, 2/2), hostile, NSC, minimal-rerun and full-server prompts (the last two with
  known things), 60 seeds each: 480 correct replies validate; all 2,569 mutations (repeated id, evidence outside the
  batch, unknown referent, shared referent, referent of another class, bad `about`, role that does not fit) raise their
  code. 720 accepts (valid decisions, one valid merge, drawn decisions) give 460 SDDs; refusals only where allowed
  (drawn: E-ACC-THING-ACT 183, E-ACC-UNCONFIRMED 16, E-ACC-RELATION 5; one merge: E-ACC-RELATION 55, E-ACC-RANGE 1). Every
  SDD keeps R-S39's key forms, no key both in `things` and `retiredThings`, every `about` a written thing, every ICE
  thing confirmed and every `splitFrom` a thing; 99 merges give byte-identical SDDs with each pair reversed. These are
  the generator's own runs; V-S9 and V-S10 against the product are M5's (§12).

## 5. Validation

`python review/proposals/prop-008/aids/validate.py` (jsonschema; pyshacl, the context replaced by the local
`context/sdd-v3.jsonld`): every artifact written is valid against its schema — check-report-v4 35, inventory-v2 31
(*corrected 2026-12-12 on the registrar's review:* this note said 30; the generator's own validation counts 31,
`nsc/inventory-maintainer.jsonld` included), prompt-set-v3 2, proposal-v3 33 (the two fenced pastes `minimal/proposal-pasted.txt` and `nsc/proposal-pasted.txt` are
not one JSON value and are not schema-checked), rerun-plan-v2 19, sdd-v4 37, skeleton-v3 11 — and 36 of the 37 SDD v4
files conform to `shapes/sdd-v4.shacl.ttl`; the 37th, `minimal/sdd-recheck-previous.jsonld`, is W-CS7-Δ6's input with
Name's `iceClass` replaced by Organization and is meant not to conform.

## 6. Readings taken (narrowest reading; the witnesses that depend on each)

1. **W-CS6-Δ17's v1.0 note** says the reply names `ot:Server`'s referent `ot:Server` (the known thing). The reply's
   `referentClass` is process (`bfo:BFO_0000015`), and a known referent's class must equal its KNOWN line's
   (`cco:ont00000420`; R-S36, E-CHK-REFERENT-CLASS). Rule T was applied instead: the reply has its own thing `t1` of class
   process; the outcome (E-ACC-RANGE `ct:ot:Blade Server`) is as stated. Files: `full/proposal-server-process.txt`,
   `full/check-report-server-process.jsonld`; also W-CS6-Δ18.
2. **`teams.contract.json`'s Maintainer has no `description`.** "Maintainer's description changed" is read as one
   added ("The person or group that maintains the team's applications."), the digest recomputed; the vendored
   validator admits it. Files: `fixtures/nsc/teams-maintainer.contract.json` and W-JS6's chain.
3. **The full fixture is hand-formatted**, so its three variants are made by editing its lines (the attributes and
   mapping entries removed, `" (revised)"` appended to the description); each is checked equal to the same edit made
   on the parsed object, so the files differ from the fixture in that change only. Files: the three
   `synthetic-it-assets-v*.json`.
4. **W-CS6-Δ20:** the known thing `ot:Organization` named by Name's new mapping is re-accepted (R-S39: a known thing
   named again takes this act's acceptance), so its thing record changes though the other mappings are byte-identical.
5. **A thing reference to a reply thing that no accepted mapping names** (in `merges`, `splits` or `confirmations`) names
   no thing of the act: R-S39's construction writes only things named by accepted mappings, before merges. A merge or
   split naming one is E-ACC-THING-ACT; a confirmation naming one has no effect (R-S38). No witness depends on it; G4
   draws its valid merges accordingly.
6. **A reply thing that is the referent of a type not accepted in the act**, but is named by an accepted attribute, is
   written under a `th:` key (it is not a referent of the SDD). No witness depends on it.
7. **R-S17 R6 for an attribute's `relation`**: the range is checked against the class of the previous SDD's thing it is
   about, the domain against the owning type's `referentClass` only when that type is carried (as R-S8's unresolved case).
   No witness has an attribute relation that R6 rejects.
8. **E-ACC-RELATION** is also given for a `relations` value that is not a permitted object property or is
   `sdd:NoRelation` (R-S42: "a permitted object property (never `sdd:NoRelation`)"). W-CS6-Δ26 does not depend on it.
9. **`open` and `retired` are sorted by key** (R-S17's "Arrays are sorted"; W-CS6-Δ39 states the order); a previous SDD's
   `retired` entries are not carried forward into the next SDD (prop-007's generator did the same; no v1.0 witness
   carries a previous `retired` entry).
10. **Witnesses that write nothing** are not issued, as §11 says: W-CS4-Δ39 issues only its paste
    (`minimal/proposal-things-mappings-first.txt`; its report equals `minimal/check-report-things.jsonld` except
    `proposalSha256`); W-CS6-Δ43 and Δ49 are compared by their stated outcomes (Δ49's previous SDD is
    `full/sdd-split.jsonld` with `th:at:Hardware/Purchase Date`'s `acceptance.at` set to 17:00, as stated).
11. **W-CS7-Δ22's plan** names an inventory of `synthetic-it-assets-v3-purchase-cost.json` that the text does not name;
    as for W-CS7-Δ8, Δ16 and Δ20, only the plan is issued, and the plan joins `witness-check`'s list of such plans.

## 7. Changes outside the witness files (for review)

- **Hash prefixes in prose.** The ten 8-hex prefixes that J-S1–J-S3 and the seams S-S4–S-S7, S-O1, S-O2, S-O4, S-O6 cite
  for re-issued minimal files (`fdadaf05` → `e6a50e31`, `029144be` → `20dba870`, `138c2378` → `627d6bac`, `8a510f09` →
  `6c80a427`, `34fc2c8d` → `dce55e39`, `656ade88` → `3f5b96a2`, `b9b26c08` → `a159dd27`, `5957db3a` → `54b8bfcf`,
  `5e59b2bf` → `c937a1ac`, `c5cd1890` → `4f645c05`) now name the re-issued bytes, in both documents (24 occurrences), so
  the mirrored seam rows stay identical. `registry-check` requires every cited prefix to resolve to a current hash.
- **W-CS4-Δ15** states its prompt's size (75,832 bytes), which it left to M2.
- **`tools/witness-check.mjs`** checked prompts against template v3 and its catalogue order, so every v1.0 prompt
  failed. Its prompt check now rebuilds each prompt from `spec/prompt-template-v4.txt` (R-S11 v1.0): the `previous:`
  line, one END KNOWN THINGS line, KNOWN lines that are R-S41's lines of the SDD the `previous:` line names (none for
  `none`), the catalogue's v1.0 order; and a CheckReport's `previousSddSha256` must be its prompt's line. Mutation-checked
  (a changed KNOWN label and a bad `previous:` line are both reported). W-CS7-Δ22's plan joins the plan-only list.

## 8. For the spec author

1. D-1: restate W-CS6-Δ10 for v1.0 (or retire it).
2. D-2: W-CS6-Δ36 and §11 should name `full/proposal-status-v5.txt`.
3. D-3: J-S6 step (5) and §11 should name `nsc/inventory-maintainer.jsonld`.
4. Reading 1: W-CS6-Δ17's v1.0 note (the reply cannot name the known `ot:Server` with `referentClass` process).
5. Reading 2: W-CS7-Δ23 / §11 say Maintainer's description is "changed"; it has none in `teams.contract.json`.
6. `tools/oracle-check.mjs` (oracle-b and oracle-n, v0.x checkers) re-derives every CheckReport witness and now disagrees
   with all 35 v1.0 reports (for example E-CHK-FIELDS on every mapping of `nsc/check-report.jsonld`, since `referent`,
   `about` and `role` are new); §11
   *Embedded digests* calls it the independent oracle of CheckReport witnesses. It needs a v1.0 oracle; not touched here.

## 9. Checks

- `node tools/citations.mjs` → `ok: 217 cross-document citations, recorded identically in both tables; 6 mirrored seam
  rows identical`.
- `node tools/witness-check.mjs` → `ok: 194 witness files, 3961 embedded digests; all name current governed files (or,
  for NSC contractSha256, recompute) and agree with each other; 23 prompts obey R-S11` (7 plan-only RerunPlans listed).
- `node tools/registry-check.mjs` → **two problems**, both D-2 and D-3:
  `fixtures/witnesses/full/proposal-status-v5.txt: no artifact cites it` and
  `fixtures/witnesses/nsc/inventory-maintainer.jsonld: no artifact cites it`. Every row recomputes, every governed file is
  listed and every cited prefix resolves; it passes once the text names the two files.

## 10. Resolved by the spec author (2026-12-12)

Written by Claude (an agent, the SDD spec author at the direction of Aaron Damiano), after this report:

- **D-1:** W-CS6-Δ10 is restated for v1.0 on W-JS1 step 6's inputs (a report whose `previousSddSha256` is null), with
  `ot:Organization` and Cost Center accepted and the altered previous SDD: nothing is carried, Name stays open. No file.
- **D-2:** W-CS6-Δ36 and §11 name `full/proposal-status-v5.txt`.
- **D-3:** W-JS6 step (5) and §11 name `nsc/inventory-maintainer.jsonld`.
- **Reading 1:** W-CS6-Δ17's v1.0 note now says the reply names its own process thing, as issued.
- **Reading 2:** the text says Maintainer's description is *added*.
- **Still open:** a v1.0 oracle for `tools/oracle-check.mjs` (item 6 of §8), for the judge at M3–M5.

`node tools/registry-check.mjs`, `citations.mjs` and `witness-check.mjs` all say ok after these changes.

## 11. Registrar's review of M2 (2026-12-12)

Written by Claude (an agent, the SDD spec author at the direction of Aaron Damiano, registrar and product owner).

**1. Confirmation attribution (must fix): fixed.** SDD-operator CV-O3 required the saved `confirmation {by, at}` to
be the name and time of the **Confirm assessed** act, but R-S38 (and the generator, which followed it) wrote the
*accepting* act's `by` and `acceptance.at`: if Alice confirmed and Bob later accepted, Bob was recorded as the
confirmer. The input contract now carries the confirmation's own attribution:

- **The decisions' `confirmations` (R-S39).** Each entry is `{"thing": <thing reference>, "by": <name>, "at": <time>}`:
  `thing` is R-S39's `{"key": K}` or `{"report": H, "id": "tN"}`; `by` a non-empty string, taken as entered (NG-S5);
  `at` a string `YYYY-MM-DDTHH:MM:SSZ` matching the pattern `schemas/sdd-v4.schema.json` gives `confirmation.at`.
  Example: `"confirmations": [{"thing": {"report": R, "id": "t2"}, "by": "Alice", "at": "2026-10-27T17:00:00Z"}]`.
  An entry that is not exactly these three members, whose `thing` is not of either reference form, whose `by` is
  empty or not a string, or whose `at` is not of that form (a bare thing reference, M1's shape, included) is a bad
  argument: E-USAGE, exit 2, nothing written, before any other refusal (R-S23).
- **What C-S6 writes (R-S38).** A thing's `confirmation` is the entry's `by` and `at`, verbatim, never the act's
  `by` or `acceptance.at`. When the same person confirms and accepts in one act, the entry still carries its own `by`
  and `at`, which may equal the act's; C-S6 never compares them with the act's, nor orders the two times. When
  several entries name one thing written (its own reference; a thing merged into it in this act; for a split's new
  thing, the original), the entry with the latest `at` is written, and of equal `at` the last in array order.
- **A sequence of acts.** A confirmation made in an earlier act of a sequence travels as an entry, with its own name
  and time, in the decisions of each act that writes the thing with that act's acceptance; an act that does not
  write the thing records nothing of it. The page passes each Confirm assessed act's own name and time this way
  (SDD-operator CV-O2, CV-O3); it holds one Confirm assessed act per thing, the latest.
- **Merge and split (unchanged in substance).** The survivor of a merge needs an entry naming it or a thing merged
  into it in this act, and records that entry's `by` and `at`; an earlier confirmation does not carry over. A split's
  two things, when information content, are both covered by an entry naming the original, and both record it.

**Witnesses added (service):** W-CS6-Δ55 (Alice confirms in act 1, at 17:00; Bob accepts Cost Center in act 2,
`--previous` act 1's SDD: `confirmation` Alice/17:00, `acceptance` Bob; the report's `previousSddSha256` is `null`, so
the sequence needs no `--known`), W-CS6-Δ56 (one act by Bob with Alice's entry: the entry's are written), W-CS6-Δ57
(an entry without `by`: E-USAGE), W-CS6-Δ58 (an entry whose `at` is `2026-10-27 18:00:00`: E-USAGE). **Scene added
(operator):** W-PRO8-Δ10: (a) "Alice", **Confirm assessed**; "Bob", **Accept** ×3 → `minimal/sdd-confirm-other.jsonld`
except `at`, the confirmation Alice's with the earlier time; (b) Alice accepts Organization and Name and confirms t2;
Bob accepts Cost Center → `minimal/sdd-confirm-bob.jsonld` except `at`.

**Restated (decisions only; no file changes bytes):** W-CS6-Δ23, Δ28, Δ30, Δ44, Δ52, Δ53 and rule T's confirmations
(W-CS6-Δ16's and every re-issued SDD's) are written in the entry's shape, with `by` "Aaron Damiano" and `at`
`2026-10-27T18:00:00Z`, the time the witness files fix for `acceptance.at`; the issued SDDs already hold exactly
these. The judge compares `confirmation` exactly; it is no longer masked (C-S6's determinism note).

**Also changed:** R-S9 and V-S6 admit `confirmation.at` as a time value; R-S23 lists the bad entries; V-S5, V-S9 and G4
draw entries whose name and time differ from the act's, in earlier acts and malformed; SDD-operator PR-O8 (b), CV-O2,
CV-O3, its determinism note (`confirmation.at` masked on the page, within the click's window), §6 state and V-O1.
`schemas/sdd-v4.schema.json`'s description of `confirmation` and the comment on `ConfirmationShape` in
`shapes/sdd-v4.shacl.ttl` no longer say "the act's"; no constraint changed. The schema's registry hash is updated
(`04db0573…`); no witness file embeds it.

**For the generator (next run):**
- Issue `minimal/sdd-confirm-alice.jsonld`, `minimal/sdd-confirm-bob.jsonld` (W-CS6-Δ55) and
  `minimal/sdd-confirm-other.jsonld` (W-CS6-Δ56), and record the refusals of W-CS6-Δ57 and Δ58 (E-USAGE); all their
  inputs exist.
- Read `confirmations` entries as `{thing, by, at}` (gen.cjs's `DEC(…, { confirmations: [R(…)] })` calls and
  `{ key: THCC }` become entries) and write `confirmation` from the entry; validate the entry (E-USAGE).
- `props.cjs` asserts `t.confirmation.at === t.acceptance.at` (R-S38 check of G4): that no longer holds by rule; G4
  should assert the selected entry's `by` and `at` instead.
- No issued file is re-issued: with the restated decisions every existing SDD witness is byte-identical.

**2. `--known`: ruled, kept as specified.** "It preserves the original validated context while successive acts
accumulate changes. The exact hash binding and checks that referenced things retain their class and label are
appropriate." Recorded in M1-NOTES §2 question 1 and service §11 (*Prop-008 M1 registrar rulings* item 1, *Prop-008
M2 registrar review* item 2). The specs carried no "pending confirmation" wording about `--known`; M1-NOTES' "A
consequence for the registrar to confirm" now reads "A consequence of the binding", followed by the ruling.

**3. Inventory count corrected:** §5 now says inventory-v2 **31** (it said 30); the generator's own validation counts
31, `nsc/inventory-maintainer.jsonld` included.

**Checks** (after these changes): `node tools/citations.mjs` → `ok: 223 cross-document citations, recorded
identically in both tables; 6 mirrored seam rows identical`; `node tools/registry-check.mjs` → `ok: 489 registry rows
recompute (current and superseded), the term-list hash matches, all 487 governed files are listed, every cited prefix
resolves, every "Cited by" cell matches the rule` (it checks only files that exist, so it does not see the three
pending SDD files); `node tools/witness-check.mjs` → `ok: 194 witness files, 3961 embedded digests; …; 23 prompts obey
R-S11`.

## 12. Generator run on the registrar's review of M2 (2026-12-12)

Written by Claude (an agent, the SDD project's independent witness generator, at the direction of Aaron Damiano,
registrar), on branch `prop-008` from `2a289cd`, from the specification text only (R-S23, R-S38, R-S39, C-S6's
witnesses and determinism note, G4, V-S5, V-S9, §11 *Prop-008 M2 registrar review*, and §11 above); nothing under
`src/`, `site/`, `harness/`, `tools/run-witnesses.mjs`, `tools/lib/` or `tools/oracle/` was read.

**What changed in the generator.**
- **Entries (`gen.cjs`).** C-S6 reads each `confirmations` entry as `{thing, by, at}` and, before anything else it does
  (so before every refusal), refuses with E-USAGE (exit 2, nothing written) decisions whose `confirmations` is present
  and is not an array of entries with exactly the members `thing`, `by` and `at`, `thing` of one of R-S39's two
  reference forms, `by` a non-empty string and `at` matching the pattern `schemas/sdd-v4.schema.json` gives
  `confirmation.at` (read from the schema). A thing written with this act's acceptance and classed as information
  content records the `by` and `at` of the entry R-S38 selects: of the entries naming it (its own reference, a thing
  merged into it in this act, or, for a split's new thing, the original), the latest `at` compared as strings, of equal
  `at` the last in array order. The act's `by` and `acceptance.at` are never used for it.
- **Restated decisions.** W-CS6-Δ23, Δ28, Δ30 (and Δ31–Δ33, which are "as W-CS6-Δ30"), Δ44, Δ52, Δ53 and rule T's
  confirmations (`full/sdd.jsonld`'s and W-CS6-Δ16's) are given as `C(ref)` = `{"thing": ref, "by": "Aaron Damiano",
  "at": "2026-10-27T18:00:00Z"}`. **Every file issued before stays byte-identical:** after the run `git status` lists
  no changed file under `fixtures/` (only the three new ones), and two runs give the same files, log and manifest.
- **G4 (`props.cjs`).** Decisions now draw one or two entries per confirmed thing, `by` from four names and `at` from four
  times (before, equal to and after the act's 18:00, some equal to each other), shuffled; in drawn decisions some
  entries name things not classed as information content (no effect) and about one decision in eight carries a
  malformed entry (13 kinds: no `by`, no `at`, an empty or non-string `by`, a time with a space, an offset, fractions or
  month 13, a bare reference (M1's shape), a fourth member, a `thing` that is a string or has both forms, `null`) or a
  `confirmations` that is not an array. `props.cjs` judges the entry form itself (`confirmationsMalformed`) and selects
  the expected entry itself (`expectedConfirmation`: the thing's merge component, latest `at`, last of equal `at`).
  The runner asserts E-USAGE exactly when the oracle finds an entry malformed, and, for every SDD written, that each
  thing classed as information content records exactly the oracle's `{by, at}` and every other thing `null`. The old
  check `confirmation.at === acceptance.at` is gone.
- **Stale assertions (D-1 to D-3).** W-CS6-Δ10 is asserted as restated at `4b40b17`, on W-JS1 step 6's inputs
  (`minimal/check-report.jsonld`, `minimal/proposal-pasted.txt`; `previousSddSha256` null) with Organization and Cost
  Center accepted and `--previous` `minimal/sdd.jsonld` with `termListSha256` 64 zeros: exit 0; `mappings` exactly
  `ot:Organization` and `at:Organization/Cost Center`, each with this report's provenance and this act's acceptance;
  `things` exactly `ot:Organization` (this report's provenance), Cost Center `about` it; `open`
  `["at:Organization/Name"]`; `retired` and `retiredThings` empty: nothing carried. It is recorded as a figure (stated =
  computed). W-CS6-Δ36 is asserted with `full/proposal-status-v5.txt`, as it now names it: `full/proposal-status.txt`'s
  reply with the v5 skeleton's sha256 and nothing else different, and the one `full/check-report-status-v5.jsonld`
  checked. The two W-CS6-Δ10 refusals and the two differing figures (Δ10, Δ36) are gone from `gen-manifest.json`;
  the comments naming D-1 to D-3 now cite the restatement. **D-1, D-2 and D-3 are resolved** (spec `4b40b17`; this run).

**Files issued** (`minimal/`, Ver `1.0`, registry rows added; "Cited by" from `registry-check --write`):

| File | sha256 | Bytes | Witness |
|---|---|---|---|
| `sdd-confirm-alice.jsonld` | `3b9a4573c5eb5a3cdb52b6429aed8e38b1504893ac9486d6db589546e1753ef8` | 3,761 | W-CS6-Δ55 act 1 |
| `sdd-confirm-bob.jsonld` | `c180419ce6c4de5e4727dc2b973f4640a396ea714f8aba8bb78a9dc9b003c214` | 5,739 | W-CS6-Δ55 act 2, W-PRO8-Δ10 |
| `sdd-confirm-other.jsonld` | `bcaa8ebba0469f3ee1a1c28568b37748fae80dda72d012898231a91db4ee3e8c` | 5,733 | W-CS6-Δ56, W-PRO8-Δ10 |

**Asserted, as the witness text states.** W-CS6-Δ55 act 1 (decisions by "Alice", Organization and Name `accept`,
Alice's entry for t2 at 17:00): `things` exactly `ot:Organization`, accepted by Alice, `confirmation` null; `mappings`
Organization and Name, both by Alice; `open` `["at:Organization/Cost Center"]`; the entry has no effect (17:00 appears
nowhere in the file); the report's `previousSddSha256` is null. Act 2 (`--previous` act 1's SDD, decisions by "Bob",
Cost Center `accept`, the same entry): `th:at:Organization/Cost Center` classed `cco:ont00000965` with `confirmation`
`{"by": "Alice", "at": "2026-10-27T17:00:00Z"}` and `acceptance` `{"decision": "accepted", "by": "Bob", "at":
"2026-10-27T18:00:00Z"}`; Cost Center's mapping by Bob, about that thing; the thing `ot:Organization` and the mappings of
Organization and Name byte-identical to act 1's, by Alice; `open`, `retired` and `retiredThings` empty. W-CS6-Δ56: the
file equals, byte for byte, `minimal/sdd-thing-ice.jsonld` with every `acceptance.by` (mappings and things) "Bob" and
the thing's `confirmation` Alice's. W-CS6-Δ57 (no `by`) and Δ58 (`at` `2026-10-27 18:00:00`): E-USAGE, key null,
recorded in the manifest's `refused`. Also asserted (no file, not recorded): E-USAGE for a bare reference, a fourth
member, an empty `by`, a `+00:00` time, a `thing` that is a string and a `confirmations` that is an object; E-USAGE
rather than E-ACC-UNVALIDATED when the report is not validated; the latest `at` wins though named first; of equal `at`
the last entry; one person's entry keeps its own time (17:00 with the act at 18:00); a confirmation time after the act's
is written as given; an entry for t1 (not information content) has no effect, and the SDD is then
`minimal/sdd-thing-ice.jsonld` byte for byte.

**Counts.** `node review/proposals/prop-008/aids/gen.cjs .` → **227 files written** (224 + the 3 new; no other file's
bytes change), 82 retained under `superseded/v8/` (unchanged), **39 refusals** (W-CS6-Δ10's two removed, W-CS6-Δ57 and
Δ58 added), **13 figures, none differing from the text** (was 14 with 2 differing). G4 (seeds from 20261212): 480
replies, 2,569 mutations, 720 accepts → 454 SDDs; refused: drawn E-USAGE 29, E-ACC-THING-ACT 162, E-ACC-UNCONFIRMED 7,
E-ACC-RELATION 5; one merge E-ACC-RELATION 62, E-ACC-RANGE 1; 95 merges reversed give the same bytes; **305 confirmations
written, each the oracle's selected entry, 280 of them with a `by` or `at` other than the act's.** (The figures differ from
§4's because the decisions draw more numbers.)

**Validation.** `python review/proposals/prop-008/aids/validate.py` → `ok`: every artifact written is valid against
its schema — check-report-v4 35, inventory-v2 31, prompt-set-v3 2, proposal-v3 33 (and the 2 fenced pastes, not one JSON
value), rerun-plan-v2 19, **sdd-v4 40** (was 37: the three new files), skeleton-v3 11 — and **40 of 40** SDD v4 files are
as expected against `shapes/sdd-v4.shacl.ttl`: 39 conform, and `minimal/sdd-recheck-previous.jsonld` does not, as
W-CS7-Δ6 intends.

**Readings taken (narrowest; recorded, not changed in the text).**
1. **A reference's form is its members.** An entry's `thing` is of a reference form when it has exactly `key` (a
   string) or exactly `report` and `id` (strings). Whether it names a thing (a 64-hex `report` of a supplied report, an
   `id` of its reply) is judged after, by R-S38/R-S39: E-ACC-THING-ACT or no effect, not E-USAGE. No witness depends on it.
2. **"Before any other refusal of C-S6"** is taken as first of all: the entry check precedes even C-S6's other usage
   errors (`--known` without `--previous`, a previous SDD of another version), which give the same code, E-USAGE.
3. **`"confirmations": null`** is not an array: E-USAGE. An absent `confirmations` is no entries.
4. **A split's new thing** is covered by the entries that name its original, including those naming a thing merged
   into the original earlier in the act (R-S39: a reference to a thing a merge took away names the survivor). No
   witness depends on it; G4's oracle reads it the same way.
5. **V-S5's sequences** ("a confirmation in an act before the one that accepts its thing and again in that act") are
   the product's property test; the generator's G4 runs single acts, and the sequence is pinned here by W-CS6-Δ55.
   W-PRO8-Δ10 (the operator page's scene) is not driven by the generator; its expected SDDs are the files above except
   `at`, as SDD-operator states.

Nothing in the specification could not be followed.

**Checks** (after the registry rows): `node tools/registry-check.mjs --write`, then `node tools/registry-check.mjs` →
`ok: 492 registry rows recompute (current and superseded), the term-list hash matches, all 490 governed files are listed,
every cited prefix resolves, every "Cited by" cell matches the rule`; `node tools/citations.mjs` → `ok: 223
cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical`; `node
tools/witness-check.mjs` → `ok: 197 witness files, 4017 embedded digests; all name current governed files (or, for NSC
contractSha256, recompute) and agree with each other; 23 prompts obey R-S11` (the 7 plan-only RerunPlans listed, as
before).

## 13. Regression witnesses W-CS6-Δ59 and W-CS6-Δ60 (2026-12-12)

Written by Claude (an agent, the SDD project's independent witness generator, at the direction of Aaron Damiano,
registrar), on branch `p8-spec` from `f5cf9b2`. The registrar's direction: *"Preserve the real --known confirmation
chain and merge-then-split confirmation case as permanent regression witnesses, through the independent
generator/judge split."* Written from the specification text only (C-S6's W-CS6-Δ59 and Δ60, R-S18, R-S38, R-S39,
V-S5, V-S9, §11 *Pending issue at M2*, SDD-operator W-PRO8-Δ11); nothing under `src/`, `site/`, `harness/`,
`tools/run-witnesses.mjs`, `tools/lib/` or `tools/oracle/` was read. No rule of C-S6 changed: R-S38 and R-S39 now state
§12's reading 4, which `gen.cjs` already followed, so its `accept` is unchanged; only witnesses and G4 were added.

**Files issued** (`fixtures/witnesses/minimal/`, Ver `1.0`, registry rows added; "Cited by" from `registry-check --write`):

| File | sha256 | Bytes | Witness |
|---|---|---|---|
| `prompt-chain.txt` | `be67bc33e3d3e00caac2909f121c8b6e65d35d18ec115d0a3920fc241b15a764` | 68,511 | W-CS6-Δ59, W-PRO8-Δ11 |
| `proposal-chain.txt` | `3c4d586783c1b7f9480a6def21de3a9517ca615b6858c8f2daf4f3cf753878cf` | 1,145 | W-CS6-Δ59, W-PRO8-Δ11 |
| `check-report-chain.jsonld` | `a919a5e8dc5dd4bf740dcfb78766345b706752a4c8a4f744b59617a3dd8fce01` | 967 | W-CS6-Δ59 |
| `sdd-chain-alice.jsonld` | `89538fbd5df4bbbb0f602d54f2bb97f5044b26e8ed650efe93775d7b2c54e441` | 4,744 | W-CS6-Δ59 (S1) |
| `sdd-chain-bob.jsonld` | `3144fc0e96a276fa1f9dd6b4eada822af056ad12c01257ee4887ef3cdfdfe623` | 5,687 | W-CS6-Δ59 (S2), W-PRO8-Δ11 |
| `proposal-two-things-ice.txt` | `857b6029929f8b6de096cc1e31f152fe20a2c4c577aeb5cf0759b03fb141d6c5` | 1,571 | W-CS6-Δ60 |
| `check-report-two-things-ice.jsonld` | `10d99cd75298e8170f68d4e9c61dbc1574bf14a29565e543befade14468ad71e` | 1,218 | W-CS6-Δ60 |
| `sdd-merged-split-ice.jsonld` | `11c311488683d241df219c574805bbbb0484335d715ec49412238c131e52ce4d` | 6,664 | W-CS6-Δ60 |

**Asserted, as W-CS6-Δ59 states.**
- *Prompt:* C-S3 on the minimal skeleton and inventory with `--previous minimal/sdd.jsonld`, no `--keys`: one batch;
  its DATA lines are `minimal/prompt.txt`'s three; its `previous:` line is the sha256 of `minimal/sdd.jsonld`; its KNOWN
  THINGS block is exactly the line `{"key":"ot:Organization","class":"cco:ont00001180","label":"Organization"}`.
- *Paste:* made by editing the parse of `minimal/proposal-thing-ice.txt` (t1 removed; t2 renamed `t1`, otherwise
  unchanged; Organization's `referent` and Name's `about` `"ot:Organization"`; Cost Center's `about` `"t1"`) and
  serialising it as that file is (the generator first asserts that the file is exactly its parse re-serialised:
  two-space indentation, one final LF), so nothing else changes.
- *Check:* `validated`; `previousSddSha256` = sha256 of `minimal/sdd.jsonld`; no errors; `warnings` exactly W-CS4-Δ30's
  W-CHK-THING-ICE record with `key` `t1` (compared whole: code, key, field, value, rule, message).
- *Act 1* (`--previous` and `--known` `minimal/sdd.jsonld`; Alice; Organization and Name; Alice's entry for t1 at 17:00):
  `things` exactly `ot:Organization`, equal to `minimal/sdd.jsonld`'s record but for `acceptance` (by Alice),
  `confirmation` null; Organization's and Name's mappings have R's provenance (prompt, paste, report sha256s) and are by
  Alice, Name `about` `ot:Organization`, `designates`, `relation` null; Cost Center's mapping byte-identical to
  `minimal/sdd.jsonld`'s (about `ot:Organization`, by Aaron Damiano); `open`, `retired`, `retiredThings` empty;
  `2026-10-27T17:00:00Z` occurs nowhere in S1. The same act without `--known` writes the same bytes.
- *Act 2* (`--previous` S1, `--known minimal/sdd.jsonld`; Bob; Cost Center; the same entry): `things` exactly
  `ot:Organization` (byte-identical to S1's, by Alice) and `th:at:Organization/Cost Center` (class `cco:ont00000965`,
  t1's label, evidence `[Cost Center]`, t1's rationale, `splitFrom` null, R's provenance, `acceptance` Bob at 18:00,
  `confirmation` exactly `{"by": "Alice", "at": "2026-10-27T17:00:00Z"}`); Organization's and Name's mappings
  byte-identical to S1's (by Alice); Cost Center's mapping with R's provenance, by Bob, `about` the new thing,
  `designates`, `relation` null, `iceClass` `cco:ont00000077`; `open`, `retired`, `retiredThings` empty.
- *What `--known` does:* sha256(S1) is not R's `previousSddSha256`; act 2 with no `--known`, and with
  `--known minimal/sdd-chain-alice.jsonld`, are each refused **E-ACC-MISMATCH** (key null), nothing written: both are in
  the manifest's `refused`.

**Asserted, as W-CS6-Δ60 states.**
- *Paste:* the parse of `minimal/proposal-two-things.txt` (same layout check) with t2's and t3's `class`
  `cco:ont00000965`; t1 keeps `cco:ont00001180`.
- *Check* (on `minimal/prompt.txt`): `validated`; `previousSddSha256` null; no errors; `warnings` exactly W-CS4-Δ30's
  record with `key` `t2`, then with `key` `t3`.
- *Act* (every slot `accept`; merge `[t3, t2]`; split t2 moving `[Cost Center]`; the one entry naming t3, Alice at
  17:00): `things` exactly `ot:Organization` (`confirmation` null), `th:at:Organization/Cost Center` (the survivor t2:
  its class, label, rationale and provenance, evidence `[Name]`, `splitFrom` null) and
  `th:at:Organization/Cost Center#2` (the survivor's class, label, rationale and provenance, evidence `[Cost Center]`,
  `splitFrom` `th:at:Organization/Cost Center`); both take this act's acceptance (Aaron Damiano, 18:00) and have
  `confirmation` exactly Alice's; Name `about` the survivor, Cost Center `about` `#2`, both `designates`, `relation` null;
  `open`, `retired`, `retiredThings` empty; t3's label occurs nowhere.
- *Negative:* the entry naming t1 → **E-ACC-UNCONFIRMED** `th:at:Organization/Cost Center`, nothing written (in
  `refused`). Also asserted (not stated, follows from R-S38): an entry naming the survivor t2 instead gives the same bytes.

**G4 (V-S9 as amended).** `props.cjs` adds `g4MergeSplit`: for a validated G4 reply, one act that accepts every slot,
merges two things named by its mappings (not both referents; the pair in either order), whose survivor is classed as
information content and which together have at least two attributes, then splits the survivor moving a proper, non-empty
subset of those attributes; the pair's only confirmation entry names the thing merged away (by and at drawn apart from
the act's), and every other thing classed as information content has an entry. `props.cjs` judges the survivor itself
from R-S39's rules for two new things of one report ((1) a referent survives; (4) the earlier candidate key, then id).
The runner requires the act to write (no refusal), finds the survivor and the thing split from it (one each), checks the
split's evidence is the moved keys and its `splitFrom` the survivor's key, that the thing merged away is not written, and
that both record exactly the entry naming the thing merged away; the generic checks (every thing's confirmation against
`expectedConfirmation`, both pair orders give the same bytes) run too. The mode is drawn after the other three for each
seed, so their draws and counts are unchanged.

**Counts.** `node review/proposals/prop-008/aids/gen.cjs .` → **235 files written** (227 + the 8 new; no earlier file's
bytes change: `git status` shows only the new files under `fixtures/`, and two runs give the same files, log and
manifest), 82 retained under `superseded/v8/`, **42 refusals** (39 + W-CS6-Δ59's two and Δ60's one), 13 figures, none
differing from the text. G4 (seeds from 20261212): 480 replies, 2,569 mutations, 789 accepts → 523 SDDs; refusals as
§12 (drawn E-USAGE 29, E-ACC-THING-ACT 162, E-ACC-UNCONFIRMED 7, E-ACC-RELATION 5; one merge E-ACC-RELATION 62,
E-ACC-RANGE 1); 164 merges reversed with the same bytes; 503 confirmations written, each the oracle's entry, 473 with a
`by` or `at` other than the act's; **69 merge-then-split acts, all written as R-S38 and R-S39 say** (171 replies had no
such pair).

**Validation.** `python review/proposals/prop-008/aids/validate.py` → `ok`: check-report-v4 **37** (was 35), inventory-v2
31, prompt-set-v3 2, proposal-v3 **35** (was 33; and the 2 fenced pastes, not one JSON value), rerun-plan-v2 19,
**sdd-v4 43** (was 40), skeleton-v3 11; **43 of 43** SDD v4 files as expected against `shapes/sdd-v4.shacl.ttl` (42
conform; `minimal/sdd-recheck-previous.jsonld` does not, as W-CS7-Δ6 intends). `minimal/prompt-chain.txt` is a prompt
(no schema; `witness-check` holds it to R-S11, 24 prompts).

**Readings taken (narrowest; recorded, not changed in the text).**
1. **"In that file's layout"** is read as the source file's own serialisation (two-space JSON, member order kept, one
   final LF). The generator asserts the source file is exactly its parse re-serialised before editing, so the edited file
   differs only in the members the witness names; removing t1 keeps t2's members in their order.
2. **The negatives' key.** W-CS6-Δ59 states only `{"code": "E-ACC-MISMATCH"}`; R-S18's binding refusal names no key, so
   the generator records key `null`.
3. **G4's merge-then-split draw** covers two new things of one reply (survivor rules 1 and 4), the case W-CS6-Δ60 pins.
   The G4 runner accepts without a previous SDD, so a previously accepted survivor (rules 2 and 3) followed by a split
   is not drawn here; it is V-S9's sequences' case in the product's tests.
4. **SDD-operator W-PRO8-Δ11** is the page's scene; the generator does not drive the page. Its expected SDD is
   `minimal/sdd-chain-bob.jsonld` except `at`, and its prompt and paste are the files above.

Nothing in the specification could not be followed.

**Checks** (after the registry rows): `node tools/registry-check.mjs --write`, then `node tools/registry-check.mjs` →
`ok: 500 registry rows recompute (current and superseded), the term-list hash matches, all 498 governed files are listed,
every cited prefix resolves, every "Cited by" cell matches the rule`; `node tools/citations.mjs` → `ok: 230
cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical`; `node
tools/witness-check.mjs` → `ok: 205 witness files, 4094 embedded digests; all name current governed files (or, for NSC
contractSha256, recompute) and agree with each other; 24 prompts obey R-S11` (the 7 plan-only RerunPlans listed, as
before). The judge's check of these files (the independent CheckReport oracle and the witness runner) is not the
generator's and was not run here.

## 14. Generator run on the registrar's review of M3 (2026-12-12)

Written by Claude (an agent, the SDD project's independent witness generator, at the direction of Aaron Damiano,
registrar), on branch `p8-fix-gen` from `de7ad99`, from the specification text only: the status line's and the rules'
notes dated "(2026-12-12, on the registrar's review of M3)" (R-S17, R-S18, R-S20, R-S23, R-S35, R-S36, R-S39, R-S40,
V-S5, G4, V-S9), §11 *Prop-008 M3 registrar review* and *Pending issue at M2*, and the witnesses W-CS4-Δ42, Δ43,
W-CS6-Δ27 (restated), Δ57, Δ58 (restated with controls) and Δ61–Δ68. Nothing under `src/`, `site/`, `harness/`,
`tools/run-witnesses.mjs`, `tools/lib/` or `tools/oracle/` was read. Kept here, beside §11–§13, rather than in
`M3-NOTES.md`, which is the integration's record.

**The registrar's finding: retired history.** "After another valid save, the product retains the retired Purchase Cost
and Purchase Date mappings; the reference generator drops both."
- *What `gen.cjs` did before.* C-S6 built `retired` only from the previous SDD's `mappings`: every previous mapping
  whose key was no longer a slot (`Object.values(prevMap).filter((m) => !live.has(m.key))`). The previous SDD's own
  `retired` entries were never read, so the act after the one that retired a mapping wrote `retired` `[]`: the history
  was dropped. (`retiredThings` was already carried in full, with no exception.)
- *What it does now, and the text it follows.* R-S17 (review of M3): "C-S6's `--previous` merge MUST write every entry
  of the previous SDD's `retired` into the SDD it writes, byte-identical …, in every act …, and add to it the mappings
  this act moves there …; `retired` stays sorted by key. … An entry whose key is a slot of the current skeleton again is
  not written to `retired`." So `retired` = the previous `retired` entries whose key is not a slot, byte-identical, plus
  the previous mappings whose key is not a slot, sorted by key. R-S40 (review of M3): `retiredThings` are kept
  byte-identical, except "a retired thing whose key is the key of a **type** slot of the current skeleton"; the previous
  `retiredThings` are filtered by that, and the things this act retires are added (they are never a type slot's key: R-S40
  retires a referent only when its type is no slot, and a merge never retires a referent).
- *Effect on issued files:* none. No issued witness had a previous SDD holding `retired` entries, so every earlier file
  is byte-identical (`git diff --stat fixtures/` empty after the run); nothing was re-issued or moved to `superseded/`.
  W-CS6-Δ63 is the two-act witness that pins the rule (the old code gives `retired` `[]` there).

**Everything else the new text changes in `gen.cjs`.**
- *R-S18's refusal order.* Before, the `--previous` source-format check (E-USAGE) came first, before R-S34 and R-S18; the
  format of `--known` was not checked. Now both are checked after R-S18's refusals (unvalidated, paste, skeleton, R-S34,
  the known binding) and before E-ACC-UNCOVERED and R-S18's per-key check of `--known`. The malformed-input checks
  (`--known` without `--previous`, contexts and versions, malformed `confirmations`) keep their place first.
- *R-S39's detail for a malformed `confirmations`* (R-S23). Before, the details were this generator's own wording with
  entries counted from 1, and an entry missing `by` or `at` was reported as a wrong member set. Now the exact templates:
  `confirmations must be an array`; `confirmations[{i}] must be an object whose only members are thing, by and at` (not
  an object, or a member other than the three); `confirmations[{i}].thing must be a thing reference`;
  `confirmations[{i}].by must be a non-empty string`; `confirmations[{i}].at must be a time of the form
  YYYY-MM-DDTHH:MM:SSZ`, `{i}` zero-based, the first fault of the first faulty entry.
- *R-S35's message* (R-S23: it is the stderr line's `message`). Before, this generator's own wording ("{key}: the relation
  … needs its {side} to be or descend from …"). Now R-S35's templates: for a type, `The {side} of {relation} ({label})
  does not admit {type}, whose referentClass is {class} ({label}) in this SDD. Decide the relation or the type again.`;
  for an attribute's relation, the range side (the thing) judged first: `The range of … does not admit {thing}, whose
  class is … in this SDD. Decide the relation or the thing again.`, and the type's message only when the range side
  passes. W-CS6-Δ17's message now reads exactly as SDD-operator W-PRO1-Δ16 quotes it after the page's prefix.
- *Unchanged, and shown right by the new witnesses.* C-S4 already reserved a referent only when the type's `referent`
  passed (R-S36): W-CS4-Δ42 and Δ43 hold as stated with no change, and a mutant that reserves on failure fails W-CS4-Δ42
  (two E-CHK-REFERENT), which was run and discarded. C-S6's split keying already freed a merged-away new thing's key and
  kept a retired one reserved (R-S39): W-CS6-Δ61 and Δ62 hold with no change.

**Files issued** (Ver `1.0`, registry rows added; "Cited by" from `registry-check --write`):

| File | sha256 | Bytes | Witness |
|---|---|---|---|
| `full/prompt-org-person.txt` | `9cb032490d4259340ed5bf5654854acd50b3f32f8ce1e15b750b9ca17165b26d` | 68,942 | W-CS4-Δ42, Δ43 |
| `full/proposal-referent-claimed.txt` | `a1be5e6c0cb807de8ccae4d2128477b9b8c9609e336a8fc943d7a7ab3bcacdc4` | 531 | W-CS4-Δ42 |
| `full/proposal-referent-claimed-after.txt` | `29554c3ab1be2c28f0fddbba4671b1456e1ae6c4573dd62fe178a23413103e49` | 543 | W-CS4-Δ43 |
| `full/check-report-referent-claimed.jsonld` | `c2fb18696679fa15418ad5c07b8282a2bb5531b1ac59a0189d65dc23968f50ed` | 956 | W-CS4-Δ42 |
| `full/check-report-referent-claimed-after.jsonld` | `e3001b8ae6501411b3f5fdeb2e63171487f8cf044f9c92ec0204742eff2b367d` | 956 | W-CS4-Δ43 |
| `full/sdd-retired-kept.jsonld` | `c78f659daff4e79253209fb3d66c759f6de2bb091b4d235fb85c79a42e4e4e7a` | 59,702 | W-CS6-Δ63 |
| `full/sdd-purchase-restored.jsonld` | `cca28d4f3802943c7d4db0029a1c17ea564eb33c408b77b47d2b629c2f1389b9` | 56,718 | W-CS6-Δ64 |
| `minimal/sdd-merged-split-reuse.jsonld` | `8b3bcc5b6e746be5ac74a3d9fc74c671824e6fb236f5875f24e913329c155fd6` | 6,516 | W-CS6-Δ61 |
| `minimal/sdd-merged-split-reserved.jsonld` | `b87ffe63991d6872d472d8e1e999f35c9c5f8934dda98609c547e22e9684008a` | 6,615 | W-CS6-Δ62 |

**Asserted, as the witnesses state.**
- *W-CS4-Δ42/Δ43:* the prompt is one batch whose DATA block is exactly `full/prompt.txt`'s two type lines for
  Organization and Person, in that order; its KNOWN block is byte-identical to `full/prompt-server.txt`'s ten lines (the
  two stated lines among them); `previous:` is the sha256 of `full/sdd.jsonld`. Each paste is written in
  `full/proposal-server-known.txt`'s member order (checked against that file). Each report is `rejected`,
  `previousSddSha256` that SDD's, `warnings` `[]`, `errors` exactly the one stated entry, compared whole (code, key,
  field, value, rule, message): on `ot:Organization` (Δ42) and on `ot:Person` (Δ43); nothing on the other type, no
  E-CHK-REFERENT-CLASS.
- *W-CS6-Δ27, Δ68:* E-ACC-RANGE on Cost Center with the two stated messages exactly (the thing named; the type named),
  and `bfo:BFO_0000057` has no range in the term list.
- *W-CS6-Δ57, Δ58, Δ67 (a)–(d):* E-USAGE with the stated `message` exactly; each control (Δ57: `by` "Aaron Damiano";
  Δ58: `at` 18:00 with `T`/`Z`; Δ67 (a)–(c): W-CS6-Δ23 itself; (d): the two entries, the second timed) gives
  `minimal/sdd-thing-ice.jsonld` byte for byte.
- *W-CS6-Δ61:* things exactly `ot:Organization`, `th:at:Organization/Cost Center` (the survivor t2, evidence `[Cost
  Center]`) and `th:at:Organization/Name` (no suffix; the survivor's class, label and rationale, none of t3's; evidence
  `[Name]`; `splitFrom` the survivor), each with R's provenance, this act's acceptance and `confirmation` null; Name
  about the split's thing, Cost Center about the survivor; `open`, `retired`, `retiredThings` empty; no `#2`, nothing of t3.
- *W-CS6-Δ62:* things exactly `ot:Organization` (its class, label, rationale and provenance from
  `minimal/sdd-things.jsonld`, evidence `[Name, ot:Organization]`, this act's acceptance) and
  `th:at:Organization/Cost Center#2` (`ot:Organization`'s class, label, rationale and provenance, evidence `[Cost
  Center]`, `splitFrom` `ot:Organization`); `retiredThings` exactly W-CS6-Δ25's (equal to `minimal/sdd-merged.jsonld`'s);
  Cost Center with the report's provenance, about `#2`; the Organization and Name mappings byte-identical to
  `minimal/sdd-things.jsonld`'s; `open` and `retired` empty.
- *W-CS6-Δ63:* act 1 is the issued `full/sdd-purchase-retired.jsonld` (its `retired` the two purchase mappings, its
  `retiredThings` `th:at:Hardware/Purchase Cost`). Act 2 (by Dana, `--previous` S1, `--known full/sdd-things.jsonld`):
  `retired` exactly S1's two entries, byte-identical, by Aaron Damiano; `retiredThings` S1's record, byte-identical,
  `mergedInto` null; Status by Dana with `full/check-report-status.jsonld`'s provenance; `ot:Hardware` S1's record with
  `acceptance.by` Dana; every other mapping and thing byte-identical to S1's; `open` empty. Act 1 here is the
  generator's own output of the same run, so the chain is a real one.
- *W-CS6-Δ64:* `source` the full fixture's; `mappings` exactly S1's 49 other than Status's, byte-identical, in order;
  `open` exactly `[Purchase Cost, Purchase Date, Status]` (and C-S7 on the same inputs gives the two purchase keys
  `added` and Status `changed`); `retired` empty; `retiredThings` S1's record, byte-identical; `things` S1's ten,
  byte-identical.
- *W-CS6-Δ65:* `minimal/check-report-rerun.jsonld` names `minimal/sdd.jsonld`; with `--previous nsc/sdd.jsonld` and no
  `--known` → E-ACC-MISMATCH (key null); with `--known minimal/sdd.jsonld` added → E-USAGE. *W-CS6-Δ66:* W-CS6-N's
  inputs (the report binds nothing) with `--previous nsc/sdd.jsonld` → E-USAGE. All recorded in the manifest's `refused`.

**G4.** `props.cjs`'s `g4` adds R-S36's mutation (G4, review of M3): for each type of the batch whose key is a known
thing, the nearest other type before it and after it in skeleton order is made to name that known key (with its
class), the known type naming its own key; the runner requires exactly one entry on a `referent` or `referentClass`
field, E-CHK-REFERENT on the wrong type with the known key as value. The mutation uses none of the generator's random
numbers, so every other draw is unchanged. Only a batch with two adjacent types, one of them known, has the case; the
runner gains `full/prompt-org-person.txt` as a check-only prompt for it (60 more replies), giving **120** such mutations,
all as R-S36 says. V-S10 is unaffected.

**Counts.** `node review/proposals/prop-008/aids/gen.cjs .` → **244 files written** (235 + the 9 new; no earlier file
changes bytes; two runs give the same files, log and manifest), 82 retained under `superseded/v8/` (unchanged), **50
refusals** (42 + W-CS6-Δ65's two, Δ66, Δ67's four and Δ68; Δ27's, Δ57's and Δ58's now with their stated messages), 13
figures, none differing from the text. G4 (seeds from 20261212): 540 replies, 2,962 mutations (120 referent claims),
789 accepts → 523 SDDs, the other figures as §13.

**Validation.** `python review/proposals/prop-008/aids/validate.py` → `ok`: check-report-v4 **39** (was 37; the two
rejected reports are valid CheckReports), inventory-v2 31, prompt-set-v3 2, proposal-v3 **37** (was 35; and the 2 fenced
pastes, not one JSON value), rerun-plan-v2 19, **sdd-v4 47** (was 43), skeleton-v3 11; **47 of 47** SDD v4 files as
expected against `shapes/sdd-v4.shacl.ttl` (46 conform; `minimal/sdd-recheck-previous.jsonld` does not, as W-CS7-Δ6
intends). `full/prompt-org-person.txt` is a prompt (no schema; `witness-check` holds it to R-S11, 25 prompts).

**Readings taken (narrowest; recorded, not changed in the text).**
1. **R-S18's order within its own refusals.** The text lists "E-ACC-UNVALIDATED and E-ACC-MISMATCH refusals (the paste,
   the skeleton, R-S34's format and the known binding)"; the generator keeps R-S34's skeleton-format check where it was,
   before the per-report checks, and puts the source-format E-USAGE after the binding. No witness has two of R-S18's
   refusals at once.
2. **The source-format E-USAGE detail** is not stated; the generator's are `the previous SDD was made from another source
   format` and `the known SDD was made from another source format`. The witnesses assert only the code.
3. **R-S35 for a reference or containment failing on both sides** is not ordered by the text (only an attribute's
   relation is: range first); the generator names the domain side first there, as R-S8 lists the sides. A failure that
   is only an Agent case does not count as a side failing (R-S8: it is a warning), so it never selects the message.
4. **R-S40's exception** is applied to the previous SDD's `retiredThings`; the things this act retires can never carry a
   type slot's key (see above).
5. **W-CS6-Δ64's decisions** are S-O3's shape with `by` "Aaron Damiano", `decisions` `[]` and `nullEquivalents` `{}`.
6. **G4's sequences** of V-S9 (a split taking a merged-away key; removing and restoring columns) are the product's
   property test; the generator's G4 runs single acts and pins those cases with W-CS6-Δ61–Δ64.

Nothing in the specification could not be followed.

**Checks** (after the registry rows): `node tools/registry-check.mjs --write`, then `node tools/registry-check.mjs` →
`ok: 509 registry rows recompute (current and superseded), the term-list hash matches, all 507 governed files are listed,
every cited prefix resolves, every "Cited by" cell matches the rule`; `node tools/citations.mjs` → `ok: 230
cross-document citations, recorded identically in both tables; 6 mirrored seam rows identical`; `node
tools/witness-check.mjs` → `ok: 214 witness files, 4633 embedded digests; all name current governed files (or, for NSC
contractSha256, recompute) and agree with each other; 25 prompts obey R-S11` (the 7 plan-only RerunPlans listed, as
before).
