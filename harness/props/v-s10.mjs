// V-S10: Agent classification (SDD-service v1.0 §7). Written by the judge (an agent) from spec/sdd-service.md v1.0 (R-S8
// with its Agent rule, R-S17 R6, R-S35 as restated on the registrar's review of `758f7cb`, R-S42) and the bundled term
// list; the CLI is run as a black box.
//
// The domain is every permitted object property × every pair of permitted classes (v1.0: 265 × 1,421² ≈ 535 million
// triples; v1.1, the CCO 2.2 term list: 177 × 1,436² ≈ 365 million).
// R-S8 judges a relation side by side, so a triple's judgment is a function of its two side statuses (pass, Agent case
// only, error): pass when both pass, E-CHK-RANGE when either has an error, else W-CHK-RANGE-AGENT. The oracle is therefore
// exhaustive over the full domain by computing every (property, class, side) status (properties × classes × 2), twice, by two
// implementations that share no code (tools/lib/things-spec.mjs rs8, and `side` below over IRIs), which must agree on
// every one. The CLI is judged on a seeded sample of ≥ 100,000 triples (C-S4), which includes every property naming Agent
// in its domain or range with every class under material entity on its Agent side; R-S35 (C-S6) and R-S17's R6 (C-S7)
// are judged on the same triples.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { Rng } from './rng.mjs';
import { sdd, stderrCode, brief, ROOT } from './run.mjs';
import { sha, canon, rd, rj, wr, mkdirp, Prop } from './common.mjs';
import * as T from '../../tools/lib/things-spec.mjs';
import * as AM from '../../tools/lib/accept-model.mjs';

const TL = JSON.parse(readFileSync(join(ROOT, 'ontology/term-list.json'), 'utf8'));
const CLASSES = TL.terms.filter((t) => t.permitted && t.kind === 'class').map((t) => t.curie).sort();
const PROPS = TL.terms.filter((t) => t.permitted && t.kind === 'object_property').sort((a, b) => (a.curie < b.curie ? -1 : 1));
// V-S10's list of the properties naming Agent in their domain or range (v1.1, on the CCO 2.2 term list: 18; v1.0: 8),
// and R-S42's group (c) (v1.1: 5; v1.0: 104), as the spec states them; the oracle checks both against the term list.
const AGENT_PROPS = ['cco:ont00001787', 'cco:ont00001813', 'cco:ont00001830', 'cco:ont00001833', 'cco:ont00001844', 'cco:ont00001852', 'cco:ont00001866', 'cco:ont00001889', 'cco:ont00001895', 'cco:ont00001922', 'cco:ont00001925', 'cco:ont00001939', 'cco:ont00001949', 'cco:ont00001954', 'cco:ont00001977', 'cco:ont00001978', 'cco:ont00001984', 'cco:ont00001993'];
const GROUP_C = ['bfo:BFO_0000066', 'bfo:BFO_0000124', 'bfo:BFO_0000171', 'bfo:BFO_0000183', 'cco:ont00001857'];

// ---- oracle 2: over IRIs, ancestors by breadth-first search (no code shared with things-spec.mjs)
const IRI = new Map(TL.terms.map((t) => [t.curie, t.iri ?? null]));
const byIri = new Map(TL.terms.filter((t) => t.iri).map((t) => [t.iri, t]));
const expand = (curie) => { const [p, l] = curie.split(':'); return TL.prefixes[p] + l; };
const ancIri = new Map();
function ancestorsIri(iri) {
  if (ancIri.has(iri)) return ancIri.get(iri);
  const seen = new Set(), queue = [...(byIri.get(iri)?.superclasses || [])];
  while (queue.length) { const x = queue.shift(); if (seen.has(x)) continue; seen.add(x); queue.push(...(byIri.get(x)?.superclasses || [])); }
  // with the term list's `bfo_ancestors` of the class and of every ancestor (ADR-009; judge's M5 fix: see things-spec)
  for (const x of [iri, ...seen]) for (const b of byIri.get(x)?.bfo_ancestors || []) seen.add(b);
  ancIri.set(iri, seen); return seen;
}
const under = (iri, of) => iri === of || ancestorsIri(iri).has(of);
const AGENT_IRI = expand('cco:ont00001017'), MATERIAL_IRI = expand('bfo:BFO_0000040');
// The status of one side: 'pass' | 'agent' (every failure an Agent case) | 'error'.
function side(prop, cls, which) {
  const g = expand(cls), named = (which === 'domain' ? prop.domain : prop.range) || [];
  let fail = false, nonAgent = false;
  for (const r of named) {
    if (under(g, r)) continue;
    fail = true;
    const agent = (under(r, AGENT_IRI) && under(g, MATERIAL_IRI)) || (under(g, AGENT_IRI) && under(r, MATERIAL_IRI));
    if (!agent) nonAgent = true;
  }
  return !fail ? 'pass' : nonAgent ? 'error' : 'agent';
}
const combine = (d, r) => (d === 'error' || r === 'error' ? 'error' : d === 'agent' || r === 'agent' ? 'agent' : 'pass');
// oracle 1 (things-spec rs8) for one side
const side1 = (curie, cls, which) => { const v = which === 'domain' ? T.rs8(curie, cls, null) : T.rs8(curie, null, cls); return v.verdict === 'pass' ? 'pass' : v.verdict; };
const verdict = (p, a, b) => combine(side(p, a, 'domain'), side(p, b, 'range'));

