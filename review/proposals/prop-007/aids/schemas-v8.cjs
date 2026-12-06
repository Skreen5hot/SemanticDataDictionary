// prop-007 N-2 (SDD-service v0.8): derive the v0.8 schemas from the current ones. Run from the repository root:
//   node review/proposals/prop-007/aids/schemas-v8.cjs
// Writes schemas/inventory-v2, skeleton-v3, sdd-v3 (each branching on source.format, R-S24, R-S27, R-S34),
// and prompt-set-v2, check-report-v3, rerun-plan-v2 (the sdd-v2 context IRI; keys of either format, R-S27; the
// RerunPlan also takes R-S32's and R-S33's C-S7 flags). proposal-v2 is unchanged. Earlier files are kept as they are.
// Only keywords of the core's JSON Schema subset are used (src/test/schemas.mjs audits this).
'use strict';
const fs = require('fs');
const J = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const clone = (v) => JSON.parse(JSON.stringify(v));
const BASE = 'https://skreen5hot.github.io/SemanticDataDictionary/';
const CTX1 = BASE + 'context/sdd-v1.jsonld', CTX2 = BASE + 'context/sdd-v2.jsonld';
const NSC = 'nsc/1.0', JIRA = 'jira-assets-import/2021_09_15';

// R-S27: NSC stableId; Jira keys as v0.7. Either, where an artifact carries no format.
const STABLE = '^[A-Za-z][A-Za-z0-9+.-]*:[^\\s]+$';
const JIRA_SLOT = '^(ot:([^~/]|~[01])*|at:([^~/]|~[01])*(/([^~/]|~[01])*)?|ct:ot:([^~/]|~[01])*)$';
const ANY_SLOT = `(${JIRA_SLOT})|(${STABLE})`;
const sha = { $ref: '#/$defs/sha256' };
const str = { type: 'string' }, strN = { type: ['string', 'null'] };
const stable = { $ref: '#/$defs/stableId' };
const isFormat = (f) => ({ properties: { source: { required: ['format'], properties: { format: { const: f } } } } });
const closed = (props, extra = {}) => Object.assign({ type: 'object', required: Object.keys(props), additionalProperties: false, properties: props }, extra);
const chain = (cases, last) => cases.reduceRight((acc, [cond, then]) => ({ if: cond, then, else: acc }), last);
const codeIs = (c) => ({ properties: { code: Array.isArray(c) ? { enum: c } : { const: c } } });
const kindIs = (k) => ({ properties: { kind: Array.isArray(k) ? { enum: k } : { const: k } } });

// ---------- shared NSC pieces (R-S25, R-S26, R-S28, R-S30) ----------
const nscSourceProps = { format: { const: NSC }, sha256: sha, contractId: { type: ['string', 'null'], pattern: STABLE }, contractSha256: { type: ['string', 'null'], pattern: '^[0-9a-f]{64}$' }, system: strN, generator: strN, generatorVersion: strN, readiness: { enum: ['ready', 'blocked', null] } };
const contractObject = (req) => ({ type: ['object', 'null'], required: req, description: 'The contract\'s own object, copied as parsed (R-S26); NSC-VAL governs its members.' });
const VALUE_KINDS = ['string', 'integer', 'decimal', 'boolean', 'date', 'datetime', 'time', 'uri', 'binary', 'object', 'reference'];
const NSC_DATATYPES = ['xsd:string', 'xsd:integer', 'xsd:decimal', 'xsd:boolean', 'xsd:anyURI', null];
// R-S28: the datatype is a fixed function of value.kind
const nscValueTable = (path) => {
  const at = (v) => path.reduceRight((acc, k) => ({ properties: { [k]: acc } }), v);
  const vk = (k) => at({ enum: k });
  return { description: 'R-S28: the datatype is a fixed function of value.kind.', ...chain([
    [vk(['string']), { properties: { datatype: { const: 'xsd:string' } } }],
    [vk(['integer']), { properties: { datatype: { const: 'xsd:integer' } } }],
    [vk(['decimal']), { properties: { datatype: { const: 'xsd:decimal' } } }],
    [vk(['boolean']), { properties: { datatype: { const: 'xsd:boolean' } } }],
    [vk(['uri']), { properties: { datatype: { const: 'xsd:anyURI' } } }],
  ], { properties: { datatype: { type: 'null' } } }) };
};

