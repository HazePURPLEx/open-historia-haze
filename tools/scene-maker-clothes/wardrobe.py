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
    V,F_,(arm,fr,le)=smooth_labels(V,F_,[lambda P:s.armhole(P,inset,tilt),s.front,lambda P:P[:,0]])
    c=V[F_].mean(1); arm&=on_arm(s,c)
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
def upper(who,key,ease,arm_ease,sig,slope,sleeve,hem,neck,extra,skin=.005,sew=None,fabric='cotton',target=9000,meta=None,tilt=22,inset=0.,sleeves=True,extra_cuts=(),blend=.03,arm_sig=.012,parts=None,part=None,loose=True,field=None,high=.008,rise=None,**kw):
    """extra(s,V): its folds, how far out of the plain shape each point is"""
    s=fit(who); meta=meta or {}; tucked=meta.get('tucks'); over_=None if tucked else worn(who,['jeans','trousers']); g=s.top(ease=ease,arm_ease=arm_ease,sig=sig,slope=slope,rise=rise,sleeves=sleeves is True,blend=blend,arm_sig=arm_sig,high=high,loose=loose,over=over_); g=field(s,g) if field else g
    cuts=[lambda P:s.ring(P,**neck)]+([lambda P:s.sleeve_cut(P,sleeve)] if sleeves is True else [])+[lambda P:P[:,1]-hem(s,P)]+list(extra_cuts)
    V,F_=cutout(s,g,cuts); V,F_,lab=top_charts(s,V,F_,sleeves is True,inset,tilt); V0_=V.copy(); edge=cKDTree(V[np.concatenate([l for l in loops(F_) if top_loops(s)(V[l])!='hem'])]).query(V)[0]
    b=s.f['all'] if over_ is None else np.minimum(s.f['all'],over_+.0005); X=settle(V,F_,extra(s,V),b,skin,pin=1-ease01(.0,.035,edge)); X=calm(X,F_,.8*gauss(pit(s,V),.045*s.h),8); X=evenloop(X,F_,10)
    return finish(who,key,X,F_,lab,up=UPS(V),flat_from=V0_,target=target,fabric=fabric,shade=(lambda c:sew(s,Sew(c,X,F_,top_loops(s)))) if sew else None,meta={'slot':'top','sleeveless':int(sleeves!=True),**meta},extra_parts=parts(s,X,F_) if parts else (),part=part(s,X) if part else None,sleeve=sleeve_points(F_,lab,len(X)) if sleeves is True else None,**kw)

def sleeve_t(s,V):
    """how far down the sleeve, 0 on the trunk"""
    t=limb(s,V,s.arm); return np.where(np.abs(V[:,0])>s.arm['L'][0][0]*.97,np.maximum(t,0),0)
def round_(s,V):
    """a trunk laid out flat: metres round it from the middle of the front (the way they face; their left is +), and up. And how far round in degrees"""
    y=V[:,1]; th=np.degrees(np.arctan2(V[:,0],V[:,2]-s.zmid(y))); return np.c_[np.radians(th)*.155*s.h,y],th
