"""Faces tried out without a browser: MB-Lab's shapes on the packed head, drawn quickly. Used by build.py."""
import sys; sys.path.insert(0,'/home/claude/w/facework')
import numpy as np, json, gzip, struct, ctypes, functools, cv2
import mb
from mb import *
A1='/home/claude/w/src-people/work/a1/'; GAME='/home/claude/w/faces/public/scene-maker/assets/people/'
import importlib.util as iu
_c={}; exec(open(A1+'mb/choice.py').read(),_c); FACE0,BODY0,HEIGHT=_c['FACE'],_c['BODY'],_c['HEIGHT']
_l=ctypes.CDLL('/home/claude/w/facework/ras.so')
nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def vn(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); return nrm(np.stack([sum(np.bincount(T[:,i],n[:,c],len(V)) for i in range(3)) for c in range(3)],1))
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def unpack(path):
    b=gzip.decompress(open(path,'rb').read()); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o={'meta':h['meta']}; T={'u8':np.uint8,'i8':np.int8,'u16':np.uint16,'f32':np.float32}
    un=lambda z:(z>>1)^-(z&1)
    for e in h['arrays']:
        q=b[4+n+e['o']:4+n+e['o']+e['len']]; k=int(np.prod(e['shape']))
        if e['m']=='raw': o[e['n']]=np.frombuffer(q,T[e['t']]).reshape(e['shape']); continue
        a=np.frombuffer(q,np.uint8).astype(np.int64)
        if e['m']=='tri': z=a[:k]|(a[k:2*k]<<8)|(a[2*k:3*k]<<16 if e['b']==3 else 0); o[e['n']]=np.cumsum(un(z)).reshape(-1,3); continue
        z=un(a[:k]|(a[k:2*k]<<8)); w=int(np.prod(e['shape'][1:])) if len(e['shape'])>1 else 1; v=np.cumsum(z.reshape(w,-1),1).T; o[e['n']]=v*e['s'] if e.get('s') else v
    return o
def quads4(path):
    im=cv2.imread(path)[...,2].astype(np.float32)/255; S=im.shape[0]//2; return np.stack([im[:S,:S],im[:S,S:],im[S:,:S],im[S:,S:]],-1)
