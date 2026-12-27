"""Every garment. Run: python3 wardrobe.py him.tee her.jeans ..."""
from trims import *
import sys
FITS={}
def fit(who):
    if who not in FITS: FITS[who]=Fit(who)
    return FITS[who]
def cutout(s,g,cuts,n=1,step=1,lo=None):
    V,F_=surface(g,step,lo=lo)
    for c in cuts: V,F_=split(V,F_,c(V),'pos')[:2]
    V,F_=biggest(V,F_,n); return evenloop(V,F_),F_
def on_arm(s,c): return (c[:,1]>s.arm['L'][2][1]-.07)&(sample(np.minimum(s.f['armL'],s.f['armR']),c)<sample(s.f['torso'],c)+.012*np.clip((c[:,1]-s.shy+.05)/.05,0,1))
def top_charts(s,V,F_,sleeves=True,inset=0.,tilt=22):
    if not sleeves: V,F_,(fr,)=smooth_labels(V,F_,[lambda P:P[:,2]-s.zmid(P[:,1])]); return V,F_,fr*1
    q=ndi.gaussian_filter(np.clip(s.f['torso'],-.15,.15)-np.clip(np.minimum(s.f['armL'],s.f['armR']),-.15,.15),.012/H); under=lambda P:np.minimum(sample(q,P)+.012*np.clip((P[:,1]-s.shy+.05)/.05,0,1),P[:,1]-s.arm['L'][2][1]+.07)   # (where `on_arm` ends: cut as a line, or the seam under the arm is all steps)
    V,F_,(arm,fr,le)=smooth_labels(V,F_,[lambda P:smin(s.armhole(P,inset,tilt),under(P),.030),s.front,lambda P:P[:,0]])
    return V,F_,np.where(arm,2+fr*1+le*2,fr*1)
UPS=lambda V:{k:-np.abs(V[:,0]) for k in(2,3,4,5)}
def limb(s,V,poly):
    return np.where(V[:,0]>0,s.along(V,poly['L'])[0],s.along(V,poly['R'])[0])
def pit(s,V): a=s.arm['L'][0]; return np.linalg.norm(V-np.c_[np.sign(V[:,0])*(a[0]-.02),np.full(len(V),a[1]-.075*s.h),np.full(len(V),a[2])],axis=1)
def sleeve_points(F_,lab,n):
    o=np.zeros(n,bool); o[F_[(lab>=2)&(lab<6)]]=True; return o
def top_loops(s):
    def w(q):
        c=q.mean(0)
        if c[1]>s.shy-.03 and abs(c[0])<.05: return 'neck'
        return 'hem' if abs(c[0])<.08 else 'cuff'
    return w
def lie_down(s,X,F_,near=.0028,full=.006,far=.050):
    """what is held up by thin straps lies on the skin along its top edge: `near` it as far down as `full`, and as it was made from `far` on. (It hung straight down from the bust's highest place to the edge and stood off there by 15 mm: from the side one looked in behind the far cup.) Between the breasts it still goes across, but no longer as a board"""
    over=skin_under(s); top=np.concatenate([l for l in loops(F_) if X[l,1].mean()>s.waisty+.05]); d=cKDTree(X[top]).query(X)[0]; k=1-ease01(full,far,d)
    A=adj(len(X),F_); D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1)); L=D@A; X0=X; h,G=over(X); G=calm(G,F_,np.ones(len(X)),40); n=max(6,int((.022/np.median(np.linalg.norm(X[F_[:,0]]-X[F_[:,1]],axis=1)))**2)); print('lies down: evened over',n)
    def even(v,m): 
        for _ in range(m): v=L@v
        return v
    m=np.zeros(len(X))
    for r in range(5): h,_=over(X); m=m+even(np.clip(h-near,-.010,.012)*k,n if r<4 else n//3); m=np.maximum(m,0); X=X0-G*m[:,None]
    for r in range(4): h,_=over(X); need=np.maximum(0,near*.7-h)*(k>0); m=m-np.maximum(even(need,4),need*.7); X=X0-G*m[:,None]
    s.lies=1-ease01(0.,far,d)   # (how much each point does: the game lays it on her again when she is another shape)
    return evenloop(X,F_,16)
def skin_under(s,wide=.012):
    """how far off the skin itself each point is, and which way is out there. (The field cloth is made on, s.f['all'], is filled out round the bust)"""
    B=body(s.who); T=B.T; u=np.unique(T); N=normals(B.V,T)[u]; V=B.V[u]; t=cKDTree(V)
    def over(P): d,i=t.query(P,k=24); w=np.exp(-((d-d[:,:1])/wide)**2); w/=w.sum(1,keepdims=True); n=(N[i]*w[...,None]).sum(1); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); return ((P[:,None]-V[i])*n[:,None]*w[...,None]).sum((1,2)),n
    return over
def upper(who,key,ease,arm_ease,sig,slope,sleeve,hem,neck,extra,skin=.005,sew=None,fabric='cotton',target=9000,meta=None,tilt=22,inset=0.,sleeves=True,extra_cuts=(),blend=.03,arm_sig=.012,parts=None,part=None,loose=True,field=None,high=.008,rise=None,drop=0.,drape=None,lies=False,**kw):
    """extra(s,V): its folds, how far out of the plain shape each point is"""
    s=fit(who); meta=meta or {}; tucked=meta.get('tucks'); over_=None if tucked else worn(who,['jeans','trousers']); g=s.top(ease=ease,arm_ease=arm_ease,sig=sig,slope=slope,rise=rise,sleeves=sleeves is True,blend=blend,arm_sig=arm_sig,high=high,loose=loose,over=over_,drop=drop); g=field(s,g) if field else g
    cuts=[lambda P:s.ring(P,**neck)]+([lambda P:s.sleeve_cut(P,sleeve)] if sleeves is True else [])+[lambda P:P[:,1]-hem(s,P)]+list(extra_cuts)
    V,F_=cutout(s,g,cuts); V,F_,lab=top_charts(s,V,F_,sleeves is True,inset,tilt); V0_=V.copy(); edge=cKDTree(V[np.concatenate([l for l in loops(F_) if V[l,1].mean()>s.waisty])]).query(V)[0]
    b=s.f['all'] if over_ is None else np.minimum(s.f['all'],over_+.0005); X=settle(V,F_,extra(s,V),b,skin if callable(ease) else min(skin,ease-.0012),pin=1-ease01(.0,.035,edge)); X=drape(s,X,F_,b) if drape else X; X=calm(X,F_,.8*gauss(pit(s,V),.045*s.h),8); X=evenloop(X,F_,10); X=lie_down(s,X,F_) if lies else X
    return finish(who,key,X,F_,lab,up=UPS(V),flat_from=V0_,target=target,fabric=fabric,shade=(lambda c:sew(s,Sew(c,X,F_,top_loops(s)))) if sew else None,meta={'slot':'top','sleeveless':int(sleeves!=True),**meta},extra_parts=parts(s,X,F_) if parts else (),part=part(s,X) if part else None,sleeve=sleeve_points(F_,lab,len(X)) if sleeves is True else None,on_skin=s.lies if lies else False,**kw)

def sleeve_t(s,V):
    """how far down the sleeve, 0 on the trunk"""
    t=limb(s,V,s.arm); return np.where((np.abs(V[:,0])>s.arm['L'][0][0]*.90)&on_arm(s,V),np.maximum(t,0),0)
def round_(s,V):
    """a trunk laid out flat: metres round it from the middle of the front (the way they face; their left is +), and up. And how far round in degrees"""
    y=V[:,1]; th=np.degrees(np.arctan2(V[:,0],V[:,2]-s.zmid(y))); return np.c_[np.radians(th)*.155*s.h,y],th
