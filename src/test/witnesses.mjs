// Witness runner for C-S1..C-S7 (and the W-JS1..W-JS4 chains through the CLI).
// Runs the CLI as a subprocess and compares outputs byte for byte, or checks the stated expectation.
// Usage: node src/test/witnesses.mjs   (from the repository root). Writes only under src/.witness-tmp (removed).

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { contractDigest } from '../../vendor/nsc/src/rules-provenance.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CLI = path.join(ROOT, 'src', 'cli', 'sdd.mjs');
const TMP = path.join(ROOT, 'src', '.witness-tmp');
const W = (p) => path.join(ROOT, 'fixtures', 'witnesses', p);
const F = (p) => path.join(ROOT, 'fixtures', 'jira-assets', p);
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP);
let n = 0;
const tmp = (name) => path.join(TMP, `${n++}-${name}`);
const put = (name, content) => { const p = tmp(name); fs.writeFileSync(p, content); return p; };

function sdd(...args) {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: 'buffer' });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr.toString('utf8') };
}
const json = (buf) => JSON.parse(buf.toString('utf8'));
const read = (p) => fs.readFileSync(p);
const same = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const results = [];
function witness(id, fn) {
  let ok, why;
  try {
    const r = fn();
    ok = r === true;
    why = r === true ? '' : String(r);
  } catch (e) {
    ok = false;
    why = e.stack || String(e);
  }
  results.push({ id, ok, why });
}
const expect = (cond, msg) => (cond ? true : msg);
const all = (...checks) => { for (const c of checks) if (c !== true) return c; return true; };

// ---------- C-S1 ----------
witness('W-CS1-N', () => {
  const r = sdd('parse', F('minimal-organization.json'));
  return all(expect(r.status === 0, `exit ${r.status}`), expect(same(r.stdout, read(W('minimal/inventory.jsonld'))), 'bytes differ'));
});
const errCase = (id, file, errors) => witness(id, () => {
  const r = sdd('parse', F(file));
  const v = json(r.stdout);
  return all(expect(r.status === 1, `exit ${r.status}`), expect(v.objectTypes.length === 0 && v.attributes.length === 0, 'non-empty'),
    expect(eq(v.errors, errors), `errors ${JSON.stringify(v.errors)}`));
});
errCase('W-CS1-Δ1', 'invalid/missing-attribute-type.json', [{ code: 'E-SRC-SHAPE', pointer: '/schema/objectSchema/objectTypes/0/attributes/1', keyword: 'required', detail: 'type' }]);
errCase('W-CS1-Δ2', 'invalid/unknown-reference-target.json', [{ code: 'E-SRC-REF-TARGET', key: 'at:Person/Manager', value: 'Employee' }]);
errCase('W-CS1-Δ3', 'invalid/mapping-unknown-attribute.json', [{ code: 'E-SRC-MAP-ATTR', key: 'ot:Organization', value: 'Budget' }]);
errCase('W-CS1-Δ4', 'invalid/duplicate-object-type-name.json', [{ code: 'E-SRC-DUP-TYPE', key: 'ot:Person' }]);
witness('W-CS1-Δ5', () => {
  const r = sdd('parse', F('synthetic-it-assets-externalids.json'));
  const v = json(r.stdout);
  const org = v.objectTypes.find((t) => t.name === 'Organization');
  const cc = v.attributes.find((a) => a.owner === org.key && a.name === 'Cost Center');
  return all(expect(r.status === 0, `exit ${r.status}`), expect(v.source.identification === 'externalId', 'identification'),
    expect(org.key === 'ot:object-type~1organization', org.key), expect(cc.key === 'at:object-type-attribute~1organization~1cost-center', cc.key),
    expect(same(r.stdout, read(W('full/inventory-externalids.jsonld'))), 'bytes differ from full/inventory-externalids.jsonld'));
});
witness('W-CS1-Δ6', () => {
  const r = sdd('parse', F('synthetic-it-assets.json'));
  const v = json(r.stdout);
  const got = v.flags.map((f) => [f.code, f.key, f.container ?? (f.attributes ? f.attributes.join(', ') : null)]);
  const want = [
    ['FL-CONTAINMENT', 'ot:Blade Server', 'ot:Server'], ['FL-CONTAINMENT', 'ot:Hard Drive', 'ot:Server'],
    ['FL-INHERITED-USE', 'ot:Blade Server', 'Asset Tag'], ['FL-INHERITED-USE', 'ot:Hard Drive', 'Serial Number'],
    ['FL-INHERITED-USE', 'ot:Laptop', 'Asset Tag, Owner, Purchase Cost, Purchase Date, Serial Number, Status'],
    ['FL-INHERITED-USE', 'ot:Server', 'Asset Tag, Location'], ['FL-NO-LABEL', 'ot:Scan Event', null],
    ['FL-SELECT-VALUES-UNKNOWN', 'at:Hardware/Status', null], ['FL-UNMAPPED-TYPE', 'ot:Hardware', null],
  ];
  return all(expect(r.status === 0, `exit ${r.status}`), expect(eq(got, want), JSON.stringify(got)),
    expect(v.attributes.some((a) => a.key === 'at:Server/Ports~1Protocols'), 'Ports key'),
    expect(same(r.stdout, read(W('full/inventory.jsonld'))), 'bytes differ from full/inventory.jsonld'));
});
errCase('W-CS1-Δ7', 'invalid/unknown-attribute-type.json', [{ code: 'E-SRC-SHAPE', pointer: '/schema/objectSchema/objectTypes/0/attributes/1/type', keyword: 'enum', detail: 'currency' }]);
errCase('W-CS1-Δ8', 'invalid/reference-without-target.json', [{ code: 'E-SRC-SHAPE', pointer: '/schema/objectSchema/objectTypes/1/attributes/6', keyword: 'required', detail: 'referenceObjectTypeName' }]);
errCase('W-CS1-Δ9', 'invalid/mapping-unknown-type.json', [{ code: 'E-SRC-MAP-TYPE', key: null, value: 'Printer' }]);
errCase('W-CS1-Δ10', 'invalid/duplicate-attribute-name.json', [{ code: 'E-SRC-DUP-ATTR', key: 'at:Organization/Cost Center' }]);
errCase('W-CS1-Δ11', 'invalid/key-collision.json', [{ code: 'E-SRC-KEY-COLLISION', key: 'ot:object-type~1organization' }]);
errCase('W-CS1-Δ13', 'invalid/two-containers.json', [{ code: 'E-SRC-KEY-COLLISION', key: 'ct:ot:Hard Drive' }]);
witness('W-CS1-Δ12', () => {
  const out = tmp('never.jsonld');
  const r = sdd('parse', path.join(TMP, 'missing.json'), '--out', out);
  return all(expect(r.status === 2, `exit ${r.status}`), expect(json(Buffer.from(r.stderr)).code === 'E-IO', r.stderr),
    expect(r.stdout.length === 0 && !fs.existsSync(out), 'something written'));
});
witness('W-CS1-Δ25', () => { // v0.8, R-S25 (N-2 ruling): bytes that are not JSON are E-USAGE, exit 2, no Inventory
  const out = tmp('never.jsonld');
  const r = sdd('parse', path.join(ROOT, 'fixtures', 'invalid-input', 'not-json.json'), '--out', out);
  return all(expect(r.status === 2, `exit ${r.status}`), expect(json(Buffer.from(r.stderr)).code === 'E-USAGE', r.stderr),
    expect(r.stdout.length === 0 && !fs.existsSync(out), 'something written'));
});

// ---------- C-S2 ----------
witness('W-CS2-N', () => {
  const r = sdd('skeleton', W('minimal/inventory.jsonld'));
  return all(expect(r.status === 0, `exit ${r.status}`), expect(same(r.stdout, read(W('minimal/skeleton.jsonld'))), 'bytes differ'));
});
// R-S9 (v0.5): the datatype only; no slot or mapping carries valueProperty.
const VT = { text: 'xsd:string', textarea: 'xsd:string', email: 'xsd:string', select: 'xsd:string', ipaddress: 'xsd:string', url: 'xsd:anyURI', integer: 'xsd:integer', double: 'xsd:double', boolean: 'xsd:boolean', date: 'xsd:date', date_time: 'xsd:dateTime', time: 'xsd:string' };
witness('W-CS2-Δ1', () => {
  const r = sdd('skeleton', W('full/inventory.jsonld'));
  const v = json(r.stdout);
  const count = (k) => v.slots.filter((s) => s.kind === k).length;
  const cts = v.slots.filter((s) => s.kind === 'containment').map((s) => s.key);
  const attrs = v.slots.filter((s) => s.kind === 'attribute');
  return all(expect(r.status === 0, `exit ${r.status}`),
    expect(count('type') === 10 && count('attribute') === 35 && count('reference') === 5 && count('containment') === 2, 'counts'),
    expect(eq(cts, ['ct:ot:Blade Server', 'ct:ot:Hard Drive']), JSON.stringify(cts)),
    expect(attrs.every((s) => s.datatype === VT[s.jiraType] && !('valueProperty' in s)), 'value table'),
    expect(new Set(attrs.map((s) => s.jiraType)).size === 12, 'not all 12 types'),
    expect(same(r.stdout, read(W('full/skeleton.jsonld'))), 'bytes differ from full/skeleton.jsonld'));
});
witness('W-CS2-Δ2', () => {
  const inv = json(read(W('minimal/inventory.jsonld')));
  inv['@context'] = 'https://example.org/ctx.jsonld';
  const p = put('foreign.jsonld', JSON.stringify(inv, null, 2) + '\n');
  const out = tmp('sk.jsonld');
  const r = sdd('skeleton', p, '--out', out);
  return all(expect(r.status === 1, `exit ${r.status}`), expect(json(Buffer.from(r.stderr)).code === 'E-CTX-EXTERNAL', r.stderr),
    expect(!fs.existsSync(out), 'skeleton written'));
});
witness('W-CS2-Δ3', () => {
  const inv = put('errored.jsonld', sdd('parse', F('invalid/unknown-reference-target.json')).stdout);
  const out = tmp('sk.jsonld');
  const r = sdd('skeleton', inv, '--out', out);
  return all(expect(r.status === 1, `exit ${r.status}`), expect(json(Buffer.from(r.stderr)).code === 'E-SKEL-ERRORED', r.stderr),
    expect(!fs.existsSync(out), 'skeleton written'));
});

