from mhlib import *
from smooth import sm
DEF={'him':dict(gender='male',muscle=.62,weight=.47,height=.5375,ideal=.8,old=.09),
     'her':dict(gender='female',muscle=.5,weight=.45,height=.5417,ideal=.8,cup=.5,firm=.75,old=.05)}
_C='expression/units/caucasian/'; _E='eyes/*-eye-'
FACE={'her':[(_E+'scale-incr',.58),(_E+'height2-incr',.12),(_E+'corner2-up',.25),(_E+'trans-out',.12),('nose/nose-scale-horiz-decr',.17),('nose/nose-point-width-decr',.25),('nose/nose-volume-decr',.08),('nose/nose-scale-vert-decr',.14),('nose/nose-point-up',.12),('nose/nose-scale-depth-decr',.25),
        ('mouth/mouth-upperlip-height-incr',.38),('mouth/mouth-lowerlip-height-incr',.45),('mouth/mouth-upperlip-volume-incr',.3),('mouth/mouth-lowerlip-volume-incr',.35),('mouth/mouth-cupidsbow-incr',.4),('cheek/*-cheek-bones-incr',.35),('cheek/*-cheek-volume-incr',.10),('chin/chin-bones-decr',.45),('chin/chin-triangle',.3),('chin/chin-height-decr',.12),
        ('head/head-oval',.35),('head/head-scale-horiz-decr',.2),('head/head-scale-vert-decr',.15),('eyebrows/eyebrows-trans-up',.2),(_C+'mouth-corner-puller',.29),('mouth/mouth-angles-up',.2),(_C+'eye-left-opened-up',.04),(_C+'eye-right-opened-up',.04)],
      'him':[(_E+'scale-incr',.40),('nose/nose-scale-vert-decr',.24),('nose/nose-volume-decr',.2),('nose/nose-point-width-decr',.3),('nose/nose-scale-horiz-decr',.12),('chin/chin-bones-incr',.45),('chin/chin-prominent-incr',.35),('cheek/*-cheek-bones-incr',.5),('cheek/*-cheek-volume-decr',.2),
        ('mouth/mouth-lowerlip-height-incr',.4),('mouth/mouth-upperlip-height-incr',.3),('mouth/mouth-lowerlip-volume-incr',.3),(_C+'mouth-corner-puller',.27),('eyebrows/eyebrows-trans-forward',.25),('eyebrows/eyebrows-angle-down',.3),(_C+'eye-left-opened-up',.25),(_C+'eye-right-opened-up',.25),(_E+'corner2-up',.15),('head/head-oval',.1)]}
def extra(who):
    """the two faces: chosen from several tries (faces2.py)"""
    D=np.zeros((NV,3))
    for n,w in FACE[who]:
        for s in(('l','r') if '*' in n else ('',)): D+=w*target(n.replace('*',s))
    return D
def default_body(who):
    if NEW: return np.load(CN+f'body_{who}.npy')
    k=dict(DEF[who]); g=k.pop('gender'); return ground(sm(V0+macro(g,**k)+extra(who)))
