"""Two and a half million triangles down to about one million: body (corset and belt), cape, legs, gloves"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
import numpy as np; from garment import simplify
z=np.load('raw.npz'); P,T,U,I,part=[z[k] for k in('P','T','U','I','part')]
Pr=np.zeros((len(U),3)); Pr[I.ravel()]=P[T.ravel()]
out={}
for name,ids,want in(('body',[1],320000),('cape',[2],260000),('legs',[3,4],320000),('gloves',[0,5],120000)):
    f=I[np.isin(part,ids)]; u,i=np.unique(f,return_inverse=True); i=i.reshape(-1,3); p,uv=Pr[u],U[u]; n=np.zeros_like(p); w,inv=np.unique(np.round(p,6),axis=0,return_inverse=True); inv=inv.ravel(); t=inv[i]; fn=np.cross(w[t[:,1]]-w[t[:,0]],w[t[:,2]]-w[t[:,0]]); nn=np.zeros_like(w); [np.add.at(nn,t[:,c],fn) for c in range(3)]; nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-12)
    r,=simplify(p,uv,i,nn[inv],np.zeros(len(p),bool),[want],wn=.004,wuv=.01); t=inv[r]; ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]); r,t=r[ok],t[ok]; v,tt=np.unique(t,return_inverse=True); out[name+'_P']=w[v]; out[name+'_T']=tt.reshape(-1,3); out[name+'_UV']=uv[r]; print(name,len(f),'->',len(r),w[v].min(0).round(3),w[v].max(0).round(3))
np.savez('parts.npz',**out)
