# The CCO 2.2 move, step 3: the re-issue of the witness files

2026-12-30. Written by Claude (an agent), SDD's independent reference generator, for SDD's builder and orchestrator
(Claude, an agent), at the direction of Aaron Damiano, SDD's registrar. Branch `cco22-gen`, from `cco22-spec` at
`b099b5d`, with `cco22-spec`'s `5341a7c` (the registrar's wording of the rationales of replies a and b) merged by
fast-forward at the orchestrator's direction. This record is for the registrar, the builder and the independent judge.

## 1. What I read and ran

- **The specification:** `spec/sdd-service.md` v1.1 (§11 *The CCO 2.2 move*, items 1 to 6 with rule C; every witness
  marked *v1.1*; the registry and *Superseded files*; R-S8, R-S11, R-S42, V-S10, E-S3); `spec/sdd-operator.md` v1.1
  (§15 *The CCO 2.2 move (v1.1)*, W-PRO1-Δ14, W-PRO1-Δ15, W-PRO8-Δ4, W-PRO8-Δ21).
- **The spec delegate's record,** `review/proposals/cco-2-2/spec.md`: §4, §5, §5a and §8, used as claims to confirm.
- **The environment:** `ontology/term-list.json` (`terms_sha256` `be994b77…`, `ontology_template_commit`
  `cb4d874a…`), and `main`'s term list (`a9e01756…`) for the comparison.
- **The generators:** `review/proposals/prop-008/aids/gen.cjs` (at `9dc0b45`, the generator that issued every v1.0
  witness) with its `props.cjs`; `review/proposals/prop-007/aids/gen.cjs` and `registry-v8.cjs`;
  `review/proposals/prop-003/aids/prose-prefix.cjs`; `review/proposals/prop-008/M2-NOTES.md` (the method of the last
  re-issue).
- **Not opened:** `src/`, `site/`, `harness/`, `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/`, any path
  named `judge*`, `m7/ci-*`, `m8/ci-*`, and the review mailbox folders. Of `tools/`, I read only the import lines of
  `tools/witness-check.mjs`, `tools/registry-check.mjs` and `tools/citations.mjs`, to learn whether I may run them:
  each imports `tools/lib/`, so I ran none of them (§7).
- **Runs:**
  1. *Baseline.* prop-008's generator, unchanged, on this tree with `main`'s v1.0 term list put in place for the run:
     it wrote 292 files and reproduced every v1.0 witness (and its own manifest) byte for byte. The term list was then
     restored.
  2. *The re-issue.* `node review/proposals/cco-2-2/aids/gen.cjs .` on the CCO 2.2 term list: 292 files written, 230
     retained under `superseded/v10/`, 125 refusals asserted, 42 figures, none differing from the text. Run twice:
     the same files and the same log (deterministic).
  3. *The checks.* `node review/proposals/cco-2-2/aids/verify.cjs .` (§5): `ok: every check passes`.
  4. *The registry.* `node review/proposals/cco-2-2/aids/registry-v11.cjs .` once (§4).

## 2. The inputs, as the registrar's answers restate them

- `full/proposal-person-sides.txt` (Q-CCO-2): `at:Person/Manager`'s `relation` `cco:ont00001813`; every other byte as
  v1.0's but `skeletonSha256`.
- `full/proposal-person-a.txt` and `full/proposal-person-b.txt` (Q-CCO-3, with the registrar's wording of
  2026-12-30): t1's `class` and `ot:Person`'s `referentClass` `cco:ont00001180`; both rationales
  `Reply a (a test of a wrong reading): the Person type classified as an organization.` (reply b: `Reply b (…): …`);
  `at:Person/Manager`'s `relation` `cco:ont00001794`, rationale
  `Reply a (a test of a wrong reading): Manager mapped as has subsidiary.` (reply b likewise); every other byte as
  v1.0's but `skeletonSha256`. The specification states all four strings, reply b's included (W-CS6-Δ69, v1.1), so
  the record's §5a forms were not needed.
- W-CS4-Δ33 (Q-CCO-1) has no file: the generator makes it from `full/proposal-valid.txt` with Department's relation
  `cco:ont00001813`.

Each was checked as text against its v1.0 bytes (§5, check 3): exactly the stated members change.

## 3. The generator and its changes

`review/proposals/cco-2-2/aids/gen.cjs` is prop-008's `gen.cjs` at `9dc0b45`, copied; `props.cjs` is copied unchanged
(gen.cjs requires it beside itself). prop-007's generator, which the direction named, is the v0.8 one that prop-008's
extends; prop-008's is the one that issued every v1.0 file, so it is the one used. The changes, all for the new
environment or for a v1.1 statement:

1. **Retention.** `retainV8` (v0.8.1 bytes to `superseded/v8/`) is replaced by `retainV10`: a written witness file
   whose bytes differ from its bytes at `V10_COMMIT` (`b099b5d`, read with git) has those bytes kept under
   `superseded/v10/`; a witness file that did not exist at v1.0 is an error. `superseded/v8/` is read, never written.
