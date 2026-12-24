from faces1 import *
C='expression/units/caucasian/'
hA=[(E+'scale-incr',.6),(E+'height2-incr',.3),(E+'corner2-up',.25),('nose/nose-scale-horiz-decr',.25),('nose/nose-point-width-decr',.35),('nose/nose-volume-decr',.12),('nose/nose-scale-vert-decr',.2),('nose/nose-point-up',.15),('mouth/mouth-upperlip-height-incr',.5),('mouth/mouth-lowerlip-height-incr',.45),('mouth/mouth-upperlip-volume-incr',.3),('mouth/mouth-lowerlip-volume-incr',.35),('cheek/*-cheek-bones-incr',.35),('chin/chin-bones-decr',.45),('head/head-oval',.35),('head/head-scale-horiz-decr',.2),('chin/chin-height-decr',.12),(C+'mouth-corner-puller',.15)]
hB=hA+[('head/head-invertedtriangular',.25),('chin/chin-width-decr',.3),('mouth/mouth-scale-horiz-incr',.15),('head/head-age-decr',0.)]
hC=[(n,w*(.6 if 'nose' in n else 1.)) for n,w in hA]+[('head/head-scale-vert-decr',.15),('chin/chin-triangle',.3),(E+'trans-out',.15),('eyebrows/eyebrows-trans-up',.2)]
hD=hC+[('cheek/*-cheek-volume-incr',.12),('mouth/mouth-cupidsbow-incr',.4),('nose/nose-scale-depth-decr',.3)]
mA=[(E+'scale-incr',.42),('nose/nose-scale-vert-decr',.22),('nose/nose-volume-decr',.2),('nose/nose-point-width-decr',.3),('nose/nose-scale-horiz-decr',.12),('chin/chin-bones-incr',.45),('chin/chin-prominent-incr',.35),('cheek/*-cheek-bones-incr',.5),('cheek/*-cheek-volume-decr',.2),('mouth/mouth-lowerlip-height-incr',.4),('mouth/mouth-upperlip-height-incr',.3),('mouth/mouth-lowerlip-volume-incr',.3),(C+'mouth-corner-puller',.14),('eyebrows/eyebrows-trans-forward',.25),('neck/neck-scale-horiz-incr',.25)]
mB=mA+[('head/head-oval',.25),('head/head-scale-horiz-decr',.12),('nose/nose-hump-decr',.2)]
mC=mA+[('head/head-square',.3),('chin/chin-height-incr',.15),('chin/chin-cleft-incr',.25),(E+'corner2-up',.15)]
mD=mB+[('head/head-scale-vert-incr',.12),('mouth/mouth-scale-horiz-incr',.2),('chin/chin-width-incr',.3),('nose/nose-scale-vert-decr',.35)]
if __name__=='__main__':
    for who,vs,h in(('her',(hA,hB,hC,hD),'medium'),('him',(mA,mB,mC,mD),'short')):
        H=hair_of(who,h); cv2.imwrite(f'out/f-{who}.png',np.concatenate([heads(who,W(t=v),H,yaw=(.18,-.65)) for v in vs],1))
