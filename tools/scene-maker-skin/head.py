"""The packed heads of the scene maker, for skin.py: reads {who}.bin, and where the eyes', nose's and mouth's points are (points.json). Needs numpy, scipy, opencv-python and gcc."""
import sys, os, json, gzip, struct, ctypes, subprocess, tempfile; import numpy as np, cv2
HERE=os.path.dirname(os.path.abspath(__file__)); GAME=os.path.abspath(HERE+'/../../public/scene-maker/assets/people')+'/'; PEEK=os.path.join(tempfile.gettempdir(),'scene-maker-skin'); os.makedirs(PEEK,exist_ok=True)
nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def vn(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); return nrm(np.stack([sum(np.bincount(T[:,i],n[:,c],len(V)) for i in range(3)) for c in range(3)],1))
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def unpack(path):
    b=gzip.decompress(open(path,'rb').read()); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o={'meta':h['meta']}; T={'u8':np.uint8,'i8':np.int8,'u16':np.uint16,'f32':np.float32}; un=lambda z:(z>>1)^-(z&1)
    for e in h['arrays']:
        q=b[4+n+e['o']:4+n+e['o']+e['len']]; k=int(np.prod(e['shape']))
        if e['m']=='raw': o[e['n']]=np.frombuffer(q,T[e['t']]).reshape(e['shape']); continue
        a=np.frombuffer(q,np.uint8).astype(np.int64)
        if e['m']=='tri': z=a[:k]|(a[k:2*k]<<8)|(a[2*k:3*k]<<16 if e['b']==3 else 0); o[e['n']]=np.cumsum(un(z)).reshape(-1,3); continue
        z=un(a[:k]|(a[k:2*k]<<8)); w=int(np.prod(e['shape'][1:])) if len(e['shape'])>1 else 1; v=np.cumsum(z.reshape(w,-1),1).T; o[e['n']]=v*e['s'] if e.get('s') else v
    return o
def quads4(path):
    im=cv2.imread(path)[...,2].astype(np.float32)/255; S=im.shape[0]//2; return np.stack([im[:S,:S],im[:S,S:],im[S:,:S],im[S:,S:]],-1)
def rasteriser():
    so=os.path.join(PEEK,'ras.so')
    if not os.path.exists(so): subprocess.check_call(['gcc','-O3','-shared','-fPIC',HERE+'/../scene-maker-faces/ras.c','-o',so,'-lm'])
    return ctypes.CDLL(so)
class Head:
    def __init__(s,who):
        d=s.d=unpack(GAME+f'{who}.bin'); p=json.load(open(HERE+'/points.json'))[who]; s.pos=d['pos']; s.hv=d['headV'].ravel(); s.hi=d['headI']; s.uv=d['headUv']/65535.; s.part=d['headPart']; s.at={k:s.pos[v] for k,v in p['marks'].items()}; s.lids={k:np.array(v) for k,v in p['lids'].items()}
