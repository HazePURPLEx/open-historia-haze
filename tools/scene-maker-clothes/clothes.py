"""The newer clothes: things worn over a top, and the rest of the wardrobe. python3 clothes.py her.blazer him.coat ..."""
from pieces import *
def F(w): return w=='her'
def grow_in(k,xs,ys): return np.interp(k,xs,ys)
def opening(s,half,back=.0,at=None):
    """cut open down the front: half(y) metres to either side of the middle, or of at(y) (below 0: closed)"""
    return lambda P:np.where(P[:,2]>s.zmid(P[:,1])-back,np.clip(np.abs(P[:,0]-(0. if at is None else at(P[:,1])))-half(P[:,1]),-.05,.05),.05)
def fall(s,g,y0,flare,hug=None,ahead=1.,hem=None):
    """from the height y0 down cloth hangs from what is above it, wider by `flare` a metre (in front only by `ahead` of that), and never inside the body. hem: how low it goes; what stands out before the cloth over that, a knee in trousers, is met by it from further up"""
    i=int((y0-LO[1])/H); g=g.copy(); r=np.where(np.abs(s.X[:,0])>.225*s.h,.09,g[:,i]); far=ndi.distance_transform_edt(r>0)*H; p=np.where(r<.05,r,np.maximum(far,r)); b=np.minimum(bridge(s.torso(),[.045,.02,.045],.002),s.hull(y0))-(.012 if hug is None else hug); b=np.where(b<.06,b,9.)
    if hem is not None:
        w=worn(s.who,['jeans','trousers']); w=np.where(np.abs(s.X)<.30,ndi.gaussian_filter(w,1.5)-.012,9.); w[:,max(0,i-int(.28/H)):]=9.; b=np.minimum(b,np.where(w<.06,w,9.))   # (over the knees of trousers too)
        for y in range(int((hem-LO[1])/H)+1,i): b[:,y]=np.minimum(b[:,y],b[:,y-1]+.10*H)
    less=1. if ahead==1 else 1-(1-ahead)*sm(0,.10,(LO[2]+H*np.arange(N[2]))[None,:]-s.zmid(np.array([y0]))[0])
    for y in range(i-1,-1,-1):
        fl=(flare((i-y)*H) if callable(flare) else flare)*less; p=np.minimum(p-fl*H,b[:,y]); p=ndi.gaussian_filter(p,.7); g[:,y]=np.minimum(p,.09)
    return g
def crease(s,V,side=.0025,pull=.0022,waist=.0016,elbow=.0042,wrist=.0024,seed=11,low=0.):
    """little to spare: cloth that keeps its cut, creased only where it bends"""
    return folds(s,V,side,pull,waist,.0,elbow,wrist,.0020,seed,low)
def over(who,key,ease,arm_ease,hem,half,neck,sew,parts,sleeve=1.93,fabric='wool',sig=.030,slope=.35,field=None,ex=None,target=8000,meta=None,detail=.5,sleeves=True,skin=.0065,open_at=None,**kw):
    s=fit(who); return upper(who,key,ease,arm_ease,sig,slope,sleeve,hem,neck,ex or crease,skin=skin,sew=sew,fabric=fabric,target=target,meta={'slot':'over',**(meta or {})},parts=parts,loose=False,extra_cuts=[opening(s,half,at=open_at)]+list(kw.pop('extra_cuts',())),field=field,detail=detail,arm_sig=.014,blend=.024,high=.003,sleeves=sleeves,**kw)
def high_edge(s,low,wide=.17): return lambda Q:(Q[:,1]>low)&(np.abs(Q[:,0])<wide*s.h)
def front_line(w,s,top=9.): return w.where(lambda Q:(Q[:,2]>s.zmid(Q[:,1]))&(np.abs(Q[:,0])<.13*s.h)&(Q[:,1]<top))
def hem_line(w,s,y): return w.where(lambda Q:Q[:,1]<y)
def cuffs(w,s): return w.where(lambda Q:(np.abs(Q[:,0])>s.arm['L'][1][0]*.98))
def flap(s,C,x,y,wd,ht,tilt=0.,part=0,round_=.2,**kw):
    k=np.sign(x); poly=lambda a,b:(((a-.5)*wd)*(1-.04*(1-b)),(b-1)*ht*(1-round_*np.abs(2*a-1)**6)+tilt*(a-.5)*wd*k); return patch(C,poly,np.array([x,y,0]),part=part,lift=.0032,sh=lambda a,b:-.03*(b>.93),**kw)
def pocket_line(w,x0,x1,y,tilt=0.,thick=.010,m=1.):
    """a welt: a narrow raised band with a dark slit over it"""
    x=np.abs(w.x); yy=y+tilt*(x-x0); on=(x>x0)&(x<x1)*np.asarray(m,bool); w.h+=np.where(on&(np.abs(w.y-yy)<thick/2),.0012,0); w.sh-=np.where(on,ridge(w.y,yy+thick/2,.0011)*.22+ridge(w.y,yy-thick/2,.0010)*.08,0)
def lapels(s,C,low,wide,neck_wide,notch=.60,stand=.026,n=130,part=0):
    P,all_=C.edge(high_edge(s,low)); P=np.roll(P,-P[:,1].argmin(),0) if all_ else P; P=smoothly(P,6); P,L=even_path(P,n); i=np.argmax(P[:,1]>s.shy-.005); kn=2*i/n   # (where along it the neck begins)
    w=lambda t:(lambda k:grow_in(k,[0,.10*kn,.45*kn,(notch+.16)*kn,(notch+.185)*kn,(notch+.215)*kn,(notch+.25)*kn,1.05*kn,1.],[.0,.17*wide,.72*wide,wide,wide*.98,wide*.50,neck_wide*1.12,neck_wide,neck_wide]))(np.minimum(t,1-t)*2)
    st=lambda t:(lambda k:stand*sm(.72*kn,1.12*kn,k))(np.minimum(t,1-t)*2); return turned(C,P,w,st,part=part,rim=True)
def suit(who,key,hem_y,button_y,V,sew_more=None,many=2,gap=.10,lapel=.078,ease=None,cut=.055,fabric='wool',slope=None):
    f=F(who); s=fit(who); h=s.h; yb=button_y(s); yl=yb-gap*h*(many-1); yh=hem_y(s); top=s.shy+.035*h
    half=lambda y:np.where(y>yb,(y-yb)/(top-yb)*V*h,np.where(y<yl-.012*h,cut*h*np.clip((yl-.012*h-y)/(yl-yh),0,1)**1.7-.001,-.02))
    def sew(s,w):
        w.seams(.0006,.0016); d,a=front_line(w,s); w.h+=(1-sm(.004,.007,d))*.0010; d,a=hem_line(w,s,yh+.05); w.h+=(1-sm(.03,.032,d))*.0004; d,a=cuffs(w,s); w.h+=(1-sm(.035,.037,d))*.0004
        fr=w.lab==1; ln=(w.y<yb)&(w.y>yh-.05)&fr; w.h-=np.where(ln,ridge(w.x,.012,.0016)*.0012,0); w.sh-=np.where(ln,ridge(w.x,.012,.0018)*.16,0); w.h+=np.where(ln&(w.x<.012),.0008*sm(-.03,.0,w.x),0)
        dart=.092*h; m=fr&(w.y<s.shy-.14*h)&(w.y>yl-.10*h); w.h-=np.where(m,ridge(np.abs(w.x),dart,.0018)*.0008,0); w.sh-=np.where(m,ridge(np.abs(w.x),dart,.0016)*.06,0)
        w.h-=np.where(w.lab==0,ridge(w.x,0,.0018)*.0008,0); w.sh-=np.where(w.lab==0,ridge(w.x,0,.0016)*.09,0); 
        if not f: q=fr&(w.x>.07*h)&(w.x<.135*h); yy=s.shy-.125*h+.12*(w.x-.07*h); w.h+=np.where(q&(np.abs(w.y-yy)<.011),.0011,0); w.sh-=np.where(q,ridge(w.y,yy+.011,.0012)*.2+ridge(w.y,yy-.011,.0010)*.07,0)
        if sew_more: sew_more(s,w)
        return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); o=[lapels(s,C,yb+.004,lapel*h,.046*h)]; o+=buttons(C,[(.0,yb-.006-i*gap*h) for i in range(many)],.0085); yp=yl-.045*h
        for q in(1,-1): o.append(flap(s,C,q*.105*h,yp,.115*h,.042*h,tilt=-.10))
        for q in 'LR':   # cuff buttons
            a=s.arm[q]; e=a[2]-a[1]; e/=np.linalg.norm(e)
            for i in range(3): P=a[1]+(a[2]-a[1])*(.80-.055*i); S,N_=C.on((P+np.array([0,-.02,-.05]))[None]); o.append(knob(S[0],N_[0],.0055))
        return o
    return over(who,key,ease or (.019 if f else .021),(.008,.013,.012) if f else (.0075,.015,.014),lambda s,P:yh,half,dict(rx=.082,rf=.09,rb=.070,front=.035,back=.02),sew,parts,fabric=fabric,ex=lambda s,V:crease(s,V,.0016,.0018,.0010),slope=slope if slope is not None else (.62 if f else .36),rise=.95 if f else .55,meta=dict(hard='#2a2624'))
