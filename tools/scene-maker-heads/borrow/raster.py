"""Triangles drawn without a graphics card, fast enough for Meshy's whole models (millions of them)."""
import numpy as np,numba as nb
@nb.njit(cache=False)
def _draw(p,I,H,W,Z,T,B):
    for t in range(len(I)):
        a,b,c=p[I[t,0]],p[I[t,1]],p[I[t,2]]; D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(D)<1e-12: continue
        x0=max(int(np.floor(min(a[0],b[0],c[0]))),0); x1=min(int(np.ceil(max(a[0],b[0],c[0]))),W-1); y0=max(int(np.floor(min(a[1],b[1],c[1]))),0); y1=min(int(np.ceil(max(a[1],b[1],c[1]))),H-1)
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                l0=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/D; l1=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/D; l2=1-l0-l1
                if l0<-1e-4 or l1<-1e-4 or l2<-1e-4: continue
                z=l0*a[2]+l1*b[2]+l2*c[2]
                if z>Z[y,x]: Z[y,x]=z; T[y,x]=t; B[y,x,0]=l0; B[y,x,1]=l1
def ras(p,I,H,W):
    """p: x, y in pixels and how near. Gives how near, which triangle (-1: none) and where in it, for every pixel."""
    Z=np.full((H,W),-1e9); T=np.full((H,W),-1,np.int64); B=np.zeros((H,W,2)); _draw(p.astype(np.float64),I.astype(np.int64),H,W,Z,T,B); return Z,T,B
def spot(C,uv):
    h,w=C.shape[:2]; uv=uv%1; return C[(uv[:,1]*h).astype(int).clip(0,h-1),(uv[:,0]*w).astype(int).clip(0,w-1)]
def view(P,N,U,I,C,yaw=0,box=(-1,1,-1,1),px=400,flat=None):
    """The model as it is seen, turned by yaw. box: x0, x1, y0, y1 after turning; C None: grey; flat: a colour for each triangle."""
    a=np.radians(yaw); R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]); q=P@R.T; x0,x1,y0,y1=box; H,W=int((y1-y0)*px),int((x1-x0)*px); s=np.c_[(q[:,0]-x0)*px,(y1-q[:,1])*px,q[:,2]]
    a,b,c=s[I[:,0]],s[I[:,1]],s[I[:,2]]; k=((b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]))<0; J=I[k]; Z,T,B=ras(s,J,H,W); m=T>=0; out=np.full((H,W,3),120,np.uint8); t=J[T[m]]; l=np.c_[B[m],1-B[m].sum(1)]; mix=lambda A:(A[t]*l[:,:,None]).sum(1)
    n=mix(N)@R.T; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; col=np.full((m.sum(),3),200.) if C is None else spot(C,mix(U)).astype(float)
    if flat is not None: col=flat[k][T[m]].astype(float)
    out[m]=(col*(.3+.75*np.clip(n@np.array([.3,.4,.866]),0,1))[:,None]).clip(0,255); return out,Z
