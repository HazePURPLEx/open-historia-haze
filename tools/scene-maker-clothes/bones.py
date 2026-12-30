"""Which bones each point of a garment follows. Taken from the skin close under it, and between the places that lie on the skin drawn even along the cloth itself,
so that threads side by side always go the same way: no torn armholes, no ragged hems. Worked out here once, and kept in the garment's file (si, sw)."""
from cloth import *
import scipy.sparse as sp, scipy.sparse.linalg as sla
def lap_of(V,F_):
    """a Laplacian true to size: how far a value is from that of the cloth round it"""
    n=len(V); I=[];J=[];W=[]
    for k in range(3):
        o,a,b=F_[:,k],F_[:,(k+1)%3],F_[:,(k+2)%3]; u,v=V[a]-V[o],V[b]-V[o]; c=np.clip((u*v).sum(1)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-12),.02,8)/2; I+=[a,b];J+=[b,a];W+=[c,c]
    A=sp.coo_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(J))),shape=(n,n)).tocsr(); area=np.linalg.norm(np.cross(V[F_[:,1]]-V[F_[:,0]],V[F_[:,2]]-V[F_[:,0]]),axis=1)/2; m=np.zeros(n)
    for k in range(3): np.add.at(m,F_[:,k],area/3)
    return sp.diags(np.asarray(A.sum(1)).ravel())-A,np.maximum(m,1e-9)
def own_legs(V,F_,O,legs,ease=.06):
    """trousers and shorts: below the crotch each leg of them goes with its own leg. Wide ones lie as near to the other thigh, and the inner side of them hung between the two: it tore across the lap when the knees went apart. The crotch is where the cloth, cut off level, first falls in two. ease: over how much from there down the other leg lets go"""
    from scipy.sparse.csgraph import connected_components
    y=V[:,1]; lo=y.min(); side=None; top=0.
    for c in np.arange(y.max(),lo+.01,-.01):
        f=F_[(y[F_]<c).all(1)]
        if not len(f): continue
        e=np.r_[f[:,:2],f[:,1:]]; k=connected_components(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(V),len(V))),directed=False)[1]; on=np.unique(f); ids,at_=np.unique(k[on],return_inverse=True); wide=np.array([np.ptp(V[on[at_==i],0]) for i in range(len(ids))]); mid=np.array([V[on[at_==i],0].mean() for i in range(len(ids))]); big=wide>.10
        if (big&(mid>.04)).any() and (big&(mid<-.04)).any() and not (big&(np.abs(mid)<=.04)).any(): side=np.zeros(len(V)); side[on]=np.sign(mid)[at_]; top=c; break
    if side is None: return O
    k=np.clip((y-(top-ease))/ease,0,1); most=.5*k*k*(3-2*k); O=O.copy()
    for sg,own,other in((1,0,1),(-1,1,0)):
        i=side==sg; g=[l[other] for l in legs]; has=O[:,g].sum(1); keep=np.where(i&(has>most),most/np.maximum(has,1e-9),1.)
        for l in legs: d=O[:,l[other]]*(1-keep); O[:,l[other]]-=d; O[:,l[own]]+=d
    return O