def knob(p,nn,r,part=2,n=9,flat=.4):
    u=np.cross([0,1,0],nn); u/=np.linalg.norm(u); v=np.cross(nn,u); a=np.linspace(0,2*np.pi,n,endpoint=False); V=[p+(u*np.cos(t)+v*np.sin(t))*r*q+nn*(r*z+.0006) for q,z in((1.,.0),(.92,flat)) for t in a]+[p+nn*(r*flat+.0006)]; F2=[]
    for i in range(n): j=(i+1)%n; F2+=[(i,j,n+j),(i,n+j,n+i),(n+i,n+j,2*n)]
    return dict(V=np.array(V),F=np.array(F2),part=part)
def blazer(who): return suit(who,'blazer',lambda s:s.hipy-.045*s.h,lambda s:s.waisty+.045*s.h,.060,many=1,lapel=.072,cut=.060)
def jacket(who): return suit(who,'jacket',lambda s:s.hipy-.075*s.h,lambda s:s.waisty+.055*s.h,.058,many=2,lapel=.082,cut=.05)
def coat(who):
    f=F(who); s=fit(who); h=s.h; yb=s.waisty+(.10 if f else .11)*h; yl=yb-.30*h; yh=s.leg['L'][1][1]-(.09 if f else .02)*h; top=s.shy+.035*h; xl=-.052*h
    half=lambda y:np.where(y>yb,(y-yb)/(top-yb)*.062*h,np.where(y<yl,.0030+.0035*np.clip((yl-y)/.09,0,1),-.02))   # (its slit is narrow, most of all at its top, and straight on down from the edge of the front that laps over, `xl` to the left: the page brings its two sides one over the other, `slitShut`)
    def sew(s,w):
        w.seams(.0006,.0016); d,a=front_line(w,s,yb+.4); w.h+=(1-sm(.004,.007,d))*.0012; d,a=hem_line(w,s,yh+.05); w.h+=(1-sm(.035,.037,d))*.0005; d,a=cuffs(w,s); w.h+=(1-sm(.045,.047,d))*.0006; fr=np.isin(w.lab,(1,7)); up=np.clip((yb+.008-w.y)/.022,1e-4,1); e_=(xl*np.sqrt(up)-w.x)/np.sqrt(1+np.where(up<1,(xl/.044)**2/up,0)); ln=(w.y<yb+.008)&(w.y>yl-.004)&fr; w.h+=np.where(ln,.0010*sm(.0008,-.0008,e_)*sm(-.12,-.03,e_)-ridge(e_,.0012,.0012)*.0010,0); w.sh-=np.where(ln,ridge(e_,.0010,.0014)*.22,0); w.stitch(np.where(ln,-e_,9.),w.y,.006,.03); bk=np.isin(w.lab,(0,6)); w.h-=np.where(bk,ridge(w.x,0,.0018)*.0009,0); w.sh-=np.where(bk,ridge(w.x,0,.0016)*.10,0); w.sh-=.010*np.abs(w.noise(.03,1)); return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); o=[lapels(s,C,yb+.004,(.090 if f else .096)*h,.062*h,stand=.032)]; o+=buttons(C,[(x*h,yb-.012-i*.095*h) for i in range(3) for x in(.036,-.036)],.0115)
        for q in(1,-1): o.append(flap(s,C,q*.130*h,s.hipy+.005*h,.12*h,.055*h,tilt=-.12))
        if f: o+=belt_round(s,X,F_,s.waisty,.038,thick=.0045)
        return o
    return over(who,'coat',.024 if f else .027,(.011,.018,.018) if f else (.011,.020,.019),lambda s,P:yh,half,dict(rx=.084,rf=.09,rb=.072,front=.035,back=.02),sew,parts,open_at=lambda y:np.where(y<yb-.10,xl,0.),fabric='wool',slope=.55 if f else .35,field=lambda s,g:fall(s,g,s.hipy+.03,.16 if f else .10,ahead=.25,hem=yh),follows=dict(split=yl,split_at=xl),dense=(lambda P:(P[:,2]>-.02)&(P[:,1]<yl+.13)&(np.abs(P[:,0])<.24),.012),meta=dict(long=1,split=1,laps=round(xl,4),slit=round(yl-.019,4),hard='#1d1a18'),target=14000,size=1024,detail=.7,ex=lambda s,V:crease(s,V,.0016,.0018,.0008)+.010*flutes(np.arctan2(V[:,0],V[:,2]-s.zmid(np.array([s.hipy]))[0]),np.clip((s.hipy+.05-V[:,1])/(s.hipy+.05-yh),0,1),7,21)*(np.abs(V[:,0])>.03+.0*V[:,1])*(sleeve_t(s,V)<=0),rise=.60,cover2=None)
def leather(who):
    f=F(who); s=fit(who); h=s.h; yh=s.hipy+(.002 if f else -.030)*h; top=s.shy+.035*h; yb=s.waisty+.17*h
    half=lambda y:np.where(y>yb,(.030+.034*sm(yb,top,y))*h,.030*h+.010*h*sm(yb,yh,y))
    def sew(s,w):
        w.seams(.0009,.0022); w.stitch(w.seam,w.y,.0050,.05); d,a=front_line(w,s); w.h+=(1-sm(.012,.014,d))*.0010; w.stitch(d,a,.0165,.05); w.sh-=ridge(d,.0145,.0014)*.12; d,a=hem_line(w,s,yh+.03); b=1-sm(.042,.044,d); w.h+=b*.0016; w.sh-=ridge(d,.043,.0018)*.20; w.stitch(d,a,.0475,.05); d,a=cuffs(w,s); w.h+=(1-sm(.030,.032,d))*.0014; w.sh-=ridge(d,.031,.0016)*.16
        fr=w.lab==1; x=np.abs(w.x); yy=s.shy-.10*h; w.h-=np.where((w.lab<2)&(w.lab>=0),ridge(w.y,s.shy-.085*h,.0020)*.0012,0); w.sh-=np.where((w.lab<2)&(w.lab>=0),ridge(w.y,s.shy-.085*h,.0018)*.14,0)
        q=fr&(x>.075*h)&(x<.150*h); zz=s.waisty+.02*h+.55*(x-.075*h); w.h-=np.where(q,ridge(w.y,zz,.0022)*.0014,0); w.sh-=np.where(q,ridge(w.y,zz,.0018)*.25,0); w.sh+=np.where(q,ridge(w.y,zz+.0045,.0010)*.16+ridge(w.y,zz-.0045,.0010)*.16,0)
        w.sh-=.012*np.abs(w.noise(.03,3)); w.h+=.0006*w.noise(.035,7); return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); o=[lapels(s,C,yb+.02*h,.070*h,.050*h,notch=.52,stand=.024)]; E,_=C.edge(lambda Q:(Q[:,2]>s.zmid(Q[:,1]))&(np.abs(Q[:,0])<.11*h)&(Q[:,1]<yb+.06*h)&(Q[:,1]>yh+.006)&(Q[:,0]>0)); E,_=even_path(E,50); 
        for q in(1,-1): o.append(line(C,E*[q,1,1]+[q*.0075,0,0],.0070,part=3,n=60,thick=.0032))
        return o
    return over(who,'leather',.017 if f else .019,(.008,.012,.010) if f else (.0075,.015,.012),lambda s,P:yh,half,dict(rx=.082,rf=.09,rb=.070,front=.035,back=.02),sew,parts,fabric='leather',slope=.7 if f else .4,meta=dict(hard='#b9bcc2',rough=.42),detail=.8,ex=lambda s,V:crease(s,V,.0036,.0034,.0036,.0062,.0045,12,.05),rise=.70)
def bomber(who):
    f=F(who); s=fit(who); h=s.h; yh=s.hipy-(.030 if f else .042)*h; top=s.shy+.035*h; yb=s.shy-.055*h; half=lambda y:np.where(y>yb,(y-yb)/(top-yb)*.045*h,-.02)
    def sew(s,w):
        w.seams(.0008,.0020); d,a=hem_line(w,s,yh+.03); w.h+=(1-sm(.058,.062,d))*(-.0010+.0007*np.sin(2*np.pi*a/.0052)); w.sh-=ridge(d,.060,.003)*.18; w.sh+=(1-sm(.058,.060,d))*.03*np.sin(2*np.pi*a/.0052); d,a=cuffs(w,s); w.h+=(1-sm(.053,.056,d))*(-.0008+.0006*np.sin(2*np.pi*a/.0050)); w.sh-=ridge(d,.055,.003)*.18; w.sh+=(1-sm(.053,.055,d))*.03*np.sin(2*np.pi*a/.005)
        fr=w.lab==1; w.sh-=np.where(fr&(w.y<yb),ridge(np.abs(w.x),.0085,.0016)*.16,0); w.h+=np.where(fr,(1-sm(.008,.0095,np.abs(w.x)))*.0008,0); x=np.abs(w.x); q=fr&(x>.085*h)&(x<.150*h); zz=s.waisty+.035*h+.9*(x-.085*h); w.h-=np.where(q,ridge(w.y,zz,.0022)*.0014,0); w.sh-=np.where(q,ridge(w.y,zz,.0020)*.22,0); return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); P,_=C.edge(high_edge(s,yb+.03*h)); P,_=even_path(smoothly(P,5),90); t=np.linspace(0,1,90); k=np.minimum(t,1-t)*2; o=[standing(P,.034*h*(.55+.45*sm(0,.35,k)),lean=.10,part=0,thick=.0045)]; return o+zipper(X,F_,yb-.006,yh+.004)
    return over(who,'bomber',.026 if f else .029,(.012,.021,.016) if f else (.012,.024,.018),lambda s,P:yh,half,dict(rx=.076,rf=.09,rb=.066,front=.045,back=.022),sew,parts,fabric='satin',slope=.22,meta=dict(hard='#b9bcc2',rough=.62),detail=.5,ex=lambda s,V:folds(s,V,.0050,.0036,.0050,.0,.0068,.0052,.0034,13,.16)*(1-.95*gauss(V[:,0],.020)*(V[:,2]>s.zmid(V[:,1])))+np.where(sleeve_t(s,V)>0,0,.007*gauss(V[:,1]-yh-.105,.035)-.012*ease01(yh+.078,yh+.050,V[:,1])),rise=.40)
