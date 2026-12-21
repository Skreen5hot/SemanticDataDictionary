# prop-008 M1: notes on the specification

Written by Claude (an agent), at the direction of Aaron Damiano (registrar, product owner), on branch `p8-spec`
(prop-008 Draft 2 with prop-009 merged). These notes are for the registrar's review of M1 and for the independent
generator that issues the witnesses at M2. The specification is the authority; where these notes and the specs differ,
the specs win and the difference is a defect in these notes.

*Revised 2026-12-12* by Claude (an agent), at the direction of Aaron Damiano, on branch `prop-008`: the registrar's
rulings on the fifteen questions of §2 are applied to the specs, schemas, shapes and template, and each is recorded
below as "Ruled 2026-12-12". Both specs stay at v1.0, pending the registrar's review, with a dated revision note on
their status lines.

## 1. What M1 holds, and where

| File | What changed |
|---|---|
| `spec/sdd-service.md` | **SDD-service v1.0**, *pending the registrar's review*. New rules R-S36 to R-S42; amendments to R-S5, R-S7, R-S8 (Agent), R-S10 to R-S13, R-S17 (R8), R-S18, R-S20 to R-S24, R-S35; journey J-S6; witnesses W-CS3-Δ11–Δ18, W-CS4-Δ21–Δ38, W-CS5-Δ2, W-CS6-Δ21–Δ38, W-CS7-Δ21–Δ25; restated W-CS3-N, Δ2, Δ4, W-CS4-Δ8, Δ10, Δ11, Δ13, Δ15–Δ17, W-CS6-Δ12, Δ14, Δ17, E-S3; seam S-S10; generator G4, properties V-S9 and V-S10, V-S3 to V-S6 extended; NG-S11 extended, NG-S14, NG-S15; §11 *Pending issue at M2* (rule T, new files), registry rows for the new schemas and template, OS-1 amended, OS-12, OS-13; §10, §12 counts. *2026-12-12 (the rulings):* R-S5, R-S8, R-S11, R-S12, R-S13, R-S16, R-S18, R-S21–R-S24, R-S35, R-S36, R-S38, R-S39, R-S41, R-S42 amended; `--known` on C-S6; witnesses W-CS2-Δ6, W-CS4-Δ39–Δ41, W-CS6-Δ39–Δ54, W-CS7-Δ26 added and others restated (§3); V-S4, V-S5, V-S9, E-S3, NG-S14 extended; §11 *Pending issue at M2* (rule T items 5–9, new files), registry rows for both contexts, the *Prop-008 M1 registrar rulings* list, OS-1 and OS-13 amended, OS-12 closed. |
| `spec/sdd-operator.md` | **SDD-operator v1.0**, *pending the registrar's review*. Promise PR-O8; CV-O2 things first, **Confirm assessed**, **Merge with…**, **Split…**, **Reject thing**, the **Relation** chooser; CV-O3 SDD v4, **Lines per batch**, `sdd-relay-material/3`; CV-O4 `sdd-work/4`, the pinned v2.0.0 replay, version-3 SDDs read-only; RV-O1, RV-O2, RV-O4, §6 state; G2, K2, V-O1 extended; scenes W-PRO8-N, W-PRO8-Δ1–Δ6, W-PRO6-Δ3, W-PRO2-Δ4, W-PRJ-Δ10–Δ12; W-PRO2-Δ3, W-PRO4-Δ1, W-PRJ-N restated. *2026-12-12 (the rulings):* PR-O8; CV-O2 (Reject thing over carried items, the confirmation's meaning, the relation and group texts, the unsaved thing); CV-O3 (the save bound to the previous SDD; the decisions-held guarantee over v1.0's acts); CV-O4 (version-3 SDDs reopen everything; `sdd-work/3` drafts finished with their own release's page); RV-O1; V-O1; scenes W-PRO8-Δ7–Δ9; W-PRO1-Δ14, W-PRO8-Δ1, Δ4, W-PRJ-Δ10–Δ12 restated. |
| `spec/prompt-template-v4.txt` | New. Derived from the repeat test's arm D. Things first, then mappings; a KNOWN THINGS block after DATA; catalogue headers in R-S11's v1.0 order. *2026-12-12:* the header line `previous: {{PREVIOUS}}` after `round:` (question 1). |
| `schemas/proposal-v3.schema.json` | New (R-S13). `things` required (may be empty); `referent`, `about`, `role` admitted. |
| `schemas/check-report-v4.schema.json` | New. New codes; every slot code admits both key formats (fixes a version-3 defect, §6 item 9); entries about a thing take its id as `key`. *2026-12-12:* `previousSddSha256` (sha256 or `null`, required, after `skeletonSha256`; question 1); W-CHK-RANGE-AGENT's message pattern is R-S21's new template (question 6). |
| `schemas/prompt-set-v3.schema.json` | New (R-S12). `previousSddSha256`, `maxLines`, each prompt's `lines`, W-PROMPT-LINES. |
| `schemas/sdd-v4.schema.json` | New (R-S24). `things`, `retiredThings`; `about`, `role`, `relation` on attribute mappings. *2026-12-12:* the `@context` and `environment.contextIri` are `sdd-v3.jsonld` (question 10); descriptions of `confirmation` (a review, no individual identified; question 3), of opaque thing keys (question 13) and of a thing's `class`. |
| `shapes/sdd-v4.shacl.ttl` | New. Version 3's shapes with sddVersion 4, ThingShape, RetiredThingShape, ConfirmationShape, AboutRoleShape. Generated term lists unchanged. *2026-12-12:* the context IRI is `sdd-v3.jsonld`; a thing's and a retired thing's `sdd:class` is an IRI (`sh:nodeKind sh:IRI`) and a permitted class; new `ConfirmedIfInformationShape`: a `confirmation` exactly when the class is information content. |
| `context/sdd-v3.jsonld` | New, 2026-12-12 (question 10). `sdd-v2.jsonld`'s terms, plus explicit terms for `about`, `confirmation`, `evidence`, `mergedInto`, `role` and `splitFrom`, and property-scoped contexts on `things` and `retiredThings` in which `class` is `{"@id": "sdd:class", "@type": "@id"}`. Used by SDD v4 only. Registered (Ver 1.0); `context/sdd-v2.jsonld` is registered beside it (Ver 8), byte-unchanged. |
| `review/proposals/prop-008/aids/verify-context.py` | New, 2026-12-12. The rdflib check of the new context (§2, question 10). |
| `review/proposals/prop-008/M1-NOTES.md` | This file. |

