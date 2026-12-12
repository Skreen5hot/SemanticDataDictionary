#!/usr/bin/env node
// Writes src/test/fixtures/v200-build-project.json: a project written by SDD v2.0.0 (work format sdd-work/3,
// sddVersion 3), frozen for SDD-operator v1.0 W-PRJ-Δ10 and W-PRJ-Δ11 (prop-008 §3.6: historical replay).
//
// RUN ONCE, IN THE v2.0.0 TREE. It drives site/project-mode.mjs and site/session.mjs as they are in the tree it runs
// in, so it writes v2.0.0's bytes only when run in a checkout of the commit pinned in vendor/sdd-v2.0.0/PROVENANCE.md
// (bcb5013, the final rc.3 build), never in a v3.0.0 tree. It was run so: `git archive bcb5013` unpacked into a
// scratch folder, this file copied to the same path there and run from that folder's root; the JSON it wrote was
// copied here. It is kept as the record of how the fixture was made, never to regenerate it.
//
//   node src/test/fixtures/make-v200-build-project.mjs      (from the root of a bcb5013 checkout; refuses to overwrite)
//
// The project, over EPS's memory backend, with a fixed clock and fixed ids:
//   (a) a committed review of the minimal Jira schema (fixtures/jira-assets/minimal-organization.json), 3 accepted,
//       one with null-equivalents;
//   (b) a committed review of an NSC contract (fixtures/nsc/teams.contract.json), Accept all 5 validated;
//   (c) a committed rerun of the minimal schema over (a), on the same version (v2.0.0's New SDD from this): every
//       mapping carried, Name reconsidered, a reply for it, Name rejected by Dana (a withdrawal), the current SDD;
//   (d) two unfinished sdd-work/3 drafts with decisions: D1 on the minimal schema (2 of 3 decided), D2 a rerun over
//       (c) with Organization reconsidered and Clear decision used.
// The newer version of the minimal schema (minimal-organization-v2.json) is NOT in the project: W-PRJ-Δ10 adds it.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { memoryBackend } from '../../../vendor/edge-project-store/src/memory-backend.mjs';
import { openProjectMode, createNewProject, WORK_FORMAT, TOOL_VERSION } from '../../../site/project-mode.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = path.join(ROOT, 'src/test/fixtures/v200-build-project.json');
if (fs.existsSync(OUT)) { process.stderr.write(`${path.relative(ROOT, OUT)} exists: it is frozen; do not regenerate it\n`); process.exit(2); }
if (WORK_FORMAT !== 'sdd-work/3' || TOOL_VERSION !== '2.0.0') { process.stderr.write(`not a v2.0.0 tree (${WORK_FORMAT}, ${TOOL_VERSION})\n`); process.exit(2); }

const read = (p) => fs.readFileSync(path.join(ROOT, p));
const text = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const RESOURCES = {
  template: text('spec/prompt-template-v3.txt'),
  proposalSchema: JSON.parse(text('schemas/proposal-v2.schema.json')),
  atlassianSchema: JSON.parse(text('vendor/atlassian/assets-import-schema-2021_09_15.json')),
  termList: JSON.parse(text('ontology/term-list.json')),
};
const SCHEMA = new Uint8Array(read('fixtures/jira-assets/minimal-organization.json'));
const CONTRACT = new Uint8Array(read('fixtures/nsc/teams.contract.json'));
const PASTE = text('fixtures/witnesses/minimal/proposal-pasted.txt');
const NSC_PASTE = text('fixtures/witnesses/nsc/proposal-pasted.txt');

