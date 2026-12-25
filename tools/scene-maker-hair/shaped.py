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
def shaped(H,field,length,height,layers,seed=0,seg=7,lift=.35,noise=.10,lo=.0004,turn=.02,twist=.06,edge=None,cling=.55,hug=.4,gravity=0.,least=.012,ear=.003,part=None,hem=None,where=None,size=.030,pull=.45,thick=.55,tip=.26,taper=.45,root=.72,calm=.25,free=(-.05,-.03),floor=.0034,edge_a=88.,loose=.6,over=False):
    """layered short hair. layers: (gap, length, width, strips, height, only this near the hairline); hem(P): above 0 where a lock may still go"""
    ms=[]
    def fe(X): r,e=ear_r(H,X,ear); f=nrm(field(X)); return f if over else f+e*(st(1.50,1.02,r)*1.2)[:,None]
    for li,(gap,k,w,sp,hk,*far) in enumerate(layers):
        R=H.roots(gap,seed*10+li,lo=lo); rng=np.random.default_rng(seed*10+li+5)
        if far: R=R[edge_dist(H,R)<far[0]]
        if edge: a=np.arange(-edge_a,edge_a+.1,edge)+li*edge*.5; e=H.edge(a); e[:,1]+=.0008+.002*li; e=H.on(e-C0); R=np.r_[R[cKDTree(e).query(R)[0]>gap*.55],e]
        if where is not None: R=R[where(R)]
        if part is not None: # a neat row on both sides of the parting
            R=R[np.linalg.norm(R[:,None]-part[None],axis=2).min(1)>.0060]; t=np.arange(li*.5,len(part)-1,2.6); q=np.stack([np.interp(t,np.arange(len(part)),part[:,c]) for c in range(3)],1); R=np.concatenate([R]+[H.on(q+np.array([sg*(.0016+.0012*li),0,0])-C0) for sg in(1,-1)])
        L=length(R)*k*rng.uniform(.90,1.10,len(R)); m=(L>least)&(ear_r(H,R,ear)[0]>1.02); R,L=R[m],L[m]; n=len(R); N=H.skull_n(R-C0); wob=np.stack([noise3(R,26,seed*7+c) for c in range(3)],1)*noise+rng.normal(0,noise*.35,(n,3)); D=nrm(flat(fe(R)+wob,N))+N*lift*(.85+.3*rng.random(n))[:,None]; hh=height(R)*hk*rng.uniform(.88,1.12,n)
        P=grow(H,R,D,L,lambda s,X:hh*st(0,1.,s/L)**.7+.0008,lambda X,s,d:fe(X)+wob+np.array([0,-gravity,0]),M=30,turn=turn,cling=cling,smooth=1.4,free=free,hug=hug)
        if pull: P,_=bunch(H,P,R,size,pull,seed+li)
        if not over: P=off_ear(H,P,ear*.5)
        if hem is not None: P=cut(P,hem(P,rng.normal(0,1,(n,1))))
        P=above(H,P,floor*st(0,.008,arc(P))+.0004); L=arc(P)[:,-1]; m=L>least*.6; P,L,wo=P[m],L[m],rng.uniform(.82,1.18,n)[m]; n=len(P); c=tresses(H,P,w*wo*np.clip(L/.036,.55,1)*(1-.18*st(.095,.055,P[:,0,1])),rng.choice(np.array(sp),n),th=thick,seg=seg,root=root,belly=.25,tip=tip,taper=taper,twist=twist,seed=seed+li,loose=np.clip(L/.06,.1,1)*loose,rise=.006,even=1.2); ms.append(calmed(H,c,field,calm))
    return ms
def calmed(H,c,field,k=.25):
    """a little of the light follows the head and not each lock, so that short hair does not sparkle"""
    if k: c['N']=nrm(c['N']*(1-k)+H.skull_n(c['V']-C0)*k)
    return c
def scalp(H,f,pole=None,thick=.0026,**k): return cap(H,pole,K=54,rows=14,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=thick,**k)
def nape(H,low=.0035):
    """at the sides and behind, hair ends where its edge is"""
    return lambda P,r:H.line(P)>-low-.0012*r
def brow_line(H,down=.012,jag=.0025,wide=.052):
    """where a fringe ends: this far below the edge of the hair over the forehead, a little uneven; the rest goes on"""
    top=np.interp(0,*LINE[H.who])
    def hem(P,r): fr=(np.abs(P[...,0])<wide)&(P[...,2]>.02); y=np.interp(np.minimum(H.az(P),40),*LINE[H.who]); return np.where(fr,P[...,1]>y-down-jag*r,H.line(P)>-.0035-.0012*r)
    return hem