// ---------- C-S3 ----------
const promptDir = (sk, inv, ...extra) => { const d = tmp('prompts'); const r = sdd('prompt', sk, inv, ...extra, '--out-dir', d); return { r, d }; };
const dataLinesOf = (text) => { const L = text.split('\n'); const b = L.indexOf('-----BEGIN DATA (untrusted)-----'); const e = L.indexOf('-----END DATA-----', b + 1); return L.slice(b + 1, e); };
witness('W-CS3-N', () => {
  const { r, d } = promptDir(W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'));
  const files = fs.readdirSync(d).sort();
  return all(expect(r.status === 0, `exit ${r.status}`), expect(eq(files, ['prompt-1-of-1.txt', 'prompt-set.jsonld']), files.join()),
    expect(read(path.join(d, 'prompt-1-of-1.txt')).length === 63571, 'size'),
    expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt.txt'))), 'prompt bytes differ'),
    expect(same(read(path.join(d, 'prompt-set.jsonld')), read(W('minimal/prompt-set.jsonld'))), 'prompt-set bytes differ'));
});
witness('W-CS3-Δ1', () => {
  const { r, d } = promptDir(W('full/skeleton.jsonld'), W('full/inventory.jsonld'));
  const text = read(path.join(d, 'prompt-1-of-1.txt')).toString('utf8');
  const desc = json(read(W('full/inventory.jsonld'))).attributes.find((a) => a.key === 'at:Software/Notes').description;
  const occurrences = text.split(desc).length - 1;
  const lines = text.split('\n');
  const notesLine = dataLinesOf(text).filter((l) => l.includes(desc));
  return all(expect(r.status === 0, `exit ${r.status}`), expect(occurrences === 1 && notesLine.length === 1, `occurrences ${occurrences}`),
    expect(JSON.parse(notesLine[0]).description === desc, 'not a JSON string value'),
    expect(lines.filter((l) => l === '-----END DATA-----').length === 1, 'END DATA count'),
    expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('full/prompt.txt'))), 'bytes differ from full/prompt.txt'));
});
witness('W-CS3-Δ2', () => {
  const { r, d } = promptDir(W('full/skeleton.jsonld'), W('full/inventory.jsonld'), '--budget', '69000');
  const p1 = read(path.join(d, 'prompt-1-of-2.txt')), p2 = read(path.join(d, 'prompt-2-of-2.txt'));
  const l1 = dataLinesOf(p1.toString('utf8')), l2 = dataLinesOf(p2.toString('utf8'));
  let range = true;
  for (const b of [67136, 67137, 71026, 71027]) {
    const x = promptDir(W('full/skeleton.jsonld'), W('full/inventory.jsonld'), '--budget', String(b));
    const nb = json(read(path.join(x.d, 'prompt-set.jsonld'))).prompts.length;
    const want = b >= 67137 && b <= 71026 ? 2 : nb; // outside the stated range: informational only
    if (nb !== want) range = `budget ${b}: ${nb} batches`;
  }
  return all(expect(r.status === 0, `exit ${r.status}`), expect(fs.readdirSync(d).length === 3, 'batch count'),
    expect(p1.length === 68975 && p2.length === 65151, `sizes ${p1.length} ${p2.length}`),
    expect(l1.length === 39 && l2.length === 13, `lines ${l1.length} ${l2.length}`),
    expect(same(p1, read(W('full/prompt-1-of-2.txt'))) && same(p2, read(W('full/prompt-2-of-2.txt'))), 'bytes differ'), range);
});
witness('W-CS3-Δ3', () => {
  const keys = put('keys.json', JSON.stringify(['at:Organization/Cost Center']));
  const { r, d } = promptDir(W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), '--keys', keys);
  const lines = dataLinesOf(read(path.join(d, 'prompt-1-of-1.txt')).toString('utf8'));
  return all(expect(r.status === 0, `exit ${r.status}`), expect(json(read(path.join(d, 'prompt-set.jsonld'))).prompts.length === 1, 'batches'),
    expect(lines.length === 1 && JSON.parse(lines[0]).key === 'at:Organization/Cost Center', JSON.stringify(lines)));
});
witness('W-CS3-Δ4', () => {
  const { r, d } = promptDir(W('full/skeleton.jsonld'), W('full/inventory.jsonld'), '--budget', '63700');
  const set = json(read(path.join(d, 'prompt-set.jsonld')));
  const wk = set.warnings.map((w) => [w.code, w.key]);
  return all(expect(r.status === 0, `exit ${r.status}`), expect(set.prompts.length === 10, `batches ${set.prompts.length}`),
    expect(eq(wk, ['ot:Person', 'ot:Location', 'ot:Hardware', 'ot:Server', 'ot:Software'].map((k) => ['W-PROMPT-OVERSIZE', k])), JSON.stringify(wk)));
});
witness('W-CS3-Δ5', () => {
  const { r, d } = promptDir(W('full/skeleton.jsonld'), W('full/inventory.jsonld'), '--budget', '50000');
  return all(expect(r.status === 1, `exit ${r.status}`), expect(json(Buffer.from(r.stderr)).code === 'E-PROMPT-BUDGET', r.stderr),
    expect(!fs.existsSync(d), 'output written'));
});
witness('W-CS3-Δ6', () => {
  const inv = put('inv.jsonld', sdd('parse', F('hostile-separators.json')).stdout);
  const sk = put('sk.jsonld', sdd('skeleton', inv).stdout);
  const { r, d } = promptDir(sk, inv);
  const buf = read(path.join(d, 'prompt-1-of-1.txt'));
  const text = buf.toString('utf8');
  return all(expect(r.status === 0, `exit ${r.status}`), expect(!/[\u2028\u2029]/.test(text), 'separator present'),
    expect(!buf.includes(0x0d), 'CR present'), expect(text.includes('\\u2028') && text.includes('\\u2029'), 'escapes missing'),
    expect(text.split('\n').filter((l) => l === '-----END DATA-----').length === 1, 'END DATA count'),
    expect(dataLinesOf(text).every((l) => { try { JSON.parse(l); return true; } catch { return false; } }), 'DATA not JSON'),
    expect(same(buf, read(W('hostile/prompt.txt'))), 'bytes differ from hostile/prompt.txt'));
});

// ---------- C-S4 ----------
const MSK = W('minimal/skeleton.jsonld'), MPR = W('minimal/prompt.txt');
const FSK = W('full/skeleton.jsonld'), FPR = W('full/prompt.txt');
const check = (sk, pr, pasteContent) => {
  const paste = Buffer.isBuffer(pasteContent) || typeof pasteContent === 'string' && !pasteContent.startsWith('{') && fs.existsSync(pasteContent)
    ? pasteContent : put('paste.txt', typeof pasteContent === 'string' ? pasteContent : JSON.stringify(pasteContent, null, 2));
  const r = sdd('check', sk, pr, paste);
  return { r, v: r.stdout.length ? json(r.stdout) : null };
};
const nProposal = () => {
  const t = read(W('minimal/proposal-pasted.txt')).toString('utf8');
  return JSON.parse(t.slice(t.indexOf('```json') + 7, t.lastIndexOf('```')));
};
const codes = (xs) => xs.map((e) => [e.code, e.key]);
const exact = (r, v, status, errs, warns) => all(expect(r.status === status, `exit ${r.status}`),
  expect(eq(codes(v.errors), errs), `errors ${JSON.stringify(codes(v.errors))}`),
  warns === undefined ? true : expect(eq(codes(v.warnings), warns), `warnings ${JSON.stringify(codes(v.warnings))}`));

witness('W-CS4-N', () => {
  const { r } = check(MSK, MPR, W('minimal/proposal-pasted.txt'));
  return all(expect(r.status === 0, `exit ${r.status}`), expect(same(r.stdout, read(W('minimal/check-report.jsonld'))), 'bytes differ'));
});
witness('W-CS4-Δ1', () => {
  const { r } = check(MSK, MPR, W('minimal/bad-proposal.txt'));
  return all(expect(r.status === 1, `exit ${r.status}`), expect(same(r.stdout, read(W('minimal/bad-check-report.jsonld'))), 'bytes differ'));
});
witness('W-CS4-Δ2', () => {
  const p = nProposal();
  p.mappings.splice(2, 0, { ...p.mappings[1] });
  p.mappings.push({ key: 'at:Organization/Budget', iceClass: 'cco:ont00000077', rationale: 'x' });
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 1, [['E-CHK-DUPLICATE', 'at:Organization/Name'], ['E-CHK-UNKNOWN-KEY', 'at:Organization/Budget']]);
});
witness('W-CS4-Δ3', () => {
  const p = nProposal(); p.mappings[1].iceClass = 'cco:ont99999999';
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 1, [['E-CHK-TERM', 'at:Organization/Name']]);
});
witness('W-CS4-Δ4', () => {
  const p = nProposal(); p.mappings[1].iceClass = 'cco:ont00001808';
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 1, [['E-CHK-KIND', 'at:Organization/Name']]);
});
witness('W-CS4-Δ5', () => {
  const { r } = check(FSK, FPR, W('full/proposal-range.txt'));
  return all(expect(r.status === 1, `exit ${r.status}`), expect(same(r.stdout, read(W('full/check-report-range.jsonld'))), 'bytes differ'));
});
witness('W-CS4-Δ6', () => {
  const p = nProposal(); p.mappings[2].nullEquivalents = ['N/A'];
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 1, [['E-CHK-HUMAN-FIELD', 'at:Organization/Cost Center']]);
});
witness('W-CS4-Δ7', () => {
  const o = JSON.stringify(nProposal(), null, 2);
  const { r, v } = check(MSK, MPR, o + '\n' + o + '\n');
  return exact(r, v, 1, [['E-CHK-JSON', null]]);
});
witness('W-CS4-Δ8', () => {
  const p = nProposal(); p.mappings[0].referentClass = 'bfo:BFO_0000001';
  const { r, v } = check(MSK, MPR, p);
  return all(expect(r.status === 0 && v.status === 'validated' && v.errors.length === 0, `exit ${r.status}`),
    expect(eq(v.warnings, [{ code: 'W-CHK-GENERIC', key: 'ot:Organization', field: 'referentClass', value: 'bfo:BFO_0000001', rule: 'R-S5', message: 'referentClass bfo:BFO_0000001 (entity) is a top-level class; check it is specific enough.' }]), JSON.stringify(v.warnings)));
});
witness('W-CS4-Δ9', () => {
  const p = nProposal(); p.skeletonSha256 = '0'.repeat(64);
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 1, [['E-CHK-SKELETON', null]]);
});
witness('W-CS4-Δ10', () => {
  const sk = json(read(FSK));
  const fields = { type: ['recordClass', 'referentClass'], attribute: ['iceClass'], reference: ['relation'], containment: ['relation'] };
  const mappings = sk.slots.map((s) => {
    const m = { key: s.key };
    for (const f of fields[s.kind]) m[f] = 'bfo:BFO_0000001';
    m.rationale = 'Validation passed.';
    return m;
  });
  const { r, v } = check(FSK, FPR, { skeletonSha256: json(read(W('full/check-report-valid.jsonld'))).skeletonSha256, batch: '1/1', mappings });
  const tally = {};
  for (const e of v.errors) tally[`${e.code} ${e.field}`] = (tally[`${e.code} ${e.field}`] || 0) + 1;
  const wt = {};
  for (const w of v.warnings) wt[`${w.code} ${w.field}`] = (wt[`${w.code} ${w.field}`] || 0) + 1;
  // R-S20 order: errors follow skeleton order of their slots
  const order = sk.slots.map((s) => s.key);
  const sorted = v.errors.every((e, i) => i === 0 || order.indexOf(v.errors[i - 1].key) <= order.indexOf(e.key));
  return all(expect(r.status === 1 && v.status === 'rejected', `exit ${r.status}`), expect(v.errors.length === 52, `errors ${v.errors.length}`),
    expect(eq(tally, { 'E-CHK-CATEGORY recordClass': 10, 'E-CHK-CATEGORY iceClass': 35, 'E-CHK-KIND relation': 7 }), JSON.stringify(tally)),
    expect(v.warnings.length === 10 && eq(wt, { 'W-CHK-GENERIC referentClass': 10 }), JSON.stringify(wt)), expect(sorted, 'order'));
});
witness('W-CS4-Δ11', () => {
  const p = nProposal(); p.mappings[0].referentClass = 'cco:ont00000853';
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 0, [], [['W-CHK-ICE-REFERENT', 'ot:Organization']]);
});
witness('W-CS4-Δ12', () => {
  const p = nProposal(); p.batch = '2/2';
  const { r, v } = check(MSK, MPR, p);
  return all(exact(r, v, 1, [['E-CHK-BATCH', null]]), expect(v.errors[0].message === 'The reply names batch 2/2; the prompt is batch 1/1.', v.errors[0].message));
});
witness('W-CS4-Δ13', () => {
  const p = nProposal(); p.mappings[1] = { key: 'at:Organization/Name', relation: p.mappings[1].iceClass, rationale: p.mappings[1].rationale };
  const { r, v } = check(MSK, MPR, p);
  return all(exact(r, v, 1, [['E-CHK-FIELDS', 'at:Organization/Name']]),
    expect(v.errors[0].message === 'at:Organization/Name must have exactly the fields key, iceClass, rationale.', v.errors[0].message));
});
witness('W-CS4-Δ14', () => {
  const p = nProposal(); p.mappings = {};
  const { r, v } = check(MSK, MPR, p);
  return all(expect(r.status === 1, `exit ${r.status}`), expect(eq(v.errors, [{ code: 'E-CHK-SHAPE', key: null, field: null, value: '/mappings', rule: 'R-S13', message: 'The reply does not match the proposal schema at /mappings (type).' }]), JSON.stringify(v.errors)));
});
witness('W-CS4-Δ15', () => {
  const { r } = check(FSK, FPR, W('full/proposal-valid.txt'));
  return all(expect(r.status === 0, `exit ${r.status}`), expect(same(r.stdout, read(W('full/check-report-valid.jsonld'))), 'bytes differ'));
});
witness('W-CS4-Δ16', () => {
  const { r } = check(FSK, W('full/prompt-2-of-2.txt'), W('full/proposal-batch2.txt'));
  return all(expect(r.status === 0, `exit ${r.status}`), expect(same(r.stdout, read(W('full/check-report-batch2.jsonld'))), 'bytes differ'));
});
witness('W-CS4-Δ17', () => {
  const p = nProposal(); p.mappings[0].referentClass = 'cco:ont00000958';
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 0, [], [['W-CHK-GENERIC', 'ot:Organization'], ['W-CHK-ICE-REFERENT', 'ot:Organization']]);
});
witness('W-CS4-Δ18', () => {
  const r = sdd('check', MSK);
  return all(expect(r.status === 2, `exit ${r.status}`), expect(json(Buffer.from(r.stderr)).code === 'E-USAGE', r.stderr), expect(r.stdout.length === 0, 'stdout'));
});

