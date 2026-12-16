#!/bin/sh
# prop-008 M8 mutants at 86fc9d6 (page 71d4f8cf): service mutants under the judge's runner; page mutants under H-O1,
# H-O3 and V-O (n=30). Clean baselines first. Written by the SDD orchestrator (Claude, an agent).
M=C:/Users/aaron/sdd-wt/p8/review/proposals/prop-008/m8/mutants
LOGS=$M/logs; mkdir -p "$LOGS"
C=86fc9d6
W=C:/Users/aaron/sdd-wt/mut8
echo "== clean baselines on prop-008 ($C)"
python -I "$M/make-v3.py" C:/Users/aaron/sdd-wt/p8 $C $W __none__ >/dev/null 2>&1
git -C C:/Users/aaron/sdd-wt/p8 worktree add -q --detach $W/p0-clean $C 2>/dev/null; (cd $W/p0-clean && node tools/build-site.mjs >/dev/null 2>&1)
echo "p0-clean page $(sha256sum $W/p0-clean/dist/index.html | cut -c1-16)"
(cd $W/p0-clean && node tools/run-witnesses.mjs > "$LOGS/p0-clean.runner.log" 2>&1); echo "p0-clean runner exit=$? :: $(grep -iE '[0-9]+ pass' "$LOGS/p0-clean.runner.log" | tail -1)"
(cd $W/p0-clean && node harness/h-o1.mjs --out "$LOGS/p0-clean.h-o1.json" > "$LOGS/p0-clean.h-o1.log" 2>&1); echo "p0-clean H-O1 exit=$? :: $(grep -c '^PASS' "$LOGS/p0-clean.h-o1.log") PASS, $(grep -c '^FAIL' "$LOGS/p0-clean.h-o1.log") FAIL :: $(grep '^FAIL' "$LOGS/p0-clean.h-o1.log" | cut -c1-70 | tr '\n' ' ')"
(cd $W/p0-clean && node harness/h-o3.mjs --out "$LOGS/p0-clean.h-o3.json" > "$LOGS/p0-clean.h-o3.log" 2>&1); echo "p0-clean H-O3 exit=$? :: $(grep -c '^PASS' "$LOGS/p0-clean.h-o3.log") PASS, $(grep -c '^FAIL' "$LOGS/p0-clean.h-o3.log") FAIL"
(cd $W/p0-clean && node harness/props/v-o10.mjs --n 30 --seed m4-v1.0-vo --jobs 3 --out "$LOGS/p0-clean.v-o10.json" > "$LOGS/p0-clean.v-o10.log" 2>&1); echo "p0-clean V-O exit=$? :: $(tail -1 "$LOGS/p0-clean.v-o10.log")"
python -I "$M/make-v3.py" C:/Users/aaron/sdd-wt/p8 $C $W
for d in $W/s*/; do
  n=$(basename "$d")
  (cd "$d" && node tools/run-witnesses.mjs > "$LOGS/$n.runner.log" 2>&1)
  echo "$n runner exit=$? :: $(grep -iE '[0-9]+ pass' "$LOGS/$n.runner.log" | tail -1) :: failing: $(grep -E '^(FAIL|✗|not ok)' "$LOGS/$n.runner.log" | head -6 | cut -c1-60 | tr '\n' ' ')"
done
for d in $W/p[1-9]*/; do
  n=$(basename "$d")
  (cd "$d" && node harness/h-o1.mjs --out "$LOGS/$n.h-o1.json" > "$LOGS/$n.h-o1.log" 2>&1)
  echo "$n H-O1 exit=$? :: $(grep -c '^PASS' "$LOGS/$n.h-o1.log") PASS, $(grep -c '^FAIL' "$LOGS/$n.h-o1.log") FAIL :: $(grep '^FAIL' "$LOGS/$n.h-o1.log" | cut -c1-60 | head -4 | tr '\n' ' ')"
  (cd "$d" && node harness/h-o3.mjs --out "$LOGS/$n.h-o3.json" > "$LOGS/$n.h-o3.log" 2>&1)
  echo "$n H-O3 exit=$? :: $(grep -c '^PASS' "$LOGS/$n.h-o3.log") PASS, $(grep -c '^FAIL' "$LOGS/$n.h-o3.log") FAIL :: $(grep '^FAIL' "$LOGS/$n.h-o3.log" | cut -c1-60 | head -4 | tr '\n' ' ')"
  case $n in p3*) continue ;; esac
  (cd "$d" && node harness/props/v-o10.mjs --n 30 --seed m4-v1.0-vo --jobs 3 --out "$LOGS/$n.v-o10.json" > "$LOGS/$n.v-o10.log" 2>&1)
  echo "$n V-O exit=$? :: $(tail -1 "$LOGS/$n.v-o10.log")"
done
echo DONE
