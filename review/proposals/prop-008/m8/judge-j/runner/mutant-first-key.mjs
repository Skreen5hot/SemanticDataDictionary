// Judge (Task J): a black-box mutant of the CLI for the runner's --impl, to show that W-CS6-Δ105 bites. It runs the
// real src/cli/sdd.mjs unchanged and, on an `accept` refused E-ACC-THING-ACT whose decisions hold a merge of two {key}
// references naming the refusal's key, rewrites the refusal's key to the pair's FIRST reference (the rule before
// 2026-12-14, "keyed by its first reference"; m8/spec.md §2.5). Everything else passes through byte for byte.
import { spawnSync } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const args = process.argv.slice(2);
const r = spawnSync(process.execPath, [join(ROOT, 'src/cli/sdd.mjs'), ...args], { encoding: 'buffer' });
let err = r.stderr.toString('utf8');
if (args[0] === 'accept' && r.status === 1) {
  try {
    const line = err.split('\n').find((l) => l.trim().startsWith('{')); const o = JSON.parse(line);
    const dec = JSON.parse(readFileSync(args[3], 'utf8'));
    if (o.code === 'E-ACC-THING-ACT') for (const m of dec.merges || []) { const p = Array.isArray(m) ? m : m.pair;
      if (p && typeof p[0]?.key === 'string' && typeof p[1]?.key === 'string' && (o.key === p[0].key || o.key === p[1].key)) { o.key = p[0].key; err = err.replace(line, JSON.stringify(o)); break; } }
  } catch { /* pass through */ }
}
process.stdout.write(r.stdout); process.stderr.write(err); process.exit(r.status ?? 1);
