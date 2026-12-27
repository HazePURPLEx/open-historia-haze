"""The styles of the scene maker: hers and his. Each gives (its cards, {part: [x at the front, x at the back, z front, z back]} and so on)."""
from styles import *
from shaped import *
from curl import *
import styles as _s
def crown(H,pl=None,flow=None,thick=.0013,dmin=0.,K=54,rows=14): H.combed=flow; return cap(H,None if pl is None else (pl[0],pl[-1]),K=K,rows=rows,thick=thick,flow=flow,dmin=dmin)
def parted(x0,x1): return dict(part=[x0,x1])
LONG=dict(under=(.0230,.0028,.042,(5,),1,.0),mid=(.0162,.0100,.0245,(0,1),1,.06),top=(.0138,.0160,.0205,(0,1,3),1,.09),fine=(.042,.0185,.013,(3,),1,.25))
# the short styles of before, with fewer points: the skin under them is painted now
_short,_cap,_babies,_tufts=_s.short,_s.cap,_s.babies,_s.tufts
def _less(H,field,length,height,layers,**k): return _short(H,field,length,height,tuple((l[0]*THIN[0],l[1],l[2]*THIN[1],*l[3:]) for l in layers),**{**k,'seg':max(3,k.get('seg',5)-THIN[2])})
THIN=[1.32,1.30,1]
_s.short=_less; _s.cap=lambda H,pole=None,**k:_cap(H,pole,**{**k,'K':54,'rows':14}); _s.babies=lambda H,flow,**k:_babies(H,flow,**{**k,'gap':max(.0066,k.get('gap',0)*1.2),'w':k.get('w',.010)*1.25})
_s.tufts=lambda H,field,gap,length,w,**k:_tufts(H,field,gap*1.30,length,w*1.30,**{**k,'tiles':(0,1)})
def baby(H,flow,**k): return babies(H,flow,**{**dict(gap=.0066,length=(.011,.021),w=.0125,lo=-.0040,hi=.0045,seg=2,h=.0020),**k})
def to_sections(H,Ps,s0s,k,seed=0,pull=(.25,.85),span=(-.05,.20),wave=None,layer=.014,faces=None):
    """gathers neighbouring locks into k sections that swing as one and end in points. wave: dict(amp, long, start (metres below the ear), lift, end, lag, own); gives the paths and the section of each"""
    from scipy.cluster.vq import kmeans2
    faces=faces or H.hull; rng=np.random.default_rng(seed); U=np.concatenate([arc(P)-s0[:,None] for P,s0 in zip(Ps,s0s)]); P=np.concatenate(Ps); n,m=U.shape
    at=lambda u:np.stack([np.stack([np.interp(u,U[i],P[i,:,c]) for c in range(3)],-1) for i in range(n)]); X=np.concatenate([at(np.array([.02]))[:,0],at(np.array([.12]))[:,0]*.8],1); c,l=kmeans2(X,k,minit='++',seed=seed)
    u=np.linspace(-.14,.46,76); Q=at(u); ok=(u[None]>=U[:,:1])&(u[None]<=U[:,-1:]); O=P.copy(); g_end=np.zeros(n)
    for q in range(k):
        i=np.where(l==q)[0]
        if not len(i): continue
        w=ok[i]+1e-3; ce=(Q[i]*w[...,None]).sum(0)/w.sum(0)[:,None]; ce=gaussian_filter1d(ce,3,axis=0,mode='nearest'); D=0*ce
        if wave: T=nrm(np.gradient(ce,axis=0)); N=faces(ce); N=nrm(flat(N,T)); b=np.cross(T,N); am=wave['amp']*rng.uniform(.70,1.25); la=wave['long']*rng.uniform(.88,1.14); ph=rng.uniform(0,6.28) if wave.get('free') else rng.normal(0,.55)+(1.57 if ce[25,0]>0 else -1.57); e=am*st(*wave['start'],u)*(1+(wave.get('end',1.)-1)*st(.08,.26,u))
        hi=(np.argsort(np.argsort(rng.random(len(i))+.35*np.concatenate([np.full(len(p),j_) for j_,p in enumerate(Ps)])[i]))/max(1,len(i)-1)-.35)*layer
        for a,up in zip(i,hi):
            v=np.stack([np.interp(U[a],u,ce[:,c_]) for c_ in range(3)],1)-P[a]; e2=pull[0]*st(-.06,.03,U[a])+(pull[1]-pull[0])*st(*span,U[a]); O[a]=P[a]+v*e2[:,None]+faces(P[a])*(up*st(-.05,.05,U[a]))[:,None]
            if wave: f=2*np.pi*u/la+ph+rng.normal(0,wave.get('lag',.30)); k2=e*rng.uniform(.90,1.10); d=b*(k2*np.sin(f))[:,None]+N*(k2*wave.get('lift',.45)*(np.cos(f)+.75))[:,None]; O[a]+=np.stack([np.interp(U[a],u,d[:,c_]) for c_ in range(3)],1)
    o=[];b_=0;ls=[]
    for p in Ps: o.append(O[b_:b_+len(p)]); ls.append(l[b_:b_+len(p)]); b_+=len(p)
    return o,ls