def waistcoat(who):
    s=fit(who); h=s.h; yb=s.waisty+.19*h; top=s.shy+.035*h; yh=lambda s,P:s.waisty-.065*h-.035*h*gauss(np.abs(P[:,0])-.045*h,.05)*(P[:,2]>0); half=lambda y:np.where(y>yb,(y-yb)/(top-yb)*.060*h,np.where(y<s.waisty-.04*h,.7*(s.waisty-.04*h-y),-.02))
    def sew(s,w):
        w.seams(.0006,.0016); d,a=w.where(lambda Q:np.ones(len(Q),bool)); w.h+=(1-sm(.0035,.006,d))*.0010; w.stitch(d,a,.0075,-.04); fr=w.lab==1; ln=fr&(w.y<yb); w.h-=np.where(ln,ridge(w.x,.012,.0016)*.0012,0); w.sh-=np.where(ln,ridge(w.x,.012,.0018)*.16,0); pocket_line(w,.055*h,.125*h,s.waisty+.0*h,-.12,.010,fr); w.sh-=np.where(w.lab==0,.05,0); return w.done()
    def parts(s,X,F_): return buttons(Cloth(X,F_),[(.0,yb-.010-i*.052*h) for i in range(5)],.0065)
    return over(who,'waistcoat',.0185,.006,yh,half,dict(rx=.074,rf=.09,rb=.070,front=.035,back=.02),sew,parts,sleeves='cut',sleeve=None,slope=.60,rise=.90,target=6500,meta=dict(hard='#2a2624'),extra_cuts=[lambda P:sleeveless(s,P,.040,8,.112*s.h)],skin=.0085)
# ---------- tops ----------
def neck_rows(s,P,rows):
    """rows of points round the neck. rows: (how high above the edge P, how far off the neck there), lists as long as P or single numbers"""
    g=s.f['all']; c=np.array([0,s.neck[2]+.004]); R=[];O=[]
    for y,o_ in rows:
        y=np.broadcast_to(y,len(P)); q=P+np.array([0,1.,.16])*y[:,None]; mid=np.stack([np.zeros(len(P)),q[:,1],c[1]+.16*y],1); e=q-mid; e[:,1]=0; own=np.linalg.norm(e,axis=1); E=e/own[:,None]; far=np.zeros(len(P)); in_=np.ones(len(P),bool)
        for r in np.linspace(.006,.13,96): in_&=sample(g,mid+E*r)<0; far=np.where(in_,r,far)   # (to where the neck ends, not to a shoulder further out)
        far=np.minimum(far,ndi.median_filter(far,21,mode='nearest')*1.12)
        far=ndi.gaussian_filter1d(far,2.5,mode='nearest'); R.append(mid+E*(far+o_)[:,None]); O.append(E)
    return R,O
def neck_edge(s,C,low,n,gap=0.):
    """the neck opening from the front, all the way round"""
    P,_=C.edge(high_edge(s,low)); P=smoothly(P,6,True); i=np.argmin(np.abs(P[:,0])+np.where(P[:,2]>s.neck[2],0,9)); P=np.roll(P,-i,0); P=np.r_[P,P[:1]]
    if P[4,0]<0: P=P[::-1]
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; t=np.linspace(gap*.5,L[-1]-gap*.5,n); return np.stack([np.interp(t,L,P[:,k]) for k in range(3)],1)
def shirt_collar(s,C,low,stand=.030,fall=.046,point=.030,gap=.006,spread_=.016,part=0,n=64,near=False):
    """near: its fall lies close on the shirt, as hers do. On a loose shirt of his the dark turned-in side looked out at the points"""
    near=near or s.who=='her'
    P=neck_edge(s,C,low,n,gap); u=np.linspace(0,1,n); fz=np.minimum(u,1-u); fr=np.clip(1-fz/.10,0,1); st=stand*(1-.30*fr**1.5); A,O=neck_rows(s,P,[(st*.5,.0045),(st*.92,.0050),(st*1.0,.0068),(st*.99,.0105),(st*.86,.0135)]); top=A[3]; T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); tan=T*np.where(u<.5,-1,1)[:,None]; ln=fall+point*np.clip(1-fz/.15,0,1)**1.5; R=[P-[0,.003,0]]+A; up=np.array([0,1.,0]); g=s.f['all']; E=O[3]; lie=[.0,.0,.0,.0,.0,.0]
    for q in(.40,.70,1.): R.append(top+E*(.004+.020*q**.8+.010*fr*q)[:,None]-up*(ln*q)[:,None]-tan*(spread_*np.clip(1-fz/.15,0,1)**1.4*q)[:,None]); lie.append(.0150+.0015*q)
    R.append(R[-1]-E*.0025); lie.append(.0125)
    V=np.stack(R)
    for _ in range(5):
        for r in range(6,len(R)): d=sample(g,V[r])-lie[r]*(.62 if near else 1.); G=grad(g,V[r]); G/=np.maximum(np.linalg.norm(G,axis=1,keepdims=True),1e-6); V[r]+=G*np.maximum(-d,0)[:,None]
        t_=C.on(V[6:].reshape(-1,3)); off=((V[6:].reshape(-1,3)-t_[0])*t_[1]).sum(1); most=np.repeat([.0105,.0078,.0062,.0044] if near else [.05]*4,n)[:len(off)]; V[6:]+=(t_[1]*(np.maximum(np.minimum(.0045,most)-off,0)-.7*np.clip(off-most,0,.03))[:,None]*(off>-.03)[:,None]).reshape(V[6:].shape)   # (and it lies down on the shirt: left where it fell its edge stood a centimetre off)
        V[6:,2:-2]=V[6:,2:-2]*.6+.2*(V[6:,3:-1]+V[6:,1:-3])
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; hh=np.r_[0,.5,.92,1,1.1,1.25,1.7,2.1,2.6,2.65]*stand; fl=np.stack([np.tile(L,(len(R),1)),hh[:,None]*np.ones((1,n))],2).reshape(-1,2); Nn=np.stack([-O[0]]*4+[O[0]]*(len(R)-4)); sh=np.zeros((len(R),n)); sh[-1]=-.12; sh[-2]=.02; sh[:3]=-.04; return piece(V.reshape(-1,3),grid_faces(len(R),n),Nn.reshape(-1,3),fl,part,sh.ravel(),light=True,free=True)
def placket(s,y0,wide=.020,high=.026,part=0,lie=.0052,low=.005):
    """the shirt's own front where it goes on up between the two ends of the collar: without it there is a hole over the top button"""
    x=np.linspace(-wide,wide,7); y=np.linspace(y0-low,y0+high,6); z=np.linspace(-.05,.22,540); g=s.f['all']; V=np.array([[[a,b,z[max(np.where(sample(g,np.c_[np.full(540,a),np.full(540,b),z])<lie)[0],default=0)]] for a in x] for b in y])
    X,Y=np.meshgrid(x,y); return piece(V.reshape(-1,3),grid_faces(6,7),np.tile([0,0,1.],(42,1)),np.c_[X.ravel(),Y.ravel()],part,light=True,free=True)
