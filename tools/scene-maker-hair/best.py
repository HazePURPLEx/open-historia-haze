"""The hair of the three made ready for him (names.js: `unsaid`), laid by hand: one sheet a side, every lock beside the next from the temple round to the parting and back to the crown,
so that none crosses another. Each lock is solid and tapers to a point; between them it is dark; a few fine ones lie loose on top."""
from styles import *
import hair as _h
from scipy.ndimage import distance_transform_edt as _edt
SOFT=([0,6,12,18,25,32,38,44,50,56,61,66,71,76,81,85,89,94,107,113,119,128,142,160,180],[.0850,.0860,.0851,.0853,.0828,.0814,.0772,.0738,.0680,.0630,.0564,.0508,.0436,.0372,.0300,.0266,.0268,.0340,.0530,.0540,.0350,.0100,-.010,-.026,-.034])   # lower than it was and a little uneven, as a hairline is, with the least of a point in the middle; it runs softly into the temple
def solid_of(H):
    """how far outside her head, neck and shoulders a point is, with nothing hollow in it"""
    if hasattr(H,'_so'): return H._so
    P=H.P; h=.003; o=np.array([-.33,-.42,-.17]); n=(221,190,110); i=np.round((P-o)/h).astype(int); ok=((i>=0)&(i<n)).all(1); i=i[ok]; lo=np.full(n[:2],999); hi=np.full(n[:2],-1); np.minimum.at(lo,(i[:,0],i[:,1]),i[:,2]); np.maximum.at(hi,(i[:,0],i[:,1]),i[:,2]); z=np.arange(n[2])[None,None]; S=(z>=lo[...,None])&(z<=hi[...,None]); D=(_edt(~S)-_edt(S))*h; D=gaussian_filter(D.astype(np.float32),1.6); H._so=(o,h,D,[np.gradient(D,h,axis=k) for k in range(3)]); return H._so
def outside(H,X):
    o,h,D,g=solid_of(H); c=((X-o)/h).reshape(-1,3).T; f=lambda A:map_coordinates(A,c,order=1,mode='nearest').reshape(X.shape[:-1]); return f(D),nrm(np.stack([f(a) for a in g],-1))
def faces(H):
    """how far forward and how far back her body reaches, seen from the front"""
    if hasattr(H,'_fb'): return H._fb
    o,h,D,_=solid_of(H); S=D<0; z=o[2]+h*np.arange(S.shape[2]); a=np.where(S,z,-9).max(2); b=np.where(S,z,9).min(2); a=np.where(a<-1,-.03,a); b=np.where(b>1,-.03,b); H._fb=(o,h,gaussian_filter(a,2.5),gaussian_filter(b,2.5)); return H._fb
def reach(H,X,front=True):
    o,h,a,b=faces(H); c=((X[...,:2]-o[:2])/h).reshape(-1,2).T; return map_coordinates(a if front else b,c,order=1,mode='nearest').reshape(X.shape[:-1])
def even(P,M):
    s=arc(P); t=np.linspace(0,1,M); return np.stack([np.stack([np.interp(t*s[i,-1],s[i],P[i,:,c]) for c in range(3)],1) for i in range(len(P))])
def lay(H,P,want,rounds=14,sm=1.6):
    """whatever is in her is moved out, and the lock evened out again"""
    for r in range(rounds):
        q,g=outside(H,P); P=P+g*np.maximum(want-q,0)[...,None]
        if r<rounds-3: Q=gaussian_filter1d(P,sm,axis=1,mode='nearest'); Q[:,:3]=P[:,:3]; Q[:,-2:]=P[:,-2:]; P=Q
    return P
def root_line(H,sg,part,z1,a_low,back=.030):
    """where one side grows from: up the hairline from the temple to the parting, along it to the crown, and on a little down the back"""
    pl=part_line(H,*part,z1=z1); a1=np.degrees(np.arctan2(pl[0,0],pl[0,2]+.012)); a=np.linspace(sg*a_low,a1+sg*.6,60); e=H.edge(a); e[:,1]+=.0012; e=H.on(e-C0); q=pl+np.array([sg*.0012,0,0]); q=H.on(q-C0); t=np.linspace(0,1,16)[1:,None]; d0,d1=nrm(q[-1]-C0),nrm(np.array([0,.055,-.12])); b=H.on(nrm(d0*(1-t*back/.06)+d1*(t*back/.06))); X=np.concatenate([e[:-1],q[np.linalg.norm(q-e[-1],axis=1)>.004],b]); return X
