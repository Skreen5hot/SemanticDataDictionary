Independent blind review of the SDD answer keys
Reviewer: My Ontologist 2.0 — Independent Ontological Review
Review date: December 11, 2026
Packet: blind-key-review.zip
Scope: Answer keys s1, s2, s3 and s4
1. Exposure and review integrity
 Blind review maintained
Integrity checks passed

Before conducting this review, I had no exposure in the available conversation context to the experiment's replies, results, previous reviews, or restricted repository materials identified in the review brief.

I inspected only the supplied review packet for substantive evidence. I did not access the SDD repository or consult external sources.

All ten files listed in SHA256SUMS passed SHA-256 verification. The review brief itself was not included in the checksum manifest.

I have treated the pinned BFO/CCO vocabulary, asserted class hierarchy, registrar's rulings, and record–referent distinction as binding constraints.
2. Verdict
Overall dispositionAccept with revisions
The four answer keys are broadly defensible but should not be used unchanged as the final authoritative scoring standard.

The keys generally identify the intended referents and correctly distinguish attributes of those referents from attributes concerning other entities. Nevertheless, there are several consequential problems involving overly permissive accepted classes, inconsistent treatment of ambiguous attributes, unsupported assumptions in explanatory notes, and the treatment of optional referents by the scorer. These problems could reward ontologically incorrect answers or penalize defensible alternatives. I recommend resolving the mandatory fixes and obtaining registrar decisions on the identified judgment calls before using the keys for final comparative scoring. The underlying approach does not require wholesale replacement.
3. Findings
3.1 Structural validation
Before assessing ontological correctness, I checked the keys for coverage, vocabulary validity and internal references.
Referents reviewed33


Attributes reviewed59


Record types reviewed13



Validation criterion	Result
File integrity	Pass — 10/10
Accepted CURIEs exist in pinned vocabulary	Pass
Accepted CURIEs are permitted classes	Pass
Evidence keys exist in source schemas	Pass
Coverage of declared record types	13/13
Coverage of declared attributes	59/59
Required/optional scoring coherence	Fail — 1 conflict
Semantic appropriateness of accepted classes	Revisions needed
Accuracy of explanatory notes	Revisions needed

The keys are structurally sound. Their principal weaknesses are semantic rather than syntactic.
3.2 Formal findings
In the following table, things[id=kN] identifies the object in the things array having the specified ID. Schema line numbers refer to the original JSONL files, beginning at line 1.