def cubic(a,b,c,d,v): v=v[:,None,None]; return a*(1-v)**3+3*b*v*(1-v)**2+3*c*v*v*(1-v)+d*v**3
def hood(s,C,P,W,D,part=0):
    """a hood that is down: a pouch on the back whose hemmed opening stands round the neck. P: the neck's edge from the middle of the front all the way round; W: how far it reaches to each side, D: how far down the back"""
    h=s.h; n=len(P); t=np.linspace(0,1,n); k=np.minimum(t,1-t)*2; q=np.where(t<.5,1.,-1.)*np.sign(P[n//4,0]); c=P.mean(0); up=np.array([0,1.,0]); O=P-[c[0],0,c[2]]; O[:,1]=0; O/=np.linalg.norm(O,axis=1,keepdims=True)
    b=sm(.22,.62,k); f=np.clip((k-.34)/.66,0,1)*np.pi/2; y0=P[np.argmin(np.abs(k-.5)),1]
    # its lower edge: beside the neck on the shoulders, and from there round and down
    E=np.c_[q*W*np.cos(f)**.72,y0-D*np.sin(f)**1.25,np.full(n,s.zmid(np.array([s.shy]))[0])-.02-.16*np.sin(f)]
    N0=C.on(P)[1]; G=P+(O*.028-up*.012+N0*0)
    G=G*(1-b)[:,None]+E*b[:,None]
    for _ in range(3): G,N_=C.on(G)
    G=smoothly(G,4); G,N_=C.on(G); N_=smoothly(N_,8); N_/=np.linalg.norm(N_,axis=1,keepdims=True)
    B=sm(.45,1.,k); stand=.012+.030*sm(.05,.6,k)-.020*B; far=.007+.020*sm(.1,.7,k)+.030*B
    R=P+O*far[:,None]+up*stand[:,None]; R=smoothly(R,3)
    full=(.010+.034*sm(.25,.95,k))[:,None]; away=G-P; away-=N_*(away*N_).sum(1,keepdims=True); away/=np.linalg.norm(away,axis=1,keepdims=True)+1e-9; base=G-away*(.016*sm(.2,.6,k))[:,None]; g1=G+N_*full+away*(.004+.014*sm(.2,.6,k))[:,None]-up*(.006*B)[:,None]; g2=R+O*full*.75-up*(.030*sm(.2,.8,k)+.03*B)[:,None]
    v=np.r_[0,.05,.13,.24,.36,.48,.60,.72,.82,.90,.955,1.]; V=cubic(base+N_*.0045,g1,g2,R,v)
    # soft folds, not the same on both sides, and the seam down the middle
    side=np.where(t<.5,0.,1.); a=v[:,None]; w=sm(.0,.18,a)*(1-sm(.80,1.,a)); d=(.0070*np.sin(2*np.pi*(2.6*k+.75*a+.13*side))+.0044*np.sin(2*np.pi*(5.3*k-.8*a+.37+.31*side)))*w*sm(.30,.55,k)*(1-.55*sm(.90,1.,k)); d=d-.0085*np.exp(-((a-.66-.05*np.sin(5*t))/.085)**2)*sm(.55,.95,k); d=d-.0022*np.exp(-((t-.5)/.007)**2)*w
    M=C.on(V.reshape(-1,3))[1].reshape(V.shape); M=M*(1-a[...,None])+O[None]*a[...,None]; M/=np.linalg.norm(M,axis=2,keepdims=True); V=V+M*d[...,None]
    # over the hem and down inside, to where it is sewn on
    low=P+O*(far*.42)[:,None]-up*(.004+.020*sm(.3,.8,k))[:,None]; I=[R-O*.0022+up*.0014,R-O*.0050-up*.0010,R-O*.0056-up*.016,R*.55+low*.45-O*.004,low,P-up*.002]
    V=np.concatenate([[base-N_*.0015],V,np.stack(I)]); r=len(V)
    x,nn=C.on(V[2:11].reshape(-1,3)); off=((V[2:11].reshape(-1,3)-x)*nn).sum(1); V[2:11]+=(nn*np.maximum(.0055-off,0)[:,None]).reshape(V[2:11].shape)
    long=np.r_[0,np.cumsum(np.linalg.norm(np.diff(V,axis=0),axis=2).mean(1))]; L=np.concatenate([np.zeros((r,1)),np.cumsum(np.linalg.norm(np.diff(V,axis=1),axis=2),axis=1)],1); L-=L[:,-1:]*.5; flat=np.stack([L,np.broadcast_to(long[:,None],L.shape)],2).reshape(-1,2)
    sh=np.zeros((r,n)); sh[0]=-.12; sh[1]=-.05; sh[10]=-.13; sh[11]=-.02; sh[12]=.02; sh[13]=.03; sh[15]=-.06; sh[16:]=-.10; sh[2:12]-=.07*np.exp(-((t-.5)/.006)**2)
    out=np.concatenate([[N_],M,np.stack([up*np.ones((n,1)),-O,-O,-O,up*np.ones((n,1)),up*np.ones((n,1))])]).reshape(-1,3); return piece(V.reshape(-1,3),grid_faces(r,n),out,flat,part,sh.ravel(),light=True)
def hoodie(who):
    f=F(who); s=fit(who); h=s.h
    def sew(s,w):
        w.seams(.0010,.0025); w.rib('hem',.055,.0056,.0010,-.0006); w.rib('cuff',.050,.0052,.0009,-.0004); w.hem('neck',.010); fr=w.lab==1; return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); P,_=C.edge(high_edge(s,s.shy-.10*h)); P=smoothly(P,5,True); i=np.argmax(P[:,2]); P=np.roll(P,-i,0); P,_=even_path(np.r_[P,P[:1]],92); o=[dict(hood(s,C,P,(.122 if f else .128)*h,.150*h),free=True)]
        yk=s.waisty+.045*h; ht=.145*h; wd=.30*h; o.append(patch(C,lambda a,b:((a-.5)*wd*(1-.36*sm(.35,1,b)),(b-1)*ht),np.array([0,yk,0]),lift=.0058,n=15,hides=True,sh=lambda a,b:-.10*np.exp(-((np.abs(a-.5)*2-.97)/.05)**2)*(b>.35)))
        for q in(1,-1):
            z0=s.shy-.050*h; L=[on_surface(X,F_,np.array([q*(.030*h+.004*np.sin(v*6)),z0-v*.17*h]))[0]+[0,0,.004] for v in np.linspace(0,1,14)]; o.append(line(C,np.array(L),.0055,part=1,thick=.0045,n=26))
        return o
    pocket_flat=lambda s,X:ease01(.19*s.h,.155*s.h,np.abs(X[:,0]))*ease01(s.waisty-.125*s.h,s.waisty-.100*s.h,X[:,1])*ease01(s.waisty+.085*s.h,s.waisty+.055*s.h,X[:,1])*(X[:,2]>s.zmid(X[:,1]))
    if not f: return upper(who,'hoodie',.025,(.013,.023,.014),.024,.10,1.93,lambda s,P:s.hemy,dict(rx=.080,rf=.105,rb=.068,front=.08,back=.03,vee=.01),lambda s,V:folds(s,V,.0025,.0040,.0020,.0,.0060,.0050,.0050,14,.14)+np.where(sleeve_t(s,V)>0,0,-.008*ease01(s.hemy+.070,s.hemy+.042,V[:,1])),rise=.20,skin=.0070,sew=sew,parts=parts,fabric='jersey',arm_sig=.012,blend=.032,detail=.5,target=8800,meta=dict(trim='#e9e5dc',falls=1,hooded=1),drop=.045,drape=let_fall(who,.045,.035,.8,stiff=.95,band=.050,cuff=.050,down=True,skin=.0070,seed=5,wide=170,from_=(.06,.28),flat=pocket_flat),dense=lap_points(who))
    return upper(who,'hoodie',.022,(.013,.020,.013),.024,.20,1.93,lambda s,P:s.hemy,dict(rx=.078,rf=.100,rb=.066,front=.075,back=.03,vee=.01),lambda s,V:folds(s,V,.0025,.0040,.0020,.0,.0060,.0050,.0050,14,.14)+np.where(sleeve_t(s,V)>0,0,-.008*ease01(s.hemy+.070,s.hemy+.042,V[:,1])),rise=.22,skin=.0070,sew=sew,parts=parts,fabric='jersey',arm_sig=.012,blend=.032,detail=.5,target=8800,meta=dict(trim='#e9e5dc',falls=1,hooded=1),drop=.045,drape=let_fall(who,.07,.035,.8,stiff=.80,band=.050,cuff=.050,down=True,skin=.0070,seed=5,wide=130,over_bust=.008,flat=pocket_flat),dense=lap_points(who))
def polo(who):
    f=F(who); s=fit(who); h=s.h
    def sew(s,w):
        w.seams(); w.hem('hem',.022,rows=2,light=-.05); w.rib('cuff',.026,.0036,.0004,.0006); fr=w.lab==1; y0=s.neck[1]-.21*h; p=fr&(np.abs(w.x)<.016)&(w.y>y0); w.h+=np.where(p,.0010,0); w.sh-=np.where(fr&(w.y>y0),ridge(np.abs(w.x),.016,.0012)*.10,0); w.sh-=np.where(fr&(np.abs(w.x)<.017),ridge(w.y,y0,.0014)*.12,0); w.h-=np.where(fr&(w.y>y0),ridge(w.x,.0,.0012)*.0006,0); return w.done()
    def parts(s,X,F_):
        q=X[[l for l in loops(F_) if top_loops(s)(X[l])=='neck'][0]]; y0=q[q[:,2]>s.neck[2]][:,1].min(); return [shirt_collar(s,Cloth(X,F_),s.shy-.12*h,stand=.024,fall=.036,point=.018,spread_=.010),placket(s,y0,**({} if f else dict(lie=.0066,low=.014)))]+[button(X,F_,np.array([0,y0-.016-i*.036,.5]),.0050,n=10) for i in range(2)]
    if not f: return upper(who,'polo',.0155,(.010,.0135,.0125),.020,.10,.66,lambda s,P:s.hemy+.003,dict(rx=.070,rf=.085,rb=.062,front=.065,back=.026,vee=.030),lambda s,V:folds(s,V,.0020,.0028,.0010,.0,upper_=.0045,seed=15),rise=.20,skin=.0055,sew=sew,parts=parts,fabric='jersey',drape=let_fall(who,.05,stiff=.55,skin=.0055,seed=15,from_=(.06,.30),wide=110),meta=dict(hard='#e4dfd3',falls=1),detail=.45,drop=.045,arms=.075,dense=lap_points(who))
    return upper(who,'polo',.008,(.006,.008,.006),.020,.26,.46,lambda s,P:s.hemy+.005,dict(rx=.070,rf=.085,rb=.062,front=.065,back=.026,vee=.030),lambda s,V:folds(s,V,.0036,.0028,.0030,.0045,seed=15),rise=.42,sew=sew,parts=parts,fabric='jersey',meta=dict(hard='#e4dfd3'),detail=.9)
def shirttie(who,key='shirttie',tied=True):
    f=F(who); s=fit(who); h=s.h
    def sew(s,w):
        x=w.x; ax=np.abs(x); y=w.y; fr=w.lab==1; w.seams(.0006,.0014); w.stitch(w.seam,y,.0045,-.05); w.hem('hem',.008,light=-.04); d,a=w.edge('cuff'); b=1-sm(.058,.060,d); w.h+=b*.0016; w.sh-=ridge(d,.059,.0016)*.14; w.stitch(d,a,.004,-.05); w.stitch(d,a,.055,-.05); p=1-sm(.0155,.0165,ax); w.h+=np.where(fr,p*.0011,0); w.sh-=np.where(fr,ridge(ax,.0165,.0012)*.09,0); w.stitch(np.where(fr,ax,9),y,.0120,-.05)
        yk=s.shy-.04*h; w.sh-=np.where(w.lab==0,ridge(y,yk,.0012)*.08,0); w.h-=np.where(w.lab==0,ridge(y,yk,.0016)*.0006,0); return w.done()
    def parts(s,X,F_):
        q=X[[l for l in loops(F_) if top_loops(s)(X[l])=='neck'][0]]; y0=q[q[:,2]>s.neck[2]][:,1].min(); o=[shirt_collar(s,Cloth(X,F_),s.shy-.05*h,stand=.033 if not f else .028,fall=.043,point=.030,near=True)]; o+=[] if tied else [placket(s,y0,**({} if f else dict(lie=.0066,low=.014)))]+[button(X,F_,np.array([0,y0-.012-i*.075*h,.5]),.0052,n=10) for i in range(7)]
        if tied: o+=tie(s,Cloth(X,F_),y0)
        return o
    if not f: return upper(who,key,.0125,(.0095,.0125,.0095),.018,.18,1.955,lambda s,P:s.hipy-.05*h,dict(rx=.064,rf=.078,rb=.060,front=.036,back=.022,vee=.012),lambda s,V:folds(s,V,.0018,.0028,.0010,.0,.0050,.0,.0036,16),rise=.26,skin=.0045,sew=sew,parts=parts,fabric='cotton',drape=let_fall(who,.05,0.,.8,stiff=.55,cuff=.060,down=True,skin=.0045,seed=16,from_=(.06,.28),wide=110,held=lambda s:s.waisty-.006),field=into_waistband(lambda s:s.waisty-.006,ease=.0085,arm_ease=(.0095,.0125,.0095),sig=.016,slope=.75,rise=.80,high=.008),meta=dict(hard='#e4dfd3',trim='#5e1f2b',tucks=1,falls=1),detail=.4,target=9000,drop=.045)
    return upper(who,key,.0085 if not f else .0075,(.009,.0105,.008) if not f else (.0065,.009,.007),.016,.75,1.955,lambda s,P:s.hipy-.05*h,dict(rx=.064,rf=.078,rb=.060,front=.036,back=.022,vee=.012),lambda s,V:folds(s,V,.0036,.0028,.0036,.0040,.0050,.0040,.0030,16),rise=.80,skin=.0045,sew=sew,parts=parts,fabric='cotton',meta=dict(hard='#e4dfd3',trim='#5e1f2b',tucks=1),detail=.4,target=9000)
def tie(s,C,y0,part=1):
    h=s.h; zf=lambda x,y:C.on(np.array([[x,y,.0]]))[0]; r=Rays((C.X,C.F)); yt=y0+.012; yb=s.waisty+.018*h; n=26; y=np.linspace(yt-.026,yb,n); half=np.interp(np.linspace(0,1,n),[0,.10,.85,.93,1.],[.0125,.015,.034,.036,.001])*h**.5; cols=np.linspace(-1,1,7); P=np.stack([np.stack([c*half,y],1) for c in cols],1).reshape(-1,2); q=np.c_[P,np.full(len(P),.6)]; t,d,_,_=r.run(q,np.tile([0,0,-1.],(len(q),1))); z=np.where(t>=0,.6-d,np.nan).reshape(n,7); zc=np.nanmax(z,1); zc=ndi.gaussian_filter1d(np.where(np.isfinite(zc),zc,np.nanmax(zc)),2.5); Z=zc[:,None]+.0070-.0036*np.abs(cols)[None]**2; V=np.c_[P,Z.ravel()]; back=V.copy(); V=V.reshape(n,7,3); rim=np.r_['0,2',V[:,:1].reshape(-1,3)] if False else None
    fl=np.stack([V[...,0]+V[...,1]*.0,V[...,1]],2).reshape(-1,2); o=[piece(V.reshape(-1,3),grid_faces(n,7),np.tile([0,0,1.],(n*7,1)),fl,part,light=True,stiff=False,free=True)]   # (it keeps its place over the shirt when a jacket presses the shirt in)
    # the knot
    k=5; ys=np.linspace(yt+.004,yt-.030,k); hw=np.array([.0155,.0165,.0150,.0125,.0105])*h**.5; cc=np.linspace(-1,1,7); z0=zc[0]+.004; K=np.stack([np.stack([cc*hw[i],np.full(7,ys[i])-.0012*np.abs(cc),z0+.0125*np.sqrt(np.maximum(1-cc**2,0))*np.interp(i,[0,2,4],[.7,1,.7])-.004*(np.abs(cc)>.99)],1) for i in range(k)]); o.append(piece(K.reshape(-1,3),grid_faces(k,7),np.tile([0,0,1.],(k*7,1)),K.reshape(-1,3)[:,:2]*1.,part,np.tile(np.linspace(.05,-.05,k)[:,None],(1,7)).ravel(),light=True,free=True)); return o
def turtleneck(who):
    f=F(who); s=fit(who); h=s.h
    def sew(s,w): w.seams(.0006,.0018); w.rib('hem',.035,.0050,.0007,.0006); w.rib('cuff',.040,.0050,.0007,.0006); w.sh+=.010*np.sin(2*np.pi*w.x/.0045)*0; return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); P,_=C.edge(high_edge(s,s.shy-.05*h)); P=smoothly(P,8,True); i=np.argmin(P[:,2]); P=np.roll(P,-i,0); P,_=even_path(np.r_[P,P[:1]],71); P=P[:-1]; g=s.f['all']; hi=(.050 if f else .050)*h; R=[]; Nn=[]; us=[0,.12,.35,.6,.82,.95,1.,.97,.80,.55,.28,-.07]; of=[.0035,.0045,.0048,.0048,.0050,.0058,.0078,.0098,.0104,.0106,.0108,.0100]; c=np.array([0,s.neck[2]+.004]); 
        for u,o_ in zip(us,of):
            q=P+np.array([0,1.,.16])*(hi*u); e=q[:,[0,2]]-c-np.array([0,.16*hi*u]); e/=np.linalg.norm(e,axis=1,keepdims=True); E=np.c_[e[:,0],0*e[:,0],e[:,1]]; base=np.c_[np.zeros(len(P)),q[:,1],np.full(len(P),c[1]+.16*hi*u)]; far=np.zeros(len(P)); 
            for r in np.linspace(.006,.12,90): inn=sample(g,base+E*r)<0; far=np.where(inn,r,far)
            far=ndi.gaussian_filter1d(far,3,mode='wrap'); own=((q-base)*E).sum(1); rr=far+o_; k=sm(0,.30,u) if o_<.0060 else 1.; rr=own*(1-k)+rr*k if u<.3 and o_<.006 else rr; k2=1-sm(.0,.42,u); rr=rr*(1-k2)+np.maximum(rr,own+.0032)*k2 if o_>.0078 else rr; R.append(base+E*rr[:,None]); Nn.append(E if o_>.0078 or u<1 and o_>.0065 else -E)
        V=np.stack(R); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; fl=np.stack([np.tile(L,(len(us),1)),np.linspace(0,2.0*hi,len(us))[:,None]*np.ones((1,len(P)))],2).reshape(-1,2); th=np.arange(len(P)); sh=np.tile(.03*np.sin(2*np.pi*th/2.),(len(us),1)); return [piece(V.reshape(-1,3),grid_faces(len(us),len(P),True),np.stack(Nn).reshape(-1,3),fl,0,sh.ravel(),light=True,free=True,neck=True)]
    return upper(who,'turtleneck',.0055 if f else .0095,(.0045,.0060,.0035) if f else (.007,.009,.005),.013 if f else .020,.75 if f else .45,1.95,lambda s,P:s.hemy+(.018 if f else .0),dict(rx=.058,rf=.072,rb=.056,front=.012,back=.004),lambda s,V:folds(s,V,.0022,.0018,.0028,.0024,.0036,.0034,.0018,17,.06),rise=.90 if f else .55,skin=.0042,sew=sew,parts=parts,fabric='jersey',detail=.8,loose=not f)
