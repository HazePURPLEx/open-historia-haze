"""Swimwear, underwear with lace, and nightwear. python3 swim.py her.swimsuit him.robe ...
What is worn next to the skin (slot `under`) always covers at least where the bodies' files have no skin: `whole_` says so at once if one does not. (His stop at the
trunks' hems, so there are no briefs for him here.)"""
from clothes import *
import swim_check
# ---------- what is sewn on ----------
def lace(w,d,a,wide=.020,p=.0165,much=1.):
    """a band of lace sewn over the cloth along an edge: scallops, a flower in each, and net between them. The cloth under it is whole"""
    a=a*(1+0); u=((a/p)%1)-.5; deep=wide-.0045+.0045*np.sqrt(np.clip(1-(2*u)**2,0,1)); on=(d<deep)*1.; rim=ridge(d,deep-.0010,.0009)*(d<deep+.002); c=wide*.50; x=u*p; y=d-c; r=np.hypot(x,y); th=np.arctan2(y,x); R=min(p,wide)*.40; petal=ridge(r,R*(.66+.34*np.cos(5*th+np.floor(a/p)*1.3)),.0009)+ridge(r,R*.20,.0009); q=.0042; net=np.maximum(ridge(((a+d)/q)%1,.5,.16),ridge(((a-d)/q)%1,.5,.16))*(r>R*1.02); t=np.clip(np.maximum.reduce([petal,rim*1.1,net*.55,ridge(d,.0012,.0010)]),0,1)*on; w.sh+=much*(t*.16-on*.085); w.h+=on*.0003+t*.00055
def ribbon(P,across,out,wide,part=0,**kw):
    """a flat band along P; `across` which way its width goes"""
    n=len(P); wd=np.broadcast_to(wide,n)[:,None]; A=np.broadcast_to(across,P.shape); O=np.broadcast_to(out,P.shape); V=np.stack([P-A*wd/2,P-A*wd*.25+O*.0008,P+A*wd*.25+O*.0008,P+A*wd/2],1).reshape(-1,3); F2=grid_faces(n,4); f=np.cross(V[F2[:,1]]-V[F2[:,0]],V[F2[:,2]]-V[F2[:,0]]); F2=F2[:,::-1] if (f*np.repeat(O,4,0)[F2[:,0]]).sum()<0 else F2; return piece(V,F2,np.repeat(O,4,0),None,part,light=True,**kw)   # (its right side outwards)
def bow(p,out,up,long=.030,wide=.012,tail=.060,part=0,follow_=None,**kw):
    """a tied bow: two loops, two ends and the knot, all one stiff thing"""
    out=out/np.linalg.norm(out); side=np.cross(up,out); side/=np.linalg.norm(side); up=np.cross(out,side); o=[]; t=np.linspace(0,1,15)
    for q in(1,-1):
        r=long*np.sin(np.pi*t)**.8; P=p+side*(q*r)[:,None]-up*(.22*r)[:,None]+out*(.0022+.0065*np.sin(np.pi*t)*(t<.5)+.0065*np.sin(np.pi*t)**3*(t>=.5)*.35)[:,None]; o.append(ribbon(P,up,out,wide*(.45+.75*np.sin(np.pi*t)),part))
        s_=np.linspace(0,1,9); P=p+side*(q*(.004+.28*tail*s_**1.2))[:,None]-up*(tail*(1. if q>0 else .86)*s_)[:,None]+out*(.0020+.0012*np.sin(s_*7+q))[:,None]; o.append(ribbon(P,side,out,wide*(.5+.35*s_),part))
    o.append(dict(knob(p+out*.0014,out,wide*.42,part=part,flat=.55),light=True)); 
    for e in o: e.update(stiff=True,**kw)
    m=np.mean([e['V'].mean(0) for e in o],0)
    b=0; V=np.concatenate([e['V'] for e in o]); F2=[]
    for e in o: F2.append(e['F']+b); b+=len(e['V'])
    return dict(V=V,F=np.concatenate(F2),part=part,light=True,stiff=True,**kw)
def laid(s,pts,off=.0030,n=44,it=8):
    """a line through these places, laid on the body: the line, and the way out"""
    f=s.f['all']; P,_=even_path(np.array(pts,float),n); a,b=P[0].copy(),P[-1].copy()
    for k in range(it):
        G=grad(f,P); G/=np.maximum(np.linalg.norm(G,axis=1,keepdims=True),1e-6); P=P-G*(sample(f,P)-off)[:,None]; P=smoothly(P,3) if k<it-2 else P
    G=grad(f,P); G=smoothly(G,4); G/=np.linalg.norm(G,axis=1,keepdims=True); return P,G
