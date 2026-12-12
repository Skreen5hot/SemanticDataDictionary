// Generator G2 (SDD-operator §9): seeded random action sequences of length ≤ 40 over exactly the §9 alphabet
//   open schema (from SDD G1) · build prompt · copy · paste (valid, invalid, hostile from K2) · accept item ·
//   reject item · accept all · edit name · edit null-equivalents · save · reload from a saved file ·
//   open a previous SDD.
// A sequence is abstract (what to do, with seeded choices); the concrete bytes of a paste are made at run time
// by concretePaste() from the prompt the page actually built, because "valid" is only defined against that prompt:
//   valid   = proposal.mjs correctProposal() on that prompt (R-S5–R-S8 satisfied), rendered by toPaste();
//   invalid = one seeded mutation of the valid reply that the spec makes an error (R-S6, R-S5, R-S7, R-S10, R-S13);
//   hostile = one K2 entry built on the valid reply.
// "Reload from a saved file" = reload the page (NP-O1: unsaved work is gone) and open a file this session saved
// as the previous SDD. "Open a previous SDD" = open, without reloading, a file the session saved, or (when none
// exists) a witness SDD or a witness SDD with a foreign @context (W-PRO2-Δ2).
// Every choice is a pure function of the session seed, so a recorded seed reproduces the sequence; runtime choices
// (which batch, which item) use rng.fork(`a<i>`) and the observed page, so they too reproduce for a deterministic page.
import { Rng } from './rng.mjs';
import { g1, render, editModel, toBytes } from './g1.mjs';
import { Assignment, correctProposal, parsePrompt, toPaste, ICE_CLASSES, NON_ICE_CLASSES, OBJECT_PROPERTIES } from './proposal.mjs';
import { k2Paste, k2Schema } from './k2.mjs';

export const ALPHABET = ['openSchema', 'build', 'copy', 'paste', 'accept', 'reject', 'acceptAll', 'name', 'nullEq', 'save', 'reloadFromSaved', 'openPrevious'];
// SDD-operator v0.10 §9: in carried-mapping sessions, Reconsider, Keep as carried and Clear decision are drawn as well.
export const ALPHABET_V010 = ['reconsider', 'keep', 'clear'];
export const NAMES = ['Aaron Damiano', 'Bob', '  Carol Ng  ', 'Zoë Ångström', 'O\'Brien "QA"', 'Dana', 'Eve <b>x</b>', 'Ünïcode \u{1F600}'];
export const NULL_EQ = [' N/A , -, ', 'none', '', ' , ,', 'NULL,null, n/a', 'unknown , ? ,  —', 'N/A,N/A', '<b>x</b>, approved'];

// Schema for a session: G1 with a seeded size class (most sessions small so a step is cheap; some at G1's full
// range of 1–40 types). Some sessions open a K2 source-names variant or an edited model (rerun against a saved SDD).
// A carried-mapping session (SDD-operator v0.9 §9) uses a small schema, so that one batch covers every slot, and
// adds the variant 'g1-carry': G1's schema with exactly one attribute's description revised, so that a rerun
// against an SDD of 'g1' keeps every other item unchanged (carried, SDD R-S17) and changes that one.
export function sessionSchemas(seed, opts = {}) {
  const r = new Rng(`${seed}/schema`);
  const drawn = r.pick([2, 3, 4, 6, 8, 12, 40]);
  const maxTypes = opts.carried ? r.fork('carry-size').pick([3, 4]) : drawn;
  let base = g1(`${seed}/g1`, { maxTypes });
  // A carry session needs a scalar attribute to revise and at least two other slots to carry: redraw (seeded) until so.
  const scalar = (t) => t.attrs.some((a) => a.type !== 'referenced_object');
  const slotCount = (m) => m.types.length + m.types.reduce((n, t) => n + t.attrs.length, 0);
  // v0.10 revised (rc.3 review): the two-reply segment decides a type and a relation that connects it, so a carry
  // session's schema also needs a reference.
  const hasRef = (m) => m.types.some((t) => t.attrs.some((a) => a.type === 'referenced_object'));
  for (let k = 1; opts.carried && !(base.model.types.some(scalar) && slotCount(base.model) >= 3 && hasRef(base.model)); k++) {
    if (k > 200) throw new Error(`${seed}: no G1 schema with a scalar attribute, a reference and 3 slots in 200 draws`);
    base = g1(`${seed}/g1/carry-${k}`, { maxTypes });
  }
  const variants = [{ tag: 'g1', bytes: base.bytes, schema: base.schema }];
  const { model } = editModel(base.model, r.fork('edit'));
  const edited = render(model); variants.push({ tag: 'g1-edited', bytes: toBytes(edited), schema: edited });
  const hostile = k2Schema(base.schema, r.fork('k2')); variants.push({ tag: 'k2-source-names', bytes: toBytes(hostile), schema: hostile });
  if (opts.carried) {
    const m = JSON.parse(JSON.stringify(base.model)); const rc = r.fork('carry');
    const t = rc.pick(m.types.filter(scalar)); const a = rc.pick(t.attrs.filter((x) => x.type !== 'referenced_object')); a.desc = `${a.desc || ''} (revised)`;
    const carry = render(m); variants.push({ tag: 'g1-carry', bytes: toBytes(carry), schema: carry });
  }
  return { maxTypes, base, variants };
}

