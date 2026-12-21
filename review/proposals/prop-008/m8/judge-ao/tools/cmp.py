# Compare V-O clause results of Task AN and Task AO, per set. Usage: python cmp.py <an_dir> <ao_dir> <old_vo10.mjs> <new_vo10.mjs>
import json, gzip, os, re, sys
an_dir, ao_dir, oldsrc, newsrc = sys.argv[1:5]
def rc_map(src):
    t = open(src, encoding='utf8').read()
    m = {}
    for k, v in re.findall(r"^\s+(\w+): '((?:[^'\\]|\\.)*)',?\s*$", t, re.M):
        m[v.replace("\\'", "'")] = k
    return m
OLD, NEW = rc_map(oldsrc), rc_map(newsrc)
def load(p):
    if os.path.exists(p): return json.load(open(p, encoding='utf8'))
    if os.path.exists(p + '.gz'): return json.load(gzip.open(p + '.gz', 'rt', encoding='utf8'))
    return None
def clauses(d, names):
    out = {}
    if not d: return out
    for p in d['properties']:
        for c, r in p['clauses'].items(): out[(p['id'], names.get(c, c))] = (r['pass'], r['fail'])
    for p in (d.get('pins') or {}).get('properties', []):
        for c, r in p['clauses'].items(): out[(p['id'], names.get(c, c))] = (r['pass'], r['fail'])
    return out
sets = sorted(f[:-8] for f in os.listdir(ao_dir) if f.endswith('.json.gz'))
for s in sets:
    an = load(os.path.join(an_dir, ('fresh-judge-an-5826d9b0' if s.startswith('fresh') else s) + '.json'))
    ao = load(os.path.join(ao_dir, s + '.json'))
    A, B = clauses(an, OLD), clauses(ao, NEW)
    print(f'=== {s}')
    for k in sorted(set(A) | set(B), key=str):
        a, b = A.get(k), B.get(k)
        fa = None if a is None else a[1] > 0; fb = None if b is None else b[1] > 0
        tag = '' if fa == fb else '  <-- CHANGED'
        if s.startswith('fresh') and a and b and fa == fb: tag = ''
        if tag or (' ' not in k[1] and (k[1].startswith('ao') or k[1].startswith('an'))):
            print(f'  {k[0]:14} {str(k[1])[:90]:90} AN {a} AO {b}{tag}')
