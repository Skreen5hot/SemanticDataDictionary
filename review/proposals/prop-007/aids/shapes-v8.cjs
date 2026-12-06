// prop-007 N-2 (SDD-service v0.8): derive shapes/sdd-v3.shacl.ttl from the version-2 copy. Run from the repository root:
//   node review/proposals/prop-007/aids/shapes-v8.cjs
// Version 3: sddVersion 3, the sdd-v2 context, absenceKinds with empty_array (R-S15, R-S24), and a dictionary that is
// exactly one of two forms chosen by source.format: Jira input (every version-2 shape, unchanged) or NSC input
// (R-S24's mapping sources, R-S27's keys, R-S28's value table and R-S33's entities snapshot). The generated term lists
// are carried over unchanged (src/test/schemas.mjs re-derives them).
'use strict';
const fs = require('fs');
let t = fs.readFileSync('shapes/sdd-v2.shacl.ttl', 'utf8');
function rep(a, b, want = 1) {
  const n = t.split(a).length - 1;
  if (n !== want) throw new Error(`${n} (want ${want}) matches for ${a.slice(0, 90)}`);
  t = t.split(a).join(b);
}
const STABLE = '"^[A-Za-z][A-Za-z0-9+.-]*:[^\\\\s]+$"'; // Turtle: one backslash in the regex
const JIRA_SLOT = '"^(ot:([^~/]|~[01])*|at:([^~/]|~[01])*(/([^~/]|~[01])*)?|ct:ot:([^~/]|~[01])*)$"';
const SHA = '"^[0-9a-f]{64}$"';
const P = (path, rest) => `  sh:property [ sh:path ${path} ; ${rest} ] ;`;
const ONE = 'sh:minCount 1 ; sh:maxCount 1 ;';

rep(`# SHACL shapes for the SDD SemanticDataDictionary, version 2 (SDD v0.5, OS-1, ADR-006, R-S24). SHACL Core only (no SPARQL
# constraints). Version 2: attribute mappings carry no valueProperty, and iceClass may be JSON null.`,
`# SHACL shapes for the SDD SemanticDataDictionary, version 3 (SDD v0.8, OS-1, ADR-006, R-S24). SHACL Core only (no SPARQL
# constraints). Version 3 (SDD v2.0): sddVersion 3, the context sdd-v2.jsonld, absenceKinds with empty_array (R-S15), and a
# dictionary that is exactly one of two forms, chosen by source.format: Jira input, whose shapes are version 2's unchanged,
# or NSC input (nsc/1.0): R-S24's mapping sources, R-S27's keys (NSC stableId), R-S28's value table (the datatype may be
# absent: a JSON null) and R-S33's entities snapshot. Version 2: attribute mappings carry no valueProperty, and iceClass may
# be JSON null.`);
rep('expanded through context/sdd-v1.jsonld', 'expanded through context/sdd-v2.jsonld');
rep('schemas/sdd-v2.schema.json', 'schemas/sdd-v3.schema.json');
rep('shapes/sdd-v2#', 'shapes/sdd-v3#');
rep('<https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v1.jsonld>', '<https://skreen5hot.github.io/SemanticDataDictionary/context/sdd-v2.jsonld>');