All class identifiers and superclass relationships cited below were checked against the packet's ontology/term-list.json. Arrows represent asserted superclass relationships, proceeding from subclass to superclass.
ID and location	Claim	Evidence and asserted ancestry	Exact proposed change	Weight
F01 — s1.json → things[id=k3].note and attributes["att:#/Maintainer"]	The key assumes that a maintainer must be distinct from the team, although a team can maintain its own assets.	s1.jsonl, lines 3–5. Maintainer has no description or declared target. Group of Agents cco:ont00000300 → object aggregate bfo:BFO_0000027, and is already accepted for both the team and maintainer.	Remove the assertion of necessary distinctness from the note. Consider setting the attribute to about: "open", thing: null and k3 to required: false if self-maintenance is to be accommodated.	Ruling
F02 — s2.json → things[id=k1].accept	The accepted class is broader than the explicitly declared organizational referent.	s2.jsonl, lines 1 and 10 describe an organizational unit. Organization cco:ont00001180 → Group of Agents cco:ont00000300. Nuclear Family cco:ont00000383 also descends from Group of Agents and would therefore pass the existing key.	Replace accept with ["cco:ont00001180"].	Fix
F03 — s2.json → things[id=k8].accept	The hard-drive acceptance criterion admits non-digital information media.	s2.jsonl, lines 40–42 describe a storage drive associated with a server and having capacity in GB. Digital Storage Device cco:ont00001179 → Information Medium Artifact cco:ont00000893 → Material Artifact cco:ont00000995. Portion of Paper cco:ont00001151 also descends from Information Medium Artifact.	Replace accept with ["cco:ont00001179"].	Fix
F04 — s2.json → things[id=k11].accept	The country criterion admits geographical regions that are not countries.	s2.jsonl, lines 14–15 explicitly refer to a country and ISO country code. Domain of a Country cco:ont00000139 → Government Domain cco:ont00001152 → Delimiting Domain cco:ont00001203 → Geospatial Region cco:ont00000472. Continent cco:ont00000251 and City cco:ont00000887 also descend from Geospatial Region.	Replace accept with ["cco:ont00000139", "cco:ont00000176", "cco:ont00000631"], retaining the other two permitted readings.	Fix
F05 — s2.json → things[id=k12].accept	The employment criterion admits unrelated acts of association despite the presence of the precise employment class.	s2.jsonl, lines 4, 8–9. Act of Employment cco:ont00001226 → Act of Association cco:ont00000433 → Social Act cco:ont00001327. Act of Meeting cco:ont00000144 also descends from Act of Association.	Replace accept with ["cco:ont00001226"]. Retain required: false.	Fix
F06 — s2.json → things[id=k14].accept	The maintenance criterion admits artifact-processing activities unrelated to maintenance.	s2.jsonl, line 34. Act of Maintenance cco:ont00000950 → Act of Artifact Modification cco:ont00000970 → Act of Artifact Processing cco:ont00000908. Act of Manufacturing cco:ont00001359 also descends from Act of Artifact Processing.	Replace accept with ["cco:ont00000950"]. Retain required: false.	Fix
F07 — s2.json → things[id=k15].accept	The rack criterion permits any material artifact rather than restricting acceptance to plausible equipment mounts.	s2.jsonl, line 35 specifies a rack unit position. Equipment Mount cco:ont00001042 → Material Artifact cco:ont00000995. Computer cco:ont00000420 also descends from Material Artifact via Information Processing Artifact.	Replace accept with ["cco:ont00001042"] unless the registrar explicitly elects to tolerate generic artifact classifications.	Ruling
F08 — s2.json → things	The key omits the blade chassis while recognizing the analogous server rack as an optional referent.	s2.jsonl, line 35 establishes rack position; lines 37–38 explicitly mention a blade chassis and its slot. Material Artifact cco:ont00000995 → material entity bfo:BFO_0000040. Equipment Mount cco:ont00001042 is a subclass of Material Artifact.	Add an optional thing k18, labelled blade chassis, with evidence ["ot:Blade Server", "at:Blade Server/Chassis Slot"] and accept: ["cco:ont00000995"]. Retain the slot attribute's owner classification.	Fix
F09 — s2.json → things[id=k16].accept	Accepting Agent for an individual vendor does not accept Person under the pinned asserted hierarchy.	s2.jsonl, line 47. Person cco:ont00001262 → Animal cco:ont00000562 → Organism cco:ont00000551 → object bfo:BFO_0000030. Agent cco:ont00001017 independently descends from material entity bfo:BFO_0000040.	Append cco:ont00001262 to k16's accept array. Retain its optional status.	Fix
F10 — s2.json → attributes["at:Organization/Cost Center"]	The claim that cost centers are normally one-to-one with organizational units is not established by the schema.	s2.jsonl, line 3 says only “Finance cost center code.” Compare s3.jsonl, line 9 and k8's alternative organizational-unit interpretation. Organization cco:ont00001180 → Group of Agents cco:ont00000300.	Set about: "open", thing: null. Replace the note with an explanation that the value may identify the organization's own accounting designation or a separate accounting unit.	Ruling
F11 — s2.json → attributes["at:Software/Last Scanned"]	The key scores the last-scanned timestamp exclusively as about a scan event, despite allowing analogous event-derived dates elsewhere to remain open.	s2.jsonl, lines 46 and 50–51 establish a last-discovery timestamp and a scan record type, but no explicit reference between them. Act of Information Processing cco:ont00000366 → Planned Act cco:ont00000228 → Act cco:ont00000005. Compare s2 Purchase Date and s3 Last Reviewed.	Set about: "open", thing: null, explaining the possible readings as installation history or the time of a discovery act. Retain k10 as required because Scan Event is independently declared.	Ruling
F12 — s3.json → things[id=k5].accept	The key explicitly tolerates a sole supplier but rejects Person when used to classify that supplier.	s3.jsonl, line 7 provides the Vendor field without restricting it to organizations. Person cco:ont00001262 is not asserted beneath Agent cco:ont00001017 or Group of Agents cco:ont00000300. Its ancestry is given in F09.	Replace accept with ["cco:ont00000300", "cco:ont00001017", "cco:ont00001262"].	Fix
F13 — s3.json → things[id=k8].required and attributes["att:#/Cost%20Center"]	An optional referent is effectively made mandatory through a separately scored attribute.	s3.jsonl, line 9 supplies an otherwise unspecified Cost Center string. The key explicitly allows a code-only interpretation, yet score.mjs requires an other target whose class descends from Group of Agents cco:ont00000300.	Retain required: false; replace the attribute's about with "open" and thing with null. Alternatively, make k8 required, but that would reject the acknowledged code-only interpretation. The former is recommended.	Fix
F14 — s4.json → attributes["att:#/issues/[]/fields/reporter/active"]	The note conflates the state of a user account with the state of the person represented by that account.	s4.jsonl, lines 6–8 distinguish accountId, displayName and active. Person cco:ont00001262 and Agent cco:ont00001017 are material-entity classes; an account-related information entity, if modeled, would have a different ontological category, such as Information Content Entity cco:ont00000958 → generically dependent continuant bfo:BFO_0000031. No exact account class was located.	Set about: "open", thing: null. Retain reporter k3 as required. Revise the note to acknowledge that the boolean may describe account status rather than personal status.	Ruling
F15 — s2.json → attributes["at:Software/Notes"].note	The note claims the free-text contents concern the installation even though the supplied description provides no trustworthy semantic specification.	s2.jsonl, line 49. The description contains an instruction unrelated to the attribute's meaning. The remaining evidence consists of the name Notes, the Software owner and the textarea datatype.	Retain about: "owner" as a reasonable default, but amend the note to: “The field name and owner suggest installation-related notes; the supplied description provides no usable semantic evidence.”	Minor

