// Tests for SDD v1.2 project mode (site/project-mode.mjs, prop-005 §1–§4, M3-2 to M3-6) over the vendored EPS
// memory backend. Usage: node src/test/project-mode.mjs   (from the repository root). Writes nothing to disk.
//
// The expectations come from prop-005 and the EPS contract, not from the code under test: the record's inputs and
// relations (§2), the EPS evaluation of what was committed (upToDate, heads, status), the SDD bytes against the
// governed witness minimal/sdd.jsonld, and D1–D6 (§4).

import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { memoryBackend } from '../../vendor/edge-project-store/src/memory-backend.mjs';
import { openProject, loadTree } from '../../vendor/edge-project-store/src/project.mjs';
import { evaluate, parseJson } from '../../vendor/edge-project-store/src/contract.mjs';
import { openProjectMode, createNewProject, workBytes, TOOL_VERSION, WORK_FORMAT, DRAFT_NOT_CONTINUED_TEXT, V30_REVIEW_TEXT, MISMATCH_TEXT, savedReviewView, isV30Review, draftStartText, OTHER_TERM_LIST_TEXT, REOPENED_TEXT, RERUN_TEXT } from '../../site/project-mode.mjs';
import { createSession, EARLIER_SDD_TEXT, DRAFT_V3_TEXT, CONFIRMATION_TEXT, replyToken, thingsHeading } from '../../site/session.mjs';
import { relationRangeFailure } from '../core/accept.mjs';
import { buildSlots } from '../core/skeleton.mjs';
import { indexTerms } from '../core/terms.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p));
const text = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
// v1.0 (M4): the current release reads template v4 and proposal schema v3; the pinned engines (rc.2, v2.0.0) read v3 and v2.
const resourcesAt = (dir, template = 'prompt-template-v3.txt', proposal = 'proposal-v2.schema.json') => ({
  template: text(`${dir}spec/${template}`),
  proposalSchema: JSON.parse(text(`${dir}schemas/${proposal}`)),
  atlassianSchema: JSON.parse(text(`${dir}vendor/atlassian/assets-import-schema-2021_09_15.json`)),
  termList: JSON.parse(text(`${dir}ontology/term-list.json`)),
});
// As the page bundles them (tools/build-site.mjs): the current resources, and the pinned engines' own for replay
// (rc.2's for sdd-work/2, v2.0.0's for sdd-work/3).
const RESOURCES = { ...resourcesAt('', 'prompt-template-v4.txt', 'proposal-v3.schema.json'),
  pinned: { 'sdd-v2.0.0-rc.2': resourcesAt('vendor/sdd-v2.0.0-rc.2/'), 'sdd-v2.0.0': resourcesAt('vendor/sdd-v2.0.0/') } };
const SCHEMA = new Uint8Array(read('fixtures/jira-assets/minimal-organization.json'));
const SCHEMA_V2 = new Uint8Array(read('fixtures/jira-assets/minimal-organization-v2.json'));
const PASTE = text('fixtures/witnesses/minimal/proposal-pasted.txt');
const PASTE_RERUN = text('fixtures/witnesses/minimal/proposal-rerun.txt');
const SDD_WITNESS = read('fixtures/witnesses/minimal/sdd.jsonld');
const AT = '2026-10-27T18:00:00Z'; // the witnesses' masked acceptance time
const KEYS = ['ot:Organization', 'at:Organization/Name', 'at:Organization/Cost Center'];
const ID = 'urn:uuid:00000000-0000-4000-8000-0000000000aa';

const results = [];
async function test(name, fn) {
  try {
    const r = await fn();
    results.push({ name, ok: r === true, why: r === true ? '' : String(r) });
  } catch (e) {
    results.push({ name, ok: false, why: e.stack || String(e) });
  }
}
const all = (...xs) => { for (const x of xs) if (x !== true) return x; return true; };
const expect = (c, m) => (c ? true : m);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameBytes = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

let ids = 0;
const randomId = () => `t${String(++ids).padStart(11, '0')}`;
let clock = Date.parse('2026-11-07T10:00:00Z');
const now = () => new Date((clock += 1000));
const cloneTree = (node) => (node.type === 'dir' ? { ...node, entries: new Map([...node.entries].map(([k, v]) => [k, cloneTree(v)])) } : { ...node });
const removeFrom = (backend) => async (name) => { backend.tree.entries.get('sdd').entries.get('work').entries.delete(name); };

async function newProject(tree) {
  const backend = memoryBackend(tree ? { tree } : {});
  if (!tree) await createNewProject(backend, { id: ID, name: 'M3 test', now });
  return backend;
}
const pm = (backend, extra = {}) => openProjectMode(backend, { now, randomId, removeWork: removeFrom(backend), resources: RESOURCES, ...extra });
const report = async (backend) => evaluate(await loadTree(backend));
const recordOf = async (backend, p) => parseJson(await backend.read(`${p}.record.jsonld`)).value;

/** A first SDD's whole relay, through the session acts, as the page does it. */
function relay(s, paste = PASTE, keys = KEYS) {
  s.act('buildPromptSet', '');
  s.act('checkPaste', paste);
  s.act('setName', 'Aaron');
  s.act('setName', 'Aaron Damiano');
  for (const k of keys) s.act('decide', k, 'accept', AT);
}
const sddOf = (s) => s.op.buildSdd().bytes;

// ---------- M3-2: a first SDD from a source schema ----------
await test('M3-2: the first SDD from a schema in source/ is committed with the §2 record, and EPS reports it up to date', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  const added = await p.addSchema(SCHEMA);
  const r0 = await p.evaluate();
  const c = p.candidates(r0);
  const s = await p.startSession({ input: c[0] });
  relay(s);
  await s.save();
  const bytes = sddOf(s);
  const writes = [];
  const out = await (await pm(backend, { onWrite: (x) => writes.push(x) })).commitSdd(s, { sddBytes: bytes, confirmedHeads: s.doc.basis.heads });
  const rec = await recordOf(backend, out.sdd.path);
  const r = await report(backend);
  const art = r.artifacts.find((a) => a.path === out.sdd.path);
  return all(
    expect(eq(c.map((x) => x.path), [added.path]), `candidates ${JSON.stringify(c)}`),
    expect(sameBytes(bytes, SDD_WITNESS), 'the SDD is not minimal/sdd.jsonld byte for byte (format unchanged, §2)'),
    // SDD-operator W-PRJ-N (v1.1): tool `sdd` 3.1.0 (3.0.0 at v1.0, 2.0.0 from N-4, 1.2.0 before).
    expect(TOOL_VERSION === '3.1.0' && rec.kind === 'sdd' && rec.generation === 'assisted' && eq(rec.producedBy, { responsibility: 'sdd-author', tool: 'sdd', version: '3.1.0' }), `record ${JSON.stringify(rec)}`),
    expect(eq(rec.inputs, [{ role: 'structure', relation: 'dependency', path: added.path, sha256: added.sha256 }]), `inputs ${JSON.stringify(rec.inputs)}`),
    expect(JSON.parse(Buffer.from(bytes).toString()).source.sha256 === rec.inputs[0].sha256, 'SDD source.sha256 ≠ the structure input (§2 cross-check)'),
    expect(r.stages.sdd.status === 'ok' && r.stages.sdd.heads.length === 1, `sdd stage ${JSON.stringify(r.stages.sdd)}`),
    expect(art.upToDate === true && art.inStageCurrent === true, `artifact ${JSON.stringify(art)}`),
    expect(eq(out.superseded, []), 'superseded'),
    expect(writes.length === 3 && writes[2].startsWith('sdd/revisions/'), `progress writes ${JSON.stringify(writes)}`),
  );
});

// ---------- M3-4: resume ----------
await test('M3-4: a session closed mid-way resumes from sdd/work/ with nothing lost, and commits the same SDD', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  s.act('buildPromptSet', '');
  s.act('checkPaste', PASTE);
  s.act('setName', 'Aaron Damiano');
  s.act('decide', KEYS[0], 'accept', AT);
  await s.save();
  // The browser closes. A new page opens the same folder.
  const p2 = await pm(backend);
  const { sessions } = await p2.listSessions();
  const r = await p2.resumeSession(sessions[0].files[0]);
  const before = { prompts: r.op.state.prompts.length, pastes: r.op.state.pastes.length, items: r.op.items().map((i) => [i.key, i.decision?.decision ?? null]) };
  for (const k of KEYS.slice(1)) r.act('decide', k, 'accept', AT);
  await r.save();
  return all(
    expect(sessions.length === 1 && !sessions[0].diverged, `sessions ${JSON.stringify(sessions.map((x) => x.id))}`),
    expect(eq(before, { prompts: 1, pastes: 1, items: [[KEYS[0], 'accept'], [KEYS[1], null], [KEYS[2], null]] }), `restored ${JSON.stringify(before)}`),
    expect(r.op.state.acceptorName === 'Aaron Damiano', 'name'),
    expect(sameBytes(sddOf(r), SDD_WITNESS), 'resumed SDD ≠ uninterrupted SDD'),
  );
});

await test('M3-4: autosaves never overlap; a failed save keeps every decision and the next save writes it', async () => {
  const backend = await newProject();
  let inFlight = 0, maxInFlight = 0, failNext = false;
  const slow = Object.create(backend);
  slow.replace = async (pth, bytes) => {
    inFlight++; maxInFlight = Math.max(maxInFlight, inFlight);
    await new Promise((d) => setTimeout(d, 5));
    inFlight--;
    if (failNext) { failNext = false; throw Object.assign(new Error('locked'), { code: 'EBUSY' }); }
    return backend.replace(pth, bytes);
  };
  const p = await pm(slow);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  s.act('buildPromptSet', '');
  const saves = [s.save(), s.save(), s.save()];
  s.act('checkPaste', PASTE);
  saves.push(s.save());
  await Promise.all(saves);
  failNext = true;
  s.act('setName', 'Aaron Damiano');
  s.act('decide', KEYS[0], 'accept', AT);
  await s.save();
  const failed = s.lastError;
  const onDiskAfterFail = JSON.parse(Buffer.from(await backend.read(`sdd/work/${s.name}`)).toString()).acts.length;
  await s.save();
  const onDisk = JSON.parse(Buffer.from(await backend.read(`sdd/work/${s.name}`)).toString());
  return all(
    expect(maxInFlight === 1, `${maxInFlight} saves overlapped`),
    expect(failed && failed.code === 'EBUSY', `the failure was not reported: ${failed}`),
    expect(s.op.items().find((i) => i.key === KEYS[0]).decision?.decision === 'accept', 'the decision was lost from memory'),
    expect(onDiskAfterFail < onDisk.acts.length && s.lastError === null, 'the next save did not write the kept decision'),
    expect(eq(onDisk.acts.at(-1), ['decide', KEYS[0], 'accept', AT]), `last act ${JSON.stringify(onDisk.acts.at(-1))}`),
  );
});

// ---------- M3-3: rerun, previous SDD as history (EX-19), never dependency (EX-20) ----------
await test('M3-3: a rerun commits an SDD citing the previous one as history; it is up to date; unchanged acceptances are carried', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s1 = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s1);
  const first = await p.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  const v2 = await p.addSchema(SCHEMA_V2);
  const r1 = await p.evaluate();
  const prev = p.currentSdd(r1);
  const s2 = await p.startSession({ input: { path: v2.path }, previous: prev });
  s2.act('buildPromptSet', '');
  s2.act('checkPaste', PASTE_RERUN);
  s2.act('setName', 'Aaron Damiano');
  s2.act('decide', 'at:Organization/Cost Center', 'accept', AT);
  const second = await p.commitSdd(s2, { sddBytes: sddOf(s2), confirmedHeads: s2.doc.basis.heads });
  const rec = await recordOf(backend, second.sdd.path);
  const r = await report(backend);
  const art = r.artifacts.find((a) => a.path === second.sdd.path);
  const sdd2 = JSON.parse(Buffer.from(await backend.read(second.sdd.path)).toString());
  const sdd1 = JSON.parse(Buffer.from(await backend.read(first.sdd.path)).toString());
  const carried = ['ot:Organization', 'at:Organization/Name'].every((k) => eq(sdd2.mappings.find((m) => m.key === k), sdd1.mappings.find((m) => m.key === k)));
  return all(
    expect(eq(prev, { path: first.sdd.path, sha256: first.sdd.sha256 }), `previous ${JSON.stringify(prev)}`),
    expect(eq(rec.inputs.map((i) => [i.role, i.relation, i.path]), [['previous', 'history', first.sdd.path], ['structure', 'dependency', v2.path]]), `inputs ${JSON.stringify(rec.inputs)}`),
    expect(art.upToDate === true && art.historyVerified === true && art.inStageCurrent === true, `artifact ${JSON.stringify(art)}`),
    expect(carried, 'unchanged acceptances not carried byte for byte (R-S17)'),
    expect(eq(s2.op.state.plan, JSON.parse(text('fixtures/witnesses/minimal/rerun-plan.jsonld'))), `plan ${JSON.stringify(s2.op.state.plan)} ≠ the W-CS7-N plan`),
  );
});

