// Judge (Task H): the judge's model on act 026 of a kept V-S9 g3/17 case, beside the CLI (a black box).
// usage: node model-on-026.mjs <kept case dir>
import { readFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { join, resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const AM = await import('file:///' + ROOT + '/tools/lib/accept-model.mjs'); const T = await import('file:///' + ROOT + '/tools/lib/things-spec.mjs');
const dir = process.argv[2]; const p = (f) => join(dir, f); const rd = (f) => readFileSync(p(f)); const rj = (f) => JSON.parse(rd(f).toString('utf8')); const sha = (b) => createHash('sha256').update(b).digest('hex');
const answer = (txt) => { try { return JSON.parse(txt.trim()); } catch { const m = [...txt.matchAll(/```json\n([\s\S]*?)```/g)]; return JSON.parse(m[0][1]); } };
const dec = rj('026-decisions.json');
console.log('splits', JSON.stringify(dec.splits.map((s) => s.attributes)));
const model = AM.modelAccept({ skeleton: rj('015-sk.jsonld'), slots: T.nscSlots(rj('013-contract.json')), prev: rj('023-sdd.jsonld'), prevSha: sha(rd('023-sdd.jsonld')), known: rj('012-sdd.jsonld'), knownSha: sha(rd('012-sdd.jsonld')),
  reports: [{ rep: rj('019-report.jsonld'), sha: sha(rd('019-report.jsonld')), paste: { sha: sha(rd('018-paste.txt')), obj: answer(rd('018-paste.txt').toString('utf8')) } }], dec, skeletonSha: sha(rd('015-sk.jsonld')), sameSource: true });
console.log('model', JSON.stringify(model.refusal));
const r = spawnSync(process.execPath, [join(ROOT, 'src/cli/sdd.mjs'), 'accept', p('015-sk.jsonld'), p('014-rerun/inventory.jsonld'), p('026-decisions.json'), '--checked', p('019-report.jsonld'), p('018-paste.txt'), '--previous', p('023-sdd.jsonld'), '--known', p('012-sdd.jsonld'), '--out', join(dir, 'h-out.jsonld')], { encoding: 'utf8' });
console.log('CLI exit', r.status, r.stderr.trim());
