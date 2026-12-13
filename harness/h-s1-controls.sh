#!/bin/sh
# Controls for H-S1's exit status (registrar's review of eb3de95, point 7): each plants one failure mode in a copy of
# the committed tree and runs harness/h-s1.sh there, which must exit as stated. Written by the judge (an agent).
#   sh harness/h-s1-controls.sh <out-dir>
# Each copy runs one small property suite (V-S3 at scale 0.05) and, except where the runner is the planted failure, a
# stub runner that prints a passing total; so the clean copy is incomplete (exit 3: nine suites absent, below the
# stated n), and each planted failure must turn that into a fail (exit 1). This script exits 0 only if every control
# gives its expected status.
#   clean              no plant                                              → 3 (incomplete, not pass)
#   runner-fails       the runner prints "0 pass, 1 fail" and exits 1         → 1
#   suite-fails        a property clause fails (harness/props/common.mjs)     → 1
#   suite-absent       the property harness exits before writing results      → 3
#   network-attempt    the runner attempts a fetch (logged by the guard)      → 1
#   guard-silent       harness/netguard.mjs blocks and logs nothing           → 1 (the guard controls fail)
set -u
OUT=${1:-h-s1-controls}; mkdir -p "$OUT"; OUTA=$(cd "$OUT" && (pwd -W 2>/dev/null || pwd))
SRC=$(pwd)
TMP=$(mktemp -d 2>/dev/null || echo "${TMPDIR:-/tmp}/h-s1-controls-$$"); mkdir -p "$TMP"
: > "$OUT/controls.txt"; BAD=0
STUB_PASS="console.log('1 pass, 0 fail, 0 skip (pending) — stub runner (H-S1 control)');"
plant() { # <name> <copy dir>
  case $1 in
    clean) printf '%s\n' "$STUB_PASS" > "$2/tools/run-witnesses.mjs";;
    runner-fails) printf '%s\n' "console.log('0 pass, 1 fail, 0 skip (pending) — planted failing runner'); process.exit(1);" > "$2/tools/run-witnesses.mjs";;
    suite-fails) printf '%s\n' "$STUB_PASS" > "$2/tools/run-witnesses.mjs"
      cat >> "$2/harness/props/common.mjs" <<'EOF'
// H-S1 control (planted): the first clause judged fails
{ const check = Prop.prototype.check; let planted = false; Prop.prototype.check = function (c, clause, ok, info) { if (!planted) { planted = true; return check.call(this, c, 'planted failing clause (H-S1 control)', 'planted', info); } return check.call(this, c, clause, ok, info); }; }
EOF
      ;;
    suite-absent) printf '%s\n' "$STUB_PASS" > "$2/tools/run-witnesses.mjs"; printf '%s\n' "process.exit(0);" > "$2/harness/props/v-s.mjs";;
    network-attempt) printf '%s\n' "await fetch('http://example.invalid/').catch(() => {}); $STUB_PASS" > "$2/tools/run-witnesses.mjs";;
    guard-silent) printf '%s\n' "$STUB_PASS" > "$2/tools/run-witnesses.mjs"; printf '%s\n' "// planted: a guard that neither blocks nor logs" > "$2/harness/netguard.mjs";;
  esac
}
for c in clean:3 runner-fails:1 suite-fails:1 suite-absent:3 network-attempt:1 guard-silent:1; do
  name=${c%%:*}; want=${c##*:}; D=$TMP/$name; rm -rf "$D"; mkdir -p "$D"
  git -C "$SRC" archive HEAD | tar -x -C "$D"
  plant "$name" "$D"
  (cd "$D" && H_S1_ONLY=V-S3 sh harness/h-s1.sh "$OUTA/$name" 0.05 "h-s1-control-$name" > /dev/null 2>&1); got=$?
  if [ "$got" = "$want" ]; then v=ok; else v=WRONG; BAD=$((BAD + 1)); fi
  echo "$v  $name: exit $got (want $want); $(tail -1 "$OUT/$name/summary.txt" 2>/dev/null)" >> "$OUT/controls.txt"
  rm -rf "$D"
done
rm -rf "$TMP"
cat "$OUT/controls.txt"
[ "$BAD" = 0 ]
