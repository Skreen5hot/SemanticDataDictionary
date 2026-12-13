#!/bin/sh
# H-S1 (SDD-service §10): the acceptance runner and the property suites, run in a container with networking disabled and
# the network guard (harness/netguard.mjs, SDD-operator H-O2) preloaded into every node process, children included,
# through NODE_OPTIONS. Every guarded process appends any attempted network call to $NETGUARD_LOG. Written by the
# judge (an agent). Usage, from the repository root on the host:
#   docker run --rm --network none -v "$PWD":/w -w /w node:22 sh harness/h-s1.sh <out-dir> [scale] [seed]
#
# Exit status (registrar's review of eb3de95, point 7): one word per check in <out-dir>/summary.txt, and
#   0  pass        every check ran to completion and passed, at the stated n;
#   1  fail        any check failed: the runner (a failed witness, or a non-zero exit), a property suite (a violated
#                  clause, or a non-zero exit with no verdict to explain it), a guard control (the guard did not log a
#                  planted attempt, in the process or in a child), or a non-empty guard log (an attempted network call);
#   3  incomplete  nothing failed, but coverage is not complete: a witness pending, a suite that did not run or did
#                  not finish, a case that did not complete, a clause not judged at this size (V-S10's coverage below
#                  16 runs), or a run below the stated n (scale < 1; tools/props-verdict.mjs --require-full).
# A failure outranks incompleteness. Outside H-S1's scope, and said so in the summary: V-S1's browser half (the
# container has no browser; release verification judges it).
#   H_S1_ONLY  the property suites to run (default all ten); any other set leaves the run incomplete.
set -u
OUT=${1:-h-s1}; SCALE=${2:-1}; SEED=${3:-h-s1}
ALL=V-S1,V-S2,V-S3,V-S4,V-S5,V-S6,V-S7,V-S8,V-S9,V-S10
ONLY=${H_S1_ONLY:-$ALL}
mkdir -p "$OUT"
OUTA=$(cd "$OUT" && (pwd -W 2>/dev/null || pwd))
LOG=$OUTA/netguard.log; : > "$LOG"
ROOT=$(pwd -W 2>/dev/null || pwd); case "$ROOT" in [A-Za-z]:*) URL="file:///$ROOT";; *) URL="file://$ROOT";; esac
export NETGUARD_LOG="$LOG" NODE_OPTIONS="--import=$URL/harness/netguard.mjs"
{ echo "NODE_OPTIONS=$NODE_OPTIONS"; echo "node $(node --version)"; uname -sm; echo "scale $SCALE, seed $SEED, suites $ONLY"; echo "network interfaces:"; cat /proc/net/dev 2>/dev/null | tail -n +3 | cut -d: -f1; } > "$OUT/environment.txt"
SUM=$OUT/summary.txt; : > "$SUM"; FAILS=0; INCOMPLETE=0
res() { # <PASS|FAIL|INCOMPLETE|SCOPE> <check> <detail>
  echo "$1  $2: $3" >> "$SUM"
  case $1 in FAIL) FAILS=$((FAILS + 1));; INCOMPLETE) INCOMPLETE=$((INCOMPLETE + 1));; esac
}
lines() { if [ -f "$1" ]; then wc -l < "$1" | tr -d ' '; else echo 0; fi; }

# Guard controls: the guard logs an attempt in the process and in a child it spawns, so an empty log means none was made.
: > "$OUT/control.log"; : > "$OUT/control-child.log"
NETGUARD_LOG="$OUTA/control.log" node -e "fetch('http://example.invalid/').catch(() => {}); try { require('node:net').connect(80, 'example.invalid'); } catch {}" 2>/dev/null
n=$(lines "$OUT/control.log")
if [ "$n" = 2 ]; then res PASS "guard control (process)" "a guarded fetch and net.connect are logged, $n of 2 lines"
else res FAIL "guard control (process)" "$n of 2 lines logged: the guard does not record attempts, so an empty guard log proves nothing"; fi
NETGUARD_LOG="$OUTA/control-child.log" node -e "require('node:child_process').spawnSync(process.execPath, ['-e', \"fetch('http://example.invalid/').catch(() => {})\"], { stdio: 'ignore' })" 2>/dev/null
n=$(lines "$OUT/control-child.log")
if [ "$n" = 1 ]; then res PASS "guard control (child)" "a fetch in a child node process is logged, $n of 1 line"
else res FAIL "guard control (child)" "$n of 1 line logged: children are not guarded"; fi