def folds(s,V,side=.0045,pull=.0030,waist=.0030,bust_=.0045,elbow=.0040,wrist=.0030,upper_=.0025,seed=1,low=0.):
    """a top's folds: down its sides from the armpits, pulls at the arm, the small of the back, under the bust; across the bend of the elbow and above the wrist. low: how far up from the hips they end"""
    h=s.h; U,th=round_(s,V); t=sleeve_t(s,V); k=.155*h; hip,sh=s.hipy,s.shy; yy=lambda v:hip+(low+(1-low)*v)*(sh-hip); P=lambda a,v:(np.radians(a)*k,yy(v)); L=[]
    for q in(1,-1):
        L+=[([P(q*88,.74),P(q*80,.42),P(q*84,.02)],side,.017),([P(q*66,.62),P(q*56,.36),P(q*58,.04)],side*.8,.019),([P(q*118,.70),P(q*132,.42),P(q*128,.05)],side*.9,.019),([P(q*152,.52),P(q*160,.30),P(q*156,.06)],side*.5,.020)]
        L+=[([P(q*66,.92),P(q*52,.74),P(q*42,.50)],pull,.013),([P(q*114,.92),P(q*130,.76),P(q*140,.54)],pull,.014)]
        L+=[([P(q*80,.36),P(q*108,.25),P(q*142,.24)],waist,.011),([P(q*88,.25),P(q*118,.15),P(q*154,.15)],waist*.7,.013)]
        if s.who=='her' and bust_: b=bust(s); a=np.degrees(np.arctan2(b[0],b[2]-s.zmid(np.array([b[1]]))[0])); v=(b[1]-.045-hip)/(sh-hip); L+=[([P(q*a,v),P(q*(a-3),v*.5),P(q*(a-7),.0)],bust_,.019),([P(q*(a+24),v),P(q*(a+20),v*.5),P(q*(a+15),.02)],bust_*.7,.018)]
    on=ease01(0,.10,t); d=lines(U,L,.006,seed)*(1-on)*ease01(sh+.02,sh-.06,U[:,1])
    if t.max()>.2:
        for q,(n,sg) in enumerate((('L',1),('R',-1))):
            a=s.arm[n]; e=a[1]-a[0]; e2=a[2]-a[1]; l1,l2=np.linalg.norm(e),np.linalg.norm(e2); e,e2=e/l1,e2/l2; low_=t>1; o=np.where(low_[:,None],a[1],a[0]); d_=np.where(low_[:,None],e2,e); v=V-o; v=v-(v*d_).sum(1,keepdims=True)*d_; out=np.array([sg*1.,.45,0]); out=out-(d_@out)[:,None]*d_; out/=np.linalg.norm(out,axis=1,keepdims=True); f_=np.cross(d_,out)*sg; f_=np.where(f_[:,2:3]<0,-f_,f_); ph=np.arctan2((v*f_).sum(1),(v*out).sum(1)); W=np.c_[ph*.055*h,np.where(low_,l1+(t-1)*l2,t*l1)]; Q=lambda p,v:(np.radians(p)*.055*h,v*l1 if v<1 else l1+(v-1)*l2)   # (0 outside, 90 the front, where an elbow bends)
            E=[([Q(-150,.16),Q(-110,.34),Q(-50,.46)],upper_,.011),([Q(150,.14),Q(110,.30),Q(40,.44)],upper_,.011),([Q(172,.40),Q(130,.58),Q(70,.66)],upper_*.7,.011)]
            E+=[([Q(20,.86),Q(85,.95),Q(158,.88)],elbow*.8,.008),([Q(12,1.0),Q(85,1.02),Q(165,1.0)],elbow,.008),([Q(24,1.14),Q(85,1.09),Q(160,1.15)],elbow*.8,.008),([Q(-30,.99),Q(-90,1.04),Q(-140,.96)],elbow*.3,.012)]
            E+=[([Q(-60,1.66),Q(20,1.72),Q(110,1.66)],wrist,.007),([Q(150,1.76),Q(210,1.80),Q(290,1.74)],wrist,.007),([Q(40,1.84),Q(110,1.86),Q(190,1.82)],wrist*.8,.006),([Q(-150,1.52),Q(-90,1.58),Q(-20,1.54)],wrist*.6,.009)]
            m=(V[:,0]*sg>0); d=d+np.where(m,lines(W,E,.004,seed+7+q)+lines(W+[2*np.pi*.055*h,0],E,.004,seed+7+q),0)*on
    return d
def lap_points(who): return (lambda X:(X[:,1]<fit(who).hipy+.17)&(X[:,2]>-.01),.020)   # (finer where it bends over a lap: `dense` of garment.finish)
def let_fall(who,more=.10,long=0.,arm=.8,stiff=.35,grav=.00010,steps=300,iters=40,skin=.006,noise=.004,seed=4,wide=60,band=0.,cuff=0.,down=False,over_bust=.004,from_=(-.01,.10),flat=None,held=None):
    """`drape` for a loose top: really let fall, as cloth, held at the shoulders. more: how much more of it there is round them than the shape has; long: and from top to bottom, which sinks on to a band that holds it.
    arm: how much of that the sleeves have. band, cuff: how high a knitted band at the hem and at the wrists is, which stays where it is. down: a sleeve's cloth is measured down the arm (long ones), not straight down. from_: how far under the shoulders the extra cloth begins, and is all there. flat(s,X): 0 .. 1, where it stays without folds (under a pocket). held(s): how high the waistband is that it is tucked into: from there down it stays as it is, and there is no more cloth than that"""
    def go(s,X,F_,b):
        L=loops(F_); y=X[:,1]; ax=np.tile([0.,1.,0.],(len(X),1)); on=ease01(s.shy-from_[0],s.shy-from_[1],y); t=sleeve_t(s,X); w=np.maximum(on,ease01(0,.10,t)*arm); yh=held(s) if held else -9.; w=np.where(t>0,w,w*ease01(yh,yh+.07,y))
        if who=='her' and over_bust is not None:   # (over the chest it lies on one even, rounded shape, as over what is worn beneath it, and not in between)
            c=bust(s)[1]; r=ndi.gaussian_filter(taut(s.torso(),c-.10,c+.13,s.X),[.016/H,.022/H,.012/H]); k=ease01(c-.095,c-.05,s.Y)*ease01(c+.12,c+.06,s.Y); b=np.minimum(b,np.where(k>0,r+over_bust+(1-k)*.03,.09)).astype(np.float32)
        if down:
            for n,q in(('L',1),('R',-1)): a=s.arm[n]; m=(t>0)&(X[:,0]*q>0); ax[m]=np.where((t[m]<1)[:,None],a[1]-a[0],a[2]-a[1])
        near=lambda ok:cKDTree(np.concatenate([X[l] for l in L if ok(X[l].mean(0))])).query(X)[0]; mid=lambda c:abs(c[0])<.05
        pin=(y>s.shy+.012)|(near(lambda c:mid(c) and c[1]>s.waisty)<.022)
        if held: pin|=(t<=0)&(y<yh)
        if band: pin|=near(lambda c:mid(c) and c[1]<s.waisty)<band
        if cuff: pin|=near(lambda c:not mid(c))<cuff
        Y=drop(who,X,F_,(w*long,w*more,ax),stiff=stiff,grav=grav,steps=steps,iters=iters,skin=skin,pin=pin,noise=noise,seed=seed,wide=wide,g=b); Y=soften(Y,F_,3); Y=calm(Y,F_,flat(s,Y),60) if flat else Y
        if held: k=np.where(t>0,1,ease01(yh-.015,yh+.010,y))[:,None]; Y=X+(Y-X)*k   # (what is in the trousers lies as it was made, or it comes through them)
        if who!='her' or over_bust is None: return Y
        p=bust(s); m=np.maximum(gauss(np.linalg.norm(Y-p,axis=1),.050),gauss(np.linalg.norm(Y-p*[-1,1,1],axis=1),.050)); return calm(Y,F_,np.clip(1.6*m,0,1),40)
    return go
def into_waistband(held,**kw):
    """`field` for a loose top that is tucked in: from the waistband down it is as close to them as `kw` says (Suit.top), or it comes through the trousers"""
    def go(s,g): k=ease01(held(s)-.005,held(s)+.050,s.Y); return g*k+s.top(**kw)*(1-k)
    return go
def let_swing(who,more=.16,stiff=.5,grav=.00010,steps=300,iters=40,skin=.007,noise=.010,seed=4,wide=110,arm=.10):
    """`drape` for the skirt of a dress, or a skirt: let fall as cloth from its waist (y0), with more cloth round it the further down, so that it lies in folds of its own. arm: how much more the sleeves have"""
    def go(s,X,F_,b,y0):
        y=X[:,1]; t=sleeve_t(s,X); w=more*ease01(y0-.005,y0-.10,y)*(t<=0)+arm*ease01(0,.10,t); ax=np.tile([0.,1.,0.],(len(X),1))
        for n,q in(('L',1),('R',-1)): a=s.arm[n]; m=(t>0)&(X[:,0]*q>0); ax[m]=np.where((t[m]<1)[:,None],a[1]-a[0],a[2]-a[1])
        Y=drop(who,X,F_,(w*0,w,ax),stiff=stiff,grav=grav,steps=steps,iters=iters,skin=skin,pin=(t<=.02)&(y>y0-.006),noise=noise,seed=seed,wide=wide,g=b); return soften(Y,F_,3)
    return go