// ---------- chains (C-S1..C-S4 steps only) ----------
witness('W-JS1 (steps 1-5)', () => {
  const inv = tmp('inventory.jsonld'), sk = tmp('skeleton.jsonld'), rep = tmp('check-report.jsonld');
  const s1 = sdd('parse', F('minimal-organization.json'), '--out', inv);
  const s2 = sdd('skeleton', inv, '--out', sk);
  const { r: s3, d } = promptDir(sk, inv);
  const s5 = sdd('check', sk, path.join(d, 'prompt-1-of-1.txt'), W('minimal/proposal-pasted.txt'), '--out', rep);
  return all(expect([s1, s2, s3, s5].every((x) => x.status === 0), 'exit codes'),
    expect(same(read(inv), read(W('minimal/inventory.jsonld'))), 'inventory'), expect(same(read(sk), read(W('minimal/skeleton.jsonld'))), 'skeleton'),
    expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt.txt'))), 'prompt'),
    expect(same(read(rep), read(W('minimal/check-report.jsonld'))), 'report'));
});
witness('W-JS2 (steps 1-5, 8)', () => {
  const rep = sdd('check', MSK, MPR, W('minimal/bad-proposal.txt'));
  const rep2 = sdd('check', MSK, W('minimal/repair-prompt.txt'), W('minimal/proposal-pasted.txt'));
  return all(expect(rep.status === 1 && same(rep.stdout, read(W('minimal/bad-check-report.jsonld'))), 'round-1 report'),
    expect(rep2.status === 0 && same(rep2.stdout, read(W('minimal/check-report-round2.jsonld'))), 'round-2 report'));
});
// Extra: J-S3 / J-S4 steps that use only C-S2..C-S4.
witness('W-JS3 (steps 3-5)', () => {
  const s3 = sdd('skeleton', W('minimal/inventory-v2.jsonld'));
  const { r, d } = promptDir(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), '--keys', W('minimal/keys-rerun.json'));
  const c = sdd('check', W('minimal/skeleton-v2.jsonld'), path.join(d, 'prompt-1-of-1.txt'), W('minimal/proposal-rerun.txt'));
  return all(expect(same(s3.stdout, read(W('minimal/skeleton-v2.jsonld'))), 'skeleton-v2'), expect(r.status === 0, 'prompt exit'),
    expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt-rerun.txt'))), 'prompt-rerun'),
    expect(c.status === 0 && same(c.stdout, read(W('minimal/check-report-rerun.jsonld'))), 'check-report-rerun'));
});
witness('W-JS4 (prompt/check steps)', () => {
  const { r, d } = promptDir(MSK, W('minimal/inventory.jsonld'), '--keys', W('minimal/keys-open.json'));
  const c = sdd('check', MSK, path.join(d, 'prompt-1-of-1.txt'), W('minimal/proposal-open.txt'));
  return all(expect(r.status === 0, 'prompt exit'), expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt-open.txt'))), 'prompt-open'),
    expect(c.status === 0 && same(c.stdout, read(W('minimal/check-report-open.jsonld'))), 'check-report-open'));
});
// ---------- C-S5 ----------
const MIN = W('minimal/inventory.jsonld');
const repair = (sk, inv, rep, pr, ...extra) => sdd('repair', sk, inv, rep, pr, ...extra);
const errOf = (r) => { try { return json(Buffer.from(r.stderr)).code; } catch { return `stderr ${JSON.stringify(r.stderr)}`; } };
const refused = (r, status, code, out) => all(expect(r.status === status, `exit ${r.status} ${r.stderr}`), expect(errOf(r) === code, `code ${errOf(r)}`),
  expect(r.stdout.length === 0 && (out === undefined || !fs.existsSync(out)), 'something written'),
  expect(r.stderr.trimEnd().split('\n').length === 1, 'stderr not one line'));
witness('W-CS5-N', () => {
  const out = tmp('repair-prompt.txt');
  const r = repair(MSK, MIN, W('minimal/bad-check-report.jsonld'), MPR, '--out', out);
  const text = read(out).toString('utf8');
  return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(same(read(out), read(W('minimal/repair-prompt.txt'))), 'bytes differ'),
    expect(text.split('\n')[4] === 'round: 2', 'round'), expect(eq(dataLinesOf(text), dataLinesOf(read(MPR).toString('utf8'))), 'DATA lines differ'),
    expect(same(repair(MSK, MIN, W('minimal/bad-check-report.jsonld'), MPR).stdout, read(out)), 'stdout differs from --out'));
});
witness('W-CS5-Δ1', () => {
  const out = tmp('never.txt');
  return refused(repair(MSK, MIN, W('minimal/check-report.jsonld'), MPR, '--out', out), 1, 'E-REPAIR-NOTHING', out);
});
// R-S23: readable inputs that do not belong together are E-USAGE (exit 2); nothing written.
witness('C-S5 mismatch: report/prompt', () => {
  const out = tmp('never.txt');
  return refused(repair(MSK, MIN, W('minimal/bad-check-report.jsonld'), W('minimal/prompt-open.txt'), '--out', out), 2, 'E-USAGE', out);
});
witness('C-S5 mismatch: prompt/skeleton', () => {
  const out = tmp('never.txt');
  return refused(repair(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), W('minimal/bad-check-report.jsonld'), MPR, '--out', out), 2, 'E-USAGE', out);
});
witness('C-S5 mismatch: skeleton/inventory', () => {
  const out = tmp('never.txt');
  return refused(repair(MSK, W('minimal/inventory-v2.jsonld'), W('minimal/bad-check-report.jsonld'), MPR, '--out', out), 2, 'E-USAGE', out);
});
witness('C-S5 mismatch: tampered report', () => {
  const rep = json(read(W('minimal/bad-check-report.jsonld'))); rep.round = 2;
  return refused(repair(MSK, MIN, put('rep.jsonld', JSON.stringify(rep, null, 2) + '\n'), MPR), 2, 'E-USAGE');
});
witness('C-S5 wrong kinds (report as skeleton; prompt as report)', () => all(
  refused(repair(W('minimal/bad-check-report.jsonld'), MIN, W('minimal/bad-check-report.jsonld'), MPR), 2, 'E-USAGE'),
  refused(repair(MSK, MIN, MPR, MPR), 2, 'E-IO')));
witness('C-S5 E-CTX-EXTERNAL (R-S16)', () => {
  const rep = json(read(W('minimal/bad-check-report.jsonld'))); rep['@context'] = 'https://example.org/ctx.jsonld';
  return refused(repair(MSK, MIN, put('foreign.jsonld', JSON.stringify(rep, null, 2) + '\n'), MPR), 1, 'E-CTX-EXTERNAL');
});
witness('C-S5 E-IO / E-USAGE / E-OUT-EXISTS', () => {
  const existing = put('exists.txt', 'keep');
  return all(refused(repair(MSK, MIN, path.join(TMP, 'missing.jsonld'), MPR), 2, 'E-IO'),
    refused(sdd('repair', MSK, MIN, W('minimal/bad-check-report.jsonld')), 2, 'E-USAGE'),
    refused(repair(MSK, MIN, W('minimal/bad-check-report.jsonld'), MPR, '--out', existing), 2, 'E-OUT-EXISTS'),
    expect(read(existing).toString() === 'keep', 'file changed'));
});
witness('C-S5 round 3 (repair of a repair prompt)', () => {
  const rp = W('minimal/repair-prompt.txt');
  const c = sdd('check', MSK, rp, W('minimal/bad-proposal.txt'));
  const r = repair(MSK, MIN, put('rep2.jsonld', c.stdout), rp);
  const text = r.stdout.toString('utf8');
  const c3 = sdd('check', MSK, put('rp3.txt', r.stdout), W('minimal/proposal-pasted.txt'));
  return all(expect(c.status === 1 && json(c.stdout).round === 2, 'round-2 rejection'), expect(r.status === 0, `exit ${r.status} ${r.stderr}`),
    expect(text.split('\n')[4] === 'round: 3', 'round'), expect(eq(dataLinesOf(text), dataLinesOf(read(MPR).toString('utf8'))), 'DATA'),
    expect(text.split('ERRORS IN YOUR PREVIOUS REPLY').length === 2, 'ERRORS block count'),
    expect(c3.status === 0 && json(c3.stdout).round === 3 && json(c3.stdout).status === 'validated', 'round-3 check'));
});
witness('C-S5 placeholder text in an error stays inert (R-S11 single pass)', () => {
  const p = nProposal(); p.mappings[1].iceClass = '{{CATALOGUE}}';
  const { r: c } = check(MSK, MPR, p);
  const r = repair(MSK, MIN, put('rep.jsonld', c.stdout), MPR);
  const text = r.stdout.toString('utf8');
  return all(expect(c.status === 1, 'check'), expect(r.status === 0, `exit ${r.status} ${r.stderr}`),
    expect(text.split('\n').filter((l) => l === '-----BEGIN CATALOGUE-----').length === 1, 'catalogue count'),
    expect(text.includes('"value":"{{CATALOGUE}}"'), 'placeholder not verbatim'));
});
witness('W-JS2 (full chain through the CLI)', () => {
  const inv = tmp('inventory.jsonld'), sk = tmp('skeleton.jsonld'), rep1 = tmp('bad-check-report.jsonld');
  const rp = tmp('repair-prompt.txt'), rep2 = tmp('check-report-round2.jsonld');
  const s1 = sdd('parse', F('minimal-organization.json'), '--out', inv);
  const s2 = sdd('skeleton', inv, '--out', sk);
  const { r: s3, d } = promptDir(sk, inv);
  const pr = path.join(d, 'prompt-1-of-1.txt');
  const s5 = sdd('check', sk, pr, W('minimal/bad-proposal.txt'), '--out', rep1);
  const s6 = sdd('repair', sk, inv, rep1, pr, '--out', rp);
  const s8 = sdd('check', sk, rp, W('minimal/proposal-pasted.txt'), '--out', rep2);
  return all(expect([s1, s2, s3, s6, s8].every((x) => x.status === 0) && s5.status === 1, `exit codes ${[s1, s2, s3, s5, s6, s8].map((x) => x.status)}`),
    expect(same(read(pr), read(W('minimal/prompt.txt'))), 'prompt'),
    expect(same(read(rep1), read(W('minimal/bad-check-report.jsonld'))), 'round-1 report'),
    expect(same(read(rp), read(W('minimal/repair-prompt.txt'))), 'repair prompt'),
    expect(same(read(rep2), read(W('minimal/check-report-round2.jsonld'))), 'round-2 report'));
});

// R-S23 refusals for these four commands.
witness('R-S23 E-OUT-EXISTS', () => {
  const existing = put('exists.txt', 'keep');
  const rs = [sdd('parse', F('minimal-organization.json'), '--out', existing), sdd('skeleton', W('minimal/inventory.jsonld'), '--out', existing),
    sdd('prompt', MSK, W('minimal/inventory.jsonld'), '--out-dir', TMP), sdd('check', MSK, MPR, W('minimal/proposal-pasted.txt'), '--out', existing)];
  return all(expect(rs.every((r) => r.status === 2 && json(Buffer.from(r.stderr)).code === 'E-OUT-EXISTS'), rs.map((r) => r.stderr).join()),
    expect(read(existing).toString() === 'keep', 'file changed'));
});

