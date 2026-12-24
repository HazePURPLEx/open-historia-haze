"""MB-Lab's people as shapes in our space (metres, Y up, facing +Z), still in their own stance. Only realistic adults: ca, la, as, af."""
import numpy as np, json, os, functools
R='/home/claude/maker/src3d/dl/MB-Lab/data/'; HERE='/home/claude/maker/work/a1/mb/'
G={'her':'f','him':'m'}
@functools.lru_cache(None)
def raw(who):
    d=np.load(HERE+who+'.npz',allow_pickle=True); return {k:d[k] for k in d.files}
def ours(V): return np.stack([V[...,0],V[...,2],-V[...,1]],-1)
@functools.lru_cache(None)
def base(who,o): return ours(np.array(json.load(open(R+f'vertices/{G[who]}_{o}01_verts.json')),np.float64))
@functools.lru_cache(None)
def _mor(who,o):
    a=dict(json.load(open(R+f"morphs/human_{'female' if who=='her' else 'male'}_morphs.json"))); a.update(json.load(open(R+f'morphs/{G[who]}_{o}01_morphs.json'))); return a
def morph(who,name,o='ca'):
    assert 'Nipple' not in name and 'Aureola' not in name and 'Crotch' not in name, name
    d=np.zeros_like(base(who,'ca')); q=np.array(_mor(who,o)[name]); d[q[:,0].astype(int)]=ours(q[:,1:]); return d
@functools.lru_cache(None)
def _exp(who): return json.load(open(R+f'expressions_morphs/{G[who]}_ca01_exprs.json'))
def face_move(who,**k):
    """movements of the face made for these very heads: face_move('her',mouthSmile_max=.8)"""
    d=np.zeros_like(base(who,'ca'))
    for n,w in k.items(): q=np.array(_exp(who)['Expressions_'+n]); d[q[:,0].astype(int)]+=w*ours(q[:,1:4])
    return d
def shape(who,origins,morphs={}):
    s=sum(origins.values()); V=sum(w/s*base(who,o) for o,w in origins.items())
    for n,w in morphs.items():
        if w: V=V+w*morph(who,n)
    return V
@functools.lru_cache(None)
def joints(who): return json.load(open(R+f"joints/human_{'female' if who=='her' else 'male'}_joints.json"))
def joint(who,V,name): return V[joints(who)[name]].mean(0)
def quads(who): return raw(who)['F']
def tri(F): return np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