def tape(s,pts,wide,off=.0030,part=0,n=44,thick=.0020,ends=None):
    P,G=laid(s,pts,off,n)
    if ends is not None:   # it is sewn to the cloth at its ends
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
        for at,l,c in((0,L,ends[0]),(-1,L[-1]-L,ends[1])): 
            if c is not None: P=P+(c-P[at])*(np.clip(1-l/.045,0,1)**1.5)[:,None]
    o=strip(P,G,wide,thick,part); f=np.cross(o['V'][o['F'][:,1]]-o['V'][o['F'][:,0]],o['V'][o['F'][:,2]]-o['V'][o['F'][:,0]])
    if (f*np.tile(G,(4,1))[o['F'][:,0]]).sum()<0: o['F']=o['F'][:,::-1]
    o.update(body=True,stiff=False,light=True); return o
# ---------- next to the skin ----------
def span(s,g,firm):
    """firm cloth goes straight from one side of the bust to the other, and from there down to the waist"""
    if s.who!='her': return g
    b=bust(s)[1]; k=np.clip((s.Y-s.waisty+.02)/.06,0,1)*np.clip((b+.10-s.Y)/.06,0,1); q=ndi.gaussian_filter(g,[.030/H,.014/H,.012/H]); return g*(1-k)+np.minimum(g,np.maximum(q-.001,g-firm))*k
def cupped(s,g):
    """a lined cup keeps its own round shape: there the cloth is one smooth curve that clears everything under it"""
    b=bust(s); G=ndi.gaussian_filter(g,.012/H); w=np.zeros_like(g); B=body(s.who).allV; Z=axes()
    for q in(1,-1):
        p=np.array([b[0]*q,b[1],b[2]]); d=((Z[0][:,None,None]-p[0])**2+(Z[1][None,:,None]-p[1])**2+(Z[2][None,None,:]-p[2]+.02)**2)**.5; near=B[np.linalg.norm(B-p,axis=1)<.06]; off=max(0.,float(sample(G,near).max())); w=np.maximum(w,np.clip((.105-d)/.055,0,1)); s.cup_off=max(getattr(s,'cup_off',0.),off)
    w=w*w*(3-2*w); print('cups eased by %.1f mm'%(s.cup_off*1000)); return g*(1-w)+np.minimum(g,G-min(s.cup_off,.0060)-.0010)*w
def brief(s,P,rise,cut,seat): return np.minimum(briefline(s,P,rise,cut,seat),P[:,1]-s.crotch+.016*s.h)   # (nothing of it hangs between the legs)
def side_panel(s,w,half=.030):
    """the sides in a deeper shade, as if cut from a second cloth of the same colour"""
    d=np.abs(w.z-s.zmid(w.y)-.006)-(half+.010*gauss(w.y-s.waisty,.10))*s.h; on=1-sm(-.0008,.0008,d); on*=(np.abs(w.x)>.05); w.sh-=on*.16; w.h-=ridge(d,0,.0014)*.0006*(np.abs(w.x)>.05); return on
def next_to(who,key,want,sew,sig=(.018,.008,.018),ease=.0030,n=2,one=False,fabric='jersey',size=1024,parts=None,band=None,target=6000,meta=None,even=20,detail=.3,firm=0.,**kw):
    """want(s,P): above 0 where there is cloth. one: front and back are each one piece from top to bottom. band: lines (one above 0 on its own side) that cut off bands of the second colour"""
    s=fit(who); g=s.torso(); g=np.where(s.Y>s.waisty+.02,ndi.gaussian_filter(g,[.014/H,.008/H,.012/H])-.0015,g) if who=='her' else g; g=span(s,g,firm) if firm else g; g=np.minimum(g,ndi.gaussian_filter(g,.013/H)-.0022); g=cupped(s,g) if who=='her' else g; g=bridge(g,list(sig),.0005)-ease;   # (it is lined: a cloth with a shape of its own, smooth over whatever is under it)
    g=np.minimum(g,ndi.gaussian_filter(g,.004/H)+.0005)
    V,F_=surface(g); V,F_=split(V,F_,want(s,V),'pos')[:2]; V,F_=biggest(V,F_,n); V=evenloop(V,F_,even); zc=lambda P:P[:,2]-np.where(P[:,1]<s.crotch+.05,s.leg['L'][0][2]-.022,s.zmid(P[:,1])); cuts=[zc]+[(lambda P,b=b:b(s,P)) for b in (band or ())]
    V,F_,(fr,*bd)=smooth_labels(V,F_,cuts); c=V[F_].mean(1); lab=fr*1+(0 if one else 2*(c[:,1]>s.waisty+.02)); trim={}
    for i,b in enumerate(bd): lab=np.where(b,10+4*i+lab,lab); trim.update({int(k):1 for k in np.unique(lab[b])})
    V0_=V.copy(); X=round_bust(s,soften(V,F_,2),F_,60,.115); 
    def w(q):
        m=q[:,1].mean(); mid=abs(q[:,0].mean())<.03
        if m>s.waisty+.02: return ('toplow' if np.ptp(q[:,1])<.035 and mid and m<bust(s)[1] else 'tophigh') if who=='her' else 'top'
        return 'waist' if mid else 'leg'
    r=finish(who,key,X,F_,lab,flat_from=V0_,target=target,light=2400,size=size,fabric=fabric,shade=lambda c:sew(s,Sew(c,X,F_,w)),part_of=trim or None,extra_parts=parts(s,X,F_) if parts else (),meta=dict(slot='under',tie=dict(reach=.010,keep=8),**(meta or {})),hem=.006,thick=.0009,detail=detail,**kw); swim_check.whole(who,key,X,F_); return r
