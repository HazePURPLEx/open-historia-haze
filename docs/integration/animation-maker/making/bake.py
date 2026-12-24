# Two dressed people, from MakeHuman's free (CC0) body, clothes and hair: what is under the clothes is left out altogether.
import json, numpy as np, base64, re, os, sys, io
from PIL import Image
R='/tmp/mb/mh/makehuman/makehuman/data/'; A='/tmp/mb/mh/a3/base/'; N='/tmp/mb/mh/npm/x/package/public/data/proxies/'
def obj(path):
    V,T,F,FT,G=[],[],[],[],[]; g=''
    for l in open(path,errors='ignore'):
        s=l.split()
        if not s: continue
        if s[0]=='v': V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': T.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f':
            p=[q.split('/') for q in s[1:]]; F.append([int(q[0])-1 for q in p]); FT.append([int(q[1])-1 if len(q)>1 and q[1] else 0 for q in p]); G.append(g)
    return np.array(V),np.array(T),F,FT,G
V0,T0,F0,FT0,G0=obj(R+'3dobjs/base.obj')
def target(V,name,w):
    if w==0: return
    for l in open(R+'targets/'+(name if '/' in name else 'macrodetails/'+name)+'.target'):
        s=l.split()
        if len(s)==4 and s[0][0]!='#': V[int(s[0])]+=w*np.array([float(x) for x in s[1:]])
sk=json.load(open(R+'rigs/default.mhskel')); W=json.load(open(R+'rigs/default_weights.mhw'))['weights']
KEEP=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head']
for s in 'LR':
    KEEP+=[f'{n}.{s}' for n in ['clavicle','shoulder01','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist']+[f'finger{i}-{j}' for i in range(1,6) for j in (1,2,3)]+['upperleg01','upperleg02','lowerleg01','lowerleg02','foot','toe']]
KEEP+=['tail1','tail2']
IDX={n:i for i,n in enumerate(KEEP)}; par={k:v['parent'] for k,v in sk['bones'].items()}
def home(n):
    while n and n not in IDX:
        if n.startswith('toe'): return IDX['toe.'+n[-1]]
        n=par[n]
    return IDX[n or 'root']
NV=len(V0); WB=np.zeros((NV,len(KEEP)))
for b,l in W.items():
    h=home(b)
    for v,w in l: WB[int(v),h]+=w
def clo(path):
    rows=[];scale={};dele=set();mode=''
    for l in open(path,errors='ignore'):
        s=l.split()
        if not s or s[0][0]=='#': continue
        if s[0] in('x_scale','y_scale','z_scale'): scale['xyz'.index(s[0][0])]=(int(s[1]),int(s[2]),float(s[3]));continue
        if s[0]=='verts': mode='v';continue
        if s[0]=='delete_verts': mode='d';continue
        if re.match(r'^[a-z_]',s[0]):
            if s[0]=='weights': mode=''
            continue
        if mode=='v':
            if len(s)==1: rows.append(([int(s[0])]*3,[1,0,0],[0,0,0]))
            else: rows.append(([int(x) for x in s[:3]],[float(x) for x in s[3:6]],[float(x) for x in s[6:9]] if len(s)>=9 else [0,0,0]))
        elif mode=='d':
            i=0
            while i<len(s):
                if i+2<len(s) and s[i+1]=='-': dele|=set(range(int(s[i]),int(s[i+2])+1)); i+=3
                else: dele.add(int(s[i])); i+=1
    return rows,scale,dele
def fit(V,path,o):
    rows,scale,dele=clo(path); X,T,F,FT,_=obj(o); S=np.ones(3)
    for k,(a,b,d) in scale.items(): S[k]=abs(V[a][k]-V[b][k])/d
    I=np.array([r[0] for r in rows]);w=np.array([r[1] for r in rows]);d=np.array([r[2] for r in rows])
    P=(V[I]*w[:,:,None]).sum(1)+d*S; wb=(WB[I]*np.clip(w,0,None)[:,:,None]).sum(1); wb/=np.maximum(wb.sum(1,keepdims=True),1e-9)
    assert len(P)==len(X),(len(P),len(X)); return P,T,F,FT,wb,dele
