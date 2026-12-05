// The verdict of a property run (harness/props/v-s.mjs or v-o.mjs --out <file>), as the release workflow reports it
// (registrar decision on M3 point 9, 2026-11-07). Two outcomes are kept apart:
//   violation   a completed case broke a property clause: the release fails;
//   incomplete  a case did not complete (a harness exception, or a V-O session that crashed): not evidence of a
//               violation, but not a pass either, so the release also fails until it is resolved.
// Prints GitHub annotations (::error for violations, ::warning for incomplete cases) and a summary notice. Exit 0
// only when every case completed and passed; exit 1 otherwise, or when the results file is missing or unreadable.
//
//   node tools/props-verdict.mjs <results.json> [--title <name>]

import fs from 'node:fs';

const file = process.argv[2];
const ti = process.argv.indexOf('--title');
const title = ti > 0 ? process.argv[ti + 1] : 'properties';
let r;
try { r = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
  console.log(`::error title=${title}::no readable results (${file}): ${e.message.split('\n')[0]}; the property run did not finish`);
  process.exit(1);
}

const isIncomplete = (clause) => /harness exception/.test(clause ?? '');
const props = Array.isArray(r.properties) ? r.properties : Object.values(r.properties ?? {});
const rows = {};
let violations = 0;
let incomplete = 0;
const one = (s) => JSON.stringify(s).slice(0, 900);

for (const p of props) {
  const v = (p.failures ?? []).filter((f) => !isIncomplete(f.clause));
  const x = (p.failures ?? []).filter((f) => isIncomplete(f.clause));
  // A case counts once, by its worst outcome: a violation in any clause, else incomplete.
  const violatedSeeds = new Set(v.map((f) => f.seed));
  const incompleteSeeds = new Set(x.map((f) => f.seed).filter((s) => !violatedSeeds.has(s)));
  violations += violatedSeeds.size;
  incomplete += incompleteSeeds.size;
  rows[p.id] = { n: p.n, pass: p.pass, violated: violatedSeeds.size, incomplete: incompleteSeeds.size, ...(p.failuresTruncated ? { failuresTruncated: true } : {}) };
  for (const f of v.slice(0, 5)) console.log(`::error title=${p.id} violation::${one({ clause: f.clause, seed: f.seed, detail: f.detail })}`);
  for (const f of x.slice(0, 5)) console.log(`::warning title=${p.id} incomplete::${one({ clause: f.clause, seed: f.seed, detail: f.detail })}`);
}
// V-O: a session that crashed checked nothing after the crash.
const crashed = (r.sessions ?? []).filter((s) => s.crashed);
incomplete += crashed.length;
for (const s of crashed.slice(0, 5)) console.log(`::warning title=V-O incomplete::${one({ seed: s.seed, crashed: s.crashed })}`);

const verdict = violations ? 'violated' : incomplete ? 'incomplete' : 'pass';
// The V-O run's own counts, as the workflow reported them before the verdict existed.
const vo = r.cli ? { seed: r.seedTag, n: r.nCompleted, cli: { calls: r.cli.calls, netguardLogLines: r.cli.netguardLogLines }, pr3: r.pr3Comparisons, obs: r.observationCounts } : {};
console.log(`::notice title=${title}::${JSON.stringify({ verdict, violations, incomplete, env: r.environment, ...vo, props: rows })}`);
if (violations) console.log(`::error title=${title}::${violations} case(s) violate a property: the release fails`);
else if (incomplete) console.log(`::error title=${title}::${incomplete} case(s) did not complete: validation is incomplete, so the release fails until they are resolved`);
process.exit(verdict === 'pass' ? 0 : 1);
