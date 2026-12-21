# Compare V-O clause results of Task AO (page 5826d9b0) and Task AP (page ff4167b8), per set; one harness (e9ec9ee).
# Usage: python cmp.py <ao_dir> <ap_dir> <vo10.mjs>
import json, gzip, os, re, sys
ao_dir, ap_dir, src = sys.argv[1:4]
def rc_map(src):
    t = open(src, encoding='utf8').read(); m = {}
    for k, v in re.findall(r"^\s+(\w+): '((?:[^'\\]|\\.)*)',?\s*$", t, re.M): m[v.replace("\\'", "'")] = k
    return m
N = rc_map(src)
def load(p):
    if os.path.exists(p): return json.load(open(p, encoding='utf8'))
    if os.path.exists(p + '.gz'): return json.load(gzip.open(p + '.gz', 'rt', encoding='utf8'))
def clauses(d):
    out = {}
    if not d: return out
    for p in d['properties']:
        for c, r in p['clauses'].items(): out[(p['id'], N.get(c, c))] = (r['pass'], r['fail'])
    for p in (d.get('pins') or {}).get('properties', []):
        for c, r in p['clauses'].items(): out[('pin ' + p['id'], N.get(c, c))] = (r['pass'], r['fail'])
    return out
PAIR = {'fresh-judge-ap-ff4167b8': None, 'fresh-judge-ap2-ff4167b8': None, 'fresh-judge-ao-5826d9b0-s103': 'fresh-judge-ao-5826d9b0'}
sets = sorted(f[:-8] for f in os.listdir(ap_dir) if f.endswith('.json.gz'))
for s in sets:
    base = PAIR.get(s, s)
    A, B = clauses(load(os.path.join(ao_dir, base + '.json')) if base else None), clauses(load(os.path.join(ap_dir, s + '.json')))
    print(f'=== {s}' + ('' if base == s else f' (AO: {base})'))
    for k in sorted(set(A) | set(B), key=str):
        a, b = A.get(k), B.get(k)
        fa = None if a is None else a[1] > 0; fb = None if b is None else b[1] > 0
        tag = '' if fa == fb else '  <-- CHANGED'
        if (b and b[1] > 0) or tag or (' ' not in k[1] and k[1].startswith(('ao', 'an'))):
            print(f'  {k[0]:16} {str(k[1])[:90]:90} AO {a} AP {b}{tag}')
