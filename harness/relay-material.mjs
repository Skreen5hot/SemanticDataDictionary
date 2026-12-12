// SDD-operator v0.10 (prop-009), CV-O3 and CV-O4: the review details a page exports (`sdd-review-{session}.json`,
// format `sdd-relay-material/2`), judged by the spec's words only, for H-O1 (single-file page) and H-O3 (project mode).
// Written from spec/sdd-operator.md and harness/UI-CONTRACT.md; it shares no code with the page.
//
// CV-O3: "the session's review details (format `sdd-relay-material/2`: the prompts, the replies, the check reports and,
// new, `acts`, every act in order with its arguments, name and time)". The spec fixes the member names `format`,
// `prompts`, `replies`, `checkReports` and `acts`, not the shape inside them. Reading (recorded): a prompt or reply is
// found as a string anywhere under its member; a check report as an object equal to the expected report or as its
// bytes; an act as an element of `acts` holding, among its strings, the act's kind (case-insensitive substring), the key,
// a time (ISO-8601 UTC within the session) and, where the scene names one, the name.
import { readFileSync } from 'node:fs';

const strs = (v) => { const o = []; const w = (y) => { if (typeof y === 'string') o.push(y); else if (Array.isArray(y)) y.forEach(w); else if (y && typeof y === 'object') Object.values(y).forEach(w); }; w(v); return o; };
const has = (v, pred) => { if (pred(v)) return true; if (Array.isArray(v)) return v.some((y) => has(y, pred)); if (v && typeof v === 'object') return Object.values(v).some((y) => has(y, pred)); return false; };

// v1.0 (CV-O3, 2026-12-12): format `sdd-relay-material/3`, "version 2's members, with the Confirm assessed, Merge, Split
// and Relation acts in `acts`"; a version-3 SDD's review details exported in a project stay `sdd-relay-material/2`
// (W-PRJ-Δ10). `want.format` names the one expected (default /3). An act's key may be an array (every string must be
// among the act's strings, e.g. a merge "naming t1 and t2 by report and id") or null (not checked); `at`, when given, is
// the time the SDD records for it (compared to the second).
/** `dl` {name, bytes}; `want` {format?, prompt, paste, report (path), t0 (ms), acts: [[kind, key|keys|null, name|null, at?], ...] in order}. */
export function exportJudged(dl, want) {
  if (!/^sdd-review-.+\.json$/.test(dl.name)) return `export download name ${dl.name} (want sdd-review-{session}.json)`;
  let x; try { x = JSON.parse(dl.bytes.toString('utf8')); } catch { return 'the export is not JSON'; }
  if (!x || typeof x !== 'object' || Array.isArray(x)) return 'the export is not a JSON object';
  const fmt = want.format || 'sdd-relay-material/3';
  if (x.format !== fmt) return `export format ${JSON.stringify(x.format)}, want "${fmt}"`;
  const repText = want.report ? readFileSync(want.report, 'utf8') : null, rep = repText && JSON.stringify(JSON.parse(repText));
  if (want.prompt != null && !has(x.prompts, (v) => v === want.prompt)) return 'the export prompts do not hold the prompt text';
  if (want.paste != null && !has(x.replies, (v) => v === want.paste)) return 'the export replies do not hold the pasted text';
  if (repText && !has(x.checkReports, (v) => v === repText || (v && typeof v === 'object' && !Array.isArray(v) && JSON.stringify(v) === rep))) return 'the export checkReports do not hold the check report';
  const acts = Array.isArray(x.acts) ? x.acts : null; if (!acts) return `the export has no acts array: members ${JSON.stringify(Object.keys(x))}`;
  const inSession = (a) => strs(a).some((t) => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/.test(t) && Date.parse(t) >= want.t0 - 5000 && Date.parse(t) <= Date.now() + 5000);
  let from = 0;
  for (const [kind, key0, name, at] of want.acts) {
    const keys = key0 == null ? [] : [].concat(key0), key = keys.join(' and ') || '(any key)';
    const i = acts.findIndex((a, j) => j >= from && strs(a).some((t) => t.toLowerCase().includes(kind)) && keys.every((k) => strs(a).includes(k)) && (!name || strs(a).includes(name)));
    if (i < 0) return `acts: no ${kind} act on ${key} at or after position ${from} (in order): ${JSON.stringify(acts).slice(0, 500)}`;
    if (!inSession(acts[i])) return `acts: the ${kind} act on ${key} has no time within the session: ${JSON.stringify(acts[i])}`;
    if (at && !strs(acts[i]).some((t) => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/.test(t) && t.slice(0, 19) === at.slice(0, 19))) return `acts: the ${kind} act on ${key} does not carry the time the SDD records, ${at}: ${JSON.stringify(acts[i])}`;
    from = i + 1;
  }
  return true;
}
