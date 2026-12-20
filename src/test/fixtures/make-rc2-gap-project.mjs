#!/usr/bin/env node
// Writes src/test/fixtures/rc2-gap-project.json: a project written by SDD v2.0.0-rc.2 itself (work format sdd-work/2,
// sddVersion 3) holding one committed review whose SDD fails SDD R-S35 (prop-009 §1.2, case A). SDD-operator
// W-PRJ-Δ7 (amended after the mutant runs): rc.3 must rebuild it with the pinned rc.2 engine, since the current
// engine refuses it with E-ACC-RANGE.
//
// RUN ONCE, AGAINST THE rc.2 CODE. The code (site/, src/, vendor/, spec/, schemas/, ontology/) is taken from a tree of
// tag v2.0.0-rc.2 outside this repository, named by the first argument; the inputs (the schema and the two replies)
// are read from this repository, since full/proposal-batch1-process.txt was issued after rc.2:
//
//   git archive v2.0.0-rc.2 | tar -x -C <empty dir outside the repository>
//   node src/test/fixtures/make-rc2-gap-project.mjs <that dir>      (from the repository root; refuses to overwrite)
//
// It is kept as the record of how the fixture was made, never to regenerate it. Do not regenerate the fixture.
//
// The project, over EPS's memory backend, with a fixed clock and fixed ids: one committed review of
// fixtures/jira-assets/synthetic-it-assets.json in two batches (budget 69000 bytes, the prompt set of
// fixtures/witnesses/full/prompt-1-of-2.txt and prompt-2-of-2.txt), replies full/proposal-batch1-process.txt and
// full/proposal-batch2.txt, every item accepted (Accept all N validated), saved to the project.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = path.join(ROOT, 'src/test/fixtures/rc2-gap-project.json');
const TAG_COMMIT = '55ac58fb040d92115f1fd45f4e96e7690ef961d5';
if (fs.existsSync(OUT)) { process.stderr.write(`${path.relative(ROOT, OUT)} exists: it is frozen; do not regenerate it\n`); process.exit(2); }
if (!process.argv[2]) { process.stderr.write('usage: make-rc2-gap-project.mjs <a tree of tag v2.0.0-rc.2>\n'); process.exit(2); }
const CODE = path.resolve(process.argv[2]);
if (CODE === ROOT || !path.relative(ROOT, CODE).startsWith('..')) { process.stderr.write('the rc.2 tree must be outside this repository\n'); process.exit(2); }

const { memoryBackend } = await import(pathToFileURL(path.join(CODE, 'vendor/edge-project-store/src/memory-backend.mjs')));
const { openProjectMode, createNewProject } = await import(pathToFileURL(path.join(CODE, 'site/project-mode.mjs')));

const codeText = (p) => fs.readFileSync(path.join(CODE, p), 'utf8');
const RESOURCES = {
  template: codeText('spec/prompt-template-v3.txt'),
  proposalSchema: JSON.parse(codeText('schemas/proposal-v2.schema.json')),
  atlassianSchema: JSON.parse(codeText('vendor/atlassian/assets-import-schema-2021_09_15.json')),
  termList: JSON.parse(codeText('ontology/term-list.json')),
};
const read = (p) => fs.readFileSync(path.join(ROOT, p));
const SCHEMA = new Uint8Array(read('fixtures/jira-assets/synthetic-it-assets.json'));
const PROMPT_1 = read('fixtures/witnesses/full/prompt-1-of-2.txt').toString('utf8');
const PROMPT_2 = read('fixtures/witnesses/full/prompt-2-of-2.txt').toString('utf8');
const REPLY_1 = read('fixtures/witnesses/full/proposal-batch1-process.txt').toString('utf8');
const REPLY_2 = read('fixtures/witnesses/full/proposal-batch2.txt').toString('utf8');

