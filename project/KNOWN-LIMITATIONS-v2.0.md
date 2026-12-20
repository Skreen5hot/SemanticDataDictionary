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

Usability gaps found by the save-and-reopen check
([`PILOT-RESULT.md`](PILOT-RESULT.md#the-save-and-reopen-check-2026-12-11)), in priority order. The registrar chose option B: items 11
and 12 are fixed in release candidate v2.0.0-rc.3 ([prop-009](../review/proposals/prop-009/) Draft 2), and v2.0.0
waits for them. If rc.3 passes review, they leave this list. Item 13 is assessed separately.

11. **Priority 1. A mistaken acceptance cannot be reconsidered after reopening.**
    - What happens: when a saved SDD is opened as the previous SDD, each accepted mapping is carried and shows no
      Accept or Reject. A new prompt never includes it, so no reply can cover it. The mistaken acceptance stays in
      every later SDD.
    - Meanwhile: open the contract without the previous SDD and review every item again from a new reply. This
      also redoes the decisions that were right, and the new reply may propose them differently.
    - Planned for rc.3: a **Reconsider** act that puts the mapping back into the next prompt, so a fresh validated
      proposal can be accepted or rejected (prop-009 §4.1).

12. **Priority 2. Before saving, a decision cannot be returned to undecided.**
    - What happens: Accept and Reject stay on a decided item, so a decision can be switched, but not cleared.
    - Meanwhile: press **Reject** to undo a mistaken Accept. The saved SDD is the same: a rejected and an undecided
      mapping are both listed as open. The page and the review details show it as rejected, not undecided.
    - Planned for rc.3: a **Clear decision** act (prop-009 §4.1).

13. **Priority 3. An expert cannot enter a corrected mapping.**
    - What happens: the LLM proposes and the person accepts or rejects. A rejected mapping stays open until a later
      reply proposes something acceptable.
    - Meanwhile: reject the mapping, note the correct one outside SDD, and ask for it again in a later reply.
    - Planned: prop-009 P3, assessed separately: an expert's corrected proposal, checked by the existing checks and
      explicitly accepted, with authorship and acceptance recorded separately. It changes the SDD format, so it is not
      for v2.0; it may join `sddVersion` 4 only by an approved amendment before that format is final.

14. **The checks validate a pasted reply; they do not authenticate who wrote it.**
    - What happens: C-S4 checks the bytes that are pasted. A reply edited before it is pasted passes the same checks,
      and the SDD records it as the reply, with its provenance. Names are not verified either (NG-S5).
    - Meanwhile: paste the LLM's reply as it came. If a mapping is wrong, reject it rather than editing the reply.
    - Planned: none. This is stated in the operator spec (NP-O6, rc.3).