FULL={**LONG,'mid':(.0150,.0100,.0235,(0,1),1,.06),'top':(.0128,.0156,.0195,(0,1,3),1,.09)}
FOURS=np.radians([194.,128.,52.,-14.])
def drop(H,p,L,k=24,uneven=.06,seed=0,seg=26,volume=1.,rise=.040,layers=LONG,field=None,wave=None,crown_z=-.045,part_at=88.,sweep=.22,narrow=.085,pull=(.18,.55),keep=None,limit=None,tip=.24,reach=dict(under=.2,mid=.095,top=.055,fine=.075),rows=True,shoulders=True,before=None,wrap=1.1,flat_top=.55,strips=None,short_front=0.,span=(-.05,.20),thick=.46,taper=.50,layer=.014,apart=None,even=2.6):
    """hair let down from a parting p: in layers that lie as they grow, the ones from the parting outermost; L: metres below the ear. before: dict(narrow, ahead, k, beside, wave), for the locks that go in front of the shoulders alone, another way for them (few sections, or their waves cross there). beside: how many degrees further back locks come a little forward too, and to where, to cover her neck from the side; those behind stay as they are without it"""
    pl=part_line(H,*p,z1=crown_z); A,B=pl[0],pl[-1]; A2=A+(A-B)*.6; f=field or fall_field(H,A2,B,sweep=sweep,split=-9,fwd=0.)
    def paths(narrow,ahead=(.025,-.060,.036),k=k,beside=(0.,-.088),wave=wave,fan=0.,deep=0.):
        it=[]; ahead_of=[]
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
            a_=H.az(R)*(1+.10*rng.uniform(-1,1,n)); to=np.where(a_<part_at,1.,-1.); by=(to<0)&(a_<part_at+beside[0])
            lane=np.full(n,narrow); before_=np.full(n,ahead[2])   # fan, deep: those in front lie side by side, in the order they grow in from her face, over so many metres, and each layer so much further out; all at one place they ran through each other there
            for sg in (1,-1):
                i_=np.flatnonzero((to>0)&(np.sign(R[:,0]+1e-9)==sg)); i_=i_[np.argsort(a_[i_])]; lane[i_]+=fan*((np.arange(len(i_))+.5)/max(1,len(i_))-.5)
            before_+=deep*{'under':0,'mid':1,'top':2,'fine':2.6}.get(name,1)
            def fl(X,s,d,to=to,by=by,lane=lane,before_=before_): # some of it goes in front of the shoulders and the rest behind them: which, is settled where it grows. `ahead`: between which heights (metres from the head bone) those in front go forwards, and how far. Her shoulder is at -.128 and falls away in front of .04: hair that is before that by then hangs in front of it, and has no corner to turn on top
                o=f(X,s,d); k_=np.where(to>0,st(ahead[0],ahead[1],X[:,1]),st(.025,-.060,X[:,1])); zt=np.where(to>0,before_,np.where(by,beside[1],-.088)); o[:,2]+=k_*to*1.1*np.clip((zt-X[:,2])*to/.05,0,1); o[:,0]-=st(-.06,-.12,X[:,1])*np.sign(X[:,0])*1.1*np.clip((np.abs(X[:,0])-lane)/.05,0,1); return o
            P=grow(H,R,D,.30+L+.05,lying(hh,rise,n,(to>0)&(fan>0)),fl if shoulders else f,M=96,turn=.030); s=arc(P); y=P[...,1]; k0=np.where((y<.0).any(1),(y<.0).argmax(1),y.shape[1]-1); s0=s[np.arange(n),k0]
            bl=L*np.ones(n)-short_front*st(.0,.05,R[:,2]); P=cut(P,s<=(s0+bl)[:,None]) if limit is None else cut(P,limit(R,P,s,s0,bl,name,rng)); ahead_of.append((to>0)|by); it.append([name,R,P,s0,w*rng.uniform(.85,1.15,n),rng.choice(sp,n),cols,tw,n])
        if k: Ps,ls=to_sections(H,[i[2] for i in it],[i[3] for i in it],k,seed,pull=pull,wave=wave,span=span,layer=layer,faces=(lambda Q:level(H,Q)) if fan else None)
        else:
            Ps,ls=[i[2] for i in it],[np.zeros(i[8],int) for i in it]
            if apart: Ps=[P+H.hull(P)*((apart[i[0]]+np.random.default_rng(i[8]).uniform(-.0012,.0012,i[8]))[:,None]*st(.075,.030,P[...,1]))[...,None] for P,i in zip(Ps,it)]   # (each layer hangs outside the one before it)
        return it,Ps,ls,ahead_of
    it,Ps,ls,_=paths(narrow)
    if before: _,P2,l2,ahead_of=paths(**before); Ps=[np.where(a[:,None,None],q,p_) for a,p_,q in zip(ahead_of,Ps,P2)]; ls=[np.where(a,m+k,l) for a,l,m in zip(ahead_of,ls,l2)]
    own=np.random.default_rng(seed+9).uniform(-.5,1.,200); ms=[]
    for li,(i,P,l) in enumerate(zip(it,Ps,ls)):
        name,R,_,s0,w,sp,cols,tw,n=i; rng=np.random.default_rng(seed*10+li+300); s=arc(P); less=np.maximum(0,uneven*(.5*own[l]+.75*rng.random(n)**1.2)*(1. if name!='under' else .8)); P=cut(P,s<=np.maximum(s[:,-1]-less,.03)[:,None])
        if name=='under': ms.append(cards(H,P,w,sp,seg=max(6,int(seg*.8)),cols=cols,even=2.2,seed=seed+li,wrap=side_wrap(H,wrap),root=.55,rnd=.30,tip=.6)); ms[-1]['crest']=np.full(len(ms[-1]['V']),.80); continue
        ms.append(tresses(H,P,w*(1+.22*(own[l]-.25)),sp,th=thick*(1. if name!='fine' else 1.3),seg=seg,twist=tw,even=even,seed=seed+li,wrap=side_wrap(H,wrap),root=.50,tip=tip,taper=taper,twenv=lambda Q:st(.05,-.05,Q[...,1]),arch=FOURS,gap=.34))
    return ms,pl,f
def let_down(H,p,L,extra=(),front=.225,**k):
    ms,pl,f=drop(H,p,L,**k); soft=[] if H.who=='him' else [baby(H,lambda X:over(X)*.6+f(X,0,None)*.4,where=lambda X:H.az(X)<66,lo=.0012,hi=.0058,length=(.010,.017),gap=.0050)]+(falls(H,p,front) if front else []); return [crown(H,pl,capflow(f))]+ms+soft+list(extra),parted(*p)
def over(X): sg=np.sign(X[:,0]); return np.stack([sg*.85,-.62+0*sg,.10+0*sg],1)
def falls(H,p,long,n=4,seed=77):
    """a few fine locks each side that come from the parting, over the edge of the hair, and down beside the face: the hairline is never one clear edge"""
    pl=part_line(H,*p); rng=np.random.default_rng(seed); t=np.linspace(.0,.30,n)*(len(pl)-1); q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1); R=np.concatenate([H.on(q+np.array([sg*.0024,0,0])-C0) for sg in(1,-1)]); sg=np.r_[np.ones(n),-np.ones(n)]; z=np.tile(np.linspace(0,1,n),2); N=H.skull_n(R-C0)
    D=nrm(np.stack([sg*.85,0*z,.42*np.ones(2*n)],1))+N*.42; L=long*(.78+.30*z)*rng.uniform(.92,1.06,2*n); hh=.0125*(1+.35*z)
    def ff(X,s,d): y=X[:,1]; a=st(.092,.060,y); b=st(.045,.0,y); return np.stack([sg*(.95-.70*a+.30*b-.42*st(-.02,-.09,y)),-.42-1.0*a,.42*(1-a)-.05*a+.10*st(-.03,-.10,y)],1)
    P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.022))+.0008,ff,M=80,turn=.034,cling=.40,hug=.10); P=wavy(H,P,np.full(2*n,.0040),rng.uniform(.12,.17,2*n),rng.uniform(0,6.28,2*n),start=.05,full=.12,lift=.5); return [tresses(H,P,.0135*rng.uniform(.75,1.2,2*n),rng.choice((3,0),2*n),th=.42,seg=18,arch=FOURS,gap=.40,root=.50,tip=.16,taper=.45,twist=.05,seed=seed,wrap=side_wrap(H,1.2))]

STRAIGHT=dict(under=(5,0),mid=(0,5,1),top=(0,1),fine=(3,4))
def her_wavy(H): return let_down(H,(-.020,-.012),.290,k=26,uneven=.09,seg=36,volume=1.15,part_at=103.,narrow=.074,before=dict(narrow=.066,fan=.040,deep=.006,ahead=(.060,-.030,.062),k=11,beside=(24.,-.060)),pull=(.15,.40),wave=dict(amp=.0125,long=.165,start=(-.10,.05),lift=.7,end=1.2,lag=.14),seed=4)
def her_straight(H): return let_down(H,(0,0),.330,layers=FULL,k=30,uneven=.115,seg=22,volume=.95,part_at=104.,narrow=.066,pull=(.10,.62),span=(.02,.26),wave=dict(amp=.0045,long=.27,start=(-.03,.14),lift=.6,end=1.5),seed=5)
def her_loose(H): return let_down(H,(-.026,-.012),.415,k=26,uneven=.14,seg=36,volume=1.60,rise=.050,part_at=105.,narrow=.074,before=dict(narrow=.061,fan=.014,deep=.005,ahead=(.060,-.030,.062),k=10),pull=(.15,.52),span=(-.02,.30),wave=dict(amp=.0165,long=.185,start=(-.08,.06),lift=.85,end=1.15,lag=.12),seed=14)
def her_flowing(H): return let_down(H,(.004,.002),.465,layers=FULL,k=28,uneven=.15,seg=31,volume=1.1,part_at=100.,narrow=.066,pull=(.10,.62),span=(.04,.36),wave=dict(amp=.0085,long=.30,start=(-.02,.16),lift=.7,end=1.7),seed=6)
def inward(H,p,a=-.050,b=-.105,k=1.5,up=.0,sweep=.30,crown_z=-.045):
    pl=part_line(H,*p,z1=crown_z); f0=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=sweep,split=-9,fwd=0.)
    def f(X,s,d): o=f0(X,s,d); q=nrm((X-np.array([0,0,-.03]))*[1,0,1]); return o-q*(k*st(a,b,X[:,1]))[:,None]+np.array([0,up,0])*st(-.085,-.125,X[:,1])[:,None]
    return f