Unchanged: `context/sdd-v2.jsonld` (byte for byte; still the context of every artifact but an SDD), `spec/prompt-template-v3.txt`, every existing schema, the inventory,
skeleton and rerun-plan formats, `harness/UI-CONTRACT.md`. Nothing under `src/`, `site/`, `harness/`, `tools/` or
`fixtures/` was written (the revision of 2026-12-12 adds only the context and the aid named above).

The new schemas were checked locally against hand-made samples (Python `jsonschema` 4.26, `pyshacl` 0.40): every
current SDD witness translated by rule T validates against `sdd-v4` and conforms to the v4 shapes; a version-3 SDD
does not; the negative samples tried (a role without a thing, a relation on an attribute about the record, a class
that is not a CURIE, a W-CHK-THING-ICE on another field, a W-CHK-GENERIC on a thing's id with field `recordClass`) fail as
intended. These are spot checks, not M2's judge. *2026-12-12:* re-run against the revised schemas, shapes and context,
with the results in §7.

## 2. Questions for the registrar

Each has a recommendation. The specification follows the recommendation, so that a "yes" needs no further edit.
*2026-12-12:* the registrar ruled on all fifteen; each ruling follows its question, and the specification follows
the rulings (service §11, *Prop-008 M1 registrar rulings*).

1. **Known things in a prompt (R-S41, new).** A subset prompt (a rerun's `--keys`, a reconsidered item, an open key)
   often lacks the owner type's line, so the model cannot name the thing an attribute is about. Draft 2 does not say
   how. M1 adds `sdd prompt --previous <sdd>`, which lists the previous SDD's things in a KNOWN THINGS block, and lets
   `about` (and a type's own referent) name a known key. *Recommendation: accept.* The alternative, always sending the
   owner type's group with every subset, sends lines the person did not ask to re-decide.
   **Ruled 2026-12-12: accepted, with a binding.** CheckReport v4 records the previous SDD's sha256
   (`previousSddSha256`), which the prompt carries verbatim on a new header line `previous: {{PREVIOUS}}` (`none`
   without one) and C-S4 copies (R-S11, R-S41). C-S6 refuses with E-ACC-MISMATCH a report used with another
   previous SDD, or with none (R-S18). Witnesses W-CS3-Δ14, W-CS4-Δ35, W-CS4-Δ41, W-CS6-Δ40 (another previous SDD
   holding the same key with another class: refused), W-CS6-Δ41, Δ42, Δ43. The page binds by itself: its prompts name
   the previous SDD open when they were built, and its save gives C-S6 that SDD (SDD-operator CV-O3, W-PRO8-Δ8).
   **A consequence of the binding:** the page saves by applying its acts one after another, each act's
   SDD the next act's `--previous` (CV-O3's guarantee; W-PRO1-Δ14's CLI chain). A pure hash binding would refuse the
   second act, whose `--previous` is not the SDD the prompts name. C-S6 therefore gains `--known <sdd>` (default
   `--previous`): the report's hash must equal `--known`'s, and when `--known` is not `--previous`, every known thing
   a mapping accepted in the act names must be in `--previous` with the class and label it has in `--known`, else
   E-ACC-MISMATCH naming that mapping (R-S18; W-CS6-Δ42, Δ43). `--known` without `--previous` is E-USAGE (R-S23).
   **`--known` ruled 2026-12-12 (the registrar's review of M2): kept as specified.** In the registrar's words: "It
   preserves the original validated context while successive acts accumulate changes. The exact hash binding and
   checks that referenced things retain their class and label are appropriate." (SDD-service §11, *Prop-008 M1
   registrar rulings* item 1 and *Prop-008 M2 registrar review* item 2.)
2. **A version-3 previous SDD (R-S24, OS-12).** Draft 2 §3.6 says both "no carry ... as for 2 to 3" (version 2 is
   refused) and "a rerun over one starts from its mappings as if they were open". *Recommendation: as specified:* the
   CLI refuses a version-3 previous SDD with E-USAGE; the page opens it read-only and its **New SDD from this** starts
   with every item open. The other reading would make C-S7 accept version 3 and mark every key `changed`.
   **Ruled 2026-12-12: accepted** (OS-12 closed). The CLI refuses; the page opens one read-only. A new dictionary
   started from one reopens everything and carries no acceptance (R-S24; SDD-operator CV-O4 and its RV-O1 text,
   W-PRJ-Δ10).
3. **Where the confirmation is recorded (R-S38).** Draft 2 records it "in the review details". M1 also records it
   on the thing in the SDD (`confirmation {by, at}`), because review details can be removed (CV-O4) and the SDD would
   then not show that an information-content thing was assessed. *Recommendation: accept.*
   **Ruled 2026-12-12: accepted.** The confirmation records a review of the evidence and rationale, not the
   identification of an individual: stated in R-S38 (and NG-S14), in the act's RV-O1 text (`Evidence and rationale
   assessed by {name}. This records a review of them; it identifies no individual.`, SDD-operator CV-O2, W-PRO8-Δ1,
   W-PRJ-Δ12) and in the description of `confirmation` in `schemas/sdd-v4.schema.json`.
4. **The PromptSet changes (R-S12).** Draft 2 §3.4 says "prompt set unchanged", but its own lines-per-batch limit
   (§3.3 item 6) needs the limit and each prompt's line count recorded, and a new warning. M1 makes PromptSet v3.
   *Recommendation: accept.* **Ruled 2026-12-12: accepted.** An oversized group remains an exception to the line
   limit: it is sent whole, with its warning, and the limit never splits a group (R-S12; W-CS3-Δ12 restated to say
   so; W-CS3-Δ11 covers a group within the limit).
5. **Warnings moved to the thing (R-S5).** W-CHK-GENERIC is raised on a thing's `class` and no longer on a type's
   `referentClass` (they are equal by R-S36, so it would be raised twice); W-CHK-ICE-REFERENT is no longer raised,
   W-CHK-THING-ICE replacing it. *Recommendation: accept.* **Ruled 2026-12-12: accepted,** with no duplicate warning
   on the type: a warning on a class a type and its referent share is raised once, on the thing, and a type whose
   referent is a known thing raises none for it (R-S5; W-CS4-Δ35).
6. **The reverse Agent case (R-S8).** As ruled (option b), a given Agent passes wherever any class under material
   entity is required (for example *is supervised by*, Person to Person). That is broad. *Recommendation: keep the
   ruling as written for v3.0.0; narrowing it (say, to Person, Organization and Group of Agents) is a later rule
   change with its own witnesses.* **Ruled 2026-12-12: retained.** Every other domain or range failure remains an
   error (E-CHK-RANGE at C-S4, E-ACC-RANGE at C-S6), alone or beside an Agent case (R-S8). W-CHK-RANGE-AGENT's
   message no longer implies a proven subclass relation: `relation {value} ({label}) is admitted with an Agent
   warning: the term list does not state that {unstated}. Membership of Agent is not shown by class; decide whether
   the relation holds for these things.` (R-S21; the schema's pattern matches it; W-CS4-Δ32, Δ33, W-CS6-Δ27).
7. **A type rejected while its attributes stay carried (W-CS6-Δ29).** The referent thing goes with its type, so the
   carried attributes would be about nothing; C-S6 refuses with E-ACC-ABOUT. *Recommendation: refuse, as specified,*
   rather than silently reopening the attributes: the person decides them too (the page's **Reject thing** does it in
   one act). **Ruled 2026-12-12: the refusal (E-ACC-ABOUT) accepted** (R-S35). Service witness W-CS6-Δ39: the type
   rejected with its carried attributes, and the SDD saved; operator scene W-PRO8-Δ7: **Reject thing** on a
   referent whose attributes are carried, which reconsiders and rejects them in one act (SDD-operator CV-O2).
8. **Merge and split details (R-S39).** Not fixed by Draft 2: (a) a referent always survives a merge, and two
   referents cannot be merged (E-ACC-THING-ACT), because a referent's key is its type's key; (b) the survivor takes the
   union of both evidences and this act's acceptance; (c) a split's new thing copies the original's class, label and
   rationale, since the page offers no class choice at a split; a different class needs a new reply. (d) a thing that
   is new in this act may be split or merged too. *Recommendation: accept all four.* **Ruled 2026-12-12: the four
   accepted.** R-S39 now states: the survivor rule in full (the first that tells two apart: a referent; a thing of
   the previous SDD over a new one; of two previous things the earlier `acceptance.at`, then key order; of two new
   things the earlier candidate key, then report sha256, then id; never the order within the pair); merges after key
   assignment, in array order, a reference to a thing merged away naming its survivor; carried attributes about the
   loser of a merge, or moved by a split, reopened (to `open`), not re-pointed; unwritten keys not reserved; the
   E-ACC-THING-ACT key. R-S38: a merge survivor or either thing of a split classed as information content needs this
   act's confirmation; a confirmation of the split original covers the new thing; one naming a merged-away thing
   counts for its survivor. Witnesses W-CS6-Δ44 (two referents), Δ45 (previous over new), Δ46 (two new: candidate
   key), Δ47 (two new: tie), Δ48 (two previous: tie; a carried attribute reopened), Δ49 (two previous: earlier
   acceptance), Δ50 (a split of carried attributes), Δ51, Δ52 (confirmation on a merge), Δ53 (confirmation on a
   split).
9. **An attribute's relation is optional (R-S42).** `null` is allowed. A re-accepted attribute with no `relations`
   entry in the act gets `null` (W-CS6-Δ38): the earlier choice is not carried into a new acceptance.
   *Recommendation: accept; the page could pre-select the previous relation as a convenience later.* **Ruled
   2026-12-12: `null` accepted.** The page says before **Accept** that a new acceptance clears the previous relation:
   `Accepting {key} again saves no relation unless you choose one: the previous SDD's relation {curie} ({label}) is
   not carried into a new acceptance.` (R-S42; SDD-operator CV-O2, RV-O1, W-PRO8-Δ8).
10. **The context stays `sdd-v2.jsonld` (R-S24 header of §4).** New members expand through `@vocab`; a thing's
    `class` is a string literal, not an IRI, so the shapes check its CURIE form only, and membership is C-S4's, C-S6's
    and V-S6's. A new context (`sdd-v3.jsonld`, `class` as `@id`) would re-issue every artifact. *Recommendation:
    keep the context; ask the RML consumer (OS-13) whether it needs `class` as an IRI.* **Ruled 2026-12-12: a new
    context, `context/sdd-v3.jsonld`, with a property-scoped `thing.class` that is `@id`;** the diagnostic `class`
    stays a literal; `sdd-v2.jsonld` byte-unchanged. See *The context decision* below. Amended: R-S16, R-S24, the
    schemas, the shapes, the registry (rows for both contexts) and OS-13; witnesses W-CS2-Δ6, W-CS7-Δ26.
11. **Member order of the reply.** The prompt asks for things before mappings (Draft 2 §3.2); JSON member order
    is not checked. *Recommendation: accept.* **Ruled 2026-12-12: accepted** (R-S13: member order never decides
    validity, at any depth; W-CS4-Δ39, the mappings written before the things).
12. **Older drafts.** A `sdd-work/3` (or `/2`) draft is listed and can be discarded but not continued: its replies
    answer prompts without things. *Recommendation: accept.* **Ruled 2026-12-12: no automatic continuation.** Access
    to historical reviews and exports is kept: a committed `sdd-work/3` or `sdd-work/2` review is replayed read-only by
    its pinned engine and exports the review details that engine wrote (`sdd-relay-material/2`). A `sdd-work/3` draft
    is finished with the earlier release's own page, which the draft's text says (SDD-operator CV-O4, RV-O1,
    W-PRJ-Δ10, W-PRJ-Δ11).
13. **Thing keys with `#`.** `th:` + evidence key, with `#n` when taken. A source name may itself contain `#2`, so a
    key's shape does not tell a suffix from a name; uniqueness still holds, because a key is checked against every key
    taken. *Recommendation: accept; keys are opaque.* **Ruled 2026-12-12: accepted.** SDD never infers anything from
    `#n` or any other part of a key; lineage is recorded only by `splitFrom` and `mergedInto` (R-S39; the key's
    description in `schemas/sdd-v4.schema.json`).
14. **A thing no mapping names** passes the check and is not written (R-S36, R-S39). *Recommendation: accept; a
    warning could follow if replies show it matters.* **Ruled 2026-12-12: accepted.** The page says on such a
    thing's block `No item of this reply is about this thing, so it will not be saved.` (R-S36; W-CS4-Δ40,
    W-CS6-Δ54; SDD-operator RV-O1, W-PRO8-Δ9).
15. **The relation chooser's groups (R-S42).** Group (c), the 104 properties with neither domain nor range, is long.
    *Recommendation: keep it, listed apart and last, as specified.* **Ruled 2026-12-12: the separate final group
    accepted.** That a property has no domain or range restrictions does not establish that it has the right meaning:
    the group's heading reads `No domain or range, nothing checked ({n})`, and choosing one of its properties shows
    `{curie} ({label}) names no domain or range, so the tool checked nothing about the things it connects; that it is
    offered does not mean it has the right meaning.` (R-S42; SDD-operator CV-O2, RV-O1, W-PRO8-Δ4).

### The context decision (question 10)

Only the SDD (version 4) takes `context/sdd-v3.jsonld`. Every other artifact, CheckReport v4 included, keeps
`context/sdd-v2.jsonld`: a CheckReport's `value` and an Inventory's FL-NSC-FINDING `class` are diagnostics, and the
latter must stay a literal (`"advisory"`). The new context is `sdd-v2.jsonld` with explicit terms for the members
version 4 adds and two property-scoped contexts, on `things` and `retiredThings`, in which `class` is
`{"@id": "sdd:class", "@type": "@id"}`; outside those two members, `class` keeps `sdd-v2`'s literal reading.
`@propagate: false` is not used: rdflib 7.6 then read the thing's own `class` as a literal, and default propagation
is harmless here because no record nested in a thing (`acceptance`, `confirmation`, `provenance`) has a `class`.

R-S16 (v1.0): C-S2 to C-S7 refuse with E-USAGE, never E-CTX-EXTERNAL, an artifact other than an SDD in `sdd-v3`
(`the file's context is sdd-v3.jsonld, which only an SDD uses; this artifact uses sdd-v2.jsonld`, W-CS2-Δ6) and an
SDD in `sdd-v1` or `sdd-v2` with `sddVersion` 4 (`the file was made by an earlier release (context {name}); this
release reads SDDs only in context sdd-v3.jsonld`, W-CS7-Δ26); an SDD in an earlier context whose `sddVersion` is not
4 has R-S24's detail. OS-13 (amended) asks the RML consumer to assess the IRI reading of a thing's `class`.

Verified with rdflib 7.6.0 (Python), which replaces each document's `@context` by the local file's object, so no
network is used:

```
$ python review/proposals/prop-008/aids/verify-context.py
SDD v4 sample under sdd-v3.jsonld: sdd:class -> URIRef <https://www.commoncoreontologies.org/ont00001262>
SDD v4 sample under sdd-v3.jsonld: sdd:class -> URIRef <https://www.commoncoreontologies.org/ont00001262>
SDD v4 sample under sdd-v3.jsonld: sdd:referentClass -> URIRef <https://www.commoncoreontologies.org/ont00001262>
SDD v4 sample under sdd-v2.jsonld: sdd:class -> Literal "cco:ont00001262"
SDD v4 sample under sdd-v2.jsonld: sdd:class -> Literal "cco:ont00001262"
SDD v4 sample under sdd-v2.jsonld: sdd:referentClass -> URIRef <https://www.commoncoreontologies.org/ont00001262>
nsc/inventory.jsonld under sdd-v3.jsonld: sdd:class -> Literal "advisory"
nsc/inventory.jsonld under sdd-v2.jsonld: sdd:class -> Literal "advisory"
ok: a thing class is an IRI under sdd-v3.jsonld; referentClass unchanged; a class outside a thing stays a literal
```

The two `sdd:class` lines per context are a thing and a retired thing of the sample.

## 3. Witnesses

Specified in `spec/sdd-service.md` §2 and §3 (inputs → expected) and `spec/sdd-operator.md` §13. None is issued at
M1. The files each names are listed in service §11 *Pending issue at M2*.

| Group | Ids | Rules |
|---|---|---|
| Journey | W-JS6 (contract things; a changed column; the same key accepted again) | R-S36–R-S42 |
| Context (2026-12-12) | W-CS2-Δ6 (an artifact other than an SDD in `sdd-v3`); W-CS7-Δ26 (an SDD v4 in `sdd-v2`) | R-S16, R-S24 |
| Prompt | W-CS3-Δ11, Δ12, Δ13 (lines per batch); Δ14, Δ15, Δ16, Δ18 (known things); Δ17 (catalogue order) | R-S11, R-S12, R-S24, R-S41 |
| Check | W-CS4-Δ21 (nominal things); Δ22–Δ25, Δ29, Δ31, Δ36 (one error each); Δ26 (shared referent); Δ27 (relation is human-only); Δ28 (role); Δ30 (THING-ICE); Δ32–Δ34 (Agent); Δ35 (known referent); Δ37 (generic thing); Δ38 (an act behind two columns); *2026-12-12:* Δ39 (member order), Δ40 (a thing no mapping names), Δ41 (a `previous:` line this release does not write) | R-S5, R-S7, R-S8, R-S10, R-S13, R-S20, R-S23, R-S36–R-S38, R-S41 |
| Repair | W-CS5-Δ2 (KNOWN kept) | R-S22, R-S41 |
| Accept | W-CS6-Δ21 (nominal); Δ22, Δ23 (confirmation); Δ24, Δ25 (merge); Δ26, Δ27 (relations); Δ28 (Agent); Δ29 (about); Δ30–Δ33 (split, keys); Δ34 (version 3); Δ35, Δ36 (retire, stable key); Δ37, Δ38 (contract); *2026-12-12:* Δ39 (a type rejected with its carried attributes); Δ40–Δ43 (the binding, `--known`); Δ44–Δ50 (the survivor rule, carried attributes); Δ51–Δ53 (confirmation on a merge and a split); Δ54 (a thing no mapping names) | R-S18, R-S35, R-S36, R-S38–R-S42 |
| Rerun | W-CS7-Δ21 (version 3); Δ22–Δ25 (R8, removal) | R-S17, R-S24, R-S40 |
| Restated | W-CS3-N, Δ2, Δ4; W-CS4-Δ8, Δ10, Δ11, Δ13, Δ15, Δ16, Δ17; W-CS6-Δ12, Δ14, Δ17; E-S3; *2026-12-12:* W-CS3-N, Δ2, Δ4, Δ12, Δ14; W-CS4-Δ21, Δ32, Δ33, Δ35; W-CS5-Δ2; W-CS6-Δ35, Δ36; W-CS7-Δ15; E-S3 | as each states |
| Properties | V-S9 (identity and carry, G4), V-S10 (Agent classification, candidate groups); V-S3–V-S6 extended | |
| Operator | W-PRO8-N, W-PRO8-Δ1–Δ6, W-PRO6-Δ3, W-PRO2-Δ4, W-PRJ-Δ10–Δ12; restated W-PRO2-Δ3, W-PRO4-Δ1, W-PRJ-N; *2026-12-12:* W-PRO8-Δ7 (Reject thing over carried attributes), Δ8 (the binding; a relation not carried), Δ9 (a thing no item is about); restated W-PRO1-Δ14 (`--known` in its CLI chain), W-PRO8-Δ1, Δ4, W-PRJ-Δ10–Δ12 | PR-O8, CV-O2–CV-O4, RV-O1 |

Figures stated by the author's computation, for M2 to confirm: Δ_T = **4,805** bytes (2026-12-12; 4,790 before the
`previous:` line: the fixed text grows by 4,777, the value `none` adds 4, the catalogue headers 24), so W-CS3-N
becomes 68,376 bytes, W-CS3-Δ2's budget 73,805 and E-S3 75,832; the chooser's counts for an Organization-to-Organization pair, 12 admitted and
4 with an Agent warning (W-PRO8-Δ4); the catalogue's 1,291, 130 and 265 lines (W-CS3-Δ17).

## 4. What the M2 generator must implement

Written from the specification only, never from `src/core` (as prop-007's and prop-009's generators were):

1. **Template v4 rendering** (R-S11 as amended): placeholders in one pass; KNOWN lines (R-S41); the catalogue's new
   order and headers; DATA unchanged; *2026-12-12:* the line `previous: {{PREVIOUS}}` after `round:`, filled with the
   sha256 of `--previous` (64 lower-case hex) or `none`.
2. **Batching with the line limit** (R-S12): greedy by bytes and lines; W-PROMPT-LINES; PromptSet v3.
3. **The v1.0 check** (R-S20's traversal): things (id, class, evidence), then mappings (field sets, referent,
   recordClass, referentClass, about, role, iceClass, relation), R-S8 with the Agent rule, R-S21's new templates,
   CheckReport v4. *2026-12-12:* `previousSddSha256` copied from the prompt's `previous:` line (`null` for `none`);
   E-USAGE for a `previous:` line that is missing, malformed, or `none` beside a KNOWN line (R-S23, W-CS4-Δ41);
   W-CHK-RANGE-AGENT's message with `{unstated}`: the failing pairs, domain side first, then by the required class's
   CURIE order, each `{given} ({given label}) is a subclass of {required} ({required label})`, a repeated pair once,
   joined by `, nor that ` (R-S21); a warning on a class a type and its referent thing share raised once, on the
   thing (R-S5); a thing no mapping names checked like any other (W-CS4-Δ40); member order never decisive (R-S13).
4. **The v1.0 accept** (R-S39): thing construction from reports and decisions (`relations`, `confirmations`,
   `merges`, `splits`, thing references by report sha256 and id), keys with `#n`, merge survivor rules, splits,
   dropping unnamed things, `retiredThings`, R-S35's v1.0 checks and the refusal order; SDD v4 in R-S1 order.
   *2026-12-12:* the binding (R-S18): `--known` (default `--previous`); a non-null `previousSddSha256` must equal
   sha256(`--known`), else E-ACC-MISMATCH; when `--known` is not `--previous`, every known thing named by a mapping
   accepted in the act must be in `--previous` with `--known`'s class and label, else E-ACC-MISMATCH keyed by the
   first such mapping; `--known` without `--previous` is E-USAGE. The full survivor rule (R-S39): a referent beats a
   non-referent (two referents: E-ACC-THING-ACT); a previous thing beats a new one; of two previous things the
   earlier `acceptance.at` (string order), then key order; of two new things the earlier candidate key, then report
   sha256, then id; never the order within the pair. Merges after key assignment, in array order; a reference to a
   thing merged away earlier in the act names its survivor, and a pair that then names one thing twice is
   E-ACC-THING-ACT. The survivor keeps its key, class, label, rationale, `splitFrom` and provenance and takes the
   union of the evidence and this act's acceptance; accepted attributes about the loser are re-pointed, carried ones
   go to `open`; a previous loser goes to `retiredThings` with `mergedInto`, a new one is not written. Splits after
   merges; both things take this act's acceptance; moved carried attributes go to `open`, and a split that moves only
   carried attributes leaves its new thing unwritten. Keys of unwritten things are not reserved. Confirmation (R-S38):
   every information-content thing written with this act's acceptance (new, accepted again, a merge survivor, either
   side of a split) needs this act's confirmation; one of the split original covers the new thing; one naming a
   merged-away thing counts for its survivor. The E-ACC-THING-ACT key: the earlier key of a merge pair; a split's
   thing's key; for an unknown reference, its `key`, or `null`. A type rejected while attributes about its referent
   stay carried is E-ACC-ABOUT; the CLI never reopens them by itself (W-CS6-Δ29, Δ39). The SDD's `@context` and
   `environment.contextIri` are `…/context/sdd-v3.jsonld`.
   *Reading contexts* (R-S16, 2026-12-12): an SDD only in `sdd-v3`; every other artifact in `sdd-v2`; the two
   E-USAGE details of W-CS2-Δ6 and W-CS7-Δ26; never E-CTX-EXTERNAL for a bundled context.
