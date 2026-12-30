#!/usr/bin/env node
// Build the offline page (SDD-operator §7, E-O1, E-O3). Node built-ins only; deterministic (same bytes every run).
//
//   node tools/build-site.mjs [--out <dir>]      (default: dist/)
//
// dist/index.html: ONE self-contained file. site/index.html with site/style.css inlined, and one inline classic
// script holding a small module registry: every ES module reachable from site/app.mjs (src/core/*, site/*) is wrapped
// in a function; its `import {..} from '..'` statements become registry lookups and its `export` keywords are removed
// (with the exported names assigned at the end). Nothing else in a module's source is changed. The term list, the
// prompt template, the proposal schema, the Atlassian schema and the context document are inlined as the virtual
// module `sdd:resources`, with (v0.10, prop-009 §4.3) `pinned[engine]`: the resources a pinned engine replays its own
// work format with, from its folder (`sdd-v2.0.0-rc.2` for sdd-work/2; prop-008 M4: `sdd-v2.0.0` for sdd-work/3). Each
// distinct content is inlined once: a pinned resource whose content equals the current one's, or another pin's, is the
// same value (no bytes twice). No external resource of any kind.
// dist/context/sdd-v3.jsonld: copied from context/sdd-v3.jsonld (the context the artifacts' @context IRI names, SDD v4);
// dist/context/sdd-v2.jsonld and sdd-v1.jsonld: the historical contexts of earlier artifacts (R-S16).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_BYTES = 4 * 1024 * 1024; // E-O3 (4 MB since v1.1: the page carries the CCO 2.2 term list and the pinned engines' CCO 2.0 one)
const CONTEXT_FILES = ['sdd-v1.jsonld', 'sdd-v2.jsonld', 'sdd-v3.jsonld'];

const args = process.argv.slice(2);
let OUT = path.join(ROOT, 'dist');
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out' && i + 1 < args.length) OUT = path.resolve(args[++i]);
  else { process.stderr.write(`unknown argument ${args[i]}\n`); process.exit(2); }
}

const rel = (abs) => path.relative(ROOT, abs).split(path.sep).join('/');
const readText = (p) => {
  const t = fs.readFileSync(path.join(ROOT, p), 'utf8');
  if (t.includes('\r')) throw new Error(`${p} contains CR bytes; the build expects LF line endings`);
  return t;
};

// ---------- module rewriting ----------

const IMPORT_RE = /^import\s*\{([^}]*)\}\s*from\s*'([^']+)';[ \t]*$/gm;
// `import name from '..';`, a default import (the vendored NSC validator imports its generated schema module this way).
const IMPORT_DEFAULT_RE = /^import\s+([A-Za-z_$][\w$]*)\s+from\s*'([^']+)';[ \t]*$/gm;
const EXPORT_DECL_RE = /^export (async function\*?|function\*?|const|let|class) ([A-Za-z_$][A-Za-z0-9_$]*)/gm;
// `export { a, b };` of names in scope in the same module (the vendored EPS contract re-exports sha256 this way), on a
// line of its own; `a as b` renames. No `from`: anything else is refused below as unsupported module syntax.
const EXPORT_LIST_RE = /^export\s*\{([^}]*)\};[ \t]*$/gm;
// The same list as the last statement of a one-line generated module: vendor/nsc/vendor/nsc-schema-validate.mjs ends
// with `;export{gen_validate_default as default,validate};`. Matched only at the very end of the file.
const TRAILING_EXPORT_LIST_RE = /;export\s*\{([^}]*)\};?[ \t]*\n?$/;

function exportBindings(id, names) {
  return names.split(',').map((y) => y.trim()).filter(Boolean).map((x) => {
    const mm = /^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/.exec(x);
    if (!mm) throw new Error(`${id}: cannot rewrite export binding '${x}'`);
    return [mm[1], mm[2] || mm[1]]; // [local name, exported name]
  });
}

