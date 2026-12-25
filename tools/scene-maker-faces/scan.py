"""Our head laid onto the face of a scan (USC ICT-FaceKit, MIT; licence in public/scene-maker/assets/people/ICT-FaceKit-LICENSE.txt), once, so that every face that kit can be mixed into is ours as well:
which place of the scan each of our points lies on. The points, the lids, the lips' painted edge, the pictures and every movement stay ours. Face only: skull, ears, back and neck stay as they are, and the face runs into them.
  python3 scan.py            lays it (a minute) and writes scan.npz beside the data
Needs the kit's FaceXModel (generic_neutral_mesh.obj, identity000-039.obj) and what lab.py needs. Paths: at the top."""
import os; from lab import *; import finish, scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
KIT=os.environ.get('ICT','/home/claude/w/newbase/ICT-FaceKit/FaceXModel/'); WORK=os.environ.get('ICTWORK','/home/claude/w/ictwork/')
SKIN=11248   # (the kit's points: its face to 9408, its head and neck to 11247, then the mouth's inside, sockets, teeth, eyes)
EYES=((21451,23021),(23021,24591))
# the 68 places the kit gives, by point: 17-26 brows, 27-35 nose, 36-47 lids, 48-59 the lips' edge, 60-67 where they meet
LAND=[1225,1888,1052,367,1719,1722,2199,1447,966,3661,4390,3927,3924,2608,3272,4088,3443,268,493,1914,2044,1401,3615,4240,4114,2734,2509,978,4527,4942,4857,1140,2075,1147,4269,3360,1507,1542,1537,1528,1518,1511,3742,3751,3756,3721,3725,3732,5708,5695,2081,0,4275,6200,6213,6346,6461,5518,5957,5841,5702,5711,5533,6216,6207,6470,5517,5966]
def kit():
    f=WORK+'ict.npz'
    if not os.path.exists(f):
        def load(p,faces=False):
            V,F=[],[]
            for l in open(p):
                if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
                elif faces and l.startswith('f '): q=[int(t.split('/')[0])-1 for t in l.split()[1:]]; F+=[(q[0],q[i],q[i+1]) for i in range(1,len(q)-1)]
            return np.array(V,np.float32),np.array(F,np.int32)
        N,F=load(KIT+'generic_neutral_mesh.obj',True); np.savez(f,N=N,F=F,I=np.stack([load(KIT+'identity%03d.obj'%i)[0]-N for i in range(40)]))
    z=np.load(f); return z['N'].astype(float),z['F'],z['I'].astype(float)
def closest(X,A,B,C):
    """the nearest place of the triangles A B C to each X (same length) -> weights"""
    ab,ac,ap=B-A,C-A,X-A; d1,d2=(ab*ap).sum(-1),(ac*ap).sum(-1); bp=X-B; d3,d4=(ab*bp).sum(-1),(ac*bp).sum(-1); cp=X-C; d5,d6=(ab*cp).sum(-1),(ac*cp).sum(-1); va,vb,vc=d3*d6-d5*d4,d5*d2-d1*d6,d1*d4-d3*d2; s=va+vb+vc; s=np.where(np.abs(s)<1e-30,1e-30,s); v,w=vb/s,vc/s
    out=np.stack([1-v-w,v,w],-1); e=lambda n,d:np.clip(n/np.where(np.abs(d)<1e-30,1e-30,d),0,1); z=np.zeros_like(v)
    t=e(d4-d3,(d4-d3)+(d5-d6)); m=(va<=0)&(d4-d3>=0)&(d5-d6>=0); out[m]=np.stack([z,1-t,t],-1)[m]; t=e(d2,d2-d6); m=(vb<=0)&(d2>=0)&(d6<=0); out[m]=np.stack([1-t,z,t],-1)[m]; t=e(d1,d1-d3); m=(vc<=0)&(d1>=0)&(d3<=0); out[m]=np.stack([1-t,t,z],-1)[m]
    m=(d6>=0)&(d5<=d6); out[m]=[0,0,1]; m=(d3>=0)&(d4<=d3); out[m]=[0,1,0]; m=(d1<=0)&(d2<=0); out[m]=[1,0,0]; return out
