"""A quick look without a browser: pictures of meshes, lit simply."""
import numpy as np, numba as nb, cv2
@nb.njit(cache=True,fastmath=True)
def _ras(S,Z,F,A,tex,usetex,H,W,zb,out,ids,mid,cutoff):
    for t in range(len(F)):
        a,b,c=F[t,0],F[t,1],F[t,2]; x0,y0,x1,y1,x2,y2=S[a,0],S[a,1],S[b,0],S[b,1],S[c,0],S[c,1]
        if Z[a]<=.02 or Z[b]<=.02 or Z[c]<=.02: continue
        d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(d)<1e-9: continue
        for y in range(max(int(min(y0,y1,y2)),0),min(int(max(y0,y1,y2))+1,H-1)+1):
            for x in range(max(int(min(x0,x1,x2)),0),min(int(max(x0,x1,x2))+1,W-1)+1):
                px,py=x+.5,y+.5; u=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d; v=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d
                if u<0 or v<0 or u+v>1: continue
                w=1-u-v; iz=w/Z[a]+u/Z[b]+v/Z[c]; z=1/iz
                if z>=zb[y,x]: continue
                wa,wb,wc=w/Z[a]*z,u/Z[b]*z,v/Z[c]*z
                if usetex:
                    uu=A[a,6]*wa+A[b,6]*wb+A[c,6]*wc; vv=A[a,7]*wa+A[b,7]*wb+A[c,7]*wc; T=tex.shape[0]
                    if tex[min(max(int(vv*T),0),T-1),min(max(int(uu*T),0),T-1)]<cutoff: continue
                zb[y,x]=z; ids[y,x]=mid
                for k in range(A.shape[1]): out[y,x,k]=A[a,k]*wa+A[b,k]*wb+A[c,k]*wc
def view(meshes,eye,at,fov=28,W=600,H=700,ss=2,bg=(64,56,48)):
    """meshes: dicts V,N,F,(uv),(tex: alpha 0..1),(T: strand direction),col (3) or per point"""
    W*=ss;H*=ss; eye=np.array(eye,float);at=np.array(at,float); f=at-eye;f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f); k=H/2/np.tan(np.radians(fov)/2)
    zb=np.full((H,W),1e9);out=np.zeros((H,W,14));ids=np.full((H,W),-1,np.int64)
    for i,m in enumerate(meshes):
        q=m['V']-eye; z=q@f; S=np.stack([W/2+q@r*k/np.maximum(z,1e-3),H/2-q@u*k/np.maximum(z,1e-3)],1); n=len(q); A=np.zeros((n,14)); A[:,:3]=m['N'];A[:,3:6]=m['V']; A[:,6:8]=m.get('uv',np.zeros((n,2))); A[:,8:11]=np.broadcast_to(np.array(m['col'],float),(n,3)); A[:,11:14]=m.get('T',np.zeros((n,3)))
        tx=m.get('tex'); _ras(S,z,m['F'].astype(np.int64),A,np.zeros((1,1)) if tx is None else tx.astype(np.float64),tx is not None,H,W,zb,out,ids,i,.4)
    for i,m in enumerate(meshes):
        if m.get('shade') is not None: q=ids==i; T0=m['shade'].shape[0]; out[q,8:11]*=m['shade'][np.clip((out[q,7]*T0).astype(int),0,T0-1),np.clip((out[q,6]*T0).astype(int),0,T0-1)][:,None]*2
    for i,m in enumerate(meshes):
        if m.get('paint') is not None: q=ids==i; out[q,8:11]=m['paint'](out[q,6:8],out[q,3:6])
    for i,m in enumerate(meshes):
        if m.get('map') is not None:
            M=m['map']; S0=M.shape[0]; q=ids==i; a=M[np.clip((out[q,7]*S0).astype(int),0,S0-1),np.clip((out[q,6]*S0).astype(int),0,S0-1)]; T3=m['F']; V_=m['V'];uv=m['uv']; e1=V_[T3[:,1]]-V_[T3[:,0]];e2=V_[T3[:,2]]-V_[T3[:,0]];d1=uv[T3[:,1]]-uv[T3[:,0]];d2=uv[T3[:,2]]-uv[T3[:,0]];det=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0];det=np.where(np.abs(det)<1e-14,1e-14,det); Tt=(e1*d2[:,1:2]-e2*d1[:,1:2])/det[:,None];Bt=(e2*d1[:,0:1]-e1*d2[:,0:1])/det[:,None]; n=len(V_); TT=np.zeros((n,3));BB=np.zeros((n,3))
            for c in range(3): np.add.at(TT,T3[:,c],Tt);np.add.at(BB,T3[:,c],Bt)
            from scipy.spatial import cKDTree; _,j=cKDTree(V_).query(out[q,3:6]); t_=TT[j];b_=BB[j]; t_/=np.linalg.norm(t_,axis=1,keepdims=True)+1e-9;b_/=np.linalg.norm(b_,axis=1,keepdims=True)+1e-9; N0=out[q,:3]; N0/=np.linalg.norm(N0,axis=1,keepdims=True)+1e-9; N0=N0+t_*((a[:,0:1]-.5)*3)+b_*((a[:,1:2]-.5)*3); out[q,:3]=N0; out[q,8:11]*=np.minimum(a[:,3:4]*2,1)*(.4+.6*a[:,2:3]); out[q,8:11]+=np.maximum(a[:,3:4]*2-1,0)*.5
    N=out[...,:3];N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9);P=out[...,3:6];Vd=eye-P;Vd/=np.linalg.norm(Vd,axis=2,keepdims=True)+1e-9; N=np.where((N*Vd).sum(2,keepdims=True)<0,-N,N); C=out[...,8:11];T=out[...,11:14]; tl=np.linalg.norm(T,axis=2,keepdims=True); T=T/np.maximum(tl,1e-9); hair=tl[...,0]>.1
    col=C*(np.array([.20,.19,.21])*(.65+.35*N[...,1:2]))
    for L,lc in ((np.array([-.5,.75,.75]),np.array([1.15,.98,.82])),(np.array([.6,.5,-.9]),np.array([.35,.45,.65]))):
        L=L/np.linalg.norm(L); d=np.clip((N@L+.12)/1.12,0,1)[...,None]; col=col+C*d*lc*.85; Hh=Vd+L; Hh/=np.linalg.norm(Hh,axis=2,keepdims=True); th=(T*Hh).sum(2); s=np.sqrt(np.clip(1-th*th,0,1)); sp=(s**90*.10+s**18*.05)*d[...,0]; col=col+np.where(hair,sp,0)[...,None]*lc+np.where(hair,0,np.clip((N*Hh).sum(2),0,1)**40*.05*d[...,0])[...,None]*lc
    im=np.clip(col,0,1)**(1/2.2)*255; im[ids<0]=bg; im=im.reshape(H//ss,ss,W//ss,ss,3).mean((1,3)); return im[...,::-1].astype(np.uint8)
