"""The model's own front laid on that surface: each place at the same way round the body and down it, as thick as the cloth is; the straps led over the shoulders to their knot behind the neck"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from fitv import *; from scipy.ndimage import gaussian_filter as gauss, median_filter, map_coordinates
z=np.load('raw.npz'); P,T,UV=z['P'],z['T'],z['UV']; b=dict(np.load('base.npz')); B=body('her'); S=.345; Y=PC([-.955,-.75,-.55,-.34,-.13,.2,.96],[.823,.868,.922,.984,1.088,1.2024,1.4646])
c=P[T].mean(1); a=abs(c[:,0]); y=c[:,1]; K=(a<.115)&(y>.86); H=(a>.285)&(y<-.2); lab=np.zeros(len(T),int); lab[K]=1; lab[H]=np.where(c[H,0]>0,2,3)
from scipy.sparse.csgraph import connected_components
t=T[lab==0]; l=connected_components(sp.coo_matrix((np.ones(len(t)*2),(np.r_[t[:,0],t[:,1]],np.r_[t[:,1],t[:,2]])),(len(P),)*2),False)[1]; u,n=np.unique(l[t[:,0]],return_counts=True); big=u[n.argmax()]
tl=(lab==0)&(l[T[:,0]]!=big); lab[tl]=4   # the two ends that hang behind
pl=np.zeros(len(P),int); 
for k in(0,2,3,4,1): pl[T[lab==k]]=k
# --- polar pictures of the body's surface and of the model's inner side: how far out, by height and angle
NY=240; NA=361; an=np.linspace(-np.pi*.8,np.pi*.8,NA); ys=np.linspace(-.96,.90,NY)
def polar(V,F,y,z0,far=.5):
    O=np.array([[0,h,zz] for h,zz in zip(y,z0)]); D=np.c_[np.sin(an),0*an,np.cos(an)]; o=np.repeat(O,NA,0); d=np.tile(D,(len(y),1)); return Rays((V,F)),o,d
zc=np.full(NY,.02); R,o,d=polar(b['all_P'],b['all_T'],Y(ys),zc); f,t,_,_=R.run(o+d*.6,-d); r=np.where(f>=0,.6-t,np.nan).reshape(NY,NA)
r=np.array([np.interp(np.arange(NA),np.where(~np.isnan(q))[0],q[~np.isnan(q)]) for q in r]); r=gauss(r,(1.5,2))
MZ=-.25; m0=lab==0; Rm,o,d=polar(P,T[m0],ys,np.full(NY,MZ)); f,t,_,_=Rm.run(o,d); q=np.where((f>=0)&(t<1.2),t,np.nan).reshape(NY,NA)   # (from inside: its back)
q[:, abs(an)>np.pi*.62]=np.nan
def fill(q):
    ok=~np.isnan(q); w=ok*1.; v=np.where(ok,q,0); out=np.where(ok,q,np.nan)
    for s_ in((1,1),(2,3),(4,8),(8,20),(14,50)): W=gauss(w,s_); A=gauss(v,s_)/np.maximum(W,1e-9); out=np.where(np.isnan(out)&(W>.02),A,out)
    return np.where(np.isnan(out),np.nanmedian(q),out)
there=~np.isnan(q); dy=(ys[1]-ys[0])*S; rowd=np.where(there,q,np.nan); da=(an[1]-an[0])*np.nanmedian(rowd)*S
from scipy.ndimage import distance_transform_edt as edt; EDGE=edt(there,sampling=(dy,da)); 
q=fill(q); q=gauss(median_filter(q,(5,5)),(2,2.5))
def arc(r): x,z_=r*np.sin(an),r*np.cos(an); s_=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(z_)))]; return s_-np.interp(0,an,s_)
AB=np.array([arc(k) for k in r]); AM=np.array([arc(k) for k in q])
n_all=vnorm(b['all_P'],b['all_T']); tree=cKDTree(b['all_P'])
def read(G,y,a_): return map_coordinates(G,[(y-ys[0])/(ys[1]-ys[0]),(a_-an[0])/(an[1]-an[0])],order=1,mode='nearest')
def lay(G,extra=.0014,sm_=None,h=None):
    hin=h; al=np.arctan2(G[:,0],G[:,2]-MZ); rr=np.hypot(G[:,0],G[:,2]-MZ); h=np.maximum(rr-read(q,G[:,1],al),0)*S if h is None else h; sm_=read(AM,G[:,1],al)*S*wide(G[:,1]) if sm_ is None else sm_
    if hin is None: low_=soft((-.22-G[:,1])/.05); ed=read(EDGE,G[:,1],al); k_=1-low_*(1-soft(ed/.012)); h=h*(.15+.85*k_); extra=extra*k_-.0004*(1-k_)   # (the front runs out thin at its edges, where it lies on the smooth cloth: rolled over as it was, a dark ragged line went along it)
    # the angle on the body whose way round is the same
    i=(G[:,1]-ys[0])/(ys[1]-ys[0]); i0=np.clip(i.astype(int),0,NY-2); u=np.clip(i-i0,0,1); th=np.zeros(len(G))
    for k in np.unique(i0): w=i0==k; th[w]=np.interp(sm_[w],AB[k],an)*(1-u[w])+np.interp(sm_[w],AB[k+1],an)*u[w]
    rb=read(r,G[:,1],th); p=np.c_[rb*np.sin(th),Y(G[:,1]),.02+rb*np.cos(th)]; d_,j=tree.query(p,k=8); N=n_all[j].sum(1); N/=np.linalg.norm(N,axis=1,keepdims=True); return p+N*(h+extra)[:,None],h
wide=lambda y:np.interp(y,[-.9,-.4,-.1,.15,.35,.55],[1,1,1,1.03,1.08,1.])
Q,h=lay(P)
# --- the straps, over the shoulders to the nape
import swim; import scipy.ndimage as ndi; from swim import laid; s=swim.fit('her'); n_=s.neck
def frames(L,N): T_=np.gradient(L,axis=0); T_/=np.linalg.norm(T_,axis=1,keepdims=True); N=N-T_*(N*T_).sum(1,keepdims=True); N/=np.linalg.norm(N,axis=1,keepdims=True); return T_,N,np.cross(T_,N)
def onto(L,p):
    """the nearest place on a line, as a part of its length"""
    a,d=L[:-1],np.diff(L,axis=0); l=np.linalg.norm(d,axis=1); best=np.full(len(p),9.); at=np.zeros(len(p)); cum=np.r_[0,np.cumsum(l)]
    for k in range(len(a)): u=np.clip(((p-a[k])@d[k])/l[k]**2,0,1); e=np.linalg.norm(p-a[k]-d[k]*u[:,None],axis=1); m=e<best; best[m]=e[m]; at[m]=cum[k]+u[m]*l[k]
    return at/cum[-1]
even=lambda L,n:(lambda c:np.stack([np.interp(np.linspace(0,c[-1],n),c,L[:,k]) for k in range(3)],1))(np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))])
nape,nn=laid(s,[[.03,n_[1]+.010,-.07],[0,n_[1]+.010,-.07],[-.03,n_[1]+.010,-.07]],.004,9); nape,nn=nape[4],nn[4]; nn=np.array([0,nn[1],nn[2]]); nn/=np.linalg.norm(nn); print('nape',nape,nn)
Q0=Q.copy(); knotM=np.array([0,.905,-.155])
for sg in(1,-1):
    m=np.where((np.isin(pl,(0,1)))&(P[:,0]*sg>.02)&(P[:,1]>.40)&(pl!=4))[0]; p=P[m]*[sg,1,1]
    # (how far along the strap each place is: as warmth spreads from one end to the other, so without any jump)
    im_=np.full(len(P),-1); im_[m]=np.arange(len(m)); tt_=im_[T]; tt_=tt_[(tt_>=0).all(1)]; e=np.r_[tt_[:,:2],tt_[:,1:],tt_[:,[2,0]]]
    A=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(m),)*2).tocsr(); A=((A+A.T)>0)*1.; lo=p[:,1]<.42; hi_=(pl[m]==1)&(p[:,0]<.035); fx=lo|hi_; Lp=sp.diags(np.asarray(A.sum(1)).ravel()+1e-9)-A; fr=np.where(~fx)[0]; val=hi_*1.
    from scipy.sparse.linalg import spsolve; u=val.copy(); u[fr]=spsolve(Lp[fr][:,fr].tocsc(),-(Lp[fr][:,np.where(fx)[0]]@val[fx]))
    ks=np.quantile(u[fr],np.linspace(0,1,41)); L=np.array([p[(u>=ks[max(0,i-1)])&(u<=ks[min(40,i+1)])].mean(0) for i in range(41)]); L=ndi.gaussian_filter1d(L,1.2,axis=0,mode='nearest'); cu=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; cu/=cu[-1]; ks[1:]=np.maximum(ks[1:],ks[:-1]+1e-9); u=np.interp(u,ks,cu); L=even(L,60); W=[]; prev=np.array([1,0,.3])
    for k in np.linspace(0,1,60):
        z_=p[abs(u-k)<.03]; z_=z_-z_.mean(0); tt=L[min(59,int(k*59)+1)]-L[max(0,int(k*59)-1)]; tt/=np.linalg.norm(tt); z_=z_-np.outer(z_@tt,tt); w0=np.linalg.eigh(z_.T@z_)[1][:,2]; w0*=1 if w0@prev>0 else -1; prev=w0; W.append(w0)
    W=ndi.gaussian_filter1d(np.array(W),3,axis=0,mode='nearest')
    itp=lambda A,u:np.stack([np.interp(u,np.linspace(0,1,len(A)),A[:,k]) for k in range(3)],1)
    T_=np.gradient(L,axis=0); T_/=np.linalg.norm(T_,axis=1,keepdims=True); W=W-T_*(W*T_).sum(1,keepdims=True); W/=np.linalg.norm(W,axis=1,keepdims=True); O=np.cross(T_,W); O*=np.sign((O*[1,0.3,1]).sum(1).mean())
    d=p-itp(L,u); a_=(d*itp(W,u)).sum(1)*S; b_=(d*itp(O,u)).sum(1)*S; c_=(d*itp(T_,u)).sum(1)*S*.8; print('strap wide',np.ptp(a_[u<.2]).round(3),np.ptp(a_[u>.8]).round(3),'thick',np.percentile(b_,[2,98]).round(4))
    st=np.array([(Q0[m][(abs(u-k)<.012)]).mean(0)*[sg,1,1] for k in(0,.12,.24)])
    pts=[*st,[.082,n_[1]-.030,.040],[.071,n_[1]-.012,.010],[.058,n_[1]+.002,-.022],[.036,n_[1]+.010,-.050],nape+[.010,0,0]]
    G_,N_=laid(s,pts,.0045,60,10); T2,N_,W2=frames(G_,N_); W2*=np.sign((W2[0]@[1,0,0])); 
    b0=np.percentile(b_,8); sq=np.interp(u,[0,.45,.8,1],[1,.85,.75,1])   # (gathered a little closer where it goes round the neck)
    X=itp(G_,u)+itp(T2,u)*c_[:,None]+itp(W2,u)*(a_*sq)[:,None]+itp(N_,u)*((b_-b0)*.8-.0025)[:,None]; k=soft((u-.02)/.26)[:,None]; Q[m]=Q0[m]*(1-k)+X*[sg,1,1]*k
# the knot is stiff, its ends hang down the back
up=np.cross(nn,[1.,0,0]); up*=np.sign(up[1]); m=np.where((pl==1))[0]; kw=soft((abs(P[m,0])-.028)/.03)[:,None]; g=(P[m]-knotM)*S; X=nape+nn*.006+g[:,:1]*[1,0,0]+g[:,1:2]*up-g[:,2:]*nn*.7; Q[m]=X*(1-kw)+Q[m]*kw
L,N_=laid(s,[nape,[0,1.38,-.10],[0,1.30,-.12],[0,1.20,-.12]],.0035,50,8); cum=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]
m=np.where(pl==4)[0]; p=P[m]; zt=np.array([p[abs(p[:,1]-y)<.02][:,2].max() for y in np.linspace(.345,.86,40)]); l=np.maximum(0,(.895-p[:,1])*S); f_=lambda A:np.stack([np.interp(l,cum,A[:,k]) for k in range(3)],1); X=f_(L)+[1,0,0]*(p[:,:1]*S*.9)+f_(N_)*((np.interp(p[:,1],np.linspace(.345,.86,40),zt)-p[:,2])*S*.6+.001)[:,None]; Q[m]=X
# --- the bows at the hips, smaller than the model's
for lb,sg in((2,1),(3,-1)):
    m=np.where(pl==lb)[0]; p=P[m]*[sg,1,1]; e_=P[(pl==0)&(P[:,0]*sg>.279)&(P[:,1]<-.3)&(P[:,1]>-.5)]; far=float(np.median(abs(read(AM,e_[:,1],np.arctan2(e_[:,0],e_[:,2]-MZ))*S))); hc=np.median(lay(e_)[1]); print('corner',len(e_),round(far,4),'up',hc.round(4),e_[:,1].mean().round(3)); c0=np.array([.285,-.345,0]); rs=.62; l=(p-c0)
    up_=np.interp(np.linspace(0,.105,8),l[(l[:,0]<.1)][:,0][np.argsort(l[l[:,0]<.1][:,0])],ndi.uniform_filter1d(l[l[:,0]<.1][:,1][np.argsort(l[l[:,0]<.1][:,0])],401)); G2=np.c_[p[:,0],c0[1]+up_[0]+(l[:,1]-np.interp(l[:,0],np.linspace(0,.105,8),up_))*rs+.012*soft(l[:,0]/.08),p[:,2]]; zi=p[:,2]-np.percentile(p[:,2],1); h_=zi*S*.32; h_=h_+(hc-np.median(h_[l[:,0]<.012]))*(1-soft(l[:,0]/.05)); X,_=lay(G2,.0015,sm_=sg*(np.interp(l[:,0],[0,.105,1.105],[far,.155,.155+S*rs])),h=h_); Q[m]=X
    print('bow',X.min(0).round(3),X.max(0).round(3))
cx=P[T].mean(1); stub=(lab==0)&(abs(cx[:,0])>.30)&(cx[:,1]<.13)&(cx[:,1]>-.1)&(cx[:,2]<.03); print('stubs',stub.sum()); keep=~stub
# the holes where the ends of the cord came off are shut
tk=T[keep]; e=np.r_[tk[:,:2],tk[:,1:],tk[:,[2,0]]]; have=set(map(tuple,e)); rim=[(a,b_) for a,b_ in have if (b_,a) not in have]; to=dict(rim); caps=[]; UVk=UV[keep]
while to:
    a,b_=to.popitem(); l_=[a]
    while b_ in to: l_.append(b_); b_=to.pop(b_)
    if len(l_)>2: caps+=[(l_[0],l_[i+1],l_[i]) for i in range(1,len(l_)-1)]
first=np.zeros(len(P),int); first[tk.ravel()]=np.arange(tk.size); capT=np.array(caps); capU=np.repeat(UVk.reshape(-1,2)[first[capT[:,0]]][:,None],3,1); T=np.r_[tk,capT]; UV=np.r_[UVk,capU]; print('shut with',len(capT))
np.savez('f0.npz',P=Q,pl=pl,T=T,UV=UV)
