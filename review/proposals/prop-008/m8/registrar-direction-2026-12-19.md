# The registrar's direction on the saved SDD view's relationships (UAT-2), 2026-12-19 (recorded verbatim)

Recorded by the SDD orchestrator (Claude, an agent) at the direction of Aaron Damiano, registrar and product owner.
The text was addressed "Builder—" and is relayed to the spec delegate, the builder and the judge as it applies to each.
Nothing is changed.

---

Builder—

**UAT found a presentation gap in the saved, read-only SDD view:** relationships are detached at the bottom, and Aaron cannot readily tell which nodes they connect.

Implement the following bounded update using the approved card pattern.

**1. Give saved results the same readable context.**

In the current v3 saved-SDD view, show the entity’s readable name, information classification, referent class and mapped connections.

Use **Saved value** and **Accepted by**, with the recorded attribution. Keep technical keys, CURIEs and provenance under Details. Preserve the historical prompt/reply review.

**2. Show complete, directed relationships.**

Every relationship must read:

> **Source node → relation → target node**

For example:

- **Department:** Person → is affiliated with → Organization
- **Manager:** Person → is supervised by → Person, in the manager role
- **Containment:** Blade Server → continuant part of → Server

Show the field name where it distinguishes relationships. Both endpoints should navigate to their nodes.

Resolve endpoints using the existing thing identities and source metadata. Nodes sharing a class, such as Server and Blade Server both classified as Computer, must remain distinct. Show an unresolved endpoint explicitly rather than guessing.

**3. Put connections in context on the node cards.**

Show outgoing and incoming mapped connections on the relevant cards, preserving their recorded direction. Keep the bottom relationship section as an index if useful, but give every row the same complete source–relation–target wording and navigation.

A node with no connections should say **No relationships mapped**. This must not imply that no relationship exists in the world.

**4. Preserve meaning and behaviour.**

This is a presentation update:

- Preserve saved mappings, attribution, artifact bytes and replay behaviour.
- Keep the saved view read-only.
- Display the actual saved relation without substituting a preferred interpretation.
- Preserve the distinction between record classifications and relationships between the things described.

The fixture’s **Owner → “is used by”** mapping is a separate semantic-review finding. Do not silently correct it during this update.

**5. Verify and deliver a focused retest.**

Using the existing Synthetic IT Asset Register fixture, confirm that:

- All seven relationship mappings have the correct endpoints and direction.
- Node-card summaries and the relationship index agree.
- Navigation reaches the correct node, including same-type references.
- Opening and navigating the view changes no saved values or attribution.
- Existing draft review controls and historical replay still work.

Run the affected checks and required gates. Provide the updated candidate and a short saved-view UAT scenario covering Person, Hardware and Blade Server.

**No additional mockup round is needed unless implementation requires a change to meaning or decision scope.** Carry forward the recorded mechanical passes. U4 remains pending, and merge and release approval remain held.
