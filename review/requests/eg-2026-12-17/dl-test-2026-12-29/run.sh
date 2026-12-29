#!/bin/sh
# Reruns SDD's OWL 2 DL test of P3's value carrier (2026-12-29).
# Usage: sh run.sh <path to robot.jar> <path to an SDD checkout>
# Needs Java 11 or later. Writes only in a folder named out/ beside this script.
set -u
JAR="$1"; SDD="$2"; HERE=$(cd "$(dirname "$0")" && pwd); OUT="$HERE/out"; mkdir -p "$OUT"
R="java -Xmx4g -jar $JAR"

echo "== Minimal ontologies (no CCO)"
for f in t1-rdfvalue t2-sddpvalue t3-rdfvalue-declared; do
  $R validate-profile --profile DL --input "$HERE/$f.ttl" --output "$OUT/$f.profile.txt" >/dev/null 2>&1
  [ $? -eq 0 ] && prof=in || prof=NOT-in
  $R convert --input "$HERE/$f.ttl" --format ofn --output "$OUT/$f.ofn" >/dev/null 2>&1
  parse=$(grep -E '(AnnotationAssertion|DataPropertyAssertion)\(' "$OUT/$f.ofn" | cut -d'(' -f1 | head -1)
  $R reason --reasoner HermiT --input "$HERE/$f-five.ttl" --axiom-generators ClassAssertion --include-indirect true \
     --output "$OUT/$f-five.ofn" >/dev/null 2>&1
  five=$(grep -c 'ClassAssertion(ex:Five ex:V)' "$OUT/$f-five.ofn")
  echo "$f: OWL 2 DL $prof; parsed as $parse; V inferred Five: $five"
done

echo "== Realistic cases: CCO and BFO disjointness"
$R merge --input "$SDD/vendor/cco-upstream/CommonCoreOntologiesMerged.ttl" \
         --input "$SDD/vendor/ontology-template/bfo-disjointness.ttl" --output "$OUT/base.owl" >/dev/null 2>&1
for f in A-hastextvalue B-rdfvalue C-sddpvalue D-ccointeger; do
  $R merge --input "$OUT/base.owl" --input "$HERE/$f.ttl" --output "$OUT/$f.owl" >/dev/null 2>&1
  $R validate-profile --profile DL --input "$OUT/$f.owl" --output "$OUT/$f.profile.txt" >/dev/null 2>&1
  [ $? -eq 0 ] && prof=in || prof=NOT-in
  if $R reason --reasoner HermiT --input "$OUT/$f.owl" --output "$OUT/$f.reasoned.owl" 2>&1 | grep -q "inconsistent"; then
    res=inconsistent; else res=consistent; fi
  echo "$f: OWL 2 DL $prof; HermiT $res"
done