def let_hang(who,more=.10,long=0.,stiff=.5,grav=.00010,steps=300,iters=40,skin=.005,noise=.003,seed=5,wide=100,cuff=0.,from_=(.05,.16)):
    """`drape` for wide trousers: the legs let fall as cloth from the seat, with more cloth round each than its shape has. long: and down it, which sinks towards the shoe. cuff: how high a hem is that keeps its shape. from_: how far under the waist (y0) the extra cloth begins, and is all there"""
    def go(s,X,F_,b,y0):
        y=X[:,1]; on=ease01(y0-from_[0],y0-from_[1],y); ax=np.tile([0.,1.,0.],(len(X),1)); low=s.crotch-.03
        for n,q in(('L',1),('R',-1)): a=s.leg[n]; m=(y<s.crotch)&(X[:,0]*q>0); ax[m]=np.where((y[m]>a[1][1])[:,None],a[0]-a[1],a[1]-a[2])
        pin=y>y0-from_[0]
        if cuff: pin|=cKDTree(np.concatenate([X[l] for l in loops(F_) if X[l,1].mean()<s.crotch])).query(X)[0]<cuff
        Y=drop(who,X,F_,(on*long,on*more,ax),stiff=stiff,grav=grav,steps=steps,iters=iters,skin=skin,pin=pin,noise=noise,seed=seed,wide=wide,g=b); m=y<low; q=np.sign(X[:,0]); Y[m,0]=q[m]*np.maximum(Y[m,0]*q[m],np.minimum(X[m,0]*q[m],.003))   # (neither leg's cloth goes into the other's)
        return soften(Y,F_,3)
    return go
def tee(who):
    f=who=='her'
    def sew(s,w): w.seams(); w.hem('hem',.022,rows=2,light=-.05); w.hem('cuff',.02,rows=2,light=-.05); w.rib('neck',.018 if f else .02); return w.done()
    if f:   # a loose one: it falls from the chest and the shoulder blades, and what is too much of it lies in folds
        return upper(who,'tee',.011,(.011,.015,.016),.020,.21,.62,lambda s,P:s.hemy+.004,dict(rx=.088,rf=.11,rb=.07,front=.10),lambda s,V:folds(s,V,.0020,.0030,.0010,.0,upper_=.0045,seed=1),rise=.22,sew=sew,fabric='jersey',skin=.006,drop=.045,detail=.35,drape=let_fall(who),meta=dict(falls=1),arms=.075,dense=lap_points(who))
    return upper(who,'tee',.017,(.011,.015,.017),.020,.09,.68,lambda s,P:s.hemy,dict(rx=.082,rf=.105,rb=.07),lambda s,V:folds(s,V,.0020,.0030,.0010,.0,upper_=.0045,seed=2),rise=.20,sew=sew,fabric='jersey',skin=.006,drop=.045,detail=.35,drape=let_fall(who,.055,stiff=.55,from_=(.06,.30),wide=110),meta=dict(falls=1),arms=.075,dense=lap_points(who))
def jumper(who):
    f=who=='her'
    def sew(s,w): w.seams(.0010,.0025); w.rib('hem',.05,.0062,.0011,.0016); w.rib('cuff',.045,.0060,.0011,.0014); w.rib('neck',.024,.0056,.0010,.0016); return w.done()
    if f: return upper(who,'jumper',.014,(.012,.014,.008),.022,.21,1.93,lambda s,P:s.hemy-.005,dict(rx=.09,rf=.115,rb=.072,front=.10),lambda s,V:folds(s,V,.0020,.0030,.0015,.0,.0045,.0035,.0040,3,.10)-.0035*ease01(s.hemy+.085,s.hemy+.035,V[:,1])*(sleeve_t(s,V)<=0),rise=.24,skin=.0065,sew=sew,fabric='knit',arm_sig=.010,blend=.04,detail=.6,drop=.045,drape=let_fall(who,.08,.035,.8,stiff=.45,band=.045,cuff=.045,down=True,skin=.0065,seed=6,wide=90,over_bust=.006),meta=dict(falls=1),dense=lap_points(who))
    return upper(who,'jumper',.0185,(.0120,.0145,.0075),.022,.11,1.93,lambda s,P:s.hemy-.005,dict(rx=.080,rf=.100,rb=.070),lambda s,V:folds(s,V,.0020,.0030,.0015,.0,.0045,.0035,.0040,3,.10)-.0035*ease01(s.hemy+.085,s.hemy+.035,V[:,1])*(sleeve_t(s,V)<=0),rise=.20,skin=.0065,sew=sew,fabric='knit',arm_sig=.010,blend=.04,detail=.6,drop=.045,drape=let_fall(who,.045,.035,.8,stiff=.65,band=.045,cuff=.045,down=True,skin=.0065,seed=6,wide=140,from_=(.06,.28)),meta=dict(falls=1),dense=lap_points(who))

def round_bust(s,X,F_,it=18,wide=.085):
    """cloth over the bust is one even curve"""
    if s.who!='her': return X
    b=bust(s); d=np.linalg.norm(X-np.c_[np.sign(X[:,0])*b[0],np.full(len(X),b[1]),np.full(len(X),b[2])],axis=1); Y=calm(X,F_,np.clip((wide-d)/.04,0,1)*(X[:,2]>s.zmid(X[:,1])),it)
    if wide<.1 or not (d<.06).any(): return Y
    N_=normals(Y,F_); N_=calm(N_,F_,np.ones(len(X)),30); N_/=np.linalg.norm(N_,axis=1,keepdims=True); need=((X-Y)*N_).sum(1)   # and never nearer to her than it was: the whole curve moves out
    for q in(1,-1): m=(X[:,0]*q>0)&(d<.06); h=max(0,need[m].max()+.001); Y=Y+N_*(h*sm(wide+.01,.035,d)*(X[:,0]*q>0)*sm(0,.03,X[:,0]*q))[:,None]; print('bust lifted %.1f mm'%(h*1000))
    for _ in range(3): q=np.maximum(0,((X-Y)*N_).sum(1)); Y=Y+N_*np.maximum(q,calm(np.repeat(q[:,None],3,1),F_,np.ones(len(X)),12)[:,0])[:,None]   # anywhere else that sank comes back out
    return Y
# ---------- legs ----------
def leg_loops(s):
    return lambda q:'waist' if q[:,1].mean()>s.crotch else 'cuff'
def leg_cut(s,P,end):
    t=np.where(P[:,0]>0,s.along(P,s.leg['L'])[0],s.along(P,s.leg['R'])[0]); return np.where(P[:,1]<s.crotch-.0,(end-t)*np.linalg.norm(s.leg['L'][1]-s.leg['L'][0]),9.)