# what the head is made of, apart from its shape
class Head:
    def __init__(s,who):
        s.who=who; d=s.d=unpack(GAME+f'{who}.bin'); z=np.load(A1+f'mb/out_{who}.npz'); s.allp=z['allp']; base=np.load(A1+f'mb/base_{who}.npz',allow_pickle=True); s.N0=len(base['V']); s.W=base['W']; s.F=base['F']; s.marks={k:int(v) for k,v in base['marks']}; assert len(s.allp)==len(d['pos']),(len(s.allp),len(d['pos']))
        s.skin=s.allp<s.N0; s.g=np.full(s.N0,-1); s.g[s.allp[s.skin]]=np.where(s.skin)[0]
        reg=np.load(A1+f'mb/reg_{who}.npz')['Vm']; b=np.unique(s.F); s.k=HEIGHT[who]/(reg[b,1].max()-reg[b,1].min()); s.Vm=reg
        m=d['meta']; s.bones=m['bones']; hb=[i for i,n in enumerate(s.bones) if n=='head'][0]; nb=s.bones.index('neck03'); s.fade=ss(.55,.98,s.W[:,hb])   # what the head alone moves
        s.pos=d['pos']; s.hv=d['headV'].ravel(); s.hi=d['headI']; s.bv=d['bodyV'].ravel(); s.bi=d['bodyI']; s.lv=d['lashV'].ravel(); s.li=d['lashI']; s.tri=np.r_[s.hv[s.hi],s.bv[s.bi]]
        # which point of the lids each lash hangs on: found from how the sliders that are there move them
        E=[]; 
        for i,e in enumerate(m['ends']):
            if e['k'] in('eyeSize','eyeSpacing','eyeTilt','browHeight','cheekbones','noseLength'):
                D=np.zeros_like(s.pos); q=d[f'm{i}d']; ix=d.get(f'm{i}i'); D[ix.ravel() if ix is not None else slice(None)]=q; E.append(D)
        E=np.concatenate(E,1); lash=np.where(~s.skin)[0]; f=np.unique(s.hv); f=f[s.skin[f]]; from scipy.spatial import cKDTree
        X=np.c_[E*1.,s.pos*3000]; dd,j=cKDTree(E[f]).query(E[lash],k=12); p=np.linalg.norm(s.pos[f[j]]-s.pos[lash][:,None],axis=2)+dd*.01; c=p.argmin(1); s.lashOn=f[j[np.arange(len(lash)),c]]; s.lash=lash; s.lashErr=dd[np.arange(len(lash)),c]
        r=raw(who); mats=[str(x) for x in r['mats']]; ev=np.unique(r['F'][r['M']==mats.index('MBlab_human_eyes')]); s.ev=ev
        s.uv=d['headUv']/65535.; s.part=d['headPart']; s.A=quads4(GAME+f'{who}.face.webp'); s.B=quads4(GAME+f'{who}.face2.webp'); s.crown=m['crown']
        s.raw0=shape(who,*FACE0[who]); s.head0=s.raw0*s.k
        B=mb.base(who,'ca'); from scipy.spatial import cKDTree as KT; q,s.twin=KT(B).query(B*[-1,1,1]); s.even=q<2e-5   # (the head as it was modelled is the same on both sides)
    def level(s,D):
        """no side of a face hangs lower than the other"""
        o=D.copy(); o[s.even]=(D[s.even]+D[s.twin[s.even]]*[-1,1,1])/2; return o
    def of(s,D):
        """a change of MB-Lab's points (metres, all of them) as one of the packed points; the lashes go with their lids"""
        o=np.zeros_like(s.pos); o[s.skin]=(D*s.fade[:,None])[s.allp[s.skin]]; o[s.lash]=o[s.lashOn]; return o
    def eyes(s,D):
        """how far each eyeball moves, and grows"""
        out=[]; X=s.Vm*s.k
        for sg in(1,-1):
            v=s.ev[X[s.ev,0]*sg>0]; a=X[v]; b=a+D[v]; e=lambda q:((q.min(0)+q.max(0))/2,(q.max(0)-q.min(0))[:2].mean()/2); (c0,r0),(c1,r1)=e(a),e(b); out.append([*(c1-c0),r1-r0])
        return np.array(out)
    def mo(s,d,o='ca'): return s.k*sum(w*morph(s.who,n,o) for n,w in d.items())
    def face(s,origins,morphs,mix=1.,keep=1.):
        """another head in place of today's: laid so that the skulls meet, top and back. -> change of all points"""
        V=shape(s.who,origins,morphs)*s.k; P=s.head0; hd=s.fade>.98; e=P[s.ev].mean(0); q=np.where(hd&(P[:,1]>e[1]+.02))[0]   # the skull above the brows
        a,b=V[q],P[q]; ca,cb=a.mean(0),b.mean(0); sc=np.sqrt(((b-cb)**2).sum()/((a-ca)**2).sum()); sc=1+(sc-1)*keep; D=((V-ca)*sc+cb-P)*mix; E=s.level(D); s.uneven=np.abs(E-D)[np.unique(s.F)].max()*1000; return E