def nearest(X,N,V,T,TN,k=24,turn=.35):
    """for each point (facing N) the nearest place of a mesh that faces much the same way -> triangle, weights, how far"""
    k=min(k,len(T)); c=V[T].mean(1); _,j=cKDTree(c).query(X,k=k); A,B,C=(V[T[j,i]] for i in range(3)); w=closest(np.repeat(X[:,None],k,1),A,B,C); p=(V[T[j]]*w[...,None]).sum(2); d=np.linalg.norm(p-X[:,None],axis=2); d=d+(1-np.clip((TN[j]*N[:,None]).sum(2),-1,1))*.004+((TN[j]*N[:,None]).sum(2)<turn)*.02; i=d.argmin(1); r=np.arange(len(X)); return j[r,i],w[r,i],np.linalg.norm(p[r,i]-X,axis=1),(TN[j[r,i]]*N).sum(1)
def seen(V,T,views):
    """the points that can be seen from outside"""
    P=ctypes.c_void_p; W=H_=900; c=(V[T].reshape(-1,3).max(0)+V[T].reshape(-1,3).min(0))/2; size=np.ptp(V[T].reshape(-1,3),axis=0).max()*1.05; out=np.zeros(len(V),bool)
    for y,p in views:
        y,p=np.radians(y),np.radians(p); R_=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]])@np.array([[np.cos(y),0,-np.sin(y)],[0,1,0],[np.sin(y),0,np.cos(y)]]); q=(V-c)@R_.T; S=np.stack([W/2+q[:,0]/size*W,H_/2-q[:,1]/size*W,50-q[:,2]/size],1); S=np.ascontiguousarray(S); F=np.ascontiguousarray(T.astype(np.int32)); zb=np.full(W*H_,1e9); ids=np.full(W*H_,-1,np.int32); bw=np.zeros((W*H_,3),np.float32); _l.ras(S.ctypes.data_as(P),F.ctypes.data_as(P),len(F),W,H_,zb.ctypes.data_as(P),ids.ctypes.data_as(P),bw.ctypes.data_as(P)); out[T[np.unique(ids[ids>=0])]]=1
    return out
VIEWS=[(0,0),(35,0),(-35,0),(70,0),(-70,0),(0,30),(0,-35),(40,-30),(-40,-30),(100,0),(-100,0),(0,-70)]
from lab import _l
def edges(T): E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); return np.unique(np.sort(E,1),axis=0)
def path(V,E,a,b,n=40):
    """along the mesh from one point to another: an even line of n places"""
    import scipy.sparse.csgraph as cg; w=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1); G=sp.coo_matrix((np.r_[w,w],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(V),)*2).tocsr(); _,p=cg.dijkstra(G,indices=a,return_predecessors=True); q=[b]
    while q[-1]!=a: q.append(p[q[-1]])
    return q[::-1]
def ring(V,E,ids): r=[]; [r.extend(path(V,E,a,b)[:-1]) for a,b in zip(ids[:-1],ids[1:])]; return r+[ids[-1]]
def along(L,t):
    """places at the shares t of a line of points"""
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; s/=s[-1]; return np.stack([np.interp(t,s,L[:,c]) for c in range(3)],-1)
def share(L): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; return s/s[-1]
def similar(A,B,w=None):
    """A onto B by size, turn and place"""
    w=np.ones(len(A)) if w is None else w; w=w/w.sum(); a,b=w@A,w@B; H_=(A-a).T@((B-b)*w[:,None]); U,S,Vt=np.linalg.svd(H_); d=np.sign(np.linalg.det(Vt.T@U.T)); R_=Vt.T@np.diag([1,1,d])@U.T; s=(S*[1,1,d]).sum()/(w@((A-a)**2).sum(1)); return s,R_,b-s*R_@a
class Scan:
    """everything about the kit, in our space; mix({0:1.7,..}) -> its points"""
    def __init__(s): s.N,s.F,s.I=kit(); s.T=s.F[s.F.max(1)<SKIN]; s.size,s.turn,s.at=1.,np.eye(3),np.zeros(3)
    def mix(s,m): return s.lay(s.N+sum(w*s.I[int(i)] for i,w in m.items()))
    def lay(s,V): return s.size*V@s.turn.T+s.at
    def eye(s,V,i): q=V[EYES[i][0]:EYES[i][1]]; c=(q.max(0)+q.min(0))/2; r=np.ptp(q[:,0])/2; return np.r_[c-[0,0,(np.ptp(q[:,2])/2-r)],r]
