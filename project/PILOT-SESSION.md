# SDD pilot session guide

**One sitting of about three to four hours.** You run the Semantic Data Dictionary (SDD) on one real source inside
your organization, then fill in a one-page [return form](PILOT-RETURN-FORM.md). Only the form leaves your
organization.

| | |
|---|---|
| **People** | One person who knows the source's data. A second person can run the contract tool if that is easier |
| **Tools** | Chrome or Edge, Node.js (we used version 25), Git, and your organization's approved LLM |
| **Release** | SDD `v2.0.0-rc.2`, with the contract tool NSC-GEN v0.4.1 |
| **What you send back** | The [return form](PILOT-RETURN-FORM.md): counts, codes, file hashes and times. Never names, descriptions or values from your data |

## What the session tells us

SDD has been tested only on invented and public sources. Only you can show three things:
- how it copes with the shape of a real source;
- how your approved LLM handles its prompts, especially whether replies come back whole;
- whether someone who knows the data finds its proposals right.

## Before you start (15 minutes)

1. **Approval to paste schema text into your LLM.** The prompts carry the names and descriptions of the source's
   entities and attributes, and the name of the extract file. They carry no data values.
2. **Get the page and check it.** Use this saved file for the whole session. Do not use the online page, which can
   change.
   ```powershell
   Invoke-WebRequest https://github.com/Skreen5hot/SemanticDataDictionary/releases/download/v2.0.0-rc.2/sdd-v2.0.0-rc.2.html -OutFile sdd-v2.0.0-rc.2.html
   Get-FileHash .\sdd-v2.0.0-rc.2.html -Algorithm SHA256
   ```
   The hash must be `8f805ee9d5a8fd1c06206814f8a1908c31a41cb7c16b666c52f6e1928b56f836`. Open the file in Chrome or Edge.
   It works offline, and it sends nothing anywhere.
3. **Note your LLM:** its name as your organization allows you to give it, and any limit you know on how long a reply
   can be.

**Form:** section A.

## Step 1. Make one contract (30 minutes)

A contract describes the shape of a source: its entities, attributes and references. It holds no data rows.

1. **Pick one extract,** a CSV or JSON file from a real source.
   - Aim for about 30 to 80 columns or fields. More than that takes longer to review, and may need more than one prompt.
   - **Give it a neutral file name, such as `extract.csv`.** The name goes into the contract and the prompts.
2. **Get the contract tool,** at the exact version we tested:
   ```
   git clone https://github.com/Skreen5hot/cism2nsc.git
   cd cism2nsc
   git checkout effddf0
   ```
3. **Run it:**
   ```
   node cli/nsc-gen.mjs <path to extract.csv> --pretty > contract.json
   ```
   - Leave out `--system`, or give a neutral name.
   - If you know which nested objects are things of their own, such as a user or a project, you can declare them; the options are in `docs/NSC-GEN-V0.4.1-SPEC.md` (FR-81). It is not required.
4. **Record** the contract's SHA-256 (`Get-FileHash contract.json -Algorithm SHA256`). Also record its `contractId` and
   `generatorVersion`, both in the file.

**Form:** section B.

## Step 2. Open it and run the LLM (30 to 60 minutes)

1. **Open:** in **1. Open**, choose `contract.json` under **Schema**. Leave **Previous SDD** empty.
2. **Note what the page shows:**
   - the summary line, such as `1 object type · 42 attributes · 0 references · 3 flags`;
   - the readiness line, `Ready for execution.` or `Not ready for execution. This does not block review.`;
   - the number under **Contract findings**.

   A contract that is not ready can still be reviewed.
3. **Prompt:** in **2. Prompt**, leave **Budget (bytes)** empty, then press **Build prompt**.
   - Note how many batches it makes and each one's size.
   - For each batch, press **Copy prompt**. Paste it into a **new** chat with your LLM, with nothing else in the chat.
4. **Reply:** copy the LLM's whole reply into **3. Reply**, then press **Check reply**.
   - **Validated:** go to step 3.
   - **Rejected:** note the codes shown, such as `E-CHK-MISSING`. Press **Copy repair prompt**, paste it into the same chat, and check the new reply. Count the rounds.
   - **Cut off:** the reply stops mid-way, and the check usually reports `E-CHK-JSON`. Note that. Enter a smaller **Budget (bytes)**, say half of the batch size shown, then build the prompts again.

**Form:** section C.

## Step 3. Review a sample (45 to 60 minutes)

The person who knows the data does this step. A mapping that passed the checks is *validated*, not correct. Only
the reviewer decides whether it is right.

1. **Name:** type your name in **4. Decide**, in **Your name**.
2. **Review 20 to 30 mappings:** every record type and a spread of attributes. For each one, choose **Accept** or
   **Reject**, or leave it open if unsure. Leave the rest undecided.
3. **About another thing?** For each attribute you review, also note on the form: do its values name or describe
   something other than what the record is about, such as a person, an organization, a place, a system or an event?
   Answer yes, no or unsure. For yes, note the kind.
4. **Save (optional):** in **5. Save**, press **Save SDD**. Record the saved file's SHA-256. The file stays with you.

**Form:** sections D and E.

## Step 4. Fill in the form and send it (15 minutes)

Fill in the [return form](PILOT-RETURN-FORM.md) and send it back by the route agreed with us.

**Before sending, check that it holds no names, descriptions or values from your data, and no file paths.**

If anything breaks or confuses you, note it in section F: the step, what happened, and the code shown, copied
exactly.

## Data handling

- The extract, the contract, the prompts, the replies and any saved SDD stay inside your organization.
- The page makes no network requests. Only your LLM sees the prompts.
- The form reports codes, counts, hashes and times only.
