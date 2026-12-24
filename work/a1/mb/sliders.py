"""What each slider does on the new bodies: MB-Lab's own shapes, mixed so that every end still looks like a real grown-up."""
from rest import *
from paint import ss
def ends_of(b):
    who=b.who; f=who=='her'; k=HEIGHT[who]/((lambda V:V[b.body,1].max()-V[b.body,1].min())(np.load(HERE+f'reg_{who}.npz')['Vm'])); S={}
    names=set(mb_names(who)); 
    def mo(d): 
        for n in d: assert n in names,n
        return sum(w*k*morph(who,n) for n,w in d.items())
    def body(key,a,c): S[key]=(b.moved(mo(a)) if a else None,b.moved(mo(c)) if c else None)
    zero=np.zeros((len(BONES),3))
    MORE=dict(eyeSize=1.4,eyeSpacing=1.6,eyeTilt=1.6,browHeight=1.1,noseLength=1.35,noseWidth=1.45,lips=1.35,mouthWidth=1.6,jaw=1.6,chin=1.35,cheekbones=1.2,faceFullness=1.25)
    def face(key,a,c): S[key]=tuple((mo(d)*MORE.get(key,1.),zero,zero) for d in(a,c))
    def size(s): # taller or smaller all over, the head less than the rest
        V=b.V; h=b.J[BONES.index('head')]; w=b.W[:,BONES.index('head')][:,None]+.5*b.W[:,BONES.index('neck03')][:,None]; D=V*s-w*(V-h)*s*.42; return D,b.J*s,b.JT*s-np.where((np.array(BONES)=='head')[:,None],(b.JT-h)*s*.42,0)
    S['height']=(size(-.10),size(.10))
    MT=lambda q,**w:{**{f'{p}_{q}':x for p,x in dict({'Torso_Mass-Tone':0,'Abdomen_Mass-Tone':0,'Pelvis_GluteusMass-GluteusTone':0,'Legs_UpperlegsMass-UpperlegsTone':0,'Legs_LowerlegsMass-LowerlegsTone':0,'Arms_UpperarmMass-UpperarmTone':0,'Arms_ForearmMass-ForearmTone':0,'Shoulders_Mass-Tone':0,'Neck_Mass-Tone':0},**{PART[a]:x for a,x in w.items()}).items() if x}}
    PART=dict(torso='Torso_Mass-Tone',belly='Abdomen_Mass-Tone',seat='Pelvis_GluteusMass-GluteusTone',thigh='Legs_UpperlegsMass-UpperlegsTone',calf='Legs_LowerlegsMass-LowerlegsTone',arm='Arms_UpperarmMass-UpperarmTone',fore='Arms_ForearmMass-ForearmTone',sho='Shoulders_Mass-Tone',neck='Neck_Mass-Tone')
    body('weight',{**MT('min-min',torso=.55,belly=.5,seat=.45,thigh=.42,calf=.45,arm=.6,fore=.5,sho=.5,neck=.5),'Cheeks_InfraVolume_min':.35},{**MT('max-min',torso=.32,belly=.42,seat=.26,thigh=.36,calf=.30,arm=.42,fore=.40,sho=.35,neck=.32),'Cheeks_Mass-Tone_max-min':.35})
    body('muscle',MT('min-min',torso=.30,belly=.15,seat=.25,thigh=.35,calf=.35,arm=.55,fore=.45,sho=.65,neck=.35),MT('max-max',torso=.55 if f else .62,belly=.40,seat=.30,thigh=.40,calf=.40,arm=.62 if f else .68,fore=.40 if f else .50,sho=.60 if f else .62,neck=.25 if f else .38))
    body('shoulders',{'Shoulders_SizeX_min':.95 if f else .85,'Shoulders_SizeX2_min':.35},{'Shoulders_SizeX_max':.95 if f else 1.15,'Shoulders_SizeX2_max':.40})
    if f:
        from tailor_bust import mask; m=mask(b)
        q=[mo({'Torso_BreastMass-BreastTone-Mass-Tone_'+x:w}) for x,w in(('min-max-min-min',.80),('max-max-min-min',.80))]; S['bust']=tuple((lambda r:(r[0]*m[:,None],zero,zero))(b.moved(d*1.)) for d in q)
    else: body('chest',{'Chest_SizeX_min':.70,'Chest_SizeY_min':.80,'Torso_Dorsi_min':.55},{'Chest_SizeX_max':.65,'Chest_SizeY_max':.75,'Torso_BreastMass-Mass-Tone_max-max-max':1.2,'Torso_Dorsi_max':.9})
    body('arms',{'Arms_UpperarmSize_min':.9,'Arms_ForearmSize_min':.8,'Arms_UpperarmGirth_min':.4},{'Arms_UpperarmSize_max':.55,'Arms_ForearmSize_max':.45,'Arms_UpperarmGirth_max':.35})
    body('waist',{'Waist_Size_min':.95 if f else 1.4},{'Waist_Size_max':1.35 if f else 1.5})
    body('stomach',{'Stomach_Volume_min':.45 if f else .9,'Stomach_LocalFat_min':.5},{'Stomach_Volume_max':.30,'Stomach_LocalFat_max':.34})
    body('abs',None,MT('max-max',belly=.40) if f else MT('max-max',belly=.55))
    body('hips',{'Pelvis_SizeX_min':1.15,'Pelvis_Girth_min':.60},{'Pelvis_SizeX_max':1.45 if f else .8,'Pelvis_Girth_max':.70})
    body('bum',{'Pelvis_GluteusSize_min':1.05,'Pelvis_GluteusMass-GluteusTone_min-min':.20},{'Pelvis_GluteusSize_max':.90 if f else .85,'Pelvis_GluteusMass-GluteusTone_max-max':.55})
    body('thighs',{'Legs_UpperlegSize_min':.70,'Legs_UpperThighGirth_min':.32,'Legs_LowerThighGirth_min':.4},{'Legs_UpperlegSize_max':.75,'Legs_UpperThighGirth_max':.70,'Legs_LowerThighGirth_max':.45})
    body('calves',{'Legs_CalfGirth_min':.85,'Legs_LowerlegSize_min':.25},{'Legs_CalfGirth_max':.75,'Legs_LowerlegSize_max':.30})
    body('legs',{'Legs_UpperlegLength_min':.55,'Legs_LowerlegLength_min':.42},{'Legs_UpperlegLength_max':.24,'Legs_LowerlegLength_max':.20})
    body('neck',{'Neck_Size_min':.75},{'Neck_Size_max':1.0})
    # the face
    face('eyeSize',{'Eyes_Size_min':.45},{'Eyes_Size_max':.42}); face('eyeSpacing',{'Eyes_PosX_min':.55},{'Eyes_PosX_max':.55})
    face('eyeTilt',{'Eyes_OuterPosZ_min':.55,'Eyes_InnerPosZ_max':.30},{'Eyes_OuterPosZ_max':.60,'Eyes_InnerPosZ_min':.30}); face('browHeight',{'Eyebrows_PosZ_min':.85},{'Eyebrows_PosZ_max':.85})
    face('noseLength',{'Nose_BasePosZ_max':.55,'Nose_TipPosZ_max':.30},{'Nose_BasePosZ_min':.60,'Nose_TipPosZ_min':.25}); face('noseWidth',{'Nose_BaseSizeX_min':.55,'Nose_TipSize_min':.30},{'Nose_BaseSizeX_max':.70,'Nose_TipSize_max':.30}); face('noseBridge',{'Nose_Curve_min':.50},{'Nose_Curve_max':.36})
    face('lips',{'Mouth_UpperlipVolume_min':.55,'Mouth_LowerlipVolume_min':.55,'Mouth_UpperlipSizeZ_min':.35,'Mouth_LowerlipSizeZ_min':.35},{'Mouth_UpperlipVolume_max':.50,'Mouth_LowerlipVolume_max':.50,'Mouth_UpperlipSizeZ_max':.30,'Mouth_LowerlipSizeZ_max':.30}); face('mouthWidth',{'Mouth_SizeX_min':.6},{'Mouth_SizeX_max':.6})
    face('jaw',{'Jaw_ScaleX_min':.45,'Chin_SizeX_min':.35},{'Jaw_ScaleX_max':.60,'Chin_SizeX_max':.40}); face('chin',{'Chin_Prominence_min':.55,'Chin_SizeZ_min':.35},{'Chin_Prominence_max':.60,'Chin_SizeZ_max':.45}); face('cheekbones',{'Cheeks_Zygom_min':.60,'Cheeks_ZygomPosZ_min':.2},{'Cheeks_Zygom_max':.60,'Cheeks_ZygomPosZ_max':.3}); face('faceFullness',{'Cheeks_InfraVolume_min':.70,'Cheeks_Mass-Tone_min-min':.30},{'Cheeks_InfraVolume_max':.35,'Cheeks_Mass-Tone_max-min':.45})
    return S
def mb_names(who):
    from mb import _mor; return list(_mor(who,'ca'))
