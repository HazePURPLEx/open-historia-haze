import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
import numpy as np,time; from rays import Rays
z=np.load('raw.npz'); P,T,top=z['P'],z['T'],z['top']; t0=time.time()
fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); ar=np.linalg.norm(fn,axis=1); fn/=np.maximum(ar,1e-15)[:,None]; c=P[T].mean(1); R=Rays((P,T))
t,f,_,_=R.run(c-fn*1e-5,-fn); back=(t>=0)&((fn[np.maximum(t,0)]*-fn).sum(1)>.5)
for n,m in(('top',top),('jeans',~top)): print(n,'thickness (x.74 mm)',np.round(np.quantile(f[m&back],[.05,.25,.5,.75,.95])*740,2),'share',back[m].mean())
# openness
rng=np.random.default_rng(0); a=np.zeros(len(T)); h=np.where(abs(fn[:,:1])>.8,[[0,1.,0]],[[1.,0,0]]); A=np.cross(fn,h); A/=np.linalg.norm(A,axis=1,keepdims=True); B=np.cross(fn,A); K=40
for k in range(K):
    r=np.sqrt((k+rng.random(len(T)))/K); ph=2*np.pi*(k*.618+rng.random(len(T))); d=A*(r*np.cos(ph))[:,None]+B*(r*np.sin(ph))[:,None]+fn*np.sqrt(1-r*r)[:,None]; a+=R.run(c+fn*1e-4,d)[0]<0
a/=K; np.save('open.npy',a); print(np.histogram(a,20)[0],round(time.time()-t0,1))
# axes of the legs and the sleeves
o=a>.3
for y in np.linspace(-.93,.32,16):
    for s in(1,-1):
        m=(~top)&o&(abs(c[:,1]-y)<.008)&(c[:,0]*s>0); q=c[m]; print('leg',round(y,2),s,'x',q[:,0].min().round(3),q[:,0].max().round(3),'z',q[:,2].min().round(3),q[:,2].max().round(3)) if s>0 else 0
d=np.array([.6,-.8]) 
for u in np.linspace(.2,.72,14):
    m=top&o&(abs(c[:,0]-u)<.006); q=c[m]; print('sleeve x',round(u,2),'y',q[:,1].min().round(3),q[:,1].max().round(3),'z',q[:,2].min().round(3),q[:,2].max().round(3))
