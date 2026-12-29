"""Hair cards: locks combed over a smooth skull, falling on neck and shoulders. Metres, Y up, facing +Z."""
import numpy as np, os, tempfile
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=HERE; CACHE=os.path.join(tempfile.gettempdir(),'hair-cache2'); os.makedirs(CACHE,exist_ok=True)
C0=np.array([0,.045,-.012])
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def dot(a,b): return (a*b).sum(-1,keepdims=True)
def flat(d,n): return d-n*dot(d,n)
def sph(L,d):
    """smooth functions on the sphere up to order L"""
    from scipy.special import sph_harm_y
    th=np.arccos(np.clip(d[:,1],-1,1)); ph=np.arctan2(d[:,0],d[:,2]); o=[];l_=[]
    for l in range(L+1):
        for m in range(l+1):
            y=sph_harm_y(l,m,th,ph); o.append(y.real); l_.append(l)
            if m: o.append(y.imag); l_.append(l)
    return np.stack(o,1),np.array(l_)
LINE=dict(her=([0,10,20,30,38,46,53,60,67,73,79,84,89,94,107,113,119,128,142,160,180],[.0928,.0934,.0926,.0912,.0868,.0812,.0742,.0650,.0520,.0370,.0255,.0245,.0330,.0530,.0540,.0350,.0100,-.010,-.026,-.034,-.035]),
          him=([0,12,24,33,42,51,59,67,74,79,86,90,94,108,114,120,128,142,160,180],[.1095,.1100,.1115,.1110,.1035,.0890,.0700,.0540,.0360,.0140,.0120,.0290,.0500,.0520,.0330,.0080,-.012,-.026,-.034,-.035]))
