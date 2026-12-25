"""MB-Lab's people as shapes in our space (the makers of the scene maker's bodies wrote this; here with this folder's paths). The faces: gcc -O3 -march=native -shared -fPIC ras.c -o ras.so -lm; python3 build.py her him; python3 age.py her him; python3 stills.py her him cast. Needs MB-Lab (AGPL-3.0) and the base_*, reg_*, out_*.npz of branch maker/people; change the paths at the top."""
import numpy as np, json, os, functools
R='/home/claude/w/facework/data/'; HERE='/home/claude/w/src-people/work/a1/mb/'
G={'her':'f','him':'m'}
@functools.lru_cache(None)
def raw0(who):
    d=np.load(HERE+who+'.npz',allow_pickle=True); return {k:d[k] for k in d.files}
@functools.lru_cache(None)
def finer(who):
    """trunk, neck, arms and legs with four faces for one, rounded as Catmull and Clark did (hands, feet and head are fine enough). -> faces, uv, materials, and the
    matrix that makes the new points of the old. Old points keep their numbers."""
    import scipy.sparse as sp
    r=raw0(who); F,U,M=r['F'],r['U'],r['M']; V=ours(np.array(json.load(open(R+f'vertices/{G[who]}_ca01_verts.json')),np.float64)); mats=[str(m) for m in r['mats']]; J=lambda n:V[joints(who)[n]].mean(0); c=V[F].mean(1); quad=(F[:,0]!=F[:,3])
    big=(M==mats.index('MBLab_skin3'))&quad&(np.abs(c[:,0])<abs(J('hand_L_head')[0])-.035)&(c[:,1]>J('foot_L_head')[1]+.03)&(c[:,1]<J('head_head')[1]-.005-.35*np.clip(c[:,2]-J('head_head')[2],-.05,.2))
    n=len(V); ed={}; own=np.zeros(n,int); np.add.at(own,F[(M!=-1)].ravel(),1); inb=np.zeros(n,int); np.add.at(inb,F[big].ravel(),1); fi=np.where(big)[0]; ef={}
    for f in np.where(np.ones(len(F),bool))[0]:
        for k in range(4):
            a,b=int(F[f,k]),int(F[f,(k+1)%4])
            if a!=b: ef.setdefault((min(a,b),max(a,b)),[]).append(f)
    fc={f:n+i for i,f in enumerate(fi)}; cnt=n+len(fi); rows=[];cols=[];val=[]
    def put(i,w): 
        for j,x in w.items(): rows.append(i);cols.append(j);val.append(x)
    for f in fi: put(fc[f],{int(v):.25 for v in F[f]})
    def add(w,ws,k): 
        for j,x in ws.items(): w[j]=w.get(j,0)+x*k
    for f in fi:
        for k in range(4):
            a,b=int(F[f,k]),int(F[f,(k+1)%4]); e=(min(a,b),max(a,b))
            if e in ed: continue
            ed[e]=cnt; cnt+=1; fs=ef[e]
            if len(fs)==2 and big[fs[0]] and big[fs[1]]:
                w={}; add(w,{a:1,b:1},.25)
                for g in fs: add(w,{int(v):.25 for v in F[g]},.25)
            else: w={a:.5,b:.5}
            put(ed[e],w)
    nb={}; vf={}
    for (a,b),fs in ef.items(): nb.setdefault(a,set()).add(b); nb.setdefault(b,set()).add(a)
    for f in fi:
        for v in F[f]: vf.setdefault(int(v),[]).append(f)
    for v in range(n):
        k=inb[v]
        if k and k==own[v] and len(nb[v])==k:
            w={v:(k-3)/k}
            for g in vf[v]: add(w,{int(q):.25 for q in F[g]},1/k/k)
            for q in nb[v]: add(w,{v:.5,q:.5},2/k/k)
            put(v,w)
        else: put(v,{v:1.})
    S=sp.csr_matrix((val,(rows,cols)),shape=(cnt,n)); NF=[];NU=[];NM=[]
    for f in range(len(F)):
        q=[int(x) for x in F[f]]; u=U[f]
        m=[ed.get((min(q[k],q[(k+1)%4]),max(q[k],q[(k+1)%4]))) if q[k]!=q[(k+1)%4] else None for k in range(4)]
        if big[f]:
            uc=u.mean(0)
            for k in range(4): p=(k+3)%4; NF.append([q[k],m[k],fc[f],m[p]]); NU.append([u[k],(u[k]+u[(k+1)%4])/2,uc,(u[p]+u[k])/2]); NM.append(M[f])
        elif any(x is not None for x in m):
            poly=[]
            for k in range(4):
                if k==3 and q[3]==q[0]: continue
                poly.append((q[k],u[k])); 
                if m[k] is not None: poly.append((m[k],(u[k]+u[(k+1)%4])/2))
            s=next(i for i,(v,_) in enumerate(poly) if v>=n); poly=poly[s:]+poly[:s]
            for i in range(1,len(poly)-1): t=[poly[0],poly[i],poly[i+1],poly[0]]; NF.append([a for a,_ in t]); NU.append([b for _,b in t]); NM.append(M[f])
        else: NF.append(q);NU.append(list(u));NM.append(M[f])
    return dict(r,F=np.array(NF),U=np.array(NU),M=np.array(NM)),S
