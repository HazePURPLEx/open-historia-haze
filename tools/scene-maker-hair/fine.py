"""Hair of many thin layers: each layer is a flat piece no wider than a finger with some hundred single hairs painted on it (fine_strands.py), and hundreds of them lie over one another,
so that what is seen are hairs and not locks. Every layer is let grow from the scalp and fall by itself (hair.py: grow), then neighbours are drawn a little together and wave together."""
from best import *
from shaped import bunch, nape
def over(X): sg=np.sign(X[:,0]); return np.stack([sg*.85,-.62+0*sg,.10+0*sg],1)

def fall(H,p,z1=-.045,sweep=.20,split=(98.,108.),ahead=.064,behind=-.098,lane=(.052,.104,.108),shoulders=True,tuck=None):
    """where hair let down from the parting p is drawn to: over the head to its side, then down; in front of the shoulder or behind it, by where it grows (`split`, degrees round from the front; between the two it goes over evenly)"""
    pl=part_line(H,*p,z1=z1); A,B=pl[0],pl[-1]; A2=A+(A-B)*.6
    def at(R):
        a=H.az(R); back=st(*split,a); sg=np.sign(R[:,0]-np.interp(R[:,2],[B[2],A[2]],[B[0],A[0]])+1e-9); q=np.random.default_rng(len(R)).normal(0,1,len(R)).clip(-2,2); fr=np.clip(a/split[0],0,1); zt=(ahead-.020*fr**2+.004*q)*(1-back)+behind*back; xt=(lane[0]+(lane[1]-lane[0])*fr**1.5+.004*q)*(1-back)+(lane[2]*np.clip((181-a)/(181-split[1]),0,1)**.85+.004*q)*back; f0=fall_field(H,A2,B,sweep=sweep,split=-9,fwd=0.)
        def f(X,s,d):
            o=f0(X,s,d); y=X[:,1]
            if tuck: q_=nrm((X-np.array([0,0,-.03]))*[1,0,1]); o=o-q_*(tuck[2]*st(tuck[0],tuck[1],y))[:,None]
            if not shoulders: return o
            k=st(.055,-.030,y)*(1-st(-.16,-.24,y)*.6); o[:,2]+=k*np.clip((zt-X[:,2])/.045,-1,1)*1.0; n=st(.01,-.090,y); x=np.abs(X[:,0]); o[:,0]-=n*np.sign(X[:,0])*np.clip((x-xt)/.040,-.7,1)*.90; return o
        return f,sg,back
    return pl,A,B,at

def fall_back(H,behind=-.100,wide=.075,drop_=1.,only=0):
    """where hair combed back from the forehead is drawn to: over the head to the back of it, over the ears, and down behind the shoulders"""
    def at(R):
        a=H.az(R); q=np.random.default_rng(len(R)).normal(0,1,len(R)).clip(-2,2); xt=wide*np.clip((181-a)/150,0,1)**.8+.004*q
        def f(X,s,d):
            y,z=X[:,1],X[:,2]; b=st(-.035,-.105,z); lo=st(.095,.030,y); T=np.stack([X[:,0]*1.2*(1-b),.12-1.15*b,-1.+.35*b],1); S=np.stack([0*y,-.10-.95*np.maximum(b,.0)-.5*st(.035,.0,y)*st(-.045,-.07,z),-1.+.7*b],1); o=T*(1-lo)[:,None]+S*lo[:,None]; er,ev=ear_r(H,X,.008); o=o+np.stack([0*y,np.maximum(ev[:,1],0)+.35,0*y],1)*(st(1.45,1.02,er)*1.3)[:,None]*((X[:,2]>-.062)&(y>.0))[:,None]; dn=st(.0,-.045,y)*st(-.050,-.072,z); o=o*(1-dn)[:,None]+np.stack([0*y,-1.+0*y,0*y],1)*dn[:,None]; o[:,2]+=dn*np.clip((behind-z)/.045,-1,1); o[:,0]-=st(.02,-.07,y)*np.sign(X[:,0])*np.clip((np.abs(X[:,0])-xt)/.04,-.7,1)*.8; return o
        return f,np.sign(R[:,0]+1e-9),np.ones(len(R))
    return None,np.array([0,.0957,.0545]),np.array([0,.1288,-.045]),at
def in_layers(hh,rise,under=None):
    """how high a layer lies: by its place among the others, and on the shoulders and the back in the same order, so that none comes through the one over it"""
    def h(s,X): k=st(-.050,-.125,X[:,1]); return hh*(1-np.exp(-s/rise))*(1. if under is None else under(X))+(.0008 if under is None else .0028)+k*.0110
    return h
def together(H,P,s0,k,seed,pull,span,by=None):
    """draws layers that hang beside one another into k strands, more and more towards their ends. Gives the paths, each one's strand, and how far below the ear every point is"""
    from scipy.cluster.vq import kmeans2
    U=arc(P)-s0[:,None]; n,m=U.shape; j=np.clip((U<.07).sum(1),0,m-1); X=P[np.arange(n),j]; X=np.c_[X[:,0],X[:,1]*.4,X[:,2]]; c,l=kmeans2(X,k,minit='++',seed=seed); u=np.linspace(-.14,.50,90); O=P.copy(); Hn=H.hull(P)
    Q=np.stack([np.stack([np.interp(u,U[i],P[i,:,c_]) for c_ in range(3)],1) for i in range(n)]); ok=np.stack([(u>=U[i,0])&(u<=U[i,-1]) for i in range(n)])
    for q in range(k):
        i=np.where(l==q)[0]
        if len(i)<2: continue
        w=ok[i].astype(float)+1e-3; ce=gaussian_filter1d((Q[i]*w[...,None]).sum(0)/w.sum(0)[:,None],3,axis=0,mode='nearest')
        t=np.stack([np.interp(U[i],u,ce[:,c_]) for c_ in range(3)],2); v=t-P[i]; v=flat(v,Hn[i])+Hn[i]*dot(v,Hn[i])*.35; e=pull[0]*st(-.05,.05,U[i])+(pull[1]-pull[0])*st(*span,U[i]); O[i]=P[i]+v*(e*(1 if by is None else by[i][:,None]))[...,None]
    return O,l,U

def waves(H,P,l,U,amp,long,start,seed,lift=.8,own=.35,roll=.55,grow_=1.,by=1.):
    """long soft waves: each strand has a beat of its own, near to that of the strands beside it, and the layers of one strand lie a little apart in it"""
    rng=np.random.default_rng(seed); n=len(P); k=l.max()+1; c=np.stack([P[l==q].mean((0,1)) if (l==q).any() else np.zeros(3) for q in range(k)]); az=np.arctan2(c[:,0],c[:,2]+.02); ph=1.6*np.sin(az*1.5+rng.uniform(0,6))+rng.normal(0,own,k)*st(.6,1.6,np.abs(az)); al=long*(1+.10*rng.normal(0,1,k).clip(-1.5,1.5)); aa=amp*rng.uniform(.75,1.25,k)
    T=nrm(gaussian_filter1d(np.gradient(P,axis=1),3,axis=1,mode='nearest')); N=H.hull(P); N=nrm(flat(N,T)); B=np.cross(T,N); e=st(*start,U)*(aa[l]*by)[:,None]*(1+(grow_-1)*st(.05,.35,U)); e=e*(1-.62*st(-.035,-.085,P[...,1])*st(-.165,-.115,P[...,1]))   # (calmer where it bends over the shoulder: a wave folded there stood off as a torn edge)
    a=2*np.pi*U/al[l][:,None]*(1+.10*st(.05,.35,U))+ph[l][:,None]+rng.normal(0,roll*.45,n)[:,None]
    sg=np.where(c[l][:,0]>0,1.,-1.)[:,None]; return P+B*(e*np.sin(a)*sg)[...,None]+N*(e*lift*(np.cos(a)+.45))[...,None]

