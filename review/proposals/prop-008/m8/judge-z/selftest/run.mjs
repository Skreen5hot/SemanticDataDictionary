// Task Z self-test (the judge, Claude, an agent, at the direction of Aaron Damiano, registrar and product owner, relayed
// by the SDD orchestrator): the Task Z helpers of harness/h-o1.mjs and the Task Z V-O1 clauses of
// harness/props/v-o10.mjs, each sliced from its committed file between its markers, against mock.mjs (a page written from
// the UI contract's UAT-3 rows and CV-O2/CV-O3's texts) and against mutations of it, each of which must be caught by every
// check that applies to it.
//   node review/proposals/prop-008/m8/judge-z/selftest/run.mjs   (from a folder whose node_modules holds playwright)
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mockHtml, NAME, CC, ORG } from './mock.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const rd = (p) => readFileSync(p, 'utf8'); const W = (p) => join(ROOT, 'fixtures/witnesses', p); const BY = 'Aaron Damiano';
const eq = (a, b, what) => (JSON.stringify(a) === JSON.stringify(b) ? true : `${what}: got ${JSON.stringify(a)?.slice(0, 300)}, want ${JSON.stringify(b)?.slice(0, 300)}`);
const allF = (...xs) => { const f = xs.filter((x) => x !== true); return f.length ? f.join(' | ') : true; };
const termLabel = (c) => ({ 'cco:ont00001180': 'Organization' }[c] ?? c);
const slice = (file, a, b) => { const t = rd(join(ROOT, file)); const i = t.indexOf(a), j = t.indexOf(b); if (i < 0 || j < i) throw new Error(`markers not found in ${file}`); return t.slice(i, j); };
// the Task Z helpers of h-o1.mjs, from their marker to their end marker
const H = new Function('rd', 'W', 'eq', 'allF', 'termLabel', `${slice('harness/h-o1.mjs', '// ----- Task Z: UAT-3, merge clarity', '// ----- end of Task Z helpers -----')};
  return { Z_CAP_PLANNED, Z_CAP_SELECTED, Z_SEL, Z_REJ, Z_ARIA, Z_NOT_READY, Z_UNDO, zDesc, zView, zFig, zFigIs, zNoteIs, zNotReadyIs, zTabTo, zNamed, zUndo };`)(rd, W, eq, allF, termLabel);
// the Task Z V-O1 clauses of v-o10.mjs, from their marker to their end marker
const V = new Function(`${slice('harness/props/v-o10.mjs', "// ----- Task Z: V-O1's UAT-3 clauses, pure", '// ----- end of Task Z V-O1 clauses -----')};
  return { ZV, zvCause, zvFigure, zvExplain, zvNotReady, zvStatus, zvNames, zvThingOrders, zvBlockOrder, zvFieldOrder };`)();

const ZD1 = H.zDesc('minimal/proposal-things.txt', 't1'), ZD2 = H.zDesc('minimal/proposal-things.txt', 't2');
const ST_BOTH = 'Merge planned: Name and Cost Center will describe the same Organization.';
const NEUTRAL = 't2 and t1 are to be merged; the key they will be saved as is not yet determined.';
const rowPred = (t) => t.startsWith('E-ACC-THING-ACT · — · ');
const browser = await chromium.launch(); const out = [];
async function view(st) { const page = await browser.newPage(); await page.setContent(mockHtml(st)); const s = { page, settle: () => page.waitForTimeout(30) }; return { s, v: await H.zView(s) }; }
const report = (what, r, wantTrue) => { const ok = wantTrue ? r === true : r !== true; out.push(ok); console.log(`${ok ? 'ok  ' : 'BAD '} ${what}${r === true ? '' : ': ' + String(r).slice(0, 400)}`); return ok; };
const nrCount = (s) => s.page.evaluate(() => (document.body.textContent.match(/This merge is not ready to save\./g) || []).length);

