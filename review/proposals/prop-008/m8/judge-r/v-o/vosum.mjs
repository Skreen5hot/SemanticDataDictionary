// Summarize a V-O result: per property, the clauses that failed (pass/fail counts) and the first failure's detail.
// Usage: node vosum.mjs <result.json> [--new <regex of Task R clause texts>]
import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const NEW = /UAT-1/;
const out = { file: process.argv[2].split(/[\\/]/).pop(), page: r.environment?.pageSha256?.slice(0, 8), sessions: r.nCompleted, oldFail: [], newFail: [], newPass: [] };
for (const p of r.properties) {
  for (const [clause, c] of Object.entries(p.clauses || {})) {
    const row = `${p.id} ${clause.slice(0, 110)} (${c.pass} pass, ${c.fail} fail)`;
    if (NEW.test(clause)) (c.fail ? out.newFail : out.newPass).push(row);
    else if (c.fail) { const f = (p.failures || []).find((x) => x.clause === clause); out.oldFail.push(`${row}: ${String(f?.detail ?? '').slice(0, 240)} [session ${f?.c ?? f?.session ?? '?'}]`); }
  }
}
console.log(JSON.stringify(out, null, 1));
