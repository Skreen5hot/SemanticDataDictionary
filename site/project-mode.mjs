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
// - v0.9 (prop-007 N-4; EPS's answer to SDD OS-10): Add schema detects the format (R-S25) and adds a Normalized Source
//   Contract to source/ as kind `nsc`, a Jira schema as kind `schema`. Contracts are candidates, named by `contractId`
//   and versioned among contracts of that `contractId`; New SDD from this reruns on the newest version.
// - v0.10 (prop-009 §4.3, SDD-operator CV-O4): sessions are saved as `sdd-work/3`. A format names the engine that wrote
//   it: a `sdd-work/2` file (rc.1, rc.2) is replayed by rc.2's session, core and resources, pinned in
//   vendor/sdd-v2.0.0-rc.2/, to list a draft and to rebuild a committed review; an unfinished `sdd-work/2` draft can be
//   continued by the current engine, and its file becomes `sdd-work/3` at its first write, every earlier act unchanged.
//   The review details (`sdd-relay-material/2`) carry the session's acts.
// - v1.0 (prop-008, SDD-operator CV-O4): sessions are saved as `sdd-work/4` (SDD version 4, acts on things). Each earlier
//   format is replayed by the engine that wrote it, with its own resources: `sdd-work/1` by v1.2.0, `sdd-work/2` by
//   v2.0.0-rc.2, `sdd-work/3` by v2.0.0 (vendor/sdd-v2.0.0/), to list a draft and to rebuild a committed review. No
//   earlier draft is continued here (their replies answer prompts this release no longer makes); each can be discarded.
//   A new SDD from a version-3 SDD starts with no previous SDD: nothing in it is carried (SDD R-S24). Review details are
//   `sdd-relay-material/3` for a `sdd-work/4` session, and the pinned engine's `sdd-relay-material/2` for earlier ones.

import { openProject, createProject, loadTree } from '../vendor/edge-project-store/src/project.mjs';
import { evaluate, sha256, parseJson, compare, parseRevisionName, parseArtifactName } from '../vendor/edge-project-store/src/contract.mjs';
import { createSession } from './session.mjs';
import { detectFormat } from '../src/core/parse.mjs';
import { NSC_FORMAT } from '../src/core/canonical.mjs';
// prop-006 Q3, condition 1: a sdd-work/1 file is replayed by the rules it was written under, v1.2.0's session and core,
// pinned byte for byte (vendor/sdd-v1.2.0/PROVENANCE.md), never by the current core.
import { createSession as createSessionV1 } from '../vendor/sdd-v1.2.0/site/session.mjs';
// prop-009 §4.3: a sdd-work/2 file is replayed by rc.2's session and core, with rc.2's resources, pinned byte for byte
// (vendor/sdd-v2.0.0-rc.2/PROVENANCE.md), never by the current core or resources.
import { createSession as createSessionRc2 } from '../vendor/sdd-v2.0.0-rc.2/site/session.mjs';
// prop-008 (v1.0): a sdd-work/3 file is replayed by v2.0.0's session and core (the final rc.3 code), with v2.0.0's
// resources, pinned byte for byte (vendor/sdd-v2.0.0/PROVENANCE.md).
import { createSession as createSessionV200 } from '../vendor/sdd-v2.0.0/site/session.mjs';
import { actsFromWork, RELAY_MATERIAL_FORMAT, NAME_FIRST_TEXT } from './session.mjs';

export const TOOL = 'sdd';
export const TOOL_VERSION = '3.1.0'; // SDD-operator W-PRJ-N (v1.1, the CCO 2.2 move; 3.0.0 at v1.0, 2.0.0 from N-4, 1.2.0 before)
/** The source/ kind of each input format SDD reads (R-S25; EPS's answer to SDD OS-10). */
export const SOURCE_KINDS = { schema: 'schema', nsc: 'nsc' };
export const WORK_FORMAT = 'sdd-work/4'; // prop-008 (v1.0): SDD version 4, things and the acts on them
/** The release whose engine and resources replay `sdd-work/2` files (vendor/sdd-v2.0.0-rc.2/). */
export const RC2_ENGINE = 'sdd-v2.0.0-rc.2';
/** The release whose engine and resources replay `sdd-work/3` files (vendor/sdd-v2.0.0/). */
export const V200_ENGINE = 'sdd-v2.0.0';
/**
 * rc.2's resources, by content: the sha256 of the prompt template's UTF-8 bytes and of each JSON resource's
 * JSON.stringify (vendor/sdd-v2.0.0-rc.2/). Used only when a caller supplies no pinned resources: the current ones then
 * replay sdd-work/2 files only if they are exactly rc.2's. v2.0.0's resources are the same content
 * (vendor/sdd-v2.0.0/PROVENANCE.md).
 */