await test('M3-3 (EX-20 regression): with a superseded input, history keeps a rerun SDD up to date where dependency would not; SDD writes history', async () => {
  // The contract side, with normalized inputs (the case where the previous SDD's own input is superseded): a
  // normalizer commits v1 then v2; SDD 1 is built on v1; SDD 2 on v2 cites SDD 1. As history it is up to date; as a
  // dependency it inherits SDD 1's staleness (UPSTREAM-OUT-OF-DATE). Then SDD's own commit is shown to write history.
  const run = async (relation) => {
    const backend = await newProject();
    const norm = await openProject(backend, { tool: 'normalizer-test', version: '0', responsibilities: ['normalizer'], now });
    const sdd = await openProject(backend, { tool: 'sdd', version: '1.2.0', responsibilities: ['sdd-author'], now });
    const n1 = (await norm.commit('normalized', { artifacts: [{ kind: 'normalized', ext: 'json', bytes: SCHEMA, generation: 'deterministic', inputs: [] }] })).artifacts[0];
    const a1 = (await sdd.commit('sdd', { artifacts: [{ kind: 'sdd', ext: 'jsonld', bytes: SDD_WITNESS, generation: 'assisted', inputs: [{ role: 'structure', relation: 'dependency', path: n1.path }] }] })).artifacts[0];
    const n2 = (await norm.commit('normalized', { artifacts: [{ kind: 'normalized', ext: 'json', bytes: SCHEMA_V2, generation: 'deterministic', inputs: [] }] })).artifacts[0];
    const a2 = (await sdd.commit('sdd', { artifacts: [{ kind: 'sdd', ext: 'jsonld', bytes: new Uint8Array([...SDD_WITNESS, 10]), generation: 'assisted', inputs: [{ role: 'previous', relation, path: a1.path }, { role: 'structure', relation: 'dependency', path: n2.path }] }] })).artifacts[0];
    return (await report(backend)).artifacts.find((a) => a.path === a2.path);
  };
  const asHistory = await run('history');
  const asDependency = await run('dependency');
  return all(
    expect(asHistory.upToDate === true, `history: ${JSON.stringify(asHistory)}`),
    expect(asDependency.upToDate === false && asDependency.staleBecause.some((x) => x.code === 'UPSTREAM-OUT-OF-DATE'), `dependency: ${JSON.stringify(asDependency)}`),
  );
});

await test('M3-3: SDD never records a dependency on an earlier SDD (every sdd/ input it writes is history)', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  for (const [schema, paste, keys] of [[null, PASTE, KEYS], [SCHEMA_V2, PASTE_RERUN, ['at:Organization/Cost Center']]]) {
    if (schema) await p.addSchema(schema);
    const r = await p.evaluate();
    const s = await p.startSession({ input: p.candidates(r)[0], previous: p.currentSdd(r) });
    relay(s, paste, keys);
    await p.commitSdd(s, { sddBytes: sddOf(s), confirmedHeads: s.doc.basis.heads });
  }
  const r = await report(backend);
  const recs = await Promise.all(r.artifacts.filter((a) => a.stage === 'sdd').map((a) => recordOf(backend, a.path)));
  const bad = recs.flatMap((x) => x.inputs).filter((i) => i.path?.startsWith('sdd/') && i.relation !== 'history');
  return all(expect(recs.length === 2, `${recs.length} SDDs`), expect(bad.length === 0, `dependency on an SDD: ${JSON.stringify(bad)}`));
});

// ---------- M3-5: D1–D6 ----------
await test('M3-5 D1: a newer schema in source/ is detected for a session started on the older one', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  const v2 = await p.addSchema(SCHEMA_V2);
  const f = p.staleness(s.doc, await p.evaluate());
  return expect(f.length === 1 && f[0].code === 'D1-NEWER-INPUT' && eq(f[0].newer, [v2.path]), `findings ${JSON.stringify(f)}`);
});

await test('M3-5 D2: a newer SDD head blocks the commit until the person confirms it; nothing is written before', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const r0 = await p.evaluate();
  const mine = await p.startSession({ input: p.candidates(r0)[0] });
  const theirs = await p.startSession({ input: p.candidates(r0)[0] });
  relay(theirs);
  relay(mine);
  await p.commitSdd(theirs, { sddBytes: sddOf(theirs), confirmedHeads: theirs.doc.basis.heads });
  const sddFilesBefore = (await backend.list('sdd')).length;
  let refused = null;
  try { await p.commitSdd(mine, { sddBytes: sddOf(mine), confirmedHeads: mine.doc.basis.heads }); } catch (e) { refused = e; }
  const sddFilesAfterRefusal = (await backend.list('sdd')).length;
  const staleness = p.staleness(mine.doc, await p.evaluate());
  const confirmed = await p.commitSdd(mine, { sddBytes: sddOf(mine), confirmedHeads: refused.detail.now });
  const r = await report(backend);
  return all(
    expect(refused?.code === 'D2-HEADS-MOVED', `not refused: ${refused}`),
    expect(sddFilesAfterRefusal === sddFilesBefore, 'the refused commit wrote files'),
    expect(staleness.some((x) => x.code === 'D2-HEADS-MOVED'), `staleness ${JSON.stringify(staleness)}`),
    expect(r.stages.sdd.status === 'ok' && r.stages.sdd.current[0] === confirmed.sdd.path && eq(confirmed.superseded, []), `after confirming ${JSON.stringify(r.stages.sdd)}`),
  );
});

// The window around a commit (prop-005 §4). In this project sdd/revisions does not exist before the first commit, so
// SDD's own pre-check does not list it: the first listing is EPS's `before` (R-W5) and the second its final recheck.
async function racingCommit(atListing) {
  const backend = await newProject();
  const setup = await pm(backend);
  await setup.addSchema(SCHEMA);
  const r0 = await setup.evaluate();
  const mine = await setup.startSession({ input: setup.candidates(r0)[0] });
  const theirs = await setup.startSession({ input: setup.candidates(r0)[0] });
  relay(mine); relay(theirs);
  let armed = false, seen = 0, theirCommit = null;
  const racing = Object.create(backend);
  racing.list = async (pth) => {
    if (armed && pth === 'sdd/revisions' && ++seen === atListing) { armed = false; theirCommit = await setup.commitSdd(theirs, { sddBytes: sddOf(theirs), confirmedHeads: theirs.doc.basis.heads }); }
    return backend.list(pth);
  };
  const p = await pm(racing);
  armed = true;
  let out = null, error = null;
  try { out = await p.commitSdd(mine, { sddBytes: sddOf(mine), confirmedHeads: mine.doc.basis.heads }); } catch (e) { error = e; }
  return { out, error, theirCommit, after: await report(backend) };
}
// Before EPS module v0.2.0 this head was superseded and only reported afterwards. With expectedHeads (registrar's
// decision, 2026-11-07) EPS writes nothing, and SDD asks the person again, naming it.
await test('M3-5 D2 window: a head that arrives after the check by SDD but before EPS starts writing is refused (expectedHeads); nothing is written and the confirmation names it', async () => {
  const { out, error, theirCommit, after } = await racingCommit(1);
  const theirs = theirCommit.revision.split('-').at(-1).replace('.jsonld', '');
  const mine = after.artifacts.filter((a) => a.stage === 'sdd' && a.path !== theirCommit.sdd.path);
  return all(
    expect(out === null && error?.code === 'D2-HEADS-MOVED', `got ${error?.code ?? JSON.stringify(out)}`),
    expect(eq(error?.detail?.now, [theirs]) && eq(error?.detail?.current, [theirCommit.sdd.path]), `detail ${JSON.stringify(error?.detail)}`),
    expect(mine.length === 0 && after.diagnostics.length === 0, `written: ${JSON.stringify({ mine, diagnostics: after.diagnostics })}`),
    expect(eq(after.stages.sdd.heads, [theirCommit.revision]) && after.stages.sdd.status === 'ok', `heads ${JSON.stringify(after.stages.sdd)}`),
  );
});
await test('M3-6: Keep this SDD is refused (HEADS-CHANGED) when the heads the person chose among have changed', async () => {
  const pc1 = await newProject();
  const p1 = await pm(pc1);
  await p1.addSchema(SCHEMA);
  const pc2 = memoryBackend({ tree: cloneTree(pc1.tree) });
  const p2 = await pm(pc2);
  const s1 = await p1.startSession({ input: p1.candidates(await p1.evaluate())[0] });
  const s2 = await p2.startSession({ input: p2.candidates(await p2.evaluate())[0] });
  relay(s1); relay(s2, PASTE, KEYS.slice(0, 2));
  const c1 = await p1.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  await p2.commitSdd(s2, { sddBytes: sddOf(s2), confirmedHeads: s2.doc.basis.heads });
  for (const [name, node] of pc2.tree.entries.get('sdd').entries) if (name !== 'revisions' && name !== 'work') pc1.tree.entries.get('sdd').entries.set(name, node);
  for (const [name, node] of pc2.tree.entries.get('sdd').entries.get('revisions').entries) pc1.tree.entries.get('sdd').entries.get('revisions').entries.set(name, node);
  const r = await p1.evaluate();
  const revisionsBefore = (await pc1.list('sdd/revisions')).length;
  let refused = null;
  // The person saw only PC 1's head (the page was read before PC 2's save arrived).
  try { await p1.mergeChoice(c1.sdd.path, [c1.revision]); } catch (e) { refused = e.code; }
  const ok = await p1.mergeChoice(c1.sdd.path, r.stages.sdd.heads);
  return all(
    expect(r.stages.sdd.status === 'conflicted' && refused === 'HEADS-CHANGED', `status ${r.stages.sdd.status}, got ${refused}`),
    expect((await pc1.list('sdd/revisions')).length === revisionsBefore + 1 && ok.revision, 'the refused merge wrote a revision, or the confirmed one did not'),
  );
});
await test('M3-5 D2 window: a head that arrives while EPS is writing is refused (R-W5 STAGE-CHANGED), and theirs stays current', async () => {
  const { error, theirCommit, after } = await racingCommit(2);
  return all(expect(error?.code === 'STAGE-CHANGED', `got ${error?.code ?? 'no error'}`),
    expect(eq(after.stages.sdd.heads, [theirCommit.revision]) && after.stages.sdd.status === 'ok', `heads ${JSON.stringify(after.stages.sdd)}`));
});

await test('M3-5 D3: another page saving the same session stops autosave; this page never overwrites; it can save as a new session', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  const other = await (await pm(backend)).resumeSession((await p.listSessions()).sessions[0].files[0]);
  other.act('buildPromptSet', '');
  await other.save();
  const theirs = await backend.read(`sdd/work/${s.name}`);
  s.act('buildPromptSet', '');
  await s.save();
  const stopped = s.stopped;
  const still = await backend.read(`sdd/work/${s.name}`);
  const fork = s.forkAsNew();
  await fork.save();
  const { sessions } = await p.listSessions();
  return all(
    expect(stopped?.code === 'WORK-CHANGED', `not detected: ${stopped}`),
    expect(sameBytes(still, theirs), 'the other page\'s save was overwritten'),
    expect(fork.lastError === null && sessions.length === 2, `fork: ${fork.lastError}, ${sessions.length} sessions`),
  );
});

await test('M3-5 D4: a OneDrive conflict copy of a session is shown as one diverged session; nothing is merged', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  s.act('buildPromptSet', ''); await s.save();
  const original = await backend.read(`sdd/work/${s.name}`);
  const copy = JSON.parse(Buffer.from(original).toString());
  copy.acts.push(['setName', 'Someone on PC 2']);
  await backend.replace(`sdd/work/${s.name.replace('.json', '-PC2.json')}`, workBytes(copy));
  const { sessions } = await p.listSessions();
  return all(
    expect(sessions.length === 1 && sessions[0].diverged && sessions[0].files.length === 2, `sessions ${JSON.stringify(sessions.map((x) => [x.id, x.files.map((f) => f.name)]))}`),
    expect(sessions[0].files.some((f) => f.copy) && sessions[0].files.some((f) => !f.copy), 'the copy is not labelled'),
    expect(sameBytes(await backend.read(`sdd/work/${s.name}`), original), 'the original was changed'),
  );
});

await test('M3-5 D5: a session started under another term list or tool version is detected', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  const doc = { ...s.doc, basis: { ...s.doc.basis, termsSha256: '0'.repeat(64), version: '1.1.0' } };
  const f = p.staleness(doc, await p.evaluate());
  return expect(f.length === 1 && f[0].code === 'D5-TOOL-CHANGED', `findings ${JSON.stringify(f)}`);
});

await test('M3-5 D6: a session file that cannot be read (offline) is listed as unreadable, not lost or fatal', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  const offline = Object.create(backend);
  offline.read = async (pth) => { if (pth === `sdd/work/${s.name}`) throw Object.assign(new Error('offline'), { name: 'NotReadableError' }); return backend.read(pth); };
  const { sessions, unreadable } = await (await pm(offline)).listSessions();
  return expect(sessions.length === 0 && eq(unreadable, [{ name: s.name, error: 'NotReadableError' }]), `got ${JSON.stringify({ sessions, unreadable })}`);
});

