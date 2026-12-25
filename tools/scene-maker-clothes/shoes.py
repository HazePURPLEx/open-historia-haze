"""Shoes and socks. python3 shoes.py him.trainers her.flats ..."""
import fields, cloth, garment
from trims import *
from scipy import ndimage as ndi
import sys
def smax(a,b,k): return -smin(-a,-b,k)
nrm_=lambda a:a/np.linalg.norm(a)
class Foot:
    def __init__(s,who,tall=0.):
        s.who=who; V=body(who).V; s.h=1. if who=='him' else .9; s.V=V; s.ank=bone_ht(who,'foot.L')[0]; s.toe=bone_ht(who,'toe.L')[0]; s.tip=bone_ht(who,'toe.L')[1]
        P,Q=dots(body(who).allV,body(who).allT,normals(body(who).allV,body(who).allT)); m=(P[:,0]>0)&(P[:,1]<.26+tall); P,Q=P[m],Q[m]; s.dots=P
        s.lo=np.array([s.ank[0]-(.085 if not tall else .135),-.060,s.ank[2]-.105]); s.step=.003; hi=np.array([s.ank[0]+.095,.215+tall,s.ank[2]+.245]); s.n=np.ceil((hi-s.lo)/s.step).astype(int)+1
        for mod in(fields,cloth): mod.LO=s.lo; mod.H=s.step
        g=np.stack(np.meshgrid(*[s.lo[i]+s.step*np.arange(s.n[i]) for i in range(3)],indexing='ij'),-1); s.X,s.Y,s.Z=g[...,0],g[...,1],g[...,2]; t=cKDTree(P); d,i=t.query(g.reshape(-1,3),workers=2,k=3); q=g.reshape(-1,3)[:,None]-P[i]; sd=(q*Q[i]).sum(2); sg=np.where(sd.mean(1)<0,-1,1); s.g=(sg*d[:,0]).reshape(s.n)
        s.knee=bone_ht(who,'lowerleg01.L')[0][1]; s.mid=lambda z:np.interp(z,[s.ank[2]-.05,s.ank[2],s.toe[2],s.tip[2]],[s.ank[0],s.ank[0],s.toe[0]-.004,s.tip[0]-.006])
    def last(s,ease=.004,sig=.010):
        """the shape a shoe is made on: a foot without toes"""
        g=ndi.gaussian_filter(s.g,sig/s.step); f=np.clip((s.Z-s.toe[2]+.02)/.05,0,1); q=np.minimum(s.g,g+.001); q=q*(1-f)+np.minimum(ndi.gaussian_filter(s.g,.013/s.step)-.004,s.g+.004)*f; return ndi.gaussian_filter(q,.004/s.step)-ease