def smooth_n(H,Q,k=.55):
    """which way hair faces: with the whole head of hair, not each layer for itself"""
    return level(H,Q)

def ribbon(H,P,w,col,seg,seed,tip=.55,root=.70,bow=.10,rnd=.22,loose=1.,cols=1,twist=.10,v=(0.,1.),face=1.,crest=1.,even=1.6,late=.75):
    n=len(P); m=cards(H,P,w,col,seg=seg,cols=cols,root=root,tip=tip,bow=bow,rnd=rnd,seed=seed,loose=loose,twist=twist,even=even,late=late,v=v,out=lambda Q:smooth_n(H,Q),wrap=side_wrap(H,face),spread=.10); m['crest']=np.full(len(m['V']),crest); return m

# layers: how far apart they grow (metres), how high they lie, how wide, which pictures, how many pieces long, how light at most
LET=(('low',.0195,.0035,.0200,(0,0,1),17,.62),('mid',.0145,.0090,.0150,(0,1,1),30,.86),('top',.0122,.0150,.0125,(1,1,2),35,1.),('last',.0140,.0175,.0105,(2,2,3),35,1.))
def let_fall(H,p,L,seed=0,volume=1.,rise=.045,layers=LET,k=30,pull=(.10,.45),span=(.0,.34),wave=None,uneven=.10,reach=dict(low=1.,mid=.125,top=.080,last=.070),frame=5,fly=30,limit=None,keep=None,only=0,cutlow=True,vend=1.,swept=False,under=None,band=None,**fk):
    pl,A,B,at=fall(H,p,**fk) if not swept else fall_back(H,**fk); it=[]; bks=[]; azs=[]
    for li,(name,gap,h,w,cs,seg,cr) in enumerate(layers):
        rng=np.random.default_rng(seed*31+li); R=H.roots(gap,seed*31+li,lo=.0008); R=R[np.abs(seg_away(R,A,B)[0]).max(1)>.0016]
        if swept: a=np.arange(-108,108,3.2 if name!='low' else 6.)+rng.uniform(-1,1); hl=H.edge(a+rng.normal(0,.6,len(a))); hl[:,1]+=rng.uniform(.0003,.0046,len(a)); R=np.r_[R,H.on(hl-C0)]
        kk=0 if swept else int(20 if name!='low' else 9); t=(np.linspace(.0,1.,kk)+rng.uniform(-.4,.4,kk)/max(kk,1)).clip(0,1)*(len(pl)-1 if kk else 0); q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1) if kk else None   # (thick along the parting)
        for sg in((1,-1) if kk else ()): R=np.r_[R,H.on(q+np.stack([sg*rng.uniform(.0008,.0030,kk),0*t,0*t],1)-C0)]
        if name in('mid','top') and not swept: a=rng.uniform(8,70,16); hl=H.edge(np.r_[a,-a]); hl[:,1]+=rng.uniform(.0006,.0040,32); R=np.r_[R,H.on(hl-C0)]
        if band is not None and name!='low': R=H.roots(gap*(.50 if H.who=='her' else .42),seed*31+li+7,lo=.0008,where=band)
        if name!='low' and not swept: w_=rng.uniform(-2.4,2.4,16); b_=nrm(B-C0); u_=nrm(np.cross([1.,0,0],b_)); v_=np.cross(b_,u_); R=np.r_[R,H.on(b_+(np.sin(w_)[:,None]*np.array([1.,0,0])-np.cos(w_)[:,None]*np.array([0,.3,1.]))*rng.uniform(.01,.10,16)[:,None])]
        R=R[ear_r(H,R,.002)[0]>1]; R=R if keep is None else R[keep(R,name)]; R=R if not only else R[at(R)[1]==only]; dp=np.linalg.norm(seg_away(R,A,B)[0],axis=1) if not swept else edge_dist(H,R)+.05*st(100,140,H.az(R)); m=dp<reach[name]*rng.uniform(.75,1.1,len(R)); R,dp=R[m],dp[m]; n=len(R); f,sg,back=at(R)
        N=H.skull_n(R-C0); D=nrm(flat(f(R+N*.001,0,None),N))+N*((.34 if name in('low','mid') else .24)*rng.uniform(.6,1.2,n))[:,None]; hh=volume*(h*rng.uniform(.80,1.2,n)*(1-.70*st(.02,.13,dp))*(.50+.50*st(0,.045,np.linalg.norm(R-A,axis=1)))*(.62+.38*st(0,.05,np.linalg.norm(R-B,axis=1))))+.0010
        P=grow(H,R,D,.30+L+.05,in_layers(hh,rise,under),f,M=100,turn=.032); s=arc(P); y=P[...,1]; j=np.where((y<.0).any(1),(y<.0).argmax(1),y.shape[1]-1); s0=s[np.arange(n),j]; it.append((name,P,s0,w,cs,seg,cr,n)); bks.append(back); azs.append(H.az(R))
    P=np.concatenate([i[1] for i in it]); bk=np.concatenate(bks); print('layers',[i[-1] for i in it]); s0=np.concatenate([i[2] for i in it]); dp_=np.concatenate([np.full(i[-1],dict(low=.35,mid=.8).get(i[0],1.)) for i in it]); P,l,U=together(H,P,s0,k,seed,pull,span,by=dp_)
    if wave: P=waves(H,P,l,U,seed=seed+5,by=.45+.55*(dp_-.35)/.65,**wave)
    rng=np.random.default_rng(seed+77); own=rng.uniform(0,1,k); less=uneven*(.55*own[l]+.9*rng.random(len(P))**1.4); lw=np.concatenate([np.full(i[-1],float(i[0]=='low')) for i in it]); az_=np.concatenate(azs); less=less if not cutlow else np.where(((lw>0)&((az_<118)|(not wave)|((wave or {}).get('amp',0)<.007)))|((bk>.01)&(bk<.99))|((az_>93)&(az_<112)),np.maximum(less,L-.080+.03*rng.random(len(P))),less); P=cut(P,U<=(L-less)[:,None]); P=P if limit is None else cut(P,limit(P,rng.random((len(P),1)))); ms=[]; b=0
    for li,(name,_,_,w,cs,seg,cr,n) in enumerate(it):
        Q=P[b:b+n]; b+=n; r=np.random.default_rng(seed*31+li+500); ms.append(ribbon(H,Q,w*r.uniform(.75,1.25,n),r.choice(cs,n),seg,seed*7+li,crest=cr,cols=1,twist=.0 if name=='low' else .09,even=3.2,v=(0.,vend)))
        if under is not None: ms[-1]['crest']=ms[-1]['crest']*(.80+.20*st(.10,.6,under(ms[-1]['V'])))
    if fly:   # single hairs that have come loose
        r=np.random.default_rng(seed+900); ok=np.where((np.arange(len(P))>=len(P)-it[-1][-1]-it[-2][-1])&((bk<.05)|(bk>.95))&(np.concatenate(azs)>45))[0]; i=r.choice(ok,fly,replace=False); Q=P[i].copy(); s=arc(Q); T=nrm(np.gradient(Q,axis=1)); N=H.hull(Q); S=np.cross(T,N); q=st(.02,.20,s); Q=Q+N*((r.uniform(.001,.0045,fly))[:,None]*q)[...,None]+S*((r.normal(0,.007,fly))[:,None]*q*np.sin(s*r.uniform(8,20,fly)[:,None]+r.uniform(0,6,fly)[:,None]))[...,None]; ms.append(ribbon(H,Q,.0095*r.uniform(.7,1.3,fly),np.full(fly,4),26,seed+901,cols=1,twist=.4))
    if frame:   # and a few thin ones that fall nearer to the face, so that the hair beside it has no one edge
        r=np.random.default_rng(seed+950); t=np.tile(np.linspace(.0,.22,frame),2)*(len(pl)-1); sg=np.r_[np.ones(frame),-np.ones(frame)]; q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1); a=r.uniform(12,58,2*frame); R=H.on(q+np.stack([sg*.0016,0*t,0*t],1)-C0); E=H.edge(sg*a); E[:,1]+=.0022; R=np.r_[R,H.on(E-C0)]; R=R if not only else R[at(R)[1]==only]; hf=np.where(np.arange(len(R))<len(R)//2,1.,.8); n=len(R); kf=dict(fk); kf.update(sweep=.02,lane=(.062,.080,.108)); f,_,_=fall(H,p,**kf)[3](R); N=H.skull_n(R-C0); D=nrm(flat(f(R+N*.001,0,None),N))+N*.20
        hh=volume*np.where(hf==1,.0135,.0060)*r.uniform(.8,1.25,n); G=grow(H,R,D,np.minimum(r.uniform(.14,.25,n),L+.11)*hf,lambda s,X:hh*(1-np.exp(-s/rise))+.0010,f,M=80,turn=.034); U_=arc(G); 
        if wave: G=waves(H,G,np.arange(n),U_-.12,wave['amp']*.75,wave['long']*.9,(-.02,.08),seed+951)
        ms.append(ribbon(H,G,.0085*r.uniform(.7,1.3,n),r.choice((3,3,2,4),n),26,seed+952,cols=1,twist=.25,even=3.))
    return ms,pl,at

def flow_of(at):
    def f(X): X=X.reshape(-1,3); return at(X)[0](X,0,None)
    return f
def swept_fine(H,L,**k):
    ms,pl,at=let_fall(H,None,L,swept=True,frame=0,**k); f=flow_of(at); fl=lambda X:f(X).reshape(X.shape); base=cap(H,None,K=54,rows=14,thick=.0012,flow=fl); base['crest']=np.full(len(base['V']),.55); return [base]+ms+edge_hairs(H,lambda X:f(X)),dict(fine=1)
def let_down_fine(H,p,L,short=dict(n=520,reach=.0022,long=(.012,.026)),extra=(),**k):
    ms,pl,at=let_fall(H,p,L,**k); f=flow_of(at); base=cap(H,(pl[0],pl[-1]),K=54,rows=14,thick=.0012,flow=lambda X:f(X).reshape(X.shape),dmin=.0); base['crest']=np.full(len(base['V']),.55)
    sd=lambda X:np.sign(X[:,0]-p[0])[:,None]; aside=lambda X:nrm(sd(X)*[.80,0,0]+np.stack([0*X[:,0],-.10-.9*st(35,70,H.az(X)),-.30+0*X[:,0]],1)); ed=down(H,aside,k.get('seed',0)+3,wide=80,fine=.60,**short); bb=babies(H,aside,gap=.0066,length=(.018,.034),w=.0090,lo=-.0010,hi=.0050,seg=3,h=.0018,lift=.10,where=lambda X:H.az(X)<82,seed=k.get('seed',0)+41); return [base]+ms+([ed,bb] if H.who=='her' else [bb])+list(extra),dict(part=list(p),fine=1)

# ---------------------------------------------------------------- the styles that were made of thick locks: the same paths, with thin layers of hair along them
def layered(H,P,w,strip=0,th=.42,seg=10,arch=None,root=.62,belly=.30,tip=.22,taper=.55,point=1.5,wrap=None,out=None,twist=0.,twenv=None,tilt=0.,seed=0,loose=1.,lspan=None,v=(0.,1.),even=1.8,crowd=0.,rise=.012,gap=.46,sink=.0,bias=0.,round_=.85,many=None,**_):
    """in place of `tresses` (hair.py): each lock becomes two to four thin layers beside and over one another, none quite as long as the next"""
    n=len(P); w=np.asarray(w)*np.ones(n); rng=np.random.default_rng(seed+4000); k=many or MANY[0]; L=arc(P); T=nrm(np.gradient(P,axis=1)); N=level(H,P) if out is None else None
    if N is None:
        try: N=out(P)
        except Exception: N=level(H,P)
        N=np.broadcast_to(N,P.shape)
    N=nrm(flat(N,T)); S=np.cross(T,N); t=L/np.maximum(L[:,-1:],1e-6); th_=np.asarray(th).reshape(-1) if np.ndim(th) else np.full(n,th); Q=[]; W=[]; C=[]; Cr=[]
    for j in range(k):
        side=((j+.5)/k*2-1)*np.where(rng.random(n)<.5,1,-1) if k>1 else np.zeros(n); x=side*.34+rng.normal(0,.07,n); up=(j/(k-1) if k>1 else 1.)*rng.uniform(.7,1.2,n)*.26*th_*w; e=st(0,.25,t)*(1-.45*st(.55,1.,t)); wa=rng.uniform(0,6.28,n)[:,None]; q=P+S*((x*w)[:,None]*(.55+.45*e)+(.05*w)[:,None]*e*np.sin(t*rng.uniform(3,8,n)[:,None]+wa))[...,None]+N*(up[:,None]*st(0,rise,L)*(1-.5*st(.6,1.,t)))[...,None]
        Q.append(cut(q,t<=(1-rng.uniform(0,.20 if j else .06,n))[:,None])); W.append(w*(.92 if j==0 else rng.uniform(.52,.80,n))); C.append(np.full(n,0) if j==0 else rng.choice((1,1,2) if j<k-1 else (1,2,2),n)); Cr.append(np.full(n,.60+.40*(j/(max(k-1,1)))))
    f=lambda A:np.stack(A,1).reshape(n*k,*A[0].shape[1:]); g=None
    if out is not None:
        def g(X,out=out):
            Y=X.reshape(n,k,*X.shape[1:]); return np.stack([np.broadcast_to(out(Y[:,j]),Y[:,j].shape) for j in range(k)],1).reshape(X.shape)
    m=cards(H,f(Q),f(W),f(C),seg=seg,cols=1,root=max(root,.70),tip=max(tip,.50),bow=.10,rnd=.24,wrap=wrap,out=g,twist=twist*.8,twenv=twenv,tilt=tilt,seed=seed,loose=np.repeat(np.asarray(loose)*np.ones(n),k),lspan=None if lspan is None else (np.repeat(lspan[0],k),np.repeat(lspan[1],k)),v=v,even=even,crowd=crowd)
    c=f(Cr); m['crest']=np.repeat(c,len(m['V'])//(n*k)); return m
MANY=[3]
def as_layers(P,N,W,th,strip,rng,seg,v,gap=.30,arch=None,tilt=0.,loose=1.,crest=1.,tip=.02,even_=1.0,v_len=.30,root=None,full=.55,H=None):
    """in place of `solid` (best.py)"""
    n=len(P); m=layered(HERE_[0],P,np.median(np.asarray(W)*np.ones(P.shape[:2]),1)*1.15,0,th=.5,seg=max(6,int(seg*.66)),seed=int(rng.integers(1e6)),loose=loose,many=2,twist=.05,even=2.6,tip=.4,out=lambda Q:level(HERE_[0],Q)); m['crest']*=crest; return m
HERE_=[None]
def in_layers_of(make,many=3,dense=1.,**opt):
    """a style of the old recipes, with thin layers in place of its locks"""
    def f(H):
        import cuts,styles,shaped,curl,best as _b
        mods=(cuts,styles,shaped,curl,_b); was=[(m,getattr(m,'tresses',None)) for m in mods]; sh=cuts.shaped; wi=cuts.wisps; DENSE[0]=dense; so=_b.solid; dn=_b.down; HERE_[0]=H; MANY[0]=many
        try:
            for m in mods: m.tresses=layered
            cuts.shaped=shorn; cuts.wisps=strands_at; stb=cuts.stubble; cuts.stubble=close_cut
            _b.solid=as_layers; _b.down=lambda *a,**k:dn(*a,**{**k,'n':int(k.get('n',1000)*.45)}); ms,o=make(H)
        finally:
            for m,t in was:
                if t is not None: m.tresses=t
            _b.solid=so; _b.down=dn; cuts.shaped=sh; cuts.wisps=wi; cuts.stubble=stb
        return ms,{**o,**opt,'solid':0,'fine':1}
    return f
def shorn(H,field,length,height,layers=None,seed=0,seg=6,lift=.35,noise=.10,ear=.003,part=None,hem=None,where=None,size=.030,pull=.45,gravity=0.,hug=.4,cling=.55,turn=.02,over=False,edge_a=178.,**_):
    """in place of `shaped` (shaped.py): short hair of many small thin layers, each no wider than a pencil, lying over one another like the hair of a real cut"""
    def fe(X): r,e=ear_r(H,X,ear); f=nrm(field(X)); return f if over else f+e*(st(1.50,1.02,r)*1.2)[:,None]
    ms=[]; D_=DENSE[0]
    for li,(gap,w,k,hk,sp,cr,sg) in enumerate(((.0088,.0150,.92,.50,(0,0,1),.66,5),(.0074,.0118,1.,.80,(0,1,1),.86,6),(.0070,.0092,1.04,1.,(1,2,2),1.,6),(.0125,.0085,1.10,1.12,(3,3,4),1.,6))):
        rng=np.random.default_rng(seed*10+li+5); R=H.roots(lambda X,gap=gap:gap*D_*(1-.18*st(.098,.060,X[:,1])),seed*10+li,lo=.0002)
        if li<3: a=np.arange(-edge_a,edge_a+.1,2.6)+rng.uniform(-.8,.8,len(np.arange(-edge_a,edge_a+.1,2.6))); e=H.edge(a); e[:,1]+=rng.uniform(-.0010,.0045,len(a)); R=np.r_[R,H.on(e-C0)]
        if where is not None: R=R[where(R)]
        if part is not None:
            R=R[np.linalg.norm(R[:,None]-part[None],axis=2).min(1)>.0040]; t=np.arange(0,len(part)-1,1.25)+rng.uniform(0,.5); q=np.stack([np.interp(t,np.arange(len(part)),part[:,c]) for c in range(3)],1); R=np.concatenate([R]+[H.on(q+np.stack([sg_*rng.uniform(.0010,.0030,len(t)),0*t,0*t],1)-C0) for sg_ in(1,-1)])
        ed=edge_dist(H,R); L=length(R)*k*rng.uniform(.82,1.12,len(R)); low=st(.075,.030,R[:,1])*st(.0,-.03,R[:,2]); L=L*(1-low*.50*st(.028,.0,ed)); m=(L>.008)&(ear_r(H,R,ear)[0]>1.02)&(H.line(R)>-.004); R,L,ed,low=R[m],L[m],ed[m],low[m]; n=len(R); N=H.skull_n(R-C0)
        wob=np.stack([noise3(R,20,seed*7+c) for c in range(3)],1)*noise+rng.normal(0,.05+noise*.25,(n,3)); D=nrm(flat(fe(R)+wob,N))+N*(lift*(.6+.5*rng.random(n))*st(-.004,.012,ed+.002))[:,None]; hh=height(R)*hk*rng.uniform(.80,1.15,n)*(.35+.65*st(.0,.016,ed))*(1-low*.62*st(.040,.004,ed))
        P=grow(H,R,D,L,lambda s,X:hh*st(0,1.,s/L)**.7+.0008,lambda X,s,d:fe(X)+wob+np.array([0,-gravity,0]),M=30,turn=turn,cling=max(cling,.6),smooth=1.4,free=(-.05,-.03),hug=max(hug,.5))
        if pull: P,_l=bunch(H,P,R,size*.8,pull*.8,seed+li)
        if not over: P=off_ear(H,P,ear*.5)
        P=cut(P,(hem or nape(H,.0050))(P,rng.normal(0,1.9,(n,1)))&(H.skin(P.reshape(-1,3))[0].reshape(P.shape[:2])>-.005)); P=above(H,P,(.0010+.0010*li)*st(0,.006,arc(P))+.0004); L=arc(P)[:,-1]; m=L>.006; P,L=P[m],L[m]; n=len(P)
        c=cards(H,P,w*rng.uniform(.75,1.25,n)*np.clip(L/.030,.55,1),rng.choice(sp,n),seg=sg,cols=1,root=.8,tip=.62,bow=.08,rnd=.18,twist=.10,seed=seed*7+li,loose=np.clip(L/.06,.1,1)*.5,even=1.2,spread=.2,v=(0.,.94),out=lambda Q:H.hull(Q)); c['crest']=np.full(len(c['V']),cr); hn=H.skull_n(c['V']-C0); c['N']=nrm(c['N']*.5+hn*.5); ms.append(c)
    return ms
DENSE=[1.]
def close_cut(H,where,f=None,gap=.0033,w=0,L=.0080,h=0,seed=19,**_):
    """in place of `stubble` (cuts.py): hair clipped short, as a close nap of small tufts over the painted skin"""
    import styles; gap,L=.0033,.0080; f=f or styles.side_flow; ed=lambda X:edge_dist(H,X); c=styles.tufts_(H,f,gap,lambda X:L*(.55+.45*st(.006,.03,ed(X))),.0092,seed=seed,lo=.0010,h=.0010,seg=1,noise=.20,lift=.22,base=.0004,where=lambda X:where(X)&(ed(X)>.006)&~((X[:,1]<-.012)&(ed(X)<.017)),tiles=(4,5,6,7)); c['rand']=.42+.16*c['rand']; c['dmin']=.80; return c
def strands_at(H,spec,seed=0,h=.004,wave=.005,line=.007,each=6,**_):
    """in place of `wisps` (shaped.py): a few loose hairs round the face where one flat lock hung. spec: (angle on the hairline, length, width)"""
    rng=np.random.default_rng(seed); a=np.concatenate([np.full(each,s[0])+rng.normal(0,2.6,each) for s in spec]); L=np.concatenate([s[1]*rng.uniform(.62,1.08,each) for s in spec]); g=np.repeat(np.arange(len(spec)),each); R=H.edge(a); R[:,1]+=.0015+rng.uniform(0,line,len(a)); R=H.on(R-C0); sg=np.sign(a); N=H.skull_n(R-C0); D=nrm(np.stack([sg*.7,-.25+0*a,.35+0*a],1))+N*.5
    fld=lambda X,s,d:np.stack([sg*(.45*st(.09,.05,X[:,1])*st(-.01,.03,X[:,1])-.10*st(.0,-.05,X[:,1])),-1.+0*sg,.05+0*sg-.12*st(.05,.0,X[:,1])],1); hh=h*rng.uniform(.7,1.5,len(a)); P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.02))+.0006,fld,M=64,turn=.035,cling=.12,hug=.0); ph=rng.uniform(0,6.28,len(spec))[g]+rng.normal(0,.5,len(a)); P=wavy(H,P,wave*rng.uniform(.8,1.7,len(a)),rng.uniform(.10,.12,len(spec))[g],ph,start=.02,full=.10,lift=.5)
    return ribbon(H,P,.0080*rng.uniform(.6,1.2,len(a)),rng.choice((2,3,3,4),len(a)),20,seed+3,tip=.4,root=.6,twist=.30,even=2.4)
