"""Sewing drawn into the pictures: hems, ribs, stitches, pockets. Heights in metres; the light finds them through the slope picture."""
from tailor import *
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ridge(d,at,w): return np.exp(-((d-at)/w)**2)
class Sew:
    def __init__(s,c,V,F_,where):
        """where(P of a loop) -> its name"""
        s.c=c; s.S=c['size']; s.P=c['pos'].reshape(-1,3); s.ok=c['ok'].reshape(-1); s.h=np.zeros(s.S*s.S,np.float32); s.sh=np.full(s.S*s.S,0.,np.float32); s.lp={}; s.x,s.y,s.z=s.P[:,0],s.P[:,1],s.P[:,2]; s.n=c['nor'].reshape(-1,3); s.lab=c['lab'].reshape(-1); s.ao=c['ao'].reshape(-1)
        for l in loops(F_):
            q=V[l]; n=where(q); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(np.r_[q,q[:1]],axis=0),axis=1))]); a=s.lp.setdefault(n,([],[])); a[0].append(q); a[1].append(L[:-1])
        # seams: how far each spot is from the edge of its piece
        m=c['ok']; lb=c['lab']; D=np.zeros((s.S,s.S),np.float32)
        for k in np.unique(lb[lb>=0]): q=(lb==k)&m; D=np.where(q,cv2.distanceTransform(q.astype(np.uint8),cv2.DIST_L2,5),D)
        s.seam=(D*c['px']).reshape(-1)
    def edge(s,name,far=.12):
        """distance to an open edge and the length along it"""
        d=np.full(len(s.P),9.,np.float32); a=np.zeros(len(s.P),np.float32)
        if name not in s.lp: return d,a
        Q=np.concatenate(s.lp[name][0]); L=np.concatenate(s.lp[name][1]); i=np.where(s.ok)[0]; dd,j=cKDTree(Q).query(s.P[i],distance_upper_bound=far,workers=2); k=np.isfinite(dd); d[i[k]]=dd[k]; a[i[k]]=s.along(Q,L,j[k],s.P[i[k]]); return d,a
    @staticmethod
    def along(Q,L,j,P):
        """the length along the edge at the place on it nearest to P, and not only at its nearest point (j): those lie further apart than stitches do, which then came out as long dashes with gaps"""
        out=L[j].astype(np.float64); best=np.zeros(len(j))
        for o in(-1,1):
            q=np.clip(j+o,0,len(Q)-1); D=Q[q]-Q[j]; l=np.linalg.norm(D,axis=1); go=np.abs(L[q]-L[j]); fine=(l>1e-6)&(go<l*1.5)   # (not over the gap from one edge to the next, or from its end to its beginning)
            t=np.clip(((P-Q[j])*D).sum(1)/np.maximum(l*l,1e-12),0,1)*fine; m=t*l>best; out[m]=(L[j]+(L[q]-L[j])*t)[m]; best[m]=(t*l)[m]
        return out.astype(np.float32)
    def where(s,f,far=.12):
        """the same, to whatever points of the open edges f says"""
        d=np.full(len(s.P),9.,np.float32); a=np.zeros(len(s.P),np.float32); q=[(np.concatenate(v[0]),np.concatenate(v[1])) for v in s.lp.values()]; Q=np.concatenate([x[0] for x in q]); L=np.concatenate([x[1] for x in q]); m=f(Q)
        if not m.any(): return d,a
        i=np.where(s.ok)[0]; dd,j=cKDTree(Q[m]).query(s.P[i],distance_upper_bound=far,workers=2); k=np.isfinite(dd); d[i[k]]=dd[k]; a[i[k]]=s.along(Q[m],L[m],j[k],s.P[i[k]]); return d,a
    def noise(s,size,seed=0):
        rng=np.random.default_rng(seed); n=max(2,int(s.c['S']/size)); g=rng.normal(size=(n+3,n+3)).astype(np.float32); return cv2.resize(g,(s.S,s.S),interpolation=cv2.INTER_CUBIC).reshape(-1)
    def stitch(s,d,a,at,light=.12,gap=.0045,w=.0011,m=1.):
        """a line of thread at distance `at` from something"""
        l=ridge(d,at,w)*m; dash=.55+.45*np.sign(np.sin(2*np.pi*a/gap)); s.sh+=l*dash*light; s.h-=ridge(d,at,w*2.2)*.0005*m; s.h+=l*dash*.0004
    def hem(s,name,w=.02,light=.0,rows=1,thick=.0007):
        d,a=s.edge(name); s.h+=(1-sm(w-.0015,w+.0008,d))*thick
        for r in range(rows): s.stitch(d,a,w-.003-.005*r,light)
        s.h+=np.sin(a/.011+3*np.sin(a/.037))*.00025*(1-sm(w*.6,w*1.5,d)); return d,a
    def rib(s,name,w=.02,pitch=.0042,deep=.0006,thick=.0012):
        d,a=s.edge(name); m=1-sm(w-.001,w+.001,d); s.h+=m*(thick+deep*np.sin(2*np.pi*a/pitch)); s.h-=ridge(d,w,.0016)*.0008; s.sh-=ridge(d,w,.0018)*.10; s.sh+=m*.02*np.sin(2*np.pi*a/pitch); return d,a
    def seams(s,deep=.0007,w=.0018,light=0.,at=None):
        s.h-=ridge(s.seam,0,w)*deep; s.sh-=ridge(s.seam,0,w)*.07
        if at: s.stitch(s.seam,s.y*1.,at,light)
    def done(s,extra=0.):
        S=s.S; h=s.h.reshape(S,S); px=s.c['px']; ok=s.c['ok']; h=np.where(ok,h,0); gx=np.zeros_like(h); gy=np.zeros_like(h); gx[:,1:-1]=(h[:,2:]-h[:,:-2])/(2*px); gy[1:-1]=(h[2:]-h[:-2])/(2*px)
        er=cv2.erode(ok.astype(np.uint8),np.ones((3,3)))>0; gx=np.where(er,gx,0); gy=np.where(er,gy,0)
        return np.clip(.5+s.sh.reshape(S,S)+extra,.05,.98),-np.clip(gx,-1.4,1.4),-np.clip(gy,-1.4,1.4)
