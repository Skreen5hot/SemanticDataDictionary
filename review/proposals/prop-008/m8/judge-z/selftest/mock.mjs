// Task Z self-test (the judge, Claude, an agent, at the direction of Aaron Damiano, registrar and product owner, relayed
// by the SDD orchestrator): a page written from the UI contract's "UAT-3, merge clarity" rows and CV-O2/CV-O3's texts
// only, in the states of W-PRO8-Δ24 (two things), Δ26 (t2 merged into t1, nothing accepted) and Δ28 (merged, Name
// accepted, Cost Center rejected). It is not the product page and shares no code with it.
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const Q = (t) => `<span data-quoted>${esc(t)}</span>`;
export const T1 = { id: 't1', label: 'an organizational unit', cls: 'Organization' };
export const T2 = { id: 't2', label: 'the cost center an organization is charged to', cls: 'Organization' };
export const NAME = 'at:Organization/Name', CC = 'at:Organization/Cost Center', ORG = 'ot:Organization';
export const PREVIEW = "Preview: worked out with Save's own validation after your last change. Nothing is written, no decision is recorded, and no name or time changes. Save SDD validates again.";
const UNDO_EFFECT = 'Undoes the merge: the two things and their fields are shown apart again. Your Accept and Reject decisions on the fields do not change.';
const LEGEND = 'Each line shows which thing a source field describes. It adds no ontology relation.';
const PLANNED = 'Planned structure: the decisions below do not yet support saving it.';
const NAMES = { [NAME]: 'Name', [CC]: 'Cost Center' };
const join_ = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const statusOf = (d) => (!d ? 'undecided' : d[0] === 'accept' ? `selected for saving by ${d[1]}` : `rejected by ${d[1]}`);
const decText = (d) => (!d ? '' : `${d[0] === 'accept' ? 'Accepted' : 'Rejected'} by ${Q(d[1])}`);
const line = (t) => `<span data-testid="structure-thing-line">${Q(t.label)} (${Q(t.cls)})</span>`;
const desc = (t) => `${t.label} (${t.cls})`;

/** `st`: { merged, dec: { key: ['accept'|'reject', name] }, notReady: [field names] | null, rowInView, caption, idInView,
 *  fieldTag, statusOverride: { key: text }, undoClearsName, clearButton } */
