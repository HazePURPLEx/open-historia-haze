"""Packs a style for the game (people/data.js opens it)."""
import numpy as np, json, gzip, struct
def zz(a): a=a.astype(np.int64); return ((a<<1)^(a>>63)).astype(np.uint32)
def enc(q): d=zz(np.diff(q.reshape(len(q),-1).astype(np.int64),axis=0,prepend=0)).T.reshape(-1); return (d&255).astype(np.uint8).tobytes()+(d>>8).astype(np.uint8).tobytes()
class Pack:
    def __init__(s): s.meta={}; s.list=[]; s.blobs=[]; s.off=0
    def add(s,name,a,mode='raw',scale=None):
        a=np.asarray(a)
        if mode=='q16': q=np.round(a/scale).astype(np.int32); b=enc(q); e=dict(n=name,m='d16',s=scale,shape=list(a.shape))
        elif mode=='d16': b=enc(a); e=dict(n=name,m='d16',shape=list(a.shape))
        elif mode=='tri': z=zz(np.diff(a.reshape(-1).astype(np.int64),prepend=0)); assert z.max()<65536; b=(z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes(); e=dict(n=name,m='tri',b=2,shape=list(a.shape))
        else: b=a.tobytes(); e=dict(n=name,m='raw',t={'uint8':'u8','int8':'i8'}[str(a.dtype)],shape=list(a.shape))
        while s.off%4: s.blobs.append(b'\0'); s.off+=1
        e['o']=s.off; e['len']=len(b); s.list.append(e); s.blobs.append(b); s.off+=len(b)
    def save(s,path):
        h=json.dumps(dict(meta=s.meta,arrays=s.list),separators=(',',':')).encode(); h+=b' '*((4-(len(h)+4)%4)%4); d=gzip.compress(struct.pack('<I',len(h))+h+b''.join(s.blobs),9); open(path,'wb').write(d); return len(d)
