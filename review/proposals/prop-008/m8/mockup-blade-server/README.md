# Blade Server card: mockup and the decisions it needs

**For:** Aaron Damiano, registrar.
**From:** the SDD orchestrator (Claude, an agent, at Aaron Damiano's direction).
**Under:** the registrar's direction of 2026-12-18 (`m8/registrar-direction-2026-12-18.md`).
**Status:** mockup only. Nothing is coded. UAT is in progress; merge and release remain held.

Open `index.html` in a browser.

## Where the values come from

The values were taken by replaying the candidate's own session code (`site/session.mjs`, page `3f83be46…9b34`) in
Node, on the UAT project `uat-project-2-it-assets`. Labels are from `ontology/term-list.json`.

- **State 1.** A new SDD on *Synthetic IT Asset Register* with `full/proposal-valid.txt`, the reply the project's
  current SDD was made from. This is Reply `6060198e`. Thing `t7` is "Blade Server", class Computer.
- **State 2.** The U3 path:
  1. Rerun, then **Reconsider** Server. This also reconsiders `ct:ot:Blade Server` and `ct:ot:Hard Drive`.
  2. Paste `full/proposal-server-ct.txt` (Reply `8d7ad880`).
  3. **Accept** Server, then **Save**: refused with E-ACC-RANGE on `ct:ot:Blade Server`.
  4. **Reject**, then **Clear decision**, on that containment.

The mockup's ways out were each run in the same replay:

| Act after state 2 | Result |
|---|---|
| None | Refused, E-ACC-RANGE `ct:ot:Blade Server` |
| Accept "No relation" on Blade Server's containment only | Refused, E-ACC-RANGE `ct:ot:Hard Drive` |
| Accept on both containments | Saved: `sdd:NoRelation`, each accepted by the reviewer now |
| Reject both containments | Saved: both in `open` |
| Clear decision on Server | Saved: Server stays Computer; containment carried with its 27 Oct acceptance |
| Reject Server | Refused, E-ACC-ABOUT `at:Server/Hostname` (not offered as a way out) |
| Keep as carried on Blade Server's containment | Refused, E-ACC-RANGE `ct:ot:Blade Server` |

## What the mockup changes, and what it does not

Each panel holds one mapping and its own controls. Each control still decides exactly the mapping it decides today.
No control is added or removed, and no saved value, attribution or file format changes.

New in the presentation:
- the five answers at the top of the card;
- readable names first, with keys and CURIEs under **Details**;
- one table per mapping: *LLM recommends* / *Previous SDD* / *Selected for saving*. A carried value is marked
  "= previous SDD, carried. This is not a new acceptance.";
- the relation drawn from the contained type to its container, with the container's selected class;
- the save outcome on the card, with the ways out that unblock it;
- a line under each control saying what it saves.

**Nothing in this proposal needs escalating.** It changes no mapping meaning, decision scope, attribution or
artifact format.

## Decisions for Aaron

**D1. Where the containment is shown.**
- *Today:* the containment is under "References and containments", apart from its type. That placement is the OO-5
  ruling.
- *Proposed:* show it in the contained type's card (Blade Server's), as the mockup does.
- *When the type is decided in another section:* in state 2, Blade Server's type is carried and not in the reply. Its
  controls stay in one place only; the card shows its values with **Go to**.
- *Recommended:* yes. This changes a layout ruling, so it is yours.

**D2. Button labels.**
- *Proposed:* keep **Accept / Reject / Clear decision / Keep as carried / Reconsider**, each under its panel's heading
  ("Decide this containment only"), with a one-line effect beside it.
- *Alternative:* labels that name the value, such as "Accept No relation". This is clearer, but it changes the fixed
  control names that the spec, scenes and tests use.
- *Recommended:* keep the labels and add the effect lines.

**D3. When the save outcome is worked out.**
- *Today:* the page knows a save is blocked only after **Save** is pressed. The rows it then shows can be stale: after
  **Reject** in U3 the row stayed.
- *Proposed:* run the same check Save runs, writing nothing, after each decision, so the card is always current.
- *Alternative:* show the last Save's result, marked with its time.
- *Recommended:* the live check. It adds behaviour but changes no outcome. The save itself still runs the check.

**D4. Related blocks.**
- *Proposed:* name the other mappings that the same cause blocks. Here that is Hard Drive's containment, so fixing
  Blade Server alone does not just lead to a second refusal.
- *Recommended:* yes.

## After agreement

1. **Spec.** The spec delegate states the card and its fixed texts in `spec/sdd-operator.md`; CV-O2's texts are
   normative.
2. **Judge.** The judge updates the scenes and the V-O clauses that read item cards, without reading `site/`.
3. **Builder.** The builder implements the pattern on every mapping card, not only containments.
4. **Gates.**
   - Affected checks: site tests, browser scenes, H-O3, and the recorded sets.
   - Then all 14 recorded sets and both GitHub workflows, once, on the final candidate.
5. **UAT steps to repeat** (expected; confirmed when the candidate is fixed):
   - **U3 steps 3–7:** the changed case.
   - **U1 steps 2–3 and U2:** these read the same cards.
   - **U4:** only if the thing block's acts move.

The recorded passes stand.

## Approved, 2026-12-18

The registrar approved D1–D4 with four clarifications (`m8/registrar-direction-2026-12-18b.md`). `index.html` now
reflects them:

1. **Accept selects; it does not save.** Accept selects the recommendation shown for that mapping, bound to the reply
   that recommended it, as the reviewer's acceptance. Only **Save SDD to project** writes. The wording throughout
   says so.
2. **Reconsider names its next step:** build a replacement prompt, then check the reply. No reply is fetched for the
   reviewer.
3. **The save outcome is a pure preview.** It runs Save's own validation after each decision. It writes no file,
   records no decision and changes no name or time. Save validates again.
4. **Recovery preserves meaning.** Review Server's classification first. If Server is a process, the relationship must
   be decided again: Reject leaves it open, and "No relation" is offered only as a deliberate statement of meaning,
   never as a way to pass the check.

**D1.** One authoritative set of controls per mapping. Where a card shows a mapping that is decided elsewhere, it
shows the values and links to the mapping's controls.