def low(s,P,fn): return np.where(P[:,1]<s.waisty+.02,fn,-1)
def high(s,P,fn): return np.where(P[:,1]>s.waisty+.02,fn,-1)
def cups(s,P,low_=.062,mid=.0,peak=.062,at=0.,side=.012,edge=-.006,back=-.006,wide=.075):
    """the shape of a bra without its straps: how far it goes under the middle of the bust, and how high over it in the middle, under the straps, at the side and behind"""
    b=bust(s); k=s.h; x=np.abs(P[:,0]); y=P[:,1]-b[1]; fr=P[:,2]>s.zmid(P[:,1]); xs=b[0]-.004+at*k; t=np.interp(x,[0,.02*k,xs,b[0]+wide*k,.2*k],[mid*k,(mid+.012)*k,peak*k,side*k,edge*k]); bk=np.interp(x,[.05*k,.15*k],[back*k,max(back,edge)*k]); return np.minimum(y+low_*k,np.where(fr,t,bk)-y)
def bound(w,names,wide=.0060,light=.05):
    """edges turned over a cord of the same cloth"""
    for n in names: d,a=w.edge(n); w.h+=(1-sm(wide-.001,wide+.001,d))*.0011; w.sh-=ridge(d,wide+.0004,.0012)*.12; w.stitch(d,a,wide*.55,light)
def dip(P): return .012*sm(-.05,.1,P[:,2])
def swimsuit(who):
    def want(s,P):
        k=s.h; x=np.abs(P[:,0]); fr=P[:,2]>s.zmid(P[:,1]); neck=s.ring(P,rx=.092,rf=.13,rb=.10,front=.135,back=.175); arm=(s.arm['L'][0][0]-.026*k-np.where(fr,.014*k,.020*k)*gauss(P[:,1]-s.shy,.09))-x+np.clip(bust(s)[1]+.045*k-P[:,1],0,1)*2.; return np.minimum.reduce([neck,arm,brief(s,P,.60,.88,.62)])
    def sew(s,w): side_panel(s,w); bound(w,('leg','tophigh'),.0065); w.h-=ridge(w.seam,0,.0014)*.0006; w.sh-=ridge(w.seam,0,.0014)*.05; return w.done()
    return next_to(who,'swimsuit',want,sew,sig=(.030,.012,.026),ease=.0034,n=1,one=True,firm=.024,target=7500,meta=dict(rough=.90))
def bikini(who):
    h=fit(who).h
    def want(s,P): return np.maximum(low(s,P,brief(s,P,.060,.98,.70)),high(s,P,cups(s,P,low_=.074,mid=.008,peak=.100,at=-.010,side=.024,edge=.014,back=.012)))
    def sew(s,w):
        bound(w,('leg','waist','tophigh','toplow'),.0055); return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); b=bust(s); k=s.h; o=[]; e=X[np.concatenate([l for l in loops(F_) if X[l,1].mean()>s.waisty])]; q=e[(e[:,2]>.02)&(e[:,0]>0)]; ap=q[np.argmax(q[:,1])]; n=s.neck
        for sg in(1,-1):   # one tape over each shoulder to a bow behind the neck
            f=np.array([sg,1,1]); pts=[ap,ap*[.92,1,1]+[0,.035,-.02],[.060*k,n[1]-.030*k,.045],[.052*k,n[1]+.004*k,n[2]+.005],[.036*k,n[1]+.012*k,n[2]-.042],[.004,n[1]+.008*k,n[2]-.060]]; o.append(tape(s,np.array(pts)*f,.0085,ends=(ap*f-[0,.006,0],None)))
        P,G=laid(s,[[.02,n[1]+.008*k,-.07],[-.02,n[1]+.008*k,-.07]],.0050,9); o.append(dict(bow(P[4],G[4],np.array([0,1.,0]),.026,.010,.075),body=True))
        z=X[(X[:,1]>s.waisty)&(X[:,2]<0)&(np.abs(X[:,0])<.02)]; p,m=C.on(np.array([[0,z[:,1].mean(),z[:,2].min()]])); o.append(bow(p[0]+m[0]*.001,m[0],np.array([0,1.,0]),.030,.012,.085))
        for sg in(1,-1):
            z=X[(X[:,1]<s.waisty)&(X[:,0]*sg>.10)]; l=z[np.argsort(-(z[:,0]*sg))[:40]]; y=z[np.abs(z[:,2]-l[:,2].mean())<.02][:,1].max()-.010; p,m=C.on(np.array([[l[:,0].mean(),y,l[:,2].mean()+.012]])); o.append(bow(p[0]+m[0]*.001,m[0],np.array([0,1.,0]),.026,.011,.075))
        return o
    return next_to(who,'bikini',want,sew,firm=.010,parts=parts,meta=dict(rough=.90))
