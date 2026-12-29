import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]; import time; os.environ.setdefault('CLOTHES_CACHE','/tmp/cl')
import numpy as np; from scipy.interpolate import PchipInterpolator as PC; from scipy.spatial import cKDTree; import scipy.sparse as sp
from body import *; from wglb import write; from rays import Rays
soft=lambda v:(lambda k:k*k*(3-2*k))(np.clip(v,0,1))
def fnorm(P,T): f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); return f/np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-15)
def vnorm(P,T):
    f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P); [np.add.at(N,T[:,c],f) for c in range(3)]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-15)
class Solid:
    """how far outside a closed-ish surface a point is, by its nearest places, densely sampled"""
    def __init__(s,*ms,step=.004):
        rng=np.random.default_rng(1); Q=[];M=[]
        for P,T in ms:
            N=vnorm(P,T); a=np.linalg.norm(np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]),axis=1)/2; n=np.maximum(1,np.ceil(a/step**2)).astype(int); i=np.repeat(np.arange(len(T)),n); r=rng.random((len(i),2)); m=r.sum(1)>1; r[m]=1-r[m]; w=np.c_[1-r.sum(1),r]; Q.append((P[T[i]]*w[...,None]).sum(1)); q=(N[T[i]]*w[...,None]).sum(1); M.append(q/np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-9))
        s.Q,s.M=np.concatenate(Q),np.concatenate(M); s.t=cKDTree(s.Q)
    def at(s,p,k=6):
        d,i=s.t.query(p,k=k,workers=-1); v=p[:,None]-s.Q[i]; h=(v*s.M[i]).sum(2); w=1/(d+.002)**2; w/=w.sum(1,keepdims=True); n=(s.M[i]*w[...,None]).sum(1); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); return (h*w).sum(1),n,d[:,0]
def settle(P,T,S,gap,rounds=14,wide=.03,tight=None):
    """moves the whole garment, both its sides together, out of the body: what is needed is found on it all, spread softly to what lies beside it, and goes for all alike"""
    rng=np.random.default_rng(2); 
    for r in range(rounds):
        need=np.zeros(len(P)); n=np.zeros_like(P)
        for S_,g_ in (S if isinstance(S,list) else [(S,gap)]): d,n_,far=S_.at(P); e=np.where(far<.06,np.maximum(0,g_-d),0); m_=(e>need)|(np.abs(n).sum(1)==0); n[m_]=n_[m_]; need=np.maximum(need,e)
        worst=need.max()
        if worst<2e-4: break
        i=np.where(need>0)[0]; c=np.floor(P[i]/.004).astype(int); _,f=np.unique(c@[1,10007,100160063],return_inverse=True); f=f.ravel(); m=f.max()+1; top=np.zeros(m); np.maximum.at(top,f,need[i]); cnt=np.bincount(f,minlength=m)[:,None]; ce=np.stack([np.bincount(f,P[i][:,k],m) for k in range(3)],1)/cnt; nn=np.stack([np.bincount(f,n[i][:,k],m) for k in range(3)],1); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
        # at every place: the most that is needed near it, falling off softly
        d2,j=cKDTree(ce).query(P,k=min(24,m),distance_upper_bound=wide,workers=-1); ok=j<m; j=np.where(ok,j,0); fall=np.where(ok,(1-np.minimum(d2/wide,1)**2)**2,0); same=np.maximum(0,(nn[j]*n[:,None]).sum(2)); a=top[j]*fall*same; mv=a.max(1); w=fall*same+1e-9; dr=(nn[j]*w[...,None]).sum(1); dr/=np.maximum(np.linalg.norm(dr,axis=1,keepdims=True),1e-9); P=P+dr*(mv*.8)[:,None]
    print('  settled',r,'left mm',round(worst*1000,2)); return P
def together(P0,T,P,most=.012,rounds=6):
    """both sides of the cloth go the same way: the outer takes the move of the inner behind it, so that neither comes through the other"""
    D=P-P0; N=vnorm(P0,T); f=fnorm(P0,T); R=Rays((P0,T)); t,d,u,v=R.run(P0-N*2e-5,-N); ok=(t>=0)&(d<most); ok[ok]&=(f[t[ok]]*N[ok]).sum(1)<-.4
    q=np.stack([1-u-v,u,v],1); other=np.zeros_like(D); other[ok]=(D[T[t[ok]]]*q[ok][...,None]).sum(1); bigger=ok&(np.linalg.norm(other,axis=1)>np.linalg.norm(D,axis=1)); E=D.copy(); E[bigger]=other[bigger]
    n=len(P); e=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]]; A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr(); A=A+A.T; k=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]
    pair=np.where(ok)[0]
    for _ in range(rounds):
        E=.4*E+.6*(A@E)/k; o=(E[T[t[pair]]]*q[pair][...,None]).sum(1); E[pair]=.5*(E[pair]+o)
    return P0+E