// ---- the model's states (V-O1): the U4 state and its variants, things as {report, id}
const A = { report: 'R', id: 't2' }, B = { report: 'R', id: 't1' }; const same = (u, v) => JSON.stringify(u) === JSON.stringify(v);
const V0 = { res: false, ref: false, rejType: false };
const stOf = (o = {}) => ({ code: 'E-ACC-THING-ACT', unmodelled: false, splitsOrConfirms: 0, same,
  merges: [{ things: [A, B], views: [o.vA || V0, o.vB || V0], order: [B, A] }],
  attrs: [{ key: NAME, accepted: !!o.nameAcc, about: o.aboutN || B }, { key: CC, accepted: !!o.ccAcc, about: o.aboutC || A }], ...o.st });
const NAMES = new Map([[NAME, ['Name', 'Organization']], [CC, ['Cost Center', 'Organization']]]);
const nrOf = (c) => V.zvNotReady(V.zvNames(c.fields, c.fields, NAMES));
// zView's figure and notes in the form V-O1's observation gives them
const fOf = (f) => ({ fig: f.figure, first: f.first && f.tag === 'figure', legend: f.legend, thingTag: f.thingNode?.tag?.toUpperCase() ?? null, merged: f.thingNode?.merged ?? null, lines: f.thingNode?.lines || [], empty: f.empty, caption: f.caption, links: f.links.length,
  fields: f.fields.map((x) => ({ key: x.key, tag: x.tag.toUpperCase(), name: x.name, status: x.status, aria: x.aria })) });
const notesOf = (v) => v.notes.map((n) => ({ z: { notReady: n.notReadyAny, rowIn: !!n.details?.rows.some((r) => r.check) } }));
const vFig = (v, thing, keys, dec, merged, caption) => V.zvFigure(fOf(H.zFig(v, thing)), { keys, status: (k) => V.zvStatus({ d: dec[k] ? { d: dec[k][0], by: dec[k][1] } : null, carried: false, recon: false }), names: new Map(keys.map((k) => [k, NAMES.get(k)[0]])), merged, mergedMany: false, caption: caption ?? V.ZV.PLANNED });
const vExplain = async (s, v, c, iM = 0) => V.zvExplain(c, { notes: notesOf(v), iM, nr: c.holds ? nrOf(c) : null, cards: v.cards.map((k) => ({ outcome: k.outcome, link: k.link })), notice: undefined, rows: v.saveRows, nrCount: await nrCount(s) });
const lst = (bad) => (bad.length ? bad.join('; ') : true);

