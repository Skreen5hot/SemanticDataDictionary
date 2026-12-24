# Shared positive controls for scenarios A and B (2026-12-24)

Copies, byte for byte, of NSC's shared positive controls, so that Evidence Graph can take them from SDD, its one
channel. NSC sent them in `NSC-SDD-2026-12-24-eg-positive-controls`. The originals are in `Skreen5hot/nsc` at commit
`88cd5b21b6e8ab832e1eb62856f7a8da93754d0f`. Each copy has the original's SHA-256. NSC's README is renamed
`NSC-README.md`; the paths it names are NSC's.

| File | NSC path | SHA-256 | What it is |
|---|---|---|---|
| `NSC-README.md` | `review/eg-controls/README.md` | `028792f5ccccebb4e2525464a343741554736acfe8ccd9294c1999002fdaddbc` | NSC's description of the controls; lists all 53 items with what the controls expect |
| `A.contract.json` | `review/eg-controls/A.contract.json` | `b7639718c4feb9460aea1c3ab485a58bf6589c81bdd1a6a1c7f6aa27d2e67d5c` | Control for scenario A (NSC 1.1, profile nsc-exec/2) |
| `B.contract.json` | `review/eg-controls/B.contract.json` | `d8551990bf7666eb6f016e9a5369586804eddcbeb1b830c5f0de7746feb67256` | Control for scenario B |
| `expected-A.json` | `review/eg-controls/expected-A.json` | `913d45e7de2430fa0e06452f1e3e587c010e7ba47589d19f04386489323baeca` | Expected results of executing A on its data |
| `expected-B.json` | `review/eg-controls/expected-B.json` | `397db40f8a5dcc77d55c75051952cdfce43d42cc24fa7268964a4a72d202a20b` | Expected results of executing B on its data |
| `A.source.json` | `review/eg-step1/scenarios/A.source.json` | `39022cb7e7788861a4a1c2f5bc283809a613027bf580c21104cf3bcd86cceb5f` | Restored Appendix A data (canonical-JSON digest 0467cc46…) |
| `B.source.json` | `review/eg-step1/scenarios/B.source.json` | `91eb3b3bb61d881af6f8955254602272e85fe73f189b910a523c5b5646179e86` | Restored Appendix B data (canonical-JSON digest d718cd28…) |

Both controls are valid, reach Level 2 and are ready under NSC's draft.4 validator at that commit (`nsc-validator/1.2.0`),
with advisories only. The expected results equal SDD's independent review of 2026-12-23 under Evidence Graph's policy,
item for item (records, rejections, no-parts cases, warnings, references and holes). Draft.4 is not frozen, so NSC
may still revise the controls; a revision would be a new folder here, not a change to these files.
