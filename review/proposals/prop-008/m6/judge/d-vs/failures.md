# D3 check runs: failures, classified

Recorded by Claude (an agent), a worker fork of the judge, at the judge's direction.

## Runs

| Run | Command | Result |
|---|---|---|
| Regressions | `v-s.mjs --only V-S5,V-S6,V-S9 --seed m6-h-s1-host --cases reg-3,reg-43,reg-60` | V-S9 3/3, V-S5 (v1.0) 3/3, V-S6 (v1.0) 3/3 |
| s569 | `v-s.mjs --only V-S5,V-S6,V-S9 --scale 0.2 --g3 1 --no-browser --seed d3-check` | V-S5 69/69, V-S6 130/130, **V-S9 23/29** (9 failures, one clause) |
| others | `v-s.mjs --only V-S1,V-S2,V-S3,V-S4,V-S7,V-S8,V-S10 --scale 0.1 --no-browser --seed d3-check` | V-S1 81/81, V-S2 40/40, V-S3 20/20, V-S4 40/40, V-S7 20/20, V-S8 20/20, V-S10 3/3 |
| Witnesses | `node tools/run-witnesses.mjs` | 560 pass, 0 fail, 0 pending |

## V-S9: "(model) the refusal names the first failing key in key order (R-S18, R-S39)", 9 failures

**Classification: a product defect.** It breaks R-S18's refusal order, "within a code, the first failing key in key order is named", applied to R-S43 by R-S18's "an entry whose `report` does not cover its key is E-ACC-UNCOVERED, in that code's place in this order".

All 9 failures are E-ACC-UNCOVERED. They are in sequences 0, 3 (twice), 8, 9, 13 and 16 (three times).

In each act, 2 to 5 `accept` entries carry a `report` that does not cover their key. Another supplied report covers each of those keys. No key in these acts is uncovered by every report.

The failing keys were recomputed from the inputs, each from the mappings in each paste. The product names the first such entry in `decisions` array order every time. The first in key order is named in none of the 9. Example, d3-check/V-S9/9 (`023-decisions.json`):
- the failing entries are index 123 `ot:Café 17` and index 138 `at:Site 16/IP Address`;
- the product names `ot:Café 17`;
- key order requires `at:Site 16/IP Address`.

W-CS6-Δ83(f) has one failing entry, so the witnesses do not see this.

Not determined: the product's order when an act has both a key that no report covers and an entry whose own report does not cover it. No act in these runs had both.

The failing seeds and commands are in `check-s569.json` under `properties["V-S9"].failures`.
