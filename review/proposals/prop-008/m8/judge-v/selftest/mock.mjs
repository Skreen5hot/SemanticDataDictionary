// A mock of the UAT-2 saved view, written by the judge from harness/UI-CONTRACT.md's UAT-2 rows and CV-O4 only, to
// self-test the Task V checker (not a page; no page code was read). Task W: `read-only` is the pane header's marker, as the UI
// contract's row "An SDD open" gives it (until Task W the mock made it a container, the misreading Task W found).
import { readFileSync } from 'node:fs';
export function mockHtml(j, termLabel, { form = 'review', unresolvedOk = true, mutate = null } = {}) {
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const Q = (t) => `<span data-quoted>${esc(t)}</span>`;
  const types = j.mappings.filter((m) => m.kind === 'type'); const names = new Map(types.map((m) => [m.key, m.source.name]));
  const dv = (v, term) => (term ? `${Q(v)} (${Q(termLabel(v))})` : Q(v === null ? 'null' : String(v)));
  const prov = (m) => [...Object.entries(m.provenance).map(([k, v]) => `Saved provenance.${k}: ${dv(v)}`), ...Object.entries(m.acceptance).map(([k, v]) => `Saved acceptance.${k}: ${dv(v)}`)];
  const det = (lines, tid) => `<details data-testid="${tid}"><summary>Details: keys, terms and provenance</summary>${lines.map((l) => `<div data-testid="detail-line">${l}</div>`).join('')}</details>`;
  const end = (e, k) => (names.has(k) ? `<a href="#" data-testid="rel-end" data-end="${e}" data-node="${esc(k)}">${Q(names.get(k))}</a>` : `<span data-testid="rel-end" data-end="${e}" data-unresolved data-node="${esc(k)}">${Q(k)} (not resolved: this SDD has no type mapping for it)</span>`);
  const rels = j.mappings.filter((m) => m.kind === 'reference' || m.kind === 'containment');
  const relText = (m) => { const ref = m.kind === 'reference'; const s = ref ? m.source.owner : m.source.child, t = ref ? m.source.target : m.source.container;
    return `<div data-testid="rel-text">${ref ? Q(m.source.name) : 'Containment'}: ${end('source', s)} → ${Q(termLabel(m.relation))} → ${end('target', t)}${ref && s === t ? `, in the ${Q(m.source.name)} role` : ''}</div>`; };
  const acc = (a) => `<span data-testid="accepted-by">${Q(a.by)}, ${Q(a.at)}</span>`;
  const relRow = (m) => { const ref = m.kind === 'reference'; const s = ref ? m.source.owner : m.source.child, t = ref ? m.source.target : m.source.container;
    return `<div data-testid="rel-row" data-key="${esc(m.key)}" data-kind="${m.kind}">${relText(m)}${acc(m.acceptance)}${det([`Key: ${Q(m.key)}`, ...(ref ? [`Owner: ${Q(s)}`, `Target: ${Q(t)}`] : [`Child: ${Q(s)}`, `Container: ${Q(t)}`]), ...('selector' in m.source ? [`Selector: ${Q(m.source.selector)}`] : 'attribute' in m.source ? [`Attribute: ${Q(m.source.attribute)}`] : []), `Saved relation: ${dv(m.relation, true)}`, ...prov(m)], 'rel-details')}</div>`; };
  const card = (m) => { const th = j.things.find((t) => t.key === m.key); const out = rels.filter((r) => (r.kind === 'reference' ? r.source.owner : r.source.child) === m.key), inc = rels.filter((r) => (r.kind === 'reference' ? r.source.target : r.source.container) === m.key);
    const conn = out.length || inc.length ? `${out.length ? `<div data-testid="outgoing"><h4>Outgoing (${out.length})</h4>${out.map(relRow).join('')}</div>` : ''}${inc.length ? `<div data-testid="incoming"><h4>Incoming (${inc.length})</h4>${inc.map(relRow).join('')}</div>` : ''}` : '<p data-testid="no-relationships">No relationships mapped</p>';
    const tl = [`Key: ${Q(m.key)}`, `Saved recordClass: ${dv(m.recordClass, true)}`, `Saved referentClass: ${dv(m.referentClass, true)}`, ...prov(m), `Saved thing key: ${Q(th.key)}`, `Saved thing class: ${dv(th.class, true)}`, `Saved thing label: ${Q(th.label)}`, ...Object.entries(th.acceptance).map(([k, v]) => `Saved thing acceptance.${k}: ${dv(v)}`), ...(th.confirmation === null ? [`Saved thing confirmation: ${Q('null')}`] : Object.entries(th.confirmation).map(([k, v]) => `Saved thing confirmation.${k}: ${dv(v)}`))];
    return `<section data-testid="saved-card" data-key="${esc(m.key)}" tabindex="-1"><h3 data-testid="saved-card-title">${Q(m.source.name)}</h3><table data-testid="saved-values"><thead><tr><th></th><th data-column="saved">Saved value</th><th data-column="accepted">Accepted by</th></tr></thead><tbody>
      <tr data-testid="saved-value-row" data-row="recordClass"><th>Information classification</th><td data-column="saved"><span data-testid="saved-value">${Q(termLabel(m.recordClass))}</span></td><td data-column="accepted">${acc(m.acceptance)}</td></tr>
      <tr data-testid="saved-value-row" data-row="referent"><th>Describes</th><td data-column="saved"><span data-testid="saved-value">${Q(th.label)} (${Q(termLabel(m.referentClass))})</span></td><td data-column="accepted">${acc(m.acceptance)}</td></tr></tbody></table>
      <div data-testid="connections"><h4 data-testid="connections-heading">Relationships between the things described</h4>${conn}</div>${det(tl, 'saved-card-details')}</section>`; };
  const sections = `<section data-testid="saved-cards"><h2 data-testid="saved-cards-heading">Saved record types (${types.length})</h2>${types.map(card).join('')}</section><section data-testid="relationship-index"><h2 data-testid="relationship-index-heading">Relationship index (${rels.length})</h2>${rels.map(relRow).join('')}</section>`;
  const items = j.mappings.map((m) => `<div data-testid="item" data-key="${esc(m.key)}">${rels.includes(m) ? relText(m) : ''}<span>${esc(m.key)}</span><span data-testid="decision">Accepted by ${Q(m.acceptance.by)}</span></div>`).join('');
  const body = form === 'review' ? `${sections}<div data-testid="review"><div data-testid="review-prompts"><details><summary>Prompt</summary></details></div><div data-testid="review-replies"><details><summary>Reply 6060198e · batch 1/1 · round 1</summary></details></div>${items}</div>`
    : `<p data-testid="sdd-only">The review details of this SDD are not in the project (removed, or made elsewhere). This shows what the SDD records.</p>${sections}<div data-testid="review-items">${items}</div>`;
  let html = `<!DOCTYPE html><html><body><main><div data-testid="pane-head"><h1 data-testid="pane-title">SDD · mock</h1><span data-testid="read-only">read-only</span></div><div>${body}</div><div style="height:3000px"></div></main>
<script>document.addEventListener('click',(e)=>{const a=e.target.closest('a[data-testid="rel-end"]');if(!a)return;e.preventDefault();const c=document.querySelector('[data-testid="saved-card"][data-key="'+CSS.escape(a.dataset.node)+'"]');c.scrollIntoView();c.focus();});</script></body></html>`;
  return mutate ? mutate(html) : html;
}