def folds(s,V,side=.0045,pull=.0030,waist=.0030,bust_=.0045,elbow=.0040,wrist=.0030,upper_=.0025,seed=1,low=0.):
    """a top's folds: down its sides from the armpits, pulls at the arm, the small of the back, under the bust; across the bend of the elbow and above the wrist. low: how far up from the hips they end"""
    h=s.h; U,th=round_(s,V); t=sleeve_t(s,V); k=.155*h; hip,sh=s.hipy,s.shy; yy=lambda v:hip+(low+(1-low)*v)*(sh-hip); P=lambda a,v:(np.radians(a)*k,yy(v)); L=[]
    for q in(1,-1):
        L+=[([P(q*88,.74),P(q*80,.42),P(q*84,.02)],side,.017),([P(q*66,.62),P(q*56,.36),P(q*58,.04)],side*.8,.019),([P(q*118,.70),P(q*132,.42),P(q*128,.05)],side*.9,.019),([P(q*152,.52),P(q*160,.30),P(q*156,.06)],side*.5,.020)]
        L+=[([P(q*60,.90),P(q*46,.80),P(q*30,.76)],pull,.011),([P(q*72,.80),P(q*54,.70),P(q*36,.68)],pull*.7,.012),([P(q*116,.90),P(q*132,.80),P(q*150,.77)],pull,.012)]
        L+=[([P(q*84,.33),P(q*112,.25),P(q*146,.29)],waist,.011),([P(q*92,.24),P(q*120,.16),P(q*158,.20)],waist*.8,.012),([P(q*50,.22),P(q*72,.17),P(q*92,.25)],waist*.6,.011)]
        if s.who=='her' and bust_: b=bust(s)[0]; a=np.degrees(np.arctan2(b[0],b[2]-s.zmid(np.array([b[1]]))[0])); v=(b[1]-.045-hip)/(sh-hip); L+=[([P(q*a,v),P(q*(a-3),v*.5),P(q*(a-7),.0)],bust_,.019),([P(q*(a+24),v),P(q*(a+20),v*.5),P(q*(a+15),.02)],bust_*.7,.018)]
    on=ease01(0,.10,t); d=lines(U,L,.006,seed)*(1-on)*ease01(sh+.02,sh-.06,U[:,1])
    if t.max()>.2:
        for q,(n,sg) in enumerate((('L',1),('R',-1))):
            a=s.arm[n]; e=a[1]-a[0]; e2=a[2]-a[1]; l1,l2=np.linalg.norm(e),np.linalg.norm(e2); e,e2=e/l1,e2/l2; low_=t>1; o=np.where(low_[:,None],a[1],a[0]); d_=np.where(low_[:,None],e2,e); v=V-o; v=v-(v*d_).sum(1,keepdims=True)*d_; out=np.array([sg*1.,.45,0]); out=out-(d_@out)[:,None]*d_; out/=np.linalg.norm(out,axis=1,keepdims=True); f_=np.cross(d_,out)*sg; f_=np.where(f_[:,2:3]<0,-f_,f_); ph=np.arctan2((v*f_).sum(1),(v*out).sum(1)); W=np.c_[ph*.055*h,np.where(low_,l1+(t-1)*l2,t*l1)]; Q=lambda p,v:(np.radians(p)*.055*h,v*l1 if v<1 else l1+(v-1)*l2)   # (0 outside, 90 the front, where an elbow bends)
            E=[([Q(-150,.16),Q(-110,.34),Q(-50,.46)],upper_,.011),([Q(150,.14),Q(110,.30),Q(40,.44)],upper_,.011),([Q(172,.40),Q(130,.58),Q(70,.66)],upper_*.7,.011)]
            E+=[([Q(20,.86),Q(85,.95),Q(158,.88)],elbow*.8,.008),([Q(12,1.0),Q(85,1.02),Q(165,1.0)],elbow,.008),([Q(24,1.14),Q(85,1.09),Q(160,1.15)],elbow*.8,.008),([Q(-30,.99),Q(-90,1.04),Q(-140,.96)],elbow*.3,.012)]
            E+=[([Q(-60,1.66),Q(20,1.72),Q(110,1.66)],wrist,.007),([Q(150,1.76),Q(210,1.80),Q(290,1.74)],wrist,.007),([Q(40,1.84),Q(110,1.86),Q(190,1.82)],wrist*.8,.006),([Q(-150,1.52),Q(-90,1.58),Q(-20,1.54)],wrist*.6,.009)]
            m=(V[:,0]*sg>0); d=d+np.where(m,lines(W,E,.004,seed+7+q)+lines(W+[2*np.pi*.055*h,0],E,.004,seed+7+q),0)*on
    return d
