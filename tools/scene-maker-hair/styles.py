"""The hairstyles: 11 for her, 7 for him."""
from hair import *
def seg_away(X,a,b):
    ab=b-a; t=np.clip(((X-a)@ab)/(ab@ab),0,1); p=a+t[...,None]*ab; return X-p,t
def part_line(H,x0,x1,z1=-.045,front=.062):
    """a parting from the forehead to the crown, on the skull"""
    z=np.linspace(front,z1,30); x=np.linspace(x0,x1,30); X=np.stack([x,np.full(30,.14),z],1)
    for _ in range(8): Y=H.on(X-C0); X=np.stack([x,Y[:,1],z],1)
    Y=H.on(X-C0); return Y[H.line(Y)>.0005]
LOOSE=dict(under=(.0200,.0055,.034,(5,5,0),2,.0),mid=(.0125,.0105,.026,(0,0,1,5),1,.10),top=(.0108,.0145,.021,(0,1,1,2),1,.15),fine=(.026,.0152,.018,(2,3,4),1,.35))
def fall_field(H,A,B,sweep=.35,drop=1.,tuck=0.,split=-.034,fwd=.45,face=0.):
    def field(X,s,d):
        a,t=seg_away(X,A,B); n=H.hull(X); a=nrm(flat(a,n)); steep=st(.25,.85,1-n[:,1]); below=st(.03,-.02,X[:,1]); steep=np.maximum(steep,below); f=a*(1-steep)[:,None]+np.array([0,-1.,0])*(steep*drop)[:,None]
        fr=st(-.01,.045,X[:,2])*st(.02,.06,X[:,1]); f[:,2]-=sweep*fr; f[:,0]+=np.sign(X[:,0])*fr*sweep*.35*(1-face)
        sh=st(-.055,-.115,X[:,1]); z=np.tanh((X[:,2]-split)/.006); f[:,2]+=sh*z*fwd; f[:,0]-=sh*np.sign(X[:,0])*(fwd*.8*st(.05,.085,np.abs(X[:,0]))+1.6*st(.085,.12,np.abs(X[:,0])))
        if tuck: k=st(-.02,-.09,X[:,1]); q=X*[1,0,1]-[0,0,-.035]; f-=nrm(q)*(tuck*k)[:,None]
        return f
    return field
def side_wrap(H,k=1.1):
    """locks beside the face turn their flat side to the front"""
    def w(Q): f=st(-.03,.02,Q[...,2])*st(.10,.05,Q[...,1])*st(.03,.05,np.abs(Q[...,0])); return np.stack([0*f,0*f,f*k],-1)
    return w
def lying(hh,rise,n,layered=False):
    """how high a lock lies: by its layer on the head; on the shoulders and chest in the order in which the locks hang, so that they never cut through one another. `layered`: those that hang free in front of her, side by side, keep to their layers all the way down"""
    z=np.zeros(n)
    def h(s,X):
        up=X[:,1]>-.075; z[up]=X[up,2]; k=np.where(layered,0.,st(-.075,-.14,X[:,1])); o=np.where(z>-.034,(z+.034)/.075,(-.034-z)/.085); return (hh*(1-np.exp(-s/rise))+.0008)*(1-k)+k*(.0035+.0150*np.clip(o,0,1)+.10*hh)
    return h
def loose(H,part=(0.,0.),below=.25,uneven=.02,layers=LOOSE,seed=0,seg=14,wave=None,field=None,volume=1.,rows=True,lo=.0012,crown=-.045,rise=.034,limit=None,keep=None,wrap=1.1,tips=None,group=None,tip=1.,hem=-9.,reach=dict(under=1.,mid=.085,top=.050,fine=.09)):
    pl=part_line(H,*part,z1=crown); A,B=pl[0],pl[-1]; A2=A+(A-B)*.6; field=field or fall_field(H,A2,B); it=[]
    for li,(name,(gap,h,w,strips,cols,tw)) in enumerate(layers.items()):
        R=H.roots(gap,seed*10+li,lo=lo); rng=np.random.default_rng(seed*10+li+100); R=R[np.abs(seg_away(R,A,B)[0]).max(1)>.004]
        if rows and name in('under','mid','top'): # a neat row on both sides of the parting
            k={'under':7,'mid':9,'top':8}[name]; t=np.linspace(.03,.97,k)*(len(pl)-1); q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1)
            for sg in(1,-1): R=np.r_[R,H.on(q+np.array([sg*(.0016+.0012*li),0,0])-C0)]
            hl=H.edge(np.concatenate([np.arange(14,62,8.)+li*2.5,-np.arange(14,62,8.)-li*2.5])); hl[:,1]+=.002; R=np.r_[R,H.on(hl-C0)]
        if keep is not None: R=R[keep(R,name)]
        dp=np.linalg.norm(seg_away(R,A,B)[0],axis=1); R=R[dp<reach.get(name,1)*rng.uniform(.8,1.1,len(R))]; n=len(R); dp=np.linalg.norm(seg_away(R,A,B)[0],axis=1); N=H.skull_n(R-C0); D=nrm(flat(field(R+N*.001,0,None),N))+N*.45; hh=h*volume*rng.uniform(.9,1.1,n)*(1-.72*st(.01,.11,dp))
        P=grow(H,R,D,.30+(below if np.ndim(below)==0 and not callable(below) else .3)+.05,lying(hh,rise,n),field,M=96,turn=.028)
        s=arc(P); y=P[...,1]; k0=np.where((y<.0).any(1),(y<.0).argmax(1),y.shape[1]-1); s0=s[np.arange(n),k0]; bl=below*np.ones(n) if not callable(below) else below(R,P,k0,name); bl=bl-uneven*rng.random(n)**1.3*(1 if name!='under' else .4)
        P=cut(P,(s<=(s0+bl)[:,None])&(y>hem)) if limit is None else cut(P,limit(R,P,s,s0,bl,name,rng)); it.append([name,R,P,s0,hh/h/volume,w*rng.uniform(.85,1.15,n),rng.choice(strips if tips is None else tips[name],n),cols,tw])
    if group is not None:
        Ps,ls,us=clumps(H,[i[2] for i in it],[i[3] for i in it],**group)
        for i,p,l,u in zip(it,Ps,ls,us): i[2]=p if wave is None else wave(H,p,l,u,i[0],i[4])
    ms=[cards(H,P,w,sp,seg=seg if name!='under' else max(6,seg-3),cols=cols,twist=tw,seed=seed+li,wrap=side_wrap(H,wrap),root=.55,rnd=.30,tip=tip,twenv=lambda Q:st(.05,-.05,Q[...,1])) for li,(name,R,P,s0,q,w,sp,cols,tw) in enumerate(it)]
    return ms,pl