// ---------- M3-6: a fork from two PCs ----------
await test('M3-6: two PCs committing from the same head make the stage conflicted; a person chooses one and the stage is ok', async () => {
  const pc1 = await newProject();
  const p1 = await pm(pc1);
  await p1.addSchema(SCHEMA);
  const pc2 = memoryBackend({ tree: cloneTree(pc1.tree) }); // the same folder on another PC
  const p2 = await pm(pc2);
  const s1 = await p1.startSession({ input: p1.candidates(await p1.evaluate())[0] });
  const s2 = await p2.startSession({ input: p2.candidates(await p2.evaluate())[0] });
  relay(s1); relay(s2, PASTE, KEYS.slice(0, 2));
  const c1 = await p1.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  const c2 = await p2.commitSdd(s2, { sddBytes: sddOf(s2), confirmedHeads: s2.doc.basis.heads });
  // Synchronization: PC 2's new files arrive on PC 1.
  for (const [name, node] of pc2.tree.entries.get('sdd').entries) if (name !== 'revisions' && name !== 'work') pc1.tree.entries.get('sdd').entries.set(name, node);
  for (const [name, node] of pc2.tree.entries.get('sdd').entries.get('revisions').entries) pc1.tree.entries.get('sdd').entries.get('revisions').entries.set(name, node);
  const r = await p1.evaluate();
  const s3 = await p1.startSession({ input: p1.candidates(r)[0] });
  relay(s3);
  let refused = null;
  try { await p1.commitSdd(s3, { sddBytes: sddOf(s3), confirmedHeads: s3.doc.basis.heads }); } catch (e) { refused = e; }
  const merged = await p1.mergeChoice(c2.sdd.path);
  const after = await p1.evaluate();
  // The SDD not chosen stays on disk, unchanged and auditable: its bytes, its record, and the merge revision naming
  // both heads as parents (EPS R-W1 never deletes or overwrites a committed file; R-W3).
  const unchosen = await pc1.read(c1.sdd.path);
  const unchosenRecord = await pc1.read(`${c1.sdd.path}.record.jsonld`);
  const mergeRev = parseJson(await pc1.read(merged.revision)).value;
  const unchosenArt = after.artifacts.find((a) => a.path === c1.sdd.path);
  return all(
    expect(unchosen && sameBytes(unchosen, sddOf(s1)), 'the SDD not chosen is gone or changed'),
    expect(unchosenRecord !== null && unchosenArt?.inStageCurrent === false, `the SDD not chosen: record ${unchosenRecord !== null}, artifact ${JSON.stringify(unchosenArt)}`),
    expect(mergeRev.parents.length === 2 && mergeRev.parents.every((h) => r.stages.sdd.heads.some((x) => x.includes(h))), `merge parents ${JSON.stringify(mergeRev.parents)}`),
    expect(r.stages.sdd.status === 'conflicted' && r.stages.sdd.heads.length === 2, `before ${JSON.stringify(r.stages.sdd)}`),
    expect(p1.currentSdd(r) === null, 'a conflicted stage must not offer one previous SDD'),
    expect(refused?.code === 'REFUSED-CONFLICTED', `commit on a conflicted stage: ${refused?.code}`),
    expect(after.stages.sdd.status === 'ok' && eq(after.stages.sdd.current, [c2.sdd.path]) && c1.sdd.path !== c2.sdd.path, `after ${JSON.stringify(after.stages.sdd)}`),
  );
});

// ---------- M3-2, M3-4: an interrupted commit ----------
for (const [writes, code] of [[1, 'W-UNREGISTERED'], [2, 'W-UNCOMMITTED']]) {
  await test(`M3-2/M3-4: a commit interrupted after write ${writes} of 3 makes nothing current, keeps the session unfinished, and a retry commits the same SDD bytes`, async () => {
    const hooks = {};
    const backend = memoryBackend({ hooks });
    await createNewProject(backend, { id: ID, name: 'M3 test', now });
    const p = await pm(backend);
    await p.addSchema(SCHEMA);
    const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
    relay(s);
    await s.save();
    let n = 0; // the browser closing: every create after the first `writes` of the commit fails
    hooks.beforeCreate = (path) => { if (!path.startsWith('sdd/work/') && ++n > writes) throw Object.assign(new Error('interrupted'), { code: 'INTERRUPTED' }); };
    let failed = null;
    try { await p.commitSdd(s, { sddBytes: sddOf(s), confirmedHeads: s.doc.basis.heads }); } catch (e) { failed = e; }
    hooks.beforeCreate = undefined;
    const mid = await report(backend);
    const midSession = (await (await pm(backend)).listSessions()).sessions;
    const out = await p.commitSdd(s, { sddBytes: sddOf(s), confirmedHeads: s.doc.basis.heads });
    const r = await report(backend);
    const art = r.artifacts.find((a) => a.path === out.sdd.path);
    return all(
      expect(failed !== null, 'the interrupted commit did not fail'),
      expect(mid.stages.sdd.heads.length === 0 && mid.stages.sdd.current.length === 0, `after the interruption ${JSON.stringify(mid.stages.sdd)}`),
      expect(mid.diagnostics.some((d) => d.code === code && d.path.startsWith('sdd/sdd-')), `diagnostics ${JSON.stringify(mid.diagnostics)}`),
      expect(midSession.length === 1 && midSession[0].status !== 'committed', `session ${JSON.stringify(midSession.map((x) => x.status))}`),
      expect(r.stages.sdd.status === 'ok' && art?.upToDate === true && art.inStageCurrent === true, `after the retry ${JSON.stringify(r.stages.sdd)}`),
      expect(sameBytes(await backend.read(out.sdd.path), SDD_WITNESS), 'the retried SDD is not minimal/sdd.jsonld'),
      // The leftover from the interruption is never current; it stays reported (EPS's own retry would reuse it only at
      // the same name, and the SDD's name carries the commit time). A person may delete it (EPS §11's table).
      expect(r.diagnostics.length === 1 && r.diagnostics[0].code === code && r.diagnostics[0].path !== out.sdd.path && !r.stages.sdd.current.includes(r.diagnostics[0].path), `after the retry ${JSON.stringify(r.diagnostics)}`),
    );
  });
}

// ---------- §3.1: relay material and removal ----------
await test('§3.1: a committed session is kept until removed; its relay material can be exported first; removal deletes it and nothing but a session file', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s);
  await p.commitSdd(s, { sddBytes: sddOf(s), confirmedHeads: s.doc.basis.heads });
  const listed = (await p.listSessions()).sessions;
  const material = p.relayMaterial(s);
  const refusedNames = [];
  for (const bad of ['../edge-project.jsonld', `../${s.doc.committed.sdd.split('/').at(-1)}`, 'notes.txt', `${s.name}/x`, 'session-abcdefghijkl/../../edge-project.json', 'session-abcdefghijkl\\..\\x.json']) {
    try { await p.removeSession(bad); } catch (e) { if (e.code === 'BAD-ARGUMENT') refusedNames.push(bad); }
  }
  await p.removeSession(s.name);
  const after = (await p.listSessions()).sessions;
  return all(
    expect(listed.length === 1 && listed[0].status === 'committed', `kept ${JSON.stringify(listed.map((x) => x.status))}`),
    expect(material.prompts.length === 1 && material.prompts[0].text === text('fixtures/witnesses/minimal/prompt.txt'), 'prompt text not exported exactly'),
    expect(material.replies.length === 1 && material.replies[0] === PASTE && material.checkReports[0].status === 'validated', 'reply or report not exported'),
    expect(after.length === 0, 'not removed'),
    expect(refusedNames.length === 6, `removal accepted a name that is not a session file: refused only ${JSON.stringify(refusedNames)}`),
  );
});

// ---------- prop-006: the listings, opening an SDD read-only, duplicate work files, Q1 ----------
const hashTree = (node, pre = '', out = {}) => {
  for (const [n, c] of [...node.entries].sort()) {
    const q = pre ? `${pre}/${n}` : n;
    if (c.type === 'dir') { out[`${q}/`] = 'dir'; hashTree(c, q, out); } else out[q] = createHash('sha256').update(c.bytes).digest('hex');
  }
  return out;
};
const treeFrom = (files) => {
  const root = { type: 'dir', entries: new Map() };
  for (const [p, b64] of Object.entries(files)) {
    const parts = p.split('/');
    let dir = root;
    for (const x of parts.slice(0, -1)) { if (!dir.entries.has(x)) dir.entries.set(x, { type: 'dir', entries: new Map() }); dir = dir.entries.get(x); }
    dir.entries.set(parts.at(-1), { type: 'file', bytes: new Uint8Array(Buffer.from(b64, 'base64')) });
  }
  return root;
};
/** A project with a first SDD (3 accepted), a rerun on v2 (current), and an unfinished draft on v2 with one decision. */
async function projectWithHistory() {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s1 = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s1);
  const first = await p.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  const v2 = await p.addSchema(SCHEMA_V2);
  const s2 = await p.startSession({ input: { path: v2.path }, previous: p.currentSdd(await p.evaluate()) });
  relay(s2, PASTE_RERUN, ['at:Organization/Cost Center']);
  const second = await p.commitSdd(s2, { sddBytes: sddOf(s2), confirmedHeads: s2.doc.basis.heads });
  const s3 = await p.startSession({ input: { path: s1.doc.basis.structure.path } }); // on the older schema: D1
  s3.act('buildPromptSet', ''); s3.act('checkPaste', PASTE); s3.act('setName', 'Aaron Damiano'); s3.act('decide', KEYS[0], 'accept', AT);
  await s3.save();
  return { backend, p, s1, s2, s3, first, second, v2 };
}

await test('prop-006 listings: schemas by name and version, SDDs current and earlier with their schema, drafts with undecided counts', async () => {
  const { p, s3, first, second, v2 } = await projectWithHistory();
  const r = await p.evaluate();
  const schemas = await p.listSchemas(r);
  const { sdds, conflicted } = await p.listSdds(r);
  const { drafts } = await p.listDrafts(r);
  return all(
    expect(eq(schemas.map((x) => [x.name, x.version, x.path === v2.path]), [['Minimal Organization', 2, true], ['Minimal Organization', 1, false]]), `schemas ${JSON.stringify(schemas.map((x) => [x.name, x.version, x.path]))}`),
    expect(schemas.every((x) => x.newest === v2.path && /^2026-11-07T\d\d:\d\d:\d\dZ$/.test(x.addedAt)), `newest/addedAt ${JSON.stringify(schemas)}`),
    expect(!conflicted && eq(sdds.map((x) => [x.path, x.current, x.schema?.version, x.name]), [[second.sdd.path, true, 2, 'Minimal Organization'], [first.sdd.path, false, 1, 'Minimal Organization']]), `sdds ${JSON.stringify(sdds)}`),
    expect(eq(sdds[0].acceptors, ['Aaron Damiano']), `acceptors ${JSON.stringify(sdds[0].acceptors)}`),
    expect(drafts.length === 1 && drafts[0].id === s3.doc.session && eq([drafts[0].slots, drafts[0].decided, drafts[0].undecided], [3, 1, 2]) && drafts[0].error === null && drafts[0].findings.some((f) => f.code === 'D1-NEWER-INPUT'), `drafts ${JSON.stringify(drafts.map((d) => [d.id, d.slots, d.decided, d.undecided, d.error]))}`),
  );
});

await test('prop-006 added check 1: listing and opening an SDD write nothing (every file\'s sha256 before = after)', async () => {
  const { backend, p, first, second } = await projectWithHistory();
  let writes = 0;
  const watched = Object.create(backend);
  watched.create = (...a) => { writes++; return backend.create(...a); };
  watched.replace = (...a) => { writes++; return backend.replace(...a); };
  const before = hashTree(backend.tree);
  const q = await pm(watched);
  const r = await q.evaluate();
  await q.listSchemas(r); await q.listSdds(r); await q.listDrafts(r);
  const o1 = await q.openSdd(second.sdd.path, r);
  const o2 = await q.openSdd(first.sdd.path, r);
  const after = hashTree(backend.tree);
  return all(
    expect(o1.review && o2.review, 'a review was not found'),
    expect(writes === 0, `${writes} write(s)`),
    expect(eq(after, before), `changed: ${JSON.stringify(Object.keys(after).filter((k) => after[k] !== before[k]).concat(Object.keys(before).filter((k) => !(k in after))))}`),
  );
});

await test('prop-006 §2: an opened SDD shows the review whose replay rebuilds it byte for byte, with every item and its decision', async () => {
  const { p, s2, second } = await projectWithHistory();
  const o = await p.openSdd(second.sdd.path, await p.evaluate());
  const items = o.review.op.items().map((i) => [i.key, i.decision?.decision ?? null, i.decision?.carried ?? null]);
  return all(
    expect(o.review.file.name === s2.name && o.copies === 0 && o.found === 1 && !o.mismatch, `review ${JSON.stringify({ name: o.review?.file.name, copies: o.copies, found: o.found })}`),
    expect(eq(items, [[KEYS[0], 'accept', true], [KEYS[1], 'accept', true], [KEYS[2], 'accept', false]]), `items ${JSON.stringify(items)}`),
    expect(o.review.op.state.prompts.length === 1 && o.review.op.state.pastes.length === 1 && o.review.op.state.reports[0].report.status === 'validated', 'prompts, replies, reports'),
  );
});

