"""Distances to the body's parts on a grid, and the operations that turn a body into the shape cloth takes over it."""
from body import *
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
import numba as nb
H=.006
LO=np.array([-.66,-.03,-.24]); HI=np.array([.66,1.9,.36]); N=np.ceil((HI-LO)/H).astype(int)+1
def normals(V,F_):
    n=np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]]); o=np.zeros_like(V)
    for i in range(3): np.add.at(o,F_[:,i],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
def cloud(V=None,who=None):
    """points all over the skin and the underwear about 3 mm apart, with outward directions"""
    B=body(who); V,T3=B.allV,B.allT; T3=T3[(T3[:,0]!=T3[:,2])&(T3[:,0]!=T3[:,1])&(T3[:,1]!=T3[:,2])]; Nn=normals(V,T3); a,b,c=V[T3[:,0]],V[T3[:,1]],V[T3[:,2]]
    L=np.maximum(np.maximum(np.linalg.norm(b-a,axis=1),np.linalg.norm(c-a,axis=1)),np.linalg.norm(c-b,axis=1)); k=np.clip(np.ceil(L/.0032).astype(int),1,14)
    P=[];Q=[]
    for n in np.unique(k):
        m=k==n; i,j=np.meshgrid(np.arange(n+1),np.arange(n+1)); ok=i+j<=n; u=(i[ok]/n)[None,:,None]; v=(j[ok]/n)[None,:,None]
        P.append((a[m][:,None]*(1-u-v)+b[m][:,None]*u+c[m][:,None]*v).reshape(-1,3)); Q.append((Nn[T3[m,0]][:,None]*(1-u-v)+Nn[T3[m,1]][:,None]*u+Nn[T3[m,2]][:,None]*v).reshape(-1,3))
    P=np.concatenate(P);Q=np.concatenate(Q); l=np.linalg.norm(Q,axis=1); k=l>.05; return P[k],Q[k]/l[k][:,None]
def axes(): return [LO[i]+H*np.arange(N[i]) for i in range(3)]
def grid_points(): return np.stack(np.meshgrid(*axes(),indexing='ij'),-1).reshape(-1,3)
def compute(who):
    f=CACHE+f'fields_{who}.npz'
    if os.path.exists(f): d=np.load(f); return {k:d[k] for k in d.files}
    P,Q=cloud(who=who); G_=grid_points().astype(np.float32); far=.09; NC=(N+3)//4; GC=np.stack(np.meshgrid(*[LO[i]+H*(4*np.arange(NC[i])+1.5) for i in range(3)],indexing='ij'),-1).reshape(-1,3)
    dc,_=cKDTree(P[::23]).query(GC,distance_upper_bound=far+.05,workers=2); near_=np.repeat(np.repeat(np.repeat(np.isfinite(dc).reshape(NC),4,0),4,1),4,2)[:N[0],:N[1],:N[2]].reshape(-1); ok=np.where(near_)[0]
    d,i=cKDTree(P).query(G_[ok],distance_upper_bound=far,workers=2,k=4); k=np.isfinite(d[:,0]); ok=ok[k]; i=np.minimum(i[k],len(P)-1); d=d[k]; q=G_[ok][:,None]-P[i]; sd=(q*Q[i]).sum(2); w=np.where(np.isfinite(d),1/(d+.001),0); m=(sd*w).sum(1)/w.sum(1); g=np.full(len(G_),far,np.float32); sg=np.where(m<0,-1,1)*d[:,0]; nr=d[:,0]<.006; sg[nr]=np.clip(m[nr],-.006,.006); g[ok]=sg; g=g.reshape(N)
    lab=ndi.binary_fill_holes(g<0); g[lab&(g>=far-1e-6)]=-far; out={'all':g.astype(np.float16)}; np.savez(f,**out); return out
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
