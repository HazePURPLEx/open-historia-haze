"""The last touches on a family's face, after its own sculpting (family.py calls finish): the edge of the lips softened, each mouth a shape of its own, his nostrils' rim rounded, her neck slimmer.
Millimetres, x outwards from the middle, both sides alike. LIPS: key -> what is changed of the mouth as the family left it, everything 0 when it isn't said:
 wide: each corner outwards · up, low: how much taller the red of the upper and the lower lip · bow: how much deeper the dip in the middle of the upper lip, its two peaks as much higher · apart: the peaks
 further from the middle (a share, .1) · corner: up · full, pout: the upper and the lower lip forwards · even: the lower lip taller at its sides and less in the middle, as much of each (minus: a short round lip)
 split: a soft dent down the middle of the lower lip · line: the line between the lips lower in the middle · soft: how much of the edge is taken off (1)"""
from lab import *; import scipy.sparse as sp, scipy.sparse.linalg as sl
bell=lambda q:np.exp(-q*q)
def skinny(h): on=np.zeros(len(h.head0),bool); on[np.unique(h.F)]=1; return on
def faired(h,V,k,wide):
    """V made even where k (0..1) says so: bends narrower than `wide` mm go, wider ones stay, and it meets what is round it without a step"""
    F=h.F; E=np.concatenate([F[:,[a,(a+1)%4]] for a in range(4)]); E=E[E[:,0]!=E[:,1]]; E=np.unique(np.sort(E,1),axis=0); i=np.where((k>.002)&skinny(h))[0]; n=len(V)
    g=1/np.maximum(np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1),4e-4); W=sp.coo_matrix((np.r_[g,g],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); d=np.maximum(np.asarray(W.sum(1)).ravel(),1e-9); step=np.asarray(W.astype(bool).sum(1)).ravel()/d
    Q=(sp.diags(2/np.maximum(step,4e-4)**2)@(sp.identity(n)-sp.diags(1/d)@W)).tocsr(); near=np.unique(Q[i].indices); Q=Q[near]; B=((wide*1e-3/2)**4*(Q.T@Q)).tocsr()[i]; rest=np.setdiff1d(np.unique(B.indices),i); lu=sl.splu((sp.identity(len(i))+B[:,i]).tocsc()); O=V.copy()
    for a in range(3): O[i,a]=lu.solve(V[i,a]-B[:,rest]@V[rest,a])
    return V+(O-V)*k[:,None]
def paint(h):
    """how much of each point the pictures paint as lip, 0..1"""
    if not hasattr(h,'_lip'):
        a=h.A[...,3]; q=h.uv; c=a[np.clip((q[:,1]*a.shape[0]).astype(int),0,a.shape[0]-1),np.clip((q[:,0]*a.shape[1]).astype(int),0,a.shape[1]-1)]*(h.part<.5); o=np.zeros(len(h.pos)); np.maximum.at(o,h.hv,c); L=np.zeros(len(h.head0)); s=np.where(h.skin)[0]; L[h.allp[s]]=o[s]; h._lip=L
    return h._lip
class Mouth:
    """a mouth read off a face: u 0 in the middle, 1 at the corner; for the upper and the lower lip how far each point is from the line between them, as a share of the red (1 at its edge)"""
    def __init__(s,h,V):
        if not hasattr(h,'_low'): h._low=mb.face_move(h.who,mouthOpen_max=1.)[:,1]*1e3<-15   # what goes down with the jaw
        s.h=h; P=s.P=V*1e3; m=h.marks; s.c=P[m['cornerL']]; on=skinny(h); s.x=np.abs(P[:,0]); s.near=on&(s.x<s.c[0]+22)&(np.abs(P[:,1]-s.c[1])<34)&(P[:,2]>s.c[2]-24); s.low=h._low; s.u=s.x/s.c[0]
        lip=paint(h); top=P[m['lipTop'],2]; s.red=s.near&(lip>.5)&(s.x<s.c[0]*1.03); T=tri(h.F); E=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0); E=E[s.near[E].all(1)&(s.low[E[:,0]]==s.low[E[:,1]])]
        cut=E[(lip[E[:,0]]>.5)!=(lip[E[:,1]]>.5)]; w=((.5-lip[cut[:,0]])/(lip[cut[:,1]]-lip[cut[:,0]]))[:,None]; X=P[cut[:,0]]*(1-w)+P[cut[:,1]]*w; lo=s.low[cut[:,0]]; front=X[:,2]>top-9-(np.abs(X[:,0])/s.c[0])**2*(top-s.c[2]+2)
        n=front&(np.abs(X[:,0])<4); meet=np.interp(np.abs(X[:,0]),[0,s.c[0]],[(X[n&lo,1].max()+X[n&~lo,1].min())/2,s.c[1]]); g=np.linspace(0,1,15)*s.c[0]
        def curve(q,ends):   # a smooth line through points, by the distance from the middle
            x,y=np.abs(q[:,0])/s.c[0],q[:,1]; k=x<1.05; return np.interp(g/s.c[0],g/s.c[0],np.polyval(np.polyfit(np.r_[x[k],[1.]*ends[1]],np.r_[y[k],[ends[0]]*ends[1]],4),g/s.c[0]))
        s.U=curve(X[~lo&front&(X[:,1]>meet+1.3-np.abs(X[:,0])/s.c[0])],(s.c[1]+.6,6)); s.L=curve(X[lo&front&(X[:,1]<meet-1.3+np.abs(X[:,0])/s.c[0])],(s.c[1]-.6,6))
        fr=s.near&(P[:,2]>top-8-s.u**2*(top-s.c[2])); a,b=fr&~s.low&(P[:,1]<np.interp(s.x,g,s.U)),fr&s.low&(P[:,1]>np.interp(s.x,g,s.L)); lowest=np.array([P[a&(np.abs(s.x-v)<2.6),1].min(initial=1e9) for v in g]); highest=np.array([P[b&(np.abs(s.x-v)<2.6),1].max(initial=-1e9) for v in g]); M=np.where((lowest<1e8)&(highest>-1e8),(lowest+highest)/2,s.c[1]); M[-1]=s.c[1]; s.M=np.polyval(np.polyfit(g/s.c[0],M,3),g/s.c[0]); s.g=g; back=lambda a:top-7-(a/s.c[0])**2*(top-s.c[2]); s.U=np.maximum(s.U,s.M+.5); s.L=np.minimum(s.L,s.M-.5)
        at=lambda y:np.interp(s.x,g,y); s.mid=at(s.M); s.hu=np.maximum(at(s.U)-s.mid,1.2); s.hl=np.maximum(s.mid-at(s.L),1.2); s.tu=(P[:,1]-s.mid)/s.hu; s.tl=(s.mid-P[:,1])/s.hl
        s.deep=ss(-15,-6,P[:,2]-np.interp(s.x,g,[back(a)+7 for a in g]))   # the front of the lips, not the gums