def shaped(f,L,ease,ahead,long_,square,box,collar=.003):
    """a real shoe's outside. Seen from above: the foot's own width, evened, with a toe of its own (`ahead` of the toes, rounding off over `long_`, more or less `square`);
    from the side: down the instep to a toe `box` that high. In front there are no toes in it, only the shoe. Gives the field, and the outline: z, middle, half width, back, front"""
    z=f.lo[2]+f.step*np.arange(f.n[2]); P=f.dots; h=f.h; low=P[P[:,1]<.042]; zb,zt=low[:,2].min()-.0035,low[:,2].max()+ahead*h; a=np.full(len(z),np.nan); b=a.copy(); top=a.copy()
    for i,v in enumerate(z):
        q=low[np.abs(low[:,2]-v)<.004]; g=P[np.abs(P[:,2]-v)<.004]
        if len(q)>8: a[i],b[i]=np.quantile(q[:,0],[.01,.99])
        if len(g)>8: top[i]=min(g[:,1].max(),.092*h)   # (the instep, not the leg over it)
    ok=np.isfinite(a); a=np.interp(z,z[ok],a[ok]); b=np.interp(z,z[ok],b[ok]); ok=np.isfinite(top); top=np.interp(z,z[ok],top[ok]); k=.010/f.step; c=ndi.gaussian_filter1d((a+b)/2,k); w=ndi.gaussian_filter1d((b-a)/2,k*.8)+ease+.0010
    i0,i1=np.searchsorted(z,[f.ank[2]-.02*h,f.toe[2]-.004]); w[i0:i1]=np.maximum(w[i0:i1],np.interp(z[i0:i1],[z[i0],z[i1]],[w[i0],w[i1]])*.93)   # (the waist of a shoe is filled out)
    i2=np.searchsorted(z,f.toe[2]+.012*h); c[i2:]=np.interp(z[i2:],[z[i2],zt],[c[i2],c[i2]-.006*h]); w[i2:]=np.maximum(w[i2:],w[i2]*.985); tip=np.clip((z-(zt-long_*h))/(long_*h),0,1); w=w*np.maximum(1-tip**square,0)**(1/square); hl=np.clip((zb+.030*h-z)/(.030*h),0,1); w=w*np.maximum(1-hl**2.3,0)**(1/2.3)
    i3=np.searchsorted(z,f.toe[2]-.012*h); H_=top+ease+.001; H_=np.where(z>f.toe[2]-.012*h,np.interp(z,[z[i3],f.toe[2]+.022*h,zt],[H_[i3],box*h,box*h*.92]),H_); H_=ndi.gaussian_filter1d(H_,.010/f.step); t2=np.clip((z-(zt-.030*h))/(.030*h),0,1); H_=H_*np.maximum(1-t2**2.4,0)**(1/2.4)
    W=np.maximum(w,1e-4)[None,None]; T=np.maximum(H_,1e-4)[None,None]; ro=(np.abs((f.X-c[None,None])/W)**2.5+(np.maximum(f.Y,0)/T)**2.2)**(1/2.35); D=(ro-1)*np.minimum(np.minimum(W,T),.03); D=np.where((z>zb)&(z<zt),D,.05); D=D+1.2*np.maximum(0,f.ank[2]+.060*h-f.Z)
    keep=L-collar*np.clip((f.Y-.035)/.03,0,1)+1.5*np.maximum(0,f.Z-(f.toe[2]-.016*h)); g=smin(keep,D,.020); return ndi.gaussian_filter(g,.0022/f.step),(z,c,w,zb,zt)
def heeled(who,P,a):
    """the foot (and what is on it) with its heel raised: turned by `a` about the ankle, the toes left flat. The page does the very same sum (figure.js, Figure.heeled)"""
    P=np.asarray(P,float); A=np.array([bone_ht(who,'foot.L')[0],bone_ht(who,'toe.L')[0]]); s=np.sign(P[:,0]); y,z=P[:,1]-A[0][1],P[:,2]-A[0][2]; c,q=np.cos(a),np.sin(a); by,bz=A[1][1]-A[0][1],A[1][2]-A[0][2]; Y=c*y-q*z; Z=q*y+c*z; dy=(c*by-q*bz)-by; dz=(q*by+c*bz)-bz; e=lambda t:(lambda k:k*k*(3-2*k))(np.clip(t,0,1)); toe=e((z-bz+.022)/.044); up=e((y+.005)/.05); w=(1-up)
    o=P.copy(); o[:,1]+=w*((1-toe)*(Y-y)+toe*dy); o[:,2]+=w*((1-toe)*(Z-z)+toe*dz); return o
def drop_of(who,a): A,B=bone_ht(who,'foot.L')[0],bone_ht(who,'toe.L')[0]; y,z=B[1]-A[1],B[2]-A[2]; return y-(np.cos(a)*y-np.sin(a)*z)
def column(f,who,a,sole_t,top,bottom,back,depth=1.,part=1,taper=1.6):
    """a heel: from under the foot's heel to the floor. top, bottom: half widths; back: how far behind the ankle its middle is"""
    lo=-(drop_of(who,a)+sole_t); n=16; t=np.linspace(0,2*np.pi,n,endpoint=False); seat=heeled(who,np.array([[f.ank[0],-sole_t+.004,f.ank[2]-back]]),a)[0]; R=[]
    for u in np.linspace(0,1,8): w=bottom+(top-bottom)*(1-u)**taper; c=np.array([seat[0]-.002,seat[1]*(1-u)+lo*u,seat[2]-.012*np.sin(np.pi*min(u,1))*0+(.006*u)]); ring=np.c_[np.cos(t)*w,np.zeros(n),np.sin(t)*w*depth]+c; ring[:,1]+=(1-u)**2*(-np.sin(a)*(ring[:,2]-seat[2])/max(np.cos(a),.2)); R.append(ring)
    V=np.concatenate(R+[np.array([[R[-1][:,0].mean(),lo,R[-1][:,2].mean()]])]); F2=[]
    for r in range(7):
        for i in range(n): j=(i+1)%n; F2+=[(r*n+i,(r+1)*n+i,r*n+j),(r*n+j,(r+1)*n+i,(r+1)*n+j)]
    for i in range(n): F2.append((7*n+i,8*n,7*n+(i+1)%n))
    F2=np.array(F2); c=V.mean(0); q=np.cross(V[F2[:,1]]-V[F2[:,0]],V[F2[:,2]]-V[F2[:,0]]); F2=F2[:,::-1] if (q*(V[F2].mean(1)-c)*[1,0,1]).sum()<0 else F2; return dict(V=V,F=F2,part=part,light=True,stiff=False)