def half_up(H,L,G,line,tail_,seed,**k):
    """the upper hair tied behind the crown, the rest let fall under it"""
    hi=lambda X,d=0.:X[:,1]>line+d+.10*np.clip(-X[:,2]-.02,0,.05); every=dict(low=1.,mid=1.,top=1.,last=1.)
    lv=lambda X:X[:,1]-line-.10*np.clip(-X[:,2]-.02,0,.05); ms,pl,at=let_fall(H,(0,0),L,seed=seed,frame=0,reach=every,keep=lambda R,name:~hi(R,.030),under=lambda X:.10+.90*st(.012,-.045,lv(X)),band=lambda X:(lv(X)>-.002)&(lv(X)<.022),**k); up=in_layers_of(lambda H:(tail_(H,hi),{}))(H)[0]; import cuts; cr=cuts.crown(H,flow=cuts.back_edge(G)); cr['crest']=np.full(len(cr['V']),.55); return [cr]+ms+up,dict(fine=1)
def her_halfup(H):
    import cuts; G=H.on(np.array([[0,.30,-.95]]))[0]
    def up(H,hi): g,nG=cuts.gathered(H,G,where=hi,layers=((.0165,.0050,.031,(7,0),1.),(.0155,.0095,.027,(0,3),.060)),bump=.005,out=.010,seg=9); return g+[cuts.tail(H,G+nG*.002,nG,.27,22,axis=nrm(nG*.4+np.array([0,-1.,0])),r0=.008,r1=.030,wave=(.010,.150),turn=.010,ends=.40,h=.024,seg=24,w=.024,field=lambda X,s,d:np.array([0,-1.,.45])+0*X),cuts.tie(H,G+nG*.010,nG,.0105,w=.009)]
    a,o=half_up(H,.300,G,.066,up,21,volume=1.10,uneven=.11,k=32,pull=(.08,.38),wave=W_(.0110,.150,(-.09,.05))); return a+edge_hairs(H)+[strands_at(H,[(48,.17,0),(-50,.165,0)],4)],o
