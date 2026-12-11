# prop-008 repeat test: results

39 runs, 2026-12-11, on Claude Sonnet 5.5: one fresh agent per run, each reading only its own prompt file, kept in a folder of its own, and writing its reply verbatim. The runs were performed by SDD at the registrar's direction. Scored by `score.mjs` against `keys/` as approved with the registrar's rulings of 2026-12-11. Mean over three runs, with the range where they differ. Findings are in [`../prop-008.md`](../prop-008.md) §2.1.

Two of the three s3-B replies (r2, r3) wrote the keys decoded (`att:#/App ID`), so they are scored here as written. Re-encoded, s3-B maps 14/14, finds 6.7 (6–7)/7 required things and has `about` 11/11.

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
| things not in key | n/a | 1 | 1 | n/a | 1.3 (1–2) | n/a | 1.3 (1–2) | n/a | 5.7 (1–8) | 1.3 (0–2) | n/a | 0.7 (0–1) | 0.7 (0–1) |
| things without good evidence | n/a | 0 | 0 | n/a | 0 | n/a | 0 | n/a | 6.0 (0–9) | 0.7 (0–1) | n/a | 0 | 0 |
| "about" as key | n/a | 3/4 | 3/4 | n/a | 28/29 | n/a | 28.3 (28–29)/29 | n/a | 5.0 (2–11)/11 | 11/11 | n/a | 7/7 | 7/7 |
| attribute relations failing | n/a | 0/1 | 0/0 | n/a | 0.3 (0–1)/7 | n/a | 0/0 | n/a | 0/2 | 0/0 | n/a | 1.7 (0–5)/5 | 0/0 |

