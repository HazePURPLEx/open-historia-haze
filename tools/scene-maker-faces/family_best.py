"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each is a mix of a face scan's own shapes (scan.py: USC ICT-FaceKit, MIT), found by scan_mix.py
from the proportions of a grown woman's face and what is this one's own; nothing of MB-Lab's heads is in the face, only its points. First python3 scan.py, once; then python3 family.py best her"""
HER={
 # Seraphina, intimidating: a long face, a straight narrow nose, narrow level eyes under low brows, a strong jaw and chin
 'bestFine':dict(mix=[2.32,-0.01,0.11,-2.6,-0.16,-0.44,1.75,1.13,0.93,-0.95,-2.15,-0.73,0.68,2.66,0.37,-0.4,1.4,1.37,-0.82,0.76,-0.75,1.08,-0.26,1.37,-1.38,0.66,-1.01,-1.02,0.38,0.19,-0.02,-2.16,1.11,0.27,-1.6,-1.26,-1.18,-0.21,0.68,-0.45],eyes=1.05,lips=dict(wide=1.2),lids=dict(up=-2),fold=dict(deep=.8,over=.3)),
 # Sophie, a beauty with a secret: softer and shorter, open eyes, a wide mouth with its corners up
 'bestWarm':dict(mix=[2.98,0.49,-0.34,-2.5,0.41,0.45,1.82,0.7,-0.63,-0.75,-1.52,-0.48,1.45,2.21,-0.41,-0.49,1.06,-0.47,-0.63,2.11,-1.15,1.46,-0.51,-0.83,-0.8,0.58,-1.74,0.06,0.05,0.47,-1.81,-0.85,0.59,0.44,-1.36,-0.45,-2.14,-0.08,0.63,1.87],eyes=1.04,lips=dict(wide=.2,up=.3),lids=dict(up=-1),fold=dict(deep=.7,over=.2)),
 # Valeria, commanding: wide high cheekbones over a sharp jaw, long eyes that tilt up, full lips
 'bestDark':dict(mix=[1.94,0.74,-0.84,-4.12,-0.15,0.83,1.22,0.85,-0.4,-0.87,-1.83,-0.64,0.22,1.6,-0.06,-0.04,1.18,1.56,-0.44,1.11,-0.89,0.35,-3.16,-0.23,-1.17,0.59,-2.6,0.55,0.4,-0.09,-0.39,-1.1,0.96,-0.01,-0.55,-0.65,-2.14,-0.05,1.03,-0.22],eyes=1.07,lips=dict(wide=1.2,up=.9,low=.7,bow=.3),lids=dict(up=-1,outer=4),fold=dict(deep=.9,over=.3)),
}
HIM={}
def corners(h,O):
    """the lower lip runs out into the cheek at its ends, without a ledge under them"""
    from finish import Mouth,faired; from lab import ss; s=Mouth(h,O); y=s.P[:,1]-s.mid; return faired(h,O,s.near*s.low*s.deep*ss(.52,.80,s.u)*ss(1.5,1.2,s.u)*ss(-.8,-3.,y)*ss(-16,-11,y),17.)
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
    def touch(O): O=corners(h,mouth(h,O,**say.get('lips',{}))); O=bigger(h,O,say.get('eyes',1)); O=SM.lids(h,O,**say.get('lids',{})); return SM.fold(h,O,**say['fold']) if 'fold' in say else O
    return L.face(V,touch)-h.head0