def eye_of(h,V,s): q=V[h.ev[h.head0[h.ev,0]*s>0]]; return np.r_[(q.min(0)+q.max(0))/2,np.ptp(q[:,:2],axis=0).mean()/2]
def fit(h,S,V,on,TN,rounds=30):
    """the scan's size, turn and place: its skull on ours, its eyes and mouth as near ours as that lets them be. V: a face of the kit as it comes"""
    P=h.head0; T=tri(h.F); PN=vn(P,T); e=(eye_of(h,P,1)+eye_of(h,P,-1))/2; hi=on&(P[:,1]>e[1]+.018)&(P[:,1]<e[1]+.075)&(np.abs(P[:,0])<.075)&~((np.abs(P[:,0])>.064)&(P[:,1]<e[1]+.03)); i=np.where(hi)[0]; m=h.marks; s,R_,t=.0088,np.eye(3),np.zeros(3); ie=[S.eye(V,0)[:3],S.eye(V,1)[:3]]; t=e[:3]-s*(ie[0]+ie[1])/2
    a=np.array([*ie,V[LAND[27]],V[LAND[48]],V[LAND[54]]]); b=np.array([eye_of(h,P,1)[:3],eye_of(h,P,-1)[:3],P[m['nasion']],P[m['cornerR']],P[m['cornerL']]])
    for r in range(rounds):
        X=s*V@R_.T+t; N=vn(X,S.T); tn=nrm(np.cross(X[S.T[:,1]]-X[S.T[:,0]],X[S.T[:,2]]-X[S.T[:,0]])); j,w,d,f=nearest(P[i],PN[i],X,S.T,tn); ok=(d<.02)&(f>.6); q=(V[S.T[j]]*w[...,None]).sum(1); s,R_,t=similar(np.r_[q[ok],a],np.r_[P[i][ok],b],np.r_[np.ones(ok.sum()),np.full(len(a),ok.sum()*.12)])
    S.size,S.turn,S.at=s,R_,t; print('size %.5f, turned %.1f degrees, skull within %.1f mm'%(s,np.degrees(np.arctan2(R_[2,1],R_[2,2])),1000*np.median(d[ok]))); return S
def rounds(h,n=9):
    """the loops of points round each eye: rows of points from inside the lid outwards. Row 4 is the lid's edge, 6 the crease of the upper lid, 7 the skin that hangs over it"""
    F=h.F; X=h.Vm*h.k; e=[(lambda q:(q.min(0)+q.max(0))/2)(X[h.ev[X[h.ev,0]*s>0]]) for s in(1,-1)]; loops=[l for l in open_loops(F) if len(l)<30 and min(np.linalg.norm(X[l].mean(0)-x) for x in e)<.03]; vf={}; out=[]
    for i,q in enumerate(F):
        for v in q: vf.setdefault(int(v),[]).append(i)
    def nb(v,fs): o=set(); [o.update((int(F[f][(list(F[f]).index(v)+1)%4]),int(F[f][(list(F[f]).index(v)-1)%4]))) for f in fs]; return o
    for l in loops:
        L=set(map(int,l)); rows=[]
        for v in map(int,l):
            a=[q for q in nb(v,vf[v]) if q not in L]; p=[v,a[0] if a else v]
            for _ in range(n-1): c=p[-1]; fs=[f for f in vf[c] if p[-2] in F[f]]; o=[q for q in nb(c,vf[c])-nb(c,fs) if q!=p[-2]]; p.append(o[0] if len(o)==1 else c)
            rows.append(p)
        out.append((1 if X[l[0],0]>0 else -1,np.array(rows)))
    return out
