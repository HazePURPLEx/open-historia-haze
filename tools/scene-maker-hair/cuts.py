"""The styles of the scene maker: hers and his. Each gives (its cards, {part: [x at the front, x at the back, z front, z back]} and so on)."""
from styles import *
import styles as _s
def crown(H,pl=None,flow=None,thick=.0030,dmin=0.,K=54,rows=14): return cap(H,None if pl is None else (pl[0],pl[-1]),K=K,rows=rows,thick=thick,flow=flow,dmin=dmin)
def parted(x0,x1): return dict(part=[x0,x1])
FINE=(2.3,.82,.74)
LONG=dict(under=(.0235,.0060,.040,(0,1),1,.0),mid=(.0180,.0125,.033,(0,1,2),1,.12),top=(.0145,.0175,.028,(0,1,2,3),1,.16),fine=(.034,.0180,.022,(3,4,2),1,.30))
# the short styles of before, with fewer points: the skin under them is painted now
_short,_cap,_babies,_tufts=_s.short,_s.cap,_s.babies,_s.tufts
def _less(H,field,length,height,layers,**k): return _short(H,field,length,height,tuple((l[0]*THIN[0],l[1],l[2]*THIN[1],*l[3:]) for l in layers),**{**k,'seg':max(3,k.get('seg',5)-THIN[2])})
THIN=[1.32,1.30,1]
_s.short=_less; _s.cap=lambda H,pole=None,**k:_cap(H,pole,**{**k,'K':54,'rows':14}); _s.babies=lambda H,flow,**k:_babies(H,flow,**{**k,'gap':max(.0066,k.get('gap',0)*1.2),'w':k.get('w',.010)*1.25})
_s.tufts=lambda H,field,gap,length,w,**k:_tufts(H,field,gap*1.30,length,w*1.30,**{**k,'tiles':(0,1)})
def baby(H,flow,**k): return babies(H,flow,**{**dict(gap=.0066,length=(.011,.021),w=.0125,lo=-.0040,hi=.0045,seg=2,h=.0020),**k})
def to_sections(H,Ps,s0s,k,seed=0,pull=(.25,.85),span=(-.05,.20),wave=None,tips=.05):
    """gathers neighbouring locks into k sections that swing as one and end in points. wave: dict(amp, long, start (metres below the ear), lift, end, lag, own); gives the paths and the section of each"""
    from scipy.cluster.vq import kmeans2
    rng=np.random.default_rng(seed); U=np.concatenate([arc(P)-s0[:,None] for P,s0 in zip(Ps,s0s)]); P=np.concatenate(Ps); n,m=U.shape
    at=lambda u:np.stack([np.stack([np.interp(u,U[i],P[i,:,c]) for c in range(3)],-1) for i in range(n)]); X=np.concatenate([at(np.array([.02]))[:,0],at(np.array([.12]))[:,0]*.8],1); c,l=kmeans2(X,k,minit='++',seed=seed)
    u=np.linspace(-.14,.46,76); Q=at(u); ok=(u[None]>=U[:,:1])&(u[None]<=U[:,-1:]); O=P.copy(); g_end=np.zeros(n)
    for q in range(k):
        i=np.where(l==q)[0]
        if not len(i): continue
        w=ok[i]+1e-3; ce=(Q[i]*w[...,None]).sum(0)/w.sum(0)[:,None]; ce=gaussian_filter1d(ce,3,axis=0,mode='nearest'); D=0*ce
        if wave: T=nrm(np.gradient(ce,axis=0)); N=H.hull(ce); N=nrm(flat(N,T)); b=np.cross(T,N); am=wave['amp']*rng.uniform(.70,1.25); la=wave['long']*rng.uniform(.88,1.14); ph=rng.uniform(0,6.28) if wave.get('free') else rng.normal(0,.55)+(1.57 if ce[25,0]>0 else -1.57); e=am*st(*wave['start'],u)*(1+(wave.get('end',1.)-1)*st(.08,.26,u))
        for a in i:
            v=np.stack([np.interp(U[a],u,ce[:,c_]) for c_ in range(3)],1)-P[a]; e2=pull[0]*st(-.06,.03,U[a])+(pull[1]-pull[0])*st(*span,U[a]); O[a]=P[a]+v*e2[:,None]
            if wave: f=2*np.pi*u/la+ph+rng.normal(0,wave.get('lag',.30)); k2=e*rng.uniform(.80,1.15); d=b*(k2*np.sin(f))[:,None]+N*(k2*wave.get('lift',.45)*(np.cos(f)+.75))[:,None]; O[a]+=np.stack([np.interp(U[a],u,d[:,c_]) for c_ in range(3)],1)
    o=[];b_=0;ls=[]
    for p in Ps: o.append(O[b_:b_+len(p)]); ls.append(l[b_:b_+len(p)]); b_+=len(p)
    return o,ls
