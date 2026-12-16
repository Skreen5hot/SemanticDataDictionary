#!/bin/sh
# prop-008 M8 mutants at the final commit 0247356 (page 8bad6d02) with the judge's phase 2a harness. Service mutants
# under the runner; page mutants under H-O1, H-O3, V-O n=30 (with the pins) and V-O on the recorded seeds of this
# round (CI 704f416 sessions 90,120; CI 5274a24 session 100; m4 session 60). Clean baselines first.
# Written by the SDD orchestrator (Claude, an agent).
M=C:/Users/aaron/sdd-wt/p8/review/proposals/prop-008/m8/mutants
LOGS=$M/logs-final; mkdir -p "$LOGS"
C=0247356
W=C:/Users/aaron/sdd-wt/mut8
vo_seeds() { # $1 worktree, $2 name
  (cd "$1" && node harness/props/v-o10.mjs --seed rc-vo-704f416aa853be23fdb6254b9bb6dac208e00c7b --sessions 90,120 --n 121 --no-pins --jobs 2 --out "$LOGS/$2.seeds-704f416.json" > "$LOGS/$2.seeds-704f416.log" 2>&1); a=$?
  (cd "$1" && node harness/props/v-o10.mjs --seed rc-vo-5274a241ae7cfb24dfc5db15b3d1c3500de021a6 --sessions 100 --n 101 --no-pins --jobs 1 --out "$LOGS/$2.seeds-5274a24.json" > "$LOGS/$2.seeds-5274a24.log" 2>&1); b=$?
  (cd "$1" && node harness/props/v-o10.mjs --seed m4-v1.0-vo --sessions 60 --n 61 --no-pins --jobs 1 --out "$LOGS/$2.seeds-m4-60.json" > "$LOGS/$2.seeds-m4-60.log" 2>&1); c=$?
  echo "$2 V-O recorded seeds exit: 704f416=$a 5274a24=$b m4-60=$c"
}
vo_fails() { grep -E "FAIL" "$1" | sed -E 's/^ *//' | cut -c1-110 | sort | uniq -c | head -5 | tr '\n' ';'; }
python -I "$M/make-v3.py" C:/Users/aaron/sdd-wt/p8 $C $W
git -C C:/Users/aaron/sdd-wt/p8 worktree remove --force $W/p0-clean 2>/dev/null; rm -rf $W/p0-clean
git -C C:/Users/aaron/sdd-wt/p8 worktree add -q --detach $W/p0-clean $C 2>/dev/null; (cd $W/p0-clean && node tools/build-site.mjs >/dev/null 2>&1)
echo "== clean on $C: page $(sha256sum $W/p0-clean/dist/index.html | cut -c1-16)"
(cd $W/p0-clean && node tools/run-witnesses.mjs > "$LOGS/p0-clean.runner.log" 2>&1); echo "p0-clean runner exit=$? :: $(grep -iE '[0-9]+ pass' "$LOGS/p0-clean.runner.log" | tail -1)"
(cd $W/p0-clean && node harness/h-o1.mjs --out "$LOGS/p0-clean.h-o1.json" > "$LOGS/p0-clean.h-o1.log" 2>&1); echo "p0-clean H-O1 exit=$? :: $(grep -c '^PASS' "$LOGS/p0-clean.h-o1.log") PASS, $(grep -c '^FAIL' "$LOGS/p0-clean.h-o1.log") FAIL"
(cd $W/p0-clean && node harness/h-o3.mjs --out "$LOGS/p0-clean.h-o3.json" > "$LOGS/p0-clean.h-o3.log" 2>&1); echo "p0-clean H-O3 exit=$? :: $(grep -c '^PASS' "$LOGS/p0-clean.h-o3.log") PASS, $(grep -c '^FAIL' "$LOGS/p0-clean.h-o3.log") FAIL"
(cd $W/p0-clean && node harness/props/v-o10.mjs --n 30 --seed m4-v1.0-vo --jobs 2 --out "$LOGS/p0-clean.v-o10.json" > "$LOGS/p0-clean.v-o10.log" 2>&1); echo "p0-clean V-O n=30 exit=$? :: $(vo_fails "$LOGS/p0-clean.v-o10.log")"
vo_seeds $W/p0-clean p0-clean
for d in $W/s*/; do
  n=$(basename "$d")
  (cd "$d" && node tools/run-witnesses.mjs > "$LOGS/$n.runner.log" 2>&1)
  echo "$n runner exit=$? :: $(grep -iE '[0-9]+ pass' "$LOGS/$n.runner.log" | tail -1)"
done
for d in $W/p[1-9]*/; do
  n=$(basename "$d")
  (cd "$d" && node harness/h-o1.mjs --out "$LOGS/$n.h-o1.json" > "$LOGS/$n.h-o1.log" 2>&1)
  echo "$n H-O1 exit=$? :: $(grep -c '^PASS' "$LOGS/$n.h-o1.log") PASS, $(grep -c '^FAIL' "$LOGS/$n.h-o1.log") FAIL :: $(grep '^FAIL' "$LOGS/$n.h-o1.log" | cut -c1-50 | head -3 | tr '\n' ' ')"
  (cd "$d" && node harness/h-o3.mjs --out "$LOGS/$n.h-o3.json" > "$LOGS/$n.h-o3.log" 2>&1)
  echo "$n H-O3 exit=$? :: $(grep -c '^PASS' "$LOGS/$n.h-o3.log") PASS, $(grep -c '^FAIL' "$LOGS/$n.h-o3.log") FAIL"
  case $n in p3*) continue ;; esac
  (cd "$d" && node harness/props/v-o10.mjs --n 30 --seed m4-v1.0-vo --jobs 2 --out "$LOGS/$n.v-o10.json" > "$LOGS/$n.v-o10.log" 2>&1)
  echo "$n V-O n=30 exit=$? :: $(vo_fails "$LOGS/$n.v-o10.log")"
  vo_seeds "$d" "$n"
done
echo DONE
