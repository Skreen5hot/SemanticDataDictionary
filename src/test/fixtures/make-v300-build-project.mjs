#!/usr/bin/env node
// Writes src/test/fixtures/v300-build-project.json: a project written by SDD v3.0.0 (work format sdd-work/4,
// sddVersion 4, the CCO 2.0 term list), frozen for SDD-operator v1.1 W-PRJ-Δ22 (ARCH-2026-12-30-011: a review committed
// under v3.0 is shown with a notice, not rebuilt).
//
// RUN ONCE, IN THE v3.0.0 TREE. It drives site/project-mode.mjs and site/session.mjs as they are in the tree it runs
// in, so it writes v3.0.0's bytes only when run in a checkout of `main` before any v3.1.0 change (tool 3.0.0, the term
// list file b4f223de, terms_sha256 a9e01756), never in a v3.1.0 tree. It was run so: a detached worktree at `main`
// (aa7b6f9), this file copied to the same path there and run from that worktree's root; the JSON it wrote was copied
// here and the worktree removed. It is kept as the record of how the fixture was made, never to regenerate it.
//
//   node src/test/fixtures/make-v300-build-project.mjs      (from the root of a v3.0.0 checkout; refuses to overwrite)
//
// The project, over EPS's memory backend, with a fixed clock and fixed ids: the schema
// fixtures/jira-assets/minimal-organization.json and one committed review of it, made as W-JO1 steps 2 to 5 make it
// (Build prompt, paste minimal/proposal-pasted.txt as v1.0 issued it, now superseded/v10/minimal/proposal-pasted.txt,
// type the name, Accept the three items, each at its own time), so that its SDD is v1.0's minimal/sdd.jsonld (now
// superseded/v10/minimal/sdd.jsonld) except each acceptance.at.

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { memoryBackend } from '../../../vendor/edge-project-store/src/memory-backend.mjs';
import { openProjectMode, createNewProject, WORK_FORMAT, TOOL_VERSION } from '../../../site/project-mode.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = path.join(ROOT, 'src/test/fixtures/v300-build-project.json');
const die = (m) => { process.stderr.write(`${m}\n`); process.exit(2); };
if (fs.existsSync(OUT)) die(`${path.relative(ROOT, OUT)} exists: it is frozen; do not regenerate it`);
const read = (p) => fs.readFileSync(path.join(ROOT, p));
const text = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const sha = (b) => createHash('sha256').update(b).digest('hex');
const TERMS_FILE = read('ontology/term-list.json');
const termList = JSON.parse(TERMS_FILE.toString('utf8'));
if (WORK_FORMAT !== 'sdd-work/4' || TOOL_VERSION !== '3.0.0') die(`not a v3.0.0 tree (${WORK_FORMAT}, ${TOOL_VERSION})`);
if (!sha(TERMS_FILE).startsWith('b4f223de') || !termList.terms_sha256.startsWith('a9e01756')) die(`not the CCO 2.0 term list (${sha(TERMS_FILE)}, ${termList.terms_sha256})`);

// As v3.0.0's page bundles them (tools/build-site.mjs): the current resources, and the pinned engines' own for replay.
const resourcesAt = (dir, template = 'prompt-template-v3.txt', proposal = 'proposal-v2.schema.json') => ({
  template: text(`${dir}spec/${template}`),
  proposalSchema: JSON.parse(text(`${dir}schemas/${proposal}`)),
  atlassianSchema: JSON.parse(text(`${dir}vendor/atlassian/assets-import-schema-2021_09_15.json`)),
  termList: JSON.parse(text(`${dir}ontology/term-list.json`)),
});
const RESOURCES = { ...resourcesAt('', 'prompt-template-v4.txt', 'proposal-v3.schema.json'),
  pinned: { 'sdd-v2.0.0-rc.2': resourcesAt('vendor/sdd-v2.0.0-rc.2/'), 'sdd-v2.0.0': resourcesAt('vendor/sdd-v2.0.0/') } };
const SCHEMA = new Uint8Array(read('fixtures/jira-assets/minimal-organization.json'));
const PASTE = text('fixtures/witnesses/minimal/proposal-pasted.txt');
const WITNESS = read('fixtures/witnesses/minimal/sdd.jsonld');

