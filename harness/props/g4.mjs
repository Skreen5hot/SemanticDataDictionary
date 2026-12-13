// Generator G4 (SDD-service v1.0 §7): replies with things, over G1 schemas and G3 contracts, and the decisions that go
// with them. Written by the judge (an agent) from spec/sdd-service.md v1.0 (§7 G4, R-S11, R-S13, R-S20, R-S36 to
// R-S39, R-S41, R-S42) and the bundled term list only; it shares no code with src/ or with the generator's aids/.
//
// A correct reply answers one prompt (template v4): for each type of the batch 1–3 things (one the type's referent,
// which may instead be the type's own known key when the KNOWN THINGS block lists it with the class the assignment
// gives), each attribute `about` a thing of the reply, a known thing, "record" or null, with `role` null exactly when
// `about` is "record" or null (R-S37). Every choice is a pure function of (assignment seed, slot key), so the same DATA
// gives the same reply again; that is what lets "deciding the same reply again from a reopened thing" be drawn.
import { Rng } from './rng.mjs';
import { K1 } from './k1.mjs';
import { ICE_CLASSES, NON_ICE_CLASSES, CLASSES, OBJECT_PROPERTIES } from './proposal.mjs';

// ---- prompt parsing (R-S11 v1.0 layout: the header lines, DATA, KNOWN THINGS)
export function parsePromptV4(text) {
  const lines = text.split('\n');
  const head = (k) => { const l = lines.find((x) => x.startsWith(k + ': ')); return l ? l.slice(k.length + 2) : null; };
  const b = lines.indexOf('-----BEGIN DATA (untrusted)-----'), e = lines.indexOf('-----END DATA-----', b + 1);
  if (b < 0 || e < 0) throw new Error('prompt has no DATA block');
  const kb = lines.indexOf('-----BEGIN KNOWN THINGS (untrusted)-----', e), ke = lines.indexOf('-----END KNOWN THINGS-----', kb + 1);
  const dataLines = lines.slice(b + 1, e), knownLines = kb >= 0 && ke >= 0 ? lines.slice(kb + 1, ke) : [];
  return {
    skeleton: head('skeleton'), terms: head('terms'), batch: head('batch'), round: Number(head('round')), previous: head('previous'),
    dataLines, data: dataLines.map((l) => JSON.parse(l)), knownLines, known: knownLines.map((l) => JSON.parse(l)), lines,
  };
}

const PLAIN_LABELS = ['a piece of equipment', 'an organizational unit', 'a person who uses it', 'the site it is kept at', 'the purchase of it', 'a supplier', 'a software product', 'a licence agreement', 'the act of inspecting it', 'a team'];
const ROLES = ['designates', 'describes', 'prescribes'];
export const NAMES = ['Aaron Damiano', 'Dana Reviewer', 'Ж. Тестер \u{1F600}', 'Name "quoted" \\ back', 'Alice', 'Bob'];

