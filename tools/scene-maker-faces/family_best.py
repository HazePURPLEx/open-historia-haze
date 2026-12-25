"""Three heads of their own for the women made for him (page/cast.js); anybody may be given them by hand. Each begins from another of MB-Lab's ready women, so that their bones differ and not only their colours. python3 family.py best her"""
from lab import ptype
def of(o,name,**k): return {**ptype('her',o,name),**k}
HER={
 # cool and hard: a long lean oval, high cheekbones with shade under them, a straight slim nose, narrow direct eyes under low level brows, a strong clean jaw, a mouth that does not smile
 'bestFine':(dict(ca=1),of('ca','northwest_european',Eyes_TypeAlmond_max=.7,Cheeks_Zygom_max=.6,Cheeks_ZygomPosZ_max=.7,Jaw_ScaleX_min=.8,Chin_SizeX_min=.75,Head_SizeX_min=.2,Mouth_UpperlipVolume_max=.4,Mouth_LowerlipVolume_max=.45,Mouth_CornersPosZ_max=.15,Nose_NostrilDiam_min=.4),
  dict(cheek=.2,smooth=10,eyes=dict(x=1.6,z=-.2,size=1.23),nose=dict(line=[(0,1.8),(.5,-.2),(.85,-1.6)],width=[(0,1.0),(.5,.96),(.9,.95)],tip=(1.0,-1.8)),low=(1.0,1.0),face=[(0,-2.0),(.35,-3.0),(.7,-2.2),(1.05,-1.0)],corner=(.6,-1.0,.4),brow=(-1.6,-1.2,-2.0),heights=(3.4,3.6,2.4),hollow=1.4,even=[('between',(0,2,0),(14,12,20),18)],after=dict(lids=dict(up=-2,down=-5,outer=6),fold=dict(deep=1.2,over=.6)))),
 # warm: a round heart, full soft cheeks, big round soft eyes that lie level, a short nose turned up a little, a small round chin, a wide smile with dimples
 'bestWarm':(dict(ca=1),of('ca','alpinid',Cheeks_InfraVolume_max=.15,Eyebrows_Ridge_min=.5,Mouth_CornersPosZ_max=1.2,Jaw_ScaleX_min=.8,Chin_SizeX_min=.6,Nose_TipSize_min=.25,Nose_BaseSizeX_min=.3,Mouth_LowerlipVolume_max=.3,Mouth_UpperlipVolume_max=.15,Nose_NostrilDiam_min=.4),
  dict(cheek=.8,smooth=16,eyes=dict(x=2.2,z=.8,size=1.30),nose=dict(line=[(0,-.4),(.5,-1.4),(.85,-1.0)],width=[(0,1.06),(.5,1.0),(.9,.90)],tip=(1.4,-.6)),low=(-1.0,.8),face=[(0,-2.0),(.35,-.8),(.7,.4),(1.0,-2.2)],brow=(.6,1.0,-.8),heights=(5.0,4.2,5.4),soft=(1.,36),dimple=1.0,even=[('between',(0,2,0),(15,13,20),26),('eye',(0,-26,-4),(24,13,22),30)],after=dict(lids=dict(up=4,down=0,outer=-1),fold=dict(deep=1.0,over=.5)))),
 # aristocratic: wide high cheekbones over a sharp jaw, long heavy-lidded eyes strongly tilted, a longer nose with a faint arch, arched brows, the fullest lips
 'bestDark':(dict(ca=4,la=1),of('ca','mediterranid',Eyes_TypeAlmond_max=.9,Mouth_UpperlipVolume_max=.6,Mouth_LowerlipVolume_max=.6,Cheeks_Zygom_max=.6,Cheeks_ZygomPosZ_max=.5,Jaw_ScaleX_min=.55,Chin_SizeX_min=.7,Nose_BaseSizeX_min=.7,Nose_TipSize_min=.4,Eyes_OuterPosX_max=.6,Nose_NostrilDiam_min=.4),
  dict(cheek=.2,smooth=8,eyes=dict(x=1.5,z=.2,size=1.24),nose=dict(line=[(0,1.0),(.4,-.4),(.85,-3.0)],width=[(0,1.02),(.5,1.0),(.9,.9)],tip=(.8,-2.6)),low=(.8,1.6),face=[(0,-2.2),(.3,-3.4),(.6,-2.0),(1.0,-1.8)],corner=(1.0,-.5,.5),brow=(-2.4,.4,-.4),heights=(1.4,2.0,1.2),hollow=1.2,even=[('between',(0,2,0),(14,12,20),18)],after=dict(lids=dict(up=-7,down=-2,outer=9),deep=.6,fold=dict(deep=1.5,over=.9),nose=dict(hump=.2)))),
}
HIM={}
SOFT=dict(her=(.55,20))   # (family.py, cheeks: evened out this much)
