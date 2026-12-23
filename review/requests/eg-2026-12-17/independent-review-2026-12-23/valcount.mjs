// Counts validator diagnostics for the four contract variants (as held / restored), using the
// validator vendored in the SDD checkout as a black box (source not read). Usage: node valcount.mjs [sddRoot]
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const root = process.argv[2] || new URL('../../../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const { NSCValidator } = await import(pathToFileURL(root + '/vendor/nsc/src/nsc-validator.mjs').href);
const req = readFileSync(root + '/review/requests/eg-2026-12-17/reviewed/nsc_enhancement_request-v0.3.md', 'utf8').replace(/\r\n/g, '\n');
const appx = req.slice(req.indexOf('## Appendix A'), req.indexOf('## Appendix C'));
const b = [...appx.matchAll(/```json\n([\s\S]*?)\n```/g)].map(m => JSON.parse(m[1]));
const A = structuredClone(b[1]); A.entities.find(e => e.id === 'subject').identity.components = ['code'];
const B = structuredClone(b[3]); const it = B.entities.find(e => e.id === 'item'); it.attributes = it.attributes.filter(a => a.id !== 'ref-duty');
for (const [name, c] of [['A as held', b[1]], ['A restored', A], ['B as held', b[3]], ['B restored', B]]) {
  const r = NSCValidator.validate(new TextEncoder().encode(JSON.stringify(c, null, 2)), { maxLevel: 2 });
  console.log(`${name.padEnd(11)} validator=${r.validator} build=${r.build} schema=${r.schemaVersion} valid=${r.valid} level=${r.levelReached} diagnostics=${r.diagnostics.length}`);
}