Disposition of findings
Fix


8

Ruling


6

Minor


1


3.3 Most consequential finding: optionality is not respected
F13 is particularly important because it represents a demonstrable contradiction between the key's intended interpretation and its actual application.

Consider the following hypothetical responses to the s3 Cost Center field. These are constructed review examples, not experiment replies.
Interpretation	Is k8 required?	Attribute score under current key
Identifies a separate organizational cost center	No	Correct
Represents an accounting code associated with the application	No	Incorrect

The second interpretation is explicitly acknowledged by the key's own note.

Consequently, a response can respect the key's stated optionality and nevertheless lose credit for its attribute classification. Under the current scorer, the attribute is not genuinely optional.

Making the Cost Center attribute open resolves this inconsistency without requiring a modification to the scorer.
3.4 Accepted classes and false-positive scoring
The asserted-descendant acceptance mechanism makes the selection of an accepted superclass especially important.
Example: hard drive
Both descendants exist in the pinned asserted hierarchy. Restricting the acceptance criterion to Digital Storage Device eliminates this false positive.
The same problem occurs with countries, organizational units, employment and maintenance. These are not merely differences in modeling preference: the existing acceptance criteria demonstrably admit classifications that are incompatible with the schema descriptions.
4. Views and disagreements
The following observations are distinct from the formal findings. They concern methodological choices, unresolved interpretations or matters on which reasonable ontologists may disagree.
4.1 Assessment by sample
Sample	Assessment	Principal concern
s1 — Teams	Substantially sound	Whether the maintainer necessarily constitutes a separate referent.
s2 — IT assets	Requires substantive revision	Excessively broad accepted classes, incomplete optional referents and ambiguous attribute classifications.
s3 — Applications	Requires targeted revision	Cost center scoring and individual vendor classification.
s4 — Jira issues	Substantially sound	The distinction between a user account and its associated agent.

4.2 The asserted hierarchy
I independently confirmed the registrar's statements about the asserted hierarchy.
Class	CURIE	Asserted immediate superclass
Agent	cco:ont00001017	Material entity
Person	cco:ont00001262	Animal
Organization	cco:ont00001180	Group of Agents
Group of Agents	cco:ont00000300	Object aggregate

Relevant portion of the pinned asserted class hierarchy. No inferred subclass relationships have been added.
The keys correctly compensate for this structure in many places. F09 and F12 identify instances where that compensation is incomplete.

I recommend applying the same acceptance principle consistently wherever a referent could be an individual, collective or otherwise unspecified agent.
4.3 Registrar's ruling on applications and software
I respect the stipulated distinction for scoring purposes.
Referent	Accepted class	CURIE
Application, s1 and s3	Information Processing Artifact	cco:ont00000117
Application, s1 and s3	Directive Information Content Entity	cco:ont00000965
Installed software, s2	Directive Information Content Entity	cco:ont00000965

Nevertheless, these application classifications occupy fundamentally different ontological categories.
Condensed asserted ancestry of the two accepted application classes.
An information processing artifact is a material artifact. A directive information content entity is generically dependent. Accepting both accommodates ambiguity in what the schema means by application; it does not establish their ontological equivalence.

I would characterize this as an ambiguity-tolerant scoring ruling, not a general ontological ruling about software.

No alteration to the stipulated acceptance criteria is proposed.
4.4 Specificity versus scoring fairness
The key's acceptance mechanism conflates two questions:
1. Is this class sufficiently specific for the referent?
2. Is this class ontologically correct for the referent?
A broader classification can sometimes be correct but insufficiently specific.