await test('prop-006 added check 2: duplicate work files (two that rebuild: the earliest saved, with the count; one that does not: never shown; none: the SDD-only view)', async () => {
  const { backend, p, s1, first } = await projectWithHistory();
  const work = backend.tree.entries.get('sdd').entries.get('work').entries;
  const original = JSON.parse(Buffer.from(work.get(s1.name).bytes).toString());
  // A copy OneDrive made on another PC, saved later: the same acts, so it rebuilds the SDD too.
  const later = { ...original, savedAt: '2099-01-01T00:00:00Z' };
  work.set(s1.name.replace('.json', '-PC2.json'), { type: 'file', bytes: workBytes(later) });
  // A copy whose acts differ (a decision changed): it names this SDD but does not rebuild it.
  const other = JSON.parse(JSON.stringify(original));
  const at = other.acts.findIndex((a) => a[0] === 'decide' && a[1] === KEYS[2]);
  other.acts[at] = ['decide', KEYS[2], 'reject', AT];
  work.set(s1.name.replace('.json', '-PC3.json'), { type: 'file', bytes: workBytes(other) });
  const r = await p.evaluate();
  const two = await p.openSdd(first.sdd.path, r);
  const twice = await p.openSdd(first.sdd.path, r);
  // Only the copy that does not rebuild it is left.
  work.delete(s1.name); work.delete(s1.name.replace('.json', '-PC2.json'));
  const mismatch = await p.openSdd(first.sdd.path, r);
  work.delete(s1.name.replace('.json', '-PC3.json'));
  const none = await p.openSdd(first.sdd.path, r);
  return all(
    expect(two.review?.file.name === s1.name && two.copies === 1 && two.found === 3, `two ${JSON.stringify({ name: two.review?.file.name, copies: two.copies, found: two.found })}`),
    expect(twice.review?.file.name === two.review.file.name, 'two opens showed different reviews'),
    expect(mismatch.review === null && mismatch.mismatch && mismatch.found === 1, `mismatch ${JSON.stringify({ review: !!mismatch.review, mismatch: mismatch.mismatch, found: mismatch.found })}`),
    expect(none.review === null && !none.mismatch && none.found === 0 && none.sdd.mappings.length === 3, `none ${JSON.stringify({ review: !!none.review, found: none.found })}`),
  );
});

await test('prop-006 Q3 condition 1: a project written by the M3 build still shows its review (pinned replay, src/test/fixtures/m3-build-project.json)', async () => {
  const frozen = JSON.parse(text('src/test/fixtures/m3-build-project.json'));
  const backend = memoryBackend({ tree: treeFrom(frozen.files) });
  const p = await pm(backend);
  const r = await p.evaluate();
  const o = await p.openSdd(frozen.sdd, r);
  const items = o.review?.op.items().map((i) => [i.key, i.decision?.decision ?? null]);
  return all(
    expect(r.stages.sdd.status === 'ok', `stage ${JSON.stringify(r.stages.sdd)}`),
    expect(o.review !== null && o.found === 1 && o.copies === 0, `review ${JSON.stringify({ found: o.found, mismatch: o.mismatch })}`),
    expect(eq(items, [[KEYS[0], 'accept'], [KEYS[1], 'accept'], [KEYS[2], 'reject']]), `items ${JSON.stringify(items)}`),
  );
});

await test('prop-007 N-2 (v1.0: sdd-work/4): new sessions are sdd-work/4 and commit sddVersion 4; a sdd-work/1 draft is listed, replayed by v1.2.0 (pinned) and never resumed', async () => {
  const frozen = JSON.parse(text('src/test/fixtures/m3-build-project.json'));
  const W1 = 'sdd/work/session-m3build00001.json';
  const doc = JSON.parse(Buffer.from(frozen.files[W1], 'base64').toString('utf8'));
  // The M3 build's committed session, made a draft (another session id), so that it is unfinished work of sdd-work/1.
  const draft = { ...doc, session: 'm3draft00001', status: 'active', committed: null };
  const files = { ...frozen.files, 'sdd/work/session-m3draft00001.json': Buffer.from(JSON.stringify(draft, null, 2) + '\n').toString('base64') };
  const backend = memoryBackend({ tree: treeFrom(files) });
  const p = await pm(backend);
  const r = await p.evaluate();
  const { drafts } = await p.listDrafts(r);
  const d = drafts.find((x) => x.id === 'm3draft00001');
  let refused = null;
  const file = (await p.listSessions()).sessions.find((s) => s.id === 'm3draft00001').files[0];
  try { await p.resumeSession(file); } catch (e) { refused = e.code; }
  // A new session on the same schema: sdd-work/4 (v1.0), and the SDD it commits is version 4.
  const s = await p.startSession({ input: { path: doc.basis.structure.path } });
  relay(s);
  const sdd = JSON.parse(Buffer.from(sddOf(s)).toString('utf8'));
  return all(
    expect(d && d.error === null && d.slots === 3 && d.decided === 3 && d.resumable === false, `draft ${JSON.stringify(d && { slots: d.slots, decided: d.decided, error: d.error, resumable: d.resumable })}`),
    expect(refused === 'EARLIER-FORMAT', `resume: ${refused}`),
    expect(s.doc.format === 'sdd-work/4' && WORK_FORMAT === 'sdd-work/4' && sdd.sddVersion === 4, `format ${s.doc.format}, sddVersion ${sdd.sddVersion}`),
    expect(sameBytes(sddOf(s), Buffer.from(SDD_WITNESS)), 'the committed SDD is minimal/sdd.jsonld (at masked)'),
  );
});

await test('prop-006 Q1, rc.3 UX review: New SDD from an SDD is a rerun on the newest version of its schema; from that same version it starts too, every mapping carried', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s1 = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s1);
  const first = await p.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  const e1 = (await p.listSdds(await p.evaluate())).sdds[0];
  const same = await p.newSddFrom(e1);
  const sameItems = same.op.items();
  const v2 = await p.addSchema(SCHEMA_V2);
  const e2 = (await p.listSdds(await p.evaluate())).sdds[0];
  const d = await p.newSddFrom(e2);
  return all(
    expect(e1.path === first.sdd.path && p.rerunTarget(e1) === e1.schema.path, `same schema: target ${p.rerunTarget(e1)}`),
    expect(same.doc.basis.structure.path === e1.schema.path && same.doc.basis.previous.path === first.sdd.path && sameItems.length > 0 && sameItems.every((it) => it.decision?.carried && it.canReconsider), 'from the same version: every mapping carried, each can be reconsidered'),
    expect(p.rerunTarget(e2) === v2.path, `newer schema: target ${p.rerunTarget(e2)}`),
    expect(d.doc.basis.structure.path === v2.path && d.doc.basis.previous.path === first.sdd.path && eq(d.op.state.plan.changed, ['at:Organization/Cost Center']), `draft ${JSON.stringify(d.doc.basis)}`),
  );
});

await test('rc.3 UX review, CV-O4: an SDD whose schema file was removed from the project (outside the page) has no target and New SDD from this is refused; Add schema of the same bytes again -> it starts there, every mapping carried (W-PRJ-Δ14)', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  const added = await p.addSchema(SCHEMA);
  const s1 = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s1);
  await p.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  // Outside the page: the schema's file (and its record) deleted from the folder.
  const schemaPath = added.path ?? s1.doc.basis.structure.path;
  const segs = schemaPath.split('/');
  const dir = segs.slice(0, -1).reduce((n, k) => n.entries.get(k), backend.tree);
  const removed = [...dir.entries.keys()].filter((k) => k.startsWith(segs.at(-1)));
  for (const k of removed) dir.entries.delete(k);
  const p2 = await pm(backend);
  const r = await p2.evaluate();
  const e = (await p2.listSdds(r)).sdds[0];
  let code = null;
  try { await p2.newSddFrom(e); code = 'started'; } catch (x) { code = x.code; }
  // W-PRJ-Δ14: Add schema again (a new file, the same bytes) -> a version of the SDD's schema is in the project again.
  const again = await p2.addSchema(SCHEMA);
  const e2 = (await p2.listSdds(await p2.evaluate())).sdds[0];
  const d = await p2.newSddFrom(e2);
  return all(
    expect(removed.length > 0, `nothing removed at ${schemaPath}`),
    expect(e && p2.rerunTarget(e) === null, `target ${e && p2.rerunTarget(e)}; schema ${JSON.stringify(e?.schema)}`),
    expect(code === 'NOTHING-TO-RERUN', `newSddFrom: ${code}`),
    expect(p2.rerunTarget(e2) === again.path && e2.schema.sha256 === e2.schema.newestSha256, `after Add schema: ${JSON.stringify(e2.schema)} (added ${again.path})`),
    expect(d.doc.basis.structure.path === again.path && d.op.items().every((it) => it.decision?.carried), 'the draft is on the re-added schema, every mapping carried'),
  );
});

await test('prop-006: a conflicted stage lists each head\'s SDD (EPS gives no current list for a conflict); discard and remove act only on their own files', async () => {
  const pc1 = await newProject();
  const p1 = await pm(pc1);
  await p1.addSchema(SCHEMA);
  const pc2 = memoryBackend({ tree: cloneTree(pc1.tree) });
  const p2 = await pm(pc2);
  const s1 = await p1.startSession({ input: p1.candidates(await p1.evaluate())[0] });
  const s2 = await p2.startSession({ input: p2.candidates(await p2.evaluate())[0] });
  relay(s1); relay(s2, PASTE, KEYS.slice(0, 2));
  const c1 = await p1.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  const c2 = await p2.commitSdd(s2, { sddBytes: sddOf(s2), confirmedHeads: s2.doc.basis.heads });
  for (const [name, node] of pc2.tree.entries.get('sdd').entries) if (name !== 'revisions' && name !== 'work') pc1.tree.entries.get('sdd').entries.set(name, node);
  for (const [name, node] of pc2.tree.entries.get('sdd').entries.get('revisions').entries) pc1.tree.entries.get('sdd').entries.get('revisions').entries.set(name, node);
  const r = await p1.evaluate();
  const { sdds, conflicted } = await p1.listSdds(r);
  const draft = await p1.startSession({ input: p1.candidates(r)[0] });
  const before = hashTree(pc1.tree);
  let refusedCommitted = null;
  try { await p1.discardDraft(s1.doc.session); } catch (e) { refusedCommitted = e.code; }
  await p1.discardDraft(draft.doc.session);
  const removed = await p1.removeReview(c1.sdd.path);
  const after = hashTree(pc1.tree);
  const gone = Object.keys(before).filter((k) => !(k in after));
  return all(
    expect(r.stages.sdd.current.length === 0, 'EPS now lists the current SDDs of a conflict: headSdds may be simplified'),
    expect(conflicted && eq(sdds.filter((x) => x.head).map((x) => x.path).sort(), [c1.sdd.path, c2.sdd.path].sort()), `heads ${JSON.stringify(sdds.map((x) => [x.path, x.head]))}`),
    expect(refusedCommitted === 'BAD-ARGUMENT', `discarding a saved session: ${refusedCommitted}`),
    expect(eq(removed, [s1.name]) && eq(gone.sort(), [`sdd/work/${draft.name}`, `sdd/work/${s1.name}`].sort()), `removed ${JSON.stringify(removed)}, gone ${JSON.stringify(gone)}`),
    expect(Object.keys(after).every((k) => after[k] === before[k]), 'a file that stayed was changed'),
  );
});

// ---------- prop-007 N-4: a Normalized Source Contract in a project (CV-O4 v0.9, W-PRJ-Δ6) ----------
const NSC = (p) => new Uint8Array(read(`fixtures/nsc/${p}`));
const NSC_PASTE = text('fixtures/witnesses/nsc/proposal-pasted.txt');
const NSC_SDD = read('fixtures/witnesses/nsc/sdd.jsonld');
const CONTRACT_ID = 'nsc:gen:4a022d9dbb2b84f1';
const kindOfPath = (p) => p.split('/').at(-1).split('-')[0];
/** A first SDD from a contract, as W-PRJ-Δ6 makes it: build, paste, name, Accept all 5 validated. */
function relayNsc(s) {
  s.act('buildPromptSet', '');
  s.act('checkPaste', NSC_PASTE);
  s.act('setName', 'Aaron Damiano');
  return s.act('acceptAll', s.op.bulkKeys().length, AT);
}

await test('N-4: Add schema detects the format (R-S25): a contract goes to source/ as kind nsc, a Jira schema as kind schema; bytes that are neither are refused and nothing is written', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  const c = await p.addSchema(NSC('teams.contract.json'));
  const j = await p.addSchema(SCHEMA);
  const before = hashTree(backend.tree);
  let refused = null;
  try { await p.addSchema(new TextEncoder().encode('{"kind": "something-else"}')); } catch (e) { refused = e; }
  let notJson = null;
  try { await p.addSchema(new Uint8Array(read('fixtures/invalid-input/not-json.json'))); } catch (e) { notJson = e; }
  const r = await p.evaluate();
  const recC = await recordOf(backend, c.path);
  return all(
    expect(kindOfPath(c.path) === 'nsc' && c.path.startsWith('source/') && recC.kind === 'nsc', `contract ${c.path} ${JSON.stringify(recC)}`),
    expect(kindOfPath(j.path) === 'schema', `schema ${j.path}`),
    expect(eq(p.candidates(r).map((x) => x.path).sort(), [c.path, j.path].sort()) && p.candidates(r).every((x) => x.kind === kindOfPath(x.path)), `candidates ${JSON.stringify(p.candidates(r))}`),
    expect(refused?.code === 'E-USAGE' && refused.message.startsWith('the input is neither'), `refused ${refused?.code} ${refused?.message}`),
    expect(notJson?.code === 'E-USAGE' && notJson.message.startsWith('the input is not JSON'), `not JSON ${notJson?.code} ${notJson?.message}`),
    expect(eq(hashTree(backend.tree), before), 'a refused file wrote something'),
  );
});

