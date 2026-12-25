"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each is a mix of a face scan's own shapes (scan.py: USC ICT-FaceKit, MIT), found by scan_mix.py
from the proportions of a grown woman's face and what is this one's own; nothing of MB-Lab's heads is in the face, only its points. First python3 scan.py, once; then python3 family.py best her"""
HER={
 # Seraphina, intimidating: a long face, a straight narrow nose, narrow level eyes under low brows, a strong jaw and chin
 'bestFine':dict(mix=[3.02,0.34,0.37,-3.27,0.68,0.11,2.2,3.08,1.32,-0.88,-1.83,0.24,1.29,4.36,-0.04,-0.91,1.95,2.25,-1.19,0.58,-0.81,-0.65,-0.87,1.61,0.33,2.18,-4.03,0.91,0.67,0.64,-2.5,-2.57,2.39,-0.04,-3.34,0.77,-3.22,0.37,0.38,-0.59],lift=.8,bones=dict(out=.7),eyes=1.05,lips=dict(up=.6,low=.4,bow=.6,corner=.7,full=.3),lids=dict(up=3,down=1),fold=dict(deep=.8,over=.1),puff=1.),
 # Sophie, a beauty with a secret: softer and shorter, open eyes, a wide mouth with its corners up
 'bestWarm':dict(mix=[4.27,0.33,0.57,-2.47,0.85,0.69,2.6,1.39,0.34,-1.15,-2.34,-0.97,2.42,2.83,-1.3,-0.74,0.76,3.13,-1.78,1.16,-1.65,0.97,-0.37,1.32,-1.02,0.59,-3.2,0.41,0.03,0.48,-3.45,-2.43,2.38,1.45,-1.82,0.84,-2.75,-0.43,1.01,0.51],lift=1.,bones=dict(out=1.3,hollow=.7),eyes=1.06,lips=dict(up=.9,low=.4,bow=.5,corner=.9,full=.3),lids=dict(up=4,down=1,outer=0),fold=dict(deep=.8,over=.1),puff=1.),
 # Valeria, commanding: wide high cheekbones over a sharp jaw, long eyes that tilt up, full lips
 'bestDark':dict(mix=[2.39,-0.05,-0.59,-3,0,0.89,1.54,2.39,1.02,-1.65,-1.06,-0.6,0.42,3.25,0.08,-0.91,3.01,2.86,-0.9,0.85,-2.07,-0.38,-1.71,1.08,-2.27,0.53,-4.03,0.8,0.63,-0,-2.49,-2.2,1.65,0.81,-3.53,0.73,-3.77,-1.49,0.64,-1.58],lift=.6,bones=dict(out=1.),eyes=1.06,lips=dict(up=.5,low=.4,bow=.7,corner=.7,full=.2),lids=dict(up=2,down=1,outer=3),fold=dict(deep=.9,over=.1),puff=1.),
}
HIM={}
def corners(h,O):
    """the lower lip runs out into the cheek at its ends, without a ledge under them"""
    from finish import Mouth,faired; from lab import ss; s=Mouth(h,O); y=s.P[:,1]-s.mid; return faired(h,O,s.near*s.low*s.deep*ss(.52,.80,s.u)*ss(1.5,1.2,s.u)*ss(-.8,-3.,y)*ss(-16,-11,y),17.)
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
def bones(h,O,out=0,hollow=0):
    """the cheekbone forward and the cheek under it in, millimetres: a grown woman's face, and shade where the light needs it"""
    from scan import eye_of; from lab import vn,tri,np; N=vn(O,tri(h.F)); e=eye_of(h,O,1)*1e3; c=O[h.marks['cornerL']]*1e3; q=np.c_[np.abs(O[:,0]),O[:,1:]]*1e3; drop=e[1]-c[1]; g=lambda x,y,a,b:np.exp(-((q[:,0]-x)/a)**2-((q[:,1]-y)/b)**2)*(q[:,2]>30)*(h.fade>.9)
    lean=(q[:,0]-e[0])*.35; k=out*g(e[0]+17,e[1]-.36*drop,15,8)-hollow*np.exp(-((q[:,0]-e[0]-15)/16)**2-((q[:,1]-lean-(e[1]-.80*drop))/12)**2)*(q[:,2]>30)*(h.fade>.9); return O+N*(k*1e-3)[:,None]
def puff(h,O,much):
    """the bag under the lower lid laid flat into the cheek; the edge of the lid stays"""
    from scan import eye_of; from finish import faired; from lab import ss,np; k=np.zeros(len(O))
    for sg in(1,-1): c=eye_of(h,O,sg); q=(O-c[:3])*1e3; x,y=q[:,0]*sg,q[:,1]; k=np.maximum(k,ss(-7.,-9.5,y)*ss(-27,-19,y)*ss(-19,-12,x)*ss(24,16,x)*(q[:,2]>-10))
    return faired(h,O,k*much,26.)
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
    def touch(O): O=mouth(h,O,**say.get('lips',{})); O=corners(h,shut(h,O,say.get('lift',0))); O=bones(h,O,**say.get('bones',{})); O=smooth(h,O,say.get('smooth',.9)); O=puff(h,O,say['puff']) if 'puff' in say else O; O=bigger(h,O,say.get('eyes',1)); O=SM.lids(h,O,**say.get('lids',{})); return SM.fold(h,O,**say['fold']) if 'fold' in say else O
    X=L.face(V,touch); t=h.twin; ok=h.even&(t[t]==np.arange(len(t))); X[ok]=(X[ok]+X[t[ok]]*[-1,1,1])/2; return X-h.head0   # (the left and the right the same to the last point)
