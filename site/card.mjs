// site/card: the mapping card (SDD-operator CV-O2 *The mapping card*, revised 2026-12-18 on UAT-1: the registrar's
// approval of the Blade Server card, D1–D4 with four clarifications) and the save outcome it shows (CV-O3 *The save
// preview*, *Related blocks*, *Recovery for a blocked relation*, *The save outcome on a card*). A presentation over the
// session: it reads `op.cardBasis()` and composes the fixed texts of RV-O1. It changes nothing: no act, no decision, no
// name or time, no file. Locators: harness/UI-CONTRACT.md, *UAT-1, the mapping card*.
//
// Texts are "parts": arrays of fixed text (strings) and quoted elements ({q: text}); every name, label, key, CURIE and
// time is quoted (RV-O3). `text(parts)` joins them; the view renders each {q} as a quoted element.

import { NO_RELATION } from '../src/core/terms.mjs';

export const Q = (v) => ({ q: String(v) });
const flat = (parts) => (Array.isArray(parts) ? parts.flat(Infinity) : [parts]).filter((p) => p !== null && p !== undefined && p !== false);
/** The text of `parts` (null for null). */
export const text = (parts) => (parts === null || parts === undefined ? null : flat(parts).map((p) => (typeof p === 'string' ? p : p.q)).join(''));

// RV-O1 (2026-12-18): the fixed texts of the card.
export const CONTAINED_HEADING = 'Contained types';
export const COLUMNS = [['llm', 'LLM recommends'], ['previous', 'Previous SDD'], ['selected', 'Selected for saving']];
export const DETAILS_SUMMARY = 'Details: keys, terms and provenance';
export const NO_REPLY_TEXT = 'No checked reply covers it.';
export const YOU_CHOOSE_TEXT = 'The LLM does not recommend it: you choose it.';
export const NO_PREVIOUS_TEXT = 'No previous SDD is open.';
export const NOT_IN_PREVIOUS_TEXT = 'Not in the previous SDD.';
export const NOTHING_SELECTED_TEXT = 'Nothing selected.';
export const CARRIED_VALUE_TEXT = "The previous SDD's value, carried. This is not a new acceptance.";
export const RECOVERY_HEADING = 'What to review, in this order:';
export const RELATED_HEADING = 'Also blocked by the same cause:';
/** RV-O1 (ruled 2026-12-18): the preview forms of the page's own two refusals, without `Nothing was saved`. */
export const unnamedPreview = (act, target) => [`A ${act} act was made with no name (`, Q(target), '), and an SDD records who made each decision. Clear it and make it again with your name.'];
export const notRecordedPreview = (key) => ['This save would not record your decisions as made, on ', key === null || key === undefined ? 'the things' : Q(key), '.'];
export const BLOCKED_ELSEWHERE_TEXT = 'Save is blocked elsewhere; nothing is saved until that is decided.';
export const previewNote = (save) => `Preview: worked out with Save's own validation after your last change. Nothing is written, no decision is recorded, and no name or time changes. ${save} validates again.`;
const KIND = { type: 'type mapping', attribute: 'attribute mapping', reference: 'reference', containment: 'containment' };
const ROLE = { designates: 'names or identifies it', describes: 'states a fact about it', prescribes: 'says what should be done with it' };
const ANSWER_LABEL = { classification: 'Information classification', describes: 'Describes', decision: 'Current decision', outcome: 'Save outcome' };
/** CV-O2: the rows each kind decides, in order: [row, name, field]. */
const ROWS = {
  type: [['recordClass', 'Information classification'], ['referent', 'Describes']],
  attribute: [['iceClass', 'Information classification'], ['about', 'About'], ['role', 'Role'], ['relation', 'Relation']],
  reference: [['relation', 'Relation']],
  containment: [['relation', 'Relation']],
};

/**
 * The card model of an operator session `op` (CV-O2, CV-O3): `items` (key -> the item's title, comparison, relation
 * line, effect lines and outcome), `cards` (type key -> the card's title, containment line and five answers), `sections`
 * (where each card, item and view sits, D1), `placement` (the save check's rows, where a save puts them) and `note` (the
 * preview note, or null while no preview is made). `save` is `Save SDD` or `Save SDD to project`.
 */