def drop(H,p,L,k=24,uneven=.06,seed=0,seg=17,volume=1.,rise=.040,layers=LONG,field=None,wave=None,crown_z=-.045,part_at=88.,sweep=.22,narrow=.085,pull=(.18,.55),keep=None,limit=None,tip=.70,reach=dict(under=.2,mid=.095,top=.055,fine=.075),rows=True,shoulders=True,wrap=1.1,flat_top=.55,strips=None,short_front=0.,span=(-.05,.20)):
    """hair let down from a parting p: in layers that lie as they grow, the ones from the parting outermost; L: metres below the ear"""
    seg=round(seg*FINE[0]); layers={n:(l[0]*(FINE[1] if n in('mid','top') else 1),l[1],l[2]*(FINE[2] if n in('mid','top') else .9),*l[3:]) for n,l in layers.items()}   # (long hair is made of more and narrower locks with more bends in them)
    pl=part_line(H,*p,z1=crown_z); A,B=pl[0],pl[-1]; A2=A+(A-B)*.6; f=field or fall_field(H,A2,B,sweep=sweep,split=-9,fwd=0.); it=[]
    for li,(name,(gap,h,w,sp,cols,tw)) in enumerate(layers.items()):
        if strips: sp=strips.get(name,sp)
        rng=np.random.default_rng(seed*10+li+100); R=H.roots(gap,seed*10+li,lo=.0010); R=R[np.abs(seg_away(R,A,B)[0]).max(1)>.004]
        if rows and name!='fine':
            kk={'under':5,'mid':7,'top':8}[name]; t=np.linspace(.03,.97,kk)*(len(pl)-1); q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1)
            for sg in(1,-1): R=np.r_[R,H.on(q+np.array([sg*(.0014+.0012*li),0,0])-C0)]
            if name!='top': hl=H.edge(np.concatenate([np.arange(12,66,9.)+li*3,-np.arange(12,66,9.)-li*3])); hl[:,1]+=.0025; R=np.r_[R,H.on(hl-C0)]
        if name!='under': R=R[(R[:,1]>.054)|(R[:,2]<-.045)]   # (what grows at the sideburns lies under what comes down from above)
        if keep is not None: R=R[keep(R,name)]
        dp=np.linalg.norm(seg_away(R,A,B)[0],axis=1); r=reach.get(name,1.); m=dp<r*rng.uniform(.8,1.08,len(R)); R,dp=R[m],dp[m]; n=len(R); N=H.skull_n(R-C0); D=nrm(flat(f(R+N*.001,0,None),N))+N*((.30 if name!='top' else .38)*(.35+.65*st(.0,.050,np.linalg.norm(R-B,axis=1))))[:,None]
        hh=h*volume*rng.uniform(.9,1.1,n)*(1-flat_top*st(.2*r,r,dp))*(1-.45*st(.10,.0,R[:,1])); hh=hh*(.72+.28*st(.0,.035,np.linalg.norm(R-A,axis=1)))*(.66+.34*st(.0,.045,np.linalg.norm(R-B,axis=1)))
        to=np.where(H.az(R)*(1+.10*rng.uniform(-1,1,n))<part_at,1.,-1.)
        def fl(X,s,d,to=to): # some of it goes in front of the shoulders and the rest behind them: which, is settled where it grows
            o=f(X,s,d); k_=st(.025,-.060,X[:,1]); zt=np.where(to>0,.036,-.088); o[:,2]+=k_*to*1.1*np.clip((zt-X[:,2])*to/.05,0,1); o[:,0]-=st(-.06,-.12,X[:,1])*np.sign(X[:,0])*1.1*np.clip((np.abs(X[:,0])-narrow)/.05,0,1); return o
        P=grow(H,R,D,.30+L+.05,lying(hh,rise,n),fl if shoulders else f,M=96,turn=.030); s=arc(P); y=P[...,1]; k0=np.where((y<.0).any(1),(y<.0).argmax(1),y.shape[1]-1); s0=s[np.arange(n),k0]
        bl=L*np.ones(n)-short_front*st(.0,.05,R[:,2]); P=cut(P,s<=(s0+bl)[:,None]) if limit is None else cut(P,limit(R,P,s,s0,bl,name,rng)); it.append([name,R,P,s0,w*rng.uniform(.85,1.15,n),rng.choice(sp,n),cols,tw,n])
    if k: Ps,ls=to_sections(H,[i[2] for i in it],[i[3] for i in it],k,seed,pull=pull,wave=wave,span=span)
    else: Ps,ls=[i[2] for i in it],[np.zeros(i[8],int) for i in it]
    own=np.random.default_rng(seed+9).uniform(-.5,1.,200); ms=[]
    for li,(i,P,l) in enumerate(zip(it,Ps,ls)):
        name,R,_,s0,w,sp,cols,tw,n=i; rng=np.random.default_rng(seed*10+li+300); s=arc(P); less=np.maximum(0,uneven*(.5*own[l]+.75*rng.random(n)**1.2)*(1. if name!='under' else .8)); P=cut(P,s<=np.maximum(s[:,-1]-less,.03)[:,None])
        ms.append(cards(H,P,w,sp,seg=seg if name!='under' else max(6,int(seg*.62)),cols=cols,twist=tw,even=1.8,crowd=.5,seed=seed+li,wrap=side_wrap(H,wrap),root=.55,rnd=.30,tip=tip,twenv=lambda Q:st(.05,-.05,Q[...,1])))
    return ms,pl,f
def let_down(H,p,L,extra=(),**k):
    ms,pl,f=drop(H,p,L,**k); return [crown(H,pl,capflow(f)),baby(H,down_edge(H))]+ms+list(extra),parted(*p)

_wisps=wisps
def wisps(H,spec,seed=0,h=.007,wave=.006,line=.007):
    e=H.edge; H.edge=lambda a,h=0.:e(a,h)+np.array([0,line,0]); o=_wisps(H,[(a,L,w*.72,s_) for a,L,w,s_ in spec],seed,h,wave); del H.edge; return o
STRAIGHT=dict(under=(5,0),mid=(0,5,1),top=(0,1),fine=(3,4))
def her_wavy(H): return let_down(H,(-.020,-.012),.290,k=26,uneven=.09,seg=23,volume=1.15,part_at=103.,narrow=.074,pull=(.15,.40),wave=dict(amp=.0125,long=.165,start=(-.10,.05),lift=.7,end=1.2,lag=.25),seed=4)
def her_straight(H): return let_down(H,(0,0),.330,k=30,uneven=.115,seg=14,volume=.95,part_at=104.,narrow=.066,pull=(.10,.62),span=(.02,.26),tip=.50,wave=dict(amp=.0045,long=.27,start=(-.03,.14),lift=.6,end=1.5),strips=dict(under=(0,1),mid=(0,1,2),top=(1,2,0),fine=(3,4)),seed=5)
def her_loose(H): return let_down(H,(-.026,-.012),.415,k=26,uneven=.14,seg=25,volume=1.60,rise=.050,part_at=128.,narrow=.074,pull=(.15,.52),span=(-.02,.30),tip=.60,wave=dict(amp=.0165,long=.185,start=(-.08,.06),lift=.85,end=1.15,lag=.22),layers=dict(under=(.0245,.0060,.042,(0,1),1,.0),mid=(.0186,.0125,.034,(0,1,2),1,.12),top=(.0150,.0175,.029,(0,1,2,3),1,.16),fine=(.036,.0180,.022,(3,4,2),1,.30)),seed=14)
def her_flowing(H): return let_down(H,(.004,.002),.465,k=28,uneven=.15,seg=20,volume=1.1,part_at=100.,narrow=.066,pull=(.10,.62),span=(.04,.36),tip=.48,wave=dict(amp=.0085,long=.30,start=(-.02,.16),lift=.7,end=1.7),strips=dict(under=(0,1),mid=(0,1,2),top=(1,2,0),fine=(3,4)),seed=6)
def inward(H,p,a=-.050,b=-.105,k=1.5,up=.0,sweep=.30,crown_z=-.045):
    pl=part_line(H,*p,z1=crown_z); f0=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=sweep,split=-9,fwd=0.)
    def f(X,s,d): o=f0(X,s,d); q=nrm((X-np.array([0,0,-.03]))*[1,0,1]); return o-q*(k*st(a,b,X[:,1]))[:,None]+np.array([0,up,0])*st(-.085,-.125,X[:,1])[:,None]
    return f
