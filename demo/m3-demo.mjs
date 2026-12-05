// M3 demo: SDD's project mode (site/project-mode.mjs) writing a real project folder on disk, judged by EPS's own
// `eps status`. The page uses the browser backend; this demo uses EPS's Node backend for the same folder layout, so
// the result can be inspected in File Explorer and checked by a tool SDD does not ship.
//
//   node demo/m3-demo.mjs --eps <path to an edge-project-store checkout> [--out <empty or new folder>]
//
// Steps: make a project; add the minimal schema; build an SDD through the operator acts and commit it; add the v2
// schema and rerun with the first SDD as previous; then `eps status` must say clean with the rerun SDD up to date.
// Writes a transcript (demo-transcript.txt) into the folder's parent.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { openProjectMode, createNewProject } from '../site/project-mode.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const EPS = arg('--eps');
if (!EPS || !fs.existsSync(path.join(EPS, 'src', 'node-backend.mjs'))) { console.error('usage: node demo/m3-demo.mjs --eps <edge-project-store checkout> [--out <folder>]'); process.exit(2); }
const OUT = path.resolve(arg('--out') ?? fs.mkdtempSync(path.join((await import('node:os')).tmpdir(), 'sdd-m3-demo-')));
const PROJECT = path.join(OUT, 'project');
fs.mkdirSync(PROJECT, { recursive: true });
if (fs.readdirSync(PROJECT).length) { console.error(`${PROJECT} is not empty`); process.exit(2); }
const { nodeBackend } = await import(pathToFileURL(path.join(EPS, 'src', 'node-backend.mjs')).href);

const read = (p) => fs.readFileSync(path.join(ROOT, p));
const text = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const RESOURCES = {
  template: text('spec/prompt-template-v3.txt'), proposalSchema: JSON.parse(text('schemas/proposal-v2.schema.json')),
  atlassianSchema: JSON.parse(text('vendor/atlassian/assets-import-schema-2021_09_15.json')), termList: JSON.parse(text('ontology/term-list.json')),
};
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const at = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
let n = 0;
const randomId = () => `demo${String(++n).padStart(8, '0')}`;

say(`# M3 demo (${new Date().toISOString()})`);
say(`project folder: ${PROJECT}`);
const backend = nodeBackend(PROJECT);
await createNewProject(backend, { id: 'urn:uuid:6d3e0c1e-0000-4000-8000-000000000030', name: 'M3 demo' });
const writes = [];
const p = await openProjectMode(backend, { randomId, resources: RESOURCES, onWrite: (x) => writes.push(x), removeWork: async (name) => fs.rmSync(path.join(PROJECT, 'sdd', 'work', name)) });
say(`made a project: ${p.projectId}`);

const v1 = await p.addSchema(new Uint8Array(read('fixtures/jira-assets/minimal-organization.json')));
say(`added ${v1.path}`);
const s1 = await p.startSession({ input: v1 });
s1.act('buildPromptSet', '');
s1.act('checkPaste', text('fixtures/witnesses/minimal/proposal-pasted.txt'));
s1.act('setName', 'Aaron Damiano');
for (const k of ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center']) s1.act('decide', k, 'accept', at());
await s1.save();
say(`session ${s1.doc.session}: ${s1.doc.acts.length} acts saved in sdd/work/${s1.name}`);
writes.length = 0; // the commit's own files (the page counts them the same way: "1 of 3 … 3 of 3")
const c1 = await p.commitSdd(s1, { sddBytes: s1.op.buildSdd().bytes, confirmedHeads: s1.doc.basis.heads });
say(`committed ${c1.sdd.path} (${writes.length} files: ${writes.map((w) => w.split('/').slice(0, 2).join('/').replace(/\.jsonld$/, '').replace(/^sdd\/sdd-.*\.record$/, 'record')).join(', ')})`);

const v2 = await p.addSchema(new Uint8Array(read('fixtures/jira-assets/minimal-organization-v2.json')));
say(`added ${v2.path}`);
const r = await p.evaluate();
const s2 = await p.startSession({ input: v2, previous: p.currentSdd(r) });
const plan = s2.op.state.plan;
say(`rerun plan: unchanged ${JSON.stringify(plan.unchanged)}, changed ${JSON.stringify(plan.changed)}`);
s2.act('buildPromptSet', '');
s2.act('checkPaste', text('fixtures/witnesses/minimal/proposal-rerun.txt'));
s2.act('setName', 'Aaron Damiano');
s2.act('decide', 'at:Organization/Cost Center', 'accept', at());
const c2 = await p.commitSdd(s2, { sddBytes: s2.op.buildSdd().bytes, confirmedHeads: s2.doc.basis.heads });
const rec = JSON.parse(fs.readFileSync(path.join(PROJECT, `${c2.sdd.path}.record.jsonld`), 'utf8'));
say(`committed ${c2.sdd.path}; its inputs: ${rec.inputs.map((i) => `${i.role} (${i.relation}) ${i.path}`).join('; ')}`);

say();
say('$ eps status project');
const st = spawnSync(process.execPath, [path.join(EPS, 'bin', 'eps.mjs'), 'status', PROJECT], { encoding: 'utf8' });
for (const l of (st.stdout + st.stderr).trimEnd().split('\n')) say(`  ${l}`);
say(`  -> exit ${st.status}`);
const ok = st.status === 0 && st.stdout.includes('status: clean') && st.stdout.includes(`${c2.sdd.path}  [up to date]`);
say();
say(ok ? 'DEMO PASSED: EPS reports the project clean and the rerun SDD up to date.' : 'DEMO FAILED');
fs.writeFileSync(path.join(OUT, 'demo-transcript.txt'), lines.join('\n') + '\n');
process.exitCode = ok ? 0 : 1;