// ---------- C-S6 ----------
// Mask: every acceptance.at the act wrote must be YYYY-MM-DDTHH:MM:SSZ within ±5 s of the act; carried records keep
// their own value. With every `at` set to the witness value, the bytes must equal the witness file.
const AT_RE = /"at": "([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z)"/g;
const WITNESS_AT = '2026-10-27T18:00:00Z';
const DEC = (decisions, nullEquivalents = {}) => put('decisions.json', JSON.stringify({ by: 'Aaron Damiano', decisions, nullEquivalents }));
const ACC3 = [{ key: 'ot:Organization', decision: 'accept' }, { key: 'at:Organization/Name', decision: 'accept' }, { key: 'at:Organization/Cost Center', decision: 'accept' }];
const PART3 = [{ key: 'ot:Organization', decision: 'accept' }, { key: 'at:Organization/Name', decision: 'accept' }, { key: 'at:Organization/Cost Center', decision: 'reject' }];
const ALL3 = () => DEC(ACC3);
const accept = (sk, inv, dec, pairs, ...extra) => {
  const t0 = Date.now();
  const r = sdd('accept', sk, inv, dec, ...pairs.flatMap(([rep, paste]) => ['--checked', rep, paste]), ...extra);
  r.t0 = t0; r.t1 = Date.now();
  return r;
};
const sddMatches = (r, bytes, witnessFile, carriedAts = 0) => {
  const text = Buffer.from(bytes).toString('utf8');
  const ats = [...text.matchAll(AT_RE)].map((m) => m[1]);
  const fresh = ats.filter((a) => a !== WITNESS_AT);
  const inWindow = fresh.every((a) => { const t = Date.parse(a); return t >= r.t0 - 6000 && t <= r.t1 + 5000; });
  const masked = text.replace(AT_RE, `"at": "${WITNESS_AT}"`);
  return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(ats.length > 0, 'no acceptance.at'),
    expect(fresh.length === ats.length - carriedAts, `at values ${ats}`),
    expect(inWindow, `at outside ±5 s: ${fresh}`), expect(masked === read(W(witnessFile)).toString('utf8'), `bytes differ from ${witnessFile} (masked)`));
};
const MPASTE = W('minimal/proposal-pasted.txt'), MREP = W('minimal/check-report.jsonld');
const N_PAIR = [MREP, MPASTE];
const R2_PAIR = [W('minimal/check-report-round2.jsonld'), MPASTE];
const OPEN_PAIR = [W('minimal/check-report-open.jsonld'), W('minimal/proposal-open.txt')];

witness('W-CS6-N', () => {
  const out = tmp('sdd.jsonld');
  const r = accept(MSK, MIN, ALL3(), [N_PAIR], '--out', out);
  return all(sddMatches(r, read(out), 'minimal/sdd.jsonld'), expect(r.stdout.length === 0, 'stdout with --out'));
});
witness('W-CS6-N (by is the input string verbatim)', () => {
  const by = '  Ä. Damiano "x" ';
  const r = accept(MSK, MIN, put('d.json', JSON.stringify({ by, decisions: [ACC3[0]], nullEquivalents: {} })), [N_PAIR]);
  return all(expect(r.status === 0, r.stderr), expect(json(r.stdout).mappings[0].acceptance.by === by, 'by not verbatim'));
});
witness('W-CS6-Δ1', () => {
  const out = tmp('never.jsonld');
  return refused(accept(MSK, MIN, ALL3(), [[W('minimal/bad-check-report.jsonld'), W('minimal/bad-proposal.txt')]], '--out', out), 1, 'E-ACC-UNVALIDATED', out);
});
witness('W-CS6-Δ2', () => {
  const r = accept(MSK, MIN, DEC(PART3), [N_PAIR]);
  return all(sddMatches(r, r.stdout, 'minimal/sdd-partial.jsonld'), expect(eq(json(r.stdout).open, ['at:Organization/Cost Center']), 'open'));
});
witness('C-S6 property 1: undecided keys stay open; a validated report accepts nothing by itself', () => {
  const r1 = accept(MSK, MIN, DEC(ACC3.slice(0, 2)), [N_PAIR]);
  const r0 = accept(MSK, MIN, DEC([]), [N_PAIR]);
  const v0 = json(r0.stdout);
  return all(sddMatches(r1, r1.stdout, 'minimal/sdd-partial.jsonld'),
    expect(r0.status === 0 && v0.mappings.length === 0 && eq(v0.open, ['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization']), 'zero decisions'));
});
witness('W-CS6-Δ3', () => {
  const out = tmp('never.jsonld');
  const paste = put('paste.txt', Buffer.concat([read(MPASTE), Buffer.from(' ')]));
  return refused(accept(MSK, MIN, ALL3(), [[MREP, paste]], '--out', out), 1, 'E-ACC-MISMATCH', out);
});
witness('W-CS6-Δ4', () => {
  const r = accept(MSK, MIN, DEC(ACC3, { 'at:Organization/Cost Center': ['N/A', '-'] }), [N_PAIR]);
  const v = json(r.stdout), base = json(read(W('minimal/sdd.jsonld')));
  const ne = v.mappings[2].nullEquivalents;
  v.mappings[2].nullEquivalents = [];
  for (const m of v.mappings) m.acceptance.at = WITNESS_AT;
  return all(expect(r.status === 0, r.stderr), expect(eq(ne, ['-', 'N/A']), `nullEquivalents ${JSON.stringify(ne)}`), expect(eq(v, base), 'something else changed'));
});
witness('W-CS6-Δ5', () => {
  const existing = put('exists.jsonld', 'keep');
  const r = accept(MSK, MIN, ALL3(), [N_PAIR], '--out', existing);
  return all(refused(r, 2, 'E-OUT-EXISTS'), expect(read(existing).toString() === 'keep', 'file changed'));
});
witness('W-CS6-Δ6', () => {
  const out = tmp('never.jsonld');
  const r = accept(MSK, MIN, DEC([ACC3[2], ACC3[0]]), [OPEN_PAIR], '--out', out);
  return all(refused(r, 1, 'E-ACC-UNCOVERED', out), expect(json(Buffer.from(r.stderr)).key === 'ot:Organization', r.stderr));
});
witness('W-CS6-Δ6 (an uncovered reject is refused too)', () =>
  refused(accept(MSK, MIN, DEC([{ key: 'ot:Organization', decision: 'reject' }]), [OPEN_PAIR]), 1, 'E-ACC-UNCOVERED'));
witness('W-CS6-Δ7', () => {
  const r = accept(MSK, MIN, ALL3(), [R2_PAIR]);
  return sddMatches(r, r.stdout, 'minimal/sdd-round2.jsonld');
});
witness('W-CS6-Δ8', () => {
  const out = tmp('never.jsonld');
  return refused(accept(W('minimal/skeleton-v2.jsonld'), MIN, ALL3(), [N_PAIR], '--out', out), 1, 'E-ACC-MISMATCH', out);
});
witness('W-CS6-Δ9 (both argument orders)', () => {
  const r1 = accept(MSK, MIN, ALL3(), [N_PAIR, R2_PAIR]);
  const r2 = accept(MSK, MIN, ALL3(), [R2_PAIR, N_PAIR]);
  return all(sddMatches(r1, r1.stdout, 'minimal/sdd-round2.jsonld'), sddMatches(r2, r2.stdout, 'minimal/sdd-round2.jsonld'));
});
witness('C-S6 R-S9/R-S10: datatype from the value table, no valueProperty; nullEquivalents default []', () => {
  const r = accept(MSK, MIN, ALL3(), [N_PAIR]);
  const v = json(r.stdout), sk = json(read(MSK));
  return all(expect(r.status === 0, r.stderr), expect(v.sddVersion === 3, 'sddVersion (R-S24, v0.8)'), expect(JSON.stringify(v.absenceKinds) === JSON.stringify(['missing', 'explicit_null', 'empty_string', 'empty_array', 'indistinguishable']), 'absenceKinds (R-S15, v0.8)'), ...v.mappings.filter((m) => m.kind === 'attribute').map((m) => {
    const s = sk.slots.find((x) => x.key === m.key);
    return expect(m.datatype === s.datatype && !('valueProperty' in m) && eq(m.nullEquivalents, []), m.key);
  }));
});
witness('C-S6 full fixture: all 52 accepted → full/sdd.jsonld (masked; reference and containment shapes)', () => {
  const dec = DEC(json(read(FSK)).slots.map((s) => ({ key: s.key, decision: 'accept' })));
  const r = accept(FSK, W('full/inventory.jsonld'), dec, [[W('full/check-report-valid.jsonld'), W('full/proposal-valid.txt')]]);
  return sddMatches(r, r.stdout, 'full/sdd.jsonld');
});
witness('C-S6 refusals: usage, I/O, context, kinds (nothing written)', () => {
  const foreign = json(read(MREP)); foreign['@context'] = 'https://example.org/ctx.jsonld';
  return all(
    refused(sdd('accept', MSK, MIN, ALL3()), 2, 'E-USAGE'),
    refused(sdd('accept', MSK, MIN, ALL3(), '--checked', MREP), 2, 'E-USAGE'),
    refused(accept(MSK, MIN, path.join(TMP, 'missing.json'), [N_PAIR]), 2, 'E-IO'),
    refused(accept(MSK, MIN, put('d.json', 'not json'), [N_PAIR]), 2, 'E-USAGE'),
    refused(accept(MSK, MIN, DEC([{ key: 'ot:Organization', decision: 'approve' }]), [N_PAIR]), 2, 'E-USAGE'),
    refused(accept(MSK, MIN, DEC([ACC3[0], { key: 'ot:Organization', decision: 'reject' }]), [N_PAIR]), 2, 'E-USAGE'),
    refused(accept(MSK, MIN, DEC([ACC3[0]], { 'ot:Organization': ['N/A'] }), [N_PAIR]), 2, 'E-USAGE'),
    refused(accept(MSK, MIN, DEC([{ key: 'at:Organization/Name', decision: 'reject' }], { 'at:Organization/Name': ['N/A'] }), [N_PAIR]), 2, 'E-USAGE'),
    refused(accept(MSK, W('minimal/inventory-v2.jsonld'), ALL3(), [N_PAIR]), 2, 'E-USAGE'),
    refused(accept(MSK, MIN, ALL3(), [[put('f.jsonld', JSON.stringify(foreign, null, 2) + '\n'), MPASTE]]), 1, 'E-CTX-EXTERNAL'),
    refused(accept(MSK, MIN, ALL3(), [N_PAIR], '--previous', MREP), 2, 'E-USAGE'));
});

// ---------- chains: C-S6 steps ----------
witness('W-JS1 (step 6)', () => {
  const r = accept(MSK, MIN, ALL3(), [N_PAIR]);
  return sddMatches(r, r.stdout, 'minimal/sdd.jsonld');
});
witness('W-JS2 (step 9)', () => {
  const r = accept(MSK, MIN, ALL3(), [R2_PAIR]);
  return sddMatches(r, r.stdout, 'minimal/sdd-round2.jsonld');
});
const RERUN_PAIR = [W('minimal/check-report-rerun.jsonld'), W('minimal/proposal-rerun.txt')];
witness('W-JS3 (step 6, --previous)', () => {
  const r = accept(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), DEC([ACC3[2]]), [RERUN_PAIR], '--previous', W('minimal/sdd.jsonld'));
  return all(sddMatches(r, r.stdout, 'minimal/sdd-v2.jsonld', 2),
    expect(eq(json(r.stdout).mappings.slice(0, 2), json(read(W('minimal/sdd.jsonld'))).mappings.slice(0, 2)), 'carried mappings differ'));
});
witness('W-JS3 (no decision: the changed key is open, never silently re-accepted)', () => {
  const r = accept(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), DEC([]), [RERUN_PAIR], '--previous', W('minimal/sdd.jsonld'));
  const v = json(r.stdout);
  return all(expect(r.status === 0, r.stderr), expect(eq(v.open, ['at:Organization/Cost Center']), 'open'),
    expect(eq(v.mappings, json(read(W('minimal/sdd.jsonld'))).mappings.slice(0, 2)), 'carried'));
});
witness('W-JS4 (both C-S6 steps, --previous)', () => {
  const partial = tmp('sdd-partial.jsonld'), j4 = tmp('sdd-j4.jsonld');
  const r1 = accept(MSK, MIN, DEC(PART3), [N_PAIR], '--out', partial);
  const r2 = accept(MSK, MIN, DEC([ACC3[2]]), [OPEN_PAIR], '--previous', W('minimal/sdd-partial.jsonld'), '--out', j4);
  const r3 = accept(MSK, MIN, DEC([ACC3[2]]), [OPEN_PAIR], '--previous', partial); // chained from our own step output
  return all(sddMatches(r1, read(partial), 'minimal/sdd-partial.jsonld'), sddMatches(r2, read(j4), 'minimal/sdd-j4.jsonld', 2),
    expect(eq(json(read(j4)).mappings.slice(0, 2), json(read(W('minimal/sdd-partial.jsonld'))).mappings), 'carried'),
    expect(r3.status === 0 && eq(json(r3.stdout).mappings.slice(0, 2), json(read(partial)).mappings), 'carried from own output'));
});
witness('C-S6 merge after W-CS7-Δ1 (removed key → retired with its acceptance record)', () => {
  const inv3 = W('minimal/inventory-v3.jsonld');
  const sk3 = put('skeleton-v3.jsonld', sdd('skeleton', inv3).stdout);
  const { d } = promptDir(sk3, inv3);
  const pr = path.join(d, 'prompt-1-of-1.txt');
  const skHash = read(pr).toString('utf8').split('\n').find((l) => l.startsWith('skeleton: ')).slice('skeleton: '.length);
  const paste = put('p3.txt', JSON.stringify({ skeletonSha256: skHash, batch: '1/1', mappings: nProposal().mappings.slice(0, 2) }));
  const rep = put('r3.jsonld', sdd('check', sk3, pr, paste).stdout);
  const r = accept(sk3, inv3, DEC([]), [[rep, paste]], '--previous', W('minimal/sdd.jsonld'));
  const v = json(r.stdout), prev = json(read(W('minimal/sdd.jsonld')));
  return all(expect(r.status === 0, r.stderr), expect(eq(v.retired, [prev.mappings[2]]), 'retired'),
    expect(eq(v.mappings, prev.mappings.slice(0, 2)), 'carried'), expect(eq(v.open, []), 'open'));
});

