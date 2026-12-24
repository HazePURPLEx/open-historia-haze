from sheet import *
m=lambda *a,**k:{**{x:y for d in a for x,y in d.items()},**k}
B={'Eyes_Size_max':.30,'Eyes_TypeAlmond_max':.35,'Eyelids_OuterPosZ_max':.25,'Cheeks_Zygom_max':.45,'Cheeks_ZygomPosZ_max':.3,'Jaw_ScaleX_min':.25,'Chin_SizeX_min':.35,'Mouth_UpperlipVolume_max':.45,'Mouth_LowerlipVolume_max':.55,'Mouth_CornersPosZ_max':.35,'Nose_BaseSizeX_min':.35,'Nose_TipSize_min':.4,'Nose_BridgeSizeX_min':.25,'Forehead_SizeZ_min':.5,'Neck_Size_min':.6,'Neck_Length_max':.3}
C=m(B,{'Mouth_UpperlipSizeZ_max':.35,'Mouth_LowerlipSizeZ_max':.35,'Mouth_SizeX_max':.25,'Eyes_SizeZ_max':.25,'Nose_SizeY_min':.25,'Nose_TipPosZ_max':.25,'Face_Triangle_max':.35})
D=m(C,{'Eyes_Size_max':.55,'Face_Ellipsoid_max':.4,'Cheeks_InfraVolume_min':.3,'Nose_Curve_min':.25,'Eyebrows_Ridge_min':.4,'Eyebrows_PosZ_max':.25})
L=[({'ca':1},B),({'ca':3,'la':1},C),({'ca':2,'la':1},D),({'ca':1,'la':1},C),({'ca':2,'as':1,'af':.3},D)]
cv2.imwrite(sys.argv[1],np.concatenate([head('her',shape('her',o,q),'hum_f_cauc_albedo.png',hair='medium',W=330,H=390,samples=32) for o,q in L],1))
