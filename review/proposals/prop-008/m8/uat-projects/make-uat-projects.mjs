#!/usr/bin/env node
// Writes the two prepared test projects for the v3 UAT in project mode (m8/V3-UAT.md), by the SDD orchestrator
// (Claude Opus 5.5, an agent, at the direction of Aaron Damiano, registrar), 2026-12-16.
//
// A project cannot take a previous SDD from outside, so U1 (a rerun over minimal/sdd-things.jsonld) and U3 (a rerun
// over full/sdd.jsonld) need projects whose current SDD is already that SDD. This script makes them through the
// candidate's own project code (site/project-mode.mjs over the EPS memory backend, as the frozen v2.0.0 project
// fixture was made), with the witnesses' fixed acceptance time, and refuses to write anything unless each committed
// SDD is byte-identical to its witness. It does not touch the page.
//
//   node review/proposals/prop-008/m8/uat-projects/make-uat-projects.mjs <outDir>
//
// <outDir> must not exist. It gets two folders, each a project:
//   uat-project-1-minimal    Minimal Organization (v1) and its current SDD = fixtures/witnesses/minimal/sdd-things.jsonld
//   uat-project-2-it-assets  Synthetic IT Asset Register and its current SDD = fixtures/witnesses/full/sdd.jsonld,
//                            and Minimal Organization (v1) with no SDD (for U4's merge)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { memoryBackend } from '../../../../../vendor/edge-project-store/src/memory-backend.mjs';
import { openProjectMode, createNewProject } from '../../../../../site/project-mode.mjs';
import { replyToken } from '../../../../../site/session.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', '..');
const OUT = process.argv[2];
if (!OUT) { process.stderr.write('usage: make-uat-projects.mjs <outDir>\n'); process.exit(2); }
if (fs.existsSync(OUT)) { process.stderr.write(`${OUT} exists; give a new folder\n`); process.exit(2); }

const read = (p) => fs.readFileSync(path.join(ROOT, p));
const text = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const resourcesAt = (dir, template, proposal) => ({
  template: text(`${dir}spec/${template}`),
  proposalSchema: JSON.parse(text(`${dir}schemas/${proposal}`)),
  atlassianSchema: JSON.parse(text(`${dir}vendor/atlassian/assets-import-schema-2021_09_15.json`)),
  termList: JSON.parse(text(`${dir}ontology/term-list.json`)),
});
// As the page bundles them (tools/build-site.mjs, src/test/project-mode.mjs).
const RESOURCES = { ...resourcesAt('', 'prompt-template-v4.txt', 'proposal-v3.schema.json'),
  pinned: { 'sdd-v2.0.0-rc.2': resourcesAt('vendor/sdd-v2.0.0-rc.2/', 'prompt-template-v3.txt', 'proposal-v2.schema.json'),
    'sdd-v2.0.0': resourcesAt('vendor/sdd-v2.0.0/', 'prompt-template-v3.txt', 'proposal-v2.schema.json') } };

const AT = '2026-10-27T18:00:00Z'; // the witnesses' acceptance time
let clock = Date.parse('2026-10-27T17:55:00Z');
const now = () => new Date((clock += 1000));
let n = 0;
const randomId = () => `uat${String(++n).padStart(9, '0')}`;

async function makeProject({ id, name, schemas, review }) {
  const backend = memoryBackend();
  await createNewProject(backend, { id, name, now });
  const p = await openProjectMode(backend, { now, randomId, resources: RESOURCES, removeWork: async () => { throw new Error('no removal here'); } });
  const added = [];
  for (const s of schemas) added.push(await p.addSchema(new Uint8Array(read(s))));
  const s = await p.startSession({ input: { path: added[0].path } });
  s.act('buildPromptSet', '');
  const chk = s.act('checkPaste', text(review.paste));
  s.act('setName', 'Aaron Damiano');
  // The witness's Confirm assessed acts (SDD R-S38): the reply's thing whose evidence names the witness thing's key.
  const paste = text(review.paste);
  const reply = JSON.parse(paste.includes('```json') ? paste.slice(paste.indexOf('```json') + 7, paste.lastIndexOf('```')) : paste);
  for (const t of JSON.parse(read(review.witness).toString('utf8')).things) {
    if (!t.confirmation) continue;
    const r = reply.things.find((x) => x.evidence.includes(t.key));
    const done = r && s.act('confirmThing', replyToken(chk.reportId, r.id), AT);
    if (!done?.ok) throw new Error(`${name}: Confirm assessed on ${t.key}: ${JSON.stringify(done)}`);
  }
  // The witness's chosen relations on attributes (the Relation chooser, SDD R-S42); references and containments
  // take theirs from the reply.
  const want = read(review.witness);
  for (const m of JSON.parse(want.toString('utf8')).mappings) {
    if (m.kind === 'attribute' && m.relation) {
      const r = s.act('setRelation', m.key, m.relation, AT);
      if (!r?.ok) throw new Error(`${name}: Relation ${m.relation} on ${m.key}: ${JSON.stringify(r)}`);
    }
  }
  const keys = s.op.bulkKeys();
  s.act('acceptAll', keys.length, AT);
  const built = s.op.buildSdd();
  if (!built.bytes) throw new Error(`${name}: the SDD was refused: ${built.message ?? JSON.stringify(built.rows)}`);
  if (Buffer.compare(Buffer.from(built.bytes), want) !== 0) {
    fs.writeFileSync(path.join(process.env.TEMP ?? '.', `uat-${name}.jsonld`), built.bytes);
    throw new Error(`${name}: the SDD differs from ${review.witness} (written to TEMP for comparison)`);
  }
  const out = await p.commitSdd(s, { sddBytes: built.bytes, confirmedHeads: s.doc.basis.heads });
  const report = await p.evaluate();
  const current = p.currentSdd(report);
  if (!current || current.path !== out.sdd.path) throw new Error(`${name}: the committed SDD is not current`);
  const o = await p.openSdd(out.sdd.path, report);
  if (!o.review) throw new Error(`${name}: the project does not show the SDD's review`);
  return { backend, sdd: out.sdd, decided: keys.length };
}

function writeTree(node, dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [entry, c] of node.entries) {
    if (c.type === 'dir') writeTree(c, path.join(dir, entry));
    else fs.writeFileSync(path.join(dir, entry), Buffer.from(c.bytes));
  }
}

const projects = [
  { folder: 'uat-project-1-minimal', id: 'urn:uuid:7872cf8a-0000-4000-8000-000000000001', name: 'SDD v3 UAT 1 (minimal)',
    schemas: ['fixtures/jira-assets/minimal-organization.json'],
    review: { paste: 'fixtures/witnesses/minimal/proposal-things.txt', witness: 'fixtures/witnesses/minimal/sdd-things.jsonld' } },
  { folder: 'uat-project-2-it-assets', id: 'urn:uuid:7872cf8a-0000-4000-8000-000000000002', name: 'SDD v3 UAT 2 (IT assets)',
    schemas: ['fixtures/jira-assets/synthetic-it-assets.json', 'fixtures/jira-assets/minimal-organization.json'],
    review: { paste: 'fixtures/witnesses/full/proposal-valid.txt', witness: 'fixtures/witnesses/full/sdd.jsonld' } },
];
for (const x of projects) {
  const made = await makeProject(x);
  writeTree(made.backend.tree, path.join(OUT, x.folder));
  process.stdout.write(`${x.folder}: current SDD ${made.sdd.path} (${made.decided} accepted by Aaron Damiano at ${AT}), byte-identical to ${x.review.witness}\n`);
}
