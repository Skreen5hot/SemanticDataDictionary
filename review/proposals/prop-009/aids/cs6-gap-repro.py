"""Reproduce the C-S6 gap: an SDD saved with a relation whose domain or range fails against the final referent classes.
Usage: python -I cs6-gap-repro.py <repoRoot> <outDir>   (writes only into <outDir>)
prop-009 Draft 2, section 1. Run on main at the v2.0.0-rc.2 code (src/ and site/ identical to the tag)."""
import json, os, subprocess, sys, re, hashlib

ROOT, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
W = os.path.join(ROOT, 'fixtures', 'witnesses', 'full')
CLI = os.path.join(ROOT, 'src', 'cli', 'sdd.mjs')
SK, INV = os.path.join(W, 'skeleton.jsonld'), os.path.join(W, 'inventory.jsonld')
PROCESS = 'bfo:BFO_0000015'  # process: permitted, a class, not a continuant


def sdd(*args):
    r = subprocess.run(['node', CLI, *args], capture_output=True, text=True, encoding='utf-8')
    return r.returncode, (r.stdout + r.stderr).strip()


def write(name, obj_or_text):
    p = os.path.join(OUT, name)
    if os.path.exists(p): os.remove(p)
    with open(p, 'w', encoding='utf-8', newline='') as f:
        f.write(obj_or_text if isinstance(obj_or_text, str) else json.dumps(obj_or_text, indent=2))
    return p


def fresh(name):
    p = os.path.join(OUT, name)
    if os.path.exists(p): os.remove(p)
    return p


terms = json.load(open(os.path.join(ROOT, 'ontology', 'term-list.json'), encoding='utf-8'))
by_curie = {t['curie']: t for t in terms['terms']}
by_iri = {t['iri']: t for t in terms['terms']}


def ancestors(curie):
    """Named ancestors, the class itself included (R-S8: 'is or descends from')."""
    seen, todo = set(), [by_curie[curie]['iri']]
    while todo:
        i = todo.pop()
        if i in seen: continue
        seen.add(i)
        t = by_iri.get(i)
        if t: todo += t.get('superclasses', [])
    return seen


def rs8_violations(sdd_path):
    """An independent R-S8 check of a saved SDD against its own final referent classes."""
    d = json.load(open(sdd_path, encoding='utf-8'))
    sk = json.load(open(SK, encoding='utf-8'))
    slot = {s['key']: s for s in sk['slots']}
    ref = {m['key']: m['referentClass'] for m in d['mappings'] if m['kind'] == 'type'}
    out = []
    for m in d['mappings']:
        if m['kind'] not in ('reference', 'containment') or m['relation'] == 'sdd:NoRelation': continue
        s = slot[m['key']]
        a, b = (s['child'], s['container']) if m['kind'] == 'containment' else (m['source']['owner'], s['target'])
        if a not in ref or b not in ref: continue
        p = by_curie[m['relation']]
        for side, t, need in (('domain', a, p.get('domain', [])), ('range', b, p.get('range', []))):
            miss = [n for n in need if n not in ancestors(ref[t])]
            if miss:
                out.append(f"{m['key']} ({m['relation']} {p['label']}): {side} needs {[by_iri[n]['label'] for n in miss]}, "
                           f"but {t}'s referentClass is {ref[t]} ({by_curie[ref[t]]['label']})")
    return out


def keys_of(prompt_path):
    return re.findall(r'^\{"key":"([^"]+)"', open(prompt_path, encoding='utf-8').read(), re.M)


skeleton_sha = hashlib.sha256(open(SK, 'rb').read()).hexdigest()
valid = json.loads(open(os.path.join(W, 'proposal-valid.txt'), encoding='utf-8').read())
print('Baseline: the witness SDD full/sdd.jsonld:', rs8_violations(os.path.join(W, 'sdd.jsonld')) or 'no R-S8 violation')

# ---- Case A: decisions across batches, no previous SDD ----
print('\nCase A: decisions across batches (two replies, no previous SDD)')
b1 = keys_of(os.path.join(W, 'prompt-1-of-2.txt'))
ms = []
for m in valid['mappings']:
    if m['key'] not in b1: continue
    m = dict(m)
    if m['key'] == 'ot:Server': m['referentClass'] = PROCESS
    if m['key'] == 'ct:ot:Blade Server': m['relation'] = 'sdd:NoRelation'  # so batch 1's own R-S8 check passes
    ms.append(m)