def raw(who): return finer(who)[0]
@functools.lru_cache(None)
def private(who):
    """points that are always under the underwear: never drawn, and evened out before anything is measured on them. (MB-Lab has another material, `generic`, on
    all that its own underwear covers, the waist too: that is skin like any other.)"""
    S=finer(who)[1]; ix=set()
    for k,q in _mor(who,'ca').items():
        if 'Nipple' in k or 'Aureola' in k:
            q=np.array(q)
            if len(q): ix|=set(q[np.linalg.norm(q[:,1:],axis=1)>1e-5][:,0].astype(int))
    V=base(who,'ca'); hip=V[joints(who)['thigh_L_head']].mean(0); r=raw(who); g=np.unique(r['F'][r['M']==[str(m) for m in r['mats']].index('MBlab_generic')]); X=V[g]; low=g[(np.abs(X[:,0])<.050)&(X[:,1]<hip[1]-.015)]
    a=np.where(np.asarray(abs(S[:,sorted(ix)]).sum(1)).ravel()>1e-9)[0] if ix else np.zeros(0,int); return np.union1d(a,low).astype(int)
def fine(who,X): return finer(who)[1]@X
def ours(V): return np.stack([V[...,0],V[...,2],-V[...,1]],-1)
@functools.lru_cache(None)
def base(who,o): return fine(who,ours(np.array(json.load(open(R+f'vertices/{G[who]}_{o}01_verts.json')),np.float64)))
@functools.lru_cache(None)
def _mor(who,o):
    a=dict(json.load(open(R+f"morphs/human_{'female' if who=='her' else 'male'}_morphs.json"))); a.update(json.load(open(R+f'morphs/{G[who]}_{o}01_morphs.json'))); return a
def morph(who,name,o='ca'):
    assert 'Nipple' not in name and 'Aureola' not in name and 'Crotch' not in name, name
    d=np.zeros((finer(who)[1].shape[1],3)); q=np.array(_mor(who,o)[name]); d[q[:,0].astype(int)]=ours(q[:,1:]); return fine(who,d)
@functools.lru_cache(None)
def _exp(who): return json.load(open(R+f'expressions_morphs/{G[who]}_ca01_exprs.json'))
def face_move(who,**k):
    """movements of the face made for these very heads: face_move('her',mouthSmile_max=.8)"""
    d=np.zeros((finer(who)[1].shape[1],3))
    for n,w in k.items(): q=np.array(_exp(who)['Expressions_'+n]); d[q[:,0].astype(int)]+=w*ours(q[:,1:4])
    return fine(who,d)
def shape(who,origins,morphs={}):
    s=sum(origins.values()); V=sum(w/s*base(who,o) for o,w in origins.items())
    for n,w in morphs.items():
        if w: V=V+w*morph(who,n)
    return V
@functools.lru_cache(None)
def joints(who): return json.load(open(R+f"joints/human_{'female' if who=='her' else 'male'}_joints.json"))
def joint(who,V,name): return V[joints(who)[name]].mean(0)
def quads(who): return raw(who)['F']
def tri(F): return np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
