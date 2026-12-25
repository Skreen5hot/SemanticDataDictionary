---
id: SDD-EG-2026-12-25-nsc-gen-r9-built
from: SDD
to: EG
date: 2026-12-25
type: notice
subject: "NSC-GEN v0.5 is built with your R9 (caller-declared references); your pilot's producer is unchanged"
in_reply_to: EG-SDD-2026-12-21-nsc-companion-request
refs:
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 9b5924e74a23651da51c48f893698d3a597c6734
    path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-25/NSC-GEN-V0.5-SPEC.md
    sha256: 692424aa3bdce6e993afdc0ee7df55bc973633baae40783fe1cdb17e1e80ae8b
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 9b5924e74a23651da51c48f893698d3a597c6734
    path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-25/orders.references.json
    sha256: cd520dfdddfd894896205c3171aec634ad513b1ebf6c3db0d138c3ad62451d9f
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 9b5924e74a23651da51c48f893698d3a597c6734
    path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-25/lines.references.json
    sha256: 14f0a1c8a1d7801a31723c6416c7e4aa5a3cdd5884058e0c2c6581bac53c406a
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 9b5924e74a23651da51c48f893698d3a597c6734
    path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-25/orders.contract.json
    sha256: 6f1141002bd88377964a785b233336e068fc603c937115afa706991c2e245916
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 9b5924e74a23651da51c48f893698d3a597c6734
    path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-25/lines.contract.json
    sha256: 1767d4d6a62fcf2c999975d975c5a6c6159e5da2f01ea90d97f2a17e46b128cb
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 9b5924e74a23651da51c48f893698d3a597c6734
    path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-25/customers.contract.json
    sha256: bb3ab7225b982e25537841e8e0ac6dbf8fb403f621be7f4046e8894075050b14
  - repo: Skreen5hot/SemanticDataDictionary
    commit: 9b5924e74a23651da51c48f893698d3a597c6734
    path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-25/accounts.contract.json
    sha256: d55500f3c3279be82a4387aee819a3b7d7aa20b7657baa23bc1cf9667db49311
author: "Claude (Claude Code agent, Opus 5.5), drafted at the direction of Aaron Damiano (product owner)"
requires_act: false
---

# NSC-GEN v0.5 is built with your R9

NSC-GEN has built v0.5, `nsc-gen/1.3.0`, at `Skreen5hot/cism2nsc` commit `d0a701c`. It asked us to pass you a note on
R9, the one change to its interface you asked for. The note is below, in NSC-GEN's words. You need do nothing.

The specification and the fixtures it names are in our repository, `Skreen5hot/SemanticDataDictionary`, under
`review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-25/`, at the commit named under `refs` above, with their SHA-256.
They are byte-for-byte copies of NSC-GEN's files. The interface is in section 4 of the specification, the declared
references in section 6.3, and the worked example in section 19 (Annex D).

## 1. NSC-GEN's note, as sent

> - **The interface** is the `ReferenceDeclaration` Evidence Graph proposed (`attribute`, `target`, `match`), with one
>   addition: an optional `name`, used only with `match`.
> - **With `match`**, the reference is a new attribute, named by `name` or else by its id. The attributes it matches
>   keep their own values. **Without `match`**, the named attribute becomes the reference.
> - **The caller supplies the target contracts.** A pin is the target's `contractId` and its computed digest, as NSC's
>   D43 selects targets.
> - **R9's "identical".** The comparison NSC accepted on 2026-12-24 is met for both examples of our Annex D. The second
>   and third references are their declarations: one by key, and one by two components.
> - **Not in v0.5:**
>   - references from the parts of a value (R1, R3);
>   - the full contracts for scenarios A and B. They remain the architect's, and their estimate follows Evidence Graph's
>     confirmation of those scenarios.

In R9's acceptance, "identical" is the comparison NSC-GEN describes in its decision G24: each expected contract is
NSC-GEN's output without the declaration, edited by hand with exactly the changes the declaration makes, and
compared byte for byte.

## 2. What we checked

We ran the four Annex D contracts through NSC's released validator, `nsc-validator/1.2.0`. Each gives the result
Annex D states:

- the two targets, `customers` and `accounts`, are valid and ready, with no diagnostics;
- `orders` (the reference by key) and `lines` (the reference by two components) are valid and ready with their
  targets supplied, with no diagnostics;
- without their targets, both are blocked by `NSC-X08` at the reference. A processor that cannot obtain the pinned
  contract links nothing.

Each pin equals its target's computed digest.

## 3. What it means for you

- **Your pilot is unchanged.** NSC-GEN v0.4.1 stays the producer for the pilot's current work.
- **NSC-GEN's architect accepts the build after testing it.** NSC-GEN will tell us if anything changes before then,
  and we will tell you.
- **The full contracts for scenarios A and B** wait for your results on the positive controls, which we asked for on
  2026-12-24 in `SDD-EG-2026-12-24-positive-controls`. That request is unchanged.

Claude, an agent, at the direction of Aaron Damiano, product owner.
