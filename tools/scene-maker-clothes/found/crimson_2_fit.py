import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from fitv import *
t0=time.time(); B=body('her'); V=B.allV; z=np.load('raw.npz'); P,T,U,I,top=z['P'],z['T'],z['U'],z['I'],z['top']; J=lambda b:B.heads[B.BONES.index(b)]
bodyS=Solid((B.allV,B.allT))
# --- jeans
use=np.unique(T[~top]); mp=np.full(len(P),-1); mp[use]=np.arange(len(use)); q=P[use].copy(); tj=mp[T[~top]]; S_=.79; q=q*S_; q[:,1]+=1.018-.329*S_
sg=np.where(q[:,0]>=0,1.,-1.); ys=np.array([0,.084,.2,.3,.42,.513,.62,.72,.80,.90,1.02])
def mid(v,ys,lo=.02,hi=.24): return np.array([[(lambda s:(s[:,0].min()+s[:,0].max())/2)(v[(abs(v[:,1]-y)<.012)&(v[:,0]>lo)&(v[:,0]<hi+.1)]),(lambda s:(s[:,2].min()+s[:,2].max())/2)(v[(abs(v[:,1]-y)<.012)&(v[:,0]>lo)&(v[:,0]<hi+.1)])] for y in ys])
yb=np.array([.10,.2,.3,.42,.52,.62,.72,.80,.88,.95,1.01]); mb=mid(V,yb,.004); mg=mid(q,yb,.004); print(np.c_[yb,mb,mg].round(3))
d=mb-mg; d[:3,1]=np.array([.012,.012,.012]); d[yb>.79,0]=0   # (the flare hangs over the foot)
d[:,0]=np.where(yb<.79,d[:,0],0); fx,fz=PC(yb,d[:,0]),PC(yb,d[:,1]); y=np.clip(q[:,1],yb[0],yb[-1]); q[:,0]+=sg*fx(y)*soft((.83-q[:,1])/.10); q[:,2]+=fz(y)
np.savez('j0.npz',P=q,T=tj); q=settle(q,tj,bodyS,.0035); np.savez('jeans.npz',P=q,T=tj,use=use)
print('jeans',round(time.time()-t0,1))
# --- top
use=np.unique(T[top]); mp[:]=-1; mp[use]=np.arange(len(use)); q0=P[use].copy(); tt=mp[T[top]]; S_=.80; base=q0*S_+[0,1.10-.57*S_,0]
# forward of the body: its middle at the waist
yb=np.array([.98,1.04,1.10,1.16,1.22,1.28,1.34]); mb=mid(V,yb,.004,.02); mg=mid(base,yb,.004,.02); print(np.c_[yb,mb[:,1],mg[:,1]].round(3)); fz=PC(yb,ndi_:=np.convolve(np.r_[(mb-mg)[0,1],(mb-mg)[:,1],(mb-mg)[-1,1]],[.25,.5,.25],'valid')); base[:,2]+=fz(np.clip(base[:,1],yb[0],yb[-1]))
out=base.copy()
for s,qn in((1,'L'),(-1,'R')):
    A0=np.array([.23,.815,-.022]); A1=np.array([.60,.385,-.0]); ax=A1-A0; ln=np.linalg.norm(ax); ax/=ln; r=q0*[s,1,1]; t=((r-A0)@ax)*S_; off=(r-A0)*S_-t[:,None]*ax
    # our arm as a smooth line
    a=[J('upperarm01.L'),J('upperarm02.L'),J('lowerarm01.L'),J('lowerarm02.L'),J('wrist.L')]; pts=np.array(a); st=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; start=.050
    fine=np.linspace(-.2,.75,400); line=np.stack([np.interp(fine,st,pts[:,k]) for k in range(3)],1); lo=fine<0; line[lo]=pts[0]+(pts[2]-pts[0])/np.linalg.norm(pts[2]-pts[0])*fine[lo][:,None]; hi=fine>st[-1]; e=pts[-1]-pts[2]; line[hi]=pts[-1]+e/np.linalg.norm(e)*(fine[hi]-st[-1])[:,None]
    from scipy.ndimage import gaussian_filter1d as gf; line=gf(line,14,axis=0,mode='nearest'); tan=gf(np.gradient(line,axis=0),6,axis=0); tan/=np.linalg.norm(tan,axis=1,keepdims=True)
    u=np.clip(t+start,-.19,.74); C=np.stack([np.interp(u,fine,line[:,k]) for k in range(3)],1); G=np.stack([np.interp(u,fine,tan[:,k]) for k in range(3)],1); G/=np.linalg.norm(G,axis=1,keepdims=True)
    # smallest turn from its own direction to ours
    v=np.cross(ax,G); c=G@ax; R=lambda o:o+np.cross(v,o)+np.cross(v,np.cross(v,o))/(1+c)[:,None]
    arm=C+R(off); w=soft((t+.02)/.14)*(r[:,0]>.10)*soft((r[:,0]-.15)/.06); out+= (arm*[s,1,1]-base)*w[:,None]
np.savez('t0.npz',P=out,T=tt); 
write('ov.glb',[dict(P=B.allV,T=B.allT,C=(.75,.7,.65)),dict(P=np.load('j0.npz')['P'],T=tj,C=(.05,.1,.3)),dict(P=out,T=tt,C=(.5,.02,.05))]); print(round(time.time()-t0,1))