def him_longback(H):
    import cuts; G=H.on(np.array([[0,.34,-.94]]))[0]
    def up(H,hi): g,nG=cuts.gathered(H,G,where=hi,layers=((.0165,.0050,.030,(7,0),1.),(.0155,.0090,.026,(0,3),.060)),bump=.004,out=.010,seg=9); return g+[cuts.tail(H,G+nG*.002,nG,.16,18,axis=nrm(nG*.4+np.array([0,-1.,0])),r0=.008,r1=.022,wave=(.007,.140),turn=.010,ends=.40,h=.022,seg=16,w=.022,field=lambda X,s,d:np.array([0,-1.,.45])+0*X),cuts.tie(H,G+nG*.010,nG,.0105,w=.009)]
    a,o=half_up(H,.190,G,.062,up,41,volume=.95,uneven=.07,k=28,pull=(.08,.30),shoulders=False,cutlow=False,sweep=.55,wave=W_(.0070,.150,(-.09,.05))); return a+edge_hairs(H),o
def edge_hairs(H,flow=None,gap=.0050,wide=100.,long=(.012,.026),seed=9):
    """the hairline of hair that is combed back or tied up: fine short hairs that lie as it is combed"""
    fl=flow or H.combed; return [babies(H,lambda X:nrm(fl(X)),gap=gap,length=long,w=.0100,lo=-.0030,hi=.0040,seg=2,h=.0012,lift=.06,where=lambda X:H.az(X)<wide,seed=seed),babies(H,lambda X:nrm(nrm(fl(X))+np.random.default_rng(3).normal(0,.35,X.shape)),gap=gap*2.,length=(.010,.020),w=.0085,lo=-.0048,hi=.0,seg=2,h=.0016,lift=.10,where=lambda X:H.az(X)<wide,seed=seed+1)]