5. **The v1.0 rerun** (R-S17 R8, R-S40): own-carry of attributes, thing carry, reopened and retired things.
6. **Rule T** (§11): the translation of every existing reply witness, and confirmations in re-issued decisions;
   the v0.8.1 bytes kept under `fixtures/witnesses/superseded/v8/`. *2026-12-12, items (5) to (9) of rule T:* every
   re-issued SDD in the `sdd-v3` context; every re-issued prompt with its `previous:` line; every re-issued
   CheckReport with `previousSddSha256`; a later act over an SDD written by an earlier act of the same prompts with
   `--known` the SDD the prompts name (W-PRO1-Δ14's chain); W-CHK-RANGE-AGENT's new message.
7. **New source fixtures:** `synthetic-it-assets-v3-purchase-cost.json`, `-v4-purchase-removed.json`,
   `-v5-cost-removed.json`, `fixtures/nsc/teams-maintainer.contract.json` (checked by the vendored validator).
8. **G4** and the V-S10 oracle (an independent judgment of R-S8 with the Agent rule over the term list).
9. Registry rows for every new and re-issued file, then `node tools/registry-check.mjs --write`.
10. **The files of the 2026-12-12 rulings** (service §11, *Pending issue at M2*, "Added 2026-12-12"): under
   `minimal/`: `proposal-things-mappings-first.txt`, `proposal-unreferenced.txt`, `check-report-unreferenced.jsonld`,
   `sdd-unreferenced.jsonld`, `sdd-thing-rejected.jsonld`, `proposal-cost-center-new.txt`,
   `check-report-cost-center-new.jsonld`, `sdd-merged-previous.jsonld`, `proposal-two-things.txt`,
   `check-report-two-things.jsonld`, `sdd-merged-two-new.jsonld`, `proposal-two-things-tie.txt`,
   `check-report-two-things-tie.jsonld`, `sdd-merged-two-new-tie.jsonld`, `prompt-cost-center-ice.txt`,
   `check-report-cost-center-ice.jsonld`, `sdd-merged-ice.jsonld`; under `full/`: `sdd-merged-tie.jsonld`,
   `sdd-split-carried.jsonld`, `sdd-split-ice.jsonld`. The negative witnesses W-CS2-Δ6, W-CS4-Δ41, W-CS6-Δ40–Δ42,
   Δ44, Δ51 and W-CS7-Δ26 need only their inputs, W-CS4-Δ39 only its paste, and W-CS6-Δ43 and Δ49 are compared by
   their stated outcomes. `context/sdd-v3.jsonld` is already written and registered (M1).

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
| Confirm assessed | on such a thing, a button `Confirm assessed`; the act's text in the thing's `data-testid="decision"`: `Evidence and rationale assessed by {name}. This records a review of them; it identifies no individual.` (2026-12-12) |
| Merge | per thing, a button `Merge with…`; a `role="dialog"` titled `Merge {id} with`, one radio per candidate thing (accessible name its id or key), buttons `Merge` and `Cancel`; the result text in `data-testid="merge-note"` |
| Split | per thing with two or more attributes, a button `Split…`; a `role="dialog"` titled `Split {id}`, one checkbox per attribute (accessible name its key), buttons `Split` (disabled unless some but not all are checked) and `Cancel`; the new block's heading `Split from {id}` |
| Reject thing | per thing, a button `Reject thing` |
| Relation | per eligible attribute, `<select aria-label="Relation">`; first option `No relation`; `<optgroup>` labels exactly the three RV-O1 group headings with counts; option text `{curie} ({label})` |
| Relation cleared | `data-testid="relation-cleared"`, the RV-O1 text |
| Relation not carried (2026-12-12) | `data-testid="relation-not-carried"` on the item, before **Accept**, the RV-O1 text |
| Nothing checked (2026-12-12) | the third `<optgroup>`'s label `No domain or range, nothing checked ({n})`; on choosing one of its properties, `data-testid="relation-unchecked"`, the RV-O1 text |
| Unsaved thing (2026-12-12) | `data-testid="thing-unsaved"` in the thing's block, the RV-O1 text |
| E-ACC-ABOUT guidance (2026-12-12) | `data-testid="about-guidance"` under the problem row, the RV-O1 text |
| Earlier-release draft (2026-12-12) | `data-testid="earlier-draft"`, CV-O4's `sdd-work/3` text |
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
   of them would fail its schema. No current witness has one. Version 4 fixes it. *(Corrected 2026-12-12: version 3
   was not left as it is. On the registrar's rc.3 review it was corrected in place at v0.8.1, so that each of the
   five codes takes R-S27's keys of either format, as its other keyed entries did; no artifact changed (service status
   line, v0.8.1; OS-1).)*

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