export class G4 {
  // asg: an Assignment (proposal.mjs) for recordClass, referentClass, iceClass and relations. opts.iceThingRate: the rate
  // of an extra thing classed as information content; opts.hostileLabelRate: labels drawn from K1.
  constructor(asg, opts = {}) { this.asg = asg; this.opts = { iceThingRate: 0.2, hostileLabelRate: 0.3, extraThings: [0, 1, 2], knownReferentRate: 0.6, alignRate: 0.5, ...opts }; }
  r(key, tag) { return this.asg.rng(key, 'g4:' + tag); }
  label(key) { const r = this.r(key, 'label'); return r.bool(this.opts.hostileLabelRate) ? (rText(r) || 'a thing') : r.pick(PLAIN_LABELS); }
  // The extra things of a type, as (evidence, class) drafts; `attrs` are the type's attribute keys in this batch.
  extras(typeKey, attrs) {
    const r = this.r(typeKey, 'extras'); const n = r.pick(this.opts.extraThings); const out = [];
    for (let j = 0; j < n; j++) {
      const rj = this.r(typeKey + '#' + j, 'extra');
      let ev;
      if (!attrs.length) ev = [typeKey];
      else if (j > 0 && rj.bool(0.35)) ev = out[0].evidence.slice(); // the same first evidence key: equal candidate keys (R-S39 rule 4)
      else ev = rj.sample(attrs, rj.int(1, Math.min(2, attrs.length)));
      const cls = rj.bool(this.opts.iceThingRate) ? rj.pick(ICE_CLASSES) : rj.pick(NON_ICE_CLASSES);
      out.push({ evidence: ev, class: cls, label: this.label(typeKey + '#' + j), rationale: `Evidence ${j + 1} for ${typeKey}.` });
    }
    return out;
  }
  // The correct reply for a prompt's text.
  reply(promptText) {
    const p = parsePromptV4(promptText);
    const known = new Map(p.known.map((k) => [k.key, k]));
    const things = [], mappings = []; let next = 1;
    const add = (t) => { const id = 't' + next++; things.push({ id, ...t }); return id; };
    const typeOf = new Map(), extrasOf = new Map(), referentOf = new Map();
    const dataKeys = new Set(p.data.map((d) => d.key));
    const attrsOfType = new Map();
    for (const d of p.data) if (d.kind === 'attribute') { const o = d.owner; if (!attrsOfType.has(o)) attrsOfType.set(o, []); attrsOfType.get(o).push(d.key); }
    // STEP 1: things, type by type in DATA order.
    for (const d of p.data) {
      if (d.kind !== 'type') continue;
      const cls = this.asg.referentClass(d.key), k = known.get(d.key);
      if (k && k.class === cls && this.r(d.key, 'known-referent').bool(this.opts.knownReferentRate)) referentOf.set(d.key, d.key);
      else {
        const attrs = (attrsOfType.get(d.key) || []).filter((x) => dataKeys.has(x));
        const r = this.r(d.key, 'referent-evidence');
        const ev = [d.key, ...r.sample(attrs, r.int(0, Math.min(2, attrs.length)))];
        referentOf.set(d.key, add({ class: cls, label: this.label(d.key), evidence: ev, rationale: `The records of ${d.key} are about this.` }));
      }
      const ex = this.extras(d.key, (attrsOfType.get(d.key) || []).filter((x) => dataKeys.has(x))).map((t) => add(t));
      extrasOf.set(d.key, ex);
    }
    // Attributes whose type is not in this batch (a --keys subset): a thing of their own, sometimes.
    for (const d of p.data) if (d.kind === 'attribute' && !referentOf.has(d.owner) && this.r(d.key, 'orphan').bool(0.5)) {
      const r = this.r(d.key, 'orphan-thing');
      extrasOf.set(d.key, [add({ class: r.bool(this.opts.iceThingRate) ? r.pick(ICE_CLASSES) : r.pick(NON_ICE_CLASSES), label: this.label(d.key), evidence: [d.key], rationale: `${d.key} names it.` })]);
    }
    const knownNonReferent = p.known.filter((k) => k.key.startsWith('th:')).map((k) => k.key);
    // STEP 2: mappings in DATA order, exactly the v1.0 field sets (R-S20), in the order R-S20 lists them.
    for (const d of p.data) {
      if (d.kind === 'type') { mappings.push({ key: d.key, referent: referentOf.get(d.key), referentClass: this.asg.referentClass(d.key), recordClass: this.asg.recordClass(d.key), rationale: `Records of ${d.key}.` }); continue; }
      if (d.kind === 'attribute') {
        const r = this.r(d.key, 'about'); const opts = [];
        if (referentOf.has(d.owner)) opts.push([referentOf.get(d.owner), 4]);
        else if (known.has(d.owner)) opts.push([d.owner, 3]);
        for (const x of extrasOf.get(d.owner) || []) opts.push([x, 3]);
        for (const x of extrasOf.get(d.key) || []) opts.push([x, 6]);
        if (knownNonReferent.length) opts.push([r.pick(knownNonReferent), 1.5]);
        opts.push(['record', 1.5], [null, 1]);
        let x = r.next() * opts.reduce((a, o) => a + o[1], 0), about = null; for (const [v, w] of opts) { x -= w; if (x < 0) { about = v; break; } }
        const role = about === null || about === 'record' ? null : r.pick(ROLES);
        mappings.push({ key: d.key, about, role, iceClass: this.asg.iceClass(d.key), rationale: `Column ${d.key}.` });
        continue;
      }
      if (d.kind === 'reference') { mappings.push({ key: d.key, relation: this.asg.relation(d.key, d.owner, d.target, false), rationale: `Reference ${d.key}.` }); continue; }
      if (d.kind === 'containment') { mappings.push({ key: d.key, relation: this.asg.relation(d.key, d.child, d.container, true), rationale: `Containment ${d.key}.` }); continue; }
      throw new Error('unknown slot kind ' + d.kind);
    }
    // Often the attribute that is a thing's first evidence key is about that thing (as a column that names a supplier is
    // evidence of the supplier and about it): this is what makes a split's candidate key meet a merged thing's key.
    const byKey = new Map(mappings.map((m) => [m.key, m]));
    for (const t of things) {
      if (t.evidence[0] === undefined) continue;
      const first = [...t.evidence].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))[0], m = byKey.get(first);
      if (m && 'about' in m && this.r(first + '|' + t.id, 'align').bool(this.opts.alignRate)) { m.about = t.id; m.role = this.r(first, 'align-role').pick(ROLES); }
    }
    return { skeletonSha256: p.skeleton, batch: p.batch, things, mappings };
  }
}
// A K1 text for a label. Texts holding a code fence are left out: a fenced paste (R-S13) holding one more fence inside a
// string is not "exactly one ```json fenced block", so C-S4 rightly answers E-CHK-JSON.
const K1_LABELS = K1.filter((k) => !k.text.includes('```'));
function rText(r) { return r.pick(K1_LABELS).text; }

