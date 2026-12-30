// Regenerate the generated term sets and the environment pins of shapes/sdd-v4.shacl.ttl from the bundled term list
// (SDD v1.1 §11 item 1; Q-CCO-6, the registrar's answer of 2026-12-30: the builder regenerates the shapes in place).
//
// The term sets are the derivation src/test/schemas.mjs (section 4) checks:
//   - PermittedClass: every permitted class, sorted by src/core/canonical.mjs cmp;
//   - InformationContentEntityClass: those permitted classes that terms.isIce admits;
//   - PermittedObjectProperty: every permitted object property, sorted the same way.
// Each list is written into its "# BEGIN GENERATED <name> (n)" / "# END GENERATED <name>" block, and sddsh:EnvironmentShape's
// termListSha256 and ontologyTemplateCommit pins are set from the term list. Nothing else in the file is touched: the
// header comment, which states the digests and counts in prose, is edited by hand at a re-pin.
//
// Proved on 2026-12-30: with the three lists emptied and both pins zeroed, regeneration from main's CCO 2.0 term list
// (terms_sha256 a9e01756) gave main's file byte for byte.
//
// Usage (from the repository root):
//   node tools/build-shapes.mjs          rewrite shapes/sdd-v4.shacl.ttl in place
//   node tools/build-shapes.mjs --check  exit 1 if the file differs from what would be written; write nothing
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexTerms } from '../src/core/terms.mjs';
import { cmp } from '../src/core/canonical.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHAPES = path.join(ROOT, 'shapes', 'sdd-v4.shacl.ttl');
const TERM_LIST = path.join(ROOT, 'ontology', 'term-list.json');
const check = process.argv.slice(2).includes('--check');

const termList = JSON.parse(fs.readFileSync(TERM_LIST, 'utf8'));
const terms = indexTerms(termList);
const permitted = termList.terms.filter((t) => t.permitted);
const classes = permitted.filter((t) => t.kind === 'class').map((t) => t.curie).sort(cmp);
const lists = {
  InformationContentEntityClass: classes.filter((c) => terms.isIce(c)),
  PermittedClass: classes,
  PermittedObjectProperty: permitted.filter((t) => t.kind === 'object_property').map((t) => t.curie).sort(cmp),
};

const before = fs.readFileSync(SHAPES, 'utf8');
let ttl = before;
for (const [name, list] of Object.entries(lists)) {
  const re = new RegExp(`# BEGIN GENERATED ${name} \\(\\d+\\)\\n[\\s\\S]*?# END GENERATED ${name}\\n`);
  if (!re.test(ttl)) throw new Error(`shapes/sdd-v4.shacl.ttl: no generated block ${name}`);
  const block = `# BEGIN GENERATED ${name} (${list.length})\nsddsh:${name}\n  a sh:NodeShape ;\n  sh:nodeKind sh:IRI ;\n  sh:in (\n${list.map((c) => `    ${c}\n`).join('')}  ) .\n# END GENERATED ${name}\n`;
  ttl = ttl.replace(re, () => block);
}
const pin = (p, v) => {
  const re = new RegExp(`(sh:path sdd:${p} ; sh:minCount 1 ; sh:maxCount 1 ; sh:hasValue ")[0-9a-f]+(")`);
  if (!re.test(ttl)) throw new Error(`shapes/sdd-v4.shacl.ttl: no pin ${p}`);
  ttl = ttl.replace(re, (m, a, b) => `${a}${v}${b}`);
};
pin('termListSha256', termList.terms_sha256);
pin('ontologyTemplateCommit', termList.ontology_template_commit);

const summary = `${Object.entries(lists).map(([k, v]) => `${k} ${v.length}`).join('; ')}; terms ${termList.terms_sha256.slice(0, 8)}, Ontology-Template ${termList.ontology_template_commit.slice(0, 8)}`;
if (check) {
  if (ttl !== before) {
    console.error(`shapes/sdd-v4.shacl.ttl is out of date with ontology/term-list.json (${summary}); run node tools/build-shapes.mjs`);
    process.exit(1);
  }
  console.log(`ok: shapes/sdd-v4.shacl.ttl matches ontology/term-list.json (${summary})`);
} else {
  fs.writeFileSync(SHAPES, ttl);
  console.log(`${ttl === before ? 'unchanged' : 'written'}: shapes/sdd-v4.shacl.ttl (${summary})`);
}