def tris(F): 
    for i,f in enumerate(F):
        for k in range(1,len(f)-1): yield i,(0,k,k+1)
SKIN=[0]; LAST=[None]
def mesh(P,T,F,FT,wb,hair):
    key={};vi=[];ix=[]
    for i,t in tris(F):
        for c in t:
            k=(F[i][c],FT[i][c] if hair else 0)
            if k not in key: key[k]=len(vi);vi.append(k)
            ix.append(key[k])
    vi=np.array(vi);ix=np.array(ix).reshape(-1,3);n=np.zeros_like(P);tr=np.array([[F[i][c] for c in t] for i,t in tris(F)])
    fn=np.cross(P[tr[:,1]]-P[tr[:,0]],P[tr[:,2]]-P[tr[:,0]])
    for c in range(3): np.add.at(n,tr[:,c],fn)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    LAST[0]=vi[:,0]; return P[vi[:,0]],n[vi[:,0]],(T[vi[:,1]] if hair else np.full((len(vi),2),float(SKIN[0]))),wb[vi[:,0]],ix
def pieces(n,F,P):
    p=list(range(n))
    def f(x):
        while p[x]!=x: p[x]=p[p[x]];x=p[x]
        return x
    for q in F:
        for v in q[1:]: p[f(v)]=f(q[0])
    r=np.array([f(i) for i in range(n)]); box={k:(P[r==k][:,1].min(),P[r==k][:,1].max()) for k in np.unique(r)}
    return [box[r[f[0]]] for f in F]