def sporty(who):
    def want(s,P):
        b=bust(s); k=s.h; y=P[:,1]-b[1]; x=np.abs(P[:,0]); fr=P[:,2]>s.zmid(P[:,1]); neck=s.ring(P,rx=.082,rf=.11,rb=.085,front=.110,back=.065); arm=np.where(fr,s.arm['L'][0][0]-.032*k-.016*k*gauss(P[:,1]-s.shy,.09),s.arm['L'][0][0]-.032*k-.052*k*gauss(P[:,1]-s.shy+.055*k,.050))-x+np.clip(b[1]+.056*k-P[:,1],0,1)*2.; return np.maximum(low(s,P,brief(s,P,.085,.70,.50)),high(s,P,np.minimum.reduce([y+.100*k,neck,arm])))
    a=lambda s,P:np.where(P[:,1]<s.waisty+.02,P[:,1]-(s.hipy+.085*s.h-dip(P)*s.h-.026),-.05); b=lambda s,P:np.where(P[:,1]>s.waisty+.02,(bust(s)[1]-.100*s.h+.026)-P[:,1],-.05)
    def sew(s,w): bound(w,('leg','tophigh'),.0070); w.h-=ridge(w.seam,0,.0014)*.0006; w.sh-=ridge(w.seam,0,.0014)*.05; [w.stitch(w.edge(n)[0],w.edge(n)[1],.004,-.05) for n in('waist','toplow')]; return w.done()
    return next_to(who,'sporty',want,sew,ease=.0034,sig=(.022,.009,.022),band=[a,b],firm=.018,target=7000,meta=dict(rough=.90,trim='#e9e5dc'))
def lacy(w,rows):
    for n,wd in rows: d,a=w.edge(n); lace(w,d,a,wd)
def lace_set(who):
    def want(s,P): return np.maximum(low(s,P,brief(s,P,.062,.96,.66)),high(s,P,cups(s,P,low_=.080,mid=.020,peak=.094,side=.030,edge=.018,back=.012)))
    def sew(s,w): lacy(w,(('tophigh',.020),('waist',.022),('leg',.014))); w.hem('toplow',.008,light=-.05); b=bust(s); m=(w.lab==3); w.h-=np.where(m,ridge(np.abs(w.x)-b[0]*.98,.0,.0014)*.0006*(w.y<b[1]-.012),0); return w.done()
    return next_to(who,'laceset',want,sew,firm=.010,parts=lambda s,X,F_:straps_(s,X,F_,.0090)+[front_bow(s,X,F_)],fabric='jersey',meta=dict(rough=.90),detail=.35)
def straps_(s,X,F_,wide,behind=0.):
    o=straps(s,X,F_,wide,behind=behind); [e.update(light=True) for e in o]; return o
def front_bow(s,X,F_,low_=False):
    C=Cloth(X,F_); q=X[(np.abs(X[:,0])<.006)&(X[:,2]>0)&((X[:,1]<s.waisty) if low_ else (X[:,1]>s.waisty))]; p=q[np.argmax(q[:,1])]-[0,.006,0]; P,N_=C.on(p[None]); return bow(P[0]+N_[0]*.0010,N_[0],np.array([0,1.,0]),.0095,.0050,.014)
def bralette(who):
    def want(s,P): return np.maximum(low(s,P,brief(s,P,.095,.84,.58)),high(s,P,cups(s,P,low_=.098,mid=.018,peak=.082,side=.034,edge=.018,back=.012)))
    def sew(s,w): lacy(w,(('toplow',.036),('tophigh',.013),('waist',.030))); w.hem('leg',.0075,light=-.05); m=(w.lab==3); w.h-=np.where(m,ridge(w.x,0,.0014)*.0006,0); w.sh-=np.where(m,ridge(w.x,0,.0014)*.07,0); return w.done()
    return next_to(who,'bralette',want,sew,firm=.012,parts=lambda s,X,F_:straps_(s,X,F_,.0110),meta=dict(rough=.90),detail=.5)