def waistline(s,y,dip=.012): return lambda P:(y-dip*sm(-.05,.10,P[:,2]))-P[:,1]
def leg_folds(s,V,wy,crotch=.0028,knee=.0030,ankle=.0050,side=.0020,seat=.0025,seed=2):
    """trousers' folds: fans from the crotch, across the back of the knee, under the seat, one long soft one down the shin, and where the leg rests on the shoe"""
    h=s.h; t=limb(s,V,s.leg); d=np.zeros(len(V)); y=V[:,1]
    for q,(n,sg) in enumerate((('L',1),('R',-1))):
        a=s.leg[n]; cx=np.interp(y,[a[2][1],a[1][1],a[0][1]],[a[2][0],a[1][0],a[0][0]]); cz=np.interp(y,[a[2][1],a[1][1],a[0][1]],[a[2][2],a[1][2],a[0][2]]); ph=np.arctan2((V[:,0]-cx)*sg,V[:,2]-cz); r=.075*h; U=np.c_[ph*r,y]; ky,ay,cy=a[1][1],a[2][1],s.crotch; Q=lambda p,v:(np.radians(p)*r,v)   # (0 the front, 90 outside, -90 the inside of the leg)
        L=[([Q(-62,cy+.005),Q(-20,cy+.035),Q(36,cy+.030)],crotch,.010),([Q(-60,cy-.030),Q(-18,cy-.010),Q(30,cy-.030)],crotch*.9,.011),([Q(-52,cy-.075),Q(-18,cy-.075),Q(16,cy-.12)],crotch*.6,.013)]
        L+=[([Q(196,cy-.02),Q(160,cy-.055),Q(118,cy-.045)],seat,.012),([Q(200,cy-.075),Q(165,cy-.115),Q(128,cy-.12)],seat*.7,.014)]
        L+=[([Q(108,ky+.075),Q(160,ky+.030),Q(222,ky+.020)],knee,.012),([Q(116,ky-.045),Q(168,ky-.030),Q(236,ky+.015)],knee*.8,.012)]
        L+=[([Q(20,ky-.06),Q(26,(ky+ay)/2),Q(18,ay+.12)],side,.016),([Q(150,ky-.09),Q(158,(ky+ay)/2),Q(150,ay+.10)],side,.018)]
        if ankle: L+=[([Q(-80,ay+.105),Q(-15,ay+.052),Q(62,ay+.066)],ankle,.011),([Q(-20,ay+.108),Q(38,ay+.092),Q(110,ay+.150)],ankle*.8,.013),([Q(130,ay+.040),Q(180,ay+.080),Q(226,ay+.120)],ankle*.55,.014)]
        m=V[:,0]*sg>0; d+=np.where(m,lines(U,L,.005,seed+q)+lines(U+[2*np.pi*r,0],L,.005,seed+q),0)
    return d*ease01(wy-.05,wy-.11,y)*np.where(y>cy,ease01(0,.03,np.abs(V[:,0])),1)
def bridged(s,X,F_,much=.8,up=.10,down=.20,step=.008):
    """what is tight goes straight over the fold under the seat, and not down into it: behind, from the seat to the thigh, most of the way out to a line drawn over the hollow"""
    N=normals(X,F_); bk=ease01(.15,.55,-N[:,2]); y0,y1=s.crotch-down,s.crotch+up; on=(bk>0)&(X[:,1]>y0)&(X[:,1]<y1); xs=np.arange(-.20,.2001,step); ys=np.arange(y0,y1+step/2,step)
    t=cKDTree(X[on][:,:2]); gx,gy=np.meshgrid(xs,ys); d,k=t.query(np.stack([gx,gy],-1),k=6); w=np.exp(-(d/step)**2)+1e-12; Z=(X[on][:,2][k]*w).sum(-1)/w.sum(-1); far=d[...,0]>.012; Out=np.zeros_like(Z)
    for c in range(len(xs)):
        if far[:,c].all(): continue
        z=Z[:,c]; h=[]   # (the line: the outermost points, joined)
        for q in range(len(ys)):
            while len(h)>1 and (z[h[-1]]-z[h[-2]])*(q-h[-2])>=(z[q]-z[h[-2]])*(h[-1]-h[-2]): h.pop()
            h.append(q)
        Out[:,c]=np.maximum(0,z-np.interp(np.arange(len(ys)),h,z[h]))*~far[:,c]
    Out=ndi.gaussian_filter(Out,(1.2,1.5)); a=ndi.map_coordinates(Out,[(X[:,1]-y0)/step,(X[:,0]-xs[0])/step],order=1,mode='constant'); X=X.copy(); X[:,2]-=np.minimum(a,.030)*much*bk; return X
def lower(who,key,ease,hip_ease,sig,slope,end,waist,extra,skin=.004,sew=None,fabric='cotton',target=9000,meta=None,pinw=.035,blend=.025,soft=1,cuffy=None,dip=.012,parts=None,slot='bottom',leg=None,snug=False,old=None,up_=.034,drape=None,gusset=0,apart=0,**kw):
    """leg: half of how wide a leg is at the knee and at the hem. old: made to fall instead (the underwear's shorts), with these numbers for cloth.drop. gusset: how much lower the leg of very short trousers is cut between the thighs, so that they stay whole there. apart: half of the gap between two wide legs at the hem; without it they touch, and are one wall between the thighs all the way down"""
    s=fit(who); g=s.legsfield(ease,sig,slope,hip_ease,blend,None,leg)
    if apart: g=np.maximum(g,apart*np.clip((s.crotch-.012-s.Y)/.05,-1,1)-np.abs(s.X))
    wy=waist(s); up_=0 if snug else up_; az=s.leg['L'][2][2]; cuts=[waistline(s,wy,dip),(lambda P:P[:,1]-cuffy(s,P)-up_*sm(az-.050,az+.078,P[:,2])) if cuffy else (lambda P:leg_cut(s,P,end)+gusset*(1-sm(.018,.055,np.abs(P[:,0]))))]
    V,F_=cutout(s,g,cuts); lz=lambda P:P[:,2]-np.interp(P[:,1],[s.leg['L'][2][1],s.leg['L'][1][1],s.crotch,s.waisty+.1],[s.leg['L'][2][2]-.012,s.leg['L'][1][2]-.012,s.leg['L'][0][2]-.018,s.leg['L'][0][2]-.005])
    V,F_,(le,fr)=smooth_labels(V,F_,[lambda P:P[:,0],lz]); lab=le*1+fr*2; V0_=V.copy()
    if old: X=soften(evenloop(drop(who,V,F_,extra(s,V),skin=skin,pin=V[:,1]>wy-pinw-dip,**old),F_,26),F_,soft)
    else: b=np.where(s.Y<.13,.09,s.f['all']); X=settle(V,F_,extra(s,V,wy),b,skin); X=evenloop(drape(s,X,F_,b,wy) if drape else X,F_,10); X=bridged(s,X,F_) if snug else X
    return finish(who,key,X,F_,lab,flat_from=V0_,target=target,fabric=fabric,shade=(lambda c:sew(s,Sew(c,X,F_,leg_loops(s)),wy)) if sew else None,meta=dict(slot=slot,**(meta or {})),extra_parts=parts(s,X,F_,wy) if parts else (),**kw)
def jeans(who):
    f=who=='her'
    def sew(s,w,wy):
        gold=.20; x,y,z=w.x,w.y,w.z; ax=np.abs(x); fr=(w.lab>=2); bk=(w.lab<2)&(w.lab>=0); h=s.h
        t=np.where(x>0,s.along(w.P,s.leg['L'])[0],s.along(w.P,s.leg['R'])[0]); cx=np.interp(y,[s.leg['L'][2][1],s.leg['L'][1][1],s.leg['L'][0][1]],[s.leg['L'][2][0],s.leg['L'][1][0],s.leg['L'][0][0]]); mid=np.exp(-((ax-cx)/.045)**2)
        w.sh+=np.where(fr,.07*mid*(gauss(t-.55,.45)+.3*gauss(t-1.05,.2)),.045*mid*gauss(t-.02,.2)+.02*mid*gauss(t-.9,.3)); w.sh-=.006*np.abs(w.noise(.05,1))+.008*np.abs(w.noise(.004,2))
        w.sh+=np.clip(w.ao-.85,-.4,.07)*.35
        w.seams(.0008,.0016); w.stitch(w.seam,y,.0035,gold*.8,m=((ax>.10*h)|(y<s.crotch))*(y<wy-.04))
        d,a=w.edge('waist'); band=1-sm(.0385,.0405,d); w.h+=band*.0012; w.sh-=band*.05; w.stitch(d,a,.0365,gold); w.stitch(d,a,.0035,gold)
        w.hem('cuff',.018,light=gold,thick=.0009)
        fl=fr&(x>0); c=ridge(x,.030,.0011)*(y<wy-.042)*(y>wy-.165); lowc=ridge(np.hypot(x/.030,(y-(wy-.165))/.030),1,.04)*(y<=wy-.165); w.sh+=np.where(fl,(c+lowc)*gold,0); w.h-=np.where(fl,ridge(x,.0,.0016)*.0010*(y>wy-.19),0)
        q=np.hypot(ax-.165*h,wy-.04-y); cur=np.abs(q-.082*h); m=fr&(y<wy-.036)&(ax<.166*h); w.sh+=np.where(m,ridge(cur,.003,.0011)*gold+ridge(cur,.009,.0011)*gold*.9,0); w.h+=np.where(m&(q>.082*h),.0010,0)
        yt=wy-.105; X0=.088*h; W_=.066*h; H_=.135*h; u=(ax-X0)/W_; v=(yt-y)/H_; inside=np.minimum.reduce([(1-np.abs(u))*W_,v*H_,((1.0-.16*np.abs(u))-v)*H_]); m=bk; w.h+=np.where(m,sm(0,.0015,inside)*.0012,0); w.sh+=np.where(m,ridge(inside,.003,.0011)*gold+ridge(inside,.0095,.0011)*gold*.9+ridge(v*H_,.016,.0011)*(np.abs(u)<1)*gold,0); w.sh-=np.where(m,ridge(inside,0,.0018)*.10,0)
        yk=wy-.052-.030*(1-ax/(.17*h)); yo=np.abs(y-yk); w.sh+=np.where(bk,ridge(yo,.0,.0011)*gold+ridge(yo,.006,.0011)*gold,0); w.h-=np.where(bk,ridge(yo,.003,.002)*.0006,0)
        return w.done()
    def parts(s,X,F_,wy): return loops_on_band(s,X,F_,wy)+[button(X,F_,np.array([.004,wy-.030,.5]),.0085)]
    return lower(who,'jeans',(.005,.007,.010) if f else (.009,.011,.012),.005 if f else .007,.012,.30,1.93,lambda s:s.waisty-(.005 if f else .035),lambda s,V,wy:leg_folds(s,V,wy,.0026,.0020,.0046 if not f else .0036,seed=3 if f else 4),sew=sew,fabric='denim',leg=(.064,.055) if f else (.077,.066),cuffy=lambda s,P:.060,parts=parts,target=9500,detail=.55,q=94)