// ---- the model alone (CV-O3 (a)–(d))
{ const c = V.zvCause(stOf()); report('model: U4 state, (a)–(d) hold, fields Name then Cost Center', eq([c.holds, c.fields], [true, [NAME, CC]], 'U4'), true);
  report('model: the text for Name and Cost Center', eq(nrOf(c), 'This merge is not ready to save. Review the Name and Cost Center mappings, or undo the merge.', 'text'), true);
  const c2 = V.zvCause(stOf({ nameAcc: true, vB: { res: true, ref: false, rejType: false } })); report('model: Name accepted, only Cost Center', eq([c2.holds, c2.fields, nrOf(c2)], [true, [CC], 'This merge is not ready to save. Review the Cost Center mapping, or undo the merge.'], 'Name accepted'), true);
  report('model: F3 (t1 the referent of a rejected type), (c) fails', eq([V.zvCause(stOf({ vB: { res: false, ref: false, rejType: true } })).holds], [false], 'F3'), true);
  report('model: E-ACC-UNCONFIRMED is never this cause', eq([V.zvCause(stOf({ st: { code: 'E-ACC-UNCONFIRMED' } })).holds, V.zvCause(stOf({ st: { code: 'E-ACC-UNCONFIRMED' } })).free], [false, true], 'other code'), true);
  report('model: items shown with a later reply (W-PRO1-Δ21 (b)), (d) fails', eq(V.zvCause(stOf({ aboutN: { report: 'R2', id: 't1' }, aboutC: { report: 'R2', id: 't2' } })).holds, false, 'later reply'), true);
  report('model: two referents, both resolved, (b) fails', eq(V.zvCause(stOf({ vA: { res: true, ref: true, rejType: false }, vB: { res: true, ref: true, rejType: false } })).holds, false, 'two referents'), true);
  report('model: a chain of merges is not judged', eq(V.zvCause(stOf({ st: { merges: [{ things: [A, B], views: [V0, V0], order: [B, A] }, { things: [B, { report: 'R', id: 't3' }], views: [V0, V0], order: [B, A, { report: 'R', id: 't3' }] }] } })).judged, false, 'chain'), true);
  report('model: a refused split with no refused merge, (a) fails', eq(V.zvCause(stOf({ vA: { res: true, ref: false, rejType: false }, vB: { res: true, ref: false, rejType: false }, st: { splitsOrConfirms: 1 } })).holds, false, 'split'), true);
  report('model: statuses', eq([V.zvStatus({ d: null, carried: false }), V.zvStatus({ d: { d: 'accept', by: BY } }), V.zvStatus({ d: { d: 'reject', by: BY } }), V.zvStatus({ d: null, carried: true, recon: false }), V.zvStatus({ d: null, carried: true, recon: true })],
    ['undecided', `selected for saving by ${BY}`, `rejected by ${BY}`, 'carried from the previous SDD', 'carried from the previous SDD, reconsidered'], 'statuses'), true);
  // Task AA (CV-O2 "Order", UAT3-B1): thing orders, chains, undo, and the field order
  { const T_ = (id) => ({ report: 'R', id }); const ids = (o_) => o_.map((t) => t.id);
    report('model (AA): U4 (t2 pressed, t1 chosen): thing order t1, t2', eq(V.zvThingOrders([{ pressed: A, chosen: B }], same).map(ids), [['t1', 't2']], 'U4'), true);
    const ch = [{ pressed: T_('a'), chosen: T_('s') }, { pressed: T_('s'), chosen: T_('d') }, { pressed: T_('e'), chosen: T_('a') }];
    report('model (AA): a chain: M3 names a, merged away by M1, and gets M2\'s order, which holds d', eq(V.zvThingOrders(ch, same).map(ids), [['s', 'a'], ['d', 's', 'a'], ['d', 's', 'a', 'e']], 'chain'), true);
    report('model (AA): M1 undone: M2 and M3 recomputed without it', eq(V.zvThingOrders(ch.slice(1), same).map(ids), [['d', 's'], ['a', 'e']], 'undo'), true);
    report('model (AA): a thing named twice is listed once', eq(V.zvThingOrders([{ pressed: T_('a'), chosen: T_('b') }, { pressed: T_('a'), chosen: T_('b') }], same).map(ids), [['b', 'a'], ['b', 'a']], 'twice'), true);
    report('model (AA): a known thing by its key, no special place', eq(V.zvThingOrders([{ pressed: T_('t1'), chosen: { known: 'K' } }], same), [[{ known: 'K' }, T_('t1')]], 'known'), true);
    report('model (AA): a block\'s order: the latest merge holding its thing; else itself', eq([ids(V.zvBlockOrder(T_('a'), V.zvThingOrders(ch, same), same)), ids(V.zvBlockOrder(T_('z'), V.zvThingOrders(ch, same), same))], [['d', 's', 'a', 'e'], ['z']], 'block'), true);
    report('model (AA): U4\'s field order Name, Cost Center, whichever item is decided', eq(V.zvFieldOrder([B, A], [{ key: NAME, about: B }, { key: CC, about: A }], same), [NAME, CC], 'fields'), true);
    report('model (AA): fields to review follow M\'s order (t1 resolved: Cost Center only)', eq(V.zvCause(stOf({ nameAcc: true, vB: { res: true, ref: false, rejType: false } })).fields, [CC], 'review'), true); }
  report("model: {type}'s {name} where two share a name", eq(V.zvNames(['a', 'b', 'c'], ['a', 'b', 'c'], new Map([['a', ['Name', 'Person']], ['b', ['Name', 'Organization']], ['c', ['Cost Center', 'Organization']]])), ["Person's Name", "Organization's Name", 'Cost Center'], 'names'), true); }