2. **Figures and assertions** take the v1.1 statements: W-CS3-N (66,537), E-S3 / W-CS4-Δ15 (73,993), Δ_C (−1,839,
   measured against v1.0's `full/prompt.txt` from git, with the CATALOGUE's sha256), W-CS3-Δ2 (budget 71,966; files
   71,941 and 68,117; range 70,103 to 73,992; at 73,805 the 49-line and Scan Event split), W-CS3-Δ4 (budget 66,666;
   the five warnings' bytes; at 68,505 four batches and no warning), W-CS3-Δ5 (66,065), W-CS3-Δ17 (1,282 / 154 /
   177), W-CS4-Δ5, Δ15, Δ26, Δ32, Δ33, Δ34, Δ38 (warnings and every W-CHK-RANGE-AGENT message exactly), W-CS4-Δ30
   (*Prescriptive*), W-CS6-Δ69 (a) and (b), Δ72, Δ74 (the restated paste and replies; the sides each witness
   states), W-CS6-Δ97 (the prompt's prefix is no longer asserted as `4047eb3d`; it is recorded), W-CS6-Δ101,
   W-PRO1-Δ14, W-PRO8-Δ4 and R-S42 (group (b) and the five of group (c)), V-S10 (the 18 properties; group (c) 5).
3. **The restated inputs** of §2, with the rationales in one place (`RAT_PERSON`, `RAT_MANAGER`); W-PRO8-Δ21's reply K
   (`full/proposal-person-known.txt`) made by the same edits from the re-issued reply b (§6, item 2).
4. **New assertions:** W-CS7-Δ28 (over `superseded/v10/minimal/sdd.jsonld`); the unchanged inputs of W-CS4-Δ33 and
   of W-CS6-Δ69 (a) are rejected, as the specification says; R-S8's note that no class is under Agent.
5. The manifest goes to `review/proposals/cco-2-2/aids/gen-manifest.json`.

Two aids are new: `verify.cjs` (the checks of §5, independent of gen.cjs's own assertions) and `registry-v11.cjs`
(§4; prop-007's `registry-v8.cjs` and prop-003's `prose-prefix.cjs` in method).

## 4. The files

**230 re-issued, 34 kept, none retired.** The 230 are exactly the record's §5 list (checked by name).

| Kind | `full/` | `hostile/` | `minimal/` | `nsc/` | All |
|---|---|---|---|---|---|
| Skeletons | 3 | 2 | 4 | 4 | 13 |
| Prompts and repair prompts | 11 | 3 | 14 | 4 | 32 |
| PromptSets | 1 | 0 | 1 | 0 | 2 |
| Pasted replies | 19 | 1 | 27 | 5 | 52 |
| CheckReports | 18 | 1 | 28 | 5 | 52 |
| SDDs | 16 | 1 | 38 | 5 | 60 |
| Rerun plans | 5 | 0 | 3 | 11 | 19 |
| **All** | 73 | 8 | 115 | 34 | **230** |

The 34 kept (every inventory, `minimal/keys-open.json`, `minimal/keys-rerun.json`) are byte-identical to v1.0. Of the
230, 222 had Ver `1.0` and 8 Ver `8`. No file outside `fixtures/witnesses/` changed bytes (the generator also writes
the source variants under `fixtures/jira-assets/` and `fixtures/nsc/`; each came out identical).

- **`superseded/v10/`**: 230 new files, each v1.0's bytes at the same relative path (sha256 checked against v1.0's
  registry row and against git).
- **The registry** (`spec/sdd-service.md` §11), as rule C states: the 230 rows take the new sha256 and Ver `1.1`
  ("Cited by" untouched: the paths do not change); *Superseded files* gains the 230 rows, `Current in` `v1.0` (as
  `superseded/v8/`'s read `v0.8.1`), the table kept in path order (445 rows).
- **Prose prefixes** (rule C: "every 8-hex prefix this document and SDD-operator cite in prose for a re-issued file is
  updated from the registry"): 63 in `spec/sdd-service.md`, all backticked; 49 in `spec/sdd-operator.md`, 14
  backticked and 35 in the page's section headings and their mentions, `Reply {h}` (`6060198e` → `e723099b`,
  `8d7ad880` → `c410cf81`, `6e0b7016` → `7e8515f5`), which are not
  backticked (§6, item 1). No v1.0 prefix of a re-issued file is left in either document. The mirrored seam rows
  (S-O1, S-O2, S-O4, S-O6) are updated alike in both.
- **Not touched:** `shapes/sdd-v4.shacl.ttl` (Q-CCO-6), the prompt test cases under `src/`, the specification's
  other text.

## 5. The checks, with results

| Check | Stated | Result |
|---|---|---|
| Baseline: prop-008's generator on the v1.0 term list reproduces every v1.0 witness | — | **pass** (no byte differs) |
| 230 re-issued, 34 kept, the 230 = record §5's list | 230 / 34 | **pass** |
| `superseded/v10/` = v1.0's bytes, same paths, 230 files | — | **pass** |
| Rule C (2): every paste is v1.0's bytes with `skeletonSha256`'s value replaced, nothing else (52) | — | **pass** |
| Rule C (3): the three restated pastes differ further only in the stated members | §2 | **pass** |
| No current witness names `a9e01756`, `7cfdfbfe` or the v1.0 digest of a re-issued file; every embedded file digest (4,074) names a current file | SDD-F50 | **pass** (7 rerun plans name an inventory no witness issues, as at v1.0, unchanged: §6, item 4) |
| Every prompt and repair prompt (32) is 1,839 bytes shorter, and equals v1.0's but the CATALOGUE and digests | Δ_C | **pass** |
| CATALOGUE: sha256 `af556dac…`, 58,667 bytes, 1,282 / 154 / 177 lines | record §2, R-S11 | **pass** |
| Δ_C, Δ_T | −1,839; 4,805 | **pass** |
| W-CS3-N; E-S3 / W-CS4-Δ15 | 66,537; 73,993 | **pass** |
| W-CS3-Δ2: budget; files; range; at 73,805 | 71,966; 71,941 and 68,117; 70,103 to 73,992; 49 lines + Scan Event | **pass** |
| W-CS3-Δ4: budget; 10 batches; warnings' bytes; at 68,505 | 66,666; 67,243, 67,095, 67,423, 67,000, 67,226; 4 batches, 0 warnings | **pass** |
| W-CS3-Δ5 empty-DATA prompt | 66,065 (> 50,000) | **pass** |
| W-CS3-Δ17 | 1,282 / 154 / 177 | **pass** |
| W-CS4-Δ15, Δ5, Δ26, Δ38: Δ15's three warnings with the two stated messages (Δ5 its E-CHK-RANGE, Δ26 its E-CHK-REFERENT) | record §4 | **pass** |
| W-CS4-Δ32: t9, Department (Organization only), Manager | record §4 | **pass** |
| W-CS4-Δ33 (*uses*): validated; t9, Department (*uses* message), Owner; on *receives*: rejected, E-CHK-RANGE Department | record §4, Q-CCO-1 | **pass** |
| W-CS4-Δ34: E-CHK-RANGE Department; t9, Owner | record §4 | **pass** |
| W-CS4-Δ30 and the two other reports on `cco:ont00000965`: *Prescriptive* (4 messages); no report quotes *Directive* | record §4 | **pass** |
| `full/check-report-batch1-process.jsonld`: `t6`, Department, Owner; W-CS6-Δ16 still names `ct:ot:Hard Drive` | record §4 | **pass** |
| `nsc/check-report-jira-users.jsonld`, `nsc/check-report-two-entities.jsonld`: the stated Agent warnings and messages | record §4 | **pass** |
| W-CS6-Δ69 (a): the report's three warnings (the *uses* message); the act names Department with the stated message; on *sends*: rejected, E-CHK-RANGE Manager | record §4, Q-CCO-2 | **pass** |
| W-CS6-Δ72 (Owner, same message); W-CS6-Δ74 (exit 0, Manager `cco:ont00001813`, all else as `full/sdd.jsonld`) | record §4 | **pass** |
| Replies a and b: validated, the two W-CHK-RANGE-UNRESOLVED only (no W-CHK-GENERIC) | record §4 | **pass** |
| W-CS6-Δ69 (b): Manager, domain, `… cco:ont00001180 (Organization) …`; its control: Organization, *has subsidiary*, reply b's rationales | record §4 | **pass** |
| W-CS6-Δ82, Δ101 (a) to (c), W-PRO1-Δ14, W-PRO1-Δ15: the three SDDs with Organization, *has subsidiary*, the new rationales, each its own name; W-PRO1-Δ14's first act alone refused on Manager only (Department and Owner fail by Agent cases) | record §4 | **pass** |
| W-CS6-Δ83 (f), W-CS6-Δ94: E-ACC-UNCOVERED as stated | unchanged | **pass** |
| W-CS7-Δ28: `changed` the three keys, FL-TERMS-CHANGED `a9e01756…` → `be994b77…` (no file) | record §4 | **pass** |
| W-PRO8-Δ4: group (a) 12; group (b) 4, `cco:ont00001813`, `…1925`, `…1939`, `…1977`; group (c) 5 | record §4 | **pass** |
| R-S42 group (c): `bfo:BFO_0000066`, `…0124`, `…0171`, `…0183`, `cco:ont00001857` | R-S42 v1.1 | **pass** |
| V-S10: the 18 properties naming Agent; 119,692 triples, gen.cjs's R-S8 agrees with the oracle; group (c) 5 for 500 drawn pairs | V-S10 v1.1 | **pass** |
| R-S8: no class under Agent | §11 item 3 | **pass** (0) |
| Term changes against `main`: 114 removed (24 / 90), 41 added (39 / 2), 7 newly deprecated, 35 labels, 26 superclasses, 52 domains, 51 ranges | §11 item 3 | **pass** |
| Only the stated outcomes change: the files that differ from v1.0 beyond digests, pins and the 965 label are the 10 reports of record §4, the 3 person SDDs and the 2 PromptSets (their `bytes`) | record §4 "checked and unchanged" | **pass** (no other SDD, plan or report changes) |
| Every other generator assertion of v1.0 (125 refusals, every SDD and plan, G4, V-S9) | unchanged | **pass** |
| The registry: 230 rows Ver 1.1 recompute; 230 `superseded/v10/` rows; every other row unchanged | rule C | **pass** |

## 6. Differences from the specification or the delegate's record

No computed figure differs from the specification or from the record. These points do not change bytes:

1. **Unbackticked prefixes in SDD-operator.** The page's section headings, `Reply {h}`, cite the 8-hex prefixes of
   three re-issued reports in 35 places (W-PRO1-Δ16, W-PRO1-Δ32 to Δ37 and W-PRJ-Δ17), without backticks. Rule C says
   every prefix cited in prose is updated, so I updated them with the backticked ones. The record's §5 names only
   "every 8-hex prefix in prose"; the delegate's tool may count only backticked ones.
2. **Reply K (`full/proposal-person-known.txt`, W-PRO8-Δ21).** The specification makes it from the bytes of
   `full/proposal-person-b.txt` by edits that name v1.0's values (`"referentClass": "bfo:BFO_0000015"`,
   `"relation": "bfo:BFO_0000063"`, and the two v1.0 rationales). Those values no longer occur in the re-issued reply
   b. Rule C (3) makes it again "by the same edits from the re-issued file". Each edit replaces the same member, so
   the result is v1.0's bytes with `skeletonSha256` translated, and there is no ambiguity. The record's §5a ("No other
   file embeds their digests") does not mention this byte dependence. The statement may be worth restating by member.
3. **The generator named.** The direction named prop-007's `gen.cjs`. prop-008's was used, because it issued v1.0
   (§3).
4. **Rerun plans that name an unissued inventory.** `full/rerun-plan-purchase-cost.jsonld` and six `nsc/` plans carry
   an `inventorySha256` of an inventory that C-S7 reads but no witness issues. This was so at v1.0 too. Those values do
   not depend on the term list and are unchanged.
5. **Status wording.** §11's block is still headed *specified, pending issue*, and OS-15 is open. I did not change
   the specification's status text.

## 7. What I could not do

- **`tools/witness-check.mjs`, `tools/registry-check.mjs`, `tools/citations.mjs`** import `tools/lib/`, which my
  independence limits forbid, so I did not run them. The record (§5) requires `witness-check` to pass (SDD-F50).
  `verify.cjs` covers the registry hashes, the embedded digests and the prose prefixes, but not their full rules or
  the "Cited by" cells. These tools should be run by a role allowed to before review.
- **`shapes/sdd-v4.shacl.ttl`** is not touched (Q-CCO-6).

## 8. Digests

The 230 re-issued files: their v1.0 sha256 (the bytes now under `superseded/v10/`, the same relative path) and
their v1.1 sha256 (the registry's new rows).

| File (under `fixtures/witnesses/`) | Ver at v1.0 | v1.0 sha256 (now under `superseded/v10/`) | v1.1 sha256 |
|---|---|---|---|
| `full/check-report-agent.jsonld` | 1.0 | `0085ec77f2c1d0d88924a66997ea143620a265b3c8096ce8949b8b4275c07af1` | `f784013ec2d9a78a8e1a6a3864bc467a0911b2a47891526d79e8679bc446b5d8` |
| `full/check-report-batch1-process.jsonld` | 1.0 | `7002e150096e834029824f39fe4247ca0b15632800c2c5e0b18eb6bb8086b743` | `ec40f19e292fe711b81377f06d8147bf448dc4348b40ac760f882e96fe5ec3cb` |
| `full/check-report-batch2.jsonld` | 1.0 | `f24297fbef4d1efdd1454f958e69adffcf21ee216be9a7dce388ae68585fb11a` | `0e207f28a512444ecac9966a202c8a230992170a568e17ecfebc710edb675005` |
| `full/check-report-person-a.jsonld` | 1.0 | `6e0b701610ff8cda4bed8b46be8f924ccaabb7c59dfc2784d5afb7658cf99f4f` | `7e8515f5cf9653f4d73cabf004f231f64b1d14baf73535a81b653f8b70499391` |
| `full/check-report-person-b.jsonld` | 1.0 | `12a7cd94fddfc86c74233bc892bb555348a333af7f5f03720ed074d603189e90` | `fd8929aedca5cb724e95aa3174ec1d91c75359b332dea551df3bc88959ed6a31` |
| `full/check-report-person-known.jsonld` | 1.0 | `6013b7d143a8a012c86ec24af56342ff019a39e5f35c129bc16786b67d7613bf` | `2e80e20b9560204e4f2e0e72c4675bdaafd6d96d574ea3fe38b15ca485ca4362` |
| `full/check-report-person-sides.jsonld` | 1.0 | `4c18b4f70cc2264ff26835eea351f1f32cd7f73c83261900827726b06b38dc33` | `8e236f918491ca05693056cc789f3abdf80675b0cff56ad7d5693825c942b634` |
| `full/check-report-range.jsonld` | 1.0 | `56a40306768a96edd7a6b5cb3dfb4574ef3103da296f4fcd7ba46e7252d5eefa` | `aa307b44bcac8e1215ebe18d8a64adea0016bcec595a286d533144793b26be85` |
| `full/check-report-referent-claimed-after.jsonld` | 1.0 | `e3001b8ae6501411b3f5fdeb2e63171487f8cf044f9c92ec0204742eff2b367d` | `fe72d1646bd88137a52aa595a0d3fc33f6fd39a4bb7d029e63da90ca5a002572` |
| `full/check-report-referent-claimed.jsonld` | 1.0 | `c2fb18696679fa15418ad5c07b8282a2bb5531b1ac59a0189d65dc23968f50ed` | `b579301bd14926afd0c906b244c58d4cf58eb1a4bc37893da816b7f82d63bcd8` |
| `full/check-report-server-ct.jsonld` | 1.0 | `8d7ad88049b943b8bbc6eb30d655975379e0c772e4f681e5fb2306692e2d6db8` | `c410cf81216ea3e6590fbb5db524564db8e4a162da9c15eb7aa95839cc718dee` |
| `full/check-report-server-known.jsonld` | 1.0 | `518ee065632868eb66aad926e536966133290f760f997950607a6da9a5916927` | `76548ce574f2a8f91bb1a8a6d3b253f86e27c2dc22d3413b01165ac008e1fce7` |
| `full/check-report-server-process.jsonld` | 1.0 | `b63f4b2804a75842f91e03ee7ad7ef7c6916e57466efc2a51b0101e1cf6d88b8` | `8adb05ccad52de03beda075862d3c056a714f6f7d623a69ceb39b63aa4a3f929` |
| `full/check-report-server-sides.jsonld` | 1.0 | `557b412f9f7f51d5f504f7c9a4b839eec7e317787a4069a4f5b476924c9c20f1` | `5cba1bbd596e3d0b2e7891b51520c18b5f23608f52bbeb6aea0c1837e81005f0` |
| `full/check-report-status-v5.jsonld` | 1.0 | `4f34f75890c56041300306edacb691cd7d0fd0533aab2538d81fed297abd4e8c` | `a9574d75a233e23e495f8db29443169455bcc95ad7b568dbd41f633e7e0bd11e` |
| `full/check-report-status.jsonld` | 1.0 | `b58b55b40435cc02646d4870fe5d90f58dcd4aa6f80ebf11529d12449dee6796` | `bc17ad791f40e0ca686a71272ee4bb3112f9c9331ffa109cf6402494dc5c2291` |
| `full/check-report-things.jsonld` | 1.0 | `1328d80e84dfe35304d526fcd5d0e03e827995cdfb057bead0d7c41675e6eb74` | `1e18931e4652f342f8fd37b2380de7dd78ee1a94150b664ecca491635256a905` |
| `full/check-report-valid.jsonld` | 1.0 | `6060198ef39471e3fb62f5796d70cbec1c1beabb8ed7aa620c27081da01f12fc` | `e723099bf7de7eb14ec6f30bef89ef4a1c886913a31122fd9aa3fbe501139bb6` |
| `full/prompt-1-of-2.txt` | 1.0 | `30dbe5ab47c78ef899d8eff6e9363758a68c77c96498d82809e06e4c9f775b18` | `72eeba2f3a2052ddf73676cb53ab809afb9b8dc654c54f39c45c2c0b82a37a2f` |
| `full/prompt-2-of-2.txt` | 1.0 | `2eaf2fb0ac4b8e1653dbbaaa43a28ab9d8af07d2d68bcf20a04be63c186a3959` | `06a219395ca79ddfd1d43b2114a4c65b39e368e616910ed784813e3e2c87a651` |
| `full/prompt-lines-1-of-2.txt` | 1.0 | `30dbe5ab47c78ef899d8eff6e9363758a68c77c96498d82809e06e4c9f775b18` | `72eeba2f3a2052ddf73676cb53ab809afb9b8dc654c54f39c45c2c0b82a37a2f` |
| `full/prompt-lines-2-of-2.txt` | 1.0 | `2eaf2fb0ac4b8e1653dbbaaa43a28ab9d8af07d2d68bcf20a04be63c186a3959` | `06a219395ca79ddfd1d43b2114a4c65b39e368e616910ed784813e3e2c87a651` |
| `full/prompt-org-person.txt` | 1.0 | `9cb032490d4259340ed5bf5654854acd50b3f32f8ce1e15b750b9ca17165b26d` | `90d94e15fea5fa50a2161137e8c465105847e05f29803f8632c2ed85e1f2694e` |
| `full/prompt-person.txt` | 1.0 | `d70a082711375c28ae2c18e1227946fead60b136868d0afc11298f0431ee1e44` | `5dbfd907b70132f4c07a1ad998db33c27a58d050e952598f282215ea647a2c3e` |
| `full/prompt-server-ct.txt` | 1.0 | `4f2d89e9ce0ed5607e9810f0c59187410be00eebf746d9aeda9269085abfd3b7` | `b62a941c466906d6eff2f972cac5c628ecac4500b9319c731c8cc3e8273550e3` |
| `full/prompt-server.txt` | 1.0 | `7427341f82c0abf92018ecccc6023f72d15e8f13bf98c25ec3b85b501ec0bafb` | `5b16f66a2724e02cba6827cd5dbe96485431a89cdcf86f0769cdb10bac0c0c64` |
| `full/prompt-set-lines.jsonld` | 1.0 | `665ebe2f5e0c394aab083bba07ab2c1d7327d5c668a632ab5d733d29e79700cf` | `0b2f388e47ed3ed949d79da8a82aa4bcaf99f8b86e12c32393a5aa6bc87d4c8b` |
| `full/prompt-status-v5.txt` | 1.0 | `e6935558f5aaec99dfdf10949f61dea913de64dca670f0dcd54bc3f4a040c941` | `ca5d44ec8c517799565d1c05258886b5c785aeb3167432baae5c3ca8bd57ae0b` |
| `full/prompt-status.txt` | 1.0 | `7b1b6ca9abe17c5ddfb82d5aa5851b9d01515aada93a6585f5245eb588b9e417` | `fd57d822864975780adf7cd71e22138278c255ec7c9a3b8c9b66c7c22a058b21` |
| `full/prompt.txt` | 1.0 | `763cad07974401b52fe9a4982bf35707e6adf6caf4eb043cb081e88f1dd0fb30` | `33191cb22bfe5745116f4335a1678e33831120fd6e54058f96aae8db8215e914` |
| `full/proposal-agent.txt` | 1.0 | `8730778e1ea483f9ca7eed62e099dcce5e1a903bdf88643badf3f682b8a3dc4a` | `e6e14a60db1296be60a58f8146875b48b7164efef28dd55c35357a674d678fce` |
| `full/proposal-batch1-process.txt` | 1.0 | `418f4363ad9032f762cbff6545c5098511029b4cd261dd733e423af2a2ad5968` | `ac8a5992b4d09fb8701acab932ba86dc32a6846adbb56a273de4f540c7be53ee` |
| `full/proposal-batch2.txt` | 1.0 | `ab00b2b6907510829d49b8253e5f5291c83ed56dcb20203309413f904f23f62e` | `b71bba57dd85a37c645f9dde22a2cda49163cb799f4df1cb3bcfec850505a7af` |
| `full/proposal-person-a.txt` | 1.0 | `607eacddc748e7a3f81bb3ae4e383ec3a95ad0f4dff406b681bf427445350cff` | `a5f0fbe60c76c7ee60185431d00a4b5717ca9b2a2cba7573a5934d70a70d6627` |
| `full/proposal-person-b.txt` | 1.0 | `39a4222312779c38f95f3368f0c194f3c92b1b45d51651898f824a9d6b8b93b6` | `8ef30481cd399391b935138c4ca1c45e13d36d7da7387a114cb2f460132b0a31` |
| `full/proposal-person-known.txt` | 1.0 | `44eee59590a09e139263aa371f25b47acb2d4482b3f33b3433648eeac390d622` | `eb2908f87a35c224ff0f39271c6ceac7db30808469e64a6e4fc4edf26beeb592` |
| `full/proposal-person-sides.txt` | 1.0 | `5ecd16635cffe5bccb6de3ff5be19698a4f8adbe7153004226cca477c1fb9e6b` | `fdaa641b8d7878143cc07aa80c44c159d0a78b640e34f90a89c808fdcd839883` |
| `full/proposal-range.txt` | 1.0 | `7eca33ea1f6a41c9306568d72b7d2cfe9c3b8851ef45d5638a36d93e34fb2e56` | `3ca72b7a93b7b8f48183e48f4f9dc66cebcd78f48480751c28e4e01e2cda1e4c` |
| `full/proposal-referent-claimed-after.txt` | 1.0 | `29554c3ab1be2c28f0fddbba4671b1456e1ae6c4573dd62fe178a23413103e49` | `74523ee4d80e3b0e9acbf3c207c965c3aeacf48032bc62b0d37c30b0d920f9fc` |
| `full/proposal-referent-claimed.txt` | 1.0 | `a1be5e6c0cb807de8ccae4d2128477b9b8c9609e336a8fc943d7a7ab3bcacdc4` | `7e05b0a808494451f4c8059975100a591fb786196095b99cb75781be80043fbc` |
| `full/proposal-server-ct.txt` | 1.0 | `8d92fccccffac50a3f9cd010d7be4dd191cdd83274e28742912e94b69fd90326` | `376667dc2f4b5c1a98357513aba94f9fcfe9cdc95eabc8888cfa7ae443973930` |
| `full/proposal-server-known.txt` | 1.0 | `cfc50b608483d51ee5df8b9e93de9d20bc1c3118eca2e87b20bead038d34cdc6` | `a0b1b2de51800422ef743ef9e92c2f269eb81045f9298ea081ff430b08b47c06` |
| `full/proposal-server-process.txt` | 1.0 | `843c5a5136a41a6aed5aafa57ccbe8d8ac23f4cd6b43ca66c088a1d6d8345514` | `5dc72bcee32aa3a3a467358d3124ccec3c279cc0b28e72fabe0ce32ee6be3d89` |
| `full/proposal-server-sides.txt` | 1.0 | `c7e919bdc2a7379c13ded590a005f7fc9928a2168bc9063fc3a51b84c1ff3af9` | `e9b5ea8b4c1548a5321ff1f2770f1402d2b17cedc371d984fc1e1700fb85b55e` |
| `full/proposal-shared-referent.txt` | 1.0 | `276bd6f9585e5d6f854a1537831af4817f3c73c5164bbe54a916fc713d1d9270` | `0480da679098505f23e6bda750dfeeb1db691bd75f711ce176f0a735150d2686` |
| `full/proposal-status-v5.txt` | 1.0 | `df2c3a2ae8a153320710127dc61f858a76bd397258e673edb9e37c5b04e7ae83` | `862e7040267c6f812845952a59a2e03bad81c870010d428ed477fa161bb86ebb` |
| `full/proposal-status.txt` | 1.0 | `55629e4ec1feab2cf74cf031eaaf28b10f26a2250f8bad7993283a11d2125b95` | `a9cb59c21a68dcec3e7113edd3c4a59e2a0eab4000b180383f681180f8a22266` |
| `full/proposal-things.txt` | 1.0 | `c76301c8dd9dff4ee16c15388c86f8814bc477d9d32ffa6eaf0c8d01e57b826c` | `09397865c648e531b208011089a5ce41428e1b9d8b616042c77cc4d585c57a6b` |
| `full/proposal-valid.txt` | 1.0 | `faae1fb5fe14de0dd18f7add6636f035e4ce4d808bac4d5a19a0e5c8967dc58b` | `1808e10266bdb5c0a60053f292f542e4b30f0cfb2827ee24eba04e6d276de3a6` |
| `full/rerun-plan-cost-removed.jsonld` | 1.0 | `d68fcab07f27f84149ed41632e57f0bb696cb2bf8b9ca1c39c4cc36e29bb5630` | `6aa6a05a1f53fc15b9e327d345a49230e64dcd810d478c5ba97cde90e2a35f94` |
| `full/rerun-plan-purchase-cost.jsonld` | 1.0 | `9880b46eec44b12163eb0cbcae8eaf3c6a801bb4d94fabeaad1421d8abe96992` | `c9eb675066a9b4ce3410c1d6383288ca97a70a9cc6adabcb57ac70c31e70d5f7` |
| `full/rerun-plan-purchase-removed.jsonld` | 1.0 | `56044037d3e190e5959ee260b33532fefc1b8a3732d5cc47da55984fd404c572` | `372711037ecce41991e8f6e9f38d9d77e8e5396f0fdd69951063553874df1774` |
| `full/rerun-plan-switch.jsonld` | 1.0 | `db540a04e3a81404f79acf3a60b814b5e2c52bcfbebf1636a62157f98d249c43` | `06911b10703af326ae1993863656f2b760c46699fbad2e44b40538df41d7efec` |
| `full/rerun-plan-type-changed.jsonld` | 1.0 | `c8fc021ec610b1c1404b2e5868a5d40f18d406efeb1d79068d7e6e1c3af6de92` | `6de43e5322086ba9594f1d3d9958d8d388777f59f08f1cc7d6c00013fd5ae442` |
| `full/sdd-agent.jsonld` | 1.0 | `54092036b3ab4c47ec561f6099fca689c41ecbe9bf5694a430a15ca2f8284b18` | `468b24dae55f33c87045a7f97f6404bb293de91bcd20b1cc398028b2303ea78e` |
| `full/sdd-merged-tie.jsonld` | 1.0 | `f03988a2ece475f5ea6234bb2f0f710ae83dbdeb6081e48f1d0cd27fcaac1f29` | `c5be69edd4358b79d02ae2a84b7cb28470722259b4db682bc75deb69d0fee284` |
| `full/sdd-person-tie-a.jsonld` | 1.0 | `a21583d8d8ef63b762b1fabff42560535de3397b69c9765311ca420ce7ba2d54` | `8dc5060b22d6c982b22231db939ce71bad1a23aaabe590dced9e188a2f59ce7a` |
| `full/sdd-person-tie-b.jsonld` | 1.0 | `a312b6b4befe35fc12b80223da363139c1572c0c663fa16789259e2775d5457a` | `53108825ecbf7f45041ecfed619d1defe81b340dd4d212445cc048ba532f6728` |
| `full/sdd-person-two-replies.jsonld` | 1.0 | `434bcdce3a6685153f5649b18eac7e3c7e8e62057bd4457925c4ece62ef4980c` | `4ea79104c3223b723e6aa6e463aca50cbfce501e2ed4f62c15e2f36d1a3307cf` |
| `full/sdd-purchase-kept.jsonld` | 1.0 | `99886a98d8a20208832a628dd168196d99c1a11527bdd2da50d69b83dc4264ec` | `90fc546d4d15397dfa8def196f87d4d78074f4eb1806ed89c621f85c4ac28387` |
| `full/sdd-purchase-restored.jsonld` | 1.0 | `cca28d4f3802943c7d4db0029a1c17ea564eb33c408b77b47d2b629c2f1389b9` | `111c29f98f2ef4239bf3578e56b70c18dffaf3b87594b176ee28fd5d9757280f` |
| `full/sdd-purchase-retired.jsonld` | 1.0 | `958d6bc6707ca743e51848dac96b4705aba63c01cf9179a8f45e99a017db8415` | `248662ff485a10c5bae7c1338987789ad9acaa2f1289b3f359212b44c60cae47` |
| `full/sdd-retired-kept.jsonld` | 1.0 | `c78f659daff4e79253209fb3d66c759f6de2bb091b4d235fb85c79a42e4e4e7a` | `26f64ffad23c5d5c0b025b7a0b9dd0960b41c65874b97e53f02e4162b9eb38b7` |
| `full/sdd-server-reconsidered.jsonld` | 1.0 | `5b32872f284f75fa5b0d4749f064127ac70ced9ee9f53cfcb84b6d56993e347b` | `108ba8ca8f611fa72d6db5616988e251f26752feb9c92599e81e18b0ead8fa47` |
| `full/sdd-split-carried.jsonld` | 1.0 | `d5330bae94976da0d03988398bd0b2a5ddd8ed48d632d6f525176cfdcb4c409d` | `6890949875d2ba336b57938d25cbc48f615c4e93399f1809cf08c6d099c05846` |
| `full/sdd-split-ice.jsonld` | 1.0 | `83d277bfaf94a310215aadd814b7cfdd9aee42e3488da46a4b670e070fb7d515` | `3c7b5a615fb27d43f03ad9c42e7c8b0c35b4c56be2fc4b13035a3513ff7a71fd` |
| `full/sdd-split-suffix.jsonld` | 1.0 | `399838ec7f14ff5fd59d83e4c7fb36497565bf2334b4182cf3a9d0db9922381e` | `ea76f5477d1002b1db9f665e7a6e2f6cd7f603986426f9c3a57ccfbddab0c8f7` |
| `full/sdd-split.jsonld` | 1.0 | `27103ec7c33c4f51c6447f83fa687c9a97b1b45f39d96a156237a624eb7b59ce` | `927923c27848f65f463478c2596fb2933a94fb1ec3dbd77cba0636ae324029fb` |
| `full/sdd-things.jsonld` | 1.0 | `3535e2fe9437b6382cdbd0b5d13e86c848d9a08725191b8832c395884c8dd931` | `c981d57d2e0533a247145cdbad091712b8d56b5abb499431da16e2364b6657c8` |
| `full/sdd.jsonld` | 1.0 | `0e81e7a6d839cd2d0f043277a8b78ab197f18edac7feede62f70a07451ac1147` | `69323e87c2876af0b29b025b38d4e8d0bc992d0038e2f0f710a3ecb0a3fdead2` |
| `full/skeleton-v4.jsonld` | 1.0 | `b68a031e9c521cc717df9fea2601460ccb7543accf74051c716e23598c2bc58c` | `9936ad51d9b39e845d9f94a840025bb2ef5df4798d3ffb806cd2fae623279f91` |
| `full/skeleton-v5.jsonld` | 1.0 | `9c9a1739aadffc0531b2e33760577585672ca2138b129924b780c06b73fc61e6` | `f2905c3f9a01642dd6dfbbfd362283daf4e0d6134c0e6dd381db364654fe6103` |
| `full/skeleton.jsonld` | 8 | `29f075aca7505f2e5fc35cde2e515761deed95eb3541ec410cc126bf2bed90c1` | `3fe844303f3ebb26900778eb8502cf294d4a4e9d31e87e82d48e34166cfbf865` |
| `hostile/check-report-things.jsonld` | 1.0 | `d20d17178e20560cb0b9bcb0504e9dc857b1ba4681621f4fe26d1598758ab0eb` | `e0240f235aaf5b996cf02c878c1c217b52bf494ef55c2b55b9e89e69c3f6f1df` |
| `hostile/placeholders-prompt.txt` | 1.0 | `d3b983f9d2d248b1576a432be2277126ecc048b09688b36a621be9a2fb8bd3bb` | `d0cce1f5508050dda94b79cfec366696a481e4a9b964e37a16cac05bff303314` |
| `hostile/placeholders-skeleton.jsonld` | 8 | `b6eef27e92072c56b653d93bbd2d9d9fdf5a6112b5a99d5c80bc4fc66a4f6149` | `25c956253616e332f81a5836019a39daed498ea5dc83de6850a33ef428758765` |
| `hostile/prompt-known.txt` | 1.0 | `a7b6822340faa257482df92ff09225a57b04778caed6479503ed506c6d8f8574` | `4068f7df599ef76c6408ec4ca4a958c01d1b7b07ea8f6dba9b8d526a7f5321a7` |
| `hostile/prompt.txt` | 1.0 | `d8b1ee3b0dfc4146c7a0830e01dabe431c21f98ca8d01551f277ea3128d3a560` | `f2d9445439099b3fbc28856e503d30b1fa3cdf82e76c0ec84f16860c6ed69285` |
| `hostile/proposal-things.txt` | 1.0 | `a228e8ba7d3270b58032d930d50dab254c6a6550f163752a5237fdb1b49a62a6` | `d1989d498cf0b2d568dd6d690b14910852d8ee9f542ba0919e2652bf06d470ab` |
| `hostile/sdd-things.jsonld` | 1.0 | `df9fef814c05f1b657580fbd5d7f9879dbdb634d91fa09ba6411f7b7953ad07f` | `75a0b6fc050ba8266f0d492a6c3884dbb6c79f1400db7941e3ef3c4fe13611ae` |
| `hostile/skeleton.jsonld` | 8 | `4a99f26f3980d4e89091f48e357c2fa9ef2626457e77ff2644ea3cc9766d664d` | `2cb910d14ee949832a5dce1db385d04ef1c00e2b6ee80b6a363dfc1984b59030` |
| `minimal/bad-check-report-rerun.jsonld` | 1.0 | `65b030909f78a8842c5d60d278a87497863e02bb33378e95c52d179b979e14ce` | `dd03ca7e46c6a41f95e87082fbfe21b84753c72be8b3588fd1fc807df88eec5b` |
| `minimal/bad-check-report.jsonld` | 1.0 | `3f5b96a2e475037eaf22a3af950935cf7c32a200eebec0059b31ad246e7c10f1` | `9b70753c039c9fca8d9c80c3a3f8cd340d31703616502fa9e3f4eb7fcdcca778` |
| `minimal/bad-proposal-rerun.txt` | 1.0 | `d40674138ab75186e434659872cd56fcf17bcdba08390aed52b7dc9b8c97ac91` | `0f0d756001f594753a0dc5cf2db5dd37fdac897e62eb6f180fc91c31a87bdf6c` |
| `minimal/bad-proposal.txt` | 1.0 | `dce55e393742295b4adbad39cc57f0243242f96c2449749dec4359b3d2fdebb2` | `6e35518d3767cf3bfafb89db7bb23295ec1b2ab0d6380ff79b3d2bd4a1a0c7f8` |
| `minimal/check-report-chain.jsonld` | 1.0 | `a919a5e8dc5dd4bf740dcfb78766345b706752a4c8a4f744b59617a3dd8fce01` | `ccf02b03bf866e532dfdf46666318f776cf1eaea7b265e6a58d78345a283ddc6` |
| `minimal/check-report-cost-center-ice.jsonld` | 1.0 | `aa56bae7661bc10b4f4dc65f2388e205dab6a3043b57b6e2c5db7f1c98b934cc` | `de829f9af7b378ab65ca7d41cc271320c1baec60b13c5fc7d7459733e2d78391` |
| `minimal/check-report-cost-center-new.jsonld` | 1.0 | `fbfab06990aa43ec2e1ebedff0edb92703aefb745251cc20ca21826aec3c11a3` | `b4e69490bc23b7a3aa3c77f73701dbb1acd81e93c55a9b21999d2d4ab1433918` |
| `minimal/check-report-cost-center.jsonld` | 1.0 | `762dbef6746b10ad26b876a8695756b3d52137f2589069dbc1111f16f582703e` | `4b198830294089ce6f57b896b05db5f6b63def7dbdaeb0ac2a151405c2f076bc` |
| `minimal/check-report-name.jsonld` | 1.0 | `d97a7f469541c2a3310aa32bea19e933e274436d26a49dfae8a288fea417a7c1` | `03912f85cfb240e6aab13fa8c7154ef991e3070acec1b2ffc9776710f6995295` |
| `minimal/check-report-null.jsonld` | 1.0 | `b4503ff92f11ade16954ba0caee8706501d72f47189c5f780e5b95bac0f38826` | `ee396377ea08ed011caacf448eead8e5fd04c0e57aa033a793acf7ecda03ee5c` |
| `minimal/check-report-open.jsonld` | 1.0 | `1fa9df45979c1dd92669ed7ac1114b9ab14871464323cfb0a5189e89e4f415da` | `3c762d0c7dd0c508745d5be6a762cc67a49a224e4679b4090ea05041d2a0fcca` |
| `minimal/check-report-org-cc-known-c.jsonld` | 1.0 | `bfc8123710442a0bcb7d661b4402a7e17cb09a936e66c7eae4b6c10d725f5816` | `716c7684f72f915e3a90c1549f6e70c3b89d00e972399da994215fec2713109c` |
| `minimal/check-report-org-cc-known.jsonld` | 1.0 | `94098c6291c8757d97ce3814e5eb0c7eb71f52cd444be7548a37aa38dd97abd5` | `ec4d63b0fbe0e1b1e1bf766551e4488ffff3dcd1933d9f45c25b9adeaf1d423b` |
| `minimal/check-report-org-cc-new.jsonld` | 1.0 | `c08d962c26b29ec46c278743f9cbc2b9b5bb1a99fd299e478fb2d54294d0d94a` | `5c47d16d095c77eb7d326325806e3cb8725f56247ccbbdf62596e871e6bb8327` |
| `minimal/check-report-org-name-cc-known-a.jsonld` | 1.0 | `c4f37d22257cb4d4f4290e863834d844a802c0fe15dcea1e4255592b1a4519fd` | `c2a3d14baf982b37fe7c584151e60206717778d8649c8c0b3e96cf94c3dc8b77` |
| `minimal/check-report-org-name-cc-known-b.jsonld` | 1.0 | `578b17e5dcdccdf9c1e407ed8db0549284cf199ffb0aa504329dae0c8cef16c0` | `162f77fc36ae7f5a46a14d48013764ac0a7436568e6ce3e12ff200fe5d3aaf0e` |
| `minimal/check-report-org-new-cc-ice-a.jsonld` | 1.0 | `4deea2dcdd0dc495e05539a49f7da69a60615f36885062b2c4c55dc0cba3397d` | `63e3b078aaf1b70a1f6484bacf45ac5aa951b3435dd9d4a408fab16bb6174fff` |
| `minimal/check-report-org-new-cc-ice-b.jsonld` | 1.0 | `3cc841b53d4688f469206b0cc1e766975b7996f1f2b7b4da6419988e86a57a29` | `158be4c9b97f75f3cfe87d13bc4568fb5a29712edec75a45052e2f88c8c91b55` |
| `minimal/check-report-org-process.jsonld` | 1.0 | `a8b7f47a5719401a7c54e4b89fcf812cf3b8aaf47decb370d273ec7126c7e264` | `c9097f9c31b504c89e0182bb3093608d800bbb5402ce705e4588e5a992c43de3` |
| `minimal/check-report-rerun.jsonld` | 1.0 | `72cdcbc3b24f38623cefd735070b9ca0d3e2338a62cb3fb481ff628060ed31bf` | `6f967cbc34e7e374b7561ddb8f1a3b09698485362afc67e29c407ffd49ec60ae` |
| `minimal/check-report-round2.jsonld` | 1.0 | `54b8bfcfb2164588eca2c2a79c9c126e1696ea1335710c2436382be63ce83381` | `cf54f6c098f4d943b531dd5239ba18bd31e06b8a1e74252d002116f3f68128d6` |
| `minimal/check-report-thing-ice.jsonld` | 1.0 | `a938f3bd783f048d51686fb60272accaad517e0ead6160ad90da3d1bc67536a5` | `d00f851da8445cde8d4862e0ac94cfa911081f14c0d990ed2ce2f1f51d19b2fc` |
| `minimal/check-report-things.jsonld` | 1.0 | `8b2e8bcbba580ef06baef310f1522c7f058d43f18a32f0db1f18cfb02d60b25e` | `4ebf941eb91ea2105cbfb840ebbaf9b8609a93e501c4735e3c6f91a5babaddaf` |
| `minimal/check-report-two-known.jsonld` | 1.0 | `966175c2a774fb42e6609300485f2f5947cdee23eaa9f68577d6fee8ad1be9c9` | `5f1bd58ba7d6a99f521a4c5a0b5ef020b0729b50283e451fc90220e61d1656ae` |
| `minimal/check-report-two-things-ice.jsonld` | 1.0 | `10d99cd75298e8170f68d4e9c61dbc1574bf14a29565e543befade14468ad71e` | `5ca1d45e5be4267c9a4a0fe1617f33813c42e324c14e8fb0778be1244e5c39c3` |
| `minimal/check-report-two-things-tie.jsonld` | 1.0 | `5bcca07f4a50419a2ebba39f3547d24cb2a808054bddae2a6246cebe42f2f070` | `29aeff6c3745600f5dff3d2964339abc59efc89a21bd94cb3c7b6e2fbe3c0eea` |
| `minimal/check-report-two-things.jsonld` | 1.0 | `c87c09ed01fe9fe83885269cd1ce237b6abc40e184ca1b2099889bcc5096e636` | `d424452dcb7d8d3b518bad6835b18c8c340411d262c5a809b1f06871505c79ef` |
| `minimal/check-report-unreferenced.jsonld` | 1.0 | `4203a00b2dcc4b2e48d507ec79eab75e93cf82a116a7711c73e4529cac64c982` | `5c8c892159656b7d8107ebb404a096a512b49d4ff28a62cfc64ef642ba2749a8` |
| `minimal/check-report-v3-known.jsonld` | 1.0 | `d570a43db66c55501692aed3abc41db7838a7f7a4e2480fa09ba05d5b3f40b4b` | `d5d6f8281a32b58d3502dbac8eb986723612c870fe19b7d2506c23e3cc55e7df` |
| `minimal/check-report.jsonld` | 1.0 | `627d6bac3ac4238d791f33083936a57c7d31d1fd648b9d814e3b316545ca0407` | `1ce39dd71ddf9f30957c1c8d74d719aebaca000cdb5c98c0a5d891dee7d50d4d` |
| `minimal/prompt-chain.txt` | 1.0 | `be67bc33e3d3e00caac2909f121c8b6e65d35d18ec115d0a3920fc241b15a764` | `e7d4ddbb37de340918312f95e2096fed5ae34bd8c3e4c4fc65487c05db488bd8` |
| `minimal/prompt-cost-center-ice.txt` | 1.0 | `c85b025b18ca98cd2475ceab2997b061c2ae50a1131ad9a1c186453fc4e45b0c` | `7c4aff43d2ee991912f01e551ede2e26f6836e233acbcfc4ec4b27faf6abb8ab` |
| `minimal/prompt-cost-center.txt` | 1.0 | `dc7f99d1eaf973c1f52460a172425976b6c93e105fdbc55e0d413ba3a003f09c` | `db4c75eb35175e75354be904e1322c0f0f7e8152531843697d3000f8d02753c9` |
| `minimal/prompt-name.txt` | 1.0 | `afd982eacaa27b4c70e0a7b4ce6435e745061382e89f51e81b5c9bdb9d5d6859` | `2953e71e90b8190c9fd1bebe8c7736de89ea91e75615847331860f049d0b7ef8` |
| `minimal/prompt-open.txt` | 1.0 | `532af3552ccc126d733cec1bc39d289c51d10e4e89e92a6926aa098783350933` | `302482c99628c886adaa18d7ddb08d6c53fc52150c11b717fc7e5f79e5739832` |
| `minimal/prompt-org-cc-ice.txt` | 1.0 | `d806571b07d905f833cdfad283f9cea6657138c179497a42fe3495a1d0eebd8c` | `6a622e76cf107c519f3e5709bd4479401c37b34f095dfd2e7a5e0a3939a091ba` |
| `minimal/prompt-org-cc-known.txt` | 1.0 | `4047eb3d2089e553433194b0f9c2ae72958d6ac5e3f20b2ecebfbffdb207600a` | `0dde77eabff616186d9b1ab4a27f801243669fa84aef7f4c30a5cfdb9ac74ebc` |
| `minimal/prompt-org-name-cc-known.txt` | 1.0 | `94fb1a4ad2e93a9e389220aa3510e1d1a266fbec2d24d15fe44d5cad8cc64270` | `1187fed4eb14fb3b9f9f71263d12a3a76eac8aed95fc941442ba10ca0ae371ef` |
| `minimal/prompt-rerun.txt` | 1.0 | `6f923e888f37ffde39eb285ff026948e0da5214b2b63f8c156a5b925f668e0a1` | `9fa9c1f3aa068cff731431d91c97555fe9f83cc3fac207746a7730830e15229c` |
| `minimal/prompt-set.jsonld` | 1.0 | `d1157c64bb80d32fe8dba180b965da7cce11889a3df74e40f4945247c2108085` | `620d6d49a1b506f09ee6593d63ff5792375b58ffad3c541a26dcf778d0d2c261` |
| `minimal/prompt-two-known.txt` | 1.0 | `c99965471a7b947beb58ac31ddebf90857f1ebc4f9dffccf56528dec7a8c13ea` | `a08d8820cbefcdfa671cbebe2dc61b28cbca4311b76395145a99b940254aedca` |
| `minimal/prompt-v3-known.txt` | 1.0 | `20a89acc45f635c3a32b2c8305cb9fea6d25029f708a4c08bfe5ace825d0864f` | `f89f6a90147a5d5219f99430df154f70b5714480e7b9f87e2062f0944f228f9a` |
| `minimal/prompt.txt` | 1.0 | `e6a50e31df7d588e003f3b89c37dbb5c665497d28b564b01c954a9d80b97fcd6` | `5eff7de2ce8f4c2438edd2eb50069500cb72acdd6dc850b66dec0b49ee0d0400` |
| `minimal/proposal-chain.txt` | 1.0 | `3c4d586783c1b7f9480a6def21de3a9517ca615b6858c8f2daf4f3cf753878cf` | `0f165780c009fb5e5099a7116dcf4c7c793b7ce66143703899656466ad22471e` |
| `minimal/proposal-cost-center-new.txt` | 1.0 | `dd75c30cc134226be2af97ea6891a7b1a30de5f243d94d677e92b74d7d4f2e4b` | `8d4278705c449164a280a6f0e0659c0644e7270c00b3d81c704fa62a18b61594` |
| `minimal/proposal-cost-center.txt` | 1.0 | `f2a30890eb6d74edd03b77bd1e11d8bd65a20bc0da50acd78212a7ddae91bbbc` | `b17f5f298dfbee789346bb49c34dcae27d44f49ed68cc68e86af28d3e952b941` |
| `minimal/proposal-name.txt` | 1.0 | `6b5ebbe44147944a1918e8664a32c8832debdba1cd9fb0c6f4e5dcf8320bc2e1` | `e4c5c1d858bf9fc99589d144e2bbcf3138ed3cd19ae503bdee861109bafc3c8f` |
| `minimal/proposal-null.txt` | 1.0 | `790edcba18e1802c46f763ed1fe7f56738757f2eb1e0355218334915f98fd81b` | `ed2fdb8aa5bfede806531ed35bc8cfc41bd613c08e7d8f8225e65b083e991241` |
| `minimal/proposal-open.txt` | 1.0 | `904014fcb32e233f170f7f947ecf8c2e2f00c92884046bb7a1fd85e6f07914db` | `a1a9ccb07ccca64e1b3dc33f2b0e96bb8d11ec2c2373d9593621bc46b21b8200` |
| `minimal/proposal-org-cc-known-c.txt` | 1.0 | `191cde8ae8e48f88fe7f08bfda7e56917f540de0b482de3dc36395371db188f3` | `28dbab9c1b039422f9b850a66ba6f97bb0ca41a6f232f1718c0d164708b7a1b7` |
| `minimal/proposal-org-cc-known.txt` | 1.0 | `4047e86eeeefbbdbe4a98416e5a66e26d08278bbf31d9892f6a713b3803c8d8b` | `bcd39aa6d9ce2931d162574b614c3c2f5a82878ead925db5360a07eaf8484a78` |
| `minimal/proposal-org-cc-new.txt` | 1.0 | `e89d69dd1928040a4be9f8bbd845616eee2ed78483c16db07223990df85ce788` | `df82aa7b284baf084ecfab4d0e3d1ffdd81a81fd55c437a2c4a122be64a93123` |
| `minimal/proposal-org-name-cc-known-a.txt` | 1.0 | `046be4adb97e3710510091169b52278e7c17805812e8c8ef08deffbfce9ea46e` | `e0734bd03a3852a584b8521e6a4e05dd56b42812dc0eb79564121fa8c480aecb` |
| `minimal/proposal-org-name-cc-known-b.txt` | 1.0 | `c2f5aa159dbed0ffe68c11e072368b9a41cc4aae45d6bb10a101666fbc949246` | `a25174f578c2ff628b716d30b9909f08acbd54aac0d5def0be354e017e2f7728` |
| `minimal/proposal-org-new-cc-ice-a.txt` | 1.0 | `f6af3fe397a828a91b07c71f873b3089d4f26eecb5a49c3944747069fd9e9aef` | `3d57234a0bccae49bc7987405f488f7ef73072f37c664abc09c83164ce1ade90` |
| `minimal/proposal-org-new-cc-ice-b.txt` | 1.0 | `f0b86b976c012632bdb8c3323d037649f49d1ff4c05bdb4785373b0b0c636e6c` | `529b57384be398888728930d32da8c64f5b850c0728ad0dcc1a4970a633ee0b4` |
| `minimal/proposal-org-process.txt` | 1.0 | `e37f4749d4b00050bd2b58abd461abd5701a2e10467870198ea7d1b40885c071` | `1a322b30325c55c736ad18f6564bd6c440c9f31e2c6698bba09ad3842712299e` |
| `minimal/proposal-pasted.txt` | 1.0 | `20dba870ca192c32294aa10898cb02319749698465c2f048b5d0daa24cb26ddd` | `4c867746b1f22e8578183be78082402f4dd5134f79409a78b7a101b1d616850c` |
| `minimal/proposal-rerun.txt` | 1.0 | `b9dc7553b1a47c74e7a70779ee92ba1ca711bd40258fff3250d1df2cae574ffc` | `4905fa20f45d63cd311ca7f747eef5c21c31a9dab1daddad18e3c9452a9a6650` |
| `minimal/proposal-thing-ice.txt` | 1.0 | `865b94b8b6b8f0ea6b50fdf8d569005abf17eaacdc7e7b3485afce1db5d473c2` | `952d5dbf0cfb4875b0ce73675a73be9a983524e2fa9ec5b36b664e2cd87c8871` |
| `minimal/proposal-things-mappings-first.txt` | 1.0 | `472ab72429083355b717dec721e4fa3d852bb7fd6282c8127cf78069d8f69b74` | `250a02f676bf218ec5c794dbc6c5ff1a93639df537a27f72351e7645883008dd` |
| `minimal/proposal-things.txt` | 1.0 | `0fe2c7d4fa131319209551b51a6b8378acbdcce04ff7453ce4d850f55519149f` | `2067c4f58310a60a1467c3a424c4b77a263bf24c2214f1ff3586b52b8b16e912` |
| `minimal/proposal-two-known.txt` | 1.0 | `01f93c56dbb48887f7c10dac9ceb4998eb7d824ed68a805dd576e85bdfef90d7` | `7978b6f5b451b3dceaf2cf46217f81e2971a6ba2aa1610366237aa54fdb91924` |
| `minimal/proposal-two-things-ice.txt` | 1.0 | `857b6029929f8b6de096cc1e31f152fe20a2c4c577aeb5cf0759b03fb141d6c5` | `5e07cdeba445f401ae22a54880efcffdad236f73e7777be80b51f39878a3b9cb` |
| `minimal/proposal-two-things-tie.txt` | 1.0 | `38fc7ce2958abadf87a2ea3a0395a611b4ef8e8548b65fdf153502dd5c8287a3` | `9daf21d272b55b760aa215750bad79be8772947ddac503aa652d63486b541a6d` |
| `minimal/proposal-two-things.txt` | 1.0 | `a1e0d12c7d2f3b594bba1435001ec534d680f92fe9cde681d8836e0124623257` | `c6bcace9a8c1978a595d4671f46c01ad05d359433991cc22f0a174be01b79ddb` |
| `minimal/proposal-unreferenced.txt` | 1.0 | `3bdc13e1b9211e75d4d3e5ac1d2edb5b0651f806f84098e37433e2237ed07906` | `d6323ec1296c92ae6ee2a68ed6bb11b471d9d4f57d06ddcefaffee6acd7c80af` |
| `minimal/proposal-v3-known.txt` | 1.0 | `74a7faa811e77c93e6fb29eb54f80711a308c6dd214c5a3322d102241875b9cd` | `9b20088f9a4f4b917484efabb79e7b2d7a20af6d54aa1b6d4f22a6013ac8616f` |
| `minimal/repair-prompt-rerun.txt` | 1.0 | `fa8a194c20534a14d8ddf809ac685e6f7d6998ccb71fec3ba9e2c10eb0d6f795` | `02d808e3e23766aac043dd74bb5d9b864457a259694c03048b51473957964ecf` |
| `minimal/repair-prompt.txt` | 1.0 | `a159dd27528812542d6434027fb9669b228a4ab8f8a333f6e206e79048e9b301` | `c42d092bc0d7cf1abcf8c569ddb345f2e87bab56988bc64b6b9b746eb874f018` |
| `minimal/rerun-plan-recheck.jsonld` | 1.0 | `72e5c419289fb08a1421ce0ccca8b479adc9172a500722ac15ea52101ed9f3f6` | `ec0de5d0e7351c15bfa297840b6ca5d2c8598dc06083c183f6b18033c5527e29` |
| `minimal/rerun-plan-removed.jsonld` | 1.0 | `d9d2a6ccc2e587c83fd84e225acc162d7f0e41bc9b2a9e94c44a4a82ddd40450` | `89a96179559ad37704168119bf26c65a09397ea230a0d76eab2ae59ce3151968` |
| `minimal/rerun-plan.jsonld` | 1.0 | `4f645c05d0b5175569b443473417e8c1286446a1c313c0e67088fe741ed42454` | `f34472234c86e94f5f52aeabcef5fc577838d75f9d3c6c45ccfedaa793c0438d` |
| `minimal/sdd-cc-only.jsonld` | 1.0 | `af6142796f81f2aa4c0394223788618e89146accd93fe9bd4d7ed788ed21400c` | `719e9e66c96614c0f8927a871580085e7b0e844dc03cf4b7841f0d2d59eb1067` |
| `minimal/sdd-cc-precedes.jsonld` | 1.0 | `548c8034d30be0f920739585ac4fbd9982ab09c1d9050ce0f733dabcaba3a3c3` | `b75e088109e82fb0611e2b08075f2b88d2e2be39273271c5d41d16cf81c35848` |
| `minimal/sdd-chain-alice.jsonld` | 1.0 | `89538fbd5df4bbbb0f602d54f2bb97f5044b26e8ed650efe93775d7b2c54e441` | `8415de069feae334512a090739f0c904628975fa3cc53780afb2425893afe6f0` |
| `minimal/sdd-chain-bob.jsonld` | 1.0 | `3144fc0e96a276fa1f9dd6b4eada822af056ad12c01257ee4887ef3cdfdfe623` | `8c63bab7fdee6775f3bd05d653610bc0e5cb026385b52a8afefcbf1a76099b3f` |
| `minimal/sdd-confirm-alice.jsonld` | 1.0 | `3b9a4573c5eb5a3cdb52b6429aed8e38b1504893ac9486d6db589546e1753ef8` | `c5bfd1779aeee85c2351519abce91680ab5997d53c2cb20cf50e95125cb192cf` |
| `minimal/sdd-confirm-bob.jsonld` | 1.0 | `c180419ce6c4de5e4727dc2b973f4640a396ea714f8aba8bb78a9dc9b003c214` | `fb635ee198829355d8333b060b5164d3c5c33a0011dc842af308b3ca4ba1a769` |
| `minimal/sdd-confirm-other.jsonld` | 1.0 | `bcaa8ebba0469f3ee1a1c28568b37748fae80dda72d012898231a91db4ee3e8c` | `2c191d26058668f5eeff61099e394693c7e9e86f879c818e92358f1adb6d5391` |
| `minimal/sdd-j4.jsonld` | 1.0 | `1afaaa09861fad5c6f36acc61403227f17039dafa71878554da92588ca926491` | `18039cc257a181b9f2f1c90af4c48fb87d0380d71a9dad8f187d27e861f5b1d2` |
| `minimal/sdd-merged-dropped.jsonld` | 1.0 | `29ed79df1edd677d1c3d3ab81a300ca90363791ceab8e11dbc376b5279d94dca` | `7ab0d91caab8796dc9f9880b2bbe0da61d54720b92aa2a816da4acd5ac0935ef` |
| `minimal/sdd-merged-ice.jsonld` | 1.0 | `67cfddf5bbca1594a3bf3c41eece4047c59babc878c5e80a4ce1acfdcb8790e5` | `6201e1173a4ecd93494a0ac55df14ff19cab7e9dd25af92166c996e51c4f3381` |
| `minimal/sdd-merged-new.jsonld` | 1.0 | `d99dfd892f5dc99732fcbd1ff3a7ce68ddf6c669a2210768591cde6145fadc45` | `f6d7b91133b4b787bf2cfb59ab2fd476e0d88b1c37ecbf92fa4c089a1aeeede0` |
| `minimal/sdd-merged-previous.jsonld` | 1.0 | `38b930bcb8cc0f5f72c082f18cbe9e815e01644b22992c403f5d5d99232814d7` | `da1caae785f2ace2fbc97140a5885d42fe4137fec8e94844d7488c799d8905d6` |
| `minimal/sdd-merged-split-ice.jsonld` | 1.0 | `11c311488683d241df219c574805bbbb0484335d715ec49412238c131e52ce4d` | `e98d6a4d93439c8d1e921ec4d5c4ecf9e86ed6449498107ce05dbf36e62189c7` |
| `minimal/sdd-merged-split-reserved.jsonld` | 1.0 | `b87ffe63991d6872d472d8e1e999f35c9c5f8934dda98609c547e22e9684008a` | `5a3bdf3d78ea67206d9cca3d16d85289fb3c7da98de3e3ec42cfe855ff3dcb53` |
| `minimal/sdd-merged-split-reuse.jsonld` | 1.0 | `8b3bcc5b6e746be5ac74a3d9fc74c671824e6fb236f5875f24e913329c155fd6` | `001f9fdf2eb471b91db1f2971132d9708fa4651998f7cfdf948c85888a3fccba` |
| `minimal/sdd-merged-two-new-tie.jsonld` | 1.0 | `5ad35e8dc628dad33e0bd9651dcd8ecdd6a2cfb858cf3acd49ee2a2046e11102` | `7fdc3615c1fd8ca9d4ffbcd8918ed6459954c2963d857d7442f0adb7f4c948a7` |
| `minimal/sdd-merged-two-new.jsonld` | 1.0 | `8c653b4db33a7c44b7f586117fd237edd7fc7517859085c8be17f0b045b1c1d9` | `29bfab07d491ccc6262281e8cf07fc0f331d6935bc2433259d79be542410cae7` |
| `minimal/sdd-merged.jsonld` | 1.0 | `7429d37c252db0c97d71f64db25d9f39063e2e8619ba516b32d94799ddb0980c` | `0bba1919124ae4d570643b678ab2751cbf00a11f4f17d79e13c501eaaa5b4669` |
| `minimal/sdd-name-reaccepted.jsonld` | 1.0 | `f9092f7739dec77eb639dc74cc9c058666f89dd862118c906687ace7108df31e` | `7c767794a9a61bbfdd5bbb24c827d7df4977321c9f5ff6f275097992247c7af2` |
| `minimal/sdd-null.jsonld` | 1.0 | `e2b681035ad7261a675215f038d9af6ee3a76814557234388b7a67610c46d29d` | `b065e5979ee943866f53f5dfc1353e6339a4e0b442bb703233795ef43391307e` |
| `minimal/sdd-org-cc-ice-confirmed.jsonld` | 1.0 | `8830a6a436bd3a7338c817597767d1e6e412df95f73d940a7c7852d2518ed19b` | `e4bd834eff708919994765f7127e020074ea3d73c874fceba472388b351ee74d` |
| `minimal/sdd-org-cc-known.jsonld` | 1.0 | `2b0365468a2e35b49aac641cb3fddc6d1ea73cf19eba3869ebc309902bb4a2e5` | `e2885a471ffc2f472a1d2b09836492de9e36911c6af07bd20b069e6428b997d1` |
| `minimal/sdd-org-cc-new.jsonld` | 1.0 | `a7bbee9522684e56f303257159d35785d67c26361b6812e364ebd5bf56ccb7a7` | `8e637d8aba5a9d9709bb33e2e0eb89692426e1c8ef8df9242702d2c00f5e4a8b` |
| `minimal/sdd-org-merged-known.jsonld` | 1.0 | `17e805292f0613cdfec0697716fe36dfd61b086472ffbe96838d8825609dd7e0` | `e74810dc233d16812f57dea295c57f97c2709e640a9448245b99dd108a2b7017` |
| `minimal/sdd-org-process-located.jsonld` | 1.0 | `3824054e2b6a4344d73d67910aa02d0139d194f011ae06164b11b82a99422aee` | `e65c45688ec4555b479911d068010e22ce3a4d82ce1038b0e6b6cffb7d30b3e2` |
| `minimal/sdd-partial.jsonld` | 1.0 | `64a538f29f682aae6c630e57957ef4fa08fff87c19f6c56a37cac39742790d32` | `401ab8314efd4ceb3f423fd270397d9af21bd10d495e56c9c9ab4d21b24e0886` |
| `minimal/sdd-recheck-previous.jsonld` | 1.0 | `7e191e7e7172e1e6992c5455f3897ab4c6df21cd2ca41339df884ba61513c603` | `17d9b13905b685aa0f7f77d3f5cdff8d3418de6c182e51d419a765acac2ffc6b` |
| `minimal/sdd-round2.jsonld` | 1.0 | `c937a1ac452e31dede00f9dcbba9ce323cec51093c16482f55f8f2e80f1af841` | `ff29c6a93c9b0844894100020d5cdeaca768a4324a4720e68c9f2979cb04d6dc` |
| `minimal/sdd-thing-ice.jsonld` | 1.0 | `da00d3411b243cabeac9b51938242f8fb21313fc1e841d77b96e8a1dc0fc0e5f` | `844318279126ae347d54f6ecbed804a3638c5180475bd05033bac60c5a6c2f14` |
| `minimal/sdd-thing-rejected.jsonld` | 1.0 | `4e532ebb4c0166fa133249a6434a1090bf0c9193144b1ba1f3d3ac697878224e` | `c6edd69fb1349ad4a0dee1a87e76eba8820a55326fba882a3ce8975896429fda` |
| `minimal/sdd-things.jsonld` | 1.0 | `d23460ac091dd9b7a859855034b82ffd032ff3c69686d4eb0a45ef279471af75` | `db1a98ad5cbc0c4b30bfaec1458a410dd6345ed2cf19ecf0edcc55ec969a1a8c` |
| `minimal/sdd-two-known.jsonld` | 1.0 | `4245dba0f4ff5a6bfc6c2e250f0fb7eb28cce725690ae60d59dbfbd7aa19c714` | `e39154bac29fbeabf78bed3d99d4c21f9c45b73890972ea32f4737beeb78a846` |
| `minimal/sdd-unreferenced.jsonld` | 1.0 | `cacb7ec7c84227f883f4faf8694be47c15e776123d5764d99933b1ebb94c33cf` | `dc48afa4f7c02c3767cfcbacca2d29d72a50788f8b2c64cb08236c5365d2d5ae` |
| `minimal/sdd-v2.jsonld` | 1.0 | `54e659e9cd5c39f322b09d8e76cd82e67deec0c7bc243c92535955d16f7317cb` | `457fc04b13a80d65c544032973f59cf6a3b44ef5c33d5fae0191bc786bd59ff6` |
| `minimal/sdd-v3-known.jsonld` | 1.0 | `f7018c2caa2044876e4ccf344edebc69d81370b3ae456d1a21c1cc4fd2782c9d` | `00f8b5ec74eb8fcd43b302a044c90dead18aed8c29e1cad54681a72c13860498` |
| `minimal/sdd-v3-retired.jsonld` | 1.0 | `dbe986b4447dee73cb78bc19cb309fdf1e343d0e6c1c6de3371981e0d51dfef0` | `caa8fd07491a55e73c6aaeb507384c46c8757a6fc356e03edaddbf9169c317ff` |
| `minimal/sdd-withdrawn.jsonld` | 1.0 | `03e674a3e8e6a71b87d00a0392bef8597620669ad36ac02aa9d3b0c1b5e22aa4` | `f155b7e657d9e874ba5e579041719832bb4628fe3d459bac5e28ef216b3cbd5f` |
| `minimal/sdd.jsonld` | 1.0 | `6c80a4276acea200a20ac5f4ee5470be99a588c5b6fb0b9739395b01729aee0c` | `679af38325e9ccb2a71cbd600c8bdb7e89f3952e530f31e5140c6994898103c6` |
| `minimal/skeleton-v2.jsonld` | 8 | `4c6ab4d1cacdcab12ec4fd1b0d02943927fcfc51f8e2f4b62aa93342ce5e315a` | `1ad2a9f13e2cb679348be7e239c97b75329ae48b35cb292b61c0501c7c8be676` |
| `minimal/skeleton-v3.jsonld` | 1.0 | `6902f8c2d098e42092089e61b8852616d2a8ef369ae606b62c94a539f9f7bd75` | `34ff84126e52bc8927220c91cd3d47555a40c7dd9d8317a85f0da13a6e8cf882` |
| `minimal/skeleton-v4.jsonld` | 1.0 | `a9002838a3947754c7f09667d52a243009ff936cf3cbb1239719a485b447e12c` | `d6e14754627b318319a6eb227d0b1ee878215086309e5d49db5ccc3b2326ea4d` |
| `minimal/skeleton.jsonld` | 8 | `f5fad34d10c8da5d9d908ea0803141650aa4286d4427d9e8967c2682ed73ff77` | `91001c3ed55b51b95cb4159ce66b8a8252656acdc92cb6274070662dad7e2549` |
| `nsc/check-report-jira-users.jsonld` | 1.0 | `372680747d13653fc971c058d6ae97df1551a55366902a0af7f106829aebb629` | `f7c410a88ea0a22a45570d5d2dd75ef7ab3800e43d34fcaf0f9eec7e7fb62cc9` |
| `nsc/check-report-maintainer.jsonld` | 1.0 | `f1512f258f9a741081b0e9de9139fdc228762615f640f84be3732f98d5fc49e9` | `da792fca7f45967417b73d352f1f6ae8e659eac11f23511fe3aff36d3f124dba` |
| `nsc/check-report-things.jsonld` | 1.0 | `a4957ed81eb137249cf607cfe08e2d603237d989dc3772407697a58e3b5db56c` | `666bfddec367e19db7935abccb450595a5579fdd717f65389b616971e7873bee` |
| `nsc/check-report-two-entities.jsonld` | 1.0 | `3d37ce073121817a7beb0801c6fdf47947ea9c27666ee3d497f64ecf0a0b7282` | `568fd9551e9794f7e707307a6418ff4dedf0ac57a17f691578fc0eec16a26ee8` |
| `nsc/check-report.jsonld` | 1.0 | `398abef02ae4978c611728098d9f2d6a1fffbbd4e6bdf5fd00632d86cadfc966` | `ce1d207ce78ae3ba4d2f9d28ab7d1d6dd69f90d82e5d761076eae1dd14e70921` |
| `nsc/prompt-jira-users.txt` | 1.0 | `0e930ca7d9c4b1cbc612d8aaf89dbcf3a30d1d24083c7e5d9d73ba814eee05e2` | `555d6ca5c5555a43716dc60405664c88c92b55cfe32b58bbfe4909b39bfd197c` |
| `nsc/prompt-maintainer.txt` | 1.0 | `2f9e8182061f7daec5ad29a78d80e541abea4800fd087317f377efd39cf2c5df` | `873aed1d60e7f897b69fe4d4513aa6b19b81797297660eea4e0bf555bdc768a5` |
| `nsc/prompt-two-entities.txt` | 1.0 | `5836f96645737d449a122e7cf0fe047938c1e914232359dc684ac6b245a5b756` | `58f2b2822932620bcc592c03b0e6c17569d73af7348890938a1e0e248f57643a` |
| `nsc/prompt.txt` | 1.0 | `7e6ca4b147a17850016c52960e5e181d16da6b2f8434c4d4cac2ac755dd11229` | `7be597a92071a9fe13b42346496479b767e94e3f4b87b1d397dcc078abf5396f` |
| `nsc/proposal-jira-users.txt` | 1.0 | `42eb1d3033003815fb5ba1857028b8fe884857841aca834083f8dce3e51a72bc` | `2baffd1b5cb4e574a468fb47771a27cfda71a17af2c8a9dc3bd5716f46e26f96` |
| `nsc/proposal-maintainer.txt` | 1.0 | `fde0a0a2c62b95afec5a58b68ba8df1e4e407a46253379029aba2f15670e3135` | `903ebc77946439557abf8b037b644ba4ec52cd466b63fffa3bff1964fd281e7f` |
| `nsc/proposal-pasted.txt` | 1.0 | `2d19233470aa2fee780b1140435f0309f2735c69aada2553e674ce7b7f346faa` | `c0092997d6cc1c84ecb5d9d5126aa769c42e9fbd42d3e650c2e62f7fb19e6295` |
| `nsc/proposal-things.txt` | 1.0 | `2fd86115b23672a89ffb90f165f02eacacab0a32feb8b7255f256d450867759c` | `7f1427e55a5111e5a905920d152c22ade84668471eaa35ab9d3215ad0861323b` |
| `nsc/proposal-two-entities.txt` | 1.0 | `3dff0a6d5722fa3cb63cef0ef47b6790156d993291c87645a1eea3d41a968606` | `d8f0283afddc65730fe221130c0681c0c3f6af267be22e53226c8d86b28fd513` |
| `nsc/rerun-plan-extract.jsonld` | 1.0 | `cf2bcc4c1f5870a7ec2f99a7ab002bea99aede2a6bc39e40c39ae551f9bbd5e7` | `50e8f86e946879e3ab57ed8eb82ad8347b8d330cd8739b835b20606b4377f3f1` |
| `nsc/rerun-plan-identity.jsonld` | 1.0 | `2e65494be1f5c2007dfaea1f0fb27f2c3d8059b0349e2fde7533e14769e660b4` | `70de785d56c003611ca5a034aaa3ee5aa7490bdd40d61d514bb745b0ef2f8954` |
| `nsc/rerun-plan-jira-users-multiline-invalid.jsonld` | 1.0 | `cbaad4aa67ee640e39ef28ee9d7d727ec5eb441d51f401a3469158fa81ddb976` | `cd84a27f244020d708a303eabc80991a7eb648b7fe7b7721cf70c9b908da56fc` |
| `nsc/rerun-plan-jira-users-multiline.jsonld` | 1.0 | `609a8bb414e413b77cd30819d72d0c60239a1af085b405fbae2a54c92f4f1784` | `66168b215c74aad1f1ebd022d75a7fb7ea8c101c7fad06136d4c1fbbbca24f0b` |
| `nsc/rerun-plan-maintainer.jsonld` | 1.0 | `0fa6b7ed0b9dd62f78a49b2eaba949ec9a3d18a9193b791a955dbd0616241a41` | `1a0ae27fe02a5e908908db229c73a73cb24b24ea6ae0a6ab764b28efcb141c96` |
| `nsc/rerun-plan-moved.jsonld` | 1.0 | `bb75b03d5ca686b59f3bea0f8d36bff3de488442421643b548e24a8057f91315` | `3153610c0b953baa7032055c3f0a794f37efffcdd92d681450a2baf37531bdd2` |
| `nsc/rerun-plan-reordered.jsonld` | 1.0 | `84b010834f763da1f1838b6fd652386eaf3b0a4e364811e3d9a8e7890f51857f` | `94a69ee97fd75571d4e23c69d82189d744eb681dde7364b6a12b83c92719f746` |
| `nsc/rerun-plan-source-identity.jsonld` | 1.0 | `ebaee10689d35d5152a6aca801f098717056e89dd1f3ddac4e87fdbdec7611be` | `cf709e024d513f05a689e3402c2c02d4f1b162ec053e2033425e897c8da241bf` |
| `nsc/rerun-plan-source.jsonld` | 1.0 | `d642b1b59513cea181440c49df0db1e0d629113a38f233c7b6e9240b0ae68054` | `e164ad05d4c44c63d2328bf10644165d36f0f9fd8d6116d2ecbc7f0a7e341e00` |
| `nsc/rerun-plan-v041-jira-users-shared-user.jsonld` | 1.0 | `43cd8e9a221adde88d3c66588ef30c8324cebb705757b7c5043b500e7871a2d1` | `360a03ddb472cf839e49d84cc5bd7ea83598a5f5b9e84103d9bf825ce6f1e0c9` |
| `nsc/rerun-plan-v041-jira-users.jsonld` | 1.0 | `dc6281a14007626a0121650b66bcae9e35a91b3da4bcce4fee1ca9e7e1a32efe` | `e02045374106b331722faf41187c1fb1dda0a56a78fbf7a230f580310ebdde1c` |
| `nsc/sdd-jira-users.jsonld` | 1.0 | `c164501deb8af2ecbd12a91575992641537a1d8cb52d63df5f50c6a7a2643a57` | `3e7b6aa2f0c64cb3a756f529c4fcbb57e860c3ab9a7c6e0854080780318561dc` |
| `nsc/sdd-things-v2.jsonld` | 1.0 | `bdc725c0ec5394362d1ab0635dca3467890e28d50cb9a6246f28000a8572828f` | `a9c3ac1697107f1aa18843e129733c922b3f098c699adc77fbc120f05ce2a4df` |
| `nsc/sdd-things.jsonld` | 1.0 | `3c345eea190ebcd2c5a8c8f1038fd9168a06c16db66293192bba9cfd5003bc97` | `e7feef87ff88916f1e4040cfa57526e2e23c1d87ac043df133aa31f5cf5c2c46` |
| `nsc/sdd-two-entities.jsonld` | 1.0 | `a00d98ba0d688c108319cc14ac6a1a89e6a380d5f06175383ac9f41ed176cba4` | `73fea609f20df968660a3db1514bf9abc531b97753fdf5cca2d8ca69cc0b8e0a` |
| `nsc/sdd.jsonld` | 1.0 | `a9da03700e46ac3bf0460fc2a1e81823ab0b3f3d48f1072a8afaa926c64797e7` | `1fdb96acf94b0290878570d5982b48db9723a97d4868fd6f82a91077253eeede` |
| `nsc/skeleton-jira-users.jsonld` | 8 | `3bf762f539f7f05e8bb1f11800ce352d2199a3652c04d3b9f3f7d17a908953f6` | `f793f628beebe6c0188158ff14d5daa7fe305684d1c845496882678ee692fccf` |
| `nsc/skeleton-maintainer.jsonld` | 1.0 | `907d111d84db42737efc2027e9b7143f963908eae1e649b6bf54647fc2b429af` | `62c2443b70507ddda1afa385c6b840cadf0cbd74eed6c782eaee9ef9c8d51d18` |
| `nsc/skeleton-two-entities.jsonld` | 8 | `60693188f19c6ccdba002f064be3f876f1626dfc00078478be27a1d6bc51cf73` | `4e58c511394c20027876263e164ff6695bf52dd97d3534d982abcca8ac503db5` |
| `nsc/skeleton.jsonld` | 8 | `464e778602c0b5b8d237c2142c338abb845c68498098fb81fe4fadf6659cea3d` | `db6f3a9bee67caa0964e2c94df6592493485bcc92a09823f6ee23483b49fc871` |