def bodysuit(who):
    def want(s,P): return np.minimum(cups(s,P,low_=9.,mid=.018,peak=.082,side=.034,edge=.026,back=.020),brief(s,P,.60,.92,.62))
    def sew(s,w): lacy(w,(('tophigh',.030),('leg',.016))); w.h-=ridge(w.seam,0,.0014)*.0006; w.sh-=ridge(w.seam,0,.0014)*.05; x=np.abs(w.x); m=(w.y<bust(s)[1]-.02)&(w.y>s.hipy)&(w.lab==1); w.h-=np.where(m,ridge(x,.068*s.h,.0014)*.0006,0); w.sh-=np.where(m,ridge(x,.068*s.h,.0013)*.05,0); return w.done()
    return next_to(who,'bodysuit',want,sew,sig=(.030,.012,.026),ease=.0032,n=1,one=True,firm=.020,parts=lambda s,X,F_:straps_(s,X,F_,.0110),fabric='jersey',meta=dict(rough=.90),detail=.35,target=7500)
def trunk_seams(s,w):
    f=w.lab%10; x=np.abs(w.x); h=s.h; m=((f==1)|(f==3))&(w.y<s.hipy+.045*h); w.h-=np.where(m,ridge(x-.070*h,-.18*(w.y-s.hipy),.0015)*.0007,0); w.sh-=np.where(m,ridge(x-.070*h,-.18*(w.y-s.hipy),.0014)*.06,0)
def boxerbriefs(who):
    top=lambda s:s.hipy+.082*s.h
    def sew(s,w): w.h-=ridge(w.seam,0,.0014)*.0006; w.sh-=ridge(w.seam,0,.0014)*.05; w.hem('leg',.016,rows=2,light=-.05); d,a=w.edge('waist'); b=d<.030; w.h+=b*.0003*np.sin(2*np.pi*d/.0034); w.sh-=b*(ridge(d,.009,.0016)+ridge(d,.0225,.0016))*.20; trunk_seams(s,w); return w.done()
    return next_to(who,'boxerbriefs',lambda s,P:low_him(s,P,trunkline(s,P,.52,.082)),sew,sig=(.024,.012,.024),ease=.0032,n=1,one=True,band=[lambda s,P:P[:,1]-(top(s)-.01*sm(-.05,.1,P[:,2])-.030)],meta=dict(trim='#e4e1d9'),detail=.4,size=512)
def low_him(s,P,f): return np.where(P[:,1]<s.waisty+.05,f,-1)
def swimtrunks(who):
    def sew(s,w): side_panel(s,w,.034); bound(w,('leg',),.010); w.h-=ridge(w.seam,0,.0014)*.0006; w.sh-=ridge(w.seam,0,.0014)*.05; d,a=w.edge('waist'); w.h+=(1-sm(.023,.025,d))*.0009; w.sh-=ridge(d,.0245,.0014)*.12; return w.done()
    def parts(s,X,F_): return cord(s,X,F_,s.hipy+.082*s.h-.022,.055)
    return next_to(who,'swimtrunks',lambda s,P:low_him(s,P,trunkline(s,P,.37,.082)),sew,sig=(.024,.012,.024),ease=.0034,n=1,one=True,parts=parts,meta=dict(rough=.90,trim='#e9e5dc'),detail=.25,size=512)
def cord(s,X,F_,y,long=.07,part=1):
    """a drawstring's bow in the middle of a waistband"""
    p,n=on_surface(X,F_,np.array([0.,y])); return [bow(p+n*.0012,n,np.array([0,1.,0]),.020,.0050,long,part=part)]
# ---------- over it, and for the night ----------
def swimshorts(who):
    s=fit(who); wy=lambda s:s.waisty-.018
    def sew(s,w,wy): w.seams(.0007,.0016); d,a=w.edge('waist'); b=1-sm(.034,.036,d); w.h+=b*(.0010+.0008*np.sin(2*np.pi*a/.0085+1.2*np.sin(a/.03))); w.sh-=ridge(d,.035,.0018)*.14; w.hem('cuff',.020,light=-.05); slant(w,s,wy,.118,.20,.17); return w.done()
    return lower(who,'swimshorts',(.018,.024,.024),.009,.015,.85,.72,wy,lambda s,V,wy:leg_folds(s,V,wy,.0032,.0,.0,.0,seed=21),sew=sew,fabric='crepe',parts=lambda s,X,F_,y:cord(s,X,F_,y-.026,.075),target=6000,size=512,meta=dict(rough=.70,trim='#e9e5dc'),detail=.3,apart=.009)
def rashvest(who):
    s=fit(who)
    def sew(s,w): w.seams(.0004,.0014); w.stitch(w.seam,w.y,.0030,-.07); w.stitch(w.seam,w.y,.0058,-.07); w.hem('hem',.016,rows=2,light=-.05); w.hem('cuff',.012,rows=2,light=-.05); w.rib('neck',.022,.004,.0002,.0009); return w.done()
    return upper(who,'rashvest',.0062,(.0042,.0050,.0032),.016,.60,.66,lambda s,P:s.hipy-.03*s.h,dict(rx=.066,rf=.080,rb=.060,front=.034,back=.014),lambda s,V:folds(s,V,.0012,.0010,.0016,.0010,.0022,.0,.0010,23),rise=.90,skin=.0036,sew=sew,fabric='jersey',target=7500,part_of={k:1 for k in(2,3,4,5)},meta=dict(rough=.90,trim='#23262c'),detail=.3,loose=False)