// ---- the mock, unmutated: every check passes
const D24 = { merged: false, dec: {} }; const D26 = { merged: true, dec: {}, notReady: ['Name', 'Cost Center'] };
const D28 = { merged: true, dec: { [NAME]: ['accept', BY], [CC]: ['reject', BY] }, notReady: ['Cost Center'] };
const U4 = V.zvCause(stOf()), U28 = V.zvCause(stOf({ nameAcc: true, vB: { res: true, ref: false, rejType: false } }));
{ const { s, v } = await view(D24);
  report('Δ24 mock: the two structures (H-O1)', allF(H.zFigIs(H.zFig(v, 't1'), { lines: [ZD1], fields: [['Name', 'undecided', NAME]], caption: H.Z_CAP_PLANNED }, 't1'), H.zFigIs(H.zFig(v, 't2'), { lines: [ZD2], fields: [['Cost Center', 'undecided', CC]], caption: H.Z_CAP_PLANNED }, 't2'), H.zNotReadyIs(v, null, 'Δ24'), eq(v.idHits, [], 'ids in view')), true);
  report('Δ24 mock: the structures (V-O1)', lst([...vFig(v, 't1', [NAME], {}, false), ...vFig(v, 't2', [CC], {}, false)]), true);
  report('Δ24 mock: no explanation (V-O1, a state with no merge)', lst(await vExplain(s, v, { judged: true, holds: false, why: 'no merge', free: true })), true); await s.page.close(); }
{ const { s, v } = await view(D26);
  report('Δ26 mock: one planned thing, the note, the text (H-O1)', allF(H.zFigIs(H.zFig(v, 't1'), { lines: [ZD1, ZD2], fields: [['Name', 'undecided', NAME], ['Cost Center', 'undecided', CC]], caption: H.Z_CAP_PLANNED }, 't1'),
    H.zNoteIs(v.notes[0], { status: ST_BOTH, notReady: H.Z_NOT_READY(['Name', 'Cost Center']), noteText: NEUTRAL, row: rowPred, rowWhat: 'E-ACC-THING-ACT' }, 'note'), H.zNotReadyIs(v, ['Name', 'Cost Center'], 'Δ26'), eq(v.idHits, [], 'ids in view')), true);
  report('Δ26 mock: structure and explanation (V-O1)', lst([...vFig(v, 't1', [NAME, CC], {}, true), ...(await vExplain(s, v, U4))]), true);
  report('Δ26 mock: the field node is named by its aria-label (H-O1)', (await H.zNamed(s, s.page.locator('body'), H.Z_ARIA('Name', 'undecided', ZD1), 'structure-field')) ? true : 'not named', true);
  const t = await H.zTabTo(s, (a) => a.testid === 'structure-field' && a.key === CC); await s.page.keyboard.press('Enter'); await s.settle(); const v2 = await H.zView(s);
  report('Δ26 mock: Tab to the Cost Center node, Enter: its item focused, review open (H-O1)', allF(t.found ? true : 'not reached by Tab', eq([v2.active?.testid, v2.active?.key], ['item', CC], 'focus'), eq(v2.items.find((i) => i.key === CC)?.review?.open, true, 'review open')), true);
  await s.page.locator('[data-testid="structure-thing"]').first().focus(); await s.page.keyboard.press('Space'); await s.settle(); const v3 = await H.zView(s);
  report('Δ26 mock: Space on the thing node opens and focuses its details (H-O1)', eq([v3.active?.inDetails, H.zFig(v3, 't1').thingDetails.open], ['thing-details', true], 'thing node'), true); await s.page.close(); }
{ const { s, v } = await view(D28);
  report('Δ28 mock: before Undo merge (V-O1: statuses and the Cost Center text)', lst([...vFig(v, 't1', [NAME, CC], D28.dec, true), ...(await vExplain(s, v, U28))]), true);
  await H.zUndo(s, s.page.locator('[data-testid="merge-note"]')); const v2 = await H.zView(s);
  report('Δ28 mock: after Undo merge, two groups, decisions kept, focus on the thing node (H-O1)', allF(H.zFigIs(H.zFig(v2, 't2'), { lines: [ZD2], fields: [['Cost Center', H.Z_REJ(BY), CC]], caption: H.Z_CAP_PLANNED }, 't2'), H.zFigIs(H.zFig(v2, 't1'), { lines: [ZD1], fields: [['Name', H.Z_SEL(BY), NAME]], caption: H.Z_CAP_PLANNED }, 't1'), eq([v2.active?.testid, v2.active?.thing], ['structure-thing', 't1'], 'focus'), eq(v2.mergeNotes, 0, 'notes')), true);
  report('Δ28 mock: after Undo merge (V-O1)', lst([...vFig(v2, 't1', [NAME], D28.dec, false), ...vFig(v2, 't2', [CC], D28.dec, false)]), true); await s.page.close(); }