const RC2_RESOURCES_SHA256 = {
  template: 'c5b9515519cab1909876f32c119e67bfeb563da0b7f1f48a09dfca5d5842662c',
  proposalSchema: 'e705b5181f246017db1db22f52ece7a056404e2e4e3340563752ffb03453b86b',
  atlassianSchema: 'f10acc92b2499d6947076fa5bda1be212ed863687858bd60917f3fc34a4263b1',
  termList: 'f31d2403ffb5f6edd734f270fac6516ea791f0914afa0d48a2a64843daa95560',
};
/**
 * Every work format this build reads: the engine that replays it (to list a draft and rebuild a committed review), the
 * sddVersion of the SDDs it can rebuild, and whether a draft can be continued. An old entry is never changed; a later
 * format gets its own. A sdd-work/1 draft's pasted replies answer v0.7 skeletons, whose bytes the current core no longer
 * writes, so it is listed with its counts and can be discarded. A sdd-work/2 draft is continued by the current engine
 * (its acts are acts of this release too) and is written as the current format from then on.
 */
const WORK_FORMATS = {
  'sdd-work/1': { sddVersion: 2, engine: 'v1.2.0', resumable: false },
  'sdd-work/2': { sddVersion: 3, engine: RC2_ENGINE, resumable: false },
  'sdd-work/3': { sddVersion: 3, engine: V200_ENGINE, resumable: false },
  'sdd-work/4': { sddVersion: 4, engine: 'current', resumable: true },
};
/** CV-O4 (v1.0): why an earlier draft cannot be continued here (RV-O1), by its format. */
export const DRAFT_NOT_CONTINUED_TEXT = {
  'sdd-work/1': 'This draft cannot be continued: it was started by an earlier release of SDD, whose replies answer prompts this release no longer makes. It can be discarded; start a new SDD from its schema.',
  'sdd-work/2': 'This draft cannot be continued: it was started by an earlier release of SDD, whose replies answer prompts this release no longer makes. It can be discarded; start a new SDD from its schema.',
  'sdd-work/3': "This draft was started by an earlier release (sdd-work/3, SDD v2.0.0-rc.3 to v2.x) and cannot be continued here. To finish it, open the project with that release's own page; or discard it and start a new SDD from its schema.",
};
/** CV-O4: a committed SDD whose work files name it but do not rebuild it, and one with no work file (RV-O1). */
export const MISMATCH_TEXT = 'Review details were found, but they don\'t rebuild this SDD. This shows what the SDD records.';
export const NO_REVIEW_TEXT = 'The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.';
/** CV-O4 (v1.1, ARCH-2026-12-30-011): an SDD whose review was committed under v3.0, which this release does not rebuild (RV-O1). */
export const V30_REVIEW_TEXT = "This review was made with SDD v3.0, and this release does not rebuild it. The SDD is intact: this shows what it records. Its details open with SDD v3.0's page, or after a rebuild here: New SDD from this starts a new review, in which every mapping is decided again.";
/**
 * CV-O4 (v1.1, ARCH-2026-12-30-011): a review committed under v3.0 is a sdd-work/4 file whose basis.version, the tool
 * version that wrote it, is a 3.0 release (major 3, minor 0). Its pastes answer Skeletons of the CCO 2.0 term list, which
 * this release does not bundle, so it is never replayed.
 */
export const isV30Review = (doc) => {
  const [major, minor] = String(doc?.basis?.version ?? '').split('.');
  return doc?.format === 'sdd-work/4' && Boolean(doc?.committed) && major === '3' && minor === '0';
};
/**
 * CV-O4: what the view of an opened SDD (openSdd) says in place of its review, and which review actions its ⋯ offers.
 * {notice: null | text, exportReview, removeReview}.
 */