def swing(amp,length,seed,start=(-.07,.03),spread=.35,lift=.45,own=.13,k=dict(under=.8,mid=1.,top=1.,fine=1.15),end=1.,mix=.28):
    """waves shared by all the locks of a group, so that whole locks swing together"""
    def wave(H,P,l,u,name,q):
        rng=np.random.default_rng(seed); g=rng.uniform(0,6.28,400); ga=rng.uniform(1-spread,1+spread*.6,400); gl=rng.uniform(.9,1.1,400); r2=np.random.default_rng(seed+len(P)); n=len(P); T=nrm(np.gradient(P,axis=1)); N=H.hull(P); b=nrm(np.cross(T,N)); a=2*np.pi*u/(length*gl[l])[:,None]+g[l][:,None]*mix+(np.sign(P[:,40,0])*1.57)[:,None]+r2.normal(0,own,n)[:,None]; e=st(*start,u)*(amp*ga[l]*k[name]*r2.uniform(.95,1.05,n))[:,None]*(1+(end-1)*st(.1,.25,u)); return P+b*(e*np.sin(a))[...,None]+N*(e*lift*np.clip(q,0,1)[:,None]*dict(under=.25,mid=.7).get(name,1.)*(np.cos(a)+.7))[...,None]
    return wave
def babies(H,flow,gap=.0050,length=(.010,.020),w=.010,seed=40,lo=-.0036,hi=.0040,lift=.12,tiles=(4,5,6,7),seg=2,where=None,h=.0022):
    """fine short hairs all along the edge, so that it never starts in a hard line"""
    R=H.roots(gap,seed,lo=lo,hi=hi,where=where); R=R[ear_r(H,R,.002)[0]>1]; rng=np.random.default_rng(seed); n=len(R); N=H.skull_n(R-C0); D=nrm(flat(flow(R),N)+rng.normal(0,.12,(n,3)))+N*lift; P=grow(H,R,D,rng.uniform(*length,n)*(1-.35*st(-.001,-.0036,H.line(R))),lambda s,X:.0007+h*st(0,.009,s),lambda X,s,d:flow(X),M=10,smooth=.8); P=off_ear(H,P,.0); return cards(H,P,w*rng.uniform(.8,1.25,n),0,seg=seg,root=1.,rnd=.2,tuft=rng.choice(tiles,n),seed=seed,loose=.3)
def capflow(field): return lambda X:field(X.reshape(-1,3),0,None).reshape(X.shape)
def down_edge(H,back=.5):
    """edge hair: back from the forehead, down at the temples and the nape"""
    def f(X): a=H.az(X); fr=st(75,35,a); return np.stack([np.sign(X[:,0])*(.55*fr+.05),-.25*fr-1.*(1-fr),-.8*fr-back*(1-fr)*st(150,100,a)],1)
    return f
# ---------------------------------------------------------------- her
def her_straight(H):
    fl=lambda a,b:fall_field(H,a,b,sweep=.16); pl=part_line(H,0,0); f=fl(pl[0]*1.6-pl[-1]*.6,pl[-1]); ms,pl=loose(H,(0,0),below=.245,uneven=.012,hem=-.243,seg=15,field=f,tips=dict(under=(5,),mid=(5,5,0),top=(0,1,5),fine=(2,4))); return [cap(H,(pl[0],pl[-1]),flow=capflow(f)),babies(H,down_edge(H))]+ms
def her_waves(H):
    pl=part_line(H,-.022,-.012); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.22); ms,pl=loose(H,(-.022,-.012),below=.245,uneven=.045,seg=28,field=f,volume=1.15,group=dict(k=26,pull=.55,span=(-.05,.10)),wave=swing(.0135,.105,4),layers=dict(under=(.0225,.0060,.034,(0,1),1,.0),mid=(.0135,.0120,.024,(0,1,2),1,.10),top=(.0118,.0175,.020,(0,1,2,3),1,.15),fine=(.030,.0180,.017,(3,4,2),1,.35)))
    return [cap(H,(pl[0],pl[-1]),flow=capflow(f)),babies(H,down_edge(H))]+ms
def her_curtain(H):
    pl=part_line(H,0,0); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.42); ms,_=loose(H,(0,0),below=.185,uneven=.05,seg=20,field=f,volume=1.1,group=dict(k=26,pull=.35,span=(-.05,.12)),wave=swing(.0085,.135,9,start=(-.02,.07)),tips=dict(under=(0,1),mid=(0,1),top=(0,1,2),fine=(2,4)))
    # the fringe: from the parting over the brow, then away along the cheekbones
    def ff(X,s,d): sg=np.sign(X[:,0]); y=X[:,1]; a=st(.105,.07,y); b=st(.055,.015,y); return np.stack([sg*(.80-.30*a+1.05*b),-.40-1.0*a+.55*b,.55*(1-a)-.10*b],1)
    for li,(k,h,w,L0) in enumerate(((12,.0070,.019,.128),(11,.0115,.016,.118),(9,.0160,.013,.106))):
        rng=np.random.default_rng(60+li); t=np.linspace(.0,.42,k)*(len(pl)-1); q=np.stack([np.interp(t,np.arange(len(pl)),pl[:,c]) for c in range(3)],1); R=np.concatenate([H.on(q+np.array([sg*(.0012+.0015*li),0,0])-C0) for sg in(1,-1)]); n=len(R); z=np.tile(np.linspace(0,1,k),2); N=H.skull_n(R-C0); D=nrm(np.stack([np.sign(R[:,0])*.8,0*z,.55*np.ones(n)],1))+N*.75; L=L0*(.88+.34*z)*rng.uniform(.93,1.05,n); hh=h*(1+.5*z)
        P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.02))+.001,ff,M=64,turn=.026,cling=.25,hug=.2); ms.append(cards(H,P,w*rng.uniform(.85,1.15,n),rng.choice((0,1,2) if li else (0,1),n),seg=12,root=.5,twist=.08,seed=60+li,rnd=.3,wrap=side_wrap(H,.8)))
    return [cap(H,(pl[0],pl[-1]),flow=capflow(f)),babies(H,down_edge(H))]+ms