def build(who,key,sole_t,sole_out=.004,sole_up=.010,ease=.004,sew=None,open_=None,extra=None,fabric='leather',target=4600,cuff=0.,margin=.006,lift=None,meta=None,heel=0.,column_=None,many=1,tall=0.,toe=None,arch=0.,spring=.004,bumper=0.,tuck=0.,**kw):
    """toe: (how far ahead of the toes, over how much it rounds off, how square, how high): the shoe's own shape. arch: how far its sole is cut up between the heel and the ball. spring: how far the tip is off the floor. bumper: how much higher the sole comes at the toe"""
    f=Foot(who,tall); L=f.last(ease)-cuff*sm(.035,.075,f.Y);   # (cuff: how much further off the ankle)
    u=np.maximum(L,-(f.Y+.001)); fp=L[:,int((.004-f.lo[1])/f.step):int((.030-f.lo[1])/f.step)].min(1); fp=ndi.gaussian_filter(fp,.004/f.step)
    if toe:
        G,(z_,c_,w_,zb,zt)=shaped(f,L,ease,*toe); u=np.maximum(G,-(f.Y+.001)); k_=(f.Z[0,0]-zb)/(zt-zb); up_z=lambda z:sole_up+bumper*sm(.80,.97,(z-zb)/(zt-zb)); bot=-sole_t+arch*sm(.285,.315,k_)*(1-sm(.40,.60,k_))+spring*np.clip((k_-.70)/.30,0,1)**2
        x_=f.X[:,0,:]; mk=np.abs(x_-c_[None])<w_[None]+(sole_out-tuck*(1-sm(.30,.55,k_))[None])*(w_[None]>1e-4); mk&=(f.Z[0,0]>zb+tuck*1.6)[None]; pl=(ndi.distance_transform_edt(~mk)-ndi.distance_transform_edt(mk))*f.step; pl=ndi.gaussian_filter(pl,.9); S=smax(np.broadcast_to(pl[:,None],f.g.shape),np.maximum(f.Y-up_z(f.Z),bot[None,None]-f.Y),.0035)
    else: up_z=lambda z:sole_up+0*z; S=smax(np.broadcast_to(fp[:,None],f.g.shape)-sole_out,np.maximum(f.Y-sole_up,-sole_t-f.Y),.004) if sole_t else None
    op=open_(f); parts=[]
    cx=lambda P:P[:,0]-f.mid(P[:,2])
    for nm,g in(('u',u),('s',S)):
        if g is None: continue
        V,F_=surface(g,1,10)
        if nm=='u':
            V,F_=split(V,F_,op(V),'pos')[:2]
            if sole_t: V,F_=split(V,F_,V[:,1]-(up_z(V[:,2])-.004),'pos')[:2]
        V,F_=biggest(V,F_,many if nm=='u' else 1); V=evenloop(V,F_,24) if nm=='u' else V
        if nm=='u':
            V,F_,l=smooth_labels(V,F_,[cx]+([lambda P:P[:,1]-.012] if not sole_t else [])); lab=l[0]*1+(2*(~l[1]) if len(l)>1 else 0)
        else:
            V,F_,l=smooth_labels(V,F_,[lambda P:P[:,1]-(up_z(P[:,2])-.0015),lambda P:-P[:,1]-(sole_t-.0015),cx]); fc=np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]]); up=fc[:,1]/np.maximum(np.linalg.norm(fc,axis=1),1e-15); keep=~l[0]; F_=F_[keep]; lab=np.where(under_(V,F_,up[keep]),6,4+l[2][keep]*1); V,F_=compact(V,F_)
        parts.append((V,F_,lab,1. if nm=='s' else 0.))
    V=[];F_=[];lab=[];pt=[];b=0
    for mir in(0,1):
        for v,q,l,p in parts: V.append(v*[-1,1,1] if mir else v); F_.append((q[:,::-1] if mir else q)+b); b+=len(v); lab.append(l+10*mir); pt.append(np.full(len(v),p))
    V=np.concatenate(V);F_=np.concatenate(F_);lab=np.concatenate(lab);pt=np.concatenate(pt); w=lambda q:'top' if q[:,1].min()>.02 else 'low'; ex=[]; V0_=V.copy(); V=heeled(who,V,heel) if heel else V
    for e in ([dict(q_,V=heeled(who,q_['V'],heel) if heel else q_['V']) for q_ in (extra(f,parts[0][0],parts[0][1]) if extra else ())]+([column(f,who,heel,sole_t,*column_)] if column_ else [])): ex+=[e,dict(e,V=e['V']*[-1,1,1],F=e['F'][:,::-1])]
    sv,sq=skin_faces(who); cen=sv[sq]; P=cen.reshape(-1,3); P=np.where(P[:,:1]<0,P*[-1,1,1],P); cv=(op(P).reshape(-1,4).min(1)>margin)&(cen[...,1].max(1)<.22+tall)
    return finish(who,key,V,F_,lab,target=target,light=1500,size=512,fabric=fabric,part=pt,hem=.006,thick=.0014,shade=(lambda c:sew(f,Sew(c,V,F_,w))) if sew else None,extra_parts=ex,cover=cv,flat_from=V0_,follows=dict(heeled=True) if heel else None,meta=dict(slot='shoes',lift=round((lift if lift is not None else sole_t)+(drop_of(who,heel) if heel else 0),4),**(dict(heel=heel) if heel else {}),tie=dict(reach=.02,keep=8,facing=-.2),**(meta or {})),**kw)