CREASE=(1.35,2.7,3.05,5.0)   # mm above the lid's edge, on the scan: the middle of the lid, its crease, the skin over it, and higher
def lay(h,S,mean,say=print):
    """-> for each of our face's points the three points of the scan it lies between, their weights, and what is left over (mm, tiny)"""
    P=h.head0; F=h.F; T=tri(F); T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]; on=np.zeros(len(P),bool); on[np.unique(F)]=1; e=(eye_of(h,P,1)+eye_of(h,P,-1))/2
    fit(h,S,mean,on,None); V=S.lay(mean); see=seen(V,S.T,VIEWS); ok=see[S.T].all(1); ST=S.T[ok]; tn=nrm(np.cross(V[ST[:,1]]-V[ST[:,0]],V[ST[:,2]]-V[ST[:,0]])); SN=vn(V,S.T); SE=edges(S.T); L=np.array(LAND); m=h.marks
    A,B,W=[],[],[]   # what goes where: rows of our points with weights, their place, how much it counts
    def put(row,to,w): A.append(row); B.append(to); W.append(w)
    # lids: the edge of each, from the inner corner to the outer
    G=lids(h)
    for s,up,lo in((1,(42,43,44,45),(42,47,46,45)),(-1,(39,38,37,36),(39,40,41,36))):
        for nm,q in(('lidU',up),('lidD',lo)):
            v=h.allp[G[nm+('L' if s>0 else 'R')]]; v=v[np.argsort(P[v,0]*s)]; C=V[ring(V,SE,L[list(q)])]
            for i,p in zip(v,along(C,share(P[v]))): put({i:1.},p,30.)
    # what lies behind each edge goes with it, and the crease of the upper lid lies in the scan's
    from scipy.interpolate import LinearNDInterpolator; EDGE={}
    for r_,b_ in zip(A,B): EDGE[next(iter(r_))]=b_
    f_=np.where(see&(np.arange(len(V))<9409)&(SN[:,2]>.05))[0]; deep=LinearNDInterpolator(V[f_][:,:2],V[f_,2])
    for s,R_ in rounds(h):
        o,i_=eye_of(h,P,s),S.eye(V,0 if s>0 else 1); k=i_[3]/o[3]; up=h.allp[G['lidU'+('L' if s>0 else 'R')]]; up=up[np.argsort(P[up,0]*s)]; t=dict(zip(up.tolist(),share(P[up])))
        for q in R_:
            v=int(q[4]); to=EDGE.get(v)
            if to is None: continue
            for j in range(4): put({int(q[j]):1.},to+(P[q[j]]-P[v])*k,8.)
            if v in t and .10<t[v]<.90:
                a=t[v]; j=up.tolist().index(v); g_=EDGE[int(up[min(j+1,len(up)-1)])]-EDGE[int(up[max(j-1,0)])]; d=nrm(np.array([-g_[1],g_[0]])*s); f=float(ss(0,.30,a)*ss(1.05,.72,a))
                for row,mm in zip((5,6,7,8),CREASE):
                    x=to[:2]+d*mm*1e-3*(.35+.65*f); z=float(deep(*x)); put({int(q[row]):1.},np.r_[x,z],5.)
    # lips: the painted edge, and where they meet
    M=finish.Mouth(h,P); lip=finish.paint(h); near=M.near&(M.x<M.c[0]*1.03); E=edges(T); vis=seen(P,T,VIEWS); E=E[near[E].all(1)&vis[E].all(1)&(M.low[E[:,0]]==M.low[E[:,1]])]; cut=E[(lip[E[:,0]]>.5)!=(lip[E[:,1]]>.5)]; w=(.5-lip[cut[:,0]])/(lip[cut[:,1]]-lip[cut[:,0]]); X=(P[cut[:,0]]*(1-w[:,None])+P[cut[:,1]]*w[:,None])*1e3; top=M.P[m['lipTop'],2]; front=X[:,2]>top-9-(np.abs(X[:,0])/M.c[0])**2*(top-M.c[2]+2); mid=np.interp(np.abs(X[:,0]),M.g,M.M)
    curve=lambda q:V[ring(V,SE,L[q])]; up,lo,mu,ml=curve([48,49,50,51,52,53,54]),curve([48,59,58,57,56,55,54]),curve([60,61,62,63,64]),curve([60,67,66,65,64])
    q=np.linspace(-1,1,41)*V[L[64],0]*.999; a,b=(np.stack([np.interp(q,C[np.argsort(C[:,0]),0],C[np.argsort(C[:,0]),c]) for c in range(3)],1) for C in(mu,ml)); m_=(a+b)/2; mu,ml=m_-[0,2e-4,0],m_+[0,1e-4,0]   # (the scan's lips stand a hair apart; ours are shut)
    def by(C,x,end): o=np.argsort(C[:,0]); f=np.clip(x,-1,1)*end; return np.array([np.interp(f,C[o,0],C[o,c]) for c in range(3)])
    n=0; cx=V[L[54],0]
    for (a,b),k,x in zip(cut,w,X):
        l=M.low[a]; y=x[1]-np.interp(abs(x[0]),M.g,M.M); u=x[0]/M.c[0]
        if not front[n] or (l and y>-1.2+abs(u)) or (not l and y<1.2-abs(u)): n+=1; continue
        rival=front&(M.low[cut[:,0]]==l)&(np.abs(X[:,0]-x[0])<2.)&((X[:,1]-x[1])*(1 if l else -1)>1.3)&(np.abs(X[:,1]-np.interp(np.abs(X[:,0]),M.g,M.M))>1.2-np.abs(X[:,0])/M.c[0]); n+=1   # (paint further out than the lip's own edge)
        if not rival.any(): put({a:1-k,b:k},by(lo if l else up,u,cx),30.)
    ours=seen(P,T,VIEWS)&on; ours[h.ev]=0
    r=h.g; part=np.zeros(len(P)); q=np.where(h.skin)[0]; pv=np.zeros(len(h.pos)); np.maximum.at(pv,h.hv,h.part.astype(float)); part[h.allp[q]]=pv[q]; ours&=part<.5
    for low,C in((0,mu),(1,ml)):
        for x0 in np.linspace(-.92,.92,27):
            c=np.where(ours&M.near&(M.low==bool(low))&(np.abs(P[:,0]*1e3/M.c[0]-x0)<.05)&(np.abs(M.P[:,1]-M.mid)<2.5)&(M.deep>.6))[0]
            if len(c): i=c[(M.P[c,1]*(1 if low else -1)).argmax()]; put({i:1.},by(C,P[i,0]*1e3/M.c[0],V[L[64],0]),4.)
    put({m['cornerL']:1.},V[L[54]],20.); put({m['cornerR']:1.},V[L[48]],20.)
    # nose and chin
    z=np.abs(V[:,0])<2e-4; z&=see&(np.arange(len(V))<SKIN); mids=np.where(z)[0]; mids=mids[V[mids,2]>V[L[27],2]-.03]; pick=lambda lo_,hi_,f:mids[(V[mids,1]>lo_)&(V[mids,1]<hi_)][f(V[mids[(V[mids,1]>lo_)&(V[mids,1]<hi_)]])]
    tip=pick(V[L[33],1],V[L[28],1],lambda q:q[:,2].argmax()); sulc=pick(V[L[8],1]+.006,V[L[57],1]-.0005,lambda q:q[:,2].argmin()); om=np.where(ours&(np.abs(P[:,0])<2e-4)&(P[:,2]>e[2]-.03))[0]; opick=lambda a,b,f:om[(P[om,1]>a)&(P[om,1]<b)][f(P[om[(P[om,1]>a)&(P[om,1]<b)]])]
    pog=pick(V[L[8],1],V[sulc,1],lambda q:q[:,2].argmax()); opog=opick(P[m['chin'],1]-.004,P[m['sulcus'],1],lambda q:q[:,2].argmax())
    put({m['nose']:1.},V[tip],15.); put({m['nasion']:1.},V[L[27]],1.); below_=om[(P[om,1]<P[m['nose'],1]-.004)&(P[om,2]<P[m['sub'],2]+.0009)]; put({below_[P[below_,1].argmax()]:1.},V[L[33]],10.); put({m['sulcus']:1.},V[sulc],3.); put({opog:1.},V[pog],2.)
    a=np.where(see&(np.arange(len(V))<9409)&(np.abs(V[:,1]-V[tip,1])<.014)&(V[:,2]>V[L[31],2]-.012)&(np.abs(V[:,0])<.022)&(SN[:,0]>.86)&(V[:,2]>V[tip,2]-.032))[0]; wing=a[V[a,0].argmax()]; put({m['wingL']:1.},V[wing],6.); put({m['wingR']:1.},V[wing]*[-1,1,1],6.); say('nose tip',V[tip]*1e3,'wing',V[wing]*1e3,'sulcus',V[sulc]*1e3)
    X0=np.array([sum(P[i]*w for i,w in r_.items()) for r_ in A]); B=np.array(B); W=np.array(W,float); say('landmarks',len(B),'moved on average %.1f mm'%(1e3*np.linalg.norm(X0-B,axis=1).mean()))
    np.savez(WORK+'pairs.npz',X=X0,B=B,W=W)
    # only as far as the hair, the ears and the neck
    region=on&(P[:,1]<e[1]+.075)&(P[:,2]>.035)&(P[:,1]>e[1]-.125)&(np.abs(P[:,0])<.078)
    Y=P.copy()
    idx=np.where(region)[0]; me=np.full(len(P),-1); me[idx]=np.arange(len(idx)); n=len(idx); E=edges(T); E=E[region[E].all(1)]; a,b=me[E[:,0]],me[E[:,1]]; k=len(E); D=sp.coo_matrix((np.r_[np.ones(k),-np.ones(k)],(np.r_[np.arange(k)]*1 if 0 else np.r_[np.arange(k),np.arange(k)],np.r_[a,b])),shape=(k,n)).tocsr(); deg=np.maximum(np.asarray(abs(D).sum(0)).ravel(),1); Lp=sp.diags(1/deg)@(D.T@D)
    rows=[(i,me[v],w) for i,r_ in enumerate(A) for v,w in r_.items()]; Q=sp.coo_matrix(([r_[2] for r_ in rows],([r_[0] for r_ in rows],[r_[1] for r_ in rows])),shape=(len(A),n)).tocsr()
    data=ours[idx]; data&=~((np.abs(P[idx,0])>.066)&(P[idx,2]<.06)); low=M.low[idx]&M.near[idx]; high=~M.low[idx]&M.near[idx]
    slit=lambda x:np.interp(np.abs(x),np.abs(mu[:,0])[np.argsort(np.abs(mu[:,0]))],mu[np.argsort(np.abs(mu[:,0])),1]); c=V[ST].mean(1); mouthy=(np.abs(c[:,0])<cx)&(np.abs(c[:,1]-V[L[62],1])<.03)&(c[:,2]>V[L[64],2]-.02); below=mouthy&(c[:,1]<slit(c[:,0])-1e-5); above=mouthy&~below
    Z=Y[idx].copy(); base=Z.copy()
    for step,(stiff,pin) in enumerate([(60,1),(60,1),(25,1),(25,1),(10,1),(10,1),(4,.7),(4,.7),(4,.7),(2,.5),(2,.5),(2,.5),(1,.4),(1,.4),(1,.4),(.6,.4),(.6,.4),(.6,.4)]):
        full=Y.copy(); full[idx]=Z; N=vn(full,T)[idx]; to=np.zeros((n,3)); nn=np.zeros((n,3)); d=np.full(n,9.); f=np.zeros(n)
        for who,tris in((data&low,~above),(data&high,~below),(data&~low&~high,np.ones(len(ST),bool))):
            i=np.where(who)[0]; t=ST[tris]; j,w,d[i],f[i]=nearest(Z[i],N[i],V,t,tn[tris]); to[i]=(V[t[j]]*w[...,None]).sum(1); nn[i]=nrm((SN[t[j]]*w[...,None]).sum(1))
        good=data&(d<(.014 if step<6 else .007))&(f>(.4 if step<6 else .25)); w=np.where(good,1/(1+(d/.004)**2),0)
        # towards the surface wholly, along it only a little
        O=sp.identity(n); al=.06; NN=[[None]*3 for _ in range(3)]; rhs=np.zeros((n,3)); reg=stiff*(.10*(D.T@D)+.60*(Lp.T@Lp))+1e-4*O
        for p in range(3):
            for q in range(3): NN[p][q]=sp.diags(w*((1-al)*nn[:,p]*nn[:,q]+(al if p==q else 0)))
        rn=(nn*to).sum(1); rhs=w[:,None]*((1-al)*rn[:,None]*nn+al*to)+reg@base+pin*(Q.T@(W[:,None]*B)); K=reg+pin*(Q.T@sp.diags(W)@Q)
        M_=sp.bmat([[NN[p][q]+(K if p==q else 0) for q in range(3)] for p in range(3)]).tocsc(); Z=sl.spsolve(M_,rhs.T.ravel(),permc_spec='COLAMD').reshape(3,-1).T
        if step%3==2: base=Z.copy()   # (from here on it is this shape that stays even)
        if step%3==2: say(step,'on the scan %d of %d, off by %.2f mm, at most %.1f'%(good.sum(),data.sum(),1e3*np.median(d[good]),1e3*d[good].max()))
    full=Y.copy(); full[idx]=Z; N=vn(full,T)[idx]; tri_=np.zeros((n,3),int); w=np.zeros((n,3)); d=np.full(n,9.); f=np.zeros(n)
    for who,tris in((data&low,~above),(data&high,~below),(data&~low&~high,np.ones(len(ST),bool))):
        i=np.where(who)[0]; t=ST[tris]; j,w[i],d[i],f[i]=nearest(Z[i],N[i],V,t,tn[tris]); tri_[i]=t[j]
    good=data&(d<.0025)&(f>.2); say('laid',good.sum(),'of',data.sum()); return dict(idx=idx,tri=tri_,w=w,rest=np.where(good[:,None],Z-(V[tri_]*w[...,None]).sum(1),0),on=good,Z=Z,size=S.size,turn=S.turn,at=S.at)
