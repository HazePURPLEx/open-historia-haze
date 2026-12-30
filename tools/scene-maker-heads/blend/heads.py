"""What each head brings (kept in the cache), and what one measure of a face does to the whole of it (learnt from all of them)."""
from base import *; from pack import Pack
MARK=dict(eOutL=263,eOutR=33,eInL=362,eInR=133,eTopL=386,eTopR=159,eLowL=374,eLowR=145,browL=334,browR=105,browInL=336,browInR=107,browOutL=300,browOutR=70,bridge=168,nasion=6,tip=1,sub=2,alaL=327,alaR=98,mL=291,mR=61,lipTop=0,lipMid=13,lipLow=17,chin=152,cheekL=454,cheekR=234,jawL=397,jawR=172,ckL=425,ckR=205,fore=10,zyL=345,zyR=116,chL=378,chR=149)
def zones(b):
    """by the shared mesh: where skin is no plain skin (eyes, brows, lips, nostrils, ears), 0 to 1 for each place"""
    m=b.marks(); V=b.V; x,y,z=V.T; f=z>1.9; from matplotlib.path import Path; from scipy.spatial import cKDTree
    LIPS=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185]; q=m[LIPS]; c=q.mean(0); lips=Path(c+(q-c)*1.10).contains_points(V[:,:2])&f
    out=lips.copy()
    for s,ids in((1,[336,296,334,293,300,276,283,282,295,285]),(-1,[107,66,105,63,70,46,53,52,65,55])): q=m[ids]; c=q.mean(0); out|=Path(c+(q-c)*np.array([1.22,1.7])).contains_points(V[:,:2])&f
    out|=(np.hypot((abs(x)-1.02)/.68,(y-.04)/.36)<1)&f; out|=(np.hypot((abs(x)-.3)/.36,(y+1.42)/.17)<1)&f; return out,lips
class Lib:
    def __init__(s,who):
        s.b=Base(who); s.odd,s.lips=zones(s.b); s.got={}; m=s.b.marks(); f=np.where((s.b.V[:,2]>.5))[0]
        from scipy.spatial import cKDTree; t=cKDTree(np.c_[s.b.V[f][:,:2]]); s.at={}
        for k,i in MARK.items():
            d,j=t.query(m[i],k=24); j=f[j]; near=j[s.b.V[j,2]>s.b.V[j,2].max()-.25]; s.at[k]=near[0]
        pm=cv2.imread(P+f'shared.{who}.parts.webp'); h=pm.shape[0]; big=lambda a:cv2.resize(a,(SIZE,SIZE),interpolation=cv2.INTER_LINEAR)[s.b.on].astype(np.float32)/255; r=pm[:,h:]; s.lipT=big(r[...,0]); s.ballT=big(r[...,1])
    def shape(s,key):
        if key in s.got: return s.got[key]
        x=CACHE+'cross-'+key+'.npz'; b=s.b
        if HEADS[key]['who']==s.b.who: h,a,_=unpack(P+key+'.mix.bin'); X=b.V+a['off']; nor=a['nor']/127.; meta=h['meta']; rest={k:a[k] for k in('eyes','nose','mouth','jaw')}; pre=None
        else: crossed(key); z=np.load(x); X=z['X']; nor=z['nor']; meta=unpack(P+key+'.mix.bin')[0]['meta']; rest={k:z['rest_'+k] for k in('eyes','nose','mouth','jaw')}; pre=x
        g=dict(X=X,dn=nor-normals(X,b.ok),meta=meta,rest=rest,cross=pre); s.got[key]=g; return g
    def picture(s,key):
        """log colour at every covered point, its even skin underneath (for each place), its slopes"""
        g=s.shape(key)
        if 'L' in g: return g
        b=s.b; f=P+key+'.mix-c.webp',P+key+'.mix-n.webp'
        if g['cross']: f=g['cross'].replace('.npz','.c.png'),g['cross'].replace('.npz','.n.png')
        C=cv2.imread(f[0])[...,::-1][b.on]; S=cv2.imread(f[1])[b.on].astype(np.float32); L=np.log(lin(C)+.004); c=CACHE+f'low-{b.who}-{key}.npy'
        if os.path.exists(c): low=np.load(c)
        else: v=b.down(L); w=np.where(s.odd|~b.hit,1e-4,1.); low=b.spread(v,w,260).astype(np.float32); np.save(c,low)
        g.update(L=L,low=low,S=S); return g
