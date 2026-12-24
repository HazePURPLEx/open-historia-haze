"""Distances to the body's parts on a grid, and the operations that turn a body into the shape cloth takes over it."""
from persons import *
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
import numba as nb
H=.006
LO=np.array([-.66,-.03,-.24]); HI=np.array([.66,1.9,.36]); N=np.ceil((HI-LO)/H).astype(int)+1
bf=gfaces('body')
def part_of():
    W=weights(); d=np.array([BONES[i] for i in W.argmax(1)]); p=np.zeros(NV,int)  # 0 torso
    for i,b in enumerate(d):
        s=1 if b.endswith('.L') else 2 if b.endswith('.R') else 0
        if b.startswith(('upperarm','lowerarm')): p[i]=s
        elif b.startswith(('wrist','finger')): p[i]=4+s
        elif b.startswith(('upperleg','lowerleg')): p[i]=2+s
        elif b.startswith(('foot','toe')): p[i]=6+s
        elif b in('head',): p[i]=9
    return p
PART=part_of()
def normals(V,F_):
    n=np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]]); o=np.zeros_like(V)
    for i in range(3): np.add.at(o,F_[:,i],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
def tris(q): return np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
def cloud(V,who=None):
    """points all over the skin about 3 mm apart, with outward directions and the part they belong to"""
    T3=tris(F[bf]); PT=PART
    if NEW and who: d=np.load(CN+f'skin_{who}.npz'); V,T3,PT=d['V'],d['T'],d['part']
    T3=T3[(T3[:,0]!=T3[:,2])]; Nn=normals(V,T3); a,b,c=V[T3[:,0]],V[T3[:,1]],V[T3[:,2]]
    L=np.maximum(np.maximum(np.linalg.norm(b-a,axis=1),np.linalg.norm(c-a,axis=1)),np.linalg.norm(c-b,axis=1)); k=np.clip(np.ceil(L/.0032).astype(int),1,14)
    P=[];Q=[];R=[]
    for n in np.unique(k):
        m=k==n; i,j=np.meshgrid(np.arange(n+1),np.arange(n+1)); ok=i+j<=n; u=(i[ok]/n)[None,:,None]; v=(j[ok]/n)[None,:,None]
        P.append((a[m][:,None]*(1-u-v)+b[m][:,None]*u+c[m][:,None]*v).reshape(-1,3)); Q.append((Nn[T3[m,0]][:,None]*(1-u-v)+Nn[T3[m,1]][:,None]*u+Nn[T3[m,2]][:,None]*v).reshape(-1,3))
        R.append(np.repeat(np.maximum(PT[T3[m,0]],0),ok.sum()))
    P=np.concatenate(P);Q=np.concatenate(Q);R=np.concatenate(R); l=np.linalg.norm(Q,axis=1); k=l>.05; return P[k],Q[k]/l[k][:,None],R[k]
def axes(): return [LO[i]+H*np.arange(N[i]) for i in range(3)]
def grid_points(): return np.stack(np.meshgrid(*axes(),indexing='ij'),-1).reshape(-1,3)
def compute(who):
    f=(CN if NEW else CACHE)+f'fields_{who}.npz'
    if os.path.exists(f): d=np.load(f); return {k:d[k] for k in d.files}
    V=default_body(who); P,Q,R=cloud(V,who); G_=grid_points().astype(np.float32); out={}
    NC=(N+3)//4; GC=np.stack(np.meshgrid(*[LO[i]+H*(4*np.arange(NC[i])+1.5) for i in range(3)],indexing='ij'),-1).reshape(-1,3)
    sets={'torso':[0],'armL':[1],'armR':[2],'legL':[3],'legR':[4],'handL':[5],'handR':[6],'footL':[7],'footR':[8],'head':[9],'all':list(range(10))}
    for n,s in sets.items():
        m=np.isin(R,s); Pm,Qm=P[m],Q[m]; far=.09; t0=cKDTree(Pm[::23]); dc,_=t0.query(GC,distance_upper_bound=far+.05,workers=2); near_=np.repeat(np.repeat(np.repeat(np.isfinite(dc).reshape(NC),4,0),4,1),4,2)[:N[0],:N[1],:N[2]].reshape(-1); ok=np.where(near_)[0]
        t=cKDTree(Pm); d,i=t.query(G_[ok],distance_upper_bound=far,workers=2,eps=.05); k=np.isfinite(d); ok=ok[k]; i=i[k]
        g=np.full(len(G_),far,np.float32); q=G_[ok]-Pm[i]; sd=(q*Qm[i]).sum(1); dd=d[k]; sgn=np.where(sd<0,-1,1); sg=sgn*dd; near=dd<.006; sg[near]=sd[near]; g[ok]=sg
        g=g.reshape(N)
        # inside, far from the skin: fill
        ins=(g<0); lab=ndi.binary_fill_holes(ins); g[lab&(g>=far-1e-6)]=-far
        out[n]=g.astype(np.float16)
    np.savez(f,**out); return out
_C={}
def fld(who):
    if who not in _C: _C[who]={k:v.astype(np.float32) for k,v in compute(who).items()}
    return _C[who]
def sample(g,P,lo=None):
    c=((np.asarray(P)-(LO if lo is None else lo))/H).T; return ndi.map_coordinates(g,c,order=1,mode='nearest')
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def bridge(g,sig,lift=0.):
    """fills hollows: the shape joined with a softened copy of itself"""
    s=ndi.gaussian_filter(g,sig/H if np.isscalar(sig) else [q/H for q in sig]); return np.minimum(g,s+lift)
def hang(g,slope):
    """cloth falling: nothing pulls in under a bulge faster than `slope`"""
    g=g.copy(); s=slope*H if np.isscalar(slope) else None
    for y in range(g.shape[1]-2,-1,-1):
        g[:,y]=np.minimum(g[:,y],g[:,y+1]+(s if s is not None else slope[y]*H))
    return g
if __name__=='__main__':
    import time
    import sys
    for w in sys.argv[1:]: t=time.time(); fld(w); print(w,time.time()-t,N)
