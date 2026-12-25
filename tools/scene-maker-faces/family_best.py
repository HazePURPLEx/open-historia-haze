"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each begins from the Classic head (FACE0), which is the best-looking of the older ones, and goes a little way from it: bigger eyes under a lid that covers the top of the iris, a shorter middle of the face, a finer nose, a jaw that tapers softly to a small chin, a mouth that turns up. python3 family.py best her"""
from lab import FACE0
both=dict(Eyebrows_Ridge_min=.35,Eyes_PosX_min=None,Eyes_InnerPosZ_max=.35,Eyes_InnerPosX_max=.2,Nose_SizeY_min=.05,Nose_TipPosZ_max=.05,Nose_NostrilDiam_min=.25,Nose_BaseSizeX_min=.45,Nose_TipSize_min=.35,Mouth_SizeX_max=None,Mouth_SizeX_min=.12,Mouth_UpperlipSizeZ_max=.1,Mouth_UpperlipVolume_max=.3,Mouth_PosZ_max=.2,Eyes_SizeZ_min=.12,Forehead_SizeZ_min=1.05,Head_SizeX_min=.15)
def of(mix=None,**k):
    o,m=FACE0['her']; m={**m,**both,**k}; return mix or dict(o),{x:v for x,v in m.items() if v is not None}
HER={
 # fine and cool: a longer, slimmer face, high cheekbones, a slim straight nose, long eyes
 'bestFine':(*of(dict(ca=1),Head_SizeX_min=.7,Eyes_TypeAlmond_max=.6,Eyes_OuterPosZ_max=.15,Eyebrows_Ridge_min=.5,Eyelids_MiddlePosZ_min=.42,Cheeks_Zygom_max=.5,Cheeks_ZygomPosZ_max=.75,Jaw_ScaleX_min=.6,Chin_SizeX_min=.45,Mouth_CornersPosZ_max=.5,Nose_BridgeSizeX_min=.55,Nose_BaseSizeX_min=.65,Mouth_SizeX_min=.2),
  dict(cheek=.35,eyes=dict(x=.8,z=.4,size=1.10),nose=dict(line=[(0,1.8),(.5,1.),(.85,.5)],width=[(0,.93),(.5,.88),(.9,.92)],tip=(-.2,.4)),low=(2.4,1.2),face=[(0,-.4),(.35,-1.4),(.7,-1.4),(1.1,-2.0)],brow=(-2.4,-2.0,-2.6))),
 # warm and round: big open eyes, a small soft nose, full cheeks over a small chin, a smile
 'bestWarm':(*of(None,Head_SizeX_min=.5,Eyebrows_Ridge_min=.5,Eyes_TypeAlmond_max=.2,Eyelids_MiddlePosZ_min=.28,Cheeks_InfraVolume_max=.36,Jaw_ScaleX_min=.42,Chin_SizeX_min=.35,Mouth_CornersPosZ_max=1.0,Nose_BaseSizeX_min=.55,Nose_TipSize_min=.45),
  dict(cheek=.75,eyes=dict(x=1.2,z=.4,size=1.17),nose=dict(line=[(0,.8),(.5,-.5),(.85,-.2)],width=[(0,.97),(.5,.93),(.9,.94)],tip=(.5,.1)),low=(-.8,1.0),face=[(0,-.2),(.35,.2),(.75,-.4),(1.1,-1.8)],brow=(-1.6,-1.2,-2.2))),
 # striking: long cat's eyes under strong arched brows, sculpted cheeks, a clear jaw, a full mouth
 'bestDark':(*of(dict(ca=4,la=1),Head_SizeX_min=.6,Eyes_TypeAlmond_max=.85,Eyes_OuterPosZ_max=.75,Eyelids_MiddlePosZ_min=.55,Eyebrows_Angle_max=.2,Cheeks_Zygom_max=.7,Cheeks_ZygomPosZ_max=.7,Jaw_ScaleX_min=.4,Chin_SizeX_min=.38,Nose_BridgeSizeX_min=.4,Mouth_CornersPosZ_max=.5,Mouth_UpperlipSizeZ_max=.3,Mouth_UpperlipVolume_max=.5,Mouth_SizeX_min=.02),
  dict(cheek=.15,eyes=dict(x=1.0,z=.2,size=1.09),nose=dict(line=[(0,2.2),(.4,1.8),(.7,1),(.9,.6)],width=[(0,.95),(.5,.92),(.9,.96)],tip=(-.6,.6)),low=(1.0,1.8),face=[(0,-.2),(.35,-1.3),(.7,-.6),(1.1,-1.8)],corner=(1.0,-.4,.6),brow=(-2.6,-.6,-1.6))),
}
HIM={}