def under_(V,F_,up):
    """the underside: what faces the floor, all in one piece"""
    m=up<-.70; f=np.where(m)[0]; T=F_[m]; e=cloth.edges(T)[0]; n=len(V); c=cloth.cg.connected_components(cloth.sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)[1][T[:,0]]; o=np.zeros(len(F_),bool); o[f[c==np.bincount(c).argmax()]]=True; return o
def topline(back,side,front):
    def o(f):
        def g(P): z=P[:,2]-f.ank[2]; y=np.interp(z,[-.07*f.h,-.035*f.h,.005*f.h,.045*f.h,.075*f.h,.12*f.h],[back,back-.002,side,side+.006,front,front]); return y*f.h-P[:,1]
        return g
    return o
def laces(n=5,z0=.040,z1=.098,w=.017,wide=.0052,tongue=0.,bow=True):
    """bars across the instep, tied in a bow; `tongue`: how far up behind them one stands"""
    def ex(f,V,F_):
        from wardrobe import strip; nn=normals(V,F_); up=nn[:,1]>.12; VU,NU=V[up],nn[up]; out=[]; h=f.h; q_=cKDTree(VU[:,[0,2]])
        def on(x,z,k=10): d,j=q_.query([x,z],k=k); g=1/(d+.0015); g/=g.sum(); return np.r_[x,(VU[j,1]*g).sum(),z],nrm_((NU[j]*g[:,None]).sum(0))
        def lay(P,Q,wd,th=.0024,part=1):
            P=np.array(P);Q=np.array(Q); P=np.stack([ndi.gaussian_filter1d(P[:,k],.8,mode='nearest') for k in range(3)],1); s=strip(P,Q,wd,th,part=part); a,b,c=s['V'][s['F'][:,0]],s['V'][s['F'][:,1]],s['V'][s['F'][:,2]]
            if (np.cross(b-a,c-a)*np.tile(Q,(4,1))[s['F'][:,0]]).sum()<0: s['F']=s['F'][:,::-1]
            out.append(s)
        m_=[V[l] for l in loops(F_)]; m_=np.concatenate([q[(np.abs(q[:,0]-f.mid(q[:,2]))<.008)&(q[:,2]>f.ank[2]+.02*h)&(q[:,1]>.03)] for q in m_]); z0_=(m_[:,2].max()-f.ank[2])/h+.007   # (the first of them just before the mouth of the shoe, wherever that came)
        for i in range(n):
            z=f.ank[2]+(z0_+(z1-z0)*i/(n-1))*h; cx=f.mid(z)+.002*h; P=[];Q=[]
            for t in np.linspace(-1,1,7): p,q=on(cx+t*w*h*(1-.12*i/(n-1)),z); P.append(p+q*(.0022*(1-t**4)+.0002)); Q.append(q)
            lay(P,Q,wide)
        z=f.ank[2]+z0_*h; cx=f.mid(z)+.002*h
        if tongue:
            P=[];Q=[]
            for u in np.linspace(0,1,7): zz=z+.012*h-(.030+tongue*.35)*h*u; p,q=on(cx,max(zz,z-.004)); e=max(0,(z-.004)-zz); P.append(p+np.array([0,e*1.75,-e*.55])+q*(-.0006 if u<.4 else .0010)); Q.append(nrm_(q+np.array([0,-.25*u,.55*u])))
            lay(P,Q,.034*h,.0030,part=0)
        if bow:
            o,q=on(cx,z+.004*h)
            for sg in(1,-1):
                for (dx,dz,ln,lift) in((1.,.20,.028,.0062),(.62,.90,.026,.0022)):
                    P=[];Q=[]
                    for u in np.linspace(0,1,7): p,m=on(o[0]+sg*dx*ln*h*u,o[2]+dz*ln*h*u); P.append(p+m*(.0032+lift*np.sin(np.pi*min(u*1.05,1)))); Q.append(m)
                    lay(P,Q,wide*.85)
        return out
    return ex
