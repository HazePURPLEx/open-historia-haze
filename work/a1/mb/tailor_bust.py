"""Where the bust slider may move anything: the chest in front, fading out towards collarbones, arms and ribs."""
import numpy as np
def mask(b):
    V=b.V; q=V[b.body]; o=np.ones(len(V))*9
    for s in(1,-1):
        from mb import private; p=private('her'); c=V[[v for v in p if V[v,1]>1.05 and V[v,0]*s>0]].mean(0); o=np.minimum(o,np.linalg.norm((V-c-np.array([s*.004,.005,-.03]))*[1.,.95,.8],axis=1))
    t=np.clip((.150-o)/.075,0,1); arm=b.W[:,[i for i,n in enumerate(__import__('rest').BONES) if n.startswith(('upperarm','lowerarm','wrist','finger'))]].sum(1); return t*t*(3-2*t)*np.clip(1-arm*2.5,0,1)