// The fixed opening of a carried-mapping session. As X: accept every slot of 'g1' and save SDD A. As Y: open
// 'g1-carry', validate every slot, then open A as the previous SDD, so that the unchanged slots are carried AND covered
// by a validated report (the state the v1.2.0 Accept-all defect needed). Then Accept all (it must leave the carried
// mappings out, PR-O1(a)), a per-item Accept on one carried mapping (a new act), and a save (each remaining carried
// mapping must be byte-identical to A's, SDD R-S17).
// v0.10: a carried item that is not reconsidered has neither Accept nor Reject (UI-CONTRACT, W-PRO1-Δ12(c)), so the
// per-item Accept §9 names is reachable only after a Reconsider of that item: the prefix reconsiders one carried
// mapping first. (On a page without Reconsider, the act finds no button and the Accept proceeds as in v0.9.)
export const CARRY_PREFIX = (y) => [
  { t: 'name', value: 'Dana' }, { t: 'openSchema', variant: 'g1' }, { t: 'build', budget: null }, { t: 'paste', kind: 'valid' },
  { t: 'acceptAll', confirm: true }, { t: 'save' },
  { t: 'name', value: y }, { t: 'openSchema', variant: 'g1-carry' }, { t: 'build', budget: null }, { t: 'paste', kind: 'valid' },
  { t: 'openPrevious', source: 'saved' }, { t: 'acceptAll', confirm: true }, { t: 'reconsider', target: 'carried' }, { t: 'accept', target: 'carried' }, { t: 'save' },
];
// v0.10 segment (prop-009 §1.2 case B, R-S35), after the prefix: reconsider a carried TYPE that a carried relation
// constrains (its relations come with it), build, paste a reply giving that type a referent class the carried relation
// does not admit (kind 'alt'; the type's relations in that reply are made admissible so the check validates), accept
// the type only and save (R-S35 refuses while a failing carried relation stays), reject the reconsidered relations and
// save, Clear decision on a decided reconsidered item, Keep as carried on a reconsidered one, Reconsider a carried item the shown
// prompts do not hold, Clear decision on an item that is not carried (so Accept all has one to take), Accept all (it must
// neither count nor take a reconsidered item, CV-O2 as amended), save. Then reload from SDD A, the first save (no
// validated reply in the new session; the revised attribute is open), open 'g1-carry', build, and Reconsider a carried
// item the prompts do not hold: no validated reply covers it, so the stale notice is required.
export const V010_SEGMENT = () => [
  { t: 'reconsider', target: 'type' }, { t: 'build', budget: null }, { t: 'paste', kind: 'alt' },
  { t: 'accept', target: 'alt-type' }, { t: 'save' },
  { t: 'reject', target: 'reconsidered' }, { t: 'reject', target: 'reconsidered' }, { t: 'save' },
  { t: 'clear', target: 'reconsidered' }, { t: 'keep', target: 'reconsidered' }, { t: 'reconsider', target: 'uncovered' }, { t: 'clear', target: 'fresh' }, { t: 'acceptAll', confirm: true }, { t: 'save' },
  { t: 'reloadFromSaved', pick: 'first' }, { t: 'openSchema', variant: 'g1-carry' }, { t: 'build', budget: null }, { t: 'reconsider', target: 'uncovered' },
];

