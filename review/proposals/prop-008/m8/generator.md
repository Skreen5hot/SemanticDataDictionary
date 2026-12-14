# prop-008 M8: the reference generator's record (2026-12-14)

Written by the SDD reference generator: Claude, an agent, working at the direction of the orchestrator (also Claude, an
agent), who acts for Aaron Damiano, registrar and product owner. Worktree `C:/Users/aaron/sdd-wt/m8spec`, branch
`p8-m8spec`, on the spec author's delegate's commit `4cff6c7`. Not pushed or merged.

The authority is the registrar's review of `c9204a6` (`review/proposals/prop-008/m7/registrar-review-c9204a6.md`), as the
spec author's delegate applied it at `4cff6c7` (`review/proposals/prop-008/m8/spec.md`). The work is four commits:

- `707b5a6` brings `gen.cjs`'s model up to R-S39's revised key. No issued file changes.
- `1445e10` issues the ten files of SDD §11's paragraph *Added 2026-12-14 on the registrar's review of `c9204a6`*, and
  asserts W-CS6-Δ105 and W-CS6-Δ106.
- `9dc0b45` brings G4's V-S9 sequences (`gen.cjs`, `props.cjs`) up to the revised V-S9 and H-S1. No issued file changes.
- The commit that adds this record names `1445e10` in §11.

**What was read.** `m8/spec.md`, the registrar's review of `c9204a6`, SDD §11's pending-issue paragraph, W-CS6-Δ97 to
Δ106, R-S39 (with the new clause on two unresolved `{key}` references), R-S43, V-S9 and H-S1 in `spec/sdd-service.md`;
CV-O2's Things first and the scenes W-PRO8-Δ18 to Δ23 in `spec/sdd-operator.md`; `m6/generator.md`, for this record's
form; the issued fixtures the new files are made from.

I did not read `src/`, `site/`, `harness/`, `tools/run-witnesses.mjs`, `tools/lib/`, `tools/oracle/`, or any judge or
builder record (`m7/judge*`, `m7/builder-fix.md`, `m7/ci-*`, `m7/j-m7-*`, `m6/judge*`). I did not run `src/cli/sdd.mjs`
or the page.

## 1. The model brought to the revised text (`707b5a6`)

- **R-S39's key, two unresolved `{key}` references.** Within clause (1), a pair whose two references are both unresolved
  `{key}` references is now keyed by the earlier of the two keys in key order (JavaScript string order, by UTF-16 code
  units), whichever comes first in the pair. Two unresolved `{report, id}` references give `null`.
  - **Before:** `gen.cjs` took the first reference in the pair (`m6/generator.md` §8.1 and §8.6). That was wrong for
    W-CS6-Δ105 (a) and (c), where the later key comes first.
- **Q-M8-1, left open.** The text leaves open a pair of one unresolved `{key}` reference and one unresolved
  `{report, id}` reference. `gen.cjs` assumes no answer: it stops with an error naming Q-M8-1 if any act reaches that
  case. No act of the witness sections or of G4 reaches it, so no issued file or figure depends on it.
- The rerun after `707b5a6` reproduced all 282 issued files byte for byte, and `gen-manifest.json` was unchanged.

**Mutants.** Each was run as a scratch copy of `gen.cjs` on this tree. The real generator was rerun afterwards.

| Mutant | Caught by |
|---|---|
| the first reference in the pair (the old rule) | W-CS6-Δ105 (a): key `th:at:Organization/Name` |
| the later of the two keys | W-CS6-Δ105 (a) |

## 2. The files issued (`1445e10`)

