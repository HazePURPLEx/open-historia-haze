"""Hair of many thin layers: each layer is a flat piece no wider than a finger with some hundred single hairs painted on it (fine_strands.py), and hundreds of them lie over one another,
so that what is seen are hairs and not locks. Every layer is let grow from the scalp and fall by itself (hair.py: grow), then neighbours are drawn a little together and wave together."""
from best import *
def over(X): sg=np.sign(X[:,0]); return np.stack([sg*.85,-.62+0*sg,.10+0*sg],1)

def fall(H,p,z1=-.045,sweep=.20,split=(98.,108.),ahead=.064,behind=-.098,lane=(.052,.104,.108),lift=0.):
    """where hair let down from the parting p is drawn to: over the head to its side, then down; in front of the shoulder or behind it, by where it grows (`split`, degrees round from the front; between the two it goes over evenly)"""
    pl=part_line(H,*p,z1=z1); A,B=pl[0],pl[-1]; A2=A+(A-B)*.6
    def at(R):
        a=H.az(R); back=st(*split,a); sg=np.sign(R[:,0]-np.interp(R[:,2],[B[2],A[2]],[B[0],A[0]])+1e-9); q=np.random.default_rng(len(R)).normal(0,1,len(R)).clip(-2,2); fr=np.clip(a/split[0],0,1); zt=(ahead-.020*fr**2+.004*q)*(1-back)+behind*back; xt=(lane[0]+(lane[1]-lane[0])*fr**1.5+.004*q)*(1-back)+(lane[2]*np.clip((181-a)/(181-split[1]),0,1)**.85+.004*q)*back; f0=fall_field(H,A2,B,sweep=sweep,split=-9,fwd=0.)
        def f(X,s,d):
            o=f0(X,s,d); y=X[:,1]; k=st(.055,-.030,y)*(1-st(-.16,-.24,y)*.6); o[:,2]+=k*np.clip((zt-X[:,2])/.045,-1,1)*1.0; n=st(.01,-.090,y); x=np.abs(X[:,0]); o[:,0]-=n*np.sign(X[:,0])*np.clip((x-xt)/.040,-.7,1)*.90; return o
        return f,sg,back
    return pl,A,B,at

def in_layers(hh,rise):
    """how high a layer lies: by its place among the others, and on the shoulders and the back in the same order, so that none comes through the one over it"""
    def h(s,X): k=st(-.075,-.14,X[:,1]); return hh*(1-np.exp(-s/rise))+.0008+k*.0040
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
    T=nrm(gaussian_filter1d(np.gradient(P,axis=1),3,axis=1,mode='nearest')); N=H.hull(P); N=nrm(flat(N,T)); B=np.cross(T,N); e=st(*start,U)*(aa[l]*by)[:,None]*(1+(grow_-1)*st(.05,.35,U)); a=2*np.pi*U/al[l][:,None]*(1+.10*st(.05,.35,U))+ph[l][:,None]+rng.normal(0,roll*.45,n)[:,None]
    sg=np.where(c[l][:,0]>0,1.,-1.)[:,None]; return P+B*(e*np.sin(a)*sg)[...,None]+N*(e*lift*(np.cos(a)+.45))[...,None]

def smooth_n(H,Q,k=.55):
    """which way hair faces: with the whole head of hair, not each layer for itself"""
    return level(H,Q)

def ribbon(H,P,w,col,seg,seed,tip=.55,root=.70,bow=.10,rnd=.22,loose=1.,cols=1,twist=.10,v=(0.,1.),face=1.,crest=1.,even=1.6,late=.75):
    n=len(P); m=cards(H,P,w,col,seg=seg,cols=cols,root=root,tip=tip,bow=bow,rnd=rnd,seed=seed,loose=loose,twist=twist,even=even,late=late,v=v,out=lambda Q:smooth_n(H,Q),wrap=side_wrap(H,face),spread=.10); m['crest']=np.full(len(m['V']),crest); return m