# ---------------------------------------------------------------- hers, let down
W_=lambda amp,long,start=(-.07,.06),lift=.8,grow_=1.2,**k:dict(amp=amp,long=long,start=start,lift=lift,grow_=grow_,**k)
def her_loose(H): return let_down_fine(H,(-.026,-.012),.355,seed=14,volume=1.25,wave=W_(.0125,.165,grow_=1.25))
def her_wavy(H): return let_down_fine(H,(-.020,-.012),.300,seed=4,volume=1.10,k=34,wave=W_(.0105,.135,(-.10,.03)))
def her_straight(H): return let_down_fine(H,(0,0),.335,vend=.88,seed=5,volume=.88,uneven=.05,pull=(.04,.22),wave=W_(.0022,.30,(.0,.2)))
def her_flowing(H): return let_down_fine(H,(.004,.002),.450,seed=6,volume=1.02,uneven=.14,pull=(.06,.34),wave=W_(.0060,.27,(-.02,.14)))
def her_fringe(H): return let_down_fine(H,(0,0),.215,seed=9,volume=1.08,uneven=.05,pull=(.06,.30),frame=0,wave=W_(.0060,.16,(-.05,.07)),extra=old('fringe_at',H,(0,0)))
def her_curtain(H): return let_down_fine(H,(0,0),.330,seed=19,volume=1.18,frame=0,wave=W_(.0095,.175,(-.06,.06)),extra=old('fringe_at',H,(0,0),1.16,13))
def her_seraphina(H): return let_down_fine(H,(.004,.0),.440,seed=12,volume=1.45,rise=.050,uneven=.13,k=34,pull=(.06,.36),wave=W_(.0115,.165,(-.05,.08),grow_=1.35))
def her_softwaves(H): return let_down_fine(H,(.006,.0),.285,seed=25,volume=1.45,rise=.036,k=40,uneven=.11,pull=(.06,.26),fly=54,wave=W_(.0118,.112,(-.12,.02),own=.38,grow_=1.3))
def her_glossy(H): return let_down_fine(H,(.0,.0),.290,vend=.82,seed=8,volume=.80,uneven=.018,pull=(.02,.10),fly=14,wave=W_(.0010,.34,(.0,.2)))
def her_medium(H): return let_down_fine(H,(.026,.012),.142,limit=lambda P,r:P[...,1]>-.104+.018*r**2,vend=.80,seed=7,volume=1.18,rise=.050,uneven=.022,k=26,pull=(.05,.24),span=(-.02,.12),shoulders=False,tuck=(-.045,-.105,1.2),cutlow=False,sweep=.30,wave=W_(.0050,.15,(-.05,.05)))
def her_lob(H): return let_down_fine(H,(-.032,-.018),.112,seed=9,volume=1.30,rise=.040,uneven=.042,k=30,pull=(.10,.42),span=(-.06,.08),shoulders=False,tuck=(-.050,-.105,.30),cutlow=False,sweep=.42,fly=44,wave=W_(.0085,.125,(-.12,.0),own=.7))
def her_bob(H): return let_down_fine(H,(-.024,-.014),.10,vend=.66,seed=8,volume=.98,uneven=0.,k=20,pull=(.0,.06),shoulders=False,tuck=(-.005,-.050,1.15),cutlow=False,sweep=.05,fly=10,frame=2,limit=lambda P,r:P[...,1]>(-.047-.020*st(-.06,.03,P[...,2])+.007*r**2))
def her_blunt(H):
    ms=blunt_fringe(H); a,o=let_down_fine(H,(0,0),.320,seed=26,volume=.95,uneven=.05,frame=0,pull=(.04,.22),wave=W_(.0022,.30,(.0,.2)),keep=lambda R,name:~((R[:,2]>.030)&(np.abs(R[:,0])<.040)&(R[:,1]>.085))|(name=='low'),extra=ms); o.pop('part'); return a,o
