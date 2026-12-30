// Witness runner for C-S1..C-S7 (and the W-JS1..W-JS4 chains through the CLI).
// Runs the CLI as a subprocess and compares outputs byte for byte, or checks the stated expectation.
// Usage: node src/test/witnesses.mjs   (from the repository root). Writes only under src/.witness-tmp (removed).

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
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
const ONLY = process.env.WITNESS_ONLY ? new RegExp(process.env.WITNESS_ONLY) : null; // a filter, for a quick rerun
function witness(id, fn) {
  if (ONLY && !ONLY.test(id)) return;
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
const DT = 4805; // Δ_T (v1.0): template v4's size over template v3's, R-S12
const DC = -1839; // Δ_C (v1.1): the CCO 2.2 CATALOGUE's size over v1.0's (SDD §11, The CCO 2.2 move, item 3)
const promptDir = (sk, inv, ...extra) => { const d = tmp('prompts'); const r = sdd('prompt', sk, inv, ...extra, '--out-dir', d); return { r, d }; };
const dataLinesOf = (text) => { const L = text.split('\n'); const b = L.indexOf('-----BEGIN DATA (untrusted)-----'); const e = L.indexOf('-----END DATA-----', b + 1); return L.slice(b + 1, e); };
witness('W-CS3-N', () => {
  const { r, d } = promptDir(W('minimal/skeleton.jsonld'), W('minimal/inventory.jsonld'));
  const files = fs.readdirSync(d).sort();
  return all(expect(r.status === 0, `exit ${r.status}`), expect(eq(files, ['prompt-1-of-1.txt', 'prompt-set.jsonld']), files.join()),
    expect(read(path.join(d, 'prompt-1-of-1.txt')).length === 68376 + DC && 68376 + DC === 66537, 'size (68,376 + Δ_C = 66,537, v1.1)'),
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
  const { r, d } = promptDir(W('full/skeleton.jsonld'), W('full/inventory.jsonld'), '--budget', String(69000 + DT + DC)); // v1.1: 71,966
  const p1 = read(path.join(d, 'prompt-1-of-2.txt')), p2 = read(path.join(d, 'prompt-2-of-2.txt'));
  const l1 = dataLinesOf(p1.toString('utf8')), l2 = dataLinesOf(p2.toString('utf8'));
  let range = true;
  for (const b of [67136, 67137, 71026, 71027].map((x) => x + DT + DC)) { // v1.1: 70,103 to 73,992
    const x = promptDir(W('full/skeleton.jsonld'), W('full/inventory.jsonld'), '--budget', String(b));
    const nb = json(read(path.join(x.d, 'prompt-set.jsonld'))).prompts.length;
    const want = b >= 67137 + DT + DC && b <= 71026 + DT + DC ? 2 : nb; // outside the stated range: informational only
    if (nb !== want) range = `budget ${b}: ${nb} batches`;
  }
  return all(expect(r.status === 0, `exit ${r.status}`), expect(fs.readdirSync(d).length === 3, 'batch count'),
    expect(p1.length === 71941 && p2.length === 68117 && 68975 + DT + DC === 71941 && 65151 + DT + DC === 68117, `sizes ${p1.length} ${p2.length}`),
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
  const { r, d } = promptDir(W('full/skeleton.jsonld'), W('full/inventory.jsonld'), '--budget', String(63700 + DT + DC)); // v1.1: 66,666
  const set = json(read(path.join(d, 'prompt-set.jsonld')));
  const wk = set.warnings.map((w) => [w.code, w.key]);
  const wb = set.warnings.map((w) => [w.bytes, w.budget]); // v1.1: each 1,839 smaller than at v1.0
  return all(expect(r.status === 0, `exit ${r.status}`), expect(set.prompts.length === 10, `batches ${set.prompts.length}`),
    expect(eq(wk, ['ot:Person', 'ot:Location', 'ot:Hardware', 'ot:Server', 'ot:Software'].map((k) => ['W-PROMPT-OVERSIZE', k])), JSON.stringify(wk)),
    expect(eq(wb, [67243, 67095, 67423, 67000, 67226].map((n) => [n, 66666])), JSON.stringify(wb)));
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
const FSK = W('full/skeleton.jsonld'), FPR = W('full/prompt.txt'), FINV = W('full/inventory.jsonld');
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
  const p = nProposal(); p.mappings[0].referentClass = 'bfo:BFO_0000001'; p.things[0].class = 'bfo:BFO_0000001'; // v1.0: the thing's class too
  const { r, v } = check(MSK, MPR, p);
  return all(expect(r.status === 0 && v.status === 'validated' && v.errors.length === 0, `exit ${r.status}`),
    expect(eq(v.warnings, [{ code: 'W-CHK-GENERIC', key: 't1', field: 'class', value: 'bfo:BFO_0000001', rule: 'R-S5', message: 'class bfo:BFO_0000001 (entity) is a top-level class; check it is specific enough.' }]), JSON.stringify(v.warnings)));
});
witness('W-CS4-Δ9', () => {
  const p = nProposal(); p.skeletonSha256 = '0'.repeat(64);
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 1, [['E-CHK-SKELETON', null]]);
});
witness('W-CS4-Δ10', () => {
  // v1.0: one thing per type, t1 to t10 in skeleton order, each of class bfo:BFO_0000001 and its type's referent; every
  // attribute about its owner's thing, role describes.
  const sk = json(read(FSK));
  const types = sk.slots.filter((s) => s.kind === 'type').map((s) => s.key);
  const idOf = (k) => `t${types.indexOf(k) + 1}`;
  const things = types.map((k) => ({ id: idOf(k), class: 'bfo:BFO_0000001', label: k, evidence: [k], rationale: 'Validation passed.' }));
  const ownerOf = new Map(json(read(FINV)).attributes.map((a) => [a.key, a.owner]));
  const mappings = sk.slots.map((s) => {
    const m = { key: s.key };
    if (s.kind === 'type') Object.assign(m, { referent: idOf(s.key), recordClass: 'bfo:BFO_0000001', referentClass: 'bfo:BFO_0000001' });
    else if (s.kind === 'attribute') Object.assign(m, { about: idOf(ownerOf.get(s.key)), role: 'describes', iceClass: 'bfo:BFO_0000001' });
    else m.relation = 'bfo:BFO_0000001';
    m.rationale = 'Validation passed.';
    return m;
  });
  const { r, v } = check(FSK, FPR, { skeletonSha256: json(read(W('full/check-report-valid.jsonld'))).skeletonSha256, batch: '1/1', things, mappings });
  const tally = {};
  for (const e of v.errors) tally[`${e.code} ${e.field}`] = (tally[`${e.code} ${e.field}`] || 0) + 1;
  const wt = {};
  for (const w of v.warnings) wt[`${w.code} ${w.field}`] = (wt[`${w.code} ${w.field}`] || 0) + 1;
  // R-S20 order: errors follow skeleton order of their slots
  const order = sk.slots.map((s) => s.key);
  const sorted = v.errors.every((e, i) => i === 0 || order.indexOf(v.errors[i - 1].key) <= order.indexOf(e.key));
  return all(expect(r.status === 1 && v.status === 'rejected', `exit ${r.status}`), expect(v.errors.length === 52, `errors ${v.errors.length}`),
    expect(eq(tally, { 'E-CHK-CATEGORY recordClass': 10, 'E-CHK-CATEGORY iceClass': 35, 'E-CHK-KIND relation': 7 }), JSON.stringify(tally)),
    expect(v.warnings.length === 10 && eq(wt, { 'W-CHK-GENERIC class': 10 }) && eq(v.warnings.map((w) => w.key), things.map((t) => t.id)), JSON.stringify(wt)), expect(sorted, 'order'));
});
witness('W-CS4-Δ11', () => {
  const p = nProposal(); p.mappings[0].referentClass = 'cco:ont00000853'; p.things[0].class = 'cco:ont00000853';
  const { r, v } = check(MSK, MPR, p);
  return all(exact(r, v, 0, [], [['W-CHK-THING-ICE', 't1']]), expect(v.warnings[0].field === 'class' && v.warnings[0].rule === 'R-S38', JSON.stringify(v.warnings)));
});
witness('W-CS4-Δ12', () => {
  const p = nProposal(); p.batch = '2/2';
  const { r, v } = check(MSK, MPR, p);
  return all(exact(r, v, 1, [['E-CHK-BATCH', null]]), expect(v.errors[0].message === 'The reply names batch 2/2; the prompt is batch 1/1.', v.errors[0].message));
});
witness('W-CS4-Δ13', () => {
  const p = nProposal(); delete p.mappings[1].role; // v1.0: Name's mapping without role
  const { r, v } = check(MSK, MPR, p);
  return all(exact(r, v, 1, [['E-CHK-FIELDS', 'at:Organization/Name']]),
    expect(v.errors[0].message === 'at:Organization/Name must have exactly the fields key, about, role, iceClass, rationale.', v.errors[0].message));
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
  const p = nProposal(); p.mappings[0].referentClass = 'cco:ont00000958'; p.things[0].class = 'cco:ont00000958';
  const { r, v } = check(MSK, MPR, p);
  return exact(r, v, 0, [], [['W-CHK-GENERIC', 't1'], ['W-CHK-THING-ICE', 't1']]);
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
  const { r, d } = promptDir(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), '--keys', W('minimal/keys-rerun.json'), '--previous', W('minimal/sdd.jsonld'));
  const c = sdd('check', W('minimal/skeleton-v2.jsonld'), path.join(d, 'prompt-1-of-1.txt'), W('minimal/proposal-rerun.txt'));
  return all(expect(same(s3.stdout, read(W('minimal/skeleton-v2.jsonld'))), 'skeleton-v2'), expect(r.status === 0, 'prompt exit'),
    expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt-rerun.txt'))), 'prompt-rerun'),
    expect(c.status === 0 && same(c.stdout, read(W('minimal/check-report-rerun.jsonld'))), 'check-report-rerun'));
});
witness('W-JS4 (prompt/check steps)', () => {
  const { r, d } = promptDir(MSK, W('minimal/inventory.jsonld'), '--keys', W('minimal/keys-open.json'), '--previous', W('minimal/sdd-partial.jsonld'));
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
const sha = (file) => createHash('sha256').update(read(file)).digest('hex');
// R-S39 (revised 2026-12-12): the witnesses' confirmation entry C(ref), by the decisions' `by` at the witness time.
const C = (thing, by = 'Aaron Damiano', at = WITNESS_AT) => ({ thing, by, at });
const DEC = (decisions, nullEquivalents = {}, extra = {}) => put('decisions.json', JSON.stringify({ by: 'Aaron Damiano', decisions, nullEquivalents, ...extra }));
const ACC3 = [{ key: 'ot:Organization', decision: 'accept' }, { key: 'at:Organization/Name', decision: 'accept' }, { key: 'at:Organization/Cost Center', decision: 'accept' }];
const PART3 = [{ key: 'ot:Organization', decision: 'accept' }, { key: 'at:Organization/Name', decision: 'accept' }, { key: 'at:Organization/Cost Center', decision: 'reject' }];
const ALL3 = () => DEC(ACC3);
const accept = (sk, inv, dec, pairs, ...extra) => {
  const t0 = Date.now();
  const r = sdd('accept', sk, inv, dec, ...pairs.flatMap(([rep, paste]) => ['--checked', rep, paste]), ...extra);
  r.t0 = t0; r.t1 = Date.now();
  return r;
};
// v1.0: only `acceptance.at` is masked (a thing's `confirmation.at` is the decisions' entry's and is compared exactly).
// Every acceptance record this act wrote has `at` within the window of the act; each is replaced by the value the
// witness file holds at the same place (carried records keep theirs and must equal the file's already).
const maskAcceptance = (value, witnessValue, act, fresh) => {
  const walk = (v, w) => {
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, Array.isArray(w) ? w[i] : undefined)); return; }
    if (v === null || typeof v !== 'object') return;
    for (const [k, x] of Object.entries(v)) {
      const wx = w && typeof w === 'object' ? w[k] : undefined;
      if (k === 'acceptance' && x && typeof x.at === 'string' && wx && typeof wx.at === 'string' && x.at !== wx.at) {
        fresh.push(x.at);
        x.at = wx.at;
      } else walk(x, wx);
    }
  };
  walk(value, witnessValue);
  return value;
};
const sddMatches = (r, bytes, witnessFile) => {
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const fresh = [];
  const v = maskAcceptance(json(Buffer.from(bytes)), json(read(W(witnessFile))), r, fresh);
  const inWindow = fresh.every((a) => { const t = Date.parse(a); return /^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$/.test(a) && t >= r.t0 - 6000 && t <= r.t1 + 5000; });
  return all(expect(fresh.length > 0, 'no acceptance.at written by this act'), expect(new Set(fresh).size === 1, `several times in one act: ${fresh}`),
    expect(inWindow, `at outside ±5 s: ${fresh}`),
    expect(same(Buffer.from(JSON.stringify(v, null, 2) + '\n'), read(W(witnessFile))), `bytes differ from ${witnessFile} (acceptance.at masked)`),
    expect(same(Buffer.from(JSON.stringify(json(Buffer.from(bytes)), null, 2) + '\n'), Buffer.from(bytes)), 'not canonical'));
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
  for (const m of [...v.mappings, ...v.things]) m.acceptance.at = WITNESS_AT;
  return all(expect(r.status === 0, r.stderr), expect(eq(ne, ['-', 'N/A']), `nullEquivalents ${JSON.stringify(ne)}`), expect(eq(v, base), 'something else changed'));
});
witness('W-CS6-Δ5', () => {
  const existing = put('exists.jsonld', 'keep');
  const r = accept(MSK, MIN, ALL3(), [N_PAIR], '--out', existing);
  return all(refused(r, 2, 'E-OUT-EXISTS'), expect(read(existing).toString() === 'keep', 'file changed'));
});
witness('W-CS6-Δ6', () => {
  const out = tmp('never.jsonld');
  const r = accept(MSK, MIN, DEC([ACC3[2], ACC3[0]]), [OPEN_PAIR], '--previous', W('minimal/sdd-partial.jsonld'), '--out', out); // v1.0: the SDD the report names (R-S18)
  return all(refused(r, 1, 'E-ACC-UNCOVERED', out), expect(json(Buffer.from(r.stderr)).key === 'ot:Organization', r.stderr));
});
witness('W-CS6-Δ6 (an uncovered reject is refused too)', () =>
  refused(accept(MSK, MIN, DEC([{ key: 'ot:Organization', decision: 'reject' }]), [OPEN_PAIR], '--previous', W('minimal/sdd-partial.jsonld')), 1, 'E-ACC-UNCOVERED'));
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
  return all(expect(r.status === 0, r.stderr), expect(v.sddVersion === 4, 'sddVersion (R-S24, v1.0)'), expect(JSON.stringify(v.absenceKinds) === JSON.stringify(['missing', 'explicit_null', 'empty_string', 'empty_array', 'indistinguishable']), 'absenceKinds (R-S15, v0.8)'), ...v.mappings.filter((m) => m.kind === 'attribute').map((m) => {
    const s = sk.slots.find((x) => x.key === m.key);
    return expect(m.datatype === s.datatype && !('valueProperty' in m) && eq(m.nullEquivalents, []), m.key);
  }));
});
witness('C-S6 full fixture: all 52 accepted → full/sdd.jsonld (masked; reference and containment shapes)', () => {
  const R = sha(W('full/check-report-valid.jsonld')); // v1.0: Software's thing t9 is information content, confirmed (R-S38)
  const dec = DEC(json(read(FSK)).slots.map((s) => ({ key: s.key, decision: 'accept' })), {}, { confirmations: [C({ report: R, id: 't9' })] });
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
  const r3 = accept(MSK, MIN, DEC([ACC3[2]]), [OPEN_PAIR], '--previous', partial, '--known', W('minimal/sdd-partial.jsonld')); // chained from our own step output; v1.0: the report names the issued SDD, so it is --known (R-S18)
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
  const paste = put('p3.txt', JSON.stringify({ skeletonSha256: skHash, batch: '1/1', things: nProposal().things, mappings: nProposal().mappings.slice(0, 2) }));
  const rep = put('r3.jsonld', sdd('check', sk3, pr, paste).stdout);
  const r = accept(sk3, inv3, DEC([]), [[rep, paste]], '--previous', W('minimal/sdd.jsonld'));
  const v = json(r.stdout), prev = json(read(W('minimal/sdd.jsonld')));
  return all(expect(r.status === 0, r.stderr), expect(eq(v.retired, [prev.mappings[2]]), 'retired'),
    expect(eq(v.mappings, prev.mappings.slice(0, 2)), 'carried'), expect(eq(v.open, []), 'open'));
});

