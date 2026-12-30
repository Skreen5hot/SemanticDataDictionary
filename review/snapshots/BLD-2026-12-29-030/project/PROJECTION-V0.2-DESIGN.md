# PROJECTION v0.2: design note (draft)

Status: **draft, for Codex's review.** This note sets out the design of PROJECTION v0.2, before its text is written.
The architect's direction and his answers to its open points are recorded in ARCH-2026-12-29-007
(`review/decisions/2026-12-29-ARCH-007-projection-v0-2-roles.md`), and R2's scope in ARCH-2026-12-29-008. Once the design is accepted, the builder writes
the v0.2 text from it. Codex reviews the text, and then it goes to Evidence Graph. Drafted by Claude, an agent, at the
direction of Aaron Damiano, architect, 2026-12-29.

## 1. Basis: the architect's direction of 2026-12-29

- **Roles.** If CCO has no specific role, the role is a generic role with the Jira label; that has been SDD's
  approach. An agent has a role of creator, realized in the Jira process.
- **No full graph.** SDD does not manifest a full graph for every fact. No separate act of creating or reporting
  is asserted.
- **A generic Agent.** An Agent can be a person, an organization, a system, and so on. Nothing SDD does needs to
  establish what type of agent.
- **Not blocked.** The design does not wait on Ontology-Template. Every term it uses is in SDD's term list. For its CCO
  terms, the comparison report shows no change from 2.0 to 2.2 in the fields it compares; BFO is pinned separately
  (section 7).

## 2. What v0.2 adds to v0.1

PROJECTION v0.1 (pack v1) covers delimited sources and attribute mappings, in P1 to P6. v0.2 keeps P1, P2, P4, P5 and
P6 as they are, and makes three changes. P6 stays the rule for attribute mappings: `S P X` for an attribute mapping
whose relation is not null, with no default relation when it is null. R1 and R2 below are for reference mappings
only, and do not replace it.

1. **Values (P3)** are carried by `sddp:value`, typed from the NSC kind, as SDD's answer on the controls promised.
2. **References** get their own statements, R1 and R2. v0.1 had no rule for a reference mapping.
3. **JSON sources** are read as the executor reports them: records, observations and resolved references, never
   derived again.

## 3. Values: P3 in v0.2

For each attribute mapping owned by the record's type whose value is present:

- `V sddp:value "<value>"^^<datatype>`. The datatype comes from the NSC kind, and only when the executor accepted the
  value as that kind:
  - `integer` gives `xsd:integer`, `decimal` gives `xsd:decimal`, and `boolean` gives `xsd:boolean`;
  - any other value stays a plain `xsd:string`, as read;
  - a JSON boolean is written `"true"` or `"false"`.
- `V sddp:inRecord R`, as in v0.1.
- `V rdf:type <iceClass>`, when `iceClass` is not null.

`sddp:value` and `sddp:inRecord` are declared in v0.2 as data and object properties of the projection, with no
domain. `sddp:value` replaces *has text value* (`cco:ont00001765`), which CCO 2.2 deprecates.

## 4. References: R1 and R2

For each resolved reference of a reference mapping `M`, from a source record with subject `Ss` to a target record
with subject `St`:

| # | Statement | Meaning |
|---|---|---|
| R1 | `Ss <M.relation> St` | The relation the dictionary records, in its recorded direction. It applies to every reference mapping. For the Jira roles it is *has participant* (`bfo:BFO_0000057`), from the work to the Agent |
| R2 | only when `M.relation` is *has participant*: a role node `Ro`: `Ro rdf:type bfo:BFO_0000023` (*role*); `Ro rdfs:label "<M.source.name>"`; `St bfo:BFO_0000196 Ro` (*bearer of*); and `Ro bfo:BFO_0000054 Ss` (*has realization*) | The target bears a generic role with the source field's label, realized in the source record's subject, the process it participates in. For the Jira roles that is the work the issue tracks |

- **Where R2 applies (ARCH-2026-12-29-008).** R2 applies to every reference mapping whose relation is *has
  participant* (`bfo:BFO_0000057`), with no further ruling. Today those are the issue's assignee, reporter and creator
  in Evidence Graph's contract. A later field mapped the same way, such as watchers, comment authors or an approver,
  gets its role node too. A reference mapping with any other relation gets R1 only. For example, `att:team/lead` in
  `fixtures/witnesses/nsc/sdd-two-entities.jsonld`, mapped with *has affiliate* to an Organization, gets no role
  node. R2's applicability comes only from the mapping's relation, never from a reference's existence or its label.
- **The label.** The role's label is the reference mapping's `source.name`, the contract's attribute name for the
  source field, as written. In Evidence Graph's contract that is, for example, `"assignee (reference)"`. It is a plain literal.