def blunt_fringe(H):
    ms=[]; f=lambda X,s,d:np.stack([X[:,0]*2.5*st(.13,.09,X[:,1]),-.18-1.5*st(.112,.090,X[:,1]),1.-1.12*st(.108,.084,X[:,1])],1)
    for li,(gap,h,w,sp) in enumerate(((.0110,.0045,.017,(0,)),(.0084,.0080,.013,(0,1)),(.0088,.0108,.010,(1,2)))):
        rng=np.random.default_rng(80+li); R=H.roots(gap,80+li,lo=.002,where=lambda X:(X[:,2]>.004)&(np.abs(X[:,0])<.054)&(X[:,1]>.092)); n=len(R); N=H.skull_n(R-C0); hh=h*rng.uniform(.9,1.1,n)*(1+.3*st(.05,.0,R[:,2])); P=grow(H,R,nrm(flat(f(R,0,None),N))+N*.40,np.full(n,.17),lambda s,X:hh*(1-np.exp(-s/.018))+.0008,f,M=64,turn=.016,cling=.75,hug=.7); hem=.0590-.014*st(.02,.055,np.abs(P[...,0]))+(.009*rng.random(n)**2-.003)[:,None]; P=cut(P,P[...,1]>hem); ms.append(ribbon(H,P,w*rng.uniform(.85,1.2,n),rng.choice(sp,n),9,80+li,tip=.85,twist=.04,late=0.,even=1.2,v=(0.,.86)))
    return ms
def old(what,H,*a,**k):
    import cuts; r=in_layers_of(lambda H:(getattr(cuts,what)(H,*a,**k),{}))(H); return r[0]
def side_of(H,p,L,sg,make,**k):
    """one side of her falls as it likes, the other is combed back behind the ear (best.py)"""
    import best as _b; a,o=let_down_fine(H,p,L,only=sg,**k); ms,o2=in_layers_of(make)(H); return a+ms[1:],{**o2,**o}
def half(name,sg):
    """the side sg of one of the styles of best.py, by itself"""
    def f(H):
        import best as _b; keep_=_b.sheet; _b.sheet=lambda H,s_,c,seed:keep_(H,s_,c,seed) if s_==sg else (c.setdefault('flow',[]).append((np.zeros((1,3)),np.array([[0,-1.,0]]))),[])[1]
        try: return _b.BEST[name](H)
        finally: _b.sheet=keep_
    return f
def her_valeria(H): return side_of(H,(-.016,-.004),.400,1,half('valeria',-1),seed=28,volume=.90,uneven=.05,pull=(.03,.16),frame=0,fly=10,wave=W_(.0012,.34,(.0,.2)))
def her_sophie(H): return side_of(H,(.026,.012),.350,-1,half('sophie',1),seed=25,volume=1.55,rise=.036,uneven=.09,wave=W_(.0135,.125,(-.12,.02)))
def her_combedwaves(H): return swept_fine(H,.300,seed=33,volume=1.10,rise=.040,k=28,uneven=.07,pull=(.06,.26),wide=.074,cutlow=False,wave=W_(.0080,.165,(-.05,.08)))
def him_fade(H):
    import cuts; low=lambda X:X[...,1]-.012*st(.0,-.09,X[...,2]); a=in_layers_of(lambda H:((lambda q:q[1:])(cuts.his_part(H,lambda X:.22+.78*st(.044,.092,low(X)),lambda P,r:nape(H)(P,r)&(low(P)>.028+.005*r),lambda X:low(X)>.040)),{}))(H)[0]; cp=cuts.scalp(H,cuts.side_flow); cp['F']=cp['F'][(low(cp['V'])>.036)[cp['F']].all(1)]; a=[cp]+a
    return [close_cut(H,lambda X:(low(X)>np.where(X[:,2]>-.012,.042,.016+.016*st(-.055,-.025,X[:,2])))&(low(X)<.056))]+a,dict(part=[.034,.034],paint=lambda X:np.where(H.line(X)>0,18.-32.*st(-.040,.062,low(X)),19.),trim=lambda V:low(V)>.010,close=1,fine=1)
