"""Curls as separate solid curls: each lock winds round its own way (tresses, hair.py)."""
from shaped import *
FOUR=np.radians([200.,128.,52.,-20.]); THREE=np.radians([184.,90.,-4.])
def wound(H,C,r,pitch,seed=0,start=.012,shrink=.35,lean=0.):
    """each path wound into a corkscrew round itself; gives the curls, and the way out from the middle of each"""
    rng=np.random.default_rng(seed); n,M=C.shape[:2]; s=arc(C); T=nrm(np.gradient(C,axis=1)); N=nrm(flat(H.hull(C),T)); B=np.cross(T,N); r=np.asarray(r)*np.ones(n); pitch=np.asarray(pitch)*np.ones(n); w=np.where(rng.random(n)<.5,1.,-1.); a=2*np.pi*s/pitch[:,None]*(1+.10*np.sin(s*60+rng.uniform(0,6,n)[:,None]))+rng.uniform(0,6.28,n)[:,None]; e=r[:,None]*st(0,start,s)*(1-shrink*st(.5,1.,s/np.maximum(s[:,-1:],1e-6))); O=N*np.cos(a)[...,None]+B*(w[:,None]*np.sin(a))[...,None]; return C+O*e[...,None],O,C
def off_middle(C):
    """which way a point of a curl faces: away from the middle of it"""
    def out(Q):
        o=np.empty_like(Q)
        for i in range(len(Q)): d=((Q[i][:,None]-C[i][None])**2).sum(-1); d=np.exp(-d/(.006**2)); c=(d@C[i])/(d.sum(1,keepdims=True)+1e-9); o[i]=Q[i]-c
        return nrm(o+1e-7)
    return out
