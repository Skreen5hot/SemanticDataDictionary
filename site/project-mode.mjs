// site/project-mode: SDD v1.2 project mode (ADR-010, prop-005 §1–§4) over the vendored EPS module. No DOM. The
// backend, the clock and the source of randomness are supplied, so the same code runs over a folder the person picked
// (browser backend), and over the memory backend in tests.
//
// - Inputs (§1): an SDD is built from one registered artifact: a normalized schema, or on the stopgap (O4) a Jira
//   Assets import schema in source/. SDD never writes normalized/.
// - Commit (§2): the SDD bytes, kind `sdd`, generation `assisted`, a `structure` dependency on the input and, on a
//   rerun, a `history` input on the previous SDD; one revision whose parents are the heads the person confirmed.
// - Work (§3): one file per work session, sdd/work/session-<id>.json, holding the session's acts. Resuming replays the
//   acts through a fresh operator session (site/session.mjs is pure), which rebuilds prompts, pastes, reports and
//   decisions exactly. Saves are serialized, and a save first checks that the file still holds the bytes this page
//   last wrote (D3).
// - Detection (§4): D1–D6 are computed from a fresh evaluation and the session's basis.

import { openProject, createProject, loadTree } from '../vendor/edge-project-store/src/project.mjs';
import { evaluate, sha256, parseJson, compare, parseRevisionName, parseArtifactName } from '../vendor/edge-project-store/src/contract.mjs';
import { createSession } from './session.mjs';

export const TOOL = 'sdd';
export const TOOL_VERSION = '1.2.0';
export const WORK_FORMAT = 'sdd-work/1';
const WORK_DIR = 'sdd/work';
const SESSION_NAME = /^session-([a-z0-9]{12})([^/\\]*)\.json$/; // the rest is a OneDrive copy suffix, never a path
const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: false });
const sameBytes = (a, b) => a && b && a.length === b.length && a.every((x, i) => x === b[i]);
const headHash = (headPath) => parseRevisionName(headPath.split('/').at(-1)).sha256;

/** A project-mode refusal or detection the page shows in words. `code` is SDD's own (below) or the EPS writer's. */
export class ProjectModeError extends Error {
  constructor(code, message, detail = {}) {
    super(message);
    this.code = code;
    this.detail = detail;
  }
}

/**
 * Makes `backend`'s folder a project (R-P2). `id` is a new `urn:uuid:` IRI and `name` a label. Refuses a folder
 * that is already a project (PROJECT-EXISTS).
 */
export async function createNewProject(backend, { id, name, now = () => new Date() }) {
  await createProject(backend, { id, name, createdAt: now().toISOString().replace(/\.\d{3}Z$/, 'Z') });
}

/** Serialized bytes of a work file: canonical JSON, so the same session state always gives the same bytes. */
export const workBytes = (doc) => enc.encode(JSON.stringify(doc, null, 2) + '\n');

/**
 * Opens project mode over `backend`. Options: `now()` (a Date), `randomId()` (12 lowercase alphanumerics),
 * `removeWork(name)` (deletes a work file; the EPS backend interface has no delete), `resources` (bundled SDD
 * resources for the operator session), `onWrite(path)` (called before each file the commit creates).
 */
