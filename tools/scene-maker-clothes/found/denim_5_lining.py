"""The jacket as a sheet of cloth: its outer side, a plain lining 3 mm behind it wherever one can look in, and the edge between them"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from pv import *; from PIL import Image
g=np.load('t1.npz'); P,T,UV=g['P'],g['T'],g['UV']
def loops(T):
    '''the open edges, each as a ring of points'''
    e=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]]; s=np.sort(e,1); _,i,k=np.unique(s,axis=0,return_index=True,return_counts=True); b=e[i[k==1]]; to={}
    for a,c in b: to.setdefault(int(a),[]).append(int(c))
    out=[]
    while to:
        a=next(iter(to)); r=[a]
        while a in to:
            c=to[a].pop()
            if not to[a]: del to[a]
            if c in r: out.append(r[r.index(c):]); r=r[:r.index(c)+1]
            else: r.append(c)
            a=c
    return out
def sewn(P,r):
    '''the least cloth that closes a ring'''
    n=len(r); Q=P[r]; C=np.zeros((n,n)); K=np.zeros((n,n),int)
    for w in range(2,n):
        for i in range(n-w): j=i+w; k=np.arange(i+1,j); a=np.linalg.norm(np.cross(Q[k]-Q[i],Q[j]-Q[i]),axis=1); v=C[i,k]+C[k,j]+a; m=v.argmin(); C[i,j]=v[m]; K[i,j]=k[m]
    F=[]; st=[(0,n-1)]
    while st:
        i,j=st.pop()
        if j-i<2: continue
        k=K[i,j]; F.append((r[i],r[j],r[k])); st+=[(i,k),(k,j)]   # (turned the other way round than the edge it closes)
    return F,C[0,n-1]/2
R_=loops(T); big=max(len(r) for r in R_); New=[]
for r in R_:
    q=P[r]; 
    if len(r)>=3 and len(r)<big and abs(q.mean(0)[0])<.3: f,a=sewn(P,r); New+=f; print('ring of',len(r),'closed at',q.mean(0).round(2).tolist(),'cm2',round(a*1e4,2))
own={}; [own.setdefault(int(v),(t,c)) for t in range(len(T)) for c,v in enumerate(T[t]) if len(own)<len(P)] if New else None
New=np.array(New); UV=np.concatenate([UV,np.array([[UV[own[int(f[0])]]]*3 for f in New]).reshape(-1,3,2)]); T=np.r_[T,New]; N=vnorm(P,T); n=len(P); TH=.0032
e=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]]; E=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr(); E=((E+E.T)>0).astype(float); dg=np.asarray(E.sum(1)).ravel()[:,None]
# each buttonhole beside the front edge is a deep slit, that stood out of the lining past the edge like a tooth: filled to a shallow one
s=np.sort(e,1); _,i,k=np.unique(s,axis=0,return_index=True,return_counts=True); rim=np.unique(e[i[k==1]]); fr=rim[(P[rim,2]>.05)&(abs(P[rim,0])<.16)]; Q=P.copy(); Nb=N.copy()
d=cKDTree(P[fr]).query(P)[0]; k=soft((.046-d)/.008)*soft((1.31-P[:,1])/.012)*soft((P[:,2]-.04)/.02)
for _ in range(60): Nb=(E@Nb)/dg
Nb/=np.maximum(np.linalg.norm(Nb,axis=1,keepdims=True),1e-9)
for _ in range(3):
    Q=P.copy()
    for _ in range(700): Q=Q+.5*((E@Q)/dg-Q); Q[rim]=P[rim]
    up=np.maximum(((Q-P)*Nb).sum(1)-.0005,0)*k; print('buttonholes filled by at most mm',(up.max()*1000).round(1),'points',int((up>.001).sum())); P=P+Nb*up[:,None]
N=vnorm(P,T)
# the lining is smoother than the outer side: no buttons or seams pressed through it
Ns=N.copy()
for _ in range(25): Ns=(E@Ns)/dg; Ns/=np.maximum(np.linalg.norm(Ns,axis=1,keepdims=True),1e-9)
S=P.copy()
for _ in range(30): S=S+.5*((E@S)/dg-S)
low=np.minimum(((S-P)*Ns).sum(1),0); In=P+Ns*(low-TH)[:,None]
s=np.sort(e,1); _,i,k=np.unique(s,axis=0,return_index=True,return_counts=True); i=i[k==1]; b=e[i]; tri=np.tile(np.arange(len(T)),3)[i]; rimv=np.unique(b)
from scipy.sparse.csgraph import connected_components as cc
l=cc(sp.coo_matrix((np.ones(len(b)),(b[:,0],b[:,1])),(n,n)),False)[1]; q=np.bincount(l[rimv],minlength=n); long_=rimv[q[l[rimv]]>140]; rimv0=rimv; print('long edges',[(int(q[v]),P[rimv[l[rimv]==v]].mean(0).round(2).tolist()) for v in np.unique(l[long_])])
In[rimv]=P[rimv]-Ns[rimv]*TH
long_=long_[np.isin(l[long_],[v for v in np.unique(l[long_]) if q[v]==q[l[long_]].max() or abs(P[rimv[l[rimv]==v]].mean(0)[0])>.3])]; d=cKDTree(P[long_]).query(P)[0]; keep=(d<.075)[T].all(1); T2=T[keep]
# its picture: a plain piece of the model's own back, laid on without a seam or button
im=np.asarray(Image.open('im0.jpg').convert('RGB')).astype(float); z=np.load('outer0.npz'); x=z['x']; c0=z['P'][z['T'][x]].mean(1); f0=fnorm(z['P'],z['T'][x]); U0=z['UV'][x]; m=(f0[:,2]<-.9)&(abs(c0[:,0])<.12)&(c0[:,1]>.30)&(c0[:,1]<.60); q0=z['P'][z['T'][x][m]].reshape(-1,3); u0=U0[m].reshape(-1,2); 
A=np.c_[q0[:,:2],np.ones(len(q0))]; rng=np.random.default_rng(0); bestn=0
for _ in range(300):
    w=rng.integers(len(q0)//3)*3; near=np.argsort(((q0-q0[w])**2).sum(1))[:60]; M1=np.linalg.lstsq(A[near],u0[near],rcond=None)[0]; good=np.abs(A@M1-u0).max(1)<.004
    if good.sum()>bestn: bestn,gd=good.sum(),good
M=np.linalg.lstsq(A[gd],u0[gd],rcond=None)[0]; bx=q0[gd]; print('back patch',m.sum(),'on one chart',bestn,'of',len(q0),np.quantile(bx[:,:2],[.02,.98],0).round(2).tolist(),'worst',np.abs(A[gd]@M-u0[gd]).max().round(4))
ang=np.arctan2(In[:,0],In[:,2]-.03)*.15; fold=lambda v,a,b:a+np.abs(((v/.47)%(2*(b-a)))-(b-a)); ui=np.c_[fold(ang,-.12,-.03),fold(In[:,1],.38,.56),np.ones(n)]@M
corner=lambda t,v:UV[t,np.argmax(T[t]==v[:,None],1)]; ok=np.isin(b,np.unique(T2)).all(1); b,tri=b[ok],tri[ok]; a_,b_=b.T; ua,ub=corner(tri,a_),corner(tri,b_)
F=np.r_[T,T2[:,::-1]+n,np.c_[b_,a_,a_+n],np.c_[b_,a_+n,b_+n]]; UF=np.concatenate([UV,ui[T2[:,::-1]],np.stack([ub,ua,ua],1),np.stack([ub,ua,ub],1)]); side=np.r_[np.ones(len(T),bool),np.zeros(len(T2),bool),np.ones(2*len(b),bool)]
V=np.r_[P,In]; u,F=np.unique(F,return_inverse=True); F=F.reshape(-1,3); V=V[u]; np.savez('jsheet.npz',P=V,T=F,UV=UF,side=side); print(len(F),'lining',len(T2))
B=body('her'); d,_,_=Solid((B.allV,B.allT)).at(V); print('least gap mm',(d.min()*1000).round(1)); write('sh.glb',[dict(P=B.allV,T=B.allT,C=(.62,.45,.36)),hi(V,F,UF)],[open('small.jpg','rb').read()])