// ---------- inventory-v2 ----------
function inventory() {
  const v1 = J('schemas/inventory-v1.schema.json');
  const s = { $schema: v1.$schema, $id: BASE + 'schemas/inventory-v2.schema.json', title: 'SDD Inventory, version 2',
    description: 'Authoritative shape of a C-S1 Inventory (SDD v0.8: R-S1 to R-S4, R-S19, R-S25 to R-S31; OS-1). It branches on source.format: a Jira Assets import schema (as version 1) or a Normalized Source Contract (nsc/1.0). Property order is the R-S1 canonical key order. An inventory with errors has empty objectTypes, attributes and flags (R-S3, R-S25).',
    type: 'object', required: v1.required, additionalProperties: false,
    properties: { '@context': { $ref: '#/$defs/context' }, '@type': { const: 'Inventory' }, source: { type: 'object' }, objectTypes: { type: 'array' }, attributes: { type: 'array' }, flags: { type: 'array' }, errors: { type: 'array' } },
    if: isFormat(NSC), then: { $ref: '#/$defs/nscInventory' }, else: { $ref: '#/$defs/jiraInventory' }, $defs: {} };
  const d = clone(v1.$defs); d.context = { const: CTX2 }; d.stableId = { type: 'string', pattern: STABLE };
  d.jiraInventory = { properties: { source: v1.properties.source, objectTypes: v1.properties.objectTypes, attributes: v1.properties.attributes, flags: v1.properties.flags, errors: v1.properties.errors }, if: v1.if, then: v1.then, else: v1.else, $ref: v1.$ref };
  const empty = { properties: { objectTypes: { items: false }, attributes: { items: false }, flags: { items: false } } };
  d.nscInventory = {
    properties: { source: closed(nscSourceProps), objectTypes: { items: { $ref: '#/$defs/nscEntity' } }, attributes: { items: { $ref: '#/$defs/nscAttribute' } }, flags: { items: { $ref: '#/$defs/nscFlag' } }, errors: { items: { $ref: '#/$defs/nscError' } } },
    if: { properties: { errors: { items: false } } },
    then: { properties: { source: { properties: { contractId: str, contractSha256: sha, system: str, generator: str, readiness: { enum: ['ready', 'blocked'] } } } } },
    else: Object.assign(empty, { properties: Object.assign(empty.properties, { source: { properties: { system: { type: 'null' }, generator: { type: 'null' }, generatorVersion: { type: 'null' }, readiness: { type: 'null' } } } }) }),
  };
  const artifact = { type: ['object', 'null'], required: ['id', 'name', 'mediaType'], additionalProperties: false, properties: { id: { type: ['string', 'null'], pattern: STABLE }, name: strN, mediaType: strN } };
  d.nscEntity = closed({ key: stable, name: str, description: strN,
    collections: { type: 'array', items: closed({ id: stable, language: { enum: ['jsonpath', 'json-pointer', 'rows'] }, expression: str, artifact }) },
    identity: contractObject(['strategy', 'components']), display: contractObject(['attribute']), itemSha256: sha });
  const attrProps = { key: stable, kind: { enum: ['attribute', 'reference', 'containment'] }, owner: stable, name: str, description: strN, valueKind: { enum: VALUE_KINDS }, format: strN, cardinality: { type: 'object', required: ['min', 'max'] }, sourceId: strN, locator: { type: 'object', required: ['language', 'expression', 'confidence'] }, target: stable, child: stable, container: stable, itemSha256: sha };
  d.nscAttribute = Object.assign({ type: 'object', required: ['key', 'kind', 'owner', 'name', 'description', 'valueKind', 'format', 'cardinality', 'sourceId', 'locator', 'itemSha256'], additionalProperties: false, properties: attrProps },
    chain([[kindIs('reference'), { required: ['target'], properties: { valueKind: { const: 'reference' }, child: false, container: false } }],
      [kindIs('containment'), { required: ['child', 'container'], properties: { valueKind: { const: 'reference' }, target: false } }]],
    { properties: { valueKind: { enum: VALUE_KINDS.filter((k) => k !== 'reference') }, target: false, child: false, container: false } }));
  const nullKey = { type: 'null' };
  d.nscFlag = Object.assign({ type: 'object', required: ['code', 'key'], properties: { code: { enum: ['FL-CONTAINMENT', 'FL-DATATYPE-PENDING', 'FL-EXTENSION-IGNORED', 'FL-MULTILINE', 'FL-NO-LABEL', 'FL-NSC-FINDING', 'FL-OMITTED', 'FL-OPAQUE-VALUE', 'FL-SAMPLED'] } } }, chain([
    [codeIs('FL-CONTAINMENT'), closed({ code: { const: 'FL-CONTAINMENT' }, key: stable, child: stable, container: stable })],
    [codeIs(['FL-DATATYPE-PENDING', 'FL-OPAQUE-VALUE']), closed({ code: { enum: ['FL-DATATYPE-PENDING', 'FL-OPAQUE-VALUE'] }, key: stable, valueKind: { enum: ['date', 'datetime', 'time', 'binary', 'object'] } })],
    [codeIs('FL-EXTENSION-IGNORED'), closed({ code: { const: 'FL-EXTENSION-IGNORED' }, key: nullKey, paths: { type: 'array', minItems: 1, uniqueItems: true, items: { type: 'string', pattern: '^/extensions/nsc-gen:generation(/.*)?$' } } })],
    [codeIs('FL-MULTILINE'), closed({ code: { const: 'FL-MULTILINE' }, key: stable, count: { type: 'integer', minimum: 1 } })],
    [codeIs('FL-NSC-FINDING'), closed({ code: { const: 'FL-NSC-FINDING' }, key: { type: ['string', 'null'], pattern: STABLE }, nscCode: { type: 'string', pattern: '^NSC-[A-Z][0-9]{2}$' }, class: { enum: ['readiness', 'advisory'] }, path: { type: 'string', pattern: '^(/([^~/]|~[01])*)*$' }, message: str })],
    [codeIs('FL-OMITTED'), closed({ code: { const: 'FL-OMITTED' }, key: nullKey, omitted: { type: 'array', minItems: 1, uniqueItems: true, items: str } })],
    [codeIs('FL-SAMPLED'), closed({ code: { const: 'FL-SAMPLED' }, key: nullKey })],
  ], closed({ code: { const: 'FL-NO-LABEL' }, key: stable })));
  d.nscError = closed({ code: { const: 'E-SRC-NSC-INVALID' }, nscCode: { type: 'string', pattern: '^NSC-[A-Z][0-9]{2}$' }, class: { enum: ['validity', 'fault'] }, path: { type: 'string', pattern: '^(/([^~/]|~[01])*)*$' }, message: str });
  s.$defs = d;
  return s;
}