# The acceptance runner (every W-*): its total line is "<p> pass, <f> fail, <s> skip (pending)".
node tools/run-witnesses.mjs > "$OUT/runner.txt" 2>&1; rc=$?
tot=$(grep -E '^[0-9]+ pass, [0-9]+ fail, [0-9]+ skip' "$OUT/runner.txt" | tail -1)
p=$(echo "$tot" | sed -n 's/^\([0-9]*\) pass, \([0-9]*\) fail, \([0-9]*\) skip.*/\1/p'); f=$(echo "$tot" | sed -n 's/^\([0-9]*\) pass, \([0-9]*\) fail, \([0-9]*\) skip.*/\2/p'); s=$(echo "$tot" | sed -n 's/^\([0-9]*\) pass, \([0-9]*\) fail, \([0-9]*\) skip.*/\3/p')
if [ -z "$tot" ]; then
  if [ "$rc" != 0 ]; then res FAIL "runner" "exit $rc, no total line"; else res INCOMPLETE "runner" "exit 0 but no total line: the runner did not finish"; fi
elif [ "$f" != 0 ] || [ "$rc" != 0 ]; then res FAIL "runner" "$p pass, $f fail, $s pending, exit $rc"
elif [ "$s" != 0 ] || [ "$p" = 0 ]; then res INCOMPLETE "runner" "$p pass, 0 fail, $s pending: a pending witness is not a pass"
else res PASS "runner" "$p pass, 0 fail, 0 pending, exit 0"; fi

# The property suites under the guard, judged by tools/props-verdict.mjs (0 pass, 1 violated, 3 incomplete).
rm -f "$OUT/properties.json"
node harness/props/v-s.mjs --scale "$SCALE" --g3 1 --no-browser --only "$ONLY" --seed "$SEED" --out "$OUT/properties.json" > "$OUT/properties.log" 2>&1; rc=$?
node tools/props-verdict.mjs "$OUT/properties.json" --title "H-S1 properties" --expect "$ALL" --require-full > "$OUT/properties-verdict.txt" 2>&1; vr=$?
why=$(grep -o '"reasons":\[[^]]*\]' "$OUT/properties-verdict.txt" | head -1)
case "$vr" in
  0) if [ "$rc" = 0 ]; then res PASS "property suites" "every suite ran at the stated n and passed"; else res FAIL "property suites" "the verdict is pass but the suite exited $rc"; fi;;
  1) res FAIL "property suites" "violated (suite exit $rc); see properties-verdict.txt";;
  3) res INCOMPLETE "property suites" "incomplete (suite exit $rc): $why";;
  *) res FAIL "property suites" "the verdict tool exited $vr";;
esac
res SCOPE "V-S1 browser half" "not in H-S1 (no browser in the container); judged by release verification"

# The guard log: every guarded process without a log of its own wrote here.
b=$(wc -c < "$LOG" | tr -d ' ')
if [ "$b" = 0 ]; then res PASS "guard log" "empty: no network attempt"
else res FAIL "guard log" "$b bytes, $(lines "$LOG") attempt(s); first: $(head -1 "$LOG" | cut -c1-200)"; fi

if [ "$FAILS" -gt 0 ]; then V=fail; X=1; elif [ "$INCOMPLETE" -gt 0 ]; then V=incomplete; X=3; else V=pass; X=0; fi
echo "H-S1 $V (exit $X): $FAILS failed, $INCOMPLETE incomplete" >> "$SUM"
cat "$SUM"
exit $X
