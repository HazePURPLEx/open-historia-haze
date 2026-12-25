"""What MB-Lab's shapes can't do for the East Asian faces: lids drawn from numbers (the fold, the inner corner), and soft pushes and pulls on the rest of the head. family.py calls
sculpt(h, D, how) after a face is mixed; `how` is the third thing of a face in family_eastasian.py. Millimetres everywhere, x outwards from the middle, both sides alike."""
from lab import *; import scipy.sparse as sp, scipy.sparse.linalg as sl
def rings(h,n=10):
    """the points round each eye: a row for each point of the lids' inner edge, going outwards ring by ring (-1 where the net no longer runs on). 4: where the lashes grow; 6: the
    bottom of the fold; 7: the fold's own edge"""
    if hasattr(h,'_rings'): return h._rings
    F=h.F; X=h.Vm*h.k; e=[(lambda q:(q.min(0)+q.max(0))/2)(X[h.ev[X[h.ev,0]*s>0]]) for s in(1,-1)]; lo=[l for l in open_loops(F) if len(l)<30 and min(np.linalg.norm(X[l].mean(0)-x) for x in e)<.03]; vf={}; out={}
    for i,q in enumerate(F):
        for v in q: vf.setdefault(int(v),[]).append(i)
    def nb(v,fs): o=set(); [o.update((int(F[f][(list(F[f]).index(v)+1)%4]),int(F[f][(list(F[f]).index(v)-1)%4]))) for f in fs]; return o-{v}
    for l in lo:
        L=set(map(int,l)); r=[]
        for v in map(int,l):
            a=[q for q in nb(v,vf[v]) if q not in L]; p=[v,a[0] if a else -1]
            while len(p)<n:
                c=p[-1]; fs=[f for f in vf[c] if p[-2] in F[f]] if c>=0 else []; o=[q for q in nb(c,vf[c])-nb(c,fs) if q!=p[-2]] if c>=0 else []; p.append(o[0] if len(o)==1 else -1)
            r.append(p)
        out[1 if X[l,0].mean()>0 else -1]=np.array(r)
    h._rings=out; return out
