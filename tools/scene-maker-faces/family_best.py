"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each is a mix of a face scan's own shapes (scan.py: USC ICT-FaceKit, MIT), found by scan_mix.py
from the proportions of a grown woman's face and what is this one's own; nothing of MB-Lab's heads is in the face, only its points. First python3 scan.py, once; then python3 family.py best her"""
HER={
 # Seraphina, intimidating: a long face, a straight narrow nose, narrow level eyes under low brows, a strong jaw and chin
 'bestFine':dict(mix=[2.12,0.05,-0.21,-2.69,-0.25,-0.54,1.17,1.02,1.57,-0.89,-2.94,-0.11,-0.56,2.37,0.74,0.3,0.65,1.59,-0.35,0.71,-0.96,0.85,-0.76,0.98,-1.8,0.77,-1.48,-0.55,0.26,-0.76,0.54,-1.2,0.99,0.28,-0.84,-1.42,-0.63,-0.28,1,-0.92]),
 # Sophie, a beauty with a secret: softer and shorter, open eyes, a wide mouth with its corners up
 'bestWarm':dict(mix=[2.55,0.15,-0.33,-2.02,0.43,0.22,1.15,0.27,-0.27,-0.77,-1.64,-0.18,0.74,2.21,-0.61,-0.21,0.51,-0.22,-0.34,1.99,-1.6,0.8,0,-0.61,-0.65,0.81,-1.61,0.41,-0.1,0.07,-2.5,-0.09,0.41,0.78,-1.53,-0.22,-1.5,-0.22,0.82,1.49]),
 # Valeria, commanding: wide high cheekbones over a sharp jaw, long eyes that tilt up, full lips
 'bestDark':dict(mix=[1.41,0.64,-0.71,-4.48,0.12,1.25,0.76,0.5,-0.05,-1.08,-2.67,-0.48,-0.04,1.54,-0.89,0.59,1.07,2.1,-0.03,0.71,-1.38,-0.23,-3.56,0.76,-1.08,0.93,-3.98,1.31,0.57,-0.06,-1,-0.93,1.23,-0.09,-0.39,-1.03,-2.4,0.02,1.45,-0.8]),
}
HIM={}
def face(h,k,say):
    """-> the change of all our points, from the head as it was modelled"""
    import scan; from finish import mouth; import sculpt_mideast as SM
    if not hasattr(h,'_laid'): h._laid=scan.Laid(h)
    L=h._laid; V=L.scan(dict(enumerate(say['mix'])))
    def touch(O):
        if 'lips' in say: O=mouth(h,O,**say['lips'])
        if 'lids' in say:
            if not hasattr(h,'face_pts'): import numpy as np, lab; h.face_pts=np.unique(h.F); h.lid_edges=lab.lids(h)
            O=SM.lids(h,O,**say['lids'])
        return O
    return L.face(V,touch)-h.head0
