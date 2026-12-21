# Compare the U1-U4 reach probe on two pages (Task AR, as Task AP's u-probe-compare.txt). Run from the repository root:
#   python review/proposals/prop-008/m8/judge-ar/tools/uprobe-cmp.py ff4167b8 19c068c2
import json, sys, difflib
E = 'review/proposals/prop-008/m8/judge-ar/evidence'
a, b = sys.argv[1], sys.argv[2]
A = json.load(open(f'{E}/u-probe-{a}.json', encoding='utf8')); B = json.load(open(f'{E}/u-probe-{b}.json', encoding='utf8'))
print(f'Task AR: the walkthrough U1-U4 replayed in single-file mode on {a} and {b} (Task AP\'s probe, judge-ap/evidence/u-probe-scenes.mjs.txt, in a temporary H-O1 copy, deleted).')
print('Each state: the text in view, the text of the whole page (closed details included) and the count of [data-reopened]; times normalized.\n')
for scn in A:
    for x, y in zip(A[scn], B.get(scn, [])):
        if 'sdd' in x: print(f"{scn} | {x['st']} | saved SDD {'identical' if x['sdd'] == y.get('sdd') else 'differs'}"); continue
        iv = x['inView'] == y['inView']; al = x['all'] == y['all']
        print(f"{scn} | {x['st']} | in view {'identical' if iv else 'differs'} | whole page {'identical' if al else 'differs'} | data-reopened {x['reopened']} / {y['reopened']}")
        if not iv:
            for l in list(difflib.unified_diff(x['inView'], y['inView'], lineterm='', n=0))[2:]: print('    ' + l)
    if len(A[scn]) != len(B.get(scn, [])): print(f'{scn}: {len(A[scn])} states / {len(B.get(scn, []))} states')
