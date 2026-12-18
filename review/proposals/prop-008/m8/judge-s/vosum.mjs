// Per-clause pass/fail across a folder of V-O results, plus distinct samples of each failing clause.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2]; const agg = {}; const samples = {}; const unknown = {};
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const props = [...r.properties, ...(r.pins?.properties || [])];
  for (const p of props) for (const [c, v] of Object.entries(p.clauses || {})) {
    const k = `${p.id.replace(' (pins)', '')} | ${c.slice(0, 90)}`; agg[k] = agg[k] || {}; agg[k][f] = [(agg[k][f]?.[0] || 0) + v.pass, (agg[k][f]?.[1] || 0) + v.fail];
    if (v.fail) for (const x of (p.failures || []).filter((y) => y.clause === c)) { samples[k] = samples[k] || new Map(); const d = String(x.detail).replace(/step \S+|\d{4}-\d\d-\d\dT[\d:.]+Z/g, '').slice(0, 200); samples[k].set(d, (samples[k].get(d) || 0) + 1); }
  }
  const u = r.unknownTexts; if (u) for (const [t, n] of (Array.isArray(u) ? u : Object.entries(u))) unknown[t] = (unknown[t] || 0) + n;
  const q = r.quotedMissing; if (q) for (const [t, n] of (Array.isArray(q) ? q : Object.entries(q))) unknown['QUOTED-MISSING: ' + t] = (unknown['QUOTED-MISSING: ' + t] || 0) + (typeof n === 'number' ? n : 1);
}
for (const [k, v] of Object.entries(agg)) { const fail = Object.values(v).reduce((a, x) => a + x[1], 0); if (!fail) continue; const pass = Object.values(v).reduce((a, x) => a + x[0], 0);
  console.log(`\n${k}: ${pass} pass, ${fail} fail; sets ${Object.entries(v).filter(([, x]) => x[1]).map(([f, x]) => `${f.replace('.json', '')}:${x[1]}`).join(' ')}`);
  for (const [d, n] of [...(samples[k] || new Map())].slice(0, 6)) console.log(`   ${n}× ${d}`); }
console.log('\nUNKNOWN / QUOTED-MISSING:'); for (const [t, n] of Object.entries(unknown).sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(`  ${n}  ${t.slice(0, 200)}`);
