"""What MB-Lab's shapes can't do for the African faces, done by moving the head's own points: the line of the nose from the side, its ball and wings, the edge of the lips, cheekbone, jaw line.
family.py calls sculpt(head, key, change) -> change. Everything is said in millimetres and from the marks of the face as it already is; left and right are always done alike; the eyeballs' lids stay on them."""
import numpy as np
from lab import ss,vn
from mb import tri
class Clay:
    def __init__(s,h,D):
        s.h=h; s.D=D.copy(); P=s.P=h.head0+D; s.m={k:P[v].copy() for k,v in h.marks.items()}; v=h.ev[P[h.ev,0]>0]; s.e=(P[v].min(0)+P[v].max(0))/2; s.T=tri(h.F)
        A=np.c_[np.abs(P[:,0]),P[:,1:]]; q=(A-s.e)*[1/1.22,1,1]; s.free=ss(.0125,.0215,np.hypot(q[:,0],q[:,1]*np.where(q[:,1]>0,.88,1.))); s.free=np.where(P[:,2]<s.e[2]-.03,1,s.free)   # how far from the lids
        g=h.g[:]; lip=np.zeros(len(P)); a=h.A[...,3]; uv=h.uv; part=h.part.ravel(); n=np.zeros(len(P)); w=h.allp[h.hv]; ok=(part==0)&h.skin[h.hv]; px=a[np.clip((uv[ok,1]*a.shape[0]).astype(int),0,a.shape[0]-1),np.clip((uv[ok,0]*a.shape[1]).astype(int),0,a.shape[1]-1)]; np.maximum.at(lip,w[ok],px); s.lip=lip
        s.side=np.sign(P[:,0]); s.start=P.copy()
    def add(s,w,v,eyes=False):
        """w: how much of each point, v: where to in mm (out to the side, up, to the front), one for all or one each"""
        v=np.broadcast_to(np.asarray(v,float),(len(s.P),3))*.001; m=(w if eyes else w*s.free)[:,None]*v; m=np.c_[m[:,0]*s.side,m[:,1:]]; s.P=s.P+m
    def ball(s,at,r,far=0):
        """1 at a place, 0 at r mm from it (one number or three: across, up, deep)"""
        A=np.c_[np.abs(s.P[:,0]),s.P[:,1:]]; q=np.linalg.norm((A-np.array(at))/(np.broadcast_to(np.array(r,float),3)*.001),axis=1); return np.where(q<1,(1-q*q)**2,0)
    def spot(s,at):
        """a mark as it is now ('wingL', or 'eye'), or a mark and mm from it (('wingL',out,up,front)); those of the middle line are taken at the middle"""
        k,*d=(at,) if isinstance(at,str) else at; c=s.e.copy() if k=='eye' else s.now(k).copy(); c[0]=abs(c[0]) if k=='eye' or k[-1]=='L' and k!='lipL' else 0; return c+np.array(d or [0,0,0])*.001
    def push(s,at,r,v,eyes=False): s.add(s.ball(s.spot(at),r),v,eyes)   # a soft push, r mm wide, v mm (out, up, front)
    def puff(s,at,r,mm,eyes=False): N=vn(s.P,s.T); s.add(s.ball(s.spot(at),r),np.c_[N[:,0]*s.side,N[:,1:]]*mm,eyes)   # the same along the skin's own facing
    def smooth(s,at,r,times=4,shrink=0.):
        """rounds off corners there, keeping its size (or losing a little: shrink 0..1)"""
        import scipy.sparse as sp; F=s.h.F; n=len(s.P); e=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0); e=e[e[:,0]!=e[:,1]]; A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); m=np.maximum(np.asarray(A.sum(1)).ravel(),1); w=(s.ball(s.spot(at),r)**.5*s.free)[:,None]; w[np.asarray(A.sum(1)).ravel()==0]=0
        for _ in range(times):
            for k in(.55,-.58*(1-shrink)): s.P=s.P+k*w*(np.asarray(A@s.P)/m[:,None]-s.P)
    def now(s,k): return s.P[s.h.marks[k]]
    def nose(s,line,wide=8.,root=0.):
        """the line of the nose from the side: `line` = [(how far down from its root to its tip 0..1, mm in front of a straight line between the two)]; root: mm the root itself comes forward"""
        a,b=s.now('nasion').copy(),s.now('nose').copy(); f=np.unique(s.h.F); P=s.P; mid=f[(np.abs(P[f,0])<.0012)&(P[f,1]<a[1]+.012)&(P[f,1]>b[1]-.002)&(P[f,2]>a[2]-.012)]; mid=mid[np.argsort(P[mid,1])]; y,z=P[mid,1],P[mid,2]
        t=np.clip((a[1]-P[:,1])/(a[1]-b[1]),-1,1.5); x,d=zip(*line); want=a[2]+root*.001+(b[2]-a[2]-root*.001)*np.clip(t,0,1)+np.interp(t,x,d)*.001; have=np.interp(P[:,1],y,z)
        w=ss(-.42,.05,t)*ss(1.02,.80,t)*np.exp(-(P[:,0]/(wide*.001*(1+.5*np.clip(t,0,1))))**2)*(P[:,2]>a[2]-.022); s.add(w,np.c_[t*0,t*0,(want-have)*1000],True)
    def lips(s,up=0.,low=0.,edge=0.,bow=0.):
        """fuller lips (mm), a clear edge round them, a deeper bow"""
        N=vn(s.P,s.T); N=np.c_[N[:,0]*s.side,N[:,1:]]; c=(s.now('cornerL')[1]+(s.now('lipU')[1]+s.now('lipL')[1])/2)/2; u=s.P[:,1]>c; near=(np.abs(s.P[:,0])<.034)&(s.P[:,2]>s.now('cornerL')[2]-.012)&(np.abs(s.P[:,1]-c)<.022); L=s.lip*near; q=np.clip(L,0,1); s.add(q*ss(0,.012,.026-np.abs(s.P[:,0])),N*np.where(u,up,low)[:,None]); r=4*q*(1-q); s.add(r,N*edge)
        if bow: t=s.now('lipTop'); s.add(s.ball([.0050,t[1],t[2]],[4.5,5,9]),[0,bow,bow*.25]); s.add(s.ball([0,t[1],t[2]],[3.2,5,9]),[0,-bow*.6,-bow*.3])
    def done(s):
        d=s.P-s.start; a=np.ones(len(d),bool); a[np.unique(s.h.F)]=0; a[s.h.ev]=0; a&=np.linalg.norm(s.start-s.m['lipL'],axis=1)<.06; d[a]=0; d[a,2]=-.0014-.004*ss(.011,.021,np.abs(s.start[a,0]))   # the teeth: as they were, and a little further in, so that they don't show at the set-in corners
        return s.D+s.h.level(d)

