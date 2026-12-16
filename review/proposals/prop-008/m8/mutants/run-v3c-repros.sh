#!/bin/sh
# Rerun of run-v3c.sh's repro step: there the mutant worktree paths ended in "/" and the page never loaded (every
# mutant's repro timed out before its first step), so those lines say nothing. Clean H-O3 rerun as well (one
# W-PRJ-Δ5 timeout in run-v3c). Written by the SDD orchestrator (Claude, an agent).
M=C:/Users/aaron/sdd-wt/p8/review/proposals/prop-008/m8/mutants
P8=C:/Users/aaron/sdd-wt/p8
LOGS=$M/logs-n
W=C:/Users/aaron/sdd-wt/mut8
export NODE_PATH=C:/Users/aaron/sdd-wt/node_modules
for i in 1 2; do
  (cd $W/p0-clean && node harness/h-o3.mjs --out "$LOGS/p0-clean.h-o3.rerun$i.json" > "$LOGS/p0-clean.h-o3.rerun$i.log" 2>&1); echo "p0-clean H-O3 rerun $i exit=$? :: $(grep -c '^PASS' "$LOGS/p0-clean.h-o3.rerun$i.log") PASS, $(grep -c '^FAIL' "$LOGS/p0-clean.h-o3.rerun$i.log") FAIL"
done
for n in p0-clean p1-confirm-no-act p2-chooser-offers-failing p4-nulleq-no-by-at p5-recheck-is-latest p6-scope-decided-only p7-referent-any-reply p8-merge-not-anchored p9-split-first-block p10-note-key-undetermined p11-confirm-not-anchored p12-relation-not-cleared p13-anchored-on-other-reply-survivor p14-note-names-unwritten-key; do
  (cd "$P8" && node review/proposals/prop-008/m8/j-m8-2/repro.mjs --confirm-a --dist "$W/$n/dist" > "$LOGS/$n.repro-j-m8-2.txt" 2>&1); a=$?
  (cd "$P8" && node review/proposals/prop-008/m8/j-m8-4/repro.mjs --dist "$W/$n/dist" > "$LOGS/$n.repro-j-m8-4.txt" 2>&1); b=$?
  r2=same; cmp -s "$LOGS/$n.repro-j-m8-2.txt" "$LOGS/p0-clean.repro-j-m8-2.again.txt" || r2=DIFFERS
  r4=same; cmp -s "$LOGS/$n.repro-j-m8-4.txt" "$LOGS/p0-clean.repro-j-m8-4.txt" || r4=DIFFERS
  [ $n = p0-clean ] && r4=baseline
  echo "$n repros (exit $a,$b) vs clean: J-M8-2=$r2 J-M8-4=$r4"
done
echo DONE