def follow(who,V,F_,slot,sleeve=None,split=None,split_at=0.,skirt=False,collar=False,loose=.010,even=.022,heeled=False,legs=False,hangs=False):
    """slot as in the file's meta; sleeve: True for points of a sleeve (None: it has none). collar: it stands up the neck and goes with it. split: how low down it is open in front (`split_at` metres to her left), each side then going with its own leg. hangs: a loose top, whose hem in front goes with the legs under it however far off them it hangs, or it could not lie on them when they sit. Gives (n, bones)"""
    if heeled:   # a shoe with a heel is one stiff thing on the foot; a boot's leg goes with the shin
        B=body(who); O=np.zeros((len(V),len(B.BONES))); a=B.heads[B.BONES.index('foot.L')][1]; k=np.clip((V[:,1]-a+.01)/.06,0,1); k=k*k*(3-2*k)
        for q,sg in(('L',1),('R',-1)): m=V[:,0]*sg>0; O[m,B.BONES.index('foot.'+q)]=1-k[m]; O[m,B.BONES.index('lowerleg02.'+q)]=k[m]
        return O
    B=body(who); BN=B.BONES; at=BN.index; W=B.W.copy(); n=len(V); J=lambda b:B.heads[at(b)]; nb=len(BN)
    # feet and hands: cloth goes no further than the shin or, on an arm, the forearm
    for q in 'LR':
        W[:,at('lowerleg02.'+q)]+=W[:,at('foot.'+q)]+W[:,at('toe.'+q)]; W[:,at('foot.'+q)]=W[:,at('toe.'+q)]=0
        if slot!='gloves':
            fg=[i for i,b in enumerate(BN) if b.startswith('finger') and b.endswith(q)]+[at('wrist.'+q)]; W[:,at('lowerarm02.'+q)]+=W[:,fg].sum(1); W[:,fg]=0
    top=slot in('top','onepiece','over')
    if top or skirt:
        nk=['neck01','neck02','neck03','head'] if not collar else ['neck03','head']; to=at('spine01') if not collar else at('neck02'); W[:,to]+=W[:,[at(b) for b in nk]].sum(1); W[:,[at(b) for b in nk]]=0
    armb=[i for i,b in enumerate(BN) if b.startswith(('upperarm','lowerarm','wrist','finger'))]; fore=[i for i,b in enumerate(BN) if b.startswith(('upperarm02','lowerarm'))]; aw=W[:,armb].sum(1); fw=W[:,fore].sum(1)
    use=np.unique(B.bodyT); N_=normals(B.V,B.T); P=B.V[use]; PN=N_[use]; N2=normals(V,F_); t=cKDTree(P); d,i=t.query(V,k=60); f=(PN[i]*N2[:,None]).sum(2); ok=f>.1
    a=aw[use][i]
    if sleeve is not None: ok&=np.where(sleeve[:,None],a>.12,a<.75)
    elif top: ok&=a<.55
    if slot in('under',): pass
    d2=np.where(ok,d,9.); best=d2.min(1); r=.016+.5*np.minimum(best,.05); w=np.where(d2<9,np.clip(1-((d2-best[:,None])/r[:,None])**2,0,1)**2*np.clip(f,.05,1),0); none=w.sum(1)<=0
    if none.any(): w[none]=1/(d[none]+.004)**3
    w/=w.sum(1,keepdims=True); T=np.zeros((n,nb))
    for c in range(0,60,20): T+=(W[use][i[:,c:c+20]]*w[:,c:c+20,None]).sum(1)
    if sleeve is None and top:   # a strap stays with the shoulder, whatever the arm does
        for q in 'LR':
            g=[at(b+q) for b in('upperarm01.','upperarm02.','lowerarm01.','lowerarm02.')]; s_=T[:,g].sum(1); T[:,g]=0; T[:,at('shoulder01.'+q)]+=s_*.35; T[:,at('spine01')]+=s_*.65
    trunk=[at(b) for b in('root','spine05','spine04','spine03','spine02','spine01')]
    legs=[[at(b+'.L'),at(b+'.R')] for b in('upperleg01','upperleg02','lowerleg01','lowerleg02')]
    if sleeve is not None:   # well down a sleeve everything belongs to that arm
        for q,sg in(('L',1),('R',-1)):
            A=[J('upperarm01.'+q),J('lowerarm01.'+q),J('wrist.'+q)]; m=sleeve&(V[:,0]*sg>0); e=A[1]-A[0]; u=((V-A[0])@e)/(e@e); k=np.clip((u-.18)/.30,0,1)*m; k=k*k*(3-2*k); g=trunk+[at('clavicle.'+q),at('shoulder01.'+q)]+[x for l in legs for x in l]; s_=(T[:,g]*k[:,None]).sum(1); T[:,g]*=(1-k)[:,None]; lower=u>1; T[:,at('upperarm02.'+q)]+=np.where(lower,0,s_); T[:,at('lowerarm01.'+q)]+=np.where(lower,s_,0)
    soft=lambda v:(lambda k:k*k*(3-2*k))(np.clip(v,0,1)); hip=J('upperleg01.L')[1]-.05; y=V[:,1]
    if not legs and ((skirt or slot=='onepiece') or (slot=='over' and V[:,1].min()<hip-.05)):
        leg=soft((hip+.03-y)/.14)*(np.abs(V[:,0])<(.32 if sleeve is None else .9))*(1 if sleeve is None else (~sleeve)); shin=soft((J('lowerleg01.L')[1]+.03-y)/.12); gl=[x for l in legs for x in l]; rest=(T[:,trunk]*leg[:,None]).sum(1); lg=T[:,gl].sum(1); al=lg+rest; T[:,trunk]*=(1-leg)[:,None]; on=leg>0
        T[np.ix_(on,gl)]=0; T[on,legs[1][0]]=(al*(1-shin))[on]; T[on,legs[2][0]]=(al*shin)[on]
    if top or skirt:
        s=soft(V[:,0]/(.26+.5*np.maximum(0,hip-y)+1.1*np.maximum(0,hip-y-.22))+.5)   # (low down a long skirt goes over from the one leg to the other so slowly that it never folds when the knees come together)
        if split is not None: fr=soft((V[:,2]-J('upperleg01.L')[2]+.01)/.05)*soft((split+.02-y)/(.24 if split_at else .12)); s=s*(1-fr)+soft((V[:,0]-split_at)/.05+.5)*fr
        for l,r_ in legs: w_=T[:,l]+T[:,r_]; T[:,l]=w_*s; T[:,r_]=w_*(1-s)
    if hangs:   # (one bone a thigh, and one for the hips: at the middle of the hem there would be seven, and only four are kept. Which one was left out changed from one thread to the next, and in front the hem had a step on either side)
        k=soft((J('upperleg01.L')[1]+.17-y)/.08)*(1 if sleeve is None else (~sleeve)); T[:,at('root')]+=T[:,at('spine05')]*k; T[:,at('spine05')]*=1-k
        for k in(0,1): T[:,legs[1][k]]+=T[:,legs[0][k]]; T[:,legs[0][k]]=0
        gl=[x for l in legs for x in l]; T/=np.maximum(T.sum(1,keepdims=True),1e-9); low_=soft((J('upperleg01.L')[1]+.105-y)/.11)*(1 if sleeve is None else (~sleeve)); ahead=soft((V[:,2]-J('upperleg01.L')[2]+.03)/.08); want=.88*low_*ahead*(.6+.4*soft(np.abs(V[:,0])/.10)); has=T[:,gl].sum(1); add=np.maximum(0,want-has); T[:,trunk]*=(1-add/np.maximum(T[:,trunk].sum(1),1e-9)).clip(0)[:,None]
        for k,sg in((0,1),(1,-1)): T[:,legs[1][k]]+=add*soft(V[:,0]*sg/.16+.5)
    T/=np.maximum(T.sum(1,keepdims=True),1e-9)
    # how surely each point goes with the skin under it: close on it, surely; hanging free, as the cloth round it goes
    sure=np.exp(-(np.maximum(0,best-.006)/loose)**2)+.03
    if sleeve is not None:
        e=np.zeros(n,bool); fs=sleeve[F_]; mix=fs.any(1)&~fs.all(1); e[F_[mix]]=True; ds=cKDTree(V[e]).query(V)[0] if e.any() else np.full(n,9.); low=np.zeros(n)
        for q,sg in(('L',1),('R',-1)): a0=J('upperarm01.'+q); low=np.maximum(low,(V[:,0]*sg>0)*np.clip((a0[1]-.01-y)/.05,0,1))
        sure=sure*(1-low*np.exp(-(ds/.055)**2)*.995)
    if not legs and (skirt or slot in('onepiece','over')): sure=np.where(y<hip+.03,np.maximum(sure,.5),sure)
    if hangs: sure=np.maximum(sure,.6*low_*ahead)
    L,m=lap_of(V,F_); on=np.where(T.max(0)>1e-4)[0]; k=even**2
    A_=(sp.diags(m*sure/k)+L).tocsc(); X=np.maximum(sla.splu(A_).solve((m*sure/k)[:,None]*T[:,on]),0); O=np.zeros((n,nb)); O[:,on]=X/X.sum(1,keepdims=True)
    if split is not None and split_at:   # (at the top of the slit its two sides still go together, and only further down each with its own leg: one stood off the other there at once, and one looked in through the gap)
        t_=split-.019; x_=V[:,0]-split_at; fr_=V[:,2]>J('upperleg01.L')[2]+.05; hs=np.arange(t_-.42,t_+.10,.01); one=[]
        for h_ in hs:   # (what the two edges go with at one height, each as much as the other: the top's own bones all the way down kept the lap from going with the legs when they sit)
            m_=[(O*w_[:,None]).sum(0)/max(1e-9,w_.sum()) for w_ in (np.exp(-(x_/.02)**2-((y-h_)/.014)**2)*fr_*(x_>=0),np.exp(-(x_/.02)**2-((y-h_)/.014)**2)*fr_*(x_<0)) if w_.sum()>1e-3]; one.append(sum(m_)/len(m_) if m_ else np.full(O.shape[1],np.nan))
        one=np.array(one); ok_=np.isfinite(one[:,0]); one=np.stack([np.interp(y,hs[ok_],one[ok_,b]) for b in range(O.shape[1])],1); g=(1-soft((t_-y)/.38))*(1-soft((y-t_)/.07))*(1-soft((np.abs(x_)-.01)/.11))*soft((V[:,2]-J('upperleg01.L')[2])/.05); O=O*(1-g[:,None])+one*g[:,None]
    return own_legs(V,F_,O,legs) if slot in('bottom','onepiece') else O   # (a skirt never falls in two)
def four(W):
    """the four strongest, in whole numbers that add up to 255. The fifth is taken off them all, so that a bone comes and goes gently from one thread to the next"""
    i=np.argsort(-W,1)[:,:5]; w=np.take_along_axis(W,i,1); w=np.maximum(w[:,:4]-w[:,4:],0); i=i[:,:4]; w/=np.maximum(w.sum(1,keepdims=True),1e-9); q=np.round(w*255).astype(int); q[:,0]+=255-q.sum(1); i[q==0]=0; return i.astype(np.uint8),q.astype(np.uint8)
