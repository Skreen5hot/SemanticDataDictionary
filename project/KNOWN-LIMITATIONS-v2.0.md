# SDD v2.0.0: known limitations (draft)

**Status:** draft (2026-12-11). The registrar's decision: v2.0.0 keeps rc.2's behaviour, so every item below goes into
its release notes and the README.
**Drafted by:** SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar).

These are limits of what v2.0 does, not defects in how it does it. Each one says what to do meanwhile and what is
planned.

## What a mapping says

1. **Each attribute is classified as information, not by what it is about.**
   - What happens: an attribute gets an ICE class, such as a name, an identifier or a date. Only the record type gets
     a referent, the thing the record is about. When an attribute's values are about something else, such as a
     person, an organization or a system, SDD records nothing about that other thing.
   - Shown by: the pilot ([`PILOT-RESULT.md`](PILOT-RESULT.md)), and the owner's concern and repeat test in prop-008.
   - Meanwhile: the reviewer accepts the ICE class and notes the other thing outside SDD.
   - Planned: [prop-008](../review/proposals/prop-008/) (draft): things, `about` and `role` for each attribute, in
     v3.0.0.

2. **The record type's referent is the model's proposal.**
   - What happens: the model proposes what each record is about. In the pilot, the reviewer rejected that proposal as
     unsupported by the data.
   - Meanwhile: check each record type's referent first, and reject it when the data does not support it. Validated
     means it passed the checks, not that it is correct.

3. **A referent class does not identify a thing.**
   - What happens: SDD records definitions, not instances (ADR-007). A referent class says what kind of thing a record
     is about. It does not identify any particular thing, and SDD does no entity resolution.
   - Planned: none in SDD; resolution belongs to later stages.

## The checks

4. **Relations that require an Agent fail for persons and organizations.**
   - What happens: the domain and range check (R-S8) uses asserted superclasses only. In the pinned CCO, Agent is
     defined by bearing an Agent Capability, so no class is asserted or inferred to be under it. A relation whose
     domain or range is Agent is rejected (E-CHK-RANGE) for Person or Organization.
   - Meanwhile: use another relation only when its meaning is correct; otherwise leave the mapping open.
   - Planned: prop-008 replaces the error with the warning W-CHK-RANGE-AGENT in that case (the registrar's ruling,
     option b), and leaves the decision to the reviewer.

5. **Domain and range come from the vendored CCO,** not from the Ontology-Template's property files. Those files are
   unreleased; SDD re-pins when they are released.

## NSC input

6. **Dates and times have no datatype yet.**
   - What happens: NSC `date`, `datetime` and `time` values get `null` with FL-DATATYPE-PENDING (R-S28). NSC now
     defines their lexical forms and XSD bindings (NSC-VAL v0.3.3, `nsc-validator/1.1.1`), but SDD v2.0 is still
     pinned to the earlier edition (`nsc-validator/1.0.0`, NSC-VAL v0.3.2) and has not adopted them.
   - Planned: OS-9, with the re-pin to `nsc-validator/1.1.1`, after the release, as a separate reviewed change.

7. **SDD reads contracts, not raw files.** A CSV or JSON extract needs NSC-GEN first. Raw-data intake in the page is
   on hold until the workbench settles who owns that step.

## Prompts and replies

8. **A large batch can exceed what an LLM writes in one reply.**
   - What happens: the default budget (200000 bytes) limits the prompt, not the reply. A reply that is cut off is
     usually rejected as E-CHK-JSON.
   - Meanwhile: enter a smaller Budget (bytes) and build the prompts again. The pilot's single batch did not hit this
     limit.
   - Planned: prop-008 adds a lines-per-batch limit (`--max-lines`, default 120).

9. **The prompt says "the Assets record" for every source.** The template's wording comes from the Jira Assets reader
   and also appears for NSC sources. It does not change the checks.
   - Meanwhile: read "the Assets record" as the source's record, whatever the source is.
   - Planned: "the source record", but only after template pinning. Changing the template today would stop saved
     reviews from rebuilding, so the wording waits for that separate change.

## Reruns

10. **A rerun where everything carries cannot be saved.**
    - What happens: when every mapping carries over unchanged, or the change only removes items, the rerun ends at a
      carried draft that cannot be saved (OS-11).
    - Meanwhile: discard the draft. The saved SDD from before stays valid.
    - Planned: OS-11, a C-S6 change with witnesses.

## The review

11. **A reviewer accepts or rejects a mapping, but cannot enter a corrected one.**
    - What happens: the LLM proposes and the person decides. A rejected mapping is not stored; it stays open for a
      later reply. Before saving, a decision can be changed by pressing the other button, but not put back to
      undecided.
    - Shown by: the save-and-reopen check ([`PILOT-RESULT.md`](PILOT-RESULT.md#the-save-and-reopen-check-2026-12-11)).
    - Meanwhile: reject the mapping and note the correct one outside SDD; a rerun asks for open items again.
    - Planned: none decided.
