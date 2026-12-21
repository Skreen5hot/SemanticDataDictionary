// Task J: compare two V-S9 runs of one seed (run1: as is; run2: the clock 3.6 years ahead and the zone UTC+14, by
// skew-clock.cjs). Per set: the draw digest of every case, and for the set with own attributions the output digest.
// usage: node compare.mjs run1.json run2-skewed.json
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(readFileSync(f, 'utf8')));
let bad = 0;
for (const k of ['V-S9', 'V-S9 default time']) {
  const A = a.properties[k]?.extra?.set, B = b.properties[k]?.extra?.set;
  if (!A || !B) { console.log(`${k}: missing in a run`); bad++; continue; }
  const ids = [...new Set([...Object.keys(A.digests), ...Object.keys(B.digests)])];
  const dDraw = ids.filter((i) => A.digests[i]?.draws !== B.digests[i]?.draws), dOut = ids.filter((i) => A.digests[i]?.outputs !== B.digests[i]?.outputs);
  console.log(`${k}: ${ids.length} sequences; draws: run1 ${A.digestDraws}, run2 ${B.digestDraws} → ${A.digestDraws === B.digestDraws ? 'identical' : 'DIFFER'} (${dDraw.length} cases differ${dDraw.length ? ': ' + dDraw.join(', ') : ''})`);
  console.log(`${' '.repeat(k.length)}  outputs: run1 ${A.digestOutputs}, run2 ${B.digestOutputs} → ${A.digestOutputs === B.digestOutputs ? 'identical' : 'differ'} (${dOut.length} cases differ)`);
  if (A.digestDraws !== B.digestDraws) bad++;
  if (k === 'V-S9' && A.digestOutputs !== B.digestOutputs) bad++;
  const fig = (S) => JSON.stringify({ sequences: S.sequences, acts: S.acts, written: S.written, refused: S.refused, own: S.ownAttributions, fallback: S.fallbackAttributions, actsWithFallback: S.actsWithFallback, acceptancesFromAct: S.acceptancesFromAct, survivors: S.survivors, twoUnresolvedKeys: S.mergesTwoUnresolvedKeys, qM81: S.mergesQM81 });
  console.log(`  run1 ${fig(A)}\n  run2 ${fig(B)}`);
}
console.log(bad ? `NOT reproducible: ${bad} difference(s)` : 'reproducible: the draws of both sets, and the outputs of the set with own attributions, are identical');
process.exit(bad ? 1 : 0);
