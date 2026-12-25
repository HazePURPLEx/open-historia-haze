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
def dots(V,T3,Nn):
    """points all over some triangles about 3 mm apart, with outward directions"""
    T3=T3[(T3[:,0]!=T3[:,2])&(T3[:,0]!=T3[:,1])&(T3[:,1]!=T3[:,2])]; a,b,c=V[T3[:,0]],V[T3[:,1]],V[T3[:,2]]
    L=np.maximum(np.maximum(np.linalg.norm(b-a,axis=1),np.linalg.norm(c-a,axis=1)),np.linalg.norm(c-b,axis=1)); k=np.clip(np.ceil(L/.0032).astype(int),1,40)
    P=[];Q=[]
    for n in np.unique(k):
        m=k==n; i,j=np.meshgrid(np.arange(n+1),np.arange(n+1)); ok=i+j<=n; u=(i[ok]/n)[None,:,None]; v=(j[ok]/n)[None,:,None]
        P.append((a[m][:,None]*(1-u-v)+b[m][:,None]*u+c[m][:,None]*v).reshape(-1,3)); Q.append((Nn[T3[m,0]][:,None]*(1-u-v)+Nn[T3[m,1]][:,None]*u+Nn[T3[m,2]][:,None]*v).reshape(-1,3))
    P=np.concatenate(P);Q=np.concatenate(Q); l=np.linalg.norm(Q,axis=1); k=l>.05; return P[k],Q[k]/l[k][:,None]
def cloud(who):
    """the skin and the underwear as dots, which of them are on an arm, and the discs where the arms join the trunk: middle, way out along the arm, dots"""
    from cloth import loops
    B=body(who); V,T=B.allV,B.allT; N_=normals(V,T); arm=B.W[:,[i for i,b in enumerate(B.BONES) if b.startswith(('upperarm','lowerarm','wrist','finger'))]].sum(1); arm=np.r_[arm,np.zeros(len(B.uV))]; on=arm[T].mean(1)>.5; x=V[T].mean(1)[:,0]
    P,Q=dots(V,T[~on],N_); Pa,Qa=dots(V,T[on],N_); discs=[]
    for s,k in((1,'L'),(-1,'R')):
        t=T[on&(x*s>0)]; l=max(loops(t),key=lambda l:len(l)*(V[l,1].mean()>bone_ht(who,'spine02')[0][1]-.1)*(abs(V[l,0].mean())<abs(bone_ht(who,'lowerarm01.'+k)[0][0]))); q=V[l]; c=q.mean(0); d=bone_ht(who,'lowerarm01.'+k)[0]-bone_ht(who,'upperarm01.'+k)[0]; u=np.linalg.svd(q-c)[2][2]; u=u*np.sign(u@d)
        q=np.concatenate([q+(np.roll(q,-1,0)-q)*w for w in np.linspace(0,1,5)[:-1]]); w=np.linspace(0,1,24)[1:-1]; discs.append((c,u,(c+(q-c)*w[:,None,None]).reshape(-1,3),np.linalg.norm(q-c,axis=1).max()))
    return P,Q,Pa,Qa,discs
def axes(): return [LO[i]+H*np.arange(N[i]) for i in range(3)]
def grid_points(): return np.stack(np.meshgrid(*axes(),indexing='ij'),-1).reshape(-1,3)
def near(P,far,k=1):
    """how far each place of the grid is from the nearest of these dots, and which (far: none near)"""
    G_=grid_points().astype(np.float32); NC=(N+3)//4; GC=np.stack(np.meshgrid(*[LO[i]+H*(4*np.arange(NC[i])+1.5) for i in range(3)],indexing='ij'),-1).reshape(-1,3)
    dc,_=cKDTree(P[::23]).query(GC,distance_upper_bound=far+.05,workers=2); ok=np.where(np.repeat(np.repeat(np.repeat(np.isfinite(dc).reshape(NC),4,0),4,1),4,2)[:N[0],:N[1],:N[2]].reshape(-1))[0]
    d,i=cKDTree(P).query(G_[ok],distance_upper_bound=far,workers=2,k=k); return ok,d.reshape(len(ok),k),i.reshape(len(ok),k),G_
def compute(who,far=.09):
    f=CACHE+f'fields_{who}.npz'
    if os.path.exists(f): d=np.load(f); return {k:d[k] for k in d.files}
    P,Q,Pa,Qa,discs=cloud(who); A=np.r_[P,Pa]; M=np.r_[Q,Qa]; ok,d,i,G_=near(A,far,4); k=np.isfinite(d[:,0]); ok,d,i=ok[k],d[k],np.minimum(i[k],len(A)-1); q=G_[ok][:,None]-A[i]; sd=(q*M[i]).sum(2); w=np.where(np.isfinite(d),1/(d+.001),0); m=(sd*w).sum(1)/w.sum(1)
    g=np.full(len(G_),far,np.float32); sg=np.where(m<0,-1,1)*d[:,0]; nr=d[:,0]<.006; sg[nr]=np.clip(m[nr],-.006,.006); g[ok]=sg; g=g.reshape(N); lab=ndi.binary_fill_holes(g<0); g[lab&(g>=far-1e-6)]=-far; out={'all':g.astype(np.float16)}; inn=(g<0).reshape(-1); al=g.reshape(-1); own=np.zeros(len(G_),bool); own[ok]=i[:,0]>=len(P)
    armin=np.zeros(len(G_),np.int8)
    for n,(c,u,D,r) in enumerate(discs): m=(G_-c.astype(np.float32))@u.astype(np.float32)>0; m&=(G_[:,0]*c[0]>0)&inn; armin[m&(own|(np.linalg.norm(G_-c.astype(np.float32),axis=1)<r))]=n+1
    for n,X,ins in(('trunk',np.r_[P,discs[0][2],discs[1][2]],inn&(armin==0)),('sleeveL',np.r_[Pa[Pa[:,0]>0],discs[0][2]],armin==1),('sleeveR',np.r_[Pa[Pa[:,0]<0],discs[1][2]],armin==2)):
        ok,d,_,_=near(X,far); e=np.full(len(G_),far,np.float32); e[ok]=np.minimum(d[:,0],far); e=np.where(ins,-e,e); same=np.abs(np.abs(al)-e*np.where(ins,-1,1))<.0012; e=np.where(same&(ins==inn),al,e); l_,c_=ndi.label((e<0).reshape(N)); big=np.bincount(l_.ravel())[1:].argmax()+1; e=np.where((e<0)&(l_.ravel()!=big),.02,e); out[n]=e.reshape(N).astype(np.float16)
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