// v0.10 revised on the registrar's rc.3 review (V-O1: "Sessions also check two or more validated replies and draw Accept
// and Reject on types and on the relations that connect them, on different replies and in either order"). After the
// v0.10 segment: reload from SDD A, open 'g1-carry', Reconsider a carried type T that a carried relation R connects
// (target 'multi'; R and T's class/relation values per reply are drawn at run time, v-o.mjs), build, paste reply a
// (kind 'multi': T a new referent class, R a new relation that holds for it and, where the term list allows, fails T's
// carried class), then decide R and T (Accept or Reject each) by two names, in a drawn order: R on a then T on b, T on
// a then R on b, or both on b (R first or T first). Save (a save the model expects to pass R-S35 must download). Then a
// third validated reply c, which must change nothing saved (each decision keeps its own reply), and save again.
export const MULTI_SEGMENT = (r) => {
  // weighted toward the relation first (the rc.3 gap: its new relation fails the type's carried class)
  const order = r.pick(['rel-a,type-b', 'rel-a,type-b', 'rel-a,type-b', 'type-a,rel-b', 'type-a,rel-b', 'rel-b,type-b', 'rel-b,type-b', 'type-b,rel-b']);
  const [first, second] = order.split(',').map((x) => ({ what: x.split('-')[0], reply: x.split('-')[1] }));
  const dec = { rel: r.bool(0.75) ? 'accept' : 'reject', type: r.bool(0.75) ? 'accept' : 'reject' };
  const names = NAMES.filter((n) => n.trim()); const n1 = r.pick(names); const n2 = r.pick(names.filter((n) => n !== n1));
  const act = (x) => ({ t: dec[x.what], target: `multi-${x.what}` });
  const acts = [{ t: 'reloadFromSaved', pick: 'first' }, { t: 'openSchema', variant: 'g1-carry' }, { t: 'reconsider', target: 'multi' }, { t: 'build', budget: null }, { t: 'paste', kind: 'multi', reply: 'a' }];
  if (first.reply === 'b') acts.push({ t: 'paste', kind: 'multi', reply: 'b' });
  acts.push({ t: 'name', value: n1 }, act(first));
  if (first.reply === 'a') acts.push({ t: 'paste', kind: 'multi', reply: 'b' });
  acts.push({ t: 'name', value: n2 }, act(second), { t: 'save', must: true }, { t: 'paste', kind: 'multi', reply: 'c' }, { t: 'save', must: true, same: true });
  return acts.map((a) => ({ ...a, order }));
};

export function g2(seed, opts = {}) {
  const r = new Rng(`${seed}/g2`);
  const maxLen = opts.maxLen ?? 40;
  let len = r.bool(0.15) ? r.int(1, 12) : r.int(12, maxLen);
  const acts = [];
  if (opts.carried) {
    const rc = r.fork('carry');
    acts.push(...CARRY_PREFIX(rc.pick(NAMES.filter((n) => n.trim() && n !== 'Dana')))); acts.push(...V010_SEGMENT());
    const tail = rc.int(0, maxLen - acts.length); // the random continuation's length, drawn as before the rc.3 segment
    acts.push(...MULTI_SEGMENT(rc.fork('multi')));
    len = acts.length + tail;
  }
  const push = (a) => { if (acts.length < len) acts.push(a); };
  // weighted alphabet; sequences start with open schema most of the time (otherwise every act is refused early)
  const W = [['openSchema', 4], ['build', 8], ['copy', 4], ['paste', 18], ['accept', 14], ['reject', 6], ['acceptAll', 5], ['name', 6], ['nullEq', 6], ['save', 9], ['reloadFromSaved', 2], ['openPrevious', 3]];
  // v0.10: only carried-mapping sessions draw the three new acts (a non-carried session's sequence is unchanged)
  if (opts.carried) W.push(['reconsider', 5], ['keep', 2], ['clear', 3]);
  const tot = W.reduce((a, [, w]) => a + w, 0);
  const pickType = () => { let x = r.next() * tot; for (const [t, w] of W) { if ((x -= w) < 0) return t; } return 'save'; };
  const mk = (t) => {
    switch (t) {
      case 'openSchema': return { t, variant: r.pick(['g1', 'g1', 'g1', 'g1-edited', 'k2-source-names']) };
      case 'build': return { t, budget: r.bool(0.7) ? null : r.pick([50000, 64000, 66000, 70000, 90000, 200000]) };
      case 'copy': return { t };
      case 'paste': { const kind = r.pick(['valid', 'valid', 'valid', 'invalid', 'hostile', 'hostile']); return { t, kind }; }
      case 'accept': case 'reject': return { t };
      case 'acceptAll': return { t, confirm: r.bool(0.7) };
      case 'name': return { t, value: r.pick(NAMES) };
      case 'nullEq': return { t, text: r.pick(NULL_EQ) };
      case 'save': return { t };
      case 'reloadFromSaved': return { t };
      case 'openPrevious': return { t, source: r.pick(['saved', 'saved', 'saved', 'witness', 'foreign-context']) };
      case 'reconsider': return { t, target: r.pick(['any', 'any', 'type']) };
      case 'keep': return { t, target: 'reconsidered' };
      case 'clear': return { t, target: 'decided' };
    }
  };
  if (r.bool(0.92) && !opts.carried) { push(mk('openSchema')); if (r.bool(0.9)) push(mk('build')); }
  while (acts.length < len) {
    const t = pickType(); const a = mk(t);
    // PR-O3(a) probe: an invalid or hostile paste bracketed by saves (V-O1's byte-identity clause needs both saves)
    if (t === 'paste' && a.kind !== 'valid' && r.bool(0.6)) { push(mk('save')); push(a); push(mk('save')); continue; }
    if (t === 'name' && r.bool(0.3)) { push(a); push(mk('accept')); continue; }
    if (t === 'reconsider' && r.bool(0.5)) { push(a); push(mk('build')); push({ t: 'paste', kind: r.pick(['valid', 'alt']) }); continue; }
    push(a);
  }
  return { seed: String(seed), len: acts.length, carried: !!opts.carried, actions: acts };
}

