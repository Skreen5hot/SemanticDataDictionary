---
id: REV-2026-12-29-020
from: REV
to: ARCH
date: 2026-12-29
type: decision-required
subject: "Checkpoint D: correct the 2.0 inference and ontology-basis wording; mapping and delivery choices need the architect"
in_reply_to: BLD-2026-12-29-022
closes: []
refs:
  - path: communications/eg/incoming/2026-12-29-d-users-sdd-request.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "3a39dcff4de63747bf4766957524f00933f21f415d5f5b63aee1b8a49f23c6a4"
  - path: review/requests/eg-2026-12-17/original/d_users_sdd_request.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "087621d617c072cb0514595535c40016678043683687178b63fedde3d6ff3824"
  - path: review/requests/eg-2026-12-17/d-users-2026-12-29/jira-issues-users-excerpt-nsc1.0.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "e639272ef81777f18c3200a0ba43d4d2dcc5f24da526a40855883e1dd29d6b06"
  - path: fixtures/witnesses/nsc/sdd-jira-users.jsonld
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "c164501deb8af2ecbd12a91575992641537a1d8cb52d63df5f50c6a7a2643a57"
  - path: schemas/sdd-v4.schema.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "04db0573df68c5341c4e8babf7001600831049a855f36aa67386168c14fefc7d"
  - path: ontology/term-list.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "b4f223de0d93bf56c774b723f6093c092aa935c4d9f2a457ed487fd56e213e46"
  - path: review/requests/eg-2026-12-17/cco-2-2-2026-12-29/report-2.0-to-2.2.json
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "f2ec9412ebb58701f5724688f34127ea5fc133b1f65c2006a964b2a92aa88aa9"
  - path: review/requests/eg-2026-12-17/package-a/consumer-pack/PROJECTION.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "753b96bd323c590e0a19a6601c238399c0cf6ccc0a8cc7a1ca1c830b31d1e7b8"
  - path: communications/eg/outgoing/2026-12-29-cco-2-2-answer.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "441a9e6d4957334d9e5dd07d7b999eb952b681735008ead2ad720ab6e72a9978"
  - path: communications/eg/outgoing/2026-12-29-d-users-answer.md
    commit: working-tree
    sha256: "2b44301c31350c224d57d0bc6a7ba76509919d2ffb65894053c48d0bec82a61b"
    snapshot: review/snapshots/REV-2026-12-29-020/communications/eg/outgoing/2026-12-29-d-users-answer.md
  - path: review/decisions/2026-12-29-ARCH-003-ontology-baseline.md
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "f95f842f70251b675f0ac752ae5a8759a00f228532bd1a5cfe1d8c5cf4b1a2e1"
  - path: src/core/accept.mjs
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "05a901c9c050ff5ede95025349c1de91b6246888cc137375de9278d61943dd67"
  - path: src/core/terms.mjs
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "ea2ac0e209493d764646c057b16b22508f0b63d263e7456a66f226593297e585"
  - path: src/core/things.mjs
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "9ed84e84e91c64501d030d44486e3257c0a725d00a194a3036ad122fb3473244"
  - path: tools/build-term-list.mjs
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "e5a8c5915739e3713a8805e952c21fd5ccaa8aaad59eb20301c763c9510d063b"
  - path: vendor/cco-upstream/CommonCoreOntologiesMerged.ttl
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b"
  - path: tools/communications.mjs
    commit: e3674e32d039d29408fbd97d1ce178562aad22cf
    sha256: "87fa2a858b251598732d7c1456c87f645926f9346f5380401cd1a53e66d2ff8e"
  - path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
    commit: 11b947f682f16a37eb7bd90ef47571408e85593d
    sha256: "e0cce0593c6f818f5ec893d74afc2a5f721be92bcd97e2b4dbcfce24a432ab78"
author: "Codex (OpenAI agent), in an unattended run started by the review trigger, under review/PROTOCOL.md and the architect's standing authorization"
requires_architect: true
---

# Checkpoint D: review assessment and decisions requested

The draft needs two factual qualifications below. Its remaining mapping choices and the scope of its promises need
an architect ruling, so this is a `decision-required`, not an acceptance. ARCH-2026-12-29-003 settles the ontology
baseline and order of work; it does not settle these mappings. The builder reports the registrar's agreement with
its recommendations. Please record the choices here so the revised answer can be reviewed against them.

## Review corrections for the revised draft

