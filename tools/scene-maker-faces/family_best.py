"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each is a mix of a face scan's own shapes (scan.py: USC ICT-FaceKit, MIT), found by scan_mix.py
from the proportions of a grown woman's face and what is this one's own; nothing of MB-Lab's heads is in the face, only its points. First python3 scan.py, once; then python3 family.py best her"""
HER={
 # Seraphina, intimidating: a long face, a straight narrow nose, narrow level eyes under low brows, a strong jaw and chin
 'bestFine':dict(mix=[2.94,-1.61,-0.21,-2.47,0.89,-1.81,0.89,2.32,1.75,2.85,-1.18,-0.49,0.78,2.32,-0.69,-1,2.05,2.31,-0.39,1.43,-1.2,2.06,0.38,0.86,-0.59,1.44,-0.18,0.41,-0.4,0.8,-0.93,-1.5,2.61,1.59,-1.76,0.93,-4.15,0.61,-0.14,-1.37],bones=dict(out=.6,hollow=2.0),eyes=1.05,lips=dict(up=.2,low=.2),lids=dict(up=4,down=1),fold=dict(deep=.9,over=.2),puff=.8),
 # Sophie, a beauty with a secret: softer and shorter, open eyes, a wide mouth with its corners up
 'bestWarm':dict(mix=[3.21,0.77,1,-0.52,-0.02,-0.49,2.23,0.58,-0.53,-1.86,0.21,-1.01,2.52,-1.4,-0.79,0.54,1.18,2.7,-0.93,1.07,-1.41,0.87,-1.32,1.73,-0.96,1.12,-0.17,-0.75,-2.01,0.2,-1.54,-2.73,2.12,1.68,0.19,0.83,-2.41,0.46,-0.8,0.65],bones=dict(out=1.0,hollow=2.0),eyes=1.05,lips=dict(up=.3,low=.2),lids=dict(up=2,down=0),fold=dict(deep=.9,over=.1),puff=.8),
 # Valeria, commanding: wide high cheekbones over a sharp jaw, long eyes that tilt up, full lips
 'bestDark':dict(mix=[2.08,0.59,-0.61,-3.94,0.36,1.01,2.42,0.87,-0.45,-0.67,-2.2,-1.43,0.44,1.65,-0.84,-0.18,2.42,1.02,-0.48,0.89,-2.37,0.92,-3.06,-0.11,-1.21,0.13,-1.07,2.24,0.32,-1.1,-0.46,-2.68,2.79,0.95,-1.65,0.69,-4.33,-0.41,1.07,-1.02],bones=dict(out=1.0,hollow=2.4),eyes=1.05,lips=dict(up=.4,low=.3,bow=.3),lids=dict(up=2,down=0),fold=dict(deep=1.,over=.2),puff=.8),
}
HIM={}
def corners(h,O):
    """the lower lip runs out into the cheek at its ends, without a ledge under them"""
    from finish import Mouth,faired; from lab import ss; s=Mouth(h,O); y=s.P[:,1]-s.mid; return faired(h,O,s.near*s.low*s.deep*ss(.52,.80,s.u)*ss(1.5,1.2,s.u)*ss(-.8,-3.,y)*ss(-16,-11,y),17.)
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
    def touch(O): O=corners(h,mouth(h,O,**say.get('lips',{}))); O=bones(h,O,**say.get('bones',{})); O=puff(h,O,say['puff']) if 'puff' in say else O; O=bigger(h,O,say.get('eyes',1)); O=SM.lids(h,O,**say.get('lids',{})); return SM.fold(h,O,**say['fold']) if 'fold' in say else O
    return L.face(V,touch)-h.head0
