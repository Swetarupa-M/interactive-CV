import json,re,glob,yaml
P='/tmp/claude-0/s/958255400961/scratchpad/helplines/npm/package/data/'
WIKI='https://en.wikipedia.org/wiki/List_of_suicide_crisis_lines'; WEM='https://en.wikipedia.org/wiki/List_of_emergency_telephone_numbers'
n=lambda s:re.sub(r'\D','',str(s or ''))
FIX={'YD':('YE','Yemen'),'NH':('VU','Vanuatu'),'RH':('ZW','Zimbabwe')}
CLEAN={'BH':dict(number='3844 7588',note='In Arabic, call 6671 0901'),'MW':dict(number='0999 399 765',note='On TNM, call 885 400 502'),'VU':dict(number='7716156',note='On Digicel, call 7716155'),'IQ':dict(number='0750 309 6649',note='Or call 053 339 0840'),'PF':dict(number='444 767')}
HH={}
for f in glob.glob('/home/user/agus-pleso/hotline_helper/data/countries/*.yml'):
    d=yaml.safe_load(open(f)); HH[d['country']['iso_code']]=d['hotlines']
FH='https://findahelpline.com/countries/'
# Decided by hand after looking up each clash. None means: no line, because the listed one was not a crisis line.
HAND={
 'KR':dict(name='the suicide prevention line',number='109',hours='Open 24 hours',src=['https://findahelpline.com/organizations/109']),
 'CN':dict(name='the national mental health line',number='12356',src=['https://en.nhc.gov.cn/2025-02/14/c_86392.htm','hotline_helper'],only=True),
 'AR':dict(name='the national mental health line',number='0800 999 0091',hours='Open 24 hours',src=['https://www.argentina.gob.ar/node/513585']),
 'DE':dict(name='TelefonSeelsorge',number='116 123',hours='Open 24 hours',src=['https://www.telekom.com/en/responsibility/social-responsibility/social-engagement/the-right-help-in-times-of-crisis']),
 'IT':dict(name='Telefono Amico Italia',number='02 2327 2327',hours='Open 9:00 to midnight',src=['https://findahelpline.com/organizations/telefono-amico-italia','hotline_helper'],only=True),
 'JP':dict(name='#いのちSOS (Inochi SOS)',number='0120-061-338',hours='Open 24 hours',src=['https://www.mhlw.go.jp/mamorouyokokoro/soudan/tel/index.html']),
 'CY':dict(name='Cyprus Samaritans',number='8000 7773',hours='Open 16:00 to midnight',src=['https://gayther.care/support/samaritans-cyprus']),
 'HR':dict(name='Centar TESA',number='01 4828 888',hours='Open weekdays, 10:00 to 22:00',src=['https://findahelpline.com/organizations/psiholoski-centar-tesa-the-psychological-center-tesa-helpline','hotline_helper'],only=True),
 'VN':dict(name='Ngày Mai',number='096 306 1414',hours='Open Wednesday to Sunday, 13:00 to 20:30',src=['https://befrienders.org/?p=7722','https://vietnamnews.vn/society/1717892/the-lifesaving-power-of-a-phone-call.html'],only=True),
 'BD':dict(name='Kaan Pete Roi',number='09612 119911',hours='Open 15:00 to 3:00',src=['https://kaanpeteroi.org/helpline-service/','https://en.wikipedia.org/wiki/Kaan_Pete_Roi'],only=True),
 'KE':dict(name='Befrienders Kenya',number='0722 178 177',hours='Open 7:00 to 21:00',src=['https://www.messenger.com/help/103883219702654']),
 'ZA':dict(name='SADAG',number='0800 567 567',src=['https://sunsetinafrica.co.ke/a-practical-guide-to-suicide-prevention-and-helplines-in-africa/']),
 'NP':dict(name='the national suicide prevention line',number='1166',hours='Open 8:00 to 20:00',src=['https://www.therapyroute.com/article/helplines-suicide-hotlines-and-crisis-lines-from-around-the-world-by-therapyroute']),
 'LK':dict(name='the national mental health line',number='1926',src=['https://www.therapyroute.com/article/helplines-suicide-hotlines-and-crisis-lines-from-around-the-world-by-therapyroute']),
 'IN':dict(name='Tele-MANAS',number='14416',src=['https://telemanas.mohfw.gov.in/']),
 'BE':dict(name='Zelfmoordlijn (Dutch)',number='1813',note='In French, call 0800 32 123',src=['https://www.zelfmoord1813.be','hotline_helper'],only=True),
 'RS':dict(name=None,number='0800 309 309',src=[]),
 'HT':None,
}
NOTE={'ID':'Then press 8','EC':'Then choose option 6','PE':'Then choose option 5','QA':'Then choose option 4'}
EM={'TK':'2112','NU':'4202'}
NAMES={'AT':'TelefonSeelsorge','ES':'024','FR':'3114','GR':'Klimaka','HK':'The Samaritan Befrienders','HU':'the emotional support line','ID':'Healing119','IE':'Samaritans','IS':'the Red Cross helpline','LT':'Vilties linija','LU':'SOS Détresse','LV':'the crisis line','MO':'Caritas Lifehope','MT':'Supportline 179','MY':'Talian HEAL','NL':'113','NO':'Mental Helse','NZ':'Need to Talk?','PH':'the NCMH crisis line','PL':'the emotional crisis line','PT':'the suicide prevention line','SG':'Samaritans of Singapore','SI':'Samarijan and Sopotnik','TH':'the mental health line','TW':'the 1925 line','BR':'CVV','CH':'Die Dargebotene Hand','EE':'Hingehoiu telefon','CA':'the 988 crisis line','US':'the 988 crisis line','FI':'the MIELI crisis line','CZ':'Linka první psychické pomoci','DK':'Livslinien','SE':'Mind Självmordslinjen','SK':'Nezábudka'}
out=[]
for w in json.load(open(P+'all.json'))['data']:
    code,name=FIX.get(w['country'],(w['country'],w['name'])); em=w['emergency']; c=w['crisis']
    number=EM.get(code,em['number']); note=None
    if code not in EM and em['note'] and re.fullmatch(r'[\d\s]+((or|and|/)\s*[\d\s]+)+',em['note']):
        others=[x.strip() for x in re.split(r'or|and|/',em['note']) if n(x)!=n(number)]
        note='You can also call '+' or '.join(others)
    line=None; src=[]
    if code in HAND:
        h=HAND[code]
        if h:
            line={k:h[k] for k in ('name','number','note','hours') if h.get(k)}; line.setdefault('name',None)
            src=([] if h.get('only') else [WIKI])+[s for s in h['src'] if s!='hotline_helper']
    elif c:
        line={'name':NAMES.get(code),'number':c['number']}; src=[WIKI]
        line.update(CLEAN.get(code,{}))
        if code in NOTE: line['note']=NOTE[code]
        for h in HH.get(code,[]):
            for k in ('phone','phone_alt'):
                p=h['contacts'].get(k)
                if p and (n(p)==n(c['number']) or n(p).endswith(n(c['number']))):
                    if line['name'] is None: line['name']=h['name'].split(' — ')[0]
                    if (h.get('hours') or {}).get('type')=='24/7': line['hours']='Open 24 hours'
                    u=(h.get('source') or {}).get('url') or h['contacts'].get('website')
                    if u and len(src)<2: src.append(u)
    out.append({'code':code,'name':name,'emergency':{'number':number,**({'note':note} if note else {})},'line':line,'from':src})
out.sort(key=lambda c:c['name'])
json.dump({'checked':'2026-12-31','countries':out},open('/home/user/interactive-CV/haven/helplines/helplines.json','w'),ensure_ascii=False,indent=1)
two=[c['code'] for c in out if c['line'] and len(c['from'])>1]; one=[c['code'] for c in out if c['line'] and len(c['from'])<2]
print(len(out),'countries; two+ sources',len(two),'; one',len(one),'; none',sum(not c['line'] for c in out)); print('one:',' '.join(one))
raw={FIX.get(w['country'],(w['country'],))[0]:w for w in json.load(open(P+'all.json'))['data']}
print('number shorter than its note:',[(k,w['crisis']) for k,w in raw.items() if w['crisis'] and w['crisis']['note'] and k not in HAND])