def trousers(who):
    f=who=='her'
    def sew(s,w,wy):
        x,y=w.x,w.y; ax=np.abs(x); fr=w.lab>=2; bk=(w.lab<2)&(w.lab>=0); h=s.h; w.seams(.0006,.0014); d,a=w.edge('waist'); w.h+=(1-sm(.0385,.0400,d))*.0009; w.sh-=ridge(d,.0395,.0012)*.12; w.hem('cuff',.03,light=-.02,thick=.0004)
        t=np.where(x>0,s.along(w.P,s.leg['L'])[0],s.along(w.P,s.leg['R'])[0]); cx=np.interp(y,[s.leg['L'][2][1],s.leg['L'][1][1],s.leg['L'][0][1]],[s.leg['L'][2][0],s.leg['L'][1][0]-.002,s.leg['L'][0][0]-.004]); m=np.where(y<s.crotch+.05,1,sm(s.hipy+.05,s.crotch+.05,y)); w.h+=ridge(ax,cx,.006)*.0018*m*np.where(fr|bk,1,0); w.sh+=ridge(ax,cx,.002)*.03*m
        p=(ax-.118*h)-.28*(wy-.045-y)*0-((wy-.045)-y)*.24; mp=fr&(y<wy-.043)&(y>wy-.20); w.sh-=np.where(mp,ridge(p,0,.0012)*.16,0); w.h-=np.where(mp,ridge(p,0,.0016)*.0010,0); w.h-=np.where(fr&(x>0),ridge(x,.0,.0016)*.0010*(y>wy-.19),0); w.sh-=np.where(fr&(x>0)&(y>wy-.17)&(y<wy-.04),ridge(x,.032,.0009)*.05,0)
        bp=bk&(ax>.045*h)&(ax<.145*h); w.sh-=np.where(bp,ridge(y,wy-.105,.0013)*.18,0); w.h-=np.where(bp,ridge(y,wy-.105,.0018)*.0010,0); return w.done()
    return lower(who,'trousers',(.007,.010,.010) if f else (.010,.012,.012),.005 if f else .008,.014,.26,1.955,lambda s:s.waisty+(.0 if f else .010),lambda s,V,wy:leg_folds(s,V,wy,.0020,.0018,.0042 if not f else .0030,.0,seed=5 if f else 6),sew=sew,fabric='wool',leg=(.070,.064) if f else (.086,.074),cuffy=lambda s,P:.052,parts=lambda s,X,F_,wy:loops_on_band(s,X,F_,wy)+[button(X,F_,np.array([.004,wy-.030,.5]),.0075)],target=9000,meta=dict(hard='#3a332c'),detail=.5)
def collar(X,F_,s,stand=.031,fall=.047,point=.026,gap=.010,part=0,n=56,lean=.35):
    """a shirt collar swept round the neck opening"""
    l=[l for l in loops(F_) if top_loops(s)(X[l])=='neck'][0]; P=X[l]; c=P.mean(0); an=np.arctan2(P[:,0]-c[0],P[:,2]-c[2]); 
    i0=np.argmin(np.abs(P[:,0])+np.where(P[:,2]>c[2],0,9)); P=np.roll(P,-i0,0)
    if P[4,0]<0: P=np.r_[P[:1],P[1:][::-1]]
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[P,P[:1]],axis=0),axis=1))]; P=np.r_[P,P[:1]]; t=np.linspace(gap*.5,L[-1]-gap*.5,n); Q=np.stack([np.interp(t,L,P[:,k]) for k in range(3)],1); Q=np.stack([ndi.gaussian_filter1d(Q[:,k],1.5,mode='nearest') for k in range(3)],1); u=np.linspace(0,1,n); fz=np.minimum(u,1-u)
    T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); O=Q-np.array([0,0,s.neck[2]+.012]); O[:,1]=0; O/=np.linalg.norm(O,axis=1,keepdims=True); up=np.array([0,1.,.12]); fr=np.clip(1-fz/.10,0,1); st=stand*(1-.42*fr**1.5)
    tan=T*np.where(u<.5,-1,1)[:,None]   # towards the front opening
    rows=[Q-up*.004+O*.0015, Q+up*(st*.55)[:,None]-O*.002, Q+up*(st*.95)[:,None]-O*(.0035)]
    top=Q+up*st[:,None]-O*.0015; rows+= [top+up*.0012+O*.002, top+O*.0055-up*.004]
    f_=fall+point*np.clip(1-fz/.16,0,1)**1.6; 
    for q in(.35,.7,1.): rows.append(top+O*(.0055+(.013+.008*fr)*q**.9)[:,None]-up*(f_*q)[:,None]+tan*(.016*np.clip(1-fz/.16,0,1)**1.4*q)[:,None]+(O*.0)) if False else rows.append(top+O*((.0065+(.019+.010*fr)*q**.8))[:,None]-up*(f_*q)[:,None]+tan*(.014*np.clip(1-fz/.16,0,1)**1.4*q)[:,None])
    # nothing inside the shoulders
    pass
    V=np.concatenate(rows); g=s.f['all']; lie=np.concatenate([np.full(n,.004)]*3+[np.full(n,.010)]*2+[np.full(n,.0165)]*(len(rows)-5)); 
    for _ in range(4): d=sample(g,V)-lie; G_=grad(g,V); G_/=np.maximum(np.linalg.norm(G_,axis=1,keepdims=True),1e-6); V=V+G_*np.maximum(-d,0)[:,None]
    m=len(rows); F2=[]
    for r in range(m-1):
        for i in range(n-1): a=r*n+i; F2+=[(a,a+1,a+n),(a+1,a+n+1,a+n)]
    F2=np.array(F2); k=len(F2)//2; a,b,d=V[F2[:,0]],V[F2[:,1]],V[F2[:,2]]; nn=np.cross(b-a,d-a); last=F2[-(n-1)*2:]; q=(np.cross(V[last[:,1]]-V[last[:,0]],V[last[:,2]]-V[last[:,0]])*np.repeat(O[:-1],2,0)).sum()
    if q<0: F2=F2[:,::-1]
    return dict(V=V,F=F2,part=part,light=True)
