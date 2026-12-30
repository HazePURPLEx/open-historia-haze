"""What is sewn on to a garment afterwards: lapels and collars turned over an open edge, hoods, pockets, zips, a tie."""
from wardrobe import *
def smoothly(P,it,closed=False):
    P=P.copy()
    for _ in range(it): Q=P*.5+.25*(np.roll(P,1,0)+np.roll(P,-1,0)); P=Q if closed else np.r_[P[:1],Q[1:-1],P[-1:]]
    return P
def even_path(P,n):
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; return np.stack([np.interp(np.linspace(0,L[-1],n),L,P[:,k]) for k in range(3)],1),L[-1]
class Cloth:
    """the garment to sew on to"""
    def __init__(s,X,F_): s.X,s.F=X,F_; s.N=normals(X,F_); s.N=calm(s.N,F_,np.ones(len(X)),6); s.N/=np.linalg.norm(s.N,axis=1,keepdims=True)+1e-12; s.t=cKDTree(X)
    def on(s,P,k=8):
        """the nearest place on it, and the way out there"""
        d,i=s.t.query(P,k=k); w=np.exp(-(d-d[:,:1])/.004); w/=w.sum(1,keepdims=True); c=(s.X[i]*w[...,None]).sum(1); n=(s.N[i]*w[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; return P-n*((P-c)*n).sum(1,keepdims=True),n
    def edge(s,keep):
        """the open edge that has the most points where keep(P) holds: those points in order"""
        best=None
        for l in loops(s.F):
            m=keep(s.X[l]); 
            if m.sum()>(0 if best is None else best[1].sum()): best=(l,m)
        l,m=best
        if m.all(): return s.X[l],True
        # the longest run of it
        n=len(l); k=np.where(~m)[0]; k=np.r_[k,k[0]+n]; g=np.argmax(np.diff(k)); return s.X[l[(np.arange(k[g]+1,k[g+1]))%n]],False
def grid_faces(r,c,closed=False):
    a=np.arange(r*c).reshape(r,c); a=np.c_[a,a[:,:1]] if closed else a; p,q,u,v=a[:-1,:-1].ravel(),a[:-1,1:].ravel(),a[1:,:-1].ravel(),a[1:,1:].ravel(); return np.concatenate([np.stack([p,q,u],1),np.stack([q,v,u],1)])
def piece(V,F2,out,flat=None,part=0,sh=None,**kw):
    """turned so that it faces `out` (a direction at each point)"""
    n=np.cross(V[F2[:,1]]-V[F2[:,0]],V[F2[:,2]]-V[F2[:,0]]); 
    if (n*out[F2[:,0]]).sum()<0: F2=F2[:,::-1]
    o=dict(V=V,F=F2,part=part,**kw)
    assert np.isfinite(V).all() and (flat is None or np.isfinite(flat).all()); 
    if flat is not None: o['flat']=flat
    if sh is not None: o['sh']=sh
    return o
def turned(C,path,wide,stand=lambda t:0*t,rows=8,lift=.0042,part=0,thick=.003,lead=None,rim=False,**kw):
    """a lapel or a collar: turned over from the edge `path` on to the cloth. wide(t): how far it reaches there, stand(t): how high it stands first; t runs 0..1 along it. rim: its outer edge is rounded over and goes well down under the cloth. (Else it ends a millimetre over it, and where the cloth rises by that much when worn the edge goes in and out of it and looks torn.)"""
    n=len(path); t=np.linspace(0,1,n); T=np.gradient(path,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); P,N_=C.on(path); mid=C.X.mean(0); D=np.cross(N_,T); inn=C.on(path+D*.012)[0]-path; q=(inn*D).sum(1); 
    # away from the opening: where there is cloth
    a=C.t.query(path+D*.02)[0].mean(); b=C.t.query(path-D*.02)[0].mean(); D=D if a<b else -D
    w=np.maximum(wide(t),.0015); st=stand(t); R=[path-N_*.001]; Ns=[N_]; M=path.copy(); d=D.copy(); marks=[0.]; us=np.linspace(0,1,rows); cur=M; up=np.array([0,1.,0]); K=[M]; Q=[N_]
    steps=24
    for k in range(steps): 
        M=M+d*(w/steps)[:,None]; M,nn=C.on(M); d=d-nn*(d*nn).sum(1,keepdims=True); d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; K.append(M); Q.append(nn)
    K=np.stack(K);Q=np.stack(Q)
    for u in us:
        i=int(round(u*steps)); roll=np.sin(np.pi*min(u*1.6,1.)) if u<.63 else 0; R.append(K[i]+Q[i]*(lift+.0035*roll+(.0015 if u==0 else 0))+up*(st*(1-u)**1.4)[:,None]); Ns.append(Q[i])
    for o,i in ((lift-.0014,-.0005),(-.0035,.0004)) if rim else ((lift-thick,.0006),): R.append(K[-1]+Q[-1]*o-d*i); Ns.append(Q[-1])
    V=np.stack(R)
    for _ in range(2): V[1:-1,1:-1]=V[1:-1,1:-1]*.5+.25*(V[1:-1,2:]+V[1:-1,:-2])
    r=len(R); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]; h=np.r_[-.004,us,[1.,1.] if rim else 1.02]; flat=np.stack([np.tile(L,(r,1)),(h[:,None]*w[None])],2).reshape(-1,2); flat=flat[:,::-1]*[1,1]
    sh=np.zeros((r,n)); sh[len(us)+1:]=0 if rim else -.10; sh[len(us)]=.02; return piece(V.reshape(-1,3),grid_faces(r,n),np.stack(Ns).reshape(-1,3),flat,part,sh.ravel(),light=True,**kw)
def standing(path,high,lean=.12,part=0,thick=.004,rows=5,closed=False,flare=0.,sh=0.,**kw):
    """a band that stands up from an edge: a turtleneck's, a bomber's, a mandarin collar"""
    c=path.mean(0); n=len(path); O=path-c; O[:,1]=0; O/=np.linalg.norm(O,axis=1,keepdims=True)+1e-9; h=high if np.ndim(high) else np.full(n,high); up=np.array([0,1.,.10]); R=[];Ns=[]; f=[]
    prof=[(0,.0005),(.15,.0035),(.5,.0040),(.85,.0040),(1.,.0030),(1.015,.0008),(.96,-.0022),(.5,-.0028),(-.05,-.0028)]
    for u,o in prof: R.append(path+up*(h*u)[:,None]+O*(o+thick*.3-lean*h*u+flare*max(0,u-.5)**2)[:,None]); Ns.append(O if o>0 else -O); f.append(u if o>0 or u>1 else 2-u)
    V=np.stack(R); r=len(R); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]; flat=np.stack([np.tile(L,(r,1)),np.array(f)[:,None]*np.mean(h)*np.ones((r,n))],2).reshape(-1,2); return piece(V.reshape(-1,3),grid_faces(r,n,closed),np.stack(Ns).reshape(-1,3),flat,part,np.full(r*n,sh),light=True,**kw)