def mouth(h,V,wide=0,up=0,low=0,bow=0,apart=0,corner=0,full=0,pout=0,even=0,split=0,line=0,soft=1.):
    s=Mouth(h,V); P=s.P; D=np.zeros_like(P); u=s.u; side=np.sign(P[:,0]); arch=np.clip(1-np.clip(u,0,1)**2.2,0,1); f=s.near*s.deep
    rise=lambda t,h_,far:np.where(t<1,np.clip(t,0,1),1-ss(0,far,(t-1)*h_))   # 0 where the lips meet, 1 at the edge of the red, 0 again `far` mm past it
    a=rise(s.tu,s.hu,8.)*~s.low; b=rise(s.tl,s.hl,7.)*s.low; peak=.27+apart
    D[:,1]+=a*(up*arch+bow*(.8*bell((u-peak)/.16)-1.*bell(u/.13)))-b*(low*arch+even*(bell((u-.52)/.24)-.8*bell(u/.30))); D[:,0]+=side*a*apart*s.c[0]*bell((u-.27)/.2)
    D[:,2]+=full*arch*bell((s.tu-.55)/.75)*~s.low+pout*arch*bell((s.tl-.5)/.7)*s.low-split*bell(u/.13)*bell((s.tl-.5)/.55)*s.low+split*.5*bell((u-.33)/.2)*bell((s.tl-.5)/.55)*s.low
    off=np.linalg.norm((np.c_[s.x,P[:,1:]]-s.c)/[1,1,1.3],axis=1); D[:,1]+=corner*bell(off/9.)-line*bell(u/.55)*bell((P[:,1]-s.mid)/5.)
    D[:,0]+=side*wide*np.where(u<1,u,1-ss(0,16,s.x-s.c[0]))*bell((P[:,1]-s.mid)/13.); V=V+D*f[:,None]*1e-3
    if soft:   # the edge of the red: a turn in the skin, not a rim
        s=Mouth(h,V); e=np.where(s.low,bell((s.tl-1.05)*s.hl/3.4)*(s.tl>.45),bell((s.tu-1.05)*s.hu/2.8)*(s.tu>.45))*ss(1.16,.86,s.u)*s.near*s.deep; k=np.clip(e*1.15,0,1)*soft; V=faired(h,V,k,7.5 if h.who=='her' else 6.5)
    return V
def nostrils_round(h,V,much=1.):
    """the sill under each of his nostrils: it stood out over the lip as a shelf with a cut under it, and caught the light as a ring. Now the lip runs up into the nostril in one soft curve"""
    if not hasattr(h,'_sill'):   # (found on the head as it was modelled, in mm: the same points on every face)
        P=h.head0*1e3; w=P[h.marks['wingL']]; x,y,z=np.abs(P[:,0]),P[:,1]-w[1],P[:,2]-w[2]; h._sill=ss(1.8,5,x)*ss(17.,13.,x)*ss(-16,-11,y)*ss(-3.4,-5.6,y)*ss(-2,1,z)*ss(11,8,z); h._rim=ss(16.5,13,x)*ss(-13,-9,y)*ss(3,-1,y)*ss(-4,0,z)*ss(17,12,z)*.6
    V=faired(h,V,h._sill*much,16.); return faired(h,V,h._rim*much,4.)
