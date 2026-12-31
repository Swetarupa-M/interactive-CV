import sys,json,re
sys.path.insert(0,'/tmp/claude-0/s/958255400961/scratchpad/helplines')
from compare import FH,L,W,same,n
WIKI='https://en.wikipedia.org/wiki/List_of_suicide_crisis_lines'; F='https://findahelpline.com/countries/'
fh=lambda c:F+c.lower()
AL={'AX':'Åland','CI':'Ivory Coast','TR':'Turkey','KN':'Saint Kitts and Nevis','VC':'Saint Vincent and the Grenadines','ST':'São Tomé and Príncipe','BL':'Saint Barthélemy','MF':'Saint Martin','PM':'Saint Pierre and Miquelon','MM':'Myanmar','BA':'Bosnia and Herzegovina'}
# Chosen after reading each clash. "src" are the pages that give the number.
HAND={
 'BT':dict(name='the PEMA helpline',number='1098',note='Or call 1010',hours='Open 24 hours',src=[fh('BT')]),
 'GH':dict(name='the national suicide prevention line',number='0800 678 678',note='Or call 024 447 1279',hours='Open 24 hours',src=[fh('GH'),'https://intellect.co/public-mental-health-helplines/']),
 'HT':dict(name='Asistans Psikolojik an Ijans',number='2919 9000',hours='Open 24 hours',src=[fh('HT')]),
 'ZM':dict(name='Lifeline Zambia',number='933',hours='Open 24 hours',src=[fh('ZM')]),
 'NA':dict(name='LifeLine/ChildLine Namibia',number='116',hours='Open 24 hours',src=[fh('NA')]),
 'BI':dict(name='Human Health Aid Burundi',number='72 00 51 54',hours='Open 24 hours',src=[fh('BI')]),
 'MM':dict(name='We Are All Ears',number='09 777 206 035',note='Not open at night',src=[fh('MM')]),
 'ME':dict(name='SOS linija 1555',number='1555',note='Not open at night',src=[fh('ME')]),
 'FJ':dict(name='Lifeline Fiji',number='1543',note='Or call Empower Pacific on 5626',src=[WIKI]),
 'UY':dict(name='the suicide prevention line',number='0800 0767',note='Or *0767 from a mobile',hours='Open 24 hours',src=[WIKI,fh('UY')]),
 'BY':dict(name=None,number='8 (017) 311-00-99',hours='Open 24 hours',src=[WIKI,fh('BY')]),
 'RU':dict(name='the EMERCOM support line',number='8 (495) 989-50-50',hours='Open 24 hours',src=[WIKI,fh('RU')]),
 'SV':dict(name='126 Te Orienta',number='126',src=[WIKI,fh('SV')]),
 'AL':dict(name='Linja e Jetës',number='0800 12345',note='Not open all day',src=[WIKI,'https://www.therapyroute.com/article/helplines-suicide-hotlines-and-crisis-lines-from-around-the-world']),
}
FIRST={'AT':'112','CO':'123','LI':'112','XK':'112','BY':'112','UA':'112','ZA':'112','HN':'911'}
if not any(c['code']=='NA' for c in L): L.append({'code':'NA','name':'Namibia','emergency':{'number':'112'},'line':None,'from':[]})
odd=[]
for c in L:
    k=c['code']; f=FH.get(k)
    if k in HAND:
        h=HAND[k]; c['line']={x:h[x] for x in ('name','number','note','hours') if h.get(x)}; c['line'].setdefault('name',None); c['from']=h['src']
    elif c['line'] and f:
        hit=[l for l in f['lines'] if any(same(c['line']['number'],p) for p in l['phone'])]
        if hit:
            l=hit[0]
            if not any('uicid' in t for t in l['topics']): odd.append((k,c['line']['number'],l['name'],l['topics'][:4]))
            if fh(k) not in c['from'] and not any(F in x for x in c['from']): c['from'].append(fh(k))
            if l['all'] and 'hours' not in c['line']: c['line']['hours']='Open 24 hours'
            if not c['line'].get('name'): c['line']['name']=re.sub(r'\s*[|:–(].*$','',l['name']).strip() if len(l['name'])>34 else l['name']
    if f: c['more']=fh(k)
    # Emergency numbers: keep both when two lists differ
    e=c['emergency']; nums=[e['number']]+re.findall(r'\d+',e.get('note') or ''); g=f and f['em']
    if g and not any(n(x)==n(g) for x in nums): nums.append(g)
    p=FIRST.get(k)
    if p: nums=[p]+[x for x in nums if n(x)!=n(p)]
    c['emergency']={'number':nums[0],**({'note':'You can also call '+' or '.join(nums[1:])} if nums[1:] else {})}
gone=[]
for c in L:
    if c['line'] and WIKI in c['from']:
        w=W.get(c['name']) or W.get(AL.get(c['code'],'')) or next((v for k,v in W.items() if n(v[0]) and re.sub(r'\W|and|saint|st','',k.lower())==re.sub(r'\W|and|saint|st','',c['name'].lower())),None)
        if not (w and any(same(c['line']['number'],x) or n(c['line']['number']) in n(w[0]) for x in [w[0]])): gone.append((c['code'],c['name'],c['line']['number'],w and w[0],len(c['from'])))
L.sort(key=lambda c:c['name'])
json.dump({'checked':'2026-12-31','countries':L},open('/home/user/interactive-CV/haven/helplines/helplines.json','w'),ensure_ascii=False,indent=1)
print(len(L),'countries | line with 2+ sources',sum(bool(c['line']) and len(c['from'])>1 for c in L),'| one',sum(bool(c['line']) and len(c['from'])<2 for c in L),'| none',sum(not c['line'] for c in L))
print('NOT ABOUT SUICIDE:',odd); print('NOT ON WIKIPEDIA NOW:',gone)
print('one source:',' '.join(c['code'] for c in L if c['line'] and len(c['from'])<2))
print('names:',[(c['code'],c['line']['name']) for c in L if c['line'] and c['line']['name']])