def blouse(who):
    s=fit(who); h=s.h
    def sew(s,w):
        x=w.x; ax=np.abs(x); y=w.y; fr=w.lab==1; w.seams(.0005,.0014); w.hem('hem',.008,light=-.04); d,a=w.edge('cuff'); w.h+=(1-sm(.045,.047,d))*.0012; w.sh-=ridge(d,.046,.0016)*.14; w.h+=np.exp(-((d-.075)/.03)**2)*np.sin(a/.0045+2*np.sin(a/.02))*.0011*(d>.046); w.hem('neck',.007,light=-.03); w.h-=np.where(fr,ridge(x,.010,.0014)*.0009,0); w.sh-=np.where(fr,ridge(x,.010,.0014)*.12,0); return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); q=X[[l for l in loops(F_) if top_loops(s)(X[l])=='neck'][0]]; y0=q[q[:,2]>s.neck[2]][:,1].min(); P,_=C.edge(high_edge(s,y0+.02)); P,_=even_path(smoothly(P,6),110); o=[turned(C,P,lambda t:(lambda k:grow_in(k,[0,.06,.35,.7,1],[.012,.036,.050,.044,.040]))(np.minimum(t,1-t)*2),lambda t:.018*sm(.25,.8,np.minimum(t,1-t)*2),free=True)]; return o+[button(X,F_,np.array([.0,y0-.016-i*.062*h,.5]),.0045,n=10) for i in range(5)]
    return upper(who,'blouse',.0110,(.012,.017,.013),.020,.21,1.93,lambda s,P:s.hipy-.045*h,dict(rx=.074,rf=.09,rb=.064,front=.10,back=.03,vee=.060),lambda s,V:folds(s,V,.0018,.0030,.0010,.0,.0050,.0,.0040,18),rise=.26,skin=.0055,sew=sew,parts=parts,fabric='satin',drape=let_fall(who,.09,0.,.8,stiff=.40,cuff=.050,down=True,skin=.0055,seed=18,wide=80,from_=(.04,.16),held=lambda s:s.waisty+.008),field=into_waistband(lambda s:s.waisty+.008,ease=.0110,arm_ease=(.012,.017,.013),sig=.020,slope=.30,rise=.60),meta=dict(hard='#e8e2d6',tucks=1,rough=.56,falls=1),detail=.3,target=9500,drop=.045)