export async function openProjectMode(backend, { now = () => new Date(), randomId, removeWork, resources, onWrite = () => {} }) {
  if (typeof randomId !== 'function') throw new TypeError('randomId');
  // A backend that reports each new file, so the page can show "1 of 3 … 3 of 3" (§6). Work files are replaced,
  // never created through this path, and temporary files are not counted.
  const watched = Object.create(backend);
  watched.create = (path, bytes) => { if (!path.split('/').at(-1).startsWith('.')) onWrite(path); return backend.create(path, bytes); };
  const project = await openProject(watched, { tool: TOOL, version: TOOL_VERSION, responsibilities: ['sdd-author'], now });

  const evaluateNow = async () => evaluate(await loadTree(backend));
  const termsSha256 = createSession(resources).terms.termsSha256;

  // ---------- §1: inputs ----------

  /**
   * Candidate inputs: registered artifacts SDD has a reader for. In v1.2 that is the Jira stopgap only: source files
   * of kind `schema` (O4). Normalized schemas become candidates when SDD has a reader for the Schema service's format
   * (M3-9); until then they are not offered, so a normalized file is never read as if it were a Jira schema. Newest
   * first. Each says whether it is current and up to date in its own stage.
   */
  function candidates(report) {
    const out = [];
    for (const a of report.artifacts) {
      const kind = parseArtifactName(a.path.split('/').at(-1))?.kind; // the report names the stage; the kind is in the name (R-B3)
      if (!(a.stage === 'source' && kind === 'schema')) continue;
      out.push({ path: a.path, sha256: a.sha256, stage: a.stage, kind, current: a.inStageCurrent, upToDate: a.upToDate });
    }
    return out.sort((x, y) => compare(y.path, x.path));
  }

  /** R-W7: adds a schema file to source/ (any tool may). Returns {path, sha256}. */
  async function addSchema(bytes) {
    return project.addSource({ kind: 'schema', ext: 'json', bytes });
  }

  /** The SDD the stage currently makes current, when the stage has exactly one head with one SDD: a rerun's previous. */
  function currentSdd(report) {
    const s = report.stages.sdd;
    if (s.status === 'empty' || s.heads.length !== 1 || s.current.length !== 1) return null;
    const a = report.artifacts.find((x) => x.path === s.current[0]);
    return a ? { path: a.path, sha256: a.sha256 } : null;
  }

  /** The bytes of a registered artifact, checked against the evaluation's hash (never trusted from the caller). */
  async function readArtifact(report, path) {
    const a = report.artifacts.find((x) => x.path === path);
    if (!a) throw new ProjectModeError('INPUT-NOT-REGISTERED', `${path} is not a registered artifact`);
    const bytes = await backend.read(path);
    if (!bytes || sha256(bytes) !== a.sha256) throw new ProjectModeError('INPUT-CHANGED', `${path} changed since the project was read`);
    return bytes;
  }

  // ---------- §3: work sessions ----------

  /** Work files found in sdd/work/, grouped by the session id inside each (D4: a sync copy keeps the id). */
  async function listSessions() {
    let listing;
    try { listing = (await backend.list(WORK_DIR)) ?? []; } catch (e) { return { sessions: [], unreadable: [{ name: WORK_DIR, error: e?.name ?? e?.code ?? 'UNKNOWN' }] }; }
    const byId = new Map();
    const unreadable = [];
    for (const e of listing) {
      if (e.type !== 'file' || !SESSION_NAME.test(e.name)) continue;
      let bytes;
      try { bytes = await backend.read(`${WORK_DIR}/${e.name}`); } catch (err) { unreadable.push({ name: e.name, error: err?.name ?? err?.code ?? 'UNKNOWN' }); continue; } // D6
      const parsed = bytes ? parseJson(bytes) : { ok: false };
      const doc = parsed.ok ? parsed.value : null;
      if (!doc || doc.format !== WORK_FORMAT || doc.project !== project.projectId || typeof doc.session !== 'string') continue;
      if (!byId.has(doc.session)) byId.set(doc.session, []);
      byId.get(doc.session).push({ name: e.name, doc, bytes, copy: SESSION_NAME.exec(e.name)[1] !== doc.session || SESSION_NAME.exec(e.name)[2] !== '' });
    }
    const sessions = [...byId.entries()].map(([id, files]) => ({
      id,
      files: files.sort((a, b) => compare(a.name, b.name)),
      diverged: files.length > 1, // D4: the same session in two files; nothing is merged automatically
      savedAt: files.map((f) => f.doc.savedAt).sort(compare).at(-1),
      status: files.every((f) => f.doc.status === 'committed') ? 'committed' : 'active',
    }));
    sessions.sort((a, b) => compare(b.savedAt, a.savedAt) || compare(a.id, b.id));
    return { sessions, unreadable };
  }

  /**
   * A work session: the operator session plus the work file behind it. Acts go through `act(name, ...args)`, which
   * applies them and records them; `save()` writes the file (serialized, D3-checked).
   */
  function attach(doc, name, op, lastWritten) {
    let queue = Promise.resolve();
    let pending = false;
    let stopped = null; // a D3 detection stops autosave until the person chooses
    let lastError = null;

    async function writeNow() {
      if (stopped) throw stopped;
      const existing = await backend.read(`${WORK_DIR}/${name}`).catch(() => undefined);
      if (lastWritten !== null && existing !== undefined && !sameBytes(existing, lastWritten)) {
        stopped = new ProjectModeError('WORK-CHANGED', 'This session was saved from another page or PC since this page last saved it.', { name });
        throw stopped;
      }
      if (lastWritten === null && existing) {
        stopped = new ProjectModeError('WORK-CHANGED', 'A work file with this name already exists.', { name });
        throw stopped;
      }
      doc.seq += 1;
      doc.savedAt = now().toISOString().replace(/\.\d{3}Z$/, 'Z');
      const bytes = workBytes(doc);
      await project.work.write('sdd', name, bytes);
      lastWritten = bytes;
    }

    /** Serialized: at most one save runs; acts during a save are written by the next one. Never rejects. */
    function save() {
      if (pending) return queue;
      pending = true;
      queue = queue.then(async () => {
        pending = false;
        try { await writeNow(); lastError = null; } catch (e) { lastError = e; }
      });
      return queue;
    }

    return {
      doc, name, op,
      get lastError() { return lastError; },
      get stopped() { return stopped; },
      /** Applies an act to the operator session and records it. Returns the session method's result. */
      act(method, ...args) {
        const result = op[method](...args);
        // Typing a name or null-equivalents is one act per keystroke; only the last of a run is kept (same result).
        const last = doc.acts.at(-1);
        if (last && last[0] === method && (method === 'setName' || (method === 'setNullEquivalents' && last[1] === args[0]))) doc.acts.pop();
        doc.acts.push([method, ...args]);
        return result;
      },
      save,
      /** The work file's bytes as this page last wrote them (null before the first save). */
      get lastWritten() { return lastWritten; },
      /** D3 resolution: stop using this file and continue the same work in a new session file (never overwrites). */
      forkAsNew() {
        const id = randomId();
        const forked = { ...doc, session: id, writer: randomId(), seq: 0, acts: [...doc.acts] };
        return attach(forked, `session-${id}.json`, op, null);
      },
    };
  }

  const OPENERS = { openSchema: 'structure', openPrevious: 'previous' };

  /** Replays a work file's acts through a fresh operator session. The open acts take their bytes from the project. */
  async function replay(doc, report) {
    const op = createSession(resources);
    const bytesFor = {};
    for (const role of ['previous', 'structure']) {
      const b = doc.basis[role];
      if (!b) continue;
      const bytes = await backend.read(b.path);
      if (!bytes || sha256(bytes) !== b.sha256) throw new ProjectModeError('BASIS-GONE', `${b.path} is no longer the file this session started from`, { path: b.path });
      bytesFor[role] = bytes;
    }
    for (const [method, ...args] of doc.acts) {
      if (OPENERS[method]) op[method](bytesFor[OPENERS[method]]);
      else op[method](...args);
    }
    return op;
  }

  /** Starts a session on `input` ({path}); `previous` ({path}) or null. Opens the previous SDD first (C-S7). */
  async function startSession({ input, previous = null }) {
    const report = await evaluateNow();
    const structure = await readArtifact(report, input.path);
    const prevBytes = previous ? await readArtifact(report, previous.path) : null;
    const id = randomId();
    const doc = {
      format: WORK_FORMAT, project: project.projectId, session: id, writer: randomId(), seq: 0, savedAt: null,
      basis: {
        structure: { path: input.path, sha256: sha256(structure) },
        previous: previous ? { path: previous.path, sha256: sha256(prevBytes) } : null,
        heads: report.stages.sdd.heads.map(headHash).sort(compare),
        termsSha256, tool: TOOL, version: TOOL_VERSION,
      },
      status: 'active', committed: null, acts: [],
    };
    const op = createSession(resources);
    const s = attach(doc, `session-${id}.json`, op, null);
    if (prevBytes) s.act('openPrevious', prevBytes);
    s.act('openSchema', structure);
    // The open acts are recorded without their bytes: the basis names the files, and replay reads them back.
    doc.acts = doc.acts.map(([m]) => [m]);
    await s.save();
    return s;
  }

  /** Resumes the session in one work file (the person chose it when a session is diverged, D4). */
  async function resumeSession(file) {
    const report = await evaluateNow();
    const op = await replay(file.doc, report);
    const doc = JSON.parse(JSON.stringify(file.doc));
    doc.writer = randomId(); // this page is a new writer of the same session (D3 compares bytes, not writers)
    return attach(doc, file.name, op, file.bytes);
  }

  /** Removes a work file (§3.1). The page has already said what this discards. */
  async function removeSession(name) {
    if (!SESSION_NAME.test(name)) throw new ProjectModeError('BAD-ARGUMENT', `not a session file: ${name}`);
    if (typeof removeWork !== 'function') throw new ProjectModeError('NO-REMOVE', 'This page cannot delete files in this folder.');
    await removeWork(name);
  }

  // ---------- §4: detection ----------

  /** D1, D2, D5 for a session's basis against a fresh evaluation. Each finding: {code, …}. */
  function staleness(doc, report) {
    const findings = [];
    const byPath = new Map(report.artifacts.map((a) => [a.path, a]));
    const input = byPath.get(doc.basis.structure.path);
    const kindOf = (p) => parseArtifactName(p.split('/').at(-1))?.kind;
    if (!input || input.sha256 !== doc.basis.structure.sha256) findings.push({ code: 'D1-INPUT-GONE', path: doc.basis.structure.path });
    else {
      if (input.inStageCurrent === false) findings.push({ code: 'D1-INPUT-SUPERSEDED', path: input.path });
      if (input.upToDate === false) findings.push({ code: 'D1-INPUT-OUT-OF-DATE', path: input.path, reasons: input.staleBecause });
      const newer = candidates(report).filter((c) => c.stage === input.stage && c.kind === kindOf(input.path) && c.path > input.path && c.current !== false);
      if (newer.length) findings.push({ code: 'D1-NEWER-INPUT', path: input.path, newer: newer.map((c) => c.path) });
    }
    const heads = report.stages.sdd.heads.map(headHash).sort(compare);
    if (heads.join() !== doc.basis.heads.join()) findings.push({ code: 'D2-HEADS-MOVED', was: doc.basis.heads, now: heads, current: report.stages.sdd.current });
    if (doc.basis.termsSha256 !== termsSha256 || doc.basis.version !== TOOL_VERSION) {
      findings.push({ code: 'D5-TOOL-CHANGED', was: { termsSha256: doc.basis.termsSha256, version: doc.basis.version }, now: { termsSha256, version: TOOL_VERSION } });
    }
    return findings;
  }

  // ---------- §2: commit ----------

  /**
   * Commits the session's SDD. `confirmedHeads` are the sdd/ heads the person confirmed (normally the basis heads;
   * after a D2 confirmation, the heads the dialog named). Refuses when the heads differ now (D2: never supersede a
   * newer SDD without confirmation), then checks the written revision's parents (the window around a commit, §4).
   * Returns {revision, sdd: {path, sha256}, superseded: [...] (heads that arrived during the commit)}.
   */
  async function commitSdd(s, { sddBytes, confirmedHeads }) {
    const report = await evaluateNow();
    const heads = report.stages.sdd.heads.map(headHash).sort(compare);
    const confirmed = [...confirmedHeads].sort(compare);
    if (heads.join() !== confirmed.join()) {
      throw new ProjectModeError('D2-HEADS-MOVED', 'Another SDD was saved to this project since you started.', { was: confirmed, now: heads, current: report.stages.sdd.current });
    }
    const inputs = [{ role: 'structure', relation: 'dependency', path: s.doc.basis.structure.path }];
    if (s.doc.basis.previous) inputs.push({ role: 'previous', relation: 'history', path: s.doc.basis.previous.path });
    const result = await project.commit('sdd', {
      artifacts: [{ role: 'sdd', kind: 'sdd', ext: 'jsonld', bytes: sddBytes, generation: 'assisted', inputs }],
    });
    // After: the parents EPS wrote are the heads it found when it started writing. A head that arrived in between was
    // superseded by this commit; say so (never silent).
    const revBytes = await backend.read(result.revision);
    const parsed = revBytes ? parseJson(revBytes) : { ok: false };
    const parents = parsed.ok ? [...parsed.value.parents].sort(compare) : null;
    const superseded = parents === null ? [] : parents.filter((p) => !confirmed.includes(p));
    s.doc.status = 'committed';
    s.doc.committed = { sdd: result.artifacts[0].path, revision: result.revision };
    await s.save();
    return { revision: result.revision, sdd: result.artifacts[0], superseded };
  }

  /** R-W3 from the page: the person chose one SDD among the heads of a conflicted stage. */
  async function mergeChoice(path) {
    return project.merge('sdd', { current: [{ role: 'sdd', path }] });
  }

  /** The relay material of a session (§3.1): prompts, pasted replies and check reports, for the person to keep. */
  function relayMaterial(s) {
    const st = s.op.state;
    return {
      format: 'sdd-relay-material/1', project: project.projectId, session: s.doc.session, basis: s.doc.basis,
      prompts: st.prompts.map((p) => ({ kind: p.kind, batch: p.batch, round: p.round, sha256: p.sha256, text: p.text })),
      replies: st.pastes.map((b) => dec.decode(b)),
      checkReports: st.reports.map((r) => r.report),
    };
  }

  return {
    projectId: project.projectId, level: project.level,
    evaluate: evaluateNow, candidates, currentSdd, readArtifact,
    addSchema, listSessions, startSession, resumeSession, removeSession,
    staleness, commitSdd, mergeChoice, relayMaterial,
    termsSha256,
  };
}

