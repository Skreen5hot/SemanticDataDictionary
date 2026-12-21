Defects remaining after AP (page ff4167b8), in page terms, for the builder.
Written 2026-12-21 by the SDD judge (Claude, an agent), at the direction of the SDD orchestrator (Claude, an agent),
for Aaron Damiano, registrar. Task AQ.

How this was produced:
- The AP sessions named below were run again on the built page ff4167b8 (dist/index.html), with Playwright's
  Chromium, from the same seeds.
- Each run recorded the clicks as made on the page, and the page's exported acts at each save.
- No harness code is here, and nothing from the page's source.
- Report hashes differ from AP's record where the harness rebuilt a reply. For example, AP's s237 reply 8008ca7d is
  e8d9aa35 here. The failure is the same.

Each case directory holds three files:
- clicks.txt: the clicks in page terms (section, block heading, button, dialog choice), with each decision text that
  changed, up to the failure.
- acts.json: the page's exported acts (its own output) at the first save after the failure.
- spec.txt: what the spec requires, with its citation, and the classification.

Cases and classification:

T1 (8 items): all HARNESS. The page is right in each, and no builder action is needed. None needs a cross-section
merge.
  t1-b6cd6c4-s83 (plain Reject, 1 item)          HARNESS: the model kept the old reply after a same-name re-rejection
  t1-1f1e129-s268 (Reject thing, 3 items)        HARNESS: as above
  t1-judge-ap-s47 / -s50 / -s63 (4 items)        HARNESS: the model took a rejected item's `about` from the reply it
                                                 was rejected on, not the latest reply it shows (CV-O2 "The proposal
                                                 shown for an item", "Scope across sections")

(c), Reject thing reaches an attribute that a merge or split reopened (S10):
  c-2ed987e-s237                                 PAGE. No cross-section merge.
  c-judge-ap2-s12                                PAGE. No cross-section merge. Same family, with a split.

S9 "another name":
  s9-bf82236-s123                                HARNESS on the S9 point (as s47/s50/s63). Also involves
                                                 cross-section merges (steps 18 and 24), so S2 family as well.

The unclassified cases:
  u-1f1e129-s56 (Reject thing scope)             S2 family, goes with the reversal (cross-section merges, steps 26-27)
  u-m8-p-a-s25 (Split dialog refusal)            S2 family, goes with the reversal (cross-section merge, step 7)
  u-judge-ap-s18 (Undo merge enabled)            S2 family, goes with the reversal (inferred: a cross-section merge
                                                 on the same block; the plain case W-PRO8-Δ35 passes)
  u-judge-ap2-s62 (Reject thing scope)           S2 family, goes with the reversal (cross-section merge, step 12)
  judge-ap2 "acts outside their keys"            s12 is case (c) above. s86 and s113 are of the same family (AP).

The two harness defects are the judge's to fix. Fixing them removes the T1 failures and s123's S9 failure from the
counts.