def offshoulder(who):
    s=fit(who); h=s.h; edge=lambda P:s.shy-.052*h-.028*h*gauss(P[:,0],.10)*(P[:,2]>0)-.012*h*gauss(P[:,0],.10)*(P[:,2]<0)-P[:,1]+np.minimum(.85*np.maximum(0,np.abs(P[:,0])-.158*h),0.03)
    def sew(s,w): w.seams(.0006,.0016); w.hem('hem',.018,rows=2,light=-.04); w.hem('cuff',.014,light=-.04); d,a=w.where(lambda Q:Q[:,1]>s.shy-.10*h); w.h+=(1-sm(.013,.015,d))*(.0010+.0005*np.sin(2*np.pi*a/.006)); w.h+=np.exp(-((d-.03)/.02)**2)*np.sin(a/.006+2*np.sin(a/.024))*.0009; return w.done()
    return upper(who,'offshoulder',.0085,(.0075,.0100,.0090),.018,.21,1.55,lambda s,P:s.hemy+.022*h,dict(rx=.30,rf=.40,rb=.40,front=.0,back=.0) if False else dict(rx=.05,rf=.06,rb=.05,front=.01,back=.01),lambda s,V:folds(s,V,.0018,.0,.0010,.0,.0040,seed=19)*ease01(.0,.06,edge(V)),rise=.24,skin=.0055,drape=let_fall(who,.09,arm=.8,skin=.0055,seed=19,down=True),dense=lap_points(who),sew=sew,fabric='jersey',extra_cuts=[edge],detail=.7,target=8000,loose=False,bare=no_straps(s),meta=dict(sleeveless=1,falls=1))
def strapped(s,front=.064,mid=.036,back=.004,side=.018,xs=None):
    """the top edge of something held up by thin straps"""
    b=bust(s); k=s.h; xs=xs or b[0]-.002
    return lambda P:b[1]+np.where(P[:,2]>s.zmid(P[:,1]),np.interp(np.abs(P[:,0]),[0,xs*.45,xs,xs+.045*k,.16*k],[mid*k,(mid+.004)*k,front*k,(side+.012)*k,side*k]),np.interp(np.abs(P[:,0]),[0,.08*k,.16*k],[back*k,(back+.004)*k,side*k]))-P[:,1]
def no_straps(s):
    """the straps of what is worn beneath are left out where shoulders are bare (there is skin under them)"""
    b=bust(s); k=s.h; return lambda P:P[:,1]>b[1]+np.where(P[:,2]>s.zmid(P[:,1]),np.interp(np.abs(P[:,0]),[0,.02*k,b[0]-.004,b[0]+.075*k,.2*k],[.002,.012*k,.058*k,.010*k,.0]),.002)
def straps(s,X,F_,wide=.0085,xb=.070,xf=None,part=0,top=None,behind=0.):
    """from the front edge over the shoulder to the back. behind: how far in behind the cloth its front end goes (at the back the cloth lies flat on her: it would go under her skin)"""
    b=bust(s); f=s.f['all']; over=skin_under(s,.008); o=[]; C=Cloth(X,F_); xf=xf or b[0]-.002; yc=s.shy-.075*s.h; zc=s.zmid(np.array([s.shy]))[0]; e=X[np.concatenate([l for l in loops(F_) if X[l,1].mean()>b[1]-.08])]; yf=e[(e[:,2]>zc)&(np.abs(e[:,0]-xf)<.012)][:,1].max(); yb=e[(e[:,2]<zc)&(np.abs(e[:,0]-xb)<.012)][:,1].max()
    for q in(1,-1):
        P=[]
        for u in np.linspace(0,1,40):
            th=np.radians(-28+236*u); x=(xf*(1-u)+xb*u-.012*np.sin(np.pi*u)*0+.016*np.sin(np.pi*min(u*1.1,1)))*q; d=np.array([0,np.sin(th),np.cos(th)]); c=np.array([x,yc,zc]); r=np.linspace(.0,.24,241); g=sample(f,c+d*r[:,None]); i=np.where(g<=0)[0]; P.append(c+d*(r[i[-1]] if len(i) else 0))
        P=np.array(P); k=((P[:,2]>zc)&(P[:,1]>yf-.006))|((P[:,2]<=zc)&(P[:,1]>yb-.006)); P=P[k]; P,_=even_path(smoothly(P,8),34);  G=grad(f,P); G/=np.linalg.norm(G,axis=1,keepdims=True); G=smoothly(G,3); G/=np.linalg.norm(G,axis=1,keepdims=True); 
        for _ in range(5): h_,G=over(P); P=smoothly(P+G*(.0024-h_)[:,None],1)   # (on the skin all the way: once, and evened out after, it lay a centimetre over the hollows beside the collar bone and the shoulder blade)
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
        for l,at,yy in((L,0,yf),(L[-1]-L,-1,yb)): c_=e[np.argmin(np.linalg.norm((e-P[at])*[1,.3,1],axis=1)+np.where(np.sign(e[:,0])==q,0,1))]; P=P+(c_-[0,.003 if behind and at==0 else .008,0]-G[at]*behind*(at==0)-P[at])*(np.clip(1-l/.055,0,1)**1.5)[:,None]
        t=strip(P,G,wide,.0022,part); n_=np.cross(t['V'][t['F'][:,1]]-t['V'][t['F'][:,0]],t['V'][t['F'][:,2]]-t['V'][t['F'][:,0]])
        if (n_*np.tile(G,(4,1))[t['F'][:,0]]).sum()<0: t['F']=t['F'][:,::-1]
        t['body']='skin'; t['stiff']=False; o.append(t)
    return o
def camisole(who):
    s=fit(who); h=s.h
    def sew(s,w): w.seams(.0005,.0014); w.hem('hem',.010,light=-.04); d,a=w.where(lambda Q:Q[:,1]>s.waisty+.1); w.h+=(1-sm(.0065,.008,d))*.0010; w.sh-=ridge(d,.008,.0013)*.10; return w.done()
    return upper(who,'camisole',.0075,.006,.016,.21,.5,lambda s,P:s.hemy+.015*h,dict(rx=.05,rf=.06,rb=.05,front=.01,back=.01),lambda s,V:folds(s,V,.0015,.0,.0010,.0,seed=20)*ease01(.0,.05,strapped(s)(V)),rise=.24,sew=sew,fabric='satin',sleeves=None,extra_cuts=[strapped(s)],lies=True,parts=lambda s,X,F_:straps(s,X,F_,behind=.0020),meta=dict(rough=.58,falls=1),detail=.3,target=7500,size=512,bare=no_straps(s),drop=.045,drape=let_fall(who,.10,stiff=.15,noise=.003,seed=9,wide=45,skin=.0050),dense=lap_points(who))
