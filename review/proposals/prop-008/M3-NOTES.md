# prop-008 — M3 notes (the service)

## Builder (M3)

Written by Claude (an agent) at the direction of Aaron Damiano (registrar and product owner), as the builder of build
milestone M3 of prop-008: SDD-service v1.0 (`spec/sdd-service.md`, application v3.0.0) built in `src/core/` and the CLI
`src/cli/sdd.mjs`, on branch `p8-service` (from `8c530c8`, with `p8-spec` at `1b64dbb` merged by fast-forward for
W-CS6-Δ59 and W-CS6-Δ60). The independent generator and judge (`harness/`, `tools/run-witnesses.mjs`, `tools/lib/`,
`tools/oracle/`, `review/proposals/prop-008/aids/`) were not read. `spec/` was not edited; `site/` was not changed.

### 1. What was built

- **Things (C-S6, R-S36 to R-S40).** New `src/core/things.mjs`: the KNOWN THINGS lines of a previous SDD (R-S41); thing
  references and confirmation entries `{thing, by, at}` (R-S39 as revised); the construction of the things one act
  writes: referents keyed by their type's key, reply things keyed `th:` + their first evidence key with `#n`, known
  things accepted again, merges (survivor rules 1 to 4), splits, things no mapping names dropped, confirmations (latest
  `at`, a tie to the last entry), and the things a merge retires.