def tee(who):
    f=who=='her'
    def sew(s,w): w.seams(); w.hem('hem',.022,rows=2,light=-.05); w.hem('cuff',.02,rows=2,light=-.05); w.rib('neck',.018 if f else .02); return w.done()
    return upper(who,'tee',.0085 if f else .013,(.007,.008,.008) if f else (.009,.012,.013),.020,.24 if f else .15,.60 if f else .68,lambda s,P:s.hipy+(.015 if f else .0),dict(rx=.082,rf=.105,rb=.07) if not f else dict(rx=.088,rf=.11,rb=.07,front=.10),lambda s,V:folds(s,V,.0045,.0030,.0032,.0050,seed=1 if f else 2),rise=.42 if f else .24,sew=sew,fabric='jersey')
def jumper(who):
    f=who=='her'
    def sew(s,w): w.seams(.0010,.0025); w.rib('hem',.05,.0062,.0011,.0016); w.rib('cuff',.045,.0060,.0011,.0014); w.rib('neck',.024,.0056,.0010,.0016); return w.done()
    return upper(who,'jumper',.0125 if not f else .011,(.009,.010,.004) if f else (.010,.011,.004),.020,.42,1.93,lambda s,P:s.hipy-.005,dict(rx=.080,rf=.100,rb=.070) if not f else dict(rx=.09,rf=.115,rb=.072,front=.10),lambda s,V:folds(s,V,.0040,.0030,.0045,.0040,.0050,.0045,.0030,3,.10)-.0035*ease01(s.hipy+.085,s.hipy+.035,V[:,1])*(sleeve_t(s,V)<=0),rise=.34,skin=.0055,sew=sew,fabric='knit',arm_sig=.010,blend=.04,detail=.6)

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
        L+=[([Q(118,ky+.045),Q(170,ky+.020),Q(232,ky+.040)],knee,.010),([Q(112,ky-.005),Q(170,ky-.020),Q(238,ky)],knee,.010),([Q(120,ky-.055),Q(172,ky-.060),Q(226,ky-.045)],knee*.7,.012)]
        L+=[([Q(20,ky-.06),Q(26,(ky+ay)/2),Q(18,ay+.12)],side,.016),([Q(150,ky-.09),Q(158,(ky+ay)/2),Q(150,ay+.10)],side,.018)]
        if ankle: L+=[([Q(-75,ay+.075),Q(-5,ay+.050),Q(70,ay+.080)],ankle,.010),([Q(-50,ay+.122),Q(12,ay+.100),Q(88,ay+.125)],ankle*.75,.012),([Q(120,ay+.050),Q(180,ay+.075),Q(236,ay+.052)],ankle*.6,.012)]
        m=V[:,0]*sg>0; d+=np.where(m,lines(U,L,.005,seed+q)+lines(U+[2*np.pi*r,0],L,.005,seed+q),0)
    return d*ease01(wy-.05,wy-.11,y)*np.where(y>cy,ease01(0,.03,np.abs(V[:,0])),1)