# ---------- legs ----------
def tailored(who,key,ease,hip_ease,leg,cuff,waist,fabric,sew,ex,parts=None,**kw):
    return lower(who,key,ease,hip_ease,kw.pop('sig',.013),kw.pop('slope',.30),1.95,waist,ex,sew=sew,fabric=fabric,leg=leg,cuffy=cuff,parts=parts,**kw)
def fly(w,s,wy,band=.0385,deep=.17):
    x,y=w.x,w.y; fr=(w.lab>=2)&(x>0); d,a=w.edge('waist'); w.h+=(1-sm(band,band+.0015,d))*.0010; w.sh-=ridge(d,band+.001,.0012)*.12; w.h-=np.where(fr,ridge(x,0,.0016)*.0010*(y>wy-deep-.02),0); w.sh-=np.where(fr&(y>wy-deep)&(y<wy-band),ridge(x,.031,.0010)*.08,0); return d,a
def slant(w,s,wy,at=.112,run=.30,low=.19):
    x=np.abs(w.x); y=w.y; p=(x-at*s.h)-((wy-.042)-y)*run; m=(w.lab>=2)&(y<wy-.040)&(y>wy-low); w.sh-=np.where(m,ridge(p,0,.0014)*.20,0); w.h+=np.where(m,-.0010*ridge(p,0,.0018)+.0006*sm(.0,.004,-p),0)
def chinos(who):
    f=F(who)
    def sew(s,w,wy): w.seams(.0006,.0015); w.stitch(w.seam,w.y,.0045,-.05,m=(np.abs(w.x)>.10*s.h)*1.); fly(w,s,wy); slant(w,s,wy); w.hem('cuff',.025,light=-.04); bk=(w.lab<2)&(w.lab>=0); ax=np.abs(w.x); q=bk&(ax>.045*s.h)&(ax<.145*s.h); w.sh-=np.where(q,ridge(w.y,wy-.10,.0014)*.2,0); w.h-=np.where(q,ridge(w.y,wy-.10,.0018)*.0010,0); w.sh-=.010*np.abs(w.noise(.03,2)); return w.done()
    return tailored(who,'chinos',(.009,.011,.011),.007,(.080,.066) if not f else (.066,.056),lambda s,P:.062,lambda s:s.waisty-.044,'cotton',sew,lambda s,V,wy:leg_folds(s,V,wy,.0028,.0030,.0050,seed=7),parts=lambda s,X,F_,wy:loops_on_band(s,X,F_,wy)+[button(X,F_,np.array([.004,wy-.022,.5]),.0075)],meta=dict(hard='#4a4034'),detail=.55)
def joggers(who):
    f=F(who)
    def sew(s,w,wy): w.seams(.0008,.0018); w.rib('waist',.042,.0056,.0008,.0008); w.rib('cuff',.050,.0052,.0008,-.0006); slant(w,s,wy,.118,.16,.21); return w.done()
    def parts(s,X,F_,wy):
        C=Cloth(X,F_); o=[]
        for q in(1,-1): L=[on_surface(X,F_,np.array([q*(.010+.012*v),wy-.030-v*.11*s.h]))[0]+[0,0,.0035] for v in np.linspace(0,1,12)]; o.append(line(C,np.array(L),.0055,part=1,thick=.0042,n=20))
        return o
    return tailored(who,'joggers',(.013,.017,.010),.009,(.080,.064) if not f else (.066,.055),lambda s,P:.096 if not f else .092,lambda s:s.waisty-(.030 if not f else .012),'jersey',sew,lambda s,V,wy:leg_folds(s,V,wy,.0034,.0044,.0070,.0030,seed=8)*ease01(.125,.155,V[:,1])+.006*gauss(V[:,1]-.185,.035)-.012*ease01(.150,.125,V[:,1]),parts=parts,up_=.0,detail=.5,meta=dict(trim='#e9e5dc'))
def shorts(who):
    f=F(who)
    def sew(s,w,wy):
        w.seams(.0007,.0016); g=.18 if f else -.05; fly(w,s,wy); d,a=w.edge('waist'); w.stitch(d,a,.0365,g); w.stitch(d,a,.004,g); slant(w,s,wy,.108,.32,.16); w.hem('cuff',.022 if not f else .012,light=g); bk=(w.lab<2)&(w.lab>=0); ax=np.abs(w.x); h=s.h; yt=wy-.095; u=(ax-.088*h)/(.064*h); v=(yt-w.y)/(.115*h); ins=np.minimum.reduce([(1-np.abs(u))*.064*h,v*.115*h,((1.-.16*np.abs(u))-v)*.115*h]); w.h+=np.where(bk,sm(0,.0015,ins)*.0011,0); w.sh+=np.where(bk,ridge(ins,.003,.0011)*g,0); w.sh-=np.where(bk,ridge(ins,0,.0018)*.10,0); w.sh-=.010*np.abs(w.noise(.03,2)); return w.done()
    return lower(who,'shorts',(.017,.022,.022) if not f else (.010,.012,.012),.009 if not f else .006,.015,.45 if not f else .30,.80 if not f else .30,lambda s:s.waisty-(.032 if not f else .002),lambda s,V,wy:leg_folds(s,V,wy,.0030,.0,.0,.0,seed=9),sew=sew,fabric='cotton' if not f else 'denim',parts=lambda s,X,F_,wy:loops_on_band(s,X,F_,wy)+[button(X,F_,np.array([.004,wy-.022,.5]),.0075)],target=6000,size=512,meta=dict(hard='#4a4034'),detail=.55,gusset=.022 if f else 0,apart=0 if f else .009)
def leggings(who):
    def sew(s,w,wy): w.seams(.0005,.0014); d,a=w.edge('waist'); w.h+=(1-sm(.055,.057,d))*.0007; w.sh-=ridge(d,.056,.0014)*.10; w.hem('cuff',.012,light=-.05); return w.done()
    return lower(who,'leggings',.0022,.0024,.007,None,1.9,lambda s:s.waisty+.012,lambda s,V,wy:np.zeros(len(V)),skin=.0022,sew=sew,fabric='jersey',cuffy=lambda s,P:.108,target=6500,size=512,detail=.35,meta=dict(rough=.70,tie=dict(reach=.012,keep=8)),snug=True)
def tight_skirt(who,key,end,flare,fabric,ease=.0060,sew_=None,**kw):
    s=fit(who); h=s.h
    def sew(s,w,y0):
        w.seams(.0006,.0016); w.hem('hem',.022,light=-.03); d,a=w.edge('waist'); w.h+=(1-sm(.034,.0355,d))*.0010; w.sh-=ridge(d,.035,.0013)*.13; bk=w.lab==0; w.h-=np.where(bk,ridge(w.x,0,.0016)*.0009,0); w.sh-=np.where(bk,ridge(w.x,0,.0015)*.12,0)
        for q in(.07*h,): m=(w.y>y0-.14)&(w.y<y0-.034); w.h-=np.where(m,ridge(np.abs(w.x),q,.0014)*.0008*sm(y0-.14,y0-.10,w.y),0); w.sh-=np.where(m,ridge(np.abs(w.x),q,.0013)*.08*sm(y0-.14,y0-.10,w.y),0)
        if sew_: sew_(s,w,y0)
        return w.done()
    return gown(who,key,lambda s:s.waisty+.012,flare,end,None,None,slot='bottom',sew=sew,deep=0,every=.018,fabric=fabric,target=10000,hip=ease,**kw)
def pencil(who): return tight_skirt(who,'pencilskirt',lambda s:s.leg['L'][1][1]-.005,lambda d:-.24*sm(.14,.30,d),'wool',size=512,detail=.5)
def mini(who):
    def more(s,w,y0): d,a=w.edge('hem'); w.stitch(d,a,.0195,.20); d,a=w.edge('waist'); w.stitch(d,a,.0335,.20); w.stitch(d,a,.004,.20); fr=w.lab==1; w.h-=np.where(fr,ridge(w.x,.002,.0016)*.0010,0); w.stitch(np.where(fr,np.abs(w.x-.002),9),w.y,.006,.20); q=np.hypot(np.abs(w.x)-.165*s.h,y0-.036-w.y); m=fr&(w.y<y0-.035)&(np.abs(w.x)<.166*s.h); w.sh+=np.where(m,ridge(np.abs(q-.078*s.h),.003,.0012)*.18,0); w.sh-=.010*np.abs(w.noise(.03,2))
    return tight_skirt(who,'miniskirt',lambda s:s.crotch-.125*s.h,.10,'denim',sew_=more,size=512,detail=.55)
