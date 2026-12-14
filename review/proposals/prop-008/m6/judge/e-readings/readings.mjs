// Task E: the builder's readings tested on the CLI as a black box (m6/builder-fix.md §3 reading 5, §4 point 2).
// Written by the judge (Claude, an agent). Run from the repository root: node review/proposals/prop-008/m6/judge/e-readings/readings.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const W = (p) => join('fixtures/witnesses', p), T = mkdtempSync(join(tmpdir(), 'e-readings-'));
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
let n = 0; const dec = (o) => { const p = join(T, `d${n++}.json`); writeFileSync(p, JSON.stringify(o)); return p; };
const run = (args) => { const out = join(T, `o${n++}.jsonld`); const r = spawnSync(process.execPath, ['src/cli/sdd.mjs', 'accept', ...args, '--out', out], { encoding: 'utf8' });
  return { exit: r.status, err: r.stderr.trim().split('\n')[0] || '', sdd: existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null }; };
const SK = W('minimal/skeleton.jsonld'), INV = W('minimal/inventory.jsonld'), RT = W('minimal/check-report-things.jsonld'), PTH = W('minimal/proposal-things.txt');
const ORG = 'ot:Organization', NAME = 'at:Organization/Name', CC = 'at:Organization/Cost Center', BY = 'Aaron Damiano', AT = '2026-10-27T18:00:00Z';
const strip = (o) => o && JSON.stringify({ ...o, mappings: o.mappings.map((m) => ({ ...m, acceptance: m.acceptance && { ...m.acceptance, at: null } })), things: o.things.map((t) => ({ ...t, acceptance: t.acceptance && { ...t.acceptance, at: null } })) });
const out = [];
const show = (what, r) => out.push(`${what}\n   exit ${r.exit}${r.err ? ' ' + r.err : ''}${r.sdd ? `; things ${JSON.stringify(r.sdd.things.map((t) => [t.key, t.confirmation]))}` : ''}`);
const paste = JSON.parse(readFileSync(PTH, 'utf8').replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
out.push(`minimal/proposal-things.txt things: ${JSON.stringify(paste.things.map((t) => [t.id, t.class, t.evidence]))}`);
out.push(`mappings: ${JSON.stringify(paste.mappings.map((m) => [m.key, m.referent ?? m.about]))}`);

// Reading 5: a confirmation's {report, id} names any thing of a supplied reply (the 2026-12-13 narrowing is for a merge or split)
const base = { by: BY, decisions: [{ key: CC, decision: 'accept' }], nullEquivalents: {} };
const r0 = run([SK, INV, dec(base), '--checked', RT, PTH]); show('R5 control: Cost Center accepted alone, no confirmation', r0);
const r1 = run([SK, INV, dec({ ...base, confirmations: [{ thing: { report: sha(RT), id: 't1' }, by: BY, at: AT }] }), '--checked', RT, PTH]); show('R5 (a) a confirmation {report: R, id: t1}, t1 named by no mapping accepted in the act', r1);
out.push(`   equal to the control (acceptance.at masked): ${strip(r1.sdd) === strip(r0.sdd)}`);
const r2 = run([SK, INV, dec({ ...base, merges: [[{ report: sha(RT), id: 't2' }, { report: sha(RT), id: 't1' }]] }), '--checked', RT, PTH]); show('R5 control (b) the same t1 in a merge (the 2026-12-13 narrowing: names no thing of this act)', r2);
const r3 = run([SK, INV, dec({ ...base, confirmations: [{ thing: { report: sha(RT), id: 't9' }, by: BY, at: AT }] }), '--checked', RT, PTH]); show('R5 control (c) a confirmation {report: R, id: t9}, no such thing in the reply', r3);
const r4 = run([SK, INV, dec({ ...base, confirmations: [{ thing: { report: 'f'.repeat(64), id: 't1' }, by: BY, at: AT }] }), '--checked', RT, PTH]); show('R5 control (d) a confirmation naming a report not supplied', r4);

// §4 point 2: the nullEquivalents E-USAGE and R-S18's order (malformed decisions first, then E-ACC-UNCOVERED ...)
const D25 = [W('minimal/check-report-cost-center.jsonld'), W('minimal/proposal-cost-center.txt')], PREV = W('minimal/sdd-things.jsonld');
const ne = (nullEquivalents, list) => dec({ by: BY, decisions: list.map(([key, decision]) => ({ key, decision })), nullEquivalents });
show('N alone: nullEquivalents names ot:Organization (a type), every key covered', run([SK, INV, ne({ [ORG]: ['x'] }, [[ORG, 'accept'], [NAME, 'accept'], [CC, 'accept']]), '--checked', RT, PTH]));
show('N alone: nullEquivalents names Name, decided reject', run([SK, INV, ne({ [NAME]: ['x'] }, [[ORG, 'accept'], [NAME, 'reject'], [CC, 'accept']]), '--checked', RT, PTH]));
show('N + uncovered: nullEquivalents names ot:Organization; ot:Organization and Name accepted, uncovered by the Cost Center report', run([SK, INV, ne({ [ORG]: ['x'] }, [[ORG, 'accept'], [NAME, 'accept'], [CC, 'accept']]), '--checked', ...D25, '--previous', PREV]));
show('control: the same with a malformed entry (decision "maybe") and the uncovered keys', run([SK, INV, dec({ by: BY, decisions: [{ key: ORG, decision: 'maybe' }, { key: NAME, decision: 'accept' }], nullEquivalents: {} }), '--checked', ...D25, '--previous', PREV]));
show('control: nullEquivalents not an object (an array) with the uncovered keys', run([SK, INV, dec({ by: BY, decisions: [{ key: ORG, decision: 'accept' }, { key: NAME, decision: 'accept' }], nullEquivalents: [] }), '--checked', ...D25, '--previous', PREV]));
show('N order: nullEquivalents names Name (rejected) and ot:Organization (a type), members in that order', run([SK, INV, ne({ [NAME]: ['x'], [ORG]: ['y'] }, [[ORG, 'accept'], [NAME, 'reject'], [CC, 'accept']]), '--checked', RT, PTH]));
show('N order: the same members in the other order', run([SK, INV, ne({ [ORG]: ['y'], [NAME]: ['x'] }, [[ORG, 'accept'], [NAME, 'reject'], [CC, 'accept']]), '--checked', RT, PTH]));
console.log(out.join('\n'));