def her_medium(H): p=(.026,.012); return let_down(H,p,.150,layers=FULL,k=22,uneven=.030,seg=22,volume=1.22,rise=.052,field=inward(H,p,up=.15),part_at=1e9,narrow=9.,pull=(.10,.35),span=(-.02,.10),wave=dict(amp=.0055,long=.15,start=(-.05,.05),lift=.9),seed=7,shoulders=False)
def her_bob(H):
    p=(-.024,-.014); lim=lambda R,P,s,s0,bl,name,rng:P[...,1]>(-.052-.020*st(-.06,.03,P[...,2])+(.006*rng.random(len(P)))[:,None])
    return let_down(H,p,.10,k=0,uneven=0.,seg=16,volume=1.0,field=inward(H,p,a=-.01,b=-.05,k=.75,sweep=.05),limit=lim,part_at=1e9,layers=dict(under=(.0190,.0034,.040,(5,),1,.0),mid=(.0185,.0080,.036,(7,5),1,.0),top=(.0170,.0150,.031,(7,5),1,.0)),reach=dict(under=.2,mid=.110,top=.085),tip=.85,taper=.7,thick=.32,apart=dict(under=-.004,mid=.0,top=.0050),flat_top=.25,seed=8,shoulders=False)
def her_lob(H): p=(-.032,-.018); return let_down(H,p,.115,k=26,uneven=.045,seg=24,volume=1.35,rise=.040,field=inward(H,p,k=.35,sweep=.42),part_at=1e9,pull=(.15,.42),span=(-.06,.08),wave=dict(amp=.0090,long=.130,start=(-.12,.0),lift=.9,end=1.15,lag=.30,free=True),seed=9,shoulders=False)
def fringe_at(H,p,long=1.,seg=11):
    """a curtain fringe: from the parting over the brow, then away along the cheekbones"""
    pl=part_line(H,*p); ms=[]
    def ff(X,s,d): sg=np.sign(X[:,0]-p[0]); y=X[:,1]; a=st(.095,.066,y); b=st(.060,.022,y); return np.stack([sg*(.80-.42*a+.62*b),-.40-1.0*a+.18*b,.55*(1-a)-.16*b],1)
    for li,(k,h,w,L0) in enumerate(((11,.0050,.024,.162),(10,.0080,.021,.156),(8,.0110,.018,.144))):
        rng=np.random.default_rng(60+li); t=np.linspace(.0,.42,k)*(len(pl)-1); q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1); R=np.concatenate([H.on(q+np.array([sg*(.0012+.0015*li),0,0])-C0) for sg in(1,-1)]); sg=np.r_[np.ones(k),-np.ones(k)]; n=len(R); z=np.tile(np.linspace(0,1,k),2); N=H.skull_n(R-C0); D=nrm(np.stack([sg*.8,0*z,.55*np.ones(n)],1))+N*.50; L=L0*long*(.80+.42*z)*rng.uniform(.93,1.05,n); hh=h*(1+.5*z)
        P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.02))+.001,ff,M=64,turn=.022,cling=.45,hug=.45); ms.append(tresses(H,P,w*rng.uniform(.85,1.15,n),rng.choice((0,3,1) if li else (0,),n),th=.45,seg=seg+3,root=.55,tip=.2,twist=.06,seed=60+li))
    return ms
def her_fringe(H): return let_down(H,(0,0),.205,k=26,uneven=.06,seg=25,volume=1.1,sweep=.42,part_at=95.,pull=(.12,.40),wave=dict(amp=.0075,long=.16,start=(-.04,.08),lift=.6),extra=fringe_at(H,(0,0)),seed=9)
def her_curtain(H): return let_down(H,(0,0),.330,k=24,uneven=.09,seg=31,volume=1.25,sweep=.42,part_at=105.,narrow=.074,pull=(.12,.42),wave=dict(amp=.0110,long=.185,start=(-.06,.06),lift=.8,end=1.2),extra=fringe_at(H,(0,0),1.16,13),seed=19)
def her_blunt(H):
    ms=[]; f=lambda X,s,d:np.stack([X[:,0]*2.5*st(.13,.09,X[:,1]),-.18-1.5*st(.112,.090,X[:,1]),1.-1.12*st(.108,.084,X[:,1])],1)
    for li,(gap,h,w,sp) in enumerate(((.0130,.0050,.027,(5,)),(.0115,.0095,.021,(5,0)))):
        rng=np.random.default_rng(80+li); R=H.roots(gap,80+li,lo=.002,where=lambda X:(X[:,2]>.004)&(np.abs(X[:,0])<.052)&(X[:,1]>.092)); n=len(R); N=H.skull_n(R-C0); hh=h*rng.uniform(.9,1.1,n)*np.ones(n)*(1+.3*st(.05,.0,R[:,2])); P=grow(H,R,nrm(flat(f(R,0,None),N))+N*.45,np.full(n,.17),lambda s,X:hh*(1-np.exp(-s/.018))+.0008,f,M=64,turn=.016,cling=.75,hug=.7); hem=.0590-.014*st(.02,.055,np.abs(P[...,0]))+(.0045*rng.random(n)-.002)[:,None]; P=cut(P,P[...,1]>hem); ms.append(cards(H,P,w*rng.uniform(.9,1.1,n),rng.choice(sp,n),seg=8,root=.6,twist=.03,seed=80+li,rnd=.25))
    a,o=let_down(H,(0,0),.315,layers=FULL,k=30,uneven=.105,seg=22,volume=1.0,part_at=104.,narrow=.066,pull=(.10,.60),span=(.02,.24),wave=dict(amp=.0045,long=.27,start=(-.03,.14),lift=.6,end=1.5),extra=ms,seed=25,keep=lambda R,name:~((R[:,2]>.030)&(np.abs(R[:,0])<.040)&(R[:,1]>.085))|(name=='under')); return a,{}
def her_ponytail(H):
    G=H.on(np.array([[0,.62,-.80]]))[0]; ms,nG=gathered(H,G,bump=.004); ax=nG+np.array([0,.35,-.25]); ms+=[tail(H,G,nG,.38,34,axis=ax,r0=.010,r1=.034,wave=(.013,.21),turn=.050,ends=.38,w=.029,seg=24),tie(H,G+nrm(ax)*.013,nrm(ax),.0125),wisps(H,WISP,1)]
    return [crown(H,flow=back_edge(G))]+ms,{}
WISP=[(47,.150,.011),(-49,.155,.011),(55,.115,.010),(-58,.115,.010)]
def her_sleek(H):
    G=H.on(np.array([[0,-.42,-.92]]))[0]; ms,nG=gathered(H,G,bump=.0,layers=((.0180,.0028,.032,(7,5),1.),(.0170,.0046,.028,(7,),.070)),seg=10,thick=.32); ax=nrm(nG+np.array([0,-.55,0])); ms+=[tail(H,G,nG,.34,26,axis=ax,r0=.009,r1=.021,wave=(.004,.30),turn=.030,ends=.22,w=.024,seg=18,strips=(0,7),h=.012),tie(H,G+ax*.012,ax,.0115)]
    return [crown(H,flow=back_edge(G))]+ms,{}
