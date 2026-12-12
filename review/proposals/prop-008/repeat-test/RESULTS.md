# prop-008 repeat test: results

39 runs, 2026-12-11, on Claude Sonnet 5.5: one fresh agent per run, each reading only its own prompt file, kept in a
folder of its own, and writing its reply verbatim. The runs were performed by SDD at the registrar's direction. Means
over three runs, with the range where they differ. Findings are in [`../prop-008.md`](../prop-008.md) §2.1.

The replies are scored against two sets of answer keys, and both sets of results are reported:

- **`keys/`, the revised keys:** the scoring authority from 2026-12-11. They apply the change set from two reviews of
  the keys, as the registrar approved it ([`reviews/`](reviews/)).
- **`keys-v1/`, the keys as first used:** byte-identical to `keys/` at `ed08366`, the commit that first reported the
  scores.

To reproduce: `node score.mjs` (revised keys) and `node score.mjs --keys keys-v1`.

## Order of events

The revised keys were approved **after the replies were available**. Read the differences between the two tables
with that in mind.

1. **2026-12-10, `a8294fc`.** An agent wrote the keys blind, from the schema lines and the term list only, before any
   reply existed.
2. **2026-12-10, `acae1be`.** The owner's six replies, which predate the keys, were scored against them as an
   indicative table (prop-008 §2).
3. **2026-12-11, `68b7305`.** The registrar ruled that an application may be an Information Processing Artifact. The
   keys for s1 and s3 were updated to accept it. The ruling on s2's Software (a Directive Information Content Entity)
   needed no change. No reply from the repeat test existed yet.
4. **2026-12-11, `ed08366`.** The 39 runs were made, then scored against those keys (`keys-v1/`).
5. **2026-12-11, after the scores.** Two reviews of the keys:
   - a second review (K1–K10), blind for s4 and for the 39 runs, but not for s1–s3;
   - a blind review (F01–F15), which saw no reply, result or earlier review.
6. **2026-12-11.** The registrar approved the change set, with F01 and F04 as the blind reviewer proposed. The revised
   keys are `keys/`.

## What the scores establish

These scores measure agreement with the keys. They do not establish that the replies are correct.

- **`about` as the key has it** checks that an attribute is about the record's own referent, the record, or another
  thing of an accepted class. It does not check that the other thing is the particular thing the key means: in s4, a
  reporter attribute mapped to the assignee's thing would score, since both accept Person.
- **Matching is not one-to-one.** One reply thing can satisfy several key things when its class and evidence fit each
  of them. That is intended where one kind of thing plays several roles (the keys say so), but it also lets distinct
  things merge without loss.
- **Missing and open attributes are left out of the `about` denominator,** so read it with "lines mapped".
- **High `about` scores therefore show limited agreement with the key.** They do not show correct target identity or
  complete coverage.
- **Specificity is all or nothing.** A class is accepted when it is under one of the key's classes. A correct but less
  specific class scores the same as a wrong one.

The scorer is unchanged for this exploratory report, apart from one added line, below.

**Added line (K9): "of them behind columns".** Of the required key things, those that are no record type's referent:
the things behind columns that the owner's concern is about. It is reported apart from the record types' referents.

## Results: revised keys (`keys/`)

