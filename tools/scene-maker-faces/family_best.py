"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each is a mix of a face scan's own shapes (scan.py: USC ICT-FaceKit, MIT), found by scan_mix.py
from the proportions of a grown woman's face and what is this one's own; nothing of MB-Lab's heads is in the face, only its points. First python3 scan.py, once; then python3 family.py best her"""
HER={
 # Seraphina, intimidating: a long face, a straight narrow nose, narrow level eyes under low brows, a strong jaw and chin
 'bestFine':dict(mix=[2.49,-2.16,0.26,-1.82,0.56,-1.88,0.98,2.04,2.2,2.79,-0.72,-0.5,0.61,2.2,-0.7,-0.96,2.14,2.29,-0.29,1.09,-1.36,2.16,0.53,0.6,-1.06,1.48,0.44,-0.32,-0.4,0.75,-0.53,-1.78,2.34,1.71,-1.54,0.25,-3.56,0.6,-0.24,-1.58],bones=dict(out=.6,hollow=2.0),eyes=1.05,lips=dict(up=.2,low=.2),lids=dict(up=4,down=1),fold=dict(deep=.9,over=.2),puff=.8),
 # Sophie, a beauty with a secret: softer and shorter, open eyes, a wide mouth with its corners up
 'bestWarm':dict(mix=[3.21,0.75,1.02,-0.56,-0,-0.56,2.22,0.67,-0.42,-1.88,0.16,-0.96,2.62,-1.32,-0.65,0.47,1.14,2.78,-0.99,1.1,-1.43,0.92,-1.31,1.74,-0.98,1.14,-0.24,-0.73,-2.03,0.17,-1.52,-2.69,2.15,1.72,0.18,0.78,-2.38,0.44,-0.79,0.68],bones=dict(out=1.0,hollow=2.0),eyes=1.05,lips=dict(up=.3,low=.2),lids=dict(up=2,down=0),fold=dict(deep=.9,over=.1),puff=.8),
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