def render(h,off,eyes,yaw=0,pitch=2,W=300,H=380,skin='#e6bfa9',hair='#2b1c14',eye='#5f3a1e',bald=False,scale=1420,texture=True,light=None):
    d=h.d; V=h.pos+off; T=h.tri; m=d['meta']; N=vn(V,T); hexc=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)])/255; lin=lambda c:c**2.2
    ey=[np.array(m['eyes'][n]['at'])+eyes[i][:3] for i,n in enumerate(('left','right'))]; er=[m['eyes'][n]['r']+eyes[i][3] for i,n in enumerate(('left','right'))]
    # eyeballs
    th,ph=np.meshgrid(np.linspace(0,np.pi,25),np.linspace(0,2*np.pi,33)); s0=np.stack([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)],-1).reshape(-1,3); r_=np.hypot(s0[:,0],s0[:,1]); s0=s0.copy(); fr=(s0[:,2]>0)&(r_<.5); s0[fr,2]+=.055*(1-(r_[fr]/.5)**2); ij=[(a*25+b,(a+1)*25+b,a*25+b+1,(a+1)*25+b+1) for a in range(32) for b in range(24)]; sf=np.array([[p,q,r] for p,q,r,_ in ij]+[[q,u,r] for _,q,r,u in ij])
    Vs=[V]+[s0*er[i]*.985+ey[i] for i in range(2)]; Ns=[N]+[s0,s0]; n=len(V); nh=len(h.hi)
    F=np.r_[h.hv[h.hi],h.bv[h.bi],h.lv[h.li],sf+n,sf+n+len(s0)]; kind=np.r_[np.zeros(nh),np.ones(len(h.bi)),np.full(len(h.li),2),np.full(len(sf)*2,3)].astype(int); X=np.concatenate(Vs); NN=np.concatenate(Ns)
    c=(ey[0]+ey[1])/2; at=np.array([0,c[1]-.012,c[2]-(.03+.03*np.cos(np.radians(yaw)))]); y,p=np.radians(yaw),np.radians(pitch); f=-np.array([np.sin(y)*np.cos(p),np.sin(p),np.cos(y)*np.cos(p)]); r=nrm(np.cross(f,[0,1,0])); u=np.cross(r,f); eyeP=at-f*.95; q=X-eyeP; z=q@f; kk=W/300*scale*.95; near=np.linalg.norm(X-at,axis=1)<.32; S=np.stack([W/2+q@r*kk/z,H/2-q@u*kk/z,z],1); keep=near[F].all(1); F=F[keep]; kind=kind[keep]; corners=np.where(keep)[0]
    zb=np.full(W*H,1e9); ids=np.full(W*H,-1,np.int32); bw=np.zeros((W*H,3),np.float32); S=np.ascontiguousarray(S); F32=np.ascontiguousarray(F.astype(np.int32)); P=ctypes.c_void_p; _l.ras(S.ctypes.data_as(P),F32.ctypes.data_as(P),len(F32),W,H,zb.ctypes.data_as(P),ids.ctypes.data_as(P),bw.ctypes.data_as(P))
    ok=ids>=0; t=ids[ok]; w=bw[ok]; K=kind[t]; Np=nrm((NN[F[t]]*w[...,None]).sum(1)); Xp=(X[F[t]]*w[...,None]).sum(1); C=np.tile(lin(hexc(skin)),(len(t),1)); gloss=np.full(len(t),.25)
    hk=K==0; cr=h.hi[corners[t[hk]]]; uv=(h.uv[cr]*w[hk][...,None]).sum(1); tx=lambda M:M[np.clip((uv[:,1]*M.shape[0]).astype(int),0,M.shape[0]-1),np.clip((uv[:,0]*M.shape[1]).astype(int),0,M.shape[1]-1)]
    a=tx(h.A)[:, [0,1,2,3]]; b_=tx(h.B); part=(h.part[cr]*w[hk]).sum(1); ch=C[hk]
    if texture:
        ch=ch*(2*a[:,:1]); red=np.clip((a[:,1]-.5)*2,0,1)[:,None]; ch=ch*(1-red*np.array([.0,.30,.27])); lip=a[:,3:4]; ch=ch*(1-lip)+lip*(lin(hexc(skin))*np.array([.76,.43,.44])*.5+np.array([.49,.15,.155])*.5)*2*a[:,:1]
        sc=d['headScalp'][cr].astype(float); sc=(sc*w[hk]).sum(1)/255; hh=a[:,2:3]*np.where((sc[:,None]>.1),.0 if bald else 1.,1.); bd=(d['headBeard'][cr]*w[hk]).sum(1)/255; hh=hh*np.where((bd[:,None]>.5)&(sc[:,None]<.1),.0,1); ch=ch*(1-hh*.85)+lin(hexc(hair))*hh*.85
    ch=np.where((part>.5)[:,None],np.array([.25,.07,.07]),ch); ch=np.where(((part>1.5)&(part<2.5))[:,None],np.array([.7,.66,.6]),ch); C[hk]=ch; ao=np.ones(len(t)); ao[hk]=b_[:,2]
    # map's slopes are left out: this is for shapes
    l=K==2; C[l]=.01; e=K==3
    if e.any():
        i=(F[t[e]][:,0]>=n+len(s0)).astype(int); q=(Xp[e]-np.array(ey)[i])/np.array(er)[i][:,None]; rr=np.hypot(q[:,0],q[:,1]); C[e]=np.where((rr<.23)[:,None],.005,np.where((rr<.5)[:,None],lin(hexc(eye))*1.3,np.array([.62,.58,.55]))); gloss[e]=1.2
    L1,L2,L3=nrm(np.array(light or [-.45,.65,.75])),nrm(np.array([.9,.15,.35])),nrm(np.array([.3,.6,-.9])); Vd=nrm(eyeP-Xp); wr=lambda L,b=.18:np.clip((Np@L+b)/(1+b),0,1)[:,None]
    Hh=nrm(Vd+L1); col=C*(ao[:,None]*np.array([.30,.28,.29])*(.7+.3*Np[:,1:2])+wr(L1)*np.array([1.05,.95,.85])*ao[:,None]**.5+wr(L2)*np.array([.22,.24,.30])+wr(L3)*np.array([.3,.3,.35]))+(np.clip((Np*Hh).sum(1),0,1)**30*.06+np.clip((Np*Hh).sum(1),0,1)**200*.3*(gloss>1))[:,None]
    out=np.zeros((W*H,3),np.float32); out[:]=lin(np.array([.42,.44,.46])); out[ok]=col; return (np.clip(out.reshape(H,W,3),0,1)**(1/2.2)*255).astype(np.uint8)[...,::-1]