paste1 = write('A-proposal-batch1.txt', {'skeletonSha256': skeleton_sha, 'batch': '1/2', 'mappings': ms})
rc, msg = sdd('check', SK, os.path.join(W, 'prompt-1-of-2.txt'), paste1, '--out', fresh('A-check-batch1.jsonld'))
r1 = json.load(open(os.path.join(OUT, 'A-check-batch1.jsonld'), encoding='utf-8'))
print(f'  batch 1 reply (ot:Server referent = process): sdd check exit {rc}, status {r1["status"]}, '
      f'warnings {[w["code"] + " " + str(w.get("key")) for w in r1["warnings"]]}')
r2 = json.load(open(os.path.join(W, 'check-report-batch2.jsonld'), encoding='utf-8'))
print(f'  batch 2 reply (the witness): status {r2["status"]}, warnings {[w["code"] + " " + str(w.get("key")) for w in r2["warnings"]]}')
sk = json.load(open(SK, encoding='utf-8'))
dec = write('A-decisions.json', {'by': 'Repro', 'decisions': [{'key': s['key'], 'decision': 'accept'} for s in sk['slots']], 'nullEquivalents': {}})
rc, msg = sdd('accept', SK, INV, dec, '--checked', os.path.join(OUT, 'A-check-batch1.jsonld'), paste1,
              '--checked', os.path.join(W, 'check-report-batch2.jsonld'), os.path.join(W, 'proposal-batch2.txt'),
              '--out', fresh('A-sdd.jsonld'))
print(f'  sdd accept (every slot accepted): exit {rc} {msg[:200]}')
if rc == 0:
    for v in rs8_violations(os.path.join(OUT, 'A-sdd.jsonld')): print('  SAVED, R-S8 VIOLATION:', v)

# ---- Case B: a carried relation after its type is decided again ----
print('\nCase B: a record type decided again over a previous SDD (the relations that connect it are carried)')
prev = os.path.join(W, 'sdd.jsonld')
kf = write('B-keys.json', ['ot:Server'])
pdir = os.path.join(OUT, 'B-prompt')
if os.path.isdir(pdir):
    for f in os.listdir(pdir): os.remove(os.path.join(pdir, f))
rc, msg = sdd('prompt', SK, INV, '--keys', kf, '--out-dir', pdir)
pr = os.path.join(pdir, 'prompt-1-of-1.txt')
srv = dict(next(m for m in valid['mappings'] if m['key'] == 'ot:Server'), referentClass=PROCESS)
paste = write('B-proposal.txt', {'skeletonSha256': skeleton_sha, 'batch': '1/1', 'mappings': [srv]})
rc, msg = sdd('check', SK, pr, paste, '--out', fresh('B-check.jsonld'))
r = json.load(open(os.path.join(OUT, 'B-check.jsonld'), encoding='utf-8'))
print(f'  reply covering ot:Server only (referent = process): sdd check exit {rc}, status {r["status"]}, warnings {[w["code"] for w in r["warnings"]]}')
dec = write('B-decisions.json', {'by': 'Repro', 'decisions': [{'key': 'ot:Server', 'decision': 'accept'}], 'nullEquivalents': {}})
rc, msg = sdd('accept', SK, INV, dec, '--checked', os.path.join(OUT, 'B-check.jsonld'), paste, '--previous', prev, '--out', fresh('B-sdd.jsonld'))
print(f'  sdd accept --previous full/sdd.jsonld (accept ot:Server): exit {rc} {msg[:200]}')
if rc == 0:
    d = json.load(open(os.path.join(OUT, 'B-sdd.jsonld'), encoding='utf-8'))
    pm = {m['key']: m for m in json.load(open(prev, encoding='utf-8'))['mappings']}
    same = [m['key'] for m in d['mappings'] if m['key'].startswith('ct:') and m == pm.get(m['key'])]
    print(f'  carried unchanged from the previous SDD: {same}')
    for v in rs8_violations(os.path.join(OUT, 'B-sdd.jsonld')): print('  SAVED, R-S8 VIOLATION:', v)
    # C-S7 on the saved SDD: does the next rerun notice?
    rdir = os.path.join(OUT, 'B-rerun')
    if os.path.isdir(rdir):
        for f in os.listdir(rdir): os.remove(os.path.join(rdir, f))
    rc, msg = sdd('rerun', os.path.join(ROOT, 'fixtures', 'jira-assets', 'synthetic-it-assets.json'), os.path.join(OUT, 'B-sdd.jsonld'), '--out-dir', rdir)
    if rc == 0:
        plan = json.load(open(os.path.join(rdir, 'rerun-plan.jsonld'), encoding='utf-8'))
        print(f'  next rerun of the same schema over the saved SDD: changed = {plan["changed"]}')
    else:
        print(f'  next rerun: exit {rc} {msg[:160]}')
