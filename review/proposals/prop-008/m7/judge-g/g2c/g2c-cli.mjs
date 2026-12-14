// Task G, G2 (c): the CLI's act (black box) for a merge on reply B of B's t1 (whose type, ot:Organization, is accepted
// on reply A) with B's t2 (the referent of ot:Person, accepted on B). Usage: node g2c-cli.mjs <repo root> <out dir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
const [ROOT, OUT] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
const F = (f) => join(ROOT, 'fixtures/witnesses/full', f);
const sha = (b) => createHash('sha256').update(b).digest('hex');
const run = (...a) => spawnSync(process.execPath, [join(ROOT, 'src/cli/sdd.mjs'), ...a], { cwd: ROOT, encoding: 'utf8' });
const text = readFileSync(F('proposal-things.txt'), 'utf8');
const s = text.indexOf('{'), e = text.lastIndexOf('}');
const B = text.slice(0, s) + JSON.stringify(JSON.parse(text.slice(s, e + 1))) + text.slice(e + 1);
writeFileSync(join(OUT, 'proposal-things-b.txt'), B);
const c = run('check', F('skeleton.jsonld'), F('prompt.txt'), join(OUT, 'proposal-things-b.txt'), '--out', join(OUT, 'repB.jsonld'));
console.log('check B', c.status, c.stderr.slice(0, 300));
const A = sha(readFileSync(F('check-report-things.jsonld'))), Bs = sha(readFileSync(join(OUT, 'repB.jsonld')));
console.log('A', A.slice(0, 8), 'B', Bs.slice(0, 8));
const AT = '2026-10-27T18:00:00Z', BY = 'Aaron Damiano';
const dec = { by: BY, decisions: [['ot:Organization', A], ['ot:Person', Bs], ...(process.env.G2C_NAME ? [['at:Organization/Name', Bs]] : [])].map(([key, report]) => ({ key, decision: 'accept', report, by: BY, at: AT })), merges: [[{ report: Bs, id: 't1' }, { report: Bs, id: 't2' }]] };
writeFileSync(join(OUT, 'dec.json'), JSON.stringify(dec, null, 1));
const r = run('accept', F('skeleton.jsonld'), F('inventory.jsonld'), join(OUT, 'dec.json'), '--checked', F('check-report-things.jsonld'), F('proposal-things.txt'), '--checked', join(OUT, 'repB.jsonld'), join(OUT, 'proposal-things-b.txt'), '--out', join(OUT, 'out.jsonld'));
console.log('accept', r.status, r.stdout.slice(0, 300), r.stderr.slice(0, 400));
if (r.status === 0) { const J = JSON.parse(readFileSync(join(OUT, 'out.jsonld'), 'utf8')); console.log(JSON.stringify((J.things || []).map((t) => [t.key, t.evidence]))); }
