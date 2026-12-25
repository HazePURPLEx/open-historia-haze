"""Shoes and socks. python3 shoes.py him.trainers her.flats ..."""
import fields, cloth, garment
from trims import *
from scipy import ndimage as ndi
import sys
def smax(a,b,k): return -smin(-a,-b,k)
nrm_=lambda a:a/np.linalg.norm(a)
class Foot:
    def __init__(s,who):
        s.who=who; V=body(who).V; s.h=1. if who=='him' else .9; s.V=V; s.ank=bone_ht(who,'foot.L')[0]; s.toe=bone_ht(who,'toe.L')[0]; s.tip=bone_ht(who,'toe.L')[1]
        P,Q=dots(body(who).allV,body(who).allT,normals(body(who).allV,body(who).allT)); m=(P[:,0]>0)&(P[:,1]<.26); P,Q=P[m],Q[m]
        s.lo=np.array([s.ank[0]-.085,-.060,s.ank[2]-.105]); s.step=.003; hi=np.array([s.ank[0]+.095,.215,s.ank[2]+.245]); s.n=np.ceil((hi-s.lo)/s.step).astype(int)+1
        for mod in(fields,cloth): mod.LO=s.lo; mod.H=s.step
        g=np.stack(np.meshgrid(*[s.lo[i]+s.step*np.arange(s.n[i]) for i in range(3)],indexing='ij'),-1); s.X,s.Y,s.Z=g[...,0],g[...,1],g[...,2]; t=cKDTree(P); d,i=t.query(g.reshape(-1,3),workers=2,k=3); q=g.reshape(-1,3)[:,None]-P[i]; sd=(q*Q[i]).sum(2); sg=np.where(sd.mean(1)<0,-1,1); s.g=(sg*d[:,0]).reshape(s.n)
        s.mid=lambda z:np.interp(z,[s.ank[2]-.05,s.ank[2],s.toe[2],s.tip[2]],[s.ank[0],s.ank[0],s.toe[0]-.004,s.tip[0]-.006])
    def last(s,ease=.004,sig=.010):
        """the shape a shoe is made on: a foot without toes"""
        g=ndi.gaussian_filter(s.g,sig/s.step); f=np.clip((s.Z-s.toe[2]+.02)/.05,0,1); q=np.minimum(s.g,g+.001); q=q*(1-f)+np.minimum(ndi.gaussian_filter(s.g,.013/s.step)-.004,s.g+.004)*f; return ndi.gaussian_filter(q,.004/s.step)-ease
def build(who,key,sole_t,sole_out=.004,sole_up=.010,ease=.004,sew=None,open_=None,extra=None,fabric='leather',target=4600,lift=None,meta=None,**kw):
    f=Foot(who); L=f.last(ease); u=np.maximum(L,-(f.Y+.001)); fp=L[:,int((.004-f.lo[1])/f.step):int((.030-f.lo[1])/f.step)].min(1); fp=ndi.gaussian_filter(fp,.004/f.step)
    S=smax(np.broadcast_to(fp[:,None],f.g.shape)-sole_out,np.maximum(f.Y-sole_up,-sole_t-f.Y),.004) if sole_t else None; op=open_(f); parts=[]
    cx=lambda P:P[:,0]-f.mid(P[:,2])
    for nm,g in(('u',u),('s',S)):
        if g is None: continue
        V,F_=surface(g,1,10)
        if nm=='u':
            V,F_=split(V,F_,op(V),'pos')[:2]
            if sole_t: V,F_=split(V,F_,V[:,1]-(sole_up-.004),'pos')[:2]
        V,F_=biggest(V,F_); V=evenloop(V,F_,24) if nm=='u' else V
        if nm=='u':
            V,F_,l=smooth_labels(V,F_,[cx]+([lambda P:P[:,1]-.012] if not sole_t else [])); lab=l[0]*1+(2*(~l[1]) if len(l)>1 else 0)
        else:
            V,F_,l=smooth_labels(V,F_,[lambda P:P[:,1]-(sole_up-.0015),lambda P:-P[:,1]-(sole_t-.0015),cx]); fc=np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]]); up=fc[:,1]/np.maximum(np.linalg.norm(fc,axis=1),1e-15); keep=~l[0]; F_=F_[keep]; lab=np.where(up[keep]<-.75,6,4+l[2][keep]*1); V,F_=compact(V,F_)
        parts.append((V,F_,lab,1. if nm=='s' else 0.))
    V=[];F_=[];lab=[];pt=[];b=0
    for mir in(0,1):
        for v,q,l,p in parts: V.append(v*[-1,1,1] if mir else v); F_.append((q[:,::-1] if mir else q)+b); b+=len(v); lab.append(l+10*mir); pt.append(np.full(len(v),p))
    V=np.concatenate(V);F_=np.concatenate(F_);lab=np.concatenate(lab);pt=np.concatenate(pt); w=lambda q:'top' if q[:,1].min()>.02 else 'low'; ex=[]
    for e in (extra(f,parts[0][0],parts[0][1]) if extra else ()): ex+=[e,dict(e,V=e['V']*[-1,1,1],F=e['F'][:,::-1])]
    sv,sq=skin_faces(who); cen=sv[sq]; P=cen.reshape(-1,3); P=np.where(P[:,:1]<0,P*[-1,1,1],P); cv=(op(P).reshape(-1,4).min(1)>.006)&(cen[...,1].max(1)<.22)
    return finish(who,key,V,F_,lab,target=target,light=1500,size=512,fabric=fabric,part=pt,hem=.006,thick=.0014,shade=(lambda c:sew(f,Sew(c,V,F_,w))) if sew else None,extra_parts=ex,cover=cv,meta=dict(slot='shoes',lift=(lift if lift is not None else sole_t),tie=dict(reach=.02,keep=8,facing=-.2),**(meta or {})),**kw)