def net(h):
    """how the head's points hang together, near ones more: for letting the skin follow what is moved"""
    if hasattr(h,'_net'): return h._net
    e=np.concatenate([h.F[:,[i,(i+1)%4]] for i in range(4)]); e=np.unique(np.sort(e[e[:,0]!=e[:,1]],1),axis=0); w=1/np.maximum(np.linalg.norm(h.head0[e[:,0]]-h.head0[e[:,1]],axis=1),2e-4); n=len(h.head0); A=sp.coo_matrix((np.r_[w,w],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); d=np.asarray(A.sum(1)).ravel(); h._net=(sp.diags(d)-A).tocsr(),np.maximum(d,1e-9); return h._net
def follow(h,V,held,move,near):
    """the skin among `near` follows the points that are held where they were put, as smoothly as it can"""
    L,d=net(h); B=(L@sp.diags(1/d)@L).tocsr(); m=np.zeros(len(V),bool); m[near]=1; m[held]=0; f=np.where(m)[0]; X=np.zeros_like(V); X[held]=move; X[f]=sl.spsolve(B[f][:,f].tocsc(),-(B[f]@X)); return X
bump=lambda t,a,b:np.where((t>0)&(t<1),np.clip(t,1e-9,1)**a*np.clip(1-t,1e-9,1)**b,0)/((a/(a+b))**a*(b/(a+b))**b)
EYE=dict(tilt=1.5,up=6.6,upA=.62,upB=.72,low=4.6,lowA=.75,lowB=.62,wide=0.,inner=0.,lift=0.,fold=(-.3,.7,1.0,.6),lip=1.1,puff=2.6,corner=1.0,under=0.)
def eyes_drawn(h,V,**k):
    """the lids anew. tilt: how much higher the outer corner is; up, low: how far the lids' edges stand above and below the line between the corners (A, B: how steeply they leave the inner
    and outer corner); wide: longer; fold: how far the fold's edge hangs above the lashes at the inner corner, a third, two thirds, outer corner (0 or less: it hides them, a lid with no crease);
    lip: how far the fold stands out; puff: how full the lid is above it; corner: how far the fold runs down over the inner corner; under: the soft roll below the lower lashes"""
    k={**EYE,**k}; mm=1e-3; O=np.zeros_like(V); isEye=np.zeros(len(V),bool); isEye[h.ev]=1
    for s,R in rings(h).items():
        q=V[h.ev[h.head0[h.ev,0]*s>0]]; c=(q.min(0)+q.max(0))/2; flip=np.array([s,1,1]); X=(V-c)*flip; T=X.copy(); m=X[R[:,4]]; i,o=m[:,0].argmin(),m[:,0].argmax(); a,b=m[i],m[o]; t=np.clip((m[:,0]-a[0])/(b[0]-a[0]),0,1); ln=a[1]+(b[1]-a[1])*t; up=m[:,1]>=ln; g=np.linspace(0,1,41)
        def line(sel): u=np.where(sel)[0]; u=np.unique(np.r_[u,i,o]); u=u[np.argsort(t[u])]; return np.interp(g,t[u],(m[:,1]-ln)[u])
        U,L=line(up),line(~up); a2=np.array([a[0]-k['inner']*mm,-k['tilt']/2*mm+k['lift']*mm-.0012]); b2=np.array([b[0]+k['wide']*mm,k['tilt']/2*mm+k['lift']*mm-.0012]); ln2=a2[1]+(b2[1]-a2[1])*t; new=np.where(up,k['up']*mm*bump(t,k['upA'],k['upB']),-k['low']*mm*bump(t,k['lowA'],k['lowB'])); was=np.where(up,np.interp(t,g,U),np.interp(t,g,L)); dy=ln2+new-(ln+was); dx=a2[0]+(b2[0]-a2[0])*t-(a[0]+(b[0]-a[0])*t)
        # (a point that sits a little off the curve stays that much off it)
        ball=lambda x,y,r:np.sqrt(np.maximum(r*r-x*x-y*y,(.0035)**2)); held=[]
        for j in range(6):
            v=R[:,j]; ok=v>=0; r=np.linalg.norm(X[v],axis=1); f=ss(-1,1.5,j); x=X[v,0]+dx*f; y=X[v,1]+dy*(f if j<3 else 1); z=ball(x,y,r); zz=X[v,2]+(z-ball(X[v,0],X[v,1],r)); T[v[ok]]=np.stack([x,y,zz],1)[ok]; held.append(v[ok])
        E=T[R[:,4]]; r4=np.linalg.norm(E,axis=1); w=ss(0,.10,t)*ss(1,.93,t)     # the fold, over the upper lid only; it dies away at the corners
        F=np.interp(t,[0,.33,.66,1],k['fold'])*mm; lid=up&(t>.02)&(t<.985)
        def at(e,h_,out):   # a point h_ up the lid from the lashes, `out` further from the eyeball
            r=r4[e]+out; th=np.arctan2(E[e,1],E[e,2])+h_/r4[e]; q=np.hypot(E[e,1],E[e,2])+out; return np.stack([E[e,0],np.sin(th)*q,np.cos(th)*q],1)
        e=np.where(lid)[0]; Fe=F[e]; deep=np.maximum(Fe,0)+.0016; P5=at(e,np.maximum(Fe,0)*.45+.0004,np.full(len(e),.00025)); P6=at(e,deep,.0003-.0002*w[e]); P7=at(e,Fe,k['lip']*mm*(.45+.55*w[e])); P8=at(e,Fe+.0030,(k['lip']+k['puff'])*mm*(.5+.5*w[e]))
        for j,Pj in((5,P5),(6,P6),(7,P7),(8,P8)): v=R[e,j]; ok=v>=0; T[v[ok]]=Pj[ok]; held.append(v[ok])
        if k['under']:
            e=np.where(~up&(t>.1)&(t<.95))[0]
            for j,z,y in((5,.35,0),(6,1.,-.2),(7,.55,-.1)): v=R[e,j]; ok=v>=0; g_=bump(t[e],.8,.8)*k['under']*mm; T[v[ok]]=(T if j==5 else X)[v[ok]]+np.stack([0*g_,g_*y,g_*z],1)[ok]; (held.append(v[ok]))
        held=np.unique(np.concatenate(held)); near=np.where((np.linalg.norm(X*[1/1.15,1,.8],axis=1)<.030)&~isEye)[0]; near=near[np.isin(near,np.unique(h.F))]; D=follow(h,V,held,(T-X)[held],near)
        if k['corner']:   # the inner fold: skin of the nose's side drawn across the corner of the eye
            Y=X+D; cc=T[R[i,4]]+np.array([-.0012,.0012,.001]); q=(Y-cc)/np.array([.0050,.0062,.012]); g_=np.clip(1-(q**2).sum(1),0,1)**2*k['corner']*mm; ring=np.zeros(len(V),bool); ring[R[:,:5][R[:,:5]>=0]]=1; f=np.isin(np.arange(len(V)),near)&~ring; D[f]+=g_[f,None]*np.array([1.0,-.75,.45])
        O+=D*flip
    return O
def soft(h,V,at,size,move):
    """a push: everything within `size` (three half-widths, mm) of `at` (mm) goes by `move` (mm), most in the middle; both sides alike"""
    o=np.zeros_like(V); at,size,move=(np.array(a,float)*1e-3 for a in(at,size,move))
    for s in((1,-1) if abs(at[0])>1e-6 else (1,)): f=np.array([s,1,1]); q=(V*f-at)/size; w=np.clip(1-(q**2).sum(1),0,1)**2; o+=w[:,None]*move*f
    return o
def places(h,V):
    """where a push is laid from: the face's own landmarks, mm"""
    m=h.marks; P=V*1e3; q=P[h.ev[h.head0[h.ev,0]>0]]; e=(q.min(0)+q.max(0))/2; T=P[m['nose']]; return dict(eye=e,nose=T,wing=P[m['wingL']],chin=P[m['chin']],lipU=P[m['lipU']],lipL=P[m['lipL']],lipTop=P[m['lipTop']],corner=P[m['cornerL']])
def cheek_full(h,V,fill,low=0.):
    """the hollow under the cheekbone filled, `fill` mm at its deepest, thinning out softly towards the bone, the mouth, the ear and the jaw; low: how much further down it lies, mm"""
    p=places(h,V); X=V*1e3; a=np.abs(X[:,0]); m,e=p['corner'],p['eye']; c=np.array([m[0]+24,m[1]+9-low,m[2]-22]); q=np.stack([a-c[0],X[:,1]-c[1],X[:,2]-c[2]],1)/np.array([30,27,36]); skin=np.zeros(len(V),bool); skin[np.unique(h.F)]=1; w=np.clip(1-(q**2).sum(1),0,1)**2*ss(m[0]-1,m[0]+13,a)*skin; return (fill*1e-3*w)[:,None]*vn(V,tri(h.F))
def outline(h,V,yaw):
    """how far the far cheek's outline falls in between its bone and the jaw, mm, seen from `yaw`: 0 is one soft curve"""
    p=places(h,V); X=V*1e3; a=np.radians(yaw); s=np.sign(yaw); q=-s*(X[:,0]*np.cos(a)-X[:,2]*np.sin(a)); T=tri(h.F); E=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0); E=E[(X[E].mean(1)[:,2]>p['eye'][2]-75)]; ys=np.arange(p['chin'][1]+8,p['eye'][1]-10,1.); o=[]
    for y in ys: a_,b_=X[E[:,0],1],X[E[:,1],1]; k=(a_-y)*(b_-y)<0; t=(y-a_[k])/(b_[k]-a_[k]); o.append((q[E[k,0]]*(1-t)+q[E[k,1]]*t).max())
    o=np.array(o); hull=o.copy()
    for i in range(len(o)):
        for j in range(i+2,len(o)): r=np.arange(i,j+1); hull[i:j+1]=np.maximum(hull[i:j+1],o[i]+(o[j]-o[i])*(r-i)/(j-i))
    i=(hull-o).argmax(); return (hull-o)[i],ys[i]-p['corner'][1],o
def sculpt(h,D,how):
    """how: {'eye':{...}, 'push':[(landmark, (x,y,z) from it, (size), (move)), ...], 'cheek':(mm, mm lower)}"""
    D=D.copy(); skin=np.zeros(len(D),bool); skin[np.unique(h.F)]=1
    for name,off,size,move in how.get('push',[]):
        V=h.head0+D; p=places(h,V)[name].copy(); p[0]=p[0] if name in('eye','wing','corner') else 0; o=soft(h,V,p+off,size,move); D+=o*skin[:,None]
    if 'cheek' in how: D+=cheek_full(h,h.head0+D,*how['cheek'])
    if 'eye' in how: D+=eyes_drawn(h,h.head0+D,**how['eye'])
    return h.level(D)
