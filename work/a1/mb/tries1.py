from sheet import *
B={'Eyes_Size_max':.35,'Eyes_TypeAlmond_max':.3,'Cheeks_Zygom_max':.4,'Jaw_ScaleX_min':.3,'Chin_SizeX_min':.3,'Mouth_UpperlipVolume_max':.5,'Mouth_LowerlipVolume_max':.5,'Nose_BaseSizeX_min':.3,'Forehead_SizeZ_min':.4,'Neck_Size_min':.5}
L=[({'ca':1},{}),({'la':1},{}),({'as':1},{}),({'af':1},{}),({'ca':1,'la':1},B),({'ca':2,'la':1,'as':1},B)]
t=time.time(); cv2.imwrite(sys.argv[1],np.concatenate([head('her',shape('her',o,m),'hum_f_cauc_albedo.png') for o,m in L],1)); print(time.time()-t)