def shot(h,off,eyes,yaw=0,W=300,H=380,**k): im=render(h,off,eyes,yaw,W=W*2,H=H*2,**k); return cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA)
def words(im,t): im=im.copy(); cv2.putText(im,t,(6,im.shape[0]-8),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,255),1,cv2.LINE_AA); return im
def ptype(who,o,name):
    """one of MB-Lab's ready people, the face only -> morphs"""
    d=json.load(open(R+f'phenotypes/{G[who]}_{o}01_ptypes/{name}.json'))['structural']; return {f"{k}_{'max' if v>.5 else 'min'}":abs(v-.5)*2 for k,v in d.items() if v!=.5 and f"{k}_{'max' if v>.5 else 'min'}" in mb._mor(who,'ca') and k.split('_')[0] in('Nose','Mouth','Eyes','Eyelids','Eyebrows','Face','Jaw','Chin','Cheeks','Forehead','Head','Ears')}
def sheet(h,items,out,views=(0,38),cols=4,W=220,H=280,**k):
    ims=[]
    for t,D,*x in items:
        kw={**k,**(x[0] if x else {})}; E=h.eyes(D); off=h.of(D); ims.append(words(np.concatenate([shot(h,off,E,y,W,H,**kw) for y in views],1),t))
    while len(ims)%cols: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(out,np.concatenate([np.concatenate(ims[i:i+cols],1) for i in range(0,len(ims),cols)]))
def eyedepth(h,s):
    """the eyes with their lids and sockets deeper in the head, or less deep"""
    P=h.head0; D=np.zeros_like(P)
    for i,sg in enumerate((1,-1)):
        v=h.ev[P[h.ev,0]*sg>0]; c=(P[v].min(0)+P[v].max(0))/2; q=(P-c)*[1/1.25,1,1]; w=ss(.034,.0155,np.hypot(q[:,0],q[:,1]*np.where(q[:,1]>0,1.05,1.0)))*(P[:,2]>c[2]-.03); D[:,2]-=w*s*.0050
    return D
def more(h,key):
    import defs
    if key=='age': a,b=defs.AGE; return h.mo(a),h.mo(b)
    a,b=defs.MORE[key]; return (eyedepth(h,-.8),eyedepth(h,1.)) if key=='eyeDepth' else (h.mo(a),h.mo(b))

def open_loops(F):
    e=np.concatenate([F[:,[i,(i+1)%F.shape[1]]] for i in range(F.shape[1])]); s=set(map(tuple,e.tolist())); nx={a:b for a,b in s if (b,a) not in s and a!=b}; out=[]
    while nx:
        a,b=nx.popitem(); r=[a]
        while b in nx: r.append(b); b=nx.pop(b)
        out.append(np.array(r))
    return out
