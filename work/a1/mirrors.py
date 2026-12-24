import json
R='/home/claude/maker/work/a1/mirrors/'
M={
'seraphina-gaskell':dict(who='her',name='Seraphina Gaskell',npc='Seraphina Gaskell',
  shape=dict(height=183,muscle=.38,weight=-.22,abs=.85,shoulders=.10,neck=-.35,arms=-.05,waist=-.30,hips=-.02,bum=.15,thighs=-.05,calves=.05,legs=.62,bust=-.18,
             eyeSize=.28,eyeSpacing=.10,eyeTilt=.42,browHeight=.02,browThickness=.30,noseLength=-.05,noseWidth=-.35,noseBridge=.12,lips=.02,mouthWidth=.14,jaw=-.22,chin=.10,cheekbones=.55,faceFullness=-.30),
  look=dict(hair='ponytail',hairColour='platinum',skin='fair',eyes='emerald',makeup=.38,beard=0,wear=dict(under='croptop',top='vest',bottom='trousers',onepiece='none',shoes='boots',glasses='none',earrings='none',necklace='none'),colours=dict(under='charcoal',top='white',bottom='charcoal',shoes='black',onepiece='navy'))),
'valeria-thorne':dict(who='her',name='Valeria Thorne',npc='Valeria Thorne',
  shape=dict(height=173,muscle=-.12,weight=-.40,abs=.1,shoulders=-.12,neck=-.30,arms=-.35,waist=-.42,hips=.05,bum=.0,thighs=-.25,calves=-.15,legs=.25,bust=.05,
             eyeSize=.10,eyeSpacing=-.08,eyeTilt=.62,browHeight=.10,browThickness=-.10,noseLength=.12,noseWidth=-.42,noseBridge=.10,lips=.18,mouthWidth=-.12,jaw=.02,chin=.34,cheekbones=.72,faceFullness=-.40),
  look=dict(hair='straight',hairColour='raven',skin='snow',eyes='crimson',makeup=.85,beard=0,wear=dict(under='bra',top='none',bottom='none',onepiece='evening',shoes='flats',glasses='none',earrings='studs',necklace='none'),colours=dict(under='black',top='black',bottom='black',onepiece='black',shoes='black'))),
'sophie-sterling':dict(who='her',name='Sophie Sterling',npc='Sophie Sterling',
  shape=dict(height=168,muscle=-.05,weight=-.22,abs=.12,shoulders=-.18,neck=-.12,arms=-.22,waist=-.25,hips=.12,bum=.12,thighs=-.08,calves=-.05,legs=.18,bust=.0,
             eyeSize=.42,eyeSpacing=.12,eyeTilt=.05,browHeight=.22,browThickness=.05,noseLength=-.32,noseWidth=-.05,noseBridge=-.35,lips=.42,mouthWidth=.38,jaw=-.12,chin=-.12,cheekbones=.30,faceFullness=.22),
  look=dict(hair='wavy',hairColour='honey',skin='golden',eyes='hazel',makeup=.25,beard=0,wear=dict(under='bra',top='none',bottom='none',onepiece='dress',shoes='flats',glasses='none',earrings='studs',necklace='chain'),colours=dict(under='cream',top='cream',bottom='cream',onepiece='cream',shoes='camel'))),
}
for k,v in M.items(): json.dump(v,open(R+k+'.json','w'),indent=1)