def patch(C,poly,at,out=np.array([0,0,1.]),up=np.array([0,1.,0]),lift=.0035,n=9,part=0,sh=None,hides=False,**kw):
    """a flat piece laid on the cloth. poly(a,b), a and b 0..1: where in the piece's own plane (metres right and up of `at`), as seen from `out`. hides: the cloth under it is left out"""
    right=np.cross(up,out); right/=np.linalg.norm(right); a,b=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,n)); x,y=poly(a,b); P=at+right*x[...,None]+up*y[...,None]; r=Rays((C.X,C.F)); t,d,_,_=r.run(P.reshape(-1,3)+out*.25,np.tile(-out,(n*n,1))); q=P.reshape(-1,3)+out*.25-out*np.where(t>=0,d,.25)[:,None]; S,N_=C.on(q); e=np.minimum.reduce([a,b,1-a,1-b]).ravel(); V=S+N_*np.where(e<1e-6,-.0008,lift)[:,None]
    # the rim is doubled so that its edge is crisp
    g=np.arange(n*n).reshape(n,n); inner=S+N_*lift; rim=e<1e-6; V2=inner; F2=grid_faces(n,n); ring=np.r_[g[0,:-1],g[:-1,-1],g[-1,:0:-1],g[:0:-1,0]]; m=len(ring); low=S[ring]-N_[ring]*.0015; k=np.arange(m); j=(k+1)%m; F3=np.concatenate([F2,np.stack([ring[k],n*n+k,ring[j]],1),np.stack([ring[j],n*n+k,n*n+j],1)])
    V=np.r_[V2,low]; Nn=np.r_[N_,N_[ring]]; flat=np.stack([x.ravel(),y.ravel()],1); flat=np.r_[flat,flat[ring]]; s_=np.zeros(len(V)); s_[ring]=-.05; s_[n*n:]=-.22
    if sh is not None: s_[:n*n]+=sh(a,b).ravel()
    o=piece(V,F2,Nn,flat,part,s_,**kw); 
    # rim walls face sideways: wound to match the top
    c=S.mean(0); W=F3[len(F2):]; wn=np.cross(V[W[:,1]]-V[W[:,0]],V[W[:,2]]-V[W[:,0]]); bad=(wn*(V[W].mean(1)-c)).sum(1)<0; W[bad]=W[bad][:,::-1]; o['F']=np.r_[o['F'],W]; o['hides']=np.where(e>.1)[0] if hides else None; return o
