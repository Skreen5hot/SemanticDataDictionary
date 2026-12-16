#!/bin/sh
# prop-008 M8: p15 (undoes J-M8-5) at 05d260d (page 7872cf8a) with the judge's Task O harness 571a21b, against a clean
# build of the same commit: H-O1, H-O3, V-O n=30, the recorded set 4ab8a6e (sessions 61, 101) and the judge's J-M8-5
# repro (compared by its VERDICT lines). Written by the SDD orchestrator (Claude, an agent).
M=C:/Users/aaron/sdd-wt/p8/review/proposals/prop-008/m8/mutants
P8=C:/Users/aaron/sdd-wt/p8
LOGS=$M/logs-p15; mkdir -p "$LOGS"
C=05d260d
W=C:/Users/aaron/sdd-wt/mut8
export NODE_PATH=C:/Users/aaron/sdd-wt/node_modules
python -I "$M/make-v3.py" "$P8" $C $W p15-goto-confirmation-any-section
git -C "$P8" worktree add -q --detach $W/p0-clean $C 2>/dev/null; (cd $W/p0-clean && node tools/build-site.mjs >/dev/null 2>&1)
for n in p0-clean p15-goto-confirmation-any-section; do
  d=$W/$n
  echo "== $n page $(sha256sum $d/dist/index.html | cut -c1-16)"
  (cd "$d" && node harness/h-o1.mjs --out "$LOGS/$n.h-o1.json" > "$LOGS/$n.h-o1.log" 2>&1); echo "$n H-O1 exit=$? :: $(grep -c '^PASS' "$LOGS/$n.h-o1.log") PASS, $(grep -c '^FAIL' "$LOGS/$n.h-o1.log") FAIL :: $(grep '^FAIL' "$LOGS/$n.h-o1.log" | cut -c1-60 | head -3 | tr '\n' ' ')"
  (cd "$d" && node harness/h-o3.mjs --out "$LOGS/$n.h-o3.json" > "$LOGS/$n.h-o3.log" 2>&1); echo "$n H-O3 exit=$? :: $(grep -c '^PASS' "$LOGS/$n.h-o3.log") PASS, $(grep -c '^FAIL' "$LOGS/$n.h-o3.log") FAIL"
  (cd "$d" && node harness/props/v-o10.mjs --n 30 --seed m4-v1.0-vo --jobs 2 --out "$LOGS/$n.v-o10.json" > "$LOGS/$n.v-o10.log" 2>&1); echo "$n V-O n=30 exit=$?"
  (cd "$d" && node harness/props/v-o10.mjs --recorded 4ab8a6e --no-pins --jobs 1 --out "$LOGS/$n.rec-4ab8a6e.json" > "$LOGS/$n.rec-4ab8a6e.log" 2>&1); echo "$n --recorded 4ab8a6e exit=$? :: $(grep -E 'FAIL' "$LOGS/$n.rec-4ab8a6e.log" | sed -E 's/^ *//' | cut -c1-100 | sort -u | head -3 | tr '\n' ';')"
  (cd "$P8" && node review/proposals/prop-008/m8/j-m8-5/repro.mjs --dist "$d/dist" > "$LOGS/$n.repro-j-m8-5.txt" 2>&1); echo "$n J-M8-5 repro exit=$? :: $(grep '^VERDICT' "$LOGS/$n.repro-j-m8-5.txt" | tr '\n' ';')"
done
echo DONE
