import json,sys,difflib
a,b=[json.load(open(f'/tmp/pl/pg/{x}.json')) for x in sys.argv[1:3]];n=0
for k in list(dict.fromkeys([*a,*b])):
    if ' / ' not in k: continue
    x,y=a.get(k),b.get(k)
    if x!=y:
        n+=1
        d=[l for l in difflib.unified_diff((x or 'NONE').split('\n'),(y or 'NONE').split('\n'),lineterm='',n=0) if not l.startswith(('---','+++','@@'))]
        print('##',k,len(d),' ¦ '.join(l[:110] for l in d[:10]))
print('pages',len(a),'differ',n)
