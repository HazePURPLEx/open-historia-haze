"""the outer side of the jacket alone, with its edges drawn smooth; the inner side is made anew behind it (sheet)"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from pv import *; from scipy.sparse.csgraph import connected_components as cc; from make import even_mask,open_to
z=np.load('parts.npz'); L=np.load('lab2.npz'); P,T,UV=z['jacket_P'],z['jacket_T'],z['jacket_UV']; m=~L['shirt']; T=T[m]; UV=UV[m]; op=L['op'][m]; u,T=np.unique(T,return_inverse=True); T=T.reshape(-1,3); P=P[u]; c=P[T].mean(1); N=fnorm(P,T)
print('sleeve middles'); 
for s in(1,-1):
    A0=[]
    for x in(.4,.5,.6,.7,.8): q=P[(abs(P[:,0]*s-x)<.02)]; A0.append((x,(q[:,1].min()+q[:,1].max())/2,(q[:,2].min()+q[:,2].max())/2)); 
    print(s,np.round(A0,3).tolist())
# direction outwards: from the middle of the trunk, or of the sleeve
A=np.array([.36,.70,-.05]); 
def outw(c):
    s=np.sign(c[:,0]); q=c*np.c_[s,np.ones((len(c),2))]; pts=np.array([[.30,.66,-.06],[.45,.56,-.05],[.65,.42,-.03],[.95,.17,0]]) ; best=np.full(len(c),9.); r=np.zeros_like(c)
    for a,b in zip(pts[:-1],pts[1:]): t=np.clip(((q-a)@(b-a))/((b-a)@(b-a)),0,1); v=q-(a+t[:,None]*(b-a)); d=np.linalg.norm(v,axis=1); k=d<best; best[k]=d[k]; r[k]=v[k]
    r*=np.c_[s,np.ones((len(c),2))]; arm=soft((q[:,0]-.365+np.clip(q[:,1]-.45,0,.35)*.2)/.03)[:,None]; tr=np.c_[c[:,0]*.75,np.maximum(0,c[:,1]-.62)*1.2,c[:,2]-.02]; r/=np.linalg.norm(r,axis=1,keepdims=True); tr/=np.linalg.norm(tr,axis=1,keepdims=True); r=r*arm+tr*(1-arm); return r/np.linalg.norm(r,axis=1,keepdims=True)
o=(N*outw(c)).sum(1); collar=c[:,1]>.80
x=np.where(collar,(op>.18)*1.,((o>-.15)&(op>np.where(c[:,2]>0,.0,.10)))*1.); x=even_mask(len(P),T,x,8)>.5
def comp(m): f=T[m]; e=np.r_[f[:,:2],f[:,1:]]; return cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2),False)[1][T[:,0]]
def big(m,least): l=comp(m); q=np.bincount(l[m],minlength=len(P)); return m&(q[l]>=least)
x=big(x,20000); x=~big(~x,2500); np.savez('outer0.npz',P=P,T=T,UV=UV,x=x); print(x.sum(),len(x))
write('s.glb',[dict(P=P,T=T[x],C=(.2,.35,.7)),dict(P=P,T=T[x][:,::-1],C=(.9,.3,.1))])
