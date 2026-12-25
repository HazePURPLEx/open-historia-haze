"""Where a line first meets a mesh. A tree of boxes; numba."""
import numpy as np, numba as nb
@nb.njit(cache=True)
def _build(lo,hi,cen,order,blo,bhi,left,first,count,leaf):
    n=1; stack=[(0,0,len(order))]
    while stack:
        k,a,b=stack.pop(); mn=np.full(3,1e30); mx=np.full(3,-1e30); cl=np.full(3,1e30); ch=np.full(3,-1e30)
        for q in range(a,b):
            t=order[q]
            for c in range(3): mn[c]=min(mn[c],lo[t,c]); mx[c]=max(mx[c],hi[t,c]); cl[c]=min(cl[c],cen[t,c]); ch[c]=max(ch[c],cen[t,c])
        blo[k]=mn; bhi[k]=mx
        if b-a<=leaf: left[k]=-1; first[k]=a; count[k]=b-a; continue
        ax=int(np.argmax(ch-cl)); o=order[a:b]; o[:]=o[np.argsort(cen[o,ax])]; m=(a+b)//2; left[k]=n; stack.append((n,a,m)); stack.append((n+1,m,b)); n+=2
    return n
@nb.njit(cache=True,fastmath=True,parallel=True)
def _hit(A,E1,E2,order,blo,bhi,left,first,count,P,D,tri,far,U,V):
    for r in nb.prange(len(P)):
        px,py,pz=P[r,0],P[r,1],P[r,2]; dx,dy,dz=D[r,0],D[r,1],D[r,2]; ix=1/dx if abs(dx)>1e-12 else 1e12; iy=1/dy if abs(dy)>1e-12 else 1e12; iz=1/dz if abs(dz)>1e-12 else 1e12
        best=1e30; bt=-1; bu=0.; bv=0.; st=np.empty(64,np.int32); n=1; st[0]=0
        while n:
            n-=1; k=st[n]; a=(blo[k,0]-px)*ix; b=(bhi[k,0]-px)*ix; t0=min(a,b); t1=max(a,b); a=(blo[k,1]-py)*iy; b=(bhi[k,1]-py)*iy; t0=max(t0,min(a,b)); t1=min(t1,max(a,b)); a=(blo[k,2]-pz)*iz; b=(bhi[k,2]-pz)*iz; t0=max(t0,min(a,b)); t1=min(t1,max(a,b))
            if t1<max(t0,0.) or t0>best: continue
            if left[k]>=0: st[n]=left[k]; st[n+1]=left[k]+1; n+=2; continue
            for q in range(first[k],first[k]+count[k]):
                t=order[q]; hx=dy*E2[t,2]-dz*E2[t,1]; hy=dz*E2[t,0]-dx*E2[t,2]; hz=dx*E2[t,1]-dy*E2[t,0]; det=E1[t,0]*hx+E1[t,1]*hy+E1[t,2]*hz
                if abs(det)<1e-18: continue
                f=1/det; sx=px-A[t,0]; sy=py-A[t,1]; sz=pz-A[t,2]; u=f*(sx*hx+sy*hy+sz*hz)
                if u<-1e-7 or u>1+1e-7: continue
                qx=sy*E1[t,2]-sz*E1[t,1]; qy=sz*E1[t,0]-sx*E1[t,2]; qz=sx*E1[t,1]-sy*E1[t,0]; v=f*(dx*qx+dy*qy+dz*qz)
                if v<-1e-7 or u+v>1+1e-7: continue
                w=f*(E2[t,0]*qx+E2[t,1]*qy+E2[t,2]*qz)
                if w>1e-9 and w<best: best=w; bt=t; bu=u; bv=v
        tri[r]=bt; far[r]=best; U[r]=bu; V[r]=bv
class Rays:
    def __init__(s,*meshes):
        """meshes: (points, triangles) each; a triangle's number counts on through them"""
        T=np.concatenate([np.asarray(V,float)[F] for V,F in meshes]); s.A=T[:,0].copy(); s.E1=T[:,1]-T[:,0]; s.E2=T[:,2]-T[:,0]; lo=T.min(1); hi=T.max(1); n=len(T); s.order=np.arange(n); m=2*n+2; s.blo=np.zeros((m,3)); s.bhi=np.zeros((m,3)); s.left=np.zeros(m,np.int64); s.first=np.zeros(m,np.int64); s.count=np.zeros(m,np.int64); _build(lo,hi,(lo+hi)/2,s.order,s.blo,s.bhi,s.left,s.first,s.count,4)
    def run(s,P,D):
        """number of the triangle (-1: none), how far, and where on it (u, v)"""
        P=np.ascontiguousarray(P,dtype=float); D=np.ascontiguousarray(D,dtype=float); n=len(P); t=np.empty(n,np.int64); f=np.empty(n); u=np.empty(n); v=np.empty(n); _hit(s.A,s.E1,s.E2,s.order,s.blo,s.bhi,s.left,s.first,s.count,P,D,t,f,u,v); return t,f,u,v
