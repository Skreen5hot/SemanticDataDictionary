// prop-008 M5: arm V, the prompt v3.0.0 builds (template v4, the v1.0 C-S3, its own catalogue order), for the repeat
// test's re-run of arm B on the built prompt. Writes prompts/<sample>-V.txt and prompts/manifest-v.json; it does not
// touch arms A to D, whose prompts were built by the v2.0.0-rc.2 service (build.mjs) and stay as they were run.
// Usage (from the repository root): node review/proposals/prop-008/repeat-test/build-v.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPrompts } from '../../../../src/core/prompt.mjs';
import { indexTerms } from '../../../../src/core/terms.mjs';
import { sha256Hex } from '../../../../src/core/canonical.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..', '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p));
const terms = indexTerms(JSON.parse(read('ontology/term-list.json').toString('utf8')));
const SAMPLES = {
  s1: ['fixtures/witnesses/nsc/skeleton.jsonld', 'fixtures/witnesses/nsc/inventory.jsonld', 'fixtures/witnesses/nsc/prompt.txt'],
  s2: ['fixtures/witnesses/full/skeleton.jsonld', 'fixtures/witnesses/full/inventory.jsonld', 'fixtures/witnesses/full/prompt.txt'],
  s3: ['review/proposals/prop-008/repeat-test/samples/s3/skeleton.jsonld', 'review/proposals/prop-008/repeat-test/samples/s3/inventory.jsonld'],
  s4: ['review/proposals/prop-008/repeat-test/samples/s4/skeleton.jsonld', 'review/proposals/prop-008/repeat-test/samples/s4/inventory.jsonld'],
};
const template = read('spec/prompt-template-v4.txt').toString('utf8');
const manifest = { termsSha256: terms.termsSha256, template: 'spec/prompt-template-v4.txt', templateSha256: sha256Hex(Buffer.from(template)), prompts: [] };
for (const [s, [sk, inv, stored]] of Object.entries(SAMPLES)) {
  const { prompts } = buildPrompts({ skeletonBytes: read(sk), inventoryBytes: read(inv), template, terms });
  if (prompts.length !== 1) throw new Error(`${s}-V: expected one batch, got ${prompts.length}`);
  const text = prompts[0].text;
  // The issued v1.0 witness prompts of s1 and s2 are the same bytes (C-S3 with no previous SDD, the default limits).
  if (stored && text !== read(stored).toString('utf8')) throw new Error(`${s}-V differs from the witness prompt ${stored}`);
  fs.writeFileSync(path.join(HERE, 'prompts', `${s}-V.txt`), text);
  manifest.prompts.push({ file: `${s}-V.txt`, sample: s, arm: 'V', bytes: Buffer.byteLength(text), sha256: sha256Hex(Buffer.from(text)) });
}
fs.writeFileSync(path.join(HERE, 'prompts', 'manifest-v.json'), JSON.stringify(manifest, null, 2) + '\n');
for (const p of manifest.prompts) console.log(`${p.file}\t${p.bytes}\t${p.sha256}`);
