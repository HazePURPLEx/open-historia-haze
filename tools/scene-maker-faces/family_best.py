"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each is a mix of a face scan's own shapes (scan.py: USC ICT-FaceKit, MIT), found by scan_mix.py
from the proportions of a grown woman's face and what is this one's own; nothing of MB-Lab's heads is in the face, only its points. First python3 scan.py, once; then python3 family.py best her"""
HER={
 # Seraphina, intimidating: a long face, a straight narrow nose, narrow level eyes under low brows, a strong jaw and chin
 'bestFine':dict(mix=[2.36,-1.46,-0.15,-1.96,0.53,-0.51,0.67,1.33,1.12,2.89,-1.01,-1,0.06,1.52,-0.95,-0.66,2.5,1.54,-0.36,1.06,-1.32,1.68,0.09,0.49,-0.63,1.39,0.7,0.21,-0.28,0.87,-1.36,-1.55,2.1,1.51,-1.11,1.1,-4.19,0.73,-0.33,-1.93],eyes=1.05,lips=dict(up=.2,low=.2),lids=dict(up=4,down=1),fold=dict(deep=.9,over=.2),puff=.8),
 # Sophie, a beauty with a secret: softer and shorter, open eyes, a wide mouth with its corners up
 'bestWarm':dict(mix=[2.74,-0.17,0,-1.92,0.83,-0.5,1.71,0.46,-1.49,-0.79,-0.48,-0.52,0.82,0.87,-0.98,-0.69,1.86,2,-0.5,1.59,0.15,1.19,0.13,0.81,-1.12,1.58,-1.12,0.26,1.06,1.39,-2.05,-2.63,1.73,-0.52,-0.7,0.38,-1.55,-0.24,0.05,-0.1],eyes=1.05,lips=dict(up=.3,low=.2),lids=dict(up=4,down=1),fold=dict(deep=.9,over=.1),puff=.8),
 # Valeria, commanding: wide high cheekbones over a sharp jaw, long eyes that tilt up, full lips
 'bestDark':dict(mix=[2.53,0,-0.61,-2.44,-0.4,0.63,1.16,1.17,0.02,-1.54,-1.36,-0.2,-0.11,1.1,-0.85,-0.18,1.47,1.15,-1.42,1.64,-1.85,-0.05,-2.96,-0.49,-0.59,0.63,-2.11,2.19,0.57,-0.38,-1.23,-3.09,2.29,1.22,-1.99,1.39,-0.31,0.08,-0.47,-0.73],eyes=1.05,lips=dict(up=.4,low=.3,bow=.3),lids=dict(up=4,down=1),fold=dict(deep=1.,over=.2),puff=.8),
}
HIM={}
def corners(h,O):
    """the lower lip runs out into the cheek at its ends, without a ledge under them"""
    from finish import Mouth,faired; from lab import ss; s=Mouth(h,O); y=s.P[:,1]-s.mid; return faired(h,O,s.near*s.low*s.deep*ss(.52,.80,s.u)*ss(1.5,1.2,s.u)*ss(-.8,-3.,y)*ss(-16,-11,y),17.)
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
    def touch(O): O=corners(h,mouth(h,O,**say.get('lips',{}))); O=puff(h,O,say['puff']) if 'puff' in say else O; O=bigger(h,O,say.get('eyes',1)); O=SM.lids(h,O,**say.get('lids',{})); return SM.fold(h,O,**say['fold']) if 'fold' in say else O
    return L.face(V,touch)-h.head0
