// Task M (the judge, Claude, an agent): CI 135afc1 V-O session 58 does not reproduce locally, because locally the two
// Reject thing actions (step 24 by Dana Reviewer, which changes nothing, and step 28 by Aaron Damiano) are three seconds
// apart; in CI they fell in one second (14:27:55). This script takes the local recording's export and windows, moves step
// 28's five acts and its window into step 24's second, and applies the Reject-thing grouping of harness/props/v-o10.mjs
// (actsAgree, the `e.group` branch, copied) before and after the Task M fix. Usage: node m58-same-second.mjs rec/session-58-acts.json
import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const kindOf = (a) => a.act; const strsOf = (a) => Object.values(a).flat().filter((x) => typeof x === 'string');
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const inWindow = (a, t0, t1) => strsOf(a).some((x) => ISO.test(x) && Math.floor(Date.parse(x) / 1000) >= Math.floor(t0 / 1000) && Math.floor(Date.parse(x) / 1000) <= Math.floor(t1 / 1000));
const rt = j.performed.filter((p) => p.kind === 'rejectThing');
const p24 = rt.find((p) => p.step === 24), p28 = rt.find((p) => p.step === 28);
const items = p28.extra.items;
const sec = p24.t0.slice(0, 19) + 'Z'; const ms = Date.parse(p24.t0);
const acts = j.acts.map((a) => (a.by === 'Aaron Damiano' && a.act === 'decide' && items.includes(a.key) && a.at === p28.t0.slice(0, 19) + 'Z' ? { ...a, at: sec } : a));
const W = { 24: [ms, ms + 150], 28: [ms + 600, ms + 700] }; // step 28 in the same second, after step 24
// step 24 changed nothing (every item already "Rejected by Dana Reviewer"); step 28 changed all five to "Rejected by Aaron Damiano"
const P = [{ step: 24, by: 'Dana Reviewer', ch: [], reach: items }, { step: 28, by: 'Aaron Damiano', ch: items, reach: items }];
for (const fixed of [false, true]) {
  let i = acts.findIndex((a) => a.by === 'Aaron Damiano' && items.includes(a.key)); const out = [];
  for (const p of P) { const reach = new Set(p.reach), chSet = new Set(p.ch), taken = new Set(); let lastRejKey = null; const got = [];
    const isRej = (a) => /^decide$/i.test(kindOf(a)) && strsOf(a).includes('reject') && strsOf(a).some((z) => reach.has(z) && !taken.has(z) && (fixed ? (chSet.has(z) || (a.by === p.by && (lastRejKey === null || lastRejKey < z))) : (chSet.has(z) || lastRejKey === null || lastRejKey < z)));
    while (i < acts.length && isRej(acts[i]) && inWindow(acts[i], ...W[p.step])) { strsOf(acts[i]).filter((z) => reach.has(z)).forEach((z) => { taken.add(z); lastRejKey = z; }); got.push(acts[i++]); }
    const missR = p.ch.filter((k) => !got.some((a) => a.key === k));
    out.push(`step ${p.step} (${p.by}): took ${got.length} act(s) ${JSON.stringify(got.map((a) => `${a.key} by ${a.by}`))}; missing ${JSON.stringify(missR)}`); }
  console.log(`${fixed ? 'after the Task M fix' : 'harness as CI ran it'}:\n  ${out.join('\n  ')}`);
}