- **Formats.** Proposal v3 (`schemas/proposal-v3.schema.json`), template v4 (`spec/prompt-template-v4.txt`, the
  `previous:` line, the KNOWN THINGS block, the catalogue in its v1.0 order), `--max-lines` (default 120, W-PROMPT-LINES),
  PromptSet v3, CheckReport v4 (`previousSddSha256`), SDD v4 in context `sdd-v3.jsonld` (`things`, `retiredThings`; an
  attribute's `about`, `role` and `relation`).
- **Checks (C-S4).** The v1.0 traversal of R-S20 (things, then mappings with `referent`, `recordClass`,
  `referentClass`, `about`, `role`, `iceClass`, `relation`), E-CHK-THING-ID, E-CHK-EVIDENCE, E-CHK-REFERENT,
  E-CHK-REFERENT-CLASS, E-CHK-ABOUT, E-CHK-ROLE, W-CHK-THING-ICE, W-CHK-RANGE-AGENT (R-S8's Agent rule, in
  `src/core/terms.mjs`, used by C-S4, R-S17's R6, R-S35 and R-S42), an attribute's `relation` as a human-only field.
- **Accept (C-S6).** Decisions with `relations`, `confirmations`, `merges` and `splits` (malformed: E-USAGE first of
  all); `--known`; the refusals in R-S18's order (E-USAGE; E-ACC-UNVALIDATED; E-ACC-MISMATCH for paste, skeleton, R-S34,
  the known binding; E-ACC-UNCOVERED; the per-key known check; E-ACC-THING-ACT; E-ACC-RELATION; E-ACC-ABOUT;
  E-ACC-RANGE; E-ACC-UNCONFIRMED); R-S35's message in the rc.3 form; SDD v4.
- **Rerun (C-S7) and carry.** R-S17's R8 and R-S40 in `src/core/carry.mjs` (a thing is carried with its mappings;
  things retired when no attribute about them is a slot any more, or when a referent's type is removed); R-S16 and
  R-S24's refusals of earlier SDDs with their details.
- **Repair (C-S5).** The repair prompt keeps the checked prompt's `previous:` line and KNOWN THINGS lines.
- **Tests.** `src/test/witnesses.mjs` extended to every v1.0 witness the CLI can be driven on (§3); `src/test/schemas.mjs`
  moved to the v1.0 schemas and `shapes/sdd-v4.shacl.ttl`; new `src/test/shacl.py` (pySHACL over every SDD witness).

### 2. Readings taken (the narrowest reading; the rule and the witnesses that depend on it)

1. **R-S36, E-CHK-REFERENT for a shared referent.** When two type mappings of a reply name one referent, the later in
   skeleton order is refused; a referent counts as named even when its own check failed. Witness: W-CS4-Δ26.
2. **R-S36, a known referent.** A type's `referent` passes when it is a thing id of the reply, or the type's own key
   when that key is a KNOWN line's; a reply id (`t` + digits) never equals a key. Witnesses: W-CS4-Δ35, W-CS4-Δ36.
3. **R-S21, E-CHK-FIELDS's `{expected}` for a type.** "The v1.0 field set in R-S20's order" is read as the field set as
   R-S20 lists it: `key, referent, referentClass, recordClass, rationale` (not the check order, which puts
   `recordClass` before `referentClass`). No witness shows a type's E-CHK-FIELDS message; W-CS4-Δ13 shows an
   attribute's.
4. **R-S10, an attribute's `relation`.** E-CHK-HUMAN-FIELD for `relation` is listed after the four human fields, in
   R-S10's order. Witness: W-CS4-Δ27.
5. **R-S37, E-CHK-ROLE.** Checked only when `about` passed; the role values themselves are the schema's (R-S13).
   Witnesses: W-CS4-Δ23, W-CS4-Δ28.
6. **R-S23, a prompt without a KNOWN THINGS block.** A prompt with no `-----BEGIN KNOWN THINGS (untrusted)-----` /
   `-----END KNOWN THINGS-----` pair after its DATA block is not one this release writes: E-USAGE, as a missing
   `previous:` line is. Witness: W-CS4-Δ41 (by analogy; it does not remove the block).
7. **R-S39, `{key}` references.** A `{key}` reference names a thing of the previous SDD that this act writes before its
   merges and splits (carried or named again); a new reply thing keyed the same is not named by `{key}`. A reference to
   a thing an earlier merge took away names the survivor. Witnesses: W-CS6-Δ25, W-CS6-Δ45, W-CS6-Δ48 to Δ52, W-CS6-Δ60.
8. **R-S39, merge rule (3).** "The earlier acceptance" compares the previous SDD's records' `acceptance.at`, then key
   order. Witnesses: W-CS6-Δ48, W-CS6-Δ49.
9. **R-S39, E-ACC-THING-ACT's key.** Every failing merge, split or confirmation reference is collected; the refusal names
   the first in key order, a `{report, id}` reference that names nothing having key `null` and coming first.
   Witnesses: W-CS6-Δ33, W-CS6-Δ44.
10. **R-S39, a split.** A split is refused (E-ACC-THING-ACT, the original's key) when its attributes are not all about the
    original, when they are all of them, or when the original would keep no evidence. Duplicate attributes in one split
    are E-USAGE (the shape of the decisions). Witness: W-CS6-Δ33.
11. **R-S38, a confirmation naming nothing.** A confirmation whose reference names neither a thing of the previous SDD
    nor a thing of a supplied reply is E-ACC-THING-ACT; one that names such a thing that this act does not write has no
    effect. A split's new thing is named by every reference that names the original, a thing merged into it in this act
    included. Witnesses: W-CS6-Δ55, W-CS6-Δ59, W-CS6-Δ60.
12. **R-S35, a type and its referent thing.** A type mapping whose key is not a thing of the SDD to be written with its
    `referentClass` is refused E-ACC-ABOUT (key the type's key), beside the `about` check, in key order. No witness
    reaches it alone (W-CS6-Δ29 is an `about` refusal).
13. **R-S35 and R-S42, an attribute's relation.** Its domain side is the owning type's `referentClass` and its range
    side the class of the thing it is `about`; when the range side fails, E-ACC-RANGE's message names the thing:
    `The range of {relation} ({label}) does not admit {thing}, whose class is {class} ({label}) in this SDD. Decide
    the relation or the thing again.` (R-S35's form for types otherwise). Witness: W-CS6-Δ27 (code and key only).
14. **R-S35, an unmapped side.** A relation whose owning type is not mapped in the SDD to be written, or whose thing is
    not in it, is not checked (R-S8's unresolved case).
15. **R-S42, E-ACC-RELATION.** Also given when the chosen relation is not a permitted object property or is
    `sdd:NoRelation` (as M2's reading 8), and for a key that is not an attribute accepted in this act. Witness:
    W-CS6-Δ26.
16. **R-S17, `retired`.** The previous SDD's `retired` list is carried forward and the mappings whose keys are no longer
    slots are added to it. Witnesses: W-CS6-Δ35, W-CS6-Δ36.
17. **R-S17 and R-S40 across a term-list change.** Nothing is carried (SDD-F72); things are still retired by R-S40's
    rule. Witness: W-CS6-Δ10 (restated), C-S6 test "another term list".
18. **R-S18, the known binding.** Checked after R-S34 and before E-ACC-UNCOVERED; `--known` is read as `--previous` is
    (R-S16, R-S24) and must have the input's source format. The per-key check applies only when `--known` differs from
    `--previous` (by sha256) and names the first failing key in key order. Witnesses: W-CS6-Δ40 to Δ43, W-CS6-Δ59.
19. **R-S39, a thing accepted again.** Its record is the previous SDD's (class, label, evidence, rationale, `splitFrom`,
    provenance) with this act's acceptance; its confirmation is decided again in this act and not carried.
    Witnesses: W-CS6-Δ38, W-CS6-Δ43, W-CS6-Δ52, W-CS6-Δ59.
20. **R-S22, the repair prompt.** The `previous:` line and KNOWN THINGS lines are copied from the checked prompt; the
    report's `previousSddSha256` is not compared with them separately (the report's `promptSha256` binds them).
    Witness: W-CS5-Δ2.
21. **R-S23, `--max-lines` and `--known`.** Both are refused at argument parsing, before any input is read.
    Witnesses: W-CS3-Δ13.

### 3. Findings

- No witness file disagreed with these readings: every v1.0 witness driven through the CLI reproduces its issued file
  (exact bytes, `acceptance.at` masked for C-S6) or its stated refusal (code, key and, where the spec gives one,
  detail).
- `minimal/sdd-recheck-previous.jsonld` (W-CS7-Δ6's previous SDD) does not conform to `shapes/sdd-v4.shacl.ttl`: its
  Name `iceClass` is `cco:ont00001180`, not information content. That is the witness's purpose (R-S17's R6);
  `src/test/shacl.py` asserts that it does not conform and checks every other SDD witness for conformance.

### 4. Not done in M3

- `site/` is unchanged (out of scope). Its tests at the start of M3 and after: `src/test/site.mjs` 19/54, then 25/54;
  `src/test/project-mode.mjs` 16/39, then 14/39.
- The H-S1 network guard ("logs no attempt", W-CS2-Δ6, W-CS7-Δ26) is the judge's harness; the builder's tests check the
  refusal and its detail only.
- Properties V-S9 and V-S10 (random sequences) are not run by the builder's tests; the witnesses only.
