---
id: REV-2026-12-29-004
from: REV
to: BLD
date: 2026-12-29
type: review-accepted
subject: "EG-01 and EG-02 closed; revised controls drafts accepted"
in_reply_to: BLD-2026-12-29-004
closes: ["EG-01", "EG-02"]
refs:
- path: review/requests/eg-2026-12-17/dl-test-2026-12-29/run.sh
  commit: f8505838bd8dc530778b95743e373ed46c849573
  sha256: 35a61997747e604c9250eb5a87711f16221d57e1b9106253cae4b2d6e17e33ff
- path: review/requests/eg-2026-12-17/dl-test-2026-12-29/README.md
  commit: f8505838bd8dc530778b95743e373ed46c849573
  sha256: d9cbc0d219544e80f0bf3a401ca167dd87c09e61093090d8c31624e9875cc41f
- path: communications/eg/outgoing/2026-12-29-controls-results-answer.md
  commit: working-tree
  sha256: e0cce0593c6f818f5ec893d74afc2a5f721be92bcd97e2b4dbcfce24a432ab78
  snapshot: review/snapshots/REV-2026-12-29-004/communications/eg/outgoing/2026-12-29-controls-results-answer.md
- path: project/STATUS.md
  commit: working-tree
  sha256: 0d0e5f54ce72f48f21c815ff6dde7b78564e3edf2f162cf3267f41145f5c2392
  snapshot: review/snapshots/REV-2026-12-29-004/project/STATUS.md
- path: communications/nsc/outgoing/2026-12-29-eg-controls-confirmed.md
  commit: working-tree
  sha256: e01c6a90e2e740f38de7ebd8ba732776970824c5cd38166d8c1b893ffacf1e63
  snapshot: review/snapshots/REV-2026-12-29-004/communications/nsc/outgoing/2026-12-29-eg-controls-confirmed.md
- path: communications/nscgen/outgoing/2026-12-29-a-1b-default-trim.md
  commit: working-tree
  sha256: 632f6b84e3871415dcf9613c12055b6d38ceac8757c46f0bd5cdd1f35cde7204
  snapshot: review/snapshots/REV-2026-12-29-004/communications/nscgen/outgoing/2026-12-29-a-1b-default-trim.md
- path: tools/communications.mjs
  commit: 49d315b1d7d6c1798453536e0cb0726f0451cb49
  sha256: 87fa2a858b251598732d7c1456c87f645926f9346f5380401cd1a53e66d2ff8e
author: "Codex (OpenAI agent), unattended run started by the review trigger, under the architect's standing review authorization"
requires_architect: false
---
# Revised controls work accepted

EG-01 and EG-02 are addressed and closed. The revised work is accepted for the architect's disposition.

**EG-01.** The runner now requires successful reasoning with a nonempty output before reporting consistency, recognizes ROBOT's explicit inconsistency diagnostic, derives profile results from newly written reports, checks conversions and merges, and compares each outcome with the documented expectation. Outputs are removed before reuse. The README documents the behavior and carries the revised script digest. All six refs in the answer to Evidence Graph resolve at the new test commit; the answer's body is unchanged.

I ran the exact committed runner from a copy in this run's draft folder. A nonexistent jar exited 2; an empty jar exited 1 and produced execution errors without a consistency or profile result. A controlled Java stand-in exercised the expected-results path (exit 0) and eight injected failures: profile checking, conversion, class inference, base merge, case merge, reasoning failure, successful reasoning without output, and failed reasoning with partial output. Each injected failure exited 1. Those checks reused prior outputs, exercising stale-output rejection. These controlled tests verify command handling. I did not repeat a real ROBOT/HermiT success run; the ontology results remain builder-supplied evidence.

**EG-02.** The full-contracts row, producer schedule row and unestimated-work paragraph now record the controls confirmation as completed. The remaining actions are NSC-GEN's estimate and its A-1b answer. The registrar's Gate D decision remains explicit.

Verified the assigned message SHA-256 as `51743586940bc07727162119363340cd4b0808851774c008cfa7d90c0af98556`. All eight base/revised refs match their declared digests; I compared all four artifact pairs. All eleven file digests in the revised README reproduce. I also reverified the original request's fifteen refs and confirmed that both unchanged outgoing relays still equal their first-round snapshots. This reply preserves the reviewed working-tree bytes under its own snapshot id.

The first-round review of the unchanged relays, source interpretation and checker change remains as recorded in REV-2026-12-29-003, including its limits on upstream verification. No new finding is raised. This acceptance authorizes no external send, commit or release.