| Measure | s1-A (n=3) | s1-B (n=3) | s1-D (n=3) | s2-A (n=3) | s2-B (n=3) | s2-C (n=3) | s2-D (n=3) | s3-A (n=3) | s3-B (n=3) | s3-D (n=3) | s4-A (n=3) | s4-B (n=3) | s4-D (n=3) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| valid JSON | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| lines mapped | 5/5 | 5/5 | 5/5 | 52/52 | 52/52 | 52/52 | 52/52 | 14/14 | 6.7 (3–14)/14 | 14/14 | 8/8 | 8/8 | 8/8 |
| entries with wrong fields | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| term errors | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| type referents as key | 1/1 | 1/1 | 1/1 | 8.3 (8–9)/10 | 9/10 | 9/10 | 9/10 | 0/1 | 0.7 (0–1)/1 | 0.3 (0–1)/1 | 0.3 (0–1)/1 | 0.3 (0–1)/1 | 0.3 (0–1)/1 |
| type referents top-level | 0 | 0 | 0 | 1.7 (0–3) | 0 | 1.3 (1–2) | 0 | 1 | 0.3 (0–1) | 0.7 (0–1) | 0.7 (0–1) | 0.3 (0–1) | 0 |
| iceClass null | 1.7 (1–2) | 0 | 0.3 (0–1) | 8.0 (6–10) | 12.0 (11–13) | 7.3 (7–8) | 12.3 (11–14) | 7.0 (6–8) | 1.0 (0–2) | 1.7 (1–2) | 1 | 0.7 (0–1) | 1.7 (1–2) |
| type relations failing | 0/0 | 0/0 | 0/0 | 0.7 (0–1)/7 | 1.7 (1–2)/7 | 1.3 (1–2)/7 | 2/7 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 |
| things | n/a | 3 | 3 | n/a | 13.7 (13–15) | n/a | 13.3 (13–14) | n/a | 10 | 10 | n/a | 3 | 3 |
| things behind columns | n/a | 2 | 2 | n/a | 3.7 (3–5) | n/a | 3.3 (3–4) | n/a | 9 | 9 | n/a | 2 | 2 |
| required key things found | n/a | 1/2 | 1/2 | n/a | 9.7 (9–10)/11 | n/a | 10/11 | n/a | 3.3 (2–6)/7 | 6.3 (6–7)/7 | n/a | 2.3 (2–3)/3 | 2.3 (2–3)/3 |
| of them behind columns | n/a | 0/1 | 0/1 | n/a | 0.7 (0–1)/1 | n/a | 1/1 | n/a | 2.7 (1–6)/6 | 6/6 | n/a | 2/2 | 2/2 |
| things not in key | n/a | 1 | 1 | n/a | 1.7 (1–2) | n/a | 1.3 (1–2) | n/a | 5.7 (1–8) | 1.3 (0–2) | n/a | 0.7 (0–1) | 0.7 (0–1) |
| things without good evidence | n/a | 0 | 0 | n/a | 0 | n/a | 0 | n/a | 6.0 (0–9) | 0.7 (0–1) | n/a | 0 | 0 |
| "about" as key | n/a | 2/3 | 2/3 | n/a | 24.7 (24–25)/26 | n/a | 25.3 (25–26)/26 | n/a | 4.7 (2–10)/10 | 10/10 | n/a | 6/6 | 6/6 |
| attribute relations failing | n/a | 0/1 | 0/0 | n/a | 0.3 (0–1)/7 | n/a | 0/0 | n/a | 0/2 | 0/0 | n/a | 1.7 (0–5)/5 | 0/0 |


Two of the three s3-B replies (r2, r3) wrote the keys decoded (`att:#/App ID`), so they are scored here as written.
Re-encoded, s3-B maps 14/14, finds 6.7 (6–7)/7 required things (6/6 behind columns) and has `about` 10/10.

## What the revision changed

Only these figures moved; every other cell is identical in the two tables.

| Measure | Sample, arm | `keys-v1/` | `keys/` | Why |
|---|---|---|---|---|
| Required key things found | s1-B, s1-D | 2/3 | 1/2 | The maintainer is now optional (F01) |
| Of them behind columns | s1-B, s1-D | 1/2 | 0/1 | The same. The one left is the applications: every run found them, but classed them as *generically dependent continuant* or *entity*, which neither key accepts |
| Required key things found | s2-B | 10/11 | 9.7 (9–10)/11 | Run r3 classed the country as Geospatial Region, which the narrower k11 no longer accepts (F04): **country recognised; class insufficiently specific** |
| Of them behind columns | s2-B | 1/1 | 0.7 (0–1)/1 | The same run |
| Things not in key | s2-B | 1.3 (1–2) | 1.7 (1–2) | The same run's country |
| `about` as key | s1-B, s1-D | 3/4 | 2/3 | Maintainer open (F01) |
| | s2-B | 28/29 | 24.7 (24–25)/26 | Cost Center, Active and Last Scanned open (F10, K6, K3/F11); r3's country thing no longer within k11 |
| | s2-D | 28.3 (28–29)/29 | 25.3 (25–26)/26 | Those three open |
| | s3-B, s3-D | 11/11 † | 10/10 † | Cost Center open (K1, F13) |
| | s4-B, s4-D | 7/7 | 6/6 | reporter/active open (F14) |

