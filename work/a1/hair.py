"""Hair: locks grown from the scalp along a comb direction, falling and lying on the head, neck and shoulders. python3 hair.py her.long ..."""
from persons import *
from fields import normals,tris,cloud,PART
from pack import Pack
from soft import view
from scipy.spatial import cKDTree
from PIL import Image
import sys, cv2, time
OUT='/home/claude/maker/work/a1/build/'
S_=512; NS=8; SW=S_//NS
def strips():
    """eight locks side by side, root at the top, every one ending in points: how much hair, light and dark, which way it leans, how deep"""
    f=os.path.join(CACHE,'strips2.npy')
    if os.path.exists(f): return np.load(f)
    K=6; W=SW*K; HH=S_*3; out=np.zeros((S_,S_,4),np.float32)
    #        clumps, strands each, half width, shortest, longest
    spec=[(4,60,.44,.72,1.),(5,52,.45,.62,1.),(4,60,.43,.80,1.),(6,42,.45,.55,1.),(3,60,.38,.70,1.),(8,60,.47,.86,1.),(3,16,.34,.55,1.),(9,9,.44,.30,1.)]
    for s,(nc,ns,w0,l0,l1) in enumerate(spec):
        rng=np.random.default_rng(200+s); a=np.zeros((HH,W),np.float32); sh=np.full((HH,W),.45,np.float32); sl=np.full((HH,W),.5,np.float32); dp=np.zeros((HH,W),np.float32); items=[]
        for c in range(nc):
            x0=(c+.5)/nc*2-1; x0=x0*(w0-.5*w0/nc)+rng.normal(0,.02); x1=x0*.72+rng.normal(0,.05); Lc=rng.uniform(l0,l1); hw=w0/nc*(1.35 if s!=6 else .8); tone=rng.uniform(.38,.66); z=rng.random()
            for i in range(ns): o=np.clip(rng.normal(0,.5),-1,1); items.append((z+rng.random()*.6,x0+o*hw,x1+o*hw*.10,Lc*(1-.42*abs(o)**1.2)*rng.uniform(.80,1.),tone+rng.normal(0,.10),rng.uniform(0,6.28)))
        items.sort()
        for j,(z,xa,xb,L,g,ph) in enumerate(items):
            v0=0. if s!=7 else rng.uniform(0,.12); t=np.linspace(v0,L*.985,46); q=(t/L); x=xa+(xb-xa)*q**1.7+.010*np.sin(q*5+ph); p=np.stack([(x+.5)*W,t*HH],1); d=j/len(items); th=rng.uniform(.9,1.6)*K*.62*(1 if s!=7 else .75)
            for k in range(45):
                q0,q1=p[k].astype(int),p[k+1].astype(int); w=max(1,int(round(th*(1-.72*q[k]**2.2)))); cv2.line(a,q0,q1,1.,w); cv2.line(sh,q0,q1,float(np.clip(g,.12,.95)),w); cv2.line(dp,q0,q1,float(.25+.75*d),w); cv2.line(sl,q0+[w//2,0],q1+[w//2,0],.70,2); cv2.line(sl,q0-[w//2,0],q1-[w//2,0],.30,2)
        a[:, :K]=0; a[:, -K:]=0
        r=lambda m:cv2.resize(m,(SW,S_),interpolation=cv2.INTER_AREA); al=r(a); g=r(sh); out[:,s*SW:(s+1)*SW]=np.stack([al,g,r(sl),r(dp)],2)
    np.save(f,out); return out
class Head:
    def __init__(s,who):
        s.who=who; s.V=default_body(who); P,Q,R=cloud(s.V); s.h=bone_ht(s.V,'head')[0]; m=(P[:,1]>s.h[1]-.42)&(np.abs(P[:,0])<.30); P,Q=P[m],Q[m]
        # not inside the mouth
        k=~((np.abs(P[:,0])<.035)&(P[:,2]<s.h[2]+.095)&(P[:,1]<s.h[1]+.01)&(P[:,1]>s.h[1]-.06)&(P[:,2]>s.h[2]+.01)); s.P,s.Q=P[k],Q[k]; s.t=cKDTree(s.P); s.k=1. if who=='him' else .955
        # a smooth skull: ears taken away
        s.ear=np.array([.078*s.k,.022*s.k,.002])+s.h; eg=np.hypot((s.P[:,1]-s.ear[1])/.043,(s.P[:,2]-s.ear[2]+.006)/.034)<1; e=~(eg&(np.abs(s.P[:,0])>.045)); s.P2,s.Q2=s.P[e],s.Q[e]
        # the hole left by the ear is closed smoothly
        fill=[]; 
        for sg in(1,-1):
            a=np.linspace(0,2*np.pi,48,endpoint=False); m=np.sign(s.P2[:,0])==sg; tt=cKDTree(s.P2[m]); X=[];
            for r in np.linspace(.05,.98,12):
                yz=np.stack([s.ear[1]+np.sin(a)*.043*r,s.ear[2]-.006+np.cos(a)*.034*r],1); rim=np.stack([np.full(48,sg*.074*s.k),s.ear[1]+np.sin(a)*.043*1.05,s.ear[2]-.006+np.cos(a)*.034*1.05],1); d,i=tt.query(rim); xr=s.P2[m][i][:,0]; w=1/(np.linalg.norm(yz[:,None]-rim[None,:,1:],axis=2)+.004)**2; X.append(np.c_[(w*xr).sum(1)/w.sum(1),yz])
            X=np.concatenate(X); fill.append((X,np.tile([sg*1.,0,0],(len(X),1))))
        s.P2=np.concatenate([s.P2]+[f[0] for f in fill]); s.Q2=np.concatenate([s.Q2]+[f[1] for f in fill]); s.t2=cKDTree(s.P2)
    def dist(s,X,skull=False,k=6):
        if getattr(s,'cover',0) and not skull:
            d,n=s.dist(X,True,k); e=np.linalg.norm(np.c_[np.abs(X[:,0]),X[:,1:]]-s.ear,axis=1); b=(X[:,1]-s.h[1])/s.k; return d-s.cover*np.exp(-(e/.040)**2)-.004*smoothstep(-.03,-.10,b),n
        t,P,Q=(s.t2,s.P2,s.Q2) if skull else (s.t,s.P,s.Q); d,i=t.query(X,k=k); w=1/(d+.002); w/=w.sum(1,keepdims=True); n=(Q[i]*w[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); q=(P[i]*w[...,None]).sum(1); return ((X-q)*n).sum(1),n
    def line(s,P):
        """above 0 where hair grows"""
        q=(P-s.h)/s.k; az=np.degrees(np.arctan2(np.abs(q[:,0]),q[:,2]+.012)); f=s.who=='him'
        yl=np.interp(az,[0,18,34,46,54,64,72,80,88,100,112,125,150,180],[.114 if f else .107,.115 if f else .107,.121 if f else .105,.108 if f else .096,.085,.055,.030 if not f else .012,.030 if not f else .012,.062,.066,.040,.010,-.022,-.028]); return q[:,1]-yl
    def roots(s,gap,seed=0,line=0.):
        rng=np.random.default_rng(seed); c=np.where((s.line(s.P2)>line)&(s.P2[:,1]>s.h[1]-.04)&~((np.linalg.norm(np.c_[np.abs(s.P2[:,0]),s.P2[:,1:]]-s.ear,axis=1)<.030)))[0]; rng.shuffle(c); keep=[]; t=np.full(len(s.P2),True)
        for i in c:
            if t[i]: keep.append(i); t[s.t2.query_ball_point(s.P2[i],gap*rng.uniform(.8,1.15))]=False
        return s.P2[keep].copy(),s.Q2[keep].copy()
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def smoothstep(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grow(H,R,N_,D,L,seg,off,stiff=.90,grav=.05,comb=None,wave=0.,wlen=.09,rnd=.0,seed=0,cling=.35,low=-.045,back=0.):
    """R roots, D first directions, L lengths, off how far above the skin it lies (rises over the first 2 cm)"""
    rng=np.random.default_rng(seed); n=len(R); M=60; d=nrm(D); bk=np.asarray(back)*np.ones(n); R=R-(d-N_*(d*N_).sum(1,keepdims=True))*bk[:,None]; q,m=H.dist(R,True); R=R-m*q[:,None]; L=L+bk; st=(L/M)[:,None]; X=R+N_*.001; path=[X.copy()]; ph=rng.uniform(0,6.28,n); wd=nrm(np.cross(N_,D)); 
    q2,m2=H.dist(X,True); e=(L/M/.004)[:,None]
    for i in range(M):
        s=(i+1)/M*L; g=np.zeros_like(d); g[:,1]=-1; c=comb(X,s/L,d) if comb is not None else 0; o=off*smoothstep(0,.03,s)+.001
        # hair lies on the hair under it as long as there is head beneath; past the jaw it only falls
        y=(X[:,1]-H.h[1])/H.k; cl=cling*np.clip((q2-o)/.012,-.3,1)*smoothstep(low-.03,low+.03,y)*smoothstep(.004,.018,s)
        d=nrm(d*(1-(1-stiff)*e)+(g*grav+c-m2*cl[:,None])*e*.5+rng.normal(size=d.shape)*rnd)
        X=X+d*st
        q,m=H.dist(X); q2,m2=H.dist(X,True); low=q<o; push=np.where(low,o-q,0); X=X+m*push[:,None]
        inn=(d*m).sum(1); d=np.where(((q<o+.001)&(inn<0))[:,None],nrm(d-m*inn[:,None]*.9),d); path.append(X.copy())
    P=np.stack(path,1) # n,M+1,3
    if np.any(np.asarray(wave)>0):
        t=np.linspace(0,1,M+1)[None]*L[:,None]; T=nrm(np.gradient(P,axis=1)); wv=np.asarray(wave)*np.ones(n); a=wv[:,None]*smoothstep(.04,.22,t)*np.sin(2*np.pi*t/wlen+ph[:,None]*.35); b=wv[:,None]*.6*smoothstep(.04,.22,t)*np.cos(2*np.pi*t/wlen+ph[:,None]*.35); _,nn=H.dist(P.reshape(-1,3)); nn=nn.reshape(P.shape); si=nrm(np.cross(nn,T)); P=P+si*a[...,None]+nn*(b+np.abs(b)*.5)[...,None]
    i=np.linspace(0,M,seg+1).astype(int); 
    P=ndi_smooth(P); return P[:,i]
def ndi_smooth(P):
    from scipy.ndimage import gaussian_filter1d; Q=gaussian_filter1d(P,3.0,axis=1,mode='nearest'); Q[:,0]=P[:,0]; return Q
def cards(H,P,w,strip,arc=.18,cols=2,taper=.55,layer=1.,ao=1.,seed=0,twist=0.,out=None,root=.75):
    """ribbons along the paths, facing away from the head, a little rounded across"""
    rng=np.random.default_rng(seed); n,m=P.shape[:2]; T=nrm(np.gradient(P,axis=1)); nn=H.dist(P.reshape(-1,3),True)[1].reshape(P.shape) if out is None else out; nn=nrm(nn-T*(nn*T).sum(2,keepdims=True)); 
    for _ in range(2): nn[:,1:-1]=nrm(nn[:,1:-1]+.5*(nn[:,2:]+nn[:,:-2]))
    si=nrm(np.cross(T,nn)); tw=rng.normal(0,twist,n)[:,None,None] if twist else 0; si=nrm(si+nn*tw)
    v=np.linspace(0,1,m); wd=(w*np.ones(n))[:,None]*(root+(1-root)*smoothstep(0,.18,v))*(1-(1-taper)*smoothstep(.45,1,v)); V=[];UV=[];NN=[];TT=[];X=[]; flip=rng.random(n)<.5
    for c in range(cols+1):
        u=c/cols*2-1; V.append(P+si*(wd*u/2)[...,None]-nn*(wd*arc*u*u)[...,None]); NN.append(nrm(nn+si*u*.45)); TT.append(T); uu=np.where(flip,-u,u)*.46+.5; UV.append(np.stack([np.broadcast_to(((strip+uu)/NS)[:,None],(n,m)),np.broadcast_to(v*.985+.006,(n,m))],2))
        a=ao*np.ones(n)[:,None]*(.45+.55*smoothstep(.0,.35,v)); X.append(np.stack([np.zeros((n,m)),np.broadcast_to(a,(n,m)),np.broadcast_to(rng.random(n)[:,None],(n,m)),np.broadcast_to(np.full(n,layer)[:,None],(n,m))],2))
        rng=np.random.default_rng(seed+1) if c==0 else rng
    st=lambda a:np.stack(a,2).reshape(-1,a[0].shape[-1]); k=cols+1; idx=np.arange(n*m*k).reshape(n,m,k); q=[]
    for c in range(cols): a,b,c_,d=idx[:,:-1,c],idx[:,:-1,c+1],idx[:,1:,c],idx[:,1:,c+1]; q+=[np.stack([a,b,c_],3-1),np.stack([b,d,c_],2)]
    F_=np.stack(q,2).reshape(-1,3); X=st(X); r=np.repeat(rng.random(n),m*k); X[:,2]=r; return dict(V=st(V),uv=st(UV),N=st(NN),T=st(TT),X=X,F=F_)
def cap(H,flow=None,thick=.0036):
    """a closed layer on the skull under all the locks, so that no skin shows between them"""
    V=H.V; q=tris(F[gfaces('body')]); q=q[q[:,0]!=q[:,2]]; m=(H.line(V)>-.012)&(V[:,1]>H.h[1]-.06)&(np.abs(V[:,0])<.09); q=q[m[q].all(1)]
    # not the ears: only what lies on the smooth skull
    d,_=H.dist(V,True); q=q[(np.abs(d[q])<.006).all(1)]
    from cloth import split,compact,edges
    P,q=compact(V,q); 
    for _ in range(1): # finer
        e,ei,_c=edges(q); n=len(P); P=np.r_[P,(P[e[:,0]]+P[e[:,1]])/2]; a,b,c=q.T; x,y,z=ei[:,0]+n,ei[:,1]+n,ei[:,2]+n; q=np.concatenate([np.stack(t,1) for t in((a,x,z),(x,b,y),(z,y,c),(x,y,z))])
    P,q=split(P,q,H.line(P)-.0012,'pos')[:2]; sd,N_=H.dist(P,True,12); ln=np.maximum(H.line(P),0); P=P-N_*sd[:,None]+N_*(.0004+thick*smoothstep(0,.022,ln))[:,None]
    r=(P-H.h)/H.k; az=np.arctan2(r[:,0],r[:,2]+.012); T=np.stack([r[:,0]*2.,np.full(len(r),-.8),np.full(len(r),-.5)],1) if flow is None else flow(r); T=nrm(T-N_*(T*N_).sum(1,keepdims=True)); tr=np.abs(((az*7/np.pi)%2)-1); uv=np.stack([(5.5+.62*(tr-.5))/NS,.10+.45*np.clip((.13-r[:,1])/.18,0,1)],1)
    nn=normals(P,q); q=q if (nn*N_).sum()>0 else q[:,::-1]; X=np.stack([np.zeros(len(P)),np.full(len(P),.58),np.full(len(P),.5),np.zeros(len(P))],1); return dict(V=P,F=q,uv=uv,N=N_,T=T,X=X)
def join(L):
    o={k:np.concatenate([l[k] for l in L]) for k in('V','uv','N','T','X')}; b=0; f=[]
    for l in L: f.append(l['F']+b); b+=len(l['V'])
    o['F']=np.concatenate(f); return o
def finish(who,key,H,m,light_keep=.5,sway=.25,meta=None,shadow=0):
    # soft shade: how deep each point lies among the others
    V=m['V']; t=cKDTree(V[::3]); C=H.h+np.array([0,.07,-.01])*H.k; up=np.where(V[:,1:2]>C[1],V-C,(V-C)*[1,0,1]); r=np.linalg.norm(up,axis=1); hull=nrm(up); N_=nrm(m['N']*.30+hull*.8)
    up_=m.get('up'); probe=V+hull*.012; dn=np.array([len(x) for x in t.query_ball_point(probe,.011)]); ao=np.clip(1-dn/np.quantile(dn,.98)*.55,.35,1); X=m['X'].copy(); X[:,1]*=ao; X[:,0]=smoothstep(.0,.30,np.maximum(0,(H.h[1]+.02*H.k)-V[:,1]))
    P=Pack(); P.add('pos',V,'q16',6e-5); P.add('nor',np.round(N_*127).astype(int),'d16'); P.add('tan',np.round(m['T']*127).astype(int),'d16'); P.add('uv',np.round(np.clip(m['uv'],0,1)*32767).astype(int),'d16'); P.add('ha',np.round(np.clip(X,0,1)*255).astype(int),'d16'); P.add('I',m['F'],'tri')
    # weights: with the head above the jaw, sliding onto neck and shoulders below
    y=(V[:,1]-H.h[1])/H.k; a=smoothstep(-.17,-.015,y); b=smoothstep(-.26,-.12,y)*(1-a); c=1-a-b; ix=[BONES.index(x) for x in('head','neck02','spine01')]; w=np.round(np.stack([a,b,c],1)*255).astype(int); w[:,0]+=255-w.sum(1); P.add('si',np.tile(np.array(ix+[0],np.uint8),(len(V),1))); P.add('sw',np.c_[w,np.zeros(len(V),int)].astype(np.uint8))
    P.meta=dict(kind='hair',slot='hair',low=float(V[:,1].min()),roots=meta or 'full'); n=P.save(OUT+f'{who}.hair-{key}.bin'); print(f'{who}.hair-{key}',len(m['F']),'triangles',len(V),'points',n//1024,'KB')
    m['N']=N_; m['ao']=X[:,1]; return m
def look(who,m,name,skincol=(.78,.56,.44),col=(.20,.115,.07),extra=()):
    V=default_body(who); T3=tris(F[gfaces('body')]); T3=T3[T3[:,0]!=T3[:,2]]; Nn=normals(V,T3); H=Head(who); c=np.tile(np.array(skincol),(NV,1)); s=smoothstep(-.004,.006,H.line(V))*(V[:,1]>H.h[1]-.06)*(np.abs(V[:,0])<.079*H.k); c=c*(1-s[:,None]*.8)+np.array(col)*s[:,None]*.8
    S4=strips(); tex=S4[...,0]; r=m['X'][:,2:3]; hm=dict(V=m['V'],N=m['N'],F=m['F'],uv=m['uv'],tex=tex,shade=S4[...,1]*(.55+.45*S4[...,3]),T=m['T'],col=np.array(col)*(.8+.4*r)*m['ao'][:,None]*1.9); h=H.h
    im=[view([dict(V=V,N=Nn,F=T3,col=c),hm]+list(extra),h+np.array(e),h+np.array([0,.0 if who=='her' else .03,.0]),W=380,H=460,fov=30) for e in([.28,.10,1.0],[1.0,.1,.15],[-.5,.3,-.9],[0,.12,1.02])]; cv2.imwrite(f'out/hair-{who}-{name}.png',np.concatenate(im,1))
def save_strips():
    from garment import quads; s=strips(); print('strips',quads([s[...,i] for i in range(4)],OUT+'hair.webp',74)//1024,'KB')