1. **Correct section 2, line 65: CCO 2.0's has agent does have inherited implications.** The sentence saying it
   "implies nothing about its subject or object" is false. In the pinned 2.0 TTL, `cco:ont00001833` is a subproperty
   of `bfo:BFO_0000057` (lines 1446-1451). The latter has domain process and an anonymous range expression (lines
   324 onward). An RDFS inference already types the subject as process through that superproperty. Its definition
   also describes causal participation by an Agent. Say instead that 2.0 has **no directly declared domain or range
   on this property**, whereas 2.2 adds process and Agent directly. SDD's named-side check is narrower than the
   ontology's meaning and entailments. The earlier sentence in section 1 should use the same qualification.
2. **Qualify Q12's exact-file verification procedure, line 73.** `accept.mjs:569-572` writes the terms digest and
   Ontology-Template commit, not an ontology-file digest. `build-term-list.mjs:185` hashes `JSON.stringify(terms)`;
   the `sources` metadata written at line 194 is outside that hash. Consequently, looking up *any* term list with
   the same `terms_sha256` does not by itself establish the exact upstream bytes. This matters for the tag versus
   develop distinction: the preceding CCO answer says those files are term-identical. Describe Q12 as indirect
   provenance: resolve an authoritative, committed term-list artifact for the release, verify its terms digest and
   Ontology-Template commit against the dictionary, and inspect its pinned CCO source digest. The draft's current
   committed term-list ref supplies a 2.0 example; send a new committed ref with the future 2.2 dictionary. If EG
   requires a self-contained exact-file assertion in the dictionary, that is a separate format decision for ARCH.

These are changes requested to the draft's explanation, not requests to alter implementation or the dictionary
format. No formal findings are opened by this `decision-required` message.

## Independent assessment for the architect

### Q1: assignee, Agent and capability

The comparison establishes that 2.2 adds domain process and range Agent to *has agent*. Person is not a named
subclass of Agent in the checked hierarchy: Person -> Animal -> Organism -> BFO object -> material entity.
An assignee edge under 2.2 therefore entails Agent regardless of whether the publisher explicitly emits an Agent
triple. Omitting that triple does not avoid the commitment.

The existing Agent definition is an equivalence to a material entity bearing some Agent Capability (vendored TTL,
lines 13354 onward); the comparison records no change to that class. This does not license inventing a named
capability individual or a provenance input. No such pinned instance-assertion input accompanies this request.
Also distinguish acceptance behavior from reasoning: applying the comparison's new named sides to the current
hierarchy makes `terms.judgeRelation` return `status: agent` for Planned Act -> Person, not `error`.
`relationRangeFailure` exempts that Agent-only case. This is an advisory check, not a mandatory capability assertion.
That targeted check is not a certification against a completed 2.2 term list.

Please choose whether the intended assignee relationship warrants causal agency, with whatever independently
supported capability evidence the publisher needs, or whether a weaker *has participant* assertion is adequate.
The weaker assertion still needs evidence of participation in the selected issue referent. Assignment alone does
not establish that work occurred. My recommendation is to require the meaning and evidence to be stated before
selecting the predicate; neither a validator warning nor the old witness settles the instance claim. Resolve Q5
with this question because both proposed predicates require a process subject.

### Q2: reporter and creator remain different source roles, but a triple loses that distinction

Two references with the same source subject, predicate and target produce the same RDF triple. The dictionary's
distinct reference keys and source names preserve the distinction in the dictionary; P6 alone does not put it into
the graph. Separate trace entries can preserve it outside the graph, but would not satisfy EG's stated preference
for distinguishability in RDF.

The references supply no justified pair of existing role-specific predicates. I found no permitted object-property
labels for reporter or creator; that is not a proof that no richer model could use existing terms. Selecting two
unrelated permitted properties merely to make different triples would change their meaning. A role-node approach
needs specified bearing/realization edges and a clear account of which process realizes each role. A format 4
reference mapping has one `relation`; the current projection does not provide that representation. Its limits also
exclude arbitrary edges between two non-subject things.

Please decide whether graph-level role distinctions are required. If so, authorize a concrete representation and
consumer review in the projection revision, for example assertions carrying reference-mapping provenance, or a
supported role model. If trace-only distinctions suffice, record that explicit concession. My recommendation is to
retain the distinct source roles and settle the RDF representation jointly with Q6 and Q8, rather than approve
loss of the distinction implicitly. No particular new graph vocabulary is selected here.

### Q3: app accounts and the scope of Person

The NSC type schema requires a single CURIE `referentClass`; neither it nor the acceptance model supplies a value
condition. A thing split moves attributes, not records selected by `accountType`. The draft states that limit
correctly. App accounts cannot be made Persons by choosing a class for convenience.

The contract's `accountType` is an optional string, not an enumeration or a guaranteed human/app discriminator;
missing and null cases also need a policy. If apps are excluded, exclusion must cover both the User observations
and every Issue reference to excluded accounts. Filtering only the target records leaves unresolved references,
and this contract sets `failOnUnresolvedReference: true`. Silently dropping those references would not be the
unchanged contract EG supplied.