def trainers(who):
    def sew(f,w):
        z=(w.z-f.ank[2])/f.h; y=w.y/f.h; up=w.lab%10<4
        w.sh+=np.where(~up,.04*np.sin(w.y/.0016)*(w.y>-.012),0); w.h+=np.where(~up,ridge(w.y,.0045,.0012)*-.0008+ridge(w.y,-.008,.0010)*-.0005,0)
        d,a=w.edge('top'); w.h+=np.where(up,sm(.018,.004,d)*.0022,0); w.stitch(d,a,.019,-.05,m=up*1.)
        for q in((z+.030+.35*(y-.05)),(z-.038+.55*(y-.05))): w.h-=np.where(up,ridge(q,0,.0014)*.0008,0); w.sh-=np.where(up,ridge(q,0,.0014)*.10,0)
        t=z-.112-.6*(y-.03); w.h+=np.where(up,sm(0,.002,t)*.0009,0); w.sh-=np.where(up,ridge(t,0,.0015)*.10,0); w.sh+=np.where(up,.012*w.noise(.01,1),0); return w.done()
    build(who,'trainers',.024,.0030,.010,open_=topline(.086,.066,.092),sew=sew,extra=laces(5,.047,.100,.0165,tongue=.009),toe=(.013,.060,2.25,.046),bumper=.011,spring=.007,meta=dict(trim='#e8e4da',rough=.62),detail=.25,target=5200)
def boots(who):
    def sew(f,w):
        z=(w.z-f.ank[2])/f.h; y=w.y/f.h; up=w.lab%10<4; e=np.exp(-((z-.004)/(.013+.10*np.clip(y-.06,0,1)))**6)*(y>.045); w.sh-=np.where(up,e*.12*(.7+.3*np.sin(w.z/.0007)),0); w.h-=np.where(up,e*.0010,0); w.hem('top',.008,light=-.05); return w.done()
    build(who,'boots',.022,.0032,.005,toe=(.013,.064,2.2,.044),arch=.009,spring=.005,open_=topline(.150,.146,.150),sew=sew,meta=dict(trim='#241a14',rough=.46),detail=.35,ease=.0045)
def flats(who):
    def sew(f,w): w.hem('top',.005,light=-.05,thick=.0012); return w.done()
    build(who,'flats',.009,.0012,.0025,ease=.0028,toe=(.006,.050,2.05,.028,.0),arch=.003,spring=.003,open_=lambda f:(lambda P:(np.interp((P[:,2]-f.ank[2])/f.h,[-.06,-.03,.02,.06,.105,.122,.16],[.058,.052,.032,.027,.030,.050,.09])*f.h-P[:,1])),sew=sew,meta=dict(trim='#3a2a20',rough=.5),detail=.3)
def socks(who):
    def sew(f,w): w.rib('top',.03,.0034,.0005,.0004); return w.done()
    build(who,'socks',0,ease=.0026,open_=topline(.135,.135,.135),sew=sew,fabric='jersey',lift=.002)
def heels(who):
    """a court shoe"""
    def sew(f,w): w.hem('top',.004,light=-.05,thick=.0010); return w.done()
    build(who,'heels',.006,.0008,.0025,ease=.0026,toe=(.013,.068,1.8,.027,.0),spring=.001,tuck=.0055,open_=lambda f:(lambda P:(np.interp((P[:,2]-f.ank[2])/f.h,[-.06,-.03,.02,.06,.105,.122,.16],[.060,.052,.030,.024,.030,.052,.09])*f.h-P[:,1])),sew=sew,heel=.42,column_=(.0180,.0062,.021,1.,0,2.2),meta=dict(trim='#1c1512',rough=.34),detail=.2)