ramp=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
seat=lambda P:1-.85*ramp(abs(P[:,0]),.75,.25)*ramp(P[:,1],-1.4,-.6)*ramp(P[:,1],1.7,1.0)
def trousers(P): return .08*seat(P)+.30*ramp(P[:,1],-2.2,-7.2)+.06*ramp(P[:,1],2,-2)
def top(P,hem=.24): arm=ramp(abs(P[:,0]),2.0,2.6); return .07+(1-arm)*hem*ramp(P[:,1],2.4,.6)+arm*.04*ramp(abs(P[:,0]),3,4.6)
def person(sex,macro,shapes,clothes,hair,tall,tail=False,hem=-2.6,sleeve=2.5,cuff=4.9):
    V=V0.copy()
    for n,w in macro: target(V,n,w)
    J={}
    for g in set(G0):
        if g.startswith('joint-'):
            ids=sorted({v for f,gg in zip(F0,G0) if gg==g for v in f}); J[g]=V[ids].mean(0)
    def jn(n,end):
        q=sk['joints'][sk['bones'][n][end]]; return V[q].mean(0)
    parts=[]; fits=[]
    def garment(name,c,want,loose,cut=None,drop=0,thighs=True):
        P,T,F,FT,wb,d=fit(V,A+f'clothes/{c}/{c}.mhclo',A+f'clothes/{c}/{c}.obj')
        if want: F=[f for f,k in zip(F,pieces(len(P),F,P)) if want(*k)]
        if cut is not None:
            # (Cut off straight at the hem: what would hang below it is drawn up to it.)
            F=[f for f in F if max(P[v][1] for v in f)>cut]; P=P.copy(); P[:,1]=np.maximum(P[:,1],cut)
        if not thighs:
            for leg in ['upperleg01','upperleg02']:
                for q in 'LR': wb[:,IDX['root']]+=wb[:,IDX[f'{leg}.{q}']]; wb[:,IDX[f'{leg}.{q}']]=0
        else:
            # (The seat goes with the hips, not with the small of the back.)
            k=ramp(P[:,1],1.4,.5)
            for b in ['spine05','spine04']: wb[:,IDX['root']]+=wb[:,IDX[b]]*k; wb[:,IDX[b]]*=1-k
        # (Worn loose, as clothes are: a little away from the body, and more so at the hems.)
        n=np.zeros_like(P); tr=np.array([[F[i][k] for k in t] for i,t in tris(F)]); fn=np.cross(P[tr[:,1]]-P[tr[:,0]],P[tr[:,2]]-P[tr[:,0]])
        for q in range(3): np.add.at(n,tr[:,q],fn)
        n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); P=P+n*loose(P)[:,None]
        if drop: P[:,1]-=drop*ramp(P[:,1],2.2,.8)*(1-ramp(abs(P[:,0]),2.0,2.6))*(P[:,1]>-.5)
        SKIN[0]=.5 if name=='skirt' else 0; parts.append((mesh(P,T,F,FT,wb,False),name)); SKIN[0]=0; fits.append((LAST[0],lambda U,c=c:fit(U,A+f'clothes/{c}/{c}.mhclo',A+f'clothes/{c}/{c}.obj')[0])); return d
    hidden=set()
    for g in clothes:
        d=garment(**g)
        if g['name']=='tee': hidden=d
    # What shows of the body itself: head and neck, hands, and only what a T-shirt and shorts leave bare. The rest isn't here at all.
    Y=V[:,1]; X=abs(V[:,0]); bits={'head':[],'hands':[],'arms':[],'knees':[],'shins':[],'feet':[]}
    for i,g in enumerate(G0):
        if g!='body': continue
        y=min(Y[v] for v in F0[i]); x=max(X[v] for v in F0[i]); top_=max(Y[v] for v in F0[i])
        if x>cuff: bits['hands'].append(i)
        elif x>sleeve: bits['arms'].append(i)
        elif top_<-6.3: bits['feet'].append(i)
        elif top_<-2.95: bits['shins'].append(i)
        elif top_<hem+.12: bits['knees'].append(i)
        elif y>4.0 and not any(v in hidden for v in F0[i]): bits['head'].append(i)
    SKIN[0]=1
    for name,ids in bits.items(): parts.append((mesh(V,T0,[F0[i] for i in ids],[FT0[i] for i in ids],WB,False),name)); fits.append((LAST[0],lambda U:U)); print(sex,name,len(ids),'faces')
    SKIN[0]=0
    jt={n:jn(n if n in sk['bones'] else ('toe2-1.'+n[-1] if n.startswith('toe') else 'head'),'head') for n in KEEP}
    if tail: jt['tail1']=np.array(tail[0]);jt['tail2']=np.array(tail[1])
    sm=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
    # Every hairstyle, one under the other in one picture. What hangs loose swings; the rest goes with the head.
    for k,(name,h,loose) in enumerate(hair):
        P,T,F,FT,wb,_=fit(V,A+f'hair/{h}/{h}.mhclo',A+f'hair/{h}/{h}.obj'); wb[:]=0; far=np.zeros(len(P)); low=far
        if loose=='tail': far=sm((-.40-P[:,2])/.14)*sm((6.95-P[:,1])/.45); low=sm((6.1-P[:,1])/1.0)
        elif loose: far=sm((6.1-P[:,1])/1.5)*loose; low=sm((5.2-P[:,1])/1.4)
        wb[:,IDX['tail2']]=far*low; wb[:,IDX['tail1']]=far*(1-low); wb[:,IDX['head']]=1-far
        T=np.stack([T[:,0]%1.0000001,(len(hair)-1-k+np.clip(T[:,1],.001,.999))/len(hair)],1)
        parts.append((mesh(P,T,F,FT,wb,True),'hair:'+name)); fits.append((LAST[0],lambda U,h=h:fit(U,A+f'hair/{h}/{h}.mhclo',A+f'hair/{h}/{h}.obj')[0]))
    lo=min(p[0][0][:,1].min() for p in parts if p[1]=='feet'); hi=V[[v for f,g in zip(F0,G0) if g=='body' for v in f]][:,1].max(); s=tall/(hi-lo)
    fix=lambda X:(X-np.array([0,lo,0]))*s
    joints=[fix(jt[n]).tolist() for n in KEEP]
    ends={n:fix(jn(m,'tail')).tolist() for n,m in [('head','head'),('toe.L','toe2-3.L'),('toe.R','toe2-3.R'),('wristEnd.L','finger3-1.L'),('wristEnd.R','finger3-1.R')]}
    face=np.array([v for f,g in zip(F0,G0) if g=='body' for v in f]); h=jt['head']; fr=V[face][(V[face][:,1]>h[1])&(abs(V[face][:,0])<.05)]; nose=fr[fr[:,2].argmax()]; ends['nose']=fix(nose).tolist()
    ends['mouth']=fix(J['joint-mouth'] if 'joint-mouth' in J else jn('jaw','tail')).tolist()
    out={'P':[],'N':[],'U':[],'B':[],'W':[],'I':[]};off=0;ranges={}
    for (p,n,u,w,ix),name in parts:
        ranges[name]=[sum(len(x) for x in out['I']),ix.size]
        o=np.argsort(-w,axis=1)[:,:4]; ww=np.take_along_axis(w,o,1); ww/=np.maximum(ww.sum(1,keepdims=True),1e-9)
        out['P'].append(fix(p));out['N'].append(n);out['U'].append(u);out['B'].append(o);out['W'].append(ww);out['I'].append((ix+off).ravel()); off+=len(p)
    # Bodies: how every point moves for more or less of each thing. What a bone itself moves by is taken out and kept beside it, so that a limb
    # still turns about its own joint.
    NEXT={'root':None,'spine05':'spine04','spine04':'spine03','spine03':'spine02','spine02':'spine01','spine01':'neck01','neck01':'neck02','neck02':'neck03','neck03':'head'}
    for q in 'LR':
        ch=['clavicle','shoulder01','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist']; NEXT.update({f'{x}.{q}':f'{y}.{q}' for x,y in zip(ch,ch[1:])}); ch=['upperleg01','upperleg02','lowerleg01','lowerleg02','foot','toe']; NEXT.update({f'{x}.{q}':f'{y}.{q}' for x,y in zip(ch,ch[1:])})
        for i in range(1,6): NEXT.update({f'finger{i}-1.{q}':f'finger{i}-2.{q}',f'finger{i}-2.{q}':f'finger{i}-3.{q}'})
    def joints_of(U): return np.array([(U[sk['joints'][sk['bones'][n if n in sk['bones'] else 'toe2-1.'+n[-1]]['head']]].mean(0) if not n.startswith('tail') else U[sk['joints'][sk['bones']['head']['head']]].mean(0)) for n in KEEP])
    J0=joints_of(V); real=np.array([jt[n] for n in KEEP]); morphs={}; girth={}
    P0=[f(V) for _,f in fits]; WALL=[p[0][3] for p in parts]; N0=[p[0][1] for p in parts]; PF=[p[0][0] for p in parts]
    def measure(U):
        X=np.array(sorted({v for f,g in zip(F0,G0) if g=='body' for v in f})); r=[]
        for y,h in ((J0[0][1],.5),(J0[IDX['spine03']][1],.45),(J0[IDX['spine01']][1]-.35,.5)):
            m=X[(abs(V[X,1]-y)<h)&(abs(V[X,0])<1.95)]; c=J0[IDX['spine03']][2]; r.append([U[m,2].max()-c,c-U[m,2].min(),abs(U[m,0]).max()])
        return np.array(r)
    g0=measure(V)
    for name,make in shapes:
        U=make(V); Jm=joints_of(U); dJ=Jm-J0; ds=[]
        for (vi,f),p0,w,pf in zip(fits,P0,WALL,PF):
            d=(f(U)-p0)[vi]; 
            for b in np.nonzero(w.max(0)>0)[0]:
                e=NEXT.get(KEEP[b]); a=real[b]; k=np.zeros(len(pf)); end=dJ[b]
                if e: ax=real[IDX[e]]-a; k=np.clip(((pf-a)@ax)/(ax@ax),0,1); end=dJ[IDX[e]]
                d=d-w[:,b:b+1]*(dJ[b]*(1-k)[:,None]+end*k[:,None])
            ds.append(d*s)
        D=np.concatenate(ds); big=max(abs(D).max(),1e-6); morphs[name]={'big':round(float(big),5),'D':base64.b64encode(np.round(D/big*127).astype('i1').tobytes()).decode(),'J':np.round(dJ*s,4).tolist()}
        g=(measure(U)-g0)*s; leg=np.concatenate(WALL)[:,IDX['upperleg02.L']]>.8; n=np.concatenate(N0); arm=np.concatenate(WALL)[:,IDX['upperarm02.L']]>.6; morphs[name]['girth']=np.round(g,4).tolist(); morphs[name]['leg']=round(float((D[leg]*n[leg]).sum(1).mean()),4); morphs[name]['arm']=round(float((D[arm]*n[arm]).sum(1).mean()),4)
        print(sex,name,'most',round(float(big),3),'girth front/back/wide hips,waist,chest',morphs[name]['girth'],'leg',morphs[name]['leg'],'arm',morphs[name]['arm'])
    C={k:np.concatenate(v) for k,v in out.items()}
    print(sex,'verts',len(C['P']),'tris',len(C['I'])//3,'height',tall,'box',C['P'].min(0).round(2),C['P'].max(0).round(2))
    q=np.round(C['P']*8000).astype('<i2'); nn=np.round(C['N']*127).astype('i1'); uv=np.round(np.clip(C['U'],0,1)*65535).astype('<u2'); w8=np.round(C['W']*255).astype('u1'); w8[:,0]+=(255-w8.sum(1,dtype=int)).astype('u1')
    I=C['I'].astype('<u2'); assert C['I'].max()<65536
    b64=lambda a:base64.b64encode(a.tobytes()).decode()
    return {'morphs':morphs,'joints':joints,'ends':ends,'n':len(q),'parts':ranges,'P':b64(q),'N':b64(nn),'U':b64(uv),'B':b64(C['B'].astype('u1')),'W':b64(w8),'I':b64(I)}
def alpha(list_):
    out=Image.new('L',(512,512*len(list_)))
    for k,(_,h,_2) in enumerate(list_):
        d=next(N+f'hair/{x}/textures' for x in (h,h.capitalize()) if os.path.isdir(N+f'hair/{x}/textures')); f=[x for x in os.listdir(d) if 'diffuse' in x.lower()] or os.listdir(d); out.paste(Image.open(d+'/'+f[0]).convert('RGBA').split()[3],(0,512*k))
    b=io.BytesIO(); out.save(b,'WEBP',quality=60); return base64.b64encode(b.getvalue()).decode()
HAIR={'him':[('short','short02',0),('swept','short03',0),('messy','short01',0),('afro','afro01',0)],'her':[('ponytail','ponytail01','tail'),('long','long01',.8),('bob','bob01',.25),('braid','braid01',0),('pixie','short04',0)]}
M=lambda s,m1,m2:[(f'caucasian-{s}-young',1),(f'universal-{s}-young-averagemuscle-averageweight',m1),(f'universal-{s}-young-maxmuscle-averageweight',m2)]
T=lambda name,c,want,loose,**k:dict(name=name,c=c,want=want,loose=loose,**k)
def swap(sex,m1,m2,w,much=1,also=()):
    def f(V):
        U=V.copy()
        for a,k in (('averagemuscle',m1),('maxmuscle',m2)): target(U,f'universal-{sex}-young-{a}-averageweight',-k*much); target(U,f'universal-{sex}-young-{a}-{w}weight',k*much)
        for n,k in also: target(U,n,k)
        return U
    return f
def plus(name,k=1):
    def f(V): U=V.copy(); target(U,name,k); return U
    return f
CUP='breast/female-young-averagemuscle-averageweight-%scup-averagefirmness'
him=person('male',M('male',.45,.55),[('fat',swap('male',.45,.55,'max',3.0,[('stomach/stomach-tone-decr',1),('stomach/stomach-pregnant-incr',.10),('hip/hip-scale-depth-incr',.6)])),('thin',swap('male',.45,.55,'min',2.6)),('bum',plus('buttocks/buttocks-volume-incr',2.2)),('flat',plus('buttocks/buttocks-volume-decr',1.2))],[T('jacket','male_casualsuit05',lambda a,b:b>=3,top,thighs=False),T('shirt','male_casualsuit03',lambda a,b:b>=3,lambda P:top(P,.16),thighs=False,drop=.3),T('tee','male_casualsuit04',lambda a,b:b>=3,lambda P:top(P,.16),thighs=False,drop=.6),
  T('jeans','male_casualsuit05',lambda a,b:b<3,trousers),T('shorts','male_casualsuit05',lambda a,b:b<3,lambda P:.10*seat(P)+.22*ramp(P[:,1],0,-2.6),cut=-2.6),T('shoes','shoes01',None,lambda P:P[:,0]*0+.03)],HAIR['him'],1.80,hem=-2.6,sleeve=2.45,cuff=4.9)
her=person('female',M('female',.7,.3),[('fat',swap('female',.7,.3,'max',4.4,[('stomach/stomach-tone-decr',.6),('hip/hip-scale-horiz-incr',.6),('hip/hip-scale-depth-incr',.6)])),('thin',swap('female',.7,.3,'min',2.2)),('bust',plus(CUP%'max',1.35)),('small',plus(CUP%'min')),('bum',plus('buttocks/buttocks-volume-incr',2.2)),('flat',plus('buttocks/buttocks-volume-decr',1.2))],[T('shirt','female_elegantsuit01',lambda a,b:b>3,lambda P:top(P,.10),thighs=False,drop=.75),T('tee','female_casualsuit01',lambda a,b:b>3,lambda P:top(P,.10),thighs=False,drop=.5),
  T('jeans','female_casualsuit01',lambda a,b:b<2,trousers),T('shorts','female_casualsuit01',lambda a,b:b<2,lambda P:.09*seat(P)+.20*ramp(P[:,1],0,-2.8),cut=-2.8),T('skirt','female_elegantsuit01',lambda a,b:b<2,lambda P:.10+.55*ramp(P[:,1],-.3,-3)),T('shoes','shoes03',None,lambda P:P[:,0]*0+.03)],HAIR['her'],1.67,tail=eval(sys.argv[1]),hem=-2.8,sleeve=2.35,cuff=4.15)
him['hair']=alpha(HAIR['him']); her['hair']=alpha(HAIR['her'])
js='// Two dressed people, from MakeHuman (CC0). Made by bake.py: joints, and the outline of what they wear; there is nothing under the clothes.\nexport const BONES = '+json.dumps(KEEP)+';\nexport const HIM = '+json.dumps(him)+';\nexport const HER = '+json.dumps(her)+';\n'
os.makedirs('/home/claude/candlelight2/js',exist_ok=True); open('/home/claude/candlelight2/js/people.js','w').write(js); print(len(js)//1024,'KB')
for who,d in(('him',him),('her',her)):
    for n in ['root','spine05','spine01','neck01','head','upperarm01.L','lowerarm01.L','wrist.L','upperleg01.L','lowerleg01.L','foot.L','toe.L']: print(who,n,np.round(d['joints'][IDX[n]],3))
    print(d['ends'])
if os.environ.get('LOOK'):
    V=V0.copy()
    for n,w in M('female',.7,.3): target(V,n,w)
    P=fit(V,A+'hair/ponytail01/ponytail01.mhclo',A+'hair/ponytail01/ponytail01.obj')[0]
    for y in np.arange(4.3,8,.25):
        m=(P[:,1]>=y)&(P[:,1]<y+.25)
        if m.any(): print(round(y,2),m.sum(),'z',P[m,2].min().round(2),P[m,2].max().round(2),'x',P[m,0].min().round(2),P[m,0].max().round(2), 'back median',np.round(np.percentile(P[m,2],10),2))