def part_roots(H,sg,part,z1,back=.045,front=.0):
    """where one side grows from when nothing is combed off the forehead: along the parting from the hairline to the crown, and on down the back. All of it falls to its side, the first of it over the hairline"""
    pl=part_line(H,*part,z1=z1,front=.0708); q=pl+np.array([sg*.0010,0,0]); q=H.on(q-C0); t=np.linspace(0,1,16)[1:,None]; d0,d1=nrm(q[-1]-C0),nrm(np.array([0,.055,-.12])); b=H.on(nrm(d0*(1-t*back/.06)+d1*(t*back/.06))); return np.concatenate([q,b])
def back_line(H,sg,a_low):
    a=np.linspace(sg*a_low,sg*.6,90); e=H.edge(a); e[:,1]+=.0012; return H.on(e-C0)
def side(H,sg,c,u,seed):
    """the paths of one side for the numbers u (0 at the temple, 1 at the back)"""
    R=c['roots'][sg]; s=arc(R[None])[0]; s=s/s[-1]; f=lambda t:np.stack([np.interp(t,s,R[:,k]) for k in range(3)],-1); n=len(u); r=f(u); d0=nrm(r-C0)
    az=np.radians(np.interp(u,*c['round'])); ye=c.get('ear',.012); d1=np.stack([sg*np.sin(az)*.078,np.full(n,ye-C0[1]),np.cos(az)*.085-.012-C0[2]],1); d1=nrm(d1)
    w=np.arccos(np.clip((d0*d1).sum(1),-1,.9999)); t=np.linspace(0,1,40); D=np.stack([(np.sin((1-k)*w)[:,None]*d0+np.sin(k*w)[:,None]*d1)/np.sin(w)[:,None] for k in t],1)
    D=nrm(D+np.array([0,1.,0])*(c['arch']*np.interp(u,*c['arched']))[:,None,None]*(np.sin(np.pi*t)**1.0)[None,:,None]+np.array([0,.42,-1.])*(c['back']*np.interp(u,*c['backs']))[:,None,None]*(np.sin(np.pi*t)*(1-t)**1.3*2.2)[None,:,None])   # (what grows over the forehead goes back first and then falls aside)
    X=H.on(D); sX=arc(X); vol=np.interp(u,*c['volume']); X=X+H.skull_n(X-C0)*(vol[:,None]*(1-np.exp(-sX/(c['rise']*np.interp(u,*c['slow'])[:,None])))+.0008)[...,None]
    # and from the ear down it hangs: how wide and how far forward at each height
    y=np.linspace(ye,c['low']-.02,60)[1:]; E=X[:,-1]; k=(ye-y); fw=np.interp(u,*c['before']); ex=np.abs(E[:,0:1])   # (1 before the shoulder, 0 behind it)
    wide=np.interp(-y,*c['wide'])[None]-.085; f0=np.clip(u/c['before'][0][1],0,1)[:,None]; xf=ex+wide*st(-.05,.40,f0)+(np.interp(f0,*c['lies'])-ex)*st(c['turns'][0],c['turns'][1],k)[None]   # (before the shoulder it turns to lie flat: the first of it near the neck, the last at the shoulder)
    xb=(ex+wide*st(.0,.05,ex)); xb=xb if 'close' not in c else xb+(np.minimum(xb,c['close']*np.clip(xb/.115,0,1))-xb)*st(.02,.11,k)[None]; zf=E[:,2:3]+c['fwd']*st(.02,.12,k)[None]*(1-.55*f0); zf=zf if 'ahead' not in c else zf+np.maximum(c['ahead']+.018*(1-f0)-zf,0)*st(-.03,.075,k)[None]; zb=E[:,2:3]*(1-st(.02,.15,k))[None]+np.minimum(E[:,2:3],-.078)*st(.02,.15,k)[None]-.010*st(.05,.2,k)[None]; xf=xf*fw[:,None]+xb*(1-fw[:,None])
    Y=np.broadcast_to(y,xf.shape); Q=np.stack([xf,Y,xf],-1); on=st(-.100,-.150,Y); zf=zf*(1-on)+np.maximum(zf,reach(H,Q)+c.get('over',.008))*on; zf=np.maximum.accumulate(zf,1)*on+zf*(1-on) if c.get('hang') else zf; zb=zb*(1-on)+np.minimum(zb,reach(H,Q,False)-c.get('over',.008))*on
    x=sg*xf; z=zf*fw[:,None]+zb*(1-fw[:,None]); P=np.concatenate([X,np.stack([x,np.broadcast_to(y,x.shape),z],-1)],1); P=gaussian_filter1d(P,3.0,axis=1,mode='nearest'); P[:,0]=X[:,0]; P=even(P,120); return P