def lower(who,key,ease,hip_ease,sig,slope,end,waist,extra,skin=.004,sew=None,fabric='cotton',target=9000,meta=None,pinw=.035,blend=.025,soft=1,cuffy=None,dip=.012,parts=None,slot='bottom',leg=None,snug=False,old=None,up_=.016,**kw):
    """leg: half of how wide a leg is at the knee and at the hem. old: made to fall instead (the underwear's shorts), with these numbers for cloth.drop"""
    s=fit(who); g=s.legsfield(ease,sig,slope,hip_ease,blend,None,leg); wy=waist(s); up_=0 if snug else up_; az=s.leg['L'][2][2]; cuts=[waistline(s,wy,dip),(lambda P:P[:,1]-cuffy(s,P)-up_*sm(az+.015,az+.070,P[:,2])) if cuffy else (lambda P:leg_cut(s,P,end))]
    V,F_=cutout(s,g,cuts); lz=lambda P:P[:,2]-np.interp(P[:,1],[s.leg['L'][2][1],s.leg['L'][1][1],s.crotch,s.waisty+.1],[s.leg['L'][2][2]-.012,s.leg['L'][1][2]-.012,s.leg['L'][0][2]-.018,s.leg['L'][0][2]-.005])
    V,F_,(le,fr)=smooth_labels(V,F_,[lambda P:P[:,0],lz]); lab=le*1+fr*2; V0_=V.copy()
    if old: X=soften(evenloop(drop(who,V,F_,extra(s,V),skin=skin,pin=V[:,1]>wy-pinw-dip,**old),F_,26),F_,soft)
    else: X=evenloop(settle(V,F_,extra(s,V,wy),np.where(s.Y<.13,.09,s.f['all']),skin),F_,10)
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
    return lower(who,'jeans',(.005,.007,.010) if f else (.009,.011,.012),.005 if f else .007,.012,.30,1.93,lambda s:s.waisty-(.005 if f else .035),lambda s,V,wy:leg_folds(s,V,wy,.0026,.0030,.0052 if not f else .0040,seed=3 if f else 4),sew=sew,fabric='denim',leg=(.064,.055) if f else (.083,.074),cuffy=lambda s,P:.090 if f else .092,parts=parts,target=9500,detail=.55)
def trousers(who):
    f=who=='her'
    def sew(s,w,wy):
        x,y=w.x,w.y; ax=np.abs(x); fr=w.lab>=2; bk=(w.lab<2)&(w.lab>=0); h=s.h; w.seams(.0006,.0014); d,a=w.edge('waist'); w.h+=(1-sm(.0385,.0400,d))*.0009; w.sh-=ridge(d,.0395,.0012)*.12; w.hem('cuff',.03,light=-.02,thick=.0004)
        t=np.where(x>0,s.along(w.P,s.leg['L'])[0],s.along(w.P,s.leg['R'])[0]); cx=np.interp(y,[s.leg['L'][2][1],s.leg['L'][1][1],s.leg['L'][0][1]],[s.leg['L'][2][0],s.leg['L'][1][0]-.002,s.leg['L'][0][0]-.004]); m=np.where(y<s.crotch+.05,1,sm(s.hipy+.05,s.crotch+.05,y)); w.h+=ridge(ax,cx,.006)*.0018*m*np.where(fr|bk,1,0); w.sh+=ridge(ax,cx,.002)*.03*m
        p=(ax-.118*h)-.28*(wy-.045-y)*0-((wy-.045)-y)*.24; mp=fr&(y<wy-.043)&(y>wy-.20); w.sh-=np.where(mp,ridge(p,0,.0012)*.16,0); w.h-=np.where(mp,ridge(p,0,.0016)*.0010,0); w.h-=np.where(fr&(x>0),ridge(x,.0,.0016)*.0010*(y>wy-.19),0); w.sh-=np.where(fr&(x>0)&(y>wy-.17)&(y<wy-.04),ridge(x,.032,.0009)*.05,0)
        bp=bk&(ax>.045*h)&(ax<.145*h); w.sh-=np.where(bp,ridge(y,wy-.105,.0013)*.18,0); w.h-=np.where(bp,ridge(y,wy-.105,.0018)*.0010,0); return w.done()
    return lower(who,'trousers',(.007,.010,.010) if f else (.010,.012,.012),.005 if f else .008,.014,.26,1.955,lambda s:s.waisty-(.0 if f else .03),lambda s,V,wy:leg_folds(s,V,wy,.0020,.0018,.0042 if not f else .0030,.0,seed=5 if f else 6),sew=sew,fabric='wool',leg=(.070,.064) if f else (.086,.074),cuffy=lambda s,P:.086 if f else .086,parts=lambda s,X,F_,wy:loops_on_band(s,X,F_,wy)+[button(X,F_,np.array([.004,wy-.030,.5]),.0075)],target=9000,meta=dict(hard='#3a332c'),detail=.5)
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
        from clothes import shirt_collar; from pieces import Cloth; o=[shirt_collar(s,Cloth(X,F_),s.shy-.12*s.h,gap=.010,point=.026,spread_=.020)]; y0=X[[l for l in loops(F_) if top_loops(s)(X[l])=='neck'][0]]; y0=y0[y0[:,2]>s.neck[2]][:,1].min(); 
        for i in range(6): y=y0-.012-i*.078*s.h; o.append(button(X,F_,np.array([0,y,.5]),.0052,n=10))
        return o
    hem=lambda s,P:s.hipy-.015*s.h+.035*s.h*sm(.06*s.h,.17*s.h,np.abs(P[:,0]))
    return upper(who,'shirt',.0115 if not f else .009,(.0065,.0105,.011) if not f else (.006,.009,.009),.016,.32,end,hem,dict(rx=.070,rf=.085,rb=.062,front=.070,back=.028,vee=.028) if not f else dict(rx=.074,rf=.09,rb=.062,front=.075,back=.03,vee=.035),lambda s,V:folds(s,V,.0045,.0030,.0035,.0045,.0045,.0,.0030,4),rise=.40,skin=.0045,sew=sew,fabric='cotton',parts=parts,meta=dict(hard='#d9d3c6'),target=9000,detail=.45)

