from hair import *
def side(H,X): return (X-H.h)/H.k
def tangent(D,N_): D=D-N_*(D*N_).sum(1,keepdims=True); return nrm(D)
def fall(H,ends,part=.020,layers=None,wave=.0,wlen=.12,tuck=.0,seed=0,segs=10,face=.22):
    """hair parted on one side and falling: ends(q, rng) = how low each lock reaches, measured from the head's joint"""
    ms=[]; H.cover=.020; edge_=layers is None or True; layers=layers or ((.0165,.0025,.028,(5,),.60),(.0145,.0065,.022,(0,1,2,3,5),.85),(.0140,.0105,.018,(0,2,5,0,2),1.),(.0180,.0140,.013,(0,2,4),1.))
    for li,(gap,off,w,st,ao) in enumerate(layers):
        R,N_=H.roots(gap,seed=li+seed,line=.0015)
        if li==1: # a close row along the forehead, so the hair begins cleanly
            r2,n2=H.roots(.0040,seed=li+seed+300,line=.0006); w2=(H.line(r2)<.0075)&(r2[:,1]>H.h[1]+.03); R,N_=np.r_[R,r2[w2]],np.r_[N_,n2[w2]]
        q=side(H,R); rng=np.random.default_rng(li+7+seed); pl=part*smoothstep(-.09,-.02,q[:,2]); s=np.where(q[:,0]>pl,1.,-1.); bk=1-smoothstep(-.095,-.015,q[:,2]); fr=smoothstep(.02,.085,q[:,2]); topz=smoothstep(.07,.12,q[:,1])
        D=np.stack([s*(1.-bk)+bk*np.clip(q[:,0]/.05,-1,1)*.45,-.10-.5*bk,(.16*fr-.42*bk-.10)],1); D=tangent(D,N_)+N_*(.05+.02*topz)[:,None]
        # how long: down the outside of the head to where it ends
        end=ends(q,rng); down=np.maximum(q[:,1]-end,.03); arc=np.where(q[:,1]>.03,down+.030*topz+np.abs(.075-np.abs(q[:,0]))*.55,down); L=arc*H.k
        def comb(X,t,d,s=s):
            p=side(H,X); f=np.zeros_like(X); fa=(p[:,2]>.015)&(p[:,1]<.105)&(np.abs(p[:,0])<.074); f[:,0]=np.where(fa,face*s,0); f[:,2]=np.where(fa,-.10,0); lo=p[:,1]<.02; f[:,2]+=np.where(lo&(p[:,2]>.030),-.10,0)
            dn=smoothstep(-.07,-.13,p[:,1])*smoothstep(.045,.085,np.abs(p[:,0])); f[:,0]-=.12*dn*np.sign(p[:,0]); f[:,2]+=np.where(p[:,2]>-.012,.10,-.10)*dn
            if tuck: e=(p[:,1]<end+.05); f[:,0]-=np.where(e,tuck*np.sign(p[:,0]),0)
            return f
        P=grow(H,R,N_,D,L,segs,off*(1-.62*topz*(li>0))+rng.uniform(-.001,.0015,len(R)),stiff=.95,grav=.11,cling=.42,comb=comb,wave=wave*min(1,li*.6),wlen=wlen,rnd=.004,seed=li,back=topz*(.008+.003*li))
        ms.append(cards(H,P,w*rng.uniform(.85,1.15,len(R))*np.where((q[:,2]>.03)&(H.line(R)<.010),.34+.66*smoothstep(.002,.010,H.line(R)),1),rng.choice(st,len(R)),arc=.12,cols=2 if li<1 else 1,taper=.86,layer=li/3,ao=ao,seed=li,twist=.05*li,root=.40))
    return ms
