import json,sys
a,b=[json.load(open(p)) for p in sys.argv[1:3]]
def d(x,y,p=''):
    if x==y: return []
    if isinstance(x,dict) and isinstance(y,dict): return sum([d(x.get(k),y.get(k),p+'.'+k) for k in list(dict.fromkeys([*x,*y]))],[])
    if isinstance(x,list) and isinstance(y,list): return sum([d(x[i] if i<len(x) else None,y[i] if i<len(y) else None,p+f'.{i}') for i in range(max(len(x),len(y)))],[])
    return [f'{p}: {json.dumps(x)[:120]} | {json.dumps(y)[:160]}']
print('\n'.join([l for l in d(a,b) if not l.startswith('.recordChanges')]) or 'same (but for the history)')