// ---------- C-S6 term-list change (SDD-F72) ----------
const ZERO64 = '0'.repeat(64);
// The bundled term list's digest, read from the term list itself so that the next re-pin (ADR-013) needs no edit here.
const TERMS_SHA = JSON.parse(read(path.join(ROOT, 'ontology', 'term-list.json')).toString('utf8')).terms_sha256;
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
  const paste = put('p3.txt', JSON.stringify({ skeletonSha256: skHash, batch: '1/1', things: nProposal().things, mappings: nProposal().mappings.slice(0, 2) }));
  const rep = tmp('r3.jsonld');
  const c = sdd('check', sk3, pr, paste, '--out', rep);
  return { sk3, rep, paste, codes: [s, r, c].map((x) => x.status) };
};
witness('W-CS6-Δ10', () => { // restated for v1.0 (2026-12-12, M2 finding D-1): W-JS1 step 6's inputs
  const r = accept(MSK, MIN, DEC([ACC3[0], ACC3[2]]), [N_PAIR], '--previous', zeroTermsSdd());
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), rep = json(read(MREP));
  return all(expect(eq(v.mappings.map((m) => m.key), ['ot:Organization', 'at:Organization/Cost Center']), 'mappings'),
    expect(v.mappings.every((m) => m.acceptance.at !== WITNESS_AT && m.provenance.proposalSha256 === rep.proposalSha256), 'not accepted in this act'),
    expect(eq(v.things.map((t) => t.key), ['ot:Organization']) && v.things[0].acceptance.at !== WITNESS_AT, 'things'),
    expect(eq(v.open, ['at:Organization/Name']), `open ${JSON.stringify(v.open)}`), expect(eq(v.retired, []) && eq(v.retiredThings, []), 'retired'));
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
    at([v2, variant('ctx-v1-sdd.jsonld', (v) => { v['@context'] = v['@context'].replace('sdd-v3.jsonld', 'sdd-v1.jsonld'); }), '--out-dir', '$D'], 2, 'E-USAGE'), // W-CS7-Δ15 (R-S16)
    at([v2, W('superseded/v8/minimal/sdd.jsonld'), '--out-dir', '$D'], 2, 'E-USAGE')); // W-CS7-Δ21 (v1.0, R-S24)
});
witness('W-JS3 (full chain through the CLI: rerun → skeleton → prompt --keys → check → accept --previous)', () => {
  const { r: s2, d } = rerun(F('minimal-organization-v2.json'), W('minimal/sdd.jsonld'));
  const inv = path.join(d, 'inventory.jsonld'), planPath = path.join(d, 'rerun-plan.jsonld'), plan = json(read(planPath));
  const sk = tmp('skeleton-v2.jsonld');
  const s3 = sdd('skeleton', inv, '--out', sk);
  const keyList = [...plan.changed, ...plan.added].sort();
  const keys = put('keys-rerun.json', JSON.stringify(keyList));
  const { r: s4, d: pd } = promptDir(sk, inv, '--keys', keys, '--previous', W('minimal/sdd.jsonld'));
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
witness('W-CS7-Δ9 (an NSC + an SDD from Jira input: E-USAGE, nothing written; restated 2026-12-12: R-S17\'s detail exactly)', () => {
  const { r, d } = rerun(NSC('teams.contract.json'), W('minimal/sdd.jsonld'));
  return all(expect(r.status === 2 && json(Buffer.from(r.stderr)).code === 'E-USAGE', `${r.status} ${r.stderr}`), expect(!fs.existsSync(d), 'out dir written'),
    expect(json(Buffer.from(r.stderr)).message === 'the previous SDD was made from another source format (jira-assets-import/2021_09_15); this input is nsc/1.0', `message ${r.stderr}`));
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

// ---------- C-S6, SDD v0.8.1 (prop-009): R-S35 and deciding a carried mapping again (v1.0: the issued files) ----------
const fenced = (file) => { const t = read(W(file)).toString('utf8'); const i = t.indexOf('```json'); return JSON.parse(i < 0 ? t : t.slice(i + 7, t.lastIndexOf('```'))); };
const byKeyOf = (v) => new Map(v.mappings.map((m) => [m.key, m]));
const DECBY = (by, decisions, extra = {}) => put('decisions.json', JSON.stringify({ by, decisions, nullEquivalents: {}, ...extra }));
/** C-S4 on (skeleton, prompt, paste) must give the issued report byte for byte: the pair is then used as C-S6's input. */
const issued = (sk, prompt, paste, report, status = 0) => {
  const c = sdd('check', sk, W(prompt), W(paste));
  return all(expect(c.status === status, `check exit ${c.status} ${c.stderr}`), expect(same(c.stdout, read(W(report))), `check report differs from ${report}`));
};
const FULL_ACCEPT_ALL = () => json(read(FSK)).slots.map((x) => ({ key: x.key, decision: 'accept' }));

witness('R-S35 / W-CS6-Δ16 (decisions across batches): every slot accepted -> exit 1 E-ACC-RANGE on ct:ot:Hard Drive, nothing written', () => {
  const ok = all(issued(FSK, 'full/prompt-1-of-2.txt', 'full/proposal-batch1-process.txt', 'full/check-report-batch1-process.jsonld'),
    issued(FSK, 'full/prompt-2-of-2.txt', 'full/proposal-batch2.txt', 'full/check-report-batch2.jsonld'));
  if (ok !== true) return ok;
  const out = tmp('never.jsonld');
  const R2 = sha(W('full/check-report-batch2.jsonld')); // batch 2's Software thing t2 is information content (R-S38)
  const r = accept(FSK, FINV, DEC(FULL_ACCEPT_ALL(), {}, { confirmations: [C({ report: R2, id: 't2' })] }),
    [[W('full/check-report-batch1-process.jsonld'), W('full/proposal-batch1-process.txt')], [W('full/check-report-batch2.jsonld'), W('full/proposal-batch2.txt')]], '--out', out);
  const e = (() => { try { return json(Buffer.from(r.stderr)); } catch { return {}; } })();
  return all(refused(r, 1, 'E-ACC-RANGE', out), expect(e.key === 'ct:ot:Hard Drive' && e.rule === 'R-S35', r.stderr),
    expect(/bfo:BFO_0000176/.test(e.message) && /\brange\b/.test(e.message) && /ot:Server/.test(e.message), `message names the relation, side and type: ${e.message}`),
    expect(!/\b(correct|approved|accepted|verified)\b/i.test(e.message), 'an R-S14 word'));
});
witness('R-S35 / W-CS6-Δ17 (a type decided again over a previous SDD): accept ot:Server as a process -> exit 1 E-ACC-RANGE on ct:ot:Blade Server', () => {
  const ok = issued(FSK, 'full/prompt-server.txt', 'full/proposal-server-process.txt', 'full/check-report-server-process.jsonld');
  if (ok !== true) return ok;
  const out = tmp('never.jsonld');
  const r = accept(FSK, FINV, DEC([{ key: 'ot:Server', decision: 'accept' }]), [[W('full/check-report-server-process.jsonld'), W('full/proposal-server-process.txt')]], '--previous', W('full/sdd.jsonld'), '--out', out);
  return all(refused(r, 1, 'E-ACC-RANGE', out), expect(json(Buffer.from(r.stderr)).key === 'ct:ot:Blade Server', r.stderr));
});
witness('R-S35 / W-CS6-Δ18 (the connected relations decided too) -> full/sdd-server-reconsidered.jsonld', () => {
  const ok = issued(FSK, 'full/prompt-server-ct.txt', 'full/proposal-server-ct.txt', 'full/check-report-server-ct.jsonld');
  if (ok !== true) return ok;
  const r = accept(FSK, FINV, DEC([{ key: 'ot:Server', decision: 'accept' }, { key: 'ct:ot:Blade Server', decision: 'reject' }, { key: 'ct:ot:Hard Drive', decision: 'reject' }]),
    [[W('full/check-report-server-ct.jsonld'), W('full/proposal-server-ct.txt')]], '--previous', W('full/sdd.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(W('full/sdd.jsonld')));
  const keys = ['ct:ot:Blade Server', 'ct:ot:Hard Drive', 'ot:Server'];
  return all(sddMatches(r, r.stdout, 'full/sdd-server-reconsidered.jsonld'), expect(eq(v.open, keys.slice(0, 2)), `open ${JSON.stringify(v.open)}`),
    expect(prev.mappings.filter((m) => !keys.includes(m.key)).every((m) => eq(byKeyOf(v).get(m.key), m)), 'another mapping changed'));
});
witness('W-CS6-Δ19 (rejecting a carried mapping) -> minimal/sdd-withdrawn.jsonld', () => {
  const r = accept(MSK, MIN, DEC([{ key: 'at:Organization/Name', decision: 'reject' }]), [N_PAIR], '--previous', W('minimal/sdd.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(W('minimal/sdd.jsonld')));
  return all(expect(same(r.stdout, read(W('minimal/sdd-withdrawn.jsonld'))), 'bytes differ from minimal/sdd-withdrawn.jsonld (nothing accepted in this act)'),
    expect(eq(v.open, ['at:Organization/Name']), `open ${JSON.stringify(v.open)}`),
    expect(eq(v.mappings, prev.mappings.filter((m) => m.key !== 'at:Organization/Name')), 'the other two are not byte-identical'));
});
witness('W-CS6-Δ20 (accepting a carried mapping again) -> minimal/sdd-name-reaccepted.jsonld', () => {
  const ok = issued(MSK, 'minimal/prompt-name.txt', 'minimal/proposal-name.txt', 'minimal/check-report-name.jsonld');
  if (ok !== true) return ok;
  const r = accept(MSK, MIN, DECBY('Dana', [{ key: 'at:Organization/Name', decision: 'accept' }]), [[W('minimal/check-report-name.jsonld'), W('minimal/proposal-name.txt')]], '--previous', W('minimal/sdd.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(W('minimal/sdd.jsonld')));
  const name = byKeyOf(v).get('at:Organization/Name');
  return all(sddMatches(r, r.stdout, 'minimal/sdd-name-reaccepted.jsonld'), expect(name.acceptance.by === 'Dana' && name.rationale === 'Reconsidered witness mapping.', 'Name\'s new record'),
    expect(eq(v.mappings.filter((m) => m.key !== 'at:Organization/Name'), prev.mappings.filter((m) => m.key !== 'at:Organization/Name')), 'the other two are not byte-identical'));
});

// ======================================================================================================================
// ---------- SDD v1.0 (prop-008): things, about and role, the person's relation, merges and splits, known things ----------
// The issued files of §11 are the targets; every check report used by C-S6 below is first reproduced by C-S4 here.
// ======================================================================================================================
const stderrOf = (r) => { try { return json(Buffer.from(r.stderr)); } catch { return {}; } };
const usageWith = (r, detail, out) => all(refused(r, 2, 'E-USAGE', out), expect(stderrOf(r).message === detail, `detail ${JSON.stringify(stderrOf(r).message)}`));
const refusedKey = (r, code, key, out) => all(refused(r, 1, code, out), expect(stderrOf(r).key === key, `key ${JSON.stringify(stderrOf(r).key)} ${r.stderr}`));
const entryOf = (v, i = 0, list = 'errors') => { const e = v[list][i]; return e && [e.code, e.key, e.field, e.value, e.rule]; };
const ACCEPT_ALL = (sk) => json(read(sk)).slots.map((x) => ({ key: x.key, decision: 'accept' }));

// ---------- C-S2 ----------
witness('W-CS2-Δ6 (the SDD context on an inventory: E-USAGE with R-S16\'s detail, never E-CTX-EXTERNAL)', () => {
  const inv = json(read(MIN)); inv['@context'] = 'https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v3.jsonld';
  const out = tmp('sk.jsonld');
  return usageWith(sdd('skeleton', put('inv-v3ctx.jsonld', JSON.stringify(inv, null, 2) + '\n'), '--out', out),
    "the file's context is sdd-v3.jsonld, which only an SDD uses; this artifact uses sdd-v2.jsonld", out);
});

// ---------- C-S3 ----------
const promptLines = (d, f) => dataLinesOf(read(path.join(d, f)).toString('utf8'));
witness('W-CS3-N (v1.0: previous none, no KNOWN line, maxLines 120, lines 3)', () => {
  const set = json(read(W('minimal/prompt-set.jsonld')));
  const text = read(W('minimal/prompt.txt')).toString('utf8').split('\n');
  const kb = text.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----');
  return all(expect(text[5] === 'previous: none', text[5]), expect(text[kb + 1] === '-----END KNOWN THINGS-----', 'KNOWN not empty'),
    expect(set.maxLines === 120 && set.previousSddSha256 === null && set.prompts[0].lines === 3, JSON.stringify(set).slice(0, 300)));
});
witness('W-CS3-Δ11 (--max-lines 39 -> full/prompt-lines-*-of-2.txt, full/prompt-set-lines.jsonld)', () => {
  const { r, d } = promptDir(FSK, FINV, '--max-lines', '39');
  const files = fs.existsSync(d) ? fs.readdirSync(d).sort() : [];
  const batches = (n) => { const x = promptDir(FSK, FINV, '--max-lines', String(n)); return json(read(path.join(x.d, 'prompt-set.jsonld'))).prompts.length; };
  const range = [39, 40, 41].map(batches), one = [52, 120].map(batches);
  return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(eq(files, ['prompt-1-of-2.txt', 'prompt-2-of-2.txt', 'prompt-set.jsonld']), files.join()),
    expect(same(read(path.join(d, 'prompt-1-of-2.txt')), read(W('full/prompt-lines-1-of-2.txt'))), 'batch 1 bytes'),
    expect(same(read(path.join(d, 'prompt-2-of-2.txt')), read(W('full/prompt-lines-2-of-2.txt'))), 'batch 2 bytes'),
    expect(same(read(path.join(d, 'prompt-set.jsonld')), read(W('full/prompt-set-lines.jsonld'))), 'prompt set bytes'),
    expect(promptLines(d, 'prompt-1-of-2.txt').length === 39 && promptLines(d, 'prompt-2-of-2.txt').length === 13, 'lines'),
    expect(eq(range, [2, 2, 2]) && eq(one, [1, 1]), `batches ${range} ${one}`));
});
witness('W-CS3-Δ12 (--max-lines 8: 9 batches, the Hardware group whole, W-PROMPT-LINES)', () => {
  const { r, d } = promptDir(FSK, FINV, '--max-lines', '8');
  const set = json(read(path.join(d, 'prompt-set.jsonld')));
  const firstKeys = set.prompts.map((p) => JSON.parse(promptLines(d, p.file)[0]).key);
  return all(expect(r.status === 0, `exit ${r.status}`), expect(set.prompts.length === 9, `batches ${set.prompts.length}`),
    expect(eq(firstKeys, ['ot:Organization', 'ot:Person', 'ot:Location', 'ot:Hardware', 'ot:Laptop', 'ot:Server', 'ot:Blade Server', 'ot:Software', 'ot:Scan Event']), JSON.stringify(firstKeys)),
    expect(eq(set.warnings, [{ code: 'W-PROMPT-LINES', key: 'ot:Hardware', lines: 9, maxLines: 8 }]), JSON.stringify(set.warnings)),
    expect(set.prompts[3].lines === 9 && set.maxLines === 8, 'Hardware batch lines'));
});
witness('W-CS3-Δ13 (a bad line limit: E-USAGE, nothing written)', () => all(...['0', '1.5', 'x'].map((n) => {
  const d = tmp('prompts');
  return all(refused(sdd('prompt', MSK, MIN, '--max-lines', n, '--out-dir', d), 2, 'E-USAGE'), expect(!fs.existsSync(d), `--max-lines ${n}: written`));
})));
witness('W-CS3-Δ14 (known things -> minimal/prompt-rerun.txt; previousSddSha256)', () => {
  const { r, d } = promptDir(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), '--keys', W('minimal/keys-rerun.json'), '--previous', W('minimal/sdd.jsonld'));
  const set = json(read(path.join(d, 'prompt-set.jsonld'))), text = read(path.join(d, 'prompt-1-of-1.txt')).toString('utf8').split('\n');
  const kb = text.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----');
  return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt-rerun.txt'))), 'bytes'),
    expect(set.previousSddSha256 === sha(W('minimal/sdd.jsonld')) && text[5] === `previous: ${sha(W('minimal/sdd.jsonld'))}`, 'previous'),
    expect(text[kb + 1] === '{"key":"ot:Organization","class":"cco:ont00001180","label":"Organization"}' && text[kb + 2] === '-----END KNOWN THINGS-----', 'KNOWN'));
});
witness('W-CS3-Δ15 (a version-3 previous SDD: E-USAGE, R-S24\'s detail)', () => {
  const d = tmp('prompts');
  return all(usageWith(sdd('prompt', W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), '--keys', W('minimal/keys-rerun.json'), '--previous', W('superseded/v8/minimal/sdd.jsonld'), '--out-dir', d),
    'the previous SDD has sddVersion 3; this release reads only sddVersion 4'), expect(!fs.existsSync(d), 'written'));
});
witness('W-CS3-Δ16 (a previous SDD of another source: E-USAGE; restated 2026-12-13: R-S17\x27s detail)', () => {
  const d = tmp('prompts');
  return all(usageWith(sdd('prompt', MSK, MIN, '--previous', W('nsc/sdd-things.jsonld'), '--out-dir', d),
    'the previous SDD was made from another source format (nsc/1.0); this input is jira-assets-import/2021_09_15'), expect(!fs.existsSync(d), 'written'));
});
witness('W-CS3-Δ19 (a previous SDD of another contract: E-USAGE, the contract detail; control)', () => {
  const d = tmp('prompts'), d2 = tmp('prompts');
  const ok = usageWith(sdd('prompt', W('nsc/skeleton.jsonld'), W('nsc/inventory.jsonld'), '--previous', W('nsc/sdd-jira-users.jsonld'), '--out-dir', d),
    'the previous SDD was made from another contract (nsc:gen:2b22a7edca2c6535); this input is nsc:gen:4a022d9dbb2b84f1');
  const ctl = sdd('prompt', W('nsc/skeleton.jsonld'), W('nsc/inventory.jsonld'), '--previous', W('nsc/sdd-things.jsonld'), '--out-dir', d2);
  const known = ctl.status === 0 ? fs.readdirSync(d2).filter((f) => f.startsWith('prompt-')).map((f) => read(path.join(d2, f)).toString('utf8')) : [];
  const want = json(read(W('nsc/sdd-things.jsonld'))).things.map((t) => JSON.stringify({ key: t.key, class: t.class, label: t.label })).sort();
  const lines = known.length ? known[0].split('\n') : [];
  const got = lines.slice(lines.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----') + 1, lines.indexOf('-----END KNOWN THINGS-----')).sort();
  return all(ok, expect(!fs.existsSync(d), 'written'), expect(ctl.status === 0, `control exit ${ctl.status} ${ctl.stderr}`), expect(eq(got, want), `control KNOWN lines ${JSON.stringify(got)}`));
});
witness('W-CS3-Δ17 (the catalogue\'s order; v1.1: 1,282, 154 and 177 lines)', () => {
  const L = read(W('minimal/prompt.txt')).toString('utf8').split('\n');
  const b = L.indexOf('-----BEGIN CATALOGUE-----'), e = L.indexOf('-----END CATALOGUE-----');
  const body = L.slice(b + 1, e), heads = body.map((l, i) => [l, i]).filter(([l]) => l.startsWith('# '));
  const counts = heads.map(([, i], j) => (j + 1 < heads.length ? heads[j + 1][1] : body.length) - i - 1);
  return all(expect(eq(heads.map(([l]) => l), ['# Things in the world (class of a thing, referentClass)', '# Information Content Entity classes (recordClass, iceClass)', '# Object properties (relation)']), JSON.stringify(heads)),
    expect(eq(counts, [1282, 154, 177]), `counts ${counts}`));
});
witness('W-CS3-Δ18 (hostile text in a known thing -> hostile/prompt-known.txt)', () => {
  const { r, d } = promptDir(W('hostile/skeleton.jsonld'), W('hostile/inventory.jsonld'), '--previous', W('hostile/sdd-things.jsonld'));
  const buf = read(path.join(d, 'prompt-1-of-1.txt')), text = buf.toString('utf8'), L = text.split('\n');
  const known = L.slice(L.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----') + 1, L.indexOf('-----END KNOWN THINGS-----'));
  const label = json(read(W('hostile/sdd-things.jsonld'))).things.find((t) => t.key !== 'ot:Organization')?.label ?? '';
  return all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(same(buf, read(W('hostile/prompt-known.txt'))), 'bytes differ from hostile/prompt-known.txt'),
    expect(!buf.includes(0x0d) && !/[\u2028\u2029]/.test(text), 'CR or separator'),
    expect(L.filter((l) => l === '-----END DATA-----').length === 1 && L.filter((l) => l === '-----END KNOWN THINGS-----').length === 1, 'end lines'),
    expect(known.every((l) => { try { JSON.parse(l); return true; } catch { return false; } }), 'KNOWN not JSON'),
    expect(label.length > 0 && known.some((l) => JSON.parse(l).label === label), 'label not in a KNOWN line'));
});
witness('W-CS3-Δ18 (C-S4 and C-S6 behind it: hostile/check-report-things.jsonld, hostile/sdd-things.jsonld)', () => {
  const ok = issued(W('hostile/skeleton.jsonld'), 'hostile/prompt.txt', 'hostile/proposal-things.txt', 'hostile/check-report-things.jsonld');
  if (ok !== true) return ok;
  const r = accept(W('hostile/skeleton.jsonld'), W('hostile/inventory.jsonld'), DEC(ACCEPT_ALL(W('hostile/skeleton.jsonld'))), [[W('hostile/check-report-things.jsonld'), W('hostile/proposal-things.txt')]]);
  return sddMatches(r, r.stdout, 'hostile/sdd-things.jsonld');
});
witness('E-S3 (v1.1: the default-budget full prompt is 73,993 bytes, 75,832 + Δ_C, one batch)', () => {
  const { r, d } = promptDir(FSK, FINV);
  return all(expect(r.status === 0, `exit ${r.status}`), expect(read(path.join(d, 'prompt-1-of-1.txt')).length === 75832 + DC && 75832 + DC === 73993, `size ${read(path.join(d, 'prompt-1-of-1.txt')).length}`),
    expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(FPR)), 'bytes differ from full/prompt.txt'));
});

// ---------- C-S4 ----------
const TP = () => fenced('minimal/proposal-things.txt');
const one = (p, want, prompt = MPR, sk = MSK) => { const { r, v } = check(sk, prompt, p); return all(expect(r.status === 1 && v.errors.length === 1, `exit ${r.status} errors ${JSON.stringify(v && v.errors)}`), expect(eq(entryOf(v), want), JSON.stringify(entryOf(v)))); };
const byKey = (p, k) => p.mappings.find((m) => m.key === k);
witness('W-CS4-Δ21 (a thing behind a column) -> minimal/check-report-things.jsonld', () => issued(MSK, 'minimal/prompt.txt', 'minimal/proposal-things.txt', 'minimal/check-report-things.jsonld'));
witness('W-CS4-Δ22 (evidence outside the batch)', () => { const p = TP(); p.things[1].evidence = ['at:Organization/Budget']; return one(p, ['E-CHK-EVIDENCE', 't2', 'evidence', 'at:Organization/Budget', 'R-S36']); });
witness('W-CS4-Δ23 (about names nothing)', () => { const p = TP(); byKey(p, 'at:Organization/Cost Center').about = 't9'; return one(p, ['E-CHK-ABOUT', 'at:Organization/Cost Center', 'about', 't9', 'R-S37']); });
witness('W-CS4-Δ24 (referent and referentClass disagree)', () => { const p = TP(); p.things[0].class = 'cco:ont00001262'; return one(p, ['E-CHK-REFERENT-CLASS', 'ot:Organization', 'referentClass', 'cco:ont00001180', 'R-S36']); });
witness('W-CS4-Δ25 (an unknown referent)', () => { const p = TP(); byKey(p, 'ot:Organization').referent = 't7'; return one(p, ['E-CHK-REFERENT', 'ot:Organization', 'referent', 't7', 'R-S36']); });
const AGENT_MSG = (rel, label, unstated) => `relation ${rel} (${label}) is admitted with an Agent warning: the term list does not state that ${unstated}. Membership of Agent is not shown by class; decide whether the relation holds for these things.`;
// W-CS4-Δ15 (v1.1): the full fixture's two W-CHK-RANGE-AGENT, on the CCO 2.2 term list, as [code, key, field, value, rule] and message.
const PERSON_AGENT = 'cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent)', ORG_AGENT = 'cco:ont00001180 (Organization) is a subclass of cco:ont00001017 (Agent)';
const DEPT_AGENT = [['W-CHK-RANGE-AGENT', 'at:Person/Department', 'relation', 'cco:ont00001939', 'R-S8'], AGENT_MSG('cco:ont00001939', 'is affiliated with', `${PERSON_AGENT}, nor that ${ORG_AGENT}`)];
const OWNER_AGENT = [['W-CHK-RANGE-AGENT', 'at:Hardware/Owner', 'relation', 'cco:ont00001925', 'R-S8'], AGENT_MSG('cco:ont00001925', 'is used by', PERSON_AGENT)];
/** The warnings at index i, exactly the expected [entry, message] pairs. */
const agentWarnings = (v, i, ...want) => all(...want.map(([entry, message], j) => all(
  expect(eq(entryOf(v, i + j, 'warnings'), entry), JSON.stringify(v.warnings[i + j])),
  expect((v.warnings[i + j] || {}).message === message, JSON.stringify(v.warnings[i + j])))));
witness('W-CS4-Δ26 (one thing, two referents)', () => {
  const { r, v } = check(FSK, FPR, W('full/proposal-shared-referent.txt'));
  return all(expect(r.status === 1, `exit ${r.status}`), expect(eq(v.errors.map((e) => [e.code, e.key, e.field, e.value]), [['E-CHK-REFERENT', 'ot:Laptop', 'referent', 't4']]), JSON.stringify(codes(v.errors))),
    // v1.1: warnings as W-CS4-Δ15's three, its two W-CHK-RANGE-AGENT included.
    expect(eq(codes(v.warnings), [['W-CHK-THING-ICE', 't9'], ['W-CHK-RANGE-AGENT', 'at:Person/Department'], ['W-CHK-RANGE-AGENT', 'at:Hardware/Owner']]), JSON.stringify(codes(v.warnings))),
    agentWarnings(v, 1, DEPT_AGENT, OWNER_AGENT));
});
witness('W-CS4-Δ27 (the model gives an attribute relation)', () => { const p = TP(); byKey(p, 'at:Organization/Cost Center').relation = 'bfo:BFO_0000178'; return one(p, ['E-CHK-HUMAN-FIELD', 'at:Organization/Cost Center', 'relation', null, 'R-S10']); });
witness('W-CS4-Δ28 (a role without a thing)', () => { const p = TP(); byKey(p, 'at:Organization/Name').about = 'record'; return one(p, ['E-CHK-ROLE', 'at:Organization/Name', 'role', 'designates', 'R-S37']); });
witness('W-CS4-Δ29 (a repeated thing id)', () => {
  const p = TP(); p.things.push({ id: 't1', class: 'cco:ont00001180', label: 'again', evidence: ['at:Organization/Name'], rationale: 'x' });
  return one(p, ['E-CHK-THING-ID', 't1', 'id', 't1', 'R-S36']);
});
witness('W-CS4-Δ30 (a thing classed as information content) -> minimal/check-report-thing-ice.jsonld', () => issued(MSK, 'minimal/prompt.txt', 'minimal/proposal-thing-ice.txt', 'minimal/check-report-thing-ice.jsonld'));
witness('W-CS4-Δ31 (a thing\'s class of the wrong kind)', () => {
  const p = TP(); p.things[1].class = 'cco:ont00001808';
  const { v } = check(MSK, MPR, p);
  return all(one(p, ['E-CHK-KIND', 't2', 'class', 'cco:ont00001808', 'R-S7']), expect(v.errors[0].message === 'class cco:ont00001808 is not a permitted class term.', v.errors[0].message));
});
witness('W-CS4-Δ32 (Agent, the reverse case) -> full/check-report-agent.jsonld', () => {
  const ok = issued(FSK, 'full/prompt.txt', 'full/proposal-agent.txt', 'full/check-report-agent.jsonld');
  const v = json(read(W('full/check-report-agent.jsonld')));
  // v1.1: W-CHK-RANGE-AGENT on Department (is affiliated with: its range side fails for Organization), then Manager's, unchanged.
  return all(ok, expect(eq(codes(v.warnings), [['W-CHK-THING-ICE', 't9'], ['W-CHK-RANGE-AGENT', 'at:Person/Department'], ['W-CHK-RANGE-AGENT', 'at:Person/Manager']]), JSON.stringify(codes(v.warnings))),
    agentWarnings(v, 1, [DEPT_AGENT[0], AGENT_MSG('cco:ont00001939', 'is affiliated with', ORG_AGENT)],
      [['W-CHK-RANGE-AGENT', 'at:Person/Manager', 'relation', 'cco:ont00001798', 'R-S8'], AGENT_MSG('cco:ont00001798', 'is supervised by', 'cco:ont00001017 (Agent) is a subclass of cco:ont00001262 (Person)')]));
});
const FV = () => fenced('full/proposal-valid.txt');
// v1.1, restated on the registrar's answer to Q-CCO-1 (option B, 2026-12-30): made with cco:ont00001813 (uses), since
// CCO 2.2 gives receives (cco:ont00001978) a range that Organization fails by an error.
witness('W-CS4-Δ33 (Agent, the forward case; v1.1: with uses)', () => {
  const p = FV(); byKey(p, 'at:Person/Department').relation = 'cco:ont00001813';
  const { r, v } = check(FSK, FPR, p);
  return all(exact(r, v, 0, [], [['W-CHK-THING-ICE', 't9'], ['W-CHK-RANGE-AGENT', 'at:Person/Department'], ['W-CHK-RANGE-AGENT', 'at:Hardware/Owner']]),
    agentWarnings(v, 1, [['W-CHK-RANGE-AGENT', 'at:Person/Department', 'relation', 'cco:ont00001813', 'R-S8'], AGENT_MSG('cco:ont00001813', 'uses', PERSON_AGENT)], OWNER_AGENT));
});
witness('W-CS4-Δ34 (Agent and another failure: E-CHK-RANGE)', () => {
  const p = FV(); byKey(p, 'at:Person/Department').relation = 'cco:ont00001984';
  const { r, v } = check(FSK, FPR, p);
  // v1.1: the same error; then W-CHK-RANGE-AGENT on Owner with W-CS4-Δ15's message.
  return all(exact(r, v, 1, [['E-CHK-RANGE', 'at:Person/Department']], [['W-CHK-THING-ICE', 't9'], ['W-CHK-RANGE-AGENT', 'at:Hardware/Owner']]), agentWarnings(v, 1, OWNER_AGENT));
});
witness('W-CS4-Δ35 (a type\'s known referent) -> full/prompt-server.txt, full/check-report-server-known.jsonld', () => {
  const { r, d } = promptDir(FSK, FINV, '--keys', put('keys.json', JSON.stringify(['ot:Server'])), '--previous', W('full/sdd.jsonld'));
  return all(expect(r.status === 0, `prompt exit ${r.status}`), expect(same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('full/prompt-server.txt'))), 'prompt bytes differ'),
    issued(FSK, 'full/prompt-server.txt', 'full/proposal-server-known.txt', 'full/check-report-server-known.jsonld'),
    expect(json(read(W('full/check-report-server-known.jsonld'))).previousSddSha256 === sha(W('full/sdd.jsonld')), 'previousSddSha256'));
});
witness('W-CS4-Δ36 (another type\'s known thing)', () => {
  const p = fenced('full/proposal-server-known.txt'); Object.assign(byKey(p, 'ot:Server'), { referent: 'ot:Person', referentClass: 'cco:ont00001262' });
  return one(p, ['E-CHK-REFERENT', 'ot:Server', 'referent', 'ot:Person', 'R-S36'], W('full/prompt-server.txt'), FSK);
});
witness('W-CS4-Δ37 (a top-level class on a thing)', () => {
  const p = TP(); p.things[1].class = 'bfo:BFO_0000040';
  const { r, v } = check(MSK, MPR, p);
  return all(exact(r, v, 0, [], [['W-CHK-GENERIC', 't2']]), expect(eq(entryOf(v, 0, 'warnings'), ['W-CHK-GENERIC', 't2', 'class', 'bfo:BFO_0000040', 'R-S5']), JSON.stringify(v.warnings)));
});
witness('W-CS4-Δ38 (an act behind two columns) -> full/check-report-things.jsonld', () => issued(FSK, 'full/prompt.txt', 'full/proposal-things.txt', 'full/check-report-things.jsonld'));
witness('W-CS4-Δ39 (member order does not decide validity)', () => {
  const c = sdd('check', MSK, MPR, W('minimal/proposal-things-mappings-first.txt'));
  const a = json(c.stdout), b = json(read(W('minimal/check-report-things.jsonld')));
  return all(expect(c.status === 0, `exit ${c.status}`), expect(a.proposalSha256 === sha(W('minimal/proposal-things-mappings-first.txt')), 'proposalSha256'),
    expect(eq({ ...a, proposalSha256: null }, { ...b, proposalSha256: null }), 'report differs beyond proposalSha256'));
});
witness('W-CS4-Δ40 (a thing no mapping names) -> minimal/check-report-unreferenced.jsonld', () => issued(MSK, 'minimal/prompt.txt', 'minimal/proposal-unreferenced.txt', 'minimal/check-report-unreferenced.jsonld'));
// W-CS4-Δ42 / Δ43 (2026-12-12, on the registrar's review of M3): a referent is reserved only once its type's `referent`
// check passes (R-S20, R-S36). The prompt, pastes and reports are compared byte for byte once the generator has issued
// them; until then the outcome is checked from the spec's text on pastes made as it describes.
const PENDING = new Set();
// Until the M6 files were issued (p8-m6gen, ed93b47) a missing file was listed as pending; now a missing file fails.
const issuedOr = (file, fn) => (fs.existsSync(W(file)) ? fn() : `${file} is not issued`);
// The files pending issue by the registrar's rulings of 2026-12-14 (SDD §11): compared once present, listed until then.
const pendingOr = (file, fn) => { if (fs.existsSync(W(file))) return fn(); PENDING.add(file); return true; };
const KNOWN_BLOCK = (text) => { const L = text.split('\n'); return L.slice(L.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----') + 1, L.indexOf('-----END KNOWN THINGS-----')); };
const orgPersonPrompt = () => {
  const { r, d } = promptDir(FSK, FINV, '--keys', put('keys.json', JSON.stringify(['ot:Organization', 'ot:Person'])), '--previous', W('full/sdd.jsonld'));
  return { r, file: path.join(d, 'prompt-1-of-1.txt') };
};
const claimPaste = (org, orgRc, person, personRc) => JSON.stringify({
  skeletonSha256: sha(FSK), batch: '1/1', things: [],
  mappings: [
    { key: 'ot:Organization', referent: org, recordClass: 'cco:ont00000853', referentClass: orgRc, rationale: 'Witness mapping.' },
    { key: 'ot:Person', referent: person, recordClass: 'cco:ont00000853', referentClass: personRc, rationale: 'Witness mapping.' },
  ],
}, null, 2) + '\n';
const referentClaim = (claimant, value) => ({
  code: 'E-CHK-REFERENT', key: claimant, field: 'referent', value, rule: 'R-S36',
  message: `${claimant} must name as referent a thing of this reply, or its own known key, that no other type names; it names ${value}.`,
});
for (const [id, name, paste, claimant, value] of [
  ['W-CS4-Δ42 (a type wrongly claims another type\'s known referent, before it)', 'referent-claimed',
    () => claimPaste('ot:Person', 'cco:ont00001262', 'ot:Person', 'cco:ont00001262'), 'ot:Organization', 'ot:Person'],
  ['W-CS4-Δ43 (the same claim, after the valid type)', 'referent-claimed-after',
    () => claimPaste('ot:Organization', 'cco:ont00001180', 'ot:Organization', 'cco:ont00001180'), 'ot:Person', 'ot:Organization'],
]) {
  witness(`${id} -> full/prompt-org-person.txt, full/proposal-${name}.txt, full/check-report-${name}.jsonld`, () => {
    const { r: pr, file } = orgPersonPrompt();
    if (pr.status !== 0) return `prompt exit ${pr.status} ${pr.stderr}`;
    const text = read(file).toString('utf8'), full = read(FPR).toString('utf8');
    const fullData = dataLinesOf(full).filter((l) => l.startsWith('{"key":"ot:Organization",') || l.startsWith('{"key":"ot:Person",'));
    const known = KNOWN_BLOCK(text);
    const promptOk = all(expect(fullData.length === 2 && eq(dataLinesOf(text), fullData), 'DATA: the two type lines of full/prompt.txt'),
      expect(eq(known, KNOWN_BLOCK(read(W('full/prompt-server.txt')).toString('utf8'))) && known.length === 10, 'KNOWN: prompt-server.txt\'s ten lines'),
      expect(known.includes('{"key":"ot:Organization","class":"cco:ont00001180","label":"Organization"}') && known.includes('{"key":"ot:Person","class":"cco:ont00001262","label":"Person"}'), 'KNOWN lines'),
      expect(text.split('\n')[5] === `previous: ${sha(W('full/sdd.jsonld'))}`, 'previous: line'),
      issuedOr('full/prompt-org-person.txt', () => expect(same(read(file), read(W('full/prompt-org-person.txt'))), 'prompt-org-person bytes')));
    if (promptOk !== true) return promptOk;
    const pasteFile = put(`proposal-${name}.txt`, paste());
    const c = sdd('check', FSK, file, pasteFile);
    const v = c.stdout.length ? json(c.stdout) : null;
    return all(expect(c.status === 1 && v, `check exit ${c.status} ${c.stderr}`),
      expect(v.status === 'rejected' && v.previousSddSha256 === sha(W('full/sdd.jsonld')), 'status / previousSddSha256'),
      expect(eq(v.errors, [referentClaim(claimant, value)]), `errors ${JSON.stringify(v.errors)}`),
      expect(eq(v.warnings, []), `warnings ${JSON.stringify(v.warnings)}`),
      issuedOr(`full/proposal-${name}.txt`, () => expect(same(read(pasteFile), read(W(`full/proposal-${name}.txt`))), `proposal-${name} bytes`)),
      issuedOr(`full/check-report-${name}.jsonld`, () => issued(FSK, 'full/prompt-org-person.txt', `full/proposal-${name}.txt`, `full/check-report-${name}.jsonld`, 1)));
  });
}
witness('W-CS4-Δ41 (a prompt whose previous: line this release does not write: E-USAGE)', () => {
  const p1 = put('prompt-zzz.txt', read(MPR).toString('utf8').replace('\nprevious: none\n', '\nprevious: zzz\n'));
  const p2 = put('prompt-none.txt', read(W('minimal/prompt-rerun.txt')).toString('utf8').replace(/\nprevious: [0-9a-f]{64}\n/, '\nprevious: none\n'));
  const p3 = put('prompt-noline.txt', read(MPR).toString('utf8').replace('\nprevious: none\n', '\n'));
  return all(expect(read(p1).toString('utf8').includes('\nprevious: zzz\n') && read(p2).toString('utf8').includes('\nprevious: none\n'), 'fixture edit'),
    refused(sdd('check', MSK, p1, W('minimal/proposal-things.txt')), 2, 'E-USAGE'),
    refused(sdd('check', W('minimal/skeleton-v2.jsonld'), p2, W('minimal/proposal-rerun.txt')), 2, 'E-USAGE'),
    refused(sdd('check', MSK, p3, W('minimal/proposal-things.txt')), 2, 'E-USAGE'));
});
witness('W-CS4-Δ19 (no specific classification) -> minimal/check-report-null.jsonld', () => issued(MSK, 'minimal/prompt.txt', 'minimal/proposal-null.txt', 'minimal/check-report-null.jsonld'));
witness('W-CS4-Δ20 (retired field valueProperty: E-CHK-SHAPE at /mappings/1)', () => {
  const p = nProposal(); p.mappings[1].valueProperty = 'cco:ont00001765';
  const { r, v } = check(MSK, MPR, p);
  return all(exact(r, v, 1, [['E-CHK-SHAPE', null]]), expect(v.errors[0].value === '/mappings/1' && /additionalProperties/.test(v.errors[0].message), JSON.stringify(v.errors[0])));
});

// ---------- C-S5 ----------
witness('W-CS5-Δ2 (known things kept) -> minimal/repair-prompt-rerun.txt', () => {
  const ok = issued(W('minimal/skeleton-v2.jsonld'), 'minimal/prompt-rerun.txt', 'minimal/bad-proposal-rerun.txt', 'minimal/bad-check-report-rerun.jsonld', 1);
  const r = repair(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), W('minimal/bad-check-report-rerun.jsonld'), W('minimal/prompt-rerun.txt'));
  const L = r.stdout.toString('utf8').split('\n'), P = read(W('minimal/prompt-rerun.txt')).toString('utf8').split('\n');
  const known = (X) => X.slice(X.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----'), X.indexOf('-----END KNOWN THINGS-----') + 1);
  return all(ok, expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(same(r.stdout, read(W('minimal/repair-prompt-rerun.txt'))), 'bytes differ'),
    expect(L[4] === 'round: 2' && L[5] === P[5] && eq(known(L), known(P)) && eq(dataLinesOf(L.join('\n')), dataLinesOf(P.join('\n'))), 'header, DATA or KNOWN'));
});

// ---------- C-S6 ----------
const pair = (dir, name) => [W(`${dir}/check-report-${name}.jsonld`), W(`${dir}/proposal-${name}.txt`)];
const TH_PAIR = pair('minimal', 'things'), TI_PAIR = pair('minimal', 'thing-ice'), FTH_PAIR = pair('full', 'things');
const R_TH = sha(TH_PAIR[0]), R_TI = sha(TI_PAIR[0]), R_FTH = sha(FTH_PAIR[0]);
const D21 = (extra = {}) => DEC(ACC3, {}, { relations: { 'at:Organization/Cost Center': 'bfo:BFO_0000178' }, ...extra });
const FTH_DEC = (extra = {}) => DEC(ACCEPT_ALL(FSK), {}, { confirmations: [C({ report: R_FTH, id: 't9' })], ...extra });
const CC = [{ key: 'at:Organization/Cost Center', decision: 'accept' }];
const sddExact = (r, file) => all(expect(r.status === 0, `exit ${r.status} ${r.stderr}`), expect(same(r.stdout, read(W(file))), `bytes differ from ${file}`));

witness('W-CS6-Δ21 (a thing behind a column) -> minimal/sdd-things.jsonld', () => {
  const r = accept(MSK, MIN, D21(), [TH_PAIR]);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout);
  return all(sddMatches(r, r.stdout, 'minimal/sdd-things.jsonld'), expect(v.sddVersion === 4 && v['@context'].endsWith('/context/sdd-v3.jsonld'), 'version/context'),
    expect(eq(v.things.map((t) => t.key), ['ot:Organization', 'th:at:Organization/Cost Center']), 'things'));
});
witness('W-CS6-Δ22 (information content not confirmed)', () => {
  const out = tmp('never.jsonld');
  return refusedKey(accept(MSK, MIN, ALL3(), [TI_PAIR], '--out', out), 'E-ACC-UNCONFIRMED', 'th:at:Organization/Cost Center', out);
});
witness('W-CS6-Δ23 (information content confirmed) -> minimal/sdd-thing-ice.jsonld', () => {
  const r = accept(MSK, MIN, DEC(ACC3, {}, { confirmations: [C({ report: R_TI, id: 't2' })] }), [TI_PAIR]);
  return sddMatches(r, r.stdout, 'minimal/sdd-thing-ice.jsonld');
});
witness('W-CS6-Δ24 (merging two new things) -> minimal/sdd-merged-new.jsonld', () => {
  const r = accept(MSK, MIN, DEC(ACC3, {}, { merges: [[{ report: R_TH, id: 't1' }, { report: R_TH, id: 't2' }]] }), [TH_PAIR]);
  return sddMatches(r, r.stdout, 'minimal/sdd-merged-new.jsonld');
});
witness('W-CS6-Δ25 (merging two accepted things) -> minimal/prompt-cost-center.txt, minimal/sdd-merged.jsonld', () => {
  const { r: pr, d } = promptDir(MSK, MIN, '--keys', put('keys.json', JSON.stringify(['at:Organization/Cost Center'])), '--previous', W('minimal/sdd-things.jsonld'));
  const ok = all(expect(pr.status === 0 && same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt-cost-center.txt'))), 'prompt-cost-center bytes'),
    issued(MSK, 'minimal/prompt-cost-center.txt', 'minimal/proposal-cost-center.txt', 'minimal/check-report-cost-center.jsonld'));
  if (ok !== true) return ok;
  const r = accept(MSK, MIN, DEC(CC, {}, { merges: [[{ key: 'ot:Organization' }, { key: 'th:at:Organization/Cost Center' }]] }), [pair('minimal', 'cost-center')], '--previous', W('minimal/sdd-things.jsonld'));
  return sddMatches(r, r.stdout, 'minimal/sdd-merged.jsonld');
});
witness('W-CS6-Δ26 (a relation where none can be: E-ACC-RELATION)', () =>
  refusedKey(accept(MSK, MIN, DEC(ACC3, {}, { relations: { 'at:Organization/Name': 'bfo:BFO_0000178' } }), [TH_PAIR]), 'E-ACC-RELATION', 'at:Organization/Name'));
// W-CS6-Δ27, restated 2026-12-12 on the registrar's review of M3: the range side, the thing, is judged first (R-S35).
const messageIs = (r, m) => expect(stderrOf(r).message === m, `message ${JSON.stringify(stderrOf(r).message)}`);
witness('W-CS6-Δ27 (a relation that fails domain and range: E-ACC-RANGE, the thing named)', () => {
  const r = accept(MSK, MIN, DEC(ACC3, {}, { relations: { 'at:Organization/Cost Center': 'cco:ont00001798' } }), [TH_PAIR]);
  return all(refusedKey(r, 'E-ACC-RANGE', 'at:Organization/Cost Center'), messageIs(r,
    'The range of cco:ont00001798 (is supervised by) does not admit th:at:Organization/Cost Center, whose class is cco:ont00001180 (Organization) in this SDD. Decide the relation or the thing again.'));
});
witness('W-CS6-Δ68 (an attribute relation whose domain side alone fails: E-ACC-RANGE, the type named)', () => {
  const r = accept(MSK, MIN, DEC(ACC3, {}, { relations: { 'at:Organization/Cost Center': 'bfo:BFO_0000057' } }), [TH_PAIR]);
  return all(refusedKey(r, 'E-ACC-RANGE', 'at:Organization/Cost Center'), messageIs(r,
    'The domain of bfo:BFO_0000057 (has participant) does not admit ot:Organization, whose referentClass is cco:ont00001180 (Organization) in this SDD. Decide the relation or the type again.'));
});
witness('W-CS6-Δ28 (Agent at accept) -> full/sdd-agent.jsonld', () => {
  const R = sha(W('full/check-report-agent.jsonld'));
  const r = accept(FSK, FINV, DEC(ACCEPT_ALL(FSK), {}, { confirmations: [C({ report: R, id: 't9' })] }), [pair('full', 'agent')]);
  return sddMatches(r, r.stdout, 'full/sdd-agent.jsonld');
});
witness('W-CS6-Δ29 (a type rejected, its attributes kept: E-ACC-ABOUT)', () =>
  refusedKey(accept(MSK, MIN, DEC([{ key: 'ot:Organization', decision: 'reject' }]), [N_PAIR], '--previous', W('minimal/sdd.jsonld')), 'E-ACC-ABOUT', 'at:Organization/Cost Center'));
witness('W-CS6-Δ30 (an act behind two columns) -> full/sdd-things.jsonld', () => { const r = accept(FSK, FINV, FTH_DEC(), [FTH_PAIR]); return sddMatches(r, r.stdout, 'full/sdd-things.jsonld'); });
witness('W-CS6-Δ31 (a split) -> full/sdd-split.jsonld', () => {
  const r = accept(FSK, FINV, FTH_DEC({ splits: [{ thing: { report: R_FTH, id: 't11' }, attributes: ['at:Hardware/Purchase Date'] }] }), [FTH_PAIR]);
  return sddMatches(r, r.stdout, 'full/sdd-split.jsonld');
});
witness('W-CS6-Δ32 (a split whose key is taken) -> full/sdd-split-suffix.jsonld', () => {
  const r = accept(FSK, FINV, FTH_DEC({ splits: [{ thing: { report: R_FTH, id: 't11' }, attributes: ['at:Hardware/Purchase Cost'] }] }), [FTH_PAIR]);
  return sddMatches(r, r.stdout, 'full/sdd-split-suffix.jsonld');
});
witness('W-CS6-Δ33 (a split that moves every attribute: E-ACC-THING-ACT)', () =>
  refusedKey(accept(FSK, FINV, FTH_DEC({ splits: [{ thing: { report: R_FTH, id: 't11' }, attributes: ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date'] }] }), [FTH_PAIR]), 'E-ACC-THING-ACT', 'th:at:Hardware/Purchase Cost'));
const JS3_STEP6 = (prev, ...extra) => accept(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), DEC([ACC3[2]]), [RERUN_PAIR], '--previous', prev, ...extra);
witness('W-CS6-Δ12 / Δ14 / Δ34 (previous SDDs of versions 1, 2 and 3: E-USAGE with R-S24\'s detail)', () => {
  const v1 = put('sdd-v1.jsonld', read(W('minimal/sdd.jsonld')).toString('utf8').replace('"sddVersion": 4', '"sddVersion": 1'));
  return all(usageWith(JS3_STEP6(v1), 'the previous SDD has sddVersion 1; this release reads only sddVersion 4'),
    usageWith(JS3_STEP6(W('superseded/v7/minimal/sdd.jsonld')), 'the previous SDD has sddVersion 2; this release reads only sddVersion 4'),
    usageWith(JS3_STEP6(W('superseded/v8/minimal/sdd.jsonld')), 'the previous SDD has sddVersion 3; this release reads only sddVersion 4'));
});
const rerunPlanMatches = (schema, prev, invFile, planFile) => {
  const { r, d } = rerun(schema, prev);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  return all(expect(same(read(path.join(d, 'inventory.jsonld')), sdd('parse', schema).stdout), 'inventory ≠ sdd parse'),
    invFile ? expect(same(read(path.join(d, 'inventory.jsonld')), read(W(invFile))), `inventory differs from ${invFile}`) : true,
    expect(same(read(path.join(d, 'rerun-plan.jsonld')), read(W(planFile))), `plan differs from ${planFile}`));
};
const statusChain = (fixture, inv, sk, plan, prompt, paste, report, out) => {
  const ok = all(rerunPlanMatches(F(fixture), W('full/sdd-things.jsonld'), inv, plan),
    expect(same(sdd('skeleton', W(inv)).stdout, read(W(sk))), `skeleton differs from ${sk}`));
  if (ok !== true) return ok;
  const { r: pr, d } = promptDir(W(sk), W(inv), '--keys', put('keys.json', JSON.stringify(['at:Hardware/Status'])), '--previous', W('full/sdd-things.jsonld'));
  const ok2 = all(expect(pr.status === 0 && same(read(path.join(d, 'prompt-1-of-1.txt')), read(W(prompt))), `prompt differs from ${prompt}`), issued(W(sk), prompt, paste, report));
  if (ok2 !== true) return ok2;
  const r = accept(W(sk), W(inv), DEC([{ key: 'at:Hardware/Status', decision: 'accept' }]), [[W(report), W(paste)]], '--previous', W('full/sdd-things.jsonld'));
  return sddMatches(r, r.stdout, out);
};
witness('W-CS6-Δ35 (a thing retired with its columns) -> full/sdd-purchase-retired.jsonld', () => statusChain('synthetic-it-assets-v4-purchase-removed.json',
  'full/inventory-v4.jsonld', 'full/skeleton-v4.jsonld', 'full/rerun-plan-purchase-removed.jsonld', 'full/prompt-status.txt', 'full/proposal-status.txt', 'full/check-report-status.jsonld', 'full/sdd-purchase-retired.jsonld'));
witness('W-CS6-Δ36 (a thing kept although its first evidence is gone) -> full/sdd-purchase-kept.jsonld', () => statusChain('synthetic-it-assets-v5-cost-removed.json',
  'full/inventory-v5.jsonld', 'full/skeleton-v5.jsonld', 'full/rerun-plan-cost-removed.jsonld', 'full/prompt-status-v5.txt', 'full/proposal-status-v5.txt', 'full/check-report-status-v5.jsonld', 'full/sdd-purchase-kept.jsonld'));
witness('W-CS6-Δ37 / W-JS6 steps 1-4 (things from a contract) -> nsc/check-report-things.jsonld, nsc/sdd-things.jsonld', () => {
  const { r: pr, d } = promptDir(NSK, NINV);
  const ok = all(expect(pr.status === 0 && same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('nsc/prompt.txt'))), 'nsc/prompt.txt'),
    issued(NSK, 'nsc/prompt.txt', 'nsc/proposal-things.txt', 'nsc/check-report-things.jsonld'));
  if (ok !== true) return ok;
  const r = accept(NSK, NINV, DEC(ACCEPT_ALL(NSK), {}, { relations: { 'att:#/Maintainer': 'cco:ont00001939' } }), [pair('nsc', 'things')]);
  return sddMatches(r, r.stdout, 'nsc/sdd-things.jsonld');
});
witness('W-CS6-Δ38 / W-JS6 steps 5-8 (a contract\'s next extract, a thing decided again) -> nsc/sdd-things-v2.jsonld', () => {
  const ok = all(rerunPlanMatches(NSC('teams-maintainer.contract.json'), W('nsc/sdd-things.jsonld'), 'nsc/inventory-maintainer.jsonld', 'nsc/rerun-plan-maintainer.jsonld'),
    expect(same(sdd('skeleton', W('nsc/inventory-maintainer.jsonld')).stdout, read(W('nsc/skeleton-maintainer.jsonld'))), 'skeleton-maintainer'));
  if (ok !== true) return ok;
  const sk = W('nsc/skeleton-maintainer.jsonld'), inv = W('nsc/inventory-maintainer.jsonld');
  const { r: pr, d } = promptDir(sk, inv, '--keys', put('keys.json', JSON.stringify(['att:#/Maintainer'])), '--previous', W('nsc/sdd-things.jsonld'));
  const ok2 = all(expect(pr.status === 0 && same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('nsc/prompt-maintainer.txt'))), 'nsc/prompt-maintainer.txt'),
    issued(sk, 'nsc/prompt-maintainer.txt', 'nsc/proposal-maintainer.txt', 'nsc/check-report-maintainer.jsonld'));
  if (ok2 !== true) return ok2;
  const r = accept(sk, inv, DEC([{ key: 'att:#/Maintainer', decision: 'accept' }]), [pair('nsc', 'maintainer')], '--previous', W('nsc/sdd-things.jsonld'));
  return sddMatches(r, r.stdout, 'nsc/sdd-things-v2.jsonld');
});
witness('W-CS6-Δ39 (a type rejected with its carried attributes) -> minimal/sdd-thing-rejected.jsonld', () =>
  sddExact(accept(MSK, MIN, DEC(ACC3.map((d) => ({ ...d, decision: 'reject' }))), [N_PAIR], '--previous', W('minimal/sdd.jsonld')), 'minimal/sdd-thing-rejected.jsonld'));
const CC_PAIR = pair('minimal', 'cost-center');
witness('W-CS6-Δ40 (another previous SDD with the same key and another class: E-ACC-MISMATCH)', () =>
  refused(accept(MSK, MIN, DEC(CC), [CC_PAIR], '--previous', W('minimal/sdd-thing-ice.jsonld')), 1, 'E-ACC-MISMATCH'));
witness('W-CS6-Δ41 (known things without the previous SDD: E-ACC-MISMATCH)', () => refused(accept(MSK, MIN, DEC(CC), [CC_PAIR]), 1, 'E-ACC-MISMATCH'));
witness('W-CS6-Δ42 (--known, and a previous SDD whose known thing differs: E-ACC-MISMATCH on Cost Center)', () =>
  refusedKey(accept(MSK, MIN, DEC(CC), [CC_PAIR], '--known', W('minimal/sdd-things.jsonld'), '--previous', W('minimal/sdd-thing-ice.jsonld')), 'E-ACC-MISMATCH', 'at:Organization/Cost Center'));
witness('W-CS6-Δ43 (--known, the known thing unchanged)', () => {
  const r = accept(MSK, MIN, DEC(CC), [CC_PAIR], '--known', W('minimal/sdd-things.jsonld'), '--previous', W('minimal/sdd-merged-previous.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(W('minimal/sdd-merged-previous.jsonld')));
  const cc = byKeyOf(v).get('at:Organization/Cost Center'), th = v.things.find((t) => t.key === 'th:at:Organization/Cost Center');
  const pth = prev.things.find((t) => t.key === 'th:at:Organization/Cost Center');
  return all(expect(cc.about === 'th:at:Organization/Cost Center' && cc.provenance.checkReportSha256 === sha(CC_PAIR[0]) && cc.acceptance.at !== WITNESS_AT, 'Cost Center'),
    expect(eq({ ...th, acceptance: null }, { ...pth, acceptance: null }) && th.acceptance.at !== pth.acceptance.at, 'the thing re-accepted'),
    expect(eq(v.mappings.filter((m) => m !== cc), prev.mappings.filter((m) => m.key !== cc.key)), 'another mapping changed'),
    expect(eq(v.things.filter((t) => t !== th), prev.things.filter((t) => t.key !== th.key)), 'another thing changed'),
    expect(eq([v.open, v.retired, v.retiredThings], [prev.open, prev.retired, prev.retiredThings]), 'open or retired'));
});
witness('W-CS6-Δ44 (merge: two referents: E-ACC-THING-ACT)', () =>
  refusedKey(accept(FSK, FINV, FTH_DEC({ merges: [[{ report: R_FTH, id: 't1' }, { report: R_FTH, id: 't2' }]] }), [FTH_PAIR]), 'E-ACC-THING-ACT', 'ot:Organization'));
witness('W-CS6-Δ45 (merge: a previously accepted thing and a new one) -> minimal/sdd-merged-previous.jsonld', () => {
  const ok = issued(MSK, 'minimal/prompt-cost-center.txt', 'minimal/proposal-cost-center-new.txt', 'minimal/check-report-cost-center-new.jsonld');
  if (ok !== true) return ok;
  const P = pair('minimal', 'cost-center-new');
  const r = accept(MSK, MIN, DEC(CC, {}, { merges: [[{ report: sha(P[0]), id: 't1' }, { key: 'th:at:Organization/Cost Center' }]] }), [P], '--previous', W('minimal/sdd-things.jsonld'));
  return sddMatches(r, r.stdout, 'minimal/sdd-merged-previous.jsonld');
});
for (const [id, name, out] of [['W-CS6-Δ46 (merge: two new things, the earlier candidate key)', 'two-things', 'minimal/sdd-merged-two-new.jsonld'],
  ['W-CS6-Δ47 (merge: two new things with one candidate key)', 'two-things-tie', 'minimal/sdd-merged-two-new-tie.jsonld']]) {
  witness(`${id} -> ${out}`, () => {
    const ok = issued(MSK, 'minimal/prompt.txt', `minimal/proposal-${name}.txt`, `minimal/check-report-${name}.jsonld`);
    if (ok !== true) return ok;
    const P = pair('minimal', name), R = sha(P[0]);
    const r = accept(MSK, MIN, DEC(ACC3, {}, { merges: [[{ report: R, id: 't3' }, { report: R, id: 't2' }]] }), [P]);
    return sddMatches(r, r.stdout, out);
  });
}
const MERGE_PD_PC = { merges: [[{ key: 'th:at:Hardware/Purchase Date' }, { key: 'th:at:Hardware/Purchase Cost' }]] };
witness('W-CS6-Δ48 (merge: two previously accepted things of one time) -> full/sdd-merged-tie.jsonld', () => {
  const r = accept(FSK, FINV, DEC([], {}, MERGE_PD_PC), [FTH_PAIR], '--previous', W('full/sdd-split.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  return all(sddMatches(r, r.stdout, 'full/sdd-merged-tie.jsonld'), expect(json(r.stdout).open.includes('at:Hardware/Purchase Date'), 'Purchase Date not open'));
});
witness('W-CS6-Δ49 (merge: two previously accepted things, the earlier acceptance)', () => {
  const prev = json(read(W('full/sdd-split.jsonld')));
  prev.things.find((t) => t.key === 'th:at:Hardware/Purchase Date').acceptance.at = '2026-10-27T17:00:00Z';
  const r = accept(FSK, FINV, DEC([], {}, MERGE_PD_PC), [FTH_PAIR], '--previous', put('sdd-split-17.jsonld', JSON.stringify(prev, null, 2) + '\n'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout);
  const pd = v.things.find((t) => t.key === 'th:at:Hardware/Purchase Date'), ppd = prev.things.find((t) => t.key === 'th:at:Hardware/Purchase Date');
  const pc = prev.things.find((t) => t.key === 'th:at:Hardware/Purchase Cost');
  const pdMapping = prev.mappings.find((m) => m.key === 'at:Hardware/Purchase Date');
  return all(expect(pd && eq({ ...pd, evidence: null, acceptance: null }, { ...ppd, evidence: null, acceptance: null }) && eq(pd.evidence, ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date']) && pd.acceptance.at !== ppd.acceptance.at, 'survivor'),
    expect(!v.things.some((t) => t.key === 'th:at:Hardware/Purchase Cost') && eq(v.retiredThings, [{ ...pc, mergedInto: 'th:at:Hardware/Purchase Date' }]), 'retiredThings'),
    expect(v.open.includes('at:Hardware/Purchase Cost') && eq(byKeyOf(v).get('at:Hardware/Purchase Date'), pdMapping), 'mappings'));
});
witness('W-CS6-Δ50 (split: a thing whose attributes are carried) -> full/sdd-split-carried.jsonld', () => {
  const r = accept(FSK, FINV, DEC([], {}, { splits: [{ thing: { key: 'th:at:Hardware/Purchase Cost' }, attributes: ['at:Hardware/Purchase Date'] }] }), [FTH_PAIR], '--previous', W('full/sdd-things.jsonld'));
  return sddMatches(r, r.stdout, 'full/sdd-split-carried.jsonld');
});
const ICE_REPORT = W('minimal/check-report-cost-center-ice.jsonld'), CC_NEW = W('minimal/proposal-cost-center-new.txt');
const ICE_MERGE = () => ({ merges: [[{ report: sha(ICE_REPORT), id: 't1' }, { key: 'th:at:Organization/Cost Center' }]] });
witness('W-CS6-Δ51 (merge: the survivor is information content, not confirmed: E-ACC-UNCONFIRMED)', () => {
  const { r: pr, d } = promptDir(MSK, MIN, '--keys', put('keys.json', JSON.stringify(['at:Organization/Cost Center'])), '--previous', W('minimal/sdd-thing-ice.jsonld'));
  const ok = all(expect(pr.status === 0 && same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt-cost-center-ice.txt'))), 'prompt-cost-center-ice bytes'),
    issued(MSK, 'minimal/prompt-cost-center-ice.txt', 'minimal/proposal-cost-center-new.txt', 'minimal/check-report-cost-center-ice.jsonld'));
  if (ok !== true) return ok;
  return refusedKey(accept(MSK, MIN, DEC(CC, {}, ICE_MERGE()), [[ICE_REPORT, CC_NEW]], '--previous', W('minimal/sdd-thing-ice.jsonld')), 'E-ACC-UNCONFIRMED', 'th:at:Organization/Cost Center');
});
witness('W-CS6-Δ52 (merge: the survivor is information content, confirmed) -> minimal/sdd-merged-ice.jsonld', () => {
  const r = accept(MSK, MIN, DEC(CC, {}, { ...ICE_MERGE(), confirmations: [C({ key: 'th:at:Organization/Cost Center' })] }), [[ICE_REPORT, CC_NEW]], '--previous', W('minimal/sdd-thing-ice.jsonld'));
  return sddMatches(r, r.stdout, 'minimal/sdd-merged-ice.jsonld');
});
witness('W-CS6-Δ53 (split: information content) -> full/sdd-split-ice.jsonld', () => {
  const r = accept(FSK, FINV, FTH_DEC({ splits: [{ thing: { report: R_FTH, id: 't9' }, attributes: ['at:Software/Vendor Site'] }] }), [FTH_PAIR]);
  return sddMatches(r, r.stdout, 'full/sdd-split-ice.jsonld');
});
witness('W-CS6-Δ54 (a thing no mapping names) -> minimal/sdd-unreferenced.jsonld', () => {
  const r = accept(MSK, MIN, D21(), [pair('minimal', 'unreferenced')]);
  return sddMatches(r, r.stdout, 'minimal/sdd-unreferenced.jsonld');
});
const ALICE = (R, id) => ({ thing: { report: R, id }, by: 'Alice', at: '2026-10-27T17:00:00Z' });
witness('W-CS6-Δ55 (a confirmation made in an earlier act of a sequence) -> sdd-confirm-alice, sdd-confirm-bob', () => {
  const r1 = accept(MSK, MIN, DECBY('Alice', ACC3.slice(0, 2), { confirmations: [ALICE(R_TI, 't2')] }), [TI_PAIR]);
  const r2 = accept(MSK, MIN, DECBY('Bob', CC, { confirmations: [ALICE(R_TI, 't2')] }), [TI_PAIR], '--previous', W('minimal/sdd-confirm-alice.jsonld'));
  return all(sddMatches(r1, r1.stdout, 'minimal/sdd-confirm-alice.jsonld'), expect(!r1.stdout.toString('utf8').includes('2026-10-27T17:00:00Z'), 'the entry had an effect in act 1'),
    sddMatches(r2, r2.stdout, 'minimal/sdd-confirm-bob.jsonld'));
});
witness('W-CS6-Δ56 (confirmed by one person, accepted by another) -> minimal/sdd-confirm-other.jsonld', () => {
  const r = accept(MSK, MIN, DECBY('Bob', ACC3, { confirmations: [ALICE(R_TI, 't2')] }), [TI_PAIR]);
  return sddMatches(r, r.stdout, 'minimal/sdd-confirm-other.jsonld');
});
// W-CS6-Δ57 / Δ58 restated, and W-CS6-Δ67, 2026-12-12 on the registrar's review of M3: R-S39's detail is the stderr
// line's `message`, exactly (R-S23). Each control is W-CS6-Δ23's command (or (d)'s, with the second entry's `at` given).
const D23_WITH = (confirmations) => { const out = tmp('never.jsonld'); const r = accept(MSK, MIN, DEC(ACC3, {}, { confirmations }), [TI_PAIR], '--out', out); r.out = out; return r; };
const usageOut = (r, detail) => usageWith(r, detail, r.out);
const D23_CONTROL = (confirmations) => { const r = accept(MSK, MIN, DEC(ACC3, {}, { confirmations }), [TI_PAIR]); return sddMatches(r, r.stdout, 'minimal/sdd-thing-ice.jsonld'); };
witness('W-CS6-Δ57 / Δ58 (a confirmation without a name, or with a time not in the SDD\'s form: E-USAGE, R-S39\'s detail)', () => all(
  usageOut(D23_WITH([{ thing: { report: R_TI, id: 't2' }, at: WITNESS_AT }]), 'confirmations[0].by must be a non-empty string'),
  usageOut(D23_WITH([C({ report: R_TI, id: 't2' }, 'Aaron Damiano', '2026-10-27 18:00:00')]), 'confirmations[0].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ'),
  D23_CONTROL([C({ report: R_TI, id: 't2' }, 'Aaron Damiano', '2026-10-27T18:00:00Z')]),
  // E-USAGE before any other refusal (R-S18, R-S39): with an unvalidated report too
  usageWith(accept(MSK, MIN, DEC(ACC3, {}, { confirmations: [{ thing: { report: R_TI, id: 't2' }, by: '', at: WITNESS_AT }] }), [[W('minimal/bad-check-report.jsonld'), W('minimal/bad-proposal.txt')]]),
    'confirmations[0].by must be a non-empty string')));
witness('W-CS6-Δ67 (the other malformed confirmations: E-USAGE, R-S39\'s detail; controls -> minimal/sdd-thing-ice.jsonld)', () => {
  const ref = (id) => ({ report: R_TI, id });
  return all(
    usageOut(D23_WITH([ref('t2')]), 'confirmations[0] must be an object whose only members are thing, by and at'),
    usageOut(D23_WITH([C('t2')]), 'confirmations[0].thing must be a thing reference'),
    usageOut(D23_WITH(C(ref('t2'))), 'confirmations must be an array'),
    usageOut(D23_WITH([C(ref('t2')), { thing: ref('t1'), by: 'Aaron Damiano' }]), 'confirmations[1].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ'),
    D23_CONTROL([C(ref('t2'))]),
    D23_CONTROL([C(ref('t2')), { thing: ref('t1'), by: 'Aaron Damiano', at: '2026-10-27T18:00:00Z' }]));
});
witness('W-CS6-Δ59 (a confirmation in an earlier act of a sequence bound by --known) -> prompt-chain, check-report-chain, sdd-chain-alice, sdd-chain-bob', () => {
  const { r: pr, d } = promptDir(MSK, MIN, '--previous', W('minimal/sdd.jsonld'));
  const ok = all(expect(pr.status === 0 && same(read(path.join(d, 'prompt-1-of-1.txt')), read(W('minimal/prompt-chain.txt'))), 'prompt-chain bytes'),
    issued(MSK, 'minimal/prompt-chain.txt', 'minimal/proposal-chain.txt', 'minimal/check-report-chain.jsonld'));
  if (ok !== true) return ok;
  const P = pair('minimal', 'chain'), R = sha(P[0]);
  const d1 = () => DECBY('Alice', ACC3.slice(0, 2), { confirmations: [ALICE(R, 't1')] });
  const r1 = accept(MSK, MIN, d1(), [P], '--previous', W('minimal/sdd.jsonld'), '--known', W('minimal/sdd.jsonld'));
  const r1b = accept(MSK, MIN, d1(), [P], '--previous', W('minimal/sdd.jsonld'));
  const d2 = DECBY('Bob', CC, { confirmations: [ALICE(R, 't1')] });
  const r2 = accept(MSK, MIN, d2, [P], '--previous', W('minimal/sdd-chain-alice.jsonld'), '--known', W('minimal/sdd.jsonld'));
  const out = tmp('never.jsonld');
  return all(sddMatches(r1, r1.stdout, 'minimal/sdd-chain-alice.jsonld'), sddMatches(r1b, r1b.stdout, 'minimal/sdd-chain-alice.jsonld'),
    expect(!r1.stdout.toString('utf8').includes('2026-10-27T17:00:00Z'), 'the entry had an effect in act 1'),
    sddMatches(r2, r2.stdout, 'minimal/sdd-chain-bob.jsonld'),
    refused(accept(MSK, MIN, d2, [P], '--previous', W('minimal/sdd-chain-alice.jsonld'), '--out', out), 1, 'E-ACC-MISMATCH', out),
    refused(accept(MSK, MIN, d2, [P], '--previous', W('minimal/sdd-chain-alice.jsonld'), '--known', W('minimal/sdd-chain-alice.jsonld')), 1, 'E-ACC-MISMATCH'));
});
witness('W-CS6-Δ60 (a merge, then a split of the survivor, confirmed by an entry naming the thing merged away) -> minimal/sdd-merged-split-ice.jsonld', () => {
  const ok = issued(MSK, 'minimal/prompt.txt', 'minimal/proposal-two-things-ice.txt', 'minimal/check-report-two-things-ice.jsonld');
  if (ok !== true) return ok;
  const P = pair('minimal', 'two-things-ice'), R = sha(P[0]);
  const dec = (id) => DEC(ACC3, {}, { merges: [[{ report: R, id: 't3' }, { report: R, id: 't2' }]], splits: [{ thing: { report: R, id: 't2' }, attributes: ['at:Organization/Cost Center'] }], confirmations: [ALICE(R, id)] });
  const r = accept(MSK, MIN, dec('t3'), [P]);
  return all(sddMatches(r, r.stdout, 'minimal/sdd-merged-split-ice.jsonld'),
    refusedKey(accept(MSK, MIN, dec('t1'), [P]), 'E-ACC-UNCONFIRMED', 'th:at:Organization/Cost Center'));
});
// ---- 2026-12-12, on the registrar's review of M3 ----
// R-S39: a key a merge takes from a new thing is free at once for a split of the same act (W-CS6-Δ61); the key of a
// previously accepted thing retired by a merge of this act stays reserved (W-CS6-Δ62).
const thingOf = (v, key) => v.things.find((t) => t.key === key);
witness('W-CS6-Δ61 (a split\'s new thing takes the key a merge freed) -> minimal/sdd-merged-split-reuse.jsonld', () => {
  const P = pair('minimal', 'two-things'), R = sha(P[0]);
  const r = accept(MSK, MIN, DEC(ACC3, {}, {
    merges: [[{ report: R, id: 't3' }, { report: R, id: 't2' }]],
    splits: [{ thing: { report: R, id: 't2' }, attributes: ['at:Organization/Name'] }],
  }), [P]);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), m = byKeyOf(v);
  const reply = fenced('minimal/proposal-two-things.txt');
  const t1 = reply.things.find((t) => t.id === 't1'), t2 = reply.things.find((t) => t.id === 't2');
  const prov = m.get('ot:Organization').provenance;
  const rec = (key, t, evidence, splitFrom, cls = t.class, label = t.label, rationale = t.rationale) =>
    ({ key, class: cls, label, evidence, rationale, splitFrom, provenance: prov, acceptance: { decision: 'accepted', by: 'Aaron Damiano', at: v.things[0].acceptance.at }, confirmation: null });
  const expected = [
    rec('ot:Organization', t1, ['ot:Organization'], null),
    rec('th:at:Organization/Cost Center', t2, ['at:Organization/Cost Center'], null),
    rec('th:at:Organization/Name', t2, ['at:Organization/Name'], 'th:at:Organization/Cost Center'),
  ];
  return all(expect(t1.class === 'cco:ont00001180' && t1.label === 'an organizational unit' && t2.label === 'the cost center an organization is charged to', 'reply things as the spec describes'),
    expect(eq(v.things, expected), `things ${JSON.stringify(v.things)}`),
    expect(m.get('at:Organization/Name').about === 'th:at:Organization/Name' && m.get('at:Organization/Cost Center').about === 'th:at:Organization/Cost Center', 'about'),
    expect(['at:Organization/Name', 'at:Organization/Cost Center'].every((k) => m.get(k).role === 'designates' && m.get(k).relation === null), 'role / relation'),
    expect(eq(v.open, []) && eq(v.retired, []) && eq(v.retiredThings, []), 'open / retired / retiredThings'),
    issuedOr('minimal/sdd-merged-split-reuse.jsonld', () => sddMatches(r, r.stdout, 'minimal/sdd-merged-split-reuse.jsonld')));
});
witness('W-CS6-Δ62 (a key retired in this act stays reserved) -> minimal/sdd-merged-split-reserved.jsonld', () => {
  const prev = json(read(W('minimal/sdd-things.jsonld')));
  const r = accept(MSK, MIN, DEC(CC, {}, {
    merges: [[{ key: 'ot:Organization' }, { key: 'th:at:Organization/Cost Center' }]],
    splits: [{ thing: { key: 'ot:Organization' }, attributes: ['at:Organization/Cost Center'] }],
  }), [pair('minimal', 'cost-center')], '--previous', W('minimal/sdd-things.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), m = byKeyOf(v), pm = byKeyOf(prev);
  const po = thingOf(prev, 'ot:Organization'), o = thingOf(v, 'ot:Organization'), n = thingOf(v, 'th:at:Organization/Cost Center#2');
  const at = m.get('at:Organization/Cost Center').acceptance.at;
  const act = { decision: 'accepted', by: 'Aaron Damiano', at };
  return all(expect(eq(v.things.map((t) => t.key), ['ot:Organization', 'th:at:Organization/Cost Center#2']), `things ${v.things.map((t) => t.key)}`),
    expect(eq(o, { ...po, evidence: ['at:Organization/Name', 'ot:Organization'], acceptance: act, confirmation: null }), `ot:Organization ${JSON.stringify(o)}`),
    expect(eq(n, { key: 'th:at:Organization/Cost Center#2', class: po.class, label: po.label, evidence: ['at:Organization/Cost Center'], rationale: po.rationale, splitFrom: 'ot:Organization', provenance: po.provenance, acceptance: act, confirmation: null }), `new thing ${JSON.stringify(n)}`),
    expect(eq(v.retiredThings, [{ ...thingOf(prev, 'th:at:Organization/Cost Center'), mergedInto: 'ot:Organization' }]), 'retiredThings'),
    expect(m.get('at:Organization/Cost Center').provenance.checkReportSha256 === sha(W('minimal/check-report-cost-center.jsonld')) && m.get('at:Organization/Cost Center').acceptance.by === 'Aaron Damiano', 'Cost Center provenance / acceptance'),
    expect(m.get('at:Organization/Cost Center').about === 'th:at:Organization/Cost Center#2' && m.get('at:Organization/Cost Center').role === 'designates' && m.get('at:Organization/Cost Center').relation === null, 'Cost Center about'),
    expect(eq(m.get('ot:Organization'), pm.get('ot:Organization')) && eq(m.get('at:Organization/Name'), pm.get('at:Organization/Name')) && m.get('at:Organization/Name').about === 'ot:Organization', 'carried mappings'),
    expect(eq(v.open, []) && eq(v.retired, []), 'open / retired'),
    issuedOr('minimal/sdd-merged-split-reserved.jsonld', () => sddMatches(r, r.stdout, 'minimal/sdd-merged-split-reserved.jsonld')));
});

// R-S17 / R-S40: retired history is kept byte-identical in every later act (W-CS6-Δ63); an entry whose key is a slot
// again is not written, and a retired thing whose key is no type slot's is kept (W-CS6-Δ64).
const maskAt = (v) => JSON.parse(JSON.stringify(v), (k, x) => (k === 'acceptance' && x && typeof x === 'object' ? { ...x, at: null } : x));
const V4 = [W('full/skeleton-v4.jsonld'), W('full/inventory-v4.jsonld')], STATUS_PAIR = [W('full/check-report-status.jsonld'), W('full/proposal-status.txt')];
const STATUS_ACC = [{ key: 'at:Hardware/Status', decision: 'accept' }];
witness('W-CS6-Δ63 (retired history across a later act) -> full/sdd-retired-kept.jsonld', () => {
  const S1 = json(read(W('full/sdd-purchase-retired.jsonld')));
  const r = accept(...V4, DECBY('Dana', STATUS_ACC), [STATUS_PAIR], '--previous', W('full/sdd-purchase-retired.jsonld'), '--known', W('full/sdd-things.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), m = byKeyOf(v), s1m = byKeyOf(S1);
  const hw = thingOf(v, 'ot:Hardware'), s1hw = thingOf(S1, 'ot:Hardware');
  // the real chain: act 1's own output as act 2's --previous
  const a1 = accept(...V4, DEC(STATUS_ACC), [STATUS_PAIR], '--previous', W('full/sdd-things.jsonld'));
  const a1file = put('act1.jsonld', a1.stdout);
  const a2 = accept(...V4, DECBY('Dana', STATUS_ACC), [STATUS_PAIR], '--previous', a1file, '--known', W('full/sdd-things.jsonld'));
  return all(expect(S1.retired.map((x) => x.key).join() === 'at:Hardware/Purchase Cost,at:Hardware/Purchase Date' && S1.retiredThings.map((x) => x.key).join() === 'th:at:Hardware/Purchase Cost', 'S1 as the spec describes'),
    expect(eq(v.retired, S1.retired) && v.retired.every((x) => x.acceptance.by === 'Aaron Damiano'), `retired ${JSON.stringify(v.retired.map((x) => x.key))}`),
    expect(eq(v.retiredThings, S1.retiredThings) && v.retiredThings[0].mergedInto === null, 'retiredThings'),
    expect(eq(m.get('at:Hardware/Status').provenance.checkReportSha256, sha(STATUS_PAIR[0])) && m.get('at:Hardware/Status').acceptance.by === 'Dana', 'Status mapping'),
    expect(eq({ ...hw, acceptance: null }, { ...s1hw, acceptance: null }) && hw.acceptance.by === 'Dana', 'ot:Hardware accepted again'),
    expect(v.mappings.length === S1.mappings.length && v.mappings.every((x) => x.key === 'at:Hardware/Status' || eq(x, s1m.get(x.key))), 'other mappings byte-identical'),
    expect(v.things.length === S1.things.length && v.things.every((t) => t.key === 'ot:Hardware' || eq(t, thingOf(S1, t.key))), 'other things byte-identical'),
    expect(eq(v.open, []), 'open'),
    expect(a1.status === 0 && a2.status === 0 && eq(maskAt(json(a2.stdout)), maskAt(v)), `real chain ${a1.status} ${a2.status} ${a2.stderr}`),
    issuedOr('full/sdd-retired-kept.jsonld', () => sddMatches(r, r.stdout, 'full/sdd-retired-kept.jsonld')));
});
witness('W-CS6-Δ64 (the retired columns restored) -> full/sdd-purchase-restored.jsonld', () => {
  const S1 = json(read(W('full/sdd-purchase-retired.jsonld')));
  const r = accept(FSK, FINV, DEC([]), [[W('full/check-report-valid.jsonld'), W('full/proposal-valid.txt')]], '--previous', W('full/sdd-purchase-retired.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), s1m = byKeyOf(S1);
  return all(expect(json(read(W('full/check-report-valid.jsonld'))).previousSddSha256 === null, 'the report binds nothing'),
    expect(eq(v.source, json(read(FINV)).source) || v.source.sha256 === json(read(FINV)).source.sha256, 'source the full fixture\'s'),
    expect(v.mappings.length === 49 && S1.mappings.length === 50 && v.mappings.every((x) => x.key !== 'at:Hardware/Status' && eq(x, s1m.get(x.key))), `mappings ${v.mappings.length}`),
    expect(eq(v.open, ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date', 'at:Hardware/Status']), `open ${JSON.stringify(v.open)}`),
    expect(eq(v.retired, []), `retired ${JSON.stringify(v.retired.map((x) => x.key))}`),
    expect(eq(v.retiredThings, S1.retiredThings) && v.retiredThings.length === 1, 'retiredThings'),
    expect(eq(v.things, S1.things) && v.things.length === 10, `things ${v.things.length}`),
    issuedOr('full/sdd-purchase-restored.jsonld', () => expect(same(r.stdout, read(W('full/sdd-purchase-restored.jsonld'))), 'bytes differ from full/sdd-purchase-restored.jsonld (no acceptance written)')));
});

// R-S18 (2026-12-12): the known binding (E-ACC-MISMATCH) before the source format (E-USAGE), which comes before E-ACC-UNCOVERED.
// Restated 2026-12-12 on the registrar's review of 758f7cb: R-S17's detail is the stderr line's message, exactly.
const FORMAT_DETAIL = (which) => `the ${which} SDD was made from another source format (nsc/1.0); this input is jira-assets-import/2021_09_15`;
witness('W-CS6-Δ65 (refusal order: the known binding before the source format; restated: the second command\'s detail exactly)', () => {
  const o1 = tmp('never.jsonld'), o2 = tmp('never.jsonld');
  return all(expect(json(read(W('nsc/sdd.jsonld'))).source.format === 'nsc/1.0', 'nsc/sdd.jsonld is from a contract'),
    refused(JS3_STEP6(W('nsc/sdd.jsonld'), '--out', o1), 1, 'E-ACC-MISMATCH', o1),
    usageWith(JS3_STEP6(W('nsc/sdd.jsonld'), '--known', W('minimal/sdd.jsonld'), '--out', o2), FORMAT_DETAIL('previous'), o2));
});
witness('W-CS6-Δ66 (the source format alone: E-USAGE, R-S17\'s detail; control -> minimal/sdd.jsonld)', () => {
  const out = tmp('never.jsonld');
  const ctl = accept(MSK, MIN, ALL3(), [N_PAIR], '--previous', W('minimal/sdd.jsonld'));
  return all(expect(json(read(MREP)).previousSddSha256 === null, 'the report binds nothing'),
    usageWith(accept(MSK, MIN, ALL3(), [N_PAIR], '--previous', W('nsc/sdd.jsonld'), '--out', out), FORMAT_DETAIL('previous'), out),
    sddMatches(ctl, ctl.stdout, 'minimal/sdd.jsonld'));
});

// ---------- registrar's review of 758f7cb (2026-12-12): which side a reference or containment refusal names (R-S35) ----------
// Each act: C-S6 on the full fixture with --previous full/sdd.jsonld; each refusal exit 1, E-ACC-RANGE with the key and
// the stderr line's message exactly as given. The reject control: the refused key decided reject -> exit 0, the mappings
// of full/sdd.jsonld without that key's, each byte-identical; open = that key; things, retired, retiredThings unchanged.
const FPREV = W('full/sdd.jsonld');
const PERSON_SIDES = pair('full', 'person-sides'), SERVER_SIDES = pair('full', 'server-sides');
const sidesAct = (pr, key, decision = 'accept') => { const out = tmp('never.jsonld'); const r = accept(FSK, FINV, DEC([{ key, decision }]), [pr], '--previous', FPREV, '--out', out); r.out = out; return r; };
const rangeRefusal = (r, key, message) => all(refusedKey(r, 'E-ACC-RANGE', key, r.out), messageIs(r, message));
const rejectControl = (pr, key) => {
  const r = accept(FSK, FINV, DEC([{ key, decision: 'reject' }]), [pr], '--previous', FPREV);
  if (r.status !== 0) return `reject control for ${key}: exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(FPREV));
  return all(expect(eq(v.mappings, prev.mappings.filter((m) => m.key !== key)), `reject control for ${key}: the other mappings changed`),
    expect(eq(v.open, [key]), `reject control for ${key}: open ${JSON.stringify(v.open)}`),
    expect(eq(v.things, prev.things) && eq(v.retired, prev.retired) && eq(v.retiredThings, prev.retiredThings), `reject control for ${key}: things or retired changed`));
};
/** A mapping's provenance from the report that covers it (R-S18). */
const provenanceOf = (pr) => { const c = json(read(pr[0])); return { round: c.round, batch: c.batch, promptSha256: c.promptSha256, proposalSha256: c.proposalSha256, checkReportSha256: sha(pr[0]) }; };
const sideMsg = (side, rel, label, type, cls, clsLabel) => `The ${side} of ${rel} (${label}) does not admit ${type}, whose referentClass is ${cls} (${clsLabel}) in this SDD. Decide the relation or the type again.`;

witness('W-CS6-Δ69 (a) (both sides fail by an error: the domain is named): full/check-report-person-sides.jsonld; Department -> E-ACC-RANGE; reject control', () => {
  const ok = issued(FSK, 'full/prompt-person.txt', 'full/proposal-person-sides.txt', 'full/check-report-person-sides.jsonld');
  if (ok !== true) return ok;
  const c = json(read(PERSON_SIDES[0]));
  const ws = c.warnings.map((w) => [w.code, w.key, w.value]);
  return all(expect(c.status === 'validated' && c.errors.length === 0 && c.previousSddSha256 === sha(FPREV), 'report status or binding'),
    // v1.1 (Q-CCO-2, option B): the paste gives Manager cco:ont00001813 (uses), since CCO 2.2 gives sends a range.
    expect(eq(ws, [['W-CHK-RANGE-UNRESOLVED', 'at:Person/Department', 'bfo:BFO_0000063'], ['W-CHK-RANGE-AGENT', 'at:Person/Manager', 'cco:ont00001813'], ['W-CHK-RANGE-UNRESOLVED', 'at:Hardware/Owner', 'cco:ont00001984']]), JSON.stringify(ws)),
    expect(c.warnings[1].message === 'relation cco:ont00001813 (uses) is admitted with an Agent warning: the term list does not state that cco:ont00001262 (Person) is a subclass of cco:ont00001017 (Agent). Membership of Agent is not shown by class; decide whether the relation holds for these things.', c.warnings[1].message),
    rangeRefusal(sidesAct(PERSON_SIDES, 'at:Person/Department'), 'at:Person/Department', sideMsg('domain', 'bfo:BFO_0000063', 'precedes', 'ot:Person', 'cco:ont00001262', 'Person')),
    rejectControl(PERSON_SIDES, 'at:Person/Department'));
});
// v1.1 (Q-CCO-3, option B): replies a and b read ot:Person as cco:ont00001180 (Organization) and Manager as
// cco:ont00001794 (has subsidiary), each with the rationales the spec states.
const PERSON_REPLY = (x) => ({
  person: `Reply ${x} (a test of a wrong reading): the Person type classified as an organization.`,
  manager: `Reply ${x} (a test of a wrong reading): Manager mapped as has subsidiary.` });
const personReplyAsStated = (pr, x) => {
  const t = pr[1].slice(W('').length + 1).split(path.sep).join('/');
  const p = fenced(t), c = json(read(pr[0])), want = PERSON_REPLY(x);
  const t1 = p.things.find((th) => th.id === p.mappings.find((m) => m.key === 'ot:Person').referent);
  const pm = p.mappings.find((m) => m.key === 'ot:Person'), mm = p.mappings.find((m) => m.key === 'at:Person/Manager');
  return all(expect(t1 && t1.class === 'cco:ont00001180' && t1.rationale === want.person, `${t}: t1 ${JSON.stringify(t1)}`),
    expect(pm.referentClass === 'cco:ont00001180' && pm.rationale === want.person, `${t}: ot:Person ${JSON.stringify(pm)}`),
    expect(mm.relation === 'cco:ont00001794' && mm.rationale === want.manager, `${t}: Manager ${JSON.stringify(mm)}`),
    // v1.0's W-CHK-GENERIC on t1 is gone, Organization being no top-level class (R-S5).
    expect(c.status === 'validated' && c.errors.length === 0 && eq(c.warnings.map((w) => [w.code, w.key, w.value]),
      [['W-CHK-RANGE-UNRESOLVED', 'at:Person/Department', 'cco:ont00001939'], ['W-CHK-RANGE-UNRESOLVED', 'at:Hardware/Owner', 'cco:ont00001925']]), `${pr[0]}: ${c.status} ${JSON.stringify(c.warnings.map((w) => [w.code, w.key, w.value]))}`));
};
witness('W-CS6-Δ69 (b) (a reference from a type to itself): reply b, ot:Person an organization (v1.1) -> E-ACC-RANGE on the carried at:Person/Manager, the domain named; control', () => {
  const B = pair('full', 'person-b');
  const stated = all(personReplyAsStated(pair('full', 'person-a'), 'a'), personReplyAsStated(B, 'b'));
  if (stated !== true) return stated;
  const out = tmp('never.jsonld');
  const r = accept(FSK, FINV, DEC([{ key: 'ot:Person', decision: 'accept' }]), [B], '--previous', FPREV, '--out', out);
  const ctl = accept(FSK, FINV, DEC([{ key: 'ot:Person', decision: 'accept' }, { key: 'at:Person/Manager', decision: 'accept' }]), [B], '--previous', FPREV);
  if (ctl.status !== 0) return all(refusedKey(r, 'E-ACC-RANGE', 'at:Person/Manager', out), `control: exit ${ctl.status} ${ctl.stderr}`);
  const v = json(ctl.stdout), prev = json(read(FPREV));
  const vm = byKeyOf(v), pv = provenanceOf(B);
  const person = vm.get('ot:Person'), manager = vm.get('at:Person/Manager'), thing = v.things.find((x) => x.key === 'ot:Person');
  const fresh = (x) => x.acceptance.by === 'Aaron Damiano' && x.acceptance.at !== WITNESS_AT && eq(x.provenance, pv);
  return all(refusedKey(r, 'E-ACC-RANGE', 'at:Person/Manager', out),
    messageIs(r, sideMsg('domain', 'cco:ont00001798', 'is supervised by', 'ot:Person', 'cco:ont00001180', 'Organization')),
    expect(person.referentClass === 'cco:ont00001180' && person.rationale === PERSON_REPLY('b').person && fresh(person), `control: ot:Person ${JSON.stringify(person)}`),
    expect(manager.relation === 'cco:ont00001794' && manager.rationale === PERSON_REPLY('b').manager && fresh(manager), `control: Manager ${JSON.stringify(manager)}`),
    expect(thing && thing.class === 'cco:ont00001180' && thing.rationale === PERSON_REPLY('b').person && eq(thing.provenance, pv) && fresh(thing), `control: the thing ot:Person ${JSON.stringify(thing)}`),
    expect(prev.mappings.filter((m) => !['ot:Person', 'at:Person/Manager'].includes(m.key)).every((m) => eq(vm.get(m.key), m)) && v.mappings.length === prev.mappings.length, 'control: another mapping changed'),
    expect(eq(v.things.filter((x) => x.key !== 'ot:Person'), prev.things.filter((x) => x.key !== 'ot:Person')), 'control: another thing changed'),
    expect(eq(v.open, []), `control: open ${JSON.stringify(v.open)}`));
});
witness('W-CS6-Δ70 (the range side alone fails: the range is named): W-CS6-Δ17\'s command; control W-CS6-Δ18', () => {
  const out = tmp('never.jsonld');
  const r = accept(FSK, FINV, DEC([{ key: 'ot:Server', decision: 'accept' }]), [[W('full/check-report-server-process.jsonld'), W('full/proposal-server-process.txt')]], '--previous', FPREV, '--out', out);
  const ctl = accept(FSK, FINV, DEC([{ key: 'ot:Server', decision: 'accept' }, { key: 'ct:ot:Blade Server', decision: 'reject' }, { key: 'ct:ot:Hard Drive', decision: 'reject' }]),
    [[W('full/check-report-server-ct.jsonld'), W('full/proposal-server-ct.txt')]], '--previous', FPREV);
  return all(refusedKey(r, 'E-ACC-RANGE', 'ct:ot:Blade Server', out),
    messageIs(r, sideMsg('range', 'bfo:BFO_0000176', 'continuant part of', 'ot:Server', 'bfo:BFO_0000015', 'process')),
    sddMatches(ctl, ctl.stdout, 'full/sdd-server-reconsidered.jsonld'));
});
witness('W-CS6-Δ71 (the domain side alone fails: the domain is named): full/check-report-server-sides.jsonld; Hard Drive -> E-ACC-RANGE; reject control', () => {
  const ok = issued(FSK, 'full/prompt-server-ct.txt', 'full/proposal-server-sides.txt', 'full/check-report-server-sides.jsonld');
  if (ok !== true) return ok;
  const c = json(read(SERVER_SIDES[0]));
  const ws = c.warnings.map((w) => [w.code, w.key, w.value]);
  return all(expect(c.status === 'validated' && c.errors.length === 0 && c.previousSddSha256 === sha(FPREV), 'report status or binding'),
    expect(eq(ws, [['W-CHK-RANGE-UNRESOLVED', 'ct:ot:Blade Server', 'cco:ont00001866'], ['W-CHK-RANGE-UNRESOLVED', 'ct:ot:Hard Drive', 'bfo:BFO_0000057']]), JSON.stringify(ws)),
    rangeRefusal(sidesAct(SERVER_SIDES, 'ct:ot:Hard Drive'), 'ct:ot:Hard Drive', sideMsg('domain', 'bfo:BFO_0000057', 'has participant', 'ot:Hard Drive', 'cco:ont00000117', 'Information Processing Artifact')),
    rejectControl(SERVER_SIDES, 'ct:ot:Hard Drive'));
});
witness('W-CS6-Δ72 (Agent cases on the domain side, an error on the range side: the range is named): Owner -> E-ACC-RANGE; reject control', () => all(
  rangeRefusal(sidesAct(PERSON_SIDES, 'at:Hardware/Owner'), 'at:Hardware/Owner', sideMsg('range', 'cco:ont00001984', 'has interest in', 'ot:Person', 'cco:ont00001262', 'Person')),
  rejectControl(PERSON_SIDES, 'at:Hardware/Owner')));
witness('W-CS6-Δ73 (an error on the domain side, Agent cases on the range side: the domain is named): Blade Server -> E-ACC-RANGE; reject control', () => all(
  rangeRefusal(sidesAct(SERVER_SIDES, 'ct:ot:Blade Server'), 'ct:ot:Blade Server', sideMsg('domain', 'cco:ont00001866', 'is interest of', 'ot:Blade Server', 'cco:ont00000420', 'Computer')),
  rejectControl(SERVER_SIDES, 'ct:ot:Blade Server')));
witness('W-CS6-Δ74 (Agent cases only: no refusal): Manager accepted with cco:ont00001813 (v1.1); everything else byte-identical', () => {
  const r = accept(FSK, FINV, DEC([{ key: 'at:Person/Manager', decision: 'accept' }]), [PERSON_SIDES], '--previous', FPREV);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(FPREV));
  const m = byKeyOf(v).get('at:Person/Manager'), pm = byKeyOf(prev).get('at:Person/Manager');
  const want = { ...pm, relation: 'cco:ont00001813', rationale: m.rationale, provenance: provenanceOf(PERSON_SIDES), acceptance: { decision: 'accepted', by: 'Aaron Damiano', at: m.acceptance.at } };
  return all(expect(eq(m, want) && m.acceptance.at !== WITNESS_AT, `Manager ${JSON.stringify(m)}`),
    expect(eq(v.mappings.filter((x) => x.key !== 'at:Person/Manager'), prev.mappings.filter((x) => x.key !== 'at:Person/Manager')), 'another mapping changed'),
    expect(eq(v.things, prev.things) && eq(v.open, prev.open) && eq(v.retired, prev.retired) && eq(v.retiredThings, prev.retiredThings), 'things, open or retired changed'));
});
witness('W-CS6-Δ75 (the known SDD\'s source format alone: E-USAGE, its detail; --previous checked first; control -> minimal/sdd.jsonld)', () => {
  const o1 = tmp('never.jsonld'), o2 = tmp('never.jsonld');
  const ctl = accept(MSK, MIN, ALL3(), [N_PAIR], '--previous', W('minimal/sdd.jsonld'), '--known', W('minimal/sdd.jsonld'));
  return all(usageWith(accept(MSK, MIN, ALL3(), [N_PAIR], '--previous', W('minimal/sdd.jsonld'), '--known', W('nsc/sdd.jsonld'), '--out', o1), FORMAT_DETAIL('known'), o1),
    usageWith(accept(MSK, MIN, ALL3(), [N_PAIR], '--previous', W('nsc/sdd.jsonld'), '--known', W('nsc/sdd.jsonld'), '--out', o2), FORMAT_DETAIL('previous'), o2),
    sddMatches(ctl, ctl.stdout, 'minimal/sdd.jsonld'));
});
witness('W-CS6-Δ76 (refusal order: the binding before the known SDD\'s source format): E-ACC-MISMATCH; control -> minimal/sdd-v2.jsonld', () => {
  const out = tmp('never.jsonld');
  const ctl = JS3_STEP6(W('minimal/sdd.jsonld'), '--known', W('minimal/sdd.jsonld'));
  return all(refused(JS3_STEP6(W('minimal/sdd.jsonld'), '--known', W('nsc/sdd.jsonld'), '--out', out), 1, 'E-ACC-MISMATCH', out),
    sddMatches(ctl, ctl.stdout, 'minimal/sdd-v2.jsonld'));
});
witness('W-CS6-Δ77 (refusal order: a malformed input before the binding and the source format): E-USAGE with its detail; control E-ACC-MISMATCH', () => {
  const o1 = tmp('never.jsonld'), o2 = tmp('never.jsonld'), o3 = tmp('never.jsonld');
  const v8 = W('superseded/v8/nsc/sdd.jsonld');
  const v8doc = json(read(v8));
  return all(expect(v8doc.sddVersion === 3 && v8doc.source.format === 'nsc/1.0', 'superseded/v8/nsc/sdd.jsonld is not a v0.8.1 SDD from a contract'),
    usageWith(accept(W('minimal/skeleton-v2.jsonld'), W('minimal/inventory-v2.jsonld'), DEC([ACC3[2]], {}, { confirmations: 'none' }), [RERUN_PAIR], '--previous', W('nsc/sdd.jsonld'), '--out', o1), 'confirmations must be an array', o1),
    usageWith(JS3_STEP6(v8, '--out', o2), 'the previous SDD has sddVersion 3; this release reads only sddVersion 4', o2),
    refused(JS3_STEP6(W('nsc/sdd.jsonld'), '--out', o3), 1, 'E-ACC-MISMATCH', o3));
});
witness('C-S6 --known without --previous: E-USAGE', () => refused(accept(MSK, MIN, ALL3(), [N_PAIR], '--known', W('minimal/sdd.jsonld')), 2, 'E-USAGE'));
witness('C-S6 R-S18 order: E-USAGE (decisions) before E-ACC-UNVALIDATED; UNVALIDATED before THING-ACT', () => all(
  refused(accept(MSK, MIN, put('d.json', JSON.stringify({ by: 'x', decisions: [], confirmations: [{}] })), [[W('minimal/bad-check-report.jsonld'), W('minimal/bad-proposal.txt')]]), 2, 'E-USAGE'),
  refused(accept(MSK, MIN, DEC(ACC3, {}, { merges: [[{ key: 'nope' }, { key: 'nope2' }]] }), [[W('minimal/bad-check-report.jsonld'), W('minimal/bad-proposal.txt')]]), 1, 'E-ACC-UNVALIDATED')));

// ---------- the registrar's review of eb3de95 (2026-12-13): R-S40 named again, R-S43, F2, F3, F5, R-S24 ----------
// The files marked pending in the spec are not yet issued: each is constructed here from the spec's text (in TMP, never
// under fixtures/witnesses/), and an issued file, once present, is compared byte for byte (issuedOr).
const ST = W('minimal/sdd-things.jsonld');
const ST_V = json(read(ST));
const thingOfST = (key) => ST_V.things.find((t) => t.key === key);
const mapOfST = (key) => ST_V.mappings.find((m) => m.key === key);
const MV2SK = W('minimal/skeleton-v2.jsonld'), MV2INV = W('minimal/inventory-v2.jsonld');
const ORG_TYPE = { key: 'ot:Organization', referent: 'ot:Organization', referentClass: 'cco:ont00001180', recordClass: 'cco:ont00000853', rationale: 'The Assets object is a descriptive record about an organization.' };
const NAME_ABOUT = (about, rationale) => ({ key: 'at:Organization/Name', about, role: 'designates', iceClass: 'cco:ont00001014', rationale });
const CC_KNOWN = { key: 'at:Organization/Cost Center', about: 'th:at:Organization/Cost Center', role: 'designates', iceClass: 'cco:ont00000077', rationale: 'A cost center is a code identifier assigned by finance.' };
/**
 * C-S3 with --previous sdd-things, then C-S4 on the issued paste: the prompt must equal the issued prompt and the report
 * the issued report, byte for byte. Returns {pair: [issued report, issued paste], promptFile}, or a reason.
 */
const knownPair = (sk, inv, keys, prompt, paste, report) => {
  const { r: pr, d } = promptDir(sk, inv, ...(keys ? ['--keys', put('keys.json', JSON.stringify(keys))] : []), '--previous', ST);
  if (pr.status !== 0) return { why: `prompt exit ${pr.status} ${pr.stderr}` };
  const promptFile = path.join(d, 'prompt-1-of-1.txt');
  if (!same(read(promptFile), read(W(prompt)))) return { why: `prompt differs from ${prompt}` };
  const c = sdd('check', sk, promptFile, W(paste));
  if (c.status !== 0) return { why: `check exit ${c.status} ${c.stderr}` };
  if (!same(c.stdout, read(W(report)))) return { why: `the check report differs from ${report}` };
  const v = json(c.stdout);
  if (v.status !== 'validated' || v.errors.length || v.warnings.length || v.previousSddSha256 !== sha(ST)) return { why: `report ${c.stdout.toString('utf8').slice(0, 400)}` };
  return { pair: [W(report), W(paste)], promptFile };
};
const ACC = (key, by, at, report) => ({ key, decision: 'accept', ...(report ? { report } : {}), ...(by ? { by, at } : {}) });
const acc = (by, at) => ({ decision: 'accepted', by, at });
const T10 = '2026-12-13T10:00:00Z', T05 = '2026-12-13T10:05:00Z', T06 = '2026-12-13T10:06:00Z';
const withAcc = (rec, a) => ({ ...rec, acceptance: a });
const prov = (pr) => provenanceOf(pr);

// W-CS6-Δ78 / Δ79: inventory-v3 (Cost Center removed) and its issued skeleton (C-S2 on it gives the same bytes).
const MV3INV = W('minimal/inventory-v3.jsonld');
const mv3sk = () => W('minimal/skeleton-v3.jsonld');
const v3pair = () => (!same(sdd('skeleton', MV3INV).stdout, read(mv3sk())) ? { why: 'C-S2 on inventory-v3 differs from minimal/skeleton-v3.jsonld' }
  : knownPair(mv3sk(), MV3INV, null, 'minimal/prompt-v3-known.txt', 'minimal/proposal-v3-known.txt', 'minimal/check-report-v3-known.jsonld'));

witness('W-CS6-Δ78 (a known thing named again although no column about it remains: accepted again, in things only; control: a mention alone retires it)', () => {
  const kp = v3pair();
  if (kp.why) return kp.why;
  const prompt = read(kp.promptFile).toString('utf8');
  const r = accept(mv3sk(), MV3INV, DEC([{ key: 'ot:Organization', decision: 'accept' }, { key: 'at:Organization/Name', decision: 'accept' }]), [kp.pair], '--previous', ST);
  const ctl = accept(mv3sk(), MV3INV, DEC([{ key: 'ot:Organization', decision: 'accept' }]), [kp.pair], '--previous', ST);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  if (ctl.status !== 0) return `control exit ${ctl.status} ${ctl.stderr}`;
  const v = json(r.stdout), c = json(ctl.stdout);
  const a = v.mappings[0].acceptance;
  const ccRetired = { ...mapOfST('at:Organization/Cost Center') };
  return all(expect(prompt.includes('"key":"th:at:Organization/Cost Center"') && prompt.includes('"key":"ot:Organization"'), 'the prompt\'s KNOWN lines'),
    expect(eq(v.things, [withAcc(thingOfST('ot:Organization'), a), withAcc(thingOfST('th:at:Organization/Cost Center'), a)]), `things ${JSON.stringify(v.things)}`),
    expect(v.mappings.length === 2 && eq(v.mappings.map((m) => m.key), ['ot:Organization', 'at:Organization/Name']) && v.mappings[1].about === 'th:at:Organization/Cost Center' && v.mappings[1].relation === null &&
      v.mappings.every((m) => eq(m.provenance, prov(kp.pair)) && m.acceptance.by === 'Aaron Damiano'), `mappings ${JSON.stringify(v.mappings)}`),
    expect(eq(v.retired, [ccRetired]) && eq(v.retiredThings, []) && eq(v.open, []), `retired ${JSON.stringify(v.retired.map((x) => x.key))}, retiredThings ${JSON.stringify(v.retiredThings)}, open ${JSON.stringify(v.open)}`),
    expect(!v.things.some((t) => v.retiredThings.some((x) => x.key === t.key)), 'a key in both'),
    issuedOr('minimal/sdd-v3-known.jsonld', () => sddMatches(r, r.stdout, 'minimal/sdd-v3-known.jsonld')),
    expect(eq(c.mappings.find((m) => m.key === 'at:Organization/Name'), mapOfST('at:Organization/Name')), 'control: Name not carried byte-identical'),
    expect(eq(c.things.map((t) => t.key), ['ot:Organization']), `control: things ${JSON.stringify(c.things.map((t) => t.key))}`),
    expect(eq(c.retiredThings, [{ ...thingOfST('th:at:Organization/Cost Center'), mergedInto: null }]), `control: retiredThings ${JSON.stringify(c.retiredThings)}`),
    expect(eq(c.retired, [ccRetired]), 'control: retired'),
    issuedOr('minimal/sdd-v3-retired.jsonld', () => sddMatches(ctl, ctl.stdout, 'minimal/sdd-v3-retired.jsonld')));
});
witness('W-CS6-Δ79 (a retired thing named again in a later act: E-ACC-MISMATCH, the retired message; control)', () => {
  const kp = v3pair();
  if (kp.why) return kp.why;
  const act1 = accept(mv3sk(), MV3INV, DEC([{ key: 'ot:Organization', decision: 'accept' }]), [kp.pair], '--previous', ST);
  if (act1.status !== 0) return `act 1 exit ${act1.status} ${act1.stderr}`;
  const S1 = put('sdd-v3-retired.jsonld', act1.stdout);
  const out = tmp('never.jsonld');
  const r = accept(mv3sk(), MV3INV, DECBY('Dana', [{ key: 'at:Organization/Name', decision: 'accept' }]), [kp.pair], '--previous', S1, '--known', ST, '--out', out);
  const ctl = accept(mv3sk(), MV3INV, DECBY('Dana', [{ key: 'ot:Organization', decision: 'accept' }]), [kp.pair], '--previous', S1, '--known', ST);
  if (ctl.status !== 0) return `control exit ${ctl.status} ${ctl.stderr}`;
  const c = json(ctl.stdout);
  return all(refusedKey(r, 'E-ACC-MISMATCH', 'at:Organization/Name', out),
    messageIs(r, 'at:Organization/Name is accepted about the known thing th:at:Organization/Cost Center, which the previous SDD has retired; a retired thing is not accepted again.'),
    expect(eq(c.retiredThings, json(act1.stdout).retiredThings), 'control: retiredThings not byte-identical to act 1\'s'),
    expect(eq(c.things.map((t) => t.key), ['ot:Organization']), 'control: things'));
});

// W-CS6-Δ80: the registrar's sequence, one act.
const orgCcPair = (() => { let p = null; return () => p || (p = knownPair(MV2SK, MV2INV, ['at:Organization/Cost Center', 'ot:Organization'], 'minimal/prompt-org-cc-known.txt', 'minimal/proposal-org-cc-known.txt', 'minimal/check-report-org-cc-known.jsonld')); })();
const D80 = (entries) => DEC(entries);
const ORG10 = ACC('ot:Organization', 'Aaron Damiano', T10), CC05 = ACC('at:Organization/Cost Center', 'Dana', T05);
witness('W-CS6-Δ80 (each decision\'s own name and time, in one act: the registrar\'s sequence; as a sequence, and the refused order)', () => {
  const kp = orgCcPair();
  if (kp.why) return kp.why;
  const r = accept(MV2SK, MV2INV, D80([ORG10, CC05]), [kp.pair], '--previous', ST);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), m = byKeyOf(v), pv = prov(kp.pair);
  const s1 = accept(MV2SK, MV2INV, D80([CC05]), [kp.pair], '--previous', ST);
  const S1 = s1.status === 0 ? put('act1.jsonld', s1.stdout) : null;
  const s2 = S1 ? accept(MV2SK, MV2INV, D80([ORG10]), [kp.pair], '--previous', S1, '--known', ST) : null;
  const o1 = accept(MV2SK, MV2INV, D80([ORG10]), [kp.pair], '--previous', ST);
  const O1 = o1.status === 0 ? put('act1o.jsonld', o1.stdout) : null;
  const out = tmp('never.jsonld');
  const o2 = O1 ? accept(MV2SK, MV2INV, D80([CC05]), [kp.pair], '--previous', O1, '--known', ST, '--out', out) : null;
  return all(
    expect(eq(m.get('ot:Organization').acceptance, acc('Aaron Damiano', T10)) && eq(m.get('ot:Organization').provenance, pv), 'ot:Organization\'s mapping'),
    expect(eq(v.things, [withAcc(thingOfST('ot:Organization'), acc('Aaron Damiano', T10)), withAcc(thingOfST('th:at:Organization/Cost Center'), acc('Dana', T05))]), `things ${JSON.stringify(v.things)}`),
    expect(m.get('at:Organization/Cost Center').about === 'th:at:Organization/Cost Center' && m.get('at:Organization/Cost Center').relation === null &&
      eq(m.get('at:Organization/Cost Center').acceptance, acc('Dana', T05)) && eq(m.get('at:Organization/Cost Center').provenance, pv), 'Cost Center\'s mapping'),
    expect(eq(m.get('at:Organization/Name'), mapOfST('at:Organization/Name')), 'Name not byte-identical'),
    expect(eq(v.open, []) && eq(v.retired, []) && eq(v.retiredThings, []), 'open, retired or retiredThings'),
    issuedOr('minimal/sdd-org-cc-known.jsonld', () => sddExact(r, 'minimal/sdd-org-cc-known.jsonld')),
    expect(s2 && s2.status === 0 && same(s2.stdout, r.stdout), `as a sequence: ${s1.status} ${s1.stderr} ${s2 && s2.stderr}`),
    o2 ? refusedKey(o2, 'E-ACC-MISMATCH', 'at:Organization/Cost Center', out) : `the other order's act 1: ${o1.stderr}`,
    o2 ? messageIs(o2, 'at:Organization/Cost Center is accepted about the known thing th:at:Organization/Cost Center, which the previous SDD does not hold with the class and label it had when the reply was checked.') : true);
});

// W-CS6-Δ81: two known things, each named by a decision made at another time.
witness('W-CS6-Δ81 (two known things decided at different times: one act writes them; no sequence of two acts does)', () => {
  const schema = F('minimal-organization-v4.json');
  const v2 = read(F('minimal-organization-v2.json')).toString('utf8');
  if (read(schema).toString('utf8') !== v2.replace('"description": "An organizational unit that people belong to"', '"description": "An organizational unit that people belong to, as finance records it"')) return 'minimal-organization-v4.json is not minimal-organization-v2.json with the one description replaced';
  const { r: rr, d } = rerun(schema, ST);
  if (rr.status !== 0) return `rerun exit ${rr.status} ${rr.stderr}`;
  const plan = json(read(path.join(d, 'rerun-plan.jsonld')));
  const inv = path.join(d, 'inventory.jsonld');
  const sk = put('skeleton-v4.jsonld', sdd('skeleton', inv).stdout);
  const kp = knownPair(sk, inv, null, 'minimal/prompt-two-known.txt', 'minimal/proposal-two-known.txt', 'minimal/check-report-two-known.jsonld');
  if (kp.why) return kp.why;
  const NAME10 = ACC('at:Organization/Name', 'Aaron Damiano', T10);
  const r = accept(sk, inv, DEC([ORG10, NAME10, CC05]), [kp.pair], '--previous', ST);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), m = byKeyOf(v), pv = prov(kp.pair);
  const seq = (first, second, key, thing) => {
    const a1 = accept(sk, inv, DEC(first), [kp.pair], '--previous', ST);
    if (a1.status !== 0) return `act 1 exit ${a1.status} ${a1.stderr}`;
    const out = tmp('never.jsonld');
    const a2 = accept(sk, inv, DEC(second), [kp.pair], '--previous', put('act1.jsonld', a1.stdout), '--known', ST, '--out', out);
    return all(refusedKey(a2, 'E-ACC-MISMATCH', key, out), messageIs(a2, `${key} is accepted about the known thing ${thing}, which the previous SDD does not hold with the class and label it had when the reply was checked.`));
  };
  return all(expect(eq(plan.changed, ['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization']), `changed ${JSON.stringify(plan.changed)}`),
    issuedOr('minimal/inventory-v4.jsonld', () => expect(same(read(inv), read(W('minimal/inventory-v4.jsonld'))), 'inventory differs from minimal/inventory-v4.jsonld')),
    issuedOr('minimal/skeleton-v4.jsonld', () => expect(same(read(sk), read(W('minimal/skeleton-v4.jsonld'))), 'skeleton differs from minimal/skeleton-v4.jsonld')),
    expect(['ot:Organization', 'at:Organization/Name'].every((k) => eq(m.get(k).acceptance, acc('Aaron Damiano', T10)) && eq(m.get(k).provenance, pv)), 'Organization and Name'),
    expect(m.get('at:Organization/Name').about === 'ot:Organization' && m.get('at:Organization/Cost Center').about === 'th:at:Organization/Cost Center' &&
      m.get('at:Organization/Cost Center').relation === null && eq(m.get('at:Organization/Cost Center').acceptance, acc('Dana', T05)), 'Cost Center'),
    expect(eq(v.things, [withAcc(thingOfST('ot:Organization'), acc('Aaron Damiano', T10)), withAcc(thingOfST('th:at:Organization/Cost Center'), acc('Dana', T05))]), `things ${JSON.stringify(v.things)}`),
    expect(eq(v.open, []) && eq(v.retired, []) && eq(v.retiredThings, []), 'open, retired or retiredThings'),
    issuedOr('minimal/sdd-two-known.jsonld', () => sddExact(r, 'minimal/sdd-two-known.jsonld')),
    seq([ORG10, NAME10], [CC05], 'at:Organization/Cost Center', 'th:at:Organization/Cost Center'),
    seq([CC05], [ORG10, NAME10], 'at:Organization/Name', 'ot:Organization'));
});

// W-CS6-Δ82: a decision's own report.
const PA = pair('full', 'person-a'), PB = pair('full', 'person-b');
const D82 = (extra = []) => DEC([ACC('ot:Person', 'Aaron Damiano', WITNESS_AT, sha(PB[0])), ACC('at:Person/Manager', 'Dana', WITNESS_AT, sha(PA[0])), ...extra]);
witness('W-CS6-Δ82 (a decision\'s own report: one act) -> full/sdd-person-two-replies.jsonld byte for byte', () => {
  const r = accept(FSK, FINV, D82(), [PA, PB], '--previous', FPREV);
  return sddExact(r, 'full/sdd-person-two-replies.jsonld');
});
witness('W-CS6-Δ83 (a malformed attribution: E-USAGE, its detail; a report that does not cover its key: E-ACC-UNCOVERED)', () => {
  const kp = orgCcPair();
  if (kp.why) return kp.why;
  const cc = (x) => DEC([ORG10, { key: 'at:Organization/Cost Center', decision: 'accept', ...x }]);
  const run = (dec, detail) => { const out = tmp('never.jsonld'); return usageWith(accept(MV2SK, MV2INV, dec, [kp.pair], '--previous', ST, '--out', out), detail, out); };
  const out = tmp('never.jsonld');
  return all(
    run(cc({ by: 'Dana' }), 'decisions[1] must carry both by and at, or neither'),
    run(cc({ by: '', at: T05 }), 'decisions[1].by must be a non-empty string'),
    run(cc({ by: 'Dana', at: '2026-12-13 10:05' }), 'decisions[1].at must be a time of the form YYYY-MM-DDTHH:MM:SSZ'),
    run(cc({ by: 'Dana', at: T05, report: sha(W('minimal/check-report-cost-center.jsonld')) }), 'decisions[1].report must be the sha256 of a supplied check report'),
    run(DEC([ORG10, CC05], {}, { merges: [{ pair: [{ key: 'ot:Organization' }, { key: 'th:at:Organization/Cost Center' }], by: 'Dana', at: T06, note: 'x' }] }),
      'merges[0] must be a pair of thing references, or an object whose only members are pair, by and at'),
    run(DEC([ORG10, CC05], {}, { merges: [{ pair: [{ key: 'ot:Organization' }, { key: 'th:at:Organization/Cost Center' }], by: '', at: T06 }] }), 'merges[0].by must be a non-empty string'),
    run(DEC([ORG10, CC05], {}, { splits: [{ thing: { key: 'ot:Organization' }, attributes: ['at:Organization/Name'], at: T06 }] }), 'splits[0] must carry both by and at, or neither'),
    refusedKey(accept(FSK, FINV, DEC([ACC('ot:Person', 'Aaron Damiano', WITNESS_AT, sha(W('full/check-report-server-ct.jsonld'))), ACC('at:Person/Manager', 'Dana', WITNESS_AT, sha(PA[0]))]),
      [PA, PB, pair('full', 'server-ct')], '--previous', FPREV, '--out', out), 'E-ACC-UNCOVERED', 'ot:Person', out));
});
witness('W-CS6-Δ84 (a merge\'s own name and time; the thing takes the latest attribution)', () => {
  const base = [ACC('ot:Organization', 'Aaron Damiano', T10), ACC('at:Organization/Name', 'Aaron Damiano', T10), ACC('at:Organization/Cost Center', 'Dana', T05)];
  const merge = (at) => ({ pair: [{ report: R_TH, id: 't2' }, { report: R_TH, id: 't1' }], by: 'Dana', at });
  const want = json(read(W('minimal/sdd-merged-new.jsonld')));
  const shape = (v) => JSON.stringify({ ...v, things: v.things.map((t) => ({ ...t, acceptance: null })), mappings: v.mappings.map((m) => ({ ...m, acceptance: null })) });
  const check = (r, thingAcc, label) => {
    if (r.status !== 0) return `${label}: exit ${r.status} ${r.stderr}`;
    const v = json(r.stdout), m = byKeyOf(v);
    return all(expect(shape(v) === shape(want), `${label}: differs from minimal/sdd-merged-new.jsonld beyond acceptance`),
      expect(eq(m.get('ot:Organization').acceptance, acc('Aaron Damiano', T10)) && eq(m.get('at:Organization/Name').acceptance, acc('Aaron Damiano', T10)) &&
        eq(m.get('at:Organization/Cost Center').acceptance, acc('Dana', T05)), `${label}: the mappings' acceptances`),
      thingAcc(v.things[0].acceptance, r) === true ? true : `${label}: the thing's acceptance ${JSON.stringify(v.things[0].acceptance)}`);
  };
  return all(
    check(accept(MSK, MIN, DEC(base, {}, { merges: [merge(T06)] }), [TH_PAIR]), (a) => eq(a, acc('Dana', T06)), '(a)'),
    check(accept(MSK, MIN, DEC(base, {}, { merges: [merge('2026-12-13T09:59:00Z')] }), [TH_PAIR]), (a) => eq(a, acc('Dana', T05)), '(b)'),
    check(accept(MSK, MIN, DEC(base, {}, { merges: [[{ report: R_TH, id: 't2' }, { report: R_TH, id: 't1' }]] }), [TH_PAIR]),
      (a, r) => a.by === 'Aaron Damiano' && Date.parse(a.at) >= r.t0 - 6000 && Date.parse(a.at) <= r.t1 + 5000, '(c)'));
});

// W-CS6-Δ85: the owner type decided on another reply.
const orgProcessPair = (() => {
  let p = null;
  return () => {
    if (p) return p;
    // The issued paste must be minimal/proposal-things.txt with W-CS6-Δ85's two replacements and nothing else.
    const text = read(TH_PAIR[1]).toString('utf8');
    const want = text.replace('"class": "cco:ont00001180",\n      "label": "an organizational unit"', '"class": "bfo:BFO_0000015",\n      "label": "an organizational unit"')
      .replace('"referentClass": "cco:ont00001180"', '"referentClass": "bfo:BFO_0000015"');
    const paste = W('minimal/proposal-org-process.txt'), rep = W('minimal/check-report-org-process.jsonld');
    const changed = read(paste).toString('utf8');
    const c = sdd('check', MSK, MPR, paste);
    p = { pair: [rep, paste], c, changes: changed === want ? changed.split('bfo:BFO_0000015').length - 1 : -1, same: same(c.stdout, read(rep)) };
    return p;
  };
})();
witness('W-CS6-Δ85 (the owner type decided on another reply: judged as the one SDD they make; negative E-ACC-RANGE)', () => {
  const B = orgProcessPair();
  if (B.changes !== 2) return `the paste B has ${B.changes} changes (-1: not proposal-things with the two replacements)`;
  if (!B.same) return 'C-S4 on the paste B differs from minimal/check-report-org-process.jsonld';
  const cv = json(B.c.stdout);
  const ws = cv.warnings.map((w) => [w.code, w.key, w.field, w.value]);
  const RA = sha(TH_PAIR[0]), RB = sha(B.pair[0]);
  const dec = (rel) => DEC([ACC('at:Organization/Cost Center', 'Dana', T10, RA), ACC('ot:Organization', 'Aaron Damiano', T05, RB), ACC('at:Organization/Name', 'Aaron Damiano', T05, RB)], {}, { relations: { 'at:Organization/Cost Center': rel } });
  const r = accept(MSK, MIN, dec('bfo:BFO_0000171'), [TH_PAIR, B.pair]);
  const out = tmp('never.jsonld');
  const neg = accept(MSK, MIN, dec('bfo:BFO_0000178'), [TH_PAIR, B.pair], '--out', out);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), m = byKeyOf(v);
  const th = new Map(v.things.map((t) => [t.key, t]));
  return all(expect(cv.status === 'validated' && cv.errors.length === 0 && eq(ws, [['W-CHK-GENERIC', 't1', 'class', 'bfo:BFO_0000015']]) && cv.previousSddSha256 === null, `report B ${JSON.stringify(ws)}`),
    expect(eq([...th.keys()], ['ot:Organization', 'th:at:Organization/Cost Center']), 'things'),
    expect(th.get('ot:Organization').class === 'bfo:BFO_0000015' && eq(th.get('ot:Organization').provenance, prov(B.pair)) && eq(th.get('ot:Organization').acceptance, acc('Aaron Damiano', T05)), 'the thing ot:Organization'),
    expect(th.get('th:at:Organization/Cost Center').class === 'cco:ont00001180' && eq(th.get('th:at:Organization/Cost Center').provenance, prov(TH_PAIR)) && eq(th.get('th:at:Organization/Cost Center').acceptance, acc('Dana', T10)), 'the thing Cost Center'),
    expect(m.get('ot:Organization').referentClass === 'bfo:BFO_0000015' && m.get('at:Organization/Name').about === 'ot:Organization' &&
      ['ot:Organization', 'at:Organization/Name'].every((k) => eq(m.get(k).provenance, prov(B.pair)) && eq(m.get(k).acceptance, acc('Aaron Damiano', T05))), 'B\'s mappings'),
    expect(m.get('at:Organization/Cost Center').about === 'th:at:Organization/Cost Center' && m.get('at:Organization/Cost Center').relation === 'bfo:BFO_0000171' &&
      eq(m.get('at:Organization/Cost Center').provenance, prov(TH_PAIR)) && eq(m.get('at:Organization/Cost Center').acceptance, acc('Dana', T10)), 'Cost Center'),
    expect(eq(v.open, []) && eq(v.retired, []) && eq(v.retiredThings, []), 'open or retired'),
    issuedOr('minimal/sdd-org-process-located.jsonld', () => sddExact(r, 'minimal/sdd-org-process-located.jsonld')),
    refusedKey(neg, 'E-ACC-RANGE', 'at:Organization/Cost Center', out),
    messageIs(neg, 'The domain of bfo:BFO_0000178 (has continuant part) does not admit ot:Organization, whose referentClass is bfo:BFO_0000015 (process) in this SDD. Decide the relation or the type again.'));
});
const REJ2_CC = (extra = {}) => DEC([{ key: 'ot:Organization', decision: 'reject' }, { key: 'at:Organization/Name', decision: 'reject' }, { key: 'at:Organization/Cost Center', decision: 'accept' }], {}, extra);
witness('W-CS6-Δ86 (an attribute relation whose owning type has no mapping: the range side judged; control)', () => {
  const out = tmp('never.jsonld');
  const r = accept(MSK, MIN, REJ2_CC({ relations: { 'at:Organization/Cost Center': 'bfo:BFO_0000063' } }), [TH_PAIR], '--out', out);
  const ctl = accept(MSK, MIN, REJ2_CC({ relations: { 'at:Organization/Cost Center': 'bfo:BFO_0000178' } }), [TH_PAIR]);
  if (ctl.status !== 0) return `control exit ${ctl.status} ${ctl.stderr}`;
  const v = json(ctl.stdout);
  return all(refusedKey(r, 'E-ACC-RANGE', 'at:Organization/Cost Center', out),
    messageIs(r, 'The range of bfo:BFO_0000063 (precedes) does not admit th:at:Organization/Cost Center, whose class is cco:ont00001180 (Organization) in this SDD. Decide the relation or the thing again.'),
    expect(eq(v.things.map((t) => t.key), ['th:at:Organization/Cost Center']) && eq(v.things[0].provenance, prov(TH_PAIR)), 'control: things'),
    expect(v.mappings.length === 1 && v.mappings[0].about === 'th:at:Organization/Cost Center' && v.mappings[0].relation === 'bfo:BFO_0000178', 'control: mappings'),
    expect(eq(v.open, ['at:Organization/Name', 'ot:Organization']), `control: open ${JSON.stringify(v.open)}`),
    issuedOr('minimal/sdd-cc-only.jsonld', () => sddMatches(ctl, ctl.stdout, 'minimal/sdd-cc-only.jsonld')));
});
witness('W-CS6-Δ87 (a thing reference to the referent of a type this act rejects: E-ACC-THING-ACT, the type\'s key; a confirmation has no effect, with or without a previous SDD; control)', () => {
  const MSG = 'A merge or split names ot:Organization, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.';
  const run = (extra) => { const out = tmp('never.jsonld'); const r = accept(MSK, MIN, REJ2_CC(extra), [TH_PAIR], '--previous', ST, '--out', out); return all(refusedKey(r, 'E-ACC-THING-ACT', 'ot:Organization', out), messageIs(r, MSG)); };
  const ctl = accept(MSK, MIN, REJ2_CC(), [TH_PAIR], '--previous', ST);
  const d = accept(MSK, MIN, REJ2_CC({ confirmations: [C({ key: 'ot:Organization' })] }), [TH_PAIR], '--previous', ST);
  // The reference generator's reading 8 (2026-12-13): the same with no previous SDD; the confirmation still has no effect.
  const dn = accept(MSK, MIN, REJ2_CC({ confirmations: [C({ key: 'ot:Organization' })] }), [TH_PAIR]);
  const cn = accept(MSK, MIN, REJ2_CC(), [TH_PAIR]);
  if (ctl.status !== 0) return `control exit ${ctl.status} ${ctl.stderr}`;
  const v = json(ctl.stdout);
  return all(run({ merges: [[{ report: R_TH, id: 't2' }, { key: 'ot:Organization' }]] }),
    run({ merges: [[{ report: R_TH, id: 't2' }, { report: R_TH, id: 't1' }]] }),
    run({ splits: [{ thing: { key: 'ot:Organization' }, attributes: ['at:Organization/Name'] }] }),
    expect(dn.status === 0 && cn.status === 0 && JSON.stringify(maskAt(json(dn.stdout))) === JSON.stringify(maskAt(json(cn.stdout))), `(d) without a previous SDD: ${dn.status} ${dn.stderr}`),
    expect(d.status === 0 && json(d.stdout).things.length === v.things.length && JSON.stringify(maskAt(json(d.stdout))) === JSON.stringify(maskAt(v)), `(d) ${d.status} ${d.stderr}`),
    expect(eq(v.things.map((t) => t.key), ['th:at:Organization/Cost Center#2']) && v.things[0].label === 'the cost center an organization is charged to' && eq(v.things[0].provenance, prov(TH_PAIR)), `control: things ${JSON.stringify(v.things.map((t) => t.key))}`),
    expect(eq(v.mappings.map((m) => m.key), ['at:Organization/Cost Center']) && eq(v.open, ['at:Organization/Name', 'ot:Organization']), 'control: mappings or open'));
});
witness('W-CS6-Δ88 (a merge\'s survivor dropped in the same act: it moves to retiredThings, mergedInto null)', () => {
  const r = accept(FSK, FINV, DEC([{ key: 'at:Hardware/Purchase Cost', decision: 'reject' }], {}, MERGE_PD_PC), [FTH_PAIR], '--previous', W('full/sdd-split.jsonld'));
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), prev = json(read(W('full/sdd-split.jsonld'))), tie = json(read(W('full/sdd-merged-tie.jsonld')));
  const pt = (k) => prev.things.find((t) => t.key === k);
  const ks = ['th:at:Hardware/Purchase Cost', 'th:at:Hardware/Purchase Date'];
  return all(expect(eq(v.open, ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date']), `open ${JSON.stringify(v.open)}`),
    expect(eq(v.mappings, tie.mappings.filter((m) => m.key !== 'at:Hardware/Purchase Cost')), 'mappings: not those of full/sdd-merged-tie.jsonld without Purchase Cost'),
    expect(eq(v.retiredThings, [{ ...pt(ks[0]), mergedInto: null }, { ...pt(ks[1]), mergedInto: ks[0] }]), `retiredThings ${JSON.stringify(v.retiredThings.map((t) => [t.key, t.mergedInto]))}`),
    expect(eq(v.things, prev.things.filter((t) => !ks.includes(t.key))) && v.things.length === 10, `things ${v.things.length}`),
    expect(v.retiredThings.every((t) => t.mergedInto === null || [...v.things, ...v.retiredThings].some((x) => x.key === t.mergedInto)), 'a mergedInto does not resolve'));
});
witness('W-CS6-Δ89 (a merge\'s survivor dropped by a later act, then its type accepted again)', () => {
  const act1 = W('minimal/sdd-merged.jsonld'), M = json(read(act1));
  const a2 = accept(MSK, MIN, DEC(ACC3.map((x) => ({ ...x, decision: 'reject' }))), [TH_PAIR], '--previous', act1);
  if (a2.status !== 0) return `act 2 exit ${a2.status} ${a2.stderr}`;
  const v2 = json(a2.stdout);
  const S2 = put('sdd-merged-dropped.jsonld', a2.stdout);
  const a3 = accept(MSK, MIN, D21(), [TH_PAIR], '--previous', S2);
  if (a3.status !== 0) return `act 3 exit ${a3.status} ${a3.stderr}`;
  const v3 = json(a3.stdout);
  const ccRet = M.retiredThings.find((t) => t.key === 'th:at:Organization/Cost Center');
  return all(expect(eq(v2.mappings, []) && eq(v2.things, []) && eq(v2.open, ['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization']), 'act 2: mappings, things or open'),
    expect(eq(v2.retiredThings, [{ ...M.things.find((t) => t.key === 'ot:Organization'), mergedInto: null }, ccRet]), `act 2: retiredThings ${JSON.stringify(v2.retiredThings)}`),
    issuedOr('minimal/sdd-merged-dropped.jsonld', () => expect(same(a2.stdout, read(W('minimal/sdd-merged-dropped.jsonld'))), 'act 2 differs from minimal/sdd-merged-dropped.jsonld')),
    expect(eq(v3.things.map((t) => t.key), ['ot:Organization', 'th:at:Organization/Cost Center#2']), `act 3: things ${JSON.stringify(v3.things.map((t) => t.key))}`),
    expect(eq(v3.retiredThings, [ccRet]), `act 3: retiredThings ${JSON.stringify(v3.retiredThings.map((t) => t.key))}`));
});
witness('W-CS6-Δ90 (a version-3 --known SDD: E-USAGE naming the known SDD; --previous checked first; control)', () => {
  const o1 = tmp('never.jsonld'), o2 = tmp('never.jsonld');
  const v8 = W('superseded/v8/minimal/sdd.jsonld');
  const ctl = JS3_STEP6(W('minimal/sdd.jsonld'), '--known', W('minimal/sdd.jsonld'));
  return all(usageWith(JS3_STEP6(W('minimal/sdd.jsonld'), '--known', v8, '--out', o1), 'the known SDD has sddVersion 3; this release reads only sddVersion 4', o1),
    usageWith(JS3_STEP6(v8, '--known', v8, '--out', o2), 'the previous SDD has sddVersion 3; this release reads only sddVersion 4', o2),
    sddMatches(ctl, ctl.stdout, 'minimal/sdd-v2.jsonld'));
});

// W-CS6-Δ91 to Δ93 (2026-12-13, prop-008 at ac2f9fa, on the reference generator's mutants and reading 8).
const TS = '2026-12-13T10:00:00Z';
const stripAcc = (v) => JSON.parse(JSON.stringify(v), (k, x) => (k === 'acceptance' ? undefined : x));
witness('W-CS6-Δ91 (R-S43\'s tie: of equal times, the last attribution wins: mappings in key order, then the merge, then the split)', () => {
  const base = [ACC('ot:Organization', 'Aaron Damiano', TS), ACC('at:Organization/Name', 'Dana', TS), ACC('at:Organization/Cost Center', 'Dana', TS)];
  const MERGE = { pair: [{ report: R_TH, id: 't2' }, { report: R_TH, id: 't1' }], by: 'Erin', at: TS };
  const SPLIT = { thing: { report: R_TH, id: 't1' }, attributes: ['at:Organization/Cost Center'], by: 'Fay', at: TS };
  const a = accept(MSK, MIN, DEC(base), [TH_PAIR]);
  const b = accept(MSK, MIN, DEC(base, {}, { merges: [MERGE] }), [TH_PAIR]);
  const c = accept(MSK, MIN, DEC(base, {}, { merges: [MERGE], splits: [SPLIT] }), [TH_PAIR]);
  for (const [n, r] of [['a', a], ['b', b], ['c', c]]) if (r.status !== 0) return `(${n}) exit ${r.status} ${r.stderr}`;
  const va = json(a.stdout), vb = json(b.stdout), vc = json(c.stdout);
  const th = (v, k) => v.things.find((t) => t.key === k);
  const own = (v) => eq(v.mappings.map((m) => [m.key, m.acceptance]), [['ot:Organization', acc('Aaron Damiano', TS)], ['at:Organization/Name', acc('Dana', TS)], ['at:Organization/Cost Center', acc('Dana', TS)]]);
  const merged = json(read(W('minimal/sdd-merged-new.jsonld')));
  const cc = vc.mappings.find((m) => m.key === 'at:Organization/Cost Center');
  return all(expect(eq(th(va, 'ot:Organization').acceptance, acc('Aaron Damiano', TS)) && eq(th(va, 'th:at:Organization/Cost Center').acceptance, acc('Dana', TS)) && own(va), `(a) ${JSON.stringify(va.things.map((t) => [t.key, t.acceptance]))}`),
    expect(eq(vb.things.map((t) => [t.key, t.acceptance]), [['ot:Organization', acc('Erin', TS)]]) && own(vb), `(b) ${JSON.stringify(vb.things.map((t) => [t.key, t.acceptance]))}`),
    expect(eq(stripAcc(vb), stripAcc(merged)), '(b) differs from minimal/sdd-merged-new.jsonld but for acceptance'),
    expect(eq(vc.things.map((t) => [t.key, t.acceptance, t.evidence, t.splitFrom]), [['ot:Organization', acc('Fay', TS), ['at:Organization/Name', 'ot:Organization'], null], ['th:at:Organization/Cost Center', acc('Fay', TS), ['at:Organization/Cost Center'], 'ot:Organization']]) && own(vc), `(c) ${JSON.stringify(vc.things.map((t) => [t.key, t.acceptance, t.evidence, t.splitFrom]))}`),
    expect(cc.about === 'th:at:Organization/Cost Center' && cc.relation === null, '(c) Cost Center'));
});
witness('W-CS6-Δ92 (F5: the type-slot exception holds only while a merge needs the entry: sdd-merged-dropped, Cost Center alone)', () => {
  const P = W('minimal/sdd-merged-dropped.jsonld'), pv = json(read(P));
  const r = accept(MSK, MIN, DEC([{ key: 'at:Organization/Cost Center', decision: 'accept' }]), [TH_PAIR], '--previous', P);
  if (r.status !== 0) return `exit ${r.status} ${r.stderr}`;
  const v = json(r.stdout), t2 = v.things[0];
  return all(expect(v.mappings.length === 1 && v.mappings[0].key === 'at:Organization/Cost Center' && v.mappings[0].about === 'th:at:Organization/Cost Center#2' && v.mappings[0].relation === null && eq(v.mappings[0].provenance, prov(TH_PAIR)), `mappings ${JSON.stringify(v.mappings)}`),
    expect(v.things.length === 1 && t2.key === 'th:at:Organization/Cost Center#2' && eq(t2.evidence, ['at:Organization/Cost Center']) && eq(t2.provenance, prov(TH_PAIR)), `things ${JSON.stringify(v.things.map((t) => t.key))}`),
    expect(eq(v.open, ['at:Organization/Name', 'ot:Organization']) && eq(v.retired, []), `open ${JSON.stringify(v.open)}`),
    expect(eq(v.retiredThings, pv.retiredThings) && v.retiredThings.length === 2, `retiredThings ${JSON.stringify(v.retiredThings.map((t) => [t.key, t.mergedInto]))}`));
});
witness('W-CS6-Δ93 (F3: a confirmation naming a rejected type\'s referent, no previous SDD: no effect, in either form; control: a merge naming it)', () => {
  const REL = { relations: { 'at:Organization/Cost Center': 'bfo:BFO_0000178' } };
  const a = accept(MSK, MIN, REJ2_CC({ ...REL, confirmations: [C({ key: 'ot:Organization' }, 'Aaron Damiano', '2026-10-27T18:00:00Z')] }), [TH_PAIR]);
  const b = accept(MSK, MIN, REJ2_CC({ ...REL, confirmations: [C({ report: R_TH, id: 't1' }, 'Aaron Damiano', '2026-10-27T18:00:00Z')] }), [TH_PAIR]);
  const out = tmp('never.jsonld');
  const ctl = accept(MSK, MIN, REJ2_CC({ ...REL, merges: [[{ report: R_TH, id: 't2' }, { key: 'ot:Organization' }]] }), [TH_PAIR], '--out', out);
  return all(sddMatches(a, a.stdout, 'minimal/sdd-cc-only.jsonld'), sddMatches(b, b.stdout, 'minimal/sdd-cc-only.jsonld'),
    refusedKey(ctl, 'E-ACC-THING-ACT', 'ot:Organization', out),
    messageIs(ctl, 'A merge or split names ot:Organization, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.'));
});

// ---------- The judge's M6 findings on 16090c6 (the builder's own cases, 2026-12-13) ----------
// J-M6-3 (R-S18: "within a code, the first failing key in key order is named"): several uncovered entries, listed out
// of key order (ot:Organization before at:Organization/Cost Center), name the first in key order, whether no supplied
// report covers them or their own `report` does not (R-S43).
witness('J-M6-3 (E-ACC-UNCOVERED names the first uncovered key in key order, not in the order of decisions)', () => {
  const NP = pair('minimal', 'name'), RN = sha(NP[0]);
  const o1 = tmp('never.jsonld'), o2 = tmp('never.jsonld'), o3 = tmp('never.jsonld');
  const a = accept(MSK, MIN, DEC([{ key: 'ot:Organization', decision: 'accept' }, { key: 'at:Organization/Cost Center', decision: 'reject' }]), [NP], '--previous', W('minimal/sdd.jsonld'), '--out', o1);
  const b = accept(MSK, MIN, DEC([ACC('ot:Organization', 'Dana', T05, RN), ACC('at:Organization/Cost Center', 'Dana', T05, RN)]), [NP, TH_PAIR], '--previous', W('minimal/sdd.jsonld'), '--out', o2);
  // Control: the same entries in key order name the same key.
  const c = accept(MSK, MIN, DEC([{ key: 'at:Organization/Cost Center', decision: 'reject' }, { key: 'ot:Organization', decision: 'accept' }]), [NP], '--previous', W('minimal/sdd.jsonld'), '--out', o3);
  return all(refusedKey(a, 'E-ACC-UNCOVERED', 'at:Organization/Cost Center', o1), messageIs(a, 'No supplied validated check report covers at:Organization/Cost Center.'),
    refusedKey(b, 'E-ACC-UNCOVERED', 'at:Organization/Cost Center', o2), messageIs(b, `Check report ${RN} does not cover at:Organization/Cost Center.`),
    refusedKey(c, 'E-ACC-UNCOVERED', 'at:Organization/Cost Center', o3));
});
// J-M6-5 (R-S39): `{"key": K}` names "a thing of the previous SDD that this act writes before its merges and splits
// (carried, or named again in this act)". minimal-organization-v2 changes Cost Center, so the previous SDD's thing
// th:at:Organization/Cost Center is reopened (R-S40); a new reply thing t2 about Cost Center takes its key back. A
// confirmation {key: th:at:Organization/Cost Center} names no thing of the act: E-ACC-THING-ACT, that key, nothing
// written. Controls: the same confirmation by report and id is applied to the new thing; {key: ot:Organization}, a known
// referent named again, names a thing of the act (not information content: no effect).
witness('J-M6-5 (a confirmation {key} naming a reopened thing of --previous, whose key a new reply thing took: E-ACC-THING-ACT; controls)', () => {
  const paste = put('proposal-cc-new-ice.txt', JSON.stringify({
    skeletonSha256: sha(MV2SK), batch: '1/1',
    things: [{ id: 't2', class: 'cco:ont00000965', label: 'the cost center code', evidence: ['at:Organization/Cost Center'], rationale: 'The Cost Center column holds a finance code.' }],
    mappings: [ORG_TYPE, { ...CC_KNOWN, about: 't2' }],
  }, null, 2) + '\n');
  const c = sdd('check', MV2SK, W('minimal/prompt-org-cc-known.txt'), paste);
  if (c.status !== 0) return `check exit ${c.status} ${c.stderr}`;
  const v = json(c.stdout);
  if (v.status !== 'validated' || v.previousSddSha256 !== sha(ST)) return `report ${c.stdout.toString('utf8').slice(0, 400)}`;
  const P = [put('check-report-cc-new-ice.jsonld', c.stdout), paste], RP = sha(P[0]);
  const dec = (confirmations) => DEC([{ key: 'ot:Organization', decision: 'accept' }, { key: 'at:Organization/Cost Center', decision: 'accept' }], {}, { confirmations });
  const out = tmp('never.jsonld');
  const r = accept(MV2SK, MV2INV, dec([C({ key: 'th:at:Organization/Cost Center' }, 'Dana', T05)]), [P], '--previous', ST, '--out', out);
  const ok = accept(MV2SK, MV2INV, dec([C({ report: RP, id: 't2' }, 'Dana', T05)]), [P], '--previous', ST);
  const ok2 = accept(MV2SK, MV2INV, dec([C({ report: RP, id: 't2' }, 'Dana', T05), C({ key: 'ot:Organization' }, 'Erin', T06)]), [P], '--previous', ST);
  if (ok.status !== 0) return `control exit ${ok.status} ${ok.stderr}`;
  if (ok2.status !== 0) return `control 2 exit ${ok2.status} ${ok2.stderr}`;
  const t = json(ok.stdout).things.find((x) => x.key === 'th:at:Organization/Cost Center');
  return all(refusedKey(r, 'E-ACC-THING-ACT', 'th:at:Organization/Cost Center', out),
    expect(t && t.class === 'cco:ont00000965' && eq(t.confirmation, { by: 'Dana', at: T05 }) && eq(t.evidence, ['at:Organization/Cost Center']), `control: the thing ${JSON.stringify(t)}`),
    expect(same(Buffer.from(ok.stdout.toString('utf8').replace(AT_RE, '')), Buffer.from(ok2.stdout.toString('utf8').replace(AT_RE, ''))), 'control 2: {key: ot:Organization} changed the SDD'));
});

// ---------- The registrar's rulings of 2026-12-14 (SDD W-CS6-Δ98 to Δ104; the builder's own cases) ----------
// The files pending issue (SDD §11) are made here from the spec's text, in TMP; an issued file, once present, is
// compared byte for byte (issuedOr).
witness('W-CS6-Δ98 (Q-D1 C: a type rejected, an attribute about its reply referent accepted: E-ACC-ABOUT; (b) a merge naming the referent: F3; controls)', () => {
  const REL = { relations: { 'at:Organization/Cost Center': 'bfo:BFO_0000178' } };
  const dec = (extra = {}) => DEC([{ key: 'ot:Organization', decision: 'reject' }, { key: 'at:Organization/Name', decision: 'accept' }, { key: 'at:Organization/Cost Center', decision: 'accept' }], {}, { ...REL, ...extra });
  const o1 = tmp('never.jsonld'), o2 = tmp('never.jsonld');
  const a = accept(MSK, MIN, dec(), [TH_PAIR], '--out', o1);
  const b = accept(MSK, MIN, dec({ merges: [[{ report: R_TH, id: 't2' }, { report: R_TH, id: 't1' }]] }), [TH_PAIR], '--out', o2);
  const c1 = accept(MSK, MIN, D21(), [TH_PAIR]);
  const c2 = accept(MSK, MIN, REJ2_CC(REL), [TH_PAIR]);
  return all(refusedKey(a, 'E-ACC-ABOUT', 'at:Organization/Name', o1),
    refusedKey(b, 'E-ACC-THING-ACT', 'ot:Organization', o2),
    messageIs(b, 'A merge or split names ot:Organization, the referent of a type this act rejects; this act does not write it. Clear that act or decide the type again.'),
    sddMatches(c1, c1.stdout, 'minimal/sdd-things.jsonld'), sddMatches(c2, c2.stdout, 'minimal/sdd-cc-only.jsonld'));
});
witness('W-CS6-Δ99 (Q-D1 C: the referent classed as information content and confirmed: E-ACC-ABOUT, not E-ACC-UNCONFIRMED; control)', () => {
  const AP = pair('full', 'agent'), R = sha(AP[0]);
  const entries = ACCEPT_ALL(FSK).map((e) => (e.key === 'ot:Software' ? { key: 'ot:Software', decision: 'reject' } : e));
  const run = (extra) => { const out = tmp('never.jsonld'); const r = accept(FSK, FINV, DEC(entries, {}, extra), [AP], '--out', out); return refusedKey(r, 'E-ACC-ABOUT', 'at:Software/Last Scanned', out); };
  const ctl = accept(FSK, FINV, DEC(ACCEPT_ALL(FSK), {}, { confirmations: [C({ report: R, id: 't9' })] }), [AP]);
  return all(run({ confirmations: [C({ report: R, id: 't9' })] }), run({}), run({ confirmations: [C({ key: 'ot:Software' })] }),
    sddMatches(ctl, ctl.stdout, 'full/sdd-agent.jsonld'));
});
witness('W-CS6-Δ100 (Q-D1 C: a known referent of a rejected type, named again by an accepted attribute: E-ACC-ABOUT, confirmed or not; control)', () => {
  const schema = F('minimal-organization-v4.json');
  const { r: rr, d } = rerun(schema, ST);
  if (rr.status !== 0) return `rerun exit ${rr.status} ${rr.stderr}`;
  const inv = path.join(d, 'inventory.jsonld');
  const sk = put('skeleton-v4.jsonld', sdd('skeleton', inv).stdout);
  const kp = knownPair(sk, inv, null, 'minimal/prompt-two-known.txt', 'minimal/proposal-two-known.txt', 'minimal/check-report-two-known.jsonld');
  if (kp.why) return kp.why;
  const NAME10 = ACC('at:Organization/Name', 'Aaron Damiano', T10);
  const ORGREJ = { key: 'ot:Organization', decision: 'reject', by: 'Aaron Damiano', at: T10 };
  const o1 = tmp('never.jsonld'), o2 = tmp('never.jsonld');
  const a = accept(sk, inv, DEC([ORGREJ, NAME10, CC05]), [kp.pair], '--previous', ST, '--out', o1);
  const b = accept(sk, inv, DEC([ORGREJ, NAME10, CC05], {}, { confirmations: [C({ key: 'ot:Organization' }, 'Aaron Damiano', T10)] }), [kp.pair], '--previous', ST, '--out', o2);
  const ctl = accept(sk, inv, DEC([ORG10, NAME10, CC05]), [kp.pair], '--previous', ST);
  return all(refusedKey(a, 'E-ACC-ABOUT', 'at:Organization/Name', o1), refusedKey(b, 'E-ACC-ABOUT', 'at:Organization/Name', o2),
    expect(ctl.status === 0, `control exit ${ctl.status} ${ctl.stderr}`),
    issuedOr('minimal/sdd-two-known.jsonld', () => sddExact(ctl, 'minimal/sdd-two-known.jsonld')));
});
witness('W-CS6-Δ101 (the tie between covering reports of one round: the first supplied wins; reversed, the other; an entry\'s report overrides)', () => {
  const two = json(read(W('full/sdd-person-two-replies.jsonld')));
  const PERSON = 'ot:Person', MANAGER = 'at:Person/Manager';
  const decs = DEC([{ key: PERSON, decision: 'accept', by: 'Aaron Damiano', at: WITNESS_AT }, { key: MANAGER, decision: 'accept', by: 'Dana', at: WITNESS_AT }]);
  const a = accept(FSK, FINV, decs, [PA, PB], '--previous', FPREV);
  const b = accept(FSK, FINV, decs, [PB, PA], '--previous', FPREV);
  const c = accept(FSK, FINV, D82(), [PB, PA], '--previous', FPREV);
  const reply = (pr) => fenced(pr[1].slice(W('').length + 1).split(path.sep).join('/'));
  const shape = (r, pr, file) => {
    if (r.status !== 0) return `${file}: exit ${r.status} ${r.stderr}`;
    const v = json(r.stdout), m = byKeyOf(v), pv = provenanceOf(pr), rp = reply(pr);
    const t1 = rp.things.find((t) => t.id === rp.mappings.find((x) => x.key === PERSON).referent);
    const th = v.things.find((t) => t.key === PERSON);
    const others = (xs, skip) => xs.filter((x) => !skip.includes(x.key));
    return all(expect(eq(m.get(PERSON).provenance, pv) && eq(m.get(MANAGER).provenance, pv), `${file}: mapping provenance`),
      expect(th && eq(th.provenance, pv) && th.rationale === t1.rationale && th.class === t1.class, `${file}: the thing ${JSON.stringify(th)}`),
      expect(eq(others(v.mappings, [PERSON, MANAGER]), others(two.mappings, [PERSON, MANAGER])) && eq(others(v.things, [PERSON]), others(two.things, [PERSON])) &&
        eq([v.open, v.retired, v.retiredThings], [two.open, two.retired, two.retiredThings]), `${file}: another member differs from full/sdd-person-two-replies.jsonld`),
      pendingOr(file, () => sddExact(r, file)));
  };
  const ra = reply(PA).things.find((t) => t.id === reply(PA).mappings.find((x) => x.key === PERSON).referent);
  return all(expect(ra.rationale === PERSON_REPLY('a').person, `reply a's referent ${JSON.stringify(ra)}`),
    shape(a, PA, 'full/sdd-person-tie-a.jsonld'), shape(b, PB, 'full/sdd-person-tie-b.jsonld'), sddExact(c, 'full/sdd-person-two-replies.jsonld'));
});
witness('W-CS6-Δ102 (a malformed nullEquivalents: E-USAGE before the binding and coverage, the first faulty member in key order; controls)', () => {
  const CCP = pair('minimal', 'cost-center');
  const d95 = (ne) => { const out = tmp('never.jsonld'); const r = accept(MSK, MIN, DEC(ACC3, ne), [CCP], '--previous', ST, '--out', out); r.out = out; return r; };
  const dN = (ne, extra = {}) => { const out = tmp('never.jsonld'); const r = accept(MSK, MIN, DEC(PART3.map((e) => (e.key === 'at:Organization/Name' ? { ...e, decision: 'reject' } : { ...e, decision: 'accept' })), ne, extra), [N_PAIR], '--out', out); r.out = out; return r; };
  const o8 = tmp('never.jsonld');
  const f = accept(W('minimal/skeleton-v2.jsonld'), MIN, DEC(ACC3, []), [N_PAIR], '--out', o8);
  const NOT = (k) => `nullEquivalents names ${k}, which is not an attribute decided "accept" in these decisions`;
  const ctl95 = d95({});
  return all(
    usageOut(d95({ 'ot:Organization': ['N/A'] }), NOT('ot:Organization')),
    usageOut(d95([]), 'nullEquivalents must be an object'),
    usageOut(d95({ 'at:Organization/Cost Center': 'N/A' }), 'nullEquivalents gives at:Organization/Cost Center a value that is not an array of strings'),
    usageOut(dN({ 'ot:Organization': ['N/A'], 'at:Organization/Name': ['-'] }), NOT('at:Organization/Name')),
    usageOut(dN({ 'at:Organization/Name': ['-'], 'ot:Organization': ['N/A'] }), NOT('at:Organization/Name')),
    usageWith(f, 'nullEquivalents must be an object', o8),
    usageOut(dN([], { confirmations: 'x' }), 'confirmations must be an array'),
    refusedKey(ctl95, 'E-ACC-UNCOVERED', 'at:Organization/Name', ctl95.out),
    expect(accept(MSK, MIN, DEC(ACC3, { 'at:Organization/Cost Center': ['N/A', '-'] }), [N_PAIR]).status === 0, 'control: W-CS6-Δ4 exit'));
});
// The builder's cases for R-S15's member checks: a key that is no slot; a member that is both unnamed and ill-valued
// names the first fault (its name); a later member's bad value after a good one.
witness('R-S15 (2026-12-14): nullEquivalents\' member faults, the builder\'s cases', () => {
  const run = (ne) => { const out = tmp('never.jsonld'); const r = accept(MSK, MIN, DEC(ACC3, ne), [N_PAIR], '--out', out); r.out = out; return r; };
  return all(
    usageOut(run({ 'at:Nope/X': ['-'] }), 'nullEquivalents names at:Nope/X, which is not an attribute decided "accept" in these decisions'),
    usageOut(run({ 'ot:Organization': 'x' }), 'nullEquivalents names ot:Organization, which is not an attribute decided "accept" in these decisions'),
    usageOut(run({ 'at:Organization/Name': ['-'], 'at:Organization/Cost Center': [1] }), 'nullEquivalents gives at:Organization/Cost Center a value that is not an array of strings'),
    usageOut(run(null), 'nullEquivalents must be an object'));
});
witness('W-CS6-Δ103 (E-ACC-THING-ACT\'s key: the reference that names no thing, either order; both resolved: the earlier key; control)', () => {
  const kp = knownPair(MV2SK, MV2INV, ['at:Organization/Cost Center', 'ot:Organization'], 'minimal/prompt-org-cc-known.txt', 'minimal/proposal-org-cc-new.txt', 'minimal/check-report-org-cc-new.jsonld');
  if (kp.why) return kp.why;
  const R = sha(kp.pair[0]);
  const run = (merges, key) => { const out = tmp('never.jsonld'); return refusedKey(accept(MV2SK, MV2INV, DEC(CC, {}, { merges }), [kp.pair], '--previous', ST, '--out', out), 'E-ACC-THING-ACT', key, out); };
  const CCK = { key: 'th:at:Organization/Cost Center' }, ORGK = { key: 'ot:Organization' };
  const ctl = accept(MV2SK, MV2INV, DEC(CC), [kp.pair], '--previous', ST);
  return all(run([[CCK, ORGK]], 'th:at:Organization/Cost Center'), run([[ORGK, CCK]], 'th:at:Organization/Cost Center'),
    run([[ORGK, { report: R, id: 't9' }]], null),
    refusedKey(accept(FSK, FINV, FTH_DEC({ merges: [[{ report: R_FTH, id: 't1' }, { report: R_FTH, id: 't2' }]] }), [FTH_PAIR]), 'E-ACC-THING-ACT', 'ot:Organization'),
    refusedKey(accept(FSK, FINV, FTH_DEC({ merges: [[{ report: R_FTH, id: 't2' }, { report: R_FTH, id: 't1' }]] }), [FTH_PAIR]), 'E-ACC-THING-ACT', 'ot:Organization'),
    sddMatches(ctl, ctl.stdout, 'minimal/sdd-org-cc-new.jsonld'));
});
// The builder's case for R-S39's key (2026-12-14): a pair with one reference to a rejected type's referent and one
// that names no thing is keyed by the unresolved reference, whichever comes first (the ruling: "the specific
// unresolved-reference clause determines the error key"; the issued SDD-operator W-PRO8-Δ14 gives key null on such a
// merge). Before, the pair's two failures were sorted with the act's others, so a {key} after ot:Organization in key
// order lost to F3's key. R-S39's text reads F3 first here: an open point (builder-m7.md).
witness('R-S39 (2026-12-14): an unresolved reference keys a pair before F3, either order', () => {
  const run = (pairRefs, key) => { const out = tmp('never.jsonld'); const r = accept(MSK, MIN, REJ2_CC({ merges: [pairRefs] }), [TH_PAIR], '--out', out); return refusedKey(r, 'E-ACC-THING-ACT', key, out); };
  return all(run([{ report: R_TH, id: 't9' }, { report: R_TH, id: 't1' }], null), run([{ report: R_TH, id: 't1' }, { report: R_TH, id: 't9' }], null),
    run([{ key: 'zz:none' }, { key: 'ot:Organization' }], 'zz:none'), run([{ key: 'ot:Organization' }, { key: 'zz:none' }], 'zz:none'),
    run([{ key: 'ot:Organization' }, { report: R_TH, id: 't1' }], 'ot:Organization'));
});
// W-CS6-Δ104: the prompt and the two replies are made here from the spec's text until the generator issues them.
const ICE_PREV = W('minimal/sdd-thing-ice.jsonld');
const T14 = (m) => `2026-12-14T10:0${m}:00Z`;
const orgIcePairs = (() => { let p = null; return () => p || (p = (() => {
  const { r: pr, d } = promptDir(MV2SK, MV2INV, '--keys', put('keys.json', JSON.stringify(['at:Organization/Cost Center', 'ot:Organization'])), '--previous', ICE_PREV);
  if (pr.status !== 0) return { why: `prompt exit ${pr.status} ${pr.stderr}` };
  const promptFile = path.join(d, 'prompt-1-of-1.txt');
  const iss = issuedOr('minimal/prompt-org-cc-ice.txt', () => expect(same(read(promptFile), read(W('minimal/prompt-org-cc-ice.txt'))), 'the prompt differs from minimal/prompt-org-cc-ice.txt'));
  if (iss !== true && fs.existsSync(W('minimal/prompt-org-cc-ice.txt'))) return { why: iss };
  const T1 = { id: 't1', class: 'cco:ont00001180', label: 'an organizational unit', evidence: ['ot:Organization'], rationale: 'Each record is about one organizational unit.' };
  const reply = (label) => JSON.stringify({ skeletonSha256: sha(MV2SK), batch: '1/1', things: [{ ...T1, label }], mappings: [{ ...ORG_TYPE, referent: 't1' }, CC_KNOWN] }, null, 2) + '\n';
  const out = {};
  for (const [n, label] of [['a', 'an organizational unit'], ['b', 'an organizational unit of the company']]) {
    const name = `proposal-org-new-cc-ice-${n}.txt`;
    const paste = fs.existsSync(W(`minimal/${name}`)) ? W(`minimal/${name}`) : put(name, reply(label));
    if (!same(read(paste), Buffer.from(reply(label)))) return { why: `minimal/${name} differs from the spec's text` };
    const c = sdd('check', MV2SK, promptFile, paste);
    const v = c.status === 0 ? json(c.stdout) : null;
    if (!v || v.status !== 'validated' || v.errors.length || v.previousSddSha256 !== sha(ICE_PREV)) return { why: `reply ${n}: check exit ${c.status} ${c.stdout.toString('utf8').slice(0, 300)} ${c.stderr}` };
    const rname = `check-report-org-new-cc-ice-${n}.jsonld`;
    if (fs.existsSync(W(`minimal/${rname}`)) && !same(c.stdout, read(W(`minimal/${rname}`)))) return { why: `the check report differs from minimal/${rname}` };
    out[n] = [put(rname, c.stdout), paste];
  }
  return out;
})()); })();
witness('W-CS6-Δ104 (J-M6-6 at the CLI: a known thing merged into reply A\'s referent, Cost Center accepted on reply B; (b) unconfirmed, the same; (c) neither: E-ACC-UNCONFIRMED)', () => {
  const ps = orgIcePairs();
  if (ps.why) return ps.why;
  const A = sha(ps.a[0]), B = sha(ps.b[0]);
  const CCKEY = 'th:at:Organization/Cost Center';
  const entries = [ACC('ot:Organization', 'Aaron Damiano', T14(2), A), ACC('at:Organization/Cost Center', 'Aaron Damiano', T14(3), B)];
  const CONF = { confirmations: [C({ key: CCKEY }, 'Aaron Damiano', T14(0))] };
  const MERGE = { merges: [{ pair: [{ report: A, id: 't1' }, { key: CCKEY }], by: 'Aaron Damiano', at: T14(1) }] };
  const a = accept(MV2SK, MV2INV, DEC(entries, {}, { ...CONF, ...MERGE }), [ps.a, ps.b], '--previous', ICE_PREV);
  const b = accept(MV2SK, MV2INV, DEC(entries, {}, MERGE), [ps.a, ps.b], '--previous', ICE_PREV);
  const out = tmp('never.jsonld');
  const c = accept(MV2SK, MV2INV, DEC(entries), [ps.a, ps.b], '--previous', ICE_PREV, '--out', out);
  if (a.status !== 0) return `exit ${a.status} ${a.stderr}`;
  const v = json(a.stdout), m = byKeyOf(v), prev = json(read(ICE_PREV));
  const want = {
    key: 'ot:Organization', class: 'cco:ont00001180', label: 'an organizational unit', evidence: ['at:Organization/Cost Center', 'ot:Organization'],
    rationale: 'Each record is about one organizational unit.', splitFrom: null, provenance: provenanceOf(ps.a), acceptance: acc('Aaron Damiano', T14(3)), confirmation: null,
  };
  const cc = m.get('at:Organization/Cost Center'), org = m.get('ot:Organization');
  return all(expect(eq(v.things, [want]), `things ${JSON.stringify(v.things)}`),
    expect(eq(org.provenance, provenanceOf(ps.a)) && org.referentClass === 'cco:ont00001180' && eq(org.acceptance, acc('Aaron Damiano', T14(2))), `ot:Organization ${JSON.stringify(org)}`),
    expect(eq(m.get('at:Organization/Name'), prev.mappings.find((x) => x.key === 'at:Organization/Name')), 'Name is not carried byte-identical'),
    expect(eq(cc.provenance, provenanceOf(ps.b)) && cc.about === 'ot:Organization' && cc.role === 'designates' && cc.iceClass === 'cco:ont00000077' && cc.relation === null &&
      eq(cc.nullEquivalents, []) && eq(cc.acceptance, acc('Aaron Damiano', T14(3))), `Cost Center ${JSON.stringify(cc)}`),
    expect(eq(v.retiredThings, [{ ...prev.things.find((t) => t.key === CCKEY), mergedInto: 'ot:Organization' }]), `retiredThings ${JSON.stringify(v.retiredThings)}`),
    expect(eq(v.open, []) && eq(v.retired, []), 'open or retired'),
    pendingOr('minimal/sdd-org-merged-known.jsonld', () => sddExact(a, 'minimal/sdd-org-merged-known.jsonld')),
    expect(b.status === 0 && same(a.stdout, b.stdout), `(b) exit ${b.status} ${b.stderr}, or another SDD`),
    refusedKey(c, 'E-ACC-UNCONFIRMED', CCKEY, out));
});

// ---------- 2026-12-14, the registrar's review of c9204a6 (SDD W-CS6-Δ105, Δ106) ----------
witness('W-CS6-Δ105 (two unresolved {key} references: the earlier key in key order, either order; (c)(d) one names a reopened known thing; control W-CS6-Δ103)', () => {
  const run = (sk, inv, dec, pairs, more, key) => { const out = tmp('never.jsonld'); return refusedKey(accept(sk, inv, dec, pairs, ...more, '--out', out), 'E-ACC-THING-ACT', key, out); };
  const NM = { key: 'th:at:Organization/Name' }, LO = { key: 'th:at:Organization/Location' }, CCK = { key: 'th:at:Organization/Cost Center' };
  const kp = knownPair(MV2SK, MV2INV, ['at:Organization/Cost Center', 'ot:Organization'], 'minimal/prompt-org-cc-known.txt', 'minimal/proposal-org-cc-new.txt', 'minimal/check-report-org-cc-new.jsonld');
  if (kp.why) return kp.why;
  return all(run(MSK, MIN, D21({ merges: [[NM, LO]] }), [TH_PAIR], [], 'th:at:Organization/Location'),
    run(MSK, MIN, D21({ merges: [[LO, NM]] }), [TH_PAIR], [], 'th:at:Organization/Location'),
    run(MV2SK, MV2INV, DEC(CC, {}, { merges: [[NM, CCK]] }), [kp.pair], ['--previous', ST], 'th:at:Organization/Cost Center'),
    run(MV2SK, MV2INV, DEC(CC, {}, { merges: [[CCK, NM]] }), [kp.pair], ['--previous', ST], 'th:at:Organization/Cost Center'));
});
witness('W-CS6-Δ106 (a known thing confirmed with no reply of its own, accepted on reply B) -> minimal/sdd-org-cc-ice-confirmed.jsonld; (b) without the confirmation: E-ACC-UNCONFIRMED', () => {
  const ps = orgIcePairs();
  if (ps.why) return ps.why;
  const B = sha(ps.b[0]);
  const CCKEY = 'th:at:Organization/Cost Center';
  const entries = [ACC('ot:Organization', 'Aaron Damiano', T14(2), B), ACC('at:Organization/Cost Center', 'Aaron Damiano', T14(3), B)];
  const a = accept(MV2SK, MV2INV, DEC(entries, {}, { confirmations: [C({ key: CCKEY }, 'Aaron Damiano', T14(0))] }), [ps.b], '--previous', ICE_PREV);
  const out = tmp('never.jsonld');
  const b = accept(MV2SK, MV2INV, DEC(entries), [ps.b], '--previous', ICE_PREV, '--out', out);
  if (a.status !== 0) return `exit ${a.status} ${a.stderr}`;
  const v = json(a.stdout), m = byKeyOf(v), prev = json(read(ICE_PREV));
  const t1 = { key: 'ot:Organization', class: 'cco:ont00001180', label: 'an organizational unit of the company', evidence: ['ot:Organization'], rationale: 'Each record is about one organizational unit.',
    splitFrom: null, provenance: provenanceOf(ps.b), acceptance: acc('Aaron Damiano', T14(2)), confirmation: null };
  const known = { ...prev.things.find((t) => t.key === CCKEY), acceptance: acc('Aaron Damiano', T14(3)), confirmation: { by: 'Aaron Damiano', at: T14(0) } };
  const cc = m.get('at:Organization/Cost Center'), org = m.get('ot:Organization');
  return all(expect(eq(v.things, [t1, known]), `things ${JSON.stringify(v.things)}`),
    expect(eq(org.provenance, provenanceOf(ps.b)) && org.referentClass === 'cco:ont00001180' && eq(org.acceptance, acc('Aaron Damiano', T14(2))), `ot:Organization ${JSON.stringify(org)}`),
    expect(eq(m.get('at:Organization/Name'), prev.mappings.find((x) => x.key === 'at:Organization/Name')), 'Name is not carried byte-identical'),
    expect(eq(cc.provenance, provenanceOf(ps.b)) && cc.about === CCKEY && cc.role === 'designates' && cc.iceClass === 'cco:ont00000077' && cc.relation === null &&
      eq(cc.nullEquivalents, []) && eq(cc.acceptance, acc('Aaron Damiano', T14(3))), `Cost Center ${JSON.stringify(cc)}`),
    expect(eq(v.open, []) && eq(v.retired, []) && eq(v.retiredThings, []), 'open, retired or retiredThings'),
    sddExact(a, 'minimal/sdd-org-cc-ice-confirmed.jsonld'),
    refusedKey(b, 'E-ACC-UNCONFIRMED', CCKEY, out));
});

// ---------- 2026-12-20, the registrar's decision round (SDD W-CS6-Δ107; Q-M8-3, option A) ----------
witness('W-CS6-Δ107 (a rejected type takes the referent that any supplied reply gives it: E-ACC-ABOUT on Name, the reject naming R_B; (b) naming R_A, the same; (c) control: Name rejected)', () => {
  const pasteB = W('minimal/proposal-things-mappings-first.txt');
  const cb = sdd('check', MSK, MPR, pasteB);
  if (cb.status !== 0) return `check of B exit ${cb.status} ${cb.stderr}`;
  const PB = [put('check-report-things-mappings-first.jsonld', cb.stdout), pasteB];
  const B = sha(PB[0]);
  const run = (orgReport, nameDecision) => DEC([
    { key: 'at:Organization/Name', decision: nameDecision, report: R_TH },
    { key: 'at:Organization/Cost Center', decision: 'accept', report: B },
    { key: 'ot:Organization', decision: 'reject', report: orgReport }]);
  const o1 = tmp('never.jsonld'), o2 = tmp('never.jsonld');
  const a = accept(MSK, MIN, run(B, 'accept'), [TH_PAIR, PB], '--out', o1);
  const b = accept(MSK, MIN, run(R_TH, 'accept'), [TH_PAIR, PB], '--out', o2);
  const c = accept(MSK, MIN, run(B, 'reject'), [TH_PAIR, PB]);
  if (c.status !== 0) return all(refusedKey(a, 'E-ACC-ABOUT', 'at:Organization/Name', o1), `(c) exit ${c.status} ${c.stderr}`);
  const v = json(c.stdout);
  const cc = v.mappings.length === 1 ? v.mappings[0] : null;
  return all(refusedKey(a, 'E-ACC-ABOUT', 'at:Organization/Name', o1), refusedKey(b, 'E-ACC-ABOUT', 'at:Organization/Name', o2),
    expect(cc !== null && cc.key === 'at:Organization/Cost Center' && eq(cc.provenance, provenanceOf(PB)), `(c) mappings ${JSON.stringify(v.mappings)}`),
    expect(eq(v.open, ['at:Organization/Name', 'ot:Organization']), `(c) open ${JSON.stringify(v.open)}`));
});

// ---------- C-S7 ----------
witness('W-CS7-Δ21 (a version-3 previous SDD: E-USAGE, R-S24\'s detail)', () => {
  const d = tmp('rr');
  return all(usageWith(sdd('rerun', F('minimal-organization-v2.json'), W('superseded/v8/minimal/sdd.jsonld'), '--out-dir', d), 'the previous SDD has sddVersion 3; this release reads only sddVersion 4'), expect(!fs.existsSync(d), 'written'));
});
witness('W-CS7-Δ22 (a column behind a shared thing changes) -> full/rerun-plan-purchase-cost.jsonld', () => {
  const ok = rerunPlanMatches(F('synthetic-it-assets-v3-purchase-cost.json'), W('full/sdd-things.jsonld'), null, 'full/rerun-plan-purchase-cost.jsonld');
  const p = json(read(W('full/rerun-plan-purchase-cost.jsonld')));
  return all(ok, expect(eq(p.changed, ['at:Hardware/Purchase Cost', 'at:Hardware/Purchase Date']), JSON.stringify(p.changed)));
});
witness('W-CS7-Δ23 / W-JS6 step 5 (a contract\'s column behind a thing changes) -> nsc/rerun-plan-maintainer.jsonld', () =>
  rerunPlanMatches(NSC('teams-maintainer.contract.json'), W('nsc/sdd-things.jsonld'), 'nsc/inventory-maintainer.jsonld', 'nsc/rerun-plan-maintainer.jsonld'));
witness('W-CS7-Δ24 (the columns behind a thing removed) -> full/inventory-v4.jsonld, full/rerun-plan-purchase-removed.jsonld', () =>
  rerunPlanMatches(F('synthetic-it-assets-v4-purchase-removed.json'), W('full/sdd-things.jsonld'), 'full/inventory-v4.jsonld', 'full/rerun-plan-purchase-removed.jsonld'));
witness('W-CS7-Δ25 (one of them removed) -> full/inventory-v5.jsonld, full/rerun-plan-cost-removed.jsonld', () =>
  rerunPlanMatches(F('synthetic-it-assets-v5-cost-removed.json'), W('full/sdd-things.jsonld'), 'full/inventory-v5.jsonld', 'full/rerun-plan-cost-removed.jsonld'));
witness('W-CS7-Δ26 (a version-4 SDD in the context of version 3: E-USAGE, R-S16\'s detail)', () => {
  const t = read(W('minimal/sdd.jsonld')).toString('utf8').split('/context/sdd-v3.jsonld').join('/context/sdd-v2.jsonld');
  const d = tmp('rr');
  return all(usageWith(sdd('rerun', F('minimal-organization-v2.json'), put('sdd-ctx2.jsonld', t), '--out-dir', d),
    'the file was made by an earlier release (context sdd-v2.jsonld); this release reads SDDs only in context sdd-v3.jsonld'), expect(!fs.existsSync(d), 'written'));
});

witness('W-CS7-Δ27 (an attribute relation whose owning type has no mapping, at carry: changed; C-S6 alike; control)', () => {
  const r = accept(MSK, MIN, REJ2_CC({ relations: { 'at:Organization/Cost Center': 'bfo:BFO_0000178' } }), [TH_PAIR]);
  if (r.status !== 0) return `sdd-cc-only: exit ${r.status} ${r.stderr}`;
  const ccOnly = r.stdout.toString('utf8').replace(AT_RE, `"at": "${WITNESS_AT}"`);
  if (ccOnly.split('"bfo:BFO_0000178"').length !== 2) return 'sdd-cc-only does not hold bfo:BFO_0000178 once';
  const ONLY = W('minimal/sdd-cc-only.jsonld'), PREC = W('minimal/sdd-cc-precedes.jsonld');
  if (!same(Buffer.from(ccOnly), read(ONLY))) return 'C-S6 (Cost Center alone, bfo:BFO_0000178) differs from minimal/sdd-cc-only.jsonld (at the witness time)';
  const plan = (prev) => { const { r: rr, d } = rerun(F('minimal-organization.json'), prev); return rr.status === 0 ? json(read(path.join(d, 'rerun-plan.jsonld'))) : { why: rr.stderr }; };
  const p = plan(PREC), c = plan(ONLY);
  const a = accept(MSK, MIN, DEC([]), [TH_PAIR], '--previous', PREC);
  if (a.status !== 0) return `C-S6 exit ${a.status} ${a.stderr}`;
  const v = json(a.stdout);
  return all(expect(eq(p.unchanged, []) && eq(p.changed, ['at:Organization/Cost Center']) && eq(p.added, ['at:Organization/Name', 'ot:Organization']) && eq(p.removed, []), `plan ${JSON.stringify(p)}`),
    expect(eq(c.unchanged, ['at:Organization/Cost Center']) && eq(c.added, ['at:Organization/Name', 'ot:Organization']), `control plan ${JSON.stringify(c)}`),
    expect(eq(v.mappings, []) && eq(v.things, []) && eq(v.retired, []) && eq(v.retiredThings, []) && eq(v.open, ['at:Organization/Cost Center', 'at:Organization/Name', 'ot:Organization']), `C-S6 ${JSON.stringify({ things: v.things, open: v.open })}`),
    issuedOr('minimal/sdd-cc-precedes.jsonld', () => expect(same(Buffer.from(ccOnly.replace('"bfo:BFO_0000178"', '"bfo:BFO_0000063"')), read(W('minimal/sdd-cc-precedes.jsonld'))), 'differs from minimal/sdd-cc-precedes.jsonld')));
});

fs.rmSync(TMP, { recursive: true, force: true });
let fails = 0;
for (const { id, ok, why } of results) {
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${ok ? '' : '  -- ' + why}`);
}
console.log(`\n${results.length - fails}/${results.length} passed`);
if (PENDING.size) console.log(`not yet issued (compared byte for byte once present): ${[...PENDING].sort().join(', ')}`);
process.exitCode = fails ? 1 : 0;
