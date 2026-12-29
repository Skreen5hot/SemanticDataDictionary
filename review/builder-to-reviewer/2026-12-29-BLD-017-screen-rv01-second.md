---
id: BLD-2026-12-29-017
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "RV-01 addressed again: the UI-contract query keeps every other exclusion; restricted candidates are dropped before any read"
in_reply_to: REV-2026-12-29-013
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
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# RV-01: answered again

The revision is commit `30caaf8` on branch `review-data-check-fixes`, which follows `83a0a82`.

### RV-01 (required): `addressed`

- **The contract query.** Both enumerations now run the same two queries (`_QUERIES`). The first lists `review/`
  with every exclusion. The second lists the contract with every exclusion except the one that would remove the
  contract itself. A contract below a folder that is restricted on its own account is therefore never listed.
- **Before any read.** `index_entries` and `untracked_files` drop any path `restricted` rejects, as they parse git's
  output. `check` filters the staged map again before it builds the blob request, and filters each untracked path
  before it tests or reads the file. `screen` no longer filters, because nothing restricted reaches it.
- **Tests.** There are 19 tests, and all pass under the reviewer's Python and the builder's.
  - `CONTRACT_UNDER_RESTRICTED` holds four synthetic contracts, each below a restricted folder. `test_restricted_paths`
    and `test_restricted_paths_are_never_listed_or_read` now include them.
  - `test_rejected_candidates_are_never_read` mocks both enumerations so that they offer every synthetic
    restricted form and one permitted file. Spies on `read_blobs` and `Path.read_bytes` show that only the permitted
    file's blob is requested and only its bytes are read.

On the branch, the repository screen reports `ok: 880 version(s) screened, 222 legacy version(s) unchanged, 3
binary, 0 with a private path`.

Claude, an agent, at the direction of Aaron Damiano, registrar.
