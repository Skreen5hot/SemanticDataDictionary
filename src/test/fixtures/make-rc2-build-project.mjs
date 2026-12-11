#!/usr/bin/env node
// Writes src/test/fixtures/rc2-build-project.json: a project written by SDD v2.0.0-rc.2 (work format sdd-work/2,
// sddVersion 3), frozen for prop-009 acceptance condition AC5 (SDD-operator W-PRJ-Δ7, W-PRJ-Δ8).
//
// RUN ONCE, AT rc.2. It drives site/project-mode.mjs and site/session.mjs as they are in the tree, so it wrote the
// fixture only while `git diff v2.0.0-rc.2 -- src site` was empty (at 3f7fb69, before any rc.3 change). Run under a
// later build it would write that build's bytes, not rc.2's: it is kept as the record of how the fixture was made,
// never to regenerate it. Do not regenerate the fixture.
//
//   node src/test/fixtures/make-rc2-build-project.mjs      (from the repository root; refuses to overwrite)
//
// The project, over EPS's memory backend, with a fixed clock and fixed ids:
//   (a) a committed review of the minimal Jira schema (fixtures/jira-assets/minimal-organization.json), 3 accepted;
//   (b) a committed review of an NSC contract (fixtures/nsc/teams.contract.json), Accept all 5 validated;
//   (c) a committed rerun of the minimal schema's v2 over (a): 2 mappings carried, Cost Center accepted;
//   (d) three unfinished sdd-work/2 drafts with decisions: D1 on the minimal schema (2 of 3 decided, one with
//       null-equivalents), D2 on the contract (2 of 5 decided, one rejected), D3 a rerun of v2 over (a) (2 carried,
//       Cost Center rejected).
// For each draft, the SDD bytes rc.2 saves from it: the draft is resumed in a copy of the project and committed
// there with no new act (Save SDD to project), so the frozen draft stays unfinished.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { memoryBackend } from '../../../vendor/edge-project-store/src/memory-backend.mjs';
import { openProjectMode, createNewProject } from '../../../site/project-mode.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = path.join(ROOT, 'src/test/fixtures/rc2-build-project.json');
if (fs.existsSync(OUT)) { process.stderr.write(`${path.relative(ROOT, OUT)} exists: it is frozen; do not regenerate it\n`); process.exit(2); }

const read = (p) => fs.readFileSync(path.join(ROOT, p));
const text = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const RESOURCES = {
  template: text('spec/prompt-template-v3.txt'),
  proposalSchema: JSON.parse(text('schemas/proposal-v2.schema.json')),
  atlassianSchema: JSON.parse(text('vendor/atlassian/assets-import-schema-2021_09_15.json')),
  termList: JSON.parse(text('ontology/term-list.json')),
};
const SCHEMA = new Uint8Array(read('fixtures/jira-assets/minimal-organization.json'));
const SCHEMA_V2 = new Uint8Array(read('fixtures/jira-assets/minimal-organization-v2.json'));
const CONTRACT = new Uint8Array(read('fixtures/nsc/teams.contract.json'));
const PASTE = text('fixtures/witnesses/minimal/proposal-pasted.txt');
const PASTE_RERUN = text('fixtures/witnesses/minimal/proposal-rerun.txt');
const NSC_PASTE = text('fixtures/witnesses/nsc/proposal-pasted.txt');
const sha = (b) => createHash('sha256').update(b).digest('hex');

