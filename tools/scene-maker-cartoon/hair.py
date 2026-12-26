"""a white bob, parted on one side: sheets of hair laid over the skull and hung from its widest place, cut into locks that end in points"""
import numpy as np; from ao import sky
rng=np.random.default_rng(7); C=np.array([0,1540.,38.]); A=np.array([86.,92.,107.]); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
unit=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
PF,PC=unit(np.array([-27,68.,86.])/A),unit(np.array([-13,92.,-22.])/A)          # the parting: at the forehead, and at the crown
def slerp(a,b,t): w=np.arccos(np.clip((a*b).sum(-1,keepdims=True),-1,1)); s=np.maximum(np.sin(w),1e-4); return np.sin((1-t)*w)/s*a+np.sin(t*w)/s*b
from scipy.ndimage import gaussian_filter1d
def paths(phi,root,tip,T,vol,wide,curl,lift,via=None):
    vol=np.broadcast_to(vol,phi.shape)[:,None]; lift=np.broadcast_to(lift,phi.shape)[:,None]
    """phi: which way round the head each strand hangs (degrees from the front, + to her left); root 0..1 along the parting; -> n x T x 3"""
    n=len(phi); a=unit(PF*(1-root[:,None])+PC*root[:,None]); f=np.radians(phi); b=np.stack([np.sin(f),np.full(n,-.02),np.cos(f)],-1); s=T/ .52; out=np.zeros((n,len(T),3))
    for j,t in enumerate(T):
        k=min(s[j],1.); e=k**1.05; d=slerp(a,b,np.full((n,1),e)) if via is None else slerp(slerp(a,via,np.full((n,1),e)),slerp(via,b,np.full((n,1),e)),np.full((n,1),e)); r=1+vol*(.52+.48*ss(0,.35,k))+lift*np.sin(np.pi*k)**1.0*ss(0,.2,k); p=C+d*A*r
        if s[j]>1:
            q=(t-.52)/.48; y0=C[1]+b[:,1]*A[1]; y=y0+(tip-y0)*q; w=1+wide*np.sin(np.pi*np.clip(q*.85,0,1))-curl*ss(.62,1.05,q); hub=np.array([0,0,28.]); p=np.stack([hub[0]+(p[:,0]-hub[0])*w,y,hub[2]+(p[:,2]-hub[2])*w],-1)
        out[:,j]=p
    m=gaussian_filter1d(out,len(T)*.055,axis=1,mode='nearest'); q=(ss(.06,.22,T)*ss(1.,.86,T))[None,:,None]; return out*(1-q)+m*q
