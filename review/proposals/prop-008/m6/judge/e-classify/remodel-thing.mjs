// Judge's reproduction script (Task D, D6.3; copied for Task E with ROOT the Task E worktree): usage: node remodel-thing.mjs <kept case dir> <accept op index|all> [thing key]
// re-run the judge's accept model on a kept V-S case's accept op; print the refusal and the thing records
import { readFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { join } from 'node:path';
const ROOT = 'C:/Users/aaron/sdd-wt/m6judge2';
const AM = await import('file:///' + ROOT + '/tools/lib/accept-model.mjs'); const T = await import('file:///' + ROOT + '/tools/lib/things-spec.mjs');
const [dir, opIdx, key0] = process.argv.slice(2); let key = key0;
const ops = JSON.parse(readFileSync(join(dir, 'ops.json'), 'utf8')).filter((x) => x.argv[0] === 'accept');
for (let oi = 0; oi < ops.length; oi++) { if (opIdx !== 'all' && oi !== Number(opIdx)) continue; const op = ops[oi]; const BS = String.fromCharCode(92); const P = (s) => s.split('<case>' + BS).join(dir + '/').split(BS).join('/');
const rd = (p) => readFileSync(P(p)); const rj = (p) => JSON.parse(rd(p).toString('utf8')); const sha = (b) => createHash('sha256').update(b).digest('hex');
const a = op.argv; const K = a[1], I = a[2], D = a[3]; const reports = []; let prev = null, prevPath = null, out = null;
const answer = (txt) => { try { return JSON.parse(txt.trim()); } catch { const m = [...txt.matchAll(/```json\n([\s\S]*?)```/g)]; return JSON.parse(m[0][1]); } };
for (let i = 4; i < a.length; i++) { if (a[i] === '--checked') { const R = a[++i], PP = a[++i]; reports.push({ rep: rj(R), sha: sha(rd(R)), paste: { sha: sha(rd(PP)), obj: answer(rd(PP).toString('utf8')) } }); } else if (a[i] === '--previous') { prevPath = a[++i]; prev = rj(prevPath); } else if (a[i] === '--out') out = a[++i]; }
const inv = rj(I); const sk = rj(K); const dec = rj(D);
const isNsc = !!inv.contractId || !inv.objectTypes;
const model = AM.modelAccept({ skeleton: sk, slots: isNsc ? T.nscSlots(inv) : T.jiraSlots(inv), prev, prevSha: prevPath ? sha(rd(prevPath)) : null, reports, dec, skeletonSha: sha(rd(K)), sameSource: true });
const differs = (op.exit === 0) !== !model.refusal; if (opIdx === 'all' && !differs) continue; console.log('op', oi, 'exit', op.exit, 'model', JSON.stringify(model.refusal), 'ambiguous', model.ambiguous); if (!key0 && model.refusal) key = model.refusal.key;
if (key) {
  console.log('prev thing', JSON.stringify((prev?.things || []).find((t) => t.key === key)));
  console.log('prev retired', JSON.stringify((prev?.retiredThings || []).find((t) => t.key === key)));
  try { const o = rj(out); console.log('out thing', JSON.stringify((o.things || []).find((t) => t.key === key))); console.log('out retired', JSON.stringify((o.retiredThings || []).find((t) => t.key === key))); console.log('out mappings about it', JSON.stringify((o.mappings || []).filter((m) => m.about === key || m.key === key).map((m) => m.key))); } catch (e) { console.log('no out', e.message); }
  console.log('pre', JSON.stringify(model.preMerge?.find((x) => x.key === key)));
  const pre = model.preMerge?.find((x) => x.key === key);
  if (pre?.ref?.report) { const r = reports.find((x) => x.sha === pre.ref.report); const ms = r.paste.obj.mappings.filter((m) => m.referent === pre.ref.id || m.about === pre.ref.id);
    console.log('mappings of its report naming', pre.ref.id, JSON.stringify(ms.map((m) => { const d = (dec.decisions || []).find((x) => x.key === m.key); return [m.key, 'referent' in m ? 'referent' : 'about', d?.decision ?? null, d?.report ? d.report.slice(0, 8) : null]; }))); }
  const named = []; for (const d of dec.decisions || []) for (const r of reports) { const m = r.paste.obj.mappings.find((mm) => mm.key === d.key); if (m && (m.about === key || m.referent === key)) named.push({ d, r: r.sha.slice(0, 8), round: r.rep.round }); }
  console.log('decisions naming it', JSON.stringify(named));
  console.log('merges', JSON.stringify(dec.merges || []).slice(0, 800)); console.log('splits', JSON.stringify(dec.splits || []).slice(0, 800)); console.log('confirmations', JSON.stringify(dec.confirmations || []).slice(0, 1500));
}
}
