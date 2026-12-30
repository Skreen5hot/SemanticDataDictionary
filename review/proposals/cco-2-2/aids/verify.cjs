// CCO 2.2 move (SDD v1.1, rule C): checks of the re-issue, independent of gen.cjs's own assertions. Written by Claude
// (an agent, the reference generator) at the registrar's direction, 2026-12-30. It reads the issued files, the v1.0
// files (git, at V10) and the specification's stated outcomes; it shares no code with src/ and reads nothing there.
//   1. the 264 registered witness files of v1.0: which changed (230 expected, by kind and folder) and which kept (34);
//   2. superseded/v10/: byte for byte v1.0's bytes, the same relative path, one per changed file and no other;
//   3. rule C (2): every pasted reply is its v1.0 bytes with skeletonSha256's value replaced, and nothing else; the three
//      restated inputs (rule C (3), item 4) differ further only in the members W-CS6-Δ69 (v1.1) states;
//   4. no current witness names a9e01756, 7cfdfbfe or the v1.0 digest of a re-issued file; every embedded digest names
//      a current file (SDD-F50);
//   5. every prompt and repair prompt is v1.0's with the new CATALOGUE: Δ_C bytes, the same lines elsewhere but the
//      digests;
//   6. every other file equals v1.0's once digests, the term-list pins and the one changed label are masked, except
//      the files whose outcome the specification restates; those are listed with what changed;
//   7. the stated outcomes of §4 of the delegate's record, read from the issued files.
// Usage: node review/proposals/cco-2-2/aids/verify.cjs <repoRoot>
'use strict';
const fs = require('fs'), path = require('path'), c = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || '.');
const V10 = 'b099b5daa371f4ea24911c99d630f2fe7d09f30d';
const h = (b) => c.createHash('sha256').update(b).digest('hex');
const W = 'fixtures/witnesses/';
const cur = (rel) => fs.readFileSync(path.join(ROOT, rel));
const old = (rel) => { try { return execFileSync('git', ['-C', ROOT, 'show', V10 + ':' + rel], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const fails = []; const ok = (cond, label) => { if (!cond) fails.push(label); return cond; };
const out = [];

// the v1.0 registry rows for fixtures/witnesses/ (not superseded)
const svc10 = old('spec/sdd-service.md').toString();
const rows = [...svc10.matchAll(/^\| `(fixtures\/witnesses\/(?!superseded\/)[^`]+)` \| ([^|]+) \| `([0-9a-f]{64})` \|/gm)].map((m) => ({ file: m[1], ver: m[2].trim(), sha: m[3] }));
ok(rows.length === 264, `264 registered witness files at v1.0 (found ${rows.length})`);
for (const r of rows) ok(h(old(r.file)) === r.sha, 'v1.0 registry hash recomputes: ' + r.file);

// 1. changed and kept
const kind = (n) => /skeleton/.test(n) ? 'Skeletons' : /^prompt-set/.test(n) ? 'PromptSets' : /prompt/.test(n) ? 'Prompts and repair prompts' : /proposal/.test(n) ? 'Pasted replies' : /check-report/.test(n) ? 'CheckReports' : /^sdd/.test(n) ? 'SDDs' : /^rerun-plan/.test(n) ? 'Rerun plans' : /inventory/.test(n) ? 'Inventories' : 'Key lists';
const changed = rows.filter((r) => h(cur(r.file)) !== r.sha), kept = rows.filter((r) => h(cur(r.file)) === r.sha);
const tally = {}; for (const r of changed) { const [fo, n] = r.file.slice(W.length).split('/'); const k = kind(n); tally[k] = tally[k] || {}; tally[k][fo] = (tally[k][fo] || 0) + 1; }
out.push(['changed', changed.length], ['kept', kept.length], ['by kind and folder', JSON.stringify(tally)]);
ok(changed.length === 230 && kept.length === 34, '230 re-issued, 34 kept');
ok(kept.every((r) => /inventory/.test(r.file) || /keys-(open|rerun)\.json$/.test(r.file)), 'the 34 kept are the inventories and the two key lists');
out.push(['changed at Ver 8 / 1.0', changed.filter((r) => r.ver === '8').length + ' / ' + changed.filter((r) => r.ver === '1.0').length]);
// the delegate's list (record §5)
const rec = cur('review/proposals/cco-2-2/spec.md').toString();
const listed = new Set(); for (const fo of ['full', 'hostile', 'minimal', 'nsc']) { const m = new RegExp('^- `' + fo + '/` \\(\\d+\\): (.*)$', 'm').exec(rec); for (const x of m[1].matchAll(/`([^`]+)`/g)) listed.add(fo + '/' + x[1]); }
const mine = new Set(changed.map((r) => r.file.slice(W.length)));
ok(listed.size === 230 && [...listed].every((x) => mine.has(x)) && [...mine].every((x) => listed.has(x)), 'the 230 equal the record §5 list');

// 2. superseded/v10/
const walk = (d) => fs.existsSync(d) ? fs.readdirSync(d).flatMap((n) => { const p = path.join(d, n); return fs.statSync(p).isDirectory() ? walk(p) : [p]; }) : [];
const sup = walk(path.join(ROOT, W, 'superseded/v10')).map((p) => path.relative(ROOT, p).split(path.sep).join('/'));
ok(sup.length === 230, 'superseded/v10/ holds 230 files');
for (const r of changed) { const to = W + 'superseded/v10/' + r.file.slice(W.length); ok(fs.existsSync(path.join(ROOT, to)) && h(cur(to)) === r.sha, 'superseded/v10 copy is v1.0 byte for byte: ' + to); }
for (const s of sup) ok(old(s) === null, 'superseded/v10 file is new (none existed at v1.0): ' + s);

// 3. rule C (2) and (3): pastes
const RESTATED = {
  'full/proposal-person-sides.txt': [['"key": "at:Person/Manager",\n      "relation": "cco:ont00001993"', '"key": "at:Person/Manager",\n      "relation": "cco:ont00001813"']],
};
for (const x of ['a', 'b']) RESTATED[`full/proposal-person-${x}.txt`] = [
  ['"class": "bfo:BFO_0000015"', '"class": "cco:ont00001180"'],
  [`"rationale": "Reply ${x}: Person read as a process."`, `"rationale": "Reply ${x} (a test of a wrong reading): the Person type classified as an organization."`, 2],
  ['"referentClass": "bfo:BFO_0000015"', '"referentClass": "cco:ont00001180"'],
  ['"relation": "bfo:BFO_0000063"', '"relation": "cco:ont00001794"'],
  [`"rationale": "Reply ${x}: a person precedes their manager."`, `"rationale": "Reply ${x} (a test of a wrong reading): Manager mapped as has subsidiary."`],
];
const skMap = new Map(); for (const r of changed) if (/skeleton/.test(r.file)) skMap.set(r.sha, h(cur(r.file)));
let pastes = 0;
for (const r of changed.filter((x) => /proposal/.test(x.file))) {
  pastes++;
  let t = old(r.file).toString(); const m = [...t.matchAll(/"skeletonSha256": "([0-9a-f]{64})"/g)];
  ok(m.length === 1 && skMap.has(m[0][1]), 'paste names one re-issued skeleton: ' + r.file);
  t = t.replace(m[0][0], `"skeletonSha256": "${skMap.get(m[0][1])}"`);
  for (const [a, b, n = 1] of RESTATED[r.file.slice(W.length)] || []) { ok(t.split(a).length - 1 === n, `restated member occurs ${n}x: ${r.file}: ${a}`); t = t.split(a).join(b); }
  ok(Buffer.from(t).equals(cur(r.file)), 'rule C (2)/(3): ' + r.file);
}
out.push(['pastes checked (rule C (2), three with (3))', pastes]);

// 4. digests
const curHashes = new Set(); for (const p of walk(path.join(ROOT, 'fixtures'))) curHashes.add(h(fs.readFileSync(p)));
for (const x of ['ontology/term-list.json', 'context/sdd-v2.jsonld', 'context/sdd-v3.jsonld']) curHashes.add(h(cur(x)));
const oldShas = new Set(changed.map((r) => r.sha));
const TERMS = JSON.parse(cur('ontology/term-list.json')).terms_sha256; let embedded = 0; const unissuedInv = [];
for (const r of rows) {
  const s = cur(r.file).toString();
  ok(!s.includes('a9e01756') && !s.includes('7cfdfbfe'), 'no v1.0 pin: ' + r.file);
  for (const [d] of s.matchAll(/(?<![0-9a-f])[0-9a-f]{64}(?![0-9a-f])/g)) ok(!oldShas.has(d), 'no v1.0 digest of a re-issued file: ' + r.file + ' ' + d.slice(0, 8));
  // file digests (SDD-F50): the Sha256 members that name a governed file, a prompt's skeleton: and previous: lines, a
  // PromptSet entry's sha256 and a decision's report (itemSha256 and contractSha256 are item hashes, not file digests)
  const named = [...s.matchAll(/"(skeleton|inventory|prompt|proposal|checkReport|previousSdd)Sha256": "([0-9a-f]{64})"/g)].map((m) => m[2])
    .concat([...s.matchAll(/^(?:skeleton|previous): ([0-9a-f]{64})$/gm)].map((m) => m[1]), [...s.matchAll(/"(?:sha256|report)": "([0-9a-f]{64})"/g)].filter(() => /prompt-set/.test(r.file)).map((m) => m[1]));
  // a rerun plan's inventorySha256 may name an inventory C-S7 reads but no witness issues (as at v1.0): then it is v1.0's
  const o10 = old(r.file).toString();
  for (const d of named) { embedded++; if (!curHashes.has(d) && /rerun-plan/.test(r.file) && o10.includes('"inventorySha256": "' + d + '"') && s.includes('"inventorySha256": "' + d + '"')) { unissuedInv.push(r.file.slice(W.length) + ' ' + d.slice(0, 8)); continue; } ok(curHashes.has(d), 'embedded digest names a current file: ' + r.file + ' ' + d.slice(0, 8)); }
}

out.push(['embedded file digests checked', embedded], ['plans naming an unissued inventory (as at v1.0)', unissuedInv.join(', ')]);

// 5. prompts
const catOf = (p) => p.slice(p.indexOf('-----BEGIN CATALOGUE-----\n') + 26, p.indexOf('-----END CATALOGUE-----'));
const mask = (s) => s.replace(/(?<![0-9a-f])[0-9a-f]{64}(?![0-9a-f])/g, '<sha>').replace(/a9e01756|be994b77/g, '<t8>').replace(/7cfdfbfe5dde13be7a0fd99b52711bdb0cdee3fb|cb4d874a0c6bb022b076ec7f714b4ae04d01db62/g, '<ot>').replace(/Directive Information Content Entity|Prescriptive Information Content Entity/g, '<965>');
let prompts = 0; let CAT;
for (const r of changed.filter((x) => /prompt/.test(x.file) && !/prompt-set/.test(x.file))) {
  prompts++; const o = old(r.file).toString(), n = cur(r.file).toString();
  ok(Buffer.byteLength(n) - Buffer.byteLength(o) === -1839, 'prompt is 1,839 bytes shorter: ' + r.file);
  if (CAT === undefined) CAT = catOf(n); ok(catOf(n) === CAT, 'one CATALOGUE in every prompt: ' + r.file);
  ok(mask(o.replace(catOf(o), '')) === mask(n.replace(catOf(n), '')), 'prompt equals v1.0 but the CATALOGUE and digests: ' + r.file);
}
const lines = CAT.split(/^# .*\n/m).slice(1).map((s) => s.split('\n').filter(Boolean).length);
out.push(['prompts and repair prompts checked', prompts], ['CATALOGUE sha256, bytes, lines', h(CAT) + ', ' + Buffer.byteLength(CAT) + ', ' + lines.join('/')]);
ok(h(CAT) === 'af556dac17fcba0e712b690b430c4ac3cbd3e15b3bedff74367ae7b7320b2aa2' && Buffer.byteLength(CAT) === 58667 && lines.join() === '1282,154,177', 'the CATALOGUE as the record states (58,667 bytes, 1,282/154/177)');

// 6. every other file: equal to v1.0 under the mask, or listed
const differs = [];
for (const r of changed.filter((x) => !/prompt|proposal/.test(x.file) || /prompt-set/.test(x.file))) {
  const o = old(r.file).toString(), n = cur(r.file).toString();
  if (mask(o) !== mask(n)) differs.push(r.file.slice(W.length));
}
out.push(['files that differ from v1.0 beyond digests, pins and the 965 label', differs.length + ': ' + differs.join(', ')]);

// 7. the stated outcomes
const J = (rel) => JSON.parse(cur(W + rel));
const ent = (xs) => JSON.stringify(xs.map((e) => [e.code, e.key, e.value]));
const TAIL = ' Membership of Agent is not shown by class; decide whether the relation holds for these things.';
const M = {
  dept: 'relation cco:ont00001939 (is affiliated with) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent), nor that cco:ont00001180 (Organization) is a subclass of cco:ont00001017 (Agent).' + TAIL,
  owner: 'relation cco:ont00001925 (is used by) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent).' + TAIL,
  uses: 'relation cco:ont00001813 (uses) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent).' + TAIL,
  deptOrg: 'relation cco:ont00001939 (is affiliated with) is admitted with an Agent warning: the term list does not state that cco:ont00001180 (Organization) is a subclass of cco:ont00001017 (Agent).' + TAIL,
  hasAgent: 'relation cco:ont00001833 (has agent) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent).' + TAIL,
  hasAffiliate: 'relation cco:ont00001977 (has affiliate) is admitted with an Agent warning: the term list does not state that cco:ont00001180 (Organization) is a subclass of cco:ont00001017 (Agent), nor that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent).' + TAIL,
};
const ICE9 = ['W-CHK-THING-ICE', 't9', 'cco:ont00000853'], DEPT = ['W-CHK-RANGE-AGENT', 'at:Person/Department', 'cco:ont00001939'], OWNER = ['W-CHK-RANGE-AGENT', 'at:Hardware/Owner', 'cco:ont00001925'];
const report = (rel, status, errs, warns, msgs, label) => {
  const o = J(rel); const g = o.warnings.filter((w) => w.code === 'W-CHK-RANGE-AGENT');
  const pass = ok(o.status === status && ent(o.errors) === JSON.stringify(errs) && ent(o.warnings) === JSON.stringify(warns) && g.length === Object.keys(msgs).length && g.every((w) => w.message === msgs[w.key]) && o.termListSha256 === TERMS, `${label} (${rel})`);
  out.push(['outcome ' + label, pass ? 'pass' : 'FAIL ' + o.status + ' ' + ent(o.errors) + ' ' + ent(o.warnings)]);
};
report('full/check-report-valid.jsonld', 'validated', [], [ICE9, DEPT, OWNER], { 'at:Person/Department': M.dept, 'at:Hardware/Owner': M.owner }, 'W-CS4-Δ15');
report('full/check-report-range.jsonld', 'rejected', [['E-CHK-RANGE', 'at:Person/Manager', 'bfo:BFO_0000056']], [ICE9, DEPT, OWNER], { 'at:Person/Department': M.dept, 'at:Hardware/Owner': M.owner }, 'W-CS4-Δ5');
report('full/check-report-agent.jsonld', 'validated', [], [ICE9, DEPT, ['W-CHK-RANGE-AGENT', 'at:Person/Manager', 'cco:ont00001798']], { 'at:Person/Department': M.deptOrg, 'at:Person/Manager': 'relation cco:ont00001798 (is supervised by) is admitted with an Agent warning: the term list does not state that cco:ont00001017 (Agent) is a subclass of cco:ont00001262 (Person).' + TAIL }, 'W-CS4-Δ32');
report('full/check-report-things.jsonld', 'validated', [], [ICE9, DEPT, OWNER], { 'at:Person/Department': M.dept, 'at:Hardware/Owner': M.owner }, 'W-CS4-Δ38');
report('full/check-report-batch1-process.jsonld', 'validated', [], [['W-CHK-GENERIC', 't6', 'bfo:BFO_0000015'], DEPT, OWNER], { 'at:Person/Department': M.dept, 'at:Hardware/Owner': M.owner }, 'W-CS6-Δ16 input');
report('nsc/check-report-jira-users.jsonld', 'validated', [], [['W-CHK-RANGE-AGENT', 'att:#/issues/[]/fields/assignee', 'cco:ont00001833']], { 'att:#/issues/[]/fields/assignee': M.hasAgent }, 'W-CS7-Δ17 input');
report('nsc/check-report-two-entities.jsonld', 'validated', [], [['W-CHK-RANGE-AGENT', 'att:team/lead', 'cco:ont00001977']], { 'att:team/lead': M.hasAffiliate }, 'W-CS7-Δ10 input');
report('full/check-report-person-sides.jsonld', 'validated', [], [['W-CHK-RANGE-UNRESOLVED', 'at:Person/Department', 'bfo:BFO_0000063'], ['W-CHK-RANGE-AGENT', 'at:Person/Manager', 'cco:ont00001813'], ['W-CHK-RANGE-UNRESOLVED', 'at:Hardware/Owner', 'cco:ont00001984']], { 'at:Person/Manager': M.uses }, 'W-CS6-Δ69 (a) check');
for (const x of ['a', 'b']) report(`full/check-report-person-${x}.jsonld`, 'validated', [], [['W-CHK-RANGE-UNRESOLVED', 'at:Person/Department', 'cco:ont00001939'], ['W-CHK-RANGE-UNRESOLVED', 'at:Hardware/Owner', 'cco:ont00001925']], {}, `reply ${x} (W-CS6-Δ69 (b))`);
ok(J('full/check-report-person-sides.jsonld').previousSddSha256 === h(cur(W + 'full/sdd.jsonld')), 'W-CS6-Δ69 (a): previousSddSha256 is full/sdd.jsonld');
// the label
const P965 = "class cco:ont00000965 (Prescriptive Information Content Entity) is information content; assess the thing's evidence and rationale before accepting it.";
for (const rel of ['minimal/check-report-thing-ice.jsonld', 'minimal/check-report-two-things-ice.jsonld', 'minimal/check-report-chain.jsonld']) {
  const w = J(rel).warnings.filter((e) => e.value === 'cco:ont00000965'); ok(w.length >= 1 && w.every((e) => e.code === 'W-CHK-THING-ICE' && e.message === P965), 'W-CS4-Δ30 label: ' + rel);
  out.push(['label 965 ' + rel, w.length + ' message(s)']);
}
{ const all = rows.filter((r) => /check-report/.test(r.file)).flatMap((r) => J(r.file.slice(W.length)).warnings.concat(J(r.file.slice(W.length)).errors)); ok(!all.some((e) => /Directive/.test(e.message)), 'no report quotes the old label'); }
// the SDDs
const SDD_TERMS = (o) => o.environment.termListSha256 === TERMS && o.environment.ontologyTemplateCommit === 'cb4d874a0c6bb022b076ec7f714b4ae04d01db62';
for (const r of rows.filter((x) => /\/sdd[^/]*\.jsonld$/.test(x.file))) ok(SDD_TERMS(J(r.file.slice(W.length))), 'SDD environment pins: ' + r.file);
const mp = (o, k) => o.mappings.find((m) => m.key === k), th = (o, k) => o.things.find((t) => t.key === k);
const A = h(cur(W + 'full/check-report-person-a.jsonld')), B = h(cur(W + 'full/check-report-person-b.jsonld'));
const RA = (x) => `Reply ${x} (a test of a wrong reading): the Person type classified as an organization.`, RM = (x) => `Reply ${x} (a test of a wrong reading): Manager mapped as has subsidiary.`;
const sddCase = (rel, pFrom, mFrom, label) => {
  const o = J(rel), p = mp(o, 'ot:Person'), m = mp(o, 'at:Person/Manager'), t = th(o, 'ot:Person'); const R = { a: A, b: B };
  const pass = ok(p.referentClass === 'cco:ont00001180' && t.class === 'cco:ont00001180' && m.relation === 'cco:ont00001794' && p.provenance.checkReportSha256 === R[pFrom] && t.provenance.checkReportSha256 === R[pFrom] && m.provenance.checkReportSha256 === R[mFrom]
    && p.rationale === RA(pFrom) && t.rationale === RA(pFrom) && m.rationale === RM(mFrom) && !o.open.length, label + ' (' + rel + ')');
  out.push(['outcome ' + label, pass ? 'pass' : 'FAIL']);
};
sddCase('full/sdd-person-two-replies.jsonld', 'b', 'a', 'W-CS6-Δ82 / W-PRO1-Δ14');
sddCase('full/sdd-person-tie-a.jsonld', 'a', 'a', 'W-CS6-Δ101 (a)');
sddCase('full/sdd-person-tie-b.jsonld', 'b', 'b', 'W-CS6-Δ101 (b)');
{ const o = J('full/sdd-person-two-replies.jsonld'); ok(mp(o, 'ot:Person').acceptance.by === 'Aaron Damiano' && mp(o, 'at:Person/Manager').acceptance.by === 'Dana', 'W-CS6-Δ82: each with its own name'); }

// 8. the registry (spec/sdd-service.md §11), as rule C states it: the 230 rows Ver 1.1 with the new hashes, the 34 as at
// v1.0, every superseded row recomputing, superseded/v10/'s 230 rows Current in v1.0
{ const svc = cur('spec/sdd-service.md').toString(); let n11 = 0, nSup = 0, bad = 0;
  for (const m of svc.matchAll(/^\| `([^`]+)` \| ([^|]+) \| `([0-9a-f]{64})` \|/gm)) {
    const [, file, ver, hh] = m; if (!fs.existsSync(path.join(ROOT, file))) { bad++; continue; }
    if (h(cur(file)) !== hh) { bad++; fails.push('registry row does not recompute: ' + file); }
    if (file.includes('/superseded/v10/')) { nSup++; ok(ver.trim() === 'v1.0', 'superseded/v10 row Current in v1.0: ' + file); }
    else if (changed.some((r) => r.file === file)) { n11++; ok(ver.trim() === '1.1', 'Ver 1.1: ' + file); }
    else if (rows.some((r) => r.file === file)) ok(ver.trim() === rows.find((r) => r.file === file).ver, 'kept row keeps its Ver: ' + file); }
  out.push(['registry rows at Ver 1.1 / superseded/v10 rows / rows not recomputing', n11 + ' / ' + nSup + ' / ' + bad]);
  ok(n11 === 230 && nSup === 230 && bad === 0, 'registry: 230 at Ver 1.1, 230 superseded/v10 rows, every row recomputes');
  // no prose prefix of a re-issued file's v1.0 hash is left in either document (outside the full hashes of the superseded rows)
  for (const d of ['spec/sdd-service.md', 'spec/sdd-operator.md']) { const t = cur(d).toString().replace(/[0-9a-f]{64}/g, '');
    const left = changed.map((r) => r.sha.slice(0, 8)).filter((x) => new RegExp('(?<![0-9a-zA-Z])' + x + '(?![0-9a-zA-Z])').test(t));
    ok(!left.length, d + ': no v1.0 prefix of a re-issued file left: ' + left.join(' ')); } }

for (const [k, v] of out) console.log(k.padEnd(48), v);
console.log(fails.length ? `FAIL: ${fails.length}\n` + fails.slice(0, 40).join('\n') : 'ok: every check passes');
process.exitCode = fails.length ? 1 : 0;
