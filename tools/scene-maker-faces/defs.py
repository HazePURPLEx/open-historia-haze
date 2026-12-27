"""The later sliders of the face, in MB-Lab's shapes."""
# More sliders, each (small end, large end). A number of its own in front: how far these shapes are pushed.
MORE={
 'eyeHood':({'Eyes_TypeHooded_min':1.2,'Eyelids_MiddlePosZ_max':.6,'Eyelids_Crease_max':.5},{'Eyes_TypeHooded_max':1.6,'Eyelids_MiddlePosZ_min':.5,'Eyebrows_Droop_max':.6}),
 'eyeDepth':('eyes out','eyes in'),
 'browAngle':({'Eyebrows_Angle_min':.75},{'Eyebrows_Angle_max':.62}),
 'noseTip':({'Nose_TipPosZ_min':.35,'Nose_BasePosZ_min':.18,'Nose_TipAngle_min':.25},{'Nose_TipPosZ_max':.4,'Nose_BasePosZ_max':.25,'Nose_TipAngle_max':.3}),
 'nostrils':({'Nose_NostrilDiam_min':.6,'Nose_NostrilSizeX_min':.7,'Nose_WingBump_min':.4},{'Nose_NostrilDiam_max':.65,'Nose_NostrilSizeX_max':.8,'Nose_WingBump_max':.4}),
 'upperLip':({'Mouth_UpperlipVolume_min':.8,'Mouth_UpperlipSizeZ_min':.75},{'Mouth_UpperlipVolume_max':.8,'Mouth_UpperlipSizeZ_max':.8}),
 'lowerLip':({'Mouth_LowerlipVolume_min':.8,'Mouth_LowerlipSizeZ_min':.65},{'Mouth_LowerlipVolume_max':.8,'Mouth_LowerlipSizeZ_max':.75}),
 'mouthCorners':({'Mouth_CornersPosZ_min':.7},{'Mouth_CornersPosZ_max':.95}),
 'chinLength':({'Chin_SizeZ_min':.95},{'Chin_SizeZ_max':.85}),
 'chinPoint':({'Chin_SizeX_max':1.25,'Chin_Cleft_max':.2},{'Chin_SizeX_min':1.35}),
 'jawAngle':({'Jaw_Prominence_min':1.2,'Jaw_Angle2_min':.5},{'Jaw_Prominence_max':1.15,'Jaw_Angle2_max':.55}),
 'cheekHollow':({'Cheeks_InfraVolume_max':1.1,'Cheeks_Mass-Tone_max-max':.2},{'Cheeks_InfraVolume_min':2.6,'Cheeks_Mass-Tone_min-max':.35}),
 'forehead':({'Forehead_SizeZ_min':.7},{'Forehead_SizeZ_max':.45}),
 'ears':({'Ears_SizeX_min':.6,'Ears_SizeZ_min':.7,'Ears_SizeY_min':.5},{'Ears_SizeX_max':.55,'Ears_SizeZ_max':.7,'Ears_SizeY_max':.5}),
}
AGE=({'Cheeks_InfraVolume_max':.10,'Mouth_UpperlipVolume_max':.12,'Mouth_LowerlipVolume_max':.10,'Eyes_BagProminence_min':.3},
     {'Chin_Tone_min':.85,'Cheeks_SideCrease_max':.95,'Mouth_SideCrease_max':.45,'Eyes_BagProminence_max':.85,'Eyes_BagSize_max':.4,'Eyes_TypeHooded_max':.45,'Eyelids_OuterPosZ_min':.35,'Eyes_Size_min':.15,'Eyebrows_PosZ_min':.05,'Eyebrows_Tone_min':.15,
      'Mouth_UpperlipVolume_min':.45,'Mouth_LowerlipVolume_min':.40,'Mouth_UpperlipSizeZ_min':.35,'Mouth_LowerlipSizeZ_min':.25,'Mouth_CornersPosZ_min':.08,'Mouth_PosZ_min':.1,'Cheeks_InfraVolume_min':.35,'Cheeks_CreaseExt_max':.35,'Cheeks_Mass-Tone_max-min':.10,'Jaw_Prominence_max':.10,
      'Ears_SizeZ_max':.25,'Ears_Lobe_max':.4,'Nose_TipSize_max':.2,'Nose_BasePosZ_min':.18,'Nose_BallSizeX_max':.2,'Chin_Prominence_max':.12})