class Head:
    def __init__(s,who):
        s.who=who; d=s.d=dict(np.load(os.path.join(ROOT,f'head-{who}.npz'))); V,N,F=d['V'],d['N'],d['F']; ear=(d['earOutL']+d['earLowL'])/2; s.ear=np.array([.075,.022,-.027]) if who=='her' else np.array([.078,.016,-.030])
        rng=np.random.default_rng(0); a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2; t=np.repeat(np.arange(len(F)),np.maximum(3,(ar/1.0e-6).astype(int))); u=rng.random((len(t),2)); k=u.sum(1)>1; u[k]=1-u[k]; w=np.c_[1-u.sum(1),u]; s.P=(V[F[t]]*w[...,None]).sum(1); s.Q=nrm((N[F[t]]*w[...,None]).sum(1)); s.tree=cKDTree(s.P)
        # skull without ears: a smooth radius in every direction
        P,Q=s.P[::3],s.Q[::3]; e=((P[:,1]-s.ear[1])/.040)**2+((P[:,2]-s.ear[2])/.036)**2<1; m=(P[:,1]>-.045)&~(e&(np.abs(P[:,0])>.045))&((P[:,2]<.03)|(P[:,1]>.055)); q=P[m]-C0; r=np.linalg.norm(q,axis=1); ok=((q/r[:,None])*Q[m]).sum(1)>.25; q,r=q[ok],r[ok]
        A,l=sph(10,q/r[:,None]); reg=np.diag((l*(l+1.))**2*2e-3); co=np.linalg.solve(A.T@A+reg*len(r)/2e3,A.T@r); th,ph=np.meshgrid(np.linspace(0,np.pi,181),np.linspace(-np.pi,np.pi,361),indexing='ij'); D=np.stack([np.sin(th)*np.sin(ph),np.cos(th),np.sin(th)*np.cos(ph)],2); s.rad=(sph(10,D.reshape(-1,3))[0]@co).reshape(181,361); s.fit=float(np.std(A@co-r))
        kt=cKDTree(q/r[:,None]); dd,ii=kt.query(D.reshape(-1,3),k=60,workers=2); w=np.exp(-(dd/.055)**2); s.rad=s.rad+((w*(r-A@co)[ii]).sum(1)/(w.sum(1)+3.)).reshape(181,361)
        # distance to the skin on a grid
        s.o=np.array([-.33,-.42,-.24]); s.h=.003; n=(221,215,140); f=os.path.join(CACHE,f'sdf-{who}.npy')
        s.G=None
        if os.path.exists(f): G=np.load(f)
        else:
            from scipy.ndimage import label
            g=np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1).reshape(-1,3)*s.h+s.o; d,i=cKDTree(s.P[::6]).query(g,k=1,workers=2); near=((g-s.P[::6][i])*s.Q[::6][i]).sum(1); D=d.reshape(n); far=(D>.0036)&(np.abs(g[:,0]).reshape(n)<.288); l,_=label(far); out=(l==l[n[0]//2,-1,-1])
            G=np.where(out.ravel(),d,-d); k=d<=.0036; G[k]=near[k]; G=G.reshape(n).astype(np.float32); np.save(f,G)
        s.G=gaussian_filter(G,1.0).astype(np.float32); g=np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1).reshape(-1,3)*s.h+s.o; K=np.concatenate([s.skull(x)[0] for x in np.array_split(g,12)]).reshape(n)
        up=st(-.045,-.015,g[:,1]).reshape(n); K=np.where(up>0,K,.05); B=np.minimum(G,K+.03*(1-up)); s.B=gaussian_filter(B,2.2).astype(np.float32); s.H=gaussian_filter(B,7.).astype(np.float32); s.gB=[np.gradient(s.B,s.h,axis=i) for i in range(3)]; s.gH=[np.gradient(s.H,s.h,axis=i) for i in range(3)]
    def skin(s,X,workers=2):
        """exact enough distance to the skin (above 0 outside) and its normal"""
        d,i=s.tree.query(X,k=1,workers=workers,distance_upper_bound=.045); no=~np.isfinite(d); i=np.where(no,0,i); d=np.where(no,.045,d); q=X-s.P[i];   # (far off it is enough to know that)
        a=np.where(no,-.045,(q*s.Q[i]).sum(1)); a2=a.copy(); k=(a<0)&(d>.003)   # (past a sharp edge the nearest skin can face away though the point is well outside: the grid knows)
        if s.G is not None and k.any(): j=np.where(k)[0]; out=s.grid(s.G,X[j])>.0015; a2[j[out]]=d[j[out]]
        return np.where((d<.004)&(a2==a),a,np.where(a2>0,d,-d)),s.Q[i]
    def radius(s,d):
        th=np.arccos(np.clip(d[...,1],-1,1))/np.pi*180; ph=(np.arctan2(d[...,0],d[...,2])+np.pi)/(2*np.pi)*360; return map_coordinates(s.rad,[th.ravel(),ph.ravel()],order=1,mode='nearest').reshape(th.shape)
    def skull(s,X):
        q=X-C0; r=np.linalg.norm(q,axis=-1); d=q/np.maximum(r,1e-6)[...,None]; return r-s.radius(d),d
    def on(s,D,h=0.):
        """the point of the skull in direction D, h above it"""
        D=nrm(D); r=s.radius(D); X=C0+D*r[...,None]; n=s.skull_n(D); return X+n*np.asarray(h)[...,None] if np.ndim(h) else X+n*h
    def skull_n(s,D):
        D=nrm(D); a=nrm(np.cross(D,np.where(np.abs(D[...,1:2])>.9,[1.,0,0],[0,1.,0]))); b=np.cross(D,a); e=.03; p=lambda q:nrm(q)*s.radius(nrm(q))[...,None]; u=p(D+a*e)-p(D-a*e); v=p(D+b*e)-p(D-b*e); n=nrm(np.cross(u,v)); return n*np.sign(dot(n,D))
    def grid(s,A,X): return map_coordinates(A,((X-s.o)/s.h).reshape(-1,3).T,order=1,mode='nearest').reshape(X.shape[:-1])
    def body(s,X): return s.grid(s.B,X),nrm(np.stack([s.grid(g,X) for g in s.gB],-1))
    def hull(s,X): return nrm(np.stack([s.grid(g,X) for g in s.gH],-1))
    def az(s,X): return np.degrees(np.arctan2(np.abs(X[...,0]),X[...,2]+.012))
    def line(s,X):
        """above 0 where hair grows"""
        return X[...,1]-np.interp(s.az(X),*LINE[s.who])
    def edge(s,a,h=0.):
        """points of the hairline at the angles a (degrees, + = her left)"""
        y=np.interp(np.abs(a),*LINE[s.who]); r=np.radians(a); X=np.stack([np.sin(r)*.08,y,np.cos(r)*.08-.012],-1)
        for _ in range(12): X=s.on(X-C0); q=np.hypot(X[...,0],X[...,2]+.012); X=np.stack([np.sin(r)*q,y,np.cos(r)*q-.012],-1)
        return X
    def roots(s,gap,seed=0,lo=.0,hi=1.,where=None):
        """points of the scalp evenly apart"""
        rng=np.random.default_rng(seed); n=60000 if not np.isscalar(gap) else 26000 if gap>.0045 else 90000; y=rng.uniform(-.75,1,n); a=rng.uniform(-np.pi,np.pi,n); r=np.sqrt(1-y*y); X=s.on(np.stack([r*np.sin(a),y,r*np.cos(a)],1)); l=s.line(X); m=(l>lo)&(l<hi); X=X[m]
        if where is not None: X=X[where(X)]
        g=gap(X) if callable(gap) else np.full(len(X),gap); t=cKDTree(X); live=np.ones(len(X),bool); keep=[]
        for i in range(len(X)):
            if live[i]: keep.append(i); live[t.query_ball_point(X[i],g[i])]=False
        return X[keep]
# ---------------------------------------------------------------- growing
def grow(H,R,D0,L,height,field,turn=.03,cling=.75,M=64,free=(.015,.055),smooth=2.2,contact=True,hug=.8):
    """locks from R going off along D0; height(s, X) = how far above the head each point wants to lie; field(X, s, d) = where the comb and the fall pull"""
    n=len(R); L=np.asarray(L)*np.ones(n); ds=(L/M)[:,None]; N0=nrm(R-C0); N0=H.skull_n(R-C0); d=nrm(D0); X=R+N0*.0006; path=[X]; k=1-np.exp(-ds/turn)
    for i in range(M):
        s=(i+1)/M*L; f=nrm(field(X,s,d)); q,g=H.body(X); w=height(s,X); tc=st(.004,0,q-w)[:,None]*st(.01,.03,s)[:,None]*(dot(f,g)<0); f=nrm(f-g*dot(f,g)*tc*.96); d=nrm(d+(f-d)*k); Y=X+d*ds; q,g=H.body(Y); w=height(s,Y); up=st(free[0],free[1],Y[:,1]); c=np.where(q<w,1. if contact else 0,cling*up)[:,None]; Y=Y+g*((w-q)[:,None]*c); d=nrm(nrm(Y-X)*.7+d*.3); d=nrm(d-g*np.maximum(dot(d,g),0)*(up*hug*st(.02,.06,s))[:,None]); X=Y; path.append(X)
    P=np.stack(path,1); Q=gaussian_filter1d(P,smooth,axis=1,mode='nearest'); Q[:,0]=P[:,0]; e=st(0,4,np.arange(M+1))[None,:,None]; e2=st(M,M-4,np.arange(M+1))[None,:,None]; return P*(1-e*e2)+Q*(e*e2)
EAR=dict(her=(.020,-.029,.031,.024),him=(.010,-.033,.036,.027)) # middle (y, z) and half size of the ear, seen from the side
def ear_r(H,X,m=0.):
    """below 1 inside the outline of the ear; and the way out of it"""
    y,z,a,b=EAR[H.who]; e=np.stack([0*X[...,0],(X[...,1]-y)/(a+m),(X[...,2]-z)/(b+m)],-1); r=np.linalg.norm(e,axis=-1); r=np.where(np.abs(X[...,0])>.045,r,9.); return r,e/np.maximum(np.linalg.norm(e,axis=-1,keepdims=True),1e-6)
def off_ear(H,P,m=.004):
    """stops a lock before it runs onto the ear"""
    r,_=ear_r(H,P,m); return cut(P,(r>1)|(np.cumsum(r<1,1)<1))
def over_ear(H,P,m=.0095,rounds=5):
    """leads combed-back hair over the top of the ear"""
    y,z,a,b=EAR[H.who]; q0,_=H.skull(P); P=P.copy()
    for k in range(rounds):
        r,e=ear_r(H,P,m); inn=r<1
        if not inn.any(): break
        e2=nrm(e*[0,1,1]+np.array([0,.9,.12])*(1.02-np.minimum(r,1))[...,None]*2); T=np.stack([P[...,0],y+e2[...,1]*(a+m)*1.01,z+e2[...,2]*(b+m)*1.01],-1); N=np.where(inn[...,None],T,P); Q=gaussian_filter1d(N,3.,axis=1,mode='nearest'); Q[:,0]=N[:,0]; Q[:,-1]=N[:,-1]; ch=(np.abs(Q-P).sum(-1)>1e-5); D=Q-C0; X=H.on(D)+H.skull_n(D)*np.maximum(q0,.001)[...,None]; near=st(2.6,1.9,ear_r(H,Q,m)[0])[...,None]*ch[...,None]; P=Q*(1-near)+X*near
    return P
def arc(P): return np.concatenate([np.zeros((len(P),1)),np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=2),1)],1)
def cut(P,ok):
    """keep each lock only as far as ok (n, points) stays true"""
    n,m=ok.shape; bad=~ok; bad[:,0]=False; e=np.where(bad.any(1),bad.argmax(1),m-1).astype(float); t=np.linspace(0,1,m)[None]*e[:,None]; i=np.minimum(t.astype(int),m-2); u=(t-i)[...,None]; r=np.arange(n)[:,None]; return P[r,i]*(1-u)+P[r,i+1]*u