| File | sha256 | Bytes | Cited by |
|---|---|---|---|
| `minimal/proposal-org-cc-known-c.txt` | `191cde8ae8e48f88fe7f08bfda7e56917f540de0b482de3dc36395371db188f3` | 645 | W-PRO8-Δ18 |
| `minimal/check-report-org-cc-known-c.jsonld` | `bfc8123710442a0bcb7d661b4402a7e17cb09a936e66c7eae4b6c10d725f5816` | 652 | SDD §11 |
| `minimal/prompt-org-name-cc-known.txt` | `94fb1a4ad2e93a9e389220aa3510e1d1a266fbec2d24d15fe44d5cad8cc64270` | 68632 | W-PRO8-Δ19, W-PRO8-Δ22 |
| `minimal/proposal-org-name-cc-known-a.txt` | `046be4adb97e3710510091169b52278e7c17805812e8c8ef08deffbfce9ea46e` | 892 | W-PRO8-Δ19, W-PRO8-Δ22 |
| `minimal/proposal-org-name-cc-known-b.txt` | `c2f5aa159dbed0ffe68c11e072368b9a41cc4aae45d6bb10a101666fbc949246` | 894 | W-PRO8-Δ19, W-PRO8-Δ22 |
| `minimal/check-report-org-name-cc-known-a.jsonld` | `c4f37d22257cb4d4f4290e863834d844a802c0fe15dcea1e4255592b1a4519fd` | 652 | SDD §11 |
| `minimal/check-report-org-name-cc-known-b.jsonld` | `578b17e5dcdccdf9c1e407ed8db0549284cf199ffb0aa504329dae0c8cef16c0` | 652 | SDD §11 |
| `minimal/sdd-org-cc-ice-confirmed.jsonld` | `8830a6a436bd3a7338c817597767d1e6e412df95f73d940a7c7852d2518ed19b` | 5745 | W-CS6-Δ106, W-PRO8-Δ20 |
| `full/proposal-person-known.txt` | `44eee59590a09e139263aa371f25b47acb2d4482b3f33b3433648eeac390d622` | 768 | W-PRO8-Δ21 |
| `full/check-report-person-known.jsonld` | `6013b7d143a8a012c86ec24af56342ff019a39e5f35c129bc16786b67d7613bf` | 1209 | SDD §11 |

Paths are relative to `fixtures/witnesses/`. The "Cited by" column is the registry's, as `tools/registry-check.mjs
--write` regenerated it. None was held back: the text fixes every byte of each.

**Spec edits.** I changed only these passages:

- **Registry.** The ten rows.
- **Prefixes.** A sha256 prefix at each file's first naming in its witness or scene:
  - W-CS6-Δ106: `sdd-org-cc-ice-confirmed.jsonld` (`8830a6a4`);
  - W-PRO8-Δ18: reply C (`191cde8a`);
  - W-PRO8-Δ19: the prompt (`94fb1a4a`), reply A (`046be4ad`) and reply B (`c2f5aa15`);
  - W-PRO8-Δ21: reply K (`44eee595`).

  The earlier issues put prefixes in SDD witnesses only. The brief said "witness or scene", so the four SDD-operator
  scenes carry them too.
- **The §11 entry.** It now says *issued 2026-12-14 by the independent generator from this text at `1445e10`, Ver
  `1.0`*. No witness or scene names the four CheckReports, and the registry's citation rule needs a whole path to count
  a citation. The §11 paragraph named them by base name only, so without a change they would be cited by nothing.
  `registry-check` failed on that until the entry named them by path, with their prefixes. The entry says that each
  is `validated` with `errors` `[]`.

## 3. How each file was made

All ten come from `review/proposals/prop-008/aids/gen.cjs`, run as `node review/proposals/prop-008/aids/gen.cjs .`, in a
new section, *the registrar's review of c9204a6*. The section asserts:

- each file's construction against its stated source;
- that each report is `validated` with `errors` `[]`, as §11 requires (otherwise the run fails, and the file is not
  issued).

The reports' `warnings` are recorded as figures because the text does not state them.

- **`proposal-org-cc-known-c.txt`** is `minimal/proposal-org-cc-known.txt`'s bytes, with the one occurrence of
  `"rationale": "A cost center is a code identifier assigned by finance."` replaced by `"rationale": "The finance
  department assigns each cost center its code."`. The result is also checked as the parsed object with that one
  member changed, re-serialized in the same layout.
