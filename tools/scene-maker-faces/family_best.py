"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each is a mix of a face scan's own shapes (scan.py: USC ICT-FaceKit, MIT), found by scan_mix.py
from the proportions of a grown woman's face and what is this one's own; nothing of MB-Lab's heads is in the face, only its points. First python3 scan.py, once; then python3 family.py best her"""
HER={
 # Seraphina, intimidating: a long face, a straight narrow nose, narrow level eyes under low brows, a strong jaw and chin
 'bestFine':dict(mix=[2.58,-0.15,0.12,-3.47,0.49,-0.53,2.05,3.15,0.72,-1.06,-1.19,-0.55,0.57,4.35,-0.67,-0.98,1.96,2.52,-0.59,-0.18,-1.04,-0.27,-0.92,1.98,-0.1,2.3,-3.89,0.18,0.81,0.78,-2.34,-2.77,2.45,-0.07,-3.47,0.71,-2.75,0.4,0.41,-0.49],lift=.8,smooth=.6,bones=dict(out=1.2,hollow=.7),eyes=1.05,lips=dict(up=.9,low=.4,bow=.6,corner=.7,full=.3),lids=dict(up=2,down=0,outer=1),fold=dict(deep=.8,over=.1),puff=1.),
 # Sophie, a beauty with a secret: softer and shorter, open eyes, a wide mouth with its corners up
 'bestWarm':dict(mix=[4.62,0.26,0.58,-3.2,0.81,0.35,3.22,2.47,1.21,-1.26,-2.56,-0.73,2.93,3.1,-0.85,-0.9,0.76,3.6,-1.92,1.02,-1.58,1.67,-0.66,1.74,-1.09,0.62,-3.27,0.22,0.04,0.37,-3.12,-2.9,2.6,1.47,-1.97,0.67,-3.01,-0.48,1,0.69],lively=1,lash=.35,edge=1.0,lift=1.,smooth=.75,bones=dict(out=1.8,hollow=1.1),eyes=1.10,lips=dict(up=.9,low=.4,bow=.5,corner=.9,full=.3,even=.9),tidy=1.,lids=dict(up=3.6,down=1,outer=1),lid=dict(wide=8.5),puff=1.),
 # Valeria, commanding: wide high cheekbones over a sharp jaw, long eyes that tilt up, full lips
 'bestDark':dict(mix=[2.87,-0.37,-0.4,-3.52,-0.17,0.3,2.07,1.58,1.1,-1.73,-1.66,-0.8,1.13,2.38,-0.18,-0.77,3.05,3.59,-1.19,0.67,-1.93,0.21,-2.16,1.86,-1.8,0.48,-3.05,0.37,0.72,-0.12,-2.02,-2.63,1.56,0.73,-3.34,0.28,-3.96,-1.48,1.14,-1.27],lift=.6,smooth=.7,bones=dict(out=1.8,hollow=.9),eyes=1.06,lips=dict(up=.9,low=.8,bow=1.,corner=.7,full=.4,pout=.3),lids=dict(up=2,down=0,outer=1),fold=dict(deep=.9,over=.1),puff=1.),
}
HIM={}
def corners(h,O,wide=17.):
    """the lower lip runs out into the cheek at its ends, without a ledge under them"""
    from finish import Mouth,faired; from lab import ss; s=Mouth(h,O); y=s.P[:,1]-s.mid; return faired(h,O,s.near*s.low*s.deep*ss(.52,.80,s.u)*ss(1.5,1.2,s.u)*ss(-.8,-3.,y)*ss(-16,-11,y),wide)
def shut(h,O,lift=0.):
    """the lips closed on one even line that doesn't sink at its ends; `lift`: its ends up, millimetres"""
    from finish import Mouth; from lab import ss,np; s=Mouth(h,O); P=s.P; c=s.c[0]; g=np.linspace(0,1,15)*c; f=s.near&(s.deep>.5); a,b=f&~s.low&(P[:,1]<s.mid+s.hu),f&s.low&(P[:,1]>s.mid-s.hl)
    at=lambda k,x,low:(P[k&(np.abs(s.x-x)<2.4),1].max(initial=-1e9) if low else P[k&(np.abs(s.x-x)<2.4),1].min(initial=1e9)); U=np.array([at(a,x,0) for x in g]); L=np.array([at(b,x,1) for x in g]); ok=(np.abs(U-s.M)<4)&(np.abs(L-s.M)<4)&(g<c*.93); u=g[ok]/c
    if ok.sum()<6: return O
    m=np.polyfit(np.r_[u,-u,1,-1],np.r_[(U[ok]+L[ok])/2,(U[ok]+L[ok])/2,s.c[1],s.c[1]],4); line=lambda v:np.polyval(m,v); mean=line(np.linspace(0,1,20)).mean(); want=lambda v:line(v)*.55+mean*.45+lift*np.clip(v,0,1.2)**2
    v=np.clip(s.u,0,1.25); up=want(v)-.55-np.interp(v,u,U[ok]); dn=want(v)+.55-np.interp(v,u,L[ok]); end=ss(1.45,.85,s.u); wu=ss(1.35,.0,(P[:,1]-np.interp(v,u,U[ok]))/s.hu); wl=ss(1.35,.0,(np.interp(v,u,L[ok])-P[:,1])/s.hl); back=ss(-16,-9,P[:,2]-s.c[2]+4)
    O=O.copy(); O[:,1]+=s.near*end*back*np.where(s.low,np.clip(dn,-2.5,2.5)*wl,np.clip(up,-2.5,2.5)*wu)*1e-3; return O