function resolveSpecifier(fromId, spec) {
  if (spec === 'sdd:resources') return spec;
  if (!spec.startsWith('./') && !spec.startsWith('../')) throw new Error(`${fromId}: unsupported import '${spec}' (only relative and sdd:resources)`);
  return path.posix.normalize(path.posix.join(path.posix.dirname(fromId), spec));
}

function rewriteModule(id, src) {
  const deps = [];
  let out = src.replace(IMPORT_DEFAULT_RE, (m, name, spec) => {
    const dep = resolveSpecifier(id, spec);
    deps.push(dep);
    return `const ${name} = __require(${JSON.stringify(dep)}).default;`;
  });
  out = out.replace(IMPORT_RE, (m, names, spec) => {
    const dep = resolveSpecifier(id, spec);
    deps.push(dep);
    const binds = names.split(',').map((x) => x.trim()).filter(Boolean).map((x) => {
      const mm = /^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/.exec(x);
      if (!mm) throw new Error(`${id}: cannot rewrite import binding '${x}'`);
      return mm[2] ? `${mm[1]}: ${mm[2]}` : mm[1];
    });
    return `const { ${binds.join(', ')} } = __require(${JSON.stringify(dep)});`;
  });
  const exported = []; // [local name, exported name]
  out = out.replace(EXPORT_DECL_RE, (m, kw, name) => { exported.push([name, name]); return `${kw} ${name}`; });
  out = out.replace(EXPORT_LIST_RE, (m, names) => { exported.push(...exportBindings(id, names)); return ''; });
  out = out.replace(TRAILING_EXPORT_LIST_RE, (m, names) => { exported.push(...exportBindings(id, names)); return ';\n'; });
  // Anything left that still looks like module syntax is refused rather than shipped half-rewritten.
  const leftover = /^\s*(import\s|import\{|export\s|export\{)|;\s*export\s*\{/m.exec(out);
  if (leftover) throw new Error(`${id}: unsupported module syntax: ${out.slice(leftover.index, leftover.index + 60)}`);
  if (/\bimport\s*\(|\bimport\.meta\b/.test(out)) throw new Error(`${id}: dynamic import / import.meta is not allowed`);
  const tail = exported.map(([local, name]) => `__exports.${name} = ${local};`).join('\n');
  return { deps, code: `${out}${out.endsWith('\n') ? '' : '\n'}${tail}\n` };
}

function collectModules(entry) {
  const order = [];
  const seen = new Map();
  const visit = (id) => {
    if (seen.has(id) || id === 'sdd:resources') return;
    const m = rewriteModule(id, readText(id));
    seen.set(id, m);
    for (const d of m.deps) visit(d);
    order.push(id);
  };
  visit(entry);
  return order.map((id) => ({ id, ...seen.get(id) }));
}

// ---------- resources ----------

/** JSON text safe inside an inline <script>: '<' is escaped (valid in JSON strings and JS); U+2028/2029 are legal in JS strings. */
const LT_ESCAPE = String.fromCharCode(92) + 'u003c'; // backslash-u003c
const scriptSafe = (jsonText) => jsonText.replace(/</g, () => LT_ESCAPE);

/** The resources the operator session is given: [name, repository path, 'json' | 'text']. */
const SESSION_RESOURCES = [
  ['template', 'spec/prompt-template-v4.txt', 'text'],
  ['proposalSchema', 'schemas/proposal-v3.schema.json', 'json'],
  ['atlassianSchema', 'vendor/atlassian/assets-import-schema-2021_09_15.json', 'json'],
  ['termList', 'ontology/term-list.json', 'json'],
];
/**
 * Engines pinned with their own resources (site/project-mode.mjs ENGINES): [engine, folder, resources]. Each folder holds
 * its resources at the repository paths that engine's release read them from.
 */
const V3_RESOURCES = [
  ['template', 'spec/prompt-template-v3.txt', 'text'],
  ['proposalSchema', 'schemas/proposal-v2.schema.json', 'json'],
  ['atlassianSchema', 'vendor/atlassian/assets-import-schema-2021_09_15.json', 'json'],
  ['termList', 'ontology/term-list.json', 'json'],
];
const PINNED_ENGINES = [['sdd-v2.0.0-rc.2', 'vendor/sdd-v2.0.0-rc.2', V3_RESOURCES], ['sdd-v2.0.0', 'vendor/sdd-v2.0.0', V3_RESOURCES]];

function resourcesModule() {
  const literal = (p, kind) => scriptSafe(JSON.stringify(kind === 'json' ? JSON.parse(readText(p)) : readText(p)));
  // One variable per distinct content, in first-use order.
  const vars = new Map(); // literal -> variable name
  const lines = [];
  const ref = (lit) => {
    if (!vars.has(lit)) { const v = `__r${vars.size}`; vars.set(lit, v); lines.push(`var ${v} = ${lit};`); }
    return vars.get(lit);
  };
  const current = SESSION_RESOURCES.map(([name, p, kind]) => `${name}: ${ref(literal(p, kind))}`);
  const pinned = PINNED_ENGINES.map(([engine, dir, list]) =>
    `    ${JSON.stringify(engine)}: { ${list.map(([name, p, kind]) => `${name}: ${ref(literal(`${dir}/${p}`, kind))}`).join(', ')} },`);
  lines.push(
    '__exports.RESOURCES = {',
    ...current.map((x) => `  ${x},`),
    `  context: ${literal('context/sdd-v3.jsonld', 'json')},`,
    '  pinned: {',
    ...pinned,
    '  },',
    '};',
    '',
  );
  return lines.join('\n');
}

// ---------- assemble ----------

function bundle() {
  const modules = collectModules('site/app.mjs');
  const parts = [
    '(function () {',
    "'use strict';",
    'var __defs = Object.create(null), __cache = Object.create(null);',
    'function __require(id) {',
    '  if (id in __cache) return __cache[id];',
    '  if (!(id in __defs)) throw new Error("module not bundled: " + id);',
    '  var m = {}; __cache[id] = m; __defs[id](m); return m;',
    '}',
    '__defs["sdd:resources"] = function (__exports) {',
    resourcesModule(),
    '};',
  ];
  for (const m of modules) {
    parts.push(`// ---- module ${m.id} ----`);
    parts.push(`__defs[${JSON.stringify(m.id)}] = function (__exports) {`);
    parts.push(m.code + '};');
  }
  parts.push('__require("site/app.mjs");', '})();', '');
  return { script: parts.join('\n'), modules: modules.map((m) => m.id) };
}

function build() {
  const { script, modules } = bundle();
  const style = readText('site/style.css');
  for (const [name, text] of [['script', script], ['style', style]]) {
    if (/<\/(script|style)/i.test(text) || text.includes('<!--')) throw new Error(`the inline ${name} contains a sequence that would end its element`);
  }
  const shell = readText('site/index.html');
  if (!shell.includes('/*@@STYLE@@*/') || !shell.includes('/*@@SCRIPT@@*/')) throw new Error('site/index.html lacks the inline markers');
  const html = shell.replace('/*@@STYLE@@*/', () => style.trimEnd()).replace('/*@@SCRIPT@@*/', () => script.trimEnd());
  const bytes = Buffer.from(html, 'utf8');
  if (bytes.length > MAX_BYTES) throw new Error(`dist/index.html is ${bytes.length} bytes, over the E-O3 limit of ${MAX_BYTES}`);

  // R-S16: sdd-v3 is the bundled context (SDD v4); sdd-v2 and sdd-v1 stay published for the historical artifacts.
  const contexts = CONTEXT_FILES.map((f) => [f, readText(`context/${f}`)]);
  for (const [, t] of contexts) JSON.parse(t);

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'context'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'index.html'), bytes);
  for (const [f, t] of contexts) fs.writeFileSync(path.join(OUT, 'context', f), t);
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
  return { bytes: bytes.length, modules };
}

const r = build();
process.stdout.write(`${rel(path.join(OUT, 'index.html'))}: ${r.bytes} bytes, ${r.modules.length} modules (${r.modules.join(', ')})\n`);
