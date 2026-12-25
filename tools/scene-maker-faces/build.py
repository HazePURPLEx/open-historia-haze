"""The faces to start from, the sliders that came later, and age -> public/scene-maker/assets/people/{who}.faces.bin. python3 build.py her him"""
from lab import *; import defs, finish, importlib.util
sys.path.insert(0,A1); from pack import Pack
def fore(h):
    e=h.d['meta']['eyes']['left']['at']; P=h.pos[h.g[np.maximum(0,np.arange(h.N0))]]; b=[i for i in np.unique(h.F) if h.g[i]>=0 and abs(P[i,0])<.003 and P[i,2]>e[2]-.02]; return min(b,key=lambda i:abs(P[i,1]-e[1]-.045))
def run(who):
    h=Head(who); L=defs.HER if who=='her' else defs.HIM; P=Pack(); ends=[]; m=h.d['meta']; mk=h.marks; crown=h.allp[m['crown']]
    LAND=dict(lips=[mk['lipU'],mk['lipL']],chin=[mk['chin']],forehead=[fore(h)],nose=[mk['nose']],crown=[crown],lobeL=[mk['earLowL']],lobeR=[mk['earLowR']],earL=[mk['earOutL']],earR=[mk['earOutR']])
    def add(D,**e):
        o=h.of(D); D=D*h.fade[:,None]; q=np.round(o/1e-4).astype(int); nz=np.where(np.abs(q).max(1)>0)[0]; n=len(ends); P.add(f'm{n}i',nz[:,None],'d16'); P.add(f'm{n}d',q[nz],'d16'); E=h.eyes(D)
        r=lambda a:[round(float(x),5) for x in a]; ends.append(dict(e,land={k:r(D[v].mean(0)) for k,v in LAND.items()},eyes=dict(left=r(E[0]),right=r(E[1])))); print(who,e,len(nz),'most %.1f mm'%(np.linalg.norm(o,axis=1).max()*1000))
    for k in L: D=h.face({a.strip('_'):v for a,v in L[k][0].items() if v},L[k][1]); add(finish.finish(h,k,D) if who=='him' else D,face=k); print('   uneven by %.2f mm, evened'%h.uneven,h.even.mean())
    for k in defs.MORE:
        a,b=more(h,k); add(a,k=k,s=-1); add(b,k=k,s=1)
    a,b=more(h,'age'); b=b*1.3; add(a,k='age',s=-1,**{'from':25,'per':5}); add(b,k='age',s=1,**{'from':29,'per':46})
    if who=='her':   # her neck a little shorter, on everybody: the head comes down, and the bones with it
        low=lower(h); dy=low(h.pos[:,1]); q=np.round(np.c_[dy*0,dy,dy*0]/1e-4).astype(int); q[h.lash,1]=q[h.lashOn,1]; nz=np.where(np.abs(q).max(1)>0)[0]; n=len(ends); P.add(f'm{n}i',nz[:,None],'d16'); P.add(f'm{n}d',q[nz],'d16'); J=h.d['joints'].reshape(-1,6); full=float(low(np.array(1.6)))
        at=lambda k:[0,round(float(low(np.array(m['land'][k]['at'][1]))),5),0]; ends.append(dict(always=1,land={k:at(k) for k in LAND},eyes=dict(left=[0,full,0,0],right=[0,full,0,0]),bones={str(i):[round(float(low(j[1])),5),round(float(low(j[4])),5)] for i,j in enumerate(J) if low(j[1])<-1e-5 or low(j[4])<-1e-5})); print('bones',ends[-1]['bones'])
    ns=nostrils(h); P.add('nose',np.where(np.isin(h.hv,ns)&(h.part==0))[0][:,None],'d16'); print('inside the nose',len(ns))
    for n,i in lids(h).items(): assert (i>=0).all(); P.add(n,i[:,None],'d16')
    P.add('lashOn',h.lashOn[:,None],'d16'); apart=np.zeros(len(h.pos),np.uint8); body=np.zeros(h.N0,bool); body[np.unique(h.F)]=1; apart[h.skin]=~body[h.allp[h.skin]]; P.add('apart',apart); assert (np.diff(h.lash)==1).all()
    P.meta=dict(ends=ends); print(who,P.save(GAME+f'{who}.faces.bin')//1024,'KB')
for w in sys.argv[1:] or('her','him'): run(w)
