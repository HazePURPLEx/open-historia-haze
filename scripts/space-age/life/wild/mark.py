# python mark.py <folder of light.py>   The nurse's own mark, an open ring with the line of a pulse through it, in place of the crosses on its chest and back, which are a protected sign and may not be in a game. Run it once, between light.py and rig.py: it writes nurse-colour.npy again.
import sys
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,zoom
c=np.load(f'{sys.argv[1]}/nurse-colour.npy').astype(np.float32)/255;w=np.load(f'{sys.argv[1]}/nurse-where.npy').astype(np.float32);k=c.shape[0]//w.shape[0]
w=np.stack([zoom(w[...,i],k,order=1,grid_mode=True,mode='nearest') for i in range(3)],-1)-[.5,.5,.2]
x,y,z=w[...,0],w[...,2],-w[...,1]; near=(np.abs(x)<.12)&(y>1.29)&(y<1.56)&(np.abs(z)>.02)
red=near&(np.abs(x)<.085)&(y>1.335)&(y<1.515)&(c[...,0]-c[...,1]>.035)
red=gaussian_filter(red.astype(np.float32),2.2)>.12
clean=near&~red&(c.min(-1)>.12); P=np.stack([x,y,z],-1).reshape(-1,3);G=np.flatnonzero(clean)[::3];t=cKDTree(P[G]);B=np.flatnonzero(red);rng=np.random.default_rng(4)
_,i=t.query(P[B]+rng.normal(0,.012,(len(B),3)),k=4);C=c.reshape(-1,3);old=C[B].mean(1);C[B]=C[G[i]].mean(1)*(.82+.6*np.clip(old,0,.3))[:,None]
# mark: an open ring, and the line of a pulse through it
def seg(px,py,a,b): a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((px-a[0])*d[0]+(py-a[1])*d[1])/(d@d),0,1);return np.hypot(px-a[0]-t*d[0],py-a[1]-t*d[1])
u=x*np.sign(z);v=y-1.43;r=np.hypot(u,v);ang=np.degrees(np.arctan2(v,u));
ring=np.where(np.abs(ang+90)<24,9,np.abs(r-.056)-.0062)
pts=[(-.085,0),(-.026,0),(-.014,.026),(.006,-.03),(.02,.012),(.027,0),(.085,0)];line=np.min([seg(u,v,a,b) for a,b in zip(pts,pts[1:])],0)-.0046
d=np.minimum(ring,line);n=c.mean(-1);n=n/ (gaussian_filter(n,14)+1e-3);worn=np.clip((n-.35)*1.6,0,1)*np.clip(1.25-gaussian_filter(rng.random(n.shape).astype(np.float32),5)*0-.0,0,1)
g=gaussian_filter(rng.normal(size=n.shape).astype(np.float32),7);g/=g.std();worn*=1/(1+np.exp((g-1.15)*6))
m=(near*np.clip(.5-d/.0018,0,1)*worn*.9)[...,None]
c=c*(1-m)+m*np.array([.10,.23,.27])*(.55+.6*np.clip(n,0,1.4))[...,None]
np.save(f'{sys.argv[1]}/nurse-colour.npy',(np.clip(c,0,1)*255).astype(np.uint8));print(red.sum(),m.sum())
