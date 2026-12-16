"""prop-008 M5–M8 mutant builds: one planted fault per detached worktree. Usage: python -I make-v3.py <repo> <commit> <outRoot> [names...]
Service mutants (s-*) are for the judge's runner and V-S properties; page mutants (p-*) for H-O1/H-O3 and V-O."""
import subprocess, sys, os, io, shutil
REPO, COMMIT, OUT = sys.argv[1:4]
ONLY = set(sys.argv[4:])
M = {
  # R-S36: a referent reserved even when its check fails (the registrar's M3 point 1)
  's1-reserve-before-check': ('src/core/check.mjs',
      '        if (ok) referentsNamed.add(value);',
      '        referentsNamed.add(value); // MUTANT s1'),
  # R-S35: reference/containment names the range first when both sides fail
  's2-range-first': ('src/core/accept.mjs',
      "const order = slot.kind === 'attribute' ? ['range', 'domain'] : ['domain', 'range'];",
      "const order = ['range', 'domain']; // MUTANT s2"),
  # R-S35: an Agent-only side counted as an error
  's3-agent-hard': ('src/core/accept.mjs',
      "(d !== null || x.side === 'range') && !agentCase(x));",
      "(d !== null || x.side === 'range')); /* MUTANT s3 */"),
  # R-S17: the previous SDD's retired history dropped (the registrar's M3 point 2)
  's4-retired-dropped': ('src/core/accept.mjs',
      '[...previous.retired.filter((m) => !slotByKey.has(m.key)), ...previous.mappings',
      '[/* MUTANT s4 */ ...previous.mappings'),
  # R-S38: no W-CHK-THING-ICE
  's5-no-thing-ice': ('src/core/check.mjs',
      "      if (terms.isIce(t.class)) {\n        warnings.push(entry('W-CHK-THING-ICE'",
      "      if (false) { // MUTANT s5\n        warnings.push(entry('W-CHK-THING-ICE'"),
  # R-S8: an Agent case reported as E-CHK-RANGE
  's6-agent-error': ('src/core/check.mjs',
      "if (j.status === 'error') err('E-CHK-RANGE'",
      "if (j.status !== 'pass') err('E-CHK-RANGE'"),
  # R-S39/R-S23: the confirmations detail reworded
  's7-confirm-detail': ('src/core/things.mjs',
      "return 'confirmations must be an array';",
      "return 'confirmations must be a list'; // MUTANT s7"),
  # R-S39: a taken key's suffix starts at #3
  's8-key-suffix': ('src/core/things.mjs',
      'for (let n = 2; ; n++) if (!taken.has(`${candidate}#${n}`))',
      'for (let n = 3; ; n++) if (!taken.has(`${candidate}#${n}`)) /* MUTANT s8 */'),
  # R-S12: the line limit ignored when filling
  's9-no-line-limit': ('src/core/prompt.mjs',
      'cur.lines + gl <= maxLines',
      'true /* MUTANT s9 */'),
  # CV-O2/R-S38: Confirm assessed not recorded as an act
  'p1-confirm-no-act': ('site/session.mjs',
      "    s.acts.push({ act: 'confirm', thing: refOf(token), by: s.acceptorName, at });",
      "    // MUTANT p1: act not recorded"),
  # R-S42: the chooser offers relations that fail
  'p2-chooser-offers-failing': ('site/session.mjs',
      "      else if (j.status === 'agent') b.push(t.curie);",
      "      else b.push(t.curie); // MUTANT p2"),
  # CV-O4: a committed sdd-work/3 review replayed by the current engine
  'p3-v3-current-engine': ('site/project-mode.mjs',
      "  'sdd-work/3': { sddVersion: 3, engine: V200_ENGINE, resumable: false },",
      "  'sdd-work/3': { sddVersion: 3, engine: 'current', resumable: false }, // MUTANT p3"),
  # R-S18 (J-M6-3): E-ACC-UNCOVERED judged in decisions order, not key order
  's10-uncovered-decisions-order': ('src/core/accept.mjs',
      'for (const d of [...dec.decisions].sort((x, y) => cmp(x.key, y.key))) {',
      'for (const d of dec.decisions) { // MUTANT s10'),
  # R-S39 (J-M6-5): a {key} confirmation admitted whatever it names
  's11-key-confirm-any': ('src/core/things.mjs',
      "const names = 'key' in ref ? prevWritten.has(ref.key) :",
      "const names = 'key' in ref ? true /* MUTANT s11 */ :"),
  # R-S40 (F1): a re-accepted known thing also written to retiredThings
  's12-reaccepted-also-retired': ('src/core/things.mjs',
      'carried.retiredThings.filter((t) => !reaccepted.has(t.key))',
      'carried.retiredThings /* MUTANT s12 */'),
  # CV-O3/V-O1 (J-M6-1): the null-equivalents act without name and time
  'p4-nulleq-no-by-at': ('site/session.mjs',
      "s.acts.push({ act: 'setNullEquivalents', key, text: String(text), by: s.acceptorName, at });",
      "s.acts.push({ act: 'setNullEquivalents', key, text: String(text) }); // MUTANT p4"),
  # CV-O2 (J-M6-4): checking an earlier reply again makes it the latest
  'p5-recheck-is-latest': ('site/session.mjs',
      "if (sameReply(i) === i && current(r) && r.report.status === 'validated' && mappingIn(i, key)) return i;",
      "if (current(r) && r.report.status === 'validated' && mappingIn(i, key)) return i; // MUTANT p5"),
  # ---- M8 (2026-12-14, the registrar's review of c9204a6): this round's fixes ----
  # R-S39 (W-CS6-Δ105): two unresolved {key} references keyed by the first in the pair, not the earlier key
  's13-unresolved-first-ref': ('src/core/things.mjs',
      "for (const j of unresolved.length ? unresolved : own) fails.push(j.fail);",
      "fails.push((unresolved.length ? unresolved : own)[0].fail); // MUTANT s13"),
  # J-M7-3: Reject thing's scope misses an undecided attribute shown in another section
  'p6-scope-decided-only': ('site/session.mjs',
      "else if (p && p.mapping && namesThing(p.mapping.about)) base = tokenIn(p.reportId, p.mapping.about);",
      "else if (p && p.mapping && namesThing(p.mapping.about) && effectiveDecision(slot.key)) base = tokenIn(p.reportId, p.mapping.about); // MUTANT p6"),
  # Q-M7-2: any reply's mapping makes T a type's referent for Reject thing
  'p7-referent-any-reply': ('site/session.mjs',
      "for (const k of tk) { const r = effectiveReferent(k); if (r !== null && !model.splitOf(t) && model.find(r) === t) keys.add(k); }",
      "for (const k of tk) { const r = effectiveReferent(k); const pt = parseToken(t); if ((r !== null && !model.splitOf(t) && model.find(r) === t) || (pt && !pt.known && mappingIn(pt.reportId, k)?.referent === pt.id)) keys.add(k); } // MUTANT p7"),
  # Q-M7-1: a merge does not keep the section it was made in
  'p8-merge-not-anchored': ('site/session.mjs',
      "for (const m of model.merges) if (valid(m.section)) anchor(m.section, localRoot(m.section, m.survivor));",
      "// MUTANT p8: merges not anchored"),
  # J-M7-2: Split… judged against the thing's first block, not the one pressed
  'p9-split-first-block': ('site/session.mjs',
      "    const b = blockOf(token, section);\n    if (!b || b.split) return NO_THING;",
      "    const b = blockOf(token, null); // MUTANT p9\n    if (!b || b.split) return NO_THING;"),
  # Q-M7-3: the merge note names a key while the survivor is undetermined
  'p10-note-key-undetermined': ('site/app.mjs',
      "m.determined ? [T[0], q(m.a), T[1], q(m.b), T[2], q(m.survivor), T[3]]",
      "true /* MUTANT p10 */ ? [T[0], q(m.a), T[1], q(m.b), T[2], q(m.survivor), T[3]]"),
  # Q-M7-1 widened: a Confirm assessed does not keep the section it was made in
  # (anchor moved at 62deda9 and 360ba33, where J-M8-2 and N-Q2 rewrote this loop; the fault is the same)
  'p11-confirm-not-anchored': ('site/session.mjs',
      "for (const [tok, c] of confirmationsHeld()) if (model.info(tok) && valid(c.section)) anchor(c.section, localRoot(c.section, tok));",
      "// MUTANT p11: confirmations not anchored"),
  # CV-O2 (W-PRO8-Δ23): a relation the chooser no longer offers is kept, not cleared
  'p12-relation-not-cleared': ('site/session.mjs',
      "        held.delete(it.key);\n        relationsClearedHeld(true).add(it.key);",
      "        // MUTANT p12: relation not cleared"),
  # J-M8-2, N-Q2 (M-Q1 decided (1), (2)): a merge or confirmation keeps its section by the chain's final survivor,
  # though that is another reply's thing
  'p13-anchored-on-other-reply-survivor': ('site/session.mjs',
      "for (let m = takenBy(t); m && !otherReply(m.survivor, R); m = takenBy(t)) t = m.survivor;",
      "for (let m = takenBy(t); m; m = takenBy(t)) t = m.survivor; // MUTANT p13"),
  # J-M8-3, N-Q3 (Q-M7-3 B): the note names a survivor the save does not write to things
  'p14-note-names-unwritten-key': ('site/session.mjs',
      "const unwritten = new Set(merges.filter((m) => m.determined && !writes(find(m.survivor)))",
      "const unwritten = new Set(merges.filter((m) => false /* MUTANT p14 */ && m.determined && !writes(find(m.survivor)))"),
  # J-M8-5 (CV-O2 (iii), UI-CONTRACT go-to-confirmation): Go to the confirmation ignores the section its text names
  'p15-goto-confirmation-any-section': ('site/app.mjs',
      "goTo({ place: 'confirmation', thing: token, report });",
      "goTo({ place: 'confirmation', thing: token }); /* MUTANT p15 */"),
}
os.makedirs(OUT, exist_ok=True)
for name, (path, old, new) in M.items():
    if ONLY and name not in ONLY: continue
    d = os.path.join(OUT, name)
    if os.path.isdir(d):
        subprocess.run(['git', '-C', REPO, 'worktree', 'remove', '--force', d], capture_output=True)
        shutil.rmtree(d, ignore_errors=True)
    subprocess.run(['git', '-C', REPO, 'worktree', 'add', '-q', '--detach', d, COMMIT], check=True)
    p = os.path.join(d, path)
    s = io.open(p, encoding='utf-8').read()
    assert s.count(old) == 1, (name, 'anchor not found once', s.count(old))
    io.open(p, 'w', encoding='utf-8', newline='').write(s.replace(old, new))
    r = subprocess.run(['node', 'tools/build-site.mjs'], cwd=d, capture_output=True, text=True)
    print(name, 'planted in', path, '; build exit', r.returncode, flush=True)
