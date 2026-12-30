"""find.front, compiled"""
import numpy as np, numba as nb
@nb.njit(cache=True,fastmath=False)
def _f(P,U,I,C,y0,y1,wide,px,H,W):
    img=np.zeros((H,W,3),np.uint8); Z=np.full((H,W),-1e9); n=C.shape[0]
    for t in range(len(I)):
        a,b,c=I[t]; ax,ay,az=P[a]; bx,by,bz=P[b]; cx,cy,cz=P[c]
        if max(ay,by,cy)<=y0 or min(ay,by,cy)>=y1 or min(abs(ax),abs(bx),abs(cx))>=wide or (bx-ax)*(cy-ay)-(by-ay)*(cx-ax)<=0: continue
        x1_,Y1=(ax+wide)*px,(y1-ay)*px; x2,Y2=(bx+wide)*px,(y1-by)*px; x3,Y3=(cx+wide)*px,(y1-cy)*px
        u0=max(int(np.floor(min(x1_,x2,x3))),0); v0=max(int(np.floor(min(Y1,Y2,Y3))),0); u1=min(int(np.ceil(max(x1_,x2,x3)))+1,W); v1=min(int(np.ceil(max(Y1,Y2,Y3)))+1,H)
        d=(Y2-Y3)*(x1_-x3)+(x3-x2)*(Y1-Y3)
        if abs(d)<1e-9: continue
        for v in range(v0,v1):
            for u in range(u0,u1):
                X=u+.5; Y=v+.5; l0=((Y2-Y3)*(X-x3)+(x3-x2)*(Y-Y3))/d; l1=((Y3-Y1)*(X-x3)+(x1_-x3)*(Y-Y3))/d; l2=1-l0-l1
                if l0<-.01 or l1<-.01 or l2<-.01: continue
                z=l0*az+l1*bz+l2*cz
                if z<=Z[v,u]: continue
                p=(l0*U[a,0]+l1*U[b,0]+l2*U[c,0])%1*n; q=(l0*U[a,1]+l1*U[b,1]+l2*U[c,1])%1*n; p_=min(max(int(p),0),n-1); q_=min(max(int(q),0),n-1); Z[v,u]=z
                for k in range(3): img[v,u,k]=C[q_,p_,k]
    return img,Z
def front(P,U,I,C,y0,y1,wide,px): return _f(np.asarray(P,np.float64),np.asarray(U,np.float64),np.asarray(I,np.int64),C,float(y0),float(y1),float(wide),float(px),int((y1-y0)*px),int(2*wide*px))
def use():
    import find,lids,rims,sight
    for m in(find,lids,rims,sight): m.front=front