def common(c,philtrum=1.,pout=None,mouth=1.,sulcus=1.,ball=1.,wing=1.,socket=1.,bone=1.,hollow=1.,jaw=1.,brow=1.,**_):
    """what all of them want: how much of each, 1 as a rule"""
    q=philtrum; c.push(('sub',0,-3.2,1.5),[2.6,5.5,9],[0,0,-1.0*q]); c.push(('sub',3.6,-3.6,1.5),[2.4,5.5,9],[0,0,.75*q])
    q=mouth   # the line between the lips: a drop in the middle, a rise either side of it, corners set in; the lower lip in two halves
    c.push(('lipTop',4.2,.3,0),[4,3.2,9],[0,.9*q,.35*q]); c.push(('lipTop',0,0,0),[2.6,3,9],[0,-.35*q,-.1*q]); c.push(('lipTop',12,-1.5,-4),[6,3.5,9],[0,-.5*q,-.2*q])
    y=(c.now('lipTop')[1]+c.now('lipL')[1])/2; z=c.now('lipL')[2]; c.add(c.ball([0,y,z],[4,4,11]),[0,-.55*q,.35*q]); c.add(c.ball([.009,y,z-.002],[5.5,3.5,11]),[0,.5*q,.1*q]); c.push('cornerL',[6,5,10],[0,.1*q,-1.1*q]); c.push(('cornerL',8,-1,-4),[10,12,16],[0,0,.45*q])
    c.push(('lipL',5.8,0,0),[5,4.5,9],[0,-.1*q,.65*q]); c.push(('lipL',0,0,0),[3,4.5,9],[0,0,-.25*q])
    q=(2. if c.h.who=='him' else 1.) if pout is None else pout; c.add(c.ball([0,(c.now('lipTop')[1]*.45+c.now('lipL')[1]*.55),c.now('lipL')[2]],[15,5.5,10]),[0,0,1.1*q]); c.push(('lipTop',0,1,0),[14,4.5,10],[0,0,-.9*q]); c.smooth(('lipTop',0,-2,0),[14,9,10],2); c.smooth(('lipBot',0,1,0),[13,7,10],3); c.smooth(('cornerL',6.2,0,-1),[5.8,6,10],6,.5); him=c.h.who=='him'; c.push(('lipL',0,1.5,0),[17 if not him else 12,5,9],[0,.8 if him else .5,0])   # from the side the upper lip is round, not a shelf
    q=sulcus; c.push(('sulcus',0,.6,0),[13,4.5,12],[0,0,-1.3*q]); c.push(('chin',0,6,0),[13,9,16],[0,0,.7*q])
    q=ball; c.push('nose',[8,7,10],[0,.1*q,.5*q]); c.push(('nose',0,-3.6,-3),[6,4,9],[0,-.2*q,.6*q]); c.smooth(('nose',0,0,-3),[9,9,11],6,.15); c.push(('nose',7.2,1.5,-6),[3.4,6,7],[-.7*q,0,-.4*q])
    q=wing; c.push(('wingL',0,.5,1),[6,6,8],[.55*q,.1*q,.35*q]); c.push(('wingL',3.2,4.5,-1),[5,4.5,9],[-.2*q,0,-.7*q])
    q=socket; c.push(('eye',-9.5,11.5,8),[9,7,16],[0,0,-1.7*q]); c.push(('eye',4,12.5,10),[15,5.5,16],[0,0,-.9*q])
    q=brow; c.push(('eye',7,19,8),[20,8,18],[.2*q,0,1.0*q])
    q=bone; c.puff(('eye',17,-17,2),[17,12,24],1.3*q); q=hollow; c.puff(('cornerL',17,6,-8),[16,16,24],-1.4*q)
    him and c.smooth(('cornerL',7,17,-2),[17,17,20],5)   # (his cheek by the nose is ridged as it comes)
    q=jaw; c.puff(('earLowL',-5,-22,8),[14,14,24],2.2*q); c.puff(('earLowL',-16,-30,30),[13,10,24],1.2*q); c.puff(('earLowL',-22,-42,20),[20,12,30],-2.0*q)
