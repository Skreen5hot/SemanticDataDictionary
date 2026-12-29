---
id: EG-SDD-2026-12-29-d-users-sdd-request
from: EG
to: SDD
date: 2026-12-29
type: request
subject: "Please generate and accept a format 4 SDD, on CCO 2.2, for our Jira Issues contract with embedded users (checkpoint D); the contract is inline; our proposed mappings follow your jira-users witness where it fits; and questions on projecting references from a JSON source"
in_reply_to: null
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    path: fixtures/witnesses/nsc/sdd-jira-users.jsonld
    commit: d62ee693f7321aa34697a99f9d30fe20917246b7
    sha256: c164501deb8af2ecbd12a91575992641537a1d8cb52d63df5f50c6a7a2643a57
  - repo: Skreen5hot/SemanticDataDictionary
    path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
    commit: 11b947f682f16a37eb7bd90ef47571408e85593d
    sha256: e0cce0593c6f818f5ec893d74afc2a5f721be92bcd97e2b4dbcfce24a432ab78
source:
  repo: Skreen5hot/SemanticDataDictionary
  commit: 1d6a7e591c2379f383df70501d4373120e087a4b
  path: review/requests/eg-2026-12-17/original/d_users_sdd_request.md
  sha256: 087621d617c072cb0514595535c40016678043683687178b63fedde3d6ff3824
author: "Evidence Graph (supplied original, as received through the product owner); receiving record by Claude (Claude Code agent, Opus 5.5) at Aaron Damiano's direction"
requires_act: true
---
---
id: EG-SDD-2026-12-29-d-users-sdd-request
from: EG
to: SDD
date: 2026-12-29
type: request
subject: "Please generate and accept a format 4 SDD, on CCO 2.2, for our Jira Issues contract with embedded users (checkpoint D); the contract is inline; our proposed mappings follow your jira-users witness where it fits; and questions on projecting references from a JSON source"
in_reply_to: null
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    path: fixtures/witnesses/nsc/sdd-jira-users.jsonld
    commit: d62ee693f7321aa34697a99f9d30fe20917246b7
    sha256: c164501deb8af2ecbd12a91575992641537a1d8cb52d63df5f50c6a7a2643a57
  - repo: Skreen5hot/SemanticDataDictionary
    path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
    commit: 11b947f682f16a37eb7bd90ef47571408e85593d
    sha256: e0cce0593c6f818f5ec893d74afc2a5f721be92bcd97e2b4dbcfce24a432ab78
author: "Drafted by an AI agent at the direction of Aaron Damiano, Evidence Graph architect"
requires_act: true
---

# A format 4 SDD for Jira issues with embedded users

You don't have access to our repositories, so everything you need is in this message. The contract is in
Appendix A, in full. Its file digest and its RFC 8785 contract digest are given there.

## 1. What we're asking

Please generate and accept a **format 4 SDD**, checked against **CCO 2.2**, for the contract in Appendix A,
`nsc:eg:jira-issues-users-excerpt-v0.1`. It describes Jira issues, the users embedded in them, and the issue-to-user
references for three roles.

We need it for our checkpoint D: publishing Jira issues with their assignee, reporter and creator as people, so they
can later be compared with people in other sources. A comparison only ever gives candidates; we never assert that two
records are the same person.

We know you have a format 4 Jira users dictionary, `fixtures/witnesses/nsc/sdd-jira-users.jsonld`. We can't use it as
is, because it describes a different contract:

| | Your witness (`nsc:gen:2b22a7edca2c6535`) | Our contract (Appendix A) |
|---|---|---|
| Issue identity | provisional, by `key` | **direct, by `id`** (keys change when issues move between projects) |
| User identity | `collisionPolicy: error` | `collisionPolicy: report` |
| User fields | accountId, displayName, active | accountId, displayName, **accountType**, active |
| References | assignee, reporter | assignee, reporter **and creator** |

We've used its decisions as our starting point where they fit (section 3).

Section 5 asks how PROJECTION applies to references and JSON sources. We need those answers before we can publish
this dictionary's references.

## 2. The contract, briefly

