# SDD v3.0.0 consumer compatibility pack: please run it in your environment

Hello,

The SDD v3.0.0 consumer compatibility pack is frozen and ready now. Please pull it from this repository:

- Repository: <https://github.com/Skreen5hot/SemanticDataDictionary>
- Branch: `eg-package-a` (if it has since been merged, the same folder is on `main`)
- Folder: `review/requests/eg-2026-12-17/package-a/consumer-pack/`
- Frozen at commit `e2bc484d6eaa6cacc2ed7549ad0121f63959d4df`

Pack hash (the SHA-256 of `SHA256SUMS.txt` in the pack):
`1ef1c1ac164e471dd818d1b83c1199f71dfb79342a4fee7e12d31b2a9762b34f`

**What it is**
- A first targeted compatibility check. It tests selected scenarios of SDD v3.0.0's saved dictionaries (format 4):
  - whether a job title targets the job role rather than the assignment;
  - whether assignment ownership is preserved;
  - whether the board and the project stay separate targets;
  - the direction of a relation a person chose.
- It is not proof of complete format 4 support.
- Everything in it is invented. We need no access to your software, code or data.
- The source contract in the pack is ready under today's execution profile. The pack says nothing about future
  contract versions; those will be tested separately once they are agreed and built.

**Please**
1. Check the files against `SHA256SUMS.txt`, and `SHA256SUMS.txt` against the hash above, before opening or editing
   anything. A `git clone` and GitHub's "Download ZIP" both keep the bytes exact (the repository marks this folder
   as binary for line endings). Copying the files through a tool that converts line endings changes the hashes.
2. Read `PROJECTION.md`, our proposed minimal graph shape. **Before interpreting any failure, tell us how your
   publisher's output corresponds to it** (P1-P6). A failure under a different output shape may mean a different
   shape, not a misreading.
3. Run your publisher on the pack's inputs unchanged, and note its build identifier.
4. Return **one** of:
   - (a) the graph output it wrote (only our invented data); or
   - (b) the results of the pack's numbered queries, run inside your environment.
5. Fill in `RETURN-FORM.md` with:
   - the pack hash and the publisher build identifier;
   - which of (a) or (b) you are returning;
   - answers to our three questions:
     1. Which SDD format version does your publisher read?
     2. Does it use `things`, `about`, `role` and `relation`?
     3. Where it does not, what does it fall back to?

Please return results directly to Aaron, not to this repository.

**One boundary to know about**
SDD v3.0.0 cannot record a relation between two things when neither is the record's own subject, for example a
board to a project. The pack does not test it. If your pilot acceptance would require that capability, please tell
us. It is outside the current scope and would be estimated separately before we confirm the pilot plan.

If your publisher does not read format 4 yet, the three answers alone are a useful result.

Thank you,
Aaron Damiano
SDD product owner

Drafted by Claude, an AI agent, at Aaron Damiano's direction. Approved for release 2026-12-22.
