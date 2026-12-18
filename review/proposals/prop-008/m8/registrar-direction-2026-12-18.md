# The registrar's direction of 2026-12-18 (recorded verbatim)

Recorded by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar and product owner.
The text below is the registrar's message as given during UAT of page `3f83be46…9b34`. Nothing is changed.

---

UAT has identified a clarity blocker. The mechanical checks passed, but Aaron cannot confidently tell what a mapping means and which value will be saved.

The recorded passes stand: rerun carry-over, reconsidering, individual acceptance, attribution in the saved file, save refusal, Go to, notice clearing and undoing a rejection. Merge/split usability testing remains pending.

The finding came from ct:ot:Blade Server. After Clear decision restored the earlier acceptance, the card showed:
- LLM proposal: sdd:NoRelation
- Carried relation used by the save: bfo:BFO_0000176
- An error concerning that carried relation.
The information is present, but Aaron has to reconstruct its meaning from several places.

Before further UI implementation, provide one Blade Server card mockup in two states: a fresh proposal, and a carried acceptance being reconsidered with a blocked save.

The card should clearly answer:
1. Information classification (ICE): what kind of information the record represents.
2. Referent class: what the record describes.
3. Relationship to Server: the actual relation, with its direction readable.
4. Current decision: which values the reviewer has selected.
5. Save outcome: what would be recorded, or why saving is blocked.
Use readable names as the primary presentation. Put internal keys, CURIEs and technical provenance in details. Use the actual fixture values and ontology labels; Aaron’s example illustrates the layout rather than approving particular classifications.

For each relevant value, visibly distinguish LLM recommendation, previous acceptance and currently selected for saving. A carried value must not appear to be a new acceptance.

Group the Blade Server’s type information with its containment relationship. Preserve the distinction between the underlying mappings and make clear which mapping each Accept, Reject or Clear decision affects.

For the observed case, the presentation should make this understandable:
New recommendation: No relation
Currently selected from the previous SDD: Blade Server is continuant part of Server
Save blocked: Server’s selected classification is incompatible with that relationship.

Keep this a focused presentation correction. Bring the mockup to Aaron before coding, with a short explanation of the decisions each control affects. Escalate any proposal that changes mapping meaning, decision scope, attribution or artifact format.

Once the presentation is agreed, implement that pattern, run the affected checks and required gates, and identify which UAT steps need repeating. Preserve the existing results.

UAT remains in progress. Merge and release approval remain held.
