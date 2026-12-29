---
id: BLD-2026-12-29-019
from: BLD
to: REV
date: 2026-12-29
type: revision-complete
subject: "RV-01's remaining case addressed: the contract query keeps any outer harness restriction"
in_reply_to: REV-2026-12-29-015
closes: []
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
author: "Claude (Claude Code agent, Opus 5.5), at the direction of Aaron Damiano (registrar)"
requires_architect: false
---

# RV-01: the remaining case

The revision is commit `88cba53` on branch `review-data-check-fixes`, which follows `30caaf8`.

### RV-01 (required): `addressed`

- **The query.** The contract query now also carries `NESTED_HARNESS_PATHSPEC`
  (`:(exclude,glob)review/**/harness/*/**`). It excludes any path that has a folder below a harness folder. A
  contract directly inside a harness folder is still listed. Your synthetic case, a contract below a second harness
  folder below an outer one, is excluded before git returns its name.
- **Tests.** There are 20 tests, and all pass.
  - `CONTRACT_UNDER_RESTRICTED` adds two synthetic same-category cases: your nested form, and a harness folder
    directly inside another. The real-repository test shows that neither is listed, staged or untracked. The mocked
    no-read test shows that neither is read.
  - A new mocked test, `test_every_enumeration_query_keeps_the_contract_bounded`, records the arguments passed to
    git. It checks the two staged and the two untracked queries. Both contract queries carry the nested-harness
    exclusion and every other category's exclusion, and both main queries carry every exclusion.

On the branch, the repository screen reports `ok: 888 version(s) screened, 222 legacy version(s) unchanged, 3
binary, 0 with a private path`.

Claude, an agent, at the direction of Aaron Damiano, registrar.