// Task AA (W-PRO8-Δ27 (2) as restated): t2 survives and the merge shows on t2's block; the order is still the merge's
const D27 = { merged: true, showOn: 't2', dec: { [NAME]: ['accept', BY], [CC]: ['accept', BY] }, notReady: null, caption: H.Z_CAP_SELECTED() };
const want27 = { lines: [ZD1, ZD2], fields: [['Name', H.Z_SEL(BY), NAME], ['Cost Center', H.Z_SEL(BY), CC]], caption: H.Z_CAP_SELECTED() };
const vFig27 = (v) => { const f = v.figures.find((x) => x.hasNote); return f ? V.zvFigure(fOf(f), { keys: V.zvFieldOrder([B, A], [{ key: NAME, about: B }, { key: CC, about: A }], same), status: () => `selected for saving by ${BY}`, names: new Map([[NAME, 'Name'], [CC, 'Cost Center']]), merged: true, mergedMany: false, lines: [ZD1, ZD2], nLines: 2, caption: V.ZV.SELECTED('Save SDD') }) : ['no block shows the merge']; };
{ const { s, v } = await view(D27);
  report('Δ27 (2) mock, the merge on t2\'s block: t1\'s line first, Name then Cost Center (H-O1)', allF(H.zFigIs(v.figures.find((x) => x.hasNote), want27, 'merged'), eq(v.notes[0]?.status, ST_BOTH, 'status')), true);
  report('Δ27 (2) mock, the merge on t2\'s block (V-O1)', lst(vFig27(v)), true); await s.page.close(); }