def sheet(f0,f1,tip0,tip1,clumps,seed,vol=.13,wide=.05,curl=.16,lift=.05,deep=1.,nt=84,per=17,rootk=1.75,out=0.,sharp=.8,lenvar=9.,tuck=None):
    def go(phi,root,tip,vol,curl,uu):
        v=None
        if tuck: f=np.radians(phi+tuck[0]*np.clip(1-uu/tuck[2],0,1)); v=unit(np.stack([np.sin(f)*np.cos(tuck[1]),np.full(len(f),np.sin(tuck[1])),np.cos(f)*np.cos(tuck[1])],-1))
        w=ss(.45,.85,uu); return paths(phi,root,tip,T,vol*(1-w)+(BACK+out)*w,wide,curl,lift*(1-w)+.045*w,v)
    r=np.random.default_rng(seed); w=r.uniform(.6,1.5,clumps); w/=w.sum(); e=np.r_[0,np.cumsum(w)]; P=[];I=[];U=[];N=[];base=0; T=np.linspace(0,1,nt)
    for c in range(clumps):
        v=np.linspace(-1,1,per); u=(e[c]+e[c+1])/2+v*w[c]/2*1.10; rnd=r.random(); uu=np.clip(u,0,1); ce=np.clip((e[c]+e[c+1])/2,0,1)
        phi=f0+(f1-f0)*u; root=np.clip(uu*rootk,0,1); tip=np.interp(uu,[0,1],[tip0,tip1])+r.uniform(-1,1)*lenvar+3*np.abs(v)**1.6
        X=go(phi,root,tip,vol+out+r.uniform(-.005,.008),curl+r.uniform(-.03,.03),uu); mid=X[:,:,:].mean(0,keepdims=True); pc=go(np.full(per,f0+(f1-f0)*ce),np.full(per,np.clip(ce*rootk,0,1)),np.full(per,tip.mean()-5),vol+out,curl,np.full(per,ce))
        k=(ss(.55,.92,T)*sharp*.55+ss(.80,1.0,T)**1.3*(1-sharp*.55)*.985)[None,:,None]; X=X*(1-k)+pc*k
        nrm=unit((X-np.array([0,0,0])-np.where((X[...,1:2]>1540),C,np.stack([0*X[...,0],X[...,1],0*X[...,0]+30],-1)))); prof=(1-np.abs(v)**2.3); fine=np.cos(v*np.pi*2.5+rnd*6)*.5; amp=np.interp(T,[0,.12,.5,1],[.4,1.3,2.7,4.2])*deep*ss(1.,.80,T)**.5; tw=np.sin(T*5+rnd*9)*.14
        X=X+nrm*((prof[:,None]*amp[None]+(fine[:,None]*(.12+.08*T)[None]*amp[None]*.8)+(v[:,None]*tw[None]*amp[None]))[...,None])
        gx=np.gradient(X,axis=0); gt=np.gradient(X,axis=1); n=unit(np.cross(gx,gt)+1e-12); flip=np.sign((n*nrm).sum(-1,keepdims=True)); flip[flip==0]=1; n=n*flip; tan=unit(gt+1e-9)
        a=np.arange(per*nt).reshape(per,nt); q=np.stack([a[:-1,:-1],a[1:,:-1],a[:-1,1:],a[1:,:-1],a[1:,1:],a[:-1,1:]],-1).reshape(-1,3); fn=np.cross(X.reshape(-1,3)[q[:,1]]-X.reshape(-1,3)[q[:,0]],X.reshape(-1,3)[q[:,2]]-X.reshape(-1,3)[q[:,0]]); bad=(fn*n.reshape(-1,3)[q[:,0]]).sum(1)<0; q[bad]=q[bad][:,::-1]; P.append(X.reshape(-1,3)); N.append(n.reshape(-1,3)); I.append(q+base); base+=per*nt
        U.append(np.stack([np.broadcast_to((u*1.)[:,None],(per,nt)),np.broadcast_to(T[None],(per,nt)),np.full((per,nt),rnd),np.broadcast_to(v[:,None],(per,nt)),tan[...,0],tan[...,1],tan[...,2]],-1).reshape(-1,7))
    return P,N,I,U
BACK=.135
S=[
 sheet(50,186,1383,1410,12,3,vol=.155,lift=.085,wide=.075,curl=.24,sharp=.50,deep=1.25,per=25,lenvar=6),       # her left: the heavy side, over the forehead
 sheet(-112,-186,1398,1410,7,4,vol=.115,lift=.035,wide=.05,curl=.22,sharp=.5,deep=1.1,per=25,lenvar=6,tuck=(62,-.10,.9)),   # her right goes behind the ear
 sheet(56,186,1388,1408,11,5,vol=.115,lift=.07,wide=.065,curl=.22,out=-.03,sharp=.35,deep=.8,per=21,lenvar=4),
 sheet(-114,-186,1400,1408,7,6,vol=.075,lift=.02,wide=.04,curl=.2,out=-.03,sharp=.35,deep=.8,per=21,lenvar=4,tuck=(62,-.10,.9)),
 sheet(38,53,1412,1390,2,18,vol=.172,lift=.095,wide=.07,curl=.20,per=11,sharp=.9,lenvar=6,rootk=.35),     # loose ones at the front
]
P=[];N=[];I=[];U=[];b=0
for p,n,i,u in S:
    for a,c,d,e in zip(p,n,i,u): P.append(a);N.append(c);U.append(e)
    k=max(x.max() for x in i)+1; I+= [x+b for x in i]; b+=k
P,N,I,U=map(np.concatenate,(P,N,I,U))
s=np.load('skin.npz'); 
# never inside the head, the ears or the neck
from scipy.spatial import cKDTree; q=np.where(s['X'][:,1]>1360)[0]; t=cKDTree(s['X'][q]); d,j=t.query(P); j=q[j]; dep=((P-s['X'][j])*s['N'][j]).sum(1); need=np.clip(3.5-dep,0,16)*(d<28); at=0
from scipy.ndimage import gaussian_filter
for p,n,i,u in S:
    for a in p:
        m=len(a); G=need[at:at+m].reshape(-1,84); need[at:at+m]=np.maximum(gaussian_filter(G,(4,7),mode='nearest'),0).ravel()*1.25; at+=m
P=P+s['N'][j]*need[:,None]
ao=sky(P,N,[(s['X'],s['T']),(P,I)],rays=40,far=45.)
np.savez('hair.npz',pos=P*1e-3,nor=N,idx=I,info=np.c_[ao,U[:,1],U[:,2],U[:,3]],uv=U[:,:2],tan=U[:,4:7]); print('hair',len(P),len(I),ao.mean().round(2))
