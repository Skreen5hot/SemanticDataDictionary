// core/terms: term-list access, named ancestry (ADR-008), named domain/range (R-S8, NG-S9). Pure.

import { cmp } from './canonical.mjs';

export const ICE_CURIE = 'cco:ont00000958';
export const NO_RELATION = 'sdd:NoRelation';
/** R-S8 (v1.0, the registrar's ruling, option b): Agent and material entity. */
export const AGENT_CURIE = 'cco:ont00001017';
export const MATERIAL_ENTITY_CURIE = 'bfo:BFO_0000040';

/** Build an index over a parsed term-list value (ontology/term-list.json). */
export function indexTerms(termList) {
  const byCurie = new Map();
  const byIri = new Map();
  for (const t of termList.terms) {
    byCurie.set(t.curie, t);
    byIri.set(t.iri, t);
  }
  const ancCache = new Map();
  // Named ancestors (IRIs) of a class: transitive closure over `superclasses`, plus each visited
  // node's `bfo_ancestors` (covers BFO superclasses that are not themselves listed as terms).
  function ancestors(iri) {
    if (ancCache.has(iri)) return ancCache.get(iri);
    const seen = new Set();
    const stack = [iri];
    while (stack.length) {
      const cur = byIri.get(stack.pop());
      if (!cur) continue;
      for (const s of [...(cur.superclasses || []), ...(cur.bfo_ancestors || [])]) {
        if (!seen.has(s)) { seen.add(s); stack.push(s); }
      }
    }
    ancCache.set(iri, seen);
    return seen;
  }
  const iceIri = byCurie.get(ICE_CURIE)?.iri;

  const api = {
    termsSha256: termList.terms_sha256,
    ontologyTemplateCommit: termList.ontology_template_commit,
    get: (curie) => byCurie.get(curie),
    label: (curie) => byCurie.get(curie)?.label ?? null,
    /** class `curie` is, or descends from, the class with IRI `ancestorIri`. */
    isOrDescendsIri(curie, ancestorIri) {
      const t = byCurie.get(curie);
      if (!t) return false;
      return t.iri === ancestorIri || ancestors(t.iri).has(ancestorIri);
    },
    isIce(curie) {
      return iceIri !== undefined && api.isOrDescendsIri(curie, iceIri);
    },
    /** The CURIE of the term with IRI `iri` (null when the term list has none). */
    curieOfIri: (iri) => byIri.get(iri)?.curie ?? null,
    /** class `curie` is, or descends from, the class `ancestorCurie`. */
    isOrDescends(curie, ancestorCurie) {
      const a = byCurie.get(ancestorCurie);
      return a !== undefined && api.isOrDescendsIri(curie, a.iri);
    },
    /**
     * R-S8 with its Agent rule (v1.0), for a relation term (object property) between a domain-side class `d` and a
     * range-side class `r`. A failure is a named domain or range the given class of that side is neither equal to nor
     * descends from; it is an Agent case when the required class is or descends from Agent and the given class is or
     * descends from material entity, or the other way round. Returns {status: 'pass' | 'agent' | 'error', failures},
     * each failure {side: 'domain' | 'range', given, required} (CURIEs; `required` the IRI when the term list has no
     * CURIE for it), domain side first, each side in the term's order.
     */
    judgeRelation(term, d, r) {
      const failures = [];
      for (const iri of term.domain || []) if (!api.isOrDescendsIri(d, iri)) failures.push({ side: 'domain', given: d, required: api.curieOfIri(iri) ?? iri });
      for (const iri of term.range || []) if (!api.isOrDescendsIri(r, iri)) failures.push({ side: 'range', given: r, required: api.curieOfIri(iri) ?? iri });
      if (failures.length === 0) return { status: 'pass', failures };
      const agentCase = (f) =>
        (api.isOrDescends(f.required, AGENT_CURIE) && api.isOrDescends(f.given, MATERIAL_ENTITY_CURIE)) ||
        (api.isOrDescends(f.given, AGENT_CURIE) && api.isOrDescends(f.required, MATERIAL_ENTITY_CURIE));
      return { status: failures.every(agentCase) ? 'agent' : 'error', failures };
    },
    /**
     * R-S21 (v1.0, reworded 2026-12-12): W-CHK-RANGE-AGENT's {unstated}: the failures, the domain side's before the range
     * side's and on one side in CURIE order of the required class, each `{given} ({label}) is a subclass of {required}
     * ({label})`, a failure whose pair is already written left out, joined by ", nor that ".
     */
    unstated(failures) {
      const sideRank = (f) => (f.side === 'domain' ? 0 : 1);
      const sorted = [...failures].sort((a, b) => sideRank(a) - sideRank(b) || cmp(a.required, b.required));
      const seen = new Set();
      const parts = [];
      for (const f of sorted) {
        const pair = f.given + '\u0000' + f.required;
        if (seen.has(pair)) continue;
        seen.add(pair);
        parts.push(`${f.given} (${api.label(f.given)}) is a subclass of ${f.required} (${api.label(f.required)})`);
      }
      return parts.join(', nor that ');
    },
    /**
     * Catalogue sections (R-S11): permitted ICE classes, other permitted classes (v1.0: "Things in the world"), permitted
     * object properties.
     */
    catalogue() {
      const ice = [], other = [], props = [];
      for (const t of termList.terms) {
        if (!t.permitted) continue;
        if (t.kind === 'class') (api.isIce(t.curie) ? ice : other).push(t);
        else if (t.kind === 'object_property') props.push(t);
      }
      const sort = (xs) => xs.sort((a, b) => cmp(a.curie, b.curie));
      return { ice: sort(ice), other: sort(other), props: sort(props) };
    },
  };
  return api;
}