def head(who):
    """the head with everything worked out, kept for next time"""
    import pickle; f=os.path.join(CACHE,f'head-{who}.pkl')
    try:
        t,h=pickle.load(open(f,'rb'))
        if t==KEEP: h.__class__=Head; return h
    except Exception: pass
    h=Head(who); pickle.dump((KEEP,h),open(f,'wb'),4); return h
KEEP=3
def wavy(H,P,amp,length,phase,start=.03,full=.10,lift=.6,env=None):
    """S-shaped waves, side to side and in and out"""
    s=arc(P); T=nrm(np.gradient(P,axis=1)); n=H.hull(P); b=nrm(np.cross(T,n)); amp=np.asarray(amp)*np.ones(len(P)); length=np.asarray(length)*np.ones(len(P)); e=(st(start,full,s) if env is None else env(P,s))*amp[:,None]; a=2*np.pi*s/length[:,None]+np.asarray(phase)[:,None]; return P+b*(e*np.sin(a))[...,None]+n*(e*lift*(np.cos(a)+.6))[...,None]
def clumps(H,Ps,s0s,k,seed=0,pull=.6,at=.03,span=(-.06,.06),reach=.45):
    """draws neighbouring locks together into k larger ones; gives the number of the group of each lock and how far each point is below the ear"""
    from scipy.cluster.vq import kmeans2
    U=np.concatenate([arc(P)-s0[:,None] for P,s0 in zip(Ps,s0s)]); P=np.concatenate(Ps); n,m=U.shape; g=np.arange(n)[:,None]
    j=np.clip((U<at).sum(1),0,m-1); X=P[np.arange(n),j]; c,l=kmeans2(X,k,minit='++',seed=seed); u=np.linspace(-.12,.34,60); Q=np.stack([np.stack([np.interp(u,U[i],P[i,:,c_]) for c_ in range(3)],1) for i in range(n)]); ok=np.stack([(u>=U[i,0])&(u<=U[i,-1]) for i in range(n)]); O=P.copy(); Hn=H.hull(P)
    for q in range(k):
        i=np.where(l==q)[0]
        if len(i)<2: continue
        w=ok[i].astype(float)+1e-3; ce=(Q[i]*w[...,None]).sum(0)/w.sum(0)[:,None]; ce=gaussian_filter1d(ce,2,axis=0,mode='nearest')
        for a in i:
            t=np.stack([np.interp(U[a],u,ce[:,c_]) for c_ in range(3)],1); v=flat(t-P[a],Hn[a]); e=pull*st(*span,U[a]); O[a]=P[a]+v*e[:,None]
    o=[];b=0
    for p in Ps: o.append(O[b:b+len(p)]); b+=len(p)
    ls=np.split(l,np.cumsum([len(p) for p in Ps])[:-1]); us=np.split(U,np.cumsum([len(p) for p in Ps])[:-1]); return o,ls,us