def her_bun(H):
    G=H.on(np.array([[0,-.46,-.90]]))[0]; ms,nG=gathered(H,G,bump=.007,ring=.016,out=.010); ax=nrm(nG+np.array([0,-.05,0])); ms+=coil_of(H,G+ax*.020,ax,.040,34,0,.022,.0012)+[wisps(H,[(46,.17,.012),(-47,.165,.012),(55,.13,.011),(-57,.14,.011)],2)]
    return [crown(H,flow=back_edge(G))]+ms,{}
def her_topknot(H):
    G=H.on(np.array([[0,.90,-.40]]))[0]; ms,nG=gathered(H,G,bump=.007,ring=.020,out=.012,layers=((.0175,.0036,.031,(0,7),1.),(.0165,.0076,.027,(0,1,3),.065)),seg=9); ax=nrm(nG+np.array([0,.1,-.05])); c=G+ax*.026; ms+=coil_of(H,c,ax,.044,42,3,.022,.0060); rng=np.random.default_rng(5); n=12; a=rng.uniform(0,6.28,n); u=nrm(np.cross(ax,[0,0,1.])); v=np.cross(ax,u); O=np.cos(a)[:,None]*u+np.sin(a)[:,None]*v; R=c+O*.036+ax*rng.uniform(-.004,.030,n)[:,None]; D=nrm(O+ax*rng.uniform(-.2,1.1,n)[:,None]); t=np.linspace(0,1,24)[None,:,None]; L=rng.uniform(.022,.046,n)[:,None,None]; P=R[:,None]+D[:,None]*L*t+(np.array([0,-1.,0])+.5*np.cross(D,ax)[:,None])*L*.7*t*t; ms.append(tresses(H,P,.011,3,th=.6,seg=6,root=.8,tip=.12,seed=5,out=lambda Q:nrm(Q-c),loose=.2))
    ms.append(wisps(H,[(38,.19,.013),(-40,.18,.013),(49,.16,.012),(-51,.17,.012)],2,h=.005))
    return [crown(H,flow=back_edge(G))]+ms,{}
def her_halfup(H):
    p=(0,0); G=H.on(np.array([[0,.30,-.95]]))[0]; hi=lambda X,d=0.:X[:,1]>.066+d+.10*np.clip(-X[:,2]-.02,0,.05)
    ms,pl,f=drop(H,p,.290,k=22,uneven=.09,seg=30,volume=1.35,rise=.070,rows=False,keep=lambda R,name:~hi(R,.012)|((name=='under')&~hi(R,.024)),reach=dict(under=1.,mid=1.,top=1.,fine=1.),flat_top=0.,part_at=105.,narrow=.095,before=dict(narrow=.063,fan=.026,deep=.006,ahead=(.060,-.030,.062),k=10,wave=dict(amp=.0070,long=.230,start=(-.22,-.07),lift=.7,end=1.2,lag=.06)),sweep=.50,pull=(.15,.42),wave=dict(amp=.0130,long=.160,start=(-.09,.05),lift=.75,end=1.2,lag=.14),layers=dict(under=(.0220,.0028,.040,(5,),1,0.),mid=(.0200,.0090,.034,(0,1),1,.06),top=(.0205,.0135,.030,(0,1,3),1,.08)),seed=21)
    g,nG=gathered(H,G,where=hi,layers=((.0165,.0050,.031,(7,0),1.),(.0155,.0095,.027,(0,3),.060)),bump=.005,out=.010,seg=9); ax=nrm(nG+np.array([0,-1.5,0])); ms+=g+[tail(H,G+nG*.002,nG,.29,16,axis=nrm(nG*.4+np.array([0,-1.,0])),r0=.008,r1=.034,wave=(.012,.150),turn=.010,ends=.30,h=.024,seg=24,w=.030,field=lambda X,s,d:np.array([0,-1.,.45])+0*X),tie(H,G+nG*.010,nG,.0105,w=.009)]
    return [crown(H,flow=back_edge(G))]+ms,{}
def plaited(H,C,r,per,seed=0,seg_per=7,flat_=.62,tip=.45):
    """three thick strands over and under one another along the line C (points, 3)"""
    s=arc(C[None])[0]; L=s[-1]; n=int(L/per*seg_per); t=np.linspace(0,1,n); X=np.stack([np.interp(t*L,s,C[:,c]) for c in range(3)],1); T=nrm(np.gradient(X,axis=0)); N=H.hull(X); N=nrm(flat(N,T)); N=nrm(gaussian_filter1d(N,3,axis=0,mode='nearest')); N=nrm(flat(N,T)); B=np.cross(T,N); big=(r*(.72+.28*st(0,.10,t))*(1-(1-tip)*st(.35,1.,t)))[:,None]; ms=[]; K=8
    for q in range(3):
        a=2*np.pi*t*L/per+q*2*np.pi/3; ce=X+B*(np.sin(a)[:,None]*big*.78)+N*(np.sin(2*a)[:,None]*big*.40); Tt=nrm(np.gradient(ce,axis=0)); Nn=nrm(flat(N,Tt)); Bb=np.cross(Tt,Nn); th=np.linspace(0,2*np.pi,K+1)[None]; O=np.cos(th)[...,None]*Bb[:,None]+np.sin(th)[...,None]*Nn[:,None]*flat_; V=ce[:,None]+O*(big*.62)[:,None]; NN=nrm(np.cos(th)[...,None]*Bb[:,None]*flat_+np.sin(th)[...,None]*Nn[:,None]); I=np.arange(n*(K+1)).reshape(n,K+1); a1,b1,c1,d1=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(); u=(5.06+.88*np.abs(((th/np.pi+q*.37)%2)-1))/8*np.ones((n,1)); v=(.12+.72*((t*L/.30)%2 if L<.29 else np.abs(((t*L/.27)%2)-1)))[:,None]*np.ones((1,K+1)); m=n*(K+1); tw=nrm(Tt[:,None]+.35*np.cross(Tt[:,None]*np.ones((1,K+1,1)),NN)); ms.append(dict(V=V.reshape(-1,3),N=NN.reshape(-1,3),T=tw.reshape(-1,3),uv=np.stack([u,v],2).reshape(-1,2),F=np.r_[np.stack([a1,b1,c1],1),np.stack([b1,d1,c1],1)],loose=np.repeat(st(.05,.8,t)*.6,K+1),rand=np.full(m,.35+.15*q)))
    return ms,X,T,big[:,0]
def end_of(H,X,T,seed,L=.075,r=.0085):
    """how a braid ends: a lock wound round it and a short loose tail"""
    e=X[-1]; ax=T[-1]; P,q,o,_=bundle(H,e,ax,L,9,.005,.011,seed=seed,turn=.05,wave=(.003,.10),ends=.35,h=.015); return [tie(H,e-ax*.004,ax,r,w=.009,n=4),tresses(H,P,.013,3,th=.6,seg=7,root=.8,tip=.12,seed=seed,out=outs(q,o,7))]