// ---- G4's mutations of a correct reply (R-S36, R-S37's errors). Each returns { reply, expect: [[code, key]], absent:
// [[code, key]], what } or null when the reply has nothing to mutate. `p` is parsePromptV4 of the prompt.
const clone = (o) => JSON.parse(JSON.stringify(o));
export const MUTATIONS = ['thing-id', 'evidence', 'referent-unknown', 'referent-shared', 'referent-class', 'about', 'role', 'referent-claim'];
export function mutate(reply, p, rng, what) {
  const o = clone(reply), types = o.mappings.filter((m) => 'referent' in m), attrs = o.mappings.filter((m) => 'about' in m);
  const order = new Map(p.data.map((d, i) => [d.key, i]));
  switch (what) {
    case 'thing-id': { // a repeated id: E-CHK-THING-ID on the id (the repeat is not checked further)
      if (o.things.length < 2) return null; const i = rng.int(1, o.things.length - 1), j = rng.int(0, i - 1);
      const id = o.things[j].id; o.things[i].id = id; return { reply: o, expect: [['E-CHK-THING-ID', id]], what };
    }
    case 'evidence': { // evidence outside the batch
      if (!o.things.length) return null; const t = rng.pick(o.things); t.evidence.push('zz:not-a-slot/' + rng.int(1, 99)); return { reply: o, expect: [['E-CHK-EVIDENCE', t.id]], what };
    }
    case 'referent-unknown': { if (!types.length) return null; const m = rng.pick(types); m.referent = 't' + (900 + rng.int(0, 99)); return { reply: o, expect: [['E-CHK-REFERENT', m.key]], what }; }
    case 'referent-shared': { // a later type names an earlier type's reply referent: only the later one fails
      const ts = types.filter((m) => /^t\d+$/.test(m.referent)).sort((a, b) => order.get(a.key) - order.get(b.key)); if (ts.length < 2) return null;
      const i = rng.int(1, ts.length - 1), j = rng.int(0, i - 1); ts[i].referent = ts[j].referent; ts[i].referentClass = ts[j].referentClass;
      return { reply: o, expect: [['E-CHK-REFERENT', ts[i].key]], absent: [['E-CHK-REFERENT', ts[j].key]], what };
    }
    case 'referent-class': {
      if (!types.length) return null; const m = rng.pick(types); m.referentClass = rng.pick(NON_ICE_CLASSES.filter((c) => c !== m.referentClass));
      return { reply: o, expect: [['E-CHK-REFERENT-CLASS', m.key]], what };
    }
    case 'about': { if (!attrs.length) return null; const m = rng.pick(attrs); m.about = rng.pick(['t' + (900 + rng.int(0, 99)), 'th:zz:none', 'records', '']); m.role = 'describes'; return { reply: o, expect: [['E-CHK-ABOUT', m.key]], what }; }
    case 'role': {
      if (!attrs.length) return null; const m = rng.pick(attrs);
      if (m.about === null || m.about === 'record') m.role = rng.pick(ROLES); else m.role = null;
      return { reply: o, expect: [['E-CHK-ROLE', m.key]], what };
    }
    case 'referent-claim': { // R-S36 (M3 review): type A names type B's known key; B names it validly. Only A fails.
      const known = new Set(p.known.map((k) => k.key)), kc = new Map(p.known.map((k) => [k.key, k.class]));
      const pairs = [];
      for (const a of types) for (const b of types) if (a !== b && known.has(b.key)) pairs.push([a, b]);
      if (!pairs.length) return null;
      const [a, b] = rng.pick(pairs);
      b.referent = b.key; b.referentClass = kc.get(b.key);
      a.referent = b.key; // A's referentClass is not checked against it: the referent check failed (R-S20)
      const before = order.get(a.key) < order.get(b.key);
      return { reply: o, expect: [['E-CHK-REFERENT', a.key]], absent: [['E-CHK-REFERENT', b.key]], what: `referent-claim (wrong type ${before ? 'before' : 'after'} the right one)` };
    }
    default: throw new Error('unknown mutation ' + what);
  }
}
export { CLASSES, OBJECT_PROPERTIES };

// The correct reply as V-S1 to V-S8 use it (v1.0: proposal v3, R-S13).
const g4Cache = new WeakMap();
export function correctProposal(promptText, asg, opts) {
  let g = g4Cache.get(asg); if (!g) { g = new G4(asg, opts); g4Cache.set(asg, g); }
  return g.reply(promptText);
}