export function cardModel(op, { save = 'Save SDD', basis = null } = {}) {
  const B = basis ?? op.cardBasis();
  const { terms, items, final } = B;
  const label = (c) => terms.label(c) ?? c;
  const h8 = (R) => B.reply(R).h;
  const reply = (R) => ['Reply ', Q(h8(R))];
  const by = (x) => Q(typeof x === 'string' && x.length ? x : '—');
  const slotOf = (k) => B.slotOf.get(k);
  const src = (k) => B.source(slotOf(k));
  /** The two type keys a reference or containment connects: [owner or contained type, target or container]. */
  const ends = (k) => { const s = src(k); return slotOf(k).kind === 'containment' ? [s.child, s.container] : [s.owner, s.target]; };
  const typeName = (k) => B.typeName(k);
  /** A type's containment key (a type that is the child of a containment), or null. */
  const containmentOf = new Map();
  for (const x of B.slots) if (x.kind === 'containment') { const c = B.source(x).child; if (!containmentOf.has(c)) containmentOf.set(c, x.key); }
  const kindText = (k) => KIND[slotOf(k).kind];

  // ---------- values (CV-O2 *Readable names*) ----------
  const relV = (r) => (typeof r !== 'string' || r === NO_RELATION ? 'No relation' : Q(label(r)));
  const thingV = (t, cls, fallback) => (t ? [Q(t.label), ' (', Q(label(cls ?? t.class)), ')'] : [Q(fallback)]);
  /** The readable value of `field` of mapping `m` of `key`, from reply `R` (or 'previous'); null when it has none. */
  function valueOf(key, field, m, R) {
    if (!m) return null;
    if (field === 'recordClass') return typeof m.recordClass === 'string' ? Q(label(m.recordClass)) : null;
    if (field === 'iceClass') return m.iceClass === null ? 'None asserted' : typeof m.iceClass === 'string' ? Q(label(m.iceClass)) : null;
    if (field === 'role') return ROLE[m.role] ?? 'None';
    if (field === 'relation') return relV(m.relation);
    if (field === 'referent') {
      const t = R === 'previous' ? B.prevThings.get(key) : B.thingIn(R, m.referent);
      return thingV(t ? { label: t.label } : null, m.referentClass, R === 'previous' ? typeName(key) : m.referent);
    }
    if (field === 'about') {
      if (m.about === 'record') return 'The record itself';
      if (m.about === null || m.about === undefined) return 'Not said';
      const t = R === 'previous' ? B.prevThings.get(m.about) : B.thingIn(R, m.about);
      return thingV(t, null, m.about);
    }
    return null;
  }
  /**
   * The raw value of `field` for the details (CV-O2 Details; S-Q1, 2026-12-18), as the artifact holds it: a class or a
   * relation as `{curie} ({label})`, its CURIE and its label each quoted as everywhere on the page (`sdd:NoRelation (No
   * relation)`); any other value its text, quoted, `null` included. Null for a cell that holds no value (shown `—`, not
   * quoted).
   */
  function rawOf(field, m) {
    if (!m) return null;
    const v = field === 'referent' ? m.referentClass : m[field];
    if (v === undefined) return null;
    return heldParts(v);
  }
  /** A value as the artifact holds it, for the details (S-Q1). */
  function heldParts(v) {
    if (v === NO_RELATION) return [Q(v), ' (No relation)'];
    const t = typeof v === 'string' ? terms.get(v) : null;
    return t ? [Q(v), ' (', Q(t.label), ')'] : Q(typeof v === 'string' ? v : JSON.stringify(v));
  }

  // ---------- the item (CV-O2) ----------
  const model = new Map();
  function selectionOf(key) {
    const d = B.decision(key);
    if (d && d.decision === 'accept') return { state: 'accepted', d };
    if (d && d.decision === 'reject') return { state: 'rejected', d };
    const it = items.get(key);
    if (it && it.carriedRecord && final.has(key)) return { state: 'carried', record: it.carriedRecord };
    // CV-O3 (2026-12-20, second settlement, S5, option B): while a merge that would reopen a carried item with no
    // decision is undetermined, the item is not reopened and keeps its carried value (the save is refused meanwhile, so
    // what it would write does not decide the cell). Until this revision it read `Nothing selected.`
    if (it && it.carriedRecord && !d && !it.reopened) return { state: 'carried', record: it.carriedRecord };
    return { state: 'open' };
  }
  function itemModel(it) {
    const key = it.key, kind = it.kind;
    const prev = B.prevByKey.get(key) ?? null;
    const sel = selectionOf(key);
    const hasChooser = Boolean(it.relation && it.relation.groups);
    const rows = ROWS[kind].filter(([row]) => kind !== 'attribute' || row !== 'relation' || hasChooser || (prev && typeof prev.relation === 'string'));
    const llmMapping = it.reportId !== null && it.mapping ? it.mapping : null;
    const cells = rows.map(([row, name]) => {
      const llm = kind === 'attribute' && row === 'relation' ? { value: YOU_CHOOSE_TEXT, source: null }
        : llmMapping ? { value: valueOf(key, row, llmMapping, it.reportId), source: reply(it.reportId) } : { value: NO_REPLY_TEXT, source: null };
      const previous = !B.previousOpen ? { value: NO_PREVIOUS_TEXT, source: null } : !prev ? { value: NOT_IN_PREVIOUS_TEXT, source: null }
        : { value: valueOf(key, row, prev, 'previous'), source: ['The acceptance by ', by(prev.acceptance && prev.acceptance.by), ', ', Q(prev.acceptance ? prev.acceptance.at : '—'), '.'] };
      let selected;
      if (sel.state === 'accepted') {
        const v = kind === 'attribute' && row === 'relation' ? relV(B.relations.get(key) ?? null) : valueOf(key, row, final.get(key), sel.d.reportId);
        selected = { value: v, source: ['Selected in this session from ', reply(sel.d.reportId), ' by ', by(sel.d.by), '.'] };
      } else if (sel.state === 'carried') {
        selected = { value: valueOf(key, row, sel.record, 'previous'), source: CARRIED_VALUE_TEXT };
      } else if (sel.state === 'rejected') {
        selected = { value: NOTHING_SELECTED_TEXT, source: ['Rejected in this session by ', by(sel.d.by), `. ${save} lists it as open.`] };
      } else if (it.reopened) {
        // 2026-12-20 (Q-M8-13, option A; CV-O3 **A carried item that a merge or split reopens**).
        selected = { value: NOTHING_SELECTED_TEXT, source: reopenedSource(it.reopened.kind, save) };
      } else {
        selected = { value: NOTHING_SELECTED_TEXT, source: `${save} lists it as open.` };
      }
      return { row, name, llm, previous, selected, raw: { llm: rawOf(row, llmMapping), previous: rawOf(row, prev), selected: sel.state === 'accepted' ? rawOf(row, final.get(key)) : sel.state === 'carried' ? rawOf(row, sel.record) : null } };
    });
    // Title.
    const s = src(key);
    let title;
    if (kind === 'type') title = ['What a ', Q(typeName(key)), ' record is'];
    else if (kind === 'containment') title = ['Relationship to ', Q(typeName(s.container))];
    else if (kind === 'reference') title = [Q(s.name ?? key), ', a reference to ', Q(typeName(s.target))];
    else title = [Q(s.name ?? key)];
    // Relation line (references and containments).
    let line = null;
    if (kind === 'reference' || kind === 'containment') {
      const [from, to] = ends(key);
      const selRel = final.has(key) ? final.get(key).relation : null;
      const recRel = llmMapping ? llmMapping.relation : null;
      const relPart = final.has(key) ? relV(selRel) : recRel !== null && recRel !== undefined ? [relV(recRel), ' (recommended, not selected)'] : null;
      if (relPart !== null) {
        const classPart = (t) => {
          const f = final.get(t);
          if (f && f.kind === 'type') return Q(label(f.referentClass));
          const ti = items.get(t);
          if (ti && ti.reportId !== null && ti.mapping && ti.mapping.referentClass) return [Q(label(ti.mapping.referentClass)), ', recommended'];
          return 'no class selected';
        };
        const own = kind === 'containment' ? from : null;
        const endLines = [...new Set([from, to])].filter((t) => t !== own).map((t) => {
          const d = B.decision(t);
          const f = final.get(t);
          const ti = items.get(t);
          let body, shown = null;
          if (d && d.decision === 'accept' && f) { shown = f.referentClass; body = [Q(label(shown)), ', selected in this session from ', reply(d.reportId), '.']; }
          else if (f) { shown = f.referentClass; body = [Q(label(shown)), ', carried from the previous SDD.']; }
          else if (ti && ti.reportId !== null && ti.mapping && ti.mapping.referentClass) { shown = ti.mapping.referentClass; body = [Q(label(shown)), ', recommended in ', reply(ti.reportId), ', not selected.']; }
          else body = 'No class is selected.';
          const p = B.prevByKey.get(t);
          const other = p && typeof p.referentClass === 'string' && p.referentClass !== shown ? [' The previous SDD has ', Q(label(p.referentClass)), '.'] : null;
          return { key: t, text: [Q(typeName(t)), "'s class: ", body, other] };
        });
        line = { from, to, text: [Q(typeName(from)), ' (', classPart(from), ') — ', relPart, ' → ', Q(typeName(to)), ' (', classPart(to), ')'], ends: endLines };
      }
    }
    // Effect lines (D2; clarifications 1 and 2).
    const carriedItem = Boolean(it.carriedRecord);
    const K = KIND[kind];
    const effects = {};
    if (it.canDecide) {
      const rec = llmMapping ? llmMapping.relation : null;
      effects.accept = [
        kind === 'type' ? ['Selects for saving the classification and referent recommended in ', reply(it.reportId), ', as your acceptance.']
          : kind === 'attribute' ? ['Selects for saving the classification, the thing and the role recommended in ', reply(it.reportId), ', as your acceptance.']
            : ['Selects for saving the relation recommended in ', reply(it.reportId), ', ', relV(rec), ', as your acceptance.'],
        carriedItem ? ' It takes the place of the carried value.' : null,
        (kind === 'reference' || kind === 'containment') && (typeof rec !== 'string' || rec === NO_RELATION) ? ' Choose it only if no relation holds.' : null,
        kind === 'type' ? ` Nothing is written until ${save}, which then also records the thing it describes.` : ` Nothing is written until ${save}.`];
      effects.reject = [`Selects nothing for this ${K}: ${save} lists it as open.`, carriedItem ? ' It does not record the carried value.' : null,
        kind === 'type' ? ' Attributes about the thing it describes must then be decided as well.' : null];
    }
    // CV-O2 **Controls and effect lines** (2026-12-20, second settlement, S4, option B): on a reopened item, whose carried
    // value is not selected, Reconsider and Keep as carried read their reopened forms; on a carried item with a decision
    // that clearing would leave reopened, so does Clear decision (RV-O1).
    if (it.canClear) effects.clear = carriedItem && it.reopenedOnClear ? reopenedClearEffect(it.reopenedOnClear.kind, K, save)
      : carriedItem ? "Undoes your decision in this session: the previous SDD's value, with its acceptance, is selected again." : `Undoes your decision in this session: the ${K} is undecided again.`;
    if (it.canKeep) effects.keep = it.reopened ? reopenedKeepEffect(it.reopened.kind, K, save) : `Stops reconsidering: the carried value, with its acceptance, stays selected, and what ${save} records does not change.`;
    if (it.canReconsider) effects.reconsider = it.reopened ? reopenedReconsiderEffect(it.reopened.kind, K, save) : [`Opens this ${K} for a new decision. Next: build a replacement prompt, then check the reply. Until you decide, the carried value stays selected.`,
      kind === 'type' ? ' The carried references and containments that connect it are reconsidered with it.' : null];
    // Details (CV-O2; S-Q1, 2026-12-18: one fixed line each, in this order). `ends` are the mapping's `source` members,
    // `Owner`, `Target` or `Child`, `Container`, `Selector`; `previous` is one line per member of the previous SDD
    // mapping's `provenance`, then of its `acceptance`, in the SDD's order, each value as held.
    const members = (o) => (prev && prev[o] && typeof prev[o] === 'object' ? Object.entries(prev[o]).map(([k, v]) => [o, k, heldParts(v)]) : []);
    const end = (name, v) => [name, v === undefined ? null : heldParts(v)];
    const details = {
      key, raw: cells.map((c) => ({ name: c.name, llm: c.raw.llm, previous: c.raw.previous, selected: c.raw.selected })),
      ends: kind === 'reference' ? [end('Owner', s.owner), end('Target', s.target)] : kind === 'containment' ? [end('Child', s.child), end('Container', s.container), end('Selector', s.selector)] : [],
      reply: it.reportId !== null && it.mapping ? B.reply(it.reportId) : null,
      previous: prev ? [...members('provenance'), ...members('acceptance')] : [],
    };
    // CV-O2 (2026-12-19, UAT-3): a field node's name (the attribute's source name) and its owning type's name.
    return { key, kind, kindText: K, title, rows: cells, line, effects, details, selection: sel.state, outcome: null,
      name: s.name ?? key, typeName: kind === 'attribute' ? typeName(s.owner) : null };
  }
  for (const it of items.values()) model.set(it.key, itemModel(it));

  // ---------- the save preview (CV-O3) ----------
  const p = B.preview;
  const note = p ? previewNote(save) : null;
  const refusal = p && !p.saves ? p : null;
  // S-Q3 (2026-12-18; CV-O3, *The outcome on an item* and (i)): a refusal that names a thing key (E-ACC-UNCONFIRMED,
  // E-ACC-THING-ACT) names no item, even when the key equals a mapping's key (SDD R-S39 keys a type's referent by its
  // type's key): no item shows an outcome for it, and each card's Save outcome is (iv), with Go to {key}.
  const onThing = Boolean(refusal && refusal.key !== null && refusal.key !== undefined && (refusal.code === 'E-ACC-UNCONFIRMED' || refusal.code === 'E-ACC-THING-ACT'));
  const range = refusal && refusal.code === 'E-ACC-RANGE' && refusal.key && slotOf(refusal.key) && ['reference', 'containment'].includes(slotOf(refusal.key).kind) ? B.sameCause(refusal.key) : null;
  const related = new Set(range ? range.related : []);
  /** The link the notice beside Save gives for the refusal (CV-O3), as a target for Go to; null when it gives none. */
  const noticeLink = (() => {
    if (!refusal) return null;
    const place = refusal.place ? refusal.place.kind : null;
    if (refusal.unnamed) {
      const u = refusal.unnamed.place;
      if (u.kind === 'merge') return { label: 'Go to the merge', target: { place: 'merge', merge: `${u.merge.a} ${u.merge.b}` } };
      if (u.kind === 'split') return { label: 'Go to the split', target: { place: 'split', thing: u.token } };
      return { label: ['Go to ', Q(u.key)], key: u.key, target: { place: u.kind, key: u.key, thing: u.token ?? null } };
    }
    if (refusal.key !== null && refusal.key !== undefined) {
      const thing = place === 'thing' || place === 'split' ? (refusal.things && refusal.things[0]) ?? null : null;
      return { label: ['Go to ', Q(refusal.key)], key: refusal.key, target: { place, key: refusal.key, thing } };
    }
    if (!refusal.code) return null;
    if (place === 'merge') return { label: 'Go to the merge', target: { place, merge: `${refusal.place.merge.a} ${refusal.place.merge.b}` } };
    if (place === 'split') return { label: 'Go to the split', target: { place, thing: (refusal.things && refusal.things[0]) ?? null } };
    if (place === 'previous') return { label: 'Go to the previous SDD', target: { place } };
    return null;
  })();
  /** The refusal's own message, quoted; for a refusal of the page with no message, its own text (a key quoted). */
  // CV-O3, RV-O1 (ruled 2026-12-18, UAT1-Q5 option A): `Nothing was saved` is reserved for the notice after a refused
  // press; a preview gives the page's own two refusals in their preview forms. A C-S6 message is quoted as SDD gives it.
  const messageParts = () => {
    if (refusal.message) return [Q(refusal.message)];
    if (refusal.unnamed) return unnamedPreview(refusal.unnamed.act, refusal.unnamed.target);
    if (refusal.notRecorded) return notRecordedPreview(refusal.unrecorded);
    if (refusal.code) return [refusal.code, ' ', Q(refusal.key ?? '—')];
    return [refusal.text ?? '—'];
  };
  const termLabels = (iris) => (iris && iris.length ? iris.map((i) => label(terms.curieOfIri(i) ?? i)) : null);
  const joined = (list) => (list ? list.flatMap((x, i) => (i ? [' and ', Q(x)] : [Q(x)])) : 'anything');
  /** CV-O3: the cause sentence for E-ACC-RANGE on a reference or containment. */
  const causeParts = () => {
    const c = range.cause;
    const t = terms.get(c.relation);
    const [from, to] = ends(refusal.key);
    const side = c.side === 'domain' ? t.domain : t.range;
    return ['"', Q(label(c.relation)), '" relates ', joined(termLabels(t.domain)), ' to ', joined(termLabels(t.range)), '. ', Q(typeName(c.type)), "'s selected class, ",
      Q(label(c.referentClass)), ', is not ', joined(termLabels(side)), ', so "', Q(typeName(from)), ' — ', Q(label(c.relation)), ' → ', Q(typeName(to)), '" cannot be saved.'];
  };
  if (refusal && !onThing && refusal.key && model.has(refusal.key) && (refusal.place ? ['item', null, undefined].includes(refusal.place.kind) : true) &&
      (refusal.rows === null || (B.placement.itemRows.get(refusal.key) || []).length > 0)) {
    const m = model.get(refusal.key);
    const it = items.get(refusal.key);
    const o = { head: `Save blocked by this ${m.kindText}.`, link: null, cause: null, recovery: null, related: null, message: null, hint: false, note };
    if (range) {
      const c = range.cause;
      const T = typeName(c.type);
      const cls = label(c.referentClass);
      const [from, to] = ends(refusal.key);
      o.cause = causeParts();
      const d = B.decision(c.type);
      const pv = B.prevByKey.get(c.type);
      const other = pv && typeof pv.referentClass === 'string' && pv.referentClass !== c.referentClass ? label(pv.referentClass) : null;
      const review = ['1. First, review ', Q(T), "'s classification: it is ", Q(cls), ', ',
        d && d.decision === 'accept' ? ['selected in this session from ', reply(d.reportId)] : 'carried from the previous SDD', '.',
        other !== null ? [' The previous SDD has ', Q(other), '.'] : null, ' ',
        d && other !== null ? ['If ', Q(cls), ' is not what you meant, Clear decision on ', Q(T), "'s type mapping: it goes back to the previous SDD's ", Q(other), ', and this relation is checked against that.']
          : ['If ', Q(cls), ' is not what you meant, decide ', Q(T), "'s type mapping again."]];
      const selRel = final.has(refusal.key) ? final.get(refusal.key).relation : null;
      const options = [];
      if (it.canDecide) options.push({ option: 'reject', text: `Reject it: nothing is recorded for it, and ${save} lists it as open for a later decision.` });
      const rec = it.canDecide && it.mapping ? it.mapping.relation : null;
      if (typeof rec === 'string' && rec !== selRel) {
        options.push({ option: 'accept', text: rec === NO_RELATION
          ? ['Or Accept ', reply(it.reportId), "'s No relation, but only if you judge that no relation holds between ", Q(typeName(from)), ' and the ', Q(typeName(to)), ' that lists it. That is a statement of meaning, not a way to pass the check.']
          : ['Or Accept ', reply(it.reportId), "'s \"", Q(label(rec)), '", but only if "', Q(typeName(from)), ' — ', Q(label(rec)), ' → ', Q(typeName(to)), '" is what you mean. That is a statement of meaning, not a way to pass the check.'] });
      }
      if (it.canReconsider) options.push({ option: 'reconsider', text: 'Reconsider it to decide it again. Next: build a replacement prompt, then check the reply.' });
      if (it.reconsidered && it.reportId === null) options.push({ option: 'new-reply', text: 'It needs a new reply first: build a replacement prompt, then check the reply.' });
      o.recovery = { heading: RECOVERY_HEADING, review, link: c.type,
        decide: ['2. If ', Q(T), "'s class stays ", Q(cls), `, this ${m.kindText} must be decided again, because "`, Q(label(c.relation)), '" cannot hold:'], options };
      if (range.related.length) {
        o.related = {
          heading: RELATED_HEADING,
          blocks: range.related.map((k) => {
            const sk = slotOf(k), ss = src(k);
            return { key: k, text: sk.kind === 'containment' ? [Q(typeName(ss.child)), "'s relationship to ", Q(typeName(ss.container))] : [Q(typeName(ss.owner)), "'s ", Q(ss.name ?? k)] };
          }),
          note: `Deciding only this ${m.kindText} does not unblock them.`,
        };
      }
    } else if (refusal.code === 'E-ACC-ABOUT') {
      o.message = messageParts();
      o.hint = true;
    } else {
      o.message = messageParts();
    }
    m.outcome = o;
  }
  if (range) {
    for (const k of range.related) {
      const m = model.get(k);
      if (m) m.outcome = { head: `Save is also blocked by this ${m.kindText}, by the same cause as `, headKey: refusal.key, link: refusal.key, cause: null, recovery: null, related: null, message: null, hint: false, note };
    }
  }
  for (const m of model.values()) if (m.outcome && m.outcome.headKey) m.outcome.head = [m.outcome.head, Q(m.outcome.headKey), '.'];
  // CV-O3 (2026-12-20, Q-M8-13, option A; widens *The outcome on an item*): while a preview is made and would save, a
  // carried item that a merge or split reopens shows its outcome, then the preview note.
  if (p && p.saves) {
    for (const m of model.values()) {
      const it = items.get(m.key);
      if (it && it.reopened && !m.outcome) m.outcome = { head: reopenedOutcome(m.kindText), link: null, cause: null, recovery: null, related: null, message: null, hint: false, note };
    }
  }

  // ---------- the type card (CV-O2) ----------
  const cards = new Map();
  const typeKeys = new Set();
  for (const it of items.values()) {
    if (it.kind === 'type') typeKeys.add(it.key);
    if (it.kind === 'containment') typeKeys.add(src(it.key).child);
  }
  /** `Selected in this session …` or `Carried from the previous SDD: …` for an answer's selected value. */
  const answerSource = (k) => {
    const sel = selectionOf(k);
    if (sel.state === 'accepted') return ['Selected in this session from ', reply(sel.d.reportId), ' by ', by(sel.d.by), '.'];
    const a = sel.record && sel.record.acceptance;
    return ['Carried from the previous SDD: the acceptance by ', by(a && a.by), ', ', Q(a ? a.at : '—'), '. This is not a new acceptance.'];
  };
  const stateOf = (k) => {
    const it = items.get(k);
    const sel = selectionOf(k);
    if (sel.state === 'accepted') return ['selected in this session from ', reply(sel.d.reportId), ' by ', by(sel.d.by)];
    if (sel.state === 'rejected') return ['rejected in this session by ', by(sel.d.by)];
    if (sel.state === 'carried') return it.reconsidered ? 'carried from the previous SDD, reconsidered' : 'carried from the previous SDD';
    return 'undecided';
  };
  const relAnswer = (k, r) => (typeof r !== 'string' || r === NO_RELATION ? 'No relation' : (() => { const [a, b] = ends(k); return [Q(typeName(a)), ' — ', Q(label(r)), ' → ', Q(typeName(b))]; })());
  for (const t of typeKeys) {
    const c = containmentOf.get(t) ?? null;
    const ti = items.get(t), ci = c ? items.get(c) : null;
    const answer = (name, labelParts, key, field) => {
      const it = key ? items.get(key) : null;
      const sel = key ? selectionOf(key) : { state: 'open' };
      let rec = null, selected = null;
      if (it && it.reportId !== null && it.mapping) rec = field === 'relation' ? relAnswer(key, it.mapping.relation) : valueOf(key, field, it.mapping, it.reportId);
      if (sel.state === 'accepted') selected = field === 'relation' ? relAnswer(key, final.get(key).relation) : valueOf(key, field, final.get(key), sel.d.reportId);
      else if (sel.state === 'carried') selected = field === 'relation' ? relAnswer(key, sel.record.relation) : valueOf(key, field, sel.record, 'previous');
      const showRec = rec !== null && (selected === null || text(rec) !== text(selected));
      return {
        answer: name, label: labelParts,
        recommended: showRec ? ['Recommended in ', reply(it.reportId), ': ', rec] : null,
        selected: selected !== null ? ['Selected: ', selected] : null, source: selected !== null ? answerSource(key) : null,
        nothing: selected === null ? NOTHING_SELECTED_TEXT : null,
      };
    };
    const container = c ? src(c).container : null;
    const answers = [
      answer('classification', ANSWER_LABEL.classification, ti ? t : null, 'recordClass'),
      answer('describes', ANSWER_LABEL.describes, ti ? t : null, 'referent'),
    ];
    if (c) answers.push(answer('relationship', ['Relationship to ', Q(typeName(container))], ci ? c : null, 'relation'));
    answers.push({ answer: 'decision', label: ANSWER_LABEL.decision, text: ['Type mapping: ', stateOf(t), '.', c ? [' Containment: ', stateOf(c), '.'] : null] });
    // Answer 5 (CV-O3, *The save outcome on a card*).
    let out;
    const mine = [t, c].filter(Boolean);
    if (!p) out = { text: `No preview yet: ${save} is not available.`, link: null, note: null };
    else if (p.saves) {
      out = { text: mine.map((k) => { const s = selectionOf(k).state; return `If saved now, the ${kindText(k)} ${s === 'accepted' ? 'is recorded as you selected it.' : s === 'carried' ? 'is recorded as carried from the previous SDD.' : 'is listed as open.'}`; }).join(' '), link: null, note };
    } else if (!onThing && refusal.key && mine.includes(refusal.key)) {
      out = { text: [`Save blocked by this card's ${kindText(refusal.key)}.`, ' ', range && refusal.key === c ? causeParts() : messageParts()], link: null, note };
    } else if (range && range.cause.type === t) {
      out = { text: ['Save blocked: ', Q(refusal.key), " cannot be saved with this type's selected class, ", Q(label(range.cause.referentClass)), '.'], link: { label: ['Go to ', Q(refusal.key)], key: refusal.key, target: { place: 'item', key: refusal.key } }, note };
    } else if (range && mine.some((k) => related.has(k))) {
      const k = mine.find((x) => related.has(x));
      out = { text: [`Save blocked: this card's ${kindText(k)} is blocked by the same cause as `, Q(refusal.key), '.'], link: { label: ['Go to ', Q(refusal.key)], key: refusal.key, target: { place: 'item', key: refusal.key } }, note };
    } else if (refusal.notReady) {
      // CV-O3 (2026-12-19, UAT-3, A merge not ready to save): form (iv) reads that text, then Go to the merge (to M's note).
      out = { text: notReadyText(refusal.notReady.fields), link: { label: 'Go to the merge', target: { place: 'merge', merge: refusal.notReady.id } }, message: null, note };
    } else {
      // CV-O3 (iv), clarified 2026-12-18: a refusal the notice gives with no link has no row on the page; its message,
      // quoted, follows the text.
      out = { text: BLOCKED_ELSEWHERE_TEXT, link: noticeLink, message: noticeLink ? null : messageParts(), note };
    }
    answers.push({ answer: 'outcome', label: ANSWER_LABEL.outcome, ...out });
    cards.set(t, { key: t, containment: c, title: [Q(typeName(t))], contained: c ? ['Its records are listed inside ', Q(typeName(container)), ' records.'] : null, answers });
  }

  // ---------- where cards, items and views sit (CV-O2 *Where a card sits*, D1) ----------
  const placeOf = new Map();
  const rv = B.rv;
  const cardFor = (t, here) => ({
    type: t,
    members: [t, containmentOf.get(t) ?? null].filter((k) => k && items.has(k)).map((k) => ({ key: k, view: !here.has(k) })),
  });
  const groups = rv.groups.map((g) => {
    const here = new Set([...g.blocks.flatMap((b) => b.items), ...g.record.items, ...g.notSaid.items, ...g.others].map((it) => it.key));
    for (const k of here) placeOf.set(k, { kind: 'reply', reportId: g.reportId, h: h8(g.reportId) });
    const typesHere = new Set(g.blocks.flatMap((b) => b.items).filter((it) => it.kind === 'type').map((it) => it.key));
    const contained = [];
    for (const it of g.others) {
      if (it.kind !== 'containment') continue;
      const child = src(it.key).child;
      if (!typesHere.has(child) && !contained.includes(child)) contained.push(child);
    }
    return {
      reportId: g.reportId, sha: g.reportSha,
      blocks: g.blocks.map((b) => ({ token: b.token, name: b.name, cards: b.items.filter((it) => it.kind === 'type').map((it) => cardFor(it.key, here)), items: b.items.filter((it) => it.kind !== 'type').map((it) => it.key) })),
      contained: contained.map((t) => cardFor(t, here)),
      references: g.others.filter((it) => it.kind === 'reference').map((it) => it.key),
      record: g.record.items.map((it) => it.key), notSaid: g.notSaid.items.map((it) => it.key),
    };
  });
  const listed = (list, kind) => {
    const here = new Set(list.map((it) => it.key));
    for (const k of here) placeOf.set(k, { kind });
    const out = [], done = new Set();
    for (const it of list) {
      const t = it.kind === 'type' ? it.key : it.kind === 'containment' ? src(it.key).child : null;
      if (t === null) { out.push({ item: it.key }); continue; }
      if (done.has(t)) continue;
      done.add(t);
      out.push({ card: cardFor(t, here) });
    }
    return out;
  };
  const sections = { groups, carried: listed(rv.carried, 'carried'), loose: listed(rv.loose, 'loose') };
  /** CV-O2 (D1): where an item's controls are, for a view: `in Reply {h}`, `under Carried from the previous SDD` or `among the items no checked reply covers`. */
  const whereOf = (k) => {
    const l = placeOf.get(k);
    if (!l) return null;
    return l.kind === 'reply' ? ['in ', reply(l.reportId)] : l.kind === 'carried' ? 'under Carried from the previous SDD' : 'among the items no checked reply covers';
  };
  for (const m of model.values()) m.pointer = [`This ${m.kindText}'s controls are `, whereOf(m.key), '.'];

  // CV-O3 (clarified 2026-12-18; UI-CONTRACT *A refusal with no place*): a refusal the notice gives with no link has no
  // row of the save check; a row with no place of its own is shown in the outcome area only when the notice links to it.
  const outsideRows = refusal && noticeLink ? B.placement.rows : [];
  return { items: model, cards, sections, placement: B.placement, outsideRows, noticeLink, preview: p, note, placeOf };
}