export const savedReviewView = (o) => (o.review ? { notice: null, exportReview: true, removeReview: true }
  : o.v30 ? { notice: V30_REVIEW_TEXT, exportReview: false, removeReview: false }
    : { notice: o.mismatch ? MISMATCH_TEXT : NO_REVIEW_TEXT, exportReview: false, removeReview: o.found > 0 });
/** CV-O4 (rc.3 UX review): a draft started from an SDD on the same version of its schema, by either route. */
export const REOPENED_TEXT = 'Every mapping is carried. To change one, press Reconsider on it; Build prompt then makes a replacement prompt for it.';
/** CV-O4: a rerun on a newer version of the SDD's schema. */
export const RERUN_TEXT = 'Rerun started: unchanged mappings are carried; the rest go into the next prompt.';
/**
 * CV-O4, RV-O1 (v1.1, the registrar's text, 2026-12-30): a draft from New SDD from this, or from Rerun from current
 * SDD, whose previous SDD is sddVersion 4 and whose environment.termListSha256 is not the bundled term list's: nothing
 * is carried (SDD R-S17 R2).
 */
export const OTHER_TERM_LIST_TEXT = 'This SDD was made with an earlier release of SDD on another term list, so no mapping is carried: every mapping is open and is decided again. Build prompt makes the prompt for them.';
/**
 * CV-O4: the message a draft starts with, for New SDD from this and Rerun from current SDD alike. `earlier`: its
 * previous SDD is a version-3 SDD, which keeps its own text (EARLIER_SDD_TEXT is the draft's own); `same`: the draft is
 * on that SDD's own schema version. A draft over a version-4 SDD on another term list says so (OTHER_TERM_LIST_TEXT).
 */