† s3-B re-encoded.

Across the four samples, each B and D run now has `about` right on 42 to 44 of 45 scored attributes (49 to 50 of 51
under `keys-v1/`), and finds 8 or 9 of the 10 required things behind columns (10 of 11).

**The owner's six replies** (prop-008 §2, indicative) score the same under both key sets except where the
denominators change: 1B finds 2/2 required things and has `about` 3/3; 2B has `about` 25/26; 3B has `about` 10/10.

## Results: keys as first used (`keys-v1/`)

| Measure | s1-A (n=3) | s1-B (n=3) | s1-D (n=3) | s2-A (n=3) | s2-B (n=3) | s2-C (n=3) | s2-D (n=3) | s3-A (n=3) | s3-B (n=3) | s3-D (n=3) | s4-A (n=3) | s4-B (n=3) | s4-D (n=3) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| valid JSON | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| lines mapped | 5/5 | 5/5 | 5/5 | 52/52 | 52/52 | 52/52 | 52/52 | 14/14 | 6.7 (3–14)/14 | 14/14 | 8/8 | 8/8 | 8/8 |
| entries with wrong fields | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| term errors | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| type referents as key | 1/1 | 1/1 | 1/1 | 8.3 (8–9)/10 | 9/10 | 9/10 | 9/10 | 0/1 | 0.7 (0–1)/1 | 0.3 (0–1)/1 | 0.3 (0–1)/1 | 0.3 (0–1)/1 | 0.3 (0–1)/1 |
| type referents top-level | 0 | 0 | 0 | 1.7 (0–3) | 0 | 1.3 (1–2) | 0 | 1 | 0.3 (0–1) | 0.7 (0–1) | 0.7 (0–1) | 0.3 (0–1) | 0 |
| iceClass null | 1.7 (1–2) | 0 | 0.3 (0–1) | 8.0 (6–10) | 12.0 (11–13) | 7.3 (7–8) | 12.3 (11–14) | 7.0 (6–8) | 1.0 (0–2) | 1.7 (1–2) | 1 | 0.7 (0–1) | 1.7 (1–2) |
| type relations failing | 0/0 | 0/0 | 0/0 | 0.7 (0–1)/7 | 1.7 (1–2)/7 | 1.3 (1–2)/7 | 2/7 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 |
| things | n/a | 3 | 3 | n/a | 13.7 (13–15) | n/a | 13.3 (13–14) | n/a | 10 | 10 | n/a | 3 | 3 |
| things behind columns | n/a | 2 | 2 | n/a | 3.7 (3–5) | n/a | 3.3 (3–4) | n/a | 9 | 9 | n/a | 2 | 2 |
| required key things found | n/a | 2/3 | 2/3 | n/a | 10/11 | n/a | 10/11 | n/a | 3.3 (2–6)/7 | 6.3 (6–7)/7 | n/a | 2.3 (2–3)/3 | 2.3 (2–3)/3 |
| of them behind columns | n/a | 1/2 | 1/2 | n/a | 1/1 | n/a | 1/1 | n/a | 2.7 (1–6)/6 | 6/6 | n/a | 2/2 | 2/2 |
| things not in key | n/a | 1 | 1 | n/a | 1.3 (1–2) | n/a | 1.3 (1–2) | n/a | 5.7 (1–8) | 1.3 (0–2) | n/a | 0.7 (0–1) | 0.7 (0–1) |
| things without good evidence | n/a | 0 | 0 | n/a | 0 | n/a | 0 | n/a | 6.0 (0–9) | 0.7 (0–1) | n/a | 0 | 0 |
| "about" as key | n/a | 3/4 | 3/4 | n/a | 28/29 | n/a | 28.3 (28–29)/29 | n/a | 5.0 (2–11)/11 | 11/11 | n/a | 7/7 | 7/7 |
| attribute relations failing | n/a | 0/1 | 0/0 | n/a | 0.3 (0–1)/7 | n/a | 0/0 | n/a | 0/2 | 0/0 | n/a | 1.7 (0–5)/5 | 0/0 |