// The dictionary: common members here; the form (Jira or NSC) by exactly one of two shapes.
const dictStart = t.indexOf('# The dictionary (R-S15 absence kinds;');
const dictEnd = t.indexOf('# R-S2: identification "name"');
if (dictStart < 0 || dictEnd < 0) throw new Error('dictionary block not found');
t = t.slice(0, dictStart) + `# The dictionary (R-S15 absence kinds; R-S17 a key is mapped or open, never both; R-S24 sddVersion 3). Its form is
# exactly one of Jira input and NSC input (v0.8), chosen by source.format.
sddsh:SemanticDataDictionaryShape
  a sh:NodeShape ;
  sh:closed true ;
  sh:targetClass sdd:SemanticDataDictionary ;
  sh:targetSubjectsOf sdd:sddVersion, sdd:absenceKinds, sdd:mappings ;
${P('rdf:type', 'sh:minCount 1 ; sh:maxCount 1 ; sh:hasValue sdd:SemanticDataDictionary')}
${P('sdd:sddVersion', 'sh:minCount 1 ; sh:maxCount 1 ; sh:datatype xsd:integer ; sh:hasValue 3')}
${P('sdd:source', 'sh:minCount 1 ; sh:maxCount 1 ; sh:nodeKind sh:BlankNodeOrIRI')}
${P('sdd:environment', 'sh:minCount 1 ; sh:maxCount 1 ; sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:EnvironmentShape')}
  sh:property [ sh:path sdd:absenceKinds ; sh:minCount 5 ; sh:maxCount 5 ; sh:datatype xsd:string ;
    sh:in ( "missing" "explicit_null" "empty_string" "empty_array" "indistinguishable" ) ] ;
${P('sdd:mappings', 'sh:nodeKind sh:BlankNodeOrIRI')}
${P('sdd:open', 'sh:datatype xsd:string')}
${P('sdd:retired', 'sh:nodeKind sh:BlankNodeOrIRI')}
${P('sdd:entities', 'sh:nodeKind sh:BlankNodeOrIRI')}
${P('( sdd:mappings sdd:key )', 'sh:disjoint sdd:open')}
  sh:xone ( sddsh:JiraDictionaryShape sddsh:NscDictionaryShape ) ;
.

# Jira input: version 2's shapes (R-S2 keys, R-S9 value table), and no entities snapshot.
sddsh:JiraDictionaryShape
  a sh:NodeShape ;
${P('( sdd:source sdd:format )', 'sh:hasValue "jira-assets-import/2021_09_15"')}
${P('sdd:source', 'sh:node sddsh:DictionarySourceShape')}
${P('sdd:mappings', 'sh:node sddsh:MappingShape')}
${P('sdd:retired', 'sh:node sddsh:MappingShape')}
${P('sdd:open', 'sh:pattern ' + JIRA_SLOT)}
${P('sdd:entities', 'sh:maxCount 0')}
  sh:node sddsh:IdentificationShape .

# NSC input (v0.8): R-S25's source, R-S24's mappings, R-S27's keys, R-S33's entities snapshot (one per entity).
sddsh:NscDictionaryShape
  a sh:NodeShape ;
${P('( sdd:source sdd:format )', 'sh:hasValue "nsc/1.0"')}
${P('sdd:source', 'sh:node sddsh:NscDictionarySourceShape')}
${P('sdd:mappings', 'sh:node sddsh:NscMappingShape')}
${P('sdd:retired', 'sh:node sddsh:NscMappingShape')}
${P('sdd:open', 'sh:pattern ' + STABLE)}
${P('sdd:entities', 'sh:minCount 1 ; sh:node sddsh:EntitySnapshotShape')} .

` + t.slice(dictEnd);