- **`check-report-org-cc-known-c.jsonld`** is C-S4 on `minimal/skeleton-v2.jsonld`, `minimal/prompt-org-cc-known.txt`
  (`4047eb3d`) and that paste.
  - It is `validated`, with `errors` `[]` and `warnings` `[]`.
  - Its `previousSddSha256` is `d23460ac…`, the sha256 of `minimal/sdd-things.jsonld`.
- **`prompt-org-name-cc-known.txt`** is C-S3 on `minimal/skeleton-v2.jsonld` and `minimal/inventory-v2.jsonld`.
  - It uses `--keys [Cost Center, Name, ot:Organization]` and `--previous minimal/sdd-things.jsonld`, at the default
    budget (200,000) and line limit (120). The result is one batch, with no warning.
  - It has three DATA lines (`ot:Organization`, Name and Cost Center, in skeleton order) and the KNOWN lines
    `ot:Organization` and `th:at:Organization/Cost Center`. Its `previous:` line is `d23460ac…`.
  - It differs from `prompt-org-cc-known.txt` in exactly one line, Name's DATA line.
- **`proposal-org-name-cc-known-a.txt`** is `minimal/proposal-two-known.txt`'s bytes with three single-occurrence
  replacements:
  - `skeletonSha256`: `a9002838…` (skeleton-v4) becomes `4c6ab4d1…` (skeleton-v2);
  - Name's `"about": "ot:Organization"` becomes `"about": "th:at:Organization/Cost Center"`;
  - Name's `rationale` is replaced as stated.

  It is checked as the parsed object with those three members changed. Name and Cost Center are then both about the
  known Cost Center thing.
- **`proposal-org-name-cc-known-b.txt`** is A's bytes with Cost Center's `rationale` replaced as in reply C.
- **`check-report-org-name-cc-known-a.jsonld` and `-b.jsonld`** are C-S4 on skeleton-v2, that prompt and each paste.
  Each is `validated`, with `errors` `[]`, `warnings` `[]` and `previousSddSha256` `d23460ac…`.
- **`sdd-org-cc-ice-confirmed.jsonld`** is C-S6 with W-CS6-Δ106's inputs and entries:
  - skeleton-v2, inventory-v2 and `minimal-organization-v2.json`;
  - `--checked` reply B of W-CS6-Δ104 only (`check-report-org-new-cc-ice-b.jsonld`, `3cc841b5`);
  - `--previous minimal/sdd-thing-ice.jsonld`;
  - the confirmation at 10:00 and the two entries at 10:02 and 10:03, each with `report` B.

  Every member the witness states is asserted (§4).
- **`proposal-person-known.txt`** is `full/proposal-person-b.txt`'s bytes with these changes:
  - its multi-line `"things": [ … ],` member becomes `"things": [],` on one line;
  - five single-occurrence replacements:
    - `"referent": "t1"` becomes `"referent": "ot:Person"`;
    - `"referentClass": "bfo:BFO_0000015"` becomes `"referentClass": "cco:ont00001262"`;
    - `ot:Person`'s `rationale`, and Manager's `relation` and `rationale`, are replaced as stated.

  It is checked as the parsed object with those members changed, re-serialized: the layout is the issued file's two-space
  JSON, so `[]` is one line. The run also asserts these facts:
  - `cco:ont00001262` is the class of the known thing `ot:Person` in `full/sdd.jsonld`;
  - `cco:ont00001798` is Manager's relation there;
  - `ot:Person` is a KNOWN line of `full/prompt-person.txt`.
- **`check-report-person-known.jsonld`** is C-S4 on `full/skeleton.jsonld`, `full/prompt-person.txt` (`d70a0827`) and
  that paste.
  - It is `validated`, with `errors` `[]` and `previousSddSha256` `0e81e7a6…` (`full/sdd.jsonld`).
  - Its `warnings` are two `W-CHK-RANGE-UNRESOLVED`, for `at:Person/Department` (`cco:ont00001939`) and
    `at:Hardware/Owner` (`cco:ont00001925`).

    Replies A and B carry the same two warnings. They also carry `W-CHK-GENERIC` on their t1, which K does not have.
    The text states no warnings for K. W-PRO8-Δ21 does not judge them.

