"""The top (tee with the tweed bustier on it) height by height onto our trunk, its sleeves along our arms; the skirt round our waist and hips"""
from pv import *
import time; t0=time.time(); B=body('her'); V=B.allV; z=np.load('hem.npz'); J=lambda b:B.heads[B.BONES.index(b)]; bodyS=Solid((V,B.allT))
def rim(P,T,n=40):
    """an edge that was torn out of the model, drawn smooth"""
    e=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]]; e=np.sort(e,1); u,k=np.unique(e,axis=0,return_counts=True); u=u[k==1]; A=sp.coo_matrix((np.ones(len(u)),(u[:,0],u[:,1])),(len(P),)*2).tocsr(); A=A+A.T; d=np.asarray(A.sum(1)).ravel(); i=d>0; P=P.copy()
    for _ in range(n): P[i]=.5*P[i]+.5*((A@P)[i]/d[i][:,None])
    return P
def spans(v,ys,w,wide):
    r=[]
    for y,q in zip(ys,wide): s=v[(abs(v[:,1]-y)<w)&(abs(v[:,0])<q)]; r.append([s[:,0].min(),s[:,0].max(),s[:,2].min(),s[:,2].max()])
    return np.array(r)
# --- the top
P=z['top_P']; T=z['top_T']
gy=np.array([-.10,-.01,.25,.50,.72,.95]); by=np.array([1.030,1.056,1.150,1.235,1.315,1.412]); fy=PC(gy,by)
y_=np.array([.0,.08,.16,.25,.34,.42,.50,.58]); g=spans(P,y_,.01,[.5]*7+[.43]); yb=fy(y_); b=spans(V,yb,.006,np.interp(yb,[1.2,1.22,1.3],[.21,.135,.14])); print(np.c_[y_,yb,g,b].round(3))
half=lambda a,k:(a[:,k+1]-a[:,k])/2; mid=lambda a,k:(a[:,k+1]+a[:,k])/2
from scipy.ndimage import gaussian_filter1d as gf; sm=lambda v:gf(v,.8,mode='nearest')
kx=sm((half(b,0)+.004)/half(g,0)); kz=sm((half(b,2)+.004)/half(g,2)); kx=np.minimum(kx,.42); print('kx',kx.round(3),'kz',kz.round(3))
# above the bust: middles of the neck and shoulders
Y=np.r_[y_,.78,.95]; KX=np.r_[kx,.385,.385]; KZ=np.r_[kz,.385,.385]; gx=np.r_[sm(mid(g,0)),.02,.02]; gz=np.r_[sm(mid(g,2)),-.13,-.20]; bz=np.r_[sm(mid(b,2)),.025,.012]
f=lambda v:PC(Y,v)(np.clip(P[:,1],Y[0],Y[-1])); Q=np.c_[(P[:,0]-f(gx))*f(KX),fy(np.clip(P[:,1],-.10,.95))+np.maximum(0,P[:,1]-.95)*.4,f(bz)+(P[:,2]-f(gz))*f(KZ)]
out=Q.copy(); SL=float(sys.argv[1]) if len(sys.argv)>1 else .40
for s,qn in((1,'L'),(-1,'R')):
    r=(P-[.02,0,0])*[s,1,1]; A1=np.array([.49,.62,-.16]); ax=np.array([.745,-.667,0]); t=(r-A1)@ax; off=r-A1-t[:,None]*ax
    a=J('upperarm01.L'); d=J('lowerarm01.L')-a; d/=np.linalg.norm(d); end=.10; C=a+d*(end+t*.42)[:,None]; v=np.cross(ax,d); c=ax@d; R=lambda o:o+np.cross(v,o)+np.cross(v,np.cross(v,o))/(1+c)
    arm=C+R(off)*SL; w=soft((t+.24)/.20)*soft((r[:,0]-.26)/.12); out+=(arm*[s,1,1]-Q)*w[:,None]; print(qn,'sleeve radius',np.linalg.norm(off[(abs(t)<.02)&(r[:,0]>.3)],axis=1).mean().round(3))