def noise3(X,f,seed):
    """one slow random number for places close together"""
    rng=np.random.default_rng(seed); o=0
    for _ in range(4): k=rng.normal(size=3); k=k/np.linalg.norm(k)*f*rng.uniform(.7,1.4)*2*np.pi; o=o+np.sin(X@k+rng.uniform(0,6.28))
    return o/2
# ---------------------------------------------------------------- cards
COL={0:(0.,1.),1:(1.,1.),2:(2.,1.),3:(3.,1.),4:(4.,1.),5:(5.,1.),7:(7.,1.)}
def level(H,Q):
    """which way hair faces: out from the head; and from the chin down out from the neck, not up from the shoulders it lies on, or the light would jump there"""
    n=H.hull(Q); r=nrm((Q-np.array([0,0,-.035]))*np.array([1.,0,1.])+1e-6); k=st(.035,-.045,Q[...,1])[...,None]*.85; return nrm(n*(1-k)+r*k)
def cards(H,P,w,strip,seg=10,cols=1,root=.6,tip=1.,bow=.10,rnd=.30,wrap=None,twist=0.,out=None,seed=0,loose=1.,lay=None,v=(0.,1.),tuft=None,hullmix=1.,spread=.12,even=1.8,twenv=None,tilt=0.,lspan=None,crowd=0.,late=0.):
    """flat strips along the paths, lying on the head, a little rounded across"""
    rng=np.random.default_rng(seed); n=len(P); s=arc(P); tt=np.linspace(0,1,seg+1); L=s[:,-1:]; idx=np.arange(P.shape[1]); Q=np.empty((n,seg+1,3))
    G=nrm(np.gradient(gaussian_filter1d(P,1.2,axis=1,mode='nearest'),axis=1)); be=np.linalg.norm(np.diff(G,axis=1),axis=2); be=gaussian_filter1d(be,2.,axis=1,mode='nearest'); le=np.diff(s,axis=1); we=le/np.maximum(L,1e-6)*(1+crowd*st(.19,.10,(s[:,1:]+s[:,:-1])/2))+even*be/np.maximum(be.sum(1,keepdims=True),.25); we=we*(1+late*st(.09,.21,(s[:,1:]+s[:,:-1])/2)); we=np.c_[np.zeros(n),np.cumsum(we,1)]; we/=we[:,-1:]; tv=np.empty((n,seg+1))
    for i in range(n):
        tv[i]=np.interp(tt,we[i],s[i])
        for c in range(3): Q[i,:,c]=np.interp(tv[i],s[i],P[i,:,c])
    tv=tv/np.maximum(L,1e-9)
    T=nrm(np.gradient(Q,axis=1)); nn=(level(H,Q) if out is None else out(Q)); nn=nn+(0 if wrap is None else wrap(Q)); nn=nrm(flat(nn,T))
    for _ in range(2): nn[:,1:-1]=nrm(nn[:,1:-1]*2+nn[:,2:]+nn[:,:-2])
    nn=nrm(flat(nn,T)); si=np.cross(T,nn); tw=(rng.normal(0,1,n)*twist)[:,None,None]*(st(0,.3,tv) if twenv is None else twenv(Q))[...,None]+tilt; a,b=np.cos(tw),np.sin(tw); si,face=si*a+nn*b,nn*a-si*b
    W=(np.asarray(w)*np.ones(n))[:,None]*(root+(1-root)*st(0,spread,tv))*(1+(tip-1)*st(.4,1,tv)); strip=np.asarray(strip)*np.ones(n,int); k=cols+1; Vv=[];Nn=[];Uv=[]; v0,v1=v
    for c in range(k):
        x=c/cols*2-1; Vv.append(Q+si*(W*x/2)[...,None]-face*(W*bow*x*x)[...,None]); Nn.append(nrm(nn*hullmix+face*(1-hullmix)+si*x*rnd))
        if tuft is None: u=(strip[:,None]+.5+x*.485)/8*np.ones((n,seg+1)); vv=v0+(v1-v0)*tv
        else: u=(6+.25+x*.245)/8*np.ones((n,seg+1)); vv=(np.asarray(tuft)[:,None]+.02+.96*tv)/8
        Uv.append(np.stack([u,vv],2))
    m=(seg+1)*k; f=lambda a:np.stack(a,2).reshape(n*m,-1); I=np.arange(n*m).reshape(n,seg+1,k); q=[]
    for c in range(cols): a,b,d,e=I[:,:-1,c],I[:,:-1,c+1],I[:,1:,c],I[:,1:,c+1]; q+=[np.stack([a,d,b],2),np.stack([b,d,e],2)]
    lo=(np.asarray(loose)*np.ones(n))[:,None]*st(0,1,tv if lspan is None else lspan[0][:,None]+(lspan[1]-lspan[0])[:,None]*tv)
    return dict(V=f(Vv),N=f(Nn),T=np.repeat(T[:,:,None],k,2).reshape(-1,3),uv=f(Uv),F=np.stack(q,3-1).reshape(-1,3),loose=np.repeat(lo[:,:,None],k,2).ravel(),rand=np.repeat(rng.random(n),m),al=np.repeat((tv*L)[:,:,None],k,2).ravel())
