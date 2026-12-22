# SDD format 4 consumer pack v1

A test you run inside your own environment. It checks that your publisher reads an SDD v3.0.0 dictionary (format
4) as intended. Everything here is synthetic. We need no access to your software, code or data, and nothing
proprietary has to leave your environment.

Prepared 2026-12-22 by Claude, an agent, at the direction of Aaron Damiano, SDD product owner. Questions and
results go to Aaron.

## What is in the pack

| Path | What it is |
|---|---|
| `inputs/roster.csv` | Three invented rows: assignment, member, team, role, job title, project, board URL |
| `inputs/roster.contract.json` | Its source contract (NSC 1.0), made by NSC-GEN v0.4.1 and unedited; valid, ready |
| `inputs/sdd.jsonld` | The saved dictionary, SDD v3.0.0, `sddVersion` 4 |
| `PROJECTION.md` | The minimal graph the queries test against. **Proposed, for agreement with you** |
| `queries/Q01.rq` … `Q11.rq` | Numbered SPARQL ASK queries, each saying what it checks and its expected answer |
| `expected.json` | The expected answers. Q01–Q10 are required; Q11 is informational |
| `RETURN-FORM.md` | What to send back |
| `run-queries.py` | Optional helper: runs every query on a graph file and compares with `expected.json` (Python, rdflib) |
| `reference/projection.nt` | Our own projection of the inputs, which passes every query. Use it to check your query runner |
| `reference/controls/*.nt` | Four deliberately wrong projections, each failing the queries named below |
| `reference/project.py` | The script that made the reference and the controls |
| `provenance/` | How the dictionary was made: prompt, reply, check report, decisions |
| `SHA256SUMS.txt` | The SHA-256 of every file above |

**The pack hash** is the SHA-256 of `SHA256SUMS.txt`. Aaron gives it to you with the pack; quote it in your return.

**The reply in `provenance/` was hand-authored** by the agent, in place of an LLM. It shows what the format records,
not what an LLM would propose. Its check and acceptance are real runs of SDD v3.0.0.

## What the queries test

A consumer that accepts format 4 but ignores `things`, `about`, `role` or `relation` still produces a graph, but
it can change the meaning. The queries test four things:

| Area | Queries | Correct reading |
|---|---|---|
| Job-title target | Q01, Q02, Q10 | The job title designates the occupation role, not the assignment |
| Assignment ownership preserved | Q03 | The job title stays a value of the assignment record it was read from |
| Board and project are separate targets | Q04, Q05, Q06 | The URL designates the board, the name designates the project, and they are not one thing |
| The chosen relation's direction | Q07, Q08, Q09 | The assignment *has participant* the person, in that direction only; no relation is invented where none was chosen |
| (informational) No identity inferred | Q11 | Equal team names in two records are not merged |

**Not tested:** an edge between the board and the project, which this format cannot express (no query needs one);
splitting a cell into several values; values about the record itself, or undecided.

The controls show the queries catch real misreadings:
- `owner-as-target.nt` uses the structural owner as every value's target. It fails Q01, Q02, Q04–Q07 and Q10.
- `reversed-relation.nt` fails Q07 and Q08.
- `ownership-moved.nt` fails Q03 and Q07.
- `invented-relations.nt` fails Q09.

## What to do

1. Check the files against `SHA256SUMS.txt`, and `SHA256SUMS.txt` against the pack hash.
2. Read `PROJECTION.md`. If your publisher writes a different shape, tell us how its output corresponds to P1–P6.
   If it cannot, say so: that is a result.
3. Run your publisher on `inputs/` unchanged, and record its build identifier.
4. Return **one** of:
   - **(a) the graph output** it wrote, in any RDF serialization (it contains only our invented data); or
   - **(b) the query results**, run inside your environment on that output: one true/false per query.
     `run-queries.py` does this if you can use Python with rdflib; any SPARQL 1.1 engine will do.
5. Fill in `RETURN-FORM.md`: the pack hash, the publisher build identifier, (a) or (b), and the three questions.

If your publisher does not read format 4 yet, answer the questions and say so. That is a useful result too.