def shirt(who):
    f=who=='her'; end=1.17
    def sew(s,w):
        y,x=w.y,w.x; ax=np.abs(x); fr=w.lab==1; w.seams(.0006,.0014); w.stitch(w.seam,y,.0045,-.05); w.hem('hem',.008,light=-.04); d,a=w.edge('cuff'); b=1-sm(.052,.054,d); w.h+=b*.0030; w.h-=ridge(d,.026,.0022)*.0016; w.sh-=ridge(d,.053,.002)*.16; w.sh-=ridge(d,.026,.0014)*.09
        d,a=w.edge('neck'); w.sh-=ridge(d,.002,.002)*.05; p=1-sm(.0155,.0165,ax); w.h+=np.where(fr,p*.0011,0); w.sh-=np.where(fr,ridge(ax,.0165,.0012)*.09,0); w.stitch(np.where(fr,ax,9),y,.0120,-.05); w.h+=np.where(fr,np.sin(y/.016+2*np.sin(y/.05))*.0004*p,0)
        yk=s.shy+.012*s.h; w.sh-=np.where(w.lab==0,ridge(y,yk-.05*s.h,.0012)*.08,0); w.h-=np.where(w.lab==0,ridge(y,yk-.05*s.h,.0016)*.0006,0); return w.done()
    def parts(s,X,F_):
        from clothes import shirt_collar,placket; from pieces import Cloth; o=[shirt_collar(s,Cloth(X,F_),s.shy-.12*s.h,gap=.010,point=.026,spread_=.020)]; y0=X[[l for l in loops(F_) if top_loops(s)(X[l])=='neck'][0]]; y0=y0[y0[:,2]>s.neck[2]][:,1].min(); o.append(placket(s,y0,lie=.0066,low=.005 if f else .014))
        for i in range(6): y=y0-.012-i*.078*s.h; o.append(button(X,F_,np.array([0,y,.5]),.0052,n=10))
        return o
    hem=lambda s,P:s.hemy-.005*s.h+.035*s.h*sm(.06*s.h,.17*s.h,np.abs(P[:,0]))
    if f: return upper(who,'shirt',.0115,(.009,.013,.0095),.020,.21,end,hem,dict(rx=.074,rf=.09,rb=.062,front=.075,back=.03,vee=.035),lambda s,V:folds(s,V,.0018,.0030,.0010,.0,.0050,.0,.0040,4),rise=.22,skin=.0055,sew=sew,fabric='cotton',parts=parts,meta=dict(hard='#d9d3c6',falls=1),target=9000,detail=.45,drop=.045,drape=let_fall(who,.10,0.,.5,stiff=.55,cuff=.045,down=True,skin=.0055,seed=8,wide=80,from_=(.05,.20)),arms=.045,dense=lap_points(who))
    return upper(who,'shirt',.0145,(.0095,.0135,.0125),.019,.12,end,hem,dict(rx=.070,rf=.085,rb=.062,front=.070,back=.028,vee=.028),lambda s,V:folds(s,V,.0018,.0030,.0010,.0,.0050,.0,.0040,4),rise=.22,skin=.0055,sew=sew,fabric='cotton',parts=parts,meta=dict(hard='#d9d3c6',falls=1),target=9000,detail=.45,drop=.045,drape=let_fall(who,.06,0.,.8,stiff=.55,cuff=.045,down=True,skin=.0055,seed=8,wide=110,from_=(.06,.30)),arms=.045,dense=lap_points(who))

# ---------- dresses and skirts ----------
def dress_charts(s,V,F_,wy,sleeves,inset):
    if sleeves: V,F_,(arm,fr,le,up)=smooth_labels(V,F_,[lambda P:s.armhole(P,inset),s.front,lambda P:P[:,0],lambda P:P[:,1]-wy]); c=V[F_].mean(1); arm&=on_arm(s,c); return V,F_,np.where(arm,2+fr*1+le*2,np.where(up,fr*1,6+fr*1))
    V,F_,(fr,up)=smooth_labels(V,F_,[lambda P:P[:,2]-s.zmid(P[:,1]),lambda P:P[:,1]-wy]); return V,F_,np.where(up,fr*1,6+fr*1)
def sleeveless(s,P,inset,tilt,deep=None):
    """above 0 on the trunk's side of an armhole: a round hole about the arm where it leaves the shoulder"""
    a=s.arm['L'][0]; Q=np.c_[np.abs(P[:,0]),P[:,1:]]-a; e=np.array([np.cos(np.radians(24)),-np.sin(np.radians(24)),0]); u=Q@e; r=Q-u[:,None]*e; R=deep or (.090 if s.who=='him' else .076)*s.h; d=np.hypot(r[:,1]+r[:,0]*0,r[:,2]*.92)-R; f=-s.armhole(P,inset,tilt); k=.022; h=np.clip(.5+.5*(d-f)/k,0,1); return d*h+f*(1-h)+k*h*(1-h)
