#!/usr/bin/env node
// Checks the vendored modules against their pins. Node built-ins only.
//
//   node tools/vendor-check.mjs
//
// Each folder's PROVENANCE.md lists every vendored file with its SHA-256 and size: vendor/edge-project-store (the EPS
// module, prop-005 §7, M3-8), vendor/nsc (the NSC validator, prop-007 N-2, SDD-service R-S25), vendor/sdd-v1.2.0
// (SDD v1.2.0's session and core, the pinned replay of sdd-work/1 files, prop-006 Q3), vendor/sdd-v2.0.0-rc.2 (rc.2's
// session, core and resources, the pinned replay of sdd-work/2 files, prop-009 §4.3) and vendor/nsc-gen (NSC-GEN,
// for the property harness's generator G3 only; never imported by the product, NG-S12). This recomputes
// each one from the bytes on disk and fails on a changed byte, a missing file or an extra file. The folders are -text,
// so a checkout never rewrites line endings; the digest is the check (EPS's LICENSE is committed with CRLF, and
// that is its pinned content). Exit 0 when every pin holds, 1 otherwise. (Was tools/vendor-eps-check.mjs.)

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODULES = [['edge-project-store', 'EPS'], ['nsc', 'NSC validator'], ['sdd-v1.2.0', 'SDD v1.2.0 (sdd-work/1 replay)'],
  ['sdd-v2.0.0-rc.2', 'SDD v2.0.0-rc.2 (sdd-work/2 replay, with its resources)'], ['sdd-v2.0.0', 'SDD v2.0.0 (sdd-work/3 replay, with its resources; prop-008 M3)'], ['nsc-gen', 'NSC-GEN (test only, G3)']];
const COMMIT = /commit `([0-9a-f]{40})`/;
const ROW = /^\| `([^`]+)` \| `([0-9a-f]{64})` \| ([0-9]+) \|$/;

let failed = false;
for (const [dirName, label] of MODULES) {
const DIR = path.join(ROOT, 'vendor', dirName);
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
  failed = true;
  for (const p of problems) console.log(`FAIL  ${dirName}/${p}`);
} else {
  console.log(`ok: ${pins.size} vendored ${label} files match their pins at ${commit.slice(0, 7)}`);
}
}
if (failed) process.exitCode = 1;