def her_blowdry(H):
    pl=part_line(H,.026,.012); f0=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.30,split=-9,fwd=.0)
    def f(X,s,d): o=f0(X,s,d); k=st(-.055,-.105,X[:,1]); q=nrm((X-np.array([0,0,-.03]))*[1,0,1]); return o-q*(1.5*k)[:,None]+np.array([0,.75,0])*st(-.085,-.125,X[:,1])[:,None]
    ms,_=loose(H,(.026,.012),below=.142,uneven=.018,hem=-.116,seg=17,field=f,volume=1.6,rise=.044,group=dict(k=24,pull=.25,span=(-.05,.08)),wave=swing(.004,.13,12,start=(-.05,.04)),tips=dict(under=(5,0),mid=(0,0,1),top=(0,1),fine=(2,4)))
    return [cap(H,(pl[0],pl[-1]),flow=capflow(f0)),babies(H,down_edge(H))]+ms
def her_bob(H):
    pl=part_line(H,-.024,-.014); f0=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.05,split=-9,fwd=0.)
    def f(X,s,d): o=f0(X,s,d); k=st(-.01,-.05,X[:,1]); q=nrm((X-np.array([0,0,-.03]))*[1,0,1]); return o-q*(.75*k)[:,None]
    lim=lambda R,P,s,s0,bl,name,rng:P[...,1]>(-.050-.018*st(-.06,.03,P[...,2])+(.004*rng.random(len(P)))[:,None])
    ms,_=loose(H,(-.024,-.014),below=.10,uneven=.0,seg=15,field=f,limit=lim,volume=1.05,keep=lambda R,name:(ear_r(H,R,.016)[0]>1)|(R[:,1]>.075),tips=dict(under=(5,),mid=(5,5,0),top=(5,0,5),fine=(5,4)),layers=dict(under=(.0165,.0075,.032,(5,5,0),1,.0),mid=(.0104,.0105,.024,(0,5),1,.04),top=(.0088,.0135,.020,(0,5,1),1,.05)))
    return [cap(H,(pl[0],pl[-1]),flow=capflow(f0)),babies(H,down_edge(H))]+ms
def gathered(H,G,layers=((.0170,.0022,.028,(5,5,0),1,1.),(.0125,.0042,.021,(0,5,1),1,.045),(.0115,.0062,.016,(0,1,2,5),1,.022)),seg=9,bump=.0,seed=70,where=None,ring=.008,out=.006,edge=True):
    ms=[]; hm=max(l[1] for l in layers)
    for li,(gap,h,w,sp,cols,far) in enumerate(layers):
        R=H.roots(gap,seed+li,lo=.0008,where=where); R=R[edge_dist(H,R)<far]; rng=np.random.default_rng(seed+li)
        if edge: # a close row along the whole hairline, so it is combed cleanly back
            a=np.arange(-180,180,7.5)+li*2.5; e=H.edge(a); e[:,1]+=.0012; e=H.on(e-C0); R=np.r_[R,e if where is None else e[where(e)]]
        ey,ez,ea,eb=EAR[H.who]; R=R[(np.linalg.norm(R-G,axis=1)>.022)&((li==0)|~((R[:,1]<ey+ea*1.0)&(R[:,2]>ez)))]; n=len(R); P,nG=comb_to(H,R,G,h*rng.uniform(.9,1.1,n),bump=bump*(.8+.1*li),ring=ring,out=out); ms.append(cards(H,P,w*rng.uniform(.85,1.15,n)*(.62+.38*st(.002,.014,edge_dist(H,P[:,0]))),rng.choice(sp,n),seg=seg,cols=cols,root=.55,tip=.42,seed=seed+li,loose=.12,v=(0.,.86),rnd=.26))
    return ms,nG
def back_edge(G): return lambda X:nrm(G-X)
def tie(H,c,ax,r,w=.010,n=5,seed=0):
    """a lock wound round the tail"""
    rng=np.random.default_rng(seed); u=nrm(np.cross(ax,[1.,0,.1])); v=np.cross(ax,u); a=np.linspace(0,2*np.pi*.62,24)[None]+np.arange(n)[:,None]*2*np.pi/n; O=np.cos(a)[...,None]*u+np.sin(a)[...,None]*v; P=c+O*(r*(1+.06*np.arange(n)/n))[:,None,None]+ax*(rng.normal(0,.0012,n)[:,None]+np.linspace(-.002,.002,24)[None])[...,None]; return cards(H,P,w,rng.choice((0,5),n),seg=7,root=1.,out=lambda Q:nrm(flat(Q-c,ax)),seed=seed,loose=0.,v=(.1,.8),rnd=.5)
def wisps(H,spec,seed=0,h=.007,wave=.006):
    """a few loose locks: (angle on the hairline, length, width, strip)"""
    ms=[]; rng=np.random.default_rng(seed); a=np.array([s[0] for s in spec],float); R=H.edge(a); R[:,1]+=.0025; R=H.on(R-C0); L=np.array([s[1] for s in spec]); sg=np.sign(a); N=H.skull_n(R-C0); D=nrm(np.stack([sg*.7,-.25+0*a,.35+0*a],1))+N*.6
    fld=lambda X,s,d:np.stack([sg*(.45*st(.09,.05,X[:,1])*st(-.01,.03,X[:,1])-.10*st(.0,-.05,X[:,1])),-1.+0*sg,.05+0*sg-.12*st(.05,.0,X[:,1])],1); P=grow(H,R,D,L,lambda s,X:h*(1-np.exp(-s/.02))+.0006,fld,M=64,turn=.035,cling=.12,hug=.0); P=wavy(H,P,np.full(len(a),wave),np.full(len(a),.085),rng.uniform(0,6.28,len(a)),start=.02,full=.08,lift=.5); return cards(H,P,np.array([s[2] for s in spec]),np.array([s[3] for s in spec]),seg=16,root=.5,seed=seed,wrap=side_wrap(H,1.4),rnd=.3)
