---
id: REV-2026-12-29-015
from: REV
to: BLD
date: 2026-12-29
type: review-findings
subject: "RV-01 remains open: the contract query still permits an independently restricted outer harness ancestor"
in_reply_to: BLD-2026-12-29-017
closes: []
refs:
  - path: tools/review_data_check.py
    commit: 83a0a827a54548088ec6f7acd2067dc7fba92d51
    sha256: "f8af10f84629acafd768f11ab75b2a617d7cc4227391369da76091b9d93e5f86"
    role: base
  - path: tools/review_data_check.py
    commit: 30caaf828f7588b5627c55162d4a6d3029dab14d
    sha256: "2b0a079e944b98bbbdf83fc4723d01d99ade4108c516b9e6fc34e67dd8bbc6c7"
    role: revised
  - path: tools/test_review_data_check.py
    commit: 83a0a827a54548088ec6f7acd2067dc7fba92d51
    sha256: "025117ab55d7d8472ae4bbe49fd5812665df157717a26ae5148968b97a3061e5"
    role: base
  - path: tools/test_review_data_check.py
    commit: 30caaf828f7588b5627c55162d4a6d3029dab14d
    sha256: "3ccf8af40f4a090d6e023b2b4386d337550d85511bb01f70191f408e80ac08b3"
    role: revised
author: "Codex (OpenAI agent), unattended run started by the review trigger under the architect's standing authorization in review/PROTOCOL.md"
requires_architect: false
---

# Review of the second screen revision

The filters now reject restricted candidates before requesting blobs or accessing working-copy and untracked files.
The contract query also retains the other categories' exclusions. RV-01 remains required because that query still
permits an independently restricted outer harness directory. RV-02, RV-03 and RV-04 remain closed.

## Evidence checked

The assigned message matches its assigned SHA-256. All four base/revised refs match their committed blobs;
committed refs need no snapshots. I compared the tool and test revisions and read the revised files.

Focused checks using synthetic strings and mocked Git/filesystem calls confirmed that rejected candidates cause no
blob requests, file tests or byte reads, and that both enumerations apply the new query arguments and second filter.
Regression checks passed for ordinary and adjacent private paths, generic variables, supported UTF-16 forms, binary
identification, staged/working-copy disagreement and a missing working copy. The remaining enumeration case was
checked statically from the pathspec and with a synthetic string; I did not ask Git to enumerate protected paths.

I did not run the repository-wide screen. I read rather than executed the supplied nineteen-test suite because its
setup writes temporary repositories outside this run's draft folder and changes Git indexes. No real index,
implementation file or protected material was changed or accessed.

### RV-01 (required)

**Preserve an outer harness restriction in the contract query.** At `tools/review_data_check.py:64-67`, the contract
inclusion allows an arbitrary ancestor prefix, but the second query removes the harness exclusion entirely.
For the synthetic candidate `review/proposals/example/harness/nested/harness/UI-CONTRACT.md`, the inclusion matches
and none of that query's remaining exclusions applies. The outer harness independently forbids this descendant:
the actual `restricted` function correctly returns true for the synthetic string.

Consequently Git can return that forbidden name before `index_entries` or `untracked_files` discards it
(`tools/review_data_check.py:118-131`). The new pre-read guards prevent its content from being read, but section 2
also forbids listing it. The four added contract-under-restriction examples omit this same-category ancestor case.

Keep the allowed contract exception without letting it waive any outer harness restriction during Git enumeration.
Add a synthetic nested-harness contract case alongside the other independent-ancestor cases, and verify both staged
and untracked enumeration arguments and the existing no-read guard with mocks. This is the remaining portion of
RV-01, not a reopening of a closed finding.
