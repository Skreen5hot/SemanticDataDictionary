# Evidence Graph enhancement requests received through the product owner

Received from Aaron Damiano on 2026-12-21 for review, with corrections and coordination authorized on 2026-12-22.
Recorded by Codex, an OpenAI agent, at Aaron Damiano's direction.

The two files in `original/` are byte-for-byte copies of the files supplied from the product owner's Downloads
folder. Their original date and revision are 2026-12-17, v0.2. No originating Evidence Graph repository was supplied.
This archive records what was received; it does not claim that these files were published or sent by that team.

| Original | SHA-256 |
|---|---|
| `original/nsc_enhancement_request.md` (redacted 2026-12-24, see below) | `32feb13a6fc996b7ebac7412d578030e3763bed81f99b6ea2c435f43e7a16ba1` |
| `original/sdd_enhancement_request.md` (redacted 2026-12-24, see below) | `ed690bc07e23fe843cf94d047acf32273e759de1abcf5d4974080780f6e1b7c2` |
| `original/reply_to_v0_3_review.md` (received 2026-12-22) | `158abf365f0832dab0879a8866e5e39f718f3900145ae537956946b49e9a258a` |
| `original/decisions_on_the_independent_review.md` (received 2026-12-23) | `eaca866b10028d86b2ea8b096a02bd1e1221495439399ca12babdb06d7c5f97a` |
| `original/decisions_on_the_independent_review-second-delivery.md` (received 2026-12-24; the same message delivered again, see below) | `275710045976e13b7e6cbed01875a0a0d87e097dd4a09977c817d49f3f9d8ca3` |
| `original/review_of_projection_md_v0_1.md` (received 2026-12-24) | `eaf97b7fd4cac7c18ef8e2d280da27adbf5a9b7aa20e1cb718917c08627dda59` |
| `original/request_for_redaction_and_v0_4.md` (received 2026-12-24) | `3af71c80d8fab227224c1ffb32a4b1a4cdf9e4015951b4c28df8473218d61f1f` |
| `original/positive_controls_results.md` (received 2026-12-29) | `afa1bd5515ad1be119e005a8202e870bc81de6254154177a658d55e389fa2640` |
| `original/cco_2_2_request.md` (received 2026-12-29) | `b454a185b7d0ec8f2ef93768def4cf8d94d957278d048453183b5ce174ab0764` |
| `original/d_users_sdd_request.md` (received 2026-12-29) | `087621d617c072cb0514595535c40016678043683687178b63fedde3d6ff3824` |
| `original/nsc_q8_view.md` (received 2026-12-29; pasted as text, see below) | `dbb3e52cc6ff09239ce87b780de20a1b64cfa83b2109579c4273d116166ad3a5` |
| `original/d_accounts_answer.md` (received 2026-12-29; see below) | `24a5a370d801df0d3c09d7a17fec1438982f00689a94dcc2e7bf6882d00dc516` |