def smart(who):
    def sew(f,w):
        z=(w.z-f.ank[2])/f.h; y=w.y/f.h; up=w.lab%10<4; w.hem('top',.006,light=-.05,thick=.0010); t=z-.128+.10*(w.x-0)*0; w.h+=np.where(up,sm(0,.0015,t)*.0007,0); w.sh-=np.where(up,ridge(t,0,.0013)*.13,0); w.sh+=np.where(up,ridge(t,.0032,.0008)*.05,0)
        q=z-.018-.35*(y-.03); w.h-=np.where(up,ridge(q,0,.0013)*.0006,0); w.sh-=np.where(up,ridge(q,0,.0013)*.09,0); r=z-.104-.9*(y-.045); m=up&(y>.035); w.sh-=np.where(m,ridge(r,0,.0012)*.10,0); w.sh+=np.where(~up,.02*np.sin(w.y/.0012),0); return w.done()
    build(who,'smart',.015,.0030,.004,open_=topline(.068,.050,.080),sew=sew,toe=(.020,.078,1.95,.036),arch=.008,spring=.005,extra=laces(4,.050,.088,.0125,wide=.0036,tongue=.002),meta=dict(trim='#1a1411',rough=.26),detail=.2,ease=.0036)
def ankleboots(who):
    def sew(f,w):
        z=(w.z-f.ank[2])/f.h; y=w.y/f.h; up=w.lab%10<4; e=ridge(z,.020-.10*(y-.09)*0,.0014)*(y>.035); w.sh-=np.where(up,e*.16,0); w.h-=np.where(up,e*.0009,0); w.sh+=np.where(up,ridge(z,.020,.0050)*(y>.035)*.05,0); w.hem('top',.006,light=-.05); return w.done()
    build(who,'ankleboots',.010,.0018,.004,ease=.0042,toe=(.013,.066,1.95,.036,.0062),spring=.002,tuck=.003,margin=-.001,open_=topline(.120,.117,.122),sew=sew,heel=.27,column_=(.0240,.0210,.020,1.05,1,1.),meta=dict(trim='#17110e',rough=.36),detail=.3)
def longboots(who):
    def sew(f,w):
        z=(w.z-f.ank[2])/f.h; y=w.y/f.h; up=w.lab%10<4; w.hem('top',.010,light=-.05); w.h-=np.where(up,ridge(w.seam,0,.0016)*.0007,0); w.sh-=np.where(up&(y<.6),ridge(w.seam,0,.0014)*.10,0); 
        for k,(b,t) in enumerate(((.105,.3),(.128,-.25),(.152,.2))): w.h+=np.where(up,np.sin((y-b-t*z)/.006)*.0009*np.exp(-((y-b)/.022)**2),0)
        return w.done()
    build(who,'longboots',.012,.0020,.005,ease=.0060,toe=(.013,.066,2.,.038),spring=.003,tall=.24,open_=lambda f:(lambda P:(f.knee-.055+.020*sm(-.05,.05,P[:,2]-f.ank[2])-P[:,1])),sew=sew,heel=.15,column_=(.0255,.0235,.020,1.05,1,1.),meta=dict(trim='#17110e',rough=.38,tall=1),detail=.3,target=6500)
def sandals(who):
    def bands(f):
        def g(P):
            z=(P[:,2]-f.ank[2])/f.h; y=P[:,1]/f.h; a=.0085-np.abs(z-.128+.25*(y-.02)); b=.0070-np.abs(z-.094-.10*(y-.03)); c=np.where(z<.075,.0062-np.abs(y-.083-.18*z),-1.); d=np.where((z<-.028),np.minimum(.0062-np.abs(P[:,0]-f.mid(P[:,2])+.0),.09-y),-1); return np.maximum.reduce([a,b,c,d])*f.h
        return g
    def sew(f,w): w.sh-=np.where(w.lab%10>3,.0,0); return w.done()
    build(who,'sandals',.012,.0030,.002,ease=.0042,cuff=.0035,open_=bands,sew=sew,many=6,meta=dict(trim='#6b4a30',rough=.5),detail=.3,target=5200)
if __name__=='__main__':
    for a in sys.argv[1:]: w,k=a.split('.'); globals()[k](w)