def her_braid(H):
    G=H.on(np.array([[.50,-.42,-.80]]))[0]; ms,nG=gathered(H,G,bump=.006,ring=.012,out=.008,layers=((.0175,.0040,.031,(0,7),1.),(.0165,.0080,.027,(0,1,3),.065)),seg=10)
    fld=lambda X,s,d:np.stack([.15*st(.0,-.08,X[:,1])*0+.9*np.clip((.070-X[:,0])/.05,-1,1),-1.+0*X[:,0],1.5*st(-.02,-.07,X[:,1])*np.clip((.075-X[:,2])/.06,0,1)],1); C=grow(H,G[None]+nG*.012,nrm(nG*.5+np.array([.5,-.7,.35]))[None],np.array([.40]),lambda s,X:np.array([.034]),fld,M=120,turn=.040,cling=.0,hug=0.,smooth=5.)[0]
    b,X,T,big=plaited(H,C,.0215,.056,seg_per=8); ms+=b+end_of(H,X,T,6)+[wisps(H,[(42,.19,.013),(-44,.18,.013),(53,.14,.012),(-55,.13,.012)],4,h=.005)]
    return [crown(H,flow=back_edge(G))]+ms,{}
def her_pixie(H):
    p=.030; pl=part_line(H,p,p,z1=-.03) # parted high on her left, swept over the brow to her right
    def f(X):
        t,fr,sd=zones(X); r=st(p+.0005,p-.0005,X[:,0]); fw=st(-.05,.03,X[:,2]); T=np.stack([-1.05*r+.7*(1-r),-.25-.2*fw,.62*fw-.55*(1-fw)+.05],1); S=side_flow(X)*[1,1,1.05]; return T*t[:,None]+S*sd[:,None]
    Ln=lambda X:.034+.040*zones(X)[0]*(.45+.75*zones(X)[1])*(.45+.55*st(p+.01,p-.01,X[:,0]))
    ht=lambda X:.0052+.0110*zones(X)[0]
    return [scalp(H,f,(pl[0],pl[-1]))]+shaped(H,f,Ln,ht,((.0145,1.,.026,(0,7),.55),(.0135,1.,.021,(0,3,1),1.)),part=pl,seed=3,seg=8,lift=.35,noise=.10,edge=8.,cling=.5,size=.03,pull=.45,tip=.2,hem=brow_line(H,.030,.004)),parted(p,p)
def her_curls(H):
    p=(.018,.010); pl=part_line(H,*p); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.25,split=-9,fwd=0.); ms=[]
    for li,(gap,h,w,L0,rr) in enumerate(((.0225,.012,.0150,.175,.0056),(.0178,.024,.0122,.235,.0068),(.0166,.036,.0108,.222,.0066))):
        R=H.roots(gap,30+li,lo=.001); a=np.r_[np.arange(6,70,10.)+li*3,-np.arange(6,70,10.)-li*3]; e=H.edge(a); e[:,1]+=.002; R=np.r_[R,H.on(e-C0)] if li<2 else R; rng=np.random.default_rng(30+li); n=len(R); dp=np.linalg.norm(seg_away(R,pl[0],pl[-1])[0],axis=1); N=H.skull_n(R-C0); wob=rng.normal(0,.13,(n,3)); fr0=st(.030,.0,edge_dist(H,R))*st(80,50,H.az(R)); D=nrm(flat(f(R,0,None),N))+N*(1.0-.70*fr0)[:,None]+wob; low=st(.05,-.02,R[:,1]); fr=st(.045,.075,R[:,2]); L=(L0-.06*low-.045*fr)*rng.uniform(.80,1.08,n); hh=h*(1-.50*low)*rng.uniform(.85,1.12,n)*(1-.45*fr0)*(.55+.45*st(.0,.055,dp))
        P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.030))+.004,lambda X,s,d:f(X,s,d)+wob*.8+.22*nrm((X-[0,0,-.03])*[1,0,1])*st(.0,.08,s)[:,None]*st(-.10,.02,X[:,1])[:,None],M=150,turn=.034,cling=.35,hug=.0); ms+=curls(H,P,rr*rng.uniform(.55,1.40,n),rng.uniform(.026,.064,n),w*rng.uniform(.70,1.25,n),stray=.0075,per=6,seed=30+li,strip=(3,7),gap=.62,most=40,tip=.22,taper=.60,arch=THREE,shrink=.30)
    u=drop(H,p,.120,k=0,uneven=.02,volume=1.2,layers=dict(under=(.0230,.0080,.042,(5,),1,.0)),part_at=1e9,shoulders=False,seg=18,seed=7)[0]; u[0]['crest']*=.8
    return [crown(H,pl,capflow(f))]+u+ms,{}
def globe(c,r):
    """how far it is from the scalp to a ball round the head"""
    c,r=np.array(c),np.array(r)
    def out(H,X,d,rise=.026,least=.003):
        N=H.skull_n(X-C0); p=(X-c)/r; n=N/r; a=(n*n).sum(-1); b=(p*n).sum(-1); q=(p*p).sum(-1)-1; s=(-b+np.sqrt(np.maximum(b*b-a*q,0)))/a; return np.maximum(s,least)*np.sqrt(np.clip(d/rise,0,1))
    return out
def her_afro(H): g=globe((0,.052,-.030),(.132,.124,.132)); return coils(H,lambda X,d:g(H,X,d,.034),r=.0062,w=.0076,gap=.0074,seed=2,edge=4.),{}
def sides(f,to,ahead,lane,back=-.088):
    """hair that falls in front of the shoulders (`to` 1) or behind them (-1), as is settled where it grows: before her shoulder, at -.128, it is far enough forward or back to have no corner to turn on top (see `drop`). `lane`: how far to the side each hangs from there down"""
    def g(X,s,d):
        o=f(X,s,d); k=np.where(to>0,st(ahead[0],ahead[1],X[:,1]),st(.025,-.060,X[:,1])); o[:,2]+=k*to*1.1*np.clip((np.where(to>0,ahead[2],back)-X[:,2])*to/.05,0,1); o[:,0]-=np.where(to>0,st(.05,-.06,X[:,1]),.55*st(.02,-.20,X[:,1]))*np.sign(X[:,0])*1.1*np.clip((np.abs(X[:,0])-lane)/.04,-.6,1); return o
    return g
def lanes(x,to,front=(.058,.108),behind=(.003,.098)):
    """for braids: a lane each, in the order in which they pass the neck by themselves (`x`: how far to the side, there), and which of four layers it lies in"""
    lane=np.zeros(len(x)); deep=np.zeros(len(x))
    for sg in(1,-1):
        for t,(x0,x1) in((1,front),(-1,behind)):
            i=np.flatnonzero((np.sign(x+1e-9)==sg)&(to==t)); i=i[np.argsort(np.abs(x[i]))]; m=len(i)
            if m: lane[i]=x0+(x1-x0)*(np.arange(m)+.5)/m; deep[i]=np.arange(m)*(1 if t>0 else 3)%4
    return lane,deep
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
    R=np.array(Rt); rk=np.array(rk); n=len(R); rng=np.random.default_rng(8); N=H.skull_n(R-C0); f0=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.30,split=-.034,fwd=.0); to=np.where(H.az(R)<100.,1.,-1.); free=sides(f0,to,(.060,-.030,.058),np.full(n,.2)); D=nrm(flat(free(R,0,None),N))+N*.7; hh=+.0040+.0010*rk+.0022*rng.random(n); 
    lay=lambda f,deep=np.zeros(n):grow(H,R,D,.62,lambda s,X:hh*(1-np.exp(-s/.012))+.002+.0085*deep*st(.06,-.06,X[:,1]),f,M=110,turn=.024,cling=.7,hug=.7)
    P=lay(free); lane,deep=lanes(P[np.arange(n),(P[...,1]<-.03).argmax(1),0],to); P=lay(sides(f0,to,(.060,-.030,.050+.007*deep),lane),deep); s=arc(P); y=P[...,1]; k0=np.where((y<0).any(1),(y<0).argmax(1),y.shape[1]-1); s0=s[np.arange(n),k0]; P=cut(P,s<=(s0+.300-.03*rng.random(n))[:,None]); P=wavy(H,P,.0022*rng.uniform(.5,1.5,n),rng.uniform(.10,.16,n),rng.uniform(0,6.28,n),start=.05,full=.15,lift=.3)
    n=sum(len(m['V']) for m in ms); ms[0]['crest']=np.clip(.45+.55*np.clip((ms[0]['uv'][:,1]-.01)/.30,0,1),0,1)
    L=arc(P)[:,-1]; ms.append(plaits(H,P,.0072,seed=5)); e=P[:,-9:]; d=nrm(e[:,-1]-e[:,0]); Q=e[:,-1:]-d[:,None]*.006+d[:,None]*np.linspace(0,.026,12)[None,:,None]; ms.append(tresses(H,Q,.009,3,th=.8,seg=3,arch=np.radians([190.,90.,-10.]),root=.9,tip=.2,seed=3)); return ms