await test('N-4 / CV-O4: contracts are listed by contractId and versioned among contracts of that contractId; another contractId and a Jira schema are their own', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  const v1 = await p.addSchema(NSC('teams.contract.json'));
  const j = await p.addSchema(SCHEMA);
  const v2 = await p.addSchema(NSC('teams-v2.contract.json'));
  const other = await p.addSchema(NSC('teams-v2-other-source.contract.json'));
  const schemas = await p.listSchemas(await p.evaluate());
  const row = (x) => [x.path, x.kind, x.name, x.version, x.newest];
  return expect(eq(schemas.map(row), [
    [other.path, 'nsc', 'nsc:gen:0f1e2d3c4b5a6978', 1, other.path],
    [v2.path, 'nsc', CONTRACT_ID, 2, v2.path],
    [j.path, 'schema', 'Minimal Organization', 1, j.path],
    [v1.path, 'nsc', CONTRACT_ID, 1, v2.path],
  ]), `schemas ${JSON.stringify(schemas.map(row))}`);
});

await test('W-PRJ-Δ6 (project side): an SDD from a contract is nsc/sdd.jsonld (at masked) with the contract as its one structure dependency; New SDD from this reruns on the newer version, every mapping carried', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  const v1 = await p.addSchema(NSC('teams.contract.json'));
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  const bulk = relayNsc(s);
  const bytes = sddOf(s);
  const out = await p.commitSdd(s, { sddBytes: bytes, confirmedHeads: s.doc.basis.heads });
  const rec = await recordOf(backend, out.sdd.path);
  const e1 = (await p.listSdds(await p.evaluate())).sdds[0];
  const target1 = p.rerunTarget(e1);
  const v2 = await p.addSchema(NSC('teams-v2.contract.json'));
  const e2 = (await p.listSdds(await p.evaluate())).sdds[0];
  const d = await p.newSddFrom(e2);
  const plan = d.op.state.plan;
  const items = d.op.items().map((it) => [it.key, it.decision?.by ?? null, it.decision?.carried ?? null]);
  return all(
    expect(bulk.ok && bulk.keys.length === 5, `bulk ${JSON.stringify(bulk)}`),
    expect(sameBytes(bytes, NSC_SDD), 'the SDD is not nsc/sdd.jsonld byte for byte'),
    expect(eq(rec.producedBy, { responsibility: 'sdd-author', tool: 'sdd', version: '3.1.0' }) && eq(rec.inputs, [{ role: 'structure', relation: 'dependency', path: v1.path, sha256: v1.sha256 }]), `record ${JSON.stringify(rec)}`),
    expect(e1.name === CONTRACT_ID && target1 === e1.schema.path, `before v2: name ${e1.name}, target ${target1}`),
    expect(e2.schema?.path === v1.path && e2.schema?.newest === v2.path && p.rerunTarget(e2) === v2.path, `after v2 ${JSON.stringify(e2.schema)}`),
    expect(d.doc.basis.structure.path === v2.path && d.doc.basis.previous.path === out.sdd.path, `draft basis ${JSON.stringify(d.doc.basis)}`),
    expect(eq([plan.unchanged.length, plan.changed.length, plan.added.length, plan.removed.length], [5, 0, 0, 0]) && eq(plan.flags, []), `plan ${JSON.stringify(plan)}`),
    expect(items.length === 5 && items.every(([, by, carried]) => by === 'Aaron Damiano' && carried === true), `items ${JSON.stringify(items)}`),
  );
});

await test('N-4 / CV-O4: a draft from an older contract version shows D1-NEWER-INPUT (Its schema has a newer version.); another contractId or a Jira schema is not a newer version of it', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(NSC('teams.contract.json'));
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  await p.addSchema(NSC('teams-v2-other-source.contract.json'));
  await p.addSchema(SCHEMA);
  const r1 = await p.evaluate();
  await p.listSchemas(r1);
  const f1 = p.staleness(s.doc, r1);
  const v2 = await p.addSchema(NSC('teams-v2.contract.json'));
  const r2 = await p.evaluate();
  const { drafts } = await p.listDrafts(r2);
  const f2 = drafts.find((d) => d.id === s.doc.session).findings;
  return all(
    expect(eq(f1, []), `other contractId / Jira schema: ${JSON.stringify(f1)}`),
    expect(f2.length === 1 && f2[0].code === 'D1-NEWER-INPUT' && eq(f2[0].newer, [v2.path]), `newer version: ${JSON.stringify(f2)}`),
    expect(drafts.find((d) => d.id === s.doc.session).name === CONTRACT_ID, 'draft named by its contractId'),
  );
});

await test('N-4 / R-S17: a rerun across source formats carries nothing, and the SDD it commits does not record the refused SDD as its history', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s1 = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s1);
  await p.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  const c = await p.addSchema(NSC('teams.contract.json'));
  const r = await p.evaluate();
  const s2 = await p.startSession({ input: { path: c.path }, previous: p.currentSdd(r) });
  const rows = s2.op.outcomeView()?.rows.map((x) => [x.code, x.message]);
  relayNsc(s2);
  const out = await p.commitSdd(s2, { sddBytes: sddOf(s2), confirmedHeads: s2.doc.basis.heads });
  const rec = await recordOf(backend, out.sdd.path);
  return all(
    expect(eq(rows, [['E-USAGE', 'the previous SDD was made from another source format (jira-assets-import/2021_09_15); this input is nsc/1.0']]), `rows ${JSON.stringify(rows)}`),
    expect(s2.op.state.previous === null && s2.op.state.plan === null, 'the previous SDD was used'),
    expect(sameBytes(sddOf(s2), NSC_SDD), 'the SDD is not nsc/sdd.jsonld'),
    expect(eq(rec.inputs.map((i) => [i.role, i.relation, i.path]), [['structure', 'dependency', c.path]]), `inputs ${JSON.stringify(rec.inputs)}`),
  );
});

// ---------- prop-009 (SDD-operator v0.10): the frozen rc.2 project (AC5), sdd-work/3, Reconsider in a project ----------
const RC2 = JSON.parse(text('src/test/fixtures/rc2-build-project.json'));
const rc2Backend = () => memoryBackend({ tree: treeFrom(RC2.files) });
const docAt = async (backend, p) => JSON.parse(Buffer.from(await backend.read(p)).toString('utf8'));
const frozenDoc = (p) => JSON.parse(Buffer.from(RC2.files[p], 'base64').toString('utf8'));
const itemsOf = (op) => op.items().map((it) => [it.key, it.decision?.decision ?? null, it.decision?.by ?? null, it.decision?.carried ?? null]);
const T9 = (n) => `2026-12-11T12:00:${String(n).padStart(2, '0')}Z`;
/** A reply to the session's latest prompt, holding `mappings`. */
const replyTo = (op, mappings) => {
  const header = (name) => op.state.prompts.at(-1).text.split('\n').find((l) => l.startsWith(`${name}: `)).slice(name.length + 2);
  return JSON.stringify({ skeletonSha256: header('skeleton'), batch: header('batch'), mappings }, null, 2);
};
const pastedMapping = (key) => JSON.parse(PASTE.slice(PASTE.indexOf('```json') + 7, PASTE.lastIndexOf('```'))).mappings.find((m) => m.key === key);

await test('W-PRJ-Δ7 (AC5): the frozen rc.2 project: every committed review rebuilds byte for byte by the pinned rc.2 engine, with rc.2\'s items; every draft is listed with rc.2\'s counts; nothing is written', async () => {
  const backend = rc2Backend();
  const before = hashTree(backend.tree);
  const p = await pm(backend);
  const r = await p.evaluate();
  const problems = [];
  for (const x of RC2.sdds) {
    const o = await p.openSdd(x.path, r);
    if (!o.review || `sdd/work/${o.review.file.name}` !== x.review || o.copies !== 0 || o.sha256 !== x.sha256) { problems.push(`${x.path}: no review`); continue; }
    if (typeof o.review.op.reconsider !== 'undefined') problems.push(`${x.path}: not replayed by the rc.2 engine`);
    if (!eq(itemsOf(o.review.op), x.items)) problems.push(`${x.path}: items ${JSON.stringify(itemsOf(o.review.op))}`);
    if (!sameBytes(o.review.op.buildSdd().bytes, Buffer.from(RC2.files[x.path], 'base64'))) problems.push(`${x.path}: not rebuilt byte for byte`);
  }
  const { drafts } = await p.listDrafts(r);
  const counts = Object.fromEntries(drafts.map((d) => [`sdd/work/${d.files[0].name}`, { session: d.id, slots: d.slots, decided: d.decided, undecided: d.undecided }]));
  const { sdds } = await p.listSdds(r);
  return all(
    expect(problems.length === 0, problems.join('; ')),
    expect(eq(Object.keys(counts).sort(), Object.keys(RC2.draftCounts).sort()) && Object.entries(RC2.draftCounts).every(([k, v]) => eq(counts[k], v)), `drafts ${JSON.stringify(counts)}`),
    // v1.0 (CV-O4): a sdd-work/2 draft is listed with its counts but is not continued; it was started by tool 2.0.0, which
    // D5 reports now that the tool is 3.1.0 (3.0.0 at v1.0; until rc.3 both were 2.0.0 and the drafts were resumable).
    expect(drafts.every((d) => d.error === null && d.resumable === false && d.findings.some((f) => f.code === 'D5-TOOL-CHANGED' && f.was.version === '2.0.0' && f.now.version === '3.1.0')), `draft findings ${JSON.stringify(drafts.map((d) => [d.error, d.resumable, d.findings]))}`),
    expect(sdds.length === 3, `sdds ${sdds.length}`),
    expect(eq(hashTree(backend.tree), before), 'opening the frozen project wrote something'),
  );
});

await test('prop-009 §4.3: sdd-work/2 replay depends only on rc.2\'s pinned resources, never on the current ones', async () => {
  const changed = { ...RESOURCES, template: `${RESOURCES.template}A changed template.\n` };
  const run = async (resources) => {
    const backend = rc2Backend();
    const p = await openProjectMode(backend, { now, randomId, removeWork: removeFrom(backend), resources });
    const r = await p.evaluate();
    const o = await p.openSdd(RC2.sdds[0].path, r);
    const { drafts } = await p.listDrafts(r);
    return { review: Boolean(o.review), mismatch: o.mismatch, draftErrors: drafts.map((d) => d.error) };
  };
  const withPinned = await run(changed); // the current template changed; the pinned resources supplied
  const { pinned: _a, ...unpinned } = RESOURCES;
  // v1.0: the current resources (template v4, proposal schema v3) are not rc.2's, so without the pinned ones nothing
  // replays (until rc.3 the current ones were rc.2's content and could replay).
  const sameContent = await run({ ...resourcesAt('vendor/sdd-v2.0.0-rc.2/') }); // rc.2's content as current, unpinned
  const neither = await run(unpinned); // no pinned resources and v1.0's current ones: no rc.2 engine
  return all(
    expect(withPinned.review && withPinned.draftErrors.every((e) => e === null), `with pinned resources ${JSON.stringify(withPinned)}`),
    expect(sameContent.review && sameContent.draftErrors.every((e) => e === null), `with rc.2's content unpinned ${JSON.stringify(sameContent)}`),
    expect(!neither.review && neither.mismatch && neither.draftErrors.every((e) => e === 'NO-ENGINE'), `without ${JSON.stringify(neither)}`),
  );
});

// W-PRJ-Δ8 and prop-009 §4.3's continuation (v0.10: an rc.2 draft resumed, its file becoming sdd-work/3) are superseded by
// CV-O4 v1.0 (revised 2026-12-12, question 12): a sdd-work/2 draft is listed with its counts and can be discarded, but not
// continued; it says the v1.2 draft's text. Restated here.
await test('W-PRJ-Δ8 (v1.0, CV-O4): each rc.2 draft is listed with rc.2\'s counts and is not continued (EARLIER-FORMAT, the v1.2 draft text); nothing is written; Discard draft removes only its file', async () => {
  const problems = [];
  for (const workPath of Object.keys(RC2.draftSaves)) {
    const backend = rc2Backend();
    const before = hashTree(backend.tree);
    const p = await pm(backend);
    const doc = frozenDoc(workPath);
    const listed = (await p.listDrafts(await p.evaluate())).drafts.find((d) => d.id === doc.session);
    const file = (await p.listSessions()).sessions.find((x) => x.id === doc.session).files[0];
    let refused = null;
    try { await p.resumeSession(file); } catch (e) { refused = e; }
    if (!listed || listed.resumable !== false || listed.decided !== RC2.draftCounts[workPath].decided) problems.push(`${workPath}: listed ${JSON.stringify(listed && [listed.resumable, listed.decided])}`);
    if (!refused || refused.code !== 'EARLIER-FORMAT' || refused.message !== DRAFT_NOT_CONTINUED_TEXT['sdd-work/2'] || refused.message !== DRAFT_NOT_CONTINUED_TEXT['sdd-work/1']) problems.push(`${workPath}: resume ${refused && refused.code}`);
    if (!eq(hashTree(backend.tree), before)) problems.push(`${workPath}: something was written`);
    await p.discardDraft(doc.session);
    const after = hashTree(backend.tree);
    const gone = Object.keys(before).filter((k) => !(k in after));
    if (!eq(gone, [workPath]) || Object.keys(after).some((k) => after[k] !== before[k])) problems.push(`${workPath}: discard removed ${JSON.stringify(gone)}`);
  }
  return expect(problems.length === 0 && Object.keys(RC2.draftSaves).length > 0, problems.join('; '));
});