// ---------- skeleton-v3 (R-S34) ----------
function skeleton() {
  const v2 = J('schemas/skeleton-v2.schema.json');
  const s = { $schema: v2.$schema, $id: BASE + 'schemas/skeleton-v3.schema.json', title: 'SDD Skeleton, version 3',
    description: 'Authoritative shape of a C-S2 Skeleton (SDD v0.8: R-S1, R-S2, R-S4, R-S9, R-S26 to R-S28, R-S34; OS-1): the Skeleton\'s source (its only format information), then one slot per decision, meaning fields null, value fields pre-filled from the value table of its format. It branches on source.format. Property order is the R-S1 canonical key order.',
    type: 'object', required: ['@context', '@type', 'source', 'inventorySha256', 'termListSha256', 'slots'], additionalProperties: false,
    properties: { '@context': { const: CTX2 }, '@type': { const: 'Skeleton' }, source: { type: 'object' }, inventorySha256: sha, termListSha256: sha, slots: { type: 'array' } },
    if: isFormat(NSC), then: { properties: { source: closed({ format: { const: NSC }, contractId: stable }), slots: { items: { $ref: '#/$defs/nscSlot' } } } },
    else: { properties: { source: closed({ format: { const: JIRA } }), slots: { items: { $ref: '#/$defs/slot' } } } }, $defs: clone(v2.$defs) };
  s.$defs.stableId = { type: 'string', pattern: STABLE };
  s.$defs.nscSlot = Object.assign({ type: 'object', required: ['key', 'kind'], properties: { kind: { enum: ['type', 'attribute', 'reference', 'containment'] } } }, chain([
    [kindIs('type'), closed({ key: stable, kind: { const: 'type' }, recordClass: { type: 'null' }, referentClass: { type: 'null' } })],
    [kindIs('attribute'), Object.assign(closed({ key: stable, kind: { const: 'attribute' }, valueKind: { enum: VALUE_KINDS.filter((k) => k !== 'reference') }, datatype: { enum: NSC_DATATYPES }, iceClass: { type: 'null' } }), { $ref: '#/$defs/nscValueTable' })],
    [kindIs('reference'), closed({ key: stable, kind: { const: 'reference' }, target: stable, relation: { type: 'null' } })],
  ], closed({ key: stable, kind: { const: 'containment' }, child: stable, container: stable, relation: { type: 'null' } })));
  s.$defs.nscValueTable = nscValueTable(['valueKind']);
  return s;
}

