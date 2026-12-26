"""One family of faces -> public/scene-maker/assets/people/{who}.faces-<family>.bin, from family_<family>.py: python3 family.py white [her|him]. Run in a folder that has lab.py's data (see BRIEF)."""
import os; from lab import *; import importlib, importlib.util, finish
sys.path.insert(0,A1); from pack import Pack; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/scene-maker/assets/people/')   # (the copy of the game this script is in)
def fore(h):
    e=h.d['meta']['eyes']['left']['at']; P=h.pos[h.g[np.maximum(0,np.arange(h.N0))]]; b=[i for i in np.unique(h.F) if h.g[i]>=0 and abs(P[i,0])<.003 and P[i,2]>e[2]-.02]; return min(b,key=lambda i:abs(P[i,1]-e[1]-.045))
def own(fam):
    """a family's own sculpting on top of MB-Lab's shapes: (head, key, what the family says of that face, change of the points) -> change of the points"""
    if not importlib.util.find_spec('sculpt_'+fam): return lambda h,k,say,D:D
    S=importlib.import_module('sculpt_'+fam)
    if getattr(getattr(S,'shape',None),'__module__','')==S.__name__: return lambda h,k,say,D:S.shape(h,k,D)
    if S.sculpt.__code__.co_varnames[1]=='k': return lambda h,k,say,D:S.sculpt(h,k,D)
    return lambda h,k,say,D:S.sculpt(h,D,say[2]) if len(say)>2 else D
def cheeks(h,D,how):
    """evens each cheek out from the cheekbone to the jaw into one soft curve: how = (how much 0..1, how wide the unevenness it takes out, in mm). The eyes, nose, lips, ears and the jaw's own edge stay"""
    import scipy.sparse as sp, scipy.sparse.linalg as sl
    much,wide=how; V=h.head0+D; m=h.marks; A=np.c_[np.abs(V[:,0]),V[:,1:]]; L=lambda k:np.abs(V[m[k]])*[1,1,1]; e=V[h.ev]; e=e[e[:,0]>0]; e=(e.min(0)+e.max(0))/2; c=L('cornerL'); w=L('wingL'); ear=L('earLowL'); chin=V[m['chin']]
    far=lambda p,a,b,s=(1,1,1):ss(a,b,np.linalg.norm((A-p)*s,axis=1))
    k=far(e,.021,.042,(.85,1.05,.6))*far(w,.010,.030)*far(c,.008,.042)*ss(.016,.030,A[:,0])*ss(e[1]+.022,e[1]+.006,A[:,1])*ss(chin[1]-.004,chin[1]+.016,A[:,1])*ss(ear[2]+.006,ear[2]+.024,A[:,2])
    f=np.unique(h.F); on=np.zeros(len(V),bool); on[f]=1; on[h.ev]=0; k=k*on; i=np.where(k>.002)[0]
    F=h.F; E=np.concatenate([F[:,[a,(a+1)%4]] for a in range(4)]); E=E[E[:,0]!=E[:,1]]; E=np.unique(np.sort(E,1),axis=0); g=1/np.maximum(np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1),4e-4); n=len(V)
    W=sp.coo_matrix((np.r_[g,g],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); d=np.maximum(np.asarray(W.sum(1)).ravel(),1e-9); step=np.asarray(W.astype(bool).sum(1)).ravel()/d   # (how far off the next points are)
    Q=(sp.identity(n)-sp.diags(1/d)@W); Q=sp.diags(2/np.maximum(step,4e-4)**2)@Q; Q=Q.tocsr()[i]; s=(wide*1e-3/2)**4
    M=sp.diags(np.ones(n))+s*(Q.T@Q); M=M.tocsr()[i][:,i]; rest=np.setdiff1d(np.arange(n),i); B=(s*(Q.T@Q)).tocsr()[i][:,rest]; O=V.copy(); lu=sl.splu(M.tocsc())
    for a in range(3): O[i,a]=lu.solve(V[i,a]-B@V[rest,a])
    return D+(O-V)*(k*much)[:,None]
def run(fam,who):
    L=getattr(importlib.import_module('family_'+fam),who.upper())
    if not L: return
    whole=getattr(sys.modules['family_'+fam],'face',None); by=own(fam); h=Head(who); P=Pack(); ends=[]; mk=h.marks; crown=h.allp[h.d['meta']['crown']]
    LAND=dict(lips=[mk['lipU'],mk['lipL']],chin=[mk['chin']],forehead=[fore(h)],nose=[mk['nose']],crown=[crown],lobeL=[mk['earLowL']],lobeR=[mk['earLowR']],earL=[mk['earOutL']],earR=[mk['earOutR']])
    slim=finish.neck(h) if who=='her' else 0
    for k in L:
        if whole: D=whole(h,k,L[k])   # (a family that makes its faces another way: family_best.py)
        else: D=h.face({a.strip('_'):v for a,v in L[k][0].items() if v},L[k][1]); D=by(h,k,L[k],D); soft=getattr(sys.modules['family_'+fam],'SOFT',{}).get(who); D=cheeks(h,D,soft) if soft else D; D=finish.finish(h,k,D)
        o=h.of(D)+(slim if who=='her' else 0); o=sys.modules['family_'+fam].lashes(h,D,o,L[k]['lash']) if whole and L[k].get('lash') else o; D=D*h.fade[:,None]; q=np.round(o/1e-4).astype(int); nz=np.where(np.abs(q).max(1)>0)[0]; n=len(ends); P.add(f'm{n}i',nz[:,None],'d16'); P.add(f'm{n}d',q[nz],'d16'); E=h.eyes(D)
        r=lambda a:[round(float(x),5) for x in a]; ends.append(dict(face=k,**({'scan':1} if whole else {}),**({'lively':L[k]['lively']} if whole and L[k].get('lively') else {}),land={a:r(D[v].mean(0)) for a,v in LAND.items()},eyes=dict(left=r(E[0]),right=r(E[1])))); print(who,k,len(nz),'most %.1f mm'%(np.linalg.norm(o,axis=1).max()*1000))
    P.meta=dict(ends=ends); print(who,P.save(OUT+f'{who}.faces-{fam}.bin')//1024,'KB')
if __name__=='__main__':
    for w in sys.argv[2:] or('her','him'): run(sys.argv[1],w)
