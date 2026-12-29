"""Tells the jacket from the printed shirt (one piece of cloth in the model): spreads from what is surely white and surely denim, and stops at the crease between them"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from pv import *; from PIL import Image; from scipy.sparse.csgraph import connected_components as cc; from make import open_to
z=np.load('parts.npz'); P,T,UV=z['jacket_P'],z['jacket_T'],z['jacket_UV']; im=np.asarray(Image.open('im0.jpg').convert('RGB')).astype(int); n=im.shape[0]; c=P[T].mean(1); N=fnorm(P,T)
W=np.array([[1/3]*3,[.7,.15,.15],[.15,.7,.15],[.15,.15,.7]]); q=np.einsum('kj,fjc->fkc',W,UV); col=im[np.clip((q[...,1]*n).astype(int),0,n-1),np.clip((q[...,0]*n).astype(int),0,n-1)]; col=np.median(col,1)
e=np.sort(np.r_[T[:,:2],T[:,1:],T[:,[2,0]]],1); f=np.tile(np.arange(len(T)),3); o=np.lexsort((e[:,1],e[:,0])); e,f=e[o],f[o]; k=np.where((e[1:]==e[:-1]).all(1))[0]; a,b=f[k],f[k+1]
def comp(m): g=m[a]&m[b]; return cc(sp.coo_matrix((np.ones(g.sum()),(a[g],b[g])),(len(T),)*2),False)[1]
def info(m,t):
    l=comp(m); u,q=np.unique(l[m],return_counts=True); o=np.argsort(-q)[:6]; print(t,[(int(q[i]),c[l==u[i]].min(0).round(2).tolist(),c[l==u[i]].max(0).round(2).tolist()) for i in o])
from scipy.sparse.linalg import cg
op=open_to(P,T,[],28)
white=(col.min(1)>150)&(col.max(1)-col.min(1)<34); l=comp(white); q=np.bincount(l[white],minlength=len(T)); sh=white&(q[l]>1000)
blue=(col[:,2]-col[:,0]>8)&(col.max(1)<130); ja=blue&~((abs(c[:,0])<.27)&(c[:,2]>-.02)&(N[:,2]>-.2)&(c[:,1]<.88))
# the shirt's own hem ring and what of it is inside the jacket: below the jacket's hem all is shirt
hem=c[:,1]<.075; sh|=(c[:,1]<.03); ja&=~sh
cv=((c[b]-c[a])*N[a]).sum(1)/np.maximum(np.linalg.norm(c[b]-c[a],axis=1),1e-9); cosd=(N[a]*N[b]).sum(1); w=np.exp(-np.where(cv>0,1-cosd,0)*9)*np.exp(-np.abs(col[a]-col[b]).sum(1)/160)+1e-5
m=len(T); A=sp.coo_matrix((w,(a,b)),(m,m)).tocsr(); A=A+A.T; d=np.asarray(A.sum(1)).ravel(); fix=sh|ja; x0=np.where(sh,1.,0.); fr=np.where(~fix)[0]; Lp=sp.diags(d[fr]+1e-9)-A[fr][:,fr]; rhs=A[fr][:,np.where(fix)[0]]@x0[fix]; s,i_=cg(Lp,rhs,rtol=1e-5,maxiter=3000,M=sp.diags(1/(d[fr]+1e-9))); x=x0.copy(); x[fr]=s; print('cg',i_,'free',len(fr)); shirt=x>.5
l=comp(shirt); q=np.bincount(l[shirt],minlength=m); shirt&=q[l]>1500; l=comp(~shirt); q=np.bincount(l[~shirt],minlength=m); shirt|=(~shirt)&(q[l]<3000)
np.savez('lab2.npz',shirt=shirt,op=op,col=col); info(shirt,'shirt'); info(~shirt,'jacket')