let clock = Date.parse('2026-12-12T09:00:00Z');
const now = () => new Date((clock += 1000));
let n = 0;
const randomId = () => `v20${String(++n).padStart(9, '0')}`;
const filesOf = (node, pre = '', out = {}) => {
  for (const [name, c] of [...node.entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const p = pre ? `${pre}/${name}` : name;
    if (c.type === 'dir') filesOf(c, p, out); else out[p] = Buffer.from(c.bytes).toString('base64');
  }
  return out;
};
const pm = (backend) => openProjectMode(backend, { now, randomId, resources: RESOURCES, removeWork: async () => { throw new Error('no removal here'); } });
/** A reply to the session's latest prompt holding `mappings` (the fenced JSON of PASTE, its other members kept). */
const replyTo = (op, mappings) => {
  const header = (name) => op.state.prompts.at(-1).text.split('\n').find((l) => l.startsWith(`${name}: `)).slice(name.length + 2);
  return JSON.stringify({ skeletonSha256: header('skeleton'), batch: header('batch'), mappings }, null, 2);
};
const pasted = (key) => JSON.parse(PASTE.slice(PASTE.indexOf('```json') + 7, PASTE.lastIndexOf('```'))).mappings.find((m) => m.key === key);

const backend = memoryBackend();
await createNewProject(backend, { id: 'urn:uuid:00000000-0000-4000-8000-0000000000d2', name: 'v2.0.0 build', now });
const p = await pm(backend);
const minimal = await p.addSchema(SCHEMA);
const contract = await p.addSchema(CONTRACT);

// (a) the minimal Jira schema: three accepted, each at its own time.
const a = await p.startSession({ input: { path: minimal.path } });
a.act('buildPromptSet', '');
a.act('checkPaste', PASTE);
a.act('setName', 'Aaron Damiano');
a.act('decide', 'ot:Organization', 'accept', '2026-12-12T09:01:00Z');
a.act('setNullEquivalents', 'at:Organization/Name', 'N/A, -');
a.act('decide', 'at:Organization/Name', 'accept', '2026-12-12T09:01:10Z');
a.act('decide', 'at:Organization/Cost Center', 'accept', '2026-12-12T09:01:20Z');
const sddA = await p.commitSdd(a, { sddBytes: a.op.buildSdd().bytes, confirmedHeads: a.doc.basis.heads });

// (b) the contract: Accept all 5 validated.
const b = await p.startSession({ input: { path: contract.path } });
b.act('buildPromptSet', '');
b.act('checkPaste', NSC_PASTE);
b.act('setName', 'Dana');
b.act('acceptAll', b.op.bulkKeys().length, '2026-12-12T09:02:00Z');
const sddB = await p.commitSdd(b, { sddBytes: b.op.buildSdd().bytes, confirmedHeads: b.doc.basis.heads });

// (c) a rerun of the minimal schema over (a), on the same version: Name reconsidered, replied, rejected by Dana.
const c = await p.startSession({ input: { path: minimal.path }, previous: { path: sddA.sdd.path } });
c.act('reconsider', 'at:Organization/Name', '2026-12-12T09:03:00Z');
c.act('buildPromptSet', '');
c.act('checkPaste', replyTo(c.op, [{ ...pasted('at:Organization/Name'), rationale: 'Reconsidered: the label is the proper name.' }]));
c.act('setName', 'Dana');
c.act('decide', 'at:Organization/Name', 'reject', '2026-12-12T09:03:30Z');
const builtC = c.op.buildSdd();
if (!builtC.bytes || builtC.withdrawn.length !== 1) throw new Error(`(c): ${builtC.message ?? JSON.stringify(builtC.rows)}`);
const sddC = await p.commitSdd(c, { sddBytes: builtC.bytes, confirmedHeads: c.doc.basis.heads });

// (d) unfinished drafts.
const d1 = await p.startSession({ input: { path: minimal.path } });
d1.act('buildPromptSet', '');
d1.act('checkPaste', PASTE);
d1.act('setName', 'Dana');
d1.act('decide', 'ot:Organization', 'accept', '2026-12-12T09:04:00Z');
d1.act('decide', 'at:Organization/Cost Center', 'reject', '2026-12-12T09:04:30Z');
await d1.save();

const d2 = await p.startSession({ input: { path: minimal.path }, previous: { path: sddC.sdd.path } });
d2.act('reconsider', 'ot:Organization', '2026-12-12T09:05:00Z');
d2.act('buildPromptSet', '');
d2.act('checkPaste', replyTo(d2.op, [pasted('ot:Organization'), pasted('at:Organization/Name')]));
d2.act('setName', 'Aaron Damiano');
d2.act('decide', 'ot:Organization', 'accept', '2026-12-12T09:05:30Z');
d2.act('clearDecision', 'ot:Organization', '2026-12-12T09:05:40Z');
d2.act('decide', 'at:Organization/Name', 'accept', '2026-12-12T09:05:50Z');
await d2.save();

// What v2.0.0 shows: each committed SDD's review (replayed, rebuilt byte for byte) and each draft's counts.
const report = await p.evaluate();
const sdds = [];
for (const [what, out, s] of [['(a) the minimal Jira schema', sddA, a], ['(b) the NSC contract', sddB, b], ['(c) a rerun of the minimal schema over (a), Name reconsidered and rejected', sddC, c]]) {
  const o = await p.openSdd(out.sdd.path, report);
  if (!o.review || o.review.file.name !== s.name) throw new Error(`${out.sdd.path}: v2.0.0 does not show its review`);
  sdds.push({
    what, path: out.sdd.path, sha256: out.sdd.sha256, review: `sdd/work/${s.name}`,
    items: o.review.op.items().map((it) => [it.key, it.decision?.decision ?? null, it.decision?.by ?? null, it.decision?.carried ?? null]),
    relayMaterial: p.relayMaterial({ op: o.review.op, doc: o.review.file.doc }),
  });
}
const { drafts } = await p.listDrafts(report);
const draftCounts = {};
for (const d of drafts) {
  if (d.error !== null || !d.resumable) throw new Error(`draft ${d.id}: ${d.error}`);
  draftCounts[`sdd/work/${d.files[0].name}`] = { session: d.id, slots: d.slots, decided: d.decided, undecided: d.undecided };
}
const current = p.currentSdd(report);
if (!current || current.path !== sddC.sdd.path) throw new Error('(c) is not the current SDD');

const doc = {
  about: 'A project written by SDD v2.0.0: the final rc.3 code at commit bcb5013 (pinned as v2.0.0 in vendor/sdd-v2.0.0/), site/project-mode.mjs over the EPS memory backend, work format sdd-work/3, sddVersion 3, tool sdd 2.0.0. Written by src/test/fixtures/make-v200-build-project.mjs, run once in that tree before any v3.0.0 page change (prop-008 M4; SDD-operator v1.0 W-PRJ-Δ10, W-PRJ-Δ11). Do not regenerate. ' +
    'Fields: `files` maps every file of the project folder (path relative to the folder) to its bytes in base64, as the rc.2 fixture does. ' +
    '`sdds` lists the committed SDDs in commit order, each {what, path, sha256, review (the work file that committed it), items ([key, decision, by, carried] per item, as v2.0.0 shows the review), relayMaterial (what v2.0.0 exports as its review details, sdd-relay-material/2)}: (a) the minimal Jira schema, (b) the NSC contract teams.contract.json, (c) a rerun of the minimal schema over (a) on the same version, Name reconsidered and rejected (the current SDD). ' +
    '`current` is the path of the current SDD. `draftCounts` maps each unfinished sdd-work/3 draft (its work file path) to {session, slots, decided, undecided} as v2.0.0 lists it. ' +
    'The newer version of the minimal schema is not in the project.',
  sdds,
  current: current.path,
  draftCounts,
  files: filesOf(backend.tree),
};
fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
process.stdout.write(`${path.relative(ROOT, OUT)}: ${Object.keys(doc.files).length} files, ${sdds.length} SDDs, ${Object.keys(draftCounts).length} drafts\n`);