# ---------- dresses and skirts ----------
def dress_charts(s,V,F_,wy,sleeves,inset):
    if sleeves: V,F_,(arm,fr,le,up)=smooth_labels(V,F_,[lambda P:s.armhole(P,inset),s.front,lambda P:P[:,0],lambda P:P[:,1]-wy]); c=V[F_].mean(1); arm&=on_arm(s,c); return V,F_,np.where(arm,2+fr*1+le*2,np.where(up,fr*1,6+fr*1))
    V,F_,(fr,up)=smooth_labels(V,F_,[lambda P:P[:,2]-s.zmid(P[:,1]),lambda P:P[:,1]-wy]); return V,F_,np.where(up,fr*1,6+fr*1)
def armhold(V,F_,s):
    """an armhole keeps its shape: bound edges do not sag"""
    l=[V[r] for r in loops(F_) if abs(V[r,0].mean())>.08 and V[r,1].mean()>s.waisty]; return .30*gauss(cKDTree(np.concatenate(l)).query(V)[0],.035) if l else np.zeros(len(V))
def sleeveless(s,P,inset,tilt,deep=None):
    """above 0 on the trunk's side of an armhole: a round hole about the arm where it leaves the shoulder"""
    a=s.arm['L'][0]; Q=np.c_[np.abs(P[:,0]),P[:,1:]]-a; e=np.array([np.cos(np.radians(24)),-np.sin(np.radians(24)),0]); u=Q@e; r=Q-u[:,None]*e; R=deep or (.090 if s.who=='him' else .076)*s.h; d=np.hypot(r[:,1]+r[:,0]*0,r[:,2]*.92)-R; f=-s.armhole(P,inset,tilt); k=.022; h=np.clip(.5+.5*(d-f)/k,0,1); return d*h+f*(1-h)+k*h*(1-h)