/** CV-O2 (D1): the note on a type card inside a thing's block. 2026-12-19 (UAT-3, UAT3-Q3 B): it names no id. */
export const THING_ACTS_NOTE = "The acts on this thing are on its block, above this card; they are not acts on this card's mappings.";

// ---------- UAT-3, merge clarity (CV-O2 *The planned structure*, CV-O3 *A merge not ready to save*; RV-O1) ----------

/**
 * `{a} and {b}`, `{a}, {b} and {c}`, no comma before `and`. A name given as a string is one quoted part; a name given
 * as parts (fieldNameList's `{type}'s {name}`) keeps its own parts.
 */
export const joinNames = (names) => names.flatMap((n, i) => {
  const name = Array.isArray(n) ? n : [Q(n)];
  return i === 0 ? name : [i === names.length - 1 ? ' and ' : ', ', ...name];
});
/**
 * The names of a list of fields as plain text (an aria-label): the source name, or `{type}'s {name}` where two of the
 * list share a name. `fields`: [{name, type}]. A text the page shows uses fieldNameList.
 */
export function fieldNames(fields) {
  const count = new Map();
  for (const f of fields) count.set(f.name, (count.get(f.name) ?? 0) + 1);
  return fields.map((f) => (count.get(f.name) > 1 ? `${f.type}'s ${f.name}` : f.name));
}
/** A field name as parts: `{type}'s {name}` keeps the two names quoted. */
export const fieldNameParts = (f, dup) => (dup ? [Q(f.type), "'s ", Q(f.name)] : [Q(f.name)]);
/**
 * J-M8-13 (2026-12-19; RV-O1, PR-O4(b)): the names of a list of fields as parts, as a figure, the dialog or the fields to
 * review show them: each its source name quoted, or, where two of the list share a name, `{type}` and `{name}` each
 * quoted with the page's `'s ` between them, as the field node shows it. Never `{type}'s {name}` as one quoted element.
 */
