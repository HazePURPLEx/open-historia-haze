"""Lays last night's body (whose bones, weights, movements of the face we know) onto the new one, so that everything can be carried over by place. python3 register.py her"""
import sys; sys.path[:0]=['/home/claude/maker/work/a1/mb','/home/claude/maker/work/a1']
from mb import *; import persons as MH, mhlib as ML; from choice import *
import scipy.sparse as sp, scipy.sparse.linalg as sla; from scipy.spatial import cKDTree
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def vn(V,T): n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); o=np.zeros_like(V); [np.add.at(o,T[:,i],n) for i in range(3)]; return nrm(o)
def skin_faces(who):
    r=raw(who); m=[str(x) for x in r['mats']]; k=np.isin(r['M'],[m.index('MBLab_skin3'),m.index('MBLab_nails'),m.index('MBlab_generic')]); return r['F'][k],np.where(k)[0]
def open_loops(F):
    e=np.concatenate([F[:,[i,(i+1)%F.shape[1]]] for i in range(F.shape[1])]); s=set(map(tuple,e.tolist())); nx={a:b for a,b in s if (b,a) not in s and a!=b}; out=[]
    while nx:
        a,b=nx.popitem(); r=[a]
        while b in nx: r.append(b); b=nx.pop(b)
        out.append(np.array(r))
    return out
def dense(V,T,step=.0025):
    N=vn(V,T); a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]]; L=np.max([np.linalg.norm(b-a,axis=1),np.linalg.norm(c-a,axis=1),np.linalg.norm(c-b,axis=1)],0); k=np.clip(np.ceil(L/step).astype(int),1,16); P=[];Q=[];I=[];B=[]
    for n in np.unique(k):
        m=np.where(k==n)[0]; i,j=np.meshgrid(np.arange(n+1),np.arange(n+1)); o=i+j<=n; u,v=i[o]/n,j[o]/n; w=np.stack([1-u-v,u,v],1); P.append(np.einsum('kc,mcd->mkd',w,V[T[m]]).reshape(-1,3)); Q.append(np.einsum('kc,mcd->mkd',w,N[T[m]]).reshape(-1,3)); I.append(np.repeat(m,len(w))); B.append(np.tile(w,(len(m),1)))
    return np.concatenate(P),nrm(np.concatenate(Q)),np.concatenate(I),np.concatenate(B)
# ---------- places of the face, found the same way on both ----------
def midline(V,F,zmin):
    """the outline of the face from the forehead down, in the middle"""
    v=np.unique(F); m=v[(np.abs(V[v,0])<2e-3)]; return m