def gown(who,key,wy,flare,length,neck,sleeve=None,ease=.007,arm_ease=(.007,.010,.010),pleats=13,deep=.012,start=0.,above=None,slope=.55,rise=1.1,sew=None,fabric='cotton',cuts=(),slot='onepiece',hip=.010,inset=0.,sig=.018,target=11000,size=1024,armhole=None,parts=None,pinedge=None,seed=3,skin=.0045,drape=None,lies=False,**kw):
    """a dress, or a skirt (slot 'bottom'). above(s,V): the folds over the waist. pleats, deep: how many folds fall round the skirt, and how deep they are at its hem; start: how far down they begin"""
    s=fit(who); y0=wy(s); sk=s.skirtfield(y0,flare,.006,hip); zc=s.leg['L'][0][2]
    if slot=='onepiece':
        t=s.top(ease=ease,arm_ease=arm_ease,sig=sig,slope=slope,rise=rise,legs=True,loose=sleeve is not None,sleeves=sleeve is not None); t=np.pad(t,((0,0),(0,0),(sk.shape[2]-t.shape[2],0)),constant_values=.09); g=np.where(s.Y>y0,t,sk); w=np.exp(-((s.Y-y0)/.022)**2); g=g*(1-w)+ndi.gaussian_filter1d(g,2.6,axis=1)*w
    else: g=sk
    yl=length(s); c=[lambda P:P[:,1]-yl]+([lambda P:s.ring(P,**neck)] if neck else [])+([lambda P:s.sleeve_cut(P,sleeve)] if sleeve is not None else [])+([lambda P:sleeveless(s,P,*armhole)] if armhole else [])+[lambda P,q=q:q(s,P) for q in cuts]+([lambda P:(y0+.0)-P[:,1]] if slot!='onepiece' else [])
    V,F_=cutout(s,g,c,lo=LO-np.array([0,0,(g.shape[2]-N[2])*H])); V,F_,lab=dress_charts(s,V,F_,y0,sleeve is not None,inset) if slot=='onepiece' else (lambda r:(r[0],r[1],r[2][0]*1))(smooth_labels(V,F_,[lambda P:P[:,2]-zc+.012])); V0_=V.copy()
    y=V[:,1]; dn=np.clip((y0-y)/max(y0-yl,.1),0,1); dn=np.clip((dn-start)/(1-start),0,1); arm=sleeve_t(s,V)>0; d=np.where(arm,0,deep*flutes(np.arctan2(V[:,0],V[:,2]-zc),dn,pleats,seed)) if deep else np.zeros(len(V))
    if slot=='onepiece': d=d+(above or (lambda s,V:folds(s,V,.0030,.0026,.0030,.0040,seed=seed)))(s,V)*np.where(arm,1,ease01(y0-.012,y0+.030,y)); up_=[V[l] for l in loops(F_) if V[l,1].mean()>y0-.1]; edge=cKDTree(np.concatenate(up_)).query(V)[0]; pin=1-ease01(0,.035,edge)
    else: pin=ease01(y0-.075,y0-.035,y)
    if pinedge is not None: pin=np.maximum(pin,pinedge(s,V)*1.)
    lo_,hi_=min(skin+.004,hip-.0020),min(skin,ease-.0012); X=settle(V,F_,d,s.f['all'],hi_+(lo_-hi_)*sm(y0,y0-.05,y),pin=pin); X=calm(X,F_,.8*gauss(pit(s,V),.045*s.h),8) if sleeve is not None else X; X=drape(s,X,F_,s.f['all'],y0) if drape else X; X=evenloop(X,F_,10); X=lie_down(s,X,F_) if lies else X
    def lw(q): m=q.mean(0); return 'hem' if m[1]<y0-.1 else 'waist' if abs(m[1]-y0)<.03 else 'neck' if abs(m[0])<.05 and m[1]>s.shy-.12 else 'cuff'
    full_=covered(who,X,F_,margin=.075 if NEW else .030); keep=covered(who,X,F_,margin=.022); sv,sq=skin_faces(who); cy=sv[sq][...,1].max(1); keep&=cy>(X[:,1].min()+.035 if NEW else max(yl+.16,s.crotch-.12)); 
    if NEW:   # (sitting, only the hem uncovers more: nothing is left out nearer than a hand's breadth above it, as high as it hangs on that side. A wide skirt's edge is far from the leg, so how near it is says too little)
        q=X[np.concatenate([l for l in loops(F_) if lw(X[l])=='hem'])]; ce=sv[sq].mean(1); an=lambda P:np.arctan2(P[:,0],P[:,2]-zc); o=np.argsort(an(q)); hy=np.interp(an(ce),an(q)[o],ndi.maximum_filter1d(q[o][:,1],max(3,len(o)//12),mode='wrap'),period=2*np.pi); full_&=sv[sq][...,1].min(1)>hy+.085; full_|=keep&(cy>y0-.05)
    return finish(who,key,X,F_,lab,up=UPS(V),flat_from=V0_,target=target,fabric=fabric,shade=(lambda c:sew(s,Sew(c,X,F_,lw),y0)) if sew else None,meta=dict(slot=slot,sleeveless=int(sleeve is None),**kw.pop('meta',{})),cover=keep,cover2=full_,size=size,extra_parts=parts(s,X,F_) if parts else (),sleeve=sleeve_points(F_,lab,len(X)) if sleeve is not None else None,follows=dict(skirt=slot!='onepiece'),hem=.006 if NEW else .010,on_skin=s.lies if lies else False,**kw)
def dress(who):
    def sew(s,w,y0):
        w.seams(.0006,.0014); w.hem('hem',.020,light=-.04); w.hem('cuff',.010,light=-.04); w.hem('neck',.010,light=-.04); on=w.lab>5; w.h-=ridge(w.y,y0,.0016)*.0010; w.sh-=ridge(w.y,y0,.0016)*.10; g=np.arctan2(w.x,w.z-s.leg['L'][0][2]); w.h+=np.where(on&(w.y<y0-.01),np.sin(g*150+3*np.sin(g*23))*.0007*sm(.075,.012,y0-w.y),0); return w.done()
    return gown(who,'dress',lambda s:s.waisty+.018,lambda d:.05+.13*sm(.06,.34,d),lambda s:s.leg['L'][1][1]+.035,dict(rx=.088,rf=.10,rb=.07,front=.088,back=.045,vee=.055),.52,sew=sew,pleats=13,deep=.022,ease=.0065,arm_ease=(.009,.014,.014),seed=3,drape=let_swing(who,.10,noise=.004))
def evening(who):
    def sew(s,w,y0): 
        w.h-=ridge(w.seam,0,.0012)*.0004*(np.abs(w.y-y0)>.03); w.hem('hem',.012,light=-.03); w.hem('cuff',.008,light=-.03); w.hem('neck',.008,light=-.03); return w.done()
    return gown(who,'evening',lambda s:s.waisty+.004,lambda d:.05+.34*sm(.22,.75,d),lambda s:.105,dict(rx=.094 if NEW else .115,rf=.12,rb=.10,front=.105 if NEW else .095,back=.10,vee=.045),None,sew=sew,pleats=11,deep=.017,start=.30,hip=.0065,ease=.0050,fabric='crepe',armhole=(.026,8),target=12500,above=lambda s,V:folds(s,V,.0016,.0010,.0018,.0020,seed=5),seed=5,drape=let_swing(who,.12,stiff=.45,noise=.004,seed=5,wide=110))
def skirt(who):
    def sew(s,w,y0): w.seams(.0006,.0014); w.hem('hem',.022,light=-.04); d,a=w.edge('waist'); w.h+=(1-sm(.030,.0315,d))*.0011; w.sh-=ridge(d,.031,.0013)*.12; w.stitch(d,a,.004,-.04); return w.done()
    return gown(who,'skirt',lambda s:s.waisty+.010,lambda d:.04+.12*sm(.06,.34,d),lambda s:s.leg['L'][1][1]+.02,None,None,slot='bottom',sew=sew,pleats=12,deep=.016,fabric='wool',target=8000,seed=8,drape=let_swing(who,.07,stiff=.75,noise=.003,seed=21))
def on_surface(X,F_,at,side=1):
    """the point of the cloth in front of `at`, and the way out"""
    m=normals(X,F_); d=np.hypot(X[:,0]-at[0],X[:,1]-at[1])+np.where(m[:,2]*side>0,0,1); i=np.argsort(d)[:12]; w=1/(d[i]+.002); w/=w.sum(); p=(X[i]*w[:,None]).sum(0); n=(m[i]*w[:,None]).sum(0); n/=np.linalg.norm(n); p[:2]=at[:2]; return p,n
def button(X,F_,at,r,part=2,n=12,flat=.3):
    p,nn=on_surface(X,F_,at); u=np.cross([0,1,0],nn); u/=np.linalg.norm(u); v=np.cross(nn,u); a=np.linspace(0,2*np.pi,n,endpoint=False); R=[(1.,.0),(1.,flat*.6),(.86,flat*.8),(.7,flat*.55)]; V=[];F2=[]
    for k,(q,h) in enumerate(R): V+= [p+(u*np.cos(t)+v*np.sin(t))*r*q+nn*(r*h+.0012) for t in a]
    V.append(p+nn*(r*flat*.5+.0012))
    for k in range(len(R)-1):
        for i in range(n): j=(i+1)%n; F2+=[(k*n+i,k*n+j,(k+1)*n+j),(k*n+i,(k+1)*n+j,(k+1)*n+i)]
    b=(len(R)-1)*n
    for i in range(n): F2.append((b+i,b+(i+1)%n,len(R)*n))
    return dict(V=np.array(V),F=np.array(F2),part=part)
def strip(P,Nn,w,t=.0022,part=0):
    """a little raised band of cloth along points P (belt loops)"""
    d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-12; s_=np.cross(Nn,d); prof=[(-1,0),(-.9,t),(.9,t),(1,0)]; V=np.concatenate([P+s_*w/2*a+Nn*b for a,b in prof]); n=len(P); F2=[]
    for k in range(3):
        for i in range(n-1): a=k*n+i; F2+=[(a,a+n,a+1),(a+1,a+n,a+n+1)]
    return dict(V=V,F=np.array(F2),part=part)
def loops_on_band(s,X,F_,wy):
    out=[]
    for x,sd in((.062,1),(-.062,1),(.0,-1),(.105,-1),(-.105,-1)):
        x*=s.h; P=[];Q=[]
        for y in np.linspace(wy-.050,wy-.006-(.008 if sd>0 else 0),6): p,n=on_surface(X,F_,np.array([x,y]),side=sd); P.append(p);Q.append(n)
        P=np.array(P);Q=np.array(Q); P=np.stack([ndi.gaussian_filter1d(P[:,k],1) for k in range(3)],1); Q=np.repeat(Q.mean(0)[None],6,0); Q/=np.linalg.norm(Q,axis=1,keepdims=True); o=strip(P,Q,.0095)
        a,b,c=o['V'][o['F'][:,0]],o['V'][o['F'][:,1]],o['V'][o['F'][:,2]]
        if np.cross(b-a,c-a).sum(0)@Q[0]<0: o['F']=o['F'][:,::-1]
        out.append(o)
    return out

# ---------- plain underwear: the lowest layer, always on ----------
def bust(s): return bust_at(s.who,s.V)[0]
def under(who,key,want,sew,sig=.016,ease=.0028,target=5000,fabric='jersey',drape=None,part=None,n=2,**kw):
    """want(P): above 0 where there is cloth"""
    s=fit(who); g=s.torso(); g=np.where(s.Y>s.waisty+.02,ndi.gaussian_filter(g,[.012/H,.008/H,.010/H])-.0015,g) if who=='her' else g; g=bridge(g,[sig,sig*.5,sig],.0005)-ease; g=np.minimum(g,ndi.gaussian_filter(g,.004/H)+.0005)
    V,F_=surface(g); V,F_=split(V,F_,want(s,V),'pos')[:2]; V,F_=biggest(V,F_,n); V=evenloop(V,F_,20)
    V,F_,(fr,)=smooth_labels(V,F_,[lambda P:P[:,2]-np.where(P[:,1]<s.crotch+.05,s.leg['L'][0][2]-.022,s.zmid(P[:,1]))]); c=V[F_].mean(1); lab=fr*1+2*(c[:,1]>s.waisty+.02); V0_=V.copy()
    X=V if drape is None else drop(who,V,F_,**drape(s,V)); X=round_bust(s,soften(X,F_,2),F_,12)
    def w(q):
        m=q[:,1].mean(); 
        if m>s.waisty+.02: return 'top'+('low' if np.ptp(q[:,1])<.035 and abs(q[:,0].mean())<.03 and m<bust(s)[1] else 'high')
        return 'waist' if abs(q[:,0].mean())<.03 else 'leg'
    return finish(who,key,X,F_,lab,flat_from=V0_,target=target,light=2200,size=512,fabric=fabric,shade=lambda c:sew(s,Sew(c,X,F_,w)),part=(lambda: part(s,X))() if part else None,meta=dict(slot='under',tie=dict(reach=.010,keep=8),**kw),hem=.006,thick=.0008,detail=.4)
def briefline(s,P,rise=.055,cut=1.,seat=.72):
    x=np.abs(P[:,0])/s.h; y=(P[:,1]-s.crotch)/s.h; fr=sm(-.03,.03,P[:,2]-s.leg['L'][0][2]+.02); top=(s.hipy-s.crotch)/s.h+rise; 
    leg=y+.022-((x-.028)*cut*1.05*fr+(x-.052)*seat*(1-fr)); return np.minimum(top-.012*sm(-.05,.1,P[:,2])-y,leg*.75)*s.h
def trunkline(s,P,end=.36,rise=.075): return np.minimum(s.hipy+rise*s.h-.01*sm(-.05,.1,P[:,2])-P[:,1],leg_cut(s,P,end))
def braline(s,P):
    b=bust(s); x=np.abs(P[:,0]); y=P[:,1]-b[1]; k=s.h; fr=P[:,2]>s.zmid(P[:,1])+.0; low=y+.062*k; xs=b[0]-.004 if NEW else b[0]+.012*k
    # cups rise to the straps; the middle dips; the sides and back are a band
    top=np.where(fr,np.interp(x,[0,.02*k,xs,b[0]+.075*k,.2*k],[.000,.012*k,.062*k,.012*k,-.006*k]),-.006*k)-y
    st=np.minimum(np.where(y>.0,.0075*k-np.abs(x-(xs+np.where(fr,np.clip(y-.06*k,0,1)*.10,.004))),-1),(s.shy+.12)-P[:,1]); st=np.where(~fr&(y<0),-1,st); return np.maximum(np.minimum(low,top),st)
def sew_under(s,w):
    for n in('waist',): d,a=w.edge(n); b=1-sm(.0165,.0175,d); w.h+=b*(.0009+.0002*np.sin(2*np.pi*a/.003)); w.sh-=ridge(d,.017,.0015)*.10
    for n in('leg','toplow','tophigh'): w.hem(n,.0075,light=-.05,thick=.0007)
    return w.done()
def bra(who): return under(who,'bra',lambda s,P:np.maximum(np.where(P[:,1]<s.waisty+.02,briefline(s,P),-1),np.where(P[:,1]>s.waisty+.02,braline(s,P),-1)),sew_under)
def cropline(s,P):
    b=bust(s); k=s.h; y=P[:,1]-b[1]; x=np.abs(P[:,0]); fr=P[:,2]>s.zmid(P[:,1]); neck=s.ring(P,rx=.105,rf=.14,rb=.10,front=.165,back=.13); return np.minimum.reduce([y+.085*k,neck,(s.arm['L'][0][0]-.030*k-np.where(fr,.012*k,.02*k)*gauss(P[:,1]-s.shy,.09))-x+np.clip(b[1]+.035*k-P[:,1],0,1)*2.])
def croptop(who): return under(who,'croptop',lambda s,P:np.maximum(np.where(P[:,1]<s.waisty+.02,trunkline(s,P,.17,.07),-1),np.where(P[:,1]>s.waisty+.02,cropline(s,P),-1)),sew_under,ease=.0032,n=2)
def vestline(s,P):
    k=s.h; f=s.who=='her'; x=np.abs(P[:,0]); fr=P[:,2]>s.zmid(P[:,1]); ys=s.shy-.10*k
    neck=s.ring(P,rx=.095 if not f else .105,rf=.13,rb=.09,front=.13 if not f else .15,back=.09); return np.minimum(neck,(s.arm['L'][0][0]-.028*k-np.where(fr,.016*k,.022*k)*gauss(P[:,1]-s.shy+.02,.08))-x+np.clip(ys-P[:,1],0,1)*2.)
def vest(who):
    f=who=='her'
    s=fit(who); 
    def sew(s,w): w.hem('hem',.018,rows=2,light=-.04); w.rib('neck',.012,.003,.0003,.0008); w.rib('cuff',.010,.003,.0003,.0008); w.seams(); return w.done()
    return upper(who,'vest',.0085 if f else .0105,.006,.018,.21 if f else .10,.5,lambda s,P:s.hemy,dict(rx=.088 if f else .087,rf=.13,rb=.09,front=.15 if f else .145,back=.09),lambda s,V:folds(s,V,.0016,.0018,.0010,.0,seed=5 if f else 6),rise=.24 if f else .20,skin=.0055,drape=let_fall(who,.08,skin=.0055,seed=5) if f else let_fall(who,.055,stiff=.55,skin=.0050,seed=6,from_=(.12,.32),wide=110),meta=dict(falls=1),dense=lap_points(who),sew=sew,fabric='jersey',sleeves='cut',target=6500,extra_cuts=[lambda P:sleeveless(s,P,.036 if f else .050,8)]+([] if f else [lambda P:s.arm['L'][0][0]-.020-np.abs(P[:,0])]),size=512,loose=False)
def trunks(who): return under(who,'trunks',lambda s,P:np.where(P[:,1]<s.waisty+.05,trunkline(s,P),-1),sew_under,n=1,part=lambda s,X:(X[:,1]>s.hipy+.075*s.h-.012-.030).astype(float)*0)
def boxers(who):
    def ex(s,V): t=limb(s,V,s.leg); e=np.full((len(V),3),.03); e[:,1]+=.05*gauss(V[:,1]-s.hipy+.05,.08); return e
    def sew(s,w,wy): w.seams(); d,a=w.edge('waist'); b=1-sm(.0245,.0255,d); w.h+=b*(.0012+.0006*np.sin(2*np.pi*a/.0085)); w.sh-=ridge(d,.025,.002)*.1; w.hem('cuff',.014,light=-.04); f=(w.lab>=2); w.h-=np.where(f,ridge(w.x,.012,.0016)*.0008*(w.y>wy-.15),0); return w.done()
    return lower(who,'boxers',.016,.007,.014,.35,.42,lambda s:s.hipy+.075*s.h,ex,old=dict(stiff=.12,steps=130,grav=.0002,noise=.0015),sew=sew,fabric='cotton',target=6000,size=512,slot='under',pinw=.022,meta=dict(fold=1))

ALL=dict(shirt=shirt,trousers=trousers,dress=dress,evening=evening,skirt=skirt,bra=bra,croptop=croptop,vest=vest,trunks=trunks,boxers=boxers,tee=tee,jumper=jumper,jeans=jeans)
def cut_body(who,keys):
    """skin that every kind of underwear covers is left out of the files altogether"""
    m=None
    if not NEW: np.save(CACHE+f'bodyf_{who}.npy',np.load(CACHE+f'bodyf_all_{who}.npy'))
    global finish; keep=finish
    for k in keys:
        got={}
        def grab(w_,key,V,F_,*a,**q): got['c']=covered(who,V,F_,margin=.007,far=.03)
        finish=grab; ALL[k](who); m=got['c'] if m is None else m&got['c']
    finish=keep
    if NEW: np.save(CN+f'cut_{who}.npy',m); print(who,'left out',m.sum()); return
    f=np.load(CACHE+f'bodyf_{who}.npy'); c=np.zeros(len(F),bool); c[f[m]]=True; np.save(CACHE+f'cut_{who}.npy',c[bf]); print(who,'left out',m.sum())
if __name__=='__main__':
    if sys.argv[1]=='cut': cut_body('her',['bra','croptop']); cut_body('him',['trunks']); sys.exit()
    for a in sys.argv[1:]:
        w,k=a.split('.'); t=time.time(); ALL[k](w); print(a,'%.0fs'%(time.time()-t),flush=True)