def along(P,seg,even=1.8,crowd=0.):
    """each path at seg+1 places, closer together where it bends; and how far along each is, 0..1"""
    n=len(P); s=arc(P); tt=np.linspace(0,1,seg+1); L=s[:,-1:]; Q=np.empty((n,seg+1,3)); G=nrm(np.gradient(gaussian_filter1d(P,1.2,axis=1,mode='nearest'),axis=1)); be=np.linalg.norm(np.diff(G,axis=1),axis=2); be=gaussian_filter1d(be,2.,axis=1,mode='nearest'); le=np.diff(s,axis=1); we=le/np.maximum(L,1e-6)*(1+crowd*st(.19,.10,(s[:,1:]+s[:,:-1])/2))+even*be/np.maximum(be.sum(1,keepdims=True),.25); we=np.c_[np.zeros(n),np.cumsum(we,1)]; we/=we[:,-1:]; tv=np.empty((n,seg+1))
    for i in range(n):
        tv[i]=np.interp(tt,we[i],s[i])
        for c in range(3): Q[i,:,c]=np.interp(tv[i],s[i],P[i,:,c])
    return Q,tv/np.maximum(L,1e-9),L
ARCH=np.radians([196.,150.,90.,30.,-16.]); FLAT=np.radians([180.,90.,0.]); FIVE=ARCH; SEVEN=np.radians([198.,162.,126.,90.,54.,18.,-18.])
def tresses(H,P,w,strip,th=.42,seg=10,arch=ARCH,root=.62,belly=.30,tip=.22,taper=.55,point=1.5,wrap=None,out=None,twist=0.,twenv=None,tilt=0.,seed=0,loose=1.,lspan=None,v=(0.,1.),even=1.8,crowd=0.,rise=.012,gap=.46,sink=.0,bias=0.,round_=.85):
    """thick shaped locks along the paths: each is a long rounded body, thin where it grows, full in the middle and drawn out to a point, with its sides in the dark. w: how wide (metres), th: how thick of half that"""
    rng=np.random.default_rng(seed); n=len(P); Q,tv,L=along(P,seg,even,crowd); T=nrm(np.gradient(Q,axis=1)); nn=(level(H,Q) if out is None else out(Q)); nn=nn+(0 if wrap is None else wrap(Q)); nn=nrm(flat(nn,T))
    for _ in range(2): nn[:,1:-1]=nrm(nn[:,1:-1]*2+nn[:,2:]+nn[:,:-2])
    nn=nrm(flat(nn,T)); si=np.cross(T,nn); tw=(rng.normal(0,1,n)*twist)[:,None,None]*(st(0,.3,tv) if twenv is None else twenv(Q))[...,None]+tilt; a,b=np.cos(tw),np.sin(tw); si,face=si*a+nn*b,nn*a-si*b
    sm=(tv*L); W=(np.asarray(w)*np.ones(n))[:,None]*(root+(1-root)*st(0,belly,tv))*(1-(1-tip)*np.clip((tv-taper)/(1-taper),0,1)**point); D=W*.5*np.asarray(th)*(.25+.75*st(0,rise,sm)); strip=np.asarray(strip)*np.ones(n,int); k=len(arch); Vv=[];Nn=[];Uv=[];Cr=[]; v0,v1=v
    for c in range(k):
        q=arch[c]; x,z=np.cos(q),np.sin(q); Vv.append(Q-si*(W*.5*x)[...,None]+face*(D*z-sink*W)[...,None]); m=nrm(-si*(x*round_)+face*(max(z,-.1)+.30)); Nn.append(m); u=c/(k-1)*2-1; Uv.append(np.stack([(strip[:,None]+.5+u*.485)/8*np.ones((n,seg+1)),v0+(v1-v0)*tv],2)); Cr.append((gap+(1-gap)*max(0.,z)**.7)*np.ones((n,seg+1)))
    m=(seg+1)*k; f=lambda a:np.stack(a,2).reshape(n*m,-1); I=np.arange(n*m).reshape(n,seg+1,k); q=[]
    for c in range(k-1): a,b,d,e=I[:,:-1,c],I[:,:-1,c+1],I[:,1:,c],I[:,1:,c+1]; q+=[np.stack([a,d,b],2),np.stack([b,d,e],2)]
    lo=(np.asarray(loose)*np.ones(n))[:,None]*st(0,1,tv if lspan is None else lspan[0][:,None]+(lspan[1]-lspan[0])[:,None]*tv)
    return dict(V=f(Vv),N=f(Nn),T=np.repeat(T[:,:,None],k,2).reshape(-1,3),uv=f(Uv),F=np.stack(q,3-1).reshape(-1,3),loose=np.repeat(lo[:,:,None],k,2).ravel(),rand=np.repeat(rng.random(n),m),al=np.repeat(sm[:,:,None],k,2).ravel(),crest=np.stack(Cr,2).ravel())