await test('W-PRJ-Δ9: Reconsider, reply, Reject in a project rerun -> minimal/sdd-withdrawn.jsonld (W-CS6-Δ19); the previous SDD is unchanged; sdd-work/4 (v1.0); the export holds the acts', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s1 = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s1);
  const first = await p.commitSdd(s1, { sddBytes: sddOf(s1), confirmedHeads: s1.doc.basis.heads });
  const prevBefore = Buffer.from(await backend.read(first.sdd.path));
  const s = await p.startSession({ input: { path: s1.doc.basis.structure.path }, previous: p.currentSdd(await p.evaluate()) });
  const carriedFirst = s.op.items().every((it) => it.decision?.carried && it.canReconsider && !it.canDecide);
  const rec = s.act('reconsider', 'at:Organization/Name', T9(1));
  s.act('buildPromptSet', '');
  const promptKeys = s.op.state.promptSets.at(-1).keys;
  // v1.0: the reply is the issued minimal/proposal-name.txt (W-PRO1-Δ9); the prompt is minimal/prompt-name.txt.
  const promptBytes = s.op.state.prompts.at(-1).bytes;
  s.act('checkPaste', text('fixtures/witnesses/minimal/proposal-name.txt'));
  s.act('setName', 'Dana');
  s.act('decide', 'at:Organization/Name', 'reject', T9(2));
  const built = s.op.buildSdd();
  const second = await p.commitSdd(s, { sddBytes: built.bytes, confirmedHeads: s.doc.basis.heads });
  const sdd = JSON.parse(Buffer.from(await backend.read(second.sdd.path)).toString('utf8'));
  const prev = JSON.parse(prevBefore.toString('utf8'));
  const work = await docAt(backend, `sdd/work/${s.name}`);
  const material = p.relayMaterial(s);
  const acts = material.acts.map((a) => [a.act, a.key, a.decision ?? null, a.by, a.at]);
  const o = await p.openSdd(second.sdd.path, await p.evaluate());
  return all(
    expect(carriedFirst, 'the rerun\'s items are not all carried with Reconsider only'),
    expect(rec.ok && eq(rec.keys, ['at:Organization/Name']) && eq(promptKeys, ['at:Organization/Name']), `reconsider ${JSON.stringify(rec)}; prompt keys ${JSON.stringify(promptKeys)}`),
    expect(sameBytes(promptBytes, read('fixtures/witnesses/minimal/prompt-name.txt')), 'the prompt is not minimal/prompt-name.txt'),
    expect(sameBytes(await backend.read(second.sdd.path), read('fixtures/witnesses/minimal/sdd-withdrawn.jsonld')), 'not minimal/sdd-withdrawn.jsonld'),
    expect(eq(sdd.open, ['at:Organization/Name']) && eq(sdd.mappings, prev.mappings.filter((m) => m.key !== 'at:Organization/Name')), 'not W-CS6-Δ19\'s SDD'),
    expect(eq(built.withdrawn, ['at:Organization/Name']), `withdrawn ${JSON.stringify(built.withdrawn)}`),
    expect(sameBytes(await backend.read(first.sdd.path), prevBefore), 'the previous SDD changed'),
    expect(work.format === 'sdd-work/4' && work.acts.some((a) => a[0] === 'reconsider'), `work ${work.format}`),
    expect(material.format === 'sdd-relay-material/3' && eq(acts, [['reconsider', 'at:Organization/Name', null, '', T9(1)], ['decide', 'at:Organization/Name', 'reject', 'Dana', T9(2)]]), `acts ${JSON.stringify(material.acts)}`),
    expect(material.replies.length === 1 && material.prompts.length === 1 && material.checkReports[0].status === 'validated', 'prompts, replies, reports'),
    expect(o.review !== null && o.review.file.name === s.name, 'the saved SDD does not show its review'),
  );
});

// The second frozen rc.2 project (W-PRJ-Δ7 as amended after the mutant runs): a committed review that rc.2 saved
// although its SDD fails R-S35 (prop-009 §1.2, case A). Only the pinned rc.2 engine rebuilds it.
const GAP = JSON.parse(text('src/test/fixtures/rc2-gap-project.json'));

await test('W-PRJ-Δ7 (amended): the frozen rc.2 SDD that fails R-S35 (ct:ot:Hard Drive) shows its review, rebuilt byte for byte by the pinned rc.2 engine; the current engine refuses it with E-ACC-RANGE; nothing is written', async () => {
  const [x] = GAP.sdds;
  const sddBytes = Buffer.from(GAP.files[x.path], 'base64');
  const work = JSON.parse(Buffer.from(GAP.files[x.review], 'base64').toString('utf8'));

  // (1) The committed SDD fails R-S35: the relation of ct:ot:Hard Drive does not hold against the referent classes
  // the SDD gives its types (checked here on the SDD itself, against the inventory it names).
  const sdd = JSON.parse(sddBytes.toString('utf8'));
  const inventoryBytes = read('fixtures/witnesses/full/inventory.jsonld');
  const inventory = JSON.parse(inventoryBytes.toString('utf8'));
  const terms = indexTerms(RESOURCES.termList);
  const failure = relationRangeFailure({ slots: buildSlots(inventory), inventory, mappings: new Map(sdd.mappings.map((m) => [m.key, m])), terms });

  // (2) The current engine, replaying the same acts over the same bytes, refuses to build it (the mutant: replaying
  // sdd-work/2 with the current engine instead of the pinned one).
  const current = createSession(RESOURCES);
  for (const [method, ...args] of work.acts) {
    if (method === 'openSchema') current.openSchema(new Uint8Array(Buffer.from(GAP.files[work.basis.structure.path], 'base64')));
    else current[method](...args);
  }
  const refused = current.buildSdd();

  // (3) rc.3 opens it with its review, replayed by the pinned rc.2 engine, and writes nothing.
  const backend = memoryBackend({ tree: treeFrom(GAP.files) });
  const before = hashTree(backend.tree);
  const p = await pm(backend);
  const o = await p.openSdd(x.path, await p.evaluate());
  return all(
    expect(work.format === 'sdd-work/2' && work.status === 'committed', `work ${work.format} ${work.status}`),
    expect(createHash('sha256').update(inventoryBytes).digest('hex') === sdd.source.inventorySha256, 'the inventory is not the one the SDD names'),
    expect(failure !== null && failure.key === 'ct:ot:Hard Drive', `R-S35 on the committed SDD: ${JSON.stringify(failure)}`),
    // v1.0: the current engine does not rebuild it either; it does not even validate rc.2's replies, which name no
    // things (SDD R-S36), so it saves nothing (until rc.3 it refused the save with E-ACC-RANGE on ct:ot:Hard Drive).
    // The R-S35 failure itself is (1) above.
    expect(!refused.bytes && current.state.reports.length === 2 && current.state.reports.every((r) => r.report.status === 'rejected'), `the current engine: ${JSON.stringify(refused.rows ?? refused.message ?? 'built')}`),
    expect(o.review !== null && `sdd/work/${o.review.file.name}` === x.review && o.sha256 === x.sha256 && !o.mismatch, `open: review ${Boolean(o.review)} mismatch ${o.mismatch}`),
    expect(o.review === null || typeof o.review.op.reconsider === 'undefined', 'not replayed by the rc.2 engine'),
    expect(o.review === null || eq(itemsOf(o.review.op), x.items), 'items differ from rc.2\'s'),
    expect(o.review === null || x.items.every(([, d]) => d === 'accept'), 'not every item accepted'),
    expect(o.review === null || sameBytes(o.review.op.buildSdd().bytes, sddBytes), 'not rebuilt byte for byte'),
    expect(eq(hashTree(backend.tree), before), 'opening the frozen project wrote something'),
  );
});

// ---------- v1.0 (M4): the frozen v2.0.0 project (sdd-work/3, sddVersion 3), and things in a project ----------
const V200 = JSON.parse(text('src/test/fixtures/v200-build-project.json'));
const v200Backend = () => memoryBackend({ tree: treeFrom(V200.files) });
// The frozen project's files are dated 2026-12-12; what this release adds is dated after them.
let clock200 = Date.parse('2026-12-13T10:00:00Z');
const after200 = { now: () => new Date((clock200 += 1000)) };

await test('W-PRJ-Δ10: the frozen v2.0.0 project: every committed SDD shows its review, rebuilt byte for byte by the pinned v2.0.0 engine, read-only; Export review details is v2.0.0\'s (sdd-relay-material/2); opening writes nothing', async () => {
  const backend = v200Backend();
  const before = hashTree(backend.tree);
  const p = await pm(backend);
  const r = await p.evaluate();
  const problems = [];
  for (const x of V200.sdds) {
    const o = await p.openSdd(x.path, r);
    if (!o.review || `sdd/work/${o.review.file.name}` !== x.review || o.sha256 !== x.sha256 || o.mismatch) { problems.push(`${x.path}: no review`); continue; }
    if (o.review.file.doc.format !== 'sdd-work/3' || o.sdd.sddVersion !== 3) problems.push(`${x.path}: ${o.review.file.doc.format} ${o.sdd.sddVersion}`);
    if (typeof o.review.op.review !== 'undefined' || typeof o.review.op.reconsider !== 'function') problems.push(`${x.path}: not replayed by the v2.0.0 engine`);
    if (!eq(itemsOf(o.review.op), x.items)) problems.push(`${x.path}: items ${JSON.stringify(itemsOf(o.review.op))}`);
    if (!sameBytes(o.review.op.buildSdd().bytes, Buffer.from(V200.files[x.path], 'base64'))) problems.push(`${x.path}: not rebuilt byte for byte`);
    const m = p.relayMaterial({ doc: o.review.file.doc, op: o.review.op });
    if (!eq(JSON.parse(JSON.stringify(m)), x.relayMaterial)) problems.push(`${x.path}: the review details differ from v2.0.0's (${m.format})`);
  }
  const { sdds } = await p.listSdds(r);
  return all(expect(problems.length === 0, problems.join('; ')),
    expect(sdds.length === 3 && sdds.every((x) => x.sddVersion === 3) && sdds.find((x) => x.current)?.path === V200.current, `sdds ${JSON.stringify(sdds.map((x) => [x.path, x.current, x.sddVersion]))}`),
    expect(eq(hashTree(backend.tree), before), 'opening the frozen project wrote something'));
});

await test('W-PRJ-Δ10: New SDD from the current version-3 SDD (after Add schema of a newer version) -> a draft on the newer version, every item open, nothing carried, no previous SDD, the earlier-release text; its prompt reads previous: none', async () => {
  const backend = v200Backend();
  const p = await pm(backend, after200);
  const added = await p.addSchema(SCHEMA_V2);
  const r = await p.evaluate();
  const entry = (await p.listSdds(r)).sdds.find((x) => x.path === V200.current);
  const s = await p.newSddFrom(entry);
  const slots = s.op.state.skeleton.slots.map((x) => x.key);
  const shown = s.op.items();
  s.act('buildPromptSet', '');
  const prompt = s.op.state.prompts.at(-1).text;
  const work = await docAt(backend, `sdd/work/${s.name}`);
  return all(
    expect(entry && entry.sddVersion === 3 && entry.schema?.newest === added.path, `entry ${JSON.stringify(entry)}`),
    expect(s.doc.basis.structure.path === added.path && s.doc.basis.previous === null && s.op.state.previous === null, 'the draft opened a previous SDD, or not the newer version'),
    expect(s.doc.basis.earlierSdd && s.doc.basis.earlierSdd.path === V200.current && s.doc.basis.earlierSdd.sddVersion === 3, `basis ${JSON.stringify(s.doc.basis)}`),
    expect(EARLIER_SDD_TEXT === 'This SDD was saved by an earlier release (sddVersion 3). A new SDD from it reopens every item: no acceptance in it is carried, and every item must be decided again.', 'the earlier-release text'),
    expect(shown.length === 0 && eq(s.op.openKeys(), slots) && s.op.carried().size === 0, `items ${JSON.stringify(shown.map((it) => [it.key, it.decision]))}`),
    expect(prompt.split('\n').includes('previous: none'), 'the prompt names a previous SDD'),
    expect(work.format === 'sdd-work/4', `work ${work.format}`));
});

await test('W-PRJ-Δ11: the frozen v2.0.0 project\'s drafts are listed with v2.0.0\'s counts; opening one is refused with the sdd-work/3 text and writes nothing; Discard draft is available', async () => {
  const backend = v200Backend();
  const before = hashTree(backend.tree);
  const p = await pm(backend);
  const r = await p.evaluate();
  const { drafts } = await p.listDrafts(r);
  const counts = Object.fromEntries(drafts.map((d) => [`sdd/work/${d.files[0].name}`, { session: d.id, slots: d.slots, decided: d.decided, undecided: d.undecided }]));
  const refusals = [];
  for (const d of drafts) {
    try { await p.resumeSession(d.files[0]); refusals.push(null); } catch (e) { refusals.push([e.code, e.message]); }
  }
  const unchanged = eq(hashTree(backend.tree), before);
  const [first] = Object.keys(V200.draftCounts);
  await p.discardDraft(V200.draftCounts[first].session);
  const after = hashTree(backend.tree);
  return all(
    expect(eq(Object.keys(counts).sort(), Object.keys(V200.draftCounts).sort()) && Object.entries(V200.draftCounts).every(([k, v]) => eq(counts[k], v)), `drafts ${JSON.stringify(counts)}`),
    expect(drafts.every((d) => d.error === null && d.resumable === false), JSON.stringify(drafts.map((d) => [d.error, d.resumable]))),
    expect(refusals.every((x) => x && x[0] === 'EARLIER-FORMAT' && x[1] === DRAFT_V3_TEXT && x[1] === DRAFT_NOT_CONTINUED_TEXT['sdd-work/3']), JSON.stringify(refusals)),
    expect(DRAFT_V3_TEXT === "This draft was started by an earlier release (sdd-work/3, SDD v2.0.0-rc.3 to v2.x) and cannot be continued here. To finish it, open the project with that release's own page; or discard it and start a new SDD from its schema.", 'the text'),
    expect(unchanged, 'listing or opening a draft wrote something'),
    expect(eq(Object.keys(before).filter((k) => !(k in after)), [first]), 'Discard draft removed another file'));
});

