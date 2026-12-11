# prop-008 M1: notes on the specification

Written by Claude (an agent), at the direction of Aaron Damiano (registrar, product owner), on branch `p8-spec`
(prop-008 Draft 2 with prop-009 merged). These notes are for the registrar's review of M1 and for the independent
generator that issues the witnesses at M2. The specification is the authority; where these notes and the specs differ,
the specs win and the difference is a defect in these notes.

## 1. What M1 holds, and where

| File | What changed |
|---|---|
| `spec/sdd-service.md` | **SDD-service v1.0**, *pending the registrar's review*. New rules R-S36 to R-S42; amendments to R-S5, R-S7, R-S8 (Agent), R-S10 to R-S13, R-S17 (R8), R-S18, R-S20 to R-S24, R-S35; journey J-S6; witnesses W-CS3-Δ11–Δ18, W-CS4-Δ21–Δ38, W-CS5-Δ2, W-CS6-Δ21–Δ38, W-CS7-Δ21–Δ25; restated W-CS3-N, Δ2, Δ4, W-CS4-Δ8, Δ10, Δ11, Δ13, Δ15–Δ17, W-CS6-Δ12, Δ14, Δ17, E-S3; seam S-S10; generator G4, properties V-S9 and V-S10, V-S3 to V-S6 extended; NG-S11 extended, NG-S14, NG-S15; §11 *Pending issue at M2* (rule T, new files), registry rows for the new schemas and template, OS-1 amended, OS-12, OS-13; §10, §12 counts. |
| `spec/sdd-operator.md` | **SDD-operator v1.0**, *pending the registrar's review*. Promise PR-O8; CV-O2 things first, **Confirm assessed**, **Merge with…**, **Split…**, **Reject thing**, the **Relation** chooser; CV-O3 SDD v4, **Lines per batch**, `sdd-relay-material/3`; CV-O4 `sdd-work/4`, the pinned v2.0.0 replay, version-3 SDDs read-only; RV-O1, RV-O2, RV-O4, §6 state; G2, K2, V-O1 extended; scenes W-PRO8-N, W-PRO8-Δ1–Δ6, W-PRO6-Δ3, W-PRO2-Δ4, W-PRJ-Δ10–Δ12; W-PRO2-Δ3, W-PRO4-Δ1, W-PRJ-N restated. |
| `spec/prompt-template-v4.txt` | New. Derived from the repeat test's arm D. Things first, then mappings; a KNOWN THINGS block after DATA; catalogue headers in R-S11's v1.0 order. |
| `schemas/proposal-v3.schema.json` | New (R-S13). `things` required (may be empty); `referent`, `about`, `role` admitted. |
| `schemas/check-report-v4.schema.json` | New. New codes; every slot code admits both key formats (fixes a version-3 defect, §7 below); entries about a thing take its id as `key`. |
| `schemas/prompt-set-v3.schema.json` | New (R-S12). `previousSddSha256`, `maxLines`, each prompt's `lines`, W-PROMPT-LINES. |
| `schemas/sdd-v4.schema.json` | New (R-S24). `things`, `retiredThings`; `about`, `role`, `relation` on attribute mappings. |
| `shapes/sdd-v4.shacl.ttl` | New. Version 3's shapes with sddVersion 4, ThingShape, RetiredThingShape, ConfirmationShape, AboutRoleShape. Generated term lists unchanged. |
| `review/proposals/prop-008/M1-NOTES.md` | This file. |

Unchanged: the context (`context/sdd-v2.jsonld`), `spec/prompt-template-v3.txt`, every existing schema, the inventory,
skeleton and rerun-plan formats, `harness/UI-CONTRACT.md`. Nothing under `src/`, `site/`, `harness/`, `tools/` or
`fixtures/` was written.