def plaits(H,P,r,seed=0,per=.150,step=.0150,ring=7,tip=.55,out=None):
    """round braids along the paths, one closed body each with the picture of a plait round it (the plait meets itself every `per` metres)"""
    rng=np.random.default_rng(seed); s=arc(P); L=s[:,-1]; r=np.asarray(r)*np.ones(len(P)); V=[];N=[];T=[];uv=[];F=[];lo=[];al=[];rd=[];cr=[]; b=0; th=np.linspace(0,2*np.pi,ring)
    for i in range(len(P)):
        g=np.arange(0,L[i],step); g=np.r_[g[:-1] if L[i]-g[-1]<step*.4 and len(g)>2 else g,L[i]]; m=len(g); X=np.stack([np.interp(g,s[i],P[i,:,c]) for c in range(3)],1); t=nrm(np.gradient(X,axis=0)); n=nrm(flat(level(H,X[None])[0],t)); n=nrm(flat(gaussian_filter1d(n,1.5,axis=0,mode='nearest'),t)); B=np.cross(t,n); R=r[i]*(.80+.20*st(0,.02,g))*(1-(1-tip)*st(.55,1.,g/L[i])); O=np.cos(th)[None,:,None]*B[:,None]+np.sin(th)[None,:,None]*n[:,None]; V.append((X[:,None]+O*(R[:,None]*np.where(np.sin(th)<0,.85,1.)[None])[...,None]).reshape(-1,3)); N.append(O.reshape(-1,3)); T.append(np.repeat(t,ring,0)); u=np.abs(((th/np.pi)%2)-1); u=np.where(th>2*np.pi-1e-6,1.,u); v=g/per; v=np.abs(((v+1)%2)-1)
        uv.append(np.stack([np.broadcast_to((6.5+.5*(.07+.86*u))/8,(m,ring)),np.broadcast_to(np.clip(v,.001,.999)[:,None],(m,ring))],2).reshape(-1,2)); I=np.arange(m*ring).reshape(m,ring)+b; A,B_,C,D=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(); F.append(np.r_[np.stack([A,C,B_],1),np.stack([B_,C,D],1)]); b+=m*ring; lo.append(np.repeat(st(0,1,g/L[i]),ring)); al.append(np.repeat(g,ring)); rd.append(np.full(m*ring,rng.random())); cr.append(np.broadcast_to((.36+.64*np.clip(np.sin(th)*.8+.45,0,1))[None],(m,ring)).ravel())
    c=np.concatenate; return dict(V=c(V),N=c(N),T=c(T),uv=c(uv),F=c(F),loose=c(lo),al=c(al),rand=c(rd),crest=c(cr))
def cap(H,pole=None,K=108,rows=9,thick=.0032,flow=None,edge_h=.0009,vlen=.24,low=0.,dmin=0.):
    """the smooth base: a closed sheet on the skull from the hairline (soft edge) up to the crown or the parting"""
    a=np.linspace(-180,180,K+1); E=H.edge(a); E[-1]=E[0]; E[:,1]-=.0012; D=nrm(E-C0); a0,a1=(np.array([0,.085,-.040]),np.array([0,.085,-.045])) if pole is None else [np.asarray(x)-C0 for x in pole]
    ab=a1-a0; t=np.clip(((E-C0-a0)*ab).sum(1)/(ab@ab),0,1); po=nrm(a0+t[:,None]*ab); r=np.linspace(0,1,rows+1)**1.0; X=[]
    r=np.r_[0,.035,.09,np.linspace(.2,1,rows-2)]
    for q in r: X.append(H.on(D*(1-q)+po*q))
    X=np.stack(X,1); s=arc(X); n=H.skull_n(X-C0); h=edge_h+(thick-edge_h)*st(0,.03,s); X=X+n*h[...,None]
    q,g=H.skin(X.reshape(-1,3)); q=q.reshape(h.shape); X=X+g.reshape(X.shape)*np.maximum(h-q,0)[...,None]*(q>-.02)[...,None]
    tri=np.abs((np.arange(K+1)/3)%2-1)[:,None]*np.ones((1,len(r))); u=(5.5+(tri-.5)*.94)/8; v=np.clip(s/vlen,0,.93); T=(np.gradient(X,axis=1) if flow is None else flow(X)); T=nrm(flat(T,n)); m=len(r); I=np.arange((K+1)*m).reshape(K+1,m); A,B,C,D_=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(); F=np.r_[np.stack([A,B,C],1),np.stack([B,D_,C],1)]
    N=(K+1)*m; return dict(V=X.reshape(-1,3),N=n.reshape(-1,3),T=T.reshape(-1,3),uv=np.stack([u,v],2).reshape(-1,2),F=F,loose=np.zeros(N),rand=np.full(N,.42),dmin=dmin,al=s.ravel(),crest=np.full(N,.62))