def curls(H,C,r,pitch,w,per=7,seed=0,strip=(3,),th=.75,arch=FOUR,mix=.45,most=40,shrink=.35,stray=0.,**k):
    """solid curls along the paths C: r = how far they wind, pitch = how long one turn is"""
    if stray:   # no two hang alike: each wanders off its line in its own way, so that they don't cross in rows
        rng=np.random.default_rng(seed+77); n=len(C); s=arc(C); T=nrm(np.gradient(C,axis=1)); N=nrm(flat(H.hull(C),T)); B=np.cross(T,N); f=lambda a,b:rng.uniform(a,b,n)[:,None]; e=stray*st(.01,.06,s); C=C+B*(e*f(.4,1.5)*np.sin(2*np.pi*s/f(.055,.120)+f(0,6.28)))[...,None]+N*(e*.6*f(.2,1.)*(1+np.sin(2*np.pi*s/f(.05,.10)+f(0,6.28))))[...,None]
    P,O,C=wound(H,C,r,pitch,seed,shrink=shrink); L=arc(C)[:,-1]; turns=L/(np.asarray(pitch)*np.ones(len(C))); seg=np.clip(np.ceil(turns*per),4,most).astype(int); ms=[]; off=off_middle
    for q in np.unique((seg+3)//4*4):
        i=np.where((seg+3)//4*4==q)[0]; oo=off(C[i]); hu=lambda Q,oo=oo:oo(Q)*(1-mix)+H.hull(Q)*mix; rng=np.random.default_rng(seed+int(q)); ms.append(tresses(H,P[i],(np.asarray(w)*np.ones(len(C)))[i],rng.choice(strip,len(i)),th=th,seg=int(q),arch=arch,out=hu,seed=seed+int(q),even=.3,**{**dict(root=.7,tip=.35,taper=.62,belly=.2,gap=.42,round_=.95,v=(.02,.62)),**k}))
    return ms
def ball(H,out,heart,K=60,rows=14,thick=.0026,crest=.42):
    """the dark body under curls: a closed sheet standing out over the head"""
    c=cap(H,None,K=K,rows=rows,thick=thick); X=c['V'].reshape(K+1,-1,3); m=X.shape[1]; N=H.skull_n(X-C0); d=(np.maximum(edge_dist(H,X.reshape(-1,3)),0)*(H.line(X.reshape(-1,3))>-.0005)).reshape(K+1,m); e=ear_r(H,X)[0]; Y=X+N*(out(X,d)*heart*st(1.05,np.where(X[...,2]<EAR[H.who][1],1.25,1.7),e))[...,None]; Y[:,0]=X[:,0]; c['V']=Y.reshape(-1,3); c['crest']=np.full(len(c['V']),crest); return c
def grain(H,b,K=60,tile=3,seed=0):
    """the same body with a picture of coils on it, each little piece of it turned its own way, so that nothing in it runs in lines"""
    rng=np.random.default_rng(seed); g=lambda k:b[k].reshape(K+1,-1,*b[k].shape[1:]); X,N=g('V'),g('N'); m=X.shape[1]; i,j=[x.ravel() for x in np.meshgrid(np.arange(K),np.arange(m-1),indexing='ij')]; e=ear_r(H,X)[0]; k_=np.minimum.reduce([e[i,j],e[i+1,j],e[i,j+1],e[i+1,j+1]])>1.02; i,j=i[k_],j[k_]; at=lambda A:np.stack([A[i,j],A[i+1,j],A[i,j+1],A[i+1,j+1]],1); n=len(i); a_=np.where((rng.random(n)<.5)[:,None],1-np.array([0,1,0,1.])[None],np.array([0,1,0,1.])[None]); b_=np.where((rng.random(n)<.5)[:,None],1-np.array([0,0,1,1.])[None],np.array([0,0,1,1.])[None]); uv=np.stack([(6+.14+.22*a_)/8,(tile+.28+.44*b_)/8],2); ix=np.arange(n*4).reshape(n,4); On=at(N)
    return dict(V=at(X).reshape(-1,3),N=On.reshape(-1,3),T=nrm(flat(np.repeat(rng.normal(0,1,(n,1,3)),4,1),On)).reshape(-1,3),uv=uv.reshape(-1,2),F=np.concatenate([ix[:,[0,1,2]],ix[:,[1,3,2]]]),loose=np.zeros(n*4),rand=np.full(n*4,.5),al=at(g('al')).reshape(-1),crest=np.full(n*4,b['crest'][0]),dmin=.5)
def coils(H,out,r=.0045,w=.0052,gap=.0085,layers=((.80,.62,1.15),(1.,1.,1.)),seed=0,seg=5,arc_=4.9,heart=.80,tilt=.45,edge=5.,arch=THREE,th=.95,strip=(3,)):
    """very curly hair: a dark body covered with hundreds of small coils, each a solid ring that does not close. layers: how far out, how light, how large"""
    rng=np.random.default_rng(seed); ms=[grain(H,ball(H,out,heart),seed=seed)]
    for li,(k,li_,sc) in enumerate(layers):
        R=H.roots(lambda X,g_=gap*(1.12 if li<len(layers)-1 else 1.):g_*(.70+.30*st(.006,.034,edge_dist(H,X))),seed*7+li,lo=.0006); a=np.arange(-178,180,edge)+li*edge*.5; ed=H.edge(a); ed[:,1]+=.0016; ed=H.on(ed-C0); R=np.r_[R[cKDTree(ed).query(R)[0]>gap*.6],ed]; R=R[np.where(R[:,2]<EAR[H.who][1],ear_r(H,R,.0010)[0],ear_r(H,R,.0085)[0])>1]; d=np.maximum(edge_dist(H,R),0); N=H.skull_n(R-C0); o=out(R,d)*st(.95,1.25,ear_r(H,R)[0]); m=(o>.0035)|(li==len(layers)-1); R,d,N,o=R[m],d[m],N[m],o[m]; n=len(R)
        big=rng.uniform(.78,1.28,n)*sc*(.76+.24*st(.0,.020,d)); P=R+N*(np.maximum(o*k+rng.normal(0,.0020,n)*(o>.006),.0008))[:,None]; On=nrm(N+.35*nrm(P-C0-[0,.012,-.012])); t1=nrm(flat(rng.normal(0,1,(n,3)),On)); le=rng.normal(0,tilt,n)[:,None]; t2=np.cross(On,t1); t1b=nrm(t1*np.cos(le)+On*np.sin(le)); u=np.linspace(0,1,24)[None]; an=rng.uniform(0,6.28,n)[:,None]+u*arc_*rng.uniform(.8,1.15,n)[:,None]; rr=(r*big)[:,None]*(1-.42*u)
        Q=P[:,None]+t2[:,None]*(np.cos(an)*rr)[...,None]+t1b[:,None]*(np.sin(an)*rr)[...,None]+On[:,None]*((u-.5)*.0030*big[:,None]+.0010)[...,None]; ce=P[:,None]; c=tresses(H,Q,w*big,rng.choice(strip,n),th=th,seg=seg,arch=arch,out=lambda q_,On=On,ce=ce:nrm(nrm(q_-ce)*.45+On[:,None]*.9),seed=seed+li,even=.0,root=.75,tip=.45,taper=.6,belly=.2,gap=.36,rise=.001,loose=.12,round_=.95,v=(.02,.62)); c['crest']*=li_; ms.append(c)
    return ms
