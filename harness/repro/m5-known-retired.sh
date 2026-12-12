#!/bin/sh
# M5 finding (judge, an agent): a known thing that C-S6 retires by R-S40 in the same act that names it again is written
# both in `things` and in `retiredThings`, against V-S9 ("no key of things is in retiredThings") and R-S40 ("so that ...
# no key of things is ever in retiredThings"). Witness files only. Run from the repository root:
#   sh harness/repro/m5-known-retired.sh [cli]        (cli defaults to src/cli/sdd.mjs)
set -e
CLI=${1:-src/cli/sdd.mjs}; W=fixtures/witnesses/minimal; T=$(mktemp -d)
# 1. the skeleton of minimal-organization-v3 (Cost Center removed); minimal/sdd-things.jsonld has the thing
#    th:at:Organization/Cost Center, about which only Cost Center is; after the removal no attribute about it is a slot
node "$CLI" skeleton $W/inventory-v3.jsonld --out "$T/sk.jsonld"
# 2. C-S3 with --previous lists it under KNOWN THINGS (R-S41)
node "$CLI" prompt "$T/sk.jsonld" $W/inventory-v3.jsonld --previous $W/sdd-things.jsonld --out-dir "$T/p"
grep -c 'th:at:Organization/Cost Center' "$T/p/prompt-1-of-1.txt"
# 3. a reply naming it by its key, as the prompt allows; C-S4 validates it
SK=$(node -e "process.stdout.write(require('crypto').createHash('sha256').update(require('fs').readFileSync(process.argv[1])).digest('hex'))" "$T/sk.jsonld")
cat > "$T/reply.txt" <<EOF
{"skeletonSha256": "$SK", "batch": "1/1", "things": [], "mappings": [
{"key": "ot:Organization", "referent": "ot:Organization", "referentClass": "cco:ont00001180", "recordClass": "cco:ont00000853", "rationale": "The record describes an organization."},
{"key": "at:Organization/Name", "about": "th:at:Organization/Cost Center", "role": "designates", "iceClass": "cco:ont00000292", "rationale": "The value names the known thing."}]}
EOF
node "$CLI" check "$T/sk.jsonld" "$T/p/prompt-1-of-1.txt" "$T/reply.txt" --out "$T/report.jsonld"
echo '{"by": "Repro", "decisions": [{"key": "ot:Organization", "decision": "accept"}, {"key": "at:Organization/Name", "decision": "accept"}], "nullEquivalents": {}}' > "$T/decisions.json"
# 4. C-S6 with --previous minimal/sdd-things.jsonld
node "$CLI" accept "$T/sk.jsonld" $W/inventory-v3.jsonld "$T/decisions.json" --checked "$T/report.jsonld" "$T/reply.txt" --previous $W/sdd-things.jsonld --out "$T/sdd.jsonld"
node -e "const o = JSON.parse(require('fs').readFileSync(process.argv[1], 'utf8')); const r = new Set(o.retiredThings.map((t) => t.key)); const both = o.things.filter((t) => r.has(t.key)).map((t) => t.key); console.log(both.length ? 'DEFECT: in things and retiredThings: ' + both.join(', ') : 'ok: no key of things is in retiredThings')" "$T/sdd.jsonld"