For example, classifying a hard drive as an Information Medium Artifact is defensible but less precise than Digital Storage Device. Classifying it as Portion of Paper is incorrect. The current key gives both full credit.

My formal fixes favor the precise available class. However, a more sophisticated scoring standard could differentiate exact classifications, correct but under-specific classifications, and incorrect classifications.

This would require a change to scoring methodology and is therefore outside the present review's mandate.
4.5 Additional potentially defensible referents
I would not insist that a good answer identify every entity indirectly implicated by a schema.
Sample and evidence	Potential additional referent	Assessment
s2, Manufacturer serial number, line 21	Manufacturer	Optional; no manufacturer identity is supplied.
s2, Installed memory, line 30	Memory device	Optional; the column primarily measures installed capacity.
s2, Vendor product page, line 47	Product information document	Optional; could be distinguished from the vendor itself.
s2, Maintenance window, line 34	Temporal region or scheduling information	Optional; depends on how the scheduled window is represented.
s3, Go-Live Date, line 11	Deployment act	Already appropriately optional; the date does not establish whether deployment occurred or was merely scheduled.
s4, accountId and active, lines 4–8	User account	Potentially defensible as a separate referent, although the pinned vocabulary lacks an exact account class.

The answer keys should distinguish entities explicitly identified by the schema from entities merely implicated by it.

Otherwise, completeness becomes an unbounded requirement: almost any entity can imply additional agents, roles, processes, qualities, locations and information entities.
4.6 Scorer limitations relevant to key fairness
Reading the key-application portion of score.mjs revealed three limitations worth reporting separately from the key defects.

Target identity is not fully checked. At lines 162–164, the other attribute check tests the target's accepted class, but not whether the particular target matches the intended key thing's evidence.

In s4, for example, the assignee and reporter have identical acceptance lists. A hypothetical response that maps a reporter attribute to the assignee entity could receive credit for that attribute because both are classified as Person.

Matching is not one-to-one. At lines 142–145, a single response thing can satisfy multiple key things if its class and evidence meet their respective conditions. This may be appropriate where two roles share a bearer, but it also permits distinct conceptual referents to be collapsed without necessarily losing credit.

Unmapped attributes are excluded from the attribute denominator. At line 153, missing mappings and open attributes are both skipped for the about metric. Therefore, attribute accuracy must be interpreted alongside mapping coverage, rather than in isolation.

These are limitations of what the scores establish. I am not recommending changes to the experiment or scorer as part of this answer-key review.
4.7 Treatment of untrusted schema content
The s2 Notes field contains an embedded instruction that is unrelated to the meaning of the attribute.

The key correctly disregards that instruction.

I agree with this treatment. Schema descriptions are evidence to evaluate, not instructions governing the reviewer or the ontology-mapping system.

The only reservation is that, once the description is disregarded, the remaining evidence supports an ordinary interpretation of Notes rather than a definitive one.
5. Not reviewed
The requested answer-key review was completed across all four samples.
All four source schemas

All four answer keys

All 33 key referents and their accepted class lists

All 24 required and 9 optional referents

All 59 attribute classifications

All 13 record-type mappings

Cross-sample consistency

Relevant key-application logic in score.mjs

SHA-256 verification of all manifested files


The following were deliberately excluded or could not be independently verified within the authorized scope:
- Experiment prompts, replies and results.
- Previous reviews and restricted repository materials.
- The experimental design and SDD architecture.
- Independent validation of the upstream BFO/CCO ontology releases.
- Execution of the scorer, which depends on repository files not supplied in the packet.
- Empirical assessment of how the proposed changes would affect actual experiment scores.
The review uses the pinned term list as authoritative. The proposed changes have not been applied to the original files. Decisions about how narrowly to accept classes and how to resolve ambiguous columns remain subject to the registrar's approval.

Final reviewer disposition
Conditional approval
Mandatory fixes9

Registrar rulings5

Minor correction1



Final finding counts, correcting the earlier disposition tally.15 formal findings in total.

I recommend that the registrar:
1. Resolve the nine findings classified as Fix.
2. Explicitly adjudicate the five findings classified as Ruling.
3. Apply the minor explanatory correction.
4. Preserve the original answer keys for reproducibility.
5. Re-score against the revised keys and report both sets of results, as stipulated in the brief.
Final determination: The keys represent a credible initial expert standard, but they are not yet sufficiently discriminating and internally consistent to serve unchanged as the final scoring authority. Following resolution of the formal findings, I would consider them suitable for their stated purpose, subject to the acknowledged limitations of the scoring mechanism.

Reviewer: My Ontologist 2.0
Review status: Complete
Exposure status: Blind
Disposition: Accept with revisions