def gown(who,key,wy,flare,length,neck,sleeve=None,ease=.007,arm_ease=(.007,.010,.010),full=.10,pleats=15,deep=.008,sew=None,fabric='cotton',cuts=(),stiff=.08,grav=.00025,slot='onepiece',top_only=None,steps=220,hip=.010,inset=0.,sig=.018,target=11000,waistin=.0,size=1024,armhole=None,seamless=False,tight=False,parts=None,pinedge=None,**kw):
    s=fit(who); y0=wy(s); sk=s.skirtfield(y0,flare,.006,hip)
    if slot=='onepiece':
        t=s.top(ease=ease,arm_ease=arm_ease,sig=sig,slope=.9,legs=True,loose=sleeve is not None,sleeves=sleeve is not None); t=np.pad(t,((0,0),(0,0),(sk.shape[2]-t.shape[2],0)),constant_values=.09); k=np.clip((s.Y-y0)/.02,0,1); g=np.where(s.Y>y0,t,sk); g=np.where(np.abs(s.Y-y0)<.012,ndi.gaussian_filter1d(g,2.,axis=1),g)
    else: g=sk
    yl=length(s); c=[lambda P:P[:,1]-yl]+([lambda P:s.ring(P,**neck)] if neck else [])+([lambda P:s.sleeve_cut(P,sleeve)] if sleeve is not None else [])+([lambda P:sleeveless(s,P,*armhole)] if armhole else [])+[lambda P,q=q:q(s,P) for q in cuts]+([lambda P:(y0+.0)-P[:,1]] if slot!='onepiece' else [])
    V,F_=cutout(s,g,c,lo=LO-np.array([0,0,(g.shape[2]-N[2])*H])); V,F_,lab=dress_charts(s,V,F_,y0,sleeve is not None,inset) if slot=='onepiece' else (lambda r:(r[0],r[1],r[2][0]*1))(smooth_labels(V,F_,[lambda P:P[:,2]-s.leg['L'][0][2]+.012])); V0_=V.copy()
    y=V[:,1]; dn=np.clip((y0-y)/max(y0-yl,.1),0,1); th=np.arctan2(V[:,0],V[:,2]-s.leg['L'][0][2]); rng=np.random.default_rng(4); w=sum(a*np.cos(k*th+p) for a,k,p in((1,pleats,1.),(.6,pleats+4,2.4),(.5,pleats-5,.4))); O=np.c_[np.sin(th),0*th,np.cos(th)]; push=O*(w*deep*sm(.02,.6,dn))[:,None]
    al,ac,gr=folds(s,V,.012,.010,.012,.025) if slot=='onepiece' else (np.full(len(V),.01),np.full(len(V),.01),np.tile([0,1.,0],(len(V),1))); below=dn>0; al=np.where(below,.012,al); ac=np.where(below,.01+full*sm(.0,.7,dn),ac-waistin*gauss(y-y0,.05)); gr[below]=[0,1,0]
    nk=[l for l in loops(F_) if V[l,1].mean()>y0+.1 and abs(V[l,0].mean())<.05]; pin=np.zeros(len(V),bool) if slot=='onepiece' else y>y0-.035; hold=.05*gauss(y-y0,.03) if slot=='onepiece' else 0.; ring_=np.where(np.abs(y-y0)<.012)[0] if slot=='onepiece' else np.where(pin)[0]; D3=np.c_[np.sin(th),np.cos(th)]; _,j=cKDTree(D3[ring_]).query(D3); TA=np.where(dn>.02,ring_[j],-1); TD=np.linalg.norm(V-V[ring_[j]],axis=1)*1.012
    for l in nk: pin[l]=True
    if pinedge is not None: pin|=pinedge(s,V)
    hold=np.maximum(hold,armhold(V,F_,s)) if armhole else hold; X=drop(who,V,F_,(al,ac,gr),stiff=stiff,steps=steps,skin=.0045+.006*sm(y0,y0-.05,y),pin=pin,grav=grav,noise=.0012,push=push,hold=hold,tether=(TA,TD)); X=soften(evenloop(X,F_,26),F_,1); X=calm(X,F_,gauss(X[:,1]-y0,.035),16); X=round_bust(s,X,F_,70,.115) if NEW else round_bust(s,X,F_)
    def lw(q): m=q.mean(0); return 'hem' if m[1]<y0-.1 else 'waist' if abs(m[1]-y0)<.03 else 'neck' if abs(m[0])<.05 and m[1]>s.shy-.12 else 'cuff'
    full_=covered(who,X,F_,margin=.075 if NEW else .030); keep=covered(who,X,F_,margin=.022); sv,sq=skin_faces(who); cy=sv[sq][...,1].max(1); keep&=cy>(X[:,1].min()+.035 if NEW else max(yl+.16,s.crotch-.12)); full_=full_|(keep&(cy>y0-.05)) if NEW else full_   # (sitting, only the hem uncovers more)
    return finish(who,key,X,F_,lab,up=UPS(V),flat_from=V0_,target=target,fabric=fabric,shade=(lambda c:sew(s,Sew(c,X,F_,lw),y0)) if sew else None,meta=dict(slot=slot,sleeveless=int(sleeve is None),**kw.pop('meta',{})),cover=keep,cover2=full_,size=size,extra_parts=parts(s,X,F_) if parts else (),sleeve=sleeve_points(F_,lab,len(X)) if sleeve is not None else None,follows=dict(skirt=slot!='onepiece'),hem=.006 if NEW else .010,**kw)
