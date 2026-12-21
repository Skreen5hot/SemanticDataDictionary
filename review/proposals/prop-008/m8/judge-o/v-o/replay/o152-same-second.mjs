// Task O (the judge, Claude, an agent, at the orchestrator's direction for Aaron Damiano, registrar): V-O m8-o-a session
// 152 failed in the n = 300 run but passes when replayed, because in the run the Reject of
// at:…/ip-address-12 (step 13) fell in the same second as step 12's Reject thing, and in the replay it fell in the next
// second. Step 12's Reject thing cleared that item's carried accept by (c) (its act: clearDecision). This script takes the
// replay's export, moves step 13's act into step 12's second, and applies the Reject-thing grouping of
// harness/props/v-o10.mjs (actsAgree, the `e.group` branch, copied) before and after the Task O fix.
// Usage: node o152-same-second.mjs rec/session-152-acts.json
import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const kindOf = (a) => a.act; const strsOf = (a) => Object.values(a).flat().filter((x) => typeof x === 'string');
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const inWindow = (a, t0, t1) => strsOf(a).some((x) => ISO.test(x) && Math.floor(Date.parse(x) / 1000) >= Math.floor(Date.parse(t0) / 1000) && Math.floor(Date.parse(x) / 1000) <= Math.floor(Date.parse(t1) / 1000));
const p12 = j.performed.find((p) => p.step === 12 && p.kind === 'rejectThing'), p13 = j.performed.find((p) => p.step === 13);
const IP = p13.extra.key, sec = p12.t0.slice(0, 19) + 'Z';
const acts = j.acts.map((a) => (a.act === 'decide' && a.key === IP && a.at === p13.t0.slice(0, 19).replace(/\d\d$/, (s) => String(Number(s) + 1).padStart(2, '0')) + 'Z' ? { ...a, at: sec } : a));
const moved = acts.find((a) => a.act === 'decide' && a.key === IP);
console.log(`step 13's act moved to ${moved.at} (step 12's window ${p12.t0} to ${p12.t1})`);
// the decisions after step 12: every item of its scope rejected by Aaron Damiano; ip-address-12's carried accept cleared (open)
const ch = [...p12.extra.items, ...p12.extra.scopeC], after = Object.fromEntries([...p12.extra.items.map((k) => [k, 'Rejected by Aaron Damiano']), [IP, '']]);
for (const fixed of [false, true]) {
  let i = acts.findIndex((a) => a.at === sec && a.by === p12.by && ch.includes(a.key) && ((a.act === 'decide' && a.decision === 'reject') || a.act === 'clearDecision')); const reach = new Set(ch), chSet = new Set(ch), taken = new Set(); let lastRejKey = null; const got = [];
  const isRecon = (a) => /^reconsider$/i.test(kindOf(a)) || (/^clearDecision$/i.test(kindOf(a)) && p12.extra.scopeC.includes(a.key));
  const isRej = (a) => /^decide$/i.test(kindOf(a)) && strsOf(a).includes('reject') && strsOf(a).some((z) => reach.has(z) && !taken.has(z) && (fixed ? (chSet.has(z) ? after[z] === `Rejected by ${p12.by}` : (a.by === p12.by && (lastRejKey === null || lastRejKey < z))) : (chSet.has(z) || (a.by === p12.by && (lastRejKey === null || lastRejKey < z)))));
  while (i < acts.length && (isRecon(acts[i]) || isRej(acts[i])) && strsOf(acts[i]).some((z) => reach.has(z)) && inWindow(acts[i], p12.t0, p12.t1)) { if (!isRecon(acts[i])) strsOf(acts[i]).filter((z) => reach.has(z)).forEach((z) => { taken.add(z); lastRejKey = z; }); got.push(acts[i++]); }
  const next = acts[i];
  console.log(`${fixed ? 'after the Task O fix' : 'harness as the run ran it'}: step 12 took ${got.length} act(s), the last ${JSON.stringify(`${got.at(-1).act} ${got.at(-1).key}`)}; the next act, step 13's in place, is ${JSON.stringify(`${next.act} ${next.key ?? ''}`)} (want decide ${IP})`);
}