def her_medium(H): p=(.026,.012); return let_down(H,p,.150,k=22,uneven=.030,seg=15,volume=1.55,rise=.046,field=inward(H,p,up=.6),part_at=1e9,narrow=9.,pull=(.10,.35),span=(-.02,.10),wave=dict(amp=.0055,long=.15,start=(-.05,.05),lift=.9),strips=dict(under=(0,),mid=(0,1),top=(0,1),fine=(3,4)),seed=7,shoulders=False)
def her_bob(H):
    p=(-.024,-.014); lim=lambda R,P,s,s0,bl,name,rng:P[...,1]>(-.052-.020*st(-.06,.03,P[...,2])+(.006*rng.random(len(P)))[:,None])
    return let_down(H,p,.10,k=0,uneven=0.,seg=12,volume=1.0,field=inward(H,p,a=-.01,b=-.05,k=.75,sweep=.05),limit=lim,part_at=1e9,strips=dict(under=(5,),mid=(5,5,0),top=(5,0,5),fine=(5,)),layers=dict(under=(.0180,.0070,.036,(5,),1,.0),mid=(.0120,.0105,.028,(5,),1,.04),top=(.0100,.0135,.024,(5,),1,.05)),tip=1.,seed=8,shoulders=False)
def her_lob(H): p=(-.032,-.018); return let_down(H,p,.115,k=26,uneven=.045,seg=16,volume=1.35,rise=.040,field=inward(H,p,k=.35,sweep=.42),part_at=1e9,pull=(.15,.42),span=(-.06,.08),wave=dict(amp=.0090,long=.130,start=(-.12,.0),lift=.9,end=1.15,lag=.30,free=True),strips=dict(under=(1,),mid=(1,2),top=(1,2,3),fine=(3,2)),tip=.8,seed=9,shoulders=False)
def fringe_at(H,p,long=1.,seg=11):
    """a curtain fringe: from the parting over the brow, then away along the cheekbones"""
    pl=part_line(H,*p); ms=[]
    def ff(X,s,d): sg=np.sign(X[:,0]-p[0]); y=X[:,1]; a=st(.095,.066,y); b=st(.060,.022,y); return np.stack([sg*(.80-.42*a+.62*b),-.40-1.0*a+.18*b,.55*(1-a)-.16*b],1)
    for li,(k,h,w,L0) in enumerate(((11,.0050,.024,.162),(10,.0080,.021,.156),(8,.0110,.018,.144))):
        rng=np.random.default_rng(60+li); t=np.linspace(.0,.42,k)*(len(pl)-1); q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1); R=np.concatenate([H.on(q+np.array([sg*(.0012+.0015*li),0,0])-C0) for sg in(1,-1)]); sg=np.r_[np.ones(k),-np.ones(k)]; n=len(R); z=np.tile(np.linspace(0,1,k),2); N=H.skull_n(R-C0); D=nrm(np.stack([sg*.8,0*z,.55*np.ones(n)],1))+N*.50; L=L0*long*(.80+.42*z)*rng.uniform(.93,1.05,n); hh=h*(1+.5*z)
        P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.02))+.001,ff,M=64,turn=.022,cling=.45,hug=.45); ms.append(cards(H,P,w*rng.uniform(.85,1.15,n),rng.choice((0,3,1) if li else (0,),n),seg=seg,root=.5,tip=.6,twist=.08,seed=60+li,rnd=.3))
    return ms
def her_fringe(H): return let_down(H,(0,0),.205,k=26,uneven=.06,seg=16,volume=1.1,sweep=.42,part_at=95.,pull=(.12,.40),wave=dict(amp=.0075,long=.16,start=(-.04,.08),lift=.6),extra=fringe_at(H,(0,0)),seed=9)
def her_curtain(H): return let_down(H,(0,0),.330,k=24,uneven=.09,seg=20,volume=1.25,sweep=.42,part_at=105.,narrow=.074,pull=(.12,.42),wave=dict(amp=.0110,long=.185,start=(-.06,.06),lift=.8,end=1.2),extra=fringe_at(H,(0,0),1.16,13),seed=19)
def her_blunt(H):
    ms=[]; f=lambda X,s,d:np.stack([X[:,0]*2.5*st(.13,.09,X[:,1]),-.18-1.5*st(.112,.090,X[:,1]),1.-1.12*st(.108,.084,X[:,1])],1)
    for li,(gap,h,w,sp) in enumerate(((.0095,.0050,.024,(5,)),(.0088,.0085,.021,(5,0)),(.0100,.0115,.018,(5,0)))):
        rng=np.random.default_rng(80+li); R=H.roots(gap,80+li,lo=.002,where=lambda X:(X[:,2]>.004)&(np.abs(X[:,0])<.052)&(X[:,1]>.092)); n=len(R); N=H.skull_n(R-C0); hh=h*rng.uniform(.9,1.1,n)*np.ones(n)*(1+.3*st(.05,.0,R[:,2])); P=grow(H,R,nrm(flat(f(R,0,None),N))+N*.45,np.full(n,.17),lambda s,X:hh*(1-np.exp(-s/.018))+.0008,f,M=64,turn=.016,cling=.75,hug=.7); hem=.0590-.014*st(.02,.055,np.abs(P[...,0]))+(.0045*rng.random(n)-.002)[:,None]; P=cut(P,P[...,1]>hem); ms.append(cards(H,P,w*rng.uniform(.9,1.1,n),rng.choice(sp,n),seg=8,root=.6,twist=.03,seed=80+li,rnd=.25,tip=.95))
    a,o=let_down(H,(0,0),.315,k=30,uneven=.105,seg=14,volume=1.0,part_at=104.,narrow=.066,pull=(.10,.60),span=(.02,.24),tip=.50,wave=dict(amp=.0045,long=.27,start=(-.03,.14),lift=.6,end=1.5),strips=dict(under=(0,1),mid=(0,1,2),top=(1,2,0),fine=(3,4)),extra=ms,seed=25,keep=lambda R,name:~((R[:,2]>.030)&(np.abs(R[:,0])<.040)&(R[:,1]>.085))|(name=='under')); return a,{}
