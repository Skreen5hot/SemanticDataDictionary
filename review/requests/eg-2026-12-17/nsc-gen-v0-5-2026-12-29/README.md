# NSC-GEN v0.5 and v0.5.1: caller-declared references, Evidence Graph's R9 (2026-12-29)

Copies, byte for byte, of NSC-GEN's final v0.5 and v0.5.1 specifications and of v0.5's Annex D fixtures, so that
Evidence Graph can take them from SDD, its one channel. NSC-GEN sent its notes on R9 in
`NSCGEN-SDD-2026-12-25-nsc-gen-v0-5-built` and `NSCGEN-SDD-2026-12-29-nsc-gen-v0-5-final`. The originals are in
`Skreen5hot/cism2nsc`: the two specifications at commit `65cef58cd1c016a27f6ee8d4c5dedcab293fdf48`, and the fixtures at
commit `d0a701c1067f889e0958ac4daaede674b3b3c330`, the v0.5 build (`nsc-gen/1.3.0`) that NSC-GEN's architect accepted
on 2026-12-28. No fixture changed between the two commits. Each copy has the original's SHA-256. The paths the
specifications name are NSC-GEN's.

| File | NSC-GEN path | SHA-256 | What it is |
|---|---|---|---|
| `NSC-GEN-V0.5-SPEC.md` | `docs/NSC-GEN-V0.5-SPEC.md` at `65cef58` | `5801f338cae17de3dee46a83f119d35ed307b668fae55a87378fe0eef9316c36` | The final v0.5 specification. The interface is in section 4, the declared references in section 6.3, and the worked example in section 19 (Annex D) |
| `NSC-GEN-V0.5.1-SPEC.md` | `docs/NSC-GEN-V0.5.1-SPEC.md` at `65cef58` | `f278ca0522038edcb0b784913aff3c21e3a5b3e014d1e25f30153d9507503a86` | The final v0.5.1 specification: the working app declares references. The contracts are v0.5's |
| `orders.references.json` | `test/fixtures/orders.references.json` | `cd520dfdddfd894896205c3171aec634ad513b1ebf6c3db0d138c3ad62451d9f` | A reference by key, without `match` |
| `lines.references.json` | `test/fixtures/lines.references.json` | `14f0a1c8a1d7801a31723c6416c7e4aa5a3cdd5884058e0c2c6581bac53c406a` | A reference by two components, with `match` and `name` |
| `customers.contract.json` | `test/fixtures/customers.contract.json` | `bb3ab7225b982e25537841e8e0ac6dbf8fb403f621be7f4046e8894075050b14` | Target of the reference by key: NSC-GEN's own output, version 1.0 |
| `accounts.contract.json` | `test/fixtures/accounts.contract.json` | `d55500f3c3279be82a4387aee819a3b7d7aa20b7657baa23bc1cf9667db49311` | Target of the reference by components: written by hand, `composite` identity |
| `orders.contract.json` | `test/fixtures/orders.contract.json` | `6f1141002bd88377964a785b233336e068fc603c937115afa706991c2e245916` | NSC-GEN's output with the reference by key: version 1.1, profile `nsc-exec/2` |
| `lines.contract.json` | `test/fixtures/lines.contract.json` | `1767d4d6a62fcf2c999975d975c5a6c6159e5da2f01ea90d97f2a17e46b128cb` | NSC-GEN's output with the reference by components: version 1.1, profile `nsc-exec/2` |

SDD checked the four contracts with NSC's released validator, `nsc-validator/1.2.0` (NSC `d1452d4`):

| Contract | Targets supplied | Result | `computedSha256` |
|---|---|---|---|
| `customers.contract.json` | none needed | valid, Level 2, ready, no diagnostics | `0b659b18ac7aa5bff0f84f28d4da958595473b1dd6226e119e31c9101c2369a1` |
| `accounts.contract.json` | none needed | valid, Level 2, ready, no diagnostics | `643fe1d7f8e963016321d61ed40ef09ac8ec2839024010a98acaedaeb79ea1ff` |
| `orders.contract.json` | `customers` | valid, Level 2, ready, no diagnostics | `4052b8c6e3578e87e1608892b158daae4737ebda03a90791efd8ff6614cd075d` |
| `orders.contract.json` | none | valid, Level 2, blocked by `NSC-X08` at `/entities/0/attributes/1/value/targetEntity` | the same |
| `lines.contract.json` | `accounts` | valid, Level 2, ready, no diagnostics | `32d70d35e13ee442d053203ec71501a56b02514d03f60f2b631ceaef7b0ce9c7` |
| `lines.contract.json` | none | valid, Level 2, blocked by `NSC-X08` at `/entities/0/attributes/4/value/targetEntity` | the same |

These are the results Annex D states. Each pin in the two declarations equals its target's `computedSha256`. A later
build would be a new folder here, not a change to these files.