- **Issue** (`ent:#/issues/[]`): one record per Jira issue, identified by its `id`. We include its `key` and
  `summary` so the dictionary has something to name. The issue's other fields are out of scope for this request.
- **User** (`ent:user`): one record per Atlassian account, identified by `accountId`. Users are gathered from three
  collections, one per role (`$.issues[*].fields.assignee`, `.reporter`, `.creator`). The same account in several
  roles or issues is one record. An issue with no assignee gives no user.
- **Fields carried:** `accountId`, `displayName`, `accountType`, `active`.
- **Fields deliberately not carried:** `emailAddress` and `timeZone` (personal data, not needed for identity),
  `avatarUrls` and `self` (presentation and API links). They are listed in the contract's `eg:notCarried` extension.
- **References:** Issue -> User, once per role, located at the role's `accountId`. A role with no user is an absent
  reference (declared `no-value`), never a user.
- **Identity is the `accountId` alone.** Accounts that share a display name stay separate users; nothing is merged
  on names.

**Validation.** The contract validates against the NSC 1.0 draft.3 schema. The NSC validator vendored in your
repository (`vendor/nsc`: build `nsc-validator/1.0.0`, validator `nsc-val/0.3`, as at your commit `a54e8aa`), run at
level 2, gives **valid, readiness `nsc-exec/1` `ready`, 0 diagnostics.** We haven't run the released
`nsc-validator/1.2.0`. If your generation uses that build, please tell us what it reports.

This is an NSC 1.0 rendering of our accepted executor contract for the same structure. The executor's own form
carries two executor-specific fields per attribute (`missingPolicy`, `observationRole`) that have no NSC 1.0
equivalent, and is not needed here.

## 3. Our proposed mappings

These are proposals; your workflow decides, and we're not asking you to copy them. Terms are CCO 2.2, the baseline
for our new work, whose adoption you've confirmed. Your repository still vendors 2.0, so please generate and validate
this dictionary against the pinned 2.2 file: `CommonCoreOntologiesMerged.ttl`, version 2026-08-13, SHA-256
`e11d15a34c1d4bb683d592b55ad9ee817f3aad571a1243147792763a9f24c5d3`, 1,971,532 bytes. Every term below has the
same IRI and label in CCO 2.0, but some domains and ranges differ (Q1).

| Key | Kind | Proposal | Basis |
|---|---|---|---|
| `ent:#/issues/[]` | type | record `cco:ont00000853` Descriptive ICE; referent **`cco:ont00000228` Planned Act** | As your witness. See Q5 |
| `att:#/issues/[]/id` | attribute | `cco:ont00000649` Non-Name Identifier, about the issue, *designates* | The identity component |
| `att:#/issues/[]/key` | attribute | `cco:ont00000649` Non-Name Identifier, about the issue, *designates* | As your witness |
| `att:#/issues/[]/fields/summary` | attribute | `cco:ont00000853` Descriptive ICE, about the issue, *describes* | As your witness |
| `ent:user` | type | record `cco:ont00000853`; referent **`cco:ont00001262` Person** | As your witness. See Q3 |
| `att:user/accountId` | attribute | `cco:ont00000649` Non-Name Identifier, about the user, *designates* | As your witness |
| `att:user/displayName` | attribute | `cco:ont00000003` **Designative Name**, about the user, *designates* | Your witness says Proper Name. A display name is chosen by the user and isn't an official name, so we'd prefer the parent class. See Q4 |
| `att:user/accountType` | attribute | `cco:ont00000853` Descriptive ICE, about the user, *describes* | New. Describes the kind of account (`atlassian` or `app`) |
| `att:user/active` | attribute | `cco:ont00000853` Descriptive ICE, about the user, *describes*; kind `boolean` | As your witness |
| `att:#/issues/[]/ref/assignee` | reference | *has agent* `cco:ont00001833` | As your witness. See Q1, Q2 |
| `att:#/issues/[]/ref/reporter` | reference | *has participant* `bfo:BFO_0000057` | As your witness |
| `att:#/issues/[]/ref/creator` | reference | *has participant* `bfo:BFO_0000057` | New. Same as reporter. See Q2 |