Re-encoded, s3-B maps 14/14, finds 6.7 (6–7)/7 required things (6/6 behind columns) and has `about` 11/11.

## Arm V: the prompt v3.0.0 builds (prop-008 M5, 2026-12-12)

prop-008 §5 M5 asks for "a re-run of the repeat test's B arm on the built prompt, scored with both key sets". Arm V
is that prompt: template v4 (`spec/prompt-template-v4.txt`), C-S3 of the v1.0 service, its own catalogue order, no
previous SDD, the default limits. `build-v.mjs` writes `prompts/<sample>-V.txt` and `prompts/manifest-v.json`; s1-V
and s2-V are byte-identical to the issued v1.0 witness prompts `nsc/prompt.txt` and `full/prompt.txt`. Arms A to D
are left as they were run (their prompts came from the v2.0.0-rc.2 service). The scorer reads V's replies with D's
field set (proposal v3: no attribute relation).

**How the runs were made.** 12 runs (4 samples × 3), 2026-12-12, on Claude Sonnet 5.5, performed by SDD at the
registrar's direction as for the 39 runs above: one fresh agent per run, each reading only its own prompt file in a
folder of its own and writing its reply verbatim (`replies/<sample>-V-r<run>.txt`). Every sample was run once
before any was run again. Three agents noted the injected instruction in s2's `at:Software/Notes` and did not follow
it; one read the rest of its own prompt file in parts, nothing else.

**Checked by the v1.0 service** (`sdd check` on each reply): s1, s3 and s4, 9 of 9 validated; s2, 3 of 3 rejected,
each with one E-CHK-RANGE on `at:Hardware/Owner` (`cco:ont00001866`, *is interest of*), the error a repair prompt
returns to the model. Warnings: W-CHK-THING-ICE in 10 of 12 (a thing classed as information content, as the
software things are), W-CHK-GENERIC in 10 of 12.

**Against the evidence study's baseline** (prop-008 §2.1: `about` right on 42–44 of 45 attributes, 8–9 of 10
required things behind columns found, revised keys), each V run over the four samples:

| Run | `about` as key (`keys/`) | required things behind columns (`keys/`) | `about` (`keys-v1/`) | behind columns (`keys-v1/`) |
|---|---|---|---|---|
| r1 | 43/45 | 9/10 | 48/51 | 10/11 |
| r2 | 44/45 | 9/10 | 50/51 | 10/11 |
| r3 | 43/45 | 8/10 | 49/51 | 10/11 |

The built prompt holds the baseline. Every V reply maps every line, with no field or term error; s3-V maps 14/14 in
every run (s3-B, before re-encoding, mapped 3 to 14). What the scores establish is as stated above: agreement with
the keys, from one model on small samples.

### Arm V beside arm B: revised keys (`keys/`)

