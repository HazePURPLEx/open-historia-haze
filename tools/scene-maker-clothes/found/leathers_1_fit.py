"""Riding leathers, open in front and behind, height by height on to our legs; and jeans in the openings, in the shape of the game's own leggings. After rogue_1_read.py model.glb"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from pv import *; import garment as G; from make import sees, compact, pic; from PIL import Image
B=body('her'); V=B.allV; z=np.load('raw.npz'); P,T,UV=z['P'],z['T'],z['U'][z['I']]; bodyS=Solid((V,B.allT)); ok=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]); T,UV=T[ok],UV[ok]
# the jeans: the leggings from below the knee up: the leathers are slit along the inside of the leg too
g=G.load(G.PEOPLE+'her.leggings.bin'); jP=g['pos'].astype(float); jT=g['V'][:,0][g['I']].reshape(-1,3).astype(int); jT=jT[(jP[jT][...,1].min(1)>.36)]; jP,jT,_=compact(jP,jT); n=vnorm(jP,jT); jP=jP+n*.0010; jS=Solid((jP,jT),step=.003); print('jeans',len(jT),jP.min(0).round(3),jP.max(0).round(3))
S_=.555; y=PC([-.955,-.156,.43,.95],[.024,.500,.776,1.074])(P[:,1]); sg=np.where(P[:,0]>=0,1.,-1.); q=np.c_[P[:,0]*S_,y,P[:,2]*S_]
def mid(v,ys): return np.array([[(lambda s:(s[:,k].min()+s[:,k].max())/2)(v[(abs(v[:,1]-h)<.012)&(v[:,0]>.004)&(v[:,0]<.24)]) for k in(0,2)] for h in ys])
yb=np.array([.10,.2,.3,.42,.52,.62,.72,.78,.86,.93,1.0,1.05]); mb,mg=mid(V,yb),mid(q,yb); print(np.c_[yb,mb,mg].round(3)); d=mb-mg; d[:2,1]=d[2,1]; d[yb>.77,0]=0; fx,fz=PC(yb,d[:,0]),PC(yb,d[:,1]); yy=np.clip(y,yb[0],yb[-1]); q[:,0]+=sg*fx(yy)*soft((.80-y)/.10); q[:,2]+=fz(yy)
X=settle(q,T,[(bodyS,.0055),(jS,.0045)],.0055)
def even(A,C,H=.006,wide=1.3):
    from scipy.ndimage import gaussian_filter as gauss, map_coordinates as read
    lo=A.min(0)-10*H; g=(A-lo)/H; n=np.ceil(g.max(0)).astype(int)+11; i=np.ravel_multi_index(np.round(g).astype(int).T,n); w=gauss(np.bincount(i,minlength=n.prod()).reshape(n).astype(float),wide)
    return A+np.stack([read(gauss(np.bincount(i,(C-A)[:,k],n.prod()).reshape(n),wide)/np.maximum(w,1e-9),g.T,order=1) for k in range(3)],1)
for k in range(12):   # (nor through the middle of a face)
    q_=np.r_[X[T].mean(1),(X[T]+X[T[:,[1,2,0]]]).reshape(-1,3)/2]; v=np.r_[T,np.c_[T.reshape(-1),T[:,[1,2,0]].reshape(-1),T.reshape(-1)]]; g_=np.zeros(len(q_)); n_=np.zeros_like(q_)
    for S0,gap in((bodyS,.0040),(jS,.0030)): d_,m_,far=S0.at(q_); e=np.where(far<.05,np.maximum(0,gap-d_),0); w=e>g_; g_[w]=e[w]; n_[w]=m_[w]
    if k%4==0: print('faces short by mm',(g_.max()*1000).round(2),(g_>0).sum())
    if g_.max()<2e-4: break
    need=np.zeros(len(X)); dr=np.zeros_like(X)
    for a in range(3): np.maximum.at(need,v[:,a],g_); np.add.at(dr,v[:,a],n_*g_[:,None])
    dr/=np.maximum(np.linalg.norm(dr,axis=1,keepdims=True),1e-9); X=even(X,X+dr*need[:,None]*1.3)
np.savez('l1.npz',P=X,T=T,UV=UV,jP=jP,jT=jT)
write('v.glb',[dict(P=B.V,T=B.T,C=(.62,.45,.36)),hi(X,T,UV),dict(P=jP,T=jT,C=(.05,.07,.12))],[open('small.jpg','rb').read()])