def solid(P,N,W,th,strip,rng,seg,v,gap=.30,arch=None,tilt=0.,loose=1.,crest=1.,tip=.02,even_=1.0,v_len=.30,root=None,full=.55):
    """solid locks along P (n, M, 3), facing N, as wide as W (n, M): round on top, thin where they begin, drawn out to a point"""
    A=np.radians([196.,140.,90.,40.,-16.]) if arch is None else arch; n,M=P.shape[:2]; t=np.linspace(0,1,seg+1)**even_; i=t*(M-1); a=np.minimum(i.astype(int),M-2); b=(i-a)[None,:,None]; g=lambda X:X[:,a]*(1-b)+X[:,a+1]*b; Q=g(P); nn=g(N); w=g(W[...,None])[...,0]; T=nrm(np.gradient(Q,axis=1)); nn=nrm(flat(nn,T)); si=np.cross(T,nn); q=np.asarray(tilt)*np.ones(n); c,s=np.cos(q)[:,None,None],np.sin(q)[:,None,None]; si,face=si*c+nn*s,nn*c-si*s
    end=1-(1-tip)*np.clip((t-full)/(1-full),0,1)**1.7; w=w*end[None]*(1 if root is None else np.asarray(root)[:,None]+(1-np.asarray(root)[:,None])*st(0,.028,arc(Q))); D=w*.5*th*(.12+.88*st(0,.10,t))[None]; k=len(A); L=arc(Q); Vv,Nn,Uv,Cr=[],[],[],[]; strip=np.asarray(strip)*np.ones(n); half=rng.random(n)<.5; v0=v+rng.uniform(0,.12,n); vv=v0[:,None]+L*(.60-v0[:,None])/np.maximum(L[:,-1:],v_len)
    for j in range(k):
        x,z=np.cos(A[j]),np.sin(A[j]); Vv.append(Q-si*(w*.5*x)[...,None]+face*(D*z)[...,None]); m=nrm(-si*(x*.62)+face*(max(z,0)+.42)); Nn.append(m); e=(j/(k-1)*2-1); e=np.where(half,e,-e); Uv.append(np.stack([(strip[:,None]+.5+e[:,None]*.40)/8*np.ones_like(w),vv],2)); Cr.append(crest*(lambda g_:g_+(np.maximum(g_,.80)-g_)*st(.014,.002,L))(gap+(1-gap)*max(0.,z)**.8*np.ones_like(w)))
    m=seg+1; f=lambda a:np.stack(a,2).reshape(n*m*k,-1); I=np.arange(n*m*k).reshape(n,m,k); F=[]
    for j in range(k-1): a,b,d,e=I[:,:-1,j],I[:,:-1,j+1],I[:,1:,j],I[:,1:,j+1]; F+=[np.stack([a,d,b],2),np.stack([b,d,e],2)]
    lo=np.ones((n,1))*loose*st(.2,1,t)[None]; return dict(V=f(Vv),N=f(Nn),T=np.repeat(T[:,:,None],k,2).reshape(-1,3),uv=f(Uv),F=np.stack(F,2).reshape(-1,3),loose=np.repeat(lo[:,:,None],k,2).ravel(),rand=np.repeat(rng.random(n),m*k),al=np.repeat(L[:,:,None],k,2).ravel(),crest=np.stack(Cr,2).ravel())