MEAN=[{0:1.7,3:-1.3,5:.8,7:.9,2:.5,4:.4,9:.5},{0:1.8,3:-1.5,1:-.8,7:.9,4:-.5,14:.6},{0:1.6,1:-1.2,4:-1.3,3:-.8,13:.8}]
def bands(h):
    """1 where the face is the scan's, 0 where the head stays ours (above the hairline, from the ears back, the neck); between them it is worked out"""
    P=h.head0; e=(eye_of(h,P,1)+eye_of(h,P,-1))/2; y,z,x=P[:,1]-e[1],P[:,2],np.abs(P[:,0]); m=ss(.066,.040,y)*ss(.044,.058,z)*ss(-.100,-.088,y-np.interp(z,[.05,.10],[.022,.0])); return np.minimum(m,ss(.90,.985,h.fade))
def rounder(h,much=1.):
    """our skull is square on top: its upper corners and the temples come in to a rounder head (never out: every hairstyle lies outside it). -> the change of the points, metres"""
    P=h.head0; e=(eye_of(h,P,1)+eye_of(h,P,-1))/2; y=P[:,1]-e[1]; hd=h.fade>.98; top=y[hd].max(); D=np.zeros_like(P); g=np.linspace(.0,top,60); x=np.abs(P[:,0]); body=hd&(x<.0745)
    wide=np.array([x[body&(np.abs(y-v)<.004)].max(initial=1e-3) for v in g]); t=np.clip((g-.012)/(top+.004-.012),0,1); want=.0655*(1-t**2.15)**(1/2.15); k=np.clip(np.minimum(1,want/wide),.80,1); k=1-(1-k)*much; k=gaussian(k); off=x*(1-np.interp(y,g,k))*ss(.004,.030,y)*hd; D[:,0]=-np.sign(P[:,0])*np.minimum(off,.0055); return D