def hairline(H,D_,L,w,line=.004,seed=50,off=.003,segs=4,grav=.03,gap=.0075):
    """fine short hair along the edge, so it never starts in a hard line"""
    R,N_=H.roots(gap,seed=seed,line=-.003); m=H.line(R)<line; R,N_=R[m],N_[m]; q=side(H,R); rng=np.random.default_rng(seed); D=tangent(D_(q),N_)+N_*.05; P=grow(H,R,N_,D,L(q)*rng.uniform(.7,1.2,len(R)),segs,off,stiff=.96,grav=grav,cling=.6,rnd=.01,seed=seed); return cards(H,P,w*rng.uniform(.8,1.2,len(R)),np.full(len(R),7),arc=.05,cols=1,taper=.9,layer=1,ao=1.,seed=seed)
def down_side(part): return lambda q:np.stack([np.where(q[:,0]>part,1.,-1.)*(1-.7*(q[:,2]<-.03)),np.full(len(q),-.45),np.where(q[:,2]>.03,-.25,-.35)],1)
def her_medium(H):
    e=lambda q,rng:-.150+.003*rng.random(len(q))+.012*smoothstep(-.02,.08,q[:,2])
    return join(fall(H,e,tuck=.10,layers=((.0165,.0025,.028,(5,),.60),(.0140,.0060,.022,(5,0,5,2),.85),(.0135,.0095,.018,(5,2,0,5),1.),(.0190,.0125,.013,(5,2),1.)))+[hairline(H,down_side(.02),lambda q:np.full(len(q),.045),.010)])
def her_long(H):
    e=lambda q,rng:-.250+.03*rng.random(len(q))+.05*smoothstep(.04,.09,q[:,2])*rng.random(len(q))
    return join(fall(H,e,wave=.006,wlen=.14,segs=12)+[hairline(H,down_side(.02),lambda q:np.full(len(q),.05),.010)])
def him_short(H):
    ms=[]; part=-.034
    for li,(gap,off,w,ao) in enumerate(((.0115,.0015,.014,.6),(.0100,.0040,.0125,.8),(.0092,.0075,.0115,1.),(.0105,.0110,.010,1.))):
        R,N_=H.roots(gap,seed=li+20,line=.0005); q=side(H,R); rng=np.random.default_rng(li+3); top=smoothstep(.066,.098,q[:,1])*smoothstep(-.115,-.07,q[:,2]); right=q[:,0]>part+.012*(1-smoothstep(-.05,.05,q[:,2])); fz=smoothstep(.03,.085,q[:,2])
        Dt=np.stack([np.where(right,1.,-.35),np.where(right,.0,-.9),np.where(right,-.22+.05*fz,-.35)],1); Ds=np.stack([0*top,-.80+0*top,-.60+0*top],1); D=tangent(Dt*top[:,None]+Ds*(1-top[:,None]),N_)+N_*(.03+top*np.where(right,.10+.42*fz,.03))[:,None]
        L=.019+top*np.where(right,.040+.012*fz,.010); L*=np.where(q[:,1]<.0,.8,1)*rng.uniform(.85,1.1,len(R)); keep=np.ones(len(R),bool) if li<2 else top>(.25 if li==2 else .5)
        R,N_,D,L,top=R[keep],N_[keep],D[keep],L[keep],top[keep]; P=grow(H,R,N_,D,L,5,.0012+off*(.12+.95*top),stiff=.955,grav=.035,cling=.55,rnd=.006,seed=li,back=top*.006)
        ms.append(cards(H,P,w*rng.uniform(.85,1.15,len(R))*np.where(top<.3,.62,.85+.25*top),np.where(top<.3,rng.choice([5,7,7],len(R)),rng.choice([0,1,2,3,5] if li<2 else [0,1,2,3,4],len(R))),arc=.10,cols=1,taper=.75,layer=li/3,ao=ao,seed=li,twist=.05))
    fd=lambda q:np.where((q[:,2]>.05)[:,None],np.stack([np.full(len(q),.9),np.full(len(q),.35),np.full(len(q),-.3)],1),np.stack([0*q[:,0],np.full(len(q),-.8),np.full(len(q),-.6)],1))
    return join(ms+[hairline(H,fd,lambda q:np.where(q[:,2]>.05,.022,.012),.008,gap=.006,off=.0015,segs=3)])