function body(st) {
  const fieldTag = st.fieldTag || 'button';
  const shownOn = st.showOn === 't2' ? T2 : T1; const mThings = st.blockOrder && shownOn === T2 ? [T2, T1] : [T1, T2]; const mKeys = mThings[0] === T1 ? [NAME, CC] : [CC, NAME];
  const field = (k, thing) => { const s = st.statusOverride?.[k] ?? statusOf(st.dec[k]); const nm = NAMES[k];
    const tag = fieldTag; const attrs = tag === 'button' ? '' : '';
    return `<${tag} data-testid="structure-field" data-key="${k}" aria-label="${esc(`${nm}: ${s}. Describes ${desc(thing)}.`)}"${attrs}><span data-testid="structure-field-name">${Q(nm)}</span> <span data-testid="structure-field-status">${esc(s)}</span></${tag}><span data-testid="structure-link" aria-hidden="true"></span>`; };
  const item = (k) => `<div data-testid="item" data-key="${k}" tabindex="-1"><details data-testid="item-review"><summary><span data-testid="item-title">${Q(NAMES[k] || 'Organization')}</span></summary><table data-testid="values"><tr data-testid="value-row"><td data-column="llm"><span data-testid="value">x</span></td></tr></table><span data-testid="effect" id="e-${k.replace(/\W/g, '')}">Nothing is written until Save SDD.</span></details><span data-testid="decision">${decText(st.dec[k])}</span><div data-testid="controls"><button aria-describedby="e-${k.replace(/\W/g, '')}">Accept</button><button>Reject</button></div></div>`;
  const card = (nr) => `<div data-testid="type-card" data-key="${ORG}"><div data-testid="answer" data-answer="decision">Current decision</div><div data-testid="answer" data-answer="outcome"><span data-testid="outcome-text">${nr ? nr : 'Save is blocked elsewhere; nothing is saved until that is decided.'}</span> <a href="#" data-testid="outcome-link">Go to the merge</a> <span data-testid="preview-note">${PREVIEW}</span></div><p data-testid="thing-acts-note">The acts on this thing are on its block, above this card; they are not acts on this card's mappings.</p>${item(ORG)}</div>`;
  const details = (t) => `<details data-testid="thing-details"><summary>Details: keys, terms and provenance</summary><span data-testid="thing-id">${Q(t.id)}</span> <span data-testid="thing-class">${Q('cco:ont00001180')} (${Q(t.cls)})</span><div role="region" aria-label="From the LLM's reply"><span data-testid="thing-label">${Q(t.label)}</span></div></details>`;
  const caption = st.caption || PLANNED;
  const fig = (things, keys) => `<figure data-testid="structure"><figcaption><span data-testid="structure-caption">${esc(caption)}</span> <span data-testid="structure-legend">${LEGEND}</span></figcaption><button data-testid="structure-thing">${things.length === 2 ? '<span data-testid="structure-merged">One planned thing:</span> ' : ''}${things.map(line).join(' ')}${st.idInView ? ` <span>${things[0].id}</span>` : ''}</button>${keys.map((k) => field(k, things[0])).join('')}</figure>`;
  const nrHtml = st.notReady ? `This merge is not ready to save. Review the ${st.notReady.length === 1 ? `${Q(st.notReady[0])} mapping` : `${join_(st.notReady.map(Q))} mappings`}, or undo the merge.` : null;
  const nrText = st.notReady ? (st.notReady.length === 1 ? `This merge is not ready to save. Review the ${st.notReady[0]} mapping, or undo the merge.` : `This merge is not ready to save. Review the ${join_(st.notReady)} mappings, or undo the merge.`) : null;
  const row = `<div data-testid="problem-row" data-save-check>${Q('E-ACC-THING-ACT')} · — · ${Q('A merge, split or confirmation of these decisions names no thing of this act in a way R-S39 does not admit.')}</div>`;
  const note = `<div data-testid="merge-note" tabindex="-1"><p data-testid="merge-status">Merge planned: ${mKeys.map((k) => Q(NAMES[k])).join(' and ')} will describe the same ${Q('Organization')}.</p>${nrHtml ? `<p data-testid="merge-not-ready">${nrHtml}</p><p data-testid="preview-note">${PREVIEW}</p>` : ''}${st.rowInView ? row : ''}<button aria-describedby="undo-eff" data-act="undo">Undo merge</button>${st.clearButton ? '<button>Clear decision</button>' : ''} <span id="undo-eff" data-testid="effect" data-for="undo-merge">${UNDO_EFFECT}</span><details data-testid="merge-details"><summary>Details: keys, terms and provenance</summary><p data-testid="merge-note-text">${Q('t2')} and ${Q('t1')} are to be merged; the key they will be saved as is not yet determined.</p><div data-testid="merged-thing">${Q('t2')} ${Q('cco:ont00001180')} (${Q('Organization')})<div role="region" aria-label="From the LLM's reply"><span data-testid="thing-label">${Q(T2.label)}</span></div></div>${st.notReady && !st.rowInView ? row : ''}</details></div>`;
  // Task AA (UAT3-B1): the merge shown on t1's block (default) or on t2's (`showOn: 't2'`, as when t2 survives); its thing
  // and field order the merge's (t1 chosen, t2 pressed), or, mutated (`blockOrder`), the block's own thing first
  const block = (t, keys, withNote) => `<div data-testid="thing" data-thing="${t.id}" data-report="R">${st.noFigure ? '' : fig(withNote ? mThings : [t], keys)}${details(t)}${withNote ? note : ''}${(withNote || (!st.merged && t === T1)) ? card(st.merged ? nrText : null) : ''}${keys.map(item).join('')}</div>`;
  return `<input aria-label="Your name" value="Aaron Damiano"><div data-testid="things"><section data-testid="reply" data-report="R">${st.merged ? block(shownOn, mKeys, true) : block(T1, [NAME], false) + block(T2, [CC], false)}</section></div>`;
}
export function mockHtml(st) {
  const after = { ...st, merged: false, notReady: null, dec: { ...st.dec } }; if (st.undoClearsName) delete after.dec[NAME];
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>mock</title></head><body>${body(st)}<script>
const AFTER = ${JSON.stringify(body(after))};
document.addEventListener('click', (e) => {
  const f = e.target.closest('[data-testid="structure-field"]'); if (f) { const it = document.querySelector('[data-testid="item"][data-key="' + f.dataset.key + '"]'); it.querySelector('[data-testid="item-review"]').open = true; it.scrollIntoView(); it.focus(); return; }
  const t = e.target.closest('[data-testid="structure-thing"]'); if (t) { const b = t.closest('[data-testid="thing"]'); const d = b.querySelector('[data-testid="thing-details"]'); d.open = true; const md = b.querySelector('[data-testid="merge-details"]'); if (md) md.open = true; d.querySelector('summary').focus(); return; }
  const u = e.target.closest('button[data-act="undo"]'); if (u) { document.body.querySelectorAll(':scope > :not(script)').forEach((x) => x.remove()); document.body.insertAdjacentHTML('afterbegin', AFTER); document.querySelector('[data-thing="t1"] [data-testid="structure-thing"]').focus(); }
});
</script></body></html>`;
}