def smooth(h,O,much):
    """the cheek and the side of the jaw one full, even curve, from under the cheekbone to the chin: no hollows and no lumps. The lips, the nose, the chin's tip and the ear stay"""
    from scan import eye_of; from finish import faired; from lab import ss,np; e=eye_of(h,O,1)*1e3; m=h.marks; P=O*1e3; c=P[m['cornerL']]; ch=P[m['chin'],1]; x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]
    k=ss(e[1]-17,e[1]-27,y)*ss(ch-22,ch-10,y)*ss(38,52,z)*np.clip(ss(c[0]+4,c[0]+13,x)+ss(c[1]-14,c[1]-21,y)*ss(9,17,x),0,1)*(h.fade>.9); return faired(h,O,k*much,38.)
def edge(h,O,k):
    """under the ends of the lower lip the skin goes back by `k` millimetres, so that the lip's turn is where its red ends and not outside it"""
    from finish import Mouth; from lab import ss,np; s=Mouth(h,O); w=s.near*s.low*(h._laid.part<.5)*ss(.95,1.35,s.tl)*ss(4.2,2.2,s.tl)*ss(.40,.66,s.u)*ss(1.25,1.0,s.u)*ss(-14,-8,s.P[:,2]-s.c[2]); return O-(w*k*1e-3)[:,None]*np.array([0,-.35,1.])
def meet(h,O):
    """the lips resting on each other just behind their fronts, as on our own head: laid on the scan they met five millimetres in, and the dark inside of the lower one showed between them as a slot"""
    from finish import Mouth; from lab import ss,np; import scipy.sparse as sp, scipy.sparse.linalg as sl
    B=Mouth(h,h.head0); s=Mouth(h,O); P=s.P; Q=B.P; L=h._laid; part=L.part
    base=B.near&(part<.5)&L.main&(B.u<1.02); gap=np.abs(Q[:,1]-B.mid); g=np.linspace(0,1,9)*B.c[0]
    def front(M,R,k,v):   # how far forward a lip reaches beside x = v
        d=np.where(k,np.abs(M.x-v),1e9); return R[d<max(2.2,d.min()+.8),2].max()
    if not hasattr(h,'_rim'):   # found on our own head, where the lips meet: for each lip the row of points that touches the other
        h._rim=[]
        for lo in(False,True):
            on=base&(B.low==lo)&(gap<1.25); f=np.interp(B.x,g,[front(B,Q,base&(gap<9)&(B.low==lo),v) for v in g]); h._rim.append(np.where(on&(Q[:,2]>f-4.4)&(Q[:,2]<f-.6)&(B.x<B.c[0]-.8))[0])
    w=np.linspace(0,1,9)*s.c[0]; fr=[np.interp(s.x,w,[front(s,P,s.near&(s.low==lo)&(part<.5)&(s.u<1.05)&(np.abs(P[:,1]-s.c[1])<9),v) for v in w]) for lo in(False,True)]
    y=np.r_[P[h._rim[0],1],P[h._rim[1],1]]; u=np.r_[s.u[h._rim[0]],s.u[h._rim[1]]]; m=np.polyfit(np.r_[u,-u,1,-1],np.r_[y,y,s.c[1],s.c[1]],4,w=np.r_[np.ones(2*len(u)),4,4]); D=np.zeros_like(P); fixed=np.zeros(len(P),bool)
    for lo,r in enumerate(h._rim):
        in_=np.interp(s.u[r],[0,.7,1],[2.5,2.0,1.4]); z=np.minimum(fr[0][r],fr[1][r])-in_; t=ss(1.0,.86,s.u[r]); D[r,1]=(np.polyval(m,np.clip(s.u[r],0,1))+(.10 if lo else -.10)-P[r,1])*t; D[r,2]=(z-P[r,2])*t; fixed[r]=1
    red=np.where(s.low,s.tl,s.tu); near=s.near&L.main&(part<1.5)&(s.u<1.15); far=~near|((part<.5)&(red>.80)&(P[:,2]>s.c[2]-1))|(P[:,2]<np.minimum(fr[0],fr[1])-17); fixed|=far; me=L.g; f=~fixed[me]; A=L.B; a,b=np.where(f)[0],np.where(~f)[0]; lu=sl.splu(A[a][:,a].tocsc()); C=A[a][:,b]; D[me[a]]=lu.solve(-(C@D[me[b]])); return O+D*1e-3
