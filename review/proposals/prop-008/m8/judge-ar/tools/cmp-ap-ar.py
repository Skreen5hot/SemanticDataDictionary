# Compare AR's V-O runs on ff4167b8 with AP's (same page, same seeds): the draws (acts, pastes and saves counted per set)
# and the clauses the fourth settlement and the T1 fixes touch. Run from the repository root:
#   python review/proposals/prop-008/m8/judge-ar/tools/cmp-ap-ar.py
import json, gzip, glob, os, collections
AP = 'review/proposals/prop-008/m8/judge-ap/ff4167b8/v-o'; AR = 'review/proposals/prop-008/m8/judge-ar/ff4167b8/v-o'
def load(p):
    if os.path.exists(p + '.gz'): return json.load(gzip.open(p + '.gz', 'rt', encoding='utf8'))
    if os.path.exists(p): return json.load(open(p, encoding='utf8'))
    return None
WATCH = {'apRtAnother': 'third settlement T1', 'aoRtRepeat': 'second settlement S9', 'anRtScope': 'Q-M8-6 C, Q-M8-8 A, 2026-12-20; CV-O2 "Reject thing follows',
         'arV1': 'fourth settlement V1', 'arV2': 'fourth settlement V2', 'jM8_19': 'J-M8-19', 'dup': 'no reply section shows two blocks of one thing'}
def clauses(d):
    out = collections.Counter()
    for p in d['properties']:
        for c, v in p.get('clauses', {}).items():
            for k, needle in WATCH.items():
                if needle in c: out[(k, 'pass')] += v['pass']; out[(k, 'fail')] += v['fail']
    return out
def an(d):
    x = {}
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == 'an' and isinstance(v, dict):
                    for a, b in v.items():
                        if isinstance(b, (int, float)): x[a] = x.get(a, 0) + b
                else: walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(d.get('observations', {})); walk(d.get('counts', {})); return x
names = sorted(os.path.basename(p)[:-5] for p in glob.glob(AR + '/*.json'))
tot = collections.Counter(); same = []; diff = []
print('set'.ljust(30), 'draws AP=AR', 'arV1Foreign', ' '.join(f'{k}(p/f)' for k in WATCH))
for n in names:
    a, r = load(f'{AP}/{n}.json'), load(f'{AR}/{n}.json')
    if r is None: continue
    dr = a is not None and all(a.get(k) == r.get(k) for k in ('acts', 'pastes', 'saves'))
    c = clauses(r); A = an(r); fo = A.get('arV1Foreign', 0)
    (same if dr else diff).append((n, fo))
    for k, v in c.items(): tot[k] += v
    print(n.ljust(30), ('yes' if dr else 'NO ').ljust(11), str(fo).ljust(11), ' '.join(f"{c[(k,'pass')]}/{c[(k,'fail')]}".ljust(len(k) + 6) for k in WATCH))
print('total'.ljust(54), ' '.join(f"{tot[(k,'pass')]}/{tot[(k,'fail')]}".ljust(len(k) + 6) for k in WATCH))
print('\ndraws unchanged:', [n for n, _ in same]); print('draws changed:', diff)
print('changed with no other-section choice offered:', [n for n, f in diff if not f])
