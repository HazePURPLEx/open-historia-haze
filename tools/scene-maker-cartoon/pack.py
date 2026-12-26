import numpy as np, json, base64, sys
def b(a): a=np.ascontiguousarray(a); return dict(t={'float32':'f32','uint32':'u32','uint16':'u16','uint8':'u8'}[a.dtype.name],d=base64.b64encode(a.tobytes()).decode())
s=np.load('skin.npz'); z=np.load('head.npz'); o={}
o['skin']=dict(pos=b((s['X']*1e-3).astype(np.float32)),nor=b(s['N'].astype(np.float32)),idx=b(s['T'].astype(np.uint32)),rest=b(s['rest'].astype(np.float32)),mix=b(np.stack([s['lip'],s['lipu'],s['part'],s['fade']],1).astype(np.float32)),lid=b(np.stack([s['lidu'],s['lidl'],s['lidt']],1).astype(np.float32)),**({'ao':b((np.clip(s['ao'],0,1)*255).astype(np.uint8))} if 'ao' in s.files else {}))
o['eyes']=(z['eye']*1e-3).tolist()
import os
E=s['X'][(np.abs(s['rest']-np.array([-68.4,1441.,43.7]))).sum(1).argmin()].astype(float); o['hoops']=[[[(E[0]-2.5)*1e-3,(E[1]-15.5)*1e-3,(E[2]+1.)*1e-3],.0165]]
for n in('hair','lash','brow','top','extra'):
    if os.path.exists(n+'.npz'):
        q=np.load(n+'.npz'); o[n]={k:b(q[k].astype(np.uint32 if k=='idx' else np.float32)) for k in q.files}
open('data.json','w').write(json.dumps(o)); print(os.path.getsize('data.json')//1024,'KB')