The new schemas were checked locally against hand-made samples (Python `jsonschema` 4.26, `pyshacl` 0.40): every
current SDD witness translated by rule T validates against `sdd-v4` and conforms to the v4 shapes; a version-3 SDD
does not; the negative samples tried (a role without a thing, a relation on an attribute about the record, a class
that is not a CURIE, a W-CHK-THING-ICE on another field, a W-CHK-GENERIC on a thing's id with field `recordClass`) fail as
intended. These are spot checks, not M2's judge.

## 2. Questions for the registrar

Each has a recommendation. The specification follows the recommendation, so that a "yes" needs no further edit.

1. **Known things in a prompt (R-S41, new).** A subset prompt (a rerun's `--keys`, a reconsidered item, an open key)
   often lacks the owner type's line, so the model cannot name the thing an attribute is about. Draft 2 does not say
   how. M1 adds `sdd prompt --previous <sdd>`, which lists the previous SDD's things in a KNOWN THINGS block, and lets
   `about` (and a type's own referent) name a known key. *Recommendation: accept.* The alternative, always sending the
   owner type's group with every subset, sends lines the person did not ask to re-decide.
2. **A version-3 previous SDD (R-S24, OS-12).** Draft 2 §3.6 says both "no carry ... as for 2 to 3" (version 2 is
   refused) and "a rerun over one starts from its mappings as if they were open". *Recommendation: as specified:* the
   CLI refuses a version-3 previous SDD with E-USAGE; the page opens it read-only and its **New SDD from this** starts
   with every item open. The other reading would make C-S7 accept version 3 and mark every key `changed`.
3. **Where the confirmation is recorded (R-S38).** Draft 2 records it "in the review details". M1 also records it
   on the thing in the SDD (`confirmation {by, at}`), because review details can be removed (CV-O4) and the SDD would
   then not show that an information-content thing was assessed. *Recommendation: accept.*
4. **The PromptSet changes (R-S12).** Draft 2 §3.4 says "prompt set unchanged", but its own lines-per-batch limit
   (§3.3 item 6) needs the limit and each prompt's line count recorded, and a new warning. M1 makes PromptSet v3.
   *Recommendation: accept.*
5. **Warnings moved to the thing (R-S5).** W-CHK-GENERIC is raised on a thing's `class` and no longer on a type's
   `referentClass` (they are equal by R-S36, so it would be raised twice); W-CHK-ICE-REFERENT is no longer raised,
   W-CHK-THING-ICE replacing it. *Recommendation: accept.*
6. **The reverse Agent case (R-S8).** As ruled (option b), a given Agent passes wherever any class under material
   entity is required (for example *is supervised by*, Person to Person). That is broad. *Recommendation: keep the
   ruling as written for v3.0.0; narrowing it (say, to Person, Organization and Group of Agents) is a later rule
   change with its own witnesses.*
7. **A type rejected while its attributes stay carried (W-CS6-Δ29).** The referent thing goes with its type, so the
   carried attributes would be about nothing; C-S6 refuses with E-ACC-ABOUT. *Recommendation: refuse, as specified,*
   rather than silently reopening the attributes: the person decides them too (the page's **Reject thing** does it in
   one act).
8. **Merge and split details (R-S39).** Not fixed by Draft 2: (a) a referent always survives a merge, and two
   referents cannot be merged (E-ACC-THING-ACT), because a referent's key is its type's key; (b) the survivor takes the
   union of both evidences and this act's acceptance; (c) a split's new thing copies the original's class, label and
   rationale, since the page offers no class choice at a split; a different class needs a new reply. (d) a thing that
   is new in this act may be split or merged too. *Recommendation: accept all four.*
9. **An attribute's relation is optional (R-S42).** `null` is allowed. A re-accepted attribute with no `relations`
   entry in the act gets `null` (W-CS6-Δ38): the earlier choice is not carried into a new acceptance.
   *Recommendation: accept; the page could pre-select the previous relation as a convenience later.*
10. **The context stays `sdd-v2.jsonld` (R-S24 header of §4).** New members expand through `@vocab`; a thing's
    `class` is a string literal, not an IRI, so the shapes check its CURIE form only, and membership is C-S4's, C-S6's
    and V-S6's. A new context (`sdd-v3.jsonld`, `class` as `@id`) would re-issue every artifact. *Recommendation:
    keep the context; ask the RML consumer (OS-13) whether it needs `class` as an IRI.*
11. **Member order of the reply.** The prompt asks for things before mappings (Draft 2 §3.2); JSON member order
    is not checked. *Recommendation: accept.*
12. **Older drafts.** A `sdd-work/3` (or `/2`) draft is listed and can be discarded but not continued: its replies
    answer prompts without things. *Recommendation: accept.*
13. **Thing keys with `#`.** `th:` + evidence key, with `#n` when taken. A source name may itself contain `#2`, so a
    key's shape does not tell a suffix from a name; uniqueness still holds, because a key is checked against every key
    taken. *Recommendation: accept; keys are opaque.*
14. **A thing no mapping names** passes the check and is not written (R-S36, R-S39). *Recommendation: accept; a
    warning could follow if replies show it matters.*
15. **The relation chooser's groups (R-S42).** Group (c), the 104 properties with neither domain nor range, is long.
    *Recommendation: keep it, listed apart and last, as specified.*

## 3. Witnesses

Specified in `spec/sdd-service.md` §2 and §3 (inputs → expected) and `spec/sdd-operator.md` §13. None is issued at
M1. The files each names are listed in service §11 *Pending issue at M2*.

| Group | Ids | Rules |
|---|---|---|
| Journey | W-JS6 (contract things; a changed column; the same key accepted again) | R-S36–R-S42 |
| Prompt | W-CS3-Δ11, Δ12, Δ13 (lines per batch); Δ14, Δ15, Δ16, Δ18 (known things); Δ17 (catalogue order) | R-S11, R-S12, R-S24, R-S41 |
| Check | W-CS4-Δ21 (nominal things); Δ22–Δ25, Δ29, Δ31, Δ36 (one error each); Δ26 (shared referent); Δ27 (relation is human-only); Δ28 (role); Δ30 (THING-ICE); Δ32–Δ34 (Agent); Δ35 (known referent); Δ37 (generic thing); Δ38 (an act behind two columns) | R-S5, R-S7, R-S8, R-S10, R-S20, R-S36–R-S38 |
| Repair | W-CS5-Δ2 (KNOWN kept) | R-S22, R-S41 |
| Accept | W-CS6-Δ21 (nominal); Δ22, Δ23 (confirmation); Δ24, Δ25 (merge); Δ26, Δ27 (relations); Δ28 (Agent); Δ29 (about); Δ30–Δ33 (split, keys); Δ34 (version 3); Δ35, Δ36 (retire, stable key); Δ37, Δ38 (contract) | R-S35, R-S38–R-S42 |
| Rerun | W-CS7-Δ21 (version 3); Δ22–Δ25 (R8, removal) | R-S17, R-S24, R-S40 |
| Restated | W-CS3-N, Δ2, Δ4; W-CS4-Δ8, Δ10, Δ11, Δ13, Δ15, Δ16, Δ17; W-CS6-Δ12, Δ14, Δ17; E-S3 | as each states |
| Properties | V-S9 (identity and carry, G4), V-S10 (Agent classification, candidate groups); V-S3–V-S6 extended | |
| Operator | W-PRO8-N, W-PRO8-Δ1–Δ6, W-PRO6-Δ3, W-PRO2-Δ4, W-PRJ-Δ10–Δ12; restated W-PRO2-Δ3, W-PRO4-Δ1, W-PRJ-N | PR-O8, CV-O2–CV-O4 |

Figures stated by the author's computation, for M2 to confirm: Δ_T = **4,790** bytes (W-CS3-N becomes 68,361 bytes;
W-CS3-Δ2's budget 73,790; E-S3 75,817); the chooser's counts for an Organization-to-Organization pair, 12 admitted and
4 with an Agent warning (W-PRO8-Δ4); the catalogue's 1,291, 130 and 265 lines (W-CS3-Δ17).

## 4. What the M2 generator must implement

Written from the specification only, never from `src/core` (as prop-007's and prop-009's generators were):

1. **Template v4 rendering** (R-S11 as amended): placeholders in one pass; KNOWN lines (R-S41); the catalogue's new
   order and headers; DATA unchanged.
2. **Batching with the line limit** (R-S12): greedy by bytes and lines; W-PROMPT-LINES; PromptSet v3.
3. **The v1.0 check** (R-S20's traversal): things (id, class, evidence), then mappings (field sets, referent,
   recordClass, referentClass, about, role, iceClass, relation), R-S8 with the Agent rule, R-S21's new templates,
   CheckReport v4.
4. **The v1.0 accept** (R-S39): thing construction from reports and decisions (`relations`, `confirmations`,
   `merges`, `splits`, thing references by report sha256 and id), keys with `#n`, merge survivor rules, splits,
   dropping unnamed things, `retiredThings`, R-S35's v1.0 checks and the refusal order; SDD v4 in R-S1 order.
5. **The v1.0 rerun** (R-S17 R8, R-S40): own-carry of attributes, thing carry, reopened and retired things.
6. **Rule T** (§11): the translation of every existing reply witness, and confirmations in re-issued decisions;
   the v0.8.1 bytes kept under `fixtures/witnesses/superseded/v8/`.
7. **New source fixtures:** `synthetic-it-assets-v3-purchase-cost.json`, `-v4-purchase-removed.json`,
   `-v5-cost-removed.json`, `fixtures/nsc/teams-maintainer.contract.json` (checked by the vendored validator).
8. **G4** and the V-S10 oracle (an independent judgment of R-S8 with the Agent rule over the term list).
9. Registry rows for every new and re-issued file, then `node tools/registry-check.mjs --write`.

Prop-009's witnesses (W-CS6-Δ16–Δ20 and their files) were issued on branch `prop-009` (`e4caa3e`, with the spec's
key-order correction at `37bbdfd`) after the merge this branch starts from. Merging them here first will conflict in
`spec/sdd-service.md` (§11 and R-S35's text); after the merge, rule T re-issues them with the rest.

The build (M3, M4) must also: add `src/core/things.mjs` (service §5); extend `src/test/schemas.mjs` and
`harness/os1_judge.py` to the v4 schemas and shapes; vendor the v2.0.0 engine in `vendor/sdd-v2.0.0/` (CV-O4);
and update `harness/UI-CONTRACT.md` (section 5).

## 5. Locators the page will need (for `harness/UI-CONTRACT.md`, not edited at M1)

| Thing | Suggested locator |
|---|---|
| Things section | element `data-testid="things"`, its heading `Things ({n})` |
| One thing | element `data-testid="thing"` with `data-id="<tN>"` or, for a known thing, `data-key="<key>"`; class and label in `data-testid="thing-class"`; label, evidence and rationale inside the quoted `From the LLM's reply` block; its items nested inside it |
| Known marker | text `Known from the previous SDD` in `data-testid="thing-known"` |
| Record / unsaid groups | `data-testid="about-record"` and `data-testid="about-none"`, headings `About the record ({n})`, `Not said ({n})` |
| Information-content notice | `data-testid="thing-ice"`, the RV-O1 text |
| Confirm assessed | on such a thing, a button `Confirm assessed`; the act's text in the thing's `data-testid="decision"`: `Evidence and rationale assessed by {name}` |
| Merge | per thing, a button `Merge with…`; a `role="dialog"` titled `Merge {id} with`, one radio per candidate thing (accessible name its id or key), buttons `Merge` and `Cancel`; the result text in `data-testid="merge-note"` |
| Split | per thing with two or more attributes, a button `Split…`; a `role="dialog"` titled `Split {id}`, one checkbox per attribute (accessible name its key), buttons `Split` (disabled unless some but not all are checked) and `Cancel`; the new block's heading `Split from {id}` |
| Reject thing | per thing, a button `Reject thing` |
| Relation | per eligible attribute, `<select aria-label="Relation">`; first option `No relation`; `<optgroup>` labels exactly the three RV-O1 group headings with counts; option text `{curie} ({label})` |
| Relation cleared | `data-testid="relation-cleared"`, the RV-O1 text |
| Lines per batch | `<input aria-label="Lines per batch">`, empty = the default |
| Version-3 notice | `data-testid="earlier-release"`, the RV-O1 text |
| Problem rows on a thing | the existing `data-testid="problem-row"`, inside the thing's block |

## 6. Where Draft 2 and M1 differ, and inconsistencies found in Draft 2

1. **§3.6, version-3 SDDs:** refusal ("as for 2 to 3") against "starts from its mappings as if open". Read as
   question 2 (OS-12).
2. **§3.3 item 1, carry:** "a thing carries when every attribute that is about it carries" against "a key ... does
   not change ... as long as one attribute about it still carries". Reconciled in R-S40: a thing carries iff every
   attribute about it that is still a slot carries on its own (R1–R7) and at least one is a slot; a removed attribute
   does not stop the carry; a reopened thing keeps its key when the next reply names it as a known thing (R-S41,
   W-CS6-Δ38), so the key is stable across a change without carrying an acceptance that no longer holds. R8 follows
   from the thing's judgment only and does not propagate further (no cycles).
3. **§3.4, "prompt set unchanged"** against §3.3 item 6's line limit: question 4.
4. **§3.2, "things come before mappings"**: not checkable on JSON; question 11.
5. **§3.3 item 2, confirmation "recorded in the review details"**: also in the SDD; question 3.
6. **§3.3 item 3, merge survivor**: "the key accepted first, or the earlier in key order if neither is accepted"
   does not cover a referent (whose key is its type's) or two new things; question 8.
7. **§3.3 item 3, "rejecting a thing"**: there is no thing-level decision in C-S6; the page's **Reject thing** rejects
   the items that name it (PR-O8, W-PRO8-Δ6).
8. **Subset prompts** cannot name an owner's thing without known things; Draft 2 is silent: question 1.
9. **Not Draft 2, a latent defect:** `schemas/check-report-v3.schema.json` admits only Jira keys for E-CHK-CATEGORY,
   W-CHK-GENERIC, W-CHK-ICE-REFERENT, E-CHK-RANGE and W-CHK-RANGE-UNRESOLVED, so a CheckReport on NSC input with one
   of them would fail its schema. No current witness has one. Version 4 fixes it; version 3 is left as it is
   (historical, unchanged by instruction).

## 7. Checks run at M1

- `node tools/citations.mjs` → `ok: 181 cross-document citations, recorded identically in both tables; 6 mirrored
  seam rows identical` (after `--write`; 144 before M1).
- `node tools/registry-check.mjs` → `ok: 304 registry rows recompute (current and superseded), the term-list hash
  matches, all 304 governed files are listed, every cited prefix resolves, every "Cited by" cell matches the rule`
  (after `--write`, which regenerated the column, including the eleven cells prop-009's text had left stale). It
  passes because it checks only files that exist: it cannot see that the v1.0 witness files are missing. M2's issue
  is what makes them checkable.
- `node tools/witness-check.mjs` → `ok: 99 witness files, 724 embedded digests ...` (unchanged by M1).
- Not run: `tools/run-witnesses.mjs`, the property suites and the harnesses: there is no v1.0 build to run them on.