// ---------- sdd-v3 (R-S24, R-S33) ----------
function sdd() {
  const v2 = J('schemas/sdd-v2.schema.json');
  const ABS = ['missing', 'explicit_null', 'empty_string', 'empty_array', 'indistinguishable'];
  const s = { $schema: v2.$schema, $id: BASE + 'schemas/sdd-v3.schema.json', title: 'SDD SemanticDataDictionary, version 3',
    description: 'Authoritative shape of a C-S6 SemanticDataDictionary, sddVersion 3 (SDD v0.8: R-S1, R-S2, R-S5, R-S7, R-S9, R-S14, R-S15, R-S17, R-S18, R-S24, R-S27, R-S28, R-S33; OS-1). It branches on source.format. Jira input keeps every field and key rule of version 2. NSC input: source as R-S25 plus inventorySha256; mapping sources as R-S24; the datatype is R-S28\'s value, possibly null; the entities snapshot (R-S33) is the last member. Each mapping is closed per kind and carries its source element, item hash, provenance and acceptance record; retired entries are mappings moved there with their last acceptance record. Term membership, ICE ancestry and kind are checked by the SHACL shapes (shapes/sdd-v3.shacl.ttl). Property order is the R-S1 canonical key order.',
    type: 'object', required: v2.required, additionalProperties: false,
    properties: Object.assign(clone(v2.properties), { sddVersion: { const: 3 }, source: { type: 'object' }, absenceKinds: { const: ABS }, mappings: { type: 'array' }, open: { type: 'array', uniqueItems: true }, retired: { type: 'array' }, entities: { type: 'array' } }),
    if: isFormat(NSC), then: { $ref: '#/$defs/nscSdd' }, else: { $ref: '#/$defs/jiraSdd' }, $defs: clone(v2.$defs) };
  const d = s.$defs; d.context = { const: CTX2 }; d.stableId = { type: 'string', pattern: STABLE };
  d.jiraSdd = { properties: { source: v2.properties.source, mappings: v2.properties.mappings, open: v2.properties.open, retired: v2.properties.retired, entities: false }, if: v2.if, then: v2.then, else: v2.else };
  d.nscSdd = { required: ['entities'], properties: {
    source: closed(Object.assign({}, nscSourceProps, { contractId: stable, contractSha256: sha, system: str, generator: str, readiness: { enum: ['ready', 'blocked'] }, inventorySha256: sha })),
    mappings: { items: { $ref: '#/$defs/nscMapping' } }, open: { items: stable }, retired: { items: { $ref: '#/$defs/nscMapping' } },
    entities: { type: 'array', uniqueItems: true, items: closed({ key: stable, identity: contractObject(['strategy', 'components']), display: contractObject(['attribute']) }) } } };
  const tail = { rationale: str, provenance: { $ref: '#/$defs/provenance' }, acceptance: { $ref: '#/$defs/acceptance' } };
  const curie = { $ref: '#/$defs/curie' };
  d.nscMapping = Object.assign({ type: 'object', required: ['key', 'kind'], properties: { kind: { enum: ['type', 'attribute', 'reference', 'containment'] } } }, chain([
    [kindIs('type'), closed(Object.assign({ key: stable, kind: { const: 'type' }, source: closed({ name: str, itemSha256: sha }), recordClass: curie, referentClass: curie }, tail))],
    [kindIs('attribute'), Object.assign(closed(Object.assign({ key: stable, kind: { const: 'attribute' }, source: closed({ owner: stable, name: str, valueKind: { enum: VALUE_KINDS.filter((k) => k !== 'reference') }, sourceId: strN, itemSha256: sha }), iceClass: { type: ['string', 'null'], pattern: '^(bfo:BFO_[0-9]{7}|cco:ont[0-9]{8})$' }, datatype: { enum: NSC_DATATYPES }, nullEquivalents: { type: 'array', uniqueItems: true, items: str } }, tail)), { $ref: '#/$defs/nscValueTable' })],
    [kindIs('reference'), closed(Object.assign({ key: stable, kind: { const: 'reference' }, source: closed({ owner: stable, name: str, valueKind: { const: 'reference' }, sourceId: strN, target: stable, itemSha256: sha }), relation: curie }, tail))],
  ], closed(Object.assign({ key: stable, kind: { const: 'containment' }, source: closed({ attribute: stable, child: stable, container: stable, itemSha256: sha }), relation: { type: 'string', pattern: '^(bfo:BFO_[0-9]{7}|cco:ont[0-9]{8}|sdd:NoRelation)$' } }, tail))));
  d.nscValueTable = nscValueTable(['source', 'valueKind']);
  return s;
}

