# Registrar direction, 2026-12-21 (second): lift the release-tagging hold and publish v3.0.0

**From:** Aaron Damiano, registrar and product owner.
**Recorded by:** the SDD orchestrator (Claude Opus 5.5, an agent, at Aaron Damiano's direction), 2026-12-21, from the
text pasted into the session in reply to the report of the prop-008 merge (`cb73b5b`). The text below is verbatim.

---

Lift the release-tagging hold and publish v3.0.0.
1. Record final acceptance in the specifications, review register and release records. Update README to identify v3.0.0 as the current release.
2. Create the release commit from verified main, confirming it builds the same reviewed page.
3. Tag v3.0.0 and publish a stable GitHub release with sdd-v3.0.0.html and its SHA-256:
   19c068c2f4a323fec5776d787a6f066cd76e38a43892bd5d7285ff68ed17cff6
4. Include the accepted limitations and the sddVersion: 4 compatibility changes in the release notes.
5. Leave existing releases unchanged and report the release URL, tagged commit and uploaded asset’s verified hash.
No further UAT is required.