GATHER=((.0190,.0022,.031,(5,0),1,1.),(.0145,.0046,.025,(0,5,1),1,.050),(.0140,.0070,.019,(0,1,2),1,.026))
def her_ponytail(H):
    G=H.on(np.array([[0,.62,-.80]]))[0]; ms,nG=gathered(H,G,bump=.004,layers=GATHER,seg=8); ax=nG+np.array([0,.35,-.25]); ms+=[tail(H,G,nG,.38,78,axis=ax,r0=.010,r1=.036,wave=(.013,.21),turn=.050,ends=.38,w=.030,seg=14,strips=(0,1,2)),tie(H,G+nrm(ax)*.013,nrm(ax),.0125),wisps(H,WISP,1,h=.004)]
    return [crown(H,flow=back_edge(G)),baby(H,back_edge(G),length=(.016,.030),lift=.10)]+ms,{}
WISP=[(47,.150,.011,3),(-49,.155,.011,3),(54,.115,.010,2),(-57,.115,.010,2),(62,.09,.010,4),(-64,.09,.010,4)]
def her_sleek(H):
    G=H.on(np.array([[0,-.42,-.92]]))[0]; pl=part_line(H,0,0); ms,nG=gathered(H,G,bump=.0,layers=((.0190,.0020,.031,(5,),1,1.),(.0140,.0036,.026,(5,0),1,.060),(.0140,.0052,.020,(5,0),1,.026)),seg=9); ax=nrm(nG+np.array([0,-.55,0])); ms+=[tail(H,G,nG,.34,56,axis=ax,r0=.009,r1=.022,wave=(.004,.30),turn=.030,ends=.22,w=.027,seg=13,strips=(0,5,0),h=.012),tie(H,G+ax*.012,ax,.0115)]
    return [crown(H,flow=back_edge(G),thick=.0024),baby(H,back_edge(G),length=(.012,.022),lift=.06,h=.0012)]+ms,{}
def knot(H,G,nG,c,ax,r,n,seed,loose_=.0,w=.021):
    b=bun(H,c,ax,r,n=n,seed=seed); ms=[b[0]]
    for li,(P,O) in enumerate(b[1:]): rng=np.random.default_rng(li+seed); m=len(P); P=P+(O*(loose_*np.sin(rng.uniform(0,6.28,(m,1))+np.linspace(0,1,P.shape[1])[None]*rng.uniform(4,9,(m,1)))*rng.uniform(.2,1.,(m,1)))[...,None] if loose_ else 0); ms.append(cards(H,P,w*rng.uniform(.8,1.2,m),rng.choice((0,1),m),seg=10,root=.7,tip=.7,out=lambda Q:nrm(Q-c),seed=li,loose=.10,rnd=.45,v=(0.02,.80)))
    return ms
def her_bun(H):
    G=H.on(np.array([[0,-.46,-.90]]))[0]; ms,nG=gathered(H,G,bump=.007,ring=.016,out=.010,layers=GATHER,seg=9); ax=nrm(nG+np.array([0,-.05,0])); ms+=knot(H,G,nG,G+ax*.020,ax,.040,50,0,.0015)+[wisps(H,[(46,.17,.012,3),(-47,.165,.012,3),(55,.13,.011,2),(-57,.14,.011,2),(-150,.05,.010,4),(155,.05,.010,4)],2,wave=.009,h=.004)]
    return [crown(H,flow=back_edge(G)),baby(H,back_edge(G),length=(.014,.028),lift=.12)]+ms,{}
def her_topknot(H):
    G=H.on(np.array([[0,.90,-.40]]))[0]; ms,nG=gathered(H,G,bump=.007,ring=.020,out=.012,layers=((.0190,.0026,.031,(0,1),1,1.),(.0150,.0056,.024,(0,1,2),1,.055),(.0140,.0088,.018,(1,2,3),1,.030)),seg=8); ax=nrm(nG+np.array([0,.1,-.05])); c=G+ax*.026; ms+=knot(H,G,nG,c,ax,.044,62,3,.0055,.022); rng=np.random.default_rng(5); n=16; a=rng.uniform(0,6.28,n); u=nrm(np.cross(ax,[0,0,1.])); v=np.cross(ax,u); O=np.cos(a)[:,None]*u+np.sin(a)[:,None]*v; R=c+O*.036+ax*rng.uniform(-.004,.030,n)[:,None]; D=nrm(O+ax*rng.uniform(-.2,1.1,n)[:,None]); t=np.linspace(0,1,24)[None,:,None]; L=rng.uniform(.022,.046,n)[:,None,None]; P=R[:,None]+D[:,None]*L*t+(np.array([0,-1.,0])+.5*np.cross(D,ax)[:,None])*L*.7*t*t; ms.append(cards(H,P,.013,rng.choice((3,2,4),n),seg=5,root=.8,tip=.6,seed=5,out=lambda Q:nrm(Q-c),loose=.2,rnd=.4))
    ms.append(wisps(H,[(38,.19,.013,2),(-40,.18,.013,2),(48,.16,.012,3),(-50,.17,.012,3),(60,.12,.011,2),(-61,.12,.011,2),(150,.05,.011,4),(-154,.055,.011,4),(172,.045,.011,4)],2,wave=.010,h=.005))
    return [crown(H,flow=back_edge(G)),baby(H,back_edge(G),length=(.016,.032),lift=.16)]+ms,{}
def her_halfup(H):
    p=(0,0); G=H.on(np.array([[0,.30,-.95]]))[0]; hi=lambda X,d=0.:X[:,1]>.066+d+.10*np.clip(-X[:,2]-.02,0,.05)
    ms,pl,f=drop(H,p,.290,k=22,uneven=.09,seg=19,volume=1.35,rise=.070,rows=False,keep=lambda R,name:~hi(R,.012)|((name=='under')&~hi(R,.024)),reach=dict(under=1.,mid=1.,top=1.,fine=1.),flat_top=0.,part_at=110.,narrow=.095,sweep=.50,pull=(.15,.42),wave=dict(amp=.0130,long=.160,start=(-.09,.05),lift=.75,end=1.2,lag=.25),layers=dict(under=(.0210,.0050,.038,(0,1),1,0.),mid=(.0180,.0095,.034,(0,1),1,.1),top=(.0175,.0135,.027,(0,1,2),1,.15),fine=(.030,.0150,.020,(3,4,2),1,.3)),seed=21)
    g,nG=gathered(H,G,where=hi,layers=((.0175,.0034,.030,(5,0),1,1.),(.0135,.0066,.024,(0,1),1,.050),(.0130,.0098,.019,(0,1,2),1,.026)),bump=.005,out=.010,seg=8); ax=nrm(nG+np.array([0,-1.5,0])); ms+=g+[tail(H,G+nG*.002,nG,.29,30,axis=nrm(nG*.4+np.array([0,-1.,0])),r0=.008,r1=.034,wave=(.012,.150),turn=.010,ends=.30,h=.016,seg=17,w=.028,field=lambda X,s,d:np.array([0,-1.,.45])+0*X,strips=(1,2,0)),tie(H,G+nG*.010,nG,.0105,w=.009),wisps(H,[(46,.21,.013,3),(-47,.20,.013,3),(55,.17,.012,2),(-57,.17,.012,2)],3,wave=.009,h=.005)]
    return [crown(H,flow=back_edge(G)),baby(H,back_edge(G),length=(.014,.026),lift=.12)]+ms,{}
