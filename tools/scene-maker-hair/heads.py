"""Takes the heads out of the game as it is now (dump.mjs first) for the hair to grow on: metres, the head bone at the origin."""
import numpy as np, json
for w in('her','him'):
    j=json.load(open(f'{w}.json')); h=np.array(j['h']); P=np.fromfile(f'{w}.pos','<f4').reshape(-1,3)-h; N=np.fromfile(f'{w}.rest','<f4').reshape(-1,3); T=np.fromfile(f'{w}.tri','<u4').reshape(-1,3)
    T=T[(P[T][:,:,1]>-.42).all(1)&(np.abs(P[T][:,:,0])<.30).all(1)]; u=np.unique(T); m=np.zeros(len(P),int); m[u]=np.arange(len(u)); L={k:np.array(v['at'])-h for k,v in j['land'].items()}
    N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); o0={k:np.array(v) for k,v in json.load(open('marks.json'))[w].items()}; o0.update(V=P[u],N=N[u],F=m[T],eyes=np.array([np.array(j['eyes'][k]['at'])-h for k in('left','right')]),h=h,earOutL=L['earL'],earLowL=L['lobeL'],chin=L['chin'],nose=L['nose'],crown=L['crown'],forehead=L['forehead']); np.savez(f'head-{w}.npz',**{k:v for k,v in o0.items()})