def measures(X,at):
    p=lambda k:X[at[k]]; two=lambda a:(p(a+'L')+p(a+'R')*[-1,1,1])/2; e=dict(eOut=two('eOut'),eIn=two('eIn'),eTop=two('eTop'),eLow=two('eLow'),brow=two('brow'),bi=two('browIn'),bo=two('browOut'),ala=two('ala'),m=two('m'),ck=two('cheek'),jaw=two('jaw'),zy=two('zy'),ch=two('ch')); y,z=1,2
    return dict(eyeW=e['eOut'][0]-e['eIn'][0],eyeH=e['eTop'][y]-e['eLow'][y],tilt=e['eOut'][y]-e['eIn'][y],browH=e['brow'][y]-e['eTop'][y],browTilt=e['bo'][y]-e['bi'][y],noseL=p('sub')[y],noseW=e['ala'][0],bridgeZ=p('nasion')[z]-e['eIn'][z],tipZ=p('tip')[z]-p('sub')[z],tipUp=p('tip')[y]-p('sub')[y],
      mouthW=e['m'][0],upper=p('lipTop')[y]-p('lipMid')[y],lower=p('lipMid')[y]-p('lipLow')[y],philt=p('sub')[y]-p('lipTop')[y],corner=e['m'][y]-p('lipMid')[y],chinY=p('chin')[y]-p('lipLow')[y],chinZ=p('chin')[z]-p('lipLow')[z],chinW=e['ch'][0],jawW=e['jaw'][0],cheekW=e['ck'][0],zyZ=e['zy'][z]-e['eOut'][z],eyeZ=e['eTop'][z]-e['brow'][z])
def learn(lb,keys,ridge=.6):
    M=[measures(lb.shape(k)['X'],lb.at) for k in keys]; N=list(M[0]); A=np.array([[m[n] for n in N] for m in M]); mu,sd=A.mean(0),A.std(0); Z=(A-mu)/sd; D=np.stack([lb.shape(k)['X']-lb.b.V for k in keys]); mean=D.mean(0); Q=D-mean
    W=np.linalg.solve(Z.T@Z+ridge*len(keys)*.12*np.eye(len(N)),Z.T@Q.reshape(len(keys),-1)).reshape(len(N),-1,3); eff=[]
    for i in range(len(N)):
        w=W[i]
        for _ in range(12): w=w*.4+.6*(lb.b.near@w)
        w=(w+0); m=measures(lb.b.V+mean+w,lb.at); m0=measures(lb.b.V+mean,lb.at); r=(m[N[i]]-m0[N[i]])/sd[i]; eff.append(w/r if r>.25 else w/.25);
    return N,mu,sd,mean,np.stack(eff)
def crossed(key):
    """A woman's head on the men's mesh, so that a man can have her eyes, nose or mouth."""
    f=CACHE+f'cross-{key}'
    if os.path.exists(f+'.npz'): return
    import shared; s=crossed.s=getattr(crossed,'s',None) or shared.Shared('him'); B=load(key); q=shared.rebuilt(s.key,s.A,key,B,s.cover); X,nor=s.evened(q['X'],q['nor'][s.first]); cv2.imwrite(f+'.c.png',q['C']); cv2.imwrite(f+'.n.png',shared.steep(q['S'],B['meta'].get('slopes',1))); np.savez(f+'.npz',X=X,nor=nor,**{'rest_'+k:v.astype(np.float32) for k,v in zip(shared.PARTS,s.rest(X-s.V))})
def learnt(who,sources):
    """What each measure does, learnt from the women, who are many; for the men the same, carried over by Clara laid on their mesh."""
    f=CACHE+f'learn-{who}.npz'
    if os.path.exists(f): return np.load(f)
    if who=='her': N,mu,sd,mean,E=learn(Lib('her'),sources['her']); np.savez(f,N=N,mu=mu,sd=sd,mean=mean,E=E); return np.load(f)
    from scipy.spatial import cKDTree; z=learnt('her',sources); her,him=Base('her'),Base('him'); crossed(her.key); C=her.V+unpack(P+her.key+'.mix.bin')[1]['off']; X=np.load(CACHE+f'cross-{her.key}.npz')['X']; n1,n2=normals(C,her.ok),normals(X,him.ok); d,j=cKDTree(np.c_[C,n1*.15]).query(np.c_[X,n2*.15],k=8); w=1/(d+.004)**2; w/=w.sum(1,keepdims=True); E=(z['E'][:,j]*w[None,...,None]).sum(2)
    for i in range(len(E)):
        for _ in range(6): E[i]=E[i]*.4+.6*(him.near@E[i])
    np.savez(f,N=z['N'],mu=z['mu'],sd=z['sd'],E=E); return np.load(f)