def plaited(H,C,r,per,seed=0,seg_per=7,flat_=.62,tip=.45):
    """three thick strands over and under one another along the line C (points, 3)"""
    s=arc(C[None])[0]; L=s[-1]; n=int(L/per*seg_per); t=np.linspace(0,1,n); X=np.stack([np.interp(t*L,s,C[:,c]) for c in range(3)],1); T=nrm(np.gradient(X,axis=0)); N=H.hull(X); N=nrm(flat(N,T)); N=nrm(gaussian_filter1d(N,3,axis=0,mode='nearest')); N=nrm(flat(N,T)); B=np.cross(T,N); big=(r*(.72+.28*st(0,.10,t))*(1-(1-tip)*st(.35,1.,t)))[:,None]; ms=[]; K=8
    for q in range(3):
        a=2*np.pi*t*L/per+q*2*np.pi/3; ce=X+B*(np.sin(a)[:,None]*big*.78)+N*(np.sin(2*a)[:,None]*big*.40); Tt=nrm(np.gradient(ce,axis=0)); Nn=nrm(flat(N,Tt)); Bb=np.cross(Tt,Nn); th=np.linspace(0,2*np.pi,K+1)[None]; O=np.cos(th)[...,None]*Bb[:,None]+np.sin(th)[...,None]*Nn[:,None]*flat_; V=ce[:,None]+O*(big*.62)[:,None]; NN=nrm(np.cos(th)[...,None]*Bb[:,None]*flat_+np.sin(th)[...,None]*Nn[:,None]); I=np.arange(n*(K+1)).reshape(n,K+1); a1,b1,c1,d1=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(); u=(5.06+.88*np.abs(((th/np.pi+q*.37)%2)-1))/8*np.ones((n,1)); v=(.12+.72*((t*L/.30)%2 if L<.29 else np.abs(((t*L/.27)%2)-1)))[:,None]*np.ones((1,K+1)); m=n*(K+1); tw=nrm(Tt[:,None]+.35*np.cross(Tt[:,None]*np.ones((1,K+1,1)),NN)); ms.append(dict(V=V.reshape(-1,3),N=NN.reshape(-1,3),T=tw.reshape(-1,3),uv=np.stack([u,v],2).reshape(-1,2),F=np.r_[np.stack([a1,b1,c1],1),np.stack([b1,d1,c1],1)],loose=np.repeat(st(.05,.8,t)*.6,K+1),rand=np.full(m,.35+.15*q)))
    return ms,X,T,big[:,0]
def her_braid(H):
    G=H.on(np.array([[.50,-.42,-.80]]))[0]; ms,nG=gathered(H,G,bump=.006,ring=.012,out=.008,layers=((.0185,.0030,.031,(0,1),1,1.),(.0145,.0060,.025,(0,1,2),1,.055),(.0140,.0090,.019,(1,2,3),1,.028)),seg=9)
    fld=lambda X,s,d:np.stack([.15*st(.0,-.08,X[:,1])*0+.9*np.clip((.070-X[:,0])/.05,-1,1),-1.+0*X[:,0],1.5*st(-.02,-.07,X[:,1])*np.clip((.075-X[:,2])/.06,0,1)],1); C=grow(H,G[None]+nG*.012,nrm(nG*.5+np.array([.5,-.7,.35]))[None],np.array([.40]),lambda s,X:np.array([.034]),fld,M=120,turn=.040,cling=.0,hug=0.,smooth=5.)[0]
    b,X,T,big=plaited(H,C,.0215,.056,seg_per=8); ms+=b; e=X[-1]; ax=T[-1]; ms.append(tie(H,e-ax*.004,ax,.0085,w=.010)); P,q,o,_=bundle(H,e,ax,.075,16,.006,.013,seed=6,turn=.05,wave=(.003,.10),ends=.45,h=.015); ms.append(cards(H,P,.016,np.random.default_rng(2).choice((3,1),16),seg=6,root=.8,seed=6,out=outs(q,o,6),rnd=.35)); ms.append(wisps(H,[(42,.19,.013,3),(-44,.18,.013,3),(52,.15,.012,2),(-54,.14,.012,2),(63,.10,.011,4),(-64,.10,.011,4)],4,wave=.009,h=.005))
    return [crown(H,flow=back_edge(G)),baby(H,back_edge(G),length=(.016,.030),lift=.14)]+ms,{}
def her_pixie(H): return _s.her_pixie(H),parted(.030,.030)
def her_curls(H):
    p=(.018,.010); pl=part_line(H,*p); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.25,split=-9,fwd=0.); ms=[]
    for li,(gap,h,w,sp,seg,L0,am) in enumerate(((.0215,.010,.036,(7,),7,.165,.004),(.0190,.022,.034,(7,),9,.245,.007),(.0170,.033,.031,(7,),9,.240,.009),(.0180,.043,.027,(7,),9,.205,.010))):
        R=H.roots(gap,30+li,lo=.001); a=np.r_[np.arange(6,70,11.)+li*2,-np.arange(6,70,11.)-li*2]; e=H.edge(a); e[:,1]+=.002; R=np.r_[R,H.on(e-C0)] if li<3 else R; rng=np.random.default_rng(30+li); n=len(R); dp=np.linalg.norm(seg_away(R,pl[0],pl[-1])[0],axis=1); N=H.skull_n(R-C0); wob=rng.normal(0,.16,(n,3)); fr0=st(.030,.0,edge_dist(H,R))*st(80,50,H.az(R)); D=nrm(flat(f(R,0,None),N))+N*(1.1-.75*fr0)[:,None]+wob; low=st(.05,-.02,R[:,1]); fr=st(.045,.075,R[:,2]); L=(L0-.06*low-.045*fr)*rng.uniform(.74,1.08,n); hh=h*(1-.55*low)*rng.uniform(.8,1.15,n)*(1-.45*fr0)*(.55+.45*st(.0,.055,dp))
        P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.030))+.001,lambda X,s,d:f(X,s,d)+wob*.8+.22*nrm((X-[0,0,-.03])*[1,0,1])*st(.0,.08,s)[:,None]*st(-.10,.02,X[:,1])[:,None],M=80,turn=.034,cling=.35,hug=.0); P=wavy(H,P,am*rng.uniform(.7,1.3,n),rng.uniform(.085,.13,n),rng.uniform(0,6.28,n),start=.01,full=.06,lift=.8)
        ms.append(cards(H,P,w*rng.uniform(.8,1.2,n),rng.choice(sp,n),seg=seg,root=.55,tip=.85,twist=.15 if li else .05,hullmix=.85,seed=30+li,rnd=.50,wrap=side_wrap(H,.9),spread=.2))
    for m in ms: r_=m['rand']; u=m['uv']; u[:,0]=np.where((r_*97)%1<.5,15/8-u[:,0],u[:,0]); m['rand']=.36+.26*r_   # (half of them wind the other way)
    return [crown(H,pl,capflow(f)),baby(H,down_edge(H),lift=.2)]+ms,{}