LID=((5,4.0,3.4),(6,1.,2.9),(7,1.22,3.9),(8,1.55,5.3))
def upper_lid(h,O,wide=10.,deep=0.):
    """the upper lid with a plate to be seen over the lashes, `wide` degrees of the eyeball (a third of a millimetre each), then a crease, then the skin under the brow coming forward again. Laid on the scan
    that skin hung over the lid's edge and hid it. The edge, the inner corner and the brow stay"""
    from scan import rounds,eye_of; from lab import ss,np; import scipy.sparse.linalg as sl; L=h._laid; D=np.zeros_like(O); set_=np.zeros(len(O),bool); free=np.zeros(len(O),bool); G=h.lid_edges
    for s,R_ in rounds(h,10):
        e=eye_of(h,O,s); c,r=e[:3],e[3]; pol=lambda V:(np.degrees(np.arctan2(V[...,1]-c[1],V[...,2]-c[2])),np.linalg.norm(V-c,axis=-1)-r)
        up=h.allp[G['lidU'+('L' if s>0 else 'R')]]; x=O[up,0]*s; a,b=x.min(),x.max(); q=(np.abs(O[:,0]-c[0])<.027)&(O[:,1]>c[1]-.004)&(O[:,1]<c[1]+.0170)&(O[:,2]>c[2]-.004); free|=q
        for w in R_:
            v=int(w[4])
            if v not in up: continue
            t=(O[v,0]*s-a)/(b-a); f=float(.30+.70*ss(0,.34,t)*ss(1.06,.70,t)); el,_=pol(O[v]); set_[w[:5]]=1; w0=ss(.0,.10,t)*ss(1.02,.93,t)
            for i,k,mm in LID:
                p=int(w[i])
                if set_[p] or p==w[i-1]: break
                to=el+(k if i==5 else k*wide)*f; rr=(mm-(deep if i==6 else 0))*1e-3+r; dx=(O[p,0]-c[0]); m=np.sqrt(max(rr*rr-dx*dx,(.55*rr)**2)); n=np.array([O[p,0],c[1]+m*np.sin(np.radians(to)),c[2]+m*np.cos(np.radians(to))]); D[p]=(n-O[p])*w0; set_[p]=1
    me=L.g; f=(free&~set_)[me]; A=L.B; a,b=np.where(f)[0],np.where(~f)[0]; D[me[a]]=sl.splu(A[a][:,a].tocsc()).solve(-(A[a][:,b]@D[me[b]])); return O+D
def lashes(h,D,o,k):
    """the lashes leaning out from the eye by `k`, on lids that are more open: carried along only, they went in under the fold. -> the change of the packed points"""
    from lab import nrm,np; m=h.d['meta']['eyes']; e=h.eyes(D); q=h.pos+o; q0=h.pos; o=o.copy(); L_=np.where(~h.skin)[0]; r=h.lashOn
    for i,sd in enumerate(('left','right')):
        c=np.array(m[sd]['at'])+e[i][:3]; j=np.where(np.sign(q0[L_,0])==(1 if i==0 else -1))[0]; a=q[L_[j]]-q[r[j]]; out=nrm((q[r[j]]-c)*[.55,.35,1.]); n=np.linalg.norm(a,axis=1,keepdims=True); b=nrm(a+out*n*k)*n; o[L_[j]]+=b-a+out*2e-4
    return o
