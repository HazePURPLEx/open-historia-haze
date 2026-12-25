"""A small container: gzip of [u32 header length][json header][arrays]. Whole numbers are stored as differences, low bytes then high bytes, which squeezes well."""
import numpy as np, json, gzip, struct
def zz(d): return ((d<<1)^(d>>31)).astype(np.uint32)
def enc(a,mode):
    if mode=='raw': return a.tobytes()
    a=a.astype(np.int32)
    if mode=='tri':   # n,3 index list: difference to previous corner
        f=a.reshape(-1); d=np.diff(f,prepend=0); z=zz(d)
        if z.max()<65536: return z.astype('<u2').tobytes() and b''.join([(z&255).astype(np.uint8).tobytes(),(z>>8).astype(np.uint8).tobytes()])
        return b''.join([((z>>s)&255).astype(np.uint8).tobytes() for s in(0,8,16)])
    # 'd16': n,k -> per column differences
    a=a.reshape(len(a),-1); d=np.diff(a,axis=0,prepend=np.zeros((1,a.shape[1]),np.int32)); z=zz(d).T.reshape(-1); assert z.size==0 or z.max()<65536, z.max()
    return (z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes()
class Pack:
    def __init__(s): s.meta={}; s.list=[]; s.blobs=[]; s.off=0
    def add(s,name,a,mode='raw',scale=None):
        a=np.asarray(a)
        if mode=='q16': # floats -> whole steps of `scale`
            q=np.round(a/scale).astype(np.int32); assert abs(q).max(initial=0)<32700,(name,abs(q).max()); b=enc(q,'d16'); e=dict(n=name,m='d16',s=scale,shape=list(a.shape))
        elif mode=='tri':
            z=zz(np.diff(a.reshape(-1).astype(np.int32),prepend=0)); b=enc(a,'tri'); e=dict(n=name,m='tri',b=2 if z.max()<65536 else 3,shape=list(a.shape))
        elif mode=='d16': b=enc(a,'d16'); e=dict(n=name,m='d16',shape=list(a.shape))
        else: b=a.tobytes(); e=dict(n=name,m='raw',t={'uint8':'u8','int8':'i8','uint16':'u16','float32':'f32'}[str(a.dtype)],shape=list(a.shape))
        while s.off%4: s.blobs.append(b'\0'); s.off+=1
        e['o']=s.off; e['len']=len(b); s.list.append(e); s.blobs.append(b); s.off+=len(b)
    def save(s,path):
        h=json.dumps(dict(meta=s.meta,arrays=s.list),separators=(',',':')).encode(); h+=b' '*((4-(len(h)+4)%4)%4)
        d=gzip.compress(struct.pack('<I',len(h))+h+b''.join(s.blobs),9); open(path,'wb').write(d); return len(d)