export function draftStartText(work, { earlier = false, same = false } = {}) {
  const previous = work?.op?.state?.previous;
  if (earlier || !work?.doc?.basis?.previous) return 'New SDD started.';
  if (previous && previous.sddVersion === 4 && previous.environment?.termListSha256 !== work.doc.basis.termsSha256) return OTHER_TERM_LIST_TEXT;
  return same ? REOPENED_TEXT : RERUN_TEXT;
}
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
 * resources for the operator session; `resources.pinned['sdd-v2.0.0-rc.2']` holds rc.2's, for sdd-work/2 replay),
 * `onWrite(path)` (called before each file the commit creates).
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

  /**
   * rc.2's resources for sdd-work/2 replay: the pinned ones the caller supplies (the page bundles them,
   * tools/build-site.mjs), else the current ones if, and only if, their content is rc.2's. Otherwise there is no rc.2
   * engine, and a sdd-work/2 file cannot be replayed (a draft is listed with an error; a review is not shown).
   */
  const pinnedCache = new Map();
  function pinnedResources(engine, label) {
    if (!pinnedCache.has(engine)) {
      const pinned = resources.pinned?.[engine];
      const fingerprint = (r) => ({
        template: sha256(enc.encode(r.template)), proposalSchema: sha256(enc.encode(JSON.stringify(r.proposalSchema))),
        atlassianSchema: sha256(enc.encode(JSON.stringify(r.atlassianSchema))), termList: sha256(enc.encode(JSON.stringify(r.termList))),
      });
      pinnedCache.set(engine, pinned ?? (JSON.stringify(fingerprint(resources)) === JSON.stringify(RC2_RESOURCES_SHA256) ? resources : null));
    }
    if (!pinnedCache.get(engine)) throw new ProjectModeError('NO-ENGINE', `this page does not hold the resources of ${label}, which wrote this file`);
    return pinnedCache.get(engine);
  }
  /**
   * The operator session that replays a work file of `format` (WORK_FORMATS), with that engine's own resources (the
   * pinned ones the caller supplies; the page bundles them, tools/build-site.mjs). v1.2.0's are the v1.2 resources the
   * current page still holds for it (vendor/sdd-v1.2.0/PROVENANCE.md): the pinned rc.2 ones, whose content they are.
   */
  const ENGINES = {
    'v1.2.0': () => createSessionV1(resources.pinned?.[RC2_ENGINE] ?? resources),
    [RC2_ENGINE]: () => createSessionRc2(pinnedResources(RC2_ENGINE, 'v2.0.0-rc.2')),
    [V200_ENGINE]: () => createSessionV200(pinnedResources(V200_ENGINE, 'v2.0.0')),
    current: () => createSession(resources),
  };

  // ---------- §1: inputs ----------

  /**
   * Candidate inputs: registered artifacts SDD has a reader for: source files of kind `schema` (the Jira stopgap, O4)
   * and, from v0.9, of kind `nsc` (a Normalized Source Contract, N-4). Normalized schemas become candidates when SDD
   * has a reader for the Schema service's format (M3-9); until then they are not offered, so a normalized file is
   * never read as if it were a Jira schema. Newest first. Each says whether it is current and up to date in its own stage.
   */
  function candidates(report) {
    const out = [];
    for (const a of report.artifacts) {
      const kind = parseArtifactName(a.path.split('/').at(-1))?.kind; // the report names the stage; the kind is in the name (R-B3)
      if (!(a.stage === 'source' && (kind === SOURCE_KINDS.schema || kind === SOURCE_KINDS.nsc))) continue;
      out.push({ path: a.path, sha256: a.sha256, stage: a.stage, kind, current: a.inStageCurrent, upToDate: a.upToDate });
    }
    // Newest first: by the time in the file name (R-B3), then by path. With one kind this is the path order; with a
    // contract beside a Jira schema (v0.9) the kind prefix no longer orders them.
    const timeOf = (p) => parseArtifactName(p.split('/').at(-1))?.time ?? '';
    return out.sort((x, y) => compare(timeOf(y.path), timeOf(x.path)) || compare(y.path, x.path));
  }

  /**
   * R-W7: adds a schema file to source/ (any tool may). Returns {path, sha256}. v0.9 (N-4): the format is detected as
   * C-S1 detects it (R-S25): a contract is added as kind `nsc`, a Jira schema as kind `schema`; bytes that are neither
   * are refused (E-USAGE, with the core's detail) and nothing is written.
   */
  async function addSchema(bytes) {
    let format;
    try { format = detectFormat(bytes); } catch (e) { throw new ProjectModeError(e?.code ?? 'E-USAGE', e?.detail ?? e?.message ?? 'not a schema'); }
    const kind = format === NSC_FORMAT ? SOURCE_KINDS.nsc : SOURCE_KINDS.schema;
    return project.addSource({ kind, ext: 'json', bytes });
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
      if (!doc || !Object.hasOwn(WORK_FORMATS, doc.format) || doc.project !== project.projectId || typeof doc.session !== 'string') continue;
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
      // prop-009 §4.3: a continued sdd-work/2 draft is written as the current format; its earlier acts are unchanged.
      doc.format = WORK_FORMAT;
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
        // CV-O2, CV-O3 (2026-12-14, Q-D3): an act the session refused for want of a name is not recorded: a replay
        // (which allows an earlier page's unnamed act) would otherwise make it.
        if (result && result.message === NAME_FIRST_TEXT && !result.ok) return result;
        // Typing a name is recorded as the last of a run (the name each later act bears is unchanged). V-O1 (2026-12-13;
        // J-M6-2; W-PRJ-Δ15): a committed null-equivalents entry is an act of its own, kept in order with its time, never
        // folded into the next.
        const last = doc.acts.at(-1);
        if (last && last[0] === method && method === 'setName') doc.acts.pop();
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

  /**
   * Replays a work file's acts through a fresh operator session: by default the engine of the file's format
   * (WORK_FORMATS); `engine` 'current' to continue a draft. The open acts take their bytes from the project.
   */
  async function replay(doc, report, engine = WORK_FORMATS[doc.format].engine) {
    const op = ENGINES[engine]();
    const bytesFor = {};
    for (const role of ['previous', 'structure']) {
      const b = doc.basis[role];
      if (!b) continue;
      const bytes = await backend.read(b.path);
      if (!bytes || sha256(bytes) !== b.sha256) throw new ProjectModeError('BASIS-GONE', `${b.path} is no longer the file this session started from`, { path: b.path });
      bytesFor[role] = bytes;
    }
    // CV-O2, CV-O3 (2026-12-14): an act is replayed as it was made, one an earlier page recorded with no name included
    // (the save then refuses it rather than filling it in); after the replay a person's act needs a name again.
    if (op.state) op.state.replaying = true;
    try {
      for (const [method, ...args] of doc.acts) {
        if (OPENERS[method]) op[method](bytesFor[OPENERS[method]]);
        else op[method](...args);
      }
    } finally {
      if (op.state) op.state.replaying = false;
    }
    return op;
  }

  /**
   * Starts a session on `input` ({path}); `previous` ({path}) or null. Opens the previous SDD first (C-S7). v1.0
   * (CV-O4, SDD R-S24): a previous SDD of version 3, which this release neither carries nor reads, is not opened: the
   * session starts with no previous SDD, every item open, and its basis names that SDD as `earlierSdd`.
   */
  async function startSession({ input, previous = null }) {
    const report = await evaluateNow();
    const structure = await readArtifact(report, input.path);
    let prevBytes = previous ? await readArtifact(report, previous.path) : null;
    let earlierSdd = null;
    if (prevBytes) {
      const parsed = parseJson(prevBytes);
      if (parsed.ok && parsed.value?.sddVersion === 3) {
        earlierSdd = { path: previous.path, sha256: sha256(prevBytes), sddVersion: 3 };
        previous = null;
        prevBytes = null;
      }
    }
    const id = randomId();
    const doc = {
      format: WORK_FORMAT, project: project.projectId, session: id, writer: randomId(), seq: 0, savedAt: null,
      basis: {
        structure: { path: input.path, sha256: sha256(structure) },
        previous: previous ? { path: previous.path, sha256: sha256(prevBytes) } : null,
        heads: report.stages.sdd.heads.map(headHash).sort(compare),
        termsSha256, tool: TOOL, version: TOOL_VERSION,
        ...(earlierSdd ? { earlierSdd } : {}),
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
    if (!WORK_FORMATS[file.doc.format]?.resumable) {
      throw new ProjectModeError('EARLIER-FORMAT', DRAFT_NOT_CONTINUED_TEXT[file.doc.format], { format: file.doc.format });
    }
    const report = await evaluateNow();
    const op = await replay(file.doc, report, 'current');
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
      // A newer version of the same schema (CV-O4: among schemas of its name; for a contract, among contracts of its
      // contractId). A name not read yet (no listing since) is not used to tell schemas apart.
      const sameName = (c) => !nameCache.has(c.sha256) || !nameCache.has(input.sha256) || nameCache.get(c.sha256) === nameCache.get(input.sha256);
      const newer = candidates(report).filter((c) => c.stage === input.stage && c.kind === kindOf(input.path) && c.path > input.path && c.current !== false && sameName(c));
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
    // A previous SDD that C-S7 refused with this input (for example one from another source format, R-S17) was set
    // aside by the session: nothing was carried from it, so it is not recorded as this SDD's history.
    if (s.doc.basis.previous && s.op.state.previousBytes) inputs.push({ role: 'previous', relation: 'history', path: s.doc.basis.previous.path });
    // expectedHeads (EPS module v0.2.0, registrar's decision of 2026-11-07): EPS writes nothing unless the heads it
    // finds are the ones the person confirmed, which closes the window between this check and EPS's own.
    let result;
    try {
      result = await project.commit('sdd', {
        artifacts: [{ role: 'sdd', kind: 'sdd', ext: 'jsonld', bytes: sddBytes, generation: 'assisted', inputs }],
        expectedHeads: report.stages.sdd.heads,
      });
    } catch (e) {
      if (e?.code !== 'HEADS-CHANGED') throw e;
      const fresh = await evaluateNow();
      throw new ProjectModeError('D2-HEADS-MOVED', 'Another SDD was saved to this project since you started.', { was: confirmed, now: fresh.stages.sdd.heads.map(headHash).sort(compare), current: fresh.stages.sdd.current });
    }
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

  /**
   * R-W3 from the page: the person chose one SDD among the heads of a conflicted stage. `expectedHeads` (revision
   * paths): the heads the person chose among; EPS refuses with HEADS-CHANGED if they differ when it writes.
   */
  async function mergeChoice(path, expectedHeads) {
    return project.merge('sdd', { current: [{ role: 'sdd', path }], ...(expectedHeads ? { expectedHeads } : {}) });
  }

  // ---------- prop-006: what the page shows (schemas, SDDs, drafts; an SDD's review) ----------
  // Everything below only reads. Opening an SDD replays its work file without attaching it, so nothing is written:
  // no draft, no lock, no timestamp (prop-006 added check 1).

  const isoOf = (path) => {
    const t = parseArtifactName(path.split('/').at(-1))?.time; // 20261107T100002Z
    return t ? `${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6, 8)}T${t.slice(9, 11)}:${t.slice(11, 13)}:${t.slice(13, 15)}Z` : null;
  };
  const nameCache = new Map(); // sha256 → the schema's own name (it is in the bytes, so a hash fixes it)
  /** An input's name as C-S1 reads it: a Jira schema's `schemaName`, a contract's `contractId` (v0.9). */
  function schemaNameOf(bytes, sha) {
    if (!nameCache.has(sha)) {
      const op = createSession(resources);
      op.openSchema(bytes);
      const src = op.state.inventory?.source;
      nameCache.set(sha, (src?.format === NSC_FORMAT ? src.contractId : src?.schemaName) ?? null);
    }
    return nameCache.get(sha);
  }

  /**
   * Schemas (prop-006 §1.1, P4): each candidate with its own name, the version among the schemas of that name (in the
   * order they were added, 1 for the first) and when it was added. Newest first. `newest` is the newest of its name.
   * v0.9: a contract is named by its `contractId` and versioned among contracts of that `contractId` (its kind is
   * part of the group, so a contract and a Jira schema never share versions).
   */
  async function listSchemas(report) {
    const out = [];
    for (const c of [...candidates(report)].reverse()) { // oldest first, to number the versions
      let name = null;
      try { name = schemaNameOf(await readArtifact(report, c.path), c.sha256); } catch { /* listed by its path */ }
      const same = out.filter((x) => x.kind === c.kind && x.name === name);
      out.push({ ...c, name, version: same.length + 1, addedAt: isoOf(c.path) });
    }
    for (const s of out) s.newest = out.filter((x) => x.kind === s.kind && x.name === s.name).at(-1).path;
    return out.reverse();
  }

  /** The SDDs each head of the SDD stage makes current, read from the head revisions (EPS lists none for a conflict). */
  async function headSdds(report) {
    const out = [];
    for (const head of report.stages.sdd.heads) {
      const parsed = parseJson((await backend.read(head)) ?? new Uint8Array());
      out.push({ head, sdds: parsed.ok && Array.isArray(parsed.value.current) ? parsed.value.current.map((c) => c.path) : [] });
    }
    return out;
  }

  /**
   * SDDs (prop-006 §1.1): every committed SDD with its schema (name, version, path), when it was saved, who accepted
   * its mappings, and whether it is current. A file EPS reports as never committed (W-UNCOMMITTED, a leftover of an
   * interrupted save) is not an SDD of the project and is not listed. `conflicted`: the stage has two heads; each
   * head's SDD is then marked `head`. Newest first.
   */
  async function listSdds(report) {
    const schemas = await listSchemas(report);
    const leftovers = new Set(report.diagnostics.filter((d) => d.code === 'W-UNCOMMITTED').map((d) => d.path));
    const conflicted = report.stages.sdd.status === 'conflicted';
    const inHeads = new Set(conflicted ? (await headSdds(report)).flatMap((x) => x.sdds) : []);
    const sdds = [];
    for (const a of report.artifacts) {
      if (a.stage !== 'sdd' || leftovers.has(a.path)) continue;
      const entry = { path: a.path, sha256: a.sha256, savedAt: isoOf(a.path), current: a.inStageCurrent === true, head: inHeads.has(a.path), upToDate: a.upToDate, schema: null, name: null, acceptors: [], sddVersion: null };
      try {
        const sdd = JSON.parse(dec.decode(await readArtifact(report, a.path)));
        entry.sddVersion = sdd.sddVersion ?? null;
        entry.name = (sdd.source?.format === NSC_FORMAT ? sdd.source?.contractId : sdd.source?.schemaName) ?? null;
        const by = (sdd.mappings ?? []).map((m) => m.acceptance).filter(Boolean).sort((x, y) => compare(y.at ?? '', x.at ?? ''));
        entry.acceptors = [...new Set(by.map((x) => x.by))];
        const rec = parseJson((await backend.read(`${a.path}.record.jsonld`)) ?? new Uint8Array());
        const structure = rec.ok ? (rec.value.inputs ?? []).find((i) => i.role === 'structure') : null;
        const schema = structure ? schemas.find((s) => s.path === structure.path) : null;
        // CV-O4 (rc.3, W-PRJ-Δ14): a version of the SDD's schema is one of the same kind and name. When the SDD's own
        // file is no longer in the project (deleted outside the page), another version of it, re-added or newer, is.
        const kind = sdd.source?.format === NSC_FORMAT ? SOURCE_KINDS.nsc : SOURCE_KINDS.schema;
        const ofName = schema ?? (entry.name !== null ? schemas.find((s) => s.kind === kind && s.name === entry.name) : null);
        const newest = ofName ? schemas.find((s) => s.path === ofName.newest) : null;
        if (structure) {
          entry.schema = { path: structure.path, sha256: schema?.sha256 ?? sdd.source?.sha256 ?? null, version: schema?.version ?? null,
            newest: ofName?.newest ?? null, newestSha256: newest?.sha256 ?? null };
        }
      } catch { /* listed by its path */ }
      sdds.push(entry);
    }
    sdds.sort((x, y) => compare(y.path, x.path));
    return { sdds, conflicted };
  }

  /**
   * Q1 (registrar ruling, 2026-11-07): New SDD from an SDD starts a rerun on the newest version of its schema.
   * v0.9 (N-4): EPS never reports a source/ input superseded (EPS R-E6), so this is how a rerun is offered when a newer
   * version of a schema or contract is added. Until rc.3 it was disabled when the SDD was from that version (nothing
   * could change); since Reconsider it starts there too.
   *
   * The schema a new SDD from `entry` starts on: the newest version of its schema in the project, the SDD's own
   * version included (rc.3 UX review: from the same version every mapping is carried and any can be reconsidered, as
   * Rerun from current SDD does), or null when no version of it is in the project.
   */
  function rerunTarget(entry) {
    return entry?.schema?.newest ?? null;
  }

  /** Starts a draft that reruns `entry` (from listSdds) on the newest version of its schema. */
  async function newSddFrom(entry) {
    const target = rerunTarget(entry);
    if (!target) throw new ProjectModeError('NOTHING-TO-RERUN', 'The schema this SDD was made from is not in this project.');
    return startSession({ input: { path: target }, previous: { path: entry.path } });
  }

  /**
   * Drafts (prop-006 §3): unfinished sessions, each replayed (never attached) to count its items. Per draft: its
   * files (more than one when saved on two PCs, D4), its slots, decided and undecided counts, and its findings
   * (D1, D2, D5). A draft that cannot be replayed carries `error`.
   */
  async function listDrafts(report) {
    await listSchemas(report); // the names D1 compares (CV-O4: a newer version of the same schema)
    const { sessions, unreadable } = await listSessions();
    const drafts = [];
    for (const s of sessions.filter((x) => x.status !== 'committed')) {
      const f = s.files[0];
      const d = { id: s.id, files: s.files, diverged: s.diverged, savedAt: s.savedAt, startedAt: null, name: null, schemaPath: f.doc.basis.structure.path, slots: 0, decided: 0, undecided: 0, findings: staleness(f.doc, report), error: null, resumable: WORK_FORMATS[f.doc.format].resumable };
      try {
        const op = await replay(f.doc, report);
        const src = op.state.inventory?.source;
        d.name = (src?.format === NSC_FORMAT ? src.contractId : src?.schemaName) ?? null;
        d.slots = op.state.skeleton ? op.state.skeleton.slots.length : 0;
        d.decided = op.items().filter((it) => it.decision).length;
        d.undecided = d.slots - d.decided;
      } catch (e) { d.error = e?.code ?? e?.name ?? 'error'; }
      drafts.push(d);
    }
    return { drafts, unreadable };
  }

  // Q3, condition 1 (registrar ruling): a work file is replayed by the rules of its own format (WORK_FORMATS), and it can
  // only show the review of an SDD of the sddVersion that format was written under (src/test/fixtures/m3-build-project.json
  // holds a project written by the M3 build).

  /**
   * Opens an SDD read-only (prop-006 §2). Returns {path, sha256, bytes, sdd, review, copies, found, mismatch}:
   * - `review` is {file, op}: a work file whose replay rebuilds the SDD byte for byte, or null;
   * - when several do (copies of one session, D4), the earliest saved, then by file name, and `copies` counts the rest;
   * - `found` counts work files that name this SDD; `mismatch` is true when some do but none rebuilds it;
   * - `v30` (v1.1) is true when, besides, one of them is a review committed under v3.0 (isV30Review), never replayed.
   * Writes nothing.
   */
  async function openSdd(path, report) {
    const bytes = await readArtifact(report, path);
    const sdd = JSON.parse(dec.decode(bytes));
    const { sessions } = await listSessions();
    const files = sessions.flatMap((s) => s.files).filter((f) => f.doc.committed?.sdd === path);
    const matches = [];
    for (const f of files) {
      const r = WORK_FORMATS[f.doc.format];
      if (!r || sdd.sddVersion !== r.sddVersion || isV30Review(f.doc)) continue;
      try {
        const op = await replay(f.doc, report);
        const built = op.buildSdd().bytes;
        if (built && sameBytes(built, bytes)) matches.push({ file: f, op });
      } catch { /* not a review of this SDD */ }
    }
    matches.sort((a, b) => compare(a.file.doc.savedAt ?? '', b.file.doc.savedAt ?? '') || compare(a.file.name, b.file.name));
    return {
      path, sha256: sha256(bytes), bytes, sdd,
      review: matches[0] ?? null, copies: Math.max(0, matches.length - 1),
      found: files.length, mismatch: files.length > 0 && matches.length === 0,
      v30: matches.length === 0 && files.some((f) => isV30Review(f.doc)),
    };
  }

  /** Remove review details (prop-006 §3): every work file that names this SDD. The SDD and its record stay. */
  async function removeReview(path) {
    const { sessions } = await listSessions();
    const names = sessions.flatMap((s) => s.files).filter((f) => f.doc.committed?.sdd === path).map((f) => f.name);
    for (const n of names) await removeSession(n);
    return names;
  }

  /** Discard draft (prop-006 §3): every file of an unfinished session. Refuses a session that was saved to the project. */
  async function discardDraft(id) {
    const { sessions } = await listSessions();
    const s = sessions.find((x) => x.id === id);
    if (!s) throw new ProjectModeError('BAD-ARGUMENT', `no draft ${id}`);
    if (s.files.some((f) => f.doc.status === 'committed')) throw new ProjectModeError('BAD-ARGUMENT', 'this session was saved to the project');
    for (const f of s.files) await removeSession(f.name);
  }

  /**
   * The relay material of a session (§3.1), for the person to keep: prompts, pasted replies, check reports and (v0.10,
   * `sdd-relay-material/2`) the acts, each with its name and time (site/session.mjs `actLog`). A session of an engine
   * that kept no act log (sdd-work/1, sdd-work/2 replayed by its own engine) has its acts read from its work file.
   * v1.0: a `sdd-work/4` session's are `sdd-relay-material/3` (its acts on things included); an earlier one's are what its
   * pinned engine replays, `sdd-relay-material/2`.
   */
  function relayMaterial(s) {
    const st = s.op.state;
    return {
      format: s.doc.format === WORK_FORMAT ? RELAY_MATERIAL_FORMAT : 'sdd-relay-material/2', project: project.projectId, session: s.doc.session, basis: s.doc.basis,
      prompts: st.prompts.map((p) => ({ kind: p.kind, batch: p.batch, round: p.round, sha256: p.sha256, text: p.text })),
      replies: st.pastes.map((b) => dec.decode(b)),
      checkReports: st.reports.map((r) => r.report),
      acts: Array.isArray(st.acts) ? st.acts : actsFromWork(s.doc.acts),
    };
  }

  return {
    projectId: project.projectId, level: project.level,
    evaluate: evaluateNow, candidates, currentSdd, readArtifact,
    addSchema, listSessions, startSession, resumeSession, removeSession,
    staleness, commitSdd, mergeChoice, relayMaterial,
    listSchemas, listSdds, headSdds, listDrafts, openSdd, rerunTarget, newSddFrom, removeReview, discardDraft,
    termsSha256,
  };
}

