// Assemble the v3 hands-on test pack: the candidate page, the guide, every public fixture the guide names, and
// SHA256SUMS.txt. Written by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar.
//
//   node review/proposals/prop-008/m8/make-hands-on-pack.mjs <outDir> [guide] [projectsDir]   (default guide: V3-HANDS-ON.md)
//
// Run from the repository root on the commit the candidate is built from, after `node tools/build-site.mjs`.
// The guide is review/proposals/prop-008/m8/V3-HANDS-ON.md. Every backticked path in it that names a file under
// fixtures/ (written as `minimal/…`, `full/…` or a schema file name) is copied, keeping its folder under fixtures/.
// A named fixture that is not found stops the script: the pack must hold everything the guide uses.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';

const out = process.argv[2];
if (!out) { console.error('usage: make-hands-on-pack.mjs <outDir>'); process.exit(2); }
if (existsSync(out) && readdirSync(out).length) { console.error(`${out} is not empty`); process.exit(2); }

const GUIDE = process.argv[3] || 'review/proposals/prop-008/m8/V3-HANDS-ON.md';
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const page = 'dist/index.html';
const pageSha = sha(page);
const pageName = `sdd-v3.0.0-candidate-${pageSha.slice(0, 8)}.html`;

const guide = readFileSync(GUIDE, 'utf8');
if (!guide.includes(pageSha)) { console.error(`the guide does not name the page's sha256 ${pageSha}`); process.exit(1); }

// Where a name in the guide is looked for.
const roots = ['fixtures/witnesses', 'fixtures/jira-assets', 'fixtures'];
const names = new Set([...guide.matchAll(/`([A-Za-z0-9_./-]+\.(?:jsonld|json|txt|csv))`/g)].map((m) => m[1]));
const files = [];
const missing = [];
for (const n of [...names].sort()) {
  if (n.startsWith('dist/') || n.startsWith('review/') || n.startsWith('project/') || /^m[0-9]\//.test(n) || n === 'SHA256SUMS.txt') continue;
  const hit = roots.map((r) => join(r, n)).find((p) => existsSync(p) && statSync(p).isFile());
  if (hit) files.push(hit); else missing.push(n);
}
if (missing.length) { console.error(`named in the guide but not found under fixtures/: ${missing.join(', ')}`); process.exit(1); }

const put = (src, rel) => { const d = join(out, rel); mkdirSync(dirname(d), { recursive: true }); copyFileSync(src, d); return rel; };
const listed = [put(page, pageName), put(GUIDE, basename(GUIDE)), ...files.map((f) => put(f, f))];
// Optional: prepared test projects (m8/uat-projects/make-uat-projects.mjs output), copied as projects/<name>/….
const PROJECTS = process.argv[4];
if (PROJECTS) {
  const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
  for (const f of walk(PROJECTS).sort()) listed.push(put(f, join('projects', relative(PROJECTS, f))));
}
const sums = listed.map((rel) => `${sha(join(out, rel))}  ${rel.replace(/\\/g, '/')}`).join('\n') + '\n';
writeFileSync(join(out, 'SHA256SUMS.txt'), sums);
console.log(`pack ${out}: ${listed.length} files; page ${pageName} ${pageSha}`);
for (const f of files) console.log(`  ${relative('.', f).replace(/\\/g, '/')}`);