def her_braids(H):
    a=_BOX(H); return a,{}
def ring_of(H,front=52.,half=66.):
    """a ring round the head: how far any place is from it (degrees from its middle, less than `half` inside it), and the points of it"""
    e=np.radians(front+half); ax=np.array([0,np.sin(e),np.cos(e)]); u=np.array([1.,0,0]); v=np.cross(ax,u); t=np.linspace(0,2*np.pi,241)+(-np.pi/2 if np.cross(ax,u)[2]>0 else np.pi/2); D=np.cos(np.radians(half))*ax+np.sin(np.radians(half))*(np.cos(t)[:,None]*u+np.sin(t)[:,None]*v); return ax,D
def her_crownbraid(H):
    half=64.; ax,D=ring_of(H,55.,half); an=lambda X:np.degrees(np.arccos(np.clip(nrm(X-C0)@ax,-1,1)))
    def f(X): n=H.skull_n(X-C0); o=nrm(flat(np.broadcast_to(ax,X.shape),n)); return o*np.sign(an(X)-half+1e-6)[:,None]
    Ln=lambda X:.0021*np.abs(an(X)-half)+.010; ht=lambda X:.0050+.0045*st(0,.03,edge_dist(H,X))
    ms=shaped(H,f,Ln,ht,((.0165,1.,.029,(0,7),.55),(.0155,1.,.025,(0,3,7),1.)),seed=33,seg=7,lift=.45,noise=.05,edge=8.,edge_a=180.,cling=.65,hug=.5,size=.03,pull=.25,tip=.42,taper=.6,thick=.42,least=.014)
    C=H.on(D)+H.skull_n(D)*.0165; b,X,T,big=plaited(H,C,.0205,.050,seg_per=8,tip=1.); return [crown(H,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape))]+ms+b+[wisps(H,[(48,.13,.011),(-50,.125,.011)],7)],{}
def her_sidebraids(H):
    p=(0,0); pl=part_line(H,*p,z1=-.075); ms=[]
    for sg in(1,-1):
        G=H.on(np.array([[sg*.80,-.52,-.34]]))[0]; side=lambda X,sg=sg:X[:,0]*sg>.0008; g,nG=gathered(H,G,bump=.004,ring=.010,out=.006,where=side,part=pl,layers=((.0175,.0040,.031,(0,7),1.),(.0165,.0076,.027,(0,7,3),.075)),seg=10,seed=70+sg)
        fld=lambda X,s,d,sg=sg:np.stack([.8*np.clip((sg*.072-X[:,0])/.05,-1,1),-1.+0*X[:,0],1.2*st(-.01,-.07,X[:,1])*np.clip((.060-X[:,2])/.06,0,1)],1); C=grow(H,G[None]+nG*.010,nrm(nG*.35+np.array([sg*.2,-1.,.25]))[None],np.array([.34]),lambda s,X:np.array([.022]),fld,M=120,turn=.035,cling=.0,hug=0.,smooth=5.)[0]
        b,X,T,big=plaited(H,C,.0170,.046,seed=sg,seg_per=8); ms+=g+b+end_of(H,X,T,6+sg,.060,.0070)
    return [crown(H,pl,flow=lambda X:nrm(np.where(X[...,:1]>0,1,-1)*np.array([.6,0,0])+np.array([0,-.8,-.2])))]+ms,parted(*p)
# the three who each have hair nobody else has (page/cast.js), after the owner's picture of them (docs/integration/three-women)
FINER={**LONG,'mid':(.0144,.0100,.0205,(0,1),1,.08),'top':(.0122,.0160,.0170,(0,1,3),1,.10),'fine':(.032,.0185,.011,(3,),1,.30)}
SLEEK={**LONG,'mid':(.0140,.0085,.0200,(0,5),1,.05),'top':(.0120,.0130,.0165,(0,1),1,.06),'fine':(.034,.0150,.010,(3,4),1,.20)}
def her_seraphina(H): return let_down(H,(.004,.0),.425,layers=FINER,k=30,uneven=.17,seg=46,even=1.0,volume=1.75,rise=.050,part_at=114.,narrow=.080,before=dict(narrow=.098,ahead=(.060,-.030,.062),k=11,wave=dict(amp=.0060,long=.165,start=(-.02,.14),lift=.7,end=2.1,lag=.30)),pull=(.05,.20),span=(.04,.34),wave=dict(amp=.0110,long=.150,start=(-.02,.12),lift=.7,end=1.4,lag=.20),seed=12)
def her_valeria(H): return let_down(H,(0,0),.400,layers=SLEEK,k=30,uneven=.09,seg=38,even=1.4,volume=1.45,rise=.050,part_at=104.,narrow=.078,sweep=.24,before=dict(narrow=.088,ahead=(.060,-.030,.060),k=10,wave=dict(amp=.0030,long=.32,start=(.06,.20),lift=.4,end=1.8,lag=.2)),pull=(.03,.22),span=(.04,.32),wave=dict(amp=.0045,long=.29,start=(-.02,.14),lift=.6,end=1.5,lag=.2),seed=5)
def her_sophie(H):
    """waves, with what grows on the left of her forehead combed back to a clasp over the ear (`clasp`: where it sits and which way it faces; the game makes it, extras.js)"""
    hi=lambda X,q=0.:(X[:,0]>-.010)&(H.az(X)<92.-q)&(X[:,2]>-.030+q*.0005); G=H.on(np.array([(.80,.16,-.56)]))[0]; g,nG=gathered(H,G,where=hi,layers=((.0165,.0050,.030,(7,0),1.),(.0150,.0100,.025,(0,3),.075),(.0190,.0125,.014,(3,1),.075)),bump=.004,ring=.013,out=.010,seg=12)
    ms,opt=let_down(H,(-.012,-.008),.375,k=30,uneven=.13,seg=44,even=1.05,volume=1.45,rise=.048,part_at=108.,narrow=.076,before=dict(narrow=.080,ahead=(.060,-.030,.062),k=11,beside=(24.,-.052),wave=dict(amp=.0085,long=.130,start=(-.04,.10),lift=.75,end=1.7,lag=.30)),pull=(.05,.22),span=(.02,.32),wave=dict(amp=.0135,long=.135,start=(-.05,.08),lift=.8,end=1.3,lag=.25),seed=12,keep=lambda R,name:~hi(R,4. if name!='under' else 10.),front=0,extra=g); return ms,{**opt,'clasp':(G+nG*.017,nG)}
