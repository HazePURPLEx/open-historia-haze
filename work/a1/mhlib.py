"""Reads MakeHuman's CC0 data (base mesh, targets, rig, weights) and makes our two adults from it.
Only `young` and `old` macro targets are ever read: never child or baby."""
import numpy as np, json, os, re, functools
MH='/home/claude/maker/src3d/mh/makehuman/data/'
T=MH+'targets/'
CACHE='/home/claude/maker/work/a1/cache/'
NEW=bool(os.environ.get('NEW'))   # the clothes on the new bodies (mb/tobody.py)
CN='/home/claude/maker/work/a1/cache_new/'
BONES=["root","spine05","spine04","spine03","spine02","spine01","neck01","neck02","neck03","head"]
_side=["clavicle","shoulder01","upperarm01","upperarm02","lowerarm01","lowerarm02","wrist"]+[f"finger{f}-{k}" for f in range(1,6) for k in (1,2,3)]+["upperleg01","upperleg02","lowerleg01","lowerleg02","foot","toe"]
BONES+= [b+'.L' for b in _side]+[b+'.R' for b in _side]

def load_base():
    f=CACHE+'base.npz'
    if os.path.exists(f):
        d=np.load(f,allow_pickle=True); return d['V'],d['VT'],d['F'],d['FT'],d['G'],list(d['groups'])
    V=[];VT=[];F=[];FT=[];G=[];groups=[];cur=0
    for l in open(MH+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
        elif p[0]=='g':
            n=p[1]
            if n not in groups: groups.append(n)
            cur=groups.index(n)
        elif p[0]=='f':
            a=[q.split('/') for q in p[1:]]
            i=[int(q[0])-1 for q in a]; t=[int(q[1])-1 for q in a]
            if len(i)==3: i.append(i[0]); t.append(t[0])
            F.append(i);FT.append(t);G.append(cur)
    out=(np.array(V)*0.1,np.array(VT),np.array(F),np.array(FT),np.array(G),groups)
    np.savez(f,V=out[0],VT=out[1],F=out[2],FT=out[3],G=out[4],groups=np.array(groups,dtype=object)); return out
V0,VT,F,FT,G,GROUPS=load_base()
NV=len(V0)
def gfaces(name): return np.where(G==GROUPS.index(name))[0]

@functools.lru_cache(maxsize=None)
def target(name):
    """dense (NV,3) in metres"""
    assert not re.search(r'baby|child|genital|breast-point|bulge',name), name
    f=CACHE+name.replace('/','__')+'.npy'
    if os.path.exists(f): return np.load(f)
    d=np.zeros((NV,3),np.float32)
    for l in open(T+name+'.target'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); d[int(a[0])]=[float(a[1])*.1,float(a[2])*.1,float(a[3])*.1]
    np.save(f,d); return d

def tri(v,lo,mid,hi):
    if v<.5: return {lo:1-2*v, mid:2*v}
    return {mid:2-2*v, hi:2*v-1}
def macro(gender,muscle=.5,weight=.5,height=.5,ideal=.5,cup=.5,firm=.5,old=0.07,race=None):
    """the full MakeHuman mixture for one adult; returns NV,3 delta"""
    race=race or {'caucasian':1.}
    D=np.zeros((NV,3),np.float64)
    ages={'young':1-old,'old':old} if old>0 else {'young':1.}
    M=tri(muscle,'minmuscle','averagemuscle','maxmuscle'); W=tri(weight,'minweight','averageweight','maxweight')
    H={'minheight':max(0,1-2*height),'maxheight':max(0,2*height-1)}
    P={'uncommonproportions':max(0,1-2*ideal),'idealproportions':max(0,2*ideal-1)}
    for a,wa in ages.items():
        for r,wr in race.items(): D+=wa*wr*target(f'macrodetails/{r}-{gender}-{a}')
        for m,wm in M.items():
            for w,ww in W.items():
                k=wa*wm*ww
                if k==0: continue
                D+=k*target(f'macrodetails/universal-{gender}-{a}-{m}-{w}')
                for h,wh in H.items():
                    if wh: D+=k*wh*target(f'macrodetails/height/{gender}-{a}-{m}-{w}-{h}')
                for p,wp in P.items():
                    if wp: D+=k*wp*target(f'macrodetails/proportions/{gender}-{a}-{m}-{w}-{p}')
                if gender=='female':
                    for c,wc in tri(cup,'mincup','averagecup','maxcup').items():
                        for f,wf in tri(firm,'minfirmness','averagefirmness','maxfirmness').items():
                            if wc*wf==0 or (c=='averagecup' and f=='averagefirmness'): continue
                            D+=k*wc*wf*target(f'breast/female-{a}-{m}-{w}-{c}-{f}')
    return D

RIG=json.load(open(MH+'rigs/default.mhskel')); RAWW=json.load(open(MH+'rigs/default_weights.mhw'))['weights']
JOINTS={k:np.array(v) for k,v in RIG['joints'].items()}
def joint(V,name): return V[JOINTS[name]].mean(0)
def bone_ht(V,b):
    s=b[-2:] if b[-2:] in('.L','.R') else ''
    if b.startswith('toe'):
        hs=np.mean([joint(V,f'toe{i}-1{s}____head') for i in range(1,6)],0)
        ts=np.mean([joint(V,f'toe{i}-{2 if i==1 else 3}{s}____tail') for i in range(1,6)],0); return hs,ts
    return joint(V,b+'____head'),joint(V,b+'____tail')
def fold(b):
    """the kept bone that a dropped bone's weights go to"""
    if b in BONES: return b
    if b.startswith('toe'): return 'toe'+b[-2:]
    return fold(RIG['bones'][b]['parent'])
def parent(b):
    if b=='root': return None
    if b.startswith('toe'): return 'foot'+b[-2:]
    p=RIG['bones'][b]['parent']
    while p not in BONES: p=RIG['bones'][p]['parent']
    return p
def weights():
    W=np.zeros((NV,len(BONES)))
    for b,l in RAWW.items():
        if not l: continue
        k=BONES.index(fold(b)); a=np.array(l)
        np.add.at(W[:,k],a[:,0].astype(int),a[:,1])
    s=W.sum(1,keepdims=True); W=np.where(s>0,W/np.maximum(s,1e-9),0)
    return W
def rawweight(b):
    w=np.zeros(NV); a=np.array(RAWW[b]); w[a[:,0].astype(int)]=a[:,1]; return w
BODYV=np.unique(F[gfaces('body')])
def ground(V):
    """feet on the floor, centred"""
    V=V.copy(); V[:,1]-=V[BODYV,1].min(); return V
def stature(V): return V[BODYV,1].max()-V[BODYV,1].min()