def pyjama_folds(s,V,wy): return leg_folds(s,V,wy,.0036,.0040,.0062,.0034,.0030,22)
def pyjamas(who):
    f=F(who)
    def sew(s,w,wy): w.seams(.0006,.0016); d,a=w.edge('waist'); b=1-sm(.028,.030,d); w.h+=b*(.0010+.0008*np.sin(2*np.pi*a/.0080+1.2*np.sin(a/.03))); w.sh-=ridge(d,.029,.0018)*.14; w.hem('cuff',.030,light=-.04); d,a=w.edge('cuff'); w.sh+=ridge(d,.031,.0013)*.22; w.h+=ridge(d,.031,.0013)*.0006; slant(w,s,wy,.118,.18,.20); return w.done()
    return tailored(who,'pyjamas',(.014,.021,.028) if f else (.016,.023,.030),.010,(.080,.078) if f else (.094,.090),lambda s,P:.062,lambda s:s.waisty-(.008 if f else .026),'cotton',sew,pyjama_folds,parts=lambda s,X,F_,wy:cord(s,X,F_,wy-.022,.085,0),slope=.40,detail=.55,drape=let_hang(who,.12 if f else .10,stiff=.45,seed=31))
def pyjamatop(who):
    s=fit(who); h=s.h
    def sew(s,w):
        y,x=w.y,w.x; ax=np.abs(x); fr=w.lab==1; pipe=lambda d,at,m=1.:(w.sh.__iadd__(ridge(d,at,.0013)*.24*m),w.h.__iadd__(ridge(d,at,.0014)*.0007*m)); w.seams(.0006,.0014); w.hem('hem',.014,light=-.04); d,a=w.edge('cuff'); w.h+=(1-sm(.040,.042,d))*.0008; pipe(d,.042); w.sh-=ridge(d,.044,.0014)*.10
        w.h+=np.where(fr&(x<.013),.0007*sm(-.03,.0,x),0); w.h-=np.where(fr,ridge(x,.013,.0015)*.0010,0); w.sh+=np.where(fr,ridge(x,.0118,.0012)*.24,0); w.sh-=np.where(fr,ridge(x,.0142,.0014)*.12,0)
        u=(x-.082*h)/(.044*h); v=(s.shy-.100*h-y)/(.100*h); i=np.minimum((1-np.abs(u))*.044*h,np.minimum(v,1-v)*.100*h); w.h+=np.where(fr,sm(0,.0015,i)*.0008,0); w.sh-=np.where(fr,ridge(i,0,.0016)*.09,0); w.sh+=np.where(fr&(u>-1)&(u<1),ridge(v*.100*h,.012,.0013)*.24,0); return w.done()
    def parts(s,X,F_):
        q=X[[l for l in loops(F_) if top_loops(s)(X[l])=='neck'][0]]; y0=q[q[:,2]>s.neck[2]][:,1].min(); return [shirt_collar(s,Cloth(X,F_),s.shy-.13*h,stand=.022,fall=.044,point=.024,gap=.012,spread_=.022),placket(s,y0,lie=.0085,low=.012,high=.032)]+[button(X,F_,np.array([0,y0-.014-i*.074*h,.5]),.0056,n=10) for i in range(4)]
    return upper(who,'pyjamatop',.0140,(.011,.016,.015),.020,.21,1.90,lambda s,P:s.hipy-.040*h,dict(rx=.076,rf=.09,rb=.064,front=.085,back=.028,vee=.050),lambda s,V:folds(s,V,.0018,.0030,.0010,.0,.0050,.0,.0030,24),rise=.22,skin=.0055,sew=sew,parts=parts,fabric='cotton',drape=let_fall(who,.12,0.,.8,stiff=.45,cuff=.046,down=True,skin=.0055,seed=24,wide=80,from_=(.04,.18)),meta=dict(hard='#e8e2d6',falls=1),detail=.5,target=9200,drop=.045,arms=.045,dense=lap_points(who))
def chemise(who):
    s=fit(who); h=s.h
    def sew(s,w,y0): d,a=w.edge('hem'); lace(w,d,a,.030,.020); d,a=w.where(lambda Q:Q[:,1]>s.waisty+.1); lace(w,d,a,.024); w.h-=ridge(w.seam,0,.0012)*.0004; w.h-=np.where(w.lab<6,ridge(w.y,bust(s)[1]-.074*h,.0015)*.0007,0); w.sh-=np.where(w.lab<6,ridge(w.y,bust(s)[1]-.074*h,.0014)*.07,0); return w.done()
    return gown(who,'chemise',lambda s:s.waisty+.004,lambda d:.13+.13*sm(.10,.35,d),lambda s:s.crotch-.185*h,None,None,sew=sew,pleats=9,deep=.011,start=.10,above=lambda s,V:folds(s,V,.0022,.0,.0026,.0024,seed=25),seed=25,hip=.011,ease=.0070,drape=let_swing(who,.09,stiff=.50,noise=.003,seed=26,wide=100),fabric='cotton',cuts=[lambda s,P:strapped(s,.078,.030,.014,.026)(P)],target=9000,lies=True,parts=lambda s,X,F_:straps_(s,X,F_,.0095,.0020)+[front_bow(s,X,F_)],pinedge=lambda s,V:strapped(s,.078,.030,.014,.026)(V)<.012,meta=dict(rough=.90),detail=.45,bare=no_straps(s))
