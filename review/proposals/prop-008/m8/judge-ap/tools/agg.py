# Sum the AO/AP clause results over the recorded sets, and the fresh draws. Usage: python agg.py <ao_dir> <ap_dir> <vo10.mjs>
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
def cl(d):
    out = {}
    for p in d['properties']:
        for c, r in p['clauses'].items(): out[N.get(c, c)] = (r['pass'], r['fail'])
    return out
KEYS = ['aoReopenEffect', 'aoUndet', 'aoRtRepeat', 'anRtAbout', 'anRtScope', 'anUndoBlocked', 'anReopenPrompt', 'anReopenText', 'anReopenAgree', 'anReopenNoAttr', 'anReopenSaved', 'anReopenUndo', 'anQ84', 'anVQ1Agree', 'anVQ1Pure', 'anQ87Acts', 'anQ87Conf', 'anY1', 'anZQ2', 'anZQ3', 'anZQ4']
sets = [f[:-8] for f in os.listdir(ap_dir) if f.endswith('.json.gz') and not f.startswith(('fresh', 'control')) and '-first-run' not in f]
tot = {k: {'AO': [0, 0, 0], 'AP': [0, 0, 0]} for k in KEYS}
for s in sets:
    a, b = cl(load(os.path.join(ao_dir, s + '.json'))), cl(load(os.path.join(ap_dir, s + '.json')))
    for k in KEYS:
        for tag, x in (('AO', a), ('AP', b)):
            if k in x: tot[k][tag][0] += x[k][0]; tot[k][tag][1] += x[k][1]; tot[k][tag][2] += x[k][1] > 0
fr = {f[:-8]: cl(load(os.path.join(ap_dir, f[:-3]))) for f in os.listdir(ap_dir) if f.startswith('fresh') and f.endswith('.json.gz')}
fao = cl(load(os.path.join(ao_dir, 'fresh-judge-ao-5826d9b0.json')))
print(f'{len(sets)} recorded sets; [pass, fail, sets failing]; fresh: (pass, fail)')
for k in KEYS: print(f"{k:16} sets AO {tot[k]['AO']} AP {tot[k]['AP']}   fresh AO judge-ao {fao.get(k)}   " + '  '.join(f'{n.replace("fresh-", "")} {v.get(k)}' for n, v in sorted(fr.items())))
