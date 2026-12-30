// CCO 2.2 move (SDD v1.1, rule C): the registry rows and prose prefixes for the re-issued witness files. Written by
// Claude (an agent, the reference generator) at the registrar's direction, 2026-12-30; prop-007's registry-v8.cjs and
// prop-003's prose-prefix.cjs in method. Rule C: "When the files are issued, the registry rows take the new hashes and
// Ver `1.1`, and every 8-hex prefix this document and SDD-operator cite in prose for a re-issued file is updated from
// the registry"; their v1.0 bytes are kept under superseded/v10/ "with their hashes in *Superseded files*, as v0.8.1's
// are under superseded/v8/" (Current in `v1.0`, as superseded/v8/'s rows read `v0.8.1`). "Cited by" is not touched: the
// paths, and so their citers, do not change. Usage: node registry-v11.cjs <repoRoot>
'use strict';
const fs = require('fs'), path = require('path'), c = require('crypto');
const ROOT = path.resolve(process.argv[2] || '.');
const sha = (b) => c.createHash('sha256').update(b).digest('hex');
const W = 'fixtures/witnesses/';
const svcPath = path.join(ROOT, 'spec/sdd-service.md');
let svc = fs.readFileSync(svcPath, 'utf8');
const ROW = /^\| `(fixtures\/witnesses\/(?!superseded\/)[^`]+)` \| ([^|]+) \| `([0-9a-f]{64})` \| ([^|]*) \|$/gm;
const map = new Map(); let n = 0;
svc = svc.replace(ROW, (row, file, ver, old, cited) => {
  const now = sha(fs.readFileSync(path.join(ROOT, file)));
  if (now === old) return row;
  const kept = path.join(ROOT, W, 'superseded/v10', file.slice(W.length));
  if (!fs.existsSync(kept) || sha(fs.readFileSync(kept)) !== old) throw new Error('no superseded/v10 copy with the v1.0 hash: ' + file);
  if (map.has(old.slice(0, 8)) && map.get(old.slice(0, 8)) !== now.slice(0, 8)) throw new Error('an 8-hex prefix maps two ways: ' + old.slice(0, 8));
  map.set(old.slice(0, 8), now.slice(0, 8)); n++; // byte-identical files (prompt-1-of-2 and prompt-lines-1-of-2, and the 2-of-2 pair) share one
  return `| \`${file}\` | 1.1 | \`${now}\` | ${cited} |`;
});
if (n !== 230) throw new Error(`expected 230 re-issued rows, found ${n}`);
// Superseded files: the 230 rows added, the table kept in path order
const head = '| File | Current in | sha256 |\n|---|---|---|\n';
const start = svc.indexOf(head, svc.indexOf('**Superseded files (retained;')) + head.length;
const end = svc.indexOf('\n\n', start);
const supRows = svc.slice(start, end).split('\n');
const walk = (d) => fs.readdirSync(d).flatMap((x) => { const p = path.join(d, x); return fs.statSync(p).isDirectory() ? walk(p) : [p]; });
const add = walk(path.join(ROOT, W, 'superseded/v10')).map((p) => path.relative(ROOT, p).split(path.sep).join('/')).map((r) => `| \`${r}\` | v1.0 | \`${sha(fs.readFileSync(path.join(ROOT, r)))}\` |`);
if (add.length !== 230 || supRows.some((r) => r.includes('/superseded/v10/'))) throw new Error('superseded rows');
const key = (r) => /^\| `([^`]+)`/.exec(r)[1];
const all = supRows.concat(add).sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
svc = svc.slice(0, start) + all.join('\n') + svc.slice(end);
fs.writeFileSync(svcPath, svc);
console.log(`registry: ${n} rows re-issued (Ver 1.1); superseded: ${add.length} rows added (${all.length} in all)`);
// prose prefixes, in both documents: a backticked 8-hex prefix of a re-issued file's v1.0 hash
for (const doc of ['spec/sdd-service.md', 'spec/sdd-operator.md']) {
  const p = path.join(ROOT, doc); let t = fs.readFileSync(p, 'utf8'); const hits = [];
  t = t.replace(/`([0-9a-f]{8})`/g, (m, x) => (map.has(x) ? (hits.push(x + '->' + map.get(x)), '`' + map.get(x) + '`') : m));
  // SDD-operator's section headings and their mentions, `Reply {h}` with {h} a report's 8-hex prefix (RV-O1), unbackticked
  t = t.replace(/(Reply )([0-9a-f]{8})(?![0-9a-zA-Z])/g, (m, r, x) => (map.has(x) ? (hits.push('Reply ' + x + '->' + map.get(x)), r + map.get(x)) : m));
  fs.writeFileSync(p, t);
  console.log(doc, 'prefixes updated:', hits.length, hits.join(' '));
  // an old prefix left anywhere else (not backticked) is reported, not changed
  const left = [...map.keys()].filter((x) => new RegExp('(?<![0-9a-f])' + x + '(?![0-9a-f])').test(t.replace(/`[0-9a-f]{64}`/g, '')));
  if (left.length) console.log(doc, 'old prefixes still present outside backticks:', left.join(' '));
}