let clock = Date.parse('2026-12-21T09:00:00Z');
const now = () => new Date((clock += 1000));
let n = 0;
const randomId = () => `v30${String(++n).padStart(9, '0')}`;
const filesOf = (node, pre = '', out = {}) => {
  for (const [name, c] of [...node.entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const p = pre ? `${pre}/${name}` : name;
    if (c.type === 'dir') filesOf(c, p, out); else out[p] = Buffer.from(c.bytes).toString('base64');
  }
  return out;
};
const pm = (backend) => openProjectMode(backend, { now, randomId, resources: RESOURCES, removeWork: async () => { throw new Error('no removal here'); } });
/** An SDD's JSON with every acceptance.at (mappings and things) set to one value. */
const maskAt = (bytes) => {
  const d = JSON.parse(Buffer.from(bytes).toString('utf8'));
  for (const x of [...d.mappings, ...d.things, ...d.retired, ...d.retiredThings]) if (x.acceptance) x.acceptance.at = 'T';
  return JSON.stringify(d);
};

const backend = memoryBackend();
await createNewProject(backend, { id: 'urn:uuid:00000000-0000-4000-8000-0000000000d3', name: 'v3.0.0 build', now });
const p = await pm(backend);
const minimal = await p.addSchema(SCHEMA);

// W-JO1 steps 2 to 5: Build prompt, paste, type the name, Accept the three items, each at its own time.
const s = await p.startSession({ input: { path: minimal.path } });
s.act('buildPromptSet', '');
s.act('checkPaste', PASTE);
s.act('setName', 'Aaron Damiano');
const ATS = ['2026-12-21T09:01:00Z', '2026-12-21T09:01:10Z', '2026-12-21T09:01:20Z'];
['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'].forEach((k, i) => s.act('decide', k, 'accept', ATS[i]));
const built = s.op.buildSdd();
if (!built.bytes) die(`not saved: ${built.message ?? JSON.stringify(built.rows)}`);
if (maskAt(built.bytes) !== maskAt(WITNESS)) die('the SDD is not minimal/sdd.jsonld except each acceptance.at');
const out = await p.commitSdd(s, { sddBytes: built.bytes, confirmedHeads: s.doc.basis.heads });
if (s.doc.basis.version !== '3.0.0' || s.doc.basis.termsSha256 !== termList.terms_sha256) die(`basis ${JSON.stringify(s.doc.basis)}`);

// What v3.0.0 shows: the committed SDD's review, replayed and rebuilt byte for byte.
const report = await p.evaluate();
const o = await p.openSdd(out.sdd.path, report);
if (!o.review || o.review.file.name !== s.name) die(`${out.sdd.path}: v3.0.0 does not show its review`);
const sdd = {
  path: out.sdd.path, sha256: out.sdd.sha256, review: `sdd/work/${s.name}`,
  items: o.review.op.items().map((it) => [it.key, it.decision?.decision ?? null, it.decision?.by ?? null, it.decision?.carried ?? null]),
  relayMaterial: p.relayMaterial({ op: o.review.op, doc: o.review.file.doc }),
};
const current = p.currentSdd(report);
if (!current || current.path !== out.sdd.path) die('the SDD is not the current SDD');

const doc = {
  about: 'A project written by SDD v3.0.0: the code at main (aa7b6f9) before any v3.1.0 change, site/project-mode.mjs over the EPS memory backend, work format sdd-work/4, sddVersion 4, tool sdd 3.0.0, the CCO 2.0 term list (terms_sha256 a9e01756). Written by src/test/fixtures/make-v300-build-project.mjs, run once in that tree (SDD-operator v1.1 W-PRJ-Δ22, ARCH-2026-12-30-011). Do not regenerate. ' +
    'Fields: `files` maps every file of the project folder (path relative to the folder) to its bytes in base64, as the v2.0.0 fixture does. ' +
    '`sdd` is the one committed SDD {path, sha256, review (the work file that committed it), items ([key, decision, by, carried] per item, as v3.0.0 shows the review), relayMaterial (what v3.0.0 exports as its review details, sdd-relay-material/3)}: W-JO1 steps 2 to 5 on minimal-organization.json with v1.0\'s minimal/proposal-pasted.txt, equal to v1.0\'s minimal/sdd.jsonld except each acceptance.at. ' +
    '`current` is the path of the current SDD.',
  sdd,
  current: current.path,
  files: filesOf(backend.tree),
};
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
process.stdout.write(`${path.relative(ROOT, OUT)}: ${Object.keys(doc.files).length} files, SDD ${sdd.path} ${sdd.sha256.slice(0, 8)}, review ${sdd.review}\n`);
