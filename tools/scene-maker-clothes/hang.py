"""How cloth hangs. The shape comes first (a field: tailor.py), then a few long soft folds, each put where cloth really folds and drawn as one line over it; then it is
kept clear of the body and of what is worn under it. Nothing here is left to chance: the same garment comes out the same every time."""
from cloth import *
def ease01(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def worn(who,keys,lo=None):
    """what is worn under a top, as a field like the body's: how far each place is from the outside of these garments (.09: none near)"""
    fs=[PEOPLE+f'{who}.{k}.bin' if not os.path.exists(OUT+f'{who}.{k}.bin') else OUT+f'{who}.{k}.bin' for k in keys]; f=CACHE+f"worn_{who}_{'_'.join(keys)}.npz"
    if os.path.exists(f) and os.path.getmtime(f)>max(os.path.getmtime(x) for x in fs): return np.load(f)['g'].astype(np.float32)
    P=[];Q=[]
    for x in fs: g=load(x); tr=g['V'][:,0][g['I']]; tr=tr[g['part'][g['I']].max(1)==0] if 'part' in g else tr; hem=np.zeros(len(g['pos']),bool); hem[g['behind'][:,0]]=True; tr=main_piece(tr[~hem[tr].any(1)]); p,q=dots(g['pos'].astype(float),tr,normals(g['pos'],tr)); m=p[:,1]>.55; P.append(p[m]);Q.append(q[m]); top=min(top,p[:,1].max()) if len(P)>1 else p[:,1].max()
    P=np.concatenate(P);Q=np.concatenate(Q); ok,d,i,G_=near(P,.06,3); k=np.isfinite(d[:,0]); ok,d,i=ok[k],d[k],np.minimum(i[k],len(P)-1); sd=((G_[ok][:,None]-P[i])*Q[i]).sum(2); w=np.where(np.isfinite(d),1/(d+.001),0); m=(sd*w).sum(1)/w.sum(1); g=np.full(len(G_),.09,np.float32); g[ok]=np.where(m<0,-1,1)*np.maximum(np.abs(m),d[:,0]*.8); g=g.reshape(N); g[:,int((top-.008-LO[1])/H):]=.09; g=np.minimum(np.maximum(g,ndi.median_filter(g,3)),ndi.gaussian_filter(g,.006/H)+.0008); np.savez(f,g=g.astype(np.float16)); return g
def both_ways(g,y0,y1,down,up,over=False):
    """between two heights cloth neither draws in under a bulge faster than `down`, nor over one faster than `up`: a waist's hollow is spanned, as far as the cut allows"""
    a,b=int((y0-LO[1])/H),int((y1-LO[1])/H); d=g[:,:b+1].copy(); u=d.copy()
    for y in range(b-1,-1,-1): d[:,y]=np.minimum(d[:,y],d[:,y+1]+down*H)
    for y in range(max(a,1),b+1): u[:,y]=np.minimum(u[:,y],u[:,y-1]+up*H)
    o=np.concatenate([np.minimum(d,u),g[:,b+1:]],1); n=int(.13/H) if over else 0   # (over the top of that it draws in little by little, or there is a ledge)
    for i in range(n): y=b+1+i; o[:,y]=np.minimum(o[:,y],o[:,y-1]+(up+1.1*((i+1)/n)**1.5)*H)
    return o
def lines(U,L,jitter=0.,seed=0):
    """folds on cloth laid out flat. U: (n,2) places in metres; L: [(points of the line, how high, how wide)]. Each swells from nothing and dies away, with a soft hollow on both sides"""
    d=np.zeros(len(U)); rng=np.random.default_rng(seed)
    for p,h,w in L:
        p=np.asarray(p,float); p=p+rng.normal(size=p.shape)*jitter; h=h*(1+rng.uniform(-.25,.25)); w=w*(1+rng.uniform(-.12,.18)); t=np.linspace(0,1,40); k=np.linspace(0,1,len(p))
        if len(p)==3: q=(1-t)[:,None]**2*p[0]+2*(t*(1-t))[:,None]*(2*p[1]-.5*(p[0]+p[2]))+t[:,None]**2*p[2]
        else: q=np.stack([np.interp(t,k,p[:,0]),np.interp(t,k,p[:,1])],1)
        r,i=cKDTree(q).query(U,distance_upper_bound=w*5); on=np.isfinite(r); s=t[np.minimum(i[on],39)]; a=np.sin(np.pi*np.clip(s*.92+.04,0,1))**.7; r=r[on]; ww=w*(.75+.5*s); d[on]+=h*a*(1.25*np.exp(-(r/ww)**2)-.42*np.exp(-(r/(ww*2.3))**2))
    return d
def flutes(th,dn,many,seed=3,uneven=.35):
    """the falling folds of a skirt: `many` round it, no two alike in width, depth or in where they begin. About -1 .. 1; dn: how far down (0 waist, 1 hem)"""
    rng=np.random.default_rng(seed); ph=many*th+uneven*(many**.5)*(.55*np.sin(2*th+rng.uniform(0,6))+.45*np.sin(3*th+rng.uniform(0,6))+.35*np.sin(5*th+rng.uniform(0,6))); n=np.arange(many+1); a=rng.uniform(.55,1.2,many); b=rng.uniform(.0,.42,many); u=(ph/(2*np.pi))%many; i=np.floor(u).astype(int)%many; f=u-np.floor(u); k=f*f*(3-2*f); mix=lambda q:q[i]*(1-k)+q[(i+1)%many]*k; c=np.cos(2*np.pi*f)   # (a crest at every whole number, a hollow between)
    s=np.sign(c)*np.abs(c)**.9; return s*mix(a)*ease01(0,1,(dn-mix(b))/(1.02-mix(b)))**.9
def settle(V,F_,d,field,skin,pin=None,rounds=8,smooth=2,way=None):
    """the cloth moved out by its folds, and clear of what is under it, evenly: where it has to give way the cloth round it goes too"""
    Nn=way if way is not None else normals(V,F_); Nn=calm(Nn,F_,np.ones(len(V)),10); Nn/=np.maximum(np.linalg.norm(Nn,axis=1,keepdims=True),1e-9); a=np.ones(len(V)) if pin is None else 1-pin; X=V+Nn*(d*a)[:,None]; A=adj(len(V),F_); D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1)); L=D@A; X=soften(X,F_,smooth); sk=np.broadcast_to(skin,(len(V),))
    for r in range(rounds):
        need=np.maximum(0,sk-sample(field,X)); need=np.minimum(need,1.5*(L@(L@need))+.0012)   # (one stray place in the field is no reason to give way)
        if need.max()<2e-4: break
        w=need.copy()
        for _ in range(4 if r<rounds-2 else 1): w=np.maximum(w,L@w*.96)
        for _ in range(5 if r<rounds-2 else 1): w=.4*w+.6*(L@w)
        X=X+Nn*np.minimum(np.maximum(w,need*(.6 if r<rounds-1 else 1.)),.02)[:,None]
    return X
