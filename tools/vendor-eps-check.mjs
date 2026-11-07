#!/usr/bin/env node
// Checks the vendored edge-project-store module against its pins (prop-005 §7, M3-8). Node built-ins only.
//
//   node tools/vendor-eps-check.mjs
//
// vendor/edge-project-store/PROVENANCE.md lists every vendored file with its SHA-256 and size. This recomputes
// each one from the bytes on disk and fails on a changed byte, a missing file or an extra file. The folder is -text,
// so a checkout never rewrites line endings; the digest is the check (EPS's LICENSE is committed with CRLF, and
// that is its pinned content). Exit 0 when every pin holds, 1 otherwise.

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'vendor', 'edge-project-store');
const COMMIT = /commit `([0-9a-f]{40})`/;
const ROW = /^\| `([^`]+)` \| `([0-9a-f]{64})` \| ([0-9]+) \|$/;

const problems = [];
const provenance = fs.readFileSync(path.join(DIR, 'PROVENANCE.md'), 'utf8');
const commit = COMMIT.exec(provenance)?.[1];
if (!commit) problems.push('PROVENANCE.md names no full 40-hex commit');
const pins = new Map();
for (const line of provenance.split('\n')) {
  const m = ROW.exec(line);
  if (m) pins.set(m[1], { sha256: m[2], bytes: Number(m[3]) });
}
if (pins.size === 0) problems.push('PROVENANCE.md lists no files');

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : [path.relative(DIR, p).split(path.sep).join('/')];
});
const present = new Set(walk(DIR).filter((f) => f !== 'PROVENANCE.md'));

for (const [file, pin] of pins) {
  if (!present.has(file)) { problems.push(`${file}: pinned but missing`); continue; }
  const bytes = fs.readFileSync(path.join(DIR, file));
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (sha !== pin.sha256) problems.push(`${file}: sha256 ${sha}, pinned ${pin.sha256}`);
  if (bytes.length !== pin.bytes) problems.push(`${file}: ${bytes.length} bytes, pinned ${pin.bytes}`);
}
for (const file of present) if (!pins.has(file)) problems.push(`${file}: present but not pinned in PROVENANCE.md`);

if (problems.length) {
  for (const p of problems) console.log(`FAIL  ${p}`);
  process.exitCode = 1;
} else {
  console.log(`ok: ${pins.size} vendored EPS files match their pins at ${commit.slice(0, 7)}`);
}
