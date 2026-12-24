from sil import *
B={'her':[{},dict(BODY['her']),
 {**BODY['her'],'Waist_Size_min':.35,'Legs_UpperlegLength_max':.25,'Legs_LowerlegLength_max':.35,'Shoulders_SizeX_min':.10,'Neck_TrapeziousSize_min':.4,'Hands_Size_min':.2,'Feet_Size_min':.25,'Pelvis_SizeX_max':.10,'Abdomen_Mass-Tone_min-max':.35,'Head_Size_min':.15},
 {**BODY['her'],'Waist_Size_min':.6,'Legs_UpperlegLength_max':.40,'Legs_LowerlegLength_max':.5,'Neck_TrapeziousSize_min':.6,'Hands_Size_min':.3,'Feet_Size_min':.35,'Pelvis_SizeX_max':.25,'Abdomen_Mass-Tone_min-max':.5,'Legs_UpperlegsMass-UpperlegsTone_min-max':.3,'Arms_UpperarmMass-UpperarmTone_min-max':.3,'Head_Size_min':.3}],
 'him':[{},{'Shoulders_SizeX_max':.35,'Waist_Size_min':.25,'Chest_SizeX_max':.25,'Torso_Mass-Tone_min-max':.0,'Abdomen_Mass-Tone_min-max':.5,'Neck_Size_max':.10,'Legs_LowerlegLength_max':.25,'Head_Size_min':.10},
 {'Shoulders_SizeX_max':.6,'Waist_Size_min':.45,'Chest_SizeX_max':.4,'Abdomen_Mass-Tone_min-max':.7,'Arms_UpperarmMass-UpperarmTone_max-max':.3,'Shoulders_Mass-Tone_max-max':.3,'Legs_LowerlegLength_max':.35,'Legs_UpperlegLength_max':.2,'Head_Size_min':.25,'Neck_TrapeziousSize_min':.2}]}
o=[]
for w in B:
    r=[]
    for m in B[w]:
        V=shape(w,*FACE[w]); 
        for n,k in m.items():
            if k: V=V+k*morph(w,n)
        V=sized(w,V); body=quads(w); top=V[:,1].max(); hd=V[np.abs(V[:,1]-(top-.20))<.05]; 
        J=joint(w,V,'neck_head'); fr=V[(V[:,2]>V[:,2].mean())&(np.abs(V[:,0])<.01)&(V[:,1]>top-.27)&(V[:,1]<top-.17)]; chin=None
        im=out(w,V); r.append(im); hh=joint(w,V,'head_head'); print(w,'h',round(top-V[:,1].min(),3),'crotch',joint(w,V,'thigh_L_head').round(3),'head joint to top',round(top-hh[1],3))
    o.append(np.hstack(r))
W=max(x.shape[1] for x in o); cv2.imwrite('/tmp/sil.png',np.vstack([np.pad(x,((0,0),(0,W-x.shape[1])),constant_values=245) for x in o]))
