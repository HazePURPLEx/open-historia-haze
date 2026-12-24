from facelook import *
b=lambda n:['eyes/l-'+n,'eyes/r-'+n]
def W(**k):
    o={}
    for n,w in k['t']:
        if '*' in n: o[n.replace('*','l')]=w; o[n.replace('*','r')]=w
        else: o[n]=w
    return o
E='eyes/*-eye-'
her0=[]
her1=[(E+'scale-incr',.55),(E+'height2-incr',.35),('nose/nose-scale-horiz-decr',.45),('nose/nose-point-width-decr',.5),('nose/nose-volume-decr',.35),('nose/nose-point-up',.25),('mouth/mouth-upperlip-height-incr',.45),('mouth/mouth-lowerlip-height-incr',.40),('mouth/mouth-upperlip-volume-incr',.35),('mouth/mouth-lowerlip-volume-incr',.35),('cheek/*-cheek-bones-incr',.5),('chin/chin-bones-decr',.35),('chin/chin-prominent-incr',.10),('expression/units/caucasian/mouth-corner-puller',.13),('head/head-oval',.25)]
her2=her1+[('head/head-invertedtriangular',.30),(E+'corner2-up',.45),('chin/chin-width-decr',.4),('cheek/*-cheek-volume-decr',.2),('nose/nose-scale-vert-decr',.25)]
her3=[(E+'scale-incr',.8),(E+'height2-incr',.3),(E+'corner2-up',.3),('nose/nose-scale-horiz-decr',.6),('nose/nose-point-width-decr',.6),('nose/nose-volume-decr',.6),('nose/nose-scale-vert-decr',.35),('mouth/mouth-scale-horiz-incr',.25),('mouth/mouth-upperlip-height-incr',.6),('mouth/mouth-lowerlip-height-incr',.5),('mouth/mouth-upperlip-volume-incr',.5),('mouth/mouth-lowerlip-volume-incr',.5),('cheek/*-cheek-bones-incr',.7),('chin/chin-bones-decr',.55),('head/head-oval',.5),('chin/chin-height-decr',.25),('expression/units/caucasian/mouth-corner-puller',.17),('forehead/forehead-scale-vert-decr',0.)]
him1=[(E+'scale-incr',.35),('nose/nose-scale-vert-decr',.25),('nose/nose-volume-decr',.3),('nose/nose-point-width-decr',.3),('nose/nose-scale-horiz-decr',.2),('chin/chin-bones-incr',.35),('chin/chin-prominent-incr',.30),('chin/chin-height-incr',.12),('cheek/*-cheek-bones-incr',.55),('cheek/*-cheek-volume-decr',.35),('mouth/mouth-lowerlip-height-incr',.35),('mouth/mouth-upperlip-height-incr',.25),('mouth/mouth-lowerlip-volume-incr',.3),('expression/units/caucasian/mouth-corner-puller',.12),('head/head-square',.15)]
him2=him1+[('head/head-rectangular',.25),('eyebrows/eyebrows-trans-forward',.35),('eyebrows/eyebrows-trans-down',.25),('chin/chin-width-incr',.25),('neck/neck-scale-horiz-incr',.1)]
him3=[(E+'scale-incr',.45),(E+'corner2-up',.2),('nose/nose-scale-vert-decr',.4),('nose/nose-volume-decr',.5),('nose/nose-point-width-decr',.4),('nose/nose-scale-horiz-decr',.3),('chin/chin-bones-incr',.55),('chin/chin-prominent-incr',.45),('cheek/*-cheek-bones-incr',.75),('cheek/*-cheek-volume-decr',.5),('mouth/mouth-lowerlip-height-incr',.45),('mouth/mouth-upperlip-height-incr',.35),('mouth/mouth-lowerlip-volume-incr',.4),('mouth/mouth-scale-horiz-incr',.15),('expression/units/caucasian/mouth-corner-puller',.15),('eyebrows/eyebrows-trans-forward',.3),('head/head-oval',.2)]
if __name__=='__main__':
    for who,vs,h in(('her',(her0,her1,her2,her3),'medium'),('him',([],him1,him2,him3),'short')):
        H=hair_of(who,h); cv2.imwrite(f'out/f-{who}.png',np.concatenate([heads(who,W(t=v),H) for v in vs],1))