def bones(h,O,out=0,hollow=0):
    """the cheekbone forward and the cheek under it in, millimetres: a grown woman's face, and shade where the light needs it"""
    from scan import eye_of; from lab import vn,tri,np; N=vn(O,tri(h.F)); e=eye_of(h,O,1)*1e3; c=O[h.marks['cornerL']]*1e3; q=np.c_[np.abs(O[:,0]),O[:,1:]]*1e3; drop=e[1]-c[1]; g=lambda x,y,a,b:np.exp(-((q[:,0]-x)/a)**2-((q[:,1]-y)/b)**2)*(q[:,2]>30)*(h.fade>.9)
    lean=(q[:,0]-e[0])*.35; k=out*g(e[0]+17,e[1]-.36*drop,15,8)-hollow*np.exp(-((q[:,0]-e[0]-15)/16)**2-((q[:,1]-lean-(e[1]-.80*drop))/12)**2)*(q[:,2]>30)*(h.fade>.9); return O+N*(k*1e-3)[:,None]
def puff(h,O,much):
    """the bag under the lower lid laid flat into the cheek; the edge of the lid stays"""
    from scan import eye_of; from finish import faired; from lab import ss,np; k=np.zeros(len(O))
    for sg in(1,-1): c=eye_of(h,O,sg); q=(O-c[:3])*1e3; x,y=q[:,0]*sg,q[:,1]; k=np.maximum(k,ss(-7.,-9.5,y)*ss(-27,-19,y)*ss(-19,-12,x)*ss(24,16,x)*(q[:,2]>-10))
    return faired(h,O,k*much,26.)
def tidy(h,O,much):
    """the small fold at the outer corner of the eye, and the ridge beside the corner of the mouth, evened out: they look tired. The lids' edges and the lips stay"""
    from scan import eye_of; from finish import faired; from lab import ss,np; k=np.zeros(len(O)); P=O*1e3
    for sg in(1,-1):
        c=eye_of(h,O,sg)*np.r_[1e3,1e3,1e3,1e3]; q=P-c[:3]; x,y=q[:,0]*sg,q[:,1]; d=np.linalg.norm(q,axis=1); lid=np.zeros(len(O),bool); lid[np.concatenate([h.allp[v] for v in h.lid_edges.values()])]=1; near=np.linalg.norm(P[:,None]-P[lid][None],axis=2).min(1); k=np.maximum(k,ss(4,11,x)*ss(36,26,x)*ss(-23,-15,y)*ss(4.5,1.5,y)*ss(1.6,4.2,near)*(q[:,2]>-24))
        m=O[h.marks['cornerL' if sg>0 else 'cornerR']]*1e3; q=P-m; x=q[:,0]*sg; k=np.maximum(k,ss(2.5,6,x)*ss(20,12,x)*ss(-17,-10,q[:,1])*ss(17,10,q[:,1])*.85)
    return faired(h,O,k*much*(h.fade>.9),27.)
def bigger(h,O,size):
    """the eyeball and its lids together so many times as big; the bridge of the nose stays"""
    from scan import eye_of; from lab import ss,np
    for sg in(1,-1): c=eye_of(h,O,sg)[:3]; d=np.linalg.norm((O-c)*[1,1,.7],axis=1); w=ss(.042,.017,d)*ss(.003,.013,O[:,0]*sg); w[h.ev[h.head0[h.ev,0]*sg>0]]=1; O=O+(w*(size-1))[:,None]*(O-c)
    return O
def face(h,k,say):
    """-> the change of all our points, from the head as it was modelled. Small touches on the mix (millimetres, degrees): eyes: how many times as big, lips: finish.py's words, lids and fold: sculpt_mideast.py's"""
    import scan,lab,numpy as np; from finish import mouth; import sculpt_mideast as SM
    if not hasattr(h,'_laid'): h._laid=scan.Laid(h); h.face_pts=np.unique(h.F); h.lid_edges=lab.lids(h)
    L=h._laid; V=L.scan(dict(enumerate(say['mix'])))
    def touch(O): O=mouth(h,O,**say.get('lips',{})); O=corners(h,shut(h,O,say.get('lift',0))); O=meet(h,O) if 'lively' in say else O; O=edge(h,O,say['edge']) if 'edge' in say else O; O=bones(h,O,**say.get('bones',{})); O=smooth(h,O,say.get('smooth',.9)); O=puff(h,O,say['puff']) if 'puff' in say else O; O=bigger(h,O,say.get('eyes',1)); O=SM.lids(h,O,**say.get('lids',{})); O=corners(h,tidy(h,O,say['tidy']),34.) if 'tidy' in say else O; O=upper_lid(h,O,**say['lid']) if 'lid' in say else SM.fold(h,O,**say['fold']) if 'fold' in say else O; return O if 'lively' in say else meet(h,O)   # (the lips last, so that nothing else of these faces changes)
    X=L.face(V,touch); t=h.twin; ok=h.even&(t[t]==np.arange(len(t))); X[ok]=(X[ok]+X[t[ok]]*[-1,1,1])/2; return X-h.head0   # (the left and the right the same to the last point)