// ---- Task AE: two pure checks of v-o10.mjs, sliced between their markers (with RECON and CARRIED, which they use)
{ const AE = new Function(`${slice('harness/props/v-o10.mjs', 'const RECON = (n) =>', 'const CONFIRMED = (n) =>')}
${slice('harness/props/v-o10.mjs', '// ----- Task AE: pure -----', '// ----- end of Task AE pure -----')}
  return { RECON, CARRIED, openFormOk, rowStale, namesNoThing, confirmStands };`)();
  const AL = 'Alice', ME = 'Dana Reviewer', acc = 'Accepted by Alice';
  const f = (o) => AE.openFormOk({ name: ME, carriedBy: AL, shownCarried: true, isC: false, before: acc, ...o });
  // CI 1f1e129 session 170: a carried type, shown by its carried record, whose effective referent is merged with T, is reconsidered
  report('AE Q-M8-8: a carried type no reply covers, reconsidered (session 170)', eq(f({ after: AE.RECON(AL) }), true, 's170'), true);
  report('AE Q-M8-8: the type rejected', eq(f({ after: `Rejected by ${ME}` }), true, 'reject'), true);
  report('AE Q-M8-8: the type left as it is', eq(f({ after: acc }), true, 'left'), true);
  report('AE Q-M8-8: reconsidered while a validated reply covers it (it is rejected then)', eq(f({ after: AE.RECON(AL), shownCarried: false }), false, 'covered'), true);
  report('AE Q-M8-8: a type accepted by Reject thing', eq(f({ before: '', after: `Accepted by ${ME}`, carriedBy: null }), false, 'accepted'), true);
  report('AE Q-M8-8: a reference rejected (items (c) are never rejected)', eq(f({ isC: true, after: `Rejected by ${ME}` }), false, '(c) rejected'), true);
  report('AE Q-M8-8: a reference reconsidered, or cleared', eq([f({ isC: true, after: AE.RECON(AL) }), f({ isC: true, before: `Accepted by ${ME}`, after: '', carriedBy: null })], [true, true], '(c)'), true);
  const oldRule = (o) => o.after === o.before || o.after === `Rejected by ${ME}`; // the rule before Task AE, for a type
  report('AE Q-M8-8: the rule before Task AE fails session 170', eq(oldRule({ before: acc, after: AE.RECON(AL) }), false, 'pre-AE'), true);
  // CI 1f1e129 session 56: the observation of Accept all, before the model records that it accepted the type
  const r = (o) => AE.rowStale({ what: 'act acceptAll', typeK: true, shown: [`Accepted by ${ME}`], expected: '', ...o });
  report('AE rowThing: a type decided by the act just made, not yet modelled, is not judged (session 56)', eq(r({}), true, 's56'), true);
  report('AE rowThing: judged when the model holds what the page shows, at a step, or for a key that is no type', eq([r({ expected: `Accepted by ${ME}` }), r({ what: 'step 31' }), r({ typeK: false })], [false, false, false], 'judged'), true);
  // Task AF: CI bf82236 session 48 (a moved attribute now shown about "record") and session 123 (a confirmation cleared on the survivor's block)
  report('AF split scope: about "record" or null names no thing; a thing id or a known key does', eq([AE.namesNoThing({ m: { about: 'record' } }), AE.namesNoThing({ m: { about: null } }), AE.namesNoThing({ m: { about: 't1' } }), AE.namesNoThing({ m: { about: 'ot:Org' } }), AE.namesNoThing(null)], [true, true, false, false, false], 'record'), true);
  const R1 = 'R1', R2 = 'R2', sameT = (u, v) => JSON.stringify(u) === JSON.stringify(v); const e2 = { kind: 'confirm', sec: R1, report: R1, id: 't2' };
  const cs = (blocks, members = [{ report: R1, id: 't2' }]) => AE.confirmStands({ e: e2, blocks, members, same: sameT });
  report('AF confirm: stands on its own block in its section', eq(cs([{ sec: R1, report: R1, id: 't2', confirmation: true }]), true, 'own'), true);
  report('AF confirm: stands on the survivor\'s block when merged away', eq(cs([{ sec: R1, report: R1, id: 't1', confirmation: true }], [{ report: R1, id: 't2' }, { report: R1, id: 't1' }]), true, 'survivor'), true);
  report('AF confirm: another reply\'s t2 confirmed does not keep it (session 123)', eq(cs([{ sec: R2, report: R2, id: 't2', confirmation: true }, { sec: R1, report: R1, id: 't1', confirmation: false }], [{ report: R1, id: 't2' }, { report: R1, id: 't1' }]), false, 's123'), true);
  report('AF confirm: a known thing by its key, in any section', eq(AE.confirmStands({ e: { kind: 'confirm', sec: R1, id: 'th:x', known: true }, blocks: [{ sec: R2, id: 'th:x', known: true, confirmation: true }], members: [], same: sameT }), true, 'known'), true);
  const oldStands = (blocks) => blocks.some((z) => z.id === e2.id && z.confirmation); // the match before Task AF
  report('AF confirm: the match before Task AF kept session 123\'s cleared confirmation', eq(oldStands([{ sec: R2, report: R2, id: 't2', confirmation: true }]), true, 'pre-AF'), true);
}