# ---------- all in one ----------
def cocktail(who):
    s=fit(who); h=s.h
    def sew(s,w,y0): w.seams(.0005,.0014); w.hem('hem',.016,light=-.03); w.hem('cuff',.008,light=-.03); w.hem('neck',.008,light=-.03); w.h-=ridge(w.y,y0,.0014)*.0007*0; m=(w.lab<6)&(np.abs(np.abs(w.x)-.072*h)<.01); w.h-=np.where(m,ridge(np.abs(w.x),.072*h,.0014)*.0006,0); w.sh-=np.where(m,ridge(np.abs(w.x),.072*h,.0013)*.05,0); return w.done()
    return gown(who,'cocktail',lambda s:s.waisty+.006,lambda d:-.20*sm(.14,.30,d),lambda s:s.leg['L'][1][1]+.085*h,dict(rx=.098,rf=.12,rb=.09,front=.080,back=.085,vee=.045),None,sew=sew,deep=0,above=lambda s,V:folds(s,V,.0010,.0008,.0016,.0010,seed=6),hip=.0055,ease=.0045,fabric='crepe',armhole=(.030,8),every=.026,target=10000,sig=.014,meta=dict(rough=.60))
def slip(who):
    s=fit(who); h=s.h
    def sew(s,w,y0): w.hem('hem',.008,light=-.03); d,a=w.where(lambda Q:Q[:,1]>s.waisty+.1); w.h+=(1-sm(.0060,.0075,d))*.0010; w.sh-=ridge(d,.0075,.0013)*.10; w.h-=ridge(w.seam,0,.0012)*.0004; return w.done()
    return gown(who,'slip',lambda s:s.waisty+.004,lambda d:.02+.20*sm(.20,.6,d),lambda s:s.leg['L'][1][1]-.10*h,None,None,sew=sew,pleats=9,deep=.011,start=.25,above=lambda s,V:folds(s,V,.0018,.0,.0024,.0022,seed=7),seed=7,hip=.0065,ease=.0055,drape=let_swing(who,.10,stiff=.40,noise=.004,seed=7,wide=90),fabric='satin',cuts=[lambda s,P:strapped(s,.064,.030)(P)],target=9500,lies=True,parts=lambda s,X,F_:straps(s,X,F_,behind=.0020),pinedge=lambda s,V:strapped(s,.064,.030)(V)<.012,meta=dict(rough=.56),detail=.25,bare=no_straps(s))
def belt_round(s,X,F_,y,wide,part=0,thick=.0036,buckle=True):
    """a belt at the height y"""
    r=Rays((X,F_)); th=np.linspace(0,2*np.pi,73); D=np.stack([np.sin(th),0*th,np.cos(th)],1)
    def out(y):   # how far out the cloth is, all the way round at this height
        t,d,_,_=r.run(np.array([0,y,z0])-0*D,D); d=np.where(t>=0,d,np.nan); d=np.where(np.isfinite(d),d,np.nanmedian(d)); d=np.minimum(d,ndi.median_filter(d,9,mode='wrap')+.004); d[:-1]=ndi.gaussian_filter1d(d[:-1],1.5,mode='wrap'); d[-1]=d[0]; return d
    # it leans as the cloth under it does, from its one edge to the other: an upright hoop stands off above a waist
    z0=s.zmid(np.array([y]))[0]; lo,mid,hi=out(y-wide*.42),out(y),out(y+wide*.42); lean=(hi-lo)/(wide*.84); d=np.maximum(mid,(lo+hi)/2); P=np.array([0,y,z0])+D*d[:,None]; N_=D-lean[:,None]*np.array([0,1.,0]); N_/=np.linalg.norm(N_,axis=1,keepdims=True); o=strip(P,N_,wide,thick,part=part); f=np.cross(o['V'][o['F'][:,1]]-o['V'][o['F'][:,0]],o['V'][o['F'][:,2]]-o['V'][o['F'][:,0]])
    if (f*np.tile(N_,(4,1))[o['F'][:,0]]).sum()<0: o['F']=o['F'][:,::-1]
    o['stiff']=False; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; o['flat']=np.concatenate([np.c_[L,np.full(len(L),k*wide)] for k in(0,.05,.95,1)]); return [o]
def jumpsuit(who):
    s=fit(who); h=s.h; y0=s.waisty+.004; cuff=.062
    t=s.top(ease=.0055,sig=.016,slope=.7,rise=1.1,legs=False,sleeves=False); L=s.legsfield((.010,.014,.016),.013,.30,.0075,.025,None,(.074,.082)); g=smin(np.where(s.Y>s.hipy-.12,t+1.3*np.maximum(0,y0-.015-s.Y)**2,.09),np.where(s.Y<y0+.05,L+5.*np.maximum(0,s.Y-y0+.05)**2,.09),.028); neck=dict(rx=.086,rf=.10,rb=.075,front=.090,back=.05,vee=.075)
    # (the top and the legs each fade out inside the other: no ledge at the hip)
    V,F_=cutout(s,g,[lambda P:s.ring(P,**neck),lambda P:sleeveless(s,P,.024,8),lambda P:P[:,1]-cuff-.034*sm(s.leg['L'][2][2]-.050,s.leg['L'][2][2]+.078,P[:,2])]); lz=lambda P:P[:,2]-np.where(P[:,1]>y0,s.zmid(P[:,1]),np.interp(P[:,1],[s.leg['L'][2][1],s.leg['L'][1][1],s.crotch,s.waisty+.1],[s.leg['L'][2][2]-.012,s.leg['L'][1][2]-.012,s.leg['L'][0][2]-.018,s.leg['L'][0][2]-.005]))
    V,F_,(fr,up,le)=smooth_labels(V,F_,[lz,lambda P:P[:,1]-y0,lambda P:P[:,0]]); lab=np.where(up,fr*1,6+fr*1+le*2); V0_=V.copy(); y=V[:,1]; d=folds(s,V,.0022,.0,.0024,.0024,seed=9)*ease01(y0-.005,y0+.040,y)+leg_folds(s,V,y0+.02,.0020,.0016,.0030,.0022,seed=10)*ease01(y0-.03,y0-.10,y)
    top_=np.concatenate([V[l] for l in loops(F_) if V[l,1].mean()>s.waisty]); edge=cKDTree(top_).query(V)[0]; b_=np.where(s.Y<.13,.09,s.f['all']); X=settle(V,F_,d,b_,.0045,pin=1-ease01(0,.035,edge)); X=let_fall(who,.07,0.,stiff=.50,skin=.0045,seed=36,wide=80,from_=(.10,.24),held=lambda s:y0)(s,X,F_,b_); X=let_hang(who,.10,stiff=.45,skin=.005,seed=31)(s,X,F_,b_,y0-.02); X=evenloop(X,F_,10)
    def lw(q): m=q.mean(0); return 'hem' if m[1]<.3 else 'neck' if abs(m[0])<.05 else 'cuff'
    def sew(s,w):
        w.seams(.0006,.0014); w.hem('hem',.03,light=-.03); w.hem('cuff',.009,light=-.04); w.hem('neck',.010,light=-.04); fr_=(w.lab==1); w.h-=np.where(fr_&(w.y<s.shy-.15*h),ridge(w.x,.006,.0014)*.0009,0); w.sh-=np.where(fr_&(w.y<s.shy-.15*h),ridge(w.x,.006,.0014)*.11,0); x=np.abs(w.x); p=(x-.112*h)-((y0-.02)-w.y)*.28; m=np.isin(w.lab,(7,9))&(w.y<y0-.02)&(w.y>y0-.17); w.sh-=np.where(m,ridge(p,0,.0014)*.18,0); w.h-=np.where(m,ridge(p,0,.0018)*.0010,0)
        t_=np.where(w.x>0,s.along(w.P,s.leg['L'])[0],s.along(w.P,s.leg['R'])[0]); cx=np.interp(w.y,[s.leg['L'][2][1],s.leg['L'][1][1],s.leg['L'][0][1]],[s.leg['L'][2][0],s.leg['L'][1][0]-.002,s.leg['L'][0][0]-.004]); m=np.where(w.y<s.crotch+.05,1,sm(s.hipy+.05,s.crotch+.05,w.y))*np.isin(w.lab,(7,9)); w.h+=ridge(x,cx,.006)*.0014*m; return w.done()
    return finish(who,'jumpsuit',X,F_,lab,up=UPS(V),flat_from=V0_,target=13500,fabric='crepe',shade=lambda c:sew(s,Sew(c,X,F_,lw)),meta=dict(slot='onepiece',sleeveless=1,legs=1,rough=.72),follows=dict(legs=True),extra_parts=belt_round(s,X,F_,y0+.004,.034),detail=.6)
def dressshirt(who): return shirttie(who,'dressshirt',False)
ALL.update(jumpsuit=jumpsuit,dressshirt=dressshirt,blazer=blazer,jacket=jacket,coat=coat,leather=leather,bomber=bomber,waistcoat=waistcoat,hoodie=hoodie,polo=polo,shirttie=shirttie,turtleneck=turtleneck,blouse=blouse,offshoulder=offshoulder,camisole=camisole,chinos=chinos,joggers=joggers,shorts=shorts,leggings=leggings,pencilskirt=pencil,miniskirt=mini,cocktail=cocktail,slip=slip)
if __name__=='__main__':
    for a in sys.argv[1:]:
        w,k=a.split('.'); t=time.time(); ALL[k](w); print(a,'%.0fs'%(time.time()-t),flush=True)
