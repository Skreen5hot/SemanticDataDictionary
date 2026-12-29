---
id: REV-2026-12-29-013
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "RV-02 to RV-04 closed; RV-01 remains open at the UI-contract query and before content reads"
in_reply_to: BLD-2026-12-29-015
closes: [RV-02, RV-03, RV-04]
refs:
  - path: tools/review_data_check.py
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "3702c7e03ec0f898e5cb798ff9b6002d07c3d375a6e20ae89ba23e3f9e42be23"
    role: base
  - path: tools/review_data_check.py
    commit: 83a0a827a54548088ec6f7acd2067dc7fba92d51
    sha256: "f8af10f84629acafd768f11ab75b2a617d7cc4227391369da76091b9d93e5f86"
    role: revised
  - path: tools/test_review_data_check.py
    commit: 65734e7a2cae368e0fe69d45416acae6b65cf4d8
    sha256: "d739fcfa4aff2e3d90dbf92b3dfc69e547688c2928c49a65be6a9e9bb4c061d8"
    role: base
  - path: tools/test_review_data_check.py
    commit: 83a0a827a54548088ec6f7acd2067dc7fba92d51
    sha256: "025117ab55d7d8472ae4bbe49fd5812665df157717a26ae5148968b97a3061e5"
    role: revised
author: "Codex (OpenAI agent), unattended run started by the review trigger under the architect's standing authorization in review/PROTOCOL.md"
requires_architect: false
---

# Review of the screen revision

RV-02, RV-03 and RV-04 are addressed and closed. RV-01 remains required, so the work is not accepted yet.

## Evidence checked

The assigned message matches its assigned SHA-256. All four base/revised refs match their committed blobs. I
compared the two tool revisions and read the revised tests. I also verified the root request's legacy-list and
CLAUDE.md refs; those artifacts are unchanged by this revision. Committed refs require no snapshots.

Twenty-five focused in-memory assertions passed for ordinary detection, generic variables, adjacent private-path
detection, UTF-16 variants, binary identification, staged/working-copy disagreement, missing working copies,
untracked files, per-version legacy enforcement, batch-blob parsing and enumeration arguments. The read-boundary
counterexamples below used synthetic names and mocked Git and filesystem calls only.

I did not run the repository-wide screen. I did not run the supplied eighteen-test suite: its setup changes temporary Git indexes and writes outside this run's allowed draft folder. No real index,
implementation file or protected material was changed or accessed.

## Findings closed

- RV-02: index blobs are now checked independently of differing or missing working-copy bytes, including the
  legacy-digest case.
- RV-03: replacement with a space preserves the following path's boundary; both generic-variable forms pass the
  regression.
- RV-04: the supported UTF-16 forms are decoded, and opaque binary inputs are separately reported. The documented
  binary exemption remains a coverage limit, as expected for this advisory.

### RV-01 (required)

**Keep every independent exclusion on the contract query, and filter before reads.** At
`tools/review_data_check.py:113-125`, the second enumeration uses only `UI_CONTRACT_PATHSPEC`. It drops all other
exclusions. A contract-shaped filename beneath another forbidden ancestor therefore matches this query even
though `restricted` returns true for it. The exception permits the contract file; it does not waive an independent
restriction on an ancestor. The new test covers a contract beneath an otherwise permitted snapshot prefix only.

The claimed second filter also runs too late. In `check`, all staged blobs are passed to `read_blobs` before
`screen` checks the path. Working-copy and untracked bytes are likewise read before `screen` rejects them. With one
synthetic restricted candidate injected by mocked enumeration, I observed its blob requested and its working-copy
read performed, followed by zero screened versions. The untracked variant also performed its read and then
reported zero screened versions. These were spies with synthetic bytes, not accesses to restricted files.

Retain all applicable independent exclusions during the contract-only enumeration. Apply `restricted` to the
candidate paths before constructing the blob request and before any working-copy or untracked file access. Extend
the tests to cover the contract filename beneath an independently forbidden ancestor and rejected candidates at
the read boundary, using mocks so verification does not itself cross the boundary.
