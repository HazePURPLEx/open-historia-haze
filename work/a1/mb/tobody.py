"""The new bodies for the clothes' scripts (which know last night's mesh): that mesh laid on the new skin, in our rest pose, with the new joints. And the
new skin itself, for what must cover what. python3 tobody.py her him ; then the clothes' scripts are run with NEW=1"""
from rest import *; from layout import Lay
CN='/home/claude/maker/work/a1/cache_new/'
def cut_points(b,cut):
    """points only touched by faces that are left out: nobody draws them; they only tell cloth which way to go. Evened out, so that nothing is modelled there"""
    return np.setdiff1d(np.unique(cut),np.unique(cut[:0]))
def even(b,X,ids,n=60):
    """what is never drawn is evened out: first the private points are filled in from round them, as smooth as can be, then all of it is softened"""
    X=X.copy(); L=lap(len(X),b.F).tocsr(); p=private(b.who); A=(L.T@L).tocsr()[p]; X[p]=np.stack([sla.spsolve(A[:,p].tocsc(),-(A@np.where(np.isin(np.arange(len(X)),p),0,X[:,q]))) for q in range(3)],1)
    L=L[ids]
    for _ in range(n if len(ids) else 0):
        for q in(.62,-.64): X[ids]=X[ids]-q*(L@X)
    return X
def cut_of(b,lay):
    f=CN+f'cut_{b.who}.npy'; Q=raw(b.who)['F'][lay.bodyf]; c=np.load(f) if os.path.exists(f) else np.zeros(len(Q),bool); inner=np.setdiff1d(np.unique(Q[c]),np.unique(np.r_[Q[~c].ravel(),raw(b.who)['F'][lay.head].ravel()])); return c,inner
def run(who):
    b=Body(who); lay=Lay(b); d=np.load(HERE+f'reg_{who}.npz'); Vm,Rm=d['Vm'],d['R']; k=HEIGHT[who]/(Vm[b.body,1].max()-Vm[b.body,1].min()); g=Vm[b.body,1].min(); Rr=(Rm-[0,g,0])*k
    X,_=put(Rr,top4(ML.weights()),b.T,b.J0); X[:,1]-=b.drop
    at={}
    for i,n in enumerate(BONES):
        for end,P in(('tail',b.JT[i]),('head',b.J[i])):
            for m in ([f'toe{q}-{1 if end=="head" else 2 if q==1 else 3}{n[-2:]}____{end}' for q in range(1,6)] if n.startswith('toe') else [f'{n}____{end}']): at[m]=P
    for m in sorted(at,key=lambda m:(-len(ML.JOINTS[m]),m.endswith('head'))): X[ML.JOINTS[m]]=at[m]   # (some joints are the middle of others: those go first)
    e=max(np.abs(ML.bone_ht(X,n)[0]-b.J[i]).max() for i,n in enumerate(BONES)); np.save(CN+f'body_{who}.npy',X)
    c,inner=cut_of(b,lay); V=even(b,b.V,inner)
    dm=b.W.argmax(1); part=np.zeros(len(V),int)
    for i,n in enumerate(BONES):
        q=1 if n.endswith('.L') else 2 if n.endswith('.R') else 0; part[dm==i]=q if n.startswith(('upperarm','lowerarm')) else 4+q if n.startswith(('wrist','finger')) else 2+q if n.startswith(('upperleg','lowerleg')) else 6+q if n.startswith(('foot','toe')) else 9 if n=='head' else 0
    Q=raw(who)['F'][lay.bodyf]; al=b.F; np.savez(CN+f'skin_{who}.npz',V=V,T=tri(al),Q=Q[~c],Qall=Q,part=part,inner=inner,bust=np.array([b.V[[v for v in private(who) if b.V[v,1]>1.05 and b.V[v,0]*s>0]].mean(0) for s in(1,-1)]) if who=='her' else np.zeros((2,3))); print(who,'joints off %.4f'%e,'faces',len(Q),'left out',c.sum())
if __name__=='__main__':
    for w in sys.argv[1:]: run(w)
