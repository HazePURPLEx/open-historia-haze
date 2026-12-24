"""The new bodies in our own terms: our stance, size, bones, weights, parts, movements of the face. python3 newbase.py her him"""
from register import *
sys.path.insert(0,'/home/claude/maker/work/a1')
from scipy.optimize import nnls
import posing as PO
BONES=ML.BONES
def slit_class(V,N,mk,near=.05):
    """1 for what belongs to the lower lip and below, 0 above; found from which way the lips' inner sides face"""
    a,b=V[mk['cornerR']],V[mk['cornerL']]; mid=(V[mk['lipU']]+V[mk['lipL']])/2; x=np.clip((V[:,0]-a[0])/(b[0]-a[0]),0,1); cy=(a[1]+b[1])/2; ys=cy+(mid[1]-cy)*(1-(2*x-1)**2); front=V[:,2]>mid[2]-.006-.018*np.abs(2*x-1)**2; low=V[:,1]<ys; inner=~front|(np.abs(V[:,1]-ys)<.0035); return np.where(inner&(np.abs(V[:,1]-ys)<.006),N[:,1]>0,low)
def bind(who,V,F,N,R_,bt,mM,mH):
    """each new point as a mixture of three old ones"""
    P,Q,I,W=dense(R_,bt,.0022); t=cKDTree(P); d,j=t.query(V,k=24); c=(Q[j]*N[:,None]).sum(2); cls=slit_class(V,N,mM); RN=vn(R_,bt); ch=slit_class(R_,RN,mH); cq=ch[bt[I,0]]; mouth=np.linalg.norm(V-V[mM['lipL']],axis=1)<.06
    cost=d+.012*(1-c)+np.where(mouth[:,None]&(cq[j]!=cls[:,None]),.03,0); b=j[np.arange(len(V)),cost.argmin(1)]; ix=bt[I[b]]; return sp.csr_matrix((W[b].ravel(),(np.repeat(np.arange(len(V)),3),ix.ravel())),shape=(len(V),len(R_)))
def joint_mix(J,V,ids):
    """a joint as a mixture of the skin round it, so that it goes where the shape goes"""
    d=np.linalg.norm(V[ids]-J,axis=1); o=ids[np.argsort(d)[:260]]; o=o[::4]; s=np.linalg.norm(V[o]-J,axis=1).mean(); A=np.r_[(V[o]-J).T/s*30,np.ones((1,len(o)))*30,np.eye(len(o))*.25]; r=np.r_[0,0,0,30,np.full(len(o),.25/len(o))]; w,_=nnls(A,r); w/=w.sum(); return o,w,J-w@V[o]
def make(who):
    d=np.load(HERE+f'reg_{who}.npz'); Vm,Rm,Vh,X0=d['Vm'],d['R'],d['Vh'],d['X0']; F,fi=skin_faces(who); r=raw(who); T=tri(F); BF=ML.F[ML.gfaces('body')]; bt=tri(BF); bt=bt[bt[:,0]!=bt[:,2]]; body=np.unique(F); k=HEIGHT[who]/(Vm[body,1].max()-Vm[body,1].min()); g=Vm[body,1].min(); S=lambda A:(A-[0,g,0])*k; V=S(Vm); Rr=S(Rm)
    N=np.zeros_like(V); N[:]=[0,0,1.]; q=vn(V,T); N[body]=q[body]; eM=mb_eyes(who,V); eH=[ (lambda v:(Rr[v].min(0)+Rr[v].max(0))/2)(np.unique(ML.F[ML.gfaces(x)])) for x in('helper-l-eye','helper-r-eye')]
    mM=face_marks(V,F,eM,mb_lips(who)); X=S(X0); mH={}; tb=cKDTree(Rr[np.unique(BF)]); ub=np.unique(BF)
    for n in mM: mH[n]=ub[tb.query(V[mM[n]])[1]]
    B=bind(who,V,F,N,Rr,bt,mM,mH); Wh=ML.weights(); W=np.asarray(B@Wh); 
    # evened out a little along the skin
    L=lap(len(V),F); 
    for _ in range(3): W[body]=(W-.5*(L@W))[body]
    W=np.maximum(W,0); W/=np.maximum(W.sum(1,keepdims=True),1e-9)
    # the other pieces go with the head
    rest_=np.setdiff1d(np.arange(len(V)),body); W[rest_]=0; W[rest_,BONES.index('head')]=1
    # joints: carried over with the flesh round them
    disp=Rr-Vh; tb=cKDTree(Vh[ub]); JN={}
    def carry(p): dd,j=tb.query(p,k=300); w=1/(dd+.004)**2; w/=w.sum(); return p+(disp[ub[j]]*w[:,None]).sum(0)
    for b in BONES: a,c=ML.bone_ht(Vh,b); JN[b]=(carry(a),carry(c))
    mb=lambda n:S(joint(who,Vm,n))
    for s in 'LR':
        for b,n in MAP.items():
            if b.endswith(s): print(b,'ours vs theirs mm',np.round((JN[b][0]-mb(n))*1000).astype(int),end='; ') if s=='L' and 'finger' not in b else None
    print()
    np.savez(HERE+f'base_{who}.npz',V=V,W=W,F=F,fi=fi,marks=np.array(list(mM.items()),dtype=object),JH=np.array([JN[b][0] for b in BONES]),JT=np.array([JN[b][1] for b in BONES]),eyes=np.array(eM)); sp.save_npz(HERE+f'B_{who}.npz',B)
    return V,N,W,JN,mM,eM,F
def head_out(who):
    d=np.load(HERE+f'base_{who}.npz',allow_pickle=True); V=d['V']; F=d['F']; m=dict(d['marks']); h=d['JH'][BONES.index('head')]; T=tri(F); N=vn(V,T); top=V[:,1].max(); k=(V[T][:,:,1].min(1)>top-.52)&(np.abs(V[T][:,:,0]).max(1)<.30); u,i=np.unique(T[k],return_inverse=True); e=d['eyes']; lo=[l for l in open_loops(F) if len(l)<30 and min(np.linalg.norm(V[l].mean(0)-x) for x in e)<.03]; brow=(e[0][1]+e[1][1])/2+(.021 if who=='her' else .019); third=brow-V[m['sub'],1]
    np.savez(f'/home/claude/maker/work/a1/out/head-{who}.npz',V=V[u]-h,N=N[u],F=i.reshape(-1,3),eyes=e-h,lids=np.array([V[l]-h for l in lo]),brow=brow-h[1],hairline=brow+third*(.92 if who=='her' else .95)-h[1],head=h,neck=d['JH'][BONES.index('neck02')]-h,spine=d['JH'][BONES.index('spine01')]-h,**{n:V[int(v)]-h for n,v in m.items()}); print(who,'head',len(u),'third %.3f hairline %.3f crown %.3f chin %.3f'%(third,brow+third*.92-h[1],top-h[1],V[m['chin'],1]-h[1]))
if __name__=='__main__':
    for who in sys.argv[1:]: make(who); head_out(who)