def face_marks(V,F,eyes,lip):
    """name -> vertex. lip: vertices of the red of the lips"""
    Nn=vn(V,tri(F)); lip=lip[(V[lip,2]>V[lip,2].max()-.034)&(Nn[lip,2]>.12)]; top=V[np.unique(F),1].max(); ey=np.mean([e[1] for e in eyes]); v=np.unique(F); mid=v[(np.abs(V[v,0])<2.5e-3)&(V[v,2]>eyes[0][2]-.004)&(V[v,1]>ey-.13)]; o={}
    P=V[mid]; nz=mid[(P[:,1]<ey-.015)&(P[:,1]>ey-.055)]; tip=nz[V[nz,2].argmax()]; o['nose']=tip
    lm=np.array([i for i in lip if abs(V[i,0])<2.5e-3]); ly=V[lip,1]; st=V[lm]; cy=(ly.min()+ly.max())/2; 
    up=lm[V[lm,1]>cy]; lo=lm[V[lm,1]<=cy]; o['lipU']=up[V[up,2].argmax()]; o['lipL']=lo[V[lo,2].argmax()]; o['lipTop']=up[V[up,1].argmax()]; o['lipBot']=lo[V[lo,1].argmin()]
    q=mid[(V[mid,1]<V[tip,1]-.003)&(V[mid,1]>V[o['lipTop'],1]+.001)&(V[mid,2]>V[o['lipTop'],2]-.02)&(Nn[mid,2]>.2)]; o['sub']=q[V[q,2].argmin()] if len(q) else o['lipTop']
    q=mid[(V[mid,1]<V[o['lipBot'],1]-.004)&(Nn[mid,2]>-.2)]; o['chin']=q[(V[q,2]*.87-V[q,1]*.5).argmax()]; q=mid[(V[mid,1]<V[o['lipBot'],1]-.001)&(V[mid,1]>V[o['chin'],1]+.004)&(Nn[mid,2]>.1)]; A,B=V[o['lipBot']],V[o['chin']]; t=(V[q,1]-A[1])/(B[1]-A[1]); o['sulcus']=q[(V[q,2]-(A[2]+(B[2]-A[2])*t)).argmin()]; q=mid[(V[mid,1]>ey-.012)&(V[mid,1]<ey+.02)]; o['nasion']=q[V[q,2].argmin()]
    for s,n in((1,'L'),(-1,'R')):
        o['corner'+n]=lip[(V[lip,0]*s).argmax()]; t=V[tip]; m=v[(V[v,0]*s>.008)&(V[v,0]*s<.022)&(np.abs(V[v,1]-t[1]+.004)<.008)&(V[v,2]>t[2]-.030)]; o['wing'+n]=m[(Nn[m,0]*s-np.abs(V[m,1]-t[1]+.004)*20).argmax()]
        e=v[(np.abs(V[v,1]-ey+.012)<.055)&(V[v,2]<eyes[0][2]-.055)&(V[v,2]>eyes[0][2]-.14)]; x=(V[e,0]*s); e=e[x>x.max()-.014]; o['earOut'+n]=e[(V[e,0]*s).argmax()]; o['earLow'+n]=e[V[e,1].argmin()]
    return o