def sash(s,X,F_,y,wide,tails=(.24,.21),part=0,x0=.018):
    """a robe's belt: tied at the front, its ends hanging"""
    o=belt_round(s,X,F_,y,wide,part,thick=.0050); [e.update(light=True) for e in o]; C=Cloth(X,F_); p,n=on_surface(X,F_,np.array([x0,y])); p=p+n*.0055; side=np.cross([0,1.,0],n); side/=np.linalg.norm(side); up=np.array([0,1.,0])
    for q,l in zip((1,-1),tails):
        t=np.linspace(0,1,16); P=p+side*(q*(.006+.030*t**.8))[:,None]-up*(l*t)[:,None]; w=wide*(.62+.16*t)
        # (it hangs in front of the folds, over the highest of them, and doesn't dip in between)
        ahead=np.max([((C.on(P+side*(k*w)[:,None]+n*.03)[0]-P)@n) for k in(-.6,-.3,0,.3,.6)],0); ahead=np.maximum(np.maximum.accumulate(ahead)*.6+ahead*.4,ahead); ahead=np.maximum(ndi.gaussian_filter1d(ahead,1.2,mode='nearest'),ahead); P=P+n*(ahead+np.interp(t,[0,.12,1],[.0040,.0055,.0055]))[:,None]; o.append(ribbon(smoothly(P,3),side,n,w,part,stiff=False))
    k=np.linspace(-1,1,7); K=np.stack([np.stack([p+side*(a*wide*.42*(1-.18*abs(b)))+up*(b*wide*.50+a*.004)+n*(.0050+.0070*np.sqrt(max(0,1-.9*max(a*a,b*b)))) for a in k],0) for b in k]); o.append(piece(K.reshape(-1,3),grid_faces(7,7),np.tile(n,(49,1)),None,part,light=True,stiff=True)); return o
def fallen(s,g,y0,flare,wide=.013):
    """as `fall`, without its steps: they showed on the cloth like the grain of wood"""
    q=fall(s,g,y0,flare); k=np.clip((y0+.02-s.Y)/.06,0,1); return q*(1-k)+ndi.gaussian_filter(q,wide/H,mode='nearest')*k
def robe_falls(who,yb):
    """a robe: the chest falls to the belt and the sleeves with it, and from the belt down it swings"""
    f=F(who); up=let_fall(who,.06,0.,.8,stiff=.55,down=True,skin=.0065,seed=33,wide=100,from_=(.06,.20),held=lambda s:yb,over_bust=.008); low=let_swing(who,.10 if f else .060,stiff=.60 if f else .65,noise=.004,seed=44,wide=120,arm=0.)
    def go(s,X,F_,b):
        Y=low(s,up(s,X,F_,b),F_,b,yb-.030)
        if f: return Y
        return calm(Y,F_,.95*ease01(.175,.10,np.abs(Y[:,0]))*(Y[:,2]>s.zmid(Y[:,1]))*ease01(yb-.02,yb-.07,Y[:,1])*(sleeve_t(s,X)<=0),90)   # (in front, where the one side is laid over the other, his is smooth: over a big belly the folds there grew deep and opened)
    return go