// ---------- re-issued with the sdd-v2 IRI and keys of either format ----------
const retitle = (s, file, title) => { s.$id = BASE + 'schemas/' + file; s.title = title; return s; };
function promptSet() {
  const s = retitle(clone(J('schemas/prompt-set-v1.schema.json')), 'prompt-set-v2.schema.json', 'SDD PromptSet, version 2');
  s.description += ' Version 2 (SDD v0.8): the sdd-v2 context; a warning\'s key is a type key of either format (R-S27).';
  s.properties['@context'] = { const: CTX2 };
  s.properties.warnings.items.properties.key = { type: 'string', pattern: `(^ot:([^~/]|~[01])*$)|(${STABLE})` };
  return s;
}
function checkReport() {
  const s = retitle(clone(J('schemas/check-report-v2.schema.json')), 'check-report-v3.schema.json', 'SDD CheckReport, version 3');
  s.description += ' Version 3 (SDD v0.8): the sdd-v2 context; slot keys of either format (R-S27).';
  s.properties['@context'] = { const: CTX2 };
  s.$defs.slotKey = { type: 'string', pattern: ANY_SLOT };
  return s;
}
function rerunPlan() {
  const s = retitle(clone(J('schemas/rerun-plan-v1.schema.json')), 'rerun-plan-v2.schema.json', 'SDD RerunPlan, version 2');
  s.description = 'Authoritative shape of a C-S7 RerunPlan (SDD v0.8: R-S1, R-S17, R-S19, R-S27, R-S32, R-S33; OS-1): slot keys of the new inventory (either format) matched by key against the previous SDD\'s mappings, each list sorted and duplicate-free, plus the C-S7-only flags: FL-KEY-SCHEME-CHANGED and FL-TERMS-CHANGED (key null), and for NSC input FL-SOURCE-CHANGED (key null; the two contractIds) and FL-IDENTITY-CHANGED (an entity key; the two {identity, display}). Property order is the R-S1 canonical key order.';
  s.properties['@context'] = { const: CTX2 };
  s.$defs.slotKey = { type: 'string', pattern: ANY_SLOT };
  const snap = closed({ identity: contractObject(['strategy', 'components']), display: contractObject(['attribute']) });
  const old = s.$defs.flag;
  s.$defs.flag = Object.assign({ type: 'object', required: ['code', 'key', 'previous', 'current'], properties: { code: { enum: ['FL-IDENTITY-CHANGED', 'FL-KEY-SCHEME-CHANGED', 'FL-SOURCE-CHANGED', 'FL-TERMS-CHANGED'] } } }, chain([
    [codeIs('FL-KEY-SCHEME-CHANGED'), closed({ code: { const: 'FL-KEY-SCHEME-CHANGED' }, key: { type: 'null' }, previous: { $ref: '#/$defs/identification' }, current: { $ref: '#/$defs/identification' } })],
    [codeIs('FL-TERMS-CHANGED'), closed({ code: { const: 'FL-TERMS-CHANGED' }, key: { type: 'null' }, previous: sha, current: sha })],
    [codeIs('FL-SOURCE-CHANGED'), closed({ code: { const: 'FL-SOURCE-CHANGED' }, key: { type: 'null' }, previous: { type: 'string', pattern: STABLE }, current: { type: 'string', pattern: STABLE } })],
  ], closed({ code: { const: 'FL-IDENTITY-CHANGED' }, key: { type: 'string', pattern: STABLE }, previous: snap, current: snap })));
  void old;
  return s;
}