- **The process.** `Ss` is the source record's subject, which *has participant*'s domain makes a process. For the
  Jira roles it is the issue's referent, the work the issue tracks (Planned Act, ARCH-2026-12-29-004 D4). No other
  process node is made.
- **Generic roles only.** R2's role node is always typed with the generic role. Format 4's reference mapping has no
  field that names a specific role class, so choosing a specific CCO role is outside v0.2's scope. A publisher never
  takes a role class from the label or from the rationale. No CCO 2.2 role fits assignee, reporter or creator.
- **One role node per reference.** The node belongs to one source record and one reference mapping. It is never
  shared between records, and never merged.
- **What stays distinct.** Two roles of one user in one issue, such as reporter and creator, give one R1 triple but
  two role nodes with different labels. The roles stay distinct in RDF (Evidence Graph's Q2), with no act nodes.
- **R1 and R2 are both asserted.** R2 means that the Agent takes part in the work by bearing that role. The term
  list's axioms do not derive R1's *has participant* from R2, and v0.2 adds no axiom to make them do so. So R1 is
  asserted in its own right, under ARCH-007, and R2 carries the role.
- **The target's type.** `St` is typed by the target's type mapping (P2). For the Jira user that is Agent
  (`cco:ont00001017`). No narrower type is asserted.

## 5. Evidence Graph's Q6 to Q11

| # | v0.2 |
|---|---|
| Q6 | **Yes (R1).** A resolved reference gives `Ss P St`, with no thing node, from the referencing record's subject to the target record's subject. A reference mapped with *has participant*, such as the assignee, reporter and creator, also gives its role node (R2). |
| Q7 | **Yes, both.** A reference whose target entity has no accepted type mapping is refused. The target's own P1 and P2 are required in the same publication. |
| Q8 | **One R1 triple; the roles are in R2.** References of different roles to the same target give one R1 triple, and one role node each. No role is lost from the graph. |
| Q9 | **Kept out of the graph.** An absent or unresolved reference gives no triple and no role node. It is recorded only in the trace, with its location and disposition. Under `failOnUnresolvedReference: true`, an unresolved reference fails the publication, and the evidence is kept. |
| Q10 | **One `R` for each observation**, as Evidence Graph proposes. An embedded user gets one `R` for each issue and role it appears in. Each `R` carries its own values (P3) and is about the subject of the NSC record the executor merged it into, so all of them are about one `S`. That identity is the executor's, from the identity key; the projection infers none. |
| Q11 | **Typed in v0.2:** `xsd:boolean`, when the executor accepted the value as `boolean` (section 3). Under pack v1's P3, `"true"` or `"false"` as a plain string. |

## 6. The architect's rulings (ARCH-2026-12-29-007)

- **D1. "The Jira process"** is the issue's referent, the work the issue tracks (section 4).
- **D2. The role label** is the reference mapping's `source.name`, as written (section 4).
- **D3. Changes to earlier rulings, and to what SDD told Evidence Graph.** ARCH-007 records them:
  - **ARCH-005, A2 and C1.** The reporter and creator are mapped, with *has participant* and R2, like the assignee.
    No creating act or act of reporting is defined, and no Agent is asserted as the agent of one.
  - **ARCH-005, A4 and C2, and ARCH-006, point 3.** There is no narrower typing rule. No Person, Organization or
    executing-system class is asserted from `accountType`, and every account's referent stays Agent. `accountType`
    stays a describing attribute (A5).
  - **SDD's accounts reply** (`SDD-EG-2026-12-29-d-agents-answer`). It told Evidence Graph that PROJECTION v0.2 would
    define the acts of creating and reporting and carry the typing rule. The v0.2 cover message says that neither is
    in v0.2, and why.
- **D4. Observations in JSON (Q10):** one `R` for each observation (section 5).
- **R2's scope (ARCH-2026-12-29-008):** every reference mapping whose relation is *has participant*, labelled from
  the source field, with no further ruling (section 4).

## 7. Terms used

All are in SDD's term list and permitted. For the two CCO terms, the comparison report shows no change from 2.0 to
2.2 in the fields it compares: labels, named superclasses, named domains and ranges, deprecation and named
disjointness. It does not compare definitions or other axioms. The BFO terms are pinned separately.

- *role* (`bfo:BFO_0000023`);
- *bearer of* (`bfo:BFO_0000196`), whose range is specifically dependent continuant;
- *has realization* (`bfo:BFO_0000054`), from realizable entity to process;
- *has participant* (`bfo:BFO_0000057`);
- *is about* (`cco:ont00001808`);
- Agent (`cco:ont00001017`).

`rdfs:label` is added to the prefixes.