def outs(q,o,seg): return lambda Q:np.stack([o[:,np.minimum(int(k*(o.shape[1]-1)/seg),o.shape[1]-1)] for k in range(Q.shape[1])],1)
def tail(H,G,nG,L=.30,n=150,r0=.009,r1=.024,seed=5,axis=None,wave=(.007,.15),strips=(0,1,2),w=.019,seg=15,**k):
    ax=nrm(nG if axis is None else np.array(axis,float)); P,q,o,C=bundle(H,G+nG*.007,ax,L,n,r0,r1,seed,wave=wave,**k); rng=np.random.default_rng(seed); sp=np.where(q<.55,rng.choice((5,0),n),rng.choice(strips,n)); fine=rng.random(n)<.07; sp=np.where(fine&(q>.8),4,sp); return cards(H,P,w*rng.uniform(.8,1.2,n),sp,seg=seg,root=.75,twist=.15,seed=seed,out=outs(q,o,seg),rnd=.35)
def her_ponytail(H):
    G=H.on(np.array([[0,.62,-.80]]))[0]; ms,nG=gathered(H,G,bump=.003); ax=nG+np.array([0,.35,-.25]); ms+=[tail(H,G,nG,.335,130,axis=ax,r0=.010,r1=.030,wave=(.010,.17),turn=.050,ends=.22),tie(H,G+nrm(ax)*.013,nrm(ax),.0125),wisps(H,[(50,.135,.0065,2),(-52,.145,.0065,2),(56,.12,.009,4),(-58,.12,.009,4),(63,.09,.006,3),(-66,.09,.006,3)],1)]
    return [cap(H,flow=back_edge(G)),babies(H,back_edge(G),length=(.014,.028),lift=.10)]+ms
def her_bun(H):
    G=H.on(np.array([[0,-.46,-.90]]))[0]; ms,nG=gathered(H,G,bump=.006,ring=.016,out=.010); ax=nrm(nG+np.array([0,-.05,0])); c=G+ax*.020; b=bun(H,c,ax,.040,n=54); ms.append(b[0]); 
    for li,(P,O) in enumerate(b[1:]): rng=np.random.default_rng(li); n=len(P); ms.append(cards(H,P,.017*rng.uniform(.8,1.2,n),rng.choice((0,5,1),n),seg=12,root=.7,tip=.7,out=lambda Q,O=O:nrm(Q-c),seed=li,loose=.15,rnd=.45,v=(0.02,.9)))
    ms.append(wisps(H,[(47,.17,.011,3),(-46,.165,.011,3),(56,.13,.010,2),(-57,.14,.010,2),(66,.10,.008,4),(-68,.11,.008,4),(40,.12,.008,4),(-150,.05,.010,4),(155,.05,.010,4),(170,.045,.010,4)],2,wave=.009))
    return [cap(H,flow=back_edge(G)),babies(H,back_edge(G),length=(.014,.028),lift=.12)]+ms
def her_halfup(H):
    pl=part_line(H,0,0); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.55); G=H.on(np.array([[0,.30,-.95]]))[0]
    up=lambda X:X[:,1]>.072+.10*np.clip(-X[:,2]-.02,0,.05)-.0*X[:,0]
    ms,_=loose(H,(0,0),below=.235,uneven=.045,seg=21,field=f,volume=1.35,rise=.075,rows=False,keep=lambda R,name:~up(R)|((name=='under')&(R[:,1]<.09)),reach=dict(under=1.,mid=1.,top=1.,fine=1.),group=dict(k=24,pull=.5,span=(-.05,.10)),wave=swing(.0125,.108,21),layers=dict(under=(.0200,.0050,.034,(0,1),1,0.),mid=(.0145,.0100,.026,(0,1),1,.1),top=(.0140,.0140,.021,(0,1,2),1,.15),fine=(.026,.0150,.016,(3,4,2),1,.3)))
    g,nG=gathered(H,G,where=lambda X:X[:,1]>.066+.10*np.clip(-X[:,2]-.02,0,.05),layers=((.0160,.0030,.028,(5,0),1,1.),(.0120,.0050,.021,(0,5,1),1,.045),(.0115,.0070,.016,(0,1,2),1,.022)),bump=.003,out=.010,seg=8); ax=nrm(nG+np.array([0,-1.5,0])); ms+=g+[tail(H,G+nG*.008,nG,.25,44,axis=ax,r0=.009,r1=.034,wave=(.012,.108),turn=.016,ends=.25,h=.024,seg=20,w=.021,field=lambda X,s,d:np.array([0,-1.,.22])+0*X,strips=(1,2,0)),tie(H,G+nG*.020,ax,.0115,w=.009),wisps(H,[(50,.17,.011,3),(-49,.165,.011,3),(58,.15,.011,2),(-60,.15,.011,2)],3,wave=.008)]
    return [cap(H,flow=back_edge(G)),babies(H,down_edge(H))]+ms
