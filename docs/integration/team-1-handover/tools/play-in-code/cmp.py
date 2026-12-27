import json,sys
def L(d): return json.load(open(f'/tmp/h/{d}/games/probe/world.json'))
def flat(o,p='',out=None):
    out={} if out is None else out
    if isinstance(o,dict):
        for k,v in o.items(): flat(v,p+'.'+k,out)
    elif isinstance(o,list):
        for i,v in enumerate(o):
            key=v.get('id') or v.get('name') if isinstance(v,dict) else None
            flat(v,p+f'[{key if key else i}]',out)
    else: out[p]=o
    return out
skip=('recaps','ledger','recordChanges','whatChanged','simulationHistory','promptSnapshot','promptReference','politicalActors','.at','history','books','eventIds','lifeMix','simulationRules','lastJump','institutions','powerStatus','round')
ds=sys.argv[1:]; fs=[flat(L(d)) for d in ds]
keys=sorted(set().union(*fs))
for k in keys:
    if any(s in k for s in skip): continue
    v=[f.get(k,'-') for f in fs]
    if len(set(map(repr,v)))>1: print(k,' | '.join(str(x)[:60] for x in v))