*Re-run 2026-12-12, after the rulings were applied:*

- `node tools/citations.mjs --write`, then `node tools/citations.mjs` → `ok: 216 cross-document citations, recorded
  identically in both tables; 6 mirrored seam rows identical`.
- `node tools/registry-check.mjs --write`, then `node tools/registry-check.mjs` → `ok: 320 registry rows recompute
  (current and superseded), the term-list hash matches, all 318 governed files are listed, every cited prefix
  resolves, every "Cited by" cell matches the rule`. The hashes of `schemas/check-report-v4.schema.json`
  (`93fba906`), `schemas/sdd-v4.schema.json` (`e5df7934`) and `spec/prompt-template-v4.txt` (`47e45d85`) were
  updated by hand from `sha256sum`; rows were added for `context/sdd-v3.jsonld` (`04b444ae`) and
  `context/sdd-v2.jsonld` (`92e549f2`, the same bytes as before).
- `node tools/witness-check.mjs` → `ok: 113 witness files, 979 embedded digests; all name current governed files (or,
  for NSC contractSha256, recompute) and agree with each other; 15 prompts obey R-S11` (no witness file changed).
- Every JSON file touched parses (`schemas/check-report-v4.schema.json`, `schemas/sdd-v4.schema.json`,
  `context/sdd-v3.jsonld`).
- `python review/proposals/prop-008/aids/verify-context.py` → as in §2, *The context decision*.
- Spot checks with Python `jsonschema` 4.26 and `pyshacl` 0.40.1 on hand-made samples, each data graph read through
  the local context file. SDD v4 under `sdd-v3`: six positive samples (the minimal, full and contract SDDs with things,
  an information-content thing confirmed, a merge with a retired thing) are schema-valid and conform; five negative
  samples are schema-valid and fail the shapes, each for its intended reason (a thing's class that is a property, a
  class not in the term list, a confirmation on a class that is not information content, an information-content
  thing unconfirmed, a retired thing's class not permitted); an SDD v4 in `sdd-v2` fails both. CheckReport v4: a
  report with `previousSddSha256` `null`, and one with a sha256, an NSC key and a two-pair W-CHK-RANGE-AGENT message,
  are valid; the old W-CHK-RANGE-AGENT message, a missing `previousSddSha256` and the string `none` are invalid;
  member order does not matter.
