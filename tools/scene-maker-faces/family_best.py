"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each is a mix of a face scan's own shapes (scan.py: USC ICT-FaceKit, MIT), found by scan_mix.py
from the proportions of a grown woman's face and what is this one's own; nothing of MB-Lab's heads is in the face, only its points. First python3 scan.py, once; then python3 family.py best her"""
HER={
 # Seraphina, intimidating: a long face, a straight narrow nose, narrow level eyes under low brows, a strong jaw and chin
 'bestFine':dict(mix=[2.24,0.27,-0.29,-3.21,-0.29,-0.32,1.77,1.08,0.96,-1.02,-2.53,-0.58,0.08,2.47,0.62,-0.18,1.42,1.27,-0.47,0.92,-0.81,1.22,-1.32,0.39,-1.88,0.67,-1.65,-0.82,0.43,-0.57,0.77,-1.81,0.95,0.08,-1.13,-1.55,-1.43,-0.17,0.85,-0.41]),
 # Sophie, a beauty with a secret: softer and shorter, open eyes, a wide mouth with its corners up
 'bestWarm':dict(mix=[2.98,0.49,-0.34,-2.5,0.41,0.45,1.82,0.7,-0.63,-0.75,-1.52,-0.48,1.45,2.21,-0.41,-0.49,1.06,-0.47,-0.63,2.11,-1.15,1.46,-0.51,-0.83,-0.8,0.58,-1.74,0.06,0.05,0.47,-1.81,-0.85,0.59,0.44,-1.36,-0.45,-2.14,-0.08,0.63,1.87]),
 # Valeria, commanding: wide high cheekbones over a sharp jaw, long eyes that tilt up, full lips
 'bestDark':dict(mix=[1.89,0.92,-0.63,-4.59,0.01,1.1,1.48,0.84,-0.4,-1.16,-2.18,-0.87,0.5,1.88,-0.63,-0.03,1.67,1.68,-0.29,1.08,-1.2,0.36,-3.52,-0.03,-1.26,0.78,-3.58,0.62,0.61,-0.05,-0.54,-1.49,1.08,-0.11,-0.84,-1.09,-2.79,0.04,1.17,-0.2]),
}
HIM={}
def corners(h,O):
    """the lower lip runs out into the cheek at its ends, without a ledge under them"""
    from finish import Mouth,faired; from lab import ss; s=Mouth(h,O); y=s.P[:,1]-s.mid; return faired(h,O,s.near*s.low*s.deep*ss(.52,.80,s.u)*ss(1.5,1.2,s.u)*ss(-.8,-3.,y)*ss(-16,-11,y),17.)
def face(h,k,say):
    """-> the change of all our points, from the head as it was modelled"""
    import scan; from finish import mouth; import sculpt_mideast as SM
    if not hasattr(h,'_laid'): h._laid=scan.Laid(h)
    L=h._laid; V=L.scan(dict(enumerate(say['mix'])))
    def touch(O):
        O=corners(h,mouth(h,O,**say.get('lips',{})))
        if 'lids' in say:
            if not hasattr(h,'face_pts'): import numpy as np, lab; h.face_pts=np.unique(h.F); h.lid_edges=lab.lids(h)
            O=SM.lids(h,O,**say['lids'])
        return O
    return L.face(V,touch)-h.head0
