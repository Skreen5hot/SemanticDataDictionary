// The verdict of a property run (harness/props/v-s.mjs or v-o10.mjs --out <file>), as the release workflow and H-S1
// report it (registrar decision on M3 point 9, 2026-11-07; registrar's review of eb3de95, point 7, 2026-12-13). Three
// outcomes are kept apart, and only one of them is a pass:
//   pass        every expected property ran, every case completed and passed, and every clause was judged;
//   violated    a completed case broke a property clause (exit 1);
//   incomplete  nothing was violated, but the run does not establish the property (exit 3): a case did not complete
//               (a harness exception, a V-O session that crashed), a property that should have run is absent
//               (--expect), the run recorded a clause it could not judge at this size (a property's `incomplete`
//               list, e.g. V-S10's coverage clause below 16 runs), fewer V-O sessions completed than were requested,
//               or, with --require-full, the run is below its stated n (V-S --scale < 1; V-O n < 300).
// A results file that is missing or unreadable means the run did not finish: incomplete (exit 3).
// Prints GitHub annotations (::error for violations, ::warning for incomplete items) and a summary notice whose
// `verdict` is one of the three words. Exit 0 only for `pass`.
//
//   node tools/props-verdict.mjs <results.json> [--title <name>] [--expect V-S1,V-S2,…] [--require-full]

import fs from 'node:fs';

const file = process.argv[2];
const opt = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const title = opt('--title') ?? 'properties';
const expect = (opt('--expect') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const requireFull = process.argv.includes('--require-full');
const EXIT = { pass: 0, violated: 1, incomplete: 3 };
let r;
try { r = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
  console.log(`::error title=${title}::no readable results (${file}): ${e.message.split('\n')[0]}; the property run did not finish`);
  console.log(`::notice title=${title}::${JSON.stringify({ verdict: 'incomplete', violations: 0, incomplete: 1, reasons: ['no readable results'] })}`);
  process.exit(EXIT.incomplete);
}

const isIncomplete = (clause) => /harness exception/.test(clause ?? '');
const props = Array.isArray(r.properties) ? r.properties : Object.values(r.properties ?? {});
const rows = {};
let violations = 0;
let incomplete = 0;
const reasons = [];
const one = (s) => JSON.stringify(s).slice(0, 900);
const warn = (what, detail) => { incomplete++; reasons.push(what); console.log(`::warning title=${title} incomplete::${one({ what, ...(detail ? { detail } : {}) })}`); };

for (const p of props) {
  const v = (p.failures ?? []).filter((f) => !isIncomplete(f.clause));
  const x = (p.failures ?? []).filter((f) => isIncomplete(f.clause));
  // A case counts once, by its worst outcome: a violation in any clause, else incomplete.
  const violatedSeeds = new Set(v.map((f) => f.seed));
  const incompleteSeeds = new Set(x.map((f) => f.seed).filter((s) => !violatedSeeds.has(s)));
  violations += violatedSeeds.size;
  incomplete += incompleteSeeds.size;
  if (incompleteSeeds.size) reasons.push(`${p.id}: ${incompleteSeeds.size} case(s) did not complete`);
  rows[p.id] = { n: p.n, pass: p.pass, violated: violatedSeeds.size, incomplete: incompleteSeeds.size, ...(p.failuresTruncated ? { failuresTruncated: true } : {}), ...(p.incomplete?.length ? { notJudged: p.incomplete.length } : {}) };
  for (const f of v.slice(0, 5)) console.log(`::error title=${p.id} violation::${one({ clause: f.clause, seed: f.seed, detail: f.detail })}`);
  for (const f of x.slice(0, 5)) console.log(`::warning title=${p.id} incomplete::${one({ clause: f.clause, seed: f.seed, detail: f.detail })}`);
  // a clause the run could not judge at this size (harness/props/common.mjs Prop.incomplete)
  for (const s of p.incomplete ?? []) warn(`${p.id}: clause not judged`, s);
  if (!p.n) warn(`${p.id}: no case ran`);
}
// properties that should have run and did not
const have = new Set(props.map((p) => p.id));
for (const id of expect) if (!have.has(id)) warn(`${id}: did not run`);
// V-O: a session that crashed checked nothing after the crash; sessions requested but not completed
const crashed = (r.sessions ?? []).filter((s) => s.crashed);
incomplete += crashed.length;
if (crashed.length) reasons.push(`V-O: ${crashed.length} session(s) crashed`);
for (const s of crashed.slice(0, 5)) console.log(`::warning title=V-O incomplete::${one({ seed: s.seed, crashed: s.crashed })}`);
if (Number.isFinite(r.nRequested) && Number.isFinite(r.nCompleted) && r.nCompleted < r.nRequested) warn('V-O: sessions not completed', `${r.nCompleted} of ${r.nRequested}`);
// the stated n (SDD §10 gate 6; SDD-operator §9: V-O at n = 300)
if (requireFull) {
  const scale = r.environment?.scale;
  if (Number.isFinite(scale) && scale < 1) warn('below the stated n', `--scale ${scale}`);
  const g3 = r.environment?.g3Factor;
  if (Number.isFinite(g3) && g3 < 1) warn('below the stated n', `--g3 ${g3}`);
  if (Number.isFinite(r.nRequested) && r.nRequested < 300) warn('below the stated n', `V-O n = ${r.nRequested} (stated 300)`);
}

const verdict = violations ? 'violated' : incomplete ? 'incomplete' : 'pass';
// The V-O run's own counts, as the workflow reported them before the verdict existed.
const vo = r.cli ? { seed: r.seedTag, n: r.nCompleted, cli: { calls: r.cli.calls, netguardLogLines: r.cli.netguardLogLines }, pr3: r.pr3Comparisons, obs: r.observationCounts } : {};
console.log(`::notice title=${title}::${JSON.stringify({ verdict, violations, incomplete, reasons: reasons.slice(0, 20), env: r.environment, ...vo, props: rows })}`);
if (violations) console.log(`::error title=${title}::${violations} case(s) violate a property: the release fails`);
else if (incomplete) console.log(`::error title=${title}::validation is incomplete (${reasons.slice(0, 3).join('; ')}${reasons.length > 3 ? '; …' : ''}): not a pass, so the release fails until it is resolved`);
process.exit(EXIT[verdict]);