let clock = Date.parse('2026-12-11T09:00:00Z');
const now = () => new Date((clock += 1000));
let n = 0;
const randomId = () => `rc2${String(++n).padStart(9, '0')}`;
const cloneTree = (node) => (node.type === 'dir' ? { ...node, entries: new Map([...node.entries].map(([k, v]) => [k, cloneTree(v)])) } : { ...node, bytes: new Uint8Array(node.bytes) });
const filesOf = (node, pre = '', out = {}) => {
  for (const [name, c] of [...node.entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const p = pre ? `${pre}/${name}` : name;
    if (c.type === 'dir') filesOf(c, p, out); else out[p] = Buffer.from(c.bytes).toString('base64');
  }
  return out;
};
const pm = (backend) => openProjectMode(backend, { now, randomId, resources: RESOURCES, removeWork: async () => { throw new Error('no removal here'); } });

const backend = memoryBackend();
await createNewProject(backend, { id: 'urn:uuid:00000000-0000-4000-8000-0000000000c2', name: 'rc.2 build', now });
const p = await pm(backend);
const minimal = await p.addSchema(SCHEMA);
const contract = await p.addSchema(CONTRACT);
const minimalV2 = await p.addSchema(SCHEMA_V2);

// (a) the minimal Jira schema: three accepted, each at its own time.
const a = await p.startSession({ input: { path: minimal.path } });
a.act('buildPromptSet', '');
a.act('checkPaste', PASTE);
a.act('setName', 'Aaron Damiano');
a.act('decide', 'ot:Organization', 'accept', '2026-12-11T09:01:00Z');
a.act('setNullEquivalents', 'at:Organization/Name', 'N/A, -');
a.act('decide', 'at:Organization/Name', 'accept', '2026-12-11T09:01:10Z');
a.act('decide', 'at:Organization/Cost Center', 'accept', '2026-12-11T09:01:20Z');
const sddA = await p.commitSdd(a, { sddBytes: a.op.buildSdd().bytes, confirmedHeads: a.doc.basis.heads });

// (b) the contract: Accept all 5 validated.
const b = await p.startSession({ input: { path: contract.path } });
b.act('buildPromptSet', '');
b.act('checkPaste', NSC_PASTE);
b.act('setName', 'Dana');
b.act('acceptAll', b.op.bulkKeys().length, '2026-12-11T09:02:00Z');
const sddB = await p.commitSdd(b, { sddBytes: b.op.buildSdd().bytes, confirmedHeads: b.doc.basis.heads });

// (c) a rerun of the minimal schema's v2 over (a): Organization and Name carried, Cost Center accepted.
const c = await p.startSession({ input: { path: minimalV2.path }, previous: { path: sddA.sdd.path } });
c.act('buildPromptSet', '');
c.act('checkPaste', PASTE_RERUN);
c.act('setName', 'Aaron Damiano');
c.act('decide', 'at:Organization/Cost Center', 'accept', '2026-12-11T09:03:00Z');
const sddC = await p.commitSdd(c, { sddBytes: c.op.buildSdd().bytes, confirmedHeads: c.doc.basis.heads });

// (d) unfinished drafts.
const d1 = await p.startSession({ input: { path: minimal.path } });
d1.act('buildPromptSet', '');
d1.act('checkPaste', PASTE);
d1.act('setName', 'Dana');
d1.act('decide', 'ot:Organization', 'accept', '2026-12-11T09:04:00Z');
d1.act('setNullEquivalents', 'at:Organization/Name', 'none, N/A,, -');
d1.act('decide', 'at:Organization/Name', 'accept', '2026-12-11T09:04:30Z');
await d1.save();

const d2 = await p.startSession({ input: { path: contract.path } });
d2.act('buildPromptSet', '');
d2.act('checkPaste', NSC_PASTE);
d2.act('setName', 'Aaron Damiano');
d2.act('decide', 'ent:#', 'accept', '2026-12-11T09:05:00Z');
d2.act('decide', 'att:#/Maintainer', 'reject', '2026-12-11T09:05:20Z');
await d2.save();

const d3 = await p.startSession({ input: { path: minimalV2.path }, previous: { path: sddA.sdd.path } });
d3.act('buildPromptSet', '');
d3.act('checkPaste', PASTE_RERUN);
d3.act('setName', 'Dana');
d3.act('decide', 'at:Organization/Cost Center', 'reject', '2026-12-11T09:06:00Z');
await d3.save();

// What rc.2 shows: each committed SDD's review (replayed, rebuilt byte for byte) and each draft's counts.
const report = await p.evaluate();
const sdds = [];
for (const [what, out, s] of [['(a) the minimal Jira schema', sddA, a], ['(b) the NSC contract', sddB, b], ['(c) a rerun of the minimal schema v2 over (a)', sddC, c]]) {
  const o = await p.openSdd(out.sdd.path, report);
  if (!o.review || o.review.file.name !== s.name) throw new Error(`${out.sdd.path}: rc.2 does not show its review`);
  sdds.push({
    what, path: out.sdd.path, sha256: out.sdd.sha256, review: `sdd/work/${s.name}`,
    items: o.review.op.items().map((it) => [it.key, it.decision?.decision ?? null, it.decision?.by ?? null, it.decision?.carried ?? null]),
  });
}
const { drafts } = await p.listDrafts(report);
const draftCounts = {};
for (const d of drafts) {
  if (d.error !== null || !d.resumable) throw new Error(`draft ${d.id}: ${d.error}`);
  draftCounts[`sdd/work/${d.files[0].name}`] = { session: d.id, slots: d.slots, decided: d.decided, undecided: d.undecided };
}

// The SDD bytes rc.2 saves from each draft, with no new act, in a copy of the project.
const frozenTree = cloneTree(backend.tree);
const draftSaves = {};
for (const d of [d1, d2, d3]) {
  const copy = memoryBackend({ tree: cloneTree(frozenTree) });
  const q = await pm(copy);
  const file = (await q.listSessions()).sessions.find((x) => x.id === d.doc.session).files[0];
  const s = await q.resumeSession(file);
  const built = s.op.buildSdd();
  if (!built.bytes) throw new Error(`draft ${d.doc.session}: ${built.message ?? JSON.stringify(built.rows)}`);
  const out = await q.commitSdd(s, { sddBytes: built.bytes, confirmedHeads: s.doc.basis.heads });
  const saved = await copy.read(out.sdd.path);
  if (sha(saved) !== sha(built.bytes)) throw new Error('the committed bytes differ from the built bytes');
  draftSaves[`sdd/work/${d.name}`] = Buffer.from(saved).toString('base64');
}

const doc = {
  about: 'A project written by SDD v2.0.0-rc.2: the rc.2 code at commit 3f7fb69 (src/ and site/ identical to tag v2.0.0-rc.2, 55ac58f), site/project-mode.mjs over the EPS memory backend, work format sdd-work/2, sddVersion 3. Written by src/test/fixtures/make-rc2-build-project.mjs, run once before any rc.3 change (prop-009 AC5). Do not regenerate. ' +
    'Fields: `files` maps every file of the project folder (path relative to the folder) to its bytes in base64, as the M3 fixture does. ' +
    '`sdds` lists the committed SDDs in commit order, each {what, path, sha256, review (the work file that committed it), items ([key, decision, by, carried] per item, as rc.2 shows the review)}: (a) the minimal Jira schema, (b) the NSC contract teams.contract.json, (c) a rerun of the minimal schema v2 over (a) with two carried mappings. ' +
    '`draftCounts` maps each unfinished sdd-work/2 draft (its work file path) to {session, slots, decided, undecided} as rc.2 lists it. ' +
    '`draftSaves` maps each draft\'s work file path to the base64 bytes of the SDD rc.2 saves from it when it is resumed and saved to the project with no new act (computed on a copy of the project, so the draft here stays unfinished).',
  sdds,
  draftCounts,
  draftSaves,
  files: filesOf(backend.tree),
};
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
process.stdout.write(`${path.relative(ROOT, OUT)}: ${Object.keys(doc.files).length} files, ${sdds.length} SDDs, ${Object.keys(draftSaves).length} drafts\n`);