def short(H,field,length,height,layers,seed=0,seg=5,lift=.3,noise=.12,lo=.0006,turn=.02,twist=.08,edge=None,cling=.6,wrap=None,hug=.5,gravity=0.,least=.014,ear=.004,rnd=.30,calm=.45,part=None):
    """layered short hair: length(X), height(X) of the tips, field(X) the way it is combed; layers: gap, length, width, strips, height, only this near the hairline"""
    ms=[]
    def fe(X): r,e=ear_r(H,X,ear); f=nrm(field(X)); return f+e*(st(1.55,1.05,r)*1.3)[:,None]
    for li,(gap,k,w,sp,hk,*far) in enumerate(layers):
        R=H.roots(gap,seed*10+li,lo=lo); rng=np.random.default_rng(seed*10+li+5)
        if far: R=R[edge_dist(H,R)<far[0]]
        if edge: a=np.arange(-88,88,edge)+li*1.3; e=H.edge(a); e[:,1]+=.0015; R=np.r_[R,H.on(e-C0)]
        if part is not None: # a neat row on both sides of the parting
            R=R[np.linalg.norm(R[:,None]-part[None],axis=2).min(1)>.0045]; t=np.arange(li*.4,len(part)-1,1.6); q=np.stack([np.interp(t,np.arange(len(part)),part[:,c]) for c in range(3)],1); R=np.concatenate([R]+[H.on(q+np.array([sg*(.0014+.0010*li),0,0])-C0) for sg in(1,-1)])
        L=length(R)*k*rng.uniform(.85,1.12,len(R)); ey,ez,ea,eb=EAR[H.who]; m=(L>least)&(ear_r(H,R,ear)[0]>1.02)&~((R[:,1]<ey+ea*.9)&(R[:,2]>ez)); R,L=R[m],L[m]; n=len(R); N=H.skull_n(R-C0); wob=np.stack([noise3(R,28,seed*7+c) for c in range(3)],1)*noise+rng.normal(0,noise*.45,(n,3)); D=nrm(flat(fe(R)+wob,N))+N*lift*(1+.5*rng.random(n))[:,None]; hh=height(R)*hk*rng.uniform(.85,1.12,n)
        P=grow(H,R,D,L,lambda s,X:hh*st(0,1.,s/L)**.8+.0008,lambda X,s,d:fe(X)+wob+np.array([0,-gravity,0]),M=28,turn=turn,cling=cling,smooth=1.2,free=(-.05,-.03),hug=hug); P=off_ear(H,P,ear*.6); P=above(H,P,.0040*st(0,.006,arc(P))+.0006); L=arc(P)[:,-1]; m=L>least*.6; P,L=P[m],L[m]; n=len(P); sp=np.array(sp); ms.append(even_shine(H,cards(H,P,w*rng.uniform(.8,1.2,n)*np.clip(L/.036,.45,1)*(.55+.45*st(.002,.014,edge_dist(H,P[:,0]))),rng.choice(sp,n),seg=seg,root=.7,twist=twist,seed=seed+li,rnd=rnd,wrap=wrap,spread=.25,loose=np.clip(L/.05,.2,1)),field,calm,0.,seed,calm*.6))
    return ms
def even_shine(H,c,field,k=1.,noise=.0,seed=0,kn=.8):
    """the light follows the way the hair is combed, not the tilt of each little card"""
    V=c['V']; n=H.skull_n(V-C0); m=len(np.unique(c['rand'])); r=np.random.default_rng(seed).normal(0,noise,(4096,3))[(c['rand']*4095.9).astype(int)]; t=nrm(flat(nrm(field(V))+r,n)); c['T']=nrm(c['T']*(1-k)+t*k); c['N']=nrm(c['N']*(1-kn)+n*kn); return c
def tufts(H,field,gap,length,w,seed=0,lo=.0004,hi=1.,where=None,h=.0022,tiles=(0,1,2,3),seg=1,noise=.12,lift=.25,loose=.15,base=.0032,cling=.75,dmin=.82):
    R=H.roots(gap,seed,lo=lo,hi=hi,where=where); R=R[ear_r(H,R,.001)[0]>1]; rng=np.random.default_rng(seed); n=len(R); N=H.skull_n(R-C0); L=(length(R) if callable(length) else length)*rng.uniform(.85,1.15,n); D=nrm(flat(field(R)+rng.normal(0,noise,(n,3)),N))+N*lift; hh=(h(R) if callable(h) else h)*np.ones(n); P=grow(H,R,D,L,lambda s,X:base*st(0,.003,s)+.0004+hh*st(0,1,s/L),lambda X,s,d:field(X),M=8,smooth=.6,free=(-.05,-.03),cling=cling,hug=cling*.6); P=off_ear(H,P,.0); P=above(H,P,base*st(0,.003,arc(P))+.0005+.6*hh[:,None]*np.linspace(0,1,P.shape[1])[None]); m=arc(P)[:,-1]>.003; P,n,w=P[m],m.sum(),w*np.ones(n)[m]; return light(even_shine(H,cards(H,P,w*rng.uniform(.8,1.2,n),0,seg=seg,root=1.,rnd=.25,tuft=rng.choice(tiles,n),seed=seed,loose=loose),field,.85,noise*.28,seed),dmin)
def zones(X,who='him'):
    """how much of the top, the front, the sides"""
    top=st(.072,.104,X[:,1])*st(-.125,-.085,X[:,2]); return top,st(-.02,.06,X[:,2]),1-top
def side_flow(X): z=st(-.085,-.03,X[:,2]); return np.stack([-np.sign(X[:,0])*.20*(1-z),-1.+0*z,-.62*z],1)
def her_pixie(H):
    p=.030; pl=part_line(H,p,p,z1=-.03) # parted high on her left, swept over the brow to her right
    def f(X):
        t,fr,sd=zones(X); r=st(p+.0005,p-.0005,X[:,0]); fw=st(-.05,.03,X[:,2]); T=np.stack([-1.05*r+.7*(1-r),-.25-.2*fw,.62*fw-.55*(1-fw)+.05],1); S=side_flow(X)*[1,1,1.05]; return T*t[:,None]+S*sd[:,None]
    Ln=lambda X:.027+.044*zones(X)[0]*(.45+.75*zones(X)[1])*(.45+.55*st(p+.01,p-.01,X[:,0]))-.009*st(.03,-.02,X[:,1])
    ht=lambda X:.0055+.0125*zones(X)[0]-.003*st(.03,-.02,X[:,1])
    ms=short(H,f,Ln,ht,((.0105,1.,.021,(0,1),.5),(.0088,1.,.016,(0,1,2),.85),(.0090,1.02,.013,(1,2,3),1.1),(.018,1.05,.012,(3,4),1.15)),part=pl,seed=3,seg=6,lift=.27,noise=.10,edge=6.,cling=.45)
    return [cap(H,(pl[0],pl[-1]),flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=.004,dmin=.78),tufts(H,f,.0048,.013,.010,seed=13,where=lambda X:X[:,1]<.045,h=.003,base=.0036,noise=.10,lift=.35),babies(H,lambda X:f(X),length=(.012,.022))]+ms