np.savez('t0.npz',P=out,T=T)
# --- the skirt
P=z['skirt_P']; Ts=z['skirt_T']; g=spans(P,[-.12],.012,[.5])[0]; hy=1.072; ky=.44; y=hy+(P[:,1]+.07)*ky; b=spans(V,[hy-.012],.006,[.2])[0]; kx=(b[1]-b[0]+.004)/(g[1]-g[0]); kz=(b[3]-b[2]+.004)/(g[3]-g[2]); print('skirt',kx,kz)
hipz=.018; k=soft((-.14-P[:,1])/.35); cz=(b[2]+b[3])/2; S=np.c_[(P[:,0]-((g[0]+g[1])/2)*(1-k))*(kx*(1-k)+.47*k),y,cz*(1-k)+hipz*k+(P[:,2]-((g[2]+g[3])/2)*(1-k))*(kz*(1-k)+.47*k)]; np.savez('s0.npz',P=S,T=Ts); print('skirt',S.min(0).round(3),S.max(0).round(3))
def even(A,C,H=.008,wide=2.5):
    from scipy.ndimage import gaussian_filter as gauss, map_coordinates as read
    lo=A.min(0)-10*H; g=(A-lo)/H; n=np.ceil(g.max(0)).astype(int)+11; i=np.ravel_multi_index(np.round(g).astype(int).T,n); w=gauss(np.bincount(i,minlength=n.prod()).reshape(n).astype(float),wide)
    return A+np.stack([read(gauss(np.bincount(i,(C-A)[:,k],n.prod()).reshape(n),wide)/np.maximum(w,1e-9),g.T,order=1) for k in range(3)],1)
def fitted(A,T,gap,rounds):
    """out of the body, and evened, a few times over, so that nothing crinkles"""
    X=A
    for k in range(rounds): Y=settle(X,T,bodyS,gap,rounds=14,wide=.045); X=even(A,Y,wide=2.5 if k==0 else 1.6)
    return X
t=fitted(out,T,.0045,3); 
def drawn(t,room=.007):
    '''the hem lies close to her waist: drawn straight in (or out) by one smooth amount for each direction'''
    from scipy.ndimage import gaussian_filter
    c=np.array([0,.03]); M=120; ys=np.arange(1.02,1.15,.005); ang=lambda q:np.arctan2(q[:,0]-c[0],q[:,2]-c[1])/(2*np.pi)%1*M; r=lambda q:np.hypot(q[:,0]-c[0],q[:,2]-c[1])
    gr=np.array([[np.sin(a),np.cos(a)] for a in (np.arange(M)+.5)*2*np.pi/M]); F_=B.allT; F_=F_[(np.abs(V[F_][:,:,0]).max(1)<.2)]; O=np.array([[c[0]+u[0]*.4,y,c[1]+u[1]*.4] for u in gr for y in ys]); D=np.array([[-u[0],0,-u[1]] for u in gr for y in ys]); f,dist,_,_=Rays((V,F_)).run(O,D); b=np.where(f>=0,.4-dist,np.nan).reshape(M,-1)
    Q=t[(t[:,1]<1.14)&(np.abs(t[:,0])<.2)]; n=np.zeros((M,len(ys))); h=n.copy(); at=(ang(Q).astype(int)%M,np.clip(np.round((Q[:,1]-ys[0])/.005).astype(int),0,len(ys)-1)); np.add.at(n,at,1); np.add.at(h,at,r(Q)); g=(n>0)&~np.isnan(b); d=np.where(g,b+room-h/np.maximum(n,1),0); w=gaussian_filter(g*1.,(3,2),mode=('wrap','nearest')); d=gaussian_filter(d,(3,2),mode=('wrap','nearest'))/np.maximum(w,1e-6)
    from scipy.ndimage import map_coordinates; k=map_coordinates(np.r_[d[-1:],d,d[:1]],[ang(t)+.5,np.clip((t[:,1]-ys[0])/.005,0,len(ys)-1)],order=1)*soft((1.125-t[:,1])/.05); m=t[:,1]<1.09; print('hem drawn by mm',(k[m].min()*1000).round(1),(k[m].max()*1000).round(1)); R=r(t); t=t.copy(); u=np.c_[t[:,0]-c[0],t[:,2]-c[1]]/R[:,None]; t[:,0]+=u[:,0]*k; t[:,2]+=u[:,1]*k; return t