let clock = Date.parse('2026-12-11T10:00:00Z');
const now = () => new Date((clock += 1000));
let n = 0;
const randomId = () => `rc2g${String(++n).padStart(8, '0')}`;
const filesOf = (node, pre = '', out = {}) => {
  for (const [name, c] of [...node.entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const p = pre ? `${pre}/${name}` : name;
    if (c.type === 'dir') filesOf(c, p, out); else out[p] = Buffer.from(c.bytes).toString('base64');
  }
  return out;
};

const backend = memoryBackend();
await createNewProject(backend, { id: 'urn:uuid:00000000-0000-4000-8000-0000000000c3', name: 'rc.2 R-S35 gap', now });
const p = await openProjectMode(backend, { now, randomId, resources: RESOURCES, removeWork: async () => { throw new Error('no removal here'); } });
const schema = await p.addSchema(SCHEMA);

const a = await p.startSession({ input: { path: schema.path } });
const built = a.act('buildPromptSet', '69000');
const texts = (built.prompts ?? []).map((x) => x.text);
if (texts.length !== 2 || texts[0] !== PROMPT_1 || texts[1] !== PROMPT_2) throw new Error('budget 69000 does not give the prompt set of full/prompt-1-of-2.txt and prompt-2-of-2.txt');
for (const reply of [REPLY_1, REPLY_2]) {
  const r = a.act('checkPaste', reply);
  if (r.report?.status !== 'validated') throw new Error(`a reply is not validated: ${JSON.stringify(r).slice(0, 300)}`);
}
a.act('setName', 'Aaron Damiano');
const N = a.op.bulkKeys().length;
const acc = a.act('acceptAll', N, '2026-12-11T10:01:00Z');
if (!acc.ok) throw new Error(acc.message);
const undecided = a.op.items().filter((it) => !it.decision);
if (undecided.length) throw new Error(`not every item accepted: ${undecided.map((it) => it.key).join(', ')}`);
const sddBuilt = a.op.buildSdd();
if (!sddBuilt.bytes) throw new Error(sddBuilt.message ?? JSON.stringify(sddBuilt.rows));
const out = await p.commitSdd(a, { sddBytes: sddBuilt.bytes, confirmedHeads: a.doc.basis.heads });

const report = await p.evaluate();
const o = await p.openSdd(out.sdd.path, report);
if (!o.review || o.review.file.name !== a.name) throw new Error(`${out.sdd.path}: rc.2 does not show its review`);
const sdds = [{
  what: 'a review of synthetic-it-assets.json in two batches, every item accepted; it fails SDD R-S35 (ct:ot:Hard Drive)',
  path: out.sdd.path, sha256: out.sdd.sha256, review: `sdd/work/${a.name}`,
  items: o.review.op.items().map((it) => [it.key, it.decision?.decision ?? null, it.decision?.by ?? null, it.decision?.carried ?? null]),
}];

const doc = {
  about: `A project written by SDD v2.0.0-rc.2 itself: the code of tag v2.0.0-rc.2 (commit ${TAG_COMMIT}), extracted outside the repository with git archive, site/project-mode.mjs over the EPS memory backend, work format sdd-work/2, sddVersion 3. Written by src/test/fixtures/make-rc2-gap-project.mjs, run once (prop-009 AC5, SDD-operator W-PRJ-Δ7 as amended after the mutant runs). Do not regenerate. ` +
    'One committed review of fixtures/jira-assets/synthetic-it-assets.json in two batches (budget 69000: the prompt set of fixtures/witnesses/full/prompt-1-of-2.txt and prompt-2-of-2.txt), replies full/proposal-batch1-process.txt and full/proposal-batch2.txt, every item accepted with Accept all N validated by Aaron Damiano, saved to the project. rc.2 saved it although it fails SDD R-S35 (prop-009 §1.2, case A): rc.3 rebuilds it only with the pinned rc.2 engine; the current engine refuses it with E-ACC-RANGE. ' +
    'Fields as in rc2-build-project.json: `files` maps every file of the project folder to its bytes in base64; `sdds` lists the committed SDD {what, path, sha256, review, items ([key, decision, by, carried] per item, as rc.2 shows the review)}; `draftCounts` and `draftSaves` are empty (no drafts).',
  sdds,
  draftCounts: {},
  draftSaves: {},
  files: filesOf(backend.tree),
};
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
process.stdout.write(`${path.relative(ROOT, OUT)}: ${Object.keys(doc.files).length} files; ${out.sdd.path} ${out.sdd.sha256}; ${sdds[0].items.length} items accepted\n`);
