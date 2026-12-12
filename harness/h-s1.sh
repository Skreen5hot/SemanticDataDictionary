#!/bin/sh
# H-S1 (SDD-service §10): the acceptance runner and the property suites, run in a container with networking disabled and
# the network guard (harness/netguard.mjs, SDD-operator H-O2) preloaded into every node process, children included,
# through NODE_OPTIONS. Every guarded process appends any attempted network call to $NETGUARD_LOG; H-S1 holds when the
# log is empty at the end. Written by the judge (an agent). Usage, from the repository root on the host:
#   docker run --rm --network none -v "$PWD":/w -w /w node:22 sh harness/h-s1.sh <out-dir> [scale] [seed]
set -u
OUT=${1:-h-s1}; SCALE=${2:-0.25}; SEED=${3:-h-s1}
mkdir -p "$OUT"
LOG=$(cd "$OUT" && (pwd -W 2>/dev/null || pwd))/netguard.log; : > "$LOG"
ROOT=$(pwd -W 2>/dev/null || pwd); case "$ROOT" in [A-Za-z]:*) URL="file:///$ROOT";; *) URL="file://$ROOT";; esac
export NETGUARD_LOG="$LOG" NODE_OPTIONS="--import=$URL/harness/netguard.mjs"
{ echo "NODE_OPTIONS=$NODE_OPTIONS"; echo "node $(node --version)"; uname -sm; echo "network interfaces:"; cat /proc/net/dev 2>/dev/null | tail -n +3 | cut -d: -f1; } > "$OUT/environment.txt"
# control: the guard logs an attempt (so an empty log means none was made)
NETGUARD_LOG="$OUT/control.log" node -e "fetch('http://example.invalid/').catch(() => {}); try { require('node:net').connect(80, 'example.invalid'); } catch {}"
echo "control log lines (want 2): $(wc -l < "$OUT/control.log")" >> "$OUT/exits.txt"
node tools/run-witnesses.mjs >"$OUT/runner.txt" 2>&1; echo "runner exit $?" >> "$OUT/exits.txt"
node harness/props/v-s.mjs --scale "$SCALE" --g3 1 --no-browser --seed "$SEED" --out "$OUT/properties.json" > "$OUT/properties.log" 2>&1; echo "properties exit $?" >> "$OUT/exits.txt"
echo "guard log bytes: $(wc -c < "$LOG")" >> "$OUT/exits.txt"
cat "$OUT/exits.txt"
