# SDD v2.0 pilot: save-and-reopen check

**For:** the reviewer who took part in the first session, in one short sitting (about 30 minutes).
**From:** SDD (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar).
**Done 2026-12-11; passed.** The result is in [`PILOT-RESULT.md`](PILOT-RESULT.md#the-save-and-reopen-check-2026-12-11).

## Why

The first session ([`PILOT-RESULT.md`](PILOT-RESULT.md)) showed that the prompt and the reply work on your contract.
It did not use the page's review: entering decisions, saving the SDD, and opening it again. The v2.0.0 release waits
on this check. It uses the **same page and the same contract** as before. Nothing in the page has changed.

**Never write on the return form:** names, descriptions or values from your data, file paths, or the names of people
other than yourself. Codes, counts, hashes and times only, as before.

## Before you start

1. **The page:** the same `sdd-v2.0.0-rc.2.html`. Check its hash:
   ```
   Get-FileHash .\sdd-v2.0.0-rc.2.html -Algorithm SHA256
   ```
   It must be `8f805ee9d5a8fd1c06206814f8a1908c31a41cb7c16b666c52f6e1928b56f836`.
2. **The contract:** the same `contract.json` as in the first session. Its SHA-256 must be
   `51c8d125b1d6f6e1d155bf50f96908f5ce7a0157847d7e9c64ae69c7e24ee7cd`. Do not make a new one.
3. **The LLM:** the same approved LLM.

## Step 1. Prompt and reply (about 10 minutes)

1. Open the page. In **1. Open**, choose the contract under **Schema**. The summary line should be the same as in the
   first session.
2. In **2. Prompt**, leave **Budget (bytes)** empty and press **Build prompt**. Press **Copy prompt**, and paste it
   into a **new** chat with nothing else in it.
3. Copy the whole reply into **3. Reply** and press **Check reply**. If it is rejected, use **Copy repair prompt** as
   before, and count the rounds.

## Step 2. Decide in the page (about 10 minutes)

1. In **4. Decide**, type your name in **Your name**.
2. **The record type first.** Its proposed referent says what each record is about. In the first session you judged
   that proposal unsupported. Decide it again on this reply: **Accept** or **Reject**.
3. **The attributes.** For each one, choose **Accept** or **Reject**, or leave it undecided if unsure, as in your
   earlier assessment.
4. Note the counts: accepted, rejected, left undecided.

## Step 3. Save (2 minutes)

1. In **5. Save**, press **Save SDD**. The page downloads a file named `sdd-<date and time>.jsonld`.
2. Record its SHA-256 (`Get-FileHash <file> -Algorithm SHA256`).

## Step 4. Reopen (5 minutes)

1. Close the page's tab, then open the page again.
2. In **1. Open**, first choose the saved file under **Previous SDD (optional)**, then the same contract under
   **Schema**.
3. **What should happen:**
   - every mapping you accepted reads **Accepted by** and your name;
   - the record type, if you accepted it, reads the same;
   - the mappings you rejected or left undecided show as undecided. An SDD keeps only accepted mappings, and lists
     the rest as open.
4. Note anything that differs: a decision missing, a different name, an error.

You can close the page there. Nothing needs to be saved again.

## Return form

Send this back by the same route as before.

| | |
|---|---|
| Date | |
| Page hash matched (yes / no) | |
| Contract hash matched (yes / no) | |
| Summary line the same as the first session (yes / no; if no, both lines) | |
| Batches; first-round check (validated / rejected, with codes); repair rounds | |
| Record type: Accept / Reject | |
| Attributes: accepted / rejected / left undecided (counts) | |
| Saved file's SHA-256 | |
| After reopening: accepted mappings shown as **Accepted by** your name (all / some / none) | |
| After reopening: rejected and undecided shown as undecided (yes / no) | |
| Anything that differed, or any error (codes and what you saw) | |
| Time taken, roughly | |
| **Optional, from the first session's form, section D:** of the attributes about another thing, a count by kind (person, organization, place, system, event, other) | |