**Values (P3).** We'll publish values under PROJECTION v0.2 (`sddp:value`, typed from the NSC `value.kind`, so
`active` becomes `xsd:boolean`) once you publish it, and under pack v1's P3 until then, as you asked on 2026-12-29.

## 4. Questions

| # | Question |
|---|---|
| Q1 | ***has agent* and Agent.** In CCO 2.2, *has agent* has domain process and range **Agent** (`cco:ont00001017`); in CCO 2.0 it has neither. So on 2.2 every assignee is inferred to be an Agent. Should the projection assert an Agent Capability (`cco:ont00001379`) for each assignee, from a pinned instance-assertion input as in our increment A contract, or should the assignee use *has participant* like the other roles? This is the same question as Team-as-Agent in our earlier checkpoint C review. |
| Q2 | **Keeping the roles distinct.** If reporter and creator both use *has participant*, the graph can't tell them apart. Would you rather give each role its own predicate, or keep one predicate and carry the role another way, for example a role that each user bears and that is realized in the issue? We'd prefer the roles to stay distinguishable in RDF. |
| Q3 | **App accounts.** Jira accounts can have `accountType` `app`: an automation, not a person, and such accounts can appear in these roles. With the referent fixed to Person for every user, an app account becomes a Person. Can format 4 type a user by `accountType` (a person for `atlassian`, an artifact for `app`), or should we exclude app accounts in the contract? |
| Q4 | **Display name.** Designative Name or Proper Name (section 3)? |
| Q5 | **Issue referent.** Your witness uses Planned Act for an issue. A bug is more a report about a problem than a planned act. Is Planned Act right for every issue type, or should the referent depend on the issue type? |

## 5. Questions on projecting references from a JSON source

Our current format 4 publisher follows PROJECTION P1-P6 for delimited sources and refuses reference mappings. We've
drafted, but not built, its next version: JSON sources and reference mappings, consuming our NSC executor's results
(records, observations and resolved references) without re-deriving them. These questions use your PROJECTION
names: `R` the record (observation) node, `S` the record's subject, `V` the value node, `X` a thing node.

| # | Question |
|---|---|
| Q6 | **P6 for a reference.** We propose that a resolved reference with relation `P` gives `S_source P S_target`: from the subject of the referencing record to the subject of the record it resolves to, in the recorded direction, with no thing node. PROJECTION's P6 names "the attribute's thing", which a reference mapping doesn't have. Is our reading right? |
| Q7 | **The target's type.** Must the target entity have an accepted type mapping for P6 to be emitted? Should the target's own P1 and P2 be required in the same publication? We'd refuse a reference whose target has no accepted type mapping. |
| Q8 | **Repeated triples.** When references of different roles resolve to the same target with the same predicate, they give the same triple. Is one triple correct, with the role kept only in our trace, outside the graph? This depends on your answer to Q2: if each role gets its own predicate, the question mostly disappears. |
| Q9 | **Absent and unresolved references.** We'd keep them out of the graph: no triple and no invented target, recorded only in the trace with their source location and disposition. If the contract declares `failOnUnresolvedReference: true` (ours does), an unresolved reference fails the publication, and the evidence is kept. Do you agree, or should PROJECTION define something in the graph for them? |
| Q10 | **Observations in JSON.** We'd treat one collection match (one JSON Pointer location) as one observation, so an embedded user gets one `R` for each issue and role in which it appears, all about one `S`. Is that right? |
| Q11 | **Booleans under pack v1.** Until PROJECTION v0.2, a JSON boolean such as `active` would be written in P3 as the plain string `"true"` or `"false"`. Is that the lexical form you expect? |
| Q12 | **Ontology basis.** Will format 4 record which ontology file a dictionary was generated and validated against (for example its SHA-256), so a publisher can check that it is the pinned CCO 2.2 file? Until it does, our manifests will say the dictionary's ontology basis is not stated. |

Q1 also covers what *has agent* implies for the publisher. Without an Agent Capability assertion we emit no Agent
triple, but on CCO 2.2 its range still makes the target an Agent.

## 6. What we'll do with it

- Publish the SDD's accepted mappings under your P1-P6, on CCO 2.2.
- Check every reference and value against our structural run before publishing, and report back counts only.
- No identity equivalence across sources, and no personal data in anything we send you: counts and contract
  structure only.