def her_curls(H):
    pl=part_line(H,.018,.010); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.25,split=-.034,fwd=.35); ms=[]
    for li,(gap,h,w,sp,seg,L0,am,k) in enumerate(((.0190,.010,.026,(7,7,2),10,.160,.005,.30),(.0165,.022,.027,(7,),12,.225,.006,1.),(.0145,.035,.025,(7,),12,.220,.007,1.),(.0165,.045,.021,(7,),12,.185,.008,1.))):
        R=H.roots(gap,30+li,lo=.001); a=np.r_[np.arange(6,70,9.)+li*2,-np.arange(6,70,9.)-li*2]; e=H.edge(a); e[:,1]+=.002; R=np.r_[R,H.on(e-C0)] if li<3 else R; rng=np.random.default_rng(30+li); n=len(R); dp=np.linalg.norm(seg_away(R,pl[0],pl[-1])[0],axis=1); N=H.skull_n(R-C0); wob=rng.normal(0,.16,(n,3)); fr0=st(.030,.0,edge_dist(H,R))*st(80,50,H.az(R)); D=nrm(flat(f(R,0,None),N))+N*(1.1-.75*fr0)[:,None]+wob; low=st(.05,-.02,R[:,1]); fr=st(.045,.075,R[:,2]); L=(L0-.45*np.minimum(dp,.12)*0-.06*low-.045*fr)*rng.uniform(.78,1.08,n); hh=h*(1-.55*low)*rng.uniform(.8,1.15,n)*(1-.45*fr0)*(.55+.45*st(.0,.055,dp))
        P=grow(H,R,D,L,lambda s,X:hh*(1-np.exp(-s/.030))+.001,lambda X,s,d:f(X,s,d)+wob*.8+.22*nrm((X-[0,0,-.03])*[1,0,1])*st(.0,.08,s)[:,None]*st(-.10,.02,X[:,1])[:,None],M=80,turn=.034,cling=.35,hug=.0); P=wavy(H,P,am*rng.uniform(.7,1.3,n),rng.uniform(.085,.13,n),rng.uniform(0,6.28,n),start=.01,full=.06,lift=.8)
        ms.append(cards(H,P,w*rng.uniform(.8,1.2,n),rng.choice(sp,n),seg=seg,root=.55,tip=.85,twist=.35 if li else .1,seed=30+li,rnd=.45,wrap=side_wrap(H,.9),spread=.2))
    return [cap(H,(pl[0],pl[-1]),flow=capflow(f)),babies(H,down_edge(H),lift=.2)]+ms