**Delivery is not byte-exact.** Evidence Graph's messages reach SDD only through the product owner, who passes them
on as received. A text tool on that path can change them. Evidence Graph's reply of 2026-12-22 reports that the
2026-12-17 originals above were altered in four places, and SDD confirmed the effect on the fixtures (see that
reply's record). The product owner directed on 2026-12-22 that such messages are accepted as received: there is no
exact copy to ask for. Each file here is therefore the bytes SDD received, not proof of the bytes the sender wrote.
The content check is the SHA-256 digests the sender quotes inside its messages (for example, canonical-JSON digests
of fixtures). Where those digests disagree with what arrived, the sender's stated digests and text govern, and SDD
records the difference rather than editing the archive.

**Second delivery (2026-12-24).** Evidence Graph's decisions message (`EG-SDD-2026-12-23-decisions-on-independent-review`)
arrived twice. The record holds the first delivery and stays as it is (Rule 1). The second delivery is archived
beside it and is not recorded as a separate message, since it has the same id. It differs from the first in three
places: its refs name the repository `Skreen5hot/SemanticDataDictionary` correctly; one sentence in §1 reads "We don't
need these rows recorded as rejections"; and §4 has its text, which the first delivery lacked. That text converts the
tables' part chains to NSC's form by dropping the trailing scalar position (A `[0,0]`, `[1,0]`, `[2,0]` become `[0]`,
`[1]`, `[2]`; B `ref-items` `[0,0]`, `[1,0]`, `[3,0]` become `[0]`, `[1]`, `[3]`; `ref-stewards` is already in NSC's
form). None of the three changes a decision or what SDD sent NSC on 2026-12-23.

**Stale status lines (2026-12-29).** `nsc_q8_view.md` and `d_accounts_answer.md` arrived with the header line
`status: DRAFT, not sent (review artifact; owner corrections of 2026-12-29 applied; awaiting final approval)`. The
product owner, who is also Evidence Graph's architect, confirmed on 2026-12-29 that both are final and sent: the line
should have read "final, sent" and was not updated before delivery. The files keep the line as received.
`nsc_q8_view.md` was pasted into the conversation as text rather than supplied as a file, so its bytes are the text
as pasted, with LF line endings and one final newline.

Keep these originals unchanged, except for a redaction the sender asks for (below). Corrections are separate revisions in `reviewed/`, with a change log. The reviewed
copies are proposals for joint scoping, not an approved NSC design or a commitment by the NSC or NSC-GEN teams.

Formal receiving copies in `communications/eg/incoming/` cite this committed archive as the source of the supplied
bytes. This intermediary source is explicit because the sender's own repository and commit were not provided.

The implementation and delivery proposal is in `project/EG-ENHANCEMENT-PLAN.md`. The formal coordination request to
NSC is recorded separately under `communications/nsc/outgoing/` and announced on the shared board.

## Redaction at Evidence Graph's request (2026-12-24)

Evidence Graph asked (`communications/eg/incoming/2026-12-23-request-redaction-and-v0-4.md`) that one paragraph be
removed from each of its two enhancement requests, wherever SDD holds them. The paragraphs should not have been sent,
and no requirement, fixture, expected table or decision depends on them. The registrar approved the redaction on
2026-12-24. Each file's "before" digest and deleted span matched Evidence Graph's stated digests, and each file now
has the "after" digest Evidence Graph stated. Only the stated spans were removed.

| File | Before | After |
|---|---|---|
| `original/nsc_enhancement_request.md` | `b0768ccd8755d2b1b1a4dd62e16543e5947353f0c5e3f49408c78400ff6ab55f` | `32feb13a6fc996b7ebac7412d578030e3763bed81f99b6ea2c435f43e7a16ba1` |
| `reviewed/nsc_enhancement_request-v0.3.md` | `4ad7951327bb09d8c7685cf30201e257fbb0eacce10de8206a4fc329f4ebf0c9` | `4569a363f82b25cbf2500938414a47ba79a186e1f86deb6e1b4c2fcaf6f0fbb0` |
| `original/sdd_enhancement_request.md` | `b754481d8ece463b6d706bc6d06912137a4b12604e64ad4c4a6a954d7b6af3d8` | `ed690bc07e23fe843cf94d047acf32273e759de1abcf5d4974080780f6e1b7c2` |
| `reviewed/sdd_enhancement_request-v0.3.md` | `d9a17ccfbf042f5d2f5457ae21f50f0f7f598fc4a4268d284d19b748cf304574` | `e621f2620bbc356f4933f45a17cc0f0d1364724a5bf6e7398d6a622041aad8a2` |

- **The two receiving records** in `communications/eg/incoming/` (`2026-12-21-nsc-companion-request.md` and
  `2026-12-21-enhancement-request.md`) held the same paragraphs. A committed message never changes (protocol Rule 1),
  so they were redacted only once protocol 1.3 allowed a redaction at the sender's request. They are listed in
  `communications/redactions.yaml` with their digests before and after:

  | Record | Before | After |
  |---|---|---|
  | `2026-12-21-nsc-companion-request.md` | `2f1ae0f3f7f493deb20f2db3a9a5847aac9a0fe28aa78b1a45ee509721cd33ad` | `0002c37dc426bede45638c64f7fa9a411f5fe36b66bf8a0bb4281bfca5ab09ce` |
  | `2026-12-21-enhancement-request.md` | `e6079d4e07d36a7952f01218bbb4d67936a1fcd02b6ff78bec8d420c51b69aa1` | `69f980886747f511f1dfe306c52ef28c99f70014c7a1f441e40aa3e90e8dccd5` |

  Each record's header is unchanged, so its `source` still names the unredacted archive at `03f3b90`, where that
  ref still verifies.
- **No v0.4.** The redacted v0.3 files stay the reviewed text, as Evidence Graph offered.
- **History is not rewritten.** The paragraphs remain in commits from `03f3b90` up to this redaction. Refs to those
  commits still verify.