// ---- Task AH: J-M8-15's check in H-O1, sliced between its markers (ahRowOnKnown and the row's text)
{ const AH = new Function('eq', 'allF', `${slice('harness/h-o1.mjs', '// ----- Task AH: J-M8-15, pure', '// ----- end of Task AH pure -----')}
  return { AH_UNCONFIRMED, ahRowOnKnown };`)(eq, allF);
  const K = 'th:at:Organization/Cost Center', C = 'cco:ont00000965', RA = 'a'.repeat(64), RB = 'b'.repeat(64), want = { report: RA, key: K, cls: C };
  const row = (o) => ({ text: AH.AH_UNCONFIRMED(K, C), report: RA, thing: K, known: true, item: null, ...o });
  report('AH J-M8-15: the row on the known block in reply A\'s section passes', eq(AH.ahRowOnKnown([row({})], want, 'ok'), true, 'ok'), true);
  report('AH J-M8-15: the row on reply B\'s t1 (what 2e6bb806 shows) fails', AH.ahRowOnKnown([row({ report: RB, thing: 't1', known: false })], want, 'J-M8-15'), false);
  report('AH J-M8-15: the row on t2, the information-content thing of reply B, fails', AH.ahRowOnKnown([row({ report: RB, thing: 't2', known: false })], want, 't2'), false);
  report('AH J-M8-15: no row, or two rows naming the key, fail', eq([AH.ahRowOnKnown([], want, '0') === true, AH.ahRowOnKnown([row({}), row({ report: RB, thing: 't1', known: false })], want, '2') === true], [false, false], 'counts'), true);
  report('AH J-M8-15: the row on an item, or with another text, fails', eq([AH.ahRowOnKnown([row({ item: 'at:Organization/Name' })], want, 'item') === true, AH.ahRowOnKnown([row({ text: AH.AH_UNCONFIRMED(K, 'cco:ont00001180') })], want, 'text') === true], [false, false], 'item, text'), true);
  report('AH J-M8-15: another row (not naming the key) beside it does not count against it', eq(AH.ahRowOnKnown([row({}), { text: 'E-ACC-THING-ACT · t1 · …', report: RB, thing: 't1', known: false, item: null }], want, 'other'), true, 'other'), true);
}

// ---- mutations: each must be caught by every check that applies
const muts = [];
const mut = (what, fn) => muts.push([what, fn]);
mut('the explanation shown for another cause (F3: t1 the referent of a rejected type, as after Reject thing; W-PRO8-Δ30 (a))', async () => { const { s, v } = await view(D26);
  const r = [H.zNotReadyIs(v, null, 'Δ30 (a)'), lst(await vExplain(s, v, V.zvCause(stOf({ vB: { res: false, ref: false, rejType: true } }))))]; await s.page.close(); return r; });
mut('a wrong field list (Cost Center and Name)', async () => { const { s, v } = await view({ ...D26, notReady: ['Cost Center', 'Name'] });
  const r = [allF(H.zNoteIs(v.notes[0], { status: ST_BOTH, notReady: H.Z_NOT_READY(['Name', 'Cost Center']), noteText: NEUTRAL, row: rowPred, rowWhat: 'E-ACC-THING-ACT' }, 'note'), H.zNotReadyIs(v, ['Name', 'Cost Center'], 'Δ26')), lst(await vExplain(s, v, U4))]; await s.page.close(); return r; });
mut('a field list missing Cost Center', async () => { const { s, v } = await view({ ...D26, notReady: ['Name'] });
  const r = [H.zNotReadyIs(v, ['Name', 'Cost Center'], 'Δ26'), lst(await vExplain(s, v, U4))]; await s.page.close(); return r; });
mut("a field node's status disagreeing with its item's decision (Name accepted, node undecided)", async () => { const { s, v } = await view({ ...D28, statusOverride: { [NAME]: 'undecided' } });
  const r = [H.zFigIs(H.zFig(v, 't1'), { lines: [ZD1, ZD2], fields: [['Name', H.Z_SEL(BY), NAME], ['Cost Center', H.Z_REJ(BY), CC]], caption: H.Z_CAP_PLANNED }, 't1'), lst(vFig(v, 't1', [NAME, CC], D28.dec, true))]; await s.page.close(); return r; });
mut('Undo merge that also clears the acceptance of Name', async () => { const { s } = await view({ ...D28, undoClearsName: true }); await H.zUndo(s, s.page.locator('[data-testid="merge-note"]')); const v = await H.zView(s);
  const r = [H.zFigIs(H.zFig(v, 't1'), { lines: [ZD1], fields: [['Name', H.Z_SEL(BY), NAME]], caption: H.Z_CAP_PLANNED }, 't1'), lst(vFig(v, 't1', [NAME], D28.dec, false))]; await s.page.close(); return r; });
