"""rogue_5_make.py top | bottom | shoes | over: cuts the corset from the belt, lines them where our body has no skin, and makes the files"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from make import *; import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
out=os.environ.get('OUT','out/'); os.makedirs(out,exist_ok=True); q=np.load('parts.npz'); im=[pic(f'im{k}.jpg') for k in range(3)]; B=body('her'); at=B.BONES.index; J=lambda b:B.heads[at(b)]; say=sys.argv[1]
def closed(P,T,UV,plane):
    """lids on what was cut open"""
    e=np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]; k=set(map(tuple,e)); nx={a:b for a,b in e if (b,a) not in k}; nT=[];nU=[]; tri_of={}; 
    for t,f in enumerate(T):
        for c in range(3): tri_of.setdefault((f[c],f[(c+1)%3]),(t,c))
    P=list(P); seen=set()
    for s in list(nx):
        if s in seen: continue
        r=[s]; seen.add(s); a=nx[s]
        while a in nx and a!=s and a not in seen: r.append(a); seen.add(a); a=nx[a]
        if len(r)<3: continue
        m=len(P); P.append(np.mean([P[i] for i in r],0)); t,c=tri_of[(r[0],nx[r[0]])]; u=UV[t,c]
        for i in range(len(r)): nT.append((r[(i+1)%len(r)],r[i],m)); nU.append([u,u,u])
    print('lids',len(nT)); return (np.array(P),np.r_[T,nT],np.r_[UV,nU]) if nT else (np.array(P),T,UV)
def split():
    z=np.load('t1.npz'); P,T,UV=z['P'].copy(),z['T'],q['body_UV']; c=P[T].mean(1); yy=P[T][:,:,1]; Y=1.05; near=(abs(c[:,0])<.05)&(c[:,2]<0)&(yy.min(1)<Y)&(yy.max(1)>=Y); t=T[~near]
    g=sp.coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),(len(P),)*2); l=cc(g,False)[1]; hi=l==l[np.argmax(P[:,1])]; up=hi[T].all(1)|(near&(c[:,1]>=Y)&hi[T].any(1)); r=[]
    for m in(up,~up): p,f,_=compact(P,T[m]); r.append(closed(p,f,UV[m],Y))
    return r
hand=[i for i,b in enumerate(B.BONES) if b.startswith('finger')]
def lined(G,keep): v,f,u=lining('her',keep,*G,im); print('lining',len(f)); return np.r_[G[0],v],np.r_[G[1],f+len(G[0])],np.r_[G[2],u]
if say in('top','bottom'):
    A,D=split(); A=lined(A,lambda V:np.where(V[:,1]<1.05,-1,np.where(V[:,2]<.02,np.interp(abs(V[:,0]),[.114,.124],[1.2303,1.2475]),np.interp(V[:,2],[.03,.08],[1.2475,1.264]))-V[:,1])); D=lined(D,lambda V:np.interp(V[:,2],[-.01,.02],[.9738,.9622])-V[:,1])
if say=='top':
    g=np.load('g1.npz'); n=len(A[0]); P=np.r_[A[0],g['P']]; T=np.r_[A[1],g['T']+n]; UV=np.r_[A[2],q['gloves_UV']]
    def bones(V,F_):
        W=np.zeros((len(V),len(B.BONES))); arm=abs(V[:,0])>.26
        for m,slot in((~arm,'top'),(arm,'gloves')):
            v,f,u=compact(V,F_[m[F_].all(1)]); w=follow('her',v,f,slot)
            if slot=='gloves':
                for k in 'LR': i=[x for x in hand if B.BONES[x].endswith(k)]; w[:,at('wrist.'+k)]+=w[:,i].sum(1); w[:,i]=0
            W[u]=w
        return W
    r=make('her','roguetop',P,T,UV,im,'top',20000,8000,out,bones=bones,bare=lambda y:y>1.0,margin=lambda P:np.where(P[:,1]>1.2,.05,.02),meta=dict(fabric='leather',tile=40,detail=.2,sleeveless=1,uneven=1))
if say=='bottom': r=make('her','roguebelt',*D,im,'bottom',15000,6000,out,margin=.03,bare=lambda y:y<1.0,meta=dict(fabric='leather',tile=40,detail=.2,belted=1))
if say=='shoes':
    b=np.load('boots.npz'); hv=float(b['A'])
    def bones(V,F_):
        W=follow('her',V,F_,'shoes'); a=J('foot.L')[1]; k=np.clip((V[:,1]-a+.01)/.06,0,1); k=(k*k*(3-2*k))[:,None]
        for k1,sg in(('L',1),('R',-1)): m=V[:,0]*sg>0; no=[i for i,b_ in enumerate(B.BONES) if b_.endswith('.R' if sg>0 else '.L')]; W[np.ix_(m,no)]=0; W[m]/=np.maximum(W[m].sum(1,keepdims=True),1e-9); f=np.zeros(len(B.BONES)); f[at('foot.'+k1)]=1; W[m]=W[m]*k[m]+f*(1-k[m]); j=at('toe.'+k1); u=soft((V[m][:,2]-float(b['ball'])+.016)/.034)*soft((.05-V[m][:,1])/.03); W[m]*=(1-u)[:,None]; W[np.where(m)[0],j]+=u
        return W
    r=make('her','rogueboots',b['P'],b['T'],q['legs_UV'],im,'shoes',18000,7000,out,bones=bones,margin=.012,heel=hv,hide=lambda V:V[:,1]<.30,meta=dict(fabric='leather',tile=40,detail=.2,heel=round(hv,3),lift=round(float(b['lift']),4),leg=1,bends=1,tie=dict(reach=.02,keep=8,facing=-.2)))
if say=='over':
    c=np.load('c1.npz')
    def bones(V,F_):
        W=follow('her',V,F_,'over'); y=V[:,1]; h=soft((y-1.42)/.13)[:,None]; n=soft((y-1.35)/.10)[:,None]; H=np.zeros(len(B.BONES)); H[at('head')]=1; N=np.zeros(len(B.BONES)); N[at('neck02')]=1; W=W*(1-n)+N*n; return W*(1-h)+H*h
    r=make('her','roguehood',c['P'],c['T'],q['cape_UV'],im,'over',24000,8000,out,bones=bones,margin=.05,keep_in=.04,sink=.0015,meta=dict(fabric='wool',tile=40,detail=.25,sleeveless=1,hood=1))
np.savez('low_'+say+'.npz',**r)