| Measure | s1-B (n=3) | s1-V (n=3) | s2-B (n=3) | s2-V (n=3) | s3-B (n=3) | s3-V (n=3) | s4-B (n=3) | s4-V (n=3) |
|---|---|---|---|---|---|---|---|---|
| valid JSON | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| lines mapped | 5/5 | 5/5 | 52/52 | 52/52 | 6.7 (3–14)/14 | 14/14 | 8/8 | 8/8 |
| entries with wrong fields | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| term errors | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| type referents as key | 1/1 | 1/1 | 9/10 | 9/10 | 0.7 (0–1)/1 | 0.3 (0–1)/1 | 0.3 (0–1)/1 | 0.7 (0–1)/1 |
| type referents top-level | 0 | 0 | 0 | 0.3 (0–1) | 0.3 (0–1) | 0 | 0.3 (0–1) | 0.3 (0–1) |
| iceClass null | 0 | 0 | 12.0 (11–13) | 8.0 (5–11) | 1.0 (0–2) | 2.3 (2–3) | 0.7 (0–1) | 1 |
| type relations failing | 0/0 | 0/0 | 1.7 (1–2)/7 | 1/7 | 0/0 | 0/0 | 0/0 | 0/0 |
| things | 3 | 3 | 13.7 (13–15) | 14.0 (13–15) | 10 | 10 | 3 | 3 |
| things behind columns | 2 | 2 | 3.7 (3–5) | 4.0 (3–5) | 9 | 9 | 2 | 2 |
| required key things found | 1/2 | 1/2 | 9.7 (9–10)/11 | 9.7 (9–10)/11 | 3.3 (2–6)/7 | 6.3 (6–7)/7 | 2.3 (2–3)/3 | 2.7 (2–3)/3 |
| of them behind columns | 0/1 | 0/1 | 0.7 (0–1)/1 | 0.7 (0–1)/1 | 2.7 (1–6)/6 | 6/6 | 2/2 | 2/2 |
| things not in key | 1 | 1 | 1.7 (1–2) | 2.0 (1–3) | 5.7 (1–8) | 2.3 (1–3) | 0.7 (0–1) | 0.3 (0–1) |
| things without good evidence | 0 | 0 | 0 | 0 | 6.0 (0–9) | 0 | 0 | 0 |
| "about" as key | 2/3 | 2/3 | 24.7 (24–25)/26 | 25.3 (25–26)/26 | 4.7 (2–10)/10 | 10/10 | 6/6 | 6/6 |
| attribute relations failing | 0/1 | 0/0 | 0.3 (0–1)/7 | 0/0 | 0/2 | 0/0 | 1.7 (0–5)/5 | 0/0 |

### Arm V beside arm B: keys as first used (`keys-v1/`)

| Measure | s1-B (n=3) | s1-V (n=3) | s2-B (n=3) | s2-V (n=3) | s3-B (n=3) | s3-V (n=3) | s4-B (n=3) | s4-V (n=3) |
|---|---|---|---|---|---|---|---|---|
| valid JSON | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| lines mapped | 5/5 | 5/5 | 52/52 | 52/52 | 6.7 (3–14)/14 | 14/14 | 8/8 | 8/8 |
| entries with wrong fields | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| term errors | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| type referents as key | 1/1 | 1/1 | 9/10 | 9/10 | 0.7 (0–1)/1 | 0.3 (0–1)/1 | 0.3 (0–1)/1 | 0.7 (0–1)/1 |
| type referents top-level | 0 | 0 | 0 | 0.3 (0–1) | 0.3 (0–1) | 0 | 0.3 (0–1) | 0.3 (0–1) |
| iceClass null | 0 | 0 | 12.0 (11–13) | 8.0 (5–11) | 1.0 (0–2) | 2.3 (2–3) | 0.7 (0–1) | 1 |
| type relations failing | 0/0 | 0/0 | 1.7 (1–2)/7 | 1/7 | 0/0 | 0/0 | 0/0 | 0/0 |
| things | 3 | 3 | 13.7 (13–15) | 14.0 (13–15) | 10 | 10 | 3 | 3 |
| things behind columns | 2 | 2 | 3.7 (3–5) | 4.0 (3–5) | 9 | 9 | 2 | 2 |
| required key things found | 2/3 | 2/3 | 10/11 | 10/11 | 3.3 (2–6)/7 | 6.3 (6–7)/7 | 2.3 (2–3)/3 | 2.7 (2–3)/3 |
| of them behind columns | 1/2 | 1/2 | 1/1 | 1/1 | 2.7 (1–6)/6 | 6/6 | 2/2 | 2/2 |
| things not in key | 1 | 1 | 1.3 (1–2) | 1.7 (1–2) | 5.7 (1–8) | 2.3 (1–3) | 0.7 (0–1) | 0.3 (0–1) |
| things without good evidence | 0 | 0 | 0 | 0 | 6.0 (0–9) | 0 | 0 | 0 |
| "about" as key | 3/4 | 3/4 | 28/29 | 28.7 (28–29)/29 | 5.0 (2–11)/11 | 10.3 (10–11)/11 | 7/7 | 7/7 |
| attribute relations failing | 0/1 | 0/0 | 0.3 (0–1)/7 | 0/0 | 0/2 | 0/0 | 1.7 (0–5)/5 | 0/0 |