def above(H,P,want):
    """lifts every point to at least want above the skull and the skin, so that nothing sinks into the smooth base"""
    P=P.copy()
    for _ in range(2):
        q,d=H.skull(P); m=ear_r(H,P,.0)[0]>1; P=P+d*(np.maximum(want-q,0)*m)[...,None]; s=P.shape; q,g=H.skin(P.reshape(-1,3)); P=P+g.reshape(s)*np.maximum(want-q.reshape(s[:-1]),0)[...,None]*(q.reshape(s[:-1])>-.02)[...,None]
    return P
def edge_dist(H,X):
    if not hasattr(H,'_e'): H._e=cKDTree(H.edge(np.arange(-180,180,1.)))
    return H._e.query(X)[0]
def clear(H,V,F,margin=.0008,rounds=7):
    """moves points out until no triangle touches the skin"""
    B=np.array([[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5],[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6]]); live=np.arange(len(F)); V=V.copy()
    for _ in range(rounds):
        f=F[live]; X=np.einsum('kj,njd->nkd',B,V[f]); q,g=H.skin(X.reshape(-1,3)); q=q.reshape(len(f),-1); g=g.reshape(len(f),-1,3); need=np.where(q>-.035,np.maximum(margin-q,0),0); hit=need.max(1)>1e-5
        if not hit.any(): break
        i=need.argmax(1); r=np.arange(len(f)); mv=g[r,i]*need.max(1)[:,None]*1.05; A=np.zeros_like(V); W=np.zeros(len(V))
        for c in range(3):
            v=f[hit][:,c]; n=np.linalg.norm(mv[hit],axis=1); o=np.argsort(n); better=n[o]>W[v[o]]; A[v[o][better]]=mv[hit][o][better]; W[v[o][better]]=n[o][better]
        V+=A; live=np.where((W>0)[F].any(1))[0]
    N=H.hull(V); live=np.arange(len(F))
    for _ in range(16): # what is left sits in the folds of the ear: straight out
        f=F[live]; X=np.einsum('kj,njd->nkd',B,V[f]); q=H.skin(X.reshape(-1,3))[0].reshape(len(f),-1); bad=((q<margin*.6)&(q>-.035)).any(1)
        if not bad.any(): break
        i=np.unique(f[bad]); V[i]+=N[i]*.0008; w=np.zeros(len(V),bool); w[i]=True; live=np.where(w[F].any(1))[0]
    return V
def comb_to(H,R,G,height,M=48,ring=.008,out=.006,bump=0.):
    """hair combed over the head from the roots R to the tie at G"""
    d0=nrm(R-C0); d1=nrm(G-C0)[None]*np.ones((len(R),1)); w=np.arccos(np.clip((d0*d1).sum(1),-1,.99999))[:,None]; t=np.linspace(0,1,M+1); D=np.stack([(np.sin((1-u)*w)*d0+np.sin(u*w)*d1)/np.sin(w) for u in t],1); X=H.on(D); n=H.skull_n(D); s=arc(X); L=s[:,-1:]; h=height[:,None]*(1-np.exp(-s/.022))+.0008+bump*np.sin(np.pi*np.clip(t,0,1))[None]*st(.03,.10,L); P=X+n*h[...,None]
    nG=H.skull_n(d1[:1])[0]; a=nrm(flat(P[:,-6]-G,nG)); E=G+a*(ring*(.55+.9*height/height.max()))[:,None]+nG*(out+height)[:,None]; e=st(.80,1.,t)[None,:,None]*1.; e=np.clip((s-(L-.030))/.030,0,1)[...,None]; e=e*e*(3-2*e); T=P*(1-e)+E[:,None]*e; q,g=H.body(T); T=T+g*np.maximum(np.minimum(h,.004)-q,0)[...,None]; T=over_ear(H,T); return gaussian_filter1d(T,1.5,axis=1,mode='nearest'),nG
