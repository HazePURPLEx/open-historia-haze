"""The jacket onto our trunk, height by height, its sleeves along our arms"""
import os,sys; _h=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[_h,os.path.dirname(_h)]
from pv import *; from scipy.ndimage import gaussian_filter1d as gf
B=body('her'); V=B.allV; J=lambda b:B.heads[B.BONES.index(b)]; S_=Solid((V,B.allT)); z=np.load('outer0.npz'); x=z['x']; T,UV=z['T'][x],z['UV'][x]; u,T=np.unique(T,return_inverse=True); T=T.reshape(-1,3); P=z['P'][u]
# --- edges drawn smooth: the long one round hem, fronts and neck, and the cuffs
def edges(T): e=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]]; s=np.sort(e,1); _,i,k=np.unique(s,axis=0,return_index=True,return_counts=True); return e[i[k==1]]
def smooth_edge(P,T,n):
    b=edges(T); A=sp.coo_matrix((np.ones(len(b)),(b[:,0],b[:,1])),(len(P),)*2).tocsr(); A=A+A.T; d=np.asarray(A.sum(1)).ravel(); i=d>0; Q=P.copy()
    for _ in range(n):
        for l in(.5,-.52): Q[i]+=l*((A@Q)[i]/d[i][:,None]-Q[i])
    D=Q-P; e=np.r_[T[:,:2],T[:,1:],T[:,[2,0]]]; G=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(P),)*2).tocsr(); G=((G+G.T)>0).astype(float); g=np.asarray(G.sum(1)).ravel()[:,None]; E=D.copy()
    for _ in range(12): E=(G@E)/g; E[i]=D[i]
    return P+E
P=smooth_edge(P,T,14)
# (the edge of the front on her left is nibbled where the model's shirt touched it)
def straight(P,T):
    b=np.unique(edges(T)); q=P[b]; Q=P.copy()
    for s in(1,-1):
        m=(q[:,0]*s>.08)&(q[:,0]*s<.27)&(q[:,2]>.12)&(q[:,1]>.12)&(q[:,1]<.66); i=b[m]; y=P[i][:,1]; hs=np.arange(.10,.68,.01); e=np.full(len(hs),np.nan)
        for k,h in enumerate(hs): j=np.abs(y-h)<.012; e[k]=np.median(P[i][j][:,0]) if j.any() else np.nan
        g=~np.isnan(e); from scipy.ndimage import median_filter; e=gf(median_filter(np.interp(hs,hs[g],e[g]),9,mode='nearest'),3,mode='nearest'); d=np.clip(np.interp(y,hs,e)-P[i][:,0],-.03,.03)*soft((y-.14)/.05)*soft((.64-y)/.05); print('front edge',s,'straightened by at most',np.abs(d).max().round(3)); near=cKDTree(P[i]); r,j=near.query(P,k=8); w=np.clip(1-r/.06,0,1)**2; w/=np.maximum(w.sum(1,keepdims=True),1e-9); Q[:,0]+=(d[j]*w).sum(1)*np.clip(1-r[:,0]/.05,0,1)
    return Q
