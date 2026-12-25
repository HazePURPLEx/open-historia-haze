"""Short hair and gathered hair of thick shaped locks (hair.py, tresses): what the men's styles, the crops and everything combed back is made of."""
from styles import *
def bunch(H,P,R,size,pull,seed,at=.35):
    """neighbouring locks drawn together towards their ends, so that hair lies in handfuls"""
    from scipy.cluster.vq import kmeans2
    k=max(2,int(len(R)*(np.median(cKDTree(R).query(R,k=2)[0][:,1])/size)**2*1.1)); c,l=kmeans2(R,k,minit='++',seed=seed); s=arc(P); e=st(at,1.,s/np.maximum(s[:,-1:],1e-6))[...,None]*pull; O=P.copy()
    for q in range(k):
        i=np.where(l==q)[0]
        if len(i)>1: off=P[i]-P[i].mean(0,keepdims=True); N=H.hull(P[i]); O[i]=P[i]-flat(off,N)*e[i]
    return O,l
def shaped(H,field,length,height,layers,seed=0,seg=7,lift=.35,noise=.10,lo=.0004,turn=.02,twist=.06,edge=None,cling=.55,hug=.4,gravity=0.,least=.012,ear=.003,part=None,hem=None,where=None,size=.030,pull=.45,thick=.55,tip=.26,taper=.45,root=.72,calm=.38,free=(-.05,-.03),floor=.0034,edge_a=178.,loose=.6,over=False):
    """layered short hair. layers: (gap, length, width, strips, height, only this near the hairline); hem(P): above 0 where a lock may still go"""
    ms=[]
    def fe(X): r,e=ear_r(H,X,ear); f=nrm(field(X)); return f if over else f+e*(st(1.50,1.02,r)*1.2)[:,None]
    for li,(gap,k,w,sp,hk,*far) in enumerate(layers):
        R=H.roots(lambda X,gap=gap:gap*(1-.26*st(.098,.060,X[:,1])*(not over)),seed*10+li,lo=lo); rng=np.random.default_rng(seed*10+li+5)
        if far: R=R[edge_dist(H,R)<far[0]]
        if edge: a=np.arange(-edge_a,edge_a+.1,edge)+li*edge*.5; e=H.edge(a); e[:,1]+=-.0004+.0025*li; e=H.on(e-C0); R=np.r_[R[cKDTree(e).query(R)[0]>gap*.55],e]
        if where is not None: R=R[where(R)]
        if part is not None: # a neat row on both sides of the parting
            R=R[np.linalg.norm(R[:,None]-part[None],axis=2).min(1)>.0060]; t=np.arange(li*.5,len(part)-1,2.6); q=np.stack([np.interp(t,np.arange(len(part)),part[:,c]) for c in range(3)],1); R=np.concatenate([R]+[H.on(q+np.array([sg*(.0016+.0012*li),0,0])-C0) for sg in(1,-1)])
        L=length(R)*k*rng.uniform(.90,1.10,len(R)); m=(L>least)&(ear_r(H,R,ear)[0]>np.where((np.abs(R[:,2]-EAR[H.who][1])>.006)&(R[:,1]<EAR[H.who][0]+.034)&(not over),.50,1.02)); R,L=R[m],L[m]; n=len(R); N=H.skull_n(R-C0); wob=np.stack([noise3(R,26,seed*7+c) for c in range(3)],1)*noise+rng.normal(0,noise*.35,(n,3)); D=nrm(flat(fe(R)+wob,N))+N*lift*(.85+.3*rng.random(n))[:,None]; hh=height(R)*hk*rng.uniform(.88,1.12,n)
        P=grow(H,R,D,L,lambda s,X:hh*st(0,1.,s/L)**.7+.0008,lambda X,s,d:fe(X)+wob+np.array([0,-gravity,0]),M=30,turn=turn,cling=cling,smooth=1.4,free=free,hug=hug)
        if pull: P,_=bunch(H,P,R,size,pull,seed+li)
        if not over: P=np.where((ear_r(H,P[:,0],ear*.5)[0]<=1.02)[:,None,None],P,off_ear(H,P,ear*.5))   # (what grows in the hollow behind the ear lies back from it)
        if hem is not None: P=cut(P,hem(P,rng.normal(0,1,(n,1))))
        P=above(H,P,floor*st(0,.008,arc(P))+.0004); L=arc(P)[:,-1]; m=L>least*.6; P,L,wo=P[m],L[m],rng.uniform(.82,1.18,n)[m]; n=len(P); low=st(.098,.060,P[:,0,1])*(not over); c=tresses(H,P,w*wo*np.clip(L/.036,.55,1)*(1-.34*low),rng.choice(np.array(sp),n),th=thick*(1-.45*low)[:,None],seg=seg,root=root,belly=.25,tip=tip,taper=taper,twist=twist,seed=seed+li,loose=np.clip(L/.06,.1,1)*loose,rise=.006,even=1.2,gap=.60); ms.append(calmed(H,c,field,np.repeat(calm+(.80-calm)*low,len(c['V'])//n)[:,None]))
    return ms
def calmed(H,c,field,k=.25):
    """a little of the light follows the head and not each lock, so that short hair does not sparkle"""
    if np.any(k): c['N']=nrm(c['N']*(1-k)+H.skull_n(c['V']-C0)*k)
    return c
def scalp(H,f,pole=None,thick=.0013,**k): return cap(H,pole,K=54,rows=14,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=thick,**k)
def nape(H,low=.0035):
    """at the sides and behind, hair ends where its edge is"""
    return lambda P,r:H.line(P)>-low-.0012*r
def brow_line(H,down=.012,jag=.0025,wide=.052):
    """where a fringe ends: this far below the edge of the hair over the forehead, a little uneven; the rest goes on"""
    top=np.interp(0,*LINE[H.who])
    def hem(P,r): fr=(np.abs(P[...,0])<wide)&(P[...,2]>.02); y=np.interp(np.minimum(H.az(P),40),*LINE[H.who]); return np.where(fr,P[...,1]>y-down-jag*r,H.line(P)>-.0035-.0012*r)
    return hem
GATHER=((.0175,.0034,.031,(7,0),1.),(.0165,.0066,.027,(0,7,3),.060))
def gathered(H,G,layers=GATHER,seg=9,bump=.0,seed=70,where=None,ring=.008,out=.006,edge=True,thick=.42,part=None,**_):
    """hair combed back from its whole edge to one place G in thick locks. layers: (gap, height, width, strips, only this near the edge)"""
    ms=[]
    for li,(gap,h,w,sp,far) in enumerate(layers):
        gap,w=(gap*.84,w*.74) if H.who=='her' else (gap,w); R=H.roots(gap,seed+li,lo=.0008,where=where); R=R[edge_dist(H,R)<far]; rng=np.random.default_rng(seed+li)
        if edge: # a close row along the whole hairline, so it is combed cleanly back
            st_=4.3 if H.who=='her' else 6.5; a=np.arange(-180,180,st_)+li*st_*.5; e=H.edge(a); e[:,1]+=-.0008+.0035*li; e=H.on(e-C0); e=e if where is None else e[where(e)]; R=np.r_[R[cKDTree(e).query(R)[0]>gap*.5] if len(e) else R,e]
        if part is not None: # and one along the parting
            t=np.arange(li*1.2,len(part)-1,2.4); q=np.stack([np.interp(t,np.arange(len(part)),part[:,c]) for c in range(3)],1); q=H.on(q+np.array([np.sign(G[0])*(.0018+.0022*li),0,0])-C0); R=np.r_[R[cKDTree(q).query(R)[0]>gap*.5],q]
        ey,ez,ea,eb=EAR[H.who]; R=R[(np.linalg.norm(R-G,axis=1)>.024)&((li==0)|~((R[:,1]<ey+ea*1.0)&(R[:,2]>ez)))]; n=len(R); P,nG=comb_to(H,R,G,h*rng.uniform(.9,1.1,n),bump=bump*(.8+.1*li),ring=ring,out=out); ms.append(calmed(H,tresses(H,P,w*rng.uniform(.85,1.15,n)*(.70+.30*st(.002,.014,edge_dist(H,P[:,0]))),rng.choice(sp,n),th=thick,seg=seg,root=.75,belly=.25,tip=.40,taper=.55,seed=seed+li,loose=.10,v=(0.,.84),rise=.010),lambda X:G-X,.2))
    if H.who=='her': ms.append(babies(H,lambda X:np.stack([np.sign(X[:,0])*.55,-.55+0*X[:,0],-.35+0*X[:,0]],1),gap=.0048,length=(.008,.014),w=.0115,lo=.0008,hi=.0050,seg=2,h=.0014,where=lambda X:(H.az(X)<100)&((where is None) or where(X))))   # (short fine hairs over the edge)
    return ms,nG
def outs(q,o,seg): return lambda Q:np.stack([o[:,min(int(k*(o.shape[1]-1)/(Q.shape[1]-1)),o.shape[1]-1)] for k in range(Q.shape[1])],1)
def tail(H,G,nG,L=.30,n=34,r0=.009,r1=.024,seed=5,axis=None,wave=(.007,.15),strips=(0,1),w=.024,seg=18,thick=.5,**k):
    ax=nrm(nG if axis is None else np.array(axis,float)); P,q,o,C=bundle(H,G+nG*.007,ax,L,n,r0,r1,seed,wave=wave,**k); rng=np.random.default_rng(seed); return tresses(H,P,w*rng.uniform(.8,1.2,n),rng.choice(strips,n),th=thick,seg=seg,root=.62,belly=.3,tip=.22,taper=.5,twist=.08,seed=seed,out=outs(q,o,seg),rise=.003)
def tie(H,c,ax,r,w=.010,n=5,seed=0):
    """a lock wound round the tail"""
    rng=np.random.default_rng(seed); u=nrm(np.cross(ax,[1.,0,.1])); v=np.cross(ax,u); a=np.linspace(0,2*np.pi*.62,24)[None]+np.arange(n)[:,None]*2*np.pi/n; O=np.cos(a)[...,None]*u+np.sin(a)[...,None]*v; P=c+O*(r*(1+.06*np.arange(n)/n))[:,None,None]+ax*(rng.normal(0,.0012,n)[:,None]+np.linspace(-.002,.002,24)[None])[...,None]; return tresses(H,P,w,rng.choice((0,3),n),th=.6,seg=8,root=1.,tip=.8,out=lambda Q:nrm(flat(Q-c,ax)),seed=seed,loose=0.,v=(.1,.7),rise=.001)
def wisps(H,spec,seed=0,h=.004,wave=.005,line=.007,seg=16):
    """a few loose slim locks round the face: (angle on the hairline, length, width)"""
    spec=spec[:2]; rng=np.random.default_rng(seed); a=np.array([s[0] for s in spec],float); R=H.edge(a); R[:,1]+=.0025+line; R=H.on(R-C0); L=np.array([s[1] for s in spec]); sg=np.sign(a); N=H.skull_n(R-C0); D=nrm(np.stack([sg*.7,-.25+0*a,.35+0*a],1))+N*.6
    fld=lambda X,s,d:np.stack([sg*(.45*st(.09,.05,X[:,1])*st(-.01,.03,X[:,1])-.10*st(.0,-.05,X[:,1])),-1.+0*sg,.05+0*sg-.12*st(.05,.0,X[:,1])],1); P=grow(H,R,D,L,lambda s,X:h*(1-np.exp(-s/.02))+.0006,fld,M=64,turn=.035,cling=.12,hug=.0); P=wavy(H,P,np.full(len(a),wave),rng.uniform(.095,.135,len(a)),rng.uniform(0,6.28,len(a)),start=.02,full=.10,lift=.5); return tresses(H,P,np.array([s[2] for s in spec])*.80,3,gap=.62,th=.5,seg=seg,arch=np.radians([190.,90.,-10.]),root=.6,tip=.15,taper=.45,seed=seed,wrap=side_wrap(H,1.4))
def coil_of(H,c,ax,r,n,seed=0,w=.019,messy=.0,strips=(0,3)):
    """a bun: thick locks wound round the axis ax"""
    b=bun(H,c,ax,r,n=n,seed=seed); b[0]['crest']=np.full(len(b[0]['V']),.5); ms=[b[0]]
    for li,(P,O) in enumerate(b[1:]):
        rng=np.random.default_rng(li+seed); m=len(P)
        if messy: P=P+(O*(messy*np.sin(rng.uniform(0,6.28,(m,1))+np.linspace(0,1,P.shape[1])[None]*rng.uniform(4,9,(m,1)))*rng.uniform(.2,1.,(m,1)))[...,None])
        ms.append(tresses(H,P,w*rng.uniform(.8,1.2,m),rng.choice(strips,m),th=.55,seg=10,root=.6,tip=.35,taper=.55,out=lambda Q:nrm(Q-c),seed=li,loose=.08,v=(.02,.9),rise=.004))
    return ms
