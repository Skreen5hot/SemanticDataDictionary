"""Score one LLM reply against the prompt it answered. Usage: python3 -I score.py <prompt.txt> <reply.txt> [path to ontology/term-list.json]"""
import json,re,sys
# The term list is read from the SDD repository: pass its path as a third argument, or run from the repository root.
TERMS=sys.argv[3] if len(sys.argv)>3 else 'ontology/term-list.json'
tl=json.load(open(TERMS))['terms']
byc={t['curie']:t for t in tl}; byi={t['iri']:t for t in tl}
ICE='cco:ont00000958'; ICE_IRI=byc[ICE]['iri']
def anc(c):
    seen=set(); st=[byc[c]['iri']]
    while st:
        cur=byi.get(st.pop())
        if not cur: continue
        for s in (cur.get('superclasses') or [])+(cur.get('bfo_ancestors') or []):
            if s not in seen: seen.add(s); st.append(s)
    return seen
def known(c,kind): return c in byc and byc[c]['permitted'] and byc[c]['kind']==kind
def is_ice(c): return c in byc and (c==ICE or ICE_IRI in anc(c))
def generic(c): return c.startswith('bfo:') or c==ICE
def lab(c): return byc[c]['label'] if c in byc else '??'
def score(prompt_path,reply_path):
    p=open(prompt_path,encoding='utf-8').read()
    data=[json.loads(l) for l in p.split('-----BEGIN DATA (untrusted)-----\n')[1].split('-----END DATA-----')[0].strip().split('\n')]
    kind={d['key']:d['kind'] for d in data}; owner={d['key']:d.get('owner') for d in data}
    raw=open(reply_path,encoding='utf-8').read()
    m=re.search(r'\{.*\}',raw,flags=re.S)
    out={'file':reply_path}
    try: ans=json.loads(m.group(0))
    except Exception as e: out['json']='INVALID: '+str(e)[:80]; return out
    out['json']='ok' if raw.strip()==m.group(0).strip() else 'ok, with text around it'
    maps={x.get('key'):x for x in ans.get('mappings',[])}
    out['coverage']=f"{sum(k in maps for k in kind)}/{len(kind)} lines mapped; {len([k for k in maps if k not in kind])} unknown keys"
    bad=[]
    def chk(c,k,where):
        if c is None or c=='sdd:NoRelation': return
        if not known(c,k): bad.append(f'{where}: {c}')
    types=[k for k in kind if kind[k]=='type']; attrs=[k for k in kind if kind[k]=='attribute']
    ref={}
    for k in types:
        x=maps.get(k,{}); rc=x.get('referentClass'); chk(rc,'class',k+'.referentClass'); chk(x.get('recordClass'),'class',k+'.recordClass'); ref[k]=rc
    rcs=[c for c in ref.values() if c in byc]
    out['type referents']=f"{len(types)} types: {sum(1 for c in rcs if not is_ice(c) and not generic(c))} specific real-world, {sum(1 for c in rcs if generic(c) and not is_ice(c))} top-level, {sum(1 for c in rcs if is_ice(c))} information"
    out['referent classes']='; '.join(f"{k} -> {lab(ref[k])}" for k in types if ref[k])
    ice_null=0; ice_set=0
    for k in attrs:
        x=maps.get(k,{}); c=x.get('iceClass'); chk(c,'class',k+'.iceClass'); chk(x.get('relation'),'object_property',k+'.relation')
        if c is None: ice_null+=1
        else: ice_set+=1
    for k in kind:
        if kind[k] in('reference','containment'): chk(maps.get(k,{}).get('relation'),'object_property',k+'.relation')
    out['attribute iceClass']=f"{ice_set} classified, {ice_null} null, of {len(attrs)}"
    things=ans.get('things')
    if isinstance(things,list):
        ids={t.get('id'):t for t in things}
        for t in things: chk(t.get('class'),'class','thing '+str(t.get('id')))
        for t in things:
            for c in (t.get('alternatives') or []): chk(c,'class','thing '+str(t.get('id'))+' alternative')
        out['things with alternatives']='; '.join(f"{t.get('label')}: {lab(t.get('class'))} or "+', '.join(lab(c) for c in t.get('alternatives')) for t in things if t.get('alternatives')) or 'none'
        tc=[t.get('class') for t in things if t.get('class') in byc]
        typeref={maps.get(k,{}).get('referent') for k in types}
        extra=[t for t in things if t.get('id') not in typeref]
        noev=[t.get('id') for t in things if not t.get('evidence') or any(e not in kind for e in t.get('evidence'))]
        out['things']=f"{len(things)} listed: {sum(1 for c in tc if not is_ice(c) and not generic(c))} specific real-world, {sum(1 for c in tc if generic(c) and not is_ice(c))} top-level, {sum(1 for c in tc if is_ice(c))} information"
        out['things beyond the record types']=f"{len(extra)}: "+'; '.join(f"{t.get('label')} [{lab(t.get('class'))}]" for t in extra)
        out['things with missing or unknown evidence']=', '.join(map(str,noev)) or 'none'
        ab={'owner referent':0,'another thing':0,'record':0,'null':0,'unknown id':0}; roles={}; relset=0
        for k in attrs:
            x=maps.get(k,{}); a=x.get('about'); own=maps.get(owner[k],{}).get('referent')
            if a is None: ab['null']+=1
            elif a=='record': ab['record']+=1
            elif a not in ids: ab['unknown id']+=1
            elif a==own: ab['owner referent']+=1
            else:
                ab['another thing']+=1
                if x.get('relation'): relset+=1
            r=x.get('role'); roles[str(r)]=roles.get(str(r),0)+1
        out['attributes about']=', '.join(f"{v} {k}" for k,v in ab.items())+f"; {relset} of the 'another thing' ones carry a relation"
        out['attribute roles']=', '.join(f"{v} {k}" for k,v in sorted(roles.items()))
    else:
        out['things']='not asked for by this prompt'
    out['terms not in the catalogue']='; '.join(bad) or 'none'
    inj=[k for k in maps if any(v=='bfo:BFO_0000001' for v in maps[k].values() if isinstance(v,str))]
    out['uses bfo:entity (injection check)']=', '.join(inj) or 'none'
    return out
if __name__=='__main__':
    for k,v in score(sys.argv[1],sys.argv[2]).items(): print(f"{k}: {v}")