// NSC shapes, placed before the provenance shape.
const nsc = `# ----- NSC input (v0.8) -----

# The contract the dictionary was made from (R-S25), and the inventory it was built from.
sddsh:NscDictionarySourceShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:format', ONE + ' sh:datatype xsd:string ; sh:hasValue "nsc/1.0"')}
${P('sdd:sha256', ONE + ' sh:datatype xsd:string ; sh:pattern ' + SHA)}
${P('sdd:contractId', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:contractSha256', ONE + ' sh:datatype xsd:string ; sh:pattern ' + SHA)}
${P('sdd:system', ONE + ' sh:datatype xsd:string')}
${P('sdd:generator', ONE + ' sh:datatype xsd:string')}
${P('sdd:generatorVersion', 'sh:maxCount 1 ; sh:datatype xsd:string')}
${P('sdd:readiness', ONE + ' sh:in ( "ready" "blocked" )')}
${P('sdd:inventorySha256', ONE + ' sh:datatype xsd:string ; sh:pattern ' + SHA)}
.

# R-S33: one {key, identity, display} per entity; identity and display are the contract's objects (NSC governs them).
sddsh:EntitySnapshotShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:key', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:identity', ONE + ' sh:nodeKind sh:BlankNodeOrIRI')}
${P('sdd:display', 'sh:maxCount 1 ; sh:nodeKind sh:BlankNodeOrIRI')}
.

# A mapping from NSC input is exactly one of the four kinds.
sddsh:NscMappingShape
  a sh:NodeShape ;
${P('sdd:key', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:kind', ONE + ' sh:in ( "type" "attribute" "reference" "containment" )')}
  sh:xone ( sddsh:NscTypeMappingShape sddsh:NscAttributeMappingShape sddsh:NscReferenceMappingShape sddsh:NscContainmentMappingShape ) .

sddsh:NscTypeMappingShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:key', ONE + ' sh:datatype xsd:string')}
${P('sdd:kind', ONE + ' sh:hasValue "type"')}
${P('sdd:source', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:NscTypeSourceShape')}
${P('sdd:recordClass', ONE + ' sh:nodeKind sh:IRI ; sh:node sddsh:InformationContentEntityClass')}
${P('sdd:referentClass', ONE + ' sh:nodeKind sh:IRI ; sh:node sddsh:PermittedClass')}
${P('sdd:rationale', ONE + ' sh:datatype xsd:string')}
${P('sdd:provenance', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:ProvenanceShape')}
${P('sdd:acceptance', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:AcceptanceShape')}
.

# Attribute (R-S5 iceClass, absent when null; R-S28 datatype by value kind, absent when null; R-S15 nullEquivalents).
sddsh:NscAttributeMappingShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:key', ONE + ' sh:datatype xsd:string')}
${P('sdd:kind', ONE + ' sh:hasValue "attribute"')}
${P('sdd:source', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:NscAttributeSourceShape')}
${P('sdd:iceClass', 'sh:maxCount 1 ; sh:nodeKind sh:IRI ; sh:node sddsh:InformationContentEntityClass')}
${P('sdd:datatype', 'sh:maxCount 1 ; sh:nodeKind sh:IRI ; sh:in ( xsd:string xsd:integer xsd:decimal xsd:boolean xsd:anyURI )')}
${P('sdd:nullEquivalents', 'sh:datatype xsd:string')}
${P('sdd:rationale', ONE + ' sh:datatype xsd:string')}
${P('sdd:provenance', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:ProvenanceShape')}
${P('sdd:acceptance', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:AcceptanceShape')}
  sh:node sddsh:NscValueTableShape ;
.

sddsh:NscReferenceMappingShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:key', ONE + ' sh:datatype xsd:string')}
${P('sdd:kind', ONE + ' sh:hasValue "reference"')}
${P('sdd:source', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:NscReferenceSourceShape')}
${P('sdd:relation', ONE + ' sh:nodeKind sh:IRI ; sh:node sddsh:PermittedObjectProperty')}
${P('sdd:rationale', ONE + ' sh:datatype xsd:string')}
${P('sdd:provenance', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:ProvenanceShape')}
${P('sdd:acceptance', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:AcceptanceShape')}
.

sddsh:NscContainmentMappingShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:key', ONE + ' sh:datatype xsd:string')}
${P('sdd:kind', ONE + ' sh:hasValue "containment"')}
${P('sdd:source', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:NscContainmentSourceShape')}
${P('sdd:relation', ONE + ' sh:nodeKind sh:IRI ; sh:or ( sddsh:PermittedObjectProperty [ sh:in ( sdd:NoRelation ) ] )')}
${P('sdd:rationale', ONE + ' sh:datatype xsd:string')}
${P('sdd:provenance', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:ProvenanceShape')}
${P('sdd:acceptance', ONE + ' sh:nodeKind sh:BlankNodeOrIRI ; sh:node sddsh:AcceptanceShape')}
.

# R-S28 value table: the datatype is a fixed function of value.kind; the temporal kinds (until NSC states their lexical
# forms, OS-9), binary and object have none (a JSON null: no triple).
sddsh:NscValueTableShape
  a sh:NodeShape ;
  sh:or (
    [ sh:property [ sh:path ( sdd:source sdd:valueKind ) ; sh:minCount 1 ; sh:in ( "string" ) ] ;
      sh:property [ sh:path sdd:datatype ; sh:minCount 1 ; sh:hasValue xsd:string ] ]
    [ sh:property [ sh:path ( sdd:source sdd:valueKind ) ; sh:minCount 1 ; sh:in ( "integer" ) ] ;
      sh:property [ sh:path sdd:datatype ; sh:minCount 1 ; sh:hasValue xsd:integer ] ]
    [ sh:property [ sh:path ( sdd:source sdd:valueKind ) ; sh:minCount 1 ; sh:in ( "decimal" ) ] ;
      sh:property [ sh:path sdd:datatype ; sh:minCount 1 ; sh:hasValue xsd:decimal ] ]
    [ sh:property [ sh:path ( sdd:source sdd:valueKind ) ; sh:minCount 1 ; sh:in ( "boolean" ) ] ;
      sh:property [ sh:path sdd:datatype ; sh:minCount 1 ; sh:hasValue xsd:boolean ] ]
    [ sh:property [ sh:path ( sdd:source sdd:valueKind ) ; sh:minCount 1 ; sh:in ( "uri" ) ] ;
      sh:property [ sh:path sdd:datatype ; sh:minCount 1 ; sh:hasValue xsd:anyURI ] ]
    [ sh:property [ sh:path ( sdd:source sdd:valueKind ) ; sh:minCount 1 ; sh:in ( "date" "datetime" "time" "binary" "object" ) ] ;
      sh:property [ sh:path sdd:datatype ; sh:maxCount 0 ] ]
  ) .

sddsh:NscTypeSourceShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:name', ONE + ' sh:datatype xsd:string')}
${P('sdd:itemSha256', ONE + ' sh:datatype xsd:string ; sh:pattern ' + SHA)}
.

sddsh:NscAttributeSourceShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:owner', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:name', ONE + ' sh:datatype xsd:string')}
${P('sdd:valueKind', ONE + ' sh:in ( "string" "integer" "decimal" "boolean" "date" "datetime" "time" "uri" "binary" "object" )')}
${P('sdd:sourceId', 'sh:maxCount 1 ; sh:datatype xsd:string')}
${P('sdd:itemSha256', ONE + ' sh:datatype xsd:string ; sh:pattern ' + SHA)}
.

sddsh:NscReferenceSourceShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:owner', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:name', ONE + ' sh:datatype xsd:string')}
${P('sdd:valueKind', ONE + ' sh:hasValue "reference"')}
${P('sdd:sourceId', 'sh:maxCount 1 ; sh:datatype xsd:string')}
${P('sdd:target', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:itemSha256', ONE + ' sh:datatype xsd:string ; sh:pattern ' + SHA)}
.

sddsh:NscContainmentSourceShape
  a sh:NodeShape ;
  sh:closed true ;
${P('sdd:attribute', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:child', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:container', ONE + ' sh:datatype xsd:string ; sh:pattern ' + STABLE)}
${P('sdd:itemSha256', ONE + ' sh:datatype xsd:string ; sh:pattern ' + SHA)}
.

`;
const anchor = '# The validated check a mapping came from (R-S18).';
rep(anchor, nsc + anchor);
// Version-2 comment on the old dictionary block's open-key pattern is gone with the block; check nothing refers to v1.
if (/sdd-v1|sdd-v2\.schema|shapes\/sdd-v2#|hasValue 2 \]/.test(t)) throw new Error('a version-2 reference remains');
fs.writeFileSync('shapes/sdd-v3.shacl.ttl', t);
console.log('shapes v3 ok', t.length);
