import json,re,os,sys
sys.path.insert(0,'/tmp/claude-0/s/958255400961/scratchpad/helplines')
from parse import data,D
n=lambda s:re.sub(r'\D','',str(s or ''))
def same(a,b):
    a,b=n(a).lstrip('0'),n(b).lstrip('0')
    return bool(a) and bool(b) and (a==b or (min(len(a),len(b))>=6 and (a.endswith(b) or b.endswith(a))))
# Current Wikipedia page: country -> (cell text, cited sites)
wt=json.load(open(D+'wiki_crisis.json'))['parse']['wikitext']; W={}
for row in wt.split('\n|-'):
    m=re.search(r'\{\{\s*flag(?:country|deco)?\s*\|([^}|]+)',row,re.I)
    if not m: continue
    cells=row[m.end():]; cites=re.findall(r'\|\s*url\s*=\s*([^\s|}]+)',cells); title=re.findall(r'\|\s*(?:website|publisher|title)\s*=\s*([^|}]+)',cells)
    t=re.sub(r'<ref[^>/]*/>|<ref.*?</ref>','',cells,flags=re.S); t=re.sub(r'\{\{large\|([^}]*)\}\}',r'\1',t); t=re.sub(r'&\w+;|\{\{[^}]*\}\}|[\[\]|\']|\n',' ',t); W[m.group(1).strip()]=(re.sub(r'\s+',' ',t).strip()[:120],cites[:2],[x.strip() for x in title[:3]])
L=json.load(open('/home/user/interactive-CV/haven/helplines/helplines.json'))['countries']
FH={}
for c in L+[{'code':'NA'}]:
    f=D+f"fh/{c['code'].lower()}.html"
    try: p=data(f)
    except Exception: p=None
    if not p or not (p.get('content') or {}).get('country'): continue
    hits=(p.get('searchResults') or {}).get('hits') or []
    FH[c['code']]=dict(em=p['content']['country']['emergencyNumber'],name=p['content']['country']['name'],lines=[dict(name=h['name'],phone=[m['value'] for m in h['contact_methods'] if m['contact_method_type']=='phone'],all=h['always_open'],hours=h['opening_hours'],verified=h['verified'],topics=(h['primary_topics'] or [])+(h['secondary_topics'] or []),types=h.get('human_support_types'),url=h['url'],notes=h['notes']) for h in hits])
json.dump(FH,open(D+'fh.json','w'),ensure_ascii=False); json.dump(W,open(D+'wiki.json','w'),ensure_ascii=False)
if __name__=='__main__':
    ALIAS={'Republic of the Congo':'CG'}
    print(len(FH),'countries at Find A Helpline;',len(W),'rows on Wikipedia'); ok=[]; rest=[]
    for c in L:
        f=FH.get(c['code']); num=c['line'] and c['line']['number']
        w=W.get(c['name'])
        if f and num and any(same(num,p) for l in f['lines'] for p in l['phone']): ok.append(c['code'])
        else: rest.append(c)
    print(len(ok),'match:',' '.join(ok))
    for c in rest:
        f=FH.get(c['code']); 
        s=[(l['name'][:38],'/'.join(l['phone'][:2]),'24h' if l['all'] else '', 'V' if l['verified'] else '') for l in (f or {}).get('lines',[]) if l['phone'] and 'Suicide' in l['topics']][:3]
        w=W.get(c['name'])
        if c['line'] or s: print(c['code'],c['name'],'| mine',c['line'] and c['line']['number'],'| wiki now',(w and (w[0],w[2][:2])),'| FH',s)
    print('EMERGENCY differs:',[(c['code'],c['emergency']['number'],c['emergency'].get('note'),FH[c['code']]['em']) for c in L if c['code'] in FH and not any(n(x)==n(FH[c['code']]['em']) for x in [c['emergency']['number']]+re.findall(r'\d+',c['emergency'].get('note') or ''))])