HERS=dict(medium=her_medium,wavy=her_wavy,straight=her_straight,fringe=her_fringe,bob=her_bob,ponytail=her_ponytail,halfup=her_halfup,bun=her_bun,pixie=her_pixie,curls=her_curls,braids=her_braids,loose=her_loose,flowing=her_flowing,lob=her_lob,curtain=her_curtain,blunt=her_blunt,braid=her_braid,sleek=her_sleek,topknot=her_topknot,afro=her_afro,crownbraid=her_crownbraid,sidebraids=her_sidebraids,seraphina=her_seraphina,valeria=her_valeria,sophie=her_sophie)
# ---------------------------------------------------------------- his
def his_part(H,less=None,hem=None,where=None):
    p=.034; pl=part_line(H,p,p,z1=-.045); less=less or (lambda X:1.)
    def f(X): t,fr,sd=zones(X); r=st(p+.0005,p-.0005,X[:,0]); T=np.stack([-1.*r+.55*(1-r),-.02-.6*(1-r),-.42-.25*(1-fr)+.18*fr],1); return T*t[:,None]+side_flow(X)*sd[:,None]
    Ln=lambda X:(.028+.008*st(.015,.075,X[:,1])+zones(X)[0]*(.052+.018*zones(X)[1])*st(p+.012,p-.004,X[:,0])+.010*zones(X)[0])*less(X)
    ht=lambda X:(.0042+zones(X)[0]*(.0080+.0100*zones(X)[1])*st(p+.006,p-.012,X[:,0]))*less(X)
    return [scalp(H,f,(pl[0],pl[-1]))]+shaped(H,f,Ln,ht,((.0150,1.,.026,(0,7),.55),(.0135,1.,.021,(0,3),1.)),part=pl,seed=6,seg=8,lift=.40,noise=.05,edge=9.,cling=.6,size=.030,pull=.35,hem=hem or nape(H),where=where)
def him_short(H): return his_part(H),parted(.034,.034)
def him_swept(H):
    def f(X): t,fr,sd=zones(X); b=st(-.04,-.10,X[:,2]); T=np.stack([-.55+.2*b+X[:,0]*3.,.10-1.05*b,-.85+0*t],1); lo=st(.105,.045,X[:,1]); S=np.stack([np.sign(X[:,0])*.05,-.80-.2*b,-.62+.35*b],1); return T*(1-lo)[:,None]+S*lo[:,None]
    Ln=lambda X:.046+.060*st(.04,.10,X[:,1])-.018*st(.02,-.02,X[:,1]); ht=lambda X:.0060+.0150*zones(X)[0]*(.40+.85*zones(X)[1])
    return [scalp(H,f)]+shaped(H,f,Ln,ht,((.0165,.95,.030,(0,7),.50),(.0150,1.,.025,(0,3,1),1.)),seed=8,seg=10,lift=.62,noise=.10,edge=8.,cling=.55,hug=.45,gravity=.12,size=.036,pull=.45,tip=.22,hem=nape(H,.006)),{}
def him_crop(H):
    def f(X): t,fr,sd=zones(X); b=st(-.045,-.095,X[:,2]); T=np.stack([X[:,0]*(3.+8*b)-.18*(1-b),-.18-.5*b,1.-1.9*b],1); return T*t[:,None]+side_flow(X)*sd[:,None]
    Ln=lambda X:.027+.021*zones(X)[0]*(.8+.35*zones(X)[1])+.005*st(.025,.085,X[:,1])*zones(X)[2]
    ht=lambda X:.0044+.0085*zones(X)[0]
    return [scalp(H,f)]+shaped(H,f,Ln,ht,((.0125,1.,.020,(0,3),.55),(.0112,1.,.0160,(3,0),1.)),seed=5,seg=6,lift=.42,noise=.18,edge=8.,cling=.45,twist=.06,calm=.48,hug=.35,gravity=.10,size=.026,pull=.55,hem=brow_line(H,.013,.0028)),{}
def him_slicked(H):
    def f(X): t,fr,sd=zones(X); b=st(-.05,-.11,X[:,2]); T=np.stack([X[:,0]*2.*(1-b),.10-1.1*b,-1.+.2*b],1); lo=st(.10,.02,X[:,1]); S=np.stack([0*t,-.22-.85*np.maximum(st(-.03,-.08,X[:,2]),2.2*st(.045,.025,X[:,1])*st(-.03,-.005,X[:,2])),-1.+.55*st(-.05,-.10,X[:,2])],1); return T*(1-lo)[:,None]+S*lo[:,None]
    Ln=lambda X:.040+.085*st(.02,.10,X[:,1])*st(-.10,.0,X[:,2])+.030*st(.03,.09,X[:,1]); ht=lambda X:.0044+.0070*zones(X)[0]*(.6+.6*zones(X)[1])
    return [scalp(H,f)]+shaped(H,f,Ln,ht,((.0170,1.,.030,(7,0),.55),(.0150,1.,.023,(7,0),1.)),seed=7,seg=10,lift=.45,noise=.03,edge=7.,cling=.8,twist=.02,hug=.7,size=.03,pull=.25,thick=.42,tip=.34,hem=nape(H,.007)),{}
def him_buzz(H):
    w0=np.array([.012,.13,-.075])
    def f(X): a=nrm(X-w0); t=st(.06,.10,X[:,1]); return a*(.9*t+.25)[:,None]+np.array([0,-1.,0])*(1-t)[:,None]+np.array([0,0,.6])*(t*st(-.06,.0,X[:,2]))[:,None]
    k=[stubble(H,lambda X:edge_dist(H,X)>.009,f,.0058,.0140,.0095,.0018,1)]; return k,dict(close=1)
def him_tied(H):
    G=H.on(np.array([[0,.30,-.95]]))[0]; ms,nG=gathered(H,G,bump=.004,layers=((.0175,.0036,.030,(7,0),1.),(.0165,.0068,.026,(0,3),.060))); ax=nrm(nG+np.array([0,-.25,0])); ms+=[tail(H,G,nG,.150,22,axis=ax,r0=.009,r1=.019,wave=(.006,.10),turn=.032,ends=.40,h=.012,seg=12,w=.020),tie(H,G+ax*.013,ax,.0118)]
    return [crown(H,flow=back_edge(G))]+ms,{}
def him_curly(H):
    o=lambda X,d:(.0040+.0150*st(.045,.105,X[...,1])+.003*st(.02,.05,X[...,2]))*np.sqrt(np.clip(d/.016,0,1)); ms=[ball(H,o,.75)]
    def f(X): t,fr,sd=zones(X); T=np.stack([X[:,0]*6.,-.25+0*t,.9*fr-.6*(1-fr)],1); return T*t[:,None]+side_flow(X)*sd[:,None]
    for li,(gap,L0,hk) in enumerate(((.0150,.030,.55),(.0142,.034,1.))):
        R=H.roots(gap,50+li,lo=.001); a=np.arange(-88,88,9.)+li*4.5; e=H.edge(a); e[:,1]+=.002; e=H.on(e-C0); R=np.r_[R[cKDTree(e).query(R)[0]>.009],e]; R=R[ear_r(H,R,.004)[0]>1]; rng=np.random.default_rng(50+li); n=len(R); k=.62+.38*st(.050,.095,R[:,1]); N=H.skull_n(R-C0); wob=rng.normal(0,.55,(n,3)); L=L0*k*rng.uniform(.8,1.25,n); hh=(o(R,np.maximum(edge_dist(H,R),0))*1.05+.0055*k)*hk*rng.uniform(.85,1.2,n)+.0025; D=nrm(flat(f(R)+wob,N))+N*1.1; P=grow(H,R,D,L,lambda s,X:hh*st(0,.45,s/L)+.001,lambda X,s,d:f(X)+wob,M=40,turn=.010,cling=.6,smooth=1.,free=(-.05,-.03),hug=.2); P=off_ear(H,P,.003); P=cut(P,H.line(P)>-.010); L=arc(P)[:,-1]; m=L>.008; P,k,L=P[m],k[m],L[m]; n=len(P)
        ms+=curls(H,P,.0062*(.70+.30*k)*rng.uniform(.8,1.2,n),.0215*(.75+.25*k)*rng.uniform(.85,1.2,n),.0112*(.72+.28*k)*rng.uniform(.85,1.15,n),per=9,seed=50+li,most=24,loose=.2,rise=.002)
    return ms,{}
