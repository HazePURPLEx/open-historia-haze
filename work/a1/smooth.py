from mhlib import *
bf=gfaces("body")
# smoothing the chest: the ring of points about each breast's middle is evened out, so nothing is modelled there
def smooth_op():
    c=[]
    for s in(1,-1):
        P=V0[BODYV]; cand=BODYV[(P[:,0]*s>.03)&(P[:,2]>0)&(P[:,1]>.2)&(P[:,1]<.5)]
        c.append(cand)
    nb=[set() for _ in range(NV)]
    for q in F[bf]:
        for i in range(4): nb[q[i]].add(q[(i+1)%4]); nb[q[(i+1)%4]].add(q[i])
    return nb
NB=smooth_op()
def breast_centres():
    """for each side, the four points at the middle"""
    out=[]
    for s in(1,-1): out.append([int(i) for i in BODYV if len(NB[i])==3 and .07<V0[i,0]*s<.09 and .37<V0[i,1]<.39 and V0[i,2]>.15])
    return out
def rings(c,n):
    r=[set(c)]; seen=set(c)
    for _ in range(n): r.append({b for a in r[-1] for b in NB[a]}-seen); seen|=r[-1]
    return r
def smoother():
    """harmonic fill of the inner rings from the ring outside them; the same matrix is used for the shape and each slider's movement"""
    cs=breast_centres(); jobs=[]
    for c in cs:
        r=rings(c,7); inner=sorted(set().union(*r[:7])); 
        idx={v:i for i,v in enumerate(inner)}; A=np.zeros((len(inner),len(inner))); B={}
        # bi-harmonic would keep the curve; blend: solve L^2 with two fixed rings
        allv=sorted(set(inner)|set(n for v in inner for n in NB[v])|set(m for v in inner for n in NB[v] for m in NB[n])); ai={v:i for i,v in enumerate(allv)}
        L=np.zeros((len(allv),len(allv)))
        for v in allv:
            ns=[n for n in NB[v] if n in ai]
            L[ai[v],ai[v]]=1
            for n in ns: L[ai[v],ai[n]]-=1/len(ns)
        rows=[ai[v] for v in allv if all(n in ai for n in NB[v])]
        LL=L[rows]; M=LL.T@LL; fi=[ai[v] for v in inner]; fo=[ai[v] for v in allv if v not in idx]
        X=-np.linalg.solve(M[np.ix_(fi,fi)],M[np.ix_(fi,fo)]); jobs.append((inner,[v for v in allv if v not in idx],X))
    return jobs
SM=smoother()
def sm(D):
    D=D.copy()
    for i,o,X in SM: D[i]=X@D[o]
    return D