P=straight(P,T)
mx=.012
gy=np.array([.08,.28,.46,.72,.80,.92]); by=np.array([1.038,1.130,1.218,1.352,1.406,1.446]); fy=PC(gy,by); Y=np.array([.08,.20,.30,.46,.60,.72,.82,.92])
KX=PC(Y,[.535,.50,.475,.465,.465,.468,.468,.46]); KZ=PC(Y,[.475,.465,.465,.475,.49,.50,.49,.47]); 
# middle front to back: model's trunk against the body's
gz=PC(Y,[.028,.022,.022,.020,-.004,-.018,-.06,-.095]); bz=PC(Y,[.040,.050,.058,.070,.058,.036,.014,.006]); y=np.clip(P[:,1],Y[0],Y[-1])
yy=np.where(P[:,1]>gy[-1],by[-1]+(P[:,1]-gy[-1])*.46,np.where(P[:,1]<gy[0],by[0]+(P[:,1]-gy[0])*.46,fy(np.clip(P[:,1],gy[0],gy[-1])))); Q=np.c_[(P[:,0]-mx)*KX(y),yy,bz(y)+(P[:,2]-gz(y))*KZ(y)]
out=Q.copy(); SL=.455
for s,qn in((1,'L'),(-1,'R')):
    r=(P-[mx,0,0])*[s,1,1]; A0=np.array([.385,.640,-.072]); ax=np.array([.86,.262,-.087])-A0; ax/=np.linalg.norm(ax); t=(r-A0)@ax; off=r-A0-t[:,None]*ax
    pts=np.array([J(b+'.L') for b in('upperarm01','upperarm02','lowerarm01','lowerarm02','wrist')]); st=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; fine=np.linspace(-.2,.75,400); line=np.stack([np.interp(fine,st,pts[:,k]) for k in range(3)],1); lo=fine<0; d0=pts[2]-pts[0]; line[lo]=pts[0]+d0/np.linalg.norm(d0)*fine[lo][:,None]; line=gf(line,16,axis=0,mode='nearest'); tan=gf(np.gradient(line,axis=0),8,axis=0); tan/=np.linalg.norm(tan,axis=1,keepdims=True)
    q=np.clip(.066+t*.49,-.19,.74); C=np.stack([np.interp(q,fine,line[:,k]) for k in range(3)],1); G=np.stack([np.interp(q,fine,tan[:,k]) for k in range(3)],1); G/=np.linalg.norm(G,axis=1,keepdims=True); v=np.cross(ax,G); cc_=G@ax; arm=C+(off+np.cross(v,off)+np.cross(v,np.cross(v,off))/(1+cc_)[:,None])*SL
    w=soft((t+.16)/.22)*soft((r[:,0]-.30+np.clip(.5-r[:,1],0,.3)*-.15)/.10); out+=(arm*[s,1,1]-Q)*w[:,None]; m=(t>.1)&(t<.5); print(qn,'sleeve ends at',(.066+t.max()*.49).round(3),'elbow',st[2].round(3),'radius',(np.linalg.norm(off[m],axis=1).mean()*SL).round(3))
np.savez('t0.npz',P=out,T=T,UV=UV)
from garment import load,PEOPLE; g=load(PEOPLE+'her.tee.bin'); TV,TI=g['pos'],g['V'][:,0][g['I']]; TV,k=np.unique(np.round(TV,5),axis=0,return_inverse=True); TI=k.ravel()[TI]
def even(A,C,H=.008,wide=2.5):
    from scipy.ndimage import gaussian_filter as gauss, map_coordinates as read
    lo=A.min(0)-10*H; g=(A-lo)/H; n=np.ceil(g.max(0)).astype(int)+11; i=np.ravel_multi_index(np.round(g).astype(int).T,n); w=gauss(np.bincount(i,minlength=n.prod()).reshape(n).astype(float),wide)
    return A+np.stack([read(gauss(np.bincount(i,(C-A)[:,k],n.prod()).reshape(n),wide)/np.maximum(w,1e-9),g.T,order=1) for k in range(3)],1)
X=out; gap=.0115
for k in range(5): X_=settle(X,T,S_,gap,rounds=14,wide=.06); X=even(out,X_,wide=[4,3,2.5,2,1.6][k])
d,_,_=S_.at(X); print('gap mm least, 1%',(d.min()*1000).round(1),(np.quantile(d,.01)*1000).round(1),'moved most mm',(np.linalg.norm(X-out,axis=1).max()*1000).round())
for y0 in np.arange(1.03,1.45,.05): m=(abs(X[:,1]-y0)<.02)&(abs(X[:,0])<.18); print(round(y0,2),'gap mm 5% half 95%',(np.quantile(d[m],[.05,.5,.95])*1000).round())
np.savez('t1.npz',P=X,T=T,UV=UV)
write('f.glb',[dict(P=V,T=B.allT,C=(.62,.45,.36)),dict(P=TV,T=TI,C=(.9,.9,.9)),hi(X,T,UV)],[open('small.jpg','rb').read()])