def lid_marks(V,loop,s,n=16):
    """points all round the edge of the lids, from the outer corner over the top"""
    P=V[loop]; 
    c=P.mean(0); a=np.arctan2(P[:,1]-c[1],(P[:,0]-c[0])*s); out=loop[(P[:,0]*s).argmax()]; inn=loop[(P[:,0]*s).argmin()]; i=list(loop).index(out); L=np.roll(loop,-i)
    if V[L[len(L)//4],1]<c[1]: L=np.r_[L[:1],L[1:][::-1]]
    j=list(L).index(inn); r=[]
    for seg in(L[:j+1],np.r_[L[j:],L[:1]]):
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(V[seg],axis=0),axis=1))]; r.append(np.stack([np.interp(np.linspace(0,d[-1],n//2,endpoint=False),d,V[seg][:,k]) for k in range(3)],1))
    return np.concatenate(r),L
import json,gzip
def mh_lips():
    import cv2; im=cv2.imread('/home/claude/maker/src3d/mpfb2/src/mpfb/data/textures/mpfb_lips.jpg')[...,0]; H=im.shape[0]; f=ML.gfaces('body'); u=ML.VT[ML.FT[f]]; x=np.clip((u[...,0]*H).astype(int),0,H-1); y=np.clip(((1-u[...,1])*H).astype(int),0,H-1); return np.unique(ML.F[f][im[y,x]>128])
def mb_lips(who):
    import cv2; r=raw(who); im=cv2.imread(R+f"textures/human_{'female' if who=='her' else 'male'}_lipmap.png",cv2.IMREAD_UNCHANGED); im=im[...,0] if im.ndim==3 else im; H=im.shape[0]; F,k=skin_faces(who); U=r['U'][k]; u=np.clip((U[...,0]*H).astype(int),0,H-1); v=np.clip(((1-U[...,1])*H).astype(int),0,H-1); return np.unique(F[(im[v,u]>im.max()*.5)])
def mb_eyes(who,V):
    r=raw(who); m=[str(x) for x in r['mats']]; v=np.unique(r['F'][r['M']==m.index('MBlab_human_eyes')]); o=[]
    for s in(1,-1): q=V[v][V[v,0]*s>0]; o.append((q.min(0)+q.max(0))/2)
    return o
MAP={}
for s in 'LR':
    MAP.update({f'clavicle.{s}':f'clavicle_{s}_head',f'upperarm01.{s}':f'upperarm_{s}_head',f'lowerarm01.{s}':f'lowerarm_{s}_head',f'wrist.{s}':f'hand_{s}_head',f'upperleg01.{s}':f'thigh_{s}_head',f'lowerleg01.{s}':f'calf_{s}_head',f'foot.{s}':f'foot_{s}_head',f'toe.{s}':f'toes_{s}_head'})
    for i,n in enumerate(('thumb','index','middle','ring','pinky')):
        for k in(1,2,3): MAP[f'finger{i+1}-{k}.{s}']=f'{n}0{k}_{s}_head'
def frame(a,b,h): x=nrm(b-a); z=nrm(np.cross(x,h)); return np.stack([x,np.cross(z,x),z],1)
def align(who,Vm,Vh,W):
    """last night's body bent and stretched, bone by bone, into the new one's stance"""
    JH={b:ML.bone_ht(Vh,b) for b in ML.BONES}; J=lambda n:joint(who,Vm,n); k=(Vm[:,1].max()-Vm[:,1].min())/ML.stature(Vh); X=np.zeros_like(Vh); BI=ML.BONES
    seg={}; up=np.array([0,0,1.])
    def put(names,a,b,ha,hb,A,B): seg.update({n:(a,b,ha,hb,A,B) for n in names})
    for s in 'LR':
        kn=lambda f,i:JH[f'finger{f}-{i}.{s}'][0]; mk=lambda n,i:J(f'{n}0{i}_{s}_head'); pH=np.cross(kn(2,1)-JH['wrist.'+s][0],kn(5,1)-JH['wrist.'+s][0]); pM=np.cross(mk('index',1)-J(f'hand_{s}_head'),mk('pinky',1)-J(f'hand_{s}_head')); el=lambda a,b,c:np.cross(b-a,c-b)
        ah=[JH[n+s][0] for n in('upperarm01.','lowerarm01.','wrist.')]; am=[J(f'{n}_{s}_head') for n in('upperarm','lowerarm','hand')]
        eH=np.array([0,1.,0]) ; eM=np.array([0,1.,0])
        put([f'upperarm01.{s}',f'upperarm02.{s}'],ah[0],ah[1],eH,eM,am[0],am[1]); put([f'lowerarm01.{s}'],ah[1],ah[2],eH,eM,am[1],am[2]); put([f'lowerarm02.{s}'],ah[1],ah[2],pH*(1 if 1 else -1),pM,am[1],am[2]); put([f'wrist.{s}'],ah[2],kn(3,1),pH,pM,am[2],mk('middle',1))
        for i,n in enumerate(('thumb','index','middle','ring','pinky')):
            for q in(1,2,3): a=JH[f'finger{i+1}-{q}.{s}']; put([f'finger{i+1}-{q}.{s}'],a[0],a[1],pH,pM,mk(n,q),J(f'{n}0{q}_{s}_tail'))
        lh=[JH[n+s][0] for n in('upperleg01.','lowerleg01.','foot.')]; lm=[J(f'{n}_{s}_head') for n in('thigh','calf','foot')]; put([f'upperleg01.{s}',f'upperleg02.{s}'],lh[0],lh[1],up,up,lm[0],lm[1]); put([f'lowerleg01.{s}',f'lowerleg02.{s}'],lh[1],lh[2],up,up,lm[1],lm[2]); fh=JH['toe.'+s]; put([f'foot.{s}'],lh[2],fh[0],np.array([0,1.,0]),np.array([0,1.,0]),lm[2],J(f'toes_{s}_head')); put([f'toe.{s}'],fh[0],fh[1],np.array([0,1.,0]),np.array([0,1.,0]),J(f'toes_{s}_head'),J(f'toes_{s}_tail')); put([f'clavicle.{s}',f'shoulder01.{s}'],JH['clavicle.'+s][0],ah[0],np.array([0,1.,0]),np.array([0,1.,0]),J(f'clavicle_{s}_head'),am[0])
    hy=(lh[0][1]); put(['root','spine05','spine04','spine03'],np.array([0,hy,0]),np.array([0,ah[0][1],0]),up,up,np.array([0,lm[0][1],J('pelvis_head')[2]-JH['root'][0][2]*0-.0]),np.array([0,am[0][1],J('spine02_tail')[2]])); seg.update({n:seg['root'] for n in('spine02','spine01')})
    put(['neck01','neck02','neck03'],JH['neck01'][0],JH['head'][0],up,up,J('neck_head'),J('head_head')); put(['head'],JH['head'][0],JH['head'][0]+[0,.1,0],up,up,J('head_head'),J('head_head')+[0,.1,0])
    for i,b in enumerate(BI):
        w=W[:,i:i+1]
        if w.max()==0: continue
        a,c,ha,hb,A,B=seg[b]; f0,f1=frame(a,c,ha),frame(A,B,hb); L=np.linalg.norm(B-A)/np.linalg.norm(c-a); S=np.diag([L,(L+k)/2 if not b.startswith('head') else k,(L+k)/2 if not b.startswith('head') else k]); M=f1@S@f0.T; X+=w*((Vh-a)@M.T+A)
    return X
def lap(n,F):
    e=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0); e=e[e[:,0]!=e[:,1]]; A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); return sp.identity(n)-sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def fit(who):
    Vm=shape(who,*FACE[who]); 
    for n,w in BODY[who].items(): Vm=Vm+w*morph(who,n)
    F,_=skin_faces(who); T=tri(F); Vh=MH.default_body(who); W=ML.weights(); BF=ML.F[ML.gfaces('body')]; bt=tri(BF); bt=bt[bt[:,0]!=bt[:,2]]; X=align(who,Vm,Vh,W); X0=X.copy()
    # marks
    eM=mb_eyes(who,Vm); eH=[ (lambda v:(X[v].min(0)+X[v].max(0))/2)(np.unique(ML.F[ML.gfaces(g)])) for g in('helper-l-eye','helper-r-eye')]; mM=face_marks(Vm,F,eM,mb_lips(who)); mH=face_marks(X,BF,eH,mh_lips()); idx=[];tgt=[]
    for k in mM: idx.append(mH[k]); tgt.append(Vm[mM[k]])
    print({k:(Vm[mM[k]].round(3).tolist(),X[mH[k]].round(3).tolist()) for k in mM if k[-1]!='R'})
    lo=[l for l in open_loops(F) if len(l)<30 and min(np.linalg.norm(Vm[l].mean(0)-e) for e in eM)<.03]; body=np.unique(BF); tb=cKDTree(X[body])
    for s,g in((1,'l'),(-1,'r')):
        L=[l for l in lo if Vm[l,0].mean()*s>0][0]; P,ordr=lid_marks(Vm,L,s); e=eH[0 if s>0 else 1]
        ups=[]
        for q in('2','1'):
            v=np.unique(np.concatenate([ML.F[ML.gfaces(n)].ravel() for n in ML.GROUPS if n==f'helper-{g}-eyelashes-{q}'])); d=np.linalg.norm(X[v]-e,axis=1); r=v[d<np.quantile(d,.34)]; r=r[np.argsort(-X[r,0]*s)]; ups.append(X[r])
        for t in range(8):
            for line,pt in((ups[0],P[t]),(ups[1],P[(16-t)%16])):
                if t==0 and line is ups[1]: continue
                f=t/8; j=int(round(f*(len(line)-1))); i=body[tb.query(line[j])[1]]; idx.append(i); tgt.append(pt)
    idx=np.array(idx);tgt=np.array(tgt); print('marks',len(idx),'first off by mm',np.round(np.linalg.norm(X[idx]-tgt,axis=1)*1000,1)[:21])
    # the head goes over first, as one piece
    hw=(W[:,ML.BONES.index('head')]+.5*W[:,ML.BONES.index('neck03')])[:,None]; a,b=X[idx],tgt; ca,cb=a.mean(0),b.mean(0); sc=np.array([np.sqrt(((b-cb)[:,k]**2).sum()/((a-ca)[:,k]**2).sum()) for k in range(3)]); sc=np.clip(sc,.9,1.1); X=X+hw*((X-ca)*sc+cb-X); print('head scale',sc.round(3))
    n=len(X); L=lap(n,BF); P,Q,_,_=dense(Vm,T,.004); tr=cKDTree(P); use=np.zeros(n,bool); use[body]=1; D=np.zeros_like(X)
    head=W[:,ML.BONES.index('head')]>.5
    for it,(lam,wm,far) in enumerate([(8,20,.05),(12,30,.05),(20,40,.04),(12,30,.035),(8,30,.03),(5,25,.025),(3,20,.02),(2,15,.02),(1.2,12,.015),(.8,10,.012),(.6,8,.012),(.5,8,.012)]):
        Y=X+D; wt=np.zeros(n); C=np.zeros_like(X)
        if far:
            N_=vn(Y,bt); d,j=tr.query(Y[body],k=12,distance_upper_bound=far); 
            ok=np.isfinite(d); j=np.where(ok,j,0); cs=(Q[j]*N_[body][:,None]).sum(2); cost=np.where(ok&(cs>.35),d+.012*(1-cs),9.); b=cost.argmin(1); g=cost[np.arange(len(body)),b]<9; wt[body[g]]=1; C[body[g]]=P[j[np.arange(len(body)),b]][g]
            # not the insides of mouth and nose, which are deep on one and shallow on the other
        A=lam*lam*(L.T@L)+sp.diags(wt+(.02 if it==0 else 1e-4)); rhs=wt[:,None]*(C-X); M=sp.coo_matrix((np.full(len(idx),wm**2),(idx,idx)),shape=(n,n)); A=A+M; r2=np.zeros_like(X); np.add.at(r2,idx,(wm**2)*(tgt-X[idx])); D=np.stack([sla.spsolve(A.tocsc(),rhs[:,c]+r2[:,c]) if c==-1 else None for c in[]],1) if False else sla.factorized(A.tocsc())
        D=np.stack([D((rhs+r2)[:,c]) for c in range(3)],1)
    Y=X+D; d,_=tr.query(Y[body]); print(who,'rest off by mm: mean %.2f, 95%% %.2f, most %.1f'%(d.mean()*1000,np.quantile(d,.95)*1000,d.max()*1000)); print('marks off mm',np.round(np.linalg.norm(Y[idx]-tgt,axis=1)*1000,1).max()); print('worst at',Y[body[d.argsort()[-6:]]].round(2).tolist()); np.savez(HERE+f'reg_{who}.npz',R=Y,X0=X0,Vm=Vm,Vh=Vh); return Vm,Y,F,BF
if __name__=='__main__':
    sys.path.insert(0,'/home/claude/maker/work/a1'); from soft import view; import cv2
    for who in sys.argv[1:]:
        Vm,Y,F,BF=fit(who); T=tri(F); bt=tri(BF); bt=bt[bt[:,0]!=bt[:,2]]; X0=np.load(HERE+f'reg_{who}.npz')['X0']; c=Vm[:,1].max()-.12; o=[]
        for V_,t in((Vm,T),(X0,bt),(Y,bt)):
            m=dict(V=V_,N=vn(V_,t),F=t,col=[.75,.55,.45]); o.append(np.concatenate([view([m],[.35,c+.03,1.5],[0,c,.05],fov=12,W=330,H=380),view([m],[.6,1.2,3.6],[0,.9,0],fov=30,W=430,H=380),view([m],[.7,1.3,.8],[.68,1.05,.05],fov=16,W=330,H=380)],1))
        cv2.imwrite(f'/tmp/reg_{who}.png',np.concatenate(o))