**Validation.** `python review/proposals/prop-008/aids/validate.py` prints `ok`. Schema counts: check-report-v4 52 (was
48), proposal-v3 50 (was 46), sdd-v4 60 (was 59). Shapes: 60 of 60 SDD v4 files are as expected against
`shapes/sdd-v4.shacl.ttl`, and 59 conform. `sdd-recheck-previous.jsonld` does not conform, as W-CS7-Δ6 intends.

## 4. Re-derivations from the rule text

`gen.cjs` asserts each outcome below with its code and key. An unresolved refusal's message is asserted not to be F3's.

- **W-CS6-Δ105 (a) and (b).** The act is W-CS6-Δ21's, with no `--previous`.
  - A `{"key": K}` reference names only "a thing of the previous SDD that this act writes before its merges and splits"
    (R-S39). With no previous SDD, neither `th:at:Organization/Name` nor `th:at:Organization/Location` names a thing of
    the act. The act writes `ot:Organization` and `th:at:Organization/Cost Center`, and neither key would count even if
    it did.
  - No type is rejected, so neither reference is F3's. Both are unresolved `{key}` references.
  - The key is the earlier of the two keys: `…/Location` (`L`, U+004C) before `…/Name` (`N`, U+004E). That is
    `th:at:Organization/Location` in either order.
