from mhlib import *
W=weights(); body=BODYV; print('unweighted body',(W[body].sum(1)<.5).sum())
for g,kw in (('male',dict(muscle=.62,weight=.5)),('female',dict(muscle=.48,weight=.46,cup=.5,firm=.6))):
    for h in (.0,.5,.6,.7,1):
        for i in (.5,1): 
            V=V0+macro(g,height=h,ideal=i,**kw); print(g,h,i,round(stature(V),3))
    V=ground(V0+macro(g,**kw))
    for b in BONES:
        if not b.endswith('.R') and not b.startswith('finger'): 
            a,c=bone_ht(V,b); print(b,parent(b),a.round(3),c.round(3))