def topline(back,side,front):
    def o(f):
        def g(P): z=P[:,2]-f.ank[2]; y=np.interp(z,[-.07*f.h,-.035*f.h,.005*f.h,.045*f.h,.075*f.h,.12*f.h],[back,back-.002,side,side+.006,front,front]); return y*f.h-P[:,1]
        return g
    return o
def laces(n=5,z0=.040,z1=.098,w=.017):
    def ex(f,V,F_):
        from wardrobe import strip; nn=normals(V,F_); out=[]
        for i in range(n):
            z=f.ank[2]+(z0+(z1-z0)*i/(n-1))*f.h; cx=f.mid(z); P=[];Q=[]
            for t in np.linspace(-1,1,6): x=cx+t*w*f.h; d=np.hypot(V[:,0]-x,V[:,2]-z)+np.where(nn[:,1]>.2,0,1); j=np.argsort(d)[:6]; P.append(V[j].mean(0)); Q.append(nrm_(nn[j].mean(0)))
            s=strip(np.array(P),np.array(Q),.0052,.0026,part=1); a,b,c=s['V'][s['F'][:,0]],s['V'][s['F'][:,1]],s['V'][s['F'][:,2]]
            if np.cross(b-a,c-a).sum(0)[1]<0: s['F']=s['F'][:,::-1]
            out.append(s)
        return out
    return ex
def trainers(who):
    def sew(f,w):
        z=(w.z-f.ank[2])/f.h; y=w.y/f.h; up=w.lab%10<4
        w.sh+=np.where(~up,.04*np.sin(w.y/.0016)*(w.y>-.012),0); w.h+=np.where(~up,ridge(w.y,.0045,.0012)*-.0008+ridge(w.y,-.008,.0010)*-.0005,0)
        d,a=w.edge('top'); w.h+=np.where(up,sm(.018,.004,d)*.0022,0); w.stitch(d,a,.019,-.05,m=up*1.)
        for q in((z+.030+.35*(y-.05)),(z-.038+.55*(y-.05))): w.h-=np.where(up,ridge(q,0,.0014)*.0008,0); w.sh-=np.where(up,ridge(q,0,.0014)*.10,0)
        t=z-.112-.6*(y-.03); w.h+=np.where(up,sm(0,.002,t)*.0009,0); w.sh-=np.where(up,ridge(t,0,.0015)*.10,0); w.sh+=np.where(up,.012*w.noise(.01,1),0); return w.done()
    build(who,'trainers',.022,.0035,.012,open_=topline(.082,.066,.098),sew=sew,extra=laces(),meta=dict(trim='#e8e4da',rough=.62),detail=.25)
def boots(who):
    def sew(f,w):
        z=(w.z-f.ank[2])/f.h; y=w.y/f.h; up=w.lab%10<4; e=np.exp(-((z-.004)/(.013+.10*np.clip(y-.06,0,1)))**6)*(y>.045); w.sh-=np.where(up,e*.12*(.7+.3*np.sin(w.z/.0007)),0); w.h-=np.where(up,e*.0010,0); w.hem('top',.008,light=-.05); return w.done()
    build(who,'boots',.018,.003,.006,open_=topline(.150,.146,.150),sew=sew,meta=dict(trim='#241a14',rough=.46),detail=.35,ease=.0045)
def flats(who):
    def sew(f,w): w.hem('top',.005,light=-.05,thick=.0012); return w.done()
    build(who,'flats',.008,.0015,.003,ease=.0028,open_=lambda f:(lambda P:(np.interp((P[:,2]-f.ank[2])/f.h,[-.06,-.03,.02,.06,.105,.122,.16],[.058,.052,.032,.027,.030,.050,.09])*f.h-P[:,1])),sew=sew,meta=dict(trim='#3a2a20',rough=.5),detail=.3)
def socks(who):
    def sew(f,w): w.rib('top',.03,.0034,.0005,.0004); return w.done()
    build(who,'socks',0,ease=.0026,open_=topline(.135,.135,.135),sew=sew,fabric='jersey',lift=.002)
if __name__=='__main__':
    for a in sys.argv[1:]: w,k=a.split('.'); globals()[k](w)