def coily(H,out,w=.0145,gap=.0062,seed=0,tile=3,heart=.86,layers=((.93,1.15),(1.0,1.)),tilt=.36,flat=.0):
    """very curly hair as one round body: a closed sheet covered with coils, and over it hundreds of small bunches of coils lying on it every way. out(X, d): how far it stands out over a place of the scalp d metres in from its edge"""
    rng=np.random.default_rng(seed); ms=[]; dist=lambda X:np.maximum(edge_dist(H,X),0)*(H.line(X)>-.0005); U0,U1=(6+.12)/8,(6+.38)/8; V0,V1=(tile+.24)/8,(tile+.76)/8
    c=cap(H,None,K=60,rows=14,thick=.0026); X=c['V'].reshape(61,-1,3); m=X.shape[1]; N=H.skull_n(X-C0); X=X+N*(out(X,dist(X.reshape(-1,3)).reshape(61,m))*heart)[...,None]; X=np.where((np.arange(m)>0)[None,:,None],X,c['V'].reshape(61,-1,3)); O=nrm(X-C0-[0,.012,-.012])
    i,j=[x.ravel() for x in np.meshgrid(np.arange(60),np.arange(m-1),indexing='ij')]; Q=np.stack([X[i,j],X[i+1,j],X[i,j+1],X[i+1,j+1]],1); On=np.stack([O[i,j],O[i+1,j],O[i,j+1],O[i+1,j+1]],1); n=len(Q); fu=rng.random(n)<.5; fv=rng.random(n)<.5; a_=np.array([0,1,0,1.])[None]; b_=np.array([0,0,1,1.])[None]; a_=np.where(fu[:,None],1-a_,a_); b_=np.where(fv[:,None],1-b_,b_); uv=np.stack([U0+(U1-U0)*a_,V0+(V1-V0)*b_],2)
    def quads(Q,On,uv,rand,loose,al,dmin): n=len(Q); T=nrm(nrm(flat_(np.repeat(rng.normal(0,1,(n,1,3)),4,1),On))*.42+On); ix=np.arange(n*4).reshape(n,4); return dict(V=Q.reshape(-1,3),N=On.reshape(-1,3),T=T.reshape(-1,3),uv=uv.reshape(-1,2),F=np.concatenate([ix[:,[0,1,2]],ix[:,[1,3,2]]]),loose=np.full(n*4,loose),rand=np.repeat(rand,4),al=np.full(n*4,al) if np.isscalar(al) else np.repeat(al,4),dmin=dmin)
    ms.append(quads(Q,On,uv,np.full(n,.5),.1,.0,.45))
    for li,(k,sc) in enumerate(layers):
        R=H.roots(gap*(1.25 if li==0 else 1.),seed*7+li,lo=.0006); a=np.arange(-178,180,4.5)+li*2.2; ed=H.edge(a); ed[:,1]+=.0012; R=np.r_[R,H.on(ed-C0)]; R=R[ear_r(H,R,.006)[0]>1]; d=dist(R); N=H.skull_n(R-C0); o=out(R,d); keep=rng.random(len(R))<np.clip(.30+o/.030,0,1); R,d,N,o=R[keep],d[keep],N[keep],o[keep]; n=len(R)
        big=rng.uniform(.80,1.25,n)*sc*(.55+.45*st(.0,.022,d)); P=R+N*(np.maximum(o*k+rng.normal(0,.0018,n)*(o>.004),.0016))[:,None]; On=nrm(P-C0-[0,.012,-.012]); t1=nrm(flat_(rng.normal(0,1,(n,3)),On)); t2=np.cross(On,t1); lean=rng.normal(0,tilt,n)[:,None]; t1b=nrm(t1*np.cos(lean)+On*np.sin(lean)); W=(w*big)[:,None]; c4=[P-t2*W*.5-t1b*W*.8,P+t2*W*.5-t1b*W*.8,P-t2*W*.5+t1b*W*.8,P+t2*W*.5+t1b*W*.8]; Q=np.stack(c4,1); N4=nrm(On[:,None]+.18*(Q-P[:,None])/W[:,None]); uv=np.broadcast_to(np.stack([(6+np.array([.02,.48,.02,.48]))/8,(tile+np.array([.02,.02,.98,.98]))/8],1)[None],(n,4,2)); ms.append(quads(Q,N4,uv,.38+.24*rng.random(n),.25,.012*np.ones(n)*0+np.where(d<.006,.0,9.),(.66,.92)[li]))
    return ms
flat_=flat
def globe(c,r):
    """how far it is from the scalp to a ball round the head"""
    c,r=np.array(c),np.array(r)
    def out(H,X,d,rise=.026,least=.003):
        N=H.skull_n(X-C0); p=(X-c)/r; n=N/r; a=(n*n).sum(-1); b=(p*n).sum(-1); q=(p*p).sum(-1)-1; s=(-b+np.sqrt(np.maximum(b*b-a*q,0)))/a; return np.maximum(s,least)*np.sqrt(np.clip(d/rise,0,1))
    return out
