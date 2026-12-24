"""Each slider's two ends, as movements of every vertex from the default adult."""
from persons import *
T_=target
def both(n): return T_(n.replace('*','l'))+T_(n.replace('*','r'))
def shape_ends(who):
    k=dict(DEF[who]); g=k.pop('gender'); base=macro(g,**k); B0=V0+base+extra(who)
    def mc(**c): q=dict(k); q.update(c); return macro(g,**q)-base
    f=who=='her'
    S={}
    S['height']=(mc(height=k['height']-.1),mc(height=k['height']+.1))
    # small adults have nearly as large a head as tall ones: the head shrinks less than the body does
    hw=weights()[:,BONES.index('head')][:,None]; n3=weights()[:,BONES.index('neck03')][:,None]*.5; jh=bone_ht(B0,'head')[0]; lo,hi=S['height']; S['height']=(lo+(hw+n3)*(B0-jh)*.036,hi-(hw+n3)*(B0-jh)*.012)
    S['weight']=(mc(weight=.12 if f else .10),mc(weight=.86 if f else .88))
    S['muscle']=(mc(muscle=.12 if f else .15),mc(muscle=.95 if f else .98))
    S['shoulders']=(.75*T_('measure/measure-shoulder-dist-decr')+.35*T_('torso/torso-scale-horiz-decr'),.75*T_('measure/measure-shoulder-dist-incr')+.35*T_('torso/torso-scale-horiz-incr'))
    if f: S['bust']=(mc(cup=.12),mc(cup=.93))
    else: S['chest']=(.6*T_('torso/torso-muscle-pectoral-decr')+.3*T_('torso/torso-scale-depth-decr'),.8*T_('torso/torso-muscle-pectoral-incr')+.45*T_('torso/torso-scale-depth-incr')+.4*T_('torso/torso-muscle-dorsi-incr'))
    S['waist']=(.75*T_('measure/measure-waist-circ-decr'),.8*T_('measure/measure-waist-circ-incr'))
    S['stomach']=(.8*T_('stomach/stomach-tone-incr')+.35*T_('stomach/stomach-pregnant-decr'),.75*T_('stomach/stomach-tone-decr')+.42*T_('stomach/stomach-pregnant-incr'))
    S['abs']=(None,(.55*T_('stomach/stomach-tone-incr')+.25*T_('torso/torso-muscle-dorsi-incr')))
    S['hips']=(.6*T_('hip/hip-scale-horiz-decr')+.3*T_('measure/measure-hips-circ-decr'),.6*T_('hip/hip-scale-horiz-incr')+.35*T_('measure/measure-hips-circ-incr'))
    S['bum']=(.8*T_('buttocks/buttocks-volume-decr'),1.15*T_('buttocks/buttocks-volume-incr'))
    S['thighs']=(.6*T_('measure/measure-thigh-circ-decr')+.4*both('armslegs/*-upperleg-fat-decr'),.6*T_('measure/measure-thigh-circ-incr')+.5*both('armslegs/*-upperleg-fat-incr'))
    S['calves']=(.7*T_('measure/measure-calf-circ-decr'),.8*T_('measure/measure-calf-circ-incr'))
    S['legs']=(.45*(T_('armslegs/upperlegs-height-decr')+T_('armslegs/lowerlegs-height-decr')),.45*(T_('armslegs/upperlegs-height-incr')+T_('armslegs/lowerlegs-height-incr')))
    S['arms']=(.6*T_('measure/measure-upperarm-circ-decr')+.5*both('armslegs/*-lowerarm-fat-decr'),.6*T_('measure/measure-upperarm-circ-incr')+.5*both('armslegs/*-lowerarm-fat-incr')+.4*both('armslegs/*-upperarm-shoulder-muscle-incr'))
    S['neck']=(.7*T_('measure/measure-neck-circ-decr'),.8*T_('measure/measure-neck-circ-incr'))
    # the face
    S['eyeSize']=(.7*both('eyes/*-eye-scale-decr'),.7*both('eyes/*-eye-scale-incr'))
    S['eyeSpacing']=(.6*both('eyes/*-eye-trans-in'),.6*both('eyes/*-eye-trans-out'))
    S['eyeTilt']=(.7*both('eyes/*-eye-corner2-down')+.4*both('eyes/*-eye-corner1-up'),.8*both('eyes/*-eye-corner2-up')+.4*both('eyes/*-eye-corner1-down'))
    S['noseLength']=(.7*T_('nose/nose-scale-vert-decr')+.3*T_('nose/nose-point-up'),.7*T_('nose/nose-scale-vert-incr'))
    S['noseWidth']=(.6*T_('nose/nose-scale-horiz-decr')+.4*T_('nose/nose-nostrils-width-decr'),.6*T_('nose/nose-scale-horiz-incr')+.4*T_('nose/nose-nostrils-width-incr'))
    S['noseBridge']=(.6*T_('nose/nose-curve-concave')+.5*T_('nose/nose-greek-decr'),.6*T_('nose/nose-hump-incr')+.5*T_('nose/nose-greek-incr'))
    S['lips']=(.6*(T_('mouth/mouth-upperlip-height-decr')+T_('mouth/mouth-lowerlip-height-decr'))+.4*(T_('mouth/mouth-upperlip-volume-decr')+T_('mouth/mouth-lowerlip-volume-decr')),
               .6*(T_('mouth/mouth-upperlip-height-incr')+T_('mouth/mouth-lowerlip-height-incr'))+.5*(T_('mouth/mouth-upperlip-volume-incr')+T_('mouth/mouth-lowerlip-volume-incr')))
    S['mouthWidth']=(.6*T_('mouth/mouth-scale-horiz-decr'),.7*T_('mouth/mouth-scale-horiz-incr'))
    S['jaw']=(.7*T_('chin/chin-bones-decr')+.4*T_('head/head-invertedtriangular'),.8*T_('chin/chin-bones-incr')+.35*T_('head/head-square'))
    S['chin']=(.6*T_('chin/chin-prominent-decr')+.5*T_('chin/chin-height-decr'),.7*T_('chin/chin-prominent-incr')+.5*T_('chin/chin-height-incr'))
    S['cheekbones']=(.7*both('cheek/*-cheek-bones-decr'),.9*both('cheek/*-cheek-bones-incr'))
    S['faceFullness']=(.6*both('cheek/*-cheek-volume-decr')+.35*T_('head/head-fat-decr'),.5*both('cheek/*-cheek-volume-incr')+.4*T_('head/head-fat-incr'))
    S['browHeight']=(.7*T_('eyebrows/eyebrows-trans-down'),.7*T_('eyebrows/eyebrows-trans-up'))
    return S
if __name__=='__main__':
    for who in('him','her'):
        for k,(a,b) in shape_ends(who).items():
            r=[]
            for d in(a,b):
                n=np.linalg.norm(d,axis=1)[BODYV]; r+=[int((n>2e-5).sum()),round(float(n.max()),4)]
            print(who,k,r)