def her_braids(H):
    K=721; a=np.linspace(-180,180,K); E=H.edge(a); E[-1]=E[0]; E[:,1]-=.0010; D0=nrm(E-C0); pl=part_line(H,0,0,z1=-.05); a0,a1=pl[0]-C0,pl[-1]-C0; ab=a1-a0; t=np.clip(((E-C0-a0)*ab).sum(1)/(ab@ab),0,1); po=nrm(a0+t[:,None]*ab)
    def at(u,r): i=np.interp(u%1,np.linspace(0,1,K),np.arange(K)); j=np.minimum(i.astype(int),K-2); w=(i-j)[...,None]; q=r[...,None]; return (D0[j]*(1-w)+D0[j+1]*w)*(1-q)+(po[j]*(1-w)+po[j+1]*w)*q
    rows=np.array([0,.12,.25,.39,.53,.67,.82,1.]); V=[];N=[];T=[];uv=[];F=[];b=0;Rt=[];rk=[]
    for i in range(7):
        rm=(rows[i]+rows[i+1])/2; u=np.linspace(0,1,200); per=arc(H.on(at(u,np.full(200,rm)))[None])[0,-1]; n=max(8,int(round(per/.0178))); 
        for c in range(n):
            g=5; x=np.linspace(0,1,g); U,Rr=np.meshgrid(x,x,indexing='ij'); eu=.0006/(per/n); er=.0005/max(1e-4,np.linalg.norm(np.diff(H.on(at(np.full(2,(c+.5)/n),rows[i:i+2])),axis=0))); uu=(c+(i%2)*.5+eu+(1-2*eu)*U)/n; rr=rows[i]+(rows[i+1]-rows[i])*(er*(i>0)+(1-er*(1+(i>0)))*Rr); X=H.on(at(uu,rr)); n_=H.skull_n(X-C0); d=np.maximum(np.abs(U-.5),np.abs(Rr-.5))*2; h=.0009+.0042*(1-d**2.2); X=X+n_*h[...,None]; ce=X[g//2,g//2]; Tt=nrm(flat(ce-X,n_)+1e-6); Tt[g//2,g//2]=nrm(flat(np.array([0,-1.,-.2]),n_[g//2,g//2]))
            du=np.gradient(X,axis=0);dr=np.gradient(X,axis=1); nn=nrm(np.cross(dr,du)); nn=nn*np.sign((nn*n_).sum(-1,keepdims=True)); I=np.arange(g*g).reshape(g,g)+b; A,B,C,Dd=I[:-1,:-1].ravel(),I[1:,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(); F.append(np.r_[np.stack([A,B,C],1),np.stack([B,Dd,C],1)]); b+=g*g; ang=np.arctan2(Rr-.5,U-.5); sq=np.abs(((ang/np.pi*2)%2)-1); V.append(X.reshape(-1,3));N.append(nn.reshape(-1,3));T.append(Tt.reshape(-1,3));uv.append(np.stack([(5.1+.8*sq)/8,.010+.30*(1-d)],2).reshape(-1,2)); Rt.append(ce); rk.append(i)
    n=sum(len(x) for x in V); ms=[dict(V=np.concatenate(V),N=np.concatenate(N),T=np.concatenate(T),uv=np.concatenate(uv),F=np.concatenate(F),loose=np.zeros(n),rand=np.random.default_rng(1).random(len(Rt)).repeat(25))]
    R=np.array(Rt); rk=np.array(rk); n=len(R); rng=np.random.default_rng(8); N=H.skull_n(R-C0); f=fall_field(H,pl[0]*1.6-pl[-1]*.6,pl[-1],sweep=.30,split=-.034,fwd=.4); D=nrm(flat(f(R,0,None),N))+N*.7; hh=+.0050+.0018*rk+.004*rng.random(n); P=grow(H,R,D,.62,lambda s,X:hh*(1-np.exp(-s/.012))+.002,f,M=110,turn=.024,cling=.7,hug=.7); s=arc(P); y=P[...,1]; k0=np.where((y<0).any(1),(y<0).argmax(1),y.shape[1]-1); s0=s[np.arange(n),k0]; P=cut(P,s<=(s0+.255-.02*rng.random(n))[:,None]); P=wavy(H,P,.0022*rng.uniform(.5,1.5,n),rng.uniform(.10,.16,n),rng.uniform(0,6.28,n),start=.05,full=.15,lift=.3)
    s=arc(P); L=s[:,-1]; per=.150; sd=5
    for q in range(4):
        i=np.where(L>q*per+.004)[0]; 
        if not len(i): break
        s1=np.minimum(L[i],(q+1)*per); t=np.linspace(0,1,14); Q=np.stack([np.stack([np.interp(q*per+(s1[j]-q*per)*t,s[a_],P[a_,:,c]) for c in range(3)],1) for j,a_ in enumerate(i)]); vm=(s1-q*per)/per
        for rot in(np.pi/4,-np.pi/4): c=cards(H,Q,.0124,0,seg=6,root=1. if q else .8,bow=0.,rnd=.55,seed=sd,even=.6,tilt=rot,loose=1.,lspan=(q*per/L[i],s1/L[i])); u=c['uv']; m=c['V'].shape[0]//len(i); x=(u[:,0]*8-.5+.485)/.97; c['uv']=np.stack([(6.5+.5*np.clip(x,.02,.98))/8,np.clip(u[:,1]*np.repeat(vm,m),.0008,.9992)],1); c['rand']=np.random.default_rng(77).random(n)[i].repeat(m); ms.append(c)
    e=P[:,-9:]; d=nrm(e[:,-1]-e[:,0]); Q=e[:,-1:]-d[:,None]*.006+d[:,None]*np.linspace(0,.030,12)[None,:,None]; ms.append(cards(H,Q,.008,3,seg=2,root=.8,seed=3)); return ms+[babies(H,down_edge(H),length=(.008,.015),gap=.0075)]
# ---------------------------------------------------------------- him
def fade_sides(H,f,L=.013,h=.0034,seed=0,gap=.0042,w=.0095,hi=.088): return tufts(H,f,gap,lambda X:L*(.60+.75*st(.0,.075,X[:,1])),w,seed=seed,where=lambda X:X[:,1]<hi+.02*st(-.03,-.10,X[:,2]),h=lambda X:h*(.7+.8*st(.02,.08,X[:,1])),seg=1,noise=.10,lift=.35)
def him_crop(H):
    def f(X): t,fr,sd=zones(X); b=st(-.045,-.095,X[:,2]); T=np.stack([X[:,0]*(3.+8*b),-.12-.5*b,1.-1.9*b],1); return T*t[:,None]+side_flow(X)*sd[:,None]
    Ln=lambda X:.004+.034*zones(X)[0]*(.8+.35*zones(X)[1])+.022*st(.025,.085,X[:,1])*zones(X)[2]
    ht=lambda X:.0042+.015*zones(X)[0]*(.55+.45*st(.008,.036,np.linalg.norm(X-np.array([0,.130,-.072]),axis=1)))
    ms=short(H,f,Ln,ht,((.0095,1.,.018,(0,1),.45),(.0078,1.,.0135,(1,2,0),.80),(.0074,1.,.0115,(3,2,1),1.15),(.0135,1.1,.010,(3,4),1.35)),seed=5,seg=5,lift=.42,noise=.34,edge=5.,cling=.3,twist=.25,hug=.2,gravity=.15)
    return [cap(H,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=.0026,dmin=.78),fade_sides(H,f,seed=9),babies(H,f,length=(.007,.012),gap=.0055)]+ms
def him_sidepart(H):
    p=.034; pl=part_line(H,p,p,z1=-.045)
    def f(X): t,fr,sd=zones(X); r=st(p+.0005,p-.0005,X[:,0]); T=np.stack([-1.*r+.55*(1-r),-.02-.6*(1-r),-.42-.25*(1-fr)+.18*fr],1); return T*t[:,None]+side_flow(X)*sd[:,None]
    Ln=lambda X:.004+.018*st(.015,.075,X[:,1])+zones(X)[0]*(.050+.018*zones(X)[1])*st(p+.012,p-.004,X[:,0])+.010*zones(X)[0]
    ht=lambda X:.0040+zones(X)[0]*(.0085+.0095*zones(X)[1])*st(p+.006,p-.012,X[:,0])
    ms=short(H,f,Ln,ht,((.0108,1.,.019,(0,1),.5),(.0086,1.,.015,(0,1,0),.8),(.0084,1.,.012,(0,1,2),1.05),(.019,1.03,.012,(3,2),1.1)),part=pl,seed=6,seg=6,lift=.40,noise=.05,edge=5.,cling=.65,twist=.04)
    return [cap(H,(pl[0],pl[-1]),flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=.0028,dmin=.78),fade_sides(H,f,L=.015,h=.0032,seed=10),babies(H,f,length=(.008,.014),gap=.0055)]+ms
def him_slicked(H):
    def f(X): t,fr,sd=zones(X); b=st(-.05,-.11,X[:,2]); T=np.stack([X[:,0]*2.*(1-b),.10-1.1*b,-1.+.2*b],1); lo=st(.10,.02,X[:,1]); S=np.stack([0*t,-.22-.85*st(-.03,-.08,X[:,2]),-1.+.55*st(-.05,-.10,X[:,2])],1); return T*(1-lo)[:,None]+S*lo[:,None]
    Ln=lambda X:.030+.085*st(.02,.10,X[:,1])*st(-.10,.0,X[:,2])+.030*st(.03,.09,X[:,1]); ht=lambda X:.0044+.0092*zones(X)[0]*(.6+.6*zones(X)[1])
    ms=short(H,f,Ln,ht,((.0120,1.,.021,(0,5,0),.45),(.0105,1.,.017,(0,1,0),.8),(.0085,1.05,.014,(0,1),1.0,.050),(.0100,1.1,.012,(1,2,3),1.12,.022)),seed=7,seg=8,lift=.45,noise=.03,edge=5.,cling=.8,twist=.02,hug=.7)
    return [cap(H,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=.0030,dmin=.78),fade_sides(H,f,L=.013,h=.003,seed=12,hi=.045,gap=.0052),babies(H,f,length=(.010,.018),gap=.0055)]+ms
def him_swept(H):
    def f(X): t,fr,sd=zones(X); b=st(-.04,-.10,X[:,2]); T=np.stack([-.75+.3*b+X[:,0]*3.,.10-.95*b,-.80+0*t],1); lo=st(.105,.045,X[:,1]); S=np.stack([np.sign(X[:,0])*.05,-.80-.2*b,-.62+.35*b],1); return T*(1-lo)[:,None]+S*lo[:,None]
    Ln=lambda X:.052+.052*st(.04,.10,X[:,1])-.022*st(.02,-.02,X[:,1]); ht=lambda X:.0075+.0170*zones(X)[0]*(.45+.95*zones(X)[1])
    ms=short(H,f,Ln,ht,((.0125,.95,.022,(0,1),.45),(.0106,1.,.018,(0,1),.75),(.0102,1.,.015,(1,2,0),1.),(.018,1.05,.013,(3,2,4),1.12)),seed=8,seg=8,lift=.50,noise=.10,edge=5.,cling=.5,twist=.12,hug=.35,gravity=.12)
    return [cap(H,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=.0032,dmin=.78),fade_sides(H,f,L=.014,h=.003,seed=14,hi=.050,gap=.0050),babies(H,f,length=(.009,.016),gap=.0055)]+ms
def him_buzz(H):
    w0=np.array([.012,.13,-.075])
    def f(X): a=nrm(X-w0); t=st(.06,.10,X[:,1]); return a*(.9*t+.25)[:,None]+np.array([0,-1.,0])*(1-t)[:,None]+np.array([0,0,.6])*(t*st(-.06,.0,X[:,2]))[:,None]
    return [cap(H,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=.0018,vlen=.16,dmin=.9),tufts(H,f,.00335,lambda X:.0080+.003*st(.05,.10,X[:,1]),.0085,seed=1,h=.0035,seg=1,noise=.30,lift=1.0,cling=.1,dmin=.92,base=.0012),tufts(H,f,.00335,lambda X:.0072+.003*st(.05,.10,X[:,1]),.0075,seed=2,h=.005,seg=1,noise=.35,lift=1.4,cling=.0,dmin=.92,base=.0012),babies(H,f,length=(.005,.009),gap=.0042,w=.009)]
def him_curls(H):
    ms=[]
    def f(X): t,fr,sd=zones(X); T=np.stack([X[:,0]*6.,-.1+0*t,.8*fr-.6*(1-fr)],1); return T*t[:,None]+side_flow(X)*sd[:,None]
    for li,(gap,h,w,sp,seg,L0) in enumerate(((.0105,.007,.022,(2,1,0),4,.036),(.0098,.014,.0165,(7,),7,.052),(.0098,.022,.0150,(7,),7,.050),(.0140,.028,.013,(7,),7,.044))):
        R=H.roots(gap,50+li,lo=.0015); a=np.arange(-46,47,6.5)+li*2; e=H.edge(a); e[:,1]+=.002; R=np.r_[R,H.on(e-C0)] if li<3 else R; rng=np.random.default_rng(50+li); t,fr,sd=zones(R); k=.38+.62*st(.055,.095,R[:,1]); m=k>(.72 if li else .55); R,t,k,fr=R[m],t[m],k[m],fr[m]; n=len(R); N=H.skull_n(R-C0); wob=rng.normal(0,.75,(n,3)); L=L0*k*rng.uniform(.8,1.2,n); hh=h*k*rng.uniform(.8,1.2,n); D=nrm(flat(f(R)+wob,N))+N*1.; P=grow(H,R,D,L,lambda s,X:hh*st(0,.7,s/L)+.001,lambda X,s,d:f(X)+wob,M=36,turn=.012,cling=.5,smooth=1.,free=(-.05,-.03),hug=.2); P=off_ear(H,P,.002); P=wavy(H,P,.0045*k*(li>0)*rng.uniform(.7,1.3,n),rng.uniform(.040,.055,n),rng.uniform(0,6.28,n),start=.004,full=.02,lift=.9); ms.append(cards(H,P,w*(.6+.4*k)*rng.uniform(.8,1.2,n),rng.choice(sp,n),seg=seg,root=.7,twist=.4 if li else .1,seed=50+li,rnd=.5,v=(0.,1.) if li==0 else (.30,1.),spread=.2))
    return [cap(H,flow=lambda X:f(X.reshape(-1,3)).reshape(X.shape),thick=.003,dmin=.78),fade_sides(H,f,L=.013,h=.004,seed=11),babies(H,f,length=(.007,.012),gap=.0055)]+ms
def him_tied(H):
    G=H.on(np.array([[0,.30,-.95]]))[0]; ms,nG=gathered(H,G,bump=.003,layers=((.0170,.0024,.028,(5,5,0),1,1.),(.0120,.0046,.020,(0,5,1),1,.045),(.0110,.0068,.016,(0,1,2),1,.022))); ax=nrm(nG+np.array([0,-.25,0])); ms+=[tail(H,G,nG,.145,90,axis=ax,r0=.009,r1=.018,wave=(.006,.10),turn=.032,ends=.35,h=.012,seg=11,w=.017,strips=(1,2,3)),tie(H,G+ax*.013,ax,.0118)]
    return [cap(H,flow=back_edge(G)),babies(H,back_edge(G),length=(.012,.022),lift=.10,gap=.0055)]+ms
STYLES={'her-waves':her_waves,'her-straight':her_straight,'her-curtain':her_curtain,'her-blowdry':her_blowdry,'her-bob':her_bob,'her-ponytail':her_ponytail,'her-bun':her_bun,'her-halfup':her_halfup,'her-pixie':her_pixie,'her-curls':her_curls,'her-braids':her_braids,'him-crop':him_crop,'him-sidepart':him_sidepart,'him-slicked':him_slicked,'him-swept':him_swept,'him-buzz':him_buzz,'him-curls':him_curls,'him-tied':him_tied}