def framing(H,L=.13,n=5,part=.0):
    """a few loose locks beside the face"""
    ms=[]
    for sg in(1,-1):
        R,N_=H.roots(.006,seed=77 if sg>0 else 78,line=.0); q=side(H,R); m=(q[:,0]*sg>.030)&(q[:,0]*sg<.066)&(q[:,2]>.030)&(H.line(R)<.016); R,N_=R[m][:n],N_[m][:n]; k=len(R); H.cover=.012
        D=tangent(np.tile([sg*.8,-.4,.25],(k,1)),N_)+N_*.45; P=grow(H,R,N_,D,np.full(k,L*H.k)*np.linspace(.75,1.1,k),11,.010,stiff=.95,grav=.10,cling=.12,comb=lambda X,t,d:np.tile([sg*.03,0,.03],(len(X),1)),wave=.006,wlen=.09,rnd=.004,seed=3); ms.append(cards(H,P,.013,np.array([2,4,0,2,4,0,2,4])[:k],arc=.08,cols=1,taper=.6,layer=1,ao=1.,seed=4,root=.4))
    return ms
def gather(H,G,rise=.0,layers=((.0150,.0020,.024,(5,),.6),(.0125,.0045,.018,(0,1,2,5),.85),(.0120,.0070,.015,(0,1,2,3,5),1.)),segs=9,line=.0005):
    """all of it combed back to one place"""
    ms=[]; g=np.array(G)*H.k+H.h
    for li,(gap,off,w,st,ao) in enumerate(layers):
        R,N_=H.roots(gap,seed=li+70,line=line); rng=np.random.default_rng(li); n=len(R); t=np.linspace(0,1,40)[None,:,None]; g2=g+rng.normal(size=(n,3))*.005; X=R[:,None]*(1-t)+g2[:,None]*t; X[...,1]+=(np.sin(np.pi*t[...,0])*.004)
        for _ in range(6): # over the head, not through it
            q,m=H.dist(X.reshape(-1,3),True); q=q.reshape(n,40); m=m.reshape(n,40,3); o=off*smoothstep(0,.12,t[...,0])+.0012+.004*smoothstep(.75,1,t[...,0])+rise*np.sin(np.pi*np.clip(t[...,0]*1.15,0,1))*smoothstep(.05,.10,side(H,R)[:,1:2]); d=o-q; d[:,-1]=0; X=X+m*d[...,None]*np.where(d>0,1.,.8)[...,None]; X[:,1:-1]=X[:,1:-1]*.5+.25*(X[:,2:]+X[:,:-2])
        ms.append(cards(H,X[:,np.linspace(0,39,segs+1).astype(int)],w*rng.uniform(.85,1.15,n),rng.choice(st,n),arc=.10,cols=1 if li else 2,taper=.62,layer=li/2,ao=ao,seed=li,root=.30))
    return ms,g
def edge_wisps(H,seed=61): return hairline(H,lambda q:np.stack([np.sign(q[:,0])*.35,np.where(q[:,1]>.06,.2,-.1),np.full(len(q),-1.)],1),lambda q:np.full(len(q),.045),.0075,seed=seed,off=.0026,gap=.0052,line=.007)
def tail(H,g,L=.25,n=130,w=.017,wave=.006,spread=.012,back=-1.,down=-.15,seed=8,rows=((0,(5,0),.6),(1,(0,1,2,3),.85),(2,(1,2,3,4),1.))):
    ms=[]; H.cover=.006
    for li,st,ao in rows:
        rng=np.random.default_rng(seed+li); m=n//3; a=rng.uniform(0,6.28,m); r=np.sqrt(rng.random(m))*spread*(.35+.33*li); D0=nrm(np.array([[0,down,back]])); U=np.array([[1.,0,0]]); W_=nrm(np.cross(D0,U)); O=U*np.cos(a)[:,None]+W_*np.sin(a)[:,None]; R=g+O*r[:,None]+D0*.004
        P=grow(H,R,np.repeat(D0,m,0),nrm(D0+O*.35),np.full(m,L)*rng.uniform(.82,1.05,m)*H.k,12,.012+.004*li,stiff=.93,grav=.14,cling=0.,wave=wave,wlen=.13,rnd=.004,seed=seed+li); ms.append(cards(H,P,w*rng.uniform(.8,1.2,m),rng.choice(st,m),arc=.10,cols=1,taper=.7,layer=li/2,ao=ao,seed=li,out=np.repeat(O[:,None],13,1)))
    return ms