def line(C,P,wide,part=2,thick=.0018,n=40,**kw):
    """a zip or a strap laid along points P of the cloth"""
    assert np.isfinite(P).all(); P,_=even_path(P,n); P=smoothly(P,3); S,N_=C.on(P); N_=smoothly(N_,4); N_/=np.linalg.norm(N_,axis=1,keepdims=True); o=strip(S,N_,wide,thick,part=part); f=np.cross(o['V'][o['F'][:,1]]-o['V'][o['F'][:,0]],o['V'][o['F'][:,2]]-o['V'][o['F'][:,0]])
    if (f*np.tile(N_,(4,1))[o['F'][:,0]]).sum()<0: o['F']=o['F'][:,::-1]
    o['stiff']=False; o.update(kw); return o
def teeth(x,y,wide=.0052,pitch=.0050):
    """a zip's teeth, painted on its strip (finish): light and dark, and how the light falls on them. Those of the one side lie between those of the other"""
    w=2*np.pi*y/pitch+np.where(x>0,np.pi,0); on=1-sm(wide*.62,wide*.80,np.abs(x)); return on*(.17*np.sin(w)-.16*np.exp(-(x/.0006)**2))-.30*(1-on),0*x,on*.22*np.cos(w)
def block(at,half,down=0.,part=3,**kw):
    """a little box of metal, seen from in front; down: how far its lower end comes forward"""
    V=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*half; V[:,2]+=np.where(V[:,1]<0,down,0); return dict(V=V+at,F=np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[1,5,7],[1,7,3],[0,2,6],[0,6,4]]),part=part,stiff=True,light=True,**kw)
def zipper(X,F_,y0,y1,wide=.0052,n=64):
    """a closed zip down the middle of the front, from y0 down to y1: straight, over the cloth all the way, with its slider and pull at the top"""
    y=np.linspace(y0,y1,n); z=np.max([[on_surface(X,F_,np.array([x,v]))[0][2] for v in y] for x in(-.005,0.,.005)],0); z=np.maximum(ndi.gaussian_filter1d(ndi.maximum_filter1d(z,3),2.,mode='nearest'),z)+.0008; prof=((-1.12,-.0024),(-1.,.0010),(-.3,.0021),(.3,.0021),(1.,.0010),(1.12,-.0024))
    V=np.stack([np.c_[np.full(n,x*wide),y,z+o] for x,o in prof]); flat=np.stack([np.broadcast_to(np.array([x*wide for x,_ in prof])[:,None],(6,n)),np.broadcast_to(y,(6,n))],2).reshape(-1,2)
    o=piece(V.reshape(-1,3),grid_faces(6,n),np.tile([0,0,1.],(6*n,1)),flat,3,light=True,stiff=False,paint=lambda a,b:teeth(a,b,wide)); tilt=(z[6]-z[1])/(y[6]-y[1]); top=np.array([0,y[1],z[1]+.0040])
    return [o,block(top,[.0046,.0062,.0024],-tilt*.0124),block(top-[0,.0150,tilt*.0150-.0022],[.0026,.0125,.0007],-tilt*.025)]
def buttons(C,xy,r,side=1,part=2): return [button(C.X,C.F,np.array([x,y,.5]),r,part=part,n=10) for x,y in xy]
