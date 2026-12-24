import numpy as np,json
R='/home/claude/maker/src3d/dl/MB-Lab/data/'
for w,o in(('her','f_ca01'),('him','m_ca01')):
    d=np.load(f'{w}.npz',allow_pickle=True); V=d['V']; F=d['F'];M=d['M'];U=d['U'];mats=list(d['mats']); V=np.array(json.load(open(R+f'vertices/{o}_verts.json'))); V=np.stack([V[:,0],V[:,2],-V[:,1]],1)
    import scipy.sparse as sp, scipy.sparse.csgraph as cg
    e=np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]); c=cg.connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(V),len(V))),directed=False)[1]
    print(w)
    for k in np.unique(c[F[:,0]]):
        f=np.where(c[F[:,0]]==k)[0]; v=np.unique(F[f]); 
        if len(f)<30: continue
        mc={mats[m]:int((M[f]==m).sum()) for m in np.unique(M[f])}; ed=np.sort(np.concatenate([F[f][:,[i,(i+1)%4]] for i in range(4)]),1); u,n=np.unique(ed,axis=0,return_counts=True); print(k,len(f),len(v),V[v].min(0).round(3),V[v].max(0).round(3),mc,'open edges',(n==1).sum())
    # open loops of the skin component
    big=np.bincount(c[F[:,0]]).argmax(); f=F[(c[F[:,0]]==big)]; ed=np.concatenate([f[:,[i,(i+1)%4]] for i in range(4)]); s=set(map(tuple,ed)); op=[(a,b) for a,b in s if (b,a) not in s]; nx=dict(op); 
    while nx:
        a,b=nx.popitem(); r=[a]
        while b in nx: r.append(b); b=nx.pop(b)
        print('loop',len(r),V[r].mean(0).round(4),V[r].min(0).round(3),V[r].max(0).round(3))
    # uv islands of skin+nails+generic
    ut={}; 
    q=np.round(U.reshape(-1,2)*20000).astype(int); key,inv=np.unique(np.c_[q,F.reshape(-1)],axis=0,return_inverse=True); FT=inv.reshape(-1,4); e=np.concatenate([FT[:,[i,(i+1)%4]] for i in range(4)]); cc=cg.connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(key),len(key))),directed=False)[1]
    sk=np.isin(M,[mats.index(m) for m in mats if 'skin' in m])
    for k in np.unique(cc[FT[sk,0]]): g=np.where(cc[FT[:,0]]==k)[0]; uu=U[g].reshape(-1,2); print('isl',k,len(g),uu.min(0).round(3),uu.max(0).round(3),V[F[g]].reshape(-1,3).min(0).round(3),V[F[g]].reshape(-1,3).max(0).round(3))
