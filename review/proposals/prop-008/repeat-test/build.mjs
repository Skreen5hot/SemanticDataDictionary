// prop-008 repeat test: build every prompt of the test from the repository, deterministically.
// Usage (from the repository root): node review/proposals/prop-008/repeat-test/build.mjs
// Writes review/proposals/prop-008/repeat-test/prompts/<sample>-<arm>.txt and prompts/manifest.json.
// Uses the service's own C-S3 (src/core/prompt.mjs) for every prompt; only the template and the order of the
// CATALOGUE sections change between arms.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPrompts, catalogueText } from '../../../../src/core/prompt.mjs';
import { indexTerms } from '../../../../src/core/terms.mjs';
import { sha256Hex } from '../../../../src/core/canonical.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..', '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p));
const terms = indexTerms(JSON.parse(read('ontology/term-list.json').toString('utf8')));

export const SAMPLES = {
  s1: { name: 'Flat table (teams.csv)', skeleton: 'fixtures/witnesses/nsc/skeleton.jsonld', inventory: 'fixtures/witnesses/nsc/inventory.jsonld',
    stored: 'fixtures/witnesses/nsc/prompt.txt' },
  s2: { name: 'Asset schema (Jira Assets)', skeleton: 'fixtures/witnesses/full/skeleton.jsonld', inventory: 'fixtures/witnesses/full/inventory.jsonld',
    stored: 'fixtures/witnesses/full/prompt.txt' },
  s3: { name: 'Invented table (applications.csv)', skeleton: 'review/proposals/prop-008/repeat-test/samples/s3/skeleton.jsonld',
    inventory: 'review/proposals/prop-008/repeat-test/samples/s3/inventory.jsonld' },
  s4: { name: 'Jira issues without declarations', skeleton: 'review/proposals/prop-008/repeat-test/samples/s4/skeleton.jsonld',
    inventory: 'review/proposals/prop-008/repeat-test/samples/s4/inventory.jsonld' },
};

// Arms. A is the service as released; B is the owner's proposed prompt; C changes only the catalogue order;
// D is B without an attribute relation (the owner's R3).
export const ARMS = {
  A: { template: 'spec/prompt-template-v3.txt', catalogue: 'standard' },
  B: { template: 'review/proposals/prop-008/repeat-test/templates/B-owner-v4.2.txt', catalogue: 'things-first' },
  C: { template: 'spec/prompt-template-v3.txt', catalogue: 'things-first' },
  D: { template: 'review/proposals/prop-008/repeat-test/templates/D-proposal-no-attribute-relation.txt', catalogue: 'things-first' },
};

/** The owner's catalogue for the proposed prompt: real-world classes first, under a renamed heading. */
function thingsFirstCatalogue() {
  const { ice, other, props } = terms.catalogue();
  const lines = (xs) => xs.map((t) => `${t.curie}\t${t.label}\n`).join('');
  return '# Things in the world (class of a thing, referentClass)\n' + lines(other) +
    '# Information Content Entity classes (recordClass, iceClass)\n' + lines(ice) +
    '# Object properties (relation)\n' + lines(props);
}

export function build() {
  const out = path.join(HERE, 'prompts');
  fs.mkdirSync(out, { recursive: true });
  const standard = catalogueText(terms);
  const alt = thingsFirstCatalogue();
  const manifest = { termsSha256: terms.termsSha256, prompts: [] };
  for (const [s, sample] of Object.entries(SAMPLES)) {
    for (const [a, arm] of Object.entries(ARMS)) {
      const { prompts } = buildPrompts({
        skeletonBytes: read(sample.skeleton), inventoryBytes: read(sample.inventory),
        template: read(arm.template).toString('utf8'), terms,
      });
      if (prompts.length !== 1) throw new Error(`${s}-${a}: expected one batch, got ${prompts.length}`);
      let text = prompts[0].text;
      if (arm.catalogue === 'things-first') {
        if (text.split(standard).length !== 2) throw new Error(`${s}-${a}: catalogue not found exactly once`);
        text = text.replace(standard, () => alt);
      }
      if (a === 'A' && sample.stored && text !== read(sample.stored).toString('utf8')) {
        throw new Error(`${s}-A differs from the stored witness prompt ${sample.stored}`);
      }
      const file = `${s}-${a}.txt`;
      fs.writeFileSync(path.join(out, file), text);
      manifest.prompts.push({ file, sample: s, arm: a, bytes: Buffer.byteLength(text), sha256: sha256Hex(Buffer.from(text)) });
    }
  }
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const p of build().prompts) console.log(`${p.file}\t${p.bytes}\t${p.sha256}`);
}