export function fieldNameList(fields) {
  const count = new Map();
  for (const f of fields) count.set(f.name, (count.get(f.name) ?? 0) + 1);
  return fields.map((f) => fieldNameParts(f, count.get(f.name) > 1));
}
export const STRUCTURE_PLANNED = 'Planned structure: the decisions below do not yet support saving it.';
export const structureSelected = (save) => `Structure selected for saving: nothing is written until ${save}.`;
export const STRUCTURE_LEGEND = 'Each line shows which thing a source field describes. It adds no ontology relation.';
export const ONE_PLANNED_THING = 'One planned thing:';
export const NO_FIELD_IN_SECTION = 'No field about this thing is shown in this section.';
/** A field node's status: `undecided`, `selected for saving by {name}`, `rejected by {name}`, `carried from the previous SDD`[`, reconsidered`]. */
export const fieldStatus = (state, by) => (state === 'selected' ? ['selected for saving by ', Q(by ?? '—')]
  : state === 'rejected' ? ['rejected by ', Q(by ?? '—')]
    : state === 'carried' ? 'carried from the previous SDD'
      : state === 'reconsidered' ? 'carried from the previous SDD, reconsidered' : 'undecided');
/** Whether an item's selection (the card's) is selected for saving: accepted in this session, or carried with no decision in it. */
export const selectedForSaving = (selection) => selection === 'accepted' || selection === 'carried';
/** `{label} ({class})`, both quoted. */
export const thingParts = (label, classLabel) => [Q(label ?? '—'), ' (', Q(classLabel ?? '—'), ')'];
/** The merge status: `Merge planned: {fields} will describe the same {class}.` (or `… the same thing.`, or the fewer-than-two text). */
export function mergeStatus(names, classLabel) {
  if (names.length < 2) return 'Merge planned: these two proposed things will be one thing.';
  return ['Merge planned: ', joinNames(names), classLabel !== null ? [' will describe the same ', Q(classLabel), '.'] : ' will describe the same thing.'];
}
export const UNDO_MERGE = 'Undo merge';
export const UNDO_MERGE_EFFECT = 'Undoes the merge: the two things and their fields are shown apart again. Your Accept and Reject decisions on the fields do not change.';
/** CV-O3: `This merge is not ready to save. Review the {fields} mappings, or undo the merge.` (one field: `… the {field} mapping, …`). */
export function notReadyText(fields) {
  const names = fieldNameList(fields);
  return ['This merge is not ready to save. Review the ', joinNames(names), names.length === 1 ? ' mapping, or undo the merge.' : ' mappings, or undo the merge.'];
}
export const NOT_READY_DIAGNOSTIC_SUMMARY = "Details: the save check's diagnostic";
export const mergeDialogTitle = (thing) => ['Merge ', thing, ' with'];
export const MERGE_DIALOG_INTRO = 'Merge only if both are the same thing. Sharing a class alone does not make two things the same thing.';
export const choiceFields = (names) => (names.length ? ['Fields: ', joinNames(names)] : 'No field is shown with it.');
export const inReply = (h) => ['In Reply ', Q(h)];
export const mergeEffect = (self, chosen, names) => ['Merging says that ', self, ' and ', chosen, ' are the same thing.', names.length >= 2 ? [' ', joinNames(names), ' will then describe one thing.'] : null];
export const MERGE_NO_ACCEPT = 'Merging accepts no mapping. You still decide each field on its own.';
export const thingRef = (face) => (face.known ? [Q(face.name)] : [Q(face.name), ' of Reply ', Q((face.reportSha ?? '').slice(0, 8))]);
// ---------- the registrar's decision round of 2026-12-20 (CV-O2, CV-O3; RV-O1) ----------