# ---------------------------------------------------------------- curls
def ringlets(H,C,r,pitch,w,seed=0,per=7.,most=52,shrink=.42,stray=.0075,start=.014,mix=.40,copies=((1.,0.,1.,(1,2),1.),(.90,.55,.85,(2,2,3),.86),(1.12,-.50,.70,(3,3,4),1.)),v=(0.,.74)):
    """curls: each is a handful of thin bands of hair winding round the same line, one a little before and one a little after the next, so that a curl is seen to be made of hairs. C: the lines, r: how far they wind, pitch: how long one turn is"""
    from curl import off_middle
    rng=np.random.default_rng(seed); n=len(C); r,pitch,w=[np.asarray(a)*np.ones(n) for a in(r,pitch,w)]; f=lambda a,b:rng.uniform(a,b,n)[:,None]; s=arc(C); T=nrm(np.gradient(C,axis=1)); N=nrm(flat(H.hull(C),T)); B=np.cross(T,N)
    if stray: e=stray*st(.01,.06,s); C=C+B*(e*f(.4,1.5)*np.sin(2*np.pi*s/f(.055,.120)+f(0,6.28)))[...,None]+N*(e*.6*f(.2,1.)*(1+np.sin(2*np.pi*s/f(.05,.10)+f(0,6.28))))[...,None]; s=arc(C); T=nrm(np.gradient(C,axis=1)); N=nrm(flat(H.hull(C),T)); B=np.cross(T,N)
    sg=np.where(rng.random(n)<.5,1.,-1.); a0=2*np.pi*s/pitch[:,None]*(1+.10*np.sin(s*60+f(0,6)))+f(0,6.28); e0=r[:,None]*st(0,start,s)*(1-shrink*st(.5,1.,s/np.maximum(s[:,-1:],1e-6))); L=s[:,-1]; q=np.clip(np.ceil(L/pitch*per/4)*4,8,most).astype(int); ms=[]
    for ci,(k,lag,wk,sp,cr) in enumerate(copies):
        a=a0+lag*(1+.5*rng.normal(0,1,n))[:,None]; O=N*np.cos(a)[...,None]+B*(sg[:,None]*np.sin(a))[...,None]; P=C+O*(e0*k*f(.9,1.1))[...,None]; P=P if not ci else cut(P,s<=(L*(1-rng.uniform(0,.22,n)))[:,None])
        for g in np.unique(q):
            i=np.where(q==g)[0]; oo=off_middle(C[i]); c=cards(H,P[i],(w*wk*rng.uniform(.8,1.2,n))[i],rng.choice(sp,len(i)),seg=int(g),cols=1,root=.75,tip=.24,bow=.12,rnd=.35,out=lambda Q,oo=oo:oo(Q),seed=seed*9+ci*50+int(g),even=.3,twist=.15,loose=np.clip(L[i]/.12,.2,1)*.8,v=v); hn=H.hull(c['V']); c['N']=nrm(c['N']*(1-mix)+hn*mix); c['crest']=np.full(len(c['V']),cr); ms.append(c)
    return ms
def her_curls(H):
    import cuts; p=(.018,.010); pl=part_line(H,*p); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.25,split=-9,fwd=0.); ms=[]
    for li,(gap,h,w,L0,rr) in enumerate(((.0225,.012,.0170,.165,.0070),(.0170,.024,.0150,.235,.0092),(.0160,.036,.0130,.225,.0088))):
        R=H.roots(gap,30+li,lo=.001); a=np.r_[np.arange(6,70,10.)+li*3,-np.arange(6,70,10.)-li*3]; e=H.edge(a); e[:,1]+=.002; R=np.r_[R,H.on(e-C0)] if li<2 else R; rng=np.random.default_rng(30+li); n=len(R); dp=np.linalg.norm(seg_away(R,pl[0],pl[-1])[0],axis=1); N=H.skull_n(R-C0); wob=rng.normal(0,.13,(n,3)); fr0=st(.030,.0,edge_dist(H,R))*st(80,50,H.az(R)); D=nrm(flat(f(R,0,None),N))+N*(1.0-.70*fr0)[:,None]+wob; low=st(.05,-.02,R[:,1]); fr=st(.045,.075,R[:,2]); L=(L0-.06*low-.045*fr)*rng.uniform(.80,1.08,n); hh=h*(1-.50*low)*rng.uniform(.85,1.12,n)*(1-.45*fr0)*(.55+.45*st(.0,.055,dp))
        P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.030))+.004,lambda X,s,d:f(X,s,d)+wob*.8+.22*nrm((X-[0,0,-.03])*[1,0,1])*st(.0,.08,s)[:,None]*st(-.10,.02,X[:,1])[:,None],M=150,turn=.034,cling=.35,hug=.0); ms+=ringlets(H,P,rr*rng.uniform(.60,1.30,n),rng.uniform(.038,.072,n),w*rng.uniform(.75,1.25,n),seed=30+li,per=8.4,most=44 if li else 28,copies=((1.,0.,1.,(0,1),.72),) if li==0 else ((1.,0.,1.,(1,2),1.),(.90,.65,.8,(2,3),.88)))
    rng=np.random.default_rng(39); a=np.r_[np.arange(3,74,4.6),-np.arange(3,74,4.6)]+rng.uniform(-1,1,32); e=H.edge(a); e[:,1]+=rng.uniform(.0008,.0050,32); R=H.on(e-C0); N=H.skull_n(R-C0); n=32; wob=rng.normal(0,.30,(n,3)); hh=rng.uniform(.006,.013,n); P=grow(H,R,nrm(flat(f(R,0,None),N))+N*.45+wob*.6,rng.uniform(.050,.115,n),lambda s,X:hh*(1-np.exp(-s/.018))+.002,lambda X,s,d:f(X,s,d)+wob,M=90,turn=.022,cling=.45,hug=.0); ms+=ringlets(H,P,rng.uniform(.0040,.0068,n),rng.uniform(.026,.042,n),rng.uniform(.0070,.0105,n),seed=39,per=8.,most=32,stray=.004,start=.006,copies=((1.,0.,1.,(1,2,3),1.),))   # (small ones along the hairline)
    u=in_layers_of(lambda H:(cuts.drop(H,p,.070,k=0,uneven=.03,volume=1.2,layers=dict(under=(.0260,.0080,.036,(5,),1,.0)),part_at=1e9,shoulders=False,seg=18,seed=7)[0],{}),2)(H)[0]
    for m in u: m['crest']=m['crest']*.6
    base=cuts.crown(H,pl,cuts.capflow(f)); base['crest']=np.full(len(base['V']),.5); return [base]+u+ms+[babies(H,lambda X:f(X,0,None),gap=.0060,length=(.012,.022),w=.0090,lo=-.0010,hi=.0045,seg=3,h=.0016,lift=.12,where=lambda X:(H.az(X)<95)&(np.abs(X[:,0]-.018)>.006),seed=44)],dict(fine=1)
