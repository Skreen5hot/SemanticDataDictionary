#!/bin/sh
# prop-008 M8 page mutants at the final candidate commit 4ab8a6e (page 3737e3df) with the judge's Task N harness.
# Only site/session.mjs changed since 0247356, so the service mutants s1-s14 (run-v3b.out.txt) stand and are not rerun.
# Page mutants p1-p14 under H-O1, H-O3, V-O n=30 (with the pins), the recorded seeds (704f416 90,120; 5274a24 100;
# m4 60; m8-m-a; m8-m-b twice, since 243's order turns on timing) and the judge's standalone repros of J-M8-2 (with the
# confirmation) and J-M8-4, compared with the clean page's output. Clean baselines first.
# Written by the SDD orchestrator (Claude, an agent).
M=C:/Users/aaron/sdd-wt/p8/review/proposals/prop-008/m8/mutants
P8=C:/Users/aaron/sdd-wt/p8
LOGS=$M/logs-n; mkdir -p "$LOGS"
C=4ab8a6e
W=C:/Users/aaron/sdd-wt/mut8
export NODE_PATH=C:/Users/aaron/sdd-wt/node_modules
vo_seeds() { # $1 worktree, $2 name
  (cd "$1" && node harness/props/v-o10.mjs --seed rc-vo-704f416aa853be23fdb6254b9bb6dac208e00c7b --sessions 90,120 --n 121 --no-pins --jobs 2 --out "$LOGS/$2.seeds-704f416.json" > "$LOGS/$2.seeds-704f416.log" 2>&1); a=$?
  (cd "$1" && node harness/props/v-o10.mjs --seed rc-vo-5274a241ae7cfb24dfc5db15b3d1c3500de021a6 --sessions 100 --n 101 --no-pins --jobs 1 --out "$LOGS/$2.seeds-5274a24.json" > "$LOGS/$2.seeds-5274a24.log" 2>&1); b=$?
  (cd "$1" && node harness/props/v-o10.mjs --seed m4-v1.0-vo --sessions 60 --n 61 --no-pins --jobs 1 --out "$LOGS/$2.seeds-m4-60.json" > "$LOGS/$2.seeds-m4-60.log" 2>&1); c=$?
  (cd "$1" && node harness/props/v-o10.mjs --recorded m8-m-a --no-pins --jobs 2 --out "$LOGS/$2.rec-m8-m-a.json" > "$LOGS/$2.rec-m8-m-a.log" 2>&1); d=$?
  (cd "$1" && node harness/props/v-o10.mjs --recorded m8-m-b --no-pins --jobs 1 --out "$LOGS/$2.rec-m8-m-b-1.json" > "$LOGS/$2.rec-m8-m-b-1.log" 2>&1); e=$?
  (cd "$1" && node harness/props/v-o10.mjs --recorded m8-m-b --no-pins --jobs 1 --out "$LOGS/$2.rec-m8-m-b-2.json" > "$LOGS/$2.rec-m8-m-b-2.log" 2>&1); f=$?
  echo "$2 V-O recorded seeds exit: 704f416=$a 5274a24=$b m4-60=$c m8-m-a=$d m8-m-b=$e,$f"
}
repros() { # $1 worktree, $2 name: J-M8-2 (with the confirmation) and J-M8-4, output compared with the clean page's
  (cd "$P8" && node review/proposals/prop-008/m8/j-m8-2/repro.mjs --confirm-a --dist "$1/dist" > "$LOGS/$2.repro-j-m8-2.txt" 2>&1)
  (cd "$P8" && node review/proposals/prop-008/m8/j-m8-4/repro.mjs --dist "$1/dist" > "$LOGS/$2.repro-j-m8-4.txt" 2>&1)
  r2=same; cmp -s "$LOGS/$2.repro-j-m8-2.txt" "$LOGS/p0-clean.repro-j-m8-2.txt" || r2=DIFFERS
  r4=same; cmp -s "$LOGS/$2.repro-j-m8-4.txt" "$LOGS/p0-clean.repro-j-m8-4.txt" || r4=DIFFERS
  echo "$2 repros vs clean: J-M8-2=$r2 J-M8-4=$r4 :: J-M8-4 verdicts off: $(grep '^VERDICT' "$LOGS/$2.repro-j-m8-4.txt" | awk -F'[:(]' '{v=$2; sub(/^ +/,"",v); sub(/ +$/,"",v); w=$3; sub(/^want /,"",w); sub(/[),].*$/,"",w); if (index(w, v)!=1) n++} END{print n+0}')"
}
vo_fails() { grep -E "FAIL" "$1" | sed -E 's/^ *//' | cut -c1-110 | sort | uniq -c | head -5 | tr '\n' ';'; }
python -I "$M/make-v3.py" "$P8" $C $W p1-confirm-no-act p2-chooser-offers-failing p3-v3-current-engine p4-nulleq-no-by-at p5-recheck-is-latest p6-scope-decided-only p7-referent-any-reply p8-merge-not-anchored p9-split-first-block p10-note-key-undetermined p11-confirm-not-anchored p12-relation-not-cleared p13-anchored-on-other-reply-survivor p14-note-names-unwritten-key
git -C "$P8" worktree remove --force $W/p0-clean 2>/dev/null; rm -rf $W/p0-clean
git -C "$P8" worktree add -q --detach $W/p0-clean $C 2>/dev/null; (cd $W/p0-clean && node tools/build-site.mjs >/dev/null 2>&1)
echo "== clean on $C: page $(sha256sum $W/p0-clean/dist/index.html | cut -c1-16)"
(cd $W/p0-clean && node harness/h-o1.mjs --out "$LOGS/p0-clean.h-o1.json" > "$LOGS/p0-clean.h-o1.log" 2>&1); echo "p0-clean H-O1 exit=$? :: $(grep -c '^PASS' "$LOGS/p0-clean.h-o1.log") PASS, $(grep -c '^FAIL' "$LOGS/p0-clean.h-o1.log") FAIL"
(cd $W/p0-clean && node harness/h-o3.mjs --out "$LOGS/p0-clean.h-o3.json" > "$LOGS/p0-clean.h-o3.log" 2>&1); echo "p0-clean H-O3 exit=$? :: $(grep -c '^PASS' "$LOGS/p0-clean.h-o3.log") PASS, $(grep -c '^FAIL' "$LOGS/p0-clean.h-o3.log") FAIL"
(cd $W/p0-clean && node harness/props/v-o10.mjs --n 30 --seed m4-v1.0-vo --jobs 2 --out "$LOGS/p0-clean.v-o10.json" > "$LOGS/p0-clean.v-o10.log" 2>&1); echo "p0-clean V-O n=30 exit=$? :: $(vo_fails "$LOGS/p0-clean.v-o10.log")"
vo_seeds $W/p0-clean p0-clean
(cd "$P8" && node review/proposals/prop-008/m8/j-m8-2/repro.mjs --confirm-a --dist "$W/p0-clean/dist" > "$LOGS/p0-clean.repro-j-m8-2.txt" 2>&1)
(cd "$P8" && node review/proposals/prop-008/m8/j-m8-4/repro.mjs --dist "$W/p0-clean/dist" > "$LOGS/p0-clean.repro-j-m8-4.txt" 2>&1)
(cd "$P8" && node review/proposals/prop-008/m8/j-m8-2/repro.mjs --confirm-a --dist "$W/p0-clean/dist" > "$LOGS/p0-clean.repro-j-m8-2.again.txt" 2>&1)
cmp -s "$LOGS/p0-clean.repro-j-m8-2.txt" "$LOGS/p0-clean.repro-j-m8-2.again.txt" && echo "p0-clean J-M8-2 repro is stable" || echo "p0-clean J-M8-2 repro is NOT stable: compare by verdict only"
repros $W/p0-clean p0-clean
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
  repros "$d" "$n"
done
echo DONE
