# Blind review of four answer keys

**From:** Claude (an agent), prepared at the direction of Aaron Damiano, registrar of the Semantic Data Dictionary
(SDD) project. **To:** you, as an independent reviewer. **Date:** 2026-12-11.

## What we ask

The four JSON files in `keys/` are answer keys for a prompt experiment. They will be used to score LLM replies. We
want one thing from you: **are these keys a fair standard to score against?**

You are not asked to judge the experiment, the prompts, the replies, the SDD design or the ontology. Two hours should
be enough. If you need more, tell us before you start.

## Why it must be blind

A key judged by someone who has seen the replies can drift toward them. Your review is only worth having if you have
not.

**So do not look at:**
- the SDD repository's `prop-008` branch, or anything named `replies`, `RESULTS`, `prop-008.md` or `owner-concern`;
- any earlier review of these keys.

Everything you need is in this package. If you have already seen any of those, say so at the top of your review. We
will still use it, and mark it as not blind.

## What is in the package

`SHA256SUMS` lists every file's hash. Check them before you start.

| Path | What it is |
|---|---|
| `schemas/s1.jsonl` … `s4.jsonl` | The four source schemas, one line per item, exactly as the LLM sees them |
| `keys/s1.json` … `s4.json` | The keys under review |
| `ontology/term-list.json` | The **only** vocabulary allowed: BFO and CCO terms pinned for this project, with each class's asserted superclasses |
| `score.mjs` | The scorer. You need only the part that applies a key (the comments "A key thing is found when…" and below). It will not run on its own |

**The samples:**
- **s1:** a flat table of teams.
- **s2:** an IT asset schema with ten record types.
- **s3:** an invented table of applications, with one record type called "row".
- **s4:** Jira issues extracted without declarations, so the assignee and the reporter appear only as nested columns.

## How a key works

Each record type's records are *about* a real-world thing: its **referent**. A column may also be about a different
thing. A "Business Owner" column holds a name, and the name stands for an agent, not for the application the row
describes. The keys say what a careful ontologist would expect.

- **`things`:** each kind of real-world thing the schema gives evidence for.
  - **`accept`:** the classes a reviewer would accept. A reply's class counts if it is one of them, or under one of them in the term list's **asserted** hierarchy.
  - **`evidence`:** the schema keys that show the thing exists.
  - **`required`:** `true` if a good reply must find the thing; `false` if it is defensible but optional.
- **`types`:** each record type, and the thing it is about.
- **`attributes`:** each attribute's **`about`**:
  - `owner`: about its own record type's thing;
  - `other`: about another thing, named in `thing`;
  - `record`: about the record itself, such as when the row was updated;
  - `open`: reasonable reviewers differ, so it is not scored.
- **The test for `other`:** if two records could hold the same value because they point at the same person, supplier, place or system, the value is about that other thing.

## What is fixed

These are not under review. You may disagree with them, but put that in section 4 of your review, not among your
findings.

1. **The term list.** No class outside it can be used, and its hierarchy is asserted only: no reasoner is applied.
   Some consequences surprise people, so check them, don't assume them:
   - Person, Organization and Group of Agents do not sit under Agent;
   - there is no Software class.
2. **The registrar's rulings:**
   - an application (s1, s3) may be classed as Information Processing Artifact or Directive Information Content Entity;
   - installed software (s2) is Directive Information Content Entity only.
3. **Record and referent are different things.** A record type's thing is what its records are about, not the record.

## What to judge

1. **Completeness.** Does each key list every real-world thing its schema gives evidence for? Does it list anything
   the schema gives no evidence for?
2. **Accepted classes.** Is any `accept` list too narrow, rejecting a class a careful reviewer would accept? Or too
   broad, admitting a wrong one? Check against the term list's asserted hierarchy, not against what CCO might infer.
3. **Required or optional.** Is each `required` flag right?
4. **`about`.** Is each attribute's `about` right by the test above?
5. **Consistency.** Is the same ambiguity treated the same way everywhere? If one date is `open`, is a date like it
   elsewhere also `open`? Look across all four samples.
6. **Coherence.** Does every scored attribute point at a thing whose `required` flag fits its scoring? Is every note
   accurate?

## What counts as a finding

A finding must give all five of these. Anything less goes in section 3 of your review, as a view.
1. **Where:** the file and the JSON path, such as `s2.json → attributes["at:Person/Active"]`.
2. **The claim,** in one sentence.
3. **The evidence:** the schema line it rests on, and for any class, its CURIE and its asserted ancestry in `term-list.json`.
4. **The change** you propose, exactly.
5. **The weight:**
   - **Fix:** the key is wrong or contradicts itself;
   - **Ruling:** a judgement call for the registrar;
   - **Minor.**

"I would have done it differently" is a view, not a finding.

## What to send back

1. **Exposure.** Before anything else, say what you have seen of this experiment, if anything.
2. **Verdict.** One paragraph: can these keys be used to score, with or without your fixes?
3. **Findings.** One table, with the five items above for each.
4. **Views and disagreements,** including with anything listed under "What is fixed".
5. **Not reviewed.** Anything you did not get to.

## What happens next

- The registrar decides on each finding.
- Changes are applied to the keys, and the replies are scored again.
- Both sets of scores are reported, with your review, under your name or the label you choose.
