"""Last night's hair laid on a new skull, only to judge a face by."""
import sys; sys.path.insert(0,'/home/claude/maker/work/a1'); import numpy as np,gzip,json,struct
from PIL import Image
B='/home/claude/maker/work/a1/build/'
def un(z): return (z>>1)^-(z&1)
def load(p):
    b=gzip.open(p).read(); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o={'meta':h['meta']}; Q=4+n
    for e in h['arrays']:
        a=np.frombuffer(b,np.uint8,e['len'],Q+e['o']); c=int(np.prod(e['shape']))
        if e['m']=='raw': o[e['n']]=np.frombuffer(a.tobytes(),{'u8':np.uint8,'i8':np.int8,'u16':np.uint16,'f32':np.float32}[e['t']]).reshape(e['shape']); continue
        z=a[:c].astype(np.int64)|(a[c:2*c].astype(np.int64)<<8)
        if e['m']=='tri': 
            if e['b']==3: z|=a[2*c:].astype(np.int64)<<16
            o[e['n']]=np.cumsum(un(z)).reshape(e['shape'])
        else: r=e['shape'][0]; v=np.cumsum(un(z).reshape(-1,r),1).T; o[e['n']]=(v*e.get('s',1)).reshape(e['shape'])
    return o
def box(P,eye): # skull: half width above the ears, top, front of the brow, back
    m=(P[:,1]>eye+.03); Q=P[m]; return np.array([np.abs(Q[:,0]).max(),Q[:,1].max(),Q[:,2].max(),Q[:,2].min()])
def fit(who,key,V,eye):
    h=load(B+f'{who}.hair-{key}.bin'); o=load(B+f'{who}.bin'); P=o['pos'][o['headV'][:,0]]; a=box(P[o['headPart']==0],o['meta']['eyes']['left']['at'][1]); b=box(V,eye); X=h['pos'].astype(float).copy(); X[:,0]*=b[0]/a[0]; X[:,2]=(X[:,2]-a[3])*(b[2]-b[3])/(a[2]-a[3])+b[3]; oe=o['meta']['eyes']['left']['at'][1]; X[:,1]=(X[:,1]-oe)*(b[1]-eye)/(a[1]-oe)+eye; c=(X-[0,(b[1]+eye)/2,(b[2]+b[3])/2]); X=X+c/np.linalg.norm(c,axis=1,keepdims=True)*.0015; return X,h['I'].astype(int),h['uv']/32767,h['ha']/255
im=np.asarray(Image.open(B+'hair.webp').convert('L')); S=im.shape[0]//2; A,Gr=im[:S,:S],im[:S,S:]
Image.fromarray(A).save('/tmp/hair_a.png')
def coloured(c): g=(Gr/255.)[...,None]; Image.fromarray(np.clip(np.array(c)*(.45+1.2*g)*255,0,255).astype(np.uint8)).save('/tmp/hair_c.png')