def her_ponytail(H): ms,g=gather(H,(0,.086,-.114),rise=.010); return join(ms+framing(H)+tail(H,g,.29,170,spread=.015)+[edge_wisps(H)])
def her_bun(H):
    ms,g=gather(H,(0,.088,-.108),rise=.009); ms+=framing(H,.10,4); c=g+np.array([0,.010,-.014])*H.k; rng=np.random.default_rng(5); r=.034*H.k
    for li in range(2):
        n=46; P=[];O=[]
        for i in range(n):
            ax=nrm(np.array([rng.normal(0,.45),rng.normal(.25,.45),-1.])); u=nrm(np.cross(ax,rng.normal(size=3))); v=np.cross(ax,u); h=rng.uniform(-.75,.75); a=np.linspace(0,rng.uniform(2.,3.4),11); e=nrm(u*np.cos(a)[:,None]*np.sqrt(1-h*h)+v*np.sin(a)[:,None]*np.sqrt(1-h*h)+ax*h); O.append(e); P.append(c+e*r*np.array([1.05,.95,.80])*(1+.05*li+.03*rng.random()))
        ms.append(cards(H,np.array(P),.016*rng.uniform(.8,1.2,n),rng.choice([5,0,2],n),arc=.12,cols=1,taper=.75,layer=li,ao=.8+.2*li,seed=li,out=np.array(O)))
    return join(ms+[edge_wisps(H,63)])
def her_fringe(H):
    ms=fall(H,lambda q,rng:-.105+.010*rng.random(len(q)),tuck=.10,part=.0,face=.30)
    for li in range(3):
        R,N_=H.roots(.0085,seed=90+li,line=.0); q=side(H,R); m=(q[:,2]>.045)&(np.abs(q[:,0])<.058)&(q[:,1]<.128); R,N_,q=R[m],N_[m],q[m]; rng=np.random.default_rng(li); D=tangent(np.stack([q[:,0]*3.,np.full(len(q),-.35),np.full(len(q),1.)],1),N_)+N_*(.20+.12*li); end=.052+.004*rng.random(len(q))+np.abs(q[:,0])*-.18
        L=np.maximum(q[:,1]-end,.02)*1.08+.010; ms.append(cards(H,grow(H,R,N_,D,L*H.k,7,.003+.0025*li,stiff=.95,grav=.10,cling=.5,rnd=.004,seed=li),.015*rng.uniform(.8,1.2,len(q)),rng.choice([0,1,2,5],len(q)),arc=.10,cols=1,taper=.8,layer=.5+li/4,ao=.85+.07*li,seed=li))
    return join(ms)
def her_wavy(H):
    e=lambda q,rng:-.225+.035*rng.random(len(q))+.03*smoothstep(.04,.09,q[:,2])*rng.random(len(q))
    return join(fall(H,e,wave=.026,wlen=.092,segs=17,part=-.024,layers=((.0165,.0040,.028,(5,),.60),(.0145,.0120,.023,(0,1,2,5),.85),(.0140,.0200,.019,(0,1,2,3,4),1.),(.0180,.0260,.014,(4,6,3),1.)))+[hairline(H,down_side(-.024),lambda q:np.full(len(q),.05),.010)])