def lids(h,k=4):
    """the edge of each eye's lids, as paint.py found it: upper points, lower points (packed numbers), left then right"""
    F=h.F; X=h.Vm*h.k; m=h.d['meta']; e=[(lambda q:(q.min(0)+q.max(0))/2)(X[h.ev[X[h.ev,0]*s>0]]) for s in(1,-1)]; lo=[l for l in open_loops(F) if len(l)<30 and min(np.linalg.norm(X[l].mean(0)-x) for x in e)<.03]; vf={}; out={}
    for i,q in enumerate(F):
        for v in q: vf.setdefault(int(v),[]).append(i)
    def nb(v,fs): o=set(); [o.update((int(F[f][(list(F[f]).index(v)+1)%4]),int(F[f][(list(F[f]).index(v)-1)%4]))) for f in fs]; return o
    for l in lo:
        L=set(map(int,l)); r=[]
        for v in map(int,l):
            a=[n for n in nb(v,vf[v]) if n not in L]; p=[v,a[0] if a else v]
            for _ in range(5):
                c=p[-1]; fs=[f for f in vf[c] if p[-2] in F[f]]; o=[n for n in nb(c,vf[c])-nb(c,fs) if n!=p[-2]]; p.append(o[0] if len(o)==1 else c)
            r.append(p[k])
        g=h.g[np.unique(r)]; q=h.pos[g]; s=1 if q[:,0].mean()>0 else -1; xi=q[:,0]*s; a,z=xi.argmin(),xi.argmax(); ln=np.interp(xi,[xi[a],xi[z]],[q[a,1],q[z,1]]); up=q[:,1]>=ln; n='L' if s>0 else 'R'; both=np.isin(np.arange(len(g)),[a,z]); out['lidU'+n]=g[up|both]; out['lidD'+n]=g[~up|both]
    return out
def nostrils(h,shut=.65):
    """points inside the nostrils: near the nose's wings, and closed in on nearly every side"""
    m=h.marks; f=np.unique(h.hv); f=f[h.skin[f]]; tip=h.pos[h.g[m['nose']]]; T=h.hv[h.hi]; T=T[(np.linalg.norm(h.pos[T].mean(1)-tip,axis=1)<.035)]; A,B,C=(h.pos[T[:,i]] for i in range(3)); N=vn(h.pos,h.tri); q=f[np.linalg.norm(h.pos[f]-tip-[0,-.004,-.010],axis=1)<.024]
    g=np.arange(160)+.5; ph=np.arccos(1-2*g/160); th=np.pi*(1+5**.5)*g; R_=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1); out=[]
    for i in q:
        o=h.pos[i]+N[i]*2e-4; d=R_[(R_@N[i])>.1]; e1,e2=B-A,C-A; p=np.cross(d[:,None],e2[None]); det=(p*e1).sum(2); inv=1/np.where(abs(det)<1e-14,1e-14,det); s=o-A; u=(p*s).sum(2)*inv; qv=np.cross(s,e1); v=(d@qv.T)*inv; t=(e2*qv).sum(1)*inv; hit=((u>0)&(v>0)&(u+v<1)&(t>1e-5)&(t<.03)).any(1); out.append(hit.mean())
    o_=np.zeros(len(h.pos)); o_[q]=out; T=h.hv[h.hi]; E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); a=np.zeros(len(h.pos),bool); a[q[np.array(out)>shut]]=1; import scipy.sparse as sp, scipy.sparse.csgraph as cg
    e=E[a[E].all(1)]; n=len(h.pos); c=cg.connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)),directed=False)[1]; big=np.bincount(c[a],minlength=n); a&=big[c]>=8   # (the inside, not a crease beside a wing)
    for _ in range(2):   # and the floor just inside, which faces up and would catch the light
        e=E[a[E].any(1)]; g=np.zeros(n,bool); g[e.ravel()]=1; a|=g&(o_>.36)&(N[:,1]>.25)
    return np.where(a)[0]
def lower(h):
    """how much shorter the space between her collar bones and her jaw is made: metres down, by height"""
    return lambda y:-.019*ss(1.398,1.482,y)