// ---------- invalid mutations: each is an error under the spec for a correct base ----------
const clone = (o) => JSON.parse(JSON.stringify(o));
export const MUTATIONS = {
  'drop-mapping (E-CHK-MISSING)': (o, r) => { o.mappings.splice(r.int(0, o.mappings.length - 1), 1); },
  'duplicate-mapping (E-CHK-DUPLICATE)': (o, r) => { o.mappings.push(clone(r.pick(o.mappings))); },
  'unknown-key (E-CHK-UNKNOWN-KEY)': (o, r) => { const m = clone(r.pick(o.mappings)); m.key += ' X'; o.mappings.push(m); },
  'category (E-CHK-CATEGORY)': (o, r) => { const ms = o.mappings.filter((m) => 'iceClass' in m || 'recordClass' in m); if (!ms.length) return false; const m = r.pick(ms); m['iceClass' in m ? 'iceClass' : 'recordClass'] = r.pick(NON_ICE_CLASSES); },
  'invented-term (E-CHK-TERM)': (o, r) => { const m = r.pick(o.mappings); const f = ['recordClass', 'referentClass', 'iceClass', 'relation'].find((x) => x in m); m[f] = 'cco:ont99999999'; },
  'wrong-kind (E-CHK-KIND)': (o, r) => { const ms = o.mappings.filter((m) => 'iceClass' in m || 'recordClass' in m); if (!ms.length) return false; const m = r.pick(ms); m['iceClass' in m ? 'iceClass' : 'recordClass'] = r.pick(OBJECT_PROPERTIES).curie; },
  'human-field (E-CHK-HUMAN-FIELD)': (o, r) => { const m = r.pick(o.mappings); const f = r.pick(['datatype', 'nullEquivalents']); m[f] = f === 'datatype' ? 'xsd:string' : ['N/A']; },
  // SDD v0.5 (R-S10, R-S13): valueProperty is no longer a field of any artifact; the proposal schema rejects it.
  'retired-field (E-CHK-SHAPE)': (o, r) => { r.pick(o.mappings).valueProperty = 'cco:ont00001765'; },
  'field-set (E-CHK-FIELDS)': (o, r) => { const m = r.pick(o.mappings); delete m.rationale; },
  'stale-skeleton (E-CHK-SKELETON)': (o) => { o.skeletonSha256 = 'f'.repeat(64); },
  'wrong-batch (E-CHK-BATCH)': (o) => { o.batch = '9/9'; },
  'shape (E-CHK-SHAPE)': (o) => { o.mappings = {}; },
  'empty-mappings (E-CHK-MISSING)': (o) => { o.mappings = []; },
  'json-syntax (E-CHK-JSON)': () => 'syntax',
};
export function invalidPaste(rng, base) {
  const names = Object.keys(MUTATIONS);
  for (let tries = 0; tries < 10; tries++) {
    const id = rng.pick(names); const o = clone(base);
    const res = MUTATIONS[id](o, rng);
    if (res === false) continue;
    if (res === 'syntax') { const t = toPaste(base, 'fenced'); return { id, text: t.slice(0, Math.max(10, Math.floor(t.length / 2))) }; }
    return { id, text: toPaste(o, rng.pick(['fenced', 'bare', 'compact'])) };
  }
  return { id: 'empty-mappings (E-CHK-MISSING)', text: toPaste({ ...base, mappings: [] }) };
}

// Concrete paste for an abstract paste action, given the prompt text the page built for the chosen batch (or null).
export function concretePaste(rng, kind, promptText, asg) {
  let base = null;
  if (promptText) { try { base = correctProposal(promptText, asg); } catch { base = null; } }
  if (kind === 'valid' && base) return { kind, id: 'correct-proposal', expect: 'validated', text: toPaste(base, rng.pick(['fenced', 'fenced', 'bare', 'compact'])) };
  if (kind === 'invalid' && base) { const m = invalidPaste(rng, base); return { kind, id: m.id, expect: 'rejected', text: m.text }; }
  if (kind === 'hostile' || !base) { const h = k2Paste(rng, base); return { kind: kind === 'hostile' ? 'hostile' : kind + '(no prompt: K2)', id: h.id, cls: h.cls, expect: h.expect, text: h.text }; }
}
export { Assignment, parsePrompt };

if (process.argv[1] && process.argv[1].endsWith('g2.mjs')) {
  const i = process.argv.indexOf('--seed'); const seed = i > 0 ? process.argv[i + 1] : 'demo';
  console.log(JSON.stringify(g2(seed), null, 1));
}