def gaussian(a): from scipy.ndimage import gaussian_filter1d; return gaussian_filter1d(a,2.5,mode='nearest')
class Laid:
    """the scan laid on our head: face(mix) -> all our points with that face"""
    def __init__(s,h,S=None):
        s.h=h; s.S=S or Scan(); r=np.load(WORK+'scan.npz'); s.r={k:r[k] for k in r.files}; P=h.head0; n=len(P); T=tri(h.F); E=edges(T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]); import scipy.sparse.csgraph as cg
        on=np.zeros(n,bool); on[r['idx'][r['on']]]=1; inn=np.zeros(n,bool); inn[r['idx']]=1; W=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); comp=cg.connected_components(W,directed=False)[1]; main=comp==comp[h.marks['nose']]; s.main=main; g=np.where(main)[0]
        s.Z=P.copy(); s.Z[r['idx']]=r['Z']; m=bands(h); s.m=m; s.skull=rounder(h); q=np.where(h.skin)[0]; pv=np.zeros(len(h.pos)); np.maximum.at(pv,h.hv,h.part.astype(float)); part=np.zeros(n); part[h.allp[q]]=pv[q]; s.part=part; s.loose=np.where(part>=2)[0]   # (teeth and tongue: pieces of their own, they go with the lips)
        low=mb.face_move(h.who,mouthOpen_max=1.)[:,1]*h.k<-.003; s.under=np.where((part==2)&low)[0];   # (the lower teeth: up a little, or the fuller lip of these heads hides all but their tips)
        m_=h.marks; sees=seen(P,T,VIEWS); lin=(part==1)|(main&(part<.5)&~sees&(np.abs(P[:,1]-P[m_['cornerL'],1])<.02)&(P[:,2]>.09)&(np.abs(P[:,0])<.03)); s.gum=[]   # the inside of each lip, where it lies on the front teeth
        for lo in(False,True): t=np.where((part==2)&(low==lo)&(np.abs(P[:,0])<.016))[0]; t=t[P[t,2]>np.percentile(P[t,2],70)]; l=np.where(lin&(low==lo))[0]; s.gum.append(l[cKDTree(P[l]).query(P[t])[1]])
        s.comp=comp
        W=W[g][:,g]; deg=np.asarray(W.sum(1)).ravel(); Lp=sp.identity(len(g))-sp.diags(1/np.maximum(deg,1))@W; B=(Lp.T@Lp).tocsr(); s.g=g; s.B=B
        def fill(free,fixed): lu=sl.splu(B[free][:,free].tocsc()); C=B[free][:,fixed]; return lambda D:lu.solve(-(C@D))
        a=np.where((inn&~on)[g])[0]; b=np.where(on[g])[0]; s.inner=(g[a],g[b],fill(a,b)); a=np.where((main&(m>.001)&(m<.999))[g])[0]; b=np.where((main&~((m>.001)&(m<.999)))[g])[0]; s.band=(g[a],g[b],fill(a,b))
    def scan(s,mix):
        S=s.S; V=S.N+sum(w*S.I[int(i)] for i,w in mix.items()); on=np.zeros(len(s.h.head0),bool); on[np.unique(s.h.F)]=1; fit(s.h,S,V,on,None); return S.lay(V)
    def face(s,V,touch=None):
        """V: the scan's points in our space -> ours. touch: what is still done to the face before it runs into the head"""
        h,r,P=s.h,s.r,s.h.head0; i=r['idx'][r['on']]; O=s.Z.copy(); O[i]=(V[r['tri'][r['on']]]*r['w'][r['on']][...,None]).sum(1)+r['rest'][r['on']]; a,b,f=s.inner; O[a]+=f(O[b]-s.Z[b])
        for k,sg in enumerate((1,-1)): v=h.ev[P[h.ev,0]*sg>0]; o=eye_of(h,P,sg); e=s.S.eye(V,k); O[v]=(P[v]-o[:3])*(e[3]/o[3])+e[:3]
        lip=[h.marks[k] for k in('lipU','lipL','cornerL','cornerR')]; bite=(O[lip]-P[lip]).mean(0)*[0,1,1]
        O=P+h.level(O-P); O=touch(O) if touch else O; D=O-P
        keep=s.main&(s.m<=.001); D[keep]=s.skull[keep]; a,b,f=s.band; D[a]=f(D[b]); D=h.level(D); bite[2]=min(bite[2],*(D[g,2].mean() for g in s.gum)); D[s.loose]=bite; D[s.under]=bite+[0,.0048,-.0010]; return P+D   # (teeth and tongue last, whole, and as far back as the insides of the lips have gone)
if __name__=='__main__':
    h=Head('her'); S=Scan(); mean=S.N+sum(w/len(MEAN)*S.I[i] for m in MEAN for i,w in m.items()); r=lay(h,S,mean); np.savez(WORK+'scan.npz',**r)
