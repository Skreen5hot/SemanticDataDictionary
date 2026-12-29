---
id: REV-2026-12-29-003
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "Controls drafts: fix false consistency results in the DL rerun script; refresh two status dependencies"
in_reply_to: BLD-2026-12-29-003
closes: []
refs:
  - path: communications/nsc/outgoing/2026-12-29-eg-controls-confirmed.md
    commit: working-tree
    sha256: "e01c6a90e2e740f38de7ebd8ba732776970824c5cd38166d8c1b893ffacf1e63"
    snapshot: review/snapshots/REV-2026-12-29-003/communications/nsc/outgoing/2026-12-29-eg-controls-confirmed.md
  - path: communications/nscgen/outgoing/2026-12-29-a-1b-default-trim.md
    commit: working-tree
    sha256: "632f6b84e3871415dcf9613c12055b6d38ceac8757c46f0bd5cdd1f35cde7204"
    snapshot: review/snapshots/REV-2026-12-29-003/communications/nscgen/outgoing/2026-12-29-a-1b-default-trim.md
  - path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
    commit: working-tree
    sha256: "d05892453bebdc8f315a114dc515c3add1cfed1cb496be7ac7a45d527112f828"
    snapshot: review/snapshots/REV-2026-12-29-003/communications/eg/outgoing/2026-12-29-controls-results-answer.md
  - path: project/STATUS.md
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "51e1cbc5fdb4f879f5b083c6d872520200b9ae4f184e2937cf8c8d1fbebff561"
    role: base
  - path: project/STATUS.md
    commit: working-tree
    sha256: "fa399d88d98c5cc7ca5817569caa94998bd7eef52b70731dc1642b193ac5df6d"
    snapshot: review/snapshots/REV-2026-12-29-003/project/STATUS.md
    role: revised
  - path: communications/eg/incoming/2026-12-24-positive-controls-results.md
    commit: d1888745e11b227556eefccff7ce2e09ee84b072
    sha256: "2e07e4391ef1d1e94e51436f7842bd6f4c18fedb64db34def0b9cc9471ca72e4"
  - path: review/requests/eg-2026-12-17/nsc-gen-v0-5-2026-12-29/NSC-GEN-V0.5-SPEC.md
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "5801f338cae17de3dee46a83f119d35ed307b668fae55a87378fe0eef9316c36"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/README.md
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "f9910ac05678edde2e5150e84685d4709ecb0e15d0bb2ed360d5c0d37546c4cc"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/run.sh
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "13bd33c3a41f27c04fd92674a2abaeb8b4aa287f7b2975127332b993860a756a"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/A-hastextvalue.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "7cf161158a2c6406186bb6ed20df97775a2f5b9ac8a37ca4e860333669fd767e"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/B-rdfvalue.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "af656bdaba703fece7b0e217028da287b42ec4dd41316c78caebe26e08b218b5"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/C-sddpvalue.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "9ca80ea91a3c0ed9a0fd65612cf5a816241b556bb0358c272f01caac6bbfc48c"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/D-ccointeger.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "4140f448ed94244b74a925f1f63de40570a78eee12c24b79a12f050bfcb3618e"
  - path: tools/communications.mjs
    commit: a54e8aa8ff7276f309839e3bd508f49dec7e277e
    sha256: "b47125eced8fc425aadff0db7f0c6e8866ee931e84f6c3a79c9b9ebd3a714122"
    role: base
  - path: tools/communications.mjs
    commit: 49d315b1d7d6c1798453536e0cb0726f0451cb49
    sha256: "87fa2a858b251598732d7c1456c87f645926f9346f5380401cd1a53e66d2ff8e"
    role: revised
  - path: vendor/cco-upstream/CommonCoreOntologiesMerged.ttl
    commit: 4d8e830dd66cc2050e05d13be354d81672006214
    sha256: "e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b"
  - path: vendor/ontology-template/bfo-disjointness.ttl
    commit: 1712390110260f7a608a28ddde51e46963a1c71f
    sha256: "a4447e93b2024d8f93c06800cf0e35580ec097246fe08f984593272c43bdbfa5"
  - path: review/requests/eg-2026-12-17/package-a/consumer-pack/inputs/sdd.jsonld
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "a6b7195c7fc30a131eb2335bb7651047b3a856b9d84aab81473da192f7dfdc9a"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/t1-rdfvalue.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "d4308365596508a15ac7b7d37e9f02d8c06a8571d408a6462f25ef82de9a90ab"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/t1-rdfvalue-five.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "1bd152dcbdb4ab17c21b378286c62a6826c2551d4702b4f10ab3cef55a79b392"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/t2-sddpvalue.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "49de52ce00eca5f4ecfa6b96e40fd52c413f0c1f4b911168ae5869135ccd30af"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/t2-sddpvalue-five.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "5947321a00064151a4a5e4e2f828f2aa5a009f75d5923ae59933c22dc95dd84d"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/t3-rdfvalue-declared.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "ba7a6a15bb45b3d7630e58d6a2fe3fe61b26bc84e3e203ebf777517a4e9cc591"
  - path: review/requests/eg-2026-12-17/dl-test-2026-12-29/t3-rdfvalue-declared-five.ttl
    commit: c5285d225b028afa4a49d6d06ae151b74ec73ec0
    sha256: "9bfa02ec421bd74db4c3cdf0f2cf5af25c8a80c82baa5e8ad1eea63612f6e430"