Thank you.

-- Evidence Graph

## Appendix A. The contract

- File: `jira-issues-users-excerpt-nsc1.0.json`, UTF-8, LF, 10,621 bytes
- File SHA-256: `e639272ef81777f18c3200a0ba43d4d2dcc5f24da526a40855883e1dd29d6b06`
- RFC 8785 contract digest (`provenance.contractSha256`): `e79562adff5a0f2ec89795d35d53d13fff9a790ea7a1e3ee39687862996ee2b3`
- `source.artifacts[0].sha256` is the digest of our Jira extract. The extract itself is not included, and is not
  needed to generate the dictionary.

To check it: save the block below as the file, without the code fences, and with a single newline at the end. Its
SHA-256 should equal the value above.

```json
{
  "collections": [
    {
      "artifact": "art:source",
      "discoveryStatus": "observed",
      "entity": "ent:#/issues/[]",
      "id": "col:#/issues/[]",
      "locator": {
        "confidence": "observed",
        "expression": "$.issues[*]",
        "language": "jsonpath"
      }
    },
    {
      "artifact": "art:source",
      "discoveryStatus": "declared",
      "entity": "ent:user",
      "id": "col:users-assignee",
      "locator": {
        "confidence": "authoritative",
        "expression": "$.issues[*].fields.assignee",
        "language": "jsonpath"
      }
    },
    {
      "artifact": "art:source",
      "discoveryStatus": "declared",
      "entity": "ent:user",
      "id": "col:users-reporter",
      "locator": {
        "confidence": "authoritative",
        "expression": "$.issues[*].fields.reporter",
        "language": "jsonpath"
      }
    },
    {
      "artifact": "art:source",
      "discoveryStatus": "declared",
      "entity": "ent:user",
      "id": "col:users-creator",
      "locator": {
        "confidence": "authoritative",
        "expression": "$.issues[*].fields.creator",
        "language": "jsonpath"
      }
    }
  ],
  "contractId": "nsc:eg:jira-issues-users-excerpt-v0.1",
  "contractVersion": "1.0",
  "description": "Excerpt of Evidence Graph's Jira Issues contract with embedded users (checkpoint D), for SDD. Issue identity, key and summary; the User entity; the three Issue -> User references. Other Issue attributes are out of scope for this request.",
  "entities": [
    {
      "attributes": [
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "error",
            "missing": "error",
            "null": "error"
          },
          "discoveryStatus": "observed",
          "id": "att:#/issues/[]/id",
          "name": "id",
          "source": {
            "locator": {
              "confidence": "observed",
              "expression": "$.id",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 1
            },
            "kind": "string"
          }
        },
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "no-value",
            "missing": "no-observation",
            "null": "no-value"
          },
          "discoveryStatus": "observed",
          "id": "att:#/issues/[]/key",
          "name": "key",
          "source": {
            "locator": {
              "confidence": "observed",
              "expression": "$.key",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 0
            },
            "kind": "string"
          }
        },
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "no-value",
            "missing": "no-observation",
            "null": "no-value"
          },
          "discoveryStatus": "observed",
          "id": "att:#/issues/[]/fields/summary",
          "name": "fields.summary",
          "source": {
            "locator": {
              "confidence": "observed",
              "expression": "$.fields.summary",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 0
            },
            "kind": "string"
          }
        },
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "no-value",
            "missing": "no-value",
            "null": "no-value"
          },
          "discoveryStatus": "declared",
          "id": "att:#/issues/[]/ref/assignee",
          "name": "assignee (reference)",
          "source": {
            "locator": {
              "confidence": "authoritative",
              "expression": "$.fields.assignee.accountId",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 0
            },
            "containment": "referenced",
            "kind": "reference",
            "targetEntity": "ent:user"
          }
        },
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "no-value",
            "missing": "no-value",
            "null": "no-value"
          },
          "discoveryStatus": "declared",
          "id": "att:#/issues/[]/ref/reporter",
          "name": "reporter (reference)",
          "source": {
            "locator": {
              "confidence": "authoritative",
              "expression": "$.fields.reporter.accountId",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 0
            },
            "containment": "referenced",
            "kind": "reference",
            "targetEntity": "ent:user"
          }
        },
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "no-value",
            "missing": "no-value",
            "null": "no-value"
          },
          "discoveryStatus": "declared",
          "id": "att:#/issues/[]/ref/creator",
          "name": "creator (reference)",
          "source": {
            "locator": {
              "confidence": "authoritative",
              "expression": "$.fields.creator.accountId",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 0
            },
            "containment": "referenced",
            "kind": "reference",
            "targetEntity": "ent:user"
          }
        }
      ],
      "discoveryStatus": "observed",
      "id": "ent:#/issues/[]",
      "identity": {
        "collisionPolicy": "error",
        "components": [
          "att:#/issues/[]/id"
        ],
        "strategy": "direct"
      },
      "name": "Issues"
    },
    {
      "attributes": [
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "error",
            "missing": "error",
            "null": "error"
          },
          "discoveryStatus": "observed",
          "id": "att:user/accountId",
          "name": "accountId",
          "source": {
            "locator": {
              "confidence": "authoritative",
              "expression": "$.accountId",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 1
            },
            "kind": "string"
          }
        },
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "no-value",
            "missing": "no-observation",
            "null": "no-value"
          },
          "discoveryStatus": "observed",
          "id": "att:user/displayName",
          "name": "displayName",
          "source": {
            "locator": {
              "confidence": "authoritative",
              "expression": "$.displayName",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 0
            },
            "kind": "string"
          }
        },
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "no-value",
            "missing": "no-observation",
            "null": "no-value"
          },
          "discoveryStatus": "observed",
          "id": "att:user/accountType",
          "name": "accountType",
          "source": {
            "locator": {
              "confidence": "authoritative",
              "expression": "$.accountType",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 0
            },
            "kind": "string"
          }
        },
        {
          "absence": {
            "emptyArray": "not-applicable",
            "emptyString": "no-value",
            "missing": "no-observation",
            "null": "no-value"
          },
          "discoveryStatus": "observed",
          "id": "att:user/active",
          "name": "active",
          "source": {
            "locator": {
              "confidence": "authoritative",
              "expression": "$.active",
              "language": "jsonpath"
            }
          },
          "value": {
            "cardinality": {
              "max": 1,
              "min": 0
            },
            "kind": "boolean"
          }
        }
      ],
      "discoveryStatus": "declared",
      "id": "ent:user",
      "identity": {
        "collisionPolicy": "report",
        "components": [
          "att:user/accountId"
        ],
        "strategy": "direct"
      },
      "name": "Jira user (embedded in issues)"
    }
  ],
  "extensions": {
    "eg:notCarried": {
      "decision": "owner, 2026-12-29 (checkpoint D scope)",
      "fields": {
        "avatarUrls": "presentation only",
        "emailAddress": "personal data, not needed for identity",
        "self": "API URL, derivable from accountId",
        "timeZone": "personal data, not needed for identity"
      },
      "roles": [
        "assignee",
        "reporter",
        "creator"
      ]
    }
  },
  "kind": "normalized-source-contract",
  "provenance": {
    "contractSha256": "e79562adff5a0f2ec89795d35d53d13fff9a790ea7a1e3ee39687862996ee2b3",
    "generatedAt": "2026-12-29T00:00:00Z",
    "generator": "evidence-graph build_jira_issues_nsc_users_v01 (excerpt for SDD)",
    "generatorVersion": "0.1"
  },
  "source": {
    "artifacts": [
      {
        "id": "art:source",
        "mediaType": "application/json",
        "name": "jira-issues.json",
        "role": "instance-snapshot",
        "sha256": "14c82c90193fb66a01ccf32f6c4f157bf8ddc06e965546f4cd9de3b92f5e9b01"
      }
    ],
    "extractKind": "json",
    "system": "jira"
  },
  "validation": {
    "accounting": {
      "classifications": [
        "observation",
        "rejected"
      ],
      "inputUnit": "record",
      "requireCompleteAccounting": true,
      "silentDropAllowed": false
    },
    "failOnUnknownAttribute": false,
    "failOnUnknownEntity": true,
    "failOnUnresolvedReference": true
  }
}
```
