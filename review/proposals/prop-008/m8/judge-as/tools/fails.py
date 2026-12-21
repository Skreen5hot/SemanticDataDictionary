# Per set, the clauses that fail on each page (Task AS; from Task AR's tools/fails.py, with W1 watched), with fail counts; and the watched clauses' totals per page.
# Run from the repository root:  python review/proposals/prop-008/m8/judge-as/tools/fails.py 19c068c2
import json, gzip, glob, os, sys, collections
E = 'review/proposals/prop-008/m8/judge-as'
WATCH = {'apRtAnother (T1)': 'third settlement T1', 'arV1': 'fourth settlement V1', 'arV2': 'fourth settlement V2', 'J-M8-19 (S5 after Reject thing)': 'J-M8-19',
         'aoUndet (S5)': 'second settlement S5, option B', 'anRtScope': 'Q-M8-6 C, Q-M8-8 A, 2026-12-20; CV-O2 "Reject thing follows', 'aoRtRepeat (S9)': 'second settlement S9', 'dup': 'no reply section shows two blocks of one thing', 'asW1 (W1)': 'fifth settlement W1', 'A-confirm (Confirm assessed)': 'a confirmation is the name and time of its Confirm assessed act'}
def load(p):
    if os.path.exists(p + '.gz'): return json.load(gzip.open(p + '.gz', 'rt', encoding='utf8'))
    if os.path.exists(p): return json.load(open(p, encoding='utf8'))
def fails(d):
    out = {}
    for p in d['properties']:
        for c, v in p.get('clauses', {}).items():
            if v['fail']: out[f"{p.get('id', '?')}: {c[:150]}"] = v['fail']
    return out
def watch(d):
    t = collections.Counter()
    for p in d['properties']:
        for c, v in p.get('clauses', {}).items():
            for k, n in WATCH.items():
                if n in c: t[(k, 0)] += v['pass']; t[(k, 1)] += v['fail']
    return t
pages = sys.argv[1:]
names = sorted({os.path.basename(p).replace('.json.gz', '').replace('.json', '') for pg in pages for p in glob.glob(f'{E}/{pg}/v-o/*.json*')})
tot = {pg: collections.Counter() for pg in pages}
for n in names:
    print(f'== {n}')
    for pg in pages:
        d = load(f'{E}/{pg}/v-o/{n}.json')
        if d is None: print(f'  {pg}: (no run)'); continue
        tot[pg] += watch(d) if not n.startswith('m4-clockstep') else collections.Counter(); f = fails(d)
        print(f'  {pg}: {"no clause fails" if not f else f"{len(f)} clauses fail"}')
        for c, v in sorted(f.items()): print(f'    {v:5d}  {c}')
print('\nThe watched clauses, pass/fail, over every run above but m4-clockstep (superseded by m4):')
for k in WATCH: print(f'  {k.ljust(34)} ' + '   '.join(f'{pg} {tot[pg][(k, 0)]}/{tot[pg][(k, 1)]}' for pg in pages))
CNT = ('asConfStandsAfterClear', 'asW1Judged', 'asW1ReopenUnknown', 'arV2RefK', 'arReopenedPageOnly', 'arJ19Loose')
c = collections.Counter()
for pg in pages:
    for n in names:
        d = load(f'{E}/{pg}/v-o/{n}.json')
        if d is None or n.startswith('m4-clockstep'): continue
        an = (d.get('counts') or {}).get('an') or {}
        for k in CNT: c[k] += an.get(k, 0)
print('\nCounted (every run but m4-clockstep):', dict(c))
