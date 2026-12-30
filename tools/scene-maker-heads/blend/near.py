"""How far each new face is from the nearest one there is, and how far those that came from files are from each other: python3 near.py"""
from base import *
R_=json.load(open(HERE+'/recipes.json'))
for who in('her','him'):
    b=Base(who); f=(b.V[:,2]>1.2)&(b.V[:,1]<1.9)&(b.V[:,1]>-3.9); D={k:unpack(P+k+'.mix.bin')[1]['off'][f][::7] for k,h in HEADS.items() if h['who']==who and (k in R_['faces'] or not h.get('race')) and k!='sophie' and os.path.exists(P+k+'.mix.bin')}; far=lambda a,c:float(np.sqrt(((a-c)**2).sum(1).mean())); near=lambda k,o:sorted((round(far(D[k],D[q]),3),HEADS[q]['name']) for q in o if q!=k)[:2]
    d=[near(k,R_['from'][who])[0][0] for k in R_['from'][who]]; print(who,'from files: nearest, median',np.median(d),'least',min(d))
    for k in D:
        if k in R_['faces']: print(HEADS[k]['name'],near(k,D))
