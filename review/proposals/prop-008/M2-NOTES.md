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