- **W-CS6-Δ105 (c) and (d).** The act is W-CS6-Δ97 (b)'s, with `--previous minimal/sdd-things.jsonld`.
  - `th:at:Organization/Name` names no thing of the previous SDD.
  - `th:at:Organization/Cost Center` is a thing of the previous SDD that this act reopens and does not write: its one
    attribute changed, and the reply names t1 instead. t1 takes the key (W-CS6-Δ97, Control 1), but the reference does
    not name t1, because keys are opaque.
  - Both references are unresolved `{key}` references. `…/Cost Center` (`C`) comes before `…/Name`, so the key is
    `th:at:Organization/Cost Center` in either order.
  - The control, W-CS6-Δ103 (a) and (b), is re-asserted here: one reference unresolved and the other resolving give the
    unresolved one's key.
  - **Not a witness:** two unresolved `{report, id}` references, `t9` and `t8` (W-CS4-Δ21's reply has neither), give
    `null` in either order.
- **W-CS6-Δ106** (R-S38, R-S39, R-S40, R-S43).
  - **The binding.** B's report binds `sdd-thing-ice.jsonld`, which is the `--previous`.
  - **`ot:Organization`.**
    - It is accepted from B, so its referent is B's t1, written keyed by the type's key: class `cco:ont00001180`, label
      `an organizational unit of the company`, evidence `["ot:Organization"]`, B's rationale and B's provenance.
    - Its acceptance is the latest attribution that bears on it. That is the type's mapping, 10:02. Name is carried, not
      accepted in this act, so it bears on nothing.
    - Its `confirmation` is `null`: the thing is not information content.
  - **Name** is carried, byte-identical to `sdd-thing-ice.jsonld`'s, `about` `ot:Organization`. It is not a key of the
    prompt, which lists Cost Center and `ot:Organization`.
  - **Cost Center** is accepted from B, about the known `th:at:Organization/Cost Center`, which it names again.
    - That thing is re-accepted: its previous record, with the acceptance of Cost Center's mapping (10:03), the only
      attribution bearing on it.
    - Being named again, it is a thing the act writes before merges, so `{"key": "th:at:Organization/Cost Center"}`
      resolves.
    - It is classed `cco:ont00000965` (information content), so its `confirmation` is the entry's
      `{by: "Aaron Damiano", at: 10:00}`.
  - `open`, `retired` and `retiredThings` are `[]`. The page's W-PRO8-Δ20 save is this act with that session's times.
  - **(b)** Without the entry, the re-accepted thing is information content and unconfirmed: E-ACC-UNCONFIRMED, key
    `th:at:Organization/Cost Center`.
  - **The control.** W-CS6-Δ104's file still equals its run in this generator.
- **The scenes' files**, from their scenes:
  - W-PRO8-Δ18's reply C differs from B in one rationale, so its report differs from B's: a different reply, as the
    scene needs.
  - W-PRO8-Δ19's and Δ22's prompt is what **Build prompt** gives after reconsidering `ot:Organization` and Name with
    Cost Center changed (`Changed (1)`). That is the three keys, over `sdd-things.jsonld`.
  - W-PRO8-Δ21's reply K gives the known `ot:Person` as the type's referent, with `things` empty, and is validated
    against `full/prompt-person.txt`.

**Disagreements.** None between a witness and the rules.

**Readings.**

- In W-CS6-Δ106, the thing `ot:Organization` has evidence `["ot:Organization"]`, although the carried Name is about it.
  This is what the witness states. It follows from R-S39: a referent is written from the reply's thing, and a carried
  mapping is not one of the attributions that bear on the thing.
- For W-PRO8-Δ21, reply K's report has two `W-CHK-RANGE-UNRESOLVED` warnings and no `W-CHK-GENERIC`. The page may show
  the warnings on K's references. The scene states none.

## 5. V-S9 (H-S1): reproducible from the seed alone (`9dc0b45`)

**Before.** `gen.cjs`'s model never reads a clock: a command's time is the parameter `actAt`, which defaults to the fixed
`2026-10-27T18:00:00Z`. Its V-S9 sequences (G4 F5, `m6/generator.md` §6 and §8.1) were therefore already a function of the
seed. Even so, they gave no entry, merge or split its own `by` and `at`, and they had no default-time set. They also ran
for even seeds only: 77 sequences, fewer than V-S9's n ≥ 100.

**After.** The changes follow the revised text.

- **`props.cjs`** gains three functions, written from V-S9 and R-S43:
  - `vs9Times(r, n)` draws n distinct act times, increasing, in 2027. They are apart from every attribution time, so an
    act's time never equals an attribution's.
  - `vs9Attribute(r, d, dflt)` gives every entry decided `accept`, every merge (as `{pair, by, at}`) and every split its
    own `by` (from four names) and `at` (a time in 2026; one in four from a pool of two, so that ties occur).
    - In the set *V-S9 default time*, each of these independently carries none with probability ½, so it takes the
      act's.
  - `vs9Own(d)` lists the attributions that `d` carries.

  `isTime` is exported.
- **`gen.cjs`'s F5 block.**
  - **Seeds.** Every seed now runs a sequence. The acts' structure is drawn from the seed's `r`, as before. Attributions
    and act times are drawn from `rngOf(seed + 900)`, so no draw depends on a value that a command wrote.
  - **The sets.** A sequence with `s % 5 === 4` is in the default-time set. Every other sequence gives every accepted
    entry, merge and split its own attribution.
  - **What every act is judged against:**
    - The act is run without attributions, at the same act time. `props.cjs` `expectedAttributed` must give the written
      SDD, R-S43's latest attribution, independently judged.
    - A refusal must be the same with and without attributions.
    - **Outside the default set:** the act has no fallback attribution, and running it again at another act time
      (`2030-01-01T00:00:00Z`) gives the same bytes. No byte depends on the time of the act.
    - **In the default set:** every acceptance taken from the act has the fixed form and lies within the command's run
      window. In this model that window is `[actAt, actAt]`. Every such acceptance has the act's `by`, and all of them
      share one `at`.
  - **Rule (3).** As before, it is judged from the `acceptance.at` values in the previous SDD as written (`p1`), never
    from values drawn here. The run counts survivors by rule (1), by rule (3) with different `at`, and by rule (3) with
    equal `at`.
  - **Reporting.** The two sets are reported apart, each with a sha256 digest of every command (decisions and act time)
    and every output. The run asserts that the default set has at least 10 sequences and at least one in ten.

**Seeds and figures** (seeds from 21061212 = 20261212 + 800000, one per context and s = 0…59; contexts minimal, full,
hostile and NSC):

| Figure | Value |
|---|---|
| F5, all seeds | 152 sequences, 152 merged; act 3: 90 written, 62 refused E-ACC-ABOUT, as Q-D1 predicts; act 4: 90 written, 0 refused; 64 survivors dropped to `retiredThings` with `mergedInto` null |
| F5, even seeds only | 77, 77, 48, 29, 48, 0, 34. The 2026-12-14 figure, unchanged: drawn attributions change no structure and no refusal |
| V-S9 own attributions | 125 sequences, 518 acts (49 refused), 3897 own attributions, 469 acts re-run at another act time byte-identically, 0 fallbacks. Survivors: 111 by rule (1), 13 by rule (3) with different `at`, 1 with equal `at`. Digest `fd1c210005a7380fc5ca16e7faf7801d362cab9214bde7d327cb3789fd48e814` |
| V-S9 default time | 27 sequences (≥ 10, and 27 of 152 ≥ one in ten), 116 acts (13 refused), 441 own attributions, 499 fallback attributions in 85 acts, 732 acceptances taken from the act. Survivors: 16 by rule (1), 4 by rule (3) with different `at`, 7 with equal `at`. Digest `c7edfaf0c19854991f77d6f7aa188bcf5610e70cb27ac7b204b6d323f83a87b7` |

**Two runs, one seed.** I ran the generator twice:

- once as is;
- once with a preload (`node -r skew-clock.cjs`) that moves `Date` and `Date.now()` about 3.6 years ahead (to 2030) and
  sets `TZ=Pacific/Kiritimati`.

Both runs printed identical stdout, both digests included, and wrote byte-identical `gen-manifest.json` and fixtures (`git
status` clean). No output depends on wall-clock time.

**Not done here.** V-S9's regression clause replays the saved inputs of `review/proposals/prop-008/m7/ci-704f416`, V-S9
`g3/17`. Those inputs belong to the judge's V-S9 runner, and my brief forbids reading `m7/ci-*`, so this generator does not
replay them. H-S1's runner is likewise the judge's.

## 6. Tool results

All were run in the worktree, after `9dc0b45` and the §11 commit edit:

- **`node review/proposals/prop-008/aids/gen.cjs .`** exits 0.
  - It reports *292 files written, 82 retained under superseded/v8/, 125 refusals, 28 figures (0 differ from the text)*.
  - The 282 earlier files are reproduced byte for byte. The run reports *Q-D1: 0 witness-section acts and 0 G4 acts …*.
- **`python review/proposals/prop-008/aids/validate.py`** prints `ok` (§3).
- **`node tools/registry-check.mjs`** (run with `--write` once, for the ten rows) reports *ok: 557 registry rows recompute
  (current and superseded), the term-list hash matches, all 555 governed files are listed, every cited prefix resolves,
  every "Cited by" cell matches the rule*.
- **`node tools/citations.mjs`** (also run with `--write`, which changed nothing) reports *ok: 285 cross-document
  citations, recorded identically in both tables; 6 mirrored seam rows identical*.
- **`node tools/witness-check.mjs`** reports *ok: 261 witness files, 5409 embedded digests; all name current governed
  files (or, for NSC contractSha256, recompute) and agree with each other; 30 prompts obey R-S11*. It lists the same
  seven plan-only RerunPlans as before.

## 7. Left to the spec author

- **Q-M8-1** is open. `gen.cjs` stops if an act pairs an unresolved `{key}` with an unresolved `{report, id}`. No witness
  has one.
- **Wording still pending.** The Status line of `spec/sdd-service.md` still reads *Ten new files, pending issue (§11)*,
  and §11's *Prop-008 review of c9204a6*, item 3, still reads *Ten files pending issue*. These are for the spec author's
  delegate, as in `m6/generator.md` §7.6 and §8.5.
- **The four CheckReports** are named only in §11, so §11's entry now names them by path with prefixes, for the
  registry's citation rule (§2). The spec author may prefer to name them in W-PRO8-Δ18, Δ19, Δ21 and Δ22 instead.
- **Prefixes in scenes.** The four SDD-operator scenes now carry sha256 prefixes for their files, which earlier issues
  did not do in SDD-operator. The spec author may keep or drop them. If they are dropped, the registry's "Cited by" is
  unchanged.