def laid(t,room=.0025):
    '''on the shoulders and round the neck the cloth lies on her: brought down by what its inner side stood off, evenly for both sides'''
    m=t[:,1]>1.25; q=t[m]; d,n,_=bodyS.at(q); tr=cKDTree(q); near=np.minimum.reduceat(d[np.concatenate(l:=tr.query_ball_point(q,.009,workers=-1))],np.r_[0,np.cumsum([len(i) for i in l])[:-1]]); w=soft((q[:,1]-1.29)/.05)*soft((.200-np.abs(q[:,0]))/.05); nn=np.asarray(n,float); C=q-nn*(np.clip(near-room,0,.03)*w)[:,None]; X=q; 
    X=even(q,C,wide=2.); print('laid down by mm',(np.linalg.norm(X-q,axis=1).max()*1000).round(1)); t=t.copy(); t[m]=X; return t
t=drawn(t); t=laid(t); t=fitted(t,T,.0025,1); t=laid(t); np.savez('t1.npz',P=t,T=T); s=fitted(S,Ts,.006,2)
def round_(top,s,ts,room=.0025):
    '''the waistband lies round the top, which goes in to the skirt: pushed straight out where it was closer, less and less down to the hips'''
    from scipy.ndimage import maximum_filter1d, minimum_filter1d, gaussian_filter1d
    c=np.array([0,.03]); M=180; a=lambda q:(np.arctan2(q[:,0]-c[0],q[:,2]-c[1])/(2*np.pi)%1)*M; r=lambda q:np.hypot(q[:,0]-c[0],q[:,2]-c[1]); q=top[(top[:,1]>1.058)&(top[:,1]<1.085)]; R=np.zeros(M); np.maximum.at(R,a(q).astype(int)%M,r(q)); R=np.where(R>0,R,np.nan); g=~np.isnan(R); R=np.interp(np.arange(M),np.where(g)[0],R[g],period=M); q=s[s[:,1]>1.055]; r1=np.full(M,9.); np.minimum.at(r1,a(q).astype(int)%M,r(q)); g=r1<9; r1=np.interp(np.arange(M),np.where(g)[0],r1[g],period=M)
    need=gaussian_filter1d(maximum_filter1d(R+room-r1,5,mode='wrap'),2.5,mode='wrap'); print('waistband out by mm',(need.min()*1000).round(1),(need.max()*1000).round(1)); d=np.interp(a(s),np.arange(M)+.5,need,period=M)*soft((s[:,1]-.93)/.10); s=s.copy(); k=r(s); s[:,0]+=(s[:,0]-c[0])/k*d; s[:,2]+=(s[:,2]-c[1])/k*d; return s
s=round_(t,s,Ts)
def level(s,at_=1.078):
    '''the top edge of the waistband level all the way round: the page cuts off a top that goes in to a skirt at one height'''
    from scipy.ndimage import gaussian_filter1d
    M=120; a=np.arctan2(s[:,0],s[:,2]-.03)/(2*np.pi)%1*M; m=s[:,1]>1.03; e=np.full(M,-9.); np.maximum.at(e,a[m].astype(int)%M,s[m][:,1]); e=gaussian_filter1d(e,1.5,mode='wrap'); print('waistband edge',e.min().round(4),e.max().round(4)); s=s.copy(); s[:,1]+=(at_-np.interp(a,np.arange(M)+.5,e,period=M))*soft((s[:,1]-1.0)/.045); return s
s=level(s); np.savez('s1.npz',P=s,T=Ts)
for n,X in(('top',t),('skirt',s)): d,_,far=bodyS.at(X); print(n,'under the skin',(d<0).sum(),'deepest mm',(d[far<.05].min()*1000).round(2),'moved most',np.linalg.norm(X-(out if n=='top' else S),axis=1).max().round(3))
write('f.glb',[dict(P=V,T=B.allT,C=(.62,.45,.36)),hi(t,T,z['top_UV']),hi(s,Ts,z['skirt_UV'])],[open('small.jpg','rb').read()]); write('f0.glb',[dict(P=V,T=B.allT,C=(.62,.45,.36)),hi(out,T,z['top_UV']),hi(S,Ts,z['skirt_UV'])],[open('small.jpg','rb').read()]); print(round(time.time()-t0,1))