def sheet(H,sg,c,seed):
    rng=np.random.default_rng(seed); ms=[]; n=c['n']; fine=np.linspace(0,1,81); G=side(H,sg,c,fine,seed); M=G.shape[1]; ear=.0
    # what swings together: handfuls of a few locks, each with a turn and a length of its own
    g=[0]; 
    while g[-1]<n: g.append(g[-1]+int(rng.integers(c['hand'][0],c['hand'][1]+1)))
    grp=np.searchsorted(np.array(g),np.arange(n),side='right')-1; k=grp.max()+1; gp=rng.normal(0,c['wave'].get('jit',.35),k); ga=rng.uniform(.80,1.18,k); gl=rng.uniform(0,1,k); u=(np.arange(n)+.5)/n+rng.normal(0,.12/n,n); u=np.sort(np.clip(u,0,1)); gu=np.array([u[grp==i].mean() if (grp==i).any() else 0 for i in range(k)])
    at=lambda q:(lambda i,b:G[i]*(1-b)+G[i+1]*b)(np.minimum((q*80).astype(int),79),(q*80-np.minimum((q*80).astype(int),79))[...,None])   # q (n, M): the number at every point of the lock
    roam=np.random.default_rng(seed+7).normal(0,c['wave'].get('roam',0.),7) if c['wave'].get('roam') else None; big=np.random.default_rng(seed+8).uniform(.72,1.28,7)   # (each part of the head of hair waves in a way of its own, and runs smoothly into the next: locks beside each other never cross)
    E_=8 if c.get('falls') else 0; X_=np.concatenate([2*G[:1]-G[E_:0:-1],G]) if E_ else G; top_=80+E_   # (a little more of the same sheet in front of the first lock, for single strands)
    def paths(u,grp,sink,layer,wk=1.):
        m=len(u); layer=(layer*np.ones(m))[:,None]; t=np.arange(M); base=np.stack([np.interp(u,fine,G[:,j,1]) for j in t],1); below=np.maximum(ear-base,0); pull=c['pull']*st(-.02,.20,below); q=np.where(u[:,None]<0,u[:,None]*st(.03,.42,t/M)[None],np.clip(u[:,None]*(1-pull)+gu[grp][:,None]*pull,0,1)); q=q*80+E_; i=np.clip(q.astype(int),0,top_-1); b=(q-i)[...,None]; tt=np.broadcast_to(t,q.shape); P=X_[i,tt]*(1-b)+X_[i+1,tt]*b; T=nrm(np.gradient(P,axis=1)); du=X_[np.minimum(i+4,top_),tt]-X_[np.maximum(i-4,0),tt]; du=gaussian_filter1d(du,3,axis=1,mode='nearest'); N=np.cross(du,T)*1.; o=P-np.array([0,.04,-.025]); o[...,1]*=.4; N=nrm(N*np.sign(dot(N,o))); N=nrm(gaussian_filter1d(N,3,axis=1,mode='nearest')); sp=np.linalg.norm(flat(du,T),axis=-1)/(np.minimum(i+4,top_)-np.maximum(i-4,0))*80/n
        s=arc(P); w=c['wave']; y=P[...,1]; e=st(w['from'],w['from']-.09,y)*w['amp']*(np.interp(u,np.linspace(0,1,7),big)[:,None] if roam is not None else ga[grp][:,None])*wk*(.55+.45*st(0,.15,u))[:,None]; b=nrm(np.cross(T,N)); j0=(y>w['from']).sum(1).clip(0,M-1); s0=s[np.arange(m),j0]; ph=2*np.pi*(s-s0[:,None])/(w['long']*(1+.05*gp[grp]))[:,None]+gp[grp][:,None]+w.get('lean',1.6)*u[:,None]+w.get('ph',0.)+(sg>0)*1.1+(np.interp(u,np.linspace(0,1,7),roam)[:,None] if w.get('roam') else 0.)
        P=P+b*(sg*e*np.sin(ph))[...,None]+N*(e*w.get('lift',.7)*(np.cos(ph)*.8+.5))[...,None]+N*(layer*st(.0,.030,s)-sink*st(-.012,.012,s))[...,None]
        P=lay(H,P,np.maximum(.0012+.0030*st(.0,.05,s)+layer*st(.0,.03,s)-sink*.5,.0010)+.0030*st(.20,.0,u)[:,None]*st(.06,.03,P[...,1])+c.get('over',.008)*st(-.085,-.135,P[...,1])); return P,N,sp
    def end(P,N,sp,low): ok=P[...,1]>low[:,None]; return cut(P,ok),nrm(cut(N,ok)),cut(sp[...,None],ok)[...,0]
    def later(P,N,sp,by): f=lambda A:cut(A[:,::-1],arc(P)[:,::-1]>by[:,None])[:,::-1]; return f(P),nrm(f(N)),f(sp[...,None])[...,0]
    inn=lambda uu,d:d*st(c['edge'],c['edge']-.06,uu)
    on_=c.get('atop',(.485,.575)); top=lambda uu,low,a=on_[0],b=on_[1]:low if c['before'][1][0]==0 else np.where((uu>a)&(uu<b),np.maximum(low,c.get('ends',-.112)-c.get('uneven',.02)*rng.random(len(uu))),low)   # (what would lie on top of the shoulder, neither before it nor behind it, ends there)
    # the dark body under it
    nb=max(8,n//2); ub=np.linspace(.015,.985,nb); gb=grp[np.clip((ub*n).astype(int),0,n-1)]; P,N,sp=paths(ub,gb,.0050,np.zeros(nb),.85); fore=lambda q:c.get('fore',0.)*np.interp(q,*c['before']); lw=top(ub,c['low']+c.get('fill',.055)+.03*rng.random(nb)+fore(ub),*((on_[0]-.03,on_[1]+.03) if 'ends' in c else (.44,.62))); P,N,sp=later(*end(P,N,sp,lw),np.maximum(inn(ub,.036),.024)); ms.append(solid(P,N,np.clip(sp*(n/nb)*1.45,.006,.028),.22,5,rng,c['seg']*2//3,.02,arch=np.radians([190.,90.,-10.]),crest=c.get('deep',.55),tip=.03,loose=.8,full=c.get('full',.55),root=np.full(nb,.12)))
    # the second row lies in the gaps of the first
    for li,(sink,wk,wd,cr) in enumerate(((.0028,1.,1.45,.80),(0.,1.,1.38,1.))):
        uu=np.clip(u+(.5/n if li==0 else 0),0,1); lay_=rng.uniform(-.0008,.0016,n)*(1 if li else .5)*c['messy']; P,N,sp=paths(uu,grp,sink,lay_,wk); lw=c['low']+.030*gl[grp]+.045*rng.random(n)**1.6+(.02 if li==0 else 0)+c.get('front',0.)*st(.22,.0,uu)+fore(uu); lw=top(uu,lw); P,N,sp=end(P,N,sp,lw); P,N,sp=later(P,N,sp,np.maximum(inn(uu,.011),.006)) if li==0 else (P,N,sp); ms.append(solid(P,N,np.clip(sp*wd,c['w'][0],c['w'][1])*rng.uniform(.70,1.32,n)[:,None],c['th'],rng.choice(c['strips'],n),rng,c['seg'],.03,even_=c.get('even',1.),tilt=sg*c.get('shingle',.16)+rng.normal(0,.06,n),crest=cr,gap=c['gap'],full=c.get('full',.55),root=(.15 if li==0 else .20+.55*st(c['edge']-.08,c['edge']+.02,uu))*np.ones(n)))
    # and fine ones, loose on top
    m=c['loose']; uf=np.sort(rng.uniform(.03,.97,m)); gf=grp[np.clip((uf*n).astype(int),0,n-1)]; P,N,sp=paths(uf,gf,0.,rng.uniform(.0022,.0050,m),1. if c.get('falls') else 1.12); P,N,sp=end(P,N,sp,top(uf,c['low']+fore(uf)+.09*rng.random(m),.42 if not c.get('falls') else .38,.64)); ms.append(solid(P,N,np.full(P.shape[:2],.0038)*rng.uniform(.6,1.25,m)[:,None],.7,3,rng,c['seg'],.05,arch=np.radians([190.,90.,-10.]),gap=.55,tip=.05)); 
    if c.get('strands'):   # single strands in front of the first lock, further apart the nearer the face
        u0=-np.array(c['strands']); m=len(u0); P,N,sp=paths(u0,np.zeros(m,int),0.,rng.uniform(.0004,.0016,m),1.); P,N,sp=end(P,N,sp,c['low']+fore(np.zeros(m))+rng.uniform(.03,.13,m)); ms.append(solid(P,N,np.full(P.shape[:2],.0027)*rng.uniform(.7,1.2,m)[:,None],.7,3,rng,c['seg'],.05,even_=c.get('even',1.),arch=np.radians([190.,90.,-10.]),gap=.6,tip=.05,root=np.full(m,.4)))
    c.setdefault('flow',[]).append((G[::4,0],nrm(G[::4,8]-G[::4,0]))); return ms
def down(H,fl,seed,n=1000,reach=.0016,aside=0.,wide=72,long=(.010,.021),fine=1.,over=0.):
    """the fine short hairs along the edge: single hairs, thickest in the edge and fewer and finer the further into the skin, lying the way the hair is combed"""
    rng=np.random.default_rng(seed+50); a=rng.uniform(-wide,wide,n); R=H.edge(a); e=np.where(rng.random(n)<.62,rng.normal(.0014,.0021,n),-rng.exponential(reach,n)).clip(-.0105,.006); R[:,1]+=e; R=H.on(R-C0); N=H.skull_n(R-C0); T=fl(R) if not aside else nrm(np.c_[np.sign(R[:,0])*aside,np.full(n,.25),np.full(n,-.55)]); up=np.array([0,.55,-.8]); q=st(70,25,np.abs(a))[:,None]; far=st(0,-.009,e); D=nrm(flat(T*(1-.10*q)+up*.10*q+rng.normal(0,.045,(n,3)),N)); L=rng.uniform(*long,n)*(1-.50*far); t=np.linspace(0,1,12)[None,:,None]
    P=R[:,None]+D[:,None]*(L[:,None,None]*t)+nrm(T)[:,None]*(L[:,None,None]*.35*t*t); sk=H.skull(P)[0]; P=P+H.skull_n(P-C0)*(np.maximum(.0003+over+.0012*t[...,0]*st(-.002,.003,e)[:,None]-sk,-9))[...,None]; m=solid(P,H.skull_n(P-C0),np.full(P.shape[:2],(.00042*fine))*(rng.uniform(.6,1.15,n)*(1-.55*far))[:,None],.5,3,rng,3,.1,arch=np.radians([180.,0.]),gap=.9,tip=.15,loose=.0); m['al']=np.full(len(m['al']),9.); m['crest'][:]=.95; m['dmin']=.90; return m
def soft_edge(H,much=.55,wide=94):
    """the hairline of hair that is combed back or tied up: fine short hairs, thick in the edge and fewer and finer the further they are into the skin, lying as the hair is combed (H.combed). `much`: how many, 1 for the low bun; fewer are a little broader. `wide`: how far round from the middle of the forehead, in degrees"""
    b=1+.35*(1-much); return [off_her_ear(H,down(H,H.combed,2,n=int(3400*much*wide/94),reach=.0034,wide=wide,long=(.011,.024),fine=.80*b,over=.0006)),off_her_ear(H,down(H,H.combed,7,n=int(1100*much*wide/94),reach=.0060,wide=wide*.936,long=(.007,.014),fine=.55*b,over=.0006))]
def off_her_ear(H,m):
    """no hair of a lock that comes near the ear"""
    V=m['V']; F=m['F']; n=len(V); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    l=cc(coo_matrix((np.ones(2*len(F)),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(n,n)),directed=False)[1]; near=np.bincount(l,ear_r(H,V,.004)[0]<1.12)>0; m=dict(m); m['F']=F[~near[l[F[:,0]]]]; return m
def wisps(H,seed,at,low,wide,wave=0.,off=.006,each=4,seg=30,spread=.010):
    """a few locks that have come loose: from the hairline at each angle of `at` (degrees, both sides) down beside the face to about `low`, each a few strands that part towards the tip"""
    rng=np.random.default_rng(seed+90); out=[]; t=np.linspace(0,1,70)
    for sg in(1,-1):
        for a in at:
            lw=low+rng.uniform(-.018,.018); r=H.edge(np.array([sg*(a+rng.uniform(-3,3))]))[0]; r[1]+=.0035; ph=rng.uniform(0,6.3); lean=rng.uniform(-.004,.004)
            z0=min(r[2]+.010,.046); K=np.array([r,[sg*(abs(r[0])*.45+.0405+lean*.5),r[1]*.55+.016,r[2]*.4+z0*.6+.002],[sg*(.0745+lean),.006,z0],[sg*(.0715+lean),-.040,z0+.002],[sg*(.070+lean),-.095,z0],[sg*(.074+lean),-.170,z0-.004]]); from scipy.interpolate import PchipInterpolator as Pc
            s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; f=Pc(s,K); end=float(np.interp(-lw,-K[:,1],s)); q=t*end; P=f(q)
            for i in range(each):
                u=(i-(each-1)/2)/max(each-1,1); fan=u*spread*(.25+.75*t)+rng.normal(0,.0012); Q=P.copy(); w=wave*st(.03,.08,q); Q[:,2]+=fan+w*np.sin(q*2*np.pi/.085+ph+u*.8); Q[:,0]+=sg*(w*.6*np.cos(q*2*np.pi/.085+ph+u*.8)+.0012*abs(u)); n=int(70*(1-rng.uniform(0,.22)*abs(u)*2)); out.append(even(Q[None,:max(n,30)],70)[0])
    P=np.stack(out); P=lay(H,P,off*st(0,.03,arc(P))+.0008,rounds=8,sm=1.); N=nrm(np.stack([np.sign(P[...,0])*1.,np.zeros(P.shape[:2]),np.full(P.shape[:2],.55)],-1)); W=np.full(P.shape[:2],wide)*rng.uniform(.6,1.25,len(P))[:,None]; return solid(P,N,W,.55,rng.choice((3,0),len(P)),rng,seg,.05,arch=np.radians([190.,140.,90.,40.,-10.]),gap=.55,tip=.05,root=np.full(len(P),.35))
def best(H,part,z1=-.050,a_low=70.,seed=3,sides=None,**k):
    """one such head of hair. `sides`: {1: {...}, -1: {...}}, what is another way on her left (1) or her right (-1): one side can fall over the hairline (`falls`) and the other be combed back behind the ear"""
    sides=sides or {}
    c=dict(dict(arched=([0,.15,.45,.9,1],[.0,.5,1,.6,.3]),backs=([0,.10,.34,.50,.85],[.15,.6,1.,.55,0]),slow=([0,.40,.55,1],[1.8,1.6,1.,1.]),edge=.44,messy=1.,n=34,seg=38,hand=(3,5),th=.80,gap=.32,w=(.0055,.0135),strips=(3,3,0),loose=14,pull=.42,rise=.030,arch=.10,back=.23,shingle=.16,fwd=.030,low=-.27,round=([0,.38,.85,1],[60,99,166,184]),volume=([0,.2,.5,1],[.007,.010,.014,.012]),before=([0,.50,.56,1],[1,1,0,0]),lies=([0,1],[.060,.122]),turns=(.04,.17),wide=([0,.05,.10,.16,.30],[.092,.098,.100,.098,.092]),wave=dict(amp=.010,long=.14,**{'from':.03})),**k); own={sg:{**k,**sides.get(sg,{})} for sg in(1,-1)}; c['roots']={sg:back_line(H,sg,a_low) if part is None else part_roots(H,sg,part,z1) if own[sg].get('falls') else root_line(H,sg,part,z1,own[sg].get('a_low',a_low)) for sg in(1,-1)}; c['flow']=[]; pl=None if part is None else part_line(H,*part,z1=z1); ms=[cap(H,None if pl is None else (pl[0],pl[-1]),K=54,rows=14,thick=.0013,dmin=.62)]
    for sg in(1,-1): ms+=sheet(H,sg,{**c,**sides.get(sg,{})},seed*10+(sg>0))
    X=np.concatenate([f[0] for f in c['flow']]); T=np.concatenate([f[1] for f in c['flow']]); tr=cKDTree(X)
    def fl(Q): d,i=tr.query(Q,k=3); w=np.exp(-(d/.012)**2)+1e-6; return nrm((T[i]*w[...,None]).sum(1))
    ms.append(down(H,fl,seed,**k.get('short',{}))); ms+=[wisps(H,seed,**loose_)] if (loose_:=k.get('wisps')) else []; return ms,dict(solid=1) if part is None else dict(part=list(part),solid=1)
def her_combedwaves(H): return best(H,None,seed=3,n=46,over=.014,low=-.285,a_low=89.,arch=.05,back=.10,backs=([0,.5,1],[0,.6,1.]),arched=([0,1],[.4,1.]),slow=([0,1],[1.6,1.3]),edge=2.,round=([0,.25,.6,1],[108,128,156,182]),volume=([0,.3,.7,1],[.006,.012,.018,.020]),before=([0,1],[0,0]),w=(.0055,.0170),wave=dict(amp=.0080,long=.170,lift=.6,**{'from':-.02}),wide=([0,.05,.10,.16,.30],[.074,.066,.062,.070,.078]),loose=18,wisps=dict(at=(58,71),low=-.045,wide=.0011,wave=.0018,each=5,spread=.011))
def her_softwaves(H): return best(H,(.006,.0),seed=5,falls=True,n=44,seg=47,even=.86,atop=(.425,.545),strands=(.010,.019,.030,.044,.060),low=-.250,w=(.0030,.0092),th=.62,gap=.40,hand=(2,4),messy=.8,pull=.26,loose=16,arch=.20,arched=([0,.05,.14,.30,.7,1],[.72,.86,.92,.85,.5,.2]),back=.0,edge=-1.,round=([0,.10,.30,.62,1],[64,72,98,152,184]),slow=([0,.3,1],[1.1,1.,1.]),rise=.026,volume=([0,.05,.14,.5,1],[.0055,.0095,.0145,.021,.018]),before=([0,.44,.52,1],[1,1,0,0]),wave=dict(amp=.0200,long=.100,lift=.85,jit=.12,lean=1.3,roam=.75,**{'from':.062}),wide=([0,.04,.10,.16,.30],[.092,.104,.110,.106,.098]),short=dict(n=620,reach=.0011,aside=1.))
SOFTER=(SOFT[0],[v-.0030*float(np.interp(a,[0,40,60],[1,1,0]))+.0009*np.sin(a*.61+1.)*float(np.interp(a,[0,50,62],[1,1,0])) for a,v in zip(*SOFT)])   # hers: a little lower, and no even line
LINES=dict(softwaves=SOFTER)
def her_glossy(H): return best(H,(.0,.0),seed=8,n=42,low=-.275,arch=.05,hand=(6,9),pull=.12,messy=.6,loose=10,volume=([0,.2,.5,.8,1],[.004,.007,.012,.013,.011]),wave=dict(amp=.0016,long=.300,lift=.6,**{'from':-.01}),wide=([0,.04,.10,.16,.30],[.090,.092,.089,.085,.080]),short=dict(n=650,reach=.0009))
# the three who each have hair nobody else has (page/cast.js), after the owner's picture of them (docs/integration/three-women). No two have the same outline
FALLS=dict(falls=True,edge=-1.,back=.0,arch=.20,arched=([0,.05,.14,.30,.7,1],[.72,.86,.92,.85,.5,.2]),slow=([0,.3,1],[1.1,1.,1.]),strands=(.010,.019,.030,.044,.060))
BEHIND=dict(before=([0,1],[0,0]),falls=False,strands=None,edge=.44)
def her_valeria(H):
    """black, straight as a rule and close to the head: a curtain on her left, tucked behind the ear on her right"""
    return best(H,(-.016,-.004),seed=8,n=50,seg=36,hang=True,ends=-.070,low=-.390,fore=.075,hand=(7,10),pull=.10,messy=.45,loose=3,th=.50,gap=.50,w=(.0050,.0125),rise=.020,volume=([0,.05,.14,.5,1],[.0050,.0090,.0150,.0200,.0150]),wave=dict(amp=.0010,long=.340,lift=.5,**{'from':-.02}),wide=([0,.04,.10,.16,.30],[.094,.095,.092,.088,.084]),round=([0,.10,.30,.62,1],[62,70,96,150,184]),before=([0,.52,.60,1],[1,1,0,0]),atop=(.51,.62),lies=([0,1],[.058,.116]),short=dict(n=1000,reach=.0016,aside=.8,fine=.55),
        sides={1:FALLS,-1:dict(BEHIND,a_low=86.,arch=.05,back=.20,backs=([0,.10,.34,.50,.85],[.6,.9,1.,.55,0]),round=([0,.25,.6,1],[112,130,156,184]),wide=([0,.05,.10,.16,.30],[.074,.068,.064,.068,.072]),volume=([0,.2,.5,1],[.0035,.006,.010,.011]))})
def her_sophie(H):
    """honey waves with a lift at the roots: parted far over on her left, swept across and down before her right shoulder; on her left combed back to a clasp over the ear (`clasp`: where it sits and which way it faces; the game makes it, extras.js)"""
    ms,opt=best(H,(.026,.012),seed=5,n=50,seg=43,even=.88,hang=True,ends=-.050,fill=.040,full=.70,low=-.345,fore=.045,w=(.0032,.0100),th=.52,gap=.60,hand=(2,4),messy=.9,pull=.26,loose=10,rise=.034,volume=([0,.05,.14,.5,1],[.010,.017,.024,.028,.026]),wave=dict(amp=.0235,long=.112,lift=.95,jit=.12,lean=1.3,roam=.75,**{'from':.062}),wide=([0,.04,.10,.16,.30],[.100,.116,.124,.120,.108]),round=([0,.10,.30,.62,1],[60,70,98,152,184]),before=([0,.60,.70,1],[1,1,0,0]),atop=(.53,.72),short=dict(n=620,reach=.0011,aside=1.),
        sides={-1:FALLS,1:dict(BEHIND,a_low=84.,arch=.07,back=.24,backs=([0,.10,.34,.50,.85],[.6,.9,1.,.55,0]),slow=([0,1],[1.4,1.2]),round=([0,.25,.6,1],[108,126,154,184]),volume=([0,.2,.5,1],[.006,.012,.020,.022]),wide=([0,.05,.10,.16,.30],[.078,.076,.080,.088,.092]))})
    G=H.on(np.array([(.80,.10,-.50)])); N=H.skull_n(G-C0); return ms,{**opt,'clasp':(G[0]+N[0]*.020,N[0])}
def her_seraphina(H):
    """platinum, the longest and loosest: from the middle down before both shoulders in long slow waves"""
    return best(H,(.004,.0),**FALLS,seed=12,n=52,seg=41,even=.90,hang=True,ends=-.012,fill=.030,deep=.78,full=.80,low=-.400,fore=.105,w=(.0050,.0170),th=.40,gap=.70,hand=(3,5),messy=.6,pull=.24,loose=10,rise=.028,volume=([0,.05,.14,.5,1],[.0070,.0130,.0200,.026,.023]),wave=dict(amp=.0145,long=.165,lift=.8,jit=.12,lean=1.1,roam=.4,**{'from':.030}),wide=([0,.04,.10,.16,.30],[.094,.106,.110,.106,.098]),round=([0,.10,.30,.62,1],[62,70,98,152,184]),before=([0,.50,.55,1],[1,1,0,0]),atop=(.485,.60),uneven=.03,ahead=.034,close=.086,short=dict(n=620,reach=.0011,aside=1.))
LINES.update(valeria=SOFTER,sophie=SOFTER,seraphina=SOFTER)
BEST=dict(combedwaves=her_combedwaves,softwaves=her_softwaves,glossy=her_glossy,valeria=her_valeria,sophie=her_sophie,seraphina=her_seraphina)
