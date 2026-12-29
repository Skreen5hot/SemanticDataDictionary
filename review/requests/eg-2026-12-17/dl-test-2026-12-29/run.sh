#!/bin/sh
# Reruns SDD's OWL 2 DL test of P3's value carrier (2026-12-29).
# Usage: sh run.sh <path to robot.jar> <path to an SDD checkout>
# Needs Java 11 or later and ROBOT 1.9.11. Writes only in a folder named out/ beside this script.
# Each result is compared with the expected one in README.md. The script exits 0 only when every command
# ran and every result is as expected; a tool that fails is reported as ERROR, never as a result.
set -u
if [ $# -ne 2 ]; then echo "usage: sh run.sh <robot.jar> <SDD checkout>" >&2; exit 2; fi
JAR="$1"; SDD="$2"; HERE=$(cd "$(dirname "$0")" && pwd); OUT="$HERE/out"
[ -f "$JAR" ] || { echo "ERROR: no ROBOT jar at $JAR" >&2; exit 2; }
command -v java >/dev/null 2>&1 || { echo "ERROR: java is not on PATH" >&2; exit 2; }
for f in "$SDD/vendor/cco-upstream/CommonCoreOntologiesMerged.ttl" "$SDD/vendor/ontology-template/bfo-disjointness.ttl"; do
  [ -f "$f" ] || { echo "ERROR: missing $f" >&2; exit 2; }
done
mkdir -p "$OUT"
R="java -Xmx4g -jar $JAR"
FAIL=0

# profile <input> <report>: prints in, NOT-in or ERROR, from the report ROBOT writes, not from its exit code.
profile() {
  rm -f "$2"
  $R validate-profile --profile DL --input "$1" --output "$2" >"$2.log" 2>&1
  if [ -f "$2" ] && grep -q "Ontology and imports closure in profile" "$2"; then echo in
  elif [ -f "$2" ] && grep -q "NOT in profile" "$2"; then echo NOT-in
  else echo ERROR; fi
}
# reason <input> <output>: consistent only when HermiT succeeds and writes its output; inconsistent only on
# ROBOT's own inconsistency report; anything else is ERROR.
reason() {
  rm -f "$2"
  if $R reason --reasoner HermiT --input "$1" --output "$2" >"$2.log" 2>&1 && [ -s "$2" ]; then echo consistent
  elif grep -q "The ontology is inconsistent" "$2.log"; then echo inconsistent
  else echo ERROR; fi
}
# check <label> <got> <expected>
check() {
  if [ "$2" = "$3" ]; then echo "  $1: $2 (as expected)"
  else echo "  $1: $2, EXPECTED $3"; FAIL=1; fi
}

echo "== Minimal ontologies (no CCO)"
for c in "t1-rdfvalue NOT-in AnnotationAssertion 0" "t2-sddpvalue in DataPropertyAssertion 1" \
         "t3-rdfvalue-declared NOT-in DataPropertyAssertion 1"; do
  set -- $c; f=$1
  echo "$f"
  check "OWL 2 DL" "$(profile "$HERE/$f.ttl" "$OUT/$f.profile.txt")" "$2"
  rm -f "$OUT/$f.ofn"
  if $R convert --input "$HERE/$f.ttl" --format ofn --output "$OUT/$f.ofn" >"$OUT/$f.ofn.log" 2>&1 && [ -s "$OUT/$f.ofn" ]; then
    parse=$(grep -o -E '^(AnnotationAssertion|DataPropertyAssertion)\(' "$OUT/$f.ofn" | head -1 | tr -d '(')
  else parse=ERROR; fi
  check "parsed as" "${parse:-none}" "$3"
  rm -f "$OUT/$f-five.ofn"
  if $R reason --reasoner HermiT --input "$HERE/$f-five.ttl" --axiom-generators ClassAssertion --include-indirect true \
       --output "$OUT/$f-five.ofn" >"$OUT/$f-five.log" 2>&1 && [ -s "$OUT/$f-five.ofn" ]; then
    five=$(grep -c 'ClassAssertion(ex:Five ex:V)' "$OUT/$f-five.ofn")
  else five=ERROR; fi
  check "V inferred Five" "$five" "$4"
done

echo "== Realistic cases: CCO and BFO disjointness"
rm -f "$OUT/base.owl"
if ! $R merge --input "$SDD/vendor/cco-upstream/CommonCoreOntologiesMerged.ttl" \
       --input "$SDD/vendor/ontology-template/bfo-disjointness.ttl" --output "$OUT/base.owl" >"$OUT/base.log" 2>&1 \
     || [ ! -s "$OUT/base.owl" ]; then
  echo "ERROR: could not merge CCO and BFO disjointness" >&2; exit 1
fi
echo "base (CCO and BFO disjointness)"
check "OWL 2 DL" "$(profile "$OUT/base.owl" "$OUT/base.profile.txt")" in
check "HermiT" "$(reason "$OUT/base.owl" "$OUT/base.reasoned.owl")" consistent
for c in "A-hastextvalue in inconsistent" "B-rdfvalue NOT-in consistent" "C-sddpvalue in consistent" \
         "D-ccointeger in inconsistent"; do
  set -- $c; f=$1
  echo "$f"
  rm -f "$OUT/$f.owl"
  if $R merge --input "$OUT/base.owl" --input "$HERE/$f.ttl" --output "$OUT/$f.owl" >"$OUT/$f.log" 2>&1 && [ -s "$OUT/$f.owl" ]; then
    check "OWL 2 DL" "$(profile "$OUT/$f.owl" "$OUT/$f.profile.txt")" "$2"
    check "HermiT" "$(reason "$OUT/$f.owl" "$OUT/$f.reasoned.owl")" "$3"
  else echo "  ERROR: could not merge $f"; FAIL=1; fi
done

if [ "$FAIL" -eq 0 ]; then echo "== All results as expected"; else echo "== Some results are not as expected, or a command failed"; fi
exit "$FAIL"