def him_afro(H): g=globe((0,.058,-.034),(.106,.106,.116)); return coils(H,lambda X,d:g(H,X,d,.020),r=.0046,w=.0057,gap=.0064,seed=3,edge=4.,layers=((.86,.66,1.1),(1.,1.,1.))),{}
def him_tousled(H):
    p=.022
    def f(X): t,fr,sd=zones(X); r=st(p+.006,p-.006,X[:,0]); T=np.stack([-.75*r+.7*(1-r),-.20-.25*(1-fr),.48*fr-.55*(1-fr)],1); lo=st(.105,.040,X[:,1]); S=np.stack([np.sign(X[:,0])*.05,-1.+0*t,-.22-.35*st(-.03,-.10,X[:,2])],1); return T*(1-lo)[:,None]+S*lo[:,None]
    Ln=lambda X:.056+.034*st(.05,.11,X[:,1])-.012*st(.02,-.02,X[:,1]); ht=lambda X:.0075+.0130*zones(X)[0]*(.55+.65*zones(X)[1])
    lo_=lambda P,r,b=brow_line(H,.022,.004,.040):np.where((P[...,2]<.02)|(np.abs(P[...,0])>.045),P[...,1]>-.018-.004*r,b(P,r))
    return [scalp(H,f)]+shaped(H,f,Ln,ht,((.0155,.95,.029,(0,1),.50),(.0132,1.,.0205,(3,0,1),1.)),seed=18,seg=9,lift=.72,noise=.20,edge=9.,cling=.45,twist=.08,calm=.50,edge_a=88.,hug=.35,gravity=.25,size=.034,pull=.5,tip=.20,hem=lo_,ear=.0,over=True),{}
def him_shoulder(H): p=(.010,.006); return let_down(H,p,.135,k=24,uneven=.055,seg=24,volume=1.10,rise=.040,sweep=.50,part_at=1e9,pull=(.18,.48),span=(-.04,.10),wave=dict(amp=.0095,long=.145,start=(-.10,.02),lift=.8,lag=.3),seed=31,shoulders=False)
def stubble(H,where,f=side_flow,gap=.0066,w=.0125,L=.0075,h=.0008,seed=19,lo=.0010):
    """hair cut close to the skin: the skin under it is painted, and short flat tufts give it a grain"""
    c=_tufts(H,f,gap,L,w,seed=seed,lo=lo,h=h,seg=1,noise=.10,lift=.15,base=.0004,where=lambda X:where(X)&(edge_dist(H,X)>.008),tiles=(4,5,6,7)); c['rand']=.45+.1*c['rand']; c['dmin']=.92; return c
def him_undercut(H):
    def f(X): t,fr,sd=zones(X); b=st(-.05,-.11,X[:,2]); return np.stack([-.50+X[:,0]*3.,.05-1.05*b,-.90+.15*b],1)
    top=lambda X:(X[:,1]>.079)&(X[:,2]>-.088)
    Ln=lambda X:.092+.012*st(.0,.05,X[:,2]); ht=lambda X:.0070+.0120*st(.0,.06,X[:,2])
    ms=shaped(H,f,Ln,ht,((.0160,1.,.030,(0,7),.50),(.0140,1.,.025,(0,3,1),1.)),seed=17,seg=10,lift=.75,noise=.07,edge=7.,edge_a=47.,cling=.65,twist=.08,hug=.5,where=top,over=True,size=.034,pull=.4,tip=.24)
    return [stubble(H,lambda X:~top(X)&((X[:,1]<.086)|(X[:,2]<-.075)))]+ms,dict(close=1)
def him_fade(H):
    low=lambda X:X[...,1]-.022*st(.0,-.09,X[...,2]); a=his_part(H,lambda X:.45+.55*st(.040,.085,low(X)),lambda P,r:nape(H)(P,r)&(low(P)>.030+.003*r),lambda X:low(X)>.046); keep=lambda V:low(V)>.026
    return [stubble(H,lambda X:(low(X)>.018)&(low(X)<.052))]+a,dict(part=[.034,.034],paint=lambda X:np.where(H.line(X)>0,4.-15.*st(-.022,.050,low(X))+15.*st(.020,-.034,low(X)),9.),trim=keep,close=1)
def him_waves(H): p=(.016,.008); return let_down(H,p,.150,k=22,uneven=.050,seg=26,volume=1.35,rise=.040,sweep=.50,part_at=1e9,pull=(.18,.48),span=(-.04,.10),wave=dict(amp=.0135,long=.108,start=(-.13,-.02),lift=.9,lag=.16),seed=35,shoulders=False)
def him_longback(H):
    p=(0,0); G=H.on(np.array([[0,.34,-.94]]))[0]; hi=lambda X,d=0.:X[:,1]>.062+d+.10*np.clip(-X[:,2]-.02,0,.05)
    ms,pl,f=drop(H,p,.185,k=20,uneven=.06,seg=24,volume=1.1,rise=.060,rows=False,keep=lambda R,name:~hi(R,.012)|((name=='under')&~hi(R,.024)),reach=dict(under=1.,mid=1.,top=1.,fine=1.),flat_top=0.,part_at=75.,narrow=.110,sweep=.55,pull=(.15,.42),wave=dict(amp=.0090,long=.150,start=(-.09,.05),lift=.7,end=1.2,lag=.14),layers=dict(under=(.0220,.0028,.040,(5,),1,0.),mid=(.0200,.0085,.033,(0,1),1,.06),top=(.0205,.0125,.029,(0,1,3),1,.08)),seed=41)
    g,nG=gathered(H,G,where=hi,layers=((.0165,.0050,.030,(7,0),1.),(.0155,.0090,.026,(0,3),.060)),bump=.004,out=.010,seg=9); ms+=g+[tail(H,G+nG*.002,nG,.17,14,axis=nrm(nG*.4+np.array([0,-1.,0])),r0=.008,r1=.026,wave=(.008,.140),turn=.010,ends=.30,h=.022,seg=16,w=.026,field=lambda X,s,d:np.array([0,-1.,.45])+0*X),tie(H,G+nG*.010,nG,.0105,w=.009)]
    return [crown(H,flow=back_edge(G))]+ms,{}
HIS=dict(short=him_short,swept=him_swept,crop=him_crop,slicked=him_slicked,curly=him_curly,tied=him_tied,buzz=him_buzz,tousled=him_tousled,shoulder=him_shoulder,undercut=him_undercut,afro=him_afro,fade=him_fade,waves=him_waves,longback=him_longback)
from best import BEST, SOFT, LINES, soft_edge
HERS={**HERS,**BEST}
STYLES={**{'her-'+k:v for k,v in HERS.items()},**{'him-'+k:v for k,v in HIS.items()}}
