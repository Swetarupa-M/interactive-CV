import json,re,glob,os,html
D='/tmp/claude-0/s/958255400961/scratchpad/helplines/web/'
def data(f):
    m=re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>',open(f,errors='ignore').read(),re.S)
    return json.loads(m.group(1))['props']['pageProps'] if m else None
if __name__=='__main__':
    p=data(D+'fh/na.html'); p.pop('_nextI18Next',None)
    def show(o,d=0,k=''):
        if isinstance(o,dict):
            for a,b in o.items(): print('  '*d+a,'' if isinstance(b,(dict,list)) else repr(b)[:140]); show(b,d+1)
        elif isinstance(o,list) and o: print('  '*d+f'[{len(o)}]'); show(o[0],d+1) if isinstance(o[0],(dict,list)) else print('  '*d+repr(o[:5]))
    show(p)