# layers: how far apart they grow (metres), how high they lie, how wide, which pictures, how many pieces long, how light at most
LET=(('low',.0195,.0035,.0200,(0,0,1),17,.62),('mid',.0145,.0090,.0150,(0,1,1),30,.86),('top',.0122,.0150,.0125,(1,1,2),35,1.),('last',.0140,.0175,.0105,(2,2,3),35,1.))
def let_fall(H,p,L,seed=0,volume=1.,rise=.045,layers=LET,k=30,pull=(.10,.45),span=(.0,.34),wave=None,uneven=.10,reach=dict(low=1.,mid=.125,top=.080,last=.070),frame=5,fly=30,**fk):
    pl,A,B,at=fall(H,p,**fk); it=[]; bks=[]; azs=[]
    for li,(name,gap,h,w,cs,seg,cr) in enumerate(layers):
        rng=np.random.default_rng(seed*31+li); R=H.roots(gap,seed*31+li,lo=.0008); R=R[np.abs(seg_away(R,A,B)[0]).max(1)>.0016]
        kk=int(20 if name!='low' else 9); t=(np.linspace(.0,1.,kk)+rng.uniform(-.4,.4,kk)/kk).clip(0,1)*(len(pl)-1); q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1)   # (thick along the parting)
        for sg in(1,-1): R=np.r_[R,H.on(q+np.stack([sg*rng.uniform(.0008,.0030,kk),0*t,0*t],1)-C0)]
        if name in('mid','top'): a=rng.uniform(8,70,16); hl=H.edge(np.r_[a,-a]); hl[:,1]+=rng.uniform(.0006,.0040,32); R=np.r_[R,H.on(hl-C0)]
        if name!='low': w_=rng.uniform(-2.4,2.4,16); b_=nrm(B-C0); u_=nrm(np.cross([1.,0,0],b_)); v_=np.cross(b_,u_); R=np.r_[R,H.on(b_+(np.sin(w_)[:,None]*np.array([1.,0,0])-np.cos(w_)[:,None]*np.array([0,.3,1.]))*rng.uniform(.01,.10,16)[:,None])]
        R=R[ear_r(H,R,.002)[0]>1]; dp=np.linalg.norm(seg_away(R,A,B)[0],axis=1); m=dp<reach[name]*rng.uniform(.75,1.1,len(R)); R,dp=R[m],dp[m]; n=len(R); f,sg,back=at(R)
        N=H.skull_n(R-C0); D=nrm(flat(f(R+N*.001,0,None),N))+N*((.34 if name in('low','mid') else .24)*rng.uniform(.6,1.2,n))[:,None]; hh=volume*(h*rng.uniform(.80,1.2,n)*(1-.70*st(.02,.13,dp))*(.50+.50*st(0,.045,np.linalg.norm(R-A,axis=1)))*(.62+.38*st(0,.05,np.linalg.norm(R-B,axis=1))))+.0010
        P=grow(H,R,D,.30+L+.05,in_layers(hh,rise),f,M=100,turn=.032); s=arc(P); y=P[...,1]; j=np.where((y<.0).any(1),(y<.0).argmax(1),y.shape[1]-1); s0=s[np.arange(n),j]; it.append((name,P,s0,w,cs,seg,cr,n)); bks.append(back); azs.append(H.az(R))
    P=np.concatenate([i[1] for i in it]); bk=np.concatenate(bks); print('layers',[i[-1] for i in it]); s0=np.concatenate([i[2] for i in it]); dp_=np.concatenate([np.full(i[-1],dict(low=.35,mid=.8).get(i[0],1.)) for i in it]); P,l,U=together(H,P,s0,k,seed,pull,span,by=dp_)
    if wave: P=waves(H,P,l,U,seed=seed+5,by=.45+.55*(dp_-.35)/.65,**wave)
    rng=np.random.default_rng(seed+77); own=rng.uniform(0,1,k); less=uneven*(.55*own[l]+.9*rng.random(len(P))**1.4); lw=np.concatenate([np.full(i[-1],float(i[0]=='low')) for i in it]); az_=np.concatenate(azs); less=np.where((lw>0)&(az_<118),np.maximum(less,L-.075+.02*rng.random(len(P))),less); P=cut(P,U<=(L-less)[:,None]); ms=[]; b=0
    for li,(name,_,_,w,cs,seg,cr,n) in enumerate(it):
        Q=P[b:b+n]; b+=n; r=np.random.default_rng(seed*31+li+500); ms.append(ribbon(H,Q,w*r.uniform(.75,1.25,n),r.choice(cs,n),seg,seed*7+li,crest=cr,cols=1,twist=.0 if name=='low' else .09,even=3.2))
    if fly:   # single hairs that have come loose
        r=np.random.default_rng(seed+900); ok=np.where((np.arange(len(P))>=len(P)-it[-1][-1]-it[-2][-1])&((bk<.05)|(bk>.95))&(np.concatenate(azs)>45))[0]; i=r.choice(ok,fly,replace=False); Q=P[i].copy(); s=arc(Q); T=nrm(np.gradient(Q,axis=1)); N=H.hull(Q); S=np.cross(T,N); q=st(.02,.20,s); Q=Q+N*((r.uniform(.001,.0045,fly))[:,None]*q)[...,None]+S*((r.normal(0,.007,fly))[:,None]*q*np.sin(s*r.uniform(8,20,fly)[:,None]+r.uniform(0,6,fly)[:,None]))[...,None]; ms.append(ribbon(H,Q,.0095*r.uniform(.7,1.3,fly),np.full(fly,4),26,seed+901,cols=1,twist=.4))
    if frame:   # and a few thin ones that fall nearer to the face, so that the hair beside it has no one edge
        r=np.random.default_rng(seed+950); t=np.tile(np.linspace(.0,.22,frame),2)*(len(pl)-1); sg=np.r_[np.ones(frame),-np.ones(frame)]; q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1); a=r.uniform(12,58,2*frame); R=H.on(q+np.stack([sg*.0016,0*t,0*t],1)-C0); E=H.edge(sg*a); E[:,1]+=.0022; R=np.r_[R,H.on(E-C0)]; n=len(R); kf=dict(fk); kf.update(sweep=.02,lane=(.062,.080,.108)); f,_,_=fall(H,p,**kf)[3](R); N=H.skull_n(R-C0); D=nrm(flat(f(R+N*.001,0,None),N))+N*.20
        hh=volume*np.r_[np.full(2*frame,.0135),np.full(2*frame,.0060)]*r.uniform(.8,1.25,n); G=grow(H,R,D,r.uniform(.14,.25,n)*np.r_[np.ones(2*frame),.8*np.ones(2*frame)],lambda s,X:hh*(1-np.exp(-s/rise))+.0010,f,M=80,turn=.034); U_=arc(G); 
        if wave: G=waves(H,G,np.arange(n),U_-.12,wave['amp']*.75,wave['long']*.9,(-.02,.08),seed+951)
        ms.append(ribbon(H,G,.0085*r.uniform(.7,1.3,n),r.choice((3,3,2,4),n),26,seed+952,cols=1,twist=.25,even=3.))
    return ms,pl,at

