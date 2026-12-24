from sheet import *
m=lambda *a:{x:y for d in a for x,y in d.items()}
B={'Jaw_Prominence_max':.35,'Jaw_ScaleX_max':.25,'Jaw_Angle_max':.25,'Chin_Prominence_max':.35,'Chin_SizeX_max':.15,'Cheeks_Zygom_max':.45,'Cheeks_InfraVolume_min':.35,'Eyes_Size_max':.2,'Eyes_TypeAlmond_max':.25,'Nose_BaseSizeX_min':.2,'Nose_TipSize_min':.25,'Mouth_LowerlipVolume_max':.3,'Mouth_CornersPosZ_max':.3,'Eyebrows_Ridge_max':.2,'Eyebrows_Droop_min':.3,'Forehead_SizeZ_min':.35}
C=m(B,{'Face_Parallelepiped_max':.3,'Jaw_ScaleX_max':.4,'Mouth_UpperlipVolume_max':.25,'Mouth_SizeX_max':.2,'Eyes_Size_max':.3})
D=m(B,{'Face_Ellipsoid_max':.25,'Nose_SizeY_min':.3,'Eyebrows_PosZ_min':.2,'Cheeks_ZygomPosZ_max':.3,'Eyes_Size_max':.35,'Mouth_UpperlipVolume_max':.3})
L=[({'ca':1},{}),({'ca':1},B),({'ca':3,'la':1},C),({'ca':2,'la':1},D),({'ca':1,'la':1},C)]
cv2.imwrite(sys.argv[1],np.concatenate([head('him',shape('him',o,q),'hum_m_cauc_albedo.png',hair='short',W=330,H=390,samples=32,col=(.26,.17,.11)) for o,q in L],1))
