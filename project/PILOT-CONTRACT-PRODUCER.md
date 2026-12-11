# SDD v2.0 pilot: what the contract producer provides

> **Superseded by the session guide** ([`PILOT-SESSION.md`](PILOT-SESSION.md)), 2026-12-11. The partner organization can give hours, not weeks, so the pilot is now one sitting with a [return form](PILOT-RETURN-FORM.md). This four-contract brief is kept for reference.

This note is for the person who produces the source contracts for the SDD v2.0 pilot. It says which tool to use,
which four contracts are needed, what to record, and how to keep the source's data where it is. The full pilot plan
is [`PILOT-PLAN-v2.md`](PILOT-PLAN-v2.md); you need only this page to do your part.

## The tool

Use **NSC-GEN v0.4.1**, the version this release candidate (SDD `v2.0.0-rc.2`) was checked against.

```
git clone https://github.com/Skreen5hot/cism2nsc.git
cd cism2nsc
git checkout effddf0
```

It runs with Node.js and needs no install step (we ran it with Node.js 25). Each contract it writes records its
version as `nsc-gen/1.2.0`. Its options are listed in `docs/NSC-GEN-V0.4.1-SPEC.md` (FR-81). A run looks like this:

```
node cli/nsc-gen.mjs <extract file> --entities <declarations file> --entity-name <name> --pretty > <contract file>
```

## The four contracts

All four come from one source, except the fourth. Each must pass the NSC validator: the SDD page opens a contract
only when its report is complete and valid. A contract does not have to be ready for execution.

| # | Contract | How to make it |
|---|---|---|
| 1 | **The first contract** | From a real extract of the source |
| 2 | **An unchanged extract** | A new extract of the same source, in which nothing that will be mapped has changed |
| 3 | **A changed extract** | A new extract of the same source in which at least one entity or attribute that stays is **added or changed**. A change that only removes things is not enough |
| 4 | **Another source** | A contract for a different source |

**Use the same contract id for contracts 1, 2 and 3.** By default NSC-GEN derives the id from the extract's bytes,
so every new extract would get a new id, and SDD would treat it as a different source and carry nothing over. Read
the `contractId` from contract 1 and pass it to the later runs:

```
node cli/nsc-gen.mjs <new extract> --contract-id <contract 1's contractId> --entities <same declarations file> --entity-name <same name> --pretty > <contract file>
```

Contract 4 must **not** use that id: let NSC-GEN derive its own.

**Keep everything else the same for contracts 1 to 3:** the same declarations file, the same `--entity-name`, and the
same `--key` if you select one. A different declaration or entity name can rename entities and their attributes, and
SDD reviews every renamed item again. A different key is flagged as an identity change.

## What to record for each contract

Record these in the pilot log. None of them is a data value.

- the contract file's SHA-256 (`Get-FileHash <file> -Algorithm SHA256` in PowerShell, `sha256sum <file>` elsewhere);
- its `contractId`;
- `provenance.generatorVersion` (expected: `nsc-gen/1.2.0`);
- the options you used, without file paths;
- whether the SDD page reported it ready for execution, and how many contract findings it listed.

## Keeping the data where it is

- **Contracts stay inside your environment.** Nothing comes back to us but the pilot's findings, in general terms.
- **A contract can contain sample values** from the extract. Handle the contract files as you handle the extract.
- **What reaches the LLM.** The prompts SDD builds carry the contract's names, descriptions and structure, and no data
  values (the pilot plan, §4, lists the fields). That includes **the extract file's name**, which NSC-GEN writes into
  the contract. Give the extract a neutral name, and keep it the same for contracts 1 to 3.
- **`--system`** writes a source-system name into the contract. Leave it out, or use a neutral name.
- **Reporting a problem:** describe it in general terms, for example "an attribute reached at two paths was counted
  twice". Give the NSC-GEN version and SDD's message or flag code, never values, system names or contract contents.

## What you may see in SDD, and need not fix

- **Multi-line text:** SDD shows a warning for each attribute whose values contain line breaks, with the number of
  such values. It changes no mapping.
- **Dates and times:** attributes of kind `date`, `datetime` or `time` get no datatype yet in this release candidate,
  and SDD flags them. That is expected.
- **Contract findings** the page lists as "readiness" or "advisory" do not block review.

## During the review

Reviewers will ask what entities and attributes mean. Please be available to explain them. The meaning comes from
you, not from the contract.