def neck(h,by=.07):
    """her neck slimmer (a share of its width, less from front to back): how far each packed point goes. Most in the middle, nothing at the collar bones, and it dies away under the jaw"""
    B=[i for i,n in enumerate(h.bones) if n.startswith('neck')]; p=h.pos; w=np.zeros(len(p)); w[h.skin]=h.W[h.allp[h.skin]][:,B].sum(1); J=h.d['joints'].reshape(-1,6); a,c=J[h.bones.index('neck01')],J[h.bones.index('neck03')]; y=p[:,1]
    k=by*ss(a[1]-.004,a[1]+.045,y)*np.clip(w*1.15,0,1); k[h.lash]=0; mid=np.interp(y,[a[1],c[1],c[4]],[a[2]+.012,c[2]-.008,c[5]-.008]); return np.c_[-p[:,0]*k,k*0,-(p[:,2]-mid)*k*.45]
LIPS=dict(her=dict(
 bestFine=dict(wide=-.4,up=1.5,low=1.9,bow=1.1,corner=-.1,full=.3,pout=.3),bestWarm=dict(wide=1.4,up=.6,low=1.2,bow=.3,corner=1.2,even=.2),bestDark=dict(wide=.2,up=2.0,low=2.6,bow=1.1,corner=0,split=.4,full=.4,pout=.5),
 whiteOval=dict(wide=1.2,up=-1,low=-1.8,bow=-.2,even=.5),whiteNorth=dict(wide=.4,up=-2.1,low=-1.8,bow=-.4,even=.3,corner=.3),whiteLong=dict(wide=2.2,up=-2.3,low=-2.8,bow=.3),whiteSquare=dict(up=-1.7,low=-1.4,even=.9,bow=-.2),whiteRound=dict(wide=.8,up=-.6,low=-.6,bow=.5,even=-.5,split=.4),
 eastasianOval=dict(wide=.3,up=-.8,low=.2,even=-.4),eastasianSoft=dict(up=-1.2,bow=.5,low=.2),eastasianHigh=dict(wide=-1,up=-1.9,low=.4,even=.6,bow=.2),eastasianHeart=dict(wide=.6,up=-.4,low=.2,bow=.6,even=-.6),eastasianWarm=dict(wide=.4,low=-1.2,even=.6,bow=-.2),
 africanOval=dict(wide=2,low=-2.6,even=.8),africanLong=dict(wide=2,up=-1.7,low=-1.6,bow=-.2),africanHeart=dict(wide=1,up=-.5,low=-.8,bow=.5,split=.3),africanStrong=dict(wide=2,up=-1,low=-.6,even=1.),africanRound=dict(wide=1.4,up=.3,low=-1.8,bow=.3,split=.5),
 mideastLevant=dict(wide=1.8,low=-1.4,bow=.3),mideastPersian=dict(wide=2.4,up=-.8,low=-2.2),mideastArabian=dict(wide=2,up=-.9,low=-1.4,even=.6,bow=-.2),mideastMaghreb=dict(wide=-.4,low=-.2,even=.6),mideastNorthInd=dict(wide=2,up=.4,low=-.6,bow=.5,split=.4),mideastSouthInd=dict(wide=.8,up=-.2,low=-.4,even=.8)),
him=dict(
 whiteStraight=dict(wide=1.5,low=-1.7,even=.8,up=0),whiteBroad=dict(wide=-1,low=-1.6,even=.6,up=-0.4,bow=-.3),whiteLean=dict(wide=2,low=-2.6,even=.6,up=-0.4),whiteGentle=dict(wide=1,low=-1.7,even=.8,up=0.4,bow=.2),
 eastasianClean=dict(wide=-.4,low=-1.8,even=.8,up=.2),eastasianBroad=dict(low=-2.,even=1,up=.5,bow=-.2),eastasianLean=dict(wide=.6,low=-2.2,even=.9,up=.3),eastasianOpen=dict(low=-3.4,even=1.,up=.4,bow=-.2),
 africanSquare=dict(wide=2,low=-2.4,even=.8,up=-.6),africanLean=dict(wide=2,low=-2.8,even=.6,up=-1.4),africanBroad=dict(wide=2.4,low=-2.4,even=1,up=-.3),africanSharp=dict(wide=1.8,low=-2.2,even=1,up=-.9,bow=.2),
 mideastLevant=dict(wide=.8,low=-1.6,even=.8,up=0.5),mideastPersian=dict(wide=1.6,low=-2.6,even=.6,up=-0.1),mideastArabian=dict(wide=1.6,low=-2.6,even=.8,up=0.1,bow=-.2),mideastNorthInd=dict(low=-1.6,even=1,up=.6),mideastSouthInd=dict(wide=1.4,low=-2.4,even=1,up=.5,bow=.2)))
def finish(h,k,D):
    V=mouth(h,h.head0+D,**LIPS[h.who].get(k,{}))
    if h.who=='him': V=nostrils_round(h,V)
    return h.level(V-h.head0)