await test('W-PRJ-Δ12: W-PRO8-Δ1\'s acts in a project -> minimal/sdd-thing-ice.jsonld except at; sdd-work/4; reopened: Things (2), t2 confirmed by Aaron Damiano, every item with who decided it; the export holds the confirm act', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  s.act('buildPromptSet', '');
  const chk = s.act('checkPaste', text('fixtures/witnesses/minimal/proposal-thing-ice.txt'));
  s.act('setName', 'Aaron Damiano');
  for (const k of KEYS) s.act('decide', k, 'accept', AT);
  const refused = s.op.buildSdd();
  s.act('confirmThing', replyToken(chk.reportId, 't2'), AT);
  const bytes = sddOf(s);
  const out = await p.commitSdd(s, { sddBytes: bytes, confirmedHeads: s.doc.basis.heads });
  const work = await docAt(backend, `sdd/work/${s.name}`);
  const o = await p.openSdd(out.sdd.path, await p.evaluate());
  const g = o.review ? o.review.op.review().groups[0] : null;
  const t2 = g ? g.blocks.find((b) => b.name === 't2') : null;
  const material = o.review ? p.relayMaterial({ doc: o.review.file.doc, op: o.review.op }) : null;
  const confirm = material ? material.acts.filter((a) => a.act === 'confirm') : [];
  return all(
    expect(!refused.bytes && refused.rows?.[0]?.code === 'E-ACC-UNCONFIRMED', `before Confirm assessed: ${JSON.stringify(refused.rows)}`),
    expect(sameBytes(bytes, read('fixtures/witnesses/minimal/sdd-thing-ice.jsonld')), 'not minimal/sdd-thing-ice.jsonld (every at is the witnesses\')'),
    expect(work.format === 'sdd-work/4' && work.acts.some((a) => a[0] === 'confirmThing'), `work ${work.format}`),
    expect(o.review !== null && thingsHeading(g.thingsCount) === 'Things (2)', 'reopened: no review, or not Things (2)'),
    expect(t2 && t2.confirmation && CONFIRMATION_TEXT.join(t2.confirmation.by) === 'Evidence and rationale assessed by Aaron Damiano. This records a review of them; it identifies no individual.', `t2 ${JSON.stringify(t2 && t2.confirmation)}`),
    expect(o.review !== null && o.review.op.items().every((it) => it.decision && it.decision.by === 'Aaron Damiano'), 'an item without who decided it'),
    expect(material && material.format === 'sdd-relay-material/3' && confirm.length === 1 && confirm[0].by === 'Aaron Damiano' && confirm[0].at === AT, `export ${JSON.stringify(confirm)}`));
});

// J-M6-1, J-M6-2 (V-O1, "Acts as performed"; the judge's M6 findings on 16090c6): in a project, each null-equivalents
// edit is an act of the work file (sdd-work/4) with the time of the edit, two edits in a row on one item included; the
// export gives each with the name in Your name and that time; a resumed session replays them to the same acts.
await test('J-M6-1 / J-M6-2: null-equivalents edits in a project: two in a row on one item are two acts of the work file, each with its time; the export holds each with its name and time; the resumed session the same', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s);
  const CC = KEYS[2], T1 = '2026-12-13T10:00:01Z', T2 = '2026-12-13T10:00:02Z', T3 = '2026-12-13T10:00:03Z';
  s.act('setNullEquivalents', CC, ' N/A , -, ', T1);
  s.act('setNullEquivalents', CC, 'TBD, N/A', T2);
  s.act('setName', 'Dana');
  s.act('setNullEquivalents', KEYS[1], 'none', T3);
  await s.save();
  const work = await docAt(backend, `sdd/work/${s.name}`);
  const ne = work.acts.filter((a) => a[0] === 'setNullEquivalents');
  const want = [
    { act: 'setNullEquivalents', key: CC, text: ' N/A , -, ', by: 'Aaron Damiano', at: T1 },
    { act: 'setNullEquivalents', key: CC, text: 'TBD, N/A', by: 'Aaron Damiano', at: T2 },
    { act: 'setNullEquivalents', key: KEYS[1], text: 'none', by: 'Dana', at: T3 },
  ];
  const exported = p.relayMaterial(s).acts.filter((a) => a.act === 'setNullEquivalents');
  const p2 = await pm(backend);
  const { sessions } = await p2.listSessions();
  const r = await p2.resumeSession(sessions[0].files[0]);
  const resumed = r.op.reviewDetails().acts.filter((a) => a.act === 'setNullEquivalents');
  const v = JSON.parse(Buffer.from(sddOf(r)).toString());
  return all(
    expect(work.format === 'sdd-work/4' && eq(ne, [['setNullEquivalents', CC, ' N/A , -, ', T1], ['setNullEquivalents', CC, 'TBD, N/A', T2], ['setNullEquivalents', KEYS[1], 'none', T3]]), `work ${JSON.stringify(ne)}`),
    expect(eq(exported, want), `export ${JSON.stringify(exported)}`),
    expect(eq(resumed, want), `resumed ${JSON.stringify(resumed)}`),
    expect(eq(v.mappings.find((m) => m.key === CC).nullEquivalents, ['N/A', 'TBD']) && eq(v.mappings.find((m) => m.key === KEYS[1]).nullEquivalents, ['none']), 'the SDD\'s nullEquivalents'));
});

// ---------- The registrar's rulings of 2026-12-14 (Q-D3, option A; CV-O2, CV-O3, CV-O4) ----------
const THINGS_PASTE = text('fixtures/witnesses/minimal/proposal-things.txt');
const T14 = (n) => `2026-12-14T09:00:${String(n).padStart(2, '0')}Z`;
const maskAt = (b) => Buffer.from(b).toString('utf8').replace(/"at": "[0-9TZ:-]+"/g, '"at": "MASK"');
const startMinimal = async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  s.act('buildPromptSet', '');
  return { backend, p, s };
};
const resumed = async (backend) => {
  const p2 = await pm(backend);
  const { sessions } = await p2.listSessions();
  return { p2, r: await p2.resumeSession(sessions[0].files[0]) };
};

await test('W-PRJ-Δ16: a merge an earlier page made with no name, continued with this page: the note and the three Accepts are shown; the save is refused with the unnamed-act text and the draft is unchanged; Clear decision and the merge by name -> minimal/sdd-merged-new.jsonld, each at its own act\'s', async () => {
  const { backend, s } = await startMinimal();
  const c = s.act('checkPaste', THINGS_PASTE);
  const t1 = replyToken(c.reportId, 't1'), t2 = replyToken(c.reportId, 't2');
  // Page 96c1b02e offered Merge with… with Your name empty: its work file holds that merge as it was made, with no name.
  s.op.state.replaying = true;
  s.act('mergeThings', t2, t1, T14(1));
  s.op.state.replaying = false;
  s.act('setName', 'Aaron Damiano');
  KEYS.forEach((k, i) => s.act('decide', k, 'accept', T14(2 + i)));
  await s.save();
  const unnamedInWork = (await docAt(backend, `sdd/work/${s.name}`)).acts.findIndex((a) => a[0] === 'mergeThings') < (await docAt(backend, `sdd/work/${s.name}`)).acts.findIndex((a) => a[0] === 'setName');
  const { p2, r } = await resumed(backend);
  const t1Block = r.op.review().groups[0].blocks.find((b) => b.name === 't1');
  const note = t1Block ? t1Block.mergeNotes.map((m) => `${m.a} and ${m.b} will be saved as ${m.survivor}.`) : null;
  const decided = itemsOf(r.op).map(([k, d, by]) => [k, d, by]);
  const before = JSON.stringify((await docAt(backend, `sdd/work/${r.name}`)).acts);
  const refused = r.op.buildSdd();
  await r.save();
  const after = JSON.stringify((await docAt(backend, `sdd/work/${r.name}`)).acts);
  r.act('clearMerge', t2, t1, T14(5));
  r.act('mergeThings', t2, t1, T14(6));
  const ok = r.op.buildSdd();
  const v = ok.bytes ? JSON.parse(Buffer.from(ok.bytes).toString('utf8')) : null;
  const out = ok.bytes ? await p2.commitSdd(r, { sddBytes: ok.bytes, confirmedHeads: r.doc.basis.heads }) : null;
  return all(
    expect(unnamedInWork, 'the work file does not hold the merge before the name'),
    expect(eq(note, ['t2 and t1 will be saved as ot:Organization.']), `note ${JSON.stringify(note)}`),
    expect(eq(decided, KEYS.map((k) => [k, 'accept', 'Aaron Damiano'])), `items ${JSON.stringify(decided)}`),
    expect(!refused.bytes && refused.message === 'Nothing was saved. A Merge act was made with no name (t2 and t1), and an SDD records who made each decision. Clear it and make it again with your name.'
      && refused.unnamed && refused.unnamed.place.kind === 'merge', `refusal ${JSON.stringify(refused)}`),
    expect(before === after, `the refused save changed the draft's acts: ${before} ${after}`),
    expect(ok.bytes && maskAt(ok.bytes) === maskAt(read('fixtures/witnesses/minimal/sdd-merged-new.jsonld')), `after the merge by name: ${ok.message}`),
    expect(v && v.things.every((t) => t.acceptance.at === T14(6)) && eq(v.mappings.map((m) => m.acceptance.at), [T14(2), T14(3), T14(4)]), `at ${JSON.stringify(v && [v.things, v.mappings.map((m) => m.acceptance)])}`),
    expect(out && out.sdd && out.sdd.path.startsWith('sdd/'), `commit ${JSON.stringify(out)}`));
});

await test('Q-D3 in a project: an act the session refuses for want of a name is not written to the work file, so the continued draft does not make it', async () => {
  const { backend, s } = await startMinimal();
  s.act('checkPaste', PASTE);
  const tries = [s.act('decide', KEYS[0], 'accept', T14(1)), s.act('acceptAll', 3, T14(2))];
  s.act('setName', 'Aaron Damiano');
  s.act('decide', KEYS[1], 'accept', T14(3));
  await s.save();
  const work = await docAt(backend, `sdd/work/${s.name}`);
  const { r } = await resumed(backend);
  const items = itemsOf(r.op).map(([k, d, by]) => [k, d, by]);
  return all(
    expect(tries.every((x) => x && x.message === 'Type your name first.'), `tries ${JSON.stringify(tries)}`),
    expect(eq(work.acts.filter((a) => ['decide', 'acceptAll'].includes(a[0])), [['decide', KEYS[1], 'accept', T14(3)]]), `work ${JSON.stringify(work.acts)}`),
    expect(eq(items, [[KEYS[0], null, null], [KEYS[1], 'accept', 'Aaron Damiano'], [KEYS[2], null, null]]), `continued ${JSON.stringify(items)}`));
});

// ---------- UAT-1 (2026-12-18; CV-O3 *A pure preview*, V-O1 *The preview*; W-PRO1-Δ34 (b)) ----------
/** Every file of a memory backend's tree, path -> sha256 of its bytes. */
const filesOf = (backend) => {
  const out = {};
  const walk = (node, pre) => { for (const [k, v] of node.entries) { if (v.type === 'dir') walk(v, `${pre}${k}/`); else out[`${pre}${k}`] = createHash('sha256').update(v.bytes).digest('hex'); } };
  walk(backend.tree, '');
  return out;
};
await test('UAT-1 W-PRO1-Δ34 (b) in a project: the save preview and the card model write no file, start no autosave and record no act (the work file and every project file byte-identical); Save validates again: Reject, Clear decision and Accept, then the commit, equal minimal/sdd.jsonld except at, each acceptance at its own Accept', async () => {
  let card;
  try { card = await import('../../site/card.mjs'); } catch (e) { return `no site/card.mjs: ${e.message}`; }
  const { backend, p, s } = await startMinimal();
  s.act('checkPaste', PASTE);
  s.act('setName', 'Aaron Damiano');
  KEYS.forEach((k, i) => s.act('decide', k, 'accept', T14(i + 1)));
  await s.save();
  const before = filesOf(backend);
  const acts0 = JSON.stringify(s.doc.acts);
  const work0 = s.lastWritten;
  const previews = [];
  for (let i = 0; i < 3; i++) { previews.push(s.op.preview()); card.cardModel(s.op, { save: 'Save SDD to project' }); }
  await new Promise((r) => setTimeout(r, 50));
  const after = filesOf(backend);
  const acts1 = JSON.stringify(s.doc.acts);
  const workAfter = await backend.read(`sdd/work/${s.name}`);
  const cm = card.cardModel(s.op, { save: 'Save SDD to project' });
  const orgOut = cm.cards.get(KEYS[0]).answers.find((a) => a.answer === 'outcome');
  s.act('decide', KEYS[2], 'reject', T14(4));
  await s.save();
  const actsReject = s.doc.acts.filter((a) => a[0] === 'decide').map((a) => [a[1], a[2]]);
  s.act('clearDecision', KEYS[2], T14(5));
  s.act('decide', KEYS[2], 'accept', T14(6));
  await s.save();
  const built = s.op.buildSdd();
  const sdd = JSON.parse(Buffer.from(built.bytes).toString('utf8'));
  return all(
    expect(eq(before, after), 'a preview changed a file of the project'),
    expect(acts1 === acts0, 'a preview recorded an act in the work session'),
    expect(work0 && sameBytes(work0, workAfter), 'the work file is not the bytes last written before the previews'),
    expect(previews.every((x) => x && x.saves === true), JSON.stringify(previews)),
    expect(card.text(orgOut.text) === 'If saved now, the type mapping is recorded as you selected it.' &&
      card.text(orgOut.note) === "Preview: worked out with Save's own validation after your last change. Nothing is written, no decision is recorded, and no name or time changes. Save SDD to project validates again.", JSON.stringify(orgOut)),
    expect(eq(actsReject, [[KEYS[0], 'accept'], [KEYS[1], 'accept'], [KEYS[2], 'accept'], [KEYS[2], 'reject']]), JSON.stringify(actsReject)),
    expect(sameBytes(Buffer.from(maskAt(built.bytes)), Buffer.from(maskAt(SDD_WITNESS))), 'the SDD is not minimal/sdd.jsonld except at'),
    expect(eq(sdd.mappings.map((m) => [m.key, m.acceptance.at]).sort((a, b) => (a[0] < b[0] ? -1 : 1)), [[KEYS[2], T14(6)], [KEYS[1], T14(2)], [KEYS[0], T14(1)]].sort((a, b) => (a[0] < b[0] ? -1 : 1))), JSON.stringify(sdd.mappings.map((m) => [m.key, m.acceptance.at]))));
});

