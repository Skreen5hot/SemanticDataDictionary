#!/bin/sh
# prop-008 M6 mutants at 25c0fc1: service mutants under the judge's runner; page mutants under H-O1, H-O3 and V-O (n=30).
M=C:/Users/aaron/AppData/Local/Temp/claude/s/945613247032/scratchpad/mutants
LOGS=$M/logs-m6; mkdir -p "$LOGS"
C=25c0fc1
echo "== clean baseline V-O n=30 on prop-008 ($C)"
(cd C:/Users/aaron/sdd-wt/p8 && node harness/props/v-o10.mjs --n 30 --seed m4-v1.0-vo --jobs 3 --out "$LOGS/p0-clean.v-o10.json" > "$LOGS/p0-clean.v-o10.log" 2>&1)
echo "p0-clean V-O exit=$? :: $(tail -1 "$LOGS/p0-clean.v-o10.log")"
python -I "$M/make-v2.py" C:/Users/aaron/sdd-wt/p8 $C C:/Users/aaron/sdd-wt/mut
for d in C:/Users/aaron/sdd-wt/mut/s*/; do
  n=$(basename "$d")
  (cd "$d" && node tools/run-witnesses.mjs > "$LOGS/$n.runner.log" 2>&1)
  echo "$n runner exit=$? :: $(grep -iE '[0-9]+ pass' "$LOGS/$n.runner.log" | tail -1) :: failing: $(grep -E '^(FAIL|✗|not ok)' "$LOGS/$n.runner.log" | head -6 | tr '\n' ' ')"
done
for d in C:/Users/aaron/sdd-wt/mut/p*/; do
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