def robe(who):
    f=F(who); s=fit(who); h=s.h; yb=s.waisty+(.020 if f else .010)*h; yh=s.leg['L'][1][1]+(.075 if f else .070)*h; top=s.shy+.035*h; half=lambda y:np.where(y>yb,(y-yb)/(top-yb)*(.052 if f else .060)*h,-.02)
    def sew(s,w):
        w.seams(.0006,.0018); fr=np.isin(w.lab,(1,7)); e=.022+.10*np.clip((yb-w.y)/(yb-yh),0,1); ln=fr&(w.y<yb); w.h+=np.where(ln&(w.x<e),.0016*sm(-.06,.0,w.x-e),0); w.h-=np.where(ln,ridge(w.x,e,.0022)*.0016,0); w.sh-=np.where(ln,ridge(w.x,e+.0010,.0024)*.20,0); w.stitch(np.where(ln,e-w.x,9),w.y,.018,-.06)
        d,a=hem_line(w,s,yh+.05); w.h+=(1-sm(.028,.030,d))*.0006; w.sh-=ridge(d,.029,.0015)*.10; d,a=cuffs(w,s); w.h+=(1-sm(.055,.058,d))*.0014; w.sh-=ridge(d,.057,.0020)*.18
        x=np.abs(w.x); q=fr&(x>.088*h)&(x<.165*h); y1=s.hipy+.010*h; w.h+=np.where(q&(w.y<y1)&(w.y>y1-.13*h),.0010,0); w.sh-=np.where(q,ridge(w.y,y1,.0018)*.18+ridge(w.y,y1-.022,.0014)*.08,0); 
        return w.done()
    def parts(s,X,F_):
        C=Cloth(X,F_); P,all_=C.edge(high_edge(s,yb+.004)); P=np.roll(P,-P[:,1].argmin(),0) if all_ else P; P=smoothly(P,6); P,_=even_path(P,130); wd=(.088 if f else .092)*h; o=[turned(C,P,lambda t:grow_in(np.minimum(t,1-t)*2,[0,.06,.30,.7,1],[.012,.55*wd,wd,wd*1.02,wd]),lambda t:.022*sm(.45,.85,np.minimum(t,1-t)*2))]; return o+sash(s,X,F_,yb-.012,.036 if f else .042,(.26,.22) if f else (.30,.26))
    return over(who,'robe',.025 if f else .028,(.013,.022,.026) if f else (.014,.024,.026),lambda s,P:yh,half,dict(rx=.084,rf=.09,rb=.072,front=.035,back=.02),sew,parts,sleeve=1.80,fabric='jersey',slope=.36 if f else .32,field=lambda s,g:fallen(s,g,s.hipy+.03,.20 if f else .12),drape=robe_falls(who,yb),meta=dict(long=1,rough=.95),margin=.060,target=13500,dense=(lambda P:(P[:,2]>-.02)&(P[:,1]<yh+.24)&(np.abs(P[:,0])<.24),.013),size=1024,detail=.7 if f else .9,rise=.55,ex=lambda s,V:crease(s,V,.0034,.0026,.0030,.0056,.0030,26)+.009*flutes(np.arctan2(V[:,0],V[:,2]-s.zmid(np.array([s.hipy]))[0]),np.clip((s.hipy+.05-V[:,1])/(s.hipy+.05-yh),0,1),7,27)*(np.abs(V[:,0])>.03)*(sleeve_t(s,V)<=0))
def sarong(who):
    s=fit(who); h=s.h; y0=s.hipy+.068*h
    def hemline(s,P): th=np.arctan2(P[:,0],P[:,2]-s.leg['L'][0][2]); return P[:,1]-(s.leg['L'][1][1]-.075*h+.105*h*np.exp(-((th-.75)/1.10)**2))   # (shorter in front of the hip it is tied on)
    def sew(s,w,y): w.hem('hem',.010,light=-.03); d,a=w.edge('waist'); w.h+=(1-sm(.018,.020,d))*(.0008+.0006*np.sin(2*np.pi*a/.017+2*np.sin(a/.05))); w.sh-=ridge(d,.020,.0018)*.10; fr=w.lab==1; e=.085*h-.10*(y-w.y); m=fr&(w.y<y-.01); w.h+=np.where(m&(w.x<e+.0),.0014*sm(-.05,.0,w.x-e),0); w.h-=np.where(m,ridge(w.x,e,.0022)*.0014,0); w.sh-=np.where(m,ridge(w.x,e+.001,.0024)*.18,0); q=np.arctan2(y-w.y+.01,.115*h-w.x); r=np.hypot(y-w.y+.01,.115*h-w.x); w.h+=np.where(fr&(w.x<.115*h),np.sin(q*26)*.0016*sm(.26,.03,r)*sm(.0,.03,r),0); return w.done()
    def parts(s,X,F_):
        p,n=on_surface(X,F_,np.array([.110*h,y0-.014])); b=bow(p+n*.0030,n,np.array([0,1.,0]),.030,.026,.150); return [b]
    return gown(who,'sarongskirt',lambda s:y0,.20,lambda s:s.leg['L'][1][1]-.075*h,None,None,slot='bottom',cuts=[hemline],sew=sew,pleats=11,deep=.012,seed=28,fabric='crepe',target=7000,parts=parts,meta=dict(rough=.80),detail=.35)
ALL.update(swimsuit=swimsuit,bikini=bikini,sporty=sporty,sarongskirt=sarong,laceset=lace_set,bralette=bralette,bodysuit=bodysuit,chemise=chemise,robe=robe,pyjamatop=pyjamatop,pyjamas=pyjamas,swimshorts=swimshorts,swimtrunks=swimtrunks,rashvest=rashvest,boxerbriefs=boxerbriefs)
if __name__=='__main__':
    for a in sys.argv[1:]:
        w,k=a.split('.'); t=time.time(); ALL[k](w); print(a,'%.0fs'%(time.time()-t),flush=True)
