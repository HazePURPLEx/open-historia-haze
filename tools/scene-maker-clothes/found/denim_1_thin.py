"""The two bodies of the model (jacket with shirt, skirt) down to some 700000 triangles; after rogue_1_read.py"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from pv import *; from garment import simplify; from PIL import Image
z=np.load('raw.npz'); P,T,U,I,part=[z[k] for k in('P','T','U','I','part')]; Pr=np.zeros((len(U),3)); Pr[I.ravel()]=P[T.ravel()]; out={}
for name,ids,want in(('jacket',[0],420000),('skirt',[1],300000)):
    f=I[np.isin(part,ids)]; u,i=np.unique(f,return_inverse=True); i=i.reshape(-1,3); p,uv=Pr[u],U[u]; w,inv=np.unique(np.round(p,6),axis=0,return_inverse=True); inv=inv.ravel(); t=inv[i]; nn=vnorm(w,t)
    r,=simplify(p,uv,i,nn[inv],np.zeros(len(p),bool),[want],wn=.004,wuv=.01); t=inv[r]; ok=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]); r,t=r[ok],t[ok]; v,tt=np.unique(t,return_inverse=True); out[name+'_P']=w[v]; out[name+'_T']=tt.reshape(-1,3); out[name+'_UV']=uv[r]; print(name,len(f),'->',len(r))
np.savez('parts.npz',**out)