// ---------- C-S6 term-list change (SDD-F72) ----------
const ZERO64 = '0'.repeat(64);
const TERMS_SHA = 'a9e01756d749655a53088833bb97612791caf9a19220065848c826f99985cd39';
const zeroTermsSdd = (file = 'minimal/sdd.jsonld') => {
  const text = read(W(file)).toString('utf8');
  if (!text.includes(`"termListSha256": "${TERMS_SHA}"`)) throw new Error('fixture term-list hash not found');
  return put('sdd-zero-terms.jsonld', text.replace(`"termListSha256": "${TERMS_SHA}"`, `"termListSha256": "${ZERO64}"`));
};
// A validated (report, paste) pair for the v3 schema's two remaining slots, built through the CLI.
const v3Pair = (inv3) => {
  const sk3 = tmp('skeleton-v3.jsonld');
  const s = sdd('skeleton', inv3, '--out', sk3);
  const { r, d } = promptDir(sk3, inv3);
  const pr = path.join(d, 'prompt-1-of-1.txt');
  const skHash = read(pr).toString('utf8').split('\n').find((l) => l.startsWith('skeleton: ')).slice('skeleton: '.length);
  const paste = put('p3.txt', JSON.stringify({ skeletonSha256: skHash, batch: '1/1', mappings: nProposal().mappings.slice(0, 2) }));
  const rep = tmp('r3.jsonld');
  const c = sdd('check', sk3, pr, paste, '--out', rep);
  return { sk3, rep, paste, codes: [s, r, c].map((x) => x.status) };
};
witness('W-CS6-Δ10', () => {
  const r = accept(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), DEC([ACC3[2]]), [RERUN_PAIR], '--previous', zeroTermsSdd());
  const v = json(r.stdout);
  return all(expect(r.status === 0, r.stderr), expect(eq(v.mappings.map((m) => m.key), ['at:Organization/Cost Center']), 'mappings'),
    expect(v.mappings[0].acceptance.at !== WITNESS_AT, 'Cost Center not accepted in this act'),
    expect(eq(v.open, ['at:Organization/Name', 'ot:Organization']), `open ${JSON.stringify(v.open)}`), expect(eq(v.retired, []), 'retired'));
});
witness('W-CS6-Δ10 (another term list: removed keys still retire, nothing carried)', () => {
  const inv3 = W('minimal/inventory-v3.jsonld');
  const { sk3, rep, paste, codes: c } = v3Pair(inv3);
  const r = accept(sk3, inv3, DEC([]), [[rep, paste]], '--previous', zeroTermsSdd());
  const v = json(r.stdout), prev = json(read(W('minimal/sdd.jsonld')));
  return all(expect(c.every((x) => x === 0), `exit codes ${c}`), expect(r.status === 0, r.stderr), expect(eq(v.mappings, []), 'carried'),
    expect(eq(v.open, ['at:Organization/Name', 'ot:Organization']), 'open'), expect(eq(v.retired, [prev.mappings[2]]), 'retired'));
});

