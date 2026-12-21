# Sum the AN/AO clause results over the recorded sets and the fresh draw. Usage: python agg.py <an_dir> <ao_dir> <old> <new>
import json, gzip, os, re, sys
an_dir, ao_dir, oldsrc, newsrc = sys.argv[1:5]
def rc_map(src):
    t = open(src, encoding='utf8').read(); m = {}
    for k, v in re.findall(r"^\s+(\w+): '((?:[^'\\]|\\.)*)',?\s*$", t, re.M): m[v.replace("\\'", "'")] = k
    return m
OLD, NEW = rc_map(oldsrc), rc_map(newsrc)
def load(p):
    if os.path.exists(p): return json.load(open(p, encoding='utf8'))
    if os.path.exists(p + '.gz'): return json.load(gzip.open(p + '.gz', 'rt', encoding='utf8'))
def cl(d, names, pins=False):
    out = {}
    for p in (d['pins']['properties'] if pins else d['properties']):
        for c, r in p['clauses'].items(): out[names.get(c, c)] = (r['pass'], r['fail'])
    return out
KEYS = ['aoReopenEffect', 'aoUndet', 'aoRtRepeat', 'anRtAbout', 'anRtScope', 'anUndoBlocked', 'anReopenPrompt', 'anReopenText', 'anReopenAgree', 'anReopenNoAttr', 'anReopenSaved', 'anReopenUndo', 'anQ84', 'anVQ1Agree', 'anVQ1Pure', 'anQ87Acts', 'anQ87Conf', 'anY1', 'anZQ2', 'anZQ3', 'anZQ4']
sets = [f[:-8] for f in os.listdir(ao_dir) if f.endswith('.json.gz') and not f.startswith(('fresh', 'control', '620b72b-first'))]
tot = {k: {'AN': [0, 0, 0], 'AO': [0, 0, 0]} for k in KEYS}
for s in sets:
    a, b = cl(load(os.path.join(an_dir, s + '.json')), OLD), cl(load(os.path.join(ao_dir, s + '.json')), NEW)
    for k in KEYS:
        for tag, x in (('AN', a), ('AO', b)):
            if k in x: tot[k][tag][0] += x[k][0]; tot[k][tag][1] += x[k][1]; tot[k][tag][2] += x[k][1] > 0
fa, fb = cl(load(os.path.join(an_dir, 'fresh-judge-an-5826d9b0.json')), OLD), cl(load(os.path.join(ao_dir, 'fresh-judge-ao-5826d9b0.json')), NEW)
print(f'{len(sets)} recorded sets; [pass, fail, sets failing]')
for k in KEYS: print(f"{k:16} sets AN {tot[k]['AN']} AO {tot[k]['AO']}   fresh AN {fa.get(k)} AO {fb.get(k)}")
