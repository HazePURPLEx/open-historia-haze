"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each begins from the Classic head (FACE0), which is the best-looking of the older ones, and goes a little way from it: bigger eyes under a lid that covers the top of the iris, a shorter middle of the face, a finer nose, a jaw that tapers softly to a small chin, a mouth that turns up. python3 family.py best her"""
from lab import FACE0
both=dict(Eyebrows_Ridge_min=.35,Eyes_PosX_min=None,Eyes_InnerPosZ_max=.35,Eyes_InnerPosX_max=.2,Nose_SizeY_min=.05,Nose_TipPosZ_max=.05,Nose_NostrilDiam_min=.25,Nose_BaseSizeX_min=.45,Nose_TipSize_min=.35,Mouth_SizeX_max=None,Mouth_SizeX_min=.12,Mouth_UpperlipSizeZ_max=.1,Mouth_UpperlipVolume_max=.3,Mouth_PosZ_max=.2,Eyes_SizeZ_min=.12,Forehead_SizeZ_min=1.05,Head_SizeX_min=.15)
def of(mix=None,**k):
    o,m=FACE0['her']; m={**m,**both,**k}; return mix or dict(o),{x:v for x,v in m.items() if v is not None}
HER={
 # fine and cool: high cheekbones, a slim straight nose, long eyes
 'bestFine':(*of(dict(ca=1),Head_SizeX_min=.3,Eyes_TypeAlmond_max=.55,Eyes_OuterPosZ_max=.1,Eyelids_MiddlePosZ_min=.6,Cheeks_Zygom_max=.42,Cheeks_ZygomPosZ_max=.5,Jaw_ScaleX_min=.7,Chin_SizeX_min=.4,Mouth_CornersPosZ_max=.6,Nose_BridgeSizeX_min=.35),
  dict(cheek=.6,eyes=dict(x=1.0,z=.2,size=1.08),nose=dict(line=[(0,1.6),(.5,.8),(.85,.6)],width=[(0,.97),(.5,.95),(.9,1.0)],tip=(-.8,.6)),low=(.4,1.0),face=[(0,-.2),(.35,-.8),(.7,-.4)],brow=(-2.8,-2.2,-2.6))),
 # warm and round: big open eyes, a small soft nose, full cheeks over a small chin
 'bestWarm':(*of(None,Eyes_TypeAlmond_max=.25,Eyelids_MiddlePosZ_min=.5,Cheeks_InfraVolume_max=.32,Jaw_ScaleX_min=.6,Chin_SizeX_min=.4,Mouth_CornersPosZ_max=.8),
  dict(cheek=.7,eyes=dict(x=1.2,z=.2,size=1.12),nose=dict(line=[(0,.6),(.5,-.6),(.85,-.2)],width=[(0,1),(.5,1),(.9,.98)],tip=(0,.2)),low=(-.6,1.0),face=[(0,-.2),(.35,-.2),(.75,.2)],brow=(-2.8,-1.8,-2.4))),
 # striking: long cat's eyes under strong brows, sculpted cheeks, a full mouth
 'bestDark':(*of(dict(ca=4,la=1),Head_SizeX_min=.25,Eyes_TypeAlmond_max=.7,Eyes_OuterPosZ_max=.35,Eyelids_MiddlePosZ_min=.58,Eyebrows_Angle_max=.1,Cheeks_Zygom_max=.68,Cheeks_ZygomPosZ_max=.65,Jaw_ScaleX_min=.6,Chin_SizeX_min=.4,Nose_BridgeSizeX_min=.35,Mouth_CornersPosZ_max=.6,Mouth_UpperlipSizeZ_max=.2),
  dict(cheek=.4,eyes=dict(x=1.0,z=.2,size=1.08),nose=dict(line=[(0,2.2),(.4,1.8),(.7,1),(.9,.6)],width=[(0,.96),(.5,.95),(.9,1.0)],tip=(-.8,.6)),low=(.4,1.2),face=[(0,-.3),(.35,-1.4),(.7,.5)],brow=(-3.1,-2.0,-2.0))),
}
HIM={}