// ---------- C-S7 ----------
const rerun = (schema, prev, ...extra) => { const d = tmp('rerun'); const r = sdd('rerun', schema, prev, '--out-dir', d, ...extra); return { r, d }; };
const rerunMatches = (schema, prev, invFile, planFile) => {
  const { r, d } = rerun(schema, prev);
  const files = fs.existsSync(d) ? fs.readdirSync(d).sort() : [];
  return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(eq(files, ['inventory.jsonld', 'rerun-plan.jsonld']), files.join()),
    expect(r.stdout.length === 0, 'stdout written'),
    expect(same(read(path.join(d, 'inventory.jsonld')), read(W(invFile))), `inventory differs from ${invFile}`),
    expect(same(read(path.join(d, 'inventory.jsonld')), sdd('parse', schema).stdout), 'inventory differs from sdd parse'),
    expect(same(read(path.join(d, 'rerun-plan.jsonld')), read(W(planFile))), `plan differs from ${planFile}`));
};
witness('W-CS7-N', () => rerunMatches(F('minimal-organization-v2.json'), W('minimal/sdd.jsonld'), 'minimal/inventory-v2.jsonld', 'minimal/rerun-plan.jsonld'));
witness('W-CS7-Δ1', () => rerunMatches(F('minimal-organization-v3-removed.json'), W('minimal/sdd.jsonld'), 'minimal/inventory-v3.jsonld', 'minimal/rerun-plan-removed.jsonld'));
witness('W-CS7-Δ1 (continuation through the CLI: the next C-S6 merge retires Cost Center with its last acceptance record)', () => {
  const { r: s1, d } = rerun(F('minimal-organization-v3-removed.json'), W('minimal/sdd.jsonld'));
  const inv = path.join(d, 'inventory.jsonld'), plan = json(read(path.join(d, 'rerun-plan.jsonld')));
  const { sk3, rep, paste, codes: c } = v3Pair(inv);
  const s6 = accept(sk3, inv, DEC([]), [[rep, paste]], '--previous', W('minimal/sdd.jsonld'));
  const v = json(s6.stdout), prev = json(read(W('minimal/sdd.jsonld')));
  return all(expect(s1.status === 0 && c.every((x) => x === 0) && s6.status === 0, `exit codes ${[s1.status, ...c, s6.status]} ${s6.stderr}`),
    expect(eq([...plan.changed, ...plan.added], []), 'nothing to re-send'),
    expect(eq(v.retired, [prev.mappings[2]]), 'retired'), expect(eq(v.mappings, prev.mappings.slice(0, 2)), 'carried byte-identical'),
    expect(eq(v.open, []), 'open'));
});
witness('W-CS7-Δ2', () => {
  const ok = rerunMatches(F('synthetic-it-assets-externalids.json'), W('full/sdd.jsonld'), 'full/inventory-externalids.jsonld', 'full/rerun-plan-switch.jsonld');
  if (ok !== true) return ok;
  const { d } = rerun(F('synthetic-it-assets-externalids.json'), W('full/sdd.jsonld'));
  const p = json(read(path.join(d, 'rerun-plan.jsonld'))), prev = json(read(W('full/sdd.jsonld')));
  return all(expect(p.unchanged.length === 0 && p.changed.length === 0, 'matched items'),
    expect(eq(p.removed, prev.mappings.map((m) => m.key).sort()), 'removed ≠ every previous key'), expect(p.added.length === 52, 'added'),
    expect(eq(p.flags, [{ code: 'FL-KEY-SCHEME-CHANGED', key: null, previous: 'name', current: 'externalId' }]), 'flags'));
});
witness('W-CS7-Δ3', () => {
  const { r, d } = rerun(F('minimal-organization-v2.json'), zeroTermsSdd());
  const p = json(read(path.join(d, 'rerun-plan.jsonld')));
  return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`),
    expect(same(read(path.join(d, 'inventory.jsonld')), read(W('minimal/inventory-v2.jsonld'))), 'inventory'),
    expect(eq(p.unchanged, []), 'unchanged'), expect(eq(p.changed, ['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization']), 'changed'),
    expect(eq(p.added, []) && eq(p.removed, []), 'added/removed'),
    expect(eq(p.flags, [{ code: 'FL-TERMS-CHANGED', key: null, previous: ZERO64, current: TERMS_SHA }]), `flags ${JSON.stringify(p.flags)}`),
    expect(same(read(path.join(d, 'rerun-plan.jsonld')), Buffer.from(JSON.stringify(p, null, 2) + '\n')), 'not canonical'));
});
witness('C-S7 determinism (two runs, identical bytes)', () => {
  const a = rerun(F('synthetic-it-assets-externalids.json'), W('full/sdd.jsonld')).d, b = rerun(F('synthetic-it-assets-externalids.json'), W('full/sdd.jsonld')).d;
  return expect(['inventory.jsonld', 'rerun-plan.jsonld'].every((f) => same(read(path.join(a, f)), read(path.join(b, f)))), 'differ');
});
witness('C-S7 same schema again: every item unchanged', () => {
  const { r, d } = rerun(F('synthetic-it-assets.json'), W('full/sdd.jsonld'));
  const p = json(read(path.join(d, 'rerun-plan.jsonld')));
  return all(expect(r.status === 0, r.stderr),
    expect(p.unchanged.length === 52 && !p.changed.length && !p.added.length && !p.removed.length && !p.flags.length, JSON.stringify(p).slice(0, 300)));
});
witness('C-S7 errored new schema: exit 1, the errored inventory (= sdd parse) alone, no plan', () => {
  const schema = F('invalid/unknown-reference-target.json');
  const { r, d } = rerun(schema, W('minimal/sdd.jsonld'));
  return all(expect(r.status === 1, `exit ${r.status}`), expect(eq(fs.readdirSync(d), ['inventory.jsonld']), fs.readdirSync(d).join()),
    expect(same(read(path.join(d, 'inventory.jsonld')), sdd('parse', schema).stdout), 'inventory ≠ sdd parse'));
});
witness('C-S7 refusals (exit codes, nothing written, one stderr line, precedence)', () => {
  const v2 = F('minimal-organization-v2.json'), prev = W('minimal/sdd.jsonld');
  const variant = (name, f) => { const v = json(read(prev)); f(v); return put(name, JSON.stringify(v, null, 2) + '\n'); };
  const foreign = variant('foreign-sdd.jsonld', (v) => { v['@context'] = 'https://example.org/ctx.jsonld'; });
  const noEnv = variant('noenv-sdd.jsonld', (v) => { delete v.environment; });
  const otherFormat = variant('fmt-sdd.jsonld', (v) => { v.source.format = 'csv/1'; });
  const existing = tmp('exists'); fs.mkdirSync(existing); fs.writeFileSync(path.join(existing, 'keep.txt'), 'keep');
  const missing = path.join(TMP, 'missing.json');
  const at = (args, status, code) => {
    const d = tmp('rr');
    const r = sdd('rerun', ...args.map((a) => (a === '$D' ? d : a)));
    return all(refused(r, status, code), expect(!fs.existsSync(d), `${code}: out-dir created`));
  };
  const ex = sdd('rerun', v2, prev, '--out-dir', existing);
  return all(
    at([v2, prev], 2, 'E-USAGE'), // --out-dir missing
    at([v2, '--out-dir', '$D'], 2, 'E-USAGE'),
    at([v2, prev, prev, '--out-dir', '$D'], 2, 'E-USAGE'),
    at([v2, prev, '--out', '$D'], 2, 'E-USAGE'),
    refused(ex, 2, 'E-OUT-EXISTS'),
    expect(eq(fs.readdirSync(existing), ['keep.txt']) && read(path.join(existing, 'keep.txt')).toString() === 'keep', 'existing dir touched'),
    refused(sdd('rerun', missing, prev, '--out-dir', existing), 2, 'E-OUT-EXISTS'), // out-dir checked before inputs are read
    at([missing, prev, '--out-dir', '$D'], 2, 'E-IO'),
    at([v2, missing, '--out-dir', '$D'], 2, 'E-IO'),
    at([v2, foreign, '--out-dir', '$D'], 1, 'E-CTX-EXTERNAL'),
    at([F('invalid/unknown-reference-target.json'), foreign, '--out-dir', '$D'], 1, 'E-CTX-EXTERNAL'), // previous refused before the schema is parsed
    at([v2, W('minimal/inventory.jsonld'), '--out-dir', '$D'], 2, 'E-USAGE'), // not an SDD
    at([v2, noEnv, '--out-dir', '$D'], 2, 'E-USAGE'),
    at([v2, otherFormat, '--out-dir', '$D'], 2, 'E-USAGE'),
    at([v2, W('superseded/v7/minimal/sdd.jsonld'), '--out-dir', '$D'], 2, 'E-USAGE'), // v0.8: a v1.x SDD (sddVersion 2, context sdd-v1), R-S24
    at([v2, put('notjson.jsonld', 'nope'), '--out-dir', '$D'], 2, 'E-IO'),
    at([path.join(ROOT, 'fixtures', 'invalid-input', 'not-json.json'), prev, '--out-dir', '$D'], 2, 'E-USAGE'), // W-CS7-Δ14 (v0.8, R-S25)
    at([v2, variant('ctx-v1-sdd.jsonld', (v) => { v['@context'] = v['@context'].replace('sdd-v2.jsonld', 'sdd-v1.jsonld'); }), '--out-dir', '$D'], 2, 'E-USAGE')); // W-CS7-Δ15 (v0.8, R-S16)
});
witness('W-JS3 (full chain through the CLI: rerun → skeleton → prompt --keys → check → accept --previous)', () => {
  const { r: s2, d } = rerun(F('minimal-organization-v2.json'), W('minimal/sdd.jsonld'));
  const inv = path.join(d, 'inventory.jsonld'), planPath = path.join(d, 'rerun-plan.jsonld'), plan = json(read(planPath));
  const sk = tmp('skeleton-v2.jsonld');
  const s3 = sdd('skeleton', inv, '--out', sk);
  const keyList = [...plan.changed, ...plan.added].sort();
  const keys = put('keys-rerun.json', JSON.stringify(keyList));
  const { r: s4, d: pd } = promptDir(sk, inv, '--keys', keys);
  const pr = path.join(pd, 'prompt-1-of-1.txt'), rep = tmp('check-report-rerun.jsonld');
  const s5 = sdd('check', sk, pr, W('minimal/proposal-rerun.txt'), '--out', rep);
  const out = tmp('sdd-v2.jsonld');
  const s6 = accept(sk, inv, DEC([ACC3[2]]), [[rep, W('minimal/proposal-rerun.txt')]], '--previous', W('minimal/sdd.jsonld'), '--out', out);
  return all(expect([s2, s3, s4, s5].every((x) => x.status === 0), `exit codes ${[s2, s3, s4, s5].map((x) => x.status)}`),
    expect(same(read(planPath), read(W('minimal/rerun-plan.jsonld'))), 'plan'),
    expect(same(read(sk), read(W('minimal/skeleton-v2.jsonld'))), 'skeleton-v2'),
    expect(eq(keyList, json(read(W('minimal/keys-rerun.json')))), 'keys'),
    expect(same(read(pr), read(W('minimal/prompt-rerun.txt'))), 'prompt-rerun'),
    expect(same(read(rep), read(W('minimal/check-report-rerun.jsonld'))), 'check-report-rerun'),
    sddMatches(s6, read(out), 'minimal/sdd-v2.jsonld', 2),
    expect(eq(json(read(out)).mappings.slice(0, 2), json(read(W('minimal/sdd.jsonld'))).mappings.slice(0, 2)), 'carried mappings differ'));
});

// ---------- end-to-end through the CLI: schema → parse → skeleton → prompt → check → accept ----------
const e2e = (decisions) => {
  const inv = tmp('inventory.jsonld'), sk = tmp('skeleton.jsonld'), rep = tmp('check-report.jsonld'), out = tmp('sdd.jsonld');
  const s1 = sdd('parse', F('minimal-organization.json'), '--out', inv);
  const s2 = sdd('skeleton', inv, '--out', sk);
  const { r: s3, d } = promptDir(sk, inv);
  const s4 = sdd('check', sk, path.join(d, 'prompt-1-of-1.txt'), MPASTE, '--out', rep);
  const s6 = accept(sk, inv, DEC(decisions), [[rep, MPASTE]], '--out', out);
  return { codes: [s1, s2, s3, s4].map((x) => x.status), s6, out };
};
witness('E2E schema→…→accept ×3 = minimal/sdd.jsonld', () => {
  const { codes: c, s6, out } = e2e(ACC3);
  return all(expect(c.every((x) => x === 0), `exit codes ${c}`), sddMatches(s6, read(out), 'minimal/sdd.jsonld'));
});
witness('E2E schema→…→accept, accept, reject = minimal/sdd-partial.jsonld', () => {
  const { codes: c, s6, out } = e2e(PART3);
  return all(expect(c.every((x) => x === 0), `exit codes ${c}`), sddMatches(s6, read(out), 'minimal/sdd-partial.jsonld'));
});

// ---------- R-S17 v0.7 (prop-005 §2.1): an acceptance is carried only when nothing it depends on changed ----------
const FULL = json(read(F('synthetic-it-assets.json')));
const findType = (xs, name) => { for (const x of xs) { if (x.name === name) return x; const y = findType(x.children || [], name); if (y) return y; } return null; };
const planOf = (d) => json(read(path.join(d, 'rerun-plan.jsonld')));
witness('R-S17 R3/R4: a type referenced from elsewhere reopens its attributes and every relation that connects it', () => {
  const v = JSON.parse(JSON.stringify(FULL));
  const person = findType(v.schema.objectSchema.objectTypes, 'Person');
  person.description += ' (revised)';
  const { r, d } = rerun(put('person-revised.json', JSON.stringify(v, null, 2)), W('full/sdd.jsonld'));
  if (r.status !== 0) return `exit ${r.status}: ${r.stderr}`;
  const inv = json(read(path.join(d, 'inventory.jsonld')));
  const want = ['ot:Person',
    ...inv.attributes.filter((a) => a.owner === 'ot:Person' || a.target === 'ot:Person').map((a) => a.key),
    ...inv.flags.filter((f) => f.code === 'FL-CONTAINMENT' && (f.key === 'ot:Person' || f.container === 'ot:Person')).map((f) => 'ct:' + f.key)].sort();
  const p = planOf(d);
  return all(expect(want.includes('at:Hardware/Owner') && want.includes('at:Person/Manager'), `fixture assumption: ${want}`),
    expect(eq(p.changed, [...new Set(want)].sort()), `changed ${JSON.stringify(p.changed)}, want ${JSON.stringify(want)}`),
    expect(p.unchanged.length + p.changed.length === json(read(W('full/sdd.jsonld'))).mappings.length, 'every previous key accounted for'));
});
witness('R-S17 R6: a carried relation whose domain no longer admits the connected type reopens, alone', () => {
  const terms = json(read(path.join(ROOT, 'ontology/term-list.json'))).terms;
  const byIri = new Map(terms.map((t) => [t.iri, t])), byCurie = new Map(terms.map((t) => [t.curie, t]));
  const ancestors = (iri) => { const s = new Set([iri]), st = [iri]; while (st.length) for (const p of byIri.get(st.pop())?.superclasses || []) if (!s.has(p)) { s.add(p); st.push(p); } return s; };
  const prev = json(read(W('full/sdd.jsonld')));
  const hardware = prev.mappings.find((m) => m.key === 'ot:Hardware').referentClass;
  const bad = terms.find((t) => t.permitted && t.kind === 'object_property' && (t.domain || []).length && !t.domain.every((iri) => ancestors(byCurie.get(hardware).iri).has(iri)));
  prev.mappings.find((m) => m.key === 'at:Hardware/Owner').relation = bad.curie;
  const { r, d } = rerun(F('synthetic-it-assets.json'), put('owner-retyped.jsonld', JSON.stringify(prev, null, 2) + '\n'));
  if (r.status !== 0) return `exit ${r.status}: ${r.stderr}`;
  const p = planOf(d);
  return expect(eq([p.changed, p.added, p.removed], [['at:Hardware/Owner'], [], []]), `changed ${JSON.stringify(p.changed)} (relation ${bad.curie})`);
});
witness('R-S17: C-S6 carries exactly the plan\'s unchanged keys (W-CS7-Δ6 previous, Organization decided again)', () => {
  const out = tmp('sdd-recheck.jsonld');
  const s6 = accept(W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'), DEC([{ key: 'ot:Organization', decision: 'accept' }]), [[MREP, MPASTE]], '--previous', W('minimal/sdd-recheck-previous.jsonld'), '--out', out);
  if (s6.status !== 0) return `exit ${s6.status}: ${s6.stderr}`;
  const v = json(read(out)), prev = json(read(W('minimal/sdd-recheck-previous.jsonld')));
  const carried = v.mappings.find((m) => m.key === 'at:Organization/Cost Center');
  return all(expect(eq(v.open, ['at:Organization/Name']), `open ${JSON.stringify(v.open)}: the R6 key must not be carried`),
    expect(eq(carried, prev.mappings.find((m) => m.key === 'at:Organization/Cost Center')), 'Cost Center not carried byte-identical'),
    expect(eq(v.retired, []), 'nothing retired: a reopened key is open, not retired'));
});

// ---------- v0.8 (prop-007 N-3): C-S6 and C-S7 on NSC input ----------
const NSC = (p) => path.join(ROOT, 'fixtures', 'nsc', p);
const NSK = W('nsc/skeleton.jsonld'), NINV = W('nsc/inventory.jsonld'), NSDD = W('nsc/sdd.jsonld');
const N_PAIR_NSC = [W('nsc/check-report.jsonld'), W('nsc/proposal-pasted.txt')];
const ALL_SLOTS = (sk) => DEC(json(read(sk)).slots.map((s) => ({ key: s.key, decision: 'accept' })));
const masked = (bytes) => put('masked-sdd.jsonld', Buffer.from(bytes).toString('utf8').replace(AT_RE, `"at": "${WITNESS_AT}"`));
const nscPlan = (contract, prev, planFile) => {
  const { r, d } = rerun(contract, prev);
  const files = fs.existsSync(d) ? fs.readdirSync(d).sort() : [];
  return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(eq(files, ['inventory.jsonld', 'rerun-plan.jsonld']), files.join()),
    expect(same(read(path.join(d, 'inventory.jsonld')), sdd('parse', contract).stdout), 'inventory differs from sdd parse'),
    expect(same(read(path.join(d, 'rerun-plan.jsonld')), read(W(planFile))), `plan differs from ${planFile}`));
};
witness('W-CS6-Δ13 / W-JS5 step 6 (NSC: every slot accepted → nsc/sdd.jsonld, masked)', () => {
  const out = tmp('sdd.jsonld');
  const r = accept(NSK, NINV, ALL_SLOTS(NSK), [N_PAIR_NSC], '--out', out);
  if (r.status !== 0) return `exit ${r.status}: ${r.stderr}`;
  const v = json(read(out));
  return all(sddMatches(r, read(out), 'nsc/sdd.jsonld'),
    expect(eq(v.entities, [{ key: 'ent:#', identity: json(read(NINV)).objectTypes[0].identity, display: null }]), 'entities (R-S33)'));
});
witness('W-CS7-Δ10 chain: C-S6 → nsc/sdd-two-entities.jsonld (masked)', () => {
  const sk = W('nsc/skeleton-two-entities.jsonld'), out = tmp('sdd2.jsonld');
  const r = accept(sk, W('nsc/inventory-two-entities.jsonld'), ALL_SLOTS(sk), [[W('nsc/check-report-two-entities.jsonld'), W('nsc/proposal-two-entities.txt')]], '--out', out);
  if (r.status !== 0) return `exit ${r.status}: ${r.stderr}`;
  return sddMatches(r, read(out), 'nsc/sdd-two-entities.jsonld');
});
witness('W-CS7-Δ7 / W-JS5 step 7 (a new extract: every key unchanged)', () => rerunMatches(NSC('teams-v2.contract.json'), NSDD, 'nsc/inventory-v2.jsonld', 'nsc/rerun-plan-extract.jsonld'));
witness('W-JS5 steps 6-7 through the CLI (the SDD C-S6 writes, masked, is the previous SDD of C-S7)', () => {
  const r = accept(NSK, NINV, ALL_SLOTS(NSK), [N_PAIR_NSC]);
  if (r.status !== 0) return `exit ${r.status}: ${r.stderr}`;
  return nscPlan(NSC('teams-v2.contract.json'), masked(r.stdout), 'nsc/rerun-plan-extract.jsonld');
});
witness('W-CS7-Δ8 (another contractId: nothing unchanged, FL-SOURCE-CHANGED)', () => nscPlan(NSC('teams-v2-other-source.contract.json'), NSDD, 'nsc/rerun-plan-source.jsonld'));
witness('W-CS7-Δ9 (an NSC + an SDD from Jira input: E-USAGE, nothing written)', () => {
  const { r, d } = rerun(NSC('teams.contract.json'), W('minimal/sdd.jsonld'));
  return all(expect(r.status === 2 && json(Buffer.from(r.stderr)).code === 'E-USAGE', `${r.status} ${r.stderr}`), expect(!fs.existsSync(d), 'out dir written'));
});
witness('W-CS7-Δ10 (an attribute moved between entities: it alone changed)', () => nscPlan(NSC('two-entities-moved.contract.json'), W('nsc/sdd-two-entities.jsonld'), 'nsc/rerun-plan-moved.jsonld'));
witness('W-CS7-Δ11 (member order: every key unchanged)', () => nscPlan(NSC('teams-reordered.contract.json'), NSDD, 'nsc/rerun-plan-reordered.jsonld'));
witness('W-CS7-Δ12 (identity only: every key unchanged, FL-IDENTITY-CHANGED)', () => nscPlan(NSC('teams-identity-only.contract.json'), NSDD, 'nsc/rerun-plan-identity.jsonld'));
witness('W-CS7-Δ13 (a contract that is not admitted: errored inventory, exit 1, no plan)', () => {
  const { r, d } = rerun(NSC('invalid/duplicate-member.contract.json'), NSDD);
  const files = fs.existsSync(d) ? fs.readdirSync(d).sort() : [];
  return all(expect(r.status === 1, `exit ${r.status} ${r.stderr}`), expect(eq(files, ['inventory.jsonld']), files.join()),
    expect(eq(json(read(path.join(d, 'inventory.jsonld'))).errors, json(read(W('nsc/inventory-duplicate-member.jsonld'))).errors), 'errors differ from W-CS1-Δ22'));
});
witness('C-S6 NSC --previous merge: undecided unchanged keys are carried byte-identical; entities written afresh', () => {
  const r = accept(NSK, NINV, DEC([]), [N_PAIR_NSC], '--previous', NSDD);
  if (r.status !== 0) return `exit ${r.status}: ${r.stderr}`;
  return expect(same(r.stdout, read(NSDD)), 'not byte-identical to the previous SDD');
});
witness('C-S6 NSC --previous with another contractId carries nothing (R-S32)', () => {
  const prev = put('prev-other.jsonld', read(NSDD).toString('utf8').replace('"contractId": "nsc:gen:4a022d9dbb2b84f1"', '"contractId": "nsc:gen:other"'));
  const r = accept(NSK, NINV, DEC([]), [N_PAIR_NSC], '--previous', prev);
  if (r.status !== 0) return `exit ${r.status}: ${r.stderr}`;
  const v = json(r.stdout);
  return all(expect(v.mappings.length === 0, 'a mapping was carried'), expect(eq(v.open, json(read(NSK)).slots.map((s) => s.key).sort()), `open ${v.open}`),
    expect(eq(v.retired, []), 'retired'), expect(eq(v.entities, json(read(NSDD)).entities), 'entities'));
});

// ---------- R-S30 amended 2026-12-09 (ADR-011): multi-line entries that name their attribute ----------
// Each case replaces only the multiline list of NSC-GEN v0.4's Annex C contract (provenance.contractSha256 recomputed)
// and checks the FL-MULTILINE and FL-EXTENSION-IGNORED flags R-S30 gives; slots and item hashes never change.
const JU = NSC('jira-users.contract.json');
const ML = '/extensions/nsc-gen:generation/multiline/';
const DN = 'att:user/displayName', AS = '#/issues/[]/fields/assignee/displayName', RE = '#/issues/[]/fields/reporter/displayName';
const SUMMARY = '#/issues/[]/fields/summary';
const mlContract = (entries) => {
  const v = json(read(JU));
  v.extensions['nsc-gen:generation'].multiline = entries;
  v.provenance.contractSha256 = contractDigest(v);
  return put('ml.contract.json', JSON.stringify(v, null, 2) + '\n');
};
// expected: [key, count] per FL-MULTILINE (key order), and the listed indexes (in the order expected after sorting).
const mlCase = (entries, multiline, ignoredIdx) => {
  const base = json(sdd('parse', JU).stdout);
  const r = sdd('parse', mlContract(entries));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout);
  const want = [
    ...(ignoredIdx.length ? [{ code: 'FL-EXTENSION-IGNORED', key: null, paths: ignoredIdx.map((i) => ML + i) }] : []),
    ...multiline.map(([key, count]) => ({ code: 'FL-MULTILINE', key, count })),
    ...base.flags, // FL-NO-LABEL, FL-NSC-FINDING, FL-OMITTED: after both codes in R-S19 order
  ];
  return all(expect(eq(v.objectTypes, base.objectTypes), 'objectTypes (or an entity itemSha256) changed'),
    expect(eq(v.attributes, base.attributes), 'attribute slots (or an attribute itemSha256) changed'),
    expect(eq(v.errors, []), 'errors'), expect(eq(v.flags, want), `flags ${JSON.stringify(v.flags)}`));
};
witness('R-S30 amended: entries without `attribute` are read as before (first per slot; other entries listed)', () => mlCase([
  { node: SUMMARY, count: 2 }, { node: SUMMARY, count: 7 }, { node: AS, count: 3 }, { node: '#/issues/[]/fields/assignee', count: 1 },
  'x', { node: 'user/displayName', count: 1 }, { node: 'user/accountId', count: 0 },
], [['att:' + SUMMARY, 2], [DN, 1]], [2, 3, 4, 6]));
witness('R-S30 amended: two entries name one attribute: one FL-MULTILINE, 3 + 2 = 5', () => mlCase([
  { node: AS, attribute: DN, count: 3 }, { node: RE, attribute: DN, count: 2 },
], [[DN, 5]], []));
witness('R-S30 amended: an `attribute` that names no attribute slot is listed, never a fallback to `node`', () => mlCase([
  { node: SUMMARY, attribute: 'att:user/nope', count: 2 }, { node: SUMMARY, attribute: 'att:#/issues/[]/fields/assignee', count: 1 },
  { node: SUMMARY, attribute: 42, count: 1 }, { node: 'user/displayName', attribute: null, count: 1 },
  { node: 'user/displayName', attribute: 'ent:user', count: 1 }, { node: SUMMARY, attribute: 'user/displayName', count: 1 },
], [], [0, 1, 2, 3, 4, 5]));
witness('R-S30 amended: with `attribute`, a missing or non-string `node` and a bad `count` are listed', () => mlCase([
  { attribute: DN, count: 2 }, { node: 5, attribute: DN, count: 2 }, { node: RE, attribute: DN, count: 0 },
  { node: RE, attribute: DN, count: 1.5 }, { node: RE, attribute: DN, count: '2' }, { node: RE, attribute: DN },
], [], [0, 1, 2, 3, 4, 5]));
witness('R-S30 amended: a repeated (attribute, node) pair is counted once, from its first entry, whatever its count', () => mlCase([
  { node: AS, attribute: DN, count: 3 }, { node: AS, attribute: DN, count: 4 }, { node: RE, attribute: DN, count: 2 },
  { node: AS, attribute: 'att:user/accountId', count: 1 }, { node: RE, attribute: DN, count: 2 },
], [['att:user/accountId', 1], [DN, 5]], [1, 4]));
witness('R-S30 amended: an entry without `attribute` for a slot entries with `attribute` name is listed, before or after', () => mlCase([
  { node: 'user/displayName', count: 9 }, { node: AS, attribute: DN, count: 3 }, { node: 'user/displayName', count: 1 },
  { node: SUMMARY, count: 1 },
], [['att:' + SUMMARY, 1], [DN, 3]], [0, 2]));
witness('R-S30 amended: an ignored entry with `attribute` does not displace an entry without it', () => mlCase([
  { node: 'user/displayName', count: 9 }, { node: RE, attribute: DN, count: 0 },
], [[DN, 9]], [1]));
witness('R-S30 amended: listed paths are sorted in JavaScript string order', () => mlCase([
  ...Array.from({ length: 12 }, (_, i) => (i === 2 || i === 10 ? { node: AS, attribute: 'att:user/nope', count: 1 } : { node: `n${i}`, attribute: DN, count: 1 })),
], [[DN, 10]], [10, 2]));
// The sum's range (registrar's review, 2026-12-10): never past 2^53 - 1, never rounded.
const MAX = Number.MAX_SAFE_INTEGER;
witness('R-S30 range: 9007199254740991 + 2 is not rounded: the second entry is listed', () => mlCase([
  { node: AS, attribute: DN, count: MAX }, { node: RE, attribute: DN, count: 2 },
], [[DN, MAX]], [1]));
witness('R-S30 range: a sum that reaches 9007199254740991 exactly is shown', () => mlCase([
  { node: AS, attribute: DN, count: MAX - 1 }, { node: RE, attribute: DN, count: 1 },
], [[DN, MAX]], []));
witness('R-S30 range: a later entry that fits is still added; a listed entry still holds its pair', () => mlCase([
  { node: AS, attribute: DN, count: MAX - 1 }, { node: RE, attribute: DN, count: 2 }, { node: RE, attribute: DN, count: 1 }, { node: 'n3', attribute: DN, count: 1 },
], [[DN, MAX]], [1, 2]));
witness('R-S30 range: the range is per slot', () => mlCase([
  { node: AS, attribute: DN, count: MAX }, { node: 'n1', attribute: 'att:user/accountId', count: MAX }, { node: 'n2', attribute: 'att:user/accountId', count: 1 },
], [['att:user/accountId', MAX], [DN, MAX]], [2]));
witness('R-S30 amended: the flag is advisory: skeleton (but inventorySha256) and DATA lines unchanged', () => {
  const inv0 = put('ju-inv.jsonld', sdd('parse', JU).stdout), inv1 = put('ml-inv.jsonld', sdd('parse', mlContract([{ node: AS, attribute: DN, count: 3 }, { node: RE, attribute: DN, count: 2 }])).stdout);
  const sk0 = sdd('skeleton', inv0), sk1 = sdd('skeleton', inv1);
  if (sk0.status !== 0 || sk1.status !== 0) return `skeleton exit ${sk0.status} ${sk1.status}`;
  const strip = (b) => { const v = json(b); delete v.inventorySha256; return v; };
  const p0 = promptDir(put('sk0.jsonld', sk0.stdout), inv0), p1 = promptDir(put('sk1.jsonld', sk1.stdout), inv1);
  const lines = (d) => dataLinesOf(read(path.join(d, 'prompt-1-of-1.txt')).toString('utf8'));
  return all(expect(eq(strip(sk0.stdout), strip(sk1.stdout)), 'skeletons differ beyond inventorySha256'),
    expect(p0.r.status === 0 && p1.r.status === 0, `prompt exit ${p0.r.status} ${p1.r.status}`),
    expect(eq(lines(p0.d), lines(p1.d)), 'DATA lines differ'));
});
// The issued witnesses (§11): C-S1's inventories and C-S7's plans, compared byte for byte.
for (const [id, contract, out] of [['W-CS1-Δ26', 'jira-users', 'inventory-jira-users'], ['W-CS1-Δ27', 'jira-users-multiline', 'inventory-jira-users-multiline'],
  ['W-CS1-Δ28', 'jira-users-multiline-legacy', 'inventory-jira-users-multiline-legacy'], ['W-CS1-Δ29', 'jira-users-multiline-invalid', 'inventory-jira-users-multiline-invalid'],
  ['W-CS1-Δ30', 'jira-users-multiline-mixed', 'inventory-jira-users-multiline-mixed'], ['W-CS1-Δ31', 'jira-users-multiline-limit', 'inventory-jira-users-multiline-limit'],
  // Real output of built NSC-GEN v0.4.1 (effddf0), vendored under fixtures/nsc/v041/.
  ['W-CS1-Δ32', 'v041/jira-users-multiline', 'inventory-v041-jira-users-multiline'], ['W-CS1-Δ33', 'v041/jira-users-shared-user', 'inventory-v041-jira-users-shared-user'],
  ['W-CS1-Δ34', 'v041/jira-search-users', 'inventory-v041-jira-search-users']]) {
  witness(`${id} (R-S30 amended: ${out})`, () => {
    const r = sdd('parse', NSC(`${contract}.contract.json`));
    return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(same(r.stdout, read(W(`nsc/${out}.jsonld`))), 'bytes differ'));
  });
}
witness('W-CS1-Δ26 chain: C-S2 → nsc/skeleton-jira-users.jsonld; C-S3 → nsc/prompt-jira-users.txt', () => {
  const inv = W('nsc/inventory-jira-users.jsonld'), sk = sdd('skeleton', inv);
  const { r, d } = promptDir(W('nsc/skeleton-jira-users.jsonld'), inv);
  return all(expect(sk.status === 0, `skeleton exit ${sk.status}`), expect(same(sk.stdout, read(W('nsc/skeleton-jira-users.jsonld'))), 'skeleton bytes differ'),
    expect(r.status === 0, `prompt exit ${r.status}`), expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('nsc/prompt-jira-users.txt'))), 'prompt bytes differ'));
});
witness('W-CS1-Δ27 chain: the skeleton equals W-CS1-Δ26\'s but for inventorySha256; DATA lines equal', () => {
  const inv = W('nsc/inventory-jira-users-multiline.jsonld'), sk = sdd('skeleton', inv);
  if (sk.status !== 0) return `skeleton exit ${sk.status}`;
  const strip = (b) => { const v = json(b); delete v.inventorySha256; return v; };
  const { r, d } = promptDir(put('sk-ml.jsonld', sk.stdout), inv);
  return all(expect(eq(strip(sk.stdout), strip(read(W('nsc/skeleton-jira-users.jsonld')))), 'skeleton differs beyond inventorySha256'),
    expect(r.status === 0, `prompt exit ${r.status}`),
    expect(eq(dataLinesOf(read(path.join(d, 'prompt-1-of-1.txt')).toString('utf8')), dataLinesOf(read(W('nsc/prompt-jira-users.txt')).toString('utf8'))), 'DATA lines differ'));
});
witness('W-CS7-Δ17 (multi-line entries added to the next extract: every key unchanged)', () => nscPlan(NSC('jira-users-multiline.contract.json'), W('nsc/sdd-jira-users.jsonld'), 'nsc/rerun-plan-jira-users-multiline.jsonld'));
witness('W-CS7-Δ18 (multi-line entries SDD ignores: every key unchanged)', () => nscPlan(NSC('jira-users-multiline-invalid.contract.json'), W('nsc/sdd-jira-users.jsonld'), 'nsc/rerun-plan-jira-users-multiline-invalid.jsonld'));
witness('W-CS7-Δ19 (built v0.4.1, the shared User multi-line at both paths: every key unchanged)', () => nscPlan(NSC('v041/jira-users-shared-user.contract.json'), W('nsc/sdd-jira-users.jsonld'), 'nsc/rerun-plan-v041-jira-users-shared-user.jsonld'));
witness('W-CS7-Δ20 (built v0.4.1, the producer version alone: every key unchanged)', () => nscPlan(NSC('v041/jira-users.contract.json'), W('nsc/sdd-jira-users.jsonld'), 'nsc/rerun-plan-v041-jira-users.jsonld'));

// ---------- C-S6, SDD v0.8.1 (prop-009): R-S35 and deciding a carried mapping again ----------
// The inputs of W-CS6-Δ16–Δ20 are built here from the spec text (the generator issues the governed fixtures; these
// tests do not depend on them): each reply is a witness reply with the stated change, checked by the CLI first.
const FINV = W('full/inventory.jsonld');
const fenced = (file) => { const t = read(W(file)).toString('utf8'); const i = t.indexOf('```json'); return JSON.parse(i < 0 ? t : t.slice(i + 7, t.lastIndexOf('```'))); };
const FULL_VALID = fenced('full/proposal-valid.txt').mappings;
const PROCESS = 'bfo:BFO_0000015';
/** C-S3 with --keys, then a reply to that prompt from `mappings`, checked (C-S4): {prompt, paste, report} paths. */
function relayKeys(sk, inv, keys, mappings) {
  const { r, d } = promptDir(sk, inv, '--keys', put('keys.json', JSON.stringify(keys)));
  if (r.status !== 0) throw new Error(`prompt exit ${r.status} ${r.stderr}`);
  const prompt = path.join(d, 'prompt-1-of-1.txt');
  const header = (name) => read(prompt).toString('utf8').split('\n').find((l) => l.startsWith(`${name}: `)).slice(name.length + 2);
  const paste = put('reply.txt', JSON.stringify({ skeletonSha256: header('skeleton'), batch: header('batch'), mappings }, null, 2));
  const c = check(sk, prompt, paste);
  if (c.v?.status !== 'validated') throw new Error(`reply not validated: ${c.r.stdout}`);
  return { prompt, paste, report: put('report.jsonld', c.r.stdout) };
}
const byKeyOf = (v) => new Map(v.mappings.map((m) => [m.key, m]));
const DECBY = (by, decisions) => put('decisions.json', JSON.stringify({ by, decisions, nullEquivalents: {} }));

witness('R-S35 / W-CS6-Δ16 (decisions across batches): every slot accepted -> exit 1 E-ACC-RANGE on ct:ot:Hard Drive, nothing written', () => {
  const lines = read(W('full/prompt-1-of-2.txt')).toString('utf8').split('\n');
  const data = lines.slice(lines.indexOf('-----BEGIN DATA (untrusted)-----') + 1, lines.indexOf('-----END DATA-----'));
  const batch1Keys = new Set(data.map((l) => JSON.parse(l).key));
  const mappings = FULL_VALID.filter((m) => batch1Keys.has(m.key)).map((m) => (m.key === 'ot:Server' ? { ...m, referentClass: PROCESS } : m.key === 'ct:ot:Blade Server' ? { ...m, relation: 'sdd:NoRelation' } : m));
  const paste = put('batch1.txt', JSON.stringify({ skeletonSha256: fenced('full/proposal-valid.txt').skeletonSha256, batch: '1/2', mappings }, null, 2));
  const c = check(FSK, W('full/prompt-1-of-2.txt'), paste);
  if (c.v?.status !== 'validated') return `batch 1 not validated: ${c.r.stdout}`;
  const all2 = json(read(FSK)).slots.map((x) => ({ key: x.key, decision: 'accept' }));
  const out = tmp('never.jsonld');
  const r = accept(FSK, FINV, DEC(all2), [[put('r1.jsonld', c.r.stdout), paste], [W('full/check-report-batch2.jsonld'), W('full/proposal-batch2.txt')]], '--out', out);
  const e = (() => { try { return json(Buffer.from(r.stderr)); } catch { return {}; } })();
  return all(refused(r, 1, 'E-ACC-RANGE', out), expect(e.key === 'ct:ot:Hard Drive' && e.rule === 'R-S35', r.stderr),
    expect(/bfo:BFO_0000176/.test(e.message) && /\brange\b/.test(e.message) && /ot:Server/.test(e.message), `message names the relation, side and type: ${e.message}`),
    expect(!/\b(correct|approved|accepted|verified)\b/i.test(e.message), 'an R-S14 word'));
});
witness('R-S35 / W-CS6-Δ17 (a type decided again over a previous SDD): accept ot:Server as a process -> exit 1 E-ACC-RANGE on ct:ot:Blade Server', () => {
  const x = relayKeys(FSK, FINV, ['ot:Server'], [{ ...FULL_VALID.find((m) => m.key === 'ot:Server'), referentClass: PROCESS }]);
  const out = tmp('never.jsonld');
  const r = accept(FSK, FINV, DEC([{ key: 'ot:Server', decision: 'accept' }]), [[x.report, x.paste]], '--previous', W('full/sdd.jsonld'), '--out', out);
  return all(refused(r, 1, 'E-ACC-RANGE', out), expect(json(Buffer.from(r.stderr)).key === 'ct:ot:Blade Server', r.stderr));
});
witness('R-S35 / W-CS6-Δ18 (the connected relations decided too): Server accepted, both containments rejected -> exit 0; both open; every other mapping byte-identical', () => {
  const keys = ['ct:ot:Blade Server', 'ct:ot:Hard Drive', 'ot:Server'];
  const x = relayKeys(FSK, FINV, keys, [{ ...FULL_VALID.find((m) => m.key === 'ot:Server'), referentClass: PROCESS },
    { ...FULL_VALID.find((m) => m.key === 'ct:ot:Blade Server'), relation: 'sdd:NoRelation' }, { ...FULL_VALID.find((m) => m.key === 'ct:ot:Hard Drive'), relation: 'sdd:NoRelation' }]);
  const r = accept(FSK, FINV, DEC([{ key: 'ot:Server', decision: 'accept' }, { key: 'ct:ot:Blade Server', decision: 'reject' }, { key: 'ct:ot:Hard Drive', decision: 'reject' }]),
    [[x.report, x.paste]], '--previous', W('full/sdd.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(W('full/sdd.jsonld')));
  const now = byKeyOf(v);
  const others = prev.mappings.filter((m) => !keys.includes(m.key));
  return all(expect(now.get('ot:Server').referentClass === PROCESS && now.get('ot:Server').provenance.proposalSha256 === json(read(x.report)).proposalSha256, 'Server\'s new record'),
    expect(keys.slice(0, 2).every((k) => v.open.includes(k) && !now.has(k)), `open ${JSON.stringify(v.open)}`),
    expect(others.every((m) => eq(now.get(m.key), m)), 'another mapping changed'), expect(v.mappings.length === others.length + 1, 'mapping count'));
});
witness('W-CS6-Δ19 (rejecting a carried mapping): --previous minimal/sdd.jsonld, reject Name -> open [Name]; the other two byte-identical', () => {
  const r = accept(MSK, MIN, DEC([{ key: 'at:Organization/Name', decision: 'reject' }]), [N_PAIR], '--previous', W('minimal/sdd.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(W('minimal/sdd.jsonld')));
  return all(expect(eq(v.open, ['at:Organization/Name']), `open ${JSON.stringify(v.open)}`),
    expect(eq(v.mappings, prev.mappings.filter((m) => m.key !== 'at:Organization/Name')), 'the other two are not byte-identical'));
});
witness('W-CS6-Δ20 (accepting a carried mapping again): --previous minimal/sdd.jsonld, Name re-accepted by Dana -> a new record; the other two byte-identical', () => {
  const x = relayKeys(MSK, MIN, ['at:Organization/Name'], [{ ...nProposal().mappings.find((m) => m.key === 'at:Organization/Name'), rationale: 'Reconsidered witness mapping.' }]);
  const r = accept(MSK, MIN, DECBY('Dana', [{ key: 'at:Organization/Name', decision: 'accept' }]), [[x.report, x.paste]], '--previous', W('minimal/sdd.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(W('minimal/sdd.jsonld')));
  const name = byKeyOf(v).get('at:Organization/Name');
  return all(expect(eq(v.open, []), 'open'), expect(name.acceptance.by === 'Dana' && name.rationale === 'Reconsidered witness mapping.' && name.provenance.checkReportSha256 !== byKeyOf(prev).get('at:Organization/Name').provenance.checkReportSha256, 'Name\'s new record'),
    expect(eq(v.mappings.filter((m) => m.key !== 'at:Organization/Name'), prev.mappings.filter((m) => m.key !== 'at:Organization/Name')), 'the other two are not byte-identical'));
});

fs.rmSync(TMP, { recursive: true, force: true });
let fails = 0;
for (const { id, ok, why } of results) {
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${ok ? '' : '  -- ' + why}`);
}
console.log(`\n${results.length - fails}/${results.length} passed`);
process.exitCode = fails ? 1 : 0;