// ---------- v1.1: a review committed with v3.0.0 (sdd-work/4, basis.version 3.0.0) is shown with a notice, not rebuilt ----------
const V300 = JSON.parse(text('src/test/fixtures/v300-build-project.json'));
const v300Backend = () => memoryBackend({ tree: treeFrom(V300.files) });
// The frozen project's files are dated 2026-12-21; what this release adds is dated after them.
let clock300 = Date.parse('2026-12-31T10:00:00Z');
const after300 = { now: () => new Date((clock300 += 1000)) };
// SDD-operator CV-O4 and RV-O1 (v1.1, the registrar's ruling ARCH-2026-12-30-011), word for word.
const V30_SPEC_TEXT = "This review was made with SDD v3.0, and this release does not rebuild it. The SDD is intact: this shows what it records. Its details open with SDD v3.0's page, or after a rebuild here: New SDD from this starts a new review, in which every mapping is decided again.";

await test('W-PRJ-Δ22: the frozen v3.0.0 project: its SDD shows what it records with the v3.0 notice, not the mismatch text; no review details; neither Export nor Remove review details; New SDD from this is enabled; opening writes nothing', async () => {
  const backend = v300Backend();
  const before = hashTree(backend.tree);
  const p = await pm(backend);
  const r = await p.evaluate();
  const { sdds } = await p.listSdds(r);
  await p.listDrafts(r);
  const entry = sdds.find((x) => x.path === V300.sdd.path);
  const o = await p.openSdd(V300.sdd.path, r);
  const view = savedReviewView(o);
  const work = await docAt(backend, V300.sdd.review);
  return all(
    expect(V30_REVIEW_TEXT === V30_SPEC_TEXT && text('spec/sdd-operator.md').includes(V30_SPEC_TEXT), 'the notice is not the spec\'s text'),
    expect(work.format === 'sdd-work/4' && work.basis.version === '3.0.0' && work.basis.termsSha256.startsWith('a9e01756') && isV30Review(work), `work ${work.format} ${JSON.stringify(work.basis)}`),
    expect(o.sha256 === V300.sdd.sha256 && o.sdd && o.sdd.sddVersion === 4 && sameBytes(o.bytes, Buffer.from(V300.files[V300.sdd.path], 'base64')), 'the SDD is not shown as it is saved'),
    expect(view.notice === V30_SPEC_TEXT && view.notice !== MISMATCH_TEXT, `notice ${JSON.stringify(view.notice)}`),
    expect(o.review === null && o.found === 1 && o.v30 === true, `review ${JSON.stringify({ review: Boolean(o.review), found: o.found, v30: o.v30 })}`),
    expect(view.exportReview === false && view.removeReview === false, `actions ${JSON.stringify(view)}`),
    expect(entry && p.rerunTarget(entry) === entry.schema?.newest && p.rerunTarget(entry) !== null, `New SDD from this ${JSON.stringify(entry?.schema)}`),
    expect(eq(hashTree(backend.tree), before), 'opening the frozen project or its SDD wrote something'));
});

await test('W-PRJ-Δ22 (control, W-PRJ-N): a review committed by this release (sdd-work/4, basis.version 3.1.0) is rebuilt and shown, with Export and Remove review details', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s);
  const out = await (await pm(backend)).commitSdd(s, { sddBytes: sddOf(s), confirmedHeads: s.doc.basis.heads });
  const p2 = await pm(backend);
  const o = await p2.openSdd(out.sdd.path, await p2.evaluate());
  const view = savedReviewView(o);
  const work = o.review ? o.review.file.doc : null;
  return all(
    expect(work && work.format === 'sdd-work/4' && work.basis.version === '3.1.0' && !isV30Review(work), `work ${JSON.stringify(work?.basis)}`),
    expect(o.review && !o.mismatch && o.v30 === false && sameBytes(o.review.op.buildSdd().bytes, o.bytes), 'not rebuilt'),
    expect(view.notice === null && view.exportReview && view.removeReview, `view ${JSON.stringify(view)}`));
});

await test('W-PRJ-Δ22: a v3.0 review is a sdd-work/4 file whose basis.version is major 3, minor 0; other versions and formats are not', async () => {
  const doc = (format, version) => ({ format, basis: { version }, committed: { sdd: 'sdd/x.jsonld' } });
  return all(
    expect(isV30Review(doc('sdd-work/4', '3.0.0')), '3.0.0'),
    expect(!isV30Review(doc('sdd-work/4', '3.1.0')) && !isV30Review(doc('sdd-work/4', '3.10.0')) && !isV30Review(doc('sdd-work/4', '30.0.0')), 'another release'),
    expect(!isV30Review(doc('sdd-work/3', '3.0.0')) && !isV30Review(doc('sdd-work/4', undefined)), 'another format, or no version'));
});

// SDD-operator CV-O4 and RV-O1 (v1.1, the registrar's text, 2026-12-30), word for word.
const OTHER_TERM_LIST_SPEC_TEXT = 'This SDD was made with an earlier release of SDD on another term list, so no mapping is carried: every mapping is open and is decided again. Build prompt makes the prompt for them.';
const REOPENED_SPEC_TEXT = 'Every mapping is carried. To change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.';
// As the view works out `same` for New SDD from this (site/project-view.mjs, onNewFrom).
const sameVersion = (p, entry) => p.rerunTarget(entry) === entry.schema?.path || Boolean(entry.schema?.sha256 && entry.schema.sha256 === entry.schema.newestSha256);

await test('W-PRJ-Δ22: New SDD from this on the v3.0 SDD (sddVersion 4, another term list) starts with the other-term-list text, never the carried text; every item is open and undecided, nothing is carried; the SDD and v3.0\'s work file are still byte-identical', async () => {
  const backend = v300Backend();
  const kept = [V300.sdd.path, V300.sdd.review].map((x) => [x, Buffer.from(V300.files[x], 'base64')]);
  const p = await pm(backend);
  const entry = (await p.listSdds(await p.evaluate())).sdds.find((x) => x.path === V300.sdd.path);
  const s = await p.newSddFrom(entry);
  const said = draftStartText(s, { earlier: entry.sddVersion === 3, same: sameVersion(p, entry) });
  const slots = s.op.state.skeleton.slots.map((x) => x.key);
  const untouched = [];
  for (const [x, b] of kept) untouched.push(sameBytes(await backend.read(x), b));
  return all(
    expect(OTHER_TERM_LIST_TEXT === OTHER_TERM_LIST_SPEC_TEXT && text('spec/sdd-operator.md').includes(OTHER_TERM_LIST_SPEC_TEXT), 'the text is not the registrar\'s, or not in spec/sdd-operator.md'),
    expect(entry.sddVersion === 4 && s.op.state.previous.sddVersion === 4, `sddVersion ${entry.sddVersion}`),
    expect(untouched.every(Boolean), 'the SDD or v3.0\'s work file changed'),
    expect(sameVersion(p, entry) && s.doc.basis.previous?.path === V300.sdd.path && s.op.state.previous.environment.termListSha256.startsWith('a9e01756') && s.doc.basis.termsSha256.startsWith('be994b77'), `basis ${JSON.stringify(s.doc.basis)}`),
    expect(said === OTHER_TERM_LIST_SPEC_TEXT && said !== REOPENED_SPEC_TEXT, `said ${JSON.stringify(said)}`),
    expect(slots.length === 3 && s.op.items().length === 0 && eq(s.op.openKeys(), slots) && s.op.carried().size === 0, `items ${JSON.stringify(s.op.items().map((it) => it.key))} open ${JSON.stringify(s.op.openKeys())}`));
});

await test('W-PRJ-Δ22: a rerun over the v3.0 SDD on a newer version of its schema also starts with the other-term-list text, and carries nothing', async () => {
  const backend = v300Backend();
  const p = await pm(backend, after300);
  const added = await p.addSchema(SCHEMA_V2);
  const entry = (await p.listSdds(await p.evaluate())).sdds.find((x) => x.path === V300.sdd.path);
  const s = await p.newSddFrom(entry);
  const said = draftStartText(s, { earlier: false, same: sameVersion(p, entry) });
  return all(
    expect(!sameVersion(p, entry) && s.doc.basis.structure.path === added.path, `not a rerun on the newer version ${JSON.stringify(entry.schema)}`),
    expect(said === OTHER_TERM_LIST_SPEC_TEXT, `said ${JSON.stringify(said)}`),
    expect(s.op.carried().size === 0, `carried ${s.op.carried().size}`));
});

await test('W-PRJ-Δ22: Rerun from current SDD (the schema\'s route) over the v3.0 SDD gives the same text; a version-3 SDD keeps its own', async () => {
  const backend = v300Backend();
  const p = await pm(backend);
  const entry = (await p.listSdds(await p.evaluate())).sdds.find((x) => x.path === V300.sdd.path);
  // As the schema's Rerun from current SDD calls it (site/project-view.mjs, onStart): the schema, and the current SDD.
  const s = await p.startSession({ input: { path: entry.schema.path }, previous: { path: V300.sdd.path } });
  const said = draftStartText(s, { earlier: Boolean(s.doc.basis.earlierSdd), same: true });
  const b2 = v200Backend();
  const p2 = await pm(b2, after200);
  await p2.addSchema(SCHEMA_V2);
  const entry2 = (await p2.listSdds(await p2.evaluate())).sdds.find((x) => x.path === V200.current);
  const d2 = await p2.newSddFrom(entry2);
  const said2 = draftStartText(d2, { earlier: entry2.sddVersion === 3, same: sameVersion(p2, entry2) });
  return all(
    expect(s.doc.basis.previous?.path === V300.sdd.path && s.op.carried().size === 0 && s.op.openKeys().length === 3, `basis ${JSON.stringify(s.doc.basis)}`),
    expect(said === OTHER_TERM_LIST_SPEC_TEXT, `said ${JSON.stringify(said)}`),
    expect(entry2.sddVersion === 3 && said2 === 'New SDD started.', `version 3 said ${JSON.stringify(said2)}`));
});

await test('W-PRJ-Δ22 (control): New SDD from this on an SDD of the bundled term list keeps "Every mapping is carried. …", every mapping carried; a rerun on a newer version keeps the rerun text', async () => {
  const backend = await newProject();
  const p = await pm(backend);
  await p.addSchema(SCHEMA);
  const s = await p.startSession({ input: p.candidates(await p.evaluate())[0] });
  relay(s);
  const out = await (await pm(backend)).commitSdd(s, { sddBytes: sddOf(s), confirmedHeads: s.doc.basis.heads });
  const p2 = await pm(backend);
  const entry = (await p2.listSdds(await p2.evaluate())).sdds.find((x) => x.path === out.sdd.path);
  const d = await p2.newSddFrom(entry);
  const said = draftStartText(d, { earlier: false, same: sameVersion(p2, entry) });
  await p2.addSchema(SCHEMA_V2);
  const entry2 = (await p2.listSdds(await p2.evaluate())).sdds.find((x) => x.path === out.sdd.path);
  const d2 = await p2.newSddFrom(entry2);
  const said2 = draftStartText(d2, { earlier: false, same: sameVersion(p2, entry2) });
  return all(
    expect(REOPENED_TEXT === REOPENED_SPEC_TEXT && said === REOPENED_SPEC_TEXT, `said ${JSON.stringify(said)}`),
    expect(d.op.carried().size === 3 && d.op.openKeys().length === 0, `carried ${d.op.carried().size}, open ${JSON.stringify(d.op.openKeys())}`),
    expect(!sameVersion(p2, entry2) && said2 === RERUN_TEXT && said2 === 'Rerun started: unchanged mappings are carried; the rest go into the next prompt.', `rerun said ${JSON.stringify(said2)}`));
});

let fails = 0;
for (const { name, ok, why } of results) {
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -- ' + why}`);
}
console.log(`\n${results.length - fails}/${results.length} passed`);
process.exitCode = fails ? 1 : 0;
