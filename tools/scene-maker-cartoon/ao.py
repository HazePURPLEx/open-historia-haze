"""how much of the sky each point sees, worked out once, so the shade in the corners is soft and costs the game nothing"""
import numpy as np, trimesh, os
from trimesh.ray.ray_pyembree import RayMeshIntersector
def sky(P,N,meshes,rays=48,far=90.,seed=1):
    V=[];F=[];n=0
    for v,f in meshes: V.append(v); F.append(f+n); n+=len(v)
    R=RayMeshIntersector(trimesh.Trimesh(np.concatenate(V),np.concatenate(F),process=False)); rng=np.random.default_rng(seed); out=np.zeros(len(P)); t=np.where(np.abs(N[:,[0]])>.8,[[0,1.,0]],[[1.,0,0]]); a=np.cross(N,t); a/=np.linalg.norm(a,axis=1)[:,None]; b=np.cross(N,a)
    for k in range(rays):
        u,v=(k+.5)/rays,(k*.618034)%1; r=np.sqrt(u); ph=2*np.pi*(v+rng.random(len(P))*.35); d=a*(r*np.cos(ph))[:,None]+b*(r*np.sin(ph))[:,None]+N*np.sqrt(1-u)
        loc=np.full(len(P),far*2); i,ry,p=R.intersects_id(P+N*.35,d,multiple_hits=False,return_locations=True); loc[ry]=np.linalg.norm(p-P[ry],axis=1); out+=np.clip(loc/far,0,1)**.6
    return out/rays
if __name__=='__main__':
    import sys; s=dict(np.load('skin.npz')); z=np.load('head.npz'); X,N,T=s['X'],s['N'],s['T']; M=[(X,T)]
    for x,y,q,r in z['eye']: b=trimesh.creation.icosphere(3,r*.985); M.append((b.vertices+[x,y,q],b.faces))
    if os.path.exists('hair.npz') and 'nohair' not in sys.argv: q=np.load('hair.npz'); M.append((q['pos']*1e3,q['idx'].reshape(-1,3).astype(int)))
    i=np.where(X[:,1]>1180)[0]; ao=np.ones(len(X)); ao[i]=sky(X[i],N[i],M); s['ao']=ao; np.savez('skin.npz',**s); print('ao',ao[i].min().round(2),ao[i].mean().round(2))