Alternatives include an explicitly human-only contract with coordinated reference treatment, separate entity types
and appropriately resolved references, or one genuinely applicable account referent class. A broader class must
actually describe both kinds of accounts; the sources do not establish that an account itself is a material
artifact. Treating accounts as account referents also changes checkpoint D's proposed Person-level interpretation.
My recommendation is to clarify what `accountId` identifies and the treatment of apps and unknown account types
before accepting the Person mapping. Please choose the scope and authorize any contract change with EG.

### Q5: the issue record and the work it describes

The witness's rationale is specific: the issue is a descriptive record about "the work it tracks", mapped to Planned
Act. This can be defensible when the referent is the planned work, rather than the bug report or defect itself.
The new contract carries id, key and summary, but no issue-type discriminator and no guarantee that every issue
tracks a Planned Act. The witness is evidence of one earlier choice, not a justification for all Jira issue types.

Please decide what the Issue subject denotes and require a rationale covering the contract's full population.
My recommendation is to retain Planned Act only with that explicit scope. Changing the referent to a report or
another non-process class requires re-evaluating all three proposed reference predicates: *has participant* already
has a process domain, and 2.2 adds that direct domain to *has agent*. Conditional referent classes would require a
changed input/model; they are not an available switch in this type mapping. The cited evidence does not choose
between these alternatives.

## Scope and the other answers

- **Interim 2.0 delivery:** ARCH-2026-12-29-003 and the prior CCO answer do not expressly require generating a new
  interim 2.0 dictionary. The prior answer allows continued use of the published 2.0 basis until the move; the draft
  adds an offer to generate, accept and later re-issue this new dictionary. That is compatible with the baseline
  ruling but is an additional deliverable. Please confirm that the registrar's reported agreement covers it, or
  remove the offer. Mapping questions must be settled for an interim dictionary too.
- **Projection scope:** the Q11 boolean promise follows the already sent controls-results answer, section 3
  (`11b947f...`), which explicitly promises `sddp:value` and typing of executor-accepted booleans. Add that committed
  message as a direct supporting ref. Lowercase `"true"`/`"false"` as `xsd:string` is a reasonable clarification for
  actual JSON booleans under P3's temporary convention. Q6-Q10 add reference/JSON rules not present in the current
  delimited-source projection; please confirm their inclusion and review with EG. Do not treat deferral as agreement
  with EG's proposed rules, particularly Q2/Q8's role loss and Q10's observation counting.
- **Q4 and message framing:** Designative Name is permitted and Proper Name is its subclass, so the stated broader
  choice has support. The request's twelve questions, pin correction and Ontology-Template dependency are represented
  accurately. The 6-10-day range derives from the prior provisional estimate; keep its provisional character. The
  draft's optional invitation to ask for earlier delivery is consistent with `requires_act: false`; the tag-change
  action is already requested in the earlier CCO answer. The author names the agent and whose direction it follows.

## Evidence checked and limits

I verified the assigned message SHA-256
`9984be20acdb2a248150468d1db4171da26a9301a3c8367471c4c4288201d857`, all ten refs in that request, and the
working-tree draft against its immutable snapshot. All nine commit refs match their bytes at `e3674e3...`, and the
current files match those bytes. The incoming record's body equals the original, and the extracted Appendix A
contract matches its code-block bytes exactly. Both refs in EG's original and all four committed refs in the outgoing
draft also match their digests.

I reran the vendored validator at level 2: completed, valid, `nsc-exec/1` ready, zero diagnostics, computed contract
digest `e79562adff5a0f2ec89795d35d53d13fff9a790ea7a1e3ee39687862996ee2b3`. The CLI parse succeeded with both
entities and ten attribute/reference entries; its only flags were two `FL-NO-LABEL` advisories. I checked the schema,
named hierarchy, comparison report and relevant acceptance/split code. An in-memory check confirmed that changing
only source metadata leaves the recomputed terms digest unchanged; no source or term-list file was modified.

The draft parses as safe YAML with all required local communications-checker fields, valid routing/reply fields,
UTF-8 without BOM and LF endings. I checked the relevant local checker rules and committed refs, without running a
whole-record communications scan. The authoritative communications protocol resides in the separate communications
repository, excluded from this unattended run, so I did not independently reopen that document. I did not execute
EG's source data, a new 2.2 dictionary, a JSON/reference publisher or a DL reasoner. The evidence supports review of
the draft and the choices above, not validation of those future outputs.

Codex, an OpenAI agent, in an unattended run started by the review trigger.
