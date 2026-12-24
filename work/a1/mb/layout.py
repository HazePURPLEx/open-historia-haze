"""The head's picture and the body's: which faces go where."""
from rest import *
import scipy.sparse.csgraph
def islands(who):
    U=raw(who)['U']; F=raw(who)['F']; q=np.round(U.reshape(-1,2)*20000).astype(int); key,inv=np.unique(np.c_[q,F.reshape(-1)],axis=0,return_inverse=True); FT=inv.reshape(-1,4); e=np.concatenate([FT[:,[i,(i+1)%4]] for i in range(4)]); c=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(key),len(key))),directed=False)[1]; return FT,key[:,:2]/20000.,key[:,2],c[FT[:,0]]
class Lay:
    def __init__(s,b):
        s.FT,s.VT,s.TV,s.isl=islands(b.who); F=raw(b.who)['F']; at=lambda v:{int(s.isl[f]) for f in np.where((F==v).any(1))[0]}; M=raw(b.who)['M']; mats=[str(m) for m in raw(b.who)['mats']]
        skin=np.isin(M,[mats.index(x) for x in('MBLab_skin3','MBLab_nails','MBlab_generic')]); s.face=[k for k in at(b.marks['nose'])][0]; s.L=[k for k in at(b.marks['earOutL'])][0]; s.R=[k for k in at(b.marks['earOutR'])][0]
        s.head=np.where(np.isin(s.isl,[s.face,s.L,s.R])&skin)[0]; pv=np.zeros(len(b.V),bool); pv[private(b.who)]=1; hid=pv[F].any(1); s.bodyf=np.where(skin&~hid&~np.isin(s.isl,[s.face,s.L,s.R]))[0]; s.secret=np.where(hid)[0]
        s.UV=np.zeros_like(s.VT)   # the new places
        def ids(k): return np.unique(s.FT[np.where((s.isl==k)&skin)[0]])
        i=ids(s.face); q=s.VT[i]; c=np.array([.5,.115]); d=(q-c)/np.array([.191,.191]); r=np.linalg.norm(d,axis=1); a=1.7; d=d*((1+a)/(1+a*r))[:,None]; lo,hi=d.min(0),d.max(0); k=min(.992/(hi[0]-lo[0]),.70/(hi[1]-lo[1])); s.UV[i]=(d-lo)*k+[.004+(.992-(hi[0]-lo[0])*k)/2,.296]
        for n,(isl,x0) in enumerate(((s.L,.004),(s.R,.502))):
            i=ids(isl); q=s.VT[i]; q=np.stack([q[:,1],-q[:,0]],1) if n==0 else np.stack([-q[:,1],q[:,0]],1); lo,hi=q.min(0),q.max(0); k=min(.492/(hi[0]-lo[0]),.286/(hi[1]-lo[1])); s.UV[i]=(q-lo)*k+[x0,.004]
        i=np.unique(s.FT[s.bodyf]); s.UV[i]=s.VT[i]