def flow_of(at):
    def f(X): X=X.reshape(-1,3); return at(X)[0](X,0,None)
    return f
def let_down_fine(H,p,L,short=dict(n=520,reach=.0022,long=(.012,.026)),**k):
    ms,pl,at=let_fall(H,p,L,**k); f=flow_of(at); base=cap(H,(pl[0],pl[-1]),K=54,rows=14,thick=.0012,flow=lambda X:f(X).reshape(X.shape),dmin=.0); base['crest']=np.full(len(base['V']),.55)
    sd=lambda X:np.sign(X[:,0]-p[0])[:,None]; aside=lambda X:nrm(sd(X)*[.80,0,0]+np.stack([0*X[:,0],-.10-.9*st(35,70,H.az(X)),-.30+0*X[:,0]],1)); ed=down(H,aside,k.get('seed',0)+3,wide=80,fine=.60,**short); bb=babies(H,aside,gap=.0066,length=(.018,.034),w=.0090,lo=-.0010,hi=.0050,seg=3,h=.0018,lift=.10,where=lambda X:H.az(X)<82,seed=k.get('seed',0)+41); return [base]+ms+[ed,bb],dict(part=list(p),fine=1)
def her_loose(H): return let_down_fine(H,(-.026,-.012),.355,seed=14,volume=1.25,wave=dict(amp=.0125,long=.165,start=(-.07,.06),lift=.8,grow_=1.25))
FINE={'her-loose':her_loose}