// ---------- serializer in the house style: short objects and arrays on one line ----------
const inline = (v) => v === null || typeof v !== 'object' ? JSON.stringify(v) : Array.isArray(v) ? '[' + v.map(inline).join(', ') + ']' : Object.keys(v).length ? '{ ' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + inline(x)).join(', ') + ' }' : '{}';
function fmt(v, ind = '') {
  const one = inline(v);
  if (v === null || typeof v !== 'object' || ind.length + one.length <= 118) return one;
  const nx = ind + '  ';
  if (Array.isArray(v)) return '[\n' + v.map((x) => nx + fmt(x, nx)).join(',\n') + '\n' + ind + ']';
  return '{\n' + Object.entries(v).map(([k, x]) => nx + JSON.stringify(k) + ': ' + fmt(x, nx)).join(',\n') + '\n' + ind + '}';
}
const out = { 'inventory-v2': inventory(), 'skeleton-v3': skeleton(), 'sdd-v3': sdd(), 'prompt-set-v2': promptSet(), 'check-report-v3': checkReport(), 'rerun-plan-v2': rerunPlan() };
for (const [n, s] of Object.entries(out)) {
  const text = fmt(s) + '\n';
  if (JSON.stringify(JSON.parse(text)) !== JSON.stringify(s)) throw new Error(n + ': serializer changed the value');
  if (text.includes(CTX1)) throw new Error(n + ': still names the sdd-v1 context');
  fs.writeFileSync(`schemas/${n}.schema.json`, text);
  console.log(n, text.length);
}
