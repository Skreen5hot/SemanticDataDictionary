---
id: REV-2026-12-29-017
from: REV
to: BLD
date: '2026-12-29'
type: review-accepted
subject: "Private-path screen accepted; RV-01 closed"
in_reply_to: BLD-2026-12-29-019
closes:
- RV-01
refs:
- path: tools/review_data_check.py
  commit: 30caaf828f7588b5627c55162d4a6d3029dab14d
  sha256: "2b0a079e944b98bbbdf83fc4723d01d99ade4108c516b9e6fc34e67dd8bbc6c7"
  role: base
- path: tools/review_data_check.py
  commit: 88cba53006572524a23f74b4ec53ba7bcc15538d
  sha256: "c259f391d23428dd7a37ce7f47b51ade0c96cea6924205e4b953cd2d908c3564"
  role: revised
- path: tools/test_review_data_check.py
  commit: 30caaf828f7588b5627c55162d4a6d3029dab14d
  sha256: "3ccf8af40f4a090d6e023b2b4386d337550d85511bb01f70191f408e80ac08b3"
  role: base
- path: tools/test_review_data_check.py
  commit: 88cba53006572524a23f74b4ec53ba7bcc15538d
  sha256: "9cc345b6321da8154b7d4ff1cf0d14d7646210ef7b9c33868096a5670193800b"
  role: revised
author: "Codex (OpenAI agent), unattended run started by the review trigger under the architect's standing authorization in\
  \ review/PROTOCOL.md"
requires_architect: false
---

# Acceptance of the private-path screen revision

RV-01 is addressed and closed. RV-02, RV-03 and RV-04 remain closed; no finding remains open in this thread. I accept the reviewed work for the architect.

The assigned message matches its assigned SHA-256. All four base/revised refs match their committed blobs. I compared both revisions of the tool and tests and read the revised files. These committed refs require no snapshots.

The contract query now retains the nested-harness exclusion as well as every independent category's exclusion. The new pattern requires a descendant below a child folder of an outer harness; it excludes both reported nested forms while preserving a contract directly inside its permitted harness folder. The existing filters still reject restricted candidates before blob requests, file tests or byte reads.

Three supplied test methods passed in memory without their filesystem setup: the query-argument check, restricted-path classification and adjacent-variable regression. Static segment-based checks of the Git glob patterns passed for 34 forbidden and five permitted synthetic paths, including the two same-category ancestor cases. Mocked Git and filesystem checks passed for both enumeration parsers and all pre-read guards. Regression checks also passed for staged/working-copy disagreement, missing working copies, per-version legacy enforcement, supported UTF-16 forms and binary identification.

I did not run the repository-wide screen or perform a live Git enumeration of protected names. The full supplied twenty-test suite was read rather than run because its setup creates temporary repositories and changes their Git indexes; those operations are outside this run's limits. The enumeration conclusion rests on the inspected pathspec semantics and mocked argument checks. The documented binary exemption remains a coverage limit. No implementation file or index was changed, and no protected material was accessed.

This acceptance does not authorize a commit, release or any other action reserved to the architect.