mut('a field node that is not keyboard-operable (a div)', async () => { const { s, v } = await view({ ...D26, fieldTag: 'div' }); const t = await H.zTabTo(s, (a) => a.testid === 'structure-field', { max: 40 });
  const r = [allF(H.zFigIs(H.zFig(v, 't1'), { lines: [ZD1, ZD2], fields: [['Name', 'undecided', NAME], ['Cost Center', 'undecided', CC]], caption: H.Z_CAP_PLANNED }, 't1'), t.found ? true : 'no field node reached by Tab'), (t.found ? true : 'Tab reaches no field node'), lst(vFig(v, 't1', [NAME, CC], {}, true))]; await s.page.close(); return r; });
mut('t1 in the primary text (the thing node)', async () => { const { s, v } = await view({ ...D26, idInView: true }); const r = [eq(v.idHits, [], 'texts in view naming t1, t2, R-S39 or E-ACC-*')]; await s.page.close(); return r; });
mut('the caption says selected for saving while every field is undecided', async () => { const { s, v } = await view({ ...D24, caption: 'Structure selected for saving: nothing is written until Save SDD.' });
  const r = [H.zFigIs(H.zFig(v, 't1'), { lines: [ZD1], fields: [['Name', 'undecided', NAME]], caption: H.Z_CAP_PLANNED }, 't1'), lst(vFig(v, 't1', [NAME], {}, false))]; await s.page.close(); return r; });
mut("the save check's row in view on the note, not in the merge's details", async () => { const { s, v } = await view({ ...D26, rowInView: true });
  const r = [H.zNoteIs(v.notes[0], { status: ST_BOTH, notReady: H.Z_NOT_READY(['Name', 'Cost Center']), noteText: NEUTRAL, row: rowPred, rowWhat: 'E-ACC-THING-ACT' }, 'note'), lst(await vExplain(s, v, U4))]; await s.page.close(); return r; });
mut('the merge note keeps a Clear decision beside Undo merge', async () => { const { s, v } = await view({ ...D26, clearButton: true });
  const r = [H.zNoteIs(v.notes[0], { status: ST_BOTH, notReady: H.Z_NOT_READY(['Name', 'Cost Center']), noteText: NEUTRAL, row: rowPred, rowWhat: 'E-ACC-THING-ACT' }, 'note')]; await s.page.close(); return r; });
mut('an order that follows the block that shows the merge (t2 survives: t2\'s line and Cost Center first)', async () => { const { s, v } = await view({ ...D27, blockOrder: true });
  const r = [allF(H.zFigIs(v.figures.find((x) => x.hasNote), want27, 'merged'), eq(v.notes[0]?.status, ST_BOTH, 'the merge status')), lst(vFig27(v))]; await s.page.close(); return r; });
mut('a draft thing block without its figure (the block shown, no data-testid="structure")', async () => { const { s, v } = await view({ ...D26, noFigure: true });
  const r = [H.zFigIs(H.zFig(v, 't1'), { lines: [ZD1, ZD2], fields: [['Name', 'undecided', NAME], ['Cost Center', 'undecided', CC]], caption: H.Z_CAP_PLANNED }, 't1'), lst(vFig(v, 't1', [NAME, CC], {}, true))]; await s.page.close(); return r; });
let caught = 0;
for (const [what, fn] of muts) { const rs = await fn(); const all = rs.every((x) => x !== true); if (all) caught++; out.push(all); console.log(`${all ? 'ok  ' : 'BAD '} mutation caught by ${rs.length === 1 ? 'its check' : `all ${rs.length} checks`}: ${what}${rs.map((x, i) => `\n       [${i + 1}] ${x === true ? 'NOT CAUGHT' : String(x).slice(0, 220)}`).join('')}`); }
console.log(`mutations caught: ${caught} of ${muts.length}`);
await browser.close(); console.log(out.every(Boolean) ? 'SELFTEST OK' : 'SELFTEST FAILED'); process.exitCode = out.every(Boolean) ? 0 : 1;