def her_afro(H): g=globe((0,.052,-.030),(.136,.128,.136)); return coily(H,lambda X,d:g(H,X,d,.034),seed=2)+[baby(H,down_edge(H),lift=.4,length=(.007,.013))],{}
def _BOX(H):
    K=721; a=np.linspace(-180,180,K); E=H.edge(a); E[-1]=E[0]; E[:,1]-=.0010; D0=nrm(E-C0); pl=part_line(H,0,0,z1=-.05); a0,a1=pl[0]-C0,pl[-1]-C0; ab=a1-a0; t=np.clip(((E-C0-a0)*ab).sum(1)/(ab@ab),0,1); po=nrm(a0+t[:,None]*ab)
    def at(u,r): i=np.interp(u%1,np.linspace(0,1,K),np.arange(K)); j=np.minimum(i.astype(int),K-2); w=(i-j)[...,None]; q=r[...,None]; return (D0[j]*(1-w)+D0[j+1]*w)*(1-q)+(po[j]*(1-w)+po[j+1]*w)*q
    rows=np.array([0,.14,.30,.46,.64,.82,1.]); V=[];N=[];T=[];uv=[];F=[];b=0;Rt=[];rk=[]
    for i in range(6):
        rm=(rows[i]+rows[i+1])/2; u=np.linspace(0,1,200); per=arc(H.on(at(u,np.full(200,rm)))[None])[0,-1]; n=max(8,int(round(per/.0215))); 
        for c in range(n):
            g=5; x=np.linspace(0,1,g); U,Rr=np.meshgrid(x,x,indexing='ij'); eu=.0006/(per/n); er=.0005/max(1e-4,np.linalg.norm(np.diff(H.on(at(np.full(2,(c+.5)/n),rows[i:i+2])),axis=0))); uu=(c+(i%2)*.5+eu+(1-2*eu)*U)/n; rr=rows[i]+(rows[i+1]-rows[i])*(er*(i>0)+(1-er*(1+(i>0)))*Rr); X=H.on(at(uu,rr)); n_=H.skull_n(X-C0); d=np.maximum(np.abs(U-.5),np.abs(Rr-.5))*2; h=.0009+.0042*(1-d**2.2); X=X+n_*h[...,None]; ce=X[g//2,g//2]; Tt=nrm(flat(ce-X,n_)+1e-6); Tt[g//2,g//2]=nrm(flat(np.array([0,-1.,-.2]),n_[g//2,g//2]))
            du=np.gradient(X,axis=0);dr=np.gradient(X,axis=1); nn=nrm(np.cross(dr,du)); nn=nn*np.sign((nn*n_).sum(-1,keepdims=True)); I=np.arange(g*g).reshape(g,g)+b; A,B,C,Dd=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(); F.append(np.r_[np.stack([A,B,C],1),np.stack([B,Dd,C],1)]); b+=g*g; ang=np.arctan2(Rr-.5,U-.5); sq=np.abs(((ang/np.pi*2)%2)-1); V.append(X.reshape(-1,3));N.append(nn.reshape(-1,3));T.append(Tt.reshape(-1,3));uv.append(np.stack([(5.1+.8*sq)/8,.010+.30*(1-d)],2).reshape(-1,2)); Rt.append(ce); rk.append(i)
    n=sum(len(x) for x in V); ms=[dict(V=np.concatenate(V),N=np.concatenate(N),T=np.concatenate(T),uv=np.concatenate(uv),F=np.concatenate(F),loose=np.zeros(n),rand=np.random.default_rng(1).random(len(Rt)).repeat(25))]
    R=np.array(Rt); rk=np.array(rk); n=len(R); rng=np.random.default_rng(8); N=H.skull_n(R-C0); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.30,split=-.034,fwd=.4); D=nrm(flat(f(R,0,None),N))+N*.7; hh=+.0050+.0018*rk+.004*rng.random(n); P=grow(H,R,D,.62,lambda s,X:hh*(1-np.exp(-s/.012))+.002,f,M=110,turn=.024,cling=.7,hug=.7); s=arc(P); y=P[...,1]; k0=np.where((y<0).any(1),(y<0).argmax(1),y.shape[1]-1); s0=s[np.arange(n),k0]; P=cut(P,s<=(s0+.300-.03*rng.random(n))[:,None]); P=wavy(H,P,.0022*rng.uniform(.5,1.5,n),rng.uniform(.10,.16,n),rng.uniform(0,6.28,n),start=.05,full=.15,lift=.3)
    s=arc(P); L=s[:,-1]; per=.150; sd=5
    for q in range(4):
        i=np.where(L>q*per+.004)[0]; 
        if not len(i): break
        s1=np.minimum(L[i],(q+1)*per); t=np.linspace(0,1,14); Q=np.stack([np.stack([np.interp(q*per+(s1[j]-q*per)*t,s[a_],P[a_,:,c]) for c in range(3)],1) for j,a_ in enumerate(i)]); vm=(s1-q*per)/per
        for rot in(np.pi/4,-np.pi/4): c=cards(H,Q,.0150,0,seg=5,root=1. if q else .8,bow=0.,rnd=.55,seed=sd,even=.6,tilt=rot,loose=1.,lspan=(q*per/L[i],s1/L[i])); u=c['uv']; m=c['V'].shape[0]//len(i); x=(u[:,0]*8-.5+.485)/.97; c['uv']=np.stack([(6.5+.5*np.clip(x,.02,.98))/8,np.clip(u[:,1]*np.repeat(vm,m),.0008,.9992)],1); c['rand']=np.random.default_rng(77).random(n)[i].repeat(m); ms.append(c)
    e=P[:,-9:]; d=nrm(e[:,-1]-e[:,0]); Q=e[:,-1:]-d[:,None]*.006+d[:,None]*np.linspace(0,.030,12)[None,:,None]; ms.append(cards(H,Q,.008,3,seg=2,root=.8,seed=3)); return ms+[babies(H,down_edge(H),length=(.008,.015),gap=.0075)]
def her_braids(H):
    a=_BOX(H); return a,{}
HERS=dict(medium=her_medium,wavy=her_wavy,straight=her_straight,fringe=her_fringe,bob=her_bob,ponytail=her_ponytail,halfup=her_halfup,bun=her_bun,pixie=her_pixie,curls=her_curls,braids=her_braids,loose=her_loose,flowing=her_flowing,lob=her_lob,curtain=her_curtain,blunt=her_blunt,braid=her_braid,sleek=her_sleek,topknot=her_topknot,afro=her_afro)
# ---------------------------------------------------------------- his
def him_short(H): return _s.him_sidepart(H),parted(.034,.034)
def him_swept(H): return _s.him_swept(H),{}
def him_crop(H): return _s.him_crop(H),{}
def him_slicked(H): return _s.him_slicked(H),{}
def him_buzz(H):
    w0=np.array([.012,.13,-.075])
    def f(X): a=nrm(X-w0); t=st(.06,.10,X[:,1]); return a*(.9*t+.25)[:,None]+np.array([0,-1.,0])*(1-t)[:,None]+np.array([0,0,.6])*(t*st(-.06,.0,X[:,2]))[:,None]
    k=[_tufts(H,f,.0050,lambda X:.0085+.003*st(.05,.10,X[:,1]),.0130,seed=1,h=.0022,seg=1,noise=.16,lift=.5,cling=.3,dmin=.95,base=.0006,tiles=(4,5,6,7)),_babies(H,f,length=(.005,.009),gap=.0062,w=.0115,seg=1)]; k[0]['rand']=.45+.1*k[0]['rand']; return k,dict(close=1)
