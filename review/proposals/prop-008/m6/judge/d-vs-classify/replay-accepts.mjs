// Judge's reproduction script (Task D, D6.3): usage: node replay-accepts.mjs <kept case dir>  (env ALL=1: every disagreement; SK, CONTRACT: an NSC case's skeleton and contract)
// For a kept V-S case: replay each accept op on the CLI (black box), run the judge's model on the same inputs, and print
// the acts where the refusal code or key differ, with the failing keys the model sees for that code.
import { readFileSync, mkdtempSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { join } from 'node:path'; import { tmpdir } from 'node:os';
const ROOT = 'C:/Users/aaron/sdd-wt/m6judge';
const AM = await import('file:///' + ROOT + '/tools/lib/accept-model.mjs'); const T = await import('file:///' + ROOT + '/tools/lib/things-spec.mjs');
const { sdd, stderrCode } = await import('file:///' + ROOT + '/harness/props/run.mjs');
const [dir] = process.argv.slice(2);
const BS = String.fromCharCode(92); const P = (s) => s.split('<case>' + BS).join(dir + '/').split(BS).join('/');
const rd = (p) => readFileSync(P(p)); const rj = (p) => JSON.parse(rd(p).toString('utf8')); const sha = (b) => createHash('sha256').update(b).digest('hex');
const answer = (txt) => { try { return JSON.parse(txt.trim()); } catch { const m = [...txt.matchAll(/```json\n([\s\S]*?)```/g)]; return JSON.parse(m[0][1]); } };
const ops = JSON.parse(readFileSync(join(dir, 'ops.json'), 'utf8')).filter((x) => x.argv[0] === 'accept');
const tmp = mkdtempSync(join(tmpdir(), 'ko-'));
for (let oi = 0; oi < ops.length; oi++) {
  const a = ops[oi].argv; const K = a[1], I = a[2], D = a[3]; const reports = []; let prev = null, prevPath = null, known = null, knownPath = null;
  const args = a.map((x) => (x.startsWith('<case>') ? P(x) : x)); const oix = args.indexOf('--out'); args[oix + 1] = join(tmp, `o${oi}.jsonld`);
  for (let i = 4; i < a.length; i++) { if (a[i] === '--checked') { const R = a[++i], PP = a[++i]; reports.push({ rep: rj(R), sha: sha(rd(R)), paste: { sha: sha(rd(PP)), obj: answer(rd(PP).toString('utf8')) } }); } else if (a[i] === '--previous') { prevPath = a[++i]; prev = rj(prevPath); } else if (a[i] === '--known') { knownPath = a[++i]; known = rj(knownPath); } else if (a[i] === '--out') i++; }
  let inv, sk, dec; try { inv = rj(I); sk = rj(K); dec = rj(D); } catch { continue; }
  let isNsc = !inv.objectTypes; if (process.env.CONTRACT) isNsc = true; if (process.env.SK && !K.includes(process.env.SK)) continue; if (process.env.CONTRACT) inv = JSON.parse(readFileSync(join(dir, process.env.CONTRACT), 'utf8'));
  let model; try { model = AM.modelAccept({ skeleton: sk, slots: isNsc ? T.nscSlots(inv) : T.jiraSlots(inv), prev, prevSha: prevPath ? sha(rd(prevPath)) : null, known, knownSha: knownPath ? sha(rd(knownPath)) : null, reports, dec, skeletonSha: sha(rd(K)), sameSource: isNsc ? prev?.source?.contractId === inv.contractId : true }); } catch (e) { console.log('op', oi, 'model threw', e.message); continue; }
  const r = await sdd(args.slice(1).length ? args : args); const e = stderrCode(r);
  const w = model.refusal;
  if (process.env.ALL && ((!w) !== (r.code === 0) || (w && e && w.code !== e.code))) { console.log(`op ${oi}: CLI exit ${r.code} ${r.stderr.slice(0, 400)}; model ${JSON.stringify(w)} ambiguous ${JSON.stringify(model.ambiguous)}`); console.log('   merges', JSON.stringify(dec.merges || []).slice(0, 700)); console.log('   splits', JSON.stringify(dec.splits || []).slice(0, 500)); console.log('   confirmations', JSON.stringify(dec.confirmations || []).slice(0, 700)); console.log('   preMerge', JSON.stringify((model.preMerge || []).map((x) => [x.key, x.ref, x.origin, x.referent])).slice(0, 1200)); console.log('   prev things', JSON.stringify((prev?.things || []).map((t) => t.key)), 'prev retired', JSON.stringify((prev?.retiredThings || []).map((t) => t.key + '>' + t.mergedInto))); continue; }
  if (!w || !e || w.code !== e.code || w.key === e.key) continue;
  console.log(`op ${oi}: code ${w.code}; CLI key ${JSON.stringify(e.key)}; model key ${JSON.stringify(w.key)}; ambiguous ${JSON.stringify(model.ambiguous)}`);
  // the entries behind an E-ACC-UNCOVERED: each decision whose report does not cover its key, in decisions order
  if (w.code === 'E-ACC-UNCOVERED') {
    const unc = (dec.decisions || []).map((d, i) => ({ i, key: d.key, report: d.report ? d.report.slice(0, 8) : null, decision: d.decision })).filter((d) => { const ent = dec.decisions[d.i]; if (typeof ent.report === 'string') { const rr = reports.find((x) => x.sha === ent.report); return !(rr && rr.paste.obj.mappings.some((m) => m.key === ent.key)); } return !reports.some((rr) => rr.paste.obj.mappings.some((m) => m.key === ent.key)); });
    console.log('   uncovered entries in decisions order:', JSON.stringify(unc.slice(0, 6)));
    console.log('   CLI names the first in decisions order:', unc[0]?.key === e.key, '; model names the first in key order:', [...unc].map((x) => x.key).sort(T.jsOrder)[0] === w.key);
  } else console.log('   CLI message:', e.message);
}