def him_top(H,Dt,Ltop,Lside=.019,lift=.12,layers=((.0115,.0015,.014,.6),(.0100,.0045,.0125,.8),(.0092,.0085,.0115,1.),(.0105,.0125,.010,1.)),wave=0,wlen=.03,fd=None,edge=.02,segs=5):
    ms=[]
    for li,(gap,off,w,ao) in enumerate(layers):
        R,N_=H.roots(gap,seed=li+20,line=.0005); q=side(H,R); rng=np.random.default_rng(li+3); top=smoothstep(.062,.098,q[:,1])*smoothstep(-.12,-.07,q[:,2]); Ds=np.stack([0*top,-.80+0*top,-.60+0*top],1); D=tangent(Dt(q,rng)*top[:,None]+Ds*(1-top[:,None]),N_)+N_*(.03+lift*top)[:,None]
        L=(Lside+top*Ltop(q))*np.where(q[:,1]<.0,.8,1)*rng.uniform(.8,1.12,len(R)); keep=np.ones(len(R),bool) if li<2 else top>(.25 if li==2 else .5); R,N_,D,L,top=R[keep],N_[keep],D[keep],L[keep],top[keep]
        P=grow(H,R,N_,D,L,segs,.0012+off*(.12+.95*top),stiff=.95,grav=.03,cling=.5,rnd=.008,seed=li,back=top*.005,wave=wave*top,wlen=wlen); ms.append(cards(H,P,w*rng.uniform(.8,1.2,len(R))*np.where(top<.3,.62,.85+.25*top),np.where(top<.3,rng.choice([5,7,7],len(R)),rng.choice([0,1,2,3,5] if li<2 else [0,1,2,3,4],len(R))),arc=.10,cols=1,taper=.75,layer=li/3,ao=ao,seed=li,twist=.08))
    fd=fd or (lambda q:np.stack([0*q[:,0],np.where(q[:,2]>.05,.2,-.8),np.where(q[:,2]>.05,1.,-.6)],1)); return join(ms+[hairline(H,fd,lambda q:np.where(q[:,2]>.05,edge,.012),.008,gap=.006,off=.0015,segs=3)])
def him_crop(H): return him_top(H,lambda q,r:np.stack([r.normal(0,.35,len(q)),np.full(len(q),.0),np.full(len(q),1.)],1),lambda q:.020+.010*smoothstep(.0,.08,q[:,2]),lift=.22)
def him_swept(H): return him_top(H,lambda q,r:np.stack([q[:,0]*4,np.full(len(q),.12),np.full(len(q),-1.)],1),lambda q:.060+.015*smoothstep(.0,.08,q[:,2]),Lside=.032,lift=.38,fd=lambda q:np.stack([0*q[:,0],np.where(q[:,2]>.05,.6,-.8),np.full(len(q),-.8)],1),segs=7)
def him_curly(H): return him_top(H,lambda q,r:r.normal(0,1,(len(q),3)),lambda q:.030+0*q[:,0],Lside=.016,lift=.5,wave=.0055,wlen=.022,segs=10,layers=((.0115,.002,.013,.6),(.0105,.007,.012,.8),(.0100,.012,.011,1.),(.0110,.017,.010,1.)))
def her_straight(H):
    """long, dead straight, parted in the middle"""
    e=lambda q,rng:-.285+.006*rng.random(len(q))
    return join(fall(H,e,part=.0,segs=13,layers=((.0165,.0025,.028,(5,),.60),(.0140,.0060,.022,(5,5,0),.85),(.0135,.0090,.018,(5,2,5),1.),(.0190,.0115,.013,(5,2),1.)))+[hairline(H,down_side(.0),lambda q:np.full(len(q),.05),.010)])
STY={'her.long':her_long,'her.medium':her_medium,'him.short':him_short,'her.ponytail':her_ponytail,'her.bun':her_bun,'her.fringe':her_fringe,'her.wavy':her_wavy,'her.straight':her_straight,'him.crop':him_crop,'him.swept':him_swept,'him.curly':him_curly}
if __name__=='__main__':
    save_strips()
    for a in sys.argv[1:]:
        who,k=a.split('.'); H=Head(who); t=time.time(); m=finish(who,k,H,join([cap(H,thick=.0022 if who=='him' else .0036),STY[a](H)])); look(who,m,k); print('%.1fs'%(time.time()-t))