def springs(H,out,r=.0036,pitch=.0105,w=.0050,L=.026,gap=.0082,seed=0,heart=.80,layers=((.62,.62,1.),(.80,1.,1.),(.86,1.,1.9)),K=60):
    """very curly hair: a dark body, and all over it small springs of thin bands of hair (ringlets) that grow out and lean every way, so that they are seen from the side as well as from above and the outline is soft. layers: how far out they begin, how light, how far apart"""
    from curl import ball,grain
    ms=[grain(H,ball(H,out,heart,K=K),K=K,seed=seed)]
    for li,(k,cr,gk) in enumerate(layers):
        rng=np.random.default_rng(seed*7+li+3); R=H.roots(lambda X,g=gap*gk:g*(.74+.26*st(.004,.030,edge_dist(H,X))),seed*7+li,lo=.0004)
        if li<2: a=np.arange(-178,180,4.4)+rng.uniform(-1.5,1.5,82); e=H.edge(a); e[:,1]+=rng.uniform(.0002,.0040,len(a)); R=np.r_[R,H.on(e-C0)]
        R=R[np.where(R[:,2]<EAR[H.who][1],ear_r(H,R,.0010)[0],ear_r(H,R,.0065)[0])>1]; n=len(R); d=np.maximum(edge_dist(H,R),0); N=H.skull_n(R-C0); o=out(R,d)*st(.95,1.25,ear_r(H,R)[0]); q=st(.0,.020,d); big=(.52+.48*q)*rng.uniform(.8,1.2,n); s=np.linspace(0,1,40)[None]; le=L*big*(1.25 if li==2 else 1.); t=nrm(flat(rng.normal(0,1,(n,3)),N)); up=(o*(1-k)+.004*q)[:,None]*s; C=R[:,None]+N[:,None]*((o*k)[:,None]*st(0,.10,s)+up+.0012)[...,None]+t[:,None]*((le*.62)[:,None]*s)[...,None]-np.array([0,1.,0])*((.004*q)[:,None]*s*s)[...,None]
        C=cut(C,(H.line(C)>-.011)|(C[...,2]>.0))
        ms+=ringlets(H,C,r*big,pitch*rng.uniform(.85,1.25,n)*(.7+.3*big),w*big*rng.uniform(.8,1.2,n),seed=seed+61+li,per=7.,most=16,stray=0,start=.002,shrink=.15,mix=.50,v=(0.,.72),copies=((1.,0.,1.,(1,2,2) if li<2 else (3,3,4),cr),))
    return ms
def her_afro(H): import cuts; g=cuts.globe((0,.052,-.030),(.132,.124,.132)); return springs(H,lambda X,d:g(H,X,d,.034),r=.0044,pitch=.0125,w=.0060,L=.030,gap=.0092,seed=2),dict(fine=1)
def him_afro(H): import cuts; g=cuts.globe((0,.058,-.034),(.106,.106,.116)); return springs(H,lambda X,d:g(H,X,d,.020),L=.022,gap=.0080,seed=3),dict(fine=1)
def him_curly(H):
    import cuts; from curl import ball; o=lambda X,d:(.0040+.0150*st(.045,.105,X[...,1])+.003*st(.02,.05,X[...,2]))*np.sqrt(np.clip(d/.016,0,1)); b=ball(H,o,.62); ms=[b]
    def f(X): t,fr,sd=cuts.zones(X); T=np.stack([X[:,0]*6.,-.25+0*t,.9*fr-.6*(1-fr)],1); return T*t[:,None]+cuts.side_flow(X)*sd[:,None]
    for li,(gap,L0,hk,cr) in enumerate(((.0125,.030,.55,.72),(.0112,.037,1.,1.),(.0165,.042,1.12,1.))):
        R=H.roots(gap,50+li,lo=.001); rng=np.random.default_rng(50+li); a=np.arange(-88,88,5.5)+li*2.7; e=H.edge(a); e[:,1]+=rng.uniform(.0006,.004,len(a)); R=np.r_[R,H.on(e-C0)] if li<2 else R; R=R[ear_r(H,R,.004)[0]>1]; n=len(R); k=.58+.42*st(.040,.095,R[:,1]); N=H.skull_n(R-C0); wob=rng.normal(0,.55,(n,3)); L=L0*k*rng.uniform(.75,1.25,n); hh=(o(R,np.maximum(edge_dist(H,R),0))*1.05+.0055*k)*hk*rng.uniform(.80,1.2,n)+.0020; D=nrm(flat(f(R)+wob,N))+N*1.0*st(-.002,.012,edge_dist(H,R))[:,None]
        P=grow(H,R,D,L,lambda s,X:hh*st(0,.45,s/L)+.001,lambda X,s,d:f(X)+wob,M=60,turn=.010,cling=.6,smooth=1.,free=(-.05,-.03),hug=.2); P=off_ear(H,P,.003); P=cut(P,(H.line(P)>-.008)&(H.skin(P.reshape(-1,3))[0].reshape(P.shape[:2])>-.005)); L=arc(P)[:,-1]; m=L>.008; P,k,n=P[m],k[m],m.sum()
        ms+=ringlets(H,P,.0062*(.62+.38*k)*rng.uniform(.75,1.25,n),.0240*(.75+.25*k)*rng.uniform(.85,1.3,n),.0088*(.70+.30*k)*rng.uniform(.8,1.2,n),seed=50+li,per=8.5,most=20,stray=.002,start=.004,shrink=.25,v=(0.,.80),copies=((1.,0.,1.,(1,2),cr),(.88,.7,.8,(2,3),cr*.9)) if li==1 else ((1.,0.,1.,(1,2,3),cr),))
    return ms+[babies(H,f,gap=.0052,length=(.008,.016),w=.0090,lo=-.0020,hi=.0045,seg=3,h=.0022,lift=.35,where=lambda X:(H.az(X)<95)|(X[:,1]<.0),seed=47)],dict(fine=1)
# ---------------------------------------------------------------- his, let down
def him_shoulder(H): return let_down_fine(H,(.010,.006),.135,seed=31,volume=1.02,uneven=.050,k=28,pull=(.08,.40),span=(-.04,.10),shoulders=False,cutlow=False,sweep=.50,wave=W_(.0070,.145,(-.10,.02)))
def him_waves(H): return let_down_fine(H,(.016,.008),.150,seed=35,volume=1.25,uneven=.045,k=30,pull=(.10,.44),span=(-.04,.10),shoulders=False,cutlow=False,sweep=.50,wave=W_(.0110,.108,(-.13,-.02)))
def box(H):
    """box braids as they were (cuts.py), with thin hairs for the ends of them and no skin to be seen low on the back of the head"""
    import cuts; ms,o=in_layers_of(cuts.her_braids)(H); b=cuts.crown(H,flow=lambda X:np.broadcast_to(np.array([0,-1.,-.1]),X.shape)); ok=(b['V'][:,1]<.030)&(b['V'][:,2]<-.030); b['F']=b['F'][ok[b['F']].all(1)]; b['crest']=np.full(len(b['V']),.45); return [b]+ms,o
def table():
    import cuts
    T={'her-'+k:globals()['her_'+k] for k in 'loose wavy straight flowing fringe curtain seraphina softwaves glossy medium lob bob blunt valeria sophie combedwaves halfup curls afro'.split()}; T.update({'him-'+k:globals()['him_'+k] for k in('shoulder','waves','longback','fade','curly','afro')})
    for k in 'ponytail bun topknot braid sleek crownbraid sidebraids'.split():
        T['her-'+k]=(lambda k:lambda H:(lambda r:(r[0]+edge_hairs(H),r[1]))(in_layers_of(cuts.HERS[k])(H)))(k)
    T['her-pixie']=in_layers_of(cuts.her_pixie,trim=lambda V:(V[:,2]>-.03)|(V[:,1]>-.043))
    for k in 'short swept crop slicked tousled undercut buzz'.split(): T['him-'+k]=in_layers_of(cuts.HIS[k],4)
    T['her-braids']=box; T['him-tied']=in_layers_of(cuts.him_tied); return T