def dress(who):
    def sew(s,w,y0):
        w.seams(.0006,.0014); w.hem('hem',.020,light=-.04); w.hem('cuff',.010,light=-.04); w.hem('neck',.010,light=-.04); on=w.lab>5; w.h-=ridge(w.y,y0,.0016)*.0010; w.sh-=ridge(w.y,y0,.0016)*.10; g=np.arctan2(w.x,w.z-s.leg['L'][0][2]); w.h+=np.where(on&(w.y<y0-.01),np.sin(g*150+3*np.sin(g*23))*.0007*sm(.075,.012,y0-w.y),0); return w.done()
    return gown(who,'dress',lambda s:s.waisty+.018,.32,lambda s:s.leg['L'][1][1]+.035,dict(rx=.088,rf=.10,rb=.07,front=.088,back=.045,vee=.055),.52,sew=sew,full=.16,pleats=15,deep=.010,waistin=.012,ease=.0060)
def evening(who):
    def sew(s,w,y0): 
        w.h-=ridge(w.seam,0,.0012)*.0004*(np.abs(w.y-y0)>.03); w.hem('hem',.012,light=-.03); w.hem('cuff',.008,light=-.03); w.hem('neck',.008,light=-.03); return w.done()
    return gown(who,'evening',lambda s:s.waisty+.004,lambda d:.05+.34*sm(.22,.75,d),lambda s:.105,dict(rx=.094 if NEW else .115,rf=.12,rb=.10,front=.105 if NEW else .095,back=.10,vee=.045),None,sew=sew,full=.13,pleats=12,deep=.006,hip=.0065,ease=.0045,fabric='crepe',armhole=(.026 if NEW else .016,8),stiff=.05,target=12500,seamless=True,grav=.0002,steps=260)
def skirt(who):
    def sew(s,w,y0): w.seams(.0006,.0014); w.hem('hem',.022,light=-.04); d,a=w.edge('waist'); w.h+=(1-sm(.030,.0315,d))*.0011; w.sh-=ridge(d,.031,.0013)*.12; w.stitch(d,a,.004,-.04); return w.done()
    return gown(who,'skirt',lambda s:s.waisty+.010,.26,lambda s:s.leg['L'][1][1]+.02,None,None,slot='bottom',sew=sew,full=.13,pleats=13,deep=.009,fabric='wool',target=7000,stiff=.12)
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
    return upper(who,'vest',.0045 if f else .006,.006,.018,.55 if f else .34,.5,lambda s,P:s.hipy-.0,dict(rx=.088 if f else .090,rf=.13,rb=.09,front=.15 if f else .145,back=.09),lambda s,V:folds(s,V,.0030,.0018,.0026,.0032,seed=5 if f else 6),rise=.75 if f else .45,sew=sew,fabric='jersey',sleeves='cut',target=6500,extra_cuts=[lambda P:sleeveless(s,P,.030 if f else .040,8)],size=512,loose=False)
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