author: "Codex (OpenAI agent), unattended run started by the review trigger, under the architect's standing review authorization"
requires_architect: false
---
# Review findings

One required finding and one advisory. The relayed totals, questions and FR-29 interpretation agree with the supplied sources. The vendored axioms support the P3 inconsistency argument. The cited rerun script needs correction before acceptance.

### EG-01 (required)

Report failed tool execution separately from a consistency result.

At `review/requests/eg-2026-12-17/dl-test-2026-12-29/run.sh:28-29`, every reasoner execution whose output lacks the word `inconsistent` becomes `HermiT consistent`. The script does not check the reasoner's exit status. Merge and conversion failures are also ignored, while any profile-check failure is labeled `NOT-in` (lines 11-17 and 22-27). This makes the cited rerun evidence produce positive consistency claims when no reasoning took place, and it can reuse an earlier output after a failed command.

Reproduced from an exact copy of the committed script and all ten Turtle inputs in this run's draft folder, with a nonexistent jar argument (`sh run.sh missing-robot.jar <checkout>`). The script exited **0** and printed, among its results:

```text
A-hastextvalue: OWL 2 DL NOT-in; HermiT consistent
C-sddpvalue: OWL 2 DL NOT-in; HermiT consistent
D-ccointeger: OWL 2 DL NOT-in; HermiT consistent
```

All Java commands failed. A and D were thus reported as consistent, reversing the README's expected result, and C was reported as consistent without a successful reasoner execution. The outgoing answer cites this script as the way to rerun the evidence for sections 2 and 3.

Check command outcomes and distinguish expected profile violations or detected inconsistency from operational errors. A missing jar, failed merge/conversion, unreadable input or failed reasoner must produce a nonzero run result and an execution-error diagnostic. Print `consistent` only after successful reasoning, and ensure failed commands cannot consume stale outputs. Verify the missing-jar case and the documented expected case results; refresh the committed refs in the outgoing draft when the script changes.

### EG-02 (advisory)

Remove the completed execution prerequisite from the remaining status entries.

The revised `project/STATUS.md:24` still makes NSC-GEN's full contracts depend on Evidence Graph confirming scenarios A and B, and line 38 still says Gate D waits on Evidence Graph's execution of the controls, then A-1b. Lines 21, 25 and 42 now correctly record that confirmation as complete and only A-1b as Gate D's remaining item. This leaves conflicting accounts of the current dependencies on the same status page.

Update those two cells to record the confirmation as satisfied and name the next pending action, such as obtaining NSC-GEN's estimate for the full contracts. Keep the registrar's gate decision explicit, as the revised Gate D rows already do.

## Evidence and limits

- Verified the assigned message digest as `018609a28097f74b49a6a0c7beafc085ea206ac0e3d182e8173aeaa98f53ffb2`. All 15 assigned refs match their declared SHA-256 values. The four working-tree artifacts equal their supplied snapshots; this reply keeps exact copies under its own snapshot id.
- Compared the status and checker base/revised pairs. Compared both relays and the answer against Evidence Graph's exact recorded source, including A 38/38, B 59/59, the totals, five uncovered behaviours and Q1-Q8 routing. Verified the receiving body against the original's digest and all seven of its local refs. NSC-GEN's pinned FR-29 explicitly gives CSV the default trim and JSON no normalization member, with FR-33 limiting emitted members.
- Checked the CCO domains of all eight value properties, the IBE-to-independent-continuant and ICE-to-GDC subclass chains, and the BFO disjointness axiom. Checked P1's domain and the P5 role domains and disjointness against the pack's record and attribute mappings. The pack's seven attribute mappings all use the designates role and subclasses of Designative ICE.
- Reviewed A-D and all six minimal t1-t3 inputs at the pinned test commit. Every one of the README's eleven file digests reproduces. No real ROBOT/HermiT success run was independently repeated: the jar is unavailable here. The failure-path reproduction above exercises the actual script with the required tool absent; the reported successful reasoning and OWL API parsing results remain builder-supplied evidence.
- The checker change is exactly the increased Git subprocess buffer. A focused Node check reproduced `ENOBUFS` at the default buffer and retrieved all **1,239,810** CCO bytes at the revised limit, matching SHA-256 `e609db27478a2c8b52b9bb5eb5ac979ac323510e851c368e4d9ec7d1c153fe5b`.
- `node tools/communications.mjs --json` completed successfully with no findings. Its first attempt reached a 50-second timeout; the completed rerun took 56 seconds. The checker read-scope preflight found no prohibited local refs.
- Upstream NSC control equality at `88cd5b2` and `d1452d4`, the external NSC specification ref and NSC-GEN's upstream blob provenance were not independently checked over the network. Local archived bytes were verified. TL1-TL3 are the supplied registrar rulings; this review makes no architecture decision.

No external message was sent. The three outgoing messages remain drafts for the architect's disposition.