def bundle(H,G,axis,L,n,r0=.009,r1=.024,seed=0,turn=.055,wave=(0,.13),ends=.25,h=.020,field=None,rise=.02,rtip=.35,taper=(.55,1.)):
    """a tail: every lock keeps its place round one falling line; gives the paths and which way is out"""
    rng=np.random.default_rng(seed); f=field or (lambda X,s,d:np.array([0,-1.,0])+0*X); C=grow(H,G[None],axis[None],np.array([L]),lambda s,X:np.array([h]),f,M=96,turn=turn,cling=0.,hug=0.)[0]; s=arc(C[None])[0]; T=nrm(np.gradient(C,axis=0)); u=nrm(np.cross(T,[1.,0,0])); b=np.cross(u,T)
    a=rng.uniform(0,2*np.pi,n); q=np.sqrt(np.linspace(.02,1,n)); r=r0+(r1-r0)*st(0,.45,s/L); r=r*(1-(1-rtip)*st(*taper,s/L)); ph=rng.normal(0,.35,n); o=np.cos(a)[:,None,None]*b[None]+np.sin(a)[:,None,None]*u[None]; P=C[None]+o*(q[:,None]*r[None])[...,None]
    if wave[0]: w=2*np.pi*s[None]/wave[1]+ph[:,None]; e=wave[0]*st(.02,.12,s)[None]; P=P+b[None]*(e*np.sin(w))[...,None]+u[None]*(e*.5*np.cos(w))[...,None]
    P=cut(P,s[None]<=(L*(1-ends*rng.random(n)**1.4))[:,None]); return P,q,o,C
def bun(H,c,ax,r,n=46,seed=0,flatten=.78,w=.017,seg=12):
    """a coil of hair round the axis ax"""
    rng=np.random.default_rng(seed); u=nrm(np.cross(ax,[0,1.,0.1])); v=np.cross(ax,u); ms=[]; E=lambda a,p,k:(np.cos(a)*np.sin(p))[...,None]*u+(np.sin(a)*np.sin(p))[...,None]*v+(np.cos(p)*flatten)[...,None]*ax
    a,p=np.meshgrid(np.linspace(0,2*np.pi,19),np.linspace(.0,2.5,9),indexing='ij'); O=E(a,p,0); X=c+O*(r*.86); I=np.arange(19*9).reshape(19,9); A,B,C,D=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(); T=np.gradient(X,axis=0); f=lambda x:x.reshape(-1,x.shape[-1]); N=19*9
    ms.append(dict(V=f(X),N=nrm(f(O)),T=nrm(f(T)+1e-9),uv=f(np.stack([(5.05+.9*p/2.5)/8,.1+.8*a/(2*np.pi)],2)),F=np.r_[np.stack([A,C,B],1),np.stack([B,C,D],1)],loose=np.zeros(N),rand=np.full(N,.4)))
    for li,(m,k) in enumerate(((n//2,.93),(n-n//2,1.02))):
        a0=rng.uniform(0,6.28,m); p0=np.linspace(2.1,.30,m)+rng.normal(0,.05,m); da=rng.uniform(1.7,2.7,m); t=np.linspace(0,1,40)[None]; A=a0[:,None]+da[:,None]*t; Q=np.clip(p0[:,None]-.42*t+.10*np.sin(t*5+a0[:,None]),.06,2.4); O=E(A,Q,0); P=c+O*(r*k*(1+.05*rng.random(m))*1.)[:,None,None]*(1-.10*(st(.15,0,t)+st(.85,1,t)))[...,None]; ms.append((P,O))
    return ms
def join(L):
    o={k:np.concatenate([l[k] for l in L]) for k in('V','N','T','uv','loose','rand')}; b=0; f=[]
    for l in L: f.append(l['F']+b); b+=len(l['V'])
    o['al']=np.concatenate([l.get('al',np.full(len(l['V']),9.)) for l in L]); o['crest']=np.concatenate([l.get('crest',np.ones(len(l['V']))) for l in L]); o['F']=np.concatenate(f); o['dmin']=np.concatenate([np.full(len(l['V']),l.get('dmin',0.)) for l in L]); return o
def light(m,d): m['dmin']=d; return m
def finish(H,m,sit,margin=.0008):
    """nothing in the skin; how deep every point lies"""
    from studio import hairmesh, openness
    V=m['V']; fast=bool(os.environ.get('FAST')); n1,n2=(40,8) if fast else (160,110)
    for _ in range(3): q,g=H.skin(V); V=V+g*np.maximum(margin-q,0)[:,None]*(q>-.03)[:,None]
    V=m['V']=clear(H,V,m['F'],margin); a=m['F']; ar=np.linalg.norm(np.cross(V[a[:,1]]-V[a[:,0]],V[a[:,2]]-V[a[:,0]]),axis=1); m['F']=a[ar>1e-10]; m['N']=nrm(m['N']); m['T']=nrm(m['T'])
    m['depth']=np.ones(len(V)); o=openness(sit.skin()+[hairmesh(m)],V+m['N']*.0025,m['N'],n1,110.); lo,hi=np.quantile(o,[.03,.93]); m['depth']=np.maximum(.3+.7*np.clip((o-lo)/(hi-lo),0,1)**.85,m.pop('dmin'))*m.pop('crest',1.); sao=openness(sit.skin()+[hairmesh(m)],sit.V+sit.N*.002,sit.N,n2,200.); base=openness(sit.skin(),sit.V+sit.N*.002,sit.N,n2,200.); m['_skin']=np.clip(sao/np.maximum(base,.05),0,1); return m