HOW={
 ('her','africanOval'):dict(jaw=.35,hollow=.7),
 ('her','africanLong'):dict(jaw=.3,wing=.3,nose=dict(line=[(0,0),(.35,.5),(.6,.6),(1,0)],root=1.),more=[('push','wingL',[7,8,10],[-.5,0,0])]),
 ('her','africanHeart'):dict(jaw=.1,hollow=.2,ball=.7,nose=dict(line=[(0,0),(.5,-.6),(1,0)],root=-.6)),
 ('her','africanStrong'):dict(jaw=.9,nose=dict(line=[(0,0),(.5,.5),(1,0)],root=.8)),
 ('her','africanRound'):dict(jaw=0,hollow=0,ball=1.6,wing=1.6,nose=dict(line=[(0,0),(.5,-.5),(1,0)],root=-.4),more=[('push','wingL',[7,7,10],[1.,0,.3]),('push',('nose',5,.5,-3),[6,6,9],[.8,0,.3]),('puff',('cornerL',14,10,-6),[17,16,24],1.2)]),
 ('him','africanSquare'):dict(jaw=.8),
 ('him','africanLean'):dict(jaw=.7,wing=.3,nose=dict(line=[(0,0),(.35,1.),(.6,1.),(1,0)],root=1.2)),
 ('him','africanBroad'):dict(hollow=.4,ball=1.5,wing=1.6,more=[('push','wingL',[8,8,11],[1.3,0,.4]),('push',('nose',5.5,.5,-3),[6.5,6.5,10],[1.,0,.3])]),
 ('him','africanSharp'):dict(jaw=.7,hollow=.5,bone=.5),
}
def sculpt(h,k,D):
    f=HOW.get((h.who,k))
    if f is None: return D
    c=Clay(h,D); common(c,**f); L=f.get('lips'); L and c.lips(**L); L=f.get('nose'); L and c.nose(**L)
    for op,*a in f.get('more',[]): getattr(c,op)(*a)
    return c.done()