export async function VS10(results, ctx) {
  const { N, TAG, caseDir, netlogFor, netguardClause, finish, log } = ctx;
  const P = new Prop('V-S10', 'R-S8\'s judgment of (relation, domain-side class, range-side class) triples is pass, W-CHK-RANGE-AGENT or E-CHK-RANGE exactly as R-S8\'s failure set and Agent cases give it (independent oracle from the term list); C-S4, R-S17\'s R6 and R-S35 agree with it; R-S42\'s three candidate groups partition the permitted object properties that admit the pair, group (c) exactly the 104 properties with neither domain nor range. Every permitted object property × every pair of permitted classes, exhaustive if the run allows, else a seeded sample of ≥ 100,000 triples including every Agent property with every class under material entity.');
  const nl = netlogFor('V-S10');
  // ---- 1. the oracle, exhaustive over the domain by side statuses, two implementations
  {
    const c = P.begin(`${TAG}/V-S10/oracle`); let n = 0, disagree = [];
    const tally = { domain: { pass: 0, agent: 0, error: 0 }, range: { pass: 0, agent: 0, error: 0 } };
    for (const p of PROPS) for (const cls of CLASSES) for (const w of ['domain', 'range']) {
      const a = side(p, cls, w), b = side1(p.curie, cls, w); n++; tally[w][a]++;
      if (a !== b && disagree.length < 20) disagree.push(`${p.curie} ${w} ${cls}: ${a} vs ${b}`);
    }
    P.check(c, 'two independent oracles agree on every (property, class, side) status, hence on every triple of the domain (every property × every pair of classes)', disagree.length ? disagree.join(' | ') : true);
    // R-S42's groups, for every pair (a, b): (a) admitted, naming a domain or range, with no Agent case; (b) admitted only
    // by Agent cases; (c) neither domain nor range. Their union is the admitted set and they are disjoint.
    const noDR = PROPS.filter((p) => !(p.domain || []).length && !(p.range || []).length);
    P.check(c, 'group (c), the properties with neither domain nor range, holds exactly the 5 R-S42 names on the bundled term list (v1.1)', JSON.stringify(noDR.map((p) => p.curie)) === JSON.stringify(GROUP_C) ? true : `${noDR.length}: ${noDR.map((p) => p.curie).join(' ')}`);
    const namingAgent = PROPS.filter((p) => [...(p.domain || []), ...(p.range || [])].some((i) => under(i, AGENT_IRI))).map((p) => p.curie);
    P.check(c, 'the properties naming Agent in their domain or range are exactly the 18 V-S10 lists (v1.1)', JSON.stringify(namingAgent) === JSON.stringify(AGENT_PROPS) ? true : `${namingAgent.length}: ${namingAgent.join(' ')}`);
    // Partition over every pair: a property with neither domain nor range passes both sides for every class (so it is in
    // (c) and never in (a) or (b)); every other admitted property is in exactly one of (a) and (b) by its verdict.
    const cBad = []; for (const p of noDR) for (const cls of CLASSES) for (const w of ['domain', 'range']) if (side(p, cls, w) !== 'pass') cBad.push(`${p.curie} ${w} ${cls}`);
    P.check(c, 'every group-(c) property is admitted for every pair, so (a), (b) and (c) partition the admitted properties of every pair (R-S42)', cBad.length ? cBad.slice(0, 5).join(' | ') : true);
    P.extra.oracle = { statuses: n, triples: PROPS.length * CLASSES.length * CLASSES.length, tally };
    P.end(c);
  }
  // ---- 2. the CLI on a seeded sample: C-S4, then R-S35 (C-S6) and R6 (C-S7) on the same triples
  const MATERIAL = CLASSES.filter((cls) => under(expand(cls), MATERIAL_IRI));
  const K = 40, R = 160, nRuns = Math.max(1, Math.ceil(N(16)));
  const per = { cs4: 0, cs4Agree: 0, rs35Written: 0, rs35Refusals: 0, r6: 0, verdicts: { pass: 0, agent: 0, error: 0 } };
  const agentCover = new Map(AGENT_PROPS.map((p) => [p, new Set()]));
  const runs = Array.from({ length: nRuns }, (_, k) => k);
  await ctx.pool(runs, 2, async (k) => {
    const seed = `${TAG}/V-S10/${k}`, c = P.begin(seed); c.dir = caseDir('V-S10', k); const rng = new Rng(seed);
    try {
      // classes of the K types: 36 material classes in turn (every one over the runs), 4 others (Agent itself in run 0)
      const cls = [];
      for (let i = 0; i < 36; i++) cls.push(MATERIAL[(k * 36 + i) % MATERIAL.length]);
      for (let i = 0; i < 4; i++) cls.push(k === 0 && i === 0 ? 'cco:ont00001017' : rng.pick(CLASSES));
      const refs = Array.from({ length: K }, () => []);
      for (let i = 0; i < K; i++) for (const p of AGENT_PROPS) {
        const t = TL.terms.find((x) => x.curie === p), dAg = (t.domain || []).some((r) => under(r, AGENT_IRI)), rAg = (t.range || []).some((r) => under(r, AGENT_IRI));
        if (dAg) refs[i].push({ target: rng.int(0, K - 1), p });
        if (rAg) refs[rng.int(0, K - 1)].push({ target: i, p });
      }
      for (let i = 0; i < K; i++) while (refs[i].length < R) refs[i].push({ target: rng.int(0, K - 1), p: rng.pick(PROPS).curie });
      const tName = (i) => `T${String(i).padStart(2, '0')}`, rName = (j) => `R${String(j).padStart(3, '0')}`;
      const schema = { $schema: 'https://api.atlassian.com/jsm/assets/imports/external/schema/versions/2021_09_15', schema: { objectSchema: { name: `V-S10 ${k}`, description: 'V-S10 triples', objectTypes: Array.from({ length: K }, (_, i) => ({ name: tName(i), description: 'type', attributes: [{ name: 'Name', description: 'name', type: 'text', label: true }, ...refs[i].map((x, j) => ({ name: rName(j), description: 'ref', type: 'referenced_object', referenceObjectTypeName: tName(x.target) }))] })) } },
        mapping: { objectTypeMappings: Array.from({ length: K }, (_, i) => ({ objectTypeName: tName(i), selector: `t${i}`, description: 't', attributesMapping: [{ attributeName: 'Name', attributeLocators: ['name'], externalIdPart: true }, ...refs[i].map((x, j) => ({ attributeName: rName(j), attributeLocators: [`r${j}`], objectMappingIQL: `Name = \${r${j}}` }))] })) } };
      const S = join(c.dir, 'schema.json'), I = join(c.dir, 'inv.jsonld'), SK = join(c.dir, 'sk.jsonld'); wr(S, JSON.stringify(schema, null, 2) + '\n');
      const pr = await sdd(['parse', S, '--out', I], { netlog: nl }); if (pr.code) throw new Error('parse: ' + pr.stderr.slice(0, 300));
      const sk = await sdd(['skeleton', I, '--out', SK], { netlog: nl }); if (sk.code) throw new Error('skeleton: ' + sk.stderr.slice(0, 300));
      const D = join(c.dir, 'p'); const pm = await sdd(['prompt', SK, I, '--budget', '1000000000', '--max-lines', '100000', '--out-dir', D], { netlog: nl });
      if (pm.code) throw new Error('prompt: ' + pm.stderr.slice(0, 300));
      const PT = join(D, 'prompt-1-of-1.txt'); if (!existsSync(PT)) throw new Error('not one batch');
      const keyOf = (i, j) => `at:${tName(i)}/${rName(j)}`;
      const triples = []; for (let i = 0; i < K; i++) refs[i].forEach((x, j) => triples.push({ key: keyOf(i, j), p: x.p, a: cls[i], b: cls[x.target], i, t: x.target, v: verdict(TL.terms.find((y) => y.curie === x.p), cls[i], cls[x.target]) }));
      for (const x of triples) { per.verdicts[x.v]++; if (agentCover.has(x.p)) { const t = TL.terms.find((y) => y.curie === x.p); if ((t.domain || []).some((r) => under(r, AGENT_IRI)) && MATERIAL.includes(x.a)) agentCover.get(x.p).add(x.a); if ((t.range || []).some((r) => under(r, AGENT_IRI)) && MATERIAL.includes(x.b)) agentCover.get(x.p).add(x.b); } }
      const things = cls.map((cl, i) => ({ id: `t${i + 1}`, class: cl, label: tName(i), evidence: [`ot:${tName(i)}`], rationale: 'V-S10.' }));
      const typeMap = (i) => ({ key: `ot:${tName(i)}`, referent: `t${i + 1}`, referentClass: cls[i], recordClass: 'cco:ont00000853', rationale: 'V-S10.' });
      const reply = (rel) => ({ skeletonSha256: sha(rd(SK)), batch: '1/1', things, mappings: Array.from({ length: K }, (_, i) => [typeMap(i), { key: `at:${tName(i)}/Name`, about: `t${i + 1}`, role: 'designates', iceClass: null, rationale: 'V-S10.' }, ...refs[i].map((x, j) => ({ key: keyOf(i, j), relation: rel(keyOf(i, j), x.p), rationale: 'V-S10.' }))]).flat() });
      // C-S4 on the triples as drawn
      const PP = join(c.dir, 'paste.txt'), RP = join(c.dir, 'report.jsonld'); wr(PP, JSON.stringify(reply((_, p) => p)));
      const ck = await sdd(['check', SK, PT, PP, '--out', RP], { netlog: nl }); if (!existsSync(RP)) throw new Error('check: ' + ck.stderr.slice(0, 300));
      const rep = rj(RP), errK = new Set(rep.errors.filter((e) => e.code === 'E-CHK-RANGE').map((e) => e.key)), agK = new Map(rep.warnings.filter((w) => w.code === 'W-CHK-RANGE-AGENT').map((w) => [w.key, w]));
      const other = rep.errors.filter((e) => e.code !== 'E-CHK-RANGE'); if (other.length) throw new Error('unexpected errors: ' + JSON.stringify(other.slice(0, 3)));
      const bad = [], msgBad = [];
      for (const x of triples) {
        const got = errK.has(x.key) ? 'error' : agK.has(x.key) ? 'agent' : 'pass'; per.cs4++;
        if (got !== x.v) bad.push(`${x.key} ${x.p} (${x.a}, ${x.b}): C-S4 ${got}, oracle ${x.v}`); else per.cs4Agree++;
        if (got === 'agent' && x.v === 'agent') { const want = T.message('W-CHK-RANGE-AGENT', { value: x.p }, { failures: T.rs8(x.p, x.a, x.b).failures }); if (agK.get(x.key).message !== want) msgBad.push(`${x.key}: ${agK.get(x.key).message} ≠ ${want}`); }
      }
      P.check(c, 'C-S4 agrees with the oracle on every sampled triple (E-CHK-RANGE, W-CHK-RANGE-AGENT or nothing)', bad.length ? `${bad.length} disagree: ${bad.slice(0, 4).join(' | ')}` : true, { input: c.dir });
      P.check(c, 'W-CHK-RANGE-AGENT\'s message states what the term list does not state (R-S21, extra)', msgBad.length ? msgBad.slice(0, 2).join(' | ') : true, { input: c.dir });
      // R-S35 on pass and Agent-case triples: the error relations replaced by a group-(c) property, every key accepted
      const FREE = PROPS.find((p) => !(p.domain || []).length && !(p.range || []).length).curie;
      const isErr = new Set(triples.filter((x) => x.v === 'error').map((x) => x.key));
      const PP2 = join(c.dir, 'paste2.txt'), RP2 = join(c.dir, 'report2.jsonld'); wr(PP2, JSON.stringify(reply((key, p) => (isErr.has(key) ? FREE : p))));
      const ck2 = await sdd(['check', SK, PT, PP2, '--out', RP2], { netlog: nl });
      if (!existsSync(RP2) || rj(RP2).status !== 'validated') throw new Error('the reply without error relations is not validated: ' + (existsSync(RP2) ? JSON.stringify(rj(RP2).errors.slice(0, 2)) : ck2.stderr.slice(0, 200)));
      const conf = things.filter((t) => T.isIce(t.class)).map((t) => ({ thing: { report: sha(rd(RP2)), id: t.id }, by: 'V-S10', at: '2026-01-01T00:00:00Z' }));
      const DF = join(c.dir, 'dec.json'); wr(DF, JSON.stringify({ by: 'V-S10', decisions: rj(SK).slots.map((s) => ({ key: s.key, decision: 'accept' })), nullEquivalents: {}, confirmations: conf }));
      const SD = join(c.dir, 'sdd.jsonld'); const ac = await sdd(['accept', SK, I, DF, '--checked', RP2, PP2, '--out', SD], { netlog: nl });
      P.check(c, 'R-S35 agrees: C-S6 writes an SDD whose relations are all pass or Agent cases only (no refusal)', ac.code === 0 ? true : `exit ${ac.code} ${ac.stderr.slice(0, 300)}`, { command: ac.argv });
      if (ac.code !== 0) return;
      per.rs35Written += triples.filter((x) => x.v !== 'error').length;
      // R-S35 on error triples: the references alone, over the SDD (C-S4 cannot judge them: W-CHK-RANGE-UNRESOLVED)
      const errs = triples.filter((x) => x.v === 'error');
      if (errs.length) {
        const KF = join(c.dir, 'keys.json'); wr(KF, JSON.stringify(errs.map((x) => x.key)));
        const D3 = join(c.dir, 'p3'); const p3 = await sdd(['prompt', SK, I, '--keys', KF, '--previous', SD, '--budget', '1000000000', '--max-lines', '100000', '--out-dir', D3], { netlog: nl });
        if (p3.code) throw new Error('prompt --keys: ' + p3.stderr.slice(0, 200));
        const P3 = join(D3, 'prompt-1-of-1.txt'), PP3 = join(c.dir, 'paste3.txt'), RP3 = join(c.dir, 'report3.jsonld');
        wr(PP3, JSON.stringify({ skeletonSha256: sha(rd(SK)), batch: '1/1', things: [], mappings: errs.map((x) => ({ key: x.key, relation: x.p, rationale: 'V-S10.' })) }));
        await sdd(['check', SK, P3, PP3, '--out', RP3], { netlog: nl });
        if (!existsSync(RP3) || rj(RP3).status !== 'validated') throw new Error('the error references alone are not validated');
        const typeOf = (i) => ({ key: `ot:${tName(i)}`, referentClass: cls[i] });
        const msgOf = (x) => AM.relationRangeMessage(x.p, new Set(T.rs8(x.p, x.a, x.b).failures.filter((f) => !f.agent).map((f) => f.side)), [typeOf(x.i), typeOf(x.t)]);
        const sorted = [...errs].sort((a, b) => (a.key < b.key ? -1 : 1));
        const acts = [{ list: errs, want: sorted[0] }, ...rng.sample(errs, Math.min(12, errs.length)).map((x) => ({ list: [x], want: x }))];
        for (const a of acts) {
          const DF3 = join(c.dir, `dec3-${a.want.key.replace(/[^A-Za-z0-9]/g, '_')}-${a.list.length}.json`); wr(DF3, JSON.stringify({ by: 'V-S10', decisions: a.list.map((x) => ({ key: x.key, decision: 'accept' })), nullEquivalents: {} }));
          const O = join(c.dir, `never-${per.rs35Refusals}.jsonld`), r = await sdd(['accept', SK, I, DF3, '--checked', RP3, PP3, '--previous', SD, '--out', O], { netlog: nl }); const e = stderrCode(r); per.rs35Refusals++;
          P.check(c, 'R-S35 agrees: every error triple is refused E-ACC-RANGE, naming the first failing key in key order, with the side and type R-S35 gives', r.code === 1 && e?.code === 'E-ACC-RANGE' && e.key === a.want.key && e.message === msgOf(a.want) && !existsSync(O) ? true : `want ${a.want.key} ${JSON.stringify(msgOf(a.want))}; got exit ${r.code} ${r.stderr.slice(0, 300)}`, { command: r.argv });
        }
      }
      // R-S17's R6: the SDD with its types' classes changed, rerun on the same schema; a reference is unchanged exactly
      // when its relation is not an error against the classes as carried
      for (let e = 0; e < 2; e++) {
        const o = rj(SD), ncls = cls.map(() => rng.pick(CLASSES));
        for (const m of o.mappings) if (m.kind === 'type') m.referentClass = ncls[Number(m.key.slice(4))];
        for (const t of o.things) { const i = Number(t.key.slice(4)); t.class = ncls[i]; t.confirmation = T.isIce(ncls[i]) ? { by: 'V-S10', at: '2026-01-01T00:00:00Z' } : null; }
        const SE = join(c.dir, `sdd-edited-${e}.jsonld`); wr(SE, canon(o));
        const DR = join(c.dir, `rr-${e}`); const rr = await sdd(['rerun', S, SE, '--out-dir', DR], { netlog: nl });
        if (rr.code) throw new Error('rerun: ' + rr.stderr.slice(0, 200));
        const plan = rj(join(DR, 'rerun-plan.jsonld')), unchanged = new Set(plan.unchanged), changed = new Set(plan.changed);
        const wrong = [];
        for (const x of triples) {
          const rel = o.mappings.find((m) => m.key === x.key).relation, v = verdict(TL.terms.find((y) => y.curie === rel), ncls[x.i], ncls[x.t]); per.r6++;
          if ((v === 'error') !== changed.has(x.key) || (v !== 'error') !== unchanged.has(x.key)) wrong.push(`${x.key} ${rel} (${ncls[x.i]}, ${ncls[x.t]}): oracle ${v}, plan ${changed.has(x.key) ? 'changed' : unchanged.has(x.key) ? 'unchanged' : '?'}`);
        }
        P.check(c, 'R-S17 R6 agrees: a carried reference is unchanged exactly when its relation is pass or Agent cases only against the classes as carried', wrong.length ? `${wrong.length} disagree: ${wrong.slice(0, 3).join(' | ')}` : true, { command: rr.argv });
      }
    } catch (e) { P.check(c, 'harness exception', e.stack.slice(0, 600), { input: c.dir }); }
    finally { finish(P, c); log(`V-S10 run ${k} done`); }
  });
  const missing = [...agentCover].map(([p, s]) => [p, MATERIAL.filter((m) => !s.has(m)).length]).filter(([, n]) => n);
  // the coverage is a property of the sample at the stated size (16 runs); below it (a reduced --scale) it is not judged
  if (nRuns >= 16) { const c = P.begin(`${TAG}/V-S10/coverage`); P.check(c, 'the sample includes every Agent property with every class under material entity on its Agent side', missing.length ? JSON.stringify(missing) : true); P.end(c); }
  else P.incomplete.push(`coverage of every Agent property with every material-entity class: judged only at the stated size (16 runs); this run has ${nRuns}`);
  P.extra.cli = { ...per, runs: nRuns, typesPerRun: K, referencesPerType: R, sampledTriples: per.cs4 };
  P.notes.push('The full domain (every permitted object property × every pair of permitted classes) is judged exhaustively by the oracle, by side statuses: R-S8 combines the two sides (a failure that is not an Agent case on either side is an error; else any Agent case is the warning), so agreement of the two oracle implementations on all 265 × 1,421 × 2 side statuses is agreement on all 535 million triples. The CLI cannot be run on every triple: it is judged on the seeded sample, every Agent property with every material-entity class on its Agent side included.');
  P.notes.push('R-S35 is judged on error triples in acts over the SDD written from the same sample, the references alone in their batch (C-S4 then raises W-CHK-RANGE-UNRESOLVED and checks no range, R-S8); R6 by editing that SDD\'s referent classes (and its things\' classes, as R-S35 keeps them equal) and rerunning on the same schema, so that only R6 decides each reference.');
  netguardClause(P, 'V-S10');
  results['V-S10'] = P.json();
}
