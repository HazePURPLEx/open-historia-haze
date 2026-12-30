"""The shared mesh of the women or the men, with what is needed to put values on it and in its picture. For make.py."""
import sys,os,json,numpy as np,cv2; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HERE,HERE+'/../mixing',HERE+'/..',HERE+'/../../scene-maker-clothes']
from lids import unpack; from wrap import normals,raster; from scipy.sparse import coo_matrix,diags; from marks import load,marksOf,P,HEADS
lin=lambda c:(np.asarray(c,np.float32)/255.)**2.2; back=lambda l:255*np.clip(l,0,1)**(1/2.2)
soft=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1)); SIZE=2048; CACHE=os.environ.get('BLEND_WORK','/tmp/heads-blend')+'/'; os.makedirs(CACHE,exist_ok=True)   # (what takes long to work out is kept here)
class Base:
    def __init__(s,who):
        s.who=who; s.key={'her':'woman-27-white-1','him':'man-28-latino-1'}[who]; h,a,_=unpack(P+f'shared.{who}.bin'); s.meta=h['meta']; s.V=a['at']; s.w=a['place']; s.uv=a['uv']/65535.; s.uv16=a['uv']; s.I=a['I'].astype(int); s.dark=a['dark']; s.part=a['part']; s.T=s.w[s.I]; T=s.T; s.ok=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]; n=s.n=len(s.V)
        f=CACHE+f'cover-{who}.npz'
        if not os.path.exists(f): t,b=raster(s.uv,s.I,SIZE); np.savez(f,tri=t,bar=b)
        z=np.load(f); s.on=z['tri']>=0; s.ti=z['tri'][s.on]; b=z['bar'][s.on].clip(0,1); s.ba=(b/b.sum(1,keepdims=True)).astype(np.float32); s.tv=s.T[s.ti]
        E=s.E=np.unique(np.sort(np.r_[s.ok[:,[0,1]],s.ok[:,[1,2]],s.ok[:,[2,0]]],1),axis=0); G=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); s.near=(diags(1/np.maximum(1,np.asarray(G.sum(1)).ravel()))@G).tocsr().astype(np.float32)
        s.first=np.unique(s.w,return_index=True)[1]
        f=CACHE+f'pad-{who}.npy'
        if not os.path.exists(f): from scipy.ndimage import distance_transform_edt as far; np.save(f,np.stack(far(~s.on,return_distances=False,return_indices=True)).astype(np.int16))
        s.pad=np.load(f)
    def up(s,v):
        """a value for each place -> for each covered point of the picture"""
        v=np.asarray(v,np.float32); return (v[s.tv]*(s.ba if v.ndim==1 else s.ba[...,None])).sum(1)
    def down(s,t):
        """a value for each covered point -> the mean at each place"""
        t=np.asarray(t,np.float32); one=t.ndim==1; t=t[:,None] if one else t; W=np.zeros(s.n); O=np.zeros((s.n,t.shape[1]))
        for k in range(3):
            W+=np.bincount(s.tv[:,k],s.ba[:,k],s.n)
            for c in range(t.shape[1]): O[:,c]+=np.bincount(s.tv[:,k],s.ba[:,k]*t[:,c],s.n)
        O/=np.maximum(W,1e-6)[:,None]; O[W<1e-3]=0; s.hit=W>1e-3; return O[:,0] if one else O
    def spread(s,v,w,times):
        """evened over the mesh, by how much each place counts"""
        v=np.asarray(v,np.float32); two=v.ndim>1; w=np.asarray(w,np.float32); a=v*(w[:,None] if two else w); b=w.copy()
        for _ in range(times): a=.5*a+.5*(s.near@a); b=.5*b+.5*(s.near@b)
        return a/np.maximum(b[:,None] if two else b,1e-7)
    def marks(s): return marksOf(s.key,load(s.key))
