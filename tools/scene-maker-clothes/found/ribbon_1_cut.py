"""One welded model: the band of skin at the waist goes, which leaves the top and the skirt; both down to some 300000 triangles"""
import sys,os; F='/home/user/open-historia-haze/tools/scene-maker-clothes/found'; sys.path[:0]=[F,F+'/..']
import numpy as np, scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc; from garment import simplify; from PIL import Image
z=np.load('raw.npz'); P,T,U,I=[z[k] for k in('P','T','U','I')]; im=np.asarray(Image.open('im0.jpg').convert('RGB')).astype(int); n=im.shape[0]; uc=U[I].mean(1); col=im[np.clip((uc[:,1]*n).astype(int),0,n-1),np.clip((uc[:,0]*n).astype(int),0,n-1)]
c=P[T].mean(1); near=(c[:,1]>-.22)&(c[:,1]<.06); skin=near&(col[:,0]-col[:,2]>22)&(col[:,0]>90)
A=sp.coo_matrix((np.ones(T.size),(T.ravel(),np.repeat(np.arange(len(T)),3))),(len(P),len(T))).tocsr(); deg=np.maximum(np.asarray(A.sum(1)).ravel(),1); x=np.where(near,np.clip((col[:,0]-col[:,2])/22.,0,1),0)
for _ in range(14): x=(A@x)/deg; x=x[T].mean(1)
skin=near&(x>.27); print('skin',skin.sum(),c[skin].min(0).round(3),c[skin].max(0).round(3))
lab=np.where(c[:,1]>.06,1.,np.where(c[:,1]<-.22,0.,(col.max(1)>75)*1.))   # (the skirt is black, the top white)
for _ in range(4): lab=((A@lab)/deg)[T].mean(1)
lab=lab>.5
def parts(m): f=T[m]; e=np.r_[f[:,:2],f[:,1:]]; l=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2),False)[1]; return l
keep={}
for name,m in(('top',lab&~skin),('skirt',~lab&~skin)):
    l=parts(m)[T[:,0]]; u,k=np.unique(l[m],return_counts=True); o=np.argsort(-k)[:5]; print(name,[(int(k[i]),c[(l==u[i])&m].min(0).round(3).tolist(),c[(l==u[i])&m].max(0).round(3).tolist()) for i in o]); keep[name]=(l==u[o[0]])&m
if len(sys.argv)>1:
    out={}; Pr=np.zeros((len(U),3)); Pr[I.ravel()]=P[T.ravel()]
    for name,want in(('top',340000),('skirt',300000)):
        f=I[keep[name]]; uu,j=np.unique(f,return_inverse=True); j=j.reshape(-1,3); p,uv=Pr[uu],U[uu]; w,inv=np.unique(np.round(p,6),axis=0,return_inverse=True); inv=inv.ravel(); t=inv[j]; fn=np.cross(w[t[:,1]]-w[t[:,0]],w[t[:,2]]-w[t[:,0]]); nn=np.zeros_like(w); [np.add.at(nn,t[:,q],fn) for q in range(3)]; nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-12)
        r,=simplify(p,uv,j,nn[inv],np.zeros(len(p),bool),[want],wn=.004,wuv=.01); t=inv[r]; ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]); r,t=r[ok],t[ok]; v,tt=np.unique(t,return_inverse=True); out[name+'_P']=w[v]; out[name+'_T']=tt.reshape(-1,3); out[name+'_UV']=uv[r]; print(name,len(f),'->',len(r),w[v].min(0).round(3),w[v].max(0).round(3),flush=True)
    np.savez('parts.npz',**out)