/**
 * Q-M8-13, option A: a reopened carried item's decision text. `r` is the session's {kind, thing, survivor} (faces),
 * `name` the carried record's `acceptance.by`, quoted as the record's history: no act of this session is named.
 */
export const reopenedDecision = (r, name, save) => (r.kind === 'merge'
  ? ["Open after the merge: the previous SDD's acceptance by ", Q(name ?? '—'), ' is about ', thingParts(r.thing.label, r.thing.classLabel), ', which the merge puts into ',
    thingParts(r.survivor.label, r.survivor.classLabel), `. A carried mapping is saved only as it was, so ${save} lists this item as open. It is included in the next Build prompt: decide it on a reply that covers it, or undo the merge to keep the carried acceptance.`]
  : ["Open after the split: the previous SDD's acceptance by ", Q(name ?? '—'), ' is about ', thingParts(r.thing.label, r.thing.classLabel),
    `, and the split moves this field to a new thing. A carried mapping is saved only as it was, so ${save} lists this item as open. It is included in the next Build prompt: decide it on a reply that covers it, or clear the split to keep the carried acceptance.`]);
/** Its `Selected for saving` cells' source. */
export const reopenedSource = (kind, save) => `The carried value is not saved after the ${kind}: ${save} lists it as open.`;
/** Its field node's status. */
export const reopenedStatus = (kind) => `open after the ${kind}`;
/** Its outcome in the save preview, while the preview would save. */
export const reopenedOutcome = (kindText) => `If saved now, this ${kindText} is listed as open.`;
/** P-Q1: the reason Undo merge is disabled while a split depends on the merge; `fields` [{name, type}]. */
export const undoBlockedText = (fields) => ['This merge cannot be undone while the split that moved ', joinNames(fieldNameList(fields)), ' stands. Clear decision on that split first, then Undo merge.'];

/** CV-O2: the heading of an item's controls. */
export const controlsHeading = (kindText) => `Decide this ${kindText} only`;
/**
 * 2026-12-20 (second settlement, S4, option B; RV-O1): the effect lines of a reopened item's Reconsider and Keep as
 * carried, and of Clear decision on a carried item that clearing would leave reopened. `kind` is 'merge' or 'split',
 * `K` the item's kind text, `save` the save button's name.
 */
const UNDONE = { merge: 'the merge is undone', split: 'the split is cleared' };
export const reopenedReconsiderEffect = (kind, K, save) => `Marks this ${K} for a new decision. Nothing changes while the ${kind} stands: ${save} lists this ${K} as open. If ${UNDONE[kind]} before you decide, the carried value is what will be saved unless you decide again, and the next Build prompt includes it.`;
export const reopenedKeepEffect = (kind, K, save) => `Stops reconsidering. Nothing changes while the ${kind} stands: ${save} lists this ${K} as open, and the next Build prompt includes it. If ${UNDONE[kind]} before you decide, the carried value, with its acceptance, is saved again.`;
export const reopenedClearEffect = (kind, K, save) => `Undoes your decision in this session. While the ${kind} stands, the carried value is not saved: ${save} lists this ${K} as open.`;
