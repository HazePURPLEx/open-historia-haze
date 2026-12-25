"""The two bodies as the game has them (public/scene-maker/assets/people/her.bin, him.bin), for the clothes to be cut and dropped on.
Where the underwear always is there is no skin in the files: the underwear itself stands in for it."""
import gzip, json, os, struct, numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))
PEOPLE=os.path.abspath(HERE+'/../../public/scene-maker/assets/people')+'/'
OUT=os.environ.get('OUT',PEOPLE).rstrip('/')+'/'
CACHE=os.environ.get('CLOTHES_CACHE','/tmp/scene-maker-clothes').rstrip('/')+'/'; os.makedirs(CACHE,exist_ok=True)
NEW=True
def un(z): return (z>>1)^-(z&1)
def load(p):
    """a packed file: its arrays by name, and meta"""
    b=gzip.open(p).read(); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o={'meta':h['meta']}; B=4+n
    for e in h['arrays']:
        a=np.frombuffer(b,np.uint8,e['len'],B+e['o']); c=int(np.prod(e['shape']))
        if e['m']=='raw': o[e['n']]=np.frombuffer(a.tobytes(),{'u8':np.uint8,'i8':np.int8,'u16':np.uint16,'f32':np.float32}[e['t']]).reshape(e['shape']); continue
        z=a[:c].astype(np.int64)|(a[c:2*c].astype(np.int64)<<8)
        if e['m']=='tri':
            if e['b']==3: z|=a[2*c:].astype(np.int64)<<16
            o[e['n']]=np.cumsum(un(z)).reshape(e['shape'])
        else: r=e['shape'][0]; v=np.cumsum(un(z).reshape(-1,r),1).T; o[e['n']]=(v*e.get('s',1)).reshape(e['shape'])
    return o
def outside(g):
    """the outer side of a garment, without the hems turned in behind it: points, triangles"""
    T=g['V'][:,0][g['I']]; hem=np.zeros(len(g['pos']),bool); hem[g['behind'][:,0]]=True; return g['pos'],T[~hem[T].any(1)]
_B={}
class Body:
    def __init__(s,who):
        d=load(PEOPLE+who+'.bin'); s.who=who; s.meta=d['meta']; s.V=d['pos'].astype(float); s.BONES=d['meta']['bones']; J=d['joints']; s.heads,s.tails=J[:,:3].astype(float),J[:,3:].astype(float)
        T=d['bodyV'][:,0][d['bodyI']]; s.bodyT=T; a,b=T[0::2],T[1::2]; q=np.empty((len(a),4),int); q[:,:3]=a
        for i in range(len(a)): r=[x for x in b[i] if x not in a[i]]; q[i,3]=r[0] if r else a[i,2]
        s.Q=q; s.T=np.concatenate([T,d['headV'][:,0][d['headI']]]); W=np.zeros((len(s.V),len(s.BONES)))
        for k in range(4): np.add.at(W,(np.arange(len(s.V)),d['si'][:,k]),d['sw'][:,k]/255.)
        s.W=W; g=load(PEOPLE+f"{who}.{'bra' if who=='her' else 'trunks'}.bin"); s.uV,s.uT=outside(g); s.height=d['meta']['height']/100 if d['meta']['height']>3 else d['meta']['height']
        # the skin and the lowest layer as one outside
        s.allV=np.r_[s.V,s.uV]; s.allT=np.r_[s.T,s.uT+len(s.V)]
        if who=='her':
            m=s.uV[:,1]>1.0; s.bust=[]
            for q in(1,-1): P=s.uV[m&(s.uV[:,0]*q>.02)]; f=P[np.argsort(-P[:,2])[:25]]; s.bust.append(f.mean(0))
            s.bust=np.array(s.bust)
def body(who):
    if who not in _B: _B[who]=Body(who)
    return _B[who]
def bone_ht(who,b): B=body(who); i=B.BONES.index(b); return B.heads[i],B.tails[i]