def him_tied(H):
    G=H.on(np.array([[0,.30,-.95]]))[0]; ms,nG=gathered(H,G,bump=.004,layers=((.0190,.0026,.030,(5,0),1,1.),(.0145,.0052,.024,(0,1),1,.050),(.0135,.0080,.019,(0,1,2),1,.026)),seg=8); ax=nrm(nG+np.array([0,-.25,0])); ms+=[tail(H,G,nG,.150,46,axis=ax,r0=.009,r1=.020,wave=(.006,.10),turn=.032,ends=.45,h=.012,seg=9,w=.022,strips=(1,2,3)),tie(H,G+ax*.013,ax,.0118)]
    return [crown(H,flow=back_edge(G)),baby(H,back_edge(G),length=(.012,.022),lift=.10)]+ms,{}
def him_curly(H):
    o=lambda X,d:(.0045+.0190*st(.045,.105,X[...,1])+.003*st(.02,.05,X[...,2]))*np.sqrt(np.clip(d/.016,0,1)); return coily(H,o,w=.0205,gap=.0078,seed=5,tile=2,heart=.55,layers=((.75,1.1),(1.,1.)),tilt=.55)+[baby(H,down_edge(H),length=(.007,.012))],{}
def him_afro(H): g=globe((0,.058,-.034),(.112,.112,.122)); return coily(H,lambda X,d:g(H,X,d,.022),w=.0130,seed=3)+[baby(H,down_edge(H),lift=.4,length=(.006,.011))],{}
def him_tousled(H):
    p=.022
    def f(X): t,fr,sd=zones(X); r=st(p+.006,p-.006,X[:,0]); T=np.stack([-.75*r+.7*(1-r),-.20-.25*(1-fr),.48*fr-.55*(1-fr)],1); lo=st(.105,.040,X[:,1]); S=np.stack([np.sign(X[:,0])*.05,-1.+0*t,-.22-.35*st(-.03,-.10,X[:,2])],1); return T*(1-lo)[:,None]+S*lo[:,None]
    Ln=lambda X:.052+.036*st(.05,.11,X[:,1])-.012*st(.02,-.02,X[:,1]); ht=lambda X:.0085+.0165*zones(X)[0]*(.55+.65*zones(X)[1])
    ms=_short(H,f,Ln,ht,((.0160,.95,.031,(0,1),.45),(.0140,1.,.026,(1,2),.75),(.0132,1.,.021,(2,1,3),1.),(.020,1.08,.017,(3,2),1.15)),seed=18,seg=6,lift=.85,noise=.30,edge=6.,cling=.35,twist=.22,hug=.2,gravity=.25)
    P=[c for c in ms]; return [_s.cap(H,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=.0032,dmin=.6),_s.fade_sides(H,f,L=.018,h=.0035,seed=14,hi=.040),baby(H,f,length=(.010,.018))]+P,{}
def him_shoulder(H): p=(.010,.006); return let_down(H,p,.135,k=24,uneven=.055,seg=16,volume=1.10,rise=.040,sweep=.50,part_at=1e9,pull=(.18,.48),span=(-.04,.10),wave=dict(amp=.0095,long=.145,start=(-.10,.02),lift=.8,lag=.3),strips=dict(under=(0,1),mid=(1,0),top=(1,2,3),fine=(3,4)),seed=31,shoulders=False)
def him_undercut(H):
    def f(X): t,fr,sd=zones(X); b=st(-.05,-.11,X[:,2]); return np.stack([-.55+X[:,0]*3.,.05-1.05*b,-.90+.15*b],1)
    Ln=lambda X:(.090+.012*st(.0,.05,X[:,2]))*st(.074,.082,X[:,1])*st(-.095,-.070,X[:,2]); ht=lambda X:.0085+.0135*st(.0,.06,X[:,2])
    ms=_short(H,f,Ln,ht,((.0125,1.,.027,(0,1),.45),(.0112,1.,.022,(0,1),.8),(.0108,1.,.018,(1,2,0),1.05),(.017,1.05,.015,(3,2),1.15)),seed=17,seg=8,lift=.70,noise=.07,edge=None,cling=.6,twist=.08,hug=.5,least=.03)
    g=_babies(H,f,length=(.010,.018),gap=.0066,w=.0125,where=lambda X:X[:,1]>.085); a=np.arange(-46,47,5.); e=H.edge(a); e[:,1]+=.0015; R=H.on(e-C0); n=len(R); N=H.skull_n(R-C0); rng=np.random.default_rng(3); hh=.017*rng.uniform(.8,1.1,n); P=grow(H,R,nrm(flat(f(R),N))+N*.9,np.full(n,.095),lambda s,X:hh*(1-np.exp(-s/.018))+.0008,lambda X,s,d:f(X),M=28,turn=.02,cling=.6,smooth=1.2,free=(-.05,-.03),hug=.5); ms.append(cards(H,P,.022,rng.choice((0,1),n),seg=8,root=.7,rnd=.3,seed=3))
    side=_tufts(H,lambda X:side_flow(X),.0060,.0075,.0120,seed=19,lo=.0045,h=.0010,seg=1,noise=.10,lift=.2,base=.0005,where=lambda X:(X[:,1]<.086)|(X[:,2]<-.075),tiles=(4,5,6,7)); side['rand']=.45+.1*side['rand']; side['dmin']=.92; return [side,g]+ms,dict(close=1)
def him_fade(H):
    a=_s.him_sidepart(H); low=lambda X:X[...,1]-.022*st(.0,-.09,X[...,2]); return [a[0]]+a[2:],dict(part=[.034,.034],paint=lambda X:np.where(H.line(X)>0,4.-15.*st(-.022,.050,low(X)),9.),trim=lambda V:low(V)>.022,thin=lambda V:1.-.85*st(.024,.080,low(V)),close=1)
HIS=dict(short=him_short,swept=him_swept,crop=him_crop,slicked=him_slicked,curly=him_curly,tied=him_tied,buzz=him_buzz,tousled=him_tousled,shoulder=him_shoulder,undercut=him_undercut,afro=him_afro,fade=him_fade)
STYLES={**{'her-'+k:v for k,v in HERS.items()},**{'him-'+k:v for k,v in HIS.items()}}